import type { SupportedLanguage } from '../types';

export interface StoryStep {
  stepNumber: 1 | 2 | 3;
  sceneType: 'lure' | 'trap' | 'shield';
  symbol: 'warning' | 'danger' | 'safe';
  shortLabel: Record<SupportedLanguage, string>;
  spokenLine: Record<SupportedLanguage, string>;
}

export interface AwarenessVisualStoryData {
  guideId: string;
  heroEmoji: string;
  steps: [StoryStep, StoryStep, StoryStep];
  realLifeExample: {
    trapTitle: Record<SupportedLanguage, string>;
    trapBubble: Record<SupportedLanguage, string>;
    trapBadge: Record<SupportedLanguage, string>;
    safeTitle: Record<SupportedLanguage, string>;
    safeBubble: Record<SupportedLanguage, string>;
    safeBadge: Record<SupportedLanguage, string>;
  };
  spokenFullStory: Record<SupportedLanguage, string>;
}

export const AWARENESS_VISUAL_STORIES: Record<string, AwarenessVisualStoryData> = {
  'guide-banking-fraud': {
    guideId: 'guide-banking-fraud',
    heroEmoji: '🏦📵',
    steps: [
      {
        stepNumber: 1,
        sceneType: 'lure',
        symbol: 'warning',
        shortLabel: {
          en: 'Fake Bank Call: "Install Screen App"',
          kn: 'ನಕಲಿ ಬ್ಯಾಂಕ್ ಕರೆ: "ಸ್ಕ್ರೀನ್ ಆ್ಯಪ್ ಹಾಕಿ"',
          hi: 'नकली बैंक कॉल: "स्क्रीन ऐप डाउनलोड करें"',
        },
        spokenLine: {
          en: 'Step 1: A scammer calls pretending to be your bank and asks you to install AnyDesk or screen-sharing apps.',
          kn: 'ಹಂತ 1: ವಂಚಕರು ಬ್ಯಾಂಕ್ ಅಧಿಕಾರಿಯಂತೆ ಕರೆ ಮಾಡಿ AnyDesk ಅಥವಾ ಸ್ಕ್ರೀನ್-ಶೇರಿಂಗ್ ಆ್ಯಪ್ ಹಾಕಲು ಹೇಳುತ್ತಾರೆ.',
          hi: 'कदम 1: ठग बैंक अधिकारी बनकर कॉल करता है और AnyDesk जैसा स्क्रीन-शेयरिंग ऐप डालने को कहता है।',
        },
      },
      {
        stepNumber: 2,
        sceneType: 'trap',
        symbol: 'danger',
        shortLabel: {
          en: 'Thief Watches Your PIN & Steals Money',
          kn: 'ಕಳ್ಳ ನಿಮ್ಮ PIN ನೋಡಿ ಹಣ ದೋಚುತ್ತಾನೆ',
          hi: 'चोर आपका PIN देखकर पैसे चुराता है',
        },
        spokenLine: {
          en: 'Step 2: Never share your screen! The scammer watches your password and OTP live and empties your account.',
          kn: 'ಹಂತ 2: ಸ್ಕ್ರೀನ್ ಹಂಚಿಕೊಳ್ಳಬೇಡಿ! ವಂಚಕರು ನಿಮ್ಮ ಪಾಸ್‌ವರ್ಡ್ ಮತ್ತು OTP ನೋಡಿ ಖಾತೆ ಖಾಲಿ ಮಾಡುತ್ತಾರೆ.',
          hi: 'कदम 2: स्क्रीन साझा न करें! ठग आपका पासवर्ड और OTP लाइव देखकर खाता खाली कर देता है।',
        },
      },
      {
        stepNumber: 3,
        sceneType: 'shield',
        symbol: 'safe',
        shortLabel: {
          en: 'Cut Call! Open Only Official Bank App',
          kn: 'ಕರೆ ಕತ್ತರಿಸಿ! ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಆ್ಯಪ್ ಮಾತ್ರ ಬಳಸಿ',
          hi: 'कॉल काटें! सिर्फ असली बैंक ऐप खोलें',
        },
        spokenLine: {
          en: 'Step 3: Hang up immediately. Real banks never ask for screen-sharing apps. Use only your official bank app.',
          kn: 'ಹಂತ 3: ತಕ್ಷಣ ಕರೆ ಕತ್ತರಿಸಿ. ನಿಜವಾದ ಬ್ಯಾಂಕ್‌ಗಳು ಸ್ಕ್ರೀನ್-ಶೇರಿಂಗ್ ಆ್ಯಪ್ ಕೇಳುವುದಿಲ್ಲ.',
          hi: 'कदम 3: तुरंत कॉल काट दें। असली बैंक कभी स्क्रीन-शेयरिंग ऐप नहीं मांगते।',
        },
      },
    ],
    realLifeExample: {
      trapTitle: { en: 'SCAM TRAP', kn: 'ವಂಚನೆಯ ಬಲೆ', hi: 'स्कैम जाल' },
      trapBubble: {
        en: '"Sir, your KYC expired! Download AnyDesk app and show code 482 910 331."',
        kn: '"ಸರ್, KYC ಮುಗಿದಿದೆ! AnyDesk ಆ್ಯಪ್ ಹಾಕಿ ಕೋಡ್ 482 910 331 ಹೇಳಿ."',
        hi: '"सर, आपकी KYC बंद हो गई है! AnyDesk ऐप डालकर कोड 482 910 331 बताएं।"',
      },
      trapBadge: { en: 'NEVER INSTALL', kn: 'ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಬೇಡಿ', hi: 'कभी इंस्टॉल न करें' },
      safeTitle: { en: 'SAFE HABIT', kn: 'ಸುರಕ್ಷಿತ ಕ್ರಮ', hi: 'सुरक्षित तरीका' },
      safeBubble: {
        en: 'End the call, delete unknown apps, and check your account only in the real Bank App or call 1930.',
        kn: 'ಕರೆ ನಿಲ್ಲಿಸಿ, ಅಪರಿಚಿತ ಆ್ಯಪ್ ತೆಗೆಯಿರಿ, ಮತ್ತು ನಿಜವಾದ ಬ್ಯಾಂಕ್ ಆ್ಯಪ್ ನೋಡಿ ಅಥವಾ 1930 ಗೆ ಕರೆ ಮಾಡಿ.',
        hi: 'कॉल काटें, अनजान ऐप हटाएं और केवल असली बैंक ऐप जांचें या 1930 पर कॉल करें।',
      },
      safeBadge: { en: 'ALWAYS SAFE', kn: 'ಸಂಪೂರ್ಣ ಸುರಕ್ಷಿತ', hi: 'हमेशा सुरक्षित' },
    },
    spokenFullStory: {
      en: 'Picture Story: Online Banking and Screen Sharing Fraud. Step 1: A caller pretends to be from your bank and asks you to install a screen-sharing app like AnyDesk. Step 2: Danger! If you share your screen, they see your PIN and OTP and steal your money. Step 3: Always cut the call and use only your official bank app.',
      kn: 'ಚಿತ್ರ ಕಥೆ: ಆನ್‌ಲೈನ್ ಬ್ಯಾಂಕಿಂಗ್ ಮತ್ತು ಸ್ಕ್ರೀನ್ ಶೇರಿಂಗ್ ವಂಚನೆ. ಹಂತ 1: ಬ್ಯಾಂಕ್ ಹೆಸರಿನಲ್ಲಿ ಕರೆ ಮಾಡಿ AnyDesk ನಂತಹ ಸ್ಕ್ರೀನ್-ಶೇರಿಂಗ್ ಆ್ಯಪ್ ಹಾಕಲು ಹೇಳುತ್ತಾರೆ. ಹಂತ 2: ಎಚ್ಚರ! ಸ್ಕ್ರೀನ್ ತೋರಿಸಿದರೆ ನಿಮ್ಮ ಪಿನ್ ಮತ್ತು ಓಟಿಪಿ ನೋಡಿ ಹಣ ಕದಿಯುತ್ತಾರೆ. ಹಂತ 3: ತಕ್ಷಣ ಕರೆ ಕತ್ತರಿಸಿ, ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಆ್ಯಪ್ ಮಾತ್ರ ಬಳಸಿ.',
      hi: 'चित्र कहानी: ऑनलाइन बैंकिंग और स्क्रीन शेयरिंग धोखाधड़ी। कदम 1: ठग बैंक के नाम पर कॉल करके AnyDesk जैसा ऐप डाउनलोड करने को कहते हैं। कदम 2: खतरा! स्क्रीन साझा करने पर वे आपका पिन और ओटीपी देखकर पैसे चुरा लेते हैं। कदम 3: तुरंत कॉल काटें और केवल असली बैंक ऐप इस्तेमाल करें।',
    },
  },

  'guide-upi-scams': {
    guideId: 'guide-upi-scams',
    heroEmoji: '📱💸',
    steps: [
      {
        stepNumber: 1,
        sceneType: 'lure',
        symbol: 'warning',
        shortLabel: {
          en: 'Stranger Sends QR Code: "Scan to Get Cash"',
          kn: 'ಅಪರಿಚಿತರು QR ಕಳಿಸಿ "ಹಣ ಪಡೆಯಿರಿ" ಎನ್ನುತ್ತಾರೆ',
          hi: 'अजनबी QR भेजता है: "पैसे पाने के लिए स्कैन करें"',
        },
        spokenLine: {
          en: 'Step 1: A stranger claims they are sending you money and tells you to scan a QR code.',
          kn: 'ಹಂತ 1: ಒಬ್ಬ ಅಪರಿಚಿತರು ನಿಮಗೆ ಹಣ ಕಳುಹಿಸುತ್ತಿದ್ದೇನೆ ಎಂದು ಹೇಳಿ QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಲು ಹೇಳುತ್ತಾರೆ.',
          hi: 'कदम 1: एक अजनबी पैसे भेजने का झांसा देकर आपसे QR कोड स्कैन करने को कहता है।',
        },
      },
      {
        stepNumber: 2,
        sceneType: 'trap',
        symbol: 'danger',
        shortLabel: {
          en: 'Entering UPI PIN Deducts Your Money!',
          kn: 'UPI PIN ಹಾಕಿದರೆ ನಿಮ್ಮ ಖಾತೆಯ ಹಣ ಕಡಿತವಾಗುತ್ತದೆ!',
          hi: 'UPI PIN डालते ही आपके खाते से पैसे कट जाते हैं!',
        },
        spokenLine: {
          en: 'Step 2: Danger! Entering your UPI PIN after scanning a QR ALWAYS sends money OUT of your bank.',
          kn: 'ಹಂತ 2: ಎಚ್ಚರ! QR ಸ್ಕ್ಯಾನ್ ಮಾಡಿ UPI PIN ಹಾಕಿದರೆ ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಖಾತೆಯಿಂದ ಹಣ ಕಡಿತವಾಗುತ್ತದೆ.',
          hi: 'कदम 2: सावधान! QR स्कैन करके UPI PIN डालने पर पैसा हमेशा आपके खाते से बाहर जाता है।',
        },
      },
      {
        stepNumber: 3,
        sceneType: 'shield',
        symbol: 'safe',
        shortLabel: {
          en: 'Golden Rule: PIN Is ONLY For Sending Money',
          kn: 'ನಿಯಮ: ಹಣ ಪಡೆಯಲು QR ಅಥವಾ PIN ಬೇಕಿಲ್ಲ!',
          hi: 'नियम: पैसे पाने के लिए कभी PIN नहीं लगता!',
        },
        spokenLine: {
          en: 'Step 3: Golden rule! You NEVER scan a QR code or enter your UPI PIN to receive money.',
          kn: 'ಹಂತ 3: ಚಿನ್ನದ ನಿಯಮ! ಹಣ ಪಡೆಯಲು ಎಂದಿಗೂ QR ಸ್ಕ್ಯಾನ್ ಮಾಡಬೇಡಿ ಅಥವಾ UPI PIN ಹಾಕಬೇಡಿ.',
          hi: 'कदम 3: सुनहरा नियम! पैसे लेने के लिए कभी भी QR स्कैन या UPI PIN की ज़रूरत नहीं होती।',
        },
      },
    ],
    realLifeExample: {
      trapTitle: { en: 'SCAM TRAP', kn: 'ವಂಚನೆಯ ಬಲೆ', hi: 'स्कैम जाल' },
      trapBubble: {
        en: '"Scan this QR and type your UPI PIN to receive ₹5,000 refund right now!"',
        kn: '"₹5,000 ಹಣ ಪಡೆಯಲು ಈ QR ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ನಿಮ್ಮ UPI PIN ಹಾಕಿ!"',
        hi: '"₹5,000 रिफंड पाने के लिए यह QR स्कैन करें और अपना UPI PIN डालें!"',
      },
      trapBadge: { en: 'MONEY LOST -₹5,000', kn: 'ಹಣ ಕಡಿತ -₹5,000', hi: 'पैसे कटे -₹5,000' },
      safeTitle: { en: 'SAFE HABIT', kn: 'ಸುರಕ್ಷಿತ ಕ್ರಮ', hi: 'सुरक्षित तरीका' },
      safeBubble: {
        en: 'Decline unknown Collect Requests. To receive cash, you do nothing—money arrives automatically!',
        kn: 'ಅಪರಿಚಿತ Collect ವಿನಂತಿ ತಿರಸ್ಕರಿಸಿ. ಹಣ ಬರಲು ನೀವು ಯಾವುದೇ PIN ಹಾಕುವ ಅಗತ್ಯವಿಲ್ಲ!',
        hi: 'अनजान Collect रिक्वेस्ट अस्वीकार करें। पैसे आने के लिए आपको कोई PIN नहीं डालना होता!',
      },
      safeBadge: { en: 'NO PIN TO RECEIVE', kn: 'ಹಣ ಪಡೆಯಲು PIN ಬೇಡ', hi: 'पाने के लिए PIN नहीं' },
    },
    spokenFullStory: {
      en: 'Picture Story: UPI and QR Code Scams. Step 1: A scammer sends a QR code claiming you will receive money. Step 2: Danger! Entering your UPI PIN deducts money from your bank. Step 3: Remember, receiving money NEVER needs scanning a QR code or entering your PIN.',
      kn: 'ಚಿತ್ರ ಕಥೆ: UPI ಮತ್ತು QR ಕೋಡ್ ವಂಚನೆ. ಹಂತ 1: ಹಣ ಬರುತ್ತದೆ ಎಂದು ಹೇಳಿ ವಂಚಕರು QR ಕೋಡ್ ಕಳುಹಿಸುತ್ತಾರೆ. ಹಂತ 2: ಎಚ್ಚರ! UPI PIN ಹಾಕಿದರೆ ನಿಮ್ಮ ಹಣ ಕಡಿತವಾಗುತ್ತದೆ. ಹಂತ 3: ನೆನಪಿಡಿ, ಹಣ ಪಡೆಯಲು ಎಂದಿಗೂ QR ಸ್ಕ್ಯಾನ್ ಅಥವಾ PIN ಅಗತ್ಯವಿಲ್ಲ.',
      hi: 'चित्र कहानी: UPI और QR कोड धोखाधड़ी। कदम 1: ठग पैसे भेजने का नाम लेकर QR कोड भेजता है। कदम 2: खतरा! UPI PIN डालने से आपके खाते से पैसे कट जाते हैं। कदम 3: याद रखें, पैसे पाने के लिए कभी QR स्कैन या PIN नहीं लगता।',
    },
  },

  'guide-otp-fraud': {
    guideId: 'guide-otp-fraud',
    heroEmoji: '🔐🚫',
    steps: [
      {
        stepNumber: 1,
        sceneType: 'lure',
        symbol: 'warning',
        shortLabel: {
          en: 'Phone Rings: "Tell Me The 6-Digit Code"',
          kn: 'ಫೋನ್ ಕರೆ: "ನಿಮಗೆ ಬಂದ 6-ಅಂಕಿಯ ಕೋಡ್ ಹೇಳಿ"',
          hi: 'फोन कॉल: "आपके पास आया 6-अंकों का कोड बताएं"',
        },
        spokenLine: {
          en: 'Step 1: A stranger calls with an excuse, saying they sent an OTP by mistake or need it for verification.',
          kn: 'ಹಂತ 1: ಅಪರಿಚಿತರು ಕರೆ ಮಾಡಿ ತಪ್ಪಾಗಿ ನಿಮಗೆ OTP ಬಂದಿದೆ ಅಥವಾ ಪರಿಶೀಲನೆಗೆ ಬೇಕು ಎಂದು ಹೇಳುತ್ತಾರೆ.',
          hi: 'कदम 1: अजनबी कॉल करके कहता है कि गलती से आपका OTP आ गया या वेरिफिकेशन के लिए चाहिए।',
        },
      },
      {
        stepNumber: 2,
        sceneType: 'trap',
        symbol: 'danger',
        shortLabel: {
          en: 'Sharing OTP Gives Away Your Bank Key!',
          kn: 'OTP ಹೇಳಿದರೆ ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಕೀಲಿ ಕೊಟ್ಟಂತೆ!',
          hi: 'OTP बताना मतलब अपनी तिजोरी की चाबी देना!',
        },
        spokenLine: {
          en: 'Step 2: Danger! An OTP is the secret key to your money and accounts. Sharing it lets thieves steal instantly.',
          kn: 'ಹಂತ 2: ಎಚ್ಚರ! OTP ನಿಮ್ಮ ಹಣದ ರಹಸ್ಯ ಕೀಲಿ. ಅದನ್ನು ಹೇಳಿದರೆ ಕಳ್ಳರು ತಕ್ಷಣ ಹಣ ದೋಚುತ್ತಾರೆ.',
          hi: 'कदम 2: सावधान! OTP आपके पैसों की गुप्त चाबी है। इसे बताते ही चोर पैसे उड़ा ले जाते हैं।',
        },
      },
      {
        stepNumber: 3,
        sceneType: 'shield',
        symbol: 'safe',
        shortLabel: {
          en: 'Lock It! Keep Every OTP 100% Secret',
          kn: 'ಲಾಕ್ ಮಾಡಿ! OTP ಅನ್ನು ಯಾರಿಗೂ ಹೇಳಬೇಡಿ',
          hi: 'ताला लगाएं! OTP किसी को न बताएं',
        },
        spokenLine: {
          en: 'Step 3: Never read out an OTP to anyone. Also if your SIM suddenly loses signal, call your mobile operator fast.',
          kn: 'ಹಂತ 3: ಯಾರಿಗೂ OTP ಹೇಳಬೇಡಿ. ನಿಮ್ಮ ಸಿಮ್ ಸಿಗ್ನಲ್ ತಕ್ಷಣ ಹೋದರೆ ಮೊಬೈಲ್ ಕಂಪನಿಗೆ ಕರೆ ಮಾಡಿ.',
          hi: 'कदम 3: किसी को भी OTP न बताएं। अगर फोन में अचानक सिग्नल चला जाए तो तुरंत टेलीकॉम कंपनी को कॉल करें।',
        },
      },
    ],
    realLifeExample: {
      trapTitle: { en: 'SCAM TRAP', kn: 'ವಂಚನೆಯ ಬಲೆ', hi: 'स्कैम जाल' },
      trapBubble: {
        en: '"Hello, I am from courier delivery. Please read out the 6-digit OTP to cancel your parcel."',
        kn: '"ಹಲೋ, ನಾನು ಕೊರಿಯರ್ ಆಫೀಸ್‌ನಿಂದ. ಪಾರ್ಸೆಲ್ ರದ್ದು ಮಾಡಲು 6-ಅಂಕಿಯ OTP ಹೇಳಿ."',
        hi: '"नमस्ते, मैं कूरियर ऑफिस से बोल रहा हूँ। पार्सल कैंसल करने के लिए 6-अंकों का OTP बताएं।"',
      },
      trapBadge: { en: 'NEVER SHARE OTP', kn: 'OTP ಹೇಳಬೇಡಿ', hi: 'OTP कभी न बताएं' },
      safeTitle: { en: 'SAFE HABIT', kn: 'ಸುರಕ್ಷಿತ ಕ್ರಮ', hi: 'सुरक्षित तरीका' },
      safeBubble: {
        en: 'Keep OTPs strictly secret! No genuine bank, police, or delivery agent ever asks for your OTP.',
        kn: 'OTP ಅನ್ನು ಗೌಪ್ಯವಾಗಿಡಿ! ನಿಜವಾದ ಬ್ಯಾಂಕ್, ಪೊಲೀಸ್ ಅಥವಾ ಕೊರಿಯರ್‌ನವರು OTP ಕೇಳುವುದಿಲ್ಲ.',
        hi: 'OTP हमेशा गुप्त रखें! कोई असली बैंक, पुलिस या कूरियर वाला OTP नहीं पूछता।',
      },
      safeBadge: { en: 'SECRET KEY SAFE', kn: 'ರಹಸ್ಯ ಕೀಲಿ ಸುರಕ್ಷಿತ', hi: 'गुप्त चाबी सुरक्षित' },
    },
    spokenFullStory: {
      en: 'Picture Story: OTP Fraud and SIM Swapping. Step 1: Someone calls asking for a 6-digit OTP code on your phone. Step 2: Danger! An OTP is like the key to your bank vault. Step 3: Never share any OTP with anyone, and lock your account if your SIM loses signal unexpectedly.',
      kn: 'ಚಿತ್ರ ಕಥೆ: OTP ವಂಚನೆ ಮತ್ತು SIM ಸ್ವಾಪ್. ಹಂತ 1: ಫೋನ್ ಕರೆ ಮಾಡಿ ನಿಮ್ಮ ಮೊಬೈಲ್‌ಗೆ ಬಂದ 6-ಅಂಕಿಯ OTP ಕೇಳುತ್ತಾರೆ. ಹಂತ 2: ಎಚ್ಚರ! OTP ಎಂದರೆ ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಬೀಗದ ಕೀಲಿ. ಹಂತ 3: ಯಾರಿಗೂ OTP ಹೇಳಬೇಡಿ ಮತ್ತು ಸಿಮ್ ಸಿಗ್ನಲ್ ಕಡಿತವಾದರೆ ತಕ್ಷಣ ಪರಿಶೀಲಿಸಿ.',
      hi: 'चित्र कहानी: OTP धोखाधड़ी और SIM स्वैप। कदम 1: कोई कॉल करके आपके फोन पर आया 6-अंकों का OTP मांगता है। कदम 2: खतरा! OTP आपके बैंक की तिजोरी की चाबी है। कदम 3: किसी को भी OTP न बताएं।',
    },
  },

  'guide-phishing-attacks': {
    guideId: 'guide-phishing-attacks',
    heroEmoji: '🎣🔗',
    steps: [
      {
        stepNumber: 1,
        sceneType: 'lure',
        symbol: 'warning',
        shortLabel: {
          en: 'Alarming SMS / Email With Fake Link',
          kn: 'ಭಯ ಹುಟ್ಟಿಸುವ SMS / ಇಮೇಲ್ ಮತ್ತು ನಕಲಿ ಲಿಂಕ್',
          hi: 'डराने वाला SMS / ईमेल और नकली लिंक',
        },
        spokenLine: {
          en: 'Step 1: You get a scary message saying "Account Blocked! Click this link immediately".',
          kn: 'ಹಂತ 1: "ನಿಮ್ಮ ಖಾತೆ ಬಂದ್ ಆಗಿದೆ! ತಕ್ಷಣ ಈ ಲಿಂಕ್ ಒತ್ತಿ" ಎಂಬ ಭಯ ಹುಟ್ಟಿಸುವ ಸಂದೇಶ ಬರುತ್ತದೆ.',
          hi: 'कदम 1: "आपका खाता बंद हो जाएगा! तुरंत इस लिंक पर क्लिक करें" जैसा डराने वाला संदेश आता है।',
        },
      },
      {
        stepNumber: 2,
        sceneType: 'trap',
        symbol: 'danger',
        shortLabel: {
          en: 'Fake Lookalike Page Steals Your Password',
          kn: 'ನಕಲಿ ವೆಬ್‌ಸೈಟ್ ನಿಮ್ಮ ಪಾಸ್‌ವರ್ಡ್ ಕದಿಯುತ್ತದೆ',
          hi: 'नकली वेबसाइट आपका पासवर्ड चुरा लेती है',
        },
        spokenLine: {
          en: 'Step 2: Danger! Clicking the fake link opens a clone website that steals your username and password.',
          kn: 'ಹಂತ 2: ಎಚ್ಚರ! ಆ ನಕಲಿ ಲಿಂಕ್ ಒತ್ತಿದರೆ ಅಸಲಿ ತರಹ ಕಾಣುವ ನಕಲಿ ಪುಟ ತೆರೆದು ಪಾಸ್‌ವರ್ಡ್ ಕದಿಯುತ್ತದೆ.',
          hi: 'कदम 2: सावधान! नकली लिंक खोलने पर हूबहू नकली पेज खुलता है जो आपका पासवर्ड चुरा लेता है।',
        },
      },
      {
        stepNumber: 3,
        sceneType: 'shield',
        symbol: 'safe',
        shortLabel: {
          en: 'Check Spelling & Open Official App Yourself',
          kn: 'ಹೆಸರು ಪರಿಶೀಲಿಸಿ, ಅಧಿಕೃತ ಆ್ಯಪ್ ನೀವೇ ತೆರೆಯಿರಿ',
          hi: 'स्पेलिंग जांचें और खुद असली ऐप खोलें',
        },
        spokenLine: {
          en: 'Step 3: Never click unknown links! Check the website spelling carefully or open the official app directly.',
          kn: 'ಹಂತ 3: ಅಪರಿಚಿತ ಲಿಂಕ್ ಒತ್ತಬೇಡಿ! ವೆಬ್‌ಸೈಟ್ ಹೆಸರು ನೋಡಿ ಅಥವಾ ನೀವೇ ಅಧಿಕೃತ ಆ್ಯಪ್ ತೆರೆಯಿರಿ.',
          hi: 'कदम 3: अनजान लिंक पर क्लिक न करें! खुद असली वेबसाइट या आधिकारिक ऐप खोलें।',
        },
      },
    ],
    realLifeExample: {
      trapTitle: { en: 'FAKE WEBSITE LINK', kn: 'ನಕಲಿ ವೆಬ್‌ಸೈಟ್ ಲಿಂಕ್', hi: 'नकली वेबसाइट लिंक' },
      trapBubble: {
        en: 'http://sbi-verify-kyc-99.top/login (Misspelled domain + urgent threat!)',
        kn: 'http://sbi-verify-kyc-99.top/login (ನಕಲಿ ಹೆಸರು + ತಕ್ಷಣ ಒತ್ತುವ ಒತ್ತಡ!)',
        hi: 'http://sbi-verify-kyc-99.top/login (गलत स्पेलिंग + जल्दबाजी की धमकी!)',
      },
      trapBadge: { en: 'DO NOT CLICK', kn: 'ಕ್ಲಿಕ್ ಮಾಡಬೇಡಿ', hi: 'क्लिक न करें' },
      safeTitle: { en: 'OFFICIAL WEBSITE', kn: 'ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್', hi: 'असली वेबसाइट' },
      safeBubble: {
        en: 'https://onlinesbi.sbi (Saved bookmark or official Play Store / App Store bank app)',
        kn: 'https://onlinesbi.sbi (ಸೇವ್ ಮಾಡಿದ ಬುಕ್‌ಮಾರ್ಕ್ ಅಥವಾ ಅಧಿಕೃತ ಆ್ಯಪ್ ಮಾತ್ರ)',
        hi: 'https://onlinesbi.sbi (हमेशा असली बुकमार्क या आधिकारिक ऐप ही खोलें)',
      },
      safeBadge: { en: 'VERIFIED SAFE', kn: 'ಅಧಿಕೃತ ಸುರಕ್ಷಿತ', hi: 'सत्यापित सुरक्षित' },
    },
    spokenFullStory: {
      en: 'Picture Story: Phishing Links and Fake Websites. Step 1: Scammers send scary SMS or emails with urgent links. Step 2: Danger! The link opens a fake lookalike website that steals your login details. Step 3: Never tap unexpected links—always open your official app directly.',
      kn: 'ಚಿತ್ರ ಕಥೆ: ಫಿಶಿಂಗ್ ಲಿಂಕ್‌ಗಳು ಮತ್ತು ನಕಲಿ ವೆಬ್‌ಸೈಟ್‌ಗಳು. ಹಂತ 1: ಖಾತೆ ಬಂದ್ ಆಗುತ್ತದೆ ಎಂದು ಹೆದರಿಸಿ ಲಿಂಕ್ ಕಳುಹಿಸುತ್ತಾರೆ. ಹಂತ 2: ಎಚ್ಚರ! ಲಿಂಕ್ ಒತ್ತಿದರೆ ನಕಲಿ ಪುಟ ನಿಮ್ಮ ಪಾಸ್‌ವರ್ಡ್ ಕದಿಯುತ್ತದೆ. ಹಂತ 3: ಅಪರಿಚಿತ ಲಿಂಕ್ ಒತ್ತಬೇಡಿ, ಅಧಿಕೃತ ಆ್ಯಪ್ ಮಾತ್ರ ಬಳಸಿ.',
      hi: 'चित्र कहानी: फ़िशिंग लिंक और नकली वेबसाइटें। कदम 1: ठग खाता बंद होने का डर दिखाकर लिंक भेजते हैं। कदम 2: खतरा! लिंक खोलने से नकली पेज आपका पासवर्ड चुरा लेता है। कदम 3: अनजान लिंक पर क्लिक न करें, हमेशा असली ऐप खोलें।',
    },
  },

  'guide-fake-jobs': {
    guideId: 'guide-fake-jobs',
    heroEmoji: '💼💸',
    steps: [
      {
        stepNumber: 1,
        sceneType: 'lure',
        symbol: 'warning',
        shortLabel: {
          en: 'WhatsApp / Telegram Ad: "Earn ₹5,000/Day"',
          kn: 'ವಾಟ್ಸಾಪ್ ಜಾಹೀರಾತು: "ದಿನಕ್ಕೆ ₹5,000 ಗಳಿಸಿ"',
          hi: 'व्हाट्सएप संदेश: "रोज़ ₹5,000 कमाएं"',
        },
        spokenLine: {
          en: 'Step 1: Strangers message you on WhatsApp or Telegram promising huge daily pay for simple video likes.',
          kn: 'ಹಂತ 1: ವಿಡಿಯೋ ಲೈಕ್ ಮಾಡಿದರೆ ದಿನಕ್ಕೆ ಸಾವಿರಾರು ರೂಪಾಯಿ ಕೊಡುತ್ತೇವೆ ಎಂದು ವಾಟ್ಸಾಪ್ ಅಥವಾ ಟೆಲಿಗ್ರಾಂ ಸಂದೇಶ ಬರುತ್ತದೆ.',
          hi: 'कदम 1: व्हाट्सएप या टेलीग्राम पर आसान वीडियो लाइक करके रोज़ मोटी कमाई का लालच दिया जाता है।',
        },
      },
      {
        stepNumber: 2,
        sceneType: 'trap',
        symbol: 'danger',
        shortLabel: {
          en: 'They Demand Deposit Money For "VIP Tasks"!',
          kn: '"VIP ಟಾಸ್ಕ್" ಹೆಸರಿನಲ್ಲಿ ನಿಮ್ಮಿಂದಲೇ ಹಣ ಕಟ್ಟಿಸುತ್ತಾರೆ!',
          hi: '"VIP टास्क" के नाम पर आपसे ही पैसे जमा करवाते हैं!',
        },
        spokenLine: {
          en: 'Step 2: Danger! After small rewards, they demand bigger deposits from your pocket and then disappear with your money.',
          kn: 'ಹಂತ 2: ಎಚ್ಚರ! ಸಣ್ಣ ಹಣ ಕೊಟ್ಟು ನಂಬಿಸಿ, ನಂತರ ನಿಮ್ಮಿಂದಲೇ ದೊಡ್ಡ ಮೊತ್ತ ಪಡೆದು ಪರಾರಿಯಾಗುತ್ತಾರೆ.',
          hi: 'कदम 2: सावधान! शुरू में छोटे पैसे देकर भरोसा जीतते हैं, फिर बड़ा डिपॉज़िट लेकर गायब हो जाते हैं।',
        },
      },
      {
        stepNumber: 3,
        sceneType: 'shield',
        symbol: 'safe',
        shortLabel: {
          en: 'Real Jobs Pay You — Never Pay To Work!',
          kn: 'ನಿಜವಾದ ಕೆಲಸ ಸಂಬಳ ಕೊಡುತ್ತದೆ — ಹಣ ಕೇಳುವುದಿಲ್ಲ!',
          hi: 'असली नौकरी पैसे देती है — काम के पैसे नहीं लेती!',
        },
        spokenLine: {
          en: 'Step 3: Real jobs NEVER ask you to deposit money first. Block prepaid Telegram job groups immediately.',
          kn: 'ಹಂತ 3: ನಿಜವಾದ ಕಂಪನಿಗಳು ಕೆಲಸ ಕೊಡಲು ಮುಂಗಡ ಹಣ ಕೇಳುವುದಿಲ್ಲ. ಇಂತಹ ಗುಂಪುಗಳನ್ನು ಬ್ಲಾಕ್ ಮಾಡಿ.',
          hi: 'कदम 3: असली कंपनियां नौकरी के लिए पहले पैसे नहीं मांगतीं। ऐसे ग्रुप तुरंत ब्लॉक करें।',
        },
      },
    ],
    realLifeExample: {
      trapTitle: { en: 'FAKE JOB TRAP', kn: 'ನಕಲಿ ಉದ್ಯೋಗ ಬಲೆ', hi: 'नकली नौकरी जाल' },
      trapBubble: {
        en: '"Deposit ₹10,000 in VIP Task #4 right now to withdraw ₹18,000 bonus!"',
        kn: '"₹18,000 ಬೋನಸ್ ಪಡೆಯಲು ಈಗಲೇ ₹10,000 VIP ಟಾಸ್ಕ್‌ಗೆ ಪಾವತಿಸಿ!"',
        hi: '"₹18,000 बोनस निकालने के लिए अभी ₹10,000 VIP टास्क में जमा करें!"',
      },
      trapBadge: { en: 'PREPAID SCAM', kn: 'ಮುಂಗಡ ಹಣದ ವಂಚನೆ', hi: 'प्रीपेड स्कैम' },
      safeTitle: { en: 'REAL CAREER CHECK', kn: 'ಸುರಕ್ಷಿತ ಉದ್ಯೋಗ ತಪಾಸಣೆ', hi: 'असली नौकरी जांच' },
      safeBubble: {
        en: 'Apply only on verified company websites. Walk away if ANY recruiter asks for money or registration fees.',
        kn: 'ಅಧಿಕೃತ ಕಂಪನಿ ವೆಬ್‌ಸೈಟ್‌ನಲ್ಲಿ ಮಾತ್ರ ಅರ್ಜಿ ಹಾಕಿ. ಹಣ ಕೇಳಿದರೆ ತಕ್ಷಣ ದೂರವಿರಿ.',
        hi: 'सिर्फ असली कंपनी वेबसाइट पर आवेदन करें। कोई भी पैसे मांगे तो तुरंत मना कर दें।',
      },
      safeBadge: { en: 'ZERO FEE JOBS', kn: 'ಶುಲ್ಕ ರಹಿತ ಕೆಲಸ', hi: 'बिना शुल्क नौकरी' },
    },
    spokenFullStory: {
      en: 'Picture Story: Fake Job and Task Scams. Step 1: Messages offer easy daily cash for liking videos. Step 2: Danger! They trick you into depositing larger sums for VIP tasks and steal it all. Step 3: Remember, real jobs pay you—never pay money to get a job.',
      kn: 'ಚಿತ್ರ ಕಥೆ: ನಕಲಿ ಉದ್ಯೋಗ ವಂಚನೆ. ಹಂತ 1: ಸುಲಭ ಕೆಲಸಕ್ಕೆ ಪ್ರತಿದಿನ ಹಣ ಸಿಗುತ್ತದೆ ಎಂದು ಆಸೆ ತೋರಿಸುತ್ತಾರೆ. ಹಂತ 2: ಎಚ್ಚರ! VIP ಟಾಸ್ಕ್ ಹೆಸರಿನಲ್ಲಿ ನಿಮ್ಮಿಂದ ಹಣ ಕಟ್ಟಿಸಿಕೊಂಡು ವಂಚಿಸುತ್ತಾರೆ. ಹಂತ 3: ನಿಜವಾದ ಕೆಲಸಕ್ಕೆ ಎಂದಿಗೂ ಮುಂಗಡ ಹಣ ಕೊಡಬೇಡಿ.',
      hi: 'चित्र कहानी: नकली नौकरी और टास्क स्कैम। कदम 1: वीडियो लाइक करने पर रोज़ कमाई का लालच दिया जाता है। कदम 2: खतरा! VIP टास्क के लिए पैसे जमा करवाकर पूरा पैसा हड़प लेते हैं। कदम 3: याद रखें, असली नौकरी के लिए कभी पैसे नहीं देने होते।',
    },
  },

  'guide-social-media': {
    guideId: 'guide-social-media',
    heroEmoji: '👥🎭',
    steps: [
      {
        stepNumber: 1,
        sceneType: 'lure',
        symbol: 'warning',
        shortLabel: {
          en: 'Fake Friend Account Asks Urgent Cash',
          kn: 'ಸ್ನೇಹಿತರ ನಕಲಿ ಖಾತೆಯಿಂದ ತುರ್ತು ಹಣದ ಬೇಡಿಕೆ',
          hi: 'दोस्त के नकली अकाउंट से तुरंत पैसे की मांग',
        },
        spokenLine: {
          en: 'Step 1: A scammer copies your friend’s photo and messages you from a new account saying "Emergency! Send ₹5,000!"',
          kn: 'ಹಂತ 1: ವಂಚಕರು ನಿಮ್ಮ ಸ್ನೇಹಿತರ ಫೋಟೋ ಬಳಸಿ ಹೊಸ ಖಾತೆಯಿಂದ "ತುರ್ತು ಆಸ್ಪತ್ರೆ ಖರ್ಚು, ₹5,000 ಕಳಿಸಿ" ಎಂದು ಕೇಳುತ್ತಾರೆ.',
          hi: 'कदम 1: ठग आपके दोस्त की फोटो लगाकर नए अकाउंट से "अस्पताल में हूँ, ₹5,000 भेज दो" जैसा संदेश भेजता है।',
        },
      },
      {
        stepNumber: 2,
        sceneType: 'trap',
        symbol: 'danger',
        shortLabel: {
          en: 'Sending Cash or "Contest Codes" Loses Money!',
          kn: 'ಹಣ ಅಥವಾ "ವೋಟ್ ಕೋಡ್" ಕಳಿಸಿದರೆ ಖಾತೆ ಹ್ಯಾಕ್!',
          hi: 'पैसे या "वोटिंग कोड" भेजने पर नुकसान और हैकिंग!',
        },
        spokenLine: {
          en: 'Step 2: Danger! Transferring without calling sends cash to a thief, and sharing "vote codes" hijacks your account.',
          kn: 'ಹಂತ 2: ಎಚ್ಚರ! ಕರೆ ಮಾಡಿ ಕೇಳದೆ ಹಣ ಕಳಿಸಿದರೆ ಕಳ್ಳರಿಗೆ ಹೋಗುತ್ತದೆ. ವೋಟ್ ಕೋಡ್ ಕೊಟ್ಟರೆ ನಿಮ್ಮ ಖಾತೆ ಹ್ಯಾಕ್ ಆಗುತ್ತದೆ.',
          hi: 'कदम 2: सावधान! कॉल किए बिना पैसे भेजने पर ठगी होती है और वोटिंग कोड देने से आपका अकाउंट हैक होता है।',
        },
      },
      {
        stepNumber: 3,
        sceneType: 'shield',
        symbol: 'safe',
        shortLabel: {
          en: 'Call Your Friend Directly On Their Real Phone!',
          kn: 'ಸ್ನೇಹಿತರ ಹಳೆಯ ನಿಜವಾದ ಸಂಖ್ಯೆಗೆ ಕರೆ ಮಾಡಿ ಕೇಳಿ!',
          hi: 'दोस्त के असली फोन नंबर पर कॉल करके पक्का करें!',
        },
        spokenLine: {
          en: 'Step 3: Always call your friend on their real saved phone number first, and keep your social profile private.',
          kn: 'ಹಂತ 3: ಯಾವಾಗಲೂ ಸ್ನೇಹಿತರ ಸೇವ್ ಮಾಡಿದ ಸಂಖ್ಯೆಗೆ ಕರೆ ಮಾಡಿ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.',
          hi: 'कदम 3: पैसे भेजने से पहले दोस्त के पुराने सेव नंबर पर कॉल करें और प्रोफ़ाइल प्राइवेट रखें।',
        },
      },
    ],
    realLifeExample: {
      trapTitle: { en: 'CLONED FRIEND TRAP', kn: 'ನಕಲಿ ಸ್ನೇಹಿತರ ಖಾತೆ', hi: 'नकली दोस्त अकाउंट' },
      trapBubble: {
        en: '"Bro my phone is broken, using new ID. Hospital emergency—UPI ₹5,000 fast, don’t call!"',
        kn: '"ಗೆಳೆಯಾ ಫೋನ್ ಕೆಟ್ಟಿದೆ, ಹೊಸ ಐಡಿ ಇದು. ಆಸ್ಪತ್ರೆ ತುರ್ತು—ಕರೆ ಮಾಡಬೇಡ, ತಕ್ಷಣ ₹5,000 ಕಳಿಸು!"',
        hi: '"भाई फोन खराब है, नई ID से बोल रहा हूँ। कॉल मत करना, तुरंत ₹5,000 भेज दो!"',
      },
      trapBadge: { en: 'IMPOSTOR ALERT', kn: 'ನಕಲಿ ವ್ಯಕ್ತಿ ಎಚ್ಚರಿಕೆ', hi: 'बहरूपिया अलर्ट' },
      safeTitle: { en: 'VOICE VERIFY RULE', kn: 'ಕರೆ ಮಾಡಿ ಖಚಿತಪಡಿಸಿ', hi: 'कॉल करके जांचें' },
      safeBubble: {
        en: 'Pick up the phone and call your friend’s real saved number before sending even ₹1!',
        kn: '₹1 ಕಳುಹಿಸುವ ಮುನ್ನವೂ ಸ್ನೇಹಿತರ ಹಳೆಯ ನಂಬರಿಗೆ ಕರೆ ಮಾಡಿ ಮಾತನಾಡಿ!',
        hi: '₹1 भी भेजने से पहले अपने दोस्त के असली सेव नंबर पर कॉल करके आवाज़ पहचानें!',
      },
      safeBadge: { en: 'CALL TO VERIFY', kn: 'ಕರೆ ಮಾಡಿ ಖಚಿತ', hi: 'कॉल से पुष्टि करें' },
    },
    spokenFullStory: {
      en: 'Picture Story: Social Media Impersonation. Step 1: A cloned account using your friend’s photo asks for urgent cash. Step 2: Danger! Paying blindly sends money to a scammer. Step 3: Always call your friend on their real saved number before helping.',
      kn: 'ಚಿತ್ರ ಕಥೆ: ಸಾಮಾಜಿಕ ಜಾಲತಾಣ ನಕಲಿ ಖಾತೆಗಳು. ಹಂತ 1: ಸ್ನೇಹಿತರ ಫೋಟೋ ಹಾಕಿ ಹೊಸ ಖಾತೆಯಿಂದ ತುರ್ತು ಹಣ ಕೇಳುತ್ತಾರೆ. ಹಂತ 2: ಎಚ್ಚರ! ವಿಚಾರಿಸದೆ ಹಣ ಕಳಿಸಿದರೆ ವಂಚಕರಿಗೆ ಸಿಗುತ್ತದೆ. ಹಂತ 3: ಮೊದಲು ಸ್ನೇಹಿತರ ನಿಜವಾದ ಸಂಖ್ಯೆಗೆ ಕರೆ ಮಾಡಿ ಮಾತನಾಡಿ.',
      hi: 'चित्र कहानी: सोशल मीडिया नकली प्रोफ़ाइल। कदम 1: दोस्त की फोटो लगाकर नए अकाउंट से तुरंत पैसे मांगे जाते हैं। कदम 2: खतरा! बिना जांचे पैसे भेजने पर ठगी होती है। कदम 3: हमेशा पहले दोस्त के असली नंबर पर कॉल करें।',
    },
  },

  'guide-fake-helplines': {
    guideId: 'guide-fake-helplines',
    heroEmoji: '☎️⚠️',
    steps: [
      {
        stepNumber: 1,
        sceneType: 'lure',
        symbol: 'warning',
        shortLabel: {
          en: 'Fake Support Number On Internet Search',
          kn: 'ಇಂಟರ್ನೆಟ್ ಹುಡುಕಾಟದಲ್ಲಿ ನಕಲಿ ಸಹಾಯವಾಣಿ ಸಂಖ್ಯೆ',
          hi: 'इंटरनेट सर्च में नकली कस्टमर केयर नंबर',
        },
        spokenLine: {
          en: 'Step 1: Scammers put fake 10-digit mobile numbers on Google Ads pretending to be bank or delivery helplines.',
          kn: 'ಹಂತ 1: ವಂಚಕರು ಗೂಗಲ್ ಹುಡುಕಾಟದಲ್ಲಿ ನಕಲಿ 10-ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ಬ್ಯಾಂಕ್ ಅಥವಾ ಕೊರಿಯರ್ ಸಹಾಯವಾಣಿ ಎಂದು ಹಾಕುತ್ತಾರೆ.',
          hi: 'कदम 1: ठग गूगल सर्च में बैंक या कूरियर हेल्पलाइन के नाम पर नकली 10-अंकों का मोबाइल नंबर डाल देते हैं।',
        },
      },
      {
        stepNumber: 2,
        sceneType: 'trap',
        symbol: 'danger',
        shortLabel: {
          en: 'Fake Agent Asks ₹5 Fee or Card PIN!',
          kn: 'ನಕಲಿ ಏಜೆಂಟ್ ₹5 ಶುಲ್ಕ ಅಥವಾ ಕಾರ್ಡ್ PIN ಕೇಳುತ್ತಾನೆ!',
          hi: 'नकली एजेंट ₹5 शुल्क या कार्ड PIN मांगता है!',
        },
        spokenLine: {
          en: 'Step 2: Danger! When you call that fake number, they ask for a ₹5 refund fee or screen-sharing link to steal all your cash.',
          kn: 'ಹಂತ 2: ಎಚ್ಚರ! ಆ ನಕಲಿ ಸಂಖ್ಯೆಗೆ ಕರೆ ಮಾಡಿದರೆ ₹5 ಪಾವತಿಸಲು ಅಥವಾ ಲಿಂಕ್ ಒತ್ತಲು ಹೇಳಿ ಹಣ ಕದಿಯುತ್ತಾರೆ.',
          hi: 'कदम 2: सावधान! उस नंबर पर कॉल करने पर वे ₹5 फीस या लिंक भेजकर पूरा पैसा चुरा लेते हैं।',
        },
      },
      {
        stepNumber: 3,
        sceneType: 'shield',
        symbol: 'safe',
        shortLabel: {
          en: 'Find Support ONLY Inside Official App / Back Of Card',
          kn: 'ಅಧಿಕೃತ ಆ್ಯಪ್ ಅಥವಾ ಕಾರ್ಡ್ ಹಿಂಭಾಗದ ಸಂಖ್ಯೆ ಮಾತ್ರ ಬಳಸಿ',
          hi: 'केवल असली ऐप या कार्ड के पीछे लिखा नंबर ही चुनें',
        },
        spokenLine: {
          en: 'Step 3: Never trust random search numbers. Always get customer care numbers only from the official app or bank card.',
          kn: 'ಹಂತ 3: ಹುಡುಕಾಟದ ನಂಬರ್ ನಂಬಬೇಡಿ. ಯಾವಾಗಲೂ ಅಧಿಕೃತ ಆ್ಯಪ್ ಅಥವಾ ಬ್ಯಾಂಕ್ ಕಾರ್ಡ್ ಮೇಲಿನ ಸಂಖ್ಯೆಗೆ ಮಾತ್ರ ಕರೆ ಮಾಡಿ.',
          hi: 'कदम 3: सर्च रिजल्ट के अनजान नंबर पर भरोसा न करें। हमेशा आधिकारिक ऐप या बैंक कार्ड से ही नंबर लें।',
        },
      },
    ],
    realLifeExample: {
      trapTitle: { en: 'FAKE SEARCH RESULT', kn: 'ನಕಲಿ ಹುಡುಕಾಟ ಸಂಖ್ಯೆ', hi: 'नकली सर्च नंबर' },
      trapBubble: {
        en: 'Sponsored Ad: "Courier Care +91 98XXX 11220" → Asks ₹2 UPI link to release refund.',
        kn: 'ಜಾಹೀರಾತು: "ಕೊರಿಯರ್ ಕೇರ್ +91 98XXX 11220" → ರೀಫಂಡ್‌ಗೆ ₹2 ಕಳಿಸಿ ಎನ್ನುತ್ತಾರೆ.',
        hi: 'विज्ञापन: "कूरियर केयर +91 98XXX 11220" → रिफंड के लिए ₹2 भेजने को कहते हैं।',
      },
      trapBadge: { en: 'PERSONAL MOBILE TRAP', kn: 'ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಬಲೆ', hi: 'नकली मोबाइल जाल' },
      safeTitle: { en: 'OFFICIAL CONTACT', kn: 'ಅಧಿಕೃತ ಸಂಪರ್ಕ', hi: 'असली संपर्क' },
      safeBubble: {
        en: 'Open the official Food/Courier/Bank app → Help section, or dial toll-free 1800 / Fraud Helpline 1930.',
        kn: 'ನಿಜವಾದ ಆ್ಯಪ್‌ನ Help ವಿಭಾಗ ನೋಡಿ ಅಥವಾ ಅಧಿಕೃತ ಟೋಲ್-ಫ್ರೀ 1800 / 1930 ಗೆ ಕರೆ ಮಾಡಿ.',
        hi: 'हमेशा असली ऐप के Help सेक्शन में जाएं या टोल-फ्री 1800 / साइबर हेल्पलाइन 1930 पर कॉल करें।',
      },
      safeBadge: { en: 'INSIDE OFFICIAL APP', kn: 'ಅಧಿಕೃತ ಆ್ಯಪ್ ಒಳಗೆ', hi: 'असली ऐप के भीतर' },
    },
    spokenFullStory: {
      en: 'Picture Story: Fake Customer Care Numbers. Step 1: Fraudsters place fake mobile numbers on search results. Step 2: Danger! They ask for a ₹5 verification fee or remote app to steal your bank balance. Step 3: Always look up customer care numbers only inside the official mobile app.',
      kn: 'ಚಿತ್ರ ಕಥೆ: ನಕಲಿ ಗ್ರಾಹಕ ಸೇವಾ ಸಂಖ್ಯೆಗಳು. ಹಂತ 1: ಹುಡುಕಾಟದಲ್ಲಿ ನಕಲಿ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಹಾಕಿರುತ್ತಾರೆ. ಹಂತ 2: ಎಚ್ಚರ! ₹5 ಶುಲ್ಕ ಅಥವಾ ಲಿಂಕ್ ಕೇಳಿ ಹಣ ದೋಚುತ್ತಾರೆ. ಹಂತ 3: ಅಧಿಕೃತ ಆ್ಯಪ್ ಒಳಗಿನ ಸಹಾಯವಾಣಿ ಸಂಖ್ಯೆ ಮಾತ್ರ ಬಳಸಿ.',
      hi: 'चित्र कहानी: नकली कस्टमर केयर नंबर। कदम 1: ठग सर्च रिजल्ट में नकली मोबाइल नंबर डाल देते हैं। कदम 2: खतरा! वे ₹5 जांच शुल्क या लिंक के ज़रिए पैसे चुराते हैं। कदम 3: हमेशा असली मोबाइल ऐप के अंदर से ही कस्टमर केयर नंबर लें।',
    },
  },

  'guide-ecommerce-scams': {
    guideId: 'guide-ecommerce-scams',
    heroEmoji: '🛍️🚫',
    steps: [
      {
        stepNumber: 1,
        sceneType: 'lure',
        symbol: 'warning',
        shortLabel: {
          en: 'Social Ad: "Brand New Phone 90% OFF!"',
          kn: 'ಜಾಹೀರಾತು: "ಹೊಸ ಫೋನ್‌ಗೆ 90% ಡಿಸ್ಕೌಂಟ್!"',
          hi: 'विज्ञापन: "नया फोन 90% भारी छूट पर!"',
        },
        spokenLine: {
          en: 'Step 1: A flashy social media ad offers expensive phones or shoes for ₹999 with a fake countdown timer.',
          kn: 'ಹಂತ 1: ದುಬಾರಿ ಫೋನ್ ಅಥವಾ ಬಟ್ಟೆ ಕೇವಲ ₹999 ಕ್ಕೆ ಸಿಗುತ್ತದೆ ಎಂದು ಆಕರ್ಷಕ ಜಾಹೀರಾತು ಕಾಣಿಸುತ್ತದೆ.',
          hi: 'कदम 1: सोशल मीडिया पर महंगा फोन या सामान ₹999 में देने वाला चमकदार विज्ञापन दिखता है।',
        },
      },
      {
        stepNumber: 2,
        sceneType: 'trap',
        symbol: 'danger',
        shortLabel: {
          en: 'Pay Online & Receive Empty Box or Nothing!',
          kn: 'ಹಣ ಪಾವತಿಸಿದರೆ ಖಾಲಿ ಬಾಕ್ಸ್ ಅಥವಾ ಏನೂ ಬರುವುದಿಲ್ಲ!',
          hi: 'पैसे भरने पर खाली डिब्बा मिलता है या कुछ नहीं!',
        },
        spokenLine: {
          en: 'Step 2: Danger! You pay online by UPI or card, and the fake website disappears without delivering your order.',
          kn: 'ಹಂತ 2: ಎಚ್ಚರ! ನೀವು ಆನ್‌ಲೈನ್ ಹಣ ಕಟ್ಟಿದರೆ ವಸ್ತು ಬರುವುದಿಲ್ಲ ಅಥವಾ ಕಳಪೆ ವಸ್ತು ಸಿಗುತ್ತದೆ.',
          hi: 'कदम 2: सावधान! ऑनलाइन पैसे देते ही नकली वेबसाइट गायब हो जाती है और सामान नहीं मिलता।',
        },
      },
      {
        stepNumber: 3,
        sceneType: 'shield',
        symbol: 'safe',
        shortLabel: {
          en: 'Shop Only On Trusted Apps & Check Reviews',
          kn: 'ನಂಬಿಕಸ್ತ ಶಾಪಿಂಗ್ ಆ್ಯಪ್‌ಗಳಲ್ಲಿ ಮಾತ್ರ ಖರೀದಿಸಿ',
          hi: 'सिर्फ भरोसेमंद शॉपिंग ऐप्स से ही खरीदें',
        },
        spokenLine: {
          en: 'Step 3: If an offer looks too cheap to be true, it is a trap! Shop only on trusted stores with real customer reviews.',
          kn: 'ಹಂತ 3: ಅತಿ ಕಡಿಮೆ ಬೆಲೆಯ ಆಫರ್ ನಂಬಬೇಡಿ! ನಂಬಿಕಸ್ತ ಶಾಪಿಂಗ್ ಆ್ಯಪ್‌ಗಳನ್ನು ಮಾತ್ರ ಬಳಸಿ.',
          hi: 'कदम 3: बहुत सस्ते ऑफर के लालच में न आएं! केवल भरोसेमंद शॉपिंग साइट से ही ऑर्डर करें।',
        },
      },
    ],
    realLifeExample: {
      trapTitle: { en: 'FAKE STORE AD', kn: 'ನಕಲಿ ಅಂಗಡಿ ಜಾಹೀರಾತು', hi: 'नकली स्टोर विज्ञापन' },
      trapBubble: {
        en: '"Mega Sale! Branded Smartwatch ₹499 Only! Pay via UPI in 2 minutes—No Cash On Delivery!"',
        kn: '"ಮೆಗಾ ಸೇಲ್! ಬ್ರ್ಯಾಂಡೆಡ್ ವಾಚ್ ₹499 ಮಾತ್ರ! 2 ನಿಮಿಷದಲ್ಲಿ UPI ಪಾವತಿ ಮಾಡಿ!"',
        hi: '"मेगा सेल! ब्रांडेड स्मार्टवॉच सिर्फ ₹499! 2 मिनट में UPI करें—कैश ऑन डिलीवरी नहीं!"',
      },
      trapBadge: { en: 'TOO CHEAP = SCAM', kn: 'ಅತಿ ಅಗ್ಗ = ವಂಚನೆ', hi: 'बहुत सस्ता = स्कैम' },
      safeTitle: { en: 'SAFE SHOPPING', kn: 'ಸುರಕ್ಷಿತ ಶಾಪಿಂಗ್', hi: 'सुरक्षित शॉपिंग' },
      safeBubble: {
        en: 'Buy from well-known official apps, check seller ratings, and avoid unknown websites asking advance UPI only.',
        kn: 'ಹೆಸರಾಂತ ಆ್ಯಪ್‌ಗಳಿಂದ ಮಾತ್ರ ಖರೀದಿಸಿ, ಗ್ರಾಹಕರ ವಿಮರ್ಶೆ ಓದಿ ಮತ್ತು ಅಪರಿಚಿತ ಸೈಟ್‌ಗಳನ್ನು ತಪ್ಪಿಸಿ.',
        hi: 'जाने-माने आधिकारिक ऐप से खरीदें, ग्राहक रिव्यू जांचें और अनजान साइट पर एडवांस पेमेंट न करें।',
      },
      safeBadge: { en: 'TRUSTED STORES', kn: 'ನಂಬಿಕಸ್ತ ಅಂಗಡಿ', hi: 'भरोसेमंद स्टोर' },
    },
    spokenFullStory: {
      en: 'Picture Story: Fake Online Shopping Portals. Step 1: Fake social ads show 90 percent off luxury phones or clothes. Step 2: Danger! You pay via UPI and receive nothing or junk. Step 3: Always buy only from trusted official shopping apps.',
      kn: 'ಚಿತ್ರ ಕಥೆ: ನಕಲಿ ಆನ್‌ಲೈನ್ ಶಾಪಿಂಗ್ ಸೈಟ್‌ಗಳು. ಹಂತ 1: 90 ಶೇಕಡಾ ಡಿಸ್ಕೌಂಟ್ ಎಂದು ನಕಲಿ ಜಾಹೀರಾತು ತೋರಿಸುತ್ತಾರೆ. ಹಂತ 2: ಎಚ್ಚರ! ಹಣ ಕಟ್ಟಿದರೆ ವಸ್ತು ಬರುವುದಿಲ್ಲ. ಹಂತ 3: ಯಾವಾಗಲೂ ನಂಬಿಕಸ್ತ ಅಧಿಕೃತ ಶಾಪಿಂಗ್ ಆ್ಯಪ್‌ಗಳಿಂದ ಮಾತ್ರ ಖರೀದಿಸಿ.',
      hi: 'चित्र कहानी: नकली ऑनलाइन शॉपिंग साइटें। कदम 1: 90 प्रतिशत छूट वाले नकली विज्ञापन दिखाए जाते हैं। कदम 2: खतरा! पैसे भरने पर सामान नहीं आता। कदम 3: हमेशा भरोसेमंद आधिकारिक शॉपिंग ऐप से ही खरीदारी करें।',
    },
  },
};
