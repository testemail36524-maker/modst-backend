import categoryController from '../controllers/category.controller.js';
import authJwt from '../middlewares/authJwt.js';
import validationMiddleware, { validateObjectId } from '../middlewares/schemaValidator.js';

const validate = validationMiddleware(true);

export default function categoryRoutes(app) {
  app.get('/api/v1/categories', categoryController.getCategories);
  app.get('/api/v1/categories/:id', validateObjectId('id'), categoryController.getCategoryById);

  app.post(
    '/api/v1/categories',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin', 'editor'),
    validate,
    categoryController.createCategory
  );
  app.put(
    '/api/v1/categories/reorder',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin', 'editor'),
    categoryController.reorderCategories
  );
  app.put(
    '/api/v1/categories/:id',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin', 'editor'),
    validateObjectId('id'),
    validate,
    categoryController.updateCategory
  );
  app.delete(
    '/api/v1/categories/:id',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin'),
    validateObjectId('id'),
    categoryController.deleteCategory
  );
}
