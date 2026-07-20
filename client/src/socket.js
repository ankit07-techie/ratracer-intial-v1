import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SERVER_URL || 'https://ratracer-intial-v1.onrender.com';

export const socket = io(SOCKET_URL, {
  autoConnect: true
});
