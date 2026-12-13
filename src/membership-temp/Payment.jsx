import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Copy,
  Loader2,
  ScanText,
  Smartphone,
  Upload,
} from "lucide-react";
import "./membership.css";
import { extractUtr } from "./extractUtr.js";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5001";

const UTR_PATTERN = /^\d{12}$/;

// OCR runs in the browser; tesseract.js (and its ~4 MB of engine/language
// data from jsDelivr) loads only when a member actually picks a screenshot.
const readUtrFromImage = async (file) => {
  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker("eng");

  try {
    const { data } = await worker.recognize(file);
    return extractUtr(data.text);
  } finally {
    await worker.terminate();
  }
};
const MAX_PROOF_BYTES = 5 * 1024 * 1024;

const formatINR = (amount) =>
  typeof amount === "number"
    ? new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0,
      }).format(amount)
    : "--";

const apiGet = async (path) => {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    credentials: "include",
  });
  const result = await response.json().catch(() => ({}));
  return { ok: response.ok && result.success, status: response.status, result };
};

// Pure: talks to the API and returns the next page state. No React state here,
// so it can be awaited from an effect without cascading renders.
const fetchPaymentState = async () => {
  try {
    const infoRes = await apiGet("/api/membership/payment/info");

    if (!infoRes.ok) {
      if (infoRes.status === 409) return { view: "active" };
      return {
        view: "blocked",
        needsLogin: infoRes.status === 401,
        blockMessage: infoRes.result.message || "Unable to load payment details.",
      };
    }

    const info = infoRes.result.data;

    if (info.paymentStatus === "verification_pending") {
      return { view: "submitted", info };
    }

    if (info.paymentStatus === "verified") {
      return { view: "paid", info };
    }

    if (!info.manualPaymentEnabled) {
      return {
        view: "blocked",
        info,
        blockMessage: "UPI payments are currently unavailable.",
      };
    }

    const qrRes = await apiGet("/api/membership/payment/upi-qr");

    if (!qrRes.ok) {
      return {
        view: "blocked",
        info,
        blockMessage: qrRes.result.message || "Unable to generate the payment QR.",
      };
    }

    return { view: "pay", info, qr: qrRes.result.data };
  } catch (error) {
    console.error("Payment load error:", error);
    return {
      view: "blocked",
      blockMessage: "Unable to connect to the server. Please try again.",
    };
  }
};

