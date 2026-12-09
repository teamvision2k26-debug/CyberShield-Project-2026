export interface SpeechOptions {
  text: string;
  language: string;
  preferNeuralAiVoice?: boolean;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (message?: string) => void;
  onVoiceUnavailable?: (message: string) => void;
}

type LangKey = 'en' | 'kn' | 'hi';

interface CachedTtsPayload {
  mimeType: string;
  audioChunks: string[];
}

const LOCALE_MAP: Record<LangKey, string> = {
  en: 'en-US',
  kn: 'kn-IN',
  hi: 'hi-IN',
};

const LANGUAGE_NAME_KEYWORDS: Record<LangKey, string[]> = {
  en: ['english'],
  kn: ['kannada'],
  hi: ['hindi'],
};

const UNAVAILABLE_MESSAGES: Record<LangKey, string> = {
  en: 'Speech audio is currently unavailable on this device. Please try again or check your sound/network connection.',
  kn: 'ಈ ಸಾಧನದಲ್ಲಿ ಕನ್ನಡ ಧ್ವನಿ ಪ್ಲೇ ಮಾಡಲು ಸಾಧ್ಯವಾಗುತ್ತಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ ಅಥವಾ ಇಂಟರ್ನೆಟ್ ಪರಿಶೀಲಿಸಿ.',
  hi: 'इस डिवाइस पर हिन्दी आवाज़ चलाने में समस्या आ रही है। कृपया पुनः प्रयास करें या इंटरनेट कनेक्शन जांचें।',
};

const AUTOPLAY_BLOCKED_MESSAGES: Record<LangKey, string> = {
  en: 'Browser autoplay blocked automatic audio. Tap Play to listen.',
  kn: 'ಬ್ರೌಸರ್ ಸ್ವಯಂಚಾಲಿತ ಧ್ವನಿಯನ್ನು ತಡೆದಿದೆ. ಕೇಳಲು ಪ್ಲೇ ಒತ್ತಿರಿ.',
  hi: 'ब्राउज़र ने ऑटो-ऑडियो रोका है। सुनने के लिए चलाएं दबाएं।',
};

let activeSessionId = 0;
let currentAudio: HTMLAudioElement | null = null;
let currentObjectUrl: string | null = null;
let currentFetchController: AbortController | null = null;
let currentMode: 'none' | 'webspeech' | 'audio' = 'none';

const clientTtsCache = new Map<string, Promise<CachedTtsPayload>>();
const MAX_TTS_CACHE_SIZE = 72;

function normalizeLangCode(rawLanguage: string): LangKey {
  const lower = (rawLanguage || 'en').toLowerCase().replace('_', '-').trim();
  const base = lower.split('-')[0];
  if (base === 'kn' || base === 'hi') return base;
  return 'en';
}

function getCacheKey(cleanText: string, langCode: LangKey): string {
  return `${langCode}::${cleanText}`;
}

function base64ToObjectUrl(base64: string, mimeType: string): string {
  try {
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    const blob = new Blob([bytes], { type: mimeType });
    return URL.createObjectURL(blob);
  } catch {
    return `data:${mimeType};base64,${base64}`;
  }
}

function revokeCurrentObjectUrl(): void {
  if (currentObjectUrl && currentObjectUrl.startsWith('blob:')) {
    try {
      URL.revokeObjectURL(currentObjectUrl);
    } catch {
      // Ignore revoke errors
    }
  }
  currentObjectUrl = null;
}

async function fetchOrReuseServerTts(
  cleanText: string,
  langCode: LangKey,
  signal?: AbortSignal
): Promise<CachedTtsPayload> {
  const key = getCacheKey(cleanText, langCode);
  const existing = clientTtsCache.get(key);
  if (existing) {
    return existing;
  }

  const pending = (async () => {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text: cleanText, language: langCode }),
      signal,
    });

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody?.error || UNAVAILABLE_MESSAGES[langCode]);
    }

    const data = (await res.json()) as {
      mimeType?: string;
      audioChunks?: string[];
    };

    const audioChunks = Array.isArray(data.audioChunks) ? data.audioChunks : [];
    const mimeType = data.mimeType || 'audio/wav';
    if (!audioChunks.length) {
      throw new Error(UNAVAILABLE_MESSAGES[langCode]);
    }

    return { mimeType, audioChunks };
  })().catch((err) => {
    clientTtsCache.delete(key);
    throw err;
  });

  if (clientTtsCache.size >= MAX_TTS_CACHE_SIZE) {
    const oldestKey = clientTtsCache.keys().next().value;
    if (oldestKey) clientTtsCache.delete(oldestKey);
  }
  clientTtsCache.set(key, pending);
  return pending;
}

