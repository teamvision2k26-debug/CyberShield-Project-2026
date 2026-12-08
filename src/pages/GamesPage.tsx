import React, { useState, useCallback, useEffect } from 'react';
import {
  ArrowLeft,
  BellRing,
  Coins,
  Crosshair,
  Eye,
  Gamepad2,
  Lock,
  Play,
  QrCode,
  Shield,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { CyberGamesIcon } from '../components/FeatureIcons';
import {
  ARCADE_UI,
  CYBER_GAMES_META,
  GAME_ACHIEVEMENTS,
  type CyberGameId,
  type GameGenre,
} from '../data/cyberGamesData';
import { arcadeSfx } from '../components/games/arcadeAudio';
import { MaskOffGame } from '../components/games/MaskOffGame';
import { LinkPopGame } from '../components/games/LinkPopGame';
import { MoneyShieldGame } from '../components/games/MoneyShieldGame';
import { NotificationNinjaGame } from '../components/games/NotificationNinjaGame';
import { QrGuardianGame } from '../components/games/QrGuardianGame';
import { DIFFICULTY_LABELS, type DifficultyLevel } from '../components/games/threeShared';
import { useApp } from '../context/AppContext';

const STORAGE_KEY = 'cybershield_arcade_profile';

interface GameProgressEntry {
  bestScore: number;
  clearedDifficulties: DifficultyLevel[];
}

interface ArcadeProfile {
  coins: number;
  unlockedAchievements: string[];
  muted: boolean;
  progress: Partial<Record<CyberGameId, GameProgressEntry>>;
}

const DEFAULT_PROFILE: ArcadeProfile = {
  coins: 0,
  unlockedAchievements: [],
  muted: false,
  progress: {},
};

function loadProfile(): ArcadeProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw) as Partial<ArcadeProfile>;
    return {
      coins: typeof parsed.coins === 'number' && Number.isFinite(parsed.coins) ? parsed.coins : 0,
      unlockedAchievements: Array.isArray(parsed.unlockedAchievements)
        ? parsed.unlockedAchievements.filter((id): id is string => typeof id === 'string')
        : [],
      muted: Boolean(parsed.muted),
      progress: parsed.progress && typeof parsed.progress === 'object' ? parsed.progress : {},
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

const GENRE_OPTIONS: Array<'ALL' | GameGenre> = [
  'ALL',
  'Identity Lab',
  'Link Blaster',
  'Vault Runner',
  'Dojo Slicer',
  'QR Plaza',
];

const CARD_ACCENTS: Record<
  CyberGameId,
  { border: string; glow: string; badgeText: string; iconBg: string }
> = {
  'mask-off': {
    border: 'border-cyan-400/35 hover:border-cyan-300/75',
    glow: 'hover:shadow-[0_18px_45px_rgba(34,211,238,0.22)]',
    badgeText: 'text-cyan-300',
    iconBg: 'bg-cyan-500/15 border-cyan-400/35 text-cyan-300',
  },
  'link-pop': {
    border: 'border-violet-400/35 hover:border-violet-300/75',
    glow: 'hover:shadow-[0_18px_45px_rgba(139,92,246,0.24)]',
    badgeText: 'text-violet-300',
    iconBg: 'bg-violet-500/15 border-violet-400/35 text-violet-300',
  },
  'money-shield': {
    border: 'border-amber-400/35 hover:border-amber-300/75',
    glow: 'hover:shadow-[0_18px_45px_rgba(251,191,36,0.20)]',
    badgeText: 'text-amber-300',
    iconBg: 'bg-amber-500/15 border-amber-400/35 text-amber-300',
  },
  'notification-ninja': {
    border: 'border-fuchsia-400/35 hover:border-fuchsia-300/75',
    glow: 'hover:shadow-[0_18px_45px_rgba(217,70,239,0.22)]',
    badgeText: 'text-fuchsia-300',
    iconBg: 'bg-fuchsia-500/15 border-fuchsia-400/35 text-fuchsia-300',
  },
  'qr-guardian': {
    border: 'border-teal-400/35 hover:border-teal-300/75',
    glow: 'hover:shadow-[0_18px_45px_rgba(45,212,191,0.22)]',
    badgeText: 'text-teal-300',
    iconBg: 'bg-teal-500/15 border-teal-400/35 text-teal-300',
  },
};

function renderGameIcon(gameId: CyberGameId) {
  switch (gameId) {
    case 'mask-off':
      return <Eye className="w-6 h-6" />;
    case 'link-pop':
      return <Crosshair className="w-6 h-6" />;
    case 'money-shield':
      return <Shield className="w-6 h-6" />;
    case 'notification-ninja':
      return <BellRing className="w-6 h-6" />;
    case 'qr-guardian':
      return <QrCode className="w-6 h-6" />;
  }
}

export const GamesPage: React.FC = () => {
  const { language } = useApp();

  const [profile, setProfile] = useState<ArcadeProfile>(loadProfile);
  const [activeGameId, setActiveGameId] = useState<CyberGameId | null>(null);
  const [selectedGenre, setSelectedGenre] = useState<'ALL' | GameGenre>('ALL');
  const [showTrophies, setShowTrophies] = useState(false);
  const [unlockedToast, setUnlockedToast] = useState<string | null>(null);

  useEffect(() => {
    arcadeSfx.muted = profile.muted;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage quota errors
    }
  }, [profile]);

  useEffect(() => {
    if (!unlockedToast) return;
    const timer = window.setTimeout(() => setUnlockedToast(null), 3500);
    return () => window.clearTimeout(timer);
  }, [unlockedToast]);

  const handleToggleMute = () => {
    setProfile((prev) => {
      const nextMuted = !prev.muted;
      arcadeSfx.muted = nextMuted;
      if (!nextMuted) arcadeSfx.click();
      return { ...prev, muted: nextMuted };
    });
  };

  const handleAwardCoins = useCallback((coins: number, achievementId?: string) => {
    setProfile((prev) => {
      const nextCoins = Math.max(0, prev.coins + coins);
      const alreadyHas =
        !achievementId || prev.unlockedAchievements.includes(achievementId);
      const nextAchievements = alreadyHas
        ? prev.unlockedAchievements
        : [...prev.unlockedAchievements, achievementId!];

      if (achievementId && !alreadyHas) {
        setUnlockedToast(achievementId);
      }

      return {
        ...prev,
        coins: nextCoins,
        unlockedAchievements: nextAchievements,
      };
    });
  }, []);

  const handleStageProgress = useCallback(
    (gameId: CyberGameId, difficulty: DifficultyLevel, scoreNum: number) => {
      setProfile((prev) => {
        const cur = prev.progress[gameId] ?? { bestScore: 0, clearedDifficulties: [] };
        const existing = Array.isArray(cur.clearedDifficulties) ? cur.clearedDifficulties : [];
        const updated = existing.includes(difficulty) ? existing : [...existing, difficulty];
        return {
          ...prev,
          progress: {
            ...prev.progress,
            [gameId]: {
              bestScore: Math.max(cur.bestScore ?? 0, scoreNum),
              clearedDifficulties: updated,
            },
          },
        };
      });
    },
    []
  );

  const handleOpenGame = (gameId: CyberGameId) => {
    arcadeSfx.click();
    setActiveGameId(gameId);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToGames = () => {
    arcadeSfx.click();
    setActiveGameId(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const activeMeta = CYBER_GAMES_META.find((g) => g.id === activeGameId) ?? null;

  const visibleGames =
    selectedGenre === 'ALL'
      ? CYBER_GAMES_META
      : CYBER_GAMES_META.filter((g) => g.genre === selectedGenre);

  const unlockedDef = unlockedToast
    ? GAME_ACHIEVEMENTS.find((a) => a.id === unlockedToast)
    : null;

  return (
    <div className="cyber-dark relative min-h-screen overflow-hidden bg-[#040919] text-slate-100 py-7 sm:py-9 px-4 sm:px-6 lg:px-8 animate-fadeIn">
      {/* Subtle Cyber Grid Backdrop */}
      <div className="pointer-events-none absolute inset-0 arcade-neon-grid opacity-55" />

      {/* Achievement Unlock Notification Banner */}
      {unlockedDef && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 text-white shadow-2xl border border-white/25">
          <span className="text-2xl">{unlockedDef.icon}</span>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider opacity-90">
              {ARCADE_UI.achievements[language]} Unlocked
            </div>
            <div className="text-sm font-extrabold">{unlockedDef.title[language]}</div>
          </div>
        </div>
      )}

      <div className="relative z-10 max-w-7xl mx-auto space-y-6">
        {/* Streamlined 3D Game Zone Header & Player Profile */}
        <section className="rounded-2xl bg-[#081229] border border-cyan-400/25 p-5 sm:p-6 shadow-2xl">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
            <div className="flex items-start sm:items-center gap-4">
              <div className="p-2.5 rounded-2xl bg-violet-500/15 border border-violet-400/35 shrink-0">
                <CyberGamesIcon className="w-10 h-10" />
              </div>
              <div className="space-y-1">
                <div className="text-xs font-extrabold uppercase tracking-wider text-cyan-300">
                  {activeMeta ? activeMeta.genreLabel[language] : ARCADE_UI.allGenres[language]}
                </div>
                <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
                  {activeMeta ? activeMeta.title[language] : ARCADE_UI.arcadeTitle[language]}
                </h1>
                {!activeMeta && (
                  <p className="text-xs text-slate-300 max-w-2xl">
                    {ARCADE_UI.arcadeSubtitle[language]}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-400/15 border border-amber-300/40 text-xs font-extrabold text-amber-200">
                <Coins className="w-4 h-4 text-amber-300" />
                <span>
                  {ARCADE_UI.coins[language]}: {profile.coins}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  arcadeSfx.click();
                  setShowTrophies((prev) => !prev);
                }}
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-violet-500/20 hover:bg-violet-500/30 border border-violet-400/40 text-xs font-extrabold text-white transition-all cursor-pointer"
              >
                <Trophy className="w-4 h-4 text-yellow-300" />
                <span>
                  {ARCADE_UI.achievements[language]}: {profile.unlockedAchievements.length}/
                  {GAME_ACHIEVEMENTS.length}
                </span>
              </button>

              <button
                type="button"
                onClick={handleToggleMute}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-xs font-bold text-white transition-all cursor-pointer"
              >
                {profile.muted ? (
                  <VolumeX className="w-4 h-4 text-rose-300" />
                ) : (
                  <Volume2 className="w-4 h-4 text-emerald-300" />
                )}
                <span>
                  {profile.muted ? ARCADE_UI.soundOff[language] : ARCADE_UI.soundOn[language]}
                </span>
              </button>
            </div>
          </div>

          {showTrophies && (
            <div className="mt-5 pt-4 border-t border-white/10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
              {GAME_ACHIEVEMENTS.map((ach) => {
                const unlocked = profile.unlockedAchievements.includes(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`flex items-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-bold ${
                      unlocked
                        ? 'bg-amber-400/15 border-amber-300/50 text-white'
                        : 'bg-white/5 border-white/10 text-slate-400'
                    }`}
                  >
                    <span className={`text-base ${unlocked ? '' : 'grayscale opacity-50'}`}>
                      {ach.icon}
                    </span>
                    <span className="truncate flex-1">{ach.title[language]}</span>
                    {!unlocked && <Lock className="w-3 h-3 shrink-0 opacity-60" />}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Lobby Grid OR Active 3D Game Stage */}
        {activeGameId === null ? (
          <div className="space-y-5">
            {/* Genre Filter Bar */}
            <div className="flex flex-wrap items-center gap-2 p-2 rounded-2xl bg-[#081229] border border-cyan-400/20">
              {GENRE_OPTIONS.map((genre) => {
                const isSelected = selectedGenre === genre;
                return (
                  <button
                    key={genre}
                    type="button"
                    onClick={() => {
                      arcadeSfx.click();
                      setSelectedGenre(genre);
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 text-white shadow-md'
                        : 'text-slate-300 hover:bg-white/10 hover:text-cyan-200'
                    }`}
                  >
                    {genre === 'ALL' ? ARCADE_UI.allGenres[language] : genre}
                  </button>
                );
              })}
            </div>

            {/* 5 Interactive 3D Anti-Scam Game Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {visibleGames.map((game) => {
                const accent = CARD_ACCENTS[game.id];
                const prog = profile.progress[game.id];
                const cleared = Array.isArray(prog?.clearedDifficulties)
                  ? prog.clearedDifficulties
                  : [];
                return (
                  <div
                    key={game.id}
                    className={`group rounded-2xl bg-[#081229] border ${accent.border} ${accent.glow} p-5 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-1`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className={`p-3 rounded-xl border ${accent.iconBg}`}>
                          {renderGameIcon(game.id)}
                        </div>
                        <span
                          className={`text-[11px] font-extrabold uppercase tracking-wider text-right ${accent.badgeText}`}
                        >
                          {game.genreLabel[language]}
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <h2 className="text-lg font-black text-white leading-snug">
                          {game.title[language]}
                        </h2>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {game.tagline[language]}
                        </p>
                      </div>

                      <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                        <div className="flex items-center gap-1">
                          {(['low', 'medium', 'high'] as DifficultyLevel[]).map((lvl) => {
                            const done = cleared.includes(lvl);
                            return (
                              <span
                                key={lvl}
                                className={`px-2 py-0.5 rounded-md border font-bold ${
                                  done
                                    ? DIFFICULTY_LABELS[lvl].badge
                                    : 'bg-white/5 border-white/10 text-slate-400'
                                }`}
                              >
                                {DIFFICULTY_LABELS[lvl].en}
                              </span>
                            );
                          })}
                        </div>
                        <span className="font-mono font-bold text-amber-300">
                          Best: {prog?.bestScore ?? 0} pts
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2.5">
                      <div className="flex items-center gap-1.5 text-[11px] font-medium text-slate-300">
                        <Gamepad2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                        <span className="truncate">{game.controlsHint[language]}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleOpenGame(game.id)}
                        className={`w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r ${game.btnGradient} text-white text-sm font-extrabold shadow-lg hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer`}
                      >
                        <Play className="w-4 h-4 fill-white" />
                        <span>{ARCADE_UI.playNow[language]}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* Active 3D Viewport Stage */
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleBackToGames}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#081229] hover:bg-[#0e1e42] text-white border border-cyan-400/35 text-xs sm:text-sm font-extrabold transition-all cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-cyan-300" />
                <span>{ARCADE_UI.backToGames[language]}</span>
              </button>

              {activeMeta && (
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#081229] border border-cyan-400/25 text-xs font-bold text-cyan-200">
                  <Gamepad2 className="w-4 h-4 text-cyan-400" />
                  <span>{activeMeta.controlsHint[language]}</span>
                </div>
              )}
            </div>

            <div className="rounded-2xl overflow-hidden border border-cyan-400/35 shadow-[0_24px_70px_rgba(0,0,0,0.7)] bg-[#040919]">
              {activeGameId === 'mask-off' && (
                <MaskOffGame
                  language={language}
                  onAwardCoins={handleAwardCoins}
                  onStageProgress={(diff, sc) => handleStageProgress('mask-off', diff, sc)}
                />
              )}
              {activeGameId === 'link-pop' && (
                <LinkPopGame
                  language={language}
                  onAwardCoins={handleAwardCoins}
                  onStageProgress={(diff, sc) => handleStageProgress('link-pop', diff, sc)}
                />
              )}
              {activeGameId === 'money-shield' && (
                <MoneyShieldGame
                  language={language}
                  onAwardCoins={handleAwardCoins}
                  onStageProgress={(diff, sc) => handleStageProgress('money-shield', diff, sc)}
                />
              )}
              {activeGameId === 'notification-ninja' && (
                <NotificationNinjaGame
                  language={language}
                  onAwardCoins={handleAwardCoins}
                  onStageProgress={(diff, sc) => handleStageProgress('notification-ninja', diff, sc)}
                />
              )}
              {activeGameId === 'qr-guardian' && (
                <QrGuardianGame
                  language={language}
                  onAwardCoins={handleAwardCoins}
                  onStageProgress={(diff, sc) => handleStageProgress('qr-guardian', diff, sc)}
                />
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
