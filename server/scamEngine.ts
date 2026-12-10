import { GoogleGenAI, Type } from '@google/genai';
import { analyzeUrlsInText, type UrlAnalysisSummary } from './urlAnalyzer';
import {
  detectLanguageFromText,
  getLanguageInfo,
  getLocalizedScamCopy,
  type DetectedLanguageInfo,
  type LocalizedScamCopy,
} from './languageUtils';

export type SupportedLanguage = string;
export type CanonicalRiskLevel = 'No Risk' | 'Low Risk' | 'Medium Risk' | 'High Risk' | 'Uncertain';
export type DetailedRiskLevel =
  | 'NO RISK'
  | 'LOW RISK'
  | 'MODERATE RISK'
  | 'MEDIUM RISK'
  | 'HIGH RISK'
  | 'CRITICAL RISK'
  | 'UNCERTAIN – NEEDS VERIFICATION';

export interface RiskScoringThresholds {
  noRisk: number;        // 0
  lowMax: number;        // 1..20
  moderateMax: number;   // 21..40
  mediumMax: number;     // 41..60
  highMax: number;       // 61..80
  criticalScore: number; // 81..100
}

export const RISK_SCORE_CONFIG: RiskScoringThresholds = {
  noRisk: 0,
  lowMax: 20,
  moderateMax: 40,
  mediumMax: 60,
  highMax: 80,
  criticalScore: 100,
};

export interface RuleSignal {
  id: string;
  category:
    | 'credential_theft'
    | 'upi_collect_trap'
    | 'kyc_suspension'
    | 'malware_apk_remote'
    | 'advance_fee_lure'
    | 'fake_support_impersonation'
    | 'authority_threat'
    | 'coercion_threat'
    | 'money_multiplication_lure'
    | 'instagram_scam'
    | 'whatsapp_scam'
    | 'facebook_scam'
    | 'telegram_scam'
    | 'youtube_scam'
    | 'snapchat_scam'
    | 'gaming_scam'
    | 'job_scam'
    | 'url_threat'
    | 'urgency_pressure'
    | 'vague_unverified';
  weight: number;
  floorScore?: number;
  matchedTerms: string[];
  warningMessage: string;
  subCategoryKey?: keyof ReturnType<typeof getLocalizedMessages>['categories'];
}

export interface BenignContextResult {
  matchedContexts: string[];
  dampeningPoints: number;
  isProtectiveOtpNotice: boolean;
  isRoutineBankNotice: boolean;
  isAcademicOrCollegeNotice: boolean;
  isGenuineDeliveryOrOrder: boolean;
  isCasualConversation: boolean;
}

export interface GeminiStructuredAssessment {
  detected_language_code?: string;
  detected_language_name?: string;
  detected_language_native?: string;
  localized_verdict_label?: string;
  risk_level: DetailedRiskLevel;
  risk_score: number;
  confidence: number;
  message_category: string;
  suspicious_indicators: string[];
  safe_indicators?: string[];
  suspicious_keywords: string[];
  explanation: string;
  recommended_actions: string[];
}

export interface ScamRecommendationDetails {
  classificationReason: string;
  suspiciousElements: string[];
  immediateAction: string;
  precautions: string[];
  relatedGuideId?: string;
}

export interface ScoreIndicatorContribution {
  id: string;
  label: string;
  impact: number;
  impactType: 'increase' | 'floor' | 'ai_blend' | 'dampener' | 'baseline';
  detail: string;
  matchedEvidence?: string;
}

export interface AbsentIndicatorCheck {
  id: string;
  label: string;
}

export interface ScoreBreakdown {
  finalScore: number;
  maxPossibleScore: number;
  ruleScore: number;
  aiScore?: number | null;
  ruleWeightPercent?: number;
  aiWeightPercent?: number;
  isMultiVectorCritical: boolean;
  reachedMaxScore: boolean;
  summary: string;
  calculationNote: string;
  detectedIndicators: ScoreIndicatorContribution[];
  dampeners: ScoreIndicatorContribution[];
  absentIndicators: AbsentIndicatorCheck[];
  labels?: LocalizedScamCopy['scoreTransparency']['labels'];
}

export interface HybridScanResponse {
  riskLevel: CanonicalRiskLevel;
  detailedRiskLevel: DetailedRiskLevel;
  riskScore: number;
  confidence: number;
  messageCategory: string;
  isVerifiedSafe: boolean;
  warningSigns: string[];
  safeIndicators?: string[];
  suspiciousKeywords: string[];
  explanation: string;
  safetyActions: string[];
  recommendationDetails: ScamRecommendationDetails;
  contentType: 'SMS' | 'WhatsApp' | 'Email' | 'URL' | 'General';
  disclaimer: string;
  engineNote: string;
  detectedLanguage?: DetectedLanguageInfo;
  localizedLabels?: LocalizedScamCopy['labels'] & { verdictLabel: string };
  scoreBreakdown?: ScoreBreakdown;
  urlSummary: {
    urlsFound: string[];
    hasMaliciousUrl: boolean;
    hasShortenedUrl: boolean;
    hasUnverifiedRedirect?: boolean;
    resolvedDestinations?: string[];
    liveCheckAvailable: boolean;
    liveThreatDetected: boolean;
    verificationStatusNote: string;
  };
}

export interface AnalyzeMessageOptions {
  content: string;
  contentType?: string;
  sender?: string;
  language?: string;
  fallbackLanguage?: string;
  scamCategoryHint?: string;
  aiClient?: GoogleGenAI | null;
  skipLiveUrlCheck?: boolean;
  skipGemini?: boolean;
}

function getLocalizedMessages(lang: string) {
  return getLocalizedScamCopy(lang);
}

// Localized copy dictionary moved to ./languageUtils.ts for shared multilingual support.

function detectBenignContext(text: string, sender: string | undefined, urlSummary: UrlAnalysisSummary): BenignContextResult {
  const lower = text.toLowerCase();
  const senderLower = (sender || '').toLowerCase();
  const combined = `${lower} ${senderLower}`;
  const matchedContexts: string[] = [];
  const hasSuspiciousOrUnverifiedLink =
    urlSummary.hasMaliciousUrl ||
    urlSummary.hasShortenedUrl ||
    urlSummary.hasUnverifiedExternalUrl;

  // Protective credential warning ("Do NOT share this OTP/PIN/password with anyone")
  const hasSensitiveCredWord =
    /\b(otp|one[\s-]?time[\s-]?password|pin|cvv|password|passcode|verification code)\b|ಓಟಿಪಿ|ಪಿನ್|ಪಾಸ್‌ವರ್ಡ್|ओटीपी|पिन|पासवर्ड|او\s*ٹی\s*پی|پن|پاس\s*ورڈ|ஒடிபி|பின்|கடவுச்சொல்|ఓటీపీ|పిన్|పాస్‌వర్డ్|ഒടിപി|പിൻ|പാസ്‌വേഡ്/i.test(
      lower
    );
  const hasDoNotShare =
    /(?:do\s*not|don't|never|not\s+to)\s+(?:share|disclose|forward|tell)|nobody\s+from\s+(?:the\s+)?bank\s+will\s+ask|if\s+you\s+made\s+this\s+change|safely\s+ignore|ಹಂಚಿಕೊಳ್ಳಬೇಡಿ|ಯಾರಿಗೂ\s+ತಿಳಿಸಬೇಡಿ|साझा\s*न\s*करें|किसी\s*को\s*न\s*बताएं|शेयर\s*न\s*करें|شیئر\s*نہ\s*کریں|پگھیر\s*نہ\s*کریں|பகிராதீர்கள்|யாரிடமும்\s*சொல்லாதீர்கள்|పంచుకోవద్దు|ఎవరికీ\s*చెప్పవద్దు|പങ്കിടരുത്|ആരോടും\s*പറയരുത്/i.test(
      lower
    );
  const isProtectiveOtpNotice = hasSensitiveCredWord && hasDoNotShare && !hasSuspiciousOrUnverifiedLink;
  if (isProtectiveOtpNotice) matchedContexts.push('protective_otp');

  // Academic / College announcement / Assignment reminder
  const isAcademicOrCollegeNotice =
    /(assignment|homework|semester|syllabus|timetable|exam\s+(?:schedule|timetable|hall|date)|lecture|professor|faculty|department\s+of|(?:dept|department|college)\s+notice|lab\s+(?:session|shifted|schedule|manual)|submission\s+deadline|project\s+review|hackathon|attendance|campus|vtu|internal\s+assessment|practical\s+exam|ನಿಯೋಜನೆ|ಪರೀಕ್ಷೆ|ಕಾಲೇಜು|ತರಗತಿ|असाइनमेंट|परीक्षा|कॉलेज|कक्षा|प्रोफेसर)/i.test(
      combined
    ) &&
    !hasSuspiciousOrUnverifiedLink &&
    !/(pay\s+fee\s+to\s+upi|enter\s+pin|lottery|customs)/i.test(lower);
  if (isAcademicOrCollegeNotice) matchedContexts.push('academic');

  // Routine informational bank debit/credit/balance/statement or payment success notification
  const isRoutineBankNotice =
    /(debited\s+(?:by|for|with|from)|credited\s+(?:to|with|by)|avl\.?\s*bal|available\s+balance|upi\s*ref(?:\s*no)?|utr\s*(?:no)?|e-statement|account\s+statement|(?:official\s+)?(?:[a-z]+\s+)?bank\s+statement|statement\s+(?:is\s+ready|inside\s+(?:the\s+)?(?:official\s+)?[a-z]*\s*app)|a\/c\s*(?:no\.?|ending|x+\d{2,4})|payment\s+(?:of\s+[^\n.]{1,30}\s+)?(?:was\s+|is\s+)?successful|paid\s+(?:successfully|for\s+your)|payment\s+receipt|thank\s+you\s+for\s+(?:banking|your\s+(?:timely\s+)?payment|verifying)|cheque\s+book\s+request|has\s+been\s+dispatched|no\s+further\s+action\s+needed|ಖಾತೆಯಿಂದ\s*ಕಡಿತ|ಜಮಾ\s*ಆಗಿದೆ|ಲಭ್ಯವಿರುವ\s*ಬ್ಯಾಲೆನ್ಸ್|खाते\s*से\s*डेबिट|क्रेडिट\s*किए\s*गए|उपलब्ध\s*शेष)/i.test(
      lower
    ) &&
    !hasSuspiciousOrUnverifiedLink &&
    !/(suspend|block|deactivat|freeze|frozen|disconnect|share\s+your\s+(?:otp|pin)|enter\s+your\s+(?:upi\s+)?pin)/i.test(
      lower
    );
  if (isRoutineBankNotice) matchedContexts.push('bank_notice');

  // Genuine order & delivery notification
  const isGenuineDeliveryOrOrder =
    /(order\s*#?\s*[a-z0-9-]{4,}|your\s+(?:order|package|parcel)\s+(?:has\s+been\s+)?(?:successfully\s+)?delivered|out\s+for\s+delivery|shipped\s+via|delivered\s+successfully|successfully\s+delivered|order\s+confirmed|arriving\s+in\s+\d+|track\s+(?:your\s+)?(?:shipment|order|parcel)\s+(?:directly\s+)?(?:inside|in|on)\s+(?:the\s+)?official|deliveries\s+do\s+not\s+require\s+otp|ಆರ್ಡರ್\s*#|ವಿತರಣೆಗೆ\s*ಹೊರಟಿದೆ|ऑर्डर\s*#|डिलीवरी\s*के\s*लिए\s*निकला)/i.test(
      lower
    ) &&
    !hasSuspiciousOrUnverifiedLink &&
    !/(customs\s+fee|pay\s*₹?\d+.*release|incomplete\s+address.*click|re-?delivery\s+fee)/i.test(lower);
  if (isGenuineDeliveryOrOrder) matchedContexts.push('delivery');

  // Casual everyday conversation / meeting / greeting / support acknowledgment / cyber hygiene tip
  const hasFraudCueInGreeting =
    /\b(otp|pin|cvv|password|verification\s*code|6-digit|account\s*ban|suspend(?:ed)?|investment|vip\s*group|giveaway|winner|prize|fee|deposit|qr\s*code|upi|deleted|or\s*else)\b/i.test(
      lower
    );
  const isCasualConversation =
    !hasFraudCueInGreeting &&
    (/^(?:hi|hello|hey|good\s+(?:morning|afternoon|evening)|happy\s+birthday|thank\s+you\s+for\s+contacting|namaste|namaskara|ನಮಸ್ಕಾರ|नमस्ते)\b/i.test(
      lower.trim()
    ) ||
      /(meeting\s+(?:is\s+scheduled|at|moved|rescheduled)|appointment\s+reminder|checkup\s+is\s+confirmed|send\s+me\s+the\s+notes|lunch|dinner|coffee|see\s+you\s+(?:tomorrow|today|at)|class\s+notes|pdf\s+notes|cyber\s+hygiene\s+tip|security\s+tip|uploaded\s+the\s+presentation|ಹೇಗಿದ್ದೀರಾ|ನೋಟ್ಸ್\s+ಕಳುಹಿಸಿ|मीटिंग|नोट्स\s+भेज)/i.test(
        lower
      ));
  if (isCasualConversation && urlSummary.urlsFound.length === 0) {
    matchedContexts.push('casual');
  }

  let dampeningPoints = 0;
  if (isProtectiveOtpNotice) dampeningPoints += 18;
  if (isAcademicOrCollegeNotice) dampeningPoints += 16;
  if (isRoutineBankNotice) dampeningPoints += 16;
  if (isGenuineDeliveryOrOrder) dampeningPoints += 16;
  if (isCasualConversation && urlSummary.urlsFound.length === 0) dampeningPoints += 14;

  return {
    matchedContexts,
    dampeningPoints: Math.min(28, dampeningPoints),
    isProtectiveOtpNotice,
    isRoutineBankNotice,
    isAcademicOrCollegeNotice,
    isGenuineDeliveryOrOrder,
    isCasualConversation,
  };
}

interface WeightedSignalContribution {
  signal: RuleSignal;
  factor: number;
  contribution: number;
  isPrimary: boolean;
}

