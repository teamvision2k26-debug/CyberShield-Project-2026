import React, { useState, useEffect } from 'react';
import {
  Search,
  Shield,
  ShieldAlert,
  ShieldCheck,
  RotateCcw,
  Play,
  Award,
  Clock,
  HelpCircle,
  Sparkles,
  Fingerprint,
  Terminal,
  FileText,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Lightbulb,
  ExternalLink,
  Lock,
  ChevronRight,
} from 'lucide-react';
import { arcadeSfx } from './arcadeAudio';
import { VisualHowToPlay, type TutorialStep } from './VisualHowToPlay';

interface EvidenceItem {
  id: string;
  source: 'chat' | 'ledger' | 'network';
  title: string;
  detail: string;
  isFraudEvidence: boolean;
}

interface CrimeCase {
  caseId: string;
  title: string;
  victim: string;
  incidentType: string;
  brief: string;
  cluesNeeded: number;
  chats: Array<{
    sender: 'suspect' | 'victim';
    name: string;
    text: string;
    evidenceId?: string;
  }>;
  ledgerEntries: Array<{
    date: string;
    desc: string;
    amount: string;
    vpa: string;
    evidenceId?: string;
  }>;
  networkLogs: Array<{
    ip: string;
    geo: string;
    useragent: string;
    flagged: boolean;
    evidenceId?: string;
  }>;
  availableEvidences: EvidenceItem[];
  correctIndictment: {
    scamCategory: string;
    primaryVector: string;
  };
  indictmentOptions: string[];
}

interface CyberDetectiveGameProps {
  language: string;
  onAwardCoins: (coins: number, achievementId?: string) => void;
}

type GameState = 'start' | 'tutorial' | 'playing' | 'indictment' | 'gameover';
type Difficulty = 'Low' | 'Medium' | 'High';

