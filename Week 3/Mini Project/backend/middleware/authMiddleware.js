const jwt = require('jsonwebtoken');
const Task = require('../models/Task');
const User = require('../models/User');

/**
 * Verify JWT from Authorization: Bearer <token> header and attach user to req.user.
 */
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized. Authorization header with Bearer token is required.',
      });
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized. Token not provided.',
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');

    if (!user) {
      // Clean up any tasks left behind if the user was deleted directly in the database
      if (decoded?.id) {
        await Task.deleteMany({ user: decoded.id }).catch(() => {});
      }
      return res.status(401).json({
        success: false,
        message: 'Not authorized. User account no longer exists.',
      });
    }

    req.user = user;
    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        message: 'Session expired. Please log in again.',
      });
    }

    return res.status(401).json({
      success: false,
      message: 'Not authorized. Invalid token.',
    });
  }
};

module.exports = { protect };
