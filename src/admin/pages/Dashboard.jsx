
import {
  Users,
  UserCheck,
  UserPlus,
  Wallet,
  CalendarDays,
  ArrowUpRight,
  ArrowDownRight,
  Clock3,
  CheckCircle2,
  CircleAlert,
  TrendingUp,
  MoreHorizontal,
  GraduationCap,
  CreditCard,
} from "lucide-react";

const statistics = [
  {
    title: "Total Alumni",
    value: "2,450",
    change: "+12.8%",
    positive: true,
    description: "Compared to last month",
    icon: Users,
    color: "blue",
  },
  {
    title: "Active Members",
    value: "1,840",
    change: "+8.2%",
    positive: true,
    description: "Compared to last month",
    icon: UserCheck,
    color: "green",
  },
  {
    title: "Pending Approvals",
    value: "126",
    change: "+4.3%",
    positive: false,
    description: "Awaiting review",
    icon: UserPlus,
    color: "orange",
  },
  {
    title: "Total Donations",
    value: "₹4.85L",
    change: "+18.6%",
    positive: true,
    description: "Compared to last month",
    icon: Wallet,
    color: "gold",
  },
];

const activities = [
  {
    name: "Aarav Sharma",
    action: "submitted a membership application",
    time: "10 minutes ago",
    initials: "AS",
    type: "membership",
  },
  {
    name: "Priya Das",
    action: "registered for an upcoming event",
    time: "35 minutes ago",
    initials: "PD",
    type: "event",
  },
  {
    name: "Rahul Verma",
    action: "submitted a donation",
    time: "1 hour ago",
    initials: "RV",
    type: "donation",
  },
  {
    name: "Sneha Roy",
    action: "completed her alumni profile",
    time: "3 hours ago",
    initials: "SR",
    type: "profile",
  },
];

const pendingTasks = [
  {
    title: "Membership applications",
    count: 18,
    description: "Applications waiting for approval",
    icon: Users,
  },
  {
    title: "Payment verification",
    count: 12,
    description: "Payments waiting for verification",
    icon: CreditCard,
  },
  {
    title: "Event registrations",
    count: 8,
    description: "Registrations requiring attention",
    icon: CalendarDays,
  },
];

function Dashboard() {
  return (
    <div className="dashboard-page">

      {/* Welcome section */}
      <section className="dashboard-welcome">
        <div>
          <span className="welcome-eyebrow">
            <GraduationCap size={16} />
            ALUMNI ASSOCIATION
          </span>

          <h2>Good to see you, Raj!</h2>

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
          const ChangeIcon = stat.positive
            ? ArrowUpRight
            : ArrowDownRight;

          return (
            <article
              className={`stat-card stat-${stat.color}`}
              key={stat.title}
            >
              <div className="stat-card-top">
                <div className="stat-icon">
                  <Icon size={21} />
                </div>

                <button
                  className="stat-more"
                  type="button"
                  aria-label={`More options for ${stat.title}`}
                >
                  <MoreHorizontal size={20} />
                </button>
              </div>

              <p className="stat-title">{stat.title}</p>

              <div className="stat-value-row">
                <h3>{stat.value}</h3>

                <span
                  className={`stat-change ${
                    stat.positive ? "positive" : "negative"
                  }`}
                >
                  <ChangeIcon size={14} />
                  {stat.change}
                </span>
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

        {/* Recent activities */}
        <article className="dashboard-panel activity-panel">
          <div className="panel-heading">
            <div>
              <h3>Recent Activity</h3>
              <p>Latest updates from your alumni network</p>
            </div>

            <button type="button" className="panel-action">
              View all
              <ArrowUpRight size={15} />
            </button>
          </div>

          <div className="activity-list">
            {activities.map((activity, index) => (
              <div className="activity-item" key={index}>
                <div className={`activity-avatar activity-${activity.type}`}>
                  {activity.initials}
                </div>

                <div className="activity-content">
                  <p>
                    <strong>{activity.name}</strong>{" "}
                    {activity.action}
                  </p>

                  <span>{activity.time}</span>
                </div>

                <button
                  type="button"
                  className="activity-more"
                  aria-label="Activity options"
                >
                  <MoreHorizontal size={19} />
                </button>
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
                <div className="pending-item" key={task.title}>
                  <div className="pending-icon">
                    <Icon size={19} />
                  </div>

                  <div className="pending-details">
                    <strong>{task.title}</strong>
                    <span>{task.description}</span>
                  </div>

                  <span className="pending-count">{task.count}</span>
                </div>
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
              <p>Alumni membership distribution</p>
            </div>

            <TrendingUp size={20} className="growth-icon" />
          </div>

          <div className="membership-summary">
            <div>
              <h2>1,840</h2>
              <span>Active Members</span>
            </div>

            <div className="membership-percentage">
              <span>75.1%</span>
              <small>of total alumni</small>
            </div>
          </div>

          <div
            className="membership-progress"
            role="progressbar"
            aria-label="Active alumni membership"
            aria-valuenow={75}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <span />
          </div>

          <div className="membership-legend">
            <span>
              <i className="legend-active" />
              Active
            </span>

            <span>
              <i className="legend-pending" />
              Pending
            </span>

            <span>
              <i className="legend-inactive" />
              Inactive
            </span>
          </div>
        </article>

        <article className="dashboard-panel event-panel">
          <div className="panel-heading">
            <div>
              <h3>Upcoming Events</h3>
              <p>Stay informed about alumni activities</p>
            </div>

            <CalendarDays size={20} className="event-heading-icon" />
          </div>

          <div className="event-highlight">
            <div className="event-date-box">
              <span>DEC</span>
              <strong>12</strong>
            </div>

            <div className="event-info">
              <strong>Annual Alumni Meet</strong>
              <span>Annual networking gathering</span>
              <small>Haldia Institute of Technology</small>
            </div>
          </div>

          <div className="event-footer">
            <span>
              <UserCheck size={15} />
              148 registrations
            </span>

            <span className="event-status">
              Upcoming
            </span>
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
