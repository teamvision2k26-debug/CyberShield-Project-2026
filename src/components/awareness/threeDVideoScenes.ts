import * as THREE from 'three';
import type { SupportedLanguage } from '../../types';

export type AwarenessTopicId =
  | 'topic-otp'
  | 'topic-links'
  | 'topic-upi'
  | 'topic-jobs'
  | 'topic-screen'
  | 'topic-1930';

export interface ThreeDVideoSceneScript {
  id: string;
  durationSec: number;
  label: Record<SupportedLanguage, string>;
  subtitle: Record<SupportedLanguage, string>;
  narration: Record<SupportedLanguage, string>;
}

export interface ThreeDTopicVideoScript {
  topicId: AwarenessTopicId;
  totalDurationLabel: string;
  accentHex: number;
  secondaryHex: number;
  scenes: [
    ThreeDVideoSceneScript,
    ThreeDVideoSceneScript,
    ThreeDVideoSceneScript,
    ThreeDVideoSceneScript,
  ];
}

export const THREE_D_VIDEO_SCRIPTS: Record<AwarenessTopicId, ThreeDTopicVideoScript> = {
  'topic-otp': {
    topicId: 'topic-otp',
    totalDurationLabel: '0:28',
    accentHex: 0x22d3ee,
    secondaryHex: 0x3b82f6,
    scenes: [
      {
        id: 'otp-1',
        durationSec: 7,
        label: { en: 'Fake Call', kn: 'ನಕಲಿ ಕರೆ', hi: 'नकली कॉल' },
        subtitle: {
          en: 'A scammer calls pretending to need your OTP to verify your account.',
          kn: 'ಖಾತೆ ಪರಿಶೀಲನೆ ನೆಪದಲ್ಲಿ ವಂಚಕರು ನಿಮ್ಮ OTP ಕೇಳಲು ಕರೆ ಮಾಡುತ್ತಾರೆ.',
          hi: 'ठग खाता सत्यापन के बहाने आपका OTP मांगने के लिए कॉल करता है।',
        },
        narration: {
          en: 'Scene one. A fraudster calls pretending to be your bank and asks for a secret verification code.',
          kn: 'ದೃಶ್ಯ ಒಂದು. ಬ್ಯಾಂಕ್ ಅಧಿಕಾರಿಯಂತೆ ನಟಿಸಿ ವಂಚಕರು ನಿಮ್ಮ ರಹಸ್ಯ OTP ಕೋಡ್ ಕೇಳುತ್ತಾರೆ.',
          hi: 'दृश्य एक। एक ठग बैंक अधिकारी बनकर कॉल करता है और आपका गुप्त OTP कोड मांगता है।',
        },
      },
      {
        id: 'otp-2',
        durationSec: 7,
        label: { en: 'OTP Trap', kn: 'OTP ಬಲೆ', hi: 'OTP जाल' },
        subtitle: {
          en: 'Sharing your 6-digit OTP unlocks your digital vault for thieves.',
          kn: '6-ಅಂಕಿಯ OTP ಹಂಚಿಕೊಂಡರೆ ನಿಮ್ಮ ಡಿಜಿಟಲ್ ವಾಲ್ಟ್ ಕಳ್ಳರಿಗೆ ತೆರೆಯುತ್ತದೆ.',
          hi: 'अपना 6-अंकीय OTP साझा करने से आपकी डिजिटल तिजोरी चोरों के लिए खुल जाती है।',
        },
        narration: {
          en: 'Scene two. Every digit of your OTP or PIN acts like a master key to drain funds.',
          kn: 'ದೃಶ್ಯ ಎರಡು. ನಿಮ್ಮ OTP ಅಥವಾ PIN ಕಳ್ಳರಿಗೆ ಹಣ ದೋಚುವ ಕೀಲಿಕೈಯಂತೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ.',
          hi: 'दृश्य दो। आपका OTP या PIN पैसे चुराने वाली मास्टर चाबी की तरह काम करता है।',
        },
      },
      {
        id: 'otp-3',
        durationSec: 7,
        label: { en: 'Vault Lock', kn: 'ವಾಲ್ಟ್ ಲಾಕ್', hi: 'तिजोरी लॉक' },
        subtitle: {
          en: 'Activate your CyberShield Vault with strong unique passwords and 2FA.',
          kn: 'ಬಲವಾದ ಪಾಸ್‌ವರ್ಡ್ ಮತ್ತು 2FA ಮೂಲಕ ನಿಮ್ಮ ಖಾತೆಯನ್ನು ಲಾಕ್ ಮಾಡಿ.',
          hi: 'मज़बूत अलग पासवर्ड और 2FA से अपनी सुरक्षा तिजोरी लॉक करें।',
        },
        narration: {
          en: 'Scene three. Keep your vault sealed using unique passwords and two-factor authentication.',
          kn: 'ದೃಶ್ಯ ಮೂರು. ಪ್ರತಿ ಖಾತೆಗೆ ಬೇರೆ ಪಾಸ್‌ವರ್ಡ್ ಮತ್ತು 2FA ಬಳಸಿ ಸುರಕ್ಷಿತವಾಗಿರಿ.',
          hi: 'दृश्य तीन। हर खाते में अलग पासवर्ड और टू-फैक्टर सुरक्षा लगाकर तिजोरी बंद रखें।',
        },
      },
      {
        id: 'otp-4',
        durationSec: 7,
        label: { en: 'Zero Share', kn: 'ಹಂಚಬೇಡಿ', hi: 'साझा न करें' },
        subtitle: {
          en: 'Golden rule: Banks and officials NEVER ask for your OTP, PIN, or password.',
          kn: 'ನಿಯಮ: ಬ್ಯಾಂಕ್ ಅಥವಾ ಅಧಿಕಾರಿಗಳು ಎಂದಿಗೂ OTP, PIN ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ಕೇಳುವುದಿಲ್ಲ.',
          hi: 'सुनहरा नियम: बैंक और अधिकारी कभी भी OTP, PIN या पासवर्ड नहीं मांगते।',
        },
        narration: {
          en: 'Scene four. Never share OTPs, PINs, or passwords with anyone over calls or messages.',
          kn: 'ದೃಶ್ಯ ನಾಲ್ಕು. ಕರೆ ಅಥವಾ ಮೆಸೇಜ್ ಮೂಲಕ OTP, PIN ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ಎಂದಿಗೂ ನೀಡಬೇಡಿ.',
          hi: 'दृश्य चार। कॉल या संदेश पर किसी को भी OTP, PIN या पासवर्ड न बताएं।',
        },
      },
    ],
  },

  'topic-links': {
    topicId: 'topic-links',
    totalDurationLabel: '0:28',
    accentHex: 0x38bdf8,
    secondaryHex: 0x6366f1,
    scenes: [
      {
        id: 'links-1',
        durationSec: 7,
        label: { en: 'Trap Link', kn: 'ನಕಲಿ ಲಿಂಕ್', hi: 'नकली लिंक' },
        subtitle: {
          en: 'Urgent SMS or WhatsApp alerts carry lookalike links claiming KYC expired.',
          kn: 'KYC ಮುಗಿದಿದೆ ಎನ್ನುವ ತುರ್ತು ಮೆಸೇಜ್‌ಗಳು ನಕಲಿ ಲಿಂಕ್‌ಗಳನ್ನು ಕಳಿಸುತ್ತವೆ.',
          hi: 'KYC बंद होने की झूठी चेतावनी वाले संदेशों में नकली लिंक भेजे जाते हैं।',
        },
        narration: {
          en: 'Scene one. Scammers send urgent SMS alerts with lookalike web links promising quick KYC fixes.',
          kn: 'ದೃಶ್ಯ ಒಂದು. ವಂಚಕರು KYC ಅಪ್‌ಡೇಟ್ ಹೆಸರಿನಲ್ಲಿ ನಕಲಿ ವೆಬ್ ಲಿಂಕ್‌ಗಳನ್ನು ಕಳುಹಿಸುತ್ತಾರೆ.',
          hi: 'दृश्य एक। ठग KYC अपडेट के नाम पर हूबहू दिखने वाले नकली वेबसाइट लिंक भेजते हैं।',
        },
      },
      {
        id: 'links-2',
        durationSec: 7,
        label: { en: 'Phish Hook', kn: 'ಫಿಶಿಂಗ್ ಬಲೆ', hi: 'फ़िशिंग जाल' },
        subtitle: {
          en: 'Fake login gateways steal your banking credentials the moment you submit.',
          kn: 'ನಕಲಿ ಲಾಗಿನ್ ಪುಟಗಳು ನೀವು ನಮೂದಿಸಿದ ವಿವರಗಳನ್ನು ತಕ್ಷಣ ಕದಿಯುತ್ತವೆ.',
          hi: 'नकली लॉगिन पेज जानकारी भरते ही आपके बैंकिंग विवरण चुरा लेते हैं।',
        },
        narration: {
          en: 'Scene two. Clicking an unverified gateway hooks your login details straight into thief servers.',
          kn: 'ದೃಶ್ಯ ಎರಡು. ಪರಿಶೀಲಿಸದ ಲಿಂಕ್ ಒತ್ತಿದರೆ ನಿಮ್ಮ ಲಾಗಿನ್ ವಿವರಗಳು ಕಳ್ಳರ ಪಾಲಾಗುತ್ತವೆ.',
          hi: 'दृश्य दो। संदिग्ध लिंक खोलने पर आपका लॉगिन डेटा सीधे ठगों के पास पहुंच जाता है।',
        },
      },
      {
        id: 'links-3',
        durationSec: 7,
        label: { en: 'URL Scan', kn: 'URL ಪರಿಶೀಲನೆ', hi: 'URL जांच' },
        subtitle: {
          en: 'Inspect spelling carefully: one wrong letter exposes a counterfeit site.',
          kn: 'ವೆಬ್ ವಿಳಾಸದ ಅಕ್ಷರಗಳನ್ನು ಗಮನಿಸಿ: ತಪ್ಪು ಅಕ್ಷರ ನಕಲಿ ಸೈಟ್ ತೋರಿಸುತ್ತದೆ.',
          hi: 'वेब पते की स्पेलिंग जांचें: एक गलत अक्षर नकली वेबसाइट की पहचान कराता है।',
        },
        narration: {
          en: 'Scene three. Scan the web address closely to spot subtle misspellings and suspicious endings.',
          kn: 'ದೃಶ್ಯ ಮೂರು. ವೆಬ್ ವಿಳಾಸದಲ್ಲಿರುವ ಸಣ್ಣ ಅಕ್ಷರ ದೋಷಗಳನ್ನು ಗಮನಿಸಿ ನಕಲಿ ಸೈಟ್ ಗುರುತಿಸಿ.',
          hi: 'दृश्य तीन। वेबसाइट के नाम में छुपी गलत स्पेलिंग और संदिग्ध डोमेन को ध्यान से पहचानें।',
        },
      },
      {
        id: 'links-4',
        durationSec: 7,
        label: { en: 'Safe Portal', kn: 'ಅಧಿಕೃತ ಸೈಟ್', hi: 'असली पोर्टल' },
        subtitle: {
          en: 'Always cross the verified official app or typed HTTPS address safely.',
          kn: 'ಯಾವಾಗಲೂ ಅಧಿಕೃತ ಆ್ಯಪ್ ಅಥವಾ ಸರಿಯಾದ HTTPS ವಿಳಾಸದಿಂದ ಮಾತ್ರ ತೆರೆಯಿರಿ.',
          hi: 'हमेशा आधिकारिक ऐप या खुद टाइप किए गए सही HTTPS पते का उपयोग करें।',
        },
        narration: {
          en: 'Scene four. Take the safe route by opening your trusted official app or typing the real address.',
          kn: 'ದೃಶ್ಯ ನಾಲ್ಕು. ಯಾವಾಗಲೂ ಅಧಿಕೃತ ಆ್ಯಪ್ ಅಥವಾ ನಿಜವಾದ ವೆಬ್ ವಿಳಾಸದ ಮೂಲಕವೇ ಮುಂದುವರಿಯಿರಿ.',
          hi: 'दृश्य चार। सुरक्षित रहने के लिए हमेशा असली आधिकारिक ऐप या सही वेब पता खोलें।',
        },
      },
    ],
  },

  'topic-upi': {
    topicId: 'topic-upi',
    totalDurationLabel: '0:28',
    accentHex: 0x2dd4bf,
    secondaryHex: 0x0ea5e9,
    scenes: [
      {
        id: 'upi-1',
        durationSec: 7,
        label: { en: 'QR Bait', kn: 'QR ಬಲೆ', hi: 'QR झांसा' },
        subtitle: {
          en: 'Fraudsters send QR codes claiming you must scan them to receive money.',
          kn: 'ಹಣ ಪಡೆಯಲು QR ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಎಂದು ವಂಚಕರು ಕೋಡ್ ಕಳಿಸುತ್ತಾರೆ.',
          hi: 'ठग पैसे भेजने का बहाना बनाकर आपसे QR कोड स्कैन करने को कहते हैं।',
        },
        narration: {
          en: 'Scene one. A stranger sends a glowing QR code claiming you should scan it to receive cashback or payment.',
          kn: 'ದೃಶ್ಯ ಒಂದು. ಹಣ ಅಥವಾ ಕ್ಯಾಶ್‌ಬ್ಯಾಕ್ ಬರಲು QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಎಂದು ವಂಚಕರು ಕಳಿಸುತ್ತಾರೆ.',
          hi: 'दृश्य एक। एक अजनबी कैशबैक या पैसे पाने के लिए QR कोड स्कैन करने को कहता है।',
        },
      },
      {
        id: 'upi-2',
        durationSec: 7,
        label: { en: 'PIN Drain', kn: 'PIN ಕಡಿತ', hi: 'PIN निकासी' },
        subtitle: {
          en: 'Entering your UPI PIN after scanning sends money OUT of your bank account.',
          kn: 'ಸ್ಕ್ಯಾನ್ ನಂತರ UPI PIN ಹಾಕಿದರೆ ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಹಣ ಕಡಿತವಾಗುತ್ತದೆ.',
          hi: 'QR स्कैन कर UPI PIN डालते ही आपके खाते से पैसे बाहर चले जाते हैं।',
        },
        narration: {
          en: 'Scene two. Typing your UPI PIN triggers an outbound transfer directly into the attacker wallet.',
          kn: 'ದೃಶ್ಯ ಎರಡು. ನೀವು UPI PIN ಹಾಕಿದ ತಕ್ಷಣ ಹಣ ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಕಳ್ಳರ ಖಾತೆಗೆ ಹೋಗುತ್ತದೆ.',
          hi: 'दृश्य दो। आपका UPI PIN डालते ही पैसा सीधे हमलावर के खाते में ट्रांसफर हो जाता है।',
        },
      },
      {
        id: 'upi-3',
        durationSec: 7,
        label: { en: 'Verify Name', kn: 'ಹೆಸರು ನೋಡಿ', hi: 'नाम जांचें' },
        subtitle: {
          en: 'Always inspect the receiver name, amount, and "Pay vs Receive" direction.',
          kn: 'ಪಾವತಿ ಮುನ್ನ ಸ್ವೀಕರಿಸುವವರ ಹೆಸರು ಮತ್ತು ಮೊತ್ತವನ್ನು ಖಚಿತಪಡಿಸಿ.',
          hi: 'भुगतान से पहले प्राप्तकर्ता का नाम, राशि और सही दिशा ज़रूर जांचें।',
        },
        narration: {
          en: 'Scene three. Check every collect request for disguised pay prompts before touching approve.',
          kn: 'ದೃಶ್ಯ ಮೂರು. ಯಾವುದೇ UPI ವಿನಂತಿ ಒಪ್ಪುವ ಮೊದಲು ಹೆಸರು ಮತ್ತು ಮೊತ್ತವನ್ನು ಪರಿಶೀಲಿಸಿ.',
          hi: 'दृश्य तीन। किसी भी रिक्वेस्ट को स्वीकार करने से पहले नाम और राशि ध्यान से जांचें।',
        },
      },
      {
        id: 'upi-4',
        durationSec: 7,
        label: { en: 'PIN = Pay', kn: 'PIN = ಪಾವತಿ', hi: 'PIN = भुगतान' },
        subtitle: {
          en: 'Remember: You NEVER need a QR scan or UPI PIN to receive money.',
          kn: 'ನೆನಪಿಡಿ: ಹಣ ಪಡೆಯಲು QR ಸ್ಕ್ಯಾನ್ ಅಥವಾ UPI PIN ಎಂದಿಗೂ ಬೇಕಿಲ್ಲ.',
          hi: 'याद रखें: पैसे पाने के लिए कभी QR कोड या UPI PIN की ज़रूरत नहीं होती।',
        },
        narration: {
          en: 'Scene four. Lock in the golden rule: your UPI PIN only sends money out, never in.',
          kn: 'ದೃಶ್ಯ ನಾಲ್ಕು. ಚಿನ್ನದ ನಿಯಮ ನೆನಪಿಡಿ: ಹಣ ಕಳಿಸಲು ಮಾತ್ರ PIN ಬೇಕು, ಪಡೆಯಲು ಬೇಕಿಲ್ಲ.',
          hi: 'दृश्य चार। सुनहरा नियम याद रखें: UPI PIN सिर्फ पैसे भेजने के लिए होता है, पाने के लिए नहीं।',
        },
      },
    ],
  },

  'topic-jobs': {
    topicId: 'topic-jobs',
    totalDurationLabel: '0:28',
    accentHex: 0x60a5fa,
    secondaryHex: 0xa855f7,
    scenes: [
      {
        id: 'jobs-1',
        durationSec: 7,
        label: { en: 'Prize Lure', kn: 'ಬಹುಮಾನ ಆಸೆ', hi: 'इनाम का लालच' },
        subtitle: {
          en: 'Messages promise easy daily income for liking posts or claiming lottery wins.',
          kn: 'ಸುಲಭ ದೈನಂದಿನ ಆದಾಯ ಅಥವಾ ಲಾಟರಿ ಗೆಲುವಿನ ಆಸೆ ತೋರಿಸಿ ಮೋಸ ಮಾಡುತ್ತಾರೆ.',
          hi: 'आसान रोज़ाना कमाई या लॉटरी जीत का लालच देकर लोगों को फंसाया जाता है।',
        },
        narration: {
          en: 'Scene one. Glittering offers promise high pay for simple online tasks or sudden lottery rewards.',
          kn: 'ದೃಶ್ಯ ಒಂದು. ಆನ್‌ಲೈನ್ ಟಾಸ್ಕ್ ಅಥವಾ ಲಾಟರಿ ಹೆಸರಿನಲ್ಲಿ ಸುಲಭ ಹಣದ ಆಸೆ ತೋರಿಸಲಾಗುತ್ತದೆ.',
          hi: 'दृश्य एक। छोटे ऑनलाइन काम या लॉटरी इनाम के बदले बड़ी कमाई का चमकदार लालच दिखाया जाता है।',
        },
      },
      {
        id: 'jobs-2',
        durationSec: 7,
        label: { en: 'Fee Pyramid', kn: 'ಶುಲ್ಕದ ಬಲೆ', hi: 'फीस का जाल' },
        subtitle: {
          en: 'Scammers demand escalating deposits or registration fees before any payout.',
          kn: 'ಹಣ ಪಡೆಯುವ ಮುನ್ನ ನೋಂದಣಿ ಶುಲ್ಕ ಅಥವಾ ಠೇವಣಿ ಕಟ್ಟಲು ಒತ್ತಾಯಿಸುತ್ತಾರೆ.',
          hi: 'इनाम या वेतन निकालने से पहले लगातार रजिस्ट्रेशन फीस या जमा राशि मांगी जाती है।',
        },
        narration: {
          en: 'Scene two. They stack prepaid tasks and registration fees, draining victims step by step.',
          kn: 'ದೃಶ್ಯ ಎರಡು. ಪ್ರಿಪೇಯ್ಡ್ ಟಾಸ್ಕ್ ಮತ್ತು ಶುಲ್ಕದ ಹೆಸರಿನಲ್ಲಿ ಹಂತ ಹಂತವಾಗಿ ಹಣ ವಸೂಲಿ ಮಾಡುತ್ತಾರೆ.',
          hi: 'दृश्य दो। प्रीपेड टास्क और फीस के नाम पर धीरे-धीरे आपके पैसे फंसा लिए जाते हैं।',
        },
      },
      {
        id: 'jobs-3',
        durationSec: 7,
        label: { en: 'Scan Illusion', kn: 'ಮಾಯೆ ಬಯಲು', hi: 'झूठ की जांच' },
        subtitle: {
          en: 'Verify recruiter emails and company websites—never pay to get hired.',
          kn: 'ಕಂಪನಿಯ ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್ ಪರಿಶೀಲಿಸಿ; ಕೆಲಸಕ್ಕೆ ಎಂದಿಗೂ ಹಣ ಕಟ್ಟಬೇಡಿ.',
          hi: 'कंपनी की असली वेबसाइट जांचें—नौकरी पाने के लिए कभी पैसे न दें।',
        },
        narration: {
          en: 'Scene three. Scan the offer closely: real employers and genuine contests never charge fees.',
          kn: 'ದೃಶ್ಯ ಮೂರು. ಪರಿಶೀಲಿಸಿ: ನಿಜವಾದ ಉದ್ಯೋಗದಾತರು ಅಥವಾ ಸ್ಪರ್ಧೆಗಳು ಎಂದಿಗೂ ಶುಲ್ಕ ಕೇಳುವುದಿಲ್ಲ.',
          hi: 'दृश्य तीन। ध्यान से जांचें: असली कंपनियां और सही प्रतियोगिताएं कभी कोई शुल्क नहीं लेतीं।',
        },
      },
      {
        id: 'jobs-4',
        durationSec: 7,
        label: { en: 'Official Path', kn: 'ಅಧಿಕೃತ ದಾರಿ', hi: 'सही रास्ता' },
        subtitle: {
          en: 'Apply strictly on verified career portals and ignore unsolicited prize DMs.',
          kn: 'ಅಧಿಕೃತ ವೃತ್ತಿ ಪೋರ್ಟಲ್‌ಗಳಲ್ಲಿ ಮಾತ್ರ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ, ನಕಲಿ ಬಹುಮಾನ ತಿರಸ್ಕರಿಸಿ.',
          hi: 'केवल आधिकारिक करियर पोर्टल से आवेदन करें और अनजान इनाम संदेशों को अनदेखा करें।',
        },
        narration: {
          en: 'Scene four. Protect your wallet by applying only through trusted company career portals.',
          kn: 'ದೃಶ್ಯ ನಾಲ್ಕು. ಕಂಪನಿಯ ಅಧಿಕೃತ ಪೋರ್ಟಲ್ ಮೂಲಕ ಮಾತ್ರ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ ಸುರಕ್ಷಿತವಾಗಿರಿ.',
          hi: 'दृश्य चार। केवल भरोसेमंद आधिकारिक करियर पोर्टल का उपयोग करके अपने पैसे सुरक्षित रखें।',
        },
      },
    ],
  },

  'topic-screen': {
    topicId: 'topic-screen',
    totalDurationLabel: '0:28',
    accentHex: 0x818cf8,
    secondaryHex: 0x22d3ee,
    scenes: [
      {
        id: 'screen-1',
        durationSec: 7,
        label: { en: 'App Request', kn: 'ಆ್ಯಪ್ ವಿನಂತಿ', hi: 'ऐप अनुरोध' },
        subtitle: {
          en: 'Fake support callers tell you to install remote screen-sharing apps.',
          kn: 'ನಕಲಿ ಸಪೋರ್ಟ್ ಕರೆಗಾರರು ಸ್ಕ್ರೀನ್-ಶೇರಿಂಗ್ ಆ್ಯಪ್ ಹಾಕಲು ಹೇಳುತ್ತಾರೆ.',
          hi: 'नकली कस्टमर केयर कॉलर आपसे स्क्रीन-शेयरिंग ऐप इंस्टॉल करने को कहते हैं।',
        },
        narration: {
          en: 'Scene one. A caller claims your KYC failed and asks you to install a remote screen app.',
          kn: 'ದೃಶ್ಯ ಒಂದು. ನಿಮ್ಮ KYC ವಿಫಲವಾಗಿದೆ ಎಂದು ಹೇಳಿ ರಿಮೋಟ್ ಸ್ಕ್ರೀನ್ ಆ್ಯಪ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಲು ಕೇಳುತ್ತಾರೆ.',
          hi: 'दृश्य एक। कॉलर कहता है आपकी KYC अटक गई है और रिमोट स्क्रीन ऐप डाउनलोड करने को कहता है।',
        },
      },
      {
        id: 'screen-2',
        durationSec: 7,
        label: { en: 'Live Spying', kn: 'ಲೈವ್ ಕಳ್ಳತನ', hi: 'लाइव जासूसी' },
        subtitle: {
          en: 'Once connected, scammers watch every tap, banking PIN, and incoming OTP.',
          kn: 'ಸಂಪರ್ಕವಾದ ಮೇಲೆ ವಂಚಕರು ನಿಮ್ಮ ಪ್ರತಿ ಟ್ಯಾಪ್, PIN ಮತ್ತು OTP ನೋಡಬಲ್ಲರು.',
          hi: 'जुड़ते ही ठग आपके फोन पर दिखने वाला हर PIN, पासवर्ड और OTP लाइव देख लेते हैं।',
        },
        narration: {
          en: 'Scene two. Every notification, bank password, and OTP on your display streams straight to the attacker.',
          kn: 'ದೃಶ್ಯ ಎರಡು. ನಿಮ್ಮ ಫೋನ್ ಪರದೆಯ ಮೇಲಿನ ಬ್ಯಾಂಕ್ ಪಾಸ್‌ವರ್ಡ್ ಮತ್ತು OTP ನೇರವಾಗಿ ಕಳ್ಳರಿಗೆ ಕಾಣಿಸುತ್ತದೆ.',
          hi: 'दृश्य दो। आपके फोन की स्क्रीन का हर पासवर्ड और OTP सीधे हमलावर तक पहुंचने लगता है।',
        },
      },
      {
        id: 'screen-3',
        durationSec: 7,
        label: { en: 'Firewall Cut', kn: 'ಸಂಪರ್ಕ ಕಡಿತ', hi: 'कनेक्शन काटें' },
        subtitle: {
          en: 'CyberShield Firewall blocks remote mirroring and severs unknown access.',
          kn: 'ಸೈಬರ್‌ಶೀಲ್ಡ್ ಫೈರ್‌ವಾಲ್ ರಿಮೋಟ್ ಸಂಪರ್ಕವನ್ನು ತಕ್ಷಣ ಕತ್ತರಿಸುತ್ತದೆ.',
          hi: 'सुरक्षा कवच तुरंत रिमोट स्क्रीन मिररिंग और अनजान एक्सेस को काट देता है।',
        },
        narration: {
          en: 'Scene three. Disconnect internet access immediately and cut off the remote mirroring bridge.',
          kn: 'ದೃಶ್ಯ ಮೂರು. ತಕ್ಷಣ ಕರೆ ಮತ್ತು ಇಂಟರ್ನೆಟ್ ನಿಲ್ಲಿಸಿ ರಿಮೋಟ್ ಸಂಪರ್ಕವನ್ನು ಕತ್ತರಿಸಿ.',
          hi: 'दृश्य तीन। तुरंत कॉल और इंटरनेट बंद करके रिमोट स्क्रीन कनेक्शन को काट दें।',
        },
      },
      {
        id: 'screen-4',
        durationSec: 7,
        label: { en: 'Stay Private', kn: 'ಗೌಪ್ಯತೆ ರಕ್ಷಣೆ', hi: 'गोपनीयता बचाएं' },
        subtitle: {
          en: 'Uninstall unknown remote apps—official banks never ask for screen control.',
          kn: 'ಅಪರಿಚಿತ ರಿಮೋಟ್ ಆ್ಯಪ್ ಅಳಿಸಿ; ನಿಜವಾದ ಬ್ಯಾಂಕ್ ಸ್ಕ್ರೀನ್ ಆಕ್ಸೆಸ್ ಕೇಳುವುದಿಲ್ಲ.',
          hi: 'अनजान रिमोट ऐप हटाएं—असली बैंक कभी भी आपकी स्क्रीन का एक्सेस नहीं मांगते।',
        },
        narration: {
          en: 'Scene four. Uninstall unknown screen-sharing tools and keep full private control of your device.',
          kn: 'ದೃಶ್ಯ ನಾಲ್ಕು. ಅಪರಿಚಿತ ಸ್ಕ್ರೀನ್-ಶೇರಿಂಗ್ ಆ್ಯಪ್ ತೆಗೆದು ನಿಮ್ಮ ಫೋನ್ ಸುರಕ್ಷಿತವಾಗಿರಿಸಿ.',
          hi: 'दृश्य चार। सभी अनजान स्क्रीन-शेयरिंग ऐप हटा दें और अपने फोन पर पूरा नियंत्रण रखें।',
        },
      },
    ],
  },

  'topic-1930': {
    topicId: 'topic-1930',
    totalDurationLabel: '0:28',
    accentHex: 0x34d399,
    secondaryHex: 0x22d3ee,
    scenes: [
      {
        id: 'report-1',
        durationSec: 7,
        label: { en: 'Golden Hour', kn: 'ತಕ್ಷಣದ ಕ್ರಮ', hi: 'गोल्डन आवर' },
        subtitle: {
          en: 'Every minute after unauthorized fraud matters before money is withdrawn.',
          kn: 'ವಂಚನೆ ನಡೆದ ಪ್ರತಿ ನಿಮಿಷವೂ ಹಣ ಹಿಂಪಡೆಯುವ ಮುನ್ನ ಅತ್ಯಂತ ಮಹತ್ವದ್ದಾಗಿದೆ.',
          hi: 'धोखाधड़ी के तुरंत बाद हर मिनट कीमती है ताकि पैसे निकलने से पहले रोके जा सकें।',
        },
        narration: {
          en: 'Scene one. When unauthorized money leaves an account, acting within the golden hour is critical.',
          kn: 'ದೃಶ್ಯ ಒಂದು. ಖಾತೆಯಿಂದ ಅನಧಿಕೃತ ಹಣ ಕಡಿತವಾದಾಗ ಮೊದಲ ಗಂಟೆಯೊಳಗೆ ಕ್ರಮ ಕೈಗೊಳ್ಳುವುದು ಮುಖ್ಯ.',
          hi: 'दृश्य एक। खाते से गलत तरीके से पैसे कटते ही शुरुआती गोल्डन आवर में कार्रवाई बेहद ज़रूरी है।',
        },
      },
      {
        id: 'report-2',
        durationSec: 7,
        label: { en: 'Dial 1930', kn: '1930 ಕರೆ', hi: '1930 डायल करें' },
        subtitle: {
          en: 'Call national cyber helpline 1930 immediately with transaction details.',
          kn: 'ವಹಿವಾಟು ವಿವರಗಳೊಂದಿಗೆ ತಕ್ಷಣ ರಾಷ್ಟ್ರೀಯ ಸೈಬರ್ ಸಹಾಯವಾಣಿ 1930 ಗೆ ಕರೆ ಮಾಡಿ.',
          hi: 'लेन-देन विवरण के साथ तुरंत राष्ट्रीय साइबर हेल्पलाइन 1930 पर कॉल करें।',
        },
        narration: {
          en: 'Scene two. Calling 1930 alerts rapid cyber-response desks across Indian banking networks.',
          kn: 'ದೃಶ್ಯ ಎರಡು. 1930 ಗೆ ಕರೆ ಮಾಡುವುದರಿಂದ ಬ್ಯಾಂಕಿಂಗ್ ಜಾಲಕ್ಕೆ ತಕ್ಷಣ ಎಚ್ಚರಿಕೆ ರವಾನೆಯಾಗುತ್ತದೆ.',
          hi: 'दृश्य दो। 1930 पर कॉल करने से सभी बैंकिंग नेटवर्क को तुरंत अलर्ट मिल जाता है।',
        },
      },
      {
        id: 'report-3',
        durationSec: 7,
        label: { en: 'Freeze Trail', kn: 'ಹಣ ತಡೆಹಿಡಿ', hi: 'पैसा फ़्रीज़ करें' },
        subtitle: {
          en: '1930 response coordinates banks to freeze suspicious beneficiary accounts fast.',
          kn: '1930 ತಂಡವು ಬ್ಯಾಂಕ್‌ಗಳೊಂದಿಗೆ ಸೇರಿ ಅನುಮಾನಾಸ್ಪದ ಖಾತೆಗಳನ್ನು ತಕ್ಷಣ ಫ್ರೀಜ್ ಮಾಡುತ್ತದೆ.',
          hi: '1930 की टीम बैंकों के साथ मिलकर संदिग्ध खातों में पैसे तुरंत फ़्रीज़ कराती है।',
        },
        narration: {
          en: 'Scene three. Freeze waves lock suspect mule accounts before scammers can cash out stolen money.',
          kn: 'ದೃಶ್ಯ ಮೂರು. ವಂಚಕರು ಹಣ ತೆಗೆಯುವ ಮೊದಲೇ ಸಂಶಯಾಸ್ಪದ ಖಾತೆಗಳನ್ನು ತಡೆಹಿಡಿಯಲಾಗುತ್ತದೆ.',
          hi: 'दृश्य तीन। ठगों द्वारा पैसा निकालने से पहले ही संदिग्ध खातों को लॉक कर दिया जाता है।',
        },
      },
      {
        id: 'report-4',
        durationSec: 7,
        label: { en: 'Save Proof', kn: 'ಸಾಕ್ಷಿ ಉಳಿಸಿ', hi: 'सबूत सहेजें' },
        subtitle: {
          en: 'Save UTR numbers, screenshots, and alert your bank immediately for protection.',
          kn: 'UTR ಸಂಖ್ಯೆ, ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಉಳಿಸಿ ಮತ್ತು ತಕ್ಷಣ ನಿಮ್ಮ ಬ್ಯಾಂಕ್‌ಗೆ ತಿಳಿಸಿ.',
          hi: 'UTR नंबर, स्क्रीनशॉट सुरक्षित रखें और तुरंत अपने बैंक को सूचित करें।',
        },
        narration: {
          en: 'Scene four. Save screenshots, transaction IDs, and notify your bank using verified contact channels.',
          kn: 'ದೃಶ್ಯ ನಾಲ್ಕು. ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಮತ್ತು ವಹಿವಾಟು ಐಡಿ ಉಳಿಸಿ, ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಸಂಖ್ಯೆಗೆ ತಿಳಿಸಿ.',
          hi: 'दृश्य चार। स्क्रीनशॉट और ट्रांज़ैक्शन आईडी सहेजें तथा बैंक के आधिकारिक नंबर पर सूचना दें।',
        },
      },
    ],
  },
};

