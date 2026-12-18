import { useEffect } from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { MotionConfig } from "framer-motion";

import { AuthProvider } from "./context/AuthContext";
import { RestaurantDataProvider } from "./context/RestaurantDataContext";
import { ToastProvider } from "./context/ToastContext";
import ProtectedAdminRoute from "./routes/ProtectedAdminRoute";

// Public Pages
import HomePage from "./pages/public/HomePage";
import MenuPage from "./pages/public/MenuPage";
import GalleryPage from "./pages/public/GalleryPage";
import ReviewsPage from "./pages/public/ReviewsPage";
import AboutPage from "./pages/public/AboutPage";
import ContactPage from "./pages/public/ContactPage";

// Admin Pages & Layout
import AdminLayout from "./components/admin/AdminLayout";
import AdminLogin from "./pages/admin/Login";
import Dashboard from "./pages/admin/Dashboard";
import MenuManagement from "./pages/admin/MenuManagement";
import CategoryManagement from "./pages/admin/CategoryManagement";
import GalleryManagement from "./pages/admin/GalleryManagement";
import Reservations from "./pages/admin/Reservations";
import Messages from "./pages/admin/Messages";
import Settings from "./pages/admin/Settings";

function ScrollHandler() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      const target = document.querySelector(hash);
      if (target) {
        target.scrollIntoView({ behavior: "smooth" });
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname, hash]);

  return null;
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ToastProvider>
        <AuthProvider>
          <RestaurantDataProvider>
            <BrowserRouter>
              <ScrollHandler />
              <Routes>
                {/* Public Restaurant Routes */}
                <Route path="/" element={<HomePage />} />
                <Route path="/menu" element={<MenuPage />} />
                <Route path="/gallery" element={<GalleryPage />} />
                <Route path="/reviews" element={<ReviewsPage />} />
                <Route path="/about" element={<AboutPage />} />
                <Route path="/contact" element={<ContactPage />} />

                {/* Admin Auth Route */}
                <Route path="/admin/login" element={<AdminLogin />} />

                {/* Protected Admin Routes */}
                <Route path="/admin" element={<ProtectedAdminRoute />}>
                  <Route element={<AdminLayout />}>
                    <Route
                      index
                      element={<Navigate to="/admin/dashboard" replace />}
                    />
                    <Route path="dashboard" element={<Dashboard />} />
                    <Route path="menu" element={<MenuManagement />} />
                    <Route path="categories" element={<CategoryManagement />} />
                    <Route path="gallery" element={<GalleryManagement />} />
                    <Route path="reservations" element={<Reservations />} />
                    <Route path="messages" element={<Messages />} />
                    <Route path="settings" element={<Settings />} />
                  </Route>
                </Route>

                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </BrowserRouter>
          </RestaurantDataProvider>
        </AuthProvider>
      </ToastProvider>
    </MotionConfig>
  );
}
