import thumbScreenShareImg from '../../assets/images/thumb_screen_share_fraud_1796052786278.jpg';
import thumbUpiQrImg from '../../assets/images/thumb_upi_qr_trap_1796052786614.jpg';
import thumbDeepfakeVoiceImg from '../../assets/images/thumb_deepfake_voice_1796052786938.jpg';
import thumbDigitalArrestImg from '../../assets/images/thumb_digital_arrest_1796052787339.jpg';
import thumbPhishingLensImg from '../../assets/images/thumb_phishing_lens_1796052788964.jpg';
import thumbShoppingFlashImg from '../../assets/images/thumb_shopping_flash_1796052789623.jpg';

export type VideoPatternStyle =
  | 'circuit'
  | 'matrix'
  | 'radar'
  | 'diagonal-stripes'
  | 'blueprint'
  | 'soundwave'
  | 'candlestick'
  | 'hex-mesh'
  | 'dots'
  | 'broadcast';

export type VideoStoryEngine =
  | 'remote-mirror'
  | 'qr-flow'
  | 'vault-telecom'
  | 'browser-xray'
  | 'task-pyramid'
  | 'social-mirror'
  | 'flash-parcel'
  | 'voice-waveform'
  | 'video-courtroom'
  | 'arcade-hud'
  | 'crypto-chart'
  | 'domino-vault';

export interface VideoVisualTheme {
  guideId: string;
  bgStart: string;
  bgMid: string;
  bgEnd: string;
  primary: string;
  secondary: string;
  highlight: string;
  pattern: VideoPatternStyle;
  engine: VideoStoryEngine;
  imageSrc?: string;
  variantTag: 'bank' | 'upi' | 'otp' | 'phish' | 'job' | 'social' | 'helpline' | 'shop' | 'deepfake' | 'arrest' | 'gaming' | 'insta' | 'telegram' | 'whatsapp' | 'sim' | 'apk' | 'wifi' | 'crypto' | 'loan' | 'rental' | 'olx' | 'youtube' | 'password' | 'ransomware';
}

