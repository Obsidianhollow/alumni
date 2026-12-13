
import {
  LayoutDashboard,
  Users,
  CreditCard,
  Wallet,
  CalendarDays,
  Bell,
  ShieldCheck,
  FileBarChart,
  Settings,
  ChevronLeft,
  GraduationCap,
  LogOut,
} from "lucide-react";

const navigation = [
  {
    title: "OVERVIEW",
    items: [
      { label: "Dashboard", icon: LayoutDashboard, path: "/admin" },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      { label: "Members", icon: Users, path: "/admin/members" },
      { label: "Membership", icon: CreditCard, path: "/admin/membership" },
      { label: "Donations", icon: Wallet, path: "/admin/donations" },
      { label: "Events", icon: CalendarDays, path: "/admin/events" },
      { label: "Notices", icon: Bell, path: "/admin/notices" },
    ],
  },
  {
    title: "ADMINISTRATION",
    items: [
      { label: "Admin Access", icon: ShieldCheck, path: "/admin/admins" },
      { label: "Reports", icon: FileBarChart, path: "/admin/reports" },
      { label: "Settings", icon: Settings, path: "/admin/settings" },
    ],
  },
];

function Sidebar({ activePath = "/admin", collapsed = false, onToggle, onNavigate }) {
  return (
    <aside className={`admin-sidebar ${collapsed ? "collapsed" : ""}`}>
      <div className="sidebar-brand">
        <div className="brand-symbol">
          <GraduationCap size={25} />
        </div>

        {!collapsed && (
          <div className="brand-details">
            <h2>ALUMNI</h2>
            <span>ASSOCIATION PORTAL</span>
          </div>
        )}

        <button
          className="sidebar-collapse"
          onClick={onToggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          type="button"
        >
          <ChevronLeft size={18} />
        </button>
      </div>

      <div className="sidebar-divider" />

      <nav className="sidebar-navigation">
        {navigation.map((section) => (
          <div className="sidebar-section" key={section.title}>
            {!collapsed && (
              <p className="sidebar-section-title">{section.title}</p>
            )}

            {section.items.map((item) => {
              const Icon = item.icon;
              const active = activePath === item.path;

              return (
                <button
                  key={item.path}
                  type="button"
                  className={`sidebar-link ${active ? "active" : ""}`}
                  title={collapsed ? item.label : undefined}
                  onClick={() => onNavigate?.(item.path)}
                >
                  <Icon size={19} strokeWidth={1.8} />
                  {!collapsed && <span>{item.label}</span>}
                  {active && <span className="active-indicator" />}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="sidebar-bottom">
        <div className="sidebar-help">
          <div className="help-icon">
            <GraduationCap size={20} />
          </div>

          {!collapsed && (
            <div>
              <strong>Alumni Network</strong>
              <span>Connecting generations</span>
            </div>
          )}
        </div>

        <button
          type="button"
          className="sidebar-logout"
          onClick={() => onNavigate?.("/admin/logout")}
        >
          <LogOut size={18} />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  );
}

export default Sidebar;
