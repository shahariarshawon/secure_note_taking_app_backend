import type { ErrorRequestHandler } from 'express';

import { ZodError } from 'zod';

import { AppError } from '../utils/AppError';

export const errorHandler: ErrorRequestHandler = (
  error,
  _req,
  res,
  _next
) => {
  // Zod validation errors
  if (error instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      })),
    });

    return;
  }

  // MongoDB duplicate key errors
  if (error?.code === 11000) {
    res.status(409).json({
      success: false,
      message: 'A record with this value already exists',
    });

    return;
  }

  // Mongoose validation errors
  if (error?.name === 'ValidationError') {
    res.status(400).json({
      success: false,
      message: 'Database validation failed',
    });

    return;
  }

  // Custom application errors
  if (error instanceof AppError) {
    res.status(error.statusCode).json({
      success: false,
      message: error.message,
    });

    return;
  }

  // Unexpected server errors
  console.error(error);

  res.status(500).json({
    success: false,
    message: 'Internal server error',
  });
};