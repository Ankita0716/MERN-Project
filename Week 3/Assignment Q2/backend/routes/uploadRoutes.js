const express = require('express');
const multer = require('multer');
const { upload, MAX_FILE_SIZE_MB } = require('../config/multerConfig');
const { uploadImage, getUploadedImages } = require('../controllers/uploadController');

const router = express.Router();

/**
 * Middleware wrapper around Multer single-file upload so Multer and filter errors
 * return consistent 400 JSON responses.
 */
const handleSingleImageUpload = (req, res, next) => {
  const uploader = upload.single('image');

  uploader(req, res, (err) => {
    if (!err) {
      return next();
    }

    if (err instanceof multer.MulterError) {
      if (err.code === 'LIMIT_FILE_SIZE') {
        return res.status(400).json({
          success: false,
          message: `File is too large. Maximum allowed file size is ${MAX_FILE_SIZE_MB} MB.`,
        });
      }

      if (err.code === 'LIMIT_UNEXPECTED_FILE') {
        return res.status(400).json({
          success: false,
          message: 'Unexpected upload field. Please send the file using the "image" field.',
        });
      }

      return res.status(400).json({
        success: false,
        message: err.message || 'File upload error.',
      });
    }

    return res.status(err.statusCode || 400).json({
      success: false,
      message: err.message || 'Invalid file upload request.',
    });
  });
};

// Upload routes mounted at /api/upload
router.post('/', handleSingleImageUpload, uploadImage);
router.get('/', getUploadedImages);

module.exports = router;
