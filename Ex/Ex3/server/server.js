import 'dotenv/config';
import admin from 'firebase-admin';
import mongoose from 'mongoose';
import Pusher from 'pusher';
import { createApp } from './app.js';
import { startMessageChangeStream } from './changeStream.js';

const PORT = Number(process.env.PORT || 5001);

function initFirebaseAdmin() {
  if (admin.apps.length > 0) return;

  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n');

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(
      'FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, and FIREBASE_PRIVATE_KEY must be set in server/.env'
    );
  }

  admin.initializeApp({
    credential: admin.credential.cert({
      projectId,
      clientEmail,
      privateKey,
    }),
  });
}

function initPusherClient() {
  const { PUSHER_APP_ID, PUSHER_KEY, PUSHER_SECRET, PUSHER_CLUSTER } = process.env;
  if (!PUSHER_APP_ID || !PUSHER_KEY || !PUSHER_SECRET || !PUSHER_CLUSTER) {
    throw new Error('Pusher environment variables must be configured in server/.env');
  }

  return new Pusher({
    appId: PUSHER_APP_ID,
    key: PUSHER_KEY,
    secret: PUSHER_SECRET,
    cluster: PUSHER_CLUSTER,
    useTLS: true,
  });
}

async function startServer() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is required in server/.env (replica set required for Change Streams)');
  }

  initFirebaseAdmin();
  const pusherClient = initPusherClient();

  await mongoose.connect(process.env.MONGODB_URI);
  const streamController = startMessageChangeStream({ pusherClient });

  const app = createApp();
  const server = app.listen(PORT, () => {
    console.log(`Ex3 Real-Time server running on http://localhost:${PORT}`);
  });

  process.on('SIGINT', async () => {
    streamController.stop();
    server.close();
    await mongoose.disconnect();
    process.exit(0);
  });
}

startServer().catch((err) => {
  console.error('Failed to start Ex3 server:', err);
  process.exit(1);
});
