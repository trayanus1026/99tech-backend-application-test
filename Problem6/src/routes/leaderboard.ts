import { Router, Request, Response } from 'express';
import { getTopN } from '../services/scoreService.js';

export const leaderboardRouter = Router();

leaderboardRouter.get('/leaderboard/top', (req: Request, res: Response) => {
  const limit = Math.min(50, Math.max(1, Number((req.query.limit as string) || 10)));
  const entries = getTopN(limit).map((e, idx) => ({
    rank: idx + 1,
    userId: e.userId,
    displayName: e.displayName ?? e.userId,
    score: e.score
  }));
  res.json({ entries, asOf: new Date().toISOString() });
});