const CRIME_CASES: Record<Difficulty, CrimeCase> = {
  Low: {
    caseId: 'CASE-101',
    title: 'The Courier Customs & UPI Collect Trap',
    victim: 'Rohit Sharma (Software Engineer)',
    incidentType: 'Fake Courier Parcel Scam',
    brief: 'Victim received an urgent message regarding an international parcel held at customs clearance. Money was drained via a rogue payment link.',
    cluesNeeded: 4,
    chats: [
      {
        sender: 'suspect',
        name: 'Express Delivery Officer',
        text: 'Hello sir, your parcel #DH-8921 is stuck at Mumbai customs with pending duty fee of ₹250.',
      },
      {
        sender: 'victim',
        name: 'Rohit',
        text: 'I did not order any international shipment recently?',
      },
      {
        sender: 'suspect',
        name: 'Express Delivery Officer',
        text: 'It contains valuable electronics sent in your name. Pay ₹250 immediately to our officer or legal notice will be served within 2 hours.',
        evidenceId: 'ev-threat',
      },
      {
        sender: 'suspect',
        name: 'Express Delivery Officer',
        text: 'Click here and enter your UPI PIN to receive the customs clearance certificate.',
        evidenceId: 'ev-pin-trap',
      },
    ],
    ledgerEntries: [
      {
        date: 'Today, 10:14 AM',
        desc: 'UPI Collect Request - Customs Clearance',
        amount: '₹25,000.00',
        vpa: 'courier-customs-agent91@okaxis',
        evidenceId: 'ev-mule-account',
      },
      {
        date: 'Today, 08:30 AM',
        desc: 'Starbucks Coffee',
        amount: '₹280.00',
        vpa: 'starbucks@icici',
      },
      {
        date: 'Yesterday',
        desc: 'Electricity Bill Payment',
        amount: '₹1,450.00',
        vpa: 'bescom@sbi',
      },
    ],
    networkLogs: [
      {
        ip: '103.21.244.12',
        geo: 'Phishing SMS Gateway (Cambodia Proxy)',
        useragent: 'Rogue Automated SMS Blaster v4',
        flagged: true,
        evidenceId: 'ev-rogue-ip',
      },
      {
        ip: '157.240.198.35',
        geo: 'Bengaluru (Official ISP)',
        useragent: 'Mozilla/5.0 Android Mobile',
        flagged: false,
      },
    ],
    availableEvidences: [
      {
        id: 'ev-threat',
        source: 'chat',
        title: 'Urgent Legal Threat Ultimatum',
        detail: 'Suspect threatened legal notice within 2 hours to cause panic and rush decision making.',
        isFraudEvidence: true,
      },
      {
        id: 'ev-pin-trap',
        source: 'chat',
        title: 'UPI PIN Request to "Receive" Money',
        detail: 'Suspect explicitly instructed victim to enter UPI PIN to receive a clearance certificate.',
        isFraudEvidence: true,
      },
      {
        id: 'ev-mule-account',
        source: 'ledger',
        title: 'Unverified Mule Account VPA',
        detail: 'Transaction was credited to an unverified private VPA handle rather than official customs portal.',
        isFraudEvidence: true,
      },
      {
        id: 'ev-rogue-ip',
        source: 'network',
        title: 'Offshore SMS Gateway Proxy',
        detail: 'Log analysis reveals message originated from foreign proxy IP masking true sender origin.',
        isFraudEvidence: true,
      },
    ],
    correctIndictment: {
      scamCategory: 'Fake Parcel & UPI Collect Trap',
      primaryVector: 'Entering UPI PIN on a Fraudulent Collect Request',
    },
    indictmentOptions: [
      'Fake Parcel & UPI Collect Trap',
      'SIM Swap Banking Attack',
      'Atmospheric Ransomware Virus',
      'Crypto Investment Ponzi Scheme',
    ],
  },
  Medium: {
    caseId: 'CASE-204',
    title: 'The Telegram VIP Rating & Task Scam',
    victim: 'Pooja Hegde (College Student)',
    incidentType: 'Work-From-Home Task Fraud',
    brief: 'Victim was offered a part-time job liking YouTube videos and rating hotels on Telegram. Promised daily returns of ₹3,000.',
    cluesNeeded: 5,
    chats: [
      {
        sender: 'suspect',
        name: 'HR Recruiter Maria',
        text: 'Congratulations Pooja! You are shortlisted for daily rating tasks. Earn ₹50 per review, 10 minutes work.',
      },
      {
        sender: 'suspect',
        name: 'HR Recruiter Maria',
        text: 'To unlock VIP tasks with 300% guaranteed profit, deposit a refundable training fee of ₹5,000 to merchant wallet.',
        evidenceId: 'ev-advance-fee',
      },
      {
        sender: 'suspect',
        name: 'HR Recruiter Maria',
        text: 'Download our internal staff APK: TaskMasterPro.apk from this link.',
        evidenceId: 'ev-apk-file',
      },
      {
        sender: 'victim',
        name: 'Pooja',
        text: 'Can I withdraw my deposit now?',
      },
      {
        sender: 'suspect',
        name: 'HR Recruiter Maria',
        text: 'System blocked! You must pay ₹15,000 tax clearance to unfreeze your ₹50,000 virtual balance.',
        evidenceId: 'ev-freeze-extort',
      },
    ],
    ledgerEntries: [
      {
        date: 'Today, 02:40 PM',
        desc: 'IMPS Outward - VIP Task Merchant',
        amount: '₹5,000.00',
        vpa: 'task-merchant-deposit@ybl',
        evidenceId: 'ev-merchant-vpa',
      },
      {
        date: 'Today, 01:10 PM',
        desc: 'Cafeteria Lunch',
        amount: '₹140.00',
        vpa: 'college-cafe@upi',
      },
    ],
    networkLogs: [
      {
        ip: '185.220.101.5',
        geo: 'Tor Exit Node / Darknet Host',
        useragent: 'Telegram Bot API Fake Dashboard',
        flagged: true,
        evidenceId: 'ev-tor-ip',
      },
    ],
    availableEvidences: [
      {
        id: 'ev-advance-fee',
        source: 'chat',
        title: 'Advance Registration / Training Deposit',
        detail: 'Demand for upfront money to unlock basic employment tasks.',
        isFraudEvidence: true,
      },
      {
        id: 'ev-apk-file',
        source: 'chat',
        title: 'Malicious External Task APK',
        detail: 'Directing victim to download unsigned mobile application bypassing Play Store security.',
        isFraudEvidence: true,
      },
      {
        id: 'ev-freeze-extort',
        source: 'chat',
        title: 'Fake Virtual Balance Frozen Lure',
        detail: 'Fabricated virtual profits held hostage to demand larger extortion payments.',
        isFraudEvidence: true,
      },
      {
        id: 'ev-merchant-vpa',
        source: 'ledger',
        title: 'Private Mule Account Deposit',
        detail: 'Funds transferred to third-party mule account with no corporate registration.',
        isFraudEvidence: true,
      },
      {
        id: 'ev-tor-ip',
        source: 'network',
        title: 'Anonymized Tor Network Traffic',
        detail: 'Dashboard host routing traffic through Tor onion network to conceal criminal identity.',
        isFraudEvidence: true,
      },
    ],
    correctIndictment: {
      scamCategory: 'Work-From-Home Task & Advance-Fee Fraud',
      primaryVector: 'Prepaid Task Deposit and Malicious Android APK',
    },
    indictmentOptions: [
      'Work-From-Home Task & Advance-Fee Fraud',
      'ATM Card Skimming Attack',
      'SIM Swapping Identity Theft',
      'Phishing Email Invoice Scam',
    ],
  },
  High: {
    caseId: 'CASE-309',
    title: 'The Digital Arrest & Video Extortion Syndicate',
    victim: 'Dr. Anand Murthy (Senior Physician)',
    incidentType: 'Digital Arrest Law Enforcement Extortion',
    brief: 'Victim was intimidated over a video call by fraudsters dressed in simulated police uniforms claiming a narcotic package was intercepted in his name.',
    cluesNeeded: 6,
    chats: [
      {
        sender: 'suspect',
        name: 'Fake Inspector Cyber Branch',
        text: 'This is Crime Branch Delhi. A parcel with 16 fake passports and narcotic drugs intercepted at customs in your Aadhaar name.',
        evidenceId: 'ev-drugs-parcel',
      },
      {
        sender: 'suspect',
        name: 'Fake Inspector Cyber Branch',
        text: 'You are placed under immediate DIGITAL ARREST. You cannot disconnect this camera or contact family until cleared by judge.',
        evidenceId: 'ev-digital-arrest',
      },
      {
        sender: 'suspect',
        name: 'Fake Inspector Cyber Branch',
        text: 'Transfer your entire savings of ₹2,50,000 to the Reserve Bank Verification Escrow Account for financial integrity audit.',
        evidenceId: 'ev-rbi-escrow',
      },
      {
        sender: 'victim',
        name: 'Dr. Anand',
        text: 'I am innocent, please verify my identity with local station.',
      },
      {
        sender: 'suspect',
        name: 'Fake Inspector Cyber Branch',
        text: 'Do not speak! Supreme Court non-bailable arrest warrant will be dispatched in 30 minutes.',
        evidenceId: 'ev-court-warrant',
      },
    ],
    ledgerEntries: [
      {
        date: 'Today, 11:20 AM',
        desc: 'RTGS To "RBI Safe Escrow Account"',
        amount: '₹2,50,000.00',
        vpa: 'rbi-escrow-security.gov@icici',
        evidenceId: 'ev-fake-escrow',
      },
    ],
    networkLogs: [
      {
        ip: '194.26.29.112',
        geo: 'Spoofed Caller ID Gateway (VoIP Server)',
        useragent: 'Skype/Teams Fake Uniform Video Stream',
        flagged: true,
        evidenceId: 'ev-spoofed-voip',
      },
    ],
    availableEvidences: [
      {
        id: 'ev-drugs-parcel',
        source: 'chat',
        title: 'Narcotics & Fake Passport Accusation',
        detail: 'Standard fear-inducing accusation alleging intercepted contraband.',
        isFraudEvidence: true,
      },
      {
        id: 'ev-digital-arrest',
        source: 'chat',
        title: 'Fabricated "Digital Arrest" Order',
        detail: 'Law enforcement has no legal provision for digital arrest over video calls.',
        isFraudEvidence: true,
      },
      {
        id: 'ev-rbi-escrow',
        source: 'chat',
        title: 'Fake "RBI Verification Escrow" Account',
        detail: 'Government agencies never ask citizens to transfer money to personal escrow accounts.',
        isFraudEvidence: true,
      },
      {
        id: 'ev-court-warrant',
        source: 'chat',
        title: 'Threat of Immediate Arrest Warrant',
        detail: 'Simulated high-court ultimatums designed to induce extreme psychological duress.',
        isFraudEvidence: true,
      },
      {
        id: 'ev-fake-escrow',
        source: 'ledger',
        title: 'Fraudulent Commercial Account Wire',
        detail: 'Transfer routed to private bank account masquerading as the Reserve Bank.',
        isFraudEvidence: true,
      },
      {
        id: 'ev-spoofed-voip',
        source: 'network',
        title: 'VoIP Caller ID Spoofing Gateway',
        detail: 'Video stream broadcast from virtual VoIP server spoofing official agency numbers.',
        isFraudEvidence: true,
      },
    ],
    correctIndictment: {
      scamCategory: 'Digital Arrest Law Enforcement Extortion',
      primaryVector: 'Impersonating Police / CBI Officers over Video Calls',
    },
    indictmentOptions: [
      'Digital Arrest Law Enforcement Extortion',
      'Credit Card Point Redemption Scam',
      'Lottery Sweepstakes Winning Notification',
      'Malicious Website Drive-By Download',
    ],
  },
};

