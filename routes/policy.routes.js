import policyController from '../controllers/policy.controller.js';
import authJwt from '../middlewares/authJwt.js';
import validationMiddleware, { validateObjectId } from '../middlewares/schemaValidator.js';

const validate = validationMiddleware(true);

export default function policyRoutes(app) {
  app.get('/api/v1/policies', policyController.getPolicies);
  app.get('/api/v1/policies/key/:key', policyController.getPolicyByKey);
  app.post(
    '/api/v1/policies',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin', 'editor'),
    validate,
    policyController.createPolicy
  );
  app.put(
    '/api/v1/policies/key/:key',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin', 'editor'),
    validate,
    policyController.upsertPolicyByKey
  );
  app.put(
    '/api/v1/policies/:id',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin', 'editor'),
    validateObjectId('id'),
    validate,
    policyController.updatePolicyById
  );
  app.delete(
    '/api/v1/policies/:id',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin'),
    validateObjectId('id'),
    policyController.deletePolicy
  );
}
