import { useEffect, useState } from "react";

import { adminRequest, formatCurrency, formatDate } from "../api.js";
import PaymentAccountSettings from "../components/PaymentAccountSettings.jsx";
import { confirmDialog } from "../components/AdminDialog.jsx";

function Settings() {
  const [fee, setFee] = useState(null);
  const [amount, setAmount] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    adminRequest("/api/membership/admin/settings/fee")
      .then((data) => {
        setFee(data);
        setAmount(String(data.amount));
      })
      .catch((err) => setError(err.message));
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    const nextAmount = Number(amount);

    const confirmed = await confirmDialog(
      `New payments will use ${formatCurrency(nextAmount)} instead of ${formatCurrency(fee.amount)}. Applications that already paid keep their original amount.`,
      { title: "Update membership fee", confirmLabel: "Save fee" }
    );

    if (!confirmed) return;

    try {
      setSaving(true);
      const data = await adminRequest("/api/membership/admin/settings/fee", {
        method: "PATCH",
        body: { amount: nextAmount },
      });
      setFee(data);
      setAmount(String(data.amount));
      setMessage("Membership fee updated.");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const unchanged = fee && Number(amount) === fee.amount;

  return (
    <div className="admin-list-page">
      <div className="admin-list-header">
        <div>
          <h2>Settings</h2>
          <p>Configure membership fee and where payments are received.</p>
        </div>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {message && (
        <div className="admin-alert admin-alert-success">{message}</div>
      )}

      <form className="admin-settings-card" onSubmit={handleSubmit}>
        <div>
          <h3>Membership fee</h3>
          <p>
            One-time fee for lifetime membership. Applications that have
            already submitted a payment keep the amount they paid.
          </p>
        </div>

        <label className="admin-settings-field">
          <span>Amount (₹)</span>
          <input
            type="number"
            min="1"
            max="100000"
            step="1"
            required
            disabled={!fee || saving}
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
          />
        </label>

        {fee && (
          <small className="admin-settings-meta">
            Current fee: {formatCurrency(fee.amount)} · Last updated{" "}
            {formatDate(fee.updatedAt)}
          </small>
        )}

        <button
          type="submit"
          className="admin-button admin-button-primary"
          disabled={!fee || saving || unchanged}
        >
          {saving ? "Saving..." : "Save fee"}
        </button>
      </form>

      <PaymentAccountSettings />
    </div>
  );
}

export default Settings;
