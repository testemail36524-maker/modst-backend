import wishlistController from '../controllers/wishlist.controller.js';
import authJwt from '../middlewares/authJwt.js';
import validationMiddleware, { validateObjectId } from '../middlewares/schemaValidator.js';

const validate = validationMiddleware(true);

export default function wishlistRoutes(app) {
  app.get('/api/v1/wishlist', authJwt.verifyToken, wishlistController.getWishlist);
  app.post('/api/v1/wishlist', authJwt.verifyToken, validate, wishlistController.addToWishlist);
  app.delete(
    '/api/v1/wishlist/:productId',
    authJwt.verifyToken,
    validateObjectId('productId'),
    wishlistController.removeFromWishlist
  );
}
