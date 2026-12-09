import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import DashboardStats from '../components/DashboardStats';
import TaskCard from '../components/TaskCard';
import TaskFilters from '../components/TaskFilters';
import { useAuth } from '../context/AuthContext';
import { getApiError, taskAPI } from '../services/api';

const INITIAL_FILTERS = {
  search: '',
  status: 'All',
  priority: 'All',
  dueDate: '',
};

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [debouncedSearch, setDebouncedSearch] = useState('');

  const [tasks, setTasks] = useState([]);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState(location.state?.notice || '');

  // Clear router state notice after reading so refresh doesn't replay it
  useEffect(() => {
    if (location.state?.notice) {
      navigate(location.pathname, { replace: true, state: {} });
    }
  }, [location.pathname, location.state, navigate]);

  // Debounce search input slightly to avoid unnecessary requests on every keystroke
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(filters.search);
    }, 220);
    return () => clearTimeout(timer);
  }, [filters.search]);

  const fetchTasks = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await taskAPI.getAll({
        status: filters.status,
        priority: filters.priority,
        dueDate: filters.dueDate,
        search: debouncedSearch,
      });
      setTasks(res.data?.data || []);
      if (res.data?.stats) {
        setStats(res.data.stats);
      }
    } catch (err) {
      setError(getApiError(err, 'Failed to fetch tasks.'));
    } finally {
      setLoading(false);
    }
  }, [filters.status, filters.priority, filters.dueDate, debouncedSearch]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleFilterChange = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleResetFilters = () => {
    setFilters(INITIAL_FILTERS);
    setDebouncedSearch('');
  };

  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.status !== 'All' ||
    filters.priority !== 'All' ||
    filters.dueDate !== '';

  const handleStatusChange = async (taskId, nextStatus) => {
    setError('');
    try {
      await taskAPI.updateStatus(taskId, nextStatus);
      setNotice(`Task status updated to "${nextStatus}".`);
      await fetchTasks();
    } catch (err) {
      setError(getApiError(err, 'Failed to update task status.'));
    }
  };

  const handleDeleteTask = async (taskId) => {
    setError('');
    try {
      await taskAPI.remove(taskId);
      setNotice('Task deleted successfully.');
      await fetchTasks();
    } catch (err) {
      setError(getApiError(err, 'Failed to delete task.'));
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <p className="kicker">Workspace Overview</p>
          <h1>Welcome, {user?.name || 'User'}</h1>
          <p className="page-sub">
            Track priorities, update progress, and filter tasks in real time.
          </p>
        </div>

        <div className="page-header-actions">
          <Link to="/tasks/new" className="btn btn-primary">
            + Add Task
          </Link>
          <button type="button" className="btn btn-outline" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      <DashboardStats stats={stats} />

      <TaskFilters
        filters={filters}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
        hasActiveFilters={hasActiveFilters}
      />

      {notice && (
        <div className="notice notice-success notice-dismissible" role="status">
          <span>{notice}</span>
          <button
            type="button"
            className="notice-close"
            onClick={() => setNotice('')}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      )}

      {error && (
        <div className="notice notice-error notice-dismissible" role="alert">
          <span>{error}</span>
          <button type="button" className="btn btn-outline btn-sm" onClick={fetchTasks}>
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="center-state" role="status" aria-live="polite">
          <div className="spinner" />
          <p>Loading your tasks...</p>
        </div>
      ) : tasks.length === 0 ? (
        <div className="empty-box">
          <h3>{hasActiveFilters ? 'No matching tasks found' : 'No tasks yet'}</h3>
          <p>
            {hasActiveFilters
              ? 'Try clearing or adjusting your search and filter criteria.'
              : 'Create your first task to start organizing your schedule.'}
          </p>
          {hasActiveFilters ? (
            <button type="button" className="btn btn-outline" onClick={handleResetFilters}>
              Reset All Filters
            </button>
          ) : (
            <Link to="/tasks/new" className="btn btn-primary">
              + Add First Task
            </Link>
          )}
        </div>
      ) : (
        <div className="task-grid">
          {tasks.map((task) => (
            <TaskCard
              key={task._id}
              task={task}
              onStatusChange={handleStatusChange}
              onDelete={handleDeleteTask}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default Dashboard;
