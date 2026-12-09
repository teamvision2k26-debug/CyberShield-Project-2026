import type { GameCategory } from '../types';
import type { GameDifficultyTier } from './cyberGamesData';

export interface EvidenceZone {
  id: string;
  label: string;
  isThreat: boolean;
  explanation: string;
}

export type ExhibitMockupKind = 'sms' | 'email' | 'upi' | 'browser' | 'social';

export interface ExhibitSlotBlock {
  zoneId: string;
  tag?: string;
  primary: string;
  secondary?: string;
  tone?: 'neutral' | 'warning' | 'danger' | 'mono' | 'button' | 'attachment';
}

export interface EvidenceHuntLevel {
  level: number;
  difficulty: GameDifficultyTier;
  category: GameCategory;
  title: string;
  subtitle: string;
  mockupKind: ExhibitMockupKind;
  exhibitTitle: string;
  secondaryExhibitTitle?: string;
  primaryBlocks: ExhibitSlotBlock[];
  secondaryBlocks?: ExhibitSlotBlock[];
  zones: Record<string, EvidenceZone>;
  verdictQuestion: string;
  verdictOptions: string[];
  correctVerdictIndex: number;
  verdictTakeaway: string;
}

export const EVIDENCE_LEVELS: EvidenceHuntLevel[] = [
  {
    level: 1,
    difficulty: 'Rookie',
    category: 'otp_fraud',
    title: 'Suspect Bank KYC SMS Screen',
    subtitle: 'Inspect this mobile inbox screenshot and click all 3 hidden threat clues.',
    mockupKind: 'sms',
    exhibitTitle: 'Mobile SMS Inbox',
    primaryBlocks: [
      { zoneId: 'sms-status', primary: '9:42 AM · 5G Signal 88%', tone: 'neutral' },
      {
        zoneId: 'sms-sender',
        tag: 'Incoming Sender',
        primary: '+92-310-8841920',
        secondary: 'Claims: National Bank KYC Desk',
        tone: 'mono',
      },
      {
        zoneId: 'sms-urgency',
        tag: 'Message Alert',
        primary: 'FINAL NOTICE: Your Savings Account will be PERMANENTLY BLOCKED in 30 minutes due to expired PAN KYC!',
        tone: 'danger',
      },
      {
        zoneId: 'sms-link',
        tag: 'Embedded Link',
        primary: 'http://bank-kyc-update99.xyz/verify',
        tone: 'mono',
      },
      { zoneId: 'sms-footer', primary: 'Standard SMS Messaging Thread', tone: 'neutral' },
    ],
    zones: {
      'sms-status': {
        id: 'sms-status',
        label: 'Phone Status Bar (9:42 AM · 5G)',
        isThreat: false,
        explanation: 'Normal phone clock and signal bars are standard system UI, not scam evidence.',
      },
      'sms-sender': {
        id: 'sms-sender',
        label: 'Foreign Sender Number (+92-310-8841920)',
        isThreat: true,
        explanation:
          'Foreign mobile number posing as a domestic bank! Official Indian banks send alerts from verified 6-character sender IDs.',
      },
      'sms-urgency': {
        id: 'sms-urgency',
        label: '30-Minute Permanent Freeze Threat',
        isThreat: true,
        explanation:
          'Threatening permanent account deletion in 30 minutes is social-engineering panic designed to rush your decision.',
      },
      'sms-link': {
        id: 'sms-link',
        label: 'Lookalike Link (http://bank-kyc-update99.xyz)',
        isThreat: true,
        explanation:
          'Unencrypted HTTP link pointing to an unfamiliar .xyz domain instead of your bank’s official domain.',
      },
      'sms-footer': {
        id: 'sms-footer',
        label: 'Standard SMS Tray Label',
        isThreat: false,
        explanation: 'This is simply the phone messaging app footer.',
      },
    },
    verdictQuestion: 'Based on the tagged screenshot evidence, what type of threat is this SMS?',
    verdictOptions: [
      'Genuine Bank Maintenance Alert',
      'Smishing (SMS Phishing) Impersonation Attack',
      'Routine Mobile Carrier Plan Update',
      'Hardware Battery Notification',
    ],
    correctVerdictIndex: 1,
    verdictTakeaway:
      'Never click KYC links inside unexpected SMS alerts—open your official banking app directly to check notifications.',
  },
  {
    level: 2,
    difficulty: 'Rookie',
    category: 'phishing_url',
    title: 'Phishing Email Window',
    subtitle: 'Examine the desktop email screenshot and click all 4 threat indicators.',
    mockupKind: 'email',
    exhibitTitle: 'Subject: Unauthorized Transfer Alert — Action Required',
    primaryBlocks: [
      { zoneId: 'em-time', primary: 'Delivered: 10:15 AM · Today', tone: 'neutral' },
      {
        zoneId: 'em-sender',
        tag: 'From Header',
        primary: 'PaySafe Security <alert@paysafe-billing-support.cc>',
        tone: 'mono',
      },
      {
        zoneId: 'em-body',
        tag: 'Message Body',
        primary:
          'Dear Valued Customer, an unauthorized charge of ₹49,500 was detected. You must confirm your account password immediately below to cancel this payment.',
        tone: 'warning',
      },
      {
        zoneId: 'em-button',
        tag: 'Button Action & Hover Preview',
        primary: 'Verify Account Now',
        secondary: 'Destination Preview: http://198.51.100.42/login-steal',
        tone: 'button',
      },
      {
        zoneId: 'em-attach',
        tag: 'Email Attachment',
        primary: 'Refund_Form.apk (4.2 MB)',
        tone: 'attachment',
      },
    ],
    zones: {
      'em-sender': {
        id: 'em-sender',
        label: 'Spoofed Sender Domain (alert@paysafe-billing-support.cc)',
        isThreat: true,
        explanation:
          'Display name says "PaySafe Security", but the actual domain after "@" ends in "-support.cc", not the real company domain.',
      },
      'em-time': {
        id: 'em-time',
        label: 'Inbox Timestamp (10:15 AM · Today)',
        isThreat: false,
        explanation: 'A normal email delivery timestamp does not indicate fraud on its own.',
      },
      'em-body': {
        id: 'em-body',
        label: 'Generic Greeting & Password Demand',
        isThreat: true,
        explanation:
          'Uses vague "Dear Customer" phrasing and demands immediate password confirmation inside an email link.',
      },
      'em-button': {
        id: 'em-button',
        label: 'Raw IP Target (http://198.51.100.42/login-steal)',
        isThreat: true,
        explanation:
          'Hover preview reveals the "Verify Account Now" button routes to a raw unencrypted IP address to steal credentials.',
      },
      'em-attach': {
        id: 'em-attach',
        label: 'Executable Attachment (Refund_Form.apk)',
        isThreat: true,
        explanation:
          'Refund receipts are never Android .apk installer files! Opening unknown .apk attachments installs malware.',
      },
    },
    verdictQuestion: 'Which cyber threat does this email screenshot demonstrate?',
    verdictOptions: [
      'Automated Newsletter Subscription',
      'Multi-Vector Email Phishing + Malware Attachment',
      'Safe Encrypted Bank Statement',
      'Normal Password Reset You Requested',
    ],
    correctVerdictIndex: 1,
    verdictTakeaway:
      'Inspect the real address after "@", check link destinations before clicking, and never open .apk or .exe email attachments.',
  },
  {
    level: 3,
    difficulty: 'Rookie',
    category: 'otp_fraud',
    title: 'Fake UPI Reward Popup',
    subtitle: 'Audit this payment app screenshot and tap all 4 payment-trap red flags.',
    mockupKind: 'upi',
    exhibitTitle: 'Instant UPI Settlement App',
    primaryBlocks: [
      { zoneId: 'upi-header', primary: 'Instant UPI Settlement · App Header Bar', tone: 'neutral' },
      {
        zoneId: 'upi-prize',
        tag: 'Promotional Banner',
        primary: 'Congratulations! You Won ₹5,000 Scratch Cashback!',
        secondary: 'Limited time reward claim expires in 4 minutes',
        tone: 'warning',
      },
      {
        zoneId: 'upi-vpa',
        tag: 'Paying To (Beneficiary Handle)',
        primary: 'rewardclaim.center@axl',
        tone: 'mono',
      },
      {
        zoneId: 'upi-pin',
        tag: 'Instruction Prompt',
        primary: 'Step 2: Enter your secret 6-digit UPI PIN on the next screen to RECEIVE ₹5,000 into your bank!',
        tone: 'warning',
      },
      {
        zoneId: 'upi-amount',
        tag: 'Confirmation Action',
        primary: 'PAY ₹5,000 NOW (Approve Debit)',
        tone: 'danger',
      },
    ],
    zones: {
      'upi-header': {
        id: 'upi-header',
        label: 'App Navigation Bar',
        isThreat: false,
        explanation: 'The top header bar is standard navigation layout; check the payee details and amount prompt below.',
      },
      'upi-prize': {
        id: 'upi-prize',
        label: 'Too-Good-To-Be-True Cashback Bait',
        isThreat: true,
        explanation:
          'Unsolicited "Won ₹5,000 Scratch Cashback" banners lure users into authorizing outgoing transfers.',
      },
      'upi-vpa': {
        id: 'upi-vpa',
        label: 'Suspicious Receiver Handle (rewardclaim.center@axl)',
        isThreat: true,
        explanation:
          'Shows an unverified third-party VPA ("Paying To") rather than an official bank/merchant credit.',
      },
      'upi-amount': {
        id: 'upi-amount',
        label: 'Pre-filled Outgoing PAY ₹5,000 Request',
        isThreat: true,
        explanation:
          'The button explicitly says PAY ₹5,000! Authorizing this debits ₹5,000 out of your bank account.',
      },
      'upi-pin': {
        id: 'upi-pin',
        label: 'Fake "Enter UPI PIN to Receive Money" Claim',
        isThreat: true,
        explanation:
          'Golden Rule of UPI: You NEVER enter your UPI PIN to receive money or cashback—PIN entry always sends money OUT.',
      },
    },
    verdictQuestion: 'What happens if someone approves this screen and types their UPI PIN?',
    verdictOptions: [
      '₹5,000 is credited to their account immediately',
      '₹5,000 is DEBITED (stolen) from their bank account to the scammer',
      'Nothing happens unless they call the bank',
      'The phone restarts safely',
    ],
    correctVerdictIndex: 1,
    verdictTakeaway:
      'You never enter a UPI PIN or approve a payment request to receive money or prizes.',
  },
  {
    level: 4,
    difficulty: 'Rookie',
    category: 'real_or_fake',
    title: 'Social DM & Spoofed Login',
    subtitle: 'Inspect both screenshots side-by-side and detect all 4 account-theft clues.',
    mockupKind: 'social',
    exhibitTitle: 'Screenshot A: Direct Message',
    secondaryExhibitTitle: 'Screenshot B: Web Login Portal',
    primaryBlocks: [
      {
        zoneId: 'soc-2fa',
        tag: 'Incoming Creator DM',
        primary:
          '"Hey! You won our creator giveaway! Quick—reply with your 6-digit 2FA backup code so I can add you to our verified list."',
        tone: 'warning',
      },
      {
        zoneId: 'soc-fee',
        tag: 'Shipping Claim Message',
        primary: '"Also send ₹499 prize courier & badge fee via UPI to complete claim today."',
        tone: 'danger',
      },
    ],
    secondaryBlocks: [
      {
        zoneId: 'soc-url',
        tag: 'Browser Address Bar',
        primary: 'Not Secure · http://insta-badge-verify.top',
        tone: 'mono',
      },
      {
        zoneId: 'soc-form',
        tag: 'Verification Input Box',
        primary: 'Blue Badge Form: Enter Account Password + Enter SMS Login OTP',
        tone: 'warning',
      },
      {
        zoneId: 'soc-copyright',
        tag: 'Page Footer',
        primary: '© Social Creator Help · Terms & Privacy',
        tone: 'neutral',
      },
    ],
    zones: {
      'soc-2fa': {
        id: 'soc-2fa',
        label: 'DM Asking for 2FA Backup Code',
        isThreat: true,
        explanation:
          'Attackers pretend to need a 6-digit login or backup code to "verify prize entry", then use it to hijack your account.',
      },
      'soc-fee': {
        id: 'soc-fee',
        label: 'Upfront ₹499 Delivery Fee Request',
        isThreat: true,
        explanation: 'Legitimate giveaways never ask winners to pay shipping or verification fees first.',
      },
      'soc-url': {
        id: 'soc-url',
        label: 'Not Secure Fake Address (http://insta-badge-verify.top)',
        isThreat: true,
        explanation:
          'Lookalike ".top" website lacking HTTPS encryption—real social platforms only log in on official domains.',
      },
      'soc-form': {
        id: 'soc-form',
        label: 'Fake Portal Demanding Password + Phone OTP',
        isThreat: true,
        explanation: 'Phishing page harvesting both your password and live OTP simultaneously to bypass 2FA.',
      },
      'soc-copyright': {
        id: 'soc-copyright',
        label: 'Generic Footer Copyright Text',
        isThreat: false,
        explanation: 'Copyright footers are easy to copy onto fake sites—always check the domain bar instead.',
      },
    },
    verdictQuestion: 'What are these two screenshots working together to steal?',
    verdictOptions: [
      'Only your public profile photo',
      'Your Social Media Account Login (Password + 2FA) & Fee Money',
      'Your device screen brightness preference',
      'Public comment likes on an old post',
    ],
    correctVerdictIndex: 1,
    verdictTakeaway:
      'Never share 2FA backup codes in DMs or type passwords into lookalike ".top" or ".xyz" login pages.',
  },
  {
    level: 5,
    difficulty: 'Intermediate',
    category: 'otp_fraud',
    title: 'Midnight Power Disconnection SMS',
    subtitle: 'Examine this utility threat screenshot and flag all 4 fraud clues.',
    mockupKind: 'sms',
    exhibitTitle: 'Electricity Alert SMS',
    primaryBlocks: [
      { zoneId: 'p5-time', primary: 'Received 9:15 PM · SIM 1', tone: 'neutral' },
      {
        zoneId: 'p5-sender',
        tag: 'Sender ID',
        primary: '+91-78451-99012',
        secondary: 'Personal 10-digit number (Claims: Power Board)',
        tone: 'mono',
      },
      {
        zoneId: 'p5-threat',
        tag: 'Urgent Cutoff Claim',
        primary: 'URGENT: Your electricity meter supply will be DISCONNECTED at 9:30 PM tonight because last month update failed.',
        tone: 'danger',
      },
      {
        zoneId: 'p5-link',
        tag: 'Fast-Pay Link',
        primary: 'http://power-bill-fastpay.top/meter-update (Pay ₹10 verification fee)',
        tone: 'mono',
      },
      {
        zoneId: 'p5-share',
        tag: 'Call Instruction',
        primary: 'Call officer immediately & enable WhatsApp Screen Share to verify meter ID.',
        tone: 'warning',
      },
    ],
    zones: {
      'p5-time': {
        id: 'p5-time',
        label: 'Phone Clock Stamp (9:15 PM)',
        isThreat: false,
        explanation: 'Message arrival timestamp on its own is just device UI metadata.',
      },
      'p5-sender': {
        id: 'p5-sender',
        label: 'Personal 10-Digit Sender (+91-78451-99012)',
        isThreat: true,
        explanation: 'Official electricity providers use registered 6-letter DLT sender headers—never random 10-digit numbers.',
      },
      'p5-threat': {
        id: 'p5-threat',
        label: '15-Minute Night Disconnection Panic',
        isThreat: true,
        explanation: 'Utilities issue formal multi-day bill reminders—never 15-minute late-night shutoff panics.',
      },
      'p5-link': {
        id: 'p5-link',
        label: 'Fake .top ₹10 Card-Capture Link',
        isThreat: true,
        explanation: 'Uses a tiny ₹10 payment form on an unverified .top site to steal full card details and CVV.',
      },
      'p5-share': {
        id: 'p5-share',
        label: 'WhatsApp Screen-Share Request',
        isThreat: true,
        explanation: 'Asking for screen-share allows the scammer to read live bank OTPs on your phone.',
      },
    },
    verdictQuestion: 'Why does the scammer only ask for "₹10" on that website?',
    verdictOptions: [
      'Electricity bills cost only ₹10 everywhere',
      'To make the fee look harmless while stealing your Debit Card / NetBanking details & screen-shared OTPs',
      'It is an official meter calibration discount',
      'To charge your phone battery faster',
    ],
    correctVerdictIndex: 1,
    verdictTakeaway:
      'Small ₹5–₹10 "verification fee" links combined with late-night utility cutoffs are high-frequency banking credential traps.',
  },
  {
    level: 6,
    difficulty: 'Intermediate',
    category: 'lottery_scam',
    title: 'Free Gaming Currency Generator',
    subtitle: 'Inspect this gaming reward website screenshot and identify all 4 traps.',
    mockupKind: 'browser',
    exhibitTitle: 'Web Browser Exhibit · Free Coins Portal',
    primaryBlocks: [
      {
        zoneId: 'g6-url',
        tag: 'Address Bar',
        primary: 'Not Secure · http://free-diamonds-spin26.xyz/claim',
        tone: 'mono',
      },
      { zoneId: 'g6-banner', primary: 'Hero Artwork: Season 14 Championship Wallpaper', tone: 'neutral' },
      {
        zoneId: 'g6-ticker',
        tag: 'Live Winner Widget',
        primary: 'ProGamer_99 claimed 10,000 Diamonds 2 seconds ago! · ShadowKing claimed 5,000!',
        tone: 'warning',
      },
      {
        zoneId: 'g6-form',
        tag: 'Account Link Box',
        primary: 'Enter Game Email + Account Password to transfer 10,000 Coins directly!',
        tone: 'danger',
      },
      {
        zoneId: 'g6-apk',
        tag: 'Step 2 Verification',
        primary: 'Complete Human Verification: Install CoinUnlocker_Mod.apk & allow SMS permission',
        tone: 'attachment',
      },
    ],
    zones: {
      'g6-url': {
        id: 'g6-url',
        label: 'Unofficial .xyz Non-HTTPS Domain',
        isThreat: true,
        explanation: 'Official game publishers host events solely on verified official domains—never random HTTP .xyz portals.',
      },
      'g6-banner': {
        id: 'g6-banner',
        label: 'Copied Game Promotional Art',
        isThreat: false,
        explanation: 'Phishers easily copy public wallpaper art—never trust a site just because its artwork looks official.',
      },
      'g6-ticker': {
        id: 'g6-ticker',
        label: 'Fake Auto-Scrolling Winner Feed',
        isThreat: true,
        explanation: 'Animated fake claim popups manufacture false urgency so kids rush without thinking.',
      },
      'g6-form': {
        id: 'g6-form',
        label: 'Form Harvesting Game Email & Password',
        isThreat: true,
        explanation: 'Real events only ask for a public Player UID—NEVER your email password.',
      },
      'g6-apk': {
        id: 'g6-apk',
        label: 'Malicious Mod APK Download Prompt',
        isThreat: true,
        explanation: 'Fake "Human Verification" APKs steal saved credentials, photos, and SMS 2FA messages.',
      },
    },
    verdictQuestion: 'What is the safest rule for free in-game currency offers?',
    verdictOptions: [
      'Share your email password only on .xyz sites',
      'Only claim rewards inside the official game app/store—never enter passwords or install chat/web APKs',
      'Borrow a parent card to pass verification',
      'Turn off phone lock screen first',
    ],
    correctVerdictIndex: 1,
    verdictTakeaway:
      'No third-party website can inject real in-game currency. Never enter account passwords or install outside APKs for free coins.',
  },
  {
    level: 7,
    difficulty: 'Intermediate',
    category: 'fake_job',
    title: 'Phantom Internship Offer Email',
    subtitle: 'Examine this job onboarding email and tag all 4 recruitment scam indicators.',
    mockupKind: 'email',
    exhibitTitle: 'Subject: Immediate Campus Selection — Reply Within 3 Hours',
    primaryBlocks: [
      { zoneId: 'j7-date', primary: 'Inbox Folder · Tuesday 11:02 AM', tone: 'neutral' },
      {
        zoneId: 'j7-sender',
        tag: 'Sender Address',
        primary: 'TechCorp HR Desk <hr-career@fastjobs-hire.biz>',
        tone: 'mono',
      },
      {
        zoneId: 'j7-body',
        tag: 'Selection Notice',
        primary: 'Congrats! Selected with ₹48,000/month salary WITHOUT any interview! Pay ₹2,499 Security Deposit today for work laptop dispatch.',
        tone: 'danger',
      },
      {
        zoneId: 'j7-link',
        tag: 'Onboarding Button',
        primary: 'Pay ₹2,499 Seat Confirmation Fee',
        secondary: 'Routes to: http://quick-hr-fee.top/upi-pay',
        tone: 'button',
      },
      {
        zoneId: 'j7-attach',
        tag: 'Attachment',
        primary: 'Official_Offer_Letter.pdf.exe (6.1 MB)',
        tone: 'attachment',
      },
    ],
    zones: {
      'j7-date': {
        id: 'j7-date',
        label: 'Inbox Folder Label',
        isThreat: false,
        explanation: 'Standard weekday timestamp inside your email client.',
      },
      'j7-sender': {
        id: 'j7-sender',
        label: 'Fake Generic .biz Mail Domain',
        isThreat: true,
        explanation: 'Large companies email from their official corporate domain, not disposable ".biz" webmail.',
      },
      'j7-body': {
        id: 'j7-body',
        label: 'No-Interview Salary + Upfront ₹2,499 Deposit',
        isThreat: true,
        explanation: 'Real employers never hire without screening and NEVER demand upfront money for laptops or training.',
      },
      'j7-link': {
        id: 'j7-link',
        label: 'Payment Link on Unverified .top Site',
        isThreat: true,
        explanation: 'Routes fee payments straight to scam wallets before the recruiter vanishes.',
      },
      'j7-attach': {
        id: 'j7-attach',
        label: 'Double-Extension Executable (.pdf.exe)',
        isThreat: true,
        explanation: 'Ending in ".exe" makes this offer letter an executable malware program disguised with ".pdf".',
      },
    },
    verdictQuestion: 'Which detail proves a job or internship offer is fraudulent?',
    verdictOptions: [
      'It mentions a monthly stipend',
      'It offers high pay with zero interview while demanding upfront deposit fees & sending .pdf.exe files',
      'It starts on a Tuesday',
      'It mentions remote work',
    ],
    correctVerdictIndex: 1,
    verdictTakeaway:
      'Real jobs pay YOU—any recruiter charging "registration, laptop, or kit fees" or sending .exe files is running a scam.',
  },
  {
    level: 8,
    difficulty: 'Intermediate',
    category: 'otp_fraud',
    title: 'Marketplace Refund Collect Trap',
    subtitle: 'Inspect this marketplace payment prompt and detect all 4 buyer-scam red flags.',
    mockupKind: 'upi',
    exhibitTitle: 'Marketplace Sale · Study Chair ₹3,500',
    primaryBlocks: [
      { zoneId: 'u8-bar', primary: 'UPI Transaction Screen · ₹3,500', tone: 'neutral' },
      {
        zoneId: 'u8-msg',
        tag: 'Buyer Claim Note',
        primary: '"I am paying ₹3,500 via Merchant QR because I work in Army Courier—scan & enter PIN to receive money!"',
        tone: 'warning',
      },
      {
        zoneId: 'u8-vpa',
        tag: 'Recipient VPA ID',
        primary: 'olx.payout.desk44@ybl (Requested Debit From Your Account)',
        tone: 'mono',
      },
      {
        zoneId: 'u8-test',
        tag: 'Trust Bait Line',
        primary: 'Buyer sent ₹1 test earlier so you trust this ₹3,500 "receive" request.',
        tone: 'warning',
      },
      {
        zoneId: 'u8-pay',
        tag: 'Action Prompt',
        primary: 'AUTHORIZE PAYMENT · DEBIT ₹3,500 FROM BANK',
        tone: 'danger',
      },
    ],
    zones: {
      'u8-bar': {
        id: 'u8-bar',
        label: 'Transaction Screen Title',
        isThreat: false,
        explanation: 'Just displays the listed chair value—check who is actually paying whom below.',
      },
      'u8-msg': {
        id: 'u8-msg',
        label: 'Fake "Enter PIN to Receive Money" Story',
        isThreat: true,
        explanation: 'Scammers often impersonate soldiers or couriers and lie that PIN entry accepts money.',
      },
      'u8-vpa': {
        id: 'u8-vpa',
        label: 'Personal Collect VPA (olx.payout.desk44@ybl)',
        isThreat: true,
        explanation: 'Misleading VPA name pretending to be an official marketplace payout handle.',
      },
      'u8-test': {
        id: 'u8-test',
        label: '₹1 Pre-Test Confidence Trick',
        isThreat: true,
        explanation: 'Sending ₹1 builds false trust before immediately firing an outgoing collect request.',
      },
      'u8-pay': {
        id: 'u8-pay',
        label: 'Outgoing Debit Authorization Prompt',
        isThreat: true,
        explanation: 'Screen clearly states DEBIT FROM BANK—tapping Pay empties ₹3,500 from the seller.',
      },
    },
    verdictQuestion: 'If you are SELLING an item online, how should a buyer pay you safely via UPI?',
    verdictOptions: [
      'You scan the buyer’s QR code and type your PIN',
      'The buyer sends money to your UPI ID/QR directly—you NEVER approve a collect request or enter your PIN',
      'Send ₹3,500 first so they refund ₹7,000',
      'Share your card CVV with the buyer',
    ],
    correctVerdictIndex: 1,
    verdictTakeaway:
      'Sellers NEVER approve UPI collect requests or type UPI PINs to receive payments from buyers.',
  },
  {
    level: 9,
    difficulty: 'Intermediate',
    category: 'real_or_fake',
    title: 'Browser Scareware Lockdown Screen',
    subtitle: 'Examine this sudden "System Locked" web alert and spot all 4 scareware clues.',
    mockupKind: 'browser',
    exhibitTitle: 'Full-Screen Alert Window',
    primaryBlocks: [
      {
        zoneId: 's9-url',
        tag: 'Browser Tab Origin',
        primary: 'http://win-guard-alert77.info/lock-audio.html',
        tone: 'mono',
      },
      { zoneId: 's9-icon', primary: 'Rendered Warning Shield Image Icon', tone: 'neutral' },
      {
        zoneId: 's9-siren',
        tag: 'Audio & Lock Script',
        primary: 'LOUD SIREN: Windows Defender Blocked Due to 14 Banking Trojans! Do NOT close browser!',
        tone: 'danger',
      },
      {
        zoneId: 's9-call',
        tag: 'Fake Helpline Box',
        primary: 'Call Certified Support Immediately: +1-888-555-0192 (Install QuickSupport)',
        tone: 'warning',
      },
      {
        zoneId: 's9-exe',
        tag: 'Auto-Download Bar',
        primary: 'Triggered Download: FixTrojan_Scanner_v2.exe (Blocked by Chrome)',
        tone: 'attachment',
      },
    ],
    zones: {
      's9-url': {
        id: 's9-url',
        label: 'Random .info Website URL',
        isThreat: true,
        explanation: 'Real Windows Defender alerts come from local system settings—never from an external ".info" webpage.',
      },
      's9-icon': {
        id: 's9-icon',
        label: 'Generic Shield Graphic',
        isThreat: false,
        explanation: 'Any HTML page can draw a shield icon—inspect the URL and instructions instead.',
      },
      's9-siren': {
        id: 's9-siren',
        label: 'Alarm Audio & "Do Not Close Browser" Panic',
        isThreat: true,
        explanation: 'Fake sirens and fullscreen scripts trap users emotionally; pressing ESC or Ctrl+W closes the tab harmlessly.',
      },
      's9-call': {
        id: 's9-call',
        label: 'Toll-Free Support Bait + Remote Access',
        isThreat: true,
        explanation: 'Calling leads to tech-support scammers charging fake fees or stealing banking sessions via QuickSupport.',
      },
      's9-exe': {
        id: 's9-exe',
        label: 'Drive-By Executable Download (.exe)',
        isThreat: true,
        explanation: 'Attempts to trick frightened users into running malicious .exe files.',
      },
    },
    verdictQuestion: 'How do you neutralize a noisy full-screen browser scareware popup safely?',
    verdictOptions: [
      'Call the 1-888 number and let them connect remotely',
      'Do not call or run downloads—press ESC / Ctrl+W (or Task Manager) to close the browser tab cleanly',
      'Pay the $99 unlock invoice by credit card',
      'Download FixTrojan_Scanner_v2.exe immediately',
    ],
    correctVerdictIndex: 1,
    verdictTakeaway:
      'Browser scareware cannot lock your PC—it is just an aggressive webpage. Close the tab and never dial popup phone numbers.',
  },
  {
    level: 10,
    difficulty: 'Advanced',
    category: 'phishing_url',
    title: 'Fake Traffic E-Challan APK SMS',
    subtitle: 'Inspect this mobile message exhibit and find all 4 smishing & malware indicators.',
    mockupKind: 'sms',
    exhibitTitle: 'Traffic Fine Alert Message',
    primaryBlocks: [
      { zoneId: 't10-hdr', primary: 'Messages App · Yesterday 4:05 PM', tone: 'neutral' },
      {
        zoneId: 't10-sender',
        tag: 'Sender Line',
        primary: '+91-81209-44311',
        secondary: 'Displayed as: Traffic Police eChallan',
        tone: 'mono',
      },
      {
        zoneId: 't10-threat',
        tag: 'Penalty Warning',
        primary: 'Notice: Violation #TR-8821! Pay ₹2,000 before midnight or Driving License & RC suspended automatically!',
        tone: 'danger',
      },
      {
        zoneId: 't10-url',
        tag: 'Portal Link',
        primary: 'http://parivahan-fine-check.top/pay',
        tone: 'mono',
      },
      {
        zoneId: 't10-apk',
        tag: 'Attached Photo File',
        primary: 'eChallan_Camera_Photo.apk (3.8 MB) — Tap to view violation photo',
        tone: 'attachment',
      },
    ],
    zones: {
      't10-hdr': {
        id: 't10-hdr',
        label: 'Messaging App Timestamp',
        isThreat: false,
        explanation: 'Normal timestamp inside the SMS app.',
      },
      't10-sender': {
        id: 't10-sender',
        label: 'Unofficial Mobile Sender (+91-81209-44311)',
        isThreat: true,
        explanation: 'Government transport authorities do not issue legal notices from personal 10-digit SIM numbers.',
      },
      't10-threat': {
        id: 't10-threat',
        label: 'Midnight License Suspension Threat',
        isThreat: true,
        explanation: 'Creates fear of instant license cancellation to stop victims from checking official Parivahan records.',
      },
      't10-url': {
        id: 't10-url',
        label: 'Imposter .top Domain (parivahan-fine-check.top)',
        isThreat: true,
        explanation: 'Real Parivahan services use ".gov.in" domains (echallan.parivahan.gov.in), never ".top".',
      },
      't10-apk': {
        id: 't10-apk',
        label: 'Disguised Malware File (eChallan_Camera_Photo.apk)',
        isThreat: true,
        explanation: 'Violation photos are web images—an ".apk" installer hides SMS-stealing spyware!',
      },
    },
    verdictQuestion: 'Why is "eChallan_Camera_Photo.apk" the most dangerous trap in this SMS?',
    verdictOptions: [
      'It uses high mobile camera resolution',
      'Installing an APK grants attackers malware access to steal SMS banking OTPs silently',
      'It saves storage space compared to JPEG',
      'Traffic cameras only shoot APK format',
    ],
    correctVerdictIndex: 1,
    verdictTakeaway:
      'Photos NEVER arrive as ".apk" app installers. Check pending challans strictly on official echallan.parivahan.gov.in.',
  },
  {
    level: 11,
    difficulty: 'Advanced',
    category: 'real_or_fake',
    title: 'Compromised Friend Midnight Loan DM',
    subtitle: 'Examine this social chat exhibit and spot all 4 impersonation indicators.',
    mockupKind: 'social',
    exhibitTitle: 'WhatsApp / IG Chat · 12:25 AM',
    secondaryExhibitTitle: 'Payment & Account Forensics',
    primaryBlocks: [
      {
        zoneId: 'f11-prof',
        tag: 'Profile Header',
        primary: '@rohan_k_real · Last shared vacation photo 3 weeks ago',
        tone: 'neutral',
      },
      {
        zoneId: 'f11-nocall',
        tag: 'Call Refusal',
        primary: '"Bro lost wallet near hospital desk—mic broken CANNOT take voice calls!! Just GPay fast!!"',
        tone: 'danger',
      },
      {
        zoneId: 'f11-timer',
        tag: 'Extreme Urgency',
        primary: '"Doctor closing admission desk in 4 minutes! Send ₹7,500 now I promise refund 7 AM!"',
        tone: 'warning',
      },
    ],
    secondaryBlocks: [
      {
        zoneId: 'f11-vpa',
        tag: 'Provided UPI Receiver',
        primary: 'Verified Banking Name: SURESH TRADER VENTURES (st9912@okicici)',
        tone: 'mono',
      },
      {
        zoneId: 'f11-story',
        tag: 'Simultaneous Suspicious Story Post',
        primary: 'Account suddenly posted "DM to turn ₹2,000 into ₹20,000 crypto tonight!" 10 minutes ago',
        tone: 'warning',
      },
    ],
    zones: {
      'f11-prof': {
        id: 'f11-prof',
        label: 'Old Genuine Profile Posts',
        isThreat: false,
        explanation: 'Because scammers hijacked your real friend’s account, old posts still look genuine.',
      },
      'f11-nocall': {
        id: 'f11-nocall',
        label: 'Excuse Avoiding Any Voice Call',
        isThreat: true,
        explanation: 'An imposter cannot fake your friend’s live voice on a spontaneous call, so they invent broken-mic excuses.',
      },
      'f11-timer': {
        id: 'f11-timer',
        label: '4-Minute Hospital Deadline Pressure',
        isThreat: true,
        explanation: 'Emotional medical panic stops friends from verifying through family first.',
      },
      'f11-vpa': {
        id: 'f11-vpa',
        label: 'Third-Party Stranger UPI Name (Suresh Trader)',
        isThreat: true,
        explanation: 'Money goes to an unrelated stranger/mule UPI account instead of Rohan.',
      },
      'f11-story': {
        id: 'f11-story',
        label: 'Sudden Get-Rich-Quick Crypto Story Spam',
        isThreat: true,
        explanation: 'Compromised accounts broadcast fake investment stories simultaneously to bait more contacts.',
      },
    },
    verdictQuestion: 'What confirms beyond doubt whether your friend truly sent that midnight DM?',
    verdictOptions: [
      'Checking if their old photos are still visible',
      'Calling your friend’s real saved mobile number directly before sending any rupee',
      'Asking "Are you a hacker?" inside the same chat',
      'Sending ₹500 first to test',
    ],
    correctVerdictIndex: 1,
    verdictTakeaway:
      'Always verify midnight money requests via an independent phone call—never rely on text replies inside the same chat app.',
  },
  {
    level: 12,
    difficulty: 'Advanced',
    category: 'phishing_url',
    title: 'Evil-Twin Public Wi-Fi Login Portal',
    subtitle: 'Audit this airport Wi-Fi captive portal exhibit and uncover all 4 network threats.',
    mockupKind: 'browser',
    exhibitTitle: 'Public Wi-Fi Captive Login · SSID: Airport_Free_5G_VIP',
    primaryBlocks: [
      {
        zoneId: 'w12-cert',
        tag: 'Browser Security Bar',
        primary: 'Not Secure (Self-Signed Certificate: RouterAdmin) · http://192.168.88.1/login',
        tone: 'danger',
      },
      { zoneId: 'w12-speed', primary: 'Welcome Banner: Enjoy Free 100 Mbps Traveler Wi-Fi', tone: 'neutral' },
      {
        zoneId: 'w12-oauth',
        tag: 'Access Verification Form',
        primary: 'Sign in with Personal Gmail Email + Gmail Password + Recovery Phone Code to unlock internet',
        tone: 'warning',
      },
      {
        zoneId: 'w12-rootca',
        tag: 'Mandatory Profile Prompt',
        primary: 'Required: Download & Trust "Airport_RootCA_Profile.mobileconfig" in Device Settings',
        tone: 'attachment',
      },
      {
        zoneId: 'w12-dns',
        tag: 'Network Inspector Warning',
        primary: 'DNS Redirect Active: Banking domain queries routing to local 192.168.88.1',
        tone: 'mono',
      },
    ],
    zones: {
      'w12-cert': {
        id: 'w12-cert',
        label: 'Unencrypted HTTP / Self-Signed Cert Warning',
        isThreat: true,
        explanation: 'Unencrypted or self-signed captive pages expose every keystroke and credential over the air.',
      },
      'w12-speed': {
        id: 'w12-speed',
        label: 'Marketing Bandwidth Welcome Banner',
        isThreat: false,
        explanation: 'Promotional Wi-Fi speed text looks harmless—inspect what credentials and profiles the portal asks for.',
      },
      'w12-oauth': {
        id: 'w12-oauth',
        label: 'Form Stealing Personal Gmail Password & OTP',
        isThreat: true,
        explanation: 'Real airports use boarding-pass numbers or SMS OTP—never your personal Gmail or bank password!',
      },
      'w12-rootca': {
        id: 'w12-rootca',
        label: 'Untrusted Root CA Profile Install Request',
        isThreat: true,
        explanation: 'Trusting an attacker’s Root CA lets them decrypt all your future HTTPS banking & email traffic.',
      },
      'w12-dns': {
        id: 'w12-dns',
        label: 'Rogue Gateway DNS Hijacking',
        isThreat: true,
        explanation: 'Redirecting real banking domains to a local rogue IP confirms an active Evil-Twin MitM hotspot.',
      },
    },
    verdictQuestion: 'Why is trusting "Airport_RootCA_Profile" especially catastrophic?',
    verdictOptions: [
      'It uses 2 MB of phone memory',
      'It allows the hotspot operator to silently decrypt and inspect your HTTPS passwords and banking traffic',
      'It sets your clock to UTC time',
      'It disables flight boarding alerts',
    ],
    correctVerdictIndex: 1,
    verdictTakeaway:
      'Never enter email passwords or install Root CA profiles to use free Wi-Fi. Switch to mobile data when traveling.',
  },
  {
    level: 13,
    difficulty: 'Expert',
    category: 'fake_job',
    title: 'Executive BEC Gift-Card Email',
    subtitle: 'Examine this forged leadership email exhibit and tag all 4 BEC red flags.',
    mockupKind: 'email',
    exhibitTitle: 'Subject: Confidential Urgent Request — Reply Immediately',
    primaryBlocks: [
      {
        zoneId: 'b13-from',
        tag: 'Spoofed Sender Header',
        primary: 'Principal Dr. Mehta <principal.office@st-xavier-edu.co> (Real school: stxavier.edu.in)',
        tone: 'mono',
      },
      {
        zoneId: 'b13-reply',
        tag: 'Hidden Reply-To Header',
        primary: 'Reply-To: private.exec.director99@gmail.com',
        tone: 'warning',
      },
      {
        zoneId: 'b13-secret',
        tag: 'Isolation Instruction',
        primary: '"Currently in confidential board review—DO NOT call or inform Accounts. Handle via email ONLY!"',
        tone: 'danger',
      },
      {
        zoneId: 'b13-gift',
        tag: 'Voucher Demand',
        primary: '"Buy 8 × ₹5,000 Apple/Amazon gift cards and email scratched PIN codes within 20 minutes."',
        tone: 'warning',
      },
      { zoneId: 'b13-sig', primary: 'Email Footer: Dr. R. Mehta, Principal · Campus Block A', tone: 'neutral' },
    ],
    zones: {
      'b13-from': {
        id: 'b13-from',
        label: 'Lookalike Domain (st-xavier-edu.co vs .edu.in)',
        isThreat: true,
        explanation: 'Business Email Compromise swaps subtle extensions like ".co" to mimic official ".edu.in" domains.',
      },
      'b13-reply': {
        id: 'b13-reply',
        label: 'Mismatched Personal Gmail Reply-To',
        isThreat: true,
        explanation: 'Stealthily routes responses directly to the scammer’s personal Gmail account.',
      },
      'b13-secret': {
        id: 'b13-secret',
        label: 'Forced Secrecy & Anti-Call Rule',
        isThreat: true,
        explanation: 'Blocking phone confirmation bypasses normal college/company financial approval checks.',
      },
      'b13-gift': {
        id: 'b13-gift',
        label: 'Unrecoverable Gift-Card Code Request',
        isThreat: true,
        explanation: 'Legitimate organizations never buy emergency guest rewards via emailed gift-card PINs.',
      },
      'b13-sig': {
        id: 'b13-sig',
        label: 'Copied Public Campus Signature',
        isThreat: false,
        explanation: 'Leadership names and campus addresses are publicly listed on websites and easily copied.',
      },
    },
    verdictQuestion: 'What single defense breaks every Executive / Principal BEC scam?',
    verdictOptions: [
      'Paying with gift cards under ₹5,000 each',
      'Always calling or speaking in person using a verified internal number before fulfilling unusual requests',
      'Checking if the signature includes the real campus address',
      'Replying directly to the Reply-To Gmail',
    ],
    correctVerdictIndex: 1,
    verdictTakeaway:
      'Urgency + secrecy + gift cards/wire transfers = BEC impersonation. Always verify in person or on an official known number.',
  },
  {
    level: 14,
    difficulty: 'Expert',
    category: 'lottery_scam',
    title: 'Fake AI Trading App Withdrawal Lock',
    subtitle: 'Audit this crypto/stock profit app screen and spot all 4 fraud indicators.',
    mockupKind: 'upi',
    exhibitTitle: 'AlphaQuant Pro VIP Wallet · Balance Screen',
    primaryBlocks: [
      {
        zoneId: 'i14-site',
        tag: 'Unlicensed Platform Domain',
        primary: 'quant-vip88.cc (Registered 9 days ago · No SEBI Registration)',
        tone: 'mono',
      },
      { zoneId: 'i14-chart', primary: 'Dashboard Green Line Chart UI', tone: 'neutral' },
      {
        zoneId: 'i14-profit',
        tag: 'Impossible Return Banner',
        primary: 'Available Balance: ₹4,20,000 (+310% AI Bot Guaranteed Profit in 72 Hours!)',
        tone: 'warning',
      },
      {
        zoneId: 'i14-tax',
        tag: 'Locked Withdrawal Barrier',
        primary: 'WITHDRAWAL FROZEN: Must deposit fresh ₹65,000 "AML Tax Clearance Fee" to unlock payout!',
        tone: 'danger',
      },
      {
        zoneId: 'i14-mule',
        tag: 'Deposit Instruction',
        primary: 'Transfer fee via personal UPI to rotating mule ID: kiran.textiles92@ybl',
        tone: 'mono',
      },
    ],
    zones: {
      'i14-site': {
        id: 'i14-site',
        label: 'Unregistered 9-Day-Old .cc Platform',
        isThreat: true,
        explanation: 'Fake investment portals operate on freshly registered offshore domains with zero SEBI regulation.',
      },
      'i14-chart': {
        id: 'i14-chart',
        label: 'Decorative Green Growth Chart',
        isThreat: false,
        explanation: 'Charts on rogue trading apps are fake animations controlled entirely by scammers.',
      },
      'i14-profit': {
        id: 'i14-profit',
        label: 'Guaranteed 310% AI Bot Profit Claim',
        isThreat: true,
        explanation: 'No real investment strategy can guarantee 300%+ risk-free profits in days.',
      },
      'i14-tax': {
        id: 'i14-tax',
        label: 'Prepaid ₹65,000 "AML Unlock Fee" Demand',
        isThreat: true,
        explanation: 'Legitimate brokerages deduct lawful taxes from profits—never demand separate upfront unlock ransoms.',
      },
      'i14-mule': {
        id: 'i14-mule',
        label: 'Personal Rotating Mule UPI Account',
        isThreat: true,
        explanation: 'Sending brokerage funds to random individual shop UPI IDs proves money laundering.',
      },
    },
    verdictQuestion: 'Why does the app show ₹4.2 Lakh profit while refusing to deduct the ₹65,000 fee from it?',
    verdictOptions: [
      'Computers cannot subtract ₹65,000 from ₹4,20,000',
      'Because the ₹4.2 Lakh profit is completely fake numbers—they only want to steal another ₹65,000 from you',
      'SEBI forbids automated deductions',
      'Your bank server blocked the calculation',
    ],
    correctVerdictIndex: 1,
    verdictTakeaway:
      'Never pay "unlock, verification, or tax fees" to withdraw trading profits—fake dashboards exist only to extract extra deposits.',
  },
  {
    level: 15,
    difficulty: 'Expert',
    category: 'real_or_fake',
    title: 'Deepfake "Digital Arrest" Video Call',
    subtitle: 'Final Exhibit: Examine this video interrogation screen and tag all 5 extortion flaws.',
    mockupKind: 'social',
    exhibitTitle: 'WhatsApp Video Call · @CBI-Cyber-Unit07',
    secondaryExhibitTitle: 'Screen-Shared "Court Warrant & Escrow Order"',
    primaryBlocks: [
      {
        zoneId: 'd15-video',
        tag: 'Video Feed Anomaly',
        primary: 'Uniformed caller’s collar blurs during movement & blinks unnaturally every 8s (AI Deepfake signs)',
        tone: 'warning',
      },
      {
        zoneId: 'd15-platform',
        tag: 'App Used For "Arrest"',
        primary: 'Conducting "Virtual Supreme Court Interrogation" over private WhatsApp Video ID',
        tone: 'danger',
      },
      {
        zoneId: 'd15-backdrop',
        tag: 'Wall Flag Backdrop',
        primary: 'Printed police emblem poster visible taped behind caller chair',
        tone: 'neutral',
      },
      {
        zoneId: 'd15-lock',
        tag: 'Isolation Order',
        primary: '"DIGITAL ARREST ACTIVE: Lock door, keep camera on 24 hours & tell NOBODY!"',
        tone: 'danger',
      },
    ],
    secondaryBlocks: [
      {
        zoneId: 'd15-pdf',
        tag: 'Attached "Warrant" Metadata',
        primary: 'File Info: SupremeCourt_Arrest.pdf · Created in Canva Mobile App · Misspelled Seal',
        tone: 'mono',
      },
      {
        zoneId: 'd15-escrow',
        tag: 'Immediate Wire Order',
        primary: '"Transfer ₹1,90,000 savings to Safe RBI Verification Account—refunded after 2-hour audit!"',
        tone: 'danger',
      },
    ],
    zones: {
      'd15-video': {
        id: 'd15-video',
        label: 'AI Deepfake Edge Shimmering & Robotic Blinking',
        isThreat: true,
        explanation: 'Live face-swap filters betray themselves with badge/collar distortion and unnatural blinking.',
      },
      'd15-platform': {
        id: 'd15-platform',
        label: 'Anonymous WhatsApp Video "Court Hearing"',
        isThreat: true,
        explanation: 'Indian police and courts NEVER arrest or interrogate citizens via WhatsApp or Skype video calls.',
      },
      'd15-backdrop': {
        id: 'd15-backdrop',
        label: 'Printed Wall Poster Behind Caller',
        isThreat: false,
        explanation: 'Cheap printed studio backdrops impersonate offices visually—judge legal process & payment demands.',
      },
      'd15-lock': {
        id: 'd15-lock',
        label: 'Forced Isolation ("Tell Nobody / Camera 24h")',
        isThreat: true,
        explanation: 'Scammers force secrecy so terrified victims don’t consult family or call 1930.',
      },
      'd15-pdf': {
        id: 'd15-pdf',
        label: 'Canva-Edited Forged Warrant PDF',
        isThreat: true,
        explanation: 'Graphic app metadata and spelling errors expose the warrant as a fake template.',
      },
      'd15-escrow': {
        id: 'd15-escrow',
        label: 'Fake "RBI Escrow Verification" Money Demand',
        isThreat: true,
        explanation: 'Police and the RBI NEVER ask you to transfer money to verify innocence—every rupee sent goes straight to thieves.',
      },
    },
    verdictQuestion: 'What is the official legal truth about "Digital Arrest" video calls?',
    verdictOptions: [
      'You must transfer money so the court knows it is legal',
      'Digital Arrest is 100% FAKE—no Indian law or agency ever arrests citizens on video calls or asks for verification transfers; hang up & dial 1930',
      'Only Skype arrests are legally valid',
      'You must hold Aadhaar up to the camera for 3 hours',
    ],
    correctVerdictIndex: 1,
    verdictTakeaway:
      'There is ZERO legal validity to "Digital Arrest." Hang up immediately, inform family, transfer zero money, and report on 1930 / cybercrime.gov.in.',
  },
];
