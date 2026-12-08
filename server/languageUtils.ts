export interface DetectedLanguageInfo {
  code: string;
  name: string;
  nativeName: string;
  bcp47: string;
  ttsCode: string;
  rtl: boolean;
  confidence: 'high' | 'medium' | 'fallback';
}

export interface LocalizedScamCopy {
  verdicts: {
    safeIndicators: string;
    suspicious: string;
    highRisk: string;
    uncertain: string;
  };
  labels: {
    detectedLanguage: string;
    riskScore: string;
    whySuspicious: string;
    warningSigns: string;
    safeIndicatorsObserved: string;
    safetySuggestions: string;
    listenToResult: string;
    stopListening: string;
    pauseListening: string;
    resumeListening: string;
    copyReport: string;
    copied: string;
    readSafetyGuide: string;
    extractedText: string;
    evidenceNote: string;
  };
  warnings: {
    credential_theft: string;
    upi_collect_trap: string;
    kyc_suspension: string;
    malware_apk_remote: string;
    advance_fee_lure: string;
    fake_support_impersonation: string;
    authority_threat: string;
    coercion_threat: string;
    money_multiplication_lure: string;
    courier_phishing: string;
    lottery_scam: string;
    investment_fraud: string;
    instagram_scam: string;
    whatsapp_scam: string;
    facebook_scam: string;
    telegram_scam: string;
    youtube_scam: string;
    snapchat_scam: string;
    gaming_scam: string;
    gaming_free_currency: string;
    gaming_giveaway: string;
    gaming_tournament: string;
    gaming_account_theft: string;
    gaming_fake_topup: string;
    gaming_phishing_link: string;
    shopping_scam: string;
    job_scam: string;
    ai_deepfake_scam: string;
    url_typosquat: (brand: string) => string;
    url_subdomain: (brand: string) => string;
    url_brand: (brand: string) => string;
    url_shortener: string;
    url_ip_or_at: string;
    url_apk: string;
    url_params_or_tld: string;
    url_http: string;
    url_live_threat: (types: string) => string;
    urgency_pressure: string;
    vague_unverified: string;
    none: string;
  };
  categories: {
    scamCredential: string;
    scamUpi: string;
    scamKyc: string;
    scamMalware: string;
    scamJobLottery: string;
    scamLottery: string;
    scamInvestment: string;
    scamCourier: string;
    scamImpersonation: string;
    scamAuthority: string;
    scamCoercion: string;
    scamMoneyMultiplication: string;
    scamPhishingUrl: string;
    scamInstagram: string;
    scamWhatsApp: string;
    scamFacebook: string;
    scamTelegram: string;
    scamYouTube: string;
    scamSnapchat: string;
    scamGaming: string;
    scamGamingCurrency: string;
    scamGamingGiveaway: string;
    scamGamingTournament: string;
    scamGamingAccountTheft: string;
    scamGamingTopup: string;
    scamGamingPhishingLink: string;
    scamShopping: string;
    scamAiDeepfake: string;
    uncertainLink: string;
    uncertainMessage: string;
    safeAcademic: string;
    safeBankNotice: string;
    safeDelivery: string;
    safeGeneral: string;
  };
  explanations: {
    critical: (count: number) => string;
    high: (count: number) => string;
    moderate: string;
    uncertainUrl: string;
    uncertainAmbiguous: string;
    noRiskBenign: (contextDesc: string) => string;
    noRiskGeneral: string;
    lowBenign: (contextDesc: string) => string;
    lowGeneral: string;
  };
  contextNames: {
    academic: string;
    bank: string;
    delivery: string;
    casual: string;
  };
  urlNotes: {
    none: string;
    official: string;
    liveThreat: string;
    liveClean: string;
    unverified: string;
  };
  actions: {
    high: string[];
    uncertain: string[];
    low: string[];
  };
  scoreTransparency: {
    labels: {
      title: string;
      whyThisScore: string;
      increasingIndicators: string;
      absentIndicators: string;
      dampenersLabel: string;
      calculationLabel: string;
      noIncreasingIndicators: string;
      noneAbsent: string;
    };
    checks: {
      credential_theft: string;
      upi_collect_trap: string;
      kyc_impersonation: string;
      malware_apk_remote: string;
      url_phishing: string;
      coercion_authority: string;
      lure_advance_fee: string;
      urgency_vague: string;
    };
    summaryZero: string;
    summaryMild: (score: number, count: number) => string;
    summarySingleVector: (score: number, count: number) => string;
    summaryMultiBelowMax: (score: number, count: number) => string;
    summaryCriticalMax: (count: number) => string;
    dampenerContext: (contexts: string, pts: number) => string;
  };
  disclaimer: string;
  engineGemini: string;
  engineLocal: string;
}

