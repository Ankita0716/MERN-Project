import { formatFileSize } from '../services/uploadService';

const ImagePreview = ({ file, previewUrl, disabled, onChangeClick, onRemove }) => {
  if (!file || !previewUrl) return null;

  const extLabel = file.name.includes('.')
    ? file.name.split('.').pop().toUpperCase()
    : 'IMAGE';

  return (
    <div className="preview-card">
      <div className="preview-thumb-wrap">
        <img src={previewUrl} alt={`Preview of ${file.name}`} className="preview-thumb" />
      </div>

      <div className="preview-details">
        <div className="preview-badges">
          <span className="format-pill">{extLabel}</span>
          <span className="size-pill">{formatFileSize(file.size)}</span>
        </div>
        <p className="preview-filename" title={file.name}>
          {file.name}
        </p>
        <p className="preview-hint">Ready to upload to server</p>

        <div className="preview-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onChangeClick}
            disabled={disabled}
          >
            Change Image
          </button>
          <button
            type="button"
            className="btn btn-danger-ghost btn-sm"
            onClick={onRemove}
            disabled={disabled}
          >
            Remove
          </button>
        </div>
      </div>
    </div>
  );
};

export default ImagePreview;
