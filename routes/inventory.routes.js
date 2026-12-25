import inventoryController from '../controllers/inventory.controller.js';
import authJwt from '../middlewares/authJwt.js';
import validationMiddleware from '../middlewares/schemaValidator.js';

const validate = validationMiddleware(true);

export default function inventoryRoutes(app) {
  app.get('/api/v1/inventory', authJwt.isAdminAndVerifyToken, inventoryController.getInventory);
  app.get('/api/v1/inventory/movements', authJwt.isAdminAndVerifyToken, inventoryController.getMovements);
  app.post(
    '/api/v1/inventory',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin', 'editor'),
    validate,
    inventoryController.adjustInventory
  );
}