function evaluateRuleSignals(
  text: string,
  sender: string | undefined,
  urlSummary: UrlAnalysisSummary,
  benign: BenignContextResult,
  lang: SupportedLanguage,
  scamCategoryHint?: string
): {
  signals: RuleSignal[];
  keywords: string[];
  rawScore: number;
  floorScore: number;
  primaryCategoryKey: keyof ReturnType<typeof getLocalizedMessages>['categories'];
  weightedContributions: WeightedSignalContribution[];
  isConfirmedCriticalScam: boolean;
  dampeningApplied: number;
} {
  const L = getLocalizedMessages(lang);
  const lower = text.toLowerCase();
  const combinedLower = `${lower} ${(sender || '').toLowerCase()}`;
  const signals: RuleSignal[] = [];
  const keywordsSet = new Set<string>();

  // Extract Category Focus Hint for the 6 supported Scam Category Workflow vectors
  const hint = (scamCategoryHint || '').toLowerCase().trim();
  const isSocialCategory =
    hint === 'social' ||
    hint === 'social_media' ||
    hint === 'instagram' ||
    hint === 'whatsapp' ||
    hint === 'facebook' ||
    hint === 'telegram' ||
    hint === 'youtube' ||
    hint === 'snapchat';
  const isPaymentsCategory = hint === 'payments' || hint === 'upi' || hint === 'qr';
  const isJobsCategory = hint === 'jobs' || hint === 'job';
  const isBankingCategory = hint === 'banking' || hint === 'investments' || hint === 'kyc';
  const isLinksCategory = hint === 'links' || hint === 'phishing' || hint === 'url';
  const isCallsCategory = hint === 'calls' || hint === 'messages' || hint === 'impersonation';
  const isGamingCategory = hint === 'gaming';

  // 1. Credential Theft Solicitation (OTP / PIN / CVV / Password)
  // Strip negated protective advice phrases ("never share your PIN", "do not share OTP") before matching positive solicitation verbs
  const textWithoutProtectiveClauses = text
    .replace(
      /(?:do\s*not|don't|never|not\s+to)\s+(?:share|disclose|forward|tell|give)[^.!?\n]*/gi,
      ''
    )
    .replace(/(?:ಹಂಚಿಕೊಳ್ಳಬೇಡಿ|ಯಾರಿಗೂ\s+ತಿಳಿಸಬೇಡಿ|साझा\s*न\s*करें|किसी\s*को\s*न\s*बताएं|शेयर\s*न\s*करें)/gi, '');

  const credTermMatch = textWithoutProtectiveClauses.match(
    /\b(otp|one[\s-]?time[\s-]?password|upi\s*pin|atm\s*pin|mpin|pin|cvv|password|passcode|verification\s*code|\d[\s-]?digit\s*(?:verification\s*)?code|security\s*code|card\s*number|debit\s*card|credit\s*card|netbanking\s*id)\b|ಓಟಿಪಿ|ಪಿನ್|ಪಾಸ್‌ವರ್ಡ್|ಸಿವಿವಿ|ओटीपी|पिन|पासवर्ड|सीवीवी|او\s*ٹی\s*پی|پن|پاس\s*ورڈ|سی\s*وی\s*وی|ஒடிபி|பின்|கடவுச்சொல்|ఓటీపీ|పిన్|పాస్‌వర్డ్|ഒടിപി|പിൻ|പാസ്‌വേഡ്/i
  );
  const credActionMatch = textWithoutProtectiveClauses.match(
    /\b(share|send|tell|give|provide|forward|enter|submit|reply\s+with|type|bhejo|batao|daalo|hanchikolli|kodu)\b|\b(?:confirm|verify)\s+(?:your\s+)?(?:otp|one[\s-]?time[\s-]?password|upi\s*pin|atm\s*pin|mpin|pin|cvv|password|passcode|card|mobile\s*number)|ಹಂಚಿ|ಕಳುಹಿಸಿ|ನಮೂದಿಸಿ|ತಿಳಿಸಿ|ನೀಡಿ|साझा\s*करें|भेजें|दर्ज\s*करें|डालें|बताएं|दें|شیئر\s*کریں|بھیجیں|درج\s*کریں|بتائیں|பகிரவும்|அனுப்பவும்|உள்ளிடவும்|పంపండి|ఎంటర్\s*చేయండి|చెప్పండి|അയയ്ക്കുക|നൽകുക|പങ്കിടുക/i
  );
  const isBenignPasswordNotification =
    /\bpassword\s+(?:was\s+)?(?:changed|updated|reset)\s+successfully\b/i.test(lower) &&
    !urlSummary.hasMaliciousUrl &&
    !urlSummary.hasShortenedUrl &&
    !urlSummary.hasUnverifiedExternalUrl;
  const isProtectiveOnly =
    (benign.isProtectiveOtpNotice || isBenignPasswordNotification) &&
    !urlSummary.hasMaliciousUrl &&
    !/(reply\s+with\s+(?:your\s+)?otp|send\s+(?:me\s+)?(?:the\s+)?otp|enter\s+(?:your\s+)?(?:otp|pin|cvv)\s+(?:at|on|here|link))/i.test(
      lower
    );

  if (credTermMatch && credActionMatch && !isProtectiveOnly) {
    const matched = [credTermMatch[0], credActionMatch[0]];
    keywordsSet.add(credTermMatch[0]);
    signals.push({
      id: 'credential_theft',
      category: 'credential_theft',
      weight: 76,
      floorScore: 76,
      matchedTerms: matched,
      warningMessage: L.warnings.credential_theft,
    });
  }

  // 2. UPI Collect Request / Scan QR / Pay to Receive Money Trap
  const normalizedUpiText = text.replace(/(upi:\/\/[^\s]+)/gi, (uri) => {
    try {
      return decodeURIComponent(uri.replace(/\+/g, ' '));
    } catch {
      return uri.replace(/\+/g, ' ');
    }
  });
  const upiReceiveTrapMatch = normalizedUpiText.match(
    /(?:enter|type|put|dal[oe]?|ನಮೂದಿಸಿ|ಹಾಕಿ|दर्ज\s*करें|डालें|درج\s*کریں|உள்ளிடவும்|ఎంటర్\s*చేಯండి|നൽകുക).{0,40}(?:upi\s*pin|pin|پن|பின்|పిన్|പിൻ).{0,40}(?:receive|get|claim|credit|cashback|refund|ಪಡೆಯಲು|ಬರಲು|पाने|प्राप्त|وصول|பெற|పొందడానికి|ലഭിക്കാൻ)|(?:scan|accept|approve|pay|send).{0,55}(?:qr|collect\s*request|payment\s*request|upi\s+collect|request|₹?\s*\d+|money|fee|now).{0,55}(?:receive|get|claim|refund|cashback|reward|prize|ಪಡೆಯಲು|पाने|وصول|பெற|పొందడానికి|ലഭിക്കാൻ)|(?:receive|get|claim).{0,55}(?:money|cashback|refund|reward|prize|amount|₹|rs)[\s\S]{0,65}(?:enter\s+(?:your\s+)?(?:upi\s+)?pin|approve\s+(?:the\s+)?(?:upi\s+)?(?:collect\s+)?request|scan\s+(?:the\s+)?qr|pay\s+(?:₹|rs\.?)?\s*\d*)/i
  );
  const upiDirectCue =
    isPaymentsCategory &&
    (/(?:upi|pin|qr|paytm|phonepe|gpay|collect|refund|cashback|payment\s*request)/i.test(lower) &&
      /(?:enter|scan|approve|accept|send|pin|link|pay|code|transfer|amount|₹|rs)/i.test(lower));
  if (upiReceiveTrapMatch || upiDirectCue) {
    const term = upiReceiveTrapMatch ? upiReceiveTrapMatch[0].slice(0, 40) : 'Payment & UPI Request Trap';
    keywordsSet.add(term);
    signals.push({
      id: 'upi_collect_trap',
      category: 'upi_collect_trap',
      weight: 80,
      floorScore: 80,
      matchedTerms: [term],
      warningMessage: L.warnings.upi_collect_trap,
    });
  }

  // 3. Fake KYC / Bank / Account / SIM / Utility Suspension Threat
  const kycOrAccountMatch = combinedLower.match(
    /\b(kyc|re-?kyc|pan\s*(?:card|update|link)?|aadhaar|bank\s*account|sbi|hdfc|icici|axis|kotak|electricity|sim\s*(?:card)?|fastag|credit\s*card)\b|ಕೆವೈಸಿ|ಪ್ಯಾನ್|ಆಧಾರ್|ಬ್ಯಾಂಕ್\s*ಖಾತೆ|ವಿದ್ಯುತ್|केवाईसी|पैन|आधार|बैंक\s*खाता|बिजली|کے\s*وائی\s*سی|بینک|کھاتہ|آدھار|கேஒய்சி|வங்கி|கணக்கு|ஆதார்|కెవైసి|బ్యాంక్|ఖాతా|ఆధార్|കെവൈസി|ബാങ്ക്|അക്കൗണ്ട്|ആധാർ/i
  );
  const suspensionThreatMatch = lower.match(
    /\b(suspend(?:ed)?|suspension|block(?:ed)?|deactivat(?:ed?|ion)|freeze|frozen|terminat(?:ed?|ion)|disconnect(?:ed)?|expire\s+today|permanently\s+closed|khata\s+band)\b|ಅಮಾನತು|ಬ್ಲಾಕ್|ಸ್ಥಗಿತ|(?:ಸಂಪರ್ಕ|ವಿದ್ಯುತ್|ಖಾತೆ)\s*ಕಡಿತ|ಕಡಿತಗೊಳಿಸ|ನಿಷ್ಕ್ರಿಯ|निलंबित|ब्लॉक|बंद\s*हो|निष्क्रिय|काट\s*दी|معطل|بلاک|بند\s*کر|منجمد|முடக்க|நிறுத்த|பிளாக்|బ్లాక్|నిలిపివే|మూసివే|തടയ|ബ്ലോക്ക്|മരവിപ്പിക്ക/i
  );
  const actionLureMatch = lower.match(
    /\b(click|link|update|verify|complete|download|call|portal|http|bit\.ly|tinyurl)\b|ಕ್ಲಿಕ್|ಲಿಂಕ್|ನವೀಕರಿಸಿ|ಪರಿಶೀಲಿಸಿ|ಕರೆ\s*ಮಾಡಿ|क्लिक|लिंक|अपडेट|सत्यापित|कॉल\s*करें|کلک|لنک|اپڈیٹ|تصدیق|کال\s*کریں|கிளிக்|லிங்க்|இணைப்பு|புதுப்பிக்க|சரிபார்க்க|క్లిక్|లింక్|అప్‌డేట్|ధృవీకరించ|ക്ലിക്ക്|ലിങ്ക്|അപ്ഡേറ്റ്|പരിശോധിക്ക/i
  );
  const hasPersonalMobile = /(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/.test(text);
  const hasSuspiciousOrUnknownUrl =
    urlSummary.hasMaliciousUrl ||
    urlSummary.hasShortenedUrl ||
    urlSummary.hasUnverifiedExternalUrl;
  const hasExplicitKycDemand = /\b(?:update|complete|verify)\s+(?:your\s+)?(?:kyc|re-?kyc|pan|aadhaar)\b/i.test(lower);

  const bankingDirectCue =
    isBankingCategory &&
    (/(?:bank|account|kyc|pan|aadhaar|sbi|hdfc|icici|axis|loan|freeze|blocked|invest|trading|profit|pension|debit)/i.test(
      combinedLower
    ) || hasSuspiciousOrUnknownUrl || hasPersonalMobile);

  if (
    (kycOrAccountMatch || bankingDirectCue) &&
    (suspensionThreatMatch ||
      (actionLureMatch &&
        !benign.isRoutineBankNotice &&
        !benign.isProtectiveOtpNotice &&
        (hasSuspiciousOrUnknownUrl || hasPersonalMobile || hasExplicitKycDemand || isBankingCategory)))
  ) {
    const terms = [kycOrAccountMatch?.[0] || 'Banking & Investment Alert', suspensionThreatMatch?.[0] || actionLureMatch?.[0] || 'KYC'];
    keywordsSet.add(terms.join(' / '));
    const strong = Boolean(
      suspensionThreatMatch &&
        (actionLureMatch || urlSummary.urlsFound.length > 0 || hasPersonalMobile)
    );
    signals.push({
      id: 'kyc_suspension',
      category: 'kyc_suspension',
      weight: strong ? 72 : 45,
      floorScore: strong ? 72 : 50,
      matchedTerms: terms,
      warningMessage: L.warnings.kyc_suspension,
    });
  }

  // 4. Malicious APK / Remote Screen-Sharing App Request
  const apkOrRemoteMatch = lower.match(
    /(\.apk\b|anydesk|teamviewer|quicksupport|rustdesk|screen\s*share\s*app|unknown\s+sources|install\s+(?:this\s+)?app\s+(?:from|via)\s+(?:link|whatsapp|telegram))/i
  );
  if (apkOrRemoteMatch) {
    keywordsSet.add(apkOrRemoteMatch[0]);
    signals.push({
      id: 'malware_apk_remote',
      category: 'malware_apk_remote',
      weight: 78,
      floorScore: 78,
      matchedTerms: [apkOrRemoteMatch[0]],
      warningMessage: L.warnings.malware_apk_remote,
    });
  }

  // 5. Job Registration / Security Deposit / Advance-Fee Task Fraud
  if (
    /(registration\s*fee|processing\s*fee|security\s*deposit|training\s*fee|refundable\s*fee)/i.test(lower) &&
    /(job|offer\s*letter|interview|hiring|selected|shortlisted|loan\s*approved|ಉದ್ಯೋಗ|ನೌಕರಿ|नौकरी)/i.test(lower)
  ) {
    keywordsSet.add('Job / Loan Registration Fee');
    signals.push({
      id: 'advance_fee_job',
      category: 'advance_fee_lure',
      weight: 74,
      floorScore: 74,
      matchedTerms: ['Registration / Processing Fee'],
      warningMessage: L.warnings.advance_fee_lure,
      subCategoryKey: 'scamJobLottery',
    });
  }

  // 5b. Lottery / Lucky Draw / KBC / Prize Advance-Fee Fraud
  const lotteryMatch = lower.match(
    /\b(lottery|lucky\s*draw|kbc|jackpot|bumper\s*prize|prize\s*money|won\s*(?:₹|rs\.?|inr|\$)\s*\d[\d,]*|you\s+(?:have\s+)?won)\b|ಲಾಟರಿ|ಬಹುಮಾನ|लॉटरी|इनाम/i
  );
  if (
    lotteryMatch &&
    /(processing\s*fee|customs\s*(?:fee|duty)|gst|tax|fee|claim|pay|deposit|upi|bank\s*details|whatsapp|congratulations)/i.test(lower)
  ) {
    const term = lotteryMatch[0].slice(0, 40).trim();
    keywordsSet.add(term);
    signals.push({
      id: 'lottery_prize_scam',
      category: 'advance_fee_lure',
      weight: 76,
      floorScore: 76,
      matchedTerms: [term],
      warningMessage: L.warnings.lottery_scam,
      subCategoryKey: 'scamLottery',
    });
  }

  // 6. Fake Customer Support Phone Numbers & Calls/Messages Impersonation
  const mentionsSupportBrand =
    /(customer\s*care|helpline|support\s*(?:number|executive|desk)|refund\s*(?:desk|help)|toll[\s-]?free)/i.test(lower) &&
    /(sbi|hdfc|icici|axis|paytm|phonepe|gpay|google\s*pay|amazon|flipkart|bank|courier|bluedart|delhivery)/i.test(
      combinedLower
    );
  const hasPersonalMobileNumber = /(?:\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}\b/.test(text);
  const callsImpersonationCue =
    isCallsCategory &&
    /(?:call\s*(?:back|immediately|now)|missed\s*call|ivr|officer|verification|otp|pin|blocked|suspended|trai|telecom|sim)/i.test(
      lower
    ) &&
    !benign.isRoutineBankNotice &&
    !benign.isProtectiveOtpNotice &&
    !benign.isCasualConversation;

  if ((mentionsSupportBrand && hasPersonalMobileNumber && !benign.isRoutineBankNotice) || callsImpersonationCue) {
    keywordsSet.add(callsImpersonationCue ? 'Caller / SMS Impersonation Cue' : 'Support + Personal Mobile');
    signals.push({
      id: 'fake_support_impersonation',
      category: 'fake_support_impersonation',
      weight: 70,
      floorScore: 70,
      matchedTerms: [callsImpersonationCue ? 'Caller / SMS Impersonation' : 'Customer Support / Personal Mobile'],
      warningMessage: L.warnings.fake_support_impersonation,
    });
  }

  // 7. Government / Police / Digital Arrest / Income Tax Threats
  const authorityThreatMatch = lower.match(
    /\b(digital\s*arrest|arrest\s*warrant|cbi|ncb|enforcement\s*directorate|crime\s*branch|cyber\s*police|drugs\s+in\s+(?:your\s+)?parcel|illegal\s+parcel|income\s*tax\s*refund.*(?:apk|pin|verify|click)|tax\s*evasion\s*notice)\b|ಡಿಜಿಟಲ್\s*ಅರೆಸ್ಟ್|ಬಂಧನ\s*ವಾರಂಟ್|ಪೊಲೀಸ್\s*ಕ್ರಮ|डिजिटल\s*अरेस्ट|गिरफ्तारी\s*वारंट|पुलिस\s*कार्रवाई/i
  );
  if (authorityThreatMatch) {
    keywordsSet.add(authorityThreatMatch[0]);
    signals.push({
      id: 'authority_threat',
      category: 'authority_threat',
      weight: 78,
      floorScore: 78,
      matchedTerms: [authorityThreatMatch[0]],
      warningMessage: L.warnings.authority_threat,
    });
  }

  // 7b. Social Media, Payments, Jobs & Banking/Investment Scam Categories
  const hasMoneyOrFeeWord = /(\₹|\brs\.?\b|\binr\b|\busd\b|\$|fee|deposit|pay|payment|upi|crypto|usdt|bitcoin|invest|profit|returns|cashback|refund|ಶುಲ್ಕ|ಹಣ|ಪಾವತಿ|शुल्क|पैसे|भुगतान|निवेश)/i.test(lower);
  const hasLureOrUrgency = /(collab|sponsorship|blue\s*tick|verify\s*badge|guaranteed|double|urgent|limited|exclusive|ಬಹುಮಾನ|ಉಚಿತ|गारंटी|तुरंत)/i.test(lower);
  const hasAnyLinkOrHandle = urlSummary.urlsFound.length > 0 || /(dm\s*me|message\s*me|t\.me\/|chat\.whatsapp\.com|wa\.me\/|@[a-z0-9._-]{3,})/i.test(lower);

  // Guaranteed-profit / Ponzi investment scheme cue (Banking & Investments)
  const investmentPonziMatch = lower.match(
    /\b(guaranteed\s+(?:daily\s+)?(?:profit|returns?)|double\s+your\s+(?:money|crypto|usdt|investment)|(?:200|300|500)%\s*(?:profit|return)|risk[\s-]?free\s+(?:trading|investment|crypto)|vip\s+(?:trading|stock|crypto)\s+(?:signal\s+)?group)\b/i
  );
  if (
    investmentPonziMatch ||
    (isBankingCategory &&
      /(?:invest|trading|crypto|profit|returns|ponzi|scheme|loan\s+approved)/i.test(combinedLower) &&
      (hasMoneyOrFeeWord || hasLureOrUrgency || urlSummary.urlsFound.length > 0) &&
      !benign.isRoutineBankNotice)
  ) {
    const term = investmentPonziMatch?.[0] || 'Suspicious Investment / Crypto Offer';
    keywordsSet.add(term.slice(0, 40));
    signals.push({
      id: 'investment_ponzi_fraud',
      category: 'money_multiplication_lure',
      weight: 76,
      floorScore: 74,
      matchedTerms: [term.slice(0, 40)],
      warningMessage: L.warnings.investment_fraud,
      subCategoryKey: 'scamInvestment',
    });
  }

  // 7c. Unrealistic Money Multiplication & Quick Wealth Advance-Fee Schemes
  const moneyMultiplicationMatch = lower.match(
    /\b(?:give|send|transfer|pay|deposit|invest)\s*(?:me|us)?\s*(?:₹|rs\.?|inr|\$)?\s*(\d+[\d,]*)\s*(?:[\s\S]{0,40}?)(?:i['’]?ll\s+(?:give|send|pay|return)|i\s+will\s+(?:give|send|pay|return)|(?:you\s+will|you['’]?ll|u['’]?ll|u\s+will)\s+(?:get|receive|have)|(?:to|and)\s+(?:get|receive)|(?:get|receive|returns?|back|earn))\s*(?:u|you|me)?\s*(?:₹|rs\.?|inr|\$)?\s*(\d+[\d,]*)\b/i
  );
  const moneyMultiplierWords = lower.match(
    /\b((?:double|triple|10x|20x|50x|100x)\s+(?:your\s+)?(?:money|cash|investment|deposit|funds)|turn\s+(?:₹|rs\.?|\$)?\s*\d+\s+into\s+(?:₹|rs\.?|\$)?\s*\d+|(?:send|give)\s+(?:₹|rs\.?|\$)?\s*\d+[\s\S]{0,30}?(?:receive|get|earn)\s+(?:₹|rs\.?|\$)?\s*\d{3,}|(?:500|1000|2000)\s*(?:₹|rs)?\s*(?:will\s+become|ban\s*jaenge)\s*\d{4,})\b|ಹಣ\s*ದುಪ್ಪಟ್ಟು|ಹಣ\s*(?:ಡಬಲ್|ಮಲ್ಟಿಪ್ಲೈ)|पैसे\s*दोगुने|पैसे\s*(?:डबल|मल्टीप्लाई)/i
  );

  const matchedMoneyLure = moneyMultiplicationMatch ? moneyMultiplicationMatch[0] : moneyMultiplierWords ? moneyMultiplierWords[0] : null;

  if (matchedMoneyLure) {
    const cleanTerm = matchedMoneyLure.slice(0, 50).trim();
    keywordsSet.add(cleanTerm);
    signals.push({
      id: 'money_multiplication_lure',
      category: 'money_multiplication_lure',
      weight: 80,
      floorScore: 78,
      matchedTerms: [cleanTerm],
      warningMessage: L.warnings.money_multiplication_lure,
      subCategoryKey: 'scamMoneyMultiplication',
    });
  }

  // 7d. Coercive Threats & Account Deletion / Blackmail / Penalties
  const accountDeletionMatch = lower.match(
    /\b(?:account\s+(?:will\s+be\s+|is\s+going\s+to\s+be\s+)?(?:deleted|terminated|destroyed|wiped|permanently\s+closed)|delete\s+(?:your|ur)?\s*account|account\s+deletion|delete\s+account)\b|ಖಾತೆ\s*(?:ಡಿಲೀಟ್|ರದ್ದು|ತೆಗೆದುಹಾಕ)|ಖಾತೆಯನ್ನು\s*(?:ರದ್ದು|ಡಿಲೀಟ್)|खाता\s*(?:डिलीट|हटा\s*दिया)|अकाउंट\s*डिलीट/i
  );
  const coerciveThreatMatch = lower.match(
    /\b(?:or\s+else\s+(?:ur|your)?\s*account|or\s+else\b|otherwise\s+(?:ur|your)?\s*account|unless\s+you\s+(?:pay|send|give)|if\s+you\s+(?:don['’]?t|do\s+not)\s+(?:pay|send|give)|face\s+(?:legal|police|strict|severe)\s+action|strict\s+action\s+will\s+be\s+taken|police\s+complaint\s+(?:will\s+be\s+)?(?:filed|registered)|legal\s+notice\s+will\s+be\s+sent|fir\s+will\s+be\s+filed|within\s+\d+\s+(?:hours?|hrs?|mins?)\s+or\s+else|threaten|blackmail|extortion|pay\s+(?:me|us)?\s*(?:now\s+)?or\s+i\s+will|leak\s+(?:your|ur)\s+(?:data|photos?|videos?))\b|ಇಲ್ಲದಿದ್ದರೆ\s*(?:ಖಾತೆ|ಕ್ರಮ)|अन्यथा\s*(?:खाता|कार्रवाई)|वरना\s*(?:अकाउंट|खाता)/i
  );

  const matchedThreat = accountDeletionMatch ? accountDeletionMatch[0] : coerciveThreatMatch ? coerciveThreatMatch[0] : null;

  if (matchedThreat) {
    const cleanThreat = matchedThreat.slice(0, 50).trim();
    keywordsSet.add(cleanThreat);
    signals.push({
      id: 'coercion_threat',
      category: 'coercion_threat',
      weight: 82,
      floorScore: 80,
      matchedTerms: [cleanThreat],
      warningMessage: L.warnings.coercion_threat,
      subCategoryKey: 'scamCoercion',
    });
  }

  // 7e. Combined Coercive Financial Fraud Synergy
  const hasFinancialAskOrLure = Boolean(
    matchedMoneyLure ||
    signals.some((s) => s.category === 'money_multiplication_lure' || s.category === 'advance_fee_lure' || s.category === 'upi_collect_trap') ||
    (hasMoneyOrFeeWord && /(give|send|pay|transfer|deposit|bhejo|kodu)/i.test(lower))
  );
  const hasCoercionOrThreat = Boolean(
    matchedThreat ||
    signals.some((s) => s.category === 'coercion_threat' || s.category === 'authority_threat')
  );

  if (hasFinancialAskOrLure && hasCoercionOrThreat) {
    const comboTerms = [
      matchedMoneyLure?.slice(0, 40) || 'Unrealistic Financial Demand',
      matchedThreat?.slice(0, 40) || 'Account Deletion / Threat',
    ].filter(Boolean);
    comboTerms.forEach((t) => keywordsSet.add(t));
    signals.push({
      id: 'coercive_financial_extortion',
      category: 'coercion_threat',
      weight: 92,
      floorScore: 88,
      matchedTerms: comboTerms,
      warningMessage: 'Critical Coercive Fraud: Unrealistic money demands combined with threats of account deletion or penalties.',
      subCategoryKey: 'scamCoercion',
    });
  }

  // 7f. Urgent Impersonation / Lost-Phone Emergency Money Request (SMS/Chat)
  const urgentImpersonationMatch = lower.match(
    /\b(?:lost\s+my\s+phone|using\s+(?:a\s+)?friend['’]?s\s+number|new\s+number.*urgent.*(?:send|pay|upi|transfer)|(?:hi|hey)\s+(?:mom|dad|bro|sis|friend).{0,50}(?:send|pay|transfer).{0,35}(?:₹|rs\.?|\$|upi|urgent))\b/i
  );
  if (urgentImpersonationMatch) {
    const term = urgentImpersonationMatch[0].slice(0, 45).trim();
    keywordsSet.add(term);
    signals.push({
      id: 'urgent_friend_impersonation',
      category: 'fake_support_impersonation',
      weight: 76,
      floorScore: 74,
      matchedTerms: [term],
      warningMessage: 'Urgent impersonation request: claims a lost phone or emergency to pressure immediate UPI/money transfer.',
      subCategoryKey: 'scamImpersonation',
    });
  }

  // 7g. Fake Courier / Delivery Failure Address-Update & Customs Phishing
  const courierMentionMatch = lower.match(
    /\b(india\s*post|parcel|package|courier|shipment|dhl|fedex|bluedart|blue\s*dart|delhivery|dtdc|ekart)\b/i
  );
  const courierTrapMatch = lower.match(
    /\b(incomplete\s+address|could\s+not\s+be\s+delivered|cannot\s+be\s+delivered|delivery\s+(?:failed|suspended|on\s+hold)|update\s+(?:your\s+)?(?:address|details)|re-?delivery\s*fee|customs\s*(?:clearance|fee|duty)|reschedule\s*delivery)\b/i
  );
  if (
    courierMentionMatch &&
    courierTrapMatch &&
    (urlSummary.urlsFound.length > 0 || hasMoneyOrFeeWord || /\b(within\s+\d+\s*(?:hours?|hrs?)|immediately|today|urgent)\b/i.test(lower))
  ) {
    const term = courierTrapMatch[0].slice(0, 42).trim();
    keywordsSet.add(term);
    signals.push({
      id: 'courier_phishing',
      category: 'url_threat',
      weight: 74,
      floorScore: 72,
      matchedTerms: [term],
      warningMessage: L.warnings.courier_phishing,
      subCategoryKey: 'scamCourier',
    });
  }

  // Instagram scams: fake giveaways, impersonation, fake sponsorships, suspicious DMs
  const igMention = /\b(instagram|insta|ig\s*dm|reels?|blue\s*tick|verified\s*badge)\b|ಇನ್‌ಸ್ಟಾಗ್ರಾಮ್|इंस्टाग्राम/i.test(combinedLower) || hint === 'instagram' || isSocialCategory;
  const igLure = lower.match(/\b(brand\s*(?:ambassador|collab|collaboration|sponsorship)|paid\s*sponsorship|copyright\s*infringement.*instagram|blue\s*(?:tick|badge)\s*(?:verify|verification)|won\s+(?:our\s+)?(?:instagram|ig)\s+giveaway|shipping\s+fee\s+for\s+(?:prize|collab))\b/i);
  if (igMention && (igLure || hasLureOrUrgency || hasMoneyOrFeeWord || urlSummary.hasMaliciousUrl || urlSummary.hasShortenedUrl)) {
    const term = igLure?.[0] || 'Instagram DM / Offer';
    keywordsSet.add(term.slice(0, 40));
    const strong = Boolean(igLure || (hasMoneyOrFeeWord && hasLureOrUrgency) || urlSummary.hasMaliciousUrl);
    signals.push({
      id: 'instagram_scam',
      category: 'instagram_scam',
      weight: strong ? 72 : 46,
      floorScore: strong ? 70 : undefined,
      matchedTerms: [term.slice(0, 40)],
      warningMessage: L.warnings.instagram_scam,
    });
  }

  // WhatsApp scams: fake customer support, suspicious group invitations, impersonation, payment scams
  const waMention = /\b(whatsapp|wa\.me|chat\.whatsapp\.com|whatsapp\s*(?:official|support|team|admin|group|lottery))\b|ವಾಟ್ಸಾಪ್|व्हाट्सएप/i.test(combinedLower) || hint === 'whatsapp' || isSocialCategory;
  const waLure = lower.match(/\b(chat\.whatsapp\.com\/[a-z0-9]+|whatsapp\s+(?:official\s+)?(?:customer\s*support|support\s*team|security\s*team|help\s*desk|pink|gold|gb\s*update|verification\s*code)|lost\s+my\s+phone.*send\s+money|changed\s+my\s+number.*urgent.*(?:pay|upi|transfer)|(?:added\s+you\s+to|join\s+(?:our|this)).{0,25}(?:vip|stock|trading|investment|crypto)\s*group|(?:share|send).{0,25}(?:\d[\s-]?digit|verification)\s*code|prevent\s+account\s+ban)\b/i);
  if (waMention && (waLure || (hasLureOrUrgency && hasMoneyOrFeeWord) || urlSummary.hasMaliciousUrl)) {
    const term = waLure?.[0] || 'WhatsApp Scam Indicator';
    keywordsSet.add(term.slice(0, 40));
    const strong = Boolean(waLure || hasMoneyOrFeeWord || urlSummary.hasMaliciousUrl);
    signals.push({
      id: 'whatsapp_scam',
      category: 'whatsapp_scam',
      weight: strong ? 72 : 44,
      floorScore: strong ? 70 : undefined,
      matchedTerms: [term.slice(0, 40)],
      warningMessage: L.warnings.whatsapp_scam,
    });
  }

  // Facebook scams: marketplace fraud, fake profiles, suspicious ads, giveaway scams
  const fbMention = /\b(facebook|fb\s*(?:marketplace|ad|page)|marketplace|meta\s*(?:support|business|copyright))\b|ಫೇಸ್‌ಬುಕ್|फेसबुक/i.test(combinedLower) || hint === 'facebook' || isSocialCategory;
  const fbLure = lower.match(/\b(marketplace.*(?:qr|upi|advance|courier|brother\s+will\s+pick)|page\s+(?:will\s+be\s+)?(?:disabled|restricted|deleted).*meta|facebook\s+(?:giveaway|lottery|copyright)|send\s+courier\s+agent\s+with\s+cash.*pay\s+insurance)\b/i);
  if (fbMention && (fbLure || hasMoneyOrFeeWord || hasLureOrUrgency || urlSummary.hasMaliciousUrl)) {
    const term = fbLure?.[0] || 'Facebook Scam Pattern';
    keywordsSet.add(term.slice(0, 40));
    const strong = Boolean(fbLure || hasMoneyOrFeeWord || urlSummary.hasMaliciousUrl);
    signals.push({
      id: 'facebook_scam',
      category: 'facebook_scam',
      weight: strong ? 72 : 44,
      floorScore: strong ? 70 : undefined,
      matchedTerms: [term.slice(0, 40)],
      warningMessage: L.warnings.facebook_scam,
    });
  }

  // Telegram scams: fake investment groups, impersonation, suspicious task/crypto offers
  const tgMention = /\b(telegram|t\.me|telegram\.me)\b|ಟೆಲಿಗ್ರಾಮ್|टेलीग्राम/i.test(combinedLower) || hint === 'telegram' || isSocialCategory;
  const tgLure = lower.match(/\b(t\.me\/[a-z0-9_]+|telegram\s*(?:vip|investment|crypto|trading|signal|airdrop|admin|task)|guaranteed\s+(?:daily\s+)?(?:profit|returns?)|double\s+your\s+(?:money|crypto|usdt)|prepaid\s+task|merchant\s+task)\b/i);
  if (tgMention && (tgLure || hasMoneyOrFeeWord || hasLureOrUrgency || urlSummary.hasMaliciousUrl)) {
    const term = tgLure?.[0] || 'Telegram Group / Offer';
    keywordsSet.add(term.slice(0, 40));
    const strong = Boolean(tgLure || hasMoneyOrFeeWord || urlSummary.hasMaliciousUrl);
    signals.push({
      id: 'telegram_scam',
      category: 'telegram_scam',
      weight: strong ? 74 : 46,
      floorScore: strong ? 72 : undefined,
      matchedTerms: [term.slice(0, 40)],
      warningMessage: L.warnings.telegram_scam,
    });
  }

  // YouTube scams: fake giveaways in comments, impersonation, fraudulent sponsorship/promo messages
  const ytMention = /\b(youtube|youtu\.be|yt\s*channel|subscribers?|creator\s*collab)\b|ಯೂಟ್ಯೂಬ್|यूट्यूब/i.test(combinedLower) || hint === 'youtube' || isSocialCategory;
  const ytLure = lower.match(/\b(selected\s+(?:as\s+)?(?:giveaway\s+)?winner|comment\s+winner|message\s+me\s+on\s+telegram|claim\s+your\s+(?:iphone|macbook|prize)|sponsorship\s+(?:contract|kit).*(?:\.exe|\.zip|\.apk|password)|youtube\s+support\s+strike)\b/i);
  if (ytMention && (ytLure || (hasLureOrUrgency && (hasAnyLinkOrHandle || hasMoneyOrFeeWord)))) {
    const term = ytLure?.[0] || 'YouTube Giveaway / Promo';
    keywordsSet.add(term.slice(0, 40));
    const strong = Boolean(ytLure || hasMoneyOrFeeWord || urlSummary.hasMaliciousUrl);
    signals.push({
      id: 'youtube_scam',
      category: 'youtube_scam',
      weight: strong ? 72 : 45,
      floorScore: strong ? 70 : undefined,
      matchedTerms: [term.slice(0, 40)],
      warningMessage: L.warnings.youtube_scam,
    });
  }

  // Snapchat scams: suspicious messages, impersonation, fake Snap+ offers, blackmail/extortion
  const snapMention = /\b(snapchat|snap\+|my\s*eyes\s*only|snapscore|snap\s*streak)\b|ಸ್ನ್ಯಾಪ್‌ಚಾಟ್|स्नैपचैट/i.test(combinedLower) || hint === 'snapchat' || isSocialCategory;
  const snapLure = lower.match(/\b(free\s+snap\+|snapchat\s+(?:support|verify|hack|unlock)|leaked\s+(?:photos?|videos?|snaps?)|send\s+(?:money|gift\s*card)\s+or\s+i\s+will\s+(?:share|expose|post)|friend\s+from\s+snap.*urgent)\b/i);
  if (snapMention && (snapLure || hasMoneyOrFeeWord || hasLureOrUrgency || urlSummary.hasMaliciousUrl)) {
    const term = snapLure?.[0] || 'Snapchat Scam Pattern';
    keywordsSet.add(term.slice(0, 40));
    const strong = Boolean(snapLure || hasMoneyOrFeeWord || urlSummary.hasMaliciousUrl);
    signals.push({
      id: 'snapchat_scam',
      category: 'snapchat_scam',
      weight: strong ? 74 : 44,
      floorScore: strong ? 72 : undefined,
      matchedTerms: [term.slice(0, 40)],
      warningMessage: L.warnings.snapchat_scam,
    });
  }

  // Gaming scams: free coins/diamonds/UC, fake rewards/giveaways, fake tournaments, account theft, fake top-up scams, suspicious gaming links/logins
  const gamingPlatformMention =
    /\b(gaming|game[\s_-]*(?:id|account|top[\s_-]?up|reward|giveaway|coins?|login)|bgmi|pubg|free[\s_-]?fire|garena|krafton|roblox|robux|valorant|riot[\s_-]?games?|steam|steamcommunity|steam[\s_-]?guard|fortnite|v[\s-]?bucks|supercell|clash[\s_-]?of[\s_-]?clans|brawl[\s_-]?stars|cod[\s_-]?mobile|call[\s_-]?of[\s_-]?duty|minecraft|codashop|unipin|uc|diamonds?|gems|royal[\s_-]?pass|elite[\s_-]?pass|battle[\s_-]?pass|glacier[\s_-]?skin|evo[\s_-]?gun|player[\s_-]?(?:id|uid)|gamer[\s_-]?tag|esports|scrims?|tournament)\b|ಗೇಮಿಂಗ್|ಡೈಮಂಡ್|ಟೂರ್ನಮೆಂಟ್|गेमिंग|डायमंड|टूर्नामेंट/i.test(
      combinedLower
    ) ||
    urlSummary.findings.some((f) => Boolean(f.impersonatedBrand?.startsWith('Gaming Platforms'))) ||
    isGamingCategory;

  const gamingFreeCurrencyMatch = lower.match(
    /\b((?:free|unlimited|claim|get|instant)[\s_-]+(?:\d[\d,]*[\s_-]+)?(?:uc|diamonds?|coins?|robux|v[\s-]?bucks|gems|cp|vp|skins?|royal[\s_-]?pass|elite[\s_-]?pass)|(?:uc|diamonds?|coins?|robux|v[\s-]?bucks|gems)[\s_-]+(?:generator|hack|mod[\s_-]?apk|claim)|ಉಚಿತ\s*(?:ಡೈಮಂಡ್|ಯುಸಿ|ಕಾಯಿನ್)|मुफ्त\s*(?:डायमंड|यूसी|कॉइन))\b/i
  );
  const gamingRewardGiveawayMatch = lower.match(
    /\b(gaming[\s_-]*(?:giveaway|reward)|(?:mystery[\s_-]*(?:box|crate)|legendary[\s_-]?skin|rare[\s_-]?bundle|royal[\s_-]?pass|elite[\s_-]?pass|battle[\s_-]?pass|evo[\s_-]?gun|glacier[\s_-]?m416).{0,35}(?:claim|won|winner|giveaway|reward|free|unlock|redeem)|(?:won|winner|selected).{0,35}(?:skin|bundle|uc|diamonds?|robux|gaming[\s_-]?reward|redeem[\s_-]?code)|garena[\s_-]?rewards?|gaming[\s_-]?rewards?)\b/i
  );
  const gamingTournamentScamMatch = lower.match(
    /\b((?:tournament|esports|championship|scrims?|custom[\s_-]?room|qualifier|squad[\s_-]?slot).{0,55}(?:entry[\s_-]?fee|registration[\s_-]?fee|slot[\s_-]?fee|joining[\s_-]?fee|pay\s*(?:₹|rs\.?|inr)?\s*\d+|upi|confirm[\s_-]?slot)|(?:entry[\s_-]?fee|registration[\s_-]?fee|slot[\s_-]?fee).{0,45}(?:tournament|scrims?|esports|prize[\s_-]?pool|cash[\s_-]?prize)|esports[\s_-]?slots?)\b/i
  );
  const gamingAccountTheftMatch = lower.match(
    /\b((?:bgmi|krafton|free[\s_-]?fire|garena|roblox|steam|valorant|riot|supercell|gaming)[\s_-]*(?:account|id).{0,40}(?:ban(?:ned)?|suspend(?:ed)?|flagged|report(?:ed)?|lock(?:ed)?|hack(?:ed)?|compromised|verify|appeal)|(?:appeal[\s_-]+(?:the[\s_-]+)?ban|ban[\s_-]+appeal|reported[\s_-]+(?:your[\s_-]+)?(?:steam|valorant|bgmi|roblox)[\s_-]+account|steam[\s_-]*guard[\s_-]*code|2fa[\s_-]*backup[\s_-]*code|inventory[\s_-]+(?:will[\s_-]+be[\s_-]+)?deleted|confirm[\s_-]+(?:your[\s_-]+)?(?:player[\s_-]?(?:id|uid)|game)[\s_-]+password))\b/i
  );
  const gamingFakeTopupMatch = lower.match(
    /\b((?:cheap|discount(?:ed)?|\d{2}%[\s_-]*off|flash[\s_-]*sale).{0,35}(?:uc|diamonds?|robux|vp|top[\s_-]?up|codashop|unipin|gift[\s_-]?card)|(?:uc|diamonds?|robux|vp|top[\s_-]?up).{0,35}(?:50%|60%|70%|80%|90%)[\s_-]*off|(?:instant[\s_-]+(?:uid[\s_-]+)?top[\s_-]?up|top[\s_-]?up[\s_-]+(?:offer|deal|refund|cashback)|cheap[\s_-]?uc).{0,45}(?:upi|pay|qr|pin|advance|telegram|whatsapp|store))\b/i
  );
  const gamingPhishingLinkCue =
    gamingPlatformMention &&
    (urlSummary.hasMaliciousUrl ||
      urlSummary.hasShortenedUrl ||
      (urlSummary.hasUnverifiedExternalUrl &&
        /(login|signin|sign[\s_-]?in|verify|claim|redeem|reward|giveaway|appeal|top[\s_-]?up|uc|diamond|robux|skin|ban|auth)/i.test(
          combinedLower
        )));
  const gamingMildUnverifiedCue =
    gamingPlatformMention &&
    urlSummary.hasUnverifiedExternalUrl &&
    !urlSummary.hasMaliciousUrl &&
    !gamingFreeCurrencyMatch &&
    !gamingRewardGiveawayMatch &&
    !gamingTournamentScamMatch &&
    !gamingAccountTheftMatch &&
    !gamingFakeTopupMatch &&
    !gamingPhishingLinkCue;

  const isProtectiveGamingNotice =
    /\b(do\s*not|don't|never)\s+share\s+(?:your\s+)?(?:game|gaming|steam|roblox|riot|krafton|bgmi|2fa|password|otp)\b/i.test(
      lower
    ) &&
    !urlSummary.hasMaliciousUrl &&
    !urlSummary.hasShortenedUrl &&
    !gamingFreeCurrencyMatch &&
    !gamingTournamentScamMatch &&
    !gamingFakeTopupMatch;

  if (
    gamingPlatformMention &&
    !isProtectiveGamingNotice &&
    (gamingFreeCurrencyMatch ||
      gamingRewardGiveawayMatch ||
      gamingTournamentScamMatch ||
      gamingAccountTheftMatch ||
      gamingFakeTopupMatch ||
      gamingPhishingLinkCue ||
      gamingMildUnverifiedCue)
  ) {
    type GamingVectorSpec = {
      id: string;
      matchedTerm: string;
      warningMessage: string;
      subCategoryKey: keyof ReturnType<typeof getLocalizedMessages>['categories'];
      strong: boolean;
    };

    const detectedVectors: GamingVectorSpec[] = [];
    if (gamingAccountTheftMatch) {
      detectedVectors.push({
        id: 'gaming_account_theft',
        matchedTerm: gamingAccountTheftMatch[0].slice(0, 42),
        warningMessage: L.warnings.gaming_account_theft,
        subCategoryKey: 'scamGamingAccountTheft',
        strong: true,
      });
    }
    if (gamingTournamentScamMatch) {
      detectedVectors.push({
        id: 'gaming_tournament',
        matchedTerm: gamingTournamentScamMatch[0].slice(0, 42),
        warningMessage: L.warnings.gaming_tournament,
        subCategoryKey: 'scamGamingTournament',
        strong: true,
      });
    }
    if (gamingFakeTopupMatch) {
      detectedVectors.push({
        id: 'gaming_fake_topup',
        matchedTerm: gamingFakeTopupMatch[0].slice(0, 42),
        warningMessage: L.warnings.gaming_fake_topup,
        subCategoryKey: 'scamGamingTopup',
        strong: true,
      });
    }
    if (gamingFreeCurrencyMatch) {
      detectedVectors.push({
        id: 'gaming_free_currency',
        matchedTerm: gamingFreeCurrencyMatch[0].slice(0, 42),
        warningMessage: L.warnings.gaming_free_currency,
        subCategoryKey: 'scamGamingCurrency',
        strong: true,
      });
    }
    if (gamingRewardGiveawayMatch) {
      detectedVectors.push({
        id: 'gaming_giveaway',
        matchedTerm: gamingRewardGiveawayMatch[0].slice(0, 42),
        warningMessage: L.warnings.gaming_giveaway,
        subCategoryKey: 'scamGamingGiveaway',
        strong: true,
      });
    }
    if (gamingPhishingLinkCue) {
      const linkTerm =
        urlSummary.findings.find((f) => f.impersonatedBrand)?.hostname ||
        urlSummary.urlsFound[0] ||
        'Gaming Login / Verification Link';
      detectedVectors.push({
        id: 'gaming_phishing_link',
        matchedTerm: linkTerm.slice(0, 42),
        warningMessage: L.warnings.gaming_phishing_link,
        subCategoryKey: 'scamGamingPhishingLink',
        strong: Boolean(urlSummary.hasMaliciousUrl || /(login|signin|sign[\s_-]?in|verify|auth)/i.test(combinedLower)),
      });
    }

    if (detectedVectors.length === 0 && gamingMildUnverifiedCue) {
      const mildTerm = urlSummary.urlsFound[0] || 'Unverified Gaming Link';
      detectedVectors.push({
        id: 'gaming_mild_unverified',
        matchedTerm: mildTerm.slice(0, 42),
        warningMessage: L.warnings.gaming_phishing_link,
        subCategoryKey: 'scamGamingPhishingLink',
        strong: false,
      });
    }

    const primaryVector = detectedVectors[0];
    detectedVectors.forEach((vec, idx) => {
      keywordsSet.add(vec.matchedTerm);
      signals.push({
        id: idx === 0 ? `gaming_scam_${vec.id}` : vec.id,
        category: 'gaming_scam',
        weight: vec.strong ? (idx === 0 ? 76 : 36) : 38,
        floorScore: vec.strong ? 74 : idx === 0 ? 38 : undefined,
        matchedTerms: [vec.matchedTerm],
        warningMessage: vec.warningMessage,
        subCategoryKey: primaryVector.subCategoryKey,
      });
    });
  }

  // Job scams: fake recruitment, WFH fraud, task/rating fraud, registration/training fee requests
  const jobMention = /\b(job|work\s*from\s*home|from\s*home|wfh|part[\s-]?time|recruitment|hiring|hr\s*(?:team|manager|desk)|offer\s*letter|data\s*entry|freelance\s*task|no\s+experience\s+(?:needed|required))\b|ಉದ್ಯೋಗ|ನೌಕರಿ|ಕೆಲಸ|नौकरी|भर्ती|वर्क\s*फ्रॉम\s*होम/i.test(combinedLower) || hint === 'job' || isJobsCategory;
  const jobTrap = lower.match(/\b(registration\s*fee|security\s*deposit|training\s*fee|joining\s*fee|id\s*card\s*fee|laptop\s*deposit|earn\s*(?:₹|rs\.?|inr|\$)?\s*\d{2,6}\s*(?:per\s*day|daily|weekly|per\s*hour|monthly)|like\s+(?:youtube\s+)?videos?\s*(?:&|and)\s*earn|hotel\s+review\s+task|no\s+interview\s+direct\s+joining|no\s+experience\s+(?:needed|required))\b|ನೋಂದಣಿ\s*ಶುಲ್ಕ|रजिस्ट्रेशन\s*फीस|सिक्योरिटी\s*डिपॉजिट/i);
  if (jobMention && (jobTrap || (hasMoneyOrFeeWord && !benign.isAcademicOrCollegeNotice))) {
    const term = jobTrap?.[0] || 'Job Advance-Fee / WFH Trap';
    keywordsSet.add(term.slice(0, 40));
    signals.push({
      id: 'job_scam',
      category: 'job_scam',
      weight: 76,
      floorScore: 74,
      matchedTerms: [term.slice(0, 40)],
      warningMessage: L.warnings.job_scam,
    });
  }

  // 8. URL Analysis Signals
  if (isLinksCategory && urlSummary.urlsFound.length > 0) {
    for (const rawUrl of urlSummary.urlsFound) {
      const isOfficial = urlSummary.findings.some((f) => f.rawUrl === rawUrl && f.isOfficialTrustedDomain);
      if (!isOfficial) {
        keywordsSet.add(rawUrl);
        signals.push({
          id: 'url_phishing_focus',
          category: 'url_threat',
          weight: 76,
          floorScore: 74,
          matchedTerms: [rawUrl],
          warningMessage: L.warnings.url_brand ? L.warnings.url_brand('Phishing Link Focus') : 'Unverified link presenting potential phishing risk',
        });
      }
    }
  }
  for (const f of urlSummary.findings) {
    if (f.liveReputation === 'malicious') {
      keywordsSet.add(f.rawUrl);
      signals.push({
        id: `url_live_${f.hostname}`,
        category: 'url_threat',
        weight: 90,
        floorScore: 90,
        matchedTerms: [f.rawUrl],
        warningMessage: L.warnings.url_live_threat(f.liveThreatTypes.join(', ')),
      });
    }
    if (f.impersonatedBrand) {
      keywordsSet.add(f.hostname || f.rawUrl);
      const warn =
        f.impersonationReason === 'typosquatting'
          ? L.warnings.url_typosquat(f.impersonatedBrand)
          : f.impersonationReason === 'misleading_subdomain'
          ? L.warnings.url_subdomain(f.impersonatedBrand)
          : L.warnings.url_brand(f.impersonatedBrand);
      signals.push({
        id: `url_brand_${f.hostname}`,
        category: 'url_threat',
        weight: 74,
        floorScore: 74,
        matchedTerms: [f.hostname || f.rawUrl],
        warningMessage: warn,
      });
    }
    if (f.hasDangerousExtension) {
      keywordsSet.add(f.rawUrl);
      signals.push({
        id: `url_apk_${f.hostname}`,
        category: 'malware_apk_remote',
        weight: 78,
        floorScore: 78,
        matchedTerms: [f.rawUrl],
        warningMessage: L.warnings.url_apk,
      });
    }
    if (f.isIpAddress || f.hasCredentialAtSymbol || f.isPunycode) {
      keywordsSet.add(f.rawUrl);
      const strongObfuscation = f.isIpAddress || f.hasCredentialAtSymbol;
      signals.push({
        id: `url_obfuscated_${f.hostname}`,
        category: 'url_threat',
        weight: strongObfuscation ? 72 : 54,
        floorScore: strongObfuscation ? 72 : 54,
        matchedTerms: [f.rawUrl],
        warningMessage: L.warnings.url_ip_or_at,
      });
    }
    if (f.hasCredentialHarvestingPath) {
      keywordsSet.add(f.rawUrl);
      signals.push({
        id: `url_cred_harvest_${f.hostname}`,
        category: 'credential_theft',
        weight: 84,
        floorScore: 84,
        matchedTerms: [f.rawUrl],
        warningMessage: 'URL targets sensitive credentials (password, OTP, CVV, PIN, or banking login) on an unverified domain.',
      });
    }
    if (f.hasGenericBankPhishCue && !f.impersonatedBrand) {
      keywordsSet.add(f.hostname || f.rawUrl);
      signals.push({
        id: `url_generic_bank_${f.hostname}`,
        category: 'kyc_suspension',
        weight: 78,
        floorScore: 76,
        matchedTerms: [f.hostname || f.rawUrl],
        warningMessage: 'Suspected fake netbanking or KYC verification portal on an unofficial domain.',
      });
    }
    if (f.hasFakePrizeSlug) {
      keywordsSet.add(f.rawUrl);
      signals.push({
        id: `url_fake_prize_${f.hostname}`,
        category: 'advance_fee_lure',
        weight: 76,
        floorScore: 76,
        matchedTerms: [f.rawUrl],
        warningMessage: L.warnings.lottery_scam,
        subCategoryKey: 'scamLottery',
      });
    }
    if (f.redirectStatus === 'resolved_malicious' && f.resolvedDestinationUrl) {
      keywordsSet.add(f.resolvedDestinationUrl);
      signals.push({
        id: `url_redirect_mal_${f.hostname}`,
        category: 'url_threat',
        weight: 84,
        floorScore: 82,
        matchedTerms: [f.resolvedDestinationUrl],
        warningMessage: `Redirect/shortened URL resolves to a high-risk phishing or impersonation destination: ${f.resolvedDestinationUrl}`,
      });
    } else if (f.redirectStatus === 'resolved_external' && f.resolvedDestinationUrl) {
      keywordsSet.add(f.resolvedDestinationUrl);
      signals.push({
        id: `url_redirect_ext_${f.hostname}`,
        category: 'url_threat',
        weight: 34,
        matchedTerms: [f.resolvedDestinationUrl],
        warningMessage: `Redirect resolves to an unverified external destination: ${f.resolvedDestinationUrl}`,
      });
    } else if (f.hasRedirectParam && !f.isOfficialTrustedDomain) {
      keywordsSet.add(f.hostname || f.rawUrl);
      signals.push({
        id: `url_redirect_param_${f.hostname}`,
        category: 'url_threat',
        weight: 32,
        matchedTerms: [f.rawUrl],
        warningMessage: 'URL contains an open redirect parameter or redirection path hiding the final destination.',
      });
    }
    if (f.isShortener) {
      keywordsSet.add(f.hostname || f.rawUrl);
      const shortenerResolvedOfficial = f.redirectStatus === 'resolved_official' && f.resolvedDestinationUrl;
      signals.push({
        id: `url_short_${f.hostname}`,
        category: 'url_threat',
        weight: shortenerResolvedOfficial ? 22 : 34,
        matchedTerms: [f.hostname || f.rawUrl],
        warningMessage: shortenerResolvedOfficial
          ? `Shortened URL redirects to ${f.resolvedDestinationUrl}; still verify links before entering credentials.`
          : L.warnings.url_shortener,
      });
    }
    if (!f.isOfficialTrustedDomain && (f.hasSuspiciousParamsOrPath || f.hasSuspiciousTld)) {
      keywordsSet.add(f.hostname || f.rawUrl);
      signals.push({
        id: `url_params_${f.hostname}`,
        category: 'url_threat',
        weight: 22,
        matchedTerms: [f.hostname || f.rawUrl],
        warningMessage: L.warnings.url_params_or_tld,
      });
    }
    if (f.protocol === 'http:' && !f.isOfficialTrustedDomain) {
      signals.push({
        id: `url_http_${f.hostname}`,
        category: 'url_threat',
        weight: 10,
        matchedTerms: ['http://'],
        warningMessage: L.warnings.url_http,
      });
    }
  }

  // 9. Standalone High-Pressure Urgency (Only when NOT an academic/delivery/routine bank/casual/protective notice)
  const urgencyMatch = lower.match(
    /\b(immediately|within\s+\d+\s+(?:hours?|hrs?|mins?|minutes?)|act\s+now|last\s+chance|urgent\s+action|right\s+now|today\s+only)\b|ತಕ್ಷಣ|ತುರ್ತು|ಈಗಲೇ|तुरंत|अति\s*आवश्यक|अभी\s*करें|فوری|ابھی|உடனடியாக|அவசரம்|వెంటనే|తక్షణమే|ഉടൻ|അടിയന്തരം/i
  );
  if (
    urgencyMatch &&
    !benign.isAcademicOrCollegeNotice &&
    !benign.isGenuineDeliveryOrOrder &&
    !benign.isRoutineBankNotice &&
    !benign.isCasualConversation &&
    !benign.isProtectiveOtpNotice
  ) {
    signals.push({
      id: 'urgency_pressure',
      category: 'urgency_pressure',
      weight: 18,
      matchedTerms: [urgencyMatch[0]],
      warningMessage: L.warnings.urgency_pressure,
    });
  }

  // 10. Vague / Ambiguous Unverified Call-to-Action (no clear benign context, no strong floor signal, yet asks to click/call/verify/claim)
  const hasHighFloorSignal = signals.some((s) => (s.floorScore || 0) >= 65);
  if (!hasHighFloorSignal && benign.matchedContexts.length === 0 && !urlSummary.hasOfficialDomainOnly) {
    const vagueLure = lower.match(
      /\b(click\s+here|verify\s+(?:your\s+)?details|confirm\s+(?:your\s+)?(?:details|account)|call\s+(?:back|this\s+number)|special\s+offer|refund\s+pending|claim\s+now|reply\s+yes|check\s+(?:your\s+)?status|remote\s+opportunity|message\s+our\s+hr|hr\s+desk|dm\s+for\s+(?:job|details)|work\s+from\s+home\s+opportunity|exclusive\s+discount|voucher)\b|ವಿವರಗಳನ್ನು\s+ಪರಿಶೀಲಿಸಿ|ಕರೆ\s*ಮಾಡಿ|क्लेम\s*करें|विवरण\s*सत्यापित|कॉल\s*करें/i
    );
    const hasUnknownExternalUrlWithoutUrlSignal =
      urlSummary.urlsFound.length > 0 &&
      !urlSummary.hasOfficialDomainOnly &&
      !signals.some((s) => s.category === 'url_threat');

    if (vagueLure || hasUnknownExternalUrlWithoutUrlSignal) {
      if (vagueLure) keywordsSet.add(vagueLure[0]);
      signals.push({
        id: 'vague_unverified',
        category: 'vague_unverified',
        weight: 26,
        matchedTerms: vagueLure ? [vagueLure[0]] : [urlSummary.urlsFound[0]],
        warningMessage: L.warnings.vague_unverified,
      });
    }
  }

  // 11. General Scam Heuristic Fallback for Fraudulent Messages lacking specific regex triggers
  if (signals.length === 0 && benign.matchedContexts.length === 0) {
    const fraudKeywordMatch = lower.match(
      /\b(won|winner|lottery|prize|congratulations|selected|claim\s+now|urgent\s+action|account\s+(?:block|suspend|freeze|expired|deleted|terminated)|delete\s+account|kyc\s+pend|pan\s+link|aadhaar\s+update|customs\s+fee|processing\s+fee|registration\s+fee|security\s+deposit|work\s+from\s+home\s+income|guaranteed\s+profit|double\s+money|multipl(?:y|ied)\s+money|digital\s+arrest|cbi\s+warrant|police\s+case|click\s+to\s+verify|update\s+details|or\s+else|give\s+me|send\s+money|pay\s+now\s+or)\b/i
    );
    const hasMoneyAndAction =
      /(?:₹|rs\.?|\$|\binr\b|money|funds|amount|\d{3,})/i.test(lower) &&
      /(?:give|send|pay|transfer|receive|delete|deleted|freeze|block|or\s+else)/i.test(lower);

    if (fraudKeywordMatch || hasMoneyAndAction || urlSummary.hasMaliciousUrl || urlSummary.hasShortenedUrl) {
      const detectedTerm = fraudKeywordMatch ? fraudKeywordMatch[0] : (urlSummary.urlsFound[0] || 'Suspicious Financial/Coercive Demand');
      keywordsSet.add(detectedTerm);
      signals.push({
        id: 'general_fraud_heuristic',
        category: 'advance_fee_lure',
        weight: 68,
        floorScore: 65,
        matchedTerms: [detectedTerm],
        warningMessage: L.warnings.vague_unverified || 'Contains suspicious language or unverified promotional lure designed to induce quick action.',
      });
    }
  }

  // Compute raw score honestly: 0 when ZERO signals triggered, calibrated 1..100 when signals exist
  let rawScore = 0;
  let maxFloor = 0;
  const weightedContributions: WeightedSignalContribution[] = [];
  let isConfirmedCriticalScam = false;
  let dampeningApplied = 0;

  if (signals.length > 0) {
    let totalWeight = 0;
    const sortedWeights = [...signals].sort((a, b) => b.weight - a.weight);

    sortedWeights.forEach((sig, index) => {
      const factor = index === 0 ? 1 : index === 1 ? 0.55 : 0.35;
      const contrib = sig.weight * factor;
      totalWeight += contrib;
      weightedContributions.push({
        signal: sig,
        factor,
        contribution: Math.round(contrib),
        isPrimary: index === 0,
      });
      if (sig.floorScore && sig.floorScore > maxFloor) {
        maxFloor = sig.floorScore;
      }
    });

    rawScore = Math.round(totalWeight);

    const coreFraudCategories = new Set(
      signals
        .filter(
          (s) =>
            (s.floorScore || 0) >= 65 &&
            s.category !== 'urgency_pressure' &&
            s.category !== 'vague_unverified'
        )
        .map((s) => s.category)
    );

    const corroboratingNonTrivialCount = signals.filter(
      (s) => s.id !== sortedWeights[0]?.id && s.weight >= 16
    ).length;

    isConfirmedCriticalScam =
      (urlSummary.liveThreatDetected && signals.length >= 2) ||
      coreFraudCategories.size >= 2 ||
      (maxFloor >= 70 && corroboratingNonTrivialCount >= 2);

    if (isConfirmedCriticalScam) {
      rawScore = Math.min(100, Math.max(RISK_SCORE_CONFIG.highMax + 5, Math.max(rawScore, maxFloor)));
    } else {
      if (maxFloor === 0 && !urlSummary.hasMaliciousUrl) {
        dampeningApplied = benign.dampeningPoints;
        rawScore = Math.max(1, rawScore - benign.dampeningPoints);
      }
      // Single-vector scams remain in HIGH RISK (70..96) rather than automatically jumping to 100
      rawScore = Math.min(96, Math.max(1, Math.max(rawScore, maxFloor)));
    }
  }

  // Pick primary category
  let primaryCategoryKey: keyof ReturnType<typeof getLocalizedMessages>['categories'] = 'safeGeneral';
  const gamingSig = signals.find((s) => s.category === 'gaming_scam');
  const courierSig = signals.find((s) => s.id === 'courier_phishing');
  const explicitSubSig = signals.find((s) => Boolean(s.subCategoryKey));
  if (gamingSig) primaryCategoryKey = gamingSig.subCategoryKey || 'scamGaming';
  else if (signals.some((s) => s.category === 'coercion_threat')) primaryCategoryKey = 'scamCoercion';
  else if (signals.some((s) => s.category === 'money_multiplication_lure')) {
    const mulSig = signals.find((s) => s.category === 'money_multiplication_lure');
    primaryCategoryKey = mulSig?.subCategoryKey || 'scamMoneyMultiplication';
  }
  else if (signals.some((s) => s.category === 'upi_collect_trap')) primaryCategoryKey = 'scamUpi';
  else if (signals.some((s) => s.category === 'malware_apk_remote')) primaryCategoryKey = 'scamMalware';
  else if (signals.some((s) => s.category === 'credential_theft')) primaryCategoryKey = 'scamCredential';
  else if (signals.some((s) => s.category === 'authority_threat')) primaryCategoryKey = 'scamAuthority';
  else if (courierSig) primaryCategoryKey = 'scamCourier';
  else if (signals.some((s) => s.category === 'instagram_scam')) primaryCategoryKey = 'scamInstagram';
  else if (signals.some((s) => s.category === 'telegram_scam')) primaryCategoryKey = 'scamTelegram';
  else if (signals.some((s) => s.category === 'facebook_scam')) primaryCategoryKey = 'scamFacebook';
  else if (signals.some((s) => s.category === 'whatsapp_scam')) primaryCategoryKey = 'scamWhatsApp';
  else if (signals.some((s) => s.category === 'youtube_scam')) primaryCategoryKey = 'scamYouTube';
  else if (signals.some((s) => s.category === 'snapchat_scam')) primaryCategoryKey = 'scamSnapchat';
  else if (signals.some((s) => s.category === 'job_scam')) {
    const jobSig = signals.find((s) => s.category === 'job_scam');
    primaryCategoryKey = jobSig?.subCategoryKey || 'scamJobLottery';
  }
  else if (signals.some((s) => s.category === 'advance_fee_lure')) {
    const advSig = signals.find((s) => s.category === 'advance_fee_lure');
    primaryCategoryKey = advSig?.subCategoryKey || 'scamLottery';
  }
  else if (signals.some((s) => s.category === 'kyc_suspension' || s.category === 'fake_support_impersonation')) {
    const impSig = signals.find((s) => s.category === 'kyc_suspension' || s.category === 'fake_support_impersonation');
    primaryCategoryKey = impSig?.subCategoryKey || 'scamKyc';
  } else if (explicitSubSig?.subCategoryKey) primaryCategoryKey = explicitSubSig.subCategoryKey;
  else if (urlSummary.hasMaliciousUrl) primaryCategoryKey = 'scamPhishingUrl';
  else if (urlSummary.hasUnverifiedExternalUrl || urlSummary.hasShortenedUrl) primaryCategoryKey = 'uncertainLink';
  else if (signals.some((s) => s.category === 'vague_unverified')) primaryCategoryKey = 'uncertainMessage';
  else if (benign.isAcademicOrCollegeNotice) primaryCategoryKey = 'safeAcademic';
  else if (benign.isRoutineBankNotice || benign.isProtectiveOtpNotice) primaryCategoryKey = 'safeBankNotice';
  else if (benign.isGenuineDeliveryOrOrder) primaryCategoryKey = 'safeDelivery';

  return {
    signals,
    keywords: Array.from(keywordsSet).slice(0, 8),
    rawScore,
    floorScore: maxFloor,
    primaryCategoryKey,
    weightedContributions,
    isConfirmedCriticalScam,
    dampeningApplied,
  };
}

function validateGeminiAssessment(raw: unknown): GeminiStructuredAssessment | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;

  const validLevels: DetailedRiskLevel[] = [
    'NO RISK',
    'LOW RISK',
    'MODERATE RISK',
    'MEDIUM RISK',
    'HIGH RISK',
    'CRITICAL RISK',
    'UNCERTAIN – NEEDS VERIFICATION',
  ];

  const rawLevel = typeof obj.risk_level === 'string' ? obj.risk_level.trim().toUpperCase() : '';
  const normalizedLevel = validLevels.find((lvl) => lvl === rawLevel || rawLevel.includes(lvl.split(' ')[0]));
  if (!normalizedLevel) return null;

  const scoreNum = Number(obj.risk_score);
  const confNum = Number(obj.confidence);
  if (!Number.isFinite(scoreNum) || !Number.isFinite(confNum)) return null;

  const explanation = typeof obj.explanation === 'string' ? obj.explanation.trim() : '';
  const messageCategory = typeof obj.message_category === 'string' ? obj.message_category.trim() : '';
  if (!explanation || !messageCategory) return null;

  const toStringArray = (val: unknown): string[] =>
    Array.isArray(val)
      ? val.filter((item): item is string => typeof item === 'string' && item.trim().length > 0).map((s) => s.trim())
      : [];

  const safeIndicators = toStringArray(obj.safe_indicators).slice(0, 5);
  return {
    detected_language_code:
      typeof obj.detected_language_code === 'string' ? obj.detected_language_code.trim().toLowerCase() : undefined,
    detected_language_name:
      typeof obj.detected_language_name === 'string' ? obj.detected_language_name.trim() : undefined,
    detected_language_native:
      typeof obj.detected_language_native === 'string' ? obj.detected_language_native.trim() : undefined,
    localized_verdict_label:
      typeof obj.localized_verdict_label === 'string' ? obj.localized_verdict_label.trim() : undefined,
    risk_level: normalizedLevel,
    risk_score: Math.min(100, Math.max(0, Math.round(scoreNum))),
    confidence: Math.min(100, Math.max(10, Math.round(confNum))),
    message_category: messageCategory,
    suspicious_indicators: toStringArray(obj.suspicious_indicators).slice(0, 6),
    safe_indicators: safeIndicators,
    suspicious_keywords: toStringArray(obj.suspicious_keywords).slice(0, 8),
    explanation,
    recommended_actions: toStringArray(obj.recommended_actions).slice(0, 5),
  };
}

async function runGeminiSemanticAnalysis(
  ai: GoogleGenAI,
  content: string,
  contentType: string,
  sender: string | undefined,
  langInfo: DetectedLanguageInfo,
  isAutoDetect: boolean,
  urlSummary: UrlAnalysisSummary,
  scamCategoryHint?: string
): Promise<GeminiStructuredAssessment | null> {
  const targetLangHint = isAutoDetect
    ? `AUTO-DETECT the exact language of the input message among English ("en"), Kannada ("kn"), or Hindi ("hi") (hint: ${langInfo.name} / ${langInfo.nativeName}). Respond strictly in THAT detected language ("en", "kn", or "hi"). If the input is only a raw URL/number without natural prose, respond in ${langInfo.name} (${langInfo.nativeName}).`
    : `Write ALL user-facing output fields strictly in ${langInfo.name} (${langInfo.nativeName}).`;

  const urlContextNote =
    urlSummary.urlsFound.length > 0
      ? `URL Inspector Pre-Check: ${JSON.stringify(
          urlSummary.findings.map((f) => ({
            url: f.rawUrl,
            protocol: f.protocol,
            isShortener: f.isShortener,
            impersonatedBrand: f.impersonatedBrand || null,
            impersonationReason: f.impersonationReason || null,
            isOfficialTrustedDomain: f.isOfficialTrustedDomain,
            hasDangerousExtension: f.hasDangerousExtension,
            liveReputation: f.liveReputation,
          }))
        )}`
      : 'URL Inspector Pre-Check: No URLs present.';

  const categoryFocusGuidance = (() => {
    switch (scamCategoryHint) {
      case 'social':
        return 'TARGETED FOCUS: Social Media Fraud (Instagram, WhatsApp, Facebook, Telegram, Snapchat, YouTube scams, fake creator sponsorships, group investment lures, account takeover links). Focus primarily on social engineering through these platforms.';
      case 'payments':
        return 'TARGETED FOCUS: Payments & UPI Scams (Payment request traps, fake QR codes, collect requests, "enter UPI PIN to receive money", fake cashback/refund approval in payment apps). Focus primarily on unauthorized debit or transfer deceptions.';
      case 'jobs':
        return 'TARGETED FOCUS: Jobs & Internships Scams (Fake work-from-home jobs, Telegram/WhatsApp task groups, rating traps, upfront registration fees, security deposits, fake offer letters). Focus on employment and recruitment fraud.';
      case 'banking':
        return 'TARGETED FOCUS: Banking & Investment Scams (Urgent KYC / PAN / Aadhaar deactivation threats, bank account freeze notices, electricity cutoff warnings, high-yield crypto/stock Ponzi schemes with guaranteed profits). Focus on financial and utility authority fraud.';
      case 'links':
        return 'TARGETED FOCUS: Links & Phishing Scams (Credential harvesting pages, typosquatted brand domains, deceptive subdomains, suspicious URL shorteners). Focus on link authenticity and domain spoofing.';
      case 'calls':
        return 'TARGETED FOCUS: Calls & Messages (Personal mobile numbers claiming to be bank or police officials, OTP/PIN requests over call/SMS, digital arrest threats, urgent call-back demands). Focus on caller and SMS impersonation.';
      case 'gaming':
        return 'TARGETED FOCUS: Gaming Scams — identify the exact type among (1) Free Coins, Diamonds and UC Scams, (2) Fake Gaming Rewards and Giveaways, (3) Fake Gaming Tournaments, (4) Gaming Account Theft, (5) Fake Game Top-up and Payment Scams, and (6) Suspicious Gaming Links and Fake Login Pages. Analyze suspicious keywords, links, reward promises, and payment or password requests.';
      default:
        return 'UNIVERSAL AUTO-DETECT: Analyze concurrently across all active CyberShield scam categories (Social Media, Payments & UPI, Jobs & Internships, Banking & Investments, Links & Phishing, Calls & Messages, and Gaming Scams) based on submitted content.';
    }
  })();

  const prompt = `Analyze the following message, email, social DM, or link for cyber scam, phishing, payment fraud, or social engineering risk using FULL CONTEXT in English, Kannada, or Hindi.

ContentType: ${contentType || 'General'}
UserSelectedCategoryFocus: ${scamCategoryHint && scamCategoryHint !== 'auto' ? scamCategoryHint : 'Auto-detect across all categories'}
${categoryFocusGuidance}
Sender: ${sender || 'Unknown'}
Language Instruction: ${targetLangHint}
${urlContextNote}

Original Submitted Input:
"""
${content}
"""

Context Evaluation Rules:
1. Detect the input language accurately among English ("en"), Kannada ("kn"), and Hindi ("hi").
2. Evaluate across ALL active CyberShield scam categories: Social Media (Instagram, WhatsApp, Facebook, Telegram, YouTube, Snapchat impersonation, fake sponsorships, group lures), Payments & UPI (fake QR codes, collect requests, enter-PIN-to-receive traps, refund scams), Jobs & Internships (fake recruitment, work-from-home task traps, registration/security fees), Banking & Investments (fake KYC/PAN suspension threats, bank freeze alerts, Ponzi investment schemes), Links & Phishing (typosquatted domains, credential harvesting portals, suspicious shorteners), Calls & Messages (OTP theft, fake customer support numbers, digital arrest threats), Gaming Scams (free Coins/Diamonds/UC scams, fake giveaways, tournament entry traps, account theft), AND Financial Coercion & Extortion (unrealistic money multiplication lures such as "give me X I'll give you Y", account deletion threats, blackmail, "or else" coercive ultimatums).
3. Check for credential theft (OTP, PIN, CVV, password), UPI PIN traps ("enter PIN to receive money"), brand impersonation, money-multiplication scams, and coercive deletion threats.
4. Distinguish completely safe contexts! Clearly normal messages with NO suspicious indicators MUST receive risk_score = 0 and risk_level = "NO RISK".
5. NEVER mark a message as definitely safe or claim external verification (domain ownership, business registration, or live safety check) unless actually performed in the pre-check above. Even HTTPS alone never proves safety.
6. If evidence is insufficient or unverified (e.g., vague request or unverified external link), set risk_level to "UNCERTAIN – NEEDS VERIFICATION".
7. Use these exact 0–100 score bands:
   - 0–20: LOW RISK (0 for completely safe messages with NO suspicious indicators; 1–20 for very minor or low risk)
   - 21–40: MODERATE RISK (suspicious indicators warranting verification)
   - 41–60: MEDIUM RISK (clear suspicious patterns, ambiguous coercion)
   - 61–80: HIGH RISK (strong phishing, extortion threats, money-multiplication scams, credential theft, impersonation)
   - 81–100: CRITICAL RISK (corroborated multi-vector scams, live threats, severe coercive financial extortion)
8. Make recommended_actions simple, beginner-friendly, and specific to THIS exact input and scam category.

LANGUAGE OUTPUT RULES:
- risk_level MUST be one of: "NO RISK", "LOW RISK", "MODERATE RISK", "HIGH RISK", "CRITICAL RISK", "UNCERTAIN – NEEDS VERIFICATION".
- detected_language_code MUST be one of: "en", "kn", or "hi".
- message_category, localized_verdict_label, suspicious_indicators, safe_indicators, explanation, and recommended_actions MUST be written in simple, clear prose in the detected language.`;

  try {
    const geminiPromise = ai.models.generateContent({
      model: 'gemini-4-hydrogen',
      contents: prompt,
      config: {
        systemInstruction:
          'You are CyberShield AI, an expert cybersecurity analyst supporting English, Kannada (ಕನ್ನಡ), and Hindi (हिन्दी). Automatically detect whether the input is English, Kannada, or Hindi and explain scam risks simply and accurately in that exact same language. Never claim a message is definitely safe or fraudulent without verifiable evidence. Return strictly valid JSON.',
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            detected_language_code: {
              type: Type.STRING,
              description: 'ISO 639-1 language code: strictly "en", "kn", or "hi"',
            },
            detected_language_name: {
              type: Type.STRING,
              description: 'Language name: English, Kannada, or Hindi',
            },
            detected_language_native: {
              type: Type.STRING,
              description: 'Native name: English, ಕನ್ನಡ, or हिन्दी',
            },
            localized_verdict_label: {
              type: Type.STRING,
              description: 'Short clear risk verdict label in the detected language (e.g. Safe Indicators / Suspicious / High Risk / Uncertain)',
            },
            risk_level: {
              type: Type.STRING,
              description:
                'Must be one of: NO RISK, LOW RISK, MODERATE RISK, HIGH RISK, CRITICAL RISK, or UNCERTAIN – NEEDS VERIFICATION',
            },
            risk_score: {
              type: Type.INTEGER,
              description: 'Risk score 0 to 100 based on context and evidence',
            },
            confidence: {
              type: Type.INTEGER,
              description: 'Analyst confidence percentage 0 to 100',
            },
            message_category: {
              type: Type.STRING,
              description: 'Short category name in the detected language',
            },
            suspicious_indicators: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Main suspicious indicators in the detected language (empty array if none)',
            },
            safe_indicators: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Safe indicators observed in the detected language',
            },
            suspicious_keywords: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Exact words, phrases, or URLs copied from original input',
            },
            explanation: {
              type: Type.STRING,
              description: 'Simple, beginner-friendly explanation of the risk verdict in the detected language',
            },
            recommended_actions: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
              description: 'Actionable safety steps in the detected language',
            },
          },
          required: [
            'detected_language_code',
            'detected_language_name',
            'risk_level',
            'risk_score',
            'confidence',
            'message_category',
            'suspicious_indicators',
            'suspicious_keywords',
            'explanation',
            'recommended_actions',
          ],
        },
      },
    });

    let timeoutHandle: ReturnType<typeof setTimeout> | undefined;
    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutHandle = setTimeout(() => reject(new Error('Gemini request timeout')), 12000);
    });

    const response = await Promise.race([geminiPromise, timeoutPromise]).finally(() => {
      if (timeoutHandle) clearTimeout(timeoutHandle);
    });

    if (!response.text) return null;
    const parsed = JSON.parse(response.text);
    return validateGeminiAssessment(parsed);
  } catch (err: any) {
    const msg = String(err?.message || '');
    const isQuota = err?.status === 429 || /429|RESOURCE_EXHAUSTED|rate[- ]?limit|quota/i.test(msg);
    if (!isQuota) {
      console.warn('Gemini semantic analysis skipped/fallback:', msg);
    }
    return null;
  }
}

