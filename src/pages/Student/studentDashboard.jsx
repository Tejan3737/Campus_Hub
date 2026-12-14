import { useEffect, useState, useMemo } from "react";
import { NavLink } from "react-router-dom";
import {
  CalendarDays,
  Clock,
  MapPin,
  Search,
  BookOpen,
  Lightbulb,
  GraduationCap,
  Users,
  Compass,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Coffee,
  Bus,
  Library,
  PhoneCall,
  Plus,
  Star,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Wifi,
  BookmarkCheck,
  ShieldAlert,
} from "lucide-react";
import { EVENTS } from "../../data/events";
import { BuyandSell } from "../../data/buyAndSell";
import { LostandFound } from "../../data/lostandfound";
import { SkillExchangeData } from "../../data/SkillExchange";
import { DEFAULT_USER } from "../../data/users";
import { EventRegistrationModal, SkillExchangeModal } from "../../components/modal";
import { api } from "../../services/api";

const REG_STORAGE_KEY = "campus-hub-registrations";

function loadRegistrations() {
  try {
    const raw = localStorage.getItem(REG_STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return {};
}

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
  const [events, setEvents] = useState(EVENTS);
  const [marketItems, setMarketItems] = useState(BuyandSell);
  const [lostItems, setLostItems] = useState(LostandFound);
  const [skillPosts, setSkillPosts] = useState(SkillExchangeData);
  const [registrations, setRegistrations] = useState(loadRegistrations);
  const [activeScheduleTab, setActiveScheduleTab] = useState("today");
  const [eventSlide, setEventSlide] = useState(0);
  const [selectedEventForModal, setSelectedEventForModal] = useState(null);
  const [selectedPersonForModal, setSelectedPersonForModal] = useState(null);

  useEffect(() => {
    const savedUser = JSON.parse(localStorage.getItem("campus-hub-user") || "{}");
    const email = savedUser.email || DEFAULT_USER.email;
    api.getEvents().then(setEvents).catch(() => {});
    api.getMarketplaceItems().then(setMarketItems).catch(() => {});
    api.getLostFoundReports().then(setLostItems).catch(() => {});
    api.getSkillPosts().then(setSkillPosts).catch(() => {});
    api
      .getRegistrations(email)
      .then((rows) => {
        const mapped = {};
        for (const row of rows) {
          mapped[row.eventId] = row;
        }
        setRegistrations(mapped);
        localStorage.setItem(REG_STORAGE_KEY, JSON.stringify(mapped));
      })
      .catch(() => {});
  }, []);

  // Sync registrations from localStorage
  useEffect(() => {
    const handleStorageChange = () => {
      setRegistrations(loadRegistrations());
    };
    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  const handleRegisterEvent = async (eventId, details) => {
    try {
      await api.registerForEvent(eventId, details);
      const updatedEvents = await api.getEvents();
      setEvents(updatedEvents);
    } catch {
      // Fallback cleanly if backend is offline
    }
    const updated = {
      ...registrations,
      [eventId]: {
        ...details,
        registeredAt: new Date().toISOString(),
      },
    };
    setRegistrations(updated);
    try {
      localStorage.setItem(REG_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const registeredCount = Object.keys(registrations).length;
  const eventsPerPage = 2;
  const maxEventPages = Math.max(1, Math.ceil(events.length / eventsPerPage));
  const displayedEvents = events.slice(
    eventSlide * eventsPerPage,
    eventSlide * eventsPerPage + eventsPerPage,
  );

  // Student schedule items
  const scheduleData = {
    today: [
      {
        id: 1,
        time: "09:30 AM - 10:45 AM",
        course: "Computer Networks & Protocols",
        code: "CS-302",
        room: "Lecture Theater 204",
        instructor: "Dr. K. Sharma",
        status: "completed",
        type: "Lecture",
      },
      {
        id: 2,
        time: "11:15 AM - 01:00 PM",
        course: "Design & Analysis of Algorithms Lab",
        code: "CS-304L",
        room: "Lab Block 2 • Room 208",
        instructor: "Prof. Priya Verma",
        status: "in-progress",
        type: "Practical Lab",
      },
      {
        id: 3,
        time: "02:00 PM - 03:15 PM",
        course: "Operating Systems Architecture",
        code: "CS-301",
        room: "Block C • Hall 101",
        instructor: "Dr. Arvind Mehta",
        status: "upcoming",
        type: "Lecture",
      },
      {
        id: 4,
        time: "04:30 PM - 06:00 PM",
        course: "Developer Student Club: Hackathon Sprint",
        code: "CLUB-ACT",
        room: "Student Activity Center Room 3",
        instructor: "Coding Club Leads",
        status: "upcoming",
        type: "Club Activity",
      },
    ],
    tomorrow: [
      {
        id: 5,
        time: "10:00 AM - 11:15 AM",
        course: "Database Management Systems",
        code: "CS-305",
        room: "Lecture Theater 101",
        instructor: "Prof. S. Nambiar",
        status: "upcoming",
        type: "Lecture",
      },
      {
        id: 6,
        time: "11:30 AM - 01:00 PM",
        course: "Software Engineering & Agile Methods",
        code: "CS-308",
        room: "Room 402, Block B",
        instructor: "Dr. R. Sengupta",
        status: "upcoming",
        type: "Tutorial",
      },
      {
        id: 7,
        time: "03:00 PM - 04:30 PM",
        course: "Campus Placement Prep & Resume Clinic",
        code: "CDC-101",
        room: "Main Auditorium",
        instructor: "Career Development Cell",
        status: "upcoming",
        type: "Workshop",
      },
    ],
    exams: [
      {
        id: 8,
        time: "Nov 02 • 10:00 AM - 01:00 PM",
        course: "Mid-Term: Computer Networks",
        code: "CS-302",
        room: "Exam Hall A",
        instructor: "Dept. of CS",
        status: "upcoming",
        type: "Mid-Term",
      },
      {
        id: 9,
        time: "Nov 05 • 10:00 AM - 01:00 PM",
        course: "Mid-Term: Design & Analysis of Algorithms",
        code: "CS-304",
        room: "Exam Hall C",
        instructor: "Dept. of CS",
        status: "upcoming",
        type: "Mid-Term",
      },
    ],
  };

  const recentMarketItems = useMemo(() => marketItems.slice(0, 3), [marketItems]);
  const recentLostItems = useMemo(() => lostItems.slice(0, 4), [lostItems]);
  const topMentors = useMemo(() => skillPosts.slice(0, 3), [skillPosts]);

  return (
    <div className="campus-dashboard">
      {/* 1. STUDENT HERO BANNER */}
      <section className="student-hero-banner" aria-label="Student overview">
        <div className="hero-content">
          <div className="hero-top-row">
            <div className="hero-greeting-box">
              <h1 className="hero-title">
                {getGreeting()}, {DEFAULT_USER.name}
              </h1>
              <p className="hero-subtitle">
                <span>{DEFAULT_USER.subtitle}</span> • Roll #22BCS1084 • Section B
              </p>
            </div>
            <div className="hero-date-chip">
              <CalendarDays size={16} />
              <span>{formatScheduleDate()}</span>
            </div>
          </div>

          <div className="hero-stats-row">
            <div className="stat-pill">
              <Wifi size={16} className="stat-pill-icon" />
              <div>
                <span className="stat-pill-label">Campus Wi-Fi</span>
                <span className="stat-pill-val stat-online">High-Speed 5G</span>
              </div>
            </div>
            <div className="stat-pill">
              <GraduationCap size={16} className="stat-pill-icon" />
              <div>
                <span className="stat-pill-label">CGPA</span>
                <span className="stat-pill-val">8.74 / 10.0</span>
              </div>
            </div>
            <div className="stat-pill">
              <TrendingUp size={16} className="stat-pill-icon" />
              <div>
                <span className="stat-pill-label">Attendance</span>
                <span className="stat-pill-val">91.2%</span>
              </div>
            </div>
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
              <span>Browse deals from ₹250</span>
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
                      <img src={event.image} alt={event.title} loading="lazy" />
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
          </section>

          {/* ACADEMIC & CLUB SCHEDULE TIMELINE */}
          <section className="dashboard-section-card">
            <div className="section-card-header">
              <div>
                <h2 className="section-card-title">
                  <Clock size={20} className="section-title-icon" />
                  Campus Schedule &amp; Academic Rhythm
                </h2>
                <p className="section-card-subtitle">
                  Lectures, laboratory sessions, and club meetings
                </p>
              </div>
              <div className="schedule-tab-pills">
                <button
                  type="button"
                  className={`schedule-tab-btn ${activeScheduleTab === "today" ? "is-active" : ""}`}
                  onClick={() => setActiveScheduleTab("today")}
                >
                  Today
                </button>
                <button
                  type="button"
                  className={`schedule-tab-btn ${activeScheduleTab === "tomorrow" ? "is-active" : ""}`}
                  onClick={() => setActiveScheduleTab("tomorrow")}
                >
                  Tomorrow
                </button>
                <button
                  type="button"
                  className={`schedule-tab-btn ${activeScheduleTab === "exams" ? "is-active" : ""}`}
                  onClick={() => setActiveScheduleTab("exams")}
                >
                  Exams
                </button>
              </div>
            </div>

            <div className="schedule-timeline">
              {scheduleData[activeScheduleTab].map((item) => (
                <div key={item.id} className={`schedule-item status-${item.status}`}>
                  <div className="schedule-time-col">
                    <span className="schedule-time-text">{item.time}</span>
                    <span className={`schedule-status-badge badge-${item.status}`}>
                      {item.status === "completed" && "Attended"}
                      {item.status === "in-progress" && "Happening Now"}
                      {item.status === "upcoming" && "Up Next"}
                    </span>
                  </div>

                  <div className="schedule-marker">
                    <div className="marker-dot" />
                    <div className="marker-line" />
                  </div>

                  <div className="schedule-details-col">
                    <div className="schedule-details-head">
                      <span className="course-code-pill">{item.code}</span>
                      <span className="course-type-tag">{item.type}</span>
                    </div>
                    <h4 className="schedule-course-title">{item.course}</h4>
                    <div className="schedule-subinfo">
                      <span className="subinfo-item">
                        <MapPin size={13} /> {item.room}
                      </span>
                      <span className="subinfo-item">
                        <Users size={13} /> {item.instructor}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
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

            <div className="mentors-preview-grid">
              {topMentors.map((mentor) => (
                <div key={mentor.id} className="mentor-compact-card">
                  <div className="mentor-avatar-box">
                    <img src={mentor.imageUrl} alt={mentor.person_name} />
                    <div className="mentor-rating-tag">
                      <Star size={12} className="star-filled" />
                      <span>{mentor.level_rating}</span>
                    </div>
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

            <div className="market-preview-grid">
              {recentMarketItems.map((item) => (
                <div key={item.id} className="market-compact-card">
                  <div className="market-img-wrap">
                    <img src={item.image} alt={item.title} loading="lazy" />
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

            <div className="laf-mini-list">
              {recentLostItems.map((item) => (
                <div key={item.id} className="laf-mini-item">
                  <div className="laf-mini-thumb">
                    <img src={item.image} alt={item.item} loading="lazy" />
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

            <NavLink to="/lost-and-found" className="widget-cta-btn">
              <Plus size={14} />
              <span>Report Lost or Found Item</span>
            </NavLink>
          </div>

          {/* CENTRAL LIBRARY LIVE SEAT TRACKER */}
          <div className="side-widget-card library-widget">
            <div className="side-widget-header">
              <div className="widget-header-left">
                <Library size={18} className="widget-icon" />
                <h3 className="widget-title">Central Library Tracker</h3>
              </div>
              <span className="live-pulse-dot" title="Live updates active">
                Live
              </span>
            </div>
            
            <div className="library-meter-box">
              <div className="library-meter-stat">
                <span className="meter-large">142</span>
                <span className="meter-label">Seats Available / 500</span>
              </div>
              <div className="meter-track">
                <div className="meter-fill" style={{ width: "71.6%" }} />
              </div>
              <div className="meter-meta">
                <span>Occupancy: 72%</span>
                <span className="status-open">Open until 11:00 PM</span>
              </div>
            </div>

            <div className="library-quick-zones">
              <div className="zone-pill">
                <span className="zone-name">2nd Fl Silent Zone</span>
                <span className="zone-status status-available">38 seats free</span>
              </div>
              <div className="zone-pill">
                <span className="zone-name">3rd Fl Discussion Cubes</span>
                <span className="zone-status status-busy">Limited (3 left)</span>
              </div>
              <div className="zone-pill">
                <span className="zone-name">Ground Fl Digital Lab</span>
                <span className="zone-status status-available">24 PCs active</span>
              </div>
            </div>
          </div>

          {/* CAMPUS TRANSIT & SHUTTLE BUS */}
          <div className="side-widget-card">
            <div className="side-widget-header">
              <div className="widget-header-left">
                <Bus size={18} className="widget-icon" />
                <h3 className="widget-title">Campus Shuttle Tracker</h3>
              </div>
              <span className="shuttle-badge">Active</span>
            </div>

            <div className="transit-list">
              <div className="transit-item">
                <div className="transit-route">
                  <strong>Route 1: North Ring</strong>
                  <span>Main Gate ⇄ Hostels 1-5</span>
                </div>
                <div className="transit-eta">
                  <span className="eta-badge eta-soon">in 4 mins</span>
                  <span className="eta-sub">At Admin Circle</span>
                </div>
              </div>

              <div className="transit-item">
                <div className="transit-route">
                  <strong>Route 2: Sports &amp; Labs</strong>
                  <span>Academic Blocks ⇄ Sports Stadium</span>
                </div>
                <div className="transit-eta">
                  <span className="eta-badge">in 12 mins</span>
                  <span className="eta-sub">At Block C</span>
                </div>
              </div>
            </div>
          </div>

          {/* CAMPUS CAFETERIA & DINING */}
          <div className="side-widget-card">
            <div className="side-widget-header">
              <div className="widget-header-left">
                <Coffee size={18} className="widget-icon" />
                <h3 className="widget-title">Student Cafeteria</h3>
              </div>
              <span className="cafe-hours">Open till 10:30 PM</span>
            </div>

            <div className="cafe-special-box">
              <span className="cafe-chef-badge">Chef's Special Today</span>
              <h5 className="cafe-dish-name">South Indian Dosa Platter &amp; Cold Brew</h5>
              <p className="cafe-dish-price">Student Price: ₹90 • Central Food Court</p>
            </div>
          </div>

          {/* EMERGENCY & CAMPUS HELPDESK */}
          <div className="side-widget-card emergency-widget">
            <div className="side-widget-header">
              <div className="widget-header-left">
                <PhoneCall size={18} className="widget-icon text-danger" />
                <h3 className="widget-title">Campus Helplines</h3>
              </div>
              <ShieldAlert size={16} className="text-danger" />
            </div>

            <div className="helpline-list">
              <div className="helpline-item">
                <div>
                  <strong>Campus Security Dispatch</strong>
                  <span>Main Gate 24x7 Control</span>
                </div>
                <a href="tel:0112345678" className="helpline-phone-btn">
                  <PhoneCall size={12} /> Call
                </a>
              </div>
              <div className="helpline-item">
                <div>
                  <strong>Health &amp; Medical Clinic</strong>
                  <span>Doctor on Duty (Hostel 3)</span>
                </div>
                <a href="tel:0112345679" className="helpline-phone-btn">
                  <PhoneCall size={12} /> Call
                </a>
              </div>
              <div className="helpline-item">
                <div>
                  <strong>IT Helpdesk &amp; Wi-Fi</strong>
                  <span>Computer Center Support</span>
                </div>
                <a href="tel:0112345680" className="helpline-phone-btn">
                  <PhoneCall size={12} /> Call
                </a>
              </div>
            </div>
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
          defaultName={DEFAULT_USER.name}
          defaultEmail={DEFAULT_USER.email}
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
