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
    totalDurationLabel: '0:32',
    accentHex: 0x22d3ee,
    secondaryHex: 0x3b82f6,
    scenes: [
      {
        id: 'otp-1',
        durationSec: 8,
        label: { en: 'Fake Bank Call', kn: 'ನಕಲಿ ಬ್ಯಾಂಕ್ ಕರೆ', hi: 'नकली बैंक कॉल' },
        subtitle: {
          en: 'A stranger calls pretending to be your bank and demands your secret OTP to keep your account active.',
          kn: 'ಬ್ಯಾಂಕ್ ಅಧಿಕಾರಿಯಂತೆ ನಟಿಸಿ ಅಪರಿಚಿತರು ಖಾತೆ ಉಳಿಸಲು ನಿಮ್ಮ ರಹಸ್ಯ OTP ಕೇಳುತ್ತಾರೆ.',
          hi: 'एक अजनबी बैंक अधिकारी बनकर कॉल करता है और खाता चालू रखने के बहाने आपका गुप्त OTP मांगता है।',
        },
        narration: {
          en: 'A stranger calls pretending to be your bank and demands your secret O.T.P. to keep your account active.',
          kn: 'ಬ್ಯಾಂಕ್ ಅಧಿಕಾರಿಯಂತೆ ನಟಿಸಿ ಅಪರಿಚಿತರು ಖಾತೆ ಉಳಿಸಲು ನಿಮ್ಮ ರಹಸ್ಯ ಒ.ಟಿ.ಪಿ. ಕೇಳುತ್ತಾರೆ.',
          hi: 'एक अजनबी बैंक अधिकारी बनकर कॉल करता है और खाता चालू रखने के बहाने आपका गुप्त ओटीपी मांगता है।',
        },
      },
      {
        id: 'otp-2',
        durationSec: 8,
        label: { en: 'Vault Door Exposed', kn: 'ತಿಜೋರಿ ಬಾಗಿಲು ತೆರೆಯುತ್ತದೆ', hi: 'तिजोरी का दरवाज़ा खुला' },
        subtitle: {
          en: 'Sharing that six-digit OTP or PIN swings your bank vault door wide open for thieves to take your savings.',
          kn: 'ಆ ಆರು ಅಂಕಿಯ OTP ಅಥವಾ PIN ಹಂಚಿಕೊಂಡರೆ ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ತಿಜೋರಿ ಬಾಗಿಲು ಕಳ್ಳರಿಗಾಗಿ ತೆರೆದುಕೊಳ್ಳುತ್ತದೆ.',
          hi: 'यह छह अंकों वाला OTP या PIN बताते ही आपकी बैंक तिजोरी का दरवाज़ा चोरों के लिए पूरा खुल जाता है।',
        },
        narration: {
          en: 'Sharing that six-digit O.T.P. or PIN swings your bank vault door wide open for thieves to take your savings.',
          kn: 'ಆ ಆರು ಅಂಕಿಯ ಒ.ಟಿ.ಪಿ. ಅಥವಾ ಪಿನ್ ಹಂಚಿಕೊಂಡರೆ ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ತಿಜೋರಿ ಬಾಗಿಲು ಕಳ್ಳರಿಗಾಗಿ ತೆರೆದುಕೊಳ್ಳುತ್ತದೆ.',
          hi: 'यह छह अंकों वाला ओटीपी या पिन बताते ही आपकी बैंक तिजोरी का दरवाज़ा चोरों के लिए पूरा खुल जाता है।',
        },
      },
      {
        id: 'otp-3',
        durationSec: 8,
        label: { en: 'Lock With 2FA', kn: '2FA ಭದ್ರತಾ ಬೀಗ', hi: '2FA सुरक्षा लॉक' },
        subtitle: {
          en: 'Slam the vault shut using unique passwords and two-factor authentication, blocking every unauthorized attempt.',
          kn: 'ವಿಶಿಷ್ಟ ಪಾಸ್‌ವರ್ಡ್ ಮತ್ತು 2FA ಭದ್ರತೆಯಿಂದ ತಿಜೋರಿಯನ್ನು ಬಲವಾಗಿ ಲಾಕ್ ಮಾಡಿ ಪ್ರತಿಯೊಂದು ದಾಳಿಯನ್ನು ತಡೆಯಿರಿ.',
          hi: 'मज़बूत अलग पासवर्ड और टू-फैक्टर सुरक्षा से तिजोरी को कसकर बंद करें और हर हमले को रोक दें।',
        },
        narration: {
          en: 'Slam the vault shut using unique passwords and two-factor authentication, blocking every unauthorized attempt.',
          kn: 'ವಿಶಿಷ್ಟ ಪಾಸ್‌ವರ್ಡ್ ಮತ್ತು ಟು-ಫ್ಯಾಕ್ಟರ್ ಭದ್ರತೆಯಿಂದ ತಿಜೋರಿಯನ್ನು ಬಲವಾಗಿ ಲಾಕ್ ಮಾಡಿ ಪ್ರತಿಯೊಂದು ದಾಳಿಯನ್ನು ತಡೆಯಿರಿ.',
          hi: 'मज़बूत अलग पासवर्ड और टू-फैक्टर सुरक्षा से तिजोरी को कसकर बंद करें और हर हमले को रोक दें।',
        },
      },
      {
        id: 'otp-4',
        durationSec: 8,
        label: { en: 'Never Share Codes', kn: 'ಕೋಡ್ ಹಂಚಬೇಡಿ', hi: 'कोड कभी न बताएं' },
        subtitle: {
          en: 'Real banks never ask for your OTP, PIN, or password on a call—disconnect immediately and stay protected.',
          kn: 'ನಿಜವಾದ ಬ್ಯಾಂಕ್ ಕರೆಯಲ್ಲಿ ಎಂದಿಗೂ OTP, PIN ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ಕೇಳುವುದಿಲ್ಲ—ತಕ್ಷಣ ಕರೆ ಕತ್ತರಿಸಿ ಸುರಕ್ಷಿತವಾಗಿರಿ.',
          hi: 'असली बैंक कॉल पर कभी OTP, PIN या पासवर्ड नहीं पूछते—तुरंत कॉल काटें और सुरक्षित रहें।',
        },
        narration: {
          en: 'Real banks never ask for your O.T.P., PIN, or password on a call. Disconnect immediately and stay protected.',
          kn: 'ನಿಜವಾದ ಬ್ಯಾಂಕ್ ಕರೆಯಲ್ಲಿ ಎಂದಿಗೂ ಒ.ಟಿ.ಪಿ., ಪಿನ್ ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ಕೇಳುವುದಿಲ್ಲ. ತಕ್ಷಣ ಕರೆ ಕತ್ತರಿಸಿ ಸುರಕ್ಷಿತವಾಗಿರಿ.',
          hi: 'असली बैंक कॉल पर कभी ओटीपी, पिन या पासवर्ड नहीं पूछते। तुरंत कॉल काटें और सुरक्षित रहें।',
        },
      },
    ],
  },

  'topic-links': {
    topicId: 'topic-links',
    totalDurationLabel: '0:32',
    accentHex: 0x38bdf8,
    secondaryHex: 0x6366f1,
    scenes: [
      {
        id: 'links-1',
        durationSec: 8,
        label: { en: 'Deceptive Detour', kn: 'ನಕಲಿ ದಾರಿ', hi: 'नकली रास्ता' },
        subtitle: {
          en: 'Urgent KYC or parcel alerts try to steer you onto a lookalike highway leading toward a fake website.',
          kn: 'ತುರ್ತು KYC ಅಥವಾ ಪಾರ್ಸೆಲ್ ಸಂದೇಶಗಳು ನಿಮ್ಮನ್ನು ಅಸಲಿಯಂತೆ ಕಾಣುವ ನಕಲಿ ವೆಬ್‌ಸೈಟ್ ದಾರಿಗೆ ಸೆಳೆಯುತ್ತವೆ.',
          hi: 'जल्दी KYC या पार्सल वाले झूठे संदेश आपको असली जैसे दिखने वाले नकली वेबसाइट रास्ते की ओर मोड़ते हैं।',
        },
        narration: {
          en: 'Urgent K.Y.C. or parcel alerts try to steer you onto a lookalike highway leading toward a fake website.',
          kn: 'ತುರ್ತು ಕೆ.ವೈ.ಸಿ. ಅಥವಾ ಪಾರ್ಸೆಲ್ ಸಂದೇಶಗಳು ನಿಮ್ಮನ್ನು ಅಸಲಿಯಂತೆ ಕಾಣುವ ನಕಲಿ ವೆಬ್‌ಸೈಟ್ ದಾರಿಗೆ ಸೆಳೆಯುತ್ತವೆ.',
          hi: 'जल्दी केवाईसी या पार्सल वाले झूठे संदेश आपको असली जैसे दिखने वाले नकली वेबसाइट रास्ते की ओर मोड़ते हैं।',
        },
      },
      {
        id: 'links-2',
        durationSec: 8,
        label: { en: 'Phishing Trap Gate', kn: 'ಫಿಶಿಂಗ್ ಬಲೆ', hi: 'फ़िशिंग का जाल' },
        subtitle: {
          en: 'That lookalike portal hides sharp phishing hooks ready to capture your banking password the moment you submit.',
          kn: 'ಆ ನಕಲಿ ವೆಬ್ ದ್ವಾರದ ಹಿಂದೆ ನೀವು ನಮೂದಿಸುವ ಬ್ಯಾಂಕ್ ಪಾಸ್‌ವರ್ಡ್ ಕದಿಯುವ ಫಿಶಿಂಗ್ ಬಲೆ ಅಡಗಿರುತ್ತದೆ.',
          hi: 'इस नकली वेबसाइट के गेट के पीछे ऐसे फ़िशिंग जाल छिपे होते हैं जो जानकारी भरते ही आपका पासवर्ड चुरा लेते हैं।',
        },
        narration: {
          en: 'That lookalike portal hides sharp phishing hooks ready to capture your banking password the moment you submit.',
          kn: 'ಆ ನಕಲಿ ವೆಬ್ ದ್ವಾರದ ಹಿಂದೆ ನೀವು ನಮೂದಿಸುವ ಬ್ಯಾಂಕ್ ಪಾಸ್‌ವರ್ಡ್ ಕದಿಯುವ ಫಿಶಿಂಗ್ ಬಲೆ ಅಡಗಿರುತ್ತದೆ.',
          hi: 'इस नकली वेबसाइट के गेट के पीछे ऐसे फ़िशिंग जाल छिपे होते हैं जो जानकारी भरते ही आपका पासवर्ड चुरा लेते हैं।',
        },
      },
      {
        id: 'links-3',
        durationSec: 8,
        label: { en: 'Inspect Spelling', kn: 'ವಿಳಾಸ ಪರಿಶೀಲಿಸಿ', hi: 'स्पेलिंग जांचें' },
        subtitle: {
          en: 'Pause and scan the web address closely—one swapped letter or suspicious ending exposes the counterfeit site.',
          kn: 'ವೆಬ್ ವಿಳಾಸವನ್ನು ಗಮನದಿಂದ ಪರೀಕ್ಷಿಸಿ—ಒಂದೇ ಬದಲಾದ ಅಕ್ಷರ ಅಥವಾ ವಿಚಿತ್ರ ಹೆಸರು ನಕಲಿ ಸೈಟ್ ತೋರಿಸುತ್ತದೆ.',
          hi: 'रुककर वेब पते की स्पेलिंग ध्यान से जांचें—एक बदला हुआ अक्षर या अजीब नाम नकली साइट की पहचान कराता है।',
        },
        narration: {
          en: 'Pause and scan the web address closely. One swapped letter or suspicious ending exposes the counterfeit site.',
          kn: 'ವೆಬ್ ವಿಳಾಸವನ್ನು ಗಮನದಿಂದ ಪರೀಕ್ಷಿಸಿ. ಒಂದೇ ಬದಲಾದ ಅಕ್ಷರ ಅಥವಾ ವಿಚಿತ್ರ ಹೆಸರು ನಕಲಿ ಸೈಟ್ ತೋರಿಸುತ್ತದೆ.',
          hi: 'रुककर वेब पते की स्पेलिंग ध्यान से जांचें। एक बदला हुआ अक्षर या अजीब नाम नकली साइट की पहचान कराता है।',
        },
      },
      {
        id: 'links-4',
        durationSec: 8,
        label: { en: 'Verified HTTPS Bridge', kn: 'ಅಧಿಕೃತ HTTPS ದಾರಿ', hi: 'असली HTTPS पुल' },
        subtitle: {
          en: 'Take the safe bridge instead by opening your official banking app or typing the verified HTTPS address.',
          kn: 'ಸುರಕ್ಷಿತ ದಾರಿಯಲ್ಲಿ ಸಾಗಿ—ಯಾವಾಗಲೂ ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಆ್ಯಪ್ ತೆರೆಯಿರಿ ಅಥವಾ ಸರಿಯಾದ HTTPS ವಿಳಾಸ ಟೈಪ್ ಮಾಡಿ.',
          hi: 'सुरक्षित पुल चुनें—हमेशा अपना असली आधिकारिक बैंक ऐप खोलें या सही HTTPS पता खुद टाइप करें।',
        },
        narration: {
          en: 'Take the safe bridge instead by opening your official banking app or typing the verified H.T.T.P.S. address.',
          kn: 'ಸುರಕ್ಷಿತ ದಾರಿಯಲ್ಲಿ ಸಾಗಿ. ಯಾವಾಗಲೂ ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಆ್ಯಪ್ ತೆರೆಯಿರಿ ಅಥವಾ ಸರಿಯಾದ ಎಚ್.ಟಿ.ಟಿ.ಪಿ.ಎಸ್. ವಿಳಾಸ ಟೈಪ್ ಮಾಡಿ.',
          hi: 'सुरक्षित पुल चुनें। हमेशा अपना असली आधिकारिक बैंक ऐप खोलें या सही एचटीटीपीएस पता खुद टाइप करें।',
        },
      },
    ],
  },

  'topic-upi': {
    topicId: 'topic-upi',
    totalDurationLabel: '0:32',
    accentHex: 0x2dd4bf,
    secondaryHex: 0x0ea5e9,
    scenes: [
      {
        id: 'upi-1',
        durationSec: 8,
        label: { en: 'Cashback QR Bait', kn: 'ಕ್ಯಾಶ್‌ಬ್ಯಾಕ್ QR ಆಸೆ', hi: 'कैशबैक QR झांसा' },
        subtitle: {
          en: 'A buyer or stranger sends a QR code claiming you must scan it to collect a cashback reward or payment.',
          kn: 'ಹಣ ಅಥವಾ ಕ್ಯಾಶ್‌ಬ್ಯಾಕ್ ಬರಬೇಕಾದರೆ ಈ QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಎಂದು ಅಪರಿಚಿತರು ನಿಮ್ಮನ್ನು ನಂಬಿಸುತ್ತಾರೆ.',
          hi: 'कोई अजनबी या खरीदार आपसे कहता है कि कैशबैक या पेमेंट पाने के लिए बस यह QR कोड स्कैन करें।',
        },
        narration: {
          en: 'A buyer or stranger sends a Q.R. code claiming you must scan it to collect a cashback reward or payment.',
          kn: 'ಹಣ ಅಥವಾ ಕ್ಯಾಶ್‌ಬ್ಯಾಕ್ ಬರಬೇಕಾದರೆ ಈ ಕ್ಯೂ.ಆರ್. ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಎಂದು ಅಪರಿಚಿತರು ನಿಮ್ಮನ್ನು ನಂಬಿಸುತ್ತಾರೆ.',
          hi: 'कोई अजनबी या खरीदार आपसे कहता है कि कैशबैक या पेमेंट पाने के लिए बस यह क्यूआर कोड स्कैन करें।',
        },
      },
      {
        id: 'upi-2',
        durationSec: 8,
        label: { en: 'Money Flows Out', kn: 'ಹಣ ಹೊರಗೆ ಸಾಗುತ್ತದೆ', hi: 'पैसा बाहर जाता है' },
        subtitle: {
          en: 'Entering your UPI PIN sends rupees rolling out of your wallet and straight into the scammer’s account.',
          kn: 'ನೀವು UPI PIN ನಮೂದಿಸಿದ ತಕ್ಷಣ ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಹಣ ನೇರವಾಗಿ ವಂಚಕರ ಖಾತೆಗೆ ಸಾಗುತ್ತದೆ.',
          hi: 'आपका UPI PIN डालते ही पैसे आपके खाते से निकलकर सीधे ठग के वॉलेट में चले जाते हैं।',
        },
        narration: {
          en: 'Entering your U.P.I. PIN sends rupees rolling out of your wallet and straight into the scammer’s account.',
          kn: 'ನೀವು ಯು.ಪಿ.ಐ. ಪಿನ್ ನಮೂದಿಸಿದ ತಕ್ಷಣ ನಿಮ್ಮ ಖಾತೆಯಿಂದ ಹಣ ನೇರವಾಗಿ ವಂಚಕರ ಖಾತೆಗೆ ಸಾಗುತ್ತದೆ.',
          hi: 'आपका यूपीआई पिन डालते ही पैसे आपके खाते से निकलकर सीधे ठग के वॉलेट में चले जाते हैं।',
        },
      },
      {
        id: 'upi-3',
        durationSec: 8,
        label: { en: 'Verify Before PIN', kn: 'PIN ಮುನ್ನ ಪರಿಶೀಲಿಸಿ', hi: 'PIN से पहले जांचें' },
        subtitle: {
          en: 'Stop before tapping approve—always check the receiver name, exact rupee amount, and whether it says Pay.',
          kn: 'ಒಪ್ಪುವ ಮೊದಲು ನಿಲ್ಲಿರಿ—ಸ್ವೀಕರಿಸುವವರ ಹೆಸರು, ನಿಖರ ಮೊತ್ತ ಮತ್ತು ಪಾವತಿ ದಿಕ್ಕನ್ನು ತಪ್ಪದೇ ಪರಿಶೀಲಿಸಿ.',
          hi: 'स्वीकार करने से पहले रुकें—प्राप्तकर्ता का नाम, सही राशि और भुगतान संदेश ज़रूर जांचें।',
        },
        narration: {
          en: 'Stop before tapping approve. Always check the receiver name, exact rupee amount, and whether it says Pay.',
          kn: 'ಒಪ್ಪುವ ಮೊದಲು ನಿಲ್ಲಿರಿ. ಸ್ವೀಕರಿಸುವವರ ಹೆಸರು, ನಿಖರ ಮೊತ್ತ ಮತ್ತು ಪಾವತಿ ದಿಕ್ಕನ್ನು ತಪ್ಪದೇ ಪರಿಶೀಲಿಸಿ.',
          hi: 'स्वीकार करने से पहले रुकें। प्राप्तकर्ता का नाम, सही राशि और भुगतान संदेश ज़रूर जांचें।',
        },
      },
      {
        id: 'upi-4',
        durationSec: 8,
        label: { en: 'No PIN to Receive', kn: 'ಪಡೆಯಲು PIN ಬೇಕಿಲ್ಲ', hi: 'पाने के लिए PIN नहीं' },
        subtitle: {
          en: 'Your golden UPI rule: you never scan a QR code or enter your UPI PIN to receive money.',
          kn: 'ಚಿನ್ನದ ನಿಯಮ ನೆನಪಿಡಿ: ಹಣ ಪಡೆಯಲು ನಿಮಗೆ QR ಸ್ಕ್ಯಾನ್ ಅಥವಾ UPI PIN ಎಂದಿಗೂ ಬೇಕಾಗಿಲ್ಲ.',
          hi: 'सुनहरा नियम याद रखें: पैसे प्राप्त करने के लिए कभी QR कोड स्कैन करने या UPI PIN डालने की ज़रूरत नहीं होती।',
        },
        narration: {
          en: 'Your golden U.P.I. rule: you never scan a Q.R. code or enter your U.P.I. PIN to receive money.',
          kn: 'ಚಿನ್ನದ ನಿಯಮ ನೆನಪಿಡಿ: ಹಣ ಪಡೆಯಲು ನಿಮಗೆ ಕ್ಯೂ.ಆರ್. ಸ್ಕ್ಯಾನ್ ಅಥವಾ ಯು.ಪಿ.ಐ. ಪಿನ್ ಎಂದಿಗೂ ಬೇಕಾಗಿಲ್ಲ.',
          hi: 'सुनहरा नियम याद रखें: पैसे प्राप्त करने के लिए कभी क्यूआर कोड स्कैन करने या यूपीआई पिन डालने की ज़रूरत नहीं होती।',
        },
      },
    ],
  },

  'topic-jobs': {
    topicId: 'topic-jobs',
    totalDurationLabel: '0:32',
    accentHex: 0xf59e0b,
    secondaryHex: 0xa855f7,
    scenes: [
      {
        id: 'jobs-1',
        durationSec: 8,
        label: { en: 'Golden Trophy Bait', kn: 'ಬಹುಮಾನದ ಆಸೆ', hi: 'इनाम का झांसा' },
        subtitle: {
          en: 'Glittering messages dangle a golden prize or easy daily work-from-home income for liking simple posts.',
          kn: 'ಸಣ್ಣ ಆನ್‌ಲೈನ್ ಪೋಸ್ಟ್ ಲೈಕ್ ಮಾಡಿದರೆ ದಿನಕ್ಕೆ ಸಾವಿರಾರು ರೂಪಾಯಿ ಅಥವಾ ಬಹುಮಾನ ಸಿಗುತ್ತದೆ ಎಂದು ಆಸೆ ತೋರಿಸುತ್ತಾರೆ.',
          hi: 'चमकदार संदेशों में छोटे पोस्ट लाइक करने पर रोज़ भारी कमाई या बड़ा इनाम जीतने का लालच दिखाया जाता है।',
        },
        narration: {
          en: 'Glittering messages dangle a golden prize or easy daily work-from-home income for liking simple posts.',
          kn: 'ಸಣ್ಣ ಆನ್‌ಲೈನ್ ಪೋಸ್ಟ್ ಲೈಕ್ ಮಾಡಿದರೆ ದಿನಕ್ಕೆ ಸಾವಿರಾರು ರೂಪಾಯಿ ಅಥವಾ ಬಹುಮಾನ ಸಿಗುತ್ತದೆ ಎಂದು ಆಸೆ ತೋರಿಸುತ್ತಾರೆ.',
          hi: 'चमकदार संदेशों में छोटे पोस्ट लाइक करने पर रोज़ भारी कमाई या बड़ा इनाम जीतने का लालच दिखाया जाता है।',
        },
      },
      {
        id: 'jobs-2',
        durationSec: 8,
        label: { en: 'Prepaid Fee Steps', kn: 'ಮುಂಗಡ ಶುಲ್ಕದ ಮೆಟ್ಟಿಲು', hi: 'बढ़ती फीस की सीढ़ी' },
        subtitle: {
          en: 'To unlock payouts, scammers climb higher with registration charges and prepaid deposits that never return.',
          kn: 'ಹಣ ಬಿಡುಗಡೆ ಮಾಡಲು ನೋಂದಣಿ ಶುಲ್ಕ ಮತ್ತು ಪ್ರಿಪೇಯ್ಡ್ ಠೇವಣಿ ಕಟ್ಟಿ ಎನ್ನುತ್ತಾ ನಿಮ್ಮ ಹಣವನ್ನು ದೋಚುತ್ತಾರೆ.',
          hi: 'इनाम या सैलरी निकालने के नाम पर वे रजिस्ट्रेशन फीस और प्रीपेड जमा की सीढ़ी बढ़ाते जाते हैं और पैसा डूब जाता है।',
        },
        narration: {
          en: 'To unlock payouts, scammers climb higher with registration charges and prepaid deposits that never return.',
          kn: 'ಹಣ ಬಿಡುಗಡೆ ಮಾಡಲು ನೋಂದಣಿ ಶುಲ್ಕ ಮತ್ತು ಪ್ರಿಪೇಯ್ಡ್ ಠೇವಣಿ ಕಟ್ಟಿ ಎನ್ನುತ್ತಾ ನಿಮ್ಮ ಹಣವನ್ನು ದೋಚುತ್ತಾರೆ.',
          hi: 'इनाम या सैलरी निकालने के नाम पर वे रजिस्ट्रेशन फीस और प्रीपेड जमा की सीढ़ी बढ़ाते जाते हैं और पैसा डूब जाता है।',
        },
      },
      {
        id: 'jobs-3',
        durationSec: 8,
        label: { en: 'Expose Hollow Offers', kn: 'ನಕಲಿ ಆಫರ್ ಬಯಲು', hi: 'नकली ऑफ़र की जांच' },
        subtitle: {
          en: 'Scan beneath the flashy promise—real employers never charge upfront fees to interview or hire you.',
          kn: 'ಆಕರ್ಷಕ ಆಫರ್ ಹಿಂದೆ ನೋಡಿ—ನಿಜವಾದ ಕಂಪನಿಗಳು ಸಂದರ್ಶನ ಅಥವಾ ಕೆಲಸ ಕೊಡಲು ಎಂದಿಗೂ ಹಣ ಕೇಳುವುದಿಲ್ಲ.',
          hi: 'चमकदार वादों के पीछे की सच्चाई जांचें—असली कंपनियां इंटरव्यू या नौकरी देने के लिए कभी फीस नहीं मांगतीं।',
        },
        narration: {
          en: 'Scan beneath the flashy promise. Real employers never charge upfront fees to interview or hire you.',
          kn: 'ಆಕರ್ಷಕ ಆಫರ್ ಹಿಂದೆ ನೋಡಿ. ನಿಜವಾದ ಕಂಪನಿಗಳು ಸಂದರ್ಶನ ಅಥವಾ ಕೆಲಸ ಕೊಡಲು ಎಂದಿಗೂ ಹಣ ಕೇಳುವುದಿಲ್ಲ.',
          hi: 'चमकदार वादों के पीछे की सच्चाई जांचें। असली कंपनियां इंटरव्यू या नौकरी देने के लिए कभी फीस नहीं मांगतीं।',
        },
      },
      {
        id: 'jobs-4',
        durationSec: 8,
        label: { en: 'Verified Career Tower', kn: 'ಅಧಿಕೃತ ಕಂಪನಿ ಪೋರ್ಟಲ್', hi: 'असली करियर पोर्टल' },
        subtitle: {
          en: 'Apply strictly through verified official company career websites and ignore unexpected prize messages.',
          kn: 'ಯಾವಾಗಲೂ ಅಧಿಕೃತ ಕಂಪನಿ ವೃತ್ತಿ ವೆಬ್‌ಸೈಟ್‌ಗಳಿಂದ ಮಾತ್ರ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ ಮತ್ತು ಅಪರಿಚಿತ ಬಹುಮಾನಗಳನ್ನು ತಿರಸ್ಕರಿಸಿ.',
          hi: 'हमेशा सत्यापित आधिकारिक कंपनी करियर वेबसाइट से ही आवेदन करें और अनजान इनाम संदेशों से दूर रहें।',
        },
        narration: {
          en: 'Apply strictly through verified official company career websites and ignore unexpected prize messages.',
          kn: 'ಯಾವಾಗಲೂ ಅಧಿಕೃತ ಕಂಪನಿ ವೃತ್ತಿ ವೆಬ್‌ಸೈಟ್‌ಗಳಿಂದ ಮಾತ್ರ ಅರ್ಜಿ ಸಲ್ಲಿಸಿ ಮತ್ತು ಅಪರಿಚಿತ ಬಹುಮಾನಗಳನ್ನು ತಿರಸ್ಕರಿಸಿ.',
          hi: 'हमेशा सत्यापित आधिकारिक कंपनी करियर वेबसाइट से ही आवेदन करें और अनजान इनाम संदेशों से दूर रहें।',
        },
      },
    ],
  },

  'topic-screen': {
    topicId: 'topic-screen',
    totalDurationLabel: '0:32',
    accentHex: 0x818cf8,
    secondaryHex: 0x22d3ee,
    scenes: [
      {
        id: 'screen-1',
        durationSec: 8,
        label: { en: 'Spy App Request', kn: 'ರಿಮೋಟ್ ಆ್ಯಪ್ ವಿನಂತಿ', hi: 'रिमोट ऐप का झांसा' },
        subtitle: {
          en: 'A fake support caller asks you to install a remote screen-sharing app, quietly raising a hidden spy lens.',
          kn: 'ನಕಲಿ ತಾಂತ್ರಿಕ ಸಹಾಯಕರಂತೆ ಕರೆ ಮಾಡಿ ನಿಮ್ಮ ಫೋನ್‌ನಲ್ಲಿ ರಿಮೋಟ್ ಸ್ಕ್ರೀನ್ ಆ್ಯಪ್ ಹಾಕಲು ಹೇಳುತ್ತಾರೆ.',
          hi: 'एक नकली सपोर्ट कॉलर आपसे रिमोट स्क्रीन-शेयरिंग ऐप डाउनलोड कराता है और चुपके से जासूसी कैमरा जोड़ लेता है।',
        },
        narration: {
          en: 'A fake support caller asks you to install a remote screen-sharing app, quietly raising a hidden spy lens.',
          kn: 'ನಕಲಿ ತಾಂತ್ರಿಕ ಸಹಾಯಕರಂತೆ ಕರೆ ಮಾಡಿ ನಿಮ್ಮ ಫೋನ್‌ನಲ್ಲಿ ರಿಮೋಟ್ ಸ್ಕ್ರೀನ್ ಆ್ಯಪ್ ಹಾಕಲು ಹೇಳುತ್ತಾರೆ.',
          hi: 'एक नकली सपोर्ट कॉलर आपसे रिमोट स्क्रीन-शेयरिंग ऐप डाउनलोड कराता है और चुपके से जासूसी कैमरा जोड़ लेता है।',
        },
      },
      {
        id: 'screen-2',
        durationSec: 8,
        label: { en: 'Live Screen Mirror', kn: 'ಲೈವ್ ಪರದೆ ಕಳ್ಳತನ', hi: 'स्क्रीन की लाइव नकल' },
        subtitle: {
          en: 'Once linked, every banking PIN and incoming OTP mirrors live onto the scammer’s monitor across the room.',
          kn: 'ಒಮ್ಮೆ ಸಂಪರ್ಕವಾದರೆ ನಿಮ್ಮ ಫೋನ್‌ನಲ್ಲಿ ಟೈಪ್ ಮಾಡುವ ಪ್ರತಿ ಬ್ಯಾಂಕ್ PIN ಮತ್ತು OTP ಕಳ್ಳರ ಪರದೆಯ ಮೇಲೆ ಕಾಣಿಸುತ್ತದೆ.',
          hi: 'कनेक्ट होते ही आपके फोन का हर बैंक पिन और आने वाला OTP सामने ठग की स्क्रीन पर लाइव दिखने लगता है।',
        },
        narration: {
          en: 'Once linked, every banking PIN and incoming O.T.P. mirrors live onto the scammer’s monitor across the room.',
          kn: 'ಒಮ್ಮೆ ಸಂಪರ್ಕವಾದರೆ ನಿಮ್ಮ ಫೋನ್‌ನಲ್ಲಿ ಟೈಪ್ ಮಾಡುವ ಪ್ರತಿ ಬ್ಯಾಂಕ್ ಪಿನ್ ಮತ್ತು ಒ.ಟಿ.ಪಿ. ಕಳ್ಳರ ಪರದೆಯ ಮೇಲೆ ಕಾಣಿಸುತ್ತದೆ.',
          hi: 'कनेक्ट होते ही आपके फोन का हर बैंक पिन और आने वाला ओटीपी सामने ठग की स्क्रीन पर लाइव दिखने लगता है।',
        },
      },
      {
        id: 'screen-3',
        durationSec: 8,
        label: { en: 'Drop Firewall Door', kn: 'ಫೈರ್‌ವಾಲ್ ಕಡಿತ', hi: 'फ़ायरवॉल से रोकें' },
        subtitle: {
          en: 'Switch off mobile data and Wi-Fi at once—dropping a solid barrier that cuts the live spying feed black.',
          kn: 'ತಕ್ಷಣ ಮೊಬೈಲ್ ಡೇಟಾ ಮತ್ತು ವೈ-ಫೈ ಆಫ್ ಮಾಡಿ—ರಿಮೋಟ್ ಸಂಪರ್ಕವನ್ನು ತಕ್ಷಣ ಕತ್ತರಿಸಿ ಪರದೆ ರಕ್ಷಿಸಿ.',
          hi: 'तुरंत मोबाइल डेटा और वाई-फाई बंद करें—इससे सुरक्षा दीवार गिरती है और जासूसी स्क्रीन तुरंत बंद हो जाती है।',
        },
        narration: {
          en: 'Switch off mobile data and Wi-Fi at once, dropping a solid barrier that cuts the live spying feed black.',
          kn: 'ತಕ್ಷಣ ಮೊಬೈಲ್ ಡೇಟಾ ಮತ್ತು ವೈ-ಫೈ ಆಫ್ ಮಾಡಿ. ರಿಮೋಟ್ ಸಂಪರ್ಕವನ್ನು ತಕ್ಷಣ ಕತ್ತರಿಸಿ ಪರದೆ ರಕ್ಷಿಸಿ.',
          hi: 'तुरंत मोबाइल डेटा और वाई-फाई बंद करें, इससे सुरक्षा दीवार गिरती है और जासूसी स्क्रीन तुरंत बंद हो जाती है।',
        },
      },
      {
        id: 'screen-4',
        durationSec: 8,
        label: { en: 'Uninstall & Stay Safe', kn: 'ಆ್ಯಪ್ ಅಳಿಸಿ ಸುರಕ್ಷಿತವಾಗಿರಿ', hi: 'ऐप हटाएं और सुरक्षित रहें' },
        subtitle: {
          en: 'Remove unknown remote apps right away—official banks never ask for access to watch your screen.',
          kn: 'ಅಪರಿಚಿತ ರಿಮೋಟ್ ಆ್ಯಪ್ ತಕ್ಷಣ ಅಳಿಸಿ—ನಿಜವಾದ ಬ್ಯಾಂಕ್ ಎಂದಿಗೂ ನಿಮ್ಮ ಫೋನ್ ಪರದೆ ನೋಡಲು ಕೇಳುವುದಿಲ್ಲ.',
          hi: 'अनजान रिमोट ऐप तुरंत हटा दें—असली बैंक कभी आपकी स्क्रीन देखने या कंट्रोल करने की मांग नहीं करते।',
        },
        narration: {
          en: 'Remove unknown remote apps right away. Official banks never ask for access to watch your screen.',
          kn: 'ಅಪರಿಚಿತ ರಿಮೋಟ್ ಆ್ಯಪ್ ತಕ್ಷಣ ಅಳಿಸಿ. ನಿಜವಾದ ಬ್ಯಾಂಕ್ ಎಂದಿಗೂ ನಿಮ್ಮ ಫೋನ್ ಪರದೆ ನೋಡಲು ಕೇಳುವುದಿಲ್ಲ.',
          hi: 'अनजान रिमोट ऐप तुरंत हटा दें। असली बैंक कभी आपकी स्क्रीन देखने या कंट्रोल करने की मांग नहीं करते।',
        },
      },
    ],
  },

  'topic-1930': {
    topicId: 'topic-1930',
    totalDurationLabel: '0:32',
    accentHex: 0x34d399,
    secondaryHex: 0x22d3ee,
    scenes: [
      {
        id: 'report-1',
        durationSec: 8,
        label: { en: 'Golden Hour Race', kn: 'ಮೊದಲ ಗಂಟೆಯ ಓಟ', hi: 'गोल्डन आवर की दौड़' },
        subtitle: {
          en: 'After unauthorized fraud, alerts race outward across banking hubs—acting within the first hour is crucial.',
          kn: 'ವಂಚನೆ ನಡೆದ ತಕ್ಷಣ ಹಣ ಬ್ಯಾಂಕ್ ಜಾಲದಲ್ಲಿ ಸಾಗುತ್ತದೆ—ಮೊದಲ ಗಂಟೆಯೊಳಗೆ ಕ್ರಮ ಕೈಗೊಳ್ಳುವುದು ಅತಿ ಮುಖ್ಯ.',
          hi: 'धोखाधड़ी होते ही पैसा बैंकिंग नेटवर्क में आगे बढ़ता है—पहले गोल्डन आवर में तुरंत कार्रवाई बेहद ज़रूरी है।',
        },
        narration: {
          en: 'After unauthorized fraud, alerts race outward across banking hubs. Acting within the first hour is crucial.',
          kn: 'ವಂಚನೆ ನಡೆದ ತಕ್ಷಣ ಹಣ ಬ್ಯಾಂಕ್ ಜಾಲದಲ್ಲಿ ಸಾಗುತ್ತದೆ. ಮೊದಲ ಗಂಟೆಯೊಳಗೆ ಕ್ರಮ ಕೈಗೊಳ್ಳುವುದು ಅತಿ ಮುಖ್ಯ.',
          hi: 'धोखाधड़ी होते ही पैसा बैंकिंग नेटवर्क में आगे बढ़ता है। पहले गोल्डन आवर में तुरंत कार्रवाई बेहद ज़रूरी है।',
        },
      },
      {
        id: 'report-2',
        durationSec: 8,
        label: { en: 'Activate 1930 Beacon', kn: '1930 ಸಹಾಯವಾಣಿ ಕರೆ', hi: '1930 हेल्पलाइन सक्रिय' },
        subtitle: {
          en: 'Dial national cyber helpline 1930 immediately to broadcast a high-priority freeze signal across all banks.',
          kn: 'ತಕ್ಷಣ ರಾಷ್ಟ್ರೀಯ ಸೈಬರ್ ಸಹಾಯವಾಣಿ 1930 ಗೆ ಕರೆ ಮಾಡಿ ಎಲ್ಲಾ ಬ್ಯಾಂಕ್‌ಗಳಿಗೆ ತಡೆ ಸಂದೇಶ ಕಳಿಸಿ.',
          hi: 'तुरंत राष्ट्रीय साइबर हेल्पलाइन 1930 पर कॉल करें ताकि सभी बैंकों को तुरंत अलर्ट भेजा जा सके।',
        },
        narration: {
          en: 'Dial national cyber helpline 1930 immediately to broadcast a high-priority freeze signal across all banks.',
          kn: 'ತಕ್ಷಣ ರಾಷ್ಟ್ರೀಯ ಸೈಬರ್ ಸಹಾಯವಾಣಿ ೧೯೩೦ ಗೆ ಕರೆ ಮಾಡಿ ಎಲ್ಲಾ ಬ್ಯಾಂಕ್‌ಗಳಿಗೆ ತಡೆ ಸಂದೇಶ ಕಳಿಸಿ.',
          hi: 'तुरंत राष्ट्रीय साइबर हेल्पलाइन उन्नीस तीस पर कॉल करें ताकि सभी बैंकों को तुरंत अलर्ट भेजा जा सके।',
        },
      },
      {
        id: 'report-3',
        durationSec: 8,
        label: { en: 'Lock Suspect Vaults', kn: 'ಖಾತೆಗಳನ್ನು ಫ್ರೀಜ್ ಮಾಡಿ', hi: 'संदिग्ध खाते फ़्रीज़' },
        subtitle: {
          en: 'Rapid response waves overtake stolen transfers and lock suspect mule accounts before scammers withdraw funds.',
          kn: 'ವೇಗದ ತಡೆ ಅಲೆಗಳು ವಂಚಕರ ಖಾತೆಗಳನ್ನು ತಲುಪಿ ಅವರು ಹಣ ತೆಗೆಯುವ ಮೊದಲೇ ಸಂಪೂರ್ಣವಾಗಿ ಫ್ರೀಜ್ ಮಾಡುತ್ತವೆ.',
          hi: 'तेज़ सुरक्षा तरंगें ठगों द्वारा पैसा निकालने से पहले ही सभी संदिग्ध खातों को चारों ओर से लॉक कर देती हैं।',
        },
        narration: {
          en: 'Rapid response waves overtake stolen transfers and lock suspect mule accounts before scammers withdraw funds.',
          kn: 'ವೇಗದ ತಡೆ ಅಲೆಗಳು ವಂಚಕರ ಖಾತೆಗಳನ್ನು ತಲುಪಿ ಅವರು ಹಣ ತೆಗೆಯುವ ಮೊದಲೇ ಸಂಪೂರ್ಣವಾಗಿ ಫ್ರೀಜ್ ಮಾಡುತ್ತವೆ.',
          hi: 'तेज़ सुरक्षा तरंगें ठगों द्वारा पैसा निकालने से पहले ही सभी संदिग्ध खातों को चारों ओर से लॉक कर देती हैं।',
        },
      },
      {
        id: 'report-4',
        durationSec: 8,
        label: { en: 'Save UTR Case File', kn: 'UTR ಸಾಕ್ಷಿ ದಾಖಲಿಸಿ', hi: 'UTR सबूत सहेजें' },
        subtitle: {
          en: 'Save your UTR numbers and screenshots, notify your bank at once, and log the report on cybercrime.gov.in.',
          kn: 'ನಿಮ್ಮ UTR ಸಂಖ್ಯೆ ಮತ್ತು ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಉಳಿಸಿ, ಬ್ಯಾಂಕ್‌ಗೆ ತಿಳಿಸಿ ಹಾಗೂ cybercrime.gov.in ನಲ್ಲಿ ದೂರು ದಾಖಲಿಸಿ.',
          hi: 'अपना UTR नंबर और स्क्रीनशॉट सहेजें, तुरंत बैंक को बताएं और cybercrime.gov.in पर शिकायत दर्ज करें।',
        },
        narration: {
          en: 'Save your U.T.R. numbers and screenshots, notify your bank at once, and log the report on cybercrime dot gov dot in.',
          kn: 'ನಿಮ್ಮ ಯು.ಟಿ.ಆರ್. ಸಂಖ್ಯೆ ಮತ್ತು ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಉಳಿಸಿ, ಬ್ಯಾಂಕ್‌ಗೆ ತಿಳಿಸಿ ಹಾಗೂ ಸೈಬರ್ ಕ್ರೈಮ್ ಪೋರ್ಟಲ್‌ನಲ್ಲಿ ದೂರು ದಾಖಲಿಸಿ.',
          hi: 'अपना यूटीआर नंबर और स्क्रीनशॉट सहेजें, तुरंत बैंक को बताएं और साइबर क्राइम पोर्टल पर शिकायत दर्ज करें।',
        },
      },
    ],
  },
};

