import { z } from 'zod';

export const updateProfileSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters').optional(),
    avatarUrl: z.string().url('Invalid URL format').optional(),
  }).strict(), // .strict() prevents users from trying to update fields like `role` or `id`
});
