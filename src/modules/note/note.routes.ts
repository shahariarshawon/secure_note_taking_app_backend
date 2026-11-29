import { Router } from 'express';

import {
  createNote,
  getMyNotes,
  getNoteById,
  updateNote,
  deleteNote,
} from './note.controller';

import {
  createNoteSchema,
  updateNoteSchema,
  paginationSchema,
  noteIdSchema,
} from './note.validation';

import { authenticate } from '../../middlewares/auth.middleware';

import { validateBody } from '../auth/auth.validation';

import { asyncHandler } from '../../utils/asyncHandler';

const router = Router();

// All note routes require authentication.
router.use(authenticate);

// Create a note.
router.post(
  '/',
  validateBody(createNoteSchema),
  asyncHandler(createNote)
);

// Get all notes belonging to the logged-in user.
router.get(
  '/',
  (req, _res, next) => {
    const result = paginationSchema.safeParse(req.query);

    if (!result.success) {
      return next(result.error);
    }

    req.query.page = String(result.data.page);
    req.query.limit = String(result.data.limit);

    next();
  },
  asyncHandler(getMyNotes)
);

// Get a single note.
router.get(
  '/:id',
  (req, _res, next) => {
    const result = noteIdSchema.safeParse(req.params.id);

    if (!result.success) {
      return next(result.error);
    }

    next();
  },
  asyncHandler(getNoteById)
);

// Update a note.
router.patch(
  '/:id',
  (req, _res, next) => {
    const result = noteIdSchema.safeParse(req.params.id);

    if (!result.success) {
      return next(result.error);
    }

    next();
  },
  validateBody(updateNoteSchema),
  asyncHandler(updateNote)
);

// Delete a note.
router.delete(
  '/:id',
  (req, _res, next) => {
    const result = noteIdSchema.safeParse(req.params.id);

    if (!result.success) {
      return next(result.error);
    }

    next();
  },
  asyncHandler(deleteNote)
);

export default router;