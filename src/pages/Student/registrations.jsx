import { useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  CircleCheck,
  Clock,
  MapPin,
  Search,
  Users,
} from "lucide-react";
import { ImageWithFallback } from "../../components/ImageWithFallback";
import { EventRegistrationModal } from "../../components/modal";
import { api } from "../../services/api";
import { Pagination } from "../../components/Pagination";
import { usePagination } from "../../hooks/usePagination";
import { SkeletonGrid } from "../../components/Skeletons";

function formatDate(iso) {
  return new Date(`${iso}T00:00:00`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export function Registrations() {
  const [currentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("campus-hub-user") || "{}");
    } catch {
      return {};
    }
  });
  const [events, setEvents] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [registrations, setRegistrations] = useState({});
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [loadError, setLoadError] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    api
      .getEvents()
      .then((rows) => {
        if (isMounted) setEvents(rows);
      })
      .catch((error) => {
        if (isMounted) setLoadError(error.message);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });
    if (currentUser.email) {
      api
        .getRegistrations(currentUser.email)
        .then((rows) => {
          if (!isMounted) return;
          const mapped = {};
          for (const row of rows) {
            mapped[row.eventId] = row;
          }
          setRegistrations(mapped);
        })
        .catch((error) => {
          if (isMounted) setLoadError(error.message);
        });
    }

    return () => {
      isMounted = false;
    };
  }, [currentUser.email]);

  const approvedEvents = useMemo(
    () => events.filter((event) => event.approvalStatus === "Approved"),
    [events],
  );

  const categories = useMemo(
    () => ["All", ...new Set(approvedEvents.map((event) => event.category))],
    [approvedEvents],
  );

  const filteredEvents = useMemo(() => {
    const query = search.trim().toLowerCase();
    return approvedEvents
      .filter((event) => {
        const matchesCategory =
          activeCategory === "All" || event.category === activeCategory;
        const matchesSearch =
          !query ||
          event.title.toLowerCase().includes(query) ||
          event.organizer.toLowerCase().includes(query);
        return matchesCategory && matchesSearch;
      })
      .sort((a, b) => new Date(a.date) - new Date(b.date));
  }, [approvedEvents, activeCategory, search]);
  const pagination = usePagination(
    filteredEvents,
    6,
    `${activeCategory}|${search}`,
  );

  const registeredCount = useMemo(
    () => Object.keys(registrations).length,
    [registrations],
  );

  const handleRegister = async (eventId, fields) => {
    try {
      await api.registerForEvent(eventId, fields);
      const updatedEvents = await api.getEvents();
      setEvents(updatedEvents);
      if (currentUser.email) {
        const rows = await api.getRegistrations(currentUser.email);
        const mapped = {};
        for (const row of rows) {
          mapped[row.eventId] = row;
        }
        setRegistrations(mapped);
      } else {
        setRegistrations((previous) => ({
          ...previous,
          [eventId]: { ...fields, registeredAt: new Date().toISOString() },
        }));
      }
    } catch (error) {
      setLoadError(`Unable to register for the event: ${error.message}`);
      return;
    }
  };

  return (
    <div className="registrations-page">
      <div className="reg-header">
        <h1>Registrations</h1>
        <p className="reg-subtitle">
          Register for campus events.
          {registeredCount > 0 ? (
            <span className="reg-badge">
              You're registered for {registeredCount}{" "}
              {registeredCount === 1 ? "event" : "events"}
            </span>
          ) : null}
        </p>
      </div>
      {loadError && <p className="page-notice" role="alert">Unable to load registrations: {loadError}</p>}

      <div className="reg-toolbar">
        <div className="reg-search">
          <Search size={16} />
          <input
            type="text"
            placeholder="Search events or organizers…"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>
        <div className="reg-filter-bar">
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={`reg-filter${activeCategory === category ? " is-active" : ""}`}
              aria-pressed={activeCategory === category}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <SkeletonGrid count={6} className="reg-grid" itemClassName="reg-card" />
      ) : filteredEvents.length === 0 ? (
        <div className="reg-empty">
          {approvedEvents.length === 0
            ? "No approved events are available yet."
            : "No events found. Try a different search or filter."}
        </div>
      ) : (
        <div className="reg-grid">
          {pagination.pageItems.map((event) => {
            const isRegistered = Boolean(registrations[event.id]);
            const seatsTaken = Math.min(
              event.registeredParticipants,
              event.maxParticipants,
            );
            const seatsLeft = Math.max(
              event.maxParticipants - seatsTaken,
              0,
            );
            const percent = Math.round(
              (seatsTaken / event.maxParticipants) * 100,
            );
            return (
              <article key={event.id} className="reg-card">
                <div className="reg-card-image">
                  <ImageWithFallback
                    src={event.image}
                    alt={event.title}
                    loading="lazy"
                    fallbackType="event"
                  />
                  <span className="reg-card-badge">{event.category}</span>
                </div>
                <div className="reg-card-body">
                  <div>
                    <h3 className="reg-card-title">{event.title}</h3>
                    <p className="reg-organizer">{event.organizer}</p>
                  </div>
                  <p className="reg-desc">{event.description}</p>
                  <div className="reg-meta">
                    <span>
                      <CalendarDays size={15} /> {formatDate(event.date)}
                    </span>
                    <span>
                      <Clock size={15} /> {event.time}
                    </span>
                    <span>
                      <MapPin size={15} /> {event.location}
                    </span>
                  </div>
                  <div className="reg-seats">
                    <div className="reg-seats-bar">
                      <span style={{ width: `${percent}%` }} />
                    </div>
                    <p className="reg-seats-label">
                      <Users size={14} /> {seatsTaken}/{event.maxParticipants}{" "}
                      seats · {seatsLeft} left
                    </p>
                  </div>
                  {isRegistered ? (
                    <button
                      type="button"
                      className="reg-registered"
                      disabled
                    >
                      <CircleCheck size={16} /> Registered
                    </button>
                  ) : (
                    <button
                      type="button"
                      className="reg-register"
                      onClick={() => setSelectedEvent(event)}
                    >
                      Register Now
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
      {!isLoading && (
        <Pagination
          {...pagination}
          onPageChange={pagination.setPage}
          totalItems={filteredEvents.length}
        />
      )}

      <EventRegistrationModal
        event={selectedEvent}
        isOpen={selectedEvent !== null}
        onClose={() => setSelectedEvent(null)}
        onRegister={handleRegister}
        defaultName={currentUser.name || ""}
        defaultEmail={currentUser.email || ""}
      />
    </div>
  );
}

export default Registrations;
