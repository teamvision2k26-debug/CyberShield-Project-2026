import React, { useMemo, useState } from 'react';
import { AlertTriangle, Crosshair, Link2, ShieldCheck, HelpCircle } from 'lucide-react';

interface HighlightedThreatTextProps {
  text: string;
  flaggedTokens: string[];
  verdict: 'Safe Indicators' | 'Suspicious' | 'High Risk' | 'Uncertain';
  headingLabel?: string;
  warningSigns?: string[];
}

interface TextSegment {
  value: string;
  kind: 'plain' | 'url' | 'credential' | 'token';
}

const CREDENTIAL_TERMS_RE =
  /\b(otp|pin|cvv|kyc|password|anydesk|teamviewer|rustdesk|upi|refund|blocked|suspended|urgent|immediately|verify|expire|lottery|prize|arrest|diamonds|uc|robux|giveaway|tournament|registration fee|entry fee|redeem|banned|appeal|backup code|top-up|deleted|delete|or else|blackmail|extortion|give me|guaranteed)\b|ತುರ್ತು|ಬ್ಲಾಕ್|ಒಟಿಪಿ|ಡಿಲೀಟ್|ओटीपी|तुरंत|ब्लॉक|केवाईसी|पिन|डिलीट/i;

const URL_EXTRACT_RE = /https?:\/\/[^\s<>"']+|(?:www\.)[^\s<>"']+/gi;

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function segmentThreatText(text: string, flaggedTokens: string[]): TextSegment[] {
  if (!text) return [];

  const urls = text.match(URL_EXTRACT_RE) || [];
  const rawTokens = [...flaggedTokens, ...urls]
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);

  const builtInTerms = [
    'OTP',
    'PIN',
    'CVV',
    'KYC',
    'AnyDesk',
    'TeamViewer',
    'RustDesk',
    'password',
    'suspended',
    'blocked',
    'urgent',
    'immediately',
    'verify',
    'lottery',
    'diamonds',
    'giveaway',
    'tournament',
    'registration fee',
    'entry fee',
    'banned',
    'appeal',
    'backup code',
    'top-up',
    'redeem',
    'account will be deleted',
    'or else',
    'deleted',
    'blackmail',
    'extortion',
    'ತುರ್ತು',
    'ಬ್ಲಾಕ್',
    'ಡಿಲೀಟ್',
    'ओटीपी',
    'तुरंत',
    'ब्लॉक',
    'डिलीट',
  ];

  const uniquePatterns = Array.from(
    new Set([...rawTokens, ...builtInTerms.filter((term) => text.toLowerCase().includes(term.toLowerCase()))])
  ).sort((a, b) => b.length - a.length);

  if (uniquePatterns.length === 0) {
    return [{ value: text, kind: 'plain' }];
  }

  const combined = new RegExp(`(${uniquePatterns.map(escapeRegex).join('|')})`, 'gi');
  const parts = text.split(combined);
  const segments: TextSegment[] = [];

  for (const part of parts) {
    if (!part) continue;
    const isMatchedPattern = uniquePatterns.some(
      (p) => p.toLowerCase() === part.toLowerCase()
    );
    if (!isMatchedPattern) {
      segments.push({ value: part, kind: 'plain' });
      continue;
    }

    if (/^(https?:\/\/|www\.)/i.test(part)) {
      segments.push({ value: part, kind: 'url' });
    } else if (CREDENTIAL_TERMS_RE.test(part)) {
      segments.push({ value: part, kind: 'credential' });
    } else {
      segments.push({ value: part, kind: 'token' });
    }
  }

  return segments;
}