export interface BuiltThreeDScene {
  update: (elapsed: number, delta: number, sceneIdx: number, sceneProgress: number) => void;
  dispose: () => void;
}

// Module-scoped reusable vectors to prevent per-frame GC churn
const _camTargetPos = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _currentLook = new THREE.Vector3(0, 0, 0);
const _dummy = new THREE.Object3D();

function makeLabelTexture(
  title: string,
  subtitle: string,
  accentColor: string,
  bgHex = '#071436'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = bgHex;
    ctx.fillRect(0, 0, 512, 256);

    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, 492, 236);

    ctx.fillStyle = accentColor;
    ctx.fillRect(28, 30, 88, 8);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 46px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, 256, 132);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '600 24px system-ui, sans-serif';
    ctx.fillText(subtitle, 256, 186);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function addStudioEnvironment(scene: THREE.Scene, keyColorHex: number, rimColorHex: number) {
  scene.background = new THREE.Color(0x03081a);
  scene.fog = new THREE.FogExp2(0x03081a, 0.042);

  const hemi = new THREE.HemisphereLight(0xbae6fd, 0x091128, 0.9);
  scene.add(hemi);

  const keyLight = new THREE.DirectionalLight(keyColorHex, 2.2);
  keyLight.position.set(5.5, 7, 6);
  scene.add(keyLight);

  const rimLight = new THREE.PointLight(rimColorHex, 18, 24, 1.5);
  rimLight.position.set(-4.5, 3.5, -3.5);
  scene.add(rimLight);

  const fillLight = new THREE.PointLight(0x38bdf8, 10, 20, 1.5);
  fillLight.position.set(4, -1.5, 4);
  scene.add(fillLight);

  // Clean cyber ground grid & floor disc
  const floorGeo = new THREE.CircleGeometry(10, 48);
  const floorMat = new THREE.MeshStandardMaterial({
    color: 0x050e28,
    roughness: 0.72,
    metalness: 0.25,
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = -2.1;
  scene.add(floor);

  const grid = new THREE.GridHelper(18, 24, 0x22d3ee, 0x1e3a8a);
  grid.position.y = -2.08;
  const gridMat = grid.material;
  if (Array.isArray(gridMat)) {
    gridMat.forEach((m) => {
      m.transparent = true;
      m.opacity = 0.28;
    });
  } else {
    gridMat.transparent = true;
    gridMat.opacity = 0.28;
  }
  scene.add(grid);
}

// 1. OTP, PIN AND PASSWORD SAFETY — Hex Vault + 3D Golden Key + Phishing Probes
function buildOtpVaultScene(scene: THREE.Scene, camera: THREE.PerspectiveCamera): BuiltThreeDScene {
  addStudioEnvironment(scene, 0xe0f2fe, 0x22d3ee);
  camera.position.set(0, 1.2, 7.6);
  _currentLook.set(0, 0.1, 0);

  const root = new THREE.Group();
  scene.add(root);

  // Outer Vault Ring + Core Plate
  const vaultGroup = new THREE.Group();
  root.add(vaultGroup);

  const metallicCyan = new THREE.MeshStandardMaterial({
    color: 0x0f2b5e,
    metalness: 0.85,
    roughness: 0.22,
  });
  const neonTrimMat = new THREE.MeshStandardMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.9,
    metalness: 0.5,
    roughness: 0.25,
  });

  const frameRing = new THREE.Mesh(new THREE.TorusGeometry(1.75, 0.16, 20, 6), metallicCyan);
  vaultGroup.add(frameRing);

  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(1.38, 0.05, 16, 48), neonTrimMat);
  vaultGroup.add(innerRing);

  // 3D Vault Door Slab
  const doorTex = makeLabelTexture('OTP LOCK', '2FA PROTECTED', '#22d3ee');
  const doorSlab = new THREE.Mesh(
    new THREE.CylinderGeometry(1.32, 1.32, 0.24, 6),
    [
      metallicCyan,
      new THREE.MeshStandardMaterial({ map: doorTex, roughness: 0.35, metalness: 0.3 }),
      metallicCyan,
    ]
  );
  doorSlab.rotation.x = Math.PI / 2;
  vaultGroup.add(doorSlab);

  // 6 Rotating Bolt Pins
  const bolts: THREE.Mesh[] = [];
  const boltGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.38, 12);
  const boltMat = new THREE.MeshStandardMaterial({ color: 0x67e8f9, metalness: 0.9, roughness: 0.15 });
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2;
    const b = new THREE.Mesh(boltGeo, boltMat);
    b.position.set(Math.cos(angle) * 1.48, Math.sin(angle) * 1.48, 0);
    b.rotation.z = angle + Math.PI / 2;
    vaultGroup.add(b);
    bolts.push(b);
  }

  // 3D Key Object (composite: bow torus + shaft + teeth)
  const keyGroup = new THREE.Group();
  const keyGoldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xb45309,
    emissiveIntensity: 0.35,
    metalness: 0.92,
    roughness: 0.16,
  });
  const keyBow = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.075, 16, 32), keyGoldMat);
  keyBow.position.x = -0.65;
  const keyShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.15, 16), keyGoldMat);
  keyShaft.rotation.z = Math.PI / 2;
  const keyTooth1 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.22, 0.08), keyGoldMat);
  keyTooth1.position.set(0.32, -0.14, 0);
  const keyTooth2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.08), keyGoldMat);
  keyTooth2.position.set(0.5, -0.11, 0);
  keyGroup.add(keyBow, keyShaft, keyTooth1, keyTooth2);
  keyGroup.position.set(0, -0.1, 1.2);
  root.add(keyGroup);

  // Red Interceptor Drones (Attacker probes)
  const probeMat = new THREE.MeshStandardMaterial({
    color: 0xf43f5e,
    emissive: 0xe11d48,
    emissiveIntensity: 0.85,
    roughness: 0.3,
    metalness: 0.6,
  });
  const probes: THREE.Mesh[] = [];
  for (let i = 0; i < 5; i++) {
    const probe = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), probeMat);
    root.add(probe);
    probes.push(probe);
  }

  // Protective Translucent Energy Shield Sphere (appears scene 2->3)
  const shieldDomeMat = new THREE.MeshPhysicalMaterial({
    color: 0x22d3ee,
    emissive: 0x0284c7,
    emissiveIntensity: 0.4,
    roughness: 0.12,
    metalness: 0.1,
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const shieldDome = new THREE.Mesh(new THREE.SphereGeometry(2.35, 32, 24), shieldDomeMat);
  root.add(shieldDome);

  return {
    update: (elapsed, delta, sceneIdx, sceneProgress) => {
      // Camera choreography per scene
      if (sceneIdx === 0) {
        _camTargetPos.set(Math.sin(elapsed * 0.6) * 1.4, 1.0, 7.6);
        _lookTarget.set(0, 0.1, 0);
      } else if (sceneIdx === 1) {
        _camTargetPos.set(-1.6, 0.65, 6.2);
        _lookTarget.set(0.1, 0, 0.5);
      } else if (sceneIdx === 2) {
        _camTargetPos.set(1.8, 1.15, 6.4);
        _lookTarget.set(0, 0.05, 0);
      } else {
        _camTargetPos.set(Math.sin(elapsed * 0.45) * 0.9, 0.6, 7.0);
        _lookTarget.set(0, 0.05, 0);
      }

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 3.2, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 3.2, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 3.2, delta);
      _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _lookTarget.x, 4, delta);
      _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _lookTarget.y, 4, delta);
      camera.lookAt(_currentLook);

      vaultGroup.rotation.y = Math.sin(elapsed * 0.5) * 0.16;
      innerRing.rotation.z = elapsed * (sceneIdx >= 2 ? 1.4 : 0.4);

      // Lock bolts & key behavior
      const lockClosed = sceneIdx >= 2 ? 1 : 0;
      keyGroup.position.z = THREE.MathUtils.damp(
        keyGroup.position.z,
        sceneIdx === 1 ? 2.1 : lockClosed ? 0.55 : 1.35,
        4.2,
        delta
      );
      keyGroup.rotation.z = elapsed * (sceneIdx === 1 ? 1.8 : 0.7);
      keyGroup.rotation.y = Math.sin(elapsed * 1.1) * 0.4;

      bolts.forEach((b, idx) => {
        const angle = (idx / 6) * Math.PI * 2;
        const targetR = lockClosed ? 1.25 : 1.65;
        b.position.x = THREE.MathUtils.damp(b.position.x, Math.cos(angle) * targetR, 5, delta);
        b.position.y = THREE.MathUtils.damp(b.position.y, Math.sin(angle) * targetR, 5, delta);
      });

      // Shield dome activation in scene 2 & 3
      const targetShieldOpacity = sceneIdx >= 2 ? 0.22 + Math.sin(elapsed * 4) * 0.04 : 0.0;
      shieldDomeMat.opacity = THREE.MathUtils.damp(shieldDomeMat.opacity, targetShieldOpacity, 4, delta);
      shieldDome.rotation.y -= delta * 0.35;

      // Interceptor probes bounce off dome when locked
      probes.forEach((probe, idx) => {
        const phase = elapsed * 1.4 + idx * 1.25;
        const attackR =
          sceneIdx === 0 || sceneIdx === 1
            ? 2.2 + Math.sin(phase) * 0.7
            : 2.85 + Math.abs(Math.sin(phase * 1.6)) * 1.1;
        probe.position.set(
          Math.cos(phase) * attackR,
          Math.sin(phase * 1.3) * 1.4,
          Math.sin(phase) * attackR * 0.65
        );
        probe.rotation.x += delta * 2.1;
        probe.rotation.y += delta * 1.7;
        probe.visible = sceneIdx !== 3 || sceneProgress < 0.75;
      });
    },
    dispose: () => {
      doorTex.dispose();
    },
  };
}

