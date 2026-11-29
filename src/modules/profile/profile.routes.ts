import { Router } from 'express';

import {
  getMyProfile,
  updateMyProfile,
  deactivateMyAccount,
} from './profile.controller';

import {
  updateProfileSchema,
} from './profile.validation';

import { authenticate } from '../../middlewares/auth.middleware';

import { validateBody } from '../auth/auth.validation';

import { asyncHandler } from '../../utils/asyncHandler';

const router = Router();

// All profile routes require authentication
router.use(authenticate);

// Get own profile
router.get(
  '/',
  asyncHandler(getMyProfile)
);

// Update own profile
router.patch(
  '/',
  validateBody(updateProfileSchema),
  asyncHandler(updateMyProfile)
);

// Deactivate own account
router.delete(
  '/',
  asyncHandler(deactivateMyAccount)
);

export default router;