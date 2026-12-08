/**
 * SearchBar Component
 * Controlled search field filtering posts by title, author, and excerpt.
 */
function SearchBar({ searchQuery, onSearchChange, onClearSearch }) {
  return (
    <div className="search-bar-wrap">
      <label htmlFor="article-search" className="sr-only">
        Search articles by title, author, or description
      </label>
      <div className="search-input-box">
        <svg
          className="search-icon"
          width="18"
          height="18"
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
          id="article-search"
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search by title, author, or keyword..."
        />
        {searchQuery && (
          <button
            type="button"
            className="clear-search-btn"
            onClick={onClearSearch}
          >
            Clear
          </button>
        )}
      </div>
    </div>
  );
}

export default SearchBar;
