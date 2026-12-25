import noteController from '../controllers/note.controller.js';
import authJwt from '../middlewares/authJwt.js';
import validationMiddleware, { validateObjectId } from '../middlewares/schemaValidator.js';

const validate = validationMiddleware(true);

export default function noteRoutes(app) {
  app.get('/api/v1/notes', noteController.getNotes);
  app.post(
    '/api/v1/notes',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin', 'editor'),
    validate,
    noteController.createNote
  );
  app.put(
    '/api/v1/notes/:id',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin', 'editor'),
    validateObjectId('id'),
    validate,
    noteController.updateNote
  );
  app.delete(
    '/api/v1/notes/:id',
    authJwt.isAdminAndVerifyToken,
    authJwt.requireRole('owner', 'admin'),
    validateObjectId('id'),
    noteController.deleteNote
  );
}
