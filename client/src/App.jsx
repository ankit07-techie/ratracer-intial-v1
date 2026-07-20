import React, { useState, useEffect } from 'react';
import { socket } from './socket';
import Home from './pages/Home.jsx';
import WaitingRoom from './pages/WaitingRoom.jsx';
import Race from './pages/Race.jsx';
import Result from './pages/Result.jsx';
import SinglePlayer from './pages/SinglePlayer.jsx';

function App() {
  const [screen, setScreen] = useState('home'); // 'home', 'waiting', 'race', 'result', 'singleplayer'
  const [room, setRoom] = useState(null);
  const [quote, setQuote] = useState('');
  const [players, setPlayers] = useState([]);
  const [winner, setWinner] = useState(null);

  useEffect(() => {
    // Socket Listeners
    socket.on('room-created', ({ room }) => {
      setRoom(room);
      setPlayers(room.players);
      setScreen('waiting');
    });

    socket.on('player-joined', ({ room }) => {
      setRoom(room);
      setPlayers(room.players);
      setScreen('waiting');
    });

    socket.on('game-start', ({ quote, room }) => {
      setQuote(quote);
      setRoom(room);
      setPlayers(room.players);
      setWinner(null);
      setScreen('race');
    });

    socket.on('progress-update', ({ players }) => {
      setPlayers(players);
    });

    socket.on('winner', ({ winner, players }) => {
      setWinner(winner);
      setPlayers(players);
      setScreen('result');
    });

    socket.on('player-left', ({ room }) => {
      setRoom(room);
      setPlayers(room.players);
    });

    socket.on('error-message', (msg) => {
      alert(msg);
    });

    return () => {
      socket.off('room-created');
      socket.off('player-joined');
      socket.off('game-start');
      socket.off('progress-update');
      socket.off('winner');
      socket.off('player-left');
      socket.off('error-message');
    };
  }, []);

  const handleGoHome = () => {
    setRoom(null);
    setQuote('');
    setPlayers([]);
    setWinner(null);
    setScreen('home');
  };

  return (
    <div>
      {screen === 'home' && (
        <Home onSinglePlayer={() => setScreen('singleplayer')} />
      )}

      {screen === 'waiting' && room && (
        <WaitingRoom room={room} />
      )}

      {screen === 'race' && room && (
        <Race roomCode={room.roomCode} quote={quote} players={players} />
      )}

      {screen === 'result' && (
        <Result winner={winner} players={players} onHome={handleGoHome} />
      )}

      {screen === 'singleplayer' && (
        <SinglePlayer onHome={handleGoHome} />
      )}
    </div>
  );
}

export default App;
