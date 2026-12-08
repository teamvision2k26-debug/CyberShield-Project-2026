// Dedicated Multilingual Voice Input (SpeechRecognition + /api/transcribe fallback)
// & Voice Output (Play, Pause, Resume, Stop across any language) for Cyber AI Assistant

export type VoicePlayState = 'idle' | 'playing' | 'paused';

export interface AssistantTtsCallbacks {
  onStateChange?: (state: VoicePlayState) => void;
  onError?: (msg: string) => void;
}

const BCP47_DEFAULTS: Record<string, string> = {
  en: 'en-US',
  kn: 'kn-IN',
  hi: 'hi-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  ml: 'ml-IN',
  mr: 'mr-IN',
  bn: 'bn-IN',
  gu: 'gu-IN',
  pa: 'pa-IN',
  es: 'es-ES',
  fr: 'fr-FR',
  de: 'de-DE',
  ar: 'ar-SA',
  ja: 'ja-JP',
  pt: 'pt-BR',
};

export function resolveBcp47(langCode?: string): string {
  const clean = (langCode || '').trim();
  if (!clean || clean === 'auto') {
    return (typeof navigator !== 'undefined' && navigator.language) || 'en-US';
  }
  if (clean.includes('-')) return clean;
  const base = clean.toLowerCase();
  return BCP47_DEFAULTS[base] || `${base}`;
}

function splitSpeechSegments(text: string, maxLen = 175): string[] {
  const cleaned = text.replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  const sentences = cleaned.split(/(?<=[.!?।|؟。])\s+/);
  const chunks: string[] = [];
  let buf = '';
  for (const s of sentences) {
    if (!s) continue;
    if ((buf ? `${buf} ${s}` : s).length <= maxLen) {
      buf = buf ? `${buf} ${s}` : s;
    } else {
      if (buf) chunks.push(buf);
      if (s.length <= maxLen) {
        buf = s;
      } else {
        for (let i = 0; i < s.length; i += maxLen) {
          chunks.push(s.slice(i, i + maxLen));
        }
        buf = '';
      }
    }
  }
  if (buf) chunks.push(buf);
  return chunks;
}

class AssistantSpeechController {
  private sessionId = 0;
  private mode: 'none' | 'webspeech' | 'audio' = 'none';
  private audioEl: HTMLAudioElement | null = null;
  private abortCtrl: AbortController | null = null;
  private callbacks: AssistantTtsCallbacks = {};
  private state: VoicePlayState = 'idle';
  private audioChunksQueue: string[] = [];
  private audioChunkIdx = 0;
  private audioMime = 'audio/mpeg';

  private setState(next: VoicePlayState) {
    this.state = next;
    this.callbacks.onStateChange?.(next);
  }

  public getState(): VoicePlayState {
    return this.state;
  }

  public stop(): void {
    this.sessionId += 1;
    this.mode = 'none';
    this.audioChunksQueue = [];
    this.audioChunkIdx = 0;

    if (this.abortCtrl) {
      this.abortCtrl.abort();
      this.abortCtrl = null;
    }

    if (this.audioEl) {
      try {
        this.audioEl.pause();
        this.audioEl.src = '';
      } catch {
        // Ignore
      }
      this.audioEl = null;
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
    this.setState('idle');
  }

  public pause(): void {
    if (this.state !== 'playing') return;
    if (this.mode === 'audio' && this.audioEl) {
      this.audioEl.pause();
      this.setState('paused');
      return;
    }
    if (this.mode === 'webspeech' && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.pause();
      this.setState('paused');
    }
  }

  public resume(): void {
    if (this.state !== 'paused') return;
    if (this.mode === 'audio' && this.audioEl) {
      this.setState('playing');
      void this.audioEl.play().catch(() => {
        this.stop();
      });
      return;
    }
    if (this.mode === 'webspeech' && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.resume();
      this.setState('playing');
    }
  }

  private async loadVoices(): Promise<SpeechSynthesisVoice[]> {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
    const list = window.speechSynthesis.getVoices();
    if (list.length > 0) return list;
    return new Promise((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        resolve(window.speechSynthesis.getVoices());
      };
      window.speechSynthesis.addEventListener?.('voiceschanged', finish, { once: true });
      setTimeout(finish, 400);
    });
  }

  private playNextAudioChunk(session: number) {
    if (session !== this.sessionId) return;
    if (this.audioChunkIdx >= this.audioChunksQueue.length) {
      this.stop();
      return;
    }

    const base64 = this.audioChunksQueue[this.audioChunkIdx];
    const audio = new Audio(`data:${this.audioMime};base64,${base64}`);
    this.audioEl = audio;

    audio.onended = () => {
      if (session !== this.sessionId) return;
      this.audioChunkIdx += 1;
      this.playNextAudioChunk(session);
    };

    audio.onerror = () => {
      if (session !== this.sessionId) return;
      this.callbacks.onError?.('Audio playback failed on this device.');
      this.stop();
    };

    audio.play().catch((err) => {
      if (session !== this.sessionId) return;
      this.callbacks.onError?.(err?.message || 'Playback blocked by browser.');
      this.stop();
    });
  }

