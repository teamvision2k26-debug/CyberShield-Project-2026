import React, { useState, useCallback, useEffect } from 'react';
import {
  ArrowLeft,
  Coins,
  Gamepad2,
  Lock,
  Play,
  Sparkles,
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
import { VirusInvasionGame } from '../components/games/VirusInvasionGame';
import { CyberDetectiveGame } from '../components/games/CyberDetectiveGame';
import { LinkHunterGame } from '../components/games/LinkHunterGame';
import { PhishingTrapGame } from '../components/games/PhishingTrapGame';
import { useApp } from '../context/AppContext';

const STORAGE_KEY = 'cybershield_arcade_profile';

interface ArcadeProfile {
  coins: number;
  unlockedAchievements: string[];
  muted: boolean;
}

const DEFAULT_PROFILE: ArcadeProfile = {
  coins: 0,
  unlockedAchievements: [],
  muted: false,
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
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

const GENRE_OPTIONS: Array<'ALL' | GameGenre> = [
  'ALL',
  'Action',
  'Puzzle',
  'Arcade',
  'Simulation',
];

const GENRE_LABELS: Record<
  GameGenre,
  { en: string; kn: string; hi: string; icon: string }
> = {
  Action: { en: 'Action', kn: 'ಆ್ಯಕ್ಷನ್', hi: 'एक्शन', icon: '👾' },
  Puzzle: { en: 'Investigation', kn: 'ತನಿಖೆ', hi: 'जांच', icon: '🕵️' },
  Arcade: { en: 'URL Analysis', kn: 'URL ವಿಶ್ಲೇಷಣೆ', hi: 'यूआरएल', icon: '🎯' },
  Simulation: { en: 'Inbox Safety', kn: 'ಇನ್‌ಬಾಕ್ಸ್', hi: 'इनबॉक्स', icon: '📥' },
};

const NEON_CARD_STYLES: Record<
  CyberGameId,
  { border: string; glow: string; badge: string }
> = {
  'virus-invasion': {
    border: 'border-rose-400/35 hover:border-rose-300/75',
    glow: 'hover:shadow-[0_16px_42px_rgba(244,63,94,0.28)]',
    badge: 'text-rose-300',
  },
  'cyber-detective': {
    border: 'border-violet-400/35 hover:border-violet-300/75',
    glow: 'hover:shadow-[0_16px_42px_rgba(139,92,246,0.28)]',
    badge: 'text-violet-300',
  },
  'link-hunter': {
    border: 'border-cyan-400/35 hover:border-cyan-300/75',
    glow: 'hover:shadow-[0_16px_42px_rgba(34,211,238,0.28)]',
    badge: 'text-cyan-300',
  },
  'phishing-trap': {
    border: 'border-emerald-400/35 hover:border-emerald-300/75',
    glow: 'hover:shadow-[0_16px_42px_rgba(16,185,129,0.28)]',
    badge: 'text-emerald-300',
  },
};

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
    <div className="cyber-dark relative min-h-screen overflow-hidden bg-[#07031A] text-slate-100 py-8 sm:py-10 px-4 sm:px-6 lg:px-8 animate-fadeIn">
      {/* Background Neon Grid */}
      <div className="pointer-events-none absolute inset-0 arcade-neon-grid opacity-85" />
      <div className="pointer-events-none absolute -top-32 left-10 w-[34rem] h-[34rem] rounded-full bg-fuchsia-600/22 blur-[140px]" />
      <div className="pointer-events-none absolute top-28 right-[-6rem] w-[34rem] h-[34rem] rounded-full bg-cyan-500/20 blur-[140px]" />

      {/* Achievement Unlock Notification Banner */}
      {unlockedDef && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-2xl bg-gradient-to-r from-fuchsia-600 via-pink-500 to-amber-500 text-white shadow-[0_14px_40px_rgba(236,72,153,0.45)] border border-white/30 animate-bounce">
          <span className="text-2xl">{unlockedDef.icon}</span>
          <div>
            <div className="text-[11px] font-bold uppercase tracking-wider opacity-90">
              {ARCADE_UI.achievements[language]}!
            </div>
            <div className="text-sm font-extrabold">{unlockedDef.title[language]}</div>
          </div>
        </div>
      )}

      <div className="relative z-10 max-w-6xl mx-auto space-y-7">
        {/* STREAMLINED ARCADE HEADER & HUD */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#19093D]/90 via-[#280D52]/85 to-[#0D1B44]/90 backdrop-blur-xl border border-fuchsia-400/25 p-5 sm:p-7 shadow-[0_24px_70px_rgba(0,0,0,0.65)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-4 flex-1">
              <div className="flex items-start sm:items-center gap-4">
                <div className="p-2.5 rounded-2xl bg-white/10 border border-fuchsia-300/30 shrink-0 shadow-[0_0_24px_rgba(217,70,239,0.28)]">
                  <CyberGamesIcon className="w-11 h-11" />
                </div>
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.16em] text-lime-300">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>
                      {activeMeta ? activeMeta.genreLabel[language] : ARCADE_UI.allGenres[language]}
                    </span>
                  </div>
                  <h1 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
                    {activeMeta ? activeMeta.title[language] : ARCADE_UI.arcadeTitle[language]}
                  </h1>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 pt-1">
                {/* Coins Counter */}
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-amber-400/15 border border-amber-300/45 text-xs sm:text-sm font-extrabold text-amber-200 shadow-[0_0_20px_rgba(251,191,36,0.16)]">
                  <Coins className="w-4 h-4 text-amber-300" />
                  <span>
                    {ARCADE_UI.coins[language]}: {profile.coins}
                  </span>
                </div>

                {/* Trophies Button */}
                <button
                  type="button"
                  onClick={() => {
                    arcadeSfx.click();
                    setShowTrophies((prev) => !prev);
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-fuchsia-500/20 hover:bg-fuchsia-500/30 border border-fuchsia-400/40 text-xs sm:text-sm font-extrabold text-white transition-all cursor-pointer"
                >
                  <Trophy className="w-4 h-4 text-yellow-300" />
                  <span>
                    {ARCADE_UI.achievements[language]}: {profile.unlockedAchievements.length}/
                    {GAME_ACHIEVEMENTS.length}
                  </span>
                </button>

                {/* SFX Mute Toggle */}
                <button
                  type="button"
                  onClick={handleToggleMute}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-xs sm:text-sm font-bold text-white transition-all cursor-pointer"
                  aria-label={
                    profile.muted ? ARCADE_UI.soundOff[language] : ARCADE_UI.soundOn[language]
                  }
                >
                  {profile.muted ? (
                    <VolumeX className="w-4 h-4 text-rose-300" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-lime-300" />
                  )}
                  <span>
                    {profile.muted ? ARCADE_UI.soundOff[language] : ARCADE_UI.soundOn[language]}
                  </span>
                </button>
              </div>
            </div>
          </div>

          {/* Collapsible Trophy Cabinet */}
          {showTrophies && (
            <div className="mt-5 pt-5 border-t border-white/15 grid grid-cols-2 sm:grid-cols-4 gap-2.5 animate-fadeIn">
              {GAME_ACHIEVEMENTS.map((ach) => {
                const unlocked = profile.unlockedAchievements.includes(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`flex items-center gap-2.5 px-3 py-2.5 rounded-2xl border text-xs font-bold transition-all ${
                      unlocked
                        ? 'bg-gradient-to-r from-amber-400/25 to-pink-500/25 border-amber-300/60 text-white shadow-sm'
                        : 'bg-white/5 border-white/10 text-purple-200/60'
                    }`}
                  >
                    <span className={`text-xl ${unlocked ? '' : 'grayscale opacity-50'}`}>
                      {ach.icon}
                    </span>
                    <span className="truncate flex-1">{ach.title[language]}</span>
                    {!unlocked && <Lock className="w-3.5 h-3.5 shrink-0 opacity-60" />}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* GAME LOBBY vs ACTIVE GAMEPLAY */}
        {activeGameId === null ? (
          <div className="space-y-6">
            {/* Genre Filter Bar */}
            <div className="flex flex-wrap items-center gap-2 p-2.5 rounded-2xl bg-[#11082B]/85 backdrop-blur-xl border border-fuchsia-400/20 shadow-lg">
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
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-gradient-to-r from-fuchsia-500 via-pink-500 to-cyan-500 text-white shadow-[0_6px_22px_rgba(236,72,153,0.38)]'
                        : 'text-slate-300 hover:bg-white/10 hover:text-cyan-200'
                    }`}
                  >
                    {genre === 'ALL' ? (
                      <>
                        <span>🕹️</span>
                        <span>{ARCADE_UI.allGenres[language]}</span>
                      </>
                    ) : (
                      <>
                        <span>{GENRE_LABELS[genre].icon}</span>
                        <span>{GENRE_LABELS[genre][language]}</span>
                      </>
                    )}
                  </button>
                );
              })}
            </div>

            {/* 4 Playful Neon Arcade Game Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {visibleGames.map((game) => {
                const neon = NEON_CARD_STYLES[game.id];
                return (
                  <div
                    key={game.id}
                    className={`group rounded-3xl bg-[#11092B]/88 backdrop-blur-xl border ${neon.border} ${neon.glow} p-5 flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-1.5`}
                  >
                    <div className="space-y-3.5">
                      <div className="flex items-start justify-between gap-2">
                        <div className="p-3 rounded-2xl bg-[#1C1142] border border-white/15 shadow-inner group-hover:scale-105 transition-transform text-2xl flex items-center justify-center">
                          {game.id === 'virus-invasion' ? '👾' : game.id === 'cyber-detective' ? '🕵️' : game.id === 'link-hunter' ? '🎯' : '📥'}
                        </div>
                        <span className={`text-xs font-extrabold uppercase tracking-wider ${neon.badge}`}>
                          {game.genreLabel[language]}
                        </span>
                      </div>

                      <div className="space-y-1.5">
                        <h2 className="text-lg font-extrabold text-white leading-snug">
                          {game.title[language]}
                        </h2>
                        <p className="text-xs text-slate-300 leading-relaxed">
                          {game.tagline[language]}
                        </p>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex items-center gap-1.5 text-[11px] font-semibold text-cyan-200">
                        <Gamepad2 className="w-3.5 h-3.5 text-fuchsia-300 shrink-0" />
                        <span className="truncate">{game.controlsHint[language]}</span>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleOpenGame(game.id)}
                        className={`w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-gradient-to-r ${game.btnGradient} text-white text-sm font-extrabold shadow-lg hover:brightness-110 active:scale-[0.98] transition-all cursor-pointer`}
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
          /* ACTIVE IMMERSIVE ARCADE CABINET STAGE */
          <div className="space-y-5 animate-fadeIn">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleBackToGames}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#130A32] hover:bg-[#1D1048] text-white border border-fuchsia-400/35 text-xs sm:text-sm font-extrabold shadow-md transition-all cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-cyan-300" />
                <span>{ARCADE_UI.backToGames[language]}</span>
              </button>

              {activeMeta && (
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-2xl bg-[#130A32] border border-cyan-400/30 text-xs font-bold text-cyan-200">
                  <Gamepad2 className="w-4 h-4 text-fuchsia-300" />
                  <span>{activeMeta.controlsHint[language]}</span>
                </div>
              )}
            </div>

            <div className="rounded-3xl p-2 sm:p-4 bg-gradient-to-b from-fuchsia-500/15 via-violet-500/10 to-cyan-500/15 border border-fuchsia-400/30 shadow-[0_0_60px_rgba(217,70,239,0.2)]">
              <div className="rounded-2xl overflow-hidden bg-white text-[#172554]">
                {activeGameId === 'virus-invasion' && (
                  <VirusInvasionGame language={language} onAwardCoins={handleAwardCoins} />
                )}
                {activeGameId === 'cyber-detective' && (
                  <CyberDetectiveGame language={language} onAwardCoins={handleAwardCoins} />
                )}
                {activeGameId === 'link-hunter' && (
                  <LinkHunterGame language={language} onAwardCoins={handleAwardCoins} />
                )}
                {activeGameId === 'phishing-trap' && (
                  <PhishingTrapGame language={language} onAwardCoins={handleAwardCoins} />
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
