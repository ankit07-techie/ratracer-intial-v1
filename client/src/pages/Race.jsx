import React, { useState, useEffect, useRef } from 'react';
import { socket } from '../socket';

function Race({ roomCode, quote, players }) {
  const [countdown, setCountdown] = useState(3);
  const [userInput, setUserInput] = useState('');
  const [startTime, setStartTime] = useState(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const inputRef = useRef(null);

  // Countdown timer
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      setStartTime(Date.now());
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }
  }, [countdown]);

  // Elapsed race timer
  useEffect(() => {
    let interval = null;
    if (startTime && !isFinished) {
      interval = setInterval(() => {
        setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [startTime, isFinished]);

  // WPM & Accuracy Calculation
  const calculateStats = (value) => {
    let correctCount = 0;
    for (let i = 0; i < value.length; i++) {
      if (value[i] === quote[i]) {
        correctCount++;
      }
    }

    const progress = Math.min(100, Math.floor((correctCount / quote.length) * 100));
    const seconds = startTime ? (Date.now() - startTime) / 1000 : 1;
    const minutes = Math.max(seconds / 60, 0.01);
    const wpm = Math.floor((correctCount / 5) / minutes);
    const accuracy = value.length > 0 ? Math.floor((correctCount / value.length) * 100) : 100;

    return { progress, wpm, accuracy };
  };

  const handleInputChange = (e) => {
    if (countdown > 0 || isFinished) return;

    const value = e.target.value;
    setUserInput(value);

    const { progress, wpm, accuracy } = calculateStats(value);

    // Emit live typing progress
    socket.emit('typing', { roomCode, progress, wpm, accuracy });

    // Check if finished
    if (value === quote) {
      setIsFinished(true);
      socket.emit('finish', { roomCode, wpm, accuracy });
    }
  };

  return (
    <div className="container">
      <h2>Race</h2>
      <p><strong>Time:</strong> {elapsedTime}s</p>

      {countdown > 0 ? (
        <h3>Starting in: {countdown}...</h3>
      ) : (
        <>
          <div style={{ margin: '15px 0', border: '1px solid #ccc', padding: '10px' }}>
            <p>
              {quote.split('').map((char, index) => {
                let color = '#000';
                if (index < userInput.length) {
                  color = userInput[index] === char ? 'green' : 'red';
                }
                return (
                  <span key={index} style={{ color, textDecoration: index === userInput.length ? 'underline' : 'none' }}>
                    {char}
                  </span>
                );
              })}
            </p>
          </div>

          <input
            ref={inputRef}
            type="text"
            value={userInput}
            onChange={handleInputChange}
            disabled={isFinished}
            placeholder="Type quote here..."
            style={{ width: '100%' }}
          />

          <div style={{ margin: '20px 0' }}>
            <h4>Players Live Progress:</h4>
            {players.map((p) => (
              <div key={p.id} style={{ margin: '10px 0' }}>
                <p>
                  {p.name} {p.id === socket.id ? '(You)' : ''}: {p.progress}% | WPM: {p.wpm} | Acc: {p.accuracy}%
                </p>
                <div style={{ border: '1px solid #000', width: '100%', height: '15px' }}>
                  <div style={{ width: `${p.progress}%`, height: '100%', background: '#000' }}></div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default Race;
