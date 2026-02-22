import { useState, useEffect } from 'react';

type Props = {
  username?: string;
  profileImage?: string;
  onBack?: () => void;
};

const DevnetDashboard = ({ username = '@kensen2', profileImage = '', onBack }: Props) => {
  const [timeLeft, setTimeLeft] = useState(48 * 60 * 60);
  const [hasFollowed, setHasFollowed] = useState(false);
  const [badgeUrl, setBadgeUrl] = useState<string | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const [loadingBadge, setLoadingBadge] = useState(true);

  // Timer kalıcı
  useEffect(() => {
    const savedStartTime = localStorage.getItem('devnet_start_time');
    const now = Date.now();

    if (!savedStartTime) {
      localStorage.setItem('devnet_start_time', now.toString());
      setTimeLeft(48 * 60 * 60);
    } else {
      const elapsed = Math.floor((now - parseInt(savedStartTime, 10)) / 1000);
      const remaining = Math.max(0, 48 * 60 * 60 - elapsed);
      setTimeLeft(remaining);
    }
  }, []);

  useEffect(() => {
    if (timeLeft <= 0) return;
    const timer = setInterval(() => setTimeLeft(prev => Math.max(0, prev - 1)), 1000);
    return () => clearInterval(timer);
  }, [timeLeft]);

  useEffect(() => {
    const followed = localStorage.getItem('followed_bighashgame') === 'true';
    setHasFollowed(followed);
  }, []);

  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => setToast(null), 3000);
      return () => clearTimeout(t);
    }
  }, [toast]);

  // Server-side badge üretimi (API çağrısı) – log ekledim
  useEffect(() => {
    const generateBadge = async () => {
      if (!profileImage) {
        setLoadingBadge(false);
        console.log('Profil resmi yok, badge çağrısı atlandı');
        return;
      }

      setLoadingBadge(true);
      console.log('Badge API çağrısı başlıyor:', { profileImageUrl: profileImage, username });

      try {
        const response = await fetch('/api/generate-badge', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ profileImageUrl: profileImage, username }),
        });

        console.log('API yanıt status:', response.status);

        const data = await response.json();
        console.log('API yanıt data:', data);

        if (data.image) {
          setBadgeUrl(data.image);
          console.log('Badge URL set edildi:', data.image);
        } else {
          setToast("Badge oluşturulamadı: " + (data.error || 'Bilinmeyen hata'));
          console.log('Badge oluşturulamadı:', data);
        }
      } catch (err: unknown) {
        console.error('Badge API hatası:', err);
        setToast("Sunucu hatası: " + (err instanceof Error ? err.message : 'Bilinmeyen hata'));
      } finally {
        setLoadingBadge(false);
        console.log('Badge yükleme tamamlandı');
      }
    };

    generateBadge();
  }, [profileImage, username]);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const getTimerColor = () => {
    if (timeLeft > 12 * 3600) return '#C4B5FD';
    if (timeLeft > 4 * 3600) return '#AB9FF2';
    return '#FF6B00';
  };

  const handleFollowClick = () => {
    localStorage.setItem('followed_bighashgame', 'true');
    setHasFollowed(true);
  };

  const copyInviteLink = () => {
    setToast("Invite kodu X'te paylaşınca aktif olur!");
  };

  const shareOnX = () => {
    const text = encodeURIComponent(`BIG HASH FUN badge'im hazır! Invite code kazanmak için takip et ve paylaş @bighashgame #BIGHASHFUN`);
    window.open(`https://x.com/intent/tweet?text=${text}`, '_blank');
  };

  const leaderboard = [
    { rank: 1, username: '@kensen2', followers: 1200 },
    { rank: 2, username: '@binnur', followers: 850 },
    { rank: 3, username: '@grokfan', followers: 650 },
    { rank: 4, username: '@devnetking', followers: 420 },
  ];

  return (
    <div style={{ 
      background: '#0d0b1f', 
      color: '#ffffff', 
      minHeight: '100vh', 
      padding: '15px', 
      fontFamily: 'monospace',
      position: 'relative',
      overflowX: 'hidden'
    }}>
      {/* Arka plan */}
      <div style={{ 
        position: 'absolute', 
        inset: 0, 
        opacity: 0.06, 
        pointerEvents: 'none',
        background: 'linear-gradient(to right, #AB9FF212 1px, transparent 1px), linear-gradient(to bottom, #AB9FF212 1px, transparent 1px)',
        backgroundSize: '40px 40px'
      }} />

      <div style={{ position: 'relative', zIndex: 1, maxWidth: '1000px', margin: '0 auto' }}>
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' }}>
          <h1 style={{ fontSize: 'clamp(28px, 8vw, 40px)', fontWeight: 'bold', color: '#C4B5FD' }}>
            BIG HASH FUN
          </h1>
          <button
            onClick={onBack}
            style={{ 
              background: '#1a0d2e', 
              color: '#C4B5FD', 
              padding: '8px 16px', 
              borderRadius: '8px', 
              border: '1px solid #AB9FF2', 
              cursor: 'pointer',
              fontSize: 'clamp(12px, 4vw, 14px)'
            }}
          >
            ← Ana Menü
          </button>
        </div>

        {/* Badge – En üstte */}
        <div style={{ 
          background: 'rgba(26, 13, 46, 0.7)', 
          border: '3px solid #FF6B00', 
          borderRadius: '16px', 
          padding: '20px', 
          marginBottom: '20px', 
          textAlign: 'center',
          boxShadow: '0 0 25px rgba(255, 107, 0, 0.4)'
        }}>
          <h3 style={{ color: '#C4B5FD', fontSize: 'clamp(22px, 6vw, 28px)', marginBottom: '10px' }}>
            Your Miner Badge
          </h3>
          {loadingBadge ? (
            <p style={{ color: '#C4B5FD' }}>Badge sunucudan yükleniyor...</p>
          ) : badgeUrl ? (
            <div>
              <img 
                src={badgeUrl} 
                alt="Your Miner Badge" 
                style={{ 
                  maxWidth: '90%', 
                  borderRadius: '12px', 
                  border: '4px solid #AB9FF2', 
                  boxShadow: '0 0 25px rgba(171, 159, 242, 0.5)',
                  marginBottom: '15px'
                }} 
              />
              <p style={{ color: '#FF6B00', fontSize: 'clamp(14px, 4vw, 16px)', marginBottom: '10px' }}>
                Invite code kazanmak için X'te paylaş!
              </p>
              <a 
                href={badgeUrl} 
                download={`bighashfun-miner-${username.replace('@', '')}.png`}
                style={{
                  background: '#7C3AED',
                  color: '#fff',
                  padding: '10px 25px',
                  borderRadius: '999px',
                  textDecoration: 'none',
                  fontWeight: 'bold',
                  display: 'inline-block',
                  fontSize: 'clamp(14px, 4vw, 16px)',
                  boxShadow: '0 0 15px rgba(124, 58, 237, 0.6)'
                }}
              >
                Download & Share on X
              </a>
            </div>
          ) : (
            <p style={{ color: '#FF6B00' }}>Badge oluşturulamadı.</p>
          )}
        </div>

        {/* Onay Kutusu */}
        <div style={{
          background: 'linear-gradient(135deg, #1a1a2e, #1a0d2e)',
          padding: '20px 15px',
          borderRadius: '16px',
          textAlign: 'center',
          border: '2px solid #AB9FF2',
          marginBottom: '20px'
        }}>
          <div style={{ fontSize: 'clamp(32px, 9vw, 44px)', color: '#C4B5FD', marginBottom: '10px' }}>✓ Onaylandı</div>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ width: '60px', height: '60px', borderRadius: '50%', overflow: 'hidden', border: '3px solid #FF6B00' }}>
              <img src={profileImage || `https://api.dicebear.com/9.x/avataaars/svg?seed=${username}`} alt="Avatar" style={{ width: '100%', height: '100%' }} />
            </div>
            <div>
              <h2 style={{ fontSize: 'clamp(22px, 6vw, 28px)', color: '#C4B5FD' }}>{username}</h2>
              <p style={{ color: '#cccccc', fontSize: 'clamp(12px, 4vw, 14px)' }}>X Bağlantısı Başarılı</p>
            </div>
          </div>
        </div>

        {/* Invite Code – Gizli */}
        <div style={{
          background: '#161b22',
          padding: '20px',
          borderRadius: '12px',
          textAlign: 'center',
          marginBottom: '20px'
        }}>
          <h3 style={{ color: '#C4B5FD', fontSize: 'clamp(20px, 5vw, 26px)', marginBottom: '10px' }}>
            Senin Invite Kodun
          </h3>
          <div style={{ 
            fontSize: 'clamp(32px, 10vw, 48px)', 
            letterSpacing: '6px', 
            fontWeight: 'bold',
            color: '#FF6B00'
          }}>
            ****** (X'te paylaşınca görünür)
          </div>
          <p style={{ color: '#888', fontSize: 'clamp(13px, 4vw, 15px)', marginTop: '10px' }}>
            Invite code kazanmak için X'te paylaş!
          </p>
        </div>

        {/* Timer */}
        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <h3 style={{ color: '#AB9FF2', fontSize: 'clamp(16px, 5vw, 22px)' }}>Invite Süresi Kalan</h3>
          <div style={{ 
            fontSize: 'clamp(32px, 9vw, 44px)', 
            fontWeight: 'bold',
            color: getTimerColor()
          }}>
            {formatTime(timeLeft)}
          </div>
        </div>

        {/* Takip Butonu */}
        {!hasFollowed && (
          <div style={{ background: 'rgba(171, 159, 242, 0.15)', border: '2px solid #AB9FF2', borderRadius: '12px', padding: '15px', marginBottom: '20px', textAlign: 'center' }}>
            <p style={{ color: '#C4B5FD', fontSize: 'clamp(14px, 4vw, 16px)', fontWeight: 'bold' }}>
              Devam etmek için @bighashgame'i takip et!
            </p>
          </div>
        )}

        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <a
            href="https://x.com/bighashgame"
            target="_blank"
            onClick={handleFollowClick}
            style={{
              background: hasFollowed ? '#FF6B00' : '#AB9FF2',
              color: hasFollowed ? '#000' : '#000',
              padding: '12px 35px',
              borderRadius: '999px',
              textDecoration: 'none',
              fontSize: 'clamp(14px, 4vw, 18px)',
              fontWeight: 'bold',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              boxShadow: hasFollowed ? '0 0 15px #FF6B00' : '0 0 12px #AB9FF2'
            }}
          >
            {hasFollowed ? '✓ Takip Edildi' : '@bighashgame\'i Takip Et'}
          </a>
        </div>

        {/* Paylaş Butonları */}
        <div style={{ textAlign: 'center', marginBottom: '30px', display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '12px' }}>
          <button onClick={copyInviteLink} style={{ background: '#7C3AED', color: '#fff', padding: '10px 25px', borderRadius: '999px', border: 'none', fontSize: 'clamp(14px, 4vw, 16px)', cursor: 'pointer' }}>
            Badge Paylaş
          </button>
          <button onClick={shareOnX} style={{ background: '#000', color: '#fff', padding: '10px 25px', border: '2px solid #C4B5FD', borderRadius: '999px', fontSize: 'clamp(14px, 4vw, 16px)', cursor: 'pointer' }}>
            X'te Paylaş
          </button>
        </div>

        {/* Video Embed */}
        <div style={{ margin: '30px 0', textAlign: 'center' }}>
          <h3 style={{ color: '#C4B5FD', fontSize: 'clamp(18px, 5vw, 22px)', marginBottom: '10px' }}>
            BIG HASH Tanıtım
          </h3>
          <div style={{ position: 'relative', paddingBottom: '56.25%', height: 0, overflow: 'hidden', maxWidth: '700px', margin: '0 auto', borderRadius: '12px', maxHeight: '400px' }}>
            <iframe
              src="https://www.youtube.com/embed/Yc5OyXmHD0w?autoplay=1&mute=1&loop=1&playlist=Yc5OyXmHD0w"
              title="BIG HASH Intro"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
            />
          </div>
        </div>

        {/* Leaderboard */}
        <div style={{ marginTop: '30px' }}>
          <h3 style={{ color: '#AB9FF2', textAlign: 'center', fontSize: 'clamp(20px, 5vw, 26px)', marginBottom: '15px' }}>
            Katılanlar
          </h3>
          <div style={{ maxWidth: '600px', margin: '0 auto' }}>
            {leaderboard.map((item) => (
              <div 
                key={item.rank} 
                style={{
                  background: '#161b22',
                  padding: '12px',
                  margin: '8px 0',
                  borderRadius: '8px',
                  display: 'flex',
                  justifyContent: 'space-between',
                  borderLeft: item.username === username ? '4px solid #FF6B00' : 'none',
                  fontSize: 'clamp(13px, 4vw, 16px)'
                }}
              >
                <span>{item.rank}. {item.username}</span>
                <span style={{ color: '#C4B5FD' }}>{item.followers.toLocaleString()} takipçi</span>
              </div>
            ))}
          </div>
        </div>

        <p style={{ 
          textAlign: 'center', 
          color: '#888888', 
          marginTop: '40px', 
          fontSize: 'clamp(13px, 3.5vw, 15px)' 
        }}>
          Kısa süre içinde davet durumunu kontrol et...
        </p>
      </div>

      {/* Toast */}
      {toast && (
        <div style={{
          position: 'fixed',
          bottom: '30px',
          left: '50%',
          transform: 'translateX(-50%)',
          background: 'rgba(171, 159, 242, 0.95)',
          color: '#000',
          padding: '12px 24px',
          borderRadius: '10px',
          fontWeight: 'bold',
          boxShadow: '0 4px 15px rgba(171, 159, 242, 0.6)',
          zIndex: 1000,
          fontSize: '14px'
        }}>
          {toast}
        </div>
      )}
    </div>
  );
};

export default DevnetDashboard;
