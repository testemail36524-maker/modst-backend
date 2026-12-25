import rateLimit from 'express-rate-limit';
import authController from '../controllers/auth.controller.js';
import authJwt from '../middlewares/authJwt.js';
import validationMiddleware from '../middlewares/schemaValidator.js';

const validate = validationMiddleware(true);

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many login attempts. Please try again after 15 minutes.' },
});

const adminLoginLimiter = rateLimit({
  windowMs: 30 * 60 * 1000,
  max: 5,
  message: { success: false, message: 'Too many admin login attempts. Please try again after 30 minutes.' },
});

const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 5,
  message: { success: false, message: 'Too many registration attempts. Please try again after an hour.' },
});

export default function authRoutes(app) {
  app.post('/api/v1/auth/login', loginLimiter, validate, authController.login);
  app.post('/api/v1/auth/admin-login', adminLoginLimiter, validate, authController.adminLogin);
  app.post('/api/v1/auth/register', registerLimiter, validate, authController.register);
  app.get('/api/v1/auth/profile', authJwt.verifyToken, authController.getProfile);
  app.put('/api/v1/auth/profile', authJwt.verifyToken, validate, authController.updateProfile);
}
