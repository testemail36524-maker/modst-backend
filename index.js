import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import rateLimit from 'express-rate-limit';
import connectDB from './config/db.js';
import startKeepAlive from './utils/keepAlive.js';
import { sanitizeNoSql } from './middlewares/security.js';

// Import Route Functions (MVC pattern matching raavi-backend)
import authRoutes from './routes/auth.routes.js';
import analyticsRoutes from './routes/analytics.routes.js';
import uploadRoutes from './routes/upload.routes.js';
import productRoutes from './routes/product.routes.js';
import categoryRoutes from './routes/category.routes.js';
import collectionRoutes from './routes/collection.routes.js';
import customerRoutes from './routes/customer.routes.js';
import orderRoutes from './routes/order.routes.js';
import inventoryRoutes from './routes/inventory.routes.js';
import homepageRoutes from './routes/homepage.routes.js';
import noteRoutes from './routes/note.routes.js';
import policyRoutes from './routes/policy.routes.js';
import reviewRoutes from './routes/review.routes.js';
import videoRoutes from './routes/video.routes.js';
import bannerRoutes from './routes/banner.routes.js';
import newsletterRoutes from './routes/newsletter.routes.js';
import notificationRoutes from './routes/notification.routes.js';
import shippingRoutes from './routes/shipping.routes.js';
import settingRoutes from './routes/setting.routes.js';
import wishlistRoutes from './routes/wishlist.routes.js';
import razorpayRoutes from './routes/razorpay.routes.js';

dotenv.config();

const jwtSecret = process.env.JWT_SECRET || '';
if (
  process.env.NODE_ENV === 'production' &&
  (!jwtSecret || jwtSecret.length < 24 || jwtSecret.includes('change_this'))
) {
  console.error('[Security] FATAL: Set a strong JWT_SECRET (>= 24 chars) in production.');
  process.exit(1);
}

const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 1);

// ─── Webhook Raw Body — MUST be registered before express.json() ─────────────
app.use('/api/v1/razorpay/webhook', express.raw({ type: 'application/json' }));

// ─── Global Security Middlewares ─────────────────────────────────────────────
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    frameguard: { action: 'deny' }, // Anti-clickjacking / phishing iframe protection
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
    hsts: process.env.NODE_ENV === 'production' ? { maxAge: 31536000, includeSubDomains: true } : false,
  })
);

const defaultOrigins = [
  'http://localhost:4200',
  'http://localhost:5173',
  'https://modstdemo.netlify.app',
  'https://modstadmin.netlify.app',
];
const envOrigins = (process.env.FRONTEND_ORIGIN || '')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);
const allowedOrigins = Array.from(new Set([...defaultOrigins, ...envOrigins]));

const corsOptions = {
  origin: (origin, callback) => {
    const normalized = origin ? origin.replace(/\/+$/, '') : '';
    if (!origin || allowedOrigins.includes(normalized) || process.env.NODE_ENV !== 'production') {
      return callback(null, true);
    }
    return callback(new Error(`CORS policy: Origin ${origin} not allowed`));
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  optionsSuccessStatus: 204,
};

app.use(cors(corsOptions));

app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(sanitizeNoSql);
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Global API rate limiter
app.use(
  '/api/',
  rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 600,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many requests. Please slow down.' },
  })
);

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ─── Register API v1 Routes ──────────────────────────────────────────────────
authRoutes(app);
analyticsRoutes(app);
uploadRoutes(app);
productRoutes(app);
categoryRoutes(app);
collectionRoutes(app);
customerRoutes(app);
orderRoutes(app);
inventoryRoutes(app);
homepageRoutes(app);
noteRoutes(app);
policyRoutes(app);
reviewRoutes(app);
videoRoutes(app);
bannerRoutes(app);
newsletterRoutes(app);
notificationRoutes(app);
shippingRoutes(app);
settingRoutes(app);
wishlistRoutes(app);
razorpayRoutes(app);

// ─── Health Check ────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.status(200).json({ success: true, status: 'UP', service: 'modst-backend' });
});

// ─── 404 & Error Handling (never leak internal DB details in production) ─────
app.use((_req, res) => {
  res.status(404).json({ success: false, message: 'API endpoint not found.' });
});

app.use((err, _req, res, _next) => {
  console.error('[MODST API Error]', err);
  const status = err.status || 500;
  const message =
    status >= 500 && process.env.NODE_ENV === 'production'
      ? 'Internal server error.'
      : err.message || 'Request failed.';
  res.status(status).json({ success: false, message });
});

// ─── Boot Database & Server ──────────────────────────────────────────────────
connectDB();

const PORT = process.env.PORT || 8000;
app.listen(PORT, () => {
  console.log(`[MODST Backend] Running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  if (process.env.NODE_ENV === 'production') {
    startKeepAlive();
  }
});
