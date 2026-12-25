import homepageController from '../controllers/homepage.controller.js';
import authJwt from '../middlewares/authJwt.js';
import validationMiddleware, { validateObjectId } from '../middlewares/schemaValidator.js';

const validate = validationMiddleware(true);

export default function homepageRoutes(app) {
  app.get('/api/v1/homepage', homepageController.getHomepageSections);
  app.post(
    '/api/v1/homepage',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin', 'editor'),
    validate,
    homepageController.createHomepageSection
  );
  app.put(
    '/api/v1/homepage/:id',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin', 'editor'),
    validateObjectId('id'),
    validate,
    homepageController.updateHomepageSection
  );
  app.delete(
    '/api/v1/homepage/:id',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin'),
    validateObjectId('id'),
    homepageController.deleteHomepageSection
  );
}
