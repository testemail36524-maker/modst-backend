import videoController from '../controllers/video.controller.js';
import authJwt from '../middlewares/authJwt.js';
import validationMiddleware, { validateObjectId } from '../middlewares/schemaValidator.js';

const validate = validationMiddleware(true);

export default function videoRoutes(app) {
  app.get('/api/v1/videos', videoController.getVideos);
  app.post(
    '/api/v1/videos',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin', 'editor'),
    validate,
    videoController.createVideo
  );
  app.put(
    '/api/v1/videos/:id',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin', 'editor'),
    validateObjectId('id'),
    validate,
    videoController.updateVideo
  );
  app.delete(
    '/api/v1/videos/:id',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin'),
    validateObjectId('id'),
    videoController.deleteVideo
  );
}
