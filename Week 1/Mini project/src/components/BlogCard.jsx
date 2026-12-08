/**
 * BlogCard Component
 * Displays an individual article summary card with metadata and Read More trigger.
 */
function BlogCard({ post, onReadMore }) {
  return (
    <article className="blog-card">
      <div className="blog-card-top">
        <span className="blog-category-tag">{post.category}</span>
        <span className="blog-read-time">{post.readTime}</span>
      </div>

      <h3 className="blog-card-title">{post.title}</h3>
      <p className="blog-card-excerpt">{post.excerpt}</p>

      <div className="blog-card-footer">
        <div className="blog-author-meta">
          <span className="blog-author">{post.author}</span>
          <time className="blog-date" dateTime={post.date}>
            {post.date}
          </time>
        </div>

        <button
          type="button"
          className="read-more-btn"
          onClick={() => onReadMore(post)}
        >
          Read More &rarr;
        </button>
      </div>
    </article>
  );
}

export default BlogCard;
