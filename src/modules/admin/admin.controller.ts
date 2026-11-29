import type {
  Request,
  Response,
} from 'express';

import { AdminService } from './admin.service';

import type {
  UpdateUserInput,
} from './admin.validation';

// Get all users
export const getAllUsers = async (
  req: Request,
  res: Response
): Promise<void> => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const result = await AdminService.getAllUsers(
    page,
    limit
  );

  res.status(200).json({
    success: true,
    message: 'Users retrieved successfully',
    data: result,
  });
};

// Get one user
export const getUserById = async (
  req: Request,
  res: Response
): Promise<void> => {
  const user = await AdminService.getUserById(
    String(req.params.id)
  );

  res.status(200).json({
    success: true,
    message: 'User retrieved successfully',
    data: { user },
  });
};

// Update user status or role
export const updateUser = async (
  req: Request,
  res: Response
): Promise<void> => {
  const user = await AdminService.updateUser(
    String(req.params.id),
    req.body as UpdateUserInput
  );

  res.status(200).json({
    success: true,
    message: 'User updated successfully',
    data: { user },
  });
};

// Get all notes
export const getAllNotes = async (
  req: Request,
  res: Response
): Promise<void> => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const result = await AdminService.getAllNotes(
    page,
    limit
  );

  res.status(200).json({
    success: true,
    message: 'All notes retrieved successfully',
    data: result,
  });
};

// Get all posts
export const getAllPosts = async (
  req: Request,
  res: Response
): Promise<void> => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const result = await AdminService.getAllPosts(
    page,
    limit
  );

  res.status(200).json({
    success: true,
    message: 'All posts retrieved successfully',
    data: result,
  });
};

// Get users grouped by interests
export const getUsersGroupedByInterests = async (
  req: Request,
  res: Response
): Promise<void> => {
  const page = Number(req.query.page) || 1;
  const limit = Number(req.query.limit) || 10;

  const result = await AdminService.getUsersGroupedByInterests(
    page,
    limit
  );

  res.status(200).json({
    success: true,
    message: 'Users grouped by interests retrieved successfully',
    data: result,
  });
};