export function mapScoreToDetailedLevel(
  score: number,
  options: {
    isUncertain: boolean;
    thresholds?: RiskScoringThresholds;
  }
): DetailedRiskLevel {
  const t = options.thresholds || RISK_SCORE_CONFIG;
  if (options.isUncertain && score > t.noRisk && score <= t.mediumMax) {
    return 'UNCERTAIN – NEEDS VERIFICATION';
  }
  if (score <= t.noRisk) return 'NO RISK';
  if (score <= t.lowMax) return 'LOW RISK';
  if (score <= t.moderateMax) return 'MODERATE RISK';
  if (score <= t.mediumMax) return 'MEDIUM RISK';
  if (score <= t.highMax) return 'HIGH RISK';
  return 'CRITICAL RISK';
}

export function mapDetailedToCanonicalLevel(detailed: DetailedRiskLevel): CanonicalRiskLevel {
  switch (detailed) {
    case 'NO RISK':
      return 'No Risk';
    case 'LOW RISK':
      return 'Low Risk';
    case 'MODERATE RISK':
    case 'MEDIUM RISK':
      return 'Medium Risk';
    case 'HIGH RISK':
    case 'CRITICAL RISK':
      return 'High Risk';
    case 'UNCERTAIN – NEEDS VERIFICATION':
    default:
      return 'Uncertain';
  }
}

