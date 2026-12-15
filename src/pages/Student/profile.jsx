import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Edit3, Mail, MapPin, Phone, Save } from "lucide-react";
import { api } from "../../services/api";

const PROFILE_STORAGE_KEY = "campus-hub-profile";
const EMPTY_PROFILE = {
  name: "",
  email: "",
  phone: "",
  avatar: "",
  subtitle: "",
  about: "",
  location: "",
};

function getProfile() {
  try {
    const savedUser = JSON.parse(localStorage.getItem("campus-hub-user") || "{}");
    const savedProfile = JSON.parse(localStorage.getItem(PROFILE_STORAGE_KEY) || "{}");
    return { ...EMPTY_PROFILE, ...savedUser, ...savedProfile };
  } catch {
    return EMPTY_PROFILE;
  }
}

export function Profile() {
  const [profile, setProfile] = useState(getProfile);
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    const savedUser = JSON.parse(localStorage.getItem("campus-hub-user") || "{}");
    if (savedUser.email) {
      api
        .getProfile(savedUser.email)
        .then((remote) => setProfile((current) => ({ ...current, ...remote })))
        .catch((error) => setLoadError(error.message));
    }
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
      {loadError && <p className="page-notice" role="alert">Unable to load profile: {loadError}</p>}
      <section className="profile-hero">
        <div className="profile-cover" />
        <div className="profile-hero-content">
          <div className="profile-avatar">{profile.avatar}</div>
          <div className="profile-identity">
            <p className="eyebrow">Campus Hub profile</p>
            <h1>{profile.name || "Your profile"}</h1>
            <p>{profile.subtitle}</p>
            {profile.location && <span><MapPin size={15} /> {profile.location}</span>}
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
            <p className="profile-about">{profile.about || "No profile details have been added yet."}</p>
          </section>
        </main>
        <aside className="profile-side-column">
          <section className="profile-card profile-contact-card"><h2>Contact info</h2>{profile.email && <p><Mail size={16} /> {profile.email}</p>}{profile.phone && <p><Phone size={16} /> {profile.phone}</p>}<Link to="/settings">Manage account settings</Link></section>
          {(profile.eventsJoined != null || profile.skillsShared != null) && <section className="profile-card profile-stat-card">{profile.eventsJoined != null && <><strong>{profile.eventsJoined}</strong><span>events joined</span></>}{profile.skillsShared != null && <><strong>{profile.skillsShared}</strong><span>skills shared</span></>}</section>}
        </aside>
      </div>
    </div>
  );
}

export default Profile;
