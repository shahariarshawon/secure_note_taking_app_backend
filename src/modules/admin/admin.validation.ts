import { z } from 'zod';

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const userIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid user ID');

export const updateUserSchema = z.object({
  status: z.enum(['active', 'deactivated']).optional(),
  role: z.enum(['user', 'admin']).optional(),
})
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    'At least one field is required'
  );

export type UpdateUserInput = z.infer<typeof updateUserSchema>;