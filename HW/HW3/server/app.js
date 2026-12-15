import express from 'express';
import cors from 'cors';
import { Message } from './models/Message.js';
import { createVerifyFirebaseToken } from './middleware/verifyFirebaseToken.js';
import { isValidRoom, ROOMS } from './rooms.js';

function toPublicMessage(doc) {
  return {
    _id: doc._id,
    roomId: doc.roomId,
    senderName: doc.senderName,
    role: doc.role,
    text: doc.text,
    createdAt: doc.createdAt,
  };
}

export function createApp({ tokenVerifier } = {}) {
  const app = express();
  const origin = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
  const guard = createVerifyFirebaseToken(tokenVerifier);

  app.use(cors({ origin }));
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok', rooms: ROOMS });
  });

  app.get('/api/messages', guard, async (req, res, next) => {
    try {
      const { roomId } = req.query;
      if (!isValidRoom(roomId)) {
        return res.status(400).json({
          error: `Invalid roomId. Allowed rooms: ${ROOMS.join(', ')}.`,
        });
      }

      const recent = await Message.find({ roomId })
        .sort({ createdAt: -1 })
        .limit(50)
        .lean();

      const oldestFirst = recent.reverse().map(toPublicMessage);
      return res.status(200).json(oldestFirst);
    } catch (err) {
      return next(err);
    }
  });

  app.post('/api/messages', guard, async (req, res, next) => {
    try {
      const body = req.body;
      if (!body || typeof body !== 'object') {
        return res.status(400).json({ error: 'Request body must be a JSON object.' });
      }

      const { roomId, text } = body;
      if (!isValidRoom(roomId)) {
        return res.status(400).json({
          error: `Invalid roomId. Allowed rooms: ${ROOMS.join(', ')}.`,
        });
      }

      if (typeof text !== 'string' || text.trim().length < 1 || text.trim().length > 500) {
        return res.status(400).json({
          error: 'Field "text" must be a non-empty string between 1 and 500 characters.',
        });
      }

      // Identity derived strictly from verified req.user (never from req.body)
      // Pusher fanout is handled exclusively by the MongoDB Change Stream listener
      const created = await Message.create({
        roomId,
        senderUid: req.user.uid,
        senderName: req.user.name,
        role: req.user.role,
        text: text.trim(),
      });

      return res.status(201).json(toPublicMessage(created));
    } catch (err) {
      return next(err);
    }
  });

  app.use((err, _req, res, _next) => {
    console.error('HW3 server error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  });

  return app;
}

const app = createApp();
export default app;
