import express from 'express';
import { fetchActivities } from '../../services/activityService.js';

const router = express.Router();

router.get('/', async (req, res) => {
  const activities = await fetchActivities(req.query.limit);
  res.status(200).json({ success: true, count: activities.length, data: activities });
});

export default router;
