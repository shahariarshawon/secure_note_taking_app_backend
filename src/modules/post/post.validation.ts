import { z } from 'zod';

export const createPostSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title is required')
    .max(150, 'Title cannot exceed 150 characters'),

  content: z
    .string()
    .trim()
    .min(1, 'Content is required')
    .max(10000, 'Content cannot exceed 10000 characters'),
}).strict();

export const updatePostSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1)
    .max(150)
    .optional(),

  content: z
    .string()
    .trim()
    .min(1)
    .max(10000)
    .optional(),
})
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    'At least one field is required'
  );

export const paginationSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export const postIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid post ID');

export const userIdSchema = z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, 'Invalid user ID');

export type CreatePostInput = z.infer<typeof createPostSchema>;
export type UpdatePostInput = z.infer<typeof updatePostSchema>;