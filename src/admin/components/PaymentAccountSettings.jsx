import { useEffect, useState } from "react";
import { QrCode } from "lucide-react";

import { adminRequest, formatDate } from "../api.js";
import { confirmDialog } from "./AdminDialog.jsx";

const ENDPOINT = "/api/membership/admin/settings/payment-account";

const EMPTY_FORM = {
  method: "upi",
  payeeName: "",
  upiId: "",
};

// Only UPI IDs are supported: bank-account QRs were declined by UPI apps.
const formFromAccount = (account) =>
  account?.method === "upi"
    ? { method: "upi", payeeName: account.payeeName || "", upiId: account.upiId || "" }
    : { ...EMPTY_FORM, payeeName: account?.payeeName || "" };

function PaymentAccountSettings() {
  const [data, setData] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    adminRequest(ENDPOINT)
      .then((result) => {
        setData(result);
        setForm(formFromAccount(result.account));
      })
      .catch((err) => setError(err.message));
  }, []);

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
    setPreview(null);
    setMessage("");
    setError("");
  };

  const handlePreview = async () => {
    setError("");
    try {
      setBusy("preview");
      setPreview(await adminRequest(`${ENDPOINT}/preview`, { method: "POST", body: form }));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setError("");
    setMessage("");

    const destination = `UPI ID ${form.upiId}`;

    const confirmed = await confirmDialog(
      `All new membership and donation QR codes will pay into ${destination}, in the name "${form.payeeName}". Scan the test QR and check the name before saving.`,
      { title: "Save receiving account", confirmLabel: "Save account" }
    );

    if (!confirmed) return;

    try {
      setBusy("save");
      const result = await adminRequest(ENDPOINT, { method: "PUT", body: form });
      setData(result);
      setForm(formFromAccount(result.account));
      setPreview(null);
      setMessage("Receiving account saved. New QR codes use it immediately.");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy("");
    }
  };

  if (!data && !error) {
    return <div className="admin-settings-card">Loading receiving account...</div>;
  }

  const effective = data?.effective;
  const canEdit = Boolean(data?.canEdit);

  return (
    <form className="admin-settings-card pay-account-card" onSubmit={handleSave}>
      <div>
        <h3>Receiving account</h3>
        <p>
          Every membership and donation QR is generated for this account, with
          the exact amount and the member's reference filled in.
        </p>
      </div>

      <div className="pay-account-current">
        <span>Members currently pay into</span>
        {effective ? (
          <>
            <strong>{effective.payTo.label}</strong>
            <small>
              Name: {effective.payeeName} ·{" "}
              {effective.source === "env"
                ? "server default from .env"
                : `set by admin, ${formatDate(data.account?.updatedAt)}`}
            </small>
          </>
        ) : (
          <strong className="pay-account-missing">
            Nothing configured. Members cannot pay yet.
          </strong>
        )}
      </div>

      {data?.unsupportedStored && (
        <div className="admin-alert admin-alert-error">
          A bank account was saved earlier, but bank-account QR codes are
          declined by UPI apps, so it is not being used. Save a UPI ID below.
        </div>
      )}

      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {message && <div className="admin-alert admin-alert-success">{message}</div>}

      {!canEdit ? (
        <small className="admin-settings-meta">
          Only the super admin can change the receiving account.
        </small>
      ) : (
        <>
          <label className="admin-settings-field">
            <span>Account holder name</span>
            <input
              type="text"
              required
              maxLength={100}
              placeholder="Exactly as registered with the bank"
              value={form.payeeName}
              onChange={update("payeeName")}
            />
          </label>

          <label className="admin-settings-field">
            <span>UPI ID</span>
            <input
              type="text"
              required
              autoComplete="off"
              placeholder="association@sbi"
              value={form.upiId}
              onChange={update("upiId")}
            />
          </label>
          <small className="admin-settings-meta">
            Use the UPI ID linked to the association's bank account. A
            merchant UPI ID (PhonePe Business, Paytm Business or the bank's
            business UPI) is the most reliable for collecting payments.
          </small>

          <div className="pay-account-actions">
            <button
              type="button"
              className="admin-button"
              onClick={handlePreview}
              disabled={Boolean(busy)}
            >
              <QrCode size={15} />
              {busy === "preview" ? "Generating..." : "Generate ₹1 test QR"}
            </button>
            <button
              type="submit"
              className="admin-button admin-button-primary"
              disabled={Boolean(busy) || !preview}
              title={!preview ? "Generate and scan a test QR first" : undefined}
            >
              {busy === "save" ? "Saving..." : "Save account"}
            </button>
          </div>

          {preview && (
            <div className="pay-account-preview">
              <img src={preview.qrDataUrl} alt="Test UPI QR for ₹1" width={180} height={180} />
              <div>
                <strong>Scan this with your phone before saving</strong>
                <p>
                  Your UPI app should show <b>{preview.payeeName}</b> and ₹1.
                  If the name shown is different, the details are wrong. Paying
                  the ₹1 confirms the money actually reaches this account.
                </p>
                <small>{preview.payTo.label} · Ref {preview.reference}</small>
              </div>
            </div>
          )}
        </>
      )}
    </form>
  );
}

export default PaymentAccountSettings;
