import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Crown,
  Flame,
  Gamepad2,
  Layers,
  Lock,
  Medal,
  Play,
  PlayCircle,
  RefreshCw,
  Shield,
  Star,
  Trophy,
  Unlock,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { cyber3dAudio } from '../components/games3d/audio3d';
import { useGamePreviews3D } from '../components/games3d/useGamePreviews3D';
import { HowToPlayVideoModal } from '../components/games3d/HowToPlayVideoModal';
import {
  ACHIEVEMENT_BADGES,
  CYBER_GAMES_CATALOG,
  DIFFICULTY_CONFIGS,
  GAMES_PROGRESS_EVENT,
  loadGamesProgress,
  setPendingGameLevel,
  setSelectedDifficultyPref,
  syncCurrentPlayerToLeaderboard,
  syncGamesProgressFromCloud,
  type AchievementBadgeDef,
  type CyberGamePageId,
  type CyberGamesSaveState,
  type CyberLevelNumber,
  type GameDifficulty,
} from '../data/cyberGamesData';
import {
  loadGameLeaderboardFromDb,
  type CloudLeaderboardEntry,
} from '../services/firebase';
import type { SupportedLanguage } from '../types';

type HubTab = 'games' | 'leaderboard' | 'achievements';

const PLAY_LABEL: Record<SupportedLanguage, string> = {
  en: 'Play',
  kn: 'ಆಡಿ',
  hi: 'खेलें',
};

const LEVEL_WORD: Record<SupportedLanguage, string> = {
  en: 'Level',
  kn: 'ಹಂತ',
  hi: 'लेवल',
};

const TAB_LABELS: Record<HubTab, Record<SupportedLanguage, string>> = {
  games: { en: '3D Games', kn: '3D ಗೇಮ್‌ಗಳು', hi: '3D गेम्स' },
  leaderboard: { en: 'Leaderboard', kn: 'ಲೀಡರ್‌ಬೋರ್ಡ್', hi: 'लीडरबोर्ड' },
  achievements: { en: 'Achievements', kn: 'ಸಾಧನೆಗಳು', hi: 'उपलब्धियां' },
};

const TIER_STYLES: Record<AchievementBadgeDef['tier'], string> = {
  bronze: 'text-amber-300 border-amber-500/35 bg-amber-950/35',
  silver: 'text-slate-200 border-slate-400/40 bg-slate-800/50',
  gold: 'text-yellow-300 border-yellow-400/45 bg-yellow-950/35',
  platinum: 'text-cyan-200 border-cyan-400/50 bg-cyan-950/40',
};

function renderBadgeIcon(iconKey: AchievementBadgeDef['iconKey'], earned: boolean) {
  const cls = `w-5 h-5 ${earned ? 'text-amber-300' : 'text-slate-500'}`;
  switch (iconKey) {
    case 'trophy':
      return <Trophy className={cls} />;
    case 'flame':
      return <Flame className={cls} />;
    case 'shield':
      return <Shield className={cls} />;
    case 'zap':
      return <Zap className={cls} />;
    case 'star':
      return <Star className={cls} />;
    case 'crown':
      return <Crown className={cls} />;
    case 'layers':
      return <Layers className={cls} />;
    default:
      return <Award className={cls} />;
  }
}

