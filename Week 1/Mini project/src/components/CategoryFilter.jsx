/**
 * CategoryFilter Component
 * Renders interactive category filter pills with dynamic article counts.
 */
function CategoryFilter({
  categories,
  selectedCategory,
  onSelectCategory,
  categoryCounts,
}) {
  return (
    <div id="categories" className="category-filter" role="tablist" aria-label="Filter articles by category">
      {categories.map((category) => {
        const isActive = selectedCategory === category;
        const count = categoryCounts[category] ?? 0;

        return (
          <button
            key={category}
            type="button"
            role="tab"
            aria-selected={isActive}
            className={`category-btn ${isActive ? "is-active" : ""}`}
            onClick={() => onSelectCategory(category)}
          >
            <span>{category}</span>
            <span className="category-count">{count}</span>
          </button>
        );
      })}
    </div>
  );
}

export default CategoryFilter;
