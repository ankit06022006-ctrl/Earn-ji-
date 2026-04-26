import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import confetti from 'canvas-confetti';
import { X, RefreshCcw, Coins, Award } from 'lucide-react';
import { addCoins } from '../services/userService';
import { auth } from '../lib/firebase';
import { updateLeaderboard } from '../services/gameService';

interface PuzzleGameProps {
  onFinish: () => void;
  onRefresh: () => void;
}

const COLORS = ['#FF6B6B', '#4ECDC4', '#FFE66D', '#6C5CE7', '#FF9F43'];
const GRID_SIZE = 5;

export default function PuzzleGame({ onFinish, onRefresh }: PuzzleGameProps) {
  const [grid, setGrid] = useState<number[][]>([]);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [coinsEarned, setCoinsEarned] = useState(0);

  const initGrid = useCallback(() => {
    const newGrid = Array(GRID_SIZE).fill(0).map(() => 
      Array(GRID_SIZE).fill(0).map(() => Math.floor(Math.random() * COLORS.length))
    );
    setGrid(newGrid);
    setScore(0);
    setGameOver(false);
    setCoinsEarned(0);
  }, []);

  useEffect(() => {
    initGrid();
  }, [initGrid]);

  const handleTileClick = (r: number, c: number) => {
    if (gameOver) return;

    const color = grid[r][c];
    const matches: [number, number][] = [];
    const visited = new Set<string>();

    const findMatches = (row: number, col: number) => {
      const key = `${row},${col}`;
      if (row < 0 || row >= GRID_SIZE || col < 0 || col >= GRID_SIZE || visited.has(key) || grid[row][col] !== color) return;
      
      visited.add(key);
      matches.push([row, col]);
      
      findMatches(row + 1, col);
      findMatches(row - 1, col);
      findMatches(row, col + 1);
      findMatches(row, col - 1);
    };

    findMatches(r, c);

    if (matches.length >= 2) {
      const newGrid = grid.map(row => [...row]);
      
      // Remove matches and shift down
      matches.forEach(([row, col]) => {
        newGrid[row][col] = -1;
      });

      // Simple gravity
      for (let j = 0; j < GRID_SIZE; j++) {
        let emptySpot = GRID_SIZE - 1;
        for (let i = GRID_SIZE - 1; i >= 0; i--) {
          if (newGrid[i][j] !== -1) {
            const temp = newGrid[i][j];
            newGrid[i][j] = -1;
            newGrid[emptySpot][j] = temp;
            emptySpot--;
          }
        }
        // Fill top with new colors
        for (let i = emptySpot; i >= 0; i--) {
          newGrid[i][j] = Math.floor(Math.random() * COLORS.length);
        }
      }

      setGrid(newGrid);
      const points = matches.length * 10;
      setScore(prev => prev + points);

      // Check for win 
      if (score + points >= 500) {
        completeGame(score + points);
      }
    }
  };

  const completeGame = async (finalScore: number) => {
    setGameOver(true);
    const coins = Math.floor(finalScore / 10);
    setCoinsEarned(coins);
    
    if (auth.currentUser) {
      await addCoins(auth.currentUser.uid, coins, 'earn', `Won from Block Puzzle`);
      await updateLeaderboard(auth.currentUser.uid, auth.currentUser.displayName || 'Player', auth.currentUser.photoURL || '', finalScore, 'puzzle');
      confetti({
        particleCount: 200,
        spread: 100,
        origin: { y: 0.6 }
      });
      onRefresh();
    }
  };

  return (
    <div className="flex flex-col h-full items-center justify-between pb-10">
      <header className="w-full flex justify-between items-center z-10">
        <button onClick={onFinish} className="p-2 bg-white rounded-full shadow-lg">
          <X size={24} />
        </button>
        <div className="flex flex-col items-center">
            <span className="text-[10px] font-black text-dark/40 uppercase tracking-widest">Score</span>
            <span className="text-2xl font-display font-black text-dark">{score}</span>
        </div>
        <button onClick={initGrid} className="p-2 bg-white rounded-full shadow-lg">
           <RefreshCcw size={24} className="text-secondary" />
        </button>
      </header>

      <div className="text-center">
        <h2 className="text-2xl font-display font-black text-dark mb-1">Block Match</h2>
        <p className="text-xs text-dark/40 font-bold uppercase tracking-widest">Tap matching blocks to earn</p>
      </div>

      {/* The Grid */}
      <div 
        className="bg-dark p-3 rounded-2xl shadow-2xl relative"
        style={{ 
          display: 'grid', 
          gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
          gap: '8px',
          aspectRatio: '1/1',
          width: 'min(90vw, 350px)'
        }}
      >
        {grid.map((row, r) => row.map((colorIdx, c) => (
          <motion.button
            key={`${r}-${c}`}
            layout
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            whileTap={{ scale: 0.9 }}
            onClick={() => handleTileClick(r, c)}
            className="w-full h-full rounded-lg shadow-inner"
            style={{ backgroundColor: colorIdx === -1 ? 'transparent' : COLORS[colorIdx] }}
          />
        )))}

        <AnimatePresence>
          {gameOver && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="absolute inset-0 z-20 flex flex-col items-center justify-center rounded-2xl bg-dark/95 backdrop-blur-sm p-6 text-center"
            >
                <Award size={64} className="text-accent mb-4" />
                <h3 className="text-3xl font-display font-black text-white mb-2">Game Over!</h3>
                <p className="text-white/60 text-sm mb-6">You've reached the target and earned rewards!</p>
                
                <div className="bg-white/10 w-full p-4 rounded-2xl mb-6">
                    <p className="text-xs font-bold text-accent uppercase tracking-widest">Coins Earned</p>
                    <div className="flex items-center justify-center gap-2">
                        <Coins className="text-accent" />
                        <span className="text-4xl font-display font-black text-white">{coinsEarned}</span>
                    </div>
                </div>

                <div className="flex gap-4 w-full">
                    <button 
                        onClick={initGrid}
                        className="flex-1 py-4 bg-white/10 text-white rounded-2xl font-bold border border-white/20"
                    >
                        Replay
                    </button>
                    <button 
                        onClick={onFinish}
                        className="flex-1 btn-primary py-4"
                    >
                        Collect
                    </button>
                </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="w-full bg-light/50 p-4 rounded-2xl border border-dark/5">
        <div className="flex justify-between text-[10px] font-black uppercase tracking-widest text-dark/40 mb-1">
            <span>Progress to Reward</span>
            <span>{Math.min(100, Math.floor((score / 500) * 100))}%</span>
        </div>
        <div className="w-full bg-gray-200 h-3 rounded-full overflow-hidden">
            <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${Math.min(100, (score / 500) * 100)}%` }}
                className="h-full bg-primary"
            />
        </div>
      </div>
    </div>
  );
}
