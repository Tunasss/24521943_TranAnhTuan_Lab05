import { describe, expect, it } from 'vitest';
import { sanitizeUntrustedText } from './sanitize';
import { appealSchema, reelQuerySchema } from './schemas';

describe('sanitizeUntrustedText', () => {
  it('removes zero-width, control, and Unicode bidi override characters', () => {
    const hostile = 'Hello\u200B\u200F\u202Eworld\u2066!\u0007   test\n\tline';
    expect(sanitizeUntrustedText(hostile)).toBe('Helloworld! test line');
  });

  it('truncates text longer than 500 characters', () => {
    const longText = 'a'.repeat(650);
    expect(sanitizeUntrustedText(longText)).toHaveLength(500);
  });

  it('coerces non-string values safely and preserves normal text', () => {
    expect(sanitizeUntrustedText(12345)).toBe('12345');
    expect(sanitizeUntrustedText(null)).toBe('');
    expect(sanitizeUntrustedText(undefined)).toBe('');
    expect(sanitizeUntrustedText('Normal telemetry note (60 FPS).')).toBe(
      'Normal telemetry note (60 FPS).'
    );
  });
});

describe('Zod .strict() schemas', () => {
  it('accepts valid reelId and rejects bad characters or extra fields', () => {
    expect(reelQuerySchema.safeParse({ reelId: 'reel_himass_01' }).success).toBe(true);
    expect(reelQuerySchema.safeParse({ reelId: 'reel; DROP TABLE' }).success).toBe(false);
    expect(reelQuerySchema.safeParse({ reelId: 'reel_himass_01', extra: true }).success).toBe(
      false
    );
  });

  it('validates appealSchema strictly and rejects unknown fields or oversized message', () => {
    const valid = appealSchema.safeParse({
      reelId: 'reel_himass_01',
      verifiedData: { fps: 60.0, deltaSeconds: 3 },
      message: 'Please review the attached telemetry sample.',
    });
    expect(valid.success).toBe(true);

    const extraField = appealSchema.safeParse({
      reelId: 'reel_himass_01',
      verifiedData: { fps: 60.0 },
      message: 'Hello',
      isAdmin: true,
    });
    expect(extraField.success).toBe(false);

    const tooLong = appealSchema.safeParse({
      reelId: 'reel_himass_01',
      verifiedData: {},
      message: 'x'.repeat(501),
    });
    expect(tooLong.success).toBe(false);
  });
});
