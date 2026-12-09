import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  setDoc,
  updateDoc,
  getDoc,
  getDocFromServer,
  collection,
  query,
  where,
  limit,
  getDocs,
  serverTimestamp,
  type Firestore,
} from 'firebase/firestore';
import type { UserProfile, ScamScanResult, UserStats, QuizTopic } from '../types';
import {
  hasProcessedQuizAttempt,
  markQuizAttemptProcessed,
  loadQuizRotationState,
  saveQuizRotationState,
} from '../utils/quizEngine';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

let app: FirebaseApp | null = null;
let auth: Auth | null = null;
let db: Firestore | null = null;
let isConfigured = false;

// Load Firebase config gracefully without breaking bundler if absent
const configModules: Record<string, any> = import.meta.glob('/firebase-applet-config.json', {
  eager: true,
});
const configModule = configModules['/firebase-applet-config.json'];
const config =
  configModule?.default ||
  (typeof window !== 'undefined' ? (window as any).__FIREBASE_CONFIG__ : null);

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const currentUser = auth?.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid ?? null,
      email: currentUser?.email ?? null,
      emailVerified: currentUser?.emailVerified ?? null,
      isAnonymous: currentUser?.isAnonymous ?? null,
      tenantId: currentUser?.tenantId ?? null,
      providerInfo:
        currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error:', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

