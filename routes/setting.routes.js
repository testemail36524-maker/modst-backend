import settingController from '../controllers/setting.controller.js';
import authJwt from '../middlewares/authJwt.js';
import validationMiddleware, { validateObjectId } from '../middlewares/schemaValidator.js';

const validate = validationMiddleware(true);

export default function settingRoutes(app) {
  app.get('/api/v1/settings/public', settingController.getPublicSettings);
  app.get('/api/v1/settings', authJwt.isAdminAndVerifyToken, settingController.getAllSettings);
  app.post(
    '/api/v1/settings',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin'),
    validate,
    settingController.createSetting
  );
  app.put(
    '/api/v1/settings/key/:key',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin'),
    validate,
    settingController.upsertSettingByKey
  );
  app.put(
    '/api/v1/settings/:id',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin'),
    validateObjectId('id'),
    validate,
    settingController.updateSettingById
  );
  app.delete(
    '/api/v1/settings/:id',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin'),
    validateObjectId('id'),
    settingController.deleteSetting
  );
}
