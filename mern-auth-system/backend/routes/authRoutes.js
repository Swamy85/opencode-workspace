import express from 'express';
import { register, login, refresh, logout } from '../controllers/authController.js';
import { validate } from '../middleware/validate.js';
import { registerSchema, loginSchema } from '../schemas/authSchemas.js';
import { authLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();

// Mount public routes with rate limiting and schema validation
router.post('/register', authLimiter, validate(registerSchema), register);
router.post('/login', authLimiter, validate(loginSchema), login);
router.post('/refresh', refresh);
router.post('/logout', logout);

export default router;