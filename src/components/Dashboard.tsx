import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Gamepad2, 
  RotateCw, 
  HandMetal, 
  Gift, 
  Zap,
  Play,
  PlayCircle
} from 'lucide-react';
import { addCoins } from '../services/userService';
import { BannerAd, RewardedAdOverlay } from './AdOverlay';

interface DashboardProps {
  userId: string;
  onPlay: (game: any) => void;
  onClaimBonus: () => void;
  onRefresh: () => void;
}

export default function Dashboard({ userId, onPlay, onClaimBonus, onRefresh }: DashboardProps) {
  const [adOpen, setAdOpen] = useState(false);

  const handleWatchAd = () => {
    setAdOpen(true);
  };

  const handleAdClose = async (rewarded: boolean) => {
    setAdOpen(false);
    if (rewarded) {
      await addCoins(userId, 5, 'ads', 'Watched a reward ad');
      onRefresh();
    }
  };

  return (
    <div className="space-y-8">
      <BannerAd />
      
      {/* Hero / Daily Bonus */}
      <section className="relative overflow-hidden bg-gradient-to-br from-primary to-rose-500 rounded-3xl p-6 text-white shadow-xl">
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative z-10"
        >
          <span className="text-sm font-bold uppercase tracking-widest opacity-80">Welcome Back!</span>
          <h2 className="text-2xl font-display font-black mt-1 mb-4">Start Earning Today</h2>
          <button 
            onClick={onClaimBonus}
            className="flex items-center gap-2 bg-white text-primary font-bold px-5 py-2.5 rounded-xl shadow-lg active:scale-95 transition-all"
          >
            <Gift size={20} />
            Claim Daily Bonus
          </button>
        </motion.div>
        
        {/* Abstract shapes */}
        <div className="absolute top-[-20%] right-[-10%] w-40 h-40 bg-white/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-[-20%] left-[10%] w-32 h-32 bg-rose-300/30 rounded-full blur-2xl"></div>
      </section>

      {/* Monetization Section */}
      <section className="bg-gradient-to-r from-secondary/10 to-primary/10 rounded-3xl p-6 border-2 border-dashed border-secondary/30 relative overflow-hidden">
        <div className="relative z-10 flex items-center justify-between">
          <div>
            <h4 className="font-bold text-dark flex items-center gap-2">
              Extra Coins?
              <span className="bg-yellow-500 text-[8px] text-white px-1.5 py-0.5 rounded-full font-black animate-bounce">AD</span>
            </h4>
            <p className="text-[10px] font-bold text-dark/40 uppercase">Watch a 5s ad to earn 5 coins</p>
          </div>
          <button 
            onClick={handleWatchAd}
            className="flex items-center gap-2 btn-secondary py-2.5 px-4 text-xs shadow-secondary/20"
          >
            <PlayCircle size={16} />
            Watch & Earn +5
          </button>
        </div>
      </section>

      <RewardedAdOverlay isOpen={adOpen} onClose={handleAdClose} />

      {/* Featured Games */}
      <section>
        <div className="flex justify-between items-end mb-4">
          <h3 className="font-display font-bold text-xl">Popular Games</h3>
          <span className="text-xs font-bold text-primary px-2 py-1 bg-primary/10 rounded-lg">Win up to 500 Coins</span>
        </div>
        
        <div className="grid grid-cols-1 gap-4">
          <GameCard 
            title="Block Puzzle" 
            description="Classic addictive puzzle fun"
            icon={<Gamepad2 size={24} className="text-blue-500" />}
            color="bg-blue-50"
            onPlay={() => onPlay('puzzle')}
          />
          <GameCard 
            title="Spin the Wheel" 
            description="Test your luck & win big"
            icon={<RotateCw size={24} className="text-purple-500" />}
            color="bg-purple-50"
            onPlay={() => onPlay('spin')}
          />
          <GameCard 
            title="Scratch & Win" 
            description="Scratch to reveal hidden prizes"
            icon={<HandMetal size={24} className="text-orange-500" />}
            color="bg-orange-50"
            onPlay={() => onPlay('scratch')}
          />
        </div>
      </section>

      {/* Weekly Challenge */}
      <section className="bg-dark rounded-3xl p-6 text-white overflow-hidden relative">
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <Zap size={18} className="text-accent" />
            <span className="text-xs font-bold uppercase tracking-widest text-accent">Weekly Challenge</span>
          </div>
          <h4 className="text-lg font-bold mb-3">Refer 5 Friends</h4>
          <p className="text-sm text-white/60 mb-4">Get an extra 500 bonus coins when you invite 5 friends this week!</p>
          <div className="w-full bg-white/10 h-2 rounded-full overflow-hidden">
            <div className="bg-accent w-2/5 h-full"></div>
          </div>
          <p className="text-[10px] mt-2 font-bold opacity-60">2 of 5 completed</p>
        </div>
      </section>
    </div>
  );
}

function GameCard({ title, description, icon, color, onPlay }: { title: string, description: string, icon: React.ReactNode, color: string, onPlay: () => void }) {
  return (
    <motion.div 
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onPlay}
      className={`group flex items-center gap-4 p-4 rounded-3xl ${color} cursor-pointer border border-transparent hover:border-gray-200 transition-all shadow-sm`}
    >
      <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center shadow-md">
        {icon}
      </div>
      <div className="flex-1">
        <h4 className="font-bold text-dark">{title}</h4>
        <p className="text-xs text-dark/50">{description}</p>
      </div>
      <div className="p-2 bg-white/50 rounded-full group-hover:bg-primary group-hover:text-white transition-all">
        <Play size={18} />
      </div>
    </motion.div>
  );
}
