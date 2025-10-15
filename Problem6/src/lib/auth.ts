import jwt from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

type TokenClaims = {
  sub: string; // userId
  name?: string;
};

export function signToken(claims: TokenClaims): string {
  return jwt.sign(claims, JWT_SECRET, { algorithm: 'HS256', expiresIn: '2h', audience: 'score-api' });
}

export type AuthedRequest = Request & { userId?: string; userName?: string };

export function authMiddleware(req: AuthedRequest, res: Response, next: NextFunction) {
  if (req.method === 'GET' && req.path.startsWith('/api/v1/leaderboard')) {
    return next();
  }

  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : undefined;
  if (!token) return res.status(401).json({ error: 'unauthenticated' });

  try {
    const decoded = jwt.verify(token, JWT_SECRET, { audience: 'score-api' }) as TokenClaims & jwt.JwtPayload;
    req.userId = decoded.sub;
    req.userName = decoded.name;
    return next();
  } catch (e) {
    return res.status(401).json({ error: 'unauthenticated' });
  }
}


