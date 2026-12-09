import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import TaskForm from '../components/TaskForm';
import { getApiError, taskAPI } from '../services/api';

const EditTask = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [task, setTask] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  useEffect(() => {
    let active = true;

    const loadTask = async () => {
      setLoading(true);
      setLoadError('');
      try {
        const res = await taskAPI.getById(id);
        if (active) {
          setTask(res.data?.data || null);
        }
      } catch (err) {
        if (active) {
          setLoadError(getApiError(err, 'Unable to load this task.'));
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadTask();
    return () => {
      active = false;
    };
  }, [id]);

  const handleUpdate = async (payload) => {
    try {
      await taskAPI.update(id, payload);
      navigate('/dashboard', {
        replace: true,
        state: { notice: 'Task updated successfully.' },
      });
    } catch (err) {
      throw getApiError(err, 'Unable to update task.');
    }
  };

  if (loading) {
    return (
      <div className="center-state" role="status" aria-live="polite">
        <div className="spinner" />
        <p>Loading task details...</p>
      </div>
    );
  }

  if (loadError) {
    return (
      <section className="page-section">
        <div className="notice notice-error" role="alert">
          {loadError}
        </div>
        <Link to="/dashboard" className="btn btn-outline">
          Back to Dashboard
        </Link>
      </section>
    );
  }

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <p className="kicker">Edit Task</p>
          <h1>Update Task</h1>
          <p className="page-sub">Modify task details, status, priority, or due date.</p>
        </div>
      </div>

      <TaskForm
        initialValues={task}
        submitLabel="Save Changes"
        submittingLabel="Saving..."
        onSubmit={handleUpdate}
        onCancel={() => navigate('/dashboard')}
      />
    </section>
  );
};

export default EditTask;
