import React from 'react';
import { socket } from '../socket';

function WaitingRoom({ room }) {
  const isHost = socket.id === room.host;

  const handleStartGame = () => {
    socket.emit('start-game', { roomCode: room.roomCode });
  };

  return (
    <div className="container">
      <h2>Waiting Room</h2>
      <p><strong>Room Code:</strong> {room.roomCode}</p>

      <div style={{ margin: '15px 0' }}>
        <h4>Players:</h4>
        <ul>
          {room.players.map((player) => (
            <li key={player.id}>
              {player.name} {player.id === socket.id ? '(You)' : ''} {player.id === room.host ? '[Host]' : ''}
            </li>
          ))}
        </ul>
      </div>

      {isHost ? (
        <button onClick={handleStartGame}>Start Game</button>
      ) : (
        <p>Waiting for host to start the game...</p>
      )}
    </div>
  );
}

export default WaitingRoom;
