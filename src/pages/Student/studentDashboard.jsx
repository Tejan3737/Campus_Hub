import { useEffect, useState, useMemo } from "react";
import { NavLink } from "react-router-dom";
import {
  CalendarDays,
  MapPin,
  Search,
  BookOpen,
  Lightbulb,
  Users,
  Compass,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Plus,
  ChevronLeft,
  ChevronRight,
  BookmarkCheck,
} from "lucide-react";
import { ImageWithFallback } from "../../components/ImageWithFallback";
import { EventRegistrationModal, SkillExchangeModal } from "../../components/modal";
import { api } from "../../services/api";
import { SkeletonGrid, SkeletonRows } from "../../components/Skeletons";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

function formatScheduleDate() {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
  });
}

function formatCardDate(iso) {
  if (!iso) return "";
  const d = new Date(`${iso}T00:00:00`);
  return Number.isNaN(d.getTime())
    ? iso
    : d.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
}

export function Home() {
  const [currentUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("campus-hub-user") || "{}");
    } catch {
      return {};
    }
  });
  const [events, setEvents] = useState([]);
  const [marketItems, setMarketItems] = useState([]);
  const [lostItems, setLostItems] = useState([]);
  const [skillPosts, setSkillPosts] = useState([]);
  const [registrations, setRegistrations] = useState({});
  const [loadError, setLoadError] = useState("");
  const [isLoadingData, setIsLoadingData] = useState(true);
  const [eventSlide, setEventSlide] = useState(0);
  const [selectedEventForModal, setSelectedEventForModal] = useState(null);
  const [selectedPersonForModal, setSelectedPersonForModal] = useState(null);

  useEffect(() => {
    let isMounted = true;
    const requests = [
      api.getEvents().then((rows) => {
        if (isMounted) setEvents(rows);
      }),
      api.getMarketplaceItems().then((rows) => {
        if (isMounted) setMarketItems(rows);
      }),
      api.getLostFoundReports().then((rows) => {
        if (isMounted) setLostItems(rows);
      }),
      api.getSkillPosts().then((rows) => {
        if (isMounted) setSkillPosts(rows);
      }),
    ];
    if (currentUser.email) {
      requests.push(
        api.getRegistrations(currentUser.email).then((rows) => {
          if (!isMounted) return;
          const mapped = {};
          for (const row of rows) {
            mapped[row.eventId] = row;
          }
          setRegistrations(mapped);
        }),
      );
    }

    Promise.allSettled(requests)
      .then((results) => {
        const rejected = results.find((result) => result.status === "rejected");
        if (isMounted && rejected) setLoadError(rejected.reason.message);
      })
      .finally(() => {
        if (isMounted) setIsLoadingData(false);
      });

    return () => {
      isMounted = false;
    };
  }, [currentUser.email]);

  const handleRegisterEvent = async (eventId, details) => {
    try {
      await api.registerForEvent(eventId, details);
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
        setRegistrations((current) => ({
          ...current,
          [eventId]: { ...details, registeredAt: new Date().toISOString() },
        }));
      }
    } catch (error) {
      setLoadError(`Unable to register for the event: ${error.message}`);
      return;
    }
  };

  const registeredCount = Object.keys(registrations).length;
  const eventsPerPage = 2;
  const maxEventPages = Math.max(1, Math.ceil(events.length / eventsPerPage));
  const displayedEvents = events.slice(
    eventSlide * eventsPerPage,
    eventSlide * eventsPerPage + eventsPerPage,
  );

  const recentMarketItems = useMemo(() => marketItems.slice(0, 3), [marketItems]);
  const recentLostItems = useMemo(() => lostItems.slice(0, 4), [lostItems]);
  const topMentors = useMemo(
    () => skillPosts.filter((post) => !post.isOwner).slice(0, 3),
    [skillPosts],
  );

  return (
    <div className="campus-dashboard">
      {loadError && <p className="page-notice" role="alert">Some campus information could not be loaded: {loadError}</p>}
      {/* 1. STUDENT HERO BANNER */}
      <section className="student-hero-banner" aria-label="Student overview">
        <div className="hero-content">
          <div className="hero-top-row">
            <div className="hero-greeting-box">
              <h1 className="hero-title">
                {getGreeting()}{currentUser.name ? `, ${currentUser.name}` : ""}
              </h1>
              {currentUser.subtitle && <p className="hero-subtitle">{currentUser.subtitle}</p>}
            </div>
            <div className="hero-date-chip">
              <CalendarDays size={16} />
              <span>{formatScheduleDate()}</span>
            </div>
          </div>

          <div className="hero-stats-row">
            <div className="stat-pill">
              <BookmarkCheck size={16} className="stat-pill-icon" />
              <div>
                <span className="stat-pill-label">Registered Events</span>
                <span className="stat-pill-val">
                  {registeredCount} Active {registeredCount === 1 ? "Pass" : "Passes"}
                </span>
              </div>
            </div>
          </div>

          {/* Quick Action Ribbon */}
          <div className="hero-quick-actions">
            <span className="quick-actions-label">Quick Actions:</span>
            <div className="quick-actions-buttons">
              <NavLink to="/buy-and-sell" className="quick-btn btn-primary-glass">
                <Plus size={15} />
                <span>Sell Item</span>
              </NavLink>
              <NavLink to="/lost-and-found" className="quick-btn btn-secondary-glass">
                <Search size={15} />
                <span>Report Lost / Found</span>
              </NavLink>
              <NavLink to="/skill-exchange" className="quick-btn btn-secondary-glass">
                <Lightbulb size={15} />
                <span>Find Study Peer</span>
              </NavLink>
              <NavLink to="/registrations" className="quick-btn btn-secondary-glass">
                <CalendarDays size={15} />
                <span>Browse All Events</span>
              </NavLink>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CAMPUS PULSE GLANCE CARDS */}
      <section className="campus-pulse-section" aria-label="Campus pulse summary">
        <div className="pulse-grid">
          {/* Card 1: Registrations */}
          <NavLink to="/registrations" className="pulse-card">
            <div className="pulse-card-header">
              <div className="pulse-icon-box bg-purple">
                <CalendarDays size={22} />
              </div>
              <span className="pulse-tag">Event Passes</span>
            </div>
            <div className="pulse-card-body">
              <h3 className="pulse-count">{registeredCount}</h3>
              <p className="pulse-label">
                {registeredCount > 0 ? "Upcoming Confirmed RSVPs" : "No RSVPs booked yet"}
              </p>
            </div>
            <div className="pulse-card-footer">
              <span>View my tickets</span>
              <ArrowRight size={14} />
            </div>
          </NavLink>

          {/* Card 2: Skill Exchange */}
          <NavLink to="/skill-exchange" className="pulse-card">
            <div className="pulse-card-header">
              <div className="pulse-icon-box bg-amber">
                <Lightbulb size={22} />
              </div>
              <span className="pulse-tag">Peer Network</span>
            </div>
            <div className="pulse-card-body">
              <h3 className="pulse-count">{skillPosts.length}</h3>
              <p className="pulse-label">Student Mentors Ready</p>
            </div>
            <div className="pulse-card-footer">
              <span>Explore skill exchange</span>
              <ArrowRight size={14} />
            </div>
          </NavLink>

          {/* Card 3: Buy & Sell */}
          <NavLink to="/buy-and-sell" className="pulse-card">
            <div className="pulse-card-header">
              <div className="pulse-icon-box bg-blue">
                <BookOpen size={22} />
              </div>
              <span className="pulse-tag">Marketplace</span>
            </div>
            <div className="pulse-card-body">
              <h3 className="pulse-count">{marketItems.length}</h3>
              <p className="pulse-label">Campus Listings Active</p>
            </div>
            <div className="pulse-card-footer">
              <span>Browse current listings</span>
              <ArrowRight size={14} />
            </div>
          </NavLink>

          {/* Card 4: Lost & Found */}
          <NavLink to="/lost-and-found" className="pulse-card">
            <div className="pulse-card-header">
              <div className="pulse-icon-box bg-emerald">
                <Search size={22} />
              </div>
              <span className="pulse-tag">Lost &amp; Found</span>
            </div>
            <div className="pulse-card-body">
              <h3 className="pulse-count">{lostItems.length}</h3>
              <p className="pulse-label">Items Reported Recently</p>
            </div>
            <div className="pulse-card-footer">
              <span>Track campus items</span>
              <ArrowRight size={14} />
            </div>
          </NavLink>
        </div>
      </section>

      {/* 3. MAIN DASHBOARD CONTENT (2-COLUMN LAYOUT) */}
      <div className="dashboard-main-layout">
        {/* LEFT COLUMN: Academic rhythm & Major Activities */}
        <div className="dashboard-left-col">
          {/* FEATURED CAMPUS EVENTS CAROUSEL */}
          <section className="dashboard-section-card">
            <div className="section-card-header">
              <div>
                <h2 className="section-card-title">
                  <Compass size={20} className="section-title-icon" />
                  Featured Campus Events &amp; Competitions
                </h2>
                <p className="section-card-subtitle">
                  Join hackathons, tournaments, and creative fests happening this month
                </p>
              </div>
              <div className="section-header-actions">
                <div className="carousel-nav-arrows">
                  <button
                    type="button"
                    className="carousel-btn"
                    onClick={() => setEventSlide((p) => Math.max(0, p - 1))}
                    disabled={eventSlide === 0}
                    aria-label="Previous events"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <span className="carousel-page-indicator">
                    {eventSlide + 1} / {maxEventPages}
                  </span>
                  <button
                    type="button"
                    className="carousel-btn"
                    onClick={() =>
                      setEventSlide((p) => Math.min(maxEventPages - 1, p + 1))
                    }
                    disabled={eventSlide === maxEventPages - 1}
                    aria-label="Next events"
                  >
                    <ChevronRight size={18} />
                  </button>
                </div>
                <NavLink to="/registrations" className="view-all-link">
                  View All Events
                  <ArrowRight size={14} />
                </NavLink>
              </div>
            </div>

            {isLoadingData ? (
              <SkeletonGrid count={2} className="featured-events-grid" itemClassName="campus-event-card" />
            ) : displayedEvents.length === 0 ? (
                <p className="reg-empty">No events have been added yet.</p>
            ) : (
              <div className="featured-events-grid">
                {displayedEvents.map((event) => {
                const isRegistered = Boolean(registrations[event.id]);
                const pctFilled = Math.min(
                  100,
                  Math.round(
                    (event.registeredParticipants / event.maxParticipants) * 100,
                  ),
                );

                return (
                  <div key={event.id} className="campus-event-card">
                    <div className="event-card-media">
                      <ImageWithFallback
                        src={event.image}
                        alt={event.title}
                        loading="lazy"
                        fallbackType="event"
                      />
                      <span className={`event-category-badge cat-${event.category.toLowerCase()}`}>
                        {event.category}
                      </span>
                      {isRegistered && (
                        <span className="registered-badge-overlay">
                          <CheckCircle2 size={14} /> Registered
                        </span>
                      )}
                    </div>
                    <div className="event-card-info">
                      <h3 className="event-card-title">{event.title}</h3>
                      <p className="event-card-desc">{event.description}</p>
                      
                      <div className="event-meta-list">
                        <div className="event-meta-item">
                          <CalendarDays size={14} />
                          <span>{formatCardDate(event.date)} • {event.time}</span>
                        </div>
                        <div className="event-meta-item">
                          <MapPin size={14} />
                          <span>{event.location}</span>
                        </div>
                        <div className="event-meta-item">
                          <Users size={14} />
                          <span>Organized by {event.organizer}</span>
                        </div>
                      </div>

                      {/* Capacity progress */}
                      <div className="event-capacity-container">
                        <div className="capacity-label-row">
                          <span>Seats booked</span>
                          <strong>
                            {event.registeredParticipants} / {event.maxParticipants} ({pctFilled}%)
                          </strong>
                        </div>
                        <div className="capacity-track">
                          <div
                            className="capacity-fill"
                            style={{ width: `${pctFilled}%` }}
                          />
                        </div>
                      </div>

                      <div className="event-card-actions">
                        {isRegistered ? (
                          <NavLink
                            to="/registrations"
                            className="event-btn btn-registered"
                          >
                            <CheckCircle2 size={16} /> View Pass Details
                          </NavLink>
                        ) : (
                          <button
                            type="button"
                            className="event-btn btn-rsvp"
                            onClick={() => setSelectedEventForModal(event)}
                          >
                            <Sparkles size={14} /> Quick RSVP
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
                })}
              </div>
            )}
          </section>

          {/* PEER SKILL EXCHANGE SPOTLIGHT */}
          <section className="dashboard-section-card">
            <div className="section-card-header">
              <div>
                <h2 className="section-card-title">
                  <Lightbulb size={20} className="section-title-icon" />
                  Peer Skill Exchange Mentors
                </h2>
                <p className="section-card-subtitle">
                  Connect with fellow campus students to learn tech, design, and skills
                </p>
              </div>
              <NavLink to="/skill-exchange" className="view-all-link">
                View All Mentors
                <ArrowRight size={14} />
              </NavLink>
            </div>

            {isLoadingData ? (
              <SkeletonGrid count={3} className="mentors-preview-grid" itemClassName="mentor-compact-card" />
            ) : topMentors.length === 0 ? (
                <p className="reg-empty">No skill exchange posts yet.</p>
            ) : (
              <div className="mentors-preview-grid">
                {topMentors.map((mentor) => (
                <div key={mentor.id} className="mentor-compact-card">
                  <div className="mentor-avatar-box">
                    <ImageWithFallback
                      src={mentor.imageUrl}
                      alt={mentor.person_name}
                      fallbackType="skill"
                    />
                  </div>
                  <div className="mentor-content">
                    <h4 className="mentor-name">{mentor.person_name}</h4>
                    <p className="mentor-desc">{mentor.description}</p>
                    <div className="mentor-skills-list">
                      {mentor.skills.map((skill, idx) => (
                        <span key={idx} className="mentor-skill-pill">
                          {skill}
                        </span>
                      ))}
                    </div>
                    <button
                      type="button"
                      className="mentor-connect-btn"
                      onClick={() => setSelectedPersonForModal(mentor)}
                    >
                      <Users size={14} /> Connect
                    </button>
                  </div>
                </div>
              ))}
            </div>
            )}
          </section>

          {/* RECENT CAMPUS MARKETPLACE FINDS */}
          <section className="dashboard-section-card">
            <div className="section-card-header">
              <div>
                <h2 className="section-card-title">
                  <BookOpen size={20} className="section-title-icon" />
                  Campus Marketplace Deals
                </h2>
                <p className="section-card-subtitle">
                  Pre-loved textbooks, electronics, and dorm essentials from students
                </p>
              </div>
              <NavLink to="/buy-and-sell" className="view-all-link">
                Explore Market
                <ArrowRight size={14} />
              </NavLink>
            </div>

            {isLoadingData ? (
              <SkeletonGrid count={3} className="market-preview-grid" itemClassName="market-compact-card" />
            ) : recentMarketItems.length === 0 ? (
                <p className="reg-empty">No marketplace listings yet.</p>
            ) : (
              <div className="market-preview-grid">
                {recentMarketItems.map((item) => (
                <div key={item.id} className="market-compact-card">
                  <div className="market-img-wrap">
                    <ImageWithFallback
                      src={item.image}
                      alt={item.title}
                      loading="lazy"
                      fallbackType="marketplace"
                    />
                    <span className="market-cat-pill">{item.category}</span>
                  </div>
                  <div className="market-details">
                    <div className="market-price-row">
                      <span className="market-price">₹{item.price}</span>
                      <span className="market-cond-tag">{item.condition}</span>
                    </div>
                    <h4 className="market-title">{item.title}</h4>
                    <p className="market-seller">Seller: {item.seller}</p>
                    <NavLink to="/buy-and-sell" className="market-action-link">
                      View in Market <ArrowRight size={12} />
                    </NavLink>
                  </div>
                </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* RIGHT COLUMN: Campus Life, Lost & Found, and Live Utilities */}
        <aside className="dashboard-right-col" aria-label="Campus live feeds">
          {/* LOST & FOUND RADAR */}
          <div className="side-widget-card">
            <div className="side-widget-header">
              <div className="widget-header-left">
                <Search size={18} className="widget-icon" />
                <h3 className="widget-title">Lost &amp; Found Radar</h3>
              </div>
              <NavLink to="/lost-and-found" className="widget-link">
                View All
              </NavLink>
            </div>
            <p className="widget-subtitle">
              Recent items reported across campus buildings
            </p>

            {isLoadingData ? (
              <SkeletonRows count={3} className="laf-mini-list" />
            ) : recentLostItems.length === 0 ? (
                <p className="reg-empty">No lost-and-found reports yet.</p>
            ) : (
              <div className="laf-mini-list">
                {recentLostItems.map((item) => (
                <div key={item.id} className="laf-mini-item">
                  <div className="laf-mini-thumb">
                    <ImageWithFallback
                      src={item.image}
                      alt={item.item}
                      loading="lazy"
                      fallbackType="lost-found"
                    />
                  </div>
                  <div className="laf-mini-info">
                    <div className="laf-status-row">
                      <span className={`laf-status-badge ${item.status.toLowerCase()}`}>
                        {item.status.toUpperCase()}
                      </span>
                      <span className="laf-category-text">{item.category}</span>
                    </div>
                    <h5 className="laf-item-name">{item.item}</h5>
                    <div className="laf-item-meta">
                      <span><MapPin size={11} /> {item.location}</span>
                      <span><CalendarDays size={11} /> {formatCardDate(item.date)}</span>
                    </div>
                  </div>
                </div>
                ))}
              </div>
            )}

            <NavLink to="/lost-and-found" className="widget-cta-btn">
              <Plus size={14} />
              <span>Report Lost or Found Item</span>
            </NavLink>
          </div>

        </aside>
      </div>

      {/* EVENT REGISTRATION MODAL */}
      {selectedEventForModal && (
        <EventRegistrationModal
          event={selectedEventForModal}
          isOpen={Boolean(selectedEventForModal)}
          onClose={() => setSelectedEventForModal(null)}
          onRegister={handleRegisterEvent}
          defaultName={currentUser.name || ""}
          defaultEmail={currentUser.email || ""}
        />
      )}

      {/* SKILL EXCHANGE CONNECT MODAL */}
      {selectedPersonForModal && (
        <SkillExchangeModal
          person={selectedPersonForModal}
          isOpen={Boolean(selectedPersonForModal)}
          onClose={() => setSelectedPersonForModal(null)}
        />
      )}
    </div>
  );
}

export default Home;
