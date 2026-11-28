/**
 * Tiny registry so HTTP controllers/services can broadcast over Socket.IO
 * without importing the server (and creating a circular dependency).
 */
let ioInstance = null;

export const setIO = (io) => {
  ioInstance = io;
};

export const getIO = () => ioInstance;

export const broadcast = (event, payload) => {
  if (!ioInstance) return;
  ioInstance.emit(event, payload);
};

export const broadcastToRoom = (room, event, payload) => {
  if (!ioInstance) return;
  ioInstance.to(room).emit(event, payload);
};
