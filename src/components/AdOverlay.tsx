import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, PlayCircle, Coins, Info } from 'lucide-react';

interface AdOverlayProps {
  isOpen: boolean;
  onClose: (rewarded: boolean) => void;
}

export const RewardedAdOverlay: React.FC<AdOverlayProps> = ({ isOpen, onClose }) => {
  const [timeLeft, setTimeLeft] = useState(5);
  const [canClose, setCanClose] = useState(false);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isOpen) {
      setTimeLeft(5);
      setCanClose(false);
      timer = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            setCanClose(true);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-[100] bg-black flex flex-col items-center justify-center p-6"
        >
          {/* Ad Content Placeholder */}
          <div className="w-full max-w-sm aspect-[9/16] bg-slate-900 rounded-3xl border border-white/10 flex flex-col items-center justify-center relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/20 to-purple-500/20 animate-pulse" />
            
            <PlayCircle size={64} className="text-white/20 mb-4" />
            <p className="text-white/40 font-bold uppercase tracking-widest text-xs">Simulated Video Ad</p>
            <p className="text-white/20 text-[10px] mt-2">AdMob Reward Placement ID: ca-app-pub-3940...</p>

            {/* Countdown Overlay */}
            {!canClose && (
              <div className="absolute top-4 right-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-white text-xs font-bold border border-white/10">
                Reward in {timeLeft}s
              </div>
            )}

            {canClose && (
              <button 
                onClick={() => onClose(true)}
                className="absolute top-4 right-4 bg-white text-black p-2 rounded-full shadow-xl animate-bounce"
              >
                <X size={20} />
              </button>
            )}

            <div className="mt-8 text-center px-6">
              <h3 className="text-white font-bold text-lg leading-tight">Install EarnJoy Pro</h3>
              <p className="text-white/40 text-xs mt-1 mb-4">Unlimited spins and double rewards for every game played!</p>
              <button className="bg-indigo-500 text-white font-bold px-6 py-2 rounded-full text-sm">
                Install Now
              </button>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-2 text-white/40">
            <Info size={14} />
            <span className="text-[10px] uppercase font-bold tracking-tighter">Sponsored content • Ads by Google</span>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export const BannerAd: React.FC = () => {
  return (
    <div className="w-full bg-slate-50 border-y border-slate-200 py-3 flex flex-col items-center justify-center relative overflow-hidden">
      <span className="absolute left-2 top-1 text-[8px] font-black text-slate-300 uppercase tracking-widest">Banner Ad</span>
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
            <Coins size={20} className="text-indigo-500" />
        </div>
        <div>
            <p className="text-xs font-bold text-slate-700">Unlock Premium Rewards</p>
            <p className="text-[10px] text-slate-400">Tap to learn more about our partners</p>
        </div>
        <button className="bg-indigo-500 text-white text-[10px] font-bold px-3 py-1 rounded-full ml-2">
            Visit
        </button>
      </div>
    </div>
  );
};
