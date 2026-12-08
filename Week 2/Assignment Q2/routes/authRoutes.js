const express = require('express');
const {
  registerUser,
  loginUser,
  getProfile,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Public authentication routes
router.post('/register', registerUser);
router.post('/login', loginUser);

// Protected user profile route (requires valid JWT)
router.get('/profile', protect, getProfile);

module.exports = router;
