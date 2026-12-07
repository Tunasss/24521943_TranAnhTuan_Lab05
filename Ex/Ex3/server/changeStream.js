import { Message } from './models/Message.js';

export const CHAT_EVENT_NAME = 'chat-message';

export function startMessageChangeStream({
  MessageModel = Message,
  pusherClient,
  maxRetries = 10,
  baseDelayMs = 1000,
  maxDelayMs = 30000,
  logger = console,
} = {}) {
  let activeStream = null;
  let retryTimer = null;
  let resumeToken = null;
  let attempt = 0;
  let stopped = false;

  const pipeline = [{ $match: { operationType: 'insert' } }];

  function closeStreamSafely(stream) {
    if (!stream || typeof stream.close !== 'function') return;
    Promise.resolve(stream.close()).catch(() => {});
  }

  function reconnectChangeStream(err) {
    if (stopped) return;
    logger.error('MongoDB Change Stream error:', err?.message || err);

    closeStreamSafely(activeStream);
    activeStream = null;

    if (attempt >= maxRetries) {
      logger.error(`Change Stream reached max retries (${maxRetries}). Manual intervention needed.`);
      return;
    }

    const delay = Math.min(baseDelayMs * 2 ** attempt, maxDelayMs);
    attempt += 1;
    logger.warn(`Reconnecting Change Stream in ${delay}ms (attempt ${attempt}/${maxRetries})`);

    retryTimer = setTimeout(() => {
      retryTimer = null;
      attachStream();
    }, delay);
  }

  function attachStream() {
    if (stopped) return;

    const options = resumeToken ? { resumeAfter: resumeToken } : {};
    const stream = MessageModel.watch(pipeline, options);
    activeStream = stream;

    stream.on('change', async (change) => {
      attempt = 0;
      if (change?._id) {
        resumeToken = change._id;
      }

      const doc = change?.fullDocument;
      if (!doc || !doc.roomId || !pusherClient) return;

      try {
        await pusherClient.trigger(`room-${doc.roomId}`, CHAT_EVENT_NAME, {
          _id: String(doc._id),
          roomId: doc.roomId,
          senderUid: doc.senderUid,
          senderName: doc.senderName,
          role: doc.role,
          text: doc.text,
          createdAt: doc.createdAt || new Date().toISOString(),
        });
      } catch (broadcastErr) {
        logger.error('Failed to trigger Pusher event:', broadcastErr?.message || broadcastErr);
      }
    });

    stream.on('error', (err) => {
      reconnectChangeStream(err);
    });
  }

  attachStream();

  return {
    getAttemptCount: () => attempt,
    stop: () => {
      stopped = true;
      if (retryTimer) {
        clearTimeout(retryTimer);
        retryTimer = null;
      }
      closeStreamSafely(activeStream);
      activeStream = null;
    },
  };
}
