import React, { useState } from 'react';
import { CheckCircle2, Play } from 'lucide-react';
import type { AwarenessVideoTopic } from '../../data/awarenessVideos';
import { getVideoTheme, type VideoVisualTheme } from './videoThemes';

interface AwarenessVideoThumbnailProps {
  topic: AwarenessVideoTopic;
  isSelected?: boolean;
  isWatched?: boolean;
  size?: 'sm' | 'md';
}

const renderCustomTopicSvg = (theme: VideoVisualTheme) => {
  const { variantTag, bgStart, bgMid, bgEnd, primary, secondary, highlight } = theme;
  const uid = `thumb-${variantTag}`;

  switch (variantTag) {
    case 'bank':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full block" aria-hidden="true">
          <defs>
            <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={bgStart} />
              <stop offset="60%" stopColor={bgMid} />
              <stop offset="100%" stopColor={bgEnd} />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill={`url(#${uid})`} />
          <rect x="28" y="34" width="66" height="114" rx="12" fill="#0B192C" stroke={primary} strokeWidth="2.5" />
          <rect x="200" y="42" width="96" height="72" rx="8" fill="#0B192C" stroke={secondary} strokeWidth="2.5" />
          <path d="M94 90 C135 60, 160 120, 200 78" fill="none" stroke={highlight} strokeWidth="3" strokeDasharray="6 4" />
          <path d="M160 44 L190 58 V88 C190 112 160 126 160 126 C160 126 130 112 130 88 V58 Z" fill={primary} fillOpacity="0.3" stroke={highlight} strokeWidth="2.5" />
          <rect x="150" y="78" width="20" height="16" rx="3" fill={highlight} />
          <path d="M154 78 V72 A6 6 0 0 1 166 72 V78" fill="none" stroke={highlight} strokeWidth="2.5" />
        </svg>
      );

    case 'upi':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full block" aria-hidden="true">
          <defs>
            <linearGradient id={uid} x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor={bgStart} />
              <stop offset="100%" stopColor={bgMid} />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill={`url(#${uid})`} />
          <rect x="44" y="28" width="102" height="102" rx="10" fill="#081C3A" stroke={primary} strokeWidth="2.5" />
          <rect x="58" y="42" width="24" height="24" rx="3" fill="none" stroke={primary} strokeWidth="4" />
          <rect x="108" y="42" width="24" height="24" rx="3" fill="none" stroke={primary} strokeWidth="4" />
          <rect x="58" y="92" width="24" height="24" rx="3" fill="none" stroke={primary} strokeWidth="4" />
          <rect x="92" y="76" width="14" height="14" fill={highlight} />
          <rect x="114" y="96" width="16" height="16" fill={secondary} />
          <line x1="36" y1="80" x2="154" y2="80" stroke={highlight} strokeWidth="2.5" />
          <circle cx="222" cy="70" r="24" fill={highlight} fillOpacity="0.22" stroke={highlight} strokeWidth="2.5" />
          <text x="222" y="78" textAnchor="middle" fill={highlight} fontSize="24" fontWeight="bold">₹</text>
          <path d="M180 124 H254 M242 114 L256 124 L242 134" fill="none" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'otp':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full block" aria-hidden="true">
          <defs>
            <radialGradient id={uid} cx="0.65" cy="0.45" r="0.75">
              <stop offset="0%" stopColor={bgMid} />
              <stop offset="100%" stopColor={bgStart} />
            </radialGradient>
          </defs>
          <rect width="320" height="180" fill={`url(#${uid})`} />
          <circle cx="225" cy="90" r="64" fill="none" stroke={primary} strokeOpacity="0.25" strokeWidth="2" strokeDasharray="8 6" />
          <circle cx="225" cy="90" r="44" fill="none" stroke={secondary} strokeOpacity="0.45" strokeWidth="2" />
          <g transform="translate(34, 46)">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <g key={i} transform={`translate(${i * 30}, 0)`}>
                <rect width="24" height="36" rx="5" fill="#1C1008" stroke={primary} strokeWidth="1.8" />
                <text x="12" y="24" textAnchor="middle" fill={highlight} fontSize="16" fontFamily="monospace" fontWeight="bold">
                  {['8', '4', '9', '2', '0', '1'][i]}
                </text>
              </g>
            ))}
          </g>
          <rect x="44" y="106" width="120" height="34" rx="17" fill={primary} fillOpacity="0.22" stroke={highlight} strokeWidth="1.8" />
          <text x="104" y="127" textAnchor="middle" fill={highlight} fontSize="11" fontWeight="bold" fontFamily="sans-serif">SECRET KEY</text>
          <circle cx="235" cy="94" r="22" fill={primary} />
          <path d="M227 84 V75 A8 8 0 0 1 243 75 V84" fill="none" stroke="#FFF" strokeWidth="3.5" />
          <circle cx="235" cy="96" r="4" fill="#1C1008" />
        </svg>
      );

    case 'job':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full block" aria-hidden="true">
          <defs>
            <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={bgStart} />
              <stop offset="55%" stopColor={bgMid} />
              <stop offset="100%" stopColor={bgEnd} />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill={`url(#${uid})`} />
          <polygon points="0,180 180,180 0,60" fill={primary} fillOpacity="0.14" />
          <rect x="34" y="114" width="46" height="38" rx="4" fill="#1E3A8A" stroke={secondary} strokeWidth="2" />
          <rect x="86" y="88" width="46" height="64" rx="4" fill="#1D4ED8" stroke={secondary} strokeWidth="2" />
          <rect x="138" y="62" width="46" height="90" rx="4" fill="#2563EB" stroke={highlight} strokeWidth="2" />
          <rect x="196" y="34" width="90" height="118" rx="10" fill="#0B1936" stroke="#EF4444" strokeWidth="2.5" strokeDasharray="5 4" />
          <text x="57" y="106" textAnchor="middle" fill="#34D399" fontSize="12" fontWeight="bold">+₹200</text>
          <text x="241" y="78" textAnchor="middle" fill="#FCA5A5" fontSize="13" fontWeight="bold">VIP LOCK</text>
          <text x="241" y="102" textAnchor="middle" fill="#EF4444" fontSize="16" fontWeight="bold">-₹10K</text>
          <path d="M40 36 L68 46 L46 56 Z" fill={highlight} />
        </svg>
      );

    case 'social':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full block" aria-hidden="true">
          <defs>
            <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={bgStart} />
              <stop offset="50%" stopColor={bgMid} />
              <stop offset="100%" stopColor={bgEnd} />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill={`url(#${uid})`} />
          <line x1="160" y1="16" x2="160" y2="164" stroke={highlight} strokeOpacity="0.4" strokeWidth="2" strokeDasharray="4 4" />
          <circle cx="88" cy="72" r="32" fill="#10B981" fillOpacity="0.2" stroke="#34D399" strokeWidth="2.5" />
          <circle cx="88" cy="64" r="11" fill="#34D399" />
          <path d="M68 92 C68 78, 108 78, 108 92" fill="#34D399" />
          <circle cx="232" cy="72" r="32" fill={primary} fillOpacity="0.25" stroke={primary} strokeWidth="2.5" strokeDasharray="5 3" />
          <circle cx="232" cy="64" r="11" fill={primary} />
          <path d="M212 92 C212 78, 252 78, 252 92" fill={primary} />
          <rect x="44" y="120" width="88" height="26" rx="13" fill="#064E3B" stroke="#34D399" strokeWidth="1.5" />
          <text x="88" y="137" textAnchor="middle" fill="#A7F3D0" fontSize="10" fontWeight="bold">REAL FRIEND</text>
          <rect x="184" y="120" width="96" height="26" rx="13" fill="#831843" stroke={primary} strokeWidth="1.5" />
          <text x="232" y="137" textAnchor="middle" fill={highlight} fontSize="10" fontWeight="bold">CLONE TRAP!</text>
        </svg>
      );

    case 'helpline':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full block" aria-hidden="true">
          <defs>
            <linearGradient id={uid} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={bgMid} />
              <stop offset="100%" stopColor={bgStart} />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill={`url(#${uid})`} />
          <rect x="28" y="24" width="264" height="32" rx="16" fill="#041812" stroke={primary} strokeWidth="2" />
          <circle cx="50" cy="40" r="8" fill="none" stroke={highlight} strokeWidth="2.2" />
          <line x1="56" y1="46" x2="62" y2="52" stroke={highlight} strokeWidth="2.2" />
          <rect x="72" y="36" width="130" height="8" rx="4" fill={primary} fillOpacity="0.45" />
          <rect x="28" y="68" width="264" height="42" rx="8" fill="#450A0A" stroke="#EF4444" strokeWidth="2" />
          <rect x="38" y="77" width="32" height="16" rx="4" fill="#EF4444" />
          <text x="54" y="88" textAnchor="middle" fill="#FFF" fontSize="9" fontWeight="bold">AD</text>
          <text x="176" y="93" textAnchor="middle" fill="#FCA5A5" fontSize="13" fontFamily="monospace" fontWeight="bold">+91 98XXX FAKE</text>
          <rect x="28" y="120" width="264" height="42" rx="8" fill="#064E3B" stroke={highlight} strokeWidth="2" />
          <text x="160" y="146" textAnchor="middle" fill={highlight} fontSize="14" fontFamily="monospace" fontWeight="bold">✓ 1800 TOLL-FREE</text>
        </svg>
      );

    case 'gaming':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full block" aria-hidden="true">
          <defs>
            <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#090F2E" />
              <stop offset="50%" stopColor="#261B66" />
              <stop offset="100%" stopColor="#082442" />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill={`url(#${uid})`} />
          <polygon points="160,24 206,64 160,124 114,64" fill={primary} fillOpacity="0.32" stroke={highlight} strokeWidth="2.5" />
          <polygon points="160,24 182,64 160,124 138,64" fill={highlight} fillOpacity="0.25" />
          <line x1="114" y1="64" x2="206" y2="64" stroke={highlight} strokeWidth="2" />
          <rect x="32" y="126" width="256" height="30" rx="15" fill="#0F172A" stroke={secondary} strokeWidth="2" />
          <rect x="38" y="132" width="128" height="18" rx="9" fill={primary} />
          <text x="220" y="145" textAnchor="middle" fill="#FCA5A5" fontSize="11" fontWeight="bold">LOGIN TRAP</text>
          <circle cx="58" cy="54" r="14" fill={secondary} fillOpacity="0.35" stroke={secondary} strokeWidth="2" />
          <circle cx="262" cy="54" r="14" fill={primary} fillOpacity="0.35" stroke={primary} strokeWidth="2" />
        </svg>
      );

    case 'insta':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full block" aria-hidden="true">
          <defs>
            <linearGradient id={uid} x1="0" y1="1" x2="1" y2="0">
              <stop offset="0%" stopColor="#4C0519" />
              <stop offset="50%" stopColor="#9D174D" />
              <stop offset="100%" stopColor="#7C2D12" />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill={`url(#${uid})`} />
          <rect x="108" y="18" width="104" height="144" rx="16" fill="#1F0816" stroke={primary} strokeWidth="3" />
          <circle cx="160" cy="76" r="34" fill={secondary} fillOpacity="0.25" stroke={highlight} strokeWidth="2.5" strokeDasharray="10 6" />
          <circle cx="160" cy="76" r="10" fill={highlight} />
          <rect x="122" y="122" width="76" height="22" rx="11" fill={primary} />
          <text x="160" y="137" textAnchor="middle" fill="#FFF" fontSize="10" fontWeight="bold">GIVEAWAY?</text>
          <path d="M40 50 L62 72 L40 94" fill="none" stroke={highlight} strokeWidth="3" strokeOpacity="0.45" />
          <path d="M280 50 L258 72 L280 94" fill="none" stroke={highlight} strokeWidth="3" strokeOpacity="0.45" />
        </svg>
      );

    case 'telegram':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full block" aria-hidden="true">
          <defs>
            <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#04192E" />
              <stop offset="100%" stopColor="#0A3A5E" />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill={`url(#${uid})`} />
          <rect x="26" y="24" width="160" height="36" rx="12" fill="#0B2D4D" stroke={primary} strokeWidth="2" />
          <text x="106" y="46" textAnchor="middle" fill={highlight} fontSize="12" fontWeight="bold">TASK BOT: +₹300</text>
          <rect x="46" y="70" width="170" height="36" rx="12" fill="#0B2D4D" stroke={secondary} strokeWidth="2" />
          <text x="131" y="92" textAnchor="middle" fill={secondary} fontSize="12" fontWeight="bold">PREPAID TASK: ₹5K</text>
          <rect x="26" y="118" width="268" height="38" rx="10" fill="#450A0A" stroke="#EF4444" strokeWidth="2" />
          <text x="160" y="141" textAnchor="middle" fill="#FCA5A5" fontSize="12" fontWeight="bold">WITHDRAWAL FROZEN</text>
          <polygon points="244,32 292,50 264,78 260,58" fill={primary} />
        </svg>
      );

    case 'whatsapp':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full block" aria-hidden="true">
          <defs>
            <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#042416" />
              <stop offset="100%" stopColor="#0B472E" />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill={`url(#${uid})`} />
          <rect x="28" y="34" width="264" height="58" rx="14" fill="#062E1E" stroke={primary} strokeWidth="2.5" />
          <text x="160" y="56" textAnchor="middle" fill={highlight} fontSize="11" fontWeight="bold">6-DIGIT REGISTRATION CODE</text>
          <text x="160" y="79" textAnchor="middle" fill="#FFF" fontSize="20" fontFamily="monospace" fontWeight="bold" letterSpacing="6">492 817</text>
          <rect x="48" y="110" width="224" height="38" rx="8" fill="#FACC15" />
          <text x="160" y="134" textAnchor="middle" fill="#0F172A" fontSize="13" fontWeight="bold">DO NOT FORWARD</text>
        </svg>
      );

    case 'sim':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full block" aria-hidden="true">
          <defs>
            <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#241206" />
              <stop offset="100%" stopColor="#4A250C" />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill={`url(#${uid})`} />
          <polygon points="44,34 114,34 134,54 134,146 44,146" fill="#1F120A" stroke={primary} strokeWidth="2.5" />
          <rect x="64" y="72" width="50" height="44" rx="6" fill={secondary} fillOpacity="0.35" stroke={secondary} strokeWidth="2" />
          <line x1="89" y1="72" x2="89" y2="116" stroke={secondary} strokeWidth="1.5" />
          <line x1="64" y1="94" x2="114" y2="94" stroke={secondary} strokeWidth="1.5" />
          {[0, 1, 2, 3, 4].map((b) => (
            <rect
              key={b}
              x={172 + b * 24}
              y={128 - b * 18}
              width="14"
              height={20 + b * 18}
              rx="3"
              fill={b < 2 ? primary : '#475569'}
              fillOpacity={b < 2 ? 1 : 0.35}
            />
          ))}
          <line x1="168" y1="42" x2="292" y2="148" stroke="#EF4444" strokeWidth="4" strokeLinecap="round" />
        </svg>
      );

    case 'apk':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full block" aria-hidden="true">
          <defs>
            <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#122106" />
              <stop offset="100%" stopColor="#263D0A" />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill={`url(#${uid})`} />
          <rect x="46" y="34" width="108" height="114" rx="14" fill="#182B0A" stroke={primary} strokeWidth="2.5" />
          <text x="100" y="84" textAnchor="middle" fill={highlight} fontSize="22" fontFamily="monospace" fontWeight="bold">.APK</text>
          <text x="100" y="114" textAnchor="middle" fill="#FCA5A5" fontSize="11" fontWeight="bold">FAKE CHALLAN</text>
          <path d="M154 70 L206 54 M154 90 L206 90 M154 110 L206 126" stroke="#EF4444" strokeWidth="2.5" strokeDasharray="4 4" />
          <rect x="206" y="38" width="84" height="28" rx="6" fill="#450A0A" stroke="#EF4444" strokeWidth="1.5" />
          <text x="248" y="56" textAnchor="middle" fill="#FECACA" fontSize="10" fontWeight="bold">READ SMS</text>
          <rect x="206" y="76" width="84" height="28" rx="6" fill="#450A0A" stroke="#EF4444" strokeWidth="1.5" />
          <text x="248" y="94" textAnchor="middle" fill="#FECACA" fontSize="10" fontWeight="bold">STEAL OTP</text>
          <rect x="206" y="114" width="84" height="28" rx="6" fill="#064E3B" stroke={secondary} strokeWidth="1.5" />
          <text x="248" y="132" textAnchor="middle" fill="#A7F3D0" fontSize="10" fontWeight="bold">BLOCK APP</text>
        </svg>
      );

    case 'wifi':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full block" aria-hidden="true">
          <defs>
            <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#05172B" />
              <stop offset="100%" stopColor="#123863" />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill={`url(#${uid})`} />
          <path d="M50 112 A90 90 0 0 1 170 112" fill="none" stroke={primary} strokeWidth="5" strokeLinecap="round" />
          <path d="M72 126 A60 60 0 0 1 148 126" fill="none" stroke={primary} strokeWidth="5" strokeLinecap="round" />
          <circle cx="110" cy="140" r="8" fill={highlight} />
          <rect x="202" y="42" width="82" height="52" rx="8" fill="#0F172A" stroke="#EF4444" strokeWidth="2.5" />
          <text x="243" y="72" textAnchor="middle" fill="#FCA5A5" fontSize="11" fontWeight="bold">USB DATA</text>
          <rect x="202" y="108" width="82" height="34" rx="8" fill="#064E3B" stroke="#34D399" strokeWidth="2" />
          <text x="243" y="129" textAnchor="middle" fill="#A7F3D0" fontSize="10" fontWeight="bold">CHARGE ONLY</text>
        </svg>
      );

    case 'crypto':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full block" aria-hidden="true">
          <defs>
            <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#1F1905" />
              <stop offset="60%" stopColor="#3B2E08" />
              <stop offset="100%" stopColor="#330A14" />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill={`url(#${uid})`} />
          <rect x="34" y="96" width="18" height="44" fill="#10B981" />
          <rect x="64" y="72" width="18" height="56" fill="#10B981" />
          <rect x="94" y="42" width="18" height="68" fill="#10B981" />
          <rect x="124" y="28" width="18" height="58" fill="#FACC15" />
          <rect x="154" y="56" width="18" height="84" fill="#EF4444" />
          <rect x="184" y="104" width="18" height="54" fill="#EF4444" />
          <polyline points="43,96 103,42 133,28 193,146" fill="none" stroke={highlight} strokeWidth="2.5" />
          <rect x="218" y="42" width="76" height="54" rx="10" fill="#450A0A" stroke="#EF4444" strokeWidth="2" />
          <text x="256" y="66" textAnchor="middle" fill="#FCA5A5" fontSize="11" fontWeight="bold">RUG PULL</text>
          <text x="256" y="84" textAnchor="middle" fill="#EF4444" fontSize="14" fontWeight="bold">-99%</text>
        </svg>
      );

    case 'loan':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full block" aria-hidden="true">
          <defs>
            <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2B0712" />
              <stop offset="100%" stopColor="#140E21" />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill={`url(#${uid})`} />
          <rect x="30" y="34" width="118" height="112" rx="12" fill="#1E0B14" stroke={primary} strokeWidth="2.5" />
          <text x="89" y="74" textAnchor="middle" fill={highlight} fontSize="22" fontWeight="bold">300%</text>
          <text x="89" y="96" textAnchor="middle" fill="#FDA4AF" fontSize="10" fontWeight="bold">ILLEGAL FEE</text>
          <rect x="48" y="112" width="82" height="20" rx="10" fill="#EF4444" />
          <text x="89" y="126" textAnchor="middle" fill="#FFF" fontSize="9" fontWeight="bold">BLACKMAIL</text>
          <rect x="172" y="34" width="118" height="50" rx="10" fill="#2A121C" stroke="#EF4444" strokeWidth="1.8" />
          <text x="231" y="63" textAnchor="middle" fill="#FECDD3" fontSize="11" fontWeight="bold">CONTACTS LOCK</text>
          <rect x="172" y="96" width="118" height="50" rx="10" fill="#064E3B" stroke="#34D399" strokeWidth="1.8" />
          <text x="231" y="125" textAnchor="middle" fill="#A7F3D0" fontSize="11" fontWeight="bold">RBI VERIFIED</text>
        </svg>
      );

    case 'rental':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full block" aria-hidden="true">
          <defs>
            <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#24140A" />
              <stop offset="100%" stopColor="#0E202E" />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill={`url(#${uid})`} />
          <polygon points="94,30 156,74 140,74 140,142 48,142 48,74 32,74" fill="#1F1510" stroke={primary} strokeWidth="2.5" />
          <rect x="82" y="96" width="24" height="46" fill={primary} fillOpacity="0.45" />
          <rect x="176" y="42" width="112" height="96" rx="10" fill="#0B192C" stroke={secondary} strokeWidth="2" />
          <text x="232" y="72" textAnchor="middle" fill={highlight} fontSize="11" fontWeight="bold">FAKE ID BADGE</text>
          <text x="232" y="98" textAnchor="middle" fill="#EF4444" fontSize="13" fontWeight="bold">TOKEN TRAP</text>
          <text x="232" y="122" textAnchor="middle" fill="#34D399" fontSize="10" fontWeight="bold">VISIT FIRST ✓</text>
        </svg>
      );

    case 'olx':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full block" aria-hidden="true">
          <defs>
            <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#052424" />
              <stop offset="100%" stopColor="#0D2140" />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill={`url(#${uid})`} />
          <rect x="26" y="34" width="128" height="112" rx="12" fill="#082E2E" stroke={primary} strokeWidth="2.5" />
          <text x="90" y="68" textAnchor="middle" fill={highlight} fontSize="12" fontWeight="bold">FOR SALE</text>
          <text x="90" y="96" textAnchor="middle" fill="#FFF" fontSize="20" fontWeight="bold">₹12,000</text>
          <text x="90" y="124" textAnchor="middle" fill="#A7F3D0" fontSize="10" fontWeight="bold">SELLER ACCOUNT</text>
          <rect x="178" y="34" width="116" height="112" rx="12" fill="#2A0B14" stroke="#EF4444" strokeWidth="2.5" />
          <text x="236" y="72" textAnchor="middle" fill="#FCA5A5" fontSize="11" fontWeight="bold">BUYER QR</text>
          <text x="236" y="98" textAnchor="middle" fill="#EF4444" fontSize="15" fontWeight="bold">DEBITS YOU</text>
          <text x="236" y="124" textAnchor="middle" fill="#FDE68A" fontSize="10" fontWeight="bold">NEVER SCAN</text>
        </svg>
      );

    case 'youtube':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full block" aria-hidden="true">
          <defs>
            <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2B070C" />
              <stop offset="100%" stopColor="#14141F" />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill={`url(#${uid})`} />
          <rect x="30" y="28" width="260" height="124" rx="12" fill="#181824" stroke="#EF4444" strokeWidth="2.5" />
          <rect x="44" y="42" width="52" height="20" rx="5" fill="#DC2626" />
          <text x="70" y="56" textAnchor="middle" fill="#FFF" fontSize="10" fontWeight="bold">LIVE</text>
          <polygon points="145,70 145,108 182,89" fill="#EF4444" />
          <rect x="44" y="118" width="232" height="22" rx="6" fill="#450A0A" />
          <text x="160" y="133" textAnchor="middle" fill="#FDE047" fontSize="11" fontWeight="bold">FAKE "SEND 1 GET 2 BACK" TRAP</text>
        </svg>
      );

    case 'password':
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full block" aria-hidden="true">
          <defs>
            <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#0C1729" />
              <stop offset="100%" stopColor="#291E09" />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill={`url(#${uid})`} />
          {[0, 1, 2].map((i) => (
            <g key={i} transform={`translate(${44 + i * 74}, ${46 + i * 6}) rotate(${i === 0 ? -12 : i === 1 ? -6 : 0})`}>
              <rect width="58" height="86" rx="8" fill="#11223D" stroke={i === 2 ? '#EF4444' : primary} strokeWidth="2.5" />
              <text x="29" y="34" textAnchor="middle" fill={highlight} fontSize="10" fontWeight="bold">
                {['GAME', 'EMAIL', 'BANK'][i]}
              </text>
              <text x="29" y="62" textAnchor="middle" fill="#FCA5A5" fontSize="12" fontFamily="monospace">****</text>
            </g>
          ))}
          <rect x="196" y="126" width="96" height="26" rx="13" fill="#064E3B" stroke="#34D399" strokeWidth="1.5" />
          <text x="244" y="143" textAnchor="middle" fill="#A7F3D0" fontSize="10" fontWeight="bold">UNIQUE + 2FA</text>
        </svg>
      );

    case 'ransomware':
    default:
      return (
        <svg viewBox="0 0 320 180" className="w-full h-full block" aria-hidden="true">
          <defs>
            <linearGradient id={uid} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#211805" />
              <stop offset="100%" stopColor="#2E0A0E" />
            </linearGradient>
          </defs>
          <rect width="320" height="180" fill={`url(#${uid})`} />
          <rect x="34" y="38" width="94" height="104" rx="10" fill="#291E09" stroke={primary} strokeWidth="2.5" />
          <text x="81" y="76" textAnchor="middle" fill={highlight} fontSize="16" fontFamily="monospace" fontWeight="bold">.EXE</text>
          <text x="81" y="102" textAnchor="middle" fill="#FECACA" fontSize="10" fontWeight="bold">FAKE INVOICE</text>
          <rect x="148" y="38" width="138" height="46" rx="10" fill="#450A0A" stroke="#EF4444" strokeWidth="2" />
          <text x="217" y="66" textAnchor="middle" fill="#FCA5A5" fontSize="12" fontWeight="bold">FILES LOCKED 🔒</text>
          <rect x="148" y="96" width="138" height="46" rx="10" fill="#064E3B" stroke="#34D399" strokeWidth="2" />
          <text x="217" y="124" textAnchor="middle" fill="#A7F3D0" fontSize="11" fontWeight="bold">OFFLINE BACKUP ✓</text>
        </svg>
      );
  }
};

