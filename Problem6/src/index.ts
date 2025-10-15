import express, { Request, Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { authMiddleware, signToken } from './lib/auth.js';
import { incrementLimiter, publicLimiter } from './lib/rateLimit.js';
import { createRealtime, RealtimeHub } from './lib/realtime.js';
import { leaderboardRouter } from './routes/leaderboard.js';
import { incrementRouter } from './routes/increment.js';

const app = express();
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('tiny'));

app.get('/health', (_req, res) => res.status(200).send('ok'));

app.post('/api/v1/demo/login', publicLimiter, (req: Request, res: Response) => {
  const { userId, displayName } = req.body ?? {};
  if (typeof userId !== 'string' || userId.length === 0) {
    return res.status(400).json({ error: 'userId_required' });
  }
  const token = signToken({ sub: userId, name: displayName ?? userId });
  return res.json({ token });
});

app.get('/api/v1/realtime/token', authMiddleware, incrementLimiter, (_req, res) => {
  return res.json({ token: 'use_bearer' });
});

app.use('/api/v1', authMiddleware, leaderboardRouter);
app.use('/api/v1', authMiddleware, incrementLimiter, incrementRouter);

const hub: RealtimeHub = createRealtime(app);

export const broadcastTop10 = (payload: unknown) => hub.broadcast(JSON.stringify(payload));

const port = process.env.PORT ? Number(process.env.PORT) : 3000;
app.listen(port, () => {
  console.log(`Scoreboard API listening on http://localhost:${port}`);
});


