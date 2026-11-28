import express from 'express';
import { classifyBugReport } from '../controllers/bugController.js';

const router = express.Router();

// Combined with app.use('/api/bugs', bugRoutes), this becomes POST /api/bugs/classify
router.post('/classify', classifyBugReport);

export default router;