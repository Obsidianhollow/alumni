import { useEffect, useState } from "react";
import { Download, IndianRupee, Heart, UserCheck, Clock3 } from "lucide-react";

import { adminDownload, adminRequest, formatCurrency } from "../api.js";

function Reports() {
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [downloading, setDownloading] = useState("");

  useEffect(() => {
    adminRequest("/api/reports")
      .then(setReport)
      .catch((err) => setError(err.message));
  }, []);

  const download = async (type) => {
    setError("");
    setMessage("");

    try {
      setDownloading(type);
      await adminDownload(
        `/api/reports/export?type=${type}`,
        type === "membership" ? "membership-report.csv" : "donations-report.csv"
      );
      setMessage("Download started.");
    } catch (err) {
      setError(err.message);
    } finally {
      setDownloading("");
    }
  };

  if (!report && !error) {
    return <div className="admin-empty">Loading reports...</div>;
  }

  const cards = report
    ? [
        {
          title: "Membership revenue",
          value: formatCurrency(report.membership.revenue),
          description: `${report.membership.verifiedPayments} verified payments`,
          icon: IndianRupee,
          color: "green",
        },
        {
          title: "Active members",
          value: report.membership.activeMembers,
          description: `${report.membership.applications.total} applications`,
          icon: UserCheck,
          color: "blue",
        },
        {
          title: "Donations received",
          value: formatCurrency(report.donations.verifiedTotal),
          description: `${report.donations.verifiedCount} verified donations`,
          icon: Heart,
          color: "orange",
        },
        {
          title: "Waiting to verify",
          value: report.membership.awaitingPayment + report.donations.awaiting,
          description: "Membership and donation payments",
          icon: Clock3,
          color: "gold",
        },
      ]
    : [];

  return (
    <div className="admin-list-page">
      <div className="admin-list-header">
        <div>
          <h2>Reports</h2>
          <p>Membership and donation totals for the last 12 months.</p>
        </div>

        <div className="admin-row-actions">
          <button
            type="button"
            className="admin-button admin-button-primary admin-export-button"
            disabled={Boolean(downloading)}
            onClick={() => download("membership")}
          >
            <Download size={16} />
            {downloading === "membership" ? "Preparing..." : "Membership CSV"}
          </button>
          <button
            type="button"
            className="admin-button admin-button-primary admin-export-button"
            disabled={Boolean(downloading)}
            onClick={() => download("donations")}
          >
            <Download size={16} />
            {downloading === "donations" ? "Preparing..." : "Donations CSV"}
          </button>
        </div>
      </div>

      {error && <div className="admin-alert admin-alert-error">{error}</div>}
      {message && <div className="admin-alert admin-alert-success">{message}</div>}

      {report && (
        <>
          <section className="dashboard-stats">
            {cards.map((card) => {
              const Icon = card.icon;
              return (
                <article className={`stat-card stat-${card.color}`} key={card.title}>
                  <div className="stat-card-top">
                    <div className="stat-icon">
                      <Icon size={21} />
                    </div>
                  </div>
                  <p className="stat-title">{card.title}</p>
                  <div className="stat-value-row">
                    <h3>{card.value}</h3>
                  </div>
                  <span className="stat-description">{card.description}</span>
                </article>
              );
            })}
          </section>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Applications</th>
                  <th>Membership payments</th>
                  <th>Membership revenue</th>
                  <th>Donations</th>
                  <th>Donation amount</th>
                </tr>
              </thead>
              <tbody>
                {report.months.map((month) => (
                  <tr key={month.label}>
                    <td><strong>{month.label}</strong></td>
                    <td>{month.applications}</td>
                    <td>{month.membershipPayments}</td>
                    <td>{formatCurrency(month.membershipRevenue)}</td>
                    <td>{month.donations}</td>
                    <td>{formatCurrency(month.donationAmount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

export default Reports;
