import crypto from 'node:crypto';
import express from 'express';
import mongoose from 'mongoose';
import { EvidenceReel } from '../models/EvidenceReel.js';
import { AppealSignature } from '../models/AppealSignature.js';

const router = express.Router();

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function computeVoterHash(ip, voterId, secret) {
  return crypto
    .createHmac('sha256', secret)
    .update(`${ip || 'unknown'}:${voterId}`)
    .digest('hex');
}

router.get('/', async (_req, res, next) => {
  try {
    const reels = await EvidenceReel.find().sort({ createdAt: 1 }).lean();
    return res.status(200).json(reels);
  } catch (err) {
    return next(err);
  }
});

async function handleIdempotentEndorse(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({ error: 'Invalid reel ID format.' });
    }

    const voterId = req.get('X-Voter-Id');
    if (typeof voterId !== 'string' || !UUID_REGEX.test(voterId.trim())) {
      return res.status(400).json({
        error: 'Header X-Voter-Id must be a valid UUID.',
      });
    }

    const reelExists = await EvidenceReel.exists({ _id: id });
    if (!reelExists) {
      return res.status(404).json({ error: 'Evidence reel not found.' });
    }

    const secret = process.env.VOTER_HASH_SECRET;
    if (!secret) {
      return res.status(500).json({
        error: 'Server voter hashing configuration is incomplete.',
      });
    }

    const voterHash = computeVoterHash(req.ip, voterId.trim(), secret);

    let createdSignature;
    try {
      createdSignature = await AppealSignature.create({
        reelId: id,
        voterHash,
      });
    } catch (err) {
      if (err && err.code === 11000) {
        return res.status(409).json({
          error: 'Already endorsed',
          message: 'This voter has already endorsed this reel.',
        });
      }
      throw err;
    }

    try {
      const updatedReel = await EvidenceReel.findByIdAndUpdate(
        id,
        { $inc: { endorsements: 1 } },
        { new: true, runValidators: true }
      ).lean();

      if (!updatedReel) {
        await AppealSignature.deleteOne({ _id: createdSignature._id });
        return res.status(404).json({ error: 'Evidence reel not found.' });
      }

      return res.status(200).json(updatedReel);
    } catch (incErr) {
      // Compensating rollback if atomic $inc fails after inserting unique signature
      await AppealSignature.deleteOne({ _id: createdSignature._id }).catch(() => {});
      throw incErr;
    }
  } catch (err) {
    return next(err);
  }
}

router.patch('/:id/endorse', handleIdempotentEndorse);
router.post('/:id/signatures', handleIdempotentEndorse);

export default router;