export async function analyzeMessageHybrid(options: AnalyzeMessageOptions): Promise<HybridScanResponse> {
  const content = options.content.trim();
  const isAutoDetect = !options.language || options.language === 'auto';
  const fallbackLang = options.fallbackLanguage && options.fallbackLanguage !== 'auto' ? options.fallbackLanguage : 'en';
  const scriptDetectedLang = detectLanguageFromText(content, fallbackLang);
  const initialLangInfo = isAutoDetect ? scriptDetectedLang : getLanguageInfo(options.language, 'high');

  const normalizedContentType: HybridScanResponse['contentType'] =
    options.contentType === 'SMS' ||
    options.contentType === 'WhatsApp' ||
    options.contentType === 'Email' ||
    options.contentType === 'URL'
      ? options.contentType
      : 'General';

  // Step 1: URL & Domain Safety Analysis
  const urlSummary = await analyzeUrlsInText(content, {
    skipLiveCheck: options.skipLiveUrlCheck,
  });

  // Step 2: Benign Context Recognition & Rule-Based Detection (preliminary in initialLangInfo)
  const benign = detectBenignContext(content, options.sender, urlSummary);
  let ruleResult = evaluateRuleSignals(
    content,
    options.sender,
    urlSummary,
    benign,
    initialLangInfo.code,
    options.scamCategoryHint
  );

  // Step 3: Gemini AI Semantic Analysis + Language Detection (when configured & enabled)
  const geminiResult =
    options.aiClient && !options.skipGemini
      ? await runGeminiSemanticAnalysis(
          options.aiClient,
          content,
          normalizedContentType,
          options.sender,
          initialLangInfo,
          isAutoDetect,
          urlSummary,
          options.scamCategoryHint
        )
      : null;

  // Refine detected language if Auto-Detect is enabled and Gemini identified a specific language on Latin/Romanized input
  let finalLangInfo = initialLangInfo;
  if (isAutoDetect && geminiResult?.detected_language_code) {
    if (scriptDetectedLang.confidence === 'high' && scriptDetectedLang.code !== 'en') {
      finalLangInfo = scriptDetectedLang;
    } else {
      const base = getLanguageInfo(geminiResult.detected_language_code, 'high');
      finalLangInfo = {
        ...base,
        name: geminiResult.detected_language_name || base.name,
        nativeName: geminiResult.detected_language_native || base.nativeName,
      };
    }
  }
  const lang = finalLangInfo.code;
  const L = getLocalizedMessages(lang);
  if (lang !== initialLangInfo.code) {
    ruleResult = evaluateRuleSignals(
      content,
      options.sender,
      urlSummary,
      benign,
      lang,
      options.scamCategoryHint
    );
  }

  // Step 4: Weighted Risk Scoring & Confidence Fusion
  let finalScore = ruleResult.rawScore;
  let confidence = 78;
  let fusionMode:
    | 'critical_max'
    | 'strong_rule_floor'
    | 'clean_zero'
    | 'ai_novel_semantic'
    | 'hybrid_blend'
    | 'deterministic_only' = 'deterministic_only';

  if (geminiResult) {
    const hasStrongRuleProof = ruleResult.floorScore >= 65 || urlSummary.hasMaliciousUrl;
    const isCleanZeroRule =
      ruleResult.rawScore === 0 &&
      ruleResult.signals.length === 0 &&
      !urlSummary.hasMaliciousUrl &&
      !urlSummary.hasShortenedUrl &&
      !urlSummary.hasUnverifiedExternalUrl;
    const hasStrongBenignContext =
      benign.dampeningPoints >= 14 &&
      ruleResult.signals.length === 0 &&
      !urlSummary.hasMaliciousUrl &&
      !urlSummary.hasShortenedUrl;

    if (ruleResult.rawScore === 100 && geminiResult.risk_score >= 65) {
      // Confirmed multi-vector scam remains 100/100
      finalScore = 100;
      fusionMode = 'critical_max';
      confidence = Math.min(99, Math.max(geminiResult.confidence, 92));
    } else if (hasStrongRuleProof) {
      // Never let strong fraud evidence drop below deterministic floor
      const blended = Math.round(0.45 * ruleResult.rawScore + 0.55 * geminiResult.risk_score);
      finalScore = Math.max(ruleResult.floorScore, blended);
      fusionMode = 'strong_rule_floor';
      confidence = Math.min(98, Math.max(geminiResult.confidence, 85));
    } else if (isCleanZeroRule && (hasStrongBenignContext || geminiResult.risk_score <= 18)) {
      // Clean safe messages with zero rule/URL indicators stay strictly 0/100 (no artificial 1..4 padding)
      finalScore = 0;
      fusionMode = 'clean_zero';
      confidence = Math.min(96, Math.max(82, geminiResult.confidence));
    } else if (isCleanZeroRule && geminiResult.risk_score >= 35) {
      // Novel semantic scam caught by Gemini when deterministic keywords didn't match
      finalScore = Math.round(0.25 * ruleResult.rawScore + 0.75 * geminiResult.risk_score);
      fusionMode = 'ai_novel_semantic';
      confidence = Math.round(Math.max(55, Math.min(90, geminiResult.confidence - 10)));
    } else {
      finalScore = Math.round(0.45 * ruleResult.rawScore + 0.55 * geminiResult.risk_score);
      fusionMode = 'hybrid_blend';
      const agreementGap = Math.abs(ruleResult.rawScore - geminiResult.risk_score);
      confidence = Math.round(
        Math.max(42, Math.min(96, geminiResult.confidence - (agreementGap > 30 ? 15 : 0)))
      );
    }
  } else {
    fusionMode = 'deterministic_only';
    // Pure deterministic Rule + URL confidence calculation
    if (ruleResult.rawScore === 100 || urlSummary.liveThreatDetected) {
      confidence = 95;
    } else if (ruleResult.floorScore >= 70 || urlSummary.hasMaliciousUrl) {
      confidence = 89;
    } else if (ruleResult.rawScore === 0 && benign.matchedContexts.length > 0) {
      confidence = 88;
    } else if (ruleResult.rawScore === 0) {
      confidence = 80;
    } else if (urlSummary.hasUnverifiedExternalUrl || urlSummary.hasShortenedUrl) {
      confidence = 54;
    } else if (ruleResult.signals.some((s) => s.category === 'vague_unverified')) {
      confidence = 48;
    } else {
      confidence = 72;
    }
  }

  finalScore = Math.min(100, Math.max(0, finalScore));

  // Step 5: Uncertainty Determination ("UNCERTAIN – NEEDS VERIFICATION")
  const hasOnlyShortenerOrUnknownUrl =
    (urlSummary.hasUnverifiedExternalUrl || urlSummary.hasShortenedUrl) &&
    !urlSummary.hasMaliciousUrl &&
    ruleResult.floorScore === 0;
  const hasVagueSignalOnly =
    ruleResult.signals.some((s) => s.category === 'vague_unverified') &&
    ruleResult.floorScore === 0;
  const geminiSaysUncertain =
    geminiResult?.risk_level === 'UNCERTAIN – NEEDS VERIFICATION' &&
    ruleResult.floorScore === 0 &&
    !urlSummary.hasMaliciousUrl &&
    !(ruleResult.rawScore === 0 && benign.matchedContexts.length > 0);
  const lowConfidenceBorderline =
    confidence < 60 &&
    finalScore > RISK_SCORE_CONFIG.lowMax &&
    finalScore <= RISK_SCORE_CONFIG.moderateMax;

  const isUncertain = Boolean(
    finalScore > RISK_SCORE_CONFIG.noRisk &&
      finalScore <= RISK_SCORE_CONFIG.moderateMax &&
      (hasOnlyShortenerOrUnknownUrl || hasVagueSignalOnly || geminiSaysUncertain || lowConfidenceBorderline)
  );

  // If message has an unverified external URL and score sat below moderate without benign context, elevate into uncertain band
  const preStep5Score = finalScore;
  let elevatedUnverifiedUrl = false;
  if (
    hasOnlyShortenerOrUnknownUrl &&
    benign.matchedContexts.length === 0 &&
    finalScore < 26
  ) {
    finalScore = 26;
    elevatedUnverifiedUrl = true;
  }

  const detailedRiskLevel = mapScoreToDetailedLevel(finalScore, {
    isUncertain:
      isUncertain ||
      (hasOnlyShortenerOrUnknownUrl &&
        benign.matchedContexts.length === 0 &&
        finalScore <= RISK_SCORE_CONFIG.moderateMax),
  });
  const riskLevel = mapDetailedToCanonicalLevel(detailedRiskLevel);

  // Step 6: Build clear localized output fields
  const ruleWarnings = ruleResult.signals.map((s) => s.warningMessage);
  const geminiIndicators =
    detailedRiskLevel === 'NO RISK' ? [] : geminiResult?.suspicious_indicators || [];
  const combinedWarnings = Array.from(
    new Set([...ruleWarnings, ...geminiIndicators])
  ).slice(0, 6);

  const warningSigns =
    combinedWarnings.length > 0 ? combinedWarnings : [L.warnings.none];

  const geminiKeywords =
    detailedRiskLevel === 'NO RISK' ? [] : geminiResult?.suspicious_keywords || [];
  const suspiciousKeywords = Array.from(
    new Set([...ruleResult.keywords, ...geminiKeywords])
  ).slice(0, 8);

  // URL verification status note (never claims HTTPS alone is proof!)
  let verificationStatusNote = L.urlNotes.none;
  if (urlSummary.urlsFound.length > 0) {
    if (urlSummary.liveThreatDetected) {
      verificationStatusNote = L.urlNotes.liveThreat;
    } else if (urlSummary.resolvedDestinations.length > 0) {
      verificationStatusNote = `Redirect inspected: destination resolves to ${urlSummary.resolvedDestinations.join(', ')}.`;
    } else if (urlSummary.hasOfficialDomainOnly) {
      verificationStatusNote = L.urlNotes.official;
    } else if (urlSummary.liveCheckAvailable && !urlSummary.hasUnverifiedExternalUrl) {
      verificationStatusNote = L.urlNotes.liveClean;
    } else {
      verificationStatusNote = L.urlNotes.unverified;
    }
  }

  // Message category
  const messageCategory =
    geminiResult?.message_category && ruleResult.floorScore === 0 && benign.matchedContexts.length === 0
      ? geminiResult.message_category
      : L.categories[ruleResult.primaryCategoryKey];

  // Explanation
  let explanation = '';
  const shouldUseGeminiExplanation =
    Boolean(geminiResult?.explanation) &&
    !(detailedRiskLevel === 'NO RISK' && geminiResult!.risk_score > 18) &&
    !(benign.matchedContexts.length > 0 && (detailedRiskLevel === 'NO RISK' || detailedRiskLevel === 'LOW RISK') && geminiResult!.risk_score > 35);

  if (shouldUseGeminiExplanation) {
    explanation = geminiResult!.explanation;
  } else if (ruleResult.signals.some((s) => s.category === 'gaming_scam') && finalScore >= 30) {
    const hasGamingLink = urlSummary.urlsFound.length > 0;
    const hasPaymentAsk = /(?:\bupi\b|\bpay\b|\bpayment\b|₹|\brs\.?\b|\binr\b|\bfee\b|\btop[\s_-]?up\b|\bupi\s*pin\b|\bqr\b|\brefund\b)/i.test(content);
    const hasCredAsk = /\b(password|2fa|backup[\s_-]*code|steam[\s_-]*guard|otp|login|sign[\s_-]*in)\b/i.test(content);
    const hasRewardLure = /\b(free|uc|diamonds?|coins?|robux|giveaway|won|winner|skin|reward|royal[\s_-]?pass|prize)\b/i.test(content);

    if (lang === 'kn') {
      explanation = `ಗೇಮಿಂಗ್ ವಂಚನೆ ಸೂಚಕಗಳು ಪತ್ತೆಯಾಗಿವೆ (${warningSigns.length} ಎಚ್ಚರಿಕೆ ಚಿಹ್ನೆಗಳು). ಈ ಸಂದೇಶವು ${[
        hasRewardLure ? 'ಉಚಿತ ನಾಣ್ಯ/ಬಹುಮಾನದ ಆಮಿಷ' : '',
        hasPaymentAsk ? 'ಅನಧಿಕೃತ UPI/ಪಾವತಿ ಬೇಡಿಕೆ' : '',
        hasCredAsk ? 'ಪಾಸ್‌ವರ್ಡ್/2FA ಕೋಡ್ ಕಳ್ಳತನ ಯತ್ನ' : '',
        hasGamingLink ? 'ಅನುಮಾನಾಸ್ಪದ ಬಾಹ್ಯ ಗೇಮಿಂಗ್ ಲಿಂಕ್' : '',
      ]
        .filter(Boolean)
        .join(', ') || 'ಸಂಶಯಾಸ್ಪದ ಗೇಮಿಂಗ್ ವಂಚನೆ ಮಾದರಿ'} ಬಳಸುತ್ತಿದೆ.`;
    } else if (lang === 'hi') {
      explanation = `गेमिंग स्कैम के संकेत मिले हैं (${warningSigns.length} चेतावनी संकेत)। इस सामग्री में ${[
        hasRewardLure ? 'मुफ्त कॉइन/इनाम का लालच' : '',
        hasPaymentAsk ? 'संदिग्ध UPI/शुल्क की मांग' : '',
        hasCredAsk ? 'पासवर्ड/2FA कोड मांगने का प्रयास' : '',
        hasGamingLink ? 'असत्यापित बाहरी गेमिंग लिंक' : '',
      ]
        .filter(Boolean)
        .join(', ') || 'संदिग्ध गेमिंग धोखाधड़ी पैटर्न'} शामिल है।`;
    } else {
      const reasons = [
        hasRewardLure ? 'unrealistic free coins/diamonds/reward promises' : '',
        hasPaymentAsk ? 'suspicious UPI/entry-fee or top-up payment demands' : '',
        hasCredAsk ? 'gaming password, login, or 2FA backup code requests' : '',
        hasGamingLink ? 'an unverified or lookalike gaming URL' : '',
      ].filter(Boolean);
      explanation = `Suspicious gaming threat detected (${warningSigns.length} ${
        warningSigns.length === 1 ? 'indicator' : 'indicators'
      }): this content uses ${
        reasons.length > 0 ? reasons.join(', ') : 'deceptive gaming scam patterns'
      }. Official game publishers distribute rewards in-app and never request passwords, 2FA backup codes, or personal UPI transfers.`;
    }
  } else if (ruleResult.signals.some((s) => s.category === 'coercion_threat' || s.category === 'money_multiplication_lure') && finalScore >= 30) {
    const hasMoneyLure = ruleResult.signals.some((s) => s.category === 'money_multiplication_lure');
    const hasCoercion = ruleResult.signals.some((s) => s.category === 'coercion_threat');

    if (hasMoneyLure && hasCoercion) {
      if (lang === 'kn') {
        explanation = `ತೀವ್ರ ಸುಲಿಗೆ ಮತ್ತು ಹಣಕಾಸು ವಂಚನೆ ಪತ್ತೆಯಾಗಿದೆ (${warningSigns.length} ಎಚ್ಚರಿಕೆ ಚಿಹ್ನೆಗಳು): ಈ ಸಂದೇಶವು ಅವಾಸ್ತವಿಕ ಹಣ ಬಹುಪಟ್ಟು ಮಾಡುವ ಆಮಿಷದೊಂದಿಗೆ ಖಾತೆ ರದ್ದು ಮಾಡುವ ಸುಲಿಗೆ ಬೆದರಿಕೆಯನ್ನು ಬಳಸಿದೆ. ಅಧಿಕೃತ ಸಂಸ್ಥೆಗಳು ಎಂದಿಗೂ ಹಣ ಕಳುಹಿಸಲು ಖಾತೆ ಡಿಲೀಟ್ ಮಾಡುವ ಬೆದರಿಕೆ ಹಾಕುವುದಿಲ್ಲ.`;
      } else if (lang === 'hi') {
        explanation = `गंभीर जबरन वसूली और धोखाधड़ी का खतरा (${warningSigns.length} चेतावनी संकेत): यह संदेश अवास्तविक धन गुणन के झांसे के साथ खाता डिलीट करने की जबरन धमकी का उपयोग करता है। वैध कंपनियां या सेवाएं कभी भी पैसे भेजने के लिए खाता हटाने की धमकी नहीं देती हैं।`;
      } else {
        explanation = `High-risk financial coercion detected (${warningSigns.length} ${
          warningSigns.length === 1 ? 'indicator' : 'indicators'
        }): this message pairs an unrealistic money multiplication scheme with a coercive account deletion threat. Legitimate service providers never multiply money or threaten to delete accounts if you refuse to send money.`;
      }
    } else if (hasMoneyLure) {
      if (lang === 'kn') {
        explanation = `ಹಣ ದುಪ್ಪಟ್ಟು/ಬಹುಪಟ್ಟು ಮಾಡುವ ವಂಚನೆ: ಕಡಿಮೆ ಹಣ ನೀಡಿ ಭಾರಿ ಮೊತ್ತ ನೀಡುವ ಅಸಾಧ್ಯ ಆಮಿಷ ಒಡ್ಡಲಾಗಿದೆ. ಇದು ಮುಂಗಡ ಹಣ ಲಪಟಾಯಿಸುವ ಸ್ಪಷ್ಟ ಸೈಬರ್ ವಂಚನೆಯಾಗಿದೆ.`;
      } else if (lang === 'hi') {
        explanation = `धन गुणन धोखाधड़ी: कम पैसे देकर बहुत अधिक पैसे लौटाने का असंभव लालच दिया गया है। यह अग्रिम शुल्क ठगने का स्पष्ट स्कैम है।`;
      } else {
        explanation = `Unrealistic money multiplication fraud detected: promising multiplied returns for sending upfront cash is a classic advance-fee financial scam. Legitimate entities never multiply money.`;
      }
    } else {
      if (lang === 'kn') {
        explanation = `ಖಾತೆ ರದ್ದು ಮತ್ತು ಸುಲಿಗೆ ಬೆದರಿಕೆ: ಖಾತೆಯನ್ನು ರದ್ದುಗೊಳಿಸುವ, ಡಿಲೀಟ್ ಮಾಡುವ ಅಥವಾ ಕ್ರಮ ಕೈಗೊಳ್ಳುವ ಬೆದರಿಕೆ ಹಾಕಿ ಒತ್ತಡ ಹೇರಲಾಗಿದೆ. ಅಧಿಕೃತ ಸೇವೆಗಳು ಚಾಟ್ ಮೂಲಕ ಖಾತೆ ಡಿಲೀಟ್ ಬೆದರಿಕೆ ಹಾಕುವುದಿಲ್ಲ.`;
      } else if (lang === 'hi') {
        explanation = `खाता हटाने और जबरन वसूली की धमकी: खाता डिलीट करने या कानूनी कार्रवाई की धमकी देकर तुरंत कार्रवाई कराने का प्रयास किया गया है।`;
      } else {
        explanation = `Coercive threat detected: using threats of account deletion or penalties to force compliance or payment is an extortion tactic. Official services never destroy accounts over chat demands.`;
      }
    }
  } else {
    if (detailedRiskLevel === 'CRITICAL RISK') {
      explanation = L.explanations.critical(warningSigns.length);
    } else if (detailedRiskLevel === 'HIGH RISK') {
      explanation = L.explanations.high(warningSigns.length);
    } else if (detailedRiskLevel === 'MODERATE RISK') {
      explanation = L.explanations.moderate;
    } else if (detailedRiskLevel === 'UNCERTAIN – NEEDS VERIFICATION') {
      explanation =
        urlSummary.urlsFound.length > 0
          ? L.explanations.uncertainUrl
          : L.explanations.uncertainAmbiguous;
    } else if (detailedRiskLevel === 'NO RISK') {
      if (benign.isAcademicOrCollegeNotice) {
        explanation = L.explanations.noRiskBenign(L.contextNames.academic);
      } else if (benign.isRoutineBankNotice || benign.isProtectiveOtpNotice) {
        explanation = L.explanations.noRiskBenign(L.contextNames.bank);
      } else if (benign.isGenuineDeliveryOrOrder) {
        explanation = L.explanations.noRiskBenign(L.contextNames.delivery);
      } else if (benign.isCasualConversation) {
        explanation = L.explanations.noRiskBenign(L.contextNames.casual);
      } else {
        explanation = L.explanations.noRiskGeneral;
      }
    } else {
      if (benign.isAcademicOrCollegeNotice) {
        explanation = L.explanations.lowBenign(L.contextNames.academic);
      } else if (benign.isRoutineBankNotice || benign.isProtectiveOtpNotice) {
        explanation = L.explanations.lowBenign(L.contextNames.bank);
      } else if (benign.isGenuineDeliveryOrOrder) {
        explanation = L.explanations.lowBenign(L.contextNames.delivery);
      } else if (benign.isCasualConversation) {
        explanation = L.explanations.lowBenign(L.contextNames.casual);
      } else {
        explanation = L.explanations.lowGeneral;
      }
    }
  }

  // Append explicit URL verification transparency when links exist and aren't already explained
  if (urlSummary.urlsFound.length > 0 && urlSummary.hasUnverifiedExternalUrl) {
    if (!explanation.toLowerCase().includes('https') && !explanation.includes('ಪರಿಶೀಲಿಸಲು') && !explanation.includes('पुष्टि')) {
      explanation = `${explanation} ${verificationStatusNote}`;
    }
  }

  // Build message-specific recommendations (never generic boilerplate)
  const spec = buildMessageSpecificRecommendations({
    lang,
    content,
    signals: ruleResult.signals,
    urlSummary,
    benign,
    detailedRiskLevel,
    explanation,
    warningSigns,
    suspiciousKeywords,
  });

  // Combine deterministic message-specific actions with non-duplicate Gemini actions
  // If detected language is a global language outside our 7 built-in dictionaries, prefer Gemini's native-language output
  const hasBuiltInCopy = ['en', 'kn', 'hi', 'ur', 'ta', 'te', 'ml'].includes(lang);
  const allowGeminiActionMerge =
    !hasBuiltInCopy ||
    (detailedRiskLevel !== 'NO RISK' && detailedRiskLevel !== 'LOW RISK') ||
    benign.isProtectiveOtpNotice ||
    benign.isRoutineBankNotice;
  const mergedActions = allowGeminiActionMerge && geminiResult?.recommended_actions?.length
    ? hasBuiltInCopy
      ? Array.from(new Set([...spec.safetyActions, ...geminiResult.recommended_actions])).slice(0, 5)
      : geminiResult.recommended_actions.slice(0, 5)
    : spec.safetyActions;

  const localizedVerdictLabel =
    !hasBuiltInCopy && geminiResult?.localized_verdict_label
      ? geminiResult.localized_verdict_label
      : detailedRiskLevel === 'UNCERTAIN – NEEDS VERIFICATION'
      ? L.verdicts.uncertain
      : finalScore >= 81
      ? (lang === 'kn' ? 'ತೀವ್ರ ಅಪಾಯ' : lang === 'hi' ? 'गंभीर जोखिम' : 'Critical Risk')
      : finalScore > 60
      ? L.verdicts.highRisk
      : finalScore > 20
      ? L.verdicts.suspicious
      : L.verdicts.safeIndicators;

  const hasAnySuspiciousSignals =
    ruleResult.signals.length > 0 ||
    urlSummary.hasMaliciousUrl ||
    urlSummary.hasShortenedUrl ||
    urlSummary.hasUnverifiedExternalUrl ||
    finalScore > RISK_SCORE_CONFIG.lowMax;

  const safeIndicators =
    hasAnySuspiciousSignals
      ? []
      : geminiResult?.safe_indicators && geminiResult.safe_indicators.length > 0
      ? geminiResult.safe_indicators
      : urlSummary.hasOfficialDomainOnly && finalScore <= RISK_SCORE_CONFIG.lowMax
      ? Array.from(new Set([verificationStatusNote, explanation]))
      : benign.matchedContexts.length > 0 && finalScore <= RISK_SCORE_CONFIG.lowMax
      ? [explanation]
      : [];

  const scoreBreakdown = buildHybridScoreBreakdown({
    L,
    finalScore,
    preStep5Score,
    elevatedUnverifiedUrl,
    ruleResult,
    geminiResult,
    fusionMode,
    urlSummary,
    benign,
  });

  return {
    riskLevel,
    detailedRiskLevel,
    riskScore: finalScore,
    confidence,
    messageCategory,
    isVerifiedSafe: false, // Unverified external messages are never marked 100% verified safe
    warningSigns,
    safeIndicators,
    suspiciousKeywords,
    explanation,
    safetyActions: mergedActions,
    recommendationDetails: spec.recommendationDetails,
    contentType: normalizedContentType,
    disclaimer: L.disclaimer,
    engineNote: geminiResult ? L.engineGemini : L.engineLocal,
    detectedLanguage: finalLangInfo,
    localizedLabels: {
      ...L.labels,
      verdictLabel: localizedVerdictLabel,
    },
    scoreBreakdown,
    urlSummary: {
      urlsFound: urlSummary.urlsFound,
      hasMaliciousUrl: urlSummary.hasMaliciousUrl,
      hasShortenedUrl: urlSummary.hasShortenedUrl,
      hasUnverifiedRedirect: urlSummary.hasUnverifiedRedirect,
      resolvedDestinations: urlSummary.resolvedDestinations,
      liveCheckAvailable: urlSummary.liveCheckAvailable,
      liveThreatDetected: urlSummary.liveThreatDetected,
      verificationStatusNote,
    },
  };
}

