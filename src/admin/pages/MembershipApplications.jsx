import { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, X, ExternalLink } from "lucide-react";

import {
  adminRequest,
  formatCurrency,
  formatDate,
  PAYMENT_STATUS_LABELS,
} from "../api.js";
import { confirmDialog, promptDialog } from "../components/AdminDialog.jsx";

const PAGE_SIZE = 10;

const FILTERS = [
  { id: "all", label: "All", query: {} },
  { id: "ready", label: "Ready for approval", query: { status: "pending", paymentStatus: "verified" } },
  { id: "payment", label: "Payment to verify", query: { status: "pending", paymentStatus: "verification_pending" } },
  { id: "unpaid", label: "Awaiting payment", query: { status: "pending", paymentStatus: "not_started" } },
  { id: "approved", label: "Approved", query: { status: "approved" } },
  { id: "rejected", label: "Rejected", query: { status: "rejected" } },
];

const BASE = "/api/membership/admin/applications";

function DetailRow({ label, value }) {
  return (
    <div className="admin-detail-row">
      <span>{label}</span>
      <strong>{value || "—"}</strong>
    </div>
  );
}

function ApplicationDetail({ applicationId, onClose, onChanged }) {
  const [application, setApplication] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    adminRequest(`${BASE}/${applicationId}`)
      .then(setApplication)
      .catch((err) => setError(err.message));
  }, [applicationId]);

  useEffect(load, [load]);

  const runAction = async (path, body) => {
    setBusy(true);
    setError("");

    try {
      await adminRequest(`${BASE}/${applicationId}/${path}`, {
        method: "PATCH",
        body,
      });
      load();
      onChanged();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const approve = async () => {
    const remarks = await promptDialog("Approving activates the lifetime membership.", {
      title: "Approve membership",
      confirmLabel: "Approve",
      label: "Remarks",
      placeholder: "Optional",
    });
    if (remarks !== null) runAction("approve", { remarks });
  };

  const reject = async () => {
    const paid = application.payment.paymentStatus === "verified";
    const remarks = await promptDialog(
      paid
        ? "This applicant has already paid and will need a refund."
        : "The applicant will see this reason.",
      {
        title: "Reject application",
        confirmLabel: "Reject",
        danger: true,
        required: true,
        label: "Reason",
      }
    );
    if (remarks) runAction("reject", { remarks });
  };

  const verifyPayment = async () => {
    const confirmed = await confirmDialog("Confirm this payment was received.", {
      title: "Verify payment",
      confirmLabel: "Payment received",
    });
    if (confirmed) runAction("payment/verify");
  };

  const rejectPayment = async () => {
    const reason = await promptDialog("The applicant can submit a new payment after this.", {
      title: "Reject payment",
      confirmLabel: "Reject payment",
      danger: true,
      required: true,
      label: "Reason",
    });
    if (reason) runAction("payment/reject", { reason });
  };

  const payment = application?.payment;
  const proofUrl = payment?.paymentProof?.url;
  const isPending = application?.applicationStatus === "pending";
  const nextStep = !isPending
    ? ""
    : payment.paymentStatus === "verified"
      ? "Payment verified. Approve to activate the membership."
      : payment.paymentStatus === "verification_pending"
        ? "Check the transaction ID and screenshot, then verify the payment."
        : "Waiting for the applicant to pay. Approval unlocks after payment is verified.";

  return (
    <div className="admin-drawer-overlay" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <aside className="admin-drawer" role="dialog" aria-modal="true">
        <div className="admin-drawer-header">
          <div>
            <span className="welcome-eyebrow">
              {application?.applicationReference || "APPLICATION"}
            </span>
            <h3>{application?.fullName || "Loading..."}</h3>
          </div>

          <button type="button" className="admin-icon-button" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>

        {error && <div className="admin-alert admin-alert-error">{error}</div>}

        {application && (
          <>
            <div className="admin-badge-row">
              <span className={`admin-badge badge-${application.applicationStatus}`}>
                Application: {application.applicationStatus}
              </span>
              <span className={`admin-badge badge-${payment.paymentStatus}`}>
                Payment: {PAYMENT_STATUS_LABELS[payment.paymentStatus]}
              </span>
              <span className={`admin-badge badge-${application.membershipStatus}`}>
                Membership: {application.membershipStatus}
              </span>
            </div>

            <section className="admin-detail-section">
              <h4>Applicant</h4>
              <DetailRow label="Email" value={application.email} />
              <DetailRow label="Phone" value={application.phone} />
              <DetailRow label="Name at school" value={application.nameAtSchool} />
              <DetailRow label="Year of passing" value={application.graduationYear} />
              <DetailRow label="Class / stream" value={application.classStream} />
              <DetailRow label="Date of birth" value={formatDate(application.dateOfBirth)} />
              <DetailRow label="Gender" value={application.gender} />
              <DetailRow label="Address" value={application.address} />
              <DetailRow label="City / country" value={application.cityCountry} />
              <DetailRow label="Profession" value={application.profession} />
              <DetailRow label="Organization" value={application.organization} />
              <DetailRow label="Submitted" value={formatDate(application.createdAt)} />
            </section>

            <section className="admin-detail-section">
              <h4>Engagement</h4>
              <DetailRow
                label="Contributions"
                value={[
                  ...application.contributions.filter((item) => item !== "Other"),
                  application.otherContribution,
                ].filter(Boolean).join(", ")}
              />
              <DetailRow
                label="Wants to participate"
                value={
                  application.participateInActivities === null
                    ? ""
                    : application.participateInActivities ? "Yes" : "No"
                }
              />
              <DetailRow label="Preferred contact" value={application.preferredCommunication} />
              <DetailRow
                label="Declaration"
                value={
                  application.declaration?.accepted
                    ? `Accepted at ${application.declaration.place}, ${formatDate(application.declaration.date)}`
                    : ""
                }
              />
            </section>

            <section className="admin-detail-section">
              <h4>Review</h4>
              <DetailRow label="Reviewed by" value={application.reviewedBy?.fullName} />
              <DetailRow label="Reviewed on" value={formatDate(application.reviewedAt)} />
              <DetailRow label="Remarks" value={application.adminRemarks} />
            </section>

            <section className="admin-detail-section">
              <h4>Payment</h4>
              <DetailRow label="Amount" value={formatCurrency(payment.amount, payment.currency)} />
              <DetailRow label="Method" value={payment.paymentMethod?.replace("_", " ")} />
              <DetailRow label="Transaction ID" value={payment.transactionId} />
              <DetailRow label="Verified by" value={payment.verifiedBy?.fullName} />
              <DetailRow label="Rejection reason" value={payment.rejectionReason} />

              {proofUrl && (
                <a className="admin-proof" href={proofUrl} target="_blank" rel="noreferrer">
                  {!proofUrl.toLowerCase().endsWith(".pdf") && (
                    <img src={proofUrl} alt="Payment proof" />
                  )}
                  <span>
                    Open payment proof <ExternalLink size={13} />
                  </span>
                </a>
              )}
            </section>

            {application.applicationStatus === "rejected" &&
              payment.paymentStatus === "verified" && (
                <div className="admin-alert admin-alert-error">
                  This application was rejected after payment. Refund{" "}
                  {formatCurrency(payment.amount, payment.currency)} to the applicant.
                </div>
              )}

            {nextStep && <div className="admin-next-step">{nextStep}</div>}

            <div className="admin-drawer-actions">
              {isPending && payment.paymentStatus === "verification_pending" && (
                <>
                  <button type="button" className="admin-button admin-button-primary" disabled={busy} onClick={verifyPayment}>
                    Verify payment
                  </button>
                  <button type="button" className="admin-button admin-button-danger" disabled={busy} onClick={rejectPayment}>
                    Reject payment
                  </button>
                </>
              )}

              {isPending && (
                <button
                  type="button"
                  className="admin-button admin-button-primary"
                  disabled={busy || payment.paymentStatus !== "verified"}
                  title={
                    payment.paymentStatus === "verified"
                      ? undefined
                      : "Available after the payment is verified"
                  }
                  onClick={approve}
                >
                  Approve &amp; activate membership
                </button>
              )}

              {isPending && (
                <button type="button" className="admin-button admin-button-danger" disabled={busy} onClick={reject}>
                  Reject application
                </button>
              )}
            </div>
          </>
        )}
      </aside>
    </div>
  );
}

function MembershipApplications() {
  const [searchParams, setSearchParams] = useSearchParams();
  const filterId = searchParams.get("filter") || "all";
  const filter = FILTERS.find((item) => item.id === filterId) || FILTERS[0];
  const applicationFromUrl = searchParams.get("application");

  const [applications, setApplications] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [loadedQuery, setLoadedQuery] = useState(null);
  const [error, setError] = useState("");
  const [selectedId, setSelectedId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);

  const params = new URLSearchParams({ page, limit: PAGE_SIZE, ...filter.query });
  if (search) params.set("search", search);
  const query = params.toString();
  const loading = loadedQuery !== query;

  useEffect(() => {
    if (applicationFromUrl) setSelectedId(applicationFromUrl);
  }, [applicationFromUrl]);

  useEffect(() => {
    adminRequest(`${BASE}?${query}`)
      .then((data) => {
        setApplications(data.applications);
        setPagination(data.pagination);
        setError("");
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoadedQuery(query));
  }, [query, refreshKey]);

  const changeFilter = (id) => {
    setPage(1);
    setSearchParams(id === "all" ? {} : { filter: id });
  };

  const handleSearch = (event) => {
    event.preventDefault();
    setPage(1);
    setSearch(searchInput.trim());
  };

  return (
    <div className="admin-list-page">
      <div className="admin-list-header">
        <div>
          <h2>Membership Applications</h2>
          <p>
            {pagination ? `${pagination.total} applications` : "Loading..."}
          </p>
        </div>

        <form className="admin-search" onSubmit={handleSearch}>
          <Search size={16} />
          <input
            type="search"
            placeholder="Search name, email or reference"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
          />
        </form>
      </div>

      <div className="admin-tabs">
        {FILTERS.map((item) => (
          <button
            key={item.id}
            type="button"
            className={item.id === filter.id ? "active" : ""}
            onClick={() => changeFilter(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Reference</th>
              <th>Name</th>
              <th>Email</th>
              <th>Submitted</th>
              <th>Application</th>
              <th>Payment</th>
              <th>Membership</th>
            </tr>
          </thead>

          <tbody>
            {!loading && applications.length === 0 && (
              <tr>
                <td colSpan={7} className="admin-empty">
                  No applications found.
                </td>
              </tr>
            )}

            {applications.map((application) => (
              <tr
                key={application._id}
                className="admin-table-clickable"
                onClick={() => setSelectedId(application._id)}
              >
                <td><code>{application.applicationReference}</code></td>
                <td><strong>{application.fullName}</strong></td>
                <td>{application.email}</td>
                <td>{formatDate(application.createdAt)}</td>
                <td>
                  <span className={`admin-badge badge-${application.applicationStatus}`}>
                    {application.applicationStatus}
                  </span>
                </td>
                <td>
                  <span className={`admin-badge badge-${application.payment?.paymentStatus}`}>
                    {PAYMENT_STATUS_LABELS[application.payment?.paymentStatus]}
                  </span>
                </td>
                <td>
                  <span className={`admin-badge badge-${application.membershipStatus}`}>
                    {application.membershipStatus}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="admin-pagination">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => setPage((value) => value - 1)}
          >
            Previous
          </button>

          <span>
            Page {pagination.page} of {pagination.totalPages}
          </span>

          <button
            type="button"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage((value) => value + 1)}
          >
            Next
          </button>
        </div>
      )}

      {selectedId && (
        <ApplicationDetail
          applicationId={selectedId}
          onClose={() => {
            setSelectedId(null);
            if (searchParams.get("application")) {
              const next = new URLSearchParams(searchParams);
              next.delete("application");
              setSearchParams(next);
            }
          }}
          onChanged={() => setRefreshKey((value) => value + 1)}
        />
      )}
    </div>
  );
}

export default MembershipApplications;