export const VIDEO_VISUAL_THEMES: Record<string, VideoVisualTheme> = {
  'guide-banking-fraud': {
    guideId: 'guide-banking-fraud',
    bgStart: '#041C24',
    bgMid: '#0A3342',
    bgEnd: '#061523',
    primary: '#14B8A6',
    secondary: '#38BDF8',
    highlight: '#5EEAD4',
    pattern: 'circuit',
    engine: 'remote-mirror',
    imageSrc: thumbScreenShareImg,
    variantTag: 'bank',
  },
  'guide-upi-scams': {
    guideId: 'guide-upi-scams',
    bgStart: '#06132F',
    bgMid: '#0D295E',
    bgEnd: '#041A2E',
    primary: '#06B6D4',
    secondary: '#3B82F6',
    highlight: '#FACC15',
    pattern: 'matrix',
    engine: 'qr-flow',
    imageSrc: thumbUpiQrImg,
    variantTag: 'upi',
  },
  'guide-otp-fraud': {
    guideId: 'guide-otp-fraud',
    bgStart: '#1F1105',
    bgMid: '#451E08',
    bgEnd: '#140C07',
    primary: '#F97316',
    secondary: '#F59E0B',
    highlight: '#FDE047',
    pattern: 'radar',
    engine: 'vault-telecom',
    variantTag: 'otp',
  },
  'guide-phishing-attacks': {
    guideId: 'guide-phishing-attacks',
    bgStart: '#140D2E',
    bgMid: '#2B1859',
    bgEnd: '#0C122B',
    primary: '#8B5CF6',
    secondary: '#38BDF8',
    highlight: '#C4B5FD',
    pattern: 'hex-mesh',
    engine: 'browser-xray',
    imageSrc: thumbPhishingLensImg,
    variantTag: 'phish',
  },
  'guide-fake-jobs': {
    guideId: 'guide-fake-jobs',
    bgStart: '#081833',
    bgMid: '#123163',
    bgEnd: '#071124',
    primary: '#3B82F6',
    secondary: '#0EA5E9',
    highlight: '#93C5FD',
    pattern: 'diagonal-stripes',
    engine: 'task-pyramid',
    variantTag: 'job',
  },
  'guide-social-media': {
    guideId: 'guide-social-media',
    bgStart: '#2B0922',
    bgMid: '#521142',
    bgEnd: '#190929',
    primary: '#EC4899',
    secondary: '#A855F7',
    highlight: '#F9A8D4',
    pattern: 'dots',
    engine: 'social-mirror',
    variantTag: 'social',
  },
  'guide-fake-helplines': {
    guideId: 'guide-fake-helplines',
    bgStart: '#042419',
    bgMid: '#0A4732',
    bgEnd: '#061A1E',
    primary: '#10B981',
    secondary: '#14B8A6',
    highlight: '#6EE7B7',
    pattern: 'blueprint',
    engine: 'browser-xray',
    variantTag: 'helpline',
  },
  'guide-ecommerce-scams': {
    guideId: 'guide-ecommerce-scams',
    bgStart: '#241205',
    bgMid: '#4A2409',
    bgEnd: '#131624',
    primary: '#F59E0B',
    secondary: '#FB923C',
    highlight: '#FDE68A',
    pattern: 'diagonal-stripes',
    engine: 'flash-parcel',
    imageSrc: thumbShoppingFlashImg,
    variantTag: 'shop',
  },
  'video-ai-deepfake-voice': {
    guideId: 'video-ai-deepfake-voice',
    bgStart: '#160B36',
    bgMid: '#2D146B',
    bgEnd: '#071E36',
    primary: '#A855F7',
    secondary: '#22D3EE',
    highlight: '#E9D5FF',
    pattern: 'soundwave',
    engine: 'voice-waveform',
    imageSrc: thumbDeepfakeVoiceImg,
    variantTag: 'deepfake',
  },
  'video-digital-arrest': {
    guideId: 'video-digital-arrest',
    bgStart: '#290710',
    bgMid: '#590F1E',
    bgEnd: '#0B172E',
    primary: '#EF4444',
    secondary: '#0EA5E9',
    highlight: '#FBBF24',
    pattern: 'broadcast',
    engine: 'video-courtroom',
    imageSrc: thumbDigitalArrestImg,
    variantTag: 'arrest',
  },
  'video-gaming-rewards': {
    guideId: 'video-gaming-rewards',
    bgStart: '#0A102E',
    bgMid: '#1C1D54',
    bgEnd: '#09223B',
    primary: '#0EA5E9',
    secondary: '#8B5CF6',
    highlight: '#38BDF8',
    pattern: 'hex-mesh',
    engine: 'arcade-hud',
    variantTag: 'gaming',
  },
  'video-instagram-giveaway': {
    guideId: 'video-instagram-giveaway',
    bgStart: '#2E0A1E',
    bgMid: '#5E1339',
    bgEnd: '#2E180A',
    primary: '#F43F5E',
    secondary: '#FB923C',
    highlight: '#FDA4AF',
    pattern: 'dots',
    engine: 'social-mirror',
    variantTag: 'insta',
  },
  'video-telegram-task-scam': {
    guideId: 'video-telegram-task-scam',
    bgStart: '#061A2E',
    bgMid: '#0A3559',
    bgEnd: '#072429',
    primary: '#0284C7',
    secondary: '#2DD4BF',
    highlight: '#7DD3FC',
    pattern: 'circuit',
    engine: 'task-pyramid',
    variantTag: 'telegram',
  },
  'video-whatsapp-hijack': {
    guideId: 'video-whatsapp-hijack',
    bgStart: '#042117',
    bgMid: '#0B422E',
    bgEnd: '#081C24',
    primary: '#22C55E',
    secondary: '#10B981',
    highlight: '#86EFAC',
    pattern: 'dots',
    engine: 'social-mirror',
    variantTag: 'whatsapp',
  },
  'video-sim-swap': {
    guideId: 'video-sim-swap',
    bgStart: '#24140A',
    bgMid: '#4A2810',
    bgEnd: '#141724',
    primary: '#F97316',
    secondary: '#EAB308',
    highlight: '#FDBA74',
    pattern: 'radar',
    engine: 'vault-telecom',
    variantTag: 'sim',
  },
  'video-malicious-apk': {
    guideId: 'video-malicious-apk',
    bgStart: '#142107',
    bgMid: '#243D0B',
    bgEnd: '#0D171C',
    primary: '#84CC16',
    secondary: '#10B981',
    highlight: '#BEF264',
    pattern: 'matrix',
    engine: 'arcade-hud',
    variantTag: 'apk',
  },
  'video-public-wifi-juice': {
    guideId: 'video-public-wifi-juice',
    bgStart: '#071B2E',
    bgMid: '#0E3659',
    bgEnd: '#081426',
    primary: '#38BDF8',
    secondary: '#6366F1',
    highlight: '#BAE6FD',
    pattern: 'radar',
    engine: 'arcade-hud',
    variantTag: 'wifi',
  },
  'video-crypto-rugpull': {
    guideId: 'video-crypto-rugpull',
    bgStart: '#1F1A06',
    bgMid: '#3B3009',
    bgEnd: '#240B14',
    primary: '#EAB308',
    secondary: '#EF4444',
    highlight: '#FDE047',
    pattern: 'candlestick',
    engine: 'crypto-chart',
    variantTag: 'crypto',
  },
  'video-loan-app-extortion': {
    guideId: 'video-loan-app-extortion',
    bgStart: '#290812',
    bgMid: '#4D1022',
    bgEnd: '#141021',
    primary: '#FB7185',
    secondary: '#F43F5E',
    highlight: '#FECDD3',
    pattern: 'diagonal-stripes',
    engine: 'crypto-chart',
    variantTag: 'loan',
  },
  'video-rental-deposit-fraud': {
    guideId: 'video-rental-deposit-fraud',
    bgStart: '#1F130B',
    bgMid: '#3D2514',
    bgEnd: '#0E1C26',
    primary: '#FB923C',
    secondary: '#38BDF8',
    highlight: '#FED7AA',
    pattern: 'blueprint',
    engine: 'flash-parcel',
    variantTag: 'rental',
  },
  'video-olx-qr-buyer': {
    guideId: 'video-olx-qr-buyer',
    bgStart: '#062121',
    bgMid: '#0C403F',
    bgEnd: '#0A1C33',
    primary: '#2DD4BF',
    secondary: '#3B82F6',
    highlight: '#99F6E4',
    pattern: 'matrix',
    engine: 'qr-flow',
    variantTag: 'olx',
  },
  'video-youtube-live-scam': {
    guideId: 'video-youtube-live-scam',
    bgStart: '#2B070B',
    bgMid: '#520C14',
    bgEnd: '#14141F',
    primary: '#EF4444',
    secondary: '#F59E0B',
    highlight: '#FCA5A5',
    pattern: 'broadcast',
    engine: 'video-courtroom',
    variantTag: 'youtube',
  },
  'video-password-reuse': {
    guideId: 'video-password-reuse',
    bgStart: '#0D1829',
    bgMid: '#182F4F',
    bgEnd: '#261B0A',
    primary: '#60A5FA',
    secondary: '#F59E0B',
    highlight: '#BFDBFE',
    pattern: 'hex-mesh',
    engine: 'domino-vault',
    variantTag: 'password',
  },
  'video-ransomware-phishing': {
    guideId: 'video-ransomware-phishing',
    bgStart: '#211805',
    bgMid: '#422F0A',
    bgEnd: '#24090E',
    primary: '#FBBF24',
    secondary: '#EF4444',
    highlight: '#FEF08A',
    pattern: 'circuit',
    engine: 'domino-vault',
    variantTag: 'ransomware',
  },
};

export function getVideoTheme(guideId: string): VideoVisualTheme {
  if (VIDEO_VISUAL_THEMES[guideId]) {
    return VIDEO_VISUAL_THEMES[guideId];
  }
  // Deterministic non-generic fallback if a dynamic ID ever appears
  return {
    guideId,
    bgStart: '#071B2E',
    bgMid: '#0F2E4A',
    bgEnd: '#081524',
    primary: '#14B8A6',
    secondary: '#38BDF8',
    highlight: '#99F6E4',
    pattern: 'circuit',
    engine: 'browser-xray',
    variantTag: 'phish',
  };
}
