import { useEffect, useState } from "react";
import { Edit3, Mail, MapPin, Save, Users } from "lucide-react";
import { api } from "../../services/api";

const PROFILE_KEY = "campus-hub-club-profile";
const DEFAULT_PROFILE = { name: "Tech & Coding Club", tagline: "Build, learn, and ship together.", description: "A welcoming community for students interested in software, open source, design, and the ideas that make technology useful.", email: "rohan.techclub@campus.edu", location: "Innovation Lab · Block B", members: 186 };

function loadProfile() {
  try { return { ...DEFAULT_PROFILE, ...JSON.parse(localStorage.getItem(PROFILE_KEY) || "{}") }; } catch { return DEFAULT_PROFILE; }
}

export function ClubProfile() {
  const [profile, setProfile] = useState(loadProfile);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    api.getClubProfile(1).then((remote) => setProfile((current) => ({ ...current, ...remote }))).catch(() => {});
  }, []);

  const update = (key, value) => setProfile((current) => ({ ...current, [key]: value }));
  const save = () => {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    api.updateClubProfile(1, profile).catch(() => {});
    setEditing(false);
  };
  return <div className="club-profile-page"><section className="club-profile-hero"><div className="club-profile-mark">T</div><div><p className="eyebrow">Club profile</p><h1>{profile.name}</h1><p>{profile.tagline}</p></div><button className="black-action" type="button" onClick={() => setEditing((value) => !value)}><Edit3 size={16} /> {editing ? "Cancel" : "Edit profile"}</button></section>{editing ? <section className="admin-panel club-editor"><div className="profile-section-heading"><div><p className="eyebrow">Public details</p><h2>Tell students about your club</h2></div><button className="black-action" type="button" onClick={save}><Save size={16} /> Save changes</button></div><div className="profile-form-grid"><label>Club name<input value={profile.name} onChange={(event) => update("name", event.target.value)} /></label><label>Tagline<input value={profile.tagline} onChange={(event) => update("tagline", event.target.value)} /></label><label>Email<input value={profile.email} onChange={(event) => update("email", event.target.value)} /></label><label>Location<input value={profile.location} onChange={(event) => update("location", event.target.value)} /></label><label>Description<textarea rows="4" value={profile.description} onChange={(event) => update("description", event.target.value)} /></label></div></section> : null}<div className="club-profile-grid"><section className="admin-panel"><p className="eyebrow">About the club</p><h2>{profile.name}</h2><p className="club-profile-description">{profile.description}</p><div className="club-profile-contact"><span><Mail size={16} /> {profile.email}</span><span><MapPin size={16} /> {profile.location}</span><span><Users size={16} /> {profile.members ?? 186} active members</span></div></section><section className="admin-panel"><p className="eyebrow">Club values</p><h2>What we do</h2><div className="profile-skills"><span>Peer learning</span><span>Open source</span><span>Hackathons</span><span>Mentorship</span></div></section></div></div>;
}

export default ClubProfile;
