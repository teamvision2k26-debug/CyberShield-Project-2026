import type { SupportedLanguage } from '../types';
import {
  loadAllGameProgressFromDb,
  saveGameProgressToDb,
  upsertLeaderboardEntry,
} from '../services/firebase';

export type CyberGamePageId =
  | 'game-cyber-world'
  | 'game-malware-arena'
  | 'game-money-rescue'
  | 'game-data-core';

export type CyberLevelNumber = number;
export type GameDifficulty = 'easy' | 'medium' | 'hard';
export type GameDifficultyTier = 'easy' | 'medium' | 'hard' | 'Rookie' | 'Intermediate' | 'Advanced' | 'Expert' | string;

export const MAX_SAFE_LEVEL = 100000;
export const GAMES_PROGRESS_EVENT = 'cybershield:games-progress-updated';

export interface DifficultyConfig {
  id: GameDifficulty;
  label: Record<SupportedLanguage, string>;
  shortDesc: string;
  playerMaxHealth: number;
  startingLives: number;
  enemySpeedMult: number;
  enemyHpMult: number;
  enemyDamageMult: number;
  timeBonusMult: number;
  scoreMultiplier: number;
  badgeClass: string;
}

export const DIFFICULTY_CONFIGS: Record<GameDifficulty, DifficultyConfig> = {
  easy: {
    id: 'easy',
    label: { en: 'Easy', kn: 'ಸುಲಭ', hi: 'आसान' },
    shortDesc: '4 Lives · 130 Armor · Slower Threats · 1.0× XP',
    playerMaxHealth: 130,
    startingLives: 4,
    enemySpeedMult: 0.78,
    enemyHpMult: 0.78,
    enemyDamageMult: 0.7,
    timeBonusMult: 1.25,
    scoreMultiplier: 1.0,
    badgeClass: 'text-emerald-300 border-emerald-400/40 bg-emerald-500/15',
  },
  medium: {
    id: 'medium',
    label: { en: 'Medium', kn: 'ಮಧ್ಯಮ', hi: 'मध्यम' },
    shortDesc: '3 Lives · 100 Armor · Balanced Threats · 1.35× XP',
    playerMaxHealth: 100,
    startingLives: 3,
    enemySpeedMult: 1.0,
    enemyHpMult: 1.0,
    enemyDamageMult: 1.0,
    timeBonusMult: 1.0,
    scoreMultiplier: 1.35,
    badgeClass: 'text-amber-300 border-amber-400/40 bg-amber-500/15',
  },
  hard: {
    id: 'hard',
    label: { en: 'Hard', kn: 'ಕಠಿಣ', hi: 'कठिन' },
    shortDesc: '2 Lives · 85 Armor · Fast & Tough Threats · 1.75× XP',
    playerMaxHealth: 85,
    startingLives: 2,
    enemySpeedMult: 1.26,
    enemyHpMult: 1.38,
    enemyDamageMult: 1.35,
    timeBonusMult: 0.82,
    scoreMultiplier: 1.75,
    badgeClass: 'text-rose-300 border-rose-400/40 bg-rose-500/15',
  },
};

export interface StageMissionSpec {
  level: number;
  difficulty: GameDifficulty;
  label: string;
  missionTitle: string;
  objectiveSummary: string;
  cyberTip: string;
  timeLimitSec?: number;
  isProcedural?: boolean;
  isBossStage?: boolean;
}

export interface TutorialChapter {
  title: string;
  startPct: number;
  endPct: number;
  caption: string;
  controlHint: string;
}

export interface GameTutorialSpec {
  gameId: CyberGamePageId;
  durationSec: number;
  headline: string;
  controls: { key: string; action: string }[];
  rules: string[];
  chapters: TutorialChapter[];
}

export interface AchievementBadgeDef {
  id: string;
  title: Record<SupportedLanguage, string>;
  description: Record<SupportedLanguage, string>;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  iconKey: 'trophy' | 'flame' | 'shield' | 'zap' | 'star' | 'crown' | 'layers' | 'award';
}

export const ACHIEVEMENT_BADGES: AchievementBadgeDef[] = [
  {
    id: 'first-victory',
    title: { en: 'First Cyber Win', kn: 'ಮೊದಲ ಸೈಬರ್ ಜಯ', hi: 'पहली साइबर जीत' },
    description: {
      en: 'Complete your first level in any 3D CyberShield game.',
      kn: 'ಯಾವುದೇ 3D ಗೇಮ್‌ನಲ್ಲಿ ಮೊದಲ ಹಂತವನ್ನು ಪೂರ್ಣಗೊಳಿಸಿ.',
      hi: 'किसी भी 3D गेम में अपना पहला लेवल पूरा करें।',
    },
    tier: 'bronze',
    iconKey: 'trophy',
  },
  {
    id: 'level-5-explorer',
    title: { en: 'Endless Explorer', kn: 'ಅನಂತ ಅನ್ವೇಷಕ', hi: 'एंडलेस एक्सप्लोरर' },
    description: {
      en: 'Unlock Level 5 or higher in any dynamic game mode.',
      kn: 'ಯಾವುದೇ ಗೇಮ್‌ನಲ್ಲಿ ಹಂತ 5 ಅಥವಾ ಹೆಚ್ಚಿನದನ್ನು ಅನ್‌ಲಾಕ್ ಮಾಡಿ.',
      hi: 'किसी भी गेम में लेवल 5 या उससे ऊपर अनलॉक करें।',
    },
    tier: 'silver',
    iconKey: 'layers',
  },
  {
    id: 'level-10-master',
    title: { en: 'Infinity Challenger', kn: 'ಇನ್ಫಿನಿಟಿ ಚಾಲೆಂಜರ್', hi: 'इनफिनिटी चैलेंजर' },
    description: {
      en: 'Unlock Level 10 or higher in any endless cyber arena.',
      kn: 'ಯಾವುದೇ ಗೇಮ್‌ನಲ್ಲಿ ಹಂತ 10 ಅಥವಾ ಹೆಚ್ಚಿನದನ್ನು ಅನ್‌ಲಾಕ್ ಮಾಡಿ.',
      hi: 'किसी भी गेम में लेवल 10 या उससे ऊपर अनलॉक करें।',
    },
    tier: 'platinum',
    iconKey: 'crown',
  },
  {
    id: 'all-games-defender',
    title: { en: 'Quad-Domain Hero', kn: 'ನಾಲ್ಕು ಕ್ಷೇತ್ರಗಳ ವೀರ', hi: 'क्वाड-डोमेन हीरो' },
    description: {
      en: 'Win at least 1 level across all 4 CyberShield 3D games.',
      kn: 'ಎಲ್ಲಾ 4 ಗೇಮ್‌ಗಳಲ್ಲಿ ಕನಿಷ್ಠ 1 ಹಂತವನ್ನು ಗೆಲ್ಲಿರಿ.',
      hi: 'सभी 4 गेम्स में कम से कम 1 लेवल जीतें।',
    },
    tier: 'gold',
    iconKey: 'shield',
  },
  {
    id: 'streak-3',
    title: { en: '3-Win Streak', kn: '3 ಗೆಲುವಿನ ಸರಣಿ', hi: '3-जीत की स्ट्रीक' },
    description: {
      en: 'Win 3 missions in a row without losing a round.',
      kn: 'ಸತತವಾಗಿ 3 ಮಿಷನ್‌ಗಳನ್ನು ಗೆಲ್ಲಿರಿ.',
      hi: 'बिना हारे लगातार 3 मिशन जीतें।',
    },
    tier: 'silver',
    iconKey: 'flame',
  },
  {
    id: 'streak-5',
    title: { en: 'Unstoppable Streak', kn: 'ಅಜೇಯ ಗೆಲುವಿನ ಸರಣಿ', hi: 'अजेय स्ट्रीक' },
    description: {
      en: 'Reach a winning streak of 5 or more consecutive levels.',
      kn: 'ಸತತ 5 ಅಥವಾ ಹೆಚ್ಚಿನ ಹಂತಗಳನ್ನು ಗೆಲ್ಲಿರಿ.',
      hi: 'लगातार 5 या अधिक लेवल जीतने की स्ट्रीक बनाएं।',
    },
    tier: 'platinum',
    iconKey: 'zap',
  },
  {
    id: 'hard-mode-victor',
    title: { en: 'Hard Mode Elite', kn: 'ಕಠಿಣ ಮೋಡ್ ವೀರ', hi: 'हार्ड मोड एलीट' },
    description: {
      en: 'Complete any mission on Hard difficulty.',
      kn: 'ಕಠಿಣ ಹಂತದಲ್ಲಿ ಯಾವುದೇ ಮಿಷನ್ ಪೂರ್ಣಗೊಳಿಸಿ.',
      hi: 'हार्ड मोड में कोई भी मिशन पूरा करें।',
    },
    tier: 'gold',
    iconKey: 'award',
  },
  {
    id: 'hard-master-5',
    title: { en: 'Hardened Commander', kn: 'ಕಠಿಣ ಕಮಾಂಡರ್', hi: 'हार्डेन्ड कमांडर' },
    description: {
      en: 'Win 5 or more missions on Hard difficulty.',
      kn: 'ಕಠಿಣ ಮೋಡ್‌ನಲ್ಲಿ 5 ಅಥವಾ ಹೆಚ್ಚಿನ ಮಿಷನ್ ಗೆಲ್ಲಿರಿ.',
      hi: 'हार्ड मोड में 5 या उससे अधिक मिशन जीतें।',
    },
    tier: 'platinum',
    iconKey: 'crown',
  },
  {
    id: 'score-5000',
    title: { en: 'Cyber Guardian 5K', kn: 'ಸೈಬರ್ ಗಾರ್ಡಿಯನ್ 5K', hi: 'साइबर गार्जियन 5K' },
    description: {
      en: 'Reach 5,000+ total XP across your 3D cyber missions.',
      kn: 'ಎಲ್ಲಾ 3D ಗೇಮ್‌ಗಳಲ್ಲಿ ಒಟ್ಟು 5,000+ XP ಗಳಿಸಿ.',
      hi: 'सभी 3D गेम्स में कुल 5,000+ XP हासिल करें।',
    },
    tier: 'silver',
    iconKey: 'star',
  },
  {
    id: 'score-15000',
    title: { en: 'Apex Sentinel 15K', kn: 'ಅಪೆಕ್ಸ್ ಸೆಂಟಿನೆಲ್ 15K', hi: 'एपेक्स सेंटिनल 15K' },
    description: {
      en: 'Reach 15,000+ total XP and dominate the CyberShield leaderboard.',
      kn: '15,000+ XP ಗಳಿಸಿ ಲೀಡರ್‌ಬೋರ್ಡ್‌ನಲ್ಲಿ ಅಗ್ರಸ್ಥಾನ ಪಡೆಯಿರಿ.',
      hi: '15,000+ XP प्राप्त करें और लीडरबोर्ड पर शीर्ष पर रहें।',
    },
    tier: 'platinum',
    iconKey: 'trophy',
  },
];

export const GAME_TUTORIALS: Record<CyberGamePageId, GameTutorialSpec> = {
  'game-cyber-world': {
    gameId: 'game-cyber-world',
    durationSec: 18,
    headline: 'Explore the 3D Neon City, Rescue Victims & Unlock the Extraction Gate',
    controls: [
      { key: 'WASD / Arrows', action: 'Run & steer hero' },
      { key: 'Space', action: 'Jump onto ramps & rooftops' },
      { key: 'E / F / Action', action: 'Repair terminals, rescue VIPs & stun drones' },
      { key: 'Q / Shield · Shift', action: 'Deflect drones & Sprint boost' },
    ],
    rules: [
      'Collect all glowing Security Keys across streets and skybridges.',
      'Approach Scam Victims and Corrupted Terminals and press E/F to rescue & repair them.',
      'Hold Q (Shield) to bounce patrol drones away without taking damage.',
      'Once every objective reaches 0 remaining, enter the green Extraction Gate to unlock the next level!',
    ],
    chapters: [
      {
        title: '1. Movement & Skybridges',
        startPct: 0,
        endPct: 26,
        caption: 'Use WASD or the Left Joystick to run. Climb neon ramps and press Space to reach elevated skybridges.',
        controlHint: 'WASD / Arrows + Space',
      },
      {
        title: '2. Keys, Victims & Terminals',
        startPct: 26,
        endPct: 58,
        caption: 'Grab cyan Security Keys, then press E / F near Scam Victims and Purple Terminals to rescue and repair them.',
        controlHint: 'E / F Pulse',
      },
      {
        title: '3. Dodge & Stun Drones',
        startPct: 58,
        endPct: 82,
        caption: 'Hold Q to raise your Firewall Shield when Patrol Drones charge, or stun them with a Cyber Pulse.',
        controlHint: 'Q Shield · E Pulse',
      },
      {
        title: '4. Extraction Gate Victory',
        startPct: 82,
        endPct: 100,
        caption: 'When the Extraction Gate turns emerald green, run through it to lock in your score and unlock the next level!',
        controlHint: 'Enter Green Gate',
      },
    ],
  },
  'game-malware-arena': {
    gameId: 'game-malware-arena',
    durationSec: 18,
    headline: 'Slash Viruses, Reflect Enemy Bolts & Defeat Cyber Bosses',
    controls: [
      { key: 'WASD / Arrows', action: 'Move inside the colosseum' },
      { key: 'Space', action: 'Jump over crimson boss shockwaves' },
      { key: 'E / F / Action', action: 'Antivirus Blade Slash & Energy Bolt' },
      { key: 'Q / Shield · Shift', action: 'Reflect enemy bolts & Dash evade' },
    ],
    rules: [
      'Shatter Malware Spawner Pods and defeat charging Trojans, Worms, and Spyware.',
      'Hold Q (Shield) right before red Spyware bolts hit to reflect them back at high speed!',
      'In Boss rounds (Level 3, 4, 6, 9...), press Space to jump cleanly over expanding red shockwave rings.',
      'Use the glowing green center Med-Pad whenever your armor needs an emergency recharge.',
    ],
    chapters: [
      {
        title: '1. Arena Combat & Dash',
        startPct: 0,
        endPct: 26,
        caption: 'Move around the colosseum pillars with WASD and press Shift for a quick invulnerable Dash.',
        controlHint: 'WASD + Shift Dash',
      },
      {
        title: '2. Slash & Energy Bolts',
        startPct: 26,
        endPct: 54,
        caption: 'Tap E / F to unleash Antivirus Cleave + Energy Bolts to destroy Trojans, Worms, and Spawner Pods.',
        controlHint: 'E / F Attack',
      },
      {
        title: '3. Reflect Bolts with Shield',
        startPct: 54,
        endPct: 78,
        caption: 'Hold Q to raise your Firewall Shield—incoming red Spyware bolts bounce back as cyan super-bolts!',
        controlHint: 'Hold Q to Reflect',
      },
      {
        title: '4. Jump Over Boss Shockwaves',
        startPct: 78,
        endPct: 100,
        caption: 'Time your Spacebar jumps over expanding crimson rings from Overlord Bosses to survive and win!',
        controlHint: 'Spacebar Jump',
      },
    ],
  },
  'game-money-rescue': {
    gameId: 'game-money-rescue',
    durationSec: 18,
    headline: 'Chase Phishing Thieves Across Moving Vaults & Lock Wallets',
    controls: [
      { key: 'WASD / Arrows', action: 'Sprint across bank decks' },
      { key: 'Space', action: 'Leap chasm gaps & sweeping lasers' },
      { key: 'E / F / Action', action: 'Stun thieves & Lock Wallet Kiosks' },
      { key: 'Q / Shield · Shift', action: 'Block red lasers & Sprint faster' },
    ],
    rules: [
      'Ride moving cyan magnetic platforms carefully between elevated treasury decks.',
      'Catch or stun every Digital Thief (E/F or tackle) to make them drop stolen Cyber Coins.',
      'Collect the required Cyber Coins and lock all Wallet Kiosks before the countdown reaches zero!',
      'Jump over sweeping red lasers with Space or block through them with Q (Shield).',
    ],
    chapters: [
      {
        title: '1. Moving Vault Bridges',
        startPct: 0,
        endPct: 26,
        caption: 'Step onto glowing moving platforms and time your Space jumps to cross treasury chasms safely.',
        controlHint: 'WASD + Space',
      },
      {
        title: '2. Intercept Digital Thieves',
        startPct: 26,
        endPct: 54,
        caption: 'Chase yellow Phishing Thieves and press E / F (or tackle) to stun them and burst out Cyber Coins!',
        controlHint: 'E / F Stun',
      },
      {
        title: '3. Dodge or Shield Lasers',
        startPct: 54,
        endPct: 78,
        caption: 'Jump over sweeping red laser beams with Space, or hold Q to safely shield past tight corridors.',
        controlHint: 'Space / Q Shield',
      },
      {
        title: '4. Lock Wallets Before Timeout',
        startPct: 78,
        endPct: 100,
        caption: 'Press E / F next to every Wallet Kiosk to seal them with 2FA before the mission timer expires.',
        controlHint: 'Lock All Wallets',
      },
    ],
  },
  'game-data-core': {
    gameId: 'game-data-core',
    durationSec: 18,
    headline: 'Pilot Your 3D Cyber Starfighter, Harvest Crystals & Shatter Boss Cores',
    controls: [
      { key: 'WASD / Arrows', action: 'Steer left/right & Climb/Dive' },
      { key: 'Space', action: 'Barrel-roll invincible evade' },
      { key: 'E / F / Click', action: 'Fire Dual Plasma Cannons' },
      { key: 'Q / Shield · Shift', action: 'Energy Bubble & Hyper-Boost' },
    ],
    rules: [
      'Fly through every glowing Warp Ring checkpoint to boost score and restore 20% hull integrity.',
      'Collect floating cyan Safe Data Crystals and blast all Infected Cubes with dual cannons.',
      'In Leviathan Boss sectors, destroy all Orbiting Purple Shield Pylons BEFORE firing at the Boss Core!',
      'Hold Shift for Hyper-Boost or press Space for an instant barrel-roll dodge.',
    ],
    chapters: [
      {
        title: '1. Flight Steering & Boost',
        startPct: 0,
        endPct: 25,
        caption: 'A/D steers your Starfighter while W/S climbs or dives. Hold Shift for Hyper-Boost speed!',
        controlHint: 'WASD + Shift Boost',
      },
      {
        title: '2. Warp Gates & Crystals',
        startPct: 25,
        endPct: 52,
        caption: 'Fly straight through glowing emerald Warp Rings to heal and scoop up cyan Encrypted Data Crystals.',
        controlHint: 'Pass Warp Rings',
      },
      {
        title: '3. Dual Plasma Cannons',
        startPct: 52,
        endPct: 76,
        caption: 'Tap E / F or Click anywhere on the spaceport view to blast infected orange malware cubes.',
        controlHint: 'E / F / Click Fire',
      },
      {
        title: '4. Pylons & Leviathan Core',
        startPct: 76,
        endPct: 100,
        caption: 'In Boss sectors, shatter every Orbiting Purple Pylon first—then unleash lasers on the exposed Core!',
        controlHint: 'Pylons → Core',
      },
    ],
  },
};

export interface CyberGameMeta {
  id: CyberGamePageId;
  title: Record<SupportedLanguage, string>;
  subtitle: Record<SupportedLanguage, string>;
  description: Record<SupportedLanguage, string>;
  skillsTaught: Record<SupportedLanguage, string[]>;
  accentColorHex: number;
  accentGradient: string;
  borderClass: string;
  ctaGradient: string;
  badgeTitle: Record<SupportedLanguage, string>;
  stages: StageMissionSpec[];
}

export interface SingleGameProgress {
  bestScore: number;
  totalPoints: number;
  completedLevels: number[];
  highestUnlockedLevel: number;
  levelScores: Record<number, number>;
  levelStars: Record<number, number>;
  easyWins: number;
  mediumWins: number;
  hardWins: number;
  lastPlayedAt: number;
}

export interface CyberGamesSaveState {
  muted: boolean;
  selectedDifficulty: GameDifficulty;
  totalPoints: number;
  totalCoins: number;
  currentStreak: number;
  bestStreak: number;
  badges: string[];
  games: Record<CyberGamePageId, SingleGameProgress>;
}

const STORAGE_KEY_PREFIX = 'cybershield_3d_adventures_v3_';
const LEGACY_STORAGE_KEY_PREFIX = 'cybershield_3d_adventures_v2_';

function getStorageKey(uid?: string | null): string {
  const safeUid =
    uid && uid !== 'local-user-guest'
      ? uid.replace(/[^a-zA-Z0-9_-]/g, '_')
      : 'guest';
  return `${STORAGE_KEY_PREFIX}${safeUid}`;
}

function getLegacyStorageKey(uid?: string | null): string {
  const safeUid =
    uid && uid !== 'local-user-guest'
      ? uid.replace(/[^a-zA-Z0-9_-]/g, '_')
      : 'guest';
  return `${LEGACY_STORAGE_KEY_PREFIX}${safeUid}`;
}

const createEmptySingleProgress = (): SingleGameProgress => ({
  bestScore: 0,
  totalPoints: 0,
  completedLevels: [],
  highestUnlockedLevel: 1,
  levelScores: {},
  levelStars: {},
  easyWins: 0,
  mediumWins: 0,
  hardWins: 0,
  lastPlayedAt: 0,
});

export const CYBER_GAMES_CATALOG: CyberGameMeta[] = [
  {
    id: 'game-cyber-world',
    title: {
      en: 'Cyber World Adventure',
      kn: 'ಸೈಬರ್ ವರ್ಲ್ಡ್ ಅಡ್ವೆಂಚರ್',
      hi: 'साइबर वर्ल्ड एडवेंचर',
    },
    subtitle: {
      en: '3D Open Cyber City · Explore, Rescue & Repair',
      kn: '3D ಸೈಬರ್ ನಗರ · ಅನ್ವೇಷಿಸಿ, ರಕ್ಷಿಸಿ ಮತ್ತು ರಿಪೇರಿ ಮಾಡಿ',
      hi: '3D साइबर सिटी · एक्सप्लोर करें, बचाएं और सुधारें',
    },
    description: {
      en: 'Explore a neon futuristic city across streets, skybridges, and rooftops. Run, jump, climb ramps, collect security keys, rescue scam victims, and repair corrupted terminals.',
      kn: 'ನಿಯಾನ್ ನಗರದ ರಸ್ತೆಗಳು, ಸೇತುವೆಗಳು ಮತ್ತು ಮೇಲ್ಛಾವಣಿಗಳಲ್ಲಿ ಓಡಿ ಕೀಗಳನ್ನು ಸಂಗ್ರಹಿಸಿ ಮತ್ತು ಸಂತ್ರಸ್ತರನ್ನು ರಕ್ಷಿಸಿ.',
      hi: 'नियॉन भविष्य के शहर की सड़कों, पुलों और छतों पर दौड़ें, सुरक्षा चाबियाँ खोजें और पीड़ितों को बचाएं।',
    },
    skillsTaught: {
      en: ['System Recovery', 'Phishing Rescue', 'Zone Security'],
      kn: ['ವ್ಯವಸ್ಥೆ ಚೇತರಿಕೆ', 'ಫಿಶಿಂಗ್ ರಕ್ಷಣೆ', 'ವಲಯ ಭದ್ರತೆ'],
      hi: ['सिस्टम रिकवरी', 'फ़िशिंग बचाव', 'ज़ोन सुरक्षा'],
    },
    accentColorHex: 0x06b6d4,
    accentGradient: 'from-cyan-500/20 via-blue-600/15 to-purple-600/20',
    borderClass: 'border-cyan-400/35 hover:border-cyan-300/80',
    ctaGradient: 'from-cyan-500 via-blue-600 to-purple-600',
    badgeTitle: {
      en: 'Cyber City Liberator',
      kn: 'ಸೈಬರ್ ಸಿಟಿ ರಕ್ಷಕ',
      hi: 'साइबर सिटी रक्षक',
    },
    stages: [
      {
        level: 1,
        difficulty: 'easy',
        label: 'Level 1',
        missionTitle: 'Downtown Phishing Blackout',
        objectiveSummary:
          'Collect 3 Security Keys, rescue 2 Scam Victims, and repair 2 City Terminals to open the North Gate.',
        cyberTip:
          'Always verify suspicious ATM or banking alerts through official apps before clicking links.',
      },
      {
        level: 2,
        difficulty: 'medium',
        label: 'Level 2',
        missionTitle: 'Skybridge Ransomware Lockdown',
        objectiveSummary:
          'Scale city ramps onto the Neon Skybridge, evade 4 Patrol Drones, repair 3 Relay Nodes, and unlock the Rooftop Cache.',
        cyberTip:
          'Keep offline backups and isolate infected nodes immediately to stop ransomware spread.',
      },
      {
        level: 3,
        difficulty: 'hard',
        label: 'Level 3',
        missionTitle: 'Central Mainframe Siege',
        objectiveSummary:
          'Race the clock: gather 5 Master Keys across multi-level districts, rescue 3 Citizens, dodge 6 Turbo Drones, and purge the Core.',
        cyberTip:
          'Multi-factor authentication (MFA) stops compromised keys from unlocking critical infrastructure.',
        timeLimitSec: 150,
      },
      {
        level: 4,
        difficulty: 'hard',
        label: 'Level 4',
        missionTitle: 'Quantum Firewall Citadel',
        objectiveSummary:
          'Ascend two skybridge tiers to the High Citadel: recover 6 Quantum Keys, rescue 3 VIPs, and restore 4 Firewall Cores.',
        cyberTip:
          'Defense-in-depth combines strong passwords, MFA, and network segmentation to shield critical systems.',
        timeLimitSec: 165,
      },
    ],
  },
  {
    id: 'game-malware-arena',
    title: {
      en: 'Malware Monster Battle',
      kn: 'ಮಾಲ್‌ವೇರ್ ಮಾನ್‌ಸ್ಟರ್ ಬ್ಯಾಟಲ್',
      hi: 'मैलवेयर मॉन्स्टर बैटल',
    },
    subtitle: {
      en: '3D Cyber Combat Arena · Dodge, Shield & Strike',
      kn: '3D ಸೈಬರ್ ಯುದ್ಧ ರಂಗ · ದಾಳಿ ಮಾಡಿ ಮತ್ತು ತಡೆಯಿರಿ',
      hi: '3D साइबर युद्ध क्षेत्र · चकमा दें, शील्ड लगाएं और हमला करें',
    },
    description: {
      en: 'Step into an animated 3D cyber colosseum! Jump over shockwaves, raise your firewall shield to reflect attacks, and blast Trojans, Spyware, and the Ransomware Boss.',
      kn: '3D ಸೈಬರ್ ರಂಗದಲ್ಲಿ ಟ್ರೋಜನ್ ಮತ್ತು ರಾನ್ಸಮ್‌ವೇರ್ ಬಾಸ್ ವಿರುದ್ಧ ಹೋರಾಡಿ.',
      hi: '3D साइबर अखाड़े में ट्रोजन, स्पाइवेयर और रैनसमवेयर बॉस से मुकाबला करें।',
    },
    skillsTaught: {
      en: ['Firewall Blocking', 'Malware Combat', 'Boss Defense'],
      kn: ['ಫೈರ್‌ವಾಲ್ ತಡೆ', 'ಮಾಲ್‌ವೇರ್ ಹೋರಾಟ', 'ಬಾಸ್ ರಕ್ಷಣೆ'],
      hi: ['फ़ायरवॉल रक्षा', 'मैलवेयर मुकाबला', 'बॉस डिफेंस'],
    },
    accentColorHex: 0xa855f7,
    accentGradient: 'from-purple-500/20 via-fuchsia-600/15 to-blue-600/20',
    borderClass: 'border-purple-400/35 hover:border-purple-300/80',
    ctaGradient: 'from-purple-500 via-fuchsia-600 to-blue-600',
    badgeTitle: {
      en: 'Antivirus Arena Champion',
      kn: 'ಆಂಟಿವೈರಸ್ ಅರೆನಾ ಚಾಂಪಿಯನ್',
      hi: 'एंटीवायरस एरीना चैंपियन',
    },
    stages: [
      {
        level: 1,
        difficulty: 'easy',
        label: 'Level 1',
        missionTitle: 'Trojan & Adware Outbreak',
        objectiveSummary:
          'Defeat 6 charging Adware & Trojan monsters and shatter 2 Malware Spawner Pods in the Blue Colosseum.',
        cyberTip:
          'Never install unverified .APK files or bundled software that hide Trojan payloads.',
      },
      {
        level: 2,
        difficulty: 'medium',
        label: 'Level 2',
        missionTitle: 'Spyware Swarm & Worm Surge',
        objectiveSummary:
          'Block incoming red Spyware bolts with your Shield and defeat 8 Stealth Spyware & Segmented Worms in the Violet Reactor.',
        cyberTip:
          'Review app camera, mic, and location permissions regularly to block hidden spyware.',
      },
      {
        level: 3,
        difficulty: 'hard',
        label: 'Level 3',
        missionTitle: 'Ransomware Overlord Showdown',
        objectiveSummary:
          'Jump over crimson shockwave rings, shield against lock-beam barrages, and defeat the giant Ransomware Overlord Boss!',
        cyberTip:
          'Never pay ransom demands—use verified decryption tools and clean system recovery.',
        isBossStage: true,
      },
      {
        level: 4,
        difficulty: 'hard',
        label: 'Level 4',
        missionTitle: 'Zero-Day Hydra Onslaught',
        objectiveSummary:
          'Shatter 2 Corrupting Pods, reflect Hydra plasma volleys with your Firewall Shield, and defeat the Twin Zero-Day Bosses!',
        cyberTip:
          'Keep operating systems and apps patched immediately to close zero-day security vulnerabilities.',
        isBossStage: true,
      },
    ],
  },
  {
    id: 'game-money-rescue',
    title: {
      en: 'Digital Money Rescue',
      kn: 'ಡಿಜಿಟಲ್ ಮನಿ ರೆಸ್ಕ್ಯೂ',
      hi: 'डिजिटल मनी रेस्क्यू',
    },
    subtitle: {
      en: '3D Virtual Bank & Plaza · Chase Thieves & Lock Wallets',
      kn: '3D ವರ್ಚುವಲ್ ಬ್ಯಾಂಕ್ · ಕಳ್ಳರನ್ನು ಹಿಡಿದು ನಾಣ್ಯ ರಕ್ಷಿಸಿ',
      hi: '3D वर्चुअल बैंक · चोरों का पीछा करें और वॉलेट बचाएं',
    },
    description: {
      en: 'Sprint and leap across moving vault platforms and sweeping security lasers inside a 3D financial metropolis. Stun fleeing digital thieves and secure compromised wallets.',
      kn: 'ಚಲಿಸುವ ವಾಲ್ಟ್ ಪ್ಲಾಟ್‌ಫಾರ್ಮ್‌ಗಳಲ್ಲಿ ಜಿಗಿದು ಡಿಜಿಟಲ್ ಕಳ್ಳರನ್ನು ಹಿಡಿಯಿರಿ.',
      hi: 'चलते हुए वॉल्ट प्लेटफॉर्म पर कूदें, डिजिटल चोरों को रोकें और चुराए गए सिक्के वापस पाएं।',
    },
    skillsTaught: {
      en: ['UPI & Wallet Safety', 'Fraud Interception', 'Precision Timing'],
      kn: ['UPI ಮತ್ತು ವ್ಯಾಲೆಟ್ ಸುರಕ್ಷತೆ', 'ವಂಚನೆ ತಡೆ', 'ಸಮಯ ಪ್ರಜ್ಞೆ'],
      hi: ['UPI व वॉलेट सुरक्षा', 'धोखाधड़ी रोकथाम', 'सटीक समय'],
    },
    accentColorHex: 0x3b82f6,
    accentGradient: 'from-blue-500/20 via-indigo-600/15 to-cyan-500/20',
    borderClass: 'border-blue-400/35 hover:border-blue-300/80',
    ctaGradient: 'from-blue-500 via-indigo-600 to-cyan-500',
    badgeTitle: {
      en: 'Vault Guardian Commander',
      kn: 'ವಾಲ್ಟ್ ರಕ್ಷಕ ಕಮಾಂಡರ್',
      hi: 'वॉल्ट गार्जियन कमांडर',
    },
    stages: [
      {
        level: 1,
        difficulty: 'easy',
        label: 'Level 1',
        missionTitle: 'Marketplace Pickpocket Chase',
        objectiveSummary:
          'Stun 3 Phishing Thieves across the Digital Market, collect 10 dropped Cyber Coins, and lock 2 Wallet Kiosks.',
        cyberTip:
          'You never enter a UPI PIN or scan a QR code to receive cashback or refunds.',
        timeLimitSec: 110,
      },
      {
        level: 2,
        difficulty: 'medium',
        label: 'Level 2',
        missionTitle: 'Moving Vault Platform Heist',
        objectiveSummary:
          'Traverse moving magnetic platforms & timed lasers, intercept 4 UPI-Skimmer Thieves, and lock 3 Vault Terminals.',
        cyberTip:
          'Enable transaction limits and biometric locks on all mobile banking and UPI wallets.',
        timeLimitSec: 125,
      },
      {
        level: 3,
        difficulty: 'hard',
        label: 'Level 3',
        missionTitle: 'Grand Vault Lockdown Run',
        objectiveSummary:
          'High-speed dual-tier chase: dodge sweeping lasers across narrow sky-bridges, catch 5 Turbo Thieves & lock 4 Fraud Nodes.',
        cyberTip:
          'Report unauthorized financial transactions immediately to Cybercrime Helpline 1930.',
        timeLimitSec: 140,
      },
      {
        level: 4,
        difficulty: 'hard',
        label: 'Level 4',
        missionTitle: 'Apex Treasury Reserve',
        objectiveSummary:
          'Three-tier vault gauntlet: ride dual elevators to the Apex Treasury, catch 6 Thieves, collect 14 Coins & lock 5 Fraud Terminals.',
        cyberTip:
          'Never share OTPs or remote screen-sharing codes with anyone claiming to be bank support.',
        timeLimitSec: 155,
      },
    ],
  },
  {
    id: 'game-data-core',
    title: {
      en: 'Data Core Mission',
      kn: 'ಡೇಟಾ ಕೋರ್ ಮಿಷನ್',
      hi: 'डेटा कोर मिशन',
    },
    subtitle: {
      en: '3D Cyber Starfighter · Fly, Blast & Safeguard Orbit',
      kn: '3D ಸೈಬರ್ ಸ್ಪೇಸ್‌ಶಿಪ್ · ಹಾರಿ, ಶೂಟ್ ಮಾಡಿ ಮತ್ತು ರಕ್ಷಿಸಿ',
      hi: '3D स्पेस एडवेंचर · उड़ान भरें, नष्ट करें और डेटा बचाएं',
    },
    description: {
      en: 'Pilot an armed 3D Cyber Starfighter across glowing planets and hyper-tunnels! Steer, boost, collect safe data crystals, blast infected malware cubes, and defeat the Data Core Boss.',
      kn: '3D ಸ್ಟಾರ್‌ಫೈಟರ್ ಹಾರಿಸಿ ಸುರಕ್ಷಿತ ಡೇಟಾ ಹರಳುಗಳನ್ನು ಸಂಗ್ರಹಿಸಿ ಮತ್ತು ಬಾಸ್ ಸೋಲಿಸಿ.',
      hi: '3D साइबर स्टारफाइटर उड़ाएं, सुरक्षित डेटा क्रिस्टल इकट्ठा करें और स्पेस बॉस को हराएं।',
    },
    skillsTaught: {
      en: ['3D Flight Control', 'Data Integrity', 'Threat Destruction'],
      kn: ['3D ಫ್ಲೈಟ್ ನಿಯಂತ್ರಣ', 'ಡೇಟಾ ಸುರಕ್ಷತೆ', 'ಬೆದರಿಕೆ ನಾಶ'],
      hi: ['3D उड़ान नियंत्रण', 'डेटा अखंडता', 'खतरा विनाश'],
    },
    accentColorHex: 0x38bdf8,
    accentGradient: 'from-sky-500/20 via-blue-600/15 to-violet-600/20',
    borderClass: 'border-sky-400/35 hover:border-sky-300/80',
    ctaGradient: 'from-sky-500 via-blue-600 to-violet-600',
    badgeTitle: {
      en: 'Galactic Data Commander',
      kn: 'ಗ್ಯಾಲಕ್ಸಿ ಡೇಟಾ ಕಮಾಂಡರ್',
      hi: 'गैलेक्टिक डेटा कमांडर',
    },
    stages: [
      {
        level: 1,
        difficulty: 'easy',
        label: 'Level 1',
        missionTitle: 'Outer Orbit Crystal Harvest',
        objectiveSummary:
          'Fly past the Cyan Cyber Planet, pass through 3 Warp Rings, collect 8 Safe Data Crystals, and blast 5 Corrupted Cubes.',
        cyberTip:
          'Verify file hashes and TLS encryption before trusting downloaded datasets.',
      },
      {
        level: 2,
        difficulty: 'medium',
        label: 'Level 2',
        missionTitle: 'Hyper-Tunnel Gauntlet',
        objectiveSummary:
          'Boost through the Neon Space Warp Tunnel, clear 5 Checkpoint Gates, collect 10 Encrypted Crystals, and destroy 10 Infected Asteroids.',
        cyberTip:
          'Encrypted tunnels (VPN / HTTPS) keep data packets intact across hostile networks.',
      },
      {
        level: 3,
        difficulty: 'hard',
        label: 'Level 3',
        missionTitle: 'Corrupted Core Leviathan',
        objectiveSummary:
          'Engage the colossal Data Core Leviathan! Destroy 4 Orbiting Shield Pylons, dodge plasma volleys, and shatter the Core.',
        cyberTip:
          'Zero-trust defense isolates compromised nodes before they corrupt the entire network.',
        isBossStage: true,
      },
      {
        level: 4,
        difficulty: 'hard',
        label: 'Level 4',
        missionTitle: 'Deep Space Omega Core',
        objectiveSummary:
          'Shatter 6 Orbiting Omega Pylons, clear orbital escorts, and destroy the Armored Omega Leviathan Core!',
        cyberTip:
          'End-to-end encryption and multi-region backups protect critical data even under sustained cyber attack.',
        isBossStage: true,
      },
    ],
  },
];

const PROCEDURAL_TIPS = [
  'Rotate high-value passwords periodically and never reuse credentials across financial accounts.',
  'Hardware security keys and authenticator apps defeat SMS SIM-swapping attacks.',
  'Segment guest IoT devices from primary computers to stop lateral malware movement.',
  'Verify sender domains character-by-character before trusting urgent wire or login requests.',
  'Least-privilege permissions limit the blast radius if any single application is compromised.',
  'Inspect URLs closely—lookalike homograph domains often swap characters like 0 for O.',
  'Automated encrypted backups ensure instant recovery from even aggressive ransomware.',
];

const PROCEDURAL_ZONE_TITLES: Record<CyberGamePageId, string[]> = {
  'game-cyber-world': [
    'Neon Grid District',
    'Quantum Skybridge Sector',
    'Cyberport Relay Hub',
    'Firewall Overpass',
    'Zero-Trust Plaza',
  ],
  'game-malware-arena': [
    'Botnet Swarm Gauntlet',
    'Kernel Breach Colosseum',
    'Polymorphic Overlord',
    'Rootkit Reactor Raid',
    'Zero-Day Titan Arena',
  ],
  'game-money-rescue': [
    'Hyper-Vault Express',
    'Ledger Citadel Crossing',
    'Quantum Treasury Chase',
    'Crypto Clearing Skyway',
    'Reserve Core Lockdown',
  ],
  'game-data-core': [
    'Nebula Packet Run',
    'Deep-Space Firewall Trench',
    'Hyper-Core Leviathan',
    'Orbital Encryption Belt',
    'Singularity Sentinel Sector',
  ],
};

export function getStageMissionSpec(
  gameId: CyberGamePageId,
  level: number,
  difficulty: GameDifficulty = 'medium'
): StageMissionSpec {
  const safeLevel = Math.max(1, Math.min(MAX_SAFE_LEVEL, Math.round(level)));
  const meta = CYBER_GAMES_CATALOG.find((g) => g.id === gameId) || CYBER_GAMES_CATALOG[0];
  const diffCfg = DIFFICULTY_CONFIGS[difficulty];
  const baseStage = meta.stages.find((s) => s.level === safeLevel);

  if (baseStage) {
    return {
      ...baseStage,
      difficulty,
      timeLimitSec: baseStage.timeLimitSec
        ? Math.max(60, Math.round(baseStage.timeLimitSec * diffCfg.timeBonusMult))
        : undefined,
    };
  }

  const tierIdx = (safeLevel - 5) % PROCEDURAL_ZONE_TITLES[gameId].length;
  const cycleNum = Math.floor((safeLevel - 5) / PROCEDURAL_ZONE_TITLES[gameId].length) + 2;
  const zoneName = `${PROCEDURAL_ZONE_TITLES[gameId][tierIdx]} MK-${cycleNum}`;
  const tip = PROCEDURAL_TIPS[(safeLevel + gameId.length) % PROCEDURAL_TIPS.length];

  if (gameId === 'game-cyber-world') {
    const keys = Math.min(10, 4 + Math.floor((safeLevel - 2) / 2));
    const victims = Math.min(6, 2 + Math.floor((safeLevel - 1) / 3));
    const terminals = Math.min(6, 3 + Math.floor((safeLevel - 2) / 2));
    const drones = Math.min(14, 5 + Math.floor((safeLevel - 2) * 1.2));
    const baseTime = Math.min(260, 155 + (safeLevel - 4) * 10);
    return {
      level: safeLevel,
      difficulty,
      label: `Level ${safeLevel}`,
      missionTitle: zoneName,
      objectiveSummary: `Dynamic Sector: Recover ${keys} Security Keys, rescue ${victims} Citizens, repair ${terminals} Relay Terminals & evade ${drones} Turbo Drones.`,
      cyberTip: tip,
      timeLimitSec: Math.max(85, Math.round(baseTime * diffCfg.timeBonusMult)),
      isProcedural: true,
    };
  }

  if (gameId === 'game-malware-arena') {
    const isBossStage = safeLevel % 2 === 0 || safeLevel % 3 === 0;
    const bossCount = safeLevel >= 9 ? 2 : 1;
    const escorts = Math.min(12, 4 + Math.floor((safeLevel - 3) * 1.1));
    return {
      level: safeLevel,
      difficulty,
      label: `Level ${safeLevel}`,
      missionTitle: isBossStage ? `${zoneName} Boss` : zoneName,
      objectiveSummary: isBossStage
        ? `Defeat ${bossCount} Overclocked Boss${bossCount > 1 ? 'es' : ''}, clear ${escorts} Malware escorts, and jump shockwave rings!`
        : `Survive the endless wave: destroy ${escorts} Elite Trojans, Spyware & Worms + Malware Pods!`,
      cyberTip: tip,
      isProcedural: true,
      isBossStage,
    };
  }

  if (gameId === 'game-money-rescue') {
    const thieves = Math.min(10, 5 + Math.floor((safeLevel - 2) / 2));
    const kiosks = Math.min(7, 3 + Math.floor((safeLevel - 2) / 2));
    const coins = Math.min(24, 12 + (safeLevel - 4) * 2);
    const baseTime = Math.min(230, 145 + (safeLevel - 4) * 10);
    return {
      level: safeLevel,
      difficulty,
      label: `Level ${safeLevel}`,
      missionTitle: zoneName,
      objectiveSummary: `Multi-tier Vault Raid: Catch ${thieves} Thieves, recover ${coins} Cyber Coins & lock ${kiosks} Fraud Nodes across moving decks.`,
      cyberTip: tip,
      timeLimitSec: Math.max(80, Math.round(baseTime * diffCfg.timeBonusMult)),
      isProcedural: true,
    };
  }

  // game-data-core
  const isBossStage = safeLevel % 2 === 1;
  if (isBossStage) {
    const pylons = Math.min(10, 5 + Math.floor((safeLevel - 3) / 2));
    return {
      level: safeLevel,
      difficulty,
      label: `Level ${safeLevel}`,
      missionTitle: `${zoneName} Leviathan`,
      objectiveSummary: `Shatter ${pylons} Orbiting Shield Pylons, dodge plasma volleys & destroy the High-Tier Leviathan Core!`,
      cyberTip: tip,
      isProcedural: true,
      isBossStage: true,
    };
  }

  const gates = Math.min(10, 5 + Math.floor((safeLevel - 2) / 2));
  const cubes = Math.min(18, 9 + Math.floor((safeLevel - 3) * 1.5));
  return {
    level: safeLevel,
    difficulty,
    label: `Level ${safeLevel}`,
    missionTitle: zoneName,
    objectiveSummary: `Hyper-Tunnel Run: Pass ${gates} Warp Gates, harvest ${gates * 2} Safe Crystals & blast ${cubes} Infected Asteroids!`,
    cyberTip: tip,
    isProcedural: true,
    isBossStage: false,
  };
}

function computeAggregateTotals(
  games: Record<CyberGamePageId, SingleGameProgress>
): { points: number; coins: number; completedTotal: number; highestLevel: number; hardWins: number; threeStarCount: number } {
  let points = 0;
  let coins = 0;
  let completedTotal = 0;
  let highestLevel = 1;
  let hardWins = 0;
  let threeStarCount = 0;

  for (const g of Object.values(games) as SingleGameProgress[]) {
    const levelScoresSum = Object.values(g.levelScores || {}).reduce(
      (acc, s) => acc + (Number.isFinite(s) ? s : 0),
      0
    );
    const starsList = Object.values(g.levelStars || {});
    const starsSum = starsList.reduce((acc, st) => acc + (Number.isFinite(st) ? st : 0), 0);
    threeStarCount += starsList.filter((st) => st >= 3).length;

    const gamePoints = Math.max(g.totalPoints || 0, g.bestScore || 0, levelScoresSum);
    points += gamePoints;
    coins += Math.max(starsSum * 30, g.completedLevels.length * 40);
    completedTotal += g.completedLevels.length;
    highestLevel = Math.max(highestLevel, g.highestUnlockedLevel || 1);
    hardWins += g.hardWins || 0;
  }
  return { points, coins, completedTotal, highestLevel, hardWins, threeStarCount };
}

export function evaluateBadges(state: CyberGamesSaveState): string[] {
  const earned = new Set<string>(state.badges || []);
  const totals = computeAggregateTotals(state.games);
  const allGames = Object.values(state.games);
  const gamesWithWins = allGames.filter((g) => g.completedLevels.length > 0).length;
  const maxUnlockedAny = Math.max(...allGames.map((g) => g.highestUnlockedLevel || 1));

  if (totals.completedTotal >= 1) earned.add('first-victory');
  if (maxUnlockedAny >= 5) earned.add('level-5-explorer');
  if (maxUnlockedAny >= 10) earned.add('level-10-master');
  if (gamesWithWins >= 4) earned.add('all-games-defender');
  if (state.bestStreak >= 3) earned.add('streak-3');
  if (state.bestStreak >= 5) earned.add('streak-5');
  if (totals.hardWins >= 1) earned.add('hard-mode-victor');
  if (totals.hardWins >= 5) earned.add('hard-master-5');
  if (totals.points >= 5000) earned.add('score-5000');
  if (totals.points >= 15000) earned.add('score-15000');

  return Array.from(earned).slice(0, 30);
}

const emptyGamesRecord = (): Record<CyberGamePageId, SingleGameProgress> => ({
  'game-cyber-world': createEmptySingleProgress(),
  'game-malware-arena': createEmptySingleProgress(),
  'game-money-rescue': createEmptySingleProgress(),
  'game-data-core': createEmptySingleProgress(),
});

function sanitizeSingleProgress(entry?: Partial<SingleGameProgress> | null): SingleGameProgress {
  const completedLevels = Array.isArray(entry?.completedLevels)
    ? Array.from(
        new Set(
          entry.completedLevels.filter(
            (n): n is number =>
              typeof n === 'number' && Number.isFinite(n) && n >= 1 && n <= MAX_SAFE_LEVEL
          )
        )
      ).sort((a, b) => a - b)
    : [];

  const maxCompleted = completedLevels.length > 0 ? Math.max(...completedLevels) : 0;
  const derivedUnlocked = Math.min(MAX_SAFE_LEVEL, maxCompleted + 1);
  const storedUnlocked =
    typeof entry?.highestUnlockedLevel === 'number' && entry.highestUnlockedLevel >= 1
      ? Math.min(MAX_SAFE_LEVEL, Math.round(entry.highestUnlockedLevel))
      : 1;

  // Enforce sequential completion invariant without relocking any previously completed levels
  const normalizedCompleted =
    storedUnlocked > completedLevels.length + 1
      ? Array.from(
          new Set([
            ...completedLevels,
            ...Array.from({ length: storedUnlocked - 1 }, (_, i) => i + 1),
          ])
        ).sort((a, b) => a - b)
      : completedLevels;

  const highestUnlockedLevel = Math.min(
    MAX_SAFE_LEVEL,
    normalizedCompleted.length + 1,
    Math.max(storedUnlocked, derivedUnlocked)
  );

  const levelScores: Record<number, number> = {};
  const levelStars: Record<number, number> = {};
  if (entry?.levelScores) {
    for (const [k, rawScore] of Object.entries(entry.levelScores)) {
      const lvl = Math.round(Number(k));
      if (lvl >= 1 && lvl <= MAX_SAFE_LEVEL && typeof rawScore === 'number' && rawScore > 0) {
        levelScores[lvl] = Math.round(rawScore);
      }
    }
  }
  if (entry?.levelStars) {
    for (const [k, rawStar] of Object.entries(entry.levelStars)) {
      const lvl = Math.round(Number(k));
      if (lvl >= 1 && lvl <= MAX_SAFE_LEVEL && typeof rawStar === 'number' && rawStar > 0) {
        levelStars[lvl] = Math.min(3, Math.max(0, Math.round(rawStar)));
      }
    }
  }

  const levelScoresSum = Object.values(levelScores).reduce((a, b) => a + b, 0);
  const bestScore =
    typeof entry?.bestScore === 'number' && Number.isFinite(entry.bestScore)
      ? Math.max(0, Math.round(entry.bestScore))
      : 0;
  const totalPoints =
    typeof entry?.totalPoints === 'number' && Number.isFinite(entry.totalPoints)
      ? Math.max(bestScore, levelScoresSum, Math.round(entry.totalPoints))
      : Math.max(bestScore, levelScoresSum);

  return {
    bestScore,
    totalPoints,
    completedLevels: normalizedCompleted,
    highestUnlockedLevel,
    levelScores,
    levelStars,
    easyWins: Math.max(0, Math.round(Number(entry?.easyWins) || 0)),
    mediumWins: Math.max(0, Math.round(Number(entry?.mediumWins) || 0)),
    hardWins: Math.max(0, Math.round(Number(entry?.hardWins) || 0)),
    lastPlayedAt:
      typeof entry?.lastPlayedAt === 'number' && Number.isFinite(entry.lastPlayedAt)
        ? Math.max(0, Math.round(entry.lastPlayedAt))
        : 0,
  };
}

function mergeTwoProgressRecords(
  a?: Partial<SingleGameProgress> | null,
  b?: Partial<SingleGameProgress> | null
): SingleGameProgress {
  const sa = sanitizeSingleProgress(a);
  const sb = sanitizeSingleProgress(b);
  const completedLevels = Array.from(
    new Set([...sa.completedLevels, ...sb.completedLevels])
  ).sort((x, y) => x - y);

  const levelScores: Record<number, number> = { ...sa.levelScores };
  for (const [k, v] of Object.entries(sb.levelScores)) {
    const lvl = Number(k);
    levelScores[lvl] = Math.max(levelScores[lvl] ?? 0, v);
  }
  const levelStars: Record<number, number> = { ...sa.levelStars };
  for (const [k, v] of Object.entries(sb.levelStars)) {
    const lvl = Number(k);
    levelStars[lvl] = Math.max(levelStars[lvl] ?? 0, v);
  }

  const maxCompleted = completedLevels.length > 0 ? Math.max(...completedLevels) : 0;
  const highestUnlockedLevel = Math.min(
    MAX_SAFE_LEVEL,
    completedLevels.length + 1,
    Math.max(sa.highestUnlockedLevel, sb.highestUnlockedLevel, maxCompleted + 1)
  );

  return {
    bestScore: Math.max(sa.bestScore, sb.bestScore),
    totalPoints: Math.max(sa.totalPoints, sb.totalPoints),
    completedLevels,
    highestUnlockedLevel,
    levelScores,
    levelStars,
    easyWins: Math.max(sa.easyWins, sb.easyWins),
    mediumWins: Math.max(sa.mediumWins, sb.mediumWins),
    hardWins: Math.max(sa.hardWins, sb.hardWins),
    lastPlayedAt: Math.max(sa.lastPlayedAt, sb.lastPlayedAt),
  };
}

export function loadGamesProgress(uid?: string | null): CyberGamesSaveState {
  try {
    let raw = localStorage.getItem(getStorageKey(uid));
    if (!raw) {
      // Seamless migration from v2 local storage if present
      raw = localStorage.getItem(getLegacyStorageKey(uid));
    }
    if (!raw) {
      return {
        muted: false,
        selectedDifficulty: 'medium',
        totalPoints: 0,
        totalCoins: 0,
        currentStreak: 0,
        bestStreak: 0,
        badges: [],
        games: emptyGamesRecord(),
      };
    }
    const parsed = JSON.parse(raw) as Partial<CyberGamesSaveState>;
    const games: Record<CyberGamePageId, SingleGameProgress> = {
      'game-cyber-world': sanitizeSingleProgress(parsed.games?.['game-cyber-world']),
      'game-malware-arena': sanitizeSingleProgress(parsed.games?.['game-malware-arena']),
      'game-money-rescue': sanitizeSingleProgress(parsed.games?.['game-money-rescue']),
      'game-data-core': sanitizeSingleProgress(parsed.games?.['game-data-core']),
    };
    const totals = computeAggregateTotals(games);
    const difficulty: GameDifficulty =
      parsed.selectedDifficulty === 'easy' ||
      parsed.selectedDifficulty === 'medium' ||
      parsed.selectedDifficulty === 'hard'
        ? parsed.selectedDifficulty
        : 'medium';

    const state: CyberGamesSaveState = {
      muted: Boolean(parsed.muted),
      selectedDifficulty: difficulty,
      totalPoints: totals.points,
      totalCoins: totals.coins,
      currentStreak: Math.max(0, Math.round(Number(parsed.currentStreak) || 0)),
      bestStreak: Math.max(
        Math.round(Number(parsed.currentStreak) || 0),
        Math.round(Number(parsed.bestStreak) || 0)
      ),
      badges: Array.isArray(parsed.badges) ? parsed.badges.filter((x) => typeof x === 'string') : [],
      games,
    };
    state.badges = evaluateBadges(state);
    return state;
  } catch {
    return {
      muted: false,
      selectedDifficulty: 'medium',
      totalPoints: 0,
      totalCoins: 0,
      currentStreak: 0,
      bestStreak: 0,
      badges: [],
      games: emptyGamesRecord(),
    };
  }
}

export function saveGamesState(state: CyberGamesSaveState, uid?: string | null): void {
  try {
    localStorage.setItem(getStorageKey(uid), JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

function emitProgressUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(GAMES_PROGRESS_EVENT));
  }
}

export async function syncGamesProgressFromCloud(
  uid?: string | null
): Promise<CyberGamesSaveState> {
  const local = loadGamesProgress(uid);
  if (!uid || uid.startsWith('local-')) {
    return local;
  }

  try {
    const cloudMap = await loadAllGameProgressFromDb(uid);
    const mergedGames: Record<CyberGamePageId, SingleGameProgress> = {
      'game-cyber-world': mergeTwoProgressRecords(
        local.games['game-cyber-world'],
        cloudMap['game-cyber-world']
      ),
      'game-malware-arena': mergeTwoProgressRecords(
        local.games['game-malware-arena'],
        cloudMap['game-malware-arena']
      ),
      'game-money-rescue': mergeTwoProgressRecords(
        local.games['game-money-rescue'],
        cloudMap['game-money-rescue']
      ),
      'game-data-core': mergeTwoProgressRecords(
        local.games['game-data-core'],
        cloudMap['game-data-core']
      ),
    };

    const cloudBadges = new Set<string>(local.badges);
    let cloudBestStreak = local.bestStreak;
    let cloudCurStreak = local.currentStreak;
    for (const c of Object.values(cloudMap)) {
      if (!c) continue;
      if (Array.isArray(c.badges)) c.badges.forEach((b) => cloudBadges.add(b));
      if (typeof c.bestStreak === 'number') cloudBestStreak = Math.max(cloudBestStreak, c.bestStreak);
      if (typeof c.currentStreak === 'number') cloudCurStreak = Math.max(cloudCurStreak, c.currentStreak);
    }

    const totals = computeAggregateTotals(mergedGames);
    const mergedState: CyberGamesSaveState = {
      muted: local.muted,
      selectedDifficulty: local.selectedDifficulty,
      totalPoints: totals.points,
      totalCoins: totals.coins,
      currentStreak: cloudCurStreak,
      bestStreak: Math.max(cloudBestStreak, cloudCurStreak),
      badges: Array.from(cloudBadges),
      games: mergedGames,
    };
    mergedState.badges = evaluateBadges(mergedState);

    saveGamesState(mergedState, uid);
    emitProgressUpdated();
    return mergedState;
  } catch (err) {
    console.error('Failed to sync game progress from cloud:', err);
    return local;
  }
}

export function setSelectedDifficultyPref(
  difficulty: GameDifficulty,
  uid?: string | null
): CyberGamesSaveState {
  const current = loadGamesProgress(uid);
  const next: CyberGamesSaveState = { ...current, selectedDifficulty: difficulty };
  saveGamesState(next, uid);
  emitProgressUpdated();
  return next;
}

export function syncCurrentPlayerToLeaderboard(
  uid?: string | null,
  displayName?: string | null
): void {
  if (!uid || uid.startsWith('local-')) return;
  const state = loadGamesProgress(uid);
  const totals = computeAggregateTotals(state.games);
  if (totals.completedTotal <= 0 && totals.points <= 0) return;

  void upsertLeaderboardEntry(uid, {
    displayName: displayName?.trim() || 'Cyber Guardian',
    totalScore: totals.points,
    levelsCompleted: totals.completedTotal,
    highestLevel: totals.highestLevel,
    bestStreak: state.bestStreak,
    hardWins: totals.hardWins,
    badges: state.badges,
  }).catch((err) => {
    console.error('Failed to sync leaderboard entry:', err);
  });
}

export interface LevelCompletionResult {
  state: CyberGamesSaveState;
  newlyUnlockedBadges: AchievementBadgeDef[];
  finalScore: number;
}

export function recordLevelCompletion(
  gameId: CyberGamePageId,
  levelNumber: number,
  rawLevelScore: number,
  starsEarned: number = 3,
  difficulty: GameDifficulty = 'medium',
  uid?: string | null,
  displayName?: string | null
): LevelCompletionResult {
  const current = loadGamesProgress(uid);
  const prevGame = current.games[gameId] || createEmptySingleProgress();
  const prevBadges = new Set(current.badges);

  const mult = DIFFICULTY_CONFIGS[difficulty].scoreMultiplier;
  const finalScore = Math.max(0, Math.round(rawLevelScore * mult));
  const numericStars = Math.min(3, Math.max(1, Math.round(starsEarned)));

  const updatedLevelScores = {
    ...prevGame.levelScores,
    [levelNumber]: Math.max(prevGame.levelScores[levelNumber] ?? 0, finalScore),
  };
  const updatedLevelStars = {
    ...prevGame.levelStars,
    [levelNumber]: Math.max(prevGame.levelStars[levelNumber] ?? 0, numericStars),
  };

  const completedLevels = prevGame.completedLevels.includes(levelNumber)
    ? prevGame.completedLevels
    : [...prevGame.completedLevels, levelNumber].sort((a, b) => a - b);

  const sumLevels = Object.values(updatedLevelScores).reduce((a, b) => a + b, 0);
  const isFirstClearOfLevel = !prevGame.completedLevels.includes(levelNumber);
  const nextTotalPoints = Math.max(
    prevGame.totalPoints + (isFirstClearOfLevel ? finalScore : Math.round(finalScore * 0.25)),
    sumLevels,
    finalScore
  );

  const nextGame: SingleGameProgress = {
    bestScore: Math.max(prevGame.bestScore, sumLevels, finalScore),
    totalPoints: nextTotalPoints,
    completedLevels,
    // Permanent sequential level unlock: never relock previously unlocked levels!
    highestUnlockedLevel: Math.min(
      MAX_SAFE_LEVEL,
      completedLevels.length + 1,
      Math.max(prevGame.highestUnlockedLevel, levelNumber + 1)
    ),
    levelScores: updatedLevelScores,
    levelStars: updatedLevelStars,
    easyWins: prevGame.easyWins + (difficulty === 'easy' ? 1 : 0),
    mediumWins: prevGame.mediumWins + (difficulty === 'medium' ? 1 : 0),
    hardWins: prevGame.hardWins + (difficulty === 'hard' ? 1 : 0),
    lastPlayedAt: Date.now(),
  };

  const nextGames: Record<CyberGamePageId, SingleGameProgress> = {
    ...current.games,
    [gameId]: nextGame,
  };

  const nextStreak = current.currentStreak + 1;
  const nextBestStreak = Math.max(current.bestStreak, nextStreak);
  const totals = computeAggregateTotals(nextGames);

  const nextState: CyberGamesSaveState = {
    ...current,
    selectedDifficulty: difficulty,
    games: nextGames,
    totalPoints: totals.points,
    totalCoins: totals.coins,
    currentStreak: nextStreak,
    bestStreak: nextBestStreak,
    badges: current.badges,
  };
  nextState.badges = evaluateBadges(nextState);

  const newlyUnlockedBadges = ACHIEVEMENT_BADGES.filter(
    (b) => nextState.badges.includes(b.id) && !prevBadges.has(b.id)
  );

  saveGamesState(nextState, uid);
  emitProgressUpdated();

  if (uid && !uid.startsWith('local-')) {
    void saveGameProgressToDb(uid, gameId, {
      ...nextGame,
      levelsCompleted: nextGame.completedLevels.length,
      currentStreak: nextState.currentStreak,
      bestStreak: nextState.bestStreak,
      badges: nextState.badges,
    }).catch((err) => {
      console.error('Failed to persist game level progress to Firestore:', err);
    });

    void upsertLeaderboardEntry(uid, {
      displayName: displayName?.trim() || 'Cyber Guardian',
      totalScore: totals.points,
      levelsCompleted: totals.completedTotal,
      highestLevel: totals.highestLevel,
      bestStreak: nextState.bestStreak,
      hardWins: totals.hardWins,
      badges: nextState.badges,
    }).catch((err) => {
      console.error('Failed to update leaderboard in Firestore:', err);
    });
  }

  return { state: nextState, newlyUnlockedBadges, finalScore };
}

export function recordLevelAttemptDefeat(
  gameId: CyberGamePageId,
  uid?: string | null
): CyberGamesSaveState {
  const current = loadGamesProgress(uid);
  const nextState: CyberGamesSaveState = {
    ...current,
    currentStreak: 0,
  };
  saveGamesState(nextState, uid);
  emitProgressUpdated();

  if (uid && !uid.startsWith('local-')) {
    const g = nextState.games[gameId];
    if (g) {
      void saveGameProgressToDb(uid, gameId, {
        ...g,
        levelsCompleted: g.completedLevels.length,
        currentStreak: 0,
        bestStreak: nextState.bestStreak,
        badges: nextState.badges,
      }).catch(() => {});
    }
  }
  return nextState;
}

export function toggleGamesMuted(uid?: string | null): CyberGamesSaveState {
  const current = loadGamesProgress(uid);
  const next = { ...current, muted: !current.muted };
  saveGamesState(next, uid);
  return next;
}

export function resetAllGamesProgress(uid?: string | null): CyberGamesSaveState {
  const current = loadGamesProgress(uid);
  const fresh: CyberGamesSaveState = {
    muted: current.muted,
    selectedDifficulty: current.selectedDifficulty,
    totalPoints: 0,
    totalCoins: 0,
    currentStreak: 0,
    bestStreak: 0,
    badges: [],
    games: emptyGamesRecord(),
  };
  saveGamesState(fresh, uid);
  emitProgressUpdated();
  return fresh;
}

const pendingLaunchConfigs: Partial<
  Record<CyberGamePageId, { level: number; difficulty?: GameDifficulty }>
> = {};

export function setPendingGameLevel(
  gameId: CyberGamePageId,
  level: CyberLevelNumber,
  difficulty?: GameDifficulty
): void {
  pendingLaunchConfigs[gameId] = { level, difficulty };
}

export function consumePendingGameConfig(
  gameId: CyberGamePageId,
  highestUnlocked: number,
  defaultDifficulty: GameDifficulty = 'medium'
): { level: number; difficulty: GameDifficulty } {
  const requested = pendingLaunchConfigs[gameId];
  delete pendingLaunchConfigs[gameId];
  const level =
    requested &&
    requested.level >= 1 &&
    requested.level <= MAX_SAFE_LEVEL &&
    requested.level <= highestUnlocked
      ? requested.level
      : Math.max(1, highestUnlocked);
  return {
    level,
    difficulty: requested?.difficulty || defaultDifficulty,
  };
}

export function consumePendingGameLevel(
  gameId: CyberGamePageId,
  highestUnlocked: number
): CyberLevelNumber {
  return consumePendingGameConfig(gameId, highestUnlocked).level;
}
