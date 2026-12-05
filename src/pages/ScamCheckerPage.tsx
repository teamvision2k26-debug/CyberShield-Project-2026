import React, { useEffect, useMemo, useRef, useState } from 'react';
import { decodeQrFromImageSource, decodeQrFromVideoFrame } from '../utils/qrDecoder';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  Briefcase,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  FileWarning,
  Gamepad2,
  Globe,
  HelpCircle,
  History,
  IndianRupee,
  Landmark,
  Lock,
  Mail,
  MessageSquare,
  Mic,
  MicOff,
  Pause,
  PhoneCall,
  Play,
  QrCode,
  Radio,
  RotateCcw,
  ScanSearch,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Square,
  Trash2,
  Upload,
  UserCheck,
  Volume2,
  VolumeX,
  XCircle,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { analyzeScamContent } from '../services/api';
import {
  cancelSpeech as cancelTtsSpeech,
  pauseSpeech as pauseTtsSpeech,
  resumeSpeech as resumeTtsSpeech,
  speakMultilingualText,
} from '../utils/speechService';
import { HighlightedThreatText } from '../components/scanner/HighlightedThreatText';
import { CyberAuroraBackground } from '../components/scanner/CyberAuroraBackground';
import { GAMING_SCAM_TYPES, type GamingScamTypeItem } from '../data/gamingScams';
import cyberShieldLockImg from '../assets/images/cyber_shield_lock_1796048102907.jpg';
import cyberHoodedSentinelImg from '../assets/images/cyber_hooded_sentinel_1796048101357.jpg';
import type {
  DetectedLanguageInfo,
  LocalizedScanLabels,
  RiskLevel,
  ScamScanResult,
} from '../types';

type ToolId = 'message' | 'qr' | 'website' | 'email';
type VerdictLabel = 'Safe Indicators' | 'Suspicious' | 'High Risk' | 'Uncertain';
type VoiceTarget = 'message' | 'email' | 'website';
type ScamCategoryFocusId = 'social' | 'payments' | 'jobs' | 'banking' | 'links' | 'calls' | 'gaming';
type ScamCategorySelection = 'auto' | ScamCategoryFocusId;

interface LanguageOption {
  code: string;
  name: string;
  nativeName: string;
  bcp47: string;
  rtl?: boolean;
}

const INPUT_LANGUAGE_OPTIONS: LanguageOption[] = [
  { code: 'auto', name: 'Auto-Detect (English / ಕನ್ನಡ / हिन्दी)', nativeName: 'Auto', bcp47: 'en-US' },
  { code: 'en', name: 'English', nativeName: 'English', bcp47: 'en-US' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', bcp47: 'kn-IN' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', bcp47: 'hi-IN' },
];

function detectClientScriptLanguage(text: string): LanguageOption | null {
  const cleaned = text
    .replace(/https?:\/\/\S+/gi, ' ')
    .replace(/\S+@\S+/g, ' ')
    .replace(/\d+/g, ' ')
    .trim();
  if (cleaned.length < 2) return null;

  const findOpt = (code: string) =>
    INPUT_LANGUAGE_OPTIONS.find((o) => o.code === code) || null;

  if (/[\u0C80-\u0CFF]{2,}/.test(cleaned)) return findOpt('kn');
  if (/[\u0900-\u097F]{2,}/.test(cleaned)) return findOpt('hi');
  if (/[a-zA-Z]{3,}/.test(cleaned)) return findOpt('en');
  return null;
}

interface UnifiedCheckResult {
  id: string;
  toolId: ToolId;
  toolLabel: string;
  inputPreview: string;
  analyzedText?: string;
  verdict: VerdictLabel;
  riskLevel: RiskLevel;
  riskScore: number;
  confidence: number;
  category: string;
  summary: string;
  whySuspicious: string[];
  warningSigns: string[];
  safeIndicators: string[];
  safetySuggestions: string[];
  flaggedTokens: string[];
  extractedText?: string;
  details?: Record<string, string>;
  relatedGuideId?: string;
  detectedLanguage?: DetectedLanguageInfo;
  localizedLabels?: LocalizedScanLabels;
  disclaimer: string;
  timestamp: number;
}

interface MiniChallengeItem {
  id: string;
  channel: string;
  prompt: string;
  isScam: boolean;
  reason: string;
}

const MINI_CHALLENGES: MiniChallengeItem[] = [
  {
    id: 'mc-1',
    channel: 'SMS Alert',
    prompt:
      '"Your electricity connection will be cut tonight at 9:30 PM due to unpaid bill. Call officer 98XX210045 immediately."',
    isScam: true,
    reason:
      'Power utilities never threaten instant night-time disconnection or ask you to call a personal mobile number.',
  },
  {
    id: 'mc-2',
    channel: 'Bank Notification',
    prompt:
      '"Dear Customer, INR 1,250.00 debited from A/C XX4921 via UPI Ref 4281990123. If unauthorized, call toll-free 1800-XXX-XXXX."',
    isScam: false,
    reason:
      'This is a standard informational debit alert containing no external phishing links, APK downloads, or OTP demands.',
  },
  {
    id: 'mc-3',
    channel: 'UPI Refund',
    prompt:
      '"Refund of ₹4,500 approved! Open your UPI app, approve the ₹4,500 collect request, and enter your UPI PIN to receive funds."',
    isScam: true,
    reason:
      'Entering a UPI PIN or approving a collect request ALWAYS sends money out of your account—it is never required to receive money.',
  },
  {
    id: 'mc-4',
    channel: 'Website Link',
    prompt: 'https://sbi-kyc-update-verify.top/login',
    isScam: true,
    reason:
      'Official State Bank portals use sbi.co.in or bank.sbi, never third-party lookalike domains ending in .top.',
  },
  {
    id: 'mc-5',
    channel: 'Email Notice',
    prompt:
      'From: security@hdfcbank.com — "Do NOT share your OTP or password with anyone, including bank employees."',
    isScam: false,
    reason:
      'Protective awareness reminders from official bank domains without suspicious links or credential requests are safe.',
  },
];

const LOCAL_TOOL_HISTORY_KEY = 'cybershield_checker_local_history';
const PRIVACY_MODE_KEY = 'cybershield_checker_private_mode';
const MASK_HISTORY_KEY = 'cybershield_checker_mask_history';

// Visual header artwork fallback states handled inline inside ScamCheckerPage

export type EvaluatedRiskBand = 'Low Risk' | 'Moderate Risk' | 'Medium Risk' | 'High Risk' | 'Critical Risk';

export function getEvaluatedRiskTier(riskScore: number): {
  label: EvaluatedRiskBand;
  badgeClass: string;
} {
  const s = Math.max(0, Math.min(100, Math.round(riskScore)));
  if (s <= 20) {
    return {
      label: 'Low Risk',
      badgeClass: 'text-emerald-200 border-emerald-400/40 bg-emerald-500/15',
    };
  }
  if (s <= 40) {
    return {
      label: 'Moderate Risk',
      badgeClass: 'text-amber-200 border-amber-400/40 bg-amber-500/15',
    };
  }
  if (s <= 60) {
    return {
      label: 'Medium Risk',
      badgeClass: 'text-orange-200 border-orange-400/40 bg-orange-500/15',
    };
  }
  if (s <= 80) {
    return {
      label: 'High Risk',
      badgeClass: 'text-rose-200 border-rose-400/40 bg-rose-500/15',
    };
  }
  return {
    label: 'Critical Risk',
    badgeClass: 'text-red-300 border-red-500/50 bg-red-600/25 shadow-[0_0_12px_rgba(239,68,68,0.35)]',
  };
}

