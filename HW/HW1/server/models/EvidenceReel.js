import mongoose from 'mongoose';

const evidenceReelSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    videoUrl: {
      type: String,
      required: true,
      trim: true,
    },
    player: {
      type: String,
      required: true,
      enum: ['Himass', 'TanVuu'],
    },
    stage: {
      type: String,
      required: true,
      trim: true,
    },
    fps: {
      type: Number,
      required: true,
    },
    verticalRecoilDeg: {
      type: Number,
      required: true,
    },
    syncOffsetMs: {
      type: Number,
      required: true,
    },
    endorsements: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

export const EvidenceReel = mongoose.model('EvidenceReel', evidenceReelSchema);
export default EvidenceReel;
