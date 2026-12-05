import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Globe,
  Shield,
  ShieldAlert,
  ShieldCheck,
  RotateCcw,
  Play,
  Award,
  Key,
  Clock,
  HelpCircle,
  Sparkles,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  Zap,
  AlertOctagon,
  CheckCircle2,
  XCircle,
  Lock,
} from 'lucide-react';
import { arcadeSfx } from './arcadeAudio';
import { VisualHowToPlay, type TutorialStep } from './VisualHowToPlay';

interface UrlChallenge {
  id: number;
  legitUrl: string;
  legitBrand: string;
  fakeUrl: string;
  fakeBrand: string;
  reason: string;
}

interface LinkHunterGameProps {
  language: string;
  onAwardCoins: (coins: number, achievementId?: string) => void;
}

type GameState = 'start' | 'tutorial' | 'playing' | 'gameover';
type Difficulty = 'Low' | 'Medium' | 'High';

interface Position {
  x: number;
  y: number;
}

const URL_CHALLENGES: UrlChallenge[] = [
  {
    id: 1,
    legitUrl: 'https://onlinesbi.sbi/personal',
    legitBrand: 'State Bank of India (Official .sbi)',
    fakeUrl: 'https://sbi-kyc-update-verify.top/login',
    fakeBrand: 'Fake SBI Portal (.top domain)',
    reason: 'Legitimate SBI domain ends in bank.sbi or sbi.co.in. Unofficial .top domains harvest NetBanking passwords.',
  },
  {
    id: 2,
    legitUrl: 'https://www.hdfcbank.com/netbanking',
    legitBrand: 'HDFC Bank (Official .com)',
    fakeUrl: 'https://hdfc-netbanking-verify.xyz/auth',
    fakeBrand: 'Fake HDFC Bank (.xyz domain)',
    reason: 'Generic .xyz domain mimicking HDFC login credentials.',
  },
  {
    id: 3,
    legitUrl: 'https://www.incometax.gov.in/portal',
    legitBrand: 'Income Tax Dept (Govt .gov.in)',
    fakeUrl: 'https://income-tax-refund-claim.net/apply',
    fakeBrand: 'Fake Tax Refund (.net domain)',
    reason: 'Official government websites strictly end with .gov.in, not commercial .net domains.',
  },
  {
    id: 4,
    legitUrl: 'https://paytm.com/recharge',
    legitBrand: 'Paytm (Official .com)',
    fakeUrl: 'https://paytm-kyc-reward-winner.site/claim',
    fakeBrand: 'Fake Paytm Cashback (.site)',
    reason: 'Uses fake reward lures on an untrusted .site domain.',
  },
  {
    id: 5,
    legitUrl: 'https://www.amazon.in/orders',
    legitBrand: 'Amazon India (Official .in)',
    fakeUrl: 'https://amazon-prime-flash-sale.online/win',
    fakeBrand: 'Fake Amazon Deals (.online)',
    reason: 'Typosquatting promo domain (.online) offering unrealistic gift prizes.',
  },
  {
    id: 6,
    legitUrl: 'https://www.whatsapp.com/download',
    legitBrand: 'WhatsApp (Official .com)',
    fakeUrl: 'https://whatsapp-gold-update-apk.co/get',
    fakeBrand: 'Fake WhatsApp Gold (.co APK)',
    reason: 'Malicious APK distribution domain pushing spyware under fake "WhatsApp Gold" updates.',
  },
];

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: '1. Cyber Maze Environment',
    badge: 'Labyrinth Overview',
    instruction:
      'You are deployed as an autonomous security probe inside a compromised digital network. Your goal is to navigate the maze corridors and reach the Central Server Core.',
    subtext: 'Avoid perimeter firewall walls and security dead-ends.',
  },
  {
    title: '2. Controls & Movement',
    badge: 'Navigation Controls',
    instruction:
      'Move your probe through the maze using Arrow keys (↑ ↓ ← →), WASD keys, or the on-screen touch D-Pad on mobile devices.',
    subtext: 'Your position is tracked in real-time on the digital grid.',
  },
  {
    title: '3. URL Gateways: Safe vs Malicious',
    badge: 'URL Auditing',
    instruction:
      'Laser security gates block your path. Step onto the URL Inspection Terminal and select the Legitimate URL over the Phishing URL to open passage.',
    subtext: 'Choosing the correct URL unlocks the laser gate (+30 pts). Choosing a phishing link zaps your shield!',
  },
  {
    title: '4. Collect Encryption Keys & Evade Malware',
    badge: 'Keys & Patrol Bots',
    instruction:
      'Collect golden Encryption Keys hidden in the maze to unlock the final server room door, and evade red malware patrol bots.',
    subtext: 'Higher difficulties introduce roaming malware bots that patrol the corridors!',
  },
  {
    title: '5. Reach the Core & Mission Debrief',
    badge: 'Victory & Analysis',
    instruction:
      'Reach the green Central Core before the countdown timer expires. View your completion time, URL inspection accuracy, and safety takeaways.',
    subtext: 'Master domain inspection to protect yourself against real-world phishing attacks.',
  },
];

