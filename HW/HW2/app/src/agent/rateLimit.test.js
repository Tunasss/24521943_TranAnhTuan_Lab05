import { describe, expect, it } from 'vitest';
import { createRateLimiter } from './rateLimit';

describe('createRateLimiter (60s window, max 100 calls)', () => {
  it('permits 100 calls within 60 seconds and rejects the 101st call', () => {
    let clock = 1_000_000;
    const limiter = createRateLimiter({ maxCalls: 100, windowMs: 60_000, now: () => clock });

    for (let i = 0; i < 100; i += 1) {
      limiter.consume('queryEvidenceTelemetry');
    }

    expect(() => limiter.consume('queryEvidenceTelemetry')).toThrow(/Rate limit exceeded/i);

    clock += 60_001;
    expect(() => limiter.consume('queryEvidenceTelemetry')).not.toThrow();
  });
});
