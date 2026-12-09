import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Coins,
  Flame,
  Heart,
  Lock,
  Music,
  Pause,
  Play,
  PlayCircle,
  RotateCcw,
  Shield,
  Star,
  Trophy,
  Unlock,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import {
  DIFFICULTY_CONFIGS,
  getStageMissionSpec,
  type AchievementBadgeDef,
  type CyberGameMeta,
  type CyberLevelNumber,
  type GameDifficulty,
  type SingleGameProgress,
} from '../../data/cyberGamesData';
import { cyber3dAudio, type MusicTheme } from './audio3d';
import { HowToPlayVideoModal } from './HowToPlayVideoModal';

export interface PlayerInputState {
  moveX: number; // -1..1 (A/D or Joystick X)
  moveY: number; // -1..1 (W=+1, S=-1 or Joystick up=+1)
  jumpPressed: boolean;
  actionPressed: boolean;
  shieldHeld: boolean;
  sprintHeld: boolean;
}

export interface HudSnapshot {
  health: number;
  maxHealth: number;
  lives: number;
  score: number;
  coins: number;
  checkpointsDone: number;
  checkpointsTotal: number;
  objectiveText: string;
  timeLeftSec: number | null;
  bannerText: string | null;
}

export type GamePhase = 'start' | 'playing' | 'paused' | 'victory' | 'defeat';

interface GameShell3DProps {
  meta: CyberGameMeta;
  progress: SingleGameProgress;
  musicTheme: MusicTheme;
  phase: GamePhase;
  selectedLevel: CyberLevelNumber;
  selectedDifficulty: GameDifficulty;
  currentStreak?: number;
  newlyUnlockedBadges?: AchievementBadgeDef[];
  hud: HudSnapshot;
  muted: boolean;
  onSelectLevel: (level: CyberLevelNumber) => void;
  onSelectDifficulty: (difficulty: GameDifficulty) => void;
  onStartMission: (level: CyberLevelNumber, difficulty: GameDifficulty) => void;
  onPause: () => void;
  onResume: () => void;
  onRestart: () => void;
  onBackToMenu: () => void;
  onBackToHub: () => void;
  onToggleMute: () => void;
  inputRef: React.MutableRefObject<PlayerInputState>;
  canvasMountRef: React.RefObject<HTMLDivElement | null>;
  controlsGuide: {
    move: string;
    jump: string;
    action: string;
    secondary: string;
  };
  earnedStars: number;
  victoryTip?: string;
}

