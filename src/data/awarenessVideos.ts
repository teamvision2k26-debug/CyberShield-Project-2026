import type { SupportedLanguage } from '../types';

export type VideoSceneStage = 'lure' | 'trap' | 'spotlight' | 'shield';

export interface AwarenessVideoScene {
  id: string;
  stage: VideoSceneStage;
  durationSec: number;
  badgeEmoji: string;
  headline: Record<SupportedLanguage, string>;
  subtitle: Record<SupportedLanguage, string>;
  narration: Record<SupportedLanguage, string>;
  visualProp: string;
}

export interface AwarenessVideoTopic {
  guideId: string;
  title: Record<SupportedLanguage, string>;
  shortSummary: Record<SupportedLanguage, string>;
  accentColor: string;
  secondaryColor: string;
  heroIcon: string;
  totalDurationLabel: string;
  scenes: [
    AwarenessVideoScene,
    AwarenessVideoScene,
    AwarenessVideoScene,
    AwarenessVideoScene,
  ];
}

export const AWARENESS_VIDEOS: Record<string, AwarenessVideoTopic> = {
  'guide-banking-fraud': {
    guideId: 'guide-banking-fraud',
    title: {
      en: 'Screen-Sharing Bank Fraud',
      kn: 'ಸ್ಕ್ರೀನ್ ಶೇರಿಂಗ್ ಬ್ಯಾಂಕ್ ವಂಚನೆ',
      hi: 'स्क्रीन-शेयरिंग बैंक धोखाधड़ी',
    },
    shortSummary: {
      en: 'See how fake bank callers spy on your screen and steal PINs.',
      kn: 'ನಕಲಿ ಬ್ಯಾಂಕ್ ಕರೆಗಾರರು ಸ್ಕ್ರೀನ್ ನೋಡಿ ಹಣ ಕದಿಯುವ ವಿಧಾನ ನೋಡಿ.',
      hi: 'देखें कि नकली बैंक कॉलर स्क्रीन देखकर PIN कैसे चुराते हैं।',
    },
    accentColor: '#0D9488',
    secondaryColor: '#0284C7',
    heroIcon: '🏦',
    totalDurationLabel: '0:28',
    scenes: [
      {
        id: 'bank-1',
        stage: 'lure',
        durationSec: 7,
        badgeEmoji: '📞',
        headline: {
          en: '1. The Fake Bank Call',
          kn: '1. ನಕಲಿ ಬ್ಯಾಂಕ್ ಕರೆ',
          hi: '1. नकली बैंक कॉल',
        },
        subtitle: {
          en: '"Your KYC is blocked! Install AnyDesk app right now."',
          kn: '"ನಿಮ್ಮ KYC ಬಂದ್ ಆಗಿದೆ! ಈಗಲೇ AnyDesk ಆ್ಯಪ್ ಹಾಕಿ."',
          hi: '"आपकी KYC बंद हो गई है! अभी AnyDesk ऐप डालें।"',
        },
        narration: {
          en: 'Scene 1: A scammer calls pretending to be your bank and tells you to install a screen-sharing app like AnyDesk.',
          kn: 'ದೃಶ್ಯ 1: ವಂಚಕರು ಬ್ಯಾಂಕ್ ಅಧಿಕಾರಿಯಂತೆ ಕರೆ ಮಾಡಿ AnyDesk ಸ್ಕ್ರೀನ್-ಶೇರಿಂಗ್ ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಲು ಹೇಳುತ್ತಾರೆ.',
          hi: 'दृश्य 1: ठग बैंक अधिकारी बनकर कॉल करता है और AnyDesk जैसा स्क्रीन-शेयरिंग ऐप डालने को कहता है।',
        },
        visualProp: 'AnyDesk 482-910',
      },
      {
        id: 'bank-2',
        stage: 'trap',
        durationSec: 7,
        badgeEmoji: '👁️',
        headline: {
          en: '2. Scammer Sees Everything',
          kn: '2. ವಂಚಕರು ಎಲ್ಲವನ್ನೂ ನೋಡುತ್ತಾರೆ',
          hi: '2. ठग सब कुछ देखता है',
        },
        subtitle: {
          en: 'They watch your NetBanking PIN & OTP live and steal cash.',
          kn: 'ಅವರು ನಿಮ್ಮ PIN ಮತ್ತು OTP ಲೈವ್ ನೋಡಿ ಹಣ ಕದಿಯುತ್ತಾರೆ.',
          hi: 'वह आपका PIN और OTP लाइव देखकर पैसे चुरा लेता है।',
        },
        narration: {
          en: 'Scene 2: As soon as you open your bank app, the thief watches your secret password and drains your money.',
          kn: 'ದೃಶ್ಯ 2: ನೀವು ಬ್ಯಾಂಕ್ ಆ್ಯಪ್ ತೆರೆದ ತಕ್ಷಣ ಕಳ್ಳ ನಿಮ್ಮ ಪಾಸ್‌ವರ್ಡ್ ನೋಡಿ ಖಾತೆಯ ಹಣವನ್ನು ದೋಚುತ್ತಾನೆ.',
          hi: 'दृश्य 2: जैसे ही आप बैंक ऐप खोलते हैं, चोर आपका पासवर्ड देखकर पैसे निकाल लेता है।',
        },
        visualProp: '-₹25,000 💸',
      },
      {
        id: 'bank-3',
        stage: 'spotlight',
        durationSec: 7,
        badgeEmoji: '🔍',
        headline: {
          en: '3. Spot The Red Flag',
          kn: '3. ಅಪಾಯದ ಚಿಹ್ನೆ ಗುರುತಿಸಿ',
          hi: '3. खतरे का संकेत पहचानें',
        },
        subtitle: {
          en: 'Real banks NEVER ask for screen-sharing or remote codes.',
          kn: 'ನಿಜವಾದ ಬ್ಯಾಂಕ್ ಎಂದಿಗೂ ಸ್ಕ್ರೀನ್-ಶೇರಿಂಗ್ ಆ್ಯಪ್ ಕೇಳುವುದಿಲ್ಲ.',
          hi: 'असली बैंक कभी स्क्रीन-शेयरिंग ऐप या कोड नहीं मांगता।',
        },
        narration: {
          en: 'Scene 3: Watch out! Any caller asking you to download remote control apps or share codes is always a fraudster.',
          kn: 'ದೃಶ್ಯ 3: ಎಚ್ಚರ! ರಿಮೋಟ್ ಆ್ಯಪ್ ಹಾಕಲು ಅಥವಾ ಕೋಡ್ ಹೇಳಲು ಕೇಳುವವರು ಖಂಡಿತವಾಗಿಯೂ ವಂಚಕರು.',
          hi: 'दृश्य 3: सावधान! जो भी कॉलर रिमोट ऐप डाउनलोड करने या कोड देने को कहे, वह पक्का ठग है।',
        },
        visualProp: '🚫 AnyDesk / RustDesk',
      },
      {
        id: 'bank-4',
        stage: 'shield',
        durationSec: 7,
        badgeEmoji: '🛡️',
        headline: {
          en: '4. Stay Safe & Cut The Call',
          kn: '4. ಕರೆ ಕತ್ತರಿಸಿ ಸುರಕ್ಷಿತವಾಗಿರಿ',
          hi: '4. कॉल काटें और सुरक्षित रहें',
        },
        subtitle: {
          en: 'Hang up fast, delete unknown apps, or dial 1930.',
          kn: 'ತಕ್ಷಣ ಕರೆ ನಿಲ್ಲಿಸಿ, ಅಪರಿಚಿತ ಆ್ಯಪ್ ತೆಗೆಯಿರಿ, 1930 ಗೆ ಕರೆ ಮಾಡಿ.',
          hi: 'तुरंत कॉल काटें, अनजान ऐप हटाएं और 1930 पर कॉल करें।',
        },
        narration: {
          en: 'Scene 4: Cut the call immediately, open only your official bank app yourself, and dial 1930 if scammed.',
          kn: 'ದೃಶ್ಯ 4: ತಕ್ಷಣ ಕರೆ ಕತ್ತರಿಸಿ, ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಆ್ಯಪ್ ಮಾತ್ರ ಬಳಸಿ, ಮೋಸವಾದರೆ 1930 ಗೆ ಕರೆ ಮಾಡಿ.',
          hi: 'दृश्य 4: तुरंत कॉल काट दें, केवल असली बैंक ऐप खोलें और मदद के लिए 1930 डायल करें।',
        },
        visualProp: '✅ 1930 Helpline',
      },
    ],
  },

  'guide-upi-scams': {
    guideId: 'guide-upi-scams',
    title: {
      en: 'UPI & QR Code Scams',
      kn: 'UPI ಮತ್ತು QR ಕೋಡ್ ವಂಚನೆ',
      hi: 'UPI और QR कोड धोखाधड़ी',
    },
    shortSummary: {
      en: 'Learn why entering your UPI PIN only sends money out—never in.',
      kn: 'UPI PIN ಹಾಕಿದರೆ ಹಣ ಕಡಿತವಾಗುತ್ತದೆಯೇ ಹೊರತು ಬರುವುದಿಲ್ಲ ಎಂದು ತಿಳಿಯಿರಿ.',
      hi: 'जानें कि UPI PIN डालने से पैसे हमेशा बाहर जाते हैं, आते नहीं।',
    },
    accentColor: '#0891B2',
    secondaryColor: '#2563EB',
    heroIcon: '📲',
    totalDurationLabel: '0:28',
    scenes: [
      {
        id: 'upi-1',
        stage: 'lure',
        durationSec: 7,
        badgeEmoji: '📷',
        headline: {
          en: '1. The "Scan QR To Get Money" Lure',
          kn: '1. "ಹಣ ಪಡೆಯಲು QR ಸ್ಕ್ಯಾನ್ ಮಾಡಿ" ಬಲೆ',
          hi: '1. "पैसे पाने के लिए QR स्कैन करें" झांसा',
        },
        subtitle: {
          en: '"I am sending ₹5,000! Just scan this QR code."',
          kn: '"₹5,000 ಕಳಿಸುತ್ತಿದ್ದೇನೆ! ಈ QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ."',
          hi: '"₹5,000 भेज रहा हूँ! बस यह QR कोड स्कैन करें।"',
        },
        narration: {
          en: 'Scene 1: A buyer or stranger sends a QR code on WhatsApp saying scan it to receive money into your bank.',
          kn: 'ದೃಶ್ಯ 1: ಒಬ್ಬ ಅಪರಿಚಿತರು ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ QR ಕೋಡ್ ಕಳಿಸಿ, ಹಣ ಬರಲು ಇದನ್ನು ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಎನ್ನುತ್ತಾರೆ.',
          hi: 'दृश्य 1: एक अजनबी व्हाट्सएप पर QR कोड भेजकर कहता है कि पैसे पाने के लिए इसे स्कैन करें।',
        },
        visualProp: 'QR ₹5,000',
      },
      {
        id: 'upi-2',
        stage: 'trap',
        durationSec: 7,
        badgeEmoji: '💸',
        headline: {
          en: '2. UPI PIN Sends Money OUT',
          kn: '2. UPI PIN ಹಾಕಿದರೆ ಹಣ ಕಡಿತ!',
          hi: '2. UPI PIN से पैसे कट जाते हैं!',
        },
        subtitle: {
          en: 'Typing your PIN deducts ₹5,000 straight from your balance.',
          kn: 'ನಿಮ್ಮ PIN ಹಾಕಿದ ತಕ್ಷಣ ₹5,000 ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಹೋಗುತ್ತದೆ.',
          hi: 'PIN डालते ही आपके खाते से ₹5,000 कट जाते हैं।',
        },
        narration: {
          en: 'Scene 2: Danger! The moment you scan that QR code and type your UPI PIN, money leaves your account to the thief.',
          kn: 'ದೃಶ್ಯ 2: ಅಪಾಯ! ನೀವು QR ಸ್ಕ್ಯಾನ್ ಮಾಡಿ UPI PIN ಹಾಕಿದ ತಕ್ಷಣ ನಿಮ್ಮ ಖಾತೆಯ ಹಣ ಕಳ್ಳರಿಗೆ ಹೋಗುತ್ತದೆ.',
          hi: 'दृश्य 2: खतरा! QR स्कैन करके UPI PIN डालते ही पैसा आपके खाते से चोर के पास चला जाता है।',
        },
        visualProp: 'PIN → -₹5,000',
      },
      {
        id: 'upi-3',
        stage: 'spotlight',
        durationSec: 7,
        badgeEmoji: '🔍',
        headline: {
          en: '3. Spot The Fake Collect Request',
          kn: '3. ನಕಲಿ ವಿನಂತಿ ಗುರುತಿಸಿ',
          hi: '3. नकली रिक्वेस्ट पहचानें',
        },
        subtitle: {
          en: 'Beware of popups saying "Pay" disguised as "Cashback".',
          kn: '"ಕ್ಯಾಶ್‌ಬ್ಯಾಕ್" ಹೆಸರಿನಲ್ಲಿ ಬರುವ Pay ವಿನಂತಿ ನಂಬಬೇಡಿ.',
          hi: '"कैशबैक" के नाम पर आने वाली Pay रिक्वेस्ट से बचें।',
        },
        narration: {
          en: 'Scene 3: Look closely! Scammers also send fake Collect requests with words like Approved Refund to trick you into tapping Pay.',
          kn: 'ದೃಶ್ಯ 3: ಗಮನಿಸಿ! ವಂಚಕರು ರೀಫಂಡ್ ಹೆಸರಿನಲ್ಲಿ ನಕಲಿ Collect ವಿನಂತಿ ಕಳುಹಿಸಿ ಹಣ ಪಾವತಿಸುವಂತೆ ಮೋಸ ಮಾಡುತ್ತಾರೆ.',
          hi: 'दृश्य 3: ध्यान दें! ठग रिफंड के नाम पर नकली कलेक्ट रिक्वेस्ट भेजकर आपसे Pay बटन दबवाते हैं।',
        },
        visualProp: '🚫 Collect Request',
      },
      {
        id: 'upi-4',
        stage: 'shield',
        durationSec: 7,
        badgeEmoji: '🛡️',
        headline: {
          en: '4. Golden UPI Rule',
          kn: '4. ಚಿನ್ನದ UPI ನಿಯಮ',
          hi: '4. UPI का सुनहरा नियम',
        },
        subtitle: {
          en: 'You NEVER need QR or PIN to RECEIVE money!',
          kn: 'ಹಣ ಪಡೆಯಲು QR ಅಥವಾ PIN ಎಂದಿಗೂ ಬೇಕಿಲ್ಲ!',
          hi: 'पैसे पाने के लिए कभी QR या PIN नहीं लगता!',
        },
        narration: {
          en: 'Scene 4: Remember the golden rule: You only enter your UPI PIN to pay money—receiving cash requires zero action!',
          kn: 'ದೃಶ್ಯ 4: ಚಿನ್ನದ ನಿಯಮ ನೆನಪಿಡಿ: ಹಣ ಕಳಿಸಲು ಮಾತ್ರ PIN ಬೇಕು, ಹಣ ಪಡೆಯಲು ಯಾವುದೇ PIN ಬೇಕಿಲ್ಲ.',
          hi: 'दृश्य 4: सुनहरा नियम याद रखें: PIN सिर्फ पैसे भेजने के लिए होता है, पैसे पाने के लिए कभी नहीं।',
        },
        visualProp: '✅ NO PIN = RECEIVE',
      },
    ],
  },

  'guide-otp-fraud': {
    guideId: 'guide-otp-fraud',
    title: {
      en: 'OTP Theft & SIM Swap',
      kn: 'OTP ಕಳ್ಳತನ ಮತ್ತು SIM ಸ್ವಾಪ್',
      hi: 'OTP चोरी और SIM स्वैप',
    },
    shortSummary: {
      en: 'Why your 6-digit OTP is the master key to your digital vault.',
      kn: 'ನಿಮ್ಮ 6-ಅಂಕಿಯ OTP ನಿಮ್ಮ ಡಿಜಿಟಲ್ ಖಾತೆಯ ಬೀಗದ ಕೀಲಿ ಏಕೆ ಎಂದು ನೋಡಿ.',
      hi: 'देखें कि आपका 6-अंकों का OTP आपके खाते की मास्टर चाबी क्यों है।',
    },
    accentColor: '#EA580C',
    secondaryColor: '#D97706',
    heroIcon: '🔐',
    totalDurationLabel: '0:28',
    scenes: [
      {
        id: 'otp-1',
        stage: 'lure',
        durationSec: 7,
        badgeEmoji: '🔑',
        headline: {
          en: '1. The "Accidental OTP" Call',
          kn: '1. "ತಪ್ಪಾಗಿ ಬಂದ OTP" ಕರೆ',
          hi: '1. "गलती से आया OTP" कॉल',
        },
        subtitle: {
          en: '"Sorry, I sent my parcel OTP to your phone—please read it!"',
          kn: '"ತಪ್ಪಾಗಿ ನನ್ನ OTP ನಿಮಗೆ ಬಂದಿದೆ—ದಯವಿಟ್ಟು ಹೇಳಿ!"',
          hi: '"गलती से मेरा पार्सल OTP आपके फोन पर आ गया—जल्दी बताएं!"',
        },
        narration: {
          en: 'Scene 1: A caller sounds polite and claims they accidentally typed your mobile number and asks for the 6-digit SMS code.',
          kn: 'ದೃಶ್ಯ 1: ಅಪರಿಚಿತರು ಕರೆ ಮಾಡಿ, ತಪ್ಪಾಗಿ ನಿಮ್ಮ ನಂಬರಿಗೆ OTP ಬಂದಿದೆ ಎಂದು ಹೇಳಿ 6-ಅಂಕಿಯ ಕೋಡ್ ಕೇಳುತ್ತಾರೆ.',
          hi: 'दृश्य 1: एक कॉलर बहाना बनाता है कि गलती से आपका नंबर डल गया और 6-अंकों का OTP मांगता है।',
        },
        visualProp: 'OTP: 849201',
      },
      {
        id: 'otp-2',
        stage: 'trap',
        durationSec: 7,
        badgeEmoji: '🔓',
        headline: {
          en: '2. Handing Over Your Bank Key',
          kn: '2. ಬ್ಯಾಂಕ್ ಬೀಗದ ಕೀಲಿ ಕೊಟ್ಟಂತೆ',
          hi: '2. तिजोरी की चाबी देना',
        },
        subtitle: {
          en: 'The thief unlocks your bank or email and locks you out.',
          kn: 'ಕಳ್ಳ ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಅಥವಾ ಇಮೇಲ್ ಖಾತೆಯನ್ನು ವಶಪಡಿಸಿಕೊಳ್ಳುತ್ತಾನೆ.',
          hi: 'चोर आपका बैंक या ईमेल खोलकर आपका कंट्रोल छीन लेता है।',
        },
        narration: {
          en: 'Scene 2: The moment you read that code aloud, the scammer resets your password or approves a huge bank payment.',
          kn: 'ದೃಶ್ಯ 2: ನೀವು ಆ ಕೋಡ್ ಹೇಳಿದ ತಕ್ಷಣ ವಂಚಕರು ನಿಮ್ಮ ಪಾಸ್‌ವರ್ಡ್ ಬದಲಿಸಿ ಹಣವನ್ನು ಕದಿಯುತ್ತಾರೆ.',
          hi: 'दृश्य 2: कोड बताते ही ठग आपका पासवर्ड बदल देता है या बड़ा बैंक पेमेंट पास कर लेता है।',
        },
        visualProp: '🔓 Vault Opened',
      },
      {
        id: 'otp-3',
        stage: 'spotlight',
        durationSec: 7,
        badgeEmoji: '📶',
        headline: {
          en: '3. Watch For Sudden "No Signal"',
          kn: '3. ಹಠಾತ್ "No Signal" ಎಚ್ಚರಿಕೆ',
          hi: '3. अचानक "No Signal" पर ध्यान दें',
        },
        subtitle: {
          en: 'Sudden zero mobile network can mean a SIM Swap attack.',
          kn: 'ಅಚಾನಕ್ ನೆಟ್‌ವರ್ಕ್ ಹೋದರೆ SIM ಸ್ವಾಪ್ ದಾಳಿ ಆಗಿರಬಹುದು.',
          hi: 'अचानक नेटवर्क गायब होना SIM स्वैप हमले का संकेत हो सकता है।',
        },
        narration: {
          en: 'Scene 3: Also watch your signal bar! If your SIM suddenly loses network for hours, thieves may have cloned your SIM.',
          kn: 'ದೃಶ್ಯ 3: ಮೊಬೈಲ್ ಸಿಗ್ನಲ್ ಗಮನಿಸಿ! ಕಾರಣವಿಲ್ಲದೆ ಸಿಮ್ ನೆಟ್‌ವರ್ಕ್ ಹೋದರೆ ನಕಲಿ ಸಿಮ್ ತೆಗೆದಿರಬಹುದು.',
          hi: 'दृश्य 3: अपने नेटवर्क पर नज़र रखें! बिना कारण सिग्नल गायब हो तो कोई नकली SIM ले सकता है।',
        },
        visualProp: '📵 No Service!',
      },
      {
        id: 'otp-4',
        stage: 'shield',
        durationSec: 7,
        badgeEmoji: '🛡️',
        headline: {
          en: '4. Lock Every OTP 100%',
          kn: '4. OTP ಅನ್ನು 100% ರಹಸ್ಯವಾಗಿಡಿ',
          hi: '4. OTP हमेशा 100% गुप्त रखें',
        },
        subtitle: {
          en: 'Never read OTPs on calls; check your telecom fast if signal drops.',
          kn: 'ಕರೆಗಳಲ್ಲಿ OTP ಹೇಳಬೇಡಿ; ಸಿಗ್ನಲ್ ಹೋದರೆ ತಕ್ಷಣ ಕಂಪನಿಗೆ ಕರೆ ಮಾಡಿ.',
          hi: 'कॉल पर कभी OTP न बताएं; सिग्नल जाने पर तुरंत कंपनी को कॉल करें।',
        },
        narration: {
          en: 'Scene 4: Never share an OTP with anyone—not banks, delivery agents, or callers. Keep your secret key locked!',
          kn: 'ದೃಶ್ಯ 4: ಬ್ಯಾಂಕ್, ಕೊರಿಯರ್ ಯಾರಿಗೂ OTP ಹೇಳಬೇಡಿ. ನಿಮ್ಮ ರಹಸ್ಯ ಕೀಲಿಯನ್ನು ಸದಾ ಸುರಕ್ಷಿತವಾಗಿಡಿ!',
          hi: 'दृश्य 4: किसी को भी OTP न बताएं—चाहे बैंक हो या डिलीवरी। अपनी गुप्त चाबी सुरक्षित रखें!',
        },
        visualProp: '✅ OTP = SECRET',
      },
    ],
  },

  'guide-phishing-attacks': {
    guideId: 'guide-phishing-attacks',
    title: {
      en: 'Phishing & Fake Websites',
      kn: 'ಫಿಶಿಂಗ್ ಮತ್ತು ನಕಲಿ ವೆಬ್‌ಸೈಟ್',
      hi: 'फ़िशिंग और नकली वेबसाइटें',
    },
    shortSummary: {
      en: 'See how lookalike SMS links steal passwords—and how to spot typos.',
      kn: 'ನಕಲಿ SMS ಲಿಂಕ್‌ಗಳು ಪಾಸ್‌ವರ್ಡ್ ಕದಿಯುವ ಬಗೆ ಮತ್ತು ತಪ್ಪು ಸ್ಪೆಲ್ಲಿಂಗ್ ಗುರುತಿಸುವುದು ಹೇಗೆ.',
      hi: 'देखें कि नकली SMS लिंक पासवर्ड कैसे चुराते हैं और गलत स्पेलिंग कैसे पकड़ें।',
    },
    accentColor: '#7C3AED',
    secondaryColor: '#6366F1',
    heroIcon: '🎣',
    totalDurationLabel: '0:28',
    scenes: [
      {
        id: 'phish-1',
        stage: 'lure',
        durationSec: 7,
        badgeEmoji: '✉️',
        headline: {
          en: '1. Urgent Threat SMS / Email',
          kn: '1. ಭಯ ಹುಟ್ಟಿಸುವ SMS / ಇಮೇಲ್',
          hi: '1. डराने वाला SMS / ईमेल',
        },
        subtitle: {
          en: '"Account Suspended Today! Click link to verify now."',
          kn: '"ಇಂದೇ ಖಾತೆ ಬಂದ್ ಆಗುತ್ತದೆ! ತಕ್ಷಣ ಲಿಂಕ್ ಒತ್ತಿ."',
          hi: '"आज खाता बंद होगा! तुरंत लिंक खोलकर जांचें।"',
        },
        narration: {
          en: 'Scene 1: A scary text message arrives claiming your bank or tax account will be suspended unless you click right away.',
          kn: 'ದೃಶ್ಯ 1: ತಕ್ಷಣ ಲಿಂಕ್ ಒತ್ತದಿದ್ದರೆ ನಿಮ್ಮ ಖಾತೆ ಬಂದ್ ಆಗುತ್ತದೆ ಎಂದು ಹೆದರಿಸುವ SMS ಬರುತ್ತದೆ.',
          hi: 'दृश्य 1: डराने वाला मैसेज आता है कि अभी लिंक न खोलने पर आपका खाता बंद कर दिया जाएगा।',
        },
        visualProp: 'sbi-verify-99.top',
      },
      {
        id: 'phish-2',
        stage: 'trap',
        durationSec: 7,
        badgeEmoji: '🕸️',
        headline: {
          en: '2. Clone Website Trap',
          kn: '2. ನಕಲಿ ವೆಬ್‌ಸೈಟ್ ಬಲೆ',
          hi: '2. नकली क्लोन वेबसाइट जाल',
        },
        subtitle: {
          en: 'The fake page copies real logos and steals your login.',
          kn: 'ನಕಲಿ ಪುಟ ಅಸಲಿ ಲೋಗೋ ತೋರಿಸಿ ನಿಮ್ಮ ಪಾಸ್‌ವರ್ಡ್ ಕದಿಯುತ್ತದೆ.',
          hi: 'नकली पेज असली लोगो दिखाकर आपका पासवर्ड चुरा लेता है।',
        },
        narration: {
          en: 'Scene 2: Clicking opens a lookalike clone website. Any username or password you type goes straight to the hacker.',
          kn: 'ದೃಶ್ಯ 2: ಲಿಂಕ್ ಒತ್ತಿದರೆ ಅಸಲಿ ತರಹ ಕಾಣುವ ನಕಲಿ ಸೈಟ್ ತೆರೆದು ನಿಮ್ಮ ಪಾಸ್‌ವರ್ಡ್ ಹ್ಯಾಕರ್ ಕೈ ಸೇರುತ್ತದೆ.',
          hi: 'दृश्य 2: लिंक खोलते ही नकली वेबसाइट खुलती है और आपका पासवर्ड सीधे हैकर के पास चला जाता है।',
        },
        visualProp: '🔑 → 🦹',
      },
      {
        id: 'phish-3',
        stage: 'spotlight',
        durationSec: 7,
        badgeEmoji: '🔍',
        headline: {
          en: '3. Check Spelling In Address Bar',
          kn: '3. ವೆಬ್ ವಿಳಾಸದ ಸ್ಪೆಲ್ಲಿಂಗ್ ನೋಡಿ',
          hi: '3. एड्रेस बार में स्पेलिंग जांचें',
        },
        subtitle: {
          en: 'Spot sneaky tricks like paypa1, micros0ft, or weird .top links.',
          kn: 'paypa1, micros0ft ಅಥವಾ ವಿಚಿತ್ರ .top ಲಿಂಕ್‌ಗಳನ್ನು ಗುರುತಿಸಿ.',
          hi: 'paypa1, micros0ft या अजीब .top लिंक जैसी गड़बड़ी पकड़ें।',
        },
        narration: {
          en: 'Scene 3: Always check the browser address bar! Fakes swap letters like O to zero or add extra words before dot-com.',
          kn: 'ದೃಶ್ಯ 3: ಬ್ರೌಸರ್ ವಿಳಾಸ ಗಮನಿಸಿ! ನಕಲಿ ಲಿಂಕ್‌ಗಳಲ್ಲಿ ಅಕ್ಷರ ಬದಲಾವಣೆ ಅಥವಾ ಬೇರೆ ಡೊಮೇನ್ ಇರುತ್ತದೆ.',
          hi: 'दृश्य 3: हमेशा वेब एड्रेस देखें! नकली लिंक में अक्षर बदले होते हैं या अजीब नाम जुड़े होते हैं।',
        },
        visualProp: 'paypa1 ❌ vs paypal ✅',
      },
      {
        id: 'phish-4',
        stage: 'shield',
        durationSec: 7,
        badgeEmoji: '🛡️',
        headline: {
          en: '4. Open Official Apps Directly',
          kn: '4. ಅಧಿಕೃತ ಆ್ಯಪ್ ನೀವೇ ತೆರೆಯಿರಿ',
          hi: '4. खुद असली ऐप खोलें',
        },
        subtitle: {
          en: 'Ignore SMS links—use saved bookmarks or real apps.',
          kn: 'SMS ಲಿಂಕ್ ಬಿಡಿ—ಸೇವ್ ಮಾಡಿದ ಬುಕ್‌ಮಾರ್ಕ್ ಅಥವಾ ಆ್ಯಪ್ ಬಳಸಿ.',
          hi: 'SMS लिंक छोड़ें—खुद असली ऐप या सेव बुकमार्क खोलें।',
        },
        narration: {
          en: 'Scene 4: Never click login links inside SMS or email. Open your trusted app or bookmark yourself!',
          kn: 'ದೃಶ್ಯ 4: SMS ಲಿಂಕ್ ಒತ್ತಬೇಡಿ. ಯಾವಾಗಲೂ ನೀವೇ ಅಧಿಕೃತ ಆ್ಯಪ್ ಅಥವಾ ಬುಕ್‌ಮಾರ್ಕ್ ತೆರೆಯಿರಿ!',
          hi: 'दृश्य 4: SMS लिंक पर क्लिक न करें। हमेशा खुद अपना असली ऐप या बुकमार्क खोलें!',
        },
        visualProp: '✅ Official App',
      },
    ],
  },

  'guide-fake-jobs': {
    guideId: 'guide-fake-jobs',
    title: {
      en: 'Fake Job & Task Scams',
      kn: 'ನಕಲಿ ಉದ್ಯೋಗ ಮತ್ತು ಟಾಸ್ಕ್ ವಂಚನೆ',
      hi: 'नकली नौकरी और टास्क स्कैम',
    },
    shortSummary: {
      en: 'How "like videos for ₹5,000/day" Telegram groups trap victims.',
      kn: '"ವಿಡಿಯೋ ಲೈಕ್ ಮಾಡಿ ದಿನಕ್ಕೆ ₹5,000 ಗಳಿಸಿ" ಗುಂಪುಗಳು ಹೇಗೆ ಮೋಸ ಮಾಡುತ್ತವೆ.',
      hi: '"वीडियो लाइक कर ₹5,000/दिन कमाएं" वाले ग्रुप कैसे फंसाते हैं।',
    },
    accentColor: '#2563EB',
    secondaryColor: '#0EA5E9',
    heroIcon: '💼',
    totalDurationLabel: '0:28',
    scenes: [
      {
        id: 'job-1',
        stage: 'lure',
        durationSec: 7,
        badgeEmoji: '💬',
        headline: {
          en: '1. Easy Money Bait On WhatsApp',
          kn: '1. ಸುಲಭ ಹಣದ ಆಮಿಷ',
          hi: '1. आसान कमाई का लालच',
        },
        subtitle: {
          en: '"Like 3 videos and earn ₹5,000 daily from home!"',
          kn: '"ಮನೆಯಿಂದಲೇ 3 ವಿಡಿಯೋ ಲೈಕ್ ಮಾಡಿ ದಿನಕ್ಕೆ ₹5,000 ಗಳಿಸಿ!"',
          hi: '"घर बैठे 3 वीडियो लाइक करें और रोज़ ₹5,000 कमाएं!"',
        },
        narration: {
          en: 'Scene 1: Strangers text you on WhatsApp or Telegram promising big daily cash for easy clicks, and even pay ₹200 first to earn trust.',
          kn: 'ದೃಶ್ಯ 1: ವಿಡಿಯೋ ಲೈಕ್ ಮಾಡಿದರೆ ದಿನಕ್ಕೆ ₹5,000 ಸಿಗುತ್ತದೆ ಎಂದು ಮೆಸೇಜ್ ಮಾಡಿ, ನಂಬಿಕೆ ಬರಲು ಮೊದಲು ₹200 ಕೊಡುತ್ತಾರೆ.',
          hi: 'दृश्य 1: व्हाट्सएप या टेलीग्राम पर आसान काम से मोटी कमाई का झांसा देकर पहले छोटे ₹200 देकर भरोसा जीतते हैं।',
        },
        visualProp: '+₹200 Bait → Trap',
      },
      {
        id: 'job-2',
        stage: 'trap',
        durationSec: 7,
        badgeEmoji: '📉',
        headline: {
          en: '2. Prepaid "VIP Task" Trap',
          kn: '2. ಮುಂಗಡ "VIP ಟಾಸ್ಕ್" ಬಲೆ',
          hi: '2. प्रीपेड "VIP टास्क" जाल',
        },
        subtitle: {
          en: 'They demand ₹10,000 deposits to unlock fake profits—then vanish!',
          kn: 'ಲಾಭ ತೆಗೆಯಲು ₹10,000 ಕಟ್ಟಿ ಎಂದು ಹೇಳಿ ಹಣ ದೋಚಿ ಪರಾರಿಯಾಗುತ್ತಾರೆ!',
          hi: 'नकली मुनाफ़ा निकालने के लिए ₹10,000 जमा करवाकर गायब हो जाते हैं!',
        },
        narration: {
          en: 'Scene 2: Soon they push you into VIP Prepaid Tasks requiring ₹10,000 or more, freeze your withdrawal, and block you.',
          kn: 'ದೃಶ್ಯ 2: ನಂತರ VIP ಟಾಸ್ಕ್ ಹೆಸರಿನಲ್ಲಿ ನಿಮ್ಮಿಂದ ₹10,000 ಕಟ್ಟಿಸಿಕೊಂಡು, ಹಣ ವಾಪಸ್ ಕೊಡದೆ ಬ್ಲಾಕ್ ಮಾಡುತ್ತಾರೆ.',
          hi: 'दृश्य 2: फिर VIP टास्क के नाम पर आपसे ₹10,000 जमा करवाते हैं और पैसे हड़पकर ब्लॉक कर देते हैं।',
        },
        visualProp: '-₹10,000 VIP Trap',
      },
      {
        id: 'job-3',
        stage: 'spotlight',
        durationSec: 7,
        badgeEmoji: '🔍',
        headline: {
          en: '3. Never Pay To Get Paid',
          kn: '3. ಕೆಲಸಕ್ಕೆ ಹಣ ಕಟ್ಟಬೇಡಿ',
          hi: '3. काम के लिए पैसे न दें',
        },
        subtitle: {
          en: 'Any "job" asking you for deposits or Telegram fees is fake.',
          kn: 'ಮುಂಗಡ ಹಣ ಕೇಳುವ ಯಾವುದೇ ಟೆಲಿಗ್ರಾಂ ಕೆಲಸ ನಕಲಿ.',
          hi: 'पैसे जमा करने को कहने वाली हर टेलीग्राम नौकरी नकली है।',
        },
        narration: {
          en: 'Scene 3: Big warning sign! No real employer ever asks you to transfer your own money to unlock a salary or task bonus.',
          kn: 'ದೃಶ್ಯ 3: ದೊಡ್ಡ ಎಚ್ಚರಿಕೆ! ನಿಜವಾದ ಕಂಪನಿಗಳು ಸಂಬಳ ಕೊಡಲು ನಿಮ್ಮಿಂದ ಮುಂಗಡ ಹಣ ಕೇಳುವುದಿಲ್ಲ.',
          hi: 'दृश्य 3: बड़ा संकेत! कोई भी असली कंपनी नौकरी या बोनस देने के लिए आपसे पैसे नहीं मांगती।',
        },
        visualProp: '🚫 Deposit Required',
      },
      {
        id: 'job-4',
        stage: 'shield',
        durationSec: 7,
        badgeEmoji: '🛡️',
        headline: {
          en: '4. Block & Use Official Portals',
          kn: '4. ಬ್ಲಾಕ್ ಮಾಡಿ ಮತ್ತು ಅಧಿಕೃತ ಸೈಟ್ ಬಳಸಿ',
          hi: '4. ब्लॉक करें और असली पोर्टल चुनें',
        },
        subtitle: {
          en: 'Exit Telegram task groups & apply only on verified company sites.',
          kn: 'ಟಾಸ್ಕ್ ಗುಂಪು ಬಿಟ್ಟು ಹೊರಬನ್ನಿ, ಅಧಿಕೃತ ಕಂಪನಿ ಸೈಟ್‌ನಲ್ಲಿ ಅರ್ಜಿ ಹಾಕಿ.',
          hi: 'टास्क ग्रुप छोड़ें और केवल असली कंपनी वेबसाइट पर आवेदन करें।',
        },
        narration: {
          en: 'Scene 4: Block fake Telegram recruiters immediately and apply only through official company career pages.',
          kn: 'ದೃಶ್ಯ 4: ನಕಲಿ ಟೆಲಿಗ್ರಾಂ ಗುಂಪುಗಳನ್ನು ಬ್ಲಾಕ್ ಮಾಡಿ, ಅಧಿಕೃತ ಕಂಪನಿ ವೆಬ್‌ಸೈಟ್‌ಗಳಲ್ಲಿ ಮಾತ್ರ ಕೆಲಸ ಹುಡುಕಿ.',
          hi: 'दृश्य 4: नकली टेलीग्राम ग्रुप तुरंत ब्लॉक करें और केवल असली कंपनी वेबसाइट से नौकरी खोजें।',
        },
        visualProp: '✅ Zero Fee Career',
      },
    ],
  },

  'guide-social-media': {
    guideId: 'guide-social-media',
    title: {
      en: 'Cloned Friend Social Scams',
      kn: 'ನಕಲಿ ಸ್ನೇಹಿತರ ಸೋಶಿಯಲ್ ಮೀಡಿಯಾ ವಂಚನೆ',
      hi: 'दोस्त के नकली सोशल मीडिया अकाउंट',
    },
    shortSummary: {
      en: 'How scammers clone photos to beg for urgent UPI cash.',
      kn: 'ಸ್ನೇಹಿತರ ಫೋಟೋ ಬಳಸಿ ತುರ್ತು ಹಣ ಕೇಳುವ ವಂಚನೆ ತಡೆಯುವುದು ಹೇಗೆ.',
      hi: 'दोस्त की फोटो लगाकर तुरंत पैसे मांगने वाले ठगों से कैसे बचें।',
    },
    accentColor: '#DB2777',
    secondaryColor: '#9333EA',
    heroIcon: '🎭',
    totalDurationLabel: '0:28',
    scenes: [
      {
        id: 'soc-1',
        stage: 'lure',
        durationSec: 7,
        badgeEmoji: '👥',
        headline: {
          en: '1. Cloned Profile Message',
          kn: '1. ನಕಲಿ ಪ್ರೊಫೈಲ್ ಸಂದೇಶ',
          hi: '1. क्लोन प्रोफ़ाइल से मैसेज',
        },
        subtitle: {
          en: '"Friend" from a new account: "Hospital emergency—send ₹5,000!"',
          kn: 'ಹೊಸ ಐಡಿಯಿಂದ "ಆಸ್ಪತ್ರೆ ತುರ್ತು—ತಕ್ಷಣ ₹5,000 ಕಳಿಸಿ!"',
          hi: 'नई ID से "अस्पताल में हूँ—तुरंत ₹5,000 भेज दो!"',
        },
        narration: {
          en: 'Scene 1: A thief copies your friend’s profile picture onto a fake account and messages you asking for urgent hospital cash.',
          kn: 'ದೃಶ್ಯ 1: ವಂಚಕರು ನಿಮ್ಮ ಸ್ನೇಹಿತರ ಫೋಟೋ ಹಾಕಿ ಹೊಸ ಖಾತೆಯಿಂದ ತುರ್ತು ಆಸ್ಪತ್ರೆ ಖರ್ಚಿಗೆ ಹಣ ಕೇಳುತ್ತಾರೆ.',
          hi: 'दृश्य 1: ठग आपके दोस्त की फोटो से नकली अकाउंट बनाकर अस्पताल के नाम पर तुरंत पैसे मांगता है।',
        },
        visualProp: 'New ID: Need ₹5,000',
      },
      {
        id: 'soc-2',
        stage: 'trap',
        durationSec: 7,
        badgeEmoji: '💔',
        headline: {
          en: '2. Paying Without Checking',
          kn: '2. ವಿಚಾರಿಸದೆ ಹಣ ಕಳಿಸುವ ಅಪಾಯ',
          hi: '2. बिना जांचे पैसे भेजने का खतरा',
        },
        subtitle: {
          en: 'Paying blindly or sharing "vote links" steals money & your ID.',
          kn: 'ಕರೆ ಮಾಡದೆ ಹಣ ಕಳಿಸಿದರೆ ಕಳ್ಳರಿಗೆ ಹೋಗುತ್ತದೆ, ಖಾತೆಯೂ ಹ್ಯಾಕ್ ಆಗುತ್ತದೆ.',
          hi: 'बिना कॉल किए पैसे भेजने या वोट लिंक देने से नुकसान और हैकिंग होती है।',
        },
        narration: {
          en: 'Scene 2: If you pay without calling, the money goes to an impostor. Never forward "contest voting" codes either!',
          kn: 'ದೃಶ್ಯ 2: ಕರೆ ಮಾಡಿ ಕೇಳದೆ ಹಣ ಕಳಿಸಿದರೆ ವಂಚಕರಿಗೆ ಸಿಗುತ್ತದೆ. ವೋಟಿಂಗ್ ಕೋಡ್‌ಗಳನ್ನೂ ಕಳಿಸಬೇಡಿ!',
          hi: 'दृश्य 2: बिना कॉल किए पैसे भेजने पर ठगी होती है, और वोटिंग कोड भेजने से आपका अकाउंट हैक होता है।',
        },
        visualProp: '💸 Sent To Thief',
      },
      {
        id: 'soc-3',
        stage: 'spotlight',
        durationSec: 7,
        badgeEmoji: '🔍',
        headline: {
          en: '3. Notice Excuses Not To Call',
          kn: '3. "ಕರೆ ಮಾಡಬೇಡ" ಎಂಬ ನೆಪ ಗುರುತಿಸಿ',
          hi: '3. "कॉल मत करना" जैसा बहाना पहचानें',
        },
        subtitle: {
          en: 'Scammers make excuses like "My mic is broken, just UPI me."',
          kn: '"ಫೋನ್ ಮೈಕ್ ಕೆಟ್ಟಿದೆ, ಬರೀ UPI ಮಾಡು" ಎಂದು ವಂಚಕರು ಹೇಳುತ್ತಾರೆ.',
          hi: '"मेरा माइक खराब है, बस UPI कर दो" जैसे बहाने ठग बनाते हैं।',
        },
        narration: {
          en: 'Scene 3: Red flag! Impostors refuse voice calls because you would instantly recognize a stranger’s voice.',
          kn: 'ದೃಶ್ಯ 3: ಎಚ್ಚರ! ಧ್ವನಿ ಗುರುತು ಸಿಗುತ್ತದೆ ಎಂದು ನಕಲಿ ವ್ಯಕ್ತಿಗಳು ಕರೆ ಸ್ವೀಕರಿಸಲು ನಿರಾಕರಿಸುತ್ತಾರೆ.',
          hi: 'दृश्य 3: सावधान! आवाज़ पकड़े जाने के डर से बहरूपिए कभी कॉल पर बात नहीं करना चाहते।',
        },
        visualProp: '🚫 "Don\'t Call Me"',
      },
      {
        id: 'soc-4',
        stage: 'shield',
        durationSec: 7,
        badgeEmoji: '🛡️',
        headline: {
          en: '4. Call Real Phone & Lock Privacy',
          kn: '4. ನಿಜವಾದ ನಂಬರಿಗೆ ಕರೆ ಮಾಡಿ',
          hi: '4. असली नंबर पर कॉल करें',
        },
        subtitle: {
          en: 'Call your friend’s saved number & keep profile photos private.',
          kn: 'ಸ್ನೇಹಿತರ ಹಳೆಯ ನಂಬರಿಗೆ ಕರೆ ಮಾಡಿ; ಪ್ರೊಫೈಲ್ ಲಾಕ್ ಮಾಡಿ.',
          hi: 'दोस्त के सेव नंबर पर कॉल करें और प्रोफ़ाइल प्राइवेट रखें।',
        },
        narration: {
          en: 'Scene 4: Always call your friend on their real saved phone number first, and set your social accounts to Private.',
          kn: 'ದೃಶ್ಯ 4: ಹಣ ಕಳಿಸುವ ಮುನ್ನ ಸ್ನೇಹಿತರ ಸೇವ್ ಮಾಡಿದ ನಂಬರಿಗೆ ಕರೆ ಮಾಡಿ, ನಿಮ್ಮ ಪ್ರೊಫೈಲ್ ಪ್ರೈವೇಟ್ ಇಡಿ.',
          hi: 'दृश्य 4: पैसे भेजने से पहले हमेशा दोस्त के पुराने नंबर पर कॉल करें और प्रोफ़ाइल प्राइवेट रखें।',
        },
        visualProp: '✅ Voice Verified',
      },
    ],
  },

  'guide-fake-helplines': {
    guideId: 'guide-fake-helplines',
    title: {
      en: 'Fake Customer Care Numbers',
      kn: 'ನಕಲಿ ಕಸ್ಟಮರ್ ಕೇರ್ ಸಂಖ್ಯೆಗಳು',
      hi: 'नकली कस्टमर केयर नंबर',
    },
    shortSummary: {
      en: 'Avoid poisoned search-ad helpline numbers that drain accounts.',
      kn: 'ಗೂಗಲ್ ಹುಡುಕಾಟದಲ್ಲಿ ಸಿಗುವ ನಕಲಿ ಸಹಾಯವಾಣಿ ಸಂಖ್ಯೆಗಳಿಂದ ದೂರವಿರಿ.',
      hi: 'सर्च रिजल्ट में मिलने वाले नकली हेल्पलाइन नंबरों से कैसे बचें।',
    },
    accentColor: '#059669',
    secondaryColor: '#0D9488',
    heroIcon: '☎️',
    totalDurationLabel: '0:28',
    scenes: [
      {
        id: 'help-1',
        stage: 'lure',
        durationSec: 7,
        badgeEmoji: '🔎',
        headline: {
          en: '1. Search Ad Fake Helpline',
          kn: '1. ಹುಡುಕಾಟದಲ್ಲಿ ನಕಲಿ ಸಹಾಯವಾಣಿ',
          hi: '1. सर्च विज्ञापन में नकली नंबर',
        },
        subtitle: {
          en: 'You search for courier or bank help and dial a top ad number.',
          kn: 'ಕೊರಿಯರ್ ಅಥವಾ ಬ್ಯಾಂಕ್ ಸಹಾಯಕ್ಕೆ ಹುಡುಕಿ ಮೇಲಿನ ನಂಬರಿಗೆ ಕರೆ ಮಾಡುತ್ತೀರಿ.',
          hi: 'कूरियर या बैंक मदद खोजकर आप ऊपर दिखने वाले नंबर पर कॉल करते हैं।',
        },
        narration: {
          en: 'Scene 1: Looking for a quick refund, a user searches online and calls a fake phone number placed by scammers in search ads.',
          kn: 'ದೃಶ್ಯ 1: ರೀಫಂಡ್ ಪಡೆಯಲು ಆನ್‌ಲೈನ್‌ನಲ್ಲಿ ಹುಡುಕಿದಾಗ ವಂಚಕರು ಹಾಕಿದ ನಕಲಿ ಸಂಖ್ಯೆಗೆ ಕರೆ ಹೋಗುತ್ತದೆ.',
          hi: 'दृश्य 1: रिफंड के लिए ऑनलाइन नंबर खोजने पर ठगों द्वारा डाले गए नकली नंबर पर कॉल लग जाती है।',
        },
        visualProp: 'Ad: +91 98XXX 11220',
      },
      {
        id: 'help-2',
        stage: 'trap',
        durationSec: 7,
        badgeEmoji: '💳',
        headline: {
          en: '2. "Pay ₹5 Fee" Refund Link',
          kn: '2. "₹5 ಶುಲ್ಕ" ರೀಫಂಡ್ ಲಿಂಕ್ ಬಲೆ',
          hi: '2. "₹5 फीस" रिफंड लिंक जाल',
        },
        subtitle: {
          en: 'Fake agent sends a ₹5 form link that steals your card PIN.',
          kn: 'ನಕಲಿ ಏಜೆಂಟ್ ₹5 ಪಾವತಿಸುವ ಲಿಂಕ್ ಕಳಿಸಿ ಕಾರ್ಡ್ ವಿವರ ಕದಿಯುತ್ತಾನೆ.',
          hi: 'नकली एजेंट ₹5 भरने का लिंक भेजकर कार्ड की जानकारी चुरा लेता है।',
        },
        narration: {
          en: 'Scene 2: The fake support agent asks you to pay ₹5 on a link to release your refund—stealing your card and bank PIN!',
          kn: 'ದೃಶ್ಯ 2: ರೀಫಂಡ್ ಬರಲು ₹5 ಕಟ್ಟಿ ಎಂದು ಲಿಂಕ್ ಕಳಿಸಿ, ನಿಮ್ಮ ಕಾರ್ಡ್ ಮತ್ತು ಬ್ಯಾಂಕ್ ಹಣವನ್ನು ದೋಚುತ್ತಾರೆ!',
          hi: 'दृश्य 2: नकली एजेंट रिफंड के लिए ₹5 भरने का लिंक भेजता है और आपके कार्ड से पैसे चुरा लेता है!',
        },
        visualProp: '₹5 Form → -₹15,000',
      },
      {
        id: 'help-3',
        stage: 'spotlight',
        durationSec: 7,
        badgeEmoji: '🔍',
        headline: {
          en: '3. Spot Personal Mobile Numbers',
          kn: '3. ವೈಯಕ್ತಿಕ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಗುರುತಿಸಿ',
          hi: '3. पर्सनल मोबाइल नंबर पहचानें',
        },
        subtitle: {
          en: 'Official helpdesks use 1800 toll-free—not random 10-digit mobiles.',
          kn: 'ಅಧಿಕೃತ ಸೇವೆಗಳು 1800 ಟೋಲ್-ಫ್ರೀ ಬಳಸುತ್ತವೆ, 10-ಅಂಕಿಯ ಮೊಬೈಲ್ ಅಲ್ಲ.',
          hi: 'असली हेल्पलाइन 1800 टोल-फ्री होती हैं, अनजान 10-अंकों के मोबाइल नहीं।',
        },
        narration: {
          en: 'Scene 3: Watch for two big red flags: 10-digit personal mobile numbers and any agent charging fees to issue a refund.',
          kn: 'ದೃಶ್ಯ 3: ಎರಡು ಚಿಹ್ನೆ ಗಮನಿಸಿ: 10-ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಮತ್ತು ರೀಫಂಡ್‌ಗೆ ಶುಲ್ಕ ಕೇಳುವುದು ಮೋಸದ ಸಂಕೇತ.',
          hi: 'दृश्य 3: दो संकेत पहचानें: 10-अंकों का पर्सनल मोबाइल नंबर और रिफंड के लिए फीस मांगना पक्का स्कैम है।',
        },
        visualProp: '🚫 +91 98XXX Mobile',
      },
      {
        id: 'help-4',
        stage: 'shield',
        durationSec: 7,
        badgeEmoji: '🛡️',
        headline: {
          en: '4. Find Help Inside Real Apps',
          kn: '4. ಅಧಿಕೃತ ಆ್ಯಪ್ ಒಳಗೆ ಸಹಾಯ ಹುಡುಕಿ',
          hi: '4. असली ऐप के अंदर से मदद लें',
        },
        subtitle: {
          en: 'Get numbers only inside your official app or back of your bank card.',
          kn: 'ಅಧಿಕೃತ ಆ್ಯಪ್ Help ವಿಭಾಗ ಅಥವಾ ಬ್ಯಾಂಕ್ ಕಾರ್ಡ್ ಹಿಂಭಾಗದ ನಂಬರ್ ಬಳಸಿ.',
          hi: 'नंबर हमेशा असली ऐप के Help सेक्शन या बैंक कार्ड के पीछे से ही लें।',
        },
        narration: {
          en: 'Scene 4: Always open the official app’s Help menu or dial the number printed on the back of your bank card.',
          kn: 'ದೃಶ್ಯ 4: ಯಾವಾಗಲೂ ಅಧಿಕೃತ ಆ್ಯಪ್ ಒಳಗಿನ Help ವಿಭಾಗ ಅಥವಾ ಬ್ಯಾಂಕ್ ಕಾರ್ಡ್ ಮೇಲಿನ ಸಂಖ್ಯೆ ಬಳಸಿ.',
          hi: 'दृश्य 4: हमेशा असली ऐप के Help सेक्शन या अपने बैंक कार्ड के पीछे लिखे नंबर पर ही कॉल करें।',
        },
        visualProp: '✅ In-App Help / 1800',
      },
    ],
  },

  'guide-ecommerce-scams': {
    guideId: 'guide-ecommerce-scams',
    title: {
      en: 'Fake Online Shopping Traps',
      kn: 'ನಕಲಿ ಆನ್‌ಲೈನ್ ಶಾಪಿಂಗ್ ವಂಚನೆ',
      hi: 'नकली ऑनलाइन शॉपिंग जाल',
    },
    shortSummary: {
      en: 'How 90% OFF flash sale ads deliver empty boxes or disappear.',
      kn: '90% ಡಿಸ್ಕೌಂಟ್ ಜಾಹೀರಾತುಗಳು ಹೇಗೆ ಖಾಲಿ ಬಾಕ್ಸ್ ಕಳಿಸಿ ಮೋಸ ಮಾಡುತ್ತವೆ.',
      hi: '90% छूट वाले विज्ञापन कैसे नकली सामान या खाली डिब्बे भेजते हैं।',
    },
    accentColor: '#D97706',
    secondaryColor: '#EA580C',
    heroIcon: '🛍️',
    totalDurationLabel: '0:28',
    scenes: [
      {
        id: 'shop-1',
        stage: 'lure',
        durationSec: 7,
        badgeEmoji: '🏷️',
        headline: {
          en: '1. Flashy "90% OFF" Social Ad',
          kn: '1. ಆಕರ್ಷಕ "90% ಡಿಸ್ಕೌಂಟ್" ಜಾಹೀರಾತು',
          hi: '1. चमकदार "90% छूट" विज्ञापन',
        },
        subtitle: {
          en: '"Brand New Smartphone ₹1,999—Sale Ends in 2 Minutes!"',
          kn: '"ಹೊಸ ಸ್ಮಾರ್ಟ್‌ಫೋನ್ ₹1,999—ಆಫರ್ 2 ನಿಮಿಷದಲ್ಲಿ ಮುಗಿಯುತ್ತದೆ!"',
          hi: '"नया स्मार्टफोन सिर्फ ₹1,999—सेल 2 मिनट में खत्म!"',
        },
        narration: {
          en: 'Scene 1: A flashy social media ad shows luxury phones or watches for 90 percent off with a rushing countdown clock.',
          kn: 'ದೃಶ್ಯ 1: ದುಬಾರಿ ಫೋನ್ ಅಥವಾ ವಾಚ್ ಕೇವಲ ₹1,999 ಕ್ಕೆ ಸಿಗುತ್ತದೆ ಎಂದು ನಕಲಿ ಟೈಮರ್ ಜಾಹೀರಾತು ತೋರಿಸುತ್ತದೆ.',
          hi: 'दृश्य 1: सोशल मीडिया पर महंगा फोन या घड़ी 90 प्रतिशत छूट और तेज़ टाइमर के साथ दिखाई जाती है।',
        },
        visualProp: '90% OFF ₹1,999 ⏱️',
      },
      {
        id: 'shop-2',
        stage: 'trap',
        durationSec: 7,
        badgeEmoji: '📦',
        headline: {
          en: '2. Paid Online, Nothing Arrives',
          kn: '2. ಹಣ ಹೋಯಿತು, ವಸ್ತು ಬರಲಿಲ್ಲ',
          hi: '2. पैसे गए, खाली डिब्बा मिला',
        },
        subtitle: {
          en: 'You pay by UPI—the fake store vanishes or sends junk.',
          kn: 'UPI ಪಾವತಿ ಮಾಡಿದ ನಂತರ ನಕಲಿ ಸೈಟ್ ಮಾಯವಾಗುತ್ತದೆ ಅಥವಾ ಕಲ್ಲು/ಕಸ ಬರುತ್ತದೆ.',
          hi: 'UPI से पैसे भरते ही वेबसाइट गायब हो जाती है या नकली कबाड़ आता है।',
        },
        narration: {
          en: 'Scene 2: Once you pay advance UPI, the unknown shopping site blocks support and either delivers nothing or an empty box.',
          kn: 'ದೃಶ್ಯ 2: ನೀವು ಮುಂಗಡ UPI ಪಾವತಿಸಿದ ತಕ್ಷಣ ಆ ಸೈಟ್ ಬಂದ್ ಆಗುತ್ತದೆ ಅಥವಾ ಖಾಲಿ ಬಾಕ್ಸ್ ಬರುತ್ತದೆ.',
          hi: 'दृश्य 2: एडवांस UPI करते ही नकली स्टोर गायब हो जाता है या आपको खाली डिब्बा मिलता है।',
        },
        visualProp: '📦 Empty Box!',
      },
      {
        id: 'shop-3',
        stage: 'spotlight',
        durationSec: 7,
        badgeEmoji: '🔍',
        headline: {
          en: '3. Spot Missing Contact & Reviews',
          kn: '3. ವಿಳಾಸ ಮತ್ತು ವಿಮರ್ಶೆ ಇಲ್ಲದಿರುವುದು ನೋಡಿ',
          hi: '3. असली पता और रिव्यू की कमी देखें',
        },
        subtitle: {
          en: 'Too-cheap prices, no office address, and no Cash-on-Delivery.',
          kn: 'ಅತಿ ಕಡಿಮೆ ಬೆಲೆ, ಕಂಪನಿ ವಿಳಾಸವಿಲ್ಲ, ಕೇವಲ ಮುಂಗಡ ಪಾವತಿ.',
          hi: 'अविश्वसनीय सस्ता दाम, कंपनी का पता नहीं और सिर्फ एडवांस पेमेंट।',
        },
        narration: {
          en: 'Scene 3: Check the clues! Fake stores have impossible discounts, zero real customer reviews, and no physical office address.',
          kn: 'ದೃಶ್ಯ 3: ಗಮನಿಸಿ! ನಕಲಿ ಸ್ಟೋರ್‌ಗಳಲ್ಲಿ ಅಸಾಧ್ಯ ಕಡಿಮೆ ಬೆಲೆ, ನಕಲಿ ವಿಳಾಸ ಮತ್ತು ಯಾವುದೇ ಗ್ರಾಹಕ ವಿಮರ್ಶೆ ಇರುವುದಿಲ್ಲ.',
          hi: 'दृश्य 3: संकेत पहचानें! नकली साइट पर नामुमकिन सस्ते दाम होते हैं और कोई असली पता या रिव्यू नहीं होता।',
        },
        visualProp: '🚫 No Reviews / No COD',
      },
      {
        id: 'shop-4',
        stage: 'shield',
        durationSec: 7,
        badgeEmoji: '🛡️',
        headline: {
          en: '4. Shop Only Trusted Stores',
          kn: '4. ನಂಬಿಕಸ್ತ ಸ್ಟೋರ್‌ಗಳಲ್ಲಿ ಮಾತ್ರ ಖರೀದಿಸಿ',
          hi: '4. केवल भरोसेमंद ऐप से खरीदें',
        },
        subtitle: {
          en: 'Use verified shopping apps & check real seller ratings.',
          kn: 'ಅಧಿಕೃತ ಶಾಪಿಂಗ್ ಆ್ಯಪ್ ಬಳಸಿ ಮತ್ತು ಗ್ರಾಹಕರ ರೇಟಿಂಗ್ ಪರೀಕ್ಷಿಸಿ.',
          hi: 'सत्यापित शॉपिंग ऐप इस्तेमाल करें और सेलर की रेटिंग जांचें।',
        },
        narration: {
          en: 'Scene 4: If a deal looks too good to be true, walk away! Always buy from trusted, verified shopping platforms.',
          kn: 'ದೃಶ್ಯ 4: ಅತಿ ಅಗ್ಗದ ಆಫರ್ ನಂಬಬೇಡಿ! ಯಾವಾಗಲೂ ನಂಬಿಕಸ್ತ ಅಧಿಕೃತ ಶಾಪಿಂಗ್ ಆ್ಯಪ್‌ಗಳಿಂದ ಮಾತ್ರ ಖರೀದಿಸಿ.',
          hi: 'दृश्य 4: बहुत सस्ते लालच से बचें! हमेशा जाने-माने और भरोसेमंद शॉपिंग ऐप से ही खरीदारी करें।',
        },
        visualProp: '✅ Verified Store',
      },
    ],
  },
};
