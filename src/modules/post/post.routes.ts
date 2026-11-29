import { Router } from 'express';

import {
  createPost,
  getAllPosts,
  getPostById,
  getPostsByUser,
  updatePost,
  deletePost,
} from './post.controller';

import {
  createPostSchema,
  updatePostSchema,
  paginationSchema,
  postIdSchema,
  userIdSchema,
} from './post.validation';

import { authenticate } from '../../middlewares/auth.middleware';

import { validateBody } from '../auth/auth.validation';

import { asyncHandler } from '../../utils/asyncHandler';

const router = Router();

// Validate pagination query
const validatePagination = (
  req: any,
  _res: any,
  next: any
) => {
  const result = paginationSchema.safeParse(req.query);

  if (!result.success) {
    return next(result.error);
  }

  next();
};

// Validate post ID
const validatePostId = (
  req: any,
  _res: any,
  next: any
) => {
  const result = postIdSchema.safeParse(req.params.id);

  if (!result.success) {
    return next(result.error);
  }

  next();
};

// Validate user ID
const validateUserId = (
  req: any,
  _res: any,
  next: any
) => {
  const result = userIdSchema.safeParse(req.params.userId);

  if (!result.success) {
    return next(result.error);
  }

  next();
};

// Public routes
router.get(
  '/',
  validatePagination,
  asyncHandler(getAllPosts)
);

// Keep this route before /:id
router.get(
  '/user/:userId',
  validateUserId,
  validatePagination,
  asyncHandler(getPostsByUser)
);

router.get(
  '/:id',
  validatePostId,
  asyncHandler(getPostById)
);

// Authenticated routes
router.post(
  '/',
  authenticate,
  validateBody(createPostSchema),
  asyncHandler(createPost)
);

router.patch(
  '/:id',
  authenticate,
  validatePostId,
  validateBody(updatePostSchema),
  asyncHandler(updatePost)
);

router.delete(
  '/:id',
  authenticate,
  validatePostId,
  asyncHandler(deletePost)
);

export default router;