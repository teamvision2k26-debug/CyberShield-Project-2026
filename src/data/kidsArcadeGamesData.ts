import type { SupportedLanguage } from '../types';

export type KidsArcadeGameId = string;

export interface ArcadeLevelSpec {
  level: 1 | 2 | 3;
  name: string;
  objective: string;
  targetScore: number;
  timeLimitSec?: number;
  cyberTip: string;
}

export interface KidsArcadeGameMeta {
  id: KidsArcadeGameId;
  title: Record<SupportedLanguage, string>;
  subtitle: Record<SupportedLanguage, string>;
  description: Record<SupportedLanguage, string>;
  categoryTag: string;
  iconName: 'bug' | 'compass' | 'key' | 'shield' | 'zap' | 'crosshair' | 'building';
  accentColorHex: number;
  accentGradient: string;
  borderClass: string;
  ctaGradient: string;
  badgeTitle: Record<SupportedLanguage, string>;
  rules: string[];
  howToPlay: string[];
  scoringTips: string[];
  levels: ArcadeLevelSpec[];
}

export interface SingleArcadeProgress {
  bestScore: number;
  completedLevels: number[];
  highestUnlockedLevel: number;
  levelScores: Record<number, number>;
  levelStars: Record<number, number>;
  lastPlayedAt: number;
}

export interface KidsArcadeSaveState {
  muted: boolean;
  totalPoints: number;
  totalCoins: number;
  games: Record<string, SingleArcadeProgress>;
}

const STORAGE_KEY = 'cybershield_kids_arcade_save_v2';
const LEGACY_STORAGE_KEYS = ['cybershield_kids_arcade_save_v1', 'cybershield_arcade_save_v1'];

export const TOTAL_LEVELS_PER_ARCADE_GAME = 3;

const DEFAULT_SINGLE_ARCADE_PROGRESS: SingleArcadeProgress = {
  bestScore: 0,
  completedLevels: [],
  highestUnlockedLevel: 1,
  levelScores: {},
  levelStars: {},
  lastPlayedAt: 0,
};

export const KIDS_ARCADE_GAMES_CATALOG: KidsArcadeGameMeta[] = [];

function computeArcadeTotals(
  games: Record<string, SingleArcadeProgress>
): { points: number; coins: number } {
  let points = 0;
  let coins = 0;
  for (const g of Object.values(games) as SingleArcadeProgress[]) {
    const levelScoresSum = Object.values(g.levelScores || {}).reduce(
      (acc, s) => acc + (Number.isFinite(s) ? s : 0),
      0
    );
    const starsSum = Object.values(g.levelStars || {}).reduce(
      (acc, st) => acc + (Number.isFinite(st) ? st : 0),
      0
    );
    points += Math.max(g.bestScore || 0, levelScoresSum);
    coins += starsSum * 40;
  }
  return { points, coins };
}

const emptyArcadeRecord = (): Record<string, SingleArcadeProgress> => ({});

export function loadArcadeProgress(): KidsArcadeSaveState {
  try {
    let raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      for (const legKey of LEGACY_STORAGE_KEYS) {
        const found = localStorage.getItem(legKey);
        if (found) {
          raw = found;
          break;
        }
      }
    }

    if (!raw) {
      return {
        muted: false,
        totalPoints: 0,
        totalCoins: 0,
        games: emptyArcadeRecord(),
      };
    }

    const parsed = JSON.parse(raw) as Partial<KidsArcadeSaveState>;
    const games: Record<string, SingleArcadeProgress> = parsed.games || {};
    const totals = computeArcadeTotals(games);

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
      games: emptyArcadeRecord(),
    };
  }
}

export function saveArcadeProgress(state: KidsArcadeSaveState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota
  }
}

export function recordArcadeLevelCompletion(
  gameId: KidsArcadeGameId,
  levelNumber: number,
  score: number,
  stars = 3
): KidsArcadeSaveState {
  const current = loadArcadeProgress();
  const prevGame = current.games[gameId] || {
    ...DEFAULT_SINGLE_ARCADE_PROGRESS,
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
  const nextGame: SingleArcadeProgress = {
    bestScore: Math.max(prevGame.bestScore, sumLevels, score),
    completedLevels,
    highestUnlockedLevel: Math.min(
      TOTAL_LEVELS_PER_ARCADE_GAME,
      Math.max(prevGame.highestUnlockedLevel, levelNumber + 1)
    ),
    levelScores: updatedLevelScores,
    levelStars: updatedLevelStars,
    lastPlayedAt: Date.now(),
  };

  const nextGames: Record<string, SingleArcadeProgress> = {
    ...current.games,
    [gameId]: nextGame,
  };

  const totals = computeArcadeTotals(nextGames);
  const nextState: KidsArcadeSaveState = {
    ...current,
    games: nextGames,
    totalPoints: totals.points,
    totalCoins: totals.coins,
  };

  saveArcadeProgress(nextState);
  return nextState;
}

export function toggleArcadeMuted(): KidsArcadeSaveState {
  const current = loadArcadeProgress();
  const next = { ...current, muted: !current.muted };
  saveArcadeProgress(next);
  return next;
}

export function resetArcadeProgress(): KidsArcadeSaveState {
  const current = loadArcadeProgress();
  const fresh: KidsArcadeSaveState = {
    muted: current.muted,
    totalPoints: 0,
    totalCoins: 0,
    games: emptyArcadeRecord(),
  };
  saveArcadeProgress(fresh);
  return fresh;
}
