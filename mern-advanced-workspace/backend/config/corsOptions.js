const defaultOrigins = ['http://localhost:5173', 'http://127.0.0.1:5173'];

export const allowedOrigins = (process.env.CLIENT_URL || defaultOrigins.join(','))
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

export const corsOptions = {
  origin: (origin, callback) => {
    // Allow non-browser clients (curl, health checks, server-to-server).
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error(`CORS blocked for origin: ${origin}`));
  },
  credentials: true,
};
