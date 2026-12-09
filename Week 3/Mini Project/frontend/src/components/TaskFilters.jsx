const TaskFilters = ({ filters, onChange, onReset, hasActiveFilters }) => {
  return (
    <section className="filter-bar" aria-label="Search and filter tasks">
      <div className="filter-field filter-search">
        <label htmlFor="filter-search">Search</label>
        <input
          id="filter-search"
          type="search"
          placeholder="Search title or description..."
          value={filters.search}
          onChange={(e) => onChange('search', e.target.value)}
        />
      </div>

      <div className="filter-field">
        <label htmlFor="filter-status">Status</label>
        <select
          id="filter-status"
          value={filters.status}
          onChange={(e) => onChange('status', e.target.value)}
        >
          <option value="All">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
      </div>

      <div className="filter-field">
        <label htmlFor="filter-priority">Priority</label>
        <select
          id="filter-priority"
          value={filters.priority}
          onChange={(e) => onChange('priority', e.target.value)}
        >
          <option value="All">All Priorities</option>
          <option value="High">High</option>
          <option value="Medium">Medium</option>
          <option value="Low">Low</option>
        </select>
      </div>

      <div className="filter-field">
        <label htmlFor="filter-due">Due Date</label>
        <input
          id="filter-due"
          type="date"
          value={filters.dueDate}
          onChange={(e) => onChange('dueDate', e.target.value)}
        />
      </div>

      <div className="filter-actions">
        <button
          type="button"
          className="btn btn-outline btn-sm"
          onClick={onReset}
          disabled={!hasActiveFilters}
        >
          Reset Filters
        </button>
      </div>
    </section>
  );
};

export default TaskFilters;
