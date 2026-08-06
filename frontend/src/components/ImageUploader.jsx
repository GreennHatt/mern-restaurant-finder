import { useState } from 'react';

const MAX_SIZE = 5 * 1024 * 1024;
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const validateFile = (file) => {
  if (!ALLOWED_TYPES.includes(file.type)) return 'Only JPEG, PNG, and WEBP allowed';
  if (file.size > MAX_SIZE) return 'File must be under 5MB';
  return null;
};

// pass an onUpload(file) that actually does the api call
export default function ImageUploader({ onUpload, currentImageUrl }) {
  const [preview, setPreview] = useState(currentImageUrl || null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setPreview(URL.createObjectURL(file));
    setUploading(true);
    try {
      await onUpload(file);
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="image-uploader">
      <input type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFileChange} />
      {preview && <img src={preview} alt="Preview" className="image-preview" />}
      {uploading && <p className="page-status">Uploading...</p>}
      {error && <p className="form-error">{error}</p>}
    </div>
  );
}
