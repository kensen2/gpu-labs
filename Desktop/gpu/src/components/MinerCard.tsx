import React, { useRef, useEffect, useState } from 'react';
import html2canvas from 'html2canvas';

interface MinerCardProps {
  username: string;
  profileImage: string;
  stats: {
    hashrate: number;
    totalMined: number;
    level: number;
  };
  onCapture: (blob: Blob | null) => void;
}

const MinerCard: React.FC<MinerCardProps> = ({ username, profileImage, stats, onCapture }) => {
  const cardRef = useRef<HTMLDivElement>(null);
  const [generated, setGenerated] = useState(false);

  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  
  // Tilt Effect Logic
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!cardRef.current) return;
    
    const card = cardRef.current;
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    const centerX = rect.width / 2;
    const centerY = rect.height / 2;
    
    const rotateX = ((y - centerY) / centerY) * -10; // Max 10 deg tilt
    const rotateY = ((x - centerX) / centerX) * 10;

    setRotation({ x: rotateX, y: rotateY });
  };

  const handleMouseLeave = () => {
    setRotation({ x: 0, y: 0 });
  };

  // Auto-generate card image after mounting and images load
  useEffect(() => {
    if (generated) return;

    const timer = setTimeout(async () => {
      if (cardRef.current) {
        try {
          // Temporarily reset transform for capture or use onclone if supported/needed
          // html2canvas captures the element as is. To ensure flat capture, we can rely on initial state
          // or use onclone to clear transform.
          const canvas = await html2canvas(cardRef.current, {
            useCORS: true,
            backgroundColor: null,
            scale: 2, // High resolution
            onclone: (clonedDoc) => {
              const clonedCard = clonedDoc.querySelector('.miner-card-container') as HTMLElement;
              if (clonedCard) {
                clonedCard.style.transform = 'none';
              }
            }
          });
          canvas.toBlob((blob) => {
            onCapture(blob);
            setGenerated(true);
          });
        } catch (err) {
          console.error("Card generation failed:", err);
        }
      }
    }, 1500); // Wait a bit for images/fonts

    return () => clearTimeout(timer);
  }, [username, profileImage, generated]);

  return (
    <div 
      style={{ 
        perspective: '1000px', 
        display: 'flex', 
        justifyContent: 'center', 
        padding: '20px' 
      }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      {/* The visible card container */}
      <div 
        ref={cardRef}
        className="miner-card-container"
        style={{
          width: '320px',
          height: '480px',
          background: 'linear-gradient(145deg, #0a0a0a, #1a1a1a)',
          borderRadius: '24px',
          border: '2px solid #00f3ff',
          boxShadow: '0 0 30px rgba(0, 243, 255, 0.2)',
          position: 'relative',
          overflow: 'hidden',
          transform: `rotateX(${rotation.x}deg) rotateY(${rotation.y}deg)`,
          transition: 'transform 0.1s ease-out',
          transformStyle: 'preserve-3d',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          fontFamily: "'Segoe UI', sans-serif",
          color: '#fff'
        }}
      >
        {/* Decorative Neon Lines */}
        <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', border: '10px solid rgba(0, 243, 255, 0.1)', borderRadius: '20px', pointerEvents: 'none' }}></div>
        <div style={{ position: 'absolute', top: '20px', right: '20px', width: '40px', height: '40px', borderTop: '2px solid #f0f696', borderRight: '2px solid #f0f696' }}></div>
        <div style={{ position: 'absolute', bottom: '20px', left: '20px', width: '40px', height: '40px', borderBottom: '2px solid #f0f696', borderLeft: '2px solid #f0f696' }}></div>

        {/* Header */}
        <div style={{ marginTop: '30px', textAlign: 'center' }}>
          <div style={{ fontSize: '12px', letterSpacing: '2px', color: '#888' }}>OFFICIAL MINER</div>
          <h2 style={{ margin: '5px 0', fontSize: '28px', color: '#00f3ff', textShadow: '0 0 10px rgba(0, 243, 255, 0.5)' }}>@{username}</h2>
        </div>

        {/* Profile Image Hexagon/Circle */}
        <div style={{ margin: '30px 0', position: 'relative' }}>
          <div style={{
            width: '140px',
            height: '140px',
            borderRadius: '50%',
            border: '4px solid #f0f696',
            overflow: 'hidden',
            boxShadow: '0 0 20px rgba(240, 246, 150, 0.4)',
            background: '#000'
          }}>
            <img 
              src={profileImage || 'https://abs.twimg.com/sticky/default_profile_images/default_profile_400x400.png'} 
              alt="Profile" 
              crossOrigin="anonymous"
              style={{ width: '100%', height: '100%', objectFit: 'cover' }} 
            />
          </div>
          <div style={{
            position: 'absolute',
            bottom: '-15px',
            left: '50%',
            transform: 'translateX(-50%)',
            background: '#bd00ff',
            padding: '4px 12px',
            borderRadius: '12px',
            fontSize: '12px',
            fontWeight: 'bold',
            boxShadow: '0 0 10px #bd00ff'
          }}>
            LEVEL {stats.level}
          </div>
        </div>

        {/* Stats Grid */}
        <div style={{ width: '80%', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', marginTop: '10px' }}>
          <div style={{ background: 'rgba(255,255,255,0.05)', padding: '10px', borderRadius: '8px', textAlign: 'center' }}>
            <div style={{ fontSize: '10px', color: '#aaa' }}>HASH RATE</div>
            <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#56d364' }}>{stats.hashrate} GH/s</div>
          </div>
          <div style={{ background: 'rgba(255,255,255,0.05)', padding: '10px', borderRadius: '8px', textAlign: 'center' }}>
            <div style={{ fontSize: '10px', color: '#aaa' }}>TOTAL MINED</div>
            <div style={{ fontSize: '16px', fontWeight: 'bold', color: '#facc15' }}>{stats.totalMined} BIG</div>
          </div>
        </div>

        {/* Footer */}
        <div style={{ marginTop: 'auto', marginBottom: '20px', fontSize: '10px', color: '#555', letterSpacing: '1px' }}>
          BIGHASHGAME.RAILWAY.APP
        </div>
      </div>
    </div>
  );
};

export default MinerCard;