export interface BuiltThreeDScene {
  update: (elapsed: number, delta: number, sceneIdx: number, sceneProgress: number) => void;
  dispose: () => void;
}

// Module-scoped reusable vectors & colors to prevent per-frame GC churn
const _camTargetPos = new THREE.Vector3();
const _lookTarget = new THREE.Vector3();
const _currentLook = new THREE.Vector3(0, 0, 0);
const _dummy = new THREE.Object3D();
const _curveVec = new THREE.Vector3();
const _tmpColor = new THREE.Color();

function makeLabelTexture(
  title: string,
  subtitle: string,
  accentColor: string,
  bgHex = '#071436',
  badgeTag = 'CYBERSHIELD'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 512, 256);
    grad.addColorStop(0, bgHex);
    grad.addColorStop(1, '#020617');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 512, 256);

    ctx.fillStyle = 'rgba(255,255,255,0.03)';
    for (let y = 0; y < 256; y += 8) {
      ctx.fillRect(0, y, 512, 2);
    }

    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 6;
    ctx.strokeRect(10, 10, 492, 236);

    ctx.fillStyle = accentColor;
    ctx.fillRect(28, 26, 96, 7);
    ctx.font = 'bold 16px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(badgeTag, 478, 42);

    ctx.fillStyle = '#f8fafc';
    ctx.font = 'bold 42px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(title, 256, 134);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '600 22px system-ui, sans-serif';
    ctx.fillText(subtitle, 256, 186);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  tex.needsUpdate = true;
  return tex;
}

function makeContactShadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 128;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(64, 64, 6, 64, 64, 62);
    grad.addColorStop(0, 'rgba(2, 6, 23, 0.78)');
    grad.addColorStop(0.55, 'rgba(2, 6, 23, 0.32)');
    grad.addColorStop(1, 'rgba(2, 6, 23, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function addContactShadow(
  parent: THREE.Object3D,
  x: number,
  y: number,
  z: number,
  radius: number,
  disposables: THREE.Texture[]
): THREE.Mesh {
  const tex = makeContactShadowTexture();
  disposables.push(tex);
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(radius * 2, radius * 2),
    new THREE.MeshBasicMaterial({
      map: tex,
      transparent: true,
      depthWrite: false,
      opacity: 0.7,
    })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.set(x, y, z);
  parent.add(shadow);
  return shadow;
}

function createRoundedPanelGeometry(w: number, h: number, r: number, depth: number): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  shape.moveTo(x + r, y);
  shape.lineTo(x + w - r, y);
  shape.quadraticCurveTo(x + w, y, x + w, y + r);
  shape.lineTo(x + w, y + h - r);
  shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  shape.lineTo(x + r, y + h);
  shape.quadraticCurveTo(x, y + h, x, y + h - r);
  shape.lineTo(x, y + r);
  shape.quadraticCurveTo(x, y, x + r, y);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.035,
    bevelThickness: 0.035,
  });
  geo.center();
  return geo;
}

