import crypto from 'node:crypto';
import mongoose from 'mongoose';
import request from 'supertest';
import { MongoMemoryServer } from 'mongodb-memory-server';
import { afterAll, beforeAll, beforeEach, describe, expect, it } from 'vitest';
import app from './app.js';
import { EvidenceReel } from './models/EvidenceReel.js';
import { AppealSignature } from './models/AppealSignature.js';
import { SEED_REELS } from './scripts/seed.js';

let mongod;

beforeAll(async () => {
  process.env.VOTER_HASH_SECRET = 'hw1-vitest-secret-key-2026';
  mongod = await MongoMemoryServer.create();
  await mongoose.connect(mongod.getUri());
  await AppealSignature.init();
}, 60000);

beforeEach(async () => {
  await AppealSignature.deleteMany({});
  await EvidenceReel.deleteMany({});
});

afterAll(async () => {
  await mongoose.disconnect();
  if (mongod) {
    await mongod.stop();
  }
});

describe('HW1 Idempotent Atomic Endorsement API', () => {
  it('enforces 1 x 200 and 19 x 409 for 20 concurrent requests with the same voterId', async () => {
    const [reel] = await EvidenceReel.insertMany([SEED_REELS[0]]);
    const sameVoter = crypto.randomUUID();

    const results = await Promise.all(
      Array.from({ length: 20 }, () =>
        request(app)
          .patch(`/api/v2/reels/${reel._id}/endorse`)
          .set('X-Voter-Id', sameVoter)
      )
    );

    expect(results.filter((r) => r.status === 200)).toHaveLength(1);
    expect(results.filter((r) => r.status === 409)).toHaveLength(19);

    const refreshed = await EvidenceReel.findById(reel._id).lean();
    const sigCount = await AppealSignature.countDocuments({ reelId: reel._id });
    expect(refreshed.endorsements).toBe(1);
    expect(sigCount).toBe(1);
  });

  it('increments by exactly 30 for 30 concurrent distinct voters and supports POST /signatures', async () => {
    const [reel] = await EvidenceReel.insertMany([SEED_REELS[1]]);

    const results = await Promise.all(
      Array.from({ length: 30 }, (_, idx) => {
        const req =
          idx % 2 === 0
            ? request(app).patch(`/api/v2/reels/${reel._id}/endorse`)
            : request(app).post(`/api/v2/reels/${reel._id}/signatures`);
        return req.set('X-Voter-Id', crypto.randomUUID());
      })
    );

    expect(results.every((r) => r.status === 200)).toBe(true);
    const refreshed = await EvidenceReel.findById(reel._id).lean();
    const sigCount = await AppealSignature.countDocuments({ reelId: reel._id });
    expect(refreshed.endorsements).toBe(30);
    expect(sigCount).toBe(30);
  });

  it('returns 400 for missing/invalid X-Voter-Id or invalid ObjectId, and 404 for nonexistent reel', async () => {
    const [reel] = await EvidenceReel.insertMany([SEED_REELS[0]]);

    const missingHeader = await request(app).patch(`/api/v2/reels/${reel._id}/endorse`);
    expect(missingHeader.status).toBe(400);

    const badHeader = await request(app)
      .patch(`/api/v2/reels/${reel._id}/endorse`)
      .set('X-Voter-Id', 'bad-uuid');
    expect(badHeader.status).toBe(400);

    const badObjectId = await request(app)
      .patch('/api/v2/reels/not-an-objectid/endorse')
      .set('X-Voter-Id', crypto.randomUUID());
    expect(badObjectId.status).toBe(400);

    const missingReel = await request(app)
      .patch(`/api/v2/reels/${new mongoose.Types.ObjectId()}/endorse`)
      .set('X-Voter-Id', crypto.randomUUID());
    expect(missingReel.status).toBe(404);
  });
});
