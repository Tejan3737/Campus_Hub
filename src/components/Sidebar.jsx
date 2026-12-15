import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import logo from "../assets/logo.png";
import {
  LayoutDashboard,
  Search,
  CalendarDays,
  Lightbulb,
  BookOpen,
  Megaphone,
  User,
  Settings,
  Users
} from "lucide-react";

function NavIcon({ id }) {
  const icons = {
    home: <LayoutDashboard size={18} fill="currentColor" />,
    "lost-and-found": <Search size={18} />,
    "buy-and-sell": <BookOpen size={18} />,
    registrations: <CalendarDays size={18} />,
    "skill-exchange": <Lightbulb size={18} fill="currentColor" />,
    profile: <User size={18} />,
    settings: <Settings size={18} />,
    members: <Users size={18} />,
    announcements: <Megaphone size={18} />,
    events: <CalendarDays size={18} />,
    students: <User size={18} />,
    clubs: <Users size={18} />,
  };

  return (
    <span className="sidebar-icon" aria-hidden="true">
      {icons[id]}
    </span>
  );
}

function SidebarButton({ item, onSelect }) {
  return (
    <div className="sidebar-button">
      <NavLink
        className={({ isActive }) =>
          isActive ? "sidebar-link is-active" : "sidebar-link"
        }
        to={item.src || "#"}
        end={item.id === "home"}
        onClick={() => onSelect?.(item.id)}
      >
        <NavIcon id={item.id} />
        <span className="sidebar-label">{item.label}</span>
      </NavLink>
    </div>
  );
}

export function Sidebar({ user = "student", active, onSelect, isMobileOpen = false }) {
  const location = useLocation();

  let pages = [];
  if (user === "student") {
    pages = [
      { id: "home", label: "Dashboard", src: "/dashboard" },
      { id: "lost-and-found", label: "Lost and Found", src: "/lost-and-found" },
      { id: "buy-and-sell", label: "Buy and Sell", src: "/buy-and-sell" },
      { id: "registrations", label: "Registrations", src: "/registrations" },
      { id: "skill-exchange", label: "Skill Exchange", src: "/skill-exchange" },
      { id: "profile", label: "Profile", src: "/profile" },
      { id: "settings", label: "Settings", src: "/settings" },
    ];
  } else if (user === "admin") {
    pages = [
      { id: "home", label: "Admin Center", src: "/admin" },
      { id: "students", label: "Students", src: "/admin/students" },
      { id: "clubs", label: "Clubs", src: "/admin/clubs" },
      { id: "events", label: "Events", src: "/admin/events" },
      { id: "lost-and-found", label: "Lost and Found", src: "/admin/lost-and-found" },
      { id: "settings", label: "Settings", src: "/admin/settings" },
    ];
  } else if (user === "club") {
    pages = [
      { id: "home", label: "Club Dashboard", src: "/club" },
      { id: "events", label: "Events", src: "/club/events" },
      { id: "members", label: "Members", src: "/club/members" },
      { id: "profile", label: "Club Profile", src: "/club/profile" },
      { id: "settings", label: "Settings", src: "/club/settings" },
    ];
  }

  const sidebarRef = useRef(null);
  const [indicator, setIndicator] = useState(null);

  function measureActive() {
    const root = sidebarRef.current;
    if (!root) return;
    const activeBtn = root.querySelector(".sidebar-link.is-active");
    if (!activeBtn) {
      setIndicator(null);
      return;
    }
    const rootRect = root.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();
    setIndicator({
      top: btnRect.top - rootRect.top,
      height: btnRect.height,
    });
  }

  useEffect(() => {
    measureActive();
  }, [location.pathname, active]);

  useEffect(() => {
    const id = window.setTimeout(measureActive, 60);
    window.addEventListener("resize", measureActive);
    return () => {
      window.clearTimeout(id);
      window.removeEventListener("resize", measureActive);
    };
  }, []);

  return (
    <aside
      ref={sidebarRef}
      className={[
        "sidebar",
        isMobileOpen ? "mobile-open" : "",
      ].filter(Boolean).join(" ")}
      aria-label="Page navigation"
    >
      {indicator && (
        <span
          className="sidebar-indicator"
          style={{ top: indicator.top, height: indicator.height }}
          aria-hidden="true"
        />
      )}

      <div className="sidebar-top">
        <NavLink to={user === "admin" ? "/admin" : user === "club" ? "/club" : "/dashboard"} className="sidebar-logo" onClick={() => onSelect?.("home")} aria-label="Go home">
          <img src={logo} alt="Campus Hub" className="logo-image" />
        </NavLink>
      </div>

      <nav className="sidebar-nav">
        {pages.map((item) => (
          <SidebarButton
            key={item.id}
            item={item}
            onSelect={onSelect}
          />
        ))}
      </nav>

    </aside>
  );
}