/**
 * Warm up neural TTS audio in background so scene transitions start with zero silence lag.
 */
export function prefetchSpeechAudio(text: string, language: string): void {
  if (typeof window === 'undefined') return;
  const cleanText = text.replace(/\s+/g, ' ').trim();
  if (!cleanText) return;
  const langCode = normalizeLangCode(language);
  void fetchOrReuseServerTts(cleanText, langCode).catch(() => {
    // Silent warm-up failure; playback path handles fallback gracefully
  });
}

function splitSpeechChunks(rawText: string, maxLen = 175): string[] {
  const cleaned = rawText.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  const sentences = cleaned.split(/(?<=[.!?।|])\s+/);
  const chunks: string[] = [];
  let current = '';

  for (const sentence of sentences) {
    if (!sentence) continue;
    if ((current ? `${current} ${sentence}` : sentence).length <= maxLen) {
      current = current ? `${current} ${sentence}` : sentence;
    } else {
      if (current) {
        chunks.push(current);
        current = '';
      }
      if (sentence.length <= maxLen) {
        current = sentence;
      } else {
        const words = sentence.split(/\s+/);
        for (const word of words) {
          if (word.length > maxLen) {
            if (current) {
              chunks.push(current);
              current = '';
            }
            for (let i = 0; i < word.length; i += maxLen) {
              chunks.push(word.slice(i, i + maxLen));
            }
          } else if ((current ? `${current} ${word}` : word).length <= maxLen) {
            current = current ? `${current} ${word}` : word;
          } else {
            if (current) chunks.push(current);
            current = word;
          }
        }
      }
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

async function loadBrowserVoices(): Promise<SpeechSynthesisVoice[]> {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return [];
  }
  const existing = window.speechSynthesis.getVoices();
  if (existing.length > 0) return existing;

  return new Promise<SpeechSynthesisVoice[]>((resolve) => {
    let resolved = false;
    const finish = () => {
      if (resolved) return;
      resolved = true;
      window.speechSynthesis.removeEventListener?.('voiceschanged', finish);
      resolve(window.speechSynthesis.getVoices());
    };
    window.speechSynthesis.addEventListener?.('voiceschanged', finish);
    setTimeout(finish, 450);
  });
}

function findStrictVoice(
  voices: SpeechSynthesisVoice[],
  langCode: LangKey
): SpeechSynthesisVoice | undefined {
  const targetLocale = LOCALE_MAP[langCode].toLowerCase();
  const normalized = (lang: string) => lang.toLowerCase().replace('_', '-');

  const exact = voices.find((v) => normalized(v.lang) === targetLocale);
  if (exact) return exact;

  const prefix = voices.find((v) => {
    const l = normalized(v.lang);
    return l === langCode || l.startsWith(`${langCode}-`);
  });
  if (prefix) return prefix;

  const keywords = LANGUAGE_NAME_KEYWORDS[langCode];
  return voices.find((v) =>
    keywords.some((kw) => v.name.toLowerCase().includes(kw))
  );
}

async function speakViaBrowserSpeech(
  cleanText: string,
  langCode: LangKey,
  sessionId: number,
  options: SpeechOptions,
  allowServerFallback: boolean
): Promise<boolean> {
  const hasWebSpeech =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';
  if (!hasWebSpeech) return false;

  const voices = await loadBrowserVoices();
  if (sessionId !== activeSessionId) return true;

  const matchingVoice = findStrictVoice(voices, langCode);
  if (!matchingVoice && !(langCode === 'en' && voices.length > 0)) {
    return false;
  }

  const targetLocale = LOCALE_MAP[langCode];
  const chunks = splitSpeechChunks(cleanText, 175);
  currentMode = 'webspeech';
  let started = false;

  const speakChunk = (idx: number) => {
    if (sessionId !== activeSessionId) return;
    if (idx >= chunks.length) {
      currentMode = 'none';
      options.onEnd?.();
      return;
    }

    const utterance = new SpeechSynthesisUtterance(chunks[idx]);
    utterance.lang = targetLocale;
    if (matchingVoice) {
      utterance.voice = matchingVoice;
    }
    utterance.rate = 0.96;
    utterance.pitch = 1.0;

    utterance.onstart = () => {
      if (sessionId !== activeSessionId) return;
      if (!started) {
        started = true;
        options.onStart?.();
      }
    };

    utterance.onend = () => {
      if (sessionId !== activeSessionId) return;
      speakChunk(idx + 1);
    };

    utterance.onerror = (ev) => {
      if (sessionId !== activeSessionId) return;
      if (ev?.error === 'canceled' || ev?.error === 'interrupted') return;
      window.speechSynthesis.cancel();
      if (allowServerFallback) {
        void speakViaServerTts(cleanText, langCode, sessionId, {
          ...options,
          onStart: () => {
            if (!started) options.onStart?.();
          },
        });
      } else {
        currentMode = 'none';
        options.onVoiceUnavailable?.(UNAVAILABLE_MESSAGES[langCode]);
        options.onError?.(UNAVAILABLE_MESSAGES[langCode]);
        options.onEnd?.();
      }
    };

    window.speechSynthesis.speak(utterance);
  };

  speakChunk(0);
  return true;
}

async function speakViaServerTts(
  cleanText: string,
  langCode: LangKey,
  sessionId: number,
  options: SpeechOptions,
  fallbackToBrowserOnFailure = false
): Promise<void> {
  const key = getCacheKey(cleanText, langCode);
  const controller = clientTtsCache.has(key) ? null : new AbortController();
  currentFetchController = controller;

  try {
    const data = await fetchOrReuseServerTts(cleanText, langCode, controller?.signal);

    if (sessionId !== activeSessionId) return;

    currentMode = 'audio';
    options.onStart?.();

    for (const base64 of data.audioChunks) {
      if (sessionId !== activeSessionId) return;

      await new Promise<void>((resolve, reject) => {
        revokeCurrentObjectUrl();
        const url = base64ToObjectUrl(base64, data.mimeType);
        currentObjectUrl = url;
        const audio = new Audio(url);
        currentAudio = audio;

        const cleanupAudio = () => {
          if (currentAudio === audio) currentAudio = null;
          if (currentObjectUrl === url) revokeCurrentObjectUrl();
        };

        audio.onended = () => {
          cleanupAudio();
          resolve();
        };

        audio.onerror = () => {
          cleanupAudio();
          reject(new Error(UNAVAILABLE_MESSAGES[langCode]));
        };

        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch((playErr: any) => {
            cleanupAudio();
            reject(playErr);
          });
        }
      });
    }

    if (sessionId === activeSessionId) {
      currentMode = 'none';
      options.onEnd?.();
    }
  } catch (err: any) {
    if (sessionId !== activeSessionId || err?.name === 'AbortError') return;
    currentMode = 'none';

    const isAutoplayBlocked =
      err?.name === 'NotAllowedError' ||
      String(err?.message || '').toLowerCase().includes("user didn't interact");

    if (!isAutoplayBlocked && fallbackToBrowserOnFailure) {
      const handled = await speakViaBrowserSpeech(cleanText, langCode, sessionId, options, false);
      if (handled) return;
    }

    const msg = isAutoplayBlocked
      ? AUTOPLAY_BLOCKED_MESSAGES[langCode]
      : err?.message || UNAVAILABLE_MESSAGES[langCode];

    options.onVoiceUnavailable?.(msg);
    options.onError?.(msg);
    options.onEnd?.();
  } finally {
    if (controller && currentFetchController === controller) {
      currentFetchController = null;
    }
  }
}

export async function speakMultilingualText(options: SpeechOptions): Promise<void> {
  const { text, language, preferNeuralAiVoice = false, onEnd } = options;

  cancelSpeech();
  const sessionId = ++activeSessionId;

  const cleanText = text.replace(/\s+/g, ' ').trim();
  if (!cleanText) {
    onEnd?.();
    return;
  }

  const langCode = normalizeLangCode(language);

  if (preferNeuralAiVoice) {
    await speakViaServerTts(cleanText, langCode, sessionId, options, true);
    return;
  }

  const usedBrowser = await speakViaBrowserSpeech(cleanText, langCode, sessionId, options, true);
  if (usedBrowser) return;

  await speakViaServerTts(cleanText, langCode, sessionId, options, false);
}

export function cancelSpeech(): void {
  activeSessionId++;
  currentMode = 'none';

  if (currentFetchController) {
    currentFetchController.abort();
    currentFetchController = null;
  }

  if (currentAudio) {
    try {
      currentAudio.pause();
      currentAudio.src = '';
    } catch {
      // Ignore cleanup errors
    }
    currentAudio = null;
  }

  revokeCurrentObjectUrl();

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function pauseSpeech(): void {
  if (currentMode === 'audio' && currentAudio && !currentAudio.paused) {
    currentAudio.pause();
    return;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.pause();
  }
}

export function resumeSpeech(): void {
  if (currentMode === 'audio' && currentAudio && currentAudio.paused) {
    void currentAudio.play().catch(() => {});
    return;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.resume();
  }
}
