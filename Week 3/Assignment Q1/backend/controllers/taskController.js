const mongoose = require('mongoose');
const Task = require('../models/Task');

/**
 * Helper to validate MongoDB ObjectId and send a 400 response if invalid.
 * Returns true when valid, false when an error response has been sent.
 */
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

/**
 * Helper to handle Mongoose validation/cast errors vs unexpected server errors.
 */
const handleError = (res, error, contextMessage) => {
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

  console.error(`${contextMessage}:`, error.message);
  return res.status(500).json({
    success: false,
    message: 'Internal server error.',
  });
};

/**
 * @desc    Add a new task
 * @route   POST /api/tasks
 */
const createTask = async (req, res) => {
  try {
    const { title, description, completed } = req.body;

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

    if (completed !== undefined && typeof completed !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'Completed field must be a boolean (true or false).',
      });
    }

    const taskData = {
      user: req.user._id,
      title: title.trim(),
      description: description !== undefined ? description.trim() : '',
    };

    if (completed !== undefined) {
      taskData.completed = completed;
    }

    const newTask = await Task.create(taskData);

    return res.status(201).json({
      success: true,
      message: 'Task created successfully.',
      data: newTask,
    });
  } catch (error) {
    return handleError(res, error, 'Error creating task');
  }
};

/**
 * @desc    Get all tasks for the logged-in user
 * @route   GET /api/tasks
 */
const getAllTasks = async (req, res) => {
  try {
    const tasks = await Task.find({ user: req.user._id }).sort({ createdAt: -1 });

    if (tasks.length === 0) {
      return res.status(200).json({
        success: true,
        count: 0,
        message: 'No tasks found.',
        data: [],
      });
    }

    return res.status(200).json({
      success: true,
      count: tasks.length,
      message: 'Tasks retrieved successfully.',
      data: tasks,
    });
  } catch (error) {
    return handleError(res, error, 'Error retrieving tasks');
  }
};

/**
 * @desc    Get a single task by ID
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
      message: 'Task retrieved successfully.',
      data: task,
    });
  } catch (error) {
    return handleError(res, error, 'Error retrieving task by ID');
  }
};

/**
 * @desc    Update an existing task by ID
 * @route   PUT /api/tasks/:id
 */
const updateTask = async (req, res) => {
  try {
    const { id } = req.params;

    if (!validateObjectId(id, res)) return;

    const { title, description, completed } = req.body;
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

    if (completed !== undefined) {
      if (typeof completed !== 'boolean') {
        return res.status(400).json({
          success: false,
          message: 'Completed field must be a boolean (true or false).',
        });
      }
      updates.completed = completed;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide at least one field to update (title, description, or completed).',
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
      {
        new: true,
        runValidators: true,
      }
    );

    return res.status(200).json({
      success: true,
      message: 'Task updated successfully.',
      data: updatedTask,
    });
  } catch (error) {
    return handleError(res, error, 'Error updating task');
  }
};

/**
 * @desc    Delete a task by ID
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
    return handleError(res, error, 'Error deleting task');
  }
};

module.exports = {
  createTask,
  getAllTasks,
  getTaskById,
  updateTask,
  deleteTask,
};