const ScamRiskMeter: React.FC<{
  score: number;
  verdict: VerdictLabel;
  displayLabel?: string;
}> = ({ score, verdict, displayLabel }) => {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const angle = -90 + (clamped / 100) * 180;
  const tier = getEvaluatedRiskTier(clamped);

  const badgeColors =
    clamped >= 81
      ? 'bg-red-500/25 text-red-200 border-red-500/50 shadow-[0_0_12px_rgba(239,68,68,0.3)]'
      : clamped >= 61
      ? 'bg-rose-500/20 text-rose-200 border-rose-400/45'
      : clamped >= 41
      ? 'bg-orange-500/20 text-orange-200 border-orange-400/45'
      : clamped >= 21
      ? 'bg-amber-500/20 text-amber-200 border-amber-400/45'
      : 'bg-emerald-500/20 text-emerald-200 border-emerald-400/45';

  const labelText =
    displayLabel ||
    (verdict === 'Uncertain' ? 'Uncertain – Needs Verification' : tier.label);

  return (
    <div className="flex flex-col items-center p-5 rounded-2xl bg-[#060B1E]/90 border border-cyan-400/20 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
      <div className="relative w-48 h-28 flex items-end justify-center">
        <svg viewBox="0 0 200 115" className="w-full h-full overflow-visible">
          {/* Subtle inner guide arc */}
          <path
            d="M 20 100 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="rgba(148,163,184,0.12)"
            strokeWidth="16"
            strokeLinecap="round"
          />
          {/* Zone 1: Low Risk (0 - 20) */}
          <path
            d="M 20 100 A 80 80 0 0 1 35.3 53"
            fill="none"
            stroke="#10B981"
            strokeWidth="11"
            strokeLinecap="round"
          />
          {/* Zone 2: Moderate Risk (21 - 40) */}
          <path
            d="M 37 48 A 80 80 0 0 1 75.3 23.9"
            fill="none"
            stroke="#F59E0B"
            strokeWidth="11"
            strokeLinecap="round"
          />
          {/* Zone 3: Medium Risk (41 - 60) */}
          <path
            d="M 78 22.5 A 80 80 0 0 1 122 22.5"
            fill="none"
            stroke="#F97316"
            strokeWidth="11"
            strokeLinecap="round"
          />
          {/* Zone 4: High Risk (61 - 80) */}
          <path
            d="M 124.7 23.9 A 80 80 0 0 1 163 48"
            fill="none"
            stroke="#F43F5E"
            strokeWidth="11"
            strokeLinecap="round"
          />
          {/* Zone 5: Critical Risk (81 - 100) */}
          <path
            d="M 164.7 53 A 80 80 0 0 1 180 100"
            fill="none"
            stroke="#EF4444"
            strokeWidth="11"
            strokeLinecap="round"
          />

          {/* Animated Needle */}
          <g
            transform={`translate(100, 100) rotate(${angle})`}
            style={{ transition: 'transform 650ms cubic-bezier(0.16, 1, 0.3, 1)' }}
          >
            <line
              x1="0"
              y1="0"
              x2="0"
              y2="-66"
              stroke="#E2E8F0"
              strokeWidth="4"
              strokeLinecap="round"
            />
            <circle cx="0" cy="0" r="8" fill="#0F172A" stroke="#22D3EE" strokeWidth="2.5" />
            <circle cx="0" cy="0" r="3" fill="#22D3EE" />
          </g>
        </svg>
      </div>

      <div className="mt-1.5 text-center space-y-2">
        <div className="text-2xl font-extrabold text-white tabular-nums">
          {clamped}
          <span className="text-xs font-semibold text-slate-400"> / 100</span>
        </div>
        <span
          className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-xl text-xs font-bold border ${badgeColors}`}
        >
          {clamped >= 61 || verdict === 'High Risk' ? (
            <ShieldAlert className="w-3.5 h-3.5" />
          ) : clamped >= 21 || verdict === 'Suspicious' || verdict === 'Uncertain' ? (
            <AlertTriangle className="w-3.5 h-3.5" />
          ) : (
            <ShieldCheck className="w-3.5 h-3.5" />
          )}
          <span>{labelText}</span>
        </span>
      </div>
    </div>
  );
};

function mapRiskLevelToVerdict(riskLevel: RiskLevel, riskScore: number): VerdictLabel {
  if (riskScore >= 61 || riskLevel === 'High Risk') return 'High Risk';
  if (riskLevel === 'Uncertain') return 'Uncertain';
  if (riskScore >= 21 || riskLevel === 'Medium Risk') {
    return 'Suspicious';
  }
  return 'Safe Indicators';
}

function getLivePatternFeedback(_tool: ToolId, text: string): string[] {
  const val = text.trim();
  if (!val) return [];
  const cues: string[] = [];

  if (/https?:\/\/|www\.|bit\.ly|tinyurl/i.test(val)) {
    cues.push('External URL detected inside input');
  }
  if (/\b(otp|pin|cvv|password|kyc|2fa|backup code)\b/i.test(val)) {
    cues.push('Sensitive credential or KYC term noticed');
  }
  if (/\b(free\s+(?:uc|diamonds?|robux|coins?)|giveaway|tournament.*fee|ban\s*appeal|top[\s-]?up)\b/i.test(val)) {
    cues.push('Gaming scam lure or account threat noticed');
  }
  if (/\b(urgent|immediately|today|suspended|blocked|expire|arrest|banned|deleted|or\s+else)\b/i.test(val)) {
    cues.push('Urgency or coercion threat phrasing spotted');
  }
  if (/\b(?:give|send|pay)\b[\s\S]{0,30}\b(?:get|receive|give\s+(?:u|you))\b/i.test(val) || /\bdouble\s+(?:your\s+)?money\b/i.test(val)) {
    cues.push('Unrealistic financial return lure detected');
  }
  return cues.slice(0, 3);
}

function maskSensitiveText(text: string): string {
  return text
    .replace(/\b\d{4,}\b/g, (m) => '•'.repeat(m.length))
    .replace(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+/g, '••••@••••');
}

export const ScamCheckerPage: React.FC = () => {
  const {
    addScanResult,
    scanHistory,
    initialScanText,
    setInitialScanText,
    openSafetyGuide,
    language,
    t,
  } = useApp();

  // Active Tool (Message, Link, Email, QR Code)
  const [activeTool, setActiveTool] = useState<ToolId>('message');

  // Tool Inputs
  const [messageText, setMessageText] = useState('');

  const [qrDecodedText, setQrDecodedText] = useState('');
  const [qrPreviewUrl, setQrPreviewUrl] = useState<string | null>(null);
  const [qrDecodeStatus, setQrDecodeStatus] = useState<'idle' | 'decoding' | 'decoded' | 'error'>('idle');
  const [cameraActive, setCameraActive] = useState(false);

  const [websiteUrl, setWebsiteUrl] = useState('');

  const [emailSender, setEmailSender] = useState('');
  const [emailBody, setEmailBody] = useState('');

  // Scanning & Results State
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<UnifiedCheckResult | null>(null);
  const [copied, setCopied] = useState(false);

  // Voice Input & Multilingual Detection/Output
  const [selectedInputLang, setSelectedInputLang] = useState<string>('auto');
  const [scamCategoryFocus, setScamCategoryFocus] = useState<ScamCategorySelection>('auto');
  const [isListening, setIsListening] = useState(false);
  const [isTranscribingVoice, setIsTranscribingVoice] = useState(false);
  const [listeningTarget, setListeningTarget] = useState<VoiceTarget | null>(null);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);

  // Privacy & History Controls
  const [privateMode, setPrivateMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem(PRIVACY_MODE_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [maskHistory, setMaskHistory] = useState<boolean>(() => {
    try {
      return localStorage.getItem(MASK_HISTORY_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [localHistory, setLocalHistory] = useState<UnifiedCheckResult[]>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_TOOL_HISTORY_KEY);
      return raw ? (JSON.parse(raw) as UnifiedCheckResult[]) : [];
    } catch {
      return [];
    }
  });

  // Gaming Scam Selection State
  const [selectedGamingTypeId, setSelectedGamingTypeId] = useState<GamingScamTypeItem['id']>(
    GAMING_SCAM_TYPES[0].id
  );

  // Mini Cyber Safety Challenge State
  const [challengeIdx, setChallengeIdx] = useState(0);
  const [challengeChoice, setChallengeChoice] = useState<boolean | null>(null);
  const [challengeStats, setChallengeStats] = useState({ attempted: 0, correct: 0 });

  const resultSectionRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const qrTimerRef = useRef<number | null>(null);
  const recognitionRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);
  const serverTranscribeAvailableRef = useRef<boolean>(false);
  const voiceManualStopRef = useRef<boolean>(false);

  useEffect(() => {
    let mounted = true;
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (mounted && data) {
          serverTranscribeAvailableRef.current = Boolean(data.geminiConfigured);
        }
      })
      .catch(() => {
        // Keep browser SpeechRecognition as primary path if health check fails
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (initialScanText) {
      setActiveTool('message');
      setMessageText(initialScanText);
      setInitialScanText('');
    }
  }, [initialScanText, setInitialScanText]);

  useEffect(() => {
    cancelTtsSpeech();
    setIsSpeaking(false);
    setIsPaused(false);
  }, [language]);

  const stopVoiceCapture = () => {
    voiceManualStopRef.current = true;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
    }
    const wasRecording =
      mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive';
    if (wasRecording && mediaRecorderRef.current) {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore stop errors
      }
    }
    if (!wasRecording && micStreamRef.current) {
      micStreamRef.current.getTracks().forEach((tr) => tr.stop());
      micStreamRef.current = null;
    }
    setIsListening(false);
    if (!wasRecording) {
      setListeningTarget(null);
    }
  };

  useEffect(() => {
    return () => {
      cancelTtsSpeech();
      stopQrCamera();
      stopVoiceCapture();
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(PRIVACY_MODE_KEY, String(privateMode));
    } catch {
      // Ignore storage failures
    }
  }, [privateMode]);

  useEffect(() => {
    try {
      localStorage.setItem(MASK_HISTORY_KEY, String(maskHistory));
    } catch {
      // Ignore storage failures
    }
  }, [maskHistory]);

  const persistLocalHistory = (items: UnifiedCheckResult[]) => {
    setLocalHistory(items);
    try {
      localStorage.setItem(LOCAL_TOOL_HISTORY_KEY, JSON.stringify(items.slice(0, 20)));
    } catch {
      // Ignore storage quota failures
    }
  };

  const stopQrCamera = () => {
    if (qrTimerRef.current) {
      window.clearInterval(qrTimerRef.current);
      qrTimerRef.current = null;
    }
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach((tr) => tr.stop());
      cameraStreamRef.current = null;
    }
    setCameraActive(false);
  };

  const handleToolChange = (tool: ToolId) => {
    if (tool !== 'qr') stopQrCamera();
    stopVoiceCapture();
    setActiveTool(tool);
    setError(null);
  };

  // Speech Helpers (plays in detected language)
  const speakText = (text: string, targetLangCode: string, forceSpeak = false) => {
    if (!forceSpeak && !voiceEnabled) return;
    void speakMultilingualText({
      text,
      language: targetLangCode,
      onStart: () => {
        setIsSpeaking(true);
        setIsPaused(false);
      },
      onEnd: () => {
        setIsSpeaking(false);
        setIsPaused(false);
      },
      onError: (msg) => {
        setIsSpeaking(false);
        setIsPaused(false);
        if (msg) setError(msg);
      },
      onVoiceUnavailable: (msg) => {
        setError(msg);
      },
    });
  };

  const speakCheckResult = (res: UnifiedCheckResult, forceSpeak = false) => {
    const targetLang =
      res.detectedLanguage?.code ||
      (selectedInputLang !== 'auto' ? selectedInputLang : language);
    const verdictLabel =
      res.localizedLabels?.verdictLabel ||
      (res.verdict === 'Uncertain' ? 'Uncertain – Needs Verification' : res.verdict);
    const riskScoreLabel = res.localizedLabels?.riskScore || 'Risk Score';
    const topSignals =
      res.warningSigns.length > 0
        ? res.warningSigns.slice(0, 2).join('. ')
        : res.safeIndicators.slice(0, 1).join('. ');
    const topTip = res.safetySuggestions.slice(0, 1).join('. ');
    const script = [
      `${verdictLabel}.`,
      `${riskScoreLabel}: ${res.riskScore} / 100.`,
      res.summary,
      topSignals,
      topTip,
    ]
      .filter(Boolean)
      .join(' ');
    speakText(script, targetLang, forceSpeak);
  };

  const appendTranscriptToTarget = (target: VoiceTarget, transcript: string) => {
    const clean = transcript.trim();
    if (!clean) return;
    if (target === 'message') {
      setMessageText((prev) => (prev ? `${prev} ${clean}` : clean));
    } else if (target === 'email') {
      setEmailBody((prev) => (prev ? `${prev} ${clean}` : clean));
    } else if (target === 'website') {
      const urlClean = clean.replace(/\s+/g, '');
      setWebsiteUrl((prev) => (prev ? `${prev}${urlClean}` : urlClean));
    }
  };

  const diagnoseMicFailure = async (err: any, speechErrorCode?: string): Promise<string> => {
    const errName = String(err?.name || '');
    const errMsg = String(err?.message || '').toLowerCase();
    const docAny = document as any;

    if (!window.isSecureContext || errName === 'SecurityError') {
      return 'Voice Input requires a secure HTTPS connection (or localhost). Open this website over HTTPS to use your microphone.';
    }

    const policyAllowsMic =
      typeof docAny.permissionsPolicy?.allowsFeature === 'function'
        ? docAny.permissionsPolicy.allowsFeature('microphone')
        : typeof docAny.featurePolicy?.allowsFeature === 'function'
          ? docAny.featurePolicy.allowsFeature('microphone')
          : true;

    if (!policyAllowsMic || errMsg.includes('permissions policy') || errMsg.includes('feature policy')) {
      return 'Microphone access is blocked by the embedded frame permissions policy. Open CyberShield in a standalone browser tab or allow microphone access for this frame.';
    }

    if (speechErrorCode === 'service-not-allowed') {
      return 'Browser speech recognition service is unavailable or disabled in browser settings. Use Chrome or Edge, or enable speech recognition services.';
    }
    if (speechErrorCode === 'language-not-supported') {
      return 'The selected speech recognition language is not supported by this browser. Try switching to Auto-Detect or English.';
    }
    if (speechErrorCode === 'network') {
      return 'Speech recognition could not reach the browser speech service. Check your internet connection and try again.';
    }
    if (speechErrorCode === 'no-speech') {
      return 'No speech was detected. Speak clearly near your microphone and try again.';
    }
    if (
      errName === 'NotFoundError' ||
      errName === 'DevicesNotFoundError' ||
      errMsg.includes('requested device not found')
    ) {
      return 'No microphone device was detected by the browser. Check that your microphone is connected and set as the default input device in Sound Settings.';
    }
    if (
      errName === 'NotReadableError' ||
      errName === 'TrackStartError' ||
      speechErrorCode === 'audio-capture'
    ) {
      return 'Your microphone is detected but cannot be accessed right now. Close any other app using the microphone (Zoom, Teams, Meet) and verify OS privacy settings allow browser access.';
    }
    if (
      errName === 'NotAllowedError' ||
      errName === 'PermissionDeniedError' ||
      speechErrorCode === 'not-allowed'
    ) {
      let permState: string | null = null;
      try {
        if (navigator.permissions?.query) {
          const status = await navigator.permissions.query({
            name: 'microphone' as PermissionName,
          });
          permState = status.state;
        }
      } catch {
        // Ignore Permissions API unsupported errors
      }

      if (permState === 'denied') {
        return 'Microphone access is blocked in your browser. Click the site settings (lock/tune) icon in the address bar, set Microphone to "Allow", reload the page, and try again.';
      }
      if (window.self !== window.top && permState !== 'granted') {
        return 'Microphone access was blocked in this embedded view. Click the site settings (lock/tune) icon in the address bar to Allow Microphone, or open CyberShield in a standalone browser tab.';
      }
      return 'Microphone permission was dismissed or blocked. Click "Allow" when prompted by your browser, or enable Microphone in browser site settings.';
    }
    if (errName === 'AbortError' || speechErrorCode === 'aborted') {
      return 'Microphone capture was interrupted before finishing. Click Voice Input to try again.';
    }

    return err?.message || 'Unable to start voice input in this browser environment.';
  };

  const handleVoiceInput = async (target: VoiceTarget) => {
    if (isListening || isTranscribingVoice) {
      stopVoiceCapture();
      return;
    }

    setError(null);
    voiceManualStopRef.current = false;

    if (!window.isSecureContext) {
      setError(
        'Voice Input requires a secure HTTPS connection (or localhost). Open this website over HTTPS to use your microphone.'
      );
      return;
    }

    const docAny = document as any;
    const policyAllowsMic =
      typeof docAny.permissionsPolicy?.allowsFeature === 'function'
        ? docAny.permissionsPolicy.allowsFeature('microphone')
        : typeof docAny.featurePolicy?.allowsFeature === 'function'
          ? docAny.featurePolicy.allowsFeature('microphone')
          : true;

    if (!policyAllowsMic) {
      setError(
        'Microphone access is blocked by the embedded frame permissions policy. Open CyberShield in a standalone browser tab or allow microphone access for this frame.'
      );
      return;
    }

    const SpeechRecognitionAPI =
      (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    const hasMediaDevices = Boolean(
      navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function'
    );
    const hasMediaRecorder = typeof MediaRecorder !== 'undefined';

    if (
      !SpeechRecognitionAPI &&
      (!hasMediaDevices || !hasMediaRecorder || !serverTranscribeAvailableRef.current)
    ) {
      setError(
        'Voice Input (Web Speech API) is not supported in this browser. Please use Chrome or Edge over HTTPS, or type/paste your text.'
      );
      return;
    }

    const activeSpeechOpt = INPUT_LANGUAGE_OPTIONS.find(
      (o) => o.code === (selectedInputLang !== 'auto' ? selectedInputLang : language)
    );
    const speechLocale = activeSpeechOpt?.bcp47 || 'en-US';

    // Explicitly request/verify browser microphone permission first when MediaDevices API is available
    let acquiredStream: MediaStream | null = null;
    if (hasMediaDevices) {
      try {
        acquiredStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      } catch (err: any) {
        const msg = await diagnoseMicFailure(err);
        setError(msg);
        return;
      }
    }

    const releaseAcquiredStream = () => {
      if (acquiredStream) {
        acquiredStream.getTracks().forEach((tr) => tr.stop());
        acquiredStream = null;
      }
    };

    const startMediaRecorderCapture = async (existingStream?: MediaStream | null): Promise<boolean> => {
      if (!hasMediaDevices || !hasMediaRecorder) {
        releaseAcquiredStream();
        return false;
      }

      let stream = existingStream || null;
      if (!stream) {
        try {
          stream = await navigator.mediaDevices.getUserMedia({ audio: true });
        } catch (err: any) {
          const msg = await diagnoseMicFailure(err);
          setError(msg);
          return true;
        }
      }

      micStreamRef.current = stream;
      const preferredMime = MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : MediaRecorder.isTypeSupported('audio/mp4')
          ? 'audio/mp4'
          : '';
      const recorder = preferredMime
        ? new MediaRecorder(stream, { mimeType: preferredMime })
        : new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      const chunks: BlobPart[] = [];

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      recorder.onstop = async () => {
        const mime = recorder.mimeType || 'audio/webm';
        if (micStreamRef.current) {
          micStreamRef.current.getTracks().forEach((tr) => tr.stop());
          micStreamRef.current = null;
        }
        mediaRecorderRef.current = null;
        setIsListening(false);

        const blob = new Blob(chunks, { type: mime });
        if (blob.size < 200) {
          setListeningTarget(null);
          return;
        }

        setIsTranscribingVoice(true);
        try {
          const base64Audio = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const res = String(reader.result || '');
              resolve(res.split(',')[1] || '');
            };
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });

          const res = await fetch('/api/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64: base64Audio,
              mimeType: mime,
              languageHint: selectedInputLang,
            }),
          });
          const data = await res.json();
          if (!res.ok) {
            throw new Error(data.error || 'Voice transcription failed.');
          }
          if (data.text) {
            appendTranscriptToTarget(target, String(data.text));
          } else {
            setError('No clear speech detected in the recording. Please try again.');
          }
        } catch (err: any) {
          setError(err?.message || 'Voice transcription is unavailable.');
        } finally {
          setIsTranscribingVoice(false);
          setListeningTarget(null);
        }
      };

      setIsListening(true);
      setListeningTarget(target);
      recorder.start();
      window.setTimeout(() => {
        if (mediaRecorderRef.current === recorder && recorder.state === 'recording') {
          recorder.stop();
        }
      }, 12000);
      return true;
    };

    const startWebSpeechRecognition = () => {
      // Release probe stream before launching SpeechRecognition so the mic device isn't locked
      releaseAcquiredStream();

      const recognition = new SpeechRecognitionAPI();
      recognitionRef.current = recognition;
      recognition.lang = speechLocale;
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      setIsListening(true);
      setListeningTarget(target);

      recognition.onresult = (event: any) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        if (transcript) {
          appendTranscriptToTarget(target, transcript);
        } else {
          setError('No speech was detected. Speak clearly and try again.');
        }
        setIsListening(false);
        setListeningTarget(null);
      };

      recognition.onnomatch = () => {
        setError('Speech was detected but could not be recognized. Speak clearly and try again.');
      };

      recognition.onerror = async (event: any) => {
        const speechErr = String(event?.error || '');
        setIsListening(false);
        setListeningTarget(null);
        recognitionRef.current = null;

        if (speechErr === 'aborted' && voiceManualStopRef.current) {
          return;
        }

        if (
          (speechErr === 'network' || speechErr === 'service-not-allowed') &&
          serverTranscribeAvailableRef.current &&
          hasMediaDevices &&
          hasMediaRecorder
        ) {
          await startMediaRecorderCapture();
          return;
        }

        const msg = await diagnoseMicFailure(null, speechErr);
        setError(msg);
      };

      recognition.onend = () => {
        if (recognitionRef.current === recognition) {
          setIsListening(false);
          setListeningTarget(null);
          recognitionRef.current = null;
        }
      };

      try {
        recognition.start();
      } catch (err: any) {
        setIsListening(false);
        setListeningTarget(null);
        recognitionRef.current = null;
        void diagnoseMicFailure(err).then((msg) => setError(msg));
      }
    };

    if (
      SpeechRecognitionAPI &&
      (selectedInputLang !== 'auto' || !serverTranscribeAvailableRef.current)
    ) {
      startWebSpeechRecognition();
      return;
    }

    if (hasMediaDevices && hasMediaRecorder && serverTranscribeAvailableRef.current) {
      await startMediaRecorderCapture(acquiredStream);
      acquiredStream = null;
      return;
    }

    if (SpeechRecognitionAPI) {
      startWebSpeechRecognition();
      return;
    }

    releaseAcquiredStream();
    setError(
      'Voice Input is not supported in this browser. Please use Chrome or Edge over HTTPS, or type/paste your text.'
    );
  };

  const decodeQrFromImageDataUrl = (dataUrl: string) => {
    setQrDecodeStatus('decoding');
    const img = new Image();
    img.onload = async () => {
      try {
        const srcW = img.naturalWidth || img.width || 600;
        const srcH = img.naturalHeight || img.height || 600;
        const decoded = await decodeQrFromImageSource(img, srcW, srcH);
        if (decoded && decoded.trim()) {
          setQrDecodedText(decoded.trim());
          setQrDecodeStatus('decoded');
          setError(null);
        } else {
          setQrDecodedText('');
          setQrDecodeStatus('error');
          setResult(null);
          setError(
            'Unreadable or invalid QR code: no valid QR matrix could be decoded. Avoid trusting damaged or blurry QR codes.'
          );
        }
      } catch {
        setQrDecodedText('');
        setQrDecodeStatus('error');
        setResult(null);
        setError(
          'Unreadable or invalid QR code: no valid QR matrix could be decoded. Avoid trusting damaged or blurry QR codes.'
        );
      }
    };
    img.onerror = () => {
      setQrDecodedText('');
      setQrDecodeStatus('error');
      setResult(null);
      setError('Invalid or corrupted image file. Upload a clear PNG, JPG, or WebP QR code image.');
    };
    img.src = dataUrl;
  };

  const handleQrFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setError(null);
    setResult(null);
    setQrDecodedText('');

    const isImageFile =
      file.type.startsWith('image/') ||
      /\.(png|jpe?g|webp|gif|bmp|svg|avif)$/i.test(file.name);

    if (!isImageFile) {
      setQrPreviewUrl(null);
      setQrDecodeStatus('error');
      setError('Unsupported file format. Please upload a valid QR code image (PNG, JPG, or WebP).');
      return;
    }
    if (file.size > 15 * 1024 * 1024) {
      setQrPreviewUrl(null);
      setQrDecodeStatus('error');
      setError('QR image file is too large (max 15 MB).');
      return;
    }

    setQrDecodeStatus('decoding');
    const reader = new FileReader();
    reader.onerror = () => {
      setQrPreviewUrl(null);
      setQrDecodeStatus('error');
      setError('Unable to read the selected QR image file.');
    };
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      setQrPreviewUrl(dataUrl);
      decodeQrFromImageDataUrl(dataUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleStartQrCamera = async () => {
    setError(null);
    if (!window.isSecureContext) {
      setError('Camera scanning requires a secure HTTPS connection. You can upload a QR image instead.');
      return;
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Camera access is not supported in this browser. Upload a QR image instead.');
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment' },
      });
      cameraStreamRef.current = stream;
      setCameraActive(true);

      setTimeout(() => {
        if (!cameraStreamRef.current) return;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) return;

        let frameBusy = false;
        let frameCount = 0;

        qrTimerRef.current = window.setInterval(async () => {
          const vid = videoRef.current;
          if (!vid || vid.readyState < 2 || frameBusy || !cameraStreamRef.current) return;
          frameBusy = true;
          frameCount++;
          try {
            const decoded = await decodeQrFromVideoFrame(vid, canvas, ctx, frameCount);
            if (decoded && decoded.trim() && cameraStreamRef.current) {
              setQrDecodedText(decoded.trim());
              setQrDecodeStatus('decoded');
              setError(null);
              setResult(null);
              stopQrCamera();
            }
          } finally {
            frameBusy = false;
          }
        }, 300);
      }, 100);
    } catch (err: any) {
      const errName = String(err?.name || '');
      if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
        setError('No camera device was detected. You can upload a QR image instead.');
      } else if (errName === 'NotReadableError' || errName === 'TrackStartError') {
        setError('Camera is currently in use by another app. Close other camera apps or upload a QR image.');
      } else {
        setError('Camera permission was blocked. Enable Camera in site settings or upload a QR image.');
      }
    }
  };

  const recordResult = async (res: UnifiedCheckResult, scanEquivalent?: ScamScanResult) => {
    setResult(res);
    if (!privateMode) {
      persistLocalHistory([res, ...localHistory]);
      if (scanEquivalent) {
        await addScanResult(scanEquivalent);
      }
    }
    if (voiceEnabled) {
      speakCheckResult(res, true);
    }
  };

  const runHybridScan = async (
    toolId: ToolId,
    toolLabel: string,
    payload: string,
    contentType: 'SMS' | 'WhatsApp' | 'Email' | 'URL' | 'General',
    senderVal?: string,
    categoryOverride?: ScamCategorySelection
  ) => {
    const scanRes = await analyzeScamContent({
      content: payload,
      contentType,
      sender: senderVal,
      language: selectedInputLang,
      fallbackLanguage: language,
      scamCategoryHint: categoryOverride ?? scamCategoryFocus,
    });

    const verdict = mapRiskLevelToVerdict(scanRes.riskLevel, scanRes.riskScore);
    const verificationNote = scanRes.urlSummary?.verificationStatusNote;
    const baseSafe = Array.isArray(scanRes.safeIndicators) ? [...scanRes.safeIndicators] : [];
    if (
      verdict === 'Safe Indicators' &&
      verificationNote &&
      scanRes.urlSummary?.urlsFound?.length &&
      !baseSafe.includes(verificationNote)
    ) {
      baseSafe.push(verificationNote);
    }
    const safeList = baseSafe;

    const unified: UnifiedCheckResult = {
      id: scanRes.id,
      toolId,
      toolLabel,
      inputPreview: payload.slice(0, 120),
      analyzedText: senderVal ? `From: ${senderVal}\n${payload}` : payload,
      verdict,
      riskLevel: scanRes.riskLevel,
      riskScore: scanRes.riskScore,
      confidence: scanRes.confidence ?? 85,
      category: scanRes.messageCategory || contentType,
      summary: scanRes.explanation,
      whySuspicious:
        scanRes.warningSigns.length > 0
          ? scanRes.warningSigns
          : [scanRes.explanation],
      warningSigns: verdict === 'Safe Indicators' ? [] : scanRes.warningSigns,
      safeIndicators: safeList,
      safetySuggestions: scanRes.safetyActions,
      flaggedTokens: scanRes.suspiciousKeywords || [],
      details: (() => {
        const scanDetails: Record<string, string> = {
          Channel: contentType,
        };
        if (toolId === 'qr') {
          scanDetails['Decoded QR Content'] = payload;
        }
        if (senderVal) {
          scanDetails.Sender = senderVal;
        }
        if (scanRes.urlSummary?.urlsFound?.length) {
          scanDetails[toolId === 'qr' ? 'Extracted URL' : 'URLs'] =
            scanRes.urlSummary.urlsFound.join(', ');
        }
        if (scanRes.urlSummary?.resolvedDestinations?.length) {
          scanDetails['Resolved Redirect'] = scanRes.urlSummary.resolvedDestinations.join(', ');
        }
        if (toolId === 'qr') {
          const vpaMatch = payload.match(/\b[a-zA-Z0-9.\-_]{2,64}@[a-zA-Z0-9]{2,32}\b/);
          if (vpaMatch) {
            scanDetails['Extracted UPI ID'] = vpaMatch[0];
          }
        }
        return scanDetails;
      })(),
      relatedGuideId: scanRes.recommendationDetails?.relatedGuideId,
      detectedLanguage: scanRes.detectedLanguage,
      localizedLabels: scanRes.localizedLabels,
      disclaimer: scanRes.disclaimer,
      timestamp: Date.now(),
    };
    await recordResult(unified, scanRes);
  };

  const handleLoadGamingSample = (sample: GamingScamTypeItem) => {
    stopVoiceCapture();
    stopQrCamera();
    setScamCategoryFocus('gaming');
    setError(null);
    setActiveTool('message');
    setMessageText(sample.sampleMessage);
  };

  const handleAnalyzeGamingSample = async (sample: GamingScamTypeItem) => {
    handleLoadGamingSample(sample);
    setResult(null);
    setIsLoading(true);
    setLoadingStep('Running live CyberShield detection on gaming sample...');
    try {
      await runHybridScan(
        'message',
        'Gaming Scam Detection',
        sample.sampleMessage,
        sample.sampleChannel,
        sample.sampleSender,
        'gaming'
      );
      window.setTimeout(() => {
        resultSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }, 120);
    } catch (err: any) {
      setError(err?.message || 'Unable to analyze gaming sample. Please try again.');
    } finally {
      setIsLoading(false);
      setLoadingStep('');
    }
  };

  const handleAnalyzeActiveTool = async () => {
    setError(null);
    setResult(null);

    if (activeTool === 'message' && !messageText.trim()) {
      setError('Please paste or speak a suspicious SMS or WhatsApp message in English, Kannada, or Hindi.');
      return;
    }
    if (activeTool === 'qr' && !qrDecodedText.trim()) {
      setError('Please upload or scan a QR code (or choose a sample QR) first.');
      return;
    }
    if (activeTool === 'website' && !websiteUrl.trim()) {
      setError('Please enter a website URL to inspect.');
      return;
    }
    if (activeTool === 'email' && !emailBody.trim()) {
      setError('Please paste or dictate the email content to analyze.');
      return;
    }

    setIsLoading(true);
    setLoadingStep('Detecting language & initializing security engine...');
    const t1 = window.setTimeout(
      () => setLoadingStep('Analyzing links, regional scam patterns & evidence signals...'),
      550
    );

    try {
      if (activeTool === 'message') {
        await runHybridScan(
          'message',
          'Message Scanner',
          messageText.trim(),
          'SMS'
        );
      } else if (activeTool === 'website') {
        await runHybridScan('website', 'Website Safety Checker', websiteUrl.trim(), 'URL');
      } else if (activeTool === 'email') {
        await runHybridScan(
          'email',
          'Email Scam Detector',
          emailBody.trim(),
          'Email',
          emailSender.trim() || undefined
        );
      } else if (activeTool === 'qr') {
        const payload = qrDecodedText.trim();
        if (!/[a-zA-Z0-9\u0900-\u097F\u0C80-\u0CFF]{3,}/.test(payload)) {
          setError('Decoded QR content is empty, damaged, or invalid. Cannot verify unreadable QR data.');
          return;
        }
        const isUpiPaymentUri = /^upi:\/\/(pay|collect|mandate)/i.test(payload);
        const isStandaloneVpa = /^[a-z0-9.\-_]{2,64}@[a-z0-9]{2,32}$/i.test(payload);
        if (isUpiPaymentUri || isStandaloneVpa) {
          const paMatch = payload.match(/[?&]pa=([^&]+)/i);
          const extractedVpa = paMatch ? decodeURIComponent(paMatch[1]) : payload;
          const res = await fetch('/api/check-upi', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              upiId: extractedVpa,
              contextNote: payload,
              language: selectedInputLang,
              fallbackLanguage: language,
            }),
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error || 'QR UPI verification failed.');
          const alignedVerdict: VerdictLabel =
            data.riskScore >= 61
              ? 'High Risk'
              : data.verdict === 'Uncertain'
              ? 'Uncertain'
              : data.riskScore >= 21
              ? 'Suspicious'
              : 'Safe Indicators';
          await recordResult({
            id: `qr-${Date.now()}`,
            toolId: 'qr',
            toolLabel: isUpiPaymentUri ? 'QR Code Scanner (UPI URI)' : 'QR Code Scanner (UPI ID)',
            inputPreview: payload.slice(0, 120),
            analyzedText: payload,
            verdict: alignedVerdict,
            riskLevel:
              data.riskScore >= 61
                ? 'High Risk'
                : data.verdict === 'Uncertain'
                  ? 'Uncertain'
                  : data.riskScore >= 21
                    ? 'Medium Risk'
                    : 'Low Risk',
            riskScore: data.riskScore,
            confidence: data.confidence,
            category: data.category || 'QR Payment URI',
            summary: data.summary,
            whySuspicious: data.whySuspicious || [],
            warningSigns: data.warningSigns || [],
            safeIndicators: data.safeIndicators || [],
            safetySuggestions: data.safetySuggestions || [],
            flaggedTokens: extractedVpa ? [extractedVpa] : [],
            details: { 'Decoded QR Content': payload, ...(data.details || {}) },
            relatedGuideId: data.riskScore >= 41 ? 'guide-upi-scams' : undefined,
            detectedLanguage: data.detectedLanguage,
            localizedLabels: data.localizedLabels,
            disclaimer: data.disclaimer,
            timestamp: Date.now(),
          });
        } else {
          const looksPureUrl = /^https?:\/\/\S+$/i.test(payload) || /^[a-z0-9.-]+\.[a-z]{2,}(\/\S*)?$/i.test(payload);
          await runHybridScan(
            'qr',
            'QR Code Scanner',
            payload,
            looksPureUrl ? 'URL' : 'General',
            undefined,
            scamCategoryFocus
          );
        }
      }
    } catch (err: any) {
      setError(err?.message || 'Unable to complete verification. Please try again.');
    } finally {
      window.clearTimeout(t1);
      setIsLoading(false);
      setLoadingStep('');
    }
  };

  const handleCopyReport = () => {
    if (!result) return;
    const verdictText =
      result.localizedLabels?.verdictLabel ||
      (result.verdict === 'Uncertain' ? 'Uncertain – Needs Verification' : result.verdict);
    const langLine = result.detectedLanguage
      ? `${result.localizedLabels?.detectedLanguage || 'Detected Language'}: ${result.detectedLanguage.name} (${result.detectedLanguage.nativeName})\n`
      : '';
    const text = `CyberShield ${result.toolLabel}
${langLine}${verdictText} (${result.localizedLabels?.riskScore || 'Risk Score'}: ${result.riskScore}/100)
${result.summary}
${result.localizedLabels?.warningSigns || 'Warning Signs'}: ${result.warningSigns.join(' | ') || 'None'}
${result.localizedLabels?.safetySuggestions || 'Safety Suggestions'}: ${result.safetySuggestions.join(' | ')}`;
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const liveInputText =
    activeTool === 'message'
      ? messageText
      : activeTool === 'website'
        ? websiteUrl
        : activeTool === 'email'
          ? emailBody
          : activeTool === 'qr'
            ? qrDecodedText
            : '';

  const liveDetectedLang = useMemo(
    () => detectClientScriptLanguage(liveInputText),
    [liveInputText]
  );

  const liveCues = useMemo(
    () => getLivePatternFeedback(activeTool, liveInputText),
    [activeTool, liveInputText]
  );

  const safetyScore = useMemo(() => {
    const base = 72;
    const scanBonus = Math.min(12, (localHistory.length + scanHistory.length) * 2);
    const challengeBonus = challengeStats.correct * 4;
    const privacyBonus = privateMode ? 4 : 2;
    return Math.min(100, base + scanBonus + challengeBonus + privacyBonus);
  }, [localHistory.length, scanHistory.length, challengeStats.correct, privateMode]);

  const currentChallenge = MINI_CHALLENGES[challengeIdx];

  interface ScamCategoryWorkflowItem {
    id: ScamCategoryFocusId;
    name: string;
    shortTag: string;
    description: string;
    focusHint: string;
    alertTip: string;
    cardGradient: string;
    icon3dBg: string;
    iconGlow: string;
    icon: React.ComponentType<{ className?: string }>;
  }

  const SCAM_CATEGORY_WORKFLOW_ITEMS: ScamCategoryWorkflowItem[] = [
    {
      id: 'social',
      name: 'Social Media',
      shortTag: 'Instagram, WhatsApp, FB, Telegram',
      description: 'DM lures, fake collabs & hijacked friend accounts',
      focusHint: 'Tunes detection for fake brand sponsorships, DM lures, group investment traps & account takeovers',
      alertTip: 'Never forward 6-digit login/verification codes or trust sudden emergency DMs.',
      cardGradient: 'from-cyan-500/15 via-[#071638]/90 to-[#050E28]/95 border-cyan-400/35 hover:border-cyan-300/75',
      icon3dBg: 'from-cyan-400 via-sky-500 to-blue-600 shadow-[0_6px_16px_rgba(6,182,212,0.45)]',
      iconGlow: 'ring-cyan-300/50',
      icon: MessageSquare,
    },
    {
      id: 'payments',
      name: 'Payments & UPI',
      shortTag: 'Payment & QR scams',
      description: 'Collect request traps, QR scans & UPI PIN fraud',
      focusHint: 'Tunes detection for "enter PIN to receive money", fake collect requests, and QR payment traps',
      alertTip: 'Entering a UPI PIN only sends money out—receiving money never requires a PIN or QR scan.',
      cardGradient: 'from-emerald-500/15 via-[#061A35]/90 to-[#050E28]/95 border-emerald-400/35 hover:border-emerald-300/75',
      icon3dBg: 'from-emerald-400 via-teal-500 to-cyan-600 shadow-[0_6px_16px_rgba(16,185,129,0.45)]',
      iconGlow: 'ring-emerald-300/50',
      icon: IndianRupee,
    },
    {
      id: 'jobs',
      name: 'Jobs & Internships',
      shortTag: 'Fake jobs & task fees',
      description: 'Prepaid Telegram tasks & registration fee scams',
      focusHint: 'Tunes detection for upfront registration fees, security deposits, and Telegram task groups',
      alertTip: 'Legitimate employers never ask candidates for deposits or prepaid task top-ups.',
      cardGradient: 'from-blue-500/18 via-[#07163C]/90 to-[#050E28]/95 border-blue-400/35 hover:border-blue-300/75',
      icon3dBg: 'from-blue-400 via-indigo-500 to-violet-600 shadow-[0_6px_16px_rgba(59,130,246,0.45)]',
      iconGlow: 'ring-blue-300/50',
      icon: Briefcase,
    },
    {
      id: 'banking',
      name: 'Banking & Investments',
      shortTag: 'KYC & investment fraud',
      description: 'KYC block alerts, PAN updates & Ponzi schemes',
      focusHint: 'Tunes detection for urgent bank account freeze threats, electricity cutoff notices & crypto Ponzi schemes',
      alertTip: 'Banks never demand instant KYC updates via SMS links or AnyDesk/remote-access apps.',
      cardGradient: 'from-teal-500/16 via-[#061838]/90 to-[#050E28]/95 border-teal-400/35 hover:border-teal-300/75',
      icon3dBg: 'from-teal-300 via-cyan-500 to-blue-600 shadow-[0_6px_16px_rgba(20,184,166,0.45)]',
      iconGlow: 'ring-teal-300/50',
      icon: Landmark,
    },
    {
      id: 'links',
      name: 'Links & Phishing',
      shortTag: 'Fake websites & URLs',
      description: 'Lookalike portals, typosquats & redirect traps',
      focusHint: 'Tunes detection for lookalike banking domains, unverified TLDs, and shortened redirect traps',
      alertTip: 'Inspect every letter of the domain name—watch for typos like paypa1 or unfamiliar .top/.xyz links.',
      cardGradient: 'from-sky-500/16 via-[#07163A]/90 to-[#050E28]/95 border-sky-400/35 hover:border-sky-300/75',
      icon3dBg: 'from-cyan-300 via-blue-500 to-indigo-600 shadow-[0_6px_16px_rgba(14,165,233,0.45)]',
      iconGlow: 'ring-sky-300/50',
      icon: Globe,
    },
    {
      id: 'calls',
      name: 'Calls & Messages',
      shortTag: 'OTP & impersonation',
      description: 'Digital arrest threats, OTP theft & caller spoofing',
      focusHint: 'Tunes detection for caller ID spoofing, OTP demands, and digital arrest threats',
      alertTip: 'Indian law has no "digital arrest"—police never interrogate or collect bail over video calls.',
      cardGradient: 'from-rose-500/15 via-[#0B1438]/90 to-[#050E28]/95 border-rose-400/35 hover:border-rose-300/75',
      icon3dBg: 'from-rose-400 via-pink-500 to-purple-600 shadow-[0_6px_16px_rgba(244,63,94,0.45)]',
      iconGlow: 'ring-rose-300/50',
      icon: PhoneCall,
    },
    {
      id: 'gaming',
      name: 'Gaming Scams',
      shortTag: 'Coins, Rewards, Tournaments & Logins',
      description: 'Free coins, giveaways, tournaments & theft',
      focusHint: 'Detects Free Coins/Diamonds/UC, Fake Rewards/Giveaways, Fake Tournaments, Gaming Account Theft, Fake Top-ups & Suspicious Gaming Logins.',
      alertTip: 'Official games never give free UC/diamonds on external sites or demand UPI fees or passwords in chat.',
      cardGradient: 'from-violet-500/18 via-[#07153A]/90 to-[#050E28]/95 border-violet-400/35 hover:border-cyan-300/75',
      icon3dBg: 'from-violet-400 via-indigo-500 to-cyan-500 shadow-[0_6px_16px_rgba(139,92,246,0.45)]',
      iconGlow: 'ring-violet-300/50',
      icon: Gamepad2,
    },
  ];

  const handleSelectCategoryFocus = (catId: ScamCategoryFocusId) => {
    const next = scamCategoryFocus === catId ? 'auto' : catId;
    setScamCategoryFocus(next);
    setError(null);
  };

  const activeCategoryFocusItem = useMemo(() => {
    return SCAM_CATEGORY_WORKFLOW_ITEMS.find((c) => c.id === scamCategoryFocus) || null;
  }, [scamCategoryFocus]);

  const activeGamingScamType = useMemo(() => {
    return GAMING_SCAM_TYPES.find((item) => item.id === selectedGamingTypeId) || GAMING_SCAM_TYPES[0];
  }, [selectedGamingTypeId]);

  const toolTabs: Array<{
    id: ToolId;
    label: string;
    shortLabel: string;
    icon3dBg: string;
    icon: React.ComponentType<{ className?: string }>;
  }> = [
    {
      id: 'message',
      label: 'Message Scanner',
      shortLabel: 'Message',
      icon3dBg: 'from-cyan-400 to-blue-600 shadow-[0_5px_14px_rgba(6,182,212,0.45)]',
      icon: MessageSquare,
    },
    {
      id: 'website',
      label: 'Link & URL Checker',
      shortLabel: 'Link / URL',
      icon3dBg: 'from-blue-400 to-indigo-600 shadow-[0_5px_14px_rgba(59,130,246,0.45)]',
      icon: Globe,
    },
    {
      id: 'email',
      label: 'Email Detector',
      shortLabel: 'Email',
      icon3dBg: 'from-violet-400 to-purple-600 shadow-[0_5px_14px_rgba(139,92,246,0.45)]',
      icon: Mail,
    },
    {
      id: 'qr',
      label: 'QR Code Scanner',
      shortLabel: 'QR Code',
      icon3dBg: 'from-teal-300 to-emerald-600 shadow-[0_5px_14px_rgba(20,184,166,0.45)]',
      icon: QrCode,
    },
  ];

  const highlightedSourceText =
    result?.analyzedText || result?.extractedText || result?.inputPreview || '';

  return (
    <div className="cyber-dark relative min-h-screen overflow-x-hidden bg-[#0B0524] text-slate-100 py-6 px-4 sm:px-6 lg:px-8">
      {/* Prismatic Twilight Aurora Background */}
      <div className="pointer-events-none absolute inset-0 quiz-aurora-dots opacity-80" />
      <div className="pointer-events-none absolute -top-28 -left-24 w-[34rem] h-[34rem] rounded-full bg-fuchsia-600/25 blur-[135px]" />
      <div className="pointer-events-none absolute top-24 right-[-6rem] w-[32rem] h-[32rem] rounded-full bg-orange-500/20 blur-[135px]" />
      <div className="pointer-events-none absolute bottom-10 left-1/3 w-[30rem] h-[30rem] rounded-full bg-cyan-500/20 blur-[135px]" />

      <div className="relative z-10 max-w-[1440px] mx-auto space-y-6">
        {/* STREAMLINED SCAM CHECKER HEADER */}
        <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1C0D42]/90 via-[#2D1059]/85 to-[#141E4E]/90 backdrop-blur-xl border border-pink-400/25 p-5 sm:p-6 shadow-[0_24px_70px_rgba(236,72,153,0.18)]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2">
              <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em] text-pink-300">
                <Sparkles className="w-4 h-4 text-amber-300" />
                <span>CyberShield Defense Suite</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
                {t.scanner.title}
              </h1>
            </div>

            {/* Compact Voice Toggle */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const next = !voiceEnabled;
                  setVoiceEnabled(next);
                  if (!next) {
                    cancelTtsSpeech();
                    setIsSpeaking(false);
                    setIsPaused(false);
                  } else if (result) {
                    speakCheckResult(result, true);
                  }
                }}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  voiceEnabled
                    ? 'bg-gradient-to-r from-pink-500 via-fuchsia-500 to-orange-400 text-white shadow-[0_8px_24px_rgba(236,72,153,0.38)]'
                    : 'bg-white/10 text-slate-300 border border-white/15 hover:bg-white/15'
                }`}
              >
                {voiceEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                <span>{voiceEnabled ? 'Voice On' : 'Voice Off'}</span>
              </button>
            </div>
          </div>
        </section>

        {/* MAIN DASHBOARD WORKSPACE: LEFT VERTICAL 6 CATEGORIES + RIGHT TOOLS & PANELS */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 items-start">
          {/* LEFT SIDE (4 COLS): ALL 6 SCAM CATEGORIES VERTICALLY IN A SINGLE COLUMN */}
          <aside className="lg:col-span-4 rounded-2xl bg-[#040E2A]/85 backdrop-blur-xl border border-cyan-400/30 p-3 space-y-2.5 shadow-[0_14px_40px_rgba(2,10,36,0.75),inset_0_1px_0_rgba(186,230,253,0.1)]">
            <div className="flex items-center justify-between gap-2 pb-1.5 border-b border-cyan-400/15">
              <div className="flex items-center gap-2 min-w-0">
                <ShieldAlert className="w-4 h-4 text-cyan-300 shrink-0" />
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-cyan-200 truncate">
                  Scam Categories
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setScamCategoryFocus('auto')}
                title="Auto-Detect All Scams"
                aria-pressed={scamCategoryFocus === 'auto'}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                  scamCategoryFocus === 'auto'
                    ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 border-cyan-300 shadow-[0_0_14px_rgba(34,211,238,0.4)]'
                    : 'bg-white/5 text-slate-300 border-cyan-400/25 hover:bg-white/10 hover:text-white'
                }`}
              >
                Auto-Detect All
              </button>
            </div>

            <div className="flex flex-col gap-2">
              {SCAM_CATEGORY_WORKFLOW_ITEMS.map((cat) => {
                const Icon = cat.icon;
                const isSelected = scamCategoryFocus === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => handleSelectCategoryFocus(cat.id)}
                    aria-pressed={isSelected}
                    className={`group w-full px-2.5 py-2.5 rounded-xl border text-left transition-all duration-200 cursor-pointer flex items-center justify-between gap-2.5 bg-gradient-to-r ${
                      isSelected
                        ? 'from-blue-600/85 via-indigo-600/80 to-cyan-500/80 text-white border-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.35)] translate-x-0.5'
                        : `${cat.cardGradient} text-slate-200 hover:translate-x-0.5 hover:shadow-[0_4px_16px_rgba(34,211,238,0.16)]`
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {/* Colourful 3D Glossy Icon Badge */}
                      <span
                        className={`relative w-8 h-8 rounded-xl bg-gradient-to-br ${cat.icon3dBg} ring-1 ${cat.iconGlow} flex items-center justify-center shrink-0 overflow-hidden`}
                      >
                        <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/40 to-transparent" />
                        <Icon className="relative z-10 w-4 h-4 text-white drop-shadow" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-white truncate leading-tight">
                          {cat.name}
                        </div>
                        <div className={`text-[11px] truncate leading-tight mt-0.5 ${isSelected ? 'text-cyan-100' : 'text-slate-400'}`}>
                          {cat.description}
                        </div>
                      </div>
                    </div>

                    {/* Circular Arrow Button */}
                    <span
                      className={`w-6 h-6 rounded-full border flex items-center justify-center shrink-0 transition-all ${
                        isSelected
                          ? 'bg-cyan-300 text-slate-950 border-white shadow-[0_0_12px_rgba(103,232,249,0.7)]'
                          : 'bg-[#071538] text-cyan-300 border-cyan-400/40 group-hover:bg-cyan-400 group-hover:text-slate-950 group-hover:border-cyan-200'
                      }`}
                    >
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </button>
                );
              })}
            </div>
          </aside>

          {/* RIGHT SIDE (8 COLS): TOP HORIZONTAL 7 TOOLS + BELOW SCANNER, INTELLIGENCE, SCORE, CHALLENGE & HISTORY */}
          <div className="lg:col-span-8 space-y-3">
            {/* RIGHT SIDE, BELOW: SCANNER INPUT */}
            <div className="flex flex-col">
              {/* CENTRAL SCAM CHECKER INPUT BOX - 3D GLASSMORPHISM */}
              <div className="group/box relative flex-1 overflow-hidden rounded-[24px] p-4 sm:p-5 bg-gradient-to-br from-[#07143A]/92 via-[#061030]/92 to-[#0D0F38]/92 backdrop-blur-2xl border border-cyan-400/40 hover:border-cyan-300/65 shadow-[0_22px_54px_rgba(2,8,34,0.85),0_0_32px_rgba(34,211,238,0.16),0_0_46px_rgba(139,92,246,0.12),inset_0_1px_0_rgba(186,230,253,0.22),inset_0_-1px_0_rgba(139,92,246,0.18)] transition-all duration-300 space-y-3.5">
                  {/* Futuristic 3D Glass Reflections & Subtle Ambient Glows */}
                  <div className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/80 to-transparent" />
                  <div className="pointer-events-none absolute inset-x-12 bottom-0 h-px bg-gradient-to-r from-transparent via-violet-400/50 to-transparent" />
                  <div className="pointer-events-none -top-16 -right-12 absolute w-48 h-48 rounded-full bg-violet-500/15 blur-3xl" />
                  <div className="pointer-events-none -bottom-16 -left-12 absolute w-48 h-48 rounded-full bg-cyan-500/15 blur-3xl" />

                  {isLoading && (
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-1 bg-slate-900/90 overflow-hidden z-20">
                      <div className="h-full w-1/2 bg-gradient-to-r from-cyan-400 via-blue-500 to-violet-500 animate-scan-beam" />
                    </div>
                  )}

                  {/* TOP TABS (MESSAGE, LINK/URL, EMAIL, QR CODE) + AUTO-DETECT LANGUAGE SELECTOR */}
                  <div className="relative z-10 space-y-2.5 pb-3 border-b border-cyan-400/20">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {/* 3D Glass Segmented Tabs */}
                      <div
                        role="tablist"
                        aria-label="Scanner Input Mode"
                        className="inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-[#03091F]/90 border border-blue-400/25 shadow-[inset_0_2px_6px_rgba(0,0,0,0.65)]"
                      >
                        {toolTabs.map((tab) => {
                          const TabIcon = tab.icon;
                          const isActive = activeTool === tab.id;
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              role="tab"
                              aria-selected={isActive}
                              onClick={() => handleToolChange(tab.id)}
                              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                                isActive
                                  ? 'bg-gradient-to-r from-cyan-500/90 via-blue-600/90 to-violet-600/90 text-white shadow-[0_4px_14px_rgba(34,211,238,0.35),inset_0_1px_0_rgba(255,255,255,0.35)] border border-cyan-300/60'
                                  : 'text-slate-300 hover:text-cyan-200 hover:bg-white/5 border border-transparent'
                              }`}
                            >
                              <TabIcon className={`w-3.5 h-3.5 ${isActive ? 'text-white' : 'text-cyan-300/80'}`} />
                              <span>{tab.shortLabel}</span>
                            </button>
                          );
                        })}
                      </div>

                      {/* Auto-Detect Language Selector */}
                      <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#040B24]/90 border border-cyan-400/30 hover:border-cyan-300/60 shadow-[inset_0_1px_0_rgba(186,230,253,0.12),0_4px_12px_rgba(2,8,30,0.5)] transition-colors">
                        <Globe className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                        <select
                          aria-label="Auto-Detect Language"
                          value={selectedInputLang}
                          onChange={(e) => setSelectedInputLang(e.target.value)}
                          className="bg-transparent text-[11px] font-semibold text-slate-100 focus:outline-none cursor-pointer max-w-[215px]"
                        >
                          {INPUT_LANGUAGE_OPTIONS.map((opt) => (
                            <option key={opt.code} value={opt.code} className="bg-[#050E2A] text-slate-100">
                              {opt.code === 'auto'
                                ? opt.name
                                : `${opt.name} (${opt.nativeName})`}
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* 1. MESSAGE SCANNER */}
                  {activeTool === 'message' && (
                    <div className="relative z-10 space-y-2 animate-fadeIn">
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-[11px] font-bold tracking-wide text-cyan-100">
                          Paste or Speak SMS / WhatsApp Message
                        </label>
                        <button
                          type="button"
                          onClick={() => handleVoiceInput('message')}
                          disabled={isTranscribingVoice && listeningTarget !== 'message'}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                            isListening && listeningTarget === 'message'
                              ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white border-rose-300 shadow-[0_0_18px_rgba(244,63,94,0.5)] animate-pulse'
                              : isTranscribingVoice && listeningTarget === 'message'
                                ? 'bg-cyan-500/25 text-cyan-100 border-cyan-300/60 shadow-[0_0_14px_rgba(34,211,238,0.25)]'
                                : 'bg-gradient-to-r from-cyan-500/15 via-blue-500/15 to-violet-500/15 text-cyan-200 border-cyan-400/35 hover:border-cyan-300/75 hover:shadow-[0_0_16px_rgba(34,211,238,0.25)] hover:-translate-y-0.5'
                          }`}
                        >
                          {isListening && listeningTarget === 'message' ? (
                            <MicOff className="w-3.5 h-3.5" />
                          ) : (
                            <Mic className="w-3.5 h-3.5 text-cyan-300" />
                          )}
                          <span>
                            {isListening && listeningTarget === 'message'
                              ? 'Listening...'
                              : isTranscribingVoice && listeningTarget === 'message'
                                ? 'Transcribing...'
                                : 'Voice Input'}
                          </span>
                        </button>
                      </div>

                      <div className="rounded-2xl p-[1px] bg-gradient-to-br from-cyan-400/35 via-blue-500/25 to-violet-500/35 focus-within:from-cyan-300 focus-within:via-blue-400 focus-within:to-violet-400 focus-within:shadow-[0_0_24px_rgba(34,211,238,0.25)] transition-all duration-200">
                        <textarea
                          rows={4}
                          value={messageText}
                          onChange={(e) => setMessageText(e.target.value)}
                          placeholder="Paste or speak suspicious SMS, WhatsApp, or Telegram text in English, Kannada (ಕನ್ನಡ), or Hindi (हिन्दी)..."
                          className="w-full px-3.5 py-2.5 rounded-[15px] bg-[#03091E]/95 text-xs sm:text-[13px] text-white placeholder:text-slate-400/80 focus:outline-none shadow-[inset_0_2px_10px_rgba(0,0,0,0.65)] resize-y leading-relaxed"
                        />
                      </div>
                    </div>
                  )}

                  {/* 2. QR CODE SCANNER */}
                  {activeTool === 'qr' && (
                    <div className="relative z-10 space-y-3 animate-fadeIn">
                      <h2 className="text-xs font-extrabold text-cyan-100 tracking-wide">
                        QR Code Safety Scanner
                      </h2>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <label className="flex flex-col items-center justify-center p-4 rounded-2xl border-2 border-dashed border-cyan-400/35 bg-[#03091E]/90 hover:border-cyan-300/75 hover:bg-[#061133]/90 hover:shadow-[0_0_20px_rgba(34,211,238,0.18)] transition-all cursor-pointer text-center gap-1.5">
                          <Upload className="w-5 h-5 text-cyan-300" />
                          <span className="text-xs font-bold text-white">
                            Upload QR Code Image
                          </span>
                          <span className="text-[11px] text-slate-400">PNG, JPG, or WebP</span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleQrFileUpload}
                            className="hidden"
                          />
                        </label>

                        <div className="flex flex-col items-center justify-center p-4 rounded-2xl border border-violet-400/30 bg-[#03091E]/90 hover:border-violet-300/60 transition-all text-center gap-1.5 shadow-[inset_0_2px_8px_rgba(0,0,0,0.5)]">
                          {!cameraActive ? (
                            <>
                              <Camera className="w-5 h-5 text-violet-300" />
                              <button
                                type="button"
                                onClick={handleStartQrCamera}
                                className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-violet-600 via-blue-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-white text-xs font-bold shadow-[0_4px_14px_rgba(139,92,246,0.35)] cursor-pointer transition-all"
                              >
                                Scan with Camera
                              </button>
                              <span className="text-[11px] text-slate-400">
                                Point camera at printed or screen QR
                              </span>
                            </>
                          ) : (
                            <div className="w-full space-y-2">
                              <video
                                ref={videoRef}
                                className="w-full h-32 object-cover rounded-xl bg-slate-950"
                                muted
                                playsInline
                              />
                              <button
                                type="button"
                                onClick={stopQrCamera}
                                className="px-3 py-1 rounded-lg bg-rose-600 text-white text-xs font-bold cursor-pointer"
                              >
                                Stop Camera
                              </button>
                            </div>
                          )}
                        </div>
                      </div>

                      {qrPreviewUrl && (
                        <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#03091E]/90 border border-cyan-400/30">
                          <img
                            src={qrPreviewUrl}
                            alt="Uploaded QR preview"
                            className="w-14 h-14 rounded-lg object-contain bg-white border border-white/20"
                          />
                          <div className="min-w-0 flex-1">
                            <div className="text-[11px] font-bold text-cyan-300 uppercase">
                              Decoded QR Content
                            </div>
                            <p
                              className={`text-xs font-mono break-all ${
                                qrDecodeStatus === 'error' ? 'text-rose-300' : 'text-slate-200'
                              }`}
                            >
                              {qrDecodedText ||
                                (qrDecodeStatus === 'error'
                                  ? 'Unreadable or invalid QR code'
                                  : 'Scanning image...')}
                            </p>
                          </div>
                        </div>
                      )}

                      <div>
                        <label className="block text-[11px] font-bold text-cyan-100 mb-1">
                          Decoded QR Link / URI (or paste manually)
                        </label>
                        <div className="rounded-2xl p-[1px] bg-gradient-to-br from-cyan-400/35 via-blue-500/25 to-violet-500/35 focus-within:from-cyan-300 focus-within:to-violet-400 transition-all">
                          <input
                            type="text"
                            value={qrDecodedText}
                            onChange={(e) => {
                              const next = e.target.value;
                              setQrDecodedText(next);
                              setQrDecodeStatus(next.trim() ? 'decoded' : 'idle');
                            }}
                            placeholder="https://... or upi://pay?pa=..."
                            className="w-full px-3.5 py-2.5 rounded-[15px] bg-[#03091E]/95 text-xs font-mono text-white placeholder:text-slate-400/80 focus:outline-none shadow-[inset_0_2px_10px_rgba(0,0,0,0.65)]"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 3. WEBSITE SAFETY CHECKER */}
                  {activeTool === 'website' && (
                    <div className="relative z-10 space-y-2.5 animate-fadeIn">
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-[11px] font-bold tracking-wide text-cyan-100">
                          Website &amp; Phishing URL Inspector
                        </label>
                        <button
                          type="button"
                          onClick={() => handleVoiceInput('website')}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                            isListening && listeningTarget === 'website'
                              ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white border-rose-300 shadow-[0_0_18px_rgba(244,63,94,0.5)] animate-pulse'
                              : 'bg-gradient-to-r from-cyan-500/15 via-blue-500/15 to-violet-500/15 text-cyan-200 border-cyan-400/35 hover:border-cyan-300/75 hover:shadow-[0_0_16px_rgba(34,211,238,0.25)] hover:-translate-y-0.5'
                          }`}
                        >
                          {isListening && listeningTarget === 'website' ? (
                            <MicOff className="w-3.5 h-3.5" />
                          ) : (
                            <Mic className="w-3.5 h-3.5 text-cyan-300" />
                          )}
                          <span>
                            {isListening && listeningTarget === 'website' ? 'Stop Mic' : 'Voice Input'}
                          </span>
                        </button>
                      </div>
                      <div className="rounded-2xl p-[1px] bg-gradient-to-br from-cyan-400/35 via-blue-500/25 to-violet-500/35 focus-within:from-cyan-300 focus-within:via-blue-400 focus-within:to-violet-400 focus-within:shadow-[0_0_24px_rgba(34,211,238,0.25)] transition-all">
                        <input
                          type="url"
                          value={websiteUrl}
                          onChange={(e) => setWebsiteUrl(e.target.value)}
                          placeholder="https://example.com/verify"
                          className="w-full px-3.5 py-3 rounded-[15px] bg-[#03091E]/95 text-xs sm:text-[13px] font-mono text-white placeholder:text-slate-400/80 focus:outline-none shadow-[inset_0_2px_10px_rgba(0,0,0,0.65)]"
                        />
                      </div>
                    </div>
                  )}

                  {/* 4. EMAIL SCAM DETECTOR */}
                  {activeTool === 'email' && (
                    <div className="relative z-10 space-y-2.5 animate-fadeIn">
                      <div>
                        <label className="block text-[11px] font-bold tracking-wide text-cyan-100 mb-1">
                          Sender Email Address{' '}
                          <span className="text-slate-400 font-normal">(Optional)</span>
                        </label>
                        <div className="rounded-2xl p-[1px] bg-gradient-to-br from-cyan-400/35 via-blue-500/25 to-violet-500/35 focus-within:from-cyan-300 focus-within:to-violet-400 transition-all">
                          <input
                            type="text"
                            value={emailSender}
                            onChange={(e) => setEmailSender(e.target.value)}
                            placeholder="e.g. billing@company-verify.top"
                            className="w-full px-3.5 py-2 rounded-[15px] bg-[#03091E]/95 text-xs font-mono text-white placeholder:text-slate-400/80 focus:outline-none shadow-[inset_0_2px_10px_rgba(0,0,0,0.65)]"
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1">
                          <label className="text-[11px] font-bold tracking-wide text-cyan-100">
                            Email Subject &amp; Body Content
                          </label>
                          <button
                            type="button"
                            onClick={() => handleVoiceInput('email')}
                            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[11px] font-bold border transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0 ${
                              isListening && listeningTarget === 'email'
                                ? 'bg-gradient-to-r from-rose-500 to-pink-600 text-white border-rose-300 shadow-[0_0_18px_rgba(244,63,94,0.5)] animate-pulse'
                                : 'bg-gradient-to-r from-cyan-500/15 via-blue-500/15 to-violet-500/15 text-cyan-200 border-cyan-400/35 hover:border-cyan-300/75 hover:shadow-[0_0_16px_rgba(34,211,238,0.25)] hover:-translate-y-0.5'
                            }`}
                          >
                            {isListening && listeningTarget === 'email' ? (
                              <MicOff className="w-3.5 h-3.5" />
                            ) : (
                              <Mic className="w-3.5 h-3.5 text-cyan-300" />
                            )}
                            <span>
                              {isListening && listeningTarget === 'email' ? 'Listening... (Stop)' : 'Voice Input'}
                            </span>
                          </button>
                        </div>
                        <div className="rounded-2xl p-[1px] bg-gradient-to-br from-cyan-400/35 via-blue-500/25 to-violet-500/35 focus-within:from-cyan-300 focus-within:via-blue-400 focus-within:to-violet-400 focus-within:shadow-[0_0_24px_rgba(34,211,238,0.25)] transition-all">
                          <textarea
                            rows={3}
                            dir="auto"
                            value={emailBody}
                            onChange={(e) => setEmailBody(e.target.value)}
                            placeholder="Paste or speak suspicious email content..."
                            className="w-full px-3.5 py-2.5 rounded-[15px] bg-[#03091E]/95 text-xs sm:text-[13px] text-white placeholder:text-slate-400/80 focus:outline-none shadow-[inset_0_2px_10px_rgba(0,0,0,0.65)] resize-y leading-relaxed"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* SMALL ELEGANT DETECTION BADGES */}
                  <div className="relative z-10 flex flex-wrap items-center gap-2 pt-0.5">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-cyan-500/10 border border-cyan-400/30 text-[10px] font-semibold text-cyan-200 shadow-[0_2px_10px_rgba(6,182,212,0.12)] whitespace-nowrap">
                      <Globe className="w-3 h-3 text-cyan-300 shrink-0" />
                      <span>URL Detection</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-blue-500/10 border border-blue-400/30 text-[10px] font-semibold text-blue-200 shadow-[0_2px_10px_rgba(59,130,246,0.12)] whitespace-nowrap">
                      <Zap className="w-3 h-3 text-blue-300 shrink-0" />
                      <span>Urgency Analysis</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-violet-500/12 border border-violet-400/35 text-[10px] font-semibold text-violet-200 shadow-[0_2px_10px_rgba(139,92,246,0.14)] whitespace-nowrap">
                      <UserCheck className="w-3 h-3 text-violet-300 shrink-0" />
                      <span>Impersonation Check</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-sky-500/10 border border-sky-400/30 text-[10px] font-semibold text-sky-200 shadow-[0_2px_10px_rgba(56,189,248,0.12)] whitespace-nowrap">
                      <IndianRupee className="w-3 h-3 text-sky-300 shrink-0" />
                      <span>Payment Risk</span>
                    </span>
                  </div>

                  {/* REAL-TIME LIVE PRE-SCAN INDICATORS */}
                  {liveCues.length > 0 && (
                    <div className="relative z-10 p-3 rounded-xl bg-cyan-500/10 border border-cyan-400/30 flex flex-wrap items-center gap-2 text-xs text-cyan-200 shadow-[0_0_16px_rgba(34,211,238,0.12)]">
                      <Sparkles className="w-3.5 h-3.5 text-cyan-300 shrink-0" />
                      <span className="font-bold">Live Preview:</span>
                      {liveCues.map((cue, idx) => (
                        <span key={idx} className="font-medium">
                          {cue}
                          {idx < liveCues.length - 1 ? ' · ' : ''}
                        </span>
                      ))}
                    </div>
                  )}

                  {error && (
                    <div
                      role="alert"
                      className="relative z-10 p-3.5 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs sm:text-sm text-rose-200 flex items-start gap-2"
                    >
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-300" />
                      <span>{error}</span>
                    </div>
                  )}

                  {/* FOOTER ACTIONS: CLEAR + PRIVACY PROTECTED INDICATOR + CHECK FOR SCAM */}
                  <div className="relative z-10 flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-cyan-400/15">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setResult(null);
                          setError(null);
                          setMessageText('');
                          setWebsiteUrl('');
                          setEmailBody('');
                          setEmailSender('');
                          setQrDecodedText('');
                          setQrPreviewUrl(null);
                          setQrDecodeStatus('idle');
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold text-slate-300 bg-white/5 border border-white/10 hover:text-white hover:bg-white/10 hover:border-cyan-400/35 transition-all cursor-pointer whitespace-nowrap shrink-0"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Clear</span>
                      </button>

                      {/* Subtle Privacy Protected Indicator */}
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-300/90">
                        <Lock className="w-3 h-3 text-cyan-300 shrink-0" />
                        <span>Privacy Protected</span>
                      </span>
                    </div>

                    <button
                      type="button"
                      disabled={isLoading}
                      onClick={handleAnalyzeActiveTool}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-violet-600 hover:from-cyan-400 hover:via-blue-500 hover:to-violet-500 text-white font-extrabold text-xs shadow-[0_8px_24px_rgba(34,211,238,0.35),0_4px_14px_rgba(124,58,237,0.3),inset_0_1px_0_rgba(255,255,255,0.35)] hover:shadow-[0_12px_32px_rgba(34,211,238,0.48),0_6px_18px_rgba(139,92,246,0.4)] hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 transition-all duration-200 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {isLoading ? (
                        <>
                          <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          <span>{loadingStep || 'Scanning...'}</span>
                        </>
                      ) : (
                        <>
                          <ScanSearch className="w-3.5 h-3.5" />
                          <span>Check for Scam</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>



            {/* ANALYSIS RESULT CARD + RISK METER + SUSPICIOUS ELEMENT HIGHLIGHTING (SHOWS ON SCAN) */}
            {result && (
              <div
                ref={resultSectionRef}
                dir={result.detectedLanguage?.rtl ? 'rtl' : 'ltr'}
                className="relative overflow-hidden rounded-2xl p-5 bg-[#05102E]/92 backdrop-blur-xl border border-cyan-400/35 space-y-5 shadow-2xl animate-fadeIn"
              >
                <div className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-cyan-300/55 to-transparent" />
                <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center pb-4 border-b border-white/10">
                  <div className="md:col-span-5">
                    <ScamRiskMeter
                      score={result.riskScore}
                      verdict={result.verdict}
                      displayLabel={result.localizedLabels?.verdictLabel}
                    />
                  </div>

                  <div className="md:col-span-7 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="space-y-0.5">
                        <span className="block text-xs font-bold uppercase tracking-wider text-cyan-300">
                          {result.toolLabel}
                        </span>
                        {result.detectedLanguage && (
                          <span className="block text-xs font-semibold text-blue-200">
                            {result.localizedLabels?.detectedLanguage || 'Detected Language'}:{' '}
                            {result.detectedLanguage.name} · {result.detectedLanguage.nativeName}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {!isSpeaking && !isPaused ? (
                          <button
                            type="button"
                            onClick={() => speakCheckResult(result, true)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-500 hover:to-cyan-400 text-white text-xs font-bold shadow-sm transition-all cursor-pointer"
                          >
                            <Volume2 className="w-3.5 h-3.5" />
                            <span>
                              {result.localizedLabels?.listenToResult || 'Listen to Result'}
                            </span>
                          </button>
                        ) : (
                          <div className="inline-flex items-center gap-1 bg-white/5 border border-cyan-400/30 rounded-xl p-1">
                            {isSpeaking && !isPaused ? (
                              <button
                                type="button"
                                onClick={() => {
                                  pauseTtsSpeech();
                                  setIsPaused(true);
                                  setIsSpeaking(false);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 text-white text-xs font-bold cursor-pointer"
                              >
                                <Pause className="w-3 h-3" />
                                <span>{result.localizedLabels?.pauseListening || 'Pause'}</span>
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  resumeTtsSpeech();
                                  setIsPaused(false);
                                  setIsSpeaking(true);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-500 text-slate-950 text-xs font-bold cursor-pointer"
                              >
                                <Play className="w-3 h-3" />
                                <span>{result.localizedLabels?.resumeListening || 'Resume'}</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                cancelTtsSpeech();
                                setIsSpeaking(false);
                                setIsPaused(false);
                              }}
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/20 text-rose-200 text-xs font-bold hover:bg-rose-500/35 cursor-pointer"
                            >
                              <Square className="w-3 h-3" />
                              <span>{result.localizedLabels?.stopListening || 'Stop'}</span>
                            </button>
                          </div>
                        )}

                        <button
                          type="button"
                          onClick={handleCopyReport}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-cyan-200 border border-white/15 text-xs font-semibold cursor-pointer"
                        >
                          {copied ? (
                            <Check className="w-3.5 h-3.5 text-emerald-400" />
                          ) : (
                            <Copy className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {copied
                              ? result.localizedLabels?.copied || 'Copied'
                              : result.localizedLabels?.copyReport || 'Copy Report'}
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* Structured Classification Summary: Scam Category · Risk Level · Risk Score */}
                    {(() => {
                      const evaluatedTier = getEvaluatedRiskTier(result.riskScore);
                      return (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <div className="p-2.5 rounded-xl bg-[#040B20]/90 border border-cyan-400/25">
                            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              Scam Category
                            </span>
                            <span className="block text-xs font-extrabold text-cyan-200 mt-0.5 leading-snug">
                              {result.category}
                            </span>
                          </div>
                          <div className={`p-2.5 rounded-xl border ${evaluatedTier.badgeClass}`}>
                            <span className="block text-[10px] font-bold uppercase tracking-wider opacity-80">
                              Risk Level
                            </span>
                            <span className="block text-xs font-extrabold mt-0.5">
                              {evaluatedTier.label}
                            </span>
                          </div>
                          <div className="p-2.5 rounded-xl bg-[#040B20]/90 border border-blue-400/25">
                            <span className="block text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              {result.localizedLabels?.riskScore || 'Risk Score'}
                            </span>
                            <span className="block text-xs font-extrabold text-white tabular-nums mt-0.5">
                              {result.riskScore} / 100
                            </span>
                          </div>
                        </div>
                      );
                    })()}

                    <div className="space-y-1">
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-cyan-300">
                        AI Explanation
                      </span>
                      <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{result.summary}</p>
                    </div>

                    {result.details && (
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-400 pt-1">
                        {Object.entries(result.details).map(([k, v]) => (
                          <span key={k}>
                            <strong className="text-slate-200">{k}:</strong> {v}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {highlightedSourceText && (
                  <HighlightedThreatText
                    text={highlightedSourceText}
                    flaggedTokens={result.flaggedTokens}
                    verdict={result.verdict}
                  />
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                  <div className="p-3.5 rounded-xl bg-blue-500/10 border border-blue-400/25 space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-cyan-200 flex items-center gap-1.5">
                      <FileWarning className="w-4 h-4 text-cyan-300" />
                      <span>
                        {result.localizedLabels?.whySuspicious || 'Simple Explanation'}
                      </span>
                    </h4>
                    <ul className="space-y-1 text-xs text-slate-200">
                      {result.whySuspicious.map((item, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-cyan-300 font-bold">•</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-400/25 space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4" />
                      <span>
                        {result.localizedLabels?.safetySuggestions || 'Safety Recommendations'}
                      </span>
                    </h4>
                    <ul className="space-y-1 text-xs text-emerald-100">
                      {result.safetySuggestions.map((tip, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-rose-300 flex items-center gap-1.5">
                    {result.warningSigns.length > 0 ? (
                      <XCircle className="w-4 h-4" />
                    ) : (
                      <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    )}
                    <span>
                      {result.localizedLabels?.warningSigns || 'Detected Suspicious Indicators'}
                    </span>
                  </h4>
                  {result.warningSigns.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {result.warningSigns.map((w, i) => (
                        <div
                          key={i}
                          className="p-2.5 rounded-xl bg-rose-500/10 border border-rose-400/25 text-xs text-rose-100 flex items-start gap-2"
                        >
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-300 shrink-0 mt-0.5" />
                          <span>{w}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-400/25 text-xs text-emerald-100 flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0 mt-0.5" />
                      <span>No suspicious scam indicators detected in the analyzed input.</span>
                    </div>
                  )}
                </div>

                {result.safeIndicators.length > 0 && (
                  <div className="space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        {result.localizedLabels?.safeIndicatorsObserved ||
                          'Safe Indicators Observed'}
                      </span>
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {result.safeIndicators.map((s, i) => (
                        <div
                          key={i}
                          className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-400/25 text-xs text-emerald-100 flex items-start gap-2"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300 shrink-0 mt-0.5" />
                          <span>{s}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-white/10 text-[11px] text-slate-400">
                  <span>{result.disclaimer}</span>
                  {result.relatedGuideId && (
                    <button
                      type="button"
                      onClick={() => openSafetyGuide(result.relatedGuideId!)}
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-300 hover:text-cyan-200 hover:underline cursor-pointer shrink-0"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>
                        {result.localizedLabels?.readSafetyGuide || 'Read Related Safety Guide'}
                      </span>
                    </button>
                  )}
                </div>
              </div>
            )}


          </div>
        </div>
      </div>
    </div>
  );
};
