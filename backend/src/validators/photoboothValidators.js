import { z } from 'zod';

export const createSessionSchema = z.object({
  layout: z.enum(['2-frame', '3-frame', '4-frame', 'custom']).default('4-frame'),
  templateId: z.string().optional(),
  metadata: z.record(z.any()).optional()
});

export const uploadPhotoSchema = z.object({
  sessionId: z.string().min(1, 'Session ID is required'),
  filterUsed: z.enum(['normal', 'vintage', 'grayscale', 'warm', 'cool', 'blur', 'glow', 'custom']).default('normal'),
  layoutIndex: z.coerce.number().int().nonnegative().optional(),
  tags: z.string().optional()
});
