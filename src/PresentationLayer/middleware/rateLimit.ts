import { Request, Response, NextFunction } from 'express';

export function createRateLimit(windowMs = 60_000, max = 100) {
  const store = new Map<string, { count: number; reset: number }>();

  return (req: Request, res: Response, next: NextFunction) => {
    const key = req.ip ?? 'unknown';
    const now = Date.now();
    const entry = store.get(key) ?? { count: 0, reset: now + windowMs };
    if (now > entry.reset) {
      entry.count = 0;
      entry.reset = now + windowMs;
    }
    entry.count += 1;
    store.set(key, entry);

    if (entry.count > max) {
      res.status(429).json({ success: false, message: 'Rate limit exceeded' });
      return;
    }
    next();
  };
}

export function createConcurrencyLimit(maxConcurrent = 50) {
  let current = 0;
  return (req: Request, res: Response, next: NextFunction) => {
    if (current >= maxConcurrent) {
      res.status(503).json({ success: false, message: 'Server busy' });
      return;
    }
    current += 1;
    const done = () => { current = Math.max(0, current - 1); };
    res.on('finish', done);
    res.on('close', done);
    next();
  };
}