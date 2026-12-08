import type { SupportedLanguage } from '../types';

export type CyberGameId =
  | 'mask-off'
  | 'link-pop'
  | 'money-shield'
  | 'notification-ninja'
  | 'qr-guardian';

export type GameGenre =
  | 'Identity Lab'
  | 'Link Blaster'
  | 'Vault Runner'
  | 'Dojo Slicer'
  | 'QR Plaza';

export interface GameCardMeta {
  id: CyberGameId;
  genre: GameGenre;
  genreLabel: Record<SupportedLanguage, string>;
  btnGradient: string;
  title: Record<SupportedLanguage, string>;
  tagline: Record<SupportedLanguage, string>;
  controlsHint: Record<SupportedLanguage, string>;
}

export interface AchievementDef {
  id: string;
  icon: string;
  title: Record<SupportedLanguage, string>;
}

export const GAME_ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'mask-master',
    icon: '🎭',
    title: { en: 'Mask Breaker', kn: 'ಮಾಸ್ಕ್ ಬ್ರೇಕರ್', hi: 'मास्क ब्रेकर' },
  },
  {
    id: 'link-popper',
    icon: '💥',
    title: { en: 'Link Blaster', kn: 'ಲಿಂಕ್ ಬ್ಲಾಸ್ಟರ್', hi: 'लिंक ब्लास्टर' },
  },
  {
    id: 'vault-guardian',
    icon: '🛡️',
    title: { en: 'Money Guardian', kn: 'ಮನಿ ಗಾರ್ಡಿಯನ್', hi: 'मनी गार्जियन' },
  },
  {
    id: 'ninja-slicer',
    icon: '⚔️',
    title: { en: 'Alert Ninja', kn: 'ಅಲರ್ಟ್ ನಿಂಜಾ', hi: 'अलर्ट निंजा' },
  },
  {
    id: 'qr-guardian',
    icon: '📱',
    title: { en: 'QR Guardian', kn: 'ಕ್ಯೂಆರ್ ಗಾರ್ಡಿಯನ್', hi: 'QR गार्जियन' },
  },
];

