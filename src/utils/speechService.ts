export interface SpeechOptions {
  text: string;
  language: string;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (message?: string) => void;
  onVoiceUnavailable?: (message: string) => void;
}

type LangKey = 'en' | 'kn' | 'hi';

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
  en: 'Browser autoplay blocked automatic audio. Tap Listen to Result to play.',
  kn: 'ಬ್ರೌಸರ್ ಸ್ವಯಂಚಾಲಿತ ಧ್ವನಿಯನ್ನು ತಡೆದಿದೆ. ಕೇಳಲು ಫಲಿತಾಂಶವನ್ನು ಕೇಳಿ ಒತ್ತಿರಿ.',
  hi: 'ब्राउज़र ने ऑटो-ऑडियो रोका है। सुनने के लिए परिणाम सुनें दबाएं।',
};

let activeSessionId = 0;
let currentAudio: HTMLAudioElement | null = null;
let currentFetchController: AbortController | null = null;
let currentMode: 'none' | 'webspeech' | 'audio' = 'none';

function normalizeLangCode(rawLanguage: string): LangKey {
  const lower = (rawLanguage || 'en').toLowerCase().replace('_', '-').trim();
  const base = lower.split('-')[0];
  if (base === 'kn' || base === 'hi') return base;
  return 'en';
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

async function speakViaServerTts(
  text: string,
  langCode: LangKey,
  sessionId: number,
  options: SpeechOptions
): Promise<void> {
  const controller = new AbortController();
  currentFetchController = controller;

  try {
    const res = await fetch('/api/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, language: langCode }),
      signal: controller.signal,
    });

    if (sessionId !== activeSessionId) return;

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      throw new Error(errBody?.error || UNAVAILABLE_MESSAGES[langCode]);
    }

    const data = (await res.json()) as {
      mimeType?: string;
      audioChunks?: string[];
    };

    if (sessionId !== activeSessionId) return;

    const audioChunks = Array.isArray(data.audioChunks) ? data.audioChunks : [];
    const mimeType = data.mimeType || 'audio/mpeg';

    if (!audioChunks.length) {
      throw new Error(UNAVAILABLE_MESSAGES[langCode]);
    }

    currentMode = 'audio';
    options.onStart?.();

    for (const base64 of audioChunks) {
      if (sessionId !== activeSessionId) return;

      await new Promise<void>((resolve, reject) => {
        const audio = new Audio(`data:${mimeType};base64,${base64}`);
        currentAudio = audio;

        audio.onended = () => {
          if (currentAudio === audio) currentAudio = null;
          resolve();
        };

        audio.onerror = () => {
          if (currentAudio === audio) currentAudio = null;
          reject(new Error(UNAVAILABLE_MESSAGES[langCode]));
        };

        const playPromise = audio.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch((playErr: any) => {
            if (currentAudio === audio) currentAudio = null;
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
    const msg = isAutoplayBlocked
      ? AUTOPLAY_BLOCKED_MESSAGES[langCode]
      : err?.message || UNAVAILABLE_MESSAGES[langCode];

    options.onVoiceUnavailable?.(msg);
    options.onError?.(msg);
    options.onEnd?.();
  } finally {
    if (currentFetchController === controller) {
      currentFetchController = null;
    }
  }
}

export async function speakMultilingualText(options: SpeechOptions): Promise<void> {
  const { text, language, onStart, onEnd, onError, onVoiceUnavailable } = options;

  cancelSpeech();
  const sessionId = ++activeSessionId;

  const cleanText = text.replace(/\s+/g, ' ').trim();
  if (!cleanText) {
    onEnd?.();
    return;
  }

  const langCode = normalizeLangCode(language);
  const targetLocale = LOCALE_MAP[langCode];
  const hasWebSpeech =
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined';

  if (hasWebSpeech) {
    const voices = await loadBrowserVoices();
    if (sessionId !== activeSessionId) return;

    const matchingVoice = findStrictVoice(voices, langCode);

    // For Kannada & Hindi, NEVER fall back to an English SpeechSynthesis voice;
    // only use native SpeechSynthesis if an actual kn*/hi* voice is installed.
    if (matchingVoice || (langCode === 'en' && voices.length > 0)) {
      const chunks = splitSpeechChunks(cleanText, 175);
      currentMode = 'webspeech';
      let started = false;

      const speakChunk = (idx: number) => {
        if (sessionId !== activeSessionId) return;
        if (idx >= chunks.length) {
          currentMode = 'none';
          onEnd?.();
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
            onStart?.();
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
          void speakViaServerTts(cleanText, langCode, sessionId, {
            text: cleanText,
            language: langCode,
            onStart: () => {
              if (!started) onStart?.();
            },
            onEnd,
            onError,
            onVoiceUnavailable,
          });
        };

        window.speechSynthesis.speak(utterance);
      };

      speakChunk(0);
      return;
    }
  }

  await speakViaServerTts(cleanText, langCode, sessionId, options);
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
