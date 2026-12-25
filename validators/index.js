import { loginValidator, registerValidator, updateProfileValidator } from './auth.validator.js';
import { productValidator, updateProductValidator } from './product.validator.js';
import { categoryValidator, updateCategoryValidator, collectionValidator } from './category.validator.js';
import {
  orderValidator,
  updateOrderStatusValidator,
  inventoryAdjustValidator,
  razorpayOrderValidator,
  razorpayVerifyValidator,
} from './order.validator.js';
import {
  homepageValidator,
  brandNoteValidator,
  policyValidator,
  reviewValidator,
  updateReviewValidator,
  videoValidator,
  bannerValidator,
  newsletterValidator,
  notificationValidator,
  shippingValidator,
  settingValidator,
  wishlistValidator,
  customerValidator,
} from './content.validator.js';

export const validators = {
  // Auth
  'post:/api/v1/auth/login': loginValidator,
  'post:/api/v1/auth/admin-login': loginValidator,
  'post:/api/v1/auth/register': registerValidator,
  'put:/api/v1/auth/profile': updateProfileValidator,

  // Products
  'post:/api/v1/products': productValidator,
  'put:/api/v1/products/:id': updateProductValidator,

  // Categories & Collections
  'post:/api/v1/categories': categoryValidator,
  'put:/api/v1/categories/:id': updateCategoryValidator,
  'post:/api/v1/collections': collectionValidator,
  'put:/api/v1/collections/:id': collectionValidator,

  // Customers
  'post:/api/v1/customers': customerValidator,
  'put:/api/v1/customers/:id': customerValidator,

  // Orders & Inventory
  'post:/api/v1/orders': orderValidator,
  'put:/api/v1/orders/:id': updateOrderStatusValidator,
  'put:/api/v1/orders/:id/status': updateOrderStatusValidator,
  'post:/api/v1/inventory': inventoryAdjustValidator,
  'post:/api/v1/razorpay/order': razorpayOrderValidator,
  'post:/api/v1/razorpay/verify': razorpayVerifyValidator,

  // Content, Notes, Policies
  'post:/api/v1/homepage': homepageValidator,
  'put:/api/v1/homepage/:id': homepageValidator,
  'post:/api/v1/notes': brandNoteValidator,
  'put:/api/v1/notes/:id': brandNoteValidator,
  'post:/api/v1/policies': policyValidator,
  'put:/api/v1/policies/:id': policyValidator,
  'put:/api/v1/policies/key/:key': policyValidator,

  // Reviews, Videos, Banners, Newsletter
  'post:/api/v1/reviews': reviewValidator,
  'put:/api/v1/reviews/:id/status': updateReviewValidator,
  'post:/api/v1/videos': videoValidator,
  'put:/api/v1/videos/:id': videoValidator,
  'post:/api/v1/banners': bannerValidator,
  'put:/api/v1/banners/:id': bannerValidator,
  'post:/api/v1/newsletter/subscribe': newsletterValidator,

  // Notifications, Shipping, Settings, Wishlist
  'post:/api/v1/notifications': notificationValidator,
  'post:/api/v1/notifications/send': notificationValidator,
  'put:/api/v1/shipping': shippingValidator,
  'post:/api/v1/settings': settingValidator,
  'put:/api/v1/settings/:id': settingValidator,
  'put:/api/v1/settings/key/:key': settingValidator,
  'post:/api/v1/wishlist': wishlistValidator,
};
