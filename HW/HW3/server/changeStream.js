import { Message } from './models/Message.js';
import { ROOMS } from './rooms.js';

export function buildBroadcastPayload(doc) {
  // Explicitly whitelist public fields; NEVER broadcast senderUid
  return {
    _id: String(doc._id),
    roomId: doc.roomId,
    senderName: doc.senderName,
    role: doc.role || 'member',
    text: doc.text,
    createdAt: doc.createdAt,
  };
}

export function startPerRoomChangeStreams({
  pusher,
  model = Message,
  rooms = ROOMS,
  maxRetries = 5,
  baseDelayMs = 1000,
  logger = console,
}) {
  let stopped = false;
  const activeStreams = new Map();
  const timers = new Set();

  function openRoomStream(roomId, attempt = 0, resumeToken = null) {
    if (stopped) {
      return;
    }

    const pipeline = [
      {
        $match: {
          operationType: 'insert',
          'fullDocument.roomId': roomId,
        },
      },
    ];
    const options = resumeToken ? { resumeAfter: resumeToken } : undefined;
    const stream = model.watch(pipeline, options);
    activeStreams.set(roomId, stream);

    let lastResumeToken = resumeToken;
    let reconnecting = false;

    const scheduleReconnect = (reason) => {
      if (stopped || reconnecting) {
        return;
      }
      reconnecting = true;

      if (attempt >= maxRetries) {
        logger.error(
          `[ChangeStream:${roomId}] Max reconnect attempts (${maxRetries}) reached after ${reason}.`
        );
        return;
      }

      const delay = baseDelayMs * 2 ** attempt;
      logger.warn(
        `[ChangeStream:${roomId}] Stream ${reason}; retrying in ${delay}ms (attempt ${attempt + 1}/${maxRetries}).`
      );
      const timer = setTimeout(() => {
        timers.delete(timer);
        openRoomStream(roomId, attempt + 1, lastResumeToken);
      }, delay);
      timers.add(timer);
    };

    stream.on('change', (change) => {
      if (change && change._id) {
        lastResumeToken = change._id;
      }
      if (!change || !change.fullDocument) {
        return;
      }

      const payload = buildBroadcastPayload(change.fullDocument);
      Promise.resolve(
        pusher.trigger(`room-${roomId}`, 'chat-message', payload)
      ).catch((err) => {
        logger.error(`[ChangeStream:${roomId}] Pusher trigger failed:`, err.message);
      });
    });

    stream.on('error', () => {
      scheduleReconnect('error');
    });

    stream.on('close', () => {
      scheduleReconnect('close');
    });
  }

  for (const roomId of rooms) {
    openRoomStream(roomId, 0, null);
  }

  return {
    async stop() {
      stopped = true;
      for (const timer of timers) {
        clearTimeout(timer);
      }
      timers.clear();
      const closings = [];
      for (const stream of activeStreams.values()) {
        if (stream && typeof stream.close === 'function') {
          closings.push(Promise.resolve(stream.close()).catch(() => {}));
        }
      }
      activeStreams.clear();
      await Promise.all(closings);
    },
  };
}
