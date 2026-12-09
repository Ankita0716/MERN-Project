import { useNavigate } from 'react-router-dom';
import TaskForm from '../components/TaskForm';
import { getApiError, taskAPI } from '../services/api';

const AddTask = () => {
  const navigate = useNavigate();

  const handleCreate = async (payload) => {
    try {
      await taskAPI.create(payload);
      navigate('/dashboard', {
        replace: true,
        state: { notice: 'Task created successfully.' },
      });
    } catch (err) {
      throw getApiError(err, 'Unable to create task.');
    }
  };

  return (
    <section className="page-section">
      <div className="page-header">
        <div>
          <p className="kicker">New Task</p>
          <h1>Create Task</h1>
          <p className="page-sub">Add a new task with status, priority, and due date.</p>
        </div>
      </div>

      <TaskForm
        submitLabel="Create Task"
        submittingLabel="Creating..."
        onSubmit={handleCreate}
        onCancel={() => navigate('/dashboard')}
      />
    </section>
  );
};

export default AddTask;