function createShieldCrestGeometry(scale = 1, depth = 0.14): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.92 * scale);
  shape.lineTo(0.76 * scale, 0.64 * scale);
  shape.quadraticCurveTo(0.74 * scale, -0.35 * scale, 0, -0.95 * scale);
  shape.quadraticCurveTo(-0.74 * scale, -0.35 * scale, -0.76 * scale, 0.64 * scale);
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSegments: 3,
    steps: 1,
    bevelSize: 0.04,
    bevelThickness: 0.04,
  });
  geo.center();
  return geo;
}

function createRealisticSmartphone(
  title: string,
  subtitle: string,
  accentColor: string,
  bgHex: string,
  disposables: THREE.Texture[],
  badgeTag = 'DEVICE'
): { group: THREE.Group; displayMat: THREE.MeshBasicMaterial } {
  const phone = new THREE.Group();

  const chassis = new THREE.Mesh(
    createRoundedPanelGeometry(1.48, 2.8, 0.22, 0.14),
    new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      metalness: 0.88,
      roughness: 0.2,
    })
  );
  phone.add(chassis);

  const bezel = new THREE.Mesh(
    createRoundedPanelGeometry(1.38, 2.68, 0.18, 0.02),
    new THREE.MeshStandardMaterial({
      color: 0x020617,
      metalness: 0.2,
      roughness: 0.12,
    })
  );
  bezel.position.z = 0.095;
  phone.add(bezel);

  const screenTex = makeLabelTexture(title, subtitle, accentColor, bgHex, badgeTag);
  disposables.push(screenTex);
  const displayMat = new THREE.MeshBasicMaterial({ map: screenTex });
  const display = new THREE.Mesh(new THREE.PlaneGeometry(1.26, 2.14), displayMat);
  display.position.set(0, -0.04, 0.13);
  phone.add(display);

  const speaker = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.03, 0.22, 4, 8),
    new THREE.MeshStandardMaterial({ color: 0x64748b, metalness: 0.9, roughness: 0.24 })
  );
  speaker.rotation.z = Math.PI / 2;
  speaker.position.set(0, 1.2, 0.13);
  phone.add(speaker);

  const sideBtn = new THREE.Mesh(
    new THREE.BoxGeometry(0.04, 0.34, 0.06),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.92, roughness: 0.18 })
  );
  sideBtn.position.set(0.78, 0.34, 0);
  phone.add(sideBtn);

  return { group: phone, displayMat };
}

function createRupeeCoinMesh(disposables: THREE.Texture[], scale = 1): THREE.Group {
  const coin = new THREE.Group();
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    emissive: 0xd97706,
    emissiveIntensity: 0.38,
    metalness: 0.92,
    roughness: 0.16,
  });
  const faceTex = makeLabelTexture('₹', 'INR', '#fef08a', '#92400e', 'COIN');
  disposables.push(faceTex);
  const faceMat = new THREE.MeshStandardMaterial({
    map: faceTex,
    metalness: 0.72,
    roughness: 0.25,
  });
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.42 * scale, 0.42 * scale, 0.085 * scale, 32), [
    goldMat,
    faceMat,
    faceMat,
  ]);
  disc.rotation.x = Math.PI / 2;
  const milledRim = new THREE.Mesh(new THREE.TorusGeometry(0.42 * scale, 0.042 * scale, 12, 32), goldMat);
  coin.add(disc, milledRim);
  return coin;
}

function createThreeDPadlock(
  bodyColor: number,
  emissiveColor: number,
  shackleColor: number
): THREE.Group {
  const lock = new THREE.Group();
  const body = new THREE.Mesh(
    createRoundedPanelGeometry(0.56, 0.46, 0.08, 0.16),
    new THREE.MeshStandardMaterial({
      color: bodyColor,
      emissive: emissiveColor,
      emissiveIntensity: 0.65,
      metalness: 0.8,
      roughness: 0.2,
    })
  );
  const shackle = new THREE.Mesh(
    new THREE.TorusGeometry(0.18, 0.05, 14, 28, Math.PI),
    new THREE.MeshStandardMaterial({ color: shackleColor, metalness: 0.92, roughness: 0.14 })
  );
  shackle.position.set(0, 0.22, 0);
  const keyhole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, 0.2, 12),
    new THREE.MeshStandardMaterial({ color: 0x020617, roughness: 0.5 })
  );
  keyhole.rotation.x = Math.PI / 2;
  keyhole.position.set(0, -0.02, 0.03);
  lock.add(body, shackle, keyhole);
  return lock;
}

function createAmbientStardust(scene: THREE.Scene, colorHex: number, count = 90) {
  const positions = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2 * 3.3;
    const radius = 3.2 + ((i * 23) % 100) / 18;
    positions[i * 3] = Math.cos(angle) * radius;
    positions[i * 3 + 1] = -1.2 + ((i * 31) % 100) / 19;
    positions[i * 3 + 2] = Math.sin(angle) * radius * 0.85;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const mat = new THREE.PointsMaterial({
    color: colorHex,
    size: 0.075,
    transparent: true,
    opacity: 0.65,
    depthWrite: false,
  });
  const points = new THREE.Points(geo, mat);
  scene.add(points);
  scene.userData.ambientField = points;
}

/* ============================================================================
 * 1. OTP, PIN & PASSWORD SAFETY
 *    World: Brushed-Steel Architectural Bank Vault Chamber (Midnight Navy & Gold)
 *    Story: Scam call extracts OTP -> Vault Door swings OPEN exposing gold ->
 *           2FA slams vault SHUT with 6 deadbolts + Shield locks red beam out.
 * ============================================================================ */
