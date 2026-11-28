// backend/server.js
import express from 'express';
import mongoose from 'mongoose';
import dotenv from 'dotenv';
import cors from 'cors';
import helmet from 'helmet';
import hpp from 'hpp';
import cookieParser from 'cookie-parser';

import { corsOptions } from './config/corsOptions.js';
import { globalLimiter } from './middleware/rateLimiter.js';
import { mongoSanitize } from './middleware/mongoSanitize.js';

import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';

dotenv.config();

const app = express();

// 1. MUST BE FIRST: CORS & Preflight handling
app.use(cors(corsOptions));

// 2. Security Headers
app.use(helmet());

// 3. MUST BE BEFORE mongoSanitize: Body & Query Parsers
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));
app.use(cookieParser());

// 4. NOW SAFE: Data Sanitization against NoSQL Query Injection
app.use(mongoSanitize);

// 5. Prevent Parameter Pollution & Apply Rate Limiting
app.use(hpp());
app.use(globalLimiter);

// 6. Route Handlers
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);

// DB & Server Init
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log('MongoDB Connected Successfully');
    app.listen(process.env.PORT || 5000, () =>
      console.log(`Server running on port ${process.env.PORT || 5000}`)
    );
  })
  .catch((err) => console.error('MongoDB Connection Error:', err));