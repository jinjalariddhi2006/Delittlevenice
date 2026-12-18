import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
} from "react";
import { supabase } from "../services/supabase/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null);
  const [user, setUser] = useState(null);
  const [adminProfile, setAdminProfile] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isRecoveryMode, setIsRecoveryMode] = useState(false);

  const verifyAdminAccess = useCallback(async (activeSession) => {
    if (!activeSession?.user) {
      setIsAdmin(false);
      setAdminProfile(null);
      return { authorized: false, admin: null };
    }

    const { data, error } = await supabase.rpc("check_my_admin_access");
    if (error || !data?.is_admin) {
      setIsAdmin(false);
      setAdminProfile(null);
      return { authorized: false, admin: null };
    }

    setIsAdmin(true);
    setAdminProfile(data.admin);
    return { authorized: true, admin: data.admin };
  }, []);

  useEffect(() => {
    let mounted = true;

    async function bootstrap() {
      try {
        const {
          data: { session: currentSession },
        } = await supabase.auth.getSession();

        if (!mounted) return;
        setSession(currentSession);
        setUser(currentSession?.user ?? null);

        if (currentSession?.user) {
          await verifyAdminAccess(currentSession);
        } else {
          setIsAdmin(false);
          setAdminProfile(null);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    }

    bootstrap();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, nextSession) => {
      if (!mounted) return;
      if (event === "PASSWORD_RECOVERY") {
        setIsRecoveryMode(true);
      }
      setSession(nextSession);
      setUser(nextSession?.user ?? null);

      if (nextSession?.user) {
        setTimeout(() => {
          if (mounted) verifyAdminAccess(nextSession);
        }, 0);
      } else {
        setIsAdmin(false);
        setAdminProfile(null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [verifyAdminAccess]);

  const signIn = async (email, password) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw error;

    const { authorized, admin } = await verifyAdminAccess(data.session);
    if (!authorized) {
      await supabase.auth.signOut();
      throw new Error(
        "Access denied. This account is not authorized as a De Little Venice administrator."
      );
    }

    setSession(data.session);
    setUser(data.user);
    setIsRecoveryMode(false);
    return admin;
  };

  const signOut = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setUser(null);
    setIsAdmin(false);
    setAdminProfile(null);
    setIsRecoveryMode(false);
  };

  const sendPasswordReset = async (email) => {
    const redirectTo = `${window.location.origin}/admin/login`;
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo,
    });
    if (error) throw error;
  };

  const updatePassword = async (newPassword) => {
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) throw error;
    setIsRecoveryMode(false);
    const {
      data: { session: currentSession },
    } = await supabase.auth.getSession();
    if (currentSession) {
      await verifyAdminAccess(currentSession);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        session,
        user,
        adminProfile,
        isAdmin,
        loading,
        isRecoveryMode,
        setIsRecoveryMode,
        signIn,
        signOut,
        sendPasswordReset,
        updatePassword,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return ctx;
}
