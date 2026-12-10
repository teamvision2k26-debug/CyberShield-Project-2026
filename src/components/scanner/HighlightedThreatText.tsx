import React, { useMemo } from 'react';
import { AlertTriangle, Crosshair, Link2, ShieldCheck } from 'lucide-react';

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
  headingLabel = 'Suspicious Element Highlighting & Evidence',
  warningSigns = [],
}) => {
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
    <div className="rounded-2xl bg-[#070C1E]/90 border border-indigo-400/25 p-4 sm:p-5 space-y-3.5">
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

        <span className="text-[11px] font-medium text-slate-400 tabular-nums">
          {highlightedMatches.length === 0
            ? 'No high-risk keywords highlighted'
            : `${highlightedMatches.length} flagged ${
                highlightedMatches.length === 1 ? 'element' : 'elements'
              }`}
        </span>
      </div>

      {/* Inline Highlighted Message / Email / URL */}
      <div
        dir="auto"
        className="p-3.5 rounded-xl bg-[#040714]/85 border border-white/10 text-xs sm:text-sm leading-relaxed text-slate-200 whitespace-pre-wrap break-words font-normal"
      >
        {segments.map((seg, idx) => {
          if (seg.kind === 'plain') {
            return <React.Fragment key={idx}>{seg.value}</React.Fragment>;
          }

          if (seg.kind === 'url') {
            return (
              <mark
                key={idx}
                title="Detected Link / URL"
                className="inline-flex items-center gap-1 mx-0.5 px-1.5 py-0.5 rounded bg-violet-500/25 text-cyan-200 border-b-2 border-cyan-400 font-mono text-[11px] sm:text-xs font-semibold break-all"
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
                title="High-Risk Financial or Urgency Trigger"
                className="mx-0.5 px-1.5 py-0.5 rounded bg-rose-500/25 text-rose-200 border-b-2 border-rose-400 font-semibold"
              >
                {seg.value}
              </mark>
            );
          }

          return (
            <mark
              key={idx}
              title="Flagged Indicator"
              className="mx-0.5 px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-200 border-b-2 border-amber-400 font-semibold"
            >
              {seg.value}
            </mark>
          );
        })}
      </div>

      {/* Evidence Explanation Breakdown */}
      {highlightedMatches.length > 0 && (
        <div className="space-y-2 pt-1 border-t border-white/10">
          <span className="block text-[11px] font-bold uppercase tracking-wider text-cyan-300">
            Evidence Breakdown &amp; Risk Influence
          </span>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {highlightedMatches.map((match, i) => {
              const isUrl = match.kind === 'url';
              const isCred = match.kind === 'credential';
              const badgeBg = isCred
                ? 'bg-rose-500/10 border-rose-400/30 text-rose-200'
                : isUrl
                  ? 'bg-violet-500/10 border-violet-400/30 text-cyan-200'
                  : 'bg-amber-500/10 border-amber-400/30 text-amber-200';

              const explanation = isUrl
                ? 'External link or URL domain requiring independent verification; elevates phishing risk score.'
                : isCred
                  ? 'High-pressure urgency or sensitive data request (OTP/PIN/Password/Account Block); significantly increases risk score.'
                  : 'Suspicious keyword or phrase associated with impersonation or deceptive lures.';

              return (
                <div key={i} className={`p-2.5 rounded-xl border text-xs space-y-1 ${badgeBg}`}>
                  <div className="font-bold font-mono tracking-tight text-white flex items-center justify-between">
                    <span>"{match.value}"</span>
                    <span className="text-[10px] uppercase tracking-wider font-semibold opacity-80">
                      {isCred ? 'Urgent / Threat' : isUrl ? 'URL Link' : 'Suspicious Cue'}
                    </span>
                  </div>
                  <p className="text-[11px] opacity-90 leading-snug">{explanation}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {highlightedMatches.length > 0 && (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] text-slate-400 pt-1">
          <span className="inline-flex items-center gap-1 text-rose-300 font-medium">
            <AlertTriangle className="w-3 h-3" />
            <span>Red highlight: urgent/credential trigger</span>
          </span>
          <span aria-hidden="true">·</span>
          <span className="text-cyan-300 font-medium">Cyan highlight: external URL</span>
          <span aria-hidden="true">·</span>
          <span className="text-amber-300 font-medium">Amber highlight: flagged phrase</span>
        </div>
      )}
    </div>
  );
};
