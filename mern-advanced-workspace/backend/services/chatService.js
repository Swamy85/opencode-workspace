import Message from '../models/Message.js';

export const saveMessage = async (data) => {
  return await Message.create(data);
};

export const fetchRoomHistory = async (room) => {
  return await Message.find({ room }).sort('createdAt').limit(100).lean();
};

export const fetchRoomStats = async (room) => {
  const [total, latest, participants] = await Promise.all([
    Message.countDocuments({ room }),
    Message.findOne({ room }).sort('-createdAt').lean(),
    Message.distinct('sender', { room }),
  ]);

  return {
    room,
    totalMessages: total,
    participants,
    participantCount: participants.length,
    lastMessageAt: latest?.createdAt || null,
  };
};
