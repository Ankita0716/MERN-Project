const mongoose = require('mongoose');
const Note = require('../models/Note');

/**
 * Validates the note ID, fetches the note, and verifies ownership.
 * Sends the appropriate 400, 404, or 403 response and returns null on failure.
 */
const getOwnedNote = async (noteId, userId, action, res) => {
  if (!mongoose.Types.ObjectId.isValid(noteId)) {
    res.status(400).json({
      success: false,
      message: 'Invalid note ID format.',
    });
    return null;
  }

  const note = await Note.findById(noteId);

  if (!note) {
    res.status(404).json({
      success: false,
      message: 'Note not found.',
    });
    return null;
  }

  // Enforce ownership: only the creator may access, update, or delete their note
  if (note.user.toString() !== userId) {
    res.status(403).json({
      success: false,
      message: `Forbidden: You are not authorized to ${action} this note.`,
    });
    return null;
  }

  return note;
};

const handleNoteError = (res, error, label) => {
  if (error.name === 'ValidationError') {
    const details = Object.values(error.errors).map((item) => item.message);
    return res.status(400).json({
      success: false,
      message: details.join(' '),
    });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({
      success: false,
      message: 'Invalid ID format.',
    });
  }

  console.error(`${label}:`, error.message);
  return res.status(500).json({
    success: false,
    message: 'Internal server error.',
  });
};

/**
 * @desc    Create a new note for the logged-in user
 * @route   POST /api/notes
 */
const createNote = async (req, res) => {
  try {
    const { title, content } = req.body;

    if (!title || typeof title !== 'string' || title.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Note title is required and must be a non-empty string.',
      });
    }

    if (content !== undefined && typeof content !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Note content must be a string.',
      });
    }

    // Always derive ownership from the verified JWT (req.user.id), never req.body
    const note = await Note.create({
      title: title.trim(),
      content: content !== undefined ? content.trim() : '',
      user: req.user.id,
    });

    return res.status(201).json({
      success: true,
      message: 'Note created successfully.',
      data: note,
    });
  } catch (error) {
    return handleNoteError(res, error, 'Create Note Error');
  }
};

/**
 * @desc    Get all notes belonging to the logged-in user
 * @route   GET /api/notes
 */
const getAllNotes = async (req, res) => {
  try {
    const notes = await Note.find({ user: req.user.id }).sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      count: notes.length,
      message: notes.length === 0 ? 'No notes found.' : 'Notes retrieved successfully.',
      data: notes,
    });
  } catch (error) {
    return handleNoteError(res, error, 'Get All Notes Error');
  }
};

/**
 * @desc    Get a single note by ID (owned by logged-in user)
 * @route   GET /api/notes/:id
 */
const getNoteById = async (req, res) => {
  try {
    const note = await getOwnedNote(req.params.id, req.user.id, 'view', res);
    if (!note) return;

    return res.status(200).json({
      success: true,
      message: 'Note retrieved successfully.',
      data: note,
    });
  } catch (error) {
    return handleNoteError(res, error, 'Get Note By ID Error');
  }
};

/**
 * @desc    Update a note by ID (owned by logged-in user)
 * @route   PUT /api/notes/:id
 */
const updateNote = async (req, res) => {
  try {
    const { title, content } = req.body;

    if (title === undefined && content === undefined) {
      return res.status(400).json({
        success: false,
        message: 'Please provide title or content to update.',
      });
    }

    if (title !== undefined && (typeof title !== 'string' || title.trim().length === 0)) {
      return res.status(400).json({
        success: false,
        message: 'Note title must be a non-empty string.',
      });
    }

    if (content !== undefined && typeof content !== 'string') {
      return res.status(400).json({
        success: false,
        message: 'Note content must be a string.',
      });
    }

    const note = await getOwnedNote(req.params.id, req.user.id, 'update', res);
    if (!note) return;

    if (title !== undefined) {
      note.title = title.trim();
    }
    if (content !== undefined) {
      note.content = content.trim();
    }

    const updatedNote = await note.save();

    return res.status(200).json({
      success: true,
      message: 'Note updated successfully.',
      data: updatedNote,
    });
  } catch (error) {
    return handleNoteError(res, error, 'Update Note Error');
  }
};

/**
 * @desc    Delete a note by ID (owned by logged-in user)
 * @route   DELETE /api/notes/:id
 */
const deleteNote = async (req, res) => {
  try {
    const note = await getOwnedNote(req.params.id, req.user.id, 'delete', res);
    if (!note) return;

    await note.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Note deleted successfully.',
      data: note,
    });
  } catch (error) {
    return handleNoteError(res, error, 'Delete Note Error');
  }
};

module.exports = {
  createNote,
  getAllNotes,
  getNoteById,
  updateNote,
  deleteNote,
};
