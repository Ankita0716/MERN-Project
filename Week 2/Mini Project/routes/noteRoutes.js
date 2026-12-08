const express = require('express');
const {
  createNote,
  getAllNotes,
  getNoteById,
  updateNote,
  deleteNote,
} = require('../controllers/noteController');
const { authenticateToken } = require('../middleware/authMiddleware');

const router = express.Router();

// Protect every notes CRUD route with JWT authentication
router.use(authenticateToken);

router.post('/', createNote);
router.get('/', getAllNotes);
router.get('/:id', getNoteById);
router.put('/:id', updateNote);
router.delete('/:id', deleteNote);

module.exports = router;
