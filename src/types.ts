export interface UserProfile {
  uid: string;
  email: string | null;
  displayName: string | null;
  photoURL: string | null;
  coins: number;
  referralCode: string;
  referredBy?: string;
  lastDailyBonus?: string; // ISO string
  createdAt: string;
}

export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  type: 'earn' | 'withdraw' | 'bonus' | 'referral' | 'ads';
  description: string;
  createdAt: string;
}

export interface WithdrawalRequest {
  id: string;
  userId: string;
  amount: number;
  method: string;
  details: string;
  status: 'pending' | 'completed' | 'rejected';
  createdAt: string;
}

export interface LeaderboardEntry {
  id: string;
  userId: string;
  displayName: string;
  photoURL: string;
  score: number;
  gameType: 'puzzle' | 'spin' | 'scratch' | 'total';
  updatedAt: string;
}

export interface GameState {
  isPlaying: boolean;
  score: number;
  isGameOver: boolean;
}
