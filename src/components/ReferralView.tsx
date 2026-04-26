import React from 'react';
import { motion } from 'motion/react';
import { 
  Users, 
  Share2, 
  Copy, 
  Gift,
  CheckCircle2
} from 'lucide-react';
import { useState } from 'react';
import { UserProfile } from '../types';

interface ReferralViewProps {
  profile: UserProfile | null;
}

export default function ReferralView({ profile }: ReferralViewProps) {
  const [copied, setCopied] = useState(false);
  const referralLink = `${window.location.origin}/?ref=${profile?.referralCode}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(profile?.referralCode || '');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'EarnJoy - Play & Earn',
          text: `Join me on EarnJoy and earn coins playing games! Use my code ${profile?.referralCode} to get 20 bonus coins.`,
          url: referralLink,
        });
      } catch (err) {
        console.error('Share failed', err);
      }
    } else {
      copyToClipboard();
    }
  };

  return (
    <div className="space-y-8 pb-10">
      <section className="text-center pt-4">
        <div className="inline-flex p-4 bg-secondary/20 rounded-3xl mb-4 rotate-6">
          <Users size={40} className="text-secondary" />
        </div>
        <h2 className="text-2xl font-display font-black">Invite & Earn</h2>
        <p className="text-dark/40 text-sm max-w-[250px] mx-auto mt-2">Get 50 coins for every friend who joins using your link!</p>
      </section>

      {/* Rewards Info */}
      <div className="grid grid-cols-2 gap-4">
        <RewardMetric icon={<Gift className="text-primary" />} label="You Get" value="50 Coins" />
        <RewardMetric icon={<Gift className="text-secondary" />} label="They Get" value="20 Coins" />
      </div>

      {/* Referral Link Section */}
      <section className="bg-white rounded-3xl p-6 shadow-xl border border-gray-100">
        <label className="text-[10px] font-black uppercase text-dark/40 block mb-3 text-center tracking-widest leading-none">Your Referral Code</label>
        
        <div className="flex items-center justify-between gap-4 p-4 bg-light rounded-2xl border-2 border-dashed border-secondary/30">
          <span className="font-display font-black text-2xl tracking-tighter text-dark">
            {profile?.referralCode || '------'}
          </span>
          <button 
            onClick={copyToClipboard}
            className={`p-2 rounded-xl transition-all ${copied ? 'bg-green-100 text-green-600' : 'bg-secondary text-white shadow-lg shadow-secondary/20'}`}
          >
            {copied ? <CheckCircle2 size={24} /> : <Copy size={24} />}
          </button>
        </div>

        <button 
          onClick={handleShare}
          className="w-full flex items-center justify-center gap-3 bg-dark text-white font-bold py-4 px-8 rounded-2xl mt-6 shadow-xl active:scale-95 transition-all"
        >
          <Share2 size={20} />
          Share Invite Link
        </button>
      </section>

      {/* How it works */}
      <section>
        <h3 className="font-display font-bold text-lg mb-4">How it works</h3>
        <div className="space-y-4">
          <Step num="1" text="Copy your code and share your custom link with friends." />
          <Step num="2" text="Your friend joins EarnJoy using your link or code." />
          <Step num="3" text="Both of you get rewarded instantly in your wallets!" />
        </div>
      </section>
    </div>
  );
}

function RewardMetric({ icon, label, value }: { icon: React.ReactNode, label: string, value: string }) {
  return (
    <div className="bg-white p-4 rounded-3xl text-center shadow-sm border border-gray-50">
      <div className="flex justify-center mb-2">{icon}</div>
      <p className="text-[10px] font-bold text-dark/40 uppercase mb-1">{label}</p>
      <p className="text-lg font-display font-black text-dark">{value}</p>
    </div>
  );
}

function Step({ num, text }: { num: string, text: string }) {
  return (
    <div className="flex items-start gap-4">
      <div className="w-8 h-8 rounded-full bg-light flex items-center justify-center font-black text-secondary flex-shrink-0 border border-gray-100 shadow-sm">
        {num}
      </div>
      <p className="text-sm text-dark/60 leading-relaxed pt-1">{text}</p>
    </div>
  );
}
