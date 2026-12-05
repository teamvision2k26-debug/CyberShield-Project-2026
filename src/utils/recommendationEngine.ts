import type {
  GameAttemptRecord,
  GameCategory,
  GameScenario,
  QuizAnswerRecord,
  QuizDifficulty,
  QuizTopic,
  ScamScanResult,
  SupportedLanguage,
  UserProfile,
} from '../types';
import { SAFETY_GUIDES } from '../data/safetyGuides';

export interface GuideRecommendation {
  id: string;
  title: string;
  category: string;
  reason: string;
}

export interface AwarenessRecommendationResult {
  completedCount: number;
  totalGuides: number;
  completionPercentage: number;
  allCompleted: boolean;
  nextGuide: GuideRecommendation | null;
  alternativeGuides: GuideRecommendation[];
  summaryMessage: string;
  recommendationId: string;
}

export interface QuizMistakeAnalysis {
  questionId: string;
  topic: QuizTopic;
  question: string;
  selectedOptionText: string;
  correctOptionText: string;
  explanation: string;
  safetyTip: string;
  redFlags: string[];
}

export interface QuizRecommendationResult {
  totalAnswered: number;
  correctCount: number;
  accuracy: number;
  mistakes: QuizMistakeAnalysis[];
  misunderstoodConcepts: {
    topic: QuizTopic;
    conceptSummary: string;
    safetyRule: string;
  }[];
  weakTopics: QuizTopic[];
  strongTopics: QuizTopic[];
  recommendedGuides: GuideRecommendation[];
  recommendedNextTopic: QuizTopic | null;
  suggestedNextDifficulty: QuizDifficulty;
  difficultyMessage: string;
  actionableRecommendations: string[];
  recommendationIds: string[];
}

export interface GameDecisionFeedback {
  isCorrect: boolean;
  speedRating: 'fast' | 'steady' | 'careful';
  headline: string;
  mistakeExplanation: string | null;
  missedSigns: string[];
  categoryAccuracy: number;
  categoryAttempts: number;
  suggestedNextAction: 'harder_challenge' | 'review_guide' | 'continue_category';
  suggestedNextCategory: GameCategory | null;
  relatedGuide: GuideRecommendation | null;
  feedbackMessage: string;
  recommendationId: string;
}

export interface DashboardRecommendationSummary {
  hasSufficientActivity: boolean;
  strongestSkills: string[];
  areasToImprove: string[];
  recommendedNextTopic: string;
  recommendedNextGuide: GuideRecommendation | null;
  suggestedQuizDifficulty: QuizDifficulty;
  learningProgress: {
    awarenessCompleted: number;
    awarenessTotal: number;
    awarenessPercent: number;
    quizQuestionsAnswered: number;
    quizAccuracy: number;
    gamesPlayed: number;
    gamesAccuracy: number;
    scamsScanned: number;
  };
  personalizedRecommendations: string[];
  recentScamPatternNote: string | null;
  recommendationIds: string[];
}

export const ALL_GUIDE_IDS = SAFETY_GUIDES.map((g) => g.id);

const GUIDE_TITLES: Record<SupportedLanguage, Record<string, { title: string; category: string }>> = {
  en: {
    'guide-banking-fraud': { title: 'Banking & Screen-Sharing Fraud', category: 'Financial Protection' },
    'guide-upi-scams': { title: 'UPI & QR Code Payment Traps', category: 'Payment Security' },
    'guide-otp-fraud': { title: 'OTP, Password & SIM Swap Attacks', category: 'Identity & Access' },
    'guide-phishing-attacks': { title: 'Phishing Links & Lookalike Sites', category: 'Web Security' },
    'guide-fake-jobs': { title: 'Fake Job & Work-from-Home Scams', category: 'Employment Scams' },
    'guide-social-media': { title: 'Social Media Impersonation', category: 'Social Engineering' },
    'guide-fake-helplines': { title: 'Fake Customer Care Numbers', category: 'Consumer Fraud' },
    'guide-ecommerce-scams': { title: 'Fake Shopping & Parcel Portals', category: 'Consumer Fraud' },
  },
  kn: {
    'guide-banking-fraud': { title: 'ಬ್ಯಾಂಕಿಂಗ್ ಮತ್ತು ಸ್ಕ್ರೀನ್-ಶೇರಿಂಗ್ ವಂಚನೆ', category: 'ಹಣಕಾಸು ರಕ್ಷಣೆ' },
    'guide-upi-scams': { title: 'UPI ಮತ್ತು QR ಕೋಡ್ ಪಾವತಿ ಬಲೆಗಳು', category: 'ಪಾವತಿ ಭದ್ರತೆ' },
    'guide-otp-fraud': { title: 'OTP, ಪಾಸ್‌ವರ್ಡ್ ಮತ್ತು SIM ಸ್ವಾಪ್ ದಾಳಿಗಳು', category: 'ಗುರುತು ಮತ್ತು ಪ್ರವೇಶ' },
    'guide-phishing-attacks': { title: 'ಫಿಶಿಂಗ್ ಲಿಂಕ್‌ಗಳು ಮತ್ತು ನಕಲಿ ವೆಬ್‌ಸೈಟ್‌ಗಳು', category: 'ವೆಬ್ ಭದ್ರತೆ' },
    'guide-fake-jobs': { title: 'ನಕಲಿ ಉದ್ಯೋಗ ಮತ್ತು ಮನೆಯಿಂದ ಕೆಲಸದ ವಂಚನೆ', category: 'ಉದ್ಯೋಗ ವಂಚನೆ' },
    'guide-social-media': { title: 'ಸಾಮಾಜಿಕ ಜಾಲತಾಣ ನಕಲಿ ಖಾತೆಗಳು', category: 'ಸೋಷಿಯಲ್ ಎಂಜಿನಿಯರಿಂಗ್' },
    'guide-fake-helplines': { title: 'ನಕಲಿ ಗ್ರಾಹಕ ಸೇವಾ ಸಂಖ್ಯೆಗಳು', category: 'ಗ್ರಾಹಕ ವಂಚನೆ' },
    'guide-ecommerce-scams': { title: 'ನಕಲಿ ಶಾಪಿಂಗ್ ಮತ್ತು ಪಾರ್ಸೆಲ್ ಸೈಟ್‌ಗಳು', category: 'ಗ್ರಾಹಕ ವಂಚನೆ' },
  },
  hi: {
    'guide-banking-fraud': { title: 'बैंकिंग और स्क्रीन-शेयरिंग धोखाधड़ी', category: 'वित्तीय सुरक्षा' },
    'guide-upi-scams': { title: 'UPI और QR कोड भुगतान जाल', category: 'भुगतान सुरक्षा' },
    'guide-otp-fraud': { title: 'OTP, पासवर्ड और SIM स्वैप हमले', category: 'पहचान और एक्सेस' },
    'guide-phishing-attacks': { title: 'फ़िशिंग लिंक और नकली वेबसाइटें', category: 'वेब सुरक्षा' },
    'guide-fake-jobs': { title: 'नकली नौकरी और वर्क-फ्रॉम-होम स्कैम', category: 'रोज़गार धोखाधड़ी' },
    'guide-social-media': { title: 'सोशल मीडिया प्रतिरूपण', category: 'सोशल इंजीनियरिंग' },
    'guide-fake-helplines': { title: 'नकली कस्टमर केयर नंबर', category: 'उपभोक्ता धोखाधड़ी' },
    'guide-ecommerce-scams': { title: 'नकली शॉपिंग और पार्सल पोर्टल', category: 'उपभोक्ता धोखाधड़ी' },
  },
};

