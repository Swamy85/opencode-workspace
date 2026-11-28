import Activity from '../models/Activity.js';
import { broadcast, broadcastToRoom } from '../sockets/socketRegistry.js';
import { logger } from '../utils/logger.js';

/**
 * Persist an activity and push it in real time.
 * When `room` is given the event is scoped to that chat/workspace room.
 */
export const logActivity = async ({ type, title, message, actor = 'System', meta = {}, room }) => {
  try {
    const activity = await Activity.create({ type, title, message, actor, meta });

    if (room) {
      broadcastToRoom(room, 'activity_created', activity.toJSON());
    } else {
      broadcast('activity_created', activity.toJSON());
    }

    return activity;
  } catch (err) {
    logger.error(`Failed to log activity: ${err.message}`);
    return null;
  }
};

export const fetchActivities = async (limit = 30) => {
  const safeLimit = Math.min(100, Math.max(1, parseInt(limit, 10) || 30));
  return Activity.find().sort('-createdAt').limit(safeLimit).lean();
};
