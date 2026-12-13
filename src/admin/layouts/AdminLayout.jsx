
import "../styles/admin.css";

import { useEffect, useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";

import { AdminDialog, alertDialog } from "../components/AdminDialog.jsx";
import Sidebar from "../components/Sidebar.jsx";
import Topbar from "../components/Topbar.jsx";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5001";

function AdminLayout() {
  const navigate = useNavigate();
  const location = useLocation();

  const [theme, setTheme] = useState(() => {
    return localStorage.getItem("alumni-admin-theme") || "light";
  });

  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [admin, setAdmin] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  // =========================================
  // CHECK ADMIN SESSION
  // =========================================

  useEffect(() => {
    let isMounted = true;

    const verifyAdminSession = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/api/admin/me`,
          {
            method: "GET",
            credentials: "include",
          }
        );

        if (!response.ok) {
          navigate("/admin/login", { replace: true });
          return;
        }

        const result = await response.json();

        const profile =
          result.admin ||
          result.data?.admin ||
          result.data ||
          result.user ||
          result;

        if (isMounted) {
          setAdmin({
            ...profile,
            fullName:
              profile.fullName ||
              profile.name ||
              "Administrator",
            role:
              profile.role === "super_admin"
                ? "Super Administrator"
                : profile.role || "Administrator",
          });
        }
      } catch (error) {
        console.error("Admin session verification failed:", error);

        navigate("/admin/login", { replace: true });
      } finally {
        if (isMounted) {
          setAuthLoading(false);
        }
      }
    };

    verifyAdminSession();

    return () => {
      isMounted = false;
    };
  }, [navigate]);

  // =========================================
  // THEME
  // =========================================

  useEffect(() => {
    document.documentElement.setAttribute(
      "data-admin-theme",
      theme
    );

    localStorage.setItem("alumni-admin-theme", theme);
  }, [theme]);

  const handleThemeToggle = () => {
    setTheme((current) =>
      current === "light" ? "dark" : "light"
    );
  };

  // =========================================
  // MOBILE MENU
  // =========================================

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // =========================================
  // LOGOUT
  // =========================================

  const handleLogout = async () => {
    try {
      const response = await fetch(
        `${API_BASE_URL}/api/admin/logout`,
        {
          method: "POST",
          credentials: "include",
        }
      );

      if (response.ok) {
        setAdmin(null);
        navigate("/admin/login", { replace: true });
      } else {
        console.error("Logout failed:", response.status);
        await alertDialog("Unable to log out. Please try again.", {
          title: "Could not log out",
        });
      }
    } catch (error) {
      console.error("Unable to contact the server:", error);
      await alertDialog("Server connection failed. Please try again.", {
        title: "Could not log out",
      });
    }
  };

  // =========================================
  // PAGE TITLES
  // =========================================

  const pageTitles = {
    "/admin": "Dashboard",
    "/admin/members": "Members",
    "/admin/membership": "Membership",
    "/admin/donations": "Donations",
    "/admin/events": "Events",
    "/admin/notices": "Notices",
    "/admin/admins": "Admin Access",
    "/admin/reports": "Reports",
    "/admin/settings": "Settings",
    "/admin/account": "Account",
  };

  const currentTitle =
    pageTitles[location.pathname] || "Dashboard";

  // =========================================
  // AUTHENTICATION LOADING
  // =========================================

  if (authLoading) {
    return (
      <div className="admin-app">
        <div className="admin-loading">
          <div className="admin-loading-spinner" />
          <p>Verifying administrator session...</p>
        </div>
      </div>
    );
  }

  // Avoid rendering dashboard without an admin profile.
  if (!admin) {
    return null;
  }

  // =========================================
  // ADMIN LAYOUT
  // =========================================

  return (
    <div className="admin-app">

      {mobileMenuOpen && (
        <button
          type="button"
          className="admin-mobile-overlay"
          aria-label="Close navigation menu"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      <div
        className={`admin-sidebar-wrapper ${
          mobileMenuOpen ? "mobile-open" : ""
        }`}
      >
        <Sidebar
          activePath={location.pathname}
          collapsed={collapsed}
          onToggle={() => setCollapsed((value) => !value)}
          onNavigate={(path) => {
            if (path === "/admin/logout") {
              handleLogout();
            } else {
              navigate(path);
            }
          }}
        />
      </div>

      <div className="admin-main">

        <Topbar
          title={currentTitle}
          theme={theme}
          admin={admin}
          onThemeToggle={handleThemeToggle}
          onMenuToggle={() =>
            setMobileMenuOpen((value) => !value)
          }
          onLogout={handleLogout}
        />

        <main className="admin-content">
          <Outlet context={{ admin, setAdmin }} />
        </main>

      </div>

      <AdminDialog />
    </div>
  );
}

export default AdminLayout;
