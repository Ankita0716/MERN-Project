import { useState } from 'react';
import { Link } from 'react-router-dom';

const PRIORITY_CLASS = {
  High: 'priority-high',
  Medium: 'priority-medium',
  Low: 'priority-low',
};

const STATUS_CLASS = {
  Pending: 'status-pending',
  'In Progress': 'status-progress',
  Completed: 'status-completed',
};

const formatDisplayDate = (value) => {
  if (!value) return 'No due date';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return 'No due date';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });
};

const TaskCard = ({ task, onStatusChange, onDelete }) => {
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleStatusSelect = async (e) => {
    const nextStatus = e.target.value;
    if (nextStatus === task.status) return;
    setBusy(true);
    try {
      await onStatusChange(task._id, nextStatus);
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmDelete = async () => {
    setBusy(true);
    try {
      await onDelete(task._id);
    } finally {
      setBusy(false);
      setConfirmDelete(false);
    }
  };

  return (
    <article className={`task-item ${task.status === 'Completed' ? 'task-item-done' : ''}`}>
      <div className="task-item-head">
        <div className="task-badges">
          <span className={`pill ${PRIORITY_CLASS[task.priority] || 'priority-medium'}`}>
            {task.priority} Priority
          </span>
          <span className={`pill ${STATUS_CLASS[task.status] || 'status-pending'}`}>
            {task.status}
          </span>
        </div>
        <span className="due-chip">Due: {formatDisplayDate(task.dueDate)}</span>
      </div>

      <h3 className="task-item-title">{task.title}</h3>
      {task.description && <p className="task-item-desc">{task.description}</p>}

      {confirmDelete ? (
        <div className="delete-bar" role="alert">
          <span>Delete &ldquo;{task.title}&rdquo; permanently?</span>
          <div className="delete-bar-actions">
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={handleConfirmDelete}
              disabled={busy}
            >
              {busy ? 'Deleting...' : 'Confirm Delete'}
            </button>
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={() => setConfirmDelete(false)}
              disabled={busy}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="task-item-footer">
          <div className="status-switcher">
            <label htmlFor={`status-${task._id}`}>Status:</label>
            <select
              id={`status-${task._id}`}
              value={task.status}
              onChange={handleStatusSelect}
              disabled={busy}
            >
              <option value="Pending">Pending</option>
              <option value="In Progress">In Progress</option>
              <option value="Completed">Completed</option>
            </select>
          </div>

          <div className="task-item-actions">
            <Link to={`/tasks/${task._id}/edit`} className="btn btn-outline btn-sm">
              Edit
            </Link>
            <button
              type="button"
              className="btn btn-danger-outline btn-sm"
              onClick={() => setConfirmDelete(true)}
              disabled={busy}
            >
              Delete
            </button>
          </div>
        </div>
      )}
    </article>
  );
};

export default TaskCard;
