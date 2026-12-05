import React, { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Lock,
  RotateCcw,
  Send,
  ShieldCheck,
  Sparkles,
  Volume2,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { askCyberAssistant } from '../../services/api';
import { cancelSpeech, speakMultilingualText } from '../../utils/speechService';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  topicCategory?: string;
  isCybersecurityTopic?: boolean;
  safetyTips?: string[];
  langCode?: string;
}

const ASSISTANT_COPY = {
  en: {
    fabLabel: 'Cyber AI Assistant',
    title: 'CyberShield AI Assistant',
    subtitle: 'Cybersecurity & Scam Prevention Only',
    welcome:
      'Ask me anything about scam prevention, phishing messages, social media safety, passwords, online privacy, malware, safe browsing, or what to do after a cyber incident.',
    placeholder: 'Ask a cybersecurity question...',
    send: 'Send',
    thinking: 'Analyzing safely...',
    tipsTitle: 'Practical Safety Steps',
    listen: 'Listen',
    clear: 'New Chat',
    close: 'Close assistant',
    restrictedNote: 'Strictly restricted to cybersecurity topics.',
    quickPrompts: [
      'How do I spot an Instagram giveaway or sponsorship scam?',
      'What should I do immediately if I shared an OTP or clicked a phishing link?',
      'How can I secure my WhatsApp, Telegram, and social media accounts?',
      'How do I recognize AI voice-clone or deepfake scams?',
    ],
  },
  kn: {
    fabLabel: 'ಸೈಬರ್ AI ಸಹಾಯಕ',
    title: 'CyberShield AI ಸಹಾಯಕ',
    subtitle: 'ಸೈಬರ್ ಭದ್ರತೆ ಮತ್ತು ವಂಚನೆ ತಡೆ ಮಾತ್ರ',
    welcome:
      'ವಂಚನೆ ತಡೆ, ಫಿಶಿಂಗ್ ಸಂದೇಶಗಳು, ಸಾಮಾಜಿಕ ಮಾಧ್ಯಮ ಸುರಕ್ಷತೆ, ಪಾಸ್‌ವರ್ಡ್‌ಗಳು, ಆನ್‌ಲೈನ್ ಗೌಪ್ಯತೆ, ಮಾಲ್‌ವೇರ್, ಸುರಕ್ಷಿತ ಬ್ರೌಸಿಂಗ್ ಅಥವಾ ಸೈಬರ್ ಘಟನೆಗಳ ನಂತರದ ಕ್ರಮಗಳ ಬಗ್ಗೆ ಕೇಳಿ.',
    placeholder: 'ಸೈಬರ್ ಭದ್ರತೆ ಕುರಿತು ಪ್ರಶ್ನೆ ಕೇಳಿ...',
    send: 'ಕಳುಹಿಸಿ',
    thinking: 'ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...',
    tipsTitle: 'ಪ್ರಾಯೋಗಿಕ ಸುರಕ್ಷತಾ ಕ್ರಮಗಳು',
    listen: 'ಆಲಿಸಿ',
    clear: 'ಹೊಸ ಚಾಟ್',
    close: 'ಮುಚ್ಚಿ',
    restrictedNote: 'ಸೈಬರ್ ಭದ್ರತಾ ವಿಷಯಗಳಿಗೆ ಮಾತ್ರ ಸೀಮಿತವಾಗಿದೆ.',
    quickPrompts: [
      'Instagram ಗಿವ್‌ಅವೇ ಅಥವಾ ಪ್ರಾಯೋಜಕತ್ವದ ವಂಚನೆಯನ್ನು ಹೇಗೆ ಗುರುತಿಸುವುದು?',
      'ನಾನು ತಪ್ಪಾಗಿ OTP ಹಂಚಿಕೊಂಡರೆ ಅಥವಾ ಫಿಶಿಂಗ್ ಲಿಂಕ್ ಒತ್ತಿದರೆ ತಕ್ಷಣ ಏನು ಮಾಡಬೇಕು?',
      'WhatsApp ಮತ್ತು ಸಾಮಾಜಿಕ ಮಾಧ್ಯಮ ಖಾತೆಗಳನ್ನು ಹೇಗೆ ಸುರಕ್ಷಿತವಾಗಿಡುವುದು?',
      'AI ಧ್ವನಿ ಕ್ಲೋನ್ ಅಥವಾ ಡೀಪ್‌ಫೇಕ್ ವಂಚನೆಗಳನ್ನು ಹೇಗೆ ಗುರುತಿಸುವುದು?',
    ],
  },
  hi: {
    fabLabel: 'साइबर AI सहायक',
    title: 'CyberShield AI सहायक',
    subtitle: 'केवल साइबर सुरक्षा और धोखाधड़ी रोकथाम',
    welcome:
      'स्कैम रोकथाम, फ़िशिंग संदेश, सोशल मीडिया सुरक्षा, पासवर्ड, ऑनलाइन गोपनीयता, मैलवेयर, सुरक्षित ब्राउज़िंग या साइबर घटना के बाद के कदमों के बारे में पूछें।',
    placeholder: 'साइबर सुरक्षा से जुड़ा प्रश्न पूछें...',
    send: 'भेजें',
    thinking: 'जांच हो रही है...',
    tipsTitle: 'व्यावहारिक सुरक्षा सुझाव',
    listen: 'सुनें',
    clear: 'नई चैट',
    close: 'सहायक बंद करें',
    restrictedNote: 'केवल साइबर सुरक्षा विषयों तक ही सीमित।',
    quickPrompts: [
      'Instagram गिवअवे या स्पॉन्सरशिप स्कैम की पहचान कैसे करें?',
      'अगर मैंने गलती से OTP बता दिया या फ़िशिंग लिंक पर क्लिक कर दिया तो तुरंत क्या करूं?',
      'WhatsApp और सोशल मीडिया अकाउंट को सुरक्षित कैसे रखें?',
      'AI वॉइस क्लोन या डीपफेक स्कैम को कैसे पहचानें?',
    ],
  },
} as const;

