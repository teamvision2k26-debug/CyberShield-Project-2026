import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import { analyzeMessageHybrid } from './server/scamEngine';
import { analyzeUrlsInText } from './server/urlAnalyzer';
import {
  detectLanguageFromText,
  getLanguageInfo,
  getLocalizedScamCopy,
} from './server/languageUtils';
import { getPaginatedAwarenessVideos } from './server/awarenessVideosCatalog';

dotenv.config();

const app = express();
// AI Studio dev server strictly runs on port 3000 (do not use Cloud Run process.env.PORT which is internal 8080)
const PORT = 3000;
const isProduction = process.env.NODE_ENV === 'production';

app.use(express.json({ limit: '10mb' }));

// Health check endpoint
app.get('/api/health', (req: Request, res: Response) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    geminiConfigured: Boolean(process.env.GEMINI_API_KEY),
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

// Initialize GoogleGenAI client if API key is present
const getGenAIClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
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

    const handleRecognized = knownHandles.has(handle);
    if (!handleRecognized) {
      score += 39; // 45/100 -> Medium Risk / Flagged for Verification (never auto-declared safe or critical fraud alone)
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
      score = Math.max(score + 50, 76);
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
      score = Math.max(score + 48, 74);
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
        score = Math.max(score + 35, 84);
        detectedCategory = localCopy.categories.scamPhishingUrl;
        warningSigns.push(`QR payment URI embeds a suspicious or phishing URL (${parsedUrl}).`);
        whySuspicious.push('Attackers attach deceptive merchant or verification links inside UPI QR parameters.');
        suggestionsSet.add('Do not open the embedded website link attached to this UPI QR code.');
      } else if (embeddedUrlAnalysis.hasUnverifiedExternalUrl || embeddedUrlAnalysis.hasShortenedUrl) {
        score = Math.max(score + 20, 44);
        warningSigns.push(`UPI QR contains an unverified external merchant URL (${parsedUrl}).`);
      }
    }

    const clampedScore = Math.max(0, Math.min(100, score));
    const isUnfamiliarHandleOnly = !handleRecognized && matchedKeywords.length === 0 && !payToReceiveCue && !prizeInNote;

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

