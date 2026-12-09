import React, { useEffect, useRef, useState, useCallback } from 'react';
import { arcadeSfx } from '../../../components/games/arcadeAudio';
import { Zap, Shield, Sparkles, Heart } from 'lucide-react';

interface VirusCatcherGameProps {
  level: 1 | 2 | 3;
  isPaused: boolean;
  onScoreUpdate: (score: number) => void;
  onLivesUpdate: (lives: number) => void;
  onLevelComplete: (finalScore: number, stars: number) => void;
  onGameOver: (finalScore: number) => void;
}

interface FallingItem {
  id: number;
  x: number;
  y: number;
  speed: number;
  size: number;
  type: 'data' | 'firewall' | 'virus' | 'ransomware';
  rotation: number;
  spin: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  alpha: number;
  size: number;
}

export const VirusCatcherGame: React.FC<VirusCatcherGameProps> = ({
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
  const [empCharge, setEmpCharge] = useState(0); // 0 - 100%
  const [combo, setCombo] = useState(0);
  const [hasShield, setHasShield] = useState(false);

  const targetScore = level === 1 ? 600 : level === 2 ? 1200 : 2000;

  // Refs for continuous loop
  const scoreRef = useRef(0);
  const livesRef = useRef(3);
  const empRef = useRef(0);
  const comboRef = useRef(0);
  const shieldRef = useRef(false);
  const shieldTimerRef = useRef(0);

  const paddleRef = useRef({
    x: 300,
    width: level === 3 ? 85 : 100,
    speed: 12,
    vx: 0,
  });

  const keysPressed = useRef<{ left: boolean; right: boolean }>({ left: false, right: false });
  const itemsRef = useRef<FallingItem[]>([]);
  const particlesRef = useRef<Particle[]>([]);
  const nextIdRef = useRef(1);
  const lastSpawnRef = useRef(0);

  // Sync state to parent
  useEffect(() => {
    onScoreUpdate(score);
  }, [score, onScoreUpdate]);

  useEffect(() => {
    onLivesUpdate(lives);
  }, [lives, onLivesUpdate]);

  const triggerEmp = useCallback(() => {
    if (empRef.current < 100 || isPaused) return;
    arcadeSfx.explosion();
    empRef.current = 0;
    setEmpCharge(0);

    // Blast all viruses and ransomware on screen
    let bonus = 0;
    const remaining: FallingItem[] = [];
    const canvas = canvasRef.current;
    if (!canvas) return;

    itemsRef.current.forEach((item) => {
      if (item.type === 'virus' || item.type === 'ransomware') {
        bonus += 50;
        // spawn particles
        for (let i = 0; i < 8; i++) {
          particlesRef.current.push({
            x: item.x,
            y: item.y,
            vx: (Math.random() - 0.5) * 6,
            vy: (Math.random() - 0.5) * 6,
            color: '#22d3ee',
            alpha: 1,
            size: 3 + Math.random() * 3,
          });
        }
      } else {
        remaining.push(item);
      }
    });

    itemsRef.current = remaining;
    scoreRef.current += bonus;
    setScore(scoreRef.current);
  }, [isPaused]);

  // Key controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysPressed.current.left = true;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysPressed.current.right = true;
      } else if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        triggerEmp();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysPressed.current.left = false;
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysPressed.current.right = false;
      }
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [triggerEmp]);

  // Canvas touch/mouse drag support
  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const pointerX = (e.clientX - rect.left) * scaleX;
    paddleRef.current.x = Math.max(
      paddleRef.current.width / 2,
      Math.min(canvas.width - paddleRef.current.width / 2, pointerX)
    );
  };

  // Main game loop
  useEffect(() => {
    let animId = 0;
    let lastTime = performance.now();

    const spawnInterval = level === 1 ? 950 : level === 2 ? 750 : 600;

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

      // Update paddle
      if (keysPressed.current.left) {
        paddleRef.current.x -= paddleRef.current.speed;
      }
      if (keysPressed.current.right) {
        paddleRef.current.x += paddleRef.current.speed;
      }
      paddleRef.current.x = Math.max(
        paddleRef.current.width / 2,
        Math.min(W - paddleRef.current.width / 2, paddleRef.current.x)
      );

      // Shield timer
      if (shieldRef.current) {
        shieldTimerRef.current -= dt;
        if (shieldTimerRef.current <= 0) {
          shieldRef.current = false;
          setHasShield(false);
        }
      }

      // Spawning
      if (now - lastSpawnRef.current > spawnInterval) {
        lastSpawnRef.current = now;

        const roll = Math.random();
        let type: FallingItem['type'] = 'data';
        if (roll < 0.35) type = 'virus';
        else if (roll < 0.55) type = 'data';
        else if (roll < 0.75) type = 'ransomware';
        else type = 'firewall';

        const speedBase = level === 1 ? 140 : level === 2 ? 190 : 250;
        itemsRef.current.push({
          id: nextIdRef.current++,
          x: 40 + Math.random() * (W - 80),
          y: -20,
          speed: speedBase + Math.random() * 60,
          size: type === 'firewall' ? 18 : 15,
          type,
          rotation: 0,
          spin: (Math.random() - 0.5) * 4,
        });
      }

      // Update items
      const paddleY = H - 35;
      const paddleW = paddleRef.current.width;
      const paddleX = paddleRef.current.x;

      const nextItems: FallingItem[] = [];

      for (const item of itemsRef.current) {
        item.y += item.speed * dt;
        item.rotation += item.spin * dt;

        // Collision with paddle
        const hitX = Math.abs(item.x - paddleX) < paddleW / 2 + item.size;
        const hitY = Math.abs(item.y - paddleY) < 18;

        if (hitX && hitY) {
          // Explode particles
          for (let i = 0; i < 7; i++) {
            particlesRef.current.push({
              x: item.x,
              y: item.y,
              vx: (Math.random() - 0.5) * 5,
              vy: (Math.random() - 0.5) * 5 - 2,
              color:
                item.type === 'data'
                  ? '#10b981'
                  : item.type === 'firewall'
                  ? '#38bdf8'
                  : item.type === 'virus'
                  ? '#22d3ee'
                  : '#f43f5e',
              alpha: 1,
              size: 2 + Math.random() * 3,
            });
          }

          if (item.type === 'data') {
            arcadeSfx.coin();
            comboRef.current++;
            setCombo(comboRef.current);
            const pts = 50 * (comboRef.current > 3 ? 2 : 1);
            scoreRef.current += pts;
            empRef.current = Math.min(100, empRef.current + 8);
          } else if (item.type === 'firewall') {
            arcadeSfx.shield();
            scoreRef.current += 100;
            shieldRef.current = true;
            shieldTimerRef.current = 5;
            setHasShield(true);
            empRef.current = Math.min(100, empRef.current + 15);
          } else if (item.type === 'virus') {
            arcadeSfx.laser();
            scoreRef.current += 40;
            empRef.current = Math.min(100, empRef.current + 10);
          } else if (item.type === 'ransomware') {
            if (shieldRef.current) {
              arcadeSfx.shield();
              scoreRef.current += 20;
            } else {
              arcadeSfx.hit();
              comboRef.current = 0;
              setCombo(0);
              livesRef.current = Math.max(0, livesRef.current - 1);
              setLives(livesRef.current);
              if (livesRef.current <= 0) {
                onGameOver(scoreRef.current);
                return;
              }
            }
          }

          setScore(scoreRef.current);
          setEmpCharge(empRef.current);
          continue;
        }

        // Missed bottom
        if (item.y > H + 25) {
          if (item.type === 'data') {
            comboRef.current = 0;
            setCombo(0);
          }
          continue;
        }

        nextItems.push(item);
      }

      itemsRef.current = nextItems;

      // Check level victory
      if (scoreRef.current >= targetScore) {
        arcadeSfx.levelUp();
        const stars = livesRef.current === 3 ? 3 : livesRef.current === 2 ? 2 : 1;
        onLevelComplete(scoreRef.current, stars);
        return;
      }

      // Update particles
      particlesRef.current.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.alpha -= dt * 1.8;
      });
      particlesRef.current = particlesRef.current.filter((p) => p.alpha > 0);

      // RENDER
      ctx.clearRect(0, 0, W, H);

      // Background grid
      ctx.strokeStyle = 'rgba(34, 211, 238, 0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y < H; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }

      // Draw items
      for (const item of itemsRef.current) {
        ctx.save();
        ctx.translate(item.x, item.y);
        ctx.rotate(item.rotation);

        if (item.type === 'data') {
          // Green diamond crystal
          ctx.fillStyle = '#10b981';
          ctx.shadowColor = '#10b981';
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.moveTo(0, -item.size);
          ctx.lineTo(item.size, 0);
          ctx.lineTo(0, item.size);
          ctx.lineTo(-item.size, 0);
          ctx.closePath();
          ctx.fill();
        } else if (item.type === 'firewall') {
          // Blue shield icon
          ctx.fillStyle = '#38bdf8';
          ctx.shadowColor = '#38bdf8';
          ctx.shadowBlur = 12;
          ctx.beginPath();
          ctx.arc(0, 0, item.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(-3, -8, 6, 16);
          ctx.fillRect(-8, -3, 16, 6);
        } else if (item.type === 'virus') {
          // Spiky red/violet virus
          ctx.fillStyle = '#a855f7';
          ctx.shadowColor = '#a855f7';
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(0, 0, item.size * 0.7, 0, Math.PI * 2);
          ctx.fill();
          // spikes
          for (let a = 0; a < 6; a++) {
            const rad = (a * Math.PI) / 3;
            ctx.beginPath();
            ctx.moveTo(Math.cos(rad) * item.size * 0.7, Math.sin(rad) * item.size * 0.7);
            ctx.lineTo(Math.cos(rad) * item.size * 1.3, Math.sin(rad) * item.size * 1.3);
            ctx.strokeStyle = '#c084fc';
            ctx.lineWidth = 3;
            ctx.stroke();
          }
        } else {
          // Crimson ransomware bomb
          ctx.fillStyle = '#f43f5e';
          ctx.shadowColor = '#f43f5e';
          ctx.shadowBlur = 14;
          ctx.beginPath();
          ctx.arc(0, 0, item.size, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 12px monospace';
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText('!', 0, 0);
        }
        ctx.restore();
      }

      // Draw particles
      for (const p of particlesRef.current) {
        ctx.save();
        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw Antivirus Catcher Paddle
      ctx.save();
      const pX = paddleRef.current.x;
      const pY = paddleY;
      const halfW = paddleRef.current.width / 2;

      // Glow beam
      const grad = ctx.createLinearGradient(pX - halfW, pY, pX + halfW, pY);
      grad.addColorStop(0, '#06b6d4');
      grad.addColorStop(0.5, '#3b82f6');
      grad.addColorStop(1, '#a855f7');

      ctx.fillStyle = grad;
      ctx.shadowColor = shieldRef.current ? '#38bdf8' : '#06b6d4';
      ctx.shadowBlur = shieldRef.current ? 22 : 12;

      // Catcher vessel curve
      ctx.beginPath();
      ctx.roundRect(pX - halfW, pY - 8, paddleRef.current.width, 16, 8);
      ctx.fill();

      // Scoop horns
      ctx.fillStyle = '#e0f2fe';
      ctx.fillRect(pX - halfW, pY - 18, 8, 12);
      ctx.fillRect(pX + halfW - 8, pY - 18, 8, 12);

      // Core energy light
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(pX, pY, 5, 0, Math.PI * 2);
      ctx.fill();

      // Active shield bubble
      if (shieldRef.current) {
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.7)';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(pX, pY, halfW + 10, Math.PI, 0);
        ctx.stroke();
      }
      ctx.restore();
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [level, isPaused, targetScore, onGameOver, onLevelComplete]);

  return (
    <div className="relative w-full flex flex-col items-center select-none">
      {/* Real-time Arcade HUD Bar */}
      <div className="w-full max-w-2xl px-4 py-2.5 rounded-2xl bg-[#09122e]/90 border border-cyan-400/25 flex items-center justify-between mb-3 text-sm">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <Heart className="w-4 h-4 text-rose-400 fill-rose-400" />
            <span className="font-extrabold text-white font-mono">{lives}/3</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-400 uppercase font-bold">Target:</span>
            <span className="font-extrabold text-cyan-300 font-mono">
              {score} / {targetScore}
            </span>
          </div>
          {combo > 1 && (
            <div className="px-2 py-0.5 rounded-md bg-amber-500/20 border border-amber-400/40 text-amber-300 font-mono font-bold text-xs animate-pulse">
              {combo}x Combo!
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          {hasShield && (
            <div className="flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-sky-500/20 border border-sky-400/40 text-sky-200 text-xs font-bold">
              <Shield className="w-3.5 h-3.5" />
              <span>Shield Active</span>
            </div>
          )}
          <button
            type="button"
            onClick={triggerEmp}
            disabled={empCharge < 100}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
              empCharge >= 100
                ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 shadow-lg shadow-cyan-500/30 animate-bounce'
                : 'bg-slate-800/80 text-slate-400 opacity-60'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>EMP {empCharge}%</span>
          </button>
        </div>
      </div>

      {/* Arcade Canvas Screen */}
      <div className="relative rounded-2xl border-2 border-cyan-400/35 overflow-hidden shadow-[0_15px_60px_rgba(6,182,212,0.25)] bg-[#030718]">
        <canvas
          ref={canvasRef}
          width={640}
          height={440}
          onPointerMove={handlePointerMove}
          className="w-full max-w-2xl h-auto block cursor-ew-resize touch-none"
        />

        {/* Mobile Touch Control Overlay Buttons */}
        <div className="sm:hidden absolute bottom-2 inset-x-2 flex items-center justify-between pointer-events-auto">
          <button
            type="button"
            onPointerDown={() => {
              keysPressed.current.left = true;
            }}
            onPointerUp={() => {
              keysPressed.current.left = false;
            }}
            className="w-16 h-12 rounded-xl bg-cyan-600/30 border border-cyan-400/40 text-white font-extrabold active:bg-cyan-500/50 flex items-center justify-center text-lg"
          >
            ◀
          </button>
          <button
            type="button"
            onClick={triggerEmp}
            disabled={empCharge < 100}
            className="px-4 h-12 rounded-xl bg-purple-600/40 border border-purple-400/40 text-purple-200 font-extrabold active:bg-purple-500/60 flex items-center justify-center text-xs"
          >
            EMP BURST
          </button>
          <button
            type="button"
            onPointerDown={() => {
              keysPressed.current.right = true;
            }}
            onPointerUp={() => {
              keysPressed.current.right = false;
            }}
            className="w-16 h-12 rounded-xl bg-cyan-600/30 border border-cyan-400/40 text-white font-extrabold active:bg-cyan-500/50 flex items-center justify-center text-lg"
          >
            ▶
          </button>
        </div>
      </div>

      <div className="mt-3 text-xs text-slate-400 flex items-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
        <span>Controls: Arrow Keys / A-D to glide · Spacebar or button for EMP Blast</span>
      </div>
    </div>
  );
};
