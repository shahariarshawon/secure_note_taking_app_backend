
import { Router } from 'express';

import type {
  Request,
  Response,
  NextFunction,
} from 'express';

import {
  getAllUsers,
  getUserById,
  updateUser,
  getAllNotes,
  getAllPosts,
  getUsersGroupedByInterests,
} from './admin.controller';

import {
  paginationSchema,
  userIdSchema,
  updateUserSchema,
} from './admin.validation';

import {
  authenticate,
  authorizeRoles,
} from '../../middlewares/auth.middleware';

import { validateBody } from '../auth/auth.validation';

import { asyncHandler } from '../../utils/asyncHandler';

const router = Router();

// Every admin route requires authentication and admin role.
router.use(authenticate);
router.use(authorizeRoles('admin'));

// Validate pagination
const validatePagination = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const result = paginationSchema.safeParse(req.query);

  if (!result.success) {
    next(result.error);
    return;
  }

  next();
};

// Validate user ID
const validateUserId = (
  req: Request,
  _res: Response,
  next: NextFunction
): void => {
  const result = userIdSchema.safeParse(req.params.id);

  if (!result.success) {
    next(result.error);
    return;
  }

  next();
};

// User management

// IMPORTANT: Specific routes must come before dynamic routes.
router.get(
  '/users/interests',
  validatePagination,
  asyncHandler(getUsersGroupedByInterests)
);

// Get all users
router.get(
  '/users',
  validatePagination,
  asyncHandler(getAllUsers)
);

// Get a single user by ID
router.get(
  '/users/:id',
  validateUserId,
  asyncHandler(getUserById)
);

// Update a user
router.patch(
  '/users/:id',
  validateUserId,
  validateBody(updateUserSchema),
  asyncHandler(updateUser)
);

// Administrative access to all notes
router.get(
  '/notes',
  validatePagination,
  asyncHandler(getAllNotes)
);

// Administrative access to all posts
router.get(
  '/posts',
  validatePagination,
  asyncHandler(getAllPosts)
);

export default router;
