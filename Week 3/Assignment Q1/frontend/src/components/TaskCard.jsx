import { useState } from 'react';

const TaskCard = ({ task, onToggleComplete, onUpdateTask, onDeleteTask }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [editTitle, setEditTitle] = useState(task.title);
  const [editDescription, setEditDescription] = useState(task.description || '');
  const [editError, setEditError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const formattedDate = task.createdAt
    ? new Date(task.createdAt).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : '';

  const startEditing = () => {
    setEditTitle(task.title);
    setEditDescription(task.description || '');
    setEditError('');
    setIsConfirmingDelete(false);
    setIsEditing(true);
  };

  const cancelEditing = () => {
    setIsEditing(false);
    setEditError('');
  };

  const handleSaveEdit = async (e) => {
    e.preventDefault();
    const trimmedTitle = editTitle.trim();

    if (!trimmedTitle) {
      setEditError('Task title cannot be empty.');
      return;
    }

    setIsSubmitting(true);
    setEditError('');

    try {
      await onUpdateTask(task._id, {
        title: trimmedTitle,
        description: editDescription.trim(),
      });
      setIsEditing(false);
    } catch (errorMsg) {
      setEditError(typeof errorMsg === 'string' ? errorMsg : 'Failed to update task.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggle = async () => {
    setIsSubmitting(true);
    try {
      await onToggleComplete(task);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    setIsSubmitting(true);
    try {
      await onDeleteTask(task._id);
    } finally {
      setIsSubmitting(false);
      setIsConfirmingDelete(false);
    }
  };

  if (isEditing) {
    return (
      <article className="task-card task-card-editing">
        <form onSubmit={handleSaveEdit} className="task-edit-form">
          <div className="form-group">
            <label htmlFor={`edit-title-${task._id}`}>Task Title</label>
            <input
              id={`edit-title-${task._id}`}
              type="text"
              value={editTitle}
              onChange={(e) => setEditTitle(e.target.value)}
              maxLength={200}
              disabled={isSubmitting}
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor={`edit-desc-${task._id}`}>Description</label>
            <textarea
              id={`edit-desc-${task._id}`}
              rows={2}
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              maxLength={1000}
              placeholder="Optional task details..."
              disabled={isSubmitting}
            />
          </div>

          {editError && (
            <p className="field-error" role="alert">
              {editError}
            </p>
          )}

          <div className="task-edit-actions">
            <button type="submit" className="btn btn-primary btn-sm" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save Changes'}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={cancelEditing}
              disabled={isSubmitting}
            >
              Cancel
            </button>
          </div>
        </form>
      </article>
    );
  }

  return (
    <article className={`task-card ${task.completed ? 'task-card-completed' : ''}`}>
      <div className="task-main">
        <button
          type="button"
          className={`status-checkbox ${task.completed ? 'checked' : ''}`}
          onClick={handleToggle}
          disabled={isSubmitting}
          aria-label={task.completed ? `Mark "${task.title}" as pending` : `Mark "${task.title}" as completed`}
          title={task.completed ? 'Mark as pending' : 'Mark as completed'}
        >
          {task.completed ? '✓' : ''}
        </button>

        <div className="task-content">
          <div className="task-title-row">
            <h3 className="task-title">{task.title}</h3>
            <span className={`status-badge ${task.completed ? 'badge-done' : 'badge-pending'}`}>
              {task.completed ? 'Completed' : 'Pending'}
            </span>
          </div>

          {task.description && <p className="task-description">{task.description}</p>}

          <div className="task-meta">
            {formattedDate && <span>Created {formattedDate}</span>}
          </div>
        </div>
      </div>

      {isConfirmingDelete ? (
        <div className="delete-confirm-bar" role="alert">
          <span>Delete this task permanently?</span>
          <div className="delete-confirm-actions">
            <button
              type="button"
              className="btn btn-danger btn-sm"
              onClick={handleConfirmDelete}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Deleting...' : 'Confirm Delete'}
            </button>
            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => setIsConfirmingDelete(false)}
              disabled={isSubmitting}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        <div className="task-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleToggle}
            disabled={isSubmitting}
          >
            {task.completed ? 'Mark Pending' : 'Mark Complete'}
          </button>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={startEditing}
            disabled={isSubmitting}
          >
            Edit
          </button>
          <button
            type="button"
            className="btn btn-danger-outline btn-sm"
            onClick={() => setIsConfirmingDelete(true)}
            disabled={isSubmitting}
          >
            Delete
          </button>
        </div>
      )}
    </article>
  );
};

export default TaskCard;
