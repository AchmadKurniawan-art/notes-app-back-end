import express from 'express';
import { createNote, getAllNotes, getNoteById, updateNoteById, deleteNoteById } from './controller.js';
import users from './services/users/routes/index.js';
import authentications from './services/authentications/routes/index.js';
import collaborations from './services/collaborations/routes/index.js';
import exports from './services/exports/routes/index.js';
import authenticateToken from './middlewares/auth.js';

const router = express.Router();

router.post('/notes', authenticateToken, createNote);
router.get('/notes', authenticateToken, getAllNotes);
router.get('/notes/:id', authenticateToken, getNoteById);
router.put('/notes/:id', authenticateToken, updateNoteById);
router.delete('/notes/:id', authenticateToken, deleteNoteById);
router.use('/', users);
router.use('/', authentications);
router.use('/', collaborations);
router.use('/', exports);

export default router;