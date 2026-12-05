import React, { useState, useEffect, useRef } from 'react';
import {
  Shield,
  ShieldAlert,
  Zap,
  RotateCcw,
  Play,
  Award,
  Clock,
  HelpCircle,
  Sparkles,
  AlertOctagon,
  ShieldCheck,
  Flame,
  Radio,
} from 'lucide-react';
import { arcadeSfx } from './arcadeAudio';
import { VisualHowToPlay, type TutorialStep } from './VisualHowToPlay';

interface VirusItem {
  id: number;
  x: number;
  y: number;
  speed: number;
  type: 'trojan' | 'ransomware' | 'spyware' | 'worm' | 'shield_orb' | 'emp_orb';
  label: string;
  points: number;
  hp: number;
  maxHp: number;
}

interface VirusInvasionGameProps {
  language: string;
  onAwardCoins: (coins: number, achievementId?: string) => void;
}

type GameState = 'start' | 'tutorial' | 'playing' | 'gameover';
type Difficulty = 'Low' | 'Medium' | 'High';

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: '1. Defense Grid & Core',
    badge: 'System Overview',
    instruction:
      'You are guarding the primary digital network core at the bottom of the screen. Incoming viral threats descend from the top across multiple data lanes.',
    subtext: 'Prevent malware from penetrating your firewall perimeter.',
  },
  {
    title: '2. Tap / Click to Neutralize Viruses',
    badge: 'Neutralization Mechanics',
    instruction:
      'Tap or click any descending virus to blast it with defense lasers before it reaches the bottom core.',
    subtext: 'Each neutralized threat awards points and keeps the network clean.',
  },
  {
    title: '3. Armored Threats & Special Orbs',
    badge: 'Enemy Types & Power-Ups',
    instruction:
      'Ransomware is heavily armored and requires 2 hits. Catch falling green Shield Orbs to restore lives, and cyan EMP Orbs to clear the screen!',
    subtext: 'Use power-ups strategically during high-speed wave assaults.',
  },
  {
    title: '4. Combos & Emergency Firewall Shield',
    badge: 'Combos & Super Defenses',
    instruction:
      'Rapidly destroying threats in quick succession builds 2X, 3X, and 4X score multipliers. When overwhelmed, deploy your Emergency Firewall Shield!',
    subtext: 'Emergency Shields block all breaches for 4 seconds (cooldown applies).',
  },
  {
    title: '5. Wave Defense Summary',
    badge: 'Results & Cyber Lessons',
    instruction:
      'Survive the wave assault to see your total score, threat elimination accuracy, time survived, and best practices for endpoint defense.',
    subtext: 'Stay vigilant: real-world digital security requires layered, proactive defenses.',
  },
];

