import rateLimit from 'express-rate-limit';
import razorpayController from '../controllers/razorpay.controller.js';
import webhookController from '../controllers/razorpay.webhook.controller.js';
import authJwt from '../middlewares/authJwt.js';
import validationMiddleware from '../middlewares/schemaValidator.js';

const validate = validationMiddleware(true);

const paymentLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 25,
  message: { success: false, message: 'Too many payment attempts. Please try again shortly.' },
});

export default function razorpayRoutes(app) {
  app.get('/api/v1/razorpay/key', razorpayController.getRazorpayKey);
  app.post('/api/v1/razorpay/webhook', webhookController.handleWebhook);
  app.get('/api/v1/razorpay/check-order/:razorpayOrderId', paymentLimiter, webhookController.checkOrderStatus);
  app.post('/api/v1/razorpay/order', paymentLimiter, authJwt.optionalAuth, validate, razorpayController.createOrder);
  app.post('/api/v1/razorpay/verify', paymentLimiter, authJwt.optionalAuth, validate, razorpayController.verifyPayment);
}
