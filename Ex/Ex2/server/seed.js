import 'dotenv/config';
import mongoose from 'mongoose';
import { EvidenceReel } from './models/EvidenceReel.js';

const SAMPLE_REELS = [
  {
    title: 'Synthetic Handcam POV 01 - Erangel Recoil Calibration',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    fps: 60.0,
    verticalRecoilDeg: 14.2,
    endorsements: 0,
  },
  {
    title: 'Synthetic Handcam POV 02 - Miramar Tracking Sample',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    fps: 59.8,
    verticalRecoilDeg: 13.6,
    endorsements: 0,
  },
  {
    title: 'Synthetic Handcam POV 03 - Taego Burst Benchmark',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    fps: 60.0,
    verticalRecoilDeg: 14.5,
    endorsements: 0,
  },
  {
    title: 'Synthetic Handcam POV 04 - Vikendi Optics Sweep',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    fps: 59.5,
    verticalRecoilDeg: 12.9,
    endorsements: 0,
  },
  {
    title: 'Synthetic Handcam POV 05 - Rondo Frame Sync Check',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    fps: 59.9,
    verticalRecoilDeg: 13.8,
    endorsements: 0,
  },
];

async function seedReels() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is required to run seed.js');
  }

  await mongoose.connect(process.env.MONGODB_URI);
  await EvidenceReel.deleteMany({});
  const inserted = await EvidenceReel.insertMany(SAMPLE_REELS);
  console.log(`Seeded ${inserted.length} synthetic reels.`);
  await mongoose.disconnect();
}

seedReels().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
