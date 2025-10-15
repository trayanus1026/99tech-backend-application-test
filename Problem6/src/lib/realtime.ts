import { Application, Request, Response } from 'express';

export type RealtimeClient = { id: string; res: Response };
export type RealtimeHub = {
  broadcast: (data: string) => void;
};

export function createRealtime(app: Application): RealtimeHub {
  const clients = new Map<string, RealtimeClient>();

  app.get('/realtime/leaderboard', (req: Request, res: Response) => {
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    clients.set(id, { id, res });

    const heartbeat = setInterval(() => {
      res.write(`event: ping\n`);
      res.write(`data: {}\n\n`);
    }, 15000);

    req.on('close', () => {
      clearInterval(heartbeat);
      clients.delete(id);
    });
  });

  function broadcast(data: string) {
    for (const client of clients.values()) {
      client.res.write(`data: ${data}\n\n`);
    }
  }

  return { broadcast };
}


