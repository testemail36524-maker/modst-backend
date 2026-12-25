import orderController from '../controllers/order.controller.js';
import authJwt from '../middlewares/authJwt.js';
import validationMiddleware, { validateObjectId } from '../middlewares/schemaValidator.js';

const validate = validationMiddleware(true);

export default function orderRoutes(app) {
  // Admin manual order creation (Storefront orders go through payment-verified Razorpay routes; COD disabled)
  app.post(
    '/api/v1/orders',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin', 'support'),
    validate,
    orderController.createOrder
  );
  app.get('/api/v1/orders/myorders', authJwt.verifyToken, orderController.getMyOrders);
  // Strict auth: only order owner or admin can view order PII (prevents IDOR)
  app.get('/api/v1/orders/:id', authJwt.verifyToken, validateObjectId('id'), orderController.getOrderById);

  // Admin order management
  app.get('/api/v1/orders', authJwt.isAdminAndVerifyToken, orderController.getOrders);
  app.put(
    '/api/v1/orders/:id',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin', 'support'),
    validateObjectId('id'),
    validate,
    orderController.updateOrderStatus
  );
  app.put(
    '/api/v1/orders/:id/status',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin', 'support'),
    validateObjectId('id'),
    validate,
    orderController.updateOrderStatus
  );
  app.delete(
    '/api/v1/orders/:id',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin'),
    validateObjectId('id'),
    orderController.cancelOrder
  );
}
