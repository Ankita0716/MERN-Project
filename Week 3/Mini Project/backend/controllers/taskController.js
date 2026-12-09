const mongoose = require('mongoose');
const Task = require('../models/Task');

const { TASK_STATUSES, TASK_PRIORITIES } = Task;

const validateObjectId = (id, res) => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400).json({
      success: false,
      message: 'Invalid task ID format.',
    });
    return false;
  }
  return true;
};

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Parse optional dueDate input. Returns { valid, value }.
 * Empty string or null clears the dueDate (value: null).
 */
const parseDueDate = (rawValue) => {
  if (rawValue === undefined) {
    return { valid: true, provided: false, value: undefined };
  }
  if (rawValue === null || rawValue === '') {
    return { valid: true, provided: true, value: null };
  }
  const parsed = new Date(rawValue);
  if (Number.isNaN(parsed.getTime())) {
    return { valid: false, provided: true, value: null };
  }
  return { valid: true, provided: true, value: parsed };
};

const handleError = (res, error, context) => {
  if (error.name === 'ValidationError') {
    const errors = Object.values(error.errors).map((err) => err.message);
    return res.status(400).json({
      success: false,
      message: errors.join(' '),
    });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: `Invalid value for field "${error.path}".`,
    });
  }

  console.error(`${context}:`, error.message);
  return res.status(500).json({
    success: false,
    message: 'Internal server error.',
  });
};

/**
 * Compute summary task statistics across all tasks owned by the user.
 */
