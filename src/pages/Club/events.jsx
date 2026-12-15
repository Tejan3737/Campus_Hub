import { useEffect, useMemo, useState } from "react";
import { CalendarDays, MapPin, Plus, Trash2 } from "lucide-react";
import { api } from "../../services/api";
import { Pagination } from "../../components/Pagination";
import { usePagination } from "../../hooks/usePagination";
import { SkeletonRows } from "../../components/Skeletons";

const approvalLabels = {
  Pending: "Waiting for approval",
  Approved: "Approved",
  Rejected: "Disapproved",
};

export function ClubEvents() {
  const [events, setEvents] = useState([]);
  const [clubs, setClubs] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [notice, setNotice] = useState("");
  const [isLoading, setIsLoading] = useState(true);
  const [form, setForm] = useState({
    clubId: "",
    title: "",
    organizer: "",
    date: "",
    time: "",
    location: "",
    description: "",
  });

  useEffect(() => {
    let isMounted = true;
    Promise.all([api.getEvents(), api.getMyClubs()])
      .then(([eventRows, clubRows]) => {
        if (!isMounted) return;
        setEvents(eventRows);
        setClubs(clubRows);
        if (clubRows.length === 1) {
          setForm((current) => ({ ...current, clubId: String(clubRows[0].id) }));
        }
      })
      .catch((error) => {
        if (isMounted) setNotice(`Unable to load club events: ${error.message}`);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const update = (key, value) =>
    setForm((current) => ({ ...current, [key]: value }));
  const postEvent = async (event) => {
    event.preventDefault();
    if (
      !form.clubId ||
      !form.title.trim() ||
      !form.organizer.trim() ||
      !form.date ||
      !form.time ||
      !form.location.trim()
    ) {
      setNotice("Add an organizer, title, date, time, and location before posting.");
      return;
    }

    try {
      const created = await api.createEvent({
        ...form,
        clubId: Number(form.clubId),
        category: "General",
      });
      setEvents((current) => [...current, created]);
    } catch (error) {
      setNotice(`Unable to submit event for approval: ${error.message}`);
      return;
    }
    setForm((current) => ({
      ...current,
      title: "",
      organizer: "",
      date: "",
      time: "",
      location: "",
      description: "",
    }));
    setShowForm(false);
    setNotice("Event submitted. It will appear to students after admin approval.");
  };

  const removeEvent = async (id) => {
    try {
      await api.deleteEvent(id);
      setEvents((current) => current.filter((event) => event.id !== id));
    } catch (error) {
      setNotice(`Unable to remove event: ${error.message}`);
    }
  };
  const sortedEvents = useMemo(
    () => [...events].sort((a, b) => a.date.localeCompare(b.date)),
    [events],
  );
  const pagination = usePagination(sortedEvents, 8);

  return (
    <div className="club-page">
      <div className="admin-page-heading">
        <div>
          <p className="eyebrow">Club calendar</p>
          <h1>Manage events</h1>
          <p>Post activities and share them with the Campus Hub community.</p>
        </div>
        <button
          className="black-action"
          type="button"
          onClick={() => setShowForm((value) => !value)}
          disabled={isLoading || clubs.length === 0}
        >
          <Plus size={16} /> {showForm ? "Close form" : "Post an event"}
        </button>
      </div>
      {notice && <p className="page-notice" role="status">{notice}</p>}
      {!isLoading && !notice && clubs.length === 0 && (
        <p className="page-notice page-notice-error" role="alert">
          This account is not linked to a club. Ask an administrator to assign your club.
        </p>
      )}
      {showForm && (
        <form className="admin-panel club-event-form" onSubmit={postEvent}>
          <div className="profile-section-heading">
            <div>
              <p className="eyebrow">New club event</p>
              <h2>Submit an activity for approval</h2>
            </div>
            <button className="black-action" type="submit">Submit event</button>
          </div>
          <div className="profile-form-grid">
            <label>
              Club
              <select
                value={form.clubId}
                onChange={(event) => update("clubId", event.target.value)}
                required
              >
                <option value="">Select a club</option>
                {clubs.map((club) => (
                  <option key={club.id} value={club.id}>
                    {club.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Event title
              <input
                value={form.title}
                onChange={(event) => update("title", event.target.value)}
                placeholder="Event title"
                required
              />
            </label>
            <label>
              Organizer
              <input
                value={form.organizer}
                onChange={(event) => update("organizer", event.target.value)}
                placeholder="Club or organizer name"
                required
              />
            </label>
            <label>
              Location
              <input
                value={form.location}
                onChange={(event) => update("location", event.target.value)}
                placeholder="Venue or online link"
                required
              />
            </label>
            <label>
              Date
              <input
                type="date"
                value={form.date}
                onChange={(event) => update("date", event.target.value)}
                required
              />
            </label>
            <label>
              Time
              <input
                type="time"
                value={form.time}
                onChange={(event) => update("time", event.target.value)}
                required
              />
            </label>
            <label>
              Description
              <textarea
                rows="3"
                value={form.description}
                onChange={(event) => update("description", event.target.value)}
                placeholder="Tell students what to expect..."
              />
            </label>
          </div>
        </form>
      )}
      {isLoading ? (
        <SkeletonRows count={5} className="club-event-list" />
      ) : sortedEvents.length === 0 ? (
        <p className="reg-empty">Your clubs have not posted any events yet.</p>
      ) : (
        <div className="club-event-list">
          {pagination.pageItems.map((event) => (
          <article className="admin-panel club-event-row" key={event.id}>
            <div className="club-event-date">
              <CalendarDays size={18} />
              <b>{event.date}</b>
            </div>
            <div>
              <span className={`admin-status admin-status-${event.approvalStatus.toLowerCase()}`}>
                {approvalLabels[event.approvalStatus] || event.approvalStatus}
              </span>
              <p className="club-event-owner">{event.clubName}</p>
              <h2>{event.title}</h2>
              <p>{event.description || "No description added."}</p>
              <span className="club-event-location">
                <MapPin size={14} /> {event.location} · {event.time}
              </span>
            </div>
            <button
              className="admin-icon-action"
              type="button"
              aria-label={`Remove ${event.title}`}
              onClick={() => removeEvent(event.id)}
            >
              <Trash2 size={17} />
            </button>
          </article>
          ))}
        </div>
      )}
      {!isLoading && (
        <Pagination
          {...pagination}
          onPageChange={pagination.setPage}
          totalItems={sortedEvents.length}
        />
      )}
    </div>
  );
}

export default ClubEvents;
