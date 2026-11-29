import { z, type ZodType } from 'zod';
import type { RequestHandler } from 'express';

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, 'Name must contain at least 2 characters')
      .max(80, 'Name cannot exceed 80 characters'),

    email: z
      .string()
      .trim()
      .email('Please provide a valid email address')
      .max(254)
      .transform((value) => value.toLowerCase()),

    password: z
      .string()
      .min(8, 'Password must contain at least 8 characters')
      .max(72, 'Password cannot exceed 72 characters')
      .refine(
        (value) => Buffer.byteLength(value, 'utf8') <= 72,
        'Password is too long'
      ),

    interests: z
      .array(
        z
          .string()
          .trim()
          .min(1)
          .max(40)
      )
      .max(20)
      .optional(),
  })
  .strict();

export const loginSchema = z
  .object({
    email: z
      .string()
      .trim()
      .email('Please provide a valid email address')
      .transform((value) => value.toLowerCase()),

    password: z
      .string()
      .min(1, 'Password is required'),
  })
  .strict();

export type RegisterInput = z.infer<typeof registerSchema>;

export type LoginInput = z.infer<typeof loginSchema>;

export const validateBody = (
  schema: ZodType
): RequestHandler => {
  return (req, _res, next) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      next(error);
    }
  };
};