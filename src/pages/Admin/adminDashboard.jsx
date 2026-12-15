import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  CalendarDays,
  Flag,
  Users,
} from "lucide-react";
import { api } from "../../services/api";

export function AdminDashboard() {
  const [overview, setOverview] = useState(null);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    api.getAdminOverview().then(setOverview).catch((error) => {
      setLoadError(error.message);
    });
  }, []);

  const counts = overview?.counts;
  const savedUser = JSON.parse(localStorage.getItem("campus-hub-user") || "{}");
  const metrics = [
    {
      label: "Active students",
      value: counts ? String(counts.activeStudents) : "—",
      change: counts ? "Current directory" : "No live data available",
      icon: Users,
    },
    {
      label: "Upcoming events",
      value: counts ? String(counts.totalEvents) : "—",
      change: counts ? "Current event listings" : "No live data available",
      icon: CalendarDays,
    },
    {
      label: "Open reports",
      value: counts ? String(counts.openLostReports) : "—",
      change: counts ? "Current lost reports" : "No live data available",
      icon: Flag,
    },
    {
      label: "Platform health",
      value: "—",
      change: "Health monitoring unavailable",
      icon: Activity,
    },
  ];
  return (
    <div className="admin-page">
      <section className="admin-welcome">
        <div>
          <p className="eyebrow">Campus operations</p>
          <h1>Welcome{savedUser.name ? `, ${savedUser.name}` : ""}.</h1>
          <p>Here is what is happening across Campus Hub today.</p>
        </div>
      </section>
      {loadError && <p className="page-notice" role="alert">Unable to load the admin overview: {loadError}</p>}
      <section className="admin-metric-grid">
        {metrics.map(({ label, value, change, icon: Icon }) => (
          <article className="admin-metric-card" key={label}>
            <div className="admin-metric-icon">
              <Icon size={20} />
            </div>
            <p>{label}</p>
            <strong>{value}</strong>
            <span>{change}</span>
          </article>
        ))}
      </section>
      <div className="admin-dashboard-grid">
        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <p className="eyebrow">Administration</p>
              <h2>Management shortcuts</h2>
            </div>
            <Link to="/admin/students">
              View directory <ArrowRight size={15} />
            </Link>
          </div>
          <div className="admin-queue-list">
            <div>
              <span className="admin-queue-number"><Users size={18} /></span>
              <div>
                <h3>Students</h3>
                <p>Review the campus student directory.</p>
              </div>
              <Link to="/admin/students">Open</Link>
            </div>
            <div>
              <span className="admin-queue-number"><CalendarDays size={18} /></span>
              <div>
                <h3>Events</h3>
                <p>Review campus event listings.</p>
              </div>
              <Link to="/admin/events">Open</Link>
            </div>
            <div>
              <span className="admin-queue-number"><Flag size={18} /></span>
              <div>
                <h3>Lost &amp; Found</h3>
                <p>Review reports submitted by students.</p>
              </div>
              <Link to="/admin/lost-and-found">Open</Link>
            </div>
          </div>
        </section>
        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div>
              <p className="eyebrow">Activity</p>
              <h2>Recent campus pulse</h2>
            </div>
          </div>
          <div className="admin-activity-list">
            <p>No recent activity is available.</p>
          </div>
        </section>
      </div>
    </div>
  );
}

export default AdminDashboard;
