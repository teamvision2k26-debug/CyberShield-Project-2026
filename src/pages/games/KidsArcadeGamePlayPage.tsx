import React, { useState, useEffect, useCallback } from 'react';
import { useApp } from '../../context/AppContext';
import { arcadeSfx } from '../../components/games/arcadeAudio';
import { HowToPlayModal } from '../../components/games/HowToPlayModal';
import {
  KIDS_ARCADE_GAMES_CATALOG,
  loadArcadeProgress,
  recordArcadeLevelCompletion,
  toggleArcadeMuted,
  type KidsArcadeGameId,
  type KidsArcadeSaveState,
} from '../../data/kidsArcadeGamesData';

// Import 7 Arcade Games
import { VirusCatcherGame } from './arcade/VirusCatcherGame';
import { CyberMazeEscapeGame } from './arcade/CyberMazeEscapeGame';
import { PasswordVaultBuilderGame } from './arcade/PasswordVaultBuilderGame';
import { CyberTowerDefenseGame } from './arcade/CyberTowerDefenseGame';
import { SafeDangerCollectorGame } from './arcade/SafeDangerCollectorGame';
import { ShieldPowerChallengeGame } from './arcade/ShieldPowerChallengeGame';
import { CyberCityRescueGame } from './arcade/CyberCityRescueGame';

import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Coins,
  Gamepad2,
  HelpCircle,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface KidsArcadeGamePlayPageProps {
  gameId: KidsArcadeGameId;
}

