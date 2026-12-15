import express from 'express';
import cors from 'cors';
import reelsRouter from './routes/reels.js';

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  app.get('/health', (_req, res) => {
    res.status(200).json({ status: 'ok' });
  });

  app.use('/api/v2/reels', reelsRouter);

  app.use((err, _req, res, _next) => {
    console.error('HW1 API error:', err);
    res.status(500).json({ error: 'Internal server error.' });
  });

  return app;
}

const app = createApp();
export default app;
