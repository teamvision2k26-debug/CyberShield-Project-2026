import React, { useState, useEffect, useRef } from 'react';
import {
  Mail,
  Shield,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  RotateCcw,
  Play,
  Award,
  CheckCircle2,
  XCircle,
  FileWarning,
  Paperclip,
  Trash2,
  Archive,
  Clock,
  HelpCircle,
  Sparkles,
  Inbox,
  AlertOctagon,
} from 'lucide-react';
import { arcadeSfx } from './arcadeAudio';
import { VisualHowToPlay, type TutorialStep } from './VisualHowToPlay';

interface EmailThreat {
  id: number;
  subject: string;
  senderName: string;
  senderEmail: string;
  date: string;
  body: string;
  attachment?: {
    name: string;
    size: string;
    isDangerous: boolean;
    typeNote: string;
  };
  isPhishing: boolean;
  redFlags: string[];
  safeReason?: string;
  fraudType: string;
}

interface PhishingTrapGameProps {
  language: string;
  onAwardCoins: (coins: number, achievementId?: string) => void;
}

type GameState = 'start' | 'tutorial' | 'playing' | 'gameover';
type Difficulty = 'Low' | 'Medium' | 'High';

const ALL_INBOX_EMAILS: EmailThreat[] = [
  {
    id: 1,
    subject: 'URGENT: Your NetBanking Access Will Be Suspended',
    senderName: 'State Bank Security Alert',
    senderEmail: 'support@sbi-online-security-update.net',
    date: '10:42 AM',
    body: 'Dear Customer, suspicious login detected from unknown location. Your NetBanking access will be terminated within 24 hours. Verify your account credentials and submit your KYC immediately.',
    attachment: {
      name: 'SBI_KYC_Mandatory_Update.pdf.exe',
      size: '2.4 MB',
      isDangerous: true,
      typeNote: 'Executable application hiding behind double PDF extension!',
    },
    isPhishing: true,
    fraudType: 'Banking Suspension Scam',
    redFlags: [
      'Fake sender domain ending in unofficial .net',
      'High-pressure urgency threatening 24h account termination',
      'Dangerous executable (.exe) attachment disguised as a PDF',
    ],
  },
  {
    id: 2,
    subject: 'Your Monthly E-Statement for May 2026',
    senderName: 'HDFC Bank Statements',
    senderEmail: 'statements@hdfcbank.com',
    date: '09:15 AM',
    body: 'Dear Customer, your password-protected monthly e-Statement for Account ending in 4921 has been generated and is ready for your records. Please use your standard banking password to view.',
    attachment: {
      name: 'Statement_May2026_4921.pdf',
      size: '480 KB',
      isDangerous: false,
      typeNote: 'Standard legitimate bank PDF statement document',
    },
    isPhishing: false,
    fraudType: 'Legitimate Bank Communication',
    redFlags: [],
    safeReason: 'Official verified domain hdfcbank.com, no threats, no credential links.',
  },
  {
    id: 3,
    subject: 'Congratulations! You Won a ₹50,000 Amazon Voucher',
    senderName: 'Amazon Rewards Department',
    senderEmail: 'claims@amazon-winner-prizes2026.xyz',
    date: 'Yesterday',
    body: 'Lucky winner! Your email ID was selected in our Prime Summer Mega Sweepstakes. To claim your ₹50,000 gift card, open the attached claim file and pay a small ₹499 GST release fee.',
    attachment: {
      name: 'Gift_Voucher_Claim.apk',
      size: '8.1 MB',
      isDangerous: true,
      typeNote: 'Malicious Android APK installer designed to steal banking OTPs!',
    },
    isPhishing: true,
    fraudType: 'Prize Advance-Fee Scam',
    redFlags: [
      'Suspicious .xyz domain impersonating Amazon',
      'Unsolicited lottery win for a contest you never entered',
      'Malicious APK file demanding an upfront "GST fee"',
    ],
  },
  {
    id: 4,
    subject: 'Quarterly Team Performance Review Schedule',
    senderName: 'Corporate HR Operations',
    senderEmail: 'hr-portal@internal-company.org',
    date: 'Yesterday',
    body: 'Hi Team, please find attached the meeting schedule for the Q2 performance sync. We will meet on Friday at 3:00 PM in Conference Room B. Please review the agenda.',
    attachment: {
      name: 'Q2_Sync_Agenda.docx',
      size: '124 KB',
      isDangerous: false,
      typeNote: 'Standard word document without malicious macros',
    },
    isPhishing: false,
    fraudType: 'Legitimate Workplace Email',
    redFlags: [],
    safeReason: 'Routine corporate announcement from internal domain with no payment demands.',
  },
  {
    id: 5,
    subject: 'Netflix Membership Paused: Payment Failed',
    senderName: 'Netflix Billing Support',
    senderEmail: 'billing@netflix-member-renew.top',
    date: 'May 30',
    body: 'We were unable to process your subscription payment for next month. Your stream access has been paused. Download our payment fix tool to update your debit card and CVV immediately.',
    attachment: {
      name: 'Netflix_Payment_Tool.scr',
      size: '1.2 MB',
      isDangerous: true,
      typeNote: 'Dangerous Windows Screensaver script file (.scr) containing malware!',
    },
    isPhishing: true,
    fraudType: 'Subscription Phishing & Malware',
    redFlags: [
      'Unofficial top-level domain .top',
      'Dangerous .scr malware script disguised as billing tool',
      'Urgent threats to pause account streaming',
    ],
  },
  {
    id: 6,
    subject: 'Security Alert: New Sign-in from Windows Chrome',
    senderName: 'Google Account Security',
    senderEmail: 'no-reply@accounts.google.com',
    date: 'May 28',
    body: 'We detected a new sign-in to your Google Account from a Windows device in Bengaluru. If this was you, you do not need to take any action. If not, review your recent device activity.',
    isPhishing: false,
    fraudType: 'Legitimate Security Notification',
    redFlags: [],
    safeReason: 'Verified accounts.google.com address without attachments or urgent password requests.',
  },
  {
    id: 7,
    subject: 'DHL Express: Customs Clearance Fee Required',
    senderName: 'DHL Parcel Logistics',
    senderEmail: 'support@dhl-tracking-customs-fee.site',
    date: 'May 27',
    body: 'Your international package #DH-99214 is held at customs clearance. A mandatory inspection fee of ₹250 is required before local dispatch. Install our tracking utility to confirm.',
    attachment: {
      name: 'Customs_Clearance_Patch.exe',
      size: '3.6 MB',
      isDangerous: true,
      typeNote: 'Trojan dropper application designed to hijack system files!',
    },
    isPhishing: true,
    fraudType: 'Delivery Customs Phishing',
    redFlags: [
      'Spoofed courier domain on .site',
      'Demands small handling fee to steal card credentials',
      'Executable application (.exe) sent as courier document',
    ],
  },
  {
    id: 8,
    subject: 'Flight Booking Confirmation: Bengaluru to Delhi',
    senderName: 'IndiGo Airlines Bookings',
    senderEmail: 'reservations@goindigo.in',
    date: 'May 25',
    body: 'Your flight 6E-2415 is confirmed for June 12. PNR reference #W9XK2Q. Web check-in opens 48 hours prior to scheduled departure. Safe travels!',
    attachment: {
      name: 'E-Ticket_6E2415.pdf',
      size: '310 KB',
      isDangerous: false,
      typeNote: 'Genuine airline PDF boarding confirmation',
    },
    isPhishing: false,
    fraudType: 'Legitimate Travel Itinerary',
    redFlags: [],
    safeReason: 'Official airline domain goindigo.in with authentic itinerary details.',
  },
  {
    id: 9,
    subject: 'Internal IT Notice: Mandatory VPN Certificate Upgrade',
    senderName: 'Global IT Helpdesk',
    senderEmail: 'admin@corporate-sso-login-portal.top',
    date: 'May 24',
    body: 'All staff members are instructed to install the new corporate VPN security certificate immediately. Failure to update will result in termination of remote intranet access.',
    attachment: {
      name: 'Corporate_VPN_Cert_2026.exe',
      size: '5.2 MB',
      isDangerous: true,
      typeNote: 'Keylogger trojan crafted to steal corporate SSO credentials!',
    },
    isPhishing: true,
    fraudType: 'Corporate Spear-Phishing',
    redFlags: [
      'Fake IT portal domain on untrusted .top TLD',
      'Harsh ultimatum threatening remote access cutoff',
      'Unsigned .exe executable masquerading as a security certificate',
    ],
  },
  {
    id: 10,
    subject: 'Income Tax Refund Confirmation Reference #2026-ITR',
    senderName: 'Income Tax Department of India',
    senderEmail: 'donotreply@incometax.gov.in',
    date: 'May 22',
    body: 'Your annual tax refund for AY 2025-26 has been processed and credited directly to your pre-validated bank account via ECS. Please check your bank statement in 2-3 working days.',
    isPhishing: false,
    fraudType: 'Official Government Communication',
    redFlags: [],
    safeReason: 'Official government .gov.in domain with purely informational ECS credit notice.',
  },
  {
    id: 11,
    subject: 'Electricity Power Cut Notice: Immediate Bill Due',
    senderName: 'State Electricity Supply Board',
    senderEmail: 'billing@bescom-power-cutoff-notice.live',
    date: 'May 20',
    body: 'Dear Consumer, your electricity connection will be disconnected tonight at 9:30 PM due to unpaid balance of ₹1,480. Pay immediately using the attached billing APK or contact our officer.',
    attachment: {
      name: 'BESCOM_QuickPay_App.apk',
      size: '4.8 MB',
      isDangerous: true,
      typeNote: 'Rogue banking trojan APK that intercepts SMS OTPs and drains bank balances!',
    },
    isPhishing: true,
    fraudType: 'Utility Disconnection Extortion',
    redFlags: [
      'Lookalike domain ending in .live',
      'Threat of electricity disconnection in a few hours',
      'Demands installing unofficial Android APK for payment',
    ],
  },
  {
    id: 12,
    subject: 'GitHub Security Advisory: Dependabot Alert for Repo',
    senderName: 'GitHub Security',
    senderEmail: 'notifications@github.com',
    date: 'May 18',
    body: 'A security vulnerability was identified in one of your repository dependencies. Review the advisory and merge the automated pull request to update your packages.',
    isPhishing: false,
    fraudType: 'Legitimate Developer Advisory',
    redFlags: [],
    safeReason: 'Legitimate notifications@github.com alert directing to standard repository PRs.',
  },
];

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: '1. Virtual Inbox Overview',
    badge: 'Environment & Controls',
    instruction:
      'Explore incoming emails queued in your corporate inbox. Review the subject lines, unread markers, and prepare to audit suspicious cyber threats.',
    subtext: 'Your mission is to defend the network by inspecting every email before it causes damage.',
  },
  {
    title: '2. Inspect Sender Headers & Attachments',
    badge: 'Threat Inspection',
    instruction:
      'Select any email to view its full technical headers, sender domain (e.g. .xyz, .top vs official .com), and inspect file attachment extensions.',
    subtext: 'Watch out for double extensions like document.pdf.exe or dangerous .apk files!',
  },
  {
    title: '3. Drag & Drop into Quarantine Vault',
    badge: 'Threat Neutralization',
    instruction:
      'When you spot a phishing email or dangerous attachment, drag it into the glowing Quarantine Vault (or tap "Quarantine Threat") to neutralize it.',
    subtext: 'Legitimate emails should be marked as "Safe / Archive" to keep workplace productivity high.',
  },
  {
    title: '4. Earn Points & Maintain Firewall Shields',
    badge: 'Scoring & Resources',
    instruction:
      'Quarantining threats earns +25 points and keeps your firewall shields intact. Mistakes reduce your integrity lives!',
    subtext: 'Be careful: quarantining legitimate emails or letting phishing slip through costs lives.',
  },
  {
    title: '5. Complete the Mission & Final Audit',
    badge: 'Results & Cyber Debrief',
    instruction:
      'Clean all emails in the queue before the timer expires to receive your final score, accuracy rate, time taken, and threat debrief.',
    subtext: 'Review mistakes to master real-world inbox protection against cybercriminals.',
  },
];