function buildOtpVaultScene(scene: THREE.Scene, camera: THREE.PerspectiveCamera): BuiltThreeDScene {
  scene.background = new THREE.Color(0x03081a);
  scene.fog = new THREE.FogExp2(0x03081a, 0.032);
  scene.add(new THREE.HemisphereLight(0xbae6fd, 0x091128, 1.0));
  const key = new THREE.DirectionalLight(0xfef3c7, 2.2);
  key.position.set(5, 7, 6);
  scene.add(key);
  const rim = new THREE.PointLight(0x22d3ee, 20, 26, 1.4);
  rim.position.set(-4.5, 4, -2.5);
  scene.add(rim);
  createAmbientStardust(scene, 0x38bdf8, 80);

  camera.position.set(-0.6, 1.2, 7.6);
  _currentLook.set(0, 0.1, 0);
  const textures: THREE.Texture[] = [];
  const root = new THREE.Group();
  scene.add(root);

  // Vault Chamber Architectural Floor & Curved Security Wall Ribbing
  const chamberFloor = new THREE.Mesh(
    new THREE.CylinderGeometry(7.5, 7.5, 0.3, 48),
    new THREE.MeshStandardMaterial({ color: 0x071330, metalness: 0.55, roughness: 0.42 })
  );
  chamberFloor.position.y = -2.2;
  root.add(chamberFloor);

  const floorRing = new THREE.Mesh(
    new THREE.TorusGeometry(3.5, 0.05, 12, 64),
    new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0.45 })
  );
  floorRing.rotation.x = Math.PI / 2;
  floorRing.position.y = -2.04;
  root.add(floorRing);

  for (let i = -2; i <= 2; i++) {
    const rib = new THREE.Mesh(
      createRoundedPanelGeometry(0.24, 4.8, 0.06, 0.25),
      new THREE.MeshStandardMaterial({ color: 0x0f2554, metalness: 0.72, roughness: 0.28 })
    );
    rib.position.set(i * 2.1, 0.3, -3.5);
    root.add(rib);
  }

  // LEFT: Smartphone on Steel Desk Dock + Floating "OTP 482910" Hologram Card
  const { group: phone } = createRealisticSmartphone('BANK KYC CALL', 'ASKING FOR OTP', '#fb7185', '#2a0814', textures, 'ALERT');
  phone.scale.setScalar(0.82);
  phone.position.set(-2.75, -0.32, 0.85);
  phone.rotation.y = 0.42;
  root.add(phone);
  addContactShadow(root, -2.75, -2.02, 0.85, 1.35, textures);

  const otpCardTex = makeLabelTexture('OTP: 482910', 'SECRET KEY', '#fbbf24', '#1e1b4b', 'PRIVATE');
  textures.push(otpCardTex);
  const otpCard = new THREE.Mesh(
    createRoundedPanelGeometry(1.25, 0.65, 0.08, 0.06),
    new THREE.MeshBasicMaterial({ map: otpCardTex })
  );
  otpCard.position.set(-2.35, 1.1, 1.15);
  root.add(otpCard);

  // CENTER: Realistic Hinged Safe Box (Hollow outer casing + Gold Stacks inside + Swinging Door!)
  const safeAnchor = new THREE.Group();
  safeAnchor.position.set(0.35, -0.25, -0.2);
  root.add(safeAnchor);
  addContactShadow(root, 0.35, -2.02, -0.2, 2.3, textures);

  const steelMat = new THREE.MeshStandardMaterial({ color: 0x162d61, metalness: 0.86, roughness: 0.22 });
  const darkInteriorMat = new THREE.MeshStandardMaterial({ color: 0x050b1c, metalness: 0.4, roughness: 0.7 });

  const backWall = new THREE.Mesh(new THREE.BoxGeometry(2.7, 2.9, 0.22), steelMat);
  backWall.position.z = -1.1;
  const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.9, 2.2), steelMat);
  leftWall.position.set(-1.23, 0, -0.1);
  const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.9, 2.2), steelMat);
  rightWall.position.set(1.23, 0, -0.1);
  const topWall = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.24, 2.2), steelMat);
  topWall.position.set(0, 1.33, -0.1);
  const botWall = new THREE.Mesh(new THREE.BoxGeometry(2.7, 0.24, 2.2), steelMat);
  botWall.position.set(0, -1.33, -0.1);
  const innerFloor = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 1.8), darkInteriorMat);
  innerFloor.position.set(0, -1.18, -0.1);
  safeAnchor.add(backWall, leftWall, rightWall, topWall, botWall, innerFloor);

  // Gold Ingots & Rupee Coins visible INSIDE the Safe when door opens!
  const goldMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xd97706,
    emissiveIntensity: 0.35,
    metalness: 0.92,
    roughness: 0.16,
  });
  for (let r = 0; r < 2; r++) {
    for (let c = -1; c <= 1; c++) {
      const bar = new THREE.Mesh(createRoundedPanelGeometry(0.55, 0.32, 0.06, 0.75), goldMat);
      bar.position.set(c * 0.65, -0.92 + r * 0.36, -0.2);
      safeAnchor.add(bar);
    }
  }
  const interiorCoin = createRupeeCoinMesh(textures, 0.9);
  interiorCoin.position.set(0, 0.25, -0.15);
  safeAnchor.add(interiorCoin);

  // Hinged Heavy Vault Door pivoted on right edge (x = +1.18, z = +1.0)
  const doorPivot = new THREE.Group();
  doorPivot.position.set(1.18, 0, 1.0);
  safeAnchor.add(doorPivot);

  const doorPanel = new THREE.Mesh(createRoundedPanelGeometry(2.36, 2.52, 0.14, 0.22), steelMat);
  doorPanel.position.set(-1.18, 0, 0);
  doorPivot.add(doorPanel);

  const vaultTex = makeLabelTexture('2FA VAULT', 'SAVINGS PROTECTED', '#22d3ee', '#071b3d', 'BANK SAFE');
  textures.push(vaultTex);
  const doorFace = new THREE.Mesh(new THREE.PlaneGeometry(1.65, 0.85), new THREE.MeshBasicMaterial({ map: vaultTex }));
  doorFace.position.set(-1.18, 0.62, 0.16);
  doorPivot.add(doorFace);

  const wheelGroup = new THREE.Group();
  wheelGroup.position.set(-1.18, -0.3, 0.22);
  const wheelMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.5, metalness: 0.88, roughness: 0.18 });
  wheelGroup.add(new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.05, 12, 32), wheelMat));
  for (let i = 0; i < 3; i++) {
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.028, 0.8, 8), steelMat);
    sp.rotation.z = (i * Math.PI) / 3;
    wheelGroup.add(sp);
  }
  doorPivot.add(wheelGroup);

  // 4 Steel Deadbolts sliding out of door left edge
  const bolts: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const b = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.06, 0.42, 12),
      new THREE.MeshStandardMaterial({ color: 0x67e8f9, metalness: 0.92, roughness: 0.14 })
    );
    b.rotation.z = Math.PI / 2;
    b.position.set(-2.3, -0.78 + i * 0.52, 0.02);
    doorPivot.add(b);
    bolts.push(b);
  }

  // Beveled CyberShield Crest mounted onto center when locked
  const shieldEmblem = new THREE.Mesh(
    createShieldCrestGeometry(0.68, 0.12),
    new THREE.MeshPhysicalMaterial({
      color: 0x06b6d4,
      emissive: 0x0891b2,
      emissiveIntensity: 0.65,
      metalness: 0.45,
      roughness: 0.14,
      clearcoat: 1,
    })
  );
  shieldEmblem.position.set(-1.18, -0.3, 0.34);
  shieldEmblem.scale.setScalar(0.01);
  doorPivot.add(shieldEmblem);

  // RIGHT: Shadow Red Scammer Terminal + Extraction Tractor Beam
  const scamTerminal = new THREE.Group();
  scamTerminal.position.set(3.2, -0.5, 0.7);
  scamTerminal.rotation.y = -0.48;
  root.add(scamTerminal);
  addContactShadow(root, 3.2, -2.02, 0.7, 1.15, textures);

  const termPedestal = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.58, 1.35, 16),
    new THREE.MeshStandardMaterial({ color: 0x4c0519, metalness: 0.78, roughness: 0.25 })
  );
  termPedestal.position.y = -0.82;
  const termTex = makeLabelTexture('SCAMMER BOT', 'STEALING OTP...', '#fb7185', '#2a0814', 'THREAT');
  textures.push(termTex);
  const termHead = new THREE.Mesh(
    createRoundedPanelGeometry(1.25, 0.95, 0.1, 0.18),
    new THREE.MeshStandardMaterial({ color: 0x881337, metalness: 0.8, roughness: 0.22 })
  );
  const termScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.8), new THREE.MeshBasicMaterial({ map: termTex }));
  termScreen.position.z = 0.13;
  scamTerminal.add(termPedestal, termHead, termScreen);

  const siphonCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.35, 1.1, 1.15),
    new THREE.Vector3(0.4, 1.45, 1.45),
    new THREE.Vector3(3.1, -0.35, 0.7),
  ]);
  const siphonMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.8 });
  const siphonTube = new THREE.Mesh(new THREE.TubeGeometry(siphonCurve, 32, 0.045, 10, false), siphonMat);
  root.add(siphonTube);

  const stolenOrb = new THREE.Mesh(
    new THREE.SphereGeometry(0.14, 16, 16),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  root.add(stolenOrb);

  return {
    update: (elapsed, delta, sceneIdx, sceneProgress) => {
      if (sceneIdx === 0) {
        _camTargetPos.set(-1.35, 0.95, 6.7);
        _lookTarget.set(-0.9, 0.2, 0.7);
      } else if (sceneIdx === 1) {
        _camTargetPos.set(1.3, 0.85, 6.4);
        _lookTarget.set(0.35, -0.15, 0);
      } else if (sceneIdx === 2) {
        _camTargetPos.set(0.35, 0.9, 5.9);
        _lookTarget.set(0.35, -0.2, 0.4);
      } else {
        _camTargetPos.set(Math.sin(elapsed * 0.28) * 0.65, 1.1, 7.2);
        _lookTarget.set(0.1, -0.1, 0.2);
      }

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 3.0, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 3.0, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 3.0, delta);
      _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _lookTarget.x, 3.8, delta);
      _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _lookTarget.y, 3.8, delta);
      camera.lookAt(_currentLook);

      interiorCoin.rotation.y += delta * 1.4;
      otpCard.position.y = THREE.MathUtils.damp(
        otpCard.position.y,
        sceneIdx >= 2 ? 0.55 : 1.1 + Math.sin(elapsed * 1.6) * 0.08,
        4,
        delta
      );

      // Door swings open ONLY in Scene 1 when OTP is exposed; slams firmly closed in Scene 2+
      const targetDoorAngle = sceneIdx === 1 ? 1.05 : 0.0;
      doorPivot.rotation.y = THREE.MathUtils.damp(doorPivot.rotation.y, targetDoorAngle, 3.5, delta);

      const locked = sceneIdx >= 2;
      wheelGroup.rotation.z = locked ? elapsed * -1.4 : Math.sin(elapsed) * 0.3;
      bolts.forEach((b) => {
        b.position.x = THREE.MathUtils.damp(b.position.x, locked ? -2.42 : -2.18, 5, delta);
      });

      const shScale = locked ? 1.0 : 0.01;
      shieldEmblem.scale.setScalar(THREE.MathUtils.damp(shieldEmblem.scale.x, shScale, 5, delta));

      siphonMat.opacity = THREE.MathUtils.damp(siphonMat.opacity, locked ? 0.04 : 0.78, 5, delta);
      stolenOrb.visible = !locked;
      if (!locked) {
        siphonCurve.getPointAt((elapsed * 0.55 + sceneProgress * 0.2) % 1, _curveVec);
        stolenOrb.position.copy(_curveVec);
      }

      scamTerminal.position.y = THREE.MathUtils.damp(scamTerminal.position.y, locked ? -1.15 : -0.5, 3, delta);
    },
    dispose: () => {
      textures.forEach((t) => t.dispose());
    },
  };
}

/* ============================================================================
 * 2. SUSPICIOUS LINKS & FAKE WEBSITES
 *    World: Twin Elevated Skybridge Expressways Over Deep Indigo Canyon
 *    Story: Urgent SMS sends Data Courier Shuttle toward Crimson Hook Tollbooth ->
 *           Scanner Drone exposes spoof spelling -> Switch flips to Official HTTPS Tunnel!
 * ============================================================================ */
function buildPhishingBridgeScene(scene: THREE.Scene, camera: THREE.PerspectiveCamera): BuiltThreeDScene {
  scene.background = new THREE.Color(0x04071e);
  scene.fog = new THREE.FogExp2(0x04071e, 0.036);
  scene.add(new THREE.HemisphereLight(0xc7d2fe, 0x090b24, 1.05));
  const key = new THREE.DirectionalLight(0xe0f2fe, 2.2);
  key.position.set(4, 8, 5);
  scene.add(key);
  const rim = new THREE.PointLight(0x818cf8, 22, 28, 1.4);
  rim.position.set(-4, 4, -3);
  scene.add(rim);
  createAmbientStardust(scene, 0x818cf8, 100);

  camera.position.set(0, 2.2, 8.6);
  _currentLook.set(0, 0.2, 0);
  const textures: THREE.Texture[] = [];
  const root = new THREE.Group();
  scene.add(root);

  // Deep Canyon Chasm Deck & City Data Silhouettes in background
  const canyonFloor = new THREE.Mesh(
    new THREE.PlaneGeometry(36, 36),
    new THREE.MeshStandardMaterial({ color: 0x030516, roughness: 0.8 })
  );
  canyonFloor.rotation.x = -Math.PI / 2;
  canyonFloor.position.y = -3.4;
  root.add(canyonFloor);

  for (let i = -5; i <= 5; i++) {
    const h = 2.0 + ((Math.abs(i) * 7) % 4) * 0.9;
    const pylon = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, h, 0.95),
      new THREE.MeshStandardMaterial({ color: 0x0d1238, metalness: 0.6, roughness: 0.45 })
    );
    pylon.position.set(i * 2.3, -3.4 + h / 2, -6.2);
    root.add(pylon);
  }

  // Forked Elevated Cyber-Highway Splines
  const fakeRoadCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.5, 4.4),
    new THREE.Vector3(-0.6, -0.45, 2.4),
    new THREE.Vector3(-2.3, -0.4, 0.5),
    new THREE.Vector3(-2.6, -0.45, -1.8),
  ]);
  const safeRoadCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.5, 4.4),
    new THREE.Vector3(0.45, -0.35, 2.2),
    new THREE.Vector3(2.35, -0.15, 0.5),
    new THREE.Vector3(2.55, -0.1, -2.2),
  ]);

  const fakeRoadMesh = new THREE.Mesh(
    new THREE.TubeGeometry(fakeRoadCurve, 36, 0.24, 8, false),
    new THREE.MeshStandardMaterial({ color: 0x450a0a, emissive: 0x991b1b, emissiveIntensity: 0.35, metalness: 0.65, roughness: 0.3 })
  );
  const safeRoadMesh = new THREE.Mesh(
    new THREE.TubeGeometry(safeRoadCurve, 36, 0.24, 8, false),
    new THREE.MeshStandardMaterial({ color: 0x0c4a6e, emissive: 0x0ea5e9, emissiveIntensity: 0.45, metalness: 0.72, roughness: 0.22 })
  );
  root.add(fakeRoadMesh, safeRoadMesh);

  // LEFT: Deceptive Phishing Tollbooth Gate + Drop-Down Barbed Steel Hooks
  const fakeGate = new THREE.Group();
  fakeGate.position.set(-2.35, -0.35, 0.2);
  root.add(fakeGate);
  const fakePillarMat = new THREE.MeshStandardMaterial({ color: 0x7f1d1d, emissive: 0xef4444, emissiveIntensity: 0.4, metalness: 0.72, roughness: 0.28 });
  const fpL = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 2.4, 16), fakePillarMat);
  fpL.position.set(-1.05, 1.0, 0);
  const fpR = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 2.4, 16), fakePillarMat);
  fpR.position.set(1.05, 1.0, 0);
  const fakeSignTex = makeLabelTexture('bank-kcy.xyz', 'TYPO PHISH TRAP', '#fb7185', '#2a0814', 'FAKE URL');
  textures.push(fakeSignTex);
  const fakeBanner = new THREE.Mesh(
    createRoundedPanelGeometry(2.45, 0.82, 0.08, 0.2),
    fakePillarMat
  );
  fakeBanner.position.set(0, 2.15, 0);
  const fakeBannerFace = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 0.68), new THREE.MeshBasicMaterial({ map: fakeSignTex }));
  fakeBannerFace.position.set(0, 2.15, 0.14);
  fakeGate.add(fpL, fpR, fakeBanner, fakeBannerFace);

  const hookGroup = new THREE.Group();
  const hookMat = new THREE.MeshStandardMaterial({ color: 0xfda4af, metalness: 0.92, roughness: 0.15 });
  const hookCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.55, 0),
    new THREE.Vector3(0, 0.08, 0),
    new THREE.Vector3(0.08, -0.18, 0),
    new THREE.Vector3(0.28, -0.14, 0),
  ]);
  const hookGeo = new THREE.TubeGeometry(hookCurve, 20, 0.045, 10, false);
  for (let i = -1; i <= 1; i++) {
    const h = new THREE.Mesh(hookGeo, hookMat);
    h.position.set(i * 0.58, 1.45, 0.15);
    hookGroup.add(h);
  }
  fakeGate.add(hookGroup);

  // RIGHT: Verified Official HTTPS Tunnel Arch + Oversized 3D Emerald Padlock
  const safeGate = new THREE.Group();
  safeGate.position.set(2.4, -0.15, 0.2);
  root.add(safeGate);
  const safePillarMat = new THREE.MeshStandardMaterial({ color: 0x0c4a6e, emissive: 0x06b6d4, emissiveIntensity: 0.45, metalness: 0.8, roughness: 0.2 });
  const spL = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 2.4, 16), safePillarMat);
  spL.position.set(-1.05, 1.0, 0);
  const spR = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.19, 2.4, 16), safePillarMat);
  spR.position.set(1.05, 1.0, 0);
  const safeSignTex = makeLabelTexture('officialbank.in', 'HTTPS VERIFIED', '#34d399', '#052e2b', 'SECURE');
  textures.push(safeSignTex);
  const safeBanner = new THREE.Mesh(createRoundedPanelGeometry(2.45, 0.82, 0.08, 0.2), safePillarMat);
  safeBanner.position.set(0, 2.15, 0);
  const safeBannerFace = new THREE.Mesh(new THREE.PlaneGeometry(2.25, 0.68), new THREE.MeshBasicMaterial({ map: safeSignTex }));
  safeBannerFace.position.set(0, 2.15, 0.14);
  const bigPadlock = createThreeDPadlock(0x10b981, 0x059669, 0xa7f3d0);
  bigPadlock.position.set(0, 2.95, 0.05);
  safeGate.add(spL, spR, safeBanner, safeBannerFace, bigPadlock);

  // Animated 3D Data Courier Shuttle (3-part capsule craft)
  const shuttle = new THREE.Group();
  const hull = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.24, 0.42, 8, 16),
    new THREE.MeshPhysicalMaterial({ color: 0x38bdf8, emissive: 0x0284c7, emissiveIntensity: 0.6, metalness: 0.6, roughness: 0.18, clearcoat: 1 })
  );
  hull.rotation.x = Math.PI / 2;
  const ringFin = new THREE.Mesh(
    new THREE.TorusGeometry(0.32, 0.04, 10, 24),
    new THREE.MeshStandardMaterial({ color: 0x22d3ee, emissive: 0x06b6d4, emissiveIntensity: 0.85 })
  );
  shuttle.add(hull, ringFin);
  root.add(shuttle);

  // Sweeping Cyan URL Magnifier Scanner Beam (Scene 2)
  const scanMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0, side: THREE.DoubleSide });
  const scanBar = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.16), scanMat);
  scanBar.position.set(-2.35, 1.8, 0.45);
  root.add(scanBar);

  return {
    update: (elapsed, delta, sceneIdx, sceneProgress) => {
      if (sceneIdx === 0) {
        _camTargetPos.set(0, 2.3, 8.6);
        _lookTarget.set(0, 0.35, 0.6);
      } else if (sceneIdx === 1) {
        _camTargetPos.set(-2.2, 1.85, 5.4);
        _lookTarget.set(-2.35, 1.15, 0.2);
      } else if (sceneIdx === 2) {
        _camTargetPos.set(-1.3, 2.0, 5.7);
        _lookTarget.set(-2.35, 1.65, 0.2);
      } else {
        _camTargetPos.set(2.35, 1.7, 5.6);
        _lookTarget.set(2.4, 1.25, 0.2);
      }

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 3.0, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 3.0, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 3.0, delta);
      _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _lookTarget.x, 3.8, delta);
      _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _lookTarget.y, 3.8, delta);
      camera.lookAt(_currentLook);

      hookGroup.position.y = THREE.MathUtils.damp(hookGroup.position.y, sceneIdx === 1 ? -0.35 : 0.1, 4, delta);
      scanMat.opacity = THREE.MathUtils.damp(scanMat.opacity, sceneIdx === 2 ? 0.85 : 0, 5, delta);
      scanBar.position.y = 1.8 + Math.sin(elapsed * 2.5) * 0.45;
      bigPadlock.rotation.y = Math.sin(elapsed * 0.8) * 0.22;

      if (sceneIdx === 0) {
        fakeRoadCurve.getPointAt(sceneProgress * 0.38, _curveVec);
      } else if (sceneIdx === 1) {
        fakeRoadCurve.getPointAt(0.38 + sceneProgress * 0.25, _curveVec);
      } else if (sceneIdx === 2) {
        // Shuttle reverses gently off dangerous fork back toward center switch
        fakeRoadCurve.getPointAt(0.63 * (1 - sceneProgress * 0.85), _curveVec);
      } else {
        safeRoadCurve.getPointAt(0.15 + sceneProgress * 0.85, _curveVec);
      }
      shuttle.position.copy(_curveVec).add(new THREE.Vector3(0, 0.38, 0));
      ringFin.rotation.z += delta * 2.0;
    },
    dispose: () => {
      textures.forEach((t) => t.dispose());
    },
  };
}

