import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  hue: 'cyan' | 'blue' | 'purple' | 'emerald';
  alpha: number;
  pulsePhase: number;
}

/**
 * Deep Navy & Midnight-Blue Cybersecurity Dashboard Backdrop:
 * - Deep navy-blue and midnight-blue radial gradient depth
 * - Glowing electric-blue & cyan circuit trace patterns
 * - Subtle interactive constellation particles respecting prefers-reduced-motion
 */
export const CyberAuroraBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerGlowRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animationFrameId = 0;
    let width = 0;
    let height = 0;
    let dpr = 1;

    const pointer = { x: -9999, y: -9999, active: false };
    let particles: Particle[] = [];

    const createParticles = () => {
      const area = width * height;
      const count = Math.max(24, Math.min(54, Math.floor(area / 26000)));
      const hues: Array<Particle['hue']> = ['cyan', 'blue', 'purple', 'emerald'];
      particles = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.24 - 0.04,
        radius: Math.random() * 1.6 + 0.9,
        hue: hues[i % hues.length],
        alpha: Math.random() * 0.34 + 0.22,
        pulsePhase: Math.random() * Math.PI * 2,
      }));
    };

    const resize = () => {
      const parent = canvas.parentElement;
      width = parent ? parent.clientWidth : window.innerWidth;
      height = parent ? parent.clientHeight : window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      createParticles();
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      pointer.x = px;
      pointer.y = py;
      pointer.active = px >= 0 && py >= 0 && px <= rect.width && py <= rect.height;

      if (pointerGlowRef.current && pointer.active && !prefersReducedMotion) {
        pointerGlowRef.current.style.opacity = '1';
        pointerGlowRef.current.style.transform = `translate3d(${px - 220}px, ${py - 220}px, 0)`;
      }
    };

    const handlePointerLeave = () => {
      pointer.active = false;
      if (pointerGlowRef.current) {
        pointerGlowRef.current.style.opacity = '0';
      }
    };

    resize();
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' && canvas.parentElement
        ? new ResizeObserver(() => resize())
        : null;
    if (resizeObserver && canvas.parentElement) {
      resizeObserver.observe(canvas.parentElement);
    }
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerleave', handlePointerLeave);

    let tick = 0;

    const drawFrame = () => {
      tick += 0.016;
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i];
        if (!prefersReducedMotion) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -25) p.x = width + 25;
          if (p.x > width + 25) p.x = -25;
          if (p.y < -25) p.y = height + 25;
          if (p.y > height + 25) p.y = -25;
        }

        const pulse = 0.75 + 0.25 * Math.sin(tick * 1.4 + p.pulsePhase);
        let boost = 0;
        if (pointer.active) {
          const dx = p.x - pointer.x;
          const dy = p.y - pointer.y;
          const dist = Math.hypot(dx, dy);
          if (dist < 180) {
            boost = (1 - dist / 180) * 0.45;
          }
        }

        const alpha = Math.min(0.85, p.alpha * pulse + boost);

        let coreColor = `rgba(34, 211, 238, ${alpha})`;
        let haloColor = `rgba(14, 165, 233, ${alpha * 0.22})`;

        if (p.hue === 'blue') {
          coreColor = `rgba(56, 189, 248, ${alpha})`;
          haloColor = `rgba(37, 99, 235, ${alpha * 0.22})`;
        } else if (p.hue === 'purple') {
          coreColor = `rgba(167, 139, 250, ${alpha})`;
          haloColor = `rgba(139, 92, 246, ${alpha * 0.2})`;
        } else if (p.hue === 'emerald') {
          coreColor = `rgba(45, 212, 191, ${alpha})`;
          haloColor = `rgba(20, 184, 166, ${alpha * 0.2})`;
        }

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius * 3, 0, Math.PI * 2);
        ctx.fillStyle = haloColor;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = coreColor;
        ctx.fill();

        for (let j = i + 1; j < particles.length; j++) {
          const q = particles[j];
          const dx = p.x - q.x;
          const dy = p.y - q.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < 17500) {
            const dist = Math.sqrt(distSq);
            const lineAlpha = (1 - dist / 132) * (0.12 + boost * 0.28);
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(q.x, q.y);
            ctx.strokeStyle =
              p.hue === 'purple' || q.hue === 'purple'
                ? `rgba(139, 92, 246, ${lineAlpha})`
                : `rgba(56, 189, 248, ${lineAlpha})`;
            ctx.lineWidth = 0.8;
            ctx.stroke();
          }
        }
      }

      if (!prefersReducedMotion) {
        animationFrameId = window.requestAnimationFrame(drawFrame);
      }
    };

    drawFrame();

    return () => {
      if (animationFrameId) window.cancelAnimationFrame(animationFrameId);
      resizeObserver?.disconnect();
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerleave', handlePointerLeave);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      {/* 1. Deep Navy & Midnight-Blue Radial Layers */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_90%_70%_at_50%_0%,rgba(14,165,233,0.22),transparent_70%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_75%_55%_at_85%_28%,rgba(56,189,248,0.18),transparent_65%)]" />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_60%_at_15%_65%,rgba(99,102,241,0.18),transparent_70%)]" />

      {/* 2. Glowing Electric-Blue Horizon Laser Lines */}
      <div className="absolute top-[132px] inset-x-0 h-px bg-gradient-to-r from-transparent via-cyan-400/45 via-blue-400/50 to-transparent shadow-[0_0_16px_rgba(56,189,248,0.45)]" />
      <div className="absolute bottom-[160px] inset-x-0 h-px bg-gradient-to-r from-transparent via-sky-400/25 to-transparent" />

      {/* 3. Perspective Cyber Circuit Floor */}
      <div
        className="absolute bottom-0 inset-x-0 h-[380px] opacity-38 pointer-events-none overflow-hidden"
        style={{
          perspective: '620px',
          perspectiveOrigin: '50% 0%',
        }}
      >
        <div
          className="w-full h-[720px] origin-top"
          style={{
            transform: 'rotateX(68deg)',
            backgroundImage:
              'linear-gradient(to right, rgba(14, 165, 233, 0.25) 1px, transparent 1px), linear-gradient(to bottom, rgba(34, 211, 238, 0.22) 1px, transparent 1px)',
            backgroundSize: '48px 48px',
            maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0.9) 35%, rgba(0,0,0,0.2) 100%)',
            WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0.9) 35%, rgba(0,0,0,0.2) 100%)',
          }}
        />
      </div>

      {/* 4. Electric-Blue Circuit Grid Backdrop */}
      <div
        className="absolute inset-0 cyber-grid-backdrop opacity-55"
        style={{
          maskImage:
            'radial-gradient(ellipse 92% 82% at 50% 30%, rgba(0,0,0,0.95) 25%, transparent 100%)',
          WebkitMaskImage:
            'radial-gradient(ellipse 92% 82% at 50% 30%, rgba(0,0,0,0.95) 25%, transparent 100%)',
        }}
      />

      {/* 5. Ambient Deep Navy / Electric Cyan / Indigo Orbs */}
      <div className="absolute -top-32 -left-20 w-[34rem] h-[34rem] rounded-full bg-blue-600/24 blur-[140px] cyber-orb-drift-slow" />
      <div className="absolute top-16 -right-20 w-[32rem] h-[32rem] rounded-full bg-cyan-400/20 blur-[145px] cyber-orb-drift-reverse" />
      <div className="absolute bottom-24 left-1/3 w-[30rem] h-[30rem] rounded-full bg-indigo-600/18 blur-[150px] cyber-orb-drift-slow" />

      {/* 6. Interactive Pointer Ambient Light Halo */}
      <div
        ref={pointerGlowRef}
        className="hidden md:block absolute top-0 left-0 w-[440px] h-[440px] rounded-full opacity-0 transition-opacity duration-500 will-change-transform"
        style={{
          background:
            'radial-gradient(circle, rgba(56,189,248,0.14) 0%, rgba(37,99,235,0.11) 38%, transparent 72%)',
        }}
      />

      {/* 7. Animated Digital Particle Canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full opacity-90" />

      {/* 8. Glowing Electric-Blue Circuit Patterns Left & Right */}
      <div className="hidden sm:block absolute top-24 left-4 lg:left-8 w-52 h-44 opacity-50 cyber-float-gentle">
        <svg viewBox="0 0 220 180" fill="none" className="w-full h-full">
          <path
            d="M8 26H64L88 52H154L184 26H212"
            stroke="rgba(56,189,248,0.65)"
            strokeWidth="1.4"
          />
          <path
            d="M12 72H52L78 98H136L168 72H208"
            stroke="rgba(34,211,238,0.5)"
            strokeWidth="1.3"
            strokeDasharray="6 4"
          />
          <path
            d="M24 134H92L116 110H188"
            stroke="rgba(129,140,248,0.48)"
            strokeWidth="1.3"
          />
          <circle cx="64" cy="26" r="3.5" fill="#38BDF8" />
          <circle cx="154" cy="52" r="3.5" fill="#22D3EE" />
          <circle cx="78" cy="98" r="3.5" fill="#38BDF8" />
          <circle cx="188" cy="110" r="3.5" fill="#818CF8" />
        </svg>
      </div>

      <div className="hidden md:block absolute top-[32%] right-4 lg:right-8 w-52 h-48 opacity-45 cyber-float-delayed">
        <svg viewBox="0 0 220 190" fill="none" className="w-full h-full">
          <path
            d="M212 34H152L126 60H64L38 34H12"
            stroke="rgba(34,211,238,0.6)"
            strokeWidth="1.4"
          />
          <path
            d="M204 102H142L118 128H48L24 102"
            stroke="rgba(56,189,248,0.52)"
            strokeWidth="1.3"
          />
          <circle cx="152" cy="34" r="3.5" fill="#22D3EE" />
          <circle cx="64" cy="60" r="3.5" fill="#38BDF8" />
          <circle cx="142" cy="102" r="3.5" fill="#22D3EE" />
          <circle cx="48" cy="128" r="3.5" fill="#A855F7" />
        </svg>
      </div>
    </div>
  );
};
