import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import type {
  UserProfile,
  ScamScanResult,
  QuizTopic,
  SupportedLanguage,
  QuizAnswerRecord,
  GameAttemptRecord,
} from '../types';
import { TRANSLATIONS, type TranslationDictionary } from '../i18n/translations';
import {
  isFirebaseConfigured,
  getStoredLocalUser,
  saveStoredLocalUser,
  getScanHistory,
  saveScanHistory,
  updateQuizMetrics,
  syncSeenQuizIdsFromDb,
  getOrCreateUserProfile,
  incrementUserScanCount,
  auth,
} from '../services/firebase';
import { loadQuizRotationState } from '../utils/quizEngine';
import { syncGamesProgressFromCloud } from '../data/cyberGamesData';
import { onAuthStateChanged, signOut } from 'firebase/auth';

interface ActivityStoragePayload {
  completedGuideIds: string[];
  gameHistory: GameAttemptRecord[];
  quizHistory: QuizAnswerRecord[];
  recentRecommendationIds: string[];
}

const EMPTY_ACTIVITY: ActivityStoragePayload = {
  completedGuideIds: [],
  gameHistory: [],
  quizHistory: [],
  recentRecommendationIds: [],
};

function getActivityStorageKey(uid?: string): string {
  return `cybershield_activity_${uid || 'local-user-guest'}`;
}

function loadActivityState(uid?: string): ActivityStoragePayload {
  try {
    const raw = localStorage.getItem(getActivityStorageKey(uid));
    if (!raw) return EMPTY_ACTIVITY;
    const parsed = JSON.parse(raw) as Partial<ActivityStoragePayload>;
    return {
      completedGuideIds: Array.isArray(parsed.completedGuideIds) ? parsed.completedGuideIds : [],
      gameHistory: Array.isArray(parsed.gameHistory) ? parsed.gameHistory : [],
      quizHistory: Array.isArray(parsed.quizHistory) ? parsed.quizHistory : [],
      recentRecommendationIds: Array.isArray(parsed.recentRecommendationIds)
        ? parsed.recentRecommendationIds
        : [],
    };
  } catch {
    return EMPTY_ACTIVITY;
  }
}

function saveActivityState(data: ActivityStoragePayload, uid?: string) {
  try {
    localStorage.setItem(getActivityStorageKey(uid), JSON.stringify(data));
  } catch {
    // Ignore storage quota issues
  }
}

interface AppContextType {
  currentPage: string;
  setCurrentPage: (page: string) => void;
  user: UserProfile | null;
  isFirebase: boolean;
  scanHistory: ScamScanResult[];
  addScanResult: (scan: ScamScanResult) => Promise<void>;
  updateUserStats: (
    correct: number,
    total: number,
    topicScores: Partial<Record<QuizTopic, { answered: number; correct: number }>>,
    attemptId?: string
  ) => Promise<void>;
  loginUser: (profile: UserProfile) => void;
  logoutUser: () => void;
  selectedScanForModal: ScamScanResult | null;
  setSelectedScanForModal: (scan: ScamScanResult | null) => void;
  aboutModalOpen: boolean;
  setAboutModalOpen: (open: boolean) => void;
  contactModalOpen: boolean;
  setContactModalOpen: (open: boolean) => void;
  privacyModalOpen: boolean;
  setPrivacyModalOpen: (open: boolean) => void;
  firebaseModalOpen: boolean;
  setFirebaseModalOpen: (open: boolean) => void;
  initialScanText: string;
  setInitialScanText: (text: string) => void;
  targetGuideId: string | null;
  setTargetGuideId: (guideId: string | null) => void;
  openSafetyGuide: (guideId: string) => void;
  completedGuideIds: string[];
  markGuideCompleted: (guideId: string) => void;
  gameHistory: GameAttemptRecord[];
  recordGameAttempt: (attempt: GameAttemptRecord) => void;
  quizHistory: QuizAnswerRecord[];
  recordQuizAnswers: (answers: QuizAnswerRecord[]) => void;
  recentRecommendationIds: string[];
  recordRecommendationIds: (ids: string[]) => void;
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  t: TranslationDictionary;
}

const LANGUAGE_STORAGE_KEY = 'cybershield_language';

const AppContext = createContext<AppContextType | undefined>(undefined);