// 2. SUSPICIOUS LINKS & FAKE WEBSITES — Twin Web Gateways & Phishing Hooks
function buildPhishingBridgeScene(scene: THREE.Scene, camera: THREE.PerspectiveCamera): BuiltThreeDScene {
  addStudioEnvironment(scene, 0xe0f2fe, 0x6366f1);
  camera.position.set(0, 1.8, 8.2);
  _currentLook.set(0, 0.2, 0);

  const root = new THREE.Group();
  scene.add(root);

  // Left: Spoofed Fake Portal (Red/Orange Warning)
  const fakeArch = new THREE.Group();
  fakeArch.position.set(-2.35, -0.2, 0);
  root.add(fakeArch);

  const fakeFrameMat = new THREE.MeshStandardMaterial({
    color: 0x7f1d1d,
    emissive: 0xef4444,
    emissiveIntensity: 0.45,
    metalness: 0.6,
    roughness: 0.35,
  });
  const leftPillarF = new THREE.Mesh(new THREE.BoxGeometry(0.26, 2.5, 0.26), fakeFrameMat);
  leftPillarF.position.set(-0.95, 0, 0);
  const rightPillarF = new THREE.Mesh(new THREE.BoxGeometry(0.26, 2.5, 0.26), fakeFrameMat);
  rightPillarF.position.set(0.95, 0, 0);
  const topBarF = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.32, 0.32), fakeFrameMat);
  topBarF.position.set(0, 1.25, 0);

  const fakeScreenTex = makeLabelTexture('bank-kcy.xyz', 'UNVERIFIED LINK', '#fb7185', '#2a0814');
  const fakeScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 1.05),
    new THREE.MeshBasicMaterial({ map: fakeScreenTex })
  );
  fakeScreen.position.set(0, 0.35, 0.05);
  fakeArch.add(leftPillarF, rightPillarF, topBarF, fakeScreen);

  // Phishing Hooks dangling above spoofed portal
  const hookGroup = new THREE.Group();
  const hookMat = new THREE.MeshStandardMaterial({ color: 0xfb7185, metalness: 0.9, roughness: 0.2 });
  for (let i = 0; i < 3; i++) {
    const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.2, 8), hookMat);
    cable.position.set(-0.6 + i * 0.6, 2.2, 0.3);
    const barb = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.04, 10, 20, Math.PI * 1.45), hookMat);
    barb.position.set(-0.6 + i * 0.6, 1.5, 0.3);
    barb.rotation.z = -Math.PI * 0.4;
    hookGroup.add(cable, barb);
  }
  fakeArch.add(hookGroup);

  // Right: Verified Official HTTPS Portal (Cyan/Blue Padlock)
  const safeArch = new THREE.Group();
  safeArch.position.set(2.35, -0.2, 0);
  root.add(safeArch);

  const safeFrameMat = new THREE.MeshStandardMaterial({
    color: 0x0c4a6e,
    emissive: 0x22d3ee,
    emissiveIntensity: 0.55,
    metalness: 0.75,
    roughness: 0.22,
  });
  const leftPillarS = new THREE.Mesh(new THREE.BoxGeometry(0.26, 2.5, 0.26), safeFrameMat);
  leftPillarS.position.set(-0.95, 0, 0);
  const rightPillarS = new THREE.Mesh(new THREE.BoxGeometry(0.26, 2.5, 0.26), safeFrameMat);
  rightPillarS.position.set(0.95, 0, 0);
  const topBarS = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.32, 0.32), safeFrameMat);
  topBarS.position.set(0, 1.25, 0);

  const safeScreenTex = makeLabelTexture('official-bank.in', 'HTTPS VERIFIED', '#22d3ee', '#071b3d');
  const safeScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(1.75, 1.05),
    new THREE.MeshBasicMaterial({ map: safeScreenTex })
  );
  safeScreen.position.set(0, 0.35, 0.05);

  // 3D Padlock Emblem atop verified gateway
  const lockBody = new THREE.Mesh(
    new THREE.BoxGeometry(0.42, 0.34, 0.18),
    new THREE.MeshStandardMaterial({ color: 0x34d399, emissive: 0x10b981, emissiveIntensity: 0.7, metalness: 0.8, roughness: 0.2 })
  );
  lockBody.position.set(0, 1.65, 0);
  const lockShackle = new THREE.Mesh(
    new THREE.TorusGeometry(0.14, 0.04, 12, 24, Math.PI),
    new THREE.MeshStandardMaterial({ color: 0xa7f3d0, metalness: 0.9, roughness: 0.15 })
  );
  lockShackle.position.set(0, 1.82, 0);
  safeArch.add(leftPillarS, rightPillarS, topBarS, safeScreen, lockBody, lockShackle);

  // Cyan Laser Scanner Beam Plane (Scene 2)
  const scannerMat = new THREE.MeshBasicMaterial({
    color: 0x22d3ee,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
  });
  const scannerBeam = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.12), scannerMat);
  scannerBeam.position.set(-2.35, 0.2, 0.55);
  root.add(scannerBeam);

  // Data Packet Cube moving along bridge
  const packet = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.28, 0),
    new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x22d3ee,
      emissiveIntensity: 0.9,
      metalness: 0.7,
      roughness: 0.18,
    })
  );
  root.add(packet);

  return {
    update: (elapsed, delta, sceneIdx, sceneProgress) => {
      if (sceneIdx === 0) {
        _camTargetPos.set(-0.4, 1.6, 8.1);
        _lookTarget.set(-0.6, 0.2, 0);
      } else if (sceneIdx === 1) {
        _camTargetPos.set(-2.3, 1.2, 5.8);
        _lookTarget.set(-2.35, 0.2, 0);
      } else if (sceneIdx === 2) {
        _camTargetPos.set(-1.5, 1.35, 6.2);
        _lookTarget.set(-2.2, 0.35, 0);
      } else {
        _camTargetPos.set(2.3, 1.35, 5.9);
        _lookTarget.set(2.35, 0.3, 0);
      }

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 3.2, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 3.2, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 3.2, delta);
      _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _lookTarget.x, 4, delta);
      _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _lookTarget.y, 4, delta);
      camera.lookAt(_currentLook);

      hookGroup.position.y = Math.sin(elapsed * 2.2) * 0.22;

      scannerMat.opacity = THREE.MathUtils.damp(scannerMat.opacity, sceneIdx === 2 ? 0.78 : 0, 5, delta);
      scannerBeam.position.y = -0.8 + Math.sin(elapsed * 4) * 1.4;

      if (sceneIdx <= 1) {
        packet.position.set(-2.35, -0.35 + Math.sin(elapsed * 2.5) * 0.25, 2.2 - sceneProgress * 2.2);
      } else if (sceneIdx === 2) {
        packet.position.set(THREE.MathUtils.lerp(-2.35, 0, sceneProgress), 0.1, 1.2);
      } else {
        packet.position.set(2.35, 0.25, 2.0 - sceneProgress * 2.4);
      }
      packet.rotation.y += delta * 2.2;
      packet.rotation.x += delta * 1.4;
    },
    dispose: () => {
      fakeScreenTex.dispose();
      safeScreenTex.dispose();
    },
  };
}

