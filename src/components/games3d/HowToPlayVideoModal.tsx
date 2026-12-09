import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
  CheckCircle2,
  Gamepad2,
} from 'lucide-react';
import {
  CYBER_GAMES_CATALOG,
  GAME_TUTORIALS,
  type CyberGamePageId,
} from '../../data/cyberGamesData';
import { cyber3dAudio } from './audio3d';

interface HowToPlayVideoModalProps {
  gameId: CyberGamePageId | null;
  onClose: () => void;
  onPlayNow?: (gameId: CyberGamePageId) => void;
}

function drawRoundedBox(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function drawKeyCap(
  ctx: CanvasRenderingContext2D,
  label: string,
  x: number,
  y: number,
  w: number,
  h: number,
  active: boolean,
  accent: string
) {
  ctx.save();
  ctx.fillStyle = active ? accent : 'rgba(15, 23, 42, 0.9)';
  ctx.strokeStyle = active ? '#ffffff' : 'rgba(148, 163, 184, 0.45)';
  ctx.lineWidth = active ? 2.5 : 1.5;
  drawRoundedBox(ctx, x, y, w, h, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = active ? '#040817' : '#e2e8f0';
  ctx.font = 'bold 12px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + w / 2, y + h / 2);
  ctx.restore();
}

export const HowToPlayVideoModal: React.FC<HowToPlayVideoModalProps> = ({
  gameId,
  onClose,
  onPlayNow,
}) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [progressPct, setProgressPct] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const progressRef = useRef(0);
  const lastChapterRef = useRef(-1);

  const tutorial = gameId ? GAME_TUTORIALS[gameId] : null;
  const meta = useMemo(
    () => (gameId ? CYBER_GAMES_CATALOG.find((g) => g.id === gameId) || null : null),
    [gameId]
  );

  // Reset timeline whenever gameId changes
  useEffect(() => {
    progressRef.current = 0;
    lastChapterRef.current = -1;
    setProgressPct(0);
    setIsPlaying(true);
  }, [gameId]);

  // Escape key closes modal
  useEffect(() => {
    if (!gameId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying((p) => !p);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [gameId, onClose]);

  const activeChapterIdx = useMemo(() => {
    if (!tutorial) return 0;
    const idx = tutorial.chapters.findIndex(
      (ch) => progressPct >= ch.startPct && progressPct <= ch.endPct
    );
    return idx >= 0 ? idx : tutorial.chapters.length - 1;
  }, [tutorial, progressPct]);

  // Subtle chapter transition audio cue
  useEffect(() => {
    if (!gameId || !soundEnabled || !isPlaying) return;
    if (lastChapterRef.current !== activeChapterIdx) {
      lastChapterRef.current = activeChapterIdx;
      cyber3dAudio.scanPing();
    }
  }, [activeChapterIdx, gameId, soundEnabled, isPlaying]);

  // Animated 60fps tutorial video canvas loop
  useEffect(() => {
    if (!gameId || !tutorial) return;
    let rafId = 0;
    let lastTs = performance.now();

    const renderFrame = (pct: number) => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const W = canvas.width;
      const H = canvas.height;
      const t = (pct / 100) * tutorial.durationSec;

      // Backdrop gradient
      const bgGrad = ctx.createLinearGradient(0, 0, 0, H);
      bgGrad.addColorStop(0, '#04091b');
      bgGrad.addColorStop(1, '#091538');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, W, H);

      // Perspective cyber grid floor
      ctx.strokeStyle =
        gameId === 'game-malware-arena'
          ? 'rgba(168, 85, 247, 0.24)'
          : gameId === 'game-money-rescue'
          ? 'rgba(59, 130, 246, 0.24)'
          : 'rgba(34, 211, 238, 0.22)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= W; gx += 42) {
        ctx.beginPath();
        ctx.moveTo(gx, H * 0.45);
        ctx.lineTo((gx - W / 2) * 1.45 + W / 2, H);
        ctx.stroke();
      }
      for (let gy = H * 0.45; gy <= H; gy += 28) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(W, gy);
        ctx.stroke();
      }

      const accent =
        gameId === 'game-malware-arena'
          ? '#c084fc'
          : gameId === 'game-money-rescue'
          ? '#60a5fa'
          : gameId === 'game-data-core'
          ? '#38bdf8'
          : '#22d3ee';

      // Scene choreography driven by progress percentage
      const ch = pct < 26 ? 0 : pct < 55 ? 1 : pct < 80 ? 2 : 3;

      if (gameId === 'game-cyber-world') {
        // Skybridge deck + ramp + buildings
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#22d3ee';
        ctx.lineWidth = 2;
        ctx.fillRect(420, 155, 240, 22);
        ctx.strokeRect(420, 155, 240, 22);
        // Ramp
        ctx.beginPath();
        ctx.moveTo(270, 290);
        ctx.lineTo(420, 155);
        ctx.lineTo(420, 177);
        ctx.lineTo(295, 290);
        ctx.closePath();
        ctx.fillStyle = '#1e293b';
        ctx.fill();
        ctx.stroke();

        // Key & Victim & Terminal
        const keyDone = ch >= 2;
        const termDone = ch >= 2;
        if (!keyDone) {
          ctx.fillStyle = '#38bdf8';
          ctx.beginPath();
          ctx.arc(375, 195 + Math.sin(t * 4) * 5, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#bae6fd';
          ctx.font = 'bold 11px sans-serif';
          ctx.fillText('KEY', 364, 174);
        }

        // Terminal
        ctx.fillStyle = termDone ? '#10b981' : '#a855f7';
        drawRoundedBox(ctx, 520, 114, 34, 40, 6);
        ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 10px sans-serif';
        ctx.fillText(termDone ? 'FIXED' : 'REPAIR', 518, 106);

        // Extraction Gate
        ctx.strokeStyle = ch === 3 ? '#10b981' : '#f43f5e';
        ctx.lineWidth = 5;
        ctx.strokeRect(610, 92, 52, 62);
        ctx.fillStyle = ch === 3 ? 'rgba(16,185,129,0.28)' : 'rgba(244,63,94,0.22)';
        ctx.fillRect(610, 92, 52, 62);
        ctx.fillStyle = '#e2e8f0';
        ctx.font = 'bold 10px sans-serif';
        ctx.fillText(ch === 3 ? 'OPEN!' : 'GATE', 620, 82);

        // Patrol Drone
        const droneX = 480 + Math.sin(t * 2.5) * 65;
        const droneStunned = ch === 2 && Math.sin(t * 3) > 0.2;
        ctx.fillStyle = droneStunned ? '#94a3b8' : '#f43f5e';
        ctx.beginPath();
        ctx.arc(droneX, 240, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 10px sans-serif';
        ctx.fillText(droneStunned ? 'STUNNED' : 'DRONE', droneX - 20, 218);

        // Hero movement along path
        const hx =
          ch === 0
            ? 120 + (pct / 26) * 210
            : ch === 1
            ? 330 + ((pct - 26) / 29) * 180
            : ch === 2
            ? 510 + Math.sin(t * 2) * 35
            : 540 + ((pct - 80) / 20) * 95;
        const hy =
          ch === 0
            ? 275 - Math.max(0, (hx - 270) * 0.78)
            : ch === 1 || ch === 3
            ? 142
            : 255;

        // Shield bubble in chapter 2
        if (ch === 2) {
          ctx.strokeStyle = '#22d3ee';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(hx, hy, 28, 0, Math.PI * 2);
          ctx.stroke();
        }
        // Pulse ring in chapter 1
        if (ch === 1 && Math.floor(t * 3) % 2 === 0) {
          ctx.strokeStyle = 'rgba(34, 211, 238, 0.7)';
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.arc(hx, hy, 30 + ((t * 40) % 25), 0, Math.PI * 2);
          ctx.stroke();
        }

        // Draw hero character
        ctx.fillStyle = '#22d3ee';
        ctx.beginPath();
        ctx.arc(hx, hy, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (gameId === 'game-malware-arena') {
        // Colosseum Ring
        ctx.strokeStyle = '#a855f7';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.ellipse(W / 2, 225, 250, 95, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Med pad
        ctx.strokeStyle = '#10b981';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(W / 2, 225, 32, 13, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Boss Monster
        const bx = 525;
        const by = 185 + Math.sin(t * 3) * 8;
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath();
        ctx.arc(bx, by, 28, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.fillRect(bx - 12, by - 6, 8, 6);
        ctx.fillRect(bx + 4, by - 6, 8, 6);
        ctx.fillStyle = '#fda4af';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText('OVERLORD BOSS', bx - 44, by - 36);

        // Shockwave ring in chapter 3
        if (ch === 3) {
          const waveR = ((t * 140) % 280) + 30;
          ctx.strokeStyle = 'rgba(244, 63, 94, 0.85)';
          ctx.lineWidth = 4;
          ctx.beginPath();
          ctx.ellipse(bx, by + 24, waveR, waveR * 0.36, 0, 0, Math.PI * 2);
          ctx.stroke();
        }

        // Reflected / Player bolt
        if (ch === 1 || ch === 2) {
          const prog = (t * 1.4) % 1;
          const boltX = ch === 2 && prog > 0.5 ? 240 + (prog - 0.5) * 560 : 240 + prog * 280;
          const isReflected = ch === 2 && prog > 0.5;
          ctx.fillStyle = ch === 1 || isReflected ? '#22d3ee' : '#f43f5e';
          ctx.beginPath();
          ctx.arc(
            ch === 2 && prog <= 0.5 ? bx - prog * 560 : boltX,
            205,
            8,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }

        // Knight Hero
        const hx = ch === 0 ? 185 + Math.sin(t * 3) * 45 : 220;
        const jumpOffset = ch === 3 ? Math.abs(Math.sin(t * 4.5)) * 58 : 0;
        const hy = 225 - jumpOffset;

        if (ch === 2) {
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 3.5;
          ctx.beginPath();
          ctx.arc(hx, hy, 30, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.arc(hx, hy, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else if (gameId === 'game-money-rescue') {
        // Vault Decks + Moving Magnetic Bridge
        ctx.fillStyle = '#0f172a';
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 2;
        ctx.fillRect(60, 235, 190, 26);
        ctx.strokeRect(60, 235, 190, 26);

        ctx.fillRect(460, 210, 220, 26);
        ctx.strokeRect(460, 210, 220, 26);

        // Moving Platform
        const platX = 270 + (0.5 + 0.5 * Math.sin(t * 2.2)) * 95;
        ctx.fillStyle = '#164e63';
        ctx.strokeStyle = '#22d3ee';
        ctx.fillRect(platX, 222, 84, 16);
        ctx.strokeRect(platX, 222, 84, 16);

        // Sweeping Laser
        const laserX = 520 + Math.sin(t * 3) * 40;
        ctx.strokeStyle = '#f43f5e';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(laserX, 145);
        ctx.lineTo(laserX, 210);
        ctx.stroke();

        // Thief + Coins + Wallet Kiosk
        const tx = ch >= 1 ? 560 : 510;
        ctx.fillStyle = ch >= 2 ? '#64748b' : '#facc15';
        ctx.beginPath();
        ctx.arc(tx, 194, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fde047';
        ctx.font = 'bold 10px sans-serif';
        ctx.fillText(ch >= 2 ? 'STUNNED' : 'THIEF', tx - 18, 174);

        // Wallet Kiosk
        ctx.fillStyle = ch === 3 ? '#10b981' : '#3b82f6';
        drawRoundedBox(ctx, 632, 168, 30, 42, 6);
        ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.font = 'bold 10px sans-serif';
        ctx.fillText(ch === 3 ? 'LOCKED' : 'WALLET', 626, 158);

        // Ranger Hero
        const hx =
          ch === 0
            ? platX + 42
            : ch === 1
            ? 475 + ((pct - 26) / 29) * 55
            : ch === 2
            ? 515 + Math.sin(t * 2) * 30
            : 590;
        const hy =
          ch === 0 ? 208 : ch === 2 ? 196 - Math.abs(Math.sin(t * 4)) * 42 : 196;

        if (ch === 2) {
          ctx.strokeStyle = '#38bdf8';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.arc(hx, hy, 26, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.fillStyle = '#60a5fa';
        ctx.beginPath();
        ctx.arc(hx, hy, 14, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      } else {
        // Data Core Space Mission
        // Starfield
        ctx.fillStyle = '#bae6fd';
        for (let i = 0; i < 28; i++) {
          const sx = ((i * 97 + t * 50) % (W + 40)) - 20;
          const sy = (i * 53) % (H - 40);
          ctx.fillRect(W - sx, sy, 2.5, 2.5);
        }

        // Warp Ring
        ctx.strokeStyle = ch >= 1 ? '#facc15' : '#10b981';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.ellipse(330, 175, 24, 58, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Safe Crystal
        ctx.fillStyle = '#22d3ee';
        ctx.beginPath();
        ctx.moveTo(410, 158);
        ctx.lineTo(424, 174);
        ctx.lineTo(410, 190);
        ctx.lineTo(396, 174);
        ctx.closePath();
        ctx.fill();

        // Leviathan Core + Orbiting Pylon
        const cx = 585;
        const cy = 165;
        ctx.fillStyle = '#f43f5e';
        ctx.beginPath();
        ctx.arc(cx, cy, 30, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#c084fc';
        for (let p = 0; p < 3; p++) {
          const ang = t * 2 + (p * Math.PI * 2) / 3;
          ctx.beginPath();
          ctx.arc(cx + Math.cos(ang) * 52, cy + Math.sin(ang) * 44, 10, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = '#fda4af';
        ctx.font = 'bold 10px sans-serif';
        ctx.fillText('LEVIATHAN + PYLONS', cx - 54, cy - 52);

        // Starfighter
        const sy = 172 + Math.sin(t * 2.5) * 32;
        const sx = ch === 0 ? 155 : 205;
        if (ch >= 2) {
          const lx = ((t * 420) % 340) + sx + 22;
          ctx.fillStyle = '#22d3ee';
          ctx.fillRect(lx, sy - 6, 18, 4);
          ctx.fillRect(lx, sy + 6, 18, 4);
        }
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath();
        ctx.moveTo(sx + 26, sy);
        ctx.lineTo(sx - 18, sy - 16);
        ctx.lineTo(sx - 10, sy);
        ctx.lineTo(sx - 18, sy + 16);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();
      }

      // Live Animated Keycaps HUD inside video canvas
      const keyY = H - 54;
      drawKeyCap(ctx, 'WASD', 24, keyY, 64, 34, ch === 0, accent);
      drawKeyCap(
        ctx,
        'SPACE',
        96,
        keyY,
        74,
        34,
        ch === 0 || ch === 3,
        accent
      );
      drawKeyCap(
        ctx,
        'E / F',
        178,
        keyY,
        64,
        34,
        ch === 1 || ch === 3,
        accent
      );
      drawKeyCap(ctx, 'Q SHIELD', 250, keyY, 84, 34, ch === 2, accent);
      drawKeyCap(ctx, 'SHIFT', 342, keyY, 64, 34, ch === 0, accent);

      // Top Left Video Chapter Watermark
      const currentChapter = tutorial.chapters[ch];
      ctx.fillStyle = 'rgba(4, 9, 27, 0.84)';
      drawRoundedBox(ctx, 18, 16, 360, 34, 8);
      ctx.fill();
      ctx.fillStyle = accent;
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(currentChapter.title, 32, 33);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;
      if (isPlaying) {
        progressRef.current += (dt / tutorial.durationSec) * 100;
        if (progressRef.current >= 100) {
          progressRef.current = 0;
        }
        setProgressPct(progressRef.current);
      }
      renderFrame(progressRef.current);
      rafId = requestAnimationFrame(tick);
    };

    renderFrame(progressRef.current);
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [gameId, tutorial, isPlaying]);

  if (!gameId || !tutorial || !meta) return null;

  const activeChapter = tutorial.chapters[activeChapterIdx] || tutorial.chapters[0];
  const currentSec = Math.floor((progressPct / 100) * tutorial.durationSec);

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const pct = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    progressRef.current = pct;
    setProgressPct(pct);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#020617]/88 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={`How to Play ${meta.title.en}`}
    >
      <div className="max-w-4xl w-full rounded-2xl bg-[#08112B] border border-cyan-400/35 shadow-[0_28px_80px_rgba(2,6,23,0.95)] overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between gap-4 px-5 py-4 border-b border-white/10">
          <div className="min-w-0">
            <p className="text-xs font-bold text-cyan-300 uppercase tracking-wider">
              Interactive Video Tutorial
            </p>
            <h2 className="text-lg sm:text-xl font-extrabold text-white truncate">
              How to Play · {meta.title.en}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close Tutorial Video"
            className="p-2 rounded-lg bg-[#0e1a3d] hover:bg-[#17285c] border border-white/15 text-slate-200 cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
          {/* Left: Animated Video Player Viewport + Controls */}
          <div className="lg:col-span-7 p-4 sm:p-5 space-y-3 border-b lg:border-b-0 lg:border-r border-white/10">
            <div className="relative rounded-xl overflow-hidden bg-[#04091b] border border-cyan-400/25">
              <canvas
                ref={canvasRef}
                width={720}
                height={360}
                onClick={() => setIsPlaying((p) => !p)}
                className="w-full aspect-[2/1] block cursor-pointer"
              />
            </div>

            {/* Subtitle Caption */}
            <div className="rounded-xl bg-[#050c22] border border-white/10 p-3 flex items-start justify-between gap-3">
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {activeChapter.caption}
              </p>
              <span className="shrink-0 text-xs font-mono font-bold text-cyan-300 whitespace-nowrap">
                {activeChapter.controlHint}
              </span>
            </div>

            {/* Scrubber & Playback Toolbar */}
            <div className="space-y-2.5">
              <div
                onClick={handleSeek}
                role="slider"
                aria-label="Video timeline"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(progressPct)}
                tabIndex={0}
                className="h-2.5 w-full rounded-full bg-slate-800 cursor-pointer overflow-hidden relative"
              >
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 to-purple-500 transition-[width] duration-75"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setIsPlaying((p) => !p)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer whitespace-nowrap"
                  >
                    {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{isPlaying ? 'Pause' : 'Play'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      progressRef.current = 0;
                      setProgressPct(0);
                      setIsPlaying(true);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#0e1a3d] hover:bg-[#17285c] border border-white/15 text-slate-200 font-semibold text-xs cursor-pointer whitespace-nowrap"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Replay</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSoundEnabled((s) => !s)}
                    className="p-1.5 rounded-lg bg-[#0e1a3d] hover:bg-[#17285c] border border-white/15 text-slate-200 cursor-pointer"
                    aria-label="Toggle tutorial audio cues"
                  >
                    {soundEnabled ? (
                      <Volume2 className="w-4 h-4 text-cyan-300" />
                    ) : (
                      <VolumeX className="w-4 h-4 text-rose-400" />
                    )}
                  </button>
                </div>

                <span className="text-xs font-mono tabular-nums text-slate-400">
                  00:{String(currentSec).padStart(2, '0')} / 00:{tutorial.durationSec}
                </span>
              </div>
            </div>

            {/* Chapter Jump Buttons */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              {tutorial.chapters.map((ch, idx) => {
                const isCurrent = idx === activeChapterIdx;
                return (
                  <button
                    key={ch.title}
                    type="button"
                    onClick={() => {
                      progressRef.current = ch.startPct + 0.5;
                      setProgressPct(ch.startPct + 0.5);
                      setIsPlaying(true);
                    }}
                    className={`text-left px-3 py-2 rounded-lg border text-xs font-semibold transition-colors cursor-pointer truncate ${
                      isCurrent
                        ? 'bg-[#122559] border-cyan-400 text-white'
                        : 'bg-[#050c22] border-white/10 text-slate-300 hover:border-cyan-400/40'
                    }`}
                  >
                    {ch.title}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Controls & Mission Rules Summary */}
          <div className="lg:col-span-5 p-4 sm:p-5 flex flex-col justify-between gap-4 bg-[#060d24]">
            <div className="space-y-4">
              <div>
                <h3 className="text-xs font-bold text-cyan-300 uppercase tracking-wider mb-2">
                  Keyboard & Touch Controls
                </h3>
                <div className="space-y-2">
                  {tutorial.controls.map((c) => (
                    <div
                      key={c.key}
                      className="flex items-center justify-between gap-2 text-xs border-b border-white/5 pb-1.5"
                    >
                      <span className="font-mono font-bold text-white whitespace-nowrap">
                        {c.key}
                      </span>
                      <span className="text-slate-300 text-right">{c.action}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h3 className="text-xs font-bold text-purple-300 uppercase tracking-wider mb-2">
                  Mission Rules
                </h3>
                <ul className="space-y-2">
                  {tutorial.rules.map((r) => (
                    <li key={r} className="flex items-start gap-2 text-xs text-slate-300 leading-relaxed">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                      <span>{r}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="flex items-center gap-2.5 pt-2 border-t border-white/10">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl bg-[#0e1a3d] hover:bg-[#17285c] border border-white/15 text-xs font-bold text-slate-200 cursor-pointer"
              >
                Close
              </button>
              {onPlayNow && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onPlayNow(gameId);
                  }}
                  className={`flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r ${meta.ctaGradient} text-white text-xs font-extrabold cursor-pointer whitespace-nowrap`}
                >
                  <Gamepad2 className="w-4 h-4" />
                  <span>Play Now</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