  public async play(
    text: string,
    languageCode: string,
    callbacks: AssistantTtsCallbacks = {}
  ): Promise<void> {
    this.stop();
    this.callbacks = callbacks;
    const session = ++this.sessionId;
    const cleanText = text.replace(/\s+/g, ' ').trim();
    if (!cleanText) {
      this.setState('idle');
      return;
    }

    const bcp47 = resolveBcp47(languageCode);
    const baseLang = bcp47.toLowerCase().split('-')[0];

    const hasWebSpeech =
      typeof window !== 'undefined' &&
      'speechSynthesis' in window &&
      typeof SpeechSynthesisUtterance !== 'undefined';

    if (hasWebSpeech) {
      const voices = await this.loadVoices();
      if (session !== this.sessionId) return;

      const matching = voices.find((v) => {
        const l = v.lang.toLowerCase().replace('_', '-');
        return l === bcp47.toLowerCase() || l === baseLang || l.startsWith(`${baseLang}-`);
      });

      if (matching) {
        const chunks = splitSpeechSegments(cleanText, 180);
        this.mode = 'webspeech';
        this.setState('playing');

        const speakIdx = (idx: number) => {
          if (session !== this.sessionId) return;
          if (idx >= chunks.length) {
            this.stop();
            return;
          }
          const utt = new SpeechSynthesisUtterance(chunks[idx]);
          utt.lang = matching.lang || bcp47;
          utt.voice = matching;
          utt.rate = 0.98;
          utt.onend = () => {
            if (session === this.sessionId) speakIdx(idx + 1);
          };
          utt.onerror = (ev) => {
            if (session !== this.sessionId) return;
            if (ev?.error === 'canceled' || ev?.error === 'interrupted') return;
            void this.playViaServer(cleanText, baseLang, session);
          };
          window.speechSynthesis.speak(utt);
        };

        speakIdx(0);
        return;
      }
    }

    await this.playViaServer(cleanText, baseLang, session);
  }

  private async playViaServer(text: string, langCode: string, session: number) {
    const ctrl = new AbortController();
    this.abortCtrl = ctrl;
    try {
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, language: langCode || 'en' }),
        signal: ctrl.signal,
      });
      if (session !== this.sessionId) return;
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !Array.isArray(data.audioChunks) || data.audioChunks.length === 0) {
        throw new Error(data.error || 'Voice playback is currently unavailable.');
      }

      this.mode = 'audio';
      this.audioMime = data.mimeType || 'audio/mpeg';
      this.audioChunksQueue = data.audioChunks;
      this.audioChunkIdx = 0;
      this.setState('playing');
      this.playNextAudioChunk(session);
    } catch (err: any) {
      if (session !== this.sessionId || err?.name === 'AbortError') return;
      this.callbacks.onError?.(err?.message || 'Unable to play voice output.');
      this.stop();
    }
  }
}

export const assistantSpeech = new AssistantSpeechController();

/* ================= VOICE INPUT (MICROPHONE CAPTURE) ================= */

export interface VoiceCaptureHandle {
  stop: () => void;
}

export function startAssistantVoiceInput(opts: {
  languageCode: string;
  onInterim?: (text: string) => void;
  onFinal: (text: string) => void;
  onError: (msg: string) => void;
  onEnd: () => void;
}): VoiceCaptureHandle {
  let stopped = false;

  const win = window as unknown as {
    SpeechRecognition?: any;
    webkitSpeechRecognition?: any;
  };
  const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;

  // Prefer native browser SpeechRecognition when available for fast live transcription
  if (SpeechRec) {
    try {
      const rec = new SpeechRec();
      rec.lang = resolveBcp47(opts.languageCode);
      rec.interimResults = true;
      rec.continuous = false;
      rec.maxAlternatives = 1;

      let latestTranscript = '';

      rec.onresult = (event: any) => {
        let combined = '';
        for (let i = 0; i < event.results.length; i++) {
          combined += event.results[i][0]?.transcript || '';
        }
        latestTranscript = combined.trim();
        if (latestTranscript) opts.onInterim?.(latestTranscript);
      };

      rec.onerror = (ev: any) => {
        if (stopped) return;
        const errCode = String(ev?.error || '');
        if (errCode === 'aborted') return;
        // Fallback to MediaRecorder + /api/transcribe on network/service error
        if (errCode === 'network' || errCode === 'service-not-allowed') {
          startMediaRecorderFallback(opts);
          return;
        }
        opts.onError(
          errCode === 'not-allowed'
            ? 'Microphone permission denied. Please allow mic access in browser settings.'
            : 'Could not capture voice clearly. Please try again.'
        );
        opts.onEnd();
      };

      rec.onend = () => {
        if (stopped) return;
        if (latestTranscript) opts.onFinal(latestTranscript);
        opts.onEnd();
      };

      rec.start();
      return {
        stop: () => {
          stopped = true;
          try {
            rec.stop();
          } catch {
            // Ignore
          }
          if (latestTranscript) opts.onFinal(latestTranscript);
          opts.onEnd();
        },
      };
    } catch {
      // Fall through to MediaRecorder
    }
  }

  return startMediaRecorderFallback(opts);
}

