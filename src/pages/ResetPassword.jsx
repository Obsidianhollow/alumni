import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import "../css/AuthModal.css";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5001";

const ResetPassword = () => {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (password.length < 8 || password.length > 128) {
      setSuccess(false);
      setMessage("Password must contain between 8 and 128 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setSuccess(false);
      setMessage("Your passwords do not match.");
      return;
    }

    if (!/^[a-f0-9]{64}$/i.test(token)) {
      setSuccess(false);
      setMessage("This reset link is incomplete. Use the code from the email instead.");
      return;
    }

    try {
      setLoading(true);
      const response = await fetch(`${API_BASE_URL}/api/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ token, password }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Could not reset the password.");
      }

      setSuccess(true);
      setMessage(data.message || "Password updated. You can sign in now.");
    } catch (error) {
      setSuccess(false);
      setMessage(
        error instanceof TypeError
          ? "Unable to connect to the server. Please try again."
          : error.message
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-modal-overlay">
      <div className="auth-modal" role="main">
        <div className="auth-modal-header">
          <div className="auth-modal-eyebrow">Alumni Association</div>
          <h2>Choose a new password.</h2>
          <p>This page opened from the reset link in your email.</p>
        </div>

        {success ? (
          <div className="auth-form">
            <div className="auth-success-message" role="status">
              {message}
            </div>
            <Link to="/" className="auth-submit-button" style={{ textDecoration: "none" }}>
              Back to the site
            </Link>
          </div>
        ) : (
          <form className="auth-form" onSubmit={handleSubmit} noValidate>
            <div className="auth-field">
              <label htmlFor="new-password">New password</label>
              <div className="password-wrapper">
                <input
                  id="new-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="new-password"
                  placeholder="At least 8 characters"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword((current) => !current)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="confirm-new-password">Confirm password</label>
              <input
                id="confirm-new-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Re-enter your password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                required
              />
            </div>

            {message && (
              <div className="auth-error" role="alert">
                {message}
              </div>
            )}

            <button type="submit" className="auth-submit-button" disabled={loading}>
              {loading ? "Please wait..." : "Update password"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default ResetPassword;
