import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';

function SinglePlayer({ onHome }) {
  const [quote, setQuote] = useState('');
  const [loading, setLoading] = useState(true);
  const [countdown, setCountdown] = useState(3);
  const [userInput, setUserInput] = useState('');
  const [startTime, setStartTime] = useState(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isFinished, setIsFinished] = useState(false);
  const [wpm, setWpm] = useState(0);
  const [accuracy, setAccuracy] = useState(100);

  const inputRef = useRef(null);

  // Fetch quote
  useEffect(() => {
    const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'https://ratracer-intial-v1.onrender.com';
    axios.get(`${SERVER_URL}/api/quote`)
      .then((res) => {
        setQuote(res.data.quote || 'The quick brown fox jumps over the lazy dog.');
        setLoading(false);
      })
      .catch(() => {
        setQuote('The quick brown fox jumps over the lazy dog.');
        setLoading(false);
      });
  }, []);

  // Countdown timer
  useEffect(() => {
    if (!loading && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (!loading && countdown === 0) {
      setStartTime(Date.now());
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }
  }, [loading, countdown]);

  // Stopwatch timer
  useEffect(() => {
    let interval = null;
    if (startTime && !isFinished) {
      interval = setInterval(() => {
        setElapsedTime(Math.floor((Date.now() - startTime) / 1000));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [startTime, isFinished]);

  const handleInputChange = (e) => {
    if (countdown > 0 || isFinished) return;

    const value = e.target.value;
    setUserInput(value);

    let correctCount = 0;
    for (let i = 0; i < value.length; i++) {
      if (value[i] === quote[i]) {
        correctCount++;
      }
    }

    const seconds = startTime ? (Date.now() - startTime) / 1000 : 1;
    const minutes = Math.max(seconds / 60, 0.01);
    const calculatedWpm = Math.floor((correctCount / 5) / minutes);
    const calculatedAcc = value.length > 0 ? Math.floor((correctCount / value.length) * 100) : 100;

    setWpm(calculatedWpm);
    setAccuracy(calculatedAcc);

    if (value === quote) {
      setIsFinished(true);
    }
  };

  if (loading) {
    return <div className="container"><p>Loading quote...</p></div>;
  }

  return (
    <div className="container">
      <h2>Single Player Mode</h2>
      <p><strong>Time:</strong> {elapsedTime}s | <strong>WPM:</strong> {wpm} | <strong>Accuracy:</strong> {accuracy}%</p>

      {countdown > 0 ? (
        <h3>Starting in: {countdown}...</h3>
      ) : isFinished ? (
        <div style={{ margin: '20px 0' }}>
          <h3>Finished! 🎉</h3>
          <p><strong>Final WPM:</strong> {wpm}</p>
          <p><strong>Final Accuracy:</strong> {accuracy}%</p>
          <p><strong>Total Time:</strong> {elapsedTime} seconds</p>
          <button onClick={onHome} style={{ marginTop: '10px' }}>Back to Home</button>
        </div>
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
            placeholder="Type quote here..."
            style={{ width: '100%' }}
          />

          <div style={{ marginTop: '15px' }}>
            <button onClick={onHome}>Back to Home</button>
          </div>
        </>
      )}
    </div>
  );
}

export default SinglePlayer;
