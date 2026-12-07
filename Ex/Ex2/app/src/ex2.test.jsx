import { act, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { ReelCard } from './components/ReelCard';

describe('Ex2: ReelCard IntersectionObserver and Endorse Wiring', () => {
  let observerCallbacks;
  let observerOptions;
  let disconnectSpy;
  let playSpy;
  let pauseSpy;

  beforeEach(() => {
    observerCallbacks = [];
    observerOptions = [];
    disconnectSpy = vi.fn();

    class MockIntersectionObserver {
      constructor(cb, options) {
        observerCallbacks.push(cb);
        observerOptions.push(options);
      }
      observe() {}
      disconnect() {
        disconnectSpy();
      }
    }

    vi.stubGlobal('IntersectionObserver', MockIntersectionObserver);
    playSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'play')
      .mockImplementation(() => Promise.resolve());
    pauseSpy = vi
      .spyOn(HTMLMediaElement.prototype, 'pause')
      .mockImplementation(() => {});
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('attaches IntersectionObserver at threshold 0.75, plays on enter, pauses on exit, and disconnects on unmount', async () => {
    const reel = {
      _id: '66f000000000000000000001',
      title: 'Handcam Calibration 01',
      videoUrl: 'https://example.com/sample.mp4',
      fps: 60,
      verticalRecoilDeg: 14.2,
      endorsements: 4,
    };

    const { container, unmount } = render(<ReelCard reel={reel} onEndorse={vi.fn()} />);
    const video = container.querySelector('video');
    expect(video.muted).toBe(true);
    expect(video.hasAttribute('playsinline')).toBe(true);
    expect(observerOptions[0]).toEqual({ threshold: 0.75 });

    await act(async () => {
      observerCallbacks[0]([{ isIntersecting: true }]);
    });
    expect(playSpy).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('button', { name: /pause handcam calibration 01/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );

    await act(async () => {
      observerCallbacks[0]([{ isIntersecting: false }]);
    });
    expect(pauseSpy).toHaveBeenCalledTimes(1);

    unmount();
    expect(disconnectSpy).toHaveBeenCalledTimes(1);
  });

  it('updates endorsement count from server PATCH response', async () => {
    const user = userEvent.setup();
    const initialReels = [
      {
        _id: '66f000000000000000000010',
        title: 'API Telemetry Reel',
        videoUrl: 'https://example.com/sample.mp4',
        fps: 60,
        verticalRecoilDeg: 14.0,
        endorsements: 10,
      },
    ];

    const fetchMock = vi.fn(async (url, init) => {
      if (init?.method === 'PATCH') {
        return {
          ok: true,
          json: async () => ({ ...initialReels[0], endorsements: 11 }),
        };
      }
      return {
        ok: true,
        json: async () => initialReels,
      };
    });

    vi.stubGlobal('fetch', fetchMock);

    render(<App apiBaseUrl="http://localhost:5000" />);

    await waitFor(() => {
      expect(screen.getByTestId('endorse-count-66f000000000000000000010')).toHaveTextContent('10');
    });

    await user.click(screen.getByRole('button', { name: /endorse api telemetry reel/i }));

    await waitFor(() => {
      expect(screen.getByTestId('endorse-count-66f000000000000000000010')).toHaveTextContent('11');
    });

    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:5000/api/v2/reels/66f000000000000000000010/endorse',
      { method: 'PATCH' }
    );
  });
});
