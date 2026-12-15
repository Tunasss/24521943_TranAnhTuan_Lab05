import { afterEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { App } from './App';

const MOCK_REELS = [
  {
    _id: 'r1',
    title: 'Sample Clip 1',
    videoUrl: '/sample1.mp4',
    player: 'Himass',
    stage: 'Qualifier A',
    fps: 60.0,
    verticalRecoilDeg: 14.0,
    syncOffsetMs: 0,
    endorsements: 2,
  },
  {
    _id: 'r2',
    title: 'Sample Clip 2',
    videoUrl: '/sample2.mp4',
    player: 'TanVuu',
    stage: 'Grand Final',
    fps: 56.5,
    verticalRecoilDeg: 14.5,
    syncOffsetMs: 4,
    endorsements: 1,
  },
  {
    _id: 'r3',
    title: 'Sample Clip 3',
    videoUrl: '/sample3.mp4',
    player: 'Himass',
    stage: 'Grand Final',
    fps: 52.0,
    verticalRecoilDeg: 16.0,
    syncOffsetMs: 12,
    endorsements: 0,
  },
];

describe('HW1 Telemetry Reels Client', () => {
  const originalFetch = globalThis.fetch;

  afterEach(() => {
    globalThis.fetch = originalFetch;
    vi.restoreAllMocks();
  });

  it('fetches reels with AbortController, renders HUD badges, and filters with useMemo', async () => {
    const user = userEvent.setup();
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => MOCK_REELS,
    });

    render(<App />);

    await waitFor(() => {
      expect(screen.getByText('Sample Clip 1')).toBeInTheDocument();
    });

    expect(screen.getByText('NOMINAL')).toBeInTheDocument();
    expect(screen.getByText('MARGINAL')).toBeInTheDocument();
    expect(screen.getByText('DESYNC')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'TanVuu' }));
    expect(screen.getByRole('button', { name: 'TanVuu' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('Sample Clip 2')).toBeInTheDocument();
    expect(screen.queryByText('Sample Clip 1')).not.toBeInTheDocument();
  });

  it('sends X-Voter-Id on endorse, increments on 200, and announces "Already endorsed" on 409', async () => {
    const user = userEvent.setup();
    let patchCalls = 0;

    globalThis.fetch = vi.fn().mockImplementation(async (url, opts) => {
      if (!opts || !opts.method || opts.method === 'GET') {
        return { ok: true, status: 200, json: async () => [MOCK_REELS[0]] };
      }
      patchCalls += 1;
      expect(opts.headers['X-Voter-Id']).toBeTruthy();
      if (patchCalls === 1) {
        return {
          ok: true,
          status: 200,
          json: async () => ({ ...MOCK_REELS[0], endorsements: 3 }),
        };
      }
      return {
        ok: false,
        status: 409,
        json: async () => ({ error: 'Already endorsed' }),
      };
    });

    render(<App />);
    const endorseBtn = await screen.findByRole('button', { name: /Endorse \(2\)/i });

    await user.click(endorseBtn);
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Endorse \(3\)/i })).toBeInTheDocument();
    });

    await user.click(screen.getByRole('button', { name: /Endorse \(3\)/i }));
    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent('Already endorsed');
    });
    expect(screen.getByRole('button', { name: /Endorse \(3\)/i })).toBeInTheDocument();
  });

  it('toggles ticker pause state with aria-pressed', async () => {
    const user = userEvent.setup();
    globalThis.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => [],
    });

    render(<App />);
    const pauseBtn = screen.getByRole('button', { name: /Pause ticker/i });
    expect(pauseBtn).toHaveAttribute('aria-pressed', 'false');

    await user.click(pauseBtn);
    expect(screen.getByRole('button', { name: /Resume ticker/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
  });
});
