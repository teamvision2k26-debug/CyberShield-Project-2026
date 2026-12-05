import type { SupportedLanguage, RiskLevel, QuizDifficulty, QuizQuestionFormat } from '../types';

export interface LanguageOption {
  code: SupportedLanguage;
  nativeName: string;
  englishName: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', nativeName: 'English', englishName: 'English' },
  { code: 'kn', nativeName: 'ಕನ್ನಡ', englishName: 'Kannada' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi' },
];

export interface TranslationDictionary {
  common: {
    brandPrefix: string;
    brandSuffix: string;
    languageLabel: string;
    close: string;
    cancel: string;
    done: string;
    dial1930: string;
  };
  nav: {
    home: string;
    scanner: string;
    safety: string;
    games: string;
    quiz: string;
    dashboard: string;
    login: string;
    loginRegister: string;
    profilePrefix: string;
    toggleMenu: string;
  };
  footer: {
    mission: string;
    platformHeading: string;
    scamChecker: string;
    awareness: string;
    games: string;
    quiz: string;
    dashboard: string;
    infoHeading: string;
    about: string;
    contact: string;
    privacy: string;
    portal: string;
    fraudTitle: string;
    fraudDesc: string;
    dialHelpline: string;
    copyright: string;
    rights: string;
    advisoryNote: string;
  };
  home: {
    welcomePrefix: string;
    welcomeBrand: string;
    welcomeSuffix: string;
    heroLine1: string;
    heroLine2: string;
    heroSubtitle: string;
    ctaScan: string;
    ctaLearn: string;
    card1Title: string;
    card1Desc: string;
    card1Btn: string;
    card2Title: string;
    card2Desc: string;
    card2Btn: string;
    card3Title: string;
    card3Desc: string;
    card3Btn: string;
    card4Title: string;
    card4Desc: string;
    card4Btn: string;
    dashCardTitle: string;
    dashCardDesc: string;
    dashCardBtn: string;
    profileCardTitle: string;
    profileCardDesc: string;
    profileCardBtn: string;
    featureGames: string;
    featureDashboard: string;
    featureProfile: string;
  };
  scanner: {
    badge: string;
    title: string;
    subtitle: string;
    formatLabel: string;
    formatSMS: string;
    formatWhatsApp: string;
    formatEmail: string;
    formatURL: string;
    loadSamplesLabel: string;
    senderLabel: string;
    senderOptional: string;
    senderPlaceholder: string;
    pasteLabel: string;
    charsSuffix: string;
    urlPlaceholder: string;
    textPlaceholder: string;
    emptyError: string;
    genericError: string;
    resetForm: string;
    analyseBtn: string;
    scanningBtn: string;
    step1: string;
    step2: string;
    step3: string;
    stepDefault: string;
    riskClassification: string;
    scoreLabel: string;
    copyReport: string;
    copied: string;
    safeLabel: string;
    threatIndexLabel: string;
    criticalLabel: string;
    warningSignsHeading: string;
    flaggedKeywordsHeading: string;
    aiAnalysisHeading: string;
    safetyActionsHeading: string;
    disclaimerPrefix: string;
    disclaimerSuffix: string;
    reportHeader: string;
    reportRisk: string;
    reportScore: string;
    reportCategory: string;
    reportWarnings: string;
    reportExplanation: string;
    reportActions: string;
    reportDisclaimer: string;
    confidenceLabel: string;
    categoryLabel: string;
    urlStatusLabel: string;
    notVerifiedSafeNote: string;
    detailedRiskLevels: Record<string, string>;
    immediateActionLabel: string;
    precautionsHeading: string;
    learnRelatedGuideBtn: string;
  };
  riskLevels: Record<RiskLevel, string>;
  safety: {
    badge: string;
    title: string;
    subtitle: string;
    searchPlaceholder: string;
    allGuides: string;
    categories: Record<string, string>;
    howItWorksTitle: string;
    redFlagsTitle: string;
    protectionRulesTitle: string;
    emergencyTitle: string;
    emergencyHelplineLabel: string;
    noMatchesPrefix: string;
    clearFilters: string;
    progressLabel: string;
    completedBadge: string;
    markCompletedBtn: string;
    recommendedNextTitle: string;
    openGuideBtn: string;
    otherRecommendedLabel: string;
    testKnowledgeBtn: string;
  };
  quiz: {
    badge: string;
    title: string;
    subtitle: string;
    progressLabel: string;
    questionProgress: string; // "Question {current} of {total}"
    accuracyLabel: string;
    adaptiveLevelLabel: string;
    reinforcingLabel: string;
    difficultyLabel: string;
    difficulties: Record<QuizDifficulty, string>;
    formats: Record<QuizQuestionFormat, string>;
    topics: Record<string, string>;
    confirmBtn: string;
    nextBtn: string;
    viewResultsBtn: string;
    correctBanner: string;
    incorrectBanner: string; // "Incorrect. The correct answer was ({letter})."
    explanationHeading: string;
    redFlagsHeading: string;
    ruleOfThumb: string;
    completeTitle: string;
    completeSubtitle: string;
    totalScore: string;
    answeredQuestions: string;
    overallAccuracy: string;
    threatRecognition: string;
    readinessTier: string;
    adaptiveClassification: string;
    tierGuardian: string;
    tierDefender: string;
    tierReinforcement: string;
    masteryBreakdown: string;
    attemptedSummary: string; // "{correct} correct of {answered} attempted"
    weakArea: string;
    mastered: string;
    roadmapTitle: string;
    weakIntroPrefix: string;
    weakIntroSuffix: string;
    topicAdvice: Record<string, string>;
    excellentFeedback: string;
    studyGuidesBtn: string;
    viewDashboardBtn: string;
    retakeBtn: string;
    scanMessageBtn: string;
    mistakesReviewTitle: string;
    yourAnswerLabel: string;
    correctAnswerLabel: string;
    misunderstoodTitle: string;
    suggestedDifficultyLabel: string;
    recommendedNextTopicLabel: string;
    suggestedGuidesTitle: string;
    whyWrongPrefix: string;
  };
  games: {
    badge: string;
    title: string;
    subtitle: string;
    tabAll: string;
    tabRealOrFake: string;
    tabPhishingUrl: string;
    tabFakeJob: string;
    tabLottery: string;
    tabOtp: string;
    challengeLabel: string;
    scoreLabel: string;
    streakLabel: string;
    resetSession: string;
    senderHeaderLabel: string;
    payloadHeading: string;
    choiceLegit: string;
    choiceScam: string;
    correctTitle: string;
    incorrectTitle: string;
    classifiedPrefix: string;
    classifiedScam: string;
    classifiedLegit: string;
    indicatorsHeading: string;
    whyHappensPrefix: string;
    recommendedActionPrefix: string;
    nextChallenge: string;
    personalizedCoachTitle: string;
    categoryAccuracyLabel: string;
    tryHarderBtn: string;
    reviewGuideBtn: string;
  };
  dashboard: {
    defaultUser: string;
    firestoreSynced: string;
    localSessionBtn: string;
    signOut: string;
    metricsBadge: string;
    kpiQuizzes: string;
    kpiQuizzesSub: string;
    kpiQuestions: string;
    kpiQuestionsSub: string; // "{count} answered correctly"
    kpiAccuracy: string;
    kpiAccuracySub: string;
    kpiScans: string;
    kpiScansSub: string;
    weakAreasTitle: string;
    weakAreasDesc: string;
    targetedDrill: string;
    noWeaknessesTitle: string;
    noWeaknessesDesc: string;
    strengthsTitle: string;
    strengthsDesc: string;
    verifiedBadge: string;
    noStrengthsDesc: string;
    historyTitle: string;
    historySubtitle: string;
    filterAll: string;
    filterHigh: string;
    filterMedium: string;
    filterLow: string;
    filterNoRisk: string;
    newScan: string;
    senderPrefix: string;
    viewFullReport: string;
    emptyTitle: string;
    emptyDesc: string;
    scanFirstBtn: string;
    modalTitleSuffix: string;
    rawPayloadLabel: string;
    riskAssessmentLabel: string;
    scorePrefix: string;
    recommendedActionsLabel: string;
    readinessLabels: Record<string, string>;
    recEngineTitle: string;
    insufficientDataBadge: string;
    recommendedNextTopicLabel: string;
    suggestedQuizLevelLabel: string;
    learningProgressLabel: string;
    awarenessProgressLabel: string;
    gamesProgressLabel: string;
    openRecommendedGuideBtn: string;
    startRecommendedQuizBtn: string;
    insufficientWeakTitle: string;
  };
  auth: {
    signInTitle: string;
    registerTitle: string;
    subtitle: string;
    firebaseBannerTitle: string;
    firebaseBannerDesc: string;
    startLocalBtn: string;
    setupGuideBtn: string;
    signInTab: string;
    registerTab: string;
    displayNameLabel: string;
    displayNamePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    confirmPasswordLabel: string;
    strengthPrefix: string;
    charsSuffix: string;
    strengthNone: string;
    strengthWeak: string;
    strengthModerate: string;
    strengthStrong: string;
    authenticatingBtn: string;
    signInSubmit: string;
    registerSubmit: string;
    guestContinueBtn: string;
    errRequired: string;
    errPwdLength: string;
    errPwdWeak: string;
    errPwdMatch: string;
    errFirebaseMissing: string;
    errAuthFailed: string;
  };
  modals: {
    aboutTitle: string;
    aboutSub: string;
    aboutIntro: string;
    aboutPillarsTitle: string;
    aboutPillar1Title: string;
    aboutPillar1Desc: string;
    aboutPillar2Title: string;
    aboutPillar2Desc: string;
    aboutPillar3Title: string;
    aboutPillar3Desc: string;
    aboutPillar4Title: string;
    aboutPillar4Desc: string;
    contactTitle: string;
    contactSub: string;
    contactSuccessTitle: string;
    contactSuccessDesc: string;
    contactNameLabel: string;
    contactNamePlaceholder: string;
    contactEmailLabel: string;
    contactEmailPlaceholder: string;
    contactCategoryLabel: string;
    catScamReport: string;
    catFeedback: string;
    catAcademic: string;
    catBug: string;
    contactMsgLabel: string;
    contactMsgPlaceholder: string;
    contactSubmit: string;
    privacyTitle: string;
    privacySub: string;
    privacyIntro: string;
    privacy1Title: string;
    privacy1Desc: string;
    privacy2Title: string;
    privacy2Desc: string;
    privacy3Title: string;
    privacy3Desc: string;
    privacyUnderstood: string;
    firebaseConnectedTitle: string;
    firebaseStatusTitle: string;
    firebaseSub: string;
    firebaseActiveBadge: string;
    firebaseLocalBadge: string;
    firebaseActiveDesc: string;
    firebaseLocalDesc: string;
    firebaseSetupHeading: string;
    firebaseStep1: string;
    firebaseStep2: string;
    firebaseStep3Prefix: string;
    firebaseStep3Suffix: string;
    firebaseStep4: string;
    firebaseFooterNote: string;
    firebaseGotIt: string;
  };
}

export const TRANSLATIONS: Record<SupportedLanguage, TranslationDictionary> = {
  en: {
    common: {
      brandPrefix: 'Cyber',
      brandSuffix: 'Shield',
      languageLabel: 'Language',
      close: 'Close',
      cancel: 'Cancel',
      done: 'Done',
      dial1930: 'Dial 1930',
    },
    nav: {
      home: 'Home',
      scanner: 'Scam Checker',
      safety: 'Awareness',
      games: 'Games',
      quiz: 'Quiz',
      dashboard: 'Dashboard',
      login: 'Login',
      loginRegister: 'Login / Register',
      profilePrefix: 'Profile',
      toggleMenu: 'Toggle navigation menu',
    },
    footer: {
      mission: 'Detect online scams, understand digital threats, and build practical cyber awareness through AI analysis and interactive learning.',
      platformHeading: 'Platform',
      scamChecker: 'AI Scam Checker',
      awareness: 'Cybersecurity Awareness',
      games: 'Cyber Games',
      quiz: 'Adaptive Quiz',
      dashboard: 'User Dashboard',
      infoHeading: 'Information',
      about: 'About',
      contact: 'Contact',
      privacy: 'Privacy Policy',
      portal: 'National Cybercrime Portal',
      fraudTitle: 'Victim of Cyber Fraud?',
      fraudDesc: 'If money was debited fraudulently, immediately contact the national cybercrime helpline.',
      dialHelpline: 'Dial 1930 (Helpline)',
      copyright: '© 2026 CyberShield',
      rights: 'All rights reserved',
      advisoryNote: 'Assessments are advisory and heuristic. Always verify links independently.',
    },
    home: {
      welcomePrefix: 'Welcome to ',
      welcomeBrand: 'CyberShield',
      welcomeSuffix: '',
      heroLine1: 'Stay Safe. Stay Smart.',
      heroLine2: 'Stay CyberSecure.',
      heroSubtitle: 'Detect online scams, understand digital threats, and learn how to stay safe online.',
      ctaScan: 'Check a Scam',
      ctaLearn: 'Start Learning',
      card1Title: 'AI Scam Detection',
      card1Desc: 'Paste suspicious SMS, WhatsApp messages, emails, or URLs to identify warning signs, risk scores, and safety actions.',
      card1Btn: 'Open Scam Checker',
      card2Title: 'Cybersecurity Awareness',
      card2Desc: 'Learn how online banking, UPI, OTP, job, and phishing scams work with clear red flags and practical protection tips.',
      card2Btn: 'Explore Guides',
      card3Title: 'Adaptive Learning Quiz',
      card3Desc: 'Test your instincts with smart quizzes that adapt difficulty to your accuracy and reinforce topics you find challenging.',
      card3Btn: 'Start Quiz',
      card4Title: 'Cyber Security Games',
      card4Desc: 'Play real-or-fake scam challenges covering phishing URLs, fake job traps, lottery fraud, and OTP impersonation.',
      card4Btn: 'Play Challenges',
      dashCardTitle: 'User Dashboard & Progress',
      dashCardDesc: 'Track quiz accuracy, weak topics, and past scam inspections.',
      dashCardBtn: 'View Progress',
      profileCardTitle: 'Defender Profile & Account',
      profileCardDesc: 'Sign in or register to save learning progress and scan history.',
      profileCardBtn: 'Open Profile',
      featureGames: 'Cyber Games',
      featureDashboard: 'Dashboard',
      featureProfile: 'My Profile',
    },
    scanner: {
      badge: 'Real-Time Threat Inspector',
      title: 'AI Scam Detection Engine',
      subtitle: 'Paste suspicious SMS text, WhatsApp messages, deceptive emails, or phishing URLs. Our server-side AI analyzes urgency indicators, financial traps, OTP requests, and impersonation attempts.',
      formatLabel: 'Select Message Format:',
      formatSMS: 'SMS Message',
      formatWhatsApp: 'WhatsApp / DM',
      formatEmail: 'Phishing Email',
      formatURL: 'Website Link / URL',
      loadSamplesLabel: 'Load Realistic Test Scenarios:',
      senderLabel: 'Sender Name or Number',
      senderOptional: '(Optional context)',
      senderPlaceholder: 'e.g. AX-HDFCBK, +91 98452 11000, or refunds@income-tax-gov.site',
      pasteLabel: 'Paste Suspicious Message Text or URL to Inspect:',
      charsSuffix: 'characters',
      urlPlaceholder: 'https://security-verify-sbi-portal.online/login...',
      textPlaceholder: 'Paste the exact SMS, WhatsApp message, or email body here...',
      emptyError: 'Please paste or type the suspicious message, email, or URL to analyze.',
      genericError: 'Failed to inspect content. Please check your connection and try again.',
      resetForm: 'Reset Form',
      analyseBtn: 'Analyse Content',
      scanningBtn: 'Scanning Message...',
      step1: 'Tokenizing message and extracting linguistic urgency markers...',
      step2: 'Checking domain structure, typo-squatting & URL anomalies...',
      step3: 'Analyzing credential solicitation (OTP/PIN/KYC) and impersonation...',
      stepDefault: 'Evaluating message via CyberShield AI threat heuristics...',
      riskClassification: 'Threat Risk Classification',
      scoreLabel: 'Score',
      copyReport: 'Copy Report',
      copied: 'Copied',
      safeLabel: 'Safe (0)',
      threatIndexLabel: 'Calculated Threat Index:',
      criticalLabel: 'Critical Scam (100)',
      warningSignsHeading: 'Identified Scam Warning Signs',
      flaggedKeywordsHeading: 'Flagged Suspicious Phrases & Keywords:',
      aiAnalysisHeading: 'AI Threat Assessment Analysis',
      safetyActionsHeading: 'Recommended Safety Actions',
      disclaimerPrefix: 'Important Safety Disclaimer:',
      disclaimerSuffix: 'Never open suspicious links directly. Always verify alerts through official bank mobile applications or verified company hotlines.',
      reportHeader: '[CyberShield Scam Inspection Report]',
      reportRisk: 'Risk Level:',
      reportScore: 'Score:',
      reportCategory: 'Category:',
      reportWarnings: 'Warning Signs:',
      reportExplanation: 'Explanation:',
      reportActions: 'Recommended Safety Actions:',
      reportDisclaimer: 'Disclaimer: AI assessment is advisory. Do not open suspicious links.',
      confidenceLabel: 'Confidence',
      categoryLabel: 'Category',
      urlStatusLabel: 'Link Verification',
      notVerifiedSafeNote: 'Low Risk means no strong scam triggers were detected—not independently verified safe.',
      detailedRiskLevels: {
        'NO RISK': 'NO RISK · Safe Message',
        'LOW RISK': 'LOW RISK',
        'MODERATE RISK': 'MEDIUM RISK',
        'HIGH RISK': 'HIGH RISK',
        'CRITICAL RISK': 'HIGH RISK · Confirmed Scam',
        'UNCERTAIN – NEEDS VERIFICATION': 'UNCERTAIN – NEEDS VERIFICATION',
      },
      immediateActionLabel: 'Immediate Action to Take',
      precautionsHeading: 'Specific Precautions for This Message',
      learnRelatedGuideBtn: 'Read Related Safety Guide',
    },
    riskLevels: {
      'No Risk': 'No Risk',
      'High Risk': 'High Risk',
      'Medium Risk': 'Medium Risk',
      'Low Risk': 'Low Risk',
      'Uncertain': 'Uncertain',
    },
    safety: {
      badge: 'Cyber Safety Tips & Awareness',
      title: 'Cyber Awareness & Safety Tips',
      subtitle: 'Short, simple cyber safety tips, stories, and videos to spot and avoid online scams.',
      searchPlaceholder: 'Search tips (e.g. OTP, link, UPI)...',
      allGuides: 'All 8 Tips',
      categories: {
        'Financial Protection': 'Screen Access',
        'Payment Security': 'Report Scams',
        'Identity & Access': 'OTP & PIN',
        'Web Security': 'Links & Sites',
        'Employment Scams': 'Job Offers',
        'Social Engineering': 'Friend Requests',
        'Consumer Fraud': 'Support & Shopping',
      },
      howItWorksTitle: 'How the Scam Works',
      redFlagsTitle: 'Warning Signs',
      protectionRulesTitle: 'Safety Tips',
      emergencyTitle: 'If Targeted, Act Fast',
      emergencyHelplineLabel: 'Helpline:',
      noMatchesPrefix: 'No safety guides matched your search',
      clearFilters: 'Clear filters',
      progressLabel: 'Completed Guides:',
      completedBadge: 'Completed',
      markCompletedBtn: 'Mark as Completed',
      recommendedNextTitle: 'Recommended Next Topic',
      openGuideBtn: 'Open Guide',
      otherRecommendedLabel: 'Also useful next:',
      testKnowledgeBtn: 'Practice in Adaptive Quiz',
    },
    quiz: {
      badge: 'Real-Time Adaptive Assessment',
      title: 'Adaptive Scam Threat IQ Quiz',
      subtitle: 'Each quiz draws 10 fresh non-repeating questions from our 210-question cybersecurity bank across 14 threat topics—gradually increasing difficulty as you succeed and coaching topics you miss.',
      progressLabel: 'Progress:',
      questionProgress: 'Question {current} of {total}',
      accuracyLabel: 'Accuracy:',
      adaptiveLevelLabel: 'Adaptive Level:',
      reinforcingLabel: 'Reinforcing Weak Topic:',
      difficultyLabel: 'Difficulty:',
      difficulties: {
        Easy: 'Easy',
        Medium: 'Medium',
        Hard: 'Hard',
      },
      formats: {
        multiple_choice: 'Multiple Choice',
        true_false: 'True or False',
        scam_scenario: 'Scam Scenario',
        suspicious_message: 'Spot Suspicious Message',
        safest_action: 'Safest Action',
      },
      topics: {
        'Phishing & Email Scams': 'Phishing & Email Scams',
        'SMS & WhatsApp Scams': 'SMS & WhatsApp Scams',
        'UPI & Online Payment Fraud': 'UPI & Online Payment Fraud',
        'OTP & Password Security': 'OTP & Password Security',
        'Fake Websites & Suspicious Links': 'Fake Websites & Suspicious Links',
        'Social Media Scams': 'Social Media Scams',
        'Online Shopping Fraud': 'Online Shopping Fraud',
        'Banking Fraud': 'Banking Fraud',
        'Identity Theft': 'Identity Theft',
        'Malware & Ransomware': 'Malware & Ransomware',
        'Public Wi-Fi Safety': 'Public Wi-Fi Safety',
        'Cyberbullying & Online Privacy': 'Cyberbullying & Online Privacy',
        'AI-Generated Scams & Deepfakes': 'AI-Generated Scams & Deepfakes',
        'Safe Internet Browsing': 'Safe Internet Browsing',
        'Banking & UPI Scams': 'Banking & UPI Scams',
        'Phishing & Email Fraud': 'Phishing & Email Fraud',
        'OTP & Identity Theft': 'OTP & Identity Theft',
        'Job & Social Engineering': 'Job & Social Engineering',
        'Web & App Security': 'Web & App Security',
      },
      confirmBtn: 'Confirm Answer',
      nextBtn: 'Next Question',
      viewResultsBtn: 'View Detailed Results',
      correctBanner: 'Great job! Correct response.',
      incorrectBanner: 'Incorrect. The correct answer was ({letter}).',
      explanationHeading: 'Security Explanation:',
      redFlagsHeading: 'Scam Red Flags to Spot:',
      ruleOfThumb: 'Rule of Thumb:',
      completeTitle: 'Adaptive Assessment Complete',
      completeSubtitle: 'Your security threat awareness profile has been updated from this 10-question adaptive session.',
      totalScore: 'Total Score',
      answeredQuestions: 'Answered Questions',
      overallAccuracy: 'Overall Accuracy',
      threatRecognition: 'Threat Recognition Rate',
      readinessTier: 'Readiness Tier',
      adaptiveClassification: 'Adaptive Classification',
      tierGuardian: 'Vigilant Guardian',
      tierDefender: 'Active Defender',
      tierReinforcement: 'Needs Reinforcement',
      masteryBreakdown: 'Category Mastery Breakdown:',
      attemptedSummary: '{correct} correct of {answered} attempted',
      weakArea: 'Needs Review',
      mastered: 'Mastered',
      roadmapTitle: 'Personalized Improvement Roadmap',
      weakIntroPrefix: 'Our adaptive engine noticed missed questions in',
      weakIntroSuffix: 'Focus on these recommended safety practices:',
      topicAdvice: {
        'Phishing & Email Scams': 'Inspect the actual root domain before clicking links, and never trust display names or urgent threats in unexpected emails.',
        'SMS & WhatsApp Scams': 'Never call personal 10-digit numbers or click `.apk` / shortened links in urgent courier, utility, or prize messages.',
        'UPI & Online Payment Fraud': 'Remember the UPI golden rule: your UPI PIN is only ever entered to send money—never to receive payments or scan QR codes.',
        'OTP & Password Security': 'Use unique passphrases with a password manager, enable app-based 2FA/Passkeys, and never read out or forward OTP codes.',
        'Fake Websites & Suspicious Links': 'Read domains right-to-left before the first `/` and check exact spelling—HTTPS padlocks alone do not prove a site is honest.',
        'Social Media Scams': 'Call friends directly on their real number before sending emergency funds, and ignore "vote for me" SMS screenshot requests.',
        'Online Shopping Fraud': 'Avoid "too-good-to-be-true" 85% discounts from brand-new social ad stores and avoid scanning buyer QR codes on resale apps.',
        'Banking Fraud': 'No bank or police agency ever asks for ATM PINs, CVVs, screen-sharing apps (AnyDesk), or "digital arrest" escrow transfers.',
        'Identity Theft': 'Use Masked Aadhaar when sharing ID copies, lock Aadhaar biometrics, and monitor your credit report and TAFCOP SIM records.',
        'Malware & Ransomware': 'Never download cracked software or sideload unknown APKs, restrict mobile Accessibility permissions, and keep offline backups.',
        'Public Wi-Fi Safety': 'Switch to 4G/5G mobile data (or a trusted VPN) for banking, disable auto-connect to open Wi-Fi, and heed SSL warnings.',
        'Cyberbullying & Online Privacy': 'Keep social accounts private, restrict WhatsApp group invites to Contacts, document harassment evidence, and block/report abusers.',
        'AI-Generated Scams & Deepfakes': 'Create a family safe word to defeat AI voice clones and treat celebrity "guaranteed daily profit" ads as deepfake scams.',
        'Safe Internet Browsing': 'Keep your browser updated, block sketchy site notification prompts, review extensions, and verify URLs before signing in.',
      },
      excellentFeedback: 'Outstanding defense awareness! You successfully countered scams across all tested categories. Start another quiz anytime to encounter fresh questions from our 210-question bank.',
      studyGuidesBtn: 'Study Targeted Safety Guides',
      viewDashboardBtn: 'View Dashboard Progress',
      retakeBtn: 'Start New 10-Question Quiz',
      scanMessageBtn: 'Scan a Suspicious Message',
      mistakesReviewTitle: 'Mistakes & Misunderstood Concepts Review',
      yourAnswerLabel: 'Your Answer:',
      correctAnswerLabel: 'Correct Answer:',
      misunderstoodTitle: 'Concepts Needing Clarification',
      suggestedDifficultyLabel: 'Suggested Next Difficulty:',
      recommendedNextTopicLabel: 'Recommended Next Topic:',
      suggestedGuidesTitle: 'Targeted Awareness Guides for Your Mistakes',
      whyWrongPrefix: 'Why this choice was incorrect:',
    },
    games: {
      badge: 'Interactive Cybersecurity Simulator',
      title: 'Security Awareness Challenges',
      subtitle: 'Test your detection instincts against realistic phishing emails, fake job offers, OTP telephone traps, and fraudulent banking SMS messages. Inspect each scenario and decide: Real or Scam?',
      tabAll: 'All Challenges',
      tabRealOrFake: 'Real vs Fake',
      tabPhishingUrl: 'URL Decrypter',
      tabFakeJob: 'Fake Job Trap',
      tabLottery: 'Lottery Fraud',
      tabOtp: 'OTP Simulator',
      challengeLabel: 'Challenge:',
      scoreLabel: 'Score:',
      streakLabel: 'Streak:',
      resetSession: 'Reset Session',
      senderHeaderLabel: 'Sender Header:',
      payloadHeading: 'Incoming Message Payload',
      choiceLegit: 'Legitimate & Safe Message',
      choiceScam: 'Deceptive Scam / Phishing',
      correctTitle: 'Spot On! Correct Assessment.',
      incorrectTitle: 'Vulnerability Triggered! Incorrect.',
      classifiedPrefix: 'This message is officially classified as:',
      classifiedScam: 'A Malicious Cyber Scam',
      classifiedLegit: 'A Legitimate Communication',
      indicatorsHeading: 'Key Indicators & Signatures:',
      whyHappensPrefix: 'Why this happens:',
      recommendedActionPrefix: 'Recommended Action:',
      nextChallenge: 'Next Challenge',
      personalizedCoachTitle: 'Performance-Based Feedback',
      categoryAccuracyLabel: 'Category Accuracy:',
      tryHarderBtn: 'Try Next Challenge Category',
      reviewGuideBtn: 'Review Matching Guide',
    },
    dashboard: {
      defaultUser: 'Cyber Defender',
      firestoreSynced: 'Firestore Synced',
      localSessionBtn: 'Local Session (Click to view status)',
      signOut: 'Sign Out',
      metricsBadge: 'Learning Progress & Activity Metrics',
      kpiQuizzes: 'Quizzes Attempted',
      kpiQuizzesSub: 'Adaptive assessments',
      kpiQuestions: 'Questions Answered',
      kpiQuestionsSub: '{count} answered correctly',
      kpiAccuracy: 'Awareness Accuracy',
      kpiAccuracySub: 'Overall success rate',
      kpiScans: 'Scams Inspected',
      kpiScansSub: 'Threat inspections logged',
      weakAreasTitle: 'Identified Weak Areas (Needs Review)',
      weakAreasDesc: 'The adaptive learning system flagged these topics based on incorrect answers during recent assessments:',
      targetedDrill: 'Targeted Drill',
      noWeaknessesTitle: 'No Critical Weaknesses Flagged!',
      noWeaknessesDesc: 'Take an adaptive quiz to identify any blind spots across emerging attack vectors.',
      strengthsTitle: 'Demonstrated Strengths',
      strengthsDesc: 'You have demonstrated consistent high accuracy in recognizing threat patterns for:',
      verifiedBadge: 'Verified',
      noStrengthsDesc: 'Complete your first adaptive quiz to establish your verified domain strengths.',
      historyTitle: 'Scam Checking History',
      historySubtitle: 'Records of past inspected messages, SMS, emails, and URLs',
      filterAll: 'All Risk Levels',
      filterHigh: 'High Risk Only',
      filterMedium: 'Medium Risk',
      filterLow: 'Low Risk',
      filterNoRisk: 'No Risk (Safe)',
      newScan: 'New Scan',
      senderPrefix: 'Sender:',
      viewFullReport: 'View Full Report',
      emptyTitle: 'No Scan Records Found',
      emptyDesc: "You haven't scanned any suspicious messages or URLs yet. Head to the AI Scam Checker to evaluate suspect texts.",
      scanFirstBtn: 'Scan First Message',
      modalTitleSuffix: 'Inspection Details',
      rawPayloadLabel: 'Raw Message Payload:',
      riskAssessmentLabel: 'Risk Assessment:',
      scorePrefix: 'Score:',
      recommendedActionsLabel: 'Recommended Actions:',
      readinessLabels: {
        'Cyber Recruit (Level 1)': 'Cyber Recruit (Level 1)',
        'Vigilant Defender (Level 2)': 'Vigilant Defender (Level 2)',
        'Vigilant Cyber Guardian (Level 4)': 'Vigilant Cyber Guardian (Level 4)',
        'Cyber Guardian (Level 3)': 'Cyber Guardian (Level 3)',
        'Master Cyber Shield (Level 5)': 'Master Cyber Shield (Level 5)',
      },
      recEngineTitle: 'Personalized Learning & Safety Recommendations',
      insufficientDataBadge: 'Starter Guidance (No Recorded Activity Yet)',
      recommendedNextTopicLabel: 'Recommended Next Topic',
      suggestedQuizLevelLabel: 'Suggested Quiz Difficulty',
      learningProgressLabel: 'Overall Learning Progress',
      awarenessProgressLabel: 'Awareness Guides',
      gamesProgressLabel: 'Cyber Games',
      openRecommendedGuideBtn: 'Study Recommended Guide',
      startRecommendedQuizBtn: 'Take Recommended Quiz',
      insufficientWeakTitle: 'No activity data recorded yet — take a quiz or game to identify areas to improve.',
    },
    auth: {
      signInTitle: 'Sign In to CyberShield',
      registerTitle: 'Create Defender Account',
      subtitle: 'Access your threat readiness dashboard and personal scam history',
      firebaseBannerTitle: 'Firebase Authentication Setup Required',
      firebaseBannerDesc: 'Live Firebase credentials are not yet provisioned for this environment. Per requirements, we do not fake cloud authentication. You can test the platform seamlessly with a Local Session or review Firebase setup.',
      startLocalBtn: 'Start Local Session Now',
      setupGuideBtn: 'Setup Guide',
      signInTab: 'Sign In',
      registerTab: 'Register',
      displayNameLabel: 'Display Name',
      displayNamePlaceholder: 'e.g. Maya Lin',
      emailLabel: 'Email Address',
      emailPlaceholder: 'name@example.com',
      passwordLabel: 'Password',
      confirmPasswordLabel: 'Confirm Password',
      strengthPrefix: 'Strength:',
      charsSuffix: 'chars',
      strengthNone: 'None',
      strengthWeak: 'Weak',
      strengthModerate: 'Moderate',
      strengthStrong: 'Strong & CyberSecure',
      authenticatingBtn: 'Authenticating...',
      signInSubmit: 'Sign In to Account',
      registerSubmit: 'Register Account',
      guestContinueBtn: 'Continue as Guest (Local Session)',
      errRequired: 'Please fill in all required fields.',
      errPwdLength: 'Password must contain at least 8 characters.',
      errPwdWeak: 'Password is too weak. Include a mix of letters, numbers, and symbols.',
      errPwdMatch: 'Passwords do not match.',
      errFirebaseMissing: 'Firebase Authentication credentials are not yet configured in this project. Please click "Start Local Session" below or view setup instructions.',
      errAuthFailed: 'Authentication failed. Please verify your credentials.',
    },
    modals: {
      aboutTitle: 'About CyberShield',
      aboutSub: 'Cyber Scam Detection and Adaptive Awareness System',
      aboutIntro: 'CyberShield is a comprehensive cybersecurity platform designed to bridge the gap between passive theoretical advice and active digital defense.',
      aboutPillarsTitle: 'Key Pillars',
      aboutPillar1Title: 'AI Threat Inspector:',
      aboutPillar1Desc: 'Analysis of SMS, WhatsApp, Email, and URLs for urgency, credential requests, and spoofing signatures.',
      aboutPillar2Title: 'Interactive Attack Simulator:',
      aboutPillar2Desc: 'Hands-on challenges exposing deceptive links, fake job offers, and phone impersonations.',
      aboutPillar3Title: 'Adaptive Learning Engine:',
      aboutPillar3Desc: 'Identifies individual weak topics and serves targeted reinforcement questions.',
      aboutPillar4Title: 'Community Awareness Hub:',
      aboutPillar4Desc: 'Practical defense blueprints for UPI fraud, SIM swaps, and online shopping scams.',
      contactTitle: 'Contact & Incident Reporting',
      contactSub: 'Submit a query or report an emerging scam pattern',
      contactSuccessTitle: 'Report Logged Successfully',
      contactSuccessDesc: 'Thank you for contributing to collective threat intelligence. Your submission has been securely recorded.',
      contactNameLabel: 'Your Name',
      contactNamePlaceholder: 'e.g. Alex Morgan',
      contactEmailLabel: 'Email Address',
      contactEmailPlaceholder: 'name@example.com',
      contactCategoryLabel: 'Inquiry / Report Category',
      catScamReport: 'Report a New Scam Technique',
      catFeedback: 'Platform Feedback & Suggestions',
      catAcademic: 'Mini-Project / Academic Collaboration',
      catBug: 'Technical Issue / Bug Report',
      contactMsgLabel: 'Message / Scam Details',
      contactMsgPlaceholder: 'Describe the scam message, sender details, or your feedback...',
      contactSubmit: 'Submit Report',
      privacyTitle: 'Privacy Policy & Ethics',
      privacySub: 'Zero-data-harvesting principles for cyber defense',
      privacyIntro: 'CyberShield is committed to digital hygiene and user privacy. We understand that users submit sensitive messages to check for scams.',
      privacy1Title: '1. Ephemeral Content Inspection',
      privacy1Desc: 'Suspicious text, emails, and URLs submitted to the Scam Checker are analyzed via secure server-side AI requests. We never sell scanned telemetry.',
      privacy2Title: '2. Local Storage by Default',
      privacy2Desc: 'When Firebase cloud persistence is unconfigured, quiz results, learning statistics, and scan histories are retained inside your local browser storage.',
      privacy3Title: '3. Disclaimers on AI Assessments',
      privacy3Desc: 'AI scam detection provides heuristic guidance based on recognized threat indicators and is not legal proof. Always exercise independent caution.',
      privacyUnderstood: 'Understood',
      firebaseConnectedTitle: 'Firebase Connected',
      firebaseStatusTitle: 'Storage Engine Status',
      firebaseSub: 'Authentication & Cloud Persistence Diagnostics',
      firebaseActiveBadge: 'Cloud Database Active',
      firebaseLocalBadge: 'Running in Local Session Mode',
      firebaseActiveDesc: 'Firebase Authentication and Firestore are provisioned. User records, quiz progress, and scam history sync across devices in real time.',
      firebaseLocalDesc: 'Firebase configuration is currently not connected. All scam scans, quiz scores, adaptive weaknesses, and session states are tracked inside your browser localStorage.',
      firebaseSetupHeading: 'How Firebase Authentication & Firestore are Configured:',
      firebaseStep1: 'Open project settings or invoke the Firebase integration tool.',
      firebaseStep2: 'Accept the project setup terms.',
      firebaseStep3Prefix: 'A',
      firebaseStep3Suffix: 'file is generated with your configuration.',
      firebaseStep4: 'CyberShield will detect the credentials and switch from Local Session to Cloud Firestore automatically.',
      firebaseFooterNote: 'You can use all games, the AI Scam Checker, and the adaptive quiz system right now without waiting for cloud setup.',
      firebaseGotIt: 'Got It',
    },
  },

  kn: {
    common: {
      brandPrefix: 'ಸೈಬರ್',
      brandSuffix: 'ಶೀಲ್ಡ್',
      languageLabel: 'ಭಾಷೆ',
      close: 'ಮುಚ್ಚಿ',
      cancel: 'ರದ್ದುಮಾಡಿ',
      done: 'ಮುಗಿಯಿತು',
      dial1930: '1930ಕ್ಕೆ ಕರೆ ಮಾಡಿ',
    },
    nav: {
      home: 'ಮುಖಪುಟ',
      scanner: 'ವಂಚನೆ ಪರೀಕ್ಷಕ',
      safety: 'ಜಾಗೃತಿ',
      games: 'ಆಟಗಳು',
      quiz: 'ರಸಪ್ರಶ್ನೆ',
      dashboard: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
      login: 'ಲಾಗಿನ್',
      loginRegister: 'ಲಾಗಿನ್ / ನೋಂದಣಿ',
      profilePrefix: 'ಪ್ರೊಫೈಲ್',
      toggleMenu: 'ನ್ಯಾವಿಗೇಷನ್ ಮೆನು ತೆರೆಯಿರಿ',
    },
    footer: {
      mission: 'ಆನ್‌ಲೈನ್ ವಂಚನೆಗಳನ್ನು ಪತ್ತೆಹಚ್ಚಿ, ಡಿಜಿಟಲ್ ಅಪಾಯಗಳನ್ನು ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ ಮತ್ತು AI ವಿಶ್ಲೇಷಣೆ ಹಾಗೂ ಸಂವಾದಾತ್ಮಕ ಕಲಿಕೆಯ ಮೂಲಕ ಪ್ರಾಯೋಗಿಕ ಸೈಬರ್ ಜಾಗೃತಿ ಬೆಳೆಸಿಕೊಳ್ಳಿ.',
      platformHeading: 'ವೇದಿಕೆ',
      scamChecker: 'AI ವಂಚನೆ ಪರೀಕ್ಷಕ',
      awareness: 'ಸೈಬರ್ ಭದ್ರತಾ ಜಾಗೃತಿ',
      games: 'ಸೈಬರ್ ಆಟಗಳು',
      quiz: 'ಹೊಂದಾಣಿಕೆಯ ರಸಪ್ರಶ್ನೆ',
      dashboard: 'ಬಳಕೆದಾರ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
      infoHeading: 'ಮಾಹಿತಿ',
      about: 'ನಮ್ಮ ಬಗ್ಗೆ',
      contact: 'ಸಂಪರ್ಕಿಸಿ',
      privacy: 'ಗೌಪ್ಯತಾ ನೀತಿ',
      portal: 'ರಾಷ್ಟ್ರೀಯ ಸೈಬರ್ ಅಪರಾಧ ಪೋರ್ಟಲ್',
      fraudTitle: 'ಸೈಬರ್ ವಂಚನೆಗೆ ಒಳಗಾಗಿದ್ದೀರಾ?',
      fraudDesc: 'ಮೋಸದಿಂದ ಹಣ ಕಡಿತಗೊಂಡಿದ್ದರೆ, ತಕ್ಷಣವೇ ರಾಷ್ಟ್ರೀಯ ಸೈಬರ್ ಅಪರಾಧ ಸಹಾಯವಾಣಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ.',
      dialHelpline: '1930ಕ್ಕೆ ಕರೆ ಮಾಡಿ (ಸಹಾಯವಾಣಿ)',
      copyright: '© 2026 ಸೈಬರ್‌ಶೀಲ್ಡ್ (CyberShield)',
      rights: 'ಎಲ್ಲಾ ಹಕ್ಕುಗಳನ್ನು ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ',
      advisoryNote: 'ಮೌಲ್ಯಮಾಪನಗಳು ಸಲಹಾತ್ಮಕ ಮತ್ತು ಅಂದಾಜು ಆಧಾರಿತವಾಗಿವೆ. ಲಿಂಕ್‌ಗಳನ್ನು ಯಾವಾಗಲೂ ಸ್ವತಂತ್ರವಾಗಿ ಪರಿಶೀಲಿಸಿ.',
    },
    home: {
      welcomePrefix: '',
      welcomeBrand: 'CyberShield',
      welcomeSuffix: ' ಗೆ ಸ್ವಾಗತ',
      heroLine1: 'ಸುರಕ್ಷಿತವಾಗಿರಿ. ಬುದ್ಧಿವಂತರಾಗಿರಿ.',
      heroLine2: 'ಸೈಬರ್ ಸುರಕ್ಷಿತರಾಗಿರಿ.',
      heroSubtitle: 'ಆನ್‌ಲೈನ್ ವಂಚನೆಗಳನ್ನು ಪತ್ತೆಹಚ್ಚಿ, ಡಿಜಿಟಲ್ ಬೆದರಿಕೆಗಳನ್ನು ಅರಿತುಕೊಳ್ಳಿ ಮತ್ತು ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಸುರಕ್ಷಿತವಾಗಿರುವುದು ಹೇಗೆಂದು ಕಲಿಯಿರಿ.',
      ctaScan: 'ವಂಚನೆ ಪರಿಶೀಲಿಸಿ',
      ctaLearn: 'ಕಲಿಕೆ ಪ್ರಾರಂಭಿಸಿ',
      card1Title: 'AI ವಂಚನೆ ಪತ್ತೆ',
      card1Desc: 'ಎಚ್ಚರಿಕೆಯ ಚಿಹ್ನೆಗಳು, ಅಪಾಯದ ಅಂಕಗಳು ಮತ್ತು ಸುರಕ್ಷತಾ ಕ್ರಮಗಳನ್ನು ಗುರುತಿಸಲು ಅನುಮಾನಾಸ್ಪದ SMS, WhatsApp ಸಂದೇಶಗಳು, ಇಮೇಲ್ ಅಥವಾ URL ಗಳನ್ನು ಅಂಟಿಸಿ.',
      card1Btn: 'ವಂಚನೆ ಪರೀಕ್ಷಕ ತೆರೆಯಿರಿ',
      card2Title: 'ಸೈಬರ್ ಭದ್ರತಾ ಜಾಗೃತಿ',
      card2Desc: 'ಆನ್‌ಲೈನ್ ಬ್ಯಾಂಕಿಂಗ್, UPI, OTP, ಉದ್ಯೋಗ ಮತ್ತು ಫಿಶಿಂಗ್ ವಂಚನೆಗಳು ಹೇಗೆ ನಡೆಯುತ್ತವೆ ಎಂಬುದನ್ನು ಸ್ಪಷ್ಟ ಎಚ್ಚರಿಕೆ ಚಿಹ್ನೆಗಳೊಂದಿಗೆ ತಿಳಿಯಿರಿ.',
      card2Btn: 'ಮಾರ್ಗದರ್ಶಿ ನೋಡಿ',
      card3Title: 'ಹೊಂದಾಣಿಕೆಯ ಕಲಿಕಾ ರಸಪ್ರಶ್ನೆ',
      card3Desc: 'ನಿಮ್ಮ ನಿಖರತೆಗೆ ಅನುಗುಣವಾಗಿ ಕಠಿಣತೆಯನ್ನು ಬದಲಾಯಿಸುವ ಮತ್ತು ಕಷ್ಟಕರ ವಿಷಯಗಳನ್ನು ಬಲಪಡಿಸುವ ಸ್ಮಾರ್ಟ್ ರಸಪ್ರಶ್ನೆಗಳೊಂದಿಗೆ ನಿಮ್ಮ ಜ್ಞಾನ ಪರೀಕ್ಷಿಸಿ.',
      card3Btn: 'ರಸಪ್ರಶ್ನೆ ಪ್ರಾರಂಭಿಸಿ',
      card4Title: 'ಸೈಬರ್ ಭದ್ರತಾ ಆಟಗಳು',
      card4Desc: 'ಫಿಶಿಂಗ್ ಲಿಂಕ್‌ಗಳು, ನಕಲಿ ಉದ್ಯೋಗ ಜಾಲಗಳು, ಲಾಟರಿ ಮೋಸ ಮತ್ತು OTP ವಂಚನೆಗಳ ನಿಜ-ಅಥವಾ-ನಕಲಿ ಸವಾಲುಗಳನ್ನು ಆಡಿ.',
      card4Btn: 'ಸವಾಲುಗಳನ್ನು ಆಡಿ',
      dashCardTitle: 'ಬಳಕೆದಾರ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ಮತ್ತು ಪ್ರಗತಿ',
      dashCardDesc: 'ರಸಪ್ರಶ್ನೆ ನಿಖರತೆ, ದುರ್ಬಲ ವಿಷಯಗಳು ಮತ್ತು ಹಿಂದಿನ ವಂಚನೆ ಪರಿಶೀಲನೆಗಳನ್ನು ಟ್ರ್ಯಾಕ್ ಮಾಡಿ.',
      dashCardBtn: 'ಪ್ರಗತಿ ನೋಡಿ',
      profileCardTitle: 'ರಕ್ಷಕ ಪ್ರೊಫೈಲ್ ಮತ್ತು ಖಾತೆ',
      profileCardDesc: 'ಕಲಿಕಾ ಪ್ರಗತಿ ಮತ್ತು ಸ್ಕ್ಯಾನ್ ಇತಿಹಾಸವನ್ನು ಉಳಿಸಲು ಸೈನ್ ಇನ್ ಅಥವಾ ನೋಂದಾಯಿಸಿ.',
      profileCardBtn: 'ಪ್ರೊಫೈಲ್ ತೆರೆಯಿರಿ',
      featureGames: 'ಸೈಬರ್ ಆಟಗಳು',
      featureDashboard: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್',
      featureProfile: 'ನನ್ನ ಪ್ರೊಫೈಲ್',
    },
    scanner: {
      badge: 'ರಿಯಲ್-ಟೈಮ್ ಬೆದರಿಕೆ ಪರಿಶೀಲಕ',
      title: 'AI ವಂಚನೆ ಪತ್ತೆ ಎಂಜಿನ್',
      subtitle: 'ಅನುಮಾನಾಸ್ಪದ SMS ಪಠ್ಯ, WhatsApp ಸಂದೇಶಗಳು, ವಂಚನೆಯ ಇಮೇಲ್‌ಗಳು ಅಥವಾ ಫಿಶಿಂಗ್ URL ಗಳನ್ನು ಅಂಟಿಸಿ. ನಮ್ಮ ಸರ್ವರ್-ಸೈಡ್ AI ತುರ್ತು ಒತ್ತಡ, ಹಣಕಾಸಿನ ಬಲೆಗಳು, OTP ಬೇಡಿಕೆಗಳು ಮತ್ತು ನಕಲಿ ಗುರುತಿನ ಪ್ರಯತ್ನಗಳನ್ನು ವಿಶ್ಲೇಷಿಸುತ್ತದೆ.',
      formatLabel: 'ಸಂದೇಶದ ಸ್ವರೂಪವನ್ನು ಆಯ್ಕೆಮಾಡಿ:',
      formatSMS: 'SMS ಸಂದೇಶ',
      formatWhatsApp: 'WhatsApp / DM',
      formatEmail: 'ಫಿಶಿಂಗ್ ಇಮೇಲ್',
      formatURL: 'ವೆಬ್‌ಸೈಟ್ ಲಿಂಕ್ / URL',
      loadSamplesLabel: 'ವಾಸ್ತವಿಕ ಪರೀಕ್ಷಾ ಉದಾಹರಣೆಗಳನ್ನು ಲೋಡ್ ಮಾಡಿ:',
      senderLabel: 'ಕಳುಹಿಸಿದವರ ಹೆಸರು ಅಥವಾ ಸಂಖ್ಯೆ',
      senderOptional: '(ಐಚ್ಛಿಕ ಮಾಹಿತಿ)',
      senderPlaceholder: 'ಉದಾ. AX-HDFCBK, +91 98452 11000, ಅಥವಾ refunds@income-tax-gov.site',
      pasteLabel: 'ಪರಿಶೀಲಿಸಲು ಅನುಮಾನಾಸ್ಪದ ಸಂದೇಶ ಅಥವಾ URL ಅನ್ನು ಅಂಟಿಸಿ:',
      charsSuffix: 'ಅಕ್ಷರಗಳು',
      urlPlaceholder: 'https://security-verify-sbi-portal.online/login...',
      textPlaceholder: 'ನಿಖರವಾದ SMS, WhatsApp ಸಂದೇಶ ಅಥವಾ ಇಮೇಲ್ ಪಠ್ಯವನ್ನು ಇಲ್ಲಿ ಅಂಟಿಸಿ...',
      emptyError: 'ದಯವಿಟ್ಟು ವಿಶ್ಲೇಷಿಸಲು ಅನುಮಾನಾಸ್ಪದ ಸಂದೇಶ, ಇಮೇಲ್ ಅಥವಾ URL ಅನ್ನು ಅಂಟಿಸಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ.',
      genericError: 'ವಿಷಯವನ್ನು ಪರಿಶೀಲಿಸಲು ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಸಂಪರ್ಕವನ್ನು ಪರಿಶೀಲಿಸಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
      resetForm: 'ಫಾರ್ಮ್ ಮರುಹೊಂದಿಸಿ',
      analyseBtn: 'ವಿಷಯ ವಿಶ್ಲೇಷಿಸಿ',
      scanningBtn: 'ಸಂದೇಶ ಸ್ಕ್ಯಾನ್ ಆಗುತ್ತಿದೆ...',
      step1: 'ಸಂದೇಶವನ್ನು ವಿಭಜಿಸಿ ತುರ್ತು ಒತ್ತಡದ ಭಾಷಾ ಚಿಹ್ನೆಗಳನ್ನು ಪತ್ತೆಹಚ್ಚಲಾಗುತ್ತಿದೆ...',
      step2: 'ಡೊಮೇನ್ ರಚನೆ, ನಕಲಿ ಹೆಸರುಗಳು ಮತ್ತು URL ದೋಷಗಳನ್ನು ಪರಿಶೀಲಿಸಲಾಗುತ್ತಿದೆ...',
      step3: 'OTP/PIN/KYC ಬೇಡಿಕೆಗಳು ಮತ್ತು ನಕಲಿ ಸೋಗು ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತಿದೆ...',
      stepDefault: 'CyberShield AI ಬೆದರಿಕೆ ಮಾನದಂಡಗಳ ಮೂಲಕ ಸಂದೇಶವನ್ನು ಮೌಲ್ಯಮಾಪನ ಮಾಡಲಾಗುತ್ತಿದೆ...',
      riskClassification: 'ಬೆದರಿಕೆ ಅಪಾಯದ ವರ್ಗೀಕರಣ',
      scoreLabel: 'ಅಂಕ',
      copyReport: 'ವರದಿ ನಕಲಿಸಿ',
      copied: 'ನಕಲಿಸಲಾಗಿದೆ',
      safeLabel: 'ಸುರಕ್ಷಿತ (0)',
      threatIndexLabel: 'ಲೆಕ್ಕಾಚಾರ ಮಾಡಿದ ಬೆದರಿಕೆ ಸೂಚ್ಯಂಕ:',
      criticalLabel: 'ತೀವ್ರ ವಂಚನೆ (100)',
      warningSignsHeading: 'ಗುರುತಿಸಲಾದ ವಂಚನೆ ಎಚ್ಚರಿಕೆ ಚಿಹ್ನೆಗಳು',
      flaggedKeywordsHeading: 'ಗುರುತಿಸಲಾದ ಅನುಮಾನಾಸ್ಪದ ಪದಗಳು ಮತ್ತು ವಾಕ್ಯಗಳು:',
      aiAnalysisHeading: 'AI ಬೆದರಿಕೆ ಮೌಲ್ಯಮಾಪನ ವಿಶ್ಲೇಷಣೆ',
      safetyActionsHeading: 'ಶಿಫಾರಸು ಮಾಡಲಾದ ಸುರಕ್ಷತಾ ಕ್ರಮಗಳು',
      disclaimerPrefix: 'ಪ್ರಮುಖ ಸುರಕ್ಷತಾ ಸೂಚನೆ:',
      disclaimerSuffix: 'ಅನುಮಾನಾಸ್ಪದ ಲಿಂಕ್‌ಗಳನ್ನು ನೇರವಾಗಿ ತೆರೆಯಬೇಡಿ. ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಮೊಬೈಲ್ ಆ್ಯಪ್‌ಗಳು ಅಥವಾ ಪರಿಶೀಲಿಸಿದ ಕಂಪನಿ ಸಹಾಯವಾಣಿಗಳ ಮೂಲಕ ಮಾತ್ರ ಎಚ್ಚರಿಕೆಗಳನ್ನು ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.',
      reportHeader: '[CyberShield ವಂಚನೆ ಪರಿಶೀಲನಾ ವರದಿ]',
      reportRisk: 'ಅಪಾಯದ ಮಟ್ಟ:',
      reportScore: 'ಅಂಕ:',
      reportCategory: 'ವರ್ಗ:',
      reportWarnings: 'ಎಚ್ಚರಿಕೆ ಚಿಹ್ನೆಗಳು:',
      reportExplanation: 'ವಿವರಣೆ:',
      reportActions: 'ಶಿಫಾರಸು ಮಾಡಲಾದ ಸುರಕ್ಷತಾ ಕ್ರಮಗಳು:',
      reportDisclaimer: 'ಸೂಚನೆ: AI ಮೌಲ್ಯಮಾಪನವು ಕೇವಲ ಸಲಹಾತ್ಮಕವಾಗಿದೆ. ಅನುಮಾನಾಸ್ಪದ ಲಿಂಕ್‌ಗಳನ್ನು ತೆರೆಯಬೇಡಿ.',
      confidenceLabel: 'ವಿಶ್ವಾಸಾರ್ಹತೆ',
      categoryLabel: 'ವರ್ಗ',
      urlStatusLabel: 'ಲಿಂಕ್ ಪರಿಶೀಲನೆ',
      notVerifiedSafeNote: 'ಕಡಿಮೆ ಅಪಾಯ ಎಂದರೆ ಪ್ರಬಲ ವಂಚನೆ ಸೂಚಕಗಳು ಕಂಡುಬಂದಿಲ್ಲ ಎಂದರ್ಥ—ಸ್ವತಂತ್ರವಾಗಿ ಸುರಕ್ಷಿತ ಎಂದು ದೃಢೀಕರಿಸಲಾಗಿಲ್ಲ.',
      detailedRiskLevels: {
        'NO RISK': 'ಅಪಾಯವಿಲ್ಲ · ಸುರಕ್ಷಿತ ಸಂದೇಶ (NO RISK)',
        'LOW RISK': 'ಕಡಿಮೆ ಅಪಾಯ (LOW RISK)',
        'MODERATE RISK': 'ಮಧ್ಯಮ ಅಪಾಯ (MEDIUM RISK)',
        'HIGH RISK': 'ಹೆಚ್ಚಿನ ಅಪಾಯ (HIGH RISK)',
        'CRITICAL RISK': 'ಹೆಚ್ಚಿನ ಅಪಾಯ · ದೃಢೀಕೃತ ವಂಚನೆ',
        'UNCERTAIN – NEEDS VERIFICATION': 'ಅನಿಶ್ಚಿತ – ಪರಿಶೀಲನೆ ಅಗತ್ಯ (UNCERTAIN)',
      },
      immediateActionLabel: 'ತಕ್ಷಣ ಕೈಗೊಳ್ಳಬೇಕಾದ ಕ್ರಮ',
      precautionsHeading: 'ಈ ಸಂದೇಶಕ್ಕೆ ನಿರ್ದಿಷ್ಟ ಮುನ್ನೆಚ್ಚರಿಕೆಗಳು',
      learnRelatedGuideBtn: 'ಸಂಬಂಧಿತ ಸುರಕ್ಷತಾ ಮಾರ್ಗದರ್ಶಿ ಓದಿ',
    },
    riskLevels: {
      'No Risk': 'ಅಪಾಯವಿಲ್ಲ',
      'High Risk': 'ಹೆಚ್ಚಿನ ಅಪಾಯ',
      'Medium Risk': 'ಮಧ್ಯಮ ಅಪಾಯ',
      'Low Risk': 'ಕಡಿಮೆ ಅಪಾಯ',
      'Uncertain': 'ಅನಿಶ್ಚಿತ',
    },
    safety: {
      badge: 'ಸೈಬರ್ ಸುರಕ್ಷತಾ ಸಲಹೆಗಳು',
      title: 'ಸೈಬರ್ ಜಾಗೃತಿ ಮತ್ತು ಸುರಕ್ಷತಾ ಸಲಹೆಗಳು',
      subtitle: 'ಆನ್‌ಲೈನ್ ವಂಚನೆಗಳನ್ನು ತಕ್ಷಣ ಗುರುತಿಸಿ ತಡೆಯಲು ಸರಳ ಮತ್ತು ಚಿಕ್ಕ ಸುರಕ್ಷತಾ ಸಲಹೆಗಳು.',
      searchPlaceholder: 'ಸಲಹೆ ಹುಡುಕಿ (ಉದಾ. OTP, ಲಿಂಕ್, UPI)...',
      allGuides: 'ಎಲ್ಲಾ 8 ಸಲಹೆಗಳು',
      categories: {
        'Financial Protection': 'ಸ್ಕ್ರೀನ್ ಪ್ರವೇಶ',
        'Payment Security': 'ವಂಚನೆ ವರದಿ',
        'Identity & Access': 'OTP ಮತ್ತು PIN',
        'Web Security': 'ಲಿಂಕ್ ಮತ್ತು ಸೈಟ್',
        'Employment Scams': 'ಉದ್ಯೋಗ ಆಫರ್',
        'Social Engineering': 'ಸ್ನೇಹಿತರ ವಿನಂತಿ',
        'Consumer Fraud': 'ಸಹಾಯವಾಣಿ ಮತ್ತು ಶಾಪಿಂಗ್',
      },
      howItWorksTitle: 'ವಂಚನೆ ಹೇಗೆ ನಡೆಯುತ್ತದೆ',
      redFlagsTitle: 'ಎಚ್ಚರಿಕೆ ಚಿಹ್ನೆಗಳು',
      protectionRulesTitle: 'ಸುರಕ್ಷತಾ ಸಲಹೆಗಳು',
      emergencyTitle: 'ತಕ್ಷಣ ಕೈಗೊಳ್ಳಬೇಕಾದ ಕ್ರಮ',
      emergencyHelplineLabel: 'ಸಹಾಯವಾಣಿ:',
      noMatchesPrefix: 'ನಿಮ್ಮ ಹುಡುಕಾಟಕ್ಕೆ ಯಾವುದೇ ಸುರಕ್ಷತಾ ಮಾರ್ಗದರ್ಶಿಗಳು ಕಂಡುಬಂದಿಲ್ಲ:',
      clearFilters: 'ಫಿಲ್ಟರ್‌ಗಳನ್ನು ತೆರವುಗೊಳಿಸಿ',
      progressLabel: 'ಪೂರ್ಣಗೊಂಡ ಮಾರ್ಗದರ್ಶಿಗಳು:',
      completedBadge: 'ಪೂರ್ಣಗೊಂಡಿದೆ',
      markCompletedBtn: 'ಪೂರ್ಣಗೊಂಡಿದೆ ಎಂದು ಗುರುತಿಸಿ',
      recommendedNextTitle: 'ಮುಂದಿನ ಶಿಫಾರಸು ವಿಷಯ',
      openGuideBtn: 'ಮಾರ್ಗದರ್ಶಿ ತೆರೆಯಿರಿ',
      otherRecommendedLabel: 'ಮುಂದೆ ಓದಬಹುದಾದವು:',
      testKnowledgeBtn: 'ಅಡಾಪ್ಟಿವ್ ಕ್ವಿಜ್‌ನಲ್ಲಿ ಅಭ್ಯಾಸ ಮಾಡಿ',
    },
    quiz: {
      badge: 'ರಿಯಲ್-ಟೈಮ್ ಹೊಂದಾಣಿಕೆಯ ಮೌಲ್ಯಮಾಪನ',
      title: 'ಹೊಂದಾಣಿಕೆಯ ವಂಚನೆ ಬೆದರಿಕೆ IQ ರಸಪ್ರಶ್ನೆ',
      subtitle: 'ಪ್ರತಿ ರಸಪ್ರಶ್ನೆಯು 14 ಸೈಬರ್ ಭದ್ರತಾ ವಿಷಯಗಳಲ್ಲಿನ ನಮ್ಮ 210 ಪ್ರಶ್ನೆಗಳ ಸಂಗ್ರಹದಿಂದ ಪುನರಾವರ್ತನೆಯಾಗದ 10 ಹೊಸ ಪ್ರಶ್ನೆಗಳನ್ನು ಆಯ್ಕೆ ಮಾಡುತ್ತದೆ ಮತ್ತು ನಿಮ್ಮ ಕಾರ್ಯಕ್ಷಮತೆಗೆ ಅನುಗುಣವಾಗಿ ಕಠಿಣತೆಯನ್ನು ಹೆಚ್ಚಿಸುತ್ತದೆ.',
      progressLabel: 'ಪ್ರಗತಿ:',
      questionProgress: 'ಪ್ರಶ್ನೆ {current} / {total}',
      accuracyLabel: 'ನಿಖರತೆ:',
      adaptiveLevelLabel: 'ಹೊಂದಾಣಿಕೆಯ ಮಟ್ಟ:',
      reinforcingLabel: 'ದುರ್ಬಲ ವಿಷಯ ಬಲಪಡಿಸಲಾಗುತ್ತಿದೆ:',
      difficultyLabel: 'ಕಠಿಣತೆ:',
      difficulties: {
        Easy: 'ಸುಲಭ',
        Medium: 'ಮಧ್ಯಮ',
        Hard: 'ಕಠಿಣ',
      },
      formats: {
        multiple_choice: 'ಬಹು ಆಯ್ಕೆ ಪ್ರಶ್ನೆ',
        true_false: 'ಸರಿ ಅಥವಾ ತಪ್ಪು',
        scam_scenario: 'ನೈಜ ವಂಚನೆ ಸನ್ನಿವೇಶ',
        suspicious_message: 'ಅನುಮಾನಾಸ್ಪದ ಸಂದೇಶ ಗುರುತಿಸಿ',
        safest_action: 'ಸುರಕ್ಷಿತ ಕ್ರಮ ಆಯ್ಕೆ',
      },
      topics: {
        'Phishing & Email Scams': 'ಫಿಶಿಂಗ್ ಮತ್ತು ಇಮೇಲ್ ವಂಚನೆಗಳು',
        'SMS & WhatsApp Scams': 'SMS ಮತ್ತು WhatsApp ವಂಚನೆಗಳು',
        'UPI & Online Payment Fraud': 'UPI ಮತ್ತು ಆನ್‌ಲೈನ್ ಪಾವತಿ ಮೋಸ',
        'OTP & Password Security': 'OTP ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ಭದ್ರತೆ',
        'Fake Websites & Suspicious Links': 'ನಕಲಿ ವೆಬ್‌ಸೈಟ್ ಮತ್ತು ಅನುಮಾನಾಸ್ಪದ ಲಿಂಕ್‌ಗಳು',
        'Social Media Scams': 'ಸಾಮಾಜಿಕ ಜಾಲತಾಣ ವಂಚನೆಗಳು',
        'Online Shopping Fraud': 'ಆನ್‌ಲೈನ್ ಶಾಪಿಂಗ್ ಮೋಸ',
        'Banking Fraud': 'ಬ್ಯಾಂಕಿಂಗ್ ವಂಚನೆ',
        'Identity Theft': 'ಗುರುತಿನ ಕಳ್ಳತನ',
        'Malware & Ransomware': 'ಮಾಲ್‌ವೇರ್ ಮತ್ತು ರಾನ್ಸಮ್‌ವೇರ್',
        'Public Wi-Fi Safety': 'ಸಾರ್ವಜನಿಕ Wi-Fi ಸುರಕ್ಷತೆ',
        'Cyberbullying & Online Privacy': 'ಸೈಬರ್‌ಬುಲ್ಲಿಂಗ್ ಮತ್ತು ಆನ್‌ಲೈನ್ ಗೌಪ್ಯತೆ',
        'AI-Generated Scams & Deepfakes': 'AI ವಂಚನೆಗಳು ಮತ್ತು ಡೀಪ್‌ಫೇಕ್‌ಗಳು',
        'Safe Internet Browsing': 'ಸುರಕ್ಷಿತ ಇಂಟರ್ನೆಟ್ ಬ್ರೌಸಿಂಗ್',
        'Banking & UPI Scams': 'ಬ್ಯಾಂಕಿಂಗ್ ಮತ್ತು UPI ವಂಚನೆಗಳು',
        'Phishing & Email Fraud': 'ಫಿಶಿಂಗ್ ಮತ್ತು ಇಮೇಲ್ ಮೋಸ',
        'OTP & Identity Theft': 'OTP ಮತ್ತು ಗುರುತಿನ ಕಳ್ಳತನ',
        'Job & Social Engineering': 'ಉದ್ಯೋಗ ಮತ್ತು ಸಾಮಾಜಿಕ ಎಂಜಿನಿಯರಿಂಗ್',
        'Web & App Security': 'ವೆಬ್ ಮತ್ತು ಆ್ಯಪ್ ಭದ್ರತೆ',
      },
      confirmBtn: 'ಉತ್ತರ ಖಚಿತಪಡಿಸಿ',
      nextBtn: 'ಮುಂದಿನ ಪ್ರಶ್ನೆ',
      viewResultsBtn: 'ವಿವರವಾದ ಫಲಿತಾಂಶ ನೋಡಿ',
      correctBanner: 'ಅತ್ಯುತ್ತಮ! ಸರಿಯಾದ ಉತ್ತರ.',
      incorrectBanner: 'ತಪ್ಪಾಗಿದೆ. ಸರಿಯಾದ ಉತ್ತರ ({letter}) ಆಗಿತ್ತು.',
      explanationHeading: 'ಭದ್ರತಾ ವಿವರಣೆ:',
      redFlagsHeading: 'ಗುರುತಿಸಬೇಕಾದ ವಂಚನೆಯ ಎಚ್ಚರಿಕೆ ಚಿಹ್ನೆಗಳು:',
      ruleOfThumb: 'ಮೂಲ ನಿಯಮ:',
      completeTitle: 'ಹೊಂದಾಣಿಕೆಯ ಮೌಲ್ಯಮಾಪನ ಪೂರ್ಣಗೊಂಡಿದೆ',
      completeSubtitle: 'ಈ 10-ಪ್ರಶ್ನೆಗಳ ಹೊಂದಾಣಿಕೆಯ ಪರೀಕ್ಷೆಯ ಆಧಾರದ ಮೇಲೆ ನಿಮ್ಮ ಭದ್ರತಾ ಜಾಗೃತಿ ಪ್ರೊಫೈಲ್ ನವೀಕರಿಸಲಾಗಿದೆ.',
      totalScore: 'ಒಟ್ಟು ಅಂಕ',
      answeredQuestions: 'ಉತ್ತರಿಸಿದ ಪ್ರಶ್ನೆಗಳು',
      overallAccuracy: 'ಒಟ್ಟಾರೆ ನಿಖರತೆ',
      threatRecognition: 'ಬೆದರಿಕೆ ಗುರುತಿಸುವ ದರ',
      readinessTier: 'ಸಿದ್ಧತಾ ಹಂತ',
      adaptiveClassification: 'ಹೊಂದಾಣಿಕೆಯ ವರ್ಗೀಕರಣ',
      tierGuardian: 'ಜಾಗೃತ ರಕ್ಷಕ',
      tierDefender: 'ಸಕ್ರಿಯ ರಕ್ಷಕ',
      tierReinforcement: 'ಹೆಚ್ಚಿನ ಅಭ್ಯಾಸ ಅಗತ್ಯ',
      masteryBreakdown: 'ವಿಷಯವಾರು ಪರಿಣತಿ ವಿವರ:',
      attemptedSummary: '{answered} ರಲ್ಲಿ {correct} ಸರಿ',
      weakArea: 'ಪುನರಾವಲೋಕನ ಅಗತ್ಯ',
      mastered: 'ಪರಿಣತಿ ಪಡೆದಿದೆ',
      roadmapTitle: 'ವೈಯಕ್ತಿಕ ಸುಧಾರಣಾ ಮಾರ್ಗಸೂಚಿ',
      weakIntroPrefix: 'ಈ ಕೆಳಗಿನ ವಿಷಯಗಳಲ್ಲಿ ಹೆಚ್ಚಿನ ಗಮನ ಅಗತ್ಯವಿದೆ ಎಂದು ನಮ್ಮ ವ್ಯವಸ್ಥೆ ಗುರುತಿಸಿದೆ:',
      weakIntroSuffix: 'ಈ ಸುರಕ್ಷತಾ ಅಭ್ಯಾಸಗಳನ್ನು ಅನುಸರಿಸಿ:',
      topicAdvice: {
        'Phishing & Email Scams': 'ಲಿಂಕ್ ಕ್ಲಿಕ್ ಮಾಡುವ ಮೊದಲು ನಿಜವಾದ ಮೂಲ ಡೊಮೇನ್ ಪರಿಶೀಲಿಸಿ ಮತ್ತು ಅನಿರೀಕ್ಷಿತ ಇಮೇಲ್‌ಗಳ ತುರ್ತು ಬೆದರಿಕೆಗಳನ್ನು ನಂಬಬೇಡಿ.',
        'SMS & WhatsApp Scams': 'ತುರ್ತು ಕೊರಿಯರ್, ವಿದ್ಯುತ್ ಬಿಲ್ ಅಥವಾ ಬಹುಮಾನ ಸಂದೇಶಗಳಲ್ಲಿರುವ ವೈಯಕ್ತಿಕ 10-ಅಂಕಿಯ ಸಂಖ್ಯೆಗಳು ಅಥವಾ `.apk` ಲಿಂಕ್‌ಗಳನ್ನು ನಂಬಬೇಡಿ.',
        'UPI & Online Payment Fraud': 'UPI ಸುವರ್ಣ ನಿಯಮ ನೆನಪಿಡಿ: ಹಣ ಕಳುಹಿಸಲು ಮಾತ್ರ UPI PIN ನಮೂದಿಸಿ—ಹಣ ಪಡೆಯಲು ಅಥವಾ QR ಸ್ಕ್ಯಾನ್ ಮಾಡಲು ಎಂದಿಗೂ ಅಲ್ಲ.',
        'OTP & Password Security': 'ಪಾಸ್‌ವರ್ಡ್ ಮ್ಯಾನೇಜರ್‌ನೊಂದಿಗೆ ವಿಶಿಷ್ಟ ಪಾಸ್‌ವರ್ಡ್ ಬಳಸಿ, ಆ್ಯಪ್-ಆಧಾರಿತ 2FA ಸಕ್ರಿಯಗೊಳಿಸಿ ಮತ್ತು OTP ಅನ್ನು ಯಾರಿಗೂ ಹೇಳಬೇಡಿ.',
        'Fake Websites & Suspicious Links': 'ಮೊದಲ `/` ಗಿಂತ ಹಿಂದಿನ ಡೊಮೇನ್ ಅನ್ನು ಬಲದಿಂದ ಎಡಕ್ಕೆ ಓದಿ ಮತ್ತು ಕಾಗುಣಿತ ಪರೀಕ್ಷಿಸಿ—HTTPS ಬೀಗದ ಚಿಹ್ನೆ ಮಾತ್ರ ಸೈಟ್ ಪ್ರಾಮಾಣಿಕವೆಂದು ತೋರಿಸುವುದಿಲ್ಲ.',
        'Social Media Scams': 'ತುರ್ತು ಹಣ ಕಳುಹಿಸುವ ಮೊದಲು ಸ್ನೇಹಿತರ ನೈಜ ಸಂಖ್ಯೆಗೆ ಕರೆ ಮಾಡಿ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ ಮತ್ತು SMS ಕೋಡ್ ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಕೇಳುವ ವಿನಂತಿಗಳನ್ನು ತಿರಸ್ಕರಿಸಿ.',
        'Online Shopping Fraud': 'ಹೊಸ ಸೋಶಿಯಲ್ ಮೀಡಿಯಾ ಅಂಗಡಿಗಳ 85% ನಂಬಲಾಗದ ಡಿಸ್ಕೌಂಟ್ ಮತ್ತು ಮರುಮಾರಾಟ ಆ್ಯಪ್‌ಗಳ QR ಕೋಡ್‌ಗಳಿಂದ ದೂರವಿರಿ.',
        'Banking Fraud': 'ಯಾವುದೇ ಬ್ಯಾಂಕ್ ಅಥವಾ ಪೊಲೀಸರು ATM PIN, CVV, AnyDesk ಸ್ಕ್ರೀನ್-ಶೇರಿಂಗ್ ಅಥವಾ "ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್" ಹಣ ವರ್ಗಾವಣೆ ಕೇಳುವುದಿಲ್ಲ.',
        'Identity Theft': 'ಗುರುತಿನ ಪ್ರತಿ ಹಂಚುವಾಗ Masked ಆಧಾರ್ ಬಳಸಿ, ಆಧಾರ್ ಬಯೋಮೆಟ್ರಿಕ್ಸ್ ಲಾಕ್ ಮಾಡಿ ಮತ್ತು TAFCOP ನಲ್ಲಿ ನಿಮ್ಮ SIM ದಾಖಲೆ ಪರೀಕ್ಷಿಸಿ.',
        'Malware & Ransomware': 'ಕ್ರ್ಯಾಕ್ ಸಾಫ್ಟ್‌ವೇರ್ ಅಥವಾ ಅಪರಿಚಿತ APK ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಬೇಡಿ, Accessibility ಅನುಮತಿ ನಿಯಂತ್ರಿಸಿ ಮತ್ತು ಆಫ್‌ಲೈನ್ ಬ್ಯಾಕಪ್ ಇರಿಸಿ.',
        'Public Wi-Fi Safety': 'ಬ್ಯಾಂಕಿಂಗ್‌ಗೆ ನಿಮ್ಮ 4G/5G ಮೊಬೈಲ್ ಡೇಟಾ (ಅಥವಾ ವಿಶ್ವಾಸಾರ್ಹ VPN) ಬಳಸಿ, ಆಟೋ-ಕನೆಕ್ಟ್ ಆಫ್ ಮಾಡಿ ಮತ್ತು SSL ಎಚ್ಚರಿಕೆ ಗಮನಿಸಿ.',
        'Cyberbullying & Online Privacy': 'ಸಾಮಾಜಿಕ ಖಾತೆಗಳನ್ನು Private ಆಗಿಡಿ, WhatsApp ಗುಂಪು ಅನುಮತಿ "My Contacts" ಗೆ ಸೀಮಿತಗೊಳಿಸಿ ಮತ್ತು ಕಿರುಕುಳದ ಸಾಕ್ಷಿ ಉಳಿಸಿ ವರದಿ ಮಾಡಿ.',
        'AI-Generated Scams & Deepfakes': 'AI ಧ್ವನಿ ನಕಲು ತಪ್ಪಿಸಲು ಕುಟುಂಬದ ರಹಸ್ಯ ಕೋಡ್ ಪದ ಬಳಸಿ ಮತ್ತು ಸೆಲೆಬ್ರಿಟಿ ಟ್ರೇಡಿಂಗ್ ಜಾಹೀರಾತುಗಳನ್ನು ಡೀಪ್‌ಫೇಕ್ ವಂಚನೆ ಎಂದು ಪರಿಗಣಿಸಿ.',
        'Safe Internet Browsing': 'ಬ್ರೌಸರ್ ಅನ್ನು ಯಾವಾಗಲೂ ಅಪ್‌ಡೇಟ್ ಮಾಡಿ, ಅನಪೇಕ್ಷಿತ ನೋಟಿಫಿಕೇಶನ್‌ಗಳನ್ನು Block ಮಾಡಿ ಮತ್ತು ಲಾಗಿನ್ ಮುನ್ನ URL ಪರಿಶೀಲಿಸಿ.',
      },
      excellentFeedback: 'ಅದ್ಭುತ ರಕ್ಷಣಾ ಜಾಗೃತಿ! ಪರೀಕ್ಷಿಸಿದ ಎಲ್ಲಾ ವಿಭಾಗಗಳಲ್ಲಿ ನೀವು ವಂಚನೆಗಳನ್ನು ಯಶಸ್ವಿಯಾಗಿ ಗುರುತಿಸಿದ್ದೀರಿ. ನಮ್ಮ 210 ಪ್ರಶ್ನೆಗಳ ಸಂಗ್ರಹದಿಂದ ಹೊಸ ಪ್ರಶ್ನೆಗಳನ್ನು ಅಭ್ಯಾಸ ಮಾಡಲು ಮತ್ತೊಂದು ರಸಪ್ರಶ್ನೆ ಪ್ರಯತ್ನಿಸಿ.',
      studyGuidesBtn: 'ಸಂಬಂಧಿತ ಸುರಕ್ಷತಾ ಮಾರ್ಗದರ್ಶಿ ಓದಿ',
      viewDashboardBtn: 'ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ಪ್ರಗತಿ ನೋಡಿ',
      retakeBtn: 'ಹೊಸ 10-ಪ್ರಶ್ನೆಗಳ ರಸಪ್ರಶ್ನೆ ಪ್ರಾರಂಭಿಸಿ',
      scanMessageBtn: 'ಅನುಮಾನಾಸ್ಪದ ಸಂದೇಶ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ',
      mistakesReviewTitle: 'ತಪ್ಪುಗಳು ಮತ್ತು ತಪ್ಪಾಗಿ ಅರ್ಥೈಸಿದ ಪರಿಕಲ್ಪನೆಗಳ ವಿಮರ್ಶೆ',
      yourAnswerLabel: 'ನಿಮ್ಮ ಉತ್ತರ:',
      correctAnswerLabel: 'ಸರಿಯಾದ ಉತ್ತರ:',
      misunderstoodTitle: 'ಸ್ಪಷ್ಟೀಕರಣ ಅಗತ್ಯವಿರುವ ವಿಷಯಗಳು',
      suggestedDifficultyLabel: 'ಮುಂದಿನ ಶಿಫಾರಸು ಕಠಿಣತೆ:',
      recommendedNextTopicLabel: 'ಮುಂದಿನ ಶಿಫಾರಸು ವಿಷಯ:',
      suggestedGuidesTitle: 'ನಿಮ್ಮ ತಪ್ಪುಗಳಿಗೆ ಸಂಬಂಧಿಸಿದ ಜಾಗೃತಿ ಮಾರ್ಗದರ್ಶಿಗಳು',
      whyWrongPrefix: 'ನಿಮ್ಮ ಆಯ್ಕೆ ಏಕೆ ತಪ್ಪಾಗಿತ್ತು:',
    },
    games: {
      badge: 'ಸಂವಾದಾತ್ಮಕ ಸೈಬರ್ ಭದ್ರತಾ ಸಿಮ್ಯುಲೇಟರ್',
      title: 'ಭದ್ರತಾ ಜಾಗೃತಿ ಸವಾಲುಗಳು',
      subtitle: 'ವಾಸ್ತವಿಕ ಫಿಶಿಂಗ್ ಇಮೇಲ್‌ಗಳು, ನಕಲಿ ಉದ್ಯೋಗ ಆಫರ್‌ಗಳು, OTP ಫೋನ್ ಬಲೆಗಳು ಮತ್ತು ವಂಚನೆಯ ಬ್ಯಾಂಕ್ SMS ಗಳ ವಿರುದ್ಧ ನಿಮ್ಮ ಪತ್ತೆ ಸಾಮರ್ಥ್ಯವನ್ನು ಪರೀಕ್ಷಿಸಿ. ಪ್ರತಿಯೊಂದು ಸನ್ನಿವೇಶವನ್ನು ಪರಿಶೀಲಿಸಿ ನಿರ್ಧರಿಸಿ: ನಿಜವೋ ಅಥವಾ ವಂಚನೆಯೋ?',
      tabAll: 'ಎಲ್ಲಾ ಸವಾಲುಗಳು',
      tabRealOrFake: 'ನಿಜ vs ನಕಲಿ',
      tabPhishingUrl: 'URL ಪರಿಶೀಲಕ',
      tabFakeJob: 'ನಕಲಿ ಉದ್ಯೋಗ ಬಲೆ',
      tabLottery: 'ಲಾಟರಿ ವಂಚನೆ',
      tabOtp: 'OTP ಸಿಮ್ಯುಲೇಟರ್',
      challengeLabel: 'ಸವಾಲು:',
      scoreLabel: 'ಅಂಕ:',
      streakLabel: 'ಸರಣಿ:',
      resetSession: 'ಸೆಷನ್ ಮರುಹೊಂದಿಸಿ',
      senderHeaderLabel: 'ಕಳುಹಿಸಿದವರ ಹೆಡರ್:',
      payloadHeading: 'ಬಂದಿರುವ ಸಂದೇಶದ ವಿವರ',
      choiceLegit: 'ಅಧಿಕೃತ ಮತ್ತು ಸುರಕ್ಷಿತ ಸಂದೇಶ',
      choiceScam: 'ಮೋಸದ ವಂಚನೆ / ಫಿಶಿಂಗ್',
      correctTitle: 'ನಿಖರವಾಗಿದೆ! ಸರಿಯಾದ ಮೌಲ್ಯಮಾಪನ.',
      incorrectTitle: 'ಬಲೆಗೆ ಬಿದ್ದಿದ್ದೀರಿ! ತಪ್ಪು ಉತ್ತರ.',
      classifiedPrefix: 'ಈ ಸಂದೇಶವನ್ನು ಅಧಿಕೃತವಾಗಿ ಹೀಗೆ ವರ್ಗೀಕರಿಸಲಾಗಿದೆ:',
      classifiedScam: 'ಅಪಾಯಕಾರಿ ಸೈಬರ್ ವಂಚನೆ',
      classifiedLegit: 'ಅಧಿಕೃತ ಮತ್ತು ಸುರಕ್ಷಿತ ಸಂವಹನ',
      indicatorsHeading: 'ಪ್ರಮುಖ ಸೂಚಕಗಳು ಮತ್ತು ಗುರುತುಗಳು:',
      whyHappensPrefix: 'ಇದು ಏಕೆ ಸಂಭವಿಸುತ್ತದೆ:',
      recommendedActionPrefix: 'ಶಿಫಾರಸು ಮಾಡಲಾದ ಕ್ರಮ:',
      nextChallenge: 'ಮುಂದಿನ ಸವಾಲು',
      personalizedCoachTitle: 'ಕಾರ್ಯಕ್ಷಮತೆ ಆಧಾರಿತ ಪ್ರತಿಕ್ರಿಯೆ',
      categoryAccuracyLabel: 'ವರ್ಗದ ನಿಖರತೆ:',
      tryHarderBtn: 'ಮುಂದಿನ ಸವಾಲಿನ ವರ್ಗ ಪ್ರಯತ್ನಿಸಿ',
      reviewGuideBtn: 'ಸಂಬಂಧಿತ ಮಾರ್ಗದರ್ಶಿ ಓದಿ',
    },
    dashboard: {
      defaultUser: 'ಸೈಬರ್ ರಕ್ಷಕ',
      firestoreSynced: 'Firestore ಸಿಂಕ್ ಆಗಿದೆ',
      localSessionBtn: 'ಸ್ಥಳೀಯ ಸೆಷನ್ (ಸ್ಥಿತಿ ನೋಡಲು ಕ್ಲಿಕ್ ಮಾಡಿ)',
      signOut: 'ಸೈನ್ ಔಟ್',
      metricsBadge: 'ಕಲಿಕಾ ಪ್ರಗತಿ ಮತ್ತು ಚಟುವಟಿಕೆ ಅಂಕಿಅಂಶಗಳು',
      kpiQuizzes: 'ಪ್ರಯತ್ನಿಸಿದ ರಸಪ್ರಶ್ನೆಗಳು',
      kpiQuizzesSub: 'ಹೊಂದಾಣಿಕೆಯ ಮೌಲ್ಯಮಾಪನಗಳು',
      kpiQuestions: 'ಉತ್ತರಿಸಿದ ಪ್ರಶ್ನೆಗಳು',
      kpiQuestionsSub: '{count} ಸರಿಯಾಗಿ ಉತ್ತರಿಸಲಾಗಿದೆ',
      kpiAccuracy: 'ಜಾಗೃತಿ ನಿಖರತೆ',
      kpiAccuracySub: 'ಒಟ್ಟಾರೆ ಯಶಸ್ಸಿನ ದರ',
      kpiScans: 'ಪರಿಶೀಲಿಸಿದ ವಂಚನೆಗಳು',
      kpiScansSub: 'ದಾಖಲಾದ ಬೆದರಿಕೆ ಪರಿಶೀಲನೆಗಳು',
      weakAreasTitle: 'ಗುರುತಿಸಲಾದ ದುರ್ಬಲ ಕ್ಷೇತ್ರಗಳು (ಪುನರಾವಲೋಕನ ಅಗತ್ಯ)',
      weakAreasDesc: 'ಇತ್ತೀಚಿನ ಮೌಲ್ಯಮಾಪನಗಳಲ್ಲಿನ ತಪ್ಪು ಉತ್ತರಗಳ ಆಧಾರದ ಮೇಲೆ ಈ ವಿಷಯಗಳನ್ನು ಗುರುತಿಸಲಾಗಿದೆ:',
      targetedDrill: 'ಗುರಿ ಅಭ್ಯಾಸ',
      noWeaknessesTitle: 'ಯಾವುದೇ ಗಂಭೀರ ದೌರ್ಬಲ್ಯಗಳು ಕಂಡುಬಂದಿಲ್ಲ!',
      noWeaknessesDesc: 'ಹೊಸ ದಾಳಿ ವಿಧಾನಗಳಲ್ಲಿ ನಿಮ್ಮ ತಿಳುವಳಿಕೆಯನ್ನು ಪರೀಕ್ಷಿಸಲು ಹೊಂದಾಣಿಕೆಯ ರಸಪ್ರಶ್ನೆ ತೆಗೆದುಕೊಳ್ಳಿ.',
      strengthsTitle: 'ಪ್ರದರ್ಶಿಸಿದ ಸಾಮರ್ಥ್ಯಗಳು',
      strengthsDesc: 'ಈ ಕೆಳಗಿನ ವಿಭಾಗಗಳಲ್ಲಿ ಬೆದರಿಕೆ ಮಾದರಿಗಳನ್ನು ಗುರುತಿಸುವಲ್ಲಿ ನೀವು ಉತ್ತಮ ನಿಖರತೆ ತೋರಿಸಿದ್ದೀರಿ:',
      verifiedBadge: 'ದೃಢೀಕೃತ',
      noStrengthsDesc: 'ನಿಮ್ಮ ದೃಢೀಕೃತ ಸಾಮರ್ಥ್ಯಗಳನ್ನು ಸ್ಥಾಪಿಸಲು ನಿಮ್ಮ ಮೊದಲ ಹೊಂದಾಣಿಕೆಯ ರಸಪ್ರಶ್ನೆಯನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ.',
      historyTitle: 'ವಂಚನೆ ಪರಿಶೀಲನಾ ಇತಿಹಾಸ',
      historySubtitle: 'ಹಿಂದೆ ಪರಿಶೀಲಿಸಿದ ಸಂದೇಶಗಳು, SMS, ಇಮೇಲ್‌ಗಳು ಮತ್ತು URL ಗಳ ದಾಖಲೆಗಳು',
      filterAll: 'ಎಲ್ಲಾ ಅಪಾಯದ ಮಟ್ಟಗಳು',
      filterHigh: 'ಹೆಚ್ಚಿನ ಅಪಾಯ ಮಾತ್ರ',
      filterMedium: 'ಮಧ್ಯಮ ಅಪಾಯ',
      filterLow: 'ಕಡಿಮೆ ಅಪಾಯ',
      filterNoRisk: 'ಅಪಾಯವಿಲ್ಲ (ಸುರಕ್ಷಿತ)',
      newScan: 'ಹೊಸ ಸ್ಕ್ಯಾನ್',
      senderPrefix: 'ಕಳುಹಿಸಿದವರು:',
      viewFullReport: 'ಪೂರ್ಣ ವರದಿ ನೋಡಿ',
      emptyTitle: 'ಯಾವುದೇ ಸ್ಕ್ಯಾನ್ ದಾಖಲೆಗಳು ಕಂಡುಬಂದಿಲ್ಲ',
      emptyDesc: 'ನೀವು ಇನ್ನೂ ಯಾವುದೇ ಅನುಮಾನಾಸ್ಪದ ಸಂದೇಶಗಳು ಅಥವಾ URL ಗಳನ್ನು ಸ್ಕ್ಯಾನ್ ಮಾಡಿಲ್ಲ. ಪರಿಶೀಲಿಸಲು AI ವಂಚನೆ ಪರೀಕ್ಷಕಕ್ಕೆ ಹೋಗಿ.',
      scanFirstBtn: 'ಮೊದಲ ಸಂದೇಶ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ',
      modalTitleSuffix: 'ಪರಿಶೀಲನಾ ವಿವರಗಳು',
      rawPayloadLabel: 'ಮೂಲ ಸಂದೇಶ ಪಠ್ಯ:',
      riskAssessmentLabel: 'ಅಪಾಯದ ಮೌಲ್ಯಮಾಪನ:',
      scorePrefix: 'ಅಂಕ:',
      recommendedActionsLabel: 'ಶಿಫಾರಸು ಮಾಡಲಾದ ಕ್ರಮಗಳು:',
      readinessLabels: {
        'Cyber Recruit (Level 1)': 'ಸೈಬರ್ ನೇಮಕಾತಿ (ಹಂತ 1)',
        'Vigilant Defender (Level 2)': 'ಜಾಗೃತ ರಕ್ಷಕ (ಹಂತ 2)',
        'Vigilant Cyber Guardian (Level 4)': 'ಜಾಗೃತ ಸೈಬರ್ ಕಾವಲುಗಾರ (ಹಂತ 4)',
        'Cyber Guardian (Level 3)': 'ಸೈಬರ್ ಕಾವಲುಗಾರ (ಹಂತ 3)',
        'Master Cyber Shield (Level 5)': 'ಮಾಸ್ಟರ್ ಸೈಬರ್ ಶೀಲ್ಡ್ (ಹಂತ 5)',
      },
      recEngineTitle: 'ವೈಯಕ್ತಿಕ ಕಲಿಕೆ ಮತ್ತು ಸುರಕ್ಷತಾ ಶಿಫಾರಸುಗಳು',
      insufficientDataBadge: 'ಆರಂಭಿಕ ಮಾರ್ಗದರ್ಶಿ (ಇನ್ನೂ ಚಟುವಟಿಕೆ ದಾಖಲಾಗಿಲ್ಲ)',
      recommendedNextTopicLabel: 'ಮುಂದಿನ ಶಿಫಾರಸು ವಿಷಯ',
      suggestedQuizLevelLabel: 'ಶಿಫಾರಸು ಕ್ವಿಜ್ ಮಟ್ಟ',
      learningProgressLabel: 'ಒಟ್ಟಾರೆ ಕಲಿಕಾ ಪ್ರಗತಿ',
      awarenessProgressLabel: 'ಜಾಗೃತಿ ಮಾರ್ಗದರ್ಶಿಗಳು',
      gamesProgressLabel: 'ಸೈಬರ್ ಆಟಗಳು',
      openRecommendedGuideBtn: 'ಶಿಫಾರಸು ಮಾರ್ಗದರ್ಶಿ ಓದಿ',
      startRecommendedQuizBtn: 'ಶಿಫಾರಸು ಕ್ವಿಜ್ ಪ್ರಾರಂಭಿಸಿ',
      insufficientWeakTitle: 'ಇನ್ನೂ ಚಟುವಟಿಕೆ ದಾಖಲಾಗಿಲ್ಲ — ಸುಧಾರಣಾ ಕ್ಷೇತ್ರಗಳನ್ನು ಗುರುತಿಸಲು ಕ್ವಿಜ್ ಅಥವಾ ಆಟ ಪ್ರಯತ್ನಿಸಿ.',
    },
    auth: {
      signInTitle: 'CyberShield ಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ',
      registerTitle: 'ರಕ್ಷಕ ಖಾತೆ ರಚಿಸಿ',
      subtitle: 'ನಿಮ್ಮ ಬೆದರಿಕೆ ಸಿದ್ಧತಾ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ಮತ್ತು ವೈಯಕ್ತಿಕ ಸ್ಕ್ಯಾನ್ ಇತಿಹಾಸವನ್ನು ಪ್ರವೇಶಿಸಿ',
      firebaseBannerTitle: 'Firebase ದೃಢೀಕರಣ ಸೆಟಪ್ ಅಗತ್ಯವಿದೆ',
      firebaseBannerDesc: 'ಈ ಪರಿಸರದಲ್ಲಿ ಲೈವ್ Firebase ವಿವರಗಳನ್ನು ಇನ್ನೂ ಕಾನ್ಫಿಗರ್ ಮಾಡಲಾಗಿಲ್ಲ. ನಕಲಿ ಕ್ಲೌಡ್ ದೃಢೀಕರಣವನ್ನು ನಾವು ಬಳಸುವುದಿಲ್ಲ. ನೀವು ಸ್ಥಳೀಯ ಸೆಷನ್ ಮೂಲಕ ವೇದಿಕೆಯನ್ನು ಸುಲಭವಾಗಿ ಬಳಸಬಹುದು.',
      startLocalBtn: 'ಈಗಲೇ ಸ್ಥಳೀಯ ಸೆಷನ್ ಪ್ರಾರಂಭಿಸಿ',
      setupGuideBtn: 'ಸೆಟಪ್ ಮಾರ್ಗದರ್ಶಿ',
      signInTab: 'ಸೈನ್ ಇನ್',
      registerTab: 'ನೋಂದಣಿ',
      displayNameLabel: 'ಪ್ರದರ್ಶನ ಹೆಸರು',
      displayNamePlaceholder: 'ಉದಾ. ಅನನ್ಯಾ ರಾವ್',
      emailLabel: 'ಇಮೇಲ್ ವಿಳಾಸ',
      emailPlaceholder: 'name@example.com',
      passwordLabel: 'ಪಾಸ್‌ವರ್ಡ್',
      confirmPasswordLabel: 'ಪಾಸ್‌ವರ್ಡ್ ದೃಢೀಕರಿಸಿ',
      strengthPrefix: 'ಶಕ್ತಿ:',
      charsSuffix: 'ಅಕ್ಷರಗಳು',
      strengthNone: 'ಇಲ್ಲ',
      strengthWeak: 'ದುರ್ಬಲ',
      strengthModerate: 'ಮಧ್ಯಮ',
      strengthStrong: 'ಬಲವಾದ ಮತ್ತು ಸುರಕ್ಷಿತ',
      authenticatingBtn: 'ದೃಢೀಕರಿಸಲಾಗುತ್ತಿದೆ...',
      signInSubmit: 'ಖಾತೆಗೆ ಸೈನ್ ಇನ್ ಮಾಡಿ',
      registerSubmit: 'ಖಾತೆ ನೋಂದಾಯಿಸಿ',
      guestContinueBtn: 'ಅತಿಥಿಯಾಗಿ ಮುಂದುವರಿಯಿರಿ (ಸ್ಥಳೀಯ ಸೆಷನ್)',
      errRequired: 'ದಯವಿಟ್ಟು ಎಲ್ಲಾ ಅಗತ್ಯ ಕ್ಷೇತ್ರಗಳನ್ನು ಭರ್ತಿ ಮಾಡಿ.',
      errPwdLength: 'ಪಾಸ್‌ವರ್ಡ್ ಕನಿಷ್ಠ 8 ಅಕ್ಷರಗಳನ್ನು ಹೊಂದಿರಬೇಕು.',
      errPwdWeak: 'ಪಾಸ್‌ವರ್ಡ್ ತುಂಬಾ ದುರ್ಬಲವಾಗಿದೆ. ಅಕ್ಷರಗಳು, ಸಂಖ್ಯೆಗಳು ಮತ್ತು ಚಿಹ್ನೆಗಳನ್ನು ಸೇರಿಸಿ.',
      errPwdMatch: 'ಪಾಸ್‌ವರ್ಡ್‌ಗಳು ಹೊಂದಿಕೆಯಾಗುತ್ತಿಲ್ಲ.',
      errFirebaseMissing: 'ಈ ಪ್ರಾಜೆಕ್ಟ್‌ನಲ್ಲಿ Firebase ದೃಢೀಕರಣ ವಿವರಗಳನ್ನು ಇನ್ನೂ ಕಾನ್ಫಿಗರ್ ಮಾಡಲಾಗಿಲ್ಲ. ದಯವಿಟ್ಟು ಕೆಳಗಿನ "ಸ್ಥಳೀಯ ಸೆಷನ್ ಪ್ರಾರಂಭಿಸಿ" ಕ್ಲಿಕ್ ಮಾಡಿ.',
      errAuthFailed: 'ದೃಢೀಕರಣ ವಿಫಲವಾಗಿದೆ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ವಿವರಗಳನ್ನು ಪರಿಶೀಲಿಸಿ.',
    },
    modals: {
      aboutTitle: 'CyberShield ಬಗ್ಗೆ',
      aboutSub: 'ಸೈಬರ್ ವಂಚನೆ ಪತ್ತೆ ಮತ್ತು ಹೊಂದಾಣಿಕೆಯ ಜಾಗೃತಿ ವ್ಯವಸ್ಥೆ',
      aboutIntro: 'CyberShield ಸೈದ್ಧಾಂತಿಕ ಸಲಹೆ ಮತ್ತು ಸಕ್ರಿಯ ಡಿಜಿಟಲ್ ರಕ್ಷಣೆಯ ನಡುವಿನ ಅಂತರವನ್ನು ಕಡಿಮೆ ಮಾಡಲು ವಿನ್ಯಾಸಗೊಳಿಸಲಾದ ಸಮಗ್ರ ಸೈಬರ್ ಭದ್ರತಾ ವೇದಿಕೆಯಾಗಿದೆ.',
      aboutPillarsTitle: 'ಪ್ರಮುಖ ಸ್ತಂಭಗಳು',
      aboutPillar1Title: 'AI ಬೆದರಿಕೆ ಪರಿಶೀಲಕ:',
      aboutPillar1Desc: 'ತುರ್ತು ಒತ್ತಡ, ಪಾಸ್‌ವರ್ಡ್ ಬೇಡಿಕೆಗಳು ಮತ್ತು ನಕಲಿ ಗುರುತುಗಳಿಗಾಗಿ SMS, WhatsApp, ಇಮೇಲ್ ಮತ್ತು URL ಗಳ ವಿಶ್ಲೇಷಣೆ.',
      aboutPillar2Title: 'ಸಂವಾದಾತ್ಮಕ ದಾಳಿ ಸಿಮ್ಯುಲೇಟರ್:',
      aboutPillar2Desc: 'ಮೋಸದ ಲಿಂಕ್‌ಗಳು, ನಕಲಿ ಉದ್ಯೋಗ ಆಫರ್‌ಗಳು ಮತ್ತು ಫೋನ್ ವಂಚನೆಗಳನ್ನು ಬಯಲಿಗೆಳೆಯುವ ಪ್ರಾಯೋಗಿಕ ಸವಾಲುಗಳು.',
      aboutPillar3Title: 'ಹೊಂದಾಣಿಕೆಯ ಕಲಿಕಾ ಎಂಜಿನ್:',
      aboutPillar3Desc: 'ವೈಯಕ್ತಿಕ ದುರ್ಬಲ ವಿಷಯಗಳನ್ನು ಗುರುತಿಸಿ ಗುರಿಯಿಟ್ಟ ತರಬೇತಿ ಪ್ರಶ್ನೆಗಳನ್ನು ನೀಡುತ್ತದೆ.',
      aboutPillar4Title: 'ಸಮುದಾಯ ಜಾಗೃತಿ ಕೇಂದ್ರ:',
      aboutPillar4Desc: 'UPI ವಂಚನೆ, SIM ಸ್ವಾಪ್ ಮತ್ತು ಆನ್‌ಲೈನ್ ಶಾಪಿಂಗ್ ವಂಚನೆಗಳ ವಿರುದ್ಧ ಪ್ರಾಯೋಗಿಕ ರಕ್ಷಣಾ ಮಾರ್ಗಸೂಚಿಗಳು.',
      contactTitle: 'ಸಂಪರ್ಕ ಮತ್ತು ಘಟನೆ ವರದಿ',
      contactSub: 'ಪ್ರಶ್ನೆಯನ್ನು ಸಲ್ಲಿಸಿ ಅಥವಾ ಹೊಸ ವಂಚನೆ ಮಾದರಿಯನ್ನು ವರದಿ ಮಾಡಿ',
      contactSuccessTitle: 'ವರದಿ ಯಶಸ್ವಿಯಾಗಿ ದಾಖಲಾಗಿದೆ',
      contactSuccessDesc: 'ಸಾಮೂಹಿಕ ಬೆದರಿಕೆ ಜಾಗೃತಿಗೆ ಕೊಡುಗೆ ನೀಡಿದ್ದಕ್ಕಾಗಿ ಧನ್ಯವಾದಗಳು. ನಿಮ್ಮ ವರದಿಯನ್ನು ಸುರಕ್ಷಿತವಾಗಿ ದಾಖಲಿಸಲಾಗಿದೆ.',
      contactNameLabel: 'ನಿಮ್ಮ ಹೆಸರು',
      contactNamePlaceholder: 'ಉದಾ. ಕಿರಣ್ ಕುಮಾರ್',
      contactEmailLabel: 'ಇಮೇಲ್ ವಿಳಾಸ',
      contactEmailPlaceholder: 'name@example.com',
      contactCategoryLabel: 'ವಿಚಾರಣೆ / ವರದಿ ವರ್ಗ',
      catScamReport: 'ಹೊಸ ವಂಚನೆ ತಂತ್ರವನ್ನು ವರದಿ ಮಾಡಿ',
      catFeedback: 'ವೇದಿಕೆಯ ಪ್ರತಿಕ್ರಿಯೆ ಮತ್ತು ಸಲಹೆಗಳು',
      catAcademic: 'ಮಿನಿ-ಪ್ರಾಜೆಕ್ಟ್ / ಶೈಕ್ಷಣಿಕ ಸಹಯೋಗ',
      catBug: 'ತಾಂತ್ರಿಕ ಸಮಸ್ಯೆ / ದೋಷ ವರದಿ',
      contactMsgLabel: 'ಸಂದೇಶ / ವಂಚನೆ ವಿವರಗಳು',
      contactMsgPlaceholder: 'ವಂಚನೆಯ ಸಂದೇಶ, ಕಳುಹಿಸಿದವರ ವಿವರ ಅಥವಾ ನಿಮ್ಮ ಪ್ರತಿಕ್ರಿಯೆಯನ್ನು ವಿವರಿಸಿ...',
      contactSubmit: 'ವರದಿ ಸಲ್ಲಿಸಿ',
      privacyTitle: 'ಗೌಪ್ಯತಾ ನೀತಿ ಮತ್ತು ನೈತಿಕತೆ',
      privacySub: 'ಸೈಬರ್ ರಕ್ಷಣೆಗಾಗಿ ಶೂನ್ಯ-ಡೇಟಾ-ಸಂಗ್ರಹಣಾ ತತ್ವಗಳು',
      privacyIntro: 'CyberShield ಡಿಜಿಟಲ್ ಶುಚಿತ್ವ ಮತ್ತು ಬಳಕೆದಾರರ ಗೌಪ್ಯತೆಗೆ ಬದ್ಧವಾಗಿದೆ. ವಂಚನೆ ಪರಿಶೀಲನೆಗಾಗಿ ಬಳಕೆದಾರರು ಸೂಕ್ಷ್ಮ ಸಂದೇಶಗಳನ್ನು ಸಲ್ಲಿಸುತ್ತಾರೆ ಎಂದು ನಮಗೆ ತಿಳಿದಿದೆ.',
      privacy1Title: '1. ತಾತ್ಕಾಲಿಕ ವಿಷಯ ಪರಿಶೀಲನೆ',
      privacy1Desc: 'ವಂಚನೆ ಪರೀಕ್ಷಕಕ್ಕೆ ಸಲ್ಲಿಸಿದ ಅನುಮಾನಾಸ್ಪದ ಪಠ್ಯ, ಇಮೇಲ್ ಮತ್ತು URL ಗಳನ್ನು ಸುರಕ್ಷಿತ ಸರ್ವರ್-ಸೈಡ್ AI ವಿನಂತಿಗಳ ಮೂಲಕ ವಿಶ್ಲೇಷಿಸಲಾಗುತ್ತದೆ. ನಾವು ಸ್ಕ್ಯಾನ್ ಮಾಡಿದ ಮಾಹಿತಿಯನ್ನು ಮಾರಾಟ ಮಾಡುವುದಿಲ್ಲ.',
      privacy2Title: '2. ಪೂರ್ವನಿಯೋಜಿತವಾಗಿ ಸ್ಥಳೀಯ ಸಂಗ್ರಹಣೆ',
      privacy2Desc: 'Firebase ಕ್ಲೌಡ್ ಸಂಗ್ರಹಣೆ ಕಾನ್ಫಿಗರ್ ಆಗದಿದ್ದಾಗ, ರಸಪ್ರಶ್ನೆ ಫಲಿತಾಂಶಗಳು, ಕಲಿಕಾ ಅಂಕಿಅಂಶಗಳು ಮತ್ತು ಸ್ಕ್ಯಾನ್ ಇತಿಹಾಸವನ್ನು ನಿಮ್ಮ ಬ್ರೌಸರ್‌ನ localStorage ನಲ್ಲಿ ಉಳಿಸಲಾಗುತ್ತದೆ.',
      privacy3Title: '3. AI ಮೌಲ್ಯಮಾಪನಗಳ ಮೇಲಿನ ಸೂಚನೆ',
      privacy3Desc: 'AI ವಂಚನೆ ಪತ್ತೆಯು ಗುರುತಿಸಲಾದ ಬೆದರಿಕೆ ಸೂಚಕಗಳ ಆಧಾರದ ಮೇಲೆ ಮಾರ್ಗದರ್ಶನ ನೀಡುತ್ತದೆ ಮತ್ತು ಇದು ಕಾನೂನುಬದ್ಧ ಪುರಾವೆಯಲ್ಲ. ಯಾವಾಗಲೂ ಸ್ವತಂತ್ರ ಎಚ್ಚರಿಕೆ ವಹಿಸಿ.',
      privacyUnderstood: 'ಅರ್ಥವಾಗಿದೆ',
      firebaseConnectedTitle: 'Firebase ಸಂಪರ್ಕಿತವಾಗಿದೆ',
      firebaseStatusTitle: 'ಸಂಗ್ರಹಣಾ ಎಂಜಿನ್ ಸ್ಥಿತಿ',
      firebaseSub: 'ದೃಢೀಕರಣ ಮತ್ತು ಕ್ಲೌಡ್ ಸಂಗ್ರಹಣಾ ರೋಗನಿರ್ಣಯ',
      firebaseActiveBadge: 'ಕ್ಲೌಡ್ ಡೇಟಾಬೇಸ್ ಸಕ್ರಿಯವಾಗಿದೆ',
      firebaseLocalBadge: 'ಸ್ಥಳೀಯ ಸೆಷನ್ ಮೋಡ್‌ನಲ್ಲಿ ಚಾಲನೆಯಲ್ಲಿದೆ',
      firebaseActiveDesc: 'Firebase ದೃಢೀಕರಣ ಮತ್ತು Firestore ಸಿದ್ಧವಾಗಿವೆ. ಬಳಕೆದಾರರ ದಾಖಲೆಗಳು, ರಸಪ್ರಶ್ನೆ ಪ್ರಗತಿ ಮತ್ತು ಸ್ಕ್ಯಾನ್ ಇತಿಹಾಸವು ನೈಜ ಸಮಯದಲ್ಲಿ ಸಿಂಕ್ ಆಗುತ್ತವೆ.',
      firebaseLocalDesc: 'Firebase ಕಾನ್ಫಿಗರೇಶನ್ ಪ್ರಸ್ತುತ ಸಂಪರ್ಕಗೊಂಡಿಲ್ಲ. ಎಲ್ಲಾ ಸ್ಕ್ಯಾನ್‌ಗಳು, ರಸಪ್ರಶ್ನೆ ಅಂಕಗಳು ಮತ್ತು ಸೆಷನ್ ಸ್ಥಿತಿಗಳನ್ನು ನಿಮ್ಮ ಬ್ರೌಸರ್ localStorage ನಲ್ಲಿ ಟ್ರ್ಯಾಕ್ ಮಾಡಲಾಗುತ್ತದೆ.',
      firebaseSetupHeading: 'Firebase ದೃಢೀಕರಣ ಮತ್ತು Firestore ಅನ್ನು ಹೇಗೆ ಕಾನ್ಫಿಗರ್ ಮಾಡಲಾಗುತ್ತದೆ:',
      firebaseStep1: 'ಪ್ರಾಜೆಕ್ಟ್ ಸೆಟ್ಟಿಂಗ್‌ಗಳನ್ನು ತೆರೆಯಿರಿ ಅಥವಾ Firebase ಏಕೀಕರಣ ಸಾಧನವನ್ನು ಪ್ರಾರಂಭಿಸಿ.',
      firebaseStep2: 'ಪ್ರಾಜೆಕ್ಟ್ ಸೆಟಪ್ ನಿಯಮಗಳನ್ನು ಒಪ್ಪಿಕೊಳ್ಳಿ.',
      firebaseStep3Prefix: 'ನಿಮ್ಮ ಕಾನ್ಫಿಗರೇಶನ್‌ನೊಂದಿಗೆ',
      firebaseStep3Suffix: 'ಫೈಲ್ ರಚಿಸಲಾಗುತ್ತದೆ.',
      firebaseStep4: 'CyberShield ವಿವರಗಳನ್ನು ಗುರುತಿಸಿ ಸ್ಥಳೀಯ ಸೆಷನ್‌ನಿಂದ Cloud Firestore ಗೆ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಬದಲಾಗುತ್ತದೆ.',
      firebaseFooterNote: 'ಕ್ಲೌಡ್ ಸೆಟಪ್‌ಗಾಗಿ ಕಾಯದೆ ನೀವು ಈಗಲೇ ಎಲ್ಲಾ ಆಟಗಳು, AI ವಂಚನೆ ಪರೀಕ್ಷಕ ಮತ್ತು ಹೊಂದಾಣಿಕೆಯ ರಸಪ್ರಶ್ನೆಯನ್ನು ಬಳಸಬಹುದು.',
      firebaseGotIt: 'ಸರಿ, ತಿಳಿಯಿತು',
    },
  },

  hi: {
    common: {
      brandPrefix: 'साइबर',
      brandSuffix: 'शील्ड',
      languageLabel: 'भाषा',
      close: 'बंद करें',
      cancel: 'रद्द करें',
      done: 'पूर्ण',
      dial1930: '1930 डायल करें',
    },
    nav: {
      home: 'होम',
      scanner: 'स्कैम जांचक',
      safety: 'जागरूकता',
      games: 'खेल',
      quiz: 'क्विज़',
      dashboard: 'डैशबोर्ड',
      login: 'लॉगिन',
      loginRegister: 'लॉगिन / पंजीकरण',
      profilePrefix: 'प्रोफ़ाइल',
      toggleMenu: 'नेविगेशन मेनू खोलें',
    },
    footer: {
      mission: 'ऑनलाइन घोटालों का पता लगाएं, डिजिटल खतरों को समझें, और AI विश्लेषण व संवादात्मक सीखने के माध्यम से व्यावहारिक साइबर जागरूकता बढ़ाएं।',
      platformHeading: 'प्लेटफ़ॉर्म',
      scamChecker: 'AI स्कैम जांचक',
      awareness: 'साइबर सुरक्षा जागरूकता',
      games: 'साइबर खेल',
      quiz: 'अनुकूली क्विज़',
      dashboard: 'उपयोगकर्ता डैशबोर्ड',
      infoHeading: 'जानकारी',
      about: 'हमारे बारे में',
      contact: 'संपर्क करें',
      privacy: 'गोपनीयता नीति',
      portal: 'राष्ट्रीय साइबर अपराध पोर्टल',
      fraudTitle: 'साइबर धोखाधड़ी के शिकार हुए?',
      fraudDesc: 'यदि धोखे से पैसे कट गए हैं, तो तुरंत राष्ट्रीय साइबर अपराध हेल्पलाइन से संपर्क करें।',
      dialHelpline: '1930 डायल करें (हेल्पलाइन)',
      copyright: '© 2026 साइबरशील्ड (CyberShield)',
      rights: 'सर्वाधिकार सुरक्षित',
      advisoryNote: 'मूल्यांकन केवल सलाह और अनुमान पर आधारित हैं। लिंक की स्वतंत्र रूप से पुष्टि अवश्य करें।',
    },
    home: {
      welcomePrefix: '',
      welcomeBrand: 'CyberShield',
      welcomeSuffix: ' में आपका स्वागत है',
      heroLine1: 'सुरक्षित रहें। समझदार बनें।',
      heroLine2: 'साइबर सुरक्षित रहें।',
      heroSubtitle: 'ऑनलाइन घोटालों को पहचानें, डिजिटल खतरों को समझें, और इंटरनेट पर सुरक्षित रहने के तरीके सीखें।',
      ctaScan: 'स्कैम जांचें',
      ctaLearn: 'सीखना शुरू करें',
      card1Title: 'AI स्कैम पहचान',
      card1Desc: 'चेतावनी के संकेत, जोखिम स्कोर और सुरक्षा कदम जानने के लिए संदिग्ध SMS, WhatsApp संदेश, ईमेल या URL पेस्ट करें।',
      card1Btn: 'स्कैम जांचक खोलें',
      card2Title: 'साइबर सुरक्षा जागरूकता',
      card2Desc: 'स्पष्ट चेतावनी संकेतों और सुरक्षा उपायों के साथ ऑनलाइन बैंकिंग, UPI, OTP, नौकरी और फ़िशिंग घोटालों को समझें।',
      card2Btn: 'गाइड देखें',
      card3Title: 'अनुकूली शिक्षण क्विज़',
      card3Desc: 'स्मार्ट क्विज़ से अपनी समझ परखें जो आपकी सटीकता के अनुसार कठिनाई बदलती है और कमजोर विषयों को मजबूत करती है।',
      card3Btn: 'क्विज़ शुरू करें',
      card4Title: 'साइबर सुरक्षा खेल',
      card4Desc: 'फ़िशिंग URL, नकली नौकरी के झांसे, लॉटरी धोखाधड़ी और OTP ठगी पर आधारित असली-या-नकली चुनौतियाँ खेलें।',
      card4Btn: 'चुनौतियाँ खेलें',
      dashCardTitle: 'उपयोगकर्ता डैशबोर्ड और प्रगति',
      dashCardDesc: 'क्विज़ सटीकता, कमजोर विषय और पिछली स्कैम जांच का रिकॉर्ड ट्रैक करें।',
      dashCardBtn: 'प्रगति देखें',
      profileCardTitle: 'रक्षक प्रोफ़ाइल और खाता',
      profileCardDesc: 'अपनी सीखने की प्रगति और स्कैन इतिहास सहेजने के लिए साइन इन या पंजीकरण करें।',
      profileCardBtn: 'प्रोफ़ाइल खोलें',
      featureGames: 'साइबर खेल',
      featureDashboard: 'डैशबोर्ड',
      featureProfile: 'मेरी प्रोफ़ाइल',
    },
    scanner: {
      badge: 'रियल-टाइम खतरा निरीक्षक',
      title: 'AI स्कैम पहचान इंजन',
      subtitle: 'संदिग्ध SMS, WhatsApp संदेश, धोखाधड़ी वाले ईमेल या फ़िशिंग URL पेस्ट करें। हमारा सर्वर-साइड AI तात्कालिक दबाव, वित्तीय जाल, OTP मांग और नकली पहचान के प्रयासों का विश्लेषण करता है।',
      formatLabel: 'संदेश का प्रकार चुनें:',
      formatSMS: 'SMS संदेश',
      formatWhatsApp: 'WhatsApp / DM',
      formatEmail: 'फ़िशिंग ईमेल',
      formatURL: 'वेबसाइट लिंक / URL',
      loadSamplesLabel: 'यथार्थवादी परीक्षण उदाहरण लोड करें:',
      senderLabel: 'प्रेषक का नाम या नंबर',
      senderOptional: '(वैकल्पिक संदर्भ)',
      senderPlaceholder: 'जैसे AX-HDFCBK, +91 98452 11000, या refunds@income-tax-gov.site',
      pasteLabel: 'जांच के लिए संदिग्ध संदेश या URL यहाँ पेस्ट करें:',
      charsSuffix: 'अक्षर',
      urlPlaceholder: 'https://security-verify-sbi-portal.online/login...',
      textPlaceholder: 'सटीक SMS, WhatsApp संदेश या ईमेल सामग्री यहाँ पेस्ट करें...',
      emptyError: 'कृपया विश्लेषण के लिए संदिग्ध संदेश, ईमेल या URL पेस्ट या टाइप करें।',
      genericError: 'सामग्री की जांच करने में विफल। कृपया अपना इंटरनेट कनेक्शन जांचें और पुनः प्रयास करें।',
      resetForm: 'फ़ॉर्म रीसेट करें',
      analyseBtn: 'सामग्री का विश्लेषण करें',
      scanningBtn: 'संदेश स्कैन हो रहा है...',
      step1: 'संदेश का विश्लेषण और दबाव डालने वाले शब्दों की पहचान हो रही है...',
      step2: 'डोमेन संरचना, नकली नाम और URL विसंगतियों की जांच हो रही है...',
      step3: 'OTP/PIN/KYC मांग और नकली प्रतिरूपण का विश्लेषण हो रहा है...',
      stepDefault: 'CyberShield AI सुरक्षा मानकों के माध्यम से मूल्यांकन किया जा रहा है...',
      riskClassification: 'खतरा जोखिम वर्गीकरण',
      scoreLabel: 'स्कोर',
      copyReport: 'रिपोर्ट कॉपी करें',
      copied: 'कॉपी हो गया',
      safeLabel: 'सुरक्षित (0)',
      threatIndexLabel: 'गणना किया गया खतरा सूचकांक:',
      criticalLabel: 'गंभीर स्कैम (100)',
      warningSignsHeading: 'पहचाने गए स्कैम चेतावनी संकेत',
      flaggedKeywordsHeading: 'चिह्नित संदिग्ध शब्द और वाक्यांश:',
      aiAnalysisHeading: 'AI खतरा मूल्यांकन विश्लेषण',
      safetyActionsHeading: 'अनुशंसित सुरक्षा कदम',
      disclaimerPrefix: 'महत्वपूर्ण सुरक्षा अस्वीकरण:',
      disclaimerSuffix: 'संदिग्ध लिंक को कभी सीधे न खोलें। हमेशा आधिकारिक बैंक मोबाइल ऐप या सत्यापित हेल्पलाइन के माध्यम से अलर्ट की पुष्टि करें।',
      reportHeader: '[CyberShield स्कैम जांच रिपोर्ट]',
      reportRisk: 'जोखिम स्तर:',
      reportScore: 'स्कोर:',
      reportCategory: 'श्रेणी:',
      reportWarnings: 'चेतावनी संकेत:',
      reportExplanation: 'विवरण:',
      reportActions: 'अनुशंसित सुरक्षा कदम:',
      reportDisclaimer: 'अस्वीकरण: AI मूल्यांकन केवल सलाह है। संदिग्ध लिंक न खोलें।',
      confidenceLabel: 'विश्वसनीयता',
      categoryLabel: 'श्रेणी',
      urlStatusLabel: 'लिंक सत्यापन',
      notVerifiedSafeNote: 'कम जोखिम का अर्थ है कि कोई मजबूत स्कैम संकेत नहीं मिला—यह स्वतंत्र रूप से सत्यापित सुरक्षित नहीं है।',
      detailedRiskLevels: {
        'NO RISK': 'कोई जोखिम नहीं · सुरक्षित संदेश (NO RISK)',
        'LOW RISK': 'कम जोखिम (LOW RISK)',
        'MODERATE RISK': 'मध्यम जोखिम (MEDIUM RISK)',
        'HIGH RISK': 'उच्च जोखिम (HIGH RISK)',
        'CRITICAL RISK': 'उच्च जोखिम · पुष्ट स्कैम',
        'UNCERTAIN – NEEDS VERIFICATION': 'अनिश्चित – पुष्टि आवश्यक (UNCERTAIN)',
      },
      immediateActionLabel: 'तुरंत करने योग्य कार्रवाई',
      precautionsHeading: 'इस संदेश के लिए विशिष्ट सावधानियां',
      learnRelatedGuideBtn: 'संबंधित सुरक्षा गाइड पढ़ें',
    },
    riskLevels: {
      'No Risk': 'कोई जोखिम नहीं',
      'High Risk': 'उच्च जोखिम',
      'Medium Risk': 'मध्यम जोखिम',
      'Low Risk': 'कम जोखिम',
      'Uncertain': 'अनिश्चित',
    },
    safety: {
      badge: 'साइबर सुरक्षा सुझाव केंद्र',
      title: 'साइबर जागरूकता और सुरक्षा सुझाव',
      subtitle: 'ऑनलाइन घोटालों को पहचानने और उनसे बचने के सरल, छोटे और उपयोगी साइबर सुरक्षा सुझाव।',
      searchPlaceholder: 'सुझाव खोजें (जैसे OTP, लिंक, UPI)...',
      allGuides: 'सभी 8 सुझाव',
      categories: {
        'Financial Protection': 'स्क्रीन एक्सेस',
        'Payment Security': 'शिकायत दर्ज करें',
        'Identity & Access': 'OTP और PIN',
        'Web Security': 'लिंक और साइट',
        'Employment Scams': 'नौकरी प्रस्ताव',
        'Social Engineering': 'दोस्तों के अनुरोध',
        'Consumer Fraud': 'सपोर्ट और शॉपिंग',
      },
      howItWorksTitle: 'घोटाला कैसे काम करता है',
      redFlagsTitle: 'चेतावनी संकेत',
      protectionRulesTitle: 'सुरक्षा सुझाव',
      emergencyTitle: 'तुरंत क्या करें',
      emergencyHelplineLabel: 'हेल्पलाइन:',
      noMatchesPrefix: 'आपकी खोज से कोई सुरक्षा गाइड मेल नहीं खाया:',
      clearFilters: 'फ़िल्टर हटाएं',
      progressLabel: 'पूर्ण किए गए गाइड:',
      completedBadge: 'पूर्ण',
      markCompletedBtn: 'पूर्ण के रूप में चिह्नित करें',
      recommendedNextTitle: 'अगला अनुशंसित विषय',
      openGuideBtn: 'गाइड खोलें',
      otherRecommendedLabel: 'आगे यह भी उपयोगी है:',
      testKnowledgeBtn: 'एडैप्टिव क्विज़ में अभ्यास करें',
    },
    quiz: {
      badge: 'रियल-टाइम अनुकूली मूल्यांकन',
      title: 'अनुकूली स्कैम खतरा IQ क्विज़',
      subtitle: 'प्रत्येक क्विज़ 14 साइबर सुरक्षा विषयों पर हमारे 210 प्रश्नों के बैंक से बिना दोहराव के 10 नए प्रश्न चुनता है—आपके प्रदर्शन के अनुसार कठिनाई बढ़ाता है और कमजोर विषयों का अभ्यास कराता है।',
      progressLabel: 'प्रगति:',
      questionProgress: 'प्रश्न {current} / {total}',
      accuracyLabel: 'सटीकता:',
      adaptiveLevelLabel: 'अनुकूली स्तर:',
      reinforcingLabel: 'कमजोर विषय का अभ्यास:',
      difficultyLabel: 'कठिनाई:',
      difficulties: {
        Easy: 'आसान',
        Medium: 'मध्यम',
        Hard: 'कठिन',
      },
      formats: {
        multiple_choice: 'बहुविकल्पीय प्रश्न',
        true_false: 'सही या गलत',
        scam_scenario: 'स्कैम परिदृश्य',
        suspicious_message: 'संदिग्ध संदेश पहचानें',
        safest_action: 'सबसे सुरक्षित कदम',
      },
      topics: {
        'Phishing & Email Scams': 'फ़िशिंग और ईमेल घोटाले',
        'SMS & WhatsApp Scams': 'SMS और WhatsApp घोटाले',
        'UPI & Online Payment Fraud': 'UPI और ऑनलाइन भुगतान धोखाधड़ी',
        'OTP & Password Security': 'OTP और पासवर्ड सुरक्षा',
        'Fake Websites & Suspicious Links': 'नकली वेबसाइटें और संदिग्ध लिंक',
        'Social Media Scams': 'सोशल मीडिया घोटाले',
        'Online Shopping Fraud': 'ऑनलाइन शॉपिंग धोखाधड़ी',
        'Banking Fraud': 'बैंकिंग धोखाधड़ी',
        'Identity Theft': 'पहचान की चोरी',
        'Malware & Ransomware': 'मैलवेयर और रैंसमवेयर',
        'Public Wi-Fi Safety': 'सार्वजनिक Wi-Fi सुरक्षा',
        'Cyberbullying & Online Privacy': 'साइबरबुलिंग और ऑनलाइन निजता',
        'AI-Generated Scams & Deepfakes': 'AI घोटाले और डीपफेक',
        'Safe Internet Browsing': 'सुरक्षित इंटरनेट ब्राउज़िंग',
        'Banking & UPI Scams': 'बैंकिंग और UPI घोटाले',
        'Phishing & Email Fraud': 'फ़िशिंग और ईमेल धोखाधड़ी',
        'OTP & Identity Theft': 'OTP और पहचान की चोरी',
        'Job & Social Engineering': 'नौकरी और सोशल इंजीनियरिंग',
        'Web & App Security': 'वेब और ऐप सुरक्षा',
      },
      confirmBtn: 'उत्तर की पुष्टि करें',
      nextBtn: 'अगला प्रश्न',
      viewResultsBtn: 'विस्तृत परिणाम देखें',
      correctBanner: 'बहुत बढ़िया! सही उत्तर।',
      incorrectBanner: 'गलत उत्तर। सही विकल्प ({letter}) था।',
      explanationHeading: 'सुरक्षा विवरण:',
      redFlagsHeading: 'पहचानने योग्य खतरे के संकेत:',
      ruleOfThumb: 'मुख्य नियम:',
      completeTitle: 'अनुकूली मूल्यांकन पूर्ण',
      completeSubtitle: 'इस 10-प्रश्न अनुकूली सत्र के आधार पर आपकी सुरक्षा जागरूकता प्रोफ़ाइल अपडेट कर दी गई है।',
      totalScore: 'कुल स्कोर',
      answeredQuestions: 'उत्तर दिए गए प्रश्न',
      overallAccuracy: 'कुल सटीकता',
      threatRecognition: 'खतरा पहचान दर',
      readinessTier: 'तैयारी स्तर',
      adaptiveClassification: 'अनुकूली वर्गीकरण',
      tierGuardian: 'सतर्क रक्षक',
      tierDefender: 'सक्रिय रक्षक',
      tierReinforcement: 'अधिक अभ्यास आवश्यक',
      masteryBreakdown: 'श्रेणीवार दक्षता विवरण:',
      attemptedSummary: '{answered} में से {correct} सही',
      weakArea: 'समीक्षा आवश्यक',
      mastered: 'दक्षता प्राप्त',
      roadmapTitle: 'व्यक्तिगत सुधार रोडमैप',
      weakIntroPrefix: 'हमारे अनुकूली इंजन ने पाया कि आपको इन विषयों में अधिक सावधानी की आवश्यकता है:',
      weakIntroSuffix: 'इन अनुशंसित सुरक्षा आदतों पर ध्यान दें:',
      topicAdvice: {
        'Phishing & Email Scams': 'लिंक पर क्लिक करने से पहले असली रूट डोमेन जांचें और अनचाहे ईमेल की जल्दबाजी भरी धमकियों पर भरोसा न करें।',
        'SMS & WhatsApp Scams': 'जरूरी कूरियर, बिजली बिल या इनाम संदेशों में दिए निजी 10-अंकीय नंबरों या `.apk`/छोटे लिंक पर कभी भरोसा न करें।',
        'UPI & Online Payment Fraud': 'UPI का सुनहरा नियम याद रखें: UPI PIN केवल पैसे भेजने के लिए डाला जाता है—पैसे पाने या QR स्कैन करने के लिए कभी नहीं।',
        'OTP & Password Security': 'पासवर्ड मैनेजर के साथ मजबूत व अलग पासवर्ड रखें, ऐप-आधारित 2FA चालू करें और OTP कोड कभी किसी को न बताएं।',
        'Fake Websites & Suspicious Links': 'पहले `/` से पहले डोमेन को दाएं से बाएं पढ़कर सटीक स्पेलिंग जांचें—केवल HTTPS ताला साइट के असली होने का सबूत नहीं है।',
        'Social Media Scams': 'आपातकाल में पैसे भेजने से पहले दोस्त के असली नंबर पर कॉल कर पुष्टि करें और SMS कोड स्क्रीनशॉट मांगने वालों से बचें।',
        'Online Shopping Fraud': 'नए सोशल मीडिया स्टोर के अवास्तविक 85% छूट विज्ञापनों और रीसेल ऐप पर खरीदार के भेजे QR कोड से दूर रहें।',
        'Banking Fraud': 'कोई भी बैंक या पुलिस कभी ATM PIN, CVV, AnyDesk स्क्रीन-शेयरिंग या "डिजिटल अरेस्ट" के नाम पर पैसे ट्रांसफर नहीं मांगती।',
        'Identity Theft': 'ID की कॉपी देते समय Masked आधार उपयोग करें, आधार बायोमेट्रिक्स लॉक रखें और TAFCOP व क्रेडिट रिपोर्ट जांचते रहें।',
        'Malware & Ransomware': 'क्रैक सॉफ्टवेयर या अज्ञात APK डाउनलोड न करें, मोबाइल Accessibility अनुमतियाँ सीमित रखें और ऑफलाइन बैकअप सहेजें।',
        'Public Wi-Fi Safety': 'बैंकिंग के लिए 4G/5G मोबाइल डेटा (या विश्वसनीय VPN) उपयोग करें, ऑटो-कनेक्ट बंद रखें और SSL चेतावनी न तोड़ें।',
        'Cyberbullying & Online Privacy': 'सोशल खाते Private रखें, WhatsApp ग्रुप अनुमति "My Contacts" तक सीमित करें और सबूत सहेजकर उत्पीड़कों को ब्लॉक/रिपोर्ट करें।',
        'AI-Generated Scams & Deepfakes': 'AI वॉयस क्लोन से बचने के लिए पारिवारिक गुप्त कोड शब्द तय करें और सेलिब्रिटी "गारंटीड मुनाफा" विज्ञापनों से सावधान रहें।',
        'Safe Internet Browsing': 'ब्राउज़र अपडेट रखें, संदिग्ध साइट नोटिफिकेशन ब्लॉक करें, एक्सटेंशन सीमित रखें और लॉगिन से पहले URL जांचें।',
      },
      excellentFeedback: 'उत्कृष्ट सुरक्षा जागरूकता! आपने सभी श्रेणियों में घोटालों को सफलतापूर्वक पहचाना। हमारे 210 प्रश्नों के बैंक से नए प्रश्न हल करने के लिए फिर से क्विज़ शुरू करें।',
      studyGuidesBtn: 'लक्षित सुरक्षा गाइड पढ़ें',
      viewDashboardBtn: 'डैशबोर्ड प्रगति देखें',
      retakeBtn: 'नया 10-प्रश्नों का क्विज़ शुरू करें',
      scanMessageBtn: 'संदिग्ध संदेश स्कैन करें',
      mistakesReviewTitle: 'गलतियों और भ्रमित अवधारणाओं की समीक्षा',
      yourAnswerLabel: 'आपका उत्तर:',
      correctAnswerLabel: 'सही उत्तर:',
      misunderstoodTitle: 'स्पष्ट करने योग्य मुख्य बिंदु',
      suggestedDifficultyLabel: 'सुझाया गया अगला स्तर:',
      recommendedNextTopicLabel: 'अगला अनुशंसित विषय:',
      suggestedGuidesTitle: 'आपकी गलतियों के लिए लक्षित जागरूकता गाइड',
      whyWrongPrefix: 'यह विकल्प गलत क्यों था:',
    },
    games: {
      badge: 'संवादात्मक साइबर सुरक्षा सिम्युलेटर',
      title: 'सुरक्षा जागरूकता चुनौतियाँ',
      subtitle: 'यथार्थवादी फ़िशिंग ईमेल, नकली नौकरी प्रस्ताव, OTP कॉल जाल और फर्जी बैंक SMS के विरुद्ध अपनी पहचान क्षमता परखें। प्रत्येक स्थिति जांचें और तय करें: असली या स्कैम?',
      tabAll: 'सभी चुनौतियाँ',
      tabRealOrFake: 'असली बनाम नकली',
      tabPhishingUrl: 'URL डिक्रिप्टर',
      tabFakeJob: 'नकली नौकरी जाल',
      tabLottery: 'लॉटरी धोखाधड़ी',
      tabOtp: 'OTP सिम्युलेटर',
      challengeLabel: 'चुनौती:',
      scoreLabel: 'स्कोर:',
      streakLabel: 'लगातार सही:',
      resetSession: 'सत्र रीसेट करें',
      senderHeaderLabel: 'प्रेषक हेडर:',
      payloadHeading: 'आने वाला संदेश',
      choiceLegit: 'वैध और सुरक्षित संदेश',
      choiceScam: 'भ्रामक स्कैम / फ़िशिंग',
      correctTitle: 'बिल्कुल सही! सटीक मूल्यांकन।',
      incorrectTitle: 'जाल में फंस गए! गलत उत्तर।',
      classifiedPrefix: 'इस संदेश को आधिकारिक तौर पर इस रूप में वर्गीकृत किया गया है:',
      classifiedScam: 'एक खतरनाक साइबर स्कैम',
      classifiedLegit: 'एक वैध और सुरक्षित संदेश',
      indicatorsHeading: 'मुख्य संकेत और पहचान चिह्न:',
      whyHappensPrefix: 'ऐसा क्यों होता है:',
      recommendedActionPrefix: 'अनुशंसित कार्रवाई:',
      nextChallenge: 'अगली चुनौती',
      personalizedCoachTitle: 'प्रदर्शन-आधारित फीडबैक',
      categoryAccuracyLabel: 'श्रेणी सटीकता:',
      tryHarderBtn: 'अगली चुनौती श्रेणी आज़माएं',
      reviewGuideBtn: 'संबंधित गाइड पढ़ें',
    },
    dashboard: {
      defaultUser: 'साइबर रक्षक',
      firestoreSynced: 'Firestore सिंक सक्रिय',
      localSessionBtn: 'स्थानीय सत्र (स्थिति देखने के लिए क्लिक करें)',
      signOut: 'साइन आउट',
      metricsBadge: 'सीखने की प्रगति और गतिविधि आंकड़े',
      kpiQuizzes: 'प्रयास की गई क्विज़',
      kpiQuizzesSub: 'अनुकूली मूल्यांकन',
      kpiQuestions: 'उत्तर दिए गए प्रश्न',
      kpiQuestionsSub: '{count} सही उत्तर दिए गए',
      kpiAccuracy: 'जागरूकता सटीकता',
      kpiAccuracySub: 'कुल सफलता दर',
      kpiScans: 'जांचे गए स्कैम',
      kpiScansSub: 'दर्ज की गई खतरा जांच',
      weakAreasTitle: 'पहचाने गए कमजोर क्षेत्र (समीक्षा आवश्यक)',
      weakAreasDesc: 'हाल के मूल्यांकनों में गलत उत्तरों के आधार पर इन विषयों को चिह्नित किया गया है:',
      targetedDrill: 'लक्षित अभ्यास',
      noWeaknessesTitle: 'कोई गंभीर कमजोरी नहीं मिली!',
      noWeaknessesDesc: 'नए साइबर खतरों में अपनी तैयारी परखने के लिए अनुकूली क्विज़ लें।',
      strengthsTitle: 'प्रदर्शित क्षमताएं',
      strengthsDesc: 'इन विषयों में खतरे के पैटर्न पहचानने में आपने लगातार उच्च सटीकता दिखाई है:',
      verifiedBadge: 'सत्यापित',
      noStrengthsDesc: 'अपनी सत्यापित दक्षताएं स्थापित करने के लिए पहली अनुकूली क्विज़ पूरी करें।',
      historyTitle: 'स्कैम जांच इतिहास',
      historySubtitle: 'पहले जांचे गए संदेशों, SMS, ईमेल और URL का रिकॉर्ड',
      filterAll: 'सभी जोखिम स्तर',
      filterHigh: 'केवल उच्च जोखिम',
      filterMedium: 'मध्यम जोखिम',
      filterLow: 'कम जोखिम',
      filterNoRisk: 'कोई जोखिम नहीं (सुरक्षित)',
      newScan: 'नया स्कैन',
      senderPrefix: 'प्रेषक:',
      viewFullReport: 'पूरी रिपोर्ट देखें',
      emptyTitle: 'कोई स्कैन रिकॉर्ड नहीं मिला',
      emptyDesc: 'आपने अभी तक कोई संदिग्ध संदेश या URL स्कैन नहीं किया है। जांच करने के लिए AI स्कैम जांचक पर जाएं।',
      scanFirstBtn: 'पहला संदेश स्कैन करें',
      modalTitleSuffix: 'जांच विवरण',
      rawPayloadLabel: 'मूल संदेश सामग्री:',
      riskAssessmentLabel: 'जोखिम मूल्यांकन:',
      scorePrefix: 'स्कोर:',
      recommendedActionsLabel: 'अनुशंसित कदम:',
      readinessLabels: {
        'Cyber Recruit (Level 1)': 'साइबर रंगरूट (स्तर 1)',
        'Vigilant Defender (Level 2)': 'सतर्क रक्षक (स्तर 2)',
        'Vigilant Cyber Guardian (Level 4)': 'सतर्क साइबर प्रहरी (स्तर 4)',
        'Cyber Guardian (Level 3)': 'साइबर प्रहरी (स्तर 3)',
        'Master Cyber Shield (Level 5)': 'मास्टर साइबर शील्ड (स्तर 5)',
      },
      recEngineTitle: 'व्यक्तिगत शिक्षण और सुरक्षा सुझाव',
      insufficientDataBadge: 'प्रारंभिक मार्गदर्शन (अभी कोई गतिविधि दर्ज नहीं)',
      recommendedNextTopicLabel: 'अगला अनुशंसित विषय',
      suggestedQuizLevelLabel: 'सुझाया गया क्विज़ स्तर',
      learningProgressLabel: 'समग्र सीखने की प्रगति',
      awarenessProgressLabel: 'जागरूकता गाइड',
      gamesProgressLabel: 'साइबर गेम्स',
      openRecommendedGuideBtn: 'अनुशंसित गाइड पढ़ें',
      startRecommendedQuizBtn: 'अनुशंसित क्विज़ लें',
      insufficientWeakTitle: 'अभी कोई गतिविधि दर्ज नहीं है — सुधार के क्षेत्र पहचानने के लिए क्विज़ या गेम खेलें।',
    },
    auth: {
      signInTitle: 'CyberShield में साइन इन करें',
      registerTitle: 'रक्षक खाता बनाएं',
      subtitle: 'अपने खतरा तैयारी डैशबोर्ड और व्यक्तिगत स्कैन इतिहास तक पहुंचें',
      firebaseBannerTitle: 'Firebase प्रमाणीकरण सेटअप आवश्यक है',
      firebaseBannerDesc: 'इस वातावरण के लिए लाइव Firebase क्रेडेंशियल अभी कॉन्फ़िगर नहीं हैं। हम नकली क्लाउड प्रमाणीकरण नहीं दिखाते। आप स्थानीय सत्र के साथ प्लेटफ़ॉर्म का आसानी से उपयोग कर सकते हैं।',
      startLocalBtn: 'अभी स्थानीय सत्र शुरू करें',
      setupGuideBtn: 'सेटअप गाइड',
      signInTab: 'साइन इन',
      registerTab: 'पंजीकरण',
      displayNameLabel: 'प्रदर्शित नाम',
      displayNamePlaceholder: 'जैसे आरव शर्मा',
      emailLabel: 'ईमेल पता',
      emailPlaceholder: 'name@example.com',
      passwordLabel: 'पासवर्ड',
      confirmPasswordLabel: 'पासवर्ड की पुष्टि करें',
      strengthPrefix: 'मजबूती:',
      charsSuffix: 'अक्षर',
      strengthNone: 'कोई नहीं',
      strengthWeak: 'कमजोर',
      strengthModerate: 'मध्यम',
      strengthStrong: 'मजबूत और सुरक्षित',
      authenticatingBtn: 'प्रमाणीकरण हो रहा है...',
      signInSubmit: 'खाते में साइन इन करें',
      registerSubmit: 'खाता पंजीकृत करें',
      guestContinueBtn: 'अतिथि के रूप में जारी रखें (स्थानीय सत्र)',
      errRequired: 'कृपया सभी आवश्यक फ़ील्ड भरें।',
      errPwdLength: 'पासवर्ड में कम से कम 8 अक्षर होने चाहिए।',
      errPwdWeak: 'पासवर्ड बहुत कमजोर है। अक्षर, संख्या और विशेष चिह्न शामिल करें।',
      errPwdMatch: 'पासवर्ड मेल नहीं खाते।',
      errFirebaseMissing: 'इस प्रोजेक्ट में Firebase प्रमाणीकरण अभी कॉन्फ़िगर नहीं है। कृपया नीचे "स्थानीय सत्र शुरू करें" पर क्लिक करें।',
      errAuthFailed: 'प्रमाणीकरण विफल रहा। कृपया अपने विवरण की जांच करें।',
    },
    modals: {
      aboutTitle: 'CyberShield के बारे में',
      aboutSub: 'साइबर स्कैम पहचान और अनुकूली जागरूकता प्रणाली',
      aboutIntro: 'CyberShield एक व्यापक साइबर सुरक्षा प्लेटफ़ॉर्म है जिसे सैद्धांतिक सलाह और सक्रिय डिजिटल रक्षा के बीच की खाई को पाटने के लिए बनाया गया है।',
      aboutPillarsTitle: 'मुख्य स्तंभ',
      aboutPillar1Title: 'AI खतरा निरीक्षक:',
      aboutPillar1Desc: 'तात्कालिक दबाव, पासवर्ड मांग और नकली पहचान के लिए SMS, WhatsApp, ईमेल और URL का विश्लेषण।',
      aboutPillar2Title: 'संवादात्मक हमला सिम्युलेटर:',
      aboutPillar2Desc: 'भ्रामक लिंक, नकली नौकरी प्रस्ताव और फोन ठगी को उजागर करने वाली व्यावहारिक चुनौतियाँ।',
      aboutPillar3Title: 'अनुकूली शिक्षण इंजन:',
      aboutPillar3Desc: 'व्यक्तिगत कमजोर विषयों की पहचान कर लक्षित अभ्यास प्रश्न प्रदान करता है।',
      aboutPillar4Title: 'सामुदायिक जागरूकता केंद्र:',
      aboutPillar4Desc: 'UPI धोखाधड़ी, SIM स्वैप और ऑनलाइन शॉपिंग घोटालों से बचाव की व्यावहारिक मार्गदर्शिका।',
      contactTitle: 'संपर्क और घटना रिपोर्टिंग',
      contactSub: 'प्रश्न भेजें या नए स्कैम पैटर्न की रिपोर्ट करें',
      contactSuccessTitle: 'रिपोर्ट सफलतापूर्वक दर्ज हुई',
      contactSuccessDesc: 'सामूहिक सुरक्षा जागरूकता में योगदान के लिए धन्यवाद। आपका विवरण सुरक्षित रूप से दर्ज कर लिया गया है।',
      contactNameLabel: 'आपका नाम',
      contactNamePlaceholder: 'जैसे रोहन वर्मा',
      contactEmailLabel: 'ईमेल पता',
      contactEmailPlaceholder: 'name@example.com',
      contactCategoryLabel: 'पूछताछ / रिपोर्ट श्रेणी',
      catScamReport: 'नए स्कैम तरीके की रिपोर्ट करें',
      catFeedback: 'प्लेटफ़ॉर्म प्रतिक्रिया और सुझाव',
      catAcademic: 'मिनी-प्रोजेक्ट / शैक्षणिक सहयोग',
      catBug: 'तकनीकी समस्या / बग रिपोर्ट',
      contactMsgLabel: 'संदेश / स्कैम विवरण',
      contactMsgPlaceholder: 'स्कैम संदेश, प्रेषक विवरण या अपनी प्रतिक्रिया लिखें...',
      contactSubmit: 'रिपोर्ट सबमिट करें',
      privacyTitle: 'गोपनीयता नीति और नैतिकता',
      privacySub: 'साइबर सुरक्षा के लिए शून्य-डेटा-संग्रहण सिद्धांत',
      privacyIntro: 'CyberShield डिजिटल स्वच्छता और उपयोगकर्ता की गोपनीयता के लिए प्रतिबद्ध है। हम समझते हैं कि आप जांच के लिए संवेदनशील संदेश भेजते हैं।',
      privacy1Title: '1. अस्थायी सामग्री जांच',
      privacy1Desc: 'स्कैम जांचक में भेजे गए संदिग्ध संदेश, ईमेल और URL सुरक्षित सर्वर-साइड AI अनुरोधों से विश्लेषित होते हैं। हम स्कैन डेटा कभी नहीं बेचते।',
      privacy2Title: '2. डिफ़ॉल्ट रूप से स्थानीय भंडारण',
      privacy2Desc: 'जब Firebase क्लाउड स्टोरेज कॉन्फ़िगर नहीं होता, तब क्विज़ परिणाम, सीखने के आंकड़े और स्कैन इतिहास आपके ब्राउज़र के localStorage में सुरक्षित रहते हैं।',
      privacy3Title: '3. AI मूल्यांकन अस्वीकरण',
      privacy3Desc: 'AI स्कैम पहचान संदिग्ध संकेतों के आधार पर मार्गदर्शन देती है और यह कानूनी प्रमाण नहीं है। हमेशा स्वतंत्र सावधानी बरतें।',
      privacyUnderstood: 'समझ गया',
      firebaseConnectedTitle: 'Firebase जुड़ा हुआ है',
      firebaseStatusTitle: 'स्टोरेज इंजन स्थिति',
      firebaseSub: 'प्रमाणीकरण और क्लाउड स्टोरेज निदान',
      firebaseActiveBadge: 'क्लाउड डेटाबेस सक्रिय है',
      firebaseLocalBadge: 'स्थानीय सत्र मोड में चल रहा है',
      firebaseActiveDesc: 'Firebase प्रमाणीकरण और Firestore तैयार हैं। उपयोगकर्ता रिकॉर्ड, क्विज़ प्रगति और स्कैन इतिहास रीयल-टाइम में सिंक होते हैं।',
      firebaseLocalDesc: 'Firebase कॉन्फ़िगरेशन अभी जुड़ा नहीं है। सभी स्कैन, क्विज़ स्कोर और सत्र डेटा आपके ब्राउज़र के localStorage में सहेजे जाते हैं।',
      firebaseSetupHeading: 'Firebase प्रमाणीकरण और Firestore कैसे कॉन्फ़िगर होते हैं:',
      firebaseStep1: 'प्रोजेक्ट सेटिंग्स खोलें या Firebase एकीकरण टूल चलाएं।',
      firebaseStep2: 'प्रोजेक्ट सेटअप की शर्तें स्वीकार करें।',
      firebaseStep3Prefix: 'आपके कॉन्फ़िगरेशन के साथ एक',
      firebaseStep3Suffix: 'फ़ाइल बनाई जाएगी।',
      firebaseStep4: 'CyberShield क्रेडेंशियल पहचानकर अपने आप स्थानीय सत्र से Cloud Firestore पर स्विच हो जाएगा।',
      firebaseFooterNote: 'आप क्लाउड सेटअप की प्रतीक्षा किए बिना अभी सभी खेल, AI स्कैम जांचक और अनुकूली क्विज़ का उपयोग कर सकते हैं।',
      firebaseGotIt: 'ठीक है',
    },
  },
};
