import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  limit, 
  getDocs,
  doc,
  setDoc,
  serverTimestamp
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { Transaction, WithdrawalRequest, LeaderboardEntry } from '../types';
import { OperationType } from './userService';

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export const getTransactions = async (userId: string): Promise<Transaction[]> => {
  const path = 'transactions';
  try {
    const q = query(
      collection(db, 'transactions'),
      where('userId', '==', userId),
      orderBy('createdAt', 'desc'),
      limit(50)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Transaction));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
};

export const requestWithdrawal = async (userId: string, amount: number, method: string, details: string) => {
  const path = 'withdrawals';
  try {
    // In a real app, you'd subtract coins here too in a transaction
    // But for this demo, we'll just record it
    const withdrawal: Omit<WithdrawalRequest, 'id'> = {
      userId,
      amount,
      method,
      details,
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    await addDoc(collection(db, 'withdrawals'), withdrawal);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
};

export const updateLeaderboard = async (userId: string, displayName: string, photoURL: string, score: number, gameType: LeaderboardEntry['gameType']) => {
  const path = 'leaderboards';
  try {
    const entryId = `${userId}_${gameType}`;
    const entryRef = doc(db, 'leaderboards', entryId);
    await setDoc(entryRef, {
      userId,
      displayName,
      photoURL,
      score,
      gameType,
      updatedAt: new Date().toISOString()
    }, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
};

export const getLeaderboard = async (gameType: LeaderboardEntry['gameType']): Promise<LeaderboardEntry[]> => {
  const path = 'leaderboards';
  try {
    const q = query(
      collection(db, 'leaderboards'),
      where('gameType', '==', gameType),
      orderBy('score', 'desc'),
      limit(10)
    );
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as LeaderboardEntry));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
    return [];
  }
};
