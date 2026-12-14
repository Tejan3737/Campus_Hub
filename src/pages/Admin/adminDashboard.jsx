import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  Flag,
  Users,
} from "lucide-react";
import { EVENTS } from "../../data/events";
import { LostandFound } from "../../data/lostandfound";
import { api } from "../../services/api";

export function AdminDashboard() {
  const [overview, setOverview] = useState(null);

  useEffect(() => {
    api.getAdminOverview().then(setOverview).catch(() => {});
  }, []);

  const counts = overview?.counts;
  const metrics = [
    {
      label: "Active students",
      value: counts ? String(counts.activeStudents) : "1,248",
      change: "+8.4% this month",
      icon: Users,
    },
    {
      label: "Upcoming events",
      value: counts ? counts.totalEvents : EVENTS.length,
      change: "Across 6 categories",
      icon: CalendarDays,
    },
    {
      label: "Open reports",
      value: counts
        ? counts.openLostReports
        : LostandFound.filter((item) => item.status === "Lost").length,
      change: "Needs review",
      icon: Flag,
    },
    {
      label: "Platform health",
      value: "99.8%",
      change: "All systems operational",
      icon: Activity,
    },
  ];
  return (
    <div className="admin-page">
      <section className="admin-welcome">
        <div>
          <p className="eyebrow">Campus operations</p>
          <h1>Good morning, Alex.</h1>
          <p>Here is what is happening across Campus Hub today.</p>
        </div>
        <div className="admin-status">
          <CheckCircle2 size={18} /> All systems operational
        </div>
      </section>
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
              <p className="eyebrow">Needs attention</p>
              <h2>Today’s admin queue</h2>
            </div>
            <Link to="/admin/students">
              View directory <ArrowRight size={15} />
            </Link>
          </div>
          <div className="admin-queue-list">
            <div>
              <span className="admin-queue-number">08</span>
              <div>
                <h3>Posts waiting for moderation</h3>
                <p>Review marketplace and community reports.</p>
              </div>
              <Link to="/admin/lost-and-found">Review</Link>
            </div>
            <div>
              <span className="admin-queue-number">05</span>
              <div>
                <h3>Events needing approval</h3>
                <p>Check details before they become visible to students.</p>
              </div>
              <Link to="/admin/events">Open</Link>
            </div>
            <div>
              <span className="admin-queue-number">12</span>
              <div>
                <h3>New club applications</h3>
                <p>Verify club leads and approve their profiles.</p>
              </div>
              <Link to="/admin/clubs">Manage</Link>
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
            <p>
              <b>Career Development Cell</b> published a new event{" "}
              <span>18 min ago</span>
            </p>
            <p>
              <b>Rohan Gupta</b> joined the Tech Club directory{" "}
              <span>42 min ago</span>
            </p>
            <p>
              <b>Lost wallet report</b> was marked as resolved{" "}
              <span>1 hr ago</span>
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}

export default AdminDashboard;
