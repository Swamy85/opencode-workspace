import { saveMessage } from '../services/chatService.js';
import { logActivity } from '../services/activityService.js';
import { logger } from '../utils/logger.js';

/**
 * In-memory presence store.
 * room -> Map<socketId, { username, joinedAt }>
 */
const roomMembers = new Map();
/** socketId -> Set<room> */
const socketRooms = new Map();
/** room -> Map<socketId, username> (who is currently typing) */
const typingUsers = new Map();

const getRoom = (room) => {
  if (!roomMembers.has(room)) roomMembers.set(room, new Map());
  return roomMembers.get(room);
};

const getOnlineUsers = (room) => {
  const entries = [...getRoom(room).values()];
  const unique = new Map();
  entries.forEach((member) => {
    if (!unique.has(member.username)) {
      unique.set(member.username, { username: member.username, joinedAt: member.joinedAt });
    }
  });
  return [...unique.values()];
};

const emitPresence = (io, room) => {
  const users = getOnlineUsers(room);
  io.to(room).emit('room_presence', { room, users, count: users.length });
};

const clearTyping = (io, room, socketId) => {
  const roomTyping = typingUsers.get(room);
  if (!roomTyping || !roomTyping.has(socketId)) return;
  roomTyping.delete(socketId);
  io.to(room).emit('typing_users', { room, users: [...roomTyping.values()] });
};

const broadcastMetrics = (io) => {
  io.emit('server_metrics', {
    uptime: Math.round(process.uptime()),
    memory: process.memoryUsage(),
    onlineSockets: io.engine.clientsCount,
    rooms: roomMembers.size,
    node: process.version,
    timestamp: Date.now(),
  });
};

export const initSockets = (io) => {
  // Live server telemetry every 4 seconds (real-time data feed)
  const metricsInterval = setInterval(() => broadcastMetrics(io), 4000);
  metricsInterval.unref?.();

  io.on('connection', (socket) => {
    logger.info(`Socket Connected: ${socket.id}`);
    socket.emit('server_metrics', {
      uptime: Math.round(process.uptime()),
      memory: process.memoryUsage(),
      onlineSockets: io.engine.clientsCount,
      rooms: roomMembers.size,
      node: process.version,
      timestamp: Date.now(),
    });

    // Join a workspace room. Accepts "roomId" or { room, username }.
    socket.on('join_room', (payload) => {
      const room = typeof payload === 'string' ? payload : payload?.room;
      const username =
        (typeof payload === 'object' && payload?.username?.trim()) ||
        socket.data.username ||
        `Guest-${socket.id.slice(0, 4)}`;

      if (!room) return;

      socket.data.username = username;
      socket.join(room);

      if (!socketRooms.has(socket.id)) socketRooms.set(socket.id, new Set());
      socketRooms.get(socket.id).add(room);

      getRoom(room).set(socket.id, { username, joinedAt: new Date().toISOString() });
      emitPresence(io, room);

      socket.to(room).emit('system_event', {
        room,
        message: `${username} joined the workspace`,
        timestamp: new Date().toISOString(),
      });
    });

    socket.on('leave_room', (room) => {
      if (!room) return;
      socket.leave(room);
      getRoom(room).delete(socket.id);
      socketRooms.get(socket.id)?.delete(room);
      clearTyping(io, room, socket.id);
      emitPresence(io, room);
    });

    // Typing indicator start/stop
    socket.on('typing_start', ({ room, username } = {}) => {
      if (!room) return;
      if (!typingUsers.has(room)) typingUsers.set(room, new Map());
      typingUsers.get(room).set(socket.id, username || socket.data.username || 'Someone');
      socket.to(room).emit('typing_users', {
        room,
        users: [...typingUsers.get(room).values()],
      });
    });

    socket.on('typing_stop', ({ room } = {}) => {
      if (!room) return;
      clearTyping(io, room, socket.id);
    });

    // Real-Time Message Dispatch (persisted + acknowledged)
    socket.on('send_message', async (data, ack) => {
      try {
        const room = data?.room;
        const content = data?.content?.trim();
        const sender = data?.sender?.trim() || socket.data.username || 'Anonymous';

        if (!room || !content) {
          throw new Error('Both room and message content are required.');
        }

        const savedMsg = await saveMessage({
          room,
          sender,
          content: content.slice(0, 2000),
        });

        io.to(room).emit('receive_message', savedMsg);

        await logActivity({
          type: 'message',
          title: 'New workspace message',
          message: `${sender}: ${content.slice(0, 120)}`,
          actor: sender,
          room,
          meta: { room, messageId: savedMsg._id },
        });

        // Real-Time Notification Broadcast to the rest of the room
        socket.to(room).emit('new_notification', {
          type: 'message',
          message: `New message from ${sender} in this workspace`,
          timestamp: new Date().toISOString(),
        });

        if (typeof ack === 'function') ack({ ok: true, message: savedMsg });
      } catch (err) {
        logger.error(`send_message failed: ${err.message}`);
        socket.emit('chat_error', { message: err.message });
        if (typeof ack === 'function') ack({ ok: false, error: err.message });
      }
    });

    socket.on('disconnect', () => {
      const rooms = [...(socketRooms.get(socket.id) || [])];
      rooms.forEach((room) => {
        const member = getRoom(room).get(socket.id);
        getRoom(room).delete(socket.id);
        clearTyping(io, room, socket.id);
        emitPresence(io, room);
        if (member) {
          io.to(room).emit('system_event', {
            room,
            message: `${member.username} left the workspace`,
            timestamp: new Date().toISOString(),
          });
        }
      });
      socketRooms.delete(socket.id);
      logger.info(`Socket Disconnected: ${socket.id}`);
      broadcastMetrics(io);
    });
  });
};
