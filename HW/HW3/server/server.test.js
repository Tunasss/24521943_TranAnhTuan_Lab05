import { EventEmitter } from 'node:events';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';
import { createApp } from './app.js';
import { startPerRoomChangeStreams } from './changeStream.js';
import { Message } from './models/Message.js';
import { ROOMS } from './rooms.js';

let mongod;

const testApp = createApp({
  tokenVerifier: async (token) => {
    if (token === 'valid-token-alice') {
      return { uid: 'uid-alice-secret', name: 'Alice Nguyen', role: 'reviewer' };
    }
    throw new Error('Firebase internal signature verification failure details');
  },
});

beforeAll(async () => {
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
}, 60000);

beforeEach(async () => {
  await Message.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) {
    await mongod.stop();
  }
});

describe('HW3 Auth Guard, Room Whitelist, and Per-Room Change Streams', () => {
  it('exposes public GET /health returning 200 without authentication', async () => {
    const res = await request(testApp).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.rooms).toEqual(ROOMS);
  });

  it('returns 401 when Authorization token is missing or invalid without leaking internal error details', async () => {
    const noToken = await request(testApp).get('/api/messages?roomId=appeal-hub');
    expect(noToken.status).toBe(401);

    const fakeToken = await request(testApp)
      .post('/api/messages')
      .set('Authorization', 'Bearer forged-token')
      .send({ roomId: 'appeal-hub', text: 'Attempt' });

    expect(fakeToken.status).toBe(401);
    expect(fakeToken.body.error).not.toContain('Firebase internal signature');
  });

  it('returns 400 for non-whitelisted rooms and derives senderUid/senderName strictly from req.user', async () => {
    const badGet = await request(testApp)
      .get('/api/messages?roomId=secret-room')
      .set('Authorization', 'Bearer valid-token-alice');
    expect(badGet.status).toBe(400);

    const badPost = await request(testApp)
      .post('/api/messages')
      .set('Authorization', 'Bearer valid-token-alice')
      .send({ roomId: 'secret-room', text: 'Hello' });
    expect(badPost.status).toBe(400);

    const postRes = await request(testApp)
      .post('/api/messages')
      .set('Authorization', 'Bearer valid-token-alice')
      .send({
        roomId: 'appeal-hub',
        text: 'Verified room message',
        senderUid: 'spoofed-uid',
        senderName: 'Spoofed Name',
      });

    expect(postRes.status).toBe(201);
    expect(postRes.body.senderName).toBe('Alice Nguyen');
    expect(postRes.body).not.toHaveProperty('senderUid');

    const stored = await Message.findById(postRes.body._id).lean();
    expect(stored.senderUid).toBe('uid-alice-secret');
    expect(stored.senderName).toBe('Alice Nguyen');
  });

  it('opens per-room Change Streams, broadcasts without senderUid, isolates rooms, and recovers after error', async () => {
    const createdStreams = [];
    const fakeModel = {
      watch: vi.fn((pipeline) => {
        const stream = new EventEmitter();
        stream.pipeline = pipeline;
        stream.close = vi.fn();
        createdStreams.push(stream);
        return stream;
      }),
    };

    const pusher = { trigger: vi.fn().mockResolvedValue(undefined) };
    const silentLogger = { warn: vi.fn(), error: vi.fn() };

    const handle = startPerRoomChangeStreams({
      pusher,
      model: fakeModel,
      rooms: ROOMS,
      maxRetries: 2,
      baseDelayMs: 10,
      logger: silentLogger,
    });

    expect(fakeModel.watch).toHaveBeenCalledTimes(2);
    expect(createdStreams[0].pipeline[0].$match['fullDocument.roomId']).toBe('appeal-hub');
    expect(createdStreams[1].pipeline[0].$match['fullDocument.roomId']).toBe('hen-ho');

    // Emit insert in appeal-hub -> must only trigger room-appeal-hub without senderUid
    createdStreams[0].emit('change', {
      _id: { _data: 'resume-1' },
      fullDocument: {
        _id: 'msg-1',
        roomId: 'appeal-hub',
        senderUid: 'uid-alice-secret',
        senderName: 'Alice Nguyen',
        role: 'reviewer',
        text: 'Hello Appeal Hub',
        createdAt: '2026-12-15T12:00:00.000Z',
      },
    });

    expect(pusher.trigger).toHaveBeenCalledTimes(1);
    const [channel, eventName, payload] = pusher.trigger.mock.calls[0];
    expect(channel).toBe('room-appeal-hub');
    expect(eventName).toBe('chat-message');
    expect(payload).not.toHaveProperty('senderUid');
    expect(payload.text).toBe('Hello Appeal Hub');

    // Simulate stream error on hen-ho -> should reconnect automatically
    createdStreams[1].emit('error', new Error('Transient drop'));
    await new Promise((r) => setTimeout(r, 35));
    expect(fakeModel.watch).toHaveBeenCalledTimes(3);

    await handle.stop();
  });
});
