import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Award, BookOpen, BriefcaseBusiness, Edit3, Mail, MapPin, Phone, Save, Users } from "lucide-react";
import { DEFAULT_USER } from "../../data/users";
import { api } from "../../services/api";

const PROFILE_STORAGE_KEY = "campus-hub-profile";

function getProfile() {
  try {
    return { ...DEFAULT_USER, ...JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY) || "{}") };
  } catch {
    return DEFAULT_USER;
  }
}

export function Profile() {
  const [profile, setProfile] = useState(getProfile);
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const savedUser = JSON.parse(localStorage.getItem("campus-hub-user") || "{}");
    const email = savedUser.email || DEFAULT_USER.email;
    api
      .getProfile(email)
      .then((remote) => setProfile((current) => ({ ...current, ...remote })))
      .catch(() => {});
  }, []);

  const update = (field, value) => setProfile((current) => ({ ...current, [field]: value }));
  const saveProfile = async () => {
    localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile));
    try {
      await api.updateProfile({
        email: profile.email,
        name: profile.name,
        subtitle: profile.subtitle,
        about: profile.about || "",
      });
    } catch {
      // Keep local update if backend is offline
    }
    setEditing(false);
    setSaved(true);
    window.setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="profile-page">
      <section className="profile-hero">
        <div className="profile-cover" />
        <div className="profile-hero-content">
          <div className="profile-avatar">{profile.avatar}</div>
          <div className="profile-identity">
            <p className="eyebrow">Campus Hub profile</p>
            <h1>{profile.name}</h1>
            <p>{profile.subtitle}</p>
            <span><MapPin size={15} /> New Delhi, India · Open to campus collaboration</span>
          </div>
          <button className="profile-edit-button" type="button" onClick={() => setEditing((value) => !value)}>
            <Edit3 size={16} /> {editing ? "Cancel" : "Edit profile"}
          </button>
        </div>
      </section>

      {editing ? (
        <section className="profile-card profile-editor">
          <div className="profile-section-heading">
            <div><p className="eyebrow">Personal details</p><h2>Make your profile yours</h2></div>
            <button className="black-action" type="button" onClick={saveProfile}><Save size={16} /> Save changes</button>
          </div>
          <div className="profile-form-grid">
            <label>Full name<input value={profile.name} onChange={(event) => update("name", event.target.value)} /></label>
            <label>Headline<input value={profile.subtitle} onChange={(event) => update("subtitle", event.target.value)} /></label>
            <label>Email<input value={profile.email} onChange={(event) => update("email", event.target.value)} /></label>
            <label>About<textarea value={profile.about || ""} onChange={(event) => update("about", event.target.value)} rows="4" /></label>
          </div>
        </section>
      ) : null}

      {saved && <p className="page-notice profile-saved" role="status">Profile changes saved.</p>}

      <div className="profile-layout">
        <main className="profile-main-column">
          <section className="profile-card">
            <div className="profile-section-heading"><div><p className="eyebrow">About</p><h2>Build your campus story</h2></div></div>
            <p className="profile-about">{profile.about || "Computer Science student who enjoys building useful products, learning from peers, and contributing to campus communities."}</p>
          </section>
          <section className="profile-card">
            <div className="profile-section-heading"><div><p className="eyebrow">Experience</p><h2>What I’m working on</h2></div></div>
            <div className="profile-experience"><div className="profile-icon-box"><BriefcaseBusiness size={20} /></div><div><h3>Student Developer</h3><p>Campus Hub · 2024 — Present</p><span>Building practical tools for students and helping peers discover opportunities.</span></div></div>
            <div className="profile-experience"><div className="profile-icon-box profile-icon-accent"><Users size={20} /></div><div><h3>Developer Student Club</h3><p>Community member · 2023 — Present</p><span>Learning in public, joining hackathons, and sharing technical skills.</span></div></div>
          </section>
          <section className="profile-card">
            <div className="profile-section-heading"><div><p className="eyebrow">Skills</p><h2>Things I can help with</h2></div></div>
            <div className="profile-skills">{["React", "JavaScript", "UI design", "Problem solving", "Public speaking"].map((skill) => <span key={skill}>{skill}</span>)}</div>
          </section>
        </main>
        <aside className="profile-side-column">
          <section className="profile-card profile-contact-card"><h2>Contact info</h2><p><Mail size={16} /> {profile.email}</p><p><Phone size={16} /> {profile.phone || "+91 98765 43210"}</p><Link to="/settings">Manage account settings</Link></section>
          <section className="profile-card profile-stat-card"><Award size={22} /><strong>{profile.eventsJoined ?? 12}</strong><span>events joined this semester</span><BookOpen size={22} /><strong>{profile.skillsShared ?? 8}</strong><span>skills shared with peers</span></section>
        </aside>
      </div>
    </div>
  );
}

export default Profile;
