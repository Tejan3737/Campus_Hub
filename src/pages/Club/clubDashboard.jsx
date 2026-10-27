import { Link } from "react-router-dom";
import { ArrowRight, CalendarDays, Megaphone, Users } from "lucide-react";

const clubStats = [
  { label: "Club members", value: "186", icon: Users },
  { label: "Upcoming events", value: "04", icon: CalendarDays },
  { label: "Announcements", value: "12", icon: Megaphone },
];

export function ClubDashboard() {
  return (
    <div className="club-page">
      <section className="club-welcome">
        <div>
          <p className="eyebrow">Tech &amp; Coding Club</p>
          <h1>Welcome back, Rohan.</h1>
          <p>Coordinate your club, keep members engaged, and make the next event count.</p>
        </div>
        <button className="black-action" type="button">Create announcement</button>
      </section>

      <section className="club-stat-grid">
        {clubStats.map(({ label, value, icon: Icon }) => (
          <article className="club-stat-card" key={label}>
            <div className="admin-metric-icon"><Icon size={20} /></div>
            <p>{label}</p>
            <strong>{value}</strong>
          </article>
        ))}
      </section>

      <div className="club-content-grid">
        <section className="admin-panel">
          <div className="admin-panel-heading">
            <div><p className="eyebrow">Club calendar</p><h2>Upcoming activities</h2></div>
            <Link to="/club/events">Manage events <ArrowRight size={15} /></Link>
          </div>
          <div className="club-list">
            <div><span className="club-date">15<br /><small>SEP</small></span><div><h3>Campus Hackathon 2026</h3><p>Computer Science Block · 09:00 AM</p></div><span className="club-list-status">Live planning</span></div>
            <div><span className="club-date">28<br /><small>SEP</small></span><div><h3>React Study Circle</h3><p>Innovation Lab · 04:00 PM</p></div><span className="club-list-status">Draft</span></div>
            <div><span className="club-date">04<br /><small>OCT</small></span><div><h3>Open Source Orientation</h3><p>Seminar Hall · 11:00 AM</p></div><span className="club-list-status">Published</span></div>
          </div>
        </section>
        <section className="admin-panel">
          <div className="admin-panel-heading"><div><p className="eyebrow">Member activity</p><h2>Recent updates</h2></div></div>
          <div className="admin-activity-list">
            <p><b>Priya Verma</b> joined the club <span>12 min ago</span></p>
            <p><b>Arjun Mehta</b> RSVP’d to Campus Hackathon <span>1 hr ago</span></p>
            <p><b>You</b> updated the club description <span>Yesterday</span></p>
          </div>
        </section>
      </div>
    </div>
  );
}

export default ClubDashboard;
