import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Globe,
  History,
  ImagePlus,
  Languages,
  Lock,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  Pause,
  PhoneOff,
  Play,
  Plus,
  RotateCcw,
  Send,
  ShieldAlert,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Square,
  Trash2,
  UserX,
  Volume2,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  askCyberAssistant,
  type CyberAssistantIndicator,
  type RiskVerdict,
} from '../../services/api';
import {
  assistantSpeech,
  computeLiveDraftRisk,
  startAssistantVoiceInput,
  type VoiceCaptureHandle,
  type VoicePlayState,
} from './assistantVoice';

interface UploadedImageData {
  base64: string;
  mimeType: string;
  previewUrl: string;
  fileName: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
  imagePreview?: string;
  imageName?: string;
  topicCategory?: string;
  isCybersecurityTopic?: boolean;
  scamRiskScore?: number;
  riskVerdict?: RiskVerdict;
  indicators?: CyberAssistantIndicator[];
  safetyTips?: string[];
  instantProtectionSteps?: string[];
  followUpSuggestions?: string[];
  langCode?: string;
  langName?: string;
}

interface ChatSession {
  id: string;
  title: string;
  updatedAt: number;
  lastRiskScore: number;
  lastVerdict: RiskVerdict;
  messages: ChatMessage[];
}

const HISTORY_STORAGE_KEY = 'cybershield_assistant_history_v1';
const MAX_SAVED_SESSIONS = 18;

const LANGUAGE_CHOICES = [
  { code: 'auto', label: 'Auto-Detect (Any Language)' },
  { code: 'en', label: 'English' },
  { code: 'kn', label: 'ಕನ್ನಡ (Kannada)' },
  { code: 'hi', label: 'हिन्दी (Hindi)' },
  { code: 'ta', label: 'தமிழ் (Tamil)' },
  { code: 'te', label: 'తెలుగు (Telugu)' },
  { code: 'ml', label: 'മലയാളം (Malayalam)' },
  { code: 'mr', label: 'मराठी (Marathi)' },
  { code: 'bn', label: 'বাংলা (Bengali)' },
  { code: 'es', label: 'Español (Spanish)' },
  { code: 'fr', label: 'Français (French)' },
  { code: 'de', label: 'Deutsch (German)' },
  { code: 'ar', label: 'العربية (Arabic)' },
  { code: 'ja', label: '日本語 (Japanese)' },
];

const QUICK_SCAM_ACTIONS = [
  {
    id: 'upi',
    label: 'UPI Scams',
    icon: CreditCard,
    accent: 'text-amber-300 border-amber-400/30 hover:border-amber-300/70',
    prompt:
      'Explain common UPI collect request and fake QR payment scams, warning signs, and immediate protection steps if money is debited.',
  },
  {
    id: 'calls',
    label: 'Fake Calls',
    icon: PhoneOff,
    accent: 'text-rose-300 border-rose-400/30 hover:border-rose-300/70',
    prompt:
      'How do I identify fake bank, KYC, FedEx/customs, or "digital arrest" scam calls and report them immediately?',
  },
  {
    id: 'phishing',
    label: 'Phishing',
    icon: Globe,
    accent: 'text-cyan-300 border-cyan-400/30 hover:border-cyan-300/70',
    prompt:
      'What are the top signs of phishing SMS links, spoofed bank URLs, and APK malware messages, and how should I verify them safely?',
  },
  {
    id: 'social',
    label: 'Social Media Fraud',
    icon: UserX,
    accent: 'text-violet-300 border-violet-400/30 hover:border-violet-300/70',
    prompt:
      'How can I spot fake Instagram giveaways, hacked-friend money requests, and deepfake social media impersonation scams?',
  },
  {
    id: 'shopping',
    label: 'Online Shopping Scams',
    icon: ShoppingBag,
    accent: 'text-emerald-300 border-emerald-400/30 hover:border-emerald-300/70',
    prompt:
      'How do I verify an online shopping site before paying so I avoid fake discount stores, COD brick parcels, and clone storefronts?',
  },
];

function loadSavedSessions(): ChatSession[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (s): s is ChatSession =>
        Boolean(s) && typeof s.id === 'string' && Array.isArray(s.messages)
    );
  } catch {
    return [];
  }
}

function persistSessions(sessions: ChatSession[]) {
  try {
    // Strip heavy full-res image data URLs beyond recent sessions so localStorage stays lean
    const slim = sessions.slice(0, MAX_SAVED_SESSIONS).map((s, idx) => ({
      ...s,
      messages: s.messages.map((m) =>
        idx > 5 && m.imagePreview ? { ...m, imagePreview: undefined } : m
      ),
    }));
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(slim));
  } catch {
    // Ignore quota overflow
  }
}

