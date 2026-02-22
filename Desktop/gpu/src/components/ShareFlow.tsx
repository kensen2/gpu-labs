import React, { useState } from 'react';
import MinerCard from './MinerCard';

interface ShareFlowProps {
  username: string;
  profileImage: string;
  stats: {
    hashrate: number;
    totalMined: number;
    level: number;
  };
  onComplete: () => void;
}

const ShareFlow: React.FC<ShareFlowProps> = ({ username, profileImage, stats, onComplete }) => {
  const [step, setStep] = useState<1 | 2 | 3>(1); // 1: Connected, 2: Generated, 3: Shared
  const [cardBlob, setCardBlob] = useState<Blob | null>(null);
  const [shared, setShared] = useState(false);

  const handleCardCapture = (blob: Blob | null) => {
    setCardBlob(blob);
    if (blob) setStep(2);
  };

  const handleDownload = () => {
    if (cardBlob) {
      const url = URL.createObjectURL(cardBlob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `bighash-miner-${username}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    }
  };

  const handleCopy = async () => {
    if (cardBlob) {
        try {
            await navigator.clipboard.write([
                new ClipboardItem({
                    'image/png': cardBlob
                })
            ]);
            // Optional: Show a toast or feedback
            alert("Card copied to clipboard!"); 
        } catch (err) {
            console.error('Failed to copy: ', err);
            alert("Failed to copy to clipboard");
        }
    }
  };

  const handleShare = () => {
    // 1. Download (optional, now manual)
    // handleDownload(); 

    // 2. Open Twitter Intent
    const text = `Just started my crypto mining empire on @BIGHASHgame! 🚀\n\nMy Hashrate: ${stats.hashrate} GH/s\nLevel: ${stats.level}\n\nJoin the revolution on Solana! ⛏️💎\n\n#BIGHASH #Solana #CryptoGaming`;
    const tweetUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
    window.open(tweetUrl, '_blank');

    setShared(true);
    setStep(3);
  };

  return (
    <div className="share-flow-container" style={{
      display: 'flex',
      width: '100%',
      maxWidth: '1200px',
      margin: '0 auto',
      minHeight: '80vh',
      gap: '40px',
      padding: '40px',
      alignItems: 'center',
      justifyContent: 'center',
      flexWrap: 'wrap'
    }}>
      {/* Left Panel: Steps & Actions */}
      <div style={{ flex: 1, minWidth: '350px', maxWidth: '500px' }}>
        <h1 style={{ fontSize: '3rem', lineHeight: '1.1', marginBottom: '10px', background: 'linear-gradient(to right, #00f3ff, #00ff9d)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          Welcome Miner
        </h1>
        <h2 style={{ fontSize: '1.5rem', color: '#fff', marginBottom: '30px' }}>Claim Your Identity</h2>

        {/* Progress Steps */}
        <div style={{ display: 'flex', gap: '15px', marginBottom: '40px', fontSize: '14px', color: '#666' }}>
          <span style={{ color: step >= 1 ? '#00ff9d' : '#666' }}>● Connect X</span>
          <span style={{ borderBottom: '1px solid #333', flex: 1, margin: 'auto 0' }}></span>
          <span style={{ color: step >= 2 ? '#00ff9d' : '#666' }}>● Generate Card</span>
          <span style={{ borderBottom: '1px solid #333', flex: 1, margin: 'auto 0' }}></span>
          <span style={{ color: step >= 3 ? '#00ff9d' : '#666' }}>● Share & Claim</span>
        </div>

        {/* User Handle Box */}
        <div style={{ 
          background: '#111', 
          border: '1px solid #333', 
          borderRadius: '12px', 
          padding: '20px', 
          display: 'flex', 
          alignItems: 'center', 
          gap: '15px',
          marginBottom: '30px',
          boxShadow: '0 0 20px rgba(189, 0, 255, 0.1)'
        }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#333', overflow: 'hidden' }}>
            <img src={profileImage || 'https://abs.twimg.com/sticky/default_profile_images/default_profile_400x400.png'} alt="" style={{ width: '100%', height: '100%' }} />
          </div>
          <div style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>@{username}</div>
        </div>

        {/* Rewards Panel */}
        <div style={{ background: 'rgba(255,255,255,0.05)', borderRadius: '16px', padding: '25px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px', fontSize: '14px' }}>
            <span>⚡ Starter Hashrate</span>
            <span style={{ color: '#00ff9d' }}>+10.0 GH/s</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '15px', fontSize: '14px' }}>
            <span>🎁 Welcome Bonus</span>
            <span style={{ color: '#facc15' }}>GTX 1660 Super</span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '25px', fontSize: '14px' }}>
            <span>💰 Token Reward</span>
            <span style={{ color: '#bd00ff' }}>{shared ? 'UNLOCKED' : 'Share to reveal'}</span>
          </div>

          {!shared ? (
            <button 
              onClick={handleShare}
              disabled={!cardBlob}
              style={{
                width: '100%',
                padding: '16px',
                background: !cardBlob ? '#333' : 'linear-gradient(135deg, #00f3ff, #0066ff)',
                border: 'none',
                borderRadius: '8px',
                color: '#fff',
                fontWeight: 'bold',
                fontSize: '16px',
                cursor: !cardBlob ? 'wait' : 'pointer',
                opacity: !cardBlob ? 0.5 : 1
              }}
            >
              {!cardBlob ? 'Generating Card...' : 'Share Card to Unlock Rewards'}
            </button>
          ) : (
            <button 
              onClick={onComplete}
              style={{
                width: '100%',
                padding: '16px',
                background: 'linear-gradient(135deg, #00ff9d, #00cc66)',
                border: 'none',
                borderRadius: '8px',
                color: '#000',
                fontWeight: 'bold',
                fontSize: '16px',
                cursor: 'pointer',
                boxShadow: '0 0 20px rgba(0, 255, 157, 0.4)'
              }}
            >
              CLAIM REWARD & ENTER
            </button>
          )}
          
          <div style={{ textAlign: 'center', marginTop: '15px', fontSize: '12px', color: '#666' }}>
            {!shared ? "Share on X to unlock rewards" : "Reward unlocked!"}
          </div>
        </div>
      </div>

      {/* Right Panel: Card Preview */}
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center' }}>
        <MinerCard 
          username={username} 
          profileImage={profileImage} 
          stats={stats} 
          onCapture={handleCardCapture} 
        />
        
        {/* Action Buttons */}
        <div style={{ display: 'flex', gap: '20px', marginTop: '30px' }}>
          <button
            onClick={handleCopy}
            disabled={!cardBlob}
            title="Copy to Clipboard"
            style={{
              width: '50px',
              height: '50px',
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: cardBlob ? 'pointer' : 'not-allowed',
              opacity: cardBlob ? 1 : 0.5,
              transition: 'all 0.2s',
              backdropFilter: 'blur(5px)'
            }}
            onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)'}
            onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect x="9" y="9" width="13" height="13" rx="2" ry="2" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M5 15H4C2.89543 15 2 14.1046 2 13V4C2 2.89543 2.89543 2 4 2H13C14.1046 2 15 2.89543 15 4V5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
          
          <button
            onClick={handleDownload}
            disabled={!cardBlob}
            title="Download Image"
            style={{
              width: '50px',
              height: '50px',
              borderRadius: '50%',
              background: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.2)',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: cardBlob ? 'pointer' : 'not-allowed',
              opacity: cardBlob ? 1 : 0.5,
              transition: 'all 0.2s',
              backdropFilter: 'blur(5px)'
            }}
            onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.2)'}
            onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)'}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M21 15V19C21 19.5304 20.7893 20.0391 20.4142 20.4142C20.0391 20.7893 19.5304 21 19 21H5C4.46957 21 3.96086 20.7893 3.58579 20.4142C3.21071 20.0391 3 19.5304 3 19V15" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M7 10L12 15L17 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M12 15V3" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

export default ShareFlow;
