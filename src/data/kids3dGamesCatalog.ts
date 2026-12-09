import type { SupportedLanguage } from '../types';

export type Kids3DGameId = string;

export interface Kids3DLevelSpec {
  level: number;
  name: string;
  objective: string;
  targetScore: number;
  timeLimitSec: number;
  cyberTip: string;
}

export interface Kids3DGameMeta {
  id: Kids3DGameId;
  title: Record<SupportedLanguage, string>;
  subtitle: Record<SupportedLanguage, string>;
  description: Record<SupportedLanguage, string>;
  categoryTag: string;
  iconEmoji: string;
  accentColorHex: number;
  borderClass: string;
  ctaGradient: string;
  badgeTitle: Record<SupportedLanguage, string>;
  levels: Kids3DLevelSpec[];
}

export interface SingleKids3DProgress {
  bestScore: number;
  completedLevels: number[];
  highestUnlockedLevel: number;
  levelScores: Record<number, number>;
  levelStars: Record<number, number>;
  lastPlayedAt: number;
}

export interface Kids3DSaveState {
  muted: boolean;
  totalPoints: number;
  totalCoins: number;
  games: Record<string, SingleKids3DProgress>;
}

const STORAGE_KEY = 'cybershield_kids_3d_arcade_save_v3';
export const TOTAL_LEVELS_PER_3D_GAME = 5;

const DEFAULT_SINGLE_PROGRESS: SingleKids3DProgress = {
  bestScore: 0,
  completedLevels: [],
  highestUnlockedLevel: 1,
  levelScores: {},
  levelStars: {},
  lastPlayedAt: 0,
};

export const KIDS_3D_GAMES_CATALOG: Kids3DGameMeta[] = [];

function computeKids3DTotals(
  games: Record<string, SingleKids3DProgress>
): { points: number; coins: number } {
  let points = 0;
  let coins = 0;
  for (const g of Object.values(games) as SingleKids3DProgress[]) {
    const levelScoresSum = Object.values(g.levelScores || {}).reduce(
      (acc, s) => acc + (Number.isFinite(s) ? s : 0),
      0
    );
    const starsSum = Object.values(g.levelStars || {}).reduce(
      (acc, st) => acc + (Number.isFinite(st) ? st : 0),
      0
    );
    points += Math.max(g.bestScore || 0, levelScoresSum);
    coins += starsSum * 50;
  }
  return { points, coins };
}

const emptyKids3DRecord = (): Record<string, SingleKids3DProgress> => ({});

export function loadKids3DProgress(): Kids3DSaveState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return {
        muted: false,
        totalPoints: 0,
        totalCoins: 0,
        games: emptyKids3DRecord(),
      };
    }
    const parsed = JSON.parse(raw) as Partial<Kids3DSaveState>;
    const games: Record<string, SingleKids3DProgress> = parsed.games || {};
    const totals = computeKids3DTotals(games);

    return {
      muted: Boolean(parsed.muted),
      totalPoints: Math.max(totals.points, typeof parsed.totalPoints === 'number' ? parsed.totalPoints : 0),
      totalCoins: Math.max(totals.coins, typeof parsed.totalCoins === 'number' ? parsed.totalCoins : 0),
      games,
    };
  } catch {
    return {
      muted: false,
      totalPoints: 0,
      totalCoins: 0,
      games: emptyKids3DRecord(),
    };
  }
}

export function saveKids3DProgress(state: Kids3DSaveState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota
  }
}

export function recordKids3DLevelCompletion(
  gameId: Kids3DGameId,
  levelNumber: number,
  score: number,
  stars = 3
): Kids3DSaveState {
  const current = loadKids3DProgress();
  const prevGame = current.games[gameId] || {
    ...DEFAULT_SINGLE_PROGRESS,
    levelScores: {},
    levelStars: {},
  };

  const updatedLevelScores = {
    ...prevGame.levelScores,
    [levelNumber]: Math.max(prevGame.levelScores[levelNumber] ?? 0, score),
  };
  const updatedLevelStars = {
    ...prevGame.levelStars,
    [levelNumber]: Math.max(prevGame.levelStars[levelNumber] ?? 0, Math.min(3, Math.max(1, stars))),
  };

  const completedLevels = prevGame.completedLevels.includes(levelNumber)
    ? prevGame.completedLevels
    : [...prevGame.completedLevels, levelNumber].sort((a, b) => a - b);

  const sumLevels = Object.values(updatedLevelScores).reduce((a, b) => a + b, 0);
  const nextGame: SingleKids3DProgress = {
    bestScore: Math.max(prevGame.bestScore, sumLevels, score),
    completedLevels,
    highestUnlockedLevel: Math.min(
      TOTAL_LEVELS_PER_3D_GAME,
      Math.max(prevGame.highestUnlockedLevel, levelNumber + 1)
    ),
    levelScores: updatedLevelScores,
    levelStars: updatedLevelStars,
    lastPlayedAt: Date.now(),
  };

  const nextGames: Record<string, SingleKids3DProgress> = {
    ...current.games,
    [gameId]: nextGame,
  };

  const totals = computeKids3DTotals(nextGames);
  const nextState: Kids3DSaveState = {
    ...current,
    games: nextGames,
    totalPoints: totals.points,
    totalCoins: totals.coins,
  };

  saveKids3DProgress(nextState);
  return nextState;
}

export function toggleKids3DMuted(): Kids3DSaveState {
  const current = loadKids3DProgress();
  const next = { ...current, muted: !current.muted };
  saveKids3DProgress(next);
  return next;
}

export function resetKids3DProgress(): Kids3DSaveState {
  const current = loadKids3DProgress();
  const fresh: Kids3DSaveState = {
    muted: current.muted,
    totalPoints: 0,
    totalCoins: 0,
    games: emptyKids3DRecord(),
  };
  saveKids3DProgress(fresh);
  return fresh;
}