function Payment() {
  // view: loading | blocked | pay | submitted | paid | active
  const [page, setPage] = useState({ view: "loading" });
  const { view, info, qr, blockMessage, needsLogin } = page;

  const [utr, setUtr] = useState("");
  const [proof, setProof] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [copied, setCopied] = useState(false);

  // idle | reading | found | not_found
  const [ocrStatus, setOcrStatus] = useState("idle");
  // Only overwrite the UTR field if the value came from OCR, never if typed.
  const utrFromOcr = useRef(false);
  const ocrRun = useRef(0);

  useEffect(() => {
    let cancelled = false;

    fetchPaymentState().then((next) => {
      if (!cancelled) setPage(next);
    });

    return () => {
      cancelled = true;
    };
  }, []);

  const reload = async () => {
    setPage({ view: "loading" });
    setPage(await fetchPaymentState());
  };

  const copyUpiId = async () => {
    const value = qr?.payTo?.copyValue || qr?.upiId;
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleProofChange = async (event) => {
    const file = event.target.files?.[0] || null;
    setFormError("");

    if (file && file.size > MAX_PROOF_BYTES) {
      setFormError("Screenshot cannot exceed 5 MB.");
      event.target.value = "";
      setProof(null);
      return;
    }

    setProof(file);

    // OCR works on images only; skip PDFs.
    if (!file || !file.type.startsWith("image/")) {
      setOcrStatus("idle");
      return;
    }

    const runId = ++ocrRun.current;
    setOcrStatus("reading");

    try {
      const result = await readUtrFromImage(file);

      // A newer file was picked while this one was being read.
      if (runId !== ocrRun.current) return;

      if (!result) {
        setOcrStatus("not_found");
        return;
      }

      setUtr((current) => {
        if (current && !utrFromOcr.current) return current;
        utrFromOcr.current = true;
        return result.utr;
      });
      setOcrStatus("found");
    } catch (error) {
      if (runId !== ocrRun.current) return;
      console.error("UTR OCR error:", error);
      setOcrStatus("not_found");
    }
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");

    const cleanUtr = utr.trim();

    if (!UTR_PATTERN.test(cleanUtr)) {
      setFormError(
        "Enter the 12-digit UPI transaction ID (UTR) shown in your UPI app."
      );
      return;
    }

    if (!proof) {
      setFormError("Please upload the payment screenshot.");
      return;
    }

    const body = new FormData();
    body.append("paymentMethod", "upi");
    body.append("transactionId", cleanUtr);
    body.append("paymentProof", proof);

    try {
      setSubmitting(true);

      const response = await fetch(
        `${API_BASE_URL}/api/membership/payment/manual`,
        { method: "POST", credentials: "include", body }
      );
      const result = await response.json().catch(() => ({}));

      if (!response.ok || !result.success) {
        setFormError(result.message || "Submission failed. Please try again.");
        return;
      }

      setUtr("");
      setProof(null);
      setOcrStatus("idle");
      utrFromOcr.current = false;
      await reload();
    } catch (error) {
      console.error("Payment submit error:", error);
      setFormError("Unable to connect to the server. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const amount = qr?.amount ?? info?.amount;

  return (
    <div className="membership-page membership-payment-page">

      {/* HERO SECTION */}
      <section className="membership-hero">
        <div className="membership-hero-content">
          <span className="membership-eyebrow">
            AGCS HALDIA ALUMNI ASSOCIATION
          </span>

          <h1>
            Complete Your
            <span>Membership.</span>
          </h1>

          <p>
            Your next step towards becoming a member of the
            AGCS Haldia Alumni Association.
          </p>

          <div className="membership-hero-meta">
            <span>MEMBERSHIP PAYMENT</span>
            <span className="membership-meta-divider">/</span>
            <span>{formatINR(amount)} LIFETIME MEMBERSHIP</span>
          </div>
        </div>

        <div className="membership-fee-card">
          <span>MEMBERSHIP FEE</span>
          <strong>{formatINR(amount)}</strong>
          <small>One-time, lifetime membership</small>
          <div className="fee-card-line"></div>
          <p>Your application is reviewed once payment is verified.</p>
        </div>
      </section>

      <main className="membership-payment-container">

        <div className="membership-payment-heading">
          <span className="membership-section-kicker">
            PAYMENT PORTAL
          </span>
          <h2>Membership Payment</h2>
          <p>
            Scan the QR with any UPI app. The amount and your application
            reference are filled in automatically.
          </p>
        </div>

        <div className="membership-payment-main-card">

          {view === "loading" && (
            <div className="upi-state">
              <Loader2 className="upi-spin" size={28} />
              <p>Loading your payment details...</p>
            </div>
          )}

          {view === "blocked" && (
            <div className="upi-state">
              <AlertCircle size={30} className="upi-state-icon-warn" />
              <h3>Payment Not Available</h3>
              <p>{blockMessage}</p>
              {needsLogin && (
                <p className="upi-hint">
                  Log in with your member account, then return to this page.
                </p>
              )}
              <button
                type="button"
                className="membership-primary-button"
                onClick={reload}
              >
                Try Again
              </button>
            </div>
          )}

          {view === "active" && (
            <div className="upi-state">
              <CheckCircle2 size={34} className="upi-state-icon-ok" />
              <h3>Membership Active</h3>
              <p>Your payment is verified and your lifetime membership is active.</p>
            </div>
          )}

          {view === "submitted" && (
            <div className="upi-state">
              <Clock size={32} className="upi-state-icon-wait" />
              <h3>Awaiting Verification</h3>
              <p>
                We have received your payment details for application{" "}
                <strong>{info?.applicationReference}</strong>. The association
                will match the transaction ID with the bank statement, then
                review your application.
              </p>
              <Link to="/membership/status" className="membership-primary-button">
                Check Application Status
              </Link>
            </div>
          )}

          {view === "paid" && (
            <div className="upi-state">
              <CheckCircle2 size={34} className="upi-state-icon-ok" />
              <h3>Payment Verified</h3>
              <p>
                Your payment for application{" "}
                <strong>{info?.applicationReference}</strong> is verified. Your
                application is now awaiting admin approval, after which your
                lifetime membership becomes active.
              </p>
              <Link to="/membership/status" className="membership-primary-button">
                Check Application Status
              </Link>
            </div>
          )}

          {view === "pay" && qr && (
            <>
              <div className="membership-payment-card-header">
                <span>01 / PAY VIA UPI</span>
                <span className="membership-payment-status-badge">
                  Ref {qr.applicationReference}
                </span>
              </div>

              {info?.paymentStatus === "rejected" && (
                <div className="membership-payment-alert">
                  <AlertCircle size={18} />
                  <div>
                    <strong>Previous submission was rejected</strong>
                    <p>
                      {info.rejectionReason ||
                        "Please check the details and submit again."}
                    </p>
                  </div>
                </div>
              )}

              <div className="upi-pay-grid">
                <div className="upi-qr-box">
                  <img
                    src={qr.qrDataUrl}
                    alt={`UPI QR code to pay ${formatINR(qr.amount)}`}
                    width={240}
                    height={240}
                  />
                  <strong>{formatINR(qr.amount)}</strong>
                  <small>to {qr.payeeName}</small>
                </div>

                <div className="upi-pay-details">
                  <ol className="upi-steps">
                    <li>Scan the QR with GPay, PhonePe, Paytm or BHIM.</li>
                    <li>Check the amount and pay. Do not edit the note.</li>
                    <li>Take a screenshot of the success screen.</li>
                    <li>Upload it below; the transaction ID fills in automatically.</li>
                  </ol>

                  <a className="upi-open-app" href={qr.upiIntent}>
                    <Smartphone size={16} />
                    Open in UPI app
                  </a>
                  <p className="upi-hint">On a phone? Tap to open your UPI app directly.</p>

                  <button
                    type="button"
                    className="upi-copy"
                    onClick={copyUpiId}
                  >
                    <Copy size={14} />
                    {copied ? "Copied" : qr.payTo?.label || qr.upiId}
                  </button>
                </div>
              </div>

              <div className="upi-divider" />

              <div className="membership-payment-card-header">
                <span>02 / CONFIRM PAYMENT</span>
              </div>

              <form onSubmit={handleSubmit} noValidate>
                <div className="membership-field">
                  <label htmlFor="upiProof">Payment Screenshot</label>
                  <label htmlFor="upiProof" className="upi-file-picker">
                    <Upload size={16} />
                    {proof ? proof.name : "Choose JPG, PNG, WEBP or PDF (max 5 MB)"}
                  </label>
                  <input
                    id="upiProof"
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    onChange={handleProofChange}
                    className="upi-file-input"
                  />
                </div>

                {ocrStatus !== "idle" && (
                  <p className={`upi-ocr-status upi-ocr-${ocrStatus}`} aria-live="polite">
                    {ocrStatus === "reading" ? (
                      <Loader2 size={14} className="upi-spin" />
                    ) : (
                      <ScanText size={14} />
                    )}
                    {ocrStatus === "reading" &&
                      "Reading the transaction ID from your screenshot..."}
                    {ocrStatus === "found" &&
                      "Transaction ID filled in from your screenshot. Check it matches your UPI app."}
                    {ocrStatus === "not_found" &&
                      "Could not read the transaction ID. Please type it below."}
                  </p>
                )}

                <div className="membership-field upi-utr-field">
                  <label htmlFor="upiUtr">
                    UPI Transaction ID (UTR)
                  </label>
                  <input
                    id="upiUtr"
                    type="text"
                    inputMode="numeric"
                    autoComplete="off"
                    maxLength={12}
                    placeholder="12-digit number, e.g. 325411223344"
                    value={utr}
                    onChange={(e) => {
                      utrFromOcr.current = false;
                      setUtr(e.target.value.replace(/\D/g, ""));
                      setFormError("");
                    }}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="membership-primary-button"
                  disabled={submitting}
                >
                  {submitting ? "Submitting..." : "Submit Payment Details"}
                  {!submitting && <span>&rarr;</span>}
                </button>
              </form>

              {formError && (
                <div className="membership-payment-message" role="alert">
                  {formError}
                </div>
              )}
            </>
          )}
        </div>

        {/* FEE BREAKDOWN */}
        <section className="membership-payment-breakdown">
          <span className="membership-section-kicker">PAYMENT SUMMARY</span>
          <h2>Fee Details</h2>

          <div className="membership-payment-breakdown-card">
            <div>
              <span>Alumni Lifetime Membership</span>
              <small>One-time membership fee</small>
            </div>
            <strong>{formatINR(amount)}</strong>
          </div>

          <div className="membership-payment-total">
            <span>Total Payable</span>
            <strong>{formatINR(amount)}</strong>
          </div>
        </section>

        {/* HELP SECTION */}
        <section className="membership-payment-help">
          <div>
            <span className="membership-section-kicker">NEED ASSISTANCE?</span>
            <h3>We're Here to Help.</h3>
            <p>
              If money was debited but you could not submit the details,
              email us with your application reference and UTR.
            </p>
            <a href="mailto:agalumni.hld@agschools.edu.in">
              agalumni.hld@agschools.edu.in
            </a>
          </div>
          <div className="membership-payment-help-icon">?</div>
        </section>

        <div className="membership-payment-footer">
          <Link to="/membership/status">&larr; Check Application Status</Link>
          <Link to="/membership">Membership Registration</Link>
        </div>
      </main>
    </div>
  );
}

export default Payment;
