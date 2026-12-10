import { Router, Request, Response } from 'express';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import JSZip from 'jszip';
import { detectLanguageFromText, getLanguageInfo } from './languageUtils';

interface AttachmentInput {
  name: string;
  mimeType: string;
  category: 'image' | 'pdf' | 'document';
  base64?: string;
  textContent?: string;
}

interface HistoryInput {
  role: 'user' | 'assistant';
  text: string;
}

function stripXmlToText(xml: string): string {
  return xml
    .replace(/<w:br[^>]*\/?>/gi, '\n')
    .replace(/<\/w:p>/gi, '\n')
    .replace(/<\/a:p>/gi, '\n')
    .replace(/<\/w:tr>/gi, '\n')
    .replace(/<w:tab[^>]*\/?>/gi, '\t')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#(\d+);/g, (_m, dec) => String.fromCharCode(Number(dec)))
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function extractReadableStringsFromLegacyBinary(buf: Buffer): string {
  const utf16Matches = buf.toString('utf16le').match(/[\u0020-\u007E\u0900-\u097F\u0C80-\u0CFF]{5,}/g) || [];
  const asciiMatches = buf.toString('latin1').match(/[\x20-\x7E]{6,}/g) || [];
  const combined = Array.from(new Set([...utf16Matches, ...asciiMatches]))
    .filter((s) => !/^(Root Entry|WordDocument|PowerPoint Document|SummaryInformation|Microsoft)/i.test(s))
    .join('\n');
  return combined.slice(0, 35000).trim();
}

function sanitizeSvgMarkup(rawSvg: string): string | null {
  const match = rawSvg.match(/<svg[\s\S]*?<\/svg>/i);
  if (!match) return null;
  let svg = match[0];
  // Strip executable elements & event handlers for safe inline SVG rendering
  svg = svg
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, '')
    .replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/javascript:/gi, '')
    .replace(/data:text\/html/gi, '');
  if (!/viewBox=/i.test(svg)) {
    svg = svg.replace(/<svg/i, '<svg viewBox="0 0 800 500"');
  }
  return svg;
}

function shouldAutoSearchWeb(query: string): boolean {
  const q = query.toLowerCase();
  return /\b(latest|today|yesterday|current|recent|news|2025|2026|now|live|price|stock|weather|winner|score|released|update|version)\b/i.test(
    q
  );
}

function computeLightScamSignal(text: string): {
  showBanner: boolean;
  score: number;
  verdict: 'SAFE' | 'CAUTION' | 'SUSPICIOUS' | 'HIGH_RISK' | 'INFO';
  label: string;
} | null {
  const clean = text.trim();
  if (clean.length < 8) return null;
  const looksSecurityRelated =
    /(scam|phish|otp|upi|kyc|collect|http:\/\/|https:\/\/|bit\.ly|\.xyz|fraud|suspicious|apk|customs|lottery|prize|verify account|bank block)/i.test(
      clean
    );
  if (!looksSecurityRelated) return null;

  let score = 10;
  if (/(otp|cvv|pin|kyc|suspend|blocked|digital arrest|anydesk)/i.test(clean)) score += 35;
  if (/(upi:\/\/|collect|pay.*receive|refund|lottery|prize|cashback)/i.test(clean)) score += 30;
  if (/(bit\.ly|tinyurl|rb\.gy|\.xyz|\.top|\.buzz|\.pw|\.tk|\.apk)/i.test(clean)) score += 30;
  if (/https:\/\/[a-z0-9.-]+\.(gov\.in|nic\.in|edu|ac\.in)/i.test(clean)) score = Math.max(5, score - 25);

  const clamped = Math.min(100, score);
  const verdict =
    clamped >= 70 ? 'HIGH_RISK' : clamped >= 40 ? 'SUSPICIOUS' : clamped >= 25 ? 'CAUTION' : 'SAFE';
  return {
    showBanner: clamped >= 25,
    score: clamped,
    verdict,
    label:
      verdict === 'HIGH_RISK'
        ? 'High Scam Risk'
        : verdict === 'SUSPICIOUS'
          ? 'Suspicious Signals'
          : 'Security Advisory',
  };
}

