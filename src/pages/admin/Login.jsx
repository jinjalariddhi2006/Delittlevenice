import { useState, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { Eye, EyeOff, Lock, Mail, ArrowLeft, ShieldCheck } from "lucide-react";
import { useAuth } from "../../context/AuthContext";
import { useRestaurantData } from "../../context/RestaurantDataContext";
import { useToast } from "../../context/ToastContext";

export default function AdminLogin() {
  const {
    user,
    isAdmin,
    loading,
    isRecoveryMode,
    signIn,
    sendPasswordReset,
    updatePassword,
  } = useAuth();
  const { settings } = useRestaurantData();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [mode, setMode] = useState("login"); // 'login' | 'forgot' | 'reset'
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [infoMsg, setInfoMsg] = useState("");

  useEffect(() => {
    if (isRecoveryMode) {
      setMode("reset");
    }
  }, [isRecoveryMode]);

  useEffect(() => {
    if (!loading && user && isAdmin && !isRecoveryMode && mode !== "reset") {
      const target = location.state?.from || "/admin/dashboard";
      navigate(target, { replace: true });
    }
  }, [loading, user, isAdmin, isRecoveryMode, mode, navigate, location.state]);

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setInfoMsg("");

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg("Please enter a valid administrator email address.");
      return;
    }
    if (!password) {
      setErrorMsg("Please enter your password.");
      return;
    }

    setSubmitting(true);
    try {
      await signIn(email, password);
      toast.success("Welcome back to De Little Venice Admin.");
      const target = location.state?.from || "/admin/dashboard";
      navigate(target, { replace: true });
    } catch (err) {
      setErrorMsg(err.message || "Invalid login credentials.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setInfoMsg("");

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setErrorMsg("Please enter a valid email address.");
      return;
    }

    setSubmitting(true);
    try {
      await sendPasswordReset(email);
      setInfoMsg(
        "If this email is registered as an administrator, a password reset link has been sent."
      );
      toast.success("Password reset link requested.");
    } catch (err) {
      setErrorMsg(err.message || "Unable to send password reset email.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    setInfoMsg("");

    if (newPassword.length < 8) {
      setErrorMsg("New password must be at least 8 characters long.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg("Passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await updatePassword(newPassword);
      toast.success("Password updated successfully.");
      navigate("/admin/dashboard", { replace: true });
    } catch (err) {
      setErrorMsg(err.message || "Failed to update password.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#090807] text-[#F4EBDD] flex flex-col justify-center items-center px-4 py-10 relative overflow-hidden cinema-grain">
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            "radial-gradient(circle at 50% 25%, rgba(197,164,119,0.14) 0%, transparent 60%)",
        }}
      />

      <div className="relative z-10 w-full max-w-md space-y-6">
        <div className="text-center space-y-3">
          <div className="w-16 h-16 mx-auto rounded-full overflow-hidden border border-[#C5A477]/60 bg-[#17110E] shadow-xl">
            <img
              src={settings.logo_url || "/logo.jpg"}
              alt={settings.restaurant_name}
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-[0.3em] text-[#C5A477]">
              Authorized Personnel Only
            </p>
            <h1 className="font-serif-display text-3xl text-[#F4EBDD] mt-1">
              {settings.restaurant_name || "De Little Venice"}
            </h1>
            <p className="text-xs text-[#D8C5A8]/75 mt-1">
              Restaurant Management & Editorial Control
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-[#17110E]/95 border border-[#C5A477]/30 p-6 sm:p-8 shadow-2xl space-y-6">
          <div className="flex items-center justify-between border-b border-[#C5A477]/15 pb-4">
            <h2 className="font-serif-display text-xl text-[#F4EBDD]">
              {mode === "login"
                ? "Administrator Sign In"
                : mode === "forgot"
                  ? "Recover Password"
                  : "Set New Password"}
            </h2>
            <ShieldCheck className="w-5 h-5 text-[#C5A477]" />
          </div>

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-red-950/60 border border-red-400/40 text-xs text-red-200 leading-relaxed">
              {errorMsg}
            </div>
          )}

          {infoMsg && (
            <div className="p-3.5 rounded-xl bg-[#C5A477]/15 border border-[#C5A477]/45 text-xs text-[#F4EBDD] leading-relaxed">
              {infoMsg}
            </div>
          )}

          {mode === "login" && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase tracking-[0.22em] text-[#C5A477] mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#C5A477]/80 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@delittlevenice.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#090807] border border-[#C5A477]/30 text-sm text-[#F4EBDD] placeholder:text-[#D8C5A8]/35 focus:outline-none focus:border-[#C5A477]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] uppercase tracking-[0.22em] text-[#C5A477] mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#C5A477]/80 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full pl-10 pr-11 py-2.5 rounded-xl bg-[#090807] border border-[#C5A477]/30 text-sm text-[#F4EBDD] placeholder:text-[#D8C5A8]/35 focus:outline-none focus:border-[#C5A477]"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#D8C5A8]/70 hover:text-[#F4EBDD] cursor-pointer"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-[#D8C5A8]/65">
                  Session persisted securely
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setErrorMsg("");
                    setInfoMsg("");
                    setMode("forgot");
                  }}
                  className="text-[#C5A477] hover:underline cursor-pointer"
                >
                  Forgot password?
                </button>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-[#C5A477] text-[#090807] font-semibold text-xs uppercase tracking-[0.2em] hover:bg-[#D8C5A8] transition-colors cursor-pointer disabled:opacity-60"
              >
                {submitting ? "Authenticating..." : "Sign In to Dashboard"}
              </button>
            </form>
          )}

          {mode === "forgot" && (
            <form onSubmit={handleForgotSubmit} className="space-y-4">
              <p className="text-xs text-[#D8C5A8]/80 leading-relaxed">
                Enter your authorized administrator email address to receive a
                password recovery link.
              </p>
              <div>
                <label className="block text-[10px] uppercase tracking-[0.22em] text-[#C5A477] mb-1.5">
                  Administrator Email
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#C5A477]/80 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="admin@delittlevenice.com"
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#090807] border border-[#C5A477]/30 text-sm text-[#F4EBDD] focus:outline-none focus:border-[#C5A477]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-[#C5A477] text-[#090807] font-semibold text-xs uppercase tracking-[0.2em] hover:bg-[#D8C5A8] transition-colors cursor-pointer disabled:opacity-60"
              >
                {submitting ? "Sending..." : "Send Reset Link"}
              </button>

              <button
                type="button"
                onClick={() => {
                  setErrorMsg("");
                  setInfoMsg("");
                  setMode("login");
                }}
                className="w-full text-center text-xs text-[#D8C5A8]/80 hover:text-[#F4EBDD] cursor-pointer"
              >
                Back to Sign In
              </button>
            </form>
          )}

          {mode === "reset" && (
            <form onSubmit={handleResetPasswordSubmit} className="space-y-4">
              <div>
                <label className="block text-[10px] uppercase tracking-[0.22em] text-[#C5A477] mb-1.5">
                  New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#090807] border border-[#C5A477]/30 text-sm text-[#F4EBDD] focus:outline-none focus:border-[#C5A477]"
                />
              </div>
              <div>
                <label className="block text-[10px] uppercase tracking-[0.22em] text-[#C5A477] mb-1.5">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full px-4 py-2.5 rounded-xl bg-[#090807] border border-[#C5A477]/30 text-sm text-[#F4EBDD] focus:outline-none focus:border-[#C5A477]"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-xl bg-[#C5A477] text-[#090807] font-semibold text-xs uppercase tracking-[0.2em] hover:bg-[#D8C5A8] transition-colors cursor-pointer disabled:opacity-60"
              >
                {submitting ? "Updating Password..." : "Update Password"}
              </button>
            </form>
          )}
        </div>

        <div className="text-center">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs text-[#D8C5A8]/75 hover:text-[#C5A477] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Public Website</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
