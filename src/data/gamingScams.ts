export interface GamingScamTypeItem {
  id:
    | 'free-currency'
    | 'fake-giveaways'
    | 'fake-tournaments'
    | 'account-hacking'
    | 'fake-topups'
    | 'fake-logins';
  number: number;
  title: string;
  shortLabel: string;
  howItWorks: string;
  warningSigns: string[];
  whatScammersSteal: string;
  safetyTips: string[];
  sampleSender: string;
  sampleChannel: 'SMS' | 'WhatsApp' | 'Email' | 'URL';
  sampleMessage: string;
}

export const GAMING_SCAM_TYPES: GamingScamTypeItem[] = [
  {
    id: 'free-currency',
    number: 1,
    title: 'Free Coins, Diamonds and UC Scams',
    shortLabel: 'Free Coins / Diamonds / UC',
    howItWorks:
      'Scammers create fake "generator" websites or viral messages promising thousands of free BGMI UC, Free Fire Diamonds, Robux, or V-Bucks. To "claim" the coins, students are asked to type their Player UID, game password, or complete spam surveys.',
    warningSigns: [
      'Promises of 5,000+ free UC, Diamonds, Coins, or Robux instantly',
      'Claims that a third-party "generator" or Mod APK works without paying',
      'Requests for your Player ID alongside your password or OTP',
    ],
    whatScammersSteal:
      'Your game account login credentials, linked Gmail/Facebook access, and personal phone data.',
    safetyTips: [
      'Never use third-party coin, diamond, or UC generator websites.',
      'Only earn or buy in-game currency inside the official game app.',
      'Do not download Mod APKs shared in lobby chats or Telegram groups.',
    ],
    sampleSender: 'LobbyChat_Rewards',
    sampleChannel: 'WhatsApp',
    sampleMessage:
      'CONGRATS GAMER! Unlock 5,000 FREE BGMI UC & 10,000 Free Fire Diamonds instantly! Enter your Player UID and account password at https://bgmi-free-uc-generator.xyz/claim before midnight.',
  },
  {
    id: 'fake-giveaways',
    number: 2,
    title: 'Fake Gaming Rewards and Giveaways',
    shortLabel: 'Rewards & Giveaways',
    howItWorks:
      'Fraudsters impersonate popular YouTubers, esports streamers, or game publishers in comments and DMs, telling players they won a rare skin, Royal Pass, or mystery crate—then asking them to pay a tiny verification fee or sign in via an unofficial link.',
    warningSigns: [
      'Unexpected "You won a giveaway!" DM or video comment you never entered',
      'Countdown timers creating panic to claim a skin within 15–30 minutes',
      'Asking for a ₹49–₹99 "shipping" or "account verification" fee',
    ],
    whatScammersSteal:
      'Small UPI payments, redeem voucher codes, or your gaming and social media logins.',
    safetyTips: [
      'Verify giveaways only on the creator’s official verified channel or inside the game.',
      'Real digital skins and rewards never require a shipping or verification fee.',
      'Ignore DMs from lookalike accounts asking you to claim rewards on external links.',
    ],
    sampleSender: 'GarenaRewards_Support',
    sampleChannel: 'WhatsApp',
    sampleMessage:
      'You have been selected as our Royal Pass & Glacier M416 Skin Giveaway winner! Claim your rare mystery crate reward within 30 minutes at https://freefire-garena-rewards.top/redeem or pay ₹49 shipping verification.',
  },
  {
    id: 'fake-tournaments',
    number: 3,
    title: 'Fake Gaming Tournaments',
    shortLabel: 'Fake Tournaments',
    howItWorks:
      'Scammers advertise college or online esports championships with huge cash prizes on WhatsApp, Discord, or Instagram. Once teams transfer the UPI entry or slot fee to a personal number, the organizer blocks everyone and cancels the event.',
    warningSigns: [
      'Huge prize pools paired with "Last 2 slots left — pay immediately" pressure',
      'Entry fees sent to personal UPI IDs or mobile numbers instead of verified platforms',
      'No official college club, sponsor, or verifiable tournament bracket page',
    ],
    whatScammersSteal:
      'Tournament registration/slot fees paid via UPI and squad members’ contact details.',
    safetyTips: [
      'Confirm college tournaments directly with your campus gaming club or coordinators.',
      'Use only reputable esports platforms—avoid sending UPI money to strangers.',
      'Check past events and organizer history before paying any squad entry fee.',
    ],
    sampleSender: '+91 98450 22190 (Esports Organizer)',
    sampleChannel: 'WhatsApp',
    sampleMessage:
      'College BGMI & Valorant Esports Championship — ₹50,000 Cash Prize Pool! Confirm your squad slot immediately by paying ₹299 tournament registration fee via UPI to esports.slots@okaxis and share screenshot on WhatsApp +91 98450 22190.',
  },
  {
    id: 'account-hacking',
    number: 4,
    title: 'Gaming Account Theft',
    shortLabel: 'Gaming Account Theft',
    howItWorks:
      'Attackers send scary messages on Discord, email, or in-game chat claiming your account was "accidentally reported" or flagged for cheating and will be banned in 2 hours unless you contact a fake admin and share your password or 2FA backup code.',
    warningSigns: [
      'Threat of permanent account ban or inventory deletion within a few hours',
      'Stranger claiming they "mistakenly reported" your Steam/Valorant/BGMI ID',
      'Requests for your password, Steam Guard code, OTP, or 2FA backup codes',
    ],
    whatScammersSteal:
      'Full ownership of your high-level gaming account, rare skins, inventory items, and linked email.',
    safetyTips: [
      'Never share your password, OTP, Steam Guard code, or 2FA backup codes with anyone.',
      'Real game moderators handle ban appeals inside the official game or support portal—never on Discord DMs.',
      'Turn on Two-Factor Authentication (2FA) and use a unique password for your gaming email.',
    ],
    sampleSender: 'noreply@steamcommunlty-support.com',
    sampleChannel: 'Email',
    sampleMessage:
      'SECURITY WARNING: Your Steam & Krafton account was flagged for unfair play and will be permanently banned in 2 hours. Appeal the ban now and enter your 2FA backup code & password at https://steamcommunlty-ban-appeal.online',
  },
  {
    id: 'fake-topups',
    number: 5,
    title: 'Fake Game Top-up and Payment Scams',
    shortLabel: 'Fake Top-up & Payments',
    howItWorks:
      'Fake Telegram channels and Instagram ads offer BGMI UC, Free Fire Diamonds, or Valorant Points at 70%–80% off. After taking an advance UPI payment, they disappear—or trick victims into scanning a QR code and entering their UPI PIN for a fake "cashback refund".',
    warningSigns: [
      'Unrealistic 60%–90% discounts on UC, Diamonds, Robux, or gift cards',
      'Seller insists on advance UPI transfer or gift card codes via Telegram/DM',
      'Asking you to scan a QR code or enter your UPI PIN to receive a refund',
    ],
    whatScammersSteal:
      'Your UPI money, bank balance (via fake refund PIN traps), and saved payment card details.',
    safetyTips: [
      'Buy game top-ups only inside the official game store or authorized partners.',
      'Remember: Entering your UPI PIN or scanning a QR code always sends money, never receives it.',
      'Avoid "cheap UC/diamond" sellers operating only through Telegram or WhatsApp DMs.',
    ],
    sampleSender: '@cheap_uc_store (Telegram)',
    sampleChannel: 'WhatsApp',
    sampleMessage:
      'FLASH STUDENT DEAL: 8,100 BGMI UC for just ₹499 (80% OFF) & 5,000 Diamonds at ₹199! Instant UID top-up — send advance UPI payment to topup.deals@ybl on Telegram @cheap_uc_store. Scan QR & enter UPI PIN for instant cashback refund.',
  },
  {
    id: 'fake-logins',
    number: 6,
    title: 'Suspicious Gaming Links and Fake Login Pages',
    shortLabel: 'Suspicious Links & Logins',
    howItWorks:
      'Scammers build lookalike login websites that copy official Krafton, Garena, Riot, Roblox, or Steam pages using slightly misspelled domains. When a gamer enters their username and password to redeem a reward or fix a session error, the site steals them.',
    warningSigns: [
      'Misspelled domain names (like steamcommunlty instead of steamcommunity)',
      'Extra words added to the URL such as -login-verify, -redeem, or -claim',
      'Unfamiliar domain endings like .xyz, .top, .online, or shortened links',
    ],
    whatScammersSteal:
      'Your gaming username, password, linked Google/Facebook credentials, and saved payment cards.',
    safetyTips: [
      'Check every letter of the website address carefully before typing your password.',
      'Open the official game app or type the official domain yourself instead of tapping message links.',
      'Enable password managers—they refuse to autofill passwords on fake clone websites.',
    ],
    sampleSender: 'Unknown SMS / Discord Link',
    sampleChannel: 'URL',
    sampleMessage:
      'Your Krafton BGMI & Riot Valorant session expired. Sign in right now to protect your inventory and claim rewards: https://krafton-bgmi-login-verify.xyz/signin?claim=reward',
  },
];