export const KidsArcadeGamePlayPage: React.FC<KidsArcadeGamePlayPageProps> = ({ gameId }) => {
  const { language, setCurrentPage } = useApp();

  const gameMeta =
    KIDS_ARCADE_GAMES_CATALOG.find((g) => g.id === gameId) || KIDS_ARCADE_GAMES_CATALOG[0];

  const [saveState, setSaveState] = useState<KidsArcadeSaveState>(() => loadArcadeProgress());
  const gameProgress = saveState.games[gameId];
  const unlockedMax = gameProgress?.highestUnlockedLevel || 1;

  const [selectedLevel, setSelectedLevel] = useState<1 | 2 | 3>(
    Math.min(unlockedMax, 1) as 1 | 2 | 3
  );
  const [isPaused, setIsPaused] = useState(false);
  const [howToPlayOpen, setHowToPlayOpen] = useState(false);
  const [gameKey, setGameKey] = useState(1);

  // Victory / Game Over states
  const [gamePhase, setGamePhase] = useState<'playing' | 'victory' | 'gameover'>('playing');
  const [finalScore, setFinalScore] = useState(0);
  const [starsEarned, setStarsEarned] = useState(3);
  const [coinsEarned, setCoinsEarned] = useState(0);

  const currentLevelSpec = gameMeta.levels.find((l) => l.level === selectedLevel) || gameMeta.levels[0];

  // Sound sync
  useEffect(() => {
    arcadeSfx.muted = saveState.muted;
  }, [saveState.muted]);

  const handleToggleSound = () => {
    const updated = toggleArcadeMuted();
    setSaveState(updated);
    if (!updated.muted) arcadeSfx.click();
  };

  const handleRestart = () => {
    arcadeSfx.click();
    setIsPaused(false);
    setGamePhase('playing');
    setGameKey((k) => k + 1);
  };

  const handleSelectLevel = (lvl: 1 | 2 | 3) => {
    if (lvl > unlockedMax) {
      arcadeSfx.error();
      return;
    }
    arcadeSfx.click();
    setSelectedLevel(lvl);
    setIsPaused(false);
    setGamePhase('playing');
    setGameKey((k) => k + 1);
  };

  const handleLevelComplete = useCallback(
    (score: number, stars: number) => {
      setFinalScore(score);
      setStarsEarned(stars);
      const coins = stars * 35;
      setCoinsEarned(coins);
      setGamePhase('victory');

      // Record in progress system
      const updated = recordArcadeLevelCompletion(gameId, selectedLevel, score, stars);
      setSaveState(updated);
    },
    [gameId, selectedLevel]
  );

  const handleGameOver = useCallback((score: number) => {
    setFinalScore(score);
    setGamePhase('gameover');
  }, []);

  const handleNextLevel = () => {
    if (selectedLevel < 3) {
      handleSelectLevel((selectedLevel + 1) as 1 | 2 | 3);
    } else {
      setCurrentPage('games');
    }
  };

  // Render the selected arcade game
  const renderGameEngine = () => {
    const commonProps = {
      level: selectedLevel,
      isPaused: isPaused || gamePhase !== 'playing',
      onScoreUpdate: () => {},
      onLivesUpdate: () => {},
      onLevelComplete: handleLevelComplete,
      onGameOver: handleGameOver,
    };

    const componentKey = `${selectedLevel}-${gameKey}`;

    switch (gameId) {
      case 'game-virus-catcher':
        return <VirusCatcherGame key={componentKey} {...commonProps} />;
      case 'game-cyber-maze':
        return <CyberMazeEscapeGame key={componentKey} {...commonProps} />;
      case 'game-password-vault':
        return <PasswordVaultBuilderGame key={componentKey} {...commonProps} />;
      case 'game-cyber-tower-defense':
        return <CyberTowerDefenseGame key={componentKey} {...commonProps} />;
      case 'game-safe-danger-collector':
        return <SafeDangerCollectorGame key={componentKey} {...commonProps} />;
      case 'game-shield-power':
        return <ShieldPowerChallengeGame key={componentKey} {...commonProps} />;
      case 'game-cyber-city-rescue':
        return <CyberCityRescueGame key={componentKey} {...commonProps} />;
      default:
        return <VirusCatcherGame key={componentKey} {...commonProps} />;
    }
  };

  return (
    <div className="cyber-dark relative min-h-screen bg-[#030718] text-slate-100 py-6 px-3 sm:px-6 lg:px-8">
      <div className="pointer-events-none absolute inset-0 cyber-grid-backdrop opacity-45" />

      <div className="relative z-10 max-w-5xl mx-auto space-y-4">
        {/* Top Navigation & Game Header */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#09122f]/95 border border-cyan-400/25 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xl">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                arcadeSfx.click();
                setCurrentPage('games');
              }}
              className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 hover:text-white cursor-pointer transition-colors"
              title="Back to Arcade Hub"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">
                  {gameMeta.categoryTag}
                </span>
                <span className="text-xs text-slate-400 font-mono font-bold">
                  High Score: {gameProgress?.bestScore || 0}
                </span>
              </div>
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                {gameMeta.title[language]}
              </h1>
            </div>
          </div>

          {/* Utility buttons */}
          <div className="flex items-center gap-2 self-end md:self-auto">
            <button
              type="button"
              onClick={() => setHowToPlayOpen(true)}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-xs font-bold text-cyan-200 cursor-pointer"
            >
              <HelpCircle className="w-4 h-4 text-cyan-400" />
              <span>How to Play</span>
            </button>

            <button
              type="button"
              onClick={() => setIsPaused((p) => !p)}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 cursor-pointer"
              title={isPaused ? 'Resume' : 'Pause'}
            >
              {isPaused ? <Play className="w-4 h-4" /> : <Pause className="w-4 h-4" />}
            </button>

            <button
              type="button"
              onClick={handleRestart}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 cursor-pointer"
              title="Restart Game"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleToggleSound}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-200 cursor-pointer"
              title={saveState.muted ? 'Unmute' : 'Mute'}
            >
              {saveState.muted ? (
                <VolumeX className="w-4 h-4 text-rose-300" />
              ) : (
                <Volume2 className="w-4 h-4 text-cyan-300" />
              )}
            </button>
          </div>
        </div>

        {/* Level Selector Tabs */}
        <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-[#081026] border border-cyan-400/20 overflow-x-auto">
          {([1, 2, 3] as const).map((lvl) => {
            const isUnlocked = lvl <= unlockedMax;
            const isSelected = selectedLevel === lvl;
            const stars = gameProgress?.levelStars[lvl] || 0;

            return (
              <button
                key={lvl}
                type="button"
                onClick={() => handleSelectLevel(lvl)}
                disabled={!isUnlocked}
                className={`flex-1 min-w-[140px] px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center justify-between gap-2 transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md shadow-cyan-500/20'
                    : isUnlocked
                    ? 'bg-white/5 text-slate-300 hover:text-white hover:bg-white/10'
                    : 'bg-black/20 text-slate-600 opacity-50 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  {!isUnlocked ? (
                    <Lock className="w-3.5 h-3.5 text-slate-500" />
                  ) : (
                    <Gamepad2 className="w-3.5 h-3.5" />
                  )}
                  <span>Level 0{lvl}</span>
                </div>
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3].map((starIdx) => (
                    <Star
                      key={starIdx}
                      className={`w-3 h-3 ${
                        starIdx <= stars ? 'text-amber-400 fill-amber-400' : 'text-slate-700'
                      }`}
                    />
                  ))}
                </div>
              </button>
            );
          })}
        </div>

        {/* Current Level Objective Banner */}
        <div className="p-3 rounded-xl bg-[#0b173b]/70 border border-cyan-400/20 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-cyan-300 font-mono">MISSION:</span>
            <span className="text-slate-200">{currentLevelSpec.objective}</span>
          </div>
          <div className="flex items-center gap-1.5 text-slate-400">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            <span className="italic line-clamp-1">{currentLevelSpec.cyberTip}</span>
          </div>
        </div>

        {/* Game Battlefield Wrapper */}
        <div className="relative flex justify-center">{renderGameEngine()}</div>

        {/* Paused Overlay */}
        {isPaused && (
          <div className="fixed inset-0 z-40 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="max-w-sm w-full rounded-3xl bg-[#09122f] border-2 border-cyan-400/40 p-6 text-center space-y-4 shadow-2xl">
              <h2 className="text-2xl font-black text-white">GAME PAUSED</h2>
              <p className="text-sm text-slate-300">Take a breath, Cyber Shield Operative!</p>
              <div className="flex flex-col gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPaused(false)}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 font-extrabold text-white cursor-pointer"
                >
                  Resume Playing
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="w-full py-2.5 rounded-xl bg-white/10 hover:bg-white/20 font-bold text-slate-200 cursor-pointer"
                >
                  Restart Level
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentPage('games')}
                  className="w-full py-2 rounded-xl text-slate-400 hover:text-white text-xs cursor-pointer"
                >
                  Exit to Arcade Hub
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Victory Screen Modal */}
        {gamePhase === 'victory' && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
            <div className="max-w-md w-full rounded-3xl bg-[#0A132F] border-2 border-emerald-400/40 p-6 sm:p-8 text-center space-y-5 shadow-[0_20px_70px_rgba(16,185,129,0.35)]">
              <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 animate-bounce">
                <Award className="w-10 h-10" />
              </div>

              <div className="space-y-1">
                <div className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                  Mission Accomplished!
                </div>
                <h2 className="text-3xl font-black text-white">LEVEL CLEARED!</h2>
              </div>

              {/* Stars Display */}
              <div className="flex items-center justify-center gap-2 py-1">
                {[1, 2, 3].map((starIdx) => (
                  <Star
                    key={starIdx}
                    className={`w-9 h-9 ${
                      starIdx <= starsEarned
                        ? 'text-amber-400 fill-amber-400 animate-pulse'
                        : 'text-slate-700'
                    }`}
                  />
                ))}
              </div>

              {/* Rewards */}
              <div className="grid grid-cols-2 gap-3 p-3.5 rounded-2xl bg-[#060D24] border border-white/10 font-mono">
                <div>
                  <div className="text-xs text-slate-400">Score Earned</div>
                  <div className="text-xl font-extrabold text-cyan-300">+{finalScore}</div>
                </div>
                <div>
                  <div className="text-xs text-slate-400">Cyber Coins</div>
                  <div className="text-xl font-extrabold text-amber-300">+{coinsEarned}</div>
                </div>
              </div>

              {/* Cyber Security Lesson Tip */}
              <div className="p-3.5 rounded-xl bg-cyan-950/40 border border-cyan-400/25 text-left text-xs space-y-1">
                <span className="font-extrabold text-cyan-300">🛡️ CYBER SECURITY KEYPOINT:</span>
                <p className="text-slate-200 leading-relaxed">{currentLevelSpec.cyberTip}</p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleNextLevel}
                  className="w-full sm:flex-1 py-3.5 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-600 to-cyan-500 hover:brightness-110 font-black text-white text-sm shadow-lg cursor-pointer"
                >
                  {selectedLevel < 3 ? 'Next Level ➔' : 'Back to Hub'}
                </button>
                <button
                  type="button"
                  onClick={handleRestart}
                  className="w-full sm:w-auto px-4 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 font-bold text-slate-200 text-sm cursor-pointer"
                >
                  Replay
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Game Over Modal */}
        {gamePhase === 'gameover' && (
          <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fadeIn">
            <div className="max-w-md w-full rounded-3xl bg-[#0A132F] border-2 border-rose-400/40 p-6 sm:p-8 text-center space-y-5 shadow-[0_20px_70px_rgba(244,63,94,0.35)]">
              <h2 className="text-3xl font-black text-rose-400">SYSTEM BREACHED</h2>
              <p className="text-sm text-slate-300">
                The cyber threats broke through defenses! Reboot and try again.
              </p>

              <div className="p-4 rounded-xl bg-[#060D24] border border-white/10 text-cyan-300 font-mono font-bold text-lg">
                Score: {finalScore}
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-3">
                <button
                  type="button"
                  onClick={handleRestart}
                  className="w-full sm:flex-1 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 font-black text-white text-sm cursor-pointer"
                >
                  Try Again ↺
                </button>
                <button
                  type="button"
                  onClick={() => setCurrentPage('games')}
                  className="w-full sm:w-auto px-4 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 font-bold text-slate-200 text-sm cursor-pointer"
                >
                  Arcade Hub
                </button>
              </div>
            </div>
          </div>
        )}

        {/* How to Play Modal */}
        <HowToPlayModal
          gameTitle={gameMeta.title[language]}
          isOpen={howToPlayOpen}
          onClose={() => setHowToPlayOpen(false)}
          rules={gameMeta.rules}
          howToPlay={gameMeta.howToPlay}
          scoringTips={gameMeta.scoringTips}
        />
      </div>
    </div>
  );
};
