import { useState } from "react";
import { Moon, BellRing, Sun, Search } from "lucide-react";

export function Navbar({
  mode,
  onNavigate,
  theme = "light",
  onToggleTheme,
  mobileMenuOpen = false,
  onToggleMobileMenu,
}) {
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState("");

  const handleSearch = (event) => {
    event.preventDefault();
    const value = query.trim();
    setNotice(value ? `Search for “${value}” is ready to connect to campus results.` : "Enter a search term to find campus content.");
  };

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

        <form
          className="nav-search"
          role="search"
          onSubmit={handleSearch}
        >
          <Search className="nav-search-icon" size={18} aria-hidden="true" />
          <input
            type="search"
            className="nav-search-input"
            placeholder="Search campus..."
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            aria-label="Search"
          />
        </form>

        <div className="nav-actions">
          <div>
            <input type="checkbox" className="checkbox" id="checkbox" checked={theme === "dark"} onChange={onToggleTheme} />
            <label htmlFor="checkbox" className="checkbox-label" style={{backgroundColor: theme==="dark" ?"#fcf1f1" : "#111"}}>
            <Moon className="moon" size={20}/>
            <Sun className="sun" size={20}/>
            <span className="ball" style={{backgroundColor: theme==="dark" ?"#111" : "#f8f6f6"}}></span>
            </label>
          </div>

          <button type="button" className="nav-icon-btn notification" aria-label="Notifications" onClick={() => setNotice("You’re all caught up. No new notifications.")}>
            <BellRing size={20} />
          </button>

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
      {notice && <p className="nav-notice" role="status">{notice}</p>}
    </header>
  );
}

export default Navbar;
