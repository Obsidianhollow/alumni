import { useState } from "react";
import { useOutletContext } from "react-router-dom";

import { adminRequest } from "../api.js";

function Account() {
  const { admin, setAdmin } = useOutletContext();
  const [fullName, setFullName] = useState(admin.fullName || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    const changingPassword = newPassword || confirmPassword || currentPassword;

    if (changingPassword) {
      if (!currentPassword || !newPassword) {
        setError("Enter your current password and a new password.");
        return;
      }
      if (newPassword !== confirmPassword) {
        setError("New passwords do not match.");
        return;
      }
    }

    try {
      setSaving(true);
      const data = await adminRequest("/api/admin/me", {
        method: "PATCH",
        body: {
          fullName,
          ...(changingPassword ? { currentPassword, newPassword } : {}),
        },
      });
      setAdmin((current) => ({ ...current, fullName: data.fullName }));
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setMessage(
        changingPassword
          ? "Account updated. Other sessions for this account have been signed out."
          : "Name updated."
      );
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-list-page">
      <div className="admin-list-header">
        <div>
          <h2>Account Settings</h2>
          <p>Update your name or password. Your email stays the same.</p>
        </div>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {message && <div className="admin-alert admin-alert-success">{message}</div>}

      <form className="admin-settings-card" onSubmit={handleSubmit}>
        <label className="admin-settings-field">
          <span>Name</span>
          <input
            type="text"
            required
            maxLength={100}
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
          />
        </label>

        <label className="admin-settings-field">
          <span>Email</span>
          <input type="email" value={admin.email || ""} disabled />
        </label>

        <label className="admin-settings-field">
          <span>Current password</span>
          <input
            type="password"
            autoComplete="current-password"
            value={currentPassword}
            onChange={(event) => setCurrentPassword(event.target.value)}
          />
        </label>

        <label className="admin-settings-field">
          <span>New password</span>
          <input
            type="password"
            autoComplete="new-password"
            minLength={8}
            value={newPassword}
            onChange={(event) => setNewPassword(event.target.value)}
          />
        </label>

        <label className="admin-settings-field">
          <span>Confirm new password</span>
          <input
            type="password"
            autoComplete="new-password"
            value={confirmPassword}
            onChange={(event) => setConfirmPassword(event.target.value)}
          />
        </label>

        <small className="admin-settings-meta">
          Leave the password fields empty to change only your name.
        </small>

        <button
          type="submit"
          className="admin-button admin-button-primary"
          disabled={saving}
        >
          {saving ? "Saving..." : "Save account"}
        </button>
      </form>
    </div>
  );
}

export default Account;
