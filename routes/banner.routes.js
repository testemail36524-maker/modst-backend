import bannerController from '../controllers/banner.controller.js';
import authJwt from '../middlewares/authJwt.js';
import validationMiddleware, { validateObjectId } from '../middlewares/schemaValidator.js';

const validate = validationMiddleware(true);

export default function bannerRoutes(app) {
  app.get('/api/v1/banners', bannerController.getBanners);
  app.post(
    '/api/v1/banners',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin', 'editor'),
    validate,
    bannerController.createBanner
  );
  app.put(
    '/api/v1/banners/:id',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin', 'editor'),
    validateObjectId('id'),
    validate,
    bannerController.updateBanner
  );
  app.delete(
    '/api/v1/banners/:id',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin'),
    validateObjectId('id'),
    bannerController.deleteBanner
  );
}
