import React, { useState } from 'react';
import { socket } from '../socket';

function Home({ onSinglePlayer }) {
  const [name, setName] = useState('');
  const [roomCode, setRoomCode] = useState('');

  const handleCreateRoom = () => {
    if (!name.trim()) {
      alert('Please enter your name');
      return;
    }
    socket.emit('create-room', { name: name.trim() });
  };

  const handleJoinRoom = () => {
    if (!name.trim()) {
      alert('Please enter your name');
      return;
    }
    if (!roomCode.trim()) {
      alert('Please enter a room code');
      return;
    }
    socket.emit('join-room', { name: name.trim(), roomCode: roomCode.trim() });
  };

  return (
    <div className="container">
      <h1>TypeSprint</h1>

      <div>
        <button onClick={onSinglePlayer}>Single Player</button>
      </div>

      <hr style={{ margin: '15px 0' }} />

      <h3>Multiplayer</h3>
      <div>
        <label>Name: </label>
        <input
          type="text"
          placeholder="Enter your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </div>

      <div style={{ marginTop: '10px' }}>
        <button onClick={handleCreateRoom}>Create Room</button>
      </div>

      <div style={{ marginTop: '15px' }}>
        <label>Room: </label>
        <input
          type="text"
          placeholder="Enter room code"
          value={roomCode}
          onChange={(e) => setRoomCode(e.target.value)}
        />
      </div>

      <div style={{ marginTop: '10px' }}>
        <button onClick={handleJoinRoom}>Join Room</button>
      </div>
    </div>
  );
}

export default Home;