const RELATED_GUIDE_GRAPH: Record<string, { nextId: string; reason: Record<SupportedLanguage, string> }[]> = {
  'guide-phishing-attacks': [
    {
      nextId: 'guide-otp-fraud',
      reason: {
        en: 'Phishing links are often used to harvest OTPs and passwords right after login.',
        kn: 'ಫಿಶಿಂಗ್ ಲಿಂಕ್‌ಗಳನ್ನು ಹೆಚ್ಚಾಗಿ OTP ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ಕದಿಯಲು ಬಳಸಲಾಗುತ್ತದೆ.',
        hi: 'फ़िशिंग लिंक का उपयोग अक्सर लॉगिन के बाद OTP और पासवर्ड चुराने के लिए किया जाता है।',
      },
    },
    {
      nextId: 'guide-ecommerce-scams',
      reason: {
        en: 'Fake shopping portals rely on lookalike links similar to phishing sites.',
        kn: 'ನಕಲಿ ಶಾಪಿಂಗ್ ಸೈಟ್‌ಗಳು ಫಿಶಿಂಗ್ ಲಿಂಕ್‌ಗಳಂತೆಯೇ ನಕಲಿ ಡೊಮೇನ್ ಬಳಸುತ್ತವೆ.',
        hi: 'नकली शॉपिंग साइटें फ़िशिंग की तरह मिलती-जुलती वेबसाइट लिंक का उपयोग करती हैं।',
      },
    },
    {
      nextId: 'guide-banking-fraud',
      reason: {
        en: 'Learn how bank impersonation and KYC threats combine with fake links.',
        kn: 'ನಕಲಿ ಲಿಂಕ್‌ಗಳೊಂದಿಗೆ ಬ್ಯಾಂಕ್ ಸೋಗು ಮತ್ತು KYC ಬೆದರಿಕೆ ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ ತಿಳಿಯಿರಿ.',
        hi: 'जानें कि नकली लिंक के साथ बैंक प्रतिरूपण और KYC धमकियां कैसे काम करती हैं।',
      },
    },
  ],
  'guide-otp-fraud': [
    {
      nextId: 'guide-banking-fraud',
      reason: {
        en: 'OTP theft is the primary method scammers use to drain bank accounts and hijack sessions.',
        kn: 'OTP ಕಳ್ಳತನವನ್ನು ಬ್ಯಾಂಕ್ ಖಾತೆ ದೋಚಲು ಮತ್ತು ಸ್ಕ್ರೀನ್-ಶೇರಿಂಗ್ ವಂಚನೆಗೆ ಬಳಸಲಾಗುತ್ತದೆ.',
        hi: 'OTP चोरी का मुख्य उपयोग बैंक खातों से पैसे निकालने और बैंकिंग धोखाधड़ी में किया जाता है।',
      },
    },
    {
      nextId: 'guide-upi-scams',
      reason: {
        en: 'Understand how PIN/2FA tricks extend into UPI collect and QR payment traps.',
        kn: 'PIN ವಂಚನೆಗಳು UPI ಕಲೆಕ್ಟ್ ಮತ್ತು QR ಪಾವತಿ ಬಲೆಗಳಲ್ಲಿ ಹೇಗೆ ಬಳಕೆಯಾಗುತ್ತವೆ ನೋಡಿ.',
        hi: 'समझें कि PIN से जुड़े जाल UPI कलेक्ट और QR भुगतान धोखाधड़ी में कैसे काम करते हैं।',
      },
    },
    {
      nextId: 'guide-phishing-attacks',
      reason: {
        en: 'Spot fake login pages built to capture your passwords and verification codes.',
        kn: 'ಪಾಸ್‌ವರ್ಡ್ ಮತ್ತು ಕೋಡ್ ಕದಿಯುವ ನಕಲಿ ಲಾಗಿನ್ ಪುಟಗಳನ್ನು ಗುರುತಿಸಲು ಕಲಿಯಿರಿ.',
        hi: 'पासवर्ड और कोड चुराने वाले नकली लॉगिन पेजों को पहचानना सीखें।',
      },
    },
  ],
  'guide-upi-scams': [
    {
      nextId: 'guide-fake-helplines',
      reason: {
        en: 'Many UPI fraudsters pose as customer care executives offering fake refunds.',
        kn: 'ಅನೇಕ UPI ವಂಚಕರು ನಕಲಿ ಗ್ರಾಹಕ ಸೇವಾ ಅಧಿಕಾರಿಗಳಂತೆ ನಟಿಸಿ ರೀಫಂಡ್ ಬಲೆ ಹಾಕುತ್ತಾರೆ.',
        hi: 'कई UPI धोखेबाज़ नकली कस्टमर केयर बनकर रिफंड के नाम पर जाल बिछाते हैं।',
      },
    },
    {
      nextId: 'guide-banking-fraud',
      reason: {
        en: 'See how remote access apps are combined with UPI and netbanking theft.',
        kn: 'ರಿಮೋಟ್ ಆಕ್ಸೆಸ್ ಆ್ಯಪ್‌ಗಳನ್ನು UPI ಮತ್ತು ಬ್ಯಾಂಕ್ ವಂಚನೆಯೊಂದಿಗೆ ಹೇಗೆ ಬಳಸುತ್ತಾರೆ ತಿಳಿಯಿರಿ.',
        hi: 'देखें कि रिमोट एक्सेस ऐप्स को UPI और बैंकिंग धोखाधड़ी के साथ कैसे जोड़ा जाता है।',
      },
    },
    {
      nextId: 'guide-ecommerce-scams',
      reason: {
        en: 'Learn to avoid advance UPI payments on fraudulent online stores.',
        kn: 'ನಕಲಿ ಆನ್‌ಲೈನ್ ಸ್ಟೋರ್‌ಗಳಲ್ಲಿ ಮುಂಗಡ UPI ಪಾವತಿ ಮಾಡುವುದನ್ನು ತಡೆಯಲು ಕಲಿಯಿರಿ.',
        hi: 'नकली ऑनलाइन स्टोर पर अग्रिम UPI भुगतान से बचना सीखें।',
      },
    },
  ],
  'guide-banking-fraud': [
    {
      nextId: 'guide-otp-fraud',
      reason: {
        en: 'Protect your OTPs, passwords, and SIM cards—the keys attackers target in banking fraud.',
        kn: 'ಬ್ಯಾಂಕ್ ವಂಚನೆಯಲ್ಲಿ ಗುರಿಯಾಗುವ OTP, ಪಾಸ್‌ವರ್ಡ್ ಮತ್ತು SIM ರಕ್ಷಣೆ ಬಗ್ಗೆ ಮುಂದೆ ಓದಿ.',
        hi: 'बैंकिंग धोखाधड़ी में निशाना बनने वाले OTP, पासवर्ड और SIM सुरक्षा को मजबूत करें।',
      },
    },
    {
      nextId: 'guide-upi-scams',
      reason: {
        en: 'Explore payment-layer traps involving QR codes and collect requests.',
        kn: 'QR ಕೋಡ್ ಮತ್ತು ಕಲೆಕ್ಟ್ ವಿನಂತಿಗಳಂತಹ ಪಾವತಿ ಬಲೆಗಳನ್ನು ತಿಳಿಯಿರಿ.',
        hi: 'QR कोड और कलेक्ट अनुरोधों से जुड़े भुगतान जाल को समझें।',
      },
    },
    {
      nextId: 'guide-fake-helplines',
      reason: {
        en: 'Learn why calling search-engine customer support numbers often leads to screen-sharing scams.',
        kn: 'ಸರ್ಚ್ ಎಂಜಿನ್‌ನಲ್ಲಿ ಸಿಗುವ ನಕಲಿ ಸಹಾಯವಾಣಿಗಳು ಸ್ಕ್ರೀನ್-ಶೇರಿಂಗ್ ವಂಚನೆಗೆ ಹೇಗೆ ದಾರಿ ಮಾಡುತ್ತವೆ ತಿಳಿಯಿರಿ.',
        hi: 'जानें कि सर्च इंजन से मिले नकली हेल्पलाइन नंबर स्क्रीन-शेयरिंग स्कैम तक कैसे ले जाते हैं।',
      },
    },
  ],
  'guide-fake-jobs': [
    {
      nextId: 'guide-upi-scams',
      reason: {
        en: 'Fake job recruiters frequently collect "registration" or "task" deposits over UPI.',
        kn: 'ನಕಲಿ ಉದ್ಯೋಗ ವಂಚಕರು ಸಾಮಾನ್ಯವಾಗಿ UPI ಮೂಲಕ ನೋಂದಣಿ ಶುಲ್ಕ ಸಂಗ್ರಹಿಸುತ್ತಾರೆ.',
        hi: 'नकली नौकरी धोखेबाज़ अक्सर UPI के ज़रिए पंजीकरण या टास्क जमा शुल्क लेते हैं।',
      },
    },
    {
      nextId: 'guide-social-media',
      reason: {
        en: 'Task and hiring scams often start via WhatsApp, Telegram, and cloned profiles.',
        kn: 'ಕೆಲಸದ ವಂಚನೆಗಳು ಹೆಚ್ಚಾಗಿ WhatsApp, Telegram ಮತ್ತು ನಕಲಿ ಪ್ರೊಫೈಲ್‌ಗಳಿಂದ ಆರಂಭವಾಗುತ್ತವೆ.',
        hi: 'नौकरी और टास्क स्कैम अक्सर WhatsApp, Telegram और नकली प्रोफ़ाइल से शुरू होते हैं।',
      },
    },
    {
      nextId: 'guide-otp-fraud',
      reason: {
        en: 'Protect sensitive ID and banking credentials from fake onboarding forms.',
        kn: 'ನಕಲಿ ಆನ್‌ಬೋರ್ಡಿಂಗ್ ಫಾರ್ಮ್‌ಗಳಿಂದ ನಿಮ್ಮ OTP ಮತ್ತು ಬ್ಯಾಂಕ್ ವಿವರಗಳನ್ನು ರಕ್ಷಿಸಿ.',
        hi: 'नकली जॉइनिंग फॉर्म से अपने OTP और बैंकिंग विवरण की सुरक्षा करें।',
      },
    },
  ],
  'guide-social-media': [
    {
      nextId: 'guide-fake-jobs',
      reason: {
        en: 'Social engineering on messaging apps commonly feeds into fake part-time job offers.',
        kn: 'ಸೋಷಿಯಲ್ ಮೀಡಿಯಾ ವಂಚನೆಗಳು ಹೆಚ್ಚಾಗಿ ನಕಲಿ ಪಾರ್ಟ್-ಟೈಮ್ ಉದ್ಯೋಗದ ಆಮಿಷ ಒಡ್ಡುತ್ತವೆ.',
        hi: 'सोशल मीडिया धोखाधड़ी अक्सर नकली पार्ट-टाइम नौकरी ऑफ़र से जुड़ी होती है।',
      },
    },
    {
      nextId: 'guide-phishing-attacks',
      reason: {
        en: 'Impersonated friends often send shortened phishing links to hijack accounts.',
        kn: 'ನಕಲಿ ಸ್ನೇಹಿತರ ಖಾತೆಗಳು ಖಾತೆ ಹ್ಯಾಕ್ ಮಾಡಲು ಫಿಶಿಂಗ್ ಲಿಂಕ್‌ಗಳನ್ನು ಕಳುಹಿಸುತ್ತವೆ.',
        hi: 'नकली मित्र प्रोफ़ाइल अक्सर खाता हैक करने के लिए फ़िशिंग लिंक भेजते हैं।',
      },
    },
    {
      nextId: 'guide-upi-scams',
      reason: {
        en: 'Cloned profiles often ask for urgent UPI transfers claiming medical emergencies.',
        kn: 'ನಕಲಿ ಪ್ರೊಫೈಲ್‌ಗಳು ತುರ್ತು ನೆಪದಲ್ಲಿ UPI ಹಣ ವರ್ಗಾವಣೆ ಕೇಳುತ್ತವೆ.',
        hi: 'क्लोन किए गए प्रोफ़ाइल अक्सर आपातकालीन मदद के नाम पर UPI पैसे मांगते हैं।',
      },
    },
  ],
  'guide-fake-helplines': [
    {
      nextId: 'guide-upi-scams',
      reason: {
        en: 'Fake helplines typically trick callers into approving UPI collect requests for "refunds".',
        kn: 'ನಕಲಿ ಗ್ರಾಹಕ ಸೇವಾ ಸಂಖ್ಯೆಗಳು ರೀಫಂಡ್ ನೆಪದಲ್ಲಿ UPI ವಿನಂತಿ ಅನುಮೋದಿಸುವಂತೆ ಮೋಸ ಮಾಡುತ್ತವೆ.',
        hi: 'नकली हेल्पलाइन अक्सर रिफंड के नाम पर UPI कलेक्ट अनुरोध स्वीकृत करवाती हैं।',
      },
    },
    {
      nextId: 'guide-banking-fraud',
      reason: {
        en: 'Fake support agents also push remote-control apps like AnyDesk during support calls.',
        kn: 'ನಕಲಿ ಸಹಾಯವಾಣಿ ಕರೆದಾರರು AnyDesk ನಂತಹ ರಿಮೋಟ್ ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿಸುತ್ತಾರೆ.',
        hi: 'नकली सपोर्ट एजेंट कॉल के दौरान AnyDesk जैसे रिमोट-कंट्रोल ऐप भी डलवाते हैं।',
      },
    },
    {
      nextId: 'guide-ecommerce-scams',
      reason: {
        en: 'Pair helpline verification with safe online shopping and courier verification habits.',
        kn: 'ಸಹಾಯವಾಣಿ ಪರಿಶೀಲನೆಯೊಂದಿಗೆ ಸುರಕ್ಷಿತ ಆನ್‌ಲೈನ್ ಶಾಪಿಂಗ್ ಅಭ್ಯಾಸಗಳನ್ನು ತಿಳಿಯಿರಿ.',
        hi: 'हेल्पलाइन जांच के साथ सुरक्षित ऑनलाइन शॉपिंग और डिलीवरी पहचान सीखें।',
      },
    },
  ],
  'guide-ecommerce-scams': [
    {
      nextId: 'guide-phishing-attacks',
      reason: {
        en: 'Fake sale portals use lookalike domains and urgent countdown traps—learn URL inspection next.',
        kn: 'ನಕಲಿ ಶಾಪಿಂಗ್ ಸೈಟ್‌ಗಳು ನಕಲಿ ಡೊಮೇನ್ ಬಳಸುತ್ತವೆ—ಮುಂದೆ URL ಪರಿಶೀಲನೆ ಕಲಿಯಿರಿ.',
        hi: 'नकली शॉपिंग पोर्टल मिलती-जुलती वेबसाइट लिंक का उपयोग करते हैं—आगे URL जांच सीखें।',
      },
    },
    {
      nextId: 'guide-upi-scams',
      reason: {
        en: 'Fraudulent stores push prepaid UPI transfers instead of secure Cash-on-Delivery.',
        kn: 'ಮೋಸದ ಸೈಟ್‌ಗಳು ಸುರಕ್ಷಿತ COD ಬದಲು ಮುಂಗಡ UPI ಪಾವತಿಗೆ ಒತ್ತಾಯಿಸುತ್ತವೆ.',
        hi: 'धोखाधड़ी वाली साइटें सुरक्षित कैश-ऑन-डिलीवरी की बजाय अग्रिम UPI भुगतान पर ज़ोर देती हैं।',
      },
    },
    {
      nextId: 'guide-fake-helplines',
      reason: {
        en: 'Know how to find real merchant support numbers when resolving order issues.',
        kn: 'ಆರ್ಡರ್ ಸಮಸ್ಯೆಗಳಿಗೆ ನಿಜವಾದ ಗ್ರಾಹಕ ಸೇವಾ ಸಂಖ್ಯೆಯನ್ನು ಹೇಗೆ ಪತ್ತೆಹಚ್ಚುವುದು ತಿಳಿಯಿರಿ.',
        hi: 'ऑर्डर समस्याओं के लिए असली ग्राहक सहायता नंबर खोजना सीखें।',
      },
    },
  ],
};

