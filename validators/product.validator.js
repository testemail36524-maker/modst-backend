import Joi from 'joi';
import { safeUrlValidator } from '../middlewares/security.js';

const safeUrl = Joi.string().allow('').custom(safeUrlValidator);

const noteItem = Joi.object({
  name: Joi.string().trim().required(),
  desc: Joi.string().allow('').optional(),
  img: safeUrl.optional(),
});

const variantItem = Joi.object({
  size: Joi.string().trim().required(),
  price: Joi.number().min(0).required(),
  compareAtPrice: Joi.number().min(0).allow(null).optional(),
  stock: Joi.number().integer().min(0).default(0),
});

const baseFields = {
  name: Joi.string().trim().min(1).max(180),
  slug: Joi.string().trim().max(180).allow(''),
  description: Joi.string().allow(''),
  price: Joi.number().min(0),
  compareAtPrice: Joi.number().min(0).allow(null, ''),
  sku: Joi.string().trim().max(80).allow('', null),
  stockQuantity: Joi.number().integer().min(0),
  status: Joi.string().valid('draft', 'active', 'archived'),
  category: Joi.string().hex().length(24).allow(null, ''),
  categoryName: Joi.string().trim().max(100).allow(''),
  collectionId: Joi.string().hex().length(24).allow(null, ''),
  fragranceFamily: Joi.string().trim().max(100).allow(''),
  smallNote: Joi.string().trim().max(200).allow(''),
  wearTime: Joi.string().trim().max(120).allow(''),
  lastingHours: Joi.string().trim().max(120).allow(''),
  productType: Joi.string().trim().max(120).allow(''),
  whatItDoes: Joi.string().allow(''),
  ingredients: Joi.string().allow(''),
  manufacturingDetails: Joi.string().allow(''),
  specifications: Joi.array().items(Joi.string().trim()),
  notes: Joi.array().items(noteItem),
  variants: Joi.array().items(variantItem),
  primaryImage: safeUrl,
  images: Joi.array().items(safeUrl),
  mediaRatio: Joi.string().max(20).allow(''),
  mediaFit: Joi.string().valid('cover', 'contain'),
  isFeatured: Joi.boolean(),
  isBestSeller: Joi.boolean(),
  weightGrams: Joi.number().min(0).allow(null, ''),
  fragileHandlingFee: Joi.number().min(0).allow(null, ''),
  markAsFragile: Joi.boolean(),
  sortOrder: Joi.number().integer().min(0),
};

export const productValidator = Joi.object({
  ...baseFields,
  name: baseFields.name.required(),
  price: baseFields.price.required(),
});

export const updateProductValidator = Joi.object(baseFields).min(1);
