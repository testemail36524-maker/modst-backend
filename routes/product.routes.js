import productController from '../controllers/product.controller.js';
import authJwt from '../middlewares/authJwt.js';
import validationMiddleware, { validateObjectId } from '../middlewares/schemaValidator.js';

const validate = validationMiddleware(true);

export default function productRoutes(app) {
  // Public storefront catalog endpoints
  app.get('/api/v1/products', productController.getProducts);
  app.get('/api/v1/products/:id', productController.getProductById);

  // Admin catalog management endpoints
  app.post(
    '/api/v1/products',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin', 'editor'),
    validate,
    productController.createProduct
  );
  app.put(
    '/api/v1/products/reorder',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin', 'editor'),
    productController.reorderProducts
  );
  app.put(
    '/api/v1/products/:id',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin', 'editor'),
    validateObjectId('id'),
    validate,
    productController.updateProduct
  );
  app.delete(
    '/api/v1/products/:id',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin'),
    validateObjectId('id'),
    productController.deleteProduct
  );
}