export function topicToGuideId(topic: string): string {
  switch (topic as QuizTopic) {
    case 'UPI & Online Payment Fraud':
      return 'guide-upi-scams';
    case 'OTP & Password Security':
    case 'Identity Theft':
      return 'guide-otp-fraud';
    case 'Phishing & Email Scams':
    case 'Fake Websites & Suspicious Links':
    case 'Safe Internet Browsing':
      return 'guide-phishing-attacks';
    case 'Banking Fraud':
    case 'Malware & Ransomware':
    case 'Public Wi-Fi Safety':
      return 'guide-banking-fraud';
    case 'Online Shopping Fraud':
      return 'guide-ecommerce-scams';
    case 'Social Media Scams':
    case 'AI-Generated Scams & Deepfakes':
    case 'Cyberbullying & Online Privacy':
      return 'guide-social-media';
    case 'SMS & WhatsApp Scams':
      return 'guide-fake-helplines';
    default:
      return 'guide-phishing-attacks';
  }
}

export function gameCategoryToGuideId(category: GameCategory): string {
  switch (category) {
    case 'phishing_url':
      return 'guide-phishing-attacks';
    case 'otp_fraud':
      return 'guide-otp-fraud';
    case 'fake_job':
      return 'guide-fake-jobs';
    case 'lottery_scam':
      return 'guide-upi-scams';
    case 'real_or_fake':
    default:
      return 'guide-banking-fraud';
  }
}

export function gameCategoryToTopic(category: GameCategory): QuizTopic {
  switch (category) {
    case 'phishing_url':
      return 'Fake Websites & Suspicious Links';
    case 'otp_fraud':
      return 'OTP & Password Security';
    case 'fake_job':
      return 'SMS & WhatsApp Scams';
    case 'lottery_scam':
      return 'UPI & Online Payment Fraud';
    case 'real_or_fake':
    default:
      return 'Banking Fraud';
  }
}

function getGuideInfo(guideId: string, lang: SupportedLanguage): { title: string; category: string } {
  return (
    GUIDE_TITLES[lang]?.[guideId] ||
    GUIDE_TITLES.en[guideId] || { title: guideId, category: 'Cyber Awareness' }
  );
}

/**
 * Picks candidates while de-prioritizing recently shown recommendation IDs so advice stays fresh.
 */
function orderWithAntiRepetition<T extends { recId: string }>(
  items: T[],
  recentRecommendationIds: string[] = []
): T[] {
  if (!recentRecommendationIds.length) return items;
  const recentSet = new Set(recentRecommendationIds);
  const fresh = items.filter((i) => !recentSet.has(i.recId));
  const repeated = items.filter((i) => recentSet.has(i.recId));
  return [...fresh, ...repeated];
}

