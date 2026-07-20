import React from 'react';

function Result({ winner, players, onHome }) {
  return (
    <div className="container">
      <h2>Race Results</h2>

      {winner ? (
        <h3>Winner: {winner.name} 🎉</h3>
      ) : (
        <h3>Race Ended</h3>
      )}

      <div style={{ margin: '20px 0' }}>
        <h4>Leaderboard:</h4>
        <table border="1" cellPadding="5" style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr>
              <th>Rank</th>
              <th>Player</th>
              <th>WPM</th>
              <th>Accuracy</th>
            </tr>
          </thead>
          <tbody>
            {players
              .slice()
              .sort((a, b) => b.wpm - a.wpm)
              .map((player, index) => (
                <tr key={player.id}>
                  <td>{index + 1}</td>
                  <td>{player.name}</td>
                  <td>{player.wpm}</td>
                  <td>{player.accuracy}%</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>

      <button onClick={onHome}>Back to Home</button>
    </div>
  );
}

export default Result;
