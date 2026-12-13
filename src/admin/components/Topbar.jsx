
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  Bell,
  Sun,
  Moon,
  Menu,
  ChevronDown,
  UserRound,
  LogOut,
  Settings,
} from "lucide-react";

function Topbar({
  title = "Dashboard",
  subtitle = "Welcome to your Alumni Association workspace.",
  theme = "light",
  onThemeToggle,
  onMenuToggle,
  admin = {
    fullName: "Raj Chauhan",
    role: "Super Administrator",
  },
  onLogout,
}) {
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const [searchValue, setSearchValue] = useState("");

  return (
    <header className="admin-topbar">
      <div className="topbar-left">
        <button
          className="mobile-menu-button"
          type="button"
          onClick={onMenuToggle}
          aria-label="Open navigation menu"
        >
          <Menu size={22} />
        </button>

        <div className="topbar-heading">
          <div className="topbar-breadcrumb">
            <span>Admin Portal</span>
            <span className="breadcrumb-divider">/</span>
            <span className="breadcrumb-current">{title}</span>
          </div>

          <h1>{title}</h1>
          <p>{subtitle}</p>
        </div>
      </div>

      <div className="topbar-right">
        <div className="topbar-search">
          <Search size={18} />

          <input
            type="search"
            placeholder="Search anything..."
            value={searchValue}
            onChange={(event) => setSearchValue(event.target.value)}
            aria-label="Search dashboard"
          />

          <kbd>⌘ K</kbd>
        </div>

        <button
          type="button"
          className="topbar-icon-button theme-toggle"
          onClick={onThemeToggle}
          aria-label="Toggle theme"
          title="Toggle day/night mode"
        >
          {theme === "dark" ? (
            <Sun size={19} />
          ) : (
            <Moon size={19} />
          )}
        </button>

        <button
          type="button"
          className="topbar-icon-button notification-button"
          aria-label="Notifications"
          title="Notifications"
        >
          <Bell size={19} />
          <span className="notification-dot" />
        </button>

        <div className="topbar-profile-wrapper">
          <button
            type="button"
            className="topbar-profile"
            onClick={() => setProfileOpen(!profileOpen)}
            aria-expanded={profileOpen}
          >
            <div className="profile-avatar">
              {admin.fullName?.charAt(0)?.toUpperCase() || "A"}
            </div>

            <div className="profile-info">
              <strong>{admin.fullName}</strong>
              <span>{admin.role}</span>
            </div>

            <ChevronDown size={16} />
          </button>

          {profileOpen && (
            <div className="profile-dropdown">
              <div className="dropdown-profile-heading">
                <UserRound size={17} />
                <span>My Account</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setProfileOpen(false);
                  navigate("/admin/account");
                }}
              >
                <Settings size={16} />
                Account Settings
              </button>

              <button
                type="button"
                className="dropdown-logout"
                onClick={() => {
                  setProfileOpen(false);
                  onLogout?.();
                }}
              >
                <LogOut size={16} />
                Sign Out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default Topbar;
