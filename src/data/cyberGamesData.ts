import type { SupportedLanguage } from '../types';

export type CyberGameId =
  | 'virus-invasion'
  | 'cyber-detective'
  | 'link-hunter'
  | 'phishing-trap';

export type GameGenre =
  | 'Action'
  | 'Puzzle'
  | 'Arcade'
  | 'Simulation';

export interface GameCardMeta {
  id: CyberGameId;
  genre: GameGenre;
  genreLabel: Record<SupportedLanguage, string>;
  gradient: string;
  border: string;
  accentText: string;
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
    id: 'virus-slayer',
    icon: '👾',
    title: { en: 'Virus Blaster', kn: 'ವೈರಸ್ ಬ್ಲಾಸ್ಟರ್', hi: 'वायरस ब्लास्टर' },
  },
  {
    id: 'cyber-detective',
    icon: '🕵️',
    title: { en: 'Cyber Detective', kn: 'ಸೈಬರ್ ಡಿಟೆಕ್ಟಿವ್', hi: 'साइबर डिटेक्टिव' },
  },
  {
    id: 'link-hunter',
    icon: '🎯',
    title: { en: 'Link Hunter', kn: 'ಲಿಂಕ್ ಹಂಟರ್', hi: 'लिंक हंटर' },
  },
  {
    id: 'inbox-guardian',
    icon: '📥',
    title: { en: 'Inbox Guardian', kn: 'ಇನ್‌ಬಾಕ್ಸ್ ಗಾರ್ಡಿಯನ್', hi: 'इनबॉक्स गार्जियन' },
  },
];

export const CYBER_GAMES_META: GameCardMeta[] = [
  {
    id: 'phishing-trap',
    genre: 'Simulation',
    genreLabel: { en: 'Inbox Rescue', kn: 'ಇನ್‌ಬಾಕ್ಸ್ ರಕ್ಷಣೆ', hi: 'इनबॉक्स रेस्क्यू' },
    gradient: 'from-emerald-50 via-teal-50 to-cyan-50',
    border: 'border-teal-200',
    accentText: 'text-[#0D9488]',
    btnGradient: 'from-[#0D9488] to-[#059669]',
    title: {
      en: 'Phishing Email – Inbox Rescue',
      kn: 'ಫಿಶಿಂಗ್ ಇಮೇಲ್ – ಇನ್‌ಬಾಕ್ಸ್ ರೆಸ್ಕ್ಯೂ',
      hi: 'फ़िशिंग ईमेल – इनबॉक्स रेस्क्यू',
    },
    tagline: {
      en: 'Explore incoming emails, inspect attachments & drag dangerous threats into Quarantine!',
      kn: 'ಬರುವ ಇಮೇಲ್‌ಗಳನ್ನು ಪರಿಶೀಲಿಸಿ, ಅನುಮಾನಾಸ್ಪದ ಫೈಲ್‌ಗಳನ್ನು ಕ್ವಾರಂಟೈನ್‌ಗೆ ಎಳೆಯಿರಿ!',
      hi: 'ईमेल और अटैचमेंट्स की जांच करें और खतरनाक खतरों को क्वारंटाइन में डालें!',
    },
    controlsHint: {
      en: 'Inspect & Drag to Quarantine',
      kn: 'ಪರಿಶೀಲಿಸಿ ಕ್ವಾರಂಟೈನ್‌ಗೆ ಎಳೆಯಿರಿ',
      hi: 'जांचें और क्वारंटाइन में खींचें',
    },
  },
  {
    id: 'link-hunter',
    genre: 'Arcade',
    genreLabel: { en: 'Cyber Maze Escape', kn: 'ಸೈಬರ್ ಮೇಜ್ ಎಸ್ಕೇಪ್', hi: 'साइबर मेज़ एस्केप' },
    gradient: 'from-cyan-50 via-sky-50 to-blue-50',
    border: 'border-cyan-200',
    accentText: 'text-[#0891B2]',
    btnGradient: 'from-[#0891B2] to-[#2563EB]',
    title: {
      en: 'Link Hunter – Cyber Maze Escape',
      kn: 'ಲಿಂಕ್ ಹಂಟರ್ – ಸೈಬರ್ ಮೇಜ್ ಎಸ್ಕೇಪ್',
      hi: 'लिंक हंटर – साइबर मेज़ एस्केप',
    },
    tagline: {
      en: 'Navigate a digital labyrinth, audit URL gateways, avoid malicious links and reach safety.',
      kn: 'ಡಿಜಿಟಲ್ ಜಾಲದಲ್ಲಿ ಚಲಿಸಿ, URL ಗೇಟ್‌ವೇ ಪರೀಕ್ಷಿಸಿ ಸುರಕ್ಷಿತ ಗುರಿ ತಲುಪಿ.',
      hi: 'डिजिटल भूलभुलैया पार करें, URL गेटवे जांचें और सुरक्षित मंजिल तक पहुंचें।',
    },
    controlsHint: {
      en: 'Arrow Keys / WASD / D-Pad',
      kn: 'ಬಾಣದ ಕೀಗಳು ಅಥವಾ ಡಿ-ಪ್ಯಾಡ್',
      hi: 'एरो कीज़ या डी-पैड',
    },
  },
  {
    id: 'cyber-detective',
    genre: 'Puzzle',
    genreLabel: { en: 'Crime Investigation', kn: 'ಕ್ರೈಮ್ ತನಿಖೆ', hi: 'क्राइम इन्वेस्टीगेशन' },
    gradient: 'from-violet-50 via-purple-50 to-indigo-50',
    border: 'border-purple-200',
    accentText: 'text-[#7C3AED]',
    btnGradient: 'from-[#7C3AED] to-[#4F46E5]',
    title: {
      en: 'Cyber Detective – Digital Crime Investigation',
      kn: 'ಸೈಬರ್ ಡಿಟೆಕ್ಟಿವ್ – ಡಿಜಿಟಲ್ ಕ್ರೈಮ್ ತನಿಖೆ',
      hi: 'साइबर डिटेक्टिव – डिजिटल क्राइम इन्वेस्टीगेशन',
    },
    tagline: {
      en: 'Investigate virtual crime scenes, collect digital evidence, audit chats & indict fraud rings.',
      kn: 'ಕ್ರೈಮ್ ಸೀನ್ ತನಿಖೆ ಮಾಡಿ, ಡಿಜಿಟಲ್ ಸಾಕ್ಷ್ಯ ಸಂಗ್ರಹಿಸಿ ಸೈಬರ್ ವಂಚಕರನ್ನು ಬಯಲಿಗೆಳೆಯಿರಿ.',
      hi: 'वर्चुअल क्राइम सीन की जांच करें, सबूत जुटाएं और साइबर अपराधियों को बेनकाब करें।',
    },
    controlsHint: {
      en: 'Examine Clues & Indict Suspect',
      kn: 'ಸಾಕ್ಷ್ಯ ಪರಿಶೀಲಿಸಿ ಆರೋಪ ಹೊರಿಸಿ',
      hi: 'सबूत जांचें और आरोप लगाएं',
    },
  },
  {
    id: 'virus-invasion',
    genre: 'Action',
    genreLabel: { en: 'Shield Defender', kn: 'ಶೀಲ್ಡ್ ಡಿಫೆಂಡರ್', hi: 'शील्ड डिफेंडर' },
    gradient: 'from-rose-50 via-red-50 to-orange-50',
    border: 'border-rose-200',
    accentText: 'text-rose-600',
    btnGradient: 'from-rose-500 to-orange-500',
    title: {
      en: 'Virus Invasion – Shield Defender',
      kn: 'ವೈರಸ್ ಇನ್ವೇಷನ್ – ಶೀಲ್ಡ್ ಡಿಫೆಂಡರ್',
      hi: 'वायरस इनवेजन – शील्ड डिफेंडर',
    },
    tagline: {
      en: 'Defend your digital network against waves of malware using shields, lasers & EMP blasts!',
      kn: 'ಶೀಲ್ಡ್, ಲೇಸರ್ ಮತ್ತು EMP ಬಳಸಿ ಮಾಲ್‌ವೇರ್ ದಾಳಿಯಿಂದ ನೆಟ್‌ವರ್ಕ್ ರಕ್ಷಿಸಿ!',
      hi: 'शील्ड, लेज़र और EMP से अपने डिजिटल नेटवर्क को वायरस से बचाएं!',
    },
    controlsHint: {
      en: 'Tap Viruses & Deploy Shields',
      kn: 'ವೈರಸ್ ನಾಶಪಡಿಸಿ ಶೀಲ್ಡ್ ಸಕ್ರಿಯಗೊಳಿಸಿ',
      hi: 'वायरस नष्ट करें और शील्ड लगाएं',
    },
  },
];

