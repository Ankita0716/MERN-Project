import { useState } from 'react';
import { formatFileSize } from '../services/uploadService';

const GalleryItem = ({ image }) => {
  const [imgError, setImgError] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(image.url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore if clipboard is unavailable
    }
  };

  return (
    <article className="gallery-card">
      <div className="gallery-media">
        {imgError ? (
          <div className="gallery-fallback" role="img" aria-label="Image could not be loaded">
            <span>Image unavailable</span>
          </div>
        ) : (
          <a href={image.url} target="_blank" rel="noreferrer" className="gallery-image-link">
            <img
              src={image.url}
              alt={image.filename}
              loading="lazy"
              className="gallery-image"
              onError={() => setImgError(true)}
            />
          </a>
        )}
        <span className="gallery-format-badge">{image.format || 'IMG'}</span>
      </div>

      <div className="gallery-body">
        <p className="gallery-filename" title={image.filename}>
          {image.filename}
        </p>
        <div className="gallery-meta-row">
          <span className="gallery-size">{formatFileSize(image.size)}</span>
          <div className="gallery-actions">
            <button type="button" className="btn btn-ghost btn-xs" onClick={handleCopy}>
              {copied ? 'Copied' : 'Copy URL'}
            </button>
            <a
              href={image.url}
              target="_blank"
              rel="noreferrer"
              className="btn btn-secondary btn-xs"
            >
              Open
            </a>
          </div>
        </div>
      </div>
    </article>
  );
};

const ImageGallery = ({ images, loading, error, onRefresh }) => {
  return (
    <section className="studio-card gallery-section" aria-labelledby="gallery-heading">
      <div className="section-header">
        <div>
          <h2 id="gallery-heading">Uploaded Images Gallery</h2>
          <p className="section-subtitle">
            {loading
              ? 'Fetching stored images from the server...'
              : `${images.length} ${images.length === 1 ? 'image' : 'images'} stored on the backend`}
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onRefresh}
          disabled={loading}
        >
          {loading ? 'Refreshing...' : 'Refresh Gallery'}
        </button>
      </div>

      {error && (
        <div className="banner banner-error banner-with-action" role="alert">
          <span>{error}</span>
          <button type="button" className="btn btn-secondary btn-xs" onClick={onRefresh}>
            Retry
          </button>
        </div>
      )}

      {loading ? (
        <div className="gallery-state" role="status" aria-live="polite">
          <div className="spinner" />
          <p>Loading uploaded images...</p>
        </div>
      ) : images.length === 0 ? (
        <div className="gallery-state">
          <div className="empty-badge" aria-hidden="true">
            IMG
          </div>
          <h3>No images uploaded yet</h3>
          <p>Select or drop an image above to upload your first file to the gallery.</p>
        </div>
      ) : (
        <div className="gallery-grid">
          {images.map((image) => (
            <GalleryItem key={image.filename} image={image} />
          ))}
        </div>
      )}
    </section>
  );
};

export default ImageGallery;
