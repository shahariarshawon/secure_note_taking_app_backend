import type { RequestHandler } from 'express';

import { User } from '../models/user.model';

import { verifyAccessToken } from '../utils/jwt';

import { AUTH_COOKIE_NAME } from '../utils/authCookie';

import { AppError } from '../utils/AppError';

import { asyncHandler } from '../utils/asyncHandler';

import type { UserRole } from '../models/user.model';

export const authenticate = asyncHandler(
  async (req, _res, next) => {
    const token = req.cookies?.[AUTH_COOKIE_NAME];

    if (!token) {
      throw new AppError(401, 'Authentication required');
    }

    let decoded;

    try {
      decoded = verifyAccessToken(token);
    } catch {
      throw new AppError(401, 'Invalid or expired authentication token');
    }

    const user = await User.findById(decoded.sub).select(
      '_id name email role interests status'
    );

    if (!user) {
      throw new AppError(401, 'User not found');
    }

    if (user.status !== 'active') {
      throw new AppError(403, 'Your account has been deactivated');
    }

    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      interests: user.interests,
      status: user.status,
    };

    next();
  }
);

// Reusable role-based authorization middleware.
// Admin module will use this in a later phase.
export const authorizeRoles = (
  ...allowedRoles: UserRole[]
): RequestHandler => {
  return (req, _res, next) => {
    if (!req.user) {
      return next(
        new AppError(401, 'Authentication required')
      );
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new AppError(403, 'You do not have permission to access this resource')
      );
    }

    next();
  };
};