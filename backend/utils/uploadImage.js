const path = require('path');
const fs = require('fs');
const crypto = require('crypto');
const streamifier = require('streamifier');
const { cloudinary, isConfigured } = require('../config/cloudinary');

const UPLOADS_DIR = path.join(__dirname, '..', 'uploads');

const uploadToCloudinary = (buffer, folder = 'find-my-restaurant') => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      { folder, resource_type: 'image' },
      (error, result) => (error ? reject(error) : resolve(result))
    );
    streamifier.createReadStream(buffer).pipe(stream);
  });
};

const uploadLocally = async (buffer, originalName) => {
  if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

  const ext = path.extname(originalName) || '.jpg';
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const filepath = path.join(UPLOADS_DIR, filename);

  fs.writeFileSync(filepath, buffer);

  return {
    secure_url: `/uploads/${filename}`,
    public_id: filename
  };
};

// uses cloudinary if creds are set, otherwise just dumps it in /uploads
// (fine for dev, not great for render's free tier since disk doesn't persist across deploys)
const uploadImage = async (buffer, originalName) => {
  if (isConfigured) {
    return uploadToCloudinary(buffer);
  }
  return uploadLocally(buffer, originalName);
};

const deleteImage = async (publicId) => {
  if (!publicId) return;
  if (isConfigured) {
    await cloudinary.uploader.destroy(publicId).catch(() => {});
  } else {
    const filepath = path.join(UPLOADS_DIR, publicId);
    if (fs.existsSync(filepath)) fs.unlinkSync(filepath);
  }
};

module.exports = { uploadImage, deleteImage };
