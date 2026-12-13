import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";

import { adminRequest, formatCurrency, formatDate } from "../api.js";
import { confirmDialog, promptDialog } from "../components/AdminDialog.jsx";

const TABS = [
  { id: "verification_pending", label: "To verify" },
  { id: "verified", label: "Verified" },
  { id: "rejected", label: "Rejected" },
  { id: "", label: "All" },
];

const STATUS_LABELS = {
  not_started: "QR issued",
  verification_pending: "Awaiting verification",
  verified: "Verified",
  rejected: "Rejected",
};

function Donations() {
  const [searchParams] = useSearchParams();
  const [tab, setTab] = useState("verification_pending");
  const [stats, setStats] = useState(null);
  const [donations, setDonations] = useState([]);
  const [loadedQuery, setLoadedQuery] = useState(null);
  const [reload, setReload] = useState(0);
  const [selected, setSelected] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const query = tab ? `?paymentStatus=${tab}` : "";
  const loading = loadedQuery !== `${query}:${reload}`;

  const requestedStatus = searchParams.get("status");
  const focusId = searchParams.get("id");

  useEffect(() => {
    if (TABS.some((item) => item.id === requestedStatus)) {
      setTab(requestedStatus);
    }
  }, [requestedStatus]);

  useEffect(() => {
    if (!focusId) return;
    const match = donations.find((item) => item._id === focusId);
    if (match) setSelected(match);
  }, [focusId, donations]);

  useEffect(() => {
    const requestKey = `${query}:${reload}`;

    adminRequest("/api/donations/admin/stats")
      .then(setStats)
      .catch((err) => setError(err.message));

    adminRequest(`/api/donations/admin${query}`)
      .then((data) => {
        setDonations(data);
        setError("");
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoadedQuery(requestKey));
  }, [query, reload]);

  const review = async (decision) => {
    let reason = "";

    if (decision === "reject") {
      reason = await promptDialog("The donor will see this reason.", {
        title: "Reject donation",
        confirmLabel: "Reject donation",
        danger: true,
        required: true,
        label: "Reason",
      });
      if (!reason) return;
    } else {
      const confirmed = await confirmDialog(
        `Verify ${formatCurrency(selected.amount)} from ${selected.donorName}? Check the transaction ID against your bank statement first.`,
        { title: "Verify donation", confirmLabel: "Verify payment" }
      );
      if (!confirmed) return;
    }

    try {
      setBusy(true);
      await adminRequest(`/api/donations/admin/${selected._id}/${decision}`, {
        method: "PATCH",
        body: decision === "reject" ? { reason } : undefined,
      });
      setSelected(null);
      setMessage(decision === "verify" ? "Donation verified." : "Donation rejected.");
      setReload((value) => value + 1);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin-list-page">
      <div className="admin-list-header">
        <div>
          <h2>Donations</h2>
          <p>
            {stats
              ? `${formatCurrency(stats.verifiedTotal)} verified across ${stats.verifiedCount} donations · ${stats.awaiting} waiting`
              : "UPI donations awaiting confirmation"}
          </p>
        </div>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {message && <div className="admin-alert admin-alert-success">{message}</div>}

      <div className="admin-tabs">
        {TABS.map((item) => (
          <button
            key={item.label}
            type="button"
            className={tab === item.id ? "active" : ""}
            onClick={() => {
              setTab(item.id);
              setSelected(null);
            }}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="admin-table-wrapper">
        <table className="admin-table">
          <thead>
            <tr>
              <th>Donor</th>
              <th>Amount</th>
              <th>Reference</th>
              <th>Status</th>
              <th>Date</th>
            </tr>
          </thead>
          <tbody>
            {!loading && donations.length === 0 && (
              <tr>
                <td colSpan={5} className="admin-empty">No donations in this list.</td>
              </tr>
            )}
            {donations.map((donation) => (
              <tr
                key={donation._id}
                className="admin-table-clickable"
                onClick={() => setSelected(donation)}
              >
                <td>
                  <strong>{donation.donorName}</strong>
                  <div>{donation.email}</div>
                </td>
                <td>{formatCurrency(donation.amount)}</td>
                <td><code>{donation.reference}</code></td>
                <td>{STATUS_LABELS[donation.paymentStatus]}</td>
                <td>{formatDate(donation.createdAt)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selected && (
        <div className="admin-settings-card admin-wide-card">
          <h3>{selected.donorName}</h3>
          <p>
            {formatCurrency(selected.amount)} · {selected.reference}
            {selected.transactionId ? ` · UTR ${selected.transactionId}` : ""}
            {selected.phone ? ` · ${selected.phone}` : ""}
          </p>
          {selected.message && <p>{selected.message}</p>}
          {selected.rejectionReason && <p>Rejected: {selected.rejectionReason}</p>}
          {selected.paymentProof?.url && (
            <a href={selected.paymentProof.url} target="_blank" rel="noreferrer">
              Open payment screenshot
            </a>
          )}
          {selected.paymentStatus === "verification_pending" && (
            <div className="admin-row-actions">
              <button
                type="button"
                className="admin-button admin-button-primary"
                disabled={busy}
                onClick={() => review("verify")}
              >
                Verify payment
              </button>
              <button
                type="button"
                className="admin-button admin-button-danger"
                disabled={busy}
                onClick={() => review("reject")}
              >
                Reject payment
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Donations;