export const PhishingTrapGame: React.FC<PhishingTrapGameProps> = ({ language, onAwardCoins }) => {
  const [gameState, setGameState] = useState<GameState>('start');
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [selectedEmailIndex, setSelectedEmailIndex] = useState(0);
  const [quarantinedCount, setQuarantinedCount] = useState(0);
  const [archivedCount, setArchivedCount] = useState(0);
  const [mistakesCount, setMistakesCount] = useState(0);
  const [emailQueue, setEmailQueue] = useState<EmailThreat[]>([]);
  const [resolvedIds, setResolvedIds] = useState<number[]>([]);
  const [actionFeedback, setActionFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Drag and drop states
  const [isDragging, setIsDragging] = useState(false);
  const [isOverQuarantine, setIsOverQuarantine] = useState(false);

  // Timer
  const [secondsRemaining, setSecondsRemaining] = useState(60);
  const [totalTimeTaken, setTotalTimeTaken] = useState(0);

  const getDifficultyConfig = (diff: Difficulty) => {
    switch (diff) {
      case 'Low':
        return { count: 5, startLives: 5, timeLimit: 90 };
      case 'High':
        return { count: 12, startLives: 2, timeLimit: 45 };
      case 'Medium':
      default:
        return { count: 8, startLives: 3, timeLimit: 60 };
    }
  };

  const startNewGame = (diff: Difficulty) => {
    arcadeSfx.click();
    setDifficulty(diff);
    const config = getDifficultyConfig(diff);
    const selectedList = ALL_INBOX_EMAILS.slice(0, config.count);
    setEmailQueue(selectedList);
    setResolvedIds([]);
    setSelectedEmailIndex(0);
    setScore(0);
    setLives(config.startLives);
    setQuarantinedCount(0);
    setArchivedCount(0);
    setMistakesCount(0);
    setSecondsRemaining(config.timeLimit);
    setTotalTimeTaken(0);
    setActionFeedback(null);
    setGameState('playing');
  };

  // Timer countdown
  useEffect(() => {
    if (gameState !== 'playing') return;

    const timer = setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setGameState('gameover');
          return 0;
        }
        return prev - 1;
      });
      setTotalTimeTaken((t) => t + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState]);

  // Check game completion
  useEffect(() => {
    if (gameState === 'playing' && emailQueue.length > 0) {
      if (resolvedIds.length === emailQueue.length || lives <= 0) {
        setGameState('gameover');
      }
    }
  }, [gameState, resolvedIds.length, emailQueue.length, lives]);

  // Award coins on game over
  useEffect(() => {
    if (gameState === 'gameover') {
      const earnedCoins = Math.min(60, Math.max(10, Math.floor(score / 4)));
      onAwardCoins(earnedCoins, 'inbox-guardian');
    }
  }, [gameState, score, onAwardCoins]);

  // Auto-clear feedback
  useEffect(() => {
    if (!actionFeedback) return;
    const timeout = setTimeout(() => setActionFeedback(null), 3000);
    return () => clearTimeout(timeout);
  }, [actionFeedback]);

  const activeEmail = emailQueue[selectedEmailIndex] || emailQueue[0];
  const isCurrentResolved = activeEmail && resolvedIds.includes(activeEmail.id);

  const handleQuarantine = () => {
    if (!activeEmail || isCurrentResolved) return;

    if (activeEmail.isPhishing) {
      arcadeSfx.coin();
      setScore((s) => s + 25);
      setQuarantinedCount((q) => q + 1);
      setActionFeedback({
        type: 'success',
        message: '✓ Threat Quarantined! Phishing attack isolated from network.',
      });
    } else {
      arcadeSfx.error();
      setScore((s) => Math.max(0, s - 10));
      setMistakesCount((m) => m + 1);
      setLives((l) => Math.max(0, l - 1));
      setActionFeedback({
        type: 'error',
        message: '✗ False Alarm! Quarantined a legitimate business email.',
      });
    }

    setResolvedIds((prev) => [...prev, activeEmail.id]);
    advanceToNextEmail();
  };

  const handleMarkSafe = () => {
    if (!activeEmail || isCurrentResolved) return;

    if (!activeEmail.isPhishing) {
      arcadeSfx.coin();
      setScore((s) => s + 25);
      setArchivedCount((a) => a + 1);
      setActionFeedback({
        type: 'success',
        message: '✓ Correct! Legitimate workplace email safely archived.',
      });
    } else {
      arcadeSfx.error();
      setScore((s) => Math.max(0, s - 20));
      setMistakesCount((m) => m + 1);
      setLives((l) => Math.max(0, l - 1));
      setActionFeedback({
        type: 'error',
        message: '⚠️ Security Breach! Allowed a malicious phishing email into the inbox!',
      });
    }

    setResolvedIds((prev) => [...prev, activeEmail.id]);
    advanceToNextEmail();
  };

  const advanceToNextEmail = () => {
    const nextIdx = emailQueue.findIndex(
      (e, idx) => idx > selectedEmailIndex && !resolvedIds.includes(e.id)
    );
    if (nextIdx !== -1) {
      setSelectedEmailIndex(nextIdx);
    } else {
      const firstUnresolved = emailQueue.findIndex((e) => !resolvedIds.includes(e.id));
      if (firstUnresolved !== -1) {
        setSelectedEmailIndex(firstUnresolved);
      }
    }
  };

  // Drag and drop handlers
  const handleDragStart = (e: React.DragEvent) => {
    setIsDragging(true);
    e.dataTransfer.setData('text/plain', String(activeEmail?.id));
  };

  const handleDragEnd = () => {
    setIsDragging(false);
    setIsOverQuarantine(false);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsOverQuarantine(true);
  };

  const handleDragLeave = () => {
    setIsOverQuarantine(false);
  };

  const handleDropOnQuarantine = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    setIsOverQuarantine(false);
    handleQuarantine();
  };

  // 1. START SCREEN
  if (gameState === 'start') {
    return (
      <div className="p-6 sm:p-10 max-w-2xl mx-auto text-center space-y-6">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-emerald-500 via-teal-600 to-cyan-600 flex items-center justify-center shadow-[0_0_35px_rgba(16,185,129,0.4)]">
          <Mail className="w-10 h-10 text-white" />
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-[11px] font-extrabold text-emerald-300 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            Interactive Cybersecurity Simulation
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#172554] tracking-tight">
            Phishing Email – Inbox Rescue
          </h2>
          <p className="text-xs sm:text-sm text-[#475569] max-w-lg mx-auto leading-relaxed">
            Take control of the corporate security terminal. Audit incoming emails, inspect sender headers and hazardous attachments, and drag malicious threats into the Quarantine Vault before the timer runs out!
          </p>
        </div>

        {/* Difficulty Selection */}
        <div className="space-y-3 pt-2">
          <div className="text-xs font-bold text-[#172554] uppercase tracking-wider">
            Select Difficulty Level
          </div>
          <div className="flex flex-wrap justify-center gap-2.5">
            {(['Low', 'Medium', 'High'] as Difficulty[]).map((diff) => {
              const cfg = getDifficultyConfig(diff);
              return (
                <button
                  key={diff}
                  type="button"
                  onClick={() => {
                    arcadeSfx.click();
                    setDifficulty(diff);
                  }}
                  className={`px-5 py-3 rounded-2xl text-xs font-extrabold transition-all cursor-pointer shadow-sm ${
                    difficulty === diff
                      ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-white shadow-emerald-500/30 scale-105'
                      : 'bg-slate-100 hover:bg-slate-200 text-[#172554]'
                  }`}
                >
                  <div className="text-sm font-black">{diff} Mode</div>
                  <div className="text-[10px] opacity-80">
                    {cfg.count} Emails · {cfg.timeLimit}s · {cfg.startLives} Shields
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => {
              arcadeSfx.click();
              setGameState('tutorial');
            }}
            className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-slate-100 hover:bg-slate-200 text-[#172554] text-xs font-extrabold transition-all cursor-pointer"
          >
            <HelpCircle className="w-4 h-4 text-cyan-600" />
            <span>HOW TO PLAY</span>
          </button>

          <button
            type="button"
            onClick={() => startNewGame(difficulty)}
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 via-teal-600 to-cyan-600 hover:brightness-110 text-white text-xs font-extrabold shadow-[0_0_25px_rgba(16,185,129,0.4)] transition-all cursor-pointer"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>START RESCUE</span>
          </button>
        </div>
      </div>
    );
  }

  // 2. VISUAL TUTORIAL SCREEN
  if (gameState === 'tutorial') {
    return (
      <VisualHowToPlay
        gameId="phishing-trap"
        gameTitle="Phishing Email – Inbox Rescue"
        steps={TUTORIAL_STEPS}
        onStartGame={() => startNewGame(difficulty)}
        onBackToStart={() => setGameState('start')}
      />
    );
  }

  // 3. GAME OVER / FINAL SUMMARY SCREEN
  if (gameState === 'gameover') {
    const totalAnswered = quarantinedCount + archivedCount;
    const accuracy =
      totalAnswered > 0
        ? Math.round((Math.max(0, totalAnswered - mistakesCount) / totalAnswered) * 100)
        : 0;
    const completionRate =
      emailQueue.length > 0 ? Math.round((resolvedIds.length / emailQueue.length) * 100) : 0;
    const isVictory = lives > 0 && completionRate >= 80;

    return (
      <div className="p-6 sm:p-10 max-w-xl mx-auto text-center space-y-6 animate-fadeIn">
        <div
          className={`w-20 h-20 mx-auto rounded-3xl flex items-center justify-center shadow-lg text-white ${
            isVictory
              ? 'bg-gradient-to-br from-emerald-500 to-teal-600 shadow-emerald-500/40'
              : 'bg-gradient-to-br from-rose-500 to-red-600 shadow-rose-500/40'
          }`}
        >
          {isVictory ? <Award className="w-10 h-10" /> : <AlertOctagon className="w-10 h-10" />}
        </div>

        <div className="space-y-1">
          <div className="text-xs font-extrabold uppercase tracking-widest text-emerald-600">
            {isVictory ? 'Inbox Successfully Secured!' : 'Firewall Compromised'}
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#172554]">
            {isVictory ? 'Defense Mission Accomplished' : 'System Breached by Malware'}
          </h2>
          <p className="text-xs text-[#475569]">Difficulty Mode: {difficulty}</p>
        </div>

        {/* Results Matrix */}
        <div className="grid grid-cols-2 gap-3 text-left">
          <div className="p-4 rounded-2xl bg-teal-50 border border-teal-200 space-y-1">
            <div className="text-[11px] text-[#475569] uppercase font-bold">Total Score</div>
            <div className="text-2xl font-black text-[#0D9488] font-mono">{score} pts</div>
          </div>
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
            <div className="text-[11px] text-[#475569] uppercase font-bold">Accuracy Rate</div>
            <div className="text-2xl font-black text-[#16A34A] font-mono">{accuracy}%</div>
          </div>
          <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 space-y-1">
            <div className="text-[11px] text-[#475569] uppercase font-bold">Time Taken</div>
            <div className="text-2xl font-black text-[#2563EB] font-mono">
              {Math.floor(totalTimeTaken / 60)}:
              {String(totalTimeTaken % 60).padStart(2, '0')}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-1">
            <div className="text-[11px] text-[#475569] uppercase font-bold">Mistakes Made</div>
            <div className="text-2xl font-black text-rose-600 font-mono">{mistakesCount}</div>
          </div>
        </div>

        {/* Educational Cybersecurity Feedback */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left space-y-2 text-xs">
          <div className="font-extrabold text-[#172554] flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Inbox Security Takeaways</span>
          </div>
          <ul className="space-y-1.5 text-slate-600 list-disc list-inside">
            <li>Never run executable files (.exe, .scr, .apk) sent via unsolicited emails.</li>
            <li>Always check the domain following '@' rather than trusting the display name.</li>
            <li>Official banks and services will never threaten 24-hour termination over email.</li>
          </ul>
        </div>

        {/* Buttons */}
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => startNewGame(difficulty)}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-600 text-white text-xs font-extrabold shadow-md hover:brightness-110 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Play Again</span>
          </button>
          <button
            type="button"
            onClick={() => setGameState('start')}
            className="px-6 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-[#172554] text-xs font-bold cursor-pointer"
          >
            Change Difficulty
          </button>
        </div>
      </div>
    );
  }

  // 4. ACTIVE PLAYABLE EMAIL RESCUE INBOX
  return (
    <div className="p-4 sm:p-6 space-y-4 max-w-4xl mx-auto select-none">
      {/* Top HUD: Time, Shields, Score, Difficulty */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[#09112a] border border-cyan-500/30 text-white shadow-md">
        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-1.5 text-amber-300">
            <Clock className="w-4 h-4 animate-spin" />
            <span>{secondsRemaining}s remaining</span>
          </div>
          <div className="flex items-center gap-1 text-rose-400">
            <Shield className="w-4 h-4" />
            <span>Shields: {lives}</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-extrabold text-cyan-300 font-mono">
            Score: {score} pts
          </span>
          <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-200 border border-cyan-400/30">
            {difficulty}
          </span>
          <button
            type="button"
            onClick={() => setGameState('tutorial')}
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-slate-300 hover:text-white cursor-pointer"
            title="How to Play"
          >
            <HelpCircle className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Floating Action Feedback Toast */}
      {actionFeedback && (
        <div
          className={`p-3 rounded-xl border text-xs font-extrabold flex items-center gap-2 animate-bounce ${
            actionFeedback.type === 'success'
              ? 'bg-emerald-500/20 border-emerald-400 text-emerald-200'
              : 'bg-rose-500/20 border-rose-400 text-rose-200'
          }`}
        >
          {actionFeedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          ) : (
            <AlertTriangle className="w-4 h-4 shrink-0 text-rose-400" />
          )}
          <span>{actionFeedback.message}</span>
        </div>
      )}

      {/* Main Interactive Stage: Left Inbox Queue + Right Inspection & Quarantine Vault */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Left: Email Inbox Queue List (5 cols) */}
        <div className="md:col-span-5 rounded-2xl bg-white border border-slate-200 shadow-sm overflow-hidden flex flex-col">
          <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
            <span className="text-xs font-extrabold text-[#172554] flex items-center gap-1.5">
              <Inbox className="w-4 h-4 text-cyan-600" />
              Incoming Queue ({resolvedIds.length}/{emailQueue.length})
            </span>
            <span className="text-[10px] font-mono text-slate-500">
              {emailQueue.length - resolvedIds.length} left
            </span>
          </div>

          <div className="divide-y divide-slate-100 max-h-[360px] overflow-y-auto">
            {emailQueue.map((em, idx) => {
              const isResolved = resolvedIds.includes(em.id);
              const isSelected = selectedEmailIndex === idx;

              return (
                <button
                  key={em.id}
                  type="button"
                  onClick={() => {
                    arcadeSfx.click();
                    setSelectedEmailIndex(idx);
                  }}
                  className={`w-full p-3 text-left transition-all flex items-start gap-2.5 cursor-pointer ${
                    isSelected ? 'bg-cyan-50/80' : 'hover:bg-slate-50'
                  } ${isResolved ? 'opacity-40' : ''}`}
                >
                  <div
                    className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                      isResolved ? 'bg-slate-300' : 'bg-cyan-500 animate-ping'
                    }`}
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between text-[11px] font-bold text-[#172554]">
                      <span className="truncate">{em.senderName}</span>
                      <span className="text-[9px] font-normal text-slate-400 font-mono">
                        {em.date}
                      </span>
                    </div>
                    <div className="text-[11px] font-semibold text-slate-700 truncate mt-0.5">
                      {em.subject}
                    </div>
                    {em.attachment && (
                      <div className="inline-flex items-center gap-1 text-[9px] text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded mt-1">
                        <Paperclip className="w-2.5 h-2.5" />
                        <span className="truncate">{em.attachment.name}</span>
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Email Inspection & Drag Target (7 cols) */}
        <div className="md:col-span-7 space-y-4">
          {activeEmail && (
            <div
              draggable={!isCurrentResolved}
              onDragStart={handleDragStart}
              onDragEnd={handleDragEnd}
              className={`rounded-2xl bg-white border border-slate-200 p-5 shadow-sm space-y-4 transition-transform ${
                isDragging ? 'opacity-50 scale-95 border-cyan-400' : ''
              } ${isCurrentResolved ? 'opacity-60' : ''}`}
            >
              {/* Header Info */}
              <div className="space-y-1.5 border-b border-slate-100 pb-3">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="text-sm font-extrabold text-[#172554] leading-snug">
                    {activeEmail.subject}
                  </h3>
                  <span className="text-[10px] font-mono text-slate-400 shrink-0">
                    ID #{activeEmail.id}
                  </span>
                </div>
                <div className="flex flex-col text-[11px] text-slate-600 gap-0.5">
                  <div>
                    <span className="font-bold text-slate-800">From:</span> {activeEmail.senderName}{' '}
                    <span className="text-cyan-700 font-mono font-semibold">
                      &lt;{activeEmail.senderEmail}&gt;
                    </span>
                  </div>
                  <div>
                    <span className="font-bold text-slate-800">Date:</span> {activeEmail.date}
                  </div>
                </div>
              </div>

              {/* Email Body */}
              <div className="text-xs text-slate-700 leading-relaxed bg-slate-50/70 p-3.5 rounded-xl border border-slate-100 font-sans">
                {activeEmail.body}
              </div>

              {/* Attachment Inspection */}
              {activeEmail.attachment && (
                <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/80 space-y-1">
                  <div className="flex items-center justify-between text-[11px] font-bold text-amber-900">
                    <span className="flex items-center gap-1.5">
                      <Paperclip className="w-3.5 h-3.5 text-amber-700" />
                      Attachment: {activeEmail.attachment.name}
                    </span>
                    <span className="font-mono text-[10px] text-amber-800">
                      {activeEmail.attachment.size}
                    </span>
                  </div>
                  <div className="text-[10px] text-amber-800/90 leading-tight">
                    Audit Note: {activeEmail.attachment.typeNote}
                  </div>
                </div>
              )}

              {/* Action Buttons for Mobile / Non-drag users */}
              {!isCurrentResolved ? (
                <div className="grid grid-cols-2 gap-2.5 pt-2">
                  <button
                    type="button"
                    onClick={handleQuarantine}
                    className="py-3 px-3 rounded-xl bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-600 hover:to-red-700 text-white text-xs font-extrabold shadow-md flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-95"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span>Quarantine Threat</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleMarkSafe}
                    className="py-3 px-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-600 hover:to-teal-700 text-white text-xs font-extrabold shadow-md flex items-center justify-center gap-2 cursor-pointer transition-transform active:scale-95"
                  >
                    <Archive className="w-4 h-4" />
                    <span>Safe / Archive</span>
                  </button>
                </div>
              ) : (
                <div className="p-2.5 rounded-xl bg-slate-100 text-center text-xs font-bold text-slate-500">
                  Email Already Resolved
                </div>
              )}
            </div>
          )}

          {/* Interactive Drag & Drop Quarantine Vault Dropzone */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDropOnQuarantine}
            className={`p-4 rounded-2xl border-2 border-dashed transition-all flex flex-col items-center justify-center gap-1.5 text-center cursor-pointer ${
              isOverQuarantine
                ? 'border-rose-500 bg-rose-500/20 scale-105 shadow-[0_0_25px_rgba(244,63,94,0.4)]'
                : 'border-cyan-400/40 bg-[#09112a] text-cyan-300 hover:border-cyan-300'
            }`}
          >
            <ShieldAlert
              className={`w-7 h-7 ${isOverQuarantine ? 'text-rose-400 animate-bounce' : 'text-cyan-400'}`}
            />
            <div className="text-xs font-black uppercase tracking-wider text-white">
              {isOverQuarantine ? 'Drop Email Here to Quarantine!' : 'Quarantine Vault Dropzone'}
            </div>
            <div className="text-[10px] text-slate-400">
              Drag malicious emails here or use the Quarantine Threat button
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