export const CyberAssistantWidget: React.FC = () => {
  const { language } = useApp();
  const copy = ASSISTANT_COPY[language === 'kn' || language === 'hi' ? language : 'en'];

  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  const scrollRef = useRef<HTMLDivElement | null>(null);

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
      cancelSpeech();
    };
  }, []);

  const handleSend = async (overrideText?: string) => {
    const question = (overrideText ?? input).trim();
    if (!question || isLoading) return;

    setError(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: question,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    if (!overrideText) setInput('');
    setIsLoading(true);

    try {
      const result = await askCyberAssistant({
        message: question,
        history: messages.map((m) => ({ role: m.role, text: m.text })),
        language,
      });

      const assistantMsg: ChatMessage = {
        id: `a-${Date.now()}`,
        role: 'assistant',
        text: result.reply,
        topicCategory: result.topicCategory,
        isCybersecurityTopic: result.isCybersecurityTopic,
        safetyTips: result.safetyTips,
        langCode: result.detectedLanguage?.code || language,
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err: any) {
      setError(err?.message || 'Unable to reach CyberShield AI Assistant right now.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleListen = (msg: ChatMessage) => {
    if (speakingId === msg.id) {
      cancelSpeech();
      setSpeakingId(null);
      return;
    }
    const fullText = [msg.text, ...(msg.safetyTips || [])].filter(Boolean).join('. ');
    void speakMultilingualText({
      text: fullText,
      language: msg.langCode || language,
      onStart: () => setSpeakingId(msg.id),
      onEnd: () => setSpeakingId(null),
      onError: () => setSpeakingId(null),
    });
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      {isOpen && (
        <div
          role="dialog"
          aria-label={copy.title}
          className="mb-3 w-[calc(100vw-2.5rem)] sm:w-[400px] max-h-[78vh] flex flex-col rounded-3xl bg-[#070B1E]/95 backdrop-blur-xl border border-cyan-400/30 shadow-[0_24px_80px_rgba(2,6,23,0.85)] text-slate-100 overflow-hidden animate-fadeIn"
        >
          {/* Header */}
          <div className="px-4 py-3.5 bg-gradient-to-r from-violet-900/60 via-indigo-900/60 to-cyan-900/50 border-b border-cyan-400/20 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-400 to-violet-500 flex items-center justify-center text-slate-950 shrink-0 shadow-[0_0_20px_rgba(34,211,238,0.35)]">
                <Bot className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <h2 className="text-sm font-extrabold text-white truncate">{copy.title}</h2>
                <div className="flex items-center gap-1 text-[11px] text-cyan-300 font-medium truncate">
                  <Lock className="w-3 h-3 shrink-0" />
                  <span className="truncate">{copy.subtitle}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {messages.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    cancelSpeech();
                    setSpeakingId(null);
                    setMessages([]);
                    setError(null);
                  }}
                  title={copy.clear}
                  className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label={copy.close}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3.5 min-h-[260px]">
            {/* Welcome Card */}
            <div className="p-3.5 rounded-2xl bg-cyan-500/10 border border-cyan-400/20 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-300">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>{copy.restrictedNote}</span>
              </div>
              <p className="text-xs text-slate-200 leading-relaxed">{copy.welcome}</p>
            </div>

            {messages.length === 0 && (
              <div className="space-y-1.5">
                {copy.quickPrompts.map((promptText, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSend(promptText)}
                    className="w-full text-left px-3 py-2 rounded-xl bg-white/5 hover:bg-cyan-500/15 border border-white/10 hover:border-cyan-400/35 text-xs text-slate-200 transition-colors flex items-start gap-2 cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-cyan-300 shrink-0 mt-0.5" />
                    <span>{promptText}</span>
                  </button>
                ))}
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                {msg.role === 'user' ? (
                  <div className="max-w-[85%] px-3.5 py-2.5 rounded-2xl rounded-br-sm bg-gradient-to-r from-violet-600 to-cyan-600 text-white text-xs leading-relaxed shadow-sm">
                    {msg.text}
                  </div>
                ) : (
                  <div className="max-w-[94%] p-3.5 rounded-2xl rounded-bl-sm bg-[#0D1430] border border-white/15 space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-[10px] font-bold uppercase tracking-wider ${
                          msg.isCybersecurityTopic === false ? 'text-amber-300' : 'text-cyan-300'
                        }`}
                      >
                        {msg.topicCategory || 'Cybersecurity'}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleListen(msg)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-cyan-300 hover:text-cyan-200 cursor-pointer"
                      >
                        <Volume2 className="w-3 h-3" />
                        <span>{speakingId === msg.id ? 'Stop' : copy.listen}</span>
                      </button>
                    </div>

                    <p className="text-xs text-slate-100 leading-relaxed whitespace-pre-line">
                      {msg.text}
                    </p>

                    {msg.safetyTips && msg.safetyTips.length > 0 && (
                      <div className="pt-2 border-t border-white/10 space-y-1.5">
                        <div className="text-[11px] font-bold text-emerald-300">
                          {copy.tipsTitle}
                        </div>
                        <ul className="space-y-1">
                          {msg.safetyTips.map((tip, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-1.5 text-[11px] text-emerald-100"
                            >
                              <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0 mt-0.5" />
                              <span>{tip}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}

            {isLoading && (
              <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs text-cyan-200">
                <div className="w-3.5 h-3.5 border-2 border-cyan-300/30 border-t-cyan-300 rounded-full animate-spin" />
                <span>{copy.thinking}</span>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-400/35 text-xs text-rose-200 flex items-start gap-2"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-rose-300 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleSend();
            }}
            className="p-3 border-t border-white/10 bg-[#050816]/90 flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={copy.placeholder}
              disabled={isLoading}
              className="flex-1 px-3.5 py-2 rounded-xl bg-[#0D1430] border border-white/15 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-cyan-400"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              aria-label={copy.send}
              className="p-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-white disabled:opacity-50 transition-all cursor-pointer shrink-0"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-white font-bold text-xs sm:text-sm shadow-[0_12px_36px_rgba(34,211,238,0.32)] border border-cyan-300/40 transition-all hover:-translate-y-0.5 cursor-pointer"
      >
        <Bot className="w-4 h-4" />
        <span>{copy.fabLabel}</span>
      </button>
    </div>
  );
};