/* ============================================================================
 * 3. UPI & QR CODE SCAMS
 *    World: Warm Slate-Emerald Merchant Fintech Counter & Rupee Conveyor Track
 *    Story: Glowing cashback QR standee scanned -> Typing PIN sends Gold Rupee
 *           coins OUT into Scammer Bin -> Pause to verify -> NO PIN TO RECEIVE!
 * ============================================================================ */
function buildUpiQrMatrixScene(scene: THREE.Scene, camera: THREE.PerspectiveCamera): BuiltThreeDScene {
  scene.background = new THREE.Color(0x04151c);
  scene.fog = new THREE.FogExp2(0x04151c, 0.035);
  scene.add(new THREE.HemisphereLight(0x99f6e4, 0x062028, 1.05));
  const key = new THREE.DirectionalLight(0xfef3c7, 2.25);
  key.position.set(4.5, 7.5, 5.5);
  scene.add(key);
  const rim = new THREE.PointLight(0x2dd4bf, 20, 26, 1.4);
  rim.position.set(-4, 3.5, -2.5);
  scene.add(rim);
  createAmbientStardust(scene, 0x2dd4bf, 75);

  camera.position.set(0.3, 2.3, 7.2);
  _currentLook.set(0, 0.2, 0);
  const textures: THREE.Texture[] = [];
  const root = new THREE.Group();
  scene.add(root);

  // Sleek Merchant Counter Tabletop Slab
  const counterTop = new THREE.Mesh(
    createRoundedPanelGeometry(9.6, 5.4, 0.35, 0.36),
    new THREE.MeshStandardMaterial({ color: 0x0b2530, metalness: 0.45, roughness: 0.38 })
  );
  counterTop.rotation.x = -Math.PI / 2;
  counterTop.position.y = -1.35;
  root.add(counterTop);

  // LEFT: Customer's Smartphone on Counter Charging Stand
  const { group: custPhone } = createRealisticSmartphone('PAY ₹5,000?', 'VERIFY RECIPIENT', '#2dd4bf', '#052e2b', textures, 'UPI APP');
  custPhone.scale.setScalar(0.76);
  custPhone.position.set(-2.55, 0.05, 0.55);
  custPhone.rotation.set(-0.22, 0.42, 0);
  root.add(custPhone);
  addContactShadow(root, -2.55, -1.14, 0.55, 1.25, textures);

  // CENTER: Tilted 3D Merchant QR Standee with Dynamic 9x9 InstancedMesh Blocks
  const qrStandee = new THREE.Group();
  qrStandee.position.set(0, -0.35, -0.2);
  qrStandee.rotation.x = 0.38;
  root.add(qrStandee);
  addContactShadow(root, 0, -1.14, -0.2, 1.7, textures);

  const standBacking = new THREE.Mesh(
    createRoundedPanelGeometry(2.65, 2.85, 0.2, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x0f3b4c, metalness: 0.72, roughness: 0.25 })
  );
  qrStandee.add(standBacking);

  const gridN = 9;
  const qrInstanced = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.2, 0.2, 0.24),
    new THREE.MeshStandardMaterial({ color: 0x2dd4bf, metalness: 0.45, roughness: 0.25 }),
    gridN * gridN
  );
  qrInstanced.frustumCulled = false;

  const qrCells: { x: number; y: number; isCorner: boolean; active: boolean }[] = [];
  for (let r = 0; r < gridN; r++) {
    for (let c = 0; c < gridN; c++) {
      const corner = (r < 3 && c < 3) || (r < 3 && c >= gridN - 3) || (r >= gridN - 3 && c < 3);
      qrCells.push({
        x: (c - (gridN - 1) / 2) * 0.24,
        y: (r - (gridN - 1) / 2) * 0.24,
        isCorner: corner,
        active: corner || (r * 5 + c * 7) % 3 !== 0,
      });
    }
  }
  const cTeal = new THREE.Color(0x2dd4bf);
  const cRed = new THREE.Color(0xf43f5e);
  const cEmerald = new THREE.Color(0x34d399);
  qrStandee.add(qrInstanced);

  // RIGHT: Scammer Collection Bin (highlights in Scene 1 when PIN triggers outbound transfer)
  const scamBin = new THREE.Group();
  scamBin.position.set(2.7, -0.2, 0.35);
  scamBin.rotation.y = -0.38;
  root.add(scamBin);
  addContactShadow(root, 2.7, -1.14, 0.35, 1.2, textures);

  const binTex = makeLabelTexture('SCAM WALLET', 'MONEY STOLEN', '#fb7185', '#2a0814', 'ATTACKER');
  textures.push(binTex);
  const binBox = new THREE.Mesh(
    createRoundedPanelGeometry(1.55, 1.55, 0.14, 0.9),
    new THREE.MeshStandardMaterial({ color: 0x4c0519, metalness: 0.72, roughness: 0.28 })
  );
  const binLabel = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 0.8), new THREE.MeshBasicMaterial({ map: binTex }));
  binLabel.position.z = 0.52;
  scamBin.add(binBox, binLabel);

  // Conveyor Rail connecting Customer Phone -> Scammer Bin + 4 Flowing Rupee Coins!
  const conveyorCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-2.35, -0.75, 1.0),
    new THREE.Vector3(0, -0.55, 1.25),
    new THREE.Vector3(2.45, -0.75, 0.85),
  ]);
  const railMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.35 });
  const railMesh = new THREE.Mesh(new THREE.TubeGeometry(conveyorCurve, 32, 0.045, 10, false), railMat);
  root.add(railMesh);

  const coins: THREE.Group[] = [];
  for (let i = 0; i < 4; i++) {
    const c = createRupeeCoinMesh(textures, 0.78);
    root.add(c);
    coins.push(c);
  }

  // Holographic Floating Rule Board ("NO PIN TO RECEIVE")
  const ruleTex = makeLabelTexture('NO PIN TO RECEIVE', 'PIN ONLY SENDS PAY', '#34d399', '#052e2b', 'RULE');
  textures.push(ruleTex);
  const ruleMat = new THREE.MeshBasicMaterial({ map: ruleTex, transparent: true, opacity: 0 });
  const ruleBoard = new THREE.Mesh(new THREE.PlaneGeometry(3.1, 1.35), ruleMat);
  ruleBoard.position.set(0, 1.9, -0.4);
  root.add(ruleBoard);

  return {
    update: (elapsed, delta, sceneIdx) => {
      if (sceneIdx === 0) {
        _camTargetPos.set(-0.5, 1.85, 6.6);
        _lookTarget.set(-0.6, 0.0, 0.2);
      } else if (sceneIdx === 1) {
        _camTargetPos.set(0.25, 1.65, 6.7);
        _lookTarget.set(0.35, -0.25, 0.7);
      } else if (sceneIdx === 2) {
        _camTargetPos.set(-2.25, 1.05, 4.9);
        _lookTarget.set(-2.5, 0.05, 0.5);
      } else {
        _camTargetPos.set(0, 1.55, 6.6);
        _lookTarget.set(0, 0.75, -0.1);
      }

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 3.0, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 3.0, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 3.0, delta);
      _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _lookTarget.x, 3.8, delta);
      _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _lookTarget.y, 3.8, delta);
      camera.lookAt(_currentLook);

      const tint = sceneIdx === 1 ? cRed : sceneIdx === 3 ? cEmerald : cTeal;
      qrCells.forEach((cell, i) => {
        const pulse = cell.active ? 0.8 + Math.sin(elapsed * 2.2 + cell.x * 2 + cell.y * 2) * 0.25 : 0.1;
        _dummy.position.set(cell.x, cell.y, 0.14 + pulse * 0.08);
        _dummy.scale.set(1, 1, pulse);
        _dummy.updateMatrix();
        qrInstanced.setMatrixAt(i, _dummy.matrix);
        qrInstanced.setColorAt(i, cell.isCorner ? cTeal : tint);
      });
      qrInstanced.instanceMatrix.needsUpdate = true;
      if (qrInstanced.instanceColor) qrInstanced.instanceColor.needsUpdate = true;

      railMat.opacity = THREE.MathUtils.damp(railMat.opacity, sceneIdx === 1 ? 0.9 : 0.12, 5, delta);
      scamBin.scale.setScalar(THREE.MathUtils.damp(scamBin.scale.x, sceneIdx >= 3 ? 0.01 : 1, 4, delta));
      ruleMat.opacity = THREE.MathUtils.damp(ruleMat.opacity, sceneIdx === 3 ? 0.98 : 0, 5, delta);

      coins.forEach((coin, idx) => {
        coin.rotation.y += delta * 2.0;
        if (sceneIdx === 1) {
          // Coins physically leave customer phone toward scammer wallet!
          const t = (elapsed * 0.45 + idx * 0.25) % 1;
          conveyorCurve.getPointAt(t, _curveVec);
          coin.position.copy(_curveVec).add(new THREE.Vector3(0, 0.35 + Math.sin(t * Math.PI) * 0.35, 0));
        } else {
          // Coins return safely near customer phone
          coin.position.x = THREE.MathUtils.damp(coin.position.x, -2.55 + (idx - 1.5) * 0.35, 4, delta);
          coin.position.y = THREE.MathUtils.damp(coin.position.y, -0.82 + Math.sin(elapsed * 1.8 + idx) * 0.06, 4, delta);
          coin.position.z = THREE.MathUtils.damp(coin.position.z, 1.35, 4, delta);
        }
      });
    },
    dispose: () => {
      textures.forEach((t) => t.dispose());
    },
  };
}

