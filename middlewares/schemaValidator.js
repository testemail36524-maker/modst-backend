import _ from 'lodash';
import mongoose from 'mongoose';
import { validators } from '../validators/index.js';

export const validateObjectId = (paramName = 'id') => (req, res, next) => {
  const val = req.params[paramName];
  if (val && !mongoose.Types.ObjectId.isValid(val)) {
    return res.status(400).json({ success: false, message: `Invalid ${paramName} format.` });
  }
  next();
};

const validationMiddleware = (useJoiError = true) => {
  const _useJoiError = _.isBoolean(useJoiError) && useJoiError;
  const _supportedMethods = ['post', 'put', 'patch'];
  const _validationOptions = {
    abortEarly: false,
    allowUnknown: false,
    stripUnknown: true,
  };

  return (req, res, next) => {
    const route = req.route?.path;
    const method = req.method.toLowerCase();
    const key = `${method}:${route}`;
    const schema = _.get(validators, key) || _.get(validators, route);

    if (_supportedMethods.includes(method) && schema) {
      const { error, value } = schema.validate(req.body || {}, _validationOptions);
      if (error) {
        const message = _useJoiError
          ? error.details.map((d) => d.message.replace(/['"]/g, '')).join('; ')
          : 'Invalid request data. Please review and try again.';
        return res.status(400).json({ success: false, message });
      }
      req.body = value;
    }
    next();
  };
};

export default validationMiddleware;
