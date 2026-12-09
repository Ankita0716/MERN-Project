const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');
const Task = require('./models/Task');
const User = require('./models/User');
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Not allowed by CORS'));
    },
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json());

// Clean error for malformed JSON payloads
app.use((err, req, res, next) => {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({
      success: false,
      message: 'Invalid JSON payload in request body.',
    });
  }
  return next(err);
});

// Health check
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Task Manager API is running.',
  });
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Server Error:', err.message);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal server error.',
  });
});

/**
 * Remove any tasks whose owning user no longer exists in the users collection
 * (e.g. if a user document was deleted directly in MongoDB Compass).
 */
const cleanupOrphanedTasks = async () => {
  const existingUserIds = await User.distinct('_id');
  const result = await Task.deleteMany({ user: { $nin: existingUserIds } });
  if (result.deletedCount > 0) {
    console.log(`Cleaned up ${result.deletedCount} orphaned task(s).`);
  }
};

const startServer = async () => {
  await connectDB();
  await cleanupOrphanedTasks();

  // Periodically remove tasks orphaned by direct database deletions (e.g. MongoDB Compass)
  setInterval(() => {
    cleanupOrphanedTasks().catch((err) => {
      console.error('Orphan task cleanup error:', err.message);
    });
  }, 10000).unref();

  app.listen(PORT, () => {
    console.log(`Task Manager Server running on http://localhost:${PORT}`);
  });
};

startServer();
