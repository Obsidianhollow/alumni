
import { useEffect, useState } from "react";
import {
  Link,
  NavLink,
  useLocation,
} from "react-router-dom";

import AuthModal from "./AuthModal.jsx";
import "../css/Navbar.css";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5001";

// =========================================
// NAVIGATION LINKS
// =========================================

const navLinks = [
  {
    name: "Home",
    href: "/",
  },
  {
    name: "About Us",
    href: "/about",
    dropdown: [
      {
        name: "Founding Members",
        href: "/about/founding-member",
      },
      {
        name: "Core Committee Members",
        href: "/about/core-committee-members",
      },
      {
        name: "Alumni Directory",
        href: "/about/alumni-directory",
      },
      {
        name: "Members",
        href: "/members",
      },
      {
        name: "Alumni Achievements",
        href: "/about/alumni-achievements",
      },
    ],
  },
  {
    name: "Members",
    href: "/members",
  },
  {
    name: "Events",
    href: "/events",
  },
  {
    name: "Gallery",
    href: "/gallery",
  },
];

// =========================================
// NAVBAR COMPONENT
// =========================================

function Navbar() {
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [authMode, setAuthMode] = useState("login");
  const [aboutOpen, setAboutOpen] = useState(false);
  const [member, setMember] = useState(null);

  // =========================================
  // LOAD LOGGED-IN MEMBER
  // =========================================

  useEffect(() => {
    const controller = new AbortController();

    fetch(`${API_BASE_URL}/api/auth/me`, {
      credentials: "include",
      signal: controller.signal,
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((result) => setMember(result?.success ? result.data : null))
      .catch(() => {});

    return () => controller.abort();
  }, []);

  const handleLogout = async () => {
    try {
      await fetch(`${API_BASE_URL}/api/auth/logout`, {
        method: "POST",
        credentials: "include",
      });
    } finally {
      setMember(null);
      closeMenu();
      window.dispatchEvent(new Event("member-auth-changed"));
    }
  };

  const firstName = member?.fullName?.split(" ")[0] || "Account";

  // =========================================
  // CLOSE MOBILE MENU
  // =========================================

  const closeMenu = () => {
    setMenuOpen(false);
    setAboutOpen(false);
  };

  // =========================================
  // OPEN AUTH MODAL
  // =========================================

  const openAuth = (mode) => {
    setAuthMode(mode);
    setAuthOpen(true);
    closeMenu();
  };

  // =========================================
  // CLOSE AUTH MODAL
  // =========================================

  const closeAuth = () => {
    setAuthOpen(false);
  };

  // =========================================
  // ACTIVE NAVIGATION CHECK
  // =========================================

  const isLinkActive = (link) => {
    if (link.href === "/") {
      return (
        location.pathname === "/" &&
        location.hash === ""
      );
    }

    if (link.href === "/about") {
      return location.pathname.startsWith("/about");
    }

    if (link.href === "/gallery") {
      return location.pathname === "/gallery";
    }

    if (link.href.includes("#")) {
      const targetHash = link.href.substring(
        link.href.indexOf("#")
      );

      return (
        location.pathname === "/" &&
        location.hash === targetHash
      );
    }

    return location.pathname === link.href;
  };

  // =========================================
  // SCROLL TO HASH SECTION
  // =========================================

  useEffect(() => {
    if (!location.hash) return;

    const sectionId = decodeURIComponent(
      location.hash.substring(1)
    );

    let firstFrame;
    let secondFrame;

    firstFrame = requestAnimationFrame(() => {
      secondFrame = requestAnimationFrame(() => {
        const section = document.getElementById(sectionId);

        if (section) {
          section.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      });
    });

    return () => {
      cancelAnimationFrame(firstFrame);
      cancelAnimationFrame(secondFrame);
    };
  }, [location.pathname, location.hash]);

  // =========================================
  // CLOSE MOBILE MENU ON ROUTE CHANGE
  // =========================================

  useEffect(() => {
    setMenuOpen(false);
    setAboutOpen(false);
  }, [location.pathname, location.hash]);

  // =========================================
  // MOBILE MENU ESCAPE HANDLER
  // =========================================

  useEffect(() => {
    if (!menuOpen) return;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        closeMenu();
      }
    };

    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [menuOpen]);

  // =========================================
  // RENDER
  // =========================================

  return (
    <>
      <header className="site-navbar">
        <div className="navbar-inner">

          {/* BRAND LOGO AND SCHOOL NAME */}

          <Link
            to="/"
            className="navbar-brand"
            onClick={closeMenu}
            aria-label="Alumni Association Home"
          >
            <img
              src="/alumni-logo.png"
              alt="Alumni Association Logo"
              className="navbar-logo"
            />

            <div className="navbar-brand-text">
              <span className="school-name">
                Assembly of God
              </span>

              <span className="school-name">
                Church School
              </span>

              <span className="association-name">
                Alumni Association
              </span>
            </div>
          </Link>

          {/* DESKTOP NAVIGATION */}

          <nav
            className="desktop-nav"
            aria-label="Main navigation"
          >
            {navLinks.map((link) => (
              <div
                key={link.name}
                className={`nav-item ${
                  link.dropdown ? "has-dropdown" : ""
                }`}
              >
                <Link
                  to={link.href}
                  className={`nav-link ${
                    isLinkActive(link) ? "active" : ""
                  }`}
                  onClick={closeMenu}
                >
                  {link.name}
                </Link>

                {/* DESKTOP DROPDOWN */}

                {link.dropdown && (
                  <div className="dropdown-menu">
                    {link.dropdown.map((item) => (
                      <NavLink
                        key={item.name}
                        to={item.href}
                        className={({ isActive }) =>
                          `dropdown-item ${
                            isActive ? "active" : ""
                          }`
                        }
                        onClick={closeMenu}
                      >
                        {item.name}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>

          {/* NAVBAR RIGHT SIDE */}

          <div className="navbar-right">

            {/* DESKTOP MEMBERSHIP BUTTON */}

            <Link
              to="/membership"
              className="membership-nav-button"
              onClick={closeMenu}
            >
              <span>Membership</span>

              <span className="membership-nav-arrow">
                ↗
              </span>
            </Link>

            {/* DESKTOP AUTH BUTTONS */}

            <div className="auth-buttons">
              {member ? (
                <>
                  <Link
                    to="/membership/status"
                    className="login-button"
                    title={member.email}
                  >
                    Hi, {firstName}
                  </Link>

                  <button
                    type="button"
                    className="signup-button"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="login-button"
                    onClick={() => openAuth("login")}
                  >
                    Login
                  </button>

                  <button
                    type="button"
                    className="signup-button"
                    onClick={() => openAuth("signup")}
                  >
                    Sign up
                  </button>
                </>
              )}
            </div>

            {/* MOBILE MENU BUTTON */}

            <button
              type="button"
              className="menu-button"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-label={
                menuOpen
                  ? "Close navigation menu"
                  : "Open navigation menu"
              }
              aria-expanded={menuOpen}
              aria-controls="mobile-navigation"
            >
              <span
                className={
                  menuOpen ? "line rotate-top" : "line"
                }
              />

              <span
                className={
                  menuOpen ? "line hide-line" : "line"
                }
              />

              <span
                className={
                  menuOpen ? "line rotate-bottom" : "line"
                }
              />
            </button>
          </div>
        </div>

        {/* MOBILE NAVIGATION */}

        <div
          id="mobile-navigation"
          className={`mobile-menu ${
            menuOpen ? "open" : ""
          }`}
        >
          <div className="mobile-menu-content">

            <div className="mobile-menu-label">
              Navigation
            </div>

            {navLinks.map((link) => (
              <div
                key={link.name}
                className="mobile-nav-wrapper"
              >
                <div className="mobile-nav-row">
                  <Link
                    to={link.href}
                    className={`mobile-nav-link ${
                      isLinkActive(link) ? "active" : ""
                    }`}
                    onClick={closeMenu}
                  >
                    {link.name}
                  </Link>

                  {/* MOBILE DROPDOWN TOGGLE */}

                  {link.dropdown && (
                    <button
                      type="button"
                      className="mobile-dropdown-toggle"
                      onClick={() =>
                        setAboutOpen((prev) => !prev)
                      }
                      aria-label="Toggle About Us menu"
                      aria-expanded={aboutOpen}
                    >
                      {aboutOpen ? "−" : "+"}
                    </button>
                  )}
                </div>

                {/* MOBILE DROPDOWN ITEMS */}

                {link.dropdown && aboutOpen && (
                  <div className="mobile-dropdown">
                    {link.dropdown.map((item) => (
                      <NavLink
                        key={item.name}
                        to={item.href}
                        className={({ isActive }) =>
                          `mobile-dropdown-item ${
                            isActive ? "active" : ""
                          }`
                        }
                        onClick={closeMenu}
                      >
                        {item.name}
                      </NavLink>
                    ))}
                  </div>
                )}
              </div>
            ))}

            {/* MOBILE MEMBERSHIP BUTTON */}

            <Link
              to="/membership"
              className="mobile-membership-button"
              onClick={closeMenu}
            >
              Membership <span>↗</span>
            </Link>

            {/* MOBILE AUTH BUTTONS */}

            <div className="mobile-auth-buttons">
              {member ? (
                <>
                  <Link
                    to="/membership/status"
                    className="mobile-login-button"
                    onClick={closeMenu}
                  >
                    Hi, {firstName}
                  </Link>

                  <button
                    type="button"
                    className="mobile-signup-button"
                    onClick={handleLogout}
                  >
                    Logout
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    className="mobile-login-button"
                    onClick={() => openAuth("login")}
                  >
                    Login
                  </button>

                  <button
                    type="button"
                    className="mobile-signup-button"
                    onClick={() => openAuth("signup")}
                  >
                    Sign up
                  </button>
                </>
              )}
            </div>

          </div>
        </div>
      </header>

      {/* AUTHENTICATION MODAL */}

      <AuthModal
        isOpen={authOpen}
        mode={authMode}
        onClose={closeAuth}
        onModeChange={setAuthMode}
        onAuthSuccess={setMember}
      />
    </>
  );
}

export default Navbar;