const DEMO_DEFAULT_USER: UserProfile = {
  uid: 'local-user-guest',
  email: 'security.cadet@cybershield.local',
  displayName: 'Cyber Defender',
  createdAt: Date.now(),
  stats: {
    totalQuizzesAttempted: 0,
    totalQuestionsAnswered: 0,
    correctAnswers: 0,
    accuracyPercentage: 0,
    scamsScanned: 0,
    threatReadinessLevel: 'Cyber Recruit (Level 1)',
  },
  weakTopics: [],
  strongTopics: [],
};

function isAuthenticatedProfile(profile: UserProfile | null): boolean {
  return Boolean(profile && profile.uid && profile.uid !== 'local-user-guest');
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [initialStoredUser] = useState<UserProfile | null>(() => getStoredLocalUser());
  const [currentPage, setCurrentPage] = useState<string>(() =>
    isAuthenticatedProfile(initialStoredUser) ? 'home' : 'home'
  );
  const [isFirebase, setIsFirebase] = useState<boolean>(false);
  const [authReady, setAuthReady] = useState<boolean>(() => !isFirebaseConfigured());
  const [user, setUser] = useState<UserProfile | null>(() => {
    return initialStoredUser || DEMO_DEFAULT_USER;
  });
  const [scanHistory, setScanHistory] = useState<ScamScanResult[]>([]);
  const [activity, setActivity] = useState<ActivityStoragePayload>(() =>
    loadActivityState((initialStoredUser || DEMO_DEFAULT_USER).uid)
  );
  const [targetGuideId, setTargetGuideId] = useState<string | null>(null);
  const [selectedScanForModal, setSelectedScanForModal] = useState<ScamScanResult | null>(null);
  const [aboutModalOpen, setAboutModalOpen] = useState<boolean>(false);
  const [contactModalOpen, setContactModalOpen] = useState<boolean>(false);
  const [privacyModalOpen, setPrivacyModalOpen] = useState<boolean>(false);
  const [firebaseModalOpen, setFirebaseModalOpen] = useState<boolean>(false);
  const [initialScanText, setInitialScanText] = useState<string>('');
  const [language, setLanguageState] = useState<SupportedLanguage>(() => {
    try {
      const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
      if (saved === 'en' || saved === 'kn' || saved === 'hi') {
        return saved;
      }
    } catch {
      // Ignore storage access failures
    }
    return 'en';
  });

  useEffect(() => {
    try {
      localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
    } catch {
      // Ignore storage access failures
    }
    document.documentElement.lang = language;
  }, [language]);

  const setLanguage = (lang: SupportedLanguage) => {
    setLanguageState(lang);
  };

  const t = TRANSLATIONS[language];

  useEffect(() => {
    const configured = isFirebaseConfigured();
    setIsFirebase(configured);

    if (configured && auth) {
      let active = true;
      const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
        if (!active) return;

        if (firebaseUser) {
          const isVerified =
            firebaseUser.emailVerified === true ||
            firebaseUser.providerData.some((p) => p.providerId === 'google.com');

          if (isVerified) {
            try {
              const profile = await getOrCreateUserProfile(firebaseUser);
              if (active) {
                setUser(profile);
                saveStoredLocalUser(profile);
              }
            } catch (err) {
              console.error('Failed to restore user profile:', err);
            }
          }
        } else {
          const cached = getStoredLocalUser();
          if (cached && !cached.uid.startsWith('local-')) {
            saveStoredLocalUser(null);
            setUser(null);
            setScanHistory([]);
            setActivity(EMPTY_ACTIVITY);
            setCurrentPage('login');
          }
        }
        if (active) {
          setAuthReady(true);
        }
      });
      return () => {
        active = false;
        unsubscribe();
      };
    } else {
      setAuthReady(true);
    }
  }, []);

  // Keep authenticated users directly on the Home page instead of login/entry pages
  useEffect(() => {
    if (
      isAuthenticatedProfile(user) &&
      (currentPage === 'login' ||
        currentPage === 'signup' ||
        currentPage === 'auth')
    ) {
      setCurrentPage('home');
    }
  }, [user, currentPage]);

  // Load history, activity state, and sync seen quiz questions once Auth is ready or user changes
  useEffect(() => {
    if (!authReady) return;
    let active = true;
    const loadHistory = async () => {
      setActivity(loadActivityState(user?.uid));
      try {
        const history = await getScanHistory(user?.uid);
        if (active) {
          setScanHistory(history);
        }
      } catch (err) {
        console.error('Failed to load scan history:', err);
      }
      try {
        await syncSeenQuizIdsFromDb(user?.uid);
      } catch (err) {
        console.error('Failed to sync quiz history:', err);
      }
      try {
        await syncGamesProgressFromCloud(user?.uid);
      } catch (err) {
        console.error('Failed to sync game level progress:', err);
      }
    };
    void loadHistory();
    return () => {
      active = false;
    };
  }, [user?.uid, authReady]);

  const markGuideCompleted = useCallback(
    (guideId: string) => {
      setActivity((prev) => {
        if (prev.completedGuideIds.includes(guideId)) return prev;
        const next: ActivityStoragePayload = {
          ...prev,
          completedGuideIds: [...prev.completedGuideIds, guideId],
        };
        saveActivityState(next, user?.uid);
        return next;
      });
    },
    [user?.uid]
  );

  const recordGameAttempt = useCallback(
    (attempt: GameAttemptRecord) => {
      setActivity((prev) => {
        const next: ActivityStoragePayload = {
          ...prev,
          gameHistory: [attempt, ...prev.gameHistory].slice(0, 60),
        };
        saveActivityState(next, user?.uid);
        return next;
      });
    },
    [user?.uid]
  );

  const recordQuizAnswers = useCallback(
    (answers: QuizAnswerRecord[]) => {
      if (!answers.length) return;
      setActivity((prev) => {
        const next: ActivityStoragePayload = {
          ...prev,
          quizHistory: [...answers, ...prev.quizHistory].slice(0, 100),
        };
        saveActivityState(next, user?.uid);
        return next;
      });
    },
    [user?.uid]
  );

  const recordRecommendationIds = useCallback(
    (ids: string[]) => {
      if (!ids.length) return;
      setActivity((prev) => {
        const allPresent = ids.every((id) => prev.recentRecommendationIds.includes(id));
        if (allPresent) return prev;
        const merged = Array.from(new Set([...ids, ...prev.recentRecommendationIds])).slice(0, 15);
        const next: ActivityStoragePayload = {
          ...prev,
          recentRecommendationIds: merged,
        };
        saveActivityState(next, user?.uid);
        return next;
      });
    },
    [user?.uid]
  );

  const openSafetyGuide = useCallback((guideId: string) => {
    setTargetGuideId(guideId);
    setCurrentPage('safety');
  }, []);

  const addScanResult = async (scan: ScamScanResult) => {
    setScanHistory((prev) => [scan, ...prev]);
    try {
      await saveScanHistory(scan, user?.uid);
    } catch (err) {
      console.error('Failed to persist scan history to cloud:', err);
    }

    if (user) {
      try {
        const updated = await incrementUserScanCount(user);
        setUser(updated);
      } catch (err) {
        console.error('Failed to sync scan counter:', err);
      }
    }
  };

  const updateUserStats = async (
    correct: number,
    total: number,
    topicScores: Partial<Record<QuizTopic, { answered: number; correct: number }>>,
    attemptId?: string
  ) => {
    if (!user) return;
    const seenIds = loadQuizRotationState(user.uid).seenQuestionIds;
    try {
      const updated = await updateQuizMetrics(user, correct, total, topicScores, attemptId, seenIds);
      setUser(updated);
    } catch (err) {
      console.error('Failed to sync quiz stats to cloud:', err);
    }
  };

  const loginUser = (profile: UserProfile) => {
    setUser(profile);
    saveStoredLocalUser(profile);
  };

  const logoutUser = async () => {
    if (isFirebase && auth) {
      await signOut(auth).catch(() => {});
    }
    saveStoredLocalUser(null);
    setUser(null);
    setScanHistory([]);
    setActivity(EMPTY_ACTIVITY);
    setSelectedScanForModal(null);
    setCurrentPage('login');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <AppContext.Provider
      value={{
        currentPage,
        setCurrentPage,
        user,
        isFirebase,
        scanHistory,
        addScanResult,
        updateUserStats,
        loginUser,
        logoutUser,
        selectedScanForModal,
        setSelectedScanForModal,
        aboutModalOpen,
        setAboutModalOpen,
        contactModalOpen,
        setContactModalOpen,
        privacyModalOpen,
        setPrivacyModalOpen,
        firebaseModalOpen,
        setFirebaseModalOpen,
        initialScanText,
        setInitialScanText,
        targetGuideId,
        setTargetGuideId,
        openSafetyGuide,
        completedGuideIds: activity.completedGuideIds,
        markGuideCompleted,
        gameHistory: activity.gameHistory,
        recordGameAttempt,
        quizHistory: activity.quizHistory,
        recordQuizAnswers,
        recentRecommendationIds: activity.recentRecommendationIds,
        recordRecommendationIds,
        language,
        setLanguage,
        t,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};