// ============================================================================
// 1. CYBERSECURITY AWARENESS RECOMMENDATIONS
// ============================================================================
export function recommendAfterAwarenessGuide(params: {
  currentGuideId?: string | null;
  completedGuideIds: string[];
  weakTopics?: string[];
  language: SupportedLanguage;
  recentRecommendationIds?: string[];
}): AwarenessRecommendationResult {
  const {
    currentGuideId,
    completedGuideIds,
    weakTopics = [],
    language,
    recentRecommendationIds = [],
  } = params;

  const completedSet = new Set(completedGuideIds);
  const totalGuides = ALL_GUIDE_IDS.length;
  const completedCount = ALL_GUIDE_IDS.filter((id) => completedSet.has(id)).length;
  const completionPercentage = Math.round((completedCount / totalGuides) * 100);

  const uncompletedIds = ALL_GUIDE_IDS.filter((id) => !completedSet.has(id));

  if (uncompletedIds.length === 0) {
    const msg = {
      en: 'You have completed all 8 core awareness guides! Test your threat-spotting reflexes in Cyber Games or take a Hard Adaptive Quiz.',
      kn: 'ನೀವು ಎಲ್ಲಾ 8 ಜಾಗೃತಿ ಮಾರ್ಗದರ್ಶಿಗಳನ್ನು ಪೂರ್ಣಗೊಳಿಸಿದ್ದೀರಿ! ಈಗ ಸೈಬರ್ ಆಟಗಳು ಅಥವಾ ಕಠಿಣ ಕ್ವಿಜ್ ಮೂಲಕ ನಿಮ್ಮ ಕೌಶಲ್ಯ ಪರೀಕ್ಷಿಸಿ.',
      hi: 'आपने सभी 8 जागरूकता गाइड पूरे कर लिए हैं! अब साइबर गेम्स या कठिन क्विज़ में अपने कौशल का अभ्यास करें।',
    }[language];

    return {
      completedCount,
      totalGuides,
      completionPercentage: 100,
      allCompleted: true,
      nextGuide: null,
      alternativeGuides: [],
      summaryMessage: msg,
      recommendationId: 'awareness-all-complete',
    };
  }

  // Build candidate recommendations prioritized by:
  // (a) related uncompleted guides from currentGuideId, (b) weakTopics match, (c) remaining uncompleted
  const candidates: (GuideRecommendation & { recId: string })[] = [];
  const addedIds = new Set<string>();

  if (currentGuideId && RELATED_GUIDE_GRAPH[currentGuideId]) {
    for (const rel of RELATED_GUIDE_GRAPH[currentGuideId]) {
      if (!completedSet.has(rel.nextId) && rel.nextId !== currentGuideId && !addedIds.has(rel.nextId)) {
        const info = getGuideInfo(rel.nextId, language);
        candidates.push({
          id: rel.nextId,
          title: info.title,
          category: info.category,
          reason: rel.reason[language],
          recId: `guide:${rel.nextId}:from:${currentGuideId}`,
        });
        addedIds.add(rel.nextId);
      }
    }
  }

  for (const wt of weakTopics) {
    const mappedId = topicToGuideId(wt);
    if (!completedSet.has(mappedId) && !addedIds.has(mappedId)) {
      const info = getGuideInfo(mappedId, language);
      const reason = {
        en: `Directly addresses your recorded mistakes in "${wt}".`,
        kn: `ನಿಮ್ಮ "${wt}" ತಪ್ಪುಗಳನ್ನು ಸರಿಪಡಿಸಲು ನೇರವಾಗಿ ಸಹಾಯ ಮಾಡುತ್ತದೆ.`,
        hi: `"${wt}" में आपकी हाल की गलतियों को सुधारने में सीधे मदद करता है।`,
      }[language];
      candidates.push({
        id: mappedId,
        title: info.title,
        category: info.category,
        reason,
        recId: `guide:${mappedId}:weak`,
      });
      addedIds.add(mappedId);
    }
  }

  for (const id of uncompletedIds) {
    if (!addedIds.has(id) && id !== currentGuideId) {
      const info = getGuideInfo(id, language);
      const reason = {
        en: 'Recommended uncompleted essential guide to close your cyber safety knowledge gap.',
        kn: 'ನಿಮ್ಮ ಸೈಬರ್ ಸುರಕ್ಷತಾ ಜ್ಞಾನವನ್ನು ಪೂರ್ಣಗೊಳಿಸಲು ಓದಬೇಕಾದ ಪ್ರಮುಖ ಮಾರ್ಗದರ್ಶಿ.',
        hi: 'आपकी साइबर सुरक्षा समझ को पूरा करने के लिए आवश्यक अपठित गाइड।',
      }[language];
      candidates.push({
        id,
        title: info.title,
        category: info.category,
        reason,
        recId: `guide:${id}:next`,
      });
      addedIds.add(id);
    }
  }

  // Fallback if only currentGuideId itself wasn't marked completed yet
  if (candidates.length === 0 && currentGuideId && !completedSet.has(currentGuideId)) {
    const info = getGuideInfo(currentGuideId, language);
    candidates.push({
      id: currentGuideId,
      title: info.title,
      category: info.category,
      reason: {
        en: 'Finish reading and mark this guide completed to unlock your next tailored module.',
        kn: 'ಮುಂದಿನ ಮಾರ್ಗದರ್ಶಿಯನ್ನು ಅನ್‌ಲಾಕ್ ಮಾಡಲು ಈ ಮಾರ್ಗದರ್ಶಿಯನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ.',
        hi: 'अगला सुझाव पाने के लिए इस गाइड को पूरा चिह्नित करें।',
      }[language],
      recId: `guide:${currentGuideId}:finish`,
    });
  }

  const ordered = orderWithAntiRepetition(candidates, recentRecommendationIds);
  const next = ordered[0] || null;
  const alternatives = ordered.slice(1, 3).map(({ recId: _recId, ...rest }) => rest);
  const nextGuide = next ? { id: next.id, title: next.title, category: next.category, reason: next.reason } : null;

  const summaryMessage = nextGuide
    ? currentGuideId && completedSet.has(currentGuideId)
      ? {
          en: `Next suggested guide after finishing "${getGuideInfo(currentGuideId, language).title}": ${nextGuide.title}.`,
          kn: `"${getGuideInfo(currentGuideId, language).title}" ಮುಗಿಸಿದ ನಂತರ ಮುಂದಿನ ಶಿಫಾರಸು: ${nextGuide.title}.`,
          hi: `"${getGuideInfo(currentGuideId, language).title}" पूरा करने के बाद अगला सुझाया गया विषय: ${nextGuide.title}।`,
        }[language]
      : {
          en: `Recommended next guide (${completedCount}/${totalGuides} completed): ${nextGuide.title}.`,
          kn: `ಮುಂದಿನ ಶಿಫಾರಸು ಮಾರ್ಗದರ್ಶಿ (${completedCount}/${totalGuides} ಪೂರ್ಣಗೊಂಡಿದೆ): ${nextGuide.title}.`,
          hi: `अगला अनुशंसित गाइड (${completedCount}/${totalGuides} पूर्ण): ${nextGuide.title}।`,
        }[language]
    : '';

  return {
    completedCount,
    totalGuides,
    completionPercentage,
    allCompleted: false,
    nextGuide,
    alternativeGuides: alternatives,
    summaryMessage,
    recommendationId: next?.recId || 'awareness-none',
  };
}

