import { Link } from "react-router-dom";

export function NotFound() {
  return (
    <section className="not-found" aria-labelledby="not-found-title">
      <p className="eyebrow">404 error</p>
      <h1 id="not-found-title">This campus page can’t be found.</h1>
      <p>The link may be outdated, or the page may have moved.</p>
      <Link to="/dashboard" className="not-found-link">Return to dashboard</Link>
    </section>
  );
}
