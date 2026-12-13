import { useEffect, useState } from "react";
import { useNavigate, useOutletContext } from "react-router-dom";
import {
  Users,
  UserCheck,
  UserPlus,
  Wallet,
  ArrowUpRight,
  Clock3,
  CheckCircle2,
  CircleAlert,
  TrendingUp,
  GraduationCap,
  CreditCard,
  XCircle,
} from "lucide-react";

import {
  adminRequest,
  formatCurrency,
  getInitials,
  timeAgo,
  PAYMENT_STATUS_LABELS,
} from "../api.js";

function Dashboard() {
  const navigate = useNavigate();
  const { admin } = useOutletContext();

  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      adminRequest("/api/membership/admin/stats"),
      adminRequest("/api/membership/admin/applications?limit=5"),
    ])
      .then(([statsData, recentData]) => {
        setStats(statsData);
        setRecent(recentData.applications);
      })
      .catch((err) => setError(err.message));
  }, []);

  if (error) {
    return <div className="admin-alert admin-alert-error">{error}</div>;
  }

  if (!stats) {
    return <div className="admin-empty">Loading dashboard...</div>;
  }

  const activePercent = stats.totalAccounts
    ? Math.round((stats.activeMembers / stats.totalAccounts) * 100)
    : 0;

  const statistics = [
    {
      title: "Registered Accounts",
      value: stats.totalAccounts,
      description: "Alumni who created an account",
      icon: Users,
      color: "blue",
    },
    {
      title: "Active Members",
      value: stats.activeMembers,
      description: "Paid and approved memberships",
      icon: UserCheck,
      color: "green",
    },
    {
      title: "Pending Applications",
      value: stats.applications.pending,
      description: "Awaiting admin review",
      icon: UserPlus,
      color: "orange",
    },
    {
      title: "Membership Revenue",
      value: formatCurrency(stats.revenue),
      description: "From verified payments",
      icon: Wallet,
      color: "gold",
    },
  ];

  const pendingTasks = [
    {
      title: "Membership applications",
      count: stats.applications.pending,
      description: "Applications waiting for approval",
      icon: Users,
      filter: "pending",
    },
    {
      title: "Payment verification",
      count: stats.paymentsAwaitingVerification,
      description: "Payments waiting for verification",
      icon: CreditCard,
      filter: "payment",
    },
  ];

  const breakdown = [
    { label: "Approved", count: stats.applications.approved, icon: CheckCircle2 },
    { label: "Pending", count: stats.applications.pending, icon: Clock3 },
    { label: "Rejected", count: stats.applications.rejected, icon: XCircle },
  ];

  return (
    <div className="dashboard-page">

      {/* Welcome section */}
      <section className="dashboard-welcome">
        <div>
          <span className="welcome-eyebrow">
            <GraduationCap size={16} />
            ALUMNI ASSOCIATION
          </span>

          <h2>Good to see you, {admin.fullName.split(" ")[0]}!</h2>

          <p>
            Here's what's happening across your alumni network today.
          </p>
        </div>

        <div className="dashboard-date">
          <Clock3 size={16} />
          <span>Administrative Overview</span>
        </div>
      </section>

      {/* Statistics */}
      <section className="dashboard-stats">
        {statistics.map((stat) => {
          const Icon = stat.icon;

          return (
            <article
              className={`stat-card stat-${stat.color}`}
              key={stat.title}
            >
              <div className="stat-card-top">
                <div className="stat-icon">
                  <Icon size={21} />
                </div>
              </div>

              <p className="stat-title">{stat.title}</p>

              <div className="stat-value-row">
                <h3>{stat.value}</h3>
              </div>

              <span className="stat-description">
                {stat.description}
              </span>
            </article>
          );
        })}
      </section>

      {/* Main dashboard grid */}
      <section className="dashboard-main-grid">

        {/* Recent applications */}
        <article className="dashboard-panel activity-panel">
          <div className="panel-heading">
            <div>
              <h3>Recent Applications</h3>
              <p>Latest membership applications</p>
            </div>

            <button
              type="button"
              className="panel-action"
              onClick={() => navigate("/admin/membership")}
            >
              View all
              <ArrowUpRight size={15} />
            </button>
          </div>

          <div className="activity-list">
            {recent.length === 0 && (
              <div className="admin-empty">No applications yet.</div>
            )}

            {recent.map((application) => (
              <div className="activity-item" key={application._id}>
                <div className="activity-avatar">
                  {getInitials(application.fullName)}
                </div>

                <div className="activity-content">
                  <p>
                    <strong>{application.fullName}</strong>{" "}
                    submitted a membership application
                  </p>

                  <span>
                    {timeAgo(application.createdAt)} ·{" "}
                    {PAYMENT_STATUS_LABELS[application.payment?.paymentStatus]}
                  </span>
                </div>

                <span className={`admin-badge badge-${application.applicationStatus}`}>
                  {application.applicationStatus}
                </span>
              </div>
            ))}
          </div>
        </article>

        {/* Pending tasks */}
        <article className="dashboard-panel pending-panel">
          <div className="panel-heading">
            <div>
              <h3>Pending Actions</h3>
              <p>Items requiring your attention</p>
            </div>

            <CircleAlert size={20} className="pending-heading-icon" />
          </div>

          <div className="pending-list">
            {pendingTasks.map((task) => {
              const Icon = task.icon;

              return (
                <button
                  type="button"
                  className="pending-item pending-item-button"
                  key={task.title}
                  onClick={() =>
                    navigate(`/admin/membership?filter=${task.filter}`)
                  }
                >
                  <div className="pending-icon">
                    <Icon size={19} />
                  </div>

                  <div className="pending-details">
                    <strong>{task.title}</strong>
                    <span>{task.description}</span>
                  </div>

                  <span className="pending-count">{task.count}</span>
                </button>
              );
            })}
          </div>

          <div className="pending-footer">
            <CheckCircle2 size={16} />
            <span>Keep your dashboard up to date</span>
          </div>
        </article>
      </section>

      {/* Bottom dashboard section */}
      <section className="dashboard-bottom-grid">

        <article className="dashboard-panel growth-panel">
          <div className="panel-heading">
            <div>
              <h3>Membership Overview</h3>
              <p>Active members out of registered accounts</p>
            </div>

            <TrendingUp size={20} className="growth-icon" />
          </div>

          <div className="membership-summary">
            <div>
              <h2>{stats.activeMembers}</h2>
              <span>Active Members</span>
            </div>

            <div className="membership-percentage">
              <span>{activePercent}%</span>
              <small>of registered accounts</small>
            </div>
          </div>

          <div
            className="membership-progress"
            role="progressbar"
            aria-label="Active alumni membership"
            aria-valuenow={activePercent}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <span style={{ width: `${activePercent}%` }} />
          </div>
        </article>

        <article className="dashboard-panel">
          <div className="panel-heading">
            <div>
              <h3>Application Breakdown</h3>
              <p>{stats.applications.total} applications in total</p>
            </div>
          </div>

          <div className="pending-list">
            {breakdown.map(({ label, count, icon: Icon }) => (
              <div className="pending-item" key={label}>
                <div className="pending-icon">
                  <Icon size={19} />
                </div>

                <div className="pending-details">
                  <strong>{label}</strong>
                </div>

                <span className="pending-count">{count}</span>
              </div>
            ))}
          </div>
        </article>
      </section>

      <footer className="dashboard-footer">
        <span>Alumni Association Administration</span>
        <span>Dashboard Overview</span>
      </footer>

    </div>
  );
}

export default Dashboard;
