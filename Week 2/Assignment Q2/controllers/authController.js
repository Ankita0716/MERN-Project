const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SALT_ROUNDS = 10;

/**
 * Format safe user data for API responses (never include password).
 */
const formatUser = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
});

/**
 * Centralized error handler for authentication controllers.
 */
const handleAuthError = (res, error, context) => {
  if (error.code === 11000) {
    return res.status(409).json({
      message: 'Email is already registered.',
    });
  }

  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((err) => err.message);
    return res.status(400).json({
      message: messages.join(' '),
    });
  }

  if (error.name === 'CastError') {
    return res.status(400).json({
      message: 'Invalid user ID format.',
    });
  }

  console.error(`${context}:`, error.message);
  return res.status(500).json({
    message: 'Internal server error.',
  });
};

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 */
const registerUser = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (
      !name ||
      !email ||
      !password ||
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      name.trim().length === 0
    ) {
      return res.status(400).json({
        message: 'Name, email, and password are required.',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({
        message: 'Please provide a valid email address.',
      });
    }

    if (password.length < 6) {
      return res.status(400).json({
        message: 'Password must be at least 6 characters long.',
      });
    }

    // Check if the email is already registered
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        message: 'Email is already registered.',
      });
    }

    // Hash the password using bcryptjs before storing in MongoDB
    const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    return res.status(201).json({
      message: 'User registered successfully',
      user: formatUser(user),
    });
  } catch (error) {
    return handleAuthError(res, error, 'Register User Error');
  }
};

/**
 * @desc    Log in an existing user and return a JWT token
 * @route   POST /api/auth/login
 */
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (
      !email ||
      !password ||
      typeof email !== 'string' ||
      typeof password !== 'string'
    ) {
      return res.status(400).json({
        message: 'Email and password are required.',
      });
    }

    const normalizedEmail = email.trim().toLowerCase();

    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return res.status(400).json({
        message: 'Please provide a valid email address.',
      });
    }

    // Explicitly select password since it is hidden by default in the User schema
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      });
    }

    // Compare entered password against the stored bcrypt hash
    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({
        message: 'Invalid email or password.',
      });
    }

    if (!process.env.JWT_SECRET) {
      console.error('JWT_SECRET is not configured in .env');
      return res.status(500).json({
        message: 'Internal server error.',
      });
    }

    // Generate a signed JWT containing the user's ID
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: process.env.JWT_EXPIRES_IN || '1h' }
    );

    return res.status(200).json({
      message: 'Login successful',
      token,
      user: formatUser(user),
    });
  } catch (error) {
    return handleAuthError(res, error, 'Login User Error');
  }
};

/**
 * @desc    Get the currently authenticated user's profile
 * @route   GET /api/auth/profile
 */
const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({
        message: 'User not found.',
      });
    }

    return res.status(200).json({
      user: formatUser(user),
    });
  } catch (error) {
    return handleAuthError(res, error, 'Get Profile Error');
  }
};

module.exports = {
  registerUser,
  loginUser,
  getProfile,
};
