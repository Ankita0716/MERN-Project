import { useCallback, useEffect, useState } from 'react';
import ImageGallery from './components/ImageGallery';
import ImageUploader from './components/ImageUploader';
import { fetchUploadedImages, getUploadErrorMessage } from './services/uploadService';

const App = () => {
  const [images, setImages] = useState([]);
  const [loadingGallery, setLoadingGallery] = useState(true);
  const [galleryError, setGalleryError] = useState('');

  const loadGallery = useCallback(async () => {
    setLoadingGallery(true);
    setGalleryError('');

    try {
      const data = await fetchUploadedImages();
      setImages(data.files || []);
    } catch (err) {
      setGalleryError(
        getUploadErrorMessage(err, 'Unable to load uploaded images from the backend.')
      );
    } finally {
      setLoadingGallery(false);
    }
  }, []);

  useEffect(() => {
    loadGallery();
  }, [loadGallery]);

  const handleUploadSuccess = () => {
    loadGallery();
  };

  return (
    <div className="studio-shell">
      <header className="studio-header">
        <div className="studio-header-inner">
          <div className="studio-brand">
            <span className="studio-logo" aria-hidden="true">
              PD
            </span>
            <div>
              <h1>PixelDrop Studio</h1>
              <p>Express + Multer Image Upload &amp; Live Gallery</p>
            </div>
          </div>
          <span className="count-badge">{images.length} Stored</span>
        </div>
      </header>

      <main className="studio-main">
        <ImageUploader onUploadSuccess={handleUploadSuccess} />
        <ImageGallery
          images={images}
          loading={loadingGallery}
          error={galleryError}
          onRefresh={loadGallery}
        />
      </main>
    </div>
  );
};

export default App;
