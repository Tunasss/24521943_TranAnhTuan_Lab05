import { EventEmitter } from 'node:events';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from './app.js';
import { CHAT_EVENT_NAME, startMessageChangeStream } from './changeStream.js';
import { createVerifyFirebaseToken } from './middleware/verifyFirebaseToken.js';

describe('Ex3: Express 5 Firebase Token Guard and Messages API', () => {
  it('returns 401 when Authorization Bearer token is missing', async () => {
    const authMiddleware = createVerifyFirebaseToken(vi.fn());
    const app = createApp({
      MessageModel: { create: vi.fn(), find: vi.fn() },
      authMiddleware,
    });

    const res = await request(app)
      .post('/api/messages')
      .send({ roomId: 'community-appeal-hub', text: 'Hello' });

    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/missing token/i);
  });

  it('returns 401 when Firebase ID token verification fails', async () => {
    const authMiddleware = createVerifyFirebaseToken(
      vi.fn().mockRejectedValue(new Error('Invalid JWT'))
    );
    const app = createApp({
      MessageModel: { create: vi.fn(), find: vi.fn() },
      authMiddleware,
    });

    const res = await request(app)
      .post('/api/messages')
      .set('Authorization', 'Bearer bad-token')
      .send({ roomId: 'community-appeal-hub', text: 'Hello' });

    expect(res.status).toBe(401);
    expect(res.body.error).toMatch(/unauthorized/i);
  });

  it('persists message using senderUid strictly from req.user and ignores spoofed body senderUid', async () => {
    const authMiddleware = createVerifyFirebaseToken(
      vi.fn().mockResolvedValue({ uid: 'verified-uid-42', name: 'Tran Anh Tuan' })
    );
    const createMock = vi.fn(async (payload) => ({
      _id: 'msg-001',
      ...payload,
      createdAt: '2026-12-07T10:00:00.000Z',
    }));

    const app = createApp({
      MessageModel: { create: createMock, find: vi.fn() },
      authMiddleware,
    });

    const res = await request(app)
      .post('/api/messages')
      .set('Authorization', 'Bearer valid-token')
      .send({
        roomId: 'community-appeal-hub',
        senderUid: 'spoofed-attacker-uid',
        text: 'Telemetry verified at 60fps',
      });

    expect(res.status).toBe(201);
    expect(createMock).toHaveBeenCalledWith(
      expect.objectContaining({
        roomId: 'community-appeal-hub',
        senderUid: 'verified-uid-42',
        senderName: 'Tran Anh Tuan',
        text: 'Telemetry verified at 60fps',
      })
    );
  });
});

describe('Ex3: MongoDB Change Stream Broadcast and Reconnect Recovery', () => {
  it('broadcasts inserted messages to Pusher and recovers after stream error', async () => {
    vi.useFakeTimers();

    const streams = [];
    const MessageModel = {
      watch: vi.fn(() => {
        const emitter = new EventEmitter();
        emitter.close = vi.fn().mockResolvedValue(undefined);
        streams.push(emitter);
        return emitter;
      }),
    };

    const pusherClient = {
      trigger: vi.fn().mockResolvedValue(undefined),
    };

    const logger = {
      error: vi.fn(),
      warn: vi.fn(),
    };

    const controller = startMessageChangeStream({
      MessageModel,
      pusherClient,
      baseDelayMs: 50,
      maxRetries: 3,
      logger,
    });

    expect(MessageModel.watch).toHaveBeenCalledTimes(1);

    // Emit normal insert event
    streams[0].emit('change', {
      _id: { _data: 'token-1' },
      fullDocument: {
        _id: 'doc-1',
        roomId: 'community-appeal-hub',
        senderUid: 'u1',
        senderName: 'Analyst',
        role: 'analyst',
        text: 'First live message',
        createdAt: '2026-12-07T10:00:00.000Z',
      },
    });

    expect(pusherClient.trigger).toHaveBeenCalledWith(
      'room-community-appeal-hub',
      CHAT_EVENT_NAME,
      expect.objectContaining({
        _id: 'doc-1',
        text: 'First live message',
      })
    );

    // Simulate network drop error -> reconnectChangeStream should reopen watch()
    streams[0].emit('error', new Error('Network interrupted'));
    expect(streams[0].close).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(60);
    expect(MessageModel.watch).toHaveBeenCalledTimes(2);
    expect(MessageModel.watch).toHaveBeenLastCalledWith(
      [{ $match: { operationType: 'insert' } }],
      { resumeAfter: { _data: 'token-1' } }
    );

    // Recovered stream broadcasts new message
    streams[1].emit('change', {
      _id: { _data: 'token-2' },
      fullDocument: {
        _id: 'doc-2',
        roomId: 'tactical-review',
        senderUid: 'u2',
        senderName: 'Reviewer',
        role: 'member',
        text: 'Post-recovery message',
        createdAt: '2026-12-07T10:01:00.000Z',
      },
    });

    expect(pusherClient.trigger).toHaveBeenCalledWith(
      'room-tactical-review',
      CHAT_EVENT_NAME,
      expect.objectContaining({
        _id: 'doc-2',
        text: 'Post-recovery message',
      })
    );

    controller.stop();
    vi.useRealTimers();
  });
});
