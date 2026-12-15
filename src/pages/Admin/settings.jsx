import { useState } from "react";
import { Bell, LogOut, SlidersHorizontal, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { clearAuthSession } from "../../services/auth";

export function AdminSettings() {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("campus-hub-user") || "{}");
  const [notifications, setNotifications] = useState(true);
  const [saved, setSaved] = useState(false);

  const save = () => {
    localStorage.setItem("campus-hub-admin-settings", JSON.stringify({ notifications }));
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2200);
  };

  const logout = () => {
    clearAuthSession();
    navigate("/admin/login");
  };

  return (
    <div className="settings-page">
      <div className="settings-heading"><div><p className="eyebrow">Platform administration</p><h1>Admin settings</h1><p>Configure how campus operations and moderation work.</p></div><button className="black-action" type="button" onClick={save}>Save preferences</button></div>
      {saved && <p className="page-notice" role="status">Admin preferences saved.</p>}
      <div className="settings-layout">
        <nav className="settings-menu" aria-label="Admin settings sections"><a href="#account" className="is-active"><UserRound size={17} /> Account</a><a href="#alerts"><Bell size={17} /> Alerts</a></nav>
        <main className="settings-content">
          <section className="settings-card" id="account"><div className="settings-card-icon"><UserRound size={20} /></div><div><p className="eyebrow">Administrator</p><h2>{currentUser.name || "Administrator account"}</h2><p>{currentUser.email}</p></div><span className="admin-status admin-status-active">Administrator</span></section>
          <section className="settings-card" id="alerts"><div className="settings-card-icon"><Bell size={20} /></div><div><p className="eyebrow">Moderation alerts</p><h2>Stay ahead of reports</h2><p>Receive notifications when a post, event, or lost-and-found report needs review.</p></div><label className="switch"><input type="checkbox" checked={notifications} onChange={(event) => setNotifications(event.target.checked)} /><span /></label></section>
          <section className="settings-card"><div className="settings-card-icon"><SlidersHorizontal size={20} /></div><div><p className="eyebrow">Operations</p><h2>Manage campus controls</h2><p>Use the sidebar to review students, clubs, events, and reports.</p></div></section>
          <section className="settings-danger-card"><div><p className="eyebrow">Session</p><h2>Sign out of admin console</h2><p>End this administrative session on the current device.</p></div><button className="logout-button" type="button" onClick={logout}><LogOut size={17} /> Log out</button></section>
        </main>
      </div>
    </div>
  );
}

export default AdminSettings;