const TUTORIAL_STEPS: TutorialStep[] = [
  {
    title: '1. Crime Scene Investigation Board',
    badge: 'Investigation Overview',
    instruction:
      'As CyberShield Lead Detective, you are tasked with solving cyber fraud cases. Inspect three digital sources: Intercepted Chats, Financial Ledger, and Network Logs.',
    subtext: 'Every cybercrime leaves a digital trail of clues.',
  },
  {
    title: '2. Scan & Flag Suspicious Artifacts',
    badge: 'Evidence Collection',
    instruction:
      'Click or tap on suspicious messages, anomalous money transfers, or rogue IP records to scan them with your cyber magnifying tool.',
    subtext: 'Look for artificial urgency, threats of arrest, and unauthorized payment VPAs!',
  },
  {
    title: '3. Collect Clues into the Evidence Locker',
    badge: 'Building the Case',
    instruction:
      'Flagged artifacts are validated and pinned to your Evidence Locker. Gather all required clues to unlock the formal Indictment Phase.',
    subtext: 'Collect 100% of the required evidence to build an ironclad case.',
  },
  {
    title: '4. Indict the Fraud Syndicate',
    badge: 'Indictment & Arrest',
    instruction:
      'Once your evidence locker is full, enter the Indictment Phase. Identify the correct Scam Category and fraud technique used by the perpetrators.',
    subtext: 'Selecting the correct fraud modus operandi wins the case and closes the investigation.',
  },
  {
    title: '5. Earn Detective Rank & Final Debrief',
    badge: 'Results & Cyber Takeaways',
    instruction:
      'Receive your Detective Rank (Rookie, Investigator, Senior Sleuth, Master Detective), total score, time taken, and key prevention lessons.',
    subtext: 'Learn how to detect real-world fraud schemes before anyone falls victim.',
  },
];

