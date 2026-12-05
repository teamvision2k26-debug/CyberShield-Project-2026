import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithPopup,
  type Auth,
  type User
} from 'firebase/auth';
import { 
  getFirestore, 
  doc, 
  setDoc, 
  getDoc, 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  getDocs,
  type Firestore 
} from 'firebase/firestore';
import type { UserProfile, ScamScanResult, UserStats, QuizTopic } from '../types';

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let isConfigured = false;

// Attempt to load Firebase config gracefully without breaking bundler if absent
const configModules: Record<string, any> = import.meta.glob('/firebase-applet-config.json', { eager: true });
const configModule = configModules['/firebase-applet-config.json'];
const config = configModule?.default || (typeof window !== 'undefined' ? (window as any).__FIREBASE_CONFIG__ : null);

try {
  if (config && config.apiKey && config.projectId) {
    if (!getApps().length) {
      app = initializeApp(config);
    } else {
      app = getApps()[0];
    }
    auth = getAuth(app);
    db = getFirestore(app, config.firestoreDatabaseId);
    isConfigured = true;
    console.log('Firebase successfully initialized for project:', config.projectId);
  }
} catch {
  // Firebase configuration not yet provisioned
  isConfigured = false;
}

export const isFirebaseConfigured = () => isConfigured;
export { auth, db };

// Local session storage keys for fallback when Firebase is not yet provisioned
const LOCAL_USER_KEY = 'cybershield_local_user';
const LOCAL_HISTORY_KEY = 'cybershield_scan_history';
const LOCAL_QUIZ_STATS_KEY = 'cybershield_quiz_stats';

const DEFAULT_STATS: UserStats = {
  totalQuizzesAttempted: 0,
  totalQuestionsAnswered: 0,
  correctAnswers: 0,
  accuracyPercentage: 0,
  scamsScanned: 0,
  threatReadinessLevel: 'Cyber Recruit (Level 1)',
};

