import { useState, useRef } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { X, RotateCw, Coins, Trophy } from 'lucide-react';
import { addCoins } from '../services/userService';
import { auth } from '../lib/firebase';
import { updateLeaderboard } from '../services/gameService';

interface SpinWheelProps {
  onFinish: () => void;
  onRefresh: () => void;
}

const SEGMENTS = [
  { label: '5', coins: 5, color: '#FF6B6B' },
  { label: '20', coins: 20, color: '#4ECDC4' },
  { label: '10', coins: 10, color: '#FFE66D' },
  { label: '50', coins: 50, color: '#FF9F43' },
  { label: '0', coins: 0, color: '#292F36' },
  { label: '100', coins: 100, color: '#6C5CE7' },
  { label: '15', coins: 15, color: '#A8E6CF' },
  { label: 'Jackpot', coins: 500, color: '#FF6B6B' },
];

export default function SpinWheel({ onFinish, onRefresh }: SpinWheelProps) {
  const [isSpinning, setIsSpinning] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [result, setResult] = useState<typeof SEGMENTS[0] | null>(null);
  const [hasPlayed, setHasPlayed] = useState(false);

  const spin = () => {
    if (isSpinning || hasPlayed) return;
    
    setIsSpinning(true);
    const spins = 5 + Math.floor(Math.random() * 5); // 5-10 full spins
    const extraDegrees = Math.floor(Math.random() * 360);
    const newRotation = rotation + (spins * 360) + extraDegrees;
    
    setRotation(newRotation);

    setTimeout(async () => {
      setIsSpinning(false);
      setHasPlayed(true);
      
      const normalizedDegrees = newRotation % 360;
      const segmentDegrees = 360 / SEGMENTS.length;
      // Wheel spins clockwise, so we subtract from 360 and account for initial offset
      const winningIndex = Math.floor((360 - normalizedDegrees) / segmentDegrees) % SEGMENTS.length;
      const prize = SEGMENTS[winningIndex];
      setResult(prize);

      if (prize.coins > 0 && auth.currentUser) {
        await addCoins(auth.currentUser.uid, prize.coins, 'earn', `Won from Spin Wheel`);
        await updateLeaderboard(auth.currentUser.uid, auth.currentUser.displayName || 'Player', auth.currentUser.photoURL || '', prize.coins, 'spin');
        confetti({
          particleCount: 150,
          spread: 70,
          origin: { y: 0.6 },
          colors: ['#FF6B6B', '#4ECDC4', '#FFE66D']
        });
        onRefresh();
      }
    }, 4000);
  };

  return (
    <div className="flex flex-col h-full items-center justify-center space-y-8 pb-20">
      <header className="fixed top-20 left-0 right-0 max-w-md mx-auto flex justify-between px-6 z-10">
        <button onClick={onFinish} className="p-2 bg-white rounded-full shadow-lg">
          <X size={24} />
        </button>
      </header>

      <div className="text-center space-y-2">
        <h2 className="text-3xl font-display font-black text-dark">Lucky Spin</h2>
        <p className="text-sm text-dark/40 font-bold uppercase tracking-widest">Win up to 500 Coins!</p>
      </div>

      {/* Wheel Container */}
      <div className="relative w-80 h-80">
        {/* Pointer */}
        <div className="absolute top-[-10px] left-1/2 -translate-x-1/2 z-20 w-8 h-10 bg-dark rounded-b-full flex items-center justify-center shadow-xl">
           <div className="w-2 h-4 bg-white/20 rounded-full" />
        </div>

        {/* The Wheel */}
        <motion.div 
          animate={{ rotate: rotation }}
          transition={{ duration: 4, ease: [0.45, 0.05, 0.55, 0.95] }}
          className="w-full h-full rounded-full border-[10px] border-dark shadow-2xl overflow-hidden relative"
          style={{ transformOrigin: 'center center' }}
        >
          {SEGMENTS.map((seg, i) => {
            const angle = 360 / SEGMENTS.length;
            return (
              <div 
                key={i}
                className="absolute top-0 left-0 w-full h-full origin-center"
                style={{ 
                  transform: `rotate(${i * angle}deg)`,
                  clipPath: 'polygon(50% 50%, 50% 0%, 100% 0%, 100% 50%)',
                  backgroundColor: seg.color 
                }}
              >
                <div 
                  className="absolute top-[10%] right-[10%] -translate-x-1/2 -translate-y-1/2 -rotate-[67.5deg] text-white font-black text-sm"
                  style={{ transform: `rotate(${angle / 2}deg) translate(80px)` }}
                >
                  {seg.label}
                </div>
              </div>
            );
          })}
          
          {/* Center Hub */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 bg-dark rounded-full border-4 border-white/20 shadow-inner flex items-center justify-center z-10">
            <Trophy size={20} className="text-accent" />
          </div>
        </motion.div>
      </div>

      {/* Button and Results */}
      <div className="w-full max-w-xs space-y-4">
        {!hasPlayed ? (
          <button 
            disabled={isSpinning}
            onClick={spin}
            className={`w-full flex items-center justify-center gap-3 py-5 rounded-3xl font-display font-black text-xl transition-all shadow-xl
              ${isSpinning ? 'bg-gray-200 text-gray-500 scale-95' : 'bg-primary text-white hover:scale-105 active:scale-95 shadow-primary/30'}
            `}
          >
            {isSpinning ? (
              <>
                <RotateCw size={24} className="animate-spin" />
                SPINNING...
              </>
            ) : (
              <>
                <RotateCw size={24} />
                SPIN NOW
              </>
            )}
          </button>
        ) : (
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white p-6 rounded-3xl text-center shadow-xl border-2 border-primary/20"
          >
            <p className="text-sm font-bold uppercase tracking-widest text-dark/40 mb-2">You Won</p>
            <div className="flex items-center justify-center gap-2 mb-4">
              <Coins className="text-accent fill-accent" size={32} />
              <span className="text-4xl font-display font-black text-dark">{result?.coins}</span>
            </div>
            <button 
              onClick={onFinish}
              className="w-full py-4 bg-dark text-white rounded-2xl font-bold hover:brightness-110 active:scale-95 transition-all"
            >
              Collect Rewards
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
