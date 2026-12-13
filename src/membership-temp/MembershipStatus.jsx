import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import "./membership.css";

const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5001";

const formatDate = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

// Returns { view: "loading" | "login" | "none" | "found" | "error", application }
const fetchStatus = async () => {
  try {
    const response = await fetch(
      `${API_BASE_URL}/api/membership/my-application`,
      { credentials: "include" }
    );

    if (response.status === 401) return { view: "login" };
    if (response.status === 404) return { view: "none" };

    const result = await response.json().catch(() => ({}));

    if (!response.ok || !result.success) {
      return { view: "error", message: result.message };
    }

    return { view: "found", application: result.data };
  } catch {
    return { view: "error", message: "Unable to connect to the server." };
  }
};

const buildSteps = (application) => {
  const { applicationStatus, membershipStatus, payment = {} } = application;
  const paymentStatus = payment.paymentStatus || "not_started";

  const paymentStep = {
    verified: { state: "done", text: `Payment verified on ${formatDate(payment.verifiedAt)}.` },
    verification_pending: { state: "current", text: "We received your payment details and are verifying them." },
    rejected: {
      state: "failed",
      text: `Payment was not accepted: ${payment.rejectionReason || "please pay again"}.`,
    },
  }[paymentStatus] || { state: "current", text: "Pay the membership fee to continue." };

  let approvalStep = { state: "todo", text: "Your application is reviewed after payment is verified." };

  if (applicationStatus === "approved") {
    approvalStep = { state: "done", text: `Approved on ${formatDate(application.reviewedAt)}.` };
  } else if (applicationStatus === "rejected") {
    approvalStep = {
      state: "failed",
      text: `Application rejected${application.adminRemarks ? `: ${application.adminRemarks}` : "."}`,
    };
  } else if (paymentStatus === "verified") {
    approvalStep = { state: "current", text: "The Alumni Association is reviewing your application." };
  }

  const activeStep =
    membershipStatus === "active"
      ? { state: "done", text: `Lifetime membership active since ${formatDate(application.activatedAt)}.` }
      : { state: "todo", text: "Your membership becomes active once approved." };

  return [
    { title: "Application Submitted", state: "done", text: `Submitted on ${formatDate(application.createdAt)}.` },
    { title: "Membership Payment", ...paymentStep },
    { title: "Admin Approval", ...approvalStep },
    { title: "Membership Active", ...activeStep },
  ];
};

const STATE_LABELS = {
  done: "Done",
  current: "In progress",
  failed: "Action needed",
  todo: "Upcoming",
};

function MembershipStatus() {
  const [page, setPage] = useState({ view: "loading" });

  useEffect(() => {
    let cancelled = false;

    const load = () =>
      fetchStatus().then((next) => {
        if (!cancelled) setPage(next);
      });

    load();
    window.addEventListener("member-auth-changed", load);

    return () => {
      cancelled = true;
      window.removeEventListener("member-auth-changed", load);
    };
  }, []);

  const { view, application, message } = page;
  const steps = application ? buildSteps(application) : [];
  const paymentStatus = application?.payment?.paymentStatus;
  const needsPayment =
    application?.applicationStatus === "pending" &&
    ["not_started", "pending", "rejected", "failed"].includes(paymentStatus);

  return (
    <div className="membership-page membership-status-page">

      {/* HERO SECTION */}
      <section className="membership-hero">
        <div className="membership-hero-content">
          <span className="membership-eyebrow">
            AGCS HALDIA ALUMNI ASSOCIATION
          </span>

          <h1>
            Track Your
            <span>Application.</span>
          </h1>

          <p>
            Follow your alumni membership from submission and payment
            through to approval.
          </p>

          <div className="membership-hero-meta">
            <span>MEMBERSHIP TRACKING</span>
            <span className="membership-meta-divider">✦</span>
            <span>ALUMNI ASSOCIATION</span>
          </div>
        </div>
      </section>

      <main className="membership-status-container">

        <div className="membership-status-heading">
          <span className="membership-section-kicker">
            APPLICATION TRACKER
          </span>
          <h2>Your Application Status</h2>
        </div>

        <div className="membership-status-card">
          {view === "loading" && <p>Loading your application...</p>}

          {view === "login" && (
            <>
              <h3>Please Log In</h3>
              <p>
                Log in using the Login button at the top of the page to
                see your application status.
              </p>
            </>
          )}

          {view === "none" && (
            <>
              <h3>No Application Yet</h3>
              <p>You haven't submitted a membership application.</p>
              <Link to="/membership" className="membership-primary-button">
                Apply for Membership
              </Link>
            </>
          )}

          {view === "error" && (
            <>
              <h3>Something Went Wrong</h3>
              <p>{message || "Unable to load your application."}</p>
            </>
          )}

          {view === "found" && (
            <>
              <span className="membership-section-kicker">
                REFERENCE {application.applicationReference}
              </span>
              <h3>{application.fullName}</h3>
              <p>
                {application.membershipStatus === "active"
                  ? "Welcome! Your lifetime membership is active."
                  : steps.find((step) => step.state === "current" || step.state === "failed")?.text}
              </p>

              {needsPayment && (
                <Link to="/membership/payment" className="membership-primary-button">
                  {paymentStatus === "rejected" ? "Pay Again" : "Pay Now"}
                </Link>
              )}
            </>
          )}
        </div>

        {view === "found" && (
          <section className="membership-status-guide">
            <span className="membership-section-kicker">
              YOUR PROGRESS
            </span>
            <h2>Application Process</h2>

            <div className="membership-status-steps">
              {steps.map((step, index) => (
                <div
                  className={`membership-status-step status-step-${step.state}`}
                  key={step.title}
                >
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <div>
                    <h3>{step.title}</h3>
                    <small className="status-step-label">
                      {STATE_LABELS[step.state]}
                    </small>
                    <p>{step.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

      </main>
    </div>
  );
}

export default MembershipStatus;
