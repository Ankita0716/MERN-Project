import { useEffect, useRef, useState } from 'react';
import {
  MAX_FILE_SIZE_MB,
  formatFileSize,
  getUploadErrorMessage,
  uploadImage,
  validateImageFile,
} from '../services/uploadService';
import ImagePreview from './ImagePreview';

const ImageUploader = ({ onUploadSuccess }) => {
  const fileInputRef = useRef(null);

  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState('');
  const [isDragging, setIsDragging] = useState(false);

  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');
  const [uploadedResult, setUploadedResult] = useState(null);
  const [copiedUrl, setCopiedUrl] = useState(false);

  // Create object URL when a valid file is selected and revoke it on change/unmount
  useEffect(() => {
    if (!selectedFile) {
      setPreviewUrl('');
      return undefined;
    }

    const objectUrl = URL.createObjectURL(selectedFile);
    setPreviewUrl(objectUrl);

    return () => {
      URL.revokeObjectURL(objectUrl);
    };
  }, [selectedFile]);

  const resetFileInput = () => {
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFileSelection = (file) => {
    if (!file) return;

    const validationError = validateImageFile(file);
    if (validationError) {
      setError(validationError);
      setSelectedFile(null);
      resetFileInput();
      return;
    }

    setError('');
    setUploadedResult(null);
    setUploadProgress(0);
    setSelectedFile(file);
  };

  const handleInputChange = (e) => {
    const file = e.target.files?.[0];
    handleFileSelection(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    if (!uploading) {
      setIsDragging(true);
    }
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (uploading) return;

    const droppedFile = e.dataTransfer.files?.[0];
    handleFileSelection(droppedFile);
  };

  const handleRemoveSelected = () => {
    setSelectedFile(null);
    setError('');
    setUploadProgress(0);
    resetFileInput();
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();

    if (uploading) return;

    if (!selectedFile) {
      setError('No image selected. Please choose an image file before uploading.');
      return;
    }

    const validationError = validateImageFile(selectedFile);
    if (validationError) {
      setError(validationError);
      return;
    }

    setUploading(true);
    setError('');
    setUploadProgress(0);
    setCopiedUrl(false);

    try {
      const response = await uploadImage(selectedFile, (percent) => {
        setUploadProgress(percent);
      });

      const savedFile = response.file;
      setUploadedResult(savedFile);
      setSelectedFile(null);
      resetFileInput();

      if (typeof onUploadSuccess === 'function') {
        onUploadSuccess(savedFile);
      }
    } catch (err) {
      setError(getUploadErrorMessage(err));
    } finally {
      setUploading(false);
    }
  };

  const handleCopyUrl = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedUrl(true);
      setTimeout(() => setCopiedUrl(false), 2000);
    } catch {
      // Fallback ignored if clipboard permission is unavailable
    }
  };

  return (
    <section className="studio-card uploader-section" aria-labelledby="upload-heading">
      <div className="section-header">
        <div>
          <h2 id="upload-heading">Image Upload</h2>
          <p className="section-subtitle">
            Upload images securely to the Express backend via Multer disk storage.
          </p>
        </div>
        <div className="spec-pills">
          <span className="spec-pill">JPG, JPEG, PNG, WEBP, GIF</span>
          <span className="spec-pill">Max {MAX_FILE_SIZE_MB} MB</span>
        </div>
      </div>

      <form onSubmit={handleUploadSubmit} className="uploader-form" noValidate>
        <input
          ref={fileInputRef}
          id="image-file-input"
          type="file"
          accept=".jpg,.jpeg,.png,.webp,.gif,image/jpeg,image/png,image/webp,image/gif"
          onChange={handleInputChange}
          disabled={uploading}
          className="sr-only-input"
        />

        {!selectedFile ? (
          <div
            className={`dropzone ${isDragging ? 'dropzone-active' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => !uploading && fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if ((e.key === 'Enter' || e.key === ' ') && !uploading) {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            aria-label="Drop an image here or click to browse"
          >
            <div className="dropzone-icon" aria-hidden="true">
              ↑
            </div>
            <p className="dropzone-title">Drag and drop an image here</p>
            <p className="dropzone-subtitle">
              or <span className="dropzone-browse">browse from your computer</span>
            </p>
            <p className="dropzone-meta">
              Supported: JPG, JPEG, PNG, WEBP, GIF up to {MAX_FILE_SIZE_MB} MB
            </p>
          </div>
        ) : (
          <ImagePreview
            file={selectedFile}
            previewUrl={previewUrl}
            disabled={uploading}
            onChangeClick={() => fileInputRef.current?.click()}
            onRemove={handleRemoveSelected}
          />
        )}

        {uploading && (
          <div className="progress-box" role="status" aria-live="polite">
            <div className="progress-label-row">
              <span>Uploading image...</span>
              <span>{uploadProgress}%</span>
            </div>
            <div className="progress-track">
              <div className="progress-fill" style={{ width: `${uploadProgress}%` }} />
            </div>
          </div>
        )}

        {error && (
          <div className="banner banner-error" role="alert">
            {error}
          </div>
        )}

        <div className="uploader-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploading}
          >
            Select File
          </button>
          <button type="submit" className="btn btn-primary" disabled={uploading}>
            {uploading ? 'Uploading...' : 'Upload Image'}
          </button>
        </div>
      </form>

      {uploadedResult && (
        <div className="upload-result-card" role="status" aria-live="polite">
          <div className="banner banner-success">
            Image uploaded successfully! Stored on the server and ready to view.
          </div>

          <div className="result-content">
            <img
              src={uploadedResult.url}
              alt={uploadedResult.filename}
              className="result-image"
            />
            <div className="result-meta">
              <div className="result-row">
                <span className="result-label">Filename</span>
                <code className="result-value">{uploadedResult.filename}</code>
              </div>
              <div className="result-row">
                <span className="result-label">Format &amp; Size</span>
                <span className="result-value">
                  {uploadedResult.format} · {formatFileSize(uploadedResult.size)}
                </span>
              </div>
              <div className="result-row">
                <span className="result-label">Image URL</span>
                <div className="result-url-group">
                  <a
                    href={uploadedResult.url}
                    target="_blank"
                    rel="noreferrer"
                    className="result-url-link"
                  >
                    {uploadedResult.url}
                  </a>
                  <button
                    type="button"
                    className="btn btn-secondary btn-xs"
                    onClick={() => handleCopyUrl(uploadedResult.url)}
                  >
                    {copiedUrl ? 'Copied!' : 'Copy URL'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};

export default ImageUploader;
