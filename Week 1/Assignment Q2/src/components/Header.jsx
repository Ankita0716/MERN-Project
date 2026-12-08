/**
 * Header Component
 * Accepts application title, badge subtitle, and navigation links via props.
 */
function Header({ brandName = "React Learning Hub", subtitle = "", navLinks = [] }) {
  return (
    <header className="dash-header">
      <div className="container dash-header-inner">
        <a href="#home" className="dash-brand">
          <span className="dash-logo-mark" aria-hidden="true">
            Q2
          </span>
          <span className="dash-brand-text">
            <span className="dash-brand-name">{brandName}</span>
            {subtitle && <span className="dash-brand-sub">{subtitle}</span>}
          </span>
        </a>

        <nav className="dash-nav" aria-label="Dashboard navigation">
          <ul className="dash-nav-list">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a href={link.href} className="dash-nav-link">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}

export default Header;
