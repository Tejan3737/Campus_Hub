export function Footer() {
  return (
    <footer className="site-footer">
      <p>© {new Date().getFullYear()} Campus Connect. Built for campus life.</p>
      <div className="footer-links" aria-label="Support contact">
        <a href="tel:+911123456789">+91 11 2345 6789</a>
        <a href="mailto:support@campusconnect.edu">support@campusconnect.edu</a>
      </div>
    </footer>
  );
}
