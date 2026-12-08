import BlogCard from "./BlogCard";

/**
 * BlogList Component
 * Renders filtered articles dynamically using map(), plus an empty state when none match.
 */
function BlogList({
  posts,
  totalCount,
  searchQuery,
  selectedCategory,
  onResetFilters,
  onReadMore,
}) {
  return (
    <div className="blog-list-wrapper">
      <div className="results-bar">
        <p className="results-summary" aria-live="polite">
          Showing <strong>{posts.length}</strong> of <strong>{totalCount}</strong> articles
          {selectedCategory !== "All" && (
            <span>
              {" "}
              in <strong>{selectedCategory}</strong>
            </span>
          )}
          {searchQuery.trim() && (
            <span>
              {" "}
              matching &ldquo;<strong>{searchQuery.trim()}</strong>&rdquo;
            </span>
          )}
        </p>
      </div>

      {posts.length === 0 ? (
        <div className="empty-results">
          <h3>No matching articles found</h3>
          <p>
            Try adjusting your search keywords or switching back to another category to discover
            more stories.
          </p>
          <button
            type="button"
            className="btn-editorial btn-editorial--solid"
            onClick={onResetFilters}
          >
            Reset Search &amp; Filters
          </button>
        </div>
      ) : (
        <div className="blog-grid">
          {posts.map((post) => (
            <BlogCard key={post.id} post={post} onReadMore={onReadMore} />
          ))}
        </div>
      )}
    </div>
  );
}

export default BlogList;
