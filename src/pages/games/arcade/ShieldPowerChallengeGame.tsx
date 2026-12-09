import React, { useEffect, useRef, useState, useCallback } from 'react';
import { arcadeSfx } from '../../../components/games/arcadeAudio';
import { Shield, Zap, Crosshair, Heart, Sparkles } from 'lucide-react';

interface ShieldPowerChallengeGameProps {
  level: 1 | 2 | 3;
  isPaused: boolean;
  onScoreUpdate: (score: number) => void;
  onLivesUpdate: (lives: number) => void;
  onLevelComplete: (finalScore: number, stars: number) => void;
  onGameOver: (finalScore: number) => void;
}

interface InboundThreat {
  id: number;
  x: number;
  y: number;
  angle: number;
  speed: number;
  type: 'missile' | 'laser' | 'data';
}

export const ShieldPowerChallengeGame: React.FC<ShieldPowerChallengeGameProps> = ({
  level,
  isPaused,
  onScoreUpdate,
  onLivesUpdate,
  onLevelComplete,
  onGameOver,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [score, setScore] = useState(0);
  const [coreHealth, setCoreHealth] = useState(100);
  const [empCharge, setEmpCharge] = useState(0);

  const targetScore = level === 1 ? 900 : level === 2 ? 1700 : 2600;

  const scoreRef = useRef(0);
  const healthRef = useRef(100);
  const empRef = useRef(0);

  // Shield angle in radians
  const shieldAngleRef = useRef(0);
  const shieldArcRef = useRef(Math.PI * 0.42); // ~75 degrees coverage

  const threatsRef = useRef<InboundThreat[]>([]);
  const nextIdRef = useRef(1);
  const lastSpawnRef = useRef(0);

  // Sync state
  useEffect(() => {
    onScoreUpdate(score);
  }, [score, onScoreUpdate]);

  useEffect(() => {
    const livesEstimated = Math.max(0, Math.ceil(coreHealth / 34));
    onLivesUpdate(livesEstimated);
  }, [coreHealth, onLivesUpdate]);

  const triggerMegaBlast = useCallback(() => {
    if (empRef.current < 100 || isPaused) return;
    arcadeSfx.explosion();
    empRef.current = 0;
    setEmpCharge(0);

    const bonus = threatsRef.current.length * 50;
    scoreRef.current += bonus + 200;
    setScore(scoreRef.current);
    threatsRef.current = [];
  }, [isPaused]);

  // Aiming via pointer
  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const px = (e.clientX - rect.left) * scaleX;
    const py = (e.clientY - rect.top) * scaleY;

    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    shieldAngleRef.current = Math.atan2(py - cy, px - cx);
  };

  // Keyboard rotation controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        shieldAngleRef.current -= 0.25;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        shieldAngleRef.current += 0.25;
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        triggerMegaBlast();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triggerMegaBlast]);

  // Main loop
  useEffect(() => {
    let animId = 0;
    let lastTime = performance.now();
    const spawnInterval = level === 1 ? 1100 : level === 2 ? 800 : 550;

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
      const cx = W / 2;
      const cy = H / 2;
      const shieldRadius = 75;
      const coreRadius = 26;

      // Spawn threats from perimeter
      if (now - lastSpawnRef.current > spawnInterval) {
        lastSpawnRef.current = now;
        const angle = Math.random() * Math.PI * 2;
        const spawnDist = Math.max(W, H) * 0.65;
        const roll = Math.random();
        const type = roll < 0.2 ? 'data' : roll < 0.6 ? 'missile' : 'laser';
        const speed = level === 1 ? 110 : level === 2 ? 160 : 210;

        threatsRef.current.push({
          id: nextIdRef.current++,
          x: cx + Math.cos(angle) * spawnDist,
          y: cy + Math.sin(angle) * spawnDist,
          angle,
          speed,
          type,
        });
      }

      // Update threats
      const remaining: InboundThreat[] = [];
      const sAngle = shieldAngleRef.current;
      const sArc = shieldArcRef.current;

      for (const t of threatsRef.current) {
        const dx = cx - t.x;
        const dy = cy - t.y;
        const dist = Math.hypot(dx, dy);

        if (dist > 0) {
          t.x += (dx / dist) * t.speed * dt;
          t.y += (dy / dist) * t.speed * dt;
        }

        // Check shield collision (around shieldRadius)
        const curDist = Math.hypot(t.x - cx, t.y - cy);
        if (Math.abs(curDist - shieldRadius) < 14) {
          const tAngle = Math.atan2(t.y - cy, t.x - cx);
          let diff = Math.abs(tAngle - sAngle);
          while (diff > Math.PI) diff = Math.abs(diff - Math.PI * 2);

          if (diff <= sArc / 2) {
            // Blocked by shield!
            if (t.type === 'data') {
              arcadeSfx.coin();
              scoreRef.current += 100;
              empRef.current = Math.min(100, empRef.current + 18);
            } else {
              arcadeSfx.shield();
              scoreRef.current += 50;
              empRef.current = Math.min(100, empRef.current + 10);
            }
            setScore(scoreRef.current);
            setEmpCharge(empRef.current);
            continue; // threat destroyed
          }
        }

        // Hit Core
        if (curDist <= coreRadius) {
          if (t.type === 'data') {
            arcadeSfx.coin();
            scoreRef.current += 50;
            setScore(scoreRef.current);
          } else {
            arcadeSfx.hit();
            healthRef.current = Math.max(0, healthRef.current - 15);
            setCoreHealth(healthRef.current);
            if (healthRef.current <= 0) {
              arcadeSfx.error();
              onGameOver(scoreRef.current);
              return;
            }
          }
          continue;
        }

        remaining.push(t);
      }
      threatsRef.current = remaining;

      // Check level victory
      if (scoreRef.current >= targetScore) {
        arcadeSfx.missionComplete();
        const stars = healthRef.current >= 80 ? 3 : healthRef.current >= 50 ? 2 : 1;
        onLevelComplete(scoreRef.current, stars);
        return;
      }

      // RENDER
      ctx.clearRect(0, 0, W, H);

      // Radar rings
      ctx.strokeStyle = 'rgba(236, 72, 153, 0.12)';
      ctx.lineWidth = 1;
      [80, 140, 200, 260].forEach((r) => {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      });

      // Draw Center Core
      ctx.save();
      ctx.fillStyle = healthRef.current > 40 ? '#06b6d4' : '#ef4444';
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 18;
      ctx.beginPath();
      ctx.arc(cx, cy, coreRadius, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${healthRef.current}%`, cx, cy);
      ctx.restore();

      // Draw Orbiting Shield Arc
      ctx.save();
      ctx.strokeStyle = '#ec4899';
      ctx.lineWidth = 8;
      ctx.lineCap = 'round';
      ctx.shadowColor = '#ec4899';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(cx, cy, shieldRadius, sAngle - sArc / 2, sAngle + sArc / 2);
      ctx.stroke();
      ctx.restore();

      // Draw Inbound Threats
      for (const t of threatsRef.current) {
        ctx.save();
        ctx.translate(t.x, t.y);
        if (t.type === 'data') {
          ctx.fillStyle = '#10b981';
          ctx.shadowColor = '#10b981';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(0, 0, 7, 0, Math.PI * 2);
          ctx.fill();
        } else if (t.type === 'missile') {
          ctx.fillStyle = '#f43f5e';
          ctx.shadowColor = '#f43f5e';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(0, 0, 8, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = '#a855f7';
          ctx.shadowColor = '#a855f7';
          ctx.shadowBlur = 12;
          ctx.fillRect(-6, -6, 12, 12);
        }
        ctx.restore();
      }
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [level, isPaused, targetScore, onGameOver, onLevelComplete]);

  return (
    <div className="relative w-full flex flex-col items-center select-none">
      {/* 360 HUD */}
      <div className="w-full max-w-2xl px-4 py-2.5 rounded-2xl bg-[#09122e]/90 border border-pink-400/25 flex items-center justify-between mb-3 text-sm">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <Heart className="w-4 h-4 text-rose-400 fill-rose-400" />
            <span className="font-extrabold text-white font-mono">Core: {coreHealth}%</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-400 uppercase font-bold">Score:</span>
            <span className="font-extrabold text-pink-300 font-mono">
              {score} / {targetScore}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={triggerMegaBlast}
          disabled={empCharge < 100}
          className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
            empCharge >= 100
              ? 'bg-gradient-to-r from-pink-500 to-rose-600 text-white shadow-lg shadow-pink-500/30 animate-pulse'
              : 'bg-slate-800/80 text-slate-400 opacity-60'
          }`}
        >
          <Zap className="w-3.5 h-3.5" />
          <span>MEGA-PURGE {empCharge}%</span>
        </button>
      </div>

      {/* Canvas */}
      <div className="relative rounded-2xl border-2 border-pink-400/35 overflow-hidden shadow-[0_15px_60px_rgba(236,72,153,0.25)] bg-[#030718]">
        <canvas
          ref={canvasRef}
          width={640}
          height={420}
          onPointerMove={handlePointerMove}
          className="w-full max-w-2xl h-auto block cursor-crosshair touch-none"
        />

        {/* Mobile Rotation Buttons */}
        <div className="sm:hidden absolute bottom-3 inset-x-4 flex items-center justify-between">
          <button
            type="button"
            onPointerDown={() => {
              shieldAngleRef.current -= 0.35;
            }}
            className="w-16 h-12 rounded-xl bg-pink-600/40 border border-pink-400 text-white font-bold flex items-center justify-center text-lg active:bg-pink-500"
          >
            ↺
          </button>
          <button
            type="button"
            onClick={triggerMegaBlast}
            disabled={empCharge < 100}
            className="px-6 h-12 rounded-xl bg-rose-600/40 border border-rose-400 text-rose-200 font-bold flex items-center gap-1 text-xs active:bg-rose-500"
          >
            MEGA-PURGE
          </button>
          <button
            type="button"
            onPointerDown={() => {
              shieldAngleRef.current += 0.35;
            }}
            className="w-16 h-12 rounded-xl bg-pink-600/40 border border-pink-400 text-white font-bold flex items-center justify-center text-lg active:bg-pink-500"
          >
            ↻
          </button>
        </div>
      </div>

      <div className="mt-3 text-xs text-slate-400 flex items-center gap-2">
        <Crosshair className="w-3.5 h-3.5 text-pink-400" />
        <span>Move pointer or Left/Right arrows to rotate shield · Spacebar for Mega-Purge</span>
      </div>
    </div>
  );
};
