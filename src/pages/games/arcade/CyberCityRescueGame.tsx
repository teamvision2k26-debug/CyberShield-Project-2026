import React, { useEffect, useRef, useState, useCallback } from 'react';
import { arcadeSfx } from '../../../components/games/arcadeAudio';
import { Shield, Zap, Users, Heart, Sparkles, Building2 } from 'lucide-react';

interface CyberCityRescueGameProps {
  level: 1 | 2 | 3;
  isPaused: boolean;
  onScoreUpdate: (score: number) => void;
  onLivesUpdate: (lives: number) => void;
  onLevelComplete: (finalScore: number, stars: number) => void;
  onGameOver: (finalScore: number) => void;
}

interface Platform {
  x: number;
  y: number;
  w: number;
  h: number;
}

interface HostageCitizen {
  id: number;
  x: number;
  y: number;
  rescued: boolean;
  label: string;
}

interface HackTerminal {
  id: number;
  x: number;
  y: number;
  rebooted: boolean;
}

interface BugEnemy {
  id: number;
  x: number;
  y: number;
  vx: number;
  minX: number;
  maxX: number;
  alive: boolean;
}

interface LaserBullet {
  x: number;
  y: number;
  vx: number;
}

export const CyberCityRescueGame: React.FC<CyberCityRescueGameProps> = ({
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
  const [rescuedCount, setRescuedCount] = useState(0);
  const [totalCitizens, setTotalCitizens] = useState(level === 1 ? 2 : level === 2 ? 3 : 4);
  const [terminalsRebooted, setTerminalsRebooted] = useState(0);
  const [totalTerminals, setTotalTerminals] = useState(2);
  const [canInteract, setCanInteract] = useState(false);

  const scoreRef = useRef(0);
  const livesRef = useRef(3);

  // Player physics
  const playerRef = useRef({
    x: 40,
    y: 320,
    vx: 0,
    vy: 0,
    w: 20,
    h: 30,
    isGrounded: false,
    facing: 1 as -1 | 1,
  });

  const keysPressed = useRef<{
    left: boolean;
    right: boolean;
    jump: boolean;
    fire: boolean;
    interact: boolean;
  }>({
    left: false,
    right: false,
    jump: false,
    fire: false,
    interact: false,
  });

  // Level World entities
  const platformsRef = useRef<Platform[]>([]);
  const citizensRef = useRef<HostageCitizen[]>([]);
  const terminalsRef = useRef<HackTerminal[]>([]);
  const enemiesRef = useRef<BugEnemy[]>([]);
  const bulletsRef = useRef<LaserBullet[]>([]);
  const portalRef = useRef({ x: 580, y: 310, active: false });

  // Initialize level geometry
  const initLevel = useCallback(() => {
    // Ground
    const plats: Platform[] = [
      { x: 0, y: 360, w: 640, h: 40 }, // Ground
      { x: 100, y: 280, w: 120, h: 14 },
      { x: 270, y: 220, w: 130, h: 14 },
      { x: 440, y: 280, w: 120, h: 14 },
      { x: 180, y: 150, w: 140, h: 14 },
      { x: 380, y: 130, w: 120, h: 14 },
    ];
    platformsRef.current = plats;

    if (level === 1) {
      citizensRef.current = [
        { id: 1, x: 150, y: 250, rescued: false, label: 'Citizen' },
        { id: 2, x: 420, y: 100, rescued: false, label: 'Doctor' },
      ];
      terminalsRef.current = [
        { id: 1, x: 320, y: 190, rebooted: false },
        { id: 2, x: 480, y: 250, rebooted: false },
      ];
      enemiesRef.current = [
        { id: 1, x: 120, y: 335, vx: 50, minX: 80, maxX: 260, alive: true },
        { id: 2, x: 300, y: 335, vx: -60, minX: 250, maxX: 500, alive: true },
        { id: 3, x: 290, y: 195, vx: 45, minX: 270, maxX: 380, alive: true },
      ];
      setTotalCitizens(2);
      setTotalTerminals(2);
    } else if (level === 2) {
      citizensRef.current = [
        { id: 1, x: 140, y: 250, rescued: false, label: 'Nurse' },
        { id: 2, x: 230, y: 120, rescued: false, label: 'Analyst' },
        { id: 3, x: 480, y: 250, rescued: false, label: 'Engineer' },
      ];
      terminalsRef.current = [
        { id: 1, x: 300, y: 190, rebooted: false },
        { id: 2, x: 420, y: 100, rebooted: false },
      ];
      enemiesRef.current = [
        { id: 1, x: 100, y: 335, vx: 70, minX: 50, maxX: 280, alive: true },
        { id: 2, x: 380, y: 335, vx: -75, minX: 300, maxX: 560, alive: true },
        { id: 3, x: 190, y: 125, vx: 55, minX: 180, maxX: 300, alive: true },
        { id: 4, x: 450, y: 255, vx: -60, minX: 440, maxX: 540, alive: true },
      ];
      setTotalCitizens(3);
      setTotalTerminals(2);
    } else {
      citizensRef.current = [
        { id: 1, x: 130, y: 250, rescued: false, label: 'Scientist' },
        { id: 2, x: 220, y: 120, rescued: false, label: 'Mayor' },
        { id: 3, x: 420, y: 100, rescued: false, label: 'Agent' },
        { id: 4, x: 490, y: 250, rescued: false, label: 'Tech Lead' },
      ];
      terminalsRef.current = [
        { id: 1, x: 150, y: 330, rebooted: false },
        { id: 2, x: 310, y: 190, rebooted: false },
      ];
      enemiesRef.current = [
        { id: 1, x: 80, y: 335, vx: 80, minX: 40, maxX: 260, alive: true },
        { id: 2, x: 320, y: 335, vx: -85, minX: 250, maxX: 540, alive: true },
        { id: 3, x: 280, y: 195, vx: 60, minX: 270, maxX: 390, alive: true },
        { id: 4, x: 390, y: 105, vx: -65, minX: 380, maxX: 480, alive: true },
      ];
      setTotalCitizens(4);
      setTotalTerminals(2);
    }

    playerRef.current.x = 40;
    playerRef.current.y = 320;
    playerRef.current.vx = 0;
    playerRef.current.vy = 0;
    bulletsRef.current = [];
    setRescuedCount(0);
    setTerminalsRebooted(0);
  }, [level]);

  useEffect(() => {
    initLevel();
  }, [initLevel]);

  // Sync state
  useEffect(() => {
    onScoreUpdate(score);
  }, [score, onScoreUpdate]);

  useEffect(() => {
    onLivesUpdate(lives);
  }, [lives, onLivesUpdate]);

  // Fire laser
  const fireBullet = useCallback(() => {
    if (isPaused) return;
    arcadeSfx.laser();
    bulletsRef.current.push({
      x: playerRef.current.x + playerRef.current.facing * 14,
      y: playerRef.current.y + 12,
      vx: playerRef.current.facing * 420,
    });
  }, [isPaused]);

  // Interact (Rescue / Hack)
  const interact = useCallback(() => {
    if (isPaused) return;
    const px = playerRef.current.x;
    const py = playerRef.current.y;

    // Check citizens
    for (const c of citizensRef.current) {
      if (!c.rescued && Math.hypot(c.x - px, c.y - py) < 36) {
        arcadeSfx.missionComplete();
        c.rescued = true;
        scoreRef.current += 300;
        setScore(scoreRef.current);
        setRescuedCount((p) => p + 1);
        return;
      }
    }

    // Check terminals
    for (const t of terminalsRef.current) {
      if (!t.rebooted && Math.hypot(t.x - px, t.y - py) < 36) {
        arcadeSfx.shield();
        t.rebooted = true;
        scoreRef.current += 200;
        setScore(scoreRef.current);
        setTerminalsRebooted((p) => p + 1);
        return;
      }
    }
  }, [isPaused]);

  // Key controls
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        keysPressed.current.left = true;
        playerRef.current.facing = -1;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        keysPressed.current.right = true;
        playerRef.current.facing = 1;
      }
      if (
        (e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W' || e.key === ' ') &&
        playerRef.current.isGrounded
      ) {
        arcadeSfx.jump();
        playerRef.current.vy = -340;
        playerRef.current.isGrounded = false;
      }
      if (e.key === 'f' || e.key === 'F') {
        fireBullet();
      }
      if (e.key === 'e' || e.key === 'E') {
        interact();
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') keysPressed.current.left = false;
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') keysPressed.current.right = false;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [fireBullet, interact]);

  // Main game loop
  useEffect(() => {
    let animId = 0;
    let lastTime = performance.now();
    const gravity = 850;

    const loop = (now: number) => {
      animId = requestAnimationFrame(loop);
      if (isPaused) {
        lastTime = now;
        return;
      }

      const dt = Math.min(0.08, (now - lastTime) / 1000);
      lastTime = now;

      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const W = canvas.width;
      const H = canvas.height;

      // Player horizontal movement
      const moveSpeed = 160;
      if (keysPressed.current.left) {
        playerRef.current.vx = -moveSpeed;
      } else if (keysPressed.current.right) {
        playerRef.current.vx = moveSpeed;
      } else {
        playerRef.current.vx = 0;
      }

      // Apply gravity
      playerRef.current.vy += gravity * dt;

      // Tentative next positions
      let nextX = playerRef.current.x + playerRef.current.vx * dt;
      let nextY = playerRef.current.y + playerRef.current.vy * dt;

      // Platform collisions
      let grounded = false;
      const pW = playerRef.current.w;
      const pH = playerRef.current.h;

      for (const plat of platformsRef.current) {
        // Landing on top of platform
        if (
          playerRef.current.vy >= 0 &&
          playerRef.current.y + pH <= plat.y + 6 &&
          nextY + pH >= plat.y &&
          nextX + pW > plat.x &&
          nextX < plat.x + plat.w
        ) {
          nextY = plat.y - pH;
          playerRef.current.vy = 0;
          grounded = true;
        }
      }

      playerRef.current.isGrounded = grounded;
      playerRef.current.x = Math.max(0, Math.min(W - pW, nextX));
      playerRef.current.y = nextY;

      // Check proximity to citizen / terminal for interact prompt
      const px = playerRef.current.x;
      const py = playerRef.current.y;
      let nearInteractable = false;
      for (const c of citizensRef.current) {
        if (!c.rescued && Math.hypot(c.x - px, c.y - py) < 38) nearInteractable = true;
      }
      for (const t of terminalsRef.current) {
        if (!t.rebooted && Math.hypot(t.x - px, t.y - py) < 38) nearInteractable = true;
      }
      setCanInteract(nearInteractable);

      // Check portal activation
      const allRescued = citizensRef.current.every((c) => c.rescued);
      const allRebooted = terminalsRef.current.every((t) => t.rebooted);
      portalRef.current.active = allRescued && allRebooted;

      // Check portal reached
      if (portalRef.current.active) {
        const distPortal = Math.hypot(px - portalRef.current.x, py - portalRef.current.y);
        if (distPortal < 35) {
          arcadeSfx.levelUp();
          const stars = livesRef.current === 3 ? 3 : 2;
          onLevelComplete(scoreRef.current + 500, stars);
          return;
        }
      }

      // Update enemies
      for (const e of enemiesRef.current) {
        if (!e.alive) continue;
        e.x += e.vx * dt;
        if (e.x > e.maxX) {
          e.x = e.maxX;
          e.vx = -Math.abs(e.vx);
        } else if (e.x < e.minX) {
          e.x = e.minX;
          e.vx = Math.abs(e.vx);
        }

        // Enemy collision with player
        if (
          Math.abs(e.x - px) < 18 &&
          Math.abs(e.y - py) < 24
        ) {
          arcadeSfx.hit();
          livesRef.current -= 1;
          setLives(livesRef.current);
          playerRef.current.x = 40;
          playerRef.current.y = 320;
          playerRef.current.vy = 0;
          if (livesRef.current <= 0) {
            arcadeSfx.error();
            onGameOver(scoreRef.current);
            return;
          }
        }
      }

      // Update bullets
      const remainingBullets: LaserBullet[] = [];
      for (const b of bulletsRef.current) {
        b.x += b.vx * dt;

        let hit = false;
        for (const e of enemiesRef.current) {
          if (e.alive && Math.abs(e.x - b.x) < 16 && Math.abs(e.y - b.y) < 18) {
            e.alive = false;
            hit = true;
            arcadeSfx.explosion();
            scoreRef.current += 100;
            setScore(scoreRef.current);
            break;
          }
        }

        if (!hit && b.x > 0 && b.x < W) {
          remainingBullets.push(b);
        }
      }
      bulletsRef.current = remainingBullets;

      // RENDER
      ctx.clearRect(0, 0, W, H);

      // Cyber city night backdrop
      ctx.fillStyle = '#030718';
      ctx.fillRect(0, 0, W, H);

      // Distant city silhouette
      ctx.fillStyle = '#09132e';
      ctx.fillRect(40, 180, 50, 180);
      ctx.fillRect(120, 140, 60, 220);
      ctx.fillRect(220, 100, 70, 260);
      ctx.fillRect(340, 160, 60, 200);
      ctx.fillRect(440, 120, 80, 240);

      // Draw Platforms
      for (const plat of platformsRef.current) {
        ctx.fillStyle = '#0f1f45';
        ctx.fillRect(plat.x, plat.y, plat.w, plat.h);
        ctx.strokeStyle = '#06b6d4';
        ctx.lineWidth = 2;
        ctx.strokeRect(plat.x, plat.y, plat.w, plat.h);
      }

      // Draw Terminals
      for (const t of terminalsRef.current) {
        ctx.save();
        ctx.fillStyle = t.rebooted ? '#10b981' : '#f43f5e';
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = 10;
        ctx.fillRect(t.x - 8, t.y, 16, 20);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(t.rebooted ? 'OK' : 'HACK', t.x, t.y - 4);
        ctx.restore();
      }

      // Draw Hostage Citizens
      for (const c of citizensRef.current) {
        ctx.save();
        ctx.fillStyle = c.rescued ? '#38bdf8' : '#fbbf24';
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = 10;
        ctx.beginPath();
        ctx.arc(c.x, c.y + 6, 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillRect(c.x - 5, c.y + 14, 10, 14);

        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 8px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(c.rescued ? 'SAFE' : 'SOS', c.x, c.y - 4);
        ctx.restore();
      }

      // Draw Enemies (Bug Bots)
      for (const e of enemiesRef.current) {
        if (!e.alive) continue;
        ctx.save();
        ctx.fillStyle = '#f43f5e';
        ctx.shadowColor = '#f43f5e';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(e.x, e.y + 6, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw Bullets
      for (const b of bulletsRef.current) {
        ctx.save();
        ctx.fillStyle = '#38bdf8';
        ctx.shadowColor = '#38bdf8';
        ctx.shadowBlur = 8;
        ctx.fillRect(b.x - 4, b.y - 2, 8, 4);
        ctx.restore();
      }

      // Draw Extraction Portal
      const p = portalRef.current;
      ctx.save();
      ctx.fillStyle = p.active ? '#10b981' : '#475569';
      ctx.shadowColor = p.active ? '#10b981' : 'transparent';
      ctx.shadowBlur = p.active ? 16 : 0;
      ctx.fillRect(p.x - 14, p.y, 28, 45);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(p.active ? 'EVAC' : 'LOCKED', p.x, p.y - 6);
      ctx.restore();

      // Draw Agent Nova (Player)
      ctx.save();
      ctx.fillStyle = '#06b6d4';
      ctx.shadowColor = '#06b6d4';
      ctx.shadowBlur = 12;
      ctx.fillRect(playerRef.current.x, playerRef.current.y, pW, pH);

      // Visor
      ctx.fillStyle = '#ffffff';
      const eyeX =
        playerRef.current.facing === 1
          ? playerRef.current.x + 10
          : playerRef.current.x + 2;
      ctx.fillRect(eyeX, playerRef.current.y + 5, 8, 4);
      ctx.restore();
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [level, isPaused, onGameOver, onLevelComplete]);

  return (
    <div className="relative w-full flex flex-col items-center select-none">
      {/* City Rescue HUD */}
      <div className="w-full max-w-2xl px-4 py-2.5 rounded-2xl bg-[#09122e]/90 border border-sky-400/25 flex items-center justify-between mb-3 text-sm">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <Heart className="w-4 h-4 text-rose-400 fill-rose-400" />
            <span className="font-extrabold text-white font-mono">{lives}/3</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4 text-amber-400" />
            <span className="font-extrabold text-white font-mono">
              Rescued: {rescuedCount}/{totalCitizens}
            </span>
          </div>
          <div className="flex items-center gap-1.5">
            <Building2 className="w-4 h-4 text-emerald-400" />
            <span className="font-extrabold text-white font-mono">
              Rebooted: {terminalsRebooted}/{totalTerminals}
            </span>
          </div>
        </div>

        {canInteract && (
          <div className="px-3 py-1 rounded-xl bg-cyan-500 text-slate-950 font-extrabold text-xs animate-bounce">
            Press [E] to Rescue / Reboot
          </div>
        )}
      </div>

      {/* Canvas */}
      <div className="relative rounded-2xl border-2 border-sky-400/35 overflow-hidden shadow-[0_15px_60px_rgba(14,165,233,0.25)] bg-[#030718]">
        <canvas ref={canvasRef} width={640} height={400} className="w-full max-w-2xl h-auto block" />

        {/* Mobile Action Controls */}
        <div className="sm:hidden absolute bottom-3 inset-x-3 flex items-center justify-between">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onPointerDown={() => {
                keysPressed.current.left = true;
                playerRef.current.facing = -1;
              }}
              onPointerUp={() => {
                keysPressed.current.left = false;
              }}
              className="w-12 h-12 rounded-xl bg-sky-600/40 border border-sky-400 text-white font-bold flex items-center justify-center text-lg active:bg-sky-500"
            >
              ◀
            </button>
            <button
              type="button"
              onPointerDown={() => {
                keysPressed.current.right = true;
                playerRef.current.facing = 1;
              }}
              onPointerUp={() => {
                keysPressed.current.right = false;
              }}
              className="w-12 h-12 rounded-xl bg-sky-600/40 border border-sky-400 text-white font-bold flex items-center justify-center text-lg active:bg-sky-500"
            >
              ▶
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                if (playerRef.current.isGrounded) {
                  arcadeSfx.jump();
                  playerRef.current.vy = -340;
                  playerRef.current.isGrounded = false;
                }
              }}
              className="w-12 h-12 rounded-xl bg-purple-600/50 border border-purple-400 text-purple-200 font-bold flex items-center justify-center text-xs active:bg-purple-500"
            >
              JUMP
            </button>
            <button
              type="button"
              onClick={fireBullet}
              className="w-12 h-12 rounded-xl bg-cyan-600/50 border border-cyan-400 text-cyan-200 font-bold flex items-center justify-center text-xs active:bg-cyan-500"
            >
              FIRE
            </button>
            <button
              type="button"
              onClick={interact}
              className="w-12 h-12 rounded-xl bg-emerald-600/50 border border-emerald-400 text-emerald-200 font-bold flex items-center justify-center text-xs active:bg-emerald-500"
            >
              HACK
            </button>
          </div>
        </div>
      </div>

      <div className="mt-3 text-xs text-slate-400 flex items-center gap-2">
        <Sparkles className="w-3.5 h-3.5 text-sky-400" />
        <span>Controls: A/D to run · W/Space to Jump · F to Fire Blaster · E to Rescue Citizens</span>
      </div>
    </div>
  );
};