function buildHybridScoreBreakdown(params: {
  L: LocalizedScamCopy;
  finalScore: number;
  preStep5Score: number;
  elevatedUnverifiedUrl: boolean;
  ruleResult: {
    signals: RuleSignal[];
    rawScore: number;
    floorScore: number;
    weightedContributions: WeightedSignalContribution[];
    isConfirmedCriticalScam: boolean;
    dampeningApplied: number;
  };
  geminiResult: GeminiStructuredAssessment | null;
  fusionMode:
    | 'critical_max'
    | 'strong_rule_floor'
    | 'clean_zero'
    | 'ai_novel_semantic'
    | 'hybrid_blend'
    | 'deterministic_only';
  urlSummary: UrlAnalysisSummary;
  benign: BenignContextResult;
}): ScoreBreakdown {
  const {
    L,
    finalScore,
    preStep5Score,
    elevatedUnverifiedUrl,
    ruleResult,
    geminiResult,
    fusionMode,
    urlSummary,
    benign,
  } = params;

  const detectedIndicators: ScoreIndicatorContribution[] = [];

  const mapSignalToCheckLabel = (sig: RuleSignal): string => {
    switch (sig.category) {
      case 'credential_theft':
        return L.scoreTransparency.checks.credential_theft;
      case 'upi_collect_trap':
        return L.scoreTransparency.checks.upi_collect_trap;
      case 'kyc_suspension':
      case 'fake_support_impersonation':
        return L.scoreTransparency.checks.kyc_impersonation;
      case 'malware_apk_remote':
        return L.scoreTransparency.checks.malware_apk_remote;
      case 'url_threat':
        return L.scoreTransparency.checks.url_phishing;
      case 'coercion_threat':
      case 'authority_threat':
        return L.scoreTransparency.checks.coercion_authority;
      case 'urgency_pressure':
      case 'vague_unverified':
        return L.scoreTransparency.checks.urgency_vague;
      default:
        return L.scoreTransparency.checks.lure_advance_fee;
    }
  };

  for (const item of ruleResult.weightedContributions) {
    const { signal, factor, contribution, isPrimary } = item;
    const weightNote = isPrimary
      ? `Primary signal weight ${signal.weight}`
      : `Corroborating signal (${signal.weight} × ${factor})`;
    const floorNote = signal.floorScore ? ` · Min floor ${signal.floorScore}` : '';
    detectedIndicators.push({
      id: signal.id,
      label: mapSignalToCheckLabel(signal),
      impact: contribution,
      impactType: 'increase',
      detail: `${signal.warningMessage} (${weightNote}${floorNote})`,
      matchedEvidence: signal.matchedTerms.join(', ') || undefined,
    });
  }

  if (
    geminiResult &&
    (fusionMode === 'ai_novel_semantic' ||
      (fusionMode === 'hybrid_blend' && ruleResult.signals.length === 0 && finalScore > 0))
  ) {
    const aiWeightPercent = fusionMode === 'ai_novel_semantic' ? 75 : 55;
    detectedIndicators.push({
      id: 'ai_semantic_detection',
      label: L.scoreTransparency.checks.urgency_vague,
      impact: preStep5Score,
      impactType: 'ai_blend',
      detail:
        geminiResult.suspicious_indicators[0] ||
        `AI semantic analysis scored ${geminiResult.risk_score}/100 (${aiWeightPercent}% fusion weight).`,
      matchedEvidence: geminiResult.suspicious_keywords.slice(0, 3).join(', ') || undefined,
    });
  }

  if (elevatedUnverifiedUrl) {
    detectedIndicators.push({
      id: 'unverified_url_floor',
      label: L.scoreTransparency.checks.url_phishing,
      impact: 26 - preStep5Score,
      impactType: 'floor',
      detail: L.urlNotes.unverified,
      matchedEvidence: urlSummary.urlsFound[0],
    });
  }

  const dampeners: ScoreIndicatorContribution[] = [];
  if (ruleResult.dampeningApplied > 0) {
    const contextLabel = benign.matchedContexts
      .map((ctx) =>
        ctx === 'academic'
          ? L.contextNames.academic
          : ctx === 'bank_notice' || ctx === 'protective_otp'
            ? L.contextNames.bank
            : ctx === 'delivery'
              ? L.contextNames.delivery
              : L.contextNames.casual
      )
      .join(', ');
    dampeners.push({
      id: 'benign_context_dampener',
      label: contextLabel || L.scoreTransparency.labels.dampenersLabel,
      impact: -ruleResult.dampeningApplied,
      impactType: 'dampener',
      detail: L.scoreTransparency.dampenerContext(
        contextLabel || benign.matchedContexts.join(', '),
        ruleResult.dampeningApplied
      ),
    });
  }

  const checkPredicates: Array<{
    id: keyof LocalizedScamCopy['scoreTransparency']['checks'];
    present: boolean;
  }> = [
    {
      id: 'credential_theft',
      present: ruleResult.signals.some((s) => s.category === 'credential_theft'),
    },
    {
      id: 'upi_collect_trap',
      present: ruleResult.signals.some((s) => s.category === 'upi_collect_trap'),
    },
    {
      id: 'kyc_impersonation',
      present: ruleResult.signals.some(
        (s) => s.category === 'kyc_suspension' || s.category === 'fake_support_impersonation'
      ),
    },
    {
      id: 'malware_apk_remote',
      present: ruleResult.signals.some((s) => s.category === 'malware_apk_remote'),
    },
    {
      id: 'url_phishing',
      present:
        ruleResult.signals.some((s) => s.category === 'url_threat') ||
        urlSummary.hasMaliciousUrl ||
        urlSummary.hasShortenedUrl ||
        urlSummary.hasUnverifiedExternalUrl,
    },
    {
      id: 'coercion_authority',
      present: ruleResult.signals.some(
        (s) => s.category === 'coercion_threat' || s.category === 'authority_threat'
      ),
    },
    {
      id: 'lure_advance_fee',
      present: ruleResult.signals.some((s) =>
        [
          'advance_fee_lure',
          'money_multiplication_lure',
          'job_scam',
          'instagram_scam',
          'whatsapp_scam',
          'facebook_scam',
          'telegram_scam',
          'youtube_scam',
          'snapchat_scam',
          'gaming_scam',
        ].includes(s.category)
      ),
    },
    {
      id: 'urgency_vague',
      present:
        ruleResult.signals.some(
          (s) => s.category === 'urgency_pressure' || s.category === 'vague_unverified'
        ) ||
        (fusionMode === 'ai_novel_semantic' && finalScore > 0),
    },
  ];

  const absentIndicators: AbsentIndicatorCheck[] = checkPredicates
    .filter((c) => !c.present)
    .map((c) => ({
      id: c.id,
      label: L.scoreTransparency.checks[c.id],
    }));

  const count = detectedIndicators.length;
  let summary = L.scoreTransparency.summaryZero;
  if (finalScore === 0) {
    summary = L.scoreTransparency.summaryZero;
  } else if (finalScore === 100) {
    summary = L.scoreTransparency.summaryCriticalMax(Math.max(1, count));
  } else if (ruleResult.isConfirmedCriticalScam) {
    summary = L.scoreTransparency.summaryMultiBelowMax(finalScore, Math.max(1, count));
  } else if (finalScore <= 26 && ruleResult.floorScore === 0) {
    summary = L.scoreTransparency.summaryMild(finalScore, Math.max(1, count));
  } else {
    summary = L.scoreTransparency.summarySingleVector(finalScore, Math.max(1, count));
  }

  let ruleWeightPercent = 100;
  let aiWeightPercent = 0;
  let calculationNote = `Rules Engine: ${ruleResult.rawScore}/100`;
  if (geminiResult) {
    if (fusionMode === 'clean_zero') {
      ruleWeightPercent = 100;
      aiWeightPercent = 0;
      calculationNote = `Rules: 0/100 · AI: ${geminiResult.risk_score}/100 · Final: 0/100`;
    } else if (fusionMode === 'ai_novel_semantic') {
      ruleWeightPercent = 25;
      aiWeightPercent = 75;
      calculationNote = `Rules: ${ruleResult.rawScore}/100 (25%) + AI: ${geminiResult.risk_score}/100 (75%) = ${preStep5Score}/100`;
    } else {
      ruleWeightPercent = 45;
      aiWeightPercent = 55;
      const floorText =
        ruleResult.floorScore >= 65 ? ` · Min Floor ${ruleResult.floorScore}` : '';
      calculationNote = `Rules: ${ruleResult.rawScore}/100 (45%) + AI: ${geminiResult.risk_score}/100 (55%)${floorText}${
        elevatedUnverifiedUrl ? ' · Unverified URL Min 26' : ''
      } = ${finalScore}/100`;
    }
  } else {
    calculationNote = `Rules Engine: ${ruleResult.rawScore}/100${
      ruleResult.dampeningApplied > 0 ? ` (-${ruleResult.dampeningApplied} benign context)` : ''
    }${elevatedUnverifiedUrl ? ' · Unverified URL Min 26' : ''} = ${finalScore}/100`;
  }

  return {
    finalScore,
    maxPossibleScore: 100,
    ruleScore: ruleResult.rawScore,
    aiScore: geminiResult ? geminiResult.risk_score : null,
    ruleWeightPercent,
    aiWeightPercent,
    isMultiVectorCritical: ruleResult.isConfirmedCriticalScam,
    reachedMaxScore: finalScore === 100,
    summary,
    calculationNote,
    detectedIndicators,
    dampeners,
    absentIndicators,
    labels: L.scoreTransparency.labels,
  };
}

