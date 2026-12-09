import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  Calculator,
  Check,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Globe,
  History,
  Image as ImageIcon,
  Languages,
  Lock,
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  Moon,
  Paperclip,
  Pause,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Square,
  Sun,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import {
  assistantSpeech,
  computeLiveDraftRisk,
  startAssistantVoiceInput,
  type VoiceCaptureHandle,
  type VoicePlayState,
} from './assistantVoice';
import {
  generateAssistantVisual,
  parseAssistantFile,
  streamAssistantChat,
  type AssistantAttachment,
  type AssistantRiskBanner,
  type WebSource,
} from '../../services/assistantApi';
import { Assistant3DBackground } from './Assistant3DBackground';
import { MarkdownRenderer } from './MarkdownRenderer';
import { ImageAdjustModal } from './ImageAdjustModal';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: number;
  attachments?: Array<{
    name: string;
    category: 'image' | 'pdf' | 'document';
    summaryLabel: string;
    previewUrl?: string;
    base64?: string;
    mimeType: string;
    textContent?: string;
  }>;
  sources?: WebSource[];
  followUps?: string[];
  riskBanner?: AssistantRiskBanner | null;
  usedWebSearch?: boolean;
  langCode?: string;
  feedback?: 'up' | 'down' | null;
  svgMarkup?: string;
  visualTitle?: string;
  isStreaming?: boolean;
  statusNote?: string;
}

interface ChatSession {
  id: string;
  title: string;
  updatedAt: number;
  messages: ChatMessage[];
}

const HISTORY_STORAGE_KEY = 'cybershield_chatgpt_sessions_v2';
const THEME_STORAGE_KEY = 'cybershield_assistant_theme_v1';
const MAX_SAVED_SESSIONS = 25;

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

const QUICK_STARTERS = [
  {
    id: 'code',
    label: 'Coding & Debugging',
    icon: Code2,
    action: 'prompt' as const,
    prompt: 'Write a clean Python function to validate strong passwords and explain its time complexity.',
  },
  {
    id: 'math',
    label: 'Math & Logic',
    icon: Calculator,
    action: 'prompt' as const,
    prompt: 'Solve step-by-step: If a compound interest account earns 8% annually compounded quarterly on ₹50,000, what is the balance after 3 years?',
  },
  {
    id: 'web',
    label: 'Live Web Search',
    icon: Globe,
    action: 'web' as const,
    prompt: 'What are the most important global cybersecurity and AI developments happening right now?',
  },
  {
    id: 'doc',
    label: 'Analyze PDF / DOCX / PPT',
    icon: FileText,
    action: 'upload' as const,
    prompt: '',
  },
  {
    id: 'visual',
    label: 'Create Visual / Diagram',
    icon: ImageIcon,
    action: 'visual' as const,
    prompt: 'Create a futuristic dark-navy cybersecurity shield flowchart showing SMS, Email, and Link protection.',
  },
  {
    id: 'scam',
    label: 'Check Scam / Phishing',
    icon: ShieldAlert,
    action: 'prompt' as const,
    prompt: 'How do I spot fake UPI collect requests, spoofed bank SMS links, and deepfake calls?',
  },
];

function loadSavedSessions(): ChatSession[] {
  try {
    const raw = localStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((s): s is ChatSession => Boolean(s) && typeof s.id === 'string' && Array.isArray(s.messages))
      .map((s) => ({
        ...s,
        messages: s.messages.map((m) => ({ ...m, isStreaming: false, statusNote: undefined })),
      }));
  } catch {
    return [];
  }
}

function persistSessions(sessions: ChatSession[]) {
  try {
    const slim = sessions.slice(0, MAX_SAVED_SESSIONS).map((s, sIdx) => ({
      ...s,
      messages: s.messages.map((m) => ({
        ...m,
        isStreaming: false,
        statusNote: undefined,
        attachments: m.attachments?.map((a) =>
          sIdx > 4
            ? { name: a.name, category: a.category, summaryLabel: a.summaryLabel, mimeType: a.mimeType }
            : { ...a, base64: undefined, textContent: a.textContent?.slice(0, 1800) }
        ),
      })),
    }));
    localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(slim));
  } catch {
    // Ignore localStorage quota overflow
  }
}

