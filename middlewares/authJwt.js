import jwt from 'jsonwebtoken';
import db from '../models/index.js';

const User = db.user;
const ADMIN_ROLES = ['owner', 'admin', 'editor', 'support'];

const getSecret = () => process.env.JWT_SECRET || process.env.hashKey || 'modst_dev_secret_change_me';

const extractToken = (req) => {
  const header = req.headers.authorization || '';
  if (!header) return null;
  return header.startsWith('Bearer ') ? header.slice(7).trim() : header.trim();
};

const verifyToken = async (req, res, next) => {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ success: false, message: 'Sign in is required.' });
  }

  try {
    const decoded = jwt.verify(token, getSecret());
    const user = await User.findById(decoded.id).select('-password');
    if (!user || !user.isActive) {
      return res.status(401).json({ success: false, message: 'Account is invalid or deactivated.' });
    }
    req.userId = user._id;
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Session is invalid or expired.' });
  }
};

const isAdminAndVerifyToken = async (req, res, next) => {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ success: false, message: 'Sign in is required.' });
  }

  try {
    const decoded = jwt.verify(token, getSecret());
    const user = await User.findById(decoded.id).select('-password');
    if (!user || !user.isActive || !ADMIN_ROLES.includes(user.role)) {
      return res.status(403).json({ success: false, message: 'Admin privileges required.' });
    }
    req.userId = user._id;
    req.user = user;
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Session is invalid or expired.' });
  }
};

const requireRole = (...roles) => (req, res, next) => {
  if (req.user && roles.includes(req.user.role)) {
    return next();
  }
  return res.status(403).json({ success: false, message: 'Insufficient role permissions.' });
};

const optionalAuth = async (req, res, next) => {
  const token = extractToken(req);
  if (!token) return next();

  try {
    const decoded = jwt.verify(token, getSecret());
    const user = await User.findById(decoded.id).select('-password');
    if (user && user.isActive) {
      req.userId = user._id;
      req.user = user;
    }
  } catch {
    // Guest flow continues if token is invalid/expired
  }
  next();
};

const authJwt = {
  verifyToken,
  isAdminAndVerifyToken,
  requireRole,
  optionalAuth,
};

export default authJwt;
