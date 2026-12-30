import express, { Request, Response } from 'express';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';
import dotenv from 'dotenv';
import {
  analyzeMessageHybrid,
  type AbsentIndicatorCheck,
  type ScoreBreakdown,
  type ScoreIndicatorContribution,
} from './scamEngine';
import { analyzeUrlsInText } from './urlAnalyzer';
import {
  detectLanguageFromText,
  getLanguageInfo,
  getLocalizedScamCopy,
} from './languageUtils';
import { getPaginatedAwarenessVideos } from './awarenessVideosCatalog';
import { parseQrPayload } from '../src/utils/qrPayloadParser';
import { createAssistantRouter } from './assistantRoutes';

dotenv.config();

export const app = express();

// Enable standard CORS for all requests & preflight OPTIONS
app.use((req: Request, res: Response, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }
  next();
});


app.use(express.json({ limit: '14mb' }));

// API root descriptor
const getApiKey = () => {
  return (
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.API_KEY ||
    process.env.VITE_GEMINI_API_KEY
  );
};

app.get('/api', (_req: Request, res: Response) => {
  res.json({
    status: 'ok',
    service: 'CyberShield API Engine',
    version: '1.0.0',
    geminiConfigured: Boolean(getApiKey()),
    endpoints: [
      '/api/health',
      '/api/scan',
      '/api/cyber-assistant',
      '/api/assistant/chat',
      '/api/assistant/parse-file',
      '/api/assistant/visual',
      '/api/analyze-qr',
      '/api/check-phone',
      '/api/check-upi',
      '/api/scan-screenshot',
      '/api/recommend',
      '/api/tts',
      '/api/transcribe',
      '/api/awareness-videos',
    ],
  });
});

// Health check endpoint
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    geminiConfigured: Boolean(getApiKey()),
    service: 'CyberShield API Engine',
  });
});

// Paginated Cybersecurity Awareness Videos Endpoint (Infinite Scroll + Duplicate Filtering)
app.get('/api/awareness-videos', (req: Request, res: Response) => {
  try {
    const rawCursor = Number(req.query.cursor);
    const rawLimit = Number(req.query.limit);
    const rawExclude = typeof req.query.excludeIds === 'string' ? req.query.excludeIds : '';
    const excludeIds = rawExclude
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = getPaginatedAwarenessVideos({
      cursor: Number.isFinite(rawCursor) ? rawCursor : 0,
      limit: Number.isFinite(rawLimit) && rawLimit > 0 ? rawLimit : 5,
      excludeIds,
    });

    res.json(payload);
  } catch (err: any) {
    console.error('Awareness videos fetch error:', err);
    res.status(500).json({ error: 'Failed to load awareness videos.' });
  }
});

// Shared GoogleGenAI client singleton for connection reuse & low latency
let cachedGenAiClient: GoogleGenAI | null = null;
let cachedGenAiKey: string | undefined;
let cachedTtsGenAiClient: GoogleGenAI | null = null;
let cachedTtsGenAiKey: string | undefined;
let hydrogenQuotaCooldownUntil = 0;

