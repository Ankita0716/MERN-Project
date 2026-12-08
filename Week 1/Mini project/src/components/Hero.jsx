/**
 * Hero Component
 * Editorial introduction paired with a highlighted featured story from posts.json.
 */
function Hero({ featuredPost, onReadPost, totalCount }) {
  return (
    <section id="home" className="hero-section">
      <div className="container hero-grid">
        <div className="hero-editorial">
          <span className="hero-kicker">
            Independent Digital Publication &bull; {totalCount} Curated Stories
          </span>
          <h1 className="hero-heading">Stories, Ideas &amp; Perspectives.</h1>
          <p className="hero-subtitle">
            Discover interesting stories, explore new ideas and stay inspired through articles
            worth reading.
          </p>
          <div className="hero-actions">
            <a href="#articles" className="btn-editorial btn-editorial--solid">
              Explore Articles
            </a>
            <a href="#about" className="btn-editorial btn-editorial--ghost">
              About This Edition
            </a>
          </div>
        </div>

        {featuredPost && (
          <aside className="featured-card" aria-label="Featured article">
            <div className="featured-top">
              <span className="featured-pill">Featured Pick</span>
              <span className="featured-meta">
                {featuredPost.category} &bull; {featuredPost.readTime}
              </span>
            </div>

            <h2 className="featured-title">{featuredPost.title}</h2>
            <p className="featured-excerpt">{featuredPost.excerpt}</p>

            <div className="featured-footer">
              <span className="featured-author">
                By {featuredPost.author} &middot; {featuredPost.date}
              </span>
              <button
                type="button"
                className="read-more-btn"
                onClick={() => onReadPost(featuredPost)}
              >
                Read Story &rarr;
              </button>
            </div>
          </aside>
        )}
      </div>
    </section>
  );
}

export default Hero;