export function createAssistantRouter(getGenAIClient: () => GoogleGenAI | null): Router {
  const router = Router();

  // 1. Parse uploaded documents (PDF, DOCX, PPTX, DOC, PPT, TXT, MD, CSV, JSON, Code)
  router.post('/parse-file', async (req: Request, res: Response) => {
    try {
      const { fileName, mimeType, base64 } = req.body || {};
      if (!fileName || typeof fileName !== 'string' || !base64 || typeof base64 !== 'string') {
        res.status(400).json({ error: 'File name and file data are required.' });
        return;
      }

      const cleanBase64 = base64.replace(/^data:[^;]+;base64,/, '').trim();
      if (cleanBase64.length > 11_500_000) {
        res.status(400).json({ error: 'File exceeds the 8 MB upload limit.' });
        return;
      }

      const safeName = fileName.replace(/[^\w.\- ()]/g, '_').slice(0, 120);
      const ext = (safeName.split('.').pop() || '').toLowerCase();
      const buf = Buffer.from(cleanBase64, 'base64');

      if (ext === 'pdf' || mimeType === 'application/pdf') {
        res.json({
          name: safeName,
          mimeType: 'application/pdf',
          category: 'pdf',
          sizeBytes: buf.length,
          summaryLabel: `PDF Document (${Math.max(1, Math.round(buf.length / 1024))} KB)`,
          base64: cleanBase64,
        });
        return;
      }

      if (
        ext === 'docx' ||
        mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
      ) {
        const zip = await JSZip.loadAsync(buf);
        const xmlFiles = Object.keys(zip.files)
          .filter((k) => /^word\/(document|header\d+|footer\d+)\.xml$/i.test(k))
          .sort();
        if (xmlFiles.length === 0) {
          res.status(400).json({ error: 'Could not locate readable Word document content inside this .docx file.' });
          return;
        }
        const parts: string[] = [];
        for (const path of xmlFiles) {
          const xml = await zip.files[path].async('string');
          const txt = stripXmlToText(xml);
          if (txt) parts.push(txt);
        }
        const fullText = parts.join('\n\n').slice(0, 45000);
        res.json({
          name: safeName,
          mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
          category: 'document',
          sizeBytes: buf.length,
          summaryLabel: `DOCX (${fullText.length.toLocaleString()} chars extracted)`,
          textContent: fullText || '[Empty Word document]',
        });
        return;
      }

      if (
        ext === 'pptx' ||
        mimeType === 'application/vnd.openxmlformats-officedocument.presentationml.presentation'
      ) {
        const zip = await JSZip.loadAsync(buf);
        const slideFiles = Object.keys(zip.files)
          .filter((k) => /^ppt\/slides\/slide\d+\.xml$/i.test(k))
          .sort((a, b) => {
            const na = Number(a.match(/slide(\d+)\.xml/i)?.[1] || 0);
            const nb = Number(b.match(/slide(\d+)\.xml/i)?.[1] || 0);
            return na - nb;
          });
        if (slideFiles.length === 0) {
          res.status(400).json({ error: 'No readable slides were found inside this .pptx file.' });
          return;
        }
        const slidesText: string[] = [];
        for (const sPath of slideFiles) {
          const slideNum = sPath.match(/slide(\d+)\.xml/i)?.[1] || '?';
          const xml = await zip.files[sPath].async('string');
          const txt = stripXmlToText(xml);
          if (txt) {
            slidesText.push(`[Slide ${slideNum}]\n${txt}`);
          }
        }
        const fullText = slidesText.join('\n\n').slice(0, 45000);
        res.json({
          name: safeName,
          mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
          category: 'document',
          sizeBytes: buf.length,
          summaryLabel: `PPTX (${slideFiles.length} slides extracted)`,
          textContent: fullText || '[Presentation slides contain no text nodes]',
        });
        return;
      }

      if (ext === 'doc' || ext === 'ppt') {
        const extracted = extractReadableStringsFromLegacyBinary(buf);
        res.json({
          name: safeName,
          mimeType: mimeType || 'application/octet-stream',
          category: 'document',
          sizeBytes: buf.length,
          summaryLabel: extracted
            ? `${ext.toUpperCase()} (${extracted.length.toLocaleString()} chars extracted)`
            : `${ext.toUpperCase()} (Binary layout)`,
          textContent:
            extracted ||
            `Legacy binary .${ext} file uploaded (${safeName}). Please save/export as .pdf, .docx, or .pptx if full formatting is required.`,
        });
        return;
      }

      const textExts = new Set([
        'txt', 'md', 'csv', 'json', 'log', 'xml', 'yaml', 'yml',
        'js', 'ts', 'tsx', 'jsx', 'py', 'java', 'c', 'cpp', 'html', 'css', 'sql',
      ]);
      if (textExts.has(ext) || String(mimeType || '').startsWith('text/')) {
        const decoded = buf.toString('utf8').slice(0, 45000);
        res.json({
          name: safeName,
          mimeType: mimeType || 'text/plain',
          category: 'document',
          sizeBytes: buf.length,
          summaryLabel: `${ext.toUpperCase() || 'TEXT'} (${decoded.split('\n').length} lines)`,
          textContent: decoded,
        });
        return;
      }

      res.status(400).json({
        error: `Unsupported file type ".${ext}". Supported formats: PDF, DOCX, DOC, PPTX, PPT, TXT, CSV, JSON, MD, code files, and PNG/JPG/WEBP images.`,
      });
    } catch (err: any) {
      console.error('Assistant parse-file error:', err);
      res.status(500).json({
        error: err?.message || 'Unable to read the uploaded file. Please try another file.',
      });
    }
  });

  // 2. Streaming ChatGPT-style Assistant (All topics, Coding, Math, Follow-ups, Web Search, Vision, PDFs & Docs)
  router.post('/chat', async (req: Request, res: Response) => {
    const ai = getGenAIClient();
    if (!ai) {
      res.status(503).json({
        error: 'CyberShield AI Assistant requires GEMINI_API_KEY configured on the server.',
      });
      return;
    }

    const {
      message,
      history,
      language,
      useWebSearch,
      attachments,
      responseLength,
    } = req.body || {};

    const cleanMessage = typeof message === 'string' ? message.trim() : '';
    const safeAttachments: AttachmentInput[] = Array.isArray(attachments)
      ? attachments.slice(0, 5).filter((a) => a && typeof a.name === 'string')
      : [];

    if (!cleanMessage && safeAttachments.length === 0) {
      res.status(400).json({ error: 'Please enter a message or attach a file/image.' });
      return;
    }

    if (cleanMessage.length > 16000) {
      res.status(400).json({ error: 'Prompt exceeds 16,000 characters.' });
      return;
    }

    // Configure SSE response stream
    res.setHeader('Content-Type', 'text/event-stream; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.flushHeaders?.();

    let clientDisconnected = false;
    res.on('close', () => {
      if (!res.writableFinished) {
        clientDisconnected = true;
      }
    });

    const writeEvent = (payload: Record<string, any>) => {
      if (clientDisconnected || res.writableEnded) return;
      res.write(`data: ${JSON.stringify(payload)}\n\n`);
    };

    try {
      const requestedLang =
        typeof language === 'string' && language.trim() ? language.trim() : 'auto';
      const detectedUserLang = cleanMessage
        ? detectLanguageFromText(cleanMessage, requestedLang === 'auto' ? 'en' : requestedLang)
        : getLanguageInfo(requestedLang === 'auto' ? 'en' : requestedLang, 'high');

      const enableWebSearch =
        useWebSearch === true || (useWebSearch !== false && shouldAutoSearchWeb(cleanMessage));

      const safeHistory: HistoryInput[] = Array.isArray(history)
        ? history
            .slice(-14)
            .filter(
              (m: any) =>
                m &&
                (m.role === 'user' || m.role === 'assistant') &&
                typeof m.text === 'string' &&
                m.text.trim().length > 0
            )
            .map((m: any) => ({
              role: m.role === 'assistant' ? 'assistant' : 'user',
              text: m.text.trim().slice(0, 3500),
            }))
        : [];

      const langInstruction =
        requestedLang && requestedLang !== 'auto'
          ? `Preferred response language is "${requestedLang}", unless the user's latest message explicitly uses another language—in which case mirror the user's latest language accurately.`
          : `Automatically detect the user's language and respond fluently in that exact same language and script.`;

      const lengthNote =
        responseLength === 'concise'
          ? 'Keep explanations crisp and brief unless asked for depth.'
          : responseLength === 'detailed'
            ? 'Provide thorough, well-structured explanations with clear headings and examples.'
            : 'Match response length naturally to the question (concise for quick lookups, detailed for coding, math derivations, explanations, or document summaries).';

      const systemInstruction = `You are CyberShield AI Assistant — an intelligent, fast, versatile ChatGPT-grade AI assistant built with deep cybersecurity awareness.

${langInstruction}
${lengthNote}

CORE CAPABILITIES:
1. Answer ANY question accurately across general knowledge, science, coding/debugging (provide clean fenced Markdown code blocks like \`\`\`python or \`\`\`ts), step-by-step math calculations, writing, summarizing, explanations, and cybersecurity.
2. When analyzing uploaded photos, screenshots, diagrams, or documents (PDF, DOCX, PPTX, TXT):
   - Examine every detail carefully (labels, numbers, UI elements, architecture flow, tables, text).
   - Answer user questions strictly based on what appears in the file/image and explain diagrams or data clearly.
   - If the user asks about scam/phishing risk in an SMS/UPI/email/website screenshot, call out specific red flags AND concrete protection steps.
3. Understand conversation history and follow-up questions seamlessly without repeating prior responses verbatim.
4. Formatting: Use clean Markdown (headings, bullet lists, tables, and fenced code blocks with language identifiers).
5. Honesty: Never fabricate URLs, statistics, or unseen file details. When web search grounding is active, cite accurate grounded information.`;

      // Build structured multi-turn contents array
      const contents: Array<{ role: 'user' | 'model'; parts: any[] }> = safeHistory.map((h) => ({
        role: h.role === 'assistant' ? 'model' : 'user',
        parts: [{ text: h.text }],
      }));

      const currentParts: any[] = [];
      const docContexts: string[] = [];

      for (const att of safeAttachments) {
        if (att.category === 'image' && att.base64) {
          const cleanB64 = att.base64.replace(/^data:[^;]+;base64,/, '').trim();
          const mime = /^image\/(png|jpeg|jpg|webp|gif)$/i.test(att.mimeType)
            ? att.mimeType.toLowerCase() === 'image/jpg'
              ? 'image/jpeg'
              : att.mimeType.toLowerCase()
            : 'image/png';
          currentParts.push({ inlineData: { mimeType: mime, data: cleanB64 } });
        } else if (att.category === 'pdf' && att.base64) {
          const cleanB64 = att.base64.replace(/^data:[^;]+;base64,/, '').trim();
          currentParts.push({ inlineData: { mimeType: 'application/pdf', data: cleanB64 } });
          docContexts.push(`[Attached PDF File: ${att.name}]`);
        } else if (att.textContent) {
          docContexts.push(
            `[Attached File: ${att.name} (${att.mimeType})]\n---\n${att.textContent.slice(0, 32000)}\n---`
          );
        }
      }

      const defaultPrompt = safeAttachments.some((a) => a.category === 'image')
        ? 'Examine this image carefully, describe any diagrams/text/details, and check for any issues or cybersecurity risks if relevant.'
        : safeAttachments.length > 0
          ? 'Read and summarize this uploaded file clearly, highlighting key points and actionable insights.'
          : '';

      const combinedPrompt = [
        ...docContexts,
        cleanMessage || defaultPrompt,
      ]
        .filter(Boolean)
        .join('\n\n');

      currentParts.push({ text: combinedPrompt });
      contents.push({ role: 'user', parts: currentParts });

      if (enableWebSearch) {
        writeEvent({ type: 'status', text: 'Searching live web sources...' });
      }

      const config: Record<string, any> = {
        systemInstruction,
        thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      };
      if (enableWebSearch) {
        config.tools = [{ googleSearch: {} }];
      }

      const runStreamWithModel = async (modelName: 'gemini-4-hydrogen' | 'gemini-3.5-flash-lite') => {
        const modelConfig =
          modelName === 'gemini-3.5-flash-lite'
            ? {
                systemInstruction,
                thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
                ...(enableWebSearch ? { tools: [{ googleSearch: {} }] } : {}),
              }
            : config;

        const streamResp = await ai.models.generateContentStream({
          model: modelName,
          contents,
          config: modelConfig,
        });

        let fullText = '';
        let lastMetadata: any = null;

        for await (const chunk of streamResp) {
          if (clientDisconnected) break;
          const delta = chunk.text || '';
          if (delta) {
            fullText += delta;
            writeEvent({ type: 'delta', text: delta });
          }
          if (chunk.candidates?.[0]?.groundingMetadata) {
            lastMetadata = chunk.candidates[0].groundingMetadata;
          }
        }
        return { fullText, groundingMetadata: lastMetadata };
      };

      let result: { fullText: string; groundingMetadata: any } | null = null;
      const candidateModels: Array<'gemini-4-hydrogen' | 'gemini-3.5-flash-lite'> = [
        'gemini-4-hydrogen',
        'gemini-3.5-flash-lite',
      ];
      let lastErr: any = null;

      for (const m of candidateModels) {
        if (clientDisconnected) break;
        try {
          result = await runStreamWithModel(m);
          if (result.fullText.trim()) break;
        } catch (err: any) {
          lastErr = err;
          const msg = String(err?.message || '');
          const code = typeof err?.status === 'number' ? err.status : 0;
          const recoverable =
            code === 429 ||
            code === 500 ||
            code === 502 ||
            code === 503 ||
            code === 504 ||
            /429|503|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand|overloaded/i.test(msg);
          if (!recoverable) throw err;
        }
      }

      if (clientDisconnected) {
        if (!res.writableEnded) res.end();
        return;
      }

      if (!result || !result.fullText.trim()) {
        throw lastErr || new Error('The AI model returned an empty response. Please try again.');
      }

      // Extract web search citations if returned
      const rawChunks = result.groundingMetadata?.groundingChunks || [];
      const sourcesMap = new Map<string, { title: string; uri: string }>();
      for (const ch of rawChunks) {
        const uri = ch?.web?.uri;
        if (typeof uri === 'string' && /^https?:\/\//i.test(uri)) {
          sourcesMap.set(uri, {
            title: String(ch?.web?.title || uri).trim(),
            uri,
          });
        }
      }
      const sources = Array.from(sourcesMap.values()).slice(0, 6);
      if (sources.length > 0) {
        writeEvent({ type: 'sources', sources });
      }

      // Optional smart follow-ups + lightweight security alert if user pasted scam-like text
      const riskBanner = computeLightScamSignal(cleanMessage);
      const replyPreview = result.fullText.slice(0, 500);
      let followUps: string[] = [];
      try {
        const fupRes = await ai.models.generateContent({
          model: 'gemini-3.5-flash-lite',
          contents: `Based on this Q&A, suggest 3 short natural follow-up prompts (under 9 words each) in language "${detectedUserLang.code}".\nUser: ${cleanMessage.slice(0, 300)}\nAssistant: ${replyPreview}`,
          config: {
            thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                suggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['suggestions'],
            },
          },
        });
        const parsedFup = JSON.parse((fupRes.text ?? '{}').trim());
        if (Array.isArray(parsedFup.suggestions)) {
          followUps = parsedFup.suggestions
            .filter((s: unknown): s is string => typeof s === 'string' && s.trim().length > 0)
            .slice(0, 3);
        }
      } catch {
        followUps = [];
      }

      writeEvent({
        type: 'done',
        detectedLanguage: detectedUserLang,
        riskBanner,
        followUps,
        usedWebSearch: enableWebSearch,
      });
      res.end();
    } catch (err: any) {
      console.error('Assistant streaming error:', err);
      const rawMsg = String(err?.message || 'Unable to generate AI response.');
      writeEvent({
        type: 'error',
        error: rawMsg.slice(0, 260),
      });
      if (!res.writableEnded) res.end();
    }
  });

  // 3. AI Vector Visual / Diagram Studio (Generate & Modify custom SVG visuals/diagrams with Gemini 4 Hydrogen)
  router.post('/visual', async (req: Request, res: Response) => {
    try {
      const ai = getGenAIClient();
      if (!ai) {
        res.status(503).json({
          error: 'Visual Studio requires GEMINI_API_KEY configured on the server.',
        });
        return;
      }

      const { prompt, currentSvg } = req.body || {};
      const cleanPrompt = typeof prompt === 'string' ? prompt.trim() : '';
      if (!cleanPrompt) {
        res.status(400).json({ error: 'Please describe the visual or modification to create.' });
        return;
      }

      const hasExisting = typeof currentSvg === 'string' && currentSvg.includes('<svg');
      const taskInstruction = hasExisting
        ? `Modify the following SVG artwork according to the user's request while keeping clean composition and crisp contrast.\nExisting SVG:\n${currentSvg.slice(0, 24000)}\n\nModification request: ${cleanPrompt}`
        : `Create an attractive, crisp, detailed 2D/3D-styled vector SVG illustration or diagram for this prompt: "${cleanPrompt}"`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: taskInstruction,
        config: {
          systemInstruction:
            'You are an expert vector illustrator and technical diagrammer. Return valid JSON containing title, description, and a self-contained <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500"> string with rich gradients, clean shapes, legible typography, and zero <script> or external references.',
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              description: { type: Type.STRING },
              svg: { type: Type.STRING },
            },
            required: ['title', 'description', 'svg'],
          },
        },
      });

      const parsed = JSON.parse((response.text ?? '{}').trim());
      const safeSvg = sanitizeSvgMarkup(String(parsed.svg || ''));
      if (!safeSvg) {
        res.status(502).json({ error: 'Could not produce a valid visual graphic. Please refine your prompt.' });
        return;
      }

      res.json({
        title: String(parsed.title || 'AI Visual Graphic').trim(),
        description: String(parsed.description || '').trim(),
        svg: safeSvg,
      });
    } catch (err: any) {
      console.error('Assistant visual error:', err);
      res.status(500).json({
        error: err?.message || 'Unable to generate visual right now. Please try again.',
      });
    }
  });

  return router;
}