// 3. UPI & QR CODE SCAMS — Real 3D InstancedMesh QR Matrix + Directional PIN Flow
function buildUpiQrMatrixScene(scene: THREE.Scene, camera: THREE.PerspectiveCamera): BuiltThreeDScene {
  addStudioEnvironment(scene, 0xccfbf1, 0x0ea5e9);
  camera.position.set(0, 2.3, 7.2);
  _currentLook.set(0, 0.1, 0);

  const root = new THREE.Group();
  scene.add(root);

  // Pedestal Base
  const qrGroup = new THREE.Group();
  qrGroup.position.set(0, -0.25, 0);
  root.add(qrGroup);

  const basePlate = new THREE.Mesh(
    new THREE.BoxGeometry(3.4, 0.24, 3.4),
    new THREE.MeshStandardMaterial({ color: 0x0a1c42, metalness: 0.7, roughness: 0.28 })
  );
  qrGroup.add(basePlate);

  // Procedural 9x9 3D QR Blocks via InstancedMesh
  const gridN = 9;
  const blockGeo = new THREE.BoxGeometry(0.27, 0.34, 0.27);
  const blockMat = new THREE.MeshStandardMaterial({ color: 0x22d3ee, metalness: 0.45, roughness: 0.25 });
  const qrInstanced = new THREE.InstancedMesh(blockGeo, blockMat, gridN * gridN);
  qrInstanced.frustumCulled = false;

  const qrCells: { x: number; z: number; isCorner: boolean; isActive: boolean }[] = [];
  for (let r = 0; r < gridN; r++) {
    for (let c = 0; c < gridN; c++) {
      const inTopLeft = r < 3 && c < 3;
      const inTopRight = r < 3 && c >= gridN - 3;
      const inBotLeft = r >= gridN - 3 && c < 3;
      const isCorner = inTopLeft || inTopRight || inBotLeft;
      const isActive = isCorner || (r * 7 + c * 11) % 3 !== 0;
      qrCells.push({
        x: (c - (gridN - 1) / 2) * 0.33,
        z: (r - (gridN - 1) / 2) * 0.33,
        isCorner,
        isActive,
      });
    }
  }
  const colorCyan = new THREE.Color(0x22d3ee);
  const colorRed = new THREE.Color(0xf43f5e);
  const colorSafe = new THREE.Color(0x34d399);

  qrCells.forEach((cell, i) => {
    _dummy.position.set(cell.x, 0.25, cell.z);
    _dummy.scale.set(1, cell.isActive ? 1 : 0.08, 1);
    _dummy.updateMatrix();
    qrInstanced.setMatrixAt(i, _dummy.matrix);
    qrInstanced.setColorAt(i, cell.isCorner ? colorCyan : colorCyan);
  });
  qrInstanced.instanceMatrix.needsUpdate = true;
  if (qrInstanced.instanceColor) qrInstanced.instanceColor.needsUpdate = true;
  qrGroup.add(qrInstanced);

  // Floating 3D Coin Ring symbolizing Outbound Payment
  const coinGroup = new THREE.Group();
  const coinMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xd97706,
    emissiveIntensity: 0.45,
    metalness: 0.9,
    roughness: 0.18,
  });
  const coinBody = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.58, 0.12, 32), coinMat);
  coinBody.rotation.x = Math.PI / 2;
  coinGroup.add(coinBody);
  coinGroup.position.set(0, 1.55, 0);
  root.add(coinGroup);

  // Rule Sign Floating Plate
  const ruleTex = makeLabelTexture('NO PIN TO RECEIVE', 'PIN ONLY SENDS PAY', '#2dd4bf', '#061a36');
  const ruleSign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 1.1),
    new THREE.MeshBasicMaterial({ map: ruleTex, transparent: true, opacity: 0.95 })
  );
  ruleSign.position.set(0, 1.75, -1.6);
  root.add(ruleSign);

  return {
    update: (elapsed, delta, sceneIdx) => {
      if (sceneIdx === 0) {
        _camTargetPos.set(0.8, 3.0, 6.2);
        _lookTarget.set(0, 0.2, 0);
      } else if (sceneIdx === 1) {
        _camTargetPos.set(-2.4, 2.0, 5.6);
        _lookTarget.set(0, 0.65, 0);
      } else if (sceneIdx === 2) {
        _camTargetPos.set(2.2, 1.8, 5.9);
        _lookTarget.set(0, 0.85, -0.4);
      } else {
        _camTargetPos.set(0, 1.65, 6.4);
        _lookTarget.set(0, 0.85, -0.4);
      }

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 3.2, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 3.2, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 3.2, delta);
      _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _lookTarget.x, 4, delta);
      _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _lookTarget.y, 4, delta);
      camera.lookAt(_currentLook);

      qrGroup.rotation.y = Math.sin(elapsed * 0.4) * 0.3;

      const activeTint = sceneIdx === 1 ? colorRed : sceneIdx === 3 ? colorSafe : colorCyan;
      qrCells.forEach((cell, i) => {
        const wave = cell.isActive ? 0.75 + Math.sin(elapsed * 3.5 + cell.x * 2 + cell.z * 2) * 0.45 : 0.08;
        _dummy.position.set(cell.x, 0.14 + wave * 0.16, cell.z);
        _dummy.scale.set(1, wave, 1);
        _dummy.updateMatrix();
        qrInstanced.setMatrixAt(i, _dummy.matrix);
        qrInstanced.setColorAt(i, cell.isCorner ? colorCyan : activeTint);
      });
      qrInstanced.instanceMatrix.needsUpdate = true;
      if (qrInstanced.instanceColor) qrInstanced.instanceColor.needsUpdate = true;

      // Coin moves away (drain) in scene 1, stabilizes safely in scene 3
      coinGroup.rotation.y += delta * 2.1;
      const targetCoinY = sceneIdx === 1 ? 2.6 + Math.sin(elapsed * 5) * 0.25 : 1.25 + Math.sin(elapsed * 2) * 0.12;
      coinGroup.position.y = THREE.MathUtils.damp(coinGroup.position.y, targetCoinY, 4, delta);
      coinGroup.position.x = THREE.MathUtils.damp(coinGroup.position.x, sceneIdx === 1 ? 1.8 : -1.5, 4, delta);
    },
    dispose: () => {
      ruleTex.dispose();
    },
  };
}

