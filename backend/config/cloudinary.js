const cloudinary = require('cloudinary').v2;

// Configure Cloudinary using explicit env vars or CLOUDINARY_URL
if (
  process.env.CLOUDINARY_CLOUD_NAME &&
  process.env.CLOUDINARY_API_KEY &&
  process.env.CLOUDINARY_API_SECRET
) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
} else {
  cloudinary.config({ secure: true });
}

/**
 * Upload an in-memory file buffer to Cloudinary via stream.
 * @param {Buffer} buffer
 * @param {string} folder
 * @returns {Promise<{url: string, publicId: string}>}
 */
function uploadBufferToCloudinary(buffer, folder = 'vishwaas/general') {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
        transformation: [{ width: 1600, height: 1600, crop: 'limit', quality: 'auto:good', fetch_format: 'auto' }],
      },
      (error, result) => {
        if (error) return reject(error);
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
        });
      }
    );
    stream.end(buffer);
  });
}

/**
 * If value is a base64 data URI, upload it to Cloudinary and return secure_url.
 * Otherwise return the value unchanged (e.g. already a URL or empty).
 * @param {string} value
 * @param {string} folder
 * @returns {Promise<string>}
 */
async function ensureCloudinaryUrl(value, folder = 'vishwaas/general') {
  if (!value || typeof value !== 'string') return value;
  const trimmed = value.trim();
  if (!trimmed.startsWith('data:image/')) {
    return trimmed;
  }

  const result = await cloudinary.uploader.upload(trimmed, {
    folder,
    resource_type: 'image',
    transformation: [{ width: 1600, height: 1600, crop: 'limit', quality: 'auto:good', fetch_format: 'auto' }],
  });
  return result.secure_url;
}

module.exports = {
  cloudinary,
  uploadBufferToCloudinary,
  ensureCloudinaryUrl,
};
