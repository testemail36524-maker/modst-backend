import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import cloudinary, { isCloudinaryConfigured } from '../config/cloudinary.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const uploadsRoot = path.resolve(__dirname, '..', 'uploads');

/**
 * Safely deletes an uploaded local file (/uploads/images/... or /uploads/videos/...)
 * or Cloudinary asset if configured. Never throws on missing files.
 */
export const deleteMediaByUrl = async (url) => {
  if (!url || typeof url !== 'string') return;
  const trimmed = url.trim();
  if (!trimmed) return;

  // 1. Local disk file under /uploads/(images|videos)/<filename>
  const localMatch = trimmed.match(/\/uploads\/(images|videos)\/([^/?#]+)$/i);
  if (localMatch) {
    const folder = localMatch[1].toLowerCase();
    const filename = path.basename(localMatch[2]);
    const targetPath = path.resolve(uploadsRoot, folder, filename);
    if (targetPath.startsWith(uploadsRoot) && fs.existsSync(targetPath)) {
      await fs.promises.unlink(targetPath).catch(() => {});
    }
    return;
  }

  // 2. Cloudinary asset
  if (isCloudinaryConfigured() && /res\.cloudinary\.com/i.test(trimmed)) {
    const cldMatch = trimmed.match(/\/(image|video)\/upload\/(?:v\d+\/)?(.+?)\.[a-z0-9]+$/i);
    if (cldMatch) {
      const resourceType = cldMatch[1].toLowerCase();
      const publicId = cldMatch[2];
      await cloudinary.uploader.destroy(publicId, { resource_type: resourceType }).catch(() => {});
    }
  }
};
