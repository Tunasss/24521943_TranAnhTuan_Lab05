import mongoose from 'mongoose';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { createApp } from './app.js';
import { EvidenceReel } from './models/EvidenceReel.js';

function createAtomicInMemoryReelModel(initialDocs) {
  const store = new Map(initialDocs.map((doc) => [String(doc._id), { ...doc }]));

  const findByIdAndUpdate = vi.fn(async (id, update, options) => {
    const record = store.get(String(id));
    if (!record) return null;

    if (update?.$inc?.endorsements) {
      record.endorsements += update.$inc.endorsements;
    }
    return options?.new ? { ...record } : record;
  });

  const find = vi.fn(() => ({
    sort: () => ({
      lean: async () => Array.from(store.values()),
    }),
  }));

  return { find, findByIdAndUpdate, store };
}

describe('Ex2: EvidenceReel Mongoose 8 Schema Validation', () => {
  it('enforces numeric endorsements with default 0 and min 0', () => {
    const validDoc = new EvidenceReel({
      title: 'Calibration Clip',
      videoUrl: 'https://example.com/clip.mp4',
      fps: 60,
      verticalRecoilDeg: 14.1,
    });
    expect(validDoc.endorsements).toBe(0);
    expect(validDoc.validateSync()).toBeUndefined();

    const negativeDoc = new EvidenceReel({
      title: 'Invalid Clip',
      videoUrl: 'https://example.com/clip.mp4',
      fps: 60,
      verticalRecoilDeg: 14.1,
      endorsements: -3,
    });
    expect(negativeDoc.validateSync()?.errors?.endorsements).toBeDefined();
  });
});

describe('Ex2: Express 5 Atomic $inc Routes', () => {
  const existingId = new mongoose.Types.ObjectId().toString();
  const missingId = new mongoose.Types.ObjectId().toString();

  it('returns 400 for malformed ObjectId without throwing 500', async () => {
    const mockModel = createAtomicInMemoryReelModel([]);
    const app = createApp({ reelModel: mockModel });

    const res = await request(app).patch('/api/v2/reels/invalid-id-123/endorse');
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/invalid reel id/i);
    expect(mockModel.findByIdAndUpdate).not.toHaveBeenCalled();
  });

  it('returns 404 when valid ObjectId does not exist', async () => {
    const mockModel = createAtomicInMemoryReelModel([]);
    const app = createApp({ reelModel: mockModel });

    const res = await request(app).patch(`/api/v2/reels/${missingId}/endorse`);
    expect(res.status).toBe(404);
    expect(res.body.error).toMatch(/reel not found/i);
  });

  it('increments endorsements by exactly 50 across 50 concurrent PATCH requests using atomic $inc', async () => {
    const mockModel = createAtomicInMemoryReelModel([
      {
        _id: existingId,
        title: 'Synthetic Handcam POV 01',
        videoUrl: 'https://example.com/video.mp4',
        fps: 60,
        verticalRecoilDeg: 14.2,
        endorsements: 0,
      },
    ]);
    const app = createApp({ reelModel: mockModel });

    const responses = await Promise.all(
      Array.from({ length: 50 }, () =>
        request(app).patch(`/api/v2/reels/${existingId}/endorse`)
      )
    );

    expect(responses.every((res) => res.status === 200)).toBe(true);
    expect(mockModel.findByIdAndUpdate).toHaveBeenCalledTimes(50);
    expect(mockModel.findByIdAndUpdate).toHaveBeenCalledWith(
      existingId,
      { $inc: { endorsements: 1 } },
      { new: true, runValidators: true }
    );

    const listRes = await request(app).get('/api/v2/reels');
    expect(listRes.status).toBe(200);
    expect(listRes.body[0].endorsements).toBe(50);
  });
});