export const CYBER_GAMES_META: GameCardMeta[] = [
  {
    id: 'mask-off',
    genre: 'Identity Lab',
    genreLabel: { en: '3D Holo Unmasker', kn: '3D ಮಾಸ್ಕ್ ಆಫ್', hi: '3D आइडेंटिटी अनमास्कर' },
    btnGradient: 'from-cyan-500 to-blue-600',
    title: {
      en: 'Mask Off',
      kn: 'ಮಾಸ್ಕ್ ಆಫ್',
      hi: 'मास्क ऑफ़',
    },
    tagline: {
      en: 'Reveal fake social media identities—spin 3D prisms, dodge orbiting shields & cut deepfake puppet tethers.',
      kn: 'ನಕಲಿ ಸಾಮಾಜಿಕ ಜಾಲತಾಣ ಖಾತೆಗಳನ್ನು ಬಯಲು ಮಾಡಿ—3D ಮಾಸ್ಕ್ ಕ್ಲಿಪ್ ಮತ್ತು ಟೆದರ್‌ಗಳನ್ನು ಕತ್ತರಿಸಿ.',
      hi: 'फ़ेक सोशल मीडिया पहचान उजागर करें—3D प्रिज्म घुमाएं, शील्ड से बचें और पपेट केबल काटें।',
    },
    controlsHint: {
      en: 'Drag / A-D Spin · Click Clips & Tethers · E Verify Safe',
      kn: 'ತಿರುಗಿಸಲು ಎಳೆಯಿರಿ · ಕ್ಲಿಪ್ ಕ್ಲಿಕ್ · E ಸುರಕ್ಷಿತ',
      hi: 'ड्रैग/A-D घुमाएं · क्लिप/केबल क्लिक · E सेफ़',
    },
  },
  {
    id: 'link-pop',
    genre: 'Link Blaster',
    genreLabel: { en: '3D Raycast Shooter', kn: '3D ಲಿಂಕ್ ಪಾಪ್', hi: '3D लिंक शूटर' },
    btnGradient: 'from-violet-500 to-cyan-500',
    title: {
      en: 'Link Pop',
      kn: 'ಲಿಂಕ್ ಪಾಪ್',
      hi: 'लिंक पॉप',
    },
    tagline: {
      en: 'Destroy dangerous scam links—pop URL bubbles, crack armored short-URLs & strip camouflaged homographs.',
      kn: 'ಅಪಾಯಕಾರಿ ಸ್ಕ್ಯಾಮ್ ಲಿಂಕ್‌ಗಳನ್ನು ಲೇಸರ್‌ನಿಂದ ಸಿಡಿಸಿ—ಶಾರ್ಟ್-URL ಕವಚ ಒಡೆಯಿರಿ.',
      hi: 'खतरनाक स्कैम लिंक नष्ट करें—बबल फोड़ें, शॉर्ट-URL कवच तोड़ें और UV पल्स चलाएं।',
    },
    controlsHint: {
      en: 'Click / Tap Danger URLs · Space UV Strip Pulse',
      kn: 'ಅಪಾಯಕಾರಿ URL ಕ್ಲಿಕ್ ಮಾಡಿ · Space UV ಪಲ್ಸ್',
      hi: 'खतरनाक URL पर क्लिक करें · Space UV पल्स',
    },
  },
  {
    id: 'money-shield',
    genre: 'Vault Runner',
    genreLabel: { en: '3D Payment Vault', kn: '3D ಮನಿ ಶೀಲ್ಡ್', hi: '3D मनी वॉल्ट' },
    btnGradient: 'from-amber-500 to-orange-600',
    title: {
      en: 'Money Shield',
      kn: 'ಮನಿ ಶೀಲ್ಡ್',
      hi: 'मनी शील्ड',
    },
    tagline: {
      en: 'Protect virtual money from fraud—shield-slam UPI traps, duck AnyDesk beams & crush the Fraud Boss Drone.',
      kn: 'ವಂಚನೆಯಿಂದ ಹಣ ರಕ್ಷಿಸಿ—UPI ಟ್ರ್ಯಾಪ್ ಒಡೆಯಿರಿ, ಲೇಸರ್ ಕೆಳಗೆ ಬಗ್ಗಿ ಬಾಸ್ ಸೋಲಿಸಿ.',
      hi: 'वर्चुअल पैसे को फ्रॉड से बचाएं—UPI ट्रैप तोड़ें, लेज़र से डक करें और बॉस ड्रोन हराएं।',
    },
    controlsHint: {
      en: 'A/D Lanes · Space Shield Slam · S Duck Beams',
      kn: 'A/D ಲೇನ್ · Space ಶೀಲ್ಡ್ ಸ್ಲ್ಯಾಮ್ · S ಬಗ್ಗಿ',
      hi: 'A/D लेन बदलें · Space शील्ड स्लैम · S डक',
    },
  },
  {
    id: 'notification-ninja',
    genre: 'Dojo Slicer',
    genreLabel: { en: '3D Katana Dojo', kn: '3D ನೋಟಿಫಿಕೇಶನ್ ನಿಂಜಾ', hi: '3D नोटिफिकेशन निंजा' },
    btnGradient: 'from-fuchsia-500 to-violet-600',
    title: {
      en: 'Notification Ninja',
      kn: 'ನೋಟಿಫಿಕೇಶನ್ ನಿಂಜಾ',
      hi: 'नोटिफिकेशन निंजा',
    },
    tagline: {
      en: 'Catch scam notifications—swipe to cleave flying spam cards in two while dodging malware bombs & triggering Cryo Slow-Mo.',
      kn: 'ಹಾರುವ ಸ್ಕ್ಯಾಮ್ ಅಲರ್ಟ್‌ಗಳನ್ನು ಸ್ವೈಪ್ ಮಾಡಿ ಕತ್ತರಿಸಿ—ಮಾಲ್‌ವೇರ್ ಬಾಂಬ್ ತಪ್ಪಿಸಿ.',
      hi: 'उड़ते स्कैम नोटिफिकेशन को स्वाइप करके काटें—मैलवेयर बम से बचें और क्रायो स्लो-मो पाएं।',
    },
    controlsHint: {
      en: 'Swipe / Drag Across Red Alerts · Avoid Malware Bombs',
      kn: 'ಕೆಂಪು ಅಲರ್ಟ್ ಮೇಲೆ ಸ್ವೈಪ್ ಮಾಡಿ · ಬಾಂಬ್ ತಪ್ಪಿಸಿ',
      hi: 'लाल अलर्ट पर स्वाइप करें · बम से बचें',
    },
  },
  {
    id: 'qr-guardian',
    genre: 'QR Plaza',
    genreLabel: { en: '3D Patrol & Scanner', kn: '3D ಕ್ಯೂಆರ್ ಗಾರ್ಡಿಯನ್', hi: '3D QR प्लाज़ा' },
    btnGradient: 'from-teal-500 to-cyan-500',
    title: {
      en: 'QR Guardian',
      kn: 'ಕ್ಯೂಆರ್ ಗಾರ್ಡಿಯನ್',
      hi: 'QR गार्जियन',
    },
    tagline: {
      en: 'Identify dangerous QR codes—patrol a 3D market, dodge jammer drones, cut redirect hijack hooks & seal traps.',
      kn: 'ಅಪಾಯಕಾರಿ ಕ್ಯೂಆರ್ ಕೋಡ್ ಪತ್ತೆಹಚ್ಚಿ—ಜ್ಯಾಮರ್ ಡ್ರೋನ್ ತಪ್ಪಿಸಿ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ.',
      hi: 'खतरनाक QR कोड पहचानें—जैमर ड्रोन से बचें, रीडायरेक्ट हुक काटें और ट्रैप सील करें।',
    },
    controlsHint: {
      en: 'WASD Move · Space Scan · F Cut Hook · Q/E Audit',
      kn: 'WASD ನಡೆ · Space ಸ್ಕ್ಯಾನ್ · F ಹುಕ್ ಕಟ್ · Q/E',
      hi: 'WASD चलें · Space स्कैन · F हुक काटें · Q/E',
    },
  },
];

