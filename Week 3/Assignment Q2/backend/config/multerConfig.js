const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const uploadsDir = path.join(__dirname, '..', 'uploads');

// Automatically create uploads directory if it does not exist
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const MAX_FILE_SIZE_MB = Number(process.env.MAX_FILE_SIZE_MB) || 5;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

// Strict server-side mapping between allowed extensions and MIME types
const EXTENSION_MIME_MAP = {
  '.jpg': ['image/jpeg', 'image/pjpeg'],
  '.jpeg': ['image/jpeg', 'image/pjpeg'],
  '.png': ['image/png'],
  '.webp': ['image/webp'],
  '.gif': ['image/gif'],
};

const ALLOWED_EXTENSIONS = Object.keys(EXTENSION_MIME_MAP);

const FORMAT_BY_EXTENSION = {
  '.jpg': 'JPG',
  '.jpeg': 'JPEG',
  '.png': 'PNG',
  '.webp': 'WEBP',
  '.gif': 'GIF',
};

const CANONICAL_MIME_BY_EXTENSION = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
};

// Configure Multer disk storage with unique, sanitized filenames
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir, { recursive: true });
    }
    cb(null, uploadsDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const rawBase = path.basename(file.originalname, ext);
    const safeBase =
      rawBase
        .replace(/[^a-zA-Z0-9_-]/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 40) || 'image';

    const uniqueSuffix = `${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;
    cb(null, `${safeBase}-${uniqueSuffix}${ext}`);
  },
});

// Validate both file extension and declared MIME type on the server
const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname || '').toLowerCase();
  const mimetype = (file.mimetype || '').toLowerCase();
  const allowedMimes = EXTENSION_MIME_MAP[ext];

  if (!allowedMimes || !allowedMimes.includes(mimetype)) {
    const error = new Error(
      'Unsupported file format. Only JPG, JPEG, PNG, WEBP, and GIF images are allowed.'
    );
    error.statusCode = 400;
    return cb(error, false);
  }

  return cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 1,
  },
});

/**
 * Inspect the file's leading magic bytes so renamed non-image files cannot bypass validation.
 */
const verifyImageMagicBytes = async (filePath, ext) => {
  const handle = await fs.promises.open(filePath, 'r');
  try {
    const buffer = Buffer.alloc(12);
    const { bytesRead } = await handle.read(buffer, 0, 12, 0);

    if (ext === '.jpg' || ext === '.jpeg') {
      return bytesRead >= 3 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
    }

    if (ext === '.png') {
      const pngSig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
      return bytesRead >= 8 && pngSig.every((byte, idx) => buffer[idx] === byte);
    }

    if (ext === '.gif') {
      const header = buffer.toString('ascii', 0, 4);
      return bytesRead >= 6 && header === 'GIF8';
    }

    if (ext === '.webp') {
      const riff = buffer.toString('ascii', 0, 4);
      const webp = buffer.toString('ascii', 8, 12);
      return bytesRead >= 12 && riff === 'RIFF' && webp === 'WEBP';
    }

    return false;
  } finally {
    await handle.close();
  }
};

module.exports = {
  upload,
  uploadsDir,
  MAX_FILE_SIZE_MB,
  MAX_FILE_SIZE_BYTES,
  ALLOWED_EXTENSIONS,
  FORMAT_BY_EXTENSION,
  CANONICAL_MIME_BY_EXTENSION,
  verifyImageMagicBytes,
};
