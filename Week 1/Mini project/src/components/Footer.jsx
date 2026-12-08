/**
 * Footer Component
 * Publication About block, category quick-jump links, and copyright bar.
 */
function Footer({ categories, onSelectCategory }) {
  return (
    <footer id="about" className="blog-footer">
      <div className="container footer-grid">
        <div className="footer-about">
          <p className="footer-brand">The Daily Edit</p>
          <p className="footer-description">
            An editorial React blog platform crafted to showcase dynamic JSON-driven publishing,
            responsive reading layouts, and instant search and category filtering.
          </p>
        </div>

        <div className="footer-nav">
          <p className="footer-heading">Browse Topics</p>
          <ul className="footer-topic-list">
            {categories
              .filter((cat) => cat !== "All")
              .map((category) => (
                <li key={category}>
                  <a
                    href="#articles"
                    onClick={() => onSelectCategory(category)}
                  >
                    {category}
                  </a>
                </li>
              ))}
          </ul>
        </div>
      </div>

      <div className="container footer-bottom">
        <p>&copy; {new Date().getFullYear()} The Daily Edit. All rights reserved.</p>
        <a href="#home" className="footer-top-link">
          Back to top &uarr;
        </a>
      </div>
    </footer>
  );
}

export default Footer;