// 4. FAKE JOB OFFERS & REWARDS — Collapsing Deposit Pyramid vs Verified Career Pillar
function buildFakeJobTrapScene(scene: THREE.Scene, camera: THREE.PerspectiveCamera): BuiltThreeDScene {
  addStudioEnvironment(scene, 0xfef3c7, 0xa855f7);
  camera.position.set(0, 1.4, 7.6);
  _currentLook.set(0, 0.3, 0);

  const root = new THREE.Group();
  scene.add(root);

  // Stacked Deposit Pyramid Blocks (Left)
  const pyramidGroup = new THREE.Group();
  pyramidGroup.position.set(-1.35, -1.65, 0);
  root.add(pyramidGroup);

  const tierColors = [0x3b82f6, 0x6366f1, 0xa855f7, 0xf43f5e];
  const tiers: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const size = 2.0 - i * 0.4;
    const mesh = new THREE.Mesh(
      new THREE.BoxGeometry(size, 0.44, size),
      new THREE.MeshStandardMaterial({
        color: tierColors[i],
        emissive: tierColors[i],
        emissiveIntensity: 0.35,
        metalness: 0.6,
        roughness: 0.28,
      })
    );
    mesh.position.y = 0.24 + i * 0.52;
    pyramidGroup.add(mesh);
    tiers.push(mesh);
  }

  // Bait Trophy Orb floating above pyramid
  const trophyGroup = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xeab308,
    emissiveIntensity: 0.5,
    metalness: 0.92,
    roughness: 0.16,
  });
  const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.46, 0.24, 0.65, 24), goldMat);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.04, 12, 32), goldMat);
  ring.rotation.x = Math.PI / 2;
  trophyGroup.add(cup, ring);
  trophyGroup.position.set(-1.35, 1.25, 0);
  root.add(trophyGroup);

  // Verified Official Career Monolith (Right)
  const officialCol = new THREE.Group();
  officialCol.position.set(1.9, -0.45, 0);
  root.add(officialCol);

  const monolith = new THREE.Mesh(
    new THREE.BoxGeometry(1.4, 2.7, 0.45),
    new THREE.MeshStandardMaterial({ color: 0x0f2d68, metalness: 0.78, roughness: 0.22 })
  );
  const careerTex = makeLabelTexture('OFFICIAL JOB', 'ZERO FEES', '#38bdf8', '#081b44');
  const careerFace = new THREE.Mesh(
    new THREE.PlaneGeometry(1.22, 1.55),
    new THREE.MeshBasicMaterial({ map: careerTex })
  );
  careerFace.position.z = 0.24;
  officialCol.add(monolith, careerFace);

  return {
    update: (elapsed, delta, sceneIdx) => {
      if (sceneIdx === 0) {
        _camTargetPos.set(-1.3, 1.7, 6.2);
        _lookTarget.set(-1.35, 0.7, 0);
      } else if (sceneIdx === 1) {
        _camTargetPos.set(-2.4, 0.9, 6.0);
        _lookTarget.set(-1.35, -0.2, 0);
      } else if (sceneIdx === 2) {
        _camTargetPos.set(0.2, 1.4, 7.6);
        _lookTarget.set(0.2, 0.2, 0);
      } else {
        _camTargetPos.set(1.9, 0.85, 5.4);
        _lookTarget.set(1.9, 0.1, 0);
      }

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 3.2, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 3.2, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 3.2, delta);
      _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _lookTarget.x, 4, delta);
      _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _lookTarget.y, 4, delta);
      camera.lookAt(_currentLook);

      trophyGroup.rotation.y += delta * 1.5;
      trophyGroup.position.y = 1.15 + Math.sin(elapsed * 2.2) * 0.18;

      tiers.forEach((tier, i) => {
        const wobble = sceneIdx === 1 || sceneIdx === 2 ? Math.sin(elapsed * 5 + i) * 0.14 : 0;
        tier.position.x = THREE.MathUtils.damp(tier.position.x, wobble, 5, delta);
        tier.rotation.z = THREE.MathUtils.damp(tier.rotation.z, wobble * 0.4, 5, delta);
      });

      officialCol.rotation.y = Math.sin(elapsed * 0.7) * 0.18;
    },
    dispose: () => {
      careerTex.dispose();
    },
  };
}

