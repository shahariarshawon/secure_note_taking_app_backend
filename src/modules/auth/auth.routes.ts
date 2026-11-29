import { Router } from 'express';

import {
  register,
  login,
  logout,
  me,
} from './auth.controller';

import {
  registerSchema,
  loginSchema,
  validateBody,
} from './auth.validation';

import { authenticate } from '../../middlewares/auth.middleware';

import { asyncHandler } from '../../utils/asyncHandler';

const router = Router();

// Public routes
router.post(
  '/register',
  validateBody(registerSchema),
  asyncHandler(register)
);

router.post(
  '/login',
  validateBody(loginSchema),
  asyncHandler(login)
);

router.post('/logout', logout);

// Protected route
router.get(
  '/me',
  authenticate,
  asyncHandler(me)
);

export default router;