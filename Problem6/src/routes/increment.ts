import { Router, Response } from 'express';
import { z } from 'zod';
import { AuthedRequest } from '../lib/auth.js';
import { incrementScore, getTopN } from '../services/scoreService.js';
import { broadcastTop10 } from '../index.js';

export const incrementRouter = Router();

const bodySchema = z.object({
  amount: z.number().int().min(1).max(5).default(1),
  clientActionId: z.string().uuid().optional()
});

incrementRouter.post('/scores/increment', async (req: AuthedRequest, res: Response) => {
  if (!req.userId) return res.status(401).json({ error: 'unauthenticated' });

  const parse = bodySchema.safeParse(req.body ?? {});
  if (!parse.success) return res.status(400).json({ error: 'amount_invalid' });
  const { amount, clientActionId } = parse.data;

  try {
    const entry = incrementScore({ userId: req.userId, displayName: req.userName, amount, clientActionId });
    const entries = getTopN(10).map((e, idx) => ({
      rank: idx + 1,
      userId: e.userId,
      displayName: e.displayName ?? e.userId,
      score: e.score
    }));
    broadcastTop10({ type: 'top10.replace', asOf: new Date().toISOString(), entries });
    return res.json({ userId: entry.userId, newScore: entry.score, updatedAt: new Date(entry.updatedAt).toISOString() });
  } catch (e) {
    const message = (e as Error).message;
    if (message === 'amount_invalid') return res.status(400).json({ error: 'amount_invalid' });
    return res.status(500).json({ error: 'internal' });
  }
});


