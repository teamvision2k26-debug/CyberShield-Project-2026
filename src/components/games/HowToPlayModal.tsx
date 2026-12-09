import React, { useState } from 'react';
import { Play, Pause, RotateCcw, X, Shield, Sparkles, CheckCircle2 } from 'lucide-react';
import { arcadeSfx } from './arcadeAudio';

interface HowToPlayModalProps {
  gameTitle: string;
  isOpen: boolean;
  onClose: () => void;
  rules: string[];
  howToPlay: string[];
  scoringTips: string[];
}

export const HowToPlayModal: React.FC<HowToPlayModalProps> = ({
  gameTitle,
  isOpen,
  onClose,
  rules,
  howToPlay,
  scoringTips,
}) => {
  const [isPlayingDemo, setIsPlayingDemo] = useState(true);
  const [demoStep, setDemoStep] = useState(1);

  if (!isOpen) return null;

  const handleToggleDemo = () => {
    arcadeSfx.click();
    setIsPlayingDemo((p) => !p);
  };

  const handleResetDemo = () => {
    arcadeSfx.click();
    setDemoStep(1);
    setIsPlayingDemo(true);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`How to Play: ${gameTitle}`}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn"
    >
      <div className="relative w-full max-w-2xl rounded-3xl bg-[#0A132F] border-2 border-cyan-400/40 p-6 sm:p-8 space-y-6 shadow-[0_25px_80px_rgba(2,6,23,0.85)] max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-cyan-500/20 border border-cyan-400/40 text-cyan-300">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <div className="text-xs font-bold uppercase tracking-wider text-cyan-300">
                Interactive Video & Tutorial Guide
              </div>
              <h2 className="text-xl sm:text-2xl font-extrabold text-white">
                How to Play: {gameTitle}
              </h2>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              arcadeSfx.click();
              onClose();
            }}
            aria-label="Close tutorial modal"
            className="p-2.5 rounded-xl bg-white/5 hover:bg-white/10 border border-white/15 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Animated Tutorial Simulator / Video Screen */}
        <div className="relative rounded-2xl bg-[#060D24] border border-cyan-400/30 p-5 space-y-4 overflow-hidden">
          <div className="absolute top-0 right-0 w-48 h-48 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />
          <div className="flex items-center justify-between">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Animated Gameplay Demonstration</span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleDemo}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                title={isPlayingDemo ? 'Pause' : 'Play'}
              >
                {isPlayingDemo ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={handleResetDemo}
                className="p-2 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                title="Restart Tutorial"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#0D173D] border border-white/10 space-y-2.5 text-center sm:text-left">
            {demoStep === 1 && (
              <div className="space-y-2 animate-fadeIn">
                <div className="text-sm font-extrabold text-cyan-300">Step 1: Real-Time Arcade Controls</div>
                <p className="text-sm text-slate-200">
                  Use keyboard keys (Arrows / WASD), mouse movement, or touch gestures on screen to pilot your shield, catcher, builder, or defense units in real time.
                </p>
              </div>
            )}
            {demoStep === 2 && (
              <div className="space-y-2 animate-fadeIn">
                <div className="text-sm font-extrabold text-violet-300">Step 2: Complete Fast Action Targets</div>
                <p className="text-sm text-slate-200">
                  Catch harmful viruses, block cyber lasers, navigate mazes, build towers, or rescue city devices before health or time runs out.
                </p>
              </div>
            )}
            {demoStep === 3 && (
              <div className="space-y-2 animate-fadeIn">
                <div className="text-sm font-extrabold text-emerald-300">Step 3: Score XP, Coins & Unlock Levels</div>
                <p className="text-sm text-slate-200">
                  Earn up to 3 stars and cyber coins on every stage! Completing each level unlocks the next stage permanently up to Level 05.
                </p>
              </div>
            )}
          </div>

          <div className="flex items-center justify-center gap-2 pt-1">
            {[1, 2, 3].map((step) => (
              <button
                key={step}
                type="button"
                onClick={() => setDemoStep(step)}
                className={`w-2.5 h-2.5 rounded-full transition-all cursor-pointer ${
                  demoStep === step ? 'bg-cyan-400 w-8' : 'bg-slate-600'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Rules & Instructions Sections */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm">
          <div className="space-y-3 rounded-2xl bg-[#0F1A3D] border border-white/10 p-4">
            <h3 className="font-extrabold text-cyan-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
              <span>Game Rules & Objectives</span>
            </h3>
            <ul className="space-y-2 text-slate-300">
              {rules.map((rule, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-cyan-400 font-mono font-bold">•</span>
                  <span>{rule}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-3 rounded-2xl bg-[#0F1A3D] border border-white/10 p-4">
            <h3 className="font-extrabold text-violet-300 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-violet-400 shrink-0" />
              <span>How to Complete Challenges</span>
            </h3>
            <ul className="space-y-2 text-slate-300">
              {howToPlay.map((how, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <span className="text-violet-400 font-mono font-bold">•</span>
                  <span>{how}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Scoring & Rewards Tips */}
        <div className="rounded-2xl bg-[#0F1A3D] border border-white/10 p-4 space-y-2">
          <h3 className="font-extrabold text-emerald-300 text-sm">Scoring & Rewards</h3>
          <ul className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs text-slate-300">
            {scoringTips.map((tip, idx) => (
              <li key={idx} className="p-2.5 rounded-xl bg-[#070E24] border border-white/5 flex items-center gap-2">
                <span className="text-emerald-400 font-bold font-mono">0{idx + 1}</span>
                <span>{tip}</span>
              </li>
            ))}
          </ul>
        </div>

        <button
          type="button"
          onClick={() => {
            arcadeSfx.click();
            onClose();
          }}
          className="w-full min-h-[48px] py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 hover:brightness-110 text-base font-extrabold text-white shadow-lg transition-all cursor-pointer"
        >
          Got It! Let's Play
        </button>
      </div>
    </div>
  );
};