const CyberOrb3D: React.FC<{ size?: 'sm' | 'md'; active?: boolean }> = ({
  size = 'md',
  active = false,
}) => {
  const dim = size === 'sm' ? 'w-6 h-6' : 'w-9 h-9';
  const iconDim = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4.5 h-4.5';
  return (
    <span
      className={`relative ${dim} inline-flex items-center justify-center shrink-0`}
      style={{ perspective: '420px' }}
      aria-hidden="true"
    >
      <span
        className="absolute inset-0 rounded-full border border-cyan-300/65 shadow-[0_0_16px_rgba(34,211,238,0.45)] animate-[spin_7s_linear_infinite] motion-reduce:animate-none"
        style={{ transform: 'rotateX(62deg) rotateY(18deg)' }}
      />
      <span
        className="absolute inset-0.5 rounded-full border border-blue-400/55 animate-[spin_5s_linear_infinite_reverse] motion-reduce:animate-none"
        style={{ transform: 'rotateX(-54deg) rotateY(28deg)' }}
      />
      <span
        className={`relative ${size === 'sm' ? 'w-5 h-5' : 'w-7 h-7'} rounded-full bg-gradient-to-br from-cyan-400 via-blue-500 to-indigo-600 flex items-center justify-center text-slate-950 shadow-[0_0_18px_rgba(56,189,248,0.6)] ${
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
  const [sizeMode, setSizeMode] = useState<'compact' | 'wide' | 'full'>('compact');
  const [isLightTheme, setIsLightTheme] = useState<boolean>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === 'light';
    } catch {
      return false;
    }
  });
  const [showHistory, setShowHistory] = useState(false);
  const [historySearch, setHistorySearch] = useState('');

  const [selectedLang, setSelectedLang] = useState<string>('auto');
  const [responseLength, setResponseLength] = useState<'balanced' | 'concise' | 'detailed'>('balanced');
  const [useWebSearch, setUseWebSearch] = useState<boolean>(false);
  const [visualStudioMode, setVisualStudioMode] = useState<boolean>(false);

  const [input, setInput] = useState('');
  const [pendingAttachments, setPendingAttachments] = useState<AssistantAttachment[]>([]);
  const [isParsingFile, setIsParsingFile] = useState(false);
  const [isDraggingFile, setIsDraggingFile] = useState(false);
  const [editingImageAttachment, setEditingImageAttachment] = useState<AssistantAttachment | null>(null);

  const [sessions, setSessions] = useState<ChatSession[]>(loadSavedSessions);
  const [currentSessionId, setCurrentSessionId] = useState<string>(() => `chat-${Date.now()}`);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const [isGenerating, setIsGenerating] = useState(false);
  const [retryNotice, setRetryNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abortCtrlRef = useRef<AbortController | null>(null);

  // Edit user message state
  const [editingMsgId, setEditingMsgId] = useState<string | null>(null);
  const [editingDraftText, setEditingDraftText] = useState('');

  // Voice input & output states
  const [isRecording, setIsRecording] = useState(false);
  const voiceCaptureRef = useRef<VoiceCaptureHandle | null>(null);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [speechState, setSpeechState] = useState<VoicePlayState>('idle');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    const handleOpenEvent = () => setIsOpen(true);
    window.addEventListener('cybershield:open-assistant', handleOpenEvent);
    return () => window.removeEventListener('cybershield:open-assistant', handleOpenEvent);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, isLightTheme ? 'light' : 'dark');
    } catch {
      // Ignore storage error
    }
  }, [isLightTheme]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isGenerating, isOpen]);

  useEffect(() => {
    return () => {
      abortCtrlRef.current?.abort();
      assistantSpeech.stop();
      voiceCaptureRef.current?.stop();
    };
  }, []);

  // Persist sessions whenever messages settle
  useEffect(() => {
    if (messages.length === 0) return;
    const firstUser = messages.find((m) => m.role === 'user');
    const titleRaw =
      firstUser?.text?.trim() ||
      firstUser?.attachments?.[0]?.name ||
      'CyberShield Chat';
    const title = titleRaw.length > 46 ? `${titleRaw.slice(0, 46)}...` : titleRaw;

    setSessions((prev) => {
      const entry: ChatSession = {
        id: currentSessionId,
        title,
        updatedAt: Date.now(),
        messages,
      };
      const next = [entry, ...prev.filter((s) => s.id !== currentSessionId)].slice(0, MAX_SAVED_SESSIONS);
      persistSessions(next);
      return next;
    });
  }, [messages, currentSessionId]);

  const filteredSessions = useMemo(() => {
    const q = historySearch.trim().toLowerCase();
    if (!q) return sessions;
    return sessions.filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.messages.some((m) => m.text.toLowerCase().includes(q))
    );
  }, [sessions, historySearch]);

  const liveDraftSignal = useMemo(() => computeLiveDraftRisk(input), [input]);

  const handleStopGenerating = () => {
    abortCtrlRef.current?.abort();
    abortCtrlRef.current = null;
    setIsGenerating(false);
    setRetryNotice(null);
    setMessages((prev) =>
      prev.map((m) =>
        m.isStreaming
          ? {
              ...m,
              isStreaming: false,
              statusNote: undefined,
              text: m.text || '_Generation stopped._',
            }
          : m
      )
    );
  };

  const handleStopSpeech = () => {
    assistantSpeech.stop();
    setSpeakingMsgId(null);
    setSpeechState('idle');
  };

  const handleAttachFiles = async (files: FileList | File[]) => {
    const fileArray = Array.from(files).slice(0, 4);
    if (fileArray.length === 0) return;
    setError(null);
    setIsParsingFile(true);
    try {
      const parsedList: AssistantAttachment[] = [];
      for (const f of fileArray) {
        const parsed = await parseAssistantFile(f);
        parsedList.push(parsed);
      }
      setPendingAttachments((prev) => [...prev, ...parsedList].slice(0, 5));
    } catch (err: any) {
      setError(err?.message || 'Unable to process selected file.');
    } finally {
      setIsParsingFile(false);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLTextAreaElement>) => {
    const items = e.clipboardData?.items;
    if (!items) return;
    const files: File[] = [];
    for (let i = 0; i < items.length; i++) {
      const f = items[i].getAsFile();
      if (f) files.push(f);
    }
    if (files.length > 0) {
      e.preventDefault();
      void handleAttachFiles(files);
    }
  };

  const executeAssistantTurn = async (params: {
    promptText: string;
    attachments: AssistantAttachment[];
    baseMessages: ChatMessage[];
    forceVisual?: boolean;
    baseSvg?: string;
  }) => {
    // Interrupt ongoing voice output immediately when user sends a prompt
    handleStopSpeech();
    abortCtrlRef.current?.abort();

    const ctrl = new AbortController();
    abortCtrlRef.current = ctrl;
    setError(null);
    setRetryNotice(null);
    setIsGenerating(true);

    const isVisualRequest = Boolean(params.forceVisual || visualStudioMode);
    const assistantMsgId = `a-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text:
        params.promptText ||
        (params.attachments.length > 0
          ? `Analyze attached file(s): ${params.attachments.map((a) => a.name).join(', ')}`
          : ''),
      timestamp: Date.now(),
      attachments: params.attachments.map((a) => ({
        name: a.name,
        category: a.category,
        summaryLabel: a.summaryLabel,
        previewUrl: a.previewUrl,
        base64: a.base64,
        mimeType: a.mimeType,
        textContent: a.textContent,
      })),
    };

    const placeholderAssistant: ChatMessage = {
      id: assistantMsgId,
      role: 'assistant',
      text: '',
      timestamp: Date.now() + 1,
      isStreaming: true,
      statusNote: isVisualRequest ? 'Designing vector visual...' : 'Thinking...',
    };

    const nextMessages = [...params.baseMessages, userMsg, placeholderAssistant];
    setMessages(nextMessages);

    try {
      if (isVisualRequest) {
        const latestSvg =
          params.baseSvg ||
          [...params.baseMessages].reverse().find((m) => Boolean(m.svgMarkup))?.svgMarkup;
        const vis = await generateAssistantVisual(
          { prompt: params.promptText, currentSvg: latestSvg },
          ctrl.signal
        );
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId
              ? {
                  ...m,
                  isStreaming: false,
                  statusNote: undefined,
                  visualTitle: vis.title,
                  svgMarkup: vis.svg,
                  text: vis.description || `Created vector visual: **${vis.title}**`,
                  followUps: [
                    'Change color palette to neon purple',
                    'Add clear text labels to the diagram',
                    'Make the layout cleaner and minimal',
                  ],
                }
              : m
          )
        );
        return;
      }

      const historyPayload = params.baseMessages
        .filter((m) => !m.isStreaming && m.text.trim())
        .map((m) => ({ role: m.role, text: m.text }));

      // Carry forward latest image attachment on image follow-ups when no new files attached
      const effectiveAttachments =
        params.attachments.length > 0
          ? params.attachments
          : (() => {
              const lastWithAtt = [...params.baseMessages]
                .reverse()
                .find((m) => m.role === 'user' && m.attachments?.some((a) => a.base64 || a.textContent));
              if (!lastWithAtt?.attachments) return [];
              return lastWithAtt.attachments.map((a, idx) => ({
                id: `ctx-${idx}`,
                name: a.name,
                mimeType: a.mimeType,
                category: a.category,
                sizeBytes: 0,
                summaryLabel: a.summaryLabel,
                base64: a.base64,
                previewUrl: a.previewUrl,
                textContent: a.textContent,
              }));
            })();

      await streamAssistantChat(
        {
          message: params.promptText,
          history: historyPayload,
          language: selectedLang === 'auto' ? 'auto' : selectedLang || language || 'auto',
          useWebSearch,
          responseLength,
          attachments: effectiveAttachments,
        },
        {
          onStatus: (status) => {
            setMessages((prev) =>
              prev.map((m) => (m.id === assistantMsgId ? { ...m, statusNote: status } : m))
            );
          },
          onDelta: (chunk) => {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId
                  ? { ...m, statusNote: undefined, text: `${m.text}${chunk}` }
                  : m
              )
            );
          },
          onSources: (sources) => {
            setMessages((prev) =>
              prev.map((m) => (m.id === assistantMsgId ? { ...m, sources } : m))
            );
          },
          onRetryAttempt: (attempt, max) => {
            setRetryNotice(`Server busy — retrying automatically (${attempt}/${max})...`);
          },
          onDone: (meta) => {
            setMessages((prev) =>
              prev.map((m) =>
                m.id === assistantMsgId
                  ? {
                      ...m,
                      isStreaming: false,
                      statusNote: undefined,
                      langCode: meta.detectedLanguage?.code,
                      riskBanner: meta.riskBanner,
                      followUps: meta.followUps,
                      usedWebSearch: meta.usedWebSearch,
                    }
                  : m
              )
            );
          },
        },
        ctrl.signal
      );
    } catch (err: any) {
      if (err?.name === 'AbortError') return;
      setError(err?.message || 'Unable to reach CyberShield AI Assistant.');
      setMessages((prev) =>
        prev.filter((m) => !(m.id === assistantMsgId && !m.text.trim()))
      );
    } finally {
      setIsGenerating(false);
      setRetryNotice(null);
      abortCtrlRef.current = null;
    }
  };

  const handleSend = async (overrideText?: string, forceWeb?: boolean, forceVisual?: boolean) => {
    const promptText = (overrideText ?? input).trim();
    const attachmentsNow = overrideText === undefined ? pendingAttachments : [];
    if ((!promptText && attachmentsNow.length === 0) || isGenerating) return;

    if (forceWeb !== undefined) setUseWebSearch(forceWeb);
    if (overrideText === undefined) {
      setInput('');
      setPendingAttachments([]);
    }

    await executeAssistantTurn({
      promptText,
      attachments: attachmentsNow,
      baseMessages: messages,
      forceVisual,
    });
  };

  const handleRegenerate = async (assistantIndex: number) => {
    if (isGenerating) return;
    let userIdx = assistantIndex - 1;
    while (userIdx >= 0 && messages[userIdx].role !== 'user') {
      userIdx--;
    }
    if (userIdx < 0) return;
    const targetUserMsg = messages[userIdx];
    const priorHistory = messages.slice(0, userIdx);
    const restoredAtts: AssistantAttachment[] = (targetUserMsg.attachments || []).map((a, idx) => ({
      id: `regen-${idx}`,
      name: a.name,
      mimeType: a.mimeType,
      category: a.category,
      sizeBytes: 0,
      summaryLabel: a.summaryLabel,
      base64: a.base64,
      previewUrl: a.previewUrl,
      textContent: a.textContent,
    }));

    await executeAssistantTurn({
      promptText: targetUserMsg.text,
      attachments: restoredAtts,
      baseMessages: priorHistory,
      forceVisual: Boolean(messages[assistantIndex]?.svgMarkup),
    });
  };

  const handleSaveEditedUserMessage = async (msgIndex: number) => {
    const trimmed = editingDraftText.trim();
    if (!trimmed || isGenerating) return;
    const target = messages[msgIndex];
    const prior = messages.slice(0, msgIndex);
    const restoredAtts: AssistantAttachment[] = (target.attachments || []).map((a, idx) => ({
      id: `edit-${idx}`,
      name: a.name,
      mimeType: a.mimeType,
      category: a.category,
      sizeBytes: 0,
      summaryLabel: a.summaryLabel,
      base64: a.base64,
      previewUrl: a.previewUrl,
      textContent: a.textContent,
    }));

    setEditingMsgId(null);
    setEditingDraftText('');
    await executeAssistantTurn({
      promptText: trimmed,
      attachments: restoredAtts,
      baseMessages: prior,
    });
  };

  const handleToggleVoiceInput = () => {
    if (isRecording) {
      voiceCaptureRef.current?.stop();
      voiceCaptureRef.current = null;
      setIsRecording(false);
      return;
    }

    // Interrupt active AI TTS output immediately when starting microphone capture
    handleStopSpeech();
    setError(null);
    setIsRecording(true);
    const captureLang = selectedLang === 'auto' ? language || 'auto' : selectedLang;
    voiceCaptureRef.current = startAssistantVoiceInput({
      languageCode: captureLang,
      onInterim: (interim) => setInput(interim),
      onFinal: (finalText) =>
        setInput((prev) => (prev.trim() && prev !== finalText ? `${prev.trim()} ${finalText}` : finalText)),
      onError: (msg) => setError(msg),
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

    const plainSpeechText = msg.text
      .replace(/```[\s\S]*?```/g, ' Code block omitted. ')
      .replace(/[*_`>#]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    setSpeakingMsgId(msg.id);
    void assistantSpeech.play(
      plainSpeechText,
      msg.langCode || (selectedLang === 'auto' ? language : selectedLang),
      {
        onStateChange: (next) => {
          setSpeechState(next);
          if (next === 'idle') setSpeakingMsgId(null);
        },
        onError: (errText) => setError(errText),
      }
    );
  };

  const handleCopyText = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((cur) => (cur === id ? null : cur)), 1800);
    } catch {
      // Ignore clipboard restrictions
    }
  };

  const handleFeedback = (msgId: string, vote: 'up' | 'down') => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === msgId ? { ...m, feedback: m.feedback === vote ? null : vote } : m
      )
    );
  };

  const handleDownloadSvg = (svg: string, title = 'cybershield-visual') => {
    const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.svg`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDownloadSvgAsPng = (svg: string, title = 'cybershield-visual') => {
    const img = new Image();
    const svgUrl = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = 1200;
      canvas.height = 750;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.fillStyle = '#040A1E';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const a = document.createElement('a');
      a.href = canvas.toDataURL('image/png');
      a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
      a.click();
    };
    img.src = svgUrl;
  };

  const handleNewChat = () => {
    abortCtrlRef.current?.abort();
    handleStopSpeech();
    setIsGenerating(false);
    setMessages([]);
    setPendingAttachments([]);
    setError(null);
    setRetryNotice(null);
    setEditingMsgId(null);
    setCurrentSessionId(`chat-${Date.now()}`);
  };

  const handleLoadSession = (s: ChatSession) => {
    abortCtrlRef.current?.abort();
    handleStopSpeech();
    setIsGenerating(false);
    setCurrentSessionId(s.id);
    setMessages(s.messages);
    setPendingAttachments([]);
    setError(null);
    setShowHistory(false);
  };

  const handleDeleteSession = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setSessions((prev) => {
      const next = prev.filter((s) => s.id !== id);
      persistSessions(next);
      return next;
    });
    if (id === currentSessionId) handleNewChat();
  };

  const cycleSizeMode = () => {
    setSizeMode((prev) => (prev === 'compact' ? 'wide' : prev === 'wide' ? 'full' : 'compact'));
  };

  const dialogDimensions =
    sizeMode === 'full'
      ? 'w-[calc(100vw-2rem)] h-[90vh] max-h-[900px]'
      : sizeMode === 'wide'
        ? 'w-[calc(100vw-2rem)] sm:w-[820px] h-[85vh] max-h-[780px]'
        : 'w-[calc(100vw-2rem)] sm:w-[465px] h-[82vh] max-h-[700px]';

  const canSend =
    (Boolean(input.trim()) || pendingAttachments.length > 0) && !isGenerating && !isParsingFile;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end">
      {editingImageAttachment && (
        <ImageAdjustModal
          attachment={editingImageAttachment}
          isLight={isLightTheme}
          onApply={(updated) => {
            setPendingAttachments((prev) =>
              prev.map((a) => (a.id === updated.id ? updated : a))
            );
          }}
          onClose={() => setEditingImageAttachment(null)}
        />
      )}

      {isOpen && (
        <div
          role="dialog"
          aria-label="CyberShield AI Assistant"
          onDragOver={(e) => {
            e.preventDefault();
            setIsDraggingFile(true);
          }}
          onDragLeave={() => setIsDraggingFile(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDraggingFile(false);
            if (e.dataTransfer?.files?.length) {
              void handleAttachFiles(e.dataTransfer.files);
            }
          }}
          className={`mb-3 flex flex-col rounded-2xl border shadow-[0_24px_80px_rgba(2,6,23,0.85)] overflow-hidden transition-all duration-200 animate-fadeIn ${dialogDimensions} ${
            isLightTheme
              ? 'bg-white border-slate-300 text-slate-900'
              : 'bg-[#040A1E]/98 border-cyan-400/35 text-slate-100'
          }`}
        >
          {/* Top Header */}
          <div
            className={`px-4 py-3 border-b flex items-center justify-between gap-2 shrink-0 ${
              isLightTheme
                ? 'bg-gradient-to-r from-slate-50 via-blue-50 to-indigo-50 border-slate-200'
                : 'bg-gradient-to-r from-[#0B163B] via-[#121647] to-[#08223C] border-cyan-400/25'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <CyberOrb3D size="md" active={isGenerating || isRecording} />
              <div className="min-w-0">
                <h2
                  className={`text-sm font-extrabold tracking-tight truncate ${
                    isLightTheme ? 'text-slate-900' : 'text-white'
                  }`}
                >
                  CyberShield AI
                </h2>
                <div
                  className={`flex items-center gap-1.5 text-[11px] truncate ${
                    isLightTheme ? 'text-blue-700' : 'text-cyan-300/90'
                  }`}
                >
                  <Lock className="w-3 h-3 shrink-0" />
                  <span className="truncate">Smart Chat, Docs, Vision & Search</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setShowHistory((v) => !v)}
                title="Conversations & Search"
                aria-label="Toggle chat history"
                className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                  showHistory
                    ? isLightTheme
                      ? 'bg-blue-100 text-blue-900 border border-blue-300'
                      : 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/40'
                    : isLightTheme
                      ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
                      : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <History className="w-4 h-4" />
                <span className="hidden sm:inline whitespace-nowrap">Chats ({sessions.length})</span>
              </button>

              <button
                type="button"
                onClick={handleNewChat}
                title="New Chat"
                aria-label="New chat"
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  isLightTheme
                    ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <Plus className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsLightTheme((t) => !t)}
                title={isLightTheme ? 'Switch to 3D Dark Mode' : 'Switch to Light Mode'}
                aria-label={isLightTheme ? 'Switch to dark mode' : 'Switch to light mode'}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  isLightTheme
                    ? 'text-slate-700 hover:bg-slate-200/70'
                    : 'text-cyan-300 hover:bg-white/10'
                }`}
              >
                {isLightTheme ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={cycleSizeMode}
                title="Resize workspace"
                aria-label="Resize assistant window"
                className={`hidden sm:inline-flex p-1.5 rounded-lg transition-colors cursor-pointer ${
                  isLightTheme
                    ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                {sizeMode === 'full' ? (
                  <Minimize2 className="w-4 h-4" />
                ) : (
                  <Maximize2 className="w-4 h-4" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close assistant"
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  isLightTheme
                    ? 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/70'
                    : 'text-slate-300 hover:text-white hover:bg-white/10'
                }`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Language, Length & Live Scam Check Bar */}
          <div
            className={`px-3.5 py-2 border-b flex flex-wrap items-center justify-between gap-2 shrink-0 ${
              isLightTheme
                ? 'bg-slate-50 border-slate-200 text-slate-700'
                : 'bg-[#070E27] border-white/10 text-slate-200'
            }`}
          >
            <div className="flex items-center gap-2 flex-wrap">
              <div className="flex items-center gap-1">
                <Languages className="w-3.5 h-3.5 text-cyan-500 shrink-0" />
                <select
                  aria-label="Assistant language"
                  value={selectedLang}
                  onChange={(e) => setSelectedLang(e.target.value)}
                  className={`rounded-lg px-2 py-1 text-[11px] font-medium border focus:outline-none cursor-pointer ${
                    isLightTheme
                      ? 'bg-white border-slate-300 text-slate-800 focus:border-blue-500'
                      : 'bg-[#0B173B] border-cyan-400/25 text-slate-100 focus:border-cyan-400'
                  }`}
                >
                  {LANGUAGE_CHOICES.map((lc) => (
                    <option key={lc.code} value={lc.code}>
                      {lc.label}
                    </option>
                  ))}
                </select>
              </div>

              <select
                aria-label="Response depth"
                value={responseLength}
                onChange={(e) => setResponseLength(e.target.value as any)}
                className={`rounded-lg px-2 py-1 text-[11px] font-medium border focus:outline-none cursor-pointer ${
                  isLightTheme
                    ? 'bg-white border-slate-300 text-slate-800'
                    : 'bg-[#0B173B] border-cyan-400/25 text-slate-100'
                }`}
              >
                <option value="balanced">Balanced Depth</option>
                <option value="concise">Short & Fast</option>
                <option value="detailed">Detailed Explanation</option>
              </select>
            </div>

            {liveDraftSignal ? (
              <div className="flex items-center gap-2 text-[11px] font-mono tabular-nums font-bold">
                <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                <span className={liveDraftSignal.score >= 60 ? 'text-rose-400' : 'text-amber-400'}>
                  Draft Risk {liveDraftSignal.score}/100
                </span>
              </div>
            ) : (
              <span className={`text-[11px] ${isLightTheme ? 'text-slate-500' : 'text-slate-400'}`}>
                {useWebSearch ? 'Web Search Enabled' : visualStudioMode ? 'Visual Studio Active' : 'Ready'}
              </span>
            )}
          </div>

          {/* Workspace Body (3D Futuristic Dark Backdrop OR Crisp Light Surface + History + Chat) */}
          <div
            className={`relative flex-1 flex min-h-0 overflow-hidden ${
              isLightTheme ? 'bg-[#F8FAFC]' : 'bg-[#040A1E]'
            }`}
          >
            {!isLightTheme && (
              <Assistant3DBackground
                active={isGenerating || isRecording}
                hasMessages={messages.length > 0}
                isExpanded={sizeMode !== 'compact'}
              />
            )}

            {/* Drag-and-drop overlay */}
            {isDraggingFile && (
              <div className="absolute inset-0 z-30 bg-cyan-950/85 border-2 border-dashed border-cyan-400 flex flex-col items-center justify-center gap-2 text-cyan-200 pointer-events-none">
                <Paperclip className="w-8 h-8" />
                <p className="text-sm font-bold">Drop PDF, DOCX, PPTX, TXT, or Images here</p>
              </div>
            )}

            {/* Saved Conversation History & Search Sidebar */}
            {showHistory && (
              <aside
                className={`relative z-10 w-full sm:w-64 shrink-0 border-r flex flex-col min-h-0 ${
                  isLightTheme
                    ? 'bg-white border-slate-200'
                    : 'bg-[#050C24]/95 border-cyan-400/20'
                }`}
              >
                <div
                  className={`p-2.5 border-b space-y-2 ${
                    isLightTheme ? 'border-slate-200' : 'border-white/10'
                  }`}
                >
                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-bold">Chat History</span>
                    <button
                      type="button"
                      onClick={handleNewChat}
                      className="text-[11px] font-semibold text-cyan-500 hover:text-cyan-400 cursor-pointer"
                    >
                      + New Chat
                    </button>
                  </div>
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={historySearch}
                      onChange={(e) => setHistorySearch(e.target.value)}
                      placeholder="Search conversations..."
                      className={`w-full pl-8 pr-2.5 py-1.5 rounded-lg border text-xs focus:outline-none ${
                        isLightTheme
                          ? 'bg-slate-50 border-slate-200 text-slate-800 focus:border-blue-500'
                          : 'bg-[#0B173D] border-cyan-400/20 text-slate-100 focus:border-cyan-400'
                      }`}
                    />
                  </div>
                </div>

                <div className="flex-1 overflow-y-auto p-2 space-y-1.5">
                  {filteredSessions.length === 0 ? (
                    <div className="p-4 text-center text-xs text-slate-400">
                      {sessions.length === 0
                        ? 'Your conversations are saved here automatically.'
                        : 'No chats matched your search.'}
                    </div>
                  ) : (
                    filteredSessions.map((s) => {
                      const active = s.id === currentSessionId;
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
                              ? isLightTheme
                                ? 'bg-blue-50 border-blue-300 text-blue-950'
                                : 'bg-cyan-500/15 border-cyan-400/40 text-white'
                              : isLightTheme
                                ? 'bg-transparent border-transparent hover:bg-slate-100 text-slate-700'
                                : 'bg-white/5 border-transparent hover:border-white/15 text-slate-200'
                          }`}
                        >
                          <div className="min-w-0 flex-1 space-y-0.5">
                            <div className="text-xs font-semibold truncate">{s.title}</div>
                            <div className="text-[10px] text-slate-400 font-mono tabular-nums">
                              {s.messages.length} msgs · {new Date(s.updatedAt).toLocaleDateString()}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={(e) => handleDeleteSession(s.id, e)}
                            aria-label="Delete conversation"
                            className="p-1 rounded-md text-slate-400 hover:text-rose-500 cursor-pointer"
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

            {/* Main Conversation Feed */}
            <div
              ref={scrollRef}
              className={`relative z-10 flex-1 overflow-y-auto p-3.5 sm:p-5 space-y-4 min-w-0 ${
                showHistory ? 'hidden sm:block' : 'block'
              }`}
            >
              {/* Welcome State */}
              {messages.length === 0 && (
                <div className="max-w-2xl mx-auto space-y-4 pt-2">
                  <div
                    className={`p-4 rounded-2xl border space-y-2 ${
                      isLightTheme
                        ? 'bg-white border-slate-200 shadow-sm'
                        : 'bg-[#071333]/90 border-cyan-400/30 shadow-[0_12px_32px_rgba(2,6,23,0.7)]'
                    }`}
                  >
                    <div className="flex items-center gap-2 text-sm font-bold text-cyan-500">
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                      <span>Ask Anything, Upload Files, Search the Web, or Create Visuals</span>
                    </div>
                    <p
                      className={`text-xs sm:text-[13px] leading-relaxed ${
                        isLightTheme ? 'text-slate-600' : 'text-slate-300'
                      }`}
                    >
                      Get fast streaming answers for coding, math, screenshots, PDF/DOCX/PPT/TXT documents, live web topics, voice conversations, and cybersecurity checks.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {QUICK_STARTERS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => {
                            if (item.action === 'upload') {
                              fileInputRef.current?.click();
                            } else if (item.action === 'web') {
                              void handleSend(item.prompt, true, false);
                            } else if (item.action === 'visual') {
                              setVisualStudioMode(true);
                              void handleSend(item.prompt, false, true);
                            } else {
                              void handleSend(item.prompt, false, false);
                            }
                          }}
                          className={`p-3 rounded-xl border text-left flex items-center gap-2.5 text-xs font-semibold transition-all hover:-translate-y-0.5 cursor-pointer ${
                            isLightTheme
                              ? 'bg-white border-slate-200 hover:border-blue-400 text-slate-800 shadow-sm'
                              : 'bg-[#081434]/92 border-cyan-400/25 hover:border-cyan-300/60 text-slate-100 shadow-sm'
                          }`}
                        >
                          <Icon className="w-4 h-4 text-cyan-400 shrink-0" />
                          <span>{item.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Message Feed */}
              {messages.map((msg, idx) => {
                if (msg.role === 'user') {
                  const isEditingThis = editingMsgId === msg.id;
                  return (
                    <div key={msg.id} className="flex flex-col items-end gap-1.5 group">
                      <div className="max-w-[88%] space-y-2">
                        {msg.attachments && msg.attachments.length > 0 && (
                          <div className="flex flex-wrap justify-end gap-1.5">
                            {msg.attachments.map((att, aIdx) => (
                              <div
                                key={aIdx}
                                className="rounded-xl overflow-hidden border border-cyan-400/35 bg-[#091538] text-white text-[11px] flex items-center gap-2 px-2.5 py-1.5"
                              >
                                {att.previewUrl ? (
                                  <img
                                    src={att.previewUrl}
                                    alt={att.name}
                                    className="w-10 h-10 rounded-md object-cover"
                                  />
                                ) : (
                                  <FileText className="w-4 h-4 text-cyan-300 shrink-0" />
                                )}
                                <div className="min-w-0">
                                  <div className="font-semibold truncate max-w-[160px]">{att.name}</div>
                                  <div className="text-[10px] text-cyan-200/80">{att.summaryLabel}</div>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        {isEditingThis ? (
                          <div
                            className={`p-3 rounded-2xl border space-y-2 min-w-[260px] ${
                              isLightTheme
                                ? 'bg-white border-blue-400 text-slate-900'
                                : 'bg-[#0B173D] border-cyan-400 text-white'
                            }`}
                          >
                            <textarea
                              value={editingDraftText}
                              onChange={(e) => setEditingDraftText(e.target.value)}
                              rows={3}
                              className="w-full bg-transparent text-xs focus:outline-none resize-y"
                            />
                            <div className="flex justify-end gap-2">
                              <button
                                type="button"
                                onClick={() => setEditingMsgId(null)}
                                className="px-2.5 py-1 rounded-lg text-xs text-slate-400 hover:text-slate-200 cursor-pointer"
                              >
                                Cancel
                              </button>
                              <button
                                type="button"
                                onClick={() => void handleSaveEditedUserMessage(idx)}
                                className="px-3 py-1 rounded-lg bg-cyan-500 text-slate-950 font-bold text-xs cursor-pointer"
                              >
                                Save & Resend
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="px-4 py-2.5 rounded-2xl rounded-br-sm bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 text-white text-xs sm:text-[13px] leading-relaxed shadow-md">
                            <p className="whitespace-pre-line">{msg.text}</p>
                          </div>
                        )}

                        {!isEditingThis && !isGenerating && (
                          <div className="flex justify-end gap-1 opacity-75 group-hover:opacity-100 transition-opacity">
                            <button
                              type="button"
                              onClick={() => void handleCopyText(msg.id, msg.text)}
                              title="Copy message"
                              className="p-1 rounded-md text-slate-400 hover:text-cyan-400 cursor-pointer"
                            >
                              {copiedId === msg.id ? (
                                <Check className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Copy className="w-3.5 h-3.5" />
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingMsgId(msg.id);
                                setEditingDraftText(msg.text);
                              }}
                              title="Edit & resend"
                              className="p-1 rounded-md text-slate-400 hover:text-cyan-400 cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                }

                // Assistant Message
                const isLastAssistant = idx === messages.length - 1;
                const isThisSpeaking = speakingMsgId === msg.id;

                return (
                  <div key={msg.id} className="flex flex-col items-start gap-2">
                    <div
                      className={`w-full max-w-[96%] p-4 rounded-2xl rounded-bl-sm border space-y-3 ${
                        isLightTheme
                          ? 'bg-white border-slate-200 shadow-sm text-slate-800'
                          : 'bg-[#081332]/94 border-cyan-400/25 shadow-[0_12px_32px_rgba(2,6,23,0.7)] text-slate-100'
                      }`}
                    >
                      {/* Optional Scam Risk Banner when cybersecurity threat detected */}
                      {msg.riskBanner?.showBanner && (
                        <div className="p-2.5 rounded-xl bg-amber-500/12 border border-amber-400/40 flex items-center justify-between gap-2 text-xs">
                          <span className="inline-flex items-center gap-1.5 font-bold text-amber-400">
                            <ShieldAlert className="w-4 h-4 shrink-0" />
                            <span>{msg.riskBanner.label}</span>
                          </span>
                          <span className="font-mono font-bold tabular-nums text-amber-300">
                            Risk {msg.riskBanner.score}/100
                          </span>
                        </div>
                      )}

                      {/* Status indicator while waiting for first token */}
                      {msg.isStreaming && !msg.text && (
                        <div className="flex items-center gap-2 text-xs text-cyan-400">
                          <div className="w-4 h-4 border-2 border-cyan-400/30 border-t-cyan-400 rounded-full animate-spin" />
                          <span>{retryNotice || msg.statusNote || 'Generating response...'}</span>
                        </div>
                      )}

                      {/* Rendered Markdown Response */}
                      {msg.text && <MarkdownRenderer content={msg.text} isLight={isLightTheme} />}

                      {/* Vector SVG Visual Card (when generated or edited) */}
                      {msg.svgMarkup && (
                        <div
                          className={`rounded-xl border overflow-hidden ${
                            isLightTheme
                              ? 'border-slate-200 bg-slate-50'
                              : 'border-cyan-400/30 bg-[#04091B]'
                          }`}
                        >
                          <img
                            src={`data:image/svg+xml;charset=utf-8,${encodeURIComponent(msg.svgMarkup)}`}
                            alt={msg.visualTitle || 'Generated Visual Diagram'}
                            className="w-full max-h-64 object-contain bg-[#04091B]"
                          />
                          <div className="px-3 py-2 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 text-[11px]">
                            <span className="font-semibold truncate">{msg.visualTitle || 'Vector Visual'}</span>
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleDownloadSvg(msg.svgMarkup!, msg.visualTitle)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-cyan-500/15 text-cyan-300 hover:bg-cyan-500/25 cursor-pointer"
                              >
                                <Download className="w-3 h-3" />
                                <span>SVG</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDownloadSvgAsPng(msg.svgMarkup!, msg.visualTitle)}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-blue-500/15 text-blue-300 hover:bg-blue-500/25 cursor-pointer"
                              >
                                <Download className="w-3 h-3" />
                                <span>PNG</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setVisualStudioMode(true);
                                  setInput('Modify the visual: ');
                                  textareaRef.current?.focus();
                                }}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-purple-500/15 text-purple-300 hover:bg-purple-500/25 cursor-pointer"
                              >
                                <Pencil className="w-3 h-3" />
                                <span>Modify</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Grounded Web Search Sources */}
                      {msg.sources && msg.sources.length > 0 && (
                        <div className="pt-2 border-t border-white/10 space-y-1.5">
                          <div className="flex items-center gap-1.5 text-[11px] font-bold text-cyan-400">
                            <Globe className="w-3.5 h-3.5" />
                            <span>Web Sources</span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {msg.sources.map((src, sIdx) => (
                              <a
                                key={sIdx}
                                href={src.uri}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] transition-colors max-w-[240px] ${
                                  isLightTheme
                                    ? 'bg-slate-100 border-slate-200 text-blue-700 hover:bg-blue-50'
                                    : 'bg-[#0B173D] border-cyan-400/25 text-cyan-200 hover:border-cyan-300'
                                }`}
                              >
                                <span className="truncate">{src.title}</span>
                                <ExternalLink className="w-3 h-3 shrink-0" />
                              </a>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Action Footer: Copy, Regenerate, Voice Play/Pause/Stop, Like/Dislike */}
                      {!msg.isStreaming && msg.text && (
                        <div
                          className={`pt-2 border-t flex flex-wrap items-center justify-between gap-2 ${
                            isLightTheme ? 'border-slate-200' : 'border-white/10'
                          }`}
                        >
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => void handleCopyText(msg.id, msg.text)}
                              title="Copy response"
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] text-slate-400 hover:text-cyan-400 cursor-pointer"
                            >
                              {copiedId === msg.id ? (
                                <>
                                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                                  <span className="text-emerald-400">Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3.5 h-3.5" />
                                  <span>Copy</span>
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => void handleRegenerate(idx)}
                              disabled={isGenerating}
                              title="Regenerate response"
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] text-slate-400 hover:text-cyan-400 disabled:opacity-40 cursor-pointer"
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                              <span>Regenerate</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handlePlayMessage(msg)}
                              title="Read response aloud"
                              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] text-cyan-400 hover:bg-cyan-500/10 cursor-pointer"
                            >
                              {isThisSpeaking && speechState === 'playing' ? (
                                <>
                                  <Pause className="w-3.5 h-3.5" />
                                  <span>Pause</span>
                                </>
                              ) : isThisSpeaking && speechState === 'paused' ? (
                                <>
                                  <Play className="w-3.5 h-3.5" />
                                  <span>Resume</span>
                                </>
                              ) : (
                                <>
                                  <Volume2 className="w-3.5 h-3.5" />
                                  <span>Speak</span>
                                </>
                              )}
                            </button>

                            {isThisSpeaking && speechState !== 'idle' && (
                              <button
                                type="button"
                                onClick={handleStopSpeech}
                                className="inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[11px] text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                              >
                                <Square className="w-3 h-3 fill-current" />
                                <span>Stop</span>
                              </button>
                            )}
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleFeedback(msg.id, 'up')}
                              aria-label="Like response"
                              className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                                msg.feedback === 'up'
                                  ? 'bg-emerald-500/20 text-emerald-400'
                                  : 'text-slate-400 hover:text-emerald-400'
                              }`}
                            >
                              <ThumbsUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleFeedback(msg.id, 'down')}
                              aria-label="Dislike response"
                              className={`p-1.5 rounded-lg cursor-pointer transition-colors ${
                                msg.feedback === 'down'
                                  ? 'bg-rose-500/20 text-rose-400'
                                  : 'text-slate-400 hover:text-rose-400'
                              }`}
                            >
                              <ThumbsDown className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Smart Follow-Up Suggestions */}
                      {isLastAssistant && !msg.isStreaming && msg.followUps && msg.followUps.length > 0 && (
                        <div className="pt-2 border-t border-white/10 flex flex-wrap gap-1.5">
                          {msg.followUps.map((fup, fIdx) => (
                            <button
                              key={fIdx}
                              type="button"
                              onClick={() => void handleSend(fup)}
                              className={`text-left inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] transition-colors cursor-pointer ${
                                isLightTheme
                                  ? 'bg-slate-100 border-slate-200 text-slate-700 hover:border-blue-400'
                                  : 'bg-cyan-500/10 border-cyan-400/25 text-cyan-200 hover:bg-cyan-500/20'
                              }`}
                            >
                              <Sparkles className="w-3 h-3 shrink-0" />
                              <span>{fup}</span>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {error && (
                <div
                  role="alert"
                  className="p-3 rounded-xl bg-rose-500/15 border border-rose-400/40 text-xs text-rose-200 flex items-center justify-between gap-2"
                >
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                    <span>{error}</span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setError(null)}
                    className="p-1 text-rose-300 hover:text-white cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Pending Attachments Strip */}
          {(pendingAttachments.length > 0 || isParsingFile) && (
            <div
              className={`px-3.5 py-2 border-t flex flex-wrap items-center gap-2 shrink-0 ${
                isLightTheme ? 'bg-slate-50 border-slate-200' : 'bg-[#081333] border-cyan-400/20'
              }`}
            >
              {isParsingFile && (
                <span className="text-xs text-cyan-400 font-semibold">Reading uploaded file...</span>
              )}
              {pendingAttachments.map((att) => (
                <div
                  key={att.id}
                  className={`flex items-center gap-2 px-2.5 py-1 rounded-xl border text-xs ${
                    isLightTheme
                      ? 'bg-white border-slate-300 text-slate-800'
                      : 'bg-[#0D1A42] border-cyan-400/35 text-slate-100'
                  }`}
                >
                  {att.previewUrl ? (
                    <img
                      src={att.previewUrl}
                      alt={att.name}
                      className="w-7 h-7 rounded-md object-cover shrink-0"
                    />
                  ) : (
                    <FileText className="w-4 h-4 text-cyan-400 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <div className="font-semibold truncate max-w-[140px]">{att.name}</div>
                    <div className="text-[10px] text-slate-400">{att.summaryLabel}</div>
                  </div>
                  {att.category === 'image' && att.previewUrl && (
                    <button
                      type="button"
                      onClick={() => setEditingImageAttachment(att)}
                      title="Edit / Mask Image"
                      className="p-1 rounded-md text-cyan-400 hover:bg-cyan-500/15 cursor-pointer"
                    >
                      <SlidersHorizontal className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() =>
                      setPendingAttachments((prev) => prev.filter((item) => item.id !== att.id))
                    }
                    aria-label="Remove attachment"
                    className="p-1 rounded-md text-slate-400 hover:text-rose-400 cursor-pointer"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}

          {/* Bottom Composer (Modes + Attachments + Voice + Input + Send / Stop) */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend();
            }}
            className={`p-3 border-t space-y-2 shrink-0 ${
              isLightTheme ? 'bg-white border-slate-200' : 'bg-[#050816] border-white/10'
            }`}
          >
            {/* Mode Toggles Row */}
            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-1.5 flex-wrap">
                <button
                  type="button"
                  onClick={() => setUseWebSearch((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border font-semibold transition-colors cursor-pointer ${
                    useWebSearch
                      ? 'bg-cyan-500 text-slate-950 border-cyan-400'
                      : isLightTheme
                        ? 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                        : 'bg-[#0C173B] border-white/15 text-slate-300 hover:border-cyan-400/40'
                  }`}
                >
                  <Globe className="w-3.5 h-3.5" />
                  <span>Web Search</span>
                </button>

                <button
                  type="button"
                  onClick={() => setVisualStudioMode((v) => !v)}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border font-semibold transition-colors cursor-pointer ${
                    visualStudioMode
                      ? 'bg-blue-500 text-white border-blue-400'
                      : isLightTheme
                        ? 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
                        : 'bg-[#0C173B] border-white/15 text-slate-300 hover:border-blue-400/40'
                  }`}
                >
                  <ImageIcon className="w-3.5 h-3.5" />
                  <span>Create Visual / Diagram</span>
                </button>
              </div>

              <span className="text-slate-400 hidden sm:inline">
                PDF · DOCX · PPT · TXT · Images
              </span>
            </div>

            <div className="flex items-end gap-2">
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".pdf,.doc,.docx,.ppt,.pptx,.txt,.md,.csv,.json,.js,.ts,.tsx,.py,.html,.css,image/*"
                onChange={(e) => {
                  if (e.target.files) void handleAttachFiles(e.target.files);
                  e.target.value = '';
                }}
                className="hidden"
              />

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                disabled={isGenerating}
                title="Attach PDF, DOCX, PPT, TXT, or Images"
                aria-label="Attach file or image"
                className={`p-2.5 rounded-xl border transition-colors cursor-pointer shrink-0 ${
                  isLightTheme
                    ? 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-blue-50 hover:border-blue-400'
                    : 'bg-[#0D1636] border-white/15 text-cyan-300 hover:bg-cyan-500/20 hover:border-cyan-400/40'
                }`}
              >
                <Paperclip className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleToggleVoiceInput}
                disabled={isGenerating}
                title={isRecording ? 'Stop microphone' : 'Speak in any language'}
                aria-label={isRecording ? 'Stop microphone' : 'Voice input'}
                className={`p-2.5 rounded-xl border transition-all cursor-pointer shrink-0 ${
                  isRecording
                    ? 'bg-rose-600 border-rose-300 text-white shadow-[0_0_16px_rgba(244,63,94,0.6)]'
                    : isLightTheme
                      ? 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-indigo-50'
                      : 'bg-[#0D1636] border-white/15 text-blue-300 hover:bg-blue-500/20 hover:border-blue-400/40'
                }`}
              >
                {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
              </button>

              <textarea
                ref={textareaRef}
                rows={1}
                value={input}
                onChange={(e) => {
                  setInput(e.target.value);
                  if (speechState === 'playing') handleStopSpeech();
                }}
                onPaste={handlePaste}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    if (canSend) void handleSend();
                  }
                }}
                placeholder={
                  isRecording
                    ? 'Listening... speak in any language'
                    : visualStudioMode
                      ? 'Describe a diagram, chart, or visual to create or edit...'
                      : 'Ask anything, paste code, attach files, or check scams...'
                }
                disabled={isGenerating}
                className={`flex-1 min-w-0 px-3.5 py-2.5 rounded-xl border text-xs sm:text-[13px] resize-none max-h-28 focus:outline-none ${
                  isLightTheme
                    ? 'bg-slate-50 border-slate-300 text-slate-900 placeholder:text-slate-400 focus:border-blue-500'
                    : 'bg-[#0D1430] border-white/15 text-white placeholder:text-slate-400 focus:border-cyan-400'
                }`}
              />

              {isGenerating ? (
                <button
                  type="button"
                  onClick={handleStopGenerating}
                  aria-label="Stop generating"
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition-all cursor-pointer shrink-0"
                >
                  <Square className="w-4 h-4 fill-white" />
                  <span className="hidden sm:inline">Stop</span>
                </button>
              ) : (
                <button
                  type="submit"
                  disabled={!canSend}
                  aria-label="Send message"
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-500 hover:brightness-110 text-white text-xs font-bold disabled:opacity-45 transition-all cursor-pointer shrink-0 shadow-[0_0_18px_rgba(34,211,238,0.28)]"
                >
                  <Send className="w-4 h-4" />
                  <span className="hidden sm:inline">Send</span>
                </button>
              )}
            </div>
          </form>
        </div>
      )}

      {/* Floating 3D Launcher Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="inline-flex items-center gap-2.5 px-4 py-3 rounded-2xl bg-gradient-to-r from-[#101846] via-[#152866] to-[#0A3454] hover:brightness-115 text-white font-bold text-xs sm:text-sm shadow-[0_12px_36px_rgba(34,211,238,0.34)] border border-cyan-300/45 transition-all duration-200 hover:-translate-y-0.5 cursor-pointer"
      >
        <CyberOrb3D size="sm" active={isOpen} />
        <span className="whitespace-nowrap">Cyber AI Assistant</span>
      </button>
    </div>
  );
};
