import { AWARENESS_VIDEOS, type AwarenessVideoTopic } from '../src/data/awarenessVideos';

export const EXTRA_AWARENESS_VIDEOS: AwarenessVideoTopic[] = [
  {
    guideId: 'video-ai-deepfake-voice',
    title: {
      en: 'AI Deepfake Voice & Video Scams',
      kn: 'AI ಡೀಪ್‌ಫೇಕ್ ಧ್ವನಿ ಮತ್ತು ವೀಡಿಯೋ ವಂಚನೆ',
      hi: 'AI डीपफेक आवाज़ और वीडियो धोखाधड़ी',
    },
    shortSummary: {
      en: 'Spot cloned voices of relatives or bosses asking for urgent transfers.',
      kn: 'ಕುಟುಂಬದವರ ಅಥವಾ ಬಾಸ್ ಧ್ವನಿ ನಕಲು ಮಾಡಿ ತುರ್ತು ಹಣ ಕೇಳುವ ವಂಚನೆ ಗುರುತಿಸಿ.',
      hi: 'रिश्तेदार या बॉस की नकली आवाज़ बनाकर तुरंत पैसे मांगने वाले ठगों को पहचानें।',
    },
    accentColor: '#7C3AED',
    secondaryColor: '#06B6D4',
    heroIcon: '🤖',
    totalDurationLabel: '0:28',
    scenes: [
      {
        id: 'deepfake-1',
        stage: 'lure',
        durationSec: 7,
        badgeEmoji: '🎙️',
        headline: {
          en: '1. Panicked Call in a Familiar Voice',
          kn: '1. ಪರಿಚಿತ ಧ್ವನಿಯಲ್ಲಿ ಗಾಬರಿಯ ಕರೆ',
          hi: '1. जानी-पहचानी आवाज़ में घबराया कॉल',
        },
        subtitle: {
          en: '"Mom, I had an accident! Send ₹30,000 right now on this new number!"',
          kn: '"ಅಮ್ಮಾ, ನನಗೆ ಅಪಘಾತವಾಗಿದೆ! ಈ ಹೊಸ ನಂಬರ್‌ಗೆ ತಕ್ಷಣ ₹30,000 ಕಳಿಸಿ!"',
          hi: '"मम्मी, मेरा एक्सीडेंट हो गया! इस नए नंबर पर तुरंत ₹30,000 भेजो!"',
        },
        narration: {
          en: 'Scene 1: Scammers clone a loved one’s voice from social media reels and call from an unknown number crying for emergency money.',
          kn: 'ದೃಶ್ಯ 1: ವಂಚಕರು ಸೋಶಿಯಲ್ ಮೀಡಿಯಾ ವೀಡಿಯೋಗಳಿಂದ ನಿಮ್ಮ ಆತ್ಮೀಯರ ಧ್ವನಿಯನ್ನು ನಕಲು ಮಾಡಿ ತುರ್ತು ಹಣ ಕೇಳುತ್ತಾರೆ.',
          hi: 'दृश्य 1: ठग सोशल मीडिया वीडियो से आपके किसी अपने की आवाज़ क्लोन करते हैं और अनजान नंबर से मदद के नाम पर पैसे मांगते हैं।',
        },
        visualProp: 'AI Voice Clone 98%',
      },
      {
        id: 'deepfake-2',
        stage: 'trap',
        durationSec: 7,
        badgeEmoji: '💸',
        headline: {
          en: '2. Panic Pushes Instant Payment',
          kn: '2. ಗಾಬರಿಯಿಂದ ತಕ್ಷಣ ಹಣ ಪಾವತಿ',
          hi: '2. घबराहट में तुरंत पैसे भेजना',
        },
        subtitle: {
          en: 'Without verifying on their real number, victims lose savings fast.',
          kn: 'ಅಸಲಿ ನಂಬರ್‌ಗೆ ಕರೆ ಮಾಡಿ ಖಚಿತಪಡಿಸದೆ ಹಣ ಕಳಿಸಿ ಮೋಸ ಹೋಗುತ್ತಾರೆ.',
          hi: 'असली नंबर पर दोबारा चेक किए बिना लोग जल्दी में पैसे गंवा देते हैं।',
        },
        narration: {
          en: 'Scene 2: Rushed by fear and fake crying, victims send money to a stranger’s UPI ID before calling their real family member.',
          kn: 'ದೃಶ್ಯ 2: ಭಯ ಮತ್ತು ಆತುರದಿಂದ ನಿಜವಾದ ವ್ಯಕ್ತಿಗೆ ಕರೆ ಮಾಡುವ ಮೊದಲೇ ಅಪರಿಚಿತ UPI ಗೆ ಹಣ ಕಳಿಸಿಬಿಡುತ್ತಾರೆ.',
          hi: 'दृश्य 2: डर और जल्दबाज़ी में लोग असली रिश्तेदार को कॉल किए बिना ही अनजान UPI पर पैसे भेज देते हैं।',
        },
        visualProp: 'UPI Sent -₹30,000',
      },
      {
        id: 'deepfake-3',
        stage: 'spotlight',
        durationSec: 7,
        badgeEmoji: '🔍',
        headline: {
          en: '3. Notice Unnatural Audio & Rush',
          kn: '3. ಅಸಹಜ ಧ್ವನಿ ಮತ್ತು ಆತುರ ಗಮನಿಸಿ',
          hi: '3. अजीब आवाज़ और जल्दबाज़ी पहचानें',
        },
        subtitle: {
          en: 'Robotic pauses, unknown caller ID, and refusal to answer a family question.',
          kn: 'ರೋಬೋಟಿಕ್ ಧ್ವನಿ, ಹೊಸ ನಂಬರ್ ಮತ್ತು ಕುಟುಂಬದ ಪಾಸ್‌ವರ್ಡ್ ಗೊತ್ತಿಲ್ಲದಿರುವುದು.',
          hi: 'रोबोटिक ठहराव, अनजान नंबर और परिवार के निजी सवाल का जवाब न दे पाना।',
        },
        narration: {
          en: 'Scene 3: Look closely! AI voices often sound flat or glitchy, come from new numbers, and avoid personal questions only family would know.',
          kn: 'ದೃಶ್ಯ 3: ಗಮನಿಸಿ! AI ಧ್ವನಿಯಲ್ಲಿ ಸಣ್ಣ ವ್ಯತ್ಯಾಸವಿರುತ್ತದೆ, ಹೊಸ ನಂಬರ್‌ನಿಂದ ಕರೆ ಬರುತ್ತದೆ ಮತ್ತು ವೈಯಕ್ತಿಕ ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರಿಸುವುದಿಲ್ಲ.',
          hi: 'दृश्य 3: ध्यान दें! AI आवाज़ थोड़ी अस्वाभाविक लगती है, नए नंबर से आती है और निजी सवालों से बचती है।',
        },
        visualProp: '⚠️ Unnatural Audio',
      },
      {
        id: 'deepfake-4',
        stage: 'shield',
        durationSec: 7,
        badgeEmoji: '🛡️',
        headline: {
          en: '4. Hang Up & Call Their Real Number',
          kn: '4. ಕರೆ ಕಟ್ ಮಾಡಿ ಅಸಲಿ ನಂಬರ್‌ಗೆ ಕರೆ ಮಾಡಿ',
          hi: '4. कॉल काटकर असली नंबर पर बात करें',
        },
        subtitle: {
          en: 'Use a family safe-word and verify on their saved contact first.',
          kn: 'ಸೇವ್ ಮಾಡಿದ ಅಸಲಿ ನಂಬರ್‌ಗೆ ಕರೆ ಮಾಡಿ ಮತ್ತು ಕುಟುಂಬದ ಕೋಡ್ ಪದ ಕೇಳಿ.',
          hi: 'पहले से सेव असली नंबर पर कॉल करें और परिवार का गुप्त कोड वर्ड पूछें।',
        },
        narration: {
          en: 'Scene 4: Stay calm! Hang up, call your relative’s real saved number directly, and use a secret family safe-word before sending a rupee.',
          kn: 'ದೃಶ್ಯ 4: ಶಾಂತವಾಗಿರಿ! ಕರೆ ಕಟ್ ಮಾಡಿ ನಿಮ್ಮವರ ಸೇವ್ ಮಾಡಿದ ಅಸಲಿ ನಂಬರ್‌ಗೆ ಕರೆ ಮಾಡಿ ಖಚಿತಪಡಿಸಿಕೊಳ್ಳಿ.',
          hi: 'दृश्य 4: शांत रहें! कॉल काटकर सीधे अपने परिजन के सेव किए हुए असली नंबर पर कॉल करके पक्का करें।',
        },
        visualProp: '✅ Family Safe-Word',
      },
    ],
  },
  {
    guideId: 'video-digital-arrest',
    title: {
      en: '"Digital Arrest" Fake Police Calls',
      kn: '"ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್" ನಕಲಿ ಪೊಲೀಸ್ ಕರೆ',
      hi: '"डिजिटल अरेस्ट" नकली पुलिस कॉल',
    },
    shortSummary: {
      en: 'Real police never arrest or demand bail money over video calls.',
      kn: 'ನಿಜವಾದ ಪೊಲೀಸರು ವೀಡಿಯೋ ಕಾಲ್‌ನಲ್ಲಿ ಬಂಧಿಸುವುದಿಲ್ಲ ಅಥವಾ ಜಾಮೀನು ಹಣ ಕೇಳುವುದಿಲ್ಲ.',
      hi: 'असली पुलिस कभी वीडियो कॉल पर गिरफ्तार नहीं करती और न जमानत के पैसे मांगती है।',
    },
    accentColor: '#DC2626',
    secondaryColor: '#0284C7',
    heroIcon: '🚨',
    totalDurationLabel: '0:28',
    scenes: [
      {
        id: 'arrest-1',
        stage: 'lure',
        durationSec: 7,
        badgeEmoji: '📹',
        headline: {
          en: '1. Fake Officer on Video Call',
          kn: '1. ವೀಡಿಯೋ ಕಾಲ್‌ನಲ್ಲಿ ನಕಲಿ ಅಧಿಕಾರಿ',
          hi: '1. वीडियो कॉल पर नकली अधिकारी',
        },
        subtitle: {
          en: '"An illegal parcel was found in your name. Stay on camera!"',
          kn: '"ನಿಮ್ಮ ಹೆಸರಿನಲ್ಲಿ ಅಕ್ರಮ ಪಾರ್ಸೆಲ್ ಸಿಕ್ಕಿದೆ. ಕ್ಯಾಮೆರಾ ಆಫ್ ಮಾಡಬೇಡಿ!"',
          hi: '"आपके नाम से अवैध पार्सल पकड़ा गया है। कैमरा चालू रखें!"',
        },
        narration: {
          en: 'Scene 1: Fraudsters wear fake police uniforms in a staged studio and accuse you of drugs or money laundering on Skype or WhatsApp video.',
          kn: 'ದೃಶ್ಯ 1: ವಂಚಕರು ನಕಲಿ ಪೊಲೀಸ್ ಸಮವಸ್ತ್ರ ಧರಿಸಿ ನಿಮ್ಮ ಮೇಲೆ ಸುಳ್ಳು ಕೇಸ್ ಹಾಕಲಾಗಿದೆ ಎಂದು ವೀಡಿಯೋ ಕಾಲ್‌ನಲ್ಲಿ ಹೆದರಿಸುತ್ತಾರೆ.',
          hi: 'दृश्य 1: ठग नकली पुलिस वर्दी पहनकर वीडियो कॉल करते हैं और झूठे पार्सल या मनी लॉन्ड्रिंग केस में फंसाने की धमकी देते हैं।',
        },
        visualProp: '📹 Fake Police Set',
      },
      {
        id: 'arrest-2',
        stage: 'trap',
        durationSec: 7,
        badgeEmoji: '🔒',
        headline: {
          en: '2. Isolation & "Verification" Transfer',
          kn: '2. ಭಯ ಹುಟ್ಟಿಸಿ ಹಣ ವರ್ಗಾವಣೆ',
          hi: '2. डराकर "जांच" के नाम पर वसूली',
        },
        subtitle: {
          en: 'They order you not to tell anyone and transfer money to "clear" your name.',
          kn: 'ಯಾರಿಗೂ ಹೇಳದಂತೆ ತಡೆದು ಖಾತೆ ಪರಿಶೀಲನೆಗೆ ಹಣ ಕಳಿಸಲು ಒತ್ತಾಯಿಸುತ್ತಾರೆ.',
          hi: 'वे किसी को न बताने की धमकी देकर खाते की जांच के लिए पैसे ट्रांसफर कराते हैं।',
        },
        narration: {
          en: 'Scene 2: Keeping you scared and isolated on video for hours, they demand lakhs of rupees as a "refundable security deposit" to avoid arrest.',
          kn: 'ದೃಶ್ಯ 2: ಗಂಟೆಗಟ್ಟಲೆ ಕ್ಯಾಮೆರಾ ಮುಂದೆ ಕೂರಿಸಿ ಬಂಧನ ತಪ್ಪಿಸಲು ಲಕ್ಷಾಂತರ ರೂಪಾಯಿ "ಪರಿಶೀಲನಾ ಹಣ" ಕಳಿಸಲು ಹೇಳುತ್ತಾರೆ.',
          hi: 'दृश्य 2: घंटों वीडियो पर डराकर वे गिरफ्तारी से बचने के नाम पर लाखों रुपये "वेरिफिकेशन खाते" में डलवाते हैं।',
        },
        visualProp: '🚫 -₹2,00,000 Bail',
      },
      {
        id: 'arrest-3',
        stage: 'spotlight',
        durationSec: 7,
        badgeEmoji: '⚖️',
        headline: {
          en: '3. Indian Law Has No "Digital Arrest"',
          kn: '3. ಕಾನೂನಿನಲ್ಲಿ "ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್" ಇಲ್ಲ',
          hi: '3. कानून में कोई "डिजिटल अरेस्ट" नहीं',
        },
        subtitle: {
          en: 'Police, CBI, and Courts NEVER interrogate or collect fines on video apps.',
          kn: 'ಪೊಲೀಸ್ ಅಥವಾ ನ್ಯಾಯಾಲಯ ಎಂದಿಗೂ ವೀಡಿಯೋ ಕಾಲ್ ಮೂಲಕ ವಿಚಾರಣೆ ನಡೆಸುವುದಿಲ್ಲ.',
          hi: 'पुलिस, CBI या कोर्ट कभी वीडियो कॉल पर पूछताछ या जुर्माना नहीं वसूलते।',
        },
        narration: {
          en: 'Scene 3: Know the truth! There is no such thing as "digital arrest" in Indian law, and agencies never demand bank transfers on video calls.',
          kn: 'ದೃಶ್ಯ 3: ಸತ್ಯ ತಿಳಿಯಿರಿ! ಭಾರತೀಯ ಕಾನೂನಿನಲ್ಲಿ "ಡಿಜಿಟಲ್ ಅರೆಸ್ಟ್" ಎಂಬುದೇ ಇಲ್ಲ. ಯಾವುದೇ ಅಧಿಕಾರಿ ವೀಡಿಯೋ ಕಾಲ್‌ನಲ್ಲಿ ಹಣ ಕೇಳುವುದಿಲ್ಲ.',
          hi: 'दृश्य 3: सच जानें! भारतीय कानून में "डिजिटल अरेस्ट" नाम की कोई चीज़ नहीं है, न ही कोई एजेंसी कॉल पर पैसे मांगती है।',
        },
        visualProp: '⚖️ No Digital Arrest',
      },
      {
        id: 'arrest-4',
        stage: 'shield',
        durationSec: 7,
        badgeEmoji: '🛡️',
        headline: {
          en: '4. Disconnect & Call 1930 Immediately',
          kn: '4. ಕರೆ ಕಟ್ ಮಾಡಿ ತಕ್ಷಣ 1930 ಗೆ ಕರೆ ಮಾಡಿ',
          hi: '4. कॉल काटें और तुरंत 1930 पर कॉल करें',
        },
        subtitle: {
          en: 'Cut the video call, tell your family, and report on cybercrime.gov.in.',
          kn: 'ವೀಡಿಯೋ ಕರೆ ನಿಲ್ಲಿಸಿ, ಕುಟುಂಬಕ್ಕೆ ತಿಳಿಸಿ ಮತ್ತು 1930 ಸಹಾಯವಾಣಿಗೆ ದೂರು ನೀಡಿ.',
          hi: 'तुरंत कॉल काटें, परिवार को बताएं और cybercrime.gov.in या 1930 पर रिपोर्ट करें।',
        },
        narration: {
          en: 'Scene 4: Disconnect the call right away, talk to a trusted family member, and report the number to cyber helpline 1930.',
          kn: 'ದೃಶ್ಯ 4: ತಕ್ಷಣ ಕರೆ ಕಟ್ ಮಾಡಿ, ಕುಟುಂಬದವರೊಂದಿಗೆ ಮಾತನಾಡಿ ಮತ್ತು 1930 ಸೈಬರ್ ಸಹಾಯವಾಣಿಗೆ ವರದಿ ಮಾಡಿ.',
          hi: 'दृश्य 4: तुरंत कॉल काटें, अपने परिवार से बात करें और नंबर की शिकायत हेल्पलाइन 1930 पर करें।',
        },
        visualProp: '📞 Cut Call -> 1930',
      },
    ],
  },
  {
    guideId: 'video-gaming-rewards',
    title: {
      en: 'Fake Gaming Rewards & Skins',
      kn: 'ನಕಲಿ ಗೇಮಿಂಗ್ ರಿವಾರ್ಡ್ ಮತ್ತು ಸ್ಕಿನ್ ವಂಚನೆ',
      hi: 'नकली गेमिंग रिवॉर्ड और स्किन स्कैम',
    },
    shortSummary: {
      en: 'How "Free UC, Diamonds & Robux" links steal gaming accounts and money.',
      kn: '"ಉಚಿತ ಡೈಮಂಡ್, UC ಅಥವಾ ರಾಬಕ್ಸ್" ಲಿಂಕ್‌ಗಳು ಗೇಮ್ ಖಾತೆ ಕದಿಯುವ ಬಗೆ ನೋಡಿ.',
      hi: '"मुफ्त डायमंड, UC और Robux" लिंक कैसे गेमिंग अकाउंट और पैसे चुराते हैं।',
    },
    accentColor: '#0EA5E9',
    secondaryColor: '#8B5CF6',
    heroIcon: '🎮',
    totalDurationLabel: '0:28',
    scenes: [
      {
        id: 'game-1',
        stage: 'lure',
        durationSec: 7,
        badgeEmoji: '💎',
        headline: {
          en: '1. "Free 5,000 Diamonds" Link',
          kn: '1. "ಉಚಿತ 5,000 ಡೈಮಂಡ್" ಲಿಂಕ್',
          hi: '1. "मुफ्त 5,000 डायमंड" लिंक',
        },
        subtitle: {
          en: 'A lobby chat or YouTube comment drops a free skin generator site.',
          kn: 'ಗೇಮ್ ಚಾಟ್ ಅಥವಾ ಯೂಟ್ಯೂಬ್ ಕಾಮೆಂಟ್‌ನಲ್ಲಿ ಉಚಿತ ಸ್ಕಿನ್ ಲಿಂಕ್ ಬರುತ್ತದೆ.',
          hi: 'गेम चैट या कमेंट में मुफ्त स्किन या कॉइन जनरेटर का लिंक मिलता है।',
        },
        narration: {
          en: 'Scene 1: A fake giveaway link promises thousands of free game diamonds, UC, or rare skins if you log in with your game ID.',
          kn: 'ದೃಶ್ಯ 1: ಗೇಮ್ ಐಡಿ ಲಾಗಿನ್ ಮಾಡಿದರೆ ಉಚಿತವಾಗಿ ಸಾವಿರಾರು ಡೈಮಂಡ್ ಅಥವಾ ಸ್ಕಿನ್ ಸಿಗುತ್ತದೆ ಎಂದು ನಕಲಿ ಲಿಂಕ್ ಆಮಿಷ ಒಡ್ಡುತ್ತದೆ.',
          hi: 'दृश्य 1: एक नकली लिंक गेम आईडी से लॉगिन करने पर हजारों मुफ्त डायमंड या दुर्लभ स्किन देने का लालच देता है।',
        },
        visualProp: '💎 5000 FREE UC',
      },
      {
        id: 'game-2',
        stage: 'trap',
        durationSec: 7,
        badgeEmoji: '🔓',
        headline: {
          en: '2. Account & Parent Card Stolen',
          kn: '2. ಗೇಮ್ ಖಾತೆ ಮತ್ತು ಕಾರ್ಡ್ ಹಣ ಕಳವು',
          hi: '2. अकाउंट और कार्ड के पैसे चोरी',
        },
        subtitle: {
          en: 'Entering your login or ₹1 verification fee hijacks your account.',
          kn: 'ಪಾಸ್‌ವರ್ಡ್ ಅಥವಾ ₹1 ಶುಲ್ಕ ನೀಡಿದರೆ ನಿಮ್ಮ ಗೇಮ್ ಖಾತೆ ಕಳ್ಳರ ಪಾಲಾಗುತ್ತದೆ.',
          hi: 'लॉगिन पासवर्ड या ₹1 की वेरिफिकेशन फीस देते ही आपका अकाउंट हैक हो जाता है।',
        },
        narration: {
          en: 'Scene 2: Once you type your Google or game password, hackers lock you out, steal your inventory, and charge linked payment cards.',
          kn: 'ದೃಶ್ಯ 2: ನಿಮ್ಮ ಪಾಸ್‌ವರ್ಡ್ ಹಾಕಿದ ತಕ್ಷಣ ಹ್ಯಾಕರ್‌ಗಳು ಖಾತೆಯನ್ನು ಕಸಿದುಕೊಂಡು ಲಿಂಕ್ ಆದ ಕಾರ್ಡ್‌ನಿಂದ ಹಣ ಕಡಿತಗೊಳಿಸುತ್ತಾರೆ.',
          hi: 'दृश्य 2: पासवर्ड डालते ही हैकर आपका अकाउंट छीन लेते हैं और जुड़े हुए कार्ड से पैसे काट लेते हैं।',
        },
        visualProp: 'Account Hijacked! 🔓',
      },
      {
        id: 'game-3',
        stage: 'spotlight',
        durationSec: 7,
        badgeEmoji: '🔍',
        headline: {
          en: '3. No Generator Gives Free Currency',
          kn: '3. ಯಾವುದೇ ಸೈಟ್ ಉಚಿತ ಕರೆನ್ಸಿ ಕೊಡುವುದಿಲ್ಲ',
          hi: '3. कोई जनरेटर मुफ्त कॉइन नहीं देता',
        },
        subtitle: {
          en: 'External reward sites asking for passwords or OTPs are 100% fake.',
          kn: 'ಪಾಸ್‌ವರ್ಡ್ ಅಥವಾ OTP ಕೇಳುವ ಹೊರಗಿನ ಗೇಮಿಂಗ್ ಸೈಟ್‌ಗಳು ನಕಲಿಯಾಗಿರುತ್ತವೆ.',
          hi: 'पासवर्ड या OTP मांगने वाली बाहरी गेमिंग वेबसाइट्स 100% नकली होती हैं।',
        },
        narration: {
          en: 'Scene 3: Remember this rule: third-party websites can never generate real game currency—they only exist to phish passwords and UPI.',
          kn: 'ದೃಶ್ಯ 3: ನೆನಪಿಡಿ: ಹೊರಗಿನ ವೆಬ್‌ಸೈಟ್‌ಗಳು ಎಂದಿಗೂ ಉಚಿತ ಗೇಮ್ ಕಾಯಿನ್ ಕೊಡುವುದಿಲ್ಲ, ಅವು ಕೇವಲ ಪಾಸ್‌ವರ್ಡ್ ಕದಿಯಲು ಇರುತ್ತವೆ.',
          hi: 'दृश्य 3: याद रखें: कोई भी बाहरी वेबसाइट असली गेम कॉइन नहीं बना सकती—ये सिर्फ पासवर्ड और पैसे चुराने के लिए होती हैं।',
        },
        visualProp: '🚫 Fake Generator URL',
      },
      {
        id: 'game-4',
        stage: 'shield',
        durationSec: 7,
        badgeEmoji: '🛡️',
        headline: {
          en: '4. Claim Only Inside Official Games',
          kn: '4. ಅಧಿಕೃತ ಗೇಮ್ ಆ್ಯಪ್ ಒಳಗೆ ಮಾತ್ರ ಪಡೆಯಿರಿ',
          hi: '4. केवल असली गेम ऐप के अंदर से लें',
        },
        subtitle: {
          en: 'Turn on 2FA and redeem rewards strictly in the official game store.',
          kn: '2FA ಸುರಕ್ಷತೆ ಆನ್ ಮಾಡಿ ಮತ್ತು ಅಧಿಕೃತ ಗೇಮ್ ಒಳಗೆ ಮಾತ್ರ ರಿಡೀಮ್ ಮಾಡಿ.',
          hi: '2FA चालू करें और रिवॉर्ड सिर्फ आधिकारिक गेम स्टोर के अंदर ही रिडीम करें।',
        },
        narration: {
          en: 'Scene 4: Protect your account with 2-factor authentication and claim events exclusively inside the official game app.',
          kn: 'ದೃಶ್ಯ 4: ನಿಮ್ಮ ಖಾತೆಗೆ 2FA ಆನ್ ಮಾಡಿ ಮತ್ತು ಆಫರ್‌ಗಳನ್ನು ಅಧಿಕೃತ ಗೇಮ್ ಆ್ಯಪ್ ಒಳಗೆ ಮಾತ್ರ ಪಡೆಯಿರಿ.',
          hi: 'दृश्य 4: अपने अकाउंट में 2FA सुरक्षा लगाएं और इवेंट्स केवल असली गेम ऐप के अंदर ही क्लेम करें।',
        },
        visualProp: '✅ Official In-Game + 2FA',
      },
    ],
  },
  {
    guideId: 'video-instagram-giveaway',
    title: {
      en: 'Instagram Giveaway & Collab DMs',
      kn: 'ಇನ್‌ಸ್ಟಾಗ್ರಾಮ್ ಗಿವ್‌ಅವೇ ಮತ್ತು ಕೊಲ್ಯಾಬ್ ವಂಚನೆ',
      hi: 'इंस्टाग्राम गिवअवे और कोलैब स्कैम',
    },
    shortSummary: {
      en: 'Spot fake creator giveaways, paid brand collabs, and hacked DM links.',
      kn: 'ನಕಲಿ ಇನ್‌ಫ್ಲುಯೆನ್ಸರ್ ಗಿವ್‌ಅವೇ ಮತ್ತು ಬ್ರ್ಯಾಂಡ್ ಕೊಲ್ಯಾಬ್ DM ಲಿಂಕ್‌ಗಳಿಂದ ಎಚ್ಚರ.',
      hi: 'नकली क्रिएटर गिवअवे, ब्रांड कोलैब DM और हैक्ड प्रोफाइल लिंक को पहचानें।',
    },
    accentColor: '#DB2777',
    secondaryColor: '#F59E0B',
    heroIcon: '📸',
    totalDurationLabel: '0:28',
    scenes: [
      {
        id: 'insta-1',
        stage: 'lure',
        durationSec: 7,
        badgeEmoji: '🎁',
        headline: {
          en: '1. "You Won Our iPhone Giveaway!"',
          kn: '1. "ನೀವು ಐಫೋನ್ ಗಿವ್‌ಅವೇ ಗೆದ್ದಿದ್ದೀರಿ!"',
          hi: '1. "आपने iPhone गिवअवे जीता है!"',
        },
        subtitle: {
          en: 'A lookalike influencer page tags you or sends a shiny DM.',
          kn: 'ಪ್ರಸಿದ್ಧ ಕ್ರಿಯೇಟರ್ ಹೆಸರಿನ ನಕಲಿ ಖಾತೆಯಿಂದ DM ಮೆಸೇಜ್ ಬರುತ್ತದೆ.',
          hi: 'मशहूर क्रिएटर के नाम जैसा नकली पेज आपको मैसेज या टैग करता है।',
        },
        narration: {
          en: 'Scene 1: A cloned Instagram account adds one extra dot to a creator’s handle and messages that you won an iPhone or ₹50,000.',
          kn: 'ದೃಶ್ಯ 1: ಕ್ರಿಯೇಟರ್ ಹೆಸರಿಗೆ ಒಂದು ಹೆಚ್ಚುವರಿ ಚುಕ್ಕೆ ಸೇರಿಸಿದ ನಕಲಿ ಇನ್‌ಸ್ಟಾ ಖಾತೆಯಿಂದ ನೀವು ಬಹುಮಾನ ಗೆದ್ದಿದ್ದೀರಿ ಎಂಬ ಸಂದೇಶ ಬರುತ್ತದೆ.',
          hi: 'दृश्य 1: क्रिएटर के नाम में एक एक्स्ट्रा डॉट जोड़कर बना नकली अकाउंट मैसेज करता है कि आप iPhone जीत गए हैं।',
        },
        visualProp: '@creator._official 🎁',
      },
      {
        id: 'insta-2',
        stage: 'trap',
        durationSec: 7,
        badgeEmoji: '💳',
        headline: {
          en: '2. "Pay ₹499 Shipping or Verify Link"',
          kn: '2. "₹499 ಡೆಲಿವರಿ ಶುಲ್ಕ ಕಟ್ಟಿ"',
          hi: '2. "₹499 शिपिंग फीस या लिंक वेरिफाई करें"',
        },
        subtitle: {
          en: 'They steal shipping fees or hijack your Instagram via a login link.',
          kn: 'ಶಿಪ್ಪಿಂಗ್ ಹಣ ಕಟ್ಟಿಸಿಕೊಂಡು ಅಥವಾ ಲಾಗಿನ್ ಲಿಂಕ್ ಮೂಲಕ ನಿಮ್ಮ ಖಾತೆ ಕದಿಯುತ್ತಾರೆ.',
          hi: 'शिपिंग फीस ठगकर या फिशिंग लिंक पर लॉगिन कराकर आपका अकाउंट हैक कर लेते हैं।',
        },
        narration: {
          en: 'Scene 2: The scammer asks for delivery charges via UPI or tells you to click a "claim prize" login link that steals your Instagram.',
          kn: 'ದೃಶ್ಯ 2: ಬಹುಮಾನ ಕಳಿಸಲು ₹499 ಡೆಲಿವರಿ ಚಾರ್ಜ್ ಕೇಳುತ್ತಾರೆ ಅಥವಾ ಲಾಗಿನ್ ಲಿಂಕ್ ಕಳಿಸಿ ನಿಮ್ಮ ಇನ್‌ಸ್ಟಾ ಖಾತೆಯನ್ನೇ ಹ್ಯಾಕ್ ಮಾಡುತ್ತಾರೆ.',
          hi: 'दृश्य 2: ठग डिलीवरी चार्ज के नाम पर UPI पैसे मांगता है या नकली लॉगिन लिंक से आपका इंस्टाग्राम छीन लेता है।',
        },
        visualProp: 'Phishing Login + ₹499',
      },
      {
        id: 'insta-3',
        stage: 'spotlight',
        durationSec: 7,
        badgeEmoji: '🔍',
        headline: {
          en: '3. Check Spelling & Fee Demands',
          kn: '3. ಖಾತೆ ಸ್ಪೆಲ್ಲಿಂಗ್ ಮತ್ತು ಶುಲ್ಕ ಗಮನಿಸಿ',
          hi: '3. स्पेलिंग और फीस की मांग देखें',
        },
        subtitle: {
          en: 'Tiny spelling tricks in @handles and fee requests expose fake pages.',
          kn: 'ಹೆಸರಿನ ಸಣ್ಣ ಬದಲಾವಣೆ ಮತ್ತು ಹಣದ ಬೇಡಿಕೆ ನಕಲಿ ಖಾತೆಯನ್ನು ಬಯಲು ಮಾಡುತ್ತದೆ.',
          hi: 'यूज़रनेम में हल्का बदलाव और पैसे मांगना तुरंत नकली पेज की पोल खोल देता है।',
        },
        narration: {
          en: 'Scene 3: Look closely at the username spelling and follower history—real giveaways never charge shipping or ask for passwords.',
          kn: 'ದೃಶ್ಯ 3: ಯೂಸರ್‌ನೇಮ್ ಸ್ಪೆಲ್ಲಿಂಗ್ ಗಮನಿಸಿ—ನಿಜವಾದ ಗಿವ್‌ಅವೇಯಲ್ಲಿ ಎಂದಿಗೂ ಡೆಲಿವರಿ ಹಣ ಅಥವಾ ಪಾಸ್‌ವರ್ಡ್ ಕೇಳುವುದಿಲ್ಲ.',
          hi: 'दृश्य 3: यूज़रनेम की स्पेलिंग ध्यान से देखें—असली गिवअवे में कभी शिपिंग फीस या पासवर्ड नहीं मांगा जाता।',
        },
        visualProp: '🚫 @extra_dot_scam',
      },
      {
        id: 'insta-4',
        stage: 'shield',
        durationSec: 7,
        badgeEmoji: '🛡️',
        headline: {
          en: '4. Block & Turn On App-Based 2FA',
          kn: '4. ಬ್ಲಾಕ್ ಮಾಡಿ ಮತ್ತು 2FA ಆನ್ ಮಾಡಿ',
          hi: '4. ब्लॉक करें और 2FA चालू करें',
        },
        subtitle: {
          en: 'Never click DM prize links and lock your account with two-step login.',
          kn: 'DM ಬಹುಮಾನ ಲಿಂಕ್ ಕ್ಲಿಕ್ ಮಾಡಬೇಡಿ ಮತ್ತು 2FA ಸುರಕ್ಷತೆ ಆನ್ ಮಾಡಿ.',
          hi: 'DM में आए इनाम के लिंक पर क्लिक न करें और अकाउंट में 2FA चालू रखें।',
        },
        narration: {
          en: 'Scene 4: Report and block fake giveaway accounts immediately, and protect your social profile with an authenticator app.',
          kn: 'ದೃಶ್ಯ 4: ನಕಲಿ ಖಾತೆಗಳನ್ನು ತಕ್ಷಣ ರಿಪೋರ್ಟ್ ಮಾಡಿ ಬ್ಲಾಕ್ ಮಾಡಿ ಮತ್ತು ನಿಮ್ಮ ಖಾತೆಗೆ 2FA ರಕ್ಷಣೆ ಹಾಕಿ.',
          hi: 'दृश्य 4: नकली अकाउंट को तुरंत रिपोर्ट व ब्लॉक करें और अपने प्रोफाइल पर 2FA सुरक्षा जरूर लगाएं।',
        },
        visualProp: '✅ Report + 2FA Lock',
      },
    ],
  },
  {
    guideId: 'video-telegram-task-scam',
    title: {
      en: 'Telegram "Like & Earn" Task Traps',
      kn: 'ಟೆಲಿಗ್ರಾಮ್ "ಲೈಕ್ ಮಾಡಿ ಗಳಿಸಿ" ವಂಚನೆ',
      hi: 'टेलीग्राम "लाइक करें और कमाएं" टास्क स्कैम',
    },
    shortSummary: {
      en: 'How small ₹150 starter payouts hook victims into losing lakhs.',
      kn: 'ಮೊದಲು ₹150 ಕೊಟ್ಟು ನಂಬಿಸಿ ನಂತರ ಲಕ್ಷಾಂತರ ರೂಪಾಯಿ ದೋಚುವ ಟಾಸ್ಕ್ ವಂಚನೆ.',
      hi: 'शुरुआत में ₹150 देकर भरोसा जीतने और फिर लाखों ठगने वाले प्रीपेड टास्क।',
    },
    accentColor: '#0284C7',
    secondaryColor: '#E11D48',
    heroIcon: '✈️',
    totalDurationLabel: '0:28',
    scenes: [
      {
        id: 'tg-1',
        stage: 'lure',
        durationSec: 7,
        badgeEmoji: '👍',
        headline: {
          en: '1. Get Paid ₹150 to Like Videos',
          kn: '1. ವೀಡಿಯೋ ಲೈಕ್‌ಗೆ ₹150 ಸಂಭಾವನೆ',
          hi: '1. वीडियो लाइक करने पर ₹150 कमाई',
        },
        subtitle: {
          en: 'A Telegram group pays real small cash for liking 3 posts first.',
          kn: 'ಮೊದಲ 3 ಪೋಸ್ಟ್ ಲೈಕ್ ಮಾಡಿದಾಗ ನಿಜವಾಗಿಯೂ ₹150 ಖಾತೆಗೆ ಹಾಕುತ್ತಾರೆ.',
          hi: 'शुरुआती 3 पोस्ट लाइक करने पर टेलीग्राम ग्रुप सच में ₹150 भेजता है।',
        },
        narration: {
          en: 'Scene 1: Strangers add you to a Telegram group and actually pay ₹150 to build trust for simple video-liking tasks.',
          kn: 'ದೃಶ್ಯ 1: ಅಪರಿಚಿತರು ಟೆಲಿಗ್ರಾಮ್ ಗ್ರೂಪ್‌ಗೆ ಸೇರಿಸಿ ನಂಬಿಕೆ ಹುಟ್ಟಿಸಲು ಮೊದಲ ಟಾಸ್ಕ್‌ಗೆ ನಿಜವಾಗಿಯೂ ₹150 ಪಾವತಿಸುತ್ತಾರೆ.',
          hi: 'दृश्य 1: अनजान लोग आपको टेलीग्राम ग्रुप में जोड़ते हैं और भरोसा जीतने के लिए सच में ₹150 देते हैं।',
        },
        visualProp: '+₹150 Bait Paid 👍',
      },
      {
        id: 'tg-2',
        stage: 'trap',
        durationSec: 7,
        badgeEmoji: '📈',
        headline: {
          en: '2. "VIP Prepaid Tasks" Trap',
          kn: '2. "VIP ಪ್ರಿಪೇಯ್ಡ್ ಟಾಸ್ಕ್" ಬಲೆ',
          hi: '2. "VIP प्रीपेड टास्क" का जाल',
        },
        subtitle: {
          en: 'They unlock big payouts only if you deposit ₹5,000, then ₹50,000.',
          kn: 'ದೊಡ್ಡ ಲಾಭ ಪಡೆಯಲು ಮೊದಲು ₹5,000, ನಂತರ ₹50,000 ಹೂಡಿಕೆ ಕೇಳುತ್ತಾರೆ.',
          hi: 'बड़ा मुनाफा अनलॉक करने के लिए पहले ₹5,000 और फिर ₹50,000 जमा कराते हैं।',
        },
        narration: {
          en: 'Scene 2: Next come "merchant prepaid tasks"—they freeze your dashboard balance and demand bigger deposits to withdraw your money.',
          kn: 'ದೃಶ್ಯ 2: ನಂತರ "VIP ಟಾಸ್ಕ್" ಹೆಸರಿನಲ್ಲಿ ಹಣ ಹಾಕಿಸಿ ನಿಮ್ಮ ಬ್ಯಾಲೆನ್ಸ್ ಫ್ರೀಜ್ ಮಾಡಿ ಇನ್ನಷ್ಟು ಹಣ ಕಟ್ಟಲು ಪೀಡಿಸುತ್ತಾರೆ.',
          hi: 'दृश्य 2: फिर वे "प्रीपेड टास्क" के नाम पर पैसे जमा कराते हैं और निकासी रोकने का बहाना बनाकर लाखों वसूलते हैं।',
        },
        visualProp: 'Frozen Balance -₹80,000',
      },
      {
        id: 'tg-3',
        stage: 'spotlight',
        durationSec: 7,
        badgeEmoji: '🔍',
        headline: {
          en: '3. Real Jobs Never Demand Deposits',
          kn: '3. ನಿಜವಾದ ಕೆಲಸಕ್ಕೆ ಹಣ ಕಟ್ಟಬೇಕಿಲ್ಲ',
          hi: '3. असली काम में पैसे जमा नहीं होते',
        },
        subtitle: {
          en: 'Fake screenshots of group members earning cash are bots.',
          kn: 'ಗ್ರೂಪ್‌ನಲ್ಲಿ ಬರುವ ಇತರರ ಲಾಭದ ಸ್ಕ್ರೀನ್‌ಶಾಟ್‌ಗಳು ನಕಲಿ ಬಾಟ್‌ಗಳಾಗಿರುತ್ತವೆ.',
          hi: 'ग्रुप में दिखने वाले दूसरे लोगों के कमाई के स्क्रीनशॉट नकली बॉट होते हैं।',
        },
        narration: {
          en: 'Scene 3: Watch out! Those happy members posting profit screenshots in the Telegram group are scammers working together.',
          kn: 'ದೃಶ್ಯ 3: ಎಚ್ಚರ! ಗ್ರೂಪ್‌ನಲ್ಲಿ ಹಣ ಬಂತು ಎಂದು ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಹಾಕುವವರೆಲ್ಲರೂ ವಂಚಕರ ತಂಡದವರೇ ಆಗಿರುತ್ತಾರೆ.',
          hi: 'दृश्य 3: सावधान! टेलीग्राम ग्रुप में कमाई के स्क्रीनशॉट भेजने वाले लोग ठगों के ही साथी या बॉट होते हैं।',
        },
        visualProp: '🚫 Fake Bot Members',
      },
      {
        id: 'tg-4',
        stage: 'shield',
        durationSec: 7,
        badgeEmoji: '🛡️',
        headline: {
          en: '4. Leave Group & Never Pay Ahead',
          kn: '4. ಗ್ರೂಪ್ ಬಿಡಿ ಮತ್ತು ಮುಂಗಡ ಹಣ ಕಟ್ಟಬೇಡಿ',
          hi: '4. ग्रुप छोड़ें और एडवांस न दें',
        },
        subtitle: {
          en: 'Exit unsolicited task groups immediately and report on 1930.',
          kn: 'ಇಂತಹ ಟಾಸ್ಕ್ ಗ್ರೂಪ್‌ನಿಂದ ತಕ್ಷಣ ಹೊರಬನ್ನಿ ಮತ್ತು 1930 ಗೆ ವರದಿ ಮಾಡಿ.',
          hi: 'ऐसे टास्क ग्रुप तुरंत छोड़ दें और किसी भी ठगी पर 1930 में शिकायत करें।',
        },
        narration: {
          en: 'Scene 4: Never deposit money to unlock "task earnings." Exit and report suspicious Telegram job groups right away.',
          kn: 'ದೃಶ್ಯ 4: ಟಾಸ್ಕ್ ಹಣ ಬಿಡಿಸಿಕೊಳ್ಳಲು ಎಂದಿಗೂ ಹಣ ಕಟ್ಟಬೇಡಿ. ಅನುಮಾನಾಸ್ಪದ ಗ್ರೂಪ್‌ನಿಂದ ತಕ್ಷಣ ಹೊರಬನ್ನಿ.',
          hi: 'दृश्य 4: कमाई निकालने के नाम पर कभी पैसे जमा न करें। संदिग्ध टेलीग्राम ग्रुप तुरंत छोड़ दें।',
        },
        visualProp: '✅ Exit & Block Group',
      },
    ],
  },
  {
    guideId: 'video-whatsapp-hijack',
    title: {
      en: 'WhatsApp Account Hijack & Pin Theft',
      kn: 'ವಾಟ್ಸಾಪ್ ಖಾತೆ ಹ್ಯಾಕ್ ಮತ್ತು ಪಿನ್ ಕಳವು',
      hi: 'व्हाट्सएप अकाउंट हैक और पिन चोरी',
    },
    shortSummary: {
      en: 'Protect your WhatsApp from 6-digit registration code forwarding tricks.',
      kn: '6-ಅಂಕಿಯ ಕೋಡ್ ಕೇಳಿ ವಾಟ್ಸಾಪ್ ಹ್ಯಾಕ್ ಮಾಡುವ ತಂತ್ರದಿಂದ ಪಾರಾಗಿ.',
      hi: '6-अंकों का कोड मांगकर व्हाट्सएप हैक करने की चाल से बचें।',
    },
    accentColor: '#16A34A',
    secondaryColor: '#0D9488',
    heroIcon: '💬',
    totalDurationLabel: '0:28',
    scenes: [
      {
        id: 'wa-1',
        stage: 'lure',
        durationSec: 7,
        badgeEmoji: '📩',
        headline: {
          en: '1. "I Sent My Code to You by Mistake"',
          kn: '1. "ನನ್ನ ಕೋಡ್ ತಪ್ಪಿ ನಿಮಗೆ ಬಂದಿದೆ"',
          hi: '1. "मेरा कोड गलती से आपको चला गया"',
        },
        subtitle: {
          en: 'A hacked friend’s number asks you to forward a 6-digit SMS code.',
          kn: 'ಹ್ಯಾಕ್ ಆದ ಸ್ನೇಹಿತನ ನಂಬರ್‌ನಿಂದ 6-ಅಂಕಿಯ SMS ಕೋಡ್ ಕಳಿಸಲು ಕೇಳುತ್ತಾರೆ.',
          hi: 'हैक हुए दोस्त के नंबर से 6-अंकों का SMS कोड फॉरवर्ड करने को कहा जाता है।',
        },
        narration: {
          en: 'Scene 1: A friend’s hacked WhatsApp messages saying, "Hey, I accidentally sent my verification code to your SMS—please forward it!"',
          kn: 'ದೃಶ್ಯ 1: ಹ್ಯಾಕ್ ಆದ ಸ್ನೇಹಿತನ ವಾಟ್ಸಾಪ್‌ನಿಂದ "ನನ್ನ ಕೋಡ್ ತಪ್ಪಿ ನಿಮ್ಮ ನಂಬರ್‌ಗೆ ಬಂದಿದೆ, ದಯವಿಟ್ಟು ಕಳಿಸಿ" ಎಂಬ ಮೆಸೇಜ್ ಬರುತ್ತದೆ.',
          hi: 'दृश्य 1: दोस्त के हैक हुए व्हाट्सएप से मैसेज आता है कि "मेरा वेरिफिकेशन कोड गलती से आपके SMS पर आ गया है, भेज दो!"',
        },
        visualProp: 'WhatsApp Code: 719-204',
      },
      {
        id: 'wa-2',
        stage: 'trap',
        durationSec: 7,
        badgeEmoji: '⚠️',
        headline: {
          en: '2. Scammer Takes Over Your Chat',
          kn: '2. ನಿಮ್ಮ ವಾಟ್ಸಾಪ್ ಹ್ಯಾಕರ್ ವಶಕ್ಕೆ',
          hi: '2. ठग आपका व्हाट्सएप छीन लेता है',
        },
        subtitle: {
          en: 'You get logged out while they message your contacts begging for loans.',
          kn: 'ನೀವು ಲಾಗ್‌ಔಟ್ ಆಗುತ್ತೀರಿ; ಅವರು ನಿಮ್ಮ ಸ್ನೇಹಿತರಲ್ಲಿ ಹಣ ಕೇಳುತ್ತಾರೆ.',
          hi: 'आपका व्हाट्सएप बंद हो जाता है और ठग आपके जानकारों से उधार पैसे मांगता है।',
        },
        narration: {
          en: 'Scene 2: That 6-digit code was actually for YOUR WhatsApp! Once shared, you’re locked out and the thief scams your contacts.',
          kn: 'ದೃಶ್ಯ 2: ಆ ಕೋಡ್ ನಿಮ್ಮದೇ ವಾಟ್ಸಾಪ್‌ನದ್ದಾಗಿರುತ್ತದೆ! ಕೋಡ್ ಕೊಟ್ಟ ತಕ್ಷಣ ನಿಮ್ಮ ಖಾತೆ ಲಾಕ್ ಆಗಿ ಸ್ನೇಹಿತರಿಗೆ ಮೋಸ ಮಾಡುತ್ತಾರೆ.',
          hi: 'दृश्य 2: वह कोड असल में आपके व्हाट्सएप का होता है! कोड बताते ही आपका अकाउंट छिन जाता है और सब से पैसे मांगे जाते हैं।',
        },
        visualProp: 'Logged Out! 📵',
      },
      {
        id: 'wa-3',
        stage: 'spotlight',
        durationSec: 7,
        badgeEmoji: '🔍',
        headline: {
          en: '3. Never Forward Registration Codes',
          kn: '3. ರಿಜಿಸ್ಟ್ರೇಶನ್ ಕೋಡ್ ಯಾರಿಗೂ ಕೊಡಬೇಡಿ',
          hi: '3. रजिस्ट्रेशन कोड कभी किसी को न दें',
        },
        subtitle: {
          en: 'Even if a friend asks, verify by voice call before sharing any code.',
          kn: 'ಸ್ನೇಹಿತರೇ ಕೇಳಿದರೂ ಯಾವುದೇ SMS ಕೋಡ್ ಕಳಿಸುವ ಮುನ್ನ ಕರೆ ಮಾಡಿ ಖಚಿತಪಡಿಸಿ.',
          hi: 'चाहे दोस्त ही क्यों न मांगे, कोई भी SMS कोड भेजने से पहले कॉल करके पक्का करें।',
        },
        narration: {
          en: 'Scene 3: WhatsApp registration SMS codes are private keys to your account. Never forward them to anyone, even known contacts.',
          kn: 'ದೃಶ್ಯ 3: ವಾಟ್ಸಾಪ್ SMS ಕೋಡ್ ನಿಮ್ಮ ಖಾತೆಯ ಕೀಲಿಕೈ ಇದ್ದಂತೆ. ಪರಿಚಿತರೇ ಕೇಳಿದರೂ ಅದನ್ನು ಹಂಚಿಕೊಳ್ಳಬೇಡಿ.',
          hi: 'दृश्य 3: व्हाट्सएप रजिस्ट्रेशन कोड आपके खाते की चाबी है। इसे कभी किसी जानकार के साथ भी साझा न करें।',
        },
        visualProp: '🚫 Never Share 6-Digit SMS',
      },
      {
        id: 'wa-4',
        stage: 'shield',
        durationSec: 7,
        badgeEmoji: '🛡️',
        headline: {
          en: '4. Enable Two-Step Verification PIN',
          kn: '4. ಟು-ಸ್ಟೆಪ್ ವೆರಿಫಿಕೇಶನ್ ಪಿನ್ ಆನ್ ಮಾಡಿ',
          hi: '4. टू-स्टेप वेरिफिकेशन पिन चालू करें',
        },
        subtitle: {
          en: 'Settings -> Account -> Two-step verification blocks account theft.',
          kn: 'Settings -> Account -> Two-step verification ಮೂಲಕ 6-ಅಂಕಿಯ ಪಿನ್ ಸೆಟ್ ಮಾಡಿ.',
          hi: 'Settings -> Account -> Two-step verification में 6-अंकों का पिन सेट करें।',
        },
        narration: {
          en: 'Scene 4: Turn on WhatsApp Two-Step Verification today! A custom 6-digit PIN stops hackers even if they see your SMS.',
          kn: 'ದೃಶ್ಯ 4: ಇಂದೇ ವಾಟ್ಸಾಪ್ Two-Step Verification ಪಿನ್ ಆನ್ ಮಾಡಿ! ಇದು ನಿಮ್ಮ ಖಾತೆಯನ್ನು ಹ್ಯಾಕರ್‌ಗಳಿಂದ ರಕ್ಷಿಸುತ್ತದೆ.',
          hi: 'दृश्य 4: आज ही व्हाट्सएप में टू-स्टेप वेरिफिकेशन पिन चालू करें! यह हैकर्स को आपका खाता छीनने से रोकता है।',
        },
        visualProp: '✅ Two-Step PIN ON',
      },
    ],
  },
  {
    guideId: 'video-sim-swap',
    title: {
      en: 'SIM Swap & Sudden "No Signal" Fraud',
      kn: 'ಸಿಮ್ ಸ್ವಾಪ್ ಮತ್ತು ಹಠಾತ್ "ನೋ ಸಿಗ್ನಲ್" ವಂಚನೆ',
      hi: 'सिम स्वैप और अचानक "नो सिग्नल" फ्रॉड',
    },
    shortSummary: {
      en: 'Why losing mobile network suddenly can mean a thief cloned your SIM.',
      kn: 'ಫೋನ್ ನೆಟ್‌ವರ್ಕ್ ಹಠಾತ್ ಹೋದರೆ ನಿಮ್ಮ ಸಿಮ್ ಬೇರೆಯವರ ಕೈಗೆ ಹೋಗಿರಬಹುದು.',
      hi: 'फोन में अचानक नेटवर्क गायब होने का मतलब हो सकता है कि आपका सिम क्लोन हो गया है।',
    },
    accentColor: '#EA580C',
    secondaryColor: '#D97706',
    heroIcon: '📶',
    totalDurationLabel: '0:28',
    scenes: [
      {
        id: 'sim-1',
        stage: 'lure',
        durationSec: 7,
        badgeEmoji: '📞',
        headline: {
          en: '1. Fake "eSIM / 5G Upgrade" Call',
          kn: '1. ನಕಲಿ "eSIM / 5G ಅಪ್‌ಗ್ರೇಡ್" ಕರೆ',
          hi: '1. नकली "eSIM / 5G अपग्रेड" कॉल',
        },
        subtitle: {
          en: 'Caller asks you to forward an SMS or share your 20-digit SIM number.',
          kn: 'ಕರೆಗಾರರು 20-ಅಂಕಿಯ ಸಿಮ್ ನಂಬರ್ ಅಥವಾ eSIM ಅನುಮೋದನೆ SMS ಕೇಳುತ್ತಾರೆ.',
          hi: 'कॉलर आपसे 20-अंकों का सिम नंबर या eSIM बदलने वाला SMS फॉरवर्ड कराता है।',
        },
        narration: {
          en: 'Scene 1: A fake telecom agent offers a free 5G upgrade and tricks you into confirming a SIM-change SMS request.',
          kn: 'ದೃಶ್ಯ 1: ನಕಲಿ ಟೆಲಿಕಾಂ ಏಜೆಂಟ್ ಉಚಿತ 5G ಅಪ್‌ಗ್ರೇಡ್ ನೆಪದಲ್ಲಿ ಸಿಮ್ ಬದಲಾವಣೆಯ SMS ಕಳಿಸುವಂತೆ ಮೋಸ ಮಾಡುತ್ತಾನೆ.',
          hi: 'दृश्य 1: नकली टेलीकॉम एजेंट मुफ्त 5G अपग्रेड का बहाना बनाकर आपसे सिम बदलने का SMS कन्फर्म करा लेता है।',
        },
        visualProp: '5G SIM Upgrade Trap',
      },
      {
        id: 'sim-2',
        stage: 'trap',
        durationSec: 7,
        badgeEmoji: '📵',
        headline: {
          en: '2. Signal Drops, Bank OTPs Redirect',
          kn: '2. ನೆಟ್‌ವರ್ಕ್ ಕಟ್ ಆಗಿ OTP ಕಳ್ಳರ ಪಾಲು',
          hi: '2. सिग्नल गायब और बैंक OTP चोरी',
        },
        subtitle: {
          en: 'Your phone shows "No Service" while your bank OTPs go to the scammer.',
          kn: 'ನಿಮ್ಮ ಫೋನ್‌ನಲ್ಲಿ "No Service" ತೋರಿಸಿ ಎಲ್ಲಾ ಬ್ಯಾಂಕ್ OTP ಕಳ್ಳರಿಗೆ ಹೋಗುತ್ತದೆ.',
          hi: 'आपके फोन में "No Service" दिखता है और सारे बैंक OTP ठग के सिम पर जाने लगते हैं।',
        },
        narration: {
          en: 'Scene 2: Suddenly your SIM goes dead ("No Signal") because your number is now active on the fraudster’s phone—giving them all bank OTPs.',
          kn: 'ದೃಶ್ಯ 2: ಹಠಾತ್ ನಿಮ್ಮ ಸಿಮ್ "No Signal" ಆಗುತ್ತದೆ; ಏಕೆಂದರೆ ನಿಮ್ಮ ನಂಬರ್ ವಂಚಕರ ಸಿಮ್‌ಗೆ ವರ್ಗಾವಣೆಯಾಗಿರುತ್ತದೆ.',
          hi: 'दृश्य 2: अचानक आपका सिग्नल चला जाता है क्योंकि आपका नंबर ठग के फोन में चालू हो चुका होता है और बैंक OTP उसे मिलने लगते हैं।',
        },
        visualProp: '📵 No Signal -> OTP Theft',
      },
      {
        id: 'sim-3',
        stage: 'spotlight',
        durationSec: 7,
        badgeEmoji: '🔍',
        headline: {
          en: '3. Sudden Network Loss Is a Red Flag',
          kn: '3. ಹಠಾತ್ ನೆಟ್‌ವರ್ಕ್ ನಷ್ಟ ಎಚ್ಚರಿಕೆ ಗಂಟೆ',
          hi: '3. अचानक नेटवर्क जाना बड़ा खतरा है',
        },
        subtitle: {
          en: 'Others around you have signal, but your SIM shows Emergency Calls Only.',
          kn: 'ಸುತ್ತಲಿನವರಿಗೆ ನೆಟ್‌ವರ್ಕ್ ಇದ್ದರೂ ನಿಮ್ಮ ಸಿಮ್ ಮಾತ್ರ ಬಂದ್ ಆಗಿದ್ದರೆ ಎಚ್ಚರ.',
          hi: 'आसपास सबके फोन में नेटवर्क हो और सिर्फ आपका सिम बंद दिखे तो सतर्क हो जाएं।',
        },
        narration: {
          en: 'Scene 3: If your phone loses signal in a normal coverage area and stays dead, do not ignore it—your SIM may have been swapped.',
          kn: 'ದೃಶ್ಯ 3: ಸಾಮಾನ್ಯ ಸ್ಥಳದಲ್ಲೂ ನಿಮ್ಮ ಫೋನ್ ಸಿಗ್ನಲ್ ಹಠಾತ್ ಕಡಿತಗೊಂಡರೆ ನಿರ್ಲಕ್ಷಿಸಬೇಡಿ—ಅದು ಸಿಮ್ ಸ್ವಾಪ್ ಆಗಿರಬಹುದು.',
          hi: 'दृश्य 3: अगर सामान्य जगह पर भी अचानक आपका नेटवर्क बंद हो जाए तो अनदेखा न करें—यह सिम स्वैप हो सकता है।',
        },
        visualProp: '⚠️ Emergency Calls Only',
      },
      {
        id: 'sim-4',
        stage: 'shield',
        durationSec: 7,
        badgeEmoji: '🛡️',
        headline: {
          en: '4. Call Telecom & Freeze Bank Fast',
          kn: '4. ತಕ್ಷಣ ಟೆಲಿಕಾಂ ಮತ್ತು ಬ್ಯಾಂಕ್ ಸಂಪರ್ಕಿಸಿ',
          hi: '4. तुरंत टेलीकॉम और बैंक को सूचित करें',
        },
        subtitle: {
          en: 'Never share SIM-upgrade SMS; alert your carrier & bank immediately.',
          kn: 'ಸಿಮ್ ಬದಲಾವಣೆ SMS ಕಳಿಸಬೇಡಿ; ಸಿಗ್ನಲ್ ಹೋದರೆ ತಕ್ಷಣ ಬ್ಯಾಂಕ್ ಖಾತೆ ಫ್ರೀಜ್ ಮಾಡಿ.',
          hi: 'सिम बदलने का SMS कभी न भेजें; नेटवर्क जाते ही तुरंत टेलीकॉम और बैंक से खाता फ्रीज़ कराएं।',
        },
        narration: {
          en: 'Scene 4: Call your telecom store and bank from another phone immediately if signal disappears, and never forward SIM-change messages.',
          kn: 'ದೃಶ್ಯ 4: ಸಿಗ್ನಲ್ ಹಠಾತ್ ಹೋದರೆ ತಕ್ಷಣ ಬೇರೆ ಫೋನ್‌ನಿಂದ ಟೆಲಿಕಾಂ ಕಂಪನಿ ಮತ್ತು ಬ್ಯಾಂಕ್‌ಗೆ ತಿಳಿಸಿ ಖಾತೆ ಸುರಕ್ಷಿತಗೊಳಿಸಿ.',
          hi: 'दृश्य 4: नेटवर्क गायब होते ही तुरंत दूसरे फोन से अपने टेलीकॉम ऑपरेटर और बैंक को कॉल करके खाता ब्लॉक कराएं।',
        },
        visualProp: '✅ Alert Carrier + Bank',
      },
    ],
  },
  {
    guideId: 'video-malicious-apk',
    title: {
      en: 'Fake Wedding Card & Parcel .APK Files',
      kn: 'ನಕಲಿ ಮದುವೆ ಕಾರ್ಡ್ ಮತ್ತು ಪಾರ್ಸೆಲ್ .APK ಫೈಲ್',
      hi: 'नकली शादी कार्ड और पार्सल .APK फाइल',
    },
    shortSummary: {
      en: 'Why installing .apk files sent on WhatsApp gives hackers full phone access.',
      kn: 'ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ಬರುವ .apk ಫೈಲ್ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿದರೆ ಫೋನ್ ಹ್ಯಾಕ್ ಆಗುತ್ತದೆ.',
      hi: 'व्हाट्सएप पर आई .apk फाइल इंस्टॉल करने से हैकर को पूरे फोन का कंट्रोल मिल जाता है।',
    },
    accentColor: '#E11D48',
    secondaryColor: '#F97316',
    heroIcon: '🦠',
    totalDurationLabel: '0:28',
    scenes: [
      {
        id: 'apk-1',
        stage: 'lure',
        durationSec: 7,
        badgeEmoji: '💌',
        headline: {
          en: '1. "Wedding_Card.apk" on WhatsApp',
          kn: '1. ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ "Wedding_Card.apk"',
          hi: '1. व्हाट्सएप पर "Wedding_Card.apk"',
        },
        subtitle: {
          en: 'A message sends a "Wedding Invitation" or "Traffic Challan" app file.',
          kn: '"ಮದುವೆ ಆಮಂತ್ರಣ" ಅಥವಾ "ಟ್ರಾಫಿಕ್ ಚಲನ್" ಹೆಸರಿನಲ್ಲಿ ಆ್ಯಪ್ ಫೈಲ್ ಬರುತ್ತದೆ.',
          hi: '"शादी का कार्ड" या "ट्रैफिक चालान" के नाम से एक ऐप फाइल भेजी जाती है।',
        },
        narration: {
          en: 'Scene 1: A stranger—or a hacked contact—sends a file named "Wedding_Invitation.apk" or "RTO_Challan.apk" telling you to open it.',
          kn: 'ದೃಶ್ಯ 1: ಅಪರಿಚಿತರು ಅಥವಾ ಹ್ಯಾಕ್ ಆದ ನಂಬರ್‌ನಿಂದ "ಮದುವೆ ಕಾರ್ಡ್.apk" ಅಥವಾ "ಚಲನ್.apk" ಫೈಲ್ ತೆರೆಯಲು ಕಳಿಸುತ್ತಾರೆ.',
          hi: 'दृश्य 1: अनजान या हैक नंबर से "Wedding_Invitation.apk" या "Traffic_Challan.apk" फाइल खोलने के लिए भेजी जाती है।',
        },
        visualProp: '💌 Wedding_Invite.apk',
      },
      {
        id: 'apk-2',
        stage: 'trap',
        durationSec: 7,
        badgeEmoji: '🕷️',
        headline: {
          en: '2. Hidden Spyware Reads Your SMS',
          kn: '2. ರಹಸ್ಯ ವೈರಸ್ ನಿಮ್ಮ SMS ಓದುತ್ತದೆ',
          hi: '2. छिपा मैलवेयर आपके SMS पढ़ता है',
        },
        subtitle: {
          en: 'The fake app steals banking OTPs and forwards itself to your contacts.',
          kn: 'ನಕಲಿ ಆ್ಯಪ್ ನಿಮ್ಮ ಬ್ಯಾಂಕ್ OTP ಕದ್ದು ಎಲ್ಲಾ ಸ್ನೇಹಿತರಿಗೂ ಅದೇ ಫೈಲ್ ಕಳಿಸುತ್ತದೆ.',
          hi: 'यह नकली ऐप आपके बैंक OTP चुराता है और आपके सभी कॉन्टैक्ट्स को यही फाइल भेज देता है।',
        },
        narration: {
          en: 'Scene 2: Installing that .apk grants SMS and notification permissions, quietly sending every bank OTP straight to hackers.',
          kn: 'ದೃಶ್ಯ 2: ಆ .apk ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡಿದರೆ ನಿಮ್ಮ SMS ಮತ್ತು ನೋಟಿಫಿಕೇಶನ್ ಅನುಮತಿ ಪಡೆದು ಎಲ್ಲಾ ಬ್ಯಾಂಕ್ OTP ಕದಿಯುತ್ತದೆ.',
          hi: 'दृश्य 2: यह .apk इंस्टॉल करते ही आपके SMS और नोटिफिकेशन की अनुमति लेकर सारे बैंक OTP चुपचाप चुरा लेता है।',
        },
        visualProp: 'Spyware Steals OTPs 🕷️',
      },
      {
        id: 'apk-3',
        stage: 'spotlight',
        durationSec: 7,
        badgeEmoji: '🔍',
        headline: {
          en: '3. Cards Are PDF/Images—Never .APK',
          kn: '3. ಕಾರ್ಡ್‌ಗಳು PDF/ಚಿತ್ರ—.APK ಅಲ್ಲ',
          hi: '3. कार्ड PDF/फोटो होते हैं—.APK नहीं',
        },
        subtitle: {
          en: 'An invitation or bill is never an installable Android app (.apk).',
          kn: 'ಮದುವೆ ಕಾರ್ಡ್ ಅಥವಾ ಚಲನ್ ಎಂದಿಗೂ ಇನ್‌ಸ್ಟಾಲ್ ಮಾಡುವ .apk ಫೈಲ್ ಆಗಿರುವುದಿಲ್ಲ.',
          hi: 'शादी का कार्ड, बिल या चालान कभी भी इंस्टॉल होने वाली .apk फाइल नहीं होती।',
        },
        narration: {
          en: 'Scene 3: Real wedding cards and challans open as PDFs or photos—any file ending in ".apk" on WhatsApp is an Android app installer!',
          kn: 'ದೃಶ್ಯ 3: ನಿಜವಾದ ಕಾರ್ಡ್ ಅಥವಾ ಬಿಲ್ PDF ಅಥವಾ ಫೋಟೋ ಆಗಿರುತ್ತದೆ; ".apk" ಎಂದು ಕೊನೆಗೊಳ್ಳುವ ಫೈಲ್ ಆ್ಯಪ್ ಆಗಿರುತ್ತದೆ!',
          hi: 'दृश्य 3: असली कार्ड या चालान PDF या फोटो होते हैं—जिस फाइल के अंत में ".apk" हो, वह खतरनाक ऐप हो सकता है!',
        },
        visualProp: '🚫 Never Open .APK',
      },
      {
        id: 'apk-4',
        stage: 'shield',
        durationSec: 7,
        badgeEmoji: '🛡️',
        headline: {
          en: '4. Install Only From Official Stores',
          kn: '4. ಅಧಿಕೃತ ಸ್ಟೋರ್‌ಗಳಿಂದ ಮಾತ್ರ ಆ್ಯಪ್ ಹಾಕಿ',
          hi: '4. केवल ऑफिशियल स्टोर से ऐप डालें',
        },
        subtitle: {
          en: 'Keep "Install unknown apps" OFF and delete suspicious .apk files.',
          kn: 'ಶಂಕಿತ .apk ಫೈಲ್ ಡಿಲೀಟ್ ಮಾಡಿ ಮತ್ತು "Install unknown apps" ಆಫ್ ಇಡಿ.',
          hi: 'संदिग्ध .apk फाइल तुरंत डिलीट करें और "Install unknown apps" बंद रखें।',
        },
        narration: {
          en: 'Scene 4: Never tap ".apk" files in chat apps. Download apps only from Google Play Store or Apple App Store.',
          kn: 'ದೃಶ್ಯ 4: ಚಾಟ್‌ನಲ್ಲಿ ಬರುವ ".apk" ಫೈಲ್‌ಗಳನ್ನು ಎಂದಿಗೂ ತೆರೆಯಬೇಡಿ. ಕೇವಲ Play Store ನಿಂದ ಮಾತ್ರ ಆ್ಯಪ್ ಪಡೆಯಿರಿ.',
          hi: 'दृश्य 4: चैट में आई ".apk" फाइल कभी न खोलें। ऐप हमेशा Google Play Store या आधिकारिक स्टोर से ही डाउनलोड करें।',
        },
        visualProp: '✅ Play Protect ON',
      },
    ],
  },
  {
    guideId: 'video-public-wifi-juice',
    title: {
      en: 'Public Wi-Fi & USB Charging Risks',
      kn: 'ಪಬ್ಲಿಕ್ ವೈ-ಫೈ ಮತ್ತು USB ಚಾರ್ಜಿಂಗ್ ಅಪಾಯ',
      hi: 'पब्लिक Wi-Fi और USB चार्जिंग के खतरे',
    },
    shortSummary: {
      en: 'Stay safe when using airport Wi-Fi or public USB charging ports.',
      kn: 'ಏರ್‌ಪೋರ್ಟ್ ವೈ-ಫೈ ಅಥವಾ ಪಬ್ಲಿಕ್ USB ಚಾರ್ಜರ್ ಬಳಸುವಾಗ ಸುರಕ್ಷಿತವಾಗಿರಿ.',
      hi: 'स्टेशन या कैफे के मुफ्त Wi-Fi और पब्लिक USB चार्जिंग पोर्ट से सुरक्षित रहें।',
    },
    accentColor: '#0EA5E9',
    secondaryColor: '#0D9488',
    heroIcon: '📡',
    totalDurationLabel: '0:28',
    scenes: [
      {
        id: 'wifi-1',
        stage: 'lure',
        durationSec: 7,
        badgeEmoji: '📶',
        headline: {
          en: '1. "Free_Airport_WiFi" & Open USB',
          kn: '1. ಉಚಿತ ಪಬ್ಲಿಕ್ ವೈ-ಫೈ ಮತ್ತು USB ಪೋರ್ಟ್',
          hi: '1. "Free_Airport_WiFi" और पब्लिक USB',
        },
        subtitle: {
          en: 'You connect to open Wi-Fi or plug straight into a public USB socket.',
          kn: 'ಪಾಸ್‌ವರ್ಡ್ ಇಲ್ಲದ ಉಚಿತ ವೈ-ಫೈ ಅಥವಾ ಸಾರ್ವಜನಿಕ USB ಕೇಬಲ್ ಬಳಸುತ್ತೀರಿ.',
          hi: 'आप बिना पासवर्ड वाले फ्री Wi-Fi या पब्लिक USB पोर्ट में सीधे फोन लगाते हैं।',
        },
        narration: {
          en: 'Scene 1: At a café or station, you join an open "Free_WiFi" hotspot or plug your phone straight into a public USB charging port.',
          kn: 'ದೃಶ್ಯ 1: ರೈಲ್ವೆ ನಿಲ್ದಾಣ ಅಥವಾ ಕೆಫೆಯಲ್ಲಿ ಸುರಕ್ಷತೆಯಿಲ್ಲದ ಉಚಿತ ವೈ-ಫೈ ಅಥವಾ ಸಾರ್ವಜನಿಕ USB ಪೋರ್ಟ್‌ಗೆ ಫೋನ್ ಸಂಪರ್ಕಿಸುತ್ತೀರಿ.',
          hi: 'दृश्य 1: कैफे या स्टेशन पर आप खुले "Free_WiFi" से जुड़ते हैं या पब्लिक USB पोर्ट में सीधे फोन चार्जिंग पर लगाते हैं।',
        },
        visualProp: 'Free_Public_WiFi 📶',
      },
      {
        id: 'wifi-2',
        stage: 'trap',
        durationSec: 7,
        badgeEmoji: '🕵️',
        headline: {
          en: '2. Snooping & Juice-Jacking',
          kn: '2. ಡೇಟಾ ಕಳ್ಳತನ ಮತ್ತು ಜ್ಯೂಸ್-ಜ್ಯಾಕಿಂಗ್',
          hi: '2. डेटा जासूसी और जूस-जैकिंग',
        },
        subtitle: {
          en: 'Fake hotspots watch unencrypted logins; rigged USB ports push malware.',
          kn: 'ನಕಲಿ ವೈ-ಫೈ ನಿಮ್ಮ ಪಾಸ್‌ವರ್ಡ್ ಗಮನಿಸುತ್ತದೆ; USB ಪೋರ್ಟ್ ಡೇಟಾ ಕದಿಯಬಹುದು.',
          hi: 'नकली हॉटस्पॉट आपका लॉगिन देख सकता है और खराब USB पोर्ट डेटा चुरा सकता है।',
        },
        narration: {
          en: 'Scene 2: Attackers on the same open network intercept insecure logins, while tampered USB ports can transfer malware ("juice-jacking").',
          kn: 'ದೃಶ್ಯ 2: ಅದೇ ನೆಟ್‌ವರ್ಕ್‌ನಲ್ಲಿರುವ ಹ್ಯಾಕರ್‌ಗಳು ನಿಮ್ಮ ಲಾಗಿನ್ ವಿವರ ಕದಿಯಬಹುದು ಅಥವಾ USB ಮೂಲಕ ಮಾಲ್‌ವೇರ್ ಹಾಕಬಹುದು.',
          hi: 'दृश्य 2: एक ही खुले नेटवर्क पर हैकर असुरक्षित डेटा देख सकते हैं और छेड़छाड़ किए गए USB पोर्ट मैलवेयर डाल सकते हैं।',
        },
        visualProp: '⚠️ Data Sniffing',
      },
      {
        id: 'wifi-3',
        stage: 'spotlight',
        durationSec: 7,
        badgeEmoji: '🔍',
        headline: {
          en: '3. Avoid Banking on Open Wi-Fi',
          kn: '3. ಪಬ್ಲಿಕ್ ವೈ-ಫೈನಲ್ಲಿ ಬ್ಯಾಂಕಿಂಗ್ ಬೇಡ',
          hi: '3. फ्री Wi-Fi पर बैंकिंग न करें',
        },
        subtitle: {
          en: 'Watch out for "Trust This Computer" pop-ups while charging.',
          kn: 'ಚಾರ್ಜಿಂಗ್ ವೇಳೆ "Allow Data Transfer" ಪಾಪ್-ಅಪ್ ಬಂದರೆ ತಕ್ಷಣ ತೆಗೆಯಿರಿ.',
          hi: 'चार्जिंग के समय "Allow Data Transfer" का पॉप-अप दिखे तो तुरंत केबल निकाल लें।',
        },
        narration: {
          en: 'Scene 3: Red flag! If a charging port asks to "Trust device" or "Transfer files," unplug at once, and avoid bank apps on public Wi-Fi.',
          kn: 'ದೃಶ್ಯ 3: ಎಚ್ಚರ! ಚಾರ್ಜರ್ ಹಾಕಿದಾಗ "Transfer files" ಕೇಳಿದರೆ ತಕ್ಷಣ ಕೇಬಲ್ ತೆಗೆಯಿರಿ ಮತ್ತು ಉಚಿತ ವೈ-ಫೈನಲ್ಲಿ ಬ್ಯಾಂಕಿಂಗ್ ಮಾಡಬೇಡಿ.',
          hi: 'दृश्य 3: सावधान! चार्जिंग पोर्ट पर "Transfer files" पूछे तो तुरंत केबल हटाएं और पब्लिक Wi-Fi पर बैंकिंग ऐप न चलाएं।',
        },
        visualProp: '🚫 Trust This PC?',
      },
      {
        id: 'wifi-4',
        stage: 'shield',
        durationSec: 7,
        badgeEmoji: '🛡️',
        headline: {
          en: '4. Use Mobile Data & Own Power Brick',
          kn: '4. ಮೊಬೈಲ್ ಡೇಟಾ ಮತ್ತು ಸ್ವಂತ ಚಾರ್ಜರ್ ಬಳಸಿ',
          hi: '4. मोबाइल डेटा और अपना चार्जर इस्तेमाल करें',
        },
        subtitle: {
          en: 'Switch to 4G/5G for payments and plug into AC wall sockets or power banks.',
          kn: 'ಪಾವತಿಗೆ ಮೊಬೈಲ್ ಡೇಟಾ ಬಳಸಿ ಮತ್ತು ಪವರ್ ಬ್ಯಾಂಕ್ ಅಥವಾ ಸ್ವಂತ ಅಡಾಪ್ಟರ್ ಬಳಸಿ.',
          hi: 'पेमेंट के लिए मोबाइल डेटा का उपयोग करें और अपना पावर बैंक या वॉल एडॉप्टर लगाएं।',
        },
        narration: {
          en: 'Scene 4: Use your own cellular data for banking, carry a power bank or wall adapter, and turn off auto-join Wi-Fi.',
          kn: 'ದೃಶ್ಯ 4: ಹಣಕಾಸು ಕೆಲಸಗಳಿಗೆ ನಿಮ್ಮದೇ ಮೊಬೈಲ್ ಡೇಟಾ ಬಳಸಿ ಮತ್ತು ಪವರ್ ಬ್ಯಾಂಕ್ ಅಥವಾ ಸ್ವಂತ ಚಾರ್ಜರ್ ಇಟ್ಟುಕೊಳ್ಳಿ.',
          hi: 'दृश्य 4: बैंकिंग के लिए हमेशा अपना मोबाइल डेटा चुनें और पब्लिक जगहों पर खुद का पावर बैंक या चार्जर इस्तेमाल करें।',
        },
        visualProp: '✅ Mobile 5G + Own Plug',
      },
    ],
  },
  {
    guideId: 'video-crypto-rugpull',
    title: {
      en: 'Fake Investment & "Double Money" Apps',
      kn: 'ನಕಲಿ ಹೂಡಿಕೆ ಮತ್ತು "ಹಣ ಡಬಲ್" ಆ್ಯಪ್',
      hi: 'नकली निवेश और "पैसे डबल" ऐप',
    },
    shortSummary: {
      en: 'Why guaranteed 30% weekly stock or crypto returns are fake dashboards.',
      kn: 'ವಾರಕ್ಕೆ 30% ಗ್ಯಾರಂಟಿ ಲಾಭ ತೋರಿಸುವ ನಕಲಿ ಟ್ರೇಡಿಂಗ್ ಆ್ಯಪ್‌ಗಳಿಂದ ಎಚ್ಚರ.',
      hi: 'हर हफ्ते 30% पक्के मुनाफे का झांसा देने वाले नकली ट्रेडिंग ऐप को पहचानें।',
    },
    accentColor: '#10B981',
    secondaryColor: '#0284C7',
    heroIcon: '📊',
    totalDurationLabel: '0:28',
    scenes: [
      {
        id: 'inv-1',
        stage: 'lure',
        durationSec: 7,
        badgeEmoji: '📈',
        headline: {
          en: '1. "Guaranteed 25% Weekly Profit"',
          kn: '1. "ವಾರಕ್ಕೆ 25% ಖಚಿತ ಲಾಭ" ಜಾಹೀರಾತು',
          hi: '1. "हर हफ्ते 25% पक्का मुनाफा"',
        },
        subtitle: {
          en: 'VIP WhatsApp trading groups promise insider stock or crypto tips.',
          kn: 'VIP ವಾಟ್ಸಾಪ್ ಗ್ರೂಪ್‌ಗಳಲ್ಲಿ ಶೇರ್ ಮಾರುಕಟ್ಟೆ ಅಥವಾ ಕ್ರಿಪ್ಟೋ ಖಚಿತ ಲಾಭದ ಆಮಿಷ.',
          hi: 'VIP व्हाट्सएप ट्रेडिंग ग्रुप में शेयर या क्रिप्टो से पक्की कमाई का दावा होता है।',
        },
        narration: {
          en: 'Scene 1: A social ad drops you into a "VIP Trading Group" where mentors promise guaranteed 25% weekly profits on a special app.',
          kn: 'ದೃಶ್ಯ 1: ಸೋಶಿಯಲ್ ಮೀಡಿಯಾ ಜಾಹೀರಾತಿನ ಮೂಲಕ "VIP ಟ್ರೇಡಿಂಗ್ ಗ್ರೂಪ್" ಸೇರಿಸಿ ವಾರಕ್ಕೆ 25% ಖಚಿತ ಲಾಭ ಕೊಡುವುದಾಗಿ ನಂಬಿಸುತ್ತಾರೆ.',
          hi: 'दृश्य 1: एक विज्ञापन आपको "VIP ट्रेडिंग ग्रुप" में ले जाता है जहां हर हफ्ते 25% पक्के मुनाफे का वादा किया जाता है।',
        },
        visualProp: '+25% Guaranteed! 📈',
      },
      {
        id: 'inv-2',
        stage: 'trap',
        durationSec: 7,
        badgeEmoji: '🧊',
        headline: {
          en: '2. Fake Profits Rise, Withdrawals Fail',
          kn: '2. ನಕಲಿ ಲಾಭ ಏರುತ್ತದೆ, ಹಣ ಬರುವುದಿಲ್ಲ',
          hi: '2. नकली मुनाफा दिखता है, निकासी बंद',
        },
        subtitle: {
          en: 'Screen numbers climb, then they demand 20% "tax" before withdrawal.',
          kn: 'ಆ್ಯಪ್‌ನಲ್ಲಿ ಲಾಭ ಕಂಡರೂ ಹಣ ತೆಗೆಯಲು 20% ಟ್ಯಾಕ್ಸ್ ಕಟ್ಟಲು ಕೇಳುತ್ತಾರೆ.',
          hi: 'स्क्रीन पर बड़ा मुनाफा दिखता है, पर पैसे निकालने पर 20% "टैक्स" मांगते हैं।',
        },
        narration: {
          en: 'Scene 2: The fake app shows your ₹50,000 growing into ₹3 lakhs—but when you withdraw, they block it and demand "tax fees."',
          kn: 'ದೃಶ್ಯ 2: ನಿಮ್ಮ ₹50,000 ಹಣ ₹3 ಲಕ್ಷ ಆಗಿರುವಂತೆ ನಕಲಿ ಆ್ಯಪ್ ತೋರಿಸುತ್ತದೆ; ಆದರೆ ವಿತ್‌ಡ್ರಾ ಮಾಡಲು "ಟ್ಯಾಕ್ಸ್" ಕಟ್ಟಲು ಹೇಳಿ ಮೋಸ ಮಾಡುತ್ತಾರೆ.',
          hi: 'दृश्य 2: नकली ऐप में ₹50,000 बढ़कर ₹3 लाख दिखते हैं, लेकिन निकालने की कोशिश पर वे "टैक्स" के नाम पर और पैसे मांगते हैं।',
        },
        visualProp: 'Pay 20% Tax to Withdraw',
      },
      {
        id: 'inv-3',
        stage: 'spotlight',
        durationSec: 7,
        badgeEmoji: '🔍',
        headline: {
          en: '3. No Market Guarantees Fixed Gains',
          kn: '3. ಯಾವುದೇ ಮಾರುಕಟ್ಟೆ ಖಚಿತ ಲಾಭ ಕೊಡದು',
          hi: '3. कोई भी मार्केट पक्का मुनाफा नहीं देता',
        },
        subtitle: {
          en: 'Unregistered apps and deposits into random personal bank accounts.',
          kn: 'SEBI ನೋಂದಣಿ ಇಲ್ಲದ ಆ್ಯಪ್ ಮತ್ತು ವೈಯಕ್ತಿಕ ಖಾತೆಗಳಿಗೆ ಹಣ ಹಾಕಿಸುವುದು.',
          hi: 'SEBI से गैर-पंजीकृत ऐप और अनजान पर्सनल बैंक खातों में पैसे मंगाना।',
        },
        narration: {
          en: 'Scene 3: Real investments carry risk and never pay guaranteed returns, nor do regulated brokers take deposits in personal accounts.',
          kn: 'ದೃಶ್ಯ 3: ನಿಜವಾದ ಹೂಡಿಕೆಯಲ್ಲಿ ಗ್ಯಾರಂಟಿ ಲಾಭ ಇರುವುದಿಲ್ಲ ಮತ್ತು ಅಧಿಕೃತ ಬ್ರೋಕರ್‌ಗಳು ವೈಯಕ್ತಿಕ ಖಾತೆಗೆ ಹಣ ಕೇಳುವುದಿಲ್ಲ.',
          hi: 'दृश्य 3: असली निवेश में पक्का मुनाफा नहीं होता और न ही असली ब्रोकर अनजान पर्सनल खातों में पैसे जमा कराते हैं।',
        },
        visualProp: '🚫 Unregistered Broker',
      },
      {
        id: 'inv-4',
        stage: 'shield',
        durationSec: 7,
        badgeEmoji: '🛡️',
        headline: {
          en: '4. Verify SEBI Registration First',
          kn: '4. ಮೊದಲು SEBI ನೋಂದಣಿ ಪರೀಕ್ಷಿಸಿ',
          hi: '4. पहले SEBI रजिस्ट्रेशन जांचें',
        },
        subtitle: {
          en: 'Invest only through SEBI-registered brokers and official platforms.',
          kn: 'SEBI ನೋಂದಾಯಿತ ಅಧಿಕೃತ ಬ್ರೋಕರ್‌ಗಳ ಮೂಲಕ ಮಾತ್ರ ಹೂಡಿಕೆ ಮಾಡಿ.',
          hi: 'केवल SEBI-पंजीकृत ब्रोकर और आधिकारिक प्लेटफॉर्म के ज़रिए ही निवेश करें।',
        },
        narration: {
          en: 'Scene 4: Walk away from guaranteed-return chat groups and verify every broker on the official SEBI website before investing.',
          kn: 'ದೃಶ್ಯ 4: ಗ್ಯಾರಂಟಿ ಲಾಭ ಹೇಳುವ ಗ್ರೂಪ್‌ಗಳಿಂದ ದೂರವಿರಿ ಮತ್ತು ಹೂಡಿಕೆಗೂ ಮುನ್ನ SEBI ವೆಬ್‌ಸೈಟ್‌ನಲ್ಲಿ ಪರಿಶೀಲಿಸಿ.',
          hi: 'दृश्य 4: गारंटीड रिटर्न वाले ग्रुप्स से दूर रहें और निवेश से पहले SEBI की वेबसाइट पर ब्रोकर की जांच करें।',
        },
        visualProp: '✅ SEBI Verified Only',
      },
    ],
  },
  {
    guideId: 'video-loan-app-extortion',
    title: {
      en: 'Illegal Instant Loan App Blackmail',
      kn: 'ಅಕ್ರಮ ಇನ್‌ಸ್ಟಂಟ್ ಲೋನ್ ಆ್ಯಪ್ ಬ್ಲ್ಯಾಕ್‌ಮೇಲ್',
      hi: 'अवैध इंस्टेंट लोन ऐप ब्लैकमेल',
    },
    shortSummary: {
      en: 'Avoid 7-day loan apps that steal contacts and gallery photos.',
      kn: 'ಫೋನ್ ಕಾಂಟ್ಯಾಕ್ಟ್ ಮತ್ತು ಫೋಟೋ ಕದಿಯುವ 7-ದಿನದ ಲೋನ್ ಆ್ಯಪ್‌ಗಳಿಂದ ದೂರವಿರಿ.',
      hi: 'कॉन्टैक्ट्स और फोटो चुराकर ब्लैकमेल करने वाले 7-दिन के लोन ऐप से बचें।',
    },
    accentColor: '#BE123C',
    secondaryColor: '#9333EA',
    heroIcon: '💸',
    totalDurationLabel: '0:28',
    scenes: [
      {
        id: 'loan-1',
        stage: 'lure',
        durationSec: 7,
        badgeEmoji: '⚡',
        headline: {
          en: '1. "Instant Cash in 5 Minutes—No Docs"',
          kn: '1. "5 ನಿಮಿಷದಲ್ಲಿ ಸಾಲ—ದಾಖಲೆ ಬೇಡ"',
          hi: '1. "5 मिनट में लोन—बिना कागज़ात"',
        },
        subtitle: {
          en: 'An unknown loan app asks for Contacts, Camera, and Gallery access.',
          kn: 'ನಕಲಿ ಲೋನ್ ಆ್ಯಪ್ ನಿಮ್ಮ ಕಾಂಟ್ಯಾಕ್ಟ್, ಕ್ಯಾಮೆರಾ ಮತ್ತು ಗ್ಯಾಲರಿ ಅನುಮತಿ ಕೇಳುತ್ತದೆ.',
          hi: 'एक अनजान लोन ऐप आपसे Contacts, Camera और Gallery की अनुमति मांगता है।',
        },
        narration: {
          en: 'Scene 1: An advertisement promises quick cash in 5 minutes without paperwork—if you install their app and allow full contacts and photo access.',
          kn: 'ದೃಶ್ಯ 1: ದಾಖಲೆಗಳಿಲ್ಲದೆ 5 ನಿಮಿಷದಲ್ಲಿ ಸಾಲ ನೀಡುವುದಾಗಿ ಹೇಳಿ ಫೋನ್ ಕಾಂಟ್ಯಾಕ್ಟ್ ಮತ್ತು ಫೋಟೋ ಅನುಮತಿ ಕೇಳುತ್ತಾರೆ.',
          hi: 'दृश्य 1: विज्ञापन बिना कागज़ के 5 मिनट में लोन का वादा करता है और ऐप में Contacts व Photos की अनुमति मांगता है।',
        },
        visualProp: 'Allow Contacts & Gallery?',
      },
      {
        id: 'loan-2',
        stage: 'trap',
        durationSec: 7,
        badgeEmoji: '😈',
        headline: {
          en: '2. 7-Day Harassment & Extortion',
          kn: '2. 7-ದಿನದ ಬಡ್ಡಿ ಮತ್ತು ಬೆದರಿಕೆ ಕರೆ',
          hi: '2. 7-दिन में वसूली और धमकी',
        },
        subtitle: {
          en: 'They charge crazy interest and threaten to message your family.',
          kn: 'ಭಾರಿ ಬಡ್ಡಿ ಕೇಳಿ ನಿಮ್ಮ ಕುಟುಂಬದವರಿಗೆ ಕೆಟ್ಟ ಮೆಸೇಜ್ ಕಳಿಸುವುದಾಗಿ ಹೆದರಿಸುತ್ತಾರೆ.',
          hi: 'मनमाना ब्याज मांगकर वे आपके रिश्तेदारों को फर्जी फोटो भेजने की धमकी देते हैं।',
        },
        narration: {
          en: 'Scene 2: You receive less than half the loan and, within 7 days, recovery agents threaten to send fake edited images to your contacts.',
          kn: 'ದೃಶ್ಯ 2: ಅರ್ಧದಷ್ಟು ಹಣ ಮಾತ್ರ ಕೊಟ್ಟು 7 ದಿನದಲ್ಲಿ ದುಪ್ಪಟ್ಟು ಹಣ ಕೇಳಿ ನಿಮ್ಮ ಕಾಂಟ್ಯಾಕ್ಟ್‌ಗಳಿಗೆ ನಕಲಿ ಫೋಟೋ ಕಳಿಸುವುದಾಗಿ ಬೆದರಿಸುತ್ತಾರೆ.',
          hi: 'दृश्य 2: आधी रकम देकर 7 दिन में ही दोगुना पैसा मांगते हैं और आपके कॉन्टैक्ट्स को बदनाम करने की धमकी देते हैं।',
        },
        visualProp: 'Harassment Calls 📵',
      },
      {
        id: 'loan-3',
        stage: 'spotlight',
        durationSec: 7,
        badgeEmoji: '🔍',
        headline: {
          en: '3. RBI Banks Never Take Contacts',
          kn: '3. ಅಧಿಕೃತ ಬ್ಯಾಂಕ್ ಕಾಂಟ್ಯಾಕ್ಟ್ ಕೇಳುವುದಿಲ್ಲ',
          hi: '3. असली बैंक कॉन्टैक्ट्स नहीं लेते',
        },
        subtitle: {
          en: 'No genuine RBI-regulated lender scrapes your gallery or demands 7-day payback.',
          kn: 'RBI ಮಾನ್ಯತೆ ಪಡೆದ ಯಾವುದೇ ಸಾಲದಾತರು ನಿಮ್ಮ ಗ್ಯಾಲರಿ ಅಥವಾ ಕಾಂಟ್ಯಾಕ್ಟ್ ಕೇಳುವುದಿಲ್ಲ.',
          hi: 'RBI से मान्यता प्राप्त कोई भी बैंक आपकी गैलरी या कॉन्टैक्ट लिस्ट नहीं लेता।',
        },
        narration: {
          en: 'Scene 3: Remember! RBI-licensed lenders never ask to read your contact list or gallery photos, and never harass your friends.',
          kn: 'ದೃಶ್ಯ 3: ನೆನಪಿಡಿ! RBI ಅನುಮೋದಿತ ಸಂಸ್ಥೆಗಳು ಎಂದಿಗೂ ನಿಮ್ಮ ಕಾಂಟ್ಯಾಕ್ಟ್ ಲಿಸ್ಟ್ ಅಥವಾ ಗ್ಯಾಲರಿ ಅನುಮತಿ ಕೇಳುವುದಿಲ್ಲ.',
          hi: 'दृश्य 3: याद रखें! RBI से रजिस्टर्ड संस्थाएं कभी आपकी कॉन्टैक्ट लिस्ट या गैलरी फोटो की अनुमति नहीं मांगतीं।',
        },
        visualProp: '🚫 No RBI NBFC Name',
      },
      {
        id: 'loan-4',
        stage: 'shield',
        durationSec: 7,
        badgeEmoji: '🛡️',
        headline: {
          en: '4. Borrow Only From RBI-Listed Banks',
          kn: '4. RBI ಪಟ್ಟಿಯ ಬ್ಯಾಂಕ್‌ಗಳಿಂದ ಮಾತ್ರ ಸಾಲ ಪಡೆಯಿರಿ',
          hi: '4. केवल RBI-मान्यता प्राप्त बैंक से लोन लें',
        },
        subtitle: {
          en: 'Check RBI NBFC list first; report extortion immediately on 1930.',
          kn: 'ಮೊದಲು RBI NBFC ಪಟ್ಟಿ ನೋಡಿ; ಬೆದರಿಕೆ ಬಂದರೆ ತಕ್ಷಣ 1930 ಗೆ ದೂರು ಕೊಡಿ.',
          hi: 'पहले RBI NBFC लिस्ट जांचें; ब्लैकमेल होने पर डरें नहीं, तुरंत 1930 पर रिपोर्ट करें।',
        },
        narration: {
          en: 'Scene 4: Borrow strictly from verified banks or RBI-registered NBFCs, and if blackmailed, do not pay—report on cybercrime.gov.in or 1930.',
          kn: 'ದೃಶ್ಯ 4: ಅಧಿಕೃತ ಬ್ಯಾಂಕ್‌ಗಳಿಂದ ಮಾತ್ರ ಸಾಲ ಪಡೆಯಿರಿ. ಬ್ಲ್ಯಾಕ್‌ಮೇಲ್ ಎದುರಾದರೆ ಹೆದರದೆ 1930 ಗೆ ದೂರು ನೀಡಿ.',
          hi: 'दृश्य 4: हमेशा असली बैंक या RBI-रजिस्टर्ड NBFC से ही लोन लें और ब्लैकमेल होने पर तुरंत 1930 पर शिकायत दर्ज कराएं।',
        },
        visualProp: '✅ RBI Verified + 1930',
      },
    ],
  },
  {
    guideId: 'video-rental-deposit-fraud',
    title: {
      en: 'Fake House Rental & Token Scams',
      kn: 'ನಕಲಿ ಮನೆ ಬಾಡಿಗೆ ಮತ್ತು ಟೋಕನ್ ಹಣ ವಂಚನೆ',
      hi: 'नकली मकान किराया और टोकन स्कैम',
    },
    shortSummary: {
      en: 'Why paying a "visit pass" or token advance before seeing a flat is a trap.',
      kn: 'ಮನೆ ನೋಡುವ ಮೊದಲೇ "ವಿಜಿಟ್ ಪಾಸ್" ಅಥವಾ ಟೋಕನ್ ಹಣ ಕಟ್ಟುವ ವಂಚನೆ ಗುರುತಿಸಿ.',
      hi: 'घर देखने से पहले "विजिट पास" या टोकन एडवांस मांगने वाले किराए के ठगों को पहचानें।',
    },
    accentColor: '#0D9488',
    secondaryColor: '#D97706',
    heroIcon: '🏠',
    totalDurationLabel: '0:28',
    scenes: [
      {
        id: 'rent-1',
        stage: 'lure',
        durationSec: 7,
        badgeEmoji: '🏢',
        headline: {
          en: '1. Luxury Flat at Half the Rent',
          kn: '1. ಅರ್ಧ ಬಾಡಿಗೆಗೆ ಐಷಾರಾಮಿ ಮನೆ',
          hi: '1. आधे किराए पर शानदार फ्लैट',
        },
        subtitle: {
          en: 'Fake landlord claims 5 other people want it—"Pay ₹2,000 to hold it!"',
          kn: '"ಇನ್ನೂ 5 ಜನ ಕೇಳುತ್ತಿದ್ದಾರೆ—ಮನೆ ನೋಡಲು ₹2,000 ಪಾಸ್ ಕಳಿಸಿ" ಎನ್ನುತ್ತಾರೆ.',
          hi: '"5 और लोग लाइन में हैं—फ्लैट देखने के लिए ₹2,000 टोकन भेजें!"',
        },
        narration: {
          en: 'Scene 1: A listing shows a gorgeous furnished flat at half price. On call, the fake owner asks for a ₹2,000 "society gate pass" before showing it.',
          kn: 'ದೃಶ್ಯ 1: ಅರ್ಧ ಬೆಲೆಗೆ ಸುಂದರ ಮನೆಯ ಫೋಟೋ ಹಾಕಿ, ಮನೆ ತೋರಿಸುವ ಮೊದಲೇ "ಗೇಟ್ ಪಾಸ್" ಅಥವಾ "ಟೋಕನ್" ಎಂದು ₹2,000 ಕೇಳುತ್ತಾರೆ.',
          hi: 'दृश्य 1: कम किराए पर शानदार फ्लैट दिखाकर नकली मालिक घर दिखाने से पहले "गेट पास" या "बुकिंग टोकन" के ₹2,000 मांगता है।',
        },
        visualProp: '2BHK ₹9,000/mo 🏠',
      },
      {
        id: 'rent-2',
        stage: 'trap',
        durationSec: 7,
        badgeEmoji: '📵',
        headline: {
          en: '2. Pay Before Visit, Owner Vanishes',
          kn: '2. ಹಣ ಕಳಿಸಿದ ನಂತರ ನಂಬರ್ ಸ್ವಿಚ್ ಆಫ್',
          hi: '2. पैसे भेजते ही नंबर बंद',
        },
        subtitle: {
          en: 'After you transfer token money, the agent blocks your number.',
          kn: 'ಟೋಕನ್ ಹಣ ಕಳಿಸಿದ ತಕ್ಷಣ ನಕಲಿ ಮಾಲೀಕ ನಿಮ್ಮ ನಂಬರ್ ಬ್ಲಾಕ್ ಮಾಡುತ್ತಾನೆ.',
          hi: 'टोकन के पैसे ट्रांसफर करते ही नकली एजेंट आपका नंबर ब्लॉक कर देता है।',
        },
        narration: {
          en: 'Scene 2: As soon as you send the gate-pass or token UPI, the phone switches off and the apartment security says no such flat exists.',
          kn: 'ದೃಶ್ಯ 2: ನೀವು UPI ಕಳಿಸಿದ ತಕ್ಷಣ ಫೋನ್ ಬಂದ್ ಆಗುತ್ತದೆ; ಅಲ್ಲಿಗೆ ಹೋದರೆ ಅಂತಹ ಯಾವುದೇ ಮನೆ ಖಾಲಿ ಇಲ್ಲ ಎಂದು ತಿಳಿಯುತ್ತದೆ.',
          hi: 'दृश्य 2: UPI करते ही फोन बंद हो जाता है और सोसाइटी जाने पर पता चलता है कि ऐसा कोई फ्लैट किराए पर है ही नहीं।',
        },
        visualProp: 'Blocked! -₹2,000',
      },
      {
        id: 'rent-3',
        stage: 'spotlight',
        durationSec: 7,
        badgeEmoji: '🔍',
        headline: {
          en: '3. Real Landlords Never Charge to Visit',
          kn: '3. ಮನೆ ತೋರಿಸಲು ಶುಲ್ಕ ಇರುವುದಿಲ್ಲ',
          hi: '3. घर दिखाने की कोई फीस नहीं होती',
        },
        subtitle: {
          en: 'Stolen hotel photos, fake ID cards, and upfront gate-pass demands.',
          kn: 'ಅಂತರ್ಜಾಲದಿಂದ ತೆಗೆದ ಫೋಟೋ ಮತ್ತು ಮನೆ ನೋಡುವ ಮುನ್ನ ಹಣ ಕೇಳುವುದು ವಂಚನೆ.',
          hi: 'इंटरनेट से चुराई गई फोटो और देखने से पहले एडवांस मांगना पक्का फ्रॉड है।',
        },
        narration: {
          en: 'Scene 3: Spot the trap! Real landlords or brokers never charge a refundable "visit card" fee just to unlock the door.',
          kn: 'ದೃಶ್ಯ 3: ಗಮನಿಸಿ! ನಿಜವಾದ ಮನೆ ಮಾಲೀಕರು ಮನೆ ತೋರಿಸಲು ಎಂದಿಗೂ ಮುಂಗಡ ಹಣ ಅಥವಾ ಗೇಟ್ ಪಾಸ್ ಶುಲ್ಕ ಕೇಳುವುದಿಲ್ಲ.',
          hi: 'दृश्य 3: ध्यान दें! असली मकान मालिक या ब्रोकर कभी भी सिर्फ घर दिखाने के लिए रिफंडेबल "विजिट कार्ड" की फीस नहीं मांगते।',
        },
        visualProp: '🚫 Gate-Pass Fee Scam',
      },
      {
        id: 'rent-4',
        stage: 'shield',
        durationSec: 7,
        badgeEmoji: '🛡️',
        headline: {
          en: '4. Inspect in Person Before Paying',
          kn: '4. ಮನೆ ನೇರವಾಗಿ ನೋಡಿದ ನಂತರವೇ ಹಣ ಕೊಡಿ',
          hi: '4. खुद घर देखने के बाद ही पैसे दें',
        },
        subtitle: {
          en: 'Visit the flat, meet the owner, and verify documents first.',
          kn: 'ಮನೆ ಮತ್ತು ಮಾಲೀಕರ ದಾಖಲೆಗಳನ್ನು ನೇರವಾಗಿ ಪರಿಶೀಲಿಸಿದ ನಂತರವೇ ಬಾಡಿಗೆ ಒಪ್ಪಂದ ಮಾಡಿ.',
          hi: 'पहले फ्लैट जाकर देखें, मालिक से मिलें और कागज़ात जांचने के बाद ही एडवांस दें।',
        },
        narration: {
          en: 'Scene 4: Never transfer a single rupee before visiting the flat in person and verifying ownership documents.',
          kn: 'ದೃಶ್ಯ 4: ಮನೆಯನ್ನು ನೇರವಾಗಿ ಭೇಟಿಯಾಗಿ ಮಾಲೀಕತ್ವದ ದಾಖಲೆ ನೋಡುವ ಮೊದಲು ಒಂದೇ ಒಂದು ರೂಪಾಯಿ ಕಳಿಸಬೇಡಿ.',
          hi: 'दृश्य 4: फ्लैट को खुद जाकर देखे और मालिकाना हक के कागज़ात जांचे बिना कभी एक भी रुपया एडवांस न भेजें।',
        },
        visualProp: '✅ Visit First, Pay Later',
      },
    ],
  },
  {
    guideId: 'video-olx-qr-buyer',
    title: {
      en: 'Marketplace Seller "Receive QR" Scam',
      kn: 'ಹಳೆಯ ವಸ್ತು ಮಾರಾಟ "ರಿಸೀವ್ QR" ವಂಚನೆ',
      hi: 'सेकंड-हैंड बिक्री "पैसे पाएं QR" स्कैम',
    },
    shortSummary: {
      en: 'How fake buyers on resale apps trick sellers into scanning a pay QR.',
      kn: 'ಹಳೆಯ ವಸ್ತು ಕೊಳ್ಳುವ ನೆಪದಲ್ಲಿ ಮಾರಾಟಗಾರರ ಹಣ ಕದಿಯುವ QR ವಂಚನೆ.',
      hi: 'सामान खरीदने के बहाने विक्रेताओं से पेमेंट QR स्कैन कराकर पैसे ठगने का तरीका।',
    },
    accentColor: '#F59E0B',
    secondaryColor: '#DC2626',
    heroIcon: '🛋️',
    totalDurationLabel: '0:28',
    scenes: [
      {
        id: 'olx-1',
        stage: 'lure',
        durationSec: 7,
        badgeEmoji: '🛒',
        headline: {
          en: '1. Instant Buyer Without Bargaining',
          kn: '1. ಚೌಕಾಸಿ ಇಲ್ಲದೆ ಖರೀದಿಸುವ ಗಿರಾಕಿ',
          hi: '1. बिना मोलभाव के तुरंत खरीदार',
        },
        subtitle: {
          en: 'You list a sofa or bike online; a buyer agrees instantly and sends a QR.',
          kn: 'ನೀವು ಸೋಫಾ ಅಥವಾ ಬೈಕ್ ಮಾರಲು ಹಾಕಿದಾಗ ತಕ್ಷಣ ಕೊಳ್ಳಲು ಒಪ್ಪಿ QR ಕಳಿಸುತ್ತಾರೆ.',
          hi: 'आप ऑनलाइन सोफा या बाइक बेचने को डालते हैं और खरीदार बिना भाव किए QR भेजता है।',
        },
        narration: {
          en: 'Scene 1: You post furniture for sale online. Within minutes, a "buyer" agrees without bargaining and sends a QR code to "receive" advance payment.',
          kn: 'ದೃಶ್ಯ 1: ನೀವು ವಸ್ತು ಮಾರಲು ಪೋಸ್ಟ್ ಮಾಡಿದ ಕೆಲವೇ ನಿಮಿಷಗಳಲ್ಲಿ ಗಿರಾಕಿ ಚೌಕಾಸಿ ಮಾಡದೆ ಹಣ ಕಳಿಸಲು QR ಕೋಡ್ ಕಳಿಸುತ್ತಾನೆ.',
          hi: 'दृश्य 1: ऑनलाइन सामान बेचने का विज्ञापन डालते ही एक "खरीदार" बिना मोलभाव किए एडवांस भेजने के लिए QR कोड भेजता है।',
        },
        visualProp: 'Scan to Receive ₹8,000',
      },
      {
        id: 'olx-2',
        stage: 'trap',
        durationSec: 7,
        badgeEmoji: '💸',
        headline: {
          en: '2. Seller Scans & Loses Money Instead',
          kn: '2. ಸ್ಕ್ಯಾನ್ ಮಾಡಿದ ಮಾರಾಟಗಾರನ ಹಣ ಕಟ್',
          hi: '2. स्कैन करते ही विक्रेता के पैसे कटे',
        },
        subtitle: {
          en: 'You enter your UPI PIN thinking cash is coming—and ₹8,000 is debited.',
          kn: 'ಹಣ ಬರುತ್ತದೆ ಎಂದು UPI ಪಿನ್ ಹಾಕಿದರೆ ನಿಮ್ಮ ಖಾತೆಯಿಂದಲೇ ₹8,000 ಕಟ್ ಆಗುತ್ತದೆ.',
          hi: 'पैसे आने की उम्मीद में UPI पिन डालते ही आपके खाते से ₹8,000 कट जाते हैं।',
        },
        narration: {
          en: 'Scene 2: The scammer says "Scan this ₹1 test QR and type your PIN to receive the ₹8,000"—draining money straight out of your bank.',
          kn: 'ದೃಶ್ಯ 2: "ಹಣ ಪಡೆಯಲು ಪಿನ್ ಹಾಕಿ" ಎಂದು ನಂಬಿಸಿ ನಿಮ್ಮ ಖಾತೆಯಿಂದಲೇ ಹಣವನ್ನು ತಮ್ಮ ಖಾತೆಗೆ ಕಸಿದುಕೊಳ್ಳುತ್ತಾರೆ.',
          hi: 'दृश्य 2: ठग कहता है कि "पैसे लेने के लिए स्कैन करके पिन डालें"—और ऐसा करते ही आपके खाते से पैसे निकल जाते हैं।',
        },
        visualProp: '-₹8,000 Debited! 💸',
      },
      {
        id: 'olx-3',
        stage: 'spotlight',
        durationSec: 7,
        badgeEmoji: '🔍',
        headline: {
          en: '3. QR + PIN Always SENDS Money',
          kn: '3. QR ಮತ್ತು PIN ಹಣ ಕಳಿಸಲು ಮಾತ್ರ',
          hi: '3. QR और PIN सिर्फ पैसे भेजने के लिए हैं',
        },
        subtitle: {
          en: 'Receiving money NEVER needs scanning a QR code or typing a UPI PIN.',
          kn: 'ಹಣ ಪಡೆಯಲು ಯಾರೂ QR ಸ್ಕ್ಯಾನ್ ಮಾಡಬೇಕಿಲ್ಲ ಅಥವಾ UPI ಪಿನ್ ಹಾಕಬೇಕಿಲ್ಲ.',
          hi: 'पैसे पाने के लिए कभी भी QR स्कैन करने या UPI पिन डालने की जरूरत नहीं होती।',
        },
        narration: {
          en: 'Scene 3: Golden rule of UPI: entering your PIN or scanning a QR code ONLY sends money out—it can never bring money into your account.',
          kn: 'ದೃಶ್ಯ 3: UPI ನಿಯಮ ನೆನಪಿಡಿ: QR ಸ್ಕ್ಯಾನ್ ಮತ್ತು ಪಿನ್ ಕೇವಲ ಹಣ ಕಳಿಸಲು ಮಾತ್ರ, ಹಣ ಪಡೆಯಲು ಎಂದಿಗೂ ಬೇಕಿಲ್ಲ.',
          hi: 'दृश्य 3: UPI का सुनहरा नियम: QR स्कैन करना और पिन डालना सिर्फ पैसे भेजने के लिए होता है, पैसे पाने के लिए कभी नहीं।',
        },
        visualProp: '🚫 No PIN to Receive',
      },
      {
        id: 'olx-4',
        stage: 'shield',
        durationSec: 7,
        badgeEmoji: '🛡️',
        headline: {
          en: '4. Meet Locally & Verify Cash/Credit',
          kn: '4. ನೇರವಾಗಿ ಭೇಟಿಯಾಗಿ ಹಣ ಖಚಿತಪಡಿಸಿ',
          hi: '4. आमने-सामने मिलें और पेमेंट जांचें',
        },
        subtitle: {
          en: 'Hand over items in person and check your actual bank balance first.',
          kn: 'ನೇರವಾಗಿ ಭೇಟಿಯಾಗಿ ವಸ್ತು ನೀಡಿ ಮತ್ತು ಬ್ಯಾಂಕ್ ಬ್ಯಾಲೆನ್ಸ್ ಬಂದಿರುವುದನ್ನು ಖಚಿತಪಡಿಸಿ.',
          hi: 'खरीदार से सुरक्षित जगह पर मिलें और अपने बैंक ऐप में बैलेंस आने के बाद ही सामान दें।',
        },
        narration: {
          en: 'Scene 4: Only hand over items in a safe public spot and verify credited money inside your own banking app—never scan a buyer’s QR.',
          kn: 'ದೃಶ್ಯ 4: ಸುರಕ್ಷಿತ ಸ್ಥಳದಲ್ಲಿ ನೇರವಾಗಿ ಭೇಟಿಯಾಗಿ ನಿಮ್ಮ ಬ್ಯಾಂಕ್ ಆ್ಯಪ್‌ನಲ್ಲಿ ಹಣ ಜಮೆಯಾದ ಮೇಲೆಯೇ ವಸ್ತು ಕೊಡಿ.',
          hi: 'दृश्य 4: सुरक्षित जगह पर आमने-सामने मिलकर ही सौदा करें और अपने बैंक ऐप में पैसे आने की पुष्टि के बाद ही सामान दें।',
        },
        visualProp: '✅ Verify Balance Directly',
      },
    ],
  },
  {
    guideId: 'video-youtube-live-scam',
    title: {
      en: 'Fake YouTube "Double Crypto" Streams',
      kn: 'ನಕಲಿ ಯೂಟ್ಯೂಬ್ "ಡಬಲ್ ಕ್ರಿಪ್ಟೋ" ಲೈವ್ ವಂಚನೆ',
      hi: 'नकली यूट्यूब "डबल क्रिप्टो" लाइव स्कैम',
    },
    shortSummary: {
      en: 'Why hijacked YouTube channels broadcast fake celebrity giveaway streams.',
      kn: 'ಹ್ಯಾಕ್ ಆದ ಯೂಟ್ಯೂಬ್ ಚಾನೆಲ್‌ಗಳಲ್ಲಿ ಬರುವ ನಕಲಿ ಗಿವ್‌ಅವೇ ಲೈವ್ ಗುರುತಿಸಿ.',
      hi: 'हैक हुए यूट्यूब चैनलों पर चलने वाले नकली सेलिब्रिटी गिवअवे लाइव को पहचानें।',
    },
    accentColor: '#EF4444',
    secondaryColor: '#F59E0B',
    heroIcon: '📺',
    totalDurationLabel: '0:28',
    scenes: [
      {
        id: 'yt-1',
        stage: 'lure',
        durationSec: 7,
        badgeEmoji: '🎥',
        headline: {
          en: '1. Hijacked Channel Shows Fake Live',
          kn: '1. ಹ್ಯಾಕ್ ಆದ ಚಾನೆಲ್‌ನಲ್ಲಿ ನಕಲಿ ಲೈವ್',
          hi: '1. हैक चैनल पर नकली लाइव स्ट्रीम',
        },
        subtitle: {
          en: 'A looped celebrity clip displays a QR promising "Send 1, Get 2 Back!"',
          kn: 'ಹಳೆಯ ಸೆಲೆಬ್ರಿಟಿ ವೀಡಿಯೋ ಹಾಕಿ "ಹಣ ಕಳಿಸಿದರೆ ಡಬಲ್ ವಾಪಸ್" QR ತೋರಿಸುತ್ತಾರೆ.',
          hi: 'सेलिब्रिटी के पुराने वीडियो के साथ स्क्रीन पर "पैसे भेजें, डबल पाएं" QR दिखाया जाता है।',
        },
        narration: {
          en: 'Scene 1: Hackers hijack a large YouTube channel, rename it after a tech brand, and loop a video with a QR promising to double any money sent.',
          kn: 'ದೃಶ್ಯ 1: ಹ್ಯಾಕರ್‌ಗಳು ದೊಡ್ಡ ಯೂಟ್ಯೂಬ್ ಚಾನೆಲ್ ಹ್ಯಾಕ್ ಮಾಡಿ ಪ್ರಸಿದ್ಧ ಕಂಪನಿಯ ಹೆಸರಿಟ್ಟು "ಹಣ ಡಬಲ್" QR ಕೋಡ್ ಲೈವ್ ಹಾಕುತ್ತಾರೆ.',
          hi: 'दृश्य 1: हैकर्स किसी बड़े यूट्यूब चैनल को हैक कर ब्रांड का नाम डालते हैं और पैसे डबल करने वाला नकली लाइव चलाते हैं।',
        },
        visualProp: 'LIVE: Send 1 -> Get 2 Back',
      },
      {
        id: 'yt-2',
        stage: 'trap',
        durationSec: 7,
        badgeEmoji: '🕳️',
        headline: {
          en: '2. Sent Coins Disappear Forever',
          kn: '2. ಕಳಿಸಿದ ಹಣ ಶಾಶ್ವತವಾಗಿ ಮಾಯ',
          hi: '2. भेजे गए पैसे हमेशा के लिए गायब',
        },
        subtitle: {
          en: 'Once you transfer to the stream’s QR or wallet, nothing comes back.',
          kn: 'ಲೈವ್ ಸ್ಕ್ರೀನ್‌ನ QR ಗೆ ಹಣ ಕಳಿಸಿದ ನಂತರ ಒಂದೇ ಒಂದು ಪೈಸೆಯೂ ವಾಪಸ್ ಬರುವುದಿಲ್ಲ.',
          hi: 'स्क्रीन पर दिए गए QR पर पैसे या क्रिप्टो भेजने के बाद एक रुपया भी वापस नहीं आता।',
        },
        narration: {
          en: 'Scene 2: Victims scan the screen QR thinking a billionaire is hosting a giveaway—and lose their transfer permanently.',
          kn: 'ದೃಶ್ಯ 2: ದೊಡ್ಡ ಕಂಪನಿ ಗಿವ್‌ಅವೇ ಕೊಡುತ್ತಿದೆ ಎಂದು ನಂಬಿ ಸ್ಕ್ಯಾನ್ ಮಾಡಿದವರು ತಮ್ಮ ಹಣವನ್ನು ಶಾಶ್ವತವಾಗಿ ಕಳೆದುಕೊಳ್ಳುತ್ತಾರೆ.',
          hi: 'दृश्य 2: लोग असली गिवअवे समझकर स्क्रीन का QR स्कैन कर देते हैं और अपने पैसे हमेशा के लिए खो देते हैं।',
        },
        visualProp: 'No Return! 💸',
      },
      {
        id: 'yt-3',
        stage: 'spotlight',
        durationSec: 7,
        badgeEmoji: '🔍',
        headline: {
          en: '3. Disabled Chat & "Double Back" Claim',
          kn: '3. ಚಾಟ್ ಬಂದ್ ಮತ್ತು "ಡಬಲ್ ಲಾಭ" ಬಲೆ',
          hi: '3. बंद चैट और "डबल वापसी" का दावा',
        },
        subtitle: {
          en: 'Comments are turned off so real viewers cannot warn you it is a hack.',
          kn: 'ಜನರು ಎಚ್ಚರಿಕೆ ನೀಡದಂತೆ ಲೈವ್ ಚಾಟ್ ಮತ್ತು ಕಾಮೆಂಟ್ ಬಂದ್ ಮಾಡಿರುತ್ತಾರೆ.',
          hi: 'लोग सावधान न कर सकें, इसलिए लाइव चैट और कमेंट्स बंद रखे जाते हैं।',
        },
        narration: {
          en: 'Scene 3: Notice the clues: live chat is turned off or bot-only, and nobody on Earth doubles money sent to a public QR code.',
          kn: 'ದೃಶ್ಯ 3: ಗಮನಿಸಿ: ಲೈವ್ ಚಾಟ್ ಬಂದ್ ಆಗಿರುತ್ತದೆ ಮತ್ತು ಯಾರೂ ಕಳಿಸಿದ ಹಣವನ್ನು ಡಬಲ್ ಮಾಡಿ ವಾಪಸ್ ಕೊಡುವುದಿಲ್ಲ.',
          hi: 'दृश्य 3: संकेत पहचानें: लाइव चैट बंद होती है और दुनिया में कोई भी किसी QR पर भेजे पैसे को डबल करके वापस नहीं करता।',
        },
        visualProp: '🚫 Chat Disabled + AI Clip',
      },
      {
        id: 'yt-4',
        stage: 'shield',
        durationSec: 7,
        badgeEmoji: '🛡️',
        headline: {
          en: '4. Ignore "Send-to-Double" & Report',
          kn: '4. ಡಬಲ್ ಆಫರ್ ನಂಬಬೇಡಿ, ರಿಪೋರ್ಟ್ ಮಾಡಿ',
          hi: '4. ऐसे डबल ऑफर से बचें और रिपोर्ट करें',
        },
        subtitle: {
          en: 'Report fraudulent livestreams and never transfer money to "verify" prizes.',
          kn: 'ನಕಲಿ ಲೈವ್ ಸ್ಟ್ರೀಮ್ ರಿಪೋರ್ಟ್ ಮಾಡಿ ಮತ್ತು ಬಹುಮಾನಕ್ಕೆ ಹಣ ಕಳಿಸಬೇಡಿ.',
          hi: 'फर्जी लाइव स्ट्रीम की रिपोर्ट करें और इनाम पाने के लिए कभी पैसे न भेजें।',
        },
        narration: {
          en: 'Scene 4: Never send money or crypto expecting double back. Report hijacked livestreams using the platform’s Report button.',
          kn: 'ದೃಶ್ಯ 4: ಹಣ ಡಬಲ್ ಆಗುತ್ತದೆ ಎಂದು ಎಂದಿಗೂ ಹಣ ಕಳಿಸಬೇಡಿ. ಯೂಟ್ಯೂಬ್ Report ಬಟನ್ ಒತ್ತಿ ದೂರು ನೀಡಿ.',
          hi: 'दृश्य 4: दोगुने पैसे के लालच में कभी पैसे न भेजें। ऐसे हैक किए गए लाइव स्ट्रीम को तुरंत रिपोर्ट करें।',
        },
        visualProp: '✅ Report Scam Stream',
      },
    ],
  },
  {
    guideId: 'video-password-reuse',
    title: {
      en: 'Reused Passwords & Credential Leaks',
      kn: 'ಒಂದೇ ಪಾಸ್‌ವರ್ಡ್ ಮರುಬಳಕೆಯ ಅಪಾಯ',
      hi: 'एक ही पासवर्ड बार-बार उपयोग करने का खतरा',
    },
    shortSummary: {
      en: 'How one leaked shopping password lets hackers unlock your bank & email.',
      kn: 'ಒಂದು ಆ್ಯಪ್ ಪಾಸ್‌ವರ್ಡ್ ಸೋರಿಕೆಯಾದರೆ ಉಳಿದ ಖಾತೆಗಳು ಹೇಗೆ ಹ್ಯಾಕ್ ಆಗುತ್ತವೆ.',
      hi: 'एक वेबसाइट का पासवर्ड लीक होने से आपके बैंक और ईमेल तक कैसे हैक हो सकते हैं।',
    },
    accentColor: '#6366F1',
    secondaryColor: '#06B6D4',
    heroIcon: '🔐',
    totalDurationLabel: '0:28',
    scenes: [
      {
        id: 'pwd-1',
        stage: 'lure',
        durationSec: 7,
        badgeEmoji: '🔑',
        headline: {
          en: '1. Same Password Everywhere',
          kn: '1. ಎಲ್ಲಾ ಖಾತೆಗಳಿಗೂ ಒಂದೇ ಪಾಸ್‌ವರ್ಡ್',
          hi: '1. हर अकाउंट के लिए एक ही पासवर्ड',
        },
        subtitle: {
          en: 'Using "Rohan@1998" for a random forum, email, and banking app.',
          kn: 'ಸಾಮಾನ್ಯ ವೆಬ್‌ಸೈಟ್, ಇಮೇಲ್ ಮತ್ತು ಬ್ಯಾಂಕ್ ಎಲ್ಲದಕ್ಕೂ ಒಂದೇ ಪಾಸ್‌ವರ್ಡ್ ಬಳಸುವುದು.',
          hi: 'किसी आम साइट, ईमेल और बैंकिंग ऐप—सबके लिए एक ही पासवर्ड रखना।',
        },
        narration: {
          en: 'Scene 1: Many people use the exact same easy password across dozens of shopping sites, games, social media, and email.',
          kn: 'ದೃಶ್ಯ 1: ಅನೇಕರು ಶಾಪಿಂಗ್, ಗೇಮ್, ಇಮೇಲ್ ಮತ್ತು ಬ್ಯಾಂಕ್ ಖಾತೆಗಳಿಗೆ ಒಂದೇ ಸುಲಭದ ಪಾಸ್‌ವರ್ಡ್ ಬಳಸುತ್ತಾರೆ.',
          hi: 'दृश्य 1: बहुत से लोग शॉपिंग, गेम, सोशल मीडिया और ईमेल सभी पर एक ही आसान पासवर्ड इस्तेमाल करते हैं।',
        },
        visualProp: '1 Password = 10 Apps 🔑',
      },
      {
        id: 'pwd-2',
        stage: 'trap',
        durationSec: 7,
        badgeEmoji: '💥',
        headline: {
          en: '2. One Breach Unlocks All Accounts',
          kn: '2. ಒಂದು ಸೋರಿಕೆಯಿಂದ ಎಲ್ಲಾ ಖಾತೆ ಹ್ಯಾಕ್',
          hi: '2. एक डेटा लीक से सारे खाते हैक',
        },
        subtitle: {
          en: 'Bots test leaked passwords across your email, Instagram, and wallets.',
          kn: 'ಒಂದು ಸೈಟ್ ಡೇಟಾ ಸೋರಿಕೆಯಾದರೆ ಬಾಟ್‌ಗಳು ಉಳಿದ ಎಲ್ಲಾ ಖಾತೆಗಳನ್ನು ತೆರೆಯುತ್ತವೆ.',
          hi: 'एक साइट का डेटा लीक होते ही बॉट्स वही पासवर्ड आपके ईमेल और बैंक पर आज़माते हैं।',
        },
        narration: {
          en: 'Scene 2: When one small website gets breached, automated bots try that exact email and password on your main inbox and payment apps.',
          kn: 'ದೃಶ್ಯ 2: ಒಂದು ಸಣ್ಣ ವೆಬ್‌ಸೈಟ್ ಹ್ಯಾಕ್ ಆದರೂ ಸಾಕು, ಆ ಪಾಸ್‌ವರ್ಡ್ ಬಳಸಿ ಕಳ್ಳರು ನಿಮ್ಮ ಇಮೇಲ್ ಮತ್ತು ಪಾವತಿ ಆ್ಯಪ್ ತೆರೆಯುತ್ತಾರೆ.',
          hi: 'दृश्य 2: किसी छोटी वेबसाइट का डेटा लीक होने पर ऑटोमेटेड बॉट वही पासवर्ड आपके मुख्य ईमेल और वॉलेट पर चला देते हैं।',
        },
        visualProp: 'Domino Account Breach 💥',
      },
      {
        id: 'pwd-3',
        stage: 'spotlight',
        durationSec: 7,
        badgeEmoji: '🔍',
        headline: {
          en: '3. Weak Words & Birthdays Are Easy',
          kn: '3. ಹೆಸರು ಮತ್ತು ಹುಟ್ಟಿದ ದಿನಾಂಕ ಅಪಾಯ',
          hi: '3. नाम और जन्मतिथि बेहद कमजोर हैं',
        },
        subtitle: {
          en: 'Short passwords with names or "1234" crack in seconds.',
          kn: 'ಹೆಸರು, ಮೊಬೈಲ್ ನಂಬರ್ ಅಥವಾ "1234" ಪಾಸ್‌ವರ್ಡ್ ಕ್ಷಣದಲ್ಲಿ ಹ್ಯಾಕ್ ಆಗುತ್ತದೆ.',
          hi: 'नाम, जन्मदिन या "1234" वाले छोटे पासवर्ड कुछ ही सेकंड में टूट जाते हैं।',
        },
        narration: {
          en: 'Scene 3: Reused passwords, names, phone numbers, and "123456" are the easiest targets for credential-stuffing attacks.',
          kn: 'ದೃಶ್ಯ 3: ಪುನರಾವರ್ತಿತ ಪಾಸ್‌ವರ್ಡ್‌ಗಳು, ಹೆಸರು ಮತ್ತು ಜನ್ಮದಿನಾಂಕಗಳು ಹ್ಯಾಕರ್‌ಗಳಿಗೆ ಸುಲಭದ ತುತ್ತಾಗುತ್ತವೆ.',
          hi: 'दृश्य 3: एक जैसा पासवर्ड, नाम, फोन नंबर या "123456" हैकर्स के लिए सबसे आसान निशाना होते हैं।',
        },
        visualProp: '🚫 Name@1234 Reused',
      },
      {
        id: 'pwd-4',
        stage: 'shield',
        durationSec: 7,
        badgeEmoji: '🛡️',
        headline: {
          en: '4. Unique Passphrases + 2FA',
          kn: '4. ಪ್ರತ್ಯೇಕ ಬಲವಾದ ಪಾಸ್‌ವರ್ಡ್ + 2FA',
          hi: '4. अलग मजबूत पासवर्ड + 2FA लगाएं',
        },
        subtitle: {
          en: 'Use unique 12+ character passphrases and enable 2FA on email & bank.',
          kn: 'ಪ್ರತಿ ಮುಖ್ಯ ಖಾತೆಗೆ ಬೇರೆ 12+ ಅಕ್ಷರಗಳ ಪಾಸ್‌ವರ್ಡ್ ಮತ್ತು 2FA ಬಳಸಿ.',
          hi: 'ईमेल व बैंक के लिए अलग 12+ अक्षरों का पासवर्ड और 2FA हमेशा चालू रखें।',
        },
        narration: {
          en: 'Scene 4: Give your email and bank unique, long passphrases—use a trusted password manager and turn on 2FA everywhere.',
          kn: 'ದೃಶ್ಯ 4: ನಿಮ್ಮ ಇಮೇಲ್ ಮತ್ತು ಬ್ಯಾಂಕ್ ಖಾತೆಗಳಿಗೆ ಬೇರೆ ಬೇರೆಯಾದ ಉದ್ದನೆಯ ಪಾಸ್‌ವರ್ಡ್ ಇಟ್ಟು 2FA ಆನ್ ಮಾಡಿ.',
          hi: 'दृश्य 4: अपने ईमेल और बैंक खातों के लिए अलग और लंबे पासवर्ड रखें तथा हर जगह 2FA सुरक्षा चालू करें।',
        },
        visualProp: '✅ Unique Pass + 2FA',
      },
    ],
  },
  {
    guideId: 'video-ransomware-phishing',
    title: {
      en: 'Fake Invoice Attachments & Ransomware',
      kn: 'ನಕಲಿ ಬಿಲ್ ಅಟ್ಯಾಚ್‌ಮೆಂಟ್ ಮತ್ತು ರಾನ್ಸಮ್‌ವೇರ್',
      hi: 'नकली बिल अटैचमेंट और रैनसमवेयर खतरा',
    },
    shortSummary: {
      en: 'How suspicious email zip/doc attachments lock your files for ransom.',
      kn: 'ಶಂಕಿತ ಇಮೇಲ್ .zip ಅಥವಾ ಮ್ಯಾಕ್ರೋ ಫೈಲ್‌ಗಳು ಕಂಪ್ಯೂಟರ್ ಲಾಕ್ ಮಾಡುವ ಬಗೆ.',
      hi: 'संदिग्ध ईमेल अटैचमेंट (.zip/.exe) कैसे आपकी फाइलें लॉक कर सकते हैं।',
    },
    accentColor: '#0F766E',
    secondaryColor: '#DC2626',
    heroIcon: '🗂️',
    totalDurationLabel: '0:28',
    scenes: [
      {
        id: 'ransom-1',
        stage: 'lure',
        durationSec: 7,
        badgeEmoji: '📧',
        headline: {
          en: '1. Urgent "Overdue_Invoice.zip" Email',
          kn: '1. ತುರ್ತು "Overdue_Invoice.zip" ಇಮೇಲ್',
          hi: '1. जरूरी "Overdue_Invoice.zip" ईमेल',
        },
        subtitle: {
          en: 'An unknown sender warns of legal action unless you open the file.',
          kn: 'ಅಪರಿಚಿತ ಇಮೇಲ್‌ನಲ್ಲಿ ಕಾನೂನು ಕ್ರಮದ ಭಯ ಹುಟ್ಟಿಸಿ ಫೈಲ್ ತೆರೆಯಲು ಹೇಳುತ್ತಾರೆ.',
          hi: 'अनजान ईमेल कानूनी कार्रवाई की धमकी देकर फाइल खोलने को कहता है।',
        },
        narration: {
          en: 'Scene 1: An urgent email claims an unpaid ₹45,000 invoice is attached as a ".zip" or macro document and threatens legal penalties.',
          kn: 'ದೃಶ್ಯ 1: ₹45,000 ಬಾಕಿ ಬಿಲ್ ಇದೆ ಎಂದು ಭಯ ಹುಟ್ಟಿಸಿ ಇಮೇಲ್‌ನಲ್ಲಿರುವ ".zip" ಫೈಲ್ ತೆರೆಯುವಂತೆ ಪ್ರಚೋದಿಸುತ್ತಾರೆ.',
          hi: 'दृश्य 1: एक ईमेल ₹45,000 के बकाया बिल का डर दिखाकर उसमें लगी ".zip" फाइल खोलने को कहता है।',
        },
        visualProp: '📧 Invoice_2026.zip.exe',
      },
      {
        id: 'ransom-2',
        stage: 'trap',
        durationSec: 7,
        badgeEmoji: '🔒',
        headline: {
          en: '2. Files Encrypted & Locked for Ransom',
          kn: '2. ಎಲ್ಲಾ ಫೈಲ್‌ಗಳು ಲಾಕ್, ಹಣಕ್ಕೆ ಬೇಡಿಕೆ',
          hi: '2. सभी फाइलें लॉक और फिरौती की मांग',
        },
        subtitle: {
          en: 'Opening the hidden script scrambles photos and study/work files.',
          kn: 'ಫೈಲ್ ತೆರೆದ ತಕ್ಷಣ ಕಂಪ್ಯೂಟರ್ ಫೋಟೋ ಮತ್ತು ದಾಖಲೆಗಳು ಲಾಕ್ ಆಗುತ್ತವೆ.',
          hi: 'फाइल खोलते ही कंप्यूटर की सभी फोटो और जरूरी दस्तावेज़ लॉक हो जाते हैं।',
        },
        narration: {
          en: 'Scene 2: Running that hidden program encrypts all photos, assignments, and documents, showing a screen demanding ransom to unlock them.',
          kn: 'ದೃಶ್ಯ 2: ಆ ಫೈಲ್ ತೆರೆದ ತಕ್ಷಣ ನಿಮ್ಮ ಫೋಟೋ ಮತ್ತು ದಾಖಲೆಗಳೆಲ್ಲ ಲಾಕ್ ಆಗಿ, ತೆರೆಯಲು ಹಣ ಕೇಳುವ ಪರದೆ ಕಾಣಿಸುತ್ತದೆ.',
          hi: 'दृश्य 2: छिपा प्रोग्राम चलते ही आपकी सारी फोटो और फाइलें लॉक हो जाती हैं और खोलने के लिए फिरौती मांगी जाती है।',
        },
        visualProp: 'Files Locked! Pay Ransom',
      },
      {
        id: 'ransom-3',
        stage: 'spotlight',
        durationSec: 7,
        badgeEmoji: '🔍',
        headline: {
          en: '3. Watch Double Extensions & Macros',
          kn: '3. ಡಬಲ್ ಫೈಲ್ ಹೆಸರುಗಳನ್ನು ಗಮನಿಸಿ',
          hi: '3. डबल एक्सटेंशन और मैक्रो पहचानें',
        },
        subtitle: {
          en: 'Files named ".pdf.exe" or documents demanding "Enable Macros" are traps.',
          kn: '".pdf.exe" ಅಥವಾ "Enable Editing/Macros" ಕೇಳುವ ಫೈಲ್‌ಗಳು ಅಪಾಯಕಾರಿ.',
          hi: '".pdf.exe" नाम या "Enable Macros" मांगने वाली फाइलें खतरनाक होती हैं।',
        },
        narration: {
          en: 'Scene 3: Watch out for sneaky double extensions like "bill.pdf.exe" and unknown ZIP files asking you to turn on document macros.',
          kn: 'ದೃಶ್ಯ 3: "bill.pdf.exe" ನಂತಹ ಮೋಸದ ಹೆಸರುಗಳು ಮತ್ತು ಮ್ಯಾಕ್ರೋ ಆನ್ ಮಾಡಲು ಕೇಳುವ ಅಪರಿಚಿತ ಫೈಲ್‌ಗಳಿಂದ ಎಚ್ಚರವಿರಿ.',
          hi: 'दृश्य 3: "bill.pdf.exe" जैसे धोखेबाज़ नाम और मैक्रो चालू कराने वाली अनजान ZIP फाइलों से हमेशा सावधान रहें।',
        },
        visualProp: '🚫 .pdf.exe / Enable Macros',
      },
      {
        id: 'ransom-4',
        stage: 'shield',
        durationSec: 7,
        badgeEmoji: '🛡️',
        headline: {
          en: '4. Keep Offline Backups & OS Updated',
          kn: '4. ಬ್ಯಾಕಪ್ ಇಟ್ಟುಕೊಳ್ಳಿ, ಅಪ್‌ಡೇಟ್ ಮಾಡಿ',
          hi: '4. बैकअप रखें और सिस्टम अपडेट करें',
        },
        subtitle: {
          en: 'Back up key files to an offline drive/cloud and never open surprise ZIPs.',
          kn: 'ಪ್ರಮುಖ ಫೈಲ್‌ಗಳನ್ನು ಬ್ಯಾಕಪ್ ಮಾಡಿ ಮತ್ತು ಅಪರಿಚಿತ ZIP/EXE ಫೈಲ್ ತೆರೆಯಬೇಡಿ.',
          hi: 'जरूरी फाइलों का बैकअप रखें और अनजान ईमेल की ZIP या EXE फाइल कभी न खोलें।',
        },
        narration: {
          en: 'Scene 4: Keep regular offline or cloud backups, keep your device updated, and delete unexpected email attachments without opening.',
          kn: 'ದೃಶ್ಯ 4: ಪ್ರಮುಖ ದಾಖಲೆಗಳ ಬ್ಯಾಕಪ್ ಇಟ್ಟುಕೊಳ್ಳಿ, ಸಿಸ್ಟಮ್ ಅಪ್‌ಡೇಟ್ ಮಾಡಿ ಮತ್ತು ಅಪರಿಚಿತ ಅಟ್ಯಾಚ್‌ಮೆಂಟ್ ತೆರೆಯದೆ ಡಿಲೀಟ್ ಮಾಡಿ.',
          hi: 'दृश्य 4: नियमित बैकअप लें, डिवाइस अपडेट रखें और अनजान ईमेल अटैचमेंट को खोले बिना ही डिलीट कर दें।',
        },
        visualProp: '✅ Offline Backup + Updates',
      },
    ],
  },
];

