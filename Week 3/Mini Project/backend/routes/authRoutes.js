const express = require('express');
const {
  register,
  login,
  getProfile,
  deleteAccount,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/register', register);
router.post('/login', login);
router.get('/profile', protect, getProfile);
router.delete('/profile', protect, deleteAccount);

module.exports = router;