function buildMessageSpecificRecommendations(params: {
  lang: string;
  content: string;
  signals: RuleSignal[];
  urlSummary: UrlAnalysisSummary;
  benign: BenignContextResult;
  detailedRiskLevel: DetailedRiskLevel;
  explanation: string;
  warningSigns: string[];
  suspiciousKeywords: string[];
}): {
  safetyActions: string[];
  recommendationDetails: ScamRecommendationDetails;
} {
  const {
    lang,
    content,
    signals,
    urlSummary,
    benign,
    detailedRiskLevel,
    explanation,
    warningSigns,
    suspiciousKeywords,
  } = params;
  const lower = content.toLowerCase();
  const normLang = ['en', 'kn', 'hi'].includes(lang) ? (lang as 'en' | 'kn' | 'hi') : null;
  const localizedFallbackCopy = getLocalizedScamCopy(lang);

  const COPY = {
    en: {
      otpNeverShare:
        'Never share this OTP, PIN, CVV, or password with anyone—including callers claiming to be bank fraud officers or verification agents.',
      upiCollectVerify:
        'Decline the UPI collect or QR payment request immediately; you NEVER need to enter your UPI PIN or scan a QR code to receive money.',
      upiVerifyPayee:
        'Always verify who initiated a UPI collect request in your payment app before approving, as approving deducts funds from your account.',
      jobVerifyEmployer:
        'Verify the employer and job opening directly on the company’s official website or careers portal before paying any registration, security, or training fee.',
      jobTelegramWarn:
        'Avoid Telegram/WhatsApp task groups offering quick daily income for liking videos or reviews—legitimate employers do not charge onboarding deposits.',
      lotteryAdvanceFee:
        'Do not pay customs clearance, GST, or processing fees to claim an unexpected prize or lottery you never officially entered.',
      loginOpenOfficial: (brand?: string) =>
        brand
          ? `Do not click the link in this message; open a fresh browser tab or the official ${brand} mobile app directly to check your account.`
          : 'Do not click the suspicious login or verification link; type the official website address manually or use the official mobile app.',
      shortenerCaution:
        'Avoid opening shortened URLs (such as bit.ly or tinyurl) from unverified senders because they hide the true destination website.',
      apkDoNotInstall:
        'Do NOT download or install any .apk file sent via SMS, WhatsApp, or email, and never install remote-access tools like AnyDesk or TeamViewer for strangers.',
      kycVerifyBank:
        'Check your KYC or account status only inside your bank’s official app or by visiting your nearest branch—banks do not suspend accounts via third-party links.',
      fakeSupportUseOfficial:
        'Do not call the personal 10-digit mobile number listed; contact customer support only via the number printed on your physical card or official app.',
      authorityNoPanic:
        'Do not panic or transfer money under "digital arrest" or legal threat calls—government agencies and police never demand instant verification payments online.',
      report1930:
        'Block the sender and report fraud attempts immediately to India’s Cybercrime Helpline 1930 or cybercrime.gov.in.',
      uncertainVerify:
        'Pause before interacting with this message and confirm the request directly through the organization’s official website or verified helpline.',
      academicAction:
        'Verify exam schedules, assignments, or campus updates directly on your college notice board or official student portal.',
      academicPrecaution:
        'Confirm any linked portal URL belongs to your institution’s official domain before signing in with student credentials.',
      deliveryAction:
        'Track your parcel or delivery status directly inside the official shopping or courier app rather than relying on message links.',
      deliveryPrecaution:
        'Legitimate couriers do not demand small "re-delivery" or customs card payments over unofficial SMS links.',
      protectiveOtpAction:
        'Keep this verification code private—if you did not initiate this login or transaction, change your account password immediately.',
      routineBankAction:
        'Review this transaction in your official banking app; only contact your bank’s official helpline if you do not recognize the activity.',
      casualAction:
        'If this message asks for money, urgent favors, or login details, confirm with your contact via a quick voice call before acting.',
      instagramAction:
        'Verify giveaways or brand sponsorships only through the brand’s official website and verified account; ignore DMs asking for shipping fees or login links.',
      whatsappAction:
        'Never trust unknown WhatsApp numbers claiming to be bank/app support, exit unsolicited investment groups, and enable WhatsApp Two-Step Verification.',
      facebookAction:
        'For Facebook Marketplace deals, never scan QR codes or pay advance deposits before inspecting items in person, and report fake giveaway pages.',
      telegramAction:
        'Leave Telegram groups promising guaranteed crypto/stock returns or paid likes; legitimate firms do not collect deposits in private chat groups.',
      youtubeAction:
        'Ignore YouTube comments telling you to message a creator on Telegram for prizes or download sponsorship ZIP/EXE files.',
      snapchatAction:
        'Do not click links promising free Snap+ or pay extortion demands; block the sender, take screenshots, and report the account inside Snapchat.',
      gamingAction:
        'Never enter your gaming or Steam/BGMI/Roblox credentials on third-party "free diamonds/UC/skins" pages—enable 2FA on your gaming account.',
      shoppingAction:
        'Avoid deep-discount stores demanding prepaid UPI with no COD; check official domain spelling and merchant reviews before paying.',
      aiDeepfakeAction:
        'If a video or voice call looks urgent or unusual, hang up and call your family member or colleague back on a saved phone number using a pre-agreed family safe word.',
      coercionThreatAction:
        'Never transfer money or comply with account deletion threats over chat or SMS; legitimate companies do not coerce users into paying to keep accounts active.',
      coercionThreatPrecaution:
        'Disregard threats of account deletion or penalties; verify your account status only through the official app or website directly.',
      moneyMultiplicationAction:
        'Never send money expecting guaranteed multiplied returns (money-doubling scam). All "give X get Y" schemes are fraudulent traps.',
      moneyMultiplicationPrecaution:
        'No legitimate business or bank offers instant cash multiplication or free multiplied returns for sending upfront money.',
      noSuspiciousFound: 'No clear suspicious phrases or malicious URLs detected in the submitted text.',
    },
    kn: {
      otpNeverShare:
        'ಈ OTP, PIN, CVV ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ಅನ್ನು ಯಾರೊಂದಿಗೂ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ—ಬ್ಯಾಂಕ್ ಅಧಿಕಾರಿಗಳೆಂದು ಹೇಳುವ ಕರೆದಾರರಿಗೂ ನೀಡಬೇಡಿ.',
      upiCollectVerify:
        'ಅನುಮಾನಾಸ್ಪದ UPI ಕಲೆಕ್ಟ್ ಅಥವಾ QR ವಿನಂತಿಯನ್ನು ತಕ್ಷಣ ತಿರಸ್ಕರಿಸಿ; ಹಣ ಪಡೆಯಲು ಎಂದಿಗೂ UPI PIN ನಮೂದಿಸಬೇಕಾಗಿಲ್ಲ ಅಥವಾ QR ಸ್ಕ್ಯಾನ್ ಮಾಡಬೇಕಾಗಿಲ್ಲ.',
      upiVerifyPayee:
        'UPI ವಿನಂತಿಯನ್ನು ಅನುಮೋದಿಸುವ ಮೊದಲು ವಿನಂತಿಸಿದವರ ಹೆಸರು ಮತ್ತು ಕಾರಣವನ್ನು ಪರಿಶೀಲಿಸಿ—ಅನುಮೋದಿಸಿದರೆ ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಹಣ ಕಡಿತವಾಗುತ್ತದೆ.',
      jobVerifyEmployer:
        'ಯಾವುದೇ ನೋಂದಣಿ, ತರಬೇತಿ ಅಥವಾ ಭದ್ರತಾ ಶುಲ್ಕ ಪಾವತಿಸುವ ಮೊದಲು ಕಂಪನಿಯ ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್ ಅಥವಾ ಕರಿಯರ್ಸ್ ಪುಟದಲ್ಲಿ ಉದ್ಯೋಗದ ಸತ್ಯಾಸತ್ಯತೆಯನ್ನು ಪರಿಶೀಲಿಸಿ.',
      jobTelegramWarn:
        'ವಿಡಿಯೋ ಲೈಕ್ ಅಥವಾ ರಿವ್ಯೂಗಳಿಗೆ ದಿನನಿತ್ಯ ಹಣ ನೀಡುವುದಾಗಿ ಹೇಳುವ Telegram/WhatsApp ಗುಂಪುಗಳಿಂದ ದೂರವಿರಿ; ನಿಜವಾದ ಕಂಪನಿಗಳು ಮುಂಗಡ ಹಣ ಕೇಳುವುದಿಲ್ಲ.',
      lotteryAdvanceFee:
        'ನೀವು ಭಾಗವಹಿಸದ ಲಾಟರಿ ಅಥವಾ ಬಹುಮಾನ ಪಡೆಯಲು ಕಸ್ಟಮ್ಸ್, GST ಅಥವಾ ಪ್ರೊಸೆಸಿಂಗ್ ಶುಲ್ಕವನ್ನು ಎಂದಿಗೂ ಪಾವತಿಸಬೇಡಿ.',
      loginOpenOfficial: (brand?: string) =>
        brand
          ? `ಈ ಸಂದೇಶದಲ್ಲಿನ ಲಿಂಕ್ ಕ್ಲಿಕ್ ಮಾಡಬೇಡಿ; ನಿಮ್ಮ ಖಾತೆಯನ್ನು ಪರಿಶೀಲಿಸಲು ಹೊಸ ಬ್ರೌಸರ್ ಟ್ಯಾಬ್‌ನಲ್ಲಿ ಅಥವಾ ಅಧಿಕೃತ ${brand} ಆ್ಯಪ್ ಅನ್ನು ನೇರವಾಗಿ ತೆರೆಯಿರಿ.`
          : 'ಸಂಶಯಾಸ್ಪದ ಲಾಗಿನ್ ಅಥವಾ ಪರಿಶೀಲನೆ ಲಿಂಕ್ ಕ್ಲಿಕ್ ಮಾಡಬೇಡಿ; ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್ ವಿಳಾಸವನ್ನು ನೀವೇ ಟೈಪ್ ಮಾಡಿ ಅಥವಾ ಅಧಿಕೃತ ಆ್ಯಪ್ ತೆರೆಯಿರಿ.',
      shortenerCaution:
        'ಅಪರಿಚಿತರು ಕಳುಹಿಸಿದ ಸಂಕ್ಷಿಪ್ತ URL ಗಳನ್ನು (bit.ly, tinyurl ಮುಂತಾದವು) ತೆರೆಯಬೇಡಿ; ಅವು ನಿಜವಾದ ವೆಬ್‌ಸೈಟ್ ವಿಳಾಸವನ್ನು ಮರೆಮಾಡುತ್ತವೆ.',
      apkDoNotInstall:
        'SMS, WhatsApp ಅಥವಾ ಲಿಂಕ್ ಮೂಲಕ ಬಂದ ಯಾವುದೇ .apk ಫೈಲ್ ಡೌನ್‌ಲೋಡ್/ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಬೇಡಿ ಮತ್ತು AnyDesk/TeamViewer ನಂತಹ ರಿಮೋಟ್ ಆ್ಯಪ್ ಅನುಮತಿ ನೀಡಬೇಡಿ.',
      kycVerifyBank:
        'ನಿಮ್ಮ KYC ಅಥವಾ ಖಾತೆ ಸ್ಥಿತಿಯನ್ನು ಬ್ಯಾಂಕಿನ ಅಧಿಕೃತ ಆ್ಯಪ್ ಅಥವಾ ಶಾಖೆಯಲ್ಲಿ ಮಾತ್ರ ಪರಿಶೀಲಿಸಿ; ಬ್ಯಾಂಕ್‌ಗಳು ಮೂರನೇ ವ್ಯಕ್ತಿಯ ಲಿಂಕ್ ಮೂಲಕ ಖಾತೆ ಬ್ಲಾಕ್ ಮಾಡುವುದಿಲ್ಲ.',
      fakeSupportUseOfficial:
        'ಸಂದೇಶದಲ್ಲಿರುವ ವೈಯಕ್ತಿಕ 10-ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಗೆ ಕರೆ ಮಾಡಬೇಡಿ; ನಿಮ್ಮ ಕಾರ್ಡ್ ಹಿಂಭಾಗದಲ್ಲಿರುವ ಅಥವಾ ಅಧಿಕೃತ ಆ್ಯಪ್‌ನಲ್ಲಿರುವ ಗ್ರಾಹಕ ಸೇವಾ ಸಂಖ್ಯೆಯನ್ನು ಮಾತ್ರ ಬಳಸಿ.',
      authorityNoPanic:
        '"ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್" ಅಥವಾ ಕಾನೂನು ಕ್ರಮದ ಬೆದರಿಕೆ ಕರೆಗಳಿಗೆ ಭಯಪಡಬೇಡಿ; ಪೊಲೀಸರು ಅಥವಾ ಸರ್ಕಾರಿ ಸಂಸ್ಥೆಗಳು ಆನ್‌ಲೈನ್ ಮೂಲಕ ಹಣ ವರ್ಗಾವಣೆ ಕೇಳುವುದಿಲ್ಲ.',
      report1930:
        'ಕಳುಹಿಸಿದವರನ್ನು ಬ್ಲಾಕ್ ಮಾಡಿ ಮತ್ತು ತಕ್ಷಣ ಸೈಬರ್ ಅಪರಾಧ ಸಹಾಯವಾಣಿ 1930 ಅಥವಾ cybercrime.gov.in ಗೆ ವರದಿ ಮಾಡಿ.',
      uncertainVerify:
        'ಈ ಸಂದೇಶದ ಮೇಲೆ ಕ್ರಮ ಕೈಗೊಳ್ಳುವ ಮೊದಲು ಸಂಬಂಧಿತ ಸಂಸ್ಥೆಯ ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್ ಅಥವಾ ಪರಿಶೀಲಿಸಿದ ಸಹಾಯವಾಣಿ ಮೂಲಕ ದೃಢೀಕರಿಸಿ.',
      academicAction:
        'ಪರೀಕ್ಷಾ ವೇಳಾಪಟ್ಟಿ, ಅಸೈನ್‌ಮೆಂಟ್ ಅಥವಾ ಕಾಲೇಜು ಸೂಚನೆಗಳನ್ನು ನಿಮ್ಮ ಕಾಲೇಜಿನ ನೋಟಿಸ್ ಬೋರ್ಡ್ ಅಥವಾ ಅಧಿಕೃತ ವಿದ್ಯಾರ್ಥಿ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ದೃಢೀಕರಿಸಿ.',
      academicPrecaution:
        'ವಿದ್ಯಾರ್ಥಿ ಲಾಗಿನ್ ವಿವರಗಳನ್ನು ನಮೂದಿಸುವ ಮೊದಲು ಲಿಂಕ್ ನಿಮ್ಮ ಕಾಲೇಜಿನ ಅಧಿಕೃತ ಡೊಮೇನ್‌ಗೆ ಸೇರಿದೆಯೇ ಎಂದು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.',
      deliveryAction:
        'ನಿಮ್ಮ ಪಾರ್ಸೆಲ್ ಅಥವಾ ಆರ್ಡರ್ ಸ್ಥಿತಿಯನ್ನು ಸಂದೇಶದ ಲಿಂಕ್ ಬದಲು ಅಧಿಕೃತ ಶಾಪಿಂಗ್ ಅಥವಾ ಕೊರಿಯರ್ ಆ್ಯಪ್‌ನಲ್ಲಿ ನೇರವಾಗಿ ಟ್ರ್ಯಾಕ್ ಮಾಡಿ.',
      deliveryPrecaution:
        'ನಿಜವಾದ ಕೊರಿಯರ್ ಕಂಪನಿಗಳು ಅನಧಿಕೃತ SMS ಲಿಂಕ್ ಮೂಲಕ ಮರು-ವಿತರಣೆ ಅಥವಾ ಕಸ್ಟಮ್ಸ್ ಶುಲ್ಕ ಕೇಳುವುದಿಲ್ಲ.',
      protectiveOtpAction:
        'ಈ ಪರಿಶೀಲನಾ ಕೋಡ್ ಅನ್ನು ಗೌಪ್ಯವಾಗಿಡಿ; ಈ ಲಾಗಿನ್ ಅಥವಾ ವಹಿವಾಟನ್ನು ನೀವು ಪ್ರಾರಂಭಿಸದಿದ್ದರೆ ತಕ್ಷಣ ನಿಮ್ಮ ಖಾತೆಯ ಪಾಸ್‌ವರ್ಡ್ ಬದಲಾಯಿಸಿ.',
      routineBankAction:
        'ಈ ವಹಿವಾಟನ್ನು ನಿಮ್ಮ ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಆ್ಯಪ್‌ನಲ್ಲಿ ಪರಿಶೀಲಿಸಿ; ನೀವು ಮಾಡದ ವಹಿವಾಟಾಗಿದ್ದರೆ ಮಾತ್ರ ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಸಹಾಯವಾಣಿಗೆ ಕರೆ ಮಾಡಿ.',
      casualAction:
        'ಈ ಸಂದೇಶದಲ್ಲಿ ಹಣ, ತುರ್ತು ಸಹಾಯ ಅಥವಾ ಲಾಗಿನ್ ವಿವರಗಳನ್ನು ಕೇಳಿದ್ದರೆ ಕ್ರಮ ಕೈಗೊಳ್ಳುವ ಮೊದಲು ಧ್ವನಿ ಕರೆಯ ಮೂಲಕ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.',
      instagramAction:
        'ಬ್ರ್ಯಾಂಡ್ ಪ್ರಾಯೋಜಕತ್ವ ಅಥವಾ ಗಿವ್‌ಅವೇಗಳನ್ನು ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್ ಮೂಲಕ ಮಾತ್ರ ದೃಢೀಕರಿಸಿ; ಶುಲ್ಕ ಅಥವಾ ಲಾಗಿನ್ ಕೇಳುವ DM ಗಳನ್ನು ನಿರ್ಲಕ್ಷಿಸಿ.',
      whatsappAction:
        'ಬ್ಯಾಂಕ್/ಆ್ಯಪ್ ಸಪೋರ್ಟ್ ಎಂದು ಹೇಳುವ ಅಪರಿಚಿತ WhatsApp ಸಂಖ್ಯೆಗಳನ್ನು ನಂಬಬೇಡಿ, ಅಪರಿಚಿತ ಹೂಡಿಕೆ ಗುಂಪುಗಳಿಂದ ಹೊರಬನ್ನಿ ಮತ್ತು 2-Step Verification ಸಕ್ರಿಯಗೊಳಿಸಿ.',
      facebookAction:
        'Facebook Marketplace ನಲ್ಲಿ ಹಣ ಪಡೆಯಲು QR ಸ್ಕ್ಯಾನ್ ಮಾಡಬೇಡಿ ಅಥವಾ ಮುಂಗಡ ಹಣ ಕಳುಹಿಸಬೇಡಿ; ಅನುಮಾನಾಸ್ಪದ ಜಾಹೀರಾತುಗಳನ್ನು ವರದಿ ಮಾಡಿ.',
      telegramAction:
        'ಖಚಿತ ಲಾಭ ಅಥವಾ ಲೈಕ್ ಟಾಸ್ಕ್ ನೀಡುವುದಾಗಿ ಹೇಳುವ Telegram ಗುಂಪುಗಳಿಂದ ಹೊರಬನ್ನಿ; ಖಾಸಗಿ ಚಾಟ್‌ನಲ್ಲಿ ಹೂಡಿಕೆ ಹಣ ಕಳುಹಿಸಬೇಡಿ.',
      youtubeAction:
        'ಬಹುಮಾನಕ್ಕಾಗಿ Telegram ಗೆ ಮೆಸೇಜ್ ಮಾಡಲು ಹೇಳುವ YouTube ಕಾಮೆಂಟ್‌ಗಳು ಅಥವಾ ZIP/EXE ಪ್ರಾಯೋಜಕತ್ವದ ಲಿಂಕ್‌ಗಳನ್ನು ನಿರ್ಲಕ್ಷಿಸಿ.',
      snapchatAction:
        'ಉಚಿತ Snap+ ಲಿಂಕ್‌ಗಳನ್ನು ಕ್ಲಿಕ್ ಮಾಡಬೇಡಿ ಮತ್ತು ಬೆದರಿಕೆಗಳಿಗೆ ಹಣ ಕಳುಹಿಸಬೇಡಿ; ಖಾತೆಯನ್ನು ಬ್ಲಾಕ್ ಮಾಡಿ ಮತ್ತು ವರದಿ ಮಾಡಿ.',
      gamingAction:
        'ಉಚಿತ ಡೈಮಂಡ್ಸ್/UC/ಸ್ಕಿನ್ಸ್ ನೀಡುವ ಮೂರನೇ ವ್ಯಕ್ತಿಯ ಸೈಟ್‌ಗಳಲ್ಲಿ ಗೇಮಿಂಗ್ ಲಾಗಿನ್ ವಿವರ ನಮೂದಿಸಬೇಡಿ ಮತ್ತು ಖಾತೆಗೆ 2FA ಆನ್ ಮಾಡಿ.',
      shoppingAction:
        'COD ಇಲ್ಲದೆ ಮುಂಗಡ UPI ಪಾವತಿ ಕೇಳುವ ಅತಿ ಕಡಿಮೆ ಬೆಲೆಯ ಜಾಲತಾಣಗಳಿಂದ ದೂರವಿರಿ; ಪಾವತಿಸುವ ಮೊದಲು ಅಧಿಕೃತ ಡೊಮೇನ್ ಪರಿಶೀಲಿಸಿ.',
      aiDeepfakeAction:
        'ತುರ್ತು ಹಣ ಕೇಳುವ ವಿಡಿಯೋ ಅಥವಾ ಧ್ವನಿ ಕರೆಯು ಅಸಹಜವೆನಿಸಿದರೆ, ಕರೆ ಕಡಿತಗೊಳಿಸಿ ನೀವು ಉಳಿಸಿದ ಸಂಖ್ಯೆಗೆ ನೇರವಾಗಿ ಕರೆ ಮಾಡಿ ದೃಢೀಕರಿಸಿ.',
      coercionThreatAction:
        'ಖಾತೆ ರದ್ದು ಅಥವಾ ದಂಡದ ಬೆದರಿಕೆಗಳಿಗೆ ಹೆದರಿ ಹಣ ಕಳುಹಿಸಬೇಡಿ; ಅಧಿಕೃತ ಸಂಸ್ಥೆಗಳು ಎಂದಿಗೂ ಚಾಟ್ ಮೂಲಕ ಖಾತೆ ಡಿಲೀಟ್ ಮಾಡುವ ಬೆದರಿಕೆ ಹಾಕುವುದಿಲ್ಲ.',
      coercionThreatPrecaution:
        'ಅಧಿಕೃತ ಆ್ಯಪ್ ಅಥವಾ ವೆಬ್‌ಸೈಟ್‌ನಲ್ಲಿ ನೇರವಾಗಿ ಖಾತೆಯ ಸ್ಥಿತಿಯನ್ನು ಪರಿಶೀಲಿಸಿ; ಖಾತೆ ಉಳಿಸಲು ಎಂದಿಗೂ ಅಪರಿಚಿತರಿಗೆ ಹಣ ಕಳುಹಿಸಬೇಡಿ.',
      moneyMultiplicationAction:
        'ಹಣ ದುಪ್ಪಟ್ಟು/ಬಹುಪಟ್ಟು ಮಾಡಿಕೊಡುವುದಾಗಿ ಹೇಳುವ ಯೋಜನೆಗಳಿಗೆ ಎಂದಿಗೂ ಹಣ ಕಳುಹಿಸಬೇಡಿ; "ಹಣ ಕೊಡಿ ಹೆಚ್ಚು ಹಣ ಪಡೆಯಿರಿ" ಎಂಬುದು ಸ್ಪಷ್ಟ ವಂಚನೆಯ ಬಲೆಯಾಗಿದೆ.',
      moneyMultiplicationPrecaution:
        'ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಅಥವಾ ಸಂಸ್ಥೆಗಳು ತ್ವರಿತ ಹಣ ಮಲ್ಟಿಪ್ಲಿಕೇಶನ್ ಅಥವಾ ಉಚಿತ ಬೃಹತ್ ನಗದು ವರ್ಗಾವಣೆ ಮಾಡುವುದಿಲ್ಲ.',
      noSuspiciousFound: 'ನಮೂದಿಸಿದ ಪಠ್ಯದಲ್ಲಿ ಯಾವುದೇ ಸ್ಪಷ್ಟ ಅನುಮಾನಾಸ್ಪದ ಪದಗಳು ಅಥವಾ ಅಪಾಯಕಾರಿ URL ಕಂಡುಬಂದಿಲ್ಲ.',
    },
    hi: {
      otpNeverShare:
        'यह OTP, PIN, CVV या पासवर्ड किसी के साथ साझा न करें—बैंक अधिकारी या सुरक्षा एजेंट बनकर कॉल करने वालों को भी कभी न बताएं।',
      upiCollectVerify:
        'संदिग्ध UPI कलेक्ट या QR अनुरोध को तुरंत अस्वीकार करें; पैसे प्राप्त करने के लिए कभी भी UPI PIN दर्ज नहीं करना होता और न ही QR स्कैन करना होता है।',
      upiVerifyPayee:
        'किसी भी UPI कलेक्ट अनुरोध को स्वीकार करने से पहले भेजने वाले का नाम और उद्देश्य जांचें—स्वीकार करने पर आपके खाते से पैसे कटते हैं।',
      jobVerifyEmployer:
        'कोई भी पंजीकरण, प्रशिक्षण या सुरक्षा शुल्क देने से पहले कंपनी की आधिकारिक वेबसाइट या करियर पोर्टल पर नौकरी की सत्यता अवश्य जांचें।',
      jobTelegramWarn:
        'वीडियो लाइक करने या रिव्यू के बदले रोज़ाना कमाई का झांसा देने वाले Telegram/WhatsApp टास्क ग्रुप से बचें—असली कंपनियां जॉइनिंग फीस नहीं लेतीं।',
      lotteryAdvanceFee:
        'जिस लॉटरी या इनाम में आपने कभी भाग नहीं लिया, उसे पाने के लिए कस्टम, GST या प्रोसेसिंग शुल्क कभी न भरें।',
      loginOpenOfficial: (brand?: string) =>
        brand
          ? `इस संदेश के लिंक पर क्लिक न करें; अपना खाता जांचने के लिए नया ब्राउज़र टैब खोलें या सीधे आधिकारिक ${brand} ऐप का उपयोग करें।`
          : 'संदिग्ध लॉगिन या सत्यापन लिंक पर क्लिक न करें; स्वयं आधिकारिक वेबसाइट का पता टाइप करें या आधिकारिक मोबाइल ऐप खोलें।',
      shortenerCaution:
        'अज्ञात प्रेषकों द्वारा भेजे गए संक्षिप्त URL (जैसे bit.ly या tinyurl) न खोलें क्योंकि वे असली वेबसाइट का पता छुपाते हैं।',
      apkDoNotInstall:
        'SMS, WhatsApp या लिंक से भेजी गई कोई भी .apk फ़ाइल डाउनलोड/इंस्टॉल न करें और अजनबियों के कहने पर AnyDesk या TeamViewer जैसे रिमोट ऐप न डालें।',
      kycVerifyBank:
        'अपनी KYC या खाते की स्थिति केवल बैंक के आधिकारिक ऐप या शाखा में जाकर जांचें—बैंक थर्ड-पार्टी लिंक से खाता बंद नहीं करते।',
      fakeSupportUseOfficial:
        'संदेश में दिए गए व्यक्तिगत 10-अंकीय मोबाइल नंबर पर कॉल न करें; केवल अपने कार्ड के पीछे या आधिकारिक ऐप में दिए गए कस्टमर केयर नंबर का उपयोग करें।',
      authorityNoPanic:
        '"डिजिटल अरेस्ट" या कानूनी कार्रवाई की धमकी वाले कॉल से घबराकर पैसे न भेजें—पुलिस या सरकारी एजेंसियां ऑनलाइन तुरंत भुगतान नहीं मांगतीं।',
      report1930:
        'भेजने वाले को ब्लॉक करें और तुरंत राष्ट्रीय साइबर अपराध हेल्पलाइन 1930 या cybercrime.gov.in पर रिपोर्ट करें।',
      uncertainVerify:
        'इस संदेश पर कोई कदम उठाने से पहले संबंधित संस्था की आधिकारिक वेबसाइट या सत्यापित हेल्पलाइन से पुष्टि करें।',
      academicAction:
        'परीक्षा कार्यक्रम, असाइनमेंट या कैंपस सूचना की पुष्टि केवल अपने कॉलेज नोटिस बोर्ड या आधिकारिक छात्र पोर्टल पर करें।',
      academicPrecaution:
        'छात्र लॉगिन विवरण डालने से पहले जांच लें कि लिंक आपके संस्थान के आधिकारिक डोमेन का ही है।',
      deliveryAction:
        'संदेश के लिंक पर निर्भर रहने के बजाय आधिकारिक शॉपिंग या कूरियर ऐप के भीतर अपने ऑर्डर की स्थिति ट्रैक करें।',
      deliveryPrecaution:
        'असली कूरियर कंपनियां अनौपचारिक SMS लिंक से री-डिलीवरी या कस्टम शुल्क नहीं मांगतीं।',
      protectiveOtpAction:
        'इस सत्यापन कोड को गुप्त रखें; यदि आपने यह लॉगिन या लेनदेन शुरू नहीं किया है, तो तुरंत अपना पासवर्ड बदलें।',
      routineBankAction:
        'अपने आधिकारिक बैंकिंग ऐप में इस लेनदेन की जांच करें; यदि यह गतिविधि आपने नहीं की है, तो तुरंत बैंक की आधिकारिक हेल्पलाइन पर संपर्क करें।',
      casualAction:
        'यदि इस संदेश में पैसे, तत्काल मदद या लॉगिन विवरण मांगे गए हैं, तो आगे बढ़ने से पहले फोन कॉल करके पुष्टि करें।',
      instagramAction:
        'ब्रांड स्पॉन्सरशिप या गिवअवे की पुष्टि केवल आधिकारिक वेबसाइट से करें; शुल्क या लॉगिन लिंक मांगने वाले DM को अनदेखा करें।',
      whatsappAction:
        'बैंक/ऐप सपोर्ट होने का दावा करने वाले अनजान WhatsApp नंबरों पर भरोसा न करें, संदिग्ध निवेश समूहों से बाहर निकलें और Two-Step Verification चालू करें।',
      facebookAction:
        'Facebook Marketplace में पैसे पाने के लिए कभी QR स्कैन न करें या अग्रिम भुगतान न भेजें; संदिग्ध गिवअवे विज्ञापनों की रिपोर्ट करें।',
      telegramAction:
        'गारंटीड रिटर्न या वीडियो-लाइक टास्क का झांसा देने वाले Telegram ग्रुप तुरंत छोड़ें; निजी चैट में निवेश राशि न भेजें।',
      youtubeAction:
        'इनाम के लिए Telegram पर मैसेज करने वाले YouTube कमेंट या स्पॉन्सरशिप ZIP/EXE लिंक पर कभी क्लिक न करें।',
      snapchatAction:
        'मुफ्त Snap+ के लिंक पर क्लिक न करें और ब्लैकमेल की मांग पर पैसे न भेजें; अकाउंट को ब्लॉक और रिपोर्ट करें।',
      gamingAction:
        'मुफ्त डायमंड्स/UC/रॉबक्स/स्किन्स का दावा करने वाली थर्ड-पार्टी साइट पर गेमिंग पासवर्ड न डालें और अकाउंट पर 2FA चालू रखें।',
      shoppingAction:
        'COD के बिना अग्रिम UPI भुगतान मांगने वाली अत्यधिक छूट वाली वेबसाइटों से बचें; भुगतान से पहले आधिकारिक डोमेन जांचें।',
      aiDeepfakeAction:
        'यदि कोई वीडियो या वॉइस कॉल संदिग्ध या अत्यधिक जरूरी लगे, तो कॉल काटकर अपने परिचित के सेव किए हुए नंबर पर सीधे कॉल करके पुष्टि करें।',
      coercionThreatAction:
        'खाता हटाने या जुर्माने की धमकी से घबराकर पैसे न भेजें; वैध कंपनियां या सेवाएं चैट पर कभी खाता डिलीट करने की धमकी नहीं देतीं।',
      coercionThreatPrecaution:
        'अपने खाते की स्थिति सीधे आधिकारिक ऐप या वेबसाइट में जांचें—खाता बचाने के लिए कभी किसी को पैसे ट्रांसफर न करें।',
      moneyMultiplicationAction:
        'पैसे कई गुना लौटाने का दावा करने वाले झांसे में कभी पैसे न भेजें; "पैसे दो और कई गुना पाओ" का हर ऑफर धोखाधड़ी होता है।',
      moneyMultiplicationPrecaution:
        'असली बैंक या वित्तीय संस्थाएं कभी भी तुरंत पैसे दोगुना करने या मुफ्त नकद देने की योजनाएं नहीं चलाती हैं।',
      noSuspiciousFound: 'प्रस्तुत संदेश में कोई स्पष्ट संदिग्ध वाक्यांश या खतरनाक URL नहीं मिला।',
    },
  }[normLang || 'en'];

  // For Urdu, Tamil, Telugu, Malayalam & other languages without full per-sub-template overrides,
  // merge with localized actions from languageUtils so non-English/non-Hindi/non-Kannada outputs stay in-language.
  const useRegionalSummaryActions = !normLang && ['ur', 'ta', 'te', 'ml'].includes(lang);

  const actions: string[] = [];
  const precautions: string[] = [];
  let relatedGuideId: string | undefined;

  const hasSignal = (cat: RuleSignal['category']) => signals.some((s) => s.category === cat);
  const brandFinding = urlSummary.findings.find((f) => Boolean(f.impersonatedBrand));
  const hasApk =
    hasSignal('malware_apk_remote') || urlSummary.findings.some((f) => f.hasDangerousExtension);
  const hasJobFee =
    signals.some((s) => s.id === 'advance_fee_job') ||
    /(job|offer\s*letter|interview|hiring|part[\s-]?time|registration\s*fee|security\s*deposit|ಉದ್ಯೋಗ|ನೌಕರಿ|नौकरी)/i.test(
      lower
    );

  // 1. Specific Scam Signal Recommendations
  if (hasSignal('upi_collect_trap')) {
    actions.push(COPY.upiCollectVerify);
    precautions.push(COPY.upiVerifyPayee);
    relatedGuideId = relatedGuideId || 'guide-upi-scams';
  }
  if (hasSignal('credential_theft')) {
    actions.push(COPY.otpNeverShare);
    precautions.push(COPY.otpNeverShare);
    relatedGuideId = relatedGuideId || 'guide-otp-fraud';
  }
  const hasLotteryOrPrize =
    /(lottery|prize|won|winner|customs|gst|jackpot|award|ಬಹುಮಾನ|ಲಾಟರಿ|लॉटरी|इनाम)/i.test(lower);

  if (hasSignal('advance_fee_lure')) {
    if (hasJobFee) {
      actions.push(COPY.jobVerifyEmployer);
      precautions.push(COPY.jobTelegramWarn);
      relatedGuideId = relatedGuideId || 'guide-fake-jobs';
    } else if (hasLotteryOrPrize) {
      actions.push(COPY.lotteryAdvanceFee);
      precautions.push(COPY.lotteryAdvanceFee);
      relatedGuideId = relatedGuideId || 'guide-upi-scams';
    } else {
      actions.push(COPY.casualAction);
      precautions.push(COPY.uncertainVerify);
      relatedGuideId = relatedGuideId || 'guide-upi-scams';
    }
  }
  if (hasApk) {
    actions.push(COPY.apkDoNotInstall);
    precautions.push(COPY.apkDoNotInstall);
    relatedGuideId = relatedGuideId || 'guide-banking-fraud';
  }
  if (signals.some((s) => s.id === 'courier_phishing')) {
    actions.push(COPY.deliveryAction);
    precautions.push(COPY.deliveryPrecaution);
    relatedGuideId = relatedGuideId || 'guide-ecommerce-scams';
  }
  if (signals.some((s) => s.id === 'investment_ponzi_fraud')) {
    actions.push(COPY.telegramAction);
    precautions.push(COPY.moneyMultiplicationPrecaution);
    relatedGuideId = relatedGuideId || 'guide-upi-scams';
  }
  if (
    brandFinding ||
    urlSummary.hasMaliciousUrl ||
    (urlSummary.urlsFound.length > 0 && hasSignal('kyc_suspension'))
  ) {
    actions.push(COPY.loginOpenOfficial(brandFinding?.impersonatedBrand));
    precautions.push(COPY.loginOpenOfficial(brandFinding?.impersonatedBrand));
    relatedGuideId = relatedGuideId || 'guide-phishing-attacks';
  }
  if (urlSummary.hasShortenedUrl) {
    actions.push(COPY.shortenerCaution);
    precautions.push(COPY.shortenerCaution);
    relatedGuideId = relatedGuideId || 'guide-phishing-attacks';
  }
  if (hasSignal('kyc_suspension')) {
    actions.push(COPY.kycVerifyBank);
    relatedGuideId = relatedGuideId || 'guide-banking-fraud';
  }
  if (hasSignal('fake_support_impersonation')) {
    if (signals.some((s) => s.id === 'urgent_friend_impersonation')) {
      actions.push(COPY.casualAction);
      precautions.push(COPY.aiDeepfakeAction);
      relatedGuideId = relatedGuideId || 'guide-upi-scams';
    } else {
      actions.push(COPY.fakeSupportUseOfficial);
      precautions.push(COPY.fakeSupportUseOfficial);
      relatedGuideId = relatedGuideId || 'guide-fake-helplines';
    }
  }
  if (hasSignal('authority_threat')) {
    actions.push(COPY.authorityNoPanic);
    precautions.push(COPY.authorityNoPanic);
    relatedGuideId = relatedGuideId || 'guide-banking-fraud';
  }
  if (hasSignal('money_multiplication_lure')) {
    actions.push(COPY.moneyMultiplicationAction);
    precautions.push(COPY.moneyMultiplicationPrecaution);
    relatedGuideId = relatedGuideId || 'guide-upi-scams';
  }
  if (hasSignal('coercion_threat')) {
    actions.push(COPY.coercionThreatAction);
    precautions.push(COPY.coercionThreatPrecaution);
    relatedGuideId = relatedGuideId || 'guide-banking-fraud';
  }
  if (hasSignal('instagram_scam')) {
    actions.push(COPY.instagramAction);
    precautions.push(COPY.instagramAction);
    relatedGuideId = relatedGuideId || 'guide-phishing-attacks';
  }
  if (hasSignal('whatsapp_scam')) {
    actions.push(COPY.whatsappAction);
    precautions.push(COPY.whatsappAction);
    relatedGuideId = relatedGuideId || 'guide-upi-scams';
  }
  if (hasSignal('facebook_scam')) {
    actions.push(COPY.facebookAction);
    precautions.push(COPY.facebookAction);
    relatedGuideId = relatedGuideId || 'guide-ecommerce-scams';
  }
  if (hasSignal('telegram_scam')) {
    actions.push(COPY.telegramAction);
    precautions.push(COPY.telegramAction);
    relatedGuideId = relatedGuideId || 'guide-fake-jobs';
  }
  if (hasSignal('youtube_scam')) {
    actions.push(COPY.youtubeAction);
    precautions.push(COPY.youtubeAction);
    relatedGuideId = relatedGuideId || 'guide-phishing-attacks';
  }
  if (hasSignal('snapchat_scam')) {
    actions.push(COPY.snapchatAction);
    precautions.push(COPY.snapchatAction);
    relatedGuideId = relatedGuideId || 'guide-phishing-attacks';
  }
  if (hasSignal('gaming_scam')) {
    const isTournament =
      signals.some((s) => s.subCategoryKey === 'scamGamingTournament') ||
      /(tournament|esports|scrim|entry[\s_-]*fee|slot[\s_-]*fee)/i.test(lower);
    const isAccountTheft =
      signals.some((s) => s.subCategoryKey === 'scamGamingAccountTheft') ||
      /(ban[\s_-]*appeal|steam[\s_-]*guard|2fa[\s_-]*backup|password)/i.test(lower);
    const isTopup =
      signals.some((s) => s.subCategoryKey === 'scamGamingTopup') ||
      /(top[\s_-]?up|discount|off|upi|qr|cashback)/i.test(lower);

    actions.push(COPY.gamingAction);
    precautions.push(COPY.gamingAction);

    if (isTournament) {
      actions.push(
        normLang === 'kn'
          ? 'ಅನಧಿಕೃತ ಗೇಮಿಂಗ್ ಟೂರ್ನಮೆಂಟ್ ಪ್ರವೇಶ ಶುಲ್ಕಕ್ಕಾಗಿ ವೈಯಕ್ತಿಕ UPI ಐಡಿಗೆ ಹಣ ಕಳುಹಿಸಬೇಡಿ—ಕಾಲೇಜು ಕ್ಲಬ್ ಅಥವಾ ಪರಿಶೀಲಿಸಿದ ಪ್ಲಾಟ್‌ಫಾರ್ಮ್‌ನಲ್ಲಿ ಮಾತ್ರ ದೃಢೀಕರಿಸಿ.'
          : normLang === 'hi'
            ? 'अनजान गेमिंग टूर्नामेंट एंट्री फीस के लिए किसी निजी UPI आईडी पर पैसे न भेजें—केवल कॉलेज क्लब या सत्यापित प्लेटफॉर्म पर पुष्टि करें।'
            : 'Never pay tournament entry or slot fees to personal UPI handles via WhatsApp—confirm esports events directly with your campus club or verified platforms.'
      );
    }
    if (isAccountTheft) {
      actions.push(
        normLang === 'kn'
          ? 'ನಕಲಿ ಬ್ಯಾನ್ ಬೆದರಿಕೆಗಳಿಗೆ ಹೆದರಿ ಪಾಸ್‌ವರ್ಡ್, Steam Guard ಕೋಡ್ ಅಥವಾ 2FA ಬ್ಯಾಕಪ್ ಕೋಡ್ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ; ಅಧಿಕೃತ ಆ್ಯಪ್‌ನಲ್ಲಿ ಮಾತ್ರ ಖಾತೆ ಸ್ಥಿತಿ ಪರಿಶೀಲಿಸಿ.'
          : normLang === 'hi'
            ? 'नकली बैन धमकी से घबराकर पासवर्ड, Steam Guard कोड या 2FA बैकअप कोड कभी साझा न करें—केवल आधिकारिक गेम पोर्टल में स्थिति जांचें।'
            : 'Do not fall for "accidental report" or urgent ban-appeal DMs—never share passwords, Steam Guard codes, or 2FA backup codes and verify inside the official game client.'
      );
    }
    if (isTopup) {
      actions.push(
        normLang === 'kn'
          ? 'ಅತಿಯಾದ ರಿಯಾಯಿತಿ UC/ಡೈಮಂಡ್ ಟಾಪ್-ಅಪ್‌ಗಾಗಿ ಮುಂಗಡ UPI ಪಾವತಿ ಮಾಡಬೇಡಿ ಮತ್ತು ಕ್ಯಾಶ್‌ಬ್ಯಾಕ್‌ಗಾಗಿ ಎಂದಿಗೂ QR ಸ್ಕ್ಯಾನ್/UPI PIN ನಮೂದಿಸಬೇಡಿ.'
          : normLang === 'hi'
            ? 'भारी छूट वाले UC/डायमंड टॉप-अप के लिए अग्रिम UPI भुगतान न करें और कैशबैक पाने के लिए कभी QR स्कैन या UPI PIN दर्ज न करें।'
            : 'Avoid unofficial 50%–80% off top-up sellers on Telegram/Instagram, buy currency only inside the official game store, and never enter your UPI PIN to receive a refund.'
      );
    }
    relatedGuideId = relatedGuideId || 'guide-phishing-attacks';
  }
  if (hasSignal('job_scam')) {
    actions.push(COPY.jobVerifyEmployer);
    precautions.push(COPY.jobTelegramWarn);
    relatedGuideId = relatedGuideId || 'guide-fake-jobs';
  }

  // High/Critical scams always include reporting guidance
  if (detailedRiskLevel === 'CRITICAL RISK' || detailedRiskLevel === 'HIGH RISK') {
    actions.push(COPY.report1930);
  }

  // 2. Uncertain / Moderate fallback
  if (
    actions.length === 0 &&
    (detailedRiskLevel === 'UNCERTAIN – NEEDS VERIFICATION' || detailedRiskLevel === 'MODERATE RISK')
  ) {
    if (urlSummary.urlsFound.length > 0) {
      actions.push(COPY.loginOpenOfficial(brandFinding?.impersonatedBrand));
    }
    actions.push(COPY.uncertainVerify);
    precautions.push(COPY.uncertainVerify);
    relatedGuideId = relatedGuideId || 'guide-phishing-attacks';
  }

  // 3. Benign / No-Risk / Low-Risk context-aware recommendations (avoid irrelevant bank/OTP advice for college/casual texts!)
  if (actions.length === 0 && (detailedRiskLevel === 'NO RISK' || detailedRiskLevel === 'LOW RISK')) {
    if (benign.isAcademicOrCollegeNotice) {
      actions.push(COPY.academicAction);
      precautions.push(COPY.academicPrecaution);
    } else if (benign.isGenuineDeliveryOrOrder) {
      actions.push(COPY.deliveryAction);
      precautions.push(COPY.deliveryPrecaution);
      relatedGuideId = 'guide-ecommerce-scams';
    } else if (benign.isProtectiveOtpNotice) {
      actions.push(COPY.protectiveOtpAction);
      precautions.push(COPY.otpNeverShare);
      relatedGuideId = 'guide-otp-fraud';
    } else if (benign.isRoutineBankNotice) {
      actions.push(COPY.routineBankAction);
      precautions.push(COPY.kycVerifyBank);
      relatedGuideId = 'guide-banking-fraud';
    } else {
      actions.push(COPY.casualAction);
      precautions.push(COPY.uncertainVerify);
    }
  }

  const regionalActions =
    detailedRiskLevel === 'CRITICAL RISK' || detailedRiskLevel === 'HIGH RISK'
      ? localizedFallbackCopy.actions.high
      : detailedRiskLevel === 'UNCERTAIN – NEEDS VERIFICATION' || detailedRiskLevel === 'MODERATE RISK'
      ? localizedFallbackCopy.actions.uncertain
      : localizedFallbackCopy.actions.low;

  const uniqueActions = useRegionalSummaryActions
    ? regionalActions
    : Array.from(new Set(actions)).slice(0, 4);
  const uniquePrecautions = useRegionalSummaryActions
    ? regionalActions
    : Array.from(new Set(precautions.length > 0 ? precautions : uniqueActions)).slice(0, 4);

  const suspiciousElements =
    suspiciousKeywords.length > 0
      ? suspiciousKeywords
      : urlSummary.urlsFound.length > 0
      ? urlSummary.urlsFound
      : signals.length > 0
      ? warningSigns
      : [useRegionalSummaryActions ? localizedFallbackCopy.warnings.none : COPY.noSuspiciousFound];

  return {
    safetyActions: uniqueActions,
    recommendationDetails: {
      classificationReason: explanation,
      suspiciousElements,
      immediateAction: uniqueActions[0] || (useRegionalSummaryActions ? localizedFallbackCopy.actions.uncertain[0] : COPY.uncertainVerify),
      precautions: uniquePrecautions,
      relatedGuideId,
    },
  };
}
