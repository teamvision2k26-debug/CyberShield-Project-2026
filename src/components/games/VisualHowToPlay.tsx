import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Play,
  RotateCcw,
  CheckCircle2,
  Shield,
  ShieldAlert,
  Sparkles,
  Search,
  Key,
  Terminal,
  Zap,
  Globe,
  Mail,
  Fingerprint,
  FileWarning,
} from 'lucide-react';
import { arcadeSfx } from './arcadeAudio';

export interface TutorialStep {
  title: string;
  badge: string;
  instruction: string;
  subtext: string;
}

interface VisualHowToPlayProps {
  gameId: 'phishing-trap' | 'link-hunter' | 'cyber-detective' | 'virus-invasion';
  gameTitle: string;
  steps: TutorialStep[];
  onStartGame: () => void;
  onBackToStart: () => void;
}

export const VisualHowToPlay: React.FC<VisualHowToPlayProps> = ({
  gameId,
  gameTitle,
  steps,
  onStartGame,
  onBackToStart,
}) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [animTick, setAnimTick] = useState(0);

  // Looping animation cycle for the active step illustration
  useEffect(() => {
    const interval = setInterval(() => {
      setAnimTick((t) => (t + 1) % 100);
    }, 120);
    return () => clearInterval(interval);
  }, []);

  const handleNext = () => {
    arcadeSfx.click();
    if (currentStep < steps.length - 1) {
      setCurrentStep((s) => s + 1);
    } else {
      onStartGame();
    }
  };

  const handlePrev = () => {
    arcadeSfx.click();
    if (currentStep > 0) {
      setCurrentStep((s) => s - 1);
    }
  };

  const handleStepSelect = (idx: number) => {
    arcadeSfx.click();
    setCurrentStep(idx);
  };

  const step = steps[currentStep];

  return (
    <div className="max-w-2xl mx-auto p-4 sm:p-6 space-y-6 animate-fadeIn">
      {/* Header with Back, Title, and Step Indicator */}
      <div className="flex items-center justify-between border-b border-cyan-500/20 pb-4">
        <button
          type="button"
          onClick={() => {
            arcadeSfx.click();
            onBackToStart();
          }}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-300 hover:text-white transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Exit Tutorial</span>
        </button>

        <div className="text-center">
          <div className="text-[10px] font-extrabold uppercase tracking-widest text-lime-400 flex items-center justify-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Interactive Visual Guide</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight uppercase">
            HOW TO PLAY
          </h2>
        </div>

        <div className="text-xs font-mono font-bold px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300">
          {currentStep + 1} / {steps.length}
        </div>
      </div>

      {/* Progress Pills / Dots */}
      <div className="flex items-center justify-center gap-2">
        {steps.map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => handleStepSelect(idx)}
            aria-label={`Go to step ${idx + 1}`}
            className={`transition-all duration-300 rounded-full cursor-pointer ${
              idx === currentStep
                ? 'w-8 h-2.5 bg-gradient-to-r from-cyan-400 via-blue-500 to-fuchsia-500 shadow-[0_0_12px_rgba(34,211,238,0.7)]'
                : idx < currentStep
                ? 'w-2.5 h-2.5 bg-cyan-500/70'
                : 'w-2.5 h-2.5 bg-white/20 hover:bg-white/40'
            }`}
          />
        ))}
      </div>

      {/* Visual Animated Demonstration Canvas / Stage */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#070b24] via-[#0f1738] to-[#160c38] border border-cyan-400/35 shadow-[0_16px_40px_rgba(0,0,0,0.6),inset_0_1px_0_rgba(255,255,255,0.1)] p-4 sm:p-6 flex flex-col items-center justify-center min-h-[260px] sm:min-h-[290px] select-none">
        {/* Ambient Grid overlay */}
        <div className="pointer-events-none absolute inset-0 opacity-20 bg-[linear-gradient(to_right,#38bdf8_1px,transparent_1px),linear-gradient(to_bottom,#38bdf8_1px,transparent_1px)] bg-[size:24px_24px]" />

        {/* Step Badge */}
        <div className="relative z-10 mb-3 px-3.5 py-1 rounded-full bg-cyan-500/15 border border-cyan-400/35 text-[11px] font-extrabold text-cyan-200 uppercase tracking-wider">
          {step.badge}
        </div>

        {/* Game-Specific Animated Visual Demonstrations */}
        <div className="relative z-10 w-full max-w-md flex items-center justify-center">
          {gameId === 'phishing-trap' && (
            <PhishingTrapVisualDemo step={currentStep} tick={animTick} />
          )}
          {gameId === 'link-hunter' && (
            <LinkHunterVisualDemo step={currentStep} tick={animTick} />
          )}
          {gameId === 'cyber-detective' && (
            <CyberDetectiveVisualDemo step={currentStep} tick={animTick} />
          )}
          {gameId === 'virus-invasion' && (
            <VirusInvasionVisualDemo step={currentStep} tick={animTick} />
          )}
        </div>
      </div>

      {/* Instructions & Learning Subtext */}
      <div className="rounded-2xl p-4 sm:p-5 bg-white/5 border border-white/10 space-y-2 text-center">
        <h3 className="text-base sm:text-lg font-extrabold text-white">
          {step.title}
        </h3>
        <p className="text-xs sm:text-sm text-cyan-100 font-medium leading-relaxed max-w-lg mx-auto">
          {step.instruction}
        </p>
        <p className="text-[11px] text-slate-400 italic max-w-md mx-auto">
          {step.subtext}
        </p>
      </div>

      {/* Navigation Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <button
          type="button"
          onClick={handlePrev}
          disabled={currentStep === 0}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-2xl text-xs font-bold border transition-all cursor-pointer ${
            currentStep === 0
              ? 'opacity-35 pointer-events-none border-white/10 text-slate-500'
              : 'bg-white/10 hover:bg-white/20 border-white/20 text-white'
          }`}
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Previous Step</span>
        </button>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              arcadeSfx.click();
              onStartGame();
            }}
            className="px-4 py-2.5 rounded-2xl text-xs font-bold text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            Skip to Play
          </button>

          {currentStep < steps.length - 1 ? (
            <button
              type="button"
              onClick={handleNext}
              className="inline-flex items-center gap-2 px-6 py-2.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-extrabold shadow-[0_0_20px_rgba(6,182,212,0.4)] transition-all cursor-pointer"
            >
              <span>Next Step</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                arcadeSfx.click();
                onStartGame();
              }}
              className="inline-flex items-center gap-2 px-7 py-2.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-white text-xs font-extrabold shadow-[0_0_25px_rgba(16,185,129,0.5)] transition-all cursor-pointer animate-pulse"
            >
              <Play className="w-4 h-4 fill-white" />
              <span>START GAME</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

/* =========================================================================
   1. VISUAL DEMO FOR: Phishing Email – Inbox Rescue
   ========================================================================= */
const PhishingTrapVisualDemo: React.FC<{ step: number; tick: number }> = ({ step, tick }) => {
  if (step === 0) {
    // Step 1: Virtual Inbox layout & email queue
    return (
      <div className="w-full flex items-center justify-center gap-3 py-2">
        <div className="w-48 bg-[#0a122c] border border-cyan-400/40 rounded-xl p-2.5 space-y-1.5 shadow-lg">
          <div className="flex items-center justify-between text-[10px] text-cyan-300 font-bold border-b border-cyan-500/20 pb-1">
            <span className="flex items-center gap-1">
              <Mail className="w-3 h-3 text-cyan-400" /> Inbox
            </span>
            <span className="bg-rose-500/20 text-rose-300 px-1.5 rounded">3 Unread</span>
          </div>
          <div className="p-1.5 rounded bg-rose-500/20 border border-rose-400/40 text-[9px] text-rose-200">
            ⚠️ Urgent: KYC Expired!
          </div>
          <div className="p-1.5 rounded bg-emerald-500/20 border border-emerald-400/40 text-[9px] text-emerald-200">
            ✓ Team Monthly Sync
          </div>
          <div className="p-1.5 rounded bg-amber-500/20 border border-amber-400/40 text-[9px] text-amber-200">
            ⚠️ $1,000 Gift Voucher
          </div>
        </div>
        <div className="flex flex-col items-center gap-1 text-slate-400 text-[10px]">
          <ArrowRight className="w-4 h-4 text-cyan-400 animate-pulse" />
          <span>Select</span>
        </div>
        <div className="w-40 bg-[#0c1638] border border-fuchsia-400/40 rounded-xl p-2.5 text-[9px] space-y-1.5">
          <div className="font-bold text-fuchsia-300">Email Audit Pane</div>
          <div className="text-slate-300 truncate">From: support@sbi-bank.xyz</div>
          <div className="text-[8px] p-1 bg-white/5 rounded text-amber-200">
            Attachment: <span className="font-mono text-rose-300">update_kyc.exe</span>
          </div>
        </div>
      </div>
    );
  }

  if (step === 1) {
    // Step 2: Inspecting suspicious sender & file attachments
    const isInspecting = tick % 20 < 10;
    return (
      <div className="w-full flex flex-col items-center gap-2 py-2">
        <div className="w-full max-w-xs bg-[#0b1433] border-2 border-amber-400/60 rounded-2xl p-3 space-y-2 shadow-[0_0_20px_rgba(251,191,36,0.2)]">
          <div className="flex items-center justify-between text-[11px] font-bold text-amber-300">
            <span className="flex items-center gap-1.5">
              <Search className={`w-3.5 h-3.5 ${isInspecting ? 'scale-125 text-amber-400' : ''}`} />
              Attachment Threat Scan
            </span>
            <span className="text-[9px] text-rose-400 font-mono">DANGEROUS</span>
          </div>
          <div className="p-2 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between text-[10px]">
            <span className="text-slate-200 font-mono">invoice_receipt.pdf.exe</span>
            <FileWarning className="w-4 h-4 text-rose-400 animate-bounce" />
          </div>
          <div className="text-[10px] text-slate-300">
            Domain: <span className="text-rose-300 underline font-mono">@netflix-account-recharge.top</span>
          </div>
        </div>
      </div>
    );
  }

  if (step === 2) {
    // Step 3: Drag & Drop into Quarantine Vault
    const dragOffset = (tick % 30) * 4;
    return (
      <div className="w-full flex items-center justify-center gap-4 py-2">
        <div
          style={{ transform: `translateX(${dragOffset}px)` }}
          className="p-2.5 rounded-xl bg-rose-500/30 border border-rose-400 text-rose-200 text-xs font-bold shadow-lg flex items-center gap-1.5 cursor-grab"
        >
          <Mail className="w-4 h-4 text-rose-300" />
          <span>Phishing Email</span>
        </div>
        <div className="w-36 h-24 rounded-2xl border-2 border-dashed border-emerald-400 bg-emerald-950/40 flex flex-col items-center justify-center gap-1.5 shadow-[0_0_25px_rgba(16,185,129,0.3)] animate-pulse">
          <Shield className="w-6 h-6 text-emerald-400" />
          <span className="text-[10px] font-extrabold text-emerald-200 uppercase tracking-wider">
            Quarantine Vault
          </span>
          <span className="text-[8px] text-emerald-300">Drop Threat Here</span>
        </div>
      </div>
    );
  }

  if (step === 3) {
    // Step 4: Scoring points & keeping shields full
    return (
      <div className="w-full flex flex-col items-center justify-center gap-3 py-2">
        <div className="flex items-center gap-4">
          <div className="p-3 rounded-2xl bg-emerald-500/20 border border-emerald-400/50 text-center space-y-0.5">
            <div className="text-[10px] text-emerald-300 font-bold uppercase">Score Earned</div>
            <div className="text-2xl font-black text-emerald-400 font-mono animate-bounce">+25 PTS</div>
          </div>
          <div className="p-3 rounded-2xl bg-cyan-500/20 border border-cyan-400/50 text-center space-y-0.5">
            <div className="text-[10px] text-cyan-300 font-bold uppercase">Shield Health</div>
            <div className="text-2xl font-black text-cyan-300 font-mono">100%</div>
          </div>
        </div>
        <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>Malicious spear-phishing email successfully quarantined!</span>
        </div>
      </div>
    );
  }

  // Step 5: Summary debrief
  return (
    <div className="w-full max-w-xs p-3 rounded-2xl bg-[#0b1433] border border-cyan-400/40 text-center space-y-2">
      <div className="text-xs font-black text-white uppercase tracking-wider">
        Inbox Rescue Summary
      </div>
      <div className="grid grid-cols-2 gap-2 text-left text-[10px]">
        <div className="p-1.5 rounded-lg bg-white/5 text-slate-300">Score: <strong className="text-cyan-300">100 pts</strong></div>
        <div className="p-1.5 rounded-lg bg-white/5 text-slate-300">Accuracy: <strong className="text-emerald-300">100%</strong></div>
        <div className="p-1.5 rounded-lg bg-white/5 text-slate-300">Time: <strong className="text-amber-300">00:34</strong></div>
        <div className="p-1.5 rounded-lg bg-white/5 text-slate-300">Threats: <strong className="text-rose-300">4 Blocked</strong></div>
      </div>
    </div>
  );
};

/* =========================================================================
   2. VISUAL DEMO FOR: Link Hunter – Cyber Maze Escape
   ========================================================================= */
const LinkHunterVisualDemo: React.FC<{ step: number; tick: number }> = ({ step, tick }) => {
  if (step === 0) {
    // Step 1: Maze Grid environment
    return (
      <div className="w-56 h-36 border border-cyan-400/40 rounded-2xl bg-[#060c22] p-2 relative flex flex-col justify-between overflow-hidden">
        <div className="absolute top-2 left-2 w-5 h-5 rounded-full bg-cyan-400 shadow-[0_0_12px_#38bdf8] flex items-center justify-center text-[9px] font-black text-slate-950">
          P
        </div>
        <div className="absolute bottom-2 right-2 p-1 rounded-lg bg-emerald-500 text-white text-[8px] font-extrabold flex items-center gap-1 shadow-[0_0_12px_#10b981]">
          <Shield className="w-3 h-3" /> Core
        </div>
        {/* Sample walls */}
        <div className="absolute top-8 left-6 w-20 h-2 bg-blue-500/40 rounded" />
        <div className="absolute top-14 right-6 w-2 h-16 bg-blue-500/40 rounded" />
        <div className="absolute bottom-8 left-12 w-24 h-2 bg-blue-500/40 rounded" />
        <div className="text-[10px] text-center text-cyan-300/80 font-mono mt-auto">
          Cyber Maze Grid
        </div>
      </div>
    );
  }

  if (step === 1) {
    // Step 2: Controls & Movement
    const probeX = 14 + (tick % 16) * 6;
    return (
      <div className="w-full flex flex-col items-center gap-3 py-2">
        <div className="w-56 h-24 border border-cyan-400/40 rounded-2xl bg-[#060c22] p-2 relative overflow-hidden">
          <div
            style={{ left: `${probeX}px`, top: '38px' }}
            className="absolute w-6 h-6 rounded-full bg-cyan-400 shadow-[0_0_16px_#38bdf8] flex items-center justify-center text-[10px] font-black text-slate-950 transition-all"
          >
            ▲
          </div>
          <div className="absolute right-3 top-7 p-1 rounded-lg bg-emerald-500/40 border border-emerald-400 text-[8px] text-emerald-200">
            Target Gate
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono text-cyan-300">
          <span className="px-2 py-1 rounded bg-white/10 border border-white/20">W / ▲</span>
          <span className="px-2 py-1 rounded bg-white/10 border border-white/20">A / ◄</span>
          <span className="px-2 py-1 rounded bg-white/10 border border-white/20">S / ▼</span>
          <span className="px-2 py-1 rounded bg-white/10 border border-white/20">D / ►</span>
          <span className="text-[10px] text-slate-400">or Mobile D-Pad</span>
        </div>
      </div>
    );
  }

  if (step === 2) {
    // Step 3: Gateway URL terminal audit
    const isLegit = tick % 20 < 10;
    return (
      <div className="w-full max-w-sm flex items-center justify-center gap-3 py-2">
        <div className="flex-1 p-2.5 rounded-2xl bg-emerald-950/60 border border-emerald-400/60 text-center space-y-1">
          <span className="text-[9px] font-bold text-emerald-300 uppercase">Official Gateway</span>
          <div className="text-[10px] font-mono text-white break-all">https://onlinesbi.sbi</div>
          <div className="text-[8px] text-emerald-400 font-extrabold">PASSAGE GRANTED</div>
        </div>
        <div className="flex-1 p-2.5 rounded-2xl bg-rose-950/60 border border-rose-400/60 text-center space-y-1">
          <span className="text-[9px] font-bold text-rose-300 uppercase">Phishing Trap Gate</span>
          <div className="text-[10px] font-mono text-white break-all">sbi-update-kyc.top</div>
          <div className="text-[8px] text-rose-400 font-extrabold">ELECTRIC LASER BLOCK</div>
        </div>
      </div>
    );
  }

  if (step === 3) {
    // Step 4: Collect keys & disable bot
    return (
      <div className="w-full flex items-center justify-center gap-4 py-2">
        <div className="flex flex-col items-center gap-1">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-400 flex items-center justify-center text-amber-300 animate-bounce">
            <Key className="w-5 h-5" />
          </div>
          <span className="text-[10px] text-amber-200 font-bold">Security Key</span>
        </div>
        <ArrowRight className="w-4 h-4 text-cyan-400" />
        <div className="p-2.5 rounded-2xl bg-blue-950/60 border border-cyan-400/40 text-center space-y-1">
          <div className="text-[10px] font-bold text-cyan-300">Opens Firewall Barriers</div>
          <div className="text-[9px] text-slate-300">Allows safe passage to the server core</div>
        </div>
      </div>
    );
  }

  // Step 5: Summary
  return (
    <div className="w-full max-w-xs p-3 rounded-2xl bg-[#0b1433] border border-cyan-400/40 text-center space-y-2">
      <div className="text-xs font-black text-white uppercase tracking-wider">
        Maze Escape Complete
      </div>
      <div className="grid grid-cols-2 gap-2 text-left text-[10px]">
        <div className="p-1.5 rounded-lg bg-white/5 text-slate-300">Score: <strong className="text-cyan-300">125 pts</strong></div>
        <div className="p-1.5 rounded-lg bg-white/5 text-slate-300">Time: <strong className="text-emerald-300">00:48</strong></div>
        <div className="p-1.5 rounded-lg bg-white/5 text-slate-300">URL Accuracy: <strong className="text-cyan-300">100%</strong></div>
        <div className="p-1.5 rounded-lg bg-white/5 text-slate-300">Wrong Turns: <strong className="text-amber-300">0</strong></div>
      </div>
    </div>
  );
};

/* =========================================================================
   3. VISUAL DEMO FOR: Cyber Detective – Digital Crime Investigation
   ========================================================================= */
const CyberDetectiveVisualDemo: React.FC<{ step: number; tick: number }> = ({ step, tick }) => {
  if (step === 0) {
    // Step 1: Investigation Board
    return (
      <div className="w-full max-w-sm flex items-center justify-center gap-2 py-2">
        <div className="flex-1 p-2 rounded-xl bg-violet-950/60 border border-violet-400/40 text-center text-[9px] space-y-1">
          <Fingerprint className="w-4 h-4 text-violet-300 mx-auto" />
          <span className="font-bold text-violet-200">Chat Log Terminal</span>
        </div>
        <div className="flex-1 p-2 rounded-xl bg-indigo-950/60 border border-indigo-400/40 text-center text-[9px] space-y-1">
          <Terminal className="w-4 h-4 text-indigo-300 mx-auto" />
          <span className="font-bold text-indigo-200">Transaction Ledger</span>
        </div>
        <div className="flex-1 p-2 rounded-xl bg-cyan-950/60 border border-cyan-400/40 text-center text-[9px] space-y-1">
          <Globe className="w-4 h-4 text-cyan-300 mx-auto" />
          <span className="font-bold text-cyan-200">Network Headers</span>
        </div>
      </div>
    );
  }

  if (step === 1) {
    // Step 2: Magnifier Scanning & Discovering Clues
    const isScanning = tick % 20 < 10;
    return (
      <div className="w-full max-w-xs bg-[#0c1436] border border-violet-400/50 rounded-2xl p-3 space-y-2">
        <div className="flex items-center justify-between text-[11px] font-bold text-violet-300">
          <span className="flex items-center gap-1.5">
            <Search className={`w-3.5 h-3.5 ${isScanning ? 'scale-125 text-amber-300' : ''}`} />
            Intercepted WhatsApp Audio & Message
          </span>
        </div>
        <div className="p-2 rounded-xl bg-black/40 border border-rose-500/40 text-[10px] text-rose-200">
          "Police officer calling. Your parcel has contraband. Send ₹50,000 to clear your name immediately."
        </div>
        <div className="text-[9px] text-amber-300 font-bold flex items-center gap-1">
          <Sparkles className="w-3 h-3" /> Clue Flagged: Urgent Extortion Demand
        </div>
      </div>
    );
  }

  if (step === 2) {
    // Step 3: Pinning to Case Locker
    return (
      <div className="w-full flex items-center justify-center gap-3 py-2">
        <div className="p-2.5 rounded-xl bg-violet-500/20 border border-violet-400 text-violet-200 text-xs font-bold shadow-lg">
          Evidence #3: Mule Account UPI ID
        </div>
        <ArrowRight className="w-4 h-4 text-cyan-400" />
        <div className="p-2.5 rounded-xl bg-emerald-500/20 border border-emerald-400 text-emerald-200 text-xs font-extrabold">
          ✓ Added to Case File (3 / 4 Clues)
        </div>
      </div>
    );
  }

  if (step === 3) {
    // Step 4: Indicting Fraud Ring
    return (
      <div className="w-full max-w-xs p-3 rounded-2xl bg-[#0e163d] border border-amber-400/50 text-center space-y-2">
        <div className="text-[10px] font-bold uppercase text-amber-300 tracking-wider">
          Indict Fraud Technique
        </div>
        <div className="p-2 rounded-xl bg-rose-500/20 border border-rose-400 text-xs font-black text-rose-100">
          Digital Arrest Law Enforcement Extortion
        </div>
        <div className="text-[9px] text-emerald-300 font-semibold">
          ✓ Correct Perpetrator Identified! Case Closed.
        </div>
      </div>
    );
  }

  // Step 5: Detective Badge & Summary
  return (
    <div className="w-full max-w-xs p-3 rounded-2xl bg-[#0b1433] border border-violet-400/40 text-center space-y-2">
      <div className="text-xs font-black text-white uppercase tracking-wider">
        Case Report: MASTER DETECTIVE
      </div>
      <div className="grid grid-cols-2 gap-2 text-left text-[10px]">
        <div className="p-1.5 rounded-lg bg-white/5 text-slate-300">Score: <strong className="text-violet-300">150 pts</strong></div>
        <div className="p-1.5 rounded-lg bg-white/5 text-slate-300">Clues Found: <strong className="text-emerald-300">100%</strong></div>
        <div className="p-1.5 rounded-lg bg-white/5 text-slate-300">Time: <strong className="text-amber-300">01:12</strong></div>
        <div className="p-1.5 rounded-lg bg-white/5 text-slate-300">Rank: <strong className="text-cyan-300">Senior Sleuth</strong></div>
      </div>
    </div>
  );
};

/* =========================================================================
   4. VISUAL DEMO FOR: Virus Invasion – Shield Defender
   ========================================================================= */
const VirusInvasionVisualDemo: React.FC<{ step: number; tick: number }> = ({ step, tick }) => {
  if (step === 0) {
    // Step 1: Defense Grid & Core
    return (
      <div className="w-56 h-36 border border-rose-500/40 rounded-2xl bg-[#14081c] p-2 relative flex flex-col justify-between overflow-hidden">
        <div className="flex justify-around text-[9px] text-rose-300 font-mono">
          <span>Trojan.exe</span>
          <span>RansomCrypt</span>
        </div>
        <div className="absolute inset-x-2 bottom-6 h-1 bg-cyan-400/40" />
        <div className="p-1.5 rounded-xl bg-rose-600/30 border border-rose-400 text-white text-[9px] text-center font-extrabold flex items-center justify-center gap-1">
          <Shield className="w-3 h-3 text-rose-400" /> System Core Defense
        </div>
      </div>
    );
  }

  if (step === 1) {
    // Step 2: Tapping Descending Viruses
    const virusY = 10 + (tick % 18) * 3;
    return (
      <div className="w-full flex flex-col items-center gap-2 py-2">
        <div className="w-56 h-28 border border-rose-500/40 rounded-2xl bg-[#14081c] p-2 relative overflow-hidden">
          <div
            style={{ top: `${virusY}px`, left: '40%' }}
            className="absolute p-1.5 rounded-xl bg-rose-500/40 border border-rose-400 text-rose-200 text-[10px] font-black flex items-center gap-1 shadow-[0_0_12px_#f43f5e]"
          >
            <ShieldAlert className="w-3.5 h-3.5 text-rose-400" />
            <span>Trojan</span>
          </div>
          <div className="absolute bottom-1 inset-x-2 text-[9px] text-center text-cyan-300 font-mono">
            Tap / Click to Destroy
          </div>
        </div>
      </div>
    );
  }

  if (step === 2) {
    // Step 3: Armored Ransomware & EMP Shockwaves
    return (
      <div className="w-full flex items-center justify-center gap-4 py-2">
        <div className="p-2.5 rounded-2xl bg-amber-500/20 border border-amber-400 text-center space-y-0.5">
          <div className="text-[10px] font-black text-amber-300">RANSOMWARE</div>
          <div className="text-[8px] text-slate-300">Needs 2 Hits to Crack</div>
        </div>
        <div className="p-2.5 rounded-2xl bg-cyan-500/20 border border-cyan-400 text-center space-y-0.5 animate-pulse">
          <Zap className="w-4 h-4 text-cyan-300 mx-auto" />
          <div className="text-[10px] font-black text-cyan-300">EMP BOMB ORB</div>
          <div className="text-[8px] text-slate-300">Clears Screen Threat Wave</div>
        </div>
      </div>
    );
  }

  if (step === 3) {
    // Step 4: Combos & Shield Recovery
    return (
      <div className="w-full flex items-center justify-center gap-4 py-2">
        <div className="p-3 rounded-2xl bg-gradient-to-r from-rose-500 to-amber-500 text-white text-center">
          <div className="text-xl font-black font-mono animate-bounce">3X COMBO</div>
          <div className="text-[9px] font-bold">Fast Defense Multiplier</div>
        </div>
        <div className="p-3 rounded-2xl bg-emerald-500/20 border border-emerald-400 text-emerald-300 text-center">
          <Shield className="w-5 h-5 mx-auto" />
          <div className="text-[10px] font-extrabold">+1 Shield Restored</div>
        </div>
      </div>
    );
  }

  // Step 5: Summary
  return (
    <div className="w-full max-w-xs p-3 rounded-2xl bg-[#14081c] border border-rose-500/40 text-center space-y-2">
      <div className="text-xs font-black text-white uppercase tracking-wider">
        System Defense Debrief
      </div>
      <div className="grid grid-cols-2 gap-2 text-left text-[10px]">
        <div className="p-1.5 rounded-lg bg-white/5 text-slate-300">Score: <strong className="text-rose-300">180 pts</strong></div>
        <div className="p-1.5 rounded-lg bg-white/5 text-slate-300">Viruses Cleared: <strong className="text-emerald-300">18</strong></div>
        <div className="p-1.5 rounded-lg bg-white/5 text-slate-300">Breaches: <strong className="text-cyan-300">0</strong></div>
        <div className="p-1.5 rounded-lg bg-white/5 text-slate-300">Accuracy: <strong className="text-amber-300">100%</strong></div>
      </div>
    </div>
  );
};
