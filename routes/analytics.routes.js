import analyticsController from '../controllers/analytics.controller.js';
import authJwt from '../middlewares/authJwt.js';

export default function analyticsRoutes(app) {
  app.get('/api/v1/analytics/dashboard', authJwt.isAdminAndVerifyToken, analyticsController.getDashboardStats);
  app.get('/api/v1/analytics/sales', authJwt.isAdminAndVerifyToken, analyticsController.getSalesData);
}
