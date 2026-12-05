import type { QuizDifficulty, QuizQuestion, QuizTopic } from '../types';

export interface QuizRotationState {
  seenQuestionIds: string[];
  recentQuestionIds: string[];
  processedAttemptIds: string[];
}

const ROTATION_STORAGE_PREFIX = 'cybershield_quiz_rotation_';
const MAX_RECENT_WINDOW = 30;
const MAX_PROCESSED_ATTEMPTS = 100;

export function getRotationStorageKey(userUid?: string): string {
  return `${ROTATION_STORAGE_PREFIX}${userUid || 'guest'}`;
}

export function loadQuizRotationState(userUid?: string): QuizRotationState {
  try {
    if (typeof localStorage === 'undefined') {
      return { seenQuestionIds: [], recentQuestionIds: [], processedAttemptIds: [] };
    }
    const raw = localStorage.getItem(getRotationStorageKey(userUid));
    if (!raw) {
      return { seenQuestionIds: [], recentQuestionIds: [], processedAttemptIds: [] };
    }
    const parsed = JSON.parse(raw);
    return {
      seenQuestionIds: Array.isArray(parsed.seenQuestionIds) ? parsed.seenQuestionIds : [],
      recentQuestionIds: Array.isArray(parsed.recentQuestionIds) ? parsed.recentQuestionIds : [],
      processedAttemptIds: Array.isArray(parsed.processedAttemptIds) ? parsed.processedAttemptIds : [],
    };
  } catch {
    return { seenQuestionIds: [], recentQuestionIds: [], processedAttemptIds: [] };
  }
}

export function saveQuizRotationState(state: QuizRotationState, userUid?: string): void {
  try {
    if (typeof localStorage === 'undefined') return;
    localStorage.setItem(getRotationStorageKey(userUid), JSON.stringify(state));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function pickRandomItem<T>(items: T[]): T {
  const index = Math.floor(Math.random() * items.length);
  return items[index];
}

export interface AdaptiveSelectionParams {
  questions: QuizQuestion[];
  targetDifficulty: QuizDifficulty;
  priorityTopic: QuizTopic | null;
  currentSessionIds: string[];
  currentSessionTopics?: QuizTopic[];
  userUid?: string;
}

/**
 * Selects a randomized, non-repeating question from the 210+ question bank:
 * 1. Never repeats any question in `currentSessionIds`.
 * 2. Excludes all questions already shown in `seenQuestionIds` until the entire bank
 *    has been cycled, then cleanly resets `seenQuestionIds` while still avoiding
 *    `recentQuestionIds` (last 30 questions) when possible.
 * 3. Respects `priorityTopic` (weak-topic remediation) and adaptive `targetDifficulty`,
 *    preferring topics not yet shown in the current session to maximize variety.
 */
export function selectNextAdaptiveQuestion(params: AdaptiveSelectionParams): QuizQuestion {
  const {
    questions,
    targetDifficulty,
    priorityTopic,
    currentSessionIds,
    currentSessionTopics = [],
    userUid,
  } = params;

  const sessionIdSet = new Set(currentSessionIds);
  const state = loadQuizRotationState(userUid);

  // Filter out questions already asked in this active session
  const notInSession = questions.filter((q) => !sessionIdSet.has(q.id));
  const fallbackAll = notInSession.length > 0 ? notInSession : questions;

  // Exclude previously seen questions and recent-window questions from prior quizzes
  let seenSet = new Set(state.seenQuestionIds);
  const recentSet = new Set(state.recentQuestionIds);
  let pool = fallbackAll.filter((q) => !seenSet.has(q.id) && !recentSet.has(q.id));

  // If no non-recent unseen questions remain, check if unseen questions exist at all
  if (pool.length === 0) {
    const unseenPool = fallbackAll.filter((q) => !seenSet.has(q.id));
    if (unseenPool.length > 0) {
      pool = unseenPool;
    } else {
      // Entire 210+ question bank exhausted -> reset rotation while still avoiding recent questions
      const nonRecent = fallbackAll.filter((q) => !recentSet.has(q.id));
      pool = nonRecent.length > 0 ? nonRecent : fallbackAll;
      seenSet = new Set(currentSessionIds);
    }
  }

  let selected: QuizQuestion | undefined;

  // Step 1: Priority weak topic reinforcement
  if (priorityTopic) {
    const topicDifficultyPool = pool.filter(
      (q) => q.topic === priorityTopic && q.difficulty === targetDifficulty
    );
    if (topicDifficultyPool.length > 0) {
      selected = pickRandomItem(topicDifficultyPool);
    } else {
      const topicAnyPool = pool.filter((q) => q.topic === priorityTopic);
      if (topicAnyPool.length > 0) {
        selected = pickRandomItem(topicAnyPool);
      }
    }
  }

  // Step 2: General adaptive selection — encourage fresh topic diversity within the session
  if (!selected) {
    const usedTopicSet = new Set(currentSessionTopics);
    const freshTopicDiffPool = pool.filter(
      (q) => q.difficulty === targetDifficulty && !usedTopicSet.has(q.topic)
    );
    if (freshTopicDiffPool.length > 0) {
      selected = pickRandomItem(freshTopicDiffPool);
    } else {
      const diffPool = pool.filter((q) => q.difficulty === targetDifficulty);
      if (diffPool.length > 0) {
        selected = pickRandomItem(diffPool);
      } else {
        const freshTopicPool = pool.filter((q) => !usedTopicSet.has(q.topic));
        selected = freshTopicPool.length > 0 ? pickRandomItem(freshTopicPool) : pickRandomItem(pool);
      }
    }
  }

  // Persist updated seen + recent rotation history
  const nextSeen = Array.from(new Set([...seenSet, selected.id]));
  const nextRecent = [
    ...state.recentQuestionIds.filter((id) => id !== selected.id),
    selected.id,
  ].slice(-MAX_RECENT_WINDOW);

  saveQuizRotationState(
    {
      seenQuestionIds: nextSeen,
      recentQuestionIds: nextRecent,
      processedAttemptIds: state.processedAttemptIds,
    },
    userUid
  );

  return selected;
}

export function createQuizAttemptId(): string {
  return `quiz-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export function hasProcessedQuizAttempt(attemptId: string, userUid?: string): boolean {
  if (!attemptId) return false;
  const state = loadQuizRotationState(userUid);
  return state.processedAttemptIds.includes(attemptId);
}

export function markQuizAttemptProcessed(attemptId: string, userUid?: string): void {
  if (!attemptId) return;
  const state = loadQuizRotationState(userUid);
  if (state.processedAttemptIds.includes(attemptId)) return;
  saveQuizRotationState(
    {
      seenQuestionIds: state.seenQuestionIds,
      recentQuestionIds: state.recentQuestionIds,
      processedAttemptIds: [...state.processedAttemptIds, attemptId].slice(-MAX_PROCESSED_ATTEMPTS),
    },
    userUid
  );
}
