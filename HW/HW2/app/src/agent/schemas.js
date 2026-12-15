import { z } from 'zod';

export const reelIdSchema = z
  .string()
  .min(1, 'reelId is required.')
  .max(64, 'reelId must be at most 64 characters.')
  .regex(/^[A-Za-z0-9_-]+$/, 'reelId may only contain letters, digits, hyphens, and underscores.');

export const reelQuerySchema = z
  .object({
    reelId: reelIdSchema,
  })
  .strict();

export const verifiedDataSchema = z
  .object({
    fps: z.number().optional(),
    verticalRecoilDeg: z.number().optional(),
    syncOffsetMs: z.number().optional(),
    deltaSeconds: z.number().optional(),
    summary: z.string().max(200).optional(),
  })
  .strict();

export const appealSchema = z
  .object({
    reelId: reelIdSchema,
    verifiedData: verifiedDataSchema,
    message: z
      .string()
      .trim()
      .min(1, 'Appeal message is required.')
      .max(500, 'Appeal message must be at most 500 characters.'),
  })
  .strict();

export const reelQueryJsonSchema = z.toJSONSchema(reelQuerySchema);
export const appealJsonSchema = z.toJSONSchema(appealSchema);
