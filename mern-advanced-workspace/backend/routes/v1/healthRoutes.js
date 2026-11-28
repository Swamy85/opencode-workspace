import express from 'express';
import mongoose from 'mongoose';
import { getIO } from '../../sockets/socketRegistry.js';

const router = express.Router();

const DB_STATES = ['disconnected', 'connected', 'connecting', 'disconnecting'];

router.get('/', (req, res) => {
  const memory = process.memoryUsage();
  const io = getIO();

  res.status(200).json({
    success: true,
    data: {
      status: mongoose.connection.readyState === 1 ? 'ok' : 'degraded',
      uptime: Math.round(process.uptime()),
      environment: process.env.NODE_ENV || 'development',
      node: process.version,
      database: {
        state: DB_STATES[mongoose.connection.readyState] || 'unknown',
        name: mongoose.connection.name || null,
        host: mongoose.connection.host || null,
      },
      realtime: {
        onlineSockets: io?.engine?.clientsCount ?? 0,
      },
      memory: {
        rss: memory.rss,
        heapUsed: memory.heapUsed,
        heapTotal: memory.heapTotal,
        external: memory.external,
      },
      timestamp: Date.now(),
    },
  });
});

export default router;
