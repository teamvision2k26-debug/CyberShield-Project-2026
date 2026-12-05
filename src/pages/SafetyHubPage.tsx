import React, { useState, useEffect, useMemo } from 'react';
import {
  KeyRound,
  Link2,
  QrCode,
  Briefcase,
  MonitorOff,
  PhoneCall,
  Play,
  ShieldCheck,
  CheckCircle2,
  Search,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { SupportedLanguage } from '../types';
import { ThreeDAwarenessVideoPlayer } from '../components/awareness/ThreeDAwarenessVideoPlayer';
import type { AwarenessTopicId } from '../components/awareness/threeDVideoScenes';

interface AwarenessVideoTopicCard {
  id: AwarenessTopicId;
  number: string;
  relatedGuideIds: string[];
  icon: React.ComponentType<{ className?: string }>;
  gradient: string;
  glow: string;
  title: Record<SupportedLanguage, string>;
  shortExplanation: Record<SupportedLanguage, string>;
  safetyTips: Record<SupportedLanguage, string[]>;
}

const AWARENESS_TOPICS: AwarenessVideoTopicCard[] = [
  {
    id: 'topic-otp',
    number: '01',
    relatedGuideIds: ['guide-otp-fraud'],
    icon: KeyRound,
    gradient: 'from-cyan-400 to-blue-600',
    glow: 'shadow-[0_8px_24px_rgba(34,211,238,0.42)]',
    title: {
      en: 'OTP, PIN and Password Safety',
      kn: 'OTP, PIN ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್ ಸುರಕ್ಷತೆ',
      hi: 'OTP, PIN और पासवर्ड सुरक्षा',
    },
    shortExplanation: {
      en: 'Keep one-time codes, ATM PINs, and passwords strictly private.',
      kn: 'OTP, ATM PIN ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್‌ಗಳನ್ನು ಯಾರಿಗೂ ನೀಡಬೇಡಿ.',
      hi: 'OTP, ATM PIN और पासवर्ड हमेशा गोपनीय रखें।',
    },
    safetyTips: {
      en: [
        'Banks and government agencies never request OTPs, PINs, or passwords on calls.',
        'Enable Two-Factor Authentication and never reuse your banking password.',
      ],
      kn: [
        'ಬ್ಯಾಂಕ್ ಅಥವಾ ಸರ್ಕಾರಿ ಅಧಿಕಾರಿಗಳು ಕರೆ ಮಾಡಿ OTP ಅಥವಾ PIN ಕೇಳುವುದಿಲ್ಲ.',
        '2FA ಆನ್ ಮಾಡಿ ಮತ್ತು ಬ್ಯಾಂಕಿಂಗ್‌ಗೆ ವಿಶಿಷ್ಟ ಪಾಸ್‌ವರ್ಡ್ ಬಳಸಿ.',
      ],
      hi: [
        'बैंक या सरकारी अधिकारी कॉल करके कभी भी OTP, PIN या पासवर्ड नहीं मांगते।',
        'टू-फैक्टर ऑथेंटिकेशन (2FA) चालू रखें और हर खाते के लिए अलग पासवर्ड बनाएं।',
      ],
    },
  },
  {
    id: 'topic-links',
    number: '02',
    relatedGuideIds: ['guide-phishing-attacks', 'guide-ecommerce-scams'],
    icon: Link2,
    gradient: 'from-sky-400 to-indigo-600',
    glow: 'shadow-[0_8px_24px_rgba(56,189,248,0.42)]',
    title: {
      en: 'Suspicious Links and Fake Websites',
      kn: 'ಅನುಮಾನಾಸ್ಪದ ಲಿಂಕ್‌ಗಳು ಮತ್ತು ನಕಲಿ ವೆಬ್‌ಸೈಟ್‌ಗಳು',
      hi: 'संदिग्ध लिंक और नकली वेबसाइट',
    },
    shortExplanation: {
      en: 'Verify domain spelling before opening KYC, reward, or delivery links.',
      kn: 'KYC, ಬಹುಮಾನ ಅಥವಾ ಡೆಲಿವರಿ ಲಿಂಕ್ ತೆರೆಯುವ ಮುನ್ನ ವಿಳಾಸ ಪರಿಶೀಲಿಸಿ.',
      hi: 'KYC, इनाम या डिलीवरी लिंक खोलने से पहले वेबसाइट का नाम जांचें।',
    },
    safetyTips: {
      en: [
        'Never enter banking logins on shortened URLs or lookalike domain names.',
        'Always open official mobile apps directly instead of tapping SMS links.',
      ],
      kn: [
        'ನಕಲಿ ಅಥವಾ ಸಂಕ್ಷಿಪ್ತ ಲಿಂಕ್‌ಗಳಲ್ಲಿ ಬ್ಯಾಂಕ್ ವಿವರಗಳನ್ನು ನಮೂದಿಸಬೇಡಿ.',
        'SMS ಲಿಂಕ್ ಬದಲು ನೇರವಾಗಿ ಅಧಿಕೃತ ಆ್ಯಪ್ ತೆರೆಯಿರಿ.',
      ],
      hi: [
        'अज्ञात छोटे लिंक या गलत स्पेलिंग वाले पोर्टल पर कभी लॉगिन न करें।',
        'मैसेज के लिंक के बजाय हमेशा सीधे आधिकारिक ऐप खोलें।',
      ],
    },
  },
  {
    id: 'topic-upi',
    number: '03',
    relatedGuideIds: ['guide-upi-scams', 'guide-social-media'],
    icon: QrCode,
    gradient: 'from-teal-400 to-cyan-600',
    glow: 'shadow-[0_8px_24px_rgba(45,212,191,0.42)]',
    title: {
      en: 'UPI and QR Code Scams',
      kn: 'UPI ಮತ್ತು QR ಕೋಡ್ ವಂಚನೆಗಳು',
      hi: 'UPI और QR कोड स्कैम',
    },
    shortExplanation: {
      en: 'Your UPI PIN only sends money out—it never brings money in.',
      kn: 'ಹಣ ಪಡೆಯಲು UPI PIN ಅಗತ್ಯವಿಲ್ಲ; PIN ಹಾಕಿದರೆ ಹಣ ಕಡಿತವಾಗುತ್ತದೆ.',
      hi: 'UPI PIN सिर्फ पैसे भेजने के लिए होता है—पाने के लिए कभी नहीं।',
    },
    safetyTips: {
      en: [
        'Never scan unknown QR codes or approve collect popups to receive money.',
        'Check the recipient name and exact amount before confirming your UPI PIN.',
      ],
      kn: [
        'ಹಣ ಪಡೆಯಲು QR ಕೋಡ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಬೇಡಿ ಅಥವಾ Collect ವಿನಂತಿ ಒಪ್ಪಬೇಡಿ.',
        'PIN ಹಾಕುವ ಮುನ್ನ ಸ್ವೀಕರಿಸುವವರ ಹೆಸರು ಮತ್ತು ಮೊತ್ತ ಖಚಿತಪಡಿಸಿ.',
      ],
      hi: [
        'पैसे या कैशबैक पाने के लिए कभी QR कोड स्कैन न करें और न रिक्वेस्ट मंज़ूर करें।',
        'PIN डालने से पहले प्राप्तकर्ता का नाम और राशि ध्यान से देखें।',
      ],
    },
  },
  {
    id: 'topic-jobs',
    number: '04',
    relatedGuideIds: ['guide-fake-jobs'],
    icon: Briefcase,
    gradient: 'from-blue-400 to-violet-600',
    glow: 'shadow-[0_8px_24px_rgba(96,165,250,0.42)]',
    title: {
      en: 'Fake Job Offers and Rewards',
      kn: 'ನಕಲಿ ಉದ್ಯೋಗ ಆಫರ್‌ಗಳು ಮತ್ತು ಬಹುಮಾನಗಳು',
      hi: 'नकली नौकरी ऑफ़र और इनाम',
    },
    shortExplanation: {
      en: 'Real employers and prize contests never charge upfront fees.',
      kn: 'ನಿಜವಾದ ಉದ್ಯೋಗ ಅಥವಾ ಬಹುಮಾನಕ್ಕೆ ಮುಂಗಡ ಶುಲ್ಕ ಕೇಳುವುದಿಲ್ಲ.',
      hi: 'असली नौकरी और इनाम के लिए कभी पहले पैसे नहीं मांगे जाते।',
    },
    safetyTips: {
      en: [
        'Avoid Telegram or WhatsApp prepaid task schemes promising easy daily income.',
        'Verify hiring letters only through official company career portals.',
      ],
      kn: [
        'ಪ್ರತಿದಿನ ಸುಲಭ ಹಣ ನೀಡುವ ಪ್ರಿಪೇಯ್ಡ್ ಟಾಸ್ಕ್ ಜಾಹೀರಾತುಗಳನ್ನು ನಂಬಬೇಡಿ.',
        'ಕಂಪನಿಯ ಅಧಿಕೃತ ವೆಬ್‌ಸೈಟ್ ಮೂಲಕ ಉದ್ಯೋಗ ಪತ್ರವನ್ನು ಪರಿಶೀಲಿಸಿ.',
      ],
      hi: [
        'घर बैठे आसान कमाई या प्रीपेड टास्क के नाम पर पैसे जमा न करें।',
        'किसी भी जॉब ऑफ़र को कंपनी के आधिकारिक करियर पेज से जांचें।',
      ],
    },
  },
  {
    id: 'topic-screen',
    number: '05',
    relatedGuideIds: ['guide-banking-fraud'],
    icon: MonitorOff,
    gradient: 'from-indigo-400 to-cyan-500',
    glow: 'shadow-[0_8px_24px_rgba(99,102,241,0.42)]',
    title: {
      en: 'Screen-Sharing Scams',
      kn: 'ಸ್ಕ್ರೀನ್-ಶೇರಿಂಗ್ ವಂಚನೆಗಳು',
      hi: 'स्क्रीन-शेयरिंग स्कैम',
    },
    shortExplanation: {
      en: 'Never grant remote screen control to unknown bank or support callers.',
      kn: 'ಅಪರಿಚಿತ ಕರೆಗಾರರಿಗೆ ನಿಮ್ಮ ಫೋನ್ ಸ್ಕ್ರೀನ್ ಆಕ್ಸೆಸ್ ನೀಡಬೇಡಿ.',
      hi: 'अंजान कॉलर को कभी भी अपने फोन की स्क्रीन का एक्सेस न दें।',
    },
    safetyTips: {
      en: [
        'Remote screen apps let callers capture your banking logins and incoming OTPs.',
        'Uninstall unknown support apps and disconnect internet access if tricked.',
      ],
      kn: [
        'ಸ್ಕ್ರೀನ್-ಶೇರಿಂಗ್ ಆ್ಯಪ್ ಮೂಲಕ ವಂಚಕರು ನಿಮ್ಮ PIN ಮತ್ತು OTP ನೋಡಬಲ್ಲರು.',
        'ಅಪರಿಚಿತ ಆ್ಯಪ್‌ಗಳನ್ನು ತಕ್ಷಣ ಅಳಿಸಿ ಮತ್ತು ಕರೆ ನಿಲ್ಲಿಸಿ.',
      ],
      hi: [
        'स्क्रीन-शेयरिंग ऐप से ठग आपका हर पासवर्ड और आने वाला OTP लाइव देख सकते हैं।',
        'संदिग्ध रिमोट ऐप तुरंत हटा दें और अनजान कॉल काट दें।',
      ],
    },
  },
  {
    id: 'topic-1930',
    number: '06',
    relatedGuideIds: ['guide-fake-helplines'],
    icon: PhoneCall,
    gradient: 'from-emerald-400 to-cyan-500',
    glow: 'shadow-[0_8px_24px_rgba(16,185,129,0.42)]',
    title: {
      en: 'Reporting Cyber Fraud (1930)',
      kn: 'ಸೈಬರ್ ವಂಚನೆ ವರದಿ (1930)',
      hi: 'साइबर धोखाधड़ी रिपोर्ट करें (1930)',
    },
    shortExplanation: {
      en: 'Act within the golden hour by dialing 1930 with transaction details.',
      kn: 'ತಕ್ಷಣ 1930 ಗೆ ಕರೆ ಮಾಡಿ ವಹಿವಾಟು ವಿವರ ನೀಡಿ ಹಣ ಉಳಿಸಿ.',
      hi: 'गोल्डन आवर में तुरंत 1930 डायल करें और लेन-देन विवरण साझा करें।',
    },
    safetyTips: {
      en: [
        'Dial 1930 immediately with transaction IDs to help freeze stolen funds fast.',
        'Save screenshots and alert your bank only via numbers inside your bank app.',
      ],
      kn: [
        'ಹಣ ಕಳೆದುಹೋದ ತಕ್ಷಣ UTR ಸಂಖ್ಯೆಯೊಂದಿಗೆ 1930 ಗೆ ಕರೆ ಮಾಡಿ.',
        'ಸ್ಕ್ರೀನ್‌ಶಾಟ್ ಉಳಿಸಿ ಮತ್ತು ಬ್ಯಾಂಕ್ ಆ್ಯಪ್‌ನಲ್ಲಿರುವ ಅಧಿಕೃತ ಸಂಖ್ಯೆಗೆ ತಿಳಿಸಿ.',
      ],
      hi: [
        'धोखाधड़ी होते ही ट्रांज़ैक्शन आईडी के साथ तुरंत 1930 पर कॉल कर खाता फ़्रीज़ कराएं।',
        'स्क्रीनशॉट सुरक्षित रखें और अपने बैंक के आधिकारिक नंबर पर सूचना दें।',
      ],
    },
  },
];

export const SafetyHubPage: React.FC = () => {
  const {
    completedGuideIds,
    markGuideCompleted,
    targetGuideId,
    setTargetGuideId,
    setCurrentPage,
    language,
  } = useApp();

  const [selectedId, setSelectedId] = useState<AwarenessTopicId>(() => {
    if (targetGuideId) {
      return (
        AWARENESS_TOPICS.find((t) => t.relatedGuideIds.includes(targetGuideId))?.id ||
        'topic-otp'
      );
    }
    return 'topic-otp';
  });
  const [autoPlaySignal, setAutoPlaySignal] = useState<number>(0);

  useEffect(() => {
    if (targetGuideId) {
      const matched = AWARENESS_TOPICS.find((t) =>
        t.relatedGuideIds.includes(targetGuideId)
      );
      if (matched) {
        setSelectedId(matched.id);
      }
      setTargetGuideId(null);
    }
  }, [targetGuideId, setTargetGuideId]);

  const selectedTopic = useMemo(
    () =>
      AWARENESS_TOPICS.find((t) => t.id === selectedId) || AWARENESS_TOPICS[0],
    [selectedId]
  );

  const copy = useMemo(() => {
    if (language === 'kn') {
      return {
        heading: 'AI 3D ಸೈಬರ್ ಜಾಗೃತಿ',
        subheading: 'ಪ್ರತಿ ವಿಷಯದ 3D ಅನಿಮೇಟೆಡ್ ವಿಡಿಯೋ ಮತ್ತು AI ಧ್ವನಿ ಮಾರ್ಗದರ್ಶನ ನೋಡಲು ಕಾರ್ಡ್ ಆಯ್ಕೆಮಾಡಿ.',
        scanBtn: 'ಸಂದೇಶ ಪರಿಶೀಲಿಸಿ',
        nowPlaying: 'ಈಗ ಪ್ಲೇ ಆಗುತ್ತಿದೆ',
        watch3d: '3D ವಿಡಿಯೋ',
        tipsHeading: 'ಪ್ರಮುಖ ಸುರಕ್ಷತಾ ಸಲಹೆಗಳು',
        aiVideoBadge: 'AI 3D ಅನಿಮೇಟೆಡ್ ವಿಡಿಯೋ · AI ಧ್ವನಿ',
        helplineNote: 'ರಾಷ್ಟ್ರೀಯ ಸೈಬರ್ ಸಹಾಯವಾಣಿ: 1930',
      };
    }
    if (language === 'hi') {
      return {
        heading: 'AI 3D साइबर सुरक्षा जागरूकता',
        subheading: 'AI वॉइस और सबटाइटल के साथ 3D एनिमेटेड वीडियो देखने के लिए किसी विषय पर क्लिक करें।',
        scanBtn: 'मैसेज जांचें',
        nowPlaying: 'अभी चल रहा है',
        watch3d: '3D वीडियो',
        tipsHeading: 'मुख्य सुरक्षा सुझाव',
        aiVideoBadge: 'AI 3D एनिमेटेड वीडियो · AI वॉइस',
        helplineNote: 'राष्ट्रीय साइबर हेल्पलाइन: 1930',
      };
    }
    return {
      heading: '3D Cyber Safety Awareness',
      subheading: 'Select any topic card to watch its interactive AI 3D video with voice narration and subtitles.',
      scanBtn: 'Check a Scam',
      nowPlaying: 'Playing',
      watch3d: 'Watch 3D',
      tipsHeading: 'Essential Safety Tips',
      aiVideoBadge: 'Original 3D Animation · AI Voice & Subtitles',
      helplineNote: 'Cyber Helpline: 1930',
    };
  }, [language]);

  const handleSelectTopic = (card: AwarenessVideoTopicCard) => {
    setSelectedId(card.id);
    setAutoPlaySignal((prev) => prev + 1);
    card.relatedGuideIds.forEach((guideId) => markGuideCompleted(guideId));
  };

  const handleVideoComplete = (completedId: AwarenessTopicId) => {
    const matched = AWARENESS_TOPICS.find((t) => t.id === completedId);
    matched?.relatedGuideIds.forEach((gid) => markGuideCompleted(gid));
  };

  const SelectedIcon = selectedTopic.icon;

  return (
    <section className="relative min-h-[calc(100vh-4rem)] bg-[#0B0524] text-slate-100 cyber-dark overflow-hidden">
      {/* Prismatic Twilight Aurora Background */}
      <div className="pointer-events-none absolute inset-0 quiz-aurora-dots opacity-80" />
      <div className="pointer-events-none absolute -top-28 -left-24 w-[34rem] h-[34rem] rounded-full bg-fuchsia-600/25 blur-[135px]" />
      <div className="pointer-events-none absolute top-24 right-[-6rem] w-[32rem] h-[32rem] rounded-full bg-orange-500/20 blur-[135px]" />
      <div className="pointer-events-none absolute bottom-10 left-1/3 w-[30rem] h-[30rem] rounded-full bg-cyan-500/20 blur-[135px]" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 lg:py-6 space-y-5">
        {/* Clean Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-pink-400/20 pb-4">
          <div className="space-y-1">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              {copy.heading}
            </h1>
            <p className="text-xs sm:text-sm text-slate-300">
              {copy.subheading}
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-cyan-300 whitespace-nowrap shrink-0">
              <PhoneCall className="w-3.5 h-3.5" />
              <span>{copy.helplineNote}</span>
            </span>

            <button
              type="button"
              onClick={() => setCurrentPage('scanner')}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500 via-violet-600 to-cyan-500 hover:from-pink-400 hover:to-cyan-400 text-white text-xs font-bold shadow-md transition-all cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
              <span>{copy.scanBtn}</span>
            </button>
          </div>
        </header>

        {/* Left 6 Interactive 3D Glass Cards + Right 3D Animated Video Player */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* LEFT: 6 Topic Video Cards */}
          <div className="lg:col-span-5 space-y-2.5">
            {AWARENESS_TOPICS.map((card) => {
              const Icon = card.icon;
              const isSelected = selectedTopic.id === card.id;
              const isWatched = card.relatedGuideIds.some((gid) =>
                completedGuideIds.includes(gid)
              );

              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => handleSelectTopic(card)}
                  aria-pressed={isSelected}
                  className={`group w-full text-left rounded-2xl p-3.5 backdrop-blur-xl border transition-all duration-200 cursor-pointer flex items-center gap-3.5 ${
                    isSelected
                      ? 'bg-gradient-to-r from-[#1C0D42]/95 via-[#2D1059]/95 to-[#141E4E]/95 border-pink-300/80 ring-2 ring-pink-400/45 shadow-[0_14px_34px_rgba(236,72,153,0.24)] -translate-y-0.5'
                      : 'bg-[#130A36]/82 hover:bg-[#1C0D42]/90 border-violet-400/25 hover:border-pink-400/50 shadow-[0_8px_24px_rgba(4,2,20,0.5)] hover:-translate-y-0.5'
                  }`}
                >
                  {/* 3D Glossy Colourful Icon Medallion */}
                  <span
                    className={`relative w-11 h-11 rounded-xl bg-gradient-to-br ${card.gradient} ${card.glow} flex items-center justify-center shrink-0 overflow-hidden transition-transform duration-200 group-hover:scale-105`}
                  >
                    <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/40 to-transparent" />
                    <Icon className="relative z-10 w-5 h-5 text-white drop-shadow" />
                  </span>

                  {/* Topic Heading & Short Explanation */}
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-cyan-300/90 tabular-nums">
                        {card.number}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-bold whitespace-nowrap shrink-0 transition-colors ${
                          isSelected
                            ? 'text-pink-300'
                            : 'text-slate-400 group-hover:text-cyan-200'
                        }`}
                      >
                        {isWatched && !isSelected && (
                          <CheckCircle2 className="w-3 h-3 text-emerald-400 mr-0.5" />
                        )}
                        <Play
                          className={`w-3 h-3 ${
                            isSelected ? 'fill-pink-300 text-pink-300' : ''
                          }`}
                        />
                        <span>{isSelected ? copy.nowPlaying : copy.watch3d}</span>
                      </span>
                    </div>

                    <h2 className="text-sm sm:text-[15px] font-bold text-white leading-snug truncate">
                      {card.title[language]}
                    </h2>
                    <p className="text-xs text-slate-300 line-clamp-1">
                      {card.shortExplanation[language]}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* RIGHT: Interactive AI 3D Animated Video Player & Essential Safety Tips */}
          <div className="lg:col-span-7 rounded-3xl bg-[#130A36]/85 backdrop-blur-xl border border-pink-400/25 shadow-[0_24px_68px_rgba(4,2,20,0.7)] p-4 sm:p-5 space-y-4">
            {/* Selected Topic Header */}
            <div className="flex items-center gap-3 min-w-0">
              <span
                className={`relative w-10 h-10 rounded-xl bg-gradient-to-br ${selectedTopic.gradient} ${selectedTopic.glow} flex items-center justify-center shrink-0 overflow-hidden`}
              >
                <span className="pointer-events-none absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/40 to-transparent" />
                <SelectedIcon className="relative z-10 w-5 h-5 text-white drop-shadow" />
              </span>
              <div className="min-w-0">
                <div className="text-[11px] font-semibold text-pink-300 flex items-center gap-1.5 truncate">
                  <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{copy.aiVideoBadge}</span>
                </div>
                <h2 className="text-base sm:text-lg font-extrabold text-white leading-snug truncate">
                  {selectedTopic.title[language]}
                </h2>
              </div>
            </div>

            {/* Real-Time 3D Animated Video Player */}
            <ThreeDAwarenessVideoPlayer
              topicId={selectedTopic.id}
              language={language}
              autoPlaySignal={autoPlaySignal}
              onVideoComplete={handleVideoComplete}
            />

            {/* Short Explanation & Essential Safety Tips */}
            <div className="space-y-2.5 pt-1 border-t border-white/10">
              <div className="text-xs font-bold text-pink-300 tracking-wide">
                {copy.tipsHeading}
              </div>
              <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                {selectedTopic.shortExplanation[language]}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {selectedTopic.safetyTips[language].map((tipText, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl bg-[#0A0522]/90 border border-violet-400/25 p-3 flex items-start gap-2.5"
                  >
                    <CheckCircle2 className="w-4 h-4 text-cyan-300 shrink-0 mt-0.5" />
                    <span className="text-xs text-slate-200 leading-relaxed">
                      {tipText}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
