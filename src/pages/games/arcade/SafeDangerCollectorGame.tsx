import React, { useEffect, useRef, useState, useCallback } from 'react';
import { arcadeSfx } from '../../../components/games/arcadeAudio';
import { Shield, Zap, Heart, AlertTriangle, ArrowUp } from 'lucide-react';

interface SafeDangerCollectorGameProps {
  level: 1 | 2 | 3;
  isPaused: boolean;
  onScoreUpdate: (score: number) => void;
  onLivesUpdate: (lives: number) => void;
  onLevelComplete: (finalScore: number, stars: number) => void;
  onGameOver: (finalScore: number) => void;
}

interface HighwayItem {
  id: number;
  lane: 0 | 1 | 2;
  y: number;
  type: 'safe_2fa' | 'safe_key' | 'safe_lock' | 'danger_phish' | 'danger_bomb' | 'danger_laser';
}

export const SafeDangerCollectorGame: React.FC<SafeDangerCollectorGameProps> = ({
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
  const [hasShieldBubble, setHasShieldBubble] = useState(false);
  const [safeStreak, setSafeStreak] = useState(0);

  const targetScore = level === 1 ? 1000 : level === 2 ? 1800 : 2800;

  const scoreRef = useRef(0);
  const livesRef = useRef(3);
  const streakRef = useRef(0);
  const shieldRef = useRef(false);

  // Player state
  const playerRef = useRef({
    lane: 1 as 0 | 1 | 2,
    y: 350,
    isJumping: false,
    jumpY: 0,
    jumpTimer: 0,
  });

  const itemsRef = useRef<HighwayItem[]>([]);
  const nextIdRef = useRef(1);
  const lastSpawnRef = useRef(0);

  // Sync state
  useEffect(() => {
    onScoreUpdate(score);
  }, [score, onScoreUpdate]);

  useEffect(() => {
    onLivesUpdate(lives);
  }, [lives, onLivesUpdate]);

  const switchLane = useCallback((dir: -1 | 1) => {
    arcadeSfx.slide();
    const cur = playerRef.current.lane;
    const next = Math.max(0, Math.min(2, cur + dir)) as 0 | 1 | 2;
    playerRef.current.lane = next;
  }, []);

  const jump = useCallback(() => {
    if (playerRef.current.isJumping) return;
    arcadeSfx.jump();
    playerRef.current.isJumping = true;
    playerRef.current.jumpTimer = 0.55; // jump duration
  }, []);

  // Controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') switchLane(-1);
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') switchLane(1);
      if (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') {
        e.preventDefault();
        jump();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [switchLane, jump]);

  // Main loop
  useEffect(() => {
    let animId = 0;
    let lastTime = performance.now();
    const speed = level === 1 ? 260 : level === 2 ? 340 : 420;
    const spawnInterval = level === 1 ? 850 : level === 2 ? 650 : 500;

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
      const laneXs = [W * 0.23, W * 0.5, W * 0.77];

      // Jump physics
      if (playerRef.current.isJumping) {
        playerRef.current.jumpTimer -= dt;
        const progress = (0.55 - playerRef.current.jumpTimer) / 0.55;
        playerRef.current.jumpY = Math.sin(progress * Math.PI) * 45;
        if (playerRef.current.jumpTimer <= 0) {
          playerRef.current.isJumping = false;
          playerRef.current.jumpY = 0;
        }
      }

      // Spawning
      if (now - lastSpawnRef.current > spawnInterval) {
        lastSpawnRef.current = now;
        const lane = Math.floor(Math.random() * 3) as 0 | 1 | 2;
        const roll = Math.random();
        let type: HighwayItem['type'] = 'safe_2fa';
        if (roll < 0.25) type = 'safe_2fa';
        else if (roll < 0.5) type = 'safe_key';
        else if (roll < 0.75) type = 'danger_phish';
        else if (roll < 0.9) type = 'danger_bomb';
        else type = 'danger_laser';

        itemsRef.current.push({
          id: nextIdRef.current++,
          lane,
          y: -30,
          type,
        });
      }

      // Update items & collision
      const remaining: HighwayItem[] = [];
      const pLane = playerRef.current.lane;
      const pY = playerRef.current.y;
      const isAirborne = playerRef.current.jumpY > 20;

      for (const item of itemsRef.current) {
        item.y += speed * dt;

        // Collision check
        const inSameLane = item.lane === pLane;
        const hitY = Math.abs(item.y - pY) < 24;

        if (inSameLane && hitY) {
          const isSafe = item.type.startsWith('safe');
          const isLaser = item.type === 'danger_laser';

          if (isLaser && isAirborne) {
            // Cleared laser by jumping!
            arcadeSfx.shield();
            scoreRef.current += 150;
            setScore(scoreRef.current);
            continue;
          }

          if (isSafe) {
            arcadeSfx.coin();
            const pts = item.type === 'safe_2fa' ? 100 : item.type === 'safe_key' ? 120 : 150;
            scoreRef.current += pts;
            streakRef.current++;
            setSafeStreak(streakRef.current);

            if (streakRef.current >= 3 && !shieldRef.current) {
              arcadeSfx.shield();
              shieldRef.current = true;
              setHasShieldBubble(true);
            }
          } else {
            if (shieldRef.current) {
              arcadeSfx.shield();
              shieldRef.current = false;
              setHasShieldBubble(false);
              streakRef.current = 0;
              setSafeStreak(0);
            } else {
              arcadeSfx.hit();
              livesRef.current -= 1;
              setLives(livesRef.current);
              streakRef.current = 0;
              setSafeStreak(0);
              if (livesRef.current <= 0) {
                onGameOver(scoreRef.current);
                return;
              }
            }
          }

          setScore(scoreRef.current);
          continue;
        }

        if (item.y < H + 40) {
          remaining.push(item);
        }
      }
      itemsRef.current = remaining;

      // Check level victory
      if (scoreRef.current >= targetScore) {
        arcadeSfx.missionComplete();
        const stars = livesRef.current === 3 ? 3 : livesRef.current === 2 ? 2 : 1;
        onLevelComplete(scoreRef.current, stars);
        return;
      }

      // RENDER
      ctx.clearRect(0, 0, W, H);

      // Highway Lanes
      ctx.fillStyle = '#060c24';
      ctx.fillRect(0, 0, W, H);

      // Lane dividers
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.25)';
      ctx.lineWidth = 3;
      ctx.setLineDash([16, 16]);
      ctx.beginPath();
      ctx.moveTo(W * 0.36, 0);
      ctx.lineTo(W * 0.36, H);
      ctx.moveTo(W * 0.64, 0);
      ctx.lineTo(W * 0.64, H);
      ctx.stroke();
      ctx.setLineDash([]);

      // Outer highway barriers
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(W * 0.08, 0);
      ctx.lineTo(W * 0.08, H);
      ctx.moveTo(W * 0.92, 0);
      ctx.lineTo(W * 0.92, H);
      ctx.stroke();

      // Draw Items
      for (const item of itemsRef.current) {
        const ix = laneXs[item.lane];
        ctx.save();
        ctx.translate(ix, item.y);

        if (item.type === 'safe_2fa') {
          // Blue 2FA Lock
          ctx.fillStyle = '#38bdf8';
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(0, 0, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 10px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('2FA', 0, 0);
        } else if (item.type === 'safe_key') {
          // Green Encryption Key
          ctx.fillStyle = '#10b981';
          ctx.shadowColor = '#10b981';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(0, 0, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 12px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🔑', 0, 0);
        } else if (item.type === 'danger_phish') {
          // Orange Phishing Hook
          ctx.fillStyle = '#f97316';
          ctx.shadowColor = '#f97316';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(0, 0, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 11px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('🎣', 0, 0);
        } else if (item.type === 'danger_bomb') {
          // Crimson Trojan Bomb
          ctx.fillStyle = '#ef4444';
          ctx.shadowColor = '#ef4444';
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.arc(0, 0, 14, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 11px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('💣', 0, 0);
        } else {
          // Floor Laser Beam across lane
          ctx.fillStyle = '#f43f5e';
          ctx.shadowColor = '#f43f5e';
          ctx.shadowBlur = 16;
          ctx.fillRect(-W * 0.11, -4, W * 0.22, 8);
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 8px monospace';
          ctx.textAlign = 'center';
          ctx.fillText('JUMP!', 0, -8);
        }
        ctx.restore();
      }

      // Draw Hovercraft Player
      const px = laneXs[playerRef.current.lane];
      const py = playerRef.current.y - playerRef.current.jumpY;

      ctx.save();
      ctx.translate(px, py);

      // Shield bubble
      if (shieldRef.current) {
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 14;
        ctx.beginPath();
        ctx.arc(0, 0, 26, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Hovercraft shape
      ctx.fillStyle = '#06b6d4';
      ctx.shadowColor = '#06b6d4';
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.lineTo(16, 16);
      ctx.lineTo(0, 10);
      ctx.lineTo(-16, 16);
      ctx.closePath();
      ctx.fill();

      // Thrust flame
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(-6, 12);
      ctx.lineTo(0, 22 + Math.random() * 6);
      ctx.lineTo(6, 12);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [level, isPaused, targetScore, onGameOver, onLevelComplete]);

  return (
    <div className="relative w-full flex flex-col items-center select-none">
      {/* Highway HUD */}
      <div className="w-full max-w-2xl px-4 py-2.5 rounded-2xl bg-[#09122e]/90 border border-amber-400/25 flex items-center justify-between mb-3 text-sm">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <Heart className="w-4 h-4 text-rose-400 fill-rose-400" />
            <span className="font-extrabold text-white font-mono">{lives}/3</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-400 uppercase font-bold">Goal:</span>
            <span className="font-extrabold text-amber-300 font-mono">
              {score} / {targetScore}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {hasShieldBubble && (
            <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-sky-500/20 border border-sky-400/40 text-sky-200 text-xs font-bold animate-pulse">
              <Shield className="w-3.5 h-3.5" />
              <span>Shield Active</span>
            </div>
          )}
          <div className="px-3 py-1 rounded-xl bg-slate-800/80 border border-white/10 font-mono font-extrabold text-xs text-amber-300">
            Streak: {safeStreak}
          </div>
        </div>
      </div>

      {/* Canvas */}
      <div className="relative rounded-2xl border-2 border-amber-400/35 overflow-hidden shadow-[0_15px_60px_rgba(245,158,11,0.25)] bg-[#030617]">
        <canvas ref={canvasRef} width={640} height={420} className="w-full max-w-2xl h-auto block" />

        {/* Mobile Lane & Jump Controls */}
        <div className="sm:hidden absolute bottom-3 inset-x-4 flex items-center justify-between">
          <button
            type="button"
            onClick={() => switchLane(-1)}
            className="w-16 h-12 rounded-xl bg-amber-600/40 border border-amber-400 text-white font-bold flex items-center justify-center text-lg active:bg-amber-500"
          >
            ◀
          </button>
          <button
            type="button"
            onClick={jump}
            className="px-6 h-12 rounded-xl bg-cyan-600/40 border border-cyan-400 text-cyan-200 font-bold flex items-center gap-1 active:bg-cyan-500 text-xs"
          >
            <ArrowUp className="w-4 h-4" /> JUMP
          </button>
          <button
            type="button"
            onClick={() => switchLane(1)}
            className="w-16 h-12 rounded-xl bg-amber-600/40 border border-amber-400 text-white font-bold flex items-center justify-center text-lg active:bg-amber-500"
          >
            ▶
          </button>
        </div>
      </div>

      <div className="mt-3 text-xs text-slate-400 flex items-center gap-2">
        <Zap className="w-3.5 h-3.5 text-amber-400" />
        <span>Controls: Left/Right to change lanes · Up Arrow or Space to JUMP over lasers</span>
      </div>
    </div>
  );
};
