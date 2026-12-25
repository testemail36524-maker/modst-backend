import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsRoot = path.resolve(__dirname, '..', 'uploads');
const imagesDir = path.join(uploadsRoot, 'images');
const videosDir = path.join(uploadsRoot, 'videos');

fs.mkdirSync(imagesDir, { recursive: true });
fs.mkdirSync(videosDir, { recursive: true });

export const isCloudinaryConfigured = () =>
  Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );

if (isCloudinaryConfigured()) {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
}

const createDiskStorage = (destDir, prefix) =>
  multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, destDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase() || (prefix === 'vid' ? '.mp4' : '.jpg');
      const safeExt = /^[.a-z0-9]{2,6}$/.test(ext) ? ext : '.bin';
      cb(null, `${prefix}-${Date.now()}-${Math.round(Math.random() * 1e6)}${safeExt}`);
    },
  });

const imageFilter = (_req, file, cb) => {
  if (/^image\/(jpeg|jpg|png|webp|gif|avif)$/i.test(file.mimetype)) {
    return cb(null, true);
  }
  cb(Object.assign(new Error('Only JPG, PNG, WebP, GIF, or AVIF images are allowed.'), { status: 400 }));
};

const videoFilter = (_req, file, cb) => {
  if (/^video\/(mp4|webm|quicktime|x-matroska)$/i.test(file.mimetype)) {
    return cb(null, true);
  }
  cb(Object.assign(new Error('Only MP4, WebM, MOV, or MKV videos are allowed.'), { status: 400 }));
};

const imageStorage = isCloudinaryConfigured()
  ? new CloudinaryStorage({
      cloudinary,
      params: {
        folder: 'modst/images',
        allowed_formats: ['jpg', 'png', 'jpeg', 'webp'],
        resource_type: 'image',
      },
    })
  : createDiskStorage(imagesDir, 'img');

const videoStorage = isCloudinaryConfigured()
  ? new CloudinaryStorage({
      cloudinary,
      params: {
        folder: 'modst/videos',
        allowed_formats: ['mp4', 'mov', 'webm', 'mkv'],
        resource_type: 'video',
      },
    })
  : createDiskStorage(videosDir, 'vid');

export const uploadImage = multer({
  storage: imageStorage,
  fileFilter: imageFilter,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10 MB
});

export const uploadVideo = multer({
  storage: videoStorage,
  fileFilter: videoFilter,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50 MB
});

export default cloudinary;