export const getStoredLocalUser = (): UserProfile | null => {
  try {
    const raw = localStorage.getItem(LOCAL_USER_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
};

export const saveStoredLocalUser = (user: UserProfile | null) => {
  try {
    if (!user) {
      localStorage.removeItem(LOCAL_USER_KEY);
    } else {
      localStorage.setItem(LOCAL_USER_KEY, JSON.stringify(user));
    }
  } catch (e) {
    console.error('Failed to save user session locally:', e);
  }
};

export const calculateThreatLevel = (accuracy: number, totalAnswered: number): string => {
  if (totalAnswered < 5) return 'Cyber Recruit (Level 1)';
  if (accuracy >= 85 && totalAnswered >= 15) return 'Apex Threat Hunter (Level 5)';
  if (accuracy >= 75 && totalAnswered >= 10) return 'Vigilant Cyber Guardian (Level 4)';
  if (accuracy >= 60) return 'Security Analyst (Level 3)';
  if (accuracy >= 45) return 'Aware Defender (Level 2)';
  return 'Vulnerable (Level 1 - Needs Reinforcement)';
};

// Scan History Functions
export const saveScanHistory = async (scan: ScamScanResult, userUid?: string): Promise<void> => {
  if (isConfigured && db && userUid) {
    try {
      await addDoc(collection(db, 'users', userUid, 'scans'), {
        ...scan,
        savedAt: Date.now(),
      });
      return;
    } catch (err) {
      console.warn('Firestore write failed, falling back to local history:', err);
    }
  }

  // Local storage fallback
  try {
    const raw = localStorage.getItem(LOCAL_HISTORY_KEY);
    const history: ScamScanResult[] = raw ? JSON.parse(raw) : [];
    history.unshift(scan);
    // Keep last 30 scans
    if (history.length > 30) history.pop();
    localStorage.setItem(LOCAL_HISTORY_KEY, JSON.stringify(history));
  } catch (err) {
    console.error('Error saving local scan:', err);
  }
};

export const getScanHistory = async (userUid?: string): Promise<ScamScanResult[]> => {
  if (isConfigured && db && userUid) {
    try {
      const q = query(collection(db, 'users', userUid, 'scans'), orderBy('timestamp', 'desc'));
      const snapshot = await getDocs(q);
      const list: ScamScanResult[] = [];
      snapshot.forEach(docSnap => {
        list.push({ id: docSnap.id, ...(docSnap.data() as any) });
      });
      if (list.length > 0) return list;
    } catch (err) {
      console.warn('Firestore read failed, falling back to local history:', err);
    }
  }

  try {
    const raw = localStorage.getItem(LOCAL_HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

import {
  hasProcessedQuizAttempt,
  markQuizAttemptProcessed,
  loadQuizRotationState,
  saveQuizRotationState,
} from '../utils/quizEngine';

// Sync previously seen quiz question IDs from existing Firestore user document if present
export const syncSeenQuizIdsFromDb = async (userUid?: string): Promise<void> => {
  if (!isConfigured || !db || !userUid || userUid.startsWith('local-')) return;
  try {
    const snap = await getDoc(doc(db, 'users', userUid));
    if (snap.exists()) {
      const data = snap.data() as { seenQuestionIds?: unknown };
      if (Array.isArray(data?.seenQuestionIds)) {
        const local = loadQuizRotationState(userUid);
        const mergedSeen = Array.from(
          new Set([
            ...local.seenQuestionIds,
            ...data.seenQuestionIds.filter((id): id is string => typeof id === 'string'),
          ])
        );
        saveQuizRotationState(
          {
            ...local,
            seenQuestionIds: mergedSeen,
          },
          userUid
        );
      }
    }
  } catch {
    // Preserve local quiz rotation state if cloud read is unavailable
  }
};

// User Profile & Quiz Sync
export const updateQuizMetrics = async (
  user: UserProfile,
  correctDelta: number,
  totalDelta: number,
  topicPerformance: Partial<Record<QuizTopic, { answered: number; correct: number }>>,
  attemptId?: string,
  seenQuestionIds?: string[]
): Promise<UserProfile> => {
  if (attemptId && hasProcessedQuizAttempt(attemptId, user.uid)) {
    return user;
  }

  const newAnswered = user.stats.totalQuestionsAnswered + totalDelta;
  const newCorrect = user.stats.correctAnswers + correctDelta;
  const newAccuracy = newAnswered > 0 ? Math.round((newCorrect / newAnswered) * 100) : 0;
  const newQuizzes = user.stats.totalQuizzesAttempted + 1;
  const newLevel = calculateThreatLevel(newAccuracy, newAnswered);

  const nextWeakSet = new Set(user.weakTopics);
  const nextStrongSet = new Set(user.strongTopics);

  Object.entries(topicPerformance).forEach(([topic, data]) => {
    if (data && data.answered > 0) {
      const acc = (data.correct / data.answered) * 100;
      if (acc < 65) {
        nextWeakSet.add(topic);
        nextStrongSet.delete(topic);
      } else {
        nextStrongSet.add(topic);
        nextWeakSet.delete(topic);
      }
    }
  });

  const updatedProfile: UserProfile = {
    ...user,
    stats: {
      ...user.stats,
      totalQuizzesAttempted: newQuizzes,
      totalQuestionsAnswered: newAnswered,
      correctAnswers: newCorrect,
      accuracyPercentage: newAccuracy,
      threatReadinessLevel: newLevel,
    },
    weakTopics: Array.from(nextWeakSet),
    strongTopics: Array.from(nextStrongSet),
  };

  if (attemptId) {
    markQuizAttemptProcessed(attemptId, user.uid);
  }

  saveStoredLocalUser(updatedProfile);

  if (isConfigured && db && user.uid && !user.uid.startsWith('local-')) {
    try {
      await setDoc(
        doc(db, 'users', user.uid),
        {
          ...updatedProfile,
          ...(seenQuestionIds ? { seenQuestionIds } : {}),
        },
        { merge: true }
      );
    } catch (err) {
      console.warn('Failed to sync profile to Firestore:', err);
    }
  }

  return updatedProfile;
};
