import type { DetectedLanguageInfo, ScamScanResult } from '../types';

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

export interface CyberAssistantResponse {
  isCybersecurityTopic: boolean;
  topicCategory: string;
  reply: string;
  safetyTips: string[];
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
    urlSummary: data.urlSummary,
  };
}

export async function askCyberAssistant(params: {
  message: string;
  history: CyberAssistantHistoryItem[];
  language: string;
}): Promise<CyberAssistantResponse> {
  const response = await fetch('/api/cyber-assistant', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(params),
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || `Assistant request failed with status ${response.status}`);
  }

  return {
    isCybersecurityTopic: Boolean(data.isCybersecurityTopic),
    topicCategory: String(data.topicCategory || 'Cybersecurity'),
    reply: String(data.reply || ''),
    safetyTips: Array.isArray(data.safetyTips) ? data.safetyTips : [],
    detectedLanguage: data.detectedLanguage,
  };
}

export async function checkServerHealth() {
  try {
    const res = await fetch('/api/health');
    return await res.json();
  } catch (err) {
    return { status: 'offline', geminiConfigured: false };
  }
}