function getVerdictTheme(verdict: RiskVerdict, score: number) {
  if (verdict === 'HIGH_RISK' || score >= 70) {
    return {
      label: 'High Scam Risk',
      textClass: 'text-rose-300',
      borderClass: 'border-rose-400/45',
      barClass: 'bg-rose-500',
      bgClass: 'bg-rose-500/12',
    };
  }
  if (verdict === 'SUSPICIOUS' || score >= 45) {
    return {
      label: 'Suspicious',
      textClass: 'text-amber-300',
      borderClass: 'border-amber-400/45',
      barClass: 'bg-amber-500',
      bgClass: 'bg-amber-500/12',
    };
  }
  if (verdict === 'CAUTION' || score >= 25) {
    return {
      label: 'Use Caution',
      textClass: 'text-yellow-300',
      borderClass: 'border-yellow-400/40',
      barClass: 'bg-yellow-500',
      bgClass: 'bg-yellow-500/10',
    };
  }
  if (verdict === 'SAFE') {
    return {
      label: 'Likely Safe',
      textClass: 'text-emerald-300',
      borderClass: 'border-emerald-400/40',
      barClass: 'bg-emerald-500',
      bgClass: 'bg-emerald-500/12',
    };
  }
  return {
    label: 'Cyber Guidance',
    textClass: 'text-cyan-300',
    borderClass: 'border-cyan-400/35',
    barClass: 'bg-cyan-500',
    bgClass: 'bg-cyan-500/10',
  };
}

const CyberOrb3D: React.FC<{ size?: 'sm' | 'md'; active?: boolean }> = ({
  size = 'md',
  active = false,
}) => {
  const dim = size === 'sm' ? 'w-6 h-6' : 'w-10 h-10';
  const iconDim = size === 'sm' ? 'w-3.5 h-3.5' : 'w-5 h-5';
  return (
    <span
      className={`relative ${dim} inline-flex items-center justify-center shrink-0`}
      style={{ perspective: '420px' }}
      aria-hidden="true"
    >
      <span
        className={`absolute inset-0 rounded-full border border-cyan-300/60 shadow-[0_0_18px_rgba(34,211,238,0.45)] animate-[spin_7s_linear_infinite] motion-reduce:animate-none`}
        style={{ transform: 'rotateX(62deg) rotateY(18deg)' }}
      />
      <span
        className={`absolute inset-0.5 rounded-full border border-violet-400/55 animate-[spin_5s_linear_infinite_reverse] motion-reduce:animate-none`}
        style={{ transform: 'rotateX(-54deg) rotateY(28deg)' }}
      />
      <span
        className={`relative ${size === 'sm' ? 'w-5 h-5' : 'w-7 h-7'} rounded-full bg-gradient-to-br from-cyan-400 via-blue-500 to-violet-600 flex items-center justify-center text-slate-950 shadow-[0_0_20px_rgba(56,189,248,0.65)] ${
          active ? 'scale-110' : ''
        } transition-transform duration-200`}
      >
        <Bot className={iconDim} />
      </span>
    </span>
  );
};

