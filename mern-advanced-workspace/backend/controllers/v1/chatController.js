import * as chatService from '../../services/chatService.js';

export const getChatHistory = async (req, res) => {
  const messages = await chatService.fetchRoomHistory(req.params.room);
  res.status(200).json({ success: true, data: messages });
};

export const getChatStats = async (req, res) => {
  const stats = await chatService.fetchRoomStats(req.params.room);
  res.status(200).json({ success: true, data: stats });
};
