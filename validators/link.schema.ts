import { z } from "zod";

export const createLinkSchema = z.object({
  originalUrl: z
    .string()
    .url("Please enter a valid URL (including http:// or https://)")
    .min(1, "URL is required"),
  customAlias: z
    .string()
    .optional()
    .refine((val) => !val || /^[a-zA-Z0-9_-]{3,30}$/.test(val), {
      message: "Alias must be 3-30 characters long and contain only letters, numbers, hyphens, and underscores",
    }),
  title: z.string().max(100, "Title cannot exceed 100 characters").optional(),
  description: z.string().max(255, "Description cannot exceed 255 characters").optional(),
  expiresAt: z.string().optional().nullable(),
  password: z.string().optional().nullable(),
});

export const updateLinkSchema = createLinkSchema.partial().extend({
  isActive: z.boolean().optional(),
});

export const verifyPasswordSchema = z.object({
  password: z.string().min(1, "Password is required"),
});

export const bulkDeleteSchema = z.object({
  ids: z.array(z.string()).min(1, "At least one link ID is required"),
});

export type CreateLinkInput = z.infer<typeof createLinkSchema>;
export type UpdateLinkInput = z.infer<typeof updateLinkSchema>;
export type VerifyPasswordInput = z.infer<typeof verifyPasswordSchema>;
export type BulkDeleteInput = z.infer<typeof bulkDeleteSchema>;
