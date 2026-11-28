import express from 'express';
import { getProfile, getAdminStats } from '../controllers/userController.js';
import { verifyAccessToken } from '../middleware/authMiddleware.js';
import { authorizeRoles } from '../middleware/roleMiddleware.js';

const router = express.Router();

// Protected user route (Requires valid Access Token)
router.get('/profile', verifyAccessToken, getProfile);

// Protected admin route (Requires valid Access Token + 'admin' role)
router.get('/admin-stats', verifyAccessToken, authorizeRoles('admin'), getAdminStats);

export default router;