// 5. SCREEN-SHARING SCAMS — 3D Smartphone Glass + Spy Drone + Firewall Cut Wall
function buildScreenMirrorScene(scene: THREE.Scene, camera: THREE.PerspectiveCamera): BuiltThreeDScene {
  addStudioEnvironment(scene, 0xe0e7ff, 0x22d3ee);
  camera.position.set(0, 1.3, 7.6);
  _currentLook.set(0, 0.1, 0);

  const root = new THREE.Group();
  scene.add(root);

  // Smartphone 3D Composite Assembly (Left)
  const phoneGroup = new THREE.Group();
  phoneGroup.position.set(-2.1, 0.1, 0);
  root.add(phoneGroup);

  const chassis = new THREE.Mesh(
    new THREE.BoxGeometry(1.55, 2.9, 0.18),
    new THREE.MeshStandardMaterial({ color: 0x0f172a, metalness: 0.88, roughness: 0.2 })
  );
  const phoneTex = makeLabelTexture('BANK APP', 'PRIVATE PIN', '#22d3ee', '#071638');
  const display = new THREE.Mesh(
    new THREE.PlaneGeometry(1.36, 2.55),
    new THREE.MeshBasicMaterial({ map: phoneTex })
  );
  display.position.z = 0.1;
  phoneGroup.add(chassis, display);

  // Attacker Spy-Eye Satellite Drone (Right)
  const spyGroup = new THREE.Group();
  spyGroup.position.set(2.2, 0.35, 0);
  root.add(spyGroup);

  const spyCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.62, 24, 24),
    new THREE.MeshStandardMaterial({ color: 0x881337, metalness: 0.75, roughness: 0.25 })
  );
  const spyLens = new THREE.Mesh(
    new THREE.CylinderGeometry(0.24, 0.3, 0.25, 24),
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48, emissiveIntensity: 1.0 })
  );
  spyLens.rotation.z = Math.PI / 2;
  spyLens.position.x = -0.58;
  const spyRing = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.045, 14, 32),
    new THREE.MeshStandardMaterial({ color: 0xfb7185, emissive: 0xf43f5e, emissiveIntensity: 0.6 })
  );
  spyGroup.add(spyCore, spyLens, spyRing);

  // Mirroring Data Tether Beams between Phone and Spy Drone
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.8 });
  const tether = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 4.0, 12), beamMat);
  tether.rotation.z = Math.PI / 2;
  tether.position.set(0.05, 0.25, 0);
  root.add(tether);

  // Glowing Cyan Firewall Curtain Plane (Drops in Scene 2 & 3)
  const wallMat = new THREE.MeshPhysicalMaterial({
    color: 0x22d3ee,
    emissive: 0x06b6d4,
    emissiveIntensity: 0.6,
    roughness: 0.12,
    metalness: 0.1,
    transparent: true,
    opacity: 0,
    side: THREE.DoubleSide,
  });
  const firewall = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.2, 2.8), wallMat);
  firewall.position.set(0.15, 2.8, 0);
  root.add(firewall);

  return {
    update: (elapsed, delta, sceneIdx) => {
      if (sceneIdx === 0) {
        _camTargetPos.set(-0.6, 1.2, 7.6);
        _lookTarget.set(0, 0.15, 0);
      } else if (sceneIdx === 1) {
        _camTargetPos.set(0.3, 1.5, 6.8);
        _lookTarget.set(0.1, 0.25, 0);
      } else if (sceneIdx === 2) {
        _camTargetPos.set(0.15, 1.1, 6.2);
        _lookTarget.set(0.15, 0.2, 0);
      } else {
        _camTargetPos.set(-2.0, 0.85, 5.4);
        _lookTarget.set(-2.0, 0.1, 0);
      }

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 3.2, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 3.2, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 3.2, delta);
      _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _lookTarget.x, 4, delta);
      _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _lookTarget.y, 4, delta);
      camera.lookAt(_currentLook);

      phoneGroup.rotation.y = 0.25 + Math.sin(elapsed * 0.7) * 0.12;
      spyRing.rotation.x = elapsed * 1.4;
      spyRing.rotation.y = elapsed * 0.9;
      spyGroup.position.y = 0.35 + Math.sin(elapsed * 1.6) * 0.2;

      const blocked = sceneIdx >= 2;
      wallMat.opacity = THREE.MathUtils.damp(wallMat.opacity, blocked ? 0.42 : 0, 5, delta);
      firewall.position.y = THREE.MathUtils.damp(firewall.position.y, blocked ? 0.1 : 3.2, 5, delta);
      beamMat.opacity = THREE.MathUtils.damp(beamMat.opacity, blocked ? 0.04 : 0.78, 6, delta);
      tether.scale.x = blocked ? 0.2 : 1 + Math.sin(elapsed * 9) * 0.25;
    },
    dispose: () => {
      phoneTex.dispose();
    },
  };
}