/* ============================================================================
 * 4. FAKE JOB OFFERS & REWARDS
 *    World: Royal Plum & Amber Stage — Left Deposit Staircase vs Right Glass Career Tower
 *    Story: Golden Trophy lures victims -> Prepaid Deposit Steps rise into locked wall ->
 *           X-Ray scan exposes hollow scam -> Glass Corporate HQ welcomes ₹0 fee applicants!
 * ============================================================================ */
function buildFakeJobTrapScene(scene: THREE.Scene, camera: THREE.PerspectiveCamera): BuiltThreeDScene {
  scene.background = new THREE.Color(0x0c061f);
  scene.fog = new THREE.FogExp2(0x0c061f, 0.032);
  scene.add(new THREE.HemisphereLight(0xfef3c7, 0x160933, 1.05));
  const key = new THREE.DirectionalLight(0xfde68a, 2.3);
  key.position.set(5, 8, 5);
  scene.add(key);
  const rim = new THREE.PointLight(0xa855f7, 22, 28, 1.4);
  rim.position.set(-4.5, 4, -2);
  scene.add(rim);
  createAmbientStardust(scene, 0xfbbf24, 85);

  camera.position.set(-1.3, 1.5, 6.8);
  _currentLook.set(-1.2, 0.4, 0);
  const textures: THREE.Texture[] = [];
  const root = new THREE.Group();
  scene.add(root);

  // Polished Exhibition Stage Floor
  const stageFloor = new THREE.Mesh(
    new THREE.CircleGeometry(10, 48),
    new THREE.MeshStandardMaterial({ color: 0x140a30, metalness: 0.42, roughness: 0.45 })
  );
  stageFloor.rotation.x = -Math.PI / 2;
  stageFloor.position.y = -2.0;
  root.add(stageFloor);

  // LEFT: Escalating Prepaid Fee Staircase + Sculpted Gold Bait Trophy
  const trapGroup = new THREE.Group();
  trapGroup.position.set(-1.75, -1.9, 0);
  root.add(trapGroup);
  addContactShadow(root, -1.75, -1.96, 0, 2.1, textures);

  const stepColors = [0x3b82f6, 0x6366f1, 0xa855f7, 0xf43f5e];
  const steps: THREE.Mesh[] = [];
  const stepMats: THREE.MeshStandardMaterial[] = [];
  for (let i = 0; i < 4; i++) {
    const w = 2.4 - i * 0.42;
    const mat = new THREE.MeshStandardMaterial({
      color: stepColors[i],
      emissive: stepColors[i],
      emissiveIntensity: 0.28,
      metalness: 0.6,
      roughness: 0.28,
    });
    const st = new THREE.Mesh(createRoundedPanelGeometry(w, w, 0.12, 0.36), mat);
    st.rotation.x = Math.PI / 2;
    st.position.y = 0.2 + i * 0.48;
    trapGroup.add(st);
    steps.push(st);
    stepMats.push(mat);
  }

  // LatheGeometry Golden Chalice Trophy
  const trophyMat = new THREE.MeshStandardMaterial({
    color: 0xfacc15,
    emissive: 0xd97706,
    emissiveIntensity: 0.45,
    metalness: 0.94,
    roughness: 0.14,
  });
  const chaliceProfile = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.34, 0.0),
    new THREE.Vector2(0.28, 0.12),
    new THREE.Vector2(0.11, 0.28),
    new THREE.Vector2(0.14, 0.46),
    new THREE.Vector2(0.48, 0.72),
    new THREE.Vector2(0.52, 0.98),
    new THREE.Vector2(0.42, 0.98),
    new THREE.Vector2(0.35, 0.7),
    new THREE.Vector2(0.0, 0.56),
  ];
  const trophyGroup = new THREE.Group();
  const chalice = new THREE.Mesh(new THREE.LatheGeometry(chaliceProfile, 28), trophyMat);
  chalice.position.y = -0.35;
  const trophyRing = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.04, 12, 32), trophyMat);
  trophyRing.rotation.x = Math.PI / 2;
  trophyRing.position.y = 0.32;
  trophyGroup.add(chalice, trophyRing);
  trophyGroup.position.set(-1.75, 0.85, 0);
  root.add(trophyGroup);

  const baitSignTex = makeLabelTexture('WIN ₹5,000/DAY', 'PAY FEE FIRST!', '#fbbf24', '#2e1065', 'FAKE LURE');
  textures.push(baitSignTex);
  const baitSign = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 0.88), new THREE.MeshBasicMaterial({ map: baitSignTex }));
  baitSign.position.set(-1.75, 2.05, 0.35);
  root.add(baitSign);

  // RIGHT: Modern Glass & Titanium Corporate Career HQ Tower
  const tower = new THREE.Group();
  tower.position.set(2.15, -1.9, 0);
  root.add(tower);
  addContactShadow(root, 2.15, -1.96, 0, 1.85, textures);

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x0c4a6e,
    emissive: 0x0284c7,
    emissiveIntensity: 0.35,
    metalness: 0.25,
    roughness: 0.12,
    clearcoat: 1.0,
  });
  const towerFrameMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.88, roughness: 0.18 });
  for (let floorIdx = 0; floorIdx < 4; floorIdx++) {
    const core = new THREE.Mesh(createRoundedPanelGeometry(1.75 - floorIdx * 0.12, 1.5 - floorIdx * 0.1, 0.12, 0.65), glassMat);
    core.rotation.x = Math.PI / 2;
    core.position.y = 0.35 + floorIdx * 0.72;
    const collar = new THREE.Mesh(createRoundedPanelGeometry(1.88 - floorIdx * 0.12, 1.62 - floorIdx * 0.1, 0.14, 0.08), towerFrameMat);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = 0.68 + floorIdx * 0.72;
    tower.add(core, collar);
  }

  const careerTex = makeLabelTexture('OFFICIAL CAREERS', '₹0 JOINING FEE', '#34d399', '#052e2b', 'VERIFIED HQ');
  textures.push(careerTex);
  const careerDisplay = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.98), new THREE.MeshBasicMaterial({ map: careerTex }));
  careerDisplay.position.set(2.15, 1.65, 0.45);
  root.add(careerDisplay);

  // Cyan X-Ray Verification Scanner Bar (Scene 2)
  const xrayMat = new THREE.MeshBasicMaterial({ color: 0x22d3ee, transparent: true, opacity: 0, side: THREE.DoubleSide });
  const xrayPlane = new THREE.Mesh(new THREE.PlaneGeometry(2.8, 0.18), xrayMat);
  xrayPlane.position.set(-1.75, 0.3, 1.0);
  root.add(xrayPlane);

  return {
    update: (elapsed, delta, sceneIdx) => {
      if (sceneIdx === 0) {
        _camTargetPos.set(-1.6, 1.45, 6.2);
        _lookTarget.set(-1.75, 0.7, 0);
      } else if (sceneIdx === 1) {
        _camTargetPos.set(-2.35, 0.95, 6.3);
        _lookTarget.set(-1.75, -0.35, 0);
      } else if (sceneIdx === 2) {
        _camTargetPos.set(0.15, 1.35, 7.6);
        _lookTarget.set(0.1, 0.15, 0);
      } else {
        _camTargetPos.set(2.1, 1.25, 5.7);
        _lookTarget.set(2.15, 0.3, 0.1);
      }

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 3.0, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 3.0, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 3.0, delta);
      _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _lookTarget.x, 3.8, delta);
      _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _lookTarget.y, 3.8, delta);
      camera.lookAt(_currentLook);

      trophyGroup.rotation.y += delta * 1.3;
      trophyGroup.position.y = THREE.MathUtils.damp(
        trophyGroup.position.y,
        sceneIdx >= 2 ? 0.55 : 0.85 + Math.sin(elapsed * 1.8) * 0.1,
        4,
        delta
      );

      // In Scene 1, prepaid steps separate upward cleanly showing escalating deposits
      steps.forEach((st, i) => {
        const extraLift = sceneIdx === 1 ? i * 0.24 : 0;
        st.position.y = THREE.MathUtils.damp(st.position.y, 0.2 + i * 0.48 + extraLift, 4, delta);
        stepMats[i].wireframe = sceneIdx >= 2;
      });
      trophyMat.wireframe = sceneIdx >= 2;

      xrayMat.opacity = THREE.MathUtils.damp(xrayMat.opacity, sceneIdx === 2 ? 0.85 : 0, 5, delta);
      xrayPlane.position.y = 0.2 + Math.sin(elapsed * 2.4) * 1.15;
    },
    dispose: () => {
      textures.forEach((t) => t.dispose());
    },
  };
}

/* ============================================================================
 * 5. SCREEN-SHARING SCAMS
 *    World: Slate-Violet Cyber Lab + Dual Displays + Spy Periscope + Titanium Blast Door
 *    Story: Spy Periscope rises -> Victim's PIN & OTP orb copies live to Scammer Mirror ->
 *           Heavy Firewall Blast Door drops down track & blacks out spy screen!
 * ============================================================================ */
function buildScreenMirrorScene(scene: THREE.Scene, camera: THREE.PerspectiveCamera): BuiltThreeDScene {
  scene.background = new THREE.Color(0x060921);
  scene.fog = new THREE.FogExp2(0x060921, 0.035);
  scene.add(new THREE.HemisphereLight(0xc7d2fe, 0x090d24, 1.0));
  const key = new THREE.DirectionalLight(0xe0f2fe, 2.2);
  key.position.set(4, 7, 6);
  scene.add(key);
  const rim = new THREE.PointLight(0x22d3ee, 18, 26, 1.4);
  rim.position.set(-4, 3.5, -2.5);
  scene.add(rim);
  createAmbientStardust(scene, 0x818cf8, 80);

  camera.position.set(0, 1.4, 7.6);
  _currentLook.set(0, 0.1, 0);
  const textures: THREE.Texture[] = [];
  const root = new THREE.Group();
  scene.add(root);

  // Cyber Lab Floor with Recessed Blast-Door Center Channel
  const leftFloor = new THREE.Mesh(
    new THREE.BoxGeometry(6.2, 0.24, 8),
    new THREE.MeshStandardMaterial({ color: 0x0b1233, metalness: 0.45, roughness: 0.45 })
  );
  leftFloor.position.set(-3.4, -2.0, 0);
  const rightFloor = new THREE.Mesh(
    new THREE.BoxGeometry(6.2, 0.24, 8),
    new THREE.MeshStandardMaterial({ color: 0x0b1233, metalness: 0.45, roughness: 0.45 })
  );
  rightFloor.position.set(3.4, -2.0, 0);
  root.add(leftFloor, rightFloor);

  // LEFT: Victim Smartphone displaying Bank PIN & OTP
  const { group: victimPhone } = createRealisticSmartphone('BANK PIN + OTP', 'PRIVATE DATA', '#22d3ee', '#071b3d', textures, 'YOUR PHONE');
  victimPhone.position.set(-2.35, -0.05, 0.15);
  victimPhone.rotation.y = 0.28;
  root.add(victimPhone);
  addContactShadow(root, -2.35, -1.86, 0.15, 1.35, textures);

  // RIGHT: Attacker Surveillance Periscope + Mirrored Stolen Screen
  const spyMonitorGroup = new THREE.Group();
  spyMonitorGroup.position.set(2.35, 0.05, 0.15);
  spyMonitorGroup.rotation.y = -0.28;
  root.add(spyMonitorGroup);
  addContactShadow(root, 2.35, -1.86, 0.15, 1.45, textures);

  const monitorFrame = new THREE.Mesh(
    createRoundedPanelGeometry(2.15, 1.45, 0.12, 0.18),
    new THREE.MeshStandardMaterial({ color: 0x4c0519, metalness: 0.8, roughness: 0.24 })
  );
  const activeMirrorTex = makeLabelTexture('LIVE MIRROR', 'OTP: 7391 COPIED!', '#fb7185', '#2a0814', 'SPY FEED');
  const blockedMirrorTex = makeLabelTexture('NO SIGNAL', 'ACCESS SEVERED', '#34d399', '#052e2b', 'OFFLINE');
  textures.push(activeMirrorTex, blockedMirrorTex);
  const mirrorScreenMat = new THREE.MeshBasicMaterial({ map: activeMirrorTex });
  const mirrorScreen = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.2), mirrorScreenMat);
  mirrorScreen.position.z = 0.12;

  const periscopeMast = new THREE.Group();
  periscopeMast.position.set(0, 1.15, -0.1);
  const mastPole = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.14, 1.1, 14),
    new THREE.MeshStandardMaterial({ color: 0x881337, metalness: 0.85, roughness: 0.22 })
  );
  const spyEye = new THREE.Mesh(
    new THREE.SphereGeometry(0.24, 18, 18),
    new THREE.MeshStandardMaterial({ color: 0xf43f5e, emissive: 0xe11d48, emissiveIntensity: 0.9 })
  );
  spyEye.position.y = 0.52;
  periscopeMast.add(mastPole, spyEye);
  spyMonitorGroup.add(monitorFrame, mirrorScreen, periscopeMast);

  // Live Optical Spying Cable + Stolen Data Pulses
  const spyCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-1.5, 0.15, 0.2),
    new THREE.Vector3(0, 0.55, 0.35),
    new THREE.Vector3(1.35, 0.15, 0.2),
  ]);
  const cableMat = new THREE.MeshBasicMaterial({ color: 0xf43f5e, transparent: true, opacity: 0.82 });
  const spyCable = new THREE.Mesh(new THREE.TubeGeometry(spyCurve, 32, 0.05, 10, false), cableMat);
  root.add(spyCable);

  const pulseOrb = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 16), new THREE.MeshBasicMaterial({ color: 0xfda4af }));
  root.add(pulseOrb);

  // CENTER: Retractable Beveled Titanium & Glass Firewall Blast Door (slides down center track!)
  const blastDoor = new THREE.Group();
  blastDoor.position.set(0, 3.8, 0.1);
  root.add(blastDoor);

  const doorGlass = new THREE.Mesh(
    createRoundedPanelGeometry(0.18, 3.4, 0.04, 2.8),
    new THREE.MeshPhysicalMaterial({
      color: 0x22d3ee,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.45,
      roughness: 0.1,
      metalness: 0.18,
      clearcoat: 1,
      transparent: true,
      opacity: 0.52,
    })
  );
  doorGlass.rotation.y = Math.PI / 2;
  const doorFrame = new THREE.Mesh(
    createRoundedPanelGeometry(0.28, 3.55, 0.06, 0.22),
    new THREE.MeshStandardMaterial({ color: 0x0e7490, metalness: 0.88, roughness: 0.18 })
  );
  doorFrame.rotation.y = Math.PI / 2;
  blastDoor.add(doorGlass, doorFrame);

  return {
    update: (elapsed, delta, sceneIdx) => {
      if (sceneIdx === 0) {
        _camTargetPos.set(-0.5, 1.3, 7.6);
        _lookTarget.set(0, 0.2, 0.1);
      } else if (sceneIdx === 1) {
        _camTargetPos.set(0.6, 1.35, 6.7);
        _lookTarget.set(0.35, 0.2, 0.1);
      } else if (sceneIdx === 2) {
        _camTargetPos.set(0.1, 1.15, 6.3);
        _lookTarget.set(0.1, 0.1, 0.1);
      } else {
        _camTargetPos.set(-2.2, 0.9, 5.4);
        _lookTarget.set(-2.35, -0.05, 0.15);
      }

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 3.0, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 3.0, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 3.0, delta);
      _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _lookTarget.x, 3.8, delta);
      _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _lookTarget.y, 3.8, delta);
      camera.lookAt(_currentLook);

      const blocked = sceneIdx >= 2;
      blastDoor.position.y = THREE.MathUtils.damp(blastDoor.position.y, blocked ? -0.15 : 3.9, 5, delta);
      cableMat.opacity = THREE.MathUtils.damp(cableMat.opacity, blocked ? 0.03 : 0.85, 6, delta);
      periscopeMast.position.y = THREE.MathUtils.damp(periscopeMast.position.y, blocked ? 0.35 : 1.15, 4, delta);

      const desiredMap = blocked ? blockedMirrorTex : activeMirrorTex;
      if (mirrorScreenMat.map !== desiredMap) {
        mirrorScreenMat.map = desiredMap;
        mirrorScreenMat.needsUpdate = true;
      }

      pulseOrb.visible = sceneIdx === 1;
      if (sceneIdx === 1) {
        spyCurve.getPointAt((elapsed * 0.72) % 1, _curveVec);
        pulseOrb.position.copy(_curveVec);
      }
    },
    dispose: () => {
      textures.forEach((t) => t.dispose());
    },
  };
}