export const LinkHunterGame: React.FC<LinkHunterGameProps> = ({ language, onAwardCoins }) => {
  const [gameState, setGameState] = useState<GameState>('start');
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [mistakes, setMistakes] = useState(0);
  const [secondsRemaining, setSecondsRemaining] = useState(90);
  const [totalTimeTaken, setTotalTimeTaken] = useState(0);

  // Maze dimensions: 9x9 (Low), 11x11 (Medium), 13x13 (High)
  const [gridSize, setGridSize] = useState(11);
  const [playerPos, setPlayerPos] = useState<Position>({ x: 1, y: 1 });
  const [keysCollected, setKeysCollected] = useState(0);
  const [totalKeysNeeded, setTotalKeysNeeded] = useState(2);
  const [keyPositions, setKeyPositions] = useState<Position[]>([]);
  const [gatePositions, setGatePositions] = useState<Position[]>([]);
  const [unlockedGates, setUnlockedGates] = useState<string[]>([]);
  const [botPos, setBotPos] = useState<Position | null>(null);

  // Active URL Challenge Terminal state
  const [activeChallenge, setActiveChallenge] = useState<UrlChallenge | null>(null);
  const [challengeResolved, setChallengeResolved] = useState(false);
  const [challengeGateKey, setChallengeGateKey] = useState<string | null>(null);

  const wallsRef = useRef<Set<string>>(new Set());

  const getDifficultyConfig = (diff: Difficulty) => {
    switch (diff) {
      case 'Low':
        return { size: 9, keys: 1, lives: 4, time: 120, hasBot: false };
      case 'High':
        return { size: 13, keys: 3, lives: 2, time: 60, hasBot: true };
      case 'Medium':
      default:
        return { size: 11, keys: 2, lives: 3, time: 90, hasBot: true };
    }
  };

  // Generate Maze Layout with guaranteed paths, terminals, and keys
  const buildMaze = (size: number, keysNeeded: number, hasBot: boolean) => {
    const walls = new Set<string>();

    // Outer border walls
    for (let i = 0; i < size; i++) {
      walls.add(`0,${i}`);
      walls.add(`${size - 1},${i}`);
      walls.add(`${i},0`);
      walls.add(`${i},${size - 1}`);
    }

    // Interior grid walls (classic maze pillar structure)
    for (let r = 2; r < size - 2; r += 2) {
      for (let c = 2; c < size - 2; c += 2) {
        walls.add(`${r},${c}`);
        // Add random branch wall
        const dirs = [
          [0, 1],
          [1, 0],
          [-1, 0],
        ];
        const [dr, dc] = dirs[Math.floor(Math.random() * dirs.length)];
        walls.add(`${r + dr},${c + dc}`);
      }
    }

    // Never block start or core destination
    walls.delete('1,1');
    walls.delete('1,2');
    walls.delete('2,1');
    const exitPos = { x: size - 2, y: size - 2 };
    walls.delete(`${exitPos.x},${exitPos.y}`);
    walls.delete(`${exitPos.x - 1},${exitPos.y}`);
    walls.delete(`${exitPos.x},${exitPos.y - 1}`);

    wallsRef.current = walls;

    // Place URL Gateways along central junctions
    const gates: Position[] = [];
    if (size >= 9) gates.push({ x: Math.floor(size / 2), y: 3 });
    if (size >= 11) gates.push({ x: Math.floor(size / 2), y: size - 4 });
    if (size >= 13) gates.push({ x: 3, y: Math.floor(size / 2) });

    // Ensure gate coordinates are open
    gates.forEach((g) => walls.delete(`${g.x},${g.y}`));
    setGatePositions(gates);

    // Place Keys in accessible clear corridors
    const keys: Position[] = [];
    const candidateSpots = [
      { x: size - 2, y: 1 },
      { x: 1, y: size - 2 },
      { x: Math.floor(size / 2) - 1, y: Math.floor(size / 2) + 1 },
    ];
    for (let i = 0; i < keysNeeded; i++) {
      const spot = candidateSpots[i % candidateSpots.length];
      walls.delete(`${spot.x},${spot.y}`);
      keys.push(spot);
    }
    setKeyPositions(keys);

    // Initial bot placement
    if (hasBot) {
      const bPos = { x: Math.floor(size / 2), y: Math.floor(size / 2) };
      walls.delete(`${bPos.x},${bPos.y}`);
      setBotPos(bPos);
    } else {
      setBotPos(null);
    }
  };

  const startNewGame = (diff: Difficulty) => {
    arcadeSfx.click();
    setDifficulty(diff);
    const cfg = getDifficultyConfig(diff);
    setGridSize(cfg.size);
    setTotalKeysNeeded(cfg.keys);
    setKeysCollected(0);
    setScore(0);
    setLives(cfg.lives);
    setMistakes(0);
    setSecondsRemaining(cfg.time);
    setTotalTimeTaken(0);
    setPlayerPos({ x: 1, y: 1 });
    setUnlockedGates([]);
    setActiveChallenge(null);
    setChallengeResolved(false);
    buildMaze(cfg.size, cfg.keys, cfg.hasBot);
    setGameState('playing');
  };

  // Timer Countdown
  useEffect(() => {
    if (gameState !== 'playing') return;

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setGameState('gameover');
          return 0;
        }
        return prev - 1;
      });
      setTotalTimeTaken((t) => t + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState]);

  // Patrol Bot movement loop
  useEffect(() => {
    if (gameState !== 'playing' || !botPos) return;

    const interval = setInterval(() => {
      setBotPos((curr) => {
        if (!curr) return null;
        const dirs = [
          { x: 0, y: 1 },
          { x: 0, y: -1 },
          { x: 1, y: 0 },
          { x: -1, y: 0 },
        ];
        const validDirs = dirs.filter((d) => {
          const nx = curr.x + d.x;
          const ny = curr.y + d.y;
          return !wallsRef.current.has(`${nx},${ny}`);
        });

        if (validDirs.length === 0) return curr;
        const chosen = validDirs[Math.floor(Math.random() * validDirs.length)];
        const nextPos = { x: curr.x + chosen.x, y: curr.y + chosen.y };

        // Check collision with player
        if (nextPos.x === playerPos.x && nextPos.y === playerPos.y) {
          arcadeSfx.error();
          setLives((l) => Math.max(0, l - 1));
          setMistakes((m) => m + 1);
        }

        return nextPos;
      });
    }, 900);

    return () => clearInterval(interval);
  }, [gameState, botPos, playerPos]);

  // Award Coins on Completion
  useEffect(() => {
    if (gameState === 'gameover') {
      const earnedCoins = Math.min(60, Math.max(10, Math.floor(score / 3)));
      onAwardCoins(earnedCoins, 'link-hunter');
    }
  }, [gameState, score, onAwardCoins]);

  // Movement Logic
  const attemptMove = useCallback(
    (dx: number, dy: number) => {
      if (gameState !== 'playing' || activeChallenge) return;

      const nx = playerPos.x + dx;
      const ny = playerPos.y + dy;
      const key = `${nx},${ny}`;

      // Check boundary & walls
      if (wallsRef.current.has(key)) {
        arcadeSfx.error();
        return;
      }

      // Check if blocked by a locked laser gate
      const isGate = gatePositions.some((g) => g.x === nx && g.y === ny);
      if (isGate && !unlockedGates.includes(key)) {
        // Trigger URL Terminal Challenge!
        arcadeSfx.click();
        const randChallenge =
          URL_CHALLENGES[Math.floor(Math.random() * URL_CHALLENGES.length)];
        setActiveChallenge(randChallenge);
        setChallengeResolved(false);
        setChallengeGateKey(key);
        return;
      }

      // Check if stepping on a Key
      const keyIdx = keyPositions.findIndex((k) => k.x === nx && k.y === ny);
      if (keyIdx !== -1) {
        arcadeSfx.coin();
        setKeysCollected((k) => k + 1);
        setScore((s) => s + 50);
        setKeyPositions((prev) => prev.filter((_, i) => i !== keyIdx));
      }

      // Check if reaching the Exit Core
      const exitX = gridSize - 2;
      const exitY = gridSize - 2;
      if (nx === exitX && ny === exitY) {
        if (keysCollected >= totalKeysNeeded) {
          arcadeSfx.levelUp();
          setScore((s) => s + 100);
          setGameState('gameover');
          return;
        } else {
          arcadeSfx.error();
        }
      }

      // Valid move sound
      setPlayerPos({ x: nx, y: ny });
    },
    [
      gameState,
      activeChallenge,
      playerPos,
      gatePositions,
      unlockedGates,
      keyPositions,
      gridSize,
      keysCollected,
      totalKeysNeeded,
    ]
  );

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState !== 'playing') return;

      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        attemptMove(0, -1);
      } else if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') {
        e.preventDefault();
        attemptMove(0, 1);
      } else if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        attemptMove(-1, 0);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        attemptMove(1, 0);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [attemptMove, gameState]);

  // URL Challenge Decision Handler
  const handleSelectUrlPortal = (chosenLegit: boolean) => {
    if (!activeChallenge || !challengeGateKey) return;

    if (chosenLegit) {
      arcadeSfx.coin();
      setScore((s) => s + 35);
      setUnlockedGates((prev) => [...prev, challengeGateKey]);
      setChallengeResolved(true);
      setTimeout(() => {
        setActiveChallenge(null);
        setChallengeGateKey(null);
      }, 1500);
    } else {
      arcadeSfx.error();
      setScore((s) => Math.max(0, s - 15));
      setMistakes((m) => m + 1);
      setLives((l) => {
        const nl = Math.max(0, l - 1);
        if (nl === 0) setGameState('gameover');
        return nl;
      });
      // Push back to safe start spot
      setPlayerPos({ x: 1, y: 1 });
      setTimeout(() => {
        setActiveChallenge(null);
        setChallengeGateKey(null);
      }, 1800);
    }
  };

  // 1. START SCREEN
  if (gameState === 'start') {
    return (
      <div className="p-6 sm:p-10 max-w-2xl mx-auto text-center space-y-6">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-cyan-500 via-sky-600 to-blue-600 flex items-center justify-center shadow-[0_0_35px_rgba(6,182,212,0.4)]">
          <Globe className="w-10 h-10 text-white" />
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/40 text-[11px] font-extrabold text-cyan-300 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            Arcade Labyrinth & URL Auditing
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#172554] tracking-tight">
            Link Hunter – Cyber Maze Escape
          </h2>
          <p className="text-xs sm:text-sm text-[#475569] max-w-lg mx-auto leading-relaxed">
            Pilot a cyber probe through a maze of network firewalls. Inspect URL gateways at security terminals, identify genuine domains versus malicious phishing traps, collect encryption keys, and escape to the safe server core!
          </p>
        </div>

        {/* Difficulty Selection */}
        <div className="space-y-3 pt-2">
          <div className="text-xs font-bold text-[#172554] uppercase tracking-wider">
            Select Difficulty Level
          </div>
          <div className="flex flex-wrap justify-center gap-2.5">
            {(['Low', 'Medium', 'High'] as Difficulty[]).map((diff) => {
              const cfg = getDifficultyConfig(diff);
              return (
                <button
                  key={diff}
                  type="button"
                  onClick={() => {
                    arcadeSfx.click();
                    setDifficulty(diff);
                  }}
                  className={`px-5 py-3 rounded-2xl text-xs font-extrabold transition-all cursor-pointer shadow-sm ${
                    difficulty === diff
                      ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-cyan-500/30 scale-105'
                      : 'bg-slate-100 hover:bg-slate-200 text-[#172554]'
                  }`}
                >
                  <div className="text-sm font-black">{diff} Mode</div>
                  <div className="text-[10px] opacity-80">
                    {cfg.size}x{cfg.size} Maze · {cfg.keys} Key{cfg.keys > 1 ? 's' : ''} · {cfg.time}s
                  </div>
                </button>
              );
            })}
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
            <HelpCircle className="w-4 h-4 text-cyan-600" />
            <span>HOW TO PLAY</span>
          </button>

          <button
            type="button"
            onClick={() => startNewGame(difficulty)}
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 via-sky-600 to-blue-600 hover:brightness-110 text-white text-xs font-extrabold shadow-[0_0_25px_rgba(6,182,212,0.4)] transition-all cursor-pointer"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>ENTER CYBER MAZE</span>
          </button>
        </div>
      </div>
    );
  }

  // 2. VISUAL TUTORIAL SCREEN
  if (gameState === 'tutorial') {
    return (
      <VisualHowToPlay
        gameId="link-hunter"
        gameTitle="Link Hunter – Cyber Maze Escape"
        steps={TUTORIAL_STEPS}
        onStartGame={() => startNewGame(difficulty)}
        onBackToStart={() => setGameState('start')}
      />
    );
  }

  // 3. FINAL RESULTS SCREEN
  if (gameState === 'gameover') {
    const isSuccess = playerPos.x === gridSize - 2 && playerPos.y === gridSize - 2 && keysCollected >= totalKeysNeeded;

    return (
      <div className="p-6 sm:p-10 max-w-xl mx-auto text-center space-y-6 animate-fadeIn">
        <div
          className={`w-20 h-20 mx-auto rounded-3xl flex items-center justify-center shadow-lg text-white ${
            isSuccess
              ? 'bg-gradient-to-br from-cyan-500 to-blue-600 shadow-cyan-500/40'
              : 'bg-gradient-to-br from-rose-500 to-red-600 shadow-rose-500/40'
          }`}
        >
          {isSuccess ? <Award className="w-10 h-10" /> : <AlertOctagon className="w-10 h-10" />}
        </div>

        <div className="space-y-1">
          <div className="text-xs font-extrabold uppercase tracking-widest text-cyan-600">
            {isSuccess ? 'Mission Complete: Safe Core Reached!' : 'Connection Terminated'}
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#172554]">
            {isSuccess ? 'Cyber Maze Escape Successful' : 'Trapped by Phishing Laser Grid'}
          </h2>
          <p className="text-xs text-[#475569]">Mode: {difficulty} Labyrinth</p>
        </div>

        {/* Results Matrix */}
        <div className="grid grid-cols-2 gap-3 text-left">
          <div className="p-4 rounded-2xl bg-cyan-50 border border-cyan-200 space-y-1">
            <div className="text-[11px] text-[#475569] uppercase font-bold">Total Score</div>
            <div className="text-2xl font-black text-[#0891B2] font-mono">{score} pts</div>
          </div>
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
            <div className="text-[11px] text-[#475569] uppercase font-bold">Keys Collected</div>
            <div className="text-2xl font-black text-[#16A34A] font-mono">
              {keysCollected} / {totalKeysNeeded}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 space-y-1">
            <div className="text-[11px] text-[#475569] uppercase font-bold">Time Taken</div>
            <div className="text-2xl font-black text-[#2563EB] font-mono">
              {Math.floor(totalTimeTaken / 60)}:
              {String(totalTimeTaken % 60).padStart(2, '0')}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-1">
            <div className="text-[11px] text-[#475569] uppercase font-bold">Phishing Mistakes</div>
            <div className="text-2xl font-black text-rose-600 font-mono">{mistakes}</div>
          </div>
        </div>

        {/* Educational Takeaways */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left space-y-2 text-xs">
          <div className="font-extrabold text-[#172554] flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>URL Safety Takeaways</span>
          </div>
          <ul className="space-y-1.5 text-slate-600 list-disc list-inside">
            <li>Check the exact domain name before entering credentials (.sbi vs .top).</li>
            <li>Government portals strictly use .gov.in domains, never commercial TLDs.</li>
            <li>Look out for character substitutions (like 0 for O or rn for m).</li>
          </ul>
        </div>

        {/* Buttons */}
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => startNewGame(difficulty)}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-extrabold shadow-md hover:brightness-110 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Play Again</span>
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

  // 4. ACTIVE PLAYABLE CYBER MAZE
  return (
    <div className="p-4 sm:p-6 space-y-4 max-w-4xl mx-auto select-none">
      {/* Top HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[#081028] border border-cyan-500/30 text-white shadow-md">
        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-1.5 text-amber-300">
            <Clock className="w-4 h-4 animate-spin" />
            <span>{secondsRemaining}s</span>
          </div>
          <div className="flex items-center gap-1 text-rose-400">
            <Shield className="w-4 h-4" />
            <span>Shields: {lives}</span>
          </div>
          <div className="flex items-center gap-1 text-amber-400">
            <Key className="w-4 h-4" />
            <span>
              Keys: {keysCollected}/{totalKeysNeeded}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-extrabold text-cyan-300 font-mono">
            Score: {score} pts
          </span>
          <button
            type="button"
            onClick={() => setGameState('tutorial')}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white cursor-pointer"
            title="How to Play"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Maze Stage & Interactive Canvas */}
      <div className="relative rounded-3xl overflow-hidden bg-[#060c22] border-2 border-cyan-400/40 p-4 shadow-2xl flex flex-col items-center">
        {/* The Maze Grid Container */}
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${gridSize}, minmax(0, 1fr))`,
            gap: '2px',
            width: '100%',
            maxWidth: '440px',
            aspectRatio: '1 / 1',
          }}
          className="bg-black/60 p-2 rounded-2xl border border-white/10"
        >
          {Array.from({ length: gridSize * gridSize }).map((_, idx) => {
            const x = idx % gridSize;
            const y = Math.floor(idx / gridSize);
            const isWall = wallsRef.current.has(`${x},${y}`);
            const isPlayer = playerPos.x === x && playerPos.y === y;
            const isKey = keyPositions.some((k) => k.x === x && k.y === y);
            const isExit = x === gridSize - 2 && y === gridSize - 2;
            const isGate = gatePositions.some((g) => g.x === x && g.y === y);
            const isGateUnlocked = unlockedGates.includes(`${x},${y}`);
            const isBot = botPos && botPos.x === x && botPos.y === y;

            return (
              <div
                key={idx}
                className={`relative rounded-md flex items-center justify-center transition-all ${
                  isWall
                    ? 'bg-blue-950/80 border border-blue-600/30'
                    : isExit
                    ? 'bg-emerald-500/30 border border-emerald-400'
                    : isGate
                    ? isGateUnlocked
                      ? 'bg-emerald-950/30 border border-emerald-500/40'
                      : 'bg-rose-950/40 border border-rose-500 animate-pulse'
                    : 'bg-[#09122c]/50'
                }`}
              >
                {isPlayer && (
                  <div className="w-5 h-5 rounded-full bg-cyan-400 shadow-[0_0_16px_#38bdf8] flex items-center justify-center text-[10px] font-black text-slate-950 animate-pulse z-20">
                    ▲
                  </div>
                )}
                {isBot && !isPlayer && (
                  <div className="w-4 h-4 rounded-full bg-rose-500 shadow-[0_0_12px_#f43f5e] flex items-center justify-center text-[9px] font-black text-white animate-bounce z-10">
                    👾
                  </div>
                )}
                {isKey && (
                  <Key className="w-3.5 h-3.5 text-amber-300 animate-bounce" />
                )}
                {isGate && !isGateUnlocked && !isPlayer && (
                  <Lock className="w-3 h-3 text-rose-400" />
                )}
                {isExit && !isPlayer && (
                  <ShieldCheck className="w-4 h-4 text-emerald-400 animate-pulse" />
                )}
              </div>
            );
          })}
        </div>

        {/* On-Screen D-Pad for Mobile & Quick Control */}
        <div className="mt-4 flex flex-col items-center gap-1.5">
          <button
            type="button"
            onClick={() => attemptMove(0, -1)}
            className="w-12 h-12 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 border border-cyan-400/30 text-white flex items-center justify-center cursor-pointer shadow-md"
            aria-label="Move Up"
          >
            <ArrowUp className="w-5 h-5 text-cyan-300" />
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => attemptMove(-1, 0)}
              className="w-12 h-12 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 border border-cyan-400/30 text-white flex items-center justify-center cursor-pointer shadow-md"
              aria-label="Move Left"
            >
              <ArrowLeft className="w-5 h-5 text-cyan-300" />
            </button>
            <div className="w-10 h-10 rounded-full bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-[10px] text-cyan-300 font-mono">
              DPAD
            </div>
            <button
              type="button"
              onClick={() => attemptMove(1, 0)}
              className="w-12 h-12 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 border border-cyan-400/30 text-white flex items-center justify-center cursor-pointer shadow-md"
              aria-label="Move Right"
            >
              <ArrowRight className="w-5 h-5 text-cyan-300" />
            </button>
          </div>
          <button
            type="button"
            onClick={() => attemptMove(0, 1)}
            className="w-12 h-12 rounded-xl bg-white/10 hover:bg-white/20 active:scale-95 border border-cyan-400/30 text-white flex items-center justify-center cursor-pointer shadow-md"
            aria-label="Move Down"
          >
            <ArrowDown className="w-5 h-5 text-cyan-300" />
          </button>
        </div>
      </div>

      {/* URL Inspection Terminal Modal (Triggers on Laser Gateways) */}
      {activeChallenge && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-[#09112a] border-2 border-cyan-400 p-6 space-y-4 shadow-[0_0_50px_rgba(6,182,212,0.4)] animate-fadeIn">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Globe className="w-5 h-5 text-cyan-400" />
                <h3 className="text-base font-extrabold text-white">
                  URL Terminal Gate Security Audit
                </h3>
              </div>
              <span className="text-xs font-mono text-cyan-300">Terminal #0{activeChallenge.id}</span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Laser barrier active! Select the <strong>Legitimate Official URL</strong> to disable the security lasers and pass through safely.
            </p>

            <div className="space-y-3 pt-1">
              {/* Option A */}
              <button
                type="button"
                onClick={() => handleSelectUrlPortal(true)}
                className="w-full p-3.5 rounded-2xl bg-slate-900 hover:bg-cyan-950/60 border border-cyan-500/40 text-left space-y-1 transition-all cursor-pointer group hover:scale-[1.01]"
              >
                <div className="text-[11px] font-bold text-cyan-300 group-hover:text-cyan-200">
                  Gateway Portal Alpha: {activeChallenge.legitBrand}
                </div>
                <div className="text-xs font-mono text-white break-all">
                  {activeChallenge.legitUrl}
                </div>
              </button>

              {/* Option B */}
              <button
                type="button"
                onClick={() => handleSelectUrlPortal(false)}
                className="w-full p-3.5 rounded-2xl bg-slate-900 hover:bg-rose-950/60 border border-rose-500/40 text-left space-y-1 transition-all cursor-pointer group hover:scale-[1.01]"
              >
                <div className="text-[11px] font-bold text-rose-300 group-hover:text-rose-200">
                  Gateway Portal Beta: {activeChallenge.fakeBrand}
                </div>
                <div className="text-xs font-mono text-white break-all">
                  {activeChallenge.fakeUrl}
                </div>
              </button>
            </div>

            {challengeResolved && (
              <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-400 text-xs font-bold text-emerald-200 flex items-center gap-2 animate-bounce">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Security Gate Disarmed! Safe passage granted (+35 pts).</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