export const ARCADE_UI = {
  arcadeTitle: {
    en: 'CyberShield 3D Anti-Scam Game Zone',
    kn: 'ಸೈಬರ್‌ಶೀಲ್ಡ್ 3D ಆ್ಯಂಟಿ-ಸ್ಕ್ಯಾಮ್ ಗೇಮ್ ವಲಯ',
    hi: 'साइबरशील्ड 3D एंटी-स्कैम गेम ज़ोन',
  },
  arcadeSubtitle: {
    en: 'Five 3D cyber-defense missions featuring Low, Medium & High tiers with unique obstacles and winning celebrations.',
    kn: 'ಪ್ರತಿ ಹಂತದಲ್ಲಿ ಹೊಸ ಅಡೆತಡೆಗಳು ಮತ್ತು 3D ವಿಜಯೋತ್ಸವದೊಂದಿಗೆ 5 ಸಂವಾದಾತ್ಮಕ 3D ಆಟಗಳು.',
    hi: 'हर लेवल में नई चुनौतियों, बाधाओं और 3D सेलिब्रेशन के साथ 5 इंटरैक्टिव 3D गेम्स।',
  },
  backToGames: { en: 'Back to Game Zone', kn: 'ಗೇಮ್ ವಲಯಕ್ಕೆ ಹಿಂತಿರುಗಿ', hi: 'गेम ज़ोन पर वापस' },
  playNow: { en: 'Play 3D Game', kn: '3D ಆಟ ಆಡಿ', hi: '3D गेम खेलें' },
  coins: { en: 'Coins', kn: 'ನಾಣ್ಯಗಳು', hi: 'कॉइन्स' },
  achievements: { en: 'Trophies', kn: 'ಟ್ರೋಫಿಗಳು', hi: 'ट्रॉफ़ी' },
  soundOn: { en: 'SFX On', kn: 'ಧ್ವನಿ ಆನ್', hi: 'साउंड ऑन' },
  soundOff: { en: 'Muted', kn: 'ಮ್ಯೂಟ್', hi: 'म्यूट' },
  allGenres: { en: 'All 5 Games', kn: 'ಎಲ್ಲಾ 5 ಆಟಗಳು', hi: 'सभी 5 गेम्स' },
};
