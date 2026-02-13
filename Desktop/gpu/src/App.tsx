import React, { useState, useEffect, useMemo } from 'react';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import { WalletMultiButton } from '@solana/wallet-adapter-react-ui';
import { PublicKey, Transaction } from '@solana/web3.js';
import { getOrCreateAssociatedTokenAccount, createTransferInstruction, createMintToInstruction } from '@solana/spl-token';

export default function App() {
  const { publicKey, connected, sendTransaction } = useWallet();
  const { connection } = useConnection();

  const BIG_MINT = new PublicKey("Dqog4vojU8849bzZUQPbLRVM2G9ygchCSKQpvCGABKiJ");
  const YOUR_ATA = new PublicKey("2mLdQTbdwGsRLmxQ3VtU67oStdyU7gotSyrscq7yEMkH");

  const loadGame = () => {
    const saved = localStorage.getItem('gpu_final_v2');
    return saved ? JSON.parse(saved) : {
      balance: 1000000,
      unclaimed: 0,
      hashrate: 1.0,
      inventory: [],
      totalMined: 0,
      upgrades: { efficiency: { level: 0, costBase: 50000 }, cooling: { level: 0, costBase: 100000 }, power: { level: 0, costBase: 200000 } },
      lastHalvingTime: Date.now(),
      currentHalvingCycle: 0,
      lastOpenTime: Date.now(),
    };
  };

  const initialData = loadGame();

  const [currentScreen, setCurrentScreen] = useState<'main' | 'inventory' | 'upgrades' | 'market'>('main');
  const [balance, setBalance] = useState(initialData.balance);
  const [unclaimed, setUnclaimed] = useState(initialData.unclaimed);
  const [hashrate, setHashrate] = useState(initialData.hashrate);
  const [inventory, setInventory] = useState(initialData.inventory || []);
  const [totalMined, setTotalMined] = useState(initialData.totalMined || 0);
  const [upgrades, setUpgrades] = useState(initialData.upgrades);
  const [lastHalvingTime, setLastHalvingTime] = useState(initialData.lastHalvingTime);
  const [currentHalvingCycle, setCurrentHalvingCycle] = useState(initialData.currentHalvingCycle);
  const [lastOpenTime, setLastOpenTime] = useState(initialData.lastOpenTime);
  const [isOpening, setIsOpening] = useState(false);
  const [multiDrop, setMultiDrop] = useState<any[] | null>(null);
  const [onChainBalance, setOnChainBalance] = useState(0);

  const HALVING_INTERVAL = 24 * 60 * 60 * 1000; // 1 GÜN
  const DAILY_REWARD_POOL = 100000;

  const activeUsers = useMemo(() => Math.floor(Math.random() * 51) + 20, [currentHalvingCycle]);
  const rewardPerUser = DAILY_REWARD_POOL / activeUsers;

  const halvingMultiplier = useMemo(() => Math.pow(0.5, currentHalvingCycle), [currentHalvingCycle]);

  const effectiveHashrate = useMemo(() => {
    const eff = 1 + upgrades.efficiency.level * 0.2;
    const cool = 1 + upgrades.cooling.level * 0.15;
    const pow = 1 + upgrades.power.level * 0.25;
    return hashrate * eff * cool * pow * halvingMultiplier;
  }, [hashrate, upgrades, halvingMultiplier]);

  // Save
  useEffect(() => {
    const data = { balance, unclaimed, hashrate, inventory, totalMined, upgrades, lastHalvingTime, currentHalvingCycle, lastOpenTime };
    localStorage.setItem('gpu_final_v2', JSON.stringify(data));
  }, [balance, unclaimed, hashrate, inventory, totalMined, upgrades, lastHalvingTime, currentHalvingCycle, lastOpenTime]);

  // Mining
  useEffect(() => {
    const timer = setInterval(() => setUnclaimed(p => p + effectiveHashrate * 0.001), 1000);
    return () => clearInterval(timer);
  }, [effectiveHashrate]);

  // Offline
  useEffect(() => {
    const now = Date.now();
    const passed = (now - lastOpenTime) / 1000;
    if (passed > 1) setUnclaimed(prev => prev + effectiveHashrate * passed * 0.001);
    const halvings = Math.floor((now - lastHalvingTime) / HALVING_INTERVAL);
    if (halvings > 0) {
      setLastHalvingTime(now);
      setCurrentHalvingCycle(prev => prev + halvings);
    }
    setLastOpenTime(now);
  }, []);

  // On-chain balance
  useEffect(() => {
    if (!connected || !publicKey) return;
    const fetch = async () => {
      try {
        const ata = await getOrCreateAssociatedTokenAccount(connection, publicKey, BIG_MINT, publicKey);
        const bal = await connection.getTokenAccountBalance(ata.address);
        setOnChainBalance(bal.value.uiAmount || 0);
      } catch { setOnChainBalance(0); }
    };
    fetch();
    const int = setInterval(fetch, 3000);
    return () => clearInterval(int);
  }, [connected, publicKey]);

  // CLAIM
  const claimUnclaimed = async () => {
    if (!connected || !publicKey) return alert('Phantom bağla!');
    if (unclaimed < 0.01) return alert('Claim edilecek bir şey yok!');

    try {
      const amount = BigInt(Math.floor(unclaimed * 1_000_000_000));
      const tx = new Transaction().add(
        createMintToInstruction(BIG_MINT, YOUR_ATA, publicKey, amount)
      );
      const sig = await sendTransaction(tx, connection);
      await connection.confirmTransaction(sig, 'confirmed');

      alert(`✅ ${unclaimed.toFixed(4)} BIG cüzdanına eklendi!`);
      setBalance(b => b + unclaimed);
      setTotalMined(t => t + unclaimed);
      setUnclaimed(0);
    } catch (err: any) {
      alert('Claim hatası: ' + (err.message || err));
    }
  };

  // Pack (1-5-10 BIG)
  const openPacks = async (count: number) => {
    if (!connected || !publicKey) return alert('Cüzdanı bağla!');
    const price = count === 1 ? 1 : count === 5 ? 5 : 10;
    if (onChainBalance < price) return alert(`Yetersiz BIG! (${price} lazım)`);

    setIsOpening(true);
    setMultiDrop(null);

    try {
      const fromAta = await getOrCreateAssociatedTokenAccount(connection, publicKey, BIG_MINT, publicKey);
      const toAta = YOUR_ATA;

      const tx = new Transaction().add(
        createTransferInstruction(fromAta.address, toAta, publicKey, BigInt(price * 1_000_000_000))
      );

      const sig = await sendTransaction(tx, connection);
      await connection.confirmTransaction(sig, 'confirmed');

      const drops = Array.from({ length: count }, getRandomGPU);
      setInventory(prev => [...prev, ...drops]);
      setHashrate(h => h + drops.reduce((s, g) => s + g.boost, 0));
      setMultiDrop(drops);

    } catch (err: any) {
      alert('Hata: ' + (err.message || err));
    } finally {
      setIsOpening(false);
    }
  };

  const getRandomGPU = () => {
    const r = Math.random() * 100;
    if (r > 98) return { name: 'RTX 5090 Liquid', boost: 600, color: '#e5e7eb', tier: 'PLATINUM', img: 'https://preview.redd.it/geforce-rtx-5090-review-megathread-v0-3568lwrnwqee1.jpg?width=3840&format=pjpg&auto=webp&s=fb2c62506ef90f6e3089277f138629e33f379d19' };
    if (r > 85) return { name: 'RTX 4090 OC', boost: 150, color: '#fbbf24', tier: 'GOLD', img: 'https://www.nvidia.com/content/dam/en-zz/Solutions/geforce/news/geforce-rtx-4090-out-now/geforce-rtx-4090-out-now-ogimage.jpg' };
    if (r > 60) return { name: 'RTX 3080 Ti', boost: 45, color: '#94a3b8', tier: 'SILVER', img: 'https://i.redd.it/dmd6lf9jdr851.jpg' };
    return { name: 'GTX 1660 Super', boost: 10, color: '#b45309', tier: 'BRONZE', img: 'https://m.media-amazon.com/images/I/812EJot7pmL.jpg' };
  };

  const cardStyle = (glow = '#30363d') => ({
    background: '#0d1117',
    border: `2px solid ${glow}`,
    borderRadius: '20px',
    padding: '28px',
    boxShadow: `0 0 25px ${glow}50`,
    textAlign: 'center' as const,
  });

  const navBtn = (active: boolean) => ({
    background: active ? '#238636' : 'transparent',
    color: active ? '#ffffff' : '#8b949e',
    border: active ? 'none' : '1px solid #30363d',
    padding: '10px 18px',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: 'bold',
    fontSize: '14px',
  });

  const packBtn = (bg: string) => ({
    background: bg,
    color: '#ffffff',
    border: 'none',
    padding: '16px 40px',
    borderRadius: '12px',
    fontWeight: 'bold',
    cursor: 'pointer',
    fontSize: '18px',
    boxShadow: '0 6px 20px rgba(0,0,0,0.5)',
  });

  return (
    <div style={{ backgroundColor: '#010409', color: '#f0f6fc', minHeight: '100vh', padding: '20px', fontFamily: 'monospace' }}>
      {/* NAV */}
      <div style={{ maxWidth: '1100px', margin: '0 auto 32px auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ fontSize: '26px', color: '#58a6ff' }}>GPU_LABS.EXE</h1>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={() => setCurrentScreen('main')} style={navBtn(currentScreen === 'main')}>DASHBOARD</button>
          <button onClick={() => setCurrentScreen('inventory')} style={navBtn(currentScreen === 'inventory')}>INVENTORY</button>
          <button onClick={() => setCurrentScreen('upgrades')} style={navBtn(currentScreen === 'upgrades')}>UPGRADES</button>
          <button onClick={() => setCurrentScreen('market')} style={navBtn(currentScreen === 'market')}>MARKET (GACHA)</button>
          <WalletMultiButton />
        </div>
      </div>

      <div style={{ maxWidth: '1100px', margin: '0 auto' }}>
        {/* DASHBOARD */}
        {currentScreen === 'main' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '24px' }}>
              <div style={cardStyle('#facc15')}>
                <div style={{ fontSize: '16px', color: '#8b949e' }}>BALANCE</div>
                <div style={{ fontSize: '48px', fontWeight: 'bold', color: '#facc15' }}>
                  {balance.toLocaleString()} BIG
                </div>
              </div>
              <div style={cardStyle('#8957e5')}>
                <div style={{ fontSize: '16px', color: '#8b949e' }}>EFFECTIVE HASHRATE</div>
                <div style={{ fontSize: '48px', fontWeight: 'bold', color: '#8957e5' }}>
                  {effectiveHashrate.toFixed(1)} GH/s
                </div>
              </div>
              <div style={cardStyle('#56d364')}>
                <div style={{ fontSize: '16px', color: '#8b949e' }}>TOTAL MINED</div>
                <div style={{ fontSize: '48px', fontWeight: 'bold', color: '#56d364' }}>
                  {totalMined.toFixed(2)} BIG
                </div>
              </div>
            </div>

            <div style={cardStyle('#a855f7')}>
              <div style={{ fontSize: '18px', color: '#8b949e' }}>DAILY REWARD POOL</div>
              <div style={{ fontSize: '42px', fontWeight: 'bold', color: '#a855f7' }}>
                100.000 BIG
              </div>
              <div style={{ fontSize: '16px', color: '#8b949e', marginTop: '12px' }}>
                Aktif Kullanıcı: ~{activeUsers} kişi<br/>
                Kişi Başı Tahmini: <strong>{rewardPerUser.toFixed(2)} BIG</strong>
              </div>
            </div>

            <div style={cardStyle('#a855f7')}>
              <div style={{ fontSize: '36px', fontWeight: 'bold', color: '#a855f7' }}>
                {unclaimed.toFixed(4)} BIG
              </div>
              <button onClick={claimUnclaimed} style={{ marginTop: '20px', background: '#a855f7', color: '#fff', padding: '16px 60px', borderRadius: '12px', fontSize: '20px' }}>
                CLAIM TO WALLET (ON-CHAIN)
              </button>
            </div>
          </div>
        )}

        {/* INVENTORY */}
        {currentScreen === 'inventory' && (
          <div style={cardStyle('#30363d')}>
            <h2 style={{ marginBottom: '28px', textAlign: 'center' }}>MY GPU COLLECTION</h2>
            {inventory.length === 0 ? (
              <p style={{ textAlign: 'center' }}>Henüz kartın yok, markete git!</p>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '20px' }}>
                {inventory.slice().reverse().map((gpu, i) => (
                  <div key={i} style={{ background: '#161b22', padding: '18px', borderRadius: '14px', borderLeft: `6px solid ${gpu.color}` }}>
                    <div style={{ fontSize: '12px', color: gpu.color, fontWeight: 'bold' }}>{gpu.tier}</div>
                    <div style={{ fontWeight: 'bold' }}>{gpu.name}</div>
                    <img src={gpu.img} alt={gpu.name} style={{ width: '100%', height: '120px', objectFit: 'contain' }} />
                    <div style={{ color: '#56d364' }}>+{gpu.boost} GH/s</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* MARKET */}
        {currentScreen === 'market' && (
          <div style={{ ...cardStyle('#58a6ff'), textAlign: 'center', minHeight: '650px', borderRadius: '20px', position: 'relative', overflow: 'hidden' }}>
            {!isOpening && !multiDrop && (
              <div style={{ padding: '80px 20px' }}>
                <img src="https://media.giphy.com/media/DJeE2LLTwqIfzF4Dpx/giphy.gif" alt="Mystery Pack" style={{ width: '360px', maxWidth: '85%', height: 'auto', borderRadius: '24px', boxShadow: '0 0 80px #58a6ff, 0 0 160px #8957e580', animation: 'floatGlow 6s infinite ease-in-out' }} />
                <h2 style={{ fontSize: '34px', margin: '50px 0 40px 0', textShadow: '0 0 25px #58a6ff' }}>GPU MYSTERY PACKS</h2>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '30px', flexWrap: 'wrap' }}>
                  <button onClick={() => openPacks(1)} style={packBtn('#21262d')}>x1 (1 BIG)</button>
                  <button onClick={() => openPacks(5)} style={packBtn('#238636')}>x5 (5 BIG)</button>
                  <button onClick={() => openPacks(10)} style={packBtn('#8957e5')}>x10 (10 BIG)</button>
                </div>
              </div>
            )}

            {isOpening && (
              <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '40px 20px' }}>
                <img src="https://media.giphy.com/media/DJeE2LLTwqIfzF4Dpx/giphy.gif" alt="Opening Pack" style={{ width: '500px', maxWidth: '90%', height: 'auto', borderRadius: '28px', boxShadow: '0 0 120px #a855f7, 0 0 240px #58a6ff', animation: 'scalePulse 4s infinite' }} />
                <h2 style={{ fontSize: '42px', marginTop: '40px', color: '#fbbf24', textShadow: '0 0 35px #fbbf24' }}>UNBOXING EPIC PACK...</h2>
              </div>
            )}

            {multiDrop && !isOpening && (
              <div style={{ padding: '40px 20px' }}>
                <h2 style={{ marginBottom: '32px', color: '#fbbf24' }}>LEGENDARY PULLS!</h2>
                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: '24px', maxWidth: '1000px', margin: '0 auto' }}>
                  {multiDrop.map((gpu, i) => (
                    <div key={i} style={{ background: 'linear-gradient(135deg, #161b22, #0d1117)', border: `3px solid ${gpu.color}`, borderRadius: '16px', padding: '20px', width: '240px', animation: `cardReveal ${0.7 + i * 0.35}s ease-out forwards`, opacity: 0, transform: 'translateY(80px) scale(0.7)', boxShadow: `0 0 30px ${gpu.color}50` }}>
                      <img src={gpu.img} alt={gpu.name} style={{ width: '100%', height: '140px', objectFit: 'contain', marginBottom: '16px', borderRadius: '10px', filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.6))' }} />
                      <div style={{ fontSize: '12px', color: gpu.color, fontWeight: 'bold' }}>{gpu.tier}</div>
                      <div style={{ fontWeight: 'bold', fontSize: '16px', margin: '8px 0' }}>{gpu.name}</div>
                      <div style={{ fontSize: '15px', color: '#56d364' }}>+{gpu.boost} GH/s</div>
                    </div>
                  ))}
                </div>
                <button onClick={() => setMultiDrop(null)} style={{ ...packBtn('#238636'), marginTop: '50px', padding: '18px 70px', fontSize: '20px', boxShadow: '0 0 25px #23863690' }}>
                  INSTALL CARDS
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <style jsx>{`
        @keyframes floatGlow { 0%, 100% { transform: translateY(0) scale(1); } 50% { transform: translateY(-15px) scale(1.05); } }
        @keyframes scalePulse { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.08); } }
        @keyframes cardReveal { to { opacity: 1; transform: translateY(0) scale(1); } }
      `}</style>
    </div>
  );
}