export const GamesPage: React.FC = () => {
  const { language, setCurrentPage, user } = useApp();

  const [saveState, setSaveState] = useState<CyberGamesSaveState>(() =>
    loadGamesProgress(user?.uid)
  );
  const [activeTab, setActiveTab] = useState<HubTab>('games');
  const [selectedLevels, setSelectedLevels] = useState<
    Partial<Record<CyberGamePageId, CyberLevelNumber>>
  >({});
  const [videoGameId, setVideoGameId] = useState<CyberGamePageId | null>(null);

  const [leaderboard, setLeaderboard] = useState<CloudLeaderboardEntry[]>([]);
  const [lbLoading, setLbLoading] = useState(false);
  const [lbError, setLbError] = useState<string | null>(null);

  useEffect(() => {
    const syncLocal = () => {
      setSaveState(loadGamesProgress(user?.uid));
    };
    syncLocal();

    if (user?.uid && !user.uid.startsWith('local-')) {
      void syncGamesProgressFromCloud(user.uid).then((merged) => {
        setSaveState(merged);
        syncCurrentPlayerToLeaderboard(user.uid, user.displayName);
      });
    }

    window.addEventListener(GAMES_PROGRESS_EVENT, syncLocal);
    return () => window.removeEventListener(GAMES_PROGRESS_EVENT, syncLocal);
  }, [user?.uid, user?.displayName]);

  const fetchLeaderboard = useCallback(async () => {
    setLbLoading(true);
    setLbError(null);
    try {
      if (user?.uid && !user.uid.startsWith('local-')) {
        syncCurrentPlayerToLeaderboard(user.uid, user.displayName);
      }
      const rows = await loadGameLeaderboardFromDb();
      setLeaderboard(rows);
    } catch {
      setLbError('Unable to reach cloud rankings right now. Showing local score.');
    } finally {
      setLbLoading(false);
    }
  }, [user?.uid, user?.displayName]);

  useEffect(() => {
    if (activeTab === 'leaderboard') {
      void fetchLeaderboard();
    }
  }, [activeTab, fetchLeaderboard]);

  const canvasRefs = useRef<Partial<Record<CyberGamePageId, HTMLCanvasElement | null>>>({});
  const hoveredIdRef = useRef<CyberGamePageId | null>(null);
  useGamePreviews3D(canvasRefs, hoveredIdRef);

  const summaryStats = useMemo(() => {
    const gamesList = Object.values(saveState.games);
    const highestLevel = Math.max(1, ...gamesList.map((g) => g.highestUnlockedLevel || 1));
    const totalCompleted = gamesList.reduce((acc, g) => acc + g.completedLevels.length, 0);
    return { highestLevel, totalCompleted };
  }, [saveState]);

  const mergedLeaderboard = useMemo(() => {
    const selfUid = user?.uid || 'guest';
    const selfRow: CloudLeaderboardEntry = {
      uid: selfUid,
      displayName: user?.displayName?.trim() || 'You (Guest)',
      totalScore: saveState.totalPoints,
      levelsCompleted: summaryStats.totalCompleted,
      highestLevel: summaryStats.highestLevel,
      bestStreak: saveState.bestStreak,
      hardWins: Object.values(saveState.games).reduce((a, g) => a + (g.hardWins || 0), 0),
      badges: saveState.badges,
      updatedAt: Date.now(),
    };

    const map = new Map<string, CloudLeaderboardEntry>();
    for (const row of leaderboard) {
      map.set(row.uid, row);
    }
    const existingSelf = map.get(selfUid);
    if (!existingSelf || selfRow.totalScore > existingSelf.totalScore || selfRow.levelsCompleted > existingSelf.levelsCompleted) {
      if (selfRow.totalScore > 0 || selfRow.levelsCompleted > 0 || existingSelf) {
        map.set(selfUid, {
          ...existingSelf,
          ...selfRow,
          totalScore: Math.max(existingSelf?.totalScore ?? 0, selfRow.totalScore),
          levelsCompleted: Math.max(existingSelf?.levelsCompleted ?? 0, selfRow.levelsCompleted),
          highestLevel: Math.max(existingSelf?.highestLevel ?? 1, selfRow.highestLevel),
          bestStreak: Math.max(existingSelf?.bestStreak ?? 0, selfRow.bestStreak),
        });
      }
    }

    return Array.from(map.values()).sort((a, b) => {
      if (b.totalScore !== a.totalScore) return b.totalScore - a.totalScore;
      if (b.highestLevel !== a.highestLevel) return b.highestLevel - a.highestLevel;
      return b.levelsCompleted - a.levelsCompleted;
    });
  }, [leaderboard, user?.uid, user?.displayName, saveState, summaryStats]);

  const handleSelectDifficulty = (diff: GameDifficulty) => {
    cyber3dAudio.click();
    setSaveState(setSelectedDifficultyPref(diff, user?.uid));
  };

  const handleLaunchGame = (gameId: CyberGamePageId, level: CyberLevelNumber) => {
    const highestUnlocked = saveState.games[gameId]?.highestUnlockedLevel ?? 1;
    if (level > highestUnlocked) return;
    cyber3dAudio.click();
    setPendingGameLevel(gameId, level, saveState.selectedDifficulty);
    setCurrentPage(gameId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeDiffCfg = DIFFICULTY_CONFIGS[saveState.selectedDifficulty];

  return (
    <div className="cyber-dark relative min-h-screen overflow-hidden bg-[#050816] text-slate-100 py-8 sm:py-12 px-4 sm:px-6 lg:px-8 animate-fadeIn">
      <div className="pointer-events-none absolute inset-0 cyber-grid-backdrop opacity-45" />
      <div className="pointer-events-none absolute -top-28 -left-24 w-96 h-96 rounded-full bg-cyan-500/10 blur-3xl" />
      <div className="pointer-events-none absolute top-1/3 -right-28 w-[26rem] h-[26rem] rounded-full bg-purple-600/12 blur-3xl" />

      <div className="relative z-10 max-w-7xl mx-auto space-y-6">
        {/* Compact Command Strip: Tabs + Stats + Difficulty */}
        <section className="rounded-2xl bg-[#09122d]/95 border border-cyan-400/25 p-4 sm:p-5 shadow-[0_18px_50px_rgba(2,6,23,0.65)] space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            {/* Navigation Tabs */}
            <div className="inline-flex flex-wrap items-center gap-1.5 bg-[#05091a] border border-white/10 rounded-xl p-1">
              {(['games', 'leaderboard', 'achievements'] as HubTab[]).map((tab) => {
                const isActive = activeTab === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => {
                      cyber3dAudio.click();
                      setActiveTab(tab);
                    }}
                    className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs sm:text-sm font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md'
                        : 'text-slate-300 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    {tab === 'games' && <Gamepad2 className="w-4 h-4" />}
                    {tab === 'leaderboard' && <Trophy className="w-4 h-4" />}
                    {tab === 'achievements' && <Award className="w-4 h-4" />}
                    <span>{TAB_LABELS[tab][language]}</span>
                  </button>
                );
              })}
            </div>

            {/* Compact Player Progress Metrics */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm font-mono tabular-nums">
              <div className="flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-cyan-300" />
                <span className="text-slate-400">XP</span>
                <span className="font-extrabold text-white">{saveState.totalPoints}</span>
              </div>
              <span className="text-slate-700 hidden sm:inline">·</span>
              <div className="flex items-center gap-1.5">
                <Layers className="w-4 h-4 text-emerald-400" />
                <span className="text-slate-400">Max Lv</span>
                <span className="font-extrabold text-white">{summaryStats.highestLevel}</span>
              </div>
              <span className="text-slate-700 hidden sm:inline">·</span>
              <div className="flex items-center gap-1.5">
                <Flame className="w-4 h-4 text-orange-400" />
                <span className="text-slate-400">Streak</span>
                <span className="font-extrabold text-white">
                  {saveState.currentStreak} / {saveState.bestStreak}
                </span>
              </div>
              <span className="text-slate-700 hidden sm:inline">·</span>
              <div className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-amber-300" />
                <span className="text-slate-400">Badges</span>
                <span className="font-extrabold text-white">
                  {saveState.badges.length}/{ACHIEVEMENT_BADGES.length}
                </span>
              </div>
            </div>
          </div>

          {/* Difficulty Mode Bar (Easy / Medium / Hard) */}
          {activeTab === 'games' && (
            <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-extrabold uppercase tracking-wider text-slate-300 mr-1">
                  Difficulty:
                </span>
                {(['easy', 'medium', 'hard'] as GameDifficulty[]).map((mode) => {
                  const cfg = DIFFICULTY_CONFIGS[mode];
                  const selected = saveState.selectedDifficulty === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => handleSelectDifficulty(mode)}
                      className={`px-3.5 py-1.5 rounded-lg border text-xs font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                        selected
                          ? 'bg-[#122456] border-cyan-400 text-white shadow-[0_0_14px_rgba(34,211,238,0.25)]'
                          : 'bg-[#05091a] border-white/10 text-slate-300 hover:border-cyan-400/40'
                      }`}
                    >
                      {cfg.label[language]} · {cfg.scoreMultiplier}×
                    </button>
                  );
                })}
              </div>
              <p className="text-xs font-mono tabular-nums text-slate-400">
                {activeDiffCfg.shortDesc}
              </p>
            </div>
          )}
        </section>

        {/* GAMES TAB */}
        {activeTab === 'games' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {CYBER_GAMES_CATALOG.map((game) => {
              const prog = saveState.games[game.id];
              const highestUnlocked = Math.max(1, prog?.highestUnlockedLevel ?? 1);
              const completedLevels = prog?.completedLevels ?? [];
              const visibleCount = Math.max(4, highestUnlocked + 1);

              const chosenLevel = (
                selectedLevels[game.id] &&
                (selectedLevels[game.id] as number) <= highestUnlocked
                  ? selectedLevels[game.id]
                  : highestUnlocked
              ) as CyberLevelNumber;

              const levelsToRender = Array.from({ length: visibleCount }, (_, idx) => idx + 1);

              return (
                <article
                  key={game.id}
                  onMouseEnter={() => {
                    hoveredIdRef.current = game.id;
                  }}
                  onMouseLeave={() => {
                    if (hoveredIdRef.current === game.id) {
                      hoveredIdRef.current = null;
                    }
                  }}
                  className={`group rounded-2xl bg-[#0A132F]/95 border ${game.borderClass} overflow-hidden flex flex-col justify-between shadow-[0_20px_55px_rgba(2,6,23,0.7)] transition-all duration-200 hover:-translate-y-1`}
                >
                  <div>
                    {/* Interactive 3D Preview Viewport */}
                    <div
                      onClick={() => handleLaunchGame(game.id, chosenLevel)}
                      className="relative aspect-[16/9] w-full overflow-hidden bg-[#04091a] border-b border-cyan-400/20 cursor-pointer"
                    >
                      <canvas
                        ref={(el) => {
                          canvasRefs.current[game.id] = el;
                        }}
                        width={400}
                        height={225}
                        className="w-full h-full object-cover block"
                      />
                      <div
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#0A132F] to-transparent"
                        aria-hidden="true"
                      />
                    </div>

                    <div className="p-5 space-y-3.5">
                      <div>
                        <h2 className="text-lg font-extrabold text-white tracking-tight leading-snug">
                          {game.title[language]}
                        </h2>
                        <div className="mt-1 flex items-center gap-2 text-xs font-mono tabular-nums text-slate-400">
                          <span>Best {prog?.bestScore ?? 0} XP</span>
                          <span>·</span>
                          <span className="text-cyan-300 font-bold">
                            {completedLevels.length} Cleared · Endless
                          </span>
                        </div>
                      </div>

                      {/* Unlimited Scrollable Level Grid (Locked past highestUnlocked) */}
                      <div className="max-h-40 overflow-y-auto pr-1 grid grid-cols-2 gap-2">
                        {levelsToRender.map((lvl) => {
                          const isUnlocked = lvl <= highestUnlocked;
                          const isCompleted = completedLevels.includes(lvl);
                          const isSelected = chosenLevel === lvl;
                          const stars = prog?.levelStars?.[lvl] ?? 0;

                          return (
                            <button
                              key={lvl}
                              type="button"
                              disabled={!isUnlocked}
                              aria-disabled={!isUnlocked}
                              onClick={() => {
                                if (!isUnlocked) return;
                                cyber3dAudio.click();
                                setSelectedLevels((prev) => ({
                                  ...prev,
                                  [game.id]: lvl,
                                }));
                              }}
                              className={`min-h-[40px] rounded-xl px-2.5 py-2 border text-xs font-bold flex items-center justify-between gap-1 transition-all ${
                                !isUnlocked
                                  ? 'bg-[#05091a] border-white/10 text-slate-500 opacity-55 cursor-not-allowed'
                                  : isSelected
                                  ? 'bg-[#122456] border-cyan-400 text-white shadow-[0_0_14px_rgba(34,211,238,0.22)] cursor-pointer'
                                  : isCompleted
                                  ? 'bg-emerald-950/40 border-emerald-400/45 text-emerald-200 hover:border-emerald-300 cursor-pointer'
                                  : 'bg-[#081230] border-cyan-400/30 text-cyan-200 hover:border-cyan-300 cursor-pointer'
                              }`}
                            >
                              <span className="truncate font-mono tabular-nums">
                                {LEVEL_WORD[language]} {lvl}
                              </span>
                              <span className="flex items-center gap-1 shrink-0">
                                {isCompleted && stars > 0 && (
                                  <span className="text-[10px] font-mono text-amber-300">
                                    {stars}★
                                  </span>
                                )}
                                {!isUnlocked ? (
                                  <Lock className="w-3.5 h-3.5 text-slate-500" />
                                ) : isCompleted ? (
                                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                                ) : (
                                  <Unlock className="w-3.5 h-3.5 text-cyan-300" />
                                )}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Card Actions: How to Play Video + Play Selected Level */}
                  <div className="px-5 pb-5 pt-1 space-y-2">
                    <button
                      type="button"
                      onClick={() => {
                        cyber3dAudio.click();
                        setVideoGameId(game.id);
                      }}
                      className="w-full min-h-[38px] inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-[#07102a] hover:bg-[#0e1b44] border border-cyan-400/30 text-cyan-200 text-xs font-bold transition-all cursor-pointer whitespace-nowrap"
                    >
                      <PlayCircle className="w-4 h-4 text-cyan-300 shrink-0" />
                      <span>How to Play Video</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleLaunchGame(game.id, chosenLevel)}
                      className={`w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r ${game.ctaGradient} text-white text-sm font-extrabold shadow-lg hover:brightness-110 active:scale-[0.99] transition-all cursor-pointer whitespace-nowrap`}
                    >
                      <Play className="w-4 h-4 fill-white shrink-0" />
                      <span>
                        {PLAY_LABEL[language]} · {LEVEL_WORD[language]} {chosenLevel}
                      </span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* LEADERBOARD TAB */}
        {activeTab === 'leaderboard' && (
          <section className="rounded-2xl bg-[#0A132F]/95 border border-cyan-400/30 p-5 sm:p-6 shadow-[0_20px_55px_rgba(2,6,23,0.7)] space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
              <div>
                <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-amber-300" />
                  <span>Global CyberShield Arcade Rankings</span>
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  {user?.uid && !user.uid.startsWith('local-')
                    ? 'Synced automatically whenever you complete a level.'
                    : 'Sign in with Google or email to publish your score to the global cloud leaderboard.'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  cyber3dAudio.click();
                  void fetchLeaderboard();
                }}
                disabled={lbLoading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0d193d] hover:bg-[#162759] border border-cyan-400/30 text-xs font-bold text-cyan-200 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${lbLoading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>

            {lbError && (
              <div className="rounded-xl bg-amber-500/10 border border-amber-400/35 px-4 py-2.5 text-xs text-amber-200">
                {lbError}
              </div>
            )}

            {mergedLeaderboard.length === 0 ? (
              <div className="py-12 text-center space-y-2">
                <Trophy className="w-10 h-10 text-slate-600 mx-auto" />
                <p className="text-sm font-bold text-slate-300">
                  No completed missions recorded yet.
                </p>
                <p className="text-xs text-slate-500">
                  Clear any 3D game level to claim your spot on the CyberShield leaderboard.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-slate-400">
                      <th className="py-3 px-3">Rank</th>
                      <th className="py-3 px-3">Player</th>
                      <th className="py-3 px-3 text-right">Total XP</th>
                      <th className="py-3 px-3 text-right">Cleared</th>
                      <th className="py-3 px-3 text-right">Max Lv</th>
                      <th className="py-3 px-3 text-right">Best Streak</th>
                      <th className="py-3 px-3 text-right">Badges</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/5 text-sm font-mono tabular-nums">
                    {mergedLeaderboard.map((entry, idx) => {
                      const rank = idx + 1;
                      const isSelf = entry.uid === (user?.uid || 'guest');
                      return (
                        <tr
                          key={entry.uid}
                          className={
                            isSelf
                              ? 'bg-cyan-500/12 text-white'
                              : 'hover:bg-white/[0.03] text-slate-200'
                          }
                        >
                          <td className="py-3 px-3 font-extrabold">
                            <span className="inline-flex items-center gap-1.5">
                              {rank <= 3 ? (
                                <Medal
                                  className={`w-4 h-4 ${
                                    rank === 1
                                      ? 'text-yellow-300'
                                      : rank === 2
                                      ? 'text-slate-300'
                                      : 'text-amber-500'
                                  }`}
                                />
                              ) : (
                                <span className="w-4 text-center text-slate-500">#{rank}</span>
                              )}
                              {rank <= 3 && <span>#{rank}</span>}
                            </span>
                          </td>
                          <td className="py-3 px-3 font-sans font-bold">
                            <span>{entry.displayName}</span>
                            {isSelf && (
                              <span className="ml-2 text-[11px] font-mono text-cyan-300">
                                (You)
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-3 text-right font-extrabold text-cyan-300">
                            {entry.totalScore.toLocaleString()}
                          </td>
                          <td className="py-3 px-3 text-right">{entry.levelsCompleted}</td>
                          <td className="py-3 px-3 text-right">Lv {entry.highestLevel}</td>
                          <td className="py-3 px-3 text-right text-orange-300">
                            {entry.bestStreak}
                          </td>
                          <td className="py-3 px-3 text-right text-amber-300">
                            {entry.badges.length}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        )}

        {/* ACHIEVEMENTS TAB */}
        {activeTab === 'achievements' && (
          <section className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {ACHIEVEMENT_BADGES.map((badge) => {
                const earned = saveState.badges.includes(badge.id);
                return (
                  <div
                    key={badge.id}
                    className={`rounded-2xl p-4 border flex items-start gap-3.5 transition-all ${
                      earned
                        ? 'bg-[#0b183d]/95 border-amber-400/45 shadow-[0_12px_35px_rgba(251,191,36,0.08)]'
                        : 'bg-[#070d23]/80 border-white/10 opacity-65'
                    }`}
                  >
                    <div
                      className={`w-11 h-11 rounded-xl border flex items-center justify-center shrink-0 ${
                        earned
                          ? TIER_STYLES[badge.tier]
                          : 'bg-[#050919] border-white/10 text-slate-600'
                      }`}
                    >
                      {renderBadgeIcon(badge.iconKey, earned)}
                    </div>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-extrabold text-white truncate">
                          {badge.title[language]}
                        </h3>
                        <span
                          className={`text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded border shrink-0 ${
                            earned
                              ? TIER_STYLES[badge.tier]
                              : 'text-slate-500 border-white/10 bg-black/20'
                          }`}
                        >
                          {earned ? `${badge.tier} · Earned` : badge.tier}
                        </span>
                      </div>
                      <p className="text-xs text-slate-300 leading-relaxed">
                        {badge.description[language]}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* How to Play Video Modal */}
      {videoGameId && (
        <HowToPlayVideoModal
          gameId={videoGameId}
          onClose={() => setVideoGameId(null)}
          onPlayNow={(gId) => {
            const highestUnlocked = saveState.games[gId]?.highestUnlockedLevel ?? 1;
            const chosen =
              selectedLevels[gId] && (selectedLevels[gId] as number) <= highestUnlocked
                ? (selectedLevels[gId] as number)
                : highestUnlocked;
            setVideoGameId(null);
            handleLaunchGame(gId, chosen);
          }}
        />
      )}
    </div>
  );
};
