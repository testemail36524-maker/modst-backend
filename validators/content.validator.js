import Joi from 'joi';
import { safeUrlValidator } from '../middlewares/security.js';

const safeUrl = Joi.string().allow('').custom(safeUrlValidator);

export const homepageValidator = Joi.object({
  sectionKey: Joi.string().trim().min(1).max(100),
  eyebrow: Joi.string().allow(''),
  title: Joi.string().allow(''),
  subtitle: Joi.string().allow(''),
  body: Joi.string().allow(''),
  mediaUrl: safeUrl,
  secondaryMediaUrl: safeUrl,
  mediaList: Joi.array().items(safeUrl),
  mediaType: Joi.string().valid('image', 'video', 'url', ''),
  meta: Joi.object().unknown(true),
  sortOrder: Joi.number().integer().min(0),
  isPublished: Joi.boolean(),
});

export const brandNoteValidator = Joi.object({
  eyebrow: Joi.string().allow(''),
  title: Joi.string().trim().min(1).max(180).required(),
  description: Joi.string().allow(''),
  topNotes: Joi.string().allow(''),
  heartNotes: Joi.string().allow(''),
  baseNotes: Joi.string().allow(''),
  imageOneUrl: safeUrl,
  imageTwoUrl: safeUrl,
  sortOrder: Joi.number().integer().min(0),
  isPublished: Joi.boolean(),
});

export const policyValidator = Joi.object({
  policyKey: Joi.string().trim().min(1).max(60),
  title: Joi.string().trim().min(1).max(160),
  content: Joi.string().allow(''),
  isPublished: Joi.boolean(),
});

export const reviewValidator = Joi.object({
  name: Joi.string().trim().min(1).max(120).required(),
  rating: Joi.number().integer().min(1).max(5).required(),
  comment: Joi.string().allow('').optional(),
  productId: Joi.string().hex().length(24).allow(null, '').optional(),
  productName: Joi.string().allow('').optional(),
  imageUrl: Joi.string().allow('').optional(),
  videoUrl: Joi.string().allow('').optional(),
  isApproved: Joi.boolean().optional(),
});

export const updateReviewValidator = Joi.object({
  isApproved: Joi.boolean().optional(),
  rating: Joi.number().integer().min(1).max(5).optional(),
  comment: Joi.string().allow('').optional(),
}).min(1);

export const videoValidator = Joi.object({
  title: Joi.string().trim().min(1).max(180).required(),
  videoUrl: Joi.string().trim().required(),
  thumbnailUrl: Joi.string().allow('').optional(),
  product: Joi.string().hex().length(24).allow(null, '').optional(),
  sortOrder: Joi.number().integer().min(0).optional(),
  isPublished: Joi.boolean().optional(),
});

export const bannerValidator = Joi.object({
  title: Joi.string().trim().min(1).max(180).required(),
  subtitle: Joi.string().allow('').optional(),
  imageUrl: Joi.string().trim().required(),
  link: Joi.string().allow('').optional(),
  position: Joi.string().allow('').optional(),
  sortOrder: Joi.number().integer().min(0).optional(),
  isActive: Joi.boolean().optional(),
});

export const newsletterValidator = Joi.object({
  email: Joi.string().email().required(),
});

export const notificationValidator = Joi.object({
  channel: Joi.string().valid('email', 'whatsapp').required(),
  recipient: Joi.string().trim().min(3).required(),
  subject: Joi.string().allow('', null).optional(),
  message: Joi.string().trim().min(1).required(),
  templateKey: Joi.string().allow('', null).optional(),
  user: Joi.string().hex().length(24).allow(null, '').optional(),
  order: Joi.string().hex().length(24).allow(null, '').optional(),
});

export const shippingValidator = Joi.object({
  freeShippingThreshold: Joi.number().min(0).optional(),
  maharashtraBaseRate: Joi.number().min(0).optional(),
  maharashtraWeightRate: Joi.number().min(0).optional(),
  indiaBaseRate: Joi.number().min(0).optional(),
  indiaWeightRate: Joi.number().min(0).optional(),
  estimatedMaharashtraDays: Joi.string().allow('').optional(),
  estimatedPanIndiaDays: Joi.string().allow('').optional(),
}).min(1);

export const settingValidator = Joi.object({
  key: Joi.string().trim().min(1).max(100),
  value: Joi.any(),
  group: Joi.string().trim().max(60).optional(),
  isPublic: Joi.boolean().optional(),
});

export const wishlistValidator = Joi.object({
  productId: Joi.string().hex().length(24).required(),
});

export const customerValidator = Joi.object({
  name: Joi.string().trim().min(1).max(120),
  email: Joi.string().email(),
  phone: Joi.string().trim().max(20).allow(''),
  password: Joi.string().min(6).max(128).optional(),
  isActive: Joi.boolean().optional(),
  addresses: Joi.array().optional(),
  address: Joi.string().trim().max(300).allow('').optional(),
  landmark: Joi.string().trim().max(200).allow('').optional(),
  city: Joi.string().trim().max(120).allow('').optional(),
  state: Joi.string().trim().max(120).allow('').optional(),
  postalCode: Joi.string().trim().max(20).allow('').optional(),
  country: Joi.string().trim().max(80).allow('').optional(),
});
