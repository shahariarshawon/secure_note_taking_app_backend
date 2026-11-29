import type {
  Request,
  Response,
} from 'express';

import { PostService } from './post.service';

import type {
  CreatePostInput,
  UpdatePostInput,
} from './post.validation';

// Create post
export const createPost = async (
  req: Request,
  res: Response
): Promise<void> => {
  const post = await PostService.createPost(
    req.user!.id,
    req.body as CreatePostInput
  );

  res.status(201).json({
    success: true,
    message: 'Post created successfully',
    data: { post },
  });
};

// Get all public posts
export const getAllPosts = async (
  req: Request,
  res: Response
): Promise<void> => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const result = await PostService.getAllPosts(
    page,
    limit
  );

  res.status(200).json({
    success: true,
    message: 'Posts retrieved successfully',
    data: result,
  });
};

// Get one public post
export const getPostById = async (
  req: Request,
  res: Response
): Promise<void> => {
  const post = await PostService.getPostById(
    String(req.params.id)
  );

  res.status(200).json({
    success: true,
    message: 'Post retrieved successfully',
    data: { post },
  });
};

// Get posts by user
export const getPostsByUser = async (
  req: Request,
  res: Response
): Promise<void> => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const result = await PostService.getPostsByUser(
    String(req.params.userId),
    page,
    limit
  );

  res.status(200).json({
    success: true,
    message: 'User posts retrieved successfully',
    data: result,
  });
};

// Update own post
export const updatePost = async (
  req: Request,
  res: Response
): Promise<void> => {
  const post = await PostService.updatePost(
    req.user!.id,
    String(req.params.id),
    req.body as UpdatePostInput
  );

  res.status(200).json({
    success: true,
    message: 'Post updated successfully',
    data: { post },
  });
};

// Delete own post
export const deletePost = async (
  req: Request,
  res: Response
): Promise<void> => {
  await PostService.deletePost(
    req.user!.id,
    String(req.params.id)
  );

  res.status(200).json({
    success: true,
    message: 'Post deleted successfully',
  });
};