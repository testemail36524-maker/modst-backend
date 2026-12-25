import Joi from 'joi';
import { safeUrlValidator } from '../middlewares/security.js';

const safeUrl = Joi.string().allow('').custom(safeUrlValidator);

export const categoryValidator = Joi.object({
  name: Joi.string().trim().min(1).max(120).required(),
  slug: Joi.string().trim().max(140).allow('').optional(),
  description: Joi.string().allow('').optional(),
  mediaUrl: safeUrl.optional(),
  mediaType: Joi.string().valid('image', 'video', '').optional(),
  videoUrl: safeUrl.optional(),
  showOnHomePage: Joi.boolean().optional(),
  sortOrder: Joi.number().integer().min(0).optional(),
});

export const updateCategoryValidator = Joi.object({
  name: Joi.string().trim().min(1).max(120).optional(),
  slug: Joi.string().trim().max(140).allow('').optional(),
  description: Joi.string().allow('').optional(),
  mediaUrl: safeUrl.optional(),
  mediaType: Joi.string().valid('image', 'video', '').optional(),
  videoUrl: safeUrl.optional(),
  showOnHomePage: Joi.boolean().optional(),
  sortOrder: Joi.number().integer().min(0).optional(),
}).min(1);

export const collectionValidator = Joi.object({
  name: Joi.string().trim().min(1).max(120).required(),
  slug: Joi.string().trim().max(140).allow('').optional(),
  description: Joi.string().allow('').optional(),
  image: Joi.string().allow('').optional(),
  isFeatured: Joi.boolean().optional(),
  sortOrder: Joi.number().integer().min(0).optional(),
});
