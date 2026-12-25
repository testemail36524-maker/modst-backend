import customerController from '../controllers/customer.controller.js';
import authJwt from '../middlewares/authJwt.js';
import validationMiddleware, { validateObjectId } from '../middlewares/schemaValidator.js';

const validate = validationMiddleware(true);

export default function customerRoutes(app) {
  app.get('/api/v1/customers', authJwt.isAdminAndVerifyToken, customerController.getCustomers);
  app.get('/api/v1/customers/:id', authJwt.isAdminAndVerifyToken, validateObjectId('id'), customerController.getCustomerById);
  app.post(
    '/api/v1/customers',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin', 'support'),
    validate,
    customerController.createCustomer
  );
  app.put(
    '/api/v1/customers/:id',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin', 'support'),
    validateObjectId('id'),
    validate,
    customerController.updateCustomer
  );
  app.delete(
    '/api/v1/customers/:id',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin'),
    validateObjectId('id'),
    customerController.deleteCustomer
  );
}
