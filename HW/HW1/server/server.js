import 'dotenv/config';
import mongoose from 'mongoose';
import app from './app.js';
import { AppealSignature } from './models/AppealSignature.js';

const PORT = Number(process.env.PORT) || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

async function startServer() {
  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI is required in .env to start HW1 server.');
  }
  if (!process.env.VOTER_HASH_SECRET) {
    throw new Error('VOTER_HASH_SECRET is required in .env to start HW1 server.');
  }

  await mongoose.connect(MONGODB_URI);
  // Ensure compound unique index { reelId, voterHash } is built before serving requests
  await AppealSignature.init();

  app.listen(PORT, () => {
    console.log(`HW1 Telemetry Reels API listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start HW1 server:', err.message);
  process.exit(1);
});