/* ============================================================================
 * 6. REPORTING CYBER FRAUD (1930)
 *    World: Emerald-Midnight National Cyber Command Globe & Banking Freeze Network
 *    Story: Golden Hour countdown + Red alert pulses race outward to 6 bank hubs ->
 *           Dial 1930 Beacon fires emerald waves -> Bank vaults lock & UTR Case File opens!
 * ============================================================================ */
function buildCommand1930Scene(scene: THREE.Scene, camera: THREE.PerspectiveCamera): BuiltThreeDScene {
  scene.background = new THREE.Color(0x021412);
  scene.fog = new THREE.FogExp2(0x021412, 0.03);
  scene.add(new THREE.HemisphereLight(0xa7f3d0, 0x041f1a, 1.05));
  const key = new THREE.DirectionalLight(0xd1fae5, 2.25);
  key.position.set(5, 8, 6);
  scene.add(key);
  const rim = new THREE.PointLight(0x34d399, 22, 28, 1.4);
  rim.position.set(-4.5, 4, -2.5);
  scene.add(rim);
  createAmbientStardust(scene, 0x34d399, 95);

  camera.position.set(0, 2.3, 7.6);
  _currentLook.set(0, 0.2, 0);
  const textures: THREE.Texture[] = [];
  const root = new THREE.Group();
  scene.add(root);

  // Command Map Disc Floor
  const mapDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(6.8, 7.2, 0.25, 48),
    new THREE.MeshStandardMaterial({ color: 0x05221d, metalness: 0.45, roughness: 0.42 })
  );
  mapDisc.position.y = -2.0;
  root.add(mapDisc);

  // Central Cyber Command Globe + Spinning Golden-Hour Ring + 1930 Prism Sign
  const hubGroup = new THREE.Group();
  root.add(hubGroup);
  addContactShadow(root, 0, -1.85, 0, 1.9, textures);

  const globeCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.85, 24, 24),
    new THREE.MeshPhysicalMaterial({ color: 0x047857, emissive: 0x065f46, emissiveIntensity: 0.45, metalness: 0.45, roughness: 0.2, clearcoat: 1 })
  );
  const globeWire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(0.92, 1),
    new THREE.MeshBasicMaterial({ color: 0x34d399, wireframe: true, transparent: true, opacity: 0.55 })
  );
  const clockRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.38, 0.045, 12, 48),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.7 })
  );
  clockRing.rotation.x = Math.PI / 2.6;

  const dialTex = makeLabelTexture('DIAL 1930', 'GOLDEN HOUR DESK', '#34d399', '#052e2b', 'HELPLINE');
  textures.push(dialTex);
  const dialBeacon = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.88, 0.2), [
    new THREE.MeshStandardMaterial({ color: 0x10b981, metalness: 0.65 }),
    new THREE.MeshStandardMaterial({ color: 0x10b981, metalness: 0.65 }),
    new THREE.MeshStandardMaterial({ color: 0x10b981, metalness: 0.65 }),
    new THREE.MeshStandardMaterial({ color: 0x10b981, metalness: 0.65 }),
    new THREE.MeshBasicMaterial({ map: dialTex }),
    new THREE.MeshBasicMaterial({ map: dialTex }),
  ]);
  dialBeacon.position.y = 1.65;
  hubGroup.add(globeCore, globeWire, clockRing, dialBeacon);

  // Expanding Emerald Freeze Waves
  const freezeWaves: THREE.Mesh[] = [];
  for (let i = 0; i < 3; i++) {
    const w = new THREE.Mesh(
      new THREE.TorusGeometry(1.15, 0.045, 10, 48),
      new THREE.MeshBasicMaterial({ color: 0x34d399, transparent: true, opacity: 0.5 })
    );
    w.rotation.x = Math.PI / 2;
    w.position.y = -1.7;
    root.add(w);
    freezeWaves.push(w);
  }

  // 6 Perimeter Banking Hub Vaults + Traveling Alert/Freeze Pulses
  const bankPods: THREE.Group[] = [];
  const podMats: THREE.MeshStandardMaterial[] = [];
  const padlocks: THREE.Group[] = [];
  const pulseOrbs: THREE.Mesh[] = [];
  const railCurves: THREE.CatmullRomCurve3[] = [];

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const x = Math.cos(a) * 3.4;
    const z = Math.sin(a) * 3.4;

    const pod = new THREE.Group();
    pod.position.set(x, -1.15, z);
    const mat = new THREE.MeshStandardMaterial({
      color: 0xf43f5e,
      emissive: 0xe11d48,
      emissiveIntensity: 0.75,
      metalness: 0.7,
      roughness: 0.24,
    });
    const body = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.44, 0.9, 6), mat);
    const lock = createThreeDPadlock(0x34d399, 0x059669, 0xa7f3d0);
    lock.scale.setScalar(0.01);
    lock.position.y = 0.85;
    pod.add(body, lock);
    root.add(pod);
    bankPods.push(pod);
    podMats.push(mat);
    padlocks.push(lock);

    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -1.65, 0),
      new THREE.Vector3(x * 0.5, -1.75, z * 0.5),
      new THREE.Vector3(x, -1.4, z),
    ]);
    railCurves.push(curve);
    root.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(curve, 16, 0.032, 8, false),
        new THREE.MeshBasicMaterial({ color: 0x2dd4bf, transparent: true, opacity: 0.4 })
      )
    );

    const pOrb = new THREE.Mesh(
      new THREE.SphereGeometry(0.11, 12, 12),
      new THREE.MeshBasicMaterial({ color: 0xf43f5e })
    );
    root.add(pOrb);
    pulseOrbs.push(pOrb);
  }

  // Scene 3: Holographic UTR Proof Case Folder
  const caseTex = makeLabelTexture('SAVE UTR + PROOF', 'cybercrime.gov.in', '#22d3ee', '#042f2e', 'CASE FILE');
  textures.push(caseTex);
  const caseMat = new THREE.MeshBasicMaterial({ map: caseTex, transparent: true, opacity: 0 });
  const caseCard = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 1.25), caseMat);
  caseCard.position.set(2.15, 1.35, 0.45);
  caseCard.rotation.y = -0.3;
  root.add(caseCard);

  const cEmerald = new THREE.Color(0x34d399);
  const cRed = new THREE.Color(0xf43f5e);

  return {
    update: (elapsed, delta, sceneIdx) => {
      if (sceneIdx === 0) {
        _camTargetPos.set(2.3, 2.5, 7.6);
        _lookTarget.set(0, -0.3, 0);
      } else if (sceneIdx === 1) {
        _camTargetPos.set(0, 1.65, 5.9);
        _lookTarget.set(0, 0.85, 0);
      } else if (sceneIdx === 2) {
        _camTargetPos.set(-1.6, 2.75, 7.2);
        _lookTarget.set(0, -0.5, 0);
      } else {
        _camTargetPos.set(0.6, 1.65, 6.4);
        _lookTarget.set(0.75, 0.65, 0.15);
      }

      camera.position.x = THREE.MathUtils.damp(camera.position.x, _camTargetPos.x, 3.0, delta);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _camTargetPos.y, 3.0, delta);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _camTargetPos.z, 3.0, delta);
      _currentLook.x = THREE.MathUtils.damp(_currentLook.x, _lookTarget.x, 3.8, delta);
      _currentLook.y = THREE.MathUtils.damp(_currentLook.y, _lookTarget.y, 3.8, delta);
      camera.lookAt(_currentLook);

      globeCore.rotation.y += delta * 0.45;
      globeWire.rotation.y -= delta * 0.35;
      clockRing.rotation.z += delta * 0.9;
      dialBeacon.rotation.y += delta * (sceneIdx >= 1 ? 0.75 : 0.25);

      const frozen = sceneIdx >= 2;
      caseMat.opacity = THREE.MathUtils.damp(caseMat.opacity, sceneIdx === 3 ? 0.98 : 0, 4.5, delta);

      freezeWaves.forEach((w, idx) => {
        const cycle = (elapsed * (sceneIdx >= 1 ? 0.72 : 0.3) + idx * 0.33) % 1;
        w.scale.set(0.8 + cycle * 2.8, 0.8 + cycle * 2.8, 1);
        (w.material as THREE.MeshBasicMaterial).opacity = (1 - cycle) * (sceneIdx >= 1 ? 0.78 : 0.2);
      });

      bankPods.forEach((pod, idx) => {
        podMats[idx].color.lerp(frozen ? cEmerald : cRed, delta * 3.5);
        podMats[idx].emissive.lerp(frozen ? cEmerald : cRed, delta * 3.5);
        const lockScale = frozen ? 0.72 : 0.01;
        padlocks[idx].scale.setScalar(THREE.MathUtils.damp(padlocks[idx].scale.x, lockScale, 5, delta));
        pod.position.y = THREE.MathUtils.damp(pod.position.y, frozen ? -1.35 : -1.15 + Math.sin(elapsed * 2 + idx) * 0.12, 4, delta);

        const pOrb = pulseOrbs[idx];
        pOrb.visible = sceneIdx <= 1;
        if (pOrb.visible) {
          const t = (elapsed * 0.55 + idx * 0.16) % 1;
          railCurves[idx].getPointAt(t, _curveVec);
          pOrb.position.copy(_curveVec).add(new THREE.Vector3(0, 0.12, 0));
          _tmpColor.setHex(sceneIdx === 1 ? 0x34d399 : 0xf43f5e);
          (pOrb.material as THREE.MeshBasicMaterial).color.copy(_tmpColor);
        }
      });
    },
    dispose: () => {
      textures.forEach((t) => t.dispose());
    },
  };
}

export function buildThreeDSceneForTopic(
  topicId: AwarenessTopicId,
  scene: THREE.Scene,
  camera: THREE.PerspectiveCamera
): BuiltThreeDScene {
  let inner: BuiltThreeDScene;
  switch (topicId) {
    case 'topic-otp':
      inner = buildOtpVaultScene(scene, camera);
      break;
    case 'topic-links':
      inner = buildPhishingBridgeScene(scene, camera);
      break;
    case 'topic-upi':
      inner = buildUpiQrMatrixScene(scene, camera);
      break;
    case 'topic-jobs':
      inner = buildFakeJobTrapScene(scene, camera);
      break;
    case 'topic-screen':
      inner = buildScreenMirrorScene(scene, camera);
      break;
    case 'topic-1930':
    default:
      inner = buildCommand1930Scene(scene, camera);
      break;
  }

  return {
    update: (elapsed, delta, sceneIdx, sceneProgress) => {
      const ambientField = scene.userData.ambientField as THREE.Points | undefined;
      if (ambientField) {
        ambientField.rotation.y = elapsed * 0.045;
      }
      inner.update(elapsed, delta, sceneIdx, sceneProgress);
    },
    dispose: () => {
      inner.dispose();
    },
  };
}
