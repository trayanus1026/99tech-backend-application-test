import { randomUUID } from 'crypto';

export type ScoreEntry = { userId: string; displayName?: string; score: number; updatedAt: number };

const userIdToScore = new Map<string, ScoreEntry>();

const idempotencyWindowMs = 24 * 60 * 60 * 1000;
const userActionToTimestamp = new Map<string, number>(); // key: `${userId}:${actionId}`

export function incrementScore(params: { userId: string; displayName?: string; amount: number; clientActionId?: string }): ScoreEntry {
  const { userId, displayName, amount, clientActionId } = params;
  if (amount < 1 || amount > 5) throw new Error('amount_invalid');

  const actionId = clientActionId || randomUUID();
  const key = `${userId}:${actionId}`;
  const now = Date.now();
  const seenAt = userActionToTimestamp.get(key);
  if (seenAt && now - seenAt < idempotencyWindowMs) {
    const existing = userIdToScore.get(userId) || { userId, displayName, score: 0, updatedAt: now };
    return existing;
  }
  userActionToTimestamp.set(key, now);

  const current = userIdToScore.get(userId) || { userId, displayName, score: 0, updatedAt: now };
  current.displayName = current.displayName || displayName;
  current.score += amount;
  current.updatedAt = now;
  userIdToScore.set(userId, current);
  return current;
}

export function getTopN(limit: number): ScoreEntry[] {
  const arr = Array.from(userIdToScore.values());
  arr.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (a.updatedAt !== b.updatedAt) return a.updatedAt - b.updatedAt;
    return a.userId.localeCompare(b.userId);
  });
  return arr.slice(0, limit);
}


