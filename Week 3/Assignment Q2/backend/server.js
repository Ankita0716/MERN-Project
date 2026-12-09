const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const { uploadsDir } = require('./config/multerConfig');
const uploadRoutes = require('./routes/uploadRoutes');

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
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
  })
);

app.use(express.json());

// Serve uploaded images statically at /uploads/<filename>
app.use('/uploads', express.static(uploadsDir));

// Health check route
app.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Image Upload API is running.',
  });
});

// Register upload routes
app.use('/api/upload', uploadRoutes);

// Handle unknown routes and missing static files
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Resource not found: ${req.method} ${req.originalUrl}`,
  });
});

// Global error-handling middleware
app.use((err, req, res, next) => {
  console.error('Server Error:', err.message);
  res.status(err.statusCode || 500).json({
    success: false,
    message: err.message || 'Internal server error.',
  });
});

app.listen(PORT, () => {
  console.log(`Image Upload Server running on http://localhost:${PORT}`);
});
