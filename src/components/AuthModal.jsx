
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../css/AuthModal.css";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5001";

const postJson = async (path, body) => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(body),
  });

  const result = await response.json().catch(() => ({}));

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Something went wrong. Please try again.");
  }

  return result;
};

function AuthModal({
  isOpen,
  mode,
  onClose,
  onModeChange,
  onAuthSuccess,
}) {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("");
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resetStep, setResetStep] = useState(false);
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmReset, setConfirmReset] = useState("");

  const navigate = useNavigate();
  const isLogin = mode === "login";

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleEscape);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen, onClose]);

  useEffect(() => {
    setMessage("");
    setMessageType("");
    setShowPassword(false);
    setResetStep(false);
  }, [mode]);

  if (!isOpen) return null;

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setMessage("");
    setMessageType("");
  };

  const showFeedback = (text, type = "error") => {
    setMessage(text);
    setMessageType(type);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    const email = formData.email.trim();

    if (!email || !formData.password) {
      showFeedback("Please fill in all required fields.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
      showFeedback("Please enter a valid email address.");
      return;
    }

    if (!isLogin) {
      if (!formData.name.trim()) {
        showFeedback("Please enter your full name.");
        return;
      }

      if (formData.password.length < 8) {
        showFeedback("Password must contain at least 8 characters.");
        return;
      }

      if (formData.password !== formData.confirmPassword) {
        showFeedback("Your passwords do not match.");
        return;
      }

      if (!termsAccepted) {
        showFeedback("Please accept the terms and privacy policy.");
        return;
      }
    }

    try {
      setLoading(true);

      if (!isLogin) {
        await postJson("/api/auth/register", {
          fullName: formData.name.trim(),
          email,
          password: formData.password,
        });
      }

      const result = await postJson("/api/auth/login", {
        email,
        password: formData.password,
      });

      onAuthSuccess?.(result.data);
      window.dispatchEvent(new Event("member-auth-changed"));
      onClose();
      navigate("/membership");
    } catch (error) {
      showFeedback(
        error instanceof TypeError
          ? "Unable to connect to the server. Please try again."
          : error.message
      );
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    const email = formData.email.trim();

    if (!email) {
      showFeedback("Please enter your email address first.");
      return;
    }

    try {
      setLoading(true);
      const result = await postJson("/api/auth/forgot-password", { email });
      setOtp("");
      setNewPassword("");
      setConfirmReset("");
      setResetStep(true);
      showFeedback(result.message, "success");
    } catch (error) {
      showFeedback(
        error instanceof TypeError
          ? "Unable to connect to the server. Please try again."
          : error.message
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReset = async (event) => {
    event.preventDefault();

    if (!/^\d{6}$/.test(otp.trim())) {
      showFeedback("Enter the 6-digit code from your email.");
      return;
    }

    if (newPassword.length < 8 || newPassword.length > 128) {
      showFeedback("Password must contain between 8 and 128 characters.");
      return;
    }

    if (newPassword !== confirmReset) {
      showFeedback("Your passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      const result = await postJson("/api/auth/reset-password", {
        email: formData.email.trim(),
        otp: otp.trim(),
        password: newPassword,
      });
      setResetStep(false);
      setOtp("");
      setNewPassword("");
      setConfirmReset("");
      showFeedback(result.message, "success");
    } catch (error) {
      showFeedback(
        error instanceof TypeError
          ? "Unable to connect to the server. Please try again."
          : error.message
      );
    } finally {
      setLoading(false);
    }
  };

  const switchMode = () => {
    setMessage("");
    setMessageType("");
    setShowPassword(false);
    onModeChange(isLogin ? "signup" : "login");
  };

  return (
    <div
      className="auth-modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="auth-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
      >
        {/* Close Button */}
        <button
          type="button"
          className="auth-modal-close"
          onClick={onClose}
          aria-label="Close authentication dialog"
        >
          ×
        </button>

        {/* Header */}
        <div className="auth-modal-header">
          <div className="auth-modal-eyebrow">
            Alumni Association
          </div>

          <h2 id="auth-modal-title">
            {resetStep
              ? "Reset your password."
              : isLogin
                ? "Welcome back."
                : "Join our community."}
          </h2>

          <p>
            {resetStep
              ? "Enter the code from your email and choose a new password."
              : isLogin
                ? "Sign in to reconnect with your alumni community."
                : "Create your alumni account and stay connected with your school."}
          </p>
        </div>

        {resetStep ? (
          <form className="auth-form" onSubmit={handleReset} noValidate>
            <div className="auth-field">
              <label htmlFor="reset-otp">Email code</label>
              <input
                id="reset-otp"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                placeholder="6-digit code"
                value={otp}
                onChange={(event) => setOtp(event.target.value)}
                required
              />
            </div>
            <div className="auth-field">
              <label htmlFor="reset-password">New password</label>
              <input
                id="reset-password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="At least 8 characters"
                value={newPassword}
                onChange={(event) => setNewPassword(event.target.value)}
                required
              />
            </div>
            <div className="auth-field">
              <label htmlFor="reset-confirm">Confirm password</label>
              <input
                id="reset-confirm"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                placeholder="Re-enter your password"
                value={confirmReset}
                onChange={(event) => setConfirmReset(event.target.value)}
                required
              />
            </div>
            {message && (
              <div
                className={messageType === "success" ? "auth-success-message" : "auth-error"}
                role="alert"
              >
                {message}
              </div>
            )}
            <button type="submit" className="auth-submit-button" disabled={loading}>
              {loading ? "Please wait..." : "Update password"}
            </button>
            <div className="auth-switch">
              <button type="button" onClick={() => setResetStep(false)}>
                Back to sign in
              </button>
            </div>
          </form>
        ) : (
        <>
        <form
          className="auth-form"
          onSubmit={handleSubmit}
          noValidate
        >
          {/* Full Name - Signup Only */}
          {!isLogin && (
            <div className="auth-field">
              <label htmlFor="auth-name">
                Full name
              </label>

              <input
                id="auth-name"
                name="name"
                type="text"
                placeholder="Enter your full name"
                value={formData.name}
                onChange={handleChange}
                autoComplete="name"
                required
              />
            </div>
          )}

          {/* Email */}
          <div className="auth-field">
            <label htmlFor="auth-email">
              Email address
            </label>

            <input
              id="auth-email"
              name="email"
              type="email"
              placeholder="you@example.com"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          {/* Password */}
          <div className="auth-field">
            <div className="auth-label-row">
              <label htmlFor="auth-password">
                Password
              </label>

              {isLogin && (
                <button
                  type="button"
                  className="forgot-password"
                  onClick={handleForgotPassword}
                >
                  Forgot password?
                </button>
              )}
            </div>

            <div className="password-wrapper">
              <input
                id="auth-password"
                name="password"
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleChange}
                autoComplete={
                  isLogin
                    ? "current-password"
                    : "new-password"
                }
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowPassword((prev) => !prev)
                }
                aria-label={
                  showPassword ? "Hide password" : "Show password"
                }
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {/* Confirm Password - Signup Only */}
          {!isLogin && (
            <div className="auth-field">
              <label htmlFor="auth-confirm-password">
                Confirm password
              </label>

              <input
                id="auth-confirm-password"
                name="confirmPassword"
                type={showPassword ? "text" : "password"}
                placeholder="Re-enter your password"
                value={formData.confirmPassword}
                onChange={handleChange}
                autoComplete="new-password"
                required
              />
            </div>
          )}

          {/* Terms and Conditions */}
          {!isLogin && (
            <label className="terms-checkbox">
              <input
                type="checkbox"
                checked={termsAccepted}
                onChange={(event) =>
                  setTermsAccepted(event.target.checked)
                }
                required
              />

              <span>
                I agree to the terms and privacy policy.
              </span>
            </label>
          )}

          {/* Feedback Message */}
          {message && (
            <div
              className={
                messageType === "success"
                  ? "auth-success-message"
                  : "auth-error"
              }
              role="alert"
            >
              {message}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            className="auth-submit-button"
            disabled={loading}
          >
            {loading
              ? "Please wait..."
              : isLogin
                ? "Sign in"
                : "Create account"}
          </button>
        </form>

        {/* Switch Login / Signup */}
        <div className="auth-switch">
          <span>
            {isLogin
              ? "Don't have an account?"
              : "Already have an account?"}
          </span>

          <button
            type="button"
            onClick={switchMode}
          >
            {isLogin ? "Sign up" : "Login"}
          </button>
        </div>
        </>
        )}
      </div>
    </div>
  );
}

export default AuthModal;