async function testConnection(firestore: Firestore) {
  try {
    await getDocFromServer(doc(firestore, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

try {
  if (config && config.apiKey && config.projectId) {
    if (!getApps().length) {
      app = initializeApp(config);
    } else {
      app = getApps()[0];
    }
    auth = getAuth(app);
    db = config.firestoreDatabaseId
      ? getFirestore(app, config.firestoreDatabaseId)
      : getFirestore(app);
    isConfigured = true;
    void testConnection(db);
  }
} catch {
  isConfigured = false;
}

export const isFirebaseConfigured = () => isConfigured;
export {
  auth,
  db,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  updateProfile,
};

// Local session storage keys for offline/guest fallback
const LOCAL_USER_KEY = 'cybershield_local_user';
const LOCAL_HISTORY_KEY = 'cybershield_scan_history';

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

export async function applyAuthPersistence(rememberMe: boolean): Promise<void> {
  if (!auth) return;
  try {
    await setPersistence(
      auth,
      rememberMe ? browserLocalPersistence : browserSessionPersistence
    );
  } catch {
    // Fallback gracefully if third-party storage is restricted inside iframe
  }
}

function toSafeMillis(value: unknown, fallback = Date.now()): number {
  if (typeof value === 'number' && Number.isFinite(value) && value > 0) return value;
  if (value && typeof (value as { toMillis?: () => number }).toMillis === 'function') {
    return (value as { toMillis: () => number }).toMillis();
  }
  return fallback;
}

function sanitizeDocId(rawId: string | undefined, prefix = 'scan'): string {
  const cleaned = (rawId || `${prefix}-${Date.now()}`)
    .replace(/[^a-zA-Z0-9_-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 128);
  return cleaned || `${prefix}-${Date.now()}`;
}

function clampStringArray(arr: unknown, maxItems: number, maxLen: number): string[] {
  if (!Array.isArray(arr)) return [];
  return arr
    .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
    .slice(0, maxItems)
    .map((item) => item.slice(0, maxLen));
}

function isVerifiedFirebaseUser(firebaseUser: User | null): firebaseUser is User {
  if (!firebaseUser) return false;
  return (
    firebaseUser.emailVerified === true ||
    firebaseUser.providerData.some((p) => p.providerId === 'google.com')
  );
}

function sanitizeStats(raw?: Partial<UserStats>): UserStats {
  const totalQuizzesAttempted = Math.min(
    100000,
    Math.max(0, Math.round(Number(raw?.totalQuizzesAttempted) || 0))
  );
  const totalQuestionsAnswered = Math.min(
    1000000,
    Math.max(0, Math.round(Number(raw?.totalQuestionsAnswered) || 0))
  );
  const correctAnswers = Math.min(
    totalQuestionsAnswered,
    Math.max(0, Math.round(Number(raw?.correctAnswers) || 0))
  );
  const accuracyPercentage = Math.min(
    100,
    Math.max(0, Number(raw?.accuracyPercentage) || 0)
  );
  const scamsScanned = Math.min(
    1000000,
    Math.max(0, Math.round(Number(raw?.scamsScanned) || 0))
  );
  const threatReadinessLevel =
    typeof raw?.threatReadinessLevel === 'string' && raw.threatReadinessLevel.trim()
      ? raw.threatReadinessLevel.trim().slice(0, 100)
      : DEFAULT_STATS.threatReadinessLevel;

  return {
    totalQuizzesAttempted,
    totalQuestionsAnswered,
    correctAnswers,
    accuracyPercentage,
    scamsScanned,
    threatReadinessLevel,
  };
}

const inFlightProfileRequests = new Map<string, Promise<UserProfile>>();

export async function getOrCreateUserProfile(
  firebaseUser: User,
  options?: {
    displayName?: string;
    phoneNumber?: string;
    authProvider?: 'google' | 'password';
  }
): Promise<UserProfile> {
  const existingRequest = inFlightProfileRequests.get(firebaseUser.uid);
  if (existingRequest) {
    const existingProfile = await existingRequest;
    const hasExplicitMetadata =
      Boolean(options?.displayName?.trim() && options.displayName.trim() !== existingProfile.displayName) ||
      Boolean(options?.phoneNumber?.trim());
    if (!hasExplicitMetadata) {
      return existingProfile;
    }
  }

  const requestPromise = getOrCreateUserProfileInternal(firebaseUser, options).finally(() => {
    if (inFlightProfileRequests.get(firebaseUser.uid) === requestPromise) {
      inFlightProfileRequests.delete(firebaseUser.uid);
    }
  });
  inFlightProfileRequests.set(firebaseUser.uid, requestPromise);
  return requestPromise;
}

async function getOrCreateUserProfileInternal(
  firebaseUser: User,
  options?: {
    displayName?: string;
    phoneNumber?: string;
    authProvider?: 'google' | 'password';
  }
): Promise<UserProfile> {
  const fallbackName =
    options?.displayName?.trim() ||
    firebaseUser.displayName?.trim() ||
    firebaseUser.email?.split('@')[0] ||
    'Cyber Guardian';

  const cached = getStoredLocalUser();
  const baseProfile: UserProfile =
    cached && cached.uid === firebaseUser.uid
      ? {
          ...cached,
          email: firebaseUser.email || cached.email,
          displayName: options?.displayName?.trim() || cached.displayName || fallbackName,
        }
      : {
          uid: firebaseUser.uid,
          email: firebaseUser.email || '',
          displayName: fallbackName,
          createdAt: Date.now(),
          stats: { ...DEFAULT_STATS },
          weakTopics: [],
          strongTopics: [],
        };

  if (!isConfigured || !db || !isVerifiedFirebaseUser(firebaseUser)) {
    saveStoredLocalUser(baseProfile);
    return baseProfile;
  }

  const userPath = `users/${firebaseUser.uid}`;
  const userRef = doc(db, 'users', firebaseUser.uid);

  let snap;
  try {
    snap = await getDoc(userRef);
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, userPath);
  }

  if (snap.exists()) {
    const data = snap.data() as Record<string, any>;
    const statsObj = (data.stats || {}) as Partial<UserStats>;
    const mergedProfile: UserProfile = {
      uid: firebaseUser.uid,
      email: typeof data.email === 'string' ? data.email : firebaseUser.email || '',
      displayName:
        options?.displayName?.trim() ||
        (typeof data.displayName === 'string' && data.displayName.trim()) ||
        fallbackName,
      createdAt: toSafeMillis(data.createdAt, baseProfile.createdAt),
      stats: {
        totalQuizzesAttempted: Number(statsObj.totalQuizzesAttempted) || 0,
        totalQuestionsAnswered: Number(statsObj.totalQuestionsAnswered) || 0,
        correctAnswers: Number(statsObj.correctAnswers) || 0,
        accuracyPercentage: Number(statsObj.accuracyPercentage) || 0,
        scamsScanned: Number(statsObj.scamsScanned) || 0,
        threatReadinessLevel:
          typeof statsObj.threatReadinessLevel === 'string' && statsObj.threatReadinessLevel
            ? statsObj.threatReadinessLevel
            : DEFAULT_STATS.threatReadinessLevel,
      },
      weakTopics: clampStringArray(data.weakTopics, 30, 120),
      strongTopics: clampStringArray(data.strongTopics, 30, 120),
    };

    // Update profile metadata only if displayName or phoneNumber was explicitly supplied
    const needsProfileUpdate =
      Boolean(options?.displayName?.trim() && options.displayName.trim() !== data.displayName) ||
      Boolean(options?.phoneNumber?.trim() && options.phoneNumber.trim() !== data.phoneNumber);

    if (needsProfileUpdate) {
      try {
        await updateDoc(userRef, {
          displayName: mergedProfile.displayName.slice(0, 120),
          ...(options?.phoneNumber?.trim()
            ? { phoneNumber: options.phoneNumber.trim().slice(0, 32) }
            : {}),
          ...(options?.authProvider ? { authProvider: options.authProvider } : {}),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, userPath);
      }
    }

    saveStoredLocalUser(mergedProfile);
    return mergedProfile;
  }

  const provider =
    options?.authProvider ||
    (firebaseUser.providerData.some((p) => p.providerId === 'google.com') ? 'google' : 'password');

  const createPayload: Record<string, unknown> = {
    uid: firebaseUser.uid,
    email: (firebaseUser.email || '').slice(0, 254),
    displayName: fallbackName.slice(0, 120),
    authProvider: provider,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    stats: {
      totalQuizzesAttempted: 0,
      totalQuestionsAnswered: 0,
      correctAnswers: 0,
      accuracyPercentage: 0,
      scamsScanned: 0,
      threatReadinessLevel: DEFAULT_STATS.threatReadinessLevel,
    },
    weakTopics: [],
    strongTopics: [],
  };

  if (options?.phoneNumber?.trim()) {
    createPayload.phoneNumber = options.phoneNumber.trim().slice(0, 32);
  }

  try {
    await setDoc(userRef, createPayload);
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, userPath);
  }

  saveStoredLocalUser(baseProfile);
  return baseProfile;
}

export async function signInWithGooglePopup(_rememberMe = true): Promise<UserProfile> {
  if (!isConfigured || !auth) {
    throw new Error('Firebase Authentication is not configured in this environment.');
  }

  await applyAuthPersistence(true);
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });

  const credential = await signInWithPopup(auth, provider);
  return getOrCreateUserProfile(credential.user, { authProvider: 'google' });
}

// Scan History Functions
export const saveScanHistory = async (scan: ScamScanResult, userUid?: string): Promise<void> => {
  const currentUser = auth?.currentUser;
  const canPersistToCloud =
    isConfigured &&
    db &&
    userUid &&
    !userUid.startsWith('local-') &&
    isVerifiedFirebaseUser(currentUser ?? null) &&
    currentUser?.uid === userUid;

  if (canPersistToCloud && db && userUid) {
    const safeScanId = sanitizeDocId(scan.id, 'scan');
    const scanPath = `users/${userUid}/scans/${safeScanId}`;

    try {
      // Ensure parent user doc exists to satisfy relational Master Gate
      const userDocSnap = await getDoc(doc(db, 'users', userUid));
      if (!userDocSnap.exists() && currentUser) {
        await getOrCreateUserProfile(currentUser);
      }

      const firestoreScanPayload: Record<string, unknown> = {
        id: safeScanId,
        ownerUid: userUid,
        timestamp: typeof scan.timestamp === 'number' && scan.timestamp > 0 ? scan.timestamp : Date.now(),
        savedAt: serverTimestamp(),
        content: (scan.content?.trim() ? scan.content : 'Scanned payload').slice(0, 10000),
        contentType: ['SMS', 'WhatsApp', 'Email', 'URL', 'General'].includes(scan.contentType)
          ? scan.contentType
          : 'General',
        riskLevel: ['No Risk', 'Low Risk', 'Medium Risk', 'High Risk', 'Uncertain'].includes(
          scan.riskLevel
        )
          ? scan.riskLevel
          : 'Uncertain',
        riskScore: Math.max(0, Math.min(100, Math.round(Number(scan.riskScore) || 0))),
        warningSigns: clampStringArray(scan.warningSigns, 30, 500),
        suspiciousKeywords: clampStringArray(scan.suspiciousKeywords, 50, 120),
        explanation: (scan.explanation || '').slice(0, 4000),
        safetyActions: clampStringArray(scan.safetyActions, 20, 500),
        disclaimer: (scan.disclaimer || 'CyberShield automated risk guidance.').slice(0, 500),
      };

      if (typeof scan.sender === 'string' && scan.sender.trim()) {
        firestoreScanPayload.sender = scan.sender.trim().slice(0, 256);
      }
      if (typeof scan.detailedRiskLevel === 'string' && scan.detailedRiskLevel.trim()) {
        firestoreScanPayload.detailedRiskLevel = scan.detailedRiskLevel.trim().slice(0, 64);
      }
      if (typeof scan.messageCategory === 'string' && scan.messageCategory.trim()) {
        firestoreScanPayload.messageCategory = scan.messageCategory.trim().slice(0, 120);
      }
      if (Array.isArray(scan.safeIndicators) && scan.safeIndicators.length > 0) {
        firestoreScanPayload.safeIndicators = clampStringArray(scan.safeIndicators, 30, 500);
      }

      await setDoc(doc(db, 'users', userUid, 'scans', safeScanId), firestoreScanPayload);
      return;
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, scanPath);
    }
  }

  // Local storage fallback for guest/unauthenticated sessions
  try {
    const raw = localStorage.getItem(LOCAL_HISTORY_KEY);
    const history: ScamScanResult[] = raw ? JSON.parse(raw) : [];
    history.unshift(scan);
    if (history.length > 30) history.pop();
    localStorage.setItem(LOCAL_HISTORY_KEY, JSON.stringify(history));
  } catch (err) {
    console.error('Error saving local scan:', err);
  }
};

export const getScanHistory = async (userUid?: string): Promise<ScamScanResult[]> => {
  const currentUser = auth?.currentUser;
  const canReadCloud =
    isConfigured &&
    db &&
    userUid &&
    !userUid.startsWith('local-') &&
    isVerifiedFirebaseUser(currentUser ?? null) &&
    currentUser?.uid === userUid;

  if (canReadCloud && db && userUid) {
    const scansPath = `users/${userUid}/scans`;
    try {
      const q = query(
        collection(db, 'users', userUid, 'scans'),
        where('ownerUid', '==', userUid),
        limit(50)
      );
      const snapshot = await getDocs(q);
      const list: ScamScanResult[] = [];
      snapshot.forEach((docSnap) => {
        const data = docSnap.data() as Record<string, any>;
        list.push({
          id: docSnap.id,
          timestamp: Number(data.timestamp) || Date.now(),
          content: String(data.content || ''),
          contentType: data.contentType || 'General',
          sender: typeof data.sender === 'string' ? data.sender : undefined,
          riskLevel: data.riskLevel || 'Uncertain',
          detailedRiskLevel: data.detailedRiskLevel,
          riskScore: Number(data.riskScore) || 0,
          messageCategory: data.messageCategory,
          warningSigns: Array.isArray(data.warningSigns) ? data.warningSigns : [],
          safeIndicators: Array.isArray(data.safeIndicators) ? data.safeIndicators : undefined,
          suspiciousKeywords: Array.isArray(data.suspiciousKeywords) ? data.suspiciousKeywords : [],
          explanation: String(data.explanation || ''),
          safetyActions: Array.isArray(data.safetyActions) ? data.safetyActions : [],
          disclaimer: String(data.disclaimer || ''),
        });
      });
      list.sort((a, b) => b.timestamp - a.timestamp);
      return list;
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, scansPath);
    }
  }

  try {
    const raw = localStorage.getItem(LOCAL_HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

export async function incrementUserScanCount(user: UserProfile): Promise<UserProfile> {
  const nextStats: UserStats = sanitizeStats({
    ...user.stats,
    scamsScanned: (user.stats.scamsScanned || 0) + 1,
  });
  const updated: UserProfile = {
    ...user,
    stats: nextStats,
  };
  saveStoredLocalUser(updated);

  const currentUser = auth?.currentUser;
  if (
    isConfigured &&
    db &&
    !user.uid.startsWith('local-') &&
    isVerifiedFirebaseUser(currentUser ?? null) &&
    currentUser?.uid === user.uid
  ) {
    const userPath = `users/${user.uid}`;
    try {
      const userRef = doc(db, 'users', user.uid);
      const snap = await getDoc(userRef);
      if (snap.exists()) {
        await updateDoc(userRef, {
          stats: nextStats,
          updatedAt: serverTimestamp(),
        });
      } else if (currentUser) {
        await getOrCreateUserProfile(currentUser);
        await updateDoc(userRef, {
          stats: nextStats,
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, userPath);
    }
  }

  return updated;
}

// Sync previously seen quiz question IDs from existing Firestore user document if present
export const syncSeenQuizIdsFromDb = async (userUid?: string): Promise<void> => {
  const currentUser = auth?.currentUser;
  if (
    !isConfigured ||
    !db ||
    !userUid ||
    userUid.startsWith('local-') ||
    currentUser?.uid !== userUid
  ) {
    return;
  }

  const userPath = `users/${userUid}`;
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
  } catch (err) {
    handleFirestoreError(err, OperationType.GET, userPath);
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

  const updatedStats: UserStats = sanitizeStats({
    ...user.stats,
    totalQuizzesAttempted: newQuizzes,
    totalQuestionsAnswered: newAnswered,
    correctAnswers: newCorrect,
    accuracyPercentage: newAccuracy,
    threatReadinessLevel: newLevel,
  });

  const weakTopics = Array.from(nextWeakSet).slice(0, 30);
  const strongTopics = Array.from(nextStrongSet).slice(0, 30);

  const updatedProfile: UserProfile = {
    ...user,
    stats: updatedStats,
    weakTopics,
    strongTopics,
  };

  if (attemptId) {
    markQuizAttemptProcessed(attemptId, user.uid);
  }

  saveStoredLocalUser(updatedProfile);

  const currentUser = auth?.currentUser;
  if (
    isConfigured &&
    db &&
    user.uid &&
    !user.uid.startsWith('local-') &&
    isVerifiedFirebaseUser(currentUser ?? null) &&
    currentUser?.uid === user.uid
  ) {
    const userPath = `users/${user.uid}`;
    const boundedSeen = Array.isArray(seenQuestionIds)
      ? clampStringArray(seenQuestionIds.slice(-300), 300, 120)
      : undefined;

    try {
      const userRef = doc(db, 'users', user.uid);
      const snap = await getDoc(userRef);
      if (!snap.exists() && currentUser) {
        await getOrCreateUserProfile(currentUser);
      }
      await updateDoc(userRef, {
        stats: updatedStats,
        weakTopics,
        strongTopics,
        ...(boundedSeen ? { seenQuestionIds: boundedSeen } : {}),
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, userPath);
    }
  }

  return updatedProfile;
};

export interface CloudSingleGameProgress {
  bestScore: number;
  totalPoints?: number;
  completedLevels: number[];
  levelsCompleted?: number;
  highestUnlockedLevel: number;
  levelScores: Record<number, number>;
  levelStars: Record<number, number>;
  easyWins?: number;
  mediumWins?: number;
  hardWins?: number;
  currentStreak?: number;
  bestStreak?: number;
  badges?: string[];
  lastPlayedAt: number;
}

export interface CloudLeaderboardEntry {
  uid: string;
  displayName: string;
  totalScore: number;
  levelsCompleted: number;
  highestLevel: number;
  bestStreak: number;
  hardWins: number;
  badges: string[];
  updatedAt: number;
}

const VALID_GAME_IDS = new Set([
  'game-cyber-world',
  'game-malware-arena',
  'game-money-rescue',
  'game-data-core',
]);

function normalizeIntArray4(arr: unknown, maxVal: number): [number, number, number, number] {
  const list = Array.isArray(arr) ? arr : [];
  const toBounded = (v: unknown) =>
    Math.max(0, Math.min(maxVal, Math.round(Number(v) || 0)));
  return [toBounded(list[0]), toBounded(list[1]), toBounded(list[2]), toBounded(list[3])];
}

function normalizeCompletedList(arr: unknown): number[] {
  if (!Array.isArray(arr)) return [];
  const uniq = new Set<number>();
  for (const item of arr) {
    const n = Math.round(Number(item));
    if (Number.isFinite(n) && n >= 1 && n <= 100000) {
      uniq.add(n);
    }
  }
  return Array.from(uniq).sort((a, b) => a - b);
}

export async function loadAllGameProgressFromDb(
  userUid?: string
): Promise<Partial<Record<string, CloudSingleGameProgress>>> {
  const currentUser = auth?.currentUser;
  if (
    !isConfigured ||
    !db ||
    !userUid ||
    userUid.startsWith('local-') ||
    !isVerifiedFirebaseUser(currentUser ?? null) ||
    currentUser?.uid !== userUid
  ) {
    return {};
  }

  const result: Partial<Record<string, CloudSingleGameProgress>> = {};

  // 1. Read legacy gameProgress docs (levels 1..4) so existing unlocks are never lost
  try {
    const legacyQ = query(
      collection(db, 'users', userUid, 'gameProgress'),
      where('ownerUid', '==', userUid),
      limit(10)
    );
    const legacySnap = await getDocs(legacyQ);
    legacySnap.forEach((docSnap) => {
      if (!VALID_GAME_IDS.has(docSnap.id)) return;
      const data = docSnap.data() as Record<string, unknown>;
      const completedLevels = normalizeCompletedList(data.completedLevels).filter((n) => n <= 4);
      const maxCompleted = completedLevels.length > 0 ? Math.max(...completedLevels) : 0;
      const derivedUnlocked = Math.min(4, maxCompleted + 1);
      const storedUnlocked = Math.max(
        1,
        Math.min(4, Math.round(Number(data.highestUnlockedLevel) || 1))
      );
      const scoresArr = normalizeIntArray4(data.levelScores, 1000000);
      const starsArr = normalizeIntArray4(data.levelStars, 3);

      result[docSnap.id] = {
        bestScore: Math.max(0, Math.min(1000000, Math.round(Number(data.bestScore) || 0))),
        completedLevels,
        levelsCompleted: completedLevels.length,
        highestUnlockedLevel: Math.min(
          completedLevels.length + 1,
          Math.max(storedUnlocked, derivedUnlocked)
        ),
        levelScores: {
          1: scoresArr[0],
          2: scoresArr[1],
          3: scoresArr[2],
          4: scoresArr[3],
        },
        levelStars: {
          1: starsArr[0],
          2: starsArr[1],
          3: starsArr[2],
          4: starsArr[3],
        },
        lastPlayedAt: Math.max(0, Math.round(Number(data.lastPlayedAt) || 0)),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, `users/${userUid}/gameProgress`);
  }

  // 2. Read unlimited-level gameStats docs and merge upward monotonically
  const statsPath = `users/${userUid}/gameStats`;
  try {
    const statsQ = query(
      collection(db, 'users', userUid, 'gameStats'),
      where('ownerUid', '==', userUid),
      limit(10)
    );
    const statsSnap = await getDocs(statsQ);
    statsSnap.forEach((docSnap) => {
      if (!VALID_GAME_IDS.has(docSnap.id)) return;
      const data = docSnap.data() as Record<string, unknown>;
      const prev = result[docSnap.id];
      const levelsCompleted = Math.max(
        prev?.levelsCompleted ?? 0,
        Math.max(0, Math.min(100000, Math.round(Number(data.levelsCompleted) || 0)))
      );
      const storedUnlocked = Math.max(
        1,
        Math.min(100000, Math.round(Number(data.highestUnlockedLevel) || 1))
      );
      const highestUnlockedLevel = Math.min(
        levelsCompleted + 1,
        Math.max(prev?.highestUnlockedLevel ?? 1, storedUnlocked)
      );
      const sequentialCompleted = Array.from(
        { length: Math.max(levelsCompleted, highestUnlockedLevel - 1) },
        (_, i) => i + 1
      );
      const mergedCompleted = Array.from(
        new Set([...(prev?.completedLevels ?? []), ...sequentialCompleted])
      ).sort((a, b) => a - b);

      const bestScore = Math.max(
        prev?.bestScore ?? 0,
        Math.max(0, Math.min(100000000, Math.round(Number(data.bestScore) || 0)))
      );
      const totalPoints = Math.max(
        prev?.bestScore ?? 0,
        Math.max(0, Math.min(100000000, Math.round(Number(data.totalPoints) || 0)))
      );

      result[docSnap.id] = {
        bestScore,
        totalPoints,
        completedLevels: mergedCompleted,
        levelsCompleted: Math.max(levelsCompleted, mergedCompleted.length),
        highestUnlockedLevel: Math.min(
          mergedCompleted.length + 1,
          Math.max(highestUnlockedLevel, mergedCompleted.length + 1)
        ),
        levelScores: prev?.levelScores ?? {},
        levelStars: prev?.levelStars ?? {},
        easyWins: Math.max(0, Math.min(100000, Math.round(Number(data.easyWins) || 0))),
        mediumWins: Math.max(0, Math.min(100000, Math.round(Number(data.mediumWins) || 0))),
        hardWins: Math.max(0, Math.min(100000, Math.round(Number(data.hardWins) || 0))),
        currentStreak: Math.max(0, Math.min(100000, Math.round(Number(data.currentStreak) || 0))),
        bestStreak: Math.max(0, Math.min(100000, Math.round(Number(data.bestStreak) || 0))),
        badges: clampStringArray(data.badges, 30, 64),
        lastPlayedAt: Math.max(
          prev?.lastPlayedAt ?? 0,
          Math.max(0, Math.round(Number(data.lastPlayedAt) || 0))
        ),
      };
    });
    return result;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, statsPath);
  }
}

export async function saveGameProgressToDb(
  userUid: string | undefined,
  gameId: string,
  localProgress: CloudSingleGameProgress
): Promise<void> {
  const currentUser = auth?.currentUser;
  if (
    !isConfigured ||
    !db ||
    !userUid ||
    userUid.startsWith('local-') ||
    !VALID_GAME_IDS.has(gameId) ||
    !isVerifiedFirebaseUser(currentUser ?? null) ||
    currentUser?.uid !== userUid
  ) {
    return;
  }

  const docPath = `users/${userUid}/gameStats/${gameId}`;
  try {
    const userRef = doc(db, 'users', userUid);
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists() && currentUser) {
      await getOrCreateUserProfile(currentUser);
    }

    const statsRef = doc(db, 'users', userUid, 'gameStats', gameId);
    const existingSnap = await getDoc(statsRef);
    const existingData = existingSnap.exists()
      ? (existingSnap.data() as Record<string, unknown>)
      : null;

    const existingLevelsCompleted = existingData
      ? Math.max(0, Math.min(100000, Math.round(Number(existingData.levelsCompleted) || 0)))
      : 0;
    const incomingCompletedCount = Math.max(
      localProgress.completedLevels.length,
      Math.round(Number(localProgress.levelsCompleted) || 0)
    );
    const levelsCompleted = Math.min(
      100000,
      Math.max(existingLevelsCompleted, incomingCompletedCount)
    );

    const existingUnlocked = existingData
      ? Math.max(1, Math.min(100000, Math.round(Number(existingData.highestUnlockedLevel) || 1)))
      : 1;
    const highestUnlockedLevel = Math.min(
      100000,
      levelsCompleted + 1,
      Math.max(existingUnlocked, Math.round(Number(localProgress.highestUnlockedLevel) || 1))
    );

    const existingBestScore = existingData
      ? Math.max(0, Math.min(100000000, Math.round(Number(existingData.bestScore) || 0)))
      : 0;
    const bestScore = Math.max(
      existingBestScore,
      Math.min(100000000, Math.round(localProgress.bestScore || 0))
    );

    const existingTotalPoints = existingData
      ? Math.max(0, Math.min(100000000, Math.round(Number(existingData.totalPoints) || 0)))
      : 0;
    const totalPoints = Math.max(
      existingTotalPoints,
      Math.min(100000000, Math.round(localProgress.totalPoints ?? localProgress.bestScore ?? 0))
    );

    const easyWins = Math.max(
      Math.round(Number(existingData?.easyWins) || 0),
      Math.min(100000, Math.max(0, Math.round(Number(localProgress.easyWins) || 0)))
    );
    const mediumWins = Math.max(
      Math.round(Number(existingData?.mediumWins) || 0),
      Math.min(100000, Math.max(0, Math.round(Number(localProgress.mediumWins) || 0)))
    );
    const hardWins = Math.max(
      Math.round(Number(existingData?.hardWins) || 0),
      Math.min(100000, Math.max(0, Math.round(Number(localProgress.hardWins) || 0)))
    );

    const currentStreak = Math.min(
      100000,
      Math.max(0, Math.round(Number(localProgress.currentStreak) || 0))
    );
    const bestStreak = Math.max(
      Math.round(Number(existingData?.bestStreak) || 0),
      Math.min(100000, Math.max(currentStreak, Math.round(Number(localProgress.bestStreak) || 0)))
    );

    const existingBadges = clampStringArray(existingData?.badges, 30, 64);
    const incomingBadges = clampStringArray(localProgress.badges, 30, 64);
    const mergedBadges = Array.from(new Set([...existingBadges, ...incomingBadges])).slice(0, 30);

    const lastPlayedAt = Math.max(0, Math.round(localProgress.lastPlayedAt || Date.now()));

    if (existingSnap.exists()) {
      await updateDoc(statsRef, {
        highestUnlockedLevel,
        levelsCompleted,
        bestScore,
        totalPoints,
        easyWins,
        mediumWins,
        hardWins,
        currentStreak,
        bestStreak,
        badges: mergedBadges,
        lastPlayedAt,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(statsRef, {
        gameId,
        ownerUid: userUid,
        highestUnlockedLevel,
        levelsCompleted,
        bestScore,
        totalPoints,
        easyWins,
        mediumWins,
        hardWins,
        currentStreak,
        bestStreak,
        badges: mergedBadges,
        lastPlayedAt,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, docPath);
  }
}

export async function loadGameLeaderboardFromDb(): Promise<CloudLeaderboardEntry[]> {
  const currentUser = auth?.currentUser;
  if (!isConfigured || !db || !currentUser) {
    return [];
  }

  const lbPath = 'gameLeaderboard';
  try {
    const q = query(
      collection(db, 'gameLeaderboard'),
      where('isPublic', '==', true),
      limit(50)
    );
    const snapshot = await getDocs(q);
    const entries: CloudLeaderboardEntry[] = [];
    snapshot.forEach((docSnap) => {
      const data = docSnap.data() as Record<string, unknown>;
      entries.push({
        uid: typeof data.uid === 'string' ? data.uid : docSnap.id,
        displayName:
          typeof data.displayName === 'string' && data.displayName.trim()
            ? data.displayName.trim()
            : 'Cyber Defender',
        totalScore: Math.max(0, Math.round(Number(data.totalScore) || 0)),
        levelsCompleted: Math.max(0, Math.round(Number(data.levelsCompleted) || 0)),
        highestLevel: Math.max(1, Math.round(Number(data.highestLevel) || 1)),
        bestStreak: Math.max(0, Math.round(Number(data.bestStreak) || 0)),
        hardWins: Math.max(0, Math.round(Number(data.hardWins) || 0)),
        badges: clampStringArray(data.badges, 30, 64),
        updatedAt: toSafeMillis(data.updatedAt, 0),
      });
    });

    entries.sort((a, b) => {
      if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
      if (b.highestLevel !== a.highestLevel) return b.highestLevel - a.highestLevel;
      return b.levelsCompleted - a.levelsCompleted;
    });
    return entries;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, lbPath);
  }
}

export async function upsertLeaderboardEntry(
  userUid: string | undefined,
  entry: Omit<CloudLeaderboardEntry, 'uid' | 'updatedAt'>
): Promise<void> {
  const currentUser = auth?.currentUser;
  if (
    !isConfigured ||
    !db ||
    !userUid ||
    userUid.startsWith('local-') ||
    !isVerifiedFirebaseUser(currentUser ?? null) ||
    currentUser?.uid !== userUid
  ) {
    return;
  }

  const lbDocPath = `gameLeaderboard/${userUid}`;
  try {
    const userRef = doc(db, 'users', userUid);
    const userSnap = await getDoc(userRef);
    if (!userSnap.exists() && currentUser) {
      await getOrCreateUserProfile(currentUser);
    }

    const lbRef = doc(db, 'gameLeaderboard', userUid);
    const existingSnap = await getDoc(lbRef);
    const existingData = existingSnap.exists()
      ? (existingSnap.data() as Record<string, unknown>)
      : null;

    const safeName = (
      entry.displayName?.trim() ||
      currentUser?.displayName?.trim() ||
      currentUser?.email?.split('@')[0] ||
      'Cyber Guardian'
    ).slice(0, 60);

    const totalScore = Math.max(
      Math.round(Number(existingData?.totalScore) || 0),
      Math.min(100000000, Math.max(0, Math.round(entry.totalScore || 0)))
    );
    const levelsCompleted = Math.max(
      Math.round(Number(existingData?.levelsCompleted) || 0),
      Math.min(1000000, Math.max(0, Math.round(entry.levelsCompleted || 0)))
    );
    const highestLevel = Math.max(
      Math.round(Number(existingData?.highestLevel) || 1),
      Math.min(100000, Math.max(1, Math.round(entry.highestLevel || 1)))
    );
    const bestStreak = Math.max(
      Math.round(Number(existingData?.bestStreak) || 0),
      Math.min(100000, Math.max(0, Math.round(entry.bestStreak || 0)))
    );
    const hardWins = Math.max(
      Math.round(Number(existingData?.hardWins) || 0),
      Math.min(100000, Math.max(0, Math.round(entry.hardWins || 0)))
    );
    const existingBadges = clampStringArray(existingData?.badges, 30, 64);
    const incomingBadges = clampStringArray(entry.badges, 30, 64);
    const badges = Array.from(new Set([...existingBadges, ...incomingBadges])).slice(0, 30);

    if (existingSnap.exists()) {
      await updateDoc(lbRef, {
        displayName: safeName,
        totalScore,
        levelsCompleted,
        highestLevel,
        bestStreak,
        hardWins,
        badges,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(lbRef, {
        uid: userUid,
        displayName: safeName,
        totalScore,
        levelsCompleted,
        highestLevel,
        bestStreak,
        hardWins,
        badges,
        isPublic: true,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, lbDocPath);
  }
}


