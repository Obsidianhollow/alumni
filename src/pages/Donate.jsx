import { useEffect, useState } from "react";
import "../css/Donation.css";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5001";
const STORAGE_KEY = "donation-reference";
const UTR_PATTERN = /^\d{12}$/;

const formatINR = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);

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
  return result.data;
};

function Donate() {
  const [donation, setDonation] = useState(null);
  const [form, setForm] = useState({
    donorName: "",
    email: "",
    phone: "",
    amount: "",
    message: "",
  });
  const [utr, setUtr] = useState("");
  const [proof, setProof] = useState(null);
  const [lookup, setLookup] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const loadReference = async (reference) => {
    const response = await fetch(`${API_BASE_URL}/api/donations/${reference}`);
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.success) {
      throw new Error(result.message || "Donation not found.");
    }

    const status = result.data;

    if (["not_started", "rejected"].includes(status.paymentStatus)) {
      const qrResponse = await fetch(`${API_BASE_URL}/api/donations/${reference}/qr`);
      const qrResult = await qrResponse.json().catch(() => ({}));
      if (!qrResponse.ok || !qrResult.success) {
        throw new Error(qrResult.message || "Unable to load the payment QR.");
      }
      setDonation(qrResult.data);
    } else {
      setDonation(status);
    }

    sessionStorage.setItem(STORAGE_KEY, reference);
  };

  useEffect(() => {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (!saved) return;

    let cancelled = false;

    (async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/api/donations/${saved}`);
        const result = await response.json().catch(() => ({}));
        if (!response.ok || !result.success) throw new Error("missing");

        let next = result.data;

        if (["not_started", "rejected"].includes(next.paymentStatus)) {
          const qrResponse = await fetch(`${API_BASE_URL}/api/donations/${saved}/qr`);
          const qrResult = await qrResponse.json().catch(() => ({}));
          if (!qrResponse.ok || !qrResult.success) throw new Error("missing");
          next = qrResult.data;
        }

        if (!cancelled) setDonation(next);
      } catch {
        sessionStorage.removeItem(STORAGE_KEY);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const update = (event) =>
    setForm({ ...form, [event.target.name]: event.target.value });

  const startDonation = async (event) => {
    event.preventDefault();
    setError("");

    try {
      setBusy(true);
      const data = await postJson("/api/donations", {
        ...form,
        phone: form.phone.trim(),
        amount: Number(form.amount),
      });
      sessionStorage.setItem(STORAGE_KEY, data.reference);
      setDonation(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const submitProof = async (event) => {
    event.preventDefault();
    setError("");

    if (!UTR_PATTERN.test(utr.trim())) {
      setError("Enter the 12-digit UPI transaction ID.");
      return;
    }
    if (!proof) {
      setError("Upload your payment screenshot.");
      return;
    }

    const body = new FormData();
    body.append("transactionId", utr.trim());
    body.append("paymentProof", proof);

    try {
      setBusy(true);
      const response = await fetch(
        `${API_BASE_URL}/api/donations/${donation.reference}/payment`,
        { method: "POST", body }
      );
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.success) {
        throw new Error(result.message || "Could not submit the payment.");
      }
      setDonation(result.data);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const findExisting = async (event) => {
    event.preventDefault();
    setError("");

    try {
      setBusy(true);
      await loadReference(lookup.trim().toUpperCase());
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const startAnother = () => {
    sessionStorage.removeItem(STORAGE_KEY);
    setDonation(null);
    setUtr("");
    setProof(null);
    setError("");
  };

  const paying =
    donation && ["not_started", "rejected"].includes(donation.paymentStatus);

  return (
    <section className="donation-section">
      <div className="donation-container">
        <div className="donation-heading">
          <span className="donation-eyebrow">SUPPORT OUR SCHOOL</span>
          <h2 className="donation-title">
            Donate with <span style={{ color: "#B31F35" }}>UPI.</span>
          </h2>
          <p>
            The QR is locked to your amount and reference. After you pay,
            submit the 12-digit transaction ID so an admin can confirm it.
          </p>
        </div>

        <div className="donate-card">
          {error && <div className="donate-error">{error}</div>}

          {!donation && (
            <form className="donate-form" onSubmit={startDonation}>
              <h3>Your donation</h3>
              <label>
                Name
                <input name="donorName" required maxLength={100} value={form.donorName} onChange={update} />
              </label>
              <label>
                Email
                <input name="email" type="email" required value={form.email} onChange={update} />
              </label>
              <label>
                Phone (optional)
                <input name="phone" inputMode="numeric" value={form.phone} onChange={update} />
              </label>
              <label>
                Amount (₹)
                <input name="amount" type="number" min="1" max="500000" step="1" required value={form.amount} onChange={update} />
              </label>
              <label>
                Message (optional)
                <textarea name="message" maxLength={500} rows={3} value={form.message} onChange={update} />
              </label>
              <button className="donate-submit" type="submit" disabled={busy}>
                {busy ? "Preparing QR..." : "Get payment QR"}
              </button>
            </form>
          )}

          {paying && (
            <form className="donate-form" onSubmit={submitProof}>
              <h3>Pay {formatINR(donation.amount)}</h3>
              <p>
                Reference <span className="donate-reference">{donation.reference}</span>.
                Scan this QR in any UPI app. The amount cannot be changed.
              </p>
              {donation.paymentStatus === "rejected" && (
                <div className="donate-error">
                  Previous payment was rejected
                  {donation.rejectionReason ? `: ${donation.rejectionReason}` : ""}.
                  You can pay again.
                </div>
              )}
              <img className="donate-qr" src={donation.qrDataUrl} alt="UPI payment QR" />
              <p>{donation.payTo?.label || `UPI ID: ${donation.upiId}`}</p>
              <label>
                12-digit transaction ID
                <input value={utr} inputMode="numeric" maxLength={12} required onChange={(event) => setUtr(event.target.value)} />
              </label>
              <label>
                Payment screenshot
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  required
                  onChange={(event) => setProof(event.target.files?.[0] || null)}
                />
              </label>
              <button className="donate-submit" type="submit" disabled={busy}>
                {busy ? "Submitting..." : "Submit payment proof"}
              </button>
            </form>
          )}

          {donation?.paymentStatus === "verification_pending" && (
            <div className="donate-status">
              <h3>Payment submitted</h3>
              <p>
                {formatINR(donation.amount)} for reference{" "}
                <span className="donate-reference">{donation.reference}</span> is
                waiting for an admin to confirm it against the bank statement.
              </p>
              <button className="donate-submit" type="button" onClick={startAnother}>
                Make another donation
              </button>
            </div>
          )}

          {donation?.paymentStatus === "verified" && (
            <div className="donate-status">
              <h3>Donation confirmed</h3>
              <p>
                Thank you. {formatINR(donation.amount)} ({donation.reference}) has
                been verified.
              </p>
              <button className="donate-submit" type="button" onClick={startAnother}>
                Make another donation
              </button>
            </div>
          )}

          {!donation && (
            <form className="donate-form" onSubmit={findExisting}>
              <label>
                Already started a donation? Enter its reference
                <input
                  value={lookup}
                  placeholder="AGCS-DON-2026-XXXXXXXX"
                  onChange={(event) => setLookup(event.target.value)}
                />
              </label>
              <button className="donate-submit" type="submit" disabled={busy || !lookup.trim()}>
                Check status
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

export default Donate;
