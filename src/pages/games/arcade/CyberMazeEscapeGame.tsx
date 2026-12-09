import React, { useEffect, useRef, useState, useCallback } from 'react';
import { arcadeSfx } from '../../../components/games/arcadeAudio';
import { Key, Compass, Shield, Heart, Zap } from 'lucide-react';

interface CyberMazeEscapeGameProps {
  level: 1 | 2 | 3;
  isPaused: boolean;
  onScoreUpdate: (score: number) => void;
  onLivesUpdate: (lives: number) => void;
  onLevelComplete: (finalScore: number, stars: number) => void;
  onGameOver: (finalScore: number) => void;
}

interface SentinelDrone {
  x: number;
  y: number;
  vx: number;
  vy: number;
  axis: 'x' | 'y';
  min: number;
  max: number;
}

export const CyberMazeEscapeGame: React.FC<CyberMazeEscapeGameProps> = ({
  level,
  isPaused,
  onScoreUpdate,
  onLivesUpdate,
  onLevelComplete,
  onGameOver,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [keysRemaining, setKeysRemaining] = useState(level === 1 ? 2 : level === 2 ? 3 : 4);
  const [totalKeys] = useState(level === 1 ? 2 : level === 2 ? 3 : 4);
  const [lasersDisarmed, setLasersDisarmed] = useState(false);
  const [timeLeft, setTimeLeft] = useState(level === 1 ? 60 : level === 2 ? 70 : 85);

  const scoreRef = useRef(0);
  const livesRef = useRef(3);
  const timeRef = useRef(level === 1 ? 60 : level === 2 ? 70 : 85);

  const playerRef = useRef({
    x: 40,
    y: 40,
    radius: 12,
    speed: 130,
    color: '#06b6d4',
  });

  const keysPressed = useRef<{ up: boolean; down: boolean; left: boolean; right: boolean }>({
    up: false,
    down: false,
    left: false,
    right: false,
  });

  // Maze definitions: 16 cols x 11 rows
  // 1 = Wall, 0 = Path, 2 = Key, 3 = Portal, 4 = Disarm Pad, 5 = Laser Gate
  const mapRef = useRef<number[][]>([]);
  const dronesRef = useRef<SentinelDrone[]>([]);
  const disarmTimerRef = useRef(0);

  // Initialize maze per level
  const initLevel = useCallback(() => {
    let rawMap: number[][];
    if (level === 1) {
      rawMap = [
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 2, 1],
        [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1],
        [1, 0, 1, 0, 0, 0, 1, 2, 1, 0, 0, 0, 1, 0, 0, 1],
        [1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1],
        [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
        [1, 1, 1, 0, 1, 1, 1, 5, 1, 0, 1, 1, 1, 1, 0, 1],
        [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 1],
        [1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 0, 1],
        [1, 4, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 1, 3, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      ];
      dronesRef.current = [
        { x: 360, y: 140, vx: 90, vy: 0, axis: 'x', min: 220, max: 540 },
      ];
    } else if (level === 2) {
      rawMap = [
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 0, 1, 2, 0, 1, 0, 0, 0, 1, 0, 2, 0, 1],
        [1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
        [1, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1],
        [1, 0, 1, 1, 1, 5, 1, 1, 1, 1, 5, 1, 1, 1, 0, 1],
        [1, 0, 0, 0, 1, 0, 0, 2, 0, 1, 0, 0, 0, 1, 0, 1],
        [1, 1, 1, 0, 1, 0, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1],
        [1, 4, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1],
        [1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 1, 1, 0, 1],
        [1, 0, 0, 0, 1, 0, 0, 0, 1, 4, 0, 0, 0, 0, 3, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      ];
      dronesRef.current = [
        { x: 180, y: 140, vx: 110, vy: 0, axis: 'x', min: 140, max: 320 },
        { x: 420, y: 260, vx: 0, vy: 100, axis: 'y', min: 140, max: 320 },
      ];
    } else {
      rawMap = [
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
        [1, 0, 0, 1, 2, 0, 1, 0, 0, 1, 0, 2, 0, 0, 0, 1],
        [1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 0, 1, 1, 1, 0, 1],
        [1, 0, 0, 0, 0, 0, 5, 0, 0, 5, 0, 0, 0, 1, 0, 1],
        [1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1, 0, 1],
        [1, 2, 0, 0, 1, 4, 0, 0, 0, 4, 1, 2, 0, 0, 0, 1],
        [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 0, 1],
        [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 1],
        [1, 1, 1, 1, 1, 0, 1, 0, 1, 1, 1, 1, 0, 1, 0, 1],
        [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 3, 1],
        [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      ];
      dronesRef.current = [
        { x: 140, y: 140, vx: 120, vy: 0, axis: 'x', min: 100, max: 260 },
        { x: 380, y: 140, vx: 0, vy: 110, axis: 'y', min: 80, max: 320 },
        { x: 260, y: 300, vx: -120, vy: 0, axis: 'x', min: 140, max: 480 },
      ];
    }

    mapRef.current = rawMap;
    playerRef.current.x = 55;
    playerRef.current.y = 55;
    let kCount = 0;
    rawMap.forEach((row) =>
      row.forEach((cell) => {
        if (cell === 2) kCount++;
      })
    );
    setKeysRemaining(kCount);
  }, [level]);

  useEffect(() => {
    initLevel();
  }, [initLevel]);

  // Sync to parent
  useEffect(() => {
    onScoreUpdate(score);
  }, [score, onScoreUpdate]);

  useEffect(() => {
    onLivesUpdate(lives);
  }, [lives, onLivesUpdate]);

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keysPressed.current.up = true;
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keysPressed.current.down = true;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysPressed.current.left = true;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysPressed.current.right = true;
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') keysPressed.current.up = false;
      if (e.key === 'ArrowDown' || e.key === 's' || e.key === 'S') keysPressed.current.down = false;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysPressed.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysPressed.current.right = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, []);

  // Main game loop
  useEffect(() => {
    let animId = 0;
    let lastTime = performance.now();

    const loop = (now: number) => {
      animId = requestAnimationFrame(loop);
      if (isPaused) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const W = canvas.width;
      const H = canvas.height;
      const cols = 16;
      const rows = 11;
      const cellW = W / cols;
      const cellH = H / rows;

      // Timer countdown
      timeRef.current -= dt;
      setTimeLeft(Math.max(0, Math.ceil(timeRef.current)));
      if (timeRef.current <= 0) {
        arcadeSfx.error();
        onGameOver(scoreRef.current);
        return;
      }

      // Laser disarm timer
      if (disarmTimerRef.current > 0) {
        disarmTimerRef.current -= dt;
        if (disarmTimerRef.current <= 0) {
          setLasersDisarmed(false);
        }
      }

      // Move player with collision
      let dx = 0;
      let dy = 0;
      if (keysPressed.current.up) dy -= 1;
      if (keysPressed.current.down) dy += 1;
      if (keysPressed.current.left) dx -= 1;
      if (keysPressed.current.right) dx += 1;

      if (dx !== 0 && dy !== 0) {
        dx *= 0.7071;
        dy *= 0.7071;
      }

      const moveStep = playerRef.current.speed * dt;
      const nextX = playerRef.current.x + dx * moveStep;
      const nextY = playerRef.current.y + dy * moveStep;
      const r = playerRef.current.radius;

      // Check wall collisions helper
      const isSolid = (px: number, py: number) => {
        const c = Math.floor(px / cellW);
        const rIdx = Math.floor(py / cellH);
        if (c < 0 || c >= cols || rIdx < 0 || rIdx >= rows) return true;
        const cell = mapRef.current[rIdx]?.[c];
        if (cell === 1) return true; // Wall
        if (cell === 5 && disarmTimerRef.current <= 0) return true; // Active laser
        return false;
      };

      // X movement check
      if (!isSolid(nextX - r, playerRef.current.y) && !isSolid(nextX + r, playerRef.current.y)) {
        playerRef.current.x = nextX;
      }
      // Y movement check
      if (!isSolid(playerRef.current.x, nextY - r) && !isSolid(playerRef.current.x, nextY + r)) {
        playerRef.current.y = nextY;
      }

      // Cell interaction
      const curCol = Math.floor(playerRef.current.x / cellW);
      const curRow = Math.floor(playerRef.current.y / cellH);
      const curCell = mapRef.current[curRow]?.[curCol];

      if (curCell === 2) {
        // Collect key
        arcadeSfx.coin();
        mapRef.current[curRow][curCol] = 0;
        scoreRef.current += 300;
        setScore(scoreRef.current);
        setKeysRemaining((prev) => Math.max(0, prev - 1));
      } else if (curCell === 4) {
        // Disarm laser pad
        arcadeSfx.shield();
        disarmTimerRef.current = 8;
        setLasersDisarmed(true);
        scoreRef.current += 100;
        setScore(scoreRef.current);
      } else if (curCell === 3) {
        // Portal exit!
        const remaining = mapRef.current.flat().filter((c) => c === 2).length;
        if (remaining === 0) {
          arcadeSfx.levelUp();
          const bonus = Math.round(timeRef.current * 15);
          const finalScore = scoreRef.current + bonus;
          const stars = timeRef.current > 25 && livesRef.current === 3 ? 3 : 2;
          onLevelComplete(finalScore, stars);
          return;
        }
      }

      // Update Sentinel Drones
      for (const d of dronesRef.current) {
        if (d.axis === 'x') {
          d.x += d.vx * dt;
          if (d.x > d.max) {
            d.x = d.max;
            d.vx = -Math.abs(d.vx);
          } else if (d.x < d.min) {
            d.x = d.min;
            d.vx = Math.abs(d.vx);
          }
        } else {
          d.y += d.vy * dt;
          if (d.y > d.max) {
            d.y = d.max;
            d.vy = -Math.abs(d.vy);
          } else if (d.y < d.min) {
            d.y = d.min;
            d.vy = Math.abs(d.vy);
          }
        }

        // Drone collision with player
        const dist = Math.hypot(playerRef.current.x - d.x, playerRef.current.y - d.y);
        if (dist < playerRef.current.radius + 14) {
          arcadeSfx.hit();
          livesRef.current -= 1;
          setLives(livesRef.current);
          playerRef.current.x = 55;
          playerRef.current.y = 55;
          if (livesRef.current <= 0) {
            onGameOver(scoreRef.current);
            return;
          }
        }
      }

      // RENDER
      ctx.clearRect(0, 0, W, H);

      // Render Maze Tiles
      for (let rIdx = 0; rIdx < rows; rIdx++) {
        for (let cIdx = 0; cIdx < cols; cIdx++) {
          const val = mapRef.current[rIdx]?.[cIdx];
          const x = cIdx * cellW;
          const y = rIdx * cellH;

          if (val === 1) {
            // Neon wall
            ctx.fillStyle = '#0f172a';
            ctx.fillRect(x, y, cellW, cellH);
            ctx.strokeStyle = '#38bdf8';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(x + 1, y + 1, cellW - 2, cellH - 2);
          } else if (val === 2) {
            // Encryption Key
            ctx.fillStyle = '#facc15';
            ctx.shadowColor = '#facc15';
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(x + cellW / 2, y + cellH / 2, 7, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillRect(x + cellW / 2 - 2, y + cellH / 2, 10, 4);
            ctx.shadowBlur = 0;
          } else if (val === 4) {
            // Disarm Pad
            ctx.fillStyle = disarmTimerRef.current > 0 ? '#10b981' : '#059669';
            ctx.fillRect(x + 6, y + 6, cellW - 12, cellH - 12);
            ctx.strokeStyle = '#34d399';
            ctx.strokeRect(x + 6, y + 6, cellW - 12, cellH - 12);
          } else if (val === 5) {
            // Laser Gate
            if (disarmTimerRef.current > 0) {
              ctx.strokeStyle = 'rgba(52, 211, 153, 0.4)';
              ctx.setLineDash([4, 4]);
              ctx.strokeRect(x + 2, y + cellH / 2 - 2, cellW - 4, 4);
              ctx.setLineDash([]);
            } else {
              ctx.fillStyle = '#ef4444';
              ctx.shadowColor = '#ef4444';
              ctx.shadowBlur = 12;
              ctx.fillRect(x + 2, y + cellH / 2 - 3, cellW - 4, 6);
              ctx.shadowBlur = 0;
            }
          } else if (val === 3) {
            // Gateway Core Exit
            const keysLeft = mapRef.current.flat().filter((c) => c === 2).length;
            ctx.fillStyle = keysLeft === 0 ? '#06b6d4' : '#475569';
            ctx.shadowColor = keysLeft === 0 ? '#06b6d4' : 'transparent';
            ctx.shadowBlur = keysLeft === 0 ? 15 : 0;
            ctx.beginPath();
            ctx.arc(x + cellW / 2, y + cellH / 2, cellW * 0.38, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.font = 'bold 10px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(keysLeft === 0 ? 'EXIT' : 'LOCK', x + cellW / 2, y + cellH / 2);
            ctx.shadowBlur = 0;
          }
        }
      }

      // Draw Sentinel Drones
      for (const d of dronesRef.current) {
        ctx.save();
        ctx.translate(d.x, d.y);
        ctx.fillStyle = '#f43f5e';
        ctx.shadowColor = '#f43f5e';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(0, 0, 11, 0, Math.PI * 2);
        ctx.fill();

        // Eye lens
        ctx.fillStyle = '#ffffff';
        ctx.beginPath();
        ctx.arc(0, 0, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw Cyber Bot Player
      ctx.save();
      ctx.translate(playerRef.current.x, playerRef.current.y);
      ctx.fillStyle = playerRef.current.color;
      ctx.shadowColor = '#22d3ee';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(0, 0, playerRef.current.radius, 0, Math.PI * 2);
      ctx.fill();

      // Bot visor
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-6, -4, 12, 5);
      ctx.restore();
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [level, isPaused, onGameOver, onLevelComplete]);

  return (
    <div className="relative w-full flex flex-col items-center select-none">
      {/* Maze HUD */}
      <div className="w-full max-w-2xl px-4 py-2.5 rounded-2xl bg-[#09122e]/90 border border-purple-400/25 flex items-center justify-between mb-3 text-sm">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <Heart className="w-4 h-4 text-rose-400 fill-rose-400" />
            <span className="font-extrabold text-white font-mono">{lives}/3</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Key className="w-4 h-4 text-amber-400" />
            <span className="font-bold text-amber-200 font-mono">
              Keys: {totalKeys - keysRemaining} / {totalKeys}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {lasersDisarmed && (
            <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 text-xs font-bold animate-pulse">
              <Shield className="w-3.5 h-3.5" />
              <span>Lasers Off</span>
            </div>
          )}
          <div className="px-3 py-1 rounded-xl bg-slate-800/80 border border-white/10 font-mono font-extrabold text-xs text-cyan-300">
            ⏱ {timeLeft}s
          </div>
        </div>
      </div>

      {/* Canvas */}
      <div className="relative rounded-2xl border-2 border-purple-400/35 overflow-hidden shadow-[0_15px_60px_rgba(168,85,247,0.25)] bg-[#030617]">
        <canvas ref={canvasRef} width={640} height={440} className="w-full max-w-2xl h-auto block" />

        {/* Mobile D-Pad */}
        <div className="sm:hidden absolute bottom-3 right-3 grid grid-cols-3 gap-1 w-36 h-36 p-1 rounded-2xl bg-black/50 backdrop-blur-md">
          <div />
          <button
            type="button"
            onPointerDown={() => {
              keysPressed.current.up = true;
            }}
            onPointerUp={() => {
              keysPressed.current.up = false;
            }}
            className="rounded-xl bg-purple-600/50 text-white font-bold flex items-center justify-center text-lg active:bg-purple-500"
          >
            ▲
          </button>
          <div />
          <button
            type="button"
            onPointerDown={() => {
              keysPressed.current.left = true;
            }}
            onPointerUp={() => {
              keysPressed.current.left = false;
            }}
            className="rounded-xl bg-purple-600/50 text-white font-bold flex items-center justify-center text-lg active:bg-purple-500"
          >
            ◀
          </button>
          <div />
          <button
            type="button"
            onPointerDown={() => {
              keysPressed.current.right = true;
            }}
            onPointerUp={() => {
              keysPressed.current.right = false;
            }}
            className="rounded-xl bg-purple-600/50 text-white font-bold flex items-center justify-center text-lg active:bg-purple-500"
          >
            ▶
          </button>
          <div />
          <button
            type="button"
            onPointerDown={() => {
              keysPressed.current.down = true;
            }}
            onPointerUp={() => {
              keysPressed.current.down = false;
            }}
            className="rounded-xl bg-purple-600/50 text-white font-bold flex items-center justify-center text-lg active:bg-purple-500"
          >
            ▼
          </button>
          <div />
        </div>
      </div>

      <div className="mt-3 text-xs text-slate-400 flex items-center gap-2">
        <Compass className="w-3.5 h-3.5 text-purple-400" />
        <span>Controls: Arrow Keys or WASD to navigate · Collect all keys to open the EXIT</span>
      </div>
    </div>
  );
};
