import crypto from 'crypto';

/**
 * Recursively strips MongoDB operator keys ($..., keys containing '.')
 * from objects to prevent NoSQL injection (defense-in-depth alongside Joi).
 */
const stripDangerousKeys = (obj) => {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) {
    obj.forEach((item) => stripDangerousKeys(item));
    return obj;
  }
  for (const key of Object.keys(obj)) {
    if (key.startsWith('$') || key.includes('.')) {
      delete obj[key];
    } else if (typeof obj[key] === 'object' && obj[key] !== null) {
      stripDangerousKeys(obj[key]);
    }
  }
  return obj;
};

export const sanitizeNoSql = (req, _res, next) => {
  if (req.body && typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
    stripDangerousKeys(req.body);
  }
  if (req.query && typeof req.query === 'object') {
    stripDangerousKeys(req.query);
  }
  if (req.params && typeof req.params === 'object') {
    stripDangerousKeys(req.params);
  }
  next();
};

/**
 * Constant-time hex signature comparison to prevent timing side-channel attacks.
 */
export const timingSafeHexEqual = (a, b) => {
  if (typeof a !== 'string' || typeof b !== 'string') return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
};

/**
 * Joi custom validator: blocks javascript:, vbscript:, data:text/html phishing/XSS URLs.
 * Allows empty strings, http(s):// URLs, and relative /uploads/ paths.
 */
export const safeUrlValidator = (value, helpers) => {
  if (!value) return value;
  const v = String(value).trim();
  if (/^(https?:\/\/|\/uploads\/)/i.test(v)) return v;
  return helpers.message('URL must start with https://, http://, or /uploads/');
};
