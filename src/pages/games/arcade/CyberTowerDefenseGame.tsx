import React, { useEffect, useRef, useState, useCallback } from 'react';
import { arcadeSfx } from '../../../components/games/arcadeAudio';
import { Shield, Zap, Flame, Snowflake, Server, Heart } from 'lucide-react';

interface CyberTowerDefenseGameProps {
  level: 1 | 2 | 3;
  isPaused: boolean;
  onScoreUpdate: (score: number) => void;
  onLivesUpdate: (lives: number) => void;
  onLevelComplete: (finalScore: number, stars: number) => void;
  onGameOver: (finalScore: number) => void;
}

type TowerType = 'firewall' | 'pulsar' | 'vpn';

interface TowerNode {
  id: number;
  x: number;
  y: number;
  tower: {
    type: TowerType;
    level: number;
    range: number;
    damage: number;
    fireRate: number; // shots per sec
    lastShot: number;
  } | null;
}

interface ThreatEnemy {
  id: number;
  hp: number;
  maxHp: number;
  speed: number;
  waypointIdx: number;
  x: number;
  y: number;
  isSlowed: boolean;
  slowTimer: number;
  type: 'adware' | 'spyware' | 'boss';
  reward: number;
}

interface Projectile {
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  vx: number;
  vy: number;
  damage: number;
  type: TowerType;
}

