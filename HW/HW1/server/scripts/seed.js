import 'dotenv/config';
import mongoose from 'mongoose';
import { EvidenceReel } from '../models/EvidenceReel.js';
import { AppealSignature } from '../models/AppealSignature.js';

export const SEED_REELS = [
  {
    title: 'Illustrative Handcam Sample 01 - Erangel Ridge (Unverified)',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    player: 'Himass',
    stage: 'Qualifier A',
    fps: 60.0,
    verticalRecoilDeg: 14.1,
    syncOffsetMs: 0,
    endorsements: 0,
  },
  {
    title: 'Illustrative Handcam Sample 02 - Miramar Compound (Unverified)',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    player: 'TanVuu',
    stage: 'Qualifier A',
    fps: 59.6,
    verticalRecoilDeg: 13.4,
    syncOffsetMs: 1,
    endorsements: 0,
  },
  {
    title: 'Illustrative Handcam Sample 03 - Taego Bridge (Unverified)',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    player: 'Himass',
    stage: 'Qualifier A',
    fps: 57.2,
    verticalRecoilDeg: 14.9,
    syncOffsetMs: 4,
    endorsements: 0,
  },
  {
    title: 'Illustrative Handcam Sample 04 - Vikendi Station (Unverified)',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    player: 'TanVuu',
    stage: 'Qualifier A',
    fps: 52.8,
    verticalRecoilDeg: 15.6,
    syncOffsetMs: 11,
    endorsements: 0,
  },
  {
    title: 'Illustrative Handcam Sample 05 - Erangel Sosnovka (Unverified)',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    player: 'Himass',
    stage: 'Grand Final',
    fps: 59.9,
    verticalRecoilDeg: 13.8,
    syncOffsetMs: 0,
    endorsements: 0,
  },
  {
    title: 'Illustrative Handcam Sample 06 - Miramar Pecado (Unverified)',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    player: 'TanVuu',
    stage: 'Grand Final',
    fps: 55.4,
    verticalRecoilDeg: 14.3,
    syncOffsetMs: 5,
    endorsements: 0,
  },
  {
    title: 'Illustrative Handcam Sample 07 - Rondo Courtyard (Unverified)',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    player: 'Himass',
    stage: 'Grand Final',
    fps: 51.9,
    verticalRecoilDeg: 16.2,
    syncOffsetMs: 14,
    endorsements: 0,
  },
  {
    title: 'Illustrative Handcam Sample 08 - Taego Terminal (Unverified)',
    videoUrl: 'https://interactive-examples.mdn.mozilla.net/media/cc0-videos/flower.mp4',
    player: 'TanVuu',
    stage: 'Grand Final',
    fps: 60.0,
    verticalRecoilDeg: 12.9,
    syncOffsetMs: 0,
    endorsements: 0,
  },
];

async function runSeed() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI is required to run seed script.');
  }

  await mongoose.connect(uri);
  await AppealSignature.deleteMany({});
  await EvidenceReel.deleteMany({});
  await AppealSignature.init();
  const inserted = await EvidenceReel.insertMany(SEED_REELS);
  console.log(`Seeded ${inserted.length} illustrative EvidenceReel documents.`);
  await mongoose.disconnect();
}

const isDirectRun =
  process.argv[1] && process.argv[1].replace(/\\/g, '/').endsWith('/scripts/seed.js');

if (isDirectRun) {
  runSeed().catch((err) => {
    console.error('Seed failed:', err.message);
    process.exit(1);
  });
}