function startMediaRecorderFallback(opts: {
  languageCode: string;
  onInterim?: (text: string) => void;
  onFinal: (text: string) => void;
  onError: (msg: string) => void;
  onEnd: () => void;
}): VoiceCaptureHandle {
  let mediaRecorder: MediaRecorder | null = null;
  let stream: MediaStream | null = null;
  let stopped = false;
  const chunks: BlobPart[] = [];

  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    opts.onError('Voice input requires microphone support on this browser.');
    opts.onEnd();
    return { stop: () => {} };
  }

  navigator.mediaDevices
    .getUserMedia({ audio: true })
    .then((micStream) => {
      if (stopped) {
        micStream.getTracks().forEach((t) => t.stop());
        return;
      }
      stream = micStream;
      mediaRecorder = new MediaRecorder(micStream);
      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };
      mediaRecorder.onstop = async () => {
        micStream.getTracks().forEach((t) => t.stop());
        try {
          const blob = new Blob(chunks, { type: mediaRecorder?.mimeType || 'audio/webm' });
          if (blob.size < 100) {
            opts.onEnd();
            return;
          }
          const base64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onloadend = () => {
              const res = String(reader.result || '');
              resolve(res.includes(',') ? res.split(',')[1] : res);
            };
            reader.onerror = () => reject(new Error('Audio read error'));
            reader.readAsDataURL(blob);
          });

          const resp = await fetch('/api/transcribe', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64: base64,
              mimeType: blob.type || 'audio/webm',
              languageHint: opts.languageCode || 'auto',
            }),
          });
          const data = await resp.json().catch(() => ({}));
          if (!resp.ok) {
            opts.onError(data.error || 'Voice transcription failed.');
          } else if (data.text) {
            opts.onFinal(String(data.text).trim());
          }
        } catch (err: any) {
          opts.onError(err?.message || 'Unable to process recorded voice.');
        } finally {
          opts.onEnd();
        }
      };
      mediaRecorder.start();
    })
    .catch(() => {
      opts.onError('Microphone permission denied. Please enable mic access.');
      opts.onEnd();
    });

  return {
    stop: () => {
      stopped = true;
      if (mediaRecorder && mediaRecorder.state === 'recording') {
        mediaRecorder.stop();
      } else if (stream) {
        stream.getTracks().forEach((t) => t.stop());
        opts.onEnd();
      }
    },
  };
}

/* ================= LIVE DRAFT RISK DETECTOR PREVIEW ================= */

export interface LiveDraftSignal {
  score: number;
  verdict: 'SAFE' | 'CAUTION' | 'SUSPICIOUS' | 'HIGH_RISK' | 'INFO';
  signals: Array<{ label: string; status: 'safe' | 'suspicious' }>;
}

export function computeLiveDraftRisk(text: string): LiveDraftSignal | null {
  const clean = text.trim();
  if (clean.length < 6) return null;

  const lower = clean.toLowerCase();
  const signals: Array<{ label: string; status: 'safe' | 'suspicious' }> = [];
  let score = 5;

  if (/otp|pin|cvv|password|aadhaar|pan|kyc|block|suspend|expire|urgent|immediately|verify/i.test(lower)) {
    score += 34;
    signals.push({ label: 'Urgent credential / KYC trigger', status: 'suspicious' });
  }
  if (/upi:\/\/|collect|pay|refund|lottery|prize|cashback|won|₹|\$|rs\.?\s*\d+/i.test(lower)) {
    score += 28;
    signals.push({ label: 'Financial lure / payment request', status: 'suspicious' });
  }
  if (/bit\.ly|tinyurl|rb\.gy|\.xyz|\.top|\.buzz|\.pw|\.tk|\.shop|apk/i.test(lower)) {
    score += 32;
    signals.push({ label: 'High-risk shortlink / untrusted domain', status: 'suspicious' });
  }
  if (/https:\/\/[a-z0-9.-]+\.(gov\.in|nic\.in|edu|ac\.in|org\.in)/i.test(lower)) {
    score = Math.max(4, score - 25);
    signals.push({ label: 'Verified official HTTPS domain', status: 'safe' });
  }

  if (signals.length === 0) return null;

  const clamped = Math.min(100, score);
  const verdict: LiveDraftSignal['verdict'] =
    clamped >= 65
      ? 'HIGH_RISK'
      : clamped >= 35
        ? 'SUSPICIOUS'
        : clamped >= 20
          ? 'CAUTION'
          : 'SAFE';

  return { score: clamped, verdict, signals };
}
