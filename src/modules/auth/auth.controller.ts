import type {
  Request,
  Response,
  NextFunction,
  RequestHandler,
} from 'express';

import { AuthService } from './auth.service';

import { setAuthCookie, clearAuthCookie } from '../../utils/authCookie';

import { AppError } from '../../utils/AppError';

import type {
  RegisterInput,
  LoginInput,
} from './auth.validation';

export const register = async (
  req: Request,
  res: Response,
  _next: NextFunction
): Promise<void> => {
  const result = await AuthService.register(
    req.body as RegisterInput
  );

  setAuthCookie(res, result.token);

  res.status(201).json({
    success: true,
    message: 'Registration successful',
    data: {
      user: result.user,
    },
  });
};

export const login = async (
  req: Request,
  res: Response,
  _next: NextFunction
): Promise<void> => {
  const result = await AuthService.login(
    req.body as LoginInput
  );

  setAuthCookie(res, result.token);

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: {
      user: result.user,
    },
  });
};

export const logout: RequestHandler = (_req, res) => {
  clearAuthCookie(res);

  res.status(200).json({
    success: true,
    message: 'Logout successful',
  });
};

export const me = async (
  req: Request,
  res: Response,
  _next: NextFunction
): Promise<void> => {
  if (!req.user) {
    throw new AppError(401, 'You are not authenticated');
  }

  res.status(200).json({
    success: true,
    message: 'User profile retrieved successfully',
    data: {
      user: req.user,
    },
  });
};