export const ARCADE_UI = {
  arcadeTitle: {
    en: 'CyberShield Interactive Games',
    kn: 'ಸೈಬರ್‌ಶೀಲ್ಡ್ ಸಂವಾದಾತ್ಮಕ ಆಟಗಳು',
    hi: 'साइबरशील्ड इंटरैक्टिव गेम्स',
  },
  arcadeSubtitle: {
    en: 'Master cybersecurity through 4 immersive, fully playable challenges with adjustable difficulty.',
    kn: '4 ಅತ್ಯಾಕರ್ಷಕ ಆಟಗಳೊಂದಿಗೆ ಸೈಬರ್ ಭದ್ರತೆಯನ್ನು ಕರಗತ ಮಾಡಿಕೊಳ್ಳಿ.',
    hi: '4 रोमांचक गेम्स के साथ साइबर सुरक्षा में महारत हासिल करें।',
  },
  backToGames: { en: 'Back to Games', kn: 'ಆಟಗಳಿಗೆ ಹಿಂತಿರುಗಿ', hi: 'गेम्स पर वापस' },
  playNow: { en: 'Play Now', kn: 'ಈಗ ಆಡಿ', hi: 'अभी खेलें' },
  coins: { en: 'Coins', kn: 'ನಾಣ್ಯಗಳು', hi: 'कॉइन्स' },
  level: { en: 'Level', kn: 'ಹಂತ', hi: 'स्तर' },
  achievements: { en: 'Trophies', kn: 'ಟ್ರೋಫಿಗಳು', hi: 'ट्रॉफ़ी' },
  soundOn: { en: 'SFX On', kn: 'ಧ್ವನಿ ಆನ್', hi: 'साउंड ऑन' },
  soundOff: { en: 'Muted', kn: 'ಮ್ಯೂಟ್', hi: 'ಮ್ಯೂಟ್' },
  allGenres: { en: 'All Games', kn: 'ಎಲ್ಲಾ ಆಟಗಳು', hi: 'सभी गेम्स' },
};
