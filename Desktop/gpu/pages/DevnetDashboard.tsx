import React, { useState, useEffect } from 'react';

const DevnetDashboard = ({ username = '@kensen2', inviteCode = 'ABC123', onBack }) => {
  const [timeLeft, setTimeLeft] = useState(48 * 60 * 60); // 48 saat

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft(prev => prev - 1), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  const formatTime = (seconds) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div style={{ background: '#0d1117', color: '#ffffff', minHeight: '100vh', padding: '40px', fontFamily: 'monospace' }}>
      <h1 style={{ color: '#58a6ff' }}>Devnet Dashboard</h1>
      <p>Username: {username}</p>
      <p>Invite Code: {inviteCode}</p>
      <p>Time Left: {formatTime(timeLeft)}</p>
      <button onClick={onBack}>Back</button>
      {/* kalan kodun */}
    </div>
  );
};

export default DevnetDashboard;