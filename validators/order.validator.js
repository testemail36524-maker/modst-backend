import Joi from 'joi';

const shippingAddressSchema = Joi.object({
  name: Joi.string().trim().required(),
  email: Joi.string().email().required(),
  phone: Joi.string().trim().min(7).max(20).required(),
  address: Joi.string().trim().required(),
  landmark: Joi.string().allow('').optional(),
  city: Joi.string().trim().required(),
  state: Joi.string().trim().required(),
  postalCode: Joi.string().trim().required(),
  country: Joi.string().trim().default('India'),
});

const orderItemInputSchema = Joi.object({
  productId: Joi.string().hex().length(24).optional(),
  product: Joi.string().hex().length(24).optional(),
  quantity: Joi.number().integer().min(1).optional(),
  qty: Joi.number().integer().min(1).optional(),
  size: Joi.string().allow('').optional(),
}).or('productId', 'product');

export const orderValidator = Joi.object({
  orderItems: Joi.array().items(orderItemInputSchema).min(1).required(),
  shippingAddress: shippingAddressSchema.required(),
  paymentMethod: Joi.string().valid('Razorpay', 'COD', 'Manual').default('COD'),
  discountAmount: Joi.number().min(0).default(0),
  notes: Joi.string().allow('').optional(),
});

export const updateOrderStatusValidator = Joi.object({
  status: Joi.string()
    .valid('pending', 'confirmed', 'processing', 'packed', 'shipped', 'delivered', 'cancelled', 'refunded')
    .optional(),
  paymentStatus: Joi.string()
    .valid('pending', 'paid', 'failed', 'refunded', 'partially_refunded')
    .optional(),
  trackingNumber: Joi.string().allow('').optional(),
  carrier: Joi.string().allow('').optional(),
  estimatedDelivery: Joi.string().allow('').optional(),
  notes: Joi.string().allow('').optional(),
  shippingAddress: shippingAddressSchema.optional(),
}).min(1);

export const inventoryAdjustValidator = Joi.object({
  productId: Joi.string().hex().length(24).required(),
  quantityChange: Joi.number().integer().not(0).required(),
  reason: Joi.string().trim().min(2).max(300).required(),
});

export const razorpayOrderValidator = Joi.object({
  cartItems: Joi.array().items(orderItemInputSchema).min(1).required(),
  shippingDetails: shippingAddressSchema.required(),
  currency: Joi.string().valid('INR').default('INR'),
});

export const razorpayVerifyValidator = Joi.object({
  razorpay_order_id: Joi.string().trim().required(),
  razorpay_payment_id: Joi.string().trim().required(),
  razorpay_signature: Joi.string().trim().required(),
  cartItems: Joi.array().items(orderItemInputSchema).min(1).required(),
  shippingDetails: shippingAddressSchema.required(),
  notes: Joi.string().allow('').max(1000).optional(),
});
