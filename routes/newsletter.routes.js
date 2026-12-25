import rateLimit from 'express-rate-limit';
import newsletterController from '../controllers/newsletter.controller.js';
import authJwt from '../middlewares/authJwt.js';
import validationMiddleware, { validateObjectId } from '../middlewares/schemaValidator.js';

const validate = validationMiddleware(true);

const subscribeLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many subscription attempts. Please try again later.' },
});

export default function newsletterRoutes(app) {
  app.post('/api/v1/newsletter/subscribe', subscribeLimiter, validate, newsletterController.subscribe);
  app.get('/api/v1/newsletter', authJwt.isAdminAndVerifyToken, newsletterController.getSubscribers);
  app.delete(
    '/api/v1/newsletter/:id',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin'),
    validateObjectId('id'),
    newsletterController.deleteSubscriber
  );
}
