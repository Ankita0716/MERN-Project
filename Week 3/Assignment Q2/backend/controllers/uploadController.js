const fs = require('fs');
const path = require('path');
const {
  uploadsDir,
  ALLOWED_EXTENSIONS,
  FORMAT_BY_EXTENSION,
  CANONICAL_MIME_BY_EXTENSION,
  verifyImageMagicBytes,
} = require('../config/multerConfig');

/**
 * Build a full public URL for a stored file in /uploads.
 */
const buildFileUrl = (req, filename) => {
  return `${req.protocol}://${req.get('host')}/uploads/${encodeURIComponent(filename)}`;
};

/**
 * @desc    Upload a single image file
 * @route   POST /api/upload
 */
const uploadImage = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No image file provided. Please choose an image to upload.',
      });
    }

    const ext = path.extname(req.file.filename).toLowerCase();
    const isValidSignature = await verifyImageMagicBytes(req.file.path, ext);

    if (!isValidSignature) {
      await fs.promises.unlink(req.file.path).catch(() => {});
      return res.status(400).json({
        success: false,
        message:
          'Invalid image file. File contents do not match a valid JPG, PNG, WEBP, or GIF image.',
      });
    }

    const stats = await fs.promises.stat(req.file.path);

    return res.status(201).json({
      success: true,
      message: 'Image uploaded successfully',
      file: {
        filename: req.file.filename,
        originalName: req.file.originalname,
        url: buildFileUrl(req, req.file.filename),
        mimetype: req.file.mimetype,
        format: FORMAT_BY_EXTENSION[ext] || ext.replace('.', '').toUpperCase(),
        size: req.file.size,
        uploadedAt: stats.birthtime || stats.mtime,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    List all uploaded images in the uploads directory
 * @route   GET /api/upload
 */
const getUploadedImages = async (req, res, next) => {
  try {
    if (!fs.existsSync(uploadsDir)) {
      return res.status(200).json({
        success: true,
        count: 0,
        files: [],
      });
    }

    const entries = await fs.promises.readdir(uploadsDir, { withFileTypes: true });
    const imageEntries = entries.filter((entry) => {
      if (!entry.isFile() || entry.name.startsWith('.')) return false;
      const ext = path.extname(entry.name).toLowerCase();
      return ALLOWED_EXTENSIONS.includes(ext);
    });

    const files = await Promise.all(
      imageEntries.map(async (entry) => {
        const filePath = path.join(uploadsDir, entry.name);
        const stats = await fs.promises.stat(filePath);
        const ext = path.extname(entry.name).toLowerCase();

        return {
          filename: entry.name,
          url: buildFileUrl(req, entry.name),
          mimetype: CANONICAL_MIME_BY_EXTENSION[ext] || 'application/octet-stream',
          format: FORMAT_BY_EXTENSION[ext] || ext.replace('.', '').toUpperCase(),
          size: stats.size,
          uploadedAt: stats.mtime,
        };
      })
    );

    files.sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));

    return res.status(200).json({
      success: true,
      count: files.length,
      files,
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  uploadImage,
  getUploadedImages,
};
