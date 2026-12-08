const jwt = require('jsonwebtoken');

/**
 * Middleware to protect routes by verifying the JWT from the Authorization header.
 * Expects header format: Authorization: Bearer <token>
 */
const protect = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        message: 'Access denied. No token provided.',
      });
    }

    const token = authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({
        message: 'Access denied. Authentication token is missing.',
      });
    }

    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET is not configured in .env');
      return res.status(500).json({
        message: 'Internal server error.',
      });
    }

    // Verify token signature and expiration using the secret from .env
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach the authenticated user's ID to the request object
    req.user = { id: decoded.id };
    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        message: 'Token has expired. Please log in again.',
      });
    }

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        message: 'Invalid authentication token.',
      });
    }

    console.error('Auth Middleware Error:', error.message);
    return res.status(500).json({
      message: 'Internal server error.',
    });
  }
};

module.exports = { protect };
