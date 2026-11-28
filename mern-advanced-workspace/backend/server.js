import 'dotenv/config';
import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';

import { connectDB, disconnectDB } from './config/db.js';
import { corsOptions } from './config/corsOptions.js';
import { morganMiddleware } from './middleware/morganMiddleware.js';
import { mongoSanitize } from './middleware/mongoSanitize.js';
import { errorHandler, notFoundHandler } from './middleware/errorMiddleware.js';
import { logger } from './utils/logger.js';
import { initSockets } from './sockets/chatSocket.js';
import { setIO } from './sockets/socketRegistry.js';

import projectRoutesV1 from './routes/v1/projectRoutes.js';
import chatRoutesV1 from './routes/v1/chatRoutes.js';
import activityRoutesV1 from './routes/v1/activityRoutes.js';
import healthRoutesV1 from './routes/v1/healthRoutes.js';
import authRoutesV1 from './routes/v1/authRoutes.js';

import Project from './models/Project.js';
import Activity from './models/Activity.js';
import Message from './models/Message.js';
import { buildSampleProjects, buildSampleMessages } from './seed/sampleData.js';

const app = express();
const httpServer = createServer(app);

// Initialize Socket.IO with CORS
const io = new Server(httpServer, { cors: corsOptions });
setIO(io);

// Middleware Setup
app.use(cors(corsOptions));
app.use(helmet());
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());
app.use(morganMiddleware);
app.use(mongoSanitize);

// Version 1 API Routes (Topic 147)
app.use('/api/v1/projects', projectRoutesV1);
app.use('/api/v1/chats', chatRoutesV1);
app.use('/api/v1/activities', activityRoutesV1);
app.use('/api/v1/health', healthRoutesV1);
app.use('/api/v1/auth', authRoutesV1);

// 404 + Global Error Handler Middleware (Topic 148)
app.use(notFoundHandler);
app.use(errorHandler);

// Initialize Socket Handlers
initSockets(io);

const seedIfEmpty = async () => {
  const count = await Project.countDocuments();
  if (count > 0) return;

  const projects = await Project.create(buildSampleProjects());
  await Message.create(buildSampleMessages(projects.map((project) => project._id.toString())));
  await Activity.create({
    type: 'system',
    title: 'Workspace initialised',
    message: `Demo workspace seeded with ${projects.length} projects across 6 categories.`,
    actor: 'System',
    meta: { seeded: true },
  });
  logger.info(`Database seeded with ${projects.length} demo projects and chat history!`);
};

const start = async () => {
  try {
    await connectDB();
    await seedIfEmpty();

    const port = process.env.PORT || 5000;
    httpServer.listen(port, () => logger.info(`Server operational on port ${port}`));
  } catch (err) {
    logger.error(`Startup failed: ${err.message}`);
    process.exit(1);
  }
};

const shutdown = async (signal) => {
  logger.info(`${signal} received. Shutting down gracefully...`);
  io.close();
  httpServer.close(async () => {
    await disconnectDB().catch(() => {});
    process.exit(0);
  });
  setTimeout(() => process.exit(1), 10000).unref?.();
};

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
process.on('unhandledRejection', (reason) => {
  logger.error(`Unhandled rejection: ${reason}`);
});
process.on('uncaughtException', (err) => {
  logger.error(`Uncaught exception: ${err.message}`);
});

start();
