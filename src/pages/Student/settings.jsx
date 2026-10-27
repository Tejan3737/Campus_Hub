import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, LogOut, Moon, Shield, UserRound } from "lucide-react";

export function Settings({ onLogout }) {
  const navigate = useNavigate();
  const [notifications, setNotifications] = useState(true);
  const [privateProfile, setPrivateProfile] = useState(false);
  const [saved, setSaved] = useState(false);

  const saveSettings = () => {
    localStorage.setItem("campus-hub-settings", JSON.stringify({ notifications, privateProfile }));
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  };

  const logout = () => {
    localStorage.removeItem("campus-hub-authenticated");
    localStorage.removeItem("campus-hub-role");
    onLogout?.();
    navigate("/login");
  };

  return (
    <div className="settings-page">
      <div className="settings-heading"><div><p className="eyebrow">Account control centre</p><h1>Settings</h1><p>Choose how Campus Hub works for you.</p></div><button className="black-action" type="button" onClick={saveSettings}>Save preferences</button></div>
      {saved && <p className="page-notice" role="status">Your preferences have been saved.</p>}
      <div className="settings-layout">
        <nav className="settings-menu" aria-label="Settings sections"><a href="#account" className="is-active"><UserRound size={17} /> Account</a><a href="#notifications"><Bell size={17} /> Notifications</a><a href="#privacy"><Shield size={17} /> Privacy</a></nav>
        <main className="settings-content">
          <section className="settings-card" id="account"><div className="settings-card-icon"><UserRound size={20} /></div><div><p className="eyebrow">Account</p><h2>Profile and login</h2><p>Keep your student details current so other campus members know how to reach you.</p></div><button type="button" className="settings-link-button" onClick={() => navigate("/profile")}>Edit profile</button></section>
          <section className="settings-card" id="notifications"><div className="settings-card-icon"><Bell size={20} /></div><div><p className="eyebrow">Notifications</p><h2>Stay in the loop</h2><p>Get updates about registrations, messages, and campus activity.</p></div><label className="switch"><input type="checkbox" checked={notifications} onChange={(event) => setNotifications(event.target.checked)} /><span /></label></section>
          <section className="settings-card" id="privacy"><div className="settings-card-icon"><Shield size={20} /></div><div><p className="eyebrow">Privacy</p><h2>Control your visibility</h2><p>Hide your profile from public campus searches while keeping your enrolled features active.</p></div><label className="switch"><input type="checkbox" checked={privateProfile} onChange={(event) => setPrivateProfile(event.target.checked)} /><span /></label></section>
          <section className="settings-card"><div className="settings-card-icon"><Moon size={20} /></div><div><p className="eyebrow">Appearance</p><h2>Theme</h2><p>Use the theme toggle in the top navigation to switch between light and dark mode.</p></div></section>
          <section className="settings-danger-card"><div><p className="eyebrow">Session</p><h2>Sign out of Campus Hub</h2><p>You can sign back in anytime using your account details.</p></div><button type="button" className="logout-button" onClick={logout}><LogOut size={17} /> Log out</button></section>
        </main>
      </div>
    </div>
  );
}

export default Settings;
