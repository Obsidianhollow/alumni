import { useEffect, useState } from "react";
import { Landmark, QrCode, Smartphone } from "lucide-react";

import { adminRequest, formatDate } from "../api.js";

const ENDPOINT = "/api/membership/admin/settings/payment-account";

const EMPTY_FORM = {
  method: "upi",
  payeeName: "",
  upiId: "",
  accountNumber: "",
  confirmAccountNumber: "",
  ifsc: "",
  bankName: "",
};

const formFromAccount = (account) =>
  account
    ? {
        ...EMPTY_FORM,
        ...account,
        confirmAccountNumber: account.accountNumber || "",
      }
    : EMPTY_FORM;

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

  const setMethod = (method) => {
    setForm((current) => ({ ...current, method }));
    setPreview(null);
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

    const destination =
      form.method === "upi"
        ? `UPI ID ${form.upiId}`
        : `account ${form.accountNumber} (IFSC ${form.ifsc.toUpperCase()})`;

    if (
      !window.confirm(
        `All new membership and donation QR codes will pay into ${destination}, in the name "${form.payeeName}".\n\nHave you scanned the test QR and checked the name?`
      )
    ) {
      return;
    }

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
  const isBank = form.method === "bank";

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

      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {message && <div className="admin-alert admin-alert-success">{message}</div>}

      {!canEdit ? (
        <small className="admin-settings-meta">
          Only the super admin can change the receiving account.
        </small>
      ) : (
        <>
          <div className="admin-tabs pay-account-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={!isBank}
              className={!isBank ? "active" : ""}
              onClick={() => setMethod("upi")}
            >
              <Smartphone size={14} /> UPI ID
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={isBank}
              className={isBank ? "active" : ""}
              onClick={() => setMethod("bank")}
            >
              <Landmark size={14} /> Bank account
            </button>
          </div>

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

          {!isBank ? (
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
          ) : (
            <>
              <label className="admin-settings-field">
                <span>Account number</span>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  autoComplete="off"
                  maxLength={18}
                  value={form.accountNumber}
                  onChange={update("accountNumber")}
                />
              </label>
              <label className="admin-settings-field">
                <span>Confirm account number</span>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  autoComplete="off"
                  maxLength={18}
                  onPaste={(event) => event.preventDefault()}
                  value={form.confirmAccountNumber}
                  onChange={update("confirmAccountNumber")}
                />
              </label>
              <div className="pay-account-row">
                <label className="admin-settings-field">
                  <span>IFSC</span>
                  <input
                    type="text"
                    required
                    autoComplete="off"
                    maxLength={11}
                    placeholder="SBIN0001234"
                    value={form.ifsc}
                    onChange={update("ifsc")}
                    style={{ textTransform: "uppercase" }}
                  />
                </label>
                <label className="admin-settings-field">
                  <span>Bank name (optional)</span>
                  <input
                    type="text"
                    maxLength={100}
                    value={form.bankName}
                    onChange={update("bankName")}
                  />
                </label>
              </div>
              <small className="pay-account-warning">
                Bank-account QRs work in BHIM and most bank apps, but some UPI
                apps refuse them. A UPI ID linked to this account works
                everywhere, so prefer it if the association has one.
              </small>
            </>
          )}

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
