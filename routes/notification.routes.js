import rateLimit from 'express-rate-limit';
import notificationController from '../controllers/notification.controller.js';
import authJwt from '../middlewares/authJwt.js';
import validationMiddleware, { validateObjectId } from '../middlewares/schemaValidator.js';

const validate = validationMiddleware(true);

const sendLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  message: { success: false, message: 'Notification sending rate limit exceeded.' },
});

export default function notificationRoutes(app) {
  app.get('/api/v1/notifications', authJwt.isAdminAndVerifyToken, notificationController.getNotifications);
  app.post(
    '/api/v1/notifications',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin', 'support'),
    validate,
    notificationController.createDraftNotification
  );
  app.post(
    '/api/v1/notifications/send',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin', 'support'),
    sendLimiter,
    validate,
    notificationController.sendNotification
  );
  app.delete(
    '/api/v1/notifications/:id',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin'),
    validateObjectId('id'),
    notificationController.deleteNotification
  );
}