export const CyberTowerDefenseGame: React.FC<CyberTowerDefenseGameProps> = ({
  level,
  isPaused,
  onScoreUpdate,
  onLivesUpdate,
  onLevelComplete,
  onGameOver,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [score, setScore] = useState(0);
  const [serverHealth, setServerHealth] = useState(100);
  const [cyberBytes, setCyberBytes] = useState(level === 1 ? 300 : level === 2 ? 350 : 420);
  const [selectedTowerType, setSelectedTowerType] = useState<TowerType>('firewall');
  const [currentWave, setCurrentWave] = useState(1);
  const totalWaves = level === 1 ? 3 : level === 2 ? 4 : 5;

  const scoreRef = useRef(0);
  const serverHpRef = useRef(100);
  const bytesRef = useRef(level === 1 ? 300 : level === 2 ? 350 : 420);
  const waveRef = useRef(1);

  // Highway Waypoints (from entrance to server)
  const waypoints = [
    { x: 30, y: 80 },
    { x: 190, y: 80 },
    { x: 190, y: 220 },
    { x: 360, y: 220 },
    { x: 360, y: 110 },
    { x: 520, y: 110 },
    { x: 520, y: 340 },
    { x: 610, y: 340 }, // Server location
  ];

  // Grid node coordinates beside highway
  const [nodes, setNodes] = useState<TowerNode[]>([
    { id: 1, x: 110, y: 140, tower: null },
    { id: 2, x: 260, y: 140, tower: null },
    { id: 3, x: 280, y: 290, tower: null },
    { id: 4, x: 440, y: 180, tower: null },
    { id: 5, x: 440, y: 280, tower: null },
    { id: 6, x: 580, y: 230, tower: null },
  ]);

  const enemiesRef = useRef<ThreatEnemy[]>([]);
  const projectilesRef = useRef<Projectile[]>([]);
  const nextEnemyIdRef = useRef(1);
  const waveEnemiesSpawnedRef = useRef(0);
  const totalEnemiesPerWaveRef = useRef(8 + level * 2);
  const lastSpawnRef = useRef(0);

  // Sync state
  useEffect(() => {
    onScoreUpdate(score);
  }, [score, onScoreUpdate]);

  useEffect(() => {
    const livesMapped = Math.max(0, Math.ceil(serverHealth / 34));
    onLivesUpdate(livesMapped);
  }, [serverHealth, onLivesUpdate]);

  // Click canvas to place tower
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || isPaused) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const clickX = (e.clientX - rect.left) * scaleX;
    const clickY = (e.clientY - rect.top) * scaleY;

    // Check click on node
    setNodes((prevNodes) =>
      prevNodes.map((n) => {
        const dist = Math.hypot(n.x - clickX, n.y - clickY);
        if (dist < 26) {
          if (!n.tower) {
            const cost = selectedTowerType === 'firewall' ? 100 : selectedTowerType === 'pulsar' ? 175 : 120;
            if (bytesRef.current >= cost) {
              arcadeSfx.turretPlace();
              bytesRef.current -= cost;
              setCyberBytes(bytesRef.current);
              return {
                ...n,
                tower: {
                  type: selectedTowerType,
                  level: 1,
                  range: selectedTowerType === 'firewall' ? 120 : selectedTowerType === 'pulsar' ? 95 : 105,
                  damage: selectedTowerType === 'firewall' ? 25 : selectedTowerType === 'pulsar' ? 45 : 10,
                  fireRate: selectedTowerType === 'firewall' ? 2.2 : selectedTowerType === 'pulsar' ? 1.0 : 1.5,
                  lastShot: 0,
                },
              };
            } else {
              arcadeSfx.error();
            }
          }
        }
        return n;
      })
    );
  };

  // Main loop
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

      // Spawn enemies in wave
      if (waveEnemiesSpawnedRef.current < totalEnemiesPerWaveRef.current) {
        if (now - lastSpawnRef.current > 1400) {
          lastSpawnRef.current = now;
          waveEnemiesSpawnedRef.current++;

          const isBoss = waveRef.current === totalWaves && waveEnemiesSpawnedRef.current === totalEnemiesPerWaveRef.current;
          const isFast = Math.random() < 0.4 && !isBoss;

          enemiesRef.current.push({
            id: nextEnemyIdRef.current++,
            hp: isBoss ? 450 : isFast ? 50 : 90 + waveRef.current * 15,
            maxHp: isBoss ? 450 : isFast ? 50 : 90 + waveRef.current * 15,
            speed: isBoss ? 35 : isFast ? 80 : 50,
            waypointIdx: 0,
            x: waypoints[0].x,
            y: waypoints[0].y,
            isSlowed: false,
            slowTimer: 0,
            type: isBoss ? 'boss' : isFast ? 'spyware' : 'adware',
            reward: isBoss ? 150 : isFast ? 35 : 25,
          });
        }
      }

      // Update enemies along path
      const activeEnemies: ThreatEnemy[] = [];
      for (const e of enemiesRef.current) {
        if (e.isSlowed) {
          e.slowTimer -= dt;
          if (e.slowTimer <= 0) e.isSlowed = false;
        }

        const targetWp = waypoints[e.waypointIdx + 1];
        if (targetWp) {
          const dx = targetWp.x - e.x;
          const dy = targetWp.y - e.y;
          const dist = Math.hypot(dx, dy);
          const currentSpeed = (e.isSlowed ? e.speed * 0.55 : e.speed) * dt;

          if (dist <= currentSpeed) {
            e.x = targetWp.x;
            e.y = targetWp.y;
            e.waypointIdx++;
            if (e.waypointIdx >= waypoints.length - 1) {
              // Reached Server!
              arcadeSfx.hit();
              serverHpRef.current = Math.max(0, serverHpRef.current - (e.type === 'boss' ? 40 : 15));
              setServerHealth(serverHpRef.current);
              if (serverHpRef.current <= 0) {
                arcadeSfx.error();
                onGameOver(scoreRef.current);
                return;
              }
              continue;
            }
          } else {
            e.x += (dx / dist) * currentSpeed;
            e.y += (dy / dist) * currentSpeed;
          }
          activeEnemies.push(e);
        }
      }
      enemiesRef.current = activeEnemies;

      // Towers attack nearest enemies
      nodes.forEach((n) => {
        if (!n.tower) return;
        const t = n.tower;
        if (now - t.lastShot > 1000 / t.fireRate) {
          // Find target within range
          let target: ThreatEnemy | null = null;
          let maxProg = -1;
          for (const e of enemiesRef.current) {
            const dist = Math.hypot(e.x - n.x, e.y - n.y);
            if (dist <= t.range && e.waypointIdx > maxProg) {
              maxProg = e.waypointIdx;
              target = e;
            }
          }

          if (target) {
            t.lastShot = now;
            arcadeSfx.laser();
            projectilesRef.current.push({
              x: n.x,
              y: n.y,
              targetX: target.x,
              targetY: target.y,
              vx: (target.x - n.x) * 4.5,
              vy: (target.y - n.y) * 4.5,
              damage: t.damage,
              type: t.type,
            });
          }
        }
      });

      // Update projectiles
      const activeProj: Projectile[] = [];
      for (const p of projectilesRef.current) {
        p.x += p.vx * dt;
        p.y += p.vy * dt;

        let hit = false;
        for (const e of enemiesRef.current) {
          const dist = Math.hypot(e.x - p.x, e.y - p.y);
          if (dist < 18) {
            hit = true;
            e.hp -= p.damage;
            if (p.type === 'vpn') {
              e.isSlowed = true;
              e.slowTimer = 3;
            }

            if (e.hp <= 0) {
              arcadeSfx.explosion();
              scoreRef.current += e.reward * 4;
              bytesRef.current += e.reward;
              setScore(scoreRef.current);
              setCyberBytes(bytesRef.current);
            }
            break;
          }
        }

        if (!hit && p.x > 0 && p.x < W && p.y > 0 && p.y < H) {
          activeProj.push(p);
        }
      }
      projectilesRef.current = activeProj;
      enemiesRef.current = enemiesRef.current.filter((e) => e.hp > 0);

      // Check next wave or victory
      if (
        waveEnemiesSpawnedRef.current >= totalEnemiesPerWaveRef.current &&
        enemiesRef.current.length === 0
      ) {
        if (waveRef.current < totalWaves) {
          waveRef.current++;
          setCurrentWave(waveRef.current);
          waveEnemiesSpawnedRef.current = 0;
          totalEnemiesPerWaveRef.current = 8 + waveRef.current * 3;
          bytesRef.current += 120;
          setCyberBytes(bytesRef.current);
          arcadeSfx.coin();
        } else {
          // Victory!
          arcadeSfx.missionComplete();
          const stars = serverHpRef.current >= 80 ? 3 : serverHpRef.current >= 50 ? 2 : 1;
          const finalScore = scoreRef.current + serverHpRef.current * 10;
          onLevelComplete(finalScore, stars);
          return;
        }
      }

      // RENDER
      ctx.clearRect(0, 0, W, H);

      // Draw Highway Path
      ctx.save();
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.4)';
      ctx.lineWidth = 32;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      waypoints.forEach((wp, idx) => {
        if (idx === 0) ctx.moveTo(wp.x, wp.y);
        else ctx.lineTo(wp.x, wp.y);
      });
      ctx.stroke();

      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 26;
      ctx.stroke();
      ctx.restore();

      // Draw Central Server at end
      const serverPos = waypoints[waypoints.length - 1];
      ctx.save();
      ctx.fillStyle = serverHpRef.current > 40 ? '#10b981' : '#f43f5e';
      ctx.shadowColor = ctx.fillStyle;
      ctx.shadowBlur = 12;
      ctx.fillRect(serverPos.x - 16, serverPos.y - 18, 32, 36);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(`${serverHpRef.current}%`, serverPos.x, serverPos.y + 4);
      ctx.restore();

      // Draw Tower Nodes
      nodes.forEach((n) => {
        ctx.save();
        ctx.translate(n.x, n.y);
        if (n.tower) {
          ctx.fillStyle =
            n.tower.type === 'firewall'
              ? '#ef4444'
              : n.tower.type === 'pulsar'
              ? '#a855f7'
              : '#06b6d4';
          ctx.shadowColor = ctx.fillStyle;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.arc(0, 0, 15, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(0, 0, 5, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.5)';
          ctx.lineWidth = 2;
          ctx.setLineDash([3, 3]);
          ctx.beginPath();
          ctx.arc(0, 0, 16, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.restore();
      });

      // Draw Projectiles
      for (const p of projectilesRef.current) {
        ctx.save();
        ctx.fillStyle =
          p.type === 'firewall' ? '#f43f5e' : p.type === 'pulsar' ? '#c084fc' : '#38bdf8';
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw Enemies
      for (const e of enemiesRef.current) {
        ctx.save();
        ctx.translate(e.x, e.y);

        // Body
        ctx.fillStyle = e.type === 'boss' ? '#dc2626' : e.type === 'spyware' ? '#f59e0b' : '#a855f7';
        ctx.shadowColor = ctx.fillStyle;
        ctx.shadowBlur = 10;
        const radius = e.type === 'boss' ? 18 : 10;
        ctx.beginPath();
        ctx.arc(0, 0, radius, 0, Math.PI * 2);
        ctx.fill();

        // HP bar above
        ctx.fillStyle = '#334155';
        ctx.fillRect(-12, -radius - 7, 24, 4);
        ctx.fillStyle = '#22c55e';
        const hpPct = Math.max(0, e.hp / e.maxHp);
        ctx.fillRect(-12, -radius - 7, 24 * hpPct, 4);
        ctx.restore();
      }
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [level, isPaused, nodes, totalWaves, waypoints, onGameOver, onLevelComplete]);

  return (
    <div className="relative w-full flex flex-col items-center select-none">
      {/* Tower Defense HUD */}
      <div className="w-full max-w-2xl px-4 py-2.5 rounded-2xl bg-[#09122e]/90 border border-emerald-400/25 flex items-center justify-between mb-3 text-sm">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <Server className="w-4 h-4 text-emerald-400" />
            <span className="font-extrabold text-white font-mono">Server HP: {serverHealth}%</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Zap className="w-4 h-4 text-cyan-400" />
            <span className="font-extrabold text-cyan-300 font-mono">{cyberBytes} Bytes</span>
          </div>
        </div>

        <div className="px-3 py-1 rounded-xl bg-slate-800/80 border border-white/10 font-mono font-extrabold text-xs text-white">
          Wave {currentWave}/{totalWaves}
        </div>
      </div>

      {/* Canvas */}
      <div className="relative rounded-2xl border-2 border-emerald-400/35 overflow-hidden shadow-[0_15px_60px_rgba(16,185,129,0.25)] bg-[#030718]">
        <canvas
          ref={canvasRef}
          width={640}
          height={380}
          onClick={handleCanvasClick}
          className="w-full max-w-2xl h-auto block cursor-pointer touch-none"
        />
      </div>

      {/* Tower Selector Tray */}
      <div className="w-full max-w-2xl grid grid-cols-3 gap-3 mt-3">
        <button
          type="button"
          onClick={() => setSelectedTowerType('firewall')}
          className={`p-2.5 rounded-xl border flex items-center gap-2.5 cursor-pointer transition-all ${
            selectedTowerType === 'firewall'
              ? 'bg-rose-950/40 border-rose-400 text-white shadow-md shadow-rose-500/20'
              : 'bg-[#0a1330] border-white/10 text-slate-300'
          }`}
        >
          <Flame className="w-5 h-5 text-rose-400 shrink-0" />
          <div className="text-left">
            <div className="text-xs font-bold text-white">Firewall Blaster</div>
            <div className="text-[11px] text-cyan-300 font-mono">100 Bytes · Fast Darts</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setSelectedTowerType('pulsar')}
          className={`p-2.5 rounded-xl border flex items-center gap-2.5 cursor-pointer transition-all ${
            selectedTowerType === 'pulsar'
              ? 'bg-purple-950/40 border-purple-400 text-white shadow-md shadow-purple-500/20'
              : 'bg-[#0a1330] border-white/10 text-slate-300'
          }`}
        >
          <Zap className="w-5 h-5 text-purple-400 shrink-0" />
          <div className="text-left">
            <div className="text-xs font-bold text-white">Antivirus Pulsar</div>
            <div className="text-[11px] text-cyan-300 font-mono">175 Bytes · Area Splash</div>
          </div>
        </button>

        <button
          type="button"
          onClick={() => setSelectedTowerType('vpn')}
          className={`p-2.5 rounded-xl border flex items-center gap-2.5 cursor-pointer transition-all ${
            selectedTowerType === 'vpn'
              ? 'bg-cyan-950/40 border-cyan-400 text-white shadow-md shadow-cyan-500/20'
              : 'bg-[#0a1330] border-white/10 text-slate-300'
          }`}
        >
          <Snowflake className="w-5 h-5 text-cyan-400 shrink-0" />
          <div className="text-left">
            <div className="text-xs font-bold text-white">VPN Ice Trap</div>
            <div className="text-[11px] text-cyan-300 font-mono">120 Bytes · Slows 50%</div>
          </div>
        </button>
      </div>
    </div>
  );
};
