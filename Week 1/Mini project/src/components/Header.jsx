import { useState } from "react";

/**
 * Header Component
 * Editorial masthead with brand mark, responsive navigation links,
 * and an inline search bar synchronized with the main search state.
 */
function Header({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onClearSearch,
  onSelectAllArticles,
}) {
  const [menuOpen, setMenuOpen] = useState(false);

  const handleNavClick = () => {
    setMenuOpen(false);
  };

  return (
    <header className="blog-header">
      <div className="container header-bar">
        <a href="#home" className="masthead-logo" onClick={handleNavClick}>
          <span className="masthead-dot" aria-hidden="true" />
          <span>The Daily Edit</span>
        </a>

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="blogNav"
          aria-label="Toggle navigation menu"
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span>{menuOpen ? "Close" : "Menu"}</span>
        </button>

        <div id="blogNav" className={`header-nav-group ${menuOpen ? "is-open" : ""}`}>
          <nav aria-label="Main navigation">
            <ul className="nav-links">
              <li>
                <a href="#home" className="nav-link" onClick={handleNavClick}>
                  Home
                </a>
              </li>
              <li>
                <a
                  href="#articles"
                  className="nav-link"
                  onClick={() => {
                    onSelectAllArticles();
                    handleNavClick();
                  }}
                >
                  All Articles
                </a>
              </li>
              <li>
                <a href="#categories" className="nav-link" onClick={handleNavClick}>
                  Categories
                </a>
              </li>
              <li>
                <a href="#about" className="nav-link" onClick={handleNavClick}>
                  About
                </a>
              </li>
            </ul>
          </nav>

          <div className="header-search">
            <label htmlFor="header-search-input" className="sr-only">
              Search articles
            </label>
            <svg
              className="search-icon"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.3-4.3" />
            </svg>
            <input
              id="header-search-input"
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  e.preventDefault();
                  onSearchSubmit?.();
                  setMenuOpen(false);
                }
              }}
              placeholder="Quick search..."
              aria-label="Quick search articles"
            />
            {searchQuery && (
              <button
                type="button"
                className="header-search-clear"
                onClick={onClearSearch}
                aria-label="Clear search"
              >
                &times;
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

export default Header;
