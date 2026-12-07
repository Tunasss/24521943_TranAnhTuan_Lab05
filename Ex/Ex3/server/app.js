import cors from 'cors';
import express from 'express';
import { createMessagesRouter } from './routes/messages.js';

export function createApp({ MessageModel, authMiddleware } = {}) {
  const app = express();

  app.use(
    cors({
      origin: process.env.CLIENT_ORIGIN || '*',
    })
  );
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.use(createMessagesRouter({ MessageModel, authMiddleware }));

  app.use((err, _req, res, _next) => {
    const status = err.status || 500;
    res.status(status).json({ error: err.message || 'Internal server error' });
  });

  return app;
}

export default createApp();