export const CyberAssistantWidget: React.FC = () => {
  const { language } = useApp();

  const [isOpen, setIsOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [showHistory, setShowHistory] = useState(false);

  const [selectedLang, setSelectedLang] = useState<string>('auto');
  const [input, setInput] = useState('');
  const [pendingImage, setPendingImage] = useState<UploadedImageData | null>(null);
  const [activeFollowUpImage, setActiveFollowUpImage] = useState<UploadedImageData | null>(null);

  const [isLoading, setIsLoading] = useState(false);
  const [retryNotice, setRetryNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [lastFailedPayload, setLastFailedPayload] = useState<{
    text: string;
    image?: UploadedImageData | null;
  } | null>(null);

  const [sessions, setSessions] = useState<ChatSession[]>(loadSavedSessions);
  const [currentSessionId, setCurrentSessionId] = useState<string>(() => `chat-${Date.now()}`);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  // Voice input & output states
  const [isRecording, setIsRecording] = useState(false);
  const voiceCaptureRef = useRef<VoiceCaptureHandle | null>(null);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [speechState, setSpeechState] = useState<VoicePlayState>('idle');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const handleOpenEvent = () => {
      setIsOpen(true);
    };
    window.addEventListener('cybershield:open-assistant', handleOpenEvent);
    return () => {
      window.removeEventListener('cybershield:open-assistant', handleOpenEvent);
    };
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, isOpen]);

  useEffect(() => {
    return () => {
      assistantSpeech.stop();
      voiceCaptureRef.current?.stop();
    };
  }, []);

  // Save current conversation into sessions list whenever messages change
  useEffect(() => {
    if (messages.length === 0) return;
    const firstUser = messages.find((m) => m.role === 'user');
    const lastAssistant = [...messages].reverse().find((m) => m.role === 'assistant');
    const titleBase =
      firstUser?.text?.trim() ||
      (firstUser?.imageName ? `Screenshot: ${firstUser.imageName}` : 'Cybersecurity Audit');
    const title = titleBase.length > 44 ? `${titleBase.slice(0, 44)}...` : titleBase;

    setSessions((prev) => {
      const updatedEntry: ChatSession = {
        id: currentSessionId,
        title,
        updatedAt: Date.now(),
        lastRiskScore: lastAssistant?.scamRiskScore ?? 0,
        lastVerdict: lastAssistant?.riskVerdict ?? 'INFO',
        messages,
      };
      const others = prev.filter((s) => s.id !== currentSessionId);
      const next = [updatedEntry, ...others].slice(0, MAX_SAVED_SESSIONS);
      persistSessions(next);
      return next;
    });
  }, [messages, currentSessionId]);

  // Live Scam Risk Detector: reflects draft typing immediately OR latest AI inspection result
  const liveRiskPanel = useMemo(() => {
    const draftSignal = computeLiveDraftRisk(input);
    if (draftSignal) {
      return {
        source: 'Live Draft Scan',
        score: draftSignal.score,
        verdict: draftSignal.verdict,
        indicators: draftSignal.signals,
      };
    }
    const latestAi = [...messages].reverse().find((m) => m.role === 'assistant');
    if (latestAi) {
      return {
        source: 'AI Threat Meter',
        score: latestAi.scamRiskScore ?? 0,
        verdict: latestAi.riskVerdict ?? 'INFO',
        indicators: latestAi.indicators ?? [],
      };
    }
    return null;
  }, [input, messages]);

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Please upload a PNG, JPG, or WEBP screenshot image.');
      return;
    }
    if (file.size > 3.5 * 1024 * 1024) {
      setError('Image is larger than 3.5 MB. Please upload a smaller screenshot.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = String(reader.result || '');
      const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;
      setError(null);
      setPendingImage({
        base64,
        mimeType: file.type || 'image/png',
        previewUrl: dataUrl,
        fileName: file.name || 'screenshot.png',
      });
    };
    reader.onerror = () => {
      setError('Could not read the selected image file.');
    };
    reader.readAsDataURL(file);
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) processFile(file);
    e.target.value = '';
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    for (let i = 0; i < items.length; i++) {
      if (items[i].type.startsWith('image/')) {
        const file = items[i].getAsFile();
        if (file) {
          e.preventDefault();
          processFile(file);
          return;
        }
      }
    }
  };

  const handleSend = async (
    overrideText?: string,
    retryImage?: UploadedImageData | null
  ) => {
    const question = (overrideText ?? input).trim();
    const attachedNow = retryImage !== undefined ? retryImage : pendingImage;

    if ((!question && !attachedNow) || isLoading) return;

    setError(null);
    setLastFailedPayload(null);

    const isFollowUpOnImage = Boolean(!attachedNow && activeFollowUpImage && messages.length > 0);
    const imageToSend = attachedNow || (isFollowUpOnImage ? activeFollowUpImage : null);

    const displayQuestion =
      question ||
      (attachedNow ? `Analyze uploaded screenshot (${attachedNow.fileName}) for scams` : '');

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: displayQuestion,
      timestamp: Date.now(),
      imagePreview: attachedNow?.previewUrl,
      imageName: attachedNow?.fileName,
    };

    const priorHistory = messages.map((m) => ({ role: m.role, text: m.text }));
    setMessages((prev) => [...prev, userMsg]);

    if (overrideText === undefined) setInput('');
    if (attachedNow) {
      setActiveFollowUpImage(attachedNow);
      setPendingImage(null);
    }
    setIsLoading(true);
    setRetryNotice(null);

    try {
      const effectiveLanguage =
        selectedLang === 'auto' ? 'auto' : selectedLang || language || 'auto';

      const result = await askCyberAssistant({
        message: question || 'Inspect this uploaded screenshot for phishing, UPI scam, fake QR, or fraud.',
        history: priorHistory,
        language: effectiveLanguage,
        imageBase64: imageToSend?.base64,
        imageMimeType: imageToSend?.mimeType,
        isFollowUpOnImage,
        onRetryAttempt: (attempt, maxRetries) => {
          setRetryNotice(`Server busy — automatically retrying (${attempt}/${maxRetries})...`);
        },
      });

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: result.reply,
        timestamp: Date.now(),
        topicCategory: result.topicCategory,
        isCybersecurityTopic: result.isCybersecurityTopic,
        scamRiskScore: result.scamRiskScore,
        riskVerdict: result.riskVerdict,
        indicators: result.indicators,
        safetyTips: result.safetyTips,
        instantProtectionSteps: result.instantProtectionSteps,
        followUpSuggestions: result.followUpSuggestions,
        langCode: result.detectedLanguage?.code || (selectedLang === 'auto' ? language : selectedLang),
        langName: result.detectedLanguage?.name,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      setError(err?.message || 'Unable to reach CyberShield AI Assistant right now.');
      setLastFailedPayload({ text: question, image: attachedNow });
    } finally {
      setIsLoading(false);
      setRetryNotice(null);
    }
  };

  const handleToggleVoiceInput = () => {
    if (isRecording) {
      voiceCaptureRef.current?.stop();
      voiceCaptureRef.current = null;
      setIsRecording(false);
      return;
    }

    setError(null);
    setIsRecording(true);
    const captureLang = selectedLang === 'auto' ? language || 'auto' : selectedLang;
    voiceCaptureRef.current = startAssistantVoiceInput({
      languageCode: captureLang,
      onInterim: (interimText) => {
        setInput(interimText);
      },
      onFinal: (finalText) => {
        setInput((prev) => (prev.trim() && prev !== finalText ? `${prev.trim()} ${finalText}` : finalText));
      },
      onError: (msg) => {
        setError(msg);
      },
      onEnd: () => {
        setIsRecording(false);
        voiceCaptureRef.current = null;
      },
    });
  };

  const handlePlayMessage = (msg: ChatMessage) => {
    if (speakingMsgId === msg.id) {
      if (speechState === 'playing') {
        assistantSpeech.pause();
        return;
      }
      if (speechState === 'paused') {
        assistantSpeech.resume();
        return;
      }
    }

    const spokenText = [
      msg.text,
      ...(msg.instantProtectionSteps?.length ? msg.instantProtectionSteps : msg.safetyTips || []),
    ]
      .filter(Boolean)
      .join('. ');

    setSpeakingMsgId(msg.id);
    void assistantSpeech.play(
      spokenText,
      msg.langCode || (selectedLang === 'auto' ? language : selectedLang),
      {
        onStateChange: (next) => {
          setSpeechState(next);
          if (next === 'idle') setSpeakingMsgId(null);
        },
        onError: (errText) => {
          setError(errText);
        },
      }
    );
  };

  const handleStopSpeech = () => {
    assistantSpeech.stop();
    setSpeakingMsgId(null);
    setSpeechState('idle');
  };

  const handleNewChat = () => {
    assistantSpeech.stop();
    setSpeakingMsgId(null);
    setSpeechState('idle');
    setMessages([]);
    setPendingImage(null);
    setActiveFollowUpImage(null);
    setError(null);
    setLastFailedPayload(null);
    setCurrentSessionId(`chat-${Date.now()}`);
  };

  const handleLoadSession = (session: ChatSession) => {
    assistantSpeech.stop();
    setSpeakingMsgId(null);
    setSpeechState('idle');
    setCurrentSessionId(session.id);
    setMessages(session.messages);
    setActiveFollowUpImage(null);
    setPendingImage(null);
    setError(null);
    setShowHistory(false);
  };

  const handleDeleteSession = (sessionId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSessions((prev) => {
      const next = prev.filter((s) => s.id !== sessionId);
      persistSessions(next);
      return next;
    });
    if (sessionId === currentSessionId) {
      handleNewChat();
    }
  };

  const handleCopyProtection = async (msg: ChatMessage) => {
    const steps = msg.instantProtectionSteps?.length ? msg.instantProtectionSteps : msg.safetyTips || [];
    const textToCopy = `${msg.text}\n\nInstant Protection Steps:\n${steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}`;
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopiedId(msg.id);
      setTimeout(() => setCopiedId((cur) => (cur === msg.id ? null : cur)), 2000);
    } catch {
      // Ignore clipboard permission restrictions
    }
  };

  const canSend = (Boolean(input.trim()) || Boolean(pendingImage)) && !isLoading;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end">
      {isOpen && (
        <div
          role="dialog"
          aria-label="CyberShield AI Assistant"
          className={`mb-3 flex flex-col rounded-2xl bg-[#060B1E]/95 backdrop-blur-xl border border-cyan-400/35 shadow-[0_24px_80px_rgba(2,6,23,0.9)] text-slate-100 overflow-hidden transition-all duration-200 animate-fadeIn ${
            isExpanded
              ? 'w-[calc(100vw-2rem)] sm:w-[760px] h-[84vh] max-h-[760px]'
              : 'w-[calc(100vw-2rem)] sm:w-[445px] h-[80vh] max-h-[670px]'
          }`}
        >
          {/* Top Bar */}
          <div className="px-4 py-3 bg-gradient-to-r from-[#0B163B] via-[#121647] to-[#08223C] border-b border-cyan-400/25 flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <CyberOrb3D size="md" active={isLoading || isRecording} />
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="text-sm font-extrabold text-white tracking-tight truncate">
                    CyberShield AI Assistant
                  </h2>
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-cyan-300/90 truncate">
                  <Lock className="w-3 h-3 shrink-0" />
                  <span className="truncate">Cybersecurity & Scam Defense</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setShowHistory((v) => !v)}
                title="Chat History"
                aria-label="Toggle chat history"
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  showHistory
                    ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/40'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <History className="w-4 h-4" />
                <span className="hidden sm:inline whitespace-nowrap">
                  History ({sessions.length})
                </span>
              </button>

              <button
                type="button"
                onClick={handleNewChat}
                title="Start New Chat"
                aria-label="Start new chat"
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsExpanded((v) => !v)}
                title={isExpanded ? 'Compact view' : 'Expand workspace'}
                aria-label={isExpanded ? 'Compact view' : 'Expand workspace'}
                className="hidden sm:inline-flex p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close assistant"
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Language Selector & Live Scam Detector Bar */}
          <div className="px-3.5 py-2 bg-[#070E27] border-b border-white/10 flex flex-wrap items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-1.5">
              <Languages className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
              <select
                aria-label="Assistant language"
                value={selectedLang}
                onChange={(e) => setSelectedLang(e.target.value)}
                className="bg-[#0B173B] border border-cyan-400/25 rounded-lg px-2 py-1 text-[11px] font-medium text-slate-100 focus:outline-none focus:border-cyan-400 cursor-pointer"
              >
                {LANGUAGE_CHOICES.map((lc) => (
                  <option key={lc.code} value={lc.code}>
                    {lc.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Live Scam Risk Meter */}
            {liveRiskPanel ? (
              (() => {
                const theme = getVerdictTheme(liveRiskPanel.verdict, liveRiskPanel.score);
                return (
                  <div className="flex items-center gap-2.5">
                    <span className="text-[11px] text-slate-400 whitespace-nowrap">
                      {liveRiskPanel.source}:
                    </span>
                    <div className="w-16 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${theme.barClass}`}
                        style={{ width: `${Math.max(8, liveRiskPanel.score)}%` }}
                      />
                    </div>
                    <span className={`text-[11px] font-bold font-mono tabular-nums ${theme.textClass}`}>
                      {liveRiskPanel.score}/100 · {theme.label}
                    </span>
                  </div>
                );
              })()
            ) : (
              <span className="text-[11px] text-slate-400">
                Live Risk Detector Ready
              </span>
            )}
          </div>

          {/* Main Body (Optional History Sidebar + Chat Stream) */}
          <div className="flex-1 flex min-h-0 overflow-hidden">
            {/* Saved Chat History Panel */}
            {showHistory && (
              <aside className="w-full sm:w-64 shrink-0 border-r border-white/10 bg-[#05091A] flex flex-col min-h-0">
                <div className="px-3.5 py-2.5 border-b border-white/10 flex items-center justify-between">
                  <span className="text-xs font-bold text-cyan-200">Saved Conversations</span>
                  <button
                    type="button"
                    onClick={handleNewChat}
                    className="text-[11px] font-semibold text-cyan-400 hover:text-cyan-300 cursor-pointer"
                  >
                    + New
                  </button>
                </div>
                <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
                  {sessions.length === 0 ? (
                    <div className="p-4 text-center text-xs text-slate-400">
                      Your conversations are saved automatically so you can revisit them anytime.
                    </div>
                  ) : (
                    sessions.map((s) => {
                      const active = s.id === currentSessionId;
                      const vt = getVerdictTheme(s.lastVerdict, s.lastRiskScore);
                      return (
                        <div
                          key={s.id}
                          onClick={() => handleLoadSession(s)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleLoadSession(s);
                          }}
                          className={`group p-2.5 rounded-xl border transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                            active
                              ? 'bg-cyan-500/15 border-cyan-400/40'
                              : 'bg-white/5 border-transparent hover:border-white/15'
                          }`}
                        >
                          <div className="min-w-0 flex-1 space-y-1">
                            <div className="text-xs font-semibold text-slate-100 truncate">
                              {s.title}
                            </div>
                            <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
                              <span className="font-mono tabular-nums">
                                {new Date(s.updatedAt).toLocaleDateString()}
                              </span>
                              <span>·</span>
                              <span className={`font-semibold ${vt.textClass}`}>
                                {s.lastRiskScore > 0 ? `Risk ${s.lastRiskScore}%` : vt.label}
                              </span>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => handleDeleteSession(s.id, e)}
                            aria-label="Delete conversation"
                            className="p-1 rounded-md text-slate-500 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })
                  )}
                </div>
              </aside>
            )}

            {/* Chat Conversation Feed */}
            <div
              ref={scrollRef}
              className={`flex-1 overflow-y-auto p-3.5 space-y-3.5 min-w-0 ${
                showHistory ? 'hidden sm:block' : 'block'
              }`}
            >
              {/* Welcome & Quick Actions */}
              {messages.length === 0 && (
                <div className="space-y-3">
                  <div className="p-3.5 rounded-xl bg-gradient-to-br from-[#0B173D] to-[#11153A] border border-cyan-400/25 space-y-2">
                    <div className="flex items-center gap-2 text-xs font-bold text-cyan-300">
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                      <span>Upload Screenshots, Speak, or Ask Any Scam Question</span>
                    </div>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Send suspicious SMS, UPI payment requests, QR code screenshots, or ask in any language. I detect risk scores live and guide immediate protection steps.
                    </p>
                  </div>

                  {/* Quick Actions Grid */}
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-semibold text-slate-400">
                      Quick Threat Checks
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_SCAM_ACTIONS.map((qa) => {
                        const Icon = qa.icon;
                        return (
                          <button
                            key={qa.id}
                            type="button"
                            onClick={() => void handleSend(qa.prompt)}
                            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-[#0B1535] border text-xs font-semibold transition-all hover:-translate-y-0.5 cursor-pointer whitespace-nowrap ${qa.accent}`}
                          >
                            <Icon className="w-3.5 h-3.5 shrink-0" />
                            <span>{qa.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              )}

              {/* Compact Quick Actions row even during active chat */}
              {messages.length > 0 && (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {QUICK_SCAM_ACTIONS.map((qa) => {
                    const Icon = qa.icon;
                    return (
                      <button
                        key={qa.id}
                        type="button"
                        onClick={() => void handleSend(qa.prompt)}
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0B1535] border text-[11px] font-medium shrink-0 transition-colors cursor-pointer ${qa.accent}`}
                      >
                        <Icon className="w-3 h-3 shrink-0" />
                        <span>{qa.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* Message List */}
              {messages.map((msg, idx) => {
                const isLastAssistant =
                  msg.role === 'assistant' && idx === messages.length - 1;
                const isThisSpeaking = speakingMsgId === msg.id;

                if (msg.role === 'user') {
                  return (
                    <div key={msg.id} className="flex flex-col items-end gap-1.5">
                      <div className="max-w-[86%] px-3.5 py-2.5 rounded-2xl rounded-br-sm bg-gradient-to-r from-violet-600 to-cyan-600 text-white text-xs leading-relaxed shadow-md space-y-2">
                        {msg.imagePreview && (
                          <img
                            src={msg.imagePreview}
                            alt={msg.imageName || 'Uploaded scam screenshot'}
                            className="max-h-44 rounded-xl border border-white/25 object-contain bg-black/30"
                          />
                        )}
                        <p className="whitespace-pre-line">{msg.text}</p>
                      </div>
                    </div>
                  );
                }

                const vt = getVerdictTheme(msg.riskVerdict || 'INFO', msg.scamRiskScore || 0);
                const protectionList =
                  msg.instantProtectionSteps && msg.instantProtectionSteps.length > 0
                    ? msg.instantProtectionSteps
                    : msg.safetyTips || [];

                return (
                  <div key={msg.id} className="flex flex-col items-start gap-2">
                    <div className="w-full max-w-[96%] p-3.5 rounded-2xl rounded-bl-sm bg-[#0B1433] border border-cyan-400/20 space-y-3">
                      {/* Header Row + Voice Output Controls (Play / Pause / Stop) */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-white/10">
                        <div className="flex items-center gap-2 text-[11px] text-slate-300 min-w-0">
                          <span
                            className={`font-bold truncate ${
                              msg.isCybersecurityTopic === false
                                ? 'text-amber-300'
                                : 'text-cyan-300'
                            }`}
                          >
                            {msg.topicCategory || 'Cybersecurity'}
                          </span>
                          {msg.langName && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="text-slate-400">{msg.langName}</span>
                            </>
                          )}
                        </div>

                        {/* Play / Pause / Stop Audio Controls */}
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => handlePlayMessage(msg)}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/30 text-[11px] font-semibold text-cyan-200 cursor-pointer"
                            title={
                              isThisSpeaking && speechState === 'playing'
                                ? 'Pause speech'
                                : isThisSpeaking && speechState === 'paused'
                                  ? 'Resume speech'
                                  : 'Read response aloud'
                            }
                          >
                            {isThisSpeaking && speechState === 'playing' ? (
                              <>
                                <Pause className="w-3 h-3" />
                                <span>Pause</span>
                              </>
                            ) : isThisSpeaking && speechState === 'paused' ? (
                              <>
                                <Play className="w-3 h-3" />
                                <span>Resume</span>
                              </>
                            ) : (
                              <>
                                <Volume2 className="w-3 h-3" />
                                <span>Play</span>
                              </>
                            )}
                          </button>

                          {isThisSpeaking && speechState !== 'idle' && (
                            <button
                              type="button"
                              onClick={handleStopSpeech}
                              aria-label="Stop playback"
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/35 text-[11px] font-semibold text-rose-200 cursor-pointer"
                            >
                              <Square className="w-3 h-3 fill-current" />
                              <span>Stop</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => void handleCopyProtection(msg)}
                            aria-label="Copy advice"
                            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-white/10 cursor-pointer"
                            title="Copy response & steps"
                          >
                            {copiedId === msg.id ? (
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                            ) : (
                              <Copy className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </div>

                      {/* Scam Risk Gauge inside analysis message */}
                      {msg.isCybersecurityTopic !== false &&
                        (msg.scamRiskScore !== undefined && (msg.scamRiskScore > 0 || msg.riskVerdict === 'SAFE')) && (
                          <div className={`p-2.5 rounded-xl border ${vt.bgClass} ${vt.borderClass} space-y-2`}>
                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className={`inline-flex items-center gap-1.5 font-bold ${vt.textClass}`}>
                                {msg.riskVerdict === 'SAFE' ? (
                                  <ShieldCheck className="w-4 h-4" />
                                ) : (
                                  <ShieldAlert className="w-4 h-4" />
                                )}
                                {vt.label}
                              </span>
                              <span className={`font-mono font-bold tabular-nums ${vt.textClass}`}>
                                {msg.scamRiskScore}/100 Risk
                              </span>
                            </div>

                            <div className="w-full h-1.5 rounded-full bg-slate-900/80 overflow-hidden">
                              <div
                                className={`h-full transition-all duration-300 ${vt.barClass}`}
                                style={{ width: `${Math.max(0, Math.min(100, msg.scamRiskScore ?? 0))}%` }}
                              />
                            </div>

                            {msg.indicators && msg.indicators.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 pt-0.5">
                                {msg.indicators.map((ind, indIdx) => (
                                  <span
                                    key={indIdx}
                                    className={`inline-flex items-center gap-1 text-[11px] px-2 py-0.5 rounded-md border ${
                                      ind.status === 'suspicious'
                                        ? 'bg-rose-500/10 border-rose-400/30 text-rose-200'
                                        : 'bg-emerald-500/10 border-emerald-400/30 text-emerald-200'
                                    }`}
                                  >
                                    {ind.status === 'suspicious' ? (
                                      <AlertTriangle className="w-3 h-3 text-rose-400 shrink-0" />
                                    ) : (
                                      <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                                    )}
                                    <span>{ind.label}</span>
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        )}

                      {/* Main AI Reply */}
                      <p className="text-xs text-slate-100 leading-relaxed whitespace-pre-line">
                        {msg.text}
                      </p>

                      {/* Instant Protection Steps */}
                      {protectionList.length > 0 && (
                        <div className="pt-2 border-t border-white/10 space-y-1.5">
                          <div className="text-[11px] font-bold text-emerald-300 flex items-center gap-1.5">
                            <ShieldCheck className="w-3.5 h-3.5" />
                            <span>Instant Protection & Reporting Steps</span>
                          </div>
                          <ul className="space-y-1">
                            {protectionList.map((step, sIdx) => (
                              <li
                                key={sIdx}
                                className="flex items-start gap-1.5 text-[11px] text-emerald-100 leading-relaxed"
                              >
                                <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0 mt-0.5" />
                                <span>{step}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Smart Follow-up Suggestions */}
                      {isLastAssistant &&
                        msg.followUpSuggestions &&
                        msg.followUpSuggestions.length > 0 && (
                          <div className="pt-2 border-t border-white/10 space-y-1.5">
                            <div className="text-[11px] font-semibold text-cyan-300">
                              Smart Follow-Up Questions
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                              {msg.followUpSuggestions.map((fup, fIdx) => (
                                <button
                                  key={fIdx}
                                  type="button"
                                  onClick={() => void handleSend(fup)}
                                  className="text-left inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-500/10 hover:bg-cyan-500/20 border border-cyan-400/25 text-[11px] text-cyan-200 transition-colors cursor-pointer"
                                >
                                  <Sparkles className="w-3 h-3 shrink-0" />
                                  <span>{fup}</span>
                                </button>
                              ))}
                            </div>
                          </div>
                        )}
                    </div>
                  </div>
                );
              })}

              {isLoading && (
                <div className="inline-flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl bg-white/5 border border-cyan-400/25 text-xs text-cyan-200">
                  <div className="w-4 h-4 border-2 border-cyan-300/30 border-t-cyan-300 rounded-full animate-spin" />
                  <span>{retryNotice || 'Analyzing threat signals & formulating protection steps...'}</span>
                </div>
              )}

              {error && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs text-rose-200 flex items-center justify-between gap-2"
                >
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-300 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                  {lastFailedPayload && (
                    <button
                      type="button"
                      onClick={() =>
                        void handleSend(
                          lastFailedPayload.text,
                          lastFailedPayload.image
                        )
                      }
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-500/30 hover:bg-rose-500/45 text-white font-semibold shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Retry</span>
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Pending Image Upload OR Active Follow-Up Image Banner */}
          {(pendingImage || (activeFollowUpImage && messages.length > 0)) && (
            <div className="px-3.5 py-2 bg-[#091432] border-t border-cyan-400/20 flex items-center justify-between gap-2 shrink-0">
              {pendingImage ? (
                <>
                  <div className="flex items-center gap-2 min-w-0">
                    <img
                      src={pendingImage.previewUrl}
                      alt="Pending screenshot preview"
                      className="w-9 h-9 rounded-lg object-cover border border-cyan-400/40 shrink-0"
                    />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-cyan-200 truncate">
                        Ready to analyze: {pendingImage.fileName}
                      </div>
                      <div className="text-[10px] text-slate-400">
                        Add an optional question or press Send to inspect
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPendingImage(null)}
                    aria-label="Remove screenshot"
                    className="p-1 rounded-lg text-slate-400 hover:text-rose-300 hover:bg-white/10 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </>
              ) : (
                activeFollowUpImage && (
                  <>
                    <div className="flex items-center gap-2 min-w-0">
                      <img
                        src={activeFollowUpImage.previewUrl}
                        alt="Active screenshot context"
                        className="w-7 h-7 rounded-md object-cover border border-cyan-400/35 shrink-0"
                      />
                      <span className="text-[11px] text-cyan-200 truncate">
                        Follow-up context active: {activeFollowUpImage.fileName}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveFollowUpImage(null)}
                      className="text-[11px] text-slate-400 hover:text-white cursor-pointer whitespace-nowrap"
                    >
                      Clear image context
                    </button>
                  </>
                )
              )}
            </div>
          )}

          {/* Bottom Composer Bar (Image Upload + Voice Input + Text Input + Send Button) */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend();
            }}
            className="p-3 border-t border-white/10 bg-[#050816]/95 flex items-center gap-2 shrink-0"
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif"
              onChange={handleImageChange}
              className="hidden"
            />

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isLoading}
              title="Upload screenshot (SMS, QR, URL, UPI payment)"
              aria-label="Upload screenshot"
              className="p-2.5 rounded-xl bg-[#0D1636] hover:bg-cyan-500/20 border border-white/15 hover:border-cyan-400/40 text-cyan-300 transition-colors cursor-pointer shrink-0"
            >
              <ImagePlus className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={handleToggleVoiceInput}
              disabled={isLoading}
              title={isRecording ? 'Stop voice capture' : 'Speak question in any language'}
              aria-label={isRecording ? 'Stop voice capture' : 'Voice input'}
              className={`p-2.5 rounded-xl border transition-all cursor-pointer shrink-0 ${
                isRecording
                  ? 'bg-rose-600/90 border-rose-300 text-white shadow-[0_0_16px_rgba(244,63,94,0.6)]'
                  : 'bg-[#0D1636] hover:bg-violet-500/20 border-white/15 hover:border-violet-400/40 text-violet-300'
              }`}
            >
              {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onPaste={handlePaste}
              placeholder={
                isRecording
                  ? 'Listening... speak in any language'
                  : pendingImage
                    ? 'Ask about this screenshot or press Send...'
                    : 'Ask or paste suspicious text/URL in any language...'
              }
              disabled={isLoading}
              className="flex-1 min-w-0 px-3.5 py-2.5 rounded-xl bg-[#0D1430] border border-white/15 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
            />

            <button
              type="submit"
              disabled={!canSend}
              aria-label="Send message"
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-500 hover:brightness-110 text-white text-xs font-bold disabled:opacity-45 transition-all cursor-pointer shrink-0 shadow-[0_0_18px_rgba(34,211,238,0.28)]"
            >
              <Send className="w-4 h-4" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </form>
        </div>
      )}

      {/* Floating 3D Launcher Toggle Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="inline-flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-gradient-to-r from-[#171B4B] via-[#1C2864] to-[#0A3454] hover:brightness-115 text-white font-bold text-xs sm:text-sm shadow-[0_12px_36px_rgba(34,211,238,0.34)] border border-cyan-300/45 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
      >
        <CyberOrb3D size="sm" active={isOpen} />
        <span className="whitespace-nowrap">Cyber AI Assistant</span>
      </button>
    </div>
  );
};
