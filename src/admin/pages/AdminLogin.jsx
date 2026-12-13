
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Eye,
  EyeOff,
  GraduationCap,
  LockKeyhole,
  Mail,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

import "../styles/admin-login.css";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5001";

function AdminLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (event) => {
    event.preventDefault();

    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${API_BASE_URL}/api/admin/login`,
        {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email: email.trim(),
            password,
          }),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(
          result.message || "Login failed. Please try again."
        );
        return;
      }

      navigate("/admin", { replace: true });

    } catch (error) {
      console.error("Admin login error:", error);
      setError(
        "Unable to connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="admin-login-page">

      <div className="admin-login-decoration">
        <div className="admin-login-brand">
          <div className="admin-login-logo">
            <GraduationCap size={30} />
          </div>

          <div>
            <h2>ALUMNI ASSOCIATION</h2>
            <p>Management Portal</p>
          </div>
        </div>

        <div className="admin-login-message">
          <span>WELCOME BACK</span>

          <h1>
            Connecting
            <br />
            <span>Generations.</span>
          </h1>

          <p>
            A dedicated space to manage alumni connections,
            memberships, events and institutional growth.
          </p>
        </div>

        <div className="admin-login-decoration-footer">
          <ShieldCheck size={17} />
          Secure Administrator Access
        </div>
      </div>

      <div className="admin-login-form-section">

        <div className="admin-login-card">

          <div className="admin-login-mobile-logo">
            <GraduationCap size={30} />
            <span>ALUMNI ASSOCIATION</span>
          </div>

          <div className="admin-login-heading">
            <span>ADMINISTRATOR PORTAL</span>
            <h2>Sign in to your account</h2>
            <p>
              Enter your administrator credentials to continue.
            </p>
          </div>

          <form onSubmit={handleLogin}>

            <div className="admin-login-field">
              <label htmlFor="admin-email">
                Email Address
              </label>

              <div className="admin-login-input-wrapper">
                <Mail size={19} />

                <input
                  id="admin-email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(event) =>
                    setEmail(event.target.value)
                  }
                  autoComplete="username"
                  required
                  disabled={loading}
                />
              </div>
            </div>

            <div className="admin-login-field">
              <label htmlFor="admin-password">
                Password
              </label>

              <div className="admin-login-input-wrapper">
                <LockKeyhole size={19} />

                <input
                  id="admin-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  autoComplete="current-password"
                  required
                  disabled={loading}
                />

                <button
                  type="button"
                  className="admin-password-toggle"
                  onClick={() =>
                    setShowPassword((value) => !value)
                  }
                  aria-label={
                    showPassword
                      ? "Hide password"
                      : "Show password"
                  }
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {error && (
              <div
                className="admin-login-error"
                role="alert"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              className="admin-login-submit"
              disabled={loading}
            >
              {loading ? (
                "Signing in..."
              ) : (
                <>
                  Sign In
                  <ArrowRight size={19} />
                </>
              )}
            </button>

          </form>

          <div className="admin-login-links">
            <Link to="/admin/request-access">Need admin access? Request it</Link>
          </div>

          <div className="admin-login-security">
            <ShieldCheck size={17} />
            <span>
              Protected administrator authentication
            </span>
          </div>

          <p className="admin-login-copyright">
            © {new Date().getFullYear()} Alumni Association.
            All rights reserved.
          </p>

        </div>

      </div>

    </div>
  );
}

export default AdminLogin;
