import { useEffect, useState } from "react";
import { Moon, BellRing, Sun } from "lucide-react";
import { api } from "../services/api";

export function Navbar({
  mode,
  onNavigate,
  theme = "light",
  onToggleTheme,
  mobileMenuOpen = false,
  onToggleMobileMenu,
  hideNotifications = false,
}) {
  const [notifications, setNotifications] = useState([]);
  const [notificationError, setNotificationError] = useState("");
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [userEmail] = useState(() => {
    const savedUser = JSON.parse(localStorage.getItem("campus-hub-user") || "{}");
    return typeof savedUser.email === "string" ? savedUser.email : "";
  });

  useEffect(() => {
    if (hideNotifications || !userEmail) return undefined;
    let isMounted = true;

    const loadNotifications = async () => {
      try {
        const rows = await api.getSkillNotifications();
        if (isMounted) {
          setNotifications(rows);
          setNotificationError("");
        }
      } catch (error) {
        if (isMounted) setNotificationError(error.message);
      }
    };

    loadNotifications();
    const intervalId = window.setInterval(loadNotifications, 10000);
    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, [hideNotifications, userEmail]);

  return (
    <header id="navbar" className="navbar">
      <nav className="nav-container" aria-label="Main navigation">
        <button
          type="button"
          className={mobileMenuOpen ? "nav-mobile-toggle is-open" : "nav-mobile-toggle"}
          onClick={onToggleMobileMenu}
          aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={mobileMenuOpen}
        >
          <span />
          <span />
          <span />
        </button>

        <div className="nav-actions">
          <div>
            <input type="checkbox" className="checkbox" id="checkbox" checked={theme === "dark"} onChange={onToggleTheme} />
            <label htmlFor="checkbox" className="checkbox-label" style={{backgroundColor: theme==="dark" ?"#fcf1f1" : "#111"}}>
            <Moon className="moon" size={20}/>
            <Sun className="sun" size={20}/>
            <span className="ball" style={{backgroundColor: theme==="dark" ?"#111" : "#f8f6f6"}}></span>
            </label>
          </div>

          {!hideNotifications && (
            <button
              type="button"
              className="nav-icon-btn notification"
              aria-label={`Notifications${notifications.length ? `, ${notifications.length} skill exchange requests` : ""}`}
              aria-expanded={notificationsOpen}
              onClick={() => setNotificationsOpen((open) => !open)}
            >
              <BellRing size={20} />
              {notifications.length > 0 && (
                <span className="notification-count">
                  {notifications.length > 99 ? "99+" : notifications.length}
                </span>
              )}
            </button>
          )}

          {onNavigate && (
            <>
              <button
                type="button"
                className={mode === "login" ? "nav-link is-active" : "nav-link"}
                onClick={() => onNavigate("login")}
              >
                Login
              </button>
              <button
                type="button"
                className={mode === "signup" ? "nav-link nav-signup is-active" : "nav-link nav-signup"}
                onClick={() => onNavigate("signup")}
              >
                Sign up
              </button>
            </>
          )}
        </div>
      </nav>
      {!hideNotifications && notificationsOpen && (
        <section
          className="notification-panel"
          aria-label="Skill exchange notifications"
          aria-live="polite"
        >
          <div className="notification-panel-heading">
            <h2>Skill exchange requests</h2>
            <span>{notifications.length}</span>
          </div>
          {notificationError ? (
            <p className="notification-panel-message notification-panel-error" role="alert">
              Unable to load notifications: {notificationError}
            </p>
          ) : notifications.length === 0 ? (
            <p className="notification-panel-message">No collaboration requests yet.</p>
          ) : (
            <ul className="notification-list">
              {notifications.map((notification) => (
                <li className="notification-item" key={notification.id}>
                  <p>
                    <strong>{notification.requesterName}</strong> wants to connect
                    about {notification.postSkills.join(", ")}.
                  </p>
                  {notification.requesterEmail ? (
                    <a href={`mailto:${notification.requesterEmail}`}>
                      {notification.requesterEmail}
                    </a>
                  ) : (
                    <span>Email address is unavailable.</span>
                  )}
                  {notification.requesterPhone ? (
                    <a href={`tel:${notification.requesterPhone}`}>
                      {notification.requesterPhone}
                    </a>
                  ) : (
                    <span>No phone number is listed.</span>
                  )}
                  <time dateTime={notification.createdAt}>
                    {new Date(notification.createdAt).toLocaleString()}
                  </time>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}
    </header>
  );
}

export default Navbar;
