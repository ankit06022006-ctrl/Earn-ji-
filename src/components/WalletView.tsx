import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  History, 
  ArrowUpRight, 
  ArrowDownLeft, 
  CreditCard,
  AlertCircle,
  PlayCircle
} from 'lucide-react';
import { UserProfile, Transaction } from '../types';
import { getTransactions, requestWithdrawal } from '../services/gameService';
import { BannerAd, RewardedAdOverlay } from './AdOverlay';
import { addCoins } from '../services/userService';

interface WalletViewProps {
  profile: UserProfile | null;
  onRefresh: () => void;
}

export default function WalletView({ profile, onRefresh }: WalletViewProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('UPI');
  const [details, setDetails] = useState('');
  const [message, setMessage] = useState<string | null>(null);
  const [adOpen, setAdOpen] = useState(false);

  useEffect(() => {
    if (profile) {
      getTransactions(profile.uid).then(tx => {
        setTransactions(tx);
        setLoading(false);
      });
    }
  }, [profile]);

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;

    const coinsNeeded = parseInt(amount) * 100; // 100 coins = 1 rupee
    if (profile.coins < coinsNeeded) {
      setMessage("Insufficient coins!");
      return;
    }

    if (coinsNeeded < 500) { // Minimum 500 coins = 5 rupee
      setMessage("Minimum withdrawal is 500 coins (₹5)");
      return;
    }

    try {
      await requestWithdrawal(profile.uid, coinsNeeded, method, details);
      setMessage("Withdrawal request submitted!");
      setAmount('');
      setDetails('');
      onRefresh();
    } catch (err) {
      setMessage("Something went wrong.");
    }
  };

  const handleAdClose = async (rewarded: boolean) => {
    setAdOpen(false);
    if (rewarded && profile) {
      await addCoins(profile.uid, 5, 'ads', 'Watched a reward ad for wallet boost');
      onRefresh();
    }
  };

  return (
    <div className="space-y-8 pb-10">
      <RewardedAdOverlay isOpen={adOpen} onClose={handleAdClose} />
      {/* Wallet Balance Card */}
      <section className="bg-dark rounded-3xl p-8 text-white shadow-2xl relative overflow-hidden">
        {/* ... existing content ... */}
      </section>

      {/* Ad Boost */}
      <div 
        onClick={() => setAdOpen(true)}
        className="group bg-accent/10 border-2 border-dashed border-accent p-4 rounded-2xl flex items-center justify-between cursor-pointer active:scale-95 transition-all"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 bg-accent text-dark rounded-xl">
            <PlayCircle size={20} />
          </div>
          <div>
            <p className="text-sm font-bold">Quick Wallet Boost</p>
            <p className="text-[10px] text-dark/40 font-bold uppercase">Earn 5 Coins instantly</p>
          </div>
        </div>
        <div className="flex items-center gap-1 font-bold text-accent-dark">
          +5 <Coins size={14} />
        </div>
      </div>

      <BannerAd />

      {/* Withdrawal Form */}
      <section className="glass-card rounded-3xl p-6">
        <h3 className="font-display font-bold text-lg mb-4 flex items-center gap-2">
          <ArrowUpRight size={20} className="text-primary" />
          Withdraw Rewards
        </h3>
        <form onSubmit={handleWithdraw} className="space-y-4">
          <div>
            <label className="text-[10px] font-black uppercase text-dark/40 ml-1">Rupees to Withdraw</label>
            <input 
              type="number" 
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="Min. ₹5 (500 coins)"
              className="w-full bg-light/50 border border-dark/5 rounded-2xl p-4 focus:ring-2 focus:ring-primary/20 outline-none transition-all"
              required
            />
          </div>
          <div>
            <label className="text-[10px] font-black uppercase text-dark/40 ml-1">Payment Method</label>
            <select 
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              className="w-full bg-light/50 border border-dark/5 rounded-2xl p-4 outline-none appearance-none"
            >
              <option value="UPI">UPI (GPay/PhonePe)</option>
              <option value="PAYPAL">PayPal</option>
              <option value="BANK">Bank Transfer</option>
            </select>
          </div>
          <div>
            <label className="text-[10px] font-black uppercase text-dark/40 ml-1">Account Details (ID/Number)</label>
            <input 
              type="text" 
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Enter UPI ID or Wallet #"
              className="w-full bg-light/50 border border-dark/5 rounded-2xl p-4 outline-none"
              required
            />
          </div>
          <button type="submit" className="w-full btn-primary mt-2">
            Withdraw Now
          </button>
          
          {message && (
            <div className="flex items-center gap-2 p-3 bg-primary/10 text-primary rounded-xl text-xs font-bold">
              <AlertCircle size={16} />
              <span>{message}</span>
            </div>
          )}
        </form>
      </section>

      {/* Transactions */}
      <section>
        <h3 className="font-display font-bold text-lg mb-4 flex items-center gap-2">
          <History size={20} className="text-secondary" />
          Recent Activity
        </h3>
        <div className="space-y-3">
          {loading ? (
            <p className="text-center text-sm text-dark/40 py-8">Loading history...</p>
          ) : transactions.length === 0 ? (
            <p className="text-center text-sm text-dark/40 py-8">No transactions yet. Start playing!</p>
          ) : (
            transactions.map((tx) => (
              <div key={tx.id} className="flex items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-gray-50">
                <div className={`p-2 rounded-full ${tx.amount > 0 ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                  {tx.amount > 0 ? <ArrowDownLeft size={18} /> : <ArrowUpRight size={18} />}
                </div>
                <div className="flex-1">
                  <h4 className="text-sm font-bold">{tx.description}</h4>
                  <p className="text-[10px] text-dark/40 font-bold uppercase tracking-tighter">
                    {new Date(tx.createdAt).toLocaleDateString()}
                  </p>
                </div>
                <div className={`font-display font-black ${tx.amount > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {tx.amount > 0 ? '+' : ''}{tx.amount}
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}
