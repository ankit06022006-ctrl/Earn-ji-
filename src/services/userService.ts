import { 
  doc, 
  getDoc, 
  setDoc, 
  updateDoc, 
  collection, 
  query, 
  where, 
  getDocs,
  Timestamp,
  runTransaction,
  increment
} from 'firebase/firestore';
import { db, auth } from '../lib/firebase';
import { UserProfile, Transaction } from '../types';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
    },
    operationType,
    path
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

const generateReferralCode = () => {
  return Math.random().toString(36).substring(2, 8).toUpperCase();
};

export const getUserProfile = async (uid: string): Promise<UserProfile | null> => {
  const path = `users/${uid}`;
  try {
    const docRef = doc(db, 'users', uid);
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data() as UserProfile;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return null;
  }
};

export const createUserProfile = async (user: any, referredByCode?: string): Promise<UserProfile> => {
  const path = `users/${user.uid}`;
  try {
    // Check if referredByCode is valid
    let referredByUid: string | undefined;
    if (referredByCode) {
      const q = query(collection(db, 'users'), where('referralCode', '==', referredByCode.toUpperCase()));
      const querySnapshot = await getDocs(q);
      if (!querySnapshot.empty) {
        referredByUid = querySnapshot.docs[0].id;
      }
    }

    const newUser: UserProfile = {
      uid: user.uid,
      email: user.email,
      displayName: user.displayName,
      photoURL: user.photoURL,
      coins: 0,
      referralCode: generateReferralCode(),
      referredBy: referredByUid,
      createdAt: new Date().toISOString(),
    };

    await setDoc(doc(db, 'users', user.uid), newUser);
    
    // If referred, award coins (example: 50 coins for referrer)
    if (referredByUid) {
      await addCoins(referredByUid, 50, 'referral', `Referral bonus for inviting ${user.displayName || 'a friend'}`);
      await addCoins(user.uid, 20, 'referral', 'Welcome bonus for using a referral code');
    }

    return newUser;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
    throw error;
  }
};

export const addCoins = async (userId: string, amount: number, type: Transaction['type'], description: string) => {
  const path = `users/${userId} and transactions`;
  try {
    await runTransaction(db, async (transaction) => {
      const userRef = doc(db, 'users', userId);
      const userDoc = await transaction.get(userRef);
      if (!userDoc.exists()) throw new Error("User does not exist!");

      const newCoins = (userDoc.data().coins || 0) + amount;
      transaction.update(userRef, { coins: newCoins });

      const transRef = doc(collection(db, 'transactions'));
      transaction.set(transRef, {
        userId,
        amount,
        type,
        description,
        createdAt: new Date().toISOString()
      });
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
};

export const claimDailyBonus = async (userId: string): Promise<number | null> => {
  const userRef = doc(db, 'users', userId);
  try {
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists()) return null;

    const userData = userSnap.data() as UserProfile;
    const now = new Date();
    const lastBonus = userData.lastDailyBonus ? new Date(userData.lastDailyBonus) : null;

    // Check if 24 hours passed
    if (lastBonus && (now.getTime() - lastBonus.getTime() < 24 * 60 * 60 * 1000)) {
      return null; // Not ready yet
    }

    const bonusAmount = 10; // 10 coins daily
    await addCoins(userId, bonusAmount, 'bonus', 'Daily login bonus');
    await updateDoc(userRef, { lastDailyBonus: now.toISOString() });
    return bonusAmount;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${userId}`);
    return null;
  }
};