const getGenAIClient = () => {
  const apiKey = getApiKey();
  if (!apiKey) {
    return null;
  }
  if (!cachedGenAiClient || cachedGenAiKey !== apiKey) {
    cachedGenAiKey = apiKey;
    cachedGenAiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedGenAiClient;
};

app.use('/api/assistant', createAssistantRouter(getGenAIClient));

// Dedicated v1beta client for Gemini Speech Generation (speechMetadata/speechConfig require v1beta)
const getTtsGenAIClient = () => {
  const apiKey = getApiKey();
  if (!apiKey) {
    return null;
  }
  if (!cachedTtsGenAiClient || cachedTtsGenAiKey !== apiKey) {
    cachedTtsGenAiKey = apiKey;
    cachedTtsGenAiClient = new GoogleGenAI({
      apiKey,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return cachedTtsGenAiClient;
};

// Scam Analysis Endpoint (Auto-detects any language or uses requested language)
app.post('/api/scan', async (req: Request, res: Response) => {
  try {
    const { content, contentType, sender, language, fallbackLanguage, scamCategoryHint } = req.body || {};
    const requestedLang = typeof language === 'string' && language.trim() ? language.trim() : 'auto';
    const fbLang =
      typeof fallbackLanguage === 'string' && fallbackLanguage.trim()
        ? fallbackLanguage.trim()
        : 'en';
    const ALLOWED_CATEGORY_HINTS = new Set(['auto', 'social', 'payments', 'jobs', 'banking', 'links', 'calls', 'gaming']);
    const rawCategoryHint =
      typeof scamCategoryHint === 'string' && scamCategoryHint.trim()
        ? scamCategoryHint.trim().toLowerCase()
        : undefined;
    const safeCategoryHint =
      rawCategoryHint && ALLOWED_CATEGORY_HINTS.has(rawCategoryHint) ? rawCategoryHint : undefined;

    const validationErrors: Record<'en' | 'kn' | 'hi', { empty: string; tooLong: string }> = {
      en: {
        empty: 'Please provide content to analyze.',
        tooLong: 'Content exceeds maximum allowable length of 10,000 characters.',
      },
      kn: {
        empty: 'ದಯವಿಟ್ಟು ವಿಶ್ಲೇಷಿಸಲು ಸಂದೇಶ ಅಥವಾ URL ಒದಗಿಸಿ.',
        tooLong: 'ವಿಷಯವು ಗರಿಷ್ಠ 10,000 ಅಕ್ಷರಗಳ ಮಿತಿಯನ್ನು ಮೀರಿದೆ.',
      },
      hi: {
        empty: 'कृपया विश्लेषण के लिए संदेश या URL प्रदान करें।',
        tooLong: 'सामग्री 10,000 अक्षरों की अधिकतम सीमा से अधिक है।',
      },
    };
    const errKey = fbLang === 'kn' || fbLang === 'hi' ? fbLang : 'en';

    if (!content || typeof content !== 'string' || content.trim().length === 0) {
      res.status(400).json({ error: validationErrors[errKey].empty });
      return;
    }

    if (content.length > 10000) {
      res.status(400).json({ error: validationErrors[errKey].tooLong });
      return;
    }

    const ai = getGenAIClient();

    const analysisResult = await analyzeMessageHybrid({
      content,
      contentType,
      sender,
      language: requestedLang,
      fallbackLanguage: fbLang,
      scamCategoryHint: safeCategoryHint,
      aiClient: ai,
    });

    res.json(analysisResult);
  } catch (error: any) {
    console.error('Scam analysis error:', error);
    res.status(500).json({
      error: error?.message || 'Failed to analyze content. Please try again.',
    });
  }
});

// Phone Number Checker Endpoint (evidence-based format, carrier/prefix & spam pattern audit)
app.post('/api/check-phone', async (req: Request, res: Response) => {
  try {
    const { phoneNumber, contextNote, language, fallbackLanguage } = req.body || {};
    const reqLang = typeof language === 'string' && language.trim() ? language.trim() : 'auto';
    const fbLang = typeof fallbackLanguage === 'string' && fallbackLanguage.trim() ? fallbackLanguage.trim() : 'en';
    const detectedLangInfo =
      reqLang === 'auto'
        ? detectLanguageFromText(typeof contextNote === 'string' ? contextNote : '', fbLang)
        : getLanguageInfo(reqLang, 'high');
    const localCopy = getLocalizedScamCopy(detectedLangInfo.code);

    if (!phoneNumber || typeof phoneNumber !== 'string' || !phoneNumber.trim()) {
      res.status(400).json({ error: 'Please enter a phone or mobile number to check.' });
      return;
    }

    const raw = phoneNumber.trim();
    const cleaned = raw.replace(/[\s\-().]/g, '');
    const digitsOnly = cleaned.replace(/^\+/, '');

    if (!/^\+?\d{7,15}$/.test(cleaned) || digitsOnly.length < 7 || digitsOnly.length > 15) {
      res.json({
        verdict: 'Suspicious',
        riskScore: 52,
        confidence: 88,
        summary:
          'This number does not follow standard domestic or international E.164 phone numbering rules.',
        whySuspicious: [
          'Malformed or non-standard digit count compared to genuine telecom assignments.',
          'Spoofed caller IDs or fake shortcodes in scam texts often contain irregular lengths or symbols.',
        ],
        warningSigns: ['Non-standard telephone digit structure'],
        safeIndicators: [],
        safetySuggestions: [
          'Verify the caller or sender number against the official company website or app.',
          'Do not return missed calls from unfamiliar international or malformed numbers.',
        ],
        details: {
          input: raw,
          normalized: cleaned,
          formatStatus: 'Non-standard Format',
          evidenceBasis: 'Telecom Numbering & Format Inspection',
        },
        disclaimer:
          'Format and risk-pattern audit only. Irregular formatting does not alone prove fraud; confirm via official channels.',
      });
      return;
    }

    const warningSigns: string[] = [];
    const whySuspicious: string[] = [];
    const safeIndicators: string[] = [];
    let score = 8;

    const isIndia10 = /^(\+91|91)?[6-9]\d{9}$/.test(cleaned);
    const isTollFreeIndia = /^1800\d{6,7}$/.test(digitsOnly);
    const isEmergency1930 = digitsOnly === '1930' || digitsOnly === '112';
    const isRepeatingPattern = /^(\d)\1{6,}$/.test(digitsOnly.slice(-8));
    const isSequential = /0123456|1234567|2345678|3456789|9876543/.test(digitsOnly);
    const highRiskVoipPrefixes = ['+92', '+234', '+880', '+371', '+881', '+882', '+252', '+263'];
    const matchedIntlPrefix = highRiskVoipPrefixes.find((p) => cleaned.startsWith(p));

    if (isEmergency1930 || isTollFreeIndia) {
      safeIndicators.push('Matches standard toll-free or national helpline numbering structure.');
      score = 4;
    } else if (isIndia10) {
      safeIndicators.push('Valid 10-digit Indian mobile number allocation format (starts with 6–9).');
    } else if (cleaned.startsWith('+')) {
      safeIndicators.push('Valid international E.164 numbering format.');
    }

    if (isRepeatingPattern || isSequential) {
      score += 48;
      warningSigns.push('Artificial repeating or sequential digit pattern detected.');
      whySuspicious.push('Placeholder, spoofed, or disposable virtual numbers often show synthetic digit sequences.');
    }

    if (matchedIntlPrefix) {
      score += 45;
      warningSigns.push(`International prefix (${matchedIntlPrefix}) frequently abused in cross-border impersonation calls.`);
      whySuspicious.push(
        `Domestic banks, couriers, and government offices do not contact local users from ${matchedIntlPrefix} numbers.`
      );
    }

    if (typeof contextNote === 'string' && contextNote.trim()) {
      const ctxLower = contextNote.toLowerCase();
      if (/(kyc|otp|pin|block|suspend|lottery|prize|customs|police|arrest|refund|apk|anydesk)/i.test(ctxLower)) {
        score += 40;
        warningSigns.push('Associated call/message context mentions urgent financial, OTP, or authority threats.');
        whySuspicious.push('Legitimate support teams never demand OTPs, remote access apps, or urgent payments over a call.');
      }
    }

    // Optional AI context nuance & multilingual localization when GEMINI_API_KEY is available
    const ai = getGenAIClient();
    let localizedSummary: string | undefined;
    let localizedWhy: string[] | undefined;
    let localizedWarnings: string[] | undefined;
    let localizedSafe: string[] | undefined;
    let localizedSuggestions: string[] | undefined;
    let localizedVerdictLabel: string | undefined;

    const clampedScore = Math.max(0, Math.min(100, score));
    const verdict =
      clampedScore >= 70 ? 'High Risk' : clampedScore >= 30 ? 'Suspicious' : 'Safe Indicators';

    if (warningSigns.length === 0) {
      safeIndicators.push(
        'No spam keywords, synthetic digit patterns, or high-risk impersonation indicators detected in this check.'
      );
    }

    const baseWhy =
      whySuspicious.length > 0
        ? whySuspicious
        : ['No fraudulent indicators detected in the provided phone number or context.'];
    const baseSummary =
      verdict === 'High Risk'
        ? 'Strong suspicious indicators were detected based on number prefix/pattern and reported caller behavior.'
        : verdict === 'Suspicious'
          ? 'Unusual numbering or prefix indicators were noticed; verify the caller independently before responding.'
          : 'Number format appears valid with no suspicious indicators found. Always verify unexpected callers independently.';
    const baseSuggestions =
      verdict === 'Safe Indicators'
        ? [
            'Even valid-looking numbers can be spoofed; confirm sensitive requests via your bank’s official app.',
            'Never share OTPs, ATM PINs, or UPI PINs over a phone call.',
          ]
        : [
            'Do not share OTPs, PINs, or personal ID numbers with this caller.',
            'Block the number and report suspected scam calls on Chakshu (sancharsaathi.gov.in) or 1930.',
          ];

    if (ai && (detectedLangInfo.code !== 'en' || (typeof contextNote === 'string' && contextNote.trim().length > 4))) {
      try {
        const langDesc = `${detectedLangInfo.name} (${detectedLangInfo.nativeName})`;
        const aiRes = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Assess and present this phone verification in simple ${langDesc}.
Phone: ${raw}
Context: ${contextNote || 'None provided'}
Current Verdict: ${verdict} (${clampedScore}/100)
Summary: ${baseSummary}
Why: ${JSON.stringify(baseWhy)}
Warnings: ${JSON.stringify(warningSigns)}
Safe Indicators: ${JSON.stringify(safeIndicators)}
Suggestions: ${JSON.stringify(baseSuggestions)}
Rule: NEVER accuse an unverified phone number of fraud without concrete indicators. Output strictly in ${langDesc}.`,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                verdictLabel: { type: Type.STRING },
                summary: { type: Type.STRING },
                whySuspicious: { type: Type.ARRAY, items: { type: Type.STRING } },
                warningSigns: { type: Type.ARRAY, items: { type: Type.STRING } },
                safeIndicators: { type: Type.ARRAY, items: { type: Type.STRING } },
                safetySuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
            },
          },
        });
        const parsed = JSON.parse((aiRes.text ?? '{}').trim());
        if (parsed.summary) localizedSummary = String(parsed.summary);
        if (parsed.verdictLabel) localizedVerdictLabel = String(parsed.verdictLabel);
        if (Array.isArray(parsed.whySuspicious) && parsed.whySuspicious.length) localizedWhy = parsed.whySuspicious;
        if (Array.isArray(parsed.warningSigns) && warningSigns.length) localizedWarnings = parsed.warningSigns;
        if (Array.isArray(parsed.safeIndicators) && safeIndicators.length) localizedSafe = parsed.safeIndicators;
        if (Array.isArray(parsed.safetySuggestions) && parsed.safetySuggestions.length) localizedSuggestions = parsed.safetySuggestions;
      } catch {
        // Keep deterministic telecom checks if AI localization fails
      }
    }

    const fallbackVerdictLabel =
      verdict === 'High Risk'
        ? localCopy.verdicts.highRisk
        : verdict === 'Suspicious'
        ? localCopy.verdicts.suspicious
        : localCopy.verdicts.safeIndicators;

    res.json({
      verdict,
      riskScore: clampedScore,
      confidence: warningSigns.length > 0 ? 86 : 74,
      summary: localizedSummary || baseSummary,
      whySuspicious: localizedWhy || baseWhy,
      warningSigns: localizedWarnings || warningSigns,
      safeIndicators: localizedSafe || safeIndicators,
      safetySuggestions: localizedSuggestions || baseSuggestions,
      detectedLanguage: detectedLangInfo,
      localizedLabels: {
        ...localCopy.labels,
        verdictLabel: localizedVerdictLabel || fallbackVerdictLabel,
      },
      details: {
        input: raw,
        normalized: cleaned,
        formatStatus: isIndia10
          ? 'Valid 10-Digit Mobile (IN)'
          : isTollFreeIndia
            ? 'Toll-Free Format'
            : cleaned.startsWith('+')
              ? 'International E.164'
              : 'Standard Numeric Format',
        evidenceBasis: 'Numbering Structure, Prefix & Context Rules',
      },
      disclaimer: localCopy.disclaimer,
    });
  } catch (error: any) {
    console.error('Phone check error:', error);
    res.status(500).json({ error: error?.message || 'Failed to check phone number.' });
  }
});

// UPI Fraud Checker Endpoint (VPA syntax, full UPI URI param inspection, PSP handles & payment-collection scam heuristics)
app.post('/api/check-upi', async (req: Request, res: Response) => {
  try {
    const { upiId, contextNote, language, fallbackLanguage } = req.body || {};
    const reqLang = typeof language === 'string' && language.trim() ? language.trim() : 'auto';
    const fbLang = typeof fallbackLanguage === 'string' && fallbackLanguage.trim() ? fallbackLanguage.trim() : 'en';
    const rawContext = typeof contextNote === 'string' ? contextNote.trim() : '';

    // Parse full upi:// URI if present (handles upi://pay, upi://collect, upi://mandate)
    let uriScheme = '';
    let uriAction = '';
    let parsedPa = '';
    let parsedPn = '';
    let parsedAm = '';
    let parsedTn = '';
    let parsedUrl = '';
    const isUpiUri = /^upi:\/\/(pay|collect|mandate)/i.test(rawContext || String(upiId || ''));
    const uriToParse = /^upi:\/\//i.test(rawContext)
      ? rawContext
      : /^upi:\/\//i.test(String(upiId || ''))
      ? String(upiId).trim()
      : '';

    if (uriToParse) {
      const schemeMatch = uriToParse.match(/^upi:\/\/([a-z]+)/i);
      uriScheme = 'upi://';
      uriAction = (schemeMatch?.[1] || 'pay').toLowerCase();
      const qIdx = uriToParse.indexOf('?');
      if (qIdx >= 0) {
        const params = new URLSearchParams(uriToParse.slice(qIdx + 1));
        parsedPa = (params.get('pa') || '').trim();
        parsedPn = (params.get('pn') || '').trim();
        parsedAm = (params.get('am') || '').trim();
        parsedTn = (params.get('tn') || params.get('tr') || '').trim();
        parsedUrl = (params.get('url') || '').trim();
      }
    }

    const decodedTextForLang = [parsedPn, parsedTn, rawContext.replace(/[+&]/g, ' ')].filter(Boolean).join(' ');
    const detectedLangInfo =
      reqLang === 'auto'
        ? detectLanguageFromText(decodedTextForLang, fbLang)
        : getLanguageInfo(reqLang, 'high');
    const localCopy = getLocalizedScamCopy(detectedLangInfo.code);

    const candidateUpi = (parsedPa || (typeof upiId === 'string' ? upiId : '')).trim();
    if (!candidateUpi) {
      res.status(400).json({ error: 'Please enter a UPI ID (e.g. name@okaxis) or valid UPI QR URI to inspect.' });
      return;
    }

    const raw = candidateUpi;
    const normalized = raw.toLowerCase();
    const vpaRegex = /^[a-z0-9.\-_]{2,64}@[a-z0-9]{2,32}$/;

    if (!vpaRegex.test(normalized)) {
      const invalidBreakdown: ScoreBreakdown = {
        finalScore: 58,
        maxPossibleScore: 100,
        ruleScore: 58,
        aiScore: null,
        ruleWeightPercent: 100,
        aiWeightPercent: 0,
        isMultiVectorCritical: false,
        reachedMaxScore: false,
        summary: 'Scored 58/100 because the address fails standard NPCI VPA syntax (username@bankhandle); not 100/100 because no collect trap or confirmed phishing URL was present.',
        calculationNote: 'Invalid VPA Syntax Threshold = 58/100',
        detectedIndicators: [
          {
            id: 'invalid_vpa_syntax',
            label: 'Invalid UPI VPA Format',
            impact: 58,
            impactType: 'floor',
            detail: 'Address does not match standard identifier@psp format.',
            matchedEvidence: raw,
          },
        ],
        dampeners: [],
        absentIndicators: [
          { id: 'upi_collect_trap', label: localCopy.scoreTransparency.checks.upi_collect_trap },
          { id: 'url_phishing', label: localCopy.scoreTransparency.checks.url_phishing },
          { id: 'lure_advance_fee', label: localCopy.scoreTransparency.checks.lure_advance_fee },
        ],
        labels: localCopy.scoreTransparency.labels,
      };
      res.json({
        verdict: 'Suspicious',
        detailedRiskLevel: 'MEDIUM RISK',
        riskScore: 58,
        confidence: 92,
        category: 'Invalid UPI Payment Address',
        summary: 'Invalid UPI Virtual Payment Address (VPA) syntax.',
        whySuspicious: [
          'Genuine UPI IDs follow the format username@bankhandle without spaces, URLs, or special characters.',
          'Scammers sometimes disguise phishing handles or malformed QR payment tags to mislead payers.',
        ],
        warningSigns: ['Invalid VPA format (expected identifier@psp)'],
        safeIndicators: [],
        safetySuggestions: [
          'Do not scan or pay to malformed UPI addresses; verify the official merchant QR inside a trusted app.',
          'Never approve a UPI Collect request expecting to receive money.',
        ],
        detectedLanguage: detectedLangInfo,
        localizedLabels: {
          ...localCopy.labels,
          verdictLabel: localCopy.verdicts.suspicious,
        },
        scoreBreakdown: invalidBreakdown,
        details: {
          'Extracted UPI ID': raw,
          'PSP Handle': 'Invalid',
          'Handle Verification': 'Syntax Error',
          ...(parsedPn ? { 'Payee Name': parsedPn } : {}),
          ...(parsedAm ? { Amount: `₹${parsedAm}` } : {}),
          ...(parsedTn ? { 'Payment Note': parsedTn } : {}),
        },
        disclaimer: localCopy.disclaimer,
      });
      return;
    }

    const [localPart, handle] = normalized.split('@');
    const knownHandles = new Set([
      'oksbi', 'okhdfcbank', 'okicici', 'okaxis', 'ybl', 'ibl', 'axl', 'paytm',
      'ptyes', 'ptsbi', 'pthdfc', 'ptaxis', 'sbi', 'upi', 'icici', 'hdfcbank',
      'axisbank', 'kotak', 'apl', 'rapl', 'fbl', 'indus', 'yesbank', 'bandhan',
      'federal', 'barodampay', 'mahb', 'cnrb', 'unionbank', 'pnb', 'ikwik',
      'pingpay', 'jio', 'airtel', 'freecharge', 'slice', 'jupiteraxis', 'naviaxis',
      'superyes', 'hdfcbankjd', 'yespay', 'idfcbank', 'postbank', 'cbin', 'sib',
    ]);

    const warningSigns: string[] = [];
    const whySuspicious: string[] = [];
    const suggestionsSet = new Set<string>();
    let score = 6;
    let detectedCategory = 'QR Payment URI';
    const upiContributions: ScoreIndicatorContribution[] = [
      {
        id: 'upi_baseline',
        label: 'Unverified Beneficiary Baseline',
        impact: 6,
        impactType: 'baseline',
        detail: 'Baseline +6 caution score until recipient name is verified inside your UPI app.',
      },
    ];
    let hasMaliciousEmbeddedUrl = false;
    let hasUnverifiedEmbeddedUrl = false;

    const handleRecognized = knownHandles.has(handle);
    if (!handleRecognized) {
      score += 39; // 45/100 -> Medium Risk / Flagged for Verification (never auto-declared safe or critical fraud alone)
      upiContributions.push({
        id: 'unrecognized_psp',
        label: 'Unrecognized / Uncommon UPI PSP Handle',
        impact: 39,
        impactType: 'increase',
        detail: `@${handle} is not among major recognized NPCI banking handles (+39).`,
        matchedEvidence: `@${handle}`,
      });
      warningSigns.push(`Unrecognized or uncommon UPI PSP handle (@${handle}) — requires manual verification.`);
      whySuspicious.push(
        `@${handle} is not among major recognized NPCI banking PSP handles; inspect the verified beneficiary name inside your UPI app before sending any money.`
      );
      suggestionsSet.add(
        `Confirm the exact verified legal recipient name shown inside your UPI app before authorizing payments to @${handle}.`
      );
    }

    const combinedContextLower = [
      localPart,
      parsedPn.toLowerCase(),
      parsedTn.toLowerCase(),
      rawContext.replace(/\+/g, ' ').toLowerCase(),
    ]
      .filter(Boolean)
      .join(' ');

    // 1. Impersonation or scam terms inside UPI local-part or payee name
    const scamKeywords = [
      'kyc', 'refund', 'cashback', 'prize', 'lottery', 'winner', 'reward',
      'helpline', 'customercare', 'support', 'verify', 'unblock', 'collect',
      'customs', 'police', 'rbi', 'pmcare', 'army', 'olx', 'claim', 'bonus',
    ];
    const matchedKeywords = scamKeywords.filter(
      (kw) => localPart.includes(kw) || parsedPn.toLowerCase().includes(kw)
    );
    if (matchedKeywords.length > 0) {
      score += 54;
      upiContributions.push({
        id: 'upi_scam_keywords',
        label: localCopy.scoreTransparency.checks.kyc_impersonation,
        impact: 54,
        impactType: 'increase',
        detail: `Scam/impersonation keywords detected in VPA or payee name (+54).`,
        matchedEvidence: matchedKeywords.join(', '),
      });
      warningSigns.push(
        `Impersonation or scam lure keyword(s) in UPI address/name: ${matchedKeywords.join(', ')}.`
      );
      whySuspicious.push(
        'Legitimate bank refunds, KYC teams, customer support, and prize payouts never ask consumer payments through UPI IDs with terms like "refund", "kyc", "prize", or "support".'
      );
      detectedCategory = matchedKeywords.some((k) => ['prize', 'lottery', 'winner', 'reward', 'bonus', 'claim'].includes(k))
        ? localCopy.categories.scamLottery
        : localCopy.categories.scamUpi;
    }

    // 2. Payment Collection / "Pay or Scan QR to Receive Reward/Money" Trap
    const payToReceiveCue =
      /(?:scan|pay|send|enter\s*(?:your\s*)?(?:upi\s*)?pin|approve|accept).{0,55}(?:receive|get|claim|win|cashback|refund|reward|prize|bonus)/i.test(
        combinedContextLower
      ) ||
      /(?:receive|get|claim|unlock).{0,45}(?:reward|prize|cashback|refund|money|amount|₹|rs).{0,55}(?:pay|scan|pin|approve|send)/i.test(
        combinedContextLower
      ) ||
      (isUpiUri && uriAction === 'collect') ||
      (Boolean(parsedAm && Number(parsedAm) > 0) &&
        /(reward|prize|lottery|winner|cashback|refund|gift|claim|bonus|lucky)/i.test(combinedContextLower));

    if (payToReceiveCue) {
      const prev = score;
      score = Math.max(score + 50, 76);
      upiContributions.push({
        id: 'upi_collect_trap',
        label: localCopy.scoreTransparency.checks.upi_collect_trap,
        impact: score - prev,
        impactType: 'increase',
        detail: `Payment collect or pay-to-receive trap detected (+50 / min floor 76).`,
        matchedEvidence: isUpiUri ? `${uriScheme}${uriAction}` : 'Pay-to-Receive Lure',
      });
      detectedCategory = 'UPI Payment Collection Scam';
      warningSigns.push(
        'Payment collection trap: scanning this QR or approving the UPI request debits your account instead of crediting a reward or refund.'
      );
      whySuspicious.push(
        'In UPI, scanning a payment QR, entering a UPI PIN, or authorizing an amount ALWAYS sends money out of your bank account—you NEVER pay or enter a PIN to receive money or rewards.'
      );
      suggestionsSet.add(
        'Cancel and close the UPI payment screen immediately; you never need to scan a QR code or pay a fee to receive a reward, cashback, or refund.'
      );
      suggestionsSet.add(
        'Block the sender and report this payment trap to Cybercrime Helpline 1930 or cybercrime.gov.in.'
      );
    }

    // 3. Unrealistic lottery / prize promises in UPI transaction notes or payee details
    const prizeInNote = /\b(lottery|lucky\s*draw|kbc|jackpot|bumper\s*prize|won\s*(?:₹|rs\.?)?\s*\d+|reward|prize\s*money|cashback\s*winner)\b/i.test(
      `${parsedPn} ${parsedTn}`
    );
    if (prizeInNote && !payToReceiveCue) {
      const prev = score;
      score = Math.max(score + 48, 74);
      upiContributions.push({
        id: 'upi_prize_note',
        label: localCopy.scoreTransparency.checks.lure_advance_fee,
        impact: score - prev,
        impactType: 'increase',
        detail: `Lottery or prize lure inside UPI note/payee details (+48 / min floor 74).`,
        matchedEvidence: parsedTn || parsedPn,
      });
      detectedCategory = localCopy.categories.scamLottery;
      warningSigns.push(
        'UPI note or payee name promotes an unexpected lottery, prize, or cash reward claim.'
      );
      whySuspicious.push(
        'Fraudsters embed fake prize or reward claims in QR transaction notes to trick victims into authorizing an outgoing payment.'
      );
      suggestionsSet.add(
        'Do not pay processing fees, taxes, or deposits via QR code to claim any unexpected reward or lottery.'
      );
    }

    // 4. Embedded external URL inside UPI &url= parameter
    if (parsedUrl) {
      const embeddedUrlAnalysis = await analyzeUrlsInText(parsedUrl, { skipLiveCheck: false });
      if (embeddedUrlAnalysis.hasMaliciousUrl || embeddedUrlAnalysis.liveThreatDetected) {
        hasMaliciousEmbeddedUrl = true;
        const prev = score;
        score = Math.max(score + 35, 84);
        upiContributions.push({
          id: 'upi_embedded_malicious_url',
          label: localCopy.scoreTransparency.checks.url_phishing,
          impact: score - prev,
          impactType: 'increase',
          detail: `Embedded malicious or phishing URL in &url parameter (+35 / min floor 84).`,
          matchedEvidence: parsedUrl,
        });
        detectedCategory = localCopy.categories.scamPhishingUrl;
        warningSigns.push(`QR payment URI embeds a suspicious or phishing URL (${parsedUrl}).`);
        whySuspicious.push('Attackers attach deceptive merchant or verification links inside UPI QR parameters.');
        suggestionsSet.add('Do not open the embedded website link attached to this UPI QR code.');
      } else if (embeddedUrlAnalysis.hasUnverifiedExternalUrl || embeddedUrlAnalysis.hasShortenedUrl) {
        hasUnverifiedEmbeddedUrl = true;
        const prev = score;
        score = Math.max(score + 20, 44);
        upiContributions.push({
          id: 'upi_embedded_unverified_url',
          label: localCopy.scoreTransparency.checks.url_phishing,
          impact: score - prev,
          impactType: 'increase',
          detail: `Unverified external or shortened URL in &url parameter (+20 / min floor 44).`,
          matchedEvidence: parsedUrl,
        });
        warningSigns.push(`UPI QR contains an unverified external merchant URL (${parsedUrl}).`);
      }
    }

    const clampedScore = Math.max(0, Math.min(100, score));
    const isUnfamiliarHandleOnly = !handleRecognized && matchedKeywords.length === 0 && !payToReceiveCue && !prizeInNote;

    const upiAbsentChecks: AbsentIndicatorCheck[] = [
      handleRecognized
        ? { id: 'unrecognized_psp', label: 'Unrecognized / Uncommon UPI PSP Handle' }
        : null,
      matchedKeywords.length === 0
        ? { id: 'kyc_impersonation', label: localCopy.scoreTransparency.checks.kyc_impersonation }
        : null,
      !payToReceiveCue
        ? { id: 'upi_collect_trap', label: localCopy.scoreTransparency.checks.upi_collect_trap }
        : null,
      !prizeInNote
        ? { id: 'lure_advance_fee', label: localCopy.scoreTransparency.checks.lure_advance_fee }
        : null,
      !hasMaliciousEmbeddedUrl && !hasUnverifiedEmbeddedUrl
        ? { id: 'url_phishing', label: localCopy.scoreTransparency.checks.url_phishing }
        : null,
    ].filter((x): x is AbsentIndicatorCheck => Boolean(x));

    const upiScoreBreakdown: ScoreBreakdown = {
      finalScore: clampedScore,
      maxPossibleScore: 100,
      ruleScore: clampedScore,
      aiScore: null,
      ruleWeightPercent: 100,
      aiWeightPercent: 0,
      isMultiVectorCritical: clampedScore >= 81 && upiContributions.length > 2,
      reachedMaxScore: clampedScore === 100,
      summary:
        clampedScore === 100
          ? 'Reached 100/100 genuinely due to multiple combined high-risk UPI fraud traps hitting the maximum ceiling.'
          : warningSigns.length === 0
            ? `Scored ${clampedScore}/100: Recognized NPCI handle (@${handle}) with valid VPA syntax and zero fraud traps; ${clampedScore}/100 reflects standard unverified-payee baseline caution.`
            : `Scored ${clampedScore}/100 from ${upiContributions.filter((c) => c.impactType !== 'baseline').length} detected UPI risk indicator(s) added onto the +6 baseline; remaining threat checks were absent.`,
      calculationNote: upiContributions
        .map((c) => `${c.label.split(' ')[0]}: +${c.impact}`)
        .join(' · ') + ` -> Final: ${clampedScore}/100`,
      detectedIndicators: upiContributions,
      dampeners: [],
      absentIndicators: upiAbsentChecks,
      labels: localCopy.scoreTransparency.labels,
    };

    const detailedRiskLevel =
      clampedScore >= 81
        ? 'CRITICAL RISK'
        : clampedScore >= 61
        ? 'HIGH RISK'
        : isUnfamiliarHandleOnly
        ? 'UNCERTAIN – NEEDS VERIFICATION'
        : clampedScore >= 41
        ? 'MEDIUM RISK'
        : clampedScore >= 21
        ? 'MODERATE RISK'
        : 'LOW RISK';

    const verdict =
      clampedScore >= 61
        ? 'High Risk'
        : isUnfamiliarHandleOnly
        ? 'Uncertain'
        : clampedScore >= 21
        ? 'Suspicious'
        : 'Safe Indicators';

    // Strict rule: NEVER include safeIndicators when any warning or risk score > 20 exists
    const safeIndicators: string[] = [];
    if (warningSigns.length === 0 && clampedScore <= 20) {
      safeIndicators.push(`Recognized NPCI PSP bank handle (@${handle}).`);
      safeIndicators.push(
        'VPA syntax is valid with no refund, prize-claim, KYC, or payment-collection trap indicators in the QR payload.'
      );
    }

    const baseSummary =
      clampedScore >= 81
        ? 'Critical UPI payment fraud indicators detected. Approving this QR request will debit your account under a deceptive pretext.'
        : clampedScore >= 61
        ? 'High-risk payment collection or impersonation indicators detected in this UPI QR payload.'
        : isUnfamiliarHandleOnly
        ? `Flagged for verification: payment address uses an unfamiliar PSP handle (@${handle}). Confirm the verified recipient name in your UPI app before paying.`
        : clampedScore >= 21
        ? 'Suspicious or unverified payment indicators found; verify the merchant identity before paying.'
        : 'Payment address uses a recognized banking PSP handle with no scam trap indicators detected; always confirm the recipient name in your UPI app before authorizing.';

    const baseWhy =
      whySuspicious.length > 0
        ? whySuspicious
        : ['No fraud, reward-claim, or impersonation keywords detected in the VPA or QR parameters.'];

    suggestionsSet.add(
      'Always verify the registered beneficiary name and exact amount displayed inside your official UPI app before entering your UPI PIN.'
    );
    if (clampedScore <= 20 && !payToReceiveCue) {
      suggestionsSet.add('Only complete QR payments for trusted merchants or confirmed contacts.');
    }
    const baseSuggestions = Array.from(suggestionsSet).slice(0, 4);

    const fallbackVerdictLabel =
      clampedScore >= 81
        ? (detectedLangInfo.code === 'kn' ? 'ತೀವ್ರ ಅಪಾಯ' : detectedLangInfo.code === 'hi' ? 'गंभीर जोखिम' : 'Critical Risk')
        : verdict === 'High Risk'
        ? localCopy.verdicts.highRisk
        : verdict === 'Uncertain'
        ? localCopy.verdicts.uncertain
        : verdict === 'Suspicious'
        ? localCopy.verdicts.suspicious
        : localCopy.verdicts.safeIndicators;

    let localizedSummary = baseSummary;
    let localizedWhy = baseWhy;
    let localizedWarnings = warningSigns;
    let localizedSafe = safeIndicators;
    let localizedSuggestions = baseSuggestions;
    let localizedVerdictLabel = fallbackVerdictLabel;

    const ai = getGenAIClient();
    if (ai && detectedLangInfo.code !== 'en') {
      try {
        const langDesc = `${detectedLangInfo.name} (${detectedLangInfo.nativeName})`;
        const aiRes = await ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: `Translate and clearly explain this UPI VPA inspection in simple ${langDesc}.
UPI ID: ${raw}
Payee Name: ${parsedPn || 'None'}
Amount: ${parsedAm || 'None'}
Note: ${parsedTn || 'None'}
Verdict: ${verdict} (${clampedScore}/100)
Summary: ${baseSummary}
Why: ${JSON.stringify(baseWhy)}
Warnings: ${JSON.stringify(warningSigns)}
Safe Indicators: ${JSON.stringify(safeIndicators)}
Suggestions: ${JSON.stringify(baseSuggestions)}`,
          config: {
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                verdictLabel: { type: Type.STRING },
                summary: { type: Type.STRING },
                whySuspicious: { type: Type.ARRAY, items: { type: Type.STRING } },
                warningSigns: { type: Type.ARRAY, items: { type: Type.STRING } },
                safeIndicators: { type: Type.ARRAY, items: { type: Type.STRING } },
                safetySuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
            },
          },
        });
        const parsed = JSON.parse((aiRes.text ?? '{}').trim());
        if (parsed.summary) localizedSummary = String(parsed.summary);
        if (parsed.verdictLabel) localizedVerdictLabel = String(parsed.verdictLabel);
        if (Array.isArray(parsed.whySuspicious) && parsed.whySuspicious.length) localizedWhy = parsed.whySuspicious;
        if (Array.isArray(parsed.warningSigns) && warningSigns.length) localizedWarnings = parsed.warningSigns;
        if (Array.isArray(parsed.safeIndicators) && safeIndicators.length) localizedSafe = parsed.safeIndicators;
        if (Array.isArray(parsed.safetySuggestions) && parsed.safetySuggestions.length) localizedSuggestions = parsed.safetySuggestions;
      } catch {
        // Keep deterministic strings on failure
      }
    }

    res.json({
      verdict,
      detailedRiskLevel,
      riskScore: clampedScore,
      confidence: warningSigns.length > 0 ? 90 : 80,
      category: detectedCategory,
      summary: localizedSummary,
      whySuspicious: localizedWhy,
      warningSigns: localizedWarnings,
      safeIndicators: localizedSafe,
      safetySuggestions: localizedSuggestions,
      extractedUpiId: raw,
      detectedLanguage: detectedLangInfo,
      localizedLabels: {
        ...localCopy.labels,
        verdictLabel: localizedVerdictLabel,
      },
      scoreBreakdown: upiScoreBreakdown,
      details: {
        ...(isUpiUri ? { 'QR Payment Type': `${uriScheme}${uriAction}` } : {}),
        'Extracted UPI ID': raw,
        'PSP Handle': `@${handle} (${handleRecognized ? 'Recognized Bank Handle' : 'Unrecognized Handle — Verify'})`,
        ...(parsedPn ? { 'Payee Name': parsedPn } : {}),
        ...(parsedAm ? { 'Requested Amount': `₹${parsedAm}` } : {}),
        ...(parsedTn ? { 'Payment Note': parsedTn } : {}),
        ...(parsedUrl ? { 'Embedded URL': parsedUrl } : {}),
      },
      disclaimer: localCopy.disclaimer,
    });
  } catch (error: any) {
    console.error('UPI check error:', error);
    res.status(500).json({ error: error?.message || 'Failed to check UPI ID.' });
  }
});

// Screenshot Scam Detector Endpoint (Gemini 4 Hydrogen multimodal image analysis + Hybrid Rules)
app.post('/api/scan-screenshot', async (req: Request, res: Response) => {
  try {
    const { imageBase64, mimeType, language, fallbackLanguage, scamCategoryHint } = req.body || {};
    const requestedLang = typeof language === 'string' && language.trim() ? language.trim() : 'auto';
    const fbLang = typeof fallbackLanguage === 'string' && fallbackLanguage.trim() ? fallbackLanguage.trim() : 'en';
    const ALLOWED_SCREENSHOT_HINTS = new Set(['auto', 'social', 'payments', 'jobs', 'banking', 'links', 'calls', 'gaming']);
    const rawCategoryHint =
      typeof scamCategoryHint === 'string' && scamCategoryHint.trim()
        ? scamCategoryHint.trim().toLowerCase()
        : undefined;
    const safeCategoryHint =
      rawCategoryHint && ALLOWED_SCREENSHOT_HINTS.has(rawCategoryHint) ? rawCategoryHint : undefined;

    if (!imageBase64 || typeof imageBase64 !== 'string') {
      res.status(400).json({ error: 'Please upload a screenshot image to analyze.' });
      return;
    }

    const allowedMimes = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp']);
    const safeMime = allowedMimes.has(String(mimeType)) ? String(mimeType) : 'image/png';

    const ai = getGenAIClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Screenshot AI Vision requires GEMINI_API_KEY on the server. Paste the message text into the Message Scanner or configure GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const langDirective =
      requestedLang === 'auto'
        ? `Auto-detect whether the primary language visible in the screenshot is English, Kannada, or Hindi (if unclear default to ${getLanguageInfo(fbLang).name}) and write all output fields in THAT exact detected language.`
        : `Respond strictly in ${getLanguageInfo(requestedLang).name} (${getLanguageInfo(requestedLang).nativeName}).`;

    const categoryFocusNote =
      safeCategoryHint && safeCategoryHint !== 'auto'
        ? `User-selected scam category focus: ${safeCategoryHint}.`
        : 'Evaluate across all 6 active scam categories: Social Media (Instagram, WhatsApp, Facebook, Telegram, YouTube, Snapchat impersonation, fake sponsorships, suspicious DMs/groups), Payments & UPI (fake QR codes, collect requests, enter-PIN-to-receive traps, refund fraud), Jobs & Internships (fake recruitment, WFH task fraud, registration fees), Banking & Investments (fake KYC/PAN suspension threats, bank freeze alerts, Ponzi schemes), Links & Phishing (lookalike domains, credential harvesting URLs), and Calls & Messages (OTP theft, fake customer support numbers, digital arrest threats).';

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: safeMime === 'image/jpg' ? 'image/jpeg' : safeMime,
              data: imageBase64,
            },
          },
          {
            text: `Analyze this screenshot of a message, social media DM/post, website, email, or payment request for cybersecurity scam indicators. ${categoryFocusNote} ${langDirective} Extract all visible text, URLs, handles, phone numbers, or UPI IDs. Never claim something is definitely safe or fraudulent without verifiable visual or textual evidence, and never claim external account or domain verification unless explicitly shown in the image.`,
          },
        ],
      },
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            detectedLanguageCode: { type: Type.STRING, description: 'ISO 639-1 code of text in screenshot' },
            extractedText: { type: Type.STRING },
            verdictLabel: { type: Type.STRING, description: 'Verdict label in detected language' },
            verdict: { type: Type.STRING, description: 'Safe Indicators, Suspicious, or High Risk' },
            riskScore: { type: Type.INTEGER },
            summary: { type: Type.STRING },
            warningSigns: { type: Type.ARRAY, items: { type: Type.STRING } },
            safeIndicators: { type: Type.ARRAY, items: { type: Type.STRING } },
            safetySuggestions: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
        },
      },
    });

    const parsed = JSON.parse((response.text ?? '{}').trim());
    const extractedText = String(parsed.extractedText || '');
    const detectedLangInfo =
      requestedLang === 'auto'
        ? parsed.detectedLanguageCode
          ? getLanguageInfo(String(parsed.detectedLanguageCode), 'high')
          : detectLanguageFromText(extractedText, fbLang)
        : getLanguageInfo(requestedLang, 'high');
    const localCopy = getLocalizedScamCopy(detectedLangInfo.code);

    // Cross-validate extracted text through our deterministic URL & scam rule engine
    const hybridCheck = extractedText
      ? await analyzeMessageHybrid({
          content: extractedText,
          contentType: 'General',
          language: detectedLangInfo.code,
          scamCategoryHint: safeCategoryHint,
          aiClient: null,
        })
      : null;

    const aiScore = typeof parsed.riskScore === 'number' ? parsed.riskScore : 20;
    const mergedScore = hybridCheck
      ? Math.max(aiScore, hybridCheck.riskScore)
      : aiScore;
    const clampedScore = Math.max(0, Math.min(100, mergedScore));

    const verdict =
      clampedScore >= 70 ? 'High Risk' : clampedScore >= 30 ? 'Suspicious' : 'Safe Indicators';

    const warningSigns = Array.from(
      new Set([
        ...(Array.isArray(parsed.warningSigns) ? parsed.warningSigns : []),
        ...(hybridCheck && hybridCheck.riskScore >= 30 ? hybridCheck.warningSigns : []),
      ])
    ).filter(Boolean);

    const verdictLabel =
      parsed.verdictLabel ||
      (verdict === 'High Risk'
        ? localCopy.verdicts.highRisk
        : verdict === 'Suspicious'
        ? localCopy.verdicts.suspicious
        : localCopy.verdicts.safeIndicators);

    const visionIndicators: ScoreIndicatorContribution[] =
      Array.isArray(parsed.warningSigns) && parsed.warningSigns.length > 0
        ? parsed.warningSigns.slice(0, 4).map((w: string, i: number) => ({
            id: `vision_${i}`,
            label: i === 0 ? 'Screenshot Vision Analysis' : `Visual Risk Signal #${i + 1}`,
            impact: i === 0 ? aiScore : 0,
            impactType: 'ai_blend' as const,
            detail: w,
          }))
        : aiScore > 0
          ? [
              {
                id: 'vision_score',
                label: 'Screenshot Vision Analysis',
                impact: aiScore,
                impactType: 'ai_blend' as const,
                detail: String(parsed.summary || 'Visual scam indicators analyzed from image.'),
              },
            ]
          : [];

    const combinedBreakdownIndicators = [
      ...(hybridCheck?.scoreBreakdown?.detectedIndicators || []),
      ...visionIndicators.filter(
        (vi) =>
          !(hybridCheck?.scoreBreakdown?.detectedIndicators || []).some(
            (di) => di.detail.toLowerCase().includes(vi.detail.toLowerCase().slice(0, 24))
          )
      ),
    ];

    const screenshotScoreBreakdown: ScoreBreakdown = {
      finalScore: clampedScore,
      maxPossibleScore: 100,
      ruleScore: hybridCheck ? hybridCheck.riskScore : 0,
      aiScore,
      ruleWeightPercent: hybridCheck && hybridCheck.riskScore >= aiScore ? 100 : 0,
      aiWeightPercent: !hybridCheck || aiScore > hybridCheck.riskScore ? 100 : 0,
      isMultiVectorCritical: Boolean(
        clampedScore >= 81 &&
          (hybridCheck?.scoreBreakdown?.isMultiVectorCritical || combinedBreakdownIndicators.length >= 2)
      ),
      reachedMaxScore: clampedScore === 100,
      summary:
        clampedScore === 0
          ? localCopy.scoreTransparency.summaryZero
          : clampedScore === 100
            ? localCopy.scoreTransparency.summaryCriticalMax(Math.max(1, combinedBreakdownIndicators.length))
            : `Scored ${clampedScore}/100 (higher of Gemini Vision ${aiScore}/100 and Extracted Text Rules ${
                hybridCheck?.riskScore ?? 0
              }/100).`,
      calculationNote: `Max(Gemini Vision ${aiScore}/100, Text Rules ${hybridCheck?.riskScore ?? 0}/100) = ${clampedScore}/100`,
      detectedIndicators: combinedBreakdownIndicators,
      dampeners: hybridCheck?.scoreBreakdown?.dampeners || [],
      absentIndicators:
        hybridCheck?.scoreBreakdown?.absentIndicators ||
        Object.entries(localCopy.scoreTransparency.checks).map(([id, label]) => ({ id, label })),
      labels: localCopy.scoreTransparency.labels,
    };

    res.json({
      verdict,
      riskScore: clampedScore,
      confidence: 88,
      extractedText,
      summary:
        parsed.summary ||
        hybridCheck?.explanation ||
        'Screenshot analysis completed.',
      whySuspicious:
        warningSigns.length > 0
          ? warningSigns
          : ['No strong visual or textual scam patterns were identified in the uploaded screenshot.'],
      warningSigns,
      safeIndicators:
        Array.isArray(parsed.safeIndicators) && parsed.safeIndicators.length > 0
          ? parsed.safeIndicators
          : warningSigns.length === 0
            ? ['Visible text and interface elements show no clear phishing or payment-trap tactics.']
            : [],
      safetySuggestions:
        Array.isArray(parsed.safetySuggestions) && parsed.safetySuggestions.length > 0
          ? parsed.safetySuggestions
          : hybridCheck?.safetyActions || localCopy.actions.low,
      detectedLanguage: detectedLangInfo,
      localizedLabels: {
        ...localCopy.labels,
        verdictLabel,
      },
      scoreBreakdown: screenshotScoreBreakdown,
      details: {
        source: 'Screenshot Image + Gemini 4 Hydrogen Vision',
        extractedUrls: hybridCheck?.urlSummary?.urlsFound?.join(', ') || 'None detected',
      },
      disclaimer: localCopy.disclaimer,
    });
  } catch (error: any) {
    console.error('Screenshot scan error:', error);
    res.status(500).json({
      error: error?.message || 'Failed to analyze screenshot image. Please try again.',
    });
  }
});

// Optional Personalized Learning Coaching Endpoint (Gemini 4 Hydrogen with graceful null fallback)
app.post('/api/recommend', async (req: Request, res: Response) => {
  try {
    const { contextType, summaryData, language } = req.body || {};
    const targetLang: 'en' | 'kn' | 'hi' =
      language === 'kn' || language === 'hi' ? language : 'en';
    const langLabel =
      targetLang === 'kn' ? 'Kannada (ಕನ್ನಡ)' : targetLang === 'hi' ? 'Hindi (हिन्दी)' : 'English';

    const ai = getGenAIClient();
    if (!ai || !summaryData) {
      res.json({ aiTip: null, source: 'rule-engine' });
      return;
    }

    const prompt = `Provide ONE concise, practical, non-generic 2-sentence cybersecurity coaching recommendation in ${langLabel} strictly grounded in these actual user metrics (do not invent any scores or topics not listed):
Context: ${String(contextType || 'learning')}
Metrics: ${JSON.stringify(summaryData)}`;

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction: `You are CyberShield Coach. Give concise, specific, encouraging feedback strictly based on provided user activity in ${langLabel}. Never invent progress.`,
      },
    });

    res.json({
      aiTip: response.text?.trim() || null,
      source: 'gemini-4-hydrogen',
    });
  } catch {
    res.json({ aiTip: null, source: 'rule-engine' });
  }
});

