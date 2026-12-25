import rateLimit from 'express-rate-limit';
import reviewController from '../controllers/review.controller.js';
import authJwt from '../middlewares/authJwt.js';
import validationMiddleware, { validateObjectId } from '../middlewares/schemaValidator.js';

const validate = validationMiddleware(true);

const reviewLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 10,
  message: { success: false, message: 'Too many reviews submitted. Please try again later.' },
});

export default function reviewRoutes(app) {
  app.get('/api/v1/reviews/public', reviewController.getPublicReviews);
  app.get('/api/v1/reviews/product/:productId', validateObjectId('productId'), reviewController.getProductReviews);
  app.post('/api/v1/reviews', reviewLimiter, authJwt.optionalAuth, validate, reviewController.createReview);

  // Admin moderation
  app.get('/api/v1/reviews', authJwt.isAdminAndVerifyToken, reviewController.getAllReviews);
  app.put(
    '/api/v1/reviews/:id/status',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin', 'editor', 'support'),
    validateObjectId('id'),
    validate,
    reviewController.updateReviewStatus
  );
  app.delete(
    '/api/v1/reviews/:id',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin'),
    validateObjectId('id'),
    reviewController.deleteReview
  );
}
