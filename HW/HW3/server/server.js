import 'dotenv/config';
import mongoose from 'mongoose';
import Pusher from 'pusher';
import app from './app.js';

const PORT = Number(process.env.PORT) || 5000;
const MONGODB_URI = process.env.MONGODB_URI;

function createPusherClient() {
  const { PUSHER_APP_ID, PUSHER_KEY, PUSHER_SECRET, PUSHER_CLUSTER } = process.env;
  if (!PUSHER_APP_ID || !PUSHER_KEY || !PUSHER_SECRET || !PUSHER_CLUSTER) {
    return null;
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
  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI is required in .env to start HW3 server.');
  }

  await mongoose.connect(MONGODB_URI);

  const pusher = createPusherClient();
  if (pusher) {
    const { startPerRoomChangeStreams } = await import('./changeStream.js');
    startPerRoomChangeStreams({ pusher });
  } else {
    console.warn('Pusher env variables incomplete; Change Stream fanout disabled.');
  }

  app.listen(PORT, () => {
    console.log(`HW3 Multi-Room Chat API listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start HW3 server:', err.message);
  process.exit(1);
});
