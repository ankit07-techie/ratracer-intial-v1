const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const axios = require('axios');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

// Fallback quotes if external API fails
const FALLBACK_QUOTES = [
  "The quick brown fox jumps over the lazy dog.",
  "Practice makes perfect when typing fast and accurately.",
  "Code is like humor. When you have to explain it, it is bad.",
  "Simplicity is the soul of efficiency."
];

// Helper to fetch a random quote
async function getRandomQuote() {
  try {
    const response = await axios.get('https://api.quotable.io/random', { timeout: 3000 });
    if (response.data && response.data.content) {
      return response.data.content;
    }
  } catch (err) {
    console.log('Failed to fetch external quote, using fallback:', err.message);
  }
  const randomIndex = Math.floor(Math.random() * FALLBACK_QUOTES.length);
  return FALLBACK_QUOTES[randomIndex];
}

// Endpoint to get a quote (used by Single Player)
app.get('/api/quote', async (req, res) => {
  const quote = await getRandomQuote();
  res.json({ quote });
});

// Helper to generate a 6-character room code
function generateRoomCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
}

// In-memory room storage
const rooms = {};

io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  // 1. Create Room
  socket.on('create-room', async ({ name }) => {
    const roomCode = generateRoomCode();
    const player = {
      id: socket.id,
      name: name || 'Host',
      progress: 0,
      wpm: 0,
      accuracy: 100,
      isFinished: false
    };

    rooms[roomCode] = {
      roomCode,
      host: socket.id,
      players: [player],
      quote: '',
      started: false,
      winner: null
    };

    socket.join(roomCode);
    socket.emit('room-created', { roomCode, room: rooms[roomCode] });
  });

  // 2. Join Room
  socket.on('join-room', ({ name, roomCode }) => {
    const cleanCode = (roomCode || '').toUpperCase().trim();
    const room = rooms[cleanCode];

    if (!room) {
      socket.emit('error-message', 'Room not found');
      return;
    }

    if (room.started) {
      socket.emit('error-message', 'Race already started');
      return;
    }

    const player = {
      id: socket.id,
      name: name || 'Player',
      progress: 0,
      wpm: 0,
      accuracy: 100,
      isFinished: false
    };

    room.players.push(player);
    socket.join(cleanCode);

    io.to(cleanCode).emit('player-joined', { room });
  });

  // 3. Start Game
  socket.on('start-game', async ({ roomCode }) => {
    const room = rooms[roomCode];
    if (!room) return;

    // Fetch quote for room
    const quote = await getRandomQuote();
    room.quote = quote;
    room.started = true;
    room.winner = null;

    // Reset player stats
    room.players.forEach(p => {
      p.progress = 0;
      p.wpm = 0;
      p.accuracy = 100;
      p.isFinished = false;
    });

    io.to(roomCode).emit('game-start', { quote: room.quote, room });
  });

  // 4. Typing Progress Update
  socket.on('typing', ({ roomCode, progress, wpm, accuracy }) => {
    const room = rooms[roomCode];
    if (!room) return;

    const player = room.players.find(p => p.id === socket.id);
    if (player) {
      player.progress = progress;
      player.wpm = wpm;
      player.accuracy = accuracy;
    }

    io.to(roomCode).emit('progress-update', { players: room.players });
  });

  // 5. Finish Race
  socket.on('finish', ({ roomCode, wpm, accuracy }) => {
    const room = rooms[roomCode];
    if (!room) return;

    const player = room.players.find(p => p.id === socket.id);
    if (player) {
      player.progress = 100;
      player.wpm = wpm;
      player.accuracy = accuracy;
      player.isFinished = true;
    }

    // First player to finish is the winner
    if (!room.winner) {
      room.winner = player;
    }

    const allFinished = room.players.every(p => p.isFinished);
    io.to(roomCode).emit('progress-update', { players: room.players });

    // Broadcast winner
    io.to(roomCode).emit('winner', { winner: room.winner, players: room.players, allFinished });
  });

  // Disconnect handler
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);

    // Remove player from active rooms
    Object.keys(rooms).forEach(code => {
      const room = rooms[code];
      const playerIndex = room.players.findIndex(p => p.id === socket.id);

      if (playerIndex !== -1) {
        room.players.splice(playerIndex, 1);

        if (room.players.length === 0) {
          delete rooms[code];
        } else {
          // If host left, pass host to next player
          if (room.host === socket.id) {
            room.host = room.players[0].id;
          }
          io.to(code).emit('player-left', { room });
        }
      }
    });
  });
});

const PORT = 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
