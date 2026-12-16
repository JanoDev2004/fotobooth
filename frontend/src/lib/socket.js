// Standalone Local Socket Adapter (BroadcastChannel + localStorage)
// Backend reconnection note:
// Re-enable `import { io } from 'socket.io-client'` and connect to VITE_BACKEND_URL
// to restore multi-device Socket.io signaling through the backend server.

const CHANNEL_NAME = 'fotobooth_duo_signaling';
const ROOM_REGISTRY_KEY = 'fotobooth_duo_rooms';
const ROOM_TTL_MS = 60 * 60 * 1000; // 1 hour

function readRooms() {
  try {
    const raw = localStorage.getItem(ROOM_REGISTRY_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    const now = Date.now();
    const cleaned = {};
    for (const [code, room] of Object.entries(parsed)) {
      if (room && now - (room.updatedAt || 0) < ROOM_TTL_MS) {
        cleaned[code] = room;
      }
    }
    return cleaned;
  } catch {
    return {};
  }
}

function writeRooms(rooms) {
  try {
    localStorage.setItem(ROOM_REGISTRY_KEY, JSON.stringify(rooms));
  } catch {
    // Ignore storage errors
  }
}

function generateRoomCode(existingRooms) {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return existingRooms[code] ? generateRoomCode(existingRooms) : code;
}

class LocalBroadcastSocket {
  constructor() {
    this.id = `local-${Math.random().toString(36).slice(2, 10)}`;
    this.connected = false;
    this.listeners = new Map();
    this.channel = null;
    this.currentCode = null;
    this.unloadBound = false;
  }

  _ensureChannel() {
    if (!this.channel && typeof BroadcastChannel !== 'undefined') {
      this.channel = new BroadcastChannel(CHANNEL_NAME);
      this.channel.onmessage = (e) => {
        const msg = e.data;
        if (!msg || msg.from === this.id) return;
        if (msg.code && this.currentCode && msg.code !== this.currentCode) return;
        this._dispatchLocal(msg.event, msg.data);
      };
    }

    if (!this.unloadBound && typeof window !== 'undefined') {
      this.unloadBound = true;
      window.addEventListener('beforeunload', () => {
        this._leaveRoom();
      });
    }
  }

  _dispatchLocal(event, payload) {
    const handlers = this.listeners.get(event);
    if (!handlers) return;
    handlers.forEach((fn) => {
      try {
        fn(payload);
      } catch (err) {
        console.warn(`Local socket listener error for "${event}":`, err);
      }
    });
  }

  _broadcast(event, code, data) {
    this._ensureChannel();
    if (this.channel) {
      this.channel.postMessage({
        event,
        code,
        from: this.id,
        data,
      });
    }
  }

  _leaveRoom() {
    const code = this.currentCode;
    if (!code) return;
    const rooms = readRooms();
    const room = rooms[code];
    if (room && Array.isArray(room.peers)) {
      room.peers = room.peers.filter((p) => p !== this.id);
      if (room.peers.length === 0) {
        delete rooms[code];
      } else {
        room.updatedAt = Date.now();
        rooms[code] = room;
      }
      writeRooms(rooms);
    }
    this._broadcast('duo_peer_left', code, { peerId: this.id });
    this.currentCode = null;
  }

  connect() {
    this._ensureChannel();
    this.connected = true;
    return this;
  }

  disconnect() {
    this._leaveRoom();
    this.connected = false;
    if (this.channel) {
      this.channel.close();
      this.channel = null;
    }
  }

  on(event, handler) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, new Set());
    }
    this.listeners.get(event).add(handler);
    return this;
  }

  off(event, handler) {
    if (!handler) {
      this.listeners.delete(event);
      return this;
    }
    this.listeners.get(event)?.delete(handler);
    return this;
  }

  emit(event, arg1, arg2) {
    this._ensureChannel();
    const ack = typeof arg1 === 'function' ? arg1 : typeof arg2 === 'function' ? arg2 : null;
    const payload = typeof arg1 === 'function' ? undefined : arg1;

    if (event === 'duo_create') {
      this._leaveRoom();
      const rooms = readRooms();
      const code = generateRoomCode(rooms);
      rooms[code] = { peers: [this.id], updatedAt: Date.now() };
      writeRooms(rooms);
      this.currentCode = code;
      ack?.({ ok: true, code, peers: 1 });
      return this;
    }

    if (event === 'duo_join') {
      const normalized = String(payload?.code || '').trim().toUpperCase();
      const rooms = readRooms();
      const room = rooms[normalized];
      if (!normalized || !room) {
        ack?.({ ok: false, error: 'Room code not found' });
        return this;
      }
      const peers = Array.isArray(room.peers) ? room.peers : [];
      if (peers.length >= 2 && !peers.includes(this.id)) {
        ack?.({ ok: false, error: 'Duo room is already full' });
        return this;
      }

      this._leaveRoom();
      const latestRooms = readRooms();
      const target = latestRooms[normalized] || { peers: [], updatedAt: Date.now() };
      if (!target.peers.includes(this.id)) {
        target.peers.push(this.id);
      }
      target.updatedAt = Date.now();
      latestRooms[normalized] = target;
      writeRooms(latestRooms);

      this.currentCode = normalized;
      this._broadcast('duo_peer_joined', normalized, { peerId: this.id });
      ack?.({ ok: true, code: normalized, peers: target.peers.length });
      return this;
    }

    if (event === 'duo_signal') {
      const roomCode = String(payload?.code || this.currentCode || '').trim().toUpperCase();
      if (!roomCode || !payload?.payload) return this;
      this._broadcast('duo_signal', roomCode, {
        from: this.id,
        payload: payload.payload,
      });
      return this;
    }

    if (event === 'duo_start_countdown') {
      const roomCode = String(payload?.code || this.currentCode || '').trim().toUpperCase();
      if (!roomCode) return this;
      this._broadcast('duo_start_countdown', roomCode, {});
      return this;
    }

    if (event === 'duo_leave') {
      this._leaveRoom();
      return this;
    }

    return this;
  }
}

let socketInstance = null;

export function getSocket() {
  if (!socketInstance) {
    socketInstance = new LocalBroadcastSocket();
  }
  return socketInstance;
}

export function connectSocket() {
  const socket = getSocket();
  if (!socket.connected) {
    socket.connect();
  }
  return socket;
}

export function disconnectSocket() {
  if (socketInstance && socketInstance.connected) {
    socketInstance.disconnect();
  }
}
