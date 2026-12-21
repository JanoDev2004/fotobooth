import { Server } from 'socket.io';

let ioInstance = null;
const duoRooms = new Map(); // code -> Set<socketId>

function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return duoRooms.has(code) ? generateRoomCode() : code;
}

function leaveCurrentDuoRoom(socket) {
  const code = socket.data?.duoCode;
  if (!code) return;
  const members = duoRooms.get(code);
  if (members) {
    members.delete(socket.id);
    socket.to(`duo:${code}`).emit('duo_peer_left', { peerId: socket.id });
    if (members.size === 0) {
      duoRooms.delete(code);
    }
  }
  socket.leave(`duo:${code}`);
  socket.data.duoCode = null;
}

export function initSocketServer(httpServer) {
  const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
    .split(',')
    .map((origin) => origin.trim().replace(/\/$/, ''))
    .filter(Boolean);

  ioInstance = new Server(httpServer, {
    cors: {
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
          return callback(null, true);
        }
        // Allow Render/same-host production origins when CLIENT_URL is not yet updated
        if (process.env.NODE_ENV === 'production' && origin.endsWith('.onrender.com')) {
          return callback(null, true);
        }
        return callback(new Error(`Socket CORS blocked for origin: ${origin}`));
      },
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  ioInstance.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // Join session room (for multi-device or live preview sync)
    socket.on('join_session', (sessionId) => {
      socket.join(sessionId);
      console.log(`Socket ${socket.id} joined session: ${sessionId}`);
    });

    // Admin: Join real-time feedback notification room
    socket.on('join_admin_notifications', () => {
      socket.join('admin:notifications');
    });

    socket.on('leave_admin_notifications', () => {
      socket.leave('admin:notifications');
    });

    // Duo: Create a 2-user booth room
    socket.on('duo_create', (ack) => {
      leaveCurrentDuoRoom(socket);
      const code = generateRoomCode();
      duoRooms.set(code, new Set([socket.id]));
      socket.join(`duo:${code}`);
      socket.data.duoCode = code;
      ack?.({ ok: true, code, peers: 1 });
    });

    // Duo: Join an existing 2-user booth room by code
    socket.on('duo_join', ({ code } = {}, ack) => {
      const normalized = String(code || '').trim().toUpperCase();
      if (!normalized || !duoRooms.has(normalized)) {
        ack?.({ ok: false, error: 'Room code not found' });
        return;
      }
      const members = duoRooms.get(normalized);
      if (members.size >= 2 && !members.has(socket.id)) {
        ack?.({ ok: false, error: 'Duo room is already full' });
        return;
      }

      leaveCurrentDuoRoom(socket);
      members.add(socket.id);
      socket.join(`duo:${normalized}`);
      socket.data.duoCode = normalized;

      socket.to(`duo:${normalized}`).emit('duo_peer_joined', { peerId: socket.id });
      ack?.({ ok: true, code: normalized, peers: members.size });
    });

    // Duo: Relay WebRTC signaling (offer, answer, ice-candidate)
    socket.on('duo_signal', ({ code, payload } = {}) => {
      const roomCode = String(code || socket.data?.duoCode || '').trim().toUpperCase();
      if (!roomCode || !payload) return;
      socket.to(`duo:${roomCode}`).emit('duo_signal', {
        from: socket.id,
        payload
      });
    });

    // Duo: Sync capture countdown trigger
    socket.on('duo_start_countdown', ({ code } = {}) => {
      const roomCode = String(code || socket.data?.duoCode || '').trim().toUpperCase();
      if (!roomCode) return;
      socket.to(`duo:${roomCode}`).emit('duo_start_countdown');
    });

    socket.on('duo_leave', () => {
      leaveCurrentDuoRoom(socket);
    });

    socket.on('disconnect', () => {
      leaveCurrentDuoRoom(socket);
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });

  return ioInstance;
}

export function getIO() {
  if (!ioInstance) {
    throw new Error('Socket.io server has not been initialized.');
  }
  return ioInstance;
}