export const AwarenessVideoThumbnail: React.FC<AwarenessVideoThumbnailProps> = ({
  topic,
  isSelected = false,
  isWatched = false,
  size = 'sm',
}) => {
  const theme = getVideoTheme(topic.guideId);
  const [imgFailed, setImgFailed] = useState(false);

  const showGeneratedImg = Boolean(theme.imageSrc) && !imgFailed;

  return (
    <div
      className={`relative ${
        size === 'md' ? 'w-full aspect-video rounded-xl' : 'w-28 sm:w-32 aspect-video rounded-xl shrink-0'
      } overflow-hidden border transition-all ${
        isSelected
          ? 'border-cyan-300 shadow-[0_0_20px_rgba(34,211,238,0.45)]'
          : 'border-white/15 group-hover:border-purple-300/60'
      }`}
      style={{
        background: `linear-gradient(135deg, ${theme.bgStart}, ${theme.bgMid})`,
      }}
    >
      {showGeneratedImg ? (
        <img
          src={theme.imageSrc}
          alt={topic.title.en}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        renderCustomTopicSvg(theme)
      )}

      {/* Measured contrast scrim */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-transparent" />

      {/* Topic-specific bottom-left badge & duration */}
      <div className="pointer-events-none absolute inset-x-1.5 bottom-1 flex items-center justify-between gap-1">
        <span className="text-xs leading-none drop-shadow">{topic.heroIcon}</span>
        <span className="px-1.5 py-0.5 rounded bg-slate-950/85 text-[9px] font-mono font-bold text-white tabular-nums border border-white/15">
          {topic.totalDurationLabel}
        </span>
      </div>

      {/* Play / Watched affordance corner */}
      <div className="pointer-events-none absolute top-1 right-1">
        {isWatched ? (
          <span className="w-4 h-4 rounded-full bg-emerald-500 text-slate-950 flex items-center justify-center shadow">
            <CheckCircle2 className="w-3 h-3" />
          </span>
        ) : (
          <span
            className="w-5 h-5 rounded-full flex items-center justify-center shadow border border-white/30"
            style={{ backgroundColor: theme.primary }}
          >
            <Play className="w-2.5 h-2.5 text-white fill-white ml-0.5" />
          </span>
        )}
      </div>
    </div>
  );
};
