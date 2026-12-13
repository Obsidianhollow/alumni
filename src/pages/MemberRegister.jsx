
import { useState } from "react";
import { Link } from "react-router-dom";
import {
  GraduationCap,
  UserRound,
  Mail,
  Phone,
  LockKeyhole,
  Eye,
  EyeOff,
  CalendarDays,
  BookOpen,
  ArrowRight,
  ShieldCheck,
  CheckCircle2,
} from "lucide-react";

import "./MemberRegister.css";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

const initialForm = {
  fullName: "",
  email: "",
  phone: "",
  graduationYear: "",
  department: "",
  password: "",
  confirmPassword: "",
};

function MemberRegister() {
  const [form, setForm] = useState(initialForm);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    const payload = {
      fullName: form.fullName.trim(),
      email: form.email.trim().toLowerCase(),
      password: form.password,
      phone: form.phone.trim(),
      graduationYear: form.graduationYear,
      department: form.department.trim(),
    };

    try {
      setLoading(true);

      const response = await fetch(
        `${API_BASE_URL}/api/auth/register`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        setError(
          result.message || "Registration failed. Please try again."
        );
        return;
      }

      setSuccess(true);
      setForm(initialForm);

    } catch (err) {
      console.error("Member registration error:", err);

      setError(
        "Unable to connect to the server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="member-register-page">
        <div className="member-register-success">

          <div className="member-success-icon">
            <CheckCircle2 size={42} />
          </div>

          <span className="member-register-eyebrow">
            REGISTRATION RECEIVED
          </span>

          <h1>Application Submitted!</h1>

          <p>
            Thank you for joining our Alumni Association.
            Your registration has been successfully submitted.
          </p>

          <div className="member-pending-notice">
            <ShieldCheck size={22} />

            <div>
              <strong>Awaiting Admin Approval</strong>
              <p>
                Your account is currently pending review.
                You will be able to access your member account
                after an administrator approves your application.
              </p>
            </div>
          </div>

          <Link to="/" className="member-register-home">
            Return to Homepage
            <ArrowRight size={18} />
          </Link>

        </div>
      </div>
    );
  }

  return (
    <div className="member-register-page">

      {/* LEFT BRAND SECTION */}

      <aside className="member-register-sidebar">

        <Link to="/" className="member-register-brand">
          <div className="member-brand-icon">
            <GraduationCap size={30} />
          </div>

          <div>
            <strong>ALUMNI ASSOCIATION</strong>
            <span>CONNECTING GENERATIONS</span>
          </div>
        </Link>

        <div className="member-register-intro">

          <span>YOUR JOURNEY CONTINUES</span>

          <h1>
            Once an alumnus,
            <br />
            <span>Always connected.</span>
          </h1>

          <p>
            Reconnect with your institution, build meaningful
            relationships and become part of a growing alumni
            community.
          </p>

          <div className="member-register-benefits">
            <div>
              <CheckCircle2 size={19} />
              Stay connected with alumni
            </div>

            <div>
              <CheckCircle2 size={19} />
              Participate in alumni events
            </div>

            <div>
              <CheckCircle2 size={19} />
              Access membership opportunities
            </div>
          </div>

        </div>

        <div className="member-register-sidebar-footer">
          <ShieldCheck size={17} />
          Secure registration with admin approval
        </div>

      </aside>

      {/* REGISTRATION FORM */}

      <main className="member-register-main">

        <div className="member-register-card">

          <div className="member-register-mobile-brand">
            <GraduationCap size={28} />
            ALUMNI ASSOCIATION
          </div>

          <div className="member-register-heading">
            <span>JOIN OUR COMMUNITY</span>

            <h2>Create your account</h2>

            <p>
              Fill in your details to register with the Alumni
              Association.
            </p>
          </div>

          <form onSubmit={handleSubmit}>

            {/* PERSONAL INFORMATION */}

            <div className="member-form-section-title">
              <UserRound size={17} />
              Personal Information
            </div>

            <div className="member-form-grid">

              <div className="member-form-field member-field-full">
                <label htmlFor="fullName">
                  Full Name <span>*</span>
                </label>

                <div className="member-input-wrapper">
                  <UserRound size={18} />

                  <input
                    id="fullName"
                    name="fullName"
                    type="text"
                    placeholder="Enter your full name"
                    value={form.fullName}
                    onChange={handleChange}
                    maxLength={100}
                    autoComplete="name"
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="member-form-field">
                <label htmlFor="email">
                  Email Address <span>*</span>
                </label>

                <div className="member-input-wrapper">
                  <Mail size={18} />

                  <input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="your@email.com"
                    value={form.email}
                    onChange={handleChange}
                    maxLength={254}
                    autoComplete="email"
                    required
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="member-form-field">
                <label htmlFor="phone">
                  Phone Number
                </label>

                <div className="member-input-wrapper">
                  <Phone size={18} />

                  <input
                    id="phone"
                    name="phone"
                    type="tel"
                    placeholder="Enter phone number"
                    value={form.phone}
                    onChange={handleChange}
                    maxLength={20}
                    autoComplete="tel"
                    disabled={loading}
                  />
                </div>
              </div>

            </div>

            {/* ACADEMIC INFORMATION */}

            <div className="member-form-section-title">
              <GraduationCap size={18} />
              Academic Information
            </div>

            <div className="member-form-grid">

              <div className="member-form-field">
                <label htmlFor="department">
                  Department / Branch
                </label>

                <div className="member-input-wrapper">
                  <BookOpen size={18} />

                  <input
                    id="department"
                    name="department"
                    type="text"
                    placeholder="e.g. Electrical Engineering"
                    value={form.department}
                    onChange={handleChange}
                    maxLength={100}
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="member-form-field">
                <label htmlFor="graduationYear">
                  Graduation Year
                </label>

                <div className="member-input-wrapper">
                  <CalendarDays size={18} />

                  <input
                    id="graduationYear"
                    name="graduationYear"
                    type="number"
                    placeholder="e.g. 2027"
                    min="1900"
                    max="2100"
                    value={form.graduationYear}
                    onChange={handleChange}
                    disabled={loading}
                  />
                </div>
              </div>

            </div>

            {/* ACCOUNT SECURITY */}

            <div className="member-form-section-title">
              <LockKeyhole size={17} />
              Account Security
            </div>

            <div className="member-form-grid">

              <div className="member-form-field">
                <label htmlFor="password">
                  Password <span>*</span>
                </label>

                <div className="member-input-wrapper">
                  <LockKeyhole size={18} />

                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Minimum 8 characters"
                    value={form.password}
                    onChange={handleChange}
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                    required
                    disabled={loading}
                  />

                  <button
                    type="button"
                    className="member-password-toggle"
                    onClick={() =>
                      setShowPassword((value) => !value)
                    }
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

              <div className="member-form-field">
                <label htmlFor="confirmPassword">
                  Confirm Password <span>*</span>
                </label>

                <div className="member-input-wrapper">
                  <LockKeyhole size={18} />

                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Re-enter your password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    autoComplete="new-password"
                    required
                    disabled={loading}
                  />

                  <button
                    type="button"
                    className="member-password-toggle"
                    onClick={() =>
                      setShowConfirmPassword((value) => !value)
                    }
                    aria-label={
                      showConfirmPassword
                        ? "Hide password"
                        : "Show password"
                    }
                  >
                    {showConfirmPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>
              </div>

            </div>

            {/* APPROVAL NOTICE */}

            <div className="member-register-approval">
              <ShieldCheck size={20} />

              <p>
                Your registration will be reviewed by the Alumni
                Association administration. Account access will
                be provided only after approval.
              </p>
            </div>

            {error && (
              <div className="member-register-error" role="alert">
                {error}
              </div>
            )}

            {/* SUBMIT */}

            <button
              type="submit"
              className="member-register-submit"
              disabled={loading}
            >
              {loading ? (
                "Submitting Registration..."
              ) : (
                <>
                  Submit Registration
                  <ArrowRight size={19} />
                </>
              )}
            </button>

          </form>

          <div className="member-register-login-link">
            Already have an account?
            {" "}
            <Link to="/member/login">
              Sign in
            </Link>
          </div>

          <p className="member-register-copyright">
            © {new Date().getFullYear()} Alumni Association.
            All rights reserved.
          </p>

        </div>

      </main>

    </div>
  );
}

export default MemberRegister;
