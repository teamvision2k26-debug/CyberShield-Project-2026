import type { SafetyGuide } from '../types';

export const SAFETY_GUIDES: SafetyGuide[] = [
  {
    id: 'guide-otp-fraud',
    category: 'Identity & Access',
    title: '1. Never share OTPs, PINs or passwords.',
    iconName: 'KeyRound',
    tagline: 'Keep one-time codes, UPI PINs, and passwords strictly private.',
    howItWorks: [
      'Scammers pretend to be bank, delivery, or support staff and ask for your OTP.',
      'Sharing the code lets them reset your password or steal money from your account.',
    ],
    redFlags: [
      'Anyone calling or texting to ask for an OTP, PIN, or password.',
      'Unexpected OTP messages arriving when you did not log in.',
    ],
    protectionRules: [
      'Never share OTPs, UPI PINs, ATM PINs, or passwords with anyone.',
      'Read the full OTP message to check the amount before typing it.',
    ],
    emergencySteps: [
      'Change your email, banking, and social passwords immediately.',
      'Call your bank and dial 1930 right away.',
    ],
    helpline: 'National Cybercrime Helpline: 1930',
  },
  {
    id: 'guide-phishing-attacks',
    category: 'Web Security',
    title: '2. Avoid suspicious links and fake websites.',
    iconName: 'Fish',
    tagline: 'Check the web address spelling before clicking links or signing in.',
    howItWorks: [
      'Fraudsters send urgent SMS or emails with lookalike bank or reward links.',
      'The fake login page captures any password or card details you enter.',
    ],
    redFlags: [
      'Misspelled website links (like paypa1 or .xyz/.top) or shortened URLs.',
      'Panic messages claiming your account will be closed today.',
    ],
    protectionRules: [
      'Never click unexpected message links—type the official website yourself.',
      'Verify the exact website domain in your browser bar before signing in.',
    ],
    emergencySteps: [
      'Reset your password immediately from the real official website or app.',
      'Sign out of all active devices in your security settings.',
    ],
    helpline: 'CERT-In / National Cybercrime Helpline: 1930',
  },
  {
    id: 'guide-banking-fraud',
    category: 'Financial Protection',
    title: '3. Never allow unknown people to access your screen.',
    iconName: 'Landmark',
    tagline: 'Do not install screen-sharing apps when asked by callers.',
    howItWorks: [
      'Fake support callers warn of a blocked card and tell you to install AnyDesk or TeamViewer.',
      'Once connected, they watch your live screen to steal passwords and OTPs.',
    ],
    redFlags: [
      'Caller insisting you download a screen-sharing or remote-access app.',
      'Threats that your KYC expired or bank account will freeze today.',
    ],
    protectionRules: [
      'Banks and real support teams never ask to share or view your screen.',
      'Never install AnyDesk, TeamViewer, or unknown APK files for strangers.',
    ],
    emergencySteps: [
      'Turn off mobile internet (Airplane Mode) and delete the app immediately.',
      'Call your bank to freeze NetBanking and dial 1930.',
    ],
    helpline: 'Toll-free 1930 / Bank Card Block Helpline',
  },
  {
    id: 'guide-fake-jobs',
    category: 'Employment Scams',
    title: '4. Verify job offers before paying fees.',
    iconName: 'Briefcase',
    tagline: 'Real companies never ask candidates to pay fees or task deposits.',
    howItWorks: [
      'Unsolicited WhatsApp or Telegram messages offer high daily pay for easy tasks.',
      'After tiny starter payouts, they demand upfront deposits you cannot withdraw.',
    ],
    redFlags: [
      'Unrealistic pay for liking videos, rating hotels, or simple data entry.',
      'Requests for registration fees, training fees, or prepaid task deposits.',
    ],
    protectionRules: [
      'Never pay money to get a job or unlock part-time earnings.',
      'Confirm job openings directly on the company’s official careers website.',
    ],
    emergencySteps: [
      'Stop sending money immediately and block the sender.',
      'Save chat screenshots and report the fraud at cybercrime.gov.in.',
    ],
    helpline: 'National Cybercrime Helpline: 1930',
  },
  {
    id: 'guide-social-media',
    category: 'Social Engineering',
    title: '5. Confirm money requests from friends.',
    iconName: 'Users',
    tagline: 'Always call on their saved number before sending emergency cash.',
    howItWorks: [
      'Scammers hack or clone a friend’s Instagram, Facebook, or WhatsApp profile.',
      'They message you claiming a sudden emergency and ask for urgent UPI money.',
    ],
    redFlags: [
      'A friend messaging from a new account asking for fast UPI cash.',
      'Refusing to answer a quick phone call or voice note to confirm.',
    ],
    protectionRules: [
      'Call your friend on their real saved phone number before sending money.',
      'Never share screenshots of verification links or login codes.',
    ],
    emergencySteps: [
      'Warn your friend and report the fake profile on the social platform.',
      'If money was sent, contact your bank and dial 1930 immediately.',
    ],
    helpline: 'Platform Safety Desk / Helpline 1930',
  },
  {
    id: 'guide-fake-helplines',
    category: 'Consumer Fraud',
    title: '6. Use official customer-care numbers.',
    iconName: 'PhoneCall',
    tagline: 'Only trust support numbers found inside the official app or website.',
    howItWorks: [
      'Fraudsters post fake 10-digit mobile numbers inside sponsored search ads.',
      'When you call for help, they ask for a ₹5 "verification payment" to steal card details.',
    ],
    redFlags: [
      'Customer support listed as a personal 10-digit mobile number instead of toll-free.',
      'Agent asking you to pay ₹1–₹5 or install an app to resolve an issue.',
    ],
    protectionRules: [
      'Get helpline numbers only from the official mobile app or back of your card.',
      'Do not trust phone numbers shown in sponsored search results.',
    ],
    emergencySteps: [
      'Disconnect the call right away if asked for OTP, PIN, or a small payment.',
      'Report unauthorized charges to your bank immediately.',
    ],
    helpline: 'National Consumer Helpline: 1915 / Cybercrime 1930',
  },
  {
    id: 'guide-ecommerce-scams',
    category: 'Consumer Fraud',
    title: '7. Shop only on trusted websites.',
    iconName: 'ShoppingBag',
    tagline: 'Avoid unknown social media stores offering unbelievable discounts.',
    howItWorks: [
      'Fake shopping ads show 80% off deals with urgent countdown timers.',
      'After prepaid payment, the item never arrives or a worthless fake is sent.',
    ],
    redFlags: [
      'Impossible prices (like a brand-new phone for ₹14,999).',
      'No verified physical address, missing reviews, or prepaid-only UPI payment.',
    ],
    protectionRules: [
      'Shop on well-known, verified marketplaces with buyer protection.',
      'Check website spelling and independent reviews before paying.',
    ],
    emergencySteps: [
      'Contact your bank or card issuer right away to request a chargeback.',
      'Report fake shopping portals at consumerhelpline.gov.in (1915).',
    ],
    helpline: 'National Consumer Helpline: 1915',
  },
  {
    id: 'guide-upi-scams',
    category: 'Payment Security',
    title: '8. Report suspicious calls, messages and transactions.',
    iconName: 'QrCode',
    tagline: 'Act fast—dial 1930 or report at cybercrime.gov.in immediately.',
    howItWorks: [
      'Scammers pressure you with fake UPI/QR refund traps or threatening calls.',
      'Reporting quickly helps banks freeze stolen money before it is withdrawn.',
    ],
    redFlags: [
      'Being told to scan a QR code or enter your UPI PIN to "receive" money.',
      'Threatening calls claiming police detention, customs hold, or account freeze.',
    ],
    protectionRules: [
      'Remember: Receiving money never requires a UPI PIN or QR code scan.',
      'Save chat screenshots, phone numbers, and transaction IDs (UTR) and report fast.',
    ],
    emergencySteps: [
      'Dial 1930 immediately to freeze fraudulent UPI or bank transfers.',
      'File a detailed report on cybercrime.gov.in and block the scammer.',
    ],
    helpline: 'National Cybercrime Helpline: 1930 / cybercrime.gov.in',
  },
];
