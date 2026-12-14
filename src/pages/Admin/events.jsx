import { useEffect, useMemo, useState } from "react";
import { CalendarDays, Check, Clock, MapPin, Search } from "lucide-react";
import { EVENTS } from "../../data/events";
import { api } from "../../services/api";

export function AdminEvents() {
  const [allEvents, setAllEvents] = useState(EVENTS);
  const [query, setQuery] = useState("");
  const [approved, setApproved] = useState([]);

  useEffect(() => {
    api
      .getEvents()
      .then((rows) => {
        setAllEvents(rows);
        setApproved(
          rows
            .filter((row) => row.approvalStatus === "Approved")
            .map((row) => row.id),
        );
      })
      .catch(() => {});
  }, []);

  const events = useMemo(
    () =>
      allEvents.filter((event) =>
        `${event.title} ${event.organizer} ${event.category}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [allEvents, query],
  );

  const toggleApprove = (eventId, isApproved) => {
    const nextStatus = isApproved ? "Pending" : "Approved";
    setApproved((items) =>
      isApproved ? items.filter((id) => id !== eventId) : [...items, eventId],
    );
    api.approveEvent(eventId, nextStatus).catch(() => {});
  };
  return (
    <div className="admin-page">
      <div className="admin-page-heading">
        <div>
          <p className="eyebrow">Programme calendar</p>
          <h1>Events</h1>
          <p>Review campus events and keep the student calendar up to date.</p>
        </div>
        <button className="black-action" type="button">
          Create event
        </button>
      </div>
      <div className="admin-event-toolbar">
        <label className="admin-search">
          <Search size={16} />
          <input
            placeholder="Search events or organizers..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </label>
        <span>{events.length} events listed</span>
      </div>
      <div className="admin-event-grid">
        {events.map((event) => {
          const isApproved = approved.includes(event.id);
          return (
            <article className="admin-event-card" key={event.id}>
              <img src={event.image} alt="" />
              <div className="admin-event-card-body">
                <div className="admin-event-card-head">
                  <span className="admin-category-tag">{event.category}</span>
                  <span
                    className={`admin-status ${isApproved ? "admin-status-active" : "admin-status-pending"}`}
                  >
                    {isApproved ? "Approved" : "Needs review"}
                  </span>
                </div>
                <h2>{event.title}</h2>
                <p>{event.organizer}</p>
                <div className="admin-event-details">
                  <span>
                    <CalendarDays size={15} /> {event.date}
                  </span>
                  <span>
                    <Clock size={15} /> {event.time}
                  </span>
                  <span>
                    <MapPin size={15} /> {event.location}
                  </span>
                </div>
                <button
                  className="admin-approve-button"
                  type="button"
                  onClick={() => toggleApprove(event.id, isApproved)}
                >
                  <Check size={15} />{" "}
                  {isApproved ? "Approved" : "Approve event"}
                </button>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}

export default AdminEvents;
