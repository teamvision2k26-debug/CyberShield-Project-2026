export type SupportedLanguage = 'en' | 'kn' | 'hi';

export type RiskLevel = 'No Risk' | 'Low Risk' | 'Medium Risk' | 'High Risk' | 'Uncertain';
export type DetailedRiskLevel =
  | 'NO RISK'
  | 'LOW RISK'
  | 'MODERATE RISK'
  | 'HIGH RISK'
  | 'CRITICAL RISK'
  | 'UNCERTAIN – NEEDS VERIFICATION';

export interface ScamRecommendationDetails {
  classificationReason: string;
  suspiciousElements: string[];
  immediateAction: string;
  precautions: string[];
  relatedGuideId?: string;
}

export interface DetectedLanguageInfo {
  code: string;
  name: string;
  nativeName: string;
  bcp47: string;
  ttsCode?: string;
  rtl?: boolean;
  confidence?: 'high' | 'medium' | 'fallback';
}

export interface LocalizedScanLabels {
  verdictLabel?: string;
  detectedLanguage?: string;
  riskScore?: string;
  whySuspicious?: string;
  warningSigns?: string;
  safeIndicatorsObserved?: string;
  safetySuggestions?: string;
  listenToResult?: string;
  stopListening?: string;
  pauseListening?: string;
  resumeListening?: string;
  copyReport?: string;
  copied?: string;
  readSafetyGuide?: string;
  extractedText?: string;
  evidenceNote?: string;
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
  labels?: {
    title: string;
    whyThisScore: string;
    increasingIndicators: string;
    absentIndicators: string;
    dampenersLabel: string;
    calculationLabel: string;
    noIncreasingIndicators: string;
    noneAbsent: string;
  };
}

export interface ScamScanResult {
  id: string;
  timestamp: number;
  content: string;
  contentType: 'SMS' | 'WhatsApp' | 'Email' | 'URL' | 'General';
  sender?: string;
  riskLevel: RiskLevel;
  detailedRiskLevel?: DetailedRiskLevel;
  riskScore: number;
  confidence?: number;
  messageCategory?: string;
  isVerifiedSafe?: boolean;
  warningSigns: string[];
  safeIndicators?: string[];
  suspiciousKeywords: string[];
  explanation: string;
  safetyActions: string[];
  recommendationDetails?: ScamRecommendationDetails;
  disclaimer: string;
  engineNote?: string;
  detectedLanguage?: DetectedLanguageInfo;
  localizedLabels?: LocalizedScanLabels;
  scoreBreakdown?: ScoreBreakdown;
  urlSummary?: {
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

export interface UserStats {
  totalQuizzesAttempted: number;
  totalQuestionsAnswered: number;
  correctAnswers: number;
  accuracyPercentage: number;
  scamsScanned: number;
  threatReadinessLevel: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  createdAt: number;
  stats: UserStats;
  weakTopics: string[];
  strongTopics: string[];
}

export type GameCategory = 
  | 'real_or_fake'
  | 'phishing_url'
  | 'fake_job'
  | 'lottery_scam'
  | 'otp_fraud';

export interface GameScenario {
  id: string;
  category: GameCategory;
  categoryTitle: string;
  title: string;
  context: string;
  sender: string;
  content: string;
  isScam: boolean;
  indicators: string[];
  explanation: string;
  recommendedAction: string;
}

export type QuizTopic =
  | 'Phishing & Email Scams'
  | 'SMS & WhatsApp Scams'
  | 'UPI & Online Payment Fraud'
  | 'OTP & Password Security'
  | 'Fake Websites & Suspicious Links'
  | 'Social Media Scams'
  | 'Online Shopping Fraud'
  | 'Banking Fraud'
  | 'Identity Theft'
  | 'Malware & Ransomware'
  | 'Public Wi-Fi Safety'
  | 'Cyberbullying & Online Privacy'
  | 'AI-Generated Scams & Deepfakes'
  | 'Safe Internet Browsing';

export type QuizDifficulty = 'Easy' | 'Medium' | 'Hard';

export type QuizQuestionFormat =
  | 'multiple_choice'
  | 'true_false'
  | 'scam_scenario'
  | 'suspicious_message'
  | 'safest_action';

export interface QuizQuestion {
  id: string;
  topic: QuizTopic;
  difficulty: QuizDifficulty;
  format: QuizQuestionFormat;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  redFlags: string[];
  safetyTip: string;
}

export interface AdaptiveProgress {
  answeredCount: number;
  correctCount: number;
  topicScores: Partial<Record<QuizTopic, { answered: number; correct: number }>>;
  weakTopics: QuizTopic[];
  strongTopics: QuizTopic[];
  recentHistory: {
    questionId: string;
    topic: QuizTopic;
    isCorrect: boolean;
    difficulty: QuizDifficulty;
  }[];
}

export interface SafetyGuide {
  id: string;
  category: string;
  title: string;
  iconName: string;
  tagline: string;
  howItWorks: string[];
  redFlags: string[];
  protectionRules: string[];
  emergencySteps: string[];
  helpline: string;
}

export interface QuizAnswerRecord {
  questionId: string;
  topic: QuizTopic;
  difficulty: QuizDifficulty;
  question: string;
  selectedIndex: number;
  correctIndex: number;
  selectedOptionText: string;
  correctOptionText: string;
  isCorrect: boolean;
  explanation: string;
  redFlags: string[];
  safetyTip: string;
  timestamp: number;
}

export interface GameAttemptRecord {
  scenarioId: string;
  scenarioTitle: string;
  category: GameCategory;
  isScam: boolean;
  choseScam: boolean;
  isCorrect: boolean;
  elapsedMs: number;
  missedIndicators: string[];
  timestamp: number;
}
