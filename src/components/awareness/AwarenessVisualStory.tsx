import React from 'react';
import { Volume2, AlertTriangle, Ban, ShieldCheck, ArrowRight, PhoneCall } from 'lucide-react';
import type { SupportedLanguage } from '../../types';
import {
  AWARENESS_VISUAL_STORIES,
  type StoryStep,
} from '../../data/awarenessVisualStories';

interface AwarenessVisualStoryProps {
  guideId: string;
  language: SupportedLanguage;
  onSpeakText: (text: string) => void;
  activeSpeakingGuideId: string | null;
  isSpeaking: boolean;
}

const SceneSvg: React.FC<{ guideId: string; sceneType: StoryStep['sceneType'] }> = ({
  guideId,
  sceneType,
}) => {
  const bg =
    sceneType === 'lure' ? '#291D0A' : sceneType === 'trap' ? '#2A0B14' : '#06261E';
  const stroke =
    sceneType === 'lure' ? '#FBBF24' : sceneType === 'trap' ? '#FB7185' : '#34D399';
  const surface =
    sceneType === 'lure' ? '#0F172A' : sceneType === 'trap' ? '#130912' : '#051B18';

  if (sceneType === 'shield') {
    return (
      <svg viewBox="0 0 160 110" className="w-full h-28" fill="none" aria-hidden="true">
        <rect x="4" y="4" width="152" height="102" rx="16" fill={bg} stroke="rgba(52,211,153,0.28)" strokeWidth="1.5" />
        {/* Safe Shield Center */}
        <path
          d="M80 18L50 30V54C50 74 63 89 80 95C97 89 110 74 110 54V30L80 18Z"
          fill={surface}
          stroke={stroke}
          strokeWidth="3.5"
        />
        {guideId === 'guide-upi-scams' && (
          <>
            <text x="80" y="64" textAnchor="middle" fontSize="24" fontWeight="900" fill="#34D399">
              ₹✓
            </text>
            <circle cx="128" cy="30" r="14" fill="#3B0D16" stroke="#FB7185" strokeWidth="2.5" />
            <text x="128" y="34" textAnchor="middle" fontSize="11" fontWeight="900" fill="#FDA4AF">
              PIN
            </text>
            <line x1="118" y1="20" x2="138" y2="40" stroke="#FB7185" strokeWidth="3" />
          </>
        )}
        {guideId === 'guide-banking-fraud' && (
          <>
            <rect x="65" y="40" width="30" height="24" rx="4" fill="#064E3B" stroke="#34D399" strokeWidth="2.5" />
            <path d="M62 40L80 28L98 40" stroke="#34D399" strokeWidth="2.5" strokeLinejoin="round" />
            <path d="M73 52L78 57L88 47" stroke="#6EE7B7" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          </>
        )}
        {(guideId === 'guide-otp-fraud' || guideId === 'guide-phishing-attacks') && (
          <>
            <rect x="66" y="50" width="28" height="22" rx="5" fill="#064E3B" stroke="#34D399" strokeWidth="2.5" />
            <path d="M72 50V43C72 38 75.5 35 80 35C84.5 35 88 38 88 43V50" stroke="#34D399" strokeWidth="2.5" />
            <circle cx="80" cy="61" r="3" fill="#6EE7B7" />
          </>
        )}
        {(guideId === 'guide-social-media' || guideId === 'guide-fake-helplines') && (
          <>
            <circle cx="80" cy="54" r="16" fill="#064E3B" stroke="#34D399" strokeWidth="2.5" />
            <path
              d="M73 48C73 48 75 56 80 59C83 61 87 62 87 62L89 58L85 56L83 58C80 56 78 54 76 51L78 49L76 45L73 48Z"
              fill="#6EE7B7"
            />
          </>
        )}
        {(guideId === 'guide-fake-jobs' || guideId === 'guide-ecommerce-scams') && (
          <path
            d="M67 54L76 63L94 43"
            stroke="#34D399"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}
        {/* Green Check Badge */}
        <circle cx="30" cy="28" r="12" fill="#10B981" />
        <path d="M24 28L28 32L36 24" stroke="#022C22" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  if (sceneType === 'trap') {
    return (
      <svg viewBox="0 0 160 110" className="w-full h-28" fill="none" aria-hidden="true">
        <rect x="4" y="4" width="152" height="102" rx="16" fill={bg} stroke="rgba(251,113,133,0.3)" strokeWidth="1.5" />
        <rect x="24" y="20" width="46" height="72" rx="9" fill={surface} stroke={stroke} strokeWidth="2.5" />
        <line x1="36" y1="27" x2="58" y2="27" stroke="#64748B" strokeWidth="2.5" strokeLinecap="round" />
        {guideId === 'guide-upi-scams' || guideId === 'guide-ecommerce-scams' ? (
          <text x="47" y="60" textAnchor="middle" fontSize="15" fontWeight="900" fill="#FDA4AF">
            -₹💸
          </text>
        ) : guideId === 'guide-otp-fraud' ? (
          <text x="47" y="58" textAnchor="middle" fontSize="13" fontWeight="900" fill="#FDA4AF">
            OTP🔓
          </text>
        ) : guideId === 'guide-banking-fraud' ? (
          <text x="47" y="58" textAnchor="middle" fontSize="14" fontWeight="900" fill="#FDA4AF">
            👁️PIN
          </text>
        ) : (
          <text x="47" y="58" textAnchor="middle" fontSize="17" fontWeight="900" fill="#FDA4AF">
            ⚠️!
          </text>
        )}

        <path d="M74 56H98" stroke="#FB7185" strokeWidth="3.5" strokeLinecap="round" strokeDasharray="4 3" />
        <path d="M93 50L101 56L93 62" stroke="#FB7185" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />

        <circle cx="122" cy="56" r="22" fill={surface} stroke="#FB7185" strokeWidth="3" />
        <text x="122" y="63" textAnchor="middle" fontSize="22">
          🦹
        </text>
        <circle cx="136" cy="24" r="12" fill="#E11D48" />
        <path d="M131 19L141 29M141 19L131 29" stroke="#FFF" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 160 110" className="w-full h-28" fill="none" aria-hidden="true">
      <rect x="4" y="4" width="152" height="102" rx="16" fill={bg} stroke="rgba(251,191,36,0.3)" strokeWidth="1.5" />
      <rect x="52" y="14" width="56" height="82" rx="10" fill={surface} stroke={stroke} strokeWidth="2.5" />
      <rect x="60" y="26" width="40" height="30" rx="6" fill="#451A03" stroke="#F59E0B" strokeWidth="1.5" />
      <text x="80" y="47" textAnchor="middle" fontSize="20">
        {guideId === 'guide-upi-scams'
          ? '📲'
          : guideId === 'guide-phishing-attacks'
          ? '🎣'
          : guideId === 'guide-otp-fraud'
          ? '🔑'
          : guideId === 'guide-fake-jobs'
          ? '💼'
          : guideId === 'guide-social-media'
          ? '👥'
          : guideId === 'guide-fake-helplines'
          ? '☎️'
          : guideId === 'guide-ecommerce-scams'
          ? '🛍️'
          : '📞'}
      </text>
      <rect x="64" y="64" width="32" height="12" rx="6" fill="#F59E0B" />
      <text x="80" y="73" textAnchor="middle" fontSize="8" fontWeight="900" fill="#0F172A">
        ALERT!
      </text>
      <path d="M26 20L38 40H14L26 20Z" fill="#F59E0B" stroke="#FDE68A" strokeWidth="1.5" strokeLinejoin="round" />
      <text x="26" y="37" textAnchor="middle" fontSize="11" fontWeight="900" fill="#0F172A">
        !
      </text>
    </svg>
  );
};

export const AwarenessVisualStory: React.FC<AwarenessVisualStoryProps> = ({
  guideId,
  language,
  onSpeakText,
  activeSpeakingGuideId,
  isSpeaking,
}) => {
  const story = AWARENESS_VISUAL_STORIES[guideId];
  if (!story) return null;

  const labels = {
    storyHeading:
      language === 'kn'
        ? 'ಚಿತ್ರ ಕಥೆ (ನೋಡಿ ಮತ್ತು ಕೇಳಿ ಕಲಿಯಿರಿ)'
        : language === 'hi'
        ? 'चित्र कहानी (देखें और सुनकर समझें)'
        : 'Picture Story (Learn By Seeing & Listening)',
    listenStory:
      language === 'kn'
        ? 'ಪೂರ್ತಿ ಕಥೆ ಕೇಳಿ'
        : language === 'hi'
        ? 'पूरी कहानी सुनें'
        : 'Listen Full Story',
    playingStory:
      language === 'kn' ? 'ಓದುತ್ತಿದೆ...' : language === 'hi' ? 'चल रहा है...' : 'Playing...',
    realLifeHeading:
      language === 'kn'
        ? 'ನಿಜ ಜೀವನದ ಉದಾಹರಣೆ: ಮೋಸ vs ಸುರಕ್ಷತೆ'
        : language === 'hi'
        ? 'असली उदाहरण: धोखा बनाम सुरक्षा'
        : 'Real-Life Picture Example: Trap vs Safe',
    hearStep:
      language === 'kn' ? 'ಕೇಳಿ' : language === 'hi' ? 'सुनें' : 'Listen',
    stepWord: language === 'kn' ? 'ಹಂತ' : language === 'hi' ? 'कदम' : 'Step',
  };

  const isPlayingStory = activeSpeakingGuideId === `${guideId}-story` && isSpeaking;

  return (
    <div className="space-y-5 pt-4">
      {/* Header + One-Tap Full Picture Story Voice Button */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#0A1842]/90 via-[#121445]/85 to-[#071030]/90 border border-cyan-400/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
        <div className="flex items-center gap-3">
          <span className="text-2xl sm:text-3xl select-none" aria-hidden="true">
            {story.heroEmoji}
          </span>
          <h4 className="text-sm sm:text-base font-extrabold text-white">
            {labels.storyHeading}
          </h4>
        </div>

        <button
          type="button"
          onClick={() => onSpeakText(story.spokenFullStory[language])}
          className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-2xl text-xs font-extrabold shadow-md transition-all whitespace-nowrap shrink-0 cursor-pointer ${
            isPlayingStory
              ? 'bg-gradient-to-r from-cyan-400 to-purple-400 text-slate-950'
              : 'bg-white/10 hover:bg-cyan-500/20 text-cyan-200 border border-cyan-400/40'
          }`}
        >
          <Volume2 className="w-4 h-4" />
          <span>{isPlayingStory ? labels.playingStory : labels.listenStory}</span>
        </button>
      </div>

      {/* 3-Step Illustrated Visual Storyboard */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        {story.steps.map((step) => {
          const symbolBg =
            step.symbol === 'warning'
              ? 'bg-amber-500/20 text-amber-200 border-amber-400/35'
              : step.symbol === 'danger'
              ? 'bg-rose-500/20 text-rose-200 border-rose-400/35'
              : 'bg-emerald-500/20 text-emerald-200 border-emerald-400/35';

          const cardBorder =
            step.symbol === 'warning'
              ? 'border-amber-400/30 bg-gradient-to-b from-amber-950/30 to-[#060E2A]/95'
              : step.symbol === 'danger'
              ? 'border-rose-400/30 bg-gradient-to-b from-rose-950/30 to-[#060E2A]/95'
              : 'border-cyan-400/30 bg-gradient-to-b from-cyan-950/30 to-[#060E2A]/95';

          return (
            <div
              key={step.stepNumber}
              className={`p-4 rounded-2xl border ${cardBorder} flex flex-col justify-between gap-3 shadow-lg relative`}
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-white/10 border border-white/15 text-white text-xs font-extrabold">
                    {labels.stepWord} {step.stepNumber}
                  </span>

                  <span
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl border text-[11px] font-extrabold ${symbolBg}`}
                  >
                    {step.symbol === 'warning' && <AlertTriangle className="w-3.5 h-3.5" />}
                    {step.symbol === 'danger' && <Ban className="w-3.5 h-3.5" />}
                    {step.symbol === 'safe' && <ShieldCheck className="w-3.5 h-3.5" />}
                    <span>
                      {step.symbol === 'warning'
                        ? '⚠️'
                        : step.symbol === 'danger'
                        ? '🚫'
                        : '✅'}
                    </span>
                  </span>
                </div>

                <div className="rounded-xl overflow-hidden bg-[#03081C]/90 border border-white/10 p-1">
                  <SceneSvg guideId={guideId} sceneType={step.sceneType} />
                </div>

                <p className="text-xs sm:text-sm font-bold text-slate-100 text-center leading-snug px-1">
                  {step.shortLabel[language]}
                </p>
              </div>

              <button
                type="button"
                onClick={() => onSpeakText(step.spokenLine[language])}
                className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-cyan-500/15 hover:bg-purple-500/25 text-cyan-200 border border-cyan-400/30 text-xs font-bold transition-colors cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5" />
                <span>{labels.hearStep}</span>
              </button>

              {step.stepNumber < 3 && (
                <div className="hidden md:flex absolute -right-3 top-1/2 -translate-y-1/2 z-10 w-6 h-6 rounded-full bg-[#09153D] border border-cyan-400/45 items-center justify-center text-cyan-300 shadow-md">
                  <ArrowRight className="w-3.5 h-3.5" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Real-Life Visual Phone Comparison (Trap vs Safe) */}
      <div className="space-y-3">
        <h5 className="text-xs font-black text-cyan-200 uppercase tracking-wider flex items-center gap-2">
          <span>📱</span>
          <span>{labels.realLifeHeading}</span>
        </h5>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Danger / Scam Screen Example */}
          <div className="p-4 rounded-2xl bg-rose-950/35 border border-rose-400/35 space-y-2.5 shadow-md">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-black text-rose-300">
                <Ban className="w-4 h-4" />
                <span>{story.realLifeExample.trapTitle[language]}</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-lg bg-rose-500/25 border border-rose-400/40 text-rose-100 text-[10px] font-black">
                ❌ {story.realLifeExample.trapBadge[language]}
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-950/75 border border-rose-400/25 text-xs sm:text-sm font-semibold text-rose-100 leading-relaxed">
              {story.realLifeExample.trapBubble[language]}
            </div>
          </div>

          {/* Safe / Correct Screen Example */}
          <div className="p-4 rounded-2xl bg-emerald-950/35 border border-emerald-400/35 space-y-2.5 shadow-md">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-black text-emerald-300">
                <ShieldCheck className="w-4 h-4" />
                <span>{story.realLifeExample.safeTitle[language]}</span>
              </span>
              <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500/25 border border-emerald-400/40 text-emerald-100 text-[10px] font-black">
                ✅ {story.realLifeExample.safeBadge[language]}
              </span>
            </div>
            <div className="p-3.5 rounded-xl bg-slate-950/75 border border-emerald-400/25 text-xs sm:text-sm font-semibold text-emerald-100 leading-relaxed flex items-start gap-2">
              <PhoneCall className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>{story.realLifeExample.safeBubble[language]}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