// Multilingual Text-to-Speech Endpoint (English, Kannada, Hindi)
app.post('/api/tts', async (req: Request, res: Response) => {
  try {
    const { text, language } = req.body || {};
    const rawLang = typeof language === 'string' && language.trim() ? language.trim() : 'en';
    const langInfo = getLanguageInfo(rawLang, 'high');

    if (!text || typeof text !== 'string' || !text.trim()) {
      res.status(400).json({ error: 'Text is required for speech synthesis.' });
      return;
    }

    const chunks = splitTtsChunks(text, 175);
    if (!chunks.length) {
      res.status(400).json({ error: 'Text is empty after normalization.' });
      return;
    }

    // Optional Gemini TTS if configured
    const ai = getGenAIClient();
    if (ai && chunks.join(' ').length <= 1200) {
      try {
        const langInstruction = `Speak naturally and clearly in ${langInfo.name} (${langInfo.bcp47}) with accurate native pronunciation.`;

        const response = await ai.models.generateContent({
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
                prebuiltVoiceConfig: { voiceName: 'Kore' },
              },
            },
          },
        });

        const inlinePart = response.candidates?.[0]?.content?.parts?.[0]?.inlineData;
        const base64Audio = inlinePart?.data;
        if (base64Audio) {
          res.json({
            mimeType: inlinePart?.mimeType || 'audio/wav',
            audioChunks: [base64Audio],
            engine: 'gemini-tts',
            language: langInfo.code,
          });
          return;
        }
      } catch (geminiErr) {
        console.warn('Gemini TTS fallback to Google Translate TTS:', geminiErr);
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
        ? `Transcribe the spoken audio accurately in ${getLanguageInfo(String(languageHint)).name}. Preserve the native script (English, Kannada, or Hindi). Return only the transcribed text.`
        : 'Transcribe the spoken audio accurately in English, Kannada, or Hindi using its native script. Return only the transcribed text.';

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

// Dedicated Cybersecurity AI Assistant Endpoint (Strictly Cybersecurity-Restricted)
app.post('/api/cyber-assistant', async (req: Request, res: Response) => {
  try {
    const { message, history, language } = req.body || {};
    if (!message || typeof message !== 'string' || !message.trim()) {
      res.status(400).json({ error: 'Please enter a cybersecurity question.' });
      return;
    }

    const cleanMessage = message.trim();
    if (cleanMessage.length > 2000) {
      res.status(400).json({ error: 'Question must be under 2,000 characters.' });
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

    const uiLang: 'en' | 'kn' | 'hi' =
      language === 'kn' || language === 'hi' ? language : 'en';
    const detectedUserLang = detectLanguageFromText(cleanMessage, uiLang);
    const targetLang =
      detectedUserLang.code === 'kn' || detectedUserLang.code === 'hi' || detectedUserLang.code === 'en'
        ? detectedUserLang
        : getLanguageInfo(uiLang, 'high');

    const safeHistory: Array<{ role: 'user' | 'assistant'; text: string }> = Array.isArray(history)
      ? history
          .slice(-8)
          .filter(
            (m: any) =>
              m &&
              (m.role === 'user' || m.role === 'assistant') &&
              typeof m.text === 'string' &&
              m.text.trim().length > 0
          )
          .map((m: any) => ({
            role: m.role === 'assistant' ? 'assistant' : 'user',
            text: m.text.trim().slice(0, 1200),
          }))
      : [];

    const conversationTranscript = safeHistory.length
      ? `${safeHistory
          .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text}`)
          .join('\n')}\nUser: ${cleanMessage}`
      : `User: ${cleanMessage}`;

    const langLabel = `${targetLang.name} (${targetLang.nativeName})`;

    const assistantConfig = {
      systemInstruction: `You are CyberShield AI Assistant, a dedicated, beginner-friendly cybersecurity expert supporting English, Kannada (ಕನ್ನಡ), and Hindi (हिन्दी).

ALLOWED TOPICS ONLY:
- Scam and fraud prevention (UPI scams, banking fraud, Instagram/WhatsApp/Facebook/Telegram/YouTube/Snapchat scams, gaming scams, online shopping scams, job scams, AI/deepfake scams)
- Phishing and suspicious messages, links, QR codes, emails, or calls
- Social media security and privacy settings
- Password hygiene, passkeys, and multi-factor authentication (2FA)
- Online privacy and personal data protection
- Cyber threats, malware, ransomware, and APK/remote-access app awareness
- Digital safety and safe browsing habits
- Cyber incident response (immediate steps if hacked/scammed, freezing bank cards, reporting to India Cybercrime Helpline 1930 or cybercrime.gov.in)

STRICT TOPIC RESTRICTION:
If the user's question is NOT related to cybersecurity, online safety, scams, digital privacy, or cyber incident response (for example: cooking recipes, sports scores, general school math/history homework, entertainment/movies, weather, general non-security coding, relationship advice, etc.), you MUST set isCybersecurityTopic = false and politely explain in ${langLabel} that CyberShield AI Assistant is strictly restricted to cybersecurity topics, then invite them to ask a cybersecurity or online safety question. Do NOT answer the off-topic question even partially.

RESPONSE STYLE:
- Keep explanations concise (3 to 5 clear sentences), jargon-free, practical, and beginner-friendly.
- Never claim you performed a live external website/account scan unless the user runs the CyberShield Scam Checker tools.
- Include 2 to 4 concrete safetyTips in ${langLabel} when isCybersecurityTopic is true (or empty array if off-topic).`,
      responseMimeType: 'application/json',
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          isCybersecurityTopic: {
            type: Type.BOOLEAN,
            description: 'True only if the question is related to cybersecurity, scams, digital privacy, or online safety.',
          },
          topicCategory: {
            type: Type.STRING,
            description: 'Short cybersecurity category label in target language, or "Off-Topic".',
          },
          reply: {
            type: Type.STRING,
            description: 'Clear, beginner-friendly answer or polite off-topic refusal in target language.',
          },
          safetyTips: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: '2 to 4 practical action steps in target language (empty array if off-topic).',
          },
        },
        required: ['isCybersecurityTopic', 'topicCategory', 'reply', 'safetyTips'],
      },
    };

    const assistantContents = `Respond strictly in ${langLabel} to the latest user message.\n\nConversation:\n${conversationTranscript}`;
    let response;
    try {
      response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: assistantContents,
        config: assistantConfig,
      });
    } catch (primaryErr: any) {
      const msg = String(primaryErr?.message || '');
      const isQuota =
        primaryErr?.status === 429 || /429|RESOURCE_EXHAUSTED|rate[- ]?limit|quota/i.test(msg);
      if (!isQuota) throw primaryErr;
      response = await ai.models.generateContent({
        model: 'gemini-3.1-flash-lite',
        contents: assistantContents,
        config: assistantConfig,
      });
    }

    const rawText = (response.text ?? '').trim();
    const cleanedJson = rawText
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/```\s*$/i, '')
      .trim();
    const jsonMatch = cleanedJson.match(/\{[\s\S]*\}/);
    let parsed: Record<string, unknown> = {};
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

    res.json({
      isCybersecurityTopic:
        typeof parsed.isCybersecurityTopic === 'boolean' ? parsed.isCybersecurityTopic : true,
      topicCategory: typeof parsed.topicCategory === 'string' ? parsed.topicCategory : 'Cybersecurity',
      reply,
      safetyTips: Array.isArray(parsed.safetyTips)
        ? parsed.safetyTips.filter((t: unknown): t is string => typeof t === 'string' && t.trim().length > 0).slice(0, 4)
        : [],
      detectedLanguage: targetLang,
    });
  } catch (err: any) {
    console.error('Cyber assistant error:', err);
    let rawMsg = String(err?.message || '');
    let upstreamCode = typeof err?.status === 'number' ? err.status : undefined;
    try {
      const parsedErr = JSON.parse(rawMsg);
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
        error: 'The AI assistant is temporarily busy due to API rate limits. Please wait a minute and try your question again.',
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

// Setup Vite middleware in dev or static file serving in production
async function startServer() {
  if (!isProduction) {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: process.env.DISABLE_HMR !== 'true',
        watch: process.env.DISABLE_HMR === 'true' ? null : {},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req: Request, res: Response) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CyberShield Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