export const CyberDetectiveGame: React.FC<CyberDetectiveGameProps> = ({ language, onAwardCoins }) => {
  const [gameState, setGameState] = useState<GameState>('start');
  const [difficulty, setDifficulty] = useState<Difficulty>('Medium');
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [hintsRemaining, setHintsRemaining] = useState(2);
  const [activeTab, setActiveTab] = useState<'chat' | 'ledger' | 'network'>('chat');
  const [collectedEvidenceIds, setCollectedEvidenceIds] = useState<string[]>([]);
  const [selectedIndictment, setSelectedIndictment] = useState<string | null>(null);

  // Timer
  const [secondsRemaining, setSecondsRemaining] = useState(90);
  const [totalTimeTaken, setTotalTimeTaken] = useState(0);
  const [clueToast, setClueToast] = useState<string | null>(null);

  const activeCase = CRIME_CASES[difficulty];

  const startNewGame = (diff: Difficulty) => {
    arcadeSfx.click();
    setDifficulty(diff);
    const newCase = CRIME_CASES[diff];
    setCollectedEvidenceIds([]);
    setScore(0);
    setMistakes(0);
    setHintsRemaining(diff === 'Low' ? 3 : diff === 'Medium' ? 2 : 1);
    setSecondsRemaining(diff === 'Low' ? 120 : diff === 'Medium' ? 90 : 60);
    setTotalTimeTaken(0);
    setActiveTab('chat');
    setSelectedIndictment(null);
    setGameState('playing');
  };

  // Timer countdown
  useEffect(() => {
    if (gameState !== 'playing' && gameState !== 'indictment') return;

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

  // Clue Toast timer
  useEffect(() => {
    if (!clueToast) return;
    const timeout = setTimeout(() => setClueToast(null), 3000);
    return () => clearTimeout(timeout);
  }, [clueToast]);

  // Award Coins on Completion
  useEffect(() => {
    if (gameState === 'gameover') {
      const earnedCoins = Math.min(60, Math.max(10, Math.floor(score / 3)));
      onAwardCoins(earnedCoins, 'cyber-detective');
    }
  }, [gameState, score, onAwardCoins]);

  // Evidence Click Handler
  const handleInspectArtifact = (evidenceId?: string) => {
    if (!evidenceId) {
      arcadeSfx.error();
      setMistakes((m) => m + 1);
      setClueToast('No malicious indicator here. Inspect other communications or transactions.');
      return;
    }

    if (collectedEvidenceIds.includes(evidenceId)) {
      setClueToast('Evidence already pinned to your case file.');
      return;
    }

    const evidence = activeCase.availableEvidences.find((e) => e.id === evidenceId);
    if (evidence) {
      arcadeSfx.coin();
      setScore((s) => s + 30);
      setCollectedEvidenceIds((prev) => [...prev, evidenceId]);
      setClueToast(`✓ Evidence Uncovered: ${evidence.title}!`);

      // If all clues collected, unlock indictment
      if (collectedEvidenceIds.length + 1 >= activeCase.cluesNeeded) {
        arcadeSfx.levelUp();
      }
    }
  };

  // Hint Handler
  const handleUseHint = () => {
    if (hintsRemaining <= 0) return;
    arcadeSfx.click();
    setHintsRemaining((h) => h - 1);

    const uncollected = activeCase.availableEvidences.find(
      (e) => !collectedEvidenceIds.includes(e.id)
    );
    if (uncollected) {
      setActiveTab(uncollected.source);
      setClueToast(`Detective Hint: Check the ${uncollected.source.toUpperCase()} terminal for evidence!`);
    }
  };

  // Indictment Submission
  const handleIndict = () => {
    if (!selectedIndictment) return;

    if (selectedIndictment === activeCase.correctIndictment.scamCategory) {
      arcadeSfx.levelUp();
      setScore((s) => s + 80);
      setGameState('gameover');
    } else {
      arcadeSfx.error();
      setScore((s) => Math.max(0, s - 25));
      setMistakes((m) => m + 1);
      setClueToast('✗ Incorrect indictment! Re-evaluate your collected evidence.');
    }
  };

  // 1. START SCREEN
  if (gameState === 'start') {
    return (
      <div className="p-6 sm:p-10 max-w-2xl mx-auto text-center space-y-6">
        <div className="w-20 h-20 mx-auto rounded-3xl bg-gradient-to-br from-violet-600 via-purple-600 to-indigo-600 flex items-center justify-center shadow-[0_0_35px_rgba(124,58,237,0.4)]">
          <Fingerprint className="w-10 h-10 text-white" />
        </div>

        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-500/15 border border-violet-400/40 text-[11px] font-extrabold text-violet-300 uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" />
            Digital Forensics & Crime Investigation
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#172554] tracking-tight">
            Cyber Detective – Digital Crime Investigation
          </h2>
          <p className="text-xs sm:text-sm text-[#475569] max-w-lg mx-auto leading-relaxed">
            Step into the shoes of a Cyber Crime Branch detective. Intercept fraudulent chat logs, audit suspicious UPI transaction ledgers, analyze network IPs, collect digital evidence, and indict the criminal fraud ring!
          </p>
        </div>

        {/* Difficulty Selection */}
        <div className="space-y-3 pt-2">
          <div className="text-xs font-bold text-[#172554] uppercase tracking-wider">
            Select Case Difficulty
          </div>
          <div className="flex flex-wrap justify-center gap-2.5">
            {(['Low', 'Medium', 'High'] as Difficulty[]).map((diff) => {
              const c = CRIME_CASES[diff];
              return (
                <button
                  key={diff}
                  type="button"
                  onClick={() => {
                    arcadeSfx.click();
                    setDifficulty(diff);
                  }}
                  className={`px-5 py-3 rounded-2xl text-xs font-extrabold transition-all cursor-pointer shadow-sm text-left ${
                    difficulty === diff
                      ? 'bg-gradient-to-r from-violet-600 to-indigo-600 text-white shadow-violet-500/30 scale-105'
                      : 'bg-slate-100 hover:bg-slate-200 text-[#172554]'
                  }`}
                >
                  <div className="text-sm font-black">{diff}: {c.caseId}</div>
                  <div className="text-[10px] opacity-80">{c.incidentType}</div>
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
            <HelpCircle className="w-4 h-4 text-violet-600" />
            <span>HOW TO PLAY</span>
          </button>

          <button
            type="button"
            onClick={() => startNewGame(difficulty)}
            className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 hover:brightness-110 text-white text-xs font-extrabold shadow-[0_0_25px_rgba(124,58,237,0.4)] transition-all cursor-pointer"
          >
            <Play className="w-4 h-4 fill-white" />
            <span>START INVESTIGATION</span>
          </button>
        </div>
      </div>
    );
  }

  // 2. VISUAL TUTORIAL SCREEN
  if (gameState === 'tutorial') {
    return (
      <VisualHowToPlay
        gameId="cyber-detective"
        gameTitle="Cyber Detective – Digital Crime Investigation"
        steps={TUTORIAL_STEPS}
        onStartGame={() => startNewGame(difficulty)}
        onBackToStart={() => setGameState('start')}
      />
    );
  }

  // 3. GAME OVER / FINAL SUMMARY SCREEN
  if (gameState === 'gameover') {
    const isSolved = selectedIndictment === activeCase.correctIndictment.scamCategory;
    const rank =
      score >= 180
        ? 'Master Cyber Detective'
        : score >= 120
        ? 'Senior Cyber Sleuth'
        : score >= 80
        ? 'Field Forensic Inspector'
        : 'Junior Investigator';

    return (
      <div className="p-6 sm:p-10 max-w-xl mx-auto text-center space-y-6 animate-fadeIn">
        <div
          className={`w-20 h-20 mx-auto rounded-3xl flex items-center justify-center shadow-lg text-white ${
            isSolved
              ? 'bg-gradient-to-br from-violet-600 to-indigo-600 shadow-violet-500/40'
              : 'bg-gradient-to-br from-rose-500 to-red-600 shadow-rose-500/40'
          }`}
        >
          {isSolved ? <Award className="w-10 h-10" /> : <AlertTriangle className="w-10 h-10" />}
        </div>

        <div className="space-y-1">
          <div className="text-xs font-extrabold uppercase tracking-widest text-violet-600">
            {isSolved ? 'Investigation Successfully Concluded!' : 'Case Unsolved'}
          </div>
          <h2 className="text-2xl sm:text-3xl font-black text-[#172554]">
            {isSolved ? `Rank Conferred: ${rank}` : 'Perpetrator Evaded Indictment'}
          </h2>
          <p className="text-xs text-[#475569]">
            {activeCase.caseId}: {activeCase.title}
          </p>
        </div>

        {/* Results Matrix */}
        <div className="grid grid-cols-2 gap-3 text-left">
          <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200 space-y-1">
            <div className="text-[11px] text-[#475569] uppercase font-bold">Investigation Score</div>
            <div className="text-2xl font-black text-[#7C3AED] font-mono">{score} pts</div>
          </div>
          <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 space-y-1">
            <div className="text-[11px] text-[#475569] uppercase font-bold">Clues Gathered</div>
            <div className="text-2xl font-black text-[#16A34A] font-mono">
              {collectedEvidenceIds.length} / {activeCase.cluesNeeded}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 space-y-1">
            <div className="text-[11px] text-[#475569] uppercase font-bold">Time to Solve</div>
            <div className="text-2xl font-black text-[#2563EB] font-mono">
              {Math.floor(totalTimeTaken / 60)}:
              {String(totalTimeTaken % 60).padStart(2, '0')}
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-1">
            <div className="text-[11px] text-[#475569] uppercase font-bold">Investigation Flaws</div>
            <div className="text-2xl font-black text-rose-600 font-mono">{mistakes}</div>
          </div>
        </div>

        {/* Case Debriefing */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-left space-y-2 text-xs">
          <div className="font-extrabold text-[#172554] flex items-center gap-1.5 uppercase tracking-wider text-[11px]">
            <ShieldCheck className="w-4 h-4 text-emerald-600" />
            <span>Forensic Case Debriefing</span>
          </div>
          <p className="text-slate-600 leading-relaxed">
            Perpetrator Modus Operandi:{' '}
            <strong className="text-slate-900">{activeCase.correctIndictment.scamCategory}</strong>.
            The primary deception utilized{' '}
            <strong className="text-slate-900">{activeCase.correctIndictment.primaryVector}</strong>.
          </p>
        </div>

        {/* Buttons */}
        <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={() => startNewGame(difficulty)}
            className="inline-flex items-center gap-2 px-7 py-3 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 text-white text-xs font-extrabold shadow-md hover:brightness-110 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Investigate Again</span>
          </button>
          <button
            type="button"
            onClick={() => setGameState('start')}
            className="px-6 py-3 rounded-2xl bg-slate-100 hover:bg-slate-200 text-[#172554] text-xs font-bold cursor-pointer"
          >
            Change Case
          </button>
        </div>
      </div>
    );
  }

  // 4. ACTIVE INVESTIGATION BOARD
  const hasAllClues = collectedEvidenceIds.length >= activeCase.cluesNeeded;

  return (
    <div className="p-4 sm:p-6 space-y-4 max-w-4xl mx-auto select-none">
      {/* Top HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 rounded-2xl bg-[#0d0926] border border-violet-500/30 text-white shadow-md">
        <div className="flex items-center gap-4 text-xs font-mono">
          <div className="flex items-center gap-1.5 text-amber-300">
            <Clock className="w-4 h-4 animate-spin" />
            <span>{secondsRemaining}s left</span>
          </div>
          <div className="flex items-center gap-1.5 text-emerald-300">
            <Fingerprint className="w-4 h-4" />
            <span>
              Clues: {collectedEvidenceIds.length}/{activeCase.cluesNeeded}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-extrabold text-violet-300 font-mono">
            Score: {score} pts
          </span>
          <button
            type="button"
            onClick={handleUseHint}
            disabled={hintsRemaining <= 0}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
              hintsRemaining > 0
                ? 'bg-amber-500/20 text-amber-300 border-amber-400/40 hover:bg-amber-500/30'
                : 'opacity-40 border-white/10 text-slate-500 pointer-events-none'
            }`}
          >
            <Lightbulb className="w-3.5 h-3.5" />
            <span>Hint ({hintsRemaining})</span>
          </button>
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

      {/* Clue Toast */}
      {clueToast && (
        <div className="p-3 rounded-xl bg-violet-500/20 border border-violet-400 text-violet-200 text-xs font-bold flex items-center gap-2 animate-bounce">
          <Sparkles className="w-4 h-4 text-violet-300 shrink-0" />
          <span>{clueToast}</span>
        </div>
      )}

      {/* Case Header Brief */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-1">
        <div className="flex items-center justify-between text-xs font-bold text-slate-400">
          <span>{activeCase.caseId}</span>
          <span className="text-rose-600 uppercase font-extrabold">{activeCase.incidentType}</span>
        </div>
        <h3 className="text-base font-extrabold text-[#172554]">{activeCase.title}</h3>
        <p className="text-xs text-slate-600 leading-relaxed">{activeCase.brief}</p>
      </div>

      {/* Terminal Switcher Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
        <button
          type="button"
          onClick={() => {
            arcadeSfx.click();
            setActiveTab('chat');
          }}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'chat'
              ? 'bg-violet-600 text-white shadow-md'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>Intercepted Chats</span>
        </button>

        <button
          type="button"
          onClick={() => {
            arcadeSfx.click();
            setActiveTab('ledger');
          }}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'ledger'
              ? 'bg-violet-600 text-white shadow-md'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Terminal className="w-3.5 h-3.5" />
          <span>Transaction Ledger</span>
        </button>

        <button
          type="button"
          onClick={() => {
            arcadeSfx.click();
            setActiveTab('network');
          }}
          className={`flex-1 py-2.5 px-3 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            activeTab === 'network'
              ? 'bg-violet-600 text-white shadow-md'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          <Fingerprint className="w-3.5 h-3.5" />
          <span>Network IP Terminal</span>
        </button>
      </div>

      {/* Terminal Content Stage */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-sm min-h-[220px]">
        {/* Tab 1: Chats */}
        {activeTab === 'chat' && (
          <div className="space-y-3">
            <div className="text-[11px] text-slate-400 font-semibold">
              Tip: Click any suspicious message to scan for digital evidence clues.
            </div>
            <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
              {activeCase.chats.map((msg, idx) => {
                const isSuspect = msg.sender === 'suspect';
                const isCollected = msg.evidenceId && collectedEvidenceIds.includes(msg.evidenceId);

                return (
                  <div
                    key={idx}
                    onClick={() => handleInspectArtifact(msg.evidenceId)}
                    className={`p-3 rounded-xl text-xs leading-relaxed transition-all cursor-pointer ${
                      isSuspect
                        ? 'bg-rose-50 border border-rose-200/80 text-rose-950 hover:border-rose-400'
                        : 'bg-slate-100 text-slate-800 ml-6'
                    } ${isCollected ? 'ring-2 ring-emerald-500 bg-emerald-50' : ''}`}
                  >
                    <div className="flex items-center justify-between text-[10px] font-bold mb-1 opacity-75">
                      <span>{msg.name}</span>
                      {isCollected && (
                        <span className="text-emerald-700 font-extrabold flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Pinned Evidence
                        </span>
                      )}
                    </div>
                    <div>"{msg.text}"</div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 2: Ledger */}
        {activeTab === 'ledger' && (
          <div className="space-y-3">
            <div className="text-[11px] text-slate-400 font-semibold">
              Tip: Audit financial transfers. Click suspicious mule accounts or unauthorized debits.
            </div>
            <div className="space-y-2 max-h-[260px] overflow-y-auto">
              {activeCase.ledgerEntries.map((entry, idx) => {
                const isCollected = entry.evidenceId && collectedEvidenceIds.includes(entry.evidenceId);

                return (
                  <div
                    key={idx}
                    onClick={() => handleInspectArtifact(entry.evidenceId)}
                    className={`p-3 rounded-xl border text-xs flex items-center justify-between gap-3 transition-all cursor-pointer ${
                      isCollected
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                        : 'border-slate-200 bg-slate-50 hover:border-violet-400 text-slate-800'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="font-bold">{entry.desc}</div>
                      <div className="text-[10px] font-mono text-slate-500">
                        VPA: {entry.vpa} · {entry.date}
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="font-mono font-extrabold text-sm text-rose-600">
                        {entry.amount}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Tab 3: Network Logs */}
        {activeTab === 'network' && (
          <div className="space-y-3">
            <div className="text-[11px] text-slate-400 font-semibold">
              Tip: Analyze server IP routing. Flag offshore VPNs and spoofed VoIP connections.
            </div>
            <div className="space-y-2 max-h-[260px] overflow-y-auto font-mono text-xs">
              {activeCase.networkLogs.map((log, idx) => {
                const isCollected = log.evidenceId && collectedEvidenceIds.includes(log.evidenceId);

                return (
                  <div
                    key={idx}
                    onClick={() => handleInspectArtifact(log.evidenceId)}
                    className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition-all cursor-pointer ${
                      isCollected
                        ? 'border-emerald-500 bg-emerald-50 text-emerald-950'
                        : 'border-slate-200 bg-slate-900 text-cyan-300 hover:border-cyan-400'
                    }`}
                  >
                    <div className="space-y-0.5">
                      <div className="font-bold">{log.ip}</div>
                      <div className="text-[10px] text-slate-400 font-sans">{log.geo}</div>
                    </div>
                    <span className="text-[10px] px-2 py-1 rounded bg-white/10 text-slate-200">
                      {log.useragent}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Evidence Locker Status & Indictment Call to Action */}
      <div className="p-4 rounded-2xl bg-[#0e163d] border border-violet-500/30 text-white space-y-3">
        <div className="flex items-center justify-between">
          <div className="text-xs font-extrabold uppercase tracking-wider text-violet-300 flex items-center gap-1.5">
            <Fingerprint className="w-4 h-4 text-violet-400" />
            <span>Case Evidence Locker ({collectedEvidenceIds.length}/{activeCase.cluesNeeded})</span>
          </div>
          {hasAllClues && (
            <span className="text-[10px] font-black px-2.5 py-0.5 rounded-full bg-emerald-500 text-slate-950 uppercase animate-pulse">
              Ready to Indict!
            </span>
          )}
        </div>

        {/* Evidence Chips */}
        <div className="flex flex-wrap gap-2">
          {activeCase.availableEvidences
            .filter((e) => collectedEvidenceIds.includes(e.id))
            .map((e) => (
              <span
                key={e.id}
                className="px-2.5 py-1 rounded-xl bg-violet-500/20 border border-violet-400/40 text-[11px] font-semibold text-violet-200 flex items-center gap-1"
              >
                <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                <span>{e.title}</span>
              </span>
            ))}
        </div>

        {/* Indict Button */}
        {hasAllClues && gameState === 'playing' && (
          <div className="pt-2">
            <button
              type="button"
              onClick={() => {
                arcadeSfx.click();
                setGameState('indictment');
              }}
              className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:brightness-110 text-white text-xs font-black uppercase tracking-wider shadow-[0_0_20px_rgba(124,58,237,0.4)] cursor-pointer flex items-center justify-center gap-2 animate-bounce"
            >
              <span>PROCEED TO COURT INDICTMENT</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>

      {/* Indictment Phase Overlay */}
      {gameState === 'indictment' && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="w-full max-w-lg rounded-3xl bg-[#09112a] border-2 border-violet-500 p-6 space-y-4 shadow-[0_0_50px_rgba(124,58,237,0.4)] animate-fadeIn">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div className="flex items-center gap-2">
                <Fingerprint className="w-5 h-5 text-violet-400" />
                <h3 className="text-base font-extrabold text-white">
                  Formal Fraud Indictment
                </h3>
              </div>
              <span className="text-xs font-mono text-violet-300">{activeCase.caseId}</span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Based on your gathered digital evidence, select the exact fraud modus operandi of the perpetrator:
            </p>

            <div className="space-y-2 pt-1">
              {activeCase.indictmentOptions.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSelectedIndictment(opt)}
                  className={`w-full p-3 rounded-xl border text-left text-xs font-bold transition-all cursor-pointer flex items-center justify-between ${
                    selectedIndictment === opt
                      ? 'bg-violet-600 text-white border-violet-400 shadow-md'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <span>{opt}</span>
                  {selectedIndictment === opt && <CheckCircle2 className="w-4 h-4 text-emerald-300" />}
                </button>
              ))}
            </div>

            <div className="pt-3 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setGameState('playing')}
                className="px-4 py-2.5 rounded-xl bg-white/10 text-slate-300 text-xs font-bold cursor-pointer"
              >
                Review Evidence
              </button>
              <button
                type="button"
                disabled={!selectedIndictment}
                onClick={handleIndict}
                className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 disabled:opacity-40 text-white text-xs font-black shadow-lg cursor-pointer"
              >
                FILE CHARGES & ARREST
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