// 6. REPORTING CYBER FRAUD (1930) — Rapid Response Beacon Tower & Freeze Shockwaves
function buildCommand1930Scene(scene: THREE.Scene, camera: THREE.PerspectiveCamera): BuiltThreeDScene {
  addStudioEnvironment(scene, 0xd1fae5, 0x22d3ee);
  camera.position.set(0, 2.2, 7.6);
  _currentLook.set(0, 0.4, 0);

  const root = new THREE.Group();
  scene.add(root);

  // Central 1930 Beacon Tower
  const towerGroup = new THREE.Group();
  root.add(towerGroup);

  const baseHex = new THREE.Mesh(
    new THREE.CylinderGeometry(1.1, 1.35, 0.5, 6),
    new THREE.MeshStandardMaterial({ color: 0x064e3b, metalness: 0.75, roughness: 0.25 })
  );
  baseHex.position.y = -1.75;
  const spire = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.65, 2.7, 6),
    new THREE.MeshStandardMaterial({ color: 0x0f766e, metalness: 0.8, roughness: 0.22 })
  );
  spire.position.y = -0.25;

  const badgeTex = makeLabelTexture('DIAL 1930', 'RAPID FREEZE', '#34d399', '#052e2b');
  const beaconSign = new THREE.Mesh(
    new THREE.BoxGeometry(1.45, 0.78, 0.2),
    [
      new THREE.MeshStandardMaterial({ color: 0x10b981 }),
      new THREE.MeshStandardMaterial({ color: 0x10b981 }),
      new THREE.MeshStandardMaterial({ color: 0x10b981 }),
      new THREE.MeshStandardMaterial({ color: 0x10b981 }),
      new THREE.MeshBasicMaterial({ map: badgeTex }),
      new THREE.MeshBasicMaterial({ map: badgeTex }),
    ]
  );
  beaconSign.position.y = 1.45;
  towerGroup.add(baseHex, spire, beaconSign);

  // Orbiting Freeze Shockwave Rings
  const waveMat = new THREE.MeshStandardMaterial({
    color: 0x34d399,
    emissive: 0x10b981,
    emissiveIntensity: 0.85,
    transparent: true,
    opacity: 0.75,
  });
  const waves: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1.2, 0.045, 12, 48), waveMat.clone());
    ring.rotation.x = Math.PI / 2;
    ring.position.y = -1.4;
    root.add(ring);
    waves.push(ring);
  }

  // Bank Relay Mule Nodes around perimeter (frozen when sceneIdx >= 2)
  const nodes: THREE.Mesh[] = [];
  const nodeGeo = new THREE.OctahedronGeometry(0.32, 0);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const mat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xe11d48,
      emissiveIntensity: 0.8,
      metalness: 0.65,
      roughness: 0.25,
    });
    const node = new THREE.Mesh(nodeGeo, mat);
    node.position.set(Math.cos(a) * 3.1, -0.6, Math.sin(a) * 3.1);
    root.add(node);
    nodes.push(node);
  }

  const emeraldColor = new THREE.Color(0x34d399);
  const redColor = new THREE.Color(0xf43f5e);

  return {
    update: (elapsed, delta, sceneIdx) => {
      if (sceneIdx === 0) {
        _camTargetPos.set(2.4, 2.2, 7.2);
        _lookTarget.set(0, -0.1, 0);
      } else if (sceneIdx === 1) {
        _camTargetPos.set(0, 1.5, 6.2);
        _lookTarget.set(0, 0.7, 0);
      } else if (sceneIdx === 2) {
        _camTargetPos.set(-1.6, 2.8, 6.9);
        _lookTarget.set(0, -0.3, 0);
      } else {
        _camTargetPos.set(0, 1.7, 6.4);
        _lookTarget.set(0, 0.35, 0);
      }

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 3.2, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 3.2, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 3.2, delta);
      _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _lookTarget.x, 4, delta);
      _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _lookTarget.y, 4, delta);
      camera.lookAt(_currentLook);

      beaconSign.rotation.y += delta * (sceneIdx >= 1 ? 1.1 : 0.3);

      waves.forEach((w, idx) => {
        const cycle = (elapsed * (sceneIdx >= 1 ? 0.85 : 0.35) + idx * 0.33) % 1;
        const s = 0.8 + cycle * 2.5;
        w.scale.set(s, s, 1);
        const mat = w.material as THREE.MeshStandardMaterial;
        mat.opacity = (1 - cycle) * (sceneIdx >= 1 ? 0.85 : 0.25);
      });

      const isFrozen = sceneIdx >= 2;
      nodes.forEach((n, idx) => {
        const mat = n.material as THREE.MeshStandardMaterial;
        mat.color.lerp(isFrozen ? emeraldColor : redColor, delta * 4);
        mat.emissive.lerp(isFrozen ? emeraldColor : redColor, delta * 4);
        if (!isFrozen) {
          n.rotation.y += delta * 2.8;
          n.position.y = -0.6 + Math.sin(elapsed * 3.5 + idx) * 0.35;
        } else {
          n.position.y = THREE.MathUtils.damp(n.position.y, -0.8, 5, delta);
        }
      });
    },
    dispose: () => {
      badgeTex.dispose();
    },
  };
}

export function buildThreeDSceneForTopic(
  topicId: AwarenessTopicId,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera
): BuiltThreeDScene {
  switch (topicId) {
    case 'topic-otp':
      return buildOtpVaultScene(scene, camera);
    case 'topic-links':
      return buildPhishingBridgeScene(scene, camera);
    case 'topic-upi':
      return buildUpiQrMatrixScene(scene, camera);
    case 'topic-jobs':
      return buildFakeJobTrapScene(scene, camera);
    case 'topic-screen':
      return buildScreenMirrorScene(scene, camera);
    case 'topic-1930':
    default:
      return buildCommand1930Scene(scene, camera);
  }
}
