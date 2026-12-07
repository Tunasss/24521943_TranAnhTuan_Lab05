import { Router } from 'express';
import { verifyFirebaseToken } from '../middleware/verifyFirebaseToken.js';
import { Message } from '../models/Message.js';

const ALLOWED_ROLES = new Set(['member', 'analyst', 'moderator', 'agent-assisted']);
const ROOM_ID_PATTERN = /^[a-z0-9-]+$/i;

export function createMessagesRouter({
  MessageModel = Message,
  authMiddleware = verifyFirebaseToken,
} = {}) {
  const router = Router();

  router.get('/api/messages/:roomId', async (req, res) => {
    const roomId = String(req.params.roomId || '').trim();
    if (!roomId || !ROOM_ID_PATTERN.test(roomId)) {
      return res.status(400).json({ error: 'Invalid roomId' });
    }

    const messages = await MessageModel.find({ roomId }).sort({ createdAt: 1 }).limit(100).lean();
    return res.status(200).json(messages);
  });

  router.post('/api/messages', authMiddleware, async (req, res) => {
    const roomId = typeof req.body?.roomId === 'string' ? req.body.roomId.trim() : '';
    const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const requestedRole = typeof req.body?.role === 'string' ? req.body.role.trim() : 'member';
    const role = ALLOWED_ROLES.has(requestedRole) ? requestedRole : 'member';

    if (!roomId || roomId.length > 64 || !ROOM_ID_PATTERN.test(roomId)) {
      return res.status(400).json({ error: 'roomId must be a non-empty alphanumeric slug' });
    }

    if (!text || text.length > 500) {
      return res.status(400).json({ error: 'text must be between 1 and 500 characters' });
    }

    // Security invariant: derive senderUid strictly from verified req.user, never from req.body
    const senderUid = req.user.uid;
    const senderName =
      req.user.name ||
      req.user.email ||
      (typeof req.body?.senderName === 'string' && req.body.senderName.trim().slice(0, 80)) ||
      'Verified User';

    const created = await MessageModel.create({
      roomId,
      senderUid,
      senderName,
      role,
      text,
    });

    return res.status(201).json(created);
  });

  return router;
}

export default createMessagesRouter();