export const VirusInvasionGame: React.FC<VirusInvasionGameProps> = ({ language, onAwardCoins }) => {
  const [gameState, setGameState] = useState<GameState>('start');
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [virusesDestroyed, setVirusesDestroyed] = useState(0);
  const [virusesMissed, setVirusesMissed] = useState(0);
  const [viruses, setViruses] = useState<VirusItem[]>([]);

  // Combo system
  const [combo, setCombo] = useState(1);
  const comboTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Emergency Barrier Shield
  const [barrierActive, setBarrierActive] = useState(false);
  const [barrierCooldown, setBarrierCooldown] = useState(0);

  // Time survived
  const [timeSurvived, setTimeSurvived] = useState(0);

  const requestRef = useRef<number>(0);
  const lastSpawnRef = useRef<number>(0);
  const nextIdRef = useRef<number>(1);

  const getDifficultySettings = (diff: Difficulty) => {
    switch (diff) {
      case 'Low':
        return { speedMult: 0.65, spawnInterval: 1700, startLives: 5, waveDuration: 60 };
      case 'High':
        return { speedMult: 1.45, spawnInterval: 850, startLives: 2, waveDuration: 45 };
      case 'Medium':
      default:
        return { speedMult: 1.0, spawnInterval: 1200, startLives: 3, waveDuration: 50 };
    }
  };

  const startNewGame = (diff: Difficulty) => {
    arcadeSfx.click();
    setDifficulty(diff);
    const settings = getDifficultySettings(diff);
    setLives(settings.startLives);
    setScore(0);
    setVirusesDestroyed(0);
    setVirusesMissed(0);
    setViruses([]);
    setCombo(1);
    setBarrierActive(false);
    setBarrierCooldown(0);
    setTimeSurvived(0);
    setGameState('playing');
  };

  // Timer & Barrier Cooldown loop
  useEffect(() => {
    if (gameState !== 'playing') return;

    const timer = setInterval(() => {
      setTimeSurvived((t) => t + 1);
      setBarrierCooldown((c) => Math.max(0, c - 1));
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState]);

  // Main Animation & Physics Loop
  useEffect(() => {
    if (gameState !== 'playing') return;

    const settings = getDifficultySettings(difficulty);

    const updateGame = (time: number) => {
      if (!lastSpawnRef.current) lastSpawnRef.current = time;
      const elapsed = time - lastSpawnRef.current;

      if (elapsed > settings.spawnInterval) {
        lastSpawnRef.current = time;

        // 12% chance for power-up orbs
        const isPowerUp = Math.random() < 0.14;
        let chosenType: VirusItem['type'];

        if (isPowerUp) {
          chosenType = Math.random() < 0.5 ? 'shield_orb' : 'emp_orb';
        } else {
          const enemyTypes: Array<VirusItem['type']> = ['trojan', 'ransomware', 'spyware', 'worm'];
          chosenType = enemyTypes[Math.floor(Math.random() * enemyTypes.length)];
        }

        const labels: Record<VirusItem['type'], { label: string; pts: number; hp: number }> = {
          trojan: { label: 'Trojan.exe', pts: 10, hp: 1 },
          ransomware: { label: 'RansomCrypt [2x]', pts: 25, hp: 2 },
          spyware: { label: 'SpyLog.scr', pts: 15, hp: 1 },
          worm: { label: 'NetWorm.dll', pts: 15, hp: 1 },
          shield_orb: { label: '+1 Shield', pts: 20, hp: 1 },
          emp_orb: { label: '⚡ EMP Shockwave', pts: 30, hp: 1 },
        };

        const newThreat: VirusItem = {
          id: nextIdRef.current++,
          x: Math.floor(Math.random() * 76) + 12,
          y: 0,
          speed: (Math.random() * 0.35 + 0.45) * settings.speedMult,
          type: chosenType,
          label: labels[chosenType].label,
          points: labels[chosenType].pts,
          hp: labels[chosenType].hp,
          maxHp: labels[chosenType].hp,
        };

        setViruses((prev) => [...prev, newThreat]);
      }

      setViruses((prev) => {
        const nextList: VirusItem[] = [];
        let missedBreaches = 0;

        for (const v of prev) {
          const nextY = v.y + v.speed;

          // Check if reached core
          if (nextY >= 88) {
            if (v.type === 'shield_orb' || v.type === 'emp_orb') {
              // Missed powerup is harmless
            } else if (barrierActive) {
              // Blocked by active barrier!
              arcadeSfx.shield();
            } else {
              missedBreaches++;
              arcadeSfx.error();
            }
          } else {
            nextList.push({ ...v, y: nextY });
          }
        }

        if (missedBreaches > 0) {
          setVirusesMissed((m) => m + missedBreaches);
          setCombo(1); // Reset combo
          setLives((l) => {
            const nl = Math.max(0, l - missedBreaches);
            if (nl === 0) {
              setGameState('gameover');
            }
            return nl;
          });
        }

        return nextList;
      });

      requestRef.current = requestAnimationFrame(updateGame);
    };

    requestRef.current = requestAnimationFrame(updateGame);
    return () => cancelAnimationFrame(requestRef.current);
  }, [gameState, difficulty, barrierActive]);

  // Attack / Click handler
  const handleHitVirus = (id: number) => {
    const target = viruses.find((v) => v.id === id);
    if (!target) return;

    // Power-up handling
    if (target.type === 'shield_orb') {
      arcadeSfx.shield();
      setLives((l) => Math.min(5, l + 1));
      setScore((s) => s + 20);
      setViruses((prev) => prev.filter((v) => v.id !== id));
      return;
    }

    if (target.type === 'emp_orb') {
      arcadeSfx.laser();
      // Clear all active viruses!
      setScore((s) => s + 50 + viruses.length * 10);
      setVirusesDestroyed((d) => d + viruses.length);
      setViruses([]);
      return;
    }

    // Armored Ransomware handling
    if (target.hp > 1) {
      arcadeSfx.hit();
      setViruses((prev) =>
        prev.map((v) => (v.id === id ? { ...v, hp: v.hp - 1, label: 'RansomCrypt [1x]' } : v))
      );
      return;
    }

    // Splitting Worm handling
    if (target.type === 'worm' && target.maxHp === 1) {
      arcadeSfx.coin();
      setScore((s) => s + target.points * combo);
      setVirusesDestroyed((d) => d + 1);

      // Split into 2 micro-threats
      const splitA: VirusItem = {
        id: nextIdRef.current++,
        x: Math.max(10, target.x - 12),
        y: target.y,
        speed: target.speed * 1.2,
        type: 'worm',
        label: 'MicroWorm',
        points: 8,
        hp: 1,
        maxHp: 2, // will not split again
      };
      const splitB: VirusItem = {
        id: nextIdRef.current++,
        x: Math.min(85, target.x + 12),
        y: target.y,
        speed: target.speed * 1.2,
        type: 'worm',
        label: 'MicroWorm',
        points: 8,
        hp: 1,
        maxHp: 2,
      };

      setViruses((prev) => [...prev.filter((v) => v.id !== id), splitA, splitB]);
      incrementCombo();
      return;
    }

    // Normal destruction
    arcadeSfx.coin();
    setScore((s) => s + target.points * combo);
    setVirusesDestroyed((d) => d + 1);
    setViruses((prev) => prev.filter((v) => v.id !== id));
    incrementCombo();
  };

  const incrementCombo = () => {
    setCombo((c) => Math.min(4, c + 1));
    if (comboTimeoutRef.current) clearTimeout(comboTimeoutRef.current);
    comboTimeoutRef.current = setTimeout(() => {
      setCombo(1);
    }, 2200);
  };

  // Deploy Emergency Firewall Barrier
  const handleDeployBarrier = () => {
    if (barrierCooldown > 0 || barrierActive) return;
    arcadeSfx.laser();
    setBarrierActive(true);
    setBarrierCooldown(18); // 18s cooldown
    setTimeout(() => {
      setBarrierActive(false);
    }, 4500); // 4.5s active
  };

  // Award Coins on Completion
  useEffect(() => {
    if (gameState === 'gameover') {
      const earnedCoins = Math.min(60, Math.max(10, Math.floor(score / 5)));
      onAwardCoins(earnedCoins, 'virus-slayer');
    }
  }, [gameState, score, onAwardCoins]);

  // 1. START SCREEN
  if (gameState === 'start') {
    return (
      <div className="p-6 sm:p-10 max-w-2xl mx-auto text-center space-y-6">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-rose-500 via-red-600 to-orange-500 flex items-center justify-center shadow-[0_0_35px_rgba(244,63,94,0.4)]">
          <ShieldAlert className="w-10 h-10 text-white" />
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/15 border border-rose-400/40 text-[11px] font-extrabold text-rose-300 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            Arcade Real-Time Defense
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#172554] tracking-tight">
            Virus Invasion – Shield Defender
          </h2>
          <p className="text-xs sm:text-sm text-[#475569] max-w-lg mx-auto leading-relaxed">
            Waves of Trojans, armored Ransomware, and Worms are invading the digital network core! Tap threats to destroy them, trigger EMP shockwaves, build combo multipliers, and deploy emergency firewall shields to survive!
          </p>
        </div>

        {/* Difficulty Selection */}
        <div className="space-y-3 pt-2">
          <div className="text-xs font-bold text-[#172554] uppercase tracking-wider">
            Select Defense Intensity
          </div>
          <div className="flex flex-wrap justify-center gap-2.5">
            {(['Low', 'Medium', 'High'] as Difficulty[]).map((diff) => (
              <button
                key={diff}
                type="button"
                onClick={() => {
                  arcadeSfx.click();
                  setDifficulty(diff);
                }}
                className={`px-5 py-3 rounded-2xl text-xs font-extrabold transition-all cursor-pointer shadow-sm ${
                  difficulty === diff
                    ? 'bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-rose-500/30 scale-105'
                    : 'bg-slate-100 hover:bg-slate-200 text-[#172554]'
                }`}
              >
                <div className="text-sm font-black">{diff} Threat Wave</div>
                <div className="text-[10px] opacity-80">
                  {diff === 'Low' ? 'Slower Speed · 5 Shields' : diff === 'Medium' ? 'Standard Waves · 3 Shields' : 'High Speed Assault · 2 Shields'}
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              arcadeSfx.click();
              setGameState('tutorial');
            }}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-[#172554] text-xs font-extrabold transition-all cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-rose-600" />
            <span>HOW TO PLAY</span>
          </button>

          <button
            type="button"
            onClick={() => startNewGame(difficulty)}
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-gradient-to-r from-rose-500 via-red-600 to-orange-500 hover:brightness-110 text-white text-xs font-extrabold shadow-[0_0_25px_rgba(244,63,94,0.4)] transition-all cursor-pointer"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>ACTIVATE DEFENSE</span>
          </button>
        </div>
      </div>
    );
  }

  // 2. VISUAL TUTORIAL SCREEN
  if (gameState === 'tutorial') {
    return (
      <VisualHowToPlay
        gameId="virus-invasion"
        gameTitle="Virus Invasion – Shield Defender"
        steps={TUTORIAL_STEPS}
        onStartGame={() => startNewGame(difficulty)}
        onBackToStart={() => setGameState('start')}
      />
    );
  }

  // 3. FINAL RESULTS SCREEN
  if (gameState === 'gameover') {
    const totalThreats = virusesDestroyed + virusesMissed;
    const accuracy =
      totalThreats > 0 ? Math.round((virusesDestroyed / totalThreats) * 100) : 0;
    const isVictory = lives > 0;

    return (
      <div className="p-6 sm:p-10 max-w-xl mx-auto text-center space-y-6 animate-fadeIn">
        <div
          className={`w-20 h-20 mx-auto rounded-3xl flex items-center justify-center shadow-lg text-white ${
            isVictory
              ? 'bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/40'
              : 'bg-gradient-to-br from-rose-500 to-red-600 shadow-rose-500/40'
          }`}
        >
          {isVictory ? <Award className="w-10 h-10" /> : <AlertOctagon className="w-10 h-10" />}
        </div>

        <div className="space-y-1">
          <div className="text-xs font-extrabold uppercase tracking-widest text-rose-600">
            {isVictory ? 'Digital Network Defended!' : 'Firewall Overwhelmed'}
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#172554]">
            {isVictory ? 'Threat Wave Neutralized' : 'System Core Breached'}
          </h2>
          <p className="text-xs text-[#475569]">Mode: {difficulty} Defense Intensity</p>
        </div>

        {/* Results Matrix */}
        <div className="grid grid-cols-2 gap-3 text-left">
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-1">
            <div className="text-[11px] text-[#475569] uppercase font-bold">Total Score</div>
            <div className="text-2xl font-black text-rose-600 font-mono">{score} pts</div>
          </div>
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
            <div className="text-[11px] text-[#475569] uppercase font-bold">Viruses Destroyed</div>
            <div className="text-2xl font-black text-[#16A34A] font-mono">{virusesDestroyed}</div>
          </div>
          <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 space-y-1">
            <div className="text-[11px] text-[#475569] uppercase font-bold">Time Survived</div>
            <div className="text-2xl font-black text-[#2563EB] font-mono">
              {Math.floor(timeSurvived / 60)}:
              {String(timeSurvived % 60).padStart(2, '0')}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-1">
            <div className="text-[11px] text-[#475569] uppercase font-bold">Defense Accuracy</div>
            <div className="text-2xl font-black text-amber-600 font-mono">{accuracy}%</div>
          </div>
        </div>

        {/* Educational Cybersecurity Feedback */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left space-y-2 text-xs">
          <div className="font-extrabold text-[#172554] flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Endpoint Protection Takeaways</span>
          </div>
          <ul className="space-y-1.5 text-slate-600 list-disc list-inside">
            <li>Keep real-time antivirus definitions and firewall software up to date.</li>
            <li>Ransomware encrypts files rapidly; automated cloud backups prevent extortion loss.</li>
            <li>Never bypass operating system security warnings to run unverified software.</li>
          </ul>
        </div>

        {/* Buttons */}
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => startNewGame(difficulty)}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-2xl bg-gradient-to-r from-rose-500 to-orange-500 text-white text-xs font-extrabold shadow-md hover:brightness-110 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Defend Again</span>
          </button>
          <button
            type="button"
            onClick={() => setGameState('start')}
            className="px-6 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-[#172554] text-xs font-bold cursor-pointer"
          >
            Change Difficulty
          </button>
        </div>
      </div>
    );
  }

  // 4. ACTIVE PLAYABLE DEFENSE GRID
  return (
    <div className="relative w-full h-[540px] bg-[#07091E] rounded-3xl overflow-hidden flex flex-col justify-between p-4 border-2 border-rose-500/40 select-none shadow-2xl">
      {/* Top HUD */}
      <div className="flex items-center justify-between text-xs font-bold text-white bg-white/10 px-4 py-2.5 rounded-2xl backdrop-blur-md border border-white/10">
        <div className="flex items-center gap-3 font-mono">
          <div className="flex items-center gap-1 text-amber-300">
            <Zap className="w-4 h-4" />
            <span>Score: {score}</span>
          </div>
          {combo > 1 && (
            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-rose-500 to-amber-500 text-white text-[10px] font-black animate-bounce">
              <Flame className="w-3 h-3 fill-white" />
              <span>{combo}X COMBO</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-rose-300 font-mono">
            <Shield className="w-4 h-4" />
            <span>Shields: {lives}</span>
          </div>
          <button
            type="button"
            onClick={() => setGameState('tutorial')}
            className="p-1 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white cursor-pointer"
            title="How to Play"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Descending Threat Matrix */}
      <div className="relative flex-1 w-full overflow-hidden my-2 border border-white/10 rounded-2xl bg-gradient-to-b from-[#0a0522] via-[#0f0a2e] to-[#150d38]">
        {/* Background Radar sweep effect */}
        <div className="pointer-events-none absolute inset-0 opacity-15 bg-[radial-gradient(circle_at_center,#38bdf8_1px,transparent_1px)] bg-[size:28px_28px]" />

        {/* Descending Threats & Power-ups */}
        {viruses.map((v) => {
          const isPowerUp = v.type === 'shield_orb' || v.type === 'emp_orb';
          const isArmored = v.type === 'ransomware';

          return (
            <button
              key={v.id}
              type="button"
              onClick={() => handleHitVirus(v.id)}
              style={{ top: `${v.y}%`, left: `${v.x}%` }}
              className={`absolute -translate-x-1/2 p-2.5 rounded-2xl text-xs font-black shadow-lg flex items-center gap-1.5 cursor-pointer transition-transform hover:scale-110 active:scale-95 ${
                isPowerUp
                  ? v.type === 'shield_orb'
                    ? 'bg-emerald-500/40 border-2 border-emerald-400 text-emerald-200 shadow-[0_0_20px_#10b981] animate-bounce'
                    : 'bg-cyan-500/40 border-2 border-cyan-400 text-cyan-200 shadow-[0_0_20px_#06b6d4] animate-bounce'
                  : isArmored
                  ? 'bg-amber-600/30 border-2 border-amber-400 text-amber-200 shadow-[0_0_18px_#f59e0b]'
                  : 'bg-rose-500/30 border-2 border-rose-400 text-rose-200 shadow-[0_0_18px_#f43f5e]'
              }`}
            >
              {v.type === 'shield_orb' ? (
                <Shield className="w-4 h-4 text-emerald-300 animate-pulse" />
              ) : v.type === 'emp_orb' ? (
                <Zap className="w-4 h-4 text-cyan-300 animate-pulse" />
              ) : (
                <ShieldAlert className="w-4 h-4 text-rose-400" />
              )}
              <span>{v.label}</span>
            </button>
          );
        })}

        {/* Active Emergency Shield Barrier Visual */}
        {barrierActive && (
          <div className="absolute bottom-2 inset-x-2 h-5 rounded-full bg-gradient-to-r from-cyan-400 via-blue-500 to-cyan-400 shadow-[0_0_30px_#38bdf8] flex items-center justify-center text-[10px] font-black text-slate-950 uppercase tracking-widest animate-pulse z-30">
            EMERGENCY DEFENSE BARRIER ACTIVE
          </div>
        )}

        {/* Bottom Firewall Core Line */}
        <div className="absolute bottom-0 inset-x-0 h-2.5 bg-gradient-to-r from-rose-500 via-amber-400 to-cyan-500 animate-pulse" />
      </div>

      {/* Bottom Controls: Emergency Shield Button + Instructions */}
      <div className="flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          onClick={handleDeployBarrier}
          disabled={barrierCooldown > 0 || barrierActive}
          className={`flex-1 py-2.5 px-4 rounded-xl text-xs font-black uppercase tracking-wider flex items-center justify-center gap-2 border transition-all cursor-pointer ${
            barrierActive
              ? 'bg-cyan-500 text-slate-950 border-cyan-300 shadow-[0_0_20px_#38bdf8] animate-pulse'
              : barrierCooldown > 0
              ? 'opacity-40 bg-white/5 border-white/10 text-slate-400 pointer-events-none'
              : 'bg-gradient-to-r from-cyan-500 to-blue-600 hover:brightness-110 text-white border-cyan-400 shadow-[0_0_15px_rgba(6,182,212,0.4)]'
          }`}
        >
          <Radio className="w-4 h-4" />
          <span>
            {barrierActive
              ? 'Barrier Holding (Active)'
              : barrierCooldown > 0
              ? `Recharging Barrier (${barrierCooldown}s)`
              : 'Deploy Emergency Shield'}
          </span>
        </button>

        <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">
          Tap descending threats · Double tap Ransomware · Catch EMP Orbs
        </span>
      </div>
    </div>
  );
};