export const HighlightedThreatText: React.FC<HighlightedThreatTextProps> = ({
  text,
  flaggedTokens,
  verdict,
  headingLabel = 'Submitted Message & Suspicious Keyword Highlighting',
  warningSigns = [],
}) => {
  const [activeToken, setActiveToken] = useState<string | null>(null);

  const segments = useMemo(
    () => segmentThreatText(text, flaggedTokens),
    [text, flaggedTokens]
  );

  const highlightedMatches = useMemo(() => {
    const items = segments.filter((s) => s.kind !== 'plain');
    const seen = new Set<string>();
    return items.filter((item) => {
      const k = item.value.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  }, [segments]);

  if (!text.trim()) return null;

  const isSafe = verdict === 'Safe Indicators' && highlightedMatches.length === 0;

  return (
    <div className="rounded-2xl bg-[#070C1E]/95 border border-cyan-400/35 p-4 sm:p-5 space-y-4 shadow-[0_12px_40px_rgba(34,211,238,0.15)]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {isSafe ? (
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          ) : (
            <Crosshair className="w-4 h-4 text-cyan-300 shrink-0" />
          )}
          <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-200">
            {headingLabel}
          </h4>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] font-medium text-slate-300 bg-cyan-500/10 px-2.5 py-1 rounded-lg border border-cyan-400/20">
            {highlightedMatches.length === 0
              ? 'No high-risk keywords detected'
              : `${highlightedMatches.length} flagged ${
                  highlightedMatches.length === 1 ? 'phrase' : 'phrases'
                } highlighted`}
          </span>
        </div>
      </div>

      <p className="text-[11px] text-slate-300 flex items-center gap-1.5 italic">
        <HelpCircle className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
        <span>Click or tap any colored keyword in the message below to inspect why it was flagged.</span>
      </p>

      {/* Interactive Highlighted Message Display */}
      <div
        dir="auto"
        className="p-4 rounded-xl bg-[#040714]/90 border border-cyan-400/25 text-xs sm:text-sm leading-relaxed text-slate-100 whitespace-pre-wrap break-words font-normal shadow-inner"
      >
        {segments.map((seg, idx) => {
          if (seg.kind === 'plain') {
            return <React.Fragment key={idx}>{seg.value}</React.Fragment>;
          }

          const isSelected = activeToken?.toLowerCase() === seg.value.toLowerCase();

          if (seg.kind === 'url') {
            return (
              <mark
                key={idx}
                onClick={() => setActiveToken(isSelected ? null : seg.value)}
                tabIndex={0}
                role="button"
                aria-label={`URL threat: ${seg.value}. Click for explanation.`}
                title="Click to view why this URL was flagged"
                className={`inline-flex items-center gap-1 mx-0.5 px-1.5 py-0.5 rounded transition-all cursor-pointer font-mono text-[11px] sm:text-xs font-semibold break-all ${
                  isSelected
                    ? 'bg-violet-500 text-white shadow-[0_0_15px_rgba(139,92,246,0.8)] scale-105 ring-2 ring-white'
                    : 'bg-violet-500/30 text-cyan-200 border-b-2 border-cyan-400 hover:bg-violet-500/40'
                }`}
              >
                <Link2 className="w-3 h-3 text-cyan-300 shrink-0" />
                <span>{seg.value}</span>
              </mark>
            );
          }

          if (seg.kind === 'credential') {
            return (
              <mark
                key={idx}
                onClick={() => setActiveToken(isSelected ? null : seg.value)}
                tabIndex={0}
                role="button"
                aria-label={`High-risk trigger: ${seg.value}. Click for explanation.`}
                title="Click to view why this financial or urgency trigger was flagged"
                className={`mx-0.5 px-1.5 py-0.5 rounded transition-all cursor-pointer font-semibold ${
                  isSelected
                    ? 'bg-rose-600 text-white shadow-[0_0_15px_rgba(244,63,94,0.9)] scale-105 ring-2 ring-white'
                    : 'bg-rose-500/30 text-rose-200 border-b-2 border-rose-400 hover:bg-rose-500/45'
                }`}
              >
                {seg.value}
              </mark>
            );
          }

          return (
            <mark
              key={idx}
              onClick={() => setActiveToken(isSelected ? null : seg.value)}
              tabIndex={0}
              role="button"
              aria-label={`Suspicious phrase: ${seg.value}. Click for explanation.`}
              title="Click to view why this phrase was flagged"
              className={`mx-0.5 px-1.5 py-0.5 rounded transition-all cursor-pointer font-semibold ${
                isSelected
                  ? 'bg-amber-600 text-white shadow-[0_0_15px_rgba(245,158,11,0.9)] scale-105 ring-2 ring-white'
                  : 'bg-amber-500/25 text-amber-200 border-b-2 border-amber-400 hover:bg-amber-500/40'
              }`}
            >
              {seg.value}
            </mark>
          );
        })}
      </div>

      {/* Dynamic Evidence Breakdown & Risk Influence */}
      {highlightedMatches.length > 0 && (
        <div className="space-y-2.5 pt-2 border-t border-cyan-400/20">
          <div className="flex items-center justify-between">
            <span className="block text-[11px] font-bold uppercase tracking-wider text-cyan-300">
              Evidence Breakdown &amp; Phrase Analysis
            </span>
            {activeToken && (
              <button
                type="button"
                onClick={() => setActiveToken(null)}
                className="text-[10px] text-cyan-400 hover:text-cyan-300 underline cursor-pointer"
              >
                Clear Selection
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {highlightedMatches.map((match, i) => {
              const isUrl = match.kind === 'url';
              const isCred = match.kind === 'credential';
              const isCurrentActive = activeToken?.toLowerCase() === match.value.toLowerCase();

              const badgeBg = isCurrentActive
                ? 'bg-cyan-500/20 border-cyan-400 text-white ring-2 ring-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.3)]'
                : isCred
                  ? 'bg-rose-500/10 border-rose-400/30 text-rose-100 hover:border-rose-400/60'
                  : isUrl
                    ? 'bg-violet-500/10 border-violet-400/30 text-cyan-100 hover:border-violet-400/60'
                    : 'bg-amber-500/10 border-amber-400/30 text-amber-100 hover:border-amber-400/60';

              const explanation = isUrl
                ? 'External link or URL domain requiring independent verification; elevates phishing risk score.'
                : isCred
                  ? 'High-pressure urgency or sensitive financial/account data request (OTP/PIN/Password/Account Block); significantly increases risk score.'
                  : 'Suspicious keyword or phrase associated with impersonation, false promises, or deceptive lures.';

              return (
                <div
                  key={i}
                  onClick={() => setActiveToken(isCurrentActive ? null : match.value)}
                  className={`p-3 rounded-xl border text-xs space-y-1.5 cursor-pointer transition-all ${badgeBg}`}
                >
                  <div className="font-bold font-mono tracking-tight text-white flex items-center justify-between">
                    <span className="px-1.5 py-0.5 rounded bg-black/45 border border-white/15">"{match.value}"</span>
                    <span className="text-[10px] uppercase tracking-wider font-semibold opacity-90">
                      {isCred ? 'Urgent / Threat' : isUrl ? 'URL Link' : 'Suspicious Cue'}
                    </span>
                  </div>
                  <p className="text-[11px] opacity-95 leading-snug">{explanation}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {highlightedMatches.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-slate-300 pt-1 border-t border-white/10">
          <span className="inline-flex items-center gap-1 text-rose-300 font-medium">
            <AlertTriangle className="w-3 h-3" />
            <span>Red: urgent / financial trigger</span>
          </span>
          <span aria-hidden="true">·</span>
          <span className="text-cyan-300 font-medium">Violet: external URL</span>
          <span aria-hidden="true">·</span>
          <span className="text-amber-300 font-medium">Amber: suspicious phrase</span>
        </div>
      )}
    </div>
  );
};