function splitTtsChunks(rawText: string, maxLen = 175): string[] {
  const cleaned = rawText.replace(/\s+/g, ' ').trim().slice(0, 2400);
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

const ttsCache = new Map<
  string,
  { mimeType: string; audioChunks: string[]; engine: string; language: string }
>();

function getWarmNarratorStyle(langCode: string, bcp47: string): string {
  if (langCode === 'kn') {
    return 'Warm, friendly, calm, professional cybersecurity educator speaking smooth natural Kannada (kn-IN) at a comfortable conversational pace with clear native pronunciation.';
  }
  if (langCode === 'hi') {
    return 'Warm, friendly, calm, professional cybersecurity educator speaking smooth natural Hindi (hi-IN) at a comfortable conversational pace with clear native pronunciation.';
  }
  if (langCode === 'en') {
    return 'Warm, friendly, calm, professional cybersecurity educator speaking natural conversational English at an easy-to-follow pace with clear articulation.';
  }
  return `Warm, friendly, calm, professional narrator speaking naturally and clearly in language code "${bcp47}" at a comfortable pace.`;
}

let geminiTtsCooldownUntil = 0;

// Multilingual Text-to-Speech Endpoint (Supports en, kn, hi and additional ISO language codes)
app.post('/api/tts', async (req: Request, res: Response) => {
  try {
    const { text, language } = req.body || {};
    const rawLang = typeof language === 'string' && language.trim() ? language.trim() : 'en';
    const baseLang = rawLang.toLowerCase().split(/[-_]/)[0];
    const knownLang = getLanguageInfo(rawLang, 'high');
    const langInfo =
      baseLang === 'en' || baseLang === 'kn' || baseLang === 'hi'
        ? knownLang
        : {
            code: baseLang.slice(0, 5),
            name: baseLang,
            nativeName: baseLang,
            bcp47: rawLang.includes('-') ? rawLang : baseLang,
            ttsCode: baseLang.slice(0, 5),
            rtl: baseLang === 'ar' || baseLang === 'ur' || baseLang === 'he',
            confidence: 'high' as const,
          };

    if (!text || typeof text !== 'string' || !text.trim()) {
      res.status(400).json({ error: 'Text is required for speech synthesis.' });
      return;
    }

    const normalizedText = text.replace(/\s+/g, ' ').trim();
    const cacheKey = `${langInfo.code}::${normalizedText}`;
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      res.json(cached);
      return;
    }

    const chunks = splitTtsChunks(normalizedText, 175);
    if (!chunks.length) {
      res.status(400).json({ error: 'Text is empty after normalization.' });
      return;
    }

    // Neural Gemini TTS (v1beta client for natural warm human voice via speechMetadata & speechConfig)
    const ttsAi = getTtsGenAIClient();
    if (ttsAi && chunks.join(' ').length <= 1200 && Date.now() >= geminiTtsCooldownUntil) {
      try {
        const langInstruction = getWarmNarratorStyle(langInfo.code, langInfo.bcp47);

        const response = await ttsAi.models.generateContent({
          model: 'gemini-3.8-flash-lite-tts',
          contents: [
            {
              role: 'user',
              parts: [
                {
                  text: chunks.join(' '),
                  speechMetadata: {
                    style: langInstruction,
                  },
                } as any,
              ],
            },
          ],
          config: {
            responseModalities: ['AUDIO'],
            speechConfig: {
              voiceConfig: {
                prebuiltVoiceConfig: { voiceName: 'Zephyr' },
              },
            },
          },
        });

        const inlinePart = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
        const base64Audio = inlinePart?.data;
        if (base64Audio) {
          const payload = {
            mimeType: inlinePart?.mimeType || 'audio/wav',
            audioChunks: [base64Audio],
            engine: 'gemini-tts',
            language: langInfo.code,
          };
          if (ttsCache.size >= 80) {
            const firstKey = ttsCache.keys().next().value;
            if (firstKey) ttsCache.delete(firstKey);
          }
          ttsCache.set(cacheKey, payload);
          res.json(payload);
          return;
        }
      } catch (geminiErr: any) {
        const errStr = String(geminiErr?.message || geminiErr);
        if (errStr.includes('429') || errStr.includes('RESOURCE_EXHAUSTED') || errStr.includes('Quota exceeded')) {
          geminiTtsCooldownUntil = Date.now() + 3 * 3600 * 1000;
          console.info('Gemini TTS quota exhausted (429). Entering 3h cooldown and using Google Translate TTS fallback.');
        } else {
          console.warn('Gemini TTS fallback to Google Translate TTS:', geminiErr?.message || geminiErr);
        }
      }
    }

    // Reliable multilingual audio synthesis via chunked MPEG stream
    const audioChunks: string[] = [];
    for (const chunk of chunks) {
      const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&client=tw-ob&tl=${encodeURIComponent(langInfo.ttsCode)}&q=${encodeURIComponent(chunk)}`;
      const upstream = await fetch(ttsUrl, {
        headers: {
          'User-Agent':
            'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
          Referer: 'https://translate.google.com/',
        },
      });
      if (!upstream.ok) {
        throw new Error(`TTS upstream HTTP ${upstream.status}`);
      }
      const arrayBuf = await upstream.arrayBuffer();
      if (arrayBuf.byteLength > 0) {
        audioChunks.push(Buffer.from(arrayBuf).toString('base64'));
      }
    }

    if (audioChunks.length === 0) {
      res.status(502).json({
        error: `Unable to generate ${langInfo.name} speech audio. Please try again.`,
      });
      return;
    }

    res.json({
      mimeType: 'audio/mpeg',
      audioChunks,
      engine: 'google-tts',
      language: langInfo.code,
    });
  } catch (err: any) {
    console.error('TTS error:', err);
    res.status(502).json({
      error: err?.message || 'Speech synthesis service is currently unavailable.',
    });
  }
});

// Audio Transcription Fallback Endpoint (Gemini 3.5 Transcribe for browsers without SpeechRecognition)
app.post('/api/transcribe', async (req: Request, res: Response) => {
  try {
    const { audioBase64, mimeType, languageHint } = req.body || {};
    if (!audioBase64 || typeof audioBase64 !== 'string') {
      res.status(400).json({ error: 'Audio recording payload is required.' });
      return;
    }
    const ai = getGenAIClient();
    if (!ai) {
      res.status(503).json({
        error: 'Voice transcription fallback requires GEMINI_API_KEY on the server or a browser supporting SpeechRecognition.',
      });
      return;
    }

    const hintText =
      languageHint && languageHint !== 'auto'
        ? `Transcribe the spoken audio accurately in the language "${String(languageHint)}". Preserve the original native script accurately. Return only the transcribed text.`
        : 'Transcribe the spoken audio accurately in its original spoken language and native script (any language). Return only the transcribed text.';

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-transcribe',
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: typeof mimeType === 'string' && mimeType ? mimeType : 'audio/webm',
              data: audioBase64,
            },
          },
          { text: hintText },
        ],
      },
    });

    const transcript = (response.text ?? '').trim();
    const detectedLanguage = detectLanguageFromText(transcript, languageHint && languageHint !== 'auto' ? String(languageHint) : 'en');
    res.json({ text: transcript, detectedLanguage });
  } catch (err: any) {
    console.error('Transcribe error:', err);
    res.status(500).json({ error: err?.message || 'Unable to transcribe audio.' });
  }
});

// Dedicated Cybersecurity AI Assistant Endpoint (Strictly Cybersecurity-Restricted, Multimodal, Any-Language)
app.post('/api/cyber-assistant', async (req: Request, res: Response) => {
  try {
    const {
      message,
      history,
      language,
      imageBase64,
      imageMimeType,
      isFollowUpOnImage,
    } = req.body || {};

    const hasImage =
      typeof imageBase64 === 'string' && imageBase64.trim().length > 20;
    const cleanMessage =
      typeof message === 'string' ? message.trim() : '';

    if (!cleanMessage && !hasImage) {
      res.status(400).json({
        error: 'Please enter a cybersecurity question or upload a screenshot to analyze.',
      });
      return;
    }

    if (cleanMessage.length > 3000) {
      res.status(400).json({ error: 'Question must be under 3,000 characters.' });
      return;
    }

    if (hasImage && imageBase64.length > 9_000_000) {
      res.status(400).json({ error: 'Uploaded image is too large. Please keep screenshots under 6 MB.' });
      return;
    }

    const ai = getGenAIClient();
    if (!ai) {
      res.status(503).json({
        error:
          'Cybersecurity AI Assistant requires GEMINI_API_KEY on the server. Configure GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const requestedLang =
      typeof language === 'string' && language.trim() ? language.trim() : 'auto';
    const uiLang: 'en' | 'kn' | 'hi' =
      requestedLang === 'kn' || requestedLang === 'hi' ? requestedLang : 'en';
    const detectedUserLang = cleanMessage
      ? detectLanguageFromText(cleanMessage, uiLang)
      : getLanguageInfo(uiLang, 'high');

    const safeHistory: Array<{ role: 'user' | 'assistant'; text: string }> = Array.isArray(history)
      ? history
          .slice(-10)
          .filter(
            (m: any) =>
              m &&
              (m.role === 'user' || m.role === 'assistant') &&
              typeof m.text === 'string' &&
              m.text.trim().length > 0
          )
          .map((m: any) => ({
            role: m.role === 'assistant' ? 'assistant' : 'user',
            text: m.text.trim().slice(0, 1400),
          }))
      : [];

    const effectivePrompt =
      cleanMessage ||
      (hasImage
        ? 'Analyze this uploaded screenshot (SMS, WhatsApp, email, URL, QR code, or payment request) for cybersecurity & scam risk.'
        : '');

    const conversationTranscript = safeHistory.length
      ? `${safeHistory
          .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text}`)
          .join('\n')}\nUser: ${effectivePrompt}`
      : `User: ${effectivePrompt}`;

    const langDirective =
      requestedLang && requestedLang !== 'auto'
        ? `User preference code is "${requestedLang}". IMPORTANT: If the user's latest message is clearly written in another language (Spanish, French, Tamil, Telugu, Malayalam, Marathi, Bengali, Kannada, Hindi, Arabic, German, etc.), ALWAYS respond in the exact same language as the user's latest message. Otherwise respond in "${requestedLang}".`
        : `Automatically detect the exact language and script of the user's latest message (or image text if only an image is sent) and write ALL output text fields (reply, topicCategory, indicators labels, safetyTips, instantProtectionSteps, followUpSuggestions) in that exact same language.`;

    const baseSystemInstruction = `You are CyberShield AI Assistant, a fast, accurate cybersecurity & scam-prevention expert supporting all languages.

${langDirective}

ALLOWED TOPICS ONLY:
- Scam prevention (UPI/payment fraud, fake calls, KYC/bank impersonation, social media, job, gaming & shopping scams)
- Phishing messages, links, QR codes, uploaded screenshots, emails, or calls
- Passwords, 2FA, privacy, malware/APK awareness, and cyber incident reporting (Helpline 1930 / cybercrime.gov.in)

STRICT RULES FOR ACCURACY & HONESTY:
1. Read the user's exact question and conversation history carefully; give a specific, directly relevant answer (never generic or repeated boilerplate).
2. NEVER fabricate or guess URLs, phone numbers, registration statuses, or facts just to reply quickly. If something cannot be verified from the input or screenshot alone, explicitly say it cannot be verified and explain how the user can verify it safely.
3. Keep the main reply crisp (2 to 4 clear, non-repetitive sentences) for fast reading.
4. Off-topic rule: If the prompt AND screenshot are unrelated to cybersecurity/scams/online safety, set isCybersecurityTopic = false, scamRiskScore = 0, riskVerdict = "INFO", indicators = [], safetyTips = [], instantProtectionSteps = [], followUpSuggestions = [], and politely explain in the user's language that you only cover cybersecurity and scam defense.

SCORING:
- Educational question: scamRiskScore 0-10, riskVerdict "INFO"
- Score strictly and consistently from actual detected scam indicators (never inflate single-indicator messages to 100/100; assign 0 if zero threat indicators are present):
  Verified safe / benign payload: 0-20 "SAFE"; Borderline / unverified: 21-54 "CAUTION"; Single-vector suspicious: 55-84 "SUSPICIOUS" or "HIGH_RISK"; Corroborated multi-vector severe fraud (reserve 100/100 strictly for maximum multi-vector critical threats): 85-100 "HIGH_RISK".
- Fill 2-4 concise indicators ("safe"|"suspicious"), 2-4 instantProtectionSteps, 2-3 contextual followUpSuggestions, detectedLanguageCode (ISO 639-1), and detectedLanguageName.`;

    const responseSchemaConfig = {
      type: Type.OBJECT,
      properties: {
        isCybersecurityTopic: { type: Type.BOOLEAN },
        topicCategory: { type: Type.STRING },
        reply: { type: Type.STRING },
        detectedLanguageCode: { type: Type.STRING },
        detectedLanguageName: { type: Type.STRING },
        scamRiskScore: { type: Type.INTEGER },
        riskVerdict: { type: Type.STRING },
        indicators: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              label: { type: Type.STRING },
              status: { type: Type.STRING },
            },
            required: ['label', 'status'],
          },
        },
        safetyTips: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        instantProtectionSteps: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
        followUpSuggestions: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
        },
      },
      required: [
        'isCybersecurityTopic',
        'topicCategory',
        'reply',
        'detectedLanguageCode',
        'scamRiskScore',
        'riskVerdict',
        'indicators',
        'safetyTips',
        'instantProtectionSteps',
        'followUpSuggestions',
      ],
    };

    const allowedMime =
      typeof imageMimeType === 'string' &&
      /^image\/(png|jpeg|jpg|webp|gif)$/i.test(imageMimeType.trim())
        ? imageMimeType.trim().toLowerCase() === 'image/jpg'
          ? 'image/jpeg'
          : imageMimeType.trim().toLowerCase()
        : 'image/png';

    const promptBodyText = `${
      hasImage
        ? isFollowUpOnImage
          ? '[Context: Follow-up question about attached screenshot.]\n'
          : '[Context: Attached screenshot for scam inspection.]\n'
        : ''
    }${conversationTranscript}`;

    const assistantContents = hasImage
      ? {
          parts: [
            {
              inlineData: {
                mimeType: allowedMime,
                data: imageBase64.replace(/^data:[^;]+;base64,/, '').trim(),
              },
            },
            { text: promptBodyText },
          ],
        }
      : promptBodyText;

    const invokeModel = async (
      modelName: 'gemini-4-hydrogen' | 'gemini-3.5-flash-lite',
      maxAttempts: number
    ) => {
      const thinkingLevel =
        modelName === 'gemini-3.5-flash-lite'
          ? ThinkingLevel.MINIMAL
          : ThinkingLevel.LOW;
      let lastErr: any = null;
      for (let attempt = 0; attempt < maxAttempts; attempt++) {
        if (attempt > 0) {
          await new Promise((resolve) => setTimeout(resolve, 200 * attempt));
        }
        try {
          return await ai.models.generateContent({
            model: modelName,
            contents: assistantContents,
            config: {
              systemInstruction: baseSystemInstruction,
              thinkingConfig: { thinkingLevel },
              responseMimeType: 'application/json',
              responseSchema: responseSchemaConfig,
            },
          });
        } catch (err: any) {
          lastErr = err;
          const msg = String(err?.message || '');
          const code = typeof err?.status === 'number' ? err.status : 0;
          const isQuota =
            code === 429 || /429|RESOURCE_EXHAUSTED|quota/i.test(msg);
          const transient =
            code === 500 ||
            code === 502 ||
            code === 503 ||
            code === 504 ||
            /503|UNAVAILABLE|high demand|overloaded/i.test(msg);
          if (isQuota || (transient && modelName === 'gemini-4-hydrogen')) {
            if (modelName === 'gemini-4-hydrogen') {
              hydrogenQuotaCooldownUntil = Date.now() + 45_000;
            }
            throw err;
          }
          if (!transient) throw err;
        }
      }
      throw lastErr;
    };

    const nowMs = Date.now();
    const skipHydrogen = nowMs < hydrogenQuotaCooldownUntil;
    const modelOrder: Array<'gemini-4-hydrogen' | 'gemini-3.5-flash-lite'> =
      skipHydrogen
        ? ['gemini-3.5-flash-lite']
        : ['gemini-4-hydrogen', 'gemini-3.5-flash-lite'];

    let response;
    let lastError: any = null;
    for (const candidateModel of modelOrder) {
      try {
        response = await invokeModel(candidateModel, candidateModel === 'gemini-3.5-flash-lite' ? 2 : 1);
        if (response) break;
      } catch (err: any) {
        lastError = err;
        const msg = String(err?.message || '');
        const code = typeof err?.status === 'number' ? err.status : 0;
        const recoverable =
          code === 429 ||
          code === 500 ||
          code === 502 ||
          code === 503 ||
          code === 504 ||
          /429|503|UNAVAILABLE|RESOURCE_EXHAUSTED|high demand|overloaded|quota/i.test(msg);
        if (!recoverable) throw err;
      }
    }
    if (!response) {
      throw lastError || new Error('Unable to obtain AI response right now.');
    }

    const rawText = (response.text ?? '').trim();
    const cleanedJson = rawText
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/```\s*$/i, '')
      .trim();
    const jsonMatch = cleanedJson.match(/\{[\s\S]*\}/);
    let parsed: Record<string, any> = {};
    if (jsonMatch) {
      try {
        parsed = JSON.parse(jsonMatch[0]);
      } catch (parseErr) {
        console.warn('Cyber assistant JSON parse fallback:', parseErr, rawText.slice(0, 200));
      }
    }

    const reply =
      typeof parsed.reply === 'string' && parsed.reply.trim()
        ? parsed.reply.trim()
        : cleanedJson && !cleanedJson.startsWith('{')
          ? cleanedJson
          : '';
    if (!reply) {
      res.status(502).json({ error: 'Received an empty response from CyberShield AI Assistant.' });
      return;
    }

    const rawScore = Number(parsed.scamRiskScore);
    const scamRiskScore = Number.isFinite(rawScore)
      ? Math.max(0, Math.min(100, Math.round(rawScore)))
      : 0;

    const validVerdicts = new Set(['SAFE', 'CAUTION', 'SUSPICIOUS', 'HIGH_RISK', 'INFO']);
    const rawVerdict = String(parsed.riskVerdict || '').toUpperCase().trim();
    const riskVerdict = validVerdicts.has(rawVerdict)
      ? rawVerdict
      : scamRiskScore >= 60
        ? 'HIGH_RISK'
        : scamRiskScore >= 30
          ? 'SUSPICIOUS'
          : scamRiskScore > 0
            ? 'SAFE'
            : 'INFO';

    const respLangCode =
      typeof parsed.detectedLanguageCode === 'string' && parsed.detectedLanguageCode.trim()
        ? parsed.detectedLanguageCode.trim().toLowerCase().slice(0, 8)
        : detectedUserLang.code;
    const respLangName =
      typeof parsed.detectedLanguageName === 'string' && parsed.detectedLanguageName.trim()
        ? parsed.detectedLanguageName.trim()
        : detectedUserLang.name;

    const indicators = Array.isArray(parsed.indicators)
      ? parsed.indicators
          .filter((item: any) => item && typeof item.label === 'string' && item.label.trim())
          .slice(0, 6)
          .map((item: any) => ({
            label: String(item.label).trim(),
            status: String(item.status).toLowerCase() === 'suspicious' ? 'suspicious' : 'safe',
          }))
      : [];

    const safetyTips = Array.isArray(parsed.safetyTips)
      ? parsed.safetyTips.filter((t: unknown): t is string => typeof t === 'string' && t.trim().length > 0).slice(0, 4)
      : [];

    const instantProtectionSteps = Array.isArray(parsed.instantProtectionSteps)
      ? parsed.instantProtectionSteps
          .filter((t: unknown): t is string => typeof t === 'string' && t.trim().length > 0)
          .slice(0, 4)
      : safetyTips;

    const followUpSuggestions = Array.isArray(parsed.followUpSuggestions)
      ? parsed.followUpSuggestions
          .filter((t: unknown): t is string => typeof t === 'string' && t.trim().length > 0)
          .slice(0, 3)
      : [];

    res.json({
      isCybersecurityTopic:
        typeof parsed.isCybersecurityTopic === 'boolean' ? parsed.isCybersecurityTopic : true,
      topicCategory: typeof parsed.topicCategory === 'string' ? parsed.topicCategory : 'Cybersecurity',
      reply,
      scamRiskScore,
      riskVerdict,
      indicators,
      safetyTips,
      instantProtectionSteps,
      followUpSuggestions,
      detectedLanguage: {
        code: respLangCode,
        name: respLangName,
        nativeName: respLangName,
        bcp47: respLangCode.includes('-') ? respLangCode : respLangCode,
        ttsCode: respLangCode.split('-')[0],
        rtl: respLangCode.startsWith('ar') || respLangCode.startsWith('ur') || respLangCode.startsWith('he'),
        confidence: 'high',
      },
    });
  } catch (err: any) {
    console.error('Cyber assistant error:', err);
    let rawMsg = String(err?.message || '');
    let upstreamCode = typeof err?.status === 'number' ? err.status : undefined;
    try {
      const jsonIdx = rawMsg.indexOf('{');
      const parsedErr = JSON.parse(jsonIdx >= 0 ? rawMsg.slice(jsonIdx) : rawMsg);
      if (parsedErr?.error?.message) rawMsg = String(parsedErr.error.message);
      if (typeof parsedErr?.error?.code === 'number') upstreamCode = parsedErr.error.code;
    } catch {
      // Keep rawMsg string
    }

    const isRateLimit =
      upstreamCode === 429 ||
      /429|RESOURCE_EXHAUSTED|rate[- ]?limit|quota/i.test(rawMsg);
    if (isRateLimit) {
      res.status(429).json({
        error: 'The AI assistant is temporarily busy due to API rate limits. Please wait a moment and try again.',
        detail: rawMsg.slice(0, 240),
      });
      return;
    }

    const isHighDemand =
      upstreamCode === 503 ||
      /503|UNAVAILABLE|high demand|overloaded/i.test(rawMsg);
    if (isHighDemand) {
      res.status(503).json({
        error: 'The AI service is temporarily experiencing high demand. Please wait a moment and tap Retry.',
        detail: rawMsg.slice(0, 240),
      });
      return;
    }

    const status = upstreamCode && upstreamCode >= 400 && upstreamCode < 600 ? upstreamCode : 500;
    res.status(status).json({
      error: rawMsg
        ? `Cybersecurity AI Assistant error: ${rawMsg.slice(0, 240)}`
        : 'Cybersecurity AI Assistant could not complete the request. Please try again.',
    });
  }
});

// Multi-Format QR Code Security Analysis Endpoint
app.post('/api/analyze-qr', async (req: Request, res: Response) => {
  try {
    const { rawPayload, language, fallbackLanguage, scamCategoryHint } = req.body || {};
    if (!rawPayload || typeof rawPayload !== 'string' || !rawPayload.trim()) {
      res.status(400).json({ error: 'Decoded QR payload is empty or invalid.' });
      return;
    }

    const payload = rawPayload.trim();
    if (payload.length > 8000) {
      res.status(400).json({ error: 'QR payload exceeds maximum length of 8,000 characters.' });
      return;
    }

    const parsedQr = parseQrPayload(payload);
    const reqLang = typeof language === 'string' && language.trim() ? language.trim() : 'auto';
    const fbLang = typeof fallbackLanguage === 'string' && fallbackLanguage.trim() ? fallbackLanguage.trim() : 'en';
    const detectedLang =
      reqLang === 'auto'
        ? detectLanguageFromText(parsedQr.textForAnalysis || payload, fbLang)
        : getLanguageInfo(reqLang, 'high');
    const localCopy = getLocalizedScamCopy(detectedLang.code);

    const warningSigns: string[] = [];
    const safeIndicators: string[] = [];
    const safetySuggestions = new Set<string>();
    const flaggedTokens = new Set<string>();
    let score = 6;
    let category = parsedQr.formatLabel;
    let explanation = '';
    let relatedGuideId: string | undefined;

    const qrContributions: ScoreIndicatorContribution[] = [
      {
        id: 'qr_baseline',
        label: 'Unverified QR Matrix Baseline',
        impact: 6,
        impactType: 'baseline',
        detail: 'Encoded QR payloads start with a +6 baseline caution until inspected.',
      },
    ];
    const applyQrFloor = (
      floor: number,
      id: string,
      label: string,
      detail: string,
      matchedEvidence?: string
    ) => {
      const prev = score;
      score = Math.max(score, floor);
      qrContributions.push({
        id,
        label,
        impact: score > prev ? score - prev : 0,
        impactType: score > prev ? 'floor' : 'increase',
        detail:
          score > prev
            ? `${detail} (raised floor from ${prev} to ${score})`
            : `${detail} (threshold ${floor} already covered by higher score ${prev})`,
        matchedEvidence,
      });
    };

    const firedQrChecks = new Set<string>();

    // 1. Inspect any URLs inside the QR code (target URL, redirect param, embedded UPI url, email/SMS/vCard links)
    const urlTextForCheck = parsedQr.urlsToInspect.length > 0 ? parsedQr.urlsToInspect.join(' ') : '';
    const urlSummary = urlTextForCheck
      ? await analyzeUrlsInText(urlTextForCheck, { skipLiveCheck: false })
      : null;

    const urlDetails = (urlSummary?.findings || []).map((f) => ({
      rawUrl: f.rawUrl,
      normalizedUrl: f.normalizedUrl,
      hostname: f.hostname,
      protocol: f.protocol,
      isShortener: f.isShortener,
      redirectChain: f.redirectChain,
      resolvedDestinationUrl: f.resolvedDestinationUrl,
      redirectStatus: f.redirectStatus,
      impersonatedBrand: f.impersonatedBrand,
      isOfficialTrustedDomain: f.isOfficialTrustedDomain,
      liveReputation: f.liveReputation,
      liveThreatTypes: f.liveThreatTypes,
    }));

    if (urlSummary && urlSummary.findings.length > 0) {
      for (const f of urlSummary.findings) {
        if (!f.isValidFormat) {
          firedQrChecks.add('url_structure');
          applyQrFloor(52, `qr_malformed_${f.rawUrl}`, 'Malformed URL Structure', `Malformed URL (${f.rawUrl})`, f.rawUrl);
          warningSigns.push(`Malformed or suspicious URL structure detected (${f.rawUrl}).`);
          flaggedTokens.add(f.rawUrl);
        }
        if (f.liveReputation === 'malicious') {
          firedQrChecks.add('live_blocklist');
          applyQrFloor(
            92,
            `qr_live_${f.hostname}`,
            'Live Threat Intelligence Blocklist',
            `Flagged for ${f.liveThreatTypes.join(', ')}`,
            f.hostname || f.rawUrl
          );
          warningSigns.push(`Live threat intelligence flagged ${f.hostname} (${f.liveThreatTypes.join(', ')}).`);
          flaggedTokens.add(f.hostname || f.rawUrl);
          relatedGuideId = 'guide-phishing';
        }
        if (f.impersonatedBrand) {
          firedQrChecks.add('brand_impersonation');
          const reasonLabel =
            f.impersonationReason === 'misleading_subdomain'
              ? 'misleading subdomain spoofing'
              : f.impersonationReason === 'typosquatting'
                ? 'lookalike typosquatting domain'
                : 'unauthorized brand keyword in domain';
          applyQrFloor(
            84,
            `qr_brand_${f.hostname}`,
            'Brand Impersonation / Lookalike Domain',
            `Possible ${f.impersonatedBrand} impersonation via ${reasonLabel}`,
            f.hostname
          );
          warningSigns.push(`Possible ${f.impersonatedBrand} impersonation via ${reasonLabel} (${f.hostname}).`);
          flaggedTokens.add(f.hostname);
          relatedGuideId = 'guide-phishing';
        }
        if (f.isIpAddress) {
          firedQrChecks.add('obfuscated_host');
          applyQrFloor(74, `qr_ip_${f.hostname}`, 'Raw IP Address Host', `Points to IP ${f.hostname}`, f.hostname);
          warningSigns.push(`QR link points directly to a raw IP address (${f.hostname}) instead of a verified domain.`);
          flaggedTokens.add(f.hostname);
        }
        if (f.isPunycode) {
          firedQrChecks.add('obfuscated_host');
          applyQrFloor(72, `qr_puny_${f.hostname}`, 'Punycode Homograph Domain', `Internationalized domain ${f.hostname}`, f.hostname);
          warningSigns.push(`Internationalized Punycode domain (${f.hostname}) may disguise homograph lookalike characters.`);
          flaggedTokens.add(f.hostname);
        }
        if (f.hasCredentialAtSymbol) {
          firedQrChecks.add('obfuscated_host');
          applyQrFloor(78, `qr_at_${f.hostname}`, 'Credential "@" Redirect Trick', 'URL uses @ host obfuscation', f.rawUrl);
          warningSigns.push('URL contains an "@" credential obfuscation symbol to mask the real destination host.');
          flaggedTokens.add(f.rawUrl);
        }
        if (f.hasDangerousExtension) {
          firedQrChecks.add('executable_command');
          applyQrFloor(86, `qr_apk_${f.hostname}`, 'APK / Executable Download', 'Triggers direct executable/APK download', f.rawUrl);
          warningSigns.push('QR code triggers a direct executable or APK file download—common in banking spyware scams.');
          flaggedTokens.add(f.rawUrl);
          relatedGuideId = 'guide-malware';
        }
        if (f.hasCredentialHarvestingPath || f.hasGenericBankPhishCue) {
          firedQrChecks.add('credential_path');
          applyQrFloor(78, `qr_cred_${f.hostname}`, 'Credential / KYC Harvesting Path', `Suspicious login/KYC path in ${f.hostname}`, f.hostname);
          warningSigns.push(`Phishing login/KYC/credential path detected in URL (${f.hostname}).`);
          flaggedTokens.add(f.hostname);
          relatedGuideId = 'guide-phishing';
        }
        if (f.hasFakePrizeSlug) {
          firedQrChecks.add('prize_lure');
          applyQrFloor(76, `qr_prize_${f.hostname}`, 'Fake Reward / Prize Slug', 'URL path promotes prize/lottery bait', f.hostname);
          warningSigns.push('URL contains fake reward, lottery, or prize-claim bait.');
          flaggedTokens.add(f.hostname);
        }
        if (f.isShortener) {
          if (f.redirectStatus === 'resolved_malicious') {
            firedQrChecks.add('redirect_shortener');
            applyQrFloor(
              86,
              `qr_short_mal_${f.hostname}`,
              'Shortener Redirecting to Threat Target',
              `Redirects to malicious destination (${f.resolvedDestinationUrl || 'hidden'})`,
              f.hostname
            );
            warningSigns.push(
              `Shortened QR link (${f.hostname}) redirects to a high-risk destination (${f.resolvedDestinationUrl || 'hidden'}).`
            );
          } else if (f.redirectStatus === 'resolved_official') {
            safeIndicators.push(
              `Shortened QR link (${f.hostname}) resolved safely to official domain ${f.resolvedDestinationUrl}.`
            );
          } else {
            firedQrChecks.add('redirect_shortener');
            applyQrFloor(44, `qr_short_${f.hostname}`, 'Shortened / Hidden Destination URL', `Hides final target via ${f.hostname}`, f.hostname);
            warningSigns.push(
              `Shortened URL (${f.hostname}) hides its final destination${
                f.resolvedDestinationUrl ? ` (${f.resolvedDestinationUrl})` : ' and could not be verified'
              }.`
            );
          }
          flaggedTokens.add(f.hostname);
        } else if (f.hasRedirectParam || f.resolvedDestinationUrl) {
          if (f.redirectStatus === 'resolved_malicious') {
            firedQrChecks.add('redirect_shortener');
            applyQrFloor(
              84,
              `qr_redir_mal_${f.hostname}`,
              'Malicious Embedded Redirect',
              `Forwards to suspicious target (${f.resolvedDestinationUrl || f.embeddedRedirectTarget})`,
              f.resolvedDestinationUrl || f.embeddedRedirectTarget
            );
            warningSigns.push(
              `Embedded redirect sends users to a suspicious target (${f.resolvedDestinationUrl || f.embeddedRedirectTarget}).`
            );
          } else if (f.redirectStatus !== 'resolved_official') {
            firedQrChecks.add('redirect_shortener');
            applyQrFloor(
              42,
              `qr_redir_ext_${f.hostname}`,
              'Unverified Redirect Parameter',
              `Forwards to unverified target (${f.resolvedDestinationUrl || f.embeddedRedirectTarget || 'unknown'})`,
              f.resolvedDestinationUrl || f.embeddedRedirectTarget
            );
            warningSigns.push(
              `Redirect parameter forwards users to an unverified external target (${
                f.resolvedDestinationUrl || f.embeddedRedirectTarget || 'unknown'
              }).`
            );
          }
        }
        if (f.protocol === 'http:') {
          firedQrChecks.add('unencrypted_channel');
          const prev = score;
          score = Math.max(score + 12, 32);
          qrContributions.push({
            id: `qr_http_${f.hostname}`,
            label: 'Unencrypted HTTP Transport',
            impact: score - prev,
            impactType: 'increase',
            detail: `Unencrypted HTTP connection (+12 / min floor 32) on ${f.hostname}.`,
            matchedEvidence: 'http://',
          });
          warningSigns.push(`Unencrypted HTTP connection (${f.hostname}) exposes submitted data in plain text.`);
        }
        if (!f.isOfficialTrustedDomain && f.hasSuspiciousTld) {
          firedQrChecks.add('url_structure');
          applyQrFloor(46, `qr_tld_${f.hostname}`, 'High-Abuse Domain TLD', `Domain uses high-abuse TLD (${f.hostname})`, f.hostname);
          warningSigns.push(`Domain uses a high-abuse top-level domain (${f.hostname}).`);
          flaggedTokens.add(f.hostname);
        }
        if (!f.isOfficialTrustedDomain && f.hasSuspiciousParamsOrPath && !f.hasCredentialHarvestingPath) {
          firedQrChecks.add('url_structure');
          applyQrFloor(42, `qr_params_${f.hostname}`, 'Suspicious URL Parameters', `Suspicious parameters on ${f.hostname}`, f.hostname);
          warningSigns.push(`Suspicious verification or lure keywords appear in URL (${f.hostname}).`);
        }
        if (
          f.isOfficialTrustedDomain &&
          f.protocol !== 'http:' &&
          f.liveReputation !== 'malicious' &&
          !f.hasDangerousExtension
        ) {
          safeIndicators.push(`Matches recognized official/trusted domain (${f.hostname}) over HTTPS.`);
        } else if (f.isValidFormat && !f.isOfficialTrustedDomain && warningSigns.length === 0) {
          firedQrChecks.add('unverified_domain');
          applyQrFloor(
            28,
            `qr_unverified_${f.hostname}`,
            'Unverified Third-Party Domain',
            `External domain (${f.hostname}) is not on the recognized official list`,
            f.hostname
          );
          warningSigns.push(
            `External third-party domain (${f.hostname}) could not be verified as an official portal; confirm authenticity before entering personal or payment info.`
          );
        }
      }
      if (score >= 45) {
        safetySuggestions.add('Do not enter passwords, OTPs, card numbers, or KYC details on this page.');
        safetySuggestions.add('Open the official brand website or mobile app directly instead of trusting the QR redirect.');
      }
    }

    // 2. Format-specific risk analysis
    if (parsedQr.format === 'UPI_PAYMENT' && parsedQr.upi) {
      const upi = parsedQr.upi;
      const knownHandles = new Set([
        'oksbi', 'okhdfcbank', 'okicici', 'okaxis', 'ybl', 'ibl', 'axl', 'paytm',
        'ptyes', 'ptsbi', 'pthdfc', 'ptaxis', 'sbi', 'upi', 'icici', 'hdfcbank',
        'axisbank', 'kotak', 'apl', 'rapl', 'fbl', 'indus', 'yesbank', 'bandhan',
        'federal', 'barodampay', 'mahb', 'cnrb', 'unionbank', 'pnb', 'ikwik',
        'pingpay', 'jio', 'airtel', 'freecharge', 'slice', 'jupiteraxis', 'naviaxis',
        'superyes', 'hdfcbankjd', 'yespay', 'idfcbank', 'postbank', 'cbin', 'sib',
      ]);

      if (upi.action === 'collect' || upi.action === 'mandate') {
        firedQrChecks.add('upi_collect');
        applyQrFloor(
          82,
          'qr_upi_collect',
          localCopy.scoreTransparency.checks.upi_collect_trap,
          `Encodes UPI "${upi.action.toUpperCase()}" debit/mandate request`,
          `upi://${upi.action}`
        );
        category = 'UPI Payment Collection Scam';
        warningSigns.push(
          `QR encodes a UPI "${upi.action.toUpperCase()}" request—authorizing it debits your bank account or creates an auto-debit mandate.`
        );
        safetySuggestions.add('Cancel immediately if someone sent this QR claiming you will receive money, a refund, or a prize.');
        relatedGuideId = 'guide-upi-scams';
      }

      if (upi.payeeAddress) {
        const normalizedVpa = upi.payeeAddress.toLowerCase();
        const vpaValid = /^[a-z0-9.\-_]{2,64}@[a-z0-9]{2,32}$/.test(normalizedVpa);
        if (!vpaValid) {
          firedQrChecks.add('upi_syntax');
          applyQrFloor(62, 'qr_upi_invalid', 'Invalid UPI VPA Syntax', `Malformed payee address (${upi.payeeAddress})`, upi.payeeAddress);
          warningSigns.push(`Invalid UPI address syntax (${upi.payeeAddress}).`);
          flaggedTokens.add(upi.payeeAddress);
        } else {
          const [localPart, handle] = normalizedVpa.split('@');
          const handleRecognized = knownHandles.has(handle);
          if (!handleRecognized) {
            firedQrChecks.add('unrecognized_psp');
            applyQrFloor(44, 'qr_upi_psp', 'Unrecognized UPI PSP Handle', `Handle @${handle} requires manual verification`, `@${handle}`);
            warningSigns.push(`Uncommon or unrecognized UPI PSP bank handle (@${handle}) requires manual verification.`);
            flaggedTokens.add(`@${handle}`);
          } else {
            safeIndicators.push(`Recognized NPCI UPI bank handle (@${handle}) with valid VPA syntax.`);
          }

          const scamKeywords = [
            'kyc', 'refund', 'cashback', 'prize', 'lottery', 'winner', 'reward',
            'helpline', 'customercare', 'support', 'verify', 'unblock', 'collect',
            'customs', 'police', 'rbi', 'pmcare', 'army', 'olx', 'claim', 'bonus',
          ];
          const combinedLower = `${localPart} ${(upi.payeeName || '').toLowerCase()} ${(upi.note || '').toLowerCase()}`;
          const matched = scamKeywords.filter((kw) => combinedLower.includes(kw));
          if (matched.length > 0) {
            firedQrChecks.add('upi_keywords');
            applyQrFloor(
              78,
              'qr_upi_keywords',
              localCopy.scoreTransparency.checks.kyc_impersonation,
              `Impersonation/scam keywords in payment QR`,
              matched.join(', ')
            );
            category = 'UPI Fraud / Impersonation QR';
            warningSigns.push(`Suspicious scam or impersonation keyword(s) found in payment QR: ${matched.join(', ')}.`);
            matched.forEach((m) => flaggedTokens.add(m));
            relatedGuideId = 'guide-upi-scams';
          }

          if (
            Boolean(upi.amount && Number(upi.amount) > 0) &&
            /(reward|prize|lottery|winner|cashback|refund|gift|claim|bonus|lucky)/i.test(combinedLower)
          ) {
            firedQrChecks.add('upi_collect');
            applyQrFloor(
              85,
              'qr_upi_pay_to_receive',
              localCopy.scoreTransparency.checks.upi_collect_trap,
              `Pre-filled outgoing ₹${upi.amount} payment paired with prize/refund bait`,
              `₹${upi.amount}`
            );
            category = 'UPI Pay-to-Receive Trap';
            warningSigns.push(
              `Pre-filled outgoing payment of ₹${upi.amount} paired with prize/refund bait—scanning sends money out of your account.`
            );
            relatedGuideId = 'guide-upi-scams';
          }
        }
      } else if (upi.action === 'emvco') {
        safeIndicators.push('Structured BharatQR / EMVCo merchant QR payload detected.');
      } else {
        firedQrChecks.add('upi_syntax');
        applyQrFloor(58, 'qr_upi_missing_vpa', 'Missing UPI Payee VPA', 'Payment QR omits payee VPA parameter');
        warningSigns.push('UPI payment QR is missing a valid payee VPA (pa) parameter.');
      }

      safetySuggestions.add('Verify the registered beneficiary name and exact amount inside your UPI app before entering your PIN.');
      safetySuggestions.add('Remember: you NEVER need to scan a QR code or enter your UPI PIN to receive money or refunds.');
    } else if (parsedQr.format === 'WIFI' && parsedQr.wifi) {
      const enc = (parsedQr.wifi.encryption || 'OPEN').toUpperCase();
      if (enc === 'NOPASS' || enc === 'OPEN' || enc === 'WEP') {
        firedQrChecks.add('unencrypted_channel');
        applyQrFloor(48, 'qr_wifi_open', 'Open / Weak Wi-Fi Encryption', `Wi-Fi uses ${enc} security`, enc);
        warningSigns.push(`Wi-Fi QR uses ${enc === 'WEP' ? 'weak WEP' : 'unencrypted Open'} security, exposing traffic to eavesdropping.`);
        safetySuggestions.add('Avoid banking, UPI payments, or password logins on open public Wi-Fi; confirm the SSID with staff.');
      } else {
        applyQrFloor(12, 'qr_wifi_wpa', 'Encrypted Wi-Fi Connection Verification', `Uses ${enc} encryption (+12 venue verification baseline)`, enc);
        safeIndicators.push(`Uses encrypted ${enc} Wi-Fi authentication.`);
        safetySuggestions.add('Confirm the Wi-Fi network name matches an official sign from the venue before connecting.');
      }
    } else if (parsedQr.format === 'PHONE') {
      if (parsedQr.ussdSuspected) {
        firedQrChecks.add('executable_command');
        applyQrFloor(88, 'qr_phone_ussd', 'Malicious USSD / MMI Dialer Command', 'Encodes call-forwarding/MMI USSD code', parsedQr.raw);
        category = 'Malicious USSD / Call-Forwarding QR';
        warningSigns.push(
          'QR encodes a USSD / MMI dialer command (e.g. *21* call forwarding), which can divert your OTP calls or SMS to attackers.'
        );
        safetySuggestions.add('Do NOT press dial or execute USSD codes from unknown QR posters or flyers.');
      } else {
        const dialNum = parsedQr.extractedFields[0]?.value || '';
        if (/^(\+92|\+234|\+880|\+371|\+881|\+882)/.test(dialNum.replace(/\s+/g, ''))) {
          firedQrChecks.add('intl_caller');
          applyQrFloor(52, 'qr_phone_intl', 'High-Risk International Dial Prefix', 'Suspicious cross-border prefix in tel QR', dialNum);
          warningSigns.push('Phone QR dials an international prefix frequently abused in support/impersonation scams.');
        } else {
          safeIndicators.push('Standard telephone dialer QR with no hidden USSD forwarding command.');
        }
        safetySuggestions.add('Verify the phone number against the official company website before placing a call.');
      }
    } else if (parsedQr.format === 'APP_LINK') {
      const scheme = parsedQr.suspiciousUriScheme || 'intent';
      firedQrChecks.add('executable_command');
      if (scheme === 'javascript' || scheme === 'data') {
        applyQrFloor(92, 'qr_app_script', 'Executable Script / Data URI QR', `Dangerous "${scheme}:" payload`, `${scheme}:`);
        category = 'Executable Script / Data URI QR';
        warningSigns.push(`Dangerous "${scheme}:" payload can execute malicious browser scripts or deceptive fake pages.`);
      } else {
        applyQrFloor(46, 'qr_app_intent', 'Deep-Link / App Intent QR', `Launches external scheme (${scheme}://)`, `${scheme}://`);
        warningSigns.push(`Deep-link QR (${scheme}://) attempts to launch an external app or installer directly.`);
      }
      safetySuggestions.add('Never install APKs or unknown apps launched from QR codes; use official app stores only.');
    }

    let inheritedTextBreakdown: ScoreBreakdown | undefined;
    // 3. Hybrid scam text check for Text / SMS / Email / vCard / mixed notes
    if (
      parsedQr.format === 'TEXT' ||
      parsedQr.format === 'SMS' ||
      parsedQr.format === 'EMAIL' ||
      parsedQr.format === 'VCARD'
    ) {
      const textScan = await analyzeMessageHybrid({
        content: parsedQr.raw,
        contentType:
          parsedQr.format === 'SMS'
            ? 'SMS'
            : parsedQr.format === 'EMAIL'
              ? 'Email'
              : 'General',
        language: reqLang,
        fallbackLanguage: fbLang,
        scamCategoryHint: typeof scamCategoryHint === 'string' ? scamCategoryHint : undefined,
        aiClient: getGenAIClient(),
      });
      if (textScan.riskScore > score) {
        score = textScan.riskScore;
        inheritedTextBreakdown = textScan.scoreBreakdown;
      }
      for (const w of textScan.warningSigns) {
        if (!warningSigns.includes(w)) warningSigns.push(w);
      }
      for (const tok of textScan.suspiciousKeywords) {
        flaggedTokens.add(tok);
      }
      for (const s of textScan.safetyActions) {
        safetySuggestions.add(s);
      }
      if (textScan.explanation && score >= 25) {
        explanation = textScan.explanation;
      }
      if (textScan.messageCategory && score >= 25) {
        category = textScan.messageCategory;
      }
      if (textScan.recommendationDetails?.relatedGuideId) {
        relatedGuideId = textScan.recommendationDetails.relatedGuideId;
      }
    }

    const clampedScore = Math.max(0, Math.min(100, Math.round(score)));
    const verdict: 'Safe' | 'Suspicious' | 'High Risk' =
      clampedScore >= 60 ? 'High Risk' : clampedScore >= 25 ? 'Suspicious' : 'Safe';
    const riskLevel =
      verdict === 'High Risk' ? 'High Risk' : verdict === 'Suspicious' ? 'Medium Risk' : 'Low Risk';

    if (verdict !== 'Safe') {
      // Never present false reassurance when suspicious or high-risk signals exist
      safeIndicators.length = 0;
    } else if (safeIndicators.length === 0) {
      safeIndicators.push(`Standard ${parsedQr.formatLabel} structure with no phishing links or scam keywords detected.`);
    }

    if (!explanation) {
      if (verdict === 'High Risk') {
        explanation =
          warningSigns[0] ||
          'High-risk phishing, redirect, or payment fraud indicators were detected inside this QR code. Avoid opening or paying through it.';
      } else if (verdict === 'Suspicious') {
        explanation =
          warningSigns[0] ||
          'Suspicious or unverified indicators were found in this QR payload. Inspect the extracted destination carefully before proceeding.';
      } else {
        explanation = `This ${parsedQr.formatLabel} passed structural, link, and scam-pattern checks with no malicious redirects or phishing indicators found.`;
      }
    }

    if (safetySuggestions.size === 0) {
      if (verdict === 'Safe') {
        safetySuggestions.add('Always double-check the domain or merchant name on your screen before approving any action.');
        safetySuggestions.add('Keep CyberShield open to verify unfamiliar QR stickers before scanning them in public places.');
      } else {
        safetySuggestions.add('Do not submit credentials, OTPs, or payments through unverified QR destinations.');
        safetySuggestions.add('Report suspected payment or phishing scams via Cybercrime Helpline 1930 or cybercrime.gov.in.');
      }
    }

    const qrAbsentList: AbsentIndicatorCheck[] = [
      !firedQrChecks.has('live_blocklist')
        ? { id: 'qr_live_blocklist', label: 'Live Threat Intelligence Blocklist Match' }
        : null,
      !firedQrChecks.has('brand_impersonation')
        ? { id: 'qr_brand', label: 'Brand Impersonation / Lookalike Domain' }
        : null,
      !firedQrChecks.has('credential_path')
        ? { id: 'qr_cred_path', label: localCopy.scoreTransparency.checks.credential_theft }
        : null,
      !firedQrChecks.has('upi_collect') && !firedQrChecks.has('upi_keywords')
        ? { id: 'qr_upi_trap', label: localCopy.scoreTransparency.checks.upi_collect_trap }
        : null,
      !firedQrChecks.has('executable_command')
        ? { id: 'qr_exec', label: 'Malicious APK / Executable Script / USSD Command' }
        : null,
      !firedQrChecks.has('obfuscated_host')
        ? { id: 'qr_obf', label: 'Obfuscated IP Address / "@" Redirect / Punycode' }
        : null,
      !firedQrChecks.has('redirect_shortener')
        ? { id: 'qr_redir', label: 'Hidden URL Shortener or Suspicious Redirect' }
        : null,
      !firedQrChecks.has('unencrypted_channel')
        ? { id: 'qr_http_open', label: 'Unencrypted HTTP Link / Open Wi-Fi' }
        : null,
    ].filter((x): x is AbsentIndicatorCheck => Boolean(x));

    const qrRiskCount = qrContributions.filter((c) => c.impactType !== 'baseline').length;
    const qrScoreBreakdown: ScoreBreakdown = inheritedTextBreakdown
      ? {
          ...inheritedTextBreakdown,
          finalScore: clampedScore,
          reachedMaxScore: clampedScore === 100,
        }
      : {
          finalScore: clampedScore,
          maxPossibleScore: 100,
          ruleScore: clampedScore,
          aiScore: null,
          ruleWeightPercent: 100,
          aiWeightPercent: 0,
          isMultiVectorCritical: qrRiskCount >= 2 && clampedScore >= 81,
          reachedMaxScore: clampedScore === 100,
          summary:
            qrRiskCount === 0
              ? `Scored ${clampedScore}/100 (Safe): Carries only the +${clampedScore} baseline QR caution with zero phishing, malware, redirect, or payment-trap indicators.`
              : clampedScore === 100
                ? `Reached 100/100 genuinely across ${qrRiskCount} critical QR threat indicators.`
                : `Scored ${clampedScore}/100 from ${qrRiskCount} detected QR risk indicator(s); highest triggered risk threshold governed the score while ${qrAbsentList.length} other threat checks were absent.`,
          calculationNote:
            qrRiskCount === 0
              ? `QR Format Baseline: +${clampedScore} (0 threats found) -> Final: ${clampedScore}/100`
              : `QR Inspector Rules (${qrRiskCount} trigger${qrRiskCount === 1 ? '' : 's'}) -> Governing Score: ${clampedScore}/100`,
          detectedIndicators: qrContributions,
          dampeners: [],
          absentIndicators: qrAbsentList,
          labels: localCopy.scoreTransparency.labels,
        };

    res.json({
      rawPayload: payload,
      format: parsedQr.format,
      formatLabel: parsedQr.formatLabel,
      verdict,
      riskLevel,
      riskScore: clampedScore,
      confidence: clampedScore >= 60 ? 92 : clampedScore >= 25 ? 85 : 88,
      category,
      summary: explanation,
      extractedFields: parsedQr.extractedFields,
      upi: parsedQr.upi,
      wifi: parsedQr.wifi,
      urlDetails,
      warningSigns,
      safeIndicators,
      safetySuggestions: Array.from(safetySuggestions).slice(0, 5),
      flaggedTokens: Array.from(flaggedTokens),
      relatedGuideId,
      detectedLanguage: detectedLang,
      scoreBreakdown: qrScoreBreakdown,
      disclaimer: localCopy.disclaimer,
    });
  } catch (err: any) {
    console.error('QR analyze error:', err);
    res.status(500).json({
      error: err?.message || 'Unable to inspect QR code payload. Please try again.',
    });
  }
});

export default app;