export const GameShell3D: React.FC<GameShell3DProps> = ({
  meta,
  progress,
  musicTheme,
  phase,
  selectedLevel,
  selectedDifficulty,
  currentStreak = 0,
  newlyUnlockedBadges = [],
  hud,
  muted,
  onSelectLevel,
  onSelectDifficulty,
  onStartMission,
  onPause,
  onResume,
  onRestart,
  onBackToMenu,
  onBackToHub,
  onToggleMute,
  inputRef,
  canvasMountRef,
  controlsGuide,
  earnedStars,
  victoryTip,
}) => {
  const [musicOn, setMusicOn] = useState(true);
  const [tutorialOpen, setTutorialOpen] = useState(false);
  const [joyOffset, setJoyOffset] = useState({ x: 0, y: 0 });
  const joyBaseRef = useRef<HTMLDivElement | null>(null);
  const joyPointerId = useRef<number | null>(null);
  const keysHeld = useRef<Record<string, boolean>>({});

  const activeStage = useMemo(
    () => getStageMissionSpec(meta.id, selectedLevel, selectedDifficulty),
    [meta.id, selectedLevel, selectedDifficulty]
  );

  const visibleLevels = useMemo(() => {
    const highest = Math.max(1, progress.highestUnlockedLevel || 1);
    const totalToShow = Math.max(4, highest + 1);
    return Array.from({ length: totalToShow }, (_, i) =>
      getStageMissionSpec(meta.id, i + 1, selectedDifficulty)
    );
  }, [meta.id, progress.highestUnlockedLevel, selectedDifficulty]);

  const diffCfg = DIFFICULTY_CONFIGS[selectedDifficulty];

  // Sync audio & background music with phase
  useEffect(() => {
    cyber3dAudio.setMuted(muted);
    if (phase === 'playing' && !muted && musicOn) {
      cyber3dAudio.startMusic(musicTheme);
    } else {
      cyber3dAudio.stopMusic();
    }
    return () => {
      cyber3dAudio.stopMusic();
    };
  }, [phase, muted, musicOn, musicTheme]);

  // Keyboard listener
  useEffect(() => {
    const syncKeyboardToInput = () => {
      const k = keysHeld.current;
      let kx = 0;
      let ky = 0;
      if (k['KeyA'] || k['ArrowLeft']) kx -= 1;
      if (k['KeyD'] || k['ArrowRight']) kx += 1;
      if (k['KeyW'] || k['ArrowUp']) ky += 1;
      if (k['KeyS'] || k['ArrowDown']) ky -= 1;

      if (joyPointerId.current === null) {
        inputRef.current.moveX = kx;
        inputRef.current.moveY = ky;
      }
      inputRef.current.sprintHeld = Boolean(k['ShiftLeft'] || k['ShiftRight']);
      inputRef.current.shieldHeld = Boolean(k['KeyQ'] || k['KeyC']);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (tutorialOpen) return;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        if (phase === 'playing') e.preventDefault();
      }
      if (e.code === 'Escape' || e.code === 'KeyP') {
        if (phase === 'playing') onPause();
        else if (phase === 'paused') onResume();
        return;
      }
      keysHeld.current[e.code] = true;
      if (e.code === 'Space') inputRef.current.jumpPressed = true;
      if (e.code === 'KeyE' || e.code === 'KeyF' || e.code === 'Enter') {
        inputRef.current.actionPressed = true;
      }
      syncKeyboardToInput();
    };

    const onKeyUp = (e: KeyboardEvent) => {
      keysHeld.current[e.code] = false;
      syncKeyboardToInput();
    };

    const onBlur = () => {
      keysHeld.current = {};
      inputRef.current.moveX = 0;
      inputRef.current.moveY = 0;
      inputRef.current.sprintHeld = false;
      inputRef.current.shieldHeld = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [phase, tutorialOpen, onPause, onResume, inputRef]);

  // Virtual Joystick handlers
  const updateJoystickFromPointer = (clientX: number, clientY: number) => {
    const base = joyBaseRef.current;
    if (!base) return;
    const rect = base.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    const maxRadius = rect.width * 0.42;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(maxRadius, dist);
    const angle = Math.atan2(dy, dx);
    const nx = Math.cos(angle) * clamped;
    const ny = Math.sin(angle) * clamped;

    setJoyOffset({ x: nx, y: ny });
    inputRef.current.moveX = maxRadius > 0 ? nx / maxRadius : 0;
    inputRef.current.moveY = maxRadius > 0 ? -ny / maxRadius : 0;
  };

  const resetJoystick = () => {
    joyPointerId.current = null;
    setJoyOffset({ x: 0, y: 0 });
    inputRef.current.moveX = 0;
    inputRef.current.moveY = 0;
  };

  const healthPct = Math.max(
    0,
    Math.min(100, Math.round((hud.health / Math.max(1, hud.maxHealth)) * 100))
  );

  return (
    <div className="cyber-dark relative w-full h-[calc(100vh-4.25rem)] min-h-[580px] bg-[#040817] text-slate-100 overflow-hidden select-none">
      {/* Isolated WebGL Viewport Container */}
      <div ref={canvasMountRef} className="absolute inset-0 z-0" />

      {/* TOP HUD BAR */}
      <div className="pointer-events-none absolute top-0 inset-x-0 z-20 p-3 sm:p-4 flex flex-wrap items-center justify-between gap-2">
        <div className="pointer-events-auto flex flex-wrap items-center gap-2 sm:gap-3 bg-[#060d24]/92 border border-cyan-400/30 rounded-xl px-3 py-2 shadow-lg">
          <button
            type="button"
            onClick={() => {
              cyber3dAudio.click();
              onBackToHub();
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#0e1a3d] hover:bg-[#162759] border border-cyan-400/25 text-xs font-bold text-slate-100 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-cyan-300" />
            <span>Games</span>
          </button>

          <div className="hidden sm:flex items-center gap-2 pr-1 text-xs">
            <span className="text-sm font-extrabold text-white whitespace-nowrap">{meta.title.en}</span>
            <span className="text-slate-500">·</span>
            <span className="font-bold text-cyan-300 whitespace-nowrap">{activeStage.label}</span>
            <span className="text-slate-500">·</span>
            <span className="font-bold text-slate-200 whitespace-nowrap">{diffCfg.label.en}</span>
          </div>

          {phase !== 'start' && (
            <div className="flex items-center gap-3 pl-1 border-l border-white/10">
              <div className="flex items-center gap-1.5">
                <Heart className="w-4 h-4 text-rose-400 fill-rose-400" />
                <div className="w-20 sm:w-24 h-2.5 rounded-full bg-slate-900 border border-white/15 overflow-hidden">
                  <div
                    className={`h-full transition-all duration-150 ${
                      healthPct > 50 ? 'bg-emerald-400' : healthPct > 25 ? 'bg-amber-400' : 'bg-rose-500'
                    }`}
                    style={{ width: `${healthPct}%` }}
                  />
                </div>
                <span className="text-xs font-mono tabular-nums font-bold text-slate-200">
                  ×{hud.lives}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Center Mission Objective & Timer during play */}
        {phase === 'playing' && (
          <div className="pointer-events-none flex items-center gap-3 bg-[#060d24]/92 border border-purple-400/35 rounded-xl px-3.5 py-2 shadow-lg">
            <span className="text-xs sm:text-sm font-bold text-cyan-200 whitespace-nowrap">
              {hud.objectiveText}
            </span>
            {hud.checkpointsTotal > 0 && (
              <>
                <span className="text-slate-600">·</span>
                <span className="text-xs font-mono tabular-nums font-semibold text-emerald-300 whitespace-nowrap">
                  CP {hud.checkpointsDone}/{hud.checkpointsTotal}
                </span>
              </>
            )}
            {hud.timeLeftSec !== null && (
              <>
                <span className="text-slate-600">·</span>
                <span
                  className={`text-xs sm:text-sm font-mono tabular-nums font-extrabold whitespace-nowrap ${
                    hud.timeLeftSec <= 25 ? 'text-rose-400' : 'text-amber-300'
                  }`}
                >
                  {Math.max(0, Math.ceil(hud.timeLeftSec))}s
                </span>
              </>
            )}
          </div>
        )}

        {/* Right: Score, Coins & Controls */}
        <div className="pointer-events-auto flex items-center gap-2 bg-[#060d24]/92 border border-cyan-400/30 rounded-xl px-3 py-2 shadow-lg">
          {phase !== 'start' && (
            <div className="flex items-center gap-3 pr-2 border-r border-white/10 text-xs font-mono tabular-nums">
              <span className="font-extrabold text-white">{hud.score} XP</span>
              <span className="inline-flex items-center gap-1 font-extrabold text-amber-300">
                <Coins className="w-3.5 h-3.5" />
                {hud.coins}
              </span>
            </div>
          )}

          <button
            type="button"
            onClick={() => {
              cyber3dAudio.click();
              setTutorialOpen(true);
            }}
            title="Watch How to Play Video"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0e1a3d] hover:bg-[#162759] border border-cyan-400/25 text-xs font-bold text-cyan-200 cursor-pointer whitespace-nowrap"
          >
            <PlayCircle className="w-3.5 h-3.5 text-cyan-300" />
            <span className="hidden sm:inline">Video</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMusicOn((m) => {
                const next = !m;
                cyber3dAudio.setMusicEnabled(next);
                return next;
              });
            }}
            title="Toggle Background Music"
            className="p-1.5 rounded-lg bg-[#0e1a3d] hover:bg-[#162759] border border-white/10 text-slate-200 cursor-pointer"
          >
            <Music className={`w-4 h-4 ${musicOn && !muted ? 'text-purple-300' : 'text-slate-500'}`} />
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            title="Toggle Audio"
            className="p-1.5 rounded-lg bg-[#0e1a3d] hover:bg-[#162759] border border-white/10 text-slate-200 cursor-pointer"
          >
            {muted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-cyan-300" />}
          </button>

          {phase === 'playing' && (
            <button
              type="button"
              onClick={() => {
                cyber3dAudio.click();
                onPause();
              }}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-purple-600/85 hover:bg-purple-500 text-xs font-bold text-white cursor-pointer whitespace-nowrap"
            >
              <Pause className="w-3.5 h-3.5" />
              <span>Pause</span>
            </button>
          )}
        </div>
      </div>

      {/* Transient Non-Blocking Notification Banner */}
      {phase === 'playing' && hud.bannerText && (
        <div className="pointer-events-none absolute top-20 inset-x-0 z-20 flex justify-center px-4">
          <div className="bg-[#091536]/95 border border-cyan-400/50 text-cyan-100 text-xs sm:text-sm font-bold px-4 py-2 rounded-xl shadow-xl">
            {hud.bannerText}
          </div>
        </div>
      )}

      {/* Subtle Bottom Desktop Hint + Mobile Touch Joystick & Action Buttons */}
      {phase === 'playing' && (
        <>
          <div className="pointer-events-none hidden md:flex absolute bottom-3 inset-x-0 z-20 justify-center">
            <div className="bg-[#060d24]/88 border border-white/15 rounded-lg px-4 py-1.5 text-xs text-slate-300 flex items-center gap-3">
              <span>{controlsGuide.move}</span>
              <span className="text-slate-600">·</span>
              <span>{controlsGuide.jump}</span>
              <span className="text-slate-600">·</span>
              <span>{controlsGuide.action}</span>
              <span className="text-slate-600">·</span>
              <span>{controlsGuide.secondary}</span>
            </div>
          </div>

          <div
            ref={joyBaseRef}
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId);
              joyPointerId.current = e.pointerId;
              updateJoystickFromPointer(e.clientX, e.clientY);
            }}
            onPointerMove={(e) => {
              if (joyPointerId.current === e.pointerId) {
                updateJoystickFromPointer(e.clientX, e.clientY);
              }
            }}
            onPointerUp={(e) => {
              if (joyPointerId.current === e.pointerId) {
                resetJoystick();
              }
            }}
            onPointerCancel={resetJoystick}
            className="touch-none absolute bottom-5 left-5 z-20 w-28 h-28 sm:w-32 sm:h-32 rounded-full bg-[#091330]/80 border-2 border-cyan-400/45 flex items-center justify-center md:opacity-75 hover:opacity-100"
            aria-label="Movement Joystick"
          >
            <div className="w-16 h-16 rounded-full border border-cyan-400/25 pointer-events-none" />
            <div
              className="absolute w-11 h-11 rounded-full bg-gradient-to-br from-cyan-400 to-blue-600 border border-white/60 shadow-lg pointer-events-none"
              style={{
                transform: `translate(${joyOffset.x}px, ${joyOffset.y}px)`,
              }}
            />
          </div>

          <div className="touch-none absolute bottom-5 right-5 z-20 flex items-end gap-3 md:opacity-80 hover:opacity-100">
            <button
              type="button"
              onPointerDown={() => {
                inputRef.current.shieldHeld = true;
              }}
              onPointerUp={() => {
                inputRef.current.shieldHeld = false;
              }}
              onPointerLeave={() => {
                inputRef.current.shieldHeld = false;
              }}
              className="w-14 h-14 rounded-full bg-[#111c44]/90 active:bg-purple-600 border-2 border-purple-400/60 flex flex-col items-center justify-center text-[10px] font-extrabold text-purple-100 shadow-lg cursor-pointer"
            >
              <Shield className="w-5 h-5 text-purple-300" />
              <span>Shield</span>
            </button>

            <button
              type="button"
              onPointerDown={() => {
                inputRef.current.jumpPressed = true;
              }}
              className="w-14 h-14 rounded-full bg-[#111c44]/90 active:bg-blue-600 border-2 border-blue-400/60 flex flex-col items-center justify-center text-[10px] font-extrabold text-blue-100 shadow-lg cursor-pointer"
            >
              <Zap className="w-5 h-5 text-blue-300" />
              <span>Jump</span>
            </button>

            <button
              type="button"
              onPointerDown={() => {
                inputRef.current.actionPressed = true;
              }}
              className="w-16 h-16 rounded-full bg-gradient-to-br from-cyan-500 to-blue-600 active:scale-95 border-2 border-cyan-200/80 flex flex-col items-center justify-center text-[11px] font-extrabold text-white shadow-xl cursor-pointer"
            >
              <Play className="w-5 h-5 fill-white" />
              <span>Action</span>
            </button>
          </div>
        </>
      )}

      {/* START / STAGE & DIFFICULTY SELECTION SCREEN */}
      {phase === 'start' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-[#030715]/80 overflow-y-auto">
          <div className="max-w-3xl w-full rounded-2xl bg-[#08112B]/96 border border-cyan-400/35 p-5 sm:p-7 shadow-[0_28px_80px_rgba(2,6,23,0.9)] space-y-5 my-auto">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-4">
              <div className="space-y-1">
                <p className="text-xs font-bold text-cyan-300 uppercase tracking-wider">
                  {meta.subtitle.en}
                </p>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white">
                  {meta.title.en}
                </h1>
              </div>
              <div className="text-left sm:text-right text-xs font-mono tabular-nums text-slate-300 space-y-1">
                <div>Best Score: <span className="text-cyan-300 font-bold">{progress.bestScore}</span></div>
                <div>Unlocked: <span className="text-white font-bold">Level {progress.highestUnlockedLevel} · Endless</span></div>
              </div>
            </div>

            {/* Difficulty Selector: Easy / Medium / Hard */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-bold text-slate-300 uppercase tracking-wider">
                  Difficulty Mode
                </span>
                <span className="text-slate-400">{diffCfg.shortDesc}</span>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {(['easy', 'medium', 'hard'] as GameDifficulty[]).map((mode) => {
                  const cfg = DIFFICULTY_CONFIGS[mode];
                  const active = selectedDifficulty === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => {
                        cyber3dAudio.click();
                        onSelectDifficulty(mode);
                      }}
                      className={`py-2.5 px-3 rounded-xl border text-xs sm:text-sm font-extrabold transition-all cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#122456] border-cyan-400 text-white shadow-[0_0_16px_rgba(34,211,238,0.25)]'
                          : 'bg-[#050b1e] border-white/10 text-slate-300 hover:border-cyan-400/40'
                      }`}
                    >
                      {cfg.label.en} ({cfg.scoreMultiplier}×)
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dynamic Endless Level Browser (Locked beyond highestUnlockedLevel) */}
            <div className="max-h-56 overflow-y-auto pr-1 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {visibleLevels.map((st) => {
                const unlocked = st.level <= progress.highestUnlockedLevel;
                const cleared = progress.completedLevels.includes(st.level);
                const stars = progress.levelStars[st.level] || 0;
                const isSelected = selectedLevel === st.level;

                return (
                  <button
                    key={st.level}
                    type="button"
                    disabled={!unlocked}
                    aria-disabled={!unlocked}
                    onClick={() => {
                      if (!unlocked) return;
                      cyber3dAudio.click();
                      onSelectLevel(st.level);
                    }}
                    className={`text-left rounded-xl p-3 border transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                      !unlocked
                        ? 'bg-[#040919] border-white/10'
                        : isSelected
                        ? 'bg-[#10204d] border-cyan-400 shadow-[0_0_24px_rgba(34,211,238,0.22)]'
                        : 'bg-[#060d23] border-white/15 hover:border-purple-400/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span
                        className={`text-xs font-extrabold uppercase tracking-wider ${
                          unlocked ? 'text-cyan-300' : 'text-slate-500'
                        }`}
                      >
                        {st.label}
                      </span>
                      {!unlocked ? (
                        <Lock className="w-4 h-4 text-slate-500 shrink-0" />
                      ) : cleared ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      ) : (
                        <Unlock className="w-4 h-4 text-cyan-300 shrink-0" />
                      )}
                    </div>
                    <div className="text-xs font-bold text-white leading-snug mb-1.5 line-clamp-2">
                      {unlocked ? st.missionTitle : `Complete Level ${st.level - 1}`}
                    </div>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3].map((idx) => (
                        <Star
                          key={idx}
                          className={`w-3.5 h-3.5 ${
                            idx <= stars ? 'text-amber-400 fill-amber-400' : 'text-slate-700'
                          }`}
                        />
                      ))}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Mission Details Box */}
            <div className="rounded-xl bg-[#050b1e] border border-purple-400/30 p-4 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm sm:text-base font-bold text-white">
                  Mission Briefing: {activeStage.missionTitle}
                </h2>
                {activeStage.timeLimitSec && (
                  <span className="text-xs font-mono font-bold text-amber-300 whitespace-nowrap">
                    Timer: {activeStage.timeLimitSec}s
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                {activeStage.objectiveSummary}
              </p>
              <div className="pt-2 border-t border-white/10 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-cyan-200">
                <span>{controlsGuide.move}</span>
                <span>·</span>
                <span>{controlsGuide.jump}</span>
                <span>·</span>
                <span>{controlsGuide.action}</span>
                <span>·</span>
                <span>{controlsGuide.secondary}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    cyber3dAudio.click();
                    onBackToHub();
                  }}
                  className="px-4 py-2.5 rounded-xl bg-[#0d193d] hover:bg-[#152659] border border-white/15 text-xs sm:text-sm font-bold text-slate-200 cursor-pointer whitespace-nowrap"
                >
                  Back to Games
                </button>

                <button
                  type="button"
                  onClick={() => {
                    cyber3dAudio.click();
                    setTutorialOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0d193d] hover:bg-[#152659] border border-cyan-400/35 text-xs sm:text-sm font-bold text-cyan-200 cursor-pointer whitespace-nowrap"
                >
                  <PlayCircle className="w-4 h-4 text-cyan-300" />
                  <span>How to Play Video</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => {
                  cyber3dAudio.click();
                  onStartMission(selectedLevel, selectedDifficulty);
                }}
                className={`inline-flex items-center gap-2 px-7 py-3 rounded-xl bg-gradient-to-r ${meta.ctaGradient} text-white text-sm sm:text-base font-extrabold shadow-xl hover:brightness-110 cursor-pointer whitespace-nowrap`}
              >
                <Play className="w-5 h-5 fill-white" />
                <span>Play {activeStage.label}</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PAUSE OVERLAY */}
      {phase === 'paused' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-[#030715]/82">
          <div className="max-w-sm w-full rounded-2xl bg-[#08112B] border border-purple-400/40 p-6 text-center space-y-5 shadow-2xl">
            <h2 className="text-2xl font-extrabold text-white">Mission Paused</h2>
            <p className="text-sm text-slate-300">
              Level {selectedLevel} · {diffCfg.label.en} · {activeStage.missionTitle}
            </p>
            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={() => {
                  cyber3dAudio.click();
                  onResume();
                }}
                className={`w-full py-3 rounded-xl bg-gradient-to-r ${meta.ctaGradient} text-white font-extrabold text-sm cursor-pointer`}
              >
                Resume Mission
              </button>
              <button
                type="button"
                onClick={() => {
                  cyber3dAudio.click();
                  setTutorialOpen(true);
                }}
                className="w-full py-2.5 rounded-xl bg-[#0f1c44] hover:bg-[#172a63] border border-cyan-400/30 text-cyan-200 font-bold text-sm cursor-pointer inline-flex items-center justify-center gap-1.5"
              >
                <PlayCircle className="w-4 h-4" />
                <span>Watch How to Play</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  cyber3dAudio.click();
                  onRestart();
                }}
                className="w-full py-2.5 rounded-xl bg-[#0f1c44] hover:bg-[#172a63] border border-cyan-400/30 text-slate-100 font-bold text-sm cursor-pointer"
              >
                Restart Level
              </button>
              <button
                type="button"
                onClick={() => {
                  cyber3dAudio.click();
                  onBackToMenu();
                }}
                className="w-full py-2.5 rounded-xl bg-[#0a132e] hover:bg-[#13224e] border border-white/15 text-slate-300 font-semibold text-sm cursor-pointer"
              >
                Level & Difficulty Menu
              </button>
              <button
                type="button"
                onClick={() => {
                  cyber3dAudio.click();
                  onBackToHub();
                }}
                className="w-full py-2.5 rounded-xl text-slate-400 hover:text-white font-semibold text-xs cursor-pointer"
              >
                Exit to Games
              </button>
            </div>
          </div>
        </div>
      )}

      {/* VICTORY SCREEN */}
      {phase === 'victory' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-[#030715]/84 overflow-y-auto">
          <div className="max-w-md w-full rounded-2xl bg-[#08112B] border border-cyan-400/50 p-6 sm:p-7 text-center space-y-5 shadow-2xl">
            <div className="mx-auto w-14 h-14 rounded-2xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center">
              <Trophy className="w-8 h-8 text-amber-300" />
            </div>
            <div className="space-y-1">
              <p className="text-xs font-bold text-emerald-300 uppercase">
                Level {selectedLevel} Complete · Level {selectedLevel + 1} Unlocked
              </p>
              <h2 className="text-2xl font-extrabold text-white">{activeStage.missionTitle}</h2>
            </div>

            <div className="flex items-center justify-center gap-2">
              {[1, 2, 3].map((idx) => (
                <Star
                  key={idx}
                  className={`w-7 h-7 ${
                    idx <= earnedStars ? 'text-amber-400 fill-amber-400' : 'text-slate-700'
                  }`}
                />
              ))}
            </div>

            <div className="grid grid-cols-3 gap-2.5 text-sm font-mono tabular-nums">
              <div className="rounded-xl bg-[#050b1e] border border-white/10 p-2.5">
                <div className="text-[11px] text-slate-400">Score ({diffCfg.scoreMultiplier}×)</div>
                <div className="text-base font-extrabold text-cyan-300">{hud.score} XP</div>
              </div>
              <div className="rounded-xl bg-[#050b1e] border border-white/10 p-2.5">
                <div className="text-[11px] text-slate-400">Coins</div>
                <div className="text-base font-extrabold text-amber-300">+{hud.coins}</div>
              </div>
              <div className="rounded-xl bg-[#050b1e] border border-white/10 p-2.5">
                <div className="text-[11px] text-slate-400">Streak</div>
                <div className="text-base font-extrabold text-emerald-300 inline-flex items-center justify-center gap-1">
                  <Flame className="w-4 h-4 text-orange-400" />
                  {currentStreak}
                </div>
              </div>
            </div>

            {newlyUnlockedBadges.length > 0 && (
              <div className="rounded-xl bg-amber-500/10 border border-amber-400/40 p-3 text-left space-y-1.5">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-amber-300 uppercase">
                  <Award className="w-4 h-4" />
                  <span>New Achievement Badge{newlyUnlockedBadges.length > 1 ? 's' : ''} Unlocked!</span>
                </div>
                {newlyUnlockedBadges.map((b) => (
                  <div key={b.id} className="text-xs font-bold text-white">
                    {b.title.en} — <span className="font-normal text-slate-300">{b.description.en}</span>
                  </div>
                ))}
              </div>
            )}

            <p className="text-xs text-slate-300 bg-[#050b1e] border border-purple-400/25 rounded-xl p-3 leading-relaxed">
              {victoryTip || activeStage.cyberTip}
            </p>

            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => {
                  cyber3dAudio.click();
                  const nextLvl = selectedLevel + 1;
                  onSelectLevel(nextLvl);
                  onStartMission(nextLvl, selectedDifficulty);
                }}
                className={`flex-1 py-3 rounded-xl bg-gradient-to-r ${meta.ctaGradient} text-white font-extrabold text-sm cursor-pointer`}
              >
                Next Level (Level {selectedLevel + 1})
              </button>
              <button
                type="button"
                onClick={() => {
                  cyber3dAudio.click();
                  onRestart();
                }}
                className="px-4 py-3 rounded-xl bg-[#0e1b42] hover:bg-[#172963] border border-white/15 text-slate-100 font-bold text-sm inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Replay</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DEFEAT SCREEN */}
      {phase === 'defeat' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center p-4 bg-[#030715]/84">
          <div className="max-w-md w-full rounded-2xl bg-[#08112B] border border-rose-500/50 p-6 sm:p-7 text-center space-y-5 shadow-2xl">
            <h2 className="text-2xl font-extrabold text-rose-300">System Breached</h2>
            <p className="text-sm text-slate-300">
              {hud.timeLeftSec !== null && hud.timeLeftSec <= 0
                ? 'Mission timer expired before all threats were neutralized.'
                : 'Your cyber armor shields were depleted! Your unlocked levels remain saved.'}
            </p>
            <div className="rounded-xl bg-[#050b1e] border border-white/10 p-3 text-xs text-slate-300 leading-relaxed">
              {activeStage.cyberTip}
            </div>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <button
                type="button"
                onClick={() => {
                  cyber3dAudio.click();
                  onRestart();
                }}
                className="flex-1 py-3 rounded-xl bg-gradient-to-r from-rose-500 to-purple-600 text-white font-extrabold text-sm cursor-pointer"
              >
                Retry {activeStage.label}
              </button>
              <button
                type="button"
                onClick={() => {
                  cyber3dAudio.click();
                  onBackToHub();
                }}
                className="px-4 py-3 rounded-xl bg-[#0e1b42] border border-white/15 text-slate-200 font-bold text-sm cursor-pointer"
              >
                Games Hub
              </button>
            </div>
          </div>
        </div>
      )}

      {/* How to Play Video Modal */}
      {tutorialOpen && (
        <HowToPlayVideoModal
          gameId={meta.id}
          onClose={() => setTutorialOpen(false)}
        />
      )}
    </div>
  );
};
