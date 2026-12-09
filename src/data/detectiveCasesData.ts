import type { GameCategory } from '../types';
import type { GameDifficultyTier } from './cyberGamesData';

export interface ClueItem {
  id: string;
  label: string;
  value: string;
  isThreatClue: boolean;
  reason: string;
}

export interface CaseArtifact {
  id: string;
  title: string;
  kind: 'message' | 'browser' | 'call' | 'audit';
  summary: string;
  items: ClueItem[];
}

export interface DetectiveCaseLevel {
  level: number;
  caseCode: string;
  difficulty: GameDifficultyTier;
  category: GameCategory;
  title: string;
  briefing: string;
  suspectAlias: string;
  threatChoices: { id: string; label: string }[];
  correctThreatId: string;
  actionChoices: { id: string; label: string }[];
  correctActionId: string;
  deductionExplanation: string;
  artifacts: CaseArtifact[];
}

export const DETECTIVE_CASES: DetectiveCaseLevel[] = [
  {
    level: 1,
    caseCode: 'CASE-01',
    difficulty: 'Rookie',
    category: 'phishing_url',
    title: 'The Scholarship Portal Trap',
    briefing:
      'A college student received an urgent message promising a ₹25,000 National Merit Grant. Inspect the message and login page logs to uncover 3 threat clues, then identify the scam.',
    suspectAlias: 'Sender: MeritGrant-Alerts',
    artifacts: [
      {
        id: 'art-1-msg',
        title: 'SMS & Link Log',
        kind: 'message',
        summary: 'Captured message sent to student inbox at 10:14 AM',
        items: [
          {
            id: 'c1-header',
            label: 'Academic Cycle Notice',
            value: 'National Merit Scholarship Cycle 2026-27 notification header',
            isThreatClue: false,
            reason: 'Standard academic calendar references alone do not confirm or prove fraud.',
          },
          {
            id: 'c1-domain',
            label: 'Portal URL',
            value: 'http://nat1onal-scholarship-gov.xyz/claim-now',
            isThreatClue: true,
            reason:
              'Uses character swap ("nat1onal" with digit 1), unencrypted HTTP, and a cheap .xyz domain instead of official scholarships.gov.in.',
          },
          {
            id: 'c1-urgency',
            label: 'Countdown Warning',
            value: '"Seat & grant expire in 18 minutes if bank details are not verified immediately!"',
            isThreatClue: true,
            reason:
              'Artificial countdown pressure tries to stop victims from double-checking with their college office.',
          },
        ],
      },
      {
        id: 'art-1-web',
        title: 'Web Form Capture',
        kind: 'browser',
        summary: 'Fields requested on the destination webpage',
        items: [
          {
            id: 'c1-title',
            label: 'Page Banner',
            value: 'Displays official-looking blue header with student scholarship emblem',
            isThreatClue: false,
            reason: 'Logos and page banners can be copied easily from any real website; inspect requested fields and URL instead.',
          },
          {
            id: 'c1-cvv',
            label: 'Sensitive Payment Fields',
            value: 'Form demands Debit Card 16-digit number, Expiry Date, CVV, and ATM PIN',
            isThreatClue: true,
            reason:
              'Receiving a scholarship only requires verified bank account / IFSC details—never a Debit Card CVV or ATM PIN.',
          },
        ],
      },
    ],
    threatChoices: [
      { id: 'phish', label: 'Credential & Card Phishing via Lookalike Website' },
      { id: 'ransom', label: 'Encrypted Ransomware File Lock' },
      { id: 'wifi', label: 'Public Wi-Fi Router Misconfiguration' },
      { id: 'safe', label: 'Legitimate Government Scholarship Portal' },
    ],
    correctThreatId: 'phish',
    actionChoices: [
      { id: 'act-enter', label: 'Enter card CVV quickly before the 18-minute timer expires' },
      { id: 'act-verify', label: 'Close the .xyz page, never share card PIN/CVV, and verify on official .gov.in portal' },
      { id: 'act-forward', label: 'Forward the link to classmates so they can check it too' },
      { id: 'act-reply', label: 'Reply with Aadhaar photo to confirm student identity' },
    ],
    correctActionId: 'act-verify',
    deductionExplanation:
      'Lookalike .xyz domains combined with urgency timers and card CVV/PIN requests are classic phishing traps designed to steal banking credentials.',
  },
  {
    level: 2,
    caseCode: 'CASE-02',
    difficulty: 'Rookie',
    category: 'real_or_fake',
    title: 'The Urgent Customs Parcel Call',
    briefing:
      'A citizen got a panicked call claiming an international parcel in their name holds illegal items and requires an instant clearance fee. Find all 3 threat clues.',
    suspectAlias: 'Caller ID: +881-409-22910',
    artifacts: [
      {
        id: 'art-2-call',
        title: 'Call Transcript & Metadata',
        kind: 'call',
        summary: 'Recorded VoIP call & follow-up payment prompt',
        items: [
          {
            id: 'c2-prefix',
            label: 'Incoming Line Prefix',
            value: 'Caller dialed from +881 virtual/satellite VoIP number posing as Mumbai Customs Police',
            isThreatClue: true,
            reason:
              'Domestic Indian customs or police departments never contact citizens from +881/+882 international virtual lines.',
          },
          {
            id: 'c2-address',
            label: 'Local Pin Code Mention',
            value: 'Caller reads victim city and residential pin code from leaked e-commerce data',
            isThreatClue: false,
            reason: 'Scammers often read leaked postal details to sound official, so pin code alone is not the technical attack vector.',
          },
          {
            id: 'c2-upi',
            label: 'Fine Collection Handle',
            value: 'Demands ₹14,500 "bail/clearance" transfer to personal UPI customs.helpdesk99@ybl',
            isThreatClue: true,
            reason:
              'Government fines and court fees are never collected over personal UPI handles or phone coercion.',
          },
        ],
      },
      {
        id: 'art-2-trace',
        title: 'Tracking Link Trace',
        kind: 'browser',
        summary: 'Link texted during the call as "Arrest Warrant Copy"',
        items: [
          {
            id: 'c2-ref',
            label: 'Reference Label',
            value: 'Shows alphanumeric dossier string Ref #IND-2026',
            isThreatClue: false,
            reason: 'Any scammer can type a random reference string in plain text.',
          },
          {
            id: 'c2-short',
            label: 'Masked Redirect URL',
            value: 'Uses shortened link bit.ly/courier-fine-pay instead of an official .gov.in portal',
            isThreatClue: true,
            reason:
              'Shortened links hide fake warrant portals and malicious payment pages; official agencies never serve warrants via bit.ly.',
          },
        ],
      },
    ],
    threatChoices: [
      { id: 'impersonation', label: 'Authority Impersonation & Fake Courier Extortion Scam' },
      { id: 'bluetooth', label: 'Bluetooth Speaker Pairing Interference' },
      { id: 'cookie', label: 'Normal Browser Cookie Consent Notice' },
      { id: 'safe', label: 'Routine Official Customs Duty Notice' },
    ],
    correctThreatId: 'impersonation',
    actionChoices: [
      { id: 'act-pay', label: 'Transfer ₹14,500 immediately to avoid arrest' },
      { id: 'act-stay', label: 'Stay on the video call for 3 hours as ordered' },
      { id: 'act-hangup', label: 'Disconnect immediately, send zero money, and report on Chakshu / dial 1930' },
      { id: 'act-card', label: 'Share passport copy over WhatsApp to clear name' },
    ],
    correctActionId: 'act-hangup',
    deductionExplanation:
      'There is no "digital arrest" or phone-call bail settlement in Indian law. Disconnecting and reporting caller numbers protects victims from extortion.',
  },
  {
    level: 3,
    caseCode: 'CASE-03',
    difficulty: 'Rookie',
    category: 'otp_fraud',
    title: 'The Midnight Account Hijack',
    briefing:
      'A victim nearly lost access to their bank app after "Customer Support" offered help reversing a double charge. Audit the conversation and device logs to spot 3 clues.',
    suspectAlias: 'Caller: Bank-Support-04',
    artifacts: [
      {
        id: 'art-3-msg',
        title: 'SMS & Voice Log',
        kind: 'message',
        summary: 'Messages received during the 11:40 PM support call',
        items: [
          {
            id: 'c3-hours',
            label: 'Support Availability',
            value: 'Note states genuine bank card-blocking helplines run 24/7',
            isThreatClue: false,
            reason: '24/7 helpline availability itself is normal—check what the caller is asking you to do.',
          },
          {
            id: 'c3-otp',
            label: 'OTP Warning Contradiction',
            value: 'Bank SMS says "OTP 482910 — DO NOT SHARE WITH ANYONE", yet caller asks you to read it aloud',
            isThreatClue: true,
            reason:
              'Legitimate bank staff NEVER ask for a One-Time Password. Reading it hands full transaction control to the attacker.',
          },
          {
            id: 'c3-remote',
            label: 'Remote App Request',
            value: 'Caller insists on installing "QuickSupport / AnyDesk" so they can "fix the refund bug"',
            isThreatClue: true,
            reason:
              'Remote-access apps let fraudsters mirror your screen, read incoming OTPs silently, and initiate transfers.',
          },
        ],
      },
      {
        id: 'art-3-audit',
        title: 'Device Security Audit',
        kind: 'audit',
        summary: 'Phone permission & network state captured at 11:42 PM',
        items: [
          {
            id: 'c3-wifi',
            label: 'Home Wi-Fi Status',
            value: 'Phone connected to WPA2 home router "HomeFiber_5G"',
            isThreatClue: false,
            reason: 'A private WPA2 password-protected home Wi-Fi connection is normal.',
          },
          {
            id: 'c3-perm',
            label: 'Accessibility Permission Alert',
            value: 'Unknown remote-control app granted Accessibility & Screen Cast access at 11:42 PM',
            isThreatClue: true,
            reason:
              'Accessibility permission lets an attacker control taps and capture banking PINs directly on your screen.',
          },
        ],
      },
    ],
    threatChoices: [
      { id: 'vishing', label: 'OTP Vishing & Remote Screen-Takeover Attack' },
      { id: 'hardware', label: 'Faulty Phone Charging Cable' },
      { id: 'update', label: 'Scheduled OS Security Patch' },
      { id: 'safe', label: 'Verified Official Refund Procedure' },
    ],
    correctThreatId: 'vishing',
    actionChoices: [
      { id: 'act-read', label: 'Read the 6-digit OTP aloud so refund finishes faster' },
      { id: 'act-uninstall', label: 'End call, disconnect internet, remove remote-control app, change passwords & call bank / 1930' },
      { id: 'act-leave', label: 'Keep AnyDesk running overnight for bank inspection' },
      { id: 'act-pin', label: 'Type your UPI PIN while screen sharing is active' },
    ],
    correctActionId: 'act-uninstall',
    deductionExplanation:
      'Cutting network access, uninstalling remote screen-sharing tools immediately, and notifying your bank stops unauthorized transfers.',
  },
  {
    level: 4,
    caseCode: 'CASE-04',
    difficulty: 'Rookie',
    category: 'fake_job',
    title: 'The Phantom Remote Job Offer',
    briefing:
      'An engineering graduate was lured into a "Part-Time Social Media Rating Job" that locked their earnings. Examine the recruiter chat and payout ledger to flag 3 clues.',
    suspectAlias: 'Recruiter: HR-Maya-Global',
    artifacts: [
      {
        id: 'art-4-msg',
        title: 'Recruiter Chat Transcript',
        kind: 'message',
        summary: 'Initial onboarding messages sent via messaging app',
        items: [
          {
            id: 'c4-hours',
            label: 'Schedule Mention',
            value: '"Flexible evening work hours from home for students & freshers"',
            isThreatClue: false,
            reason: 'Flexible remote hours can exist in legitimate jobs—look at payment demands and software sources.',
          },
          {
            id: 'c4-deposit',
            label: 'Prepaid Task Deposit',
            value: '"Pay ₹3,000 VIP Task Fee upfront to unlock ₹6,000 daily video-liking earnings"',
            isThreatClue: true,
            reason:
              'Real employers pay employees—requiring upfront "security deposits" or prepaid tasks is an advance-fee scam.',
          },
          {
            id: 'c4-apk',
            label: 'Direct Installer File',
            value: 'Sends "WorkPortal_v4.apk" file directly in chat instead of Play Store / App Store',
            isThreatClue: true,
            reason:
              'Side-loaded APK files from chat frequently contain spyware that steals SMS OTPs and contacts.',
          },
        ],
      },
      {
        id: 'art-4-ledger',
        title: 'Fake Dashboard Audit',
        kind: 'audit',
        summary: 'Inspection of the recruiter wallet portal',
        items: [
          {
            id: 'c4-logo',
            label: 'Corporate Banner Image',
            value: 'Header renders clean company banner graphics',
            isThreatClue: false,
            reason: 'Visual polish does not make a platform legitimate.',
          },
          {
            id: 'c4-tax',
            label: 'Locked Withdrawal Fee',
            value: 'Shows fake ₹18,500 balance but blocks payout unless ₹12,000 "Tax Unlock Fee" is paid',
            isThreatClue: true,
            reason:
              'Fake wallet dashboards inflate numbers and keep demanding extra "tax/unlock" fees—withdrawals never succeed.',
          },
        ],
      },
    ],
    threatChoices: [
      { id: 'jobscam', label: 'Prepaid Task / Advance-Fee Job Scam + Spyware APK' },
      { id: 'ddos', label: 'Enterprise Server Bandwidth Outage' },
      { id: 'printer', label: 'Office Printer Driver Conflict' },
      { id: 'safe', label: 'Verified Corporate Internship' },
    ],
    correctThreatId: 'jobscam',
    actionChoices: [
      { id: 'act-tax', label: 'Pay ₹12,000 unlock fee to withdraw the ₹18,500 balance' },
      { id: 'act-apk', label: 'Install the chat APK and grant all SMS permissions' },
      { id: 'act-stop', label: 'Pay zero fees, avoid installing APKs, leave the group, and report scam accounts on 1930' },
      { id: 'act-borrow', label: 'Borrow money to reach higher VIP task tiers' },
    ],
    correctActionId: 'act-stop',
    deductionExplanation:
      'Advance-fee task scams always trap victims into escalating deposits while never paying out. Legitimate employers never charge onboarding deposits or distribute chat APKs.',
  },
  {
    level: 5,
    caseCode: 'CASE-05',
    difficulty: 'Intermediate',
    category: 'otp_fraud',
    title: 'Midnight Power Cut Threat',
    briefing:
      'A family received an SMS at 9:15 PM warning their home electricity meter would be disconnected at 9:30 PM unless they called a personal mobile number. Find all 4 threat clues.',
    suspectAlias: 'Sender: +91-78451-99012',
    artifacts: [
      {
        id: 'art-5-sms',
        title: 'Utility SMS Capture',
        kind: 'message',
        summary: 'Text received on homeowner phone at 9:15 PM',
        items: [
          {
            id: 'c5-sender',
            label: '10-Digit Personal Sender',
            value: 'SMS arrived from ordinary mobile +91-78451-99012 instead of official utility short code (e.g., BESCOM)',
            isThreatClue: true,
            reason: 'Real electricity boards use registered 6-letter DLT sender IDs—never personal 10-digit mobile numbers.',
          },
          {
            id: 'c5-date',
            label: 'Current Month Label',
            value: 'Message mentions the current billing month cleanly',
            isThreatClue: false,
            reason: 'Stating the current month is normal phrasing and proves nothing by itself.',
          },
          {
            id: 'c5-cutoff',
            label: '15-Minute Disconnection Threat',
            value: '"Your electricity supply will be cut tonight at 9:30 PM sharp because last month bill was not updated"',
            isThreatClue: true,
            reason: 'Electricity boards send formal written notices days in advance—never 15-minute late-night disconnection threats.',
          },
        ],
      },
      {
        id: 'art-5-call',
        title: 'Follow-Up Support Portal',
        kind: 'browser',
        summary: 'Actions demanded by the fake bill officer',
        items: [
          {
            id: 'c5-link',
            label: 'Unverified Payment Domain',
            value: 'http://power-bill-fastpay.top/meter-update requests ₹10 verification card charge',
            isThreatClue: true,
            reason: 'Fake ".top" site uses a tiny ₹10 charge to capture your full card number, CVV, and net-banking login.',
          },
          {
            id: 'c5-app',
            label: 'WhatsApp Screen-Share Demand',
            value: 'Agent tells victim to tap WhatsApp Screen Share so they can "verify meter ID"',
            isThreatClue: true,
            reason: 'Scammers abuse WhatsApp Screen Share to watch incoming bank OTPs while draining the victim’s account.',
          },
        ],
      },
    ],
    threatChoices: [
      { id: 'utility', label: 'Fake Utility Disconnection & Screen-Share Card Harvest' },
      { id: 'surge', label: 'Smart Meter Hardware Voltage Surge' },
      { id: 'tax', label: 'Normal Municipal Tax Renewal' },
      { id: 'safe', label: 'Official Electricity Board Receipt' },
    ],
    correctThreatId: 'utility',
    actionChoices: [
      { id: 'act-pay10', label: 'Pay ₹10 via the .top link while sharing WhatsApp screen' },
      { id: 'act-checkapp', label: 'Check actual bill balance inside official electricity board app / website and block the number' },
      { id: 'act-cash', label: 'Send OTP to prove previous month payment' },
      { id: 'act-forward', label: 'Ask neighbors to call the +91-78451-99012 number' },
    ],
    correctActionId: 'act-checkapp',
    deductionExplanation:
      'Utility cutoff scams rely on panic ("cut tonight in 15 mins") plus ₹10 micro-payments on fake portals to steal banking credentials and OTPs.',
  },
  {
    level: 6,
    caseCode: 'CASE-06',
    difficulty: 'Intermediate',
    category: 'otp_fraud',
    title: 'The Marketplace Sofa Buyer Trap',
    briefing:
      'A student listed a study desk online for ₹4,500. An eager buyer offered instant full payment via a "Merchant QR Code" without even inspecting the desk. Find all 4 threat clues.',
    suspectAlias: 'Buyer: Vikram-Trader88',
    artifacts: [
      {
        id: 'art-6-chat',
        title: 'Marketplace Chat Log',
        kind: 'message',
        summary: 'Messages exchanged after listing went live',
        items: [
          {
            id: 'c6-noinspect',
            label: 'No Inspection / Instant Offer',
            value: 'Agreed to full price within 45 seconds without asking item condition or pickup address',
            isThreatClue: true,
            reason: 'Rushing past normal inspection details to force an immediate payment flow is a prime marketplace scam indicator.',
          },
          {
            id: 'c6-qrclaim',
            label: 'QR-to-Receive Lie',
            value: '"Scan my WhatsApp QR code and enter your UPI PIN—this is required to RECEIVE ₹4,500"',
            isThreatClue: true,
            reason: 'Golden rule of UPI: You NEVER scan a QR code or enter a UPI PIN to receive money—PIN only authorizes debits!',
          },
          {
            id: 'c6-itemname',
            label: 'Listing Title Reference',
            value: 'Chat header shows "Wooden Study Desk — Used"',
            isThreatClue: false,
            reason: 'The item title is generated by the seller listing itself.',
          },
        ],
      },
      {
        id: 'art-6-upi',
        title: 'UPI App Prompt Capture',
        kind: 'audit',
        summary: 'Decoded intent shown inside the victim UPI app before confirmation',
        items: [
          {
            id: 'c6-paybtn',
            label: 'Action Verb Mismatch',
            value: 'Screen explicitly displays "PAYING TO merchant.collect44@okaxis · ₹4,500" with Pay button',
            isThreatClue: true,
            reason: '"PAYING TO" proves money will leave your account, not enter it.',
          },
          {
            id: 'c6-split',
            label: 'Pre-Test ₹1 Trick',
            value: 'Scammer previously sent ₹10 first to build false trust before sending the ₹4,500 collect trap',
            isThreatClue: true,
            reason: 'Sending ₹1–₹10 first is a classic confidence trick before launching a high-value collect/QR debit.',
          },
        ],
      },
    ],
    threatChoices: [
      { id: 'upicollect', label: 'Reverse UPI QR / Collect Request Fraud' },
      { id: 'courier', label: 'Standard Cash-on-Delivery Packaging' },
      { id: 'refund', label: 'Verified Marketplace Escrow Payout' },
      { id: 'wifi', label: 'NFC Card Reader Hardware Glitch' },
    ],
    correctThreatId: 'upicollect',
    actionChoices: [
      { id: 'act-pin', label: 'Enter UPI PIN because ₹10 arrived earlier' },
      { id: 'act-decline', label: 'Decline the collect request immediately, never scan buyer QR codes to receive funds, and block user' },
      { id: 'act-try', label: 'Test with another bank account PIN just in case' },
      { id: 'act-share', label: 'Send debit card number for direct transfer' },
    ],
    correctActionId: 'act-decline',
    deductionExplanation:
      'Receiving money over UPI requires zero PIN entry and zero QR scanning. Any screen saying "Pay" or asking for a PIN takes money OUT of your bank.',
  },
  {
    level: 7,
    caseCode: 'CASE-07',
    difficulty: 'Intermediate',
    category: 'real_or_fake',
    title: 'The Hijacked Best-Friend DM',
    briefing:
      'At 12:10 AM, a friend’s Instagram account messaged asking for an urgent ₹6,000 hospital bill transfer because their UPI app "stopped working." Spot all 4 threat clues.',
    suspectAlias: 'Account: @aarav_real_99',
    artifacts: [
      {
        id: 'art-7-dm',
        title: 'Direct Message Thread',
        kind: 'message',
        summary: 'Late-night messages from friend’s handle',
        items: [
          {
            id: 'c7-handle',
            label: 'Follower Count Check',
            value: 'Profile has photos of Aarav posted months ago',
            isThreatClue: false,
            reason: 'Because attackers hijacked Aarav’s real account, old photos remain visible—watch the behavior and payment handle instead.',
          },
          {
            id: 'c7-nocall',
            label: 'Refusal to Voice Call',
            value: '"Bro stuck in silent ICU ward, CANNOT pick up calls! Just send fast will return morning!!"',
            isThreatClue: true,
            reason: 'Refusing any live voice verification is the #1 sign an attacker is operating a compromised account.',
          },
          {
            id: 'c7-vpa',
            label: 'Unrelated Beneficiary Name',
            value: 'Provided UPI ID resolves to "Ramesh Kumar Enterprises (rk9021@ybl)" instead of Aarav',
            isThreatClue: true,
            reason: 'Receiving VPA belongs to a stranger/mule account unrelated to your friend.',
          },
        ],
      },
      {
        id: 'art-7-audit',
        title: 'Security & Login Audit',
        kind: 'audit',
        summary: 'Clues from the previous link Aarav clicked earlier that day',
        items: [
          {
            id: 'c7-vote',
            label: 'Earlier "Vote For Me" Bait',
            value: 'Aarav had typed his Instagram login + OTP into "insta-contest-vote26.xyz" hours earlier',
            isThreatClue: true,
            reason: 'Reveals how the attacker hijacked the real account via a contest-voting phishing link.',
          },
          {
            id: 'c7-bio',
            label: 'Suspicious Bio Switch',
            value: 'Profile bio changed quietly at 11:55 PM to promote crypto "double money" screenshots',
            isThreatClue: true,
            reason: 'Attackers modify hijacked accounts to run parallel investment and emergency loan scams.',
          },
        ],
      },
    ],
    threatChoices: [
      { id: 'hijack', label: 'Compromised Social Account Impersonation Scam' },
      { id: 'glitch', label: 'Instagram Server Timezone Display Glitch' },
      { id: 'normal', label: 'Normal Hospital Billing Request' },
      { id: 'ad', label: 'Authorized Brand Sponsorship Campaign' },
    ],
    correctThreatId: 'hijack',
    actionChoices: [
      { id: 'act-send', label: 'Transfer ₹6,000 quickly so your friend stays safe' },
      { id: 'act-call', label: 'Call Aarav directly on his saved phone number / family, send ₹0, and warn mutual friends' },
      { id: 'act-vote', label: 'Click the voting link too to unlock Aarav’s account' },
      { id: 'act-otp', label: 'Send your own Instagram recovery code to test' },
    ],
    correctActionId: 'act-call',
    deductionExplanation:
      'Always verify midnight emergency money DMs via a direct phone call on a saved number. Account hijackers hide behind "cannot talk" excuses and use stranger VPAs.',
  },
  {
    level: 8,
    caseCode: 'CASE-08',
    difficulty: 'Intermediate',
    category: 'real_or_fake',
    title: 'Browser Scareware Lockdown',
    briefing:
      'While researching a school assignment, a loud siren sounded and a full-screen red alert claimed Windows Defender locked the laptop due to "Trojan Spyware." Spot all 4 clues.',
    suspectAlias: 'Popup Host: win-alert-fix44.info',
    artifacts: [
      {
        id: 'art-8-web',
        title: 'Browser Window Forensics',
        kind: 'browser',
        summary: 'URL bar & page script behavior during the alarm',
        items: [
          {
            id: 'c8-domain',
            label: 'Browser Address Origin',
            value: 'Hosted inside browser tab at http://win-alert-fix44.info/lockscreen (NOT Microsoft Settings)',
            isThreatClue: true,
            reason: 'Genuine OS security alerts come from local system Defender windows—never a random .info web URL.',
          },
          {
            id: 'c8-fullscreen',
            label: 'Fake Fullscreen Trap',
            value: 'JavaScript trapped browser in fullscreen mode playing looped alarm audio to mimic an OS lock',
            isThreatClue: true,
            reason: 'Scareware pages lock fullscreen and play sirens purely for panic; pressing ESC or Ctrl+W closes them.',
          },
          {
            id: 'c8-logo',
            label: 'OS Window Icon Copy',
            value: 'Displays four-square operating system logo graphic inside HTML canvas',
            isThreatClue: false,
            reason: 'Webpages can render any image graphic—it proves zero system authority.',
          },
        ],
      },
      {
        id: 'art-8-call',
        title: 'On-Screen Support Box',
        kind: 'call',
        summary: 'Instructions inside the red dialog box',
        items: [
          {
            id: 'c8-toll',
            label: 'Toll-Free Bait Line',
            value: 'Orders user: "Do NOT restart PC! Call Microsoft Support +1-888-009-4411 immediately"',
            isThreatClue: true,
            reason: 'Microsoft never places 1-888 support hotlines inside browser popups—callers install remote tools and charge fake repair fees.',
          },
          {
            id: 'c8-exe',
            label: 'Auto-Triggered File Prompt',
            value: 'Background script silently attempted downloading "SecurityPatch_Setup.exe"',
            isThreatClue: true,
            reason: 'Drive-by .exe downloads from untrusted popup domains attempt to install real trojans or adware.',
          },
        ],
      },
    ],
    threatChoices: [
      { id: 'scareware', label: 'Browser Scareware & Fake Tech-Support Trap' },
      { id: 'ram', label: 'Laptop RAM Memory Hardware Failure' },
      { id: 'bios', label: 'Official Motherboard BIOS Update' },
      { id: 'safe', label: 'Authentic Windows Defender Quarantine Prompt' },
    ],
    correctThreatId: 'scareware',
    actionChoices: [
      { id: 'act-call', label: 'Call the +1-888 number and allow remote desktop fixes' },
      { id: 'act-run', label: 'Run SecurityPatch_Setup.exe to stop the siren' },
      { id: 'act-close', label: 'Do NOT call or run downloads—press ESC / Ctrl+W (or Task Manager), delete any unrun file, and scan locally' },
      { id: 'act-card', label: 'Pay the $99 instant cleanup fee shown on screen' },
    ],
    correctActionId: 'act-close',
    deductionExplanation:
      'Tech-support scareware is just a noisy webpage disguised as a system crash. Closing the browser tab cleanly removes the illusion with zero harm.',
  },
  {
    level: 9,
    caseCode: 'CASE-09',
    difficulty: 'Intermediate',
    category: 'lottery_scam',
    title: 'The Free Battle-Pass Generator',
    briefing:
      'A young gamer clicked a YouTube comment promising 10,000 free Battle Coins and lost their entire gaming + email account. Find all 4 threat clues.',
    suspectAlias: 'Site: bgmi-free-uc-claim26.top',
    artifacts: [
      {
        id: 'art-9-web',
        title: 'Reward Generator Website',
        kind: 'browser',
        summary: 'Captured HTML form and redirect trace',
        items: [
          {
            id: 'c9-url',
            label: 'Suspicious Generator Domain',
            value: 'Hosted at http://bgmi-free-uc-claim26.top instead of publisher official domain',
            isThreatClue: true,
            reason: 'Legitimate game publishers never distribute currency via third-party ".top" generator sites.',
          },
          {
            id: 'c9-ticker',
            label: 'Fake Live Winner Feed',
            value: 'Scrolling widget claims "Player_912 claimed 10,000 Coins 3 seconds ago"',
            isThreatClue: true,
            reason: 'Simulated live claim tickers are hardcoded JavaScript loops meant to manufacture false FOMO.',
          },
          {
            id: 'c9-login',
            label: 'Password & Linked Email Harvest',
            value: 'Step 2 asks for linked Google/Apple Email + Password to "inject coins into inventory"',
            isThreatClue: true,
            reason: 'Real game events only ever need a public Player UID—never your email password or social login.',
          },
        ],
      },
      {
        id: 'art-9-audit',
        title: 'Chat & Mod File Audit',
        kind: 'audit',
        summary: 'Additional verification step shown after login submit',
        items: [
          {
            id: 'c9-theme',
            label: 'Game Skin Art',
            value: 'Page uses high-resolution wallpaper copied from Season 14 promo art',
            isThreatClue: false,
            reason: 'Promo artwork is public and easily stolen by phishing templates.',
          },
          {
            id: 'c9-apk',
            label: 'Human Verification Mod',
            value: '"Complete Human Verification by installing CoinUnlocker_Mod.apk and allowing SMS access"',
            isThreatClue: true,
            reason: 'Fake "human verification" downloads drop info-stealer malware and hijack SMS 2FA codes.',
          },
        ],
      },
    ],
    threatChoices: [
      { id: 'gamingphish', label: 'Gaming Reward Generator Phishing & Stealer APK' },
      { id: 'ping', label: 'High Server Latency Ping Spike' },
      { id: 'patch', label: 'Official Season Balance Patch Notes' },
      { id: 'safe', label: 'Authorized Esports Tournament Giveaway' },
    ],
    correctThreatId: 'gamingphish',
    actionChoices: [
      { id: 'act-pass', label: 'Use a secondary email password to claim coins' },
      { id: 'act-secure', label: 'Never enter passwords on reward sites—change compromised passwords immediately, enable 2FA & uninstall unknown APKs' },
      { id: 'act-share', label: 'Share the generator in squad chat so everyone tests it' },
      { id: 'act-ignore', label: 'Ignore the login even after typing password' },
    ],
    correctActionId: 'act-secure',
    deductionExplanation:
      'There are no legitimate free coin/diamond generators. Any site requesting account passwords or APK installs for "human verification" steals accounts.',
  },
  {
    level: 10,
    caseCode: 'CASE-10',
    difficulty: 'Intermediate',
    category: 'phishing_url',
    title: 'Double-Extension Resume Malware',
    briefing:
      'A college placement coordinator opened an applicant file from an unsolicited email and noticed unusual background network traffic. Find all 4 threat clues.',
    suspectAlias: 'Sender: hr-campus-sync@mail-inbox.biz',
    artifacts: [
      {
        id: 'art-10-mail',
        title: 'Email Header Inspection',
        kind: 'message',
        summary: 'SPF/DKIM & Sender header records',
        items: [
          {
            id: 'c10-domain',
            label: 'Sender Domain Mismatch',
            value: 'Sender address is hr-campus-sync@mail-inbox.biz despite claiming to be TCS Campus Recruitment',
            isThreatClue: true,
            reason: 'Official corporate HR sends from verified corporate domains, not disposable ".biz" webmail.',
          },
          {
            id: 'c10-auth',
            label: 'Authentication Failure',
            value: 'Header log reports SPF=FAIL and Reply-To pointed to unknown external server',
            isThreatClue: true,
            reason: 'Failed SPF authentication signals domain spoofing or unauthorized mail relay.',
          },
          {
            id: 'c10-greeting',
            label: 'Email Salutation',
            value: 'Email begins with "Respected Placement Team,"',
            isThreatClue: false,
            reason: 'Polite greetings are standard in both legitimate and phishing placement emails.',
          },
        ],
      },
      {
        id: 'art-10-file',
        title: 'Attachment & Sandbox Log',
        kind: 'audit',
        summary: 'Static & runtime behavior of attached file',
        items: [
          {
            id: 'c10-ext',
            label: 'Masked Double Extension',
            value: 'Attachment named "StudentList_Selected_2026.pdf.scr" disguised with an Adobe PDF icon',
            isThreatClue: true,
            reason: 'Windows hides the final ".scr" (executable screen-saver binary) behind ".pdf" to trick users into running malware.',
          },
          {
            id: 'c10-cmd',
            label: 'Silent PowerShell Dropper',
            value: 'Opening attachment launches hidden PowerShell command connecting to external IP 45.133.1.99',
            isThreatClue: true,
            reason: 'PDF documents never spawn PowerShell network connections—that is an active trojan/backdoor execution.',
          },
        ],
      },
    ],
    threatChoices: [
      { id: 'trojan', label: 'Spear-Phishing Email with Double-Extension Trojan Dropper' },
      { id: 'corrupt', label: 'Harmless Printer Font Encoding Glitch' },
      { id: 'zip', label: 'Standard University ZIP Timetable Archive' },
      { id: 'safe', label: 'Verified Corporate Campus Shortlist' },
    ],
    correctThreatId: 'trojan',
    actionChoices: [
      { id: 'act-enable', label: 'Click Enable Editing & allow PowerShell access to view list' },
      { id: 'act-quarantine', label: 'Disconnect infected PC from network immediately, alert IT Security, never run .scr/.exe disguised files, and reset credentials' },
      { id: 'act-forward', label: 'Forward the .pdf.scr attachment to students to verify their names' },
      { id: 'act-rename', label: 'Rename .scr to .txt and keep working normally' },
    ],
    correctActionId: 'act-quarantine',
    deductionExplanation:
      'Attackers hide executables behind ".pdf.scr" or ".docx.exe" double extensions. Always enable "File name extensions" in Explorer and quarantine suspicious attachments.',
  },
  {
    level: 11,
    caseCode: 'CASE-11',
    difficulty: 'Advanced',
    category: 'phishing_url',
    title: 'Airport Evil-Twin Wi-Fi Trap',
    briefing:
      'A traveler connected to free airport Wi-Fi and saw a captive portal demanding Google or banking credentials for "Free High-Speed Access." Uncover all 5 threat clues.',
    suspectAlias: 'SSID: Terminal_Free_5G_VIP',
    artifacts: [
      {
        id: 'art-11-wifi',
        title: 'Network & SSID Trace',
        kind: 'audit',
        summary: 'Wi-Fi radio & DHCP gateway inspection',
        items: [
          {
            id: 'c11-open',
            label: 'Duplicate Open Network',
            value: 'Strong -32dBm unencrypted SSID "Terminal_Free_5G_VIP" sitting next to official airport Wi-Fi requiring SMS OTP',
            isThreatClue: true,
            reason: 'Evil-Twin hotspots broadcast stronger open signals near real public Wi-Fi to intercept traveler traffic.',
          },
          {
            id: 'c11-speed',
            label: 'Promised Bandwidth Text',
            value: 'Banner advertises "Up to 100 Mbps Free Wi-Fi for 2 Hours"',
            isThreatClue: false,
            reason: 'Speed claims are marketing copy and don’t distinguish real vs rogue portals alone.',
          },
          {
            id: 'c11-dns',
            label: 'DNS Hijack Detection',
            value: 'Router DNS forced all traffic (even bank.com) to resolve to local gateway 192.168.88.1 over plain HTTP',
            isThreatClue: true,
            reason: 'Local DNS hijacking redirects every website you visit to attacker-controlled spoofed servers.',
          },
        ],
      },
      {
        id: 'art-11-portal',
        title: 'Captive Login & Cert Log',
        kind: 'browser',
        summary: 'Inspection of login page loaded by the hotspot',
        items: [
          {
            id: 'c11-creds',
            label: 'OAuth Password Mimic Form',
            value: 'Captive page asks for your personal Gmail Password & Recovery Code instead of boarding pass/OTP',
            isThreatClue: true,
            reason: 'Real airport Wi-Fi uses room/boarding codes or SMS OTP—it NEVER asks for your Google or bank password.',
          },
          {
            id: 'c11-cert',
            label: 'Invalid TLS Certificate Alert',
            value: 'Browser warns "NET::ERR_CERT_AUTHORITY_INVALID — Self-signed certificate issued by RouterAdmin"',
            isThreatClue: true,
            reason: 'A self-signed certificate error on a login page signals active Man-in-the-Middle (MitM) traffic interception.',
          },
          {
            id: 'c11-root',
            label: 'Certificate Install Prompt',
            value: 'Portal urges user to download & trust "Airport_RootCA_Profile.mobileconfig" to fix internet',
            isThreatClue: true,
            reason: 'Installing an attacker’s Root CA profile lets them decrypt all your HTTPS banking & email traffic silently!',
          },
        ],
      },
    ],
    threatChoices: [
      { id: 'eviltwin', label: 'Evil-Twin Rogue Wi-Fi Hotspot & MitM Credential Interception' },
      { id: 'roaming', label: 'Normal International Mobile Data Roaming' },
      { id: 'battery', label: '5G Modem Battery Saver Throttling' },
      { id: 'safe', label: 'Official Verified Airport Lounge Wi-Fi' },
    ],
    correctThreatId: 'eviltwin',
    actionChoices: [
      { id: 'act-installca', label: 'Install the Root CA profile so websites stop showing warnings' },
      { id: 'act-disconnect', label: 'Forget the rogue Wi-Fi immediately, use mobile data or a trusted VPN, and never bypass TLS cert warnings' },
      { id: 'act-login', label: 'Type Gmail password quickly to check flight tickets' },
      { id: 'act-bank', label: 'Open banking app on the open Wi-Fi to pay lounge fee' },
    ],
    correctActionId: 'act-disconnect',
    deductionExplanation:
      'Evil-Twin public hotspots mimic legitimate Wi-Fi to steal passwords via captive portals and rogue Root certificates. Switch to mobile data immediately.',
  },
  {
    level: 12,
    caseCode: 'CASE-12',
    difficulty: 'Advanced',
    category: 'lottery_scam',
    title: 'The AI Crypto Doubler Syndicate',
    briefing:
      'An investor joined a "VIP Quantitative Trading Group" on Telegram showing celebrity video endorsements and fake 300% profits. Uncover all 5 threat clues.',
    suspectAlias: 'Channel: AlphaQuant-VIP-Club',
    artifacts: [
      {
        id: 'art-12-msg',
        title: 'Telegram Channel Feed',
        kind: 'message',
        summary: 'Pinned promotions and mentor DMs',
        items: [
          {
            id: 'c12-guarantee',
            label: 'Impossible Return Guarantee',
            value: '"Guaranteed 180%–300% risk-free profit within 48 hours powered by AI Arbitrage Bot"',
            isThreatClue: true,
            reason: 'No legitimate financial market guarantees risk-free triple-digit returns in 48 hours.',
          },
          {
            id: 'c12-deepfake',
            label: 'Synthetic Lip-Sync Video',
            value: 'Video clip of a famous industrialist promoting the group shows blurred jawline artifacts and unnatural voice pauses',
            isThreatClue: true,
            reason: 'Scammers splice AI deepfake audio/video onto real news clips to fake celebrity endorsements.',
          },
          {
            id: 'c12-members',
            label: 'Group Member Count',
            value: 'Channel badge shows 42,000 subscribers',
            isThreatClue: false,
            reason: 'Channels can buy thousands of inactive bot subscribers—member count does not verify legitimacy.',
          },
        ],
      },
      {
        id: 'art-12-audit',
        title: 'Trading App & Payout Trace',
        kind: 'audit',
        summary: 'Inspection of the custom trading portal & bank deposits',
        items: [
          {
            id: 'c12-reg',
            label: 'Missing SEBI / Regulatory License',
            value: 'Trading portal domain quant-vip88.cc has zero SEBI registration and was registered 9 days ago',
            isThreatClue: true,
            reason: 'Newly registered offshore ".cc" domains without SEBI/RBI oversight operate outside financial law.',
          },
          {
            id: 'c12-mule',
            label: 'Rotating Personal Mule Accounts',
            value: 'Deposit instructions ask users to UPI funds to rotating individual names ("Suresh Textiles", "Kiran Trades")',
            isThreatClue: true,
            reason: 'Legitimate brokerages settle funds into verified corporate escrow accounts—never random third-party merchant names.',
          },
          {
            id: 'c12-withdraw',
            label: 'Endless Withdrawal Ransom',
            value: 'App displays fake ₹4.2 Lakh profit but demands ₹65,000 "Anti-Money-Laundering Unlock Deposit" before withdrawal',
            isThreatClue: true,
            reason: 'Pig-butchering investment apps fabricate dashboard profits and extort repeated "unlock/tax" fees.',
          },
        ],
      },
    ],
    threatChoices: [
      { id: 'pigbutcher', label: 'Fake AI Investment / "Pig-Butchering" Trading App Scam' },
      { id: 'ipo', label: 'Authorized NSE Stock Exchange IPO Allotment' },
      { id: 'dividend', label: 'Normal Mutual Fund Quarterly Dividend' },
      { id: 'safe', label: 'SEBI-Regulated Institutional Trading Desk' },
    ],
    correctThreatId: 'pigbutcher',
    actionChoices: [
      { id: 'act-payfee', label: 'Pay the ₹65,000 AML unlock fee to rescue the ₹4.2 Lakh profit' },
      { id: 'act-report', label: 'Stop all deposits immediately, preserve bank/chat screenshots, exit group & report on 1930 / cybercrime.gov.in' },
      { id: 'act-invite', label: 'Invite relatives to reach VIP rebate bonus' },
      { id: 'act-loan', label: 'Take an instant loan to meet the minimum withdrawal tier' },
    ],
    correctActionId: 'act-report',
    deductionExplanation:
      'Displayed profits on unverified trading apps are fake database numbers. Never pay extra "tax/AML fees" to withdraw—only SEBI-registered platforms are safe.',
  },
  {
    level: 13,
    caseCode: 'CASE-13',
    difficulty: 'Advanced',
    category: 'otp_fraud',
    title: 'Silent SIM-Swap Takeover',
    briefing:
      'A business owner suddenly saw "No Service / Emergency Calls Only" on their phone right after ignoring 4 rapid missed calls from an unknown number. Uncover all 5 threat clues.',
    suspectAlias: 'Attacker Vector: Telecom-Port-Hijack',
    artifacts: [
      {
        id: 'art-13-msg',
        title: 'Carrier & SMS Alerts',
        kind: 'message',
        summary: 'Messages received just before signal dropped',
        items: [
          {
            id: 'c13-simsms',
            label: 'Earlier Fake eSIM Upgrade Bait',
            value: 'User forwarded a carrier SMS containing an eSIM activation QR/link earlier to a caller posing as "5G Upgrade Desk"',
            isThreatClue: true,
            reason: 'Forwarding an eSIM activation QR or telecom OTP lets attackers transfer your phone number onto their own device!',
          },
          {
            id: 'c13-nosignal',
            label: 'Sudden "No Service" Drop',
            value: 'Phone signal dropped to zero bars indoors while family phones on the same carrier still have full 5G',
            isThreatClue: true,
            reason: 'Unexpected sudden loss of carrier service on one SIM only is the hallmark symptom of a live SIM swap.',
          },
          {
            id: 'c13-weather',
            label: 'Local Weather Alert',
            value: 'Normal city rain forecast notification cached from earlier morning',
            isThreatClue: false,
            reason: 'Routine weather alerts are unrelated to mobile network hijacking.',
          },
        ],
      },
      {
        id: 'art-13-audit',
        title: 'Account & Bank Telemetry',
        kind: 'audit',
        summary: 'Activity observed on Wi-Fi minutes after SIM went dead',
        items: [
          {
            id: 'c13-flood',
            label: 'Inbox Spam Bombing',
            value: 'Email inbox flooded with 180+ newsletter signups in 2 minutes to bury security alerts',
            isThreatClue: true,
            reason: 'Email subscription bombing hides genuine bank transfer and password-reset alerts from the victim.',
          },
          {
            id: 'c13-reset',
            label: 'SMS-Based Recovery Triggered',
            value: 'Security log shows password reset requested via SMS OTP on primary email at 2:14 PM',
            isThreatClue: true,
            reason: 'Because the attacker now holds the phone number, SMS OTP resets go straight to the attacker’s phone.',
          },
          {
            id: 'c13-payee',
            label: 'New NetBanking Beneficiary Added',
            value: 'Bank audit flags new payee added from unfamiliar IP 185.220.x.x right after signal loss',
            isThreatClue: true,
            reason: 'Immediate bank beneficiary addition confirms the attacker is actively trying to drain accounts.',
          },
        ],
      },
    ],
    threatChoices: [
      { id: 'simswap', label: 'SIM-Swap / eSIM Hijack & Account Takeover Attack' },
      { id: 'tower', label: 'Routine Telecom Cell Tower Upgrade' },
      { id: 'airplane', label: 'Accidental Airplane Mode Toggle' },
      { id: 'safe', label: 'Authorized Multi-Device Family Sync' },
    ],
    correctThreatId: 'simswap',
    actionChoices: [
      { id: 'act-wait', label: 'Wait 24 hours to see if signal comes back automatically' },
      { id: 'act-freeze', label: 'Immediately call telecom carrier & bank from another phone to freeze SIM + accounts, and move 2FA from SMS to Authenticator App' },
      { id: 'act-reboot', label: 'Just reboot the phone repeatedly and go to sleep' },
      { id: 'act-reply', label: 'Unsubscribe from the 180 spam newsletters first' },
    ],
    correctActionId: 'act-freeze',
    deductionExplanation:
      'In a SIM-swap attack, every minute counts: freeze your SIM with the carrier, lock net-banking immediately, and use app-based 2FA instead of SMS OTPs.',
  },
  {
    level: 14,
    caseCode: 'CASE-14',
    difficulty: 'Expert',
    category: 'fake_job',
    title: 'The Principal Urgent Voucher Email',
    briefing:
      'A college club treasurer received an email appearing to be from the College Principal asking for urgent secret Apple/Amazon gift cards for visiting guests. Uncover all 5 clues.',
    suspectAlias: 'Header: principal.office@st-xavier-edu.co',
    artifacts: [
      {
        id: 'art-14-mail',
        title: 'BEC Email Forensic Header',
        kind: 'message',
        summary: 'Raw SMTP header comparison vs real college domain',
        items: [
          {
            id: 'c14-lookalike',
            label: 'Subtle Lookalike Domain',
            value: 'Email came from "@st-xavier-edu.co" while the real college domain is "@stxavier.edu.in"',
            isThreatClue: true,
            reason: 'Business Email Compromise (BEC) registers lookalike domains (.co vs .edu.in) hoping busy staff miss the difference.',
          },
          {
            id: 'c14-replyto',
            label: 'Silent Reply-To Redirect',
            value: 'Reply-To header secretly routes replies to free webmail "exec.director99@gmail.com"',
            isThreatClue: true,
            reason: 'Mismatched Reply-To addresses redirect conversations straight to an attacker’s private Gmail.',
          },
          {
            id: 'c14-sig',
            label: 'Official Signature Block',
            value: 'Footer includes Principal’s real name, title, and campus street address',
            isThreatClue: false,
            reason: 'Public directory titles and signatures are copied off the college website to look authentic.',
          },
        ],
      },
      {
        id: 'art-14-body',
        title: 'Behavioral & Payment Audit',
        kind: 'audit',
        summary: 'Request contents inside the thread',
        items: [
          {
            id: 'c14-secret',
            label: 'Isolation & Secrecy Order',
            value: '"In a confidential board meeting—DO NOT call or tell the accounts dept. Handle via email only!"',
            isThreatClue: true,
            reason: 'Commanding secrecy and blocking phone confirmation prevents normal dual-approval financial checks.',
          },
          {
            id: 'c14-giftcard',
            label: 'Unrecoverable Gift Card Demand',
            value: '"Buy 8 × ₹5,000 Amazon/Apple e-gift cards and email me scratched PIN codes in 20 minutes"',
            isThreatClue: true,
            reason: 'Gift card codes cannot be reversed or traced once redeemed—real institutions use official purchase invoices.',
          },
          {
            id: 'c14-timezone',
            label: 'Unusual Origin Trace',
            value: 'Mail server X-Originating-IP geolocates to an anonymous VPN server abroad while Principal is on campus',
            isThreatClue: true,
            reason: 'Foreign VPN mail headers contradict local campus leadership presence.',
          },
        ],
      },
    ],
    threatChoices: [
      { id: 'bec', label: 'Executive Impersonation / Business Email Compromise (BEC) Gift-Card Scam' },
      { id: 'newsletter', label: 'Routine Student Fest Sponsorship Circular' },
      { id: 'spam', label: 'Automated Server Bounce Receipt' },
      { id: 'safe', label: 'Verified Official College Purchase Order' },
    ],
    correctThreatId: 'bec',
    actionChoices: [
      { id: 'act-buy', label: 'Buy the ₹40,000 gift cards quickly to impress the Principal' },
      { id: 'act-verifyperson', label: 'Send zero codes, walk over or call the Principal on their official internal phone, and alert college IT' },
      { id: 'act-reply', label: 'Reply to exec.director99@gmail.com asking for a GST invoice' },
      { id: 'act-partial', label: 'Send 1 test gift card code first' },
    ],
    correctActionId: 'act-verifyperson',
    deductionExplanation:
      'BEC gift-card scams combine subtle domain lookalikes with authority secrecy ("do not call"). Always confirm unusual payment requests out-of-band in person or by known phone.',
  },
  {
    level: 15,
    caseCode: 'CASE-15',
    difficulty: 'Expert',
    category: 'real_or_fake',
    title: 'The Deepfake "Digital Arrest" Syndicate',
    briefing:
      'Final Boss Case: An organized syndicate staged a live video interrogation using a deepfake uniformed officer, fake court seal, and escrow transfer order. Expose all 5 forensic flaws.',
    suspectAlias: 'Handle: CBI-CyberUnit-Desk07',
    artifacts: [
      {
        id: 'art-15-call',
        title: 'Live Video Interrogation Forensics',
        kind: 'call',
        summary: 'Captured video stream & audio anomalies from Skype call',
        items: [
          {
            id: 'c15-deepfake',
            label: 'AI Deepfake Face Glitch',
            value: 'Officer’s uniform badge blurs weirdly during head turns and blinks happen at robotic 8-second intervals',
            isThreatClue: true,
            reason: 'Real-time deepfake face-swap filters show edge shimmering around collars/badges and unnatural blink cadence.',
          },
          {
            id: 'c15-skype',
            label: 'Private Messaging Video Room',
            value: 'Alleged "Supreme Court Virtual Hearing" conducted on anonymous Skype/WhatsApp ID instead of court e-portal',
            isThreatClue: true,
            reason: 'Indian courts and cyber police NEVER conduct arrests or hearings via private Skype or WhatsApp video calls.',
          },
          {
            id: 'c15-flag',
            label: 'Printed Backdrop Poster',
            value: 'Wall behind caller shows a printed national emblem backdrop poster',
            isThreatClue: false,
            reason: 'Scam studios hang cheap printed backdrops to fool victims visually—check legal procedure and technical metadata instead.',
          },
        ],
      },
      {
        id: 'art-15-doc',
        title: 'Legal Order & Escrow Audit',
        kind: 'audit',
        summary: 'Documents and transfer demands sent during the "arrest"',
        items: [
          {
            id: 'c15-warrant',
            label: 'Forged Warrant Metadata',
            value: 'PDF "CBI Arrest Order" shows "Creator: Canva Mobile App" with misspelled court seal and victim photo pasted over',
            isThreatClue: true,
            reason: 'Document EXIF/PDF metadata exposing mobile graphic editors plus spelling errors proves forgery.',
          },
          {
            id: 'c15-rbi',
            label: 'Fake "RBI Escrow Verification" Lie',
            value: 'Orders victim to transfer ₹2,50,000 savings into "Safe Govt Verification Account" claiming it is "auto-refunded after probe"',
            isThreatClue: true,
            reason: 'The RBI and police NEVER ask citizens to wire money to prove innocence—once transferred, funds are laundered.',
          },
          {
            id: 'c15-isolate',
            label: '24/7 Surveillance Lock',
            value: '"Leave camera on and lock your bedroom door—telling family breaks National Secrecy Act!"',
            isThreatClue: true,
            reason: 'Forced isolation stops victims from consulting family or dialing 1930 until their savings are emptied.',
          },
        ],
      },
    ],
    threatChoices: [
      { id: 'digitalarrest', label: 'AI Deepfake "Digital Arrest" Video Extortion Syndicate' },
      { id: 'court', label: 'Authorized Supreme Court e-Lok Adalat Mediation' },
      { id: 'rbi', label: 'Mandatory RBI KYC Video Verification' },
      { id: 'safe', label: 'Official Cyber Police Witness Inquiry' },
    ],
    correctThreatId: 'digitalarrest',
    actionChoices: [
      { id: 'act-transfer', label: 'Wire ₹2,50,000 so RBI verifies it is clean and refunds later' },
      { id: 'act-staycam', label: 'Stay locked in bedroom on camera overnight as instructed' },
      { id: 'act-endreport', label: 'Cut the video call immediately, inform family, send ₹0, preserve screenshots, and report on 1930 / cybercrime.gov.in' },
      { id: 'act-aadhaar', label: 'Hold Aadhaar & bank passbook up to the webcam' },
    ],
    correctActionId: 'act-endreport',
    deductionExplanation:
      'India’s Cyber Crime Coordination Centre (I4C) confirms "Digital Arrest" does not exist. Police never demand escrow verification money on video calls. Hang up and dial 1930 immediately.',
  },
];
