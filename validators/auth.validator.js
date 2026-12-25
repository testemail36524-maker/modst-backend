import Joi from 'joi';

export const loginValidator = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().min(6).required(),
});

export const registerValidator = Joi.object({
  name: Joi.string().trim().min(2).max(100).required(),
  email: Joi.string().email().required(),
  password: Joi.string()
    .min(8)
    .max(128)
    .pattern(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/)
    .messages({
      'string.pattern.base': 'Password must contain uppercase, lowercase, a number, and a special character.',
    })
    .required(),
  phone: Joi.string().trim().max(20).allow('').optional(),
});

export const updateProfileValidator = Joi.object({
  name: Joi.string().trim().min(2).max(100).optional(),
  email: Joi.string().email().optional(),
  phone: Joi.string().trim().max(20).allow('').optional(),
  password: Joi.string().min(8).max(128).optional(),
  addresses: Joi.array().items(
    Joi.object({
      line1: Joi.string().allow('').optional(),
      line2: Joi.string().allow('').optional(),
      street: Joi.string().allow('').optional(),
      city: Joi.string().allow('').optional(),
      state: Joi.string().allow('').optional(),
      postalCode: Joi.string().allow('').optional(),
      country: Joi.string().default('India'),
      isDefault: Joi.boolean().optional(),
    })
  ).optional(),
});
