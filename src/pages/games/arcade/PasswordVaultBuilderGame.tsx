import React, { useEffect, useRef, useState, useCallback } from 'react';
import { arcadeSfx } from '../../../components/games/arcadeAudio';
import { Shield, Lock, Zap, CheckCircle2, AlertTriangle, Key } from 'lucide-react';

interface PasswordVaultBuilderGameProps {
  level: 1 | 2 | 3;
  isPaused: boolean;
  onScoreUpdate: (score: number) => void;
  onLivesUpdate: (lives: number) => void;
  onLevelComplete: (finalScore: number, stars: number) => void;
  onGameOver: (finalScore: number) => void;
}

interface HackerDrill {
  id: number;
  x: number;
  y: number;
  speed: number;
  word: string;
  hp: number;
}

export const PasswordVaultBuilderGame: React.FC<PasswordVaultBuilderGameProps> = ({
  level,
  isPaused,
  onScoreUpdate,
  onLivesUpdate,
  onLevelComplete,
  onGameOver,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [score, setScore] = useState(0);
  const [vaultIntegrity, setVaultIntegrity] = useState(100);

  // 4 Chamber counts
  const targetPerChamber = level === 1 ? 2 : level === 2 ? 3 : 4; // Total = 8, 12, 16 chars
  const [uppercaseCount, setUppercaseCount] = useState(0);
  const [lowercaseCount, setLowercaseCount] = useState(0);
  const [numberCount, setNumberCount] = useState(0);
  const [symbolCount, setSymbolCount] = useState(0);
  const [mfaReady, setMfaReady] = useState(false);

  const scoreRef = useRef(0);
  const integrityRef = useRef(100);
  const drillsRef = useRef<HackerDrill[]>([]);
  const nextIdRef = useRef(1);
  const lastSpawnRef = useRef(0);

  // Sync score
  useEffect(() => {
    onScoreUpdate(score);
  }, [score, onScoreUpdate]);

  useEffect(() => {
    const livesEstimated = Math.max(0, Math.ceil(vaultIntegrity / 34));
    onLivesUpdate(livesEstimated);
  }, [vaultIntegrity, onLivesUpdate]);

  // Check MFA prime
  useEffect(() => {
    const isReady =
      uppercaseCount >= targetPerChamber &&
      lowercaseCount >= targetPerChamber &&
      numberCount >= targetPerChamber &&
      symbolCount >= targetPerChamber;
    setMfaReady(isReady);
  }, [uppercaseCount, lowercaseCount, numberCount, symbolCount, targetPerChamber]);

  // Add block to chamber
  const handleAddBlock = (type: 'upper' | 'lower' | 'num' | 'sym') => {
    if (isPaused) return;
    arcadeSfx.turretPlace();

    if (type === 'upper' && uppercaseCount < targetPerChamber) {
      setUppercaseCount((p) => p + 1);
    } else if (type === 'lower' && lowercaseCount < targetPerChamber) {
      setLowercaseCount((p) => p + 1);
    } else if (type === 'num' && numberCount < targetPerChamber) {
      setNumberCount((p) => p + 1);
    } else if (type === 'sym' && symbolCount < targetPerChamber) {
      setSymbolCount((p) => p + 1);
    }

    scoreRef.current += 75;
    setScore(scoreRef.current);
  };

  // Engage final lock
  const handleLockVault = () => {
    if (!mfaReady || isPaused) return;
    arcadeSfx.levelUp();
    const bonus = integrityRef.current * 10;
    const finalScore = scoreRef.current + 800 + bonus;
    const stars = integrityRef.current > 75 ? 3 : integrityRef.current > 40 ? 2 : 1;
    onLevelComplete(finalScore, stars);
  };

  // Canvas click to zap drills
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || isPaused) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const clickX = (e.clientX - rect.left) * scaleX;
    const clickY = (e.clientY - rect.top) * scaleY;

    // Check hit drills
    let hitAny = false;
    drillsRef.current = drillsRef.current.filter((drill) => {
      const dist = Math.hypot(drill.x - clickX, drill.y - clickY);
      if (dist < 35) {
        drill.hp -= 1;
        hitAny = true;
        if (drill.hp <= 0) {
          arcadeSfx.laser();
          scoreRef.current += 100;
          return false;
        }
      }
      return true;
    });

    if (hitAny) {
      setScore(scoreRef.current);
    }
  };

  // Game loop
  useEffect(() => {
    let animId = 0;
    let lastTime = performance.now();
    const spawnInterval = level === 1 ? 1600 : level === 2 ? 1200 : 900;

    const sampleWords = [
      'admin',
      '123456',
      'password',
      'qwerty',
      'welcome',
      'guest',
      'root',
      'shadow',
      'matrix',
      'crypto',
    ];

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

      // Spawn hacker drills
      if (now - lastSpawnRef.current > spawnInterval) {
        lastSpawnRef.current = now;
        const wIdx = Math.floor(Math.random() * sampleWords.length);
        const speed = level === 1 ? 65 : level === 2 ? 95 : 125;
        drillsRef.current.push({
          id: nextIdRef.current++,
          x: 60 + Math.random() * (W - 120),
          y: -20,
          speed,
          word: sampleWords[wIdx],
          hp: level === 3 ? 2 : 1,
        });
      }

      // Update drills
      const remaining: HackerDrill[] = [];
      const vaultY = H - 55;

      for (const d of drillsRef.current) {
        d.y += d.speed * dt;

        // Hit vault base
        if (d.y >= vaultY) {
          arcadeSfx.hit();
          integrityRef.current = Math.max(0, integrityRef.current - 18);
          setVaultIntegrity(integrityRef.current);
          if (integrityRef.current <= 0) {
            arcadeSfx.error();
            onGameOver(scoreRef.current);
            return;
          }
          continue;
        }

        remaining.push(d);
      }
      drillsRef.current = remaining;

      // RENDER
      ctx.clearRect(0, 0, W, H);

      // Cybersecurity grid background
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x < W; x += 35) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }

      // Draw hacker drill words descending
      for (const d of drillsRef.current) {
        ctx.save();
        ctx.translate(d.x, d.y);

        // Drill laser body
        ctx.fillStyle = d.hp > 1 ? '#e11d48' : '#f43f5e';
        ctx.shadowColor = '#f43f5e';
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.moveTo(-16, -14);
        ctx.lineTo(16, -14);
        ctx.lineTo(0, 16);
        ctx.closePath();
        ctx.fill();

        // Target dictionary label
        ctx.fillStyle = '#fecdd3';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(d.word, 0, -20);
        ctx.restore();
      }

      // Draw Vault Shield Base
      ctx.save();
      ctx.fillStyle = '#0b1329';
      ctx.fillRect(0, vaultY, W, H - vaultY);
      ctx.strokeStyle = integrityRef.current > 40 ? '#38bdf8' : '#f43f5e';
      ctx.lineWidth = 3;
      ctx.shadowColor = ctx.strokeStyle;
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(0, vaultY);
      ctx.lineTo(W, vaultY);
      ctx.stroke();

      // Laser grid shield sparks
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 12px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(
        `VAULT SHIELD INTEGRITY: ${integrityRef.current}% · TAP DRILLS TO DESTROY`,
        W / 2,
        vaultY + 32
      );
      ctx.restore();
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [level, isPaused, onGameOver]);

  const totalTargetChars = targetPerChamber * 4;
  const currentChars = uppercaseCount + lowercaseCount + numberCount + symbolCount;

  return (
    <div className="relative w-full flex flex-col items-center select-none">
      {/* Integrity & Entropy Progress Bar */}
      <div className="w-full max-w-2xl px-4 py-2.5 rounded-2xl bg-[#09122e]/90 border border-blue-400/25 flex items-center justify-between mb-3 text-sm">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <Shield className="w-4 h-4 text-cyan-400" />
            <span className="font-extrabold text-white font-mono">Integrity: {vaultIntegrity}%</span>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-slate-300">
            <Key className="w-3.5 h-3.5 text-amber-400" />
            <span>
              Length: {currentChars}/{totalTargetChars}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={handleLockVault}
          disabled={!mfaReady}
          className={`flex items-center gap-1.5 px-4 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer ${
            mfaReady
              ? 'bg-gradient-to-r from-emerald-400 to-cyan-500 text-slate-950 shadow-lg shadow-emerald-500/30 animate-bounce'
              : 'bg-slate-800/80 text-slate-400 opacity-60'
          }`}
        >
          <Lock className="w-3.5 h-3.5" />
          <span>{mfaReady ? 'ENGAGE MFA LOCK 🔓' : 'CHAMBERS INCOMPLETE'}</span>
        </button>
      </div>

      {/* Interactive Canvas Battlefield */}
      <div className="relative rounded-2xl border-2 border-blue-400/35 overflow-hidden shadow-[0_15px_60px_rgba(59,130,246,0.25)] bg-[#030617]">
        <canvas
          ref={canvasRef}
          width={640}
          height={330}
          onClick={handleCanvasClick}
          className="w-full max-w-2xl h-auto block cursor-crosshair touch-none"
        />
      </div>

      {/* 4 Chamber Construction Trays */}
      <div className="w-full max-w-2xl grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-3">
        {/* Uppercase */}
        <button
          type="button"
          onClick={() => handleAddBlock('upper')}
          disabled={uppercaseCount >= targetPerChamber}
          className={`p-3 rounded-xl border flex flex-col items-center gap-1 transition-all cursor-pointer ${
            uppercaseCount >= targetPerChamber
              ? 'bg-emerald-950/40 border-emerald-400/50 text-emerald-300'
              : 'bg-[#0a1330] border-cyan-400/30 text-white hover:border-cyan-300 hover:bg-[#101f4a]'
          }`}
        >
          <div className="text-xs font-bold uppercase tracking-wider text-cyan-300">Uppercase [A-Z]</div>
          <div className="font-mono text-sm font-extrabold">
            {uppercaseCount}/{targetPerChamber}
          </div>
          <div className="text-[10px] text-slate-400">+ Add Letter</div>
        </button>

        {/* Lowercase */}
        <button
          type="button"
          onClick={() => handleAddBlock('lower')}
          disabled={lowercaseCount >= targetPerChamber}
          className={`p-3 rounded-xl border flex flex-col items-center gap-1 transition-all cursor-pointer ${
            lowercaseCount >= targetPerChamber
              ? 'bg-emerald-950/40 border-emerald-400/50 text-emerald-300'
              : 'bg-[#0a1330] border-purple-400/30 text-white hover:border-purple-300 hover:bg-[#101f4a]'
          }`}
        >
          <div className="text-xs font-bold uppercase tracking-wider text-purple-300">Lowercase [a-z]</div>
          <div className="font-mono text-sm font-extrabold">
            {lowercaseCount}/{targetPerChamber}
          </div>
          <div className="text-[10px] text-slate-400">+ Add Letter</div>
        </button>

        {/* Numbers */}
        <button
          type="button"
          onClick={() => handleAddBlock('num')}
          disabled={numberCount >= targetPerChamber}
          className={`p-3 rounded-xl border flex flex-col items-center gap-1 transition-all cursor-pointer ${
            numberCount >= targetPerChamber
              ? 'bg-emerald-950/40 border-emerald-400/50 text-emerald-300'
              : 'bg-[#0a1330] border-amber-400/30 text-white hover:border-amber-300 hover:bg-[#101f4a]'
          }`}
        >
          <div className="text-xs font-bold uppercase tracking-wider text-amber-300">Numbers [0-9]</div>
          <div className="font-mono text-sm font-extrabold">
            {numberCount}/{targetPerChamber}
          </div>
          <div className="text-[10px] text-slate-400">+ Add Digit</div>
        </button>

        {/* Symbols */}
        <button
          type="button"
          onClick={() => handleAddBlock('sym')}
          disabled={symbolCount >= targetPerChamber}
          className={`p-3 rounded-xl border flex flex-col items-center gap-1 transition-all cursor-pointer ${
            symbolCount >= targetPerChamber
              ? 'bg-emerald-950/40 border-emerald-400/50 text-emerald-300'
              : 'bg-[#0a1330] border-rose-400/30 text-white hover:border-rose-300 hover:bg-[#101f4a]'
          }`}
        >
          <div className="text-xs font-bold uppercase tracking-wider text-rose-300">Symbols [!@#$]</div>
          <div className="font-mono text-sm font-extrabold">
            {symbolCount}/{targetPerChamber}
          </div>
          <div className="text-[10px] text-slate-400">+ Add Symbol</div>
        </button>
      </div>

      <div className="mt-3 text-xs text-slate-400 flex items-center gap-2">
        <Zap className="w-3.5 h-3.5 text-blue-400" />
        <span>Tap descending hacker drills to destroy them · Socket character blocks to prime MFA</span>
      </div>
    </div>
  );
};
