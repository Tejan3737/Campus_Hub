import { useState } from "react";
import { Bell, LogOut, Users } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { clearAuthSession } from "../../services/auth";

export function ClubSettings() {
  const navigate = useNavigate();
  const currentUser = JSON.parse(localStorage.getItem("campus-hub-user") || "{}");
  const [memberRequests, setMemberRequests] = useState(true);
  const [eventReminders, setEventReminders] = useState(true);
  const [saved, setSaved] = useState(false);
  const save = () => {
    localStorage.setItem("campus-hub-club-settings", JSON.stringify({ memberRequests, eventReminders }));
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2200);
  };
  const logout = () => {
    clearAuthSession();
    navigate("/login");
  };
  return <div className="settings-page"><div className="settings-heading"><div><p className="eyebrow">Club control centre</p><h1>Club settings</h1><p>Manage your club’s member and event preferences.</p></div><button className="black-action" type="button" onClick={save}>Save preferences</button></div>{saved && <p className="page-notice" role="status">Club preferences saved.</p>}<div className="settings-layout"><nav className="settings-menu" aria-label="Club settings sections"><a href="#club" className="is-active"><Users size={17} /> Club</a><a href="#members"><Users size={17} /> Members</a><a href="#notifications"><Bell size={17} /> Notifications</a></nav><main className="settings-content"><section className="settings-card" id="club"><div className="settings-card-icon"><Users size={20} /></div><div><p className="eyebrow">Club account</p><h2>{currentUser.name || "Club account"}</h2><p>{currentUser.email}</p></div><button className="settings-link-button" type="button" onClick={() => navigate("/club/profile")}>Edit profile</button></section><section className="settings-card" id="members"><div className="settings-card-icon"><Users size={20} /></div><div><p className="eyebrow">Member requests</p><h2>Notify me about new members</h2><p>Get an alert when students request to join or leave the club.</p></div><label className="switch"><input type="checkbox" checked={memberRequests} onChange={(event) => setMemberRequests(event.target.checked)} /><span /></label></section><section className="settings-card" id="notifications"><div className="settings-card-icon"><Bell size={20} /></div><div><p className="eyebrow">Event reminders</p><h2>Keep attendees informed</h2><p>Send reminders to registered students before club events.</p></div><label className="switch"><input type="checkbox" checked={eventReminders} onChange={(event) => setEventReminders(event.target.checked)} /><span /></label></section><section className="settings-danger-card"><div><p className="eyebrow">Session</p><h2>Sign out of club console</h2><p>End this club management session on the current device.</p></div><button className="logout-button" type="button" onClick={logout}><LogOut size={17} /> Log out</button></section></main></div></div>;
}

export default ClubSettings;
