import React from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  MinusCircle,
  Scale,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import type { ScoreBreakdown } from '../../types';

interface ScoreBreakdownPanelProps {
  breakdown?: ScoreBreakdown;
  compact?: boolean;
}

export const ScoreBreakdownPanel: React.FC<ScoreBreakdownPanelProps> = ({
  breakdown,
  compact = false,
}) => {
  if (!breakdown) return null;

  const labels = {
    title: breakdown.labels?.title || 'Score Transparency & Breakdown',
    whyThisScore: breakdown.labels?.whyThisScore || 'Why It Received This Score',
    increasingIndicators:
      breakdown.labels?.increasingIndicators || 'Indicators That Increased Score',
    absentIndicators:
      breakdown.labels?.absentIndicators || 'Checked Indicators Not Detected',
    dampenersLabel: breakdown.labels?.dampenersLabel || 'Safe Context Dampeners',
    calculationLabel: breakdown.labels?.calculationLabel || 'Scoring Calculation',
    noIncreasingIndicators:
      breakdown.labels?.noIncreasingIndicators ||
      'No risk-increasing scam indicators were triggered.',
    noneAbsent:
      breakdown.labels?.noneAbsent || 'All monitored threat categories were triggered.',
  };

  return (
    <div
      className={`rounded-2xl bg-[#030A1F]/90 border border-cyan-400/25 ${
        compact ? 'p-3.5 space-y-3' : 'p-4 space-y-3.5'
      }`}
    >
      {/* Header & Score Formula */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-white/10">
        <div className="flex items-center gap-2">
          <Scale className="w-4 h-4 text-cyan-300 shrink-0" />
          <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-200">
            {labels.title}
          </h4>
        </div>
        <div className="flex items-center gap-2 text-[11px] font-mono text-slate-300 tabular-nums">
          <span className="text-slate-400">{labels.calculationLabel}:</span>
          <span className="text-white font-semibold">{breakdown.calculationNote}</span>
        </div>
      </div>

      {/* Clear Score Explanation */}
      <div className="rounded-xl bg-white/[0.03] border border-white/10 p-3 space-y-1">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] font-bold uppercase tracking-wider text-cyan-300 flex items-center gap-1.5">
            <Activity className="w-3.5 h-3.5 shrink-0" />
            <span>{labels.whyThisScore}</span>
          </span>
          <span className="text-xs font-mono font-extrabold text-white tabular-nums">
            {breakdown.finalScore} / {breakdown.maxPossibleScore}
          </span>
        </div>
        <p className="text-xs text-slate-200 leading-relaxed">{breakdown.summary}</p>
      </div>

      {/* Two-Column Breakdown: Present vs Absent Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {/* Column 1: Indicators That Increased Score (+ any Safe Context Dampeners) */}
        <div className="rounded-xl bg-white/[0.025] border border-white/10 p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-200 flex items-center gap-1.5">
              <TrendingUp className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span>{labels.increasingIndicators}</span>
            </span>
            <span className="text-[11px] font-mono font-bold text-slate-300 tabular-nums">
              {breakdown.detectedIndicators.length}
            </span>
          </div>

          {breakdown.detectedIndicators.length > 0 ? (
            <ul className="space-y-2">
              {breakdown.detectedIndicators.map((ind, idx) => {
                const isBaseline = ind.impactType === 'baseline';
                return (
                  <li
                    key={`${ind.id}-${idx}`}
                    className="rounded-lg bg-[#050E2A]/90 border border-white/10 px-2.5 py-2 space-y-1"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-xs font-semibold text-white flex items-start gap-1.5 leading-snug">
                        {isBaseline ? (
                          <MinusCircle className="w-3.5 h-3.5 text-cyan-300 shrink-0 mt-0.5" />
                        ) : (
                          <AlertTriangle className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                        )}
                        <span>{ind.label}</span>
                      </span>
                      <span
                        className={`text-[11px] font-mono font-bold tabular-nums shrink-0 ${
                          isBaseline ? 'text-cyan-300' : 'text-rose-300'
                        }`}
                      >
                        {ind.impact >= 0 ? `+${ind.impact}` : ind.impact}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 leading-relaxed pl-5">
                      {ind.detail}
                    </p>
                    {ind.matchedEvidence && (
                      <div className="pl-5 text-[11px] font-mono text-amber-200/90 break-all">
                        Matched: {ind.matchedEvidence}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="flex items-start gap-2 text-xs text-emerald-200 py-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <span>{labels.noIncreasingIndicators}</span>
            </div>
          )}

          {breakdown.dampeners.length > 0 && (
            <div className="pt-2 border-t border-white/10 space-y-1.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                <TrendingDown className="w-3.5 h-3.5 shrink-0" />
                <span>{labels.dampenersLabel}</span>
              </span>
              {breakdown.dampeners.map((d, i) => (
                <div
                  key={`${d.id}-${i}`}
                  className="flex items-start justify-between gap-2 rounded-lg bg-emerald-500/10 border border-emerald-400/25 px-2.5 py-1.5 text-[11px] text-emerald-100"
                >
                  <span>{d.detail}</span>
                  <span className="font-mono font-bold text-emerald-300 tabular-nums shrink-0">
                    {d.impact}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Column 2: Checked Indicators Not Detected */}
        <div className="rounded-xl bg-white/[0.025] border border-white/10 p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>{labels.absentIndicators}</span>
            </span>
            <span className="text-[11px] font-mono font-bold text-slate-300 tabular-nums">
              {breakdown.absentIndicators.length}
            </span>
          </div>

          {breakdown.absentIndicators.length > 0 ? (
            <ul className="space-y-1.5">
              {breakdown.absentIndicators.map((abs) => (
                <li
                  key={abs.id}
                  className="flex items-center gap-2 text-xs text-slate-300 rounded-lg bg-[#050E2A]/60 border border-white/5 px-2.5 py-1.5"
                >
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="leading-snug">{abs.label}</span>
                </li>
              ))}
            </ul>
          ) : (
            <div className="text-xs text-slate-300 py-1">{labels.noneAbsent}</div>
          )}
        </div>
      </div>
    </div>
  );
};