const getUserTaskStats = async (userId) => {
  const rows = await Task.aggregate([
    { $match: { user: new mongoose.Types.ObjectId(userId) } },
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const stats = {
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0,
  };

  for (const row of rows) {
    stats.total += row.count;
    if (row._id === 'Pending') stats.pending = row.count;
    if (row._id === 'In Progress') stats.inProgress = row.count;
    if (row._id === 'Completed') stats.completed = row.count;
  }

  return stats;
};

/**
 * @desc    Create a new task for the logged-in user
 * @route   POST /api/tasks
 */
const createTask = async (req, res) => {
  try {
    const { title, description, status, priority, dueDate } = req.body || {};

    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Task title is required and must be a non-empty string.',
      });
    }

    if (description !== undefined && typeof description !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Task description must be a string.',
      });
    }

    if (status !== undefined && !TASK_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed values: ${TASK_STATUSES.join(', ')}.`,
      });
    }

    if (priority !== undefined && !TASK_PRIORITIES.includes(priority)) {
      return res.status(400).json({
        success: false,
        message: `Invalid priority. Allowed values: ${TASK_PRIORITIES.join(', ')}.`,
      });
    }

    const parsedDue = parseDueDate(dueDate);
    if (!parsedDue.valid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid due date format.',
      });
    }

    const taskPayload = {
      title: title.trim(),
      description: description !== undefined ? description.trim() : '',
      user: req.user._id,
    };

    if (status !== undefined) taskPayload.status = status;
    if (priority !== undefined) taskPayload.priority = priority;
    if (parsedDue.provided) taskPayload.dueDate = parsedDue.value;

    const createdTask = await Task.create(taskPayload);

    return res.status(201).json({
      success: true,
      message: 'Task created successfully.',
      data: createdTask,
    });
  } catch (error) {
    return handleError(res, error, 'Create task error');
  }
};

/**
 * @desc    Get all tasks for the logged-in user with optional status, priority, dueDate, and search filters
 * @route   GET /api/tasks
 */
const getTasks = async (req, res) => {
  try {
    const { status, priority, search, dueDate } = req.query;
    const query = { user: req.user._id };

    if (status && status !== 'All') {
      if (!TASK_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: `Invalid status filter. Allowed values: ${TASK_STATUSES.join(', ')}.`,
        });
      }
      query.status = status;
    }

    if (priority && priority !== 'All') {
      if (!TASK_PRIORITIES.includes(priority)) {
        return res.status(400).json({
          success: false,
          message: `Invalid priority filter. Allowed values: ${TASK_PRIORITIES.join(', ')}.`,
        });
      }
      query.priority = priority;
    }

    if (dueDate) {
      const start = new Date(`${dueDate}T00:00:00.000Z`);
      const end = new Date(`${dueDate}T23:59:59.999Z`);
      if (Number.isNaN(start.getTime())) {
        return res.status(400).json({
          success: false,
          message: 'Invalid dueDate filter. Expected YYYY-MM-DD format.',
        });
      }
      query.dueDate = { $gte: start, $lte: end };
    }

    if (search && typeof search === 'string' && search.trim().length > 0) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      query.$or = [{ title: regex }, { description: regex }];
    }

    const [tasks, stats] = await Promise.all([
      Task.find(query).sort({ createdAt: -1 }),
      getUserTaskStats(req.user._id),
    ]);

    return res.status(200).json({
      success: true,
      count: tasks.length,
      stats,
      data: tasks,
    });
  } catch (error) {
    return handleError(res, error, 'Get tasks error');
  }
};

/**
 * @desc    Get a single task by ID (must belong to logged-in user)
 * @route   GET /api/tasks/:id
 */
const getTaskById = async (req, res) => {
  try {
    const { id } = req.params;
    if (!validateObjectId(id, res)) return;

    const task = await Task.findById(id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      });
    }

    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to access this task.',
      });
    }

    return res.status(200).json({
      success: true,
      data: task,
    });
  } catch (error) {
    return handleError(res, error, 'Get task by ID error');
  }
};

/**
 * @desc    Update a task owned by the logged-in user
 * @route   PUT /api/tasks/:id
 */
const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    if (!validateObjectId(id, res)) return;

    const { title, description, status, priority, dueDate } = req.body || {};
    const updates = {};

    if (title !== undefined) {
      if (typeof title !== 'string' || title.trim().length === 0) {
        return res.status(400).json({
          success: false,
          message: 'Task title must be a non-empty string.',
        });
      }
      updates.title = title.trim();
    }

    if (description !== undefined) {
      if (typeof description !== 'string') {
        return res.status(400).json({
          success: false,
          message: 'Task description must be a string.',
        });
      }
      updates.description = description.trim();
    }

    if (status !== undefined) {
      if (!TASK_STATUSES.includes(status)) {
        return res.status(400).json({
          success: false,
          message: `Invalid status. Allowed values: ${TASK_STATUSES.join(', ')}.`,
        });
      }
      updates.status = status;
    }

    if (priority !== undefined) {
      if (!TASK_PRIORITIES.includes(priority)) {
        return res.status(400).json({
          success: false,
          message: `Invalid priority. Allowed values: ${TASK_PRIORITIES.join(', ')}.`,
        });
      }
      updates.priority = priority;
    }

    const parsedDue = parseDueDate(dueDate);
    if (!parsedDue.valid) {
      return res.status(400).json({
        success: false,
        message: 'Invalid due date format.',
      });
    }
    if (parsedDue.provided) {
      updates.dueDate = parsedDue.value;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide at least one field to update.',
      });
    }

    const existingTask = await Task.findById(id);

    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      });
    }

    if (existingTask.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this task.',
      });
    }

    const updatedTask = await Task.findOneAndUpdate(
      { _id: id, user: req.user._id },
      updates,
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: 'Task updated successfully.',
      data: updatedTask,
    });
  } catch (error) {
    return handleError(res, error, 'Update task error');
  }
};

/**
 * @desc    Update only the status of a task owned by the logged-in user
 * @route   PATCH /api/tasks/:id/status
 */
const updateTaskStatus = async (req, res) => {
  try {
    const { id } = req.params;
    if (!validateObjectId(id, res)) return;

    const { status } = req.body || {};

    if (!status || !TASK_STATUSES.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed values: ${TASK_STATUSES.join(', ')}.`,
      });
    }

    const existingTask = await Task.findById(id);

    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      });
    }

    if (existingTask.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to update this task.',
      });
    }

    const updatedTask = await Task.findOneAndUpdate(
      { _id: id, user: req.user._id },
      { status },
      { new: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: 'Task status updated successfully.',
      data: updatedTask,
    });
  } catch (error) {
    return handleError(res, error, 'Update task status error');
  }
};

/**
 * @desc    Delete a task owned by the logged-in user
 * @route   DELETE /api/tasks/:id
 */
const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    if (!validateObjectId(id, res)) return;

    const existingTask = await Task.findById(id);

    if (!existingTask) {
      return res.status(404).json({
        success: false,
        message: 'Task not found.',
      });
    }

    if (existingTask.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to delete this task.',
      });
    }

    const deletedTask = await Task.findOneAndDelete({
      _id: id,
      user: req.user._id,
    });

    return res.status(200).json({
      success: true,
      message: 'Task deleted successfully.',
      data: deletedTask,
    });
  } catch (error) {
    return handleError(res, error, 'Delete task error');
  }
};

module.exports = {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  updateTaskStatus,
  deleteTask,
};
