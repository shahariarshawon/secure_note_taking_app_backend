import { z } from 'zod';

export const updateProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, 'Name must contain at least 2 characters')
    .max(100, 'Name cannot exceed 100 characters')
    .optional(),

  interests: z
    .array(
      z.string()
        .trim()
        .min(1, 'Interest cannot be empty')
        .max(50, 'Interest cannot exceed 50 characters')
    )
    .max(20, 'You can add at most 20 interests')
    .refine(
      (interests) =>
        new Set(interests.map((interest) => interest.toLowerCase())).size === interests.length,
      'Duplicate interests are not allowed'
    )
    .optional(),
})
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    'At least one field is required'
  );

export type UpdateProfileInput = z.infer<
  typeof updateProfileSchema
>;