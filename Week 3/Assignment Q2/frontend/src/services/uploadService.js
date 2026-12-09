import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const api = axios.create({
  baseURL: API_BASE_URL,
});

export const MAX_FILE_SIZE_MB = 5;
export const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
export const SUPPORTED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
export const SUPPORTED_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];

/**
 * Format byte count into a human-readable KB/MB string.
 */
export const formatFileSize = (bytes) => {
  if (typeof bytes !== 'number' || Number.isNaN(bytes)) return 'Unknown size';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};

/**
 * Validate image type and size on the frontend before uploading.
 * Returns an error string if invalid, or null if valid.
 */
export const validateImageFile = (file) => {
  if (!file) {
    return 'Please select an image file first.';
  }

  const lowerName = (file.name || '').toLowerCase();
  const hasValidExt = SUPPORTED_EXTENSIONS.some((ext) => lowerName.endsWith(ext));
  const hasValidMime = SUPPORTED_MIME_TYPES.includes((file.mimetype || file.type || '').toLowerCase());

  if (!hasValidExt || !hasValidMime) {
    return 'Unsupported file format. Please select a JPG, JPEG, PNG, WEBP, or GIF image.';
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return `File size (${formatFileSize(file.size)}) exceeds the ${MAX_FILE_SIZE_MB} MB limit.`;
  }

  return null;
};

/**
 * Upload an image file as multipart/form-data under the "image" field name.
 */
export const uploadImage = async (file, onProgress) => {
  const formData = new FormData();
  formData.append('image', file);

  const response = await api.post('/api/upload', formData, {
    onUploadProgress: (progressEvent) => {
      if (typeof onProgress === 'function' && progressEvent.total) {
        const percent = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        onProgress(percent);
      }
    },
  });

  return response.data;
};

/**
 * Fetch all previously uploaded images from the backend API.
 */
export const fetchUploadedImages = async () => {
  const response = await api.get('/api/upload');
  return response.data;
};

export const getUploadErrorMessage = (error, fallback = 'Upload failed. Please try again.') => {
  if (error.response?.data?.message) {
    return error.response.data.message;
  }
  if (error.message === 'Network Error') {
    return 'Cannot reach the upload server. Please make sure the backend is running on port 5000.';
  }
  return fallback;
};
