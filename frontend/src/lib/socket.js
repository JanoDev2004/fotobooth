import { io } from 'socket.io-client';

const backendUrl = import.meta.env.VITE_BACKEND_URL?.replace(/\/$/, '');

const SOCKET_URL = backendUrl
  ? backendUrl
  : import.meta.env.MODE === 'development'
    ? 'http://localhost:5000'
    : undefined;

let socketInstance = null;

export function getSocket() {
  if (!socketInstance) {
    socketInstance = io(SOCKET_URL, {
      autoConnect: false,
      withCredentials: true,
      transports: ['websocket', 'polling'],
    });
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