// ============================================================================
// 2. ADAPTIVE QUIZ PERFORMANCE ANALYZER
// ============================================================================
export function analyzeQuizPerformanceAndRecommend(params: {
  answers: QuizAnswerRecord[];
  topicStats: Partial<Record<QuizTopic, { answered: number; correct: number }>>;
  completedGuideIds: string[];
  currentDifficulty: QuizDifficulty;
  language: SupportedLanguage;
  recentRecommendationIds?: string[];
}): QuizRecommendationResult {
  const {
    answers,
    topicStats,
    completedGuideIds,
    language,
    recentRecommendationIds = [],
  } = params;

  const completedSet = new Set(completedGuideIds);
  const totalAnswered = answers.length;
  const correctCount = answers.filter((a) => a.isCorrect).length;
  const accuracy = totalAnswered > 0 ? Math.round((correctCount / totalAnswered) * 100) : 0;

  const mistakes: QuizMistakeAnalysis[] = answers
    .filter((a) => !a.isCorrect)
    .map((a) => ({
      questionId: a.questionId,
      topic: a.topic,
      question: a.question,
      selectedOptionText: a.selectedOptionText,
      correctOptionText: a.correctOptionText,
      explanation: a.explanation,
      safetyTip: a.safetyTip,
      redFlags: a.redFlags,
    }));

  const topicEntries = Object.entries(topicStats).filter(
    (entry): entry is [QuizTopic, { answered: number; correct: number }] =>
      Boolean(entry[1] && entry[1].answered > 0)
  );

  const weakTopics = topicEntries
    .filter(([, s]) => s.correct / s.answered < 0.7)
    .sort((a, b) => a[1].correct / a[1].answered - b[1].correct / b[1].answered)
    .map(([topic]) => topic);

  const strongTopics = topicEntries
    .filter(([, s]) => s.correct / s.answered >= 0.75)
    .map(([topic]) => topic);

  // Deduplicate misunderstood concepts from actual wrong answers
  const seenConcepts = new Set<string>();
  const misunderstoodConcepts: QuizRecommendationResult['misunderstoodConcepts'] = [];
  for (const m of mistakes) {
    if (!seenConcepts.has(m.topic)) {
      seenConcepts.add(m.topic);
      misunderstoodConcepts.push({
        topic: m.topic,
        conceptSummary: m.explanation,
        safetyRule: m.safetyTip,
      });
    }
  }

  // Map missed/weak topics to specific Awareness Guides
  const guideCandidates: (GuideRecommendation & { recId: string })[] = [];
  const addedGuideIds = new Set<string>();

  const priorityTopics = weakTopics.length > 0 ? weakTopics : mistakes.map((m) => m.topic);
  for (const topic of priorityTopics) {
    const guideId = topicToGuideId(topic);
    if (!addedGuideIds.has(guideId)) {
      const info = getGuideInfo(guideId, language);
      const isDone = completedSet.has(guideId);
      const reason = {
        en: isDone
          ? `Revisit this guide to reinforce concepts you missed in ${topic}.`
          : `Uncompleted guide directly targeting your mistakes in ${topic}.`,
        kn: isDone
          ? `${topic} ನಲ್ಲಿ ತಪ್ಪಾದ ಅಂಶಗಳನ್ನು ಮತ್ತೆ ದೃಢಪಡಿಸಿಕೊಳ್ಳಲು ಈ ಮಾರ್ಗದರ್ಶಿ ಓದಿ.`
          : `${topic} ತಪ್ಪುಗಳನ್ನು ಸರಿಪಡಿಸಲು ಈ ಅಪೂರ್ಣ ಮಾರ್ಗದರ್ಶಿಯನ್ನು ಓದಿ.`,
        hi: isDone
          ? `${topic} में हुई गलतियों को दोहराकर मजबूत करने के लिए यह गाइड पढ़ें।`
          : `${topic} में आपकी गलतियों को सुधारने के लिए यह अपठित गाइड सीधे मदद करेगा।`,
      }[language];
      guideCandidates.push({
        id: guideId,
        title: info.title,
        category: info.category,
        reason,
        recId: `quiz-guide:${guideId}:${topic}`,
      });
      addedGuideIds.add(guideId);
    }
  }

  // If user made no mistakes, suggest an uncompleted guide to broaden knowledge
  if (guideCandidates.length === 0) {
    const nextUncompleted = ALL_GUIDE_IDS.find((id) => !completedSet.has(id)) || ALL_GUIDE_IDS[0];
    const info = getGuideInfo(nextUncompleted, language);
    guideCandidates.push({
      id: nextUncompleted,
      title: info.title,
      category: info.category,
      reason: {
        en: 'Broaden your expertise by exploring this next cyber awareness module.',
        kn: 'ಹೆಚ್ಚುವರಿ ಸೈಬರ್ ಸುರಕ್ಷತಾ ಕೌಶಲ್ಯಕ್ಕಾಗಿ ಈ ಮುಂದಿನ ಮಾರ್ಗದರ್ಶಿ ಅನ್ವೇಷಿಸಿ.',
        hi: 'अपनी समझ और बढ़ाने के लिए इस अगले साइबर जागरूकता मॉड्यूल को पढ़ें।',
      }[language],
      recId: `quiz-guide:${nextUncompleted}:expand`,
    });
  }

  const orderedGuides = orderWithAntiRepetition(guideCandidates, recentRecommendationIds);
  const recommendedGuides = orderedGuides.slice(0, 2).map(({ recId: _r, ...g }) => g);

  let suggestedNextDifficulty: QuizDifficulty = 'Easy';
  let difficultyMessage = '';
  if (accuracy >= 80 && totalAnswered >= 5) {
    suggestedNextDifficulty = 'Hard';
    difficultyMessage = {
      en: `Strong score (${accuracy}%)! Challenge yourself with Hard-level scenarios and new unattempted topics next.`,
      kn: `ಅತ್ಯುತ್ತಮ ಅಂಕ (${accuracy}%)! ಮುಂದಿನ ಸುತ್ತಿನಲ್ಲಿ ಕಠಿಣ (Hard) ಮಟ್ಟದ ಪ್ರಶ್ನೆಗಳು ಮತ್ತು ಹೊಸ ವಿಷಯಗಳನ್ನು ಪ್ರಯತ್ನಿಸಿ.`,
      hi: `शानदार स्कोर (${accuracy}%)! अगले प्रयास में कठिन (Hard) स्तर के प्रश्नों और नए विषयों की चुनौती लें।`,
    }[language];
  } else if (accuracy >= 55) {
    suggestedNextDifficulty = 'Medium';
    difficultyMessage = {
      en: `Solid progress (${accuracy}%). Practice Medium-level questions after reviewing your missed concepts.`,
      kn: `ಉತ್ತಮ ಪ್ರಗತಿ (${accuracy}%). ತಪ್ಪಾದ ಅಂಶಗಳನ್ನು ಪರಿಶೀಲಿಸಿದ ನಂತರ ಮಧ್ಯಮ (Medium) ಮಟ್ಟದ ಪ್ರಶ್ನೆಗಳನ್ನು ಅಭ್ಯಾಸ ಮಾಡಿ.`,
      hi: `अच्छी प्रगति (${accuracy}%)। गलत हुए विषयों को देखने के बाद मध्यम (Medium) स्तर का अभ्यास जारी रखें।`,
    }[language];
  } else {
    suggestedNextDifficulty = 'Easy';
    difficultyMessage = {
      en: `Focus on Easy-level foundational drills (${accuracy}% accuracy) and review the recommended awareness guide before retrying.`,
      kn: `ಸುಲಭ (Easy) ಮೂಲಭೂತ ಪ್ರಶ್ನೆಗಳತ್ತ ಗಮನಹರಿಸಿ (${accuracy}% ನಿಖರತೆ) ಮತ್ತು ಮರುಪ್ರಯತ್ನಿಸುವ ಮೊದಲು ಮಾರ್ಗದರ್ಶಿ ಓದಿ.`,
      hi: `आसान (Easy) बुनियादी प्रश्नों पर ध्यान दें (${accuracy}% सटीकता) और दोबारा प्रयास से पहले सुझाया गया गाइड पढ़ें।`,
    }[language];
  }

  const allTopics: QuizTopic[] = [
    'Phishing & Email Scams',
    'UPI & Online Payment Fraud',
    'OTP & Password Security',
    'Fake Websites & Suspicious Links',
    'Banking Fraud',
    'SMS & WhatsApp Scams',
    'Online Shopping Fraud',
    'Social Media Scams',
    'Identity Theft',
    'Malware & Ransomware',
    'AI-Generated Scams & Deepfakes',
    'Public Wi-Fi Safety',
    'Cyberbullying & Online Privacy',
    'Safe Internet Browsing',
  ];
  const attemptedSet = new Set(topicEntries.map(([t]) => t));
  const recommendedNextTopic: QuizTopic | null =
    weakTopics[0] || allTopics.find((t) => !attemptedSet.has(t)) || topicEntries[0]?.[0] || null;

  const recItems: { text: string; recId: string }[] = [];
  if (mistakes.length > 0) {
    for (const m of mistakes.slice(0, 2)) {
      recItems.push({
        recId: `quiz-mistake:${m.questionId}`,
        text: {
          en: `In "${m.topic}", you picked "${m.selectedOptionText}" instead of "${m.correctOptionText}". Key rule: ${m.safetyTip}`,
          kn: `"${m.topic}" ನಲ್ಲಿ ನೀವು "${m.correctOptionText}" ಬದಲು "${m.selectedOptionText}" ಆಯ್ಕೆ ಮಾಡಿದ್ದೀರಿ. ಮುಖ್ಯ ನಿಯಮ: ${m.safetyTip}`,
          hi: `"${m.topic}" में आपने "${m.correctOptionText}" की जगह "${m.selectedOptionText}" चुना। मुख्य नियम: ${m.safetyTip}`,
        }[language],
      });
    }
  } else if (totalAnswered > 0) {
    recItems.push({
      recId: 'quiz-perfect-next',
      text: {
        en: `Zero mistakes across ${totalAnswered} questions! Try ${recommendedGuides[0]?.title || 'Cyber Games'} or Hard mode to test trickier social engineering traps.`,
        kn: `${totalAnswered} ಪ್ರಶ್ನೆಗಳಲ್ಲಿ ಶೂನ್ಯ ತಪ್ಪುಗಳು! ಹೆಚ್ಚು ಕಷ್ಟಕರ ಸವಾಲುಗಳಿಗಾಗಿ ${recommendedGuides[0]?.title || 'ಸೈಬರ್ ಆಟಗಳು'} ಅಥವಾ Hard ಮಟ್ಟ ಪ್ರಯತ್ನಿಸಿ.`,
        hi: `${totalAnswered} प्रश्नों में कोई गलती नहीं! अधिक जटिल साइबर जाल परखने के लिए ${recommendedGuides[0]?.title || 'साइबर गेम्स'} या Hard स्तर आज़माएं।`,
      }[language],
    });
  }

  if (recommendedGuides[0]) {
    recItems.push({
      recId: `quiz-study:${recommendedGuides[0].id}`,
      text: {
        en: `Recommended study module: "${recommendedGuides[0].title}" — ${recommendedGuides[0].reason}`,
        kn: `ಶಿಫಾರಸು ಮಾಡಿದ ಅಧ್ಯಯನ ಮಾರ್ಗದರ್ಶಿ: "${recommendedGuides[0].title}" — ${recommendedGuides[0].reason}`,
        hi: `सुझाया गया अध्ययन मॉड्यूल: "${recommendedGuides[0].title}" — ${recommendedGuides[0].reason}`,
      }[language],
    });
  }

  const orderedRecs = orderWithAntiRepetition(recItems, recentRecommendationIds);

  return {
    totalAnswered,
    correctCount,
    accuracy,
    mistakes,
    misunderstoodConcepts,
    weakTopics,
    strongTopics,
    recommendedGuides,
    recommendedNextTopic,
    suggestedNextDifficulty,
    difficultyMessage,
    actionableRecommendations: orderedRecs.map((r) => r.text),
    recommendationIds: orderedRecs.map((r) => r.recId),
  };
}

