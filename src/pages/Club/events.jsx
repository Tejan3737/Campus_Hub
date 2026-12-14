import { useEffect, useMemo, useState } from "react";
import { CalendarDays, MapPin, Plus, Trash2 } from "lucide-react";
import { api } from "../../services/api";

const EVENTS_KEY = "campus-hub-club-events";
const DEFAULT_EVENTS = [
  { id: "club-hackathon", title: "Campus Hackathon 2026", date: "2026-09-15", time: "09:00", location: "Computer Science Block", description: "A 24-hour build sprint for student teams.", status: "Published" },
  { id: "react-circle", title: "React Study Circle", date: "2026-09-28", time: "16:00", location: "Innovation Lab", description: "A hands-on peer learning session.", status: "Draft" },
];

function loadEvents() {
  try { return JSON.parse(localStorage.getItem(EVENTS_KEY)) || DEFAULT_EVENTS; } catch { return DEFAULT_EVENTS; }
}

export function ClubEvents() {
  const [events, setEvents] = useState(loadEvents);
  const [showForm, setShowForm] = useState(false);
  const [notice, setNotice] = useState("");
  const [form, setForm] = useState({ title: "", date: "", time: "", location: "", description: "" });

  useEffect(() => {
    api
      .getEvents()
      .then((rows) => {
        const clubRows = rows.filter((row) => row.clubId === 1 || row.organizer === "Coding Club");
        if (clubRows.length > 0) setEvents(clubRows);
      })
      .catch(() => {});
  }, []);

  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const saveEvents = (next) => { setEvents(next); localStorage.setItem(EVENTS_KEY, JSON.stringify(next)); };
  const postEvent = async (event) => {
    event.preventDefault();
    if (!form.title.trim() || !form.date || !form.time || !form.location.trim()) { setNotice("Add a title, date, time, and location before posting."); return; }
    try {
      const created = await api.createEvent({
        ...form,
        clubId: 1,
        organizer: "Coding Club",
        category: "Technology",
        status: "Published",
      });
      saveEvents([created, ...events]);
    } catch {
      saveEvents([{ ...form, id: `club-event-${Date.now()}`, status: "Published" }, ...events]);
    }
    setForm({ title: "", date: "", time: "", location: "", description: "" });
    setShowForm(false);
    setNotice("Event posted to the club calendar.");
  };
  const removeEvent = (id) => {
    saveEvents(events.filter((event) => event.id !== id));
    if (typeof id === "number") {
      api.deleteEvent(id).catch(() => {});
    }
  };
  const sortedEvents = useMemo(() => [...events].sort((a, b) => a.date.localeCompare(b.date)), [events]);
  return <div className="club-page"><div className="admin-page-heading"><div><p className="eyebrow">Club calendar</p><h1>Manage events</h1><p>Post activities and share them with the Campus Hub community.</p></div><button className="black-action" type="button" onClick={() => setShowForm((value) => !value)}><Plus size={16} /> {showForm ? "Close form" : "Post an event"}</button></div>{notice && <p className="page-notice" role="status">{notice}</p>}{showForm && <form className="admin-panel club-event-form" onSubmit={postEvent}><div className="profile-section-heading"><div><p className="eyebrow">New club event</p><h2>Publish an activity</h2></div><button className="black-action" type="submit">Publish event</button></div><div className="profile-form-grid"><label>Event title<input value={form.title} onChange={(event) => update("title", event.target.value)} placeholder="e.g. Open Source Orientation" /></label><label>Location<input value={form.location} onChange={(event) => update("location", event.target.value)} placeholder="Venue or online link" /></label><label>Date<input type="date" value={form.date} onChange={(event) => update("date", event.target.value)} /></label><label>Time<input type="time" value={form.time} onChange={(event) => update("time", event.target.value)} /></label><label>Description<textarea rows="3" value={form.description} onChange={(event) => update("description", event.target.value)} placeholder="Tell students what to expect..." /></label></div></form>}<div className="club-event-list">{sortedEvents.map((event) => <article className="admin-panel club-event-row" key={event.id}><div className="club-event-date"><CalendarDays size={18} /><b>{event.date}</b></div><div><span className={`admin-status admin-status-${event.status.toLowerCase()}`}>{event.status}</span><h2>{event.title}</h2><p>{event.description || "No description added."}</p><span className="club-event-location"><MapPin size={14} /> {event.location} · {event.time}</span></div><button className="admin-icon-action" type="button" aria-label={`Remove ${event.title}`} onClick={() => removeEvent(event.id)}><Trash2 size={17} /></button></article>)}</div></div>;
}

export default ClubEvents;
