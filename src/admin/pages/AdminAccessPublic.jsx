import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowRight, LockKeyhole, Mail, MessageSquare, User } from "lucide-react";

import "../styles/admin-login.css";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5001";

const postJson = async (path, body) => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await response.json().catch(() => ({}));

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Request failed. Please try again.");
  }

  return result;
};

function AccessCard({ eyebrow, title, subtitle, children }) {
  return (
    <div className="admin-login-page">
      <div className="admin-login-form-section" style={{ flex: 1 }}>
        <div className="admin-login-card">
          <div className="admin-login-heading">
            <span>{eyebrow}</span>
            <h2>{title}</h2>
            <p>{subtitle}</p>
          </div>

          {children}

          <div className="admin-login-links">
            <Link to="/admin/login">Back to admin sign in</Link>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ id, label, icon: Icon, children }) {
  return (
    <div className="admin-login-field">
      <label htmlFor={id}>{label}</label>
      <div className="admin-login-input-wrapper">
        <Icon size={19} />
        {children}
      </div>
    </div>
  );
}

export function RequestAdminAccess() {
  const [form, setForm] = useState({ fullName: "", email: "", reason: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const update = (event) =>
    setForm({ ...form, [event.target.name]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      setLoading(true);
      await postJson("/api/admin/access-request", form);
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AccessCard
      eyebrow="ADMINISTRATOR PORTAL"
      title="Request admin access"
      subtitle="The super admin reviews every request. If approved, you will receive an invitation link."
    >
      {done ? (
        <div className="admin-login-success">
          Request submitted. You will hear back once the super admin has
          reviewed it.
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <Field id="request-name" label="Full name" icon={User}>
            <input
              id="request-name"
              name="fullName"
              maxLength={100}
              required
              disabled={loading}
              value={form.fullName}
              onChange={update}
            />
          </Field>

          <Field id="request-email" label="Email address" icon={Mail}>
            <input
              id="request-email"
              name="email"
              type="email"
              required
              disabled={loading}
              value={form.email}
              onChange={update}
            />
          </Field>

          <Field id="request-reason" label="Why do you need access?" icon={MessageSquare}>
            <textarea
              id="request-reason"
              name="reason"
              minLength={10}
              maxLength={1000}
              required
              disabled={loading}
              value={form.reason}
              onChange={update}
            />
          </Field>

          {error && (
            <div className="admin-login-error" role="alert">
              {error}
            </div>
          )}

          <button type="submit" className="admin-login-submit" disabled={loading}>
            {loading ? "Submitting..." : (
              <>
                Submit request
                <ArrowRight size={19} />
              </>
            )}
          </button>
        </form>
      )}
    </AccessCard>
  );
}

export function AcceptAdminInvitation() {
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token") || "";

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [account, setAccount] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);
      const result = await postJson("/api/admin/accept-invitation", {
        token,
        password,
      });
      setAccount(result.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AccessCard
      eyebrow="ADMIN INVITATION"
      title="Set up your admin account"
      subtitle="Choose a password to activate your administrator account."
    >
      {!token ? (
        <div className="admin-login-error" role="alert">
          This invitation link is incomplete. Ask the super admin for a new one.
        </div>
      ) : account ? (
        <div className="admin-login-success">
          Account created for {account.email}.{" "}
          <Link to="/admin/login">Sign in now</Link>.
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <Field id="invite-password" label="Password" icon={LockKeyhole}>
            <input
              id="invite-password"
              type="password"
              minLength={8}
              maxLength={128}
              autoComplete="new-password"
              required
              disabled={loading}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
            />
          </Field>

          <Field id="invite-confirm" label="Confirm password" icon={LockKeyhole}>
            <input
              id="invite-confirm"
              type="password"
              autoComplete="new-password"
              required
              disabled={loading}
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
            />
          </Field>

          {error && (
            <div className="admin-login-error" role="alert">
              {error}
            </div>
          )}

          <button type="submit" className="admin-login-submit" disabled={loading}>
            {loading ? "Creating account..." : (
              <>
                Create account
                <ArrowRight size={19} />
              </>
            )}
          </button>
        </form>
      )}
    </AccessCard>
  );
}
