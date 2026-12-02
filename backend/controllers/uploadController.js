const { uploadBufferToCloudinary, ensureCloudinaryUrl } = require('../config/cloudinary');

const sanitizeFolder = (rawFolder) => {
  const cleaned = String(rawFolder || 'general')
    .toLowerCase()
    .replace(/[^a-z0-9/_-]/g, '');
  if (!cleaned) return 'vishwaas/general';
  return cleaned.startsWith('vishwaas/') ? cleaned : `vishwaas/${cleaned}`;
};

// @desc    Upload single image to Cloudinary
// @route   POST /api/upload/single
// @access  Private (admin or business)
exports.uploadSingleImage = async (req, res) => {
  try {
    const folder = sanitizeFolder(req.body?.folder || req.query?.folder);

    if (req.file && req.file.buffer) {
      const uploaded = await uploadBufferToCloudinary(req.file.buffer, folder);
      return res.status(200).json({
        success: true,
        url: uploaded.url,
        publicId: uploaded.publicId,
      });
    }

    if (req.body?.image && typeof req.body.image === 'string') {
      const url = await ensureCloudinaryUrl(req.body.image, folder);
      return res.status(200).json({
        success: true,
        url,
      });
    }

    return res.status(400).json({
      success: false,
      message: 'Please provide an image file to upload',
    });
  } catch (err) {
    console.error('Cloudinary single upload error:', err);
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to upload image to Cloudinary',
    });
  }
};

// @desc    Upload multiple images to Cloudinary
// @route   POST /api/upload/multiple
// @access  Private (admin or business)
exports.uploadMultipleImages = async (req, res) => {
  try {
    const folder = sanitizeFolder(req.body?.folder || req.query?.folder || 'gallery');

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide one or more image files to upload',
      });
    }

    const results = await Promise.all(
      req.files.map((file) => uploadBufferToCloudinary(file.buffer, folder))
    );

    return res.status(200).json({
      success: true,
      urls: results.map((r) => r.url),
      files: results,
    });
  } catch (err) {
    console.error('Cloudinary multiple upload error:', err);
    return res.status(500).json({
      success: false,
      message: err.message || 'Failed to upload images to Cloudinary',
    });
  }
};
