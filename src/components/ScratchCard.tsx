import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'motion/react';
import confetti from 'canvas-confetti';
import { X, Eraser, Coins, Star } from 'lucide-react';
import { addCoins } from '../services/userService';
import { auth } from '../lib/firebase';
import { updateLeaderboard } from '../services/gameService';

interface ScratchCardProps {
  onFinish: () => void;
  onRefresh: () => void;
}

export default function ScratchCard({ onFinish, onRefresh }: ScratchCardProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isRevealed, setIsRevealed] = useState(false);
  const [prize, setPrize] = useState(0);
  const [scratchedPercentage, setScratchedPercentage] = useState(0);
  const [hasCollected, setHasCollected] = useState(false);

  useEffect(() => {
    // Generate random prize: 1-50 coins
    const randomPrize = Math.floor(Math.random() * 10) === 0 ? 50 : Math.floor(Math.random() * 15) + 2;
    setPrize(randomPrize);

    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Fill canvas with pattern
    ctx.fillStyle = '#CBD5E1'; // Slate-300
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Add some "texture" to scratch surface
    ctx.fillStyle = '#94A3B8'; // Slate-400
    for(let i=0; i<100; i++) {
        ctx.beginPath();
        ctx.arc(Math.random() * canvas.width, Math.random() * canvas.height, 1, 0, Math.PI * 2);
        ctx.fill();
    }
  }, []);

  const scratch = (e: React.MouseEvent | React.TouchEvent) => {
    if (isRevealed) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const rect = canvas.getBoundingClientRect();
    const x = ('touches' in e ? e.touches[0].clientX : e.clientX) - rect.left;
    const y = ('touches' in e ? e.touches[0].clientY : e.clientY) - rect.top;

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 20, 0, Math.PI * 2);
    ctx.fill();

    // Check how much is scratched
    if (scratchedPercentage < 60) {
      calculateScratched();
    }
  };

  const calculateScratched = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const pixels = imageData.data;
    let count = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 3] === 0) count++;
    }
    const percentage = (count / (pixels.length / 4)) * 100;
    setScratchedPercentage(percentage);

    if (percentage > 50) {
      setIsRevealed(true);
      revealPrize();
    }
  };

  const revealPrize = async () => {
    if (auth.currentUser && !hasCollected) {
      setHasCollected(true);
      await addCoins(auth.currentUser.uid, prize, 'earn', `Won from Scratch Card`);
      await updateLeaderboard(auth.currentUser.uid, auth.currentUser.displayName || 'Player', auth.currentUser.photoURL || '', prize, 'scratch');
      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
      onRefresh();
    }
  };

  return (
    <div className="flex flex-col h-full items-center justify-center space-y-8 pb-20">
      <header className="fixed top-20 left-0 right-0 max-w-md mx-auto flex justify-between px-6 z-10">
        <button onClick={onFinish} className="p-2 bg-white rounded-full shadow-lg">
          <X size={24} />
        </button>
      </header>

      <div className="text-center space-y-2">
        <h2 className="text-3xl font-display font-black text-dark">Scratch Card</h2>
        <p className="text-sm text-dark/40 font-bold uppercase tracking-widest">Reveal your hidden treasure</p>
      </div>

      <div className="relative w-72 h-72 bg-gradient-to-br from-yellow-400 to-amber-600 p-2 rounded-3xl shadow-2xl">
        <div className="w-full h-full bg-white rounded-2xl flex flex-col items-center justify-center overflow-hidden relative">
          {/* Below layer - the prize */}
          <div className="flex flex-col items-center">
            <div className="w-20 h-20 bg-accent/20 rounded-full flex items-center justify-center mb-4">
               <Coins size={40} className="text-amber-500 fill-amber-500" />
            </div>
            <h3 className="text-lg font-bold text-dark/40">YOU WON</h3>
            <span className="text-5xl font-display font-black text-dark tracking-tighter">{prize}</span>
            <p className="text-xs font-black text-dark/20 uppercase tracking-widest">COINS</p>
          </div>

          {/* Above layer - the scratchable surface */}
          <canvas 
            ref={canvasRef}
            width={300}
            height={300}
            onMouseMove={scratch}
            onTouchMove={scratch}
            className={`absolute top-0 left-0 w-full h-full cursor-crosshair transition-opacity duration-500 ${isRevealed ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
          />
        </div>
        
        {/* Playful elements around the card */}
        <Star className="absolute -top-3 -right-3 text-secondary fill-secondary animate-bounce" size={32} />
      </div>

      <div className="w-full max-w-xs space-y-4">
        {isRevealed ? (
          <motion.div 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            className="text-center"
          >
            <p className="text-green-600 font-black mb-4">WINNER! {prize} COINS ADDED</p>
            <button 
              onClick={onFinish}
              className="w-full py-5 btn-primary font-display font-black text-xl"
            >
              Play More
            </button>
          </motion.div>
        ) : (
          <div className="flex flex-col items-center gap-4">
            <div className="flex items-center gap-2 bg-gray-100 px-4 py-2 rounded-full text-xs font-bold text-dark/50">
              <Eraser size={14} />
              <span>{Math.round(scratchedPercentage)}% Scratched</span>
            </div>
            <p className="text-sm text-dark/40 font-bold italic animate-pulse">Start scratching to reveal!</p>
          </div>
        )}
      </div>
    </div>
  );
}
