import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import TaskCard from '../components/TaskCard';
import { useAuth } from '../context/AuthContext';
import { getApiErrorMessage, taskAPI } from '../services/api';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(true);
  const [fetchError, setFetchError] = useState('');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');
  const [creating, setCreating] = useState(false);

  const [filter, setFilter] = useState('all');

  const fetchTasks = useCallback(async () => {
    setLoadingTasks(true);
    setFetchError('');
    try {
      const response = await taskAPI.getAll();
      setTasks(response.data?.data || []);
    } catch (err) {
      setFetchError(getApiErrorMessage(err, 'Failed to load tasks.'));
    } finally {
      setLoadingTasks(false);
    }
  }, []);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const handleCreateTask = async (e) => {
    e.preventDefault();
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      setFormError('Please enter a task title.');
      return;
    }

    setCreating(true);
    setFormError('');

    try {
      await taskAPI.create({
        title: trimmedTitle,
        description: description.trim(),
      });
      setTitle('');
      setDescription('');
      await fetchTasks();
    } catch (err) {
      setFormError(getApiErrorMessage(err, 'Failed to create task.'));
    } finally {
      setCreating(false);
    }
  };

  const handleToggleComplete = async (task) => {
    try {
      await taskAPI.update(task._id, { completed: !task.completed });
      await fetchTasks();
    } catch (err) {
      setFetchError(getApiErrorMessage(err, 'Failed to update task status.'));
    }
  };

  const handleUpdateTask = async (taskId, updates) => {
    try {
      await taskAPI.update(taskId, updates);
      await fetchTasks();
    } catch (err) {
      throw getApiErrorMessage(err, 'Failed to update task.');
    }
  };

  const handleDeleteTask = async (taskId) => {
    try {
      await taskAPI.remove(taskId);
      await fetchTasks();
    } catch (err) {
      setFetchError(getApiErrorMessage(err, 'Failed to delete task.'));
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter((t) => t.completed).length;
    const pending = total - completed;
    return { total, completed, pending };
  }, [tasks]);

  const filteredTasks = useMemo(() => {
    if (filter === 'completed') return tasks.filter((t) => t.completed);
    if (filter === 'pending') return tasks.filter((t) => !t.completed);
    return tasks;
  }, [tasks, filter]);

  return (
    <section className="dashboard-container">
      <div className="dashboard-header">
        <div>
          <p className="eyebrow">Personal Workspace</p>
          <h1>Welcome, {user?.name || 'User'}</h1>
          <p className="subtitle">Manage your daily tasks and track progress in one place.</p>
        </div>
        <div className="header-actions">
          <button type="button" className="btn btn-outline" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </div>

      <div className="stats-grid" aria-label="Task statistics">
        <div className="stat-card">
          <span className="stat-label">Total Tasks</span>
          <strong className="stat-value">{stats.total}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Pending</span>
          <strong className="stat-value stat-pending">{stats.pending}</strong>
        </div>
        <div className="stat-card">
          <span className="stat-label">Completed</span>
          <strong className="stat-value stat-completed">{stats.completed}</strong>
        </div>
      </div>

      <div className="dashboard-grid">
        <aside className="panel create-task-panel">
          <h2>Add New Task</h2>
          <p className="panel-subtitle">Create a new item in your private to-do list.</p>

          {formError && (
            <div className="alert alert-error" role="alert">
              {formError}
            </div>
          )}

          <form onSubmit={handleCreateTask} className="task-form" noValidate>
            <div className="form-group">
              <label htmlFor="task-title">Title</label>
              <input
                id="task-title"
                type="text"
                placeholder="e.g. Finish Week 3 assignment"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (formError) setFormError('');
                }}
                maxLength={200}
                disabled={creating}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="task-description">Description</label>
              <textarea
                id="task-description"
                rows={3}
                placeholder="Add optional notes or details..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                maxLength={1000}
                disabled={creating}
              />
            </div>

            <button type="submit" className="btn btn-primary btn-full" disabled={creating}>
              {creating ? 'Adding Task...' : 'Add Task'}
            </button>
          </form>
        </aside>

        <div className="panel tasks-panel">
          <div className="tasks-panel-header">
            <h2>Your Tasks</h2>
            <div className="filter-tabs" role="tablist" aria-label="Filter tasks">
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'all'}
                className={`filter-tab ${filter === 'all' ? 'active' : ''}`}
                onClick={() => setFilter('all')}
              >
                All ({stats.total})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'pending'}
                className={`filter-tab ${filter === 'pending' ? 'active' : ''}`}
                onClick={() => setFilter('pending')}
              >
                Pending ({stats.pending})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={filter === 'completed'}
                className={`filter-tab ${filter === 'completed' ? 'active' : ''}`}
                onClick={() => setFilter('completed')}
              >
                Completed ({stats.completed})
              </button>
            </div>
          </div>

          {fetchError && (
            <div className="alert alert-error alert-with-action" role="alert">
              <span>{fetchError}</span>
              <button type="button" className="btn btn-outline btn-sm" onClick={fetchTasks}>
                Retry
              </button>
            </div>
          )}

          {loadingTasks ? (
            <div className="spinner-box" role="status" aria-live="polite">
              <div className="spinner" />
              <p>Loading your tasks...</p>
            </div>
          ) : filteredTasks.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon" aria-hidden="true">📝</div>
              <h3>
                {tasks.length === 0
                  ? 'No tasks yet'
                  : `No ${filter} tasks`}
              </h3>
              <p>
                {tasks.length === 0
                  ? 'Use the form to add your first task and get started.'
                  : 'Switch filters above or add a new task.'}
              </p>
            </div>
          ) : (
            <div className="task-list">
              {filteredTasks.map((task) => (
                <TaskCard
                  key={task._id}
                  task={task}
                  onToggleComplete={handleToggleComplete}
                  onUpdateTask={handleUpdateTask}
                  onDeleteTask={handleDeleteTask}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default Dashboard;