export const LANGUAGE_CATALOG: Record<'en' | 'kn' | 'hi', Omit<DetectedLanguageInfo, 'confidence'>> = {
  en: { code: 'en', name: 'English', nativeName: 'English', bcp47: 'en-US', ttsCode: 'en', rtl: false },
  kn: { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', bcp47: 'kn-IN', ttsCode: 'kn', rtl: false },
  hi: { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', bcp47: 'hi-IN', ttsCode: 'hi', rtl: false },
};

export function getLanguageInfo(code?: string, confidence: DetectedLanguageInfo['confidence'] = 'high'): DetectedLanguageInfo {
  const norm = (code || 'en').toLowerCase().split('-')[0].trim();
  const key = (norm === 'kn' || norm === 'hi' ? norm : 'en') as 'en' | 'kn' | 'hi';
  return { ...LANGUAGE_CATALOG[key], confidence };
}

export function detectLanguageFromText(text: string, fallbackCode = 'en'): DetectedLanguageInfo {
  const cleaned = text
    .replace(/https?:\/\/\S+/gi, ' ')
    .replace(/\b[a-z0-9.-]+\.[a-z]{2,}(?:\/\S*)?/gi, ' ')
    .replace(/\S+@\S+/g, ' ')
    .replace(/\d+/g, ' ')
    .trim();

  const safeFallback = fallbackCode === 'kn' || fallbackCode === 'hi' ? fallbackCode : 'en';

  if (!cleaned) {
    return getLanguageInfo(safeFallback, 'fallback');
  }

  const knCount = (cleaned.match(/[\u0C80-\u0CFF]/g) || []).length;
  const hiCount = (cleaned.match(/[\u0900-\u097F]/g) || []).length;

  if (knCount >= 2 && knCount >= hiCount) {
    return getLanguageInfo('kn', 'high');
  }
  if (hiCount >= 2) {
    return getLanguageInfo('hi', 'high');
  }

  if (/[a-zA-Z]{2,}/.test(cleaned)) {
    return getLanguageInfo(fallbackCode === 'auto' ? 'en' : safeFallback, 'medium');
  }

  return getLanguageInfo(safeFallback, 'fallback');
}

export function getLocalizedScamCopy(langCode: string): LocalizedScamCopy {
  const norm = (langCode || 'en').toLowerCase().split('-')[0];
  const baseKey = (norm === 'kn' || norm === 'hi' ? norm : 'en') as 'en' | 'kn' | 'hi';

  const DICT: Record<'en' | 'kn' | 'hi', LocalizedScamCopy> = {
    en: {
      verdicts: {
        safeIndicators: 'Safe Indicators',
        suspicious: 'Suspicious',
        highRisk: 'High Risk',
        uncertain: 'Uncertain – Needs Verification',
      },
      labels: {
        detectedLanguage: 'Detected Language',
        riskScore: 'Risk Score',
        whySuspicious: 'Why It Looks This Way',
        warningSigns: 'Detected Warning Signs',
        safeIndicatorsObserved: 'Safe Indicators Observed',
        safetySuggestions: 'Safety Suggestions',
        listenToResult: 'Listen to Result',
        stopListening: 'Stop Audio',
        pauseListening: 'Pause',
        resumeListening: 'Resume',
        copyReport: 'Copy Report',
        copied: 'Copied',
        readSafetyGuide: 'Read Related Safety Guide',
        extractedText: 'Extracted Text from Screenshot',
        evidenceNote: 'Evidence Check',
      },
      warnings: {
        credential_theft: 'Direct solicitation of sensitive credentials (OTP, PIN, CVV, or password).',
        upi_collect_trap: 'Deceptive UPI collect/QR trap claiming you must enter PIN or pay to receive money.',
        kyc_suspension: 'Fake KYC or account suspension threat pressuring immediate verification.',
        malware_apk_remote: 'Request to install an unknown APK file or remote screen-sharing app (AnyDesk/TeamViewer).',
        advance_fee_lure: 'Unrealistic lottery, prize, or part-time job offer demanding advance fees or Telegram contact.',
        fake_support_impersonation: 'Impersonation of bank/service customer support using an unofficial personal mobile number.',
        authority_threat: 'Impersonation of police, customs, or tax authorities using fear or legal threats.',
        coercion_threat: 'Coercive extortion threat: uses threats of account deletion, penalties, or legal action to force payment or compliance.',
        money_multiplication_lure: 'Unrealistic money multiplication / advance-fee scheme: promises impossible multiplied cash returns for sending a smaller amount.',
        courier_phishing: 'Fake courier or delivery failure notice using an unverified/shortened link to pressure urgent address updates or fee payment.',
        lottery_scam: 'Fake lottery, lucky draw, or unexpected prize offer demanding advance processing fees or personal details to claim.',
        investment_fraud: 'Unrealistic guaranteed-return crypto or VIP trading scheme designed to lure deposits.',
        instagram_scam: 'Instagram scam indicator: fake giveaway, brand sponsorship trap, blue-badge impersonation, or suspicious DM link.',
        whatsapp_scam: 'WhatsApp scam indicator: fake customer support, unsolicited investment group invite, friend impersonation, or payment trap.',
        facebook_scam: 'Facebook scam indicator: Marketplace QR/advance-pay fraud, fake ad, cloned profile, or giveaway lure.',
        telegram_scam: 'Telegram scam indicator: fake crypto/stock investment group, admin impersonation, or guaranteed-profit task offer.',
        youtube_scam: 'YouTube scam indicator: fake comment giveaway, creator impersonation, or fraudulent sponsorship/promo link.',
        snapchat_scam: 'Snapchat scam indicator: suspicious DM offer, fake Snap+ lure, account impersonation, or extortion demand.',
        gaming_scam: 'Gaming scam indicator: fake free diamonds/UC/Robux/skins, account-theft login link, or tournament fee fraud.',
        gaming_free_currency: 'Reward promise lure: offers impossible free Coins, Diamonds, UC, Robux, or a third-party currency generator.',
        gaming_giveaway: 'Fake gaming giveaway or skin reward claiming unexpected selection or demanding a verification fee.',
        gaming_tournament: 'Suspicious tournament entry or slot registration fee demanded via personal UPI handle or WhatsApp.',
        gaming_account_theft: 'Gaming account theft attempt using a fake ban threat or requesting your password, Steam Guard, or 2FA backup code.',
        gaming_fake_topup: 'Fake game top-up discount demanding advance UPI payment or asking you to scan a QR / enter UPI PIN for cashback.',
        gaming_phishing_link: 'Suspicious gaming link or lookalike login page designed to steal game credentials.',
        shopping_scam: 'Online shopping scam indicator: unrealistic discount, fake seller, prepaid-only UPI demand, or fake courier fee.',
        job_scam: 'Job scam indicator: fake WFH/task earnings, unsolicited recruitment offer, or registration/training fee request.',
        ai_deepfake_scam: 'AI-related scam indicator: possible deepfake voice/video impersonation, celebrity AI investment lure, or deceptive urgent request.',
        url_typosquat: (brand) => `Deceptive lookalike/typosquatted domain impersonating ${brand}.`,
        url_subdomain: (brand) => `Misleading subdomain disguising an untrusted domain as ${brand}.`,
        url_brand: (brand) => `Unofficial domain using the ${brand} brand name.`,
        url_shortener: 'Shortened URL hides the true destination website and requires caution.',
        url_ip_or_at: 'Obfuscated URL using raw IP address, "@" redirect trick, or punycode encoding.',
        url_apk: 'Link points directly to an Android (.apk) or executable download.',
        url_params_or_tld: 'Suspicious URL parameters or high-risk domain extension.',
        url_http: 'Unencrypted HTTP link; note that HTTPS alone also does not prove a website is legitimate.',
        url_live_threat: (types) => `Live threat intelligence flagged this URL (${types}).`,
        urgency_pressure: 'High-pressure urgency or deadline designed to force quick action without verification.',
        vague_unverified: 'Insufficient context or unverified external link/contact requiring manual verification.',
        none: 'No significant scam indicators detected.',
      },
      categories: {
        scamCredential: 'Credential & OTP Phishing',
        scamUpi: 'UPI Payment / Collect Fraud',
        scamKyc: 'Fake KYC / Bank Impersonation',
        scamMalware: 'Malicious APK / Remote Access Trap',
        scamJobLottery: 'Fake Job / Recruitment Scam',
        scamLottery: 'Lottery / Prize / Advance-Fee Scam',
        scamInvestment: 'Crypto / Investment Fraud Scheme',
        scamCourier: 'Fake Delivery / Courier Phishing',
        scamImpersonation: 'Impersonation / Emergency Money Scam',
        scamAuthority: 'Government / Authority Impersonation',
        scamCoercion: 'Account Deletion / Extortion Threat',
        scamMoneyMultiplication: 'Money Multiplication / Advance-Fee Fraud',
        scamPhishingUrl: 'Phishing Website / Malicious Link',
        scamInstagram: 'Instagram Giveaway / Impersonation Scam',
        scamWhatsApp: 'WhatsApp Support / Group / Payment Scam',
        scamFacebook: 'Facebook Marketplace / Ad / Giveaway Scam',
        scamTelegram: 'Telegram Investment / Impersonation Scam',
        scamYouTube: 'YouTube Giveaway / Promo Scam',
        scamSnapchat: 'Snapchat DM / Impersonation Scam',
        scamGaming: 'Gaming Reward / Account Theft Scam',
        scamGamingCurrency: 'Gaming Scam — Free Coins, Diamonds & UC',
        scamGamingGiveaway: 'Gaming Scam — Fake Rewards & Giveaways',
        scamGamingTournament: 'Gaming Scam — Fake Tournament',
        scamGamingAccountTheft: 'Gaming Scam — Account Theft',
        scamGamingTopup: 'Gaming Scam — Fake Top-up & Payment',
        scamGamingPhishingLink: 'Gaming Scam — Suspicious Link & Fake Login',
        scamShopping: 'Online Shopping / Fake Seller Scam',
        scamAiDeepfake: 'AI Deepfake / Voice Clone Scam',
        uncertainLink: 'Unverified Link / Needs Verification',
        uncertainMessage: 'Ambiguous Message / Needs Verification',
        safeAcademic: 'Academic / College Announcement',
        safeBankNotice: 'Routine Bank / 2FA Notification',
        safeDelivery: 'Order / Delivery Notification',
        safeGeneral: 'General / Informational Message',
      },
      explanations: {
        critical: (count) =>
          `High-confidence scam indicators detected (${count} strong fraud signals). The content uses credential theft, payment traps, malicious downloads, or impersonation.`,
        high: (count) =>
          `High scam risk detected (${count} strong warning ${count === 1 ? 'indicator' : 'indicators'}). Official banks and agencies never demand OTPs/PINs or threaten urgent suspension via unofficial links.`,
        moderate:
          'Suspicious indicators were found. Unfamiliar links, pressure tactics, or unverified promises call for careful independent verification.',
        uncertainUrl:
          'Uncertain – Needs Verification: This content includes an external or shortened link that could not be independently verified. Even HTTPS only encrypts traffic and never proves a site is safe.',
        uncertainAmbiguous:
          'Uncertain – Needs Verification: There is insufficient verified evidence to mark this definitely safe or fraudulent. Confirm directly through the official website or app.',
        noRiskBenign: (contextDesc) =>
          `No scam indicators were found in this text; it aligns with ${contextDesc}. Still confirm unexpected requests through official channels.`,
        noRiskGeneral: 'No scam indicators were found in the submitted text. Always stay cautious with unexpected links or payment requests.',
        lowBenign: (contextDesc) =>
          `Only minor unusual wording was noted; overall the message aligns with ${contextDesc} and shows no strong fraud evidence.`,
        lowGeneral:
          'Only minor unusual indicators were detected, with insufficient evidence of fraud. Confirm unexpected requests through official channels.',
      },
      contextNames: {
        academic: 'a standard college or academic notification',
        bank: 'a routine informational bank or 2FA notice',
        delivery: 'a standard order or delivery update',
        casual: 'normal informational or conversational text',
      },
      urlNotes: {
        none: 'No external URLs detected in this message.',
        official: 'Detected URL matches an official trusted domain structure (still confirm sender authenticity).',
        liveThreat: 'Live URL reputation check flagged dangerous phishing or malware indicators.',
        liveClean: 'Live URL reputation check found no active blocklist match (exercise normal caution).',
        unverified: 'Link could not be independently verified via a live reputation service. Never rely on HTTPS alone as proof of safety.',
      },
      actions: {
        high: [
          'Do NOT click any links, download APK files, or call numbers listed in this message.',
          'Never share OTPs, UPI PINs, ATM PINs, CVV, or passwords—and never enter your PIN to "receive" money.',
          'Verify independently by opening the official bank/company app directly.',
          'Report suspected scams to Cybercrime Helpline 1930 or cybercrime.gov.in.',
        ],
        uncertain: [
          'Do not click the link or share personal/financial details until independently verified.',
          'Confirm via the organization’s official website, app, or verified helpline.',
          'Avoid opening shortened URLs unless confirmed with the sender over another channel.',
        ],
        low: [
          'No urgent threat signals were spotted, though unexpected requests should still be confirmed in official apps.',
          'Never share OTPs, PINs, or passwords with anyone.',
        ],
      },
      scoreTransparency: {
        labels: {
          title: 'Score Transparency & Breakdown',
          whyThisScore: 'Why It Received This Score',
          increasingIndicators: 'Indicators That Increased Score',
          absentIndicators: 'Checked Indicators Not Detected',
          dampenersLabel: 'Safe Context Dampeners',
          calculationLabel: 'Scoring Calculation',
          noIncreasingIndicators: 'No risk-increasing scam indicators were triggered.',
          noneAbsent: 'All monitored threat categories were triggered.',
        },
        checks: {
          credential_theft: 'OTP / PIN / Password Solicitation',
          upi_collect_trap: 'UPI Collect / Pay-to-Receive Trap',
          kyc_impersonation: 'Fake KYC / Bank or Support Impersonation',
          malware_apk_remote: 'Malicious APK / Remote Screen-Sharing App',
          url_phishing: 'Phishing Link / Spoofed Domain / Live Threat',
          coercion_authority: 'Coercion / Account Deletion / Authority Threat',
          lure_advance_fee: 'Lottery / Fake Job / Money-Doubling / Social Lure',
          urgency_vague: 'High-Pressure Urgency / Unverified Demand',
        },
        summaryZero:
          'Scored 0/100 because zero scam or phishing indicators fired across all 8 threat checks.',
        summaryMild: (score, count) =>
          `Scored ${score}/100 based on ${count} minor or unverified indicator(s); stronger fraud vectors were absent.`,
        summarySingleVector: (score, count) =>
          `Scored ${score}/100 from ${count} detected threat indicator(s). Single-vector threats are capped below 100/100 unless multiple independent fraud vectors corroborate.`,
        summaryMultiBelowMax: (score, count) =>
          `Scored ${score}/100 from ${count} corroborated threat indicators; combined weights remained below 100/100.`,
        summaryCriticalMax: (count) =>
          `Reached 100/100 genuinely because ${count} independent multi-vector critical threat signals combined to the maximum risk ceiling.`,
        dampenerContext: (contexts, pts) =>
          `Safe context (${contexts}) reduced non-critical score by ${pts} pts.`,
      },
      disclaimer:
        'Evidence-based advisory check only. CyberShield never claims a message is definitely safe or fraudulent without verifiable proof.',
      engineGemini: 'Analyzed with CyberShield Multilingual Hybrid Engine (Rules + URL Inspector + Gemini 4 AI).',
      engineLocal: 'Analyzed with CyberShield Multilingual Rule & URL Inspector.',
    },
    kn: {
      verdicts: {
        safeIndicators: 'ಸುರಕ್ಷಿತ ಸೂಚಕಗಳು',
        suspicious: 'ಸಂಶಯಾಸ್ಪದ',
        highRisk: 'ಹೆಚ್ಚಿನ ಅಪಾಯ',
        uncertain: 'ಅನಿಶ್ಚಿತ – ಪರಿಶೀಲನೆ ಅಗತ್ಯ',
      },
      labels: {
        detectedLanguage: 'ಪತ್ತೆಯಾದ ಭಾಷೆ',
        riskScore: 'ಅಪಾಯದ ಅಂಕ',
        whySuspicious: 'ಇದು ಏಕೆ ಹೀಗೆ ಕಾಣುತ್ತದೆ',
        warningSigns: 'ಪತ್ತೆಯಾದ ಎಚ್ಚರಿಕೆ ಚಿಹ್ನೆಗಳು',
        safeIndicatorsObserved: 'ಕಂಡುಬಂದ ಸುರಕ್ಷಿತ ಸೂಚಕಗಳು',
        safetySuggestions: 'ಸುರಕ್ಷತಾ ಸಲಹೆಗಳು',
        listenToResult: 'ಫಲಿತಾಂಶವನ್ನು ಕೇಳಿ',
        stopListening: 'ನಿಲ್ಲಿಸಿ',
        pauseListening: 'ವಿರಾಮ',
        resumeListening: 'ಮುಂದುವರಿಸಿ',
        copyReport: 'ವರದಿ ನಕಲಿಸಿ',
        copied: 'ನಕಲಿಸಲಾಗಿದೆ',
        readSafetyGuide: 'ಸಂಬಂಧಿತ ಸುರಕ್ಷತಾ ಮಾರ್ಗದರ್ಶಿ ಓದಿ',
        extractedText: 'ಸ್ಕ್ರೀನ್‌ಶಾಟ್‌ನಿಂದ ತೆಗೆದ ಪಠ್ಯ',
        evidenceNote: 'ಪುರಾವೆ ಪರಿಶೀಲನೆ',
      },
      warnings: {
        credential_theft: 'ಸೂಕ್ಷ್ಮ ವಿವರಗಳ (OTP, PIN, CVV, ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್) ನೇರ ಬೇಡಿಕೆ.',
        upi_collect_trap: 'ಹಣ ಪಡೆಯಲು UPI PIN ನಮೂದಿಸಲು ಅಥವಾ QR ಸ್ಕ್ಯಾನ್ ಮಾಡಲು ಕೇಳುವ ಮೋಸದ ಬಲೆ.',
        kyc_suspension: 'ತಕ್ಷಣದ ಪರಿಶೀಲನೆಗೆ ಒತ್ತಾಯಿಸುವ ನಕಲಿ KYC ಅಥವಾ ಖಾತೆ ಅಮಾನತು ಬೆದರಿಕೆ.',
        malware_apk_remote: 'ಅಪರಿಚಿತ APK ಫೈಲ್ ಅಥವಾ AnyDesk/TeamViewer ನಂತಹ ರಿಮೋಟ್ ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಲು ವಿನಂತಿ.',
        advance_fee_lure: 'ಮುಂಗಡ ಶುಲ್ಕ ಅಥವಾ ಟೆಲಿಗ್ರಾಮ್ ಸಂಪರ್ಕ ಕೇಳುವ ಅಸಾಧ್ಯ ಲಾಟರಿ, ಬಹುಮಾನ ಅಥವಾ ಉದ್ಯೋಗದ ಆಮಿಷ.',
        fake_support_impersonation: 'ಅನಧಿಕೃತ ವೈಯಕ್ತಿಕ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ಬಳಸಿ ಬ್ಯಾಂಕ್/ಕಂಪನಿ ಬೆಂಬಲದ ನಕಲಿ ಸೋಗು.',
        authority_threat: 'ಭಯ ಅಥವಾ ಕಾನೂನು ಕ್ರಮದ ಬೆದರಿಕೆ ಹಾಕುವ ನಕಲಿ ಪೊಲೀಸ್, ಕಸ್ಟಮ್ಸ್ ಅಥವಾ ತೆರಿಗೆ ಅಧಿಕಾರಿಗಳ ಸೋಗು.',
        coercion_threat: 'ಬೆದರಿಕೆಯ ತಂತ್ರ: ಖಾತೆ ರದ್ದು, ಅಮಾನತು ಅಥವಾ ದಂಡದ ಬೆದರಿಕೆ ಹಾಕಿ ಬಲವಂತವಾಗಿ ಹಣ ಕಳುಹಿಸುವಂತೆ ಒತ್ತಡ ಹೇರಲಾಗಿದೆ.',
        money_multiplication_lure: 'ಅವಾಸ್ತವಿಕ ಹಣ ಬಹುಪಟ್ಟು ಆಮಿಷ: ಕಡಿಮೆ ಹಣ ನೀಡಿ ಭಾರಿ ಮೊತ್ತ ನೀಡುವ ಅಸಾಧ್ಯ ವಂಚನೆಯ ಮಾದರಿ.',
        courier_phishing: 'ನಕಲಿ ಕೊರಿಯರ್ ಅಥವಾ ವಿತರಣೆ ವಿಫಲ ಸಂದೇಶ: ಪರಿಶೀಲಿಸದ ಲಿಂಕ್ ಮೂಲಕ ವಿಳಾಸ ಅಥವಾ ಶುಲ್ಕ ನವೀಕರಿಸಲು ಒತ್ತಾಯ.',
        lottery_scam: 'ನಕಲಿ ಲಾಟರಿ ಅಥವಾ ಬಹುಮಾನ ವಂಚನೆ: ಬಹುಮಾನ ಪಡೆಯಲು ಮುಂಗಡ ಶುಲ್ಕ ಅಥವಾ ವೈಯಕ್ತಿಕ ವಿವರಗಳನ್ನು ಕೇಳುವ ಬಲೆ.',
        investment_fraud: 'ಅವಾಸ್ತವಿಕ ಖಚಿತ ಲಾಭದ ಕ್ರಿಪ್ಟೋ ಅಥವಾ ಟ್ರೇಡಿಂಗ್ ಹೂಡಿಕೆ ವಂಚನೆ.',
        instagram_scam: 'Instagram ವಂಚನೆ ಸೂಚಕ: ನಕಲಿ ಗಿವ್‌ಅವೇ, ಪ್ರಾಯೋಜಕತ್ವದ ಬಲೆ, ಬ್ಲೂ-ಟಿಕ್ ಸೋಗು ಅಥವಾ ಅನುಮಾನಾಸ್ಪದ DM ಲಿಂಕ್.',
        whatsapp_scam: 'WhatsApp ವಂಚನೆ ಸೂಚಕ: ನಕಲಿ ಗ್ರಾಹಕ ಸೇವೆ, ಅನುಮಾನಾಸ್ಪದ ಹೂಡಿಕೆ ಗುಂಪಿನ ಆಹ್ವಾನ, ಸ್ನೇಹಿತರ ಸೋಗು ಅಥವಾ ಪಾವತಿ ಬಲೆ.',
        facebook_scam: 'Facebook ವಂಚನೆ ಸೂಚಕ: Marketplace QR/ಮುಂಗಡ ಹಣ ವಂಚನೆ, ನಕಲಿ ಜಾಹೀರಾತು, ನಕಲಿ ಪ್ರೊಫೈಲ್ ಅಥವಾ ಗಿವ್‌ಅವೇ ಆಮಿಷ.',
        telegram_scam: 'Telegram ವಂಚನೆ ಸೂಚಕ: ನಕಲಿ ಕ್ರಿಪ್ಟೋ/ಹೂಡಿಕೆ ಗುಂಪು, ಅಡ್ಮಿನ್ ಸೋಗು ಅಥವಾ ಖಚಿತ ಲಾಭದ ಟಾಸ್ಕ್ ಆಫರ್.',
        youtube_scam: 'YouTube ವಂಚನೆ ಸೂಚಕ: ಕಾಮೆಂಟ್‌ಗಳಲ್ಲಿ ನಕಲಿ ಗಿವ್‌ಅವೇ, ಕ್ರಿಯೇಟರ್ ಸೋಗು ಅಥವಾ ಮೋಸದ ಪ್ರಾಯೋಜಕತ್ವದ ಲಿಂಕ್.',
        snapchat_scam: 'Snapchat ವಂಚನೆ ಸೂಚಕ: ಅನುಮಾನಾಸ್ಪದ DM ಆಫರ್, ನಕಲಿ Snap+ ಆಮಿಷ, ಖಾತೆ ಸೋಗು ಅಥವಾ ಬೆದರಿಕೆ.',
        gaming_scam: 'ಗೇಮಿಂಗ್ ವಂಚನೆ ಸೂಚಕ: ಉಚಿತ ಡೈಮಂಡ್ಸ್/UC/Robux/ಸ್ಕಿನ್ಸ್ ಆಮಿಷ, ಖಾತೆ ಕಳ್ಳತನದ ಲಿಂಕ್ ಅಥವಾ ಟೂರ್ನಮೆಂಟ್ ಶುಲ್ಕ ವಂಚನೆ.',
        gaming_free_currency: 'ಉಚಿತ ನಾಣ್ಯ/ಡೈಮಂಡ್/UC ಆಮಿಷ: ಅಸಾಧ್ಯವಾದ ಉಚಿತ ಗೇಮ್ ಕರೆನ್ಸಿ ಅಥವಾ ಜನರೇಟರ್ ಸೈಟ್ ಭರವಸೆ.',
        gaming_giveaway: 'ನಕಲಿ ಗೇಮಿಂಗ್ ಗಿವ್‌ಅವೇ ಅಥವಾ ಸ್ಕಿನ್ ಬಹುಮಾನ: ಅನಿರೀಕ್ಷಿತ ವಿಜೇತ ಸಂದೇಶ ಅಥವಾ ಪರಿಶೀಲನೆ ಶುಲ್ಕದ ಬೇಡಿಕೆ.',
        gaming_tournament: 'ನಕಲಿ ಗೇಮಿಂಗ್ ಟೂರ್ನಮೆಂಟ್: ವೈಯಕ್ತಿಕ UPI ಅಥವಾ WhatsApp ಮೂಲಕ ಪ್ರವೇಶ ಶುಲ್ಕ ಪಾವತಿಸಲು ಒತ್ತಾಯ.',
        gaming_account_theft: 'ಗೇಮಿಂಗ್ ಖಾತೆ ಕಳ್ಳತನದ ಯತ್ನ: ನಕಲಿ ಬ್ಯಾನ್ ಬೆದರಿಕೆ ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ / 2FA ಬ್ಯಾಕಪ್ ಕೋಡ್ ಬೇಡಿಕೆ.',
        gaming_fake_topup: 'ನಕಲಿ ಗೇಮ್ ಟಾಪ್-ಅಪ್ ಆಫರ್: ಅತಿಯಾದ ರಿಯಾಯಿತಿ ನೀಡಿ ಮುಂಗಡ UPI ಅಥವಾ ಕ್ಯಾಶ್‌ಬ್ಯಾಕ್‌ಗಾಗಿ UPI PIN ಕೇಳುವ ಬಲೆ.',
        gaming_phishing_link: 'ಅನುಮಾನಾಸ್ಪದ ಗೇಮಿಂಗ್ ಲಿಂಕ್ ಅಥವಾ ಖಾತೆ ವಿವರ ಕದಿಯುವ ನಕಲಿ ಲಾಗಿನ್ ಪುಟ.',
        shopping_scam: 'ಆನ್‌ಲೈನ್ ಶಾಪಿಂಗ್ ವಂಚನೆ ಸೂಚಕ: ಅತಿಯಾದ ರಿಯಾಯಿತಿ, ನಕಲಿ ಮಾರಾಟಗಾರ, ಮುಂಗಡ UPI ಬೇಡಿಕೆ ಅಥವಾ ನಕಲಿ ಕೊರಿಯರ್ ಶುಲ್ಕ.',
        job_scam: 'ಉದ್ಯೋಗ ವಂಚನೆ ಸೂಚಕ: ನಕಲಿ WFH/ಟಾಸ್ಕ್ ಗಳಿಕೆ, ಅನಿರೀಕ್ಷಿತ ನೇಮಕಾತಿ ಆಫರ್ ಅಥವಾ ನೋಂದಣಿ/ತರಬೇತಿ ಶುಲ್ಕ ಬೇಡಿಕೆ.',
        ai_deepfake_scam: 'AI ಸಂಬಂಧಿತ ವಂಚನೆ ಸೂಚಕ: ಸಂಭಾವ್ಯ ಡೀಪ್‌ಫೇಕ್ ಧ್ವನಿ/ವಿಡಿಯೋ ಸೋಗು, ಸೆಲೆಬ್ರಿಟಿ AI ಹೂಡಿಕೆ ಆಮಿಷ ಅಥವಾ ಮೋಸದ ತುರ್ತು ಸಂದೇಶ.',
        url_typosquat: (brand) => `${brand} ಹೆಸರನ್ನು ಅನುಕರಿಸುವ ನಕಲಿ/ತಪ್ಪು ಅಕ್ಷರಗಳ ಡೊಮೇನ್.`,
        url_subdomain: (brand) => `${brand} ಎಂದು ತೋರಿಸಲು ದಾರಿತಪ್ಪಿಸುವ ಸಬ್‌ಡೊಮೇನ್ ಬಳಕೆ.`,
        url_brand: (brand) => `${brand} ಬ್ರ್ಯಾಂಡ್ ಹೆಸರನ್ನು ಬಳಸುವ ಅನಧಿಕೃತ ಡೊಮೇನ್.`,
        url_shortener: 'ಸಂಕ್ಷಿಪ್ತ URL (shortener) ನಿಜವಾದ ವೆಬ್‌ಸೈಟ್ ವಿಳಾಸವನ್ನು ಮರೆಮಾಡುತ್ತದೆ.',
        url_ip_or_at: 'IP ವಿಳಾಸ, "@" ಚಿಹ್ನೆ ಅಥವಾ ಪ್ಯೂನಿಕೋಡ್ ಬಳಸುವ ಮರೆಮಾಚಿದ URL.',
        url_apk: 'ಲಿಂಕ್ ನೇರವಾಗಿ Android (.apk) ಅಥವಾ ಅಪಾಯಕಾರಿ ಫೈಲ್ ಡೌನ್‌ಲೋಡ್‌ಗೆ ಕೊಂಡೊಯ್ಯುತ್ತದೆ.',
        url_params_or_tld: 'ಅನುಮಾನಾಸ್ಪದ URL ಪ್ಯಾರಾಮೀಟರ್‌ಗಳು ಅಥವಾ ಹೆಚ್ಚಿನ ಅಪಾಯದ ಡೊಮೇನ್ ವಿಸ್ತರಣೆ.',
        url_http: 'ಸುರಕ್ಷಿತವಲ್ಲದ HTTP ಲಿಂಕ್; HTTPS ಇದ್ದ ಮಾತ್ರಕ್ಕೆ ಸೈಟ್ ಸುರಕ್ಷಿತ ಎಂದು ಸಾಬೀತಾಗುವುದಿಲ್ಲ.',
        url_live_threat: (types) => `ಲೈವ್ ಬೆದರಿಕೆ ತಪಾಸಣೆ ಈ URL ಅನ್ನು ಅಪಾಯಕಾರಿ ಎಂದು ಗುರುತಿಸಿದೆ (${types}).`,
        urgency_pressure: 'ಪರಿಶೀಲನೆಯಿಲ್ಲದೆ ತಕ್ಷಣ ಕ್ರಮ ಕೈಗೊಳ್ಳಲು ಒತ್ತಾಯಿಸುವ ತುರ್ತು ಒತ್ತಡ.',
        vague_unverified: 'ಪರಿಶೀಲಿಸದ ಲಿಂಕ್ ಅಥವಾ ಅಸ್ಪಷ್ಟ ಸಂದೇಶ; ಸ್ವತಂತ್ರ ದೃಢೀಕರಣ ಅಗತ್ಯವಿದೆ.',
        none: 'ಯಾವುದೇ ಗಮನಾರ್ಹ ವಂಚನೆ ಸೂಚಕಗಳು ಕಂಡುಬಂದಿಲ್ಲ.',
      },
      categories: {
        scamCredential: 'OTP / ಪಾಸ್‌ವರ್ಡ್ ಫಿಶಿಂಗ್',
        scamUpi: 'UPI ಪಾವತಿ / ಕಲೆಕ್ಟ್ ವಂಚನೆ',
        scamKyc: 'ನಕಲಿ KYC / ಬ್ಯಾಂಕ್ ಸೋಗು',
        scamMalware: 'ಅಪಾಯಕಾರಿ APK / ರಿಮೋಟ್ ಆ್ಯಪ್ ಬಲೆ',
        scamJobLottery: 'ನಕಲಿ ಉದ್ಯೋಗ / ನೇಮಕಾತಿ ವಂಚನೆ',
        scamLottery: 'ಲಾಟರಿ / ಬಹುಮಾನ / ಮುಂಗಡ ಶುಲ್ಕ ವಂಚನೆ',
        scamInvestment: 'ಕ್ರಿಪ್ಟೋ / ಹೂಡಿಕೆ ವಂಚನೆ',
        scamCourier: 'ನಕಲಿ ಕೊರಿಯರ್ / ವಿತರಣೆ ಫಿಶಿಂಗ್',
        scamImpersonation: 'ವ್ಯಕ್ತಿ ಸೋಗು / ತುರ್ತು ಹಣ ವಂಚನೆ',
        scamAuthority: 'ಸರ್ಕಾರ / ಅಧಿಕಾರಿಗಳ ಸೋಗು ವಂಚನೆ',
        scamCoercion: 'ಖಾತೆ ರದ್ದು / ಸುಲಿಗೆ ಬೆದರಿಕೆ ವಂಚನೆ',
        scamMoneyMultiplication: 'ಹಣ ದುಪ್ಪಟ್ಟು / ಮುಂಗಡ ಹಣ ವಂಚನೆ',
        scamPhishingUrl: 'ಫಿಶಿಂಗ್ ವೆಬ್‌ಸೈಟ್ / ಅಪಾಯಕಾರಿ ಲಿಂಕ್',
        scamInstagram: 'Instagram ಗಿವ್‌ಅವೇ / ಸೋಗು ವಂಚನೆ',
        scamWhatsApp: 'WhatsApp ಬೆಂಬಲ / ಗುಂಪು / ಪಾವತಿ ವಂಚನೆ',
        scamFacebook: 'Facebook Marketplace / ಜಾಹೀರಾತು ವಂಚನೆ',
        scamTelegram: 'Telegram ಹೂಡಿಕೆ / ಸೋಗು ವಂಚನೆ',
        scamYouTube: 'YouTube ಗಿವ್‌ಅವೇ / ಪ್ರಚಾರ ವಂಚನೆ',
        scamSnapchat: 'Snapchat DM / ಸೋಗು ವಂಚನೆ',
        scamGaming: 'ಗೇಮಿಂಗ್ ಬಹುಮಾನ / ಖಾತೆ ವಂಚನೆ',
        scamGamingCurrency: 'ಗೇಮಿಂಗ್ ವಂಚನೆ — ಉಚಿತ ಕಾಯಿನ್, ಡೈಮಂಡ್ ಮತ್ತು UC',
        scamGamingGiveaway: 'ಗೇಮಿಂಗ್ ವಂಚನೆ — ನಕಲಿ ಬಹುಮಾನ ಮತ್ತು ಗಿವ್‌ಅವೇ',
        scamGamingTournament: 'ಗೇಮಿಂಗ್ ವಂಚನೆ — ನಕಲಿ ಟೂರ್ನಮೆಂಟ್',
        scamGamingAccountTheft: 'ಗೇಮಿಂಗ್ ವಂಚನೆ — ಖಾತೆ ಕಳ್ಳತನ',
        scamGamingTopup: 'ಗೇಮಿಂಗ್ ವಂಚನೆ — ನಕಲಿ ಟಾಪ್-ಅಪ್ ಮತ್ತು ಪಾವತಿ',
        scamGamingPhishingLink: 'ಗೇಮಿಂಗ್ ವಂಚನೆ — ಅನುಮಾನಾಸ್ಪದ ಲಿಂಕ್ ಮತ್ತು ನಕಲಿ ಲಾಗಿನ್',
        scamShopping: 'ಆನ್‌ಲೈನ್ ಶಾಪಿಂಗ್ / ನಕಲಿ ಮಾರಾಟಗಾರ ವಂಚನೆ',
        scamAiDeepfake: 'AI ಡೀಪ್‌ಫೇಕ್ / ಧ್ವನಿ ಕ್ಲೋನ್ ವಂಚನೆ',
        uncertainLink: 'ಪರಿಶೀಲಿಸದ ಲಿಂಕ್ / ದೃಢೀಕರಣ ಅಗತ್ಯ',
        uncertainMessage: 'ಅಸ್ಪಷ್ಟ ಸಂದೇಶ / ದೃಢೀಕರಣ ಅಗತ್ಯ',
        safeAcademic: 'ಶೈಕ್ಷಣಿಕ / ಕಾಲೇಜು ಪ್ರಕಟಣೆ',
        safeBankNotice: 'ಸಾಮಾನ್ಯ ಬ್ಯಾಂಕ್ / 2FA ಸೂಚನೆ',
        safeDelivery: 'ಆರ್ಡರ್ / ವಿತರಣೆ ಮಾಹಿತಿ',
        safeGeneral: 'ಸಾಮಾನ್ಯ / ಮಾಹಿತಿ ಸಂದೇಶ',
      },
      explanations: {
        critical: (count) =>
          `ತೀವ್ರ ವಂಚನೆ ಅಪಾಯ ಪತ್ತೆಯಾಗಿದೆ (${count} ಪ್ರಬಲ ಪುರಾವೆಗಳು). OTP/PIN ಕಳ್ಳತನ, UPI ಬಲೆ, APK ಡೌನ್‌ಲೋಡ್ ಅಥವಾ ನಕಲಿ ಬ್ರ್ಯಾಂಡ್ ಸೋಗಿನಂತಹ ಸ್ಪಷ್ಟ ವಂಚನೆ ತಂತ್ರಗಳು ಇದರಲ್ಲಿವೆ.`,
        high: (count) =>
          `ಹೆಚ್ಚಿನ ವಂಚನೆ ಸಾಧ್ಯತೆ ಪತ್ತೆಯಾಗಿದೆ (${count} ಪ್ರಮುಖ ಎಚ್ಚರಿಕೆ ಚಿಹ್ನೆಗಳು). ಅಧಿಕೃತ ಬ್ಯಾಂಕ್‌ಗಳು ಅಥವಾ ಸರ್ಕಾರಿ ಸಂಸ್ಥೆಗಳು ಅನಧಿಕೃತ ಲಿಂಕ್‌ಗಳ ಮೂಲಕ ತಕ್ಷಣದ ಖಾತೆ ಬ್ಲಾಕ್ ಬೆದರಿಕೆ ಹಾಕುವುದಿಲ್ಲ.`,
        moderate:
          'ಮಧ್ಯಮ ಅಪಾಯದ ಸೂಚಕಗಳು ಕಂಡುಬಂದಿವೆ. ಅನುಮಾನಾಸ್ಪದ ಪದಗಳು ಅಥವಾ ಪರಿಶೀಲಿಸದ ಲಿಂಕ್ ಇರುವುದರಿಂದ ಜಾಗರೂಕರಾಗಿರಿ.',
        uncertainUrl:
          'ಅನಿಶ್ಚಿತ – ಪರಿಶೀಲನೆ ಅಗತ್ಯ: ಈ ಸಂದೇಶದಲ್ಲಿನ ಲಿಂಕ್ ಅನ್ನು ಲೈವ್ ಬೆದರಿಕೆ ಡೇಟಾಬೇಸ್ ಮೂಲಕ ಸ್ವತಂತ್ರವಾಗಿ ಪರಿಶೀಲಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. HTTPS ಇದ್ದರೂ ಅದು ಸುರಕ್ಷತೆಯ ಖಾತರಿಯಲ್ಲ.',
        uncertainAmbiguous:
          'ಅನಿಶ್ಚಿತ – ಪರಿಶೀಲನೆ ಅಗತ್ಯ: ಕಳುಹಿಸಿದವರು ಅಥವಾ ವಿನಂತಿ ನಿಜವೇ ಎಂದು ಖಚಿತಪಡಿಸಲು ಸಾಕಷ್ಟು ಮಾಹಿತಿಯಿಲ್ಲ. ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್, ಆ್ಯಪ್ ಅಥವಾ ಸಹಾಯವಾಣಿ ಮೂಲಕ ಪರಿಶೀಲಿಸಿ.',
        noRiskBenign: (contextDesc) =>
          `ಯಾವುದೇ ಗಮನಾರ್ಹ ವಂಚನೆ ಸೂಚಕಗಳು ಕಂಡುಬಂದಿಲ್ಲ; ಇದು ${contextDesc} ಗೆ ಹೊಂದಿಕೆಯಾಗುತ್ತದೆ.`,
        noRiskGeneral: 'ಯಾವುದೇ ಗಮನಾರ್ಹ ವಂಚನೆ ಸೂಚಕಗಳು ಕಂಡುಬಂದಿಲ್ಲ. ಆದರೂ ಅಪರಿಚಿತ ಲಿಂಕ್‌ಗಳ ಬಗ್ಗೆ ಎಚ್ಚರವಿರಲಿ.',
        lowBenign: (contextDesc) =>
          `ಸಣ್ಣ ಅಸಾಮಾನ್ಯ ಸೂಚಕ ಮಾತ್ರ ಕಂಡುಬಂದಿದೆ, ಆದರೆ ಪ್ರಬಲ ವಂಚನೆ ಪುರಾವೆಯಿಲ್ಲ; ಇದು ${contextDesc} ಗೆ ಹೊಂದಿಕೆಯಾಗುತ್ತದೆ.`,
        lowGeneral:
          'ಸಣ್ಣ ಅಸಾಮಾನ್ಯ ಸೂಚಕಗಳು ಮಾತ್ರ ಕಂಡುಬಂದಿವೆ, ವಂಚನೆಯ ಪ್ರಬಲ ಪುರಾವೆ ಇಲ್ಲ. ಅನಿರೀಕ್ಷಿತ ವಿನಂತಿಗಳನ್ನು ಅಧಿಕೃತ ಮೂಲಗಳಿಂದ ದೃಢೀಕರಿಸಿ.',
      },
      contextNames: {
        academic: 'ಸಾಮಾನ್ಯ ಕಾಲೇಜು ಅಥವಾ ಶೈಕ್ಷಣಿಕ ಸೂಚನೆ',
        bank: 'ಸಾಮಾನ್ಯ ಮಾಹಿತಿಪೂರ್ಣ ಬ್ಯಾಂಕ್ ಅಥವಾ 2FA ಸೂಚನೆ',
        delivery: 'ಸಾಮಾನ್ಯ ಆರ್ಡರ್ ಅಥವಾ ವಿತರಣೆ ಅಪ್‌ಡೇಟ್',
        casual: 'ಸಾಮಾನ್ಯ ಸಂವಹನ ಅಥವಾ ಮಾಹಿತಿ ಸಂದೇಶ',
      },
      urlNotes: {
        none: 'ಈ ಸಂದೇಶದಲ್ಲಿ ಯಾವುದೇ ಬಾಹ್ಯ URL ಗಳು ಕಂಡುಬಂದಿಲ್ಲ.',
        official: 'ಪತ್ತೆಯಾದ URL ಅಧಿಕೃತ ವಿಶ್ವಾಸಾರ್ಹ ಡೊಮೇನ್ ರಚನೆಗೆ ಹೊಂದಿಕೆಯಾಗುತ್ತದೆ.',
        liveThreat: 'ಲೈವ್ URL ಖ್ಯಾತಿ ತಪಾಸಣೆ ಅಪಾಯಕಾರಿ ಫಿಶಿಂಗ್ ಅಥವಾ ಮಾಲ್‌ವೇರ್ ಗುರುತಿಸಿದೆ.',
        liveClean: 'ಲೈವ್ URL ತಪಾಸಣೆಯಲ್ಲಿ ಸಕ್ರಿಯ ಬ್ಲಾಕ್‌ಲಿಸ್ಟ್ ಕಂಡುಬಂದಿಲ್ಲ.',
        unverified: 'ಲೈವ್ ಬೆದರಿಕೆ ಸೇವೆಯಿಂದ ಈ ಲಿಂಕ್ ಅನ್ನು ಸ್ವತಂತ್ರವಾಗಿ ಪರಿಶೀಲಿಸಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. HTTPS ಮಾತ್ರ ಸುರಕ್ಷತೆಯ ಪುರಾವೆಯಲ್ಲ.',
      },
      actions: {
        high: [
          'ಸಂದೇಶದಲ್ಲಿರುವ ಯಾವುದೇ ಲಿಂಕ್ ಕ್ಲಿಕ್ ಮಾಡಬೇಡಿ, APK ಫೈಲ್ ಡೌನ್‌ಲೋಡ್ ಮಾಡಬೇಡಿ ಅಥವಾ ನೀಡಿರುವ ಸಂಖ್ಯೆಗೆ ಕರೆ ಮಾಡಬೇಡಿ.',
          'OTP, UPI PIN, ATM PIN, CVV ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ; ಹಣ ಪಡೆಯಲು ಎಂದಿಗೂ PIN ನಮೂದಿಸಬೇಡಿ.',
          'ಅಧಿಕೃತ ಬ್ಯಾಂಕ್/ಕಂಪನಿ ಆ್ಯಪ್ ಅಥವಾ ಪರಿಶೀಲಿಸಿದ ವೆಬ್‌ಸೈಟ್ ಮೂಲಕ ನೇರವಾಗಿ ಪರಿಶೀಲಿಸಿ.',
          'ವಂಚನೆ ಪ್ರಯತ್ನವನ್ನು ಸೈಬರ್ ಅಪರಾಧ ಸಹಾಯವಾಣಿ 1930 ಅಥವಾ cybercrime.gov.in ಗೆ ವರದಿ ಮಾಡಿ.',
        ],
        uncertain: [
          'ದೃಢೀಕರಿಸುವವರೆಗೆ ಲಿಂಕ್ ಕ್ಲಿಕ್ ಮಾಡಬೇಡಿ ಮತ್ತು ವೈಯಕ್ತಿಕ/ಹಣಕಾಸು ವಿವರಗಳನ್ನು ಹಂಚಿಕೊಳ್ಳಬೇಡಿ.',
          'ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್, ಅಧಿಕೃತ ಆ್ಯಪ್ ಅಥವಾ ಪರಿಶೀಲಿಸಿದ ಗ್ರಾಹಕ ಸೇವಾ ಸಂಖ್ಯೆಯ ಮೂಲಕ ಪರಿಶೀಲಿಸಿ.',
          'ಸಂಕ್ಷಿಪ್ತ URL (bit.ly ಮುಂತಾದವು) ಆಗಿದ್ದರೆ, ಕಳುಹಿಸಿದವರಿಂದ ಬೇರೆ ಮಾರ್ಗದಲ್ಲಿ ದೃಢೀಕರಿಸದೆ ತೆರೆಯಬೇಡಿ.',
        ],
        low: [
          'ತಕ್ಷಣದ ವಂಚನೆ ಅಪಾಯ ಕಾಣಿಸಿಲ್ಲವಾದರೂ ಅನಿರೀಕ್ಷಿತ ವಿನಂತಿಗಳನ್ನು ಅಧಿಕೃತ ಆ್ಯಪ್‌ನಲ್ಲಿ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.',
          'ಸಾಮಾನ್ಯ ಸಂದೇಶದಲ್ಲೂ OTP ಅಥವಾ PIN ಅನ್ನು ಯಾರೊಂದಿಗೂ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ.',
        ],
      },
      scoreTransparency: {
        labels: {
          title: 'ಅಂಕದ ವಿವರಣೆ ಮತ್ತು ವಿಶ್ಲೇಷಣೆ',
          whyThisScore: 'ಈ ಅಂಕ ಬಂದ ಕಾರಣ',
          increasingIndicators: 'ಅಂಕ ಹೆಚ್ಚಿಸಿದ ಸೂಚಕಗಳು',
          absentIndicators: 'ಪರಿಶೀಲಿಸಿದರೂ ಕಂಡುಬರದ ಸೂಚಕಗಳು',
          dampenersLabel: 'ಸುರಕ್ಷಿತ ಸಂದರ್ಭದ ತಗ್ಗಿಸುವಿಕೆ',
          calculationLabel: 'ಅಂಕ ಗಣನೆ ವಿಧಾನ',
          noIncreasingIndicators: 'ಅಪಾಯ ಹೆಚ್ಚಿಸುವ ಯಾವುದೇ ವಂಚನೆ ಸೂಚಕಗಳು ಪತ್ತೆಯಾಗಿಲ್ಲ.',
          noneAbsent: 'ಪರಿಶೀಲಿಸಿದ ಎಲ್ಲಾ ಬೆದರಿಕೆ ವರ್ಗಗಳೂ ಪತ್ತೆಯಾಗಿವೆ.',
        },
        checks: {
          credential_theft: 'OTP / PIN / ಪಾಸ್‌ವರ್ಡ್ ಬೇಡಿಕೆ',
          upi_collect_trap: 'UPI ಕಲೆಕ್ಟ್ / ಹಣ ಪಡೆಯಲು ಪಾವತಿ ಬಲೆ',
          kyc_impersonation: 'ನಕಲಿ KYC / ಬ್ಯಾಂಕ್ ಸೋಗು',
          malware_apk_remote: 'ಅಪಾಯಕಾರಿ APK / ರಿಮೋಟ್ ಆ್ಯಪ್',
          url_phishing: 'ಫಿಶಿಂಗ್ ಲಿಂಕ್ / ನಕಲಿ ಡೊಮೇನ್',
          coercion_authority: 'ಬೆದರಿಕೆ / ಖಾತೆ ರದ್ದು / ಪೊಲೀಸ್ ಸೋಗು',
          lure_advance_fee: 'ಲಾಟರಿ / ನಕಲಿ ಉದ್ಯೋಗ / ಹಣ ದುಪ್ಪಟ್ಟು ಆಮಿಷ',
          urgency_vague: 'ತುರ್ತು ಒತ್ತಡ / ಅಸ್ಪಷ್ಟ ಆಮಿಷ',
        },
        summaryZero:
          'ಎಲ್ಲಾ 8 ಬೆದರಿಕೆ ತಪಾಸಣೆಗಳಲ್ಲಿ ಯಾವುದೇ ವಂಚನೆ ಸೂಚಕ ಕಂಡುಬರದ ಕಾರಣ ಅಂಕ 0/100 ಆಗಿದೆ.',
        summaryMild: (score, count) =>
          `${count} ಸಣ್ಣ ಅಥವಾ ಪರಿಶೀಲಿಸದ ಸೂಚಕ(ಗಳಿಂದ) ${score}/100 ಅಂಕ ಬಂದಿದೆ; ಪ್ರಬಲ ವಂಚನೆ ಲಕ್ಷಣಗಳು ಕಂಡುಬಂದಿಲ್ಲ.`,
        summarySingleVector: (score, count) =>
          `ಪತ್ತೆಯಾದ ${count} ವಂಚನೆ ಸೂಚಕ(ಗಳಿಂದ) ${score}/100 ಅಂಕ ಬಂದಿದೆ. ಹಲವು ಸ್ವತಂತ್ರ ವಂಚನೆ ಲಕ್ಷಣಗಳು ಒಟ್ಟಿಗೆ ಸೇರದ ಹೊರತು ಏಕ-ವಿಧದ ಬೆದರಿಕೆಗಳು 100/100 ತಲುಪುವುದಿಲ್ಲ.`,
        summaryMultiBelowMax: (score, count) =>
          `${count} ದೃಢೀಕೃತ ಬೆದರಿಕೆ ಸೂಚಕಗಳಿಂದ ${score}/100 ಅಂಕ ಬಂದಿದೆ; ಒಟ್ಟು ತೂಕ 100/100 ಕ್ಕಿಂತ ಕಡಿಮೆಯಿದೆ.`,
        summaryCriticalMax: (count) =>
          `${count} ಬಹು-ವಿಧದ ತೀವ್ರ ವಂಚನೆ ಸೂಚಕಗಳು ಒಟ್ಟಾಗಿ ಗರಿಷ್ಠ ಮಿತಿಯನ್ನು ತಲುಪಿದ್ದರಿಂದ ನಿಜವಾಗಿ 100/100 ಅಂಕ ಬಂದಿದೆ.`,
        dampenerContext: (contexts, pts) =>
          `ಸುರಕ್ಷಿತ ಸಂದರ್ಭ (${contexts}) ಅಂಕವನ್ನು ${pts} ಅಂಕಗಳಷ್ಟು ಕಡಿಮೆ ಮಾಡಿದೆ.`,
      },
      disclaimer:
        'ಸಲಹಾತ್ಮಕ ಹೈಬ್ರಿಡ್ ಮೌಲ್ಯಮಾಪನ. ಸಾಕಷ್ಟು ಪುರಾವೆಯಿಲ್ಲದೆ ಯಾವುದೇ ಸಂದೇಶವನ್ನು ಖಚಿತವಾಗಿ ಸುರಕ್ಷಿತ ಅಥವಾ ವಂಚನೆ ಎಂದು ತೀರ್ಮಾನಿಸಲಾಗುವುದಿಲ್ಲ.',
      engineGemini: 'CyberShield ಬಹುಭಾಷಾ ಹೈಬ್ರಿಡ್ ಎಂಜಿನ್ (ನಿಯಮಗಳು + URL ತಪಾಸಣೆ + Gemini 4 AI) ಮೂಲಕ ವಿಶ್ಲೇಷಿಸಲಾಗಿದೆ.',
      engineLocal: 'CyberShield ಬಹುಭಾಷಾ ನಿಯಮ ಮತ್ತು URL ತಪಾಸಣೆ ಎಂಜಿನ್ ಮೂಲಕ ವಿಶ್ಲೇಷಿಸಲಾಗಿದೆ.',
    },
    hi: {
      verdicts: {
        safeIndicators: 'सुरक्षित संकेत',
        suspicious: 'संदिग्ध',
        highRisk: 'उच्च जोखिम',
        uncertain: 'अनिश्चित – पुष्टि आवश्यक',
      },
      labels: {
        detectedLanguage: 'पहचानी गई भाषा',
        riskScore: 'जोखिम स्कोर',
        whySuspicious: 'यह ऐसा क्यों दिखता है',
        warningSigns: 'मिले चेतावनी संकेत',
        safeIndicatorsObserved: 'सुरक्षित संकेत मिले',
        safetySuggestions: 'सुरक्षा सुझाव',
        listenToResult: 'परिणाम सुनें',
        stopListening: 'रोकें',
        pauseListening: 'विराम',
        resumeListening: 'जारी रखें',
        copyReport: 'रिपोर्ट कॉपी करें',
        copied: 'कॉपी हो गया',
        readSafetyGuide: 'सुरक्षा गाइड पढ़ें',
        extractedText: 'स्क्रीनशॉट से निकाला गया पाठ',
        evidenceNote: 'प्रमाण जांच',
      },
      warnings: {
        credential_theft: 'संवेदनशील जानकारी (OTP, PIN, CVV या पासवर्ड) की सीधी मांग।',
        upi_collect_trap: 'पैसे पाने के लिए UPI PIN दर्ज करने या QR स्कैन करने का भ्रामक जाल।',
        kyc_suspension: 'तुरंत सत्यापन के लिए दबाव डालने वाली नकली KYC या खाता बंद होने की धमकी।',
        malware_apk_remote: 'अज्ञात APK फ़ाइल या AnyDesk/TeamViewer जैसा रिमोट ऐप इंस्टॉल करने का अनुरोध।',
        advance_fee_lure: 'अग्रिम शुल्क या टेलीग्राम संपर्क मांगने वाला अवास्तविक लॉटरी, इनाम या नौकरी का झांसा।',
        fake_support_impersonation: 'अनौपचारिक व्यक्तिगत मोबाइल नंबर से बैंक/कंपनी सपोर्ट का नकली रूप।',
        authority_threat: 'डर या कानूनी कार्रवाई की धमकी देकर पुलिस, कस्टम या टैक्स अधिकारी बनने का नाटक।',
        coercion_threat: 'जबरन वसूली/धमकी: अनुपालन या भुगतान कराने के लिए खाता हटाने, ब्लॉक करने या जुर्माने की धमकी।',
        money_multiplication_lure: 'अवास्तविक धन गुणन/अग्रिम भुगतान झांसा: कम पैसे देने पर बहुत अधिक पैसे लौटाने का असंभव वादा।',
        courier_phishing: 'नकली कूरियर या डिलीवरी विफल सूचना: असत्यापित/संक्षिप्त लिंक से पता अपडेट या शुल्क मांगने की कोशिश।',
        lottery_scam: 'नकली लॉटरी या इनाम धोखाधड़ी: इनाम पाने के लिए प्रोसेसिंग शुल्क या व्यक्तिगत विवरण मांगने का जाल।',
        investment_fraud: 'अवास्तविक गारंटीड लाभ वाली क्रिप्टो या वीआईपी ट्रेडिंग निवेश धोखाधड़ी।',
        instagram_scam: 'Instagram स्कैम संकेत: नकली गिवअवे, ब्रांड स्पॉन्सरशिप जाल, ब्लू-टिक प्रतिरूपण या संदिग्ध DM लिंक।',
        whatsapp_scam: 'WhatsApp स्कैम संकेत: नकली कस्टमर सपोर्ट, अनजान निवेश ग्रुप आमंत्रण, परिचित का प्रतिरूपण या भुगतान जाल।',
        facebook_scam: 'Facebook स्कैम संकेत: Marketplace QR/अग्रिम भुगतान धोखाधड़ी, नकली विज्ञापन, नकली प्रोफ़ाइल या गिवअवे झांसा।',
        telegram_scam: 'Telegram स्कैम संकेत: नकली क्रिप्टो/निवेश ग्रुप, एडमिन प्रतिरूपण या गारंटीड लाभ वाला टास्क ऑफर।',
        youtube_scam: 'YouTube स्कैम संकेत: कमेंट में नकली गिवअवे, क्रिएटर प्रतिरूपण या धोखाधड़ी वाला प्रमोशनल लिंक।',
        snapchat_scam: 'Snapchat स्कैम संकेत: संदिग्ध DM ऑफर, नकली Snap+ झांसा, अकाउंट प्रतिरूपण या ब्लैकमेल मांग।',
        gaming_scam: 'गेमिंग स्कैम संकेत: मुफ्त डायमंड्स/UC/रॉबक्स/स्किन्स का लालच, अकाउंट चोरी का लिंक या टूर्नामेंट शुल्क धोखाधड़ी।',
        gaming_free_currency: 'मुफ्त कॉइन/डायमंड/UC लालच: अवास्तविक मुफ्त गेम करेंसी या जनरेटर साइट का झांसा।',
        gaming_giveaway: 'नकली गेमिंग गिवअवे या इनाम: अनचाहे विजेता होने का दावा या सत्यापन शुल्क की मांग।',
        gaming_tournament: 'नकली गेमिंग टूर्नामेंट: निजी UPI आईडी या WhatsApp पर एंट्री/स्लॉट फीस भेजने का दबाव।',
        gaming_account_theft: 'गेमिंग अकाउंट चोरी का प्रयास: नकली बैन की धमकी या पासवर्ड / 2FA बैकअप कोड की मांग।',
        gaming_fake_topup: 'नकली गेम टॉप-अप स्कैम: भारी छूट के नाम पर अग्रिम UPI भुगतान या कैशबैक के लिए UPI PIN मांगने का जाल।',
        gaming_phishing_link: 'संदिग्ध गेमिंग लिंक या गेम लॉगिन चुराने के लिए बनाया गया नकली लॉगिन पेज।',
        shopping_scam: 'ऑनलाइन शॉपिंग स्कैम संकेत: अवास्तविक छूट, नकली विक्रेता, केवल-प्रीपेड UPI मांग या नकली कूरियर शुल्क।',
        job_scam: 'नौकरी स्कैम संकेत: नकली WFH/टास्क कमाई, अनचाहा भर्ती प्रस्ताव या पंजीकरण/प्रशिक्षण शुल्क की मांग।',
        ai_deepfake_scam: 'AI से जुड़ा स्कैम संकेत: संभावित डीपफेक वॉइस/वीडियो प्रतिरूपण, सेलिब्रिटी AI निवेश झांसा या भ्रामक संदेश।',
        url_typosquat: (brand) => `${brand} की नकल करने वाला भ्रामक/गलत वर्तनी वाला डोमेन।`,
        url_subdomain: (brand) => `${brand} जैसा दिखने के लिए भ्रामक सबडोमेन का उपयोग।`,
        url_brand: (brand) => `${brand} ब्रांड नाम का उपयोग करने वाला अनौपचारिक डोमेन।`,
        url_shortener: 'संक्षिप्त URL (shortener) असली वेबसाइट का पता छुपाता है।',
        url_ip_or_at: 'IP पता, "@" रीडायरेक्ट ट्रिक या प्यूनीकोड वाला छिपा हुआ URL।',
        url_apk: 'लिंक सीधे Android (.apk) या संदिग्ध फ़ाइल डाउनलोड की ओर ले जाता है।',
        url_params_or_tld: 'संदिग्ध URL पैरामीटर या उच्च-जोखिम वाला डोमेन एक्सटेंशन।',
        url_http: 'असुरक्षित HTTP लिंक; ध्यान रखें कि केवल HTTPS होना सुरक्षा का प्रमाण नहीं है।',
        url_live_threat: (types) => `लाइव खतरा जांच ने इस URL को खतरनाक चिह्नित किया (${types})।`,
        urgency_pressure: 'बिना जांचे तुरंत कार्रवाई कराने के लिए झूठी तात्कालिकता या समय-सीमा।',
        vague_unverified: 'अस्पष्ट संदेश या असत्यापित बाहरी लिंक, जिसकी स्वतंत्र पुष्टि आवश्यक है।',
        none: 'कोई महत्वपूर्ण स्कैम संकेत नहीं मिला।',
      },
      categories: {
        scamCredential: 'OTP / पासवर्ड फ़िशिंग',
        scamUpi: 'UPI भुगतान / कलेक्ट धोखाधड़ी',
        scamKyc: 'नकली KYC / बैंक प्रतिरूपण',
        scamMalware: 'खतरनाक APK / रिमोट एक्सेस जाल',
        scamJobLottery: 'नकली नौकरी / भर्ती स्कैम',
        scamLottery: 'लॉटरी / इनाम / अग्रिम शुल्क स्कैम',
        scamInvestment: 'क्रिप्टो / निवेश धोखाधड़ी',
        scamCourier: 'नकली कूरियर / डिलीवरी फ़िशिंग',
        scamImpersonation: 'प्रतिरूपण / आपातकालीन धन स्कैम',
        scamAuthority: 'सरकारी / अधिकारी प्रतिरूपण',
        scamCoercion: 'खाता हटाने / जबरन वसूली की धमकी',
        scamMoneyMultiplication: 'धन गुणन / अग्रिम शुल्क धोखाधड़ी',
        scamPhishingUrl: 'फ़िशिंग वेबसाइट / खतरनाक लिंक',
        scamInstagram: 'Instagram गिवअवे / प्रतिरूपण स्कैम',
        scamWhatsApp: 'WhatsApp सपोर्ट / ग्रुप / भुगतान स्कैम',
        scamFacebook: 'Facebook Marketplace / विज्ञापन स्कैम',
        scamTelegram: 'Telegram निवेश / प्रतिरूपण स्कैम',
        scamYouTube: 'YouTube गिवअवे / प्रमोशन स्कैम',
        scamSnapchat: 'Snapchat DM / प्रतिरूपण स्कैम',
        scamGaming: 'गेमिंग इनाम / अकाउंट चोरी स्कैम',
        scamGamingCurrency: 'गेमिंग स्कैम — मुफ्त कॉइन, डायमंड और UC',
        scamGamingGiveaway: 'गेमिंग स्कैम — नकली इनाम और गिवअवे',
        scamGamingTournament: 'गेमिंग स्कैम — नकली टूर्नामेंट',
        scamGamingAccountTheft: 'गेमिंग स्कैम — अकाउंट चोरी',
        scamGamingTopup: 'गेमिंग स्कैम — नकली टॉप-अप और भुगतान',
        scamGamingPhishingLink: 'गेमिंग स्कैम — संदिग्ध लिंक और नकली लॉगिन',
        scamShopping: 'ऑनलाइन शॉपिंग / नकली विक्रेता स्कैम',
        scamAiDeepfake: 'AI डीपफेक / वॉइस क्लोन स्कैम',
        uncertainLink: 'असत्यापित लिंक / पुष्टि आवश्यक',
        uncertainMessage: 'अस्पष्ट संदेश / पुष्टि आवश्यक',
        safeAcademic: 'कॉलेज / शैक्षणिक सूचना',
        safeBankNotice: 'सामान्य बैंक / 2FA सूचना',
        safeDelivery: 'ऑर्डर / डिलीवरी सूचना',
        safeGeneral: 'सामान्य / सूचनात्मक संदेश',
      },
      explanations: {
        critical: (count) =>
          `गंभीर धोखाधड़ी जोखिम पाया गया (${count} मजबूत प्रमाण)। इसमें OTP/PIN चोरी, UPI जाल, APK डाउनलोड या ब्रांड नकल जैसे स्पष्ट स्कैम पैटर्न मौजूद हैं।`,
        high: (count) =>
          `उच्च स्कैम संभावना (${count} प्रमुख चेतावनी संकेत)। असली बैंक या सरकारी विभाग अनौपचारिक लिंक या व्यक्तिगत नंबर के जरिए खाता बंद करने की धमकी नहीं देते।`,
        moderate:
          'मध्यम जोखिम के संकेत मिले हैं। संदिग्ध भाषा, अनजान लिंक या असत्यापित ऑफर के कारण सावधानी बरतें।',
        uncertainUrl:
          'अनिश्चित – पुष्टि आवश्यक: इस संदेश में एक बाहरी या संक्षिप्त लिंक है जिसकी लाइव थ्रेट डेटाबेस से स्वतंत्र पुष्टि नहीं हो सकी। केवल HTTPS होने से कोई वेबसाइट सुरक्षित साबित नहीं होती।',
        uncertainAmbiguous:
          'अनिश्चित – पुष्टि आवश्यक: यह संदेश या अनुरोध असली है या नहीं, यह तय करने के लिए पर्याप्त प्रमाण नहीं है। आधिकारिक वेबसाइट, ऐप या हेल्पलाइन से जांच करें।',
        noRiskBenign: (contextDesc) =>
          `कोई महत्वपूर्ण स्कैम संकेत नहीं मिला; यह संदेश ${contextDesc} से मेल खाता है।`,
        noRiskGeneral: 'कोई महत्वपूर्ण स्कैम संकेत नहीं मिला। अनजान लिंक या भुगतान अनुरोधों से हमेशा सतर्क रहें।',
        lowBenign: (contextDesc) =>
          `केवल मामूली असामान्य संकेत मिले हैं, धोखाधड़ी का कोई मजबूत प्रमाण नहीं; यह ${contextDesc} से मेल खाता है।`,
        lowGeneral:
          'केवल मामूली असामान्य संकेत मिले हैं और धोखाधड़ी का कोई मजबूत प्रमाण नहीं है। अप्रत्याशित अनुरोधों की आधिकारिक ऐप से पुष्टि करें।',
      },
      contextNames: {
        academic: 'एक सामान्य कॉलेज या शैक्षणिक सूचना',
        bank: 'एक सामान्य सूचनात्मक बैंक या 2FA अलर्ट',
        delivery: 'एक सामान्य ऑर्डर या डिलीवरी अपडेट',
        casual: 'सामान्य बातचीत या सूचनात्मक संदेश',
      },
      urlNotes: {
        none: 'इस संदेश में कोई बाहरी URL नहीं मिला।',
        official: 'पाया गया URL एक आधिकारिक विश्वसनीय डोमेन संरचना से मेल खाता है।',
        liveThreat: 'लाइव URL प्रतिष्ठा जांच में खतरनाक फ़िशिंग या मैलवेयर संकेत मिले।',
        liveClean: 'लाइव URL जांच में कोई सक्रिय ब्लॉकलिस्ट मिलान नहीं मिला।',
        unverified: 'लाइव सेवा के माध्यम से लिंक की स्वतंत्र पुष्टि नहीं हो सकी। केवल HTTPS को सुरक्षा का प्रमाण न मानें।',
      },
      actions: {
        high: [
          'संदेश में दिए गए किसी भी लिंक पर क्लिक न करें, APK फ़ाइल डाउनलोड न करें और दिए गए नंबर पर कॉल न करें।',
          'OTP, UPI PIN, ATM PIN, CVV या पासवर्ड कभी साझा न करें—और पैसे पाने के लिए कभी PIN दर्ज न करें।',
          'आधिकारिक बैंक/कंपनी ऐप खोलकर या सत्यापित वेबसाइट स्वयं टाइप करके पुष्टि करें।',
          'धोखाधड़ी की रिपोर्ट राष्ट्रीय साइबर हेल्पलाइन 1930 या cybercrime.gov.in पर करें।',
        ],
        uncertain: [
          'पुष्टि किए बिना लिंक न खोलें और न ही व्यक्तिगत या वित्तीय जानकारी साझा करें।',
          'आधिकारिक वेबसाइट, आधिकारिक मोबाइल ऐप या सत्यापित कस्टमर सपोर्ट नंबर के माध्यम से जांच करें।',
          'यदि यह संक्षिप्त URL (जैसे bit.ly) है, तो भेजने वाले से दूसरे माध्यम से पुष्टि किए बिना न खोलें।',
        ],
        low: [
          'तत्काल स्कैम का संकेत नहीं है, फिर भी अप्रत्याशित अनुरोधों की आधिकारिक ऐप में पुष्टि करें।',
          'सामान्य दिखने वाले संदेशों के लिए भी अपना OTP या PIN किसी से साझा न करें।',
        ],
      },
      scoreTransparency: {
        labels: {
          title: 'स्कोर पारदर्शिता और विश्लेषण',
          whyThisScore: 'यह स्कोर क्यों मिला',
          increasingIndicators: 'स्कोर बढ़ाने वाले संकेत',
          absentIndicators: 'जांचे गए अनुपस्थित संकेत',
          dampenersLabel: 'सुरक्षित संदर्भ समायोजन',
          calculationLabel: 'स्कोर गणना आधार',
          noIncreasingIndicators: 'जोखिम बढ़ाने वाला कोई स्कैम संकेत नहीं मिला।',
          noneAbsent: 'सभी निगरानी श्रेणियों के संकेत पाए गए।',
        },
        checks: {
          credential_theft: 'OTP / PIN / पासवर्ड की मांग',
          upi_collect_trap: 'UPI कलेक्ट / पैसे पाने हेतु भुगतान जाल',
          kyc_impersonation: 'नकली KYC / बैंक या ब्रांड प्रतिरूपण',
          malware_apk_remote: 'खतरनाक APK / रिमोट एक्सेस ऐप',
          url_phishing: 'फ़िशिंग लिंक / नकली डोमेन / लाइव खतरा',
          coercion_authority: 'दबाव / खाता हटाने / पुलिस की धमकी',
          lure_advance_fee: 'लॉटरी / नकली नौकरी / पैसे दोगुने का झांसा',
          urgency_vague: 'तत्काल दबाव / अस्पष्ट लालच',
        },
        summaryZero:
          'सभी 8 खतरा जांचों में कोई स्कैम संकेत न मिलने के कारण स्कोर 0/100 है।',
        summaryMild: (score, count) =>
          `${count} मामूली या असत्यापित संकेत के कारण स्कोर ${score}/100 है; कोई बड़ा धोखाधड़ी पैटर्न नहीं मिला।`,
        summarySingleVector: (score, count) =>
          `पहचाने गए ${count} खतरा संकेत(ओं) से स्कोर ${score}/100 बना। जब तक एक से अधिक स्वतंत्र धोखाधड़ी पैटर्न न मिलें, एकल-स्रोत चेतावनी 100/100 से नीचे रहती है।`,
        summaryMultiBelowMax: (score, count) =>
          `${count} पुष्ट खतरा संकेतों से स्कोर ${score}/100 है; संयुक्त भार 100/100 से कम रहा।`,
        summaryCriticalMax: (count) =>
          `${count} स्वतंत्र गंभीर बहु-स्तरीय संकेतों के अधिकतम सीमा तक जुड़ने से वास्तविक स्कोर 100/100 पहुंचा।`,
        dampenerContext: (contexts, pts) =>
          `सुरक्षित संदर्भ (${contexts}) ने गैर-गंभीर स्कोर को ${pts} अंक कम किया।`,
      },
      disclaimer:
        'सलाहकार मूल्यांकन। पर्याप्त प्रमाण के बिना CyberShield किसी भी संदेश को निश्चित रूप से सुरक्षित या धोखाधड़ी नहीं मानता।',
      engineGemini: 'CyberShield बहुभाषी हाइब्रिड इंजन (नियम + URL जांच + Gemini 4 AI) द्वारा विश्लेषित।',
      engineLocal: 'CyberShield बहुभाषी नियम और URL जांच इंजन द्वारा विश्लेषित।',
    },
  };

  return DICT[baseKey] || DICT.en;
}
