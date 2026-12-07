import { Router } from 'express';
import mongoose from 'mongoose';
import { EvidenceReel } from '../models/EvidenceReel.js';

export function createReelsRouter(ReelModel = EvidenceReel) {
  const router = Router();

  router.get('/api/v2/reels', async (_req, res) => {
    const reels = await ReelModel.find().sort({ createdAt: -1, endorsements: -1 }).lean();
    res.status(200).json(reels);
  });

  router.patch('/api/v2/reels/:id/endorse', async (req, res) => {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid reel id' });
    }

    const updated = await ReelModel.findByIdAndUpdate(
      id,
      { $inc: { endorsements: 1 } },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ error: 'Reel not found' });
    }

    return res.status(200).json(updated);
  });

  return router;
}

export default createReelsRouter();
