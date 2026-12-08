import { useEffect } from "react";

/**
 * ArticleModal Component
 * Lightweight reader overlay displaying full article details when "Read More" is clicked.
 */
function ArticleModal({ post, onClose }) {
  useEffect(() => {
    if (!post) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [post, onClose]);

  if (!post) return null;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-article-title"
      onClick={onClose}
    >
      <article className="article-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <span className="blog-category-tag">{post.category}</span>
          <button
            type="button"
            className="modal-close-btn"
            onClick={onClose}
            aria-label="Close article view"
          >
            &times;
          </button>
        </div>

        <h2 id="modal-article-title" className="modal-title">
          {post.title}
        </h2>

        <p className="modal-meta">
          By <strong>{post.author}</strong> &middot; {post.date} &middot; {post.readTime}
        </p>

        <p className="modal-lead">{post.excerpt}</p>
        <p className="modal-body">{post.content}</p>
      </article>
    </div>
  );
}

export default ArticleModal;