// ============================================================================
// 3. CYBER GAMES PERFORMANCE FEEDBACK ENGINE
// ============================================================================
export function recommendAfterGameDecision(params: {
  scenario: GameScenario;
  isCorrect: boolean;
  elapsedMs: number;
  sessionAttempts: GameAttemptRecord[];
  completedGuideIds: string[];
  language: SupportedLanguage;
  recentRecommendationIds?: string[];
}): GameDecisionFeedback {
  const {
    scenario,
    isCorrect,
    elapsedMs,
    sessionAttempts,
    completedGuideIds,
    language,
    recentRecommendationIds = [],
  } = params;

  const speedRating: GameDecisionFeedback['speedRating'] =
    elapsedMs < 5000 ? 'fast' : elapsedMs <= 15000 ? 'steady' : 'careful';

  const catAttempts = sessionAttempts.filter((a) => a.category === scenario.category);
  const catCorrect = catAttempts.filter((a) => a.isCorrect).length;
  const categoryAccuracy = catAttempts.length > 0 ? Math.round((catCorrect / catAttempts.length) * 100) : isCorrect ? 100 : 0;

  const missedSigns = isCorrect ? [] : scenario.indicators;
  const guideId = gameCategoryToGuideId(scenario.category);
  const guideInfo = getGuideInfo(guideId, language);

  let mistakeExplanation: string | null = null;
  if (!isCorrect) {
    if (scenario.isScam) {
      mistakeExplanation = {
        en: `You marked "${scenario.title}" as Safe, but it is a scam (${scenario.categoryTitle}). Notice these missed warning signs: ${scenario.indicators.slice(0, 2).join(' ')}`,
        kn: `ನೀವು "${scenario.title}" ಅನ್ನು ಸುರಕ್ಷಿತ ಎಂದು ಗುರುತಿಸಿದ್ದೀರಿ, ಆದರೆ ಇದು ವಂಚನೆಯಾಗಿದೆ (${scenario.categoryTitle}). ನೀವು ಗಮನಿಸದ ಎಚ್ಚರಿಕೆ ಚಿಹ್ನೆಗಳು: ${scenario.indicators.slice(0, 2).join(' ')}`,
        hi: `आपने "${scenario.title}" को सुरक्षित माना, जबकि यह एक स्कैम है (${scenario.categoryTitle})। आपसे छूटे चेतावनी संकेत: ${scenario.indicators.slice(0, 2).join(' ')}`,
      }[language];
    } else {
      mistakeExplanation = {
        en: `You flagged "${scenario.title}" as a Scam, even though it is legitimate. Check verified sender & no-fee clues: ${scenario.indicators.slice(0, 2).join(' ')}`,
        kn: `"${scenario.title}" ನಿಜವಾದ ಸಂದೇಶವಾಗಿದ್ದರೂ ನೀವು ಅದನ್ನು ವಂಚನೆ ಎಂದು ಗುರುತಿಸಿದ್ದೀರಿ. ಅಧಿಕೃತ ಡೊಮೇನ್ ಚಿಹ್ನೆಗಳನ್ನು ಗಮನಿಸಿ: ${scenario.indicators.slice(0, 2).join(' ')}`,
        hi: `"${scenario.title}" असली संदेश है, फिर भी आपने इसे स्कैम चुना। आधिकारिक डोमेन और शून्य-शुल्क संकेतों को ध्यान से देखें: ${scenario.indicators.slice(0, 2).join(' ')}`,
      }[language];
    }
  }

  // Decide next step based on category accuracy + speed
  const allCategories: GameCategory[] = ['phishing_url', 'otp_fraud', 'fake_job', 'lottery_scam', 'real_or_fake'];
  const otherUnmasteredCat =
    allCategories.find((cat) => {
      if (cat === scenario.category) return false;
      const attempts = sessionAttempts.filter((a) => a.category === cat);
      if (attempts.length === 0) return true;
      const acc = attempts.filter((a) => a.isCorrect).length / attempts.length;
      return acc < 0.8;
    }) || null;

  let suggestedNextAction: GameDecisionFeedback['suggestedNextAction'] = 'continue_category';
  let suggestedNextCategory: GameCategory | null = null;

  if (!isCorrect) {
    suggestedNextAction = 'review_guide';
  } else if (categoryAccuracy >= 80 && catAttempts.length >= 1 && otherUnmasteredCat) {
    suggestedNextAction = 'harder_challenge';
    suggestedNextCategory = otherUnmasteredCat;
  }

  const headline = isCorrect
    ? speedRating === 'fast'
      ? {
          en: `Sharp & Fast Spot (${Math.max(1, Math.round(elapsedMs / 1000))}s)!`,
          kn: `ವೇಗವಾದ ಮತ್ತು ನಿಖರ ಗುರುತಿಸುವಿಕೆ (${Math.max(1, Math.round(elapsedMs / 1000))} ಸೆ.)!`,
          hi: `तेज़ और सटीक पहचान (${Math.max(1, Math.round(elapsedMs / 1000))} सेकंड)!`,
        }[language]
      : {
          en: 'Accurate Threat Assessment!',
          kn: 'ನಿಖರವಾದ ಬೆದರಿಕೆ ಮೌಲ್ಯಮಾಪನ!',
          hi: 'सटीक खतरा पहचान!',
        }[language]
    : speedRating === 'fast'
    ? {
        en: 'Too Fast — Check Sender & Domain Clues First!',
        kn: 'ತುಂಬಾ ವೇಗದ ನಿರ್ಧಾರ — ಮೊದಲು ಕಳುಹಿಸಿದವರು ಮತ್ತು ಲಿಂಕ್ ಪರಿಶೀಲಿಸಿ!',
        hi: 'बहुत जल्दबाज़ी — पहले प्रेषक और लिंक के संकेत जांचें!',
      }[language]
    : {
        en: 'Missed Key Red Flags in This Scenario',
        kn: 'ಈ ಸನ್ನಿವೇಶದ ಪ್ರಮುಖ ಎಚ್ಚರಿಕೆ ಚಿಹ್ನೆಗಳನ್ನು ತಪ್ಪಿಸಿದ್ದೀರಿ',
        hi: 'इस परिदृश्य के मुख्य चेतावनी संकेत छूट गए',
      }[language];

  const feedbackMessage = !isCorrect
    ? {
        en: `Review "${guideInfo.title}" before trying another ${scenario.categoryTitle} challenge—pay special attention to ${scenario.indicators[0] || 'sender domain authenticity'}.`,
        kn: `ಮತ್ತೊಂದು ${scenario.categoryTitle} ಸವಾಲಿಗೆ ಮೊದಲು "${guideInfo.title}" ಮಾರ್ಗದರ್ಶಿಯನ್ನು ಓದಿ—${scenario.indicators[0] || 'ಕಳುಹಿಸಿದವರ ವಿವರ'} ಗಮನಿಸಿ.`,
        hi: `अगली ${scenario.categoryTitle} चुनौती से पहले "${guideInfo.title}" गाइड देखें—विशेषकर ${scenario.indicators[0] || 'प्रेषक और डोमेन'} पर ध्यान दें।`,
      }[language]
    : suggestedNextAction === 'harder_challenge'
    ? {
        en: `Great accuracy (${categoryAccuracy}%) in ${scenario.categoryTitle}! Try a new challenge category or take a Medium/Hard Adaptive Quiz next.`,
        kn: `${scenario.categoryTitle} ನಲ್ಲಿ ಉತ್ತಮ ನಿಖರತೆ (${categoryAccuracy}%)! ಮುಂದೆ ಹೊಸ ಆಟದ ವರ್ಗ ಅಥವಾ ಅಡಾಪ್ಟಿವ್ ಕ್ವಿಜ್ ಪ್ರಯತ್ನಿಸಿ.`,
        hi: `${scenario.categoryTitle} में बेहतरीन सटीकता (${categoryAccuracy}%)! आगे नई श्रेणी आज़माएं या एडैप्टिव क्विज़ में कठिन स्तर चुनें।`,
      }[language]
    : {
        en: `Good decision! Keep inspecting sender domains and payment requests carefully across upcoming scenarios.`,
        kn: `ಒಳ್ಳೆಯ ನಿರ್ಧಾರ! ಮುಂದಿನ ಸನ್ನಿವೇಶಗಳಲ್ಲೂ ಡೊಮೇನ್ ಮತ್ತು ಪಾವತಿ ವಿನಂತಿಗಳನ್ನು ಎಚ್ಚರಿಕೆಯಿಂದ ಪರಿಶೀಲಿಸಿ.`,
        hi: `सही निर्णय! आगे के परिदृश्यों में भी प्रेषक डोमेन और भुगतान अनुरोधों को सावधानी से जांचते रहें।`,
      }[language];

  const guideReason = completedGuideIds.includes(guideId)
    ? {
        en: `Revisit ${guideInfo.title} to sharpen your detection in this game category.`,
        kn: `ಈ ಆಟದ ವರ್ಗದಲ್ಲಿ ನಿಖರತೆ ಹೆಚ್ಚಿಸಲು ${guideInfo.title} ಪುನಃ ಓದಿ.`,
        hi: `इस गेम श्रेणी में पहचान तेज करने के लिए ${guideInfo.title} दोबारा देखें।`,
      }[language]
    : {
        en: `Recommended guide matching ${scenario.categoryTitle}.`,
        kn: `${scenario.categoryTitle} ಗೆ ಹೊಂದಿಕೆಯಾಗುವ ಶಿಫಾರಸು ಮಾರ್ಗದರ್ಶಿ.`,
        hi: `${scenario.categoryTitle} से संबंधित अनुशंसित गाइड।`,
      }[language];

  const recId = `game:${scenario.id}:${isCorrect ? 'win' : 'miss'}:${speedRating}`;
  void orderWithAntiRepetition([{ recId }], recentRecommendationIds);

  return {
    isCorrect,
    speedRating,
    headline,
    mistakeExplanation,
    missedSigns,
    categoryAccuracy,
    categoryAttempts: catAttempts.length,
    suggestedNextAction,
    suggestedNextCategory,
    relatedGuide: {
      id: guideId,
      title: guideInfo.title,
      category: guideInfo.category,
      reason: guideReason,
    },
    feedbackMessage,
    recommendationId: recId,
  };
}

