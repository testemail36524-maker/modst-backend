import rateLimit from 'express-rate-limit';
import cloudinary, { isCloudinaryConfigured, uploadImage, uploadVideo } from '../config/cloudinary.js';
import authJwt from '../middlewares/authJwt.js';

const uploadLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  message: { success: false, message: 'Upload rate limit exceeded. Try again shortly.' },
});

const requireCloudinary = (_req, res, next) => {
  if (!isCloudinaryConfigured()) {
    return res.status(503).json({
      success: false,
      message: 'Cloudinary is not configured on the server.',
    });
  }
  next();
};

const buildFileUrl = (req, folder) => {
  if (isCloudinaryConfigured() && req.file?.path?.startsWith('http')) {
    return req.file.path;
  }
  const base = (process.env.BACKEND_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
  return `${base}/uploads/${folder}/${req.file.filename}`;
};

export default function uploadRoutes(app) {
  app.post(
    '/api/v1/upload/image',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin', 'editor'),
    uploadLimiter,
    uploadImage.single('file'),
    (req, res) => {
      if (!req.file) {
        return res.status(400).json({ success: false, message: 'No image file provided.' });
      }
      return res.json({
        success: true,
        message: 'Image uploaded successfully',
        data: {
          url: buildFileUrl(req, 'images'),
          publicId: req.file.filename,
          storage: isCloudinaryConfigured() ? 'cloudinary' : 'local',
        },
      });
    }
  );

  app.post(
    '/api/v1/upload/video',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin', 'editor'),
    uploadLimiter,
    uploadVideo.single('file'),
    (req, res) => {
      if (!req.file) {
        return res.status(400).json({ success: false, message: 'No video file provided.' });
      }
      return res.json({
        success: true,
        message: 'Video uploaded successfully',
        data: {
          url: buildFileUrl(req, 'videos'),
          publicId: req.file.filename,
          storage: isCloudinaryConfigured() ? 'cloudinary' : 'local',
        },
      });
    }
  );

  app.get(
    '/api/v1/upload/signature',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin', 'editor'),
    uploadLimiter,
    requireCloudinary,
    (_req, res) => {
      const timestamp = Math.round(Date.now() / 1000);
      const folder = 'modst';
      const signature = cloudinary.utils.api_sign_request(
        { timestamp, folder },
        process.env.CLOUDINARY_API_SECRET
      );
      return res.json({
        success: true,
        data: {
          timestamp,
          folder,
          signature,
          cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
          api_key: process.env.CLOUDINARY_API_KEY,
        },
      });
    }
  );
}
