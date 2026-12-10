import type { DetectedLanguageInfo } from '../types';

export interface AssistantAttachment {
  id: string;
  name: string;
  mimeType: string;
  category: 'image' | 'pdf' | 'document';
  sizeBytes: number;
  summaryLabel: string;
  base64?: string;
  previewUrl?: string;
  textContent?: string;
}

export interface WebSource {
  title: string;
  uri: string;
}

export interface AssistantRiskBanner {
  showBanner: boolean;
  score: number;
  verdict: 'SAFE' | 'CAUTION' | 'SUSPICIOUS' | 'HIGH_RISK' | 'INFO';
  label: string;
}

export interface StreamDonePayload {
  detectedLanguage?: DetectedLanguageInfo;
  riskBanner?: AssistantRiskBanner | null;
  followUps?: string[];
  usedWebSearch?: boolean;
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error(`Unable to read "${file.name}".`));
    reader.readAsDataURL(file);
  });
}

export async function parseAssistantFile(file: File): Promise<AssistantAttachment> {
  if (file.size > 8 * 1024 * 1024) {
    throw new Error(`"${file.name}" exceeds the 8 MB upload limit.`);
  }

  const dataUrl = await fileToDataUrl(file);
  const base64 = dataUrl.includes(',') ? dataUrl.split(',')[1] : dataUrl;

  if (file.type.startsWith('image/')) {
    return {
      id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      name: file.name || 'image.png',
      mimeType: file.type || 'image/png',
      category: 'image',
      sizeBytes: file.size,
      summaryLabel: `Image (${Math.max(1, Math.round(file.size / 1024))} KB)`,
      base64,
      previewUrl: dataUrl,
    };
  }

  const res = await fetch('/api/assistant/parse-file', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      fileName: file.name,
      mimeType: file.type,
      base64,
    }),
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Unable to process "${file.name}".`);
  }

  return {
    id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: String(data.name || file.name),
    mimeType: String(data.mimeType || file.type || 'application/octet-stream'),
    category: data.category === 'pdf' ? 'pdf' : 'document',
    sizeBytes: Number(data.sizeBytes || file.size),
    summaryLabel: String(data.summaryLabel || file.name),
    base64: typeof data.base64 === 'string' ? data.base64 : undefined,
    textContent: typeof data.textContent === 'string' ? data.textContent : undefined,
  };
}

export async function streamAssistantChat(
  params: {
    message: string;
    history: Array<{ role: 'user' | 'assistant'; text: string }>;
    language: string;
    useWebSearch: boolean;
    responseLength?: 'balanced' | 'concise' | 'detailed';
    attachments?: AssistantAttachment[];
  },
  callbacks: {
    onStatus?: (status: string) => void;
    onDelta: (chunk: string) => void;
    onSources?: (sources: WebSource[]) => void;
    onDone: (payload: StreamDonePayload) => void;
    onRetryAttempt?: (attempt: number, maxRetries: number) => void;
  },
  signal: AbortSignal
): Promise<void> {
  const maxRetries = 2;
  let lastErr: Error | null = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
    if (attempt > 0) {
      callbacks.onRetryAttempt?.(attempt, maxRetries);
      await new Promise((r) => setTimeout(r, attempt * 450));
      if (signal.aborted) throw new DOMException('Aborted', 'AbortError');
    }

    let receivedAnyToken = false;
    try {
      const response = await fetch('/api/assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: params.message,
          history: params.history,
          language: params.language,
          useWebSearch: params.useWebSearch,
          responseLength: params.responseLength || 'balanced',
          attachments: (params.attachments || []).map((a) => ({
            name: a.name,
            mimeType: a.mimeType,
            category: a.category,
            base64: a.base64,
            textContent: a.textContent,
          })),
        }),
        signal,
      });

      if (!response.ok) {
        const errJson = await response.json().catch(() => ({}));
        const err = new Error(errJson.error || `Request failed (${response.status})`);
        if ((response.status === 429 || response.status >= 500) && attempt < maxRetries) {
          lastErr = err;
          continue;
        }
        throw err;
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('Streaming is not supported in this browser response.');
      }

      const decoder = new TextDecoder();
      let buffer = '';
      let doneFired = false;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const evt of events) {
          const lines = evt
            .split('\n')
            .filter((l) => l.startsWith('data:'))
            .map((l) => l.slice(5).trim());
          for (const rawJson of lines) {
            if (!rawJson) continue;
            let parsed: any;
            try {
              parsed = JSON.parse(rawJson);
            } catch {
              continue;
            }
            if (parsed.type === 'status' && parsed.text) {
              callbacks.onStatus?.(String(parsed.text));
            } else if (parsed.type === 'delta' && parsed.text) {
              receivedAnyToken = true;
              callbacks.onDelta(String(parsed.text));
            } else if (parsed.type === 'sources' && Array.isArray(parsed.sources)) {
              callbacks.onSources?.(parsed.sources);
            } else if (parsed.type === 'done') {
              doneFired = true;
              callbacks.onDone({
                detectedLanguage: parsed.detectedLanguage,
                riskBanner: parsed.riskBanner || null,
                followUps: Array.isArray(parsed.followUps) ? parsed.followUps : [],
                usedWebSearch: Boolean(parsed.usedWebSearch),
              });
            } else if (parsed.type === 'error') {
              throw new Error(parsed.error || 'AI streaming failed.');
            }
          }
        }
      }

      if (!doneFired && !signal.aborted) {
        if (!receivedAnyToken) {
          throw new Error('No response received from AI Assistant. Please try again.');
        }
        callbacks.onDone({});
      }
      return;
    } catch (err: any) {
      if (err?.name === 'AbortError' || signal.aborted) {
        throw err;
      }
      lastErr = err instanceof Error ? err : new Error('Connection interrupted.');
      if (!receivedAnyToken && attempt < maxRetries) {
        continue;
      }
      throw lastErr;
    }
  }

  throw lastErr || new Error('Unable to complete AI request.');
}

export async function generateAssistantVisual(
  params: { prompt: string; currentSvg?: string },
  signal?: AbortSignal
): Promise<{ title: string; description: string; svg: string }> {
  const res = await fetch('/api/assistant/visual', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
    signal,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || 'Unable to generate visual diagram.');
  }
  return {
    title: String(data.title || 'AI Visual'),
    description: String(data.description || ''),
    svg: String(data.svg || ''),
  };
}