// ============================================================================
// 4. DASHBOARD UNIFIED PERSONALIZED RECOMMENDATION ENGINE
// ============================================================================
export function buildDashboardRecommendations(params: {
  user: UserProfile | null;
  scanHistory: ScamScanResult[];
  completedGuideIds: string[];
  gameHistory: GameAttemptRecord[];
  quizHistory: QuizAnswerRecord[];
  language: SupportedLanguage;
  recentRecommendationIds?: string[];
}): DashboardRecommendationSummary {
  const {
    user,
    scanHistory,
    completedGuideIds,
    gameHistory,
    quizHistory,
    language,
    recentRecommendationIds = [],
  } = params;

  const awarenessTotal = ALL_GUIDE_IDS.length;
  const awarenessCompleted = ALL_GUIDE_IDS.filter((id) => completedGuideIds.includes(id)).length;
  const awarenessPercent = Math.round((awarenessCompleted / awarenessTotal) * 100);

  const quizQuestionsAnswered = Math.max(user?.stats.totalQuestionsAnswered || 0, quizHistory.length);
  const quizCorrectFromHistory = quizHistory.filter((q) => q.isCorrect).length;
  const quizAccuracy =
    quizHistory.length > 0
      ? Math.round((quizCorrectFromHistory / quizHistory.length) * 100)
      : user?.stats.totalQuestionsAnswered
      ? user.stats.accuracyPercentage
      : 0;

  const gamesPlayed = gameHistory.length;
  const gamesCorrect = gameHistory.filter((g) => g.isCorrect).length;
  const gamesAccuracy = gamesPlayed > 0 ? Math.round((gamesCorrect / gamesPlayed) * 100) : 0;

  const scamsScanned = Math.max(scanHistory.length, user?.stats.scamsScanned || 0);

  const hasSufficientActivity =
    quizQuestionsAnswered > 0 || scamsScanned > 0 || awarenessCompleted > 0 || gamesPlayed > 0;

  if (!hasSufficientActivity) {
    const starterGuide = getGuideInfo('guide-phishing-attacks', language);
    return {
      hasSufficientActivity: false,
      strongestSkills: [],
      areasToImprove: [],
      recommendedNextTopic: starterGuide.title,
      recommendedNextGuide: {
        id: 'guide-phishing-attacks',
        title: starterGuide.title,
        category: starterGuide.category,
        reason: {
          en: 'Start here to learn how fake links, OTP traps, and lookalike messages work.',
          kn: 'ನಕಲಿ ಲಿಂಕ್‌ಗಳು ಮತ್ತು OTP ಬಲೆಗಳನ್ನು ಗುರುತಿಸಲು ಇಲ್ಲಿಂದ ಪ್ರಾರಂಭಿಸಿ.',
          hi: 'नकली लिंक और OTP जाल को पहचानना सीखने के लिए यहाँ से शुरू करें।',
        }[language],
      },
      suggestedQuizDifficulty: 'Easy',
      learningProgress: {
        awarenessCompleted: 0,
        awarenessTotal,
        awarenessPercent: 0,
        quizQuestionsAnswered: 0,
        quizAccuracy: 0,
        gamesPlayed: 0,
        gamesAccuracy: 0,
        scamsScanned: 0,
      },
      personalizedRecommendations: {
        en: [
          'Not enough personal activity recorded yet. Start with these general cyber safety steps:',
          'Check any suspicious SMS, WhatsApp forward, or URL in the AI Scam Checker before clicking.',
          'Read "Phishing Links & Lookalike Sites" or attempt your first 10-question Adaptive Quiz to unlock tailored feedback.',
        ],
        kn: [
          'ವೈಯಕ್ತಿಕ ಶಿಫಾರಸುಗಳಿಗೆ ಇನ್ನೂ ಸಾಕಷ್ಟು ಚಟುವಟಿಕೆ ದಾಖಲಾಗಿಲ್ಲ. ಈ ಸಾಮಾನ್ಯ ಸುರಕ್ಷತಾ ಹಂತಗಳಿಂದ ಪ್ರಾರಂಭಿಸಿ:',
          'ಯಾವುದೇ ಅನುಮಾನಾಸ್ಪದ SMS, WhatsApp ಸಂದೇಶ ಅಥವಾ ಲಿಂಕ್ ಅನ್ನು AI ಸ್ಕ್ಯಾಮ್ ಪರೀಕ್ಷಕದಲ್ಲಿ ಪರಿಶೀಲಿಸಿ.',
          'ವೈಯಕ್ತಿಕ ವಿಶ್ಲೇಷಣೆ ಪಡೆಯಲು ಜಾಗೃತಿ ಮಾರ್ಗದರ್ಶಿ ಓದಿ ಅಥವಾ ನಿಮ್ಮ ಮೊದಲ ಅಡಾಪ್ಟಿವ್ ಕ್ವಿಜ್ ತೆಗೆದುಕೊಳ್ಳಿ.',
        ],
        hi: [
          'व्यक्तिगत सुझावों के लिए अभी पर्याप्त गतिविधि दर्ज नहीं है। इन सामान्य सुरक्षा कदमों से शुरुआत करें:',
          'किसी भी संदिग्ध SMS, WhatsApp संदेश या लिंक पर क्लिक करने से पहले AI स्कैम चेकर में जांचें।',
          'व्यक्तिगत विश्लेषण अनलॉक करने के लिए जागरूकता गाइड पढ़ें या अपना पहला एडैप्टिव क्विज़ पूरा करें।',
        ],
      }[language],
      recentScamPatternNote: null,
      recommendationIds: ['dashboard-insufficient-activity'],
    };
  }

  // Derive strongest skills and areas to improve strictly from real recorded metrics
  const topicAggregate: Record<string, { answered: number; correct: number }> = {};
  for (const q of quizHistory) {
    if (!topicAggregate[q.topic]) topicAggregate[q.topic] = { answered: 0, correct: 0 };
    topicAggregate[q.topic].answered += 1;
    if (q.isCorrect) topicAggregate[q.topic].correct += 1;
  }

  const strongSet = new Set<string>(user?.strongTopics || []);
  const weakSet = new Set<string>(user?.weakTopics || []);

  Object.entries(topicAggregate).forEach(([topic, s]) => {
    const acc = (s.correct / s.answered) * 100;
    if (acc >= 75) {
      strongSet.add(topic);
      weakSet.delete(topic);
    } else if (acc < 70) {
      weakSet.add(topic);
      strongSet.delete(topic);
    }
  });

  // Factor in game category performance
  const gameByCat: Partial<Record<GameCategory, { total: number; correct: number }>> = {};
  for (const g of gameHistory) {
    const entry = gameByCat[g.category] || { total: 0, correct: 0 };
    entry.total += 1;
    if (g.isCorrect) entry.correct += 1;
    gameByCat[g.category] = entry;
  }
  Object.entries(gameByCat).forEach(([cat, stats]) => {
    if (!stats || stats.total === 0) return;
    const mappedTopic = gameCategoryToTopic(cat as GameCategory);
    const acc = (stats.correct / stats.total) * 100;
    if (acc < 65) {
      weakSet.add(mappedTopic);
    } else if (acc >= 80 && stats.total >= 2) {
      strongSet.add(mappedTopic);
    }
  });

  // Factor in recent high-risk scams scanned by the user
  let recentScamPatternNote: string | null = null;
  let scamMappedGuideId: string | null = null;
  const highRiskScan = scanHistory.find((s) => s.riskLevel === 'High Risk' || s.riskLevel === 'Medium Risk');
  if (highRiskScan) {
    scamMappedGuideId = highRiskScan.recommendationDetails?.relatedGuideId || null;
    const catLabel = highRiskScan.messageCategory || highRiskScan.contentType;
    recentScamPatternNote = {
      en: `You recently analyzed a ${highRiskScan.riskLevel} ${catLabel} threat (score ${highRiskScan.riskScore}/100).`,
      kn: `ನೀವು ಇತ್ತೀಚೆಗೆ ${highRiskScan.riskLevel} (${catLabel}, ಅಂಕ ${highRiskScan.riskScore}/100) ಸಂದೇಶವನ್ನು ವಿಶ್ಲೇಷಿಸಿದ್ದೀರಿ.`,
      hi: `आपने हाल ही में एक ${highRiskScan.riskLevel} ${catLabel} संदेश (स्कोर ${highRiskScan.riskScore}/100) का विश्लेषण किया है।`,
    }[language];
  }

  const weakList = Array.from(weakSet);
  const strongList = Array.from(strongSet);

  // Recommend next awareness guide prioritizing weak area -> recent high-risk scan -> next uncompleted
  const nextAwareness = recommendAfterAwarenessGuide({
    currentGuideId: scamMappedGuideId,
    completedGuideIds,
    weakTopics: weakList,
    language,
    recentRecommendationIds,
  });

  const suggestedQuizDifficulty: QuizDifficulty =
    quizQuestionsAnswered === 0
      ? 'Easy'
      : quizAccuracy >= 80
      ? 'Hard'
      : quizAccuracy >= 55
      ? 'Medium'
      : 'Easy';

  const recommendedNextTopic =
    weakList[0] ||
    nextAwareness.nextGuide?.title ||
    (language === 'kn' ? 'ಅಡಾಪ್ಟಿವ್ ಸೈಬರ್ ಕ್ವಿಜ್' : language === 'hi' ? 'एडैप्टिव साइबर क्विज़' : 'Adaptive Cyber Quiz');

  const candidates: { recId: string; text: string }[] = [];

  if (weakList.length > 0) {
    candidates.push({
      recId: `dash-weak:${weakList[0]}`,
      text: {
        en: `Focus area: "${weakList[0]}" showed mistakes in your recorded sessions. Review its guide before your next quiz.`,
        kn: `ಗಮನಹರಿಸಬೇಕಾದ ವಿಷಯ: ನಿಮ್ಮ ಚಟುವಟಿಕೆಯಲ್ಲಿ "${weakList[0]}" ನಲ್ಲಿ ತಪ್ಪುಗಳು ಕಂಡುಬಂದಿವೆ. ಮುಂದಿನ ಕ್ವಿಜ್ ಮೊದಲು ಮಾರ್ಗದರ್ಶಿ ಓದಿ.`,
        hi: `सुधार क्षेत्र: आपके रिकॉर्ड किए गए सत्रों में "${weakList[0]}" में गलतियाँ मिली हैं—अगले क्विज़ से पहले इसका गाइड पढ़ें।`,
      }[language],
    });
  }

  if (nextAwareness.nextGuide) {
    candidates.push({
      recId: `dash-guide:${nextAwareness.nextGuide.id}`,
      text: {
        en: `Recommended next module (${awarenessCompleted}/${awarenessTotal} guides completed): "${nextAwareness.nextGuide.title}" — ${nextAwareness.nextGuide.reason}`,
        kn: `ಮುಂದಿನ ಶಿಫಾರಸು ಮಾರ್ಗದರ್ಶಿ (${awarenessCompleted}/${awarenessTotal} ಪೂರ್ಣ): "${nextAwareness.nextGuide.title}" — ${nextAwareness.nextGuide.reason}`,
        hi: `अगला सुझाया गया मॉड्यूल (${awarenessCompleted}/${awarenessTotal} पूर्ण): "${nextAwareness.nextGuide.title}" — ${nextAwareness.nextGuide.reason}`,
      }[language],
    });
  }

  if (quizQuestionsAnswered > 0) {
    candidates.push({
      recId: `dash-quiz-diff:${suggestedQuizDifficulty}`,
      text: {
        en: `Based on your ${quizAccuracy}% quiz accuracy (${quizQuestionsAnswered} questions), try ${suggestedQuizDifficulty}-level questions next.`,
        kn: `ನಿಮ್ಮ ${quizAccuracy}% ಕ್ವಿಜ್ ನಿಖರತೆಯ (${quizQuestionsAnswered} ಪ್ರಶ್ನೆಗಳು) ಆಧಾರದ ಮೇಲೆ ಮುಂದೆ ${suggestedQuizDifficulty} ಮಟ್ಟ ಪ್ರಯತ್ನಿಸಿ.`,
        hi: `आपकी ${quizAccuracy}% क्विज़ सटीकता (${quizQuestionsAnswered} प्रश्न) के आधार पर आगे ${suggestedQuizDifficulty} स्तर के प्रश्न आज़माएं।`,
      }[language],
    });
  } else {
    candidates.push({
      recId: 'dash-start-quiz',
      text: {
        en: 'You have not attempted the Adaptive Quiz yet—complete 10 questions to measure your baseline accuracy.',
        kn: 'ನೀವು ಇನ್ನೂ ಅಡಾಪ್ಟಿವ್ ಕ್ವಿಜ್ ತೆಗೆದುಕೊಂಡಿಲ್ಲ—ನಿಮ್ಮ ಸಾಮರ್ಥ್ಯ ಅಳೆಯಲು 10 ಪ್ರಶ್ನೆಗಳನ್ನು ಪ್ರಯತ್ನಿಸಿ.',
        hi: 'आपने अभी तक एडैप्टिव क्विज़ नहीं दिया है—अपनी सटीकता जांचने के लिए 10 प्रश्न हल करें।',
      }[language],
    });
  }

  if (gamesPlayed > 0) {
    candidates.push({
      recId: `dash-games:${gamesAccuracy}`,
      text: {
        en: `Cyber Games performance: ${gamesCorrect}/${gamesPlayed} scenarios correct (${gamesAccuracy}%). ${
          gamesAccuracy >= 80
            ? 'Great reflexes—try the remaining unplayed scenario categories!'
            : 'Take a moment to verify sender domains before choosing in Cyber Games.'
        }`,
        kn: `ಸೈಬರ್ ಆಟಗಳ ಪ್ರದರ್ಶನ: ${gamesCorrect}/${gamesPlayed} ಸನ್ನಿವೇಶಗಳು ಸರಿ (${gamesAccuracy}%). ${
          gamesAccuracy >= 80
            ? 'ಅತ್ಯುತ್ತಮ! ಉಳಿದ ವರ್ಗಗಳ ಸವಾಲುಗಳನ್ನು ಪ್ರಯತ್ನಿಸಿ.'
            : 'ಆಯ್ಕೆ ಮಾಡುವ ಮೊದಲು ಕಳುಹಿಸಿದವರ ಡೊಮೇನ್ ಪರಿಶೀಲಿಸಲು ಸಮಯ ತೆಗೆದುಕೊಳ್ಳಿ.'
        }`,
        hi: `साइबर गेम्स प्रदर्शन: ${gamesCorrect}/${gamesPlayed} परिदृश्य सही (${gamesAccuracy}%)। ${
          gamesAccuracy >= 80
            ? 'बहुत बढ़िया—अन्य श्रेणियों की चुनौतियाँ भी आज़माएं!'
            : 'निर्णय लेने से पहले प्रेषक और डोमेन संकेतों को ध्यान से देखें।'
        }`,
      }[language],
    });
  }

  if (recentScamPatternNote) {
    candidates.push({
      recId: `dash-scan:${highRiskScan?.id || 'recent'}`,
      text: recentScamPatternNote,
    });
  }

  const ordered = orderWithAntiRepetition(candidates, recentRecommendationIds);

  return {
    hasSufficientActivity: true,
    strongestSkills: strongList,
    areasToImprove: weakList,
    recommendedNextTopic,
    recommendedNextGuide: nextAwareness.nextGuide,
    suggestedQuizDifficulty,
    learningProgress: {
      awarenessCompleted,
      awarenessTotal,
      awarenessPercent,
      quizQuestionsAnswered,
      quizAccuracy,
      gamesPlayed,
      gamesAccuracy,
      scamsScanned,
    },
    personalizedRecommendations: ordered.map((c) => c.text).slice(0, 4),
    recentScamPatternNote,
    recommendationIds: ordered.map((c) => c.recId),
  };
}
