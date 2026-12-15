import { describe, expect, it } from 'vitest';
import { getBadgeState } from './telemetry';

describe('getBadgeState(fps)', () => {
  it('returns NOMINAL for 60 and 59.4', () => {
    expect(getBadgeState(60)).toBe('NOMINAL');
    expect(getBadgeState(59.4)).toBe('NOMINAL');
  });

  it('returns MARGINAL for 59.39 and 55', () => {
    expect(getBadgeState(59.39)).toBe('MARGINAL');
    expect(getBadgeState(55)).toBe('MARGINAL');
  });

  it('returns DESYNC for 54.99', () => {
    expect(getBadgeState(54.99)).toBe('DESYNC');
  });
});
