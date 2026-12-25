import shippingController from '../controllers/shipping.controller.js';
import authJwt from '../middlewares/authJwt.js';
import validationMiddleware from '../middlewares/schemaValidator.js';

const validate = validationMiddleware(true);

export default function shippingRoutes(app) {
  app.get('/api/v1/shipping', shippingController.getShippingConfig);
  app.put(
    '/api/v1/shipping',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin'),
    validate,
    shippingController.updateShippingConfig
  );
}
