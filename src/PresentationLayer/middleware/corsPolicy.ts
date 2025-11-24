import { CorsOptions } from 'cors';

export function buildCorsOptions(): CorsOptions {
  const raw = process.env.CORS_ALLOWED_ORIGINS ?? 'http://localhost:4200';
  const list = raw.split(',').map(s => s.trim()).filter(Boolean);

  return {
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      const allowed = list.some(o => origin === o);
      callback(allowed ? null : new Error('CORS: Origin not allowed'), allowed);
    },
    methods: ['GET', 'POST', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: false,
    maxAge: 600,
  };
}