import React, { useEffect, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDocFromServer } from 'firebase/firestore';
import { AnimatePresence, motion } from 'motion/react';
import { 
  Home, 
  Wallet, 
  Trophy, 
  Users, 
  Settings,
  Gamepad2,
  Coins,
  RefreshCw,
  Gift
} from 'lucide-react';

import { auth, db, signInWithGoogle, logout } from './lib/firebase';
import { UserProfile } from './types';
import { getUserProfile, createUserProfile, claimDailyBonus } from './services/userService';

// Components
import Dashboard from './components/Dashboard';
import WalletView from './components/WalletView';
import LeaderboardView from './components/LeaderboardView';
import ReferralView from './components/ReferralView';
import PuzzleGame from './components/PuzzleGame';
import SpinWheel from './components/SpinWheel';
import ScratchCard from './components/ScratchCard';

type View = 'dashboard' | 'wallet' | 'leaderboard' | 'referral' | 'puzzle' | 'spin' | 'scratch';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Test Firestore connection
    async function testConnection() {
      try {
        await getDocFromServer(doc(db, 'test', 'connection'));
      } catch (err: any) {
        if (err.message?.includes('offline')) {
          console.error("Please check your Firebase configuration.");
        }
      }
    }
    testConnection();

    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        try {
          let p = await getUserProfile(u.uid);
          if (!p) {
            // Check for referral code in URL
            const urlParams = new URLSearchParams(window.location.search);
            const refCode = urlParams.get('ref');
            p = await createUserProfile(u, refCode || undefined);
          }
          setProfile(p);
        } catch (err: any) {
          setError("Failed to load profile. Please try again.");
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleLogin = async () => {
    try {
      await signInWithGoogle();
    } catch (err: any) {
      setError("Login failed. Check your connection.");
    }
  };

  const refreshProfile = async () => {
    if (user) {
      const p = await getUserProfile(user.uid);
      setProfile(p);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-screen bg-light">
        <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        <p className="mt-4 font-bold text-dark/60">Loading EarnJoy...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="game-container items-center justify-center p-8 bg-gradient-to-b from-primary/10 to-secondary/10">
        <motion.div 
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="text-center"
        >
          <div className="w-24 h-24 bg-primary rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-primary/20 rotate-12">
            <Gamepad2 size={48} className="text-white -rotate-12" />
          </div>
          <h1 className="text-4xl font-display font-extrabold text-dark tracking-tight mb-2">EarnJoy</h1>
          <p className="text-dark/60 mb-10 leading-relaxed">Play simple games, earn coins,<br />and win real rewards!</p>
          
          <button 
            onClick={handleLogin}
            className="w-full flex items-center justify-center gap-3 bg-white text-dark font-bold py-4 px-8 rounded-2xl shadow-xl hover:shadow-2xl transition-all border border-gray-100"
          >
            <img src="https://www.google.com/favicon.ico" alt="Google" className="w-5 h-5" />
            Continue with Google
          </button>
          
          {error && <p className="mt-4 text-red-500 text-sm">{error}</p>}
        </motion.div>
      </div>
    );
  }

  return (
    <div className="game-container">
      {/* Header */}
      <header className="flex justify-between items-center px-6 py-4 bg-white/50 backdrop-blur-md sticky top-0 z-20">
        <div className="flex items-center gap-2" onClick={() => setCurrentView('dashboard')}>
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center shadow-md">
            <Gamepad2 size={18} className="text-white" />
          </div>
          <span className="font-display font-bold text-lg">EarnJoy</span>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="coin-badge">
            <Coins size={16} />
            <span>{profile?.coins || 0}</span>
          </div>
          <button 
            onClick={refreshProfile}
            className="p-2 hover:bg-gray-100 rounded-full transition-colors"
          >
            <RefreshCw size={18} className="text-gray-400" />
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto pb-24 scroll-smooth">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentView}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.2 }}
            className="p-6 h-full"
          >
            {currentView === 'dashboard' && (
              <Dashboard 
                userId={user.uid}
                onPlay={(game) => setCurrentView(game)} 
                onClaimBonus={() => claimDailyBonus(user.uid).then(refreshProfile)} 
                onRefresh={refreshProfile}
              />
            )}
            {currentView === 'wallet' && <WalletView profile={profile} onRefresh={refreshProfile} />}
            {currentView === 'leaderboard' && <LeaderboardView />}
            {currentView === 'referral' && <ReferralView profile={profile} />}
            
            {/* Games */}
            {currentView === 'puzzle' && <PuzzleGame onFinish={() => setCurrentView('dashboard')} onRefresh={refreshProfile} />}
            {currentView === 'spin' && <SpinWheel onFinish={() => setCurrentView('dashboard')} onRefresh={refreshProfile} />}
            {currentView === 'scratch' && <ScratchCard onFinish={() => setCurrentView('dashboard')} onRefresh={refreshProfile} />}
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Navigation Bar */}
      <nav className="tab-bar fixed bottom-0 left-0 right-0 max-w-md mx-auto z-30">
        <NavButton active={currentView === 'dashboard'} onClick={() => setCurrentView('dashboard')} icon={<Home size={22} />} label="Home" />
        <NavButton active={currentView === 'wallet'} onClick={() => setCurrentView('wallet')} icon={<Wallet size={22} />} label="Wallet" />
        <NavButton active={currentView === 'leaderboard'} onClick={() => setCurrentView('leaderboard')} icon={<Trophy size={22} />} label="Best" />
        <NavButton active={currentView === 'referral'} onClick={() => setCurrentView('referral')} icon={<Users size={22} />} label="Invites" />
        <NavButton active={false} onClick={logout} icon={<Settings size={22} />} label="Logout" />
      </nav>
    </div>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex flex-col items-center gap-1 transition-all ${active ? 'text-primary' : 'text-gray-400 hover:text-gray-600'}`}
    >
      <div className={`p-1 rounded-xl transition-all ${active ? 'bg-primary/10 shadow-sm' : ''}`}>
        {icon}
      </div>
      <span className="text-[10px] font-bold uppercase tracking-wider">{label}</span>
      {active && <motion.div layoutId="nav-dot" className="w-1 h-1 bg-primary rounded-full mt-0.5" />}
    </button>
  );
}
