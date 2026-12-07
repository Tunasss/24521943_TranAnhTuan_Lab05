import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { useEvidenceMcp } from './hooks/useEvidenceMcp';
import { useWebMcpChatTools } from './hooks/useWebMcpChatTools';

describe('Ex3: Zero-Leak WebSocket Hook Across 25 Messages and Room Switch', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('maintains exactly 1 WebSocket across 25 incoming messages and cleanly tears down on room change', async () => {
    const user = userEvent.setup();
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => ({
        ok: true,
        json: async () => [],
      }))
    );

    const instances = [];
    class FakePusher {
      constructor(key, opts) {
        this.key = key;
        this.opts = opts;
        this.handlers = new Map();
        this.unbindAll = vi.fn();
        this.unsubscribe = vi.fn();
        this.disconnect = vi.fn();
        this.subscribedChannels = [];
        instances.push(this);
      }

      subscribe(channelName) {
        this.subscribedChannels.push(channelName);
        return {
          bind: (eventName, cb) => {
            this.handlers.set(eventName, cb);
          },
          unbind_all: () => this.unbindAll(),
        };
      }
    }

    const { unmount } = render(
      <App
        apiBaseUrl="http://localhost:5001"
        realtimeOptions={{
          pusherKey: 'test-key',
          pusherCluster: 'ap1',
          PusherClient: FakePusher,
        }}
      />
    );

    expect(instances).toHaveLength(1);
    expect(instances[0].subscribedChannels).toEqual(['room-community-appeal-hub']);

    // Simulate 25 incoming chat messages + 1 duplicate _id
    const handler = instances[0].handlers.get('chat-message');
    expect(typeof handler).toBe('function');

    await act(async () => {
      for (let i = 1; i <= 25; i += 1) {
        handler({
          _id: `msg-${i}`,
          roomId: 'community-appeal-hub',
          senderName: `User ${i}`,
          role: 'member',
          text: `Live frame message #${i}`,
        });
      }
      // Duplicate message must be deduplicated
      handler({
        _id: 'msg-25',
        roomId: 'community-appeal-hub',
        senderName: 'User 25',
        role: 'member',
        text: 'Live frame message #25',
      });
    });

    // Critical Lab 5 invariant: STILL exactly 1 Pusher WebSocket instance!
    expect(instances).toHaveLength(1);
    expect(screen.getAllByText(/Live frame message #/)).toHaveLength(25);

    // Switch room -> old socket must unbind, unsubscribe, and disconnect; 1 new socket opens
    await user.click(screen.getByRole('button', { name: /Tactical Review Room/i }));

    expect(instances[0].unbindAll).toHaveBeenCalledTimes(1);
    expect(instances[0].unsubscribe).toHaveBeenCalledWith('room-community-appeal-hub');
    expect(instances[0].disconnect).toHaveBeenCalledTimes(1);
    expect(instances).toHaveLength(2);
    expect(instances[1].subscribedChannels).toEqual(['room-tactical-review']);

    // Unmount cleans up the second room socket
    unmount();
    expect(instances[1].unbindAll).toHaveBeenCalledTimes(1);
    expect(instances[1].unsubscribe).toHaveBeenCalledWith('room-tactical-review');
    expect(instances[1].disconnect).toHaveBeenCalledTimes(1);
  });
});

describe('Ex3: WebMCP Read-Only Tool and Consent-Gated Mutating Tool', () => {
  afterEach(() => {
    delete navigator.modelContext;
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('registers searchEvidenceClips with readOnlyHint: true and unregisters on unmount', async () => {
    const registered = new Map();
    const unregisterSpy = vi.fn((name) => registered.delete(name));

    Object.defineProperty(navigator, 'modelContext', {
      configurable: true,
      writable: true,
      value: {
        registerTool: vi.fn((tool) => registered.set(tool.name, tool)),
        unregisterTool: unregisterSpy,
      },
    });

    function EvidenceMcpHost() {
      useEvidenceMcp(true);
      return null;
    }

    const { unmount } = render(<EvidenceMcpHost />);
    const tool = registered.get('searchEvidenceClips');
    expect(tool).toBeDefined();
    expect(tool.readOnlyHint).toBe(true);

    const result = await tool.execute({ player: 'Himass' });
    expect(result.count).toBeGreaterThan(0);
    expect(result.clips.every((clip) => clip.player === 'Himass')).toBe(true);

    unmount();
    expect(unregisterSpy).toHaveBeenCalledWith('searchEvidenceClips');
  });

  it('enforces client.requestUserInteraction consent gate before sending POST /api/messages', async () => {
    const registered = new Map();
    const unregisterSpy = vi.fn((name) => registered.delete(name));

    Object.defineProperty(navigator, 'modelContext', {
      configurable: true,
      writable: true,
      value: {
        registerTool: vi.fn((tool) => registered.set(tool.name, tool)),
        unregisterTool: unregisterSpy,
      },
    });

    const fetchMock = vi.fn(async () => ({
      ok: true,
      json: async () => ({
        _id: 'saved-1',
        roomId: 'community-appeal-hub',
        text: 'Verified appeal',
        role: 'agent-assisted',
      }),
    }));
    vi.stubGlobal('fetch', fetchMock);

    function ChatMcpHost() {
      useWebMcpChatTools({
        apiBaseUrl: 'http://localhost:5001',
        getToken: async () => 'mock-firebase-jwt',
        enabled: true,
      });
      return null;
    }

    const { unmount } = render(<ChatMcpHost />);
    const tool = registered.get('sendSupportMessage');
    expect(tool).toBeDefined();
    expect(tool.readOnlyHint).toBe(false);

    // 1. Invalid empty input is rejected before consent or fetch
    await expect(
      tool.execute({ roomId: '', message: '' }, { requestUserInteraction: vi.fn() })
    ).rejects.toThrow(/Invalid roomId/i);
    expect(fetchMock).not.toHaveBeenCalled();

    // 2. Denied human consent throws error and dispatches ZERO network requests
    const denyClient = {
      requestUserInteraction: vi.fn().mockResolvedValue(false),
    };
    await expect(
      tool.execute({ roomId: 'community-appeal-hub', message: 'Appeal draft' }, denyClient)
    ).rejects.toThrow(/canceled by user/i);
    expect(denyClient.requestUserInteraction).toHaveBeenCalledTimes(1);
    expect(fetchMock).not.toHaveBeenCalled();

    // 3. Approved human consent posts message with Bearer token
    const approveClient = {
      requestUserInteraction: vi.fn().mockResolvedValue(true),
    };
    const saved = await tool.execute(
      { roomId: 'community-appeal-hub', message: 'Verified appeal' },
      approveClient
    );
    expect(approveClient.requestUserInteraction).toHaveBeenCalledTimes(1);
    expect(fetchMock).toHaveBeenCalledWith(
      'http://localhost:5001/api/messages',
      expect.objectContaining({
        method: 'POST',
        headers: expect.objectContaining({
          Authorization: 'Bearer mock-firebase-jwt',
        }),
      })
    );
    expect(saved._id).toBe('saved-1');

    unmount();
    expect(unregisterSpy).toHaveBeenCalledWith('sendSupportMessage');
  });
});
