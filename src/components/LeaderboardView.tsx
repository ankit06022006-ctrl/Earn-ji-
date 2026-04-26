import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Trophy, Medal, Search } from 'lucide-react';
import { LeaderboardEntry } from '../types';
import { getLeaderboard } from '../services/gameService';

export default function LeaderboardView() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<LeaderboardEntry['gameType']>('puzzle');

  useEffect(() => {
    setLoading(true);
    getLeaderboard(filter).then(data => {
      setEntries(data);
      setLoading(false);
    });
  }, [filter]);

  return (
    <div className="space-y-6">
      <section className="text-center pt-4">
        <div className="inline-flex p-3 bg-accent/20 rounded-full mb-4">
          <Trophy size={32} className="text-yellow-600" />
        </div>
        <h2 className="text-2xl font-display font-black">Top Players</h2>
        <p className="text-dark/40 text-sm">Real-time ranking of the best earners</p>
      </section>

      {/* Filter Tabs */}
      <div className="flex justify-center p-1 bg-gray-100 rounded-2xl">
        <FilterTab active={filter === 'puzzle'} onClick={() => setFilter('puzzle')} label="Puzzle" />
        <FilterTab active={filter === 'spin'} onClick={() => setFilter('spin')} label="Spin" />
        <FilterTab active={filter === 'scratch'} onClick={() => setFilter('scratch')} label="Scratch" />
      </div>

      {/* List */}
      <div className="space-y-3">
        {loading ? (
          <div className="animate-pulse space-y-3">
            {[1, 2, 3, 4, 5].map(i => (
              <div key={i} className="h-16 bg-gray-100 rounded-2xl w-full"></div>
            ))}
          </div>
        ) : entries.length === 0 ? (
          <div className="text-center py-20 opacity-30">
            <Search size={48} className="mx-auto mb-4" />
            <p className="font-bold">No ranking data yet</p>
          </div>
        ) : (
          entries.map((entry, index) => (
            <motion.div 
              key={entry.id}
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: index * 0.05 }}
              className={`flex items-center gap-4 p-4 rounded-2xl ${index === 0 ? 'bg-accent/10 border border-accent/20' : 'bg-white shadow-sm border border-gray-50'}`}
            >
              <div className="w-8 flex justify-center font-display font-black text-lg">
                {index === 0 ? <Medal className="text-yellow-500" /> : index + 1}
              </div>
              <img 
                src={entry.photoURL || `https://api.dicebear.com/7.x/avataaars/svg?seed=${entry.userId}`} 
                alt={entry.displayName}
                className="w-10 h-10 rounded-full border-2 border-white shadow-sm"
                referrerPolicy="no-referrer"
              />
              <div className="flex-1">
                <h4 className="font-bold text-sm truncate">{entry.displayName || 'Player'}</h4>
                <p className="text-[10px] uppercase font-bold tracking-widest text-dark/30">{entry.gameType} expert</p>
              </div>
              <div className="text-right">
                <span className="font-display font-black text-primary">{entry.score}</span>
                <p className="text-[10px] font-bold text-dark/30">Pts</p>
              </div>
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}

function FilterTab({ active, onClick, label }: { active: boolean, onClick: () => void, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={`flex-1 py-2 px-4 rounded-xl text-xs font-bold transition-all ${active ? 'bg-white shadow-sm text-primary' : 'text-dark/40 hover:text-dark/60'}`}
    >
      {label}
    </button>
  );
}
