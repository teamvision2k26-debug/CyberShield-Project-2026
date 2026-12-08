import type { DetectedLanguageInfo, ScamScanResult, ScoreBreakdown } from '../types';

export interface ScanRequest {
  content: string;
  contentType: 'SMS' | 'WhatsApp' | 'Email' | 'URL' | 'General';
  sender?: string;
  language?: string;
  fallbackLanguage?: string;
  scamCategoryHint?: string;
}

export interface CyberAssistantHistoryItem {
  role: 'user' | 'assistant';
  text: string;
}

export interface CyberAssistantIndicator {
  label: string;
  status: 'safe' | 'suspicious';
}

export type RiskVerdict = 'SAFE' | 'CAUTION' | 'SUSPICIOUS' | 'HIGH_RISK' | 'INFO';

export interface CyberAssistantResponse {
  isCybersecurityTopic: boolean;
  topicCategory: string;
  reply: string;
  scamRiskScore: number;
  riskVerdict: RiskVerdict;
  indicators: CyberAssistantIndicator[];
  safetyTips: string[];
  instantProtectionSteps: string[];
  followUpSuggestions: string[];
  detectedLanguage?: DetectedLanguageInfo;
}

export async function analyzeScamContent(request: ScanRequest): Promise<ScamScanResult> {
  const response = await fetch('/api/scan', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(request),
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `Scan failed with status ${response.status}`);
  }

  const data = await response.json();
  return {
    id: `scan-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
    timestamp: Date.now(),
    content: request.content,
    contentType: data.contentType || request.contentType,
    sender: request.sender,
    riskLevel: data.riskLevel,
    detailedRiskLevel: data.detailedRiskLevel,
    riskScore: data.riskScore,
    confidence: data.confidence,
    messageCategory: data.messageCategory,
    isVerifiedSafe: data.isVerifiedSafe,
    warningSigns: data.warningSigns || [],
    safeIndicators: data.safeIndicators || [],
    suspiciousKeywords: data.suspiciousKeywords || [],
    explanation: data.explanation || '',
    safetyActions: data.safetyActions || [],
    recommendationDetails: data.recommendationDetails,
    disclaimer: data.disclaimer || 'Advisory assessment. Results are assessments, not proof.',
    engineNote: data.engineNote,
    detectedLanguage: data.detectedLanguage,
    localizedLabels: data.localizedLabels,
    scoreBreakdown: data.scoreBreakdown,
    urlSummary: data.urlSummary,
  };
}

export async function askCyberAssistant(params: {
  message: string;
  history: CyberAssistantHistoryItem[];
  language: string;
  imageBase64?: string;
  imageMimeType?: string;
  isFollowUpOnImage?: boolean;
  onRetryAttempt?: (attempt: number, maxRetries: number) => void;
}): Promise<CyberAssistantResponse> {
  const { onRetryAttempt, ...payload } = params;
  const maxRetries = 2;
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    if (attempt > 0) {
      onRetryAttempt?.(attempt, maxRetries);
      await new Promise((resolve) => setTimeout(resolve, attempt * 450));
    }

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 14000);

    try {
      const response = await fetch('/api/cyber-assistant', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        const err = new Error(
          data.error || `Assistant request failed with status ${response.status}`
        );
        const transientStatus =
          response.status === 429 ||
          response.status === 502 ||
          response.status === 503 ||
          response.status === 504;
        if (transientStatus && attempt < maxRetries) {
          lastError = err;
          continue;
        }
        throw err;
      }

      const cleanReply = String(data.reply || '').trim();
      if (!cleanReply) {
        const emptyErr = new Error('Received an empty AI response. Retrying...');
        if (attempt < maxRetries) {
          lastError = emptyErr;
          continue;
        }
        throw emptyErr;
      }

      return {
        isCybersecurityTopic: Boolean(data.isCybersecurityTopic),
        topicCategory: String(data.topicCategory || 'Cybersecurity'),
        reply: cleanReply,
        scamRiskScore: typeof data.scamRiskScore === 'number' ? data.scamRiskScore : 0,
        riskVerdict: (data.riskVerdict || 'INFO') as RiskVerdict,
        indicators: Array.isArray(data.indicators) ? data.indicators : [],
        safetyTips: Array.isArray(data.safetyTips) ? data.safetyTips : [],
        instantProtectionSteps: Array.isArray(data.instantProtectionSteps)
          ? data.instantProtectionSteps
          : Array.isArray(data.safetyTips)
            ? data.safetyTips
            : [],
        followUpSuggestions: Array.isArray(data.followUpSuggestions)
          ? data.followUpSuggestions
          : [],
        detectedLanguage: data.detectedLanguage,
      };
    } catch (err: any) {
      const isAbort = err?.name === 'AbortError';
      const normalizedErr = isAbort
        ? new Error('AI server took too long to respond. Retrying...')
        : err instanceof Error
          ? err
          : new Error('Unable to connect to the Cyber AI Assistant server.');
      lastError = normalizedErr;

      const isNetworkOrTimeout = isAbort || err?.name === 'TypeError';
      if (isNetworkOrTimeout && attempt < maxRetries) {
        continue;
      }
      if (attempt >= maxRetries || !isNetworkOrTimeout) {
        throw normalizedErr;
      }
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  throw lastError || new Error('Cyber AI Assistant could not complete the request.');
}

export async function checkServerHealth() {
  try {
    const res = await fetch('/api/health');
    return await res.json();
  } catch (err) {
    return { status: 'offline', geminiConfigured: false };
  }
}

export interface QrUrlInspectionDetail {
  rawUrl: string;
  normalizedUrl: string;
  hostname: string;
  protocol: string;
  isShortener: boolean;
  redirectChain?: string[];
  resolvedDestinationUrl?: string;
  redirectStatus?: string;
  impersonatedBrand?: string;
  isOfficialTrustedDomain: boolean;
  liveReputation: string;
  liveThreatTypes: string[];
}

export interface QrAnalysisResponse {
  rawPayload: string;
  format:
    | 'UPI_PAYMENT'
    | 'URL'
    | 'WIFI'
    | 'EMAIL'
    | 'PHONE'
    | 'SMS'
    | 'VCARD'
    | 'APP_LINK'
    | 'GEO'
    | 'TEXT';
  formatLabel: string;
  verdict: 'Safe' | 'Suspicious' | 'High Risk';
  riskLevel: 'Low Risk' | 'Medium Risk' | 'High Risk';
  riskScore: number;
  confidence: number;
  category: string;
  summary: string;
  extractedFields: Array<{ label: string; value: string }>;
  upi?: {
    action: string;
    payeeAddress?: string;
    payeeName?: string;
    amount?: string;
    currency?: string;
    note?: string;
    transactionRef?: string;
    merchantCode?: string;
    embeddedUrl?: string;
  };
  wifi?: {
    ssid?: string;
    encryption?: string;
    password?: string;
    hidden?: boolean;
  };
  urlDetails: QrUrlInspectionDetail[];
  warningSigns: string[];
  safeIndicators: string[];
  safetySuggestions: string[];
  flaggedTokens: string[];
  relatedGuideId?: string;
  detectedLanguage?: DetectedLanguageInfo;
  scoreBreakdown?: ScoreBreakdown;
  disclaimer: string;
}

export async function analyzeQrPayload(params: {
  rawPayload: string;
  language?: string;
  fallbackLanguage?: string;
  scamCategoryHint?: string;
}): Promise<QrAnalysisResponse> {
  const response = await fetch('/api/analyze-qr', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(params),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `QR inspection failed with status ${response.status}`);
  }
  return data as QrAnalysisResponse;
}

