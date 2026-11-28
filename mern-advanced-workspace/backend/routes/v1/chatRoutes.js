import express from 'express';
import { getChatHistory, getChatStats } from '../../controllers/v1/chatController.js';

const router = express.Router();

router.get('/:room', getChatHistory);
router.get('/:room/stats', getChatStats);

export default router;