// Deduplicated master catalog combining core guide videos + extended awareness videos
const seenGuideIds = new Set<string>();
const seenNormalizedTitles = new Set<string>();

export const ALL_AWARENESS_VIDEOS: AwarenessVideoTopic[] = [
  ...Object.values(AWARENESS_VIDEOS),
  ...EXTRA_AWARENESS_VIDEOS,
].filter((video) => {
  const normalizedId = video.guideId.trim().toLowerCase();
  const normalizedTitle = video.title.en.trim().toLowerCase();
  if (!normalizedId || seenGuideIds.has(normalizedId) || seenNormalizedTitles.has(normalizedTitle)) {
    return false;
  }
  seenGuideIds.add(normalizedId);
  seenNormalizedTitles.add(normalizedTitle);
  return true;
});

export interface PaginatedVideosOptions {
  cursor?: number;
  limit?: number;
  excludeIds?: string[];
}

export interface PaginatedVideosResponse {
  videos: AwarenessVideoTopic[];
  nextCursor: number | null;
  hasMore: boolean;
  totalAvailable: number;
}

export function getPaginatedAwarenessVideos(
  options: PaginatedVideosOptions = {}
): PaginatedVideosResponse {
  const limit = Math.max(1, Math.min(20, Number.isFinite(options.limit) ? Number(options.limit) : 5));
  const cursor = Math.max(0, Number.isFinite(options.cursor) ? Number(options.cursor) : 0);

  const excludeSet = new Set(
    (options.excludeIds || [])
      .map((id) => id.trim().toLowerCase())
      .filter(Boolean)
  );

  // Filter out any videos already loaded/seen by the client
  const unseenPool = ALL_AWARENESS_VIDEOS.filter(
    (v) => !excludeSet.has(v.guideId.trim().toLowerCase())
  );

  // When excludeIds is empty, honor cursor offset cleanly; when excludeIds is used, take next unseen slice
  const startIndex = excludeSet.size === 0 ? cursor : 0;
  const batch = unseenPool.slice(startIndex, startIndex + limit);
  const remainingCount = Math.max(0, unseenPool.length - (startIndex + batch.length));

  return {
    videos: batch,
    nextCursor: remainingCount > 0 ? startIndex + batch.length : null,
    hasMore: remainingCount > 0,
    totalAvailable: ALL_AWARENESS_VIDEOS.length,
  };
}
