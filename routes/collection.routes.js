import collectionController from '../controllers/collection.controller.js';
import authJwt from '../middlewares/authJwt.js';
import validationMiddleware, { validateObjectId } from '../middlewares/schemaValidator.js';

const validate = validationMiddleware(true);

export default function collectionRoutes(app) {
  app.get('/api/v1/collections', collectionController.getCollections);
  app.post(
    '/api/v1/collections',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin', 'editor'),
    validate,
    collectionController.createCollection
  );
  app.put(
    '/api/v1/collections/:id',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin', 'editor'),
    validateObjectId('id'),
    validate,
    collectionController.updateCollection
  );
  app.delete(
    '/api/v1/collections/:id',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin'),
    validateObjectId('id'),
    collectionController.deleteCollection
  );
}
