/**
 * Card Component
 * Reusable dashboard card displaying category, title, and description from props.
 */
function Card({ title, description, category, indexNumber }) {
  return (
    <article className="dash-card">
      <div className="dash-card-top">
        <span className="dash-card-badge">{category}</span>
        {indexNumber && <span className="dash-card-num">#{indexNumber}</span>}
      </div>
      <h3 className="dash-card-title">{title}</h3>
      <p className="dash-card-desc">{description}</p>
      <div className="dash-card-footer">
        <span>Rendered via Props</span>
      </div>
    </article>
  );
}

export default Card;
