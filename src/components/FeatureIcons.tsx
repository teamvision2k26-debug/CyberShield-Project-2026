import React, { useId } from 'react';

interface FeatureIconProps {
  className?: string;
}

/**
 * CyberShield Brand Icon
 * Faceted blue-cyan-purple shield with central padlock, orbital swoosh, and circuit traces on a crisp white/light background.
 */
export const CyberShieldIcon: React.FC<FeatureIconProps> = ({
  className = 'w-10 h-10',
}) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `cs-bg-${uid}`;
  const shieldOuterId = `cs-shield-outer-${uid}`;
  const shieldInnerId = `cs-shield-inner-${uid}`;
  const orbitId = `cs-orbit-${uid}`;
  const lockId = `cs-lock-${uid}`;

  return (
    <div
      className={`${className} rounded-xl bg-white border border-blue-200/90 shadow-sm shadow-blue-500/10 flex items-center justify-center p-1 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-md group-hover:shadow-blue-500/20 group-hover:border-blue-300 shrink-0`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full transition-transform duration-300 group-hover:scale-105"
      >
        <defs>
          <radialGradient id={bgId} cx="50%" cy="48%" r="54%">
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="60%" stopColor="#EFF6FF" />
            <stop offset="100%" stopColor="#F5F3FF" stopOpacity="0.5" />
          </radialGradient>
          <linearGradient id={shieldOuterId} x1="16" y1="8" x2="48" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#22D3EE" />
            <stop offset="50%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
          <linearGradient id={shieldInnerId} x1="20" y1="14" x2="44" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#0EA5E9" />
            <stop offset="55%" stopColor="#1D4ED8" />
            <stop offset="100%" stopColor="#5B21B6" />
          </linearGradient>
          <linearGradient id={orbitId} x1="10" y1="44" x2="54" y2="18" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="50%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
          <linearGradient id={lockId} x1="26" y1="26" x2="38" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E0F2FE" />
          </linearGradient>
        </defs>

        {/* Soft pastel light backdrop */}
        <circle cx="32" cy="32" r="29" fill={`url(#${bgId})`} />

        {/* Left & Right Cyber Circuit Traces */}
        <g className="cyber-icon-pulse" strokeLinecap="round" strokeLinejoin="round">
          {/* Left traces */}
          <path d="M18 26H11.5L8.5 22.5" stroke="#06B6D4" strokeWidth="1.7" />
          <path d="M17.5 32H7" stroke="#2563EB" strokeWidth="1.7" />
          <path d="M18 38H11.5L8.5 41.5" stroke="#7C3AED" strokeWidth="1.7" />
          <circle cx="8" cy="22" r="1.8" fill="#06B6D4" />
          <circle cx="6.2" cy="32" r="1.8" fill="#2563EB" />
          <circle cx="8" cy="42" r="1.8" fill="#7C3AED" />

          {/* Right traces */}
          <path d="M46 26H52.5L55.5 22.5" stroke="#06B6D4" strokeWidth="1.7" />
          <path d="M46.5 32H57" stroke="#2563EB" strokeWidth="1.7" />
          <path d="M46 38H52.5L55.5 41.5" stroke="#7C3AED" strokeWidth="1.7" />
          <circle cx="56" cy="22" r="1.8" fill="#06B6D4" />
          <circle cx="57.8" cy="32" r="1.8" fill="#2563EB" />
          <circle cx="56" cy="42" r="1.8" fill="#7C3AED" />
        </g>

        {/* Back orbital arc */}
        <path
          d="M14 35.5C14 27 22 20 32 20C42 20 50 27 50 35.5"
          stroke="#BAE6FD"
          strokeWidth="1.4"
          strokeDasharray="2.2 2.2"
        />

        {/* Central Faceted Shield + Padlock */}
        <g className="cyber-icon-float">
          {/* Outer shield border */}
          <path
            d="M32 9.5L48 16V31.5C48 42.2 41.2 50.6 32 54.5C22.8 50.6 16 42.2 16 31.5V16L32 9.5Z"
            fill={`url(#${shieldOuterId})`}
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          {/* Inner recessed shield face */}
          <path
            d="M32 13.5L44.2 18.6V31.2C44.2 39.8 38.9 46.8 32 50C25.1 46.8 19.8 39.8 19.8 31.2V18.6L32 13.5Z"
            fill={`url(#${shieldInnerId})`}
          />
          {/* Right facet gloss */}
          <path
            d="M32 13.5L44.2 18.6V31.2C44.2 39.8 38.9 46.8 32 50V13.5Z"
            fill="#FFFFFF"
            fillOpacity="0.12"
          />

          {/* Padlock Shackle */}
          <path
            d="M27.4 29V26.2C27.4 23.6 29.5 21.5 32 21.5C34.5 21.5 36.6 23.6 36.6 26.2V29"
            stroke="#FFFFFF"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          {/* Padlock Body */}
          <rect
            x="25.2"
            y="28.8"
            width="13.6"
            height="10.8"
            rx="2.6"
            fill={`url(#${lockId})`}
          />
          {/* Keyhole */}
          <circle cx="32" cy="33" r="1.6" fill="#172554" />
          <path d="M31.1 34L30.7 37.2H33.3L32.9 34H31.1Z" fill="#172554" />
        </g>

        {/* Diagonal Cyber Orbital Swoosh */}
        <path
          d="M11.5 41.2C17.8 46.4 31.5 43.8 43.2 36.2C50.4 31.5 54.4 26.2 52.8 22.8"
          stroke={`url(#${orbitId})`}
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path
          d="M12.5 40.8C19 45.2 31.8 42.6 42.5 35.6"
          stroke="#FFFFFF"
          strokeOpacity="0.65"
          strokeWidth="1"
          strokeLinecap="round"
        />
      </svg>
    </div>
  );
};

/**
 * AI Scam Detection Icon
 * Cyber AI scanner bot + suspicious phone message + blue-cyan-purple magnifying glass & verified shield badge.
 */
export const ScamDetectionIcon: React.FC<FeatureIconProps> = ({
  className = 'w-14 h-14',
}) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `scam-bg-${uid}`;
  const mainGradId = `scam-main-${uid}`;
  const accentGradId = `scam-accent-${uid}`;
  const lensGradId = `scam-lens-${uid}`;
  const botGradId = `scam-bot-${uid}`;

  return (
    <div
      className={`${className} rounded-2xl bg-white border border-blue-200/80 shadow-sm shadow-blue-500/10 flex items-center justify-center p-1.5 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-md group-hover:shadow-blue-500/15 group-hover:border-blue-300 shrink-0`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full transition-transform duration-300 group-hover:scale-105"
      >
        <defs>
          <radialGradient id={bgId} cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="65%" stopColor="#EFF6FF" />
            <stop offset="100%" stopColor="#F5F3FF" stopOpacity="0.4" />
          </radialGradient>
          <linearGradient id={mainGradId} x1="8" y1="8" x2="56" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="52%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
          <linearGradient id={accentGradId} x1="20" y1="12" x2="52" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
          <linearGradient id={lensGradId} x1="22" y1="24" x2="40" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
            <stop offset="100%" stopColor="#E0F2FE" stopOpacity="0.95" />
          </linearGradient>
          <linearGradient id={botGradId} x1="8" y1="20" x2="28" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
        </defs>

        {/* Soft pastel light backdrop */}
        <circle cx="32" cy="32" r="28" fill={`url(#${bgId})`} />

        {/* Subtle alert sparks above phone */}
        <g className="cyber-icon-pulse">
          <path d="M39 7.5L40 10.5" stroke="#06B6D4" strokeWidth="2" strokeLinecap="round" />
          <path d="M44.5 9L43.5 11.5" stroke="#7C3AED" strokeWidth="2" strokeLinecap="round" />
        </g>

        {/* Smartphone screen showing suspicious alert */}
        <rect
          x="29"
          y="12"
          width="21"
          height="32"
          rx="4.5"
          fill="#FFFFFF"
          stroke={`url(#${accentGradId})`}
          strokeWidth="2.2"
        />
        <rect x="36.5" y="14.5" width="6" height="1.5" rx="0.75" fill="#94A3B8" />
        {/* Screen message header & threat pill */}
        <rect x="32.5" y="19" width="14" height="10" rx="2.5" fill="#EFF6FF" />
        <circle cx="39.5" cy="24" r="3" fill="#2563EB" fillOpacity="0.16" />
        <path d="M39.5 22.3V24.6M39.5 26.1H39.51" stroke="#2563EB" strokeWidth="1.6" strokeLinecap="round" />
        <rect x="33" y="31.5" width="13" height="4.5" rx="1.5" fill="#EF4444" />
        <path d="M35.8 33.75H43.2" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />

        {/* Friendly AI Scanner Bot on left */}
        <g className="cyber-icon-float">
          {/* Antenna */}
          <path d="M18 16.5V19.5" stroke="#2563EB" strokeWidth="2" strokeLinecap="round" />
          <circle cx="18" cy="15.5" r="2" fill="#06B6D4" />
          {/* Bot head */}
          <rect
            x="9"
            y="19.5"
            width="18"
            height="14.5"
            rx="6"
            fill="#FFFFFF"
            stroke={`url(#${botGradId})`}
            strokeWidth="2.2"
          />
          {/* Bot visor */}
          <rect x="12" y="23" width="12" height="7.5" rx="3.5" fill="#172554" />
          {/* Glowing cyan eyes */}
          <circle cx="15.5" cy="26.75" r="1.5" fill="#22D3EE" />
          <circle cx="20.5" cy="26.75" r="1.5" fill="#22D3EE" />
          {/* Bot body */}
          <path
            d="M11.5 36.5C11.5 34.8 12.8 33.5 14.5 33.5H21.5C23.2 33.5 24.5 34.8 24.5 36.5V43.5C24.5 45.2 23.2 46.5 21.5 46.5H14.5C12.8 46.5 11.5 45.2 11.5 43.5V36.5Z"
            fill={`url(#${botGradId})`}
          />
          {/* Bot chest indicator */}
          <rect x="15.5" y="37.5" width="5" height="2.4" rx="1.2" fill="#E0F2FE" />
        </g>

        {/* Magnifying Lens Inspecting Message */}
        <g>
          {/* Handle */}
          <path
            d="M23.5 42.5L17.5 48.5"
            stroke="#172554"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M23.5 42.5L17.5 48.5"
            stroke={`url(#${mainGradId})`}
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          {/* Lens Circle */}
          <circle
            cx="30.5"
            cy="35"
            r="9.5"
            fill={`url(#${lensGradId})`}
            stroke={`url(#${mainGradId})`}
            strokeWidth="2.6"
          />
          {/* Alert Triangle inside Magnifier */}
          <path
            d="M30.5 30.2L34.9 37.8H26.1L30.5 30.2Z"
            fill="#F43F5E"
            stroke="#E11D48"
            strokeWidth="0.8"
            strokeLinejoin="round"
          />
          <path d="M30.5 33V35.1" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="30.5" cy="36.4" r="0.8" fill="#FFFFFF" />
        </g>

        {/* Verified CyberShield Badge (bottom right) */}
        <g>
          <path
            d="M46.5 36.5L54 39.2V45.3C54 49.9 50.8 53.9 46.5 55.4C42.2 53.9 39 49.9 39 45.3V39.2L46.5 36.5Z"
            fill={`url(#${mainGradId})`}
            stroke="#FFFFFF"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M43.4 45.8L45.6 48L49.9 43.4"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </svg>
    </div>
  );
};

/**
 * Cybersecurity Awareness Icon
 * Glossy blue-cyan-purple shield with padlock & orbital ring over an open knowledge book, plus alert-mail & insight spark.
 */
export const CyberAwarenessIcon: React.FC<FeatureIconProps> = ({
  className = 'w-14 h-14',
}) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `aware-bg-${uid}`;
  const shieldGradId = `aware-shield-${uid}`;
  const orbitGradId = `aware-orbit-${uid}`;
  const bookGradId = `aware-book-${uid}`;

  return (
    <div
      className={`${className} rounded-2xl bg-white border border-cyan-200/80 shadow-sm shadow-cyan-500/10 flex items-center justify-center p-1.5 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-md group-hover:shadow-cyan-500/15 group-hover:border-cyan-300 shrink-0`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full transition-transform duration-300 group-hover:scale-105"
      >
        <defs>
          <radialGradient id={bgId} cx="50%" cy="48%" r="54%">
            <stop offset="0%" stopColor="#ECFEFF" />
            <stop offset="60%" stopColor="#EFF6FF" />
            <stop offset="100%" stopColor="#F5F3FF" stopOpacity="0.45" />
          </radialGradient>
          <linearGradient id={shieldGradId} x1="18" y1="14" x2="46" y2="45" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="55%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#6D28D9" />
          </linearGradient>
          <linearGradient id={orbitGradId} x1="12" y1="36" x2="52" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="50%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
          <linearGradient id={bookGradId} x1="12" y1="42" x2="52" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="50%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#4F46E5" />
          </linearGradient>
        </defs>

        {/* Soft light circular aura */}
        <circle cx="32" cy="32" r="28" fill={`url(#${bgId})`} />

        {/* Back orbital arc behind shield */}
        <path
          d="M14.5 31C14.5 26 22.3 22 32 22C41.7 22 49.5 26 49.5 31"
          stroke="#BAE6FD"
          strokeWidth="1.6"
          strokeDasharray="2.5 2.5"
        />

        {/* Central CyberShield with Padlock */}
        <g className="cyber-icon-float">
          <path
            d="M32 15.5L44.5 20V30.5C44.5 38.2 39.2 44.3 32 46.8C24.8 44.3 19.5 38.2 19.5 30.5V20L32 15.5Z"
            fill={`url(#${shieldGradId})`}
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          {/* Subtle inner shield highlight */}
          <path
            d="M32 18.2L41.8 21.8V30.3C41.8 36.4 37.6 41.4 32 43.7V18.2Z"
            fill="#FFFFFF"
            fillOpacity="0.12"
          />
          {/* Padlock Shackle */}
          <path
            d="M28.2 28.5V26.2C28.2 24.1 29.9 22.4 32 22.4C34.1 22.4 35.8 24.1 35.8 26.2V28.5"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          {/* Padlock Body */}
          <rect x="26.5" y="28.2" width="11" height="8.5" rx="2.2" fill="#FFFFFF" />
          {/* Keyhole */}
          <circle cx="32" cy="31.5" r="1.3" fill="#1E3A8A" />
          <path d="M31.3 32.3L31 34.7H33L32.7 32.3H31.3Z" fill="#1E3A8A" />
        </g>

        {/* Signature CyberShield Diagonal Orbital Ring */}
        <path
          d="M13 36.2C18.5 39.8 29.5 38.4 39.5 33.5C46.5 30.1 51 25.8 50.8 22.8"
          stroke={`url(#${orbitGradId})`}
          strokeWidth="2.4"
          strokeLinecap="round"
        />

        {/* Open Cybersecurity Awareness Book at Bottom */}
        <g>
          {/* Outer colored book cover */}
          <path
            d="M11.5 44.5C17 42.5 25.5 43 32 46.5C38.5 43 47 42.5 52.5 44.5V54.5C46.5 52.5 38.5 53 32 56.2C25.5 53 17.5 52.5 11.5 54.5V44.5Z"
            fill={`url(#${bookGradId})`}
          />
          {/* Crisp white book pages */}
          <path
            d="M14 43.2C19.2 41.5 26.2 42 32 45.2V53.3C26.2 50.3 19.2 50 14 51.6V43.2Z"
            fill="#FFFFFF"
          />
          <path
            d="M50 43.2C44.8 41.5 37.8 42 32 45.2V53.3C37.8 50.3 44.8 50 50 51.6V43.2Z"
            fill="#F8FAFC"
          />
          {/* Page text lines */}
          <path d="M17.5 45.8C21 45 25 45.3 28.5 46.8" stroke="#93C5FD" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M17.5 48.6C21 47.9 25 48.2 28.5 49.6" stroke="#CBD5E1" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M46.5 45.8C43 45 39 45.3 35.5 46.8" stroke="#93C5FD" strokeWidth="1.4" strokeLinecap="round" />
          <path d="M46.5 48.6C43 47.9 39 48.2 35.5 49.6" stroke="#CBD5E1" strokeWidth="1.4" strokeLinecap="round" />
        </g>

        {/* Top Knowledge Lightbulb Badge */}
        <g className="cyber-icon-pulse">
          <circle cx="32" cy="10.5" r="5.5" fill="#2563EB" stroke="#FFFFFF" strokeWidth="1.5" />
          <circle cx="32" cy="10" r="2.2" fill="#FACC15" />
          <path d="M30.8 12.6H33.2" stroke="#E2E8F0" strokeWidth="1.2" strokeLinecap="round" />
        </g>

        {/* Left Phishing Envelope Alert */}
        <g>
          <circle cx="13.5" cy="21" r="5.5" fill="#FFFFFF" stroke="#BAE6FD" strokeWidth="1.4" />
          <rect x="9.8" y="18.6" width="7.4" height="5" rx="1" fill="#2563EB" />
          <path d="M10.2 19L13.5 21.3L16.8 19" stroke="#FFFFFF" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="17.3" cy="23.3" r="2.2" fill="#EF4444" stroke="#FFFFFF" strokeWidth="0.8" />
        </g>

        {/* Right Community Protection Shield */}
        <g>
          <circle cx="50.5" cy="21" r="5.5" fill="#FFFFFF" stroke="#DDD6FE" strokeWidth="1.4" />
          <path
            d="M50.5 17.5L53.8 18.8V21.5C53.8 23.4 52.4 25 50.5 25.6C48.6 25 47.2 23.4 47.2 21.5V18.8L50.5 17.5Z"
            fill="#7C3AED"
          />
          <path d="M49.2 21.4L50.2 22.4L52 20.4" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
    </div>
  );
};

/**
 * Adaptive Learning Quiz Icon
 * Structured checklist card topped with a graduation cap, glowing insight lightbulb, and purple question badge.
 */
export const AdaptiveQuizIcon: React.FC<FeatureIconProps> = ({
  className = 'w-14 h-14',
}) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `quiz-bg-${uid}`;
  const cardBorderId = `quiz-card-${uid}`;
  const capGradId = `quiz-cap-${uid}`;
  const badgeGradId = `quiz-badge-${uid}`;

  return (
    <div
      className={`${className} rounded-2xl bg-white border border-purple-200/80 shadow-sm shadow-purple-500/10 flex items-center justify-center p-1.5 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-md group-hover:shadow-purple-500/15 group-hover:border-purple-300 shrink-0`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full transition-transform duration-300 group-hover:scale-105"
      >
        <defs>
          <radialGradient id={bgId} cx="50%" cy="48%" r="54%">
            <stop offset="0%" stopColor="#F5F3FF" />
            <stop offset="65%" stopColor="#EFF6FF" />
            <stop offset="100%" stopColor="#ECFEFF" stopOpacity="0.45" />
          </radialGradient>
          <linearGradient id={cardBorderId} x1="13" y1="20" x2="43" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="50%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
          <linearGradient id={capGradId} x1="16" y1="8" x2="48" y2="24" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="55%" stopColor="#4F46E5" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
          <linearGradient id={badgeGradId} x1="38" y1="38" x2="54" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#7C3AED" />
            <stop offset="50%" stopColor="#4F46E5" />
            <stop offset="100%" stopColor="#2563EB" />
          </linearGradient>
        </defs>

        {/* Soft pastel light backdrop */}
        <circle cx="32" cy="32" r="28" fill={`url(#${bgId})`} />

        {/* Checklist Quiz Card */}
        <g>
          <rect
            x="13"
            y="21"
            width="28"
            height="33"
            rx="4.5"
            fill="#FFFFFF"
            stroke={`url(#${cardBorderId})`}
            strokeWidth="2.3"
          />
          {/* Row 1 - Checked */}
          <rect x="17.5" y="27.5" width="6.5" height="6.5" rx="1.8" fill="#2563EB" />
          <path d="M19.2 30.8L20.4 32L22.5 29.6" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M27 29.5H36.5" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
          <path d="M27 32.5H34" stroke="#CBD5E1" strokeWidth="1.8" strokeLinecap="round" />

          {/* Row 2 - Checked Cyan */}
          <rect x="17.5" y="36.8" width="6.5" height="6.5" rx="1.8" fill="#06B6D4" />
          <path d="M19.2 40.1L20.4 41.3L22.5 38.9" stroke="#FFFFFF" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M27 38.8H36" stroke="#64748B" strokeWidth="2" strokeLinecap="round" />
          <path d="M27 41.8H33.5" stroke="#CBD5E1" strokeWidth="1.8" strokeLinecap="round" />

          {/* Row 3 - Pending */}
          <rect x="17.5" y="46" width="6.5" height="5.5" rx="1.6" fill="#F8FAFC" stroke="#94A3B8" strokeWidth="1.5" />
          <path d="M27 48.6H34.5" stroke="#94A3B8" strokeWidth="2" strokeLinecap="round" />
        </g>

        {/* Graduation Cap resting on top */}
        <g className="cyber-icon-float">
          {/* Mortarboard crown base */}
          <path
            d="M21 18.5V22.8C21 24.7 25.5 26.2 31 26.2C36.5 26.2 41 24.7 41 22.8V18.5H21Z"
            fill="#1E3A8A"
          />
          {/* Mortarboard top diamond */}
          <path
            d="M31 8.5L47.5 15L31 21.5L14.5 15L31 8.5Z"
            fill={`url(#${capGradId})`}
            stroke="#FFFFFF"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          {/* Golden tassel */}
          <path d="M31 15L42.5 17.5V25.5" stroke="#F59E0B" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="42.5" cy="26.5" r="1.7" fill="#FBBF24" />
        </g>

        {/* Glowing Insight Bulb on Right */}
        <g className="cyber-icon-pulse">
          <path d="M51 22.5L52.8 21" stroke="#F59E0B" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M54.5 27.5H56.8" stroke="#F59E0B" strokeWidth="1.6" strokeLinecap="round" />
          <path
            d="M47 26.2C47 23.6 49.1 21.5 51.7 21.5C54.3 21.5 56.4 23.6 56.4 26.2C56.4 27.9 55.5 29.4 54.1 30.2C53.7 30.5 53.5 31 53.5 31.5V32.5H49.9V31.5C49.9 31 49.7 30.5 49.3 30.2C47.9 29.4 47 27.9 47 26.2Z"
            fill="#FACC15"
            stroke="#D97706"
            strokeWidth="1.2"
          />
          <rect x="49.7" y="33" width="4" height="2" rx="1" fill="#64748B" />
        </g>

        {/* Prominent Purple-Blue Question Badge (bottom right) */}
        <g>
          <circle
            cx="45.5"
            cy="46.5"
            r="9.2"
            fill={`url(#${badgeGradId})`}
            stroke="#FFFFFF"
            strokeWidth="2"
          />
          <path
            d="M43.2 44C43.2 42.6 44.3 41.6 45.6 41.6C47 41.6 48 42.6 48 43.8C48 44.8 47.2 45.4 46.3 46C45.7 46.4 45.5 46.8 45.5 47.5V48"
            stroke="#FFFFFF"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <circle cx="45.5" cy="50.6" r="1.15" fill="#FFFFFF" />
        </g>
      </svg>
    </div>
  );
};

/**
 * Cyber Games Icon
 * Glossy game controller in front of a blue-cyan-purple padlock shield, golden trophy, pixel blocks, and orbital ring on a crisp white/light background.
 */
export const CyberGamesIcon: React.FC<FeatureIconProps> = ({
  className = 'w-14 h-14',
}) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `games-bg-${uid}`;
  const shieldGradId = `games-shield-${uid}`;
  const controllerGradId = `games-ctrl-${uid}`;
  const trophyGradId = `games-trophy-${uid}`;
  const orbitGradId = `games-orbit-${uid}`;

  return (
    <div
      className={`${className} rounded-2xl bg-white border border-blue-200/80 shadow-sm shadow-blue-500/10 flex items-center justify-center p-1.5 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-md group-hover:shadow-blue-500/15 group-hover:border-blue-300 shrink-0`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full transition-transform duration-300 group-hover:scale-105"
      >
        <defs>
          <radialGradient id={bgId} cx="50%" cy="48%" r="54%">
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="60%" stopColor="#EFF6FF" />
            <stop offset="100%" stopColor="#F5F3FF" stopOpacity="0.45" />
          </radialGradient>
          <linearGradient id={shieldGradId} x1="20" y1="8" x2="44" y2="38" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="52%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
          <linearGradient id={controllerGradId} x1="8" y1="26" x2="44" y2="50" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="65%" stopColor="#EFF6FF" />
            <stop offset="100%" stopColor="#DBEAFE" />
          </linearGradient>
          <linearGradient id={trophyGradId} x1="42" y1="22" x2="56" y2="42" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE047" />
            <stop offset="55%" stopColor="#F59E0B" />
            <stop offset="100%" stopColor="#D97706" />
          </linearGradient>
          <linearGradient id={orbitGradId} x1="8" y1="50" x2="56" y2="46" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="50%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
        </defs>

        {/* Soft pastel light backdrop */}
        <circle cx="32" cy="32" r="28" fill={`url(#${bgId})`} />

        {/* Subtle glowing orbital base ring */}
        <ellipse
          cx="32"
          cy="49.5"
          rx="23"
          ry="5.2"
          stroke={`url(#${orbitGradId})`}
          strokeWidth="2"
          strokeOpacity="0.7"
        />

        {/* Floating pixel blocks & circuit sparks (upper left) */}
        <g className="cyber-icon-pulse">
          <rect x="11" y="13" width="4.2" height="4.2" rx="1" fill="#06B6D4" />
          <rect x="16.5" y="10" width="3.2" height="3.2" rx="0.8" fill="#2563EB" />
          <rect x="14.5" y="18.2" width="3.2" height="3.2" rx="0.8" fill="#7C3AED" />
          <path d="M10 24.5H15.5L18 22" stroke="#38BDF8" strokeWidth="1.4" strokeLinecap="round" />
          <circle cx="9.2" cy="24.5" r="1.4" fill="#06B6D4" />
        </g>

        {/* Central Back CyberShield with Padlock */}
        <g className="cyber-icon-float">
          <path
            d="M32 9.5L43.5 14V23.8C43.5 31 38.6 36.8 32 39.2C25.4 36.8 20.5 31 20.5 23.8V14L32 9.5Z"
            fill={`url(#${shieldGradId})`}
            stroke="#FFFFFF"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M32 12.2L41 15.8V23.5C41 29.2 37.2 33.9 32 36.1V12.2Z"
            fill="#FFFFFF"
            fillOpacity="0.14"
          />
          {/* Padlock Shackle */}
          <path
            d="M28.6 21.8V19.7C28.6 17.8 30.1 16.3 32 16.3C33.9 16.3 35.4 17.8 35.4 19.7V21.8"
            stroke="#FFFFFF"
            strokeWidth="2"
            strokeLinecap="round"
          />
          {/* Padlock Body */}
          <rect x="27" y="21.5" width="10" height="7.6" rx="2" fill="#FFFFFF" />
          <circle cx="32" cy="24.6" r="1.15" fill="#1E3A8A" />
          <path d="M31.4 25.3L31.1 27.3H32.9L32.6 25.3H31.4Z" fill="#1E3A8A" />
        </g>

        {/* Golden Trophy Cup (right) */}
        <g>
          {/* Trophy handles */}
          <path
            d="M44.5 26.5H42.2C41.4 26.5 41 27.2 41 28.2C41 29.8 42.2 31 44 31.2"
            stroke="#D97706"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M53.5 26.5H55.8C56.6 26.5 57 27.2 57 28.2C57 29.8 55.8 31 54 31.2"
            stroke="#D97706"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Cup body */}
          <path
            d="M44 24.5H54V30C54 33.2 51.8 35.5 49 35.5C46.2 35.5 44 33.2 44 30V24.5Z"
            fill={`url(#${trophyGradId})`}
            stroke="#FFFFFF"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          {/* Stem & Base */}
          <rect x="47.7" y="35.3" width="2.6" height="4.2" fill="#D97706" />
          <rect x="44.8" y="39.2" width="8.4" height="2.8" rx="1.2" fill="#B45309" />
          {/* Star on cup */}
          <path
            d="M49 27.2L49.7 28.7L51.3 28.9L50.1 30L50.4 31.6L49 30.8L47.6 31.6L47.9 30L46.7 28.9L48.3 28.7L49 27.2Z"
            fill="#FFFFFF"
          />
        </g>

        {/* Foreground Glossy Game Controller */}
        <g transform="rotate(-7 26 40)">
          {/* Outer body */}
          <path
            d="M14.5 31.5C16.8 30.5 20 31.4 22.5 32.2H29.5C32 31.4 35.2 30.5 37.5 31.5C41 33 43.8 38.8 43 44.2C42.4 47.6 39.2 49.2 36.5 47.2L32.8 43.2H19.2L15.5 47.2C12.8 49.2 9.6 47.6 9 44.2C8.2 38.8 11 33 14.5 31.5Z"
            fill={`url(#${controllerGradId})`}
            stroke="#2563EB"
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          {/* Dark center bridge / thumbstick housing */}
          <rect x="20.5" y="38.5" width="11" height="5" rx="2.5" fill="#172554" />
          <circle cx="22.8" cy="41" r="1.9" fill="#38BDF8" />
          <circle cx="29.2" cy="41" r="1.9" fill="#7C3AED" />

          {/* D-pad (left) */}
          <path
            d="M15 34.4V39.2M12.6 36.8H17.4"
            stroke="#2563EB"
            strokeWidth="2.3"
            strokeLinecap="round"
          />

          {/* 4 Action Buttons (right) */}
          <circle cx="35.5" cy="34.6" r="1.25" fill="#06B6D4" />
          <circle cx="38" cy="37" r="1.25" fill="#7C3AED" />
          <circle cx="35.5" cy="39.4" r="1.25" fill="#2563EB" />
          <circle cx="33" cy="37" r="1.25" fill="#4F46E5" />
        </g>
      </svg>
    </div>
  );
};

/**
 * Dashboard Icon
 * Analytics desktop monitor with rising bar chart, pie chart, circuit traces, and padlock shield badge on a white/light background.
 */
export const UserDashboardIcon: React.FC<FeatureIconProps> = ({
  className = 'w-14 h-14',
}) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `dash-bg-${uid}`;
  const frameGradId = `dash-frame-${uid}`;
  const shieldGradId = `dash-shield-${uid}`;
  const barGradId = `dash-bar-${uid}`;
  const orbitGradId = `dash-orbit-${uid}`;

  return (
    <div
      className={`${className} rounded-2xl bg-white border border-cyan-200/80 shadow-sm shadow-cyan-500/10 flex items-center justify-center p-1.5 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-md group-hover:shadow-cyan-500/15 group-hover:border-cyan-300 shrink-0`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full transition-transform duration-300 group-hover:scale-105"
      >
        <defs>
          <radialGradient id={bgId} cx="50%" cy="48%" r="54%">
            <stop offset="0%" stopColor="#ECFEFF" />
            <stop offset="60%" stopColor="#EFF6FF" />
            <stop offset="100%" stopColor="#F5F3FF" stopOpacity="0.45" />
          </radialGradient>
          <linearGradient id={frameGradId} x1="14" y1="14" x2="54" y2="46" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="50%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
          <linearGradient id={shieldGradId} x1="9" y1="12" x2="25" y2="33" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="55%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
          <linearGradient id={barGradId} x1="20" y1="40" x2="38" y2="22" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#22D3EE" />
            <stop offset="55%" stopColor="#38BDF8" />
            <stop offset="100%" stopColor="#818CF8" />
          </linearGradient>
          <linearGradient id={orbitGradId} x1="12" y1="52" x2="54" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="50%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
        </defs>

        {/* Soft pastel light backdrop */}
        <circle cx="32" cy="32" r="28" fill={`url(#${bgId})`} />

        {/* Left & Right Circuit Traces */}
        <g className="cyber-icon-pulse" strokeLinecap="round" strokeLinejoin="round">
          <path d="M14.5 31H8.5L6.5 28" stroke="#06B6D4" strokeWidth="1.5" />
          <path d="M14.5 36.5H6.5" stroke="#2563EB" strokeWidth="1.5" />
          <circle cx="6.2" cy="27.5" r="1.5" fill="#06B6D4" />
          <circle cx="5.8" cy="36.5" r="1.5" fill="#2563EB" />

          <path d="M52.5 25H56.5L58.5 22.5" stroke="#06B6D4" strokeWidth="1.5" />
          <path d="M52.5 31H58.5" stroke="#2563EB" strokeWidth="1.5" />
          <path d="M52.5 37H56.5L58.5 39.5" stroke="#7C3AED" strokeWidth="1.5" />
          <circle cx="58.8" cy="22" r="1.5" fill="#06B6D4" />
          <circle cx="59.2" cy="31" r="1.5" fill="#2563EB" />
          <circle cx="58.8" cy="40" r="1.5" fill="#7C3AED" />
        </g>

        {/* Orbital Base Ring */}
        <ellipse
          cx="34"
          cy="51.5"
          rx="18.5"
          ry="4.2"
          stroke={`url(#${orbitGradId})`}
          strokeWidth="1.9"
          strokeOpacity="0.65"
        />

        {/* Monitor Stand */}
        <path d="M30 44.5H38L39.5 49.5H28.5L30 44.5Z" fill="#94A3B8" />
        <rect x="24.5" y="49" width="19" height="3" rx="1.5" fill={`url(#${frameGradId})`} />

        {/* Monitor Bezel & Screen */}
        <rect
          x="15"
          y="15.5"
          width="38"
          height="29.5"
          rx="4.2"
          fill="#FFFFFF"
          stroke={`url(#${frameGradId})`}
          strokeWidth="2.2"
        />
        <rect x="17.8" y="18.3" width="32.4" height="23.5" rx="2.4" fill="#172554" />

        {/* Rising Analytics Bars inside screen */}
        <rect x="20.5" y="33.5" width="3.4" height="6" rx="1" fill="#22D3EE" />
        <rect x="25.3" y="29.8" width="3.4" height="9.7" rx="1" fill="#38BDF8" />
        <rect x="30.1" y="25.8" width="3.4" height="13.7" rx="1" fill="#60A5FA" />
        <rect x="34.9" y="21.5" width="3.4" height="18" rx="1" fill={`url(#${barGradId})`} />

        {/* Pie Chart inside screen (top right) */}
        <circle cx="44" cy="25.8" r="4.5" fill="#2563EB" />
        <path d="M44 25.8V21.3A4.5 4.5 0 0 1 48.5 25.8H44Z" fill="#22D3EE" />
        <path d="M44 25.8H48.5A4.5 4.5 0 0 1 41.4 29.5L44 25.8Z" fill="#A855F7" />

        {/* Mini user profile KPI indicator (bottom right) */}
        <circle cx="41.5" cy="34.2" r="1.4" fill="#38BDF8" />
        <path d="M39.5 38.2C39.5 36.9 40.4 36.2 41.5 36.2C42.6 36.2 43.5 36.9 43.5 38.2" fill="#38BDF8" />
        <path d="M45 34.4H48.2" stroke="#93C5FD" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M45 37.6H48.2" stroke="#C4B5FD" strokeWidth="1.5" strokeLinecap="round" />

        {/* Signature Padlock Shield overlapping top-left corner */}
        <g className="cyber-icon-float">
          <path
            d="M16 11L24 14.2V21.2C24 26.2 20.6 30.2 16 32C11.4 30.2 8 26.2 8 21.2V14.2L16 11Z"
            fill={`url(#${shieldGradId})`}
            stroke="#FFFFFF"
            strokeWidth="1.7"
            strokeLinejoin="round"
          />
          <path
            d="M13.6 19.7V18.1C13.6 16.8 14.7 15.7 16 15.7C17.3 15.7 18.4 16.8 18.4 18.1V19.7"
            stroke="#FFFFFF"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <rect x="12.3" y="19.5" width="7.4" height="5.6" rx="1.5" fill="#FFFFFF" />
          <circle cx="16" cy="21.8" r="0.9" fill="#1E3A8A" />
          <path d="M15.5 22.3L15.3 23.8H16.7L16.5 22.3H15.5Z" fill="#1E3A8A" />
        </g>
      </svg>
    </div>
  );
};

/**
 * My Profile Icon
 * Glowing circular blue-cyan-purple avatar ring with user silhouette, diagonal orbital swoosh, circuit traces, and padlock shield badge on a white/light background.
 */
export const UserProfileIcon: React.FC<FeatureIconProps> = ({
  className = 'w-14 h-14',
}) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `prof-bg-${uid}`;
  const ringGradId = `prof-ring-${uid}`;
  const avatarGradId = `prof-avatar-${uid}`;
  const orbitGradId = `prof-orbit-${uid}`;
  const shieldGradId = `prof-shield-${uid}`;

  return (
    <div
      className={`${className} rounded-2xl bg-white border border-purple-200/80 shadow-sm shadow-purple-500/10 flex items-center justify-center p-1.5 transition-all duration-300 group-hover:-translate-y-0.5 group-hover:shadow-md group-hover:shadow-purple-500/15 group-hover:border-purple-300 shrink-0`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full transition-transform duration-300 group-hover:scale-105"
      >
        <defs>
          <radialGradient id={bgId} cx="50%" cy="48%" r="54%">
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="60%" stopColor="#EFF6FF" />
            <stop offset="100%" stopColor="#F5F3FF" stopOpacity="0.45" />
          </radialGradient>
          <linearGradient id={ringGradId} x1="16" y1="12" x2="48" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="50%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
          <linearGradient id={avatarGradId} x1="24" y1="19" x2="40" y2="41" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="55%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#6D28D9" />
          </linearGradient>
          <linearGradient id={orbitGradId} x1="12" y1="45" x2="52" y2="25" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#22D3EE" />
            <stop offset="55%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
          <linearGradient id={shieldGradId} x1="38" y1="32" x2="54" y2="54" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="50%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
        </defs>

        {/* Soft pastel light backdrop */}
        <circle cx="32" cy="32" r="28" fill={`url(#${bgId})`} />

        {/* Symmetrical Left & Right Circuit Traces */}
        <g className="cyber-icon-pulse" strokeLinecap="round" strokeLinejoin="round">
          <path d="M16.5 26H10L7.5 22.8" stroke="#06B6D4" strokeWidth="1.6" />
          <path d="M15.5 31.5H6.5" stroke="#2563EB" strokeWidth="1.6" />
          <path d="M16.5 37H10L7.5 40.2" stroke="#7C3AED" strokeWidth="1.6" />
          <circle cx="7" cy="22.3" r="1.6" fill="#06B6D4" />
          <circle cx="5.8" cy="31.5" r="1.6" fill="#2563EB" />
          <circle cx="7" cy="40.7" r="1.6" fill="#7C3AED" />

          <path d="M47.5 26H54L56.5 22.8" stroke="#06B6D4" strokeWidth="1.6" />
          <path d="M48.5 31.5H57.5" stroke="#2563EB" strokeWidth="1.6" />
          <path d="M47.5 37H54L56.5 40.2" stroke="#7C3AED" strokeWidth="1.6" />
          <circle cx="57" cy="22.3" r="1.6" fill="#06B6D4" />
          <circle cx="58.2" cy="31.5" r="1.6" fill="#2563EB" />
          <circle cx="57" cy="40.7" r="1.6" fill="#7C3AED" />
        </g>

        {/* Central Circular Profile Ring */}
        <circle
          cx="32"
          cy="30"
          r="16.5"
          fill="#FFFFFF"
          stroke={`url(#${ringGradId})`}
          strokeWidth="2.8"
        />
        <circle
          cx="32"
          cy="30"
          r="13.5"
          fill="#EFF6FF"
        />

        {/* User Avatar Silhouette */}
        <g>
          <circle cx="32" cy="24.2" r="4.6" fill={`url(#${avatarGradId})`} />
          <path
            d="M22.5 39.2C23.5 33.8 27.3 31 32 31C36.7 31 40.5 33.8 41.5 39.2C38.9 41.7 35.6 43.2 32 43.2C28.4 43.2 25.1 41.7 22.5 39.2Z"
            fill={`url(#${avatarGradId})`}
          />
        </g>

        {/* Diagonal Orbital Swoosh */}
        <path
          d="M13 38.8C17.2 44.8 28.5 46.2 39.2 41.5"
          stroke={`url(#${orbitGradId})`}
          strokeWidth="2.6"
          strokeLinecap="round"
        />

        {/* Padlock Shield Security Badge (bottom right) */}
        <g className="cyber-icon-float">
          <path
            d="M46.5 33.5L54.8 36.8V43.8C54.8 48.8 51.3 52.9 46.5 54.6C41.7 52.9 38.2 48.8 38.2 43.8V36.8L46.5 33.5Z"
            fill={`url(#${shieldGradId})`}
            stroke="#FFFFFF"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <path
            d="M44 42.3V40.6C44 39.2 45.1 38.1 46.5 38.1C47.9 38.1 49 39.2 49 40.6V42.3"
            stroke="#FFFFFF"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
          <rect x="42.7" y="42.1" width="7.6" height="5.8" rx="1.6" fill="#FFFFFF" />
          <circle cx="46.5" cy="44.4" r="0.9" fill="#1E3A8A" />
          <path d="M46 45L45.8 46.6H47.2L47 45H46Z" fill="#1E3A8A" />
        </g>
      </svg>
    </div>
  );
};

/**
 * Check a Scam CTA Icon
 * Laptop with padlock shield, magnifying glass scanning a cyber bug threat, green checkmarks, and 100% scan ring on a crisp white/light background.
 */
export const CheckScamCtaIcon: React.FC<FeatureIconProps> = ({
  className = 'w-9 h-9',
}) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `cta-scan-bg-${uid}`;
  const mainGradId = `cta-scan-main-${uid}`;
  const shieldGradId = `cta-scan-shield-${uid}`;
  const lensGradId = `cta-scan-lens-${uid}`;

  return (
    <div
      className={`${className} rounded-xl bg-white border border-blue-200/90 shadow-sm shadow-blue-500/10 flex items-center justify-center p-1 transition-all duration-300 group-hover:scale-105 group-hover:shadow-md group-hover:border-blue-300 shrink-0`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        <defs>
          <radialGradient id={bgId} cx="50%" cy="48%" r="54%">
            <stop offset="0%" stopColor="#E0F2FE" />
            <stop offset="65%" stopColor="#EFF6FF" />
            <stop offset="100%" stopColor="#F5F3FF" stopOpacity="0.5" />
          </radialGradient>
          <linearGradient id={mainGradId} x1="12" y1="10" x2="54" y2="52" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="52%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
          <linearGradient id={shieldGradId} x1="25" y1="14" x2="40" y2="35" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#22D3EE" />
            <stop offset="55%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#6D28D9" />
          </linearGradient>
          <linearGradient id={lensGradId} x1="9" y1="19" x2="26" y2="37" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="100%" stopColor="#E0F2FE" />
          </linearGradient>
        </defs>

        {/* Soft pastel light backdrop */}
        <circle cx="32" cy="32" r="29" fill={`url(#${bgId})`} />

        {/* Subtle circuit traces */}
        <g className="cyber-icon-pulse" strokeLinecap="round">
          <path d="M12 22H7.5L5.5 19.5" stroke="#06B6D4" strokeWidth="1.5" />
          <path d="M52 22H56.5L58.5 19.5" stroke="#7C3AED" strokeWidth="1.5" />
          <circle cx="5" cy="19" r="1.4" fill="#06B6D4" />
          <circle cx="59" cy="19" r="1.4" fill="#7C3AED" />
        </g>

        {/* Laptop Frame & Keyboard Base */}
        <rect
          x="15"
          y="12.5"
          width="34"
          height="24.5"
          rx="3.2"
          fill="#FFFFFF"
          stroke={`url(#${mainGradId})`}
          strokeWidth="2.1"
        />
        <rect x="17.8" y="15.3" width="28.4" height="19" rx="1.6" fill="#172554" />
        <path
          d="M11.5 38.5H52.5L55 43.2C55.4 44 54.8 45 53.9 45H10.1C9.2 45 8.6 44 9 43.2L11.5 38.5Z"
          fill={`url(#${mainGradId})`}
        />
        <rect x="26.5" y="40.5" width="11" height="2" rx="1" fill="#E0F2FE" />

        {/* Central Shield + Padlock inside Laptop */}
        <g className="cyber-icon-float">
          <path
            d="M32 16.5L39.5 19.3V25.2C39.5 29.6 36.3 33.1 32 34.6C27.7 33.1 24.5 29.6 24.5 25.2V19.3L32 16.5Z"
            fill={`url(#${shieldGradId})`}
            stroke="#FFFFFF"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M29.8 24.3V22.9C29.8 21.7 30.8 20.7 32 20.7C33.2 20.7 34.2 21.7 34.2 22.9V24.3"
            stroke="#FFFFFF"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <rect x="28.7" y="24.2" width="6.6" height="5" rx="1.3" fill="#FFFFFF" />
          <circle cx="32" cy="26.7" r="0.9" fill="#1E3A8A" />
        </g>

        {/* Left Magnifying Glass with Cyber Bug Threat */}
        <g>
          <path d="M12.5 35.5L7.5 41.5" stroke="#172554" strokeWidth="3.8" strokeLinecap="round" />
          <path d="M12.5 35.5L7.5 41.5" stroke={`url(#${mainGradId})`} strokeWidth="2.1" strokeLinecap="round" />
          <circle
            cx="17.5"
            cy="28"
            r="8.8"
            fill={`url(#${lensGradId})`}
            stroke={`url(#${mainGradId})`}
            strokeWidth="2.4"
          />
          {/* Target brackets & bug */}
          <path d="M13 24.5V23.2H14.5M20.5 23.2H22V24.5M13 31.5V32.8H14.5M20.5 32.8H22V31.5" stroke="#2563EB" strokeWidth="1.2" strokeLinecap="round" />
          <ellipse cx="17.5" cy="28.3" rx="2.6" ry="3.1" fill="#06B6D4" />
          <circle cx="17.5" cy="25.2" r="1.4" fill="#172554" />
          <path d="M14.2 27.5H20.8M14.4 29.8H20.6" stroke="#172554" strokeWidth="1.1" strokeLinecap="round" />
        </g>

        {/* Right Green Checkmarks Card */}
        <g>
          <rect
            x="41.5"
            y="18.5"
            width="14.5"
            height="17"
            rx="2.8"
            fill="#FFFFFF"
            stroke={`url(#${mainGradId})`}
            strokeWidth="1.6"
          />
          <rect x="43.8" y="21" width="4" height="4" rx="1" fill="#22C55E" />
          <path d="M44.8 23L45.6 23.8L47 22.1" stroke="#FFFFFF" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M49.5 23H53.8" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round" />

          <rect x="43.8" y="26.5" width="4" height="4" rx="1" fill="#22C55E" />
          <path d="M44.8 28.5L45.6 29.3L47 27.6" stroke="#FFFFFF" strokeWidth="1.1" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M49.5 28.5H53.8" stroke="#64748B" strokeWidth="1.5" strokeLinecap="round" />
        </g>

        {/* Bottom-Right 100% Verified Ring */}
        <g>
          <circle cx="49" cy="43.5" r="7.5" fill="#172554" stroke="#FFFFFF" strokeWidth="1.4" />
          <circle cx="49" cy="43.5" r="5.5" stroke={`url(#${mainGradId})`} strokeWidth="2.1" />
          <path d="M46.6 43.7L48.2 45.3L51.6 41.8" stroke="#22D3EE" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </g>

        {/* Bottom Orbital Accent */}
        <path
          d="M14 50.5C21 53.2 41 53.2 50 50.5"
          stroke={`url(#${mainGradId})`}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeOpacity="0.65"
        />
      </svg>
    </div>
  );
};

/**
 * Start Learning CTA Icon
 * Open learning book, graduation cap, glowing lightbulb, video play tile, checklist, and padlock shield on a crisp white/light background.
 */
export const StartLearningCtaIcon: React.FC<FeatureIconProps> = ({
  className = 'w-9 h-9',
}) => {
  const uid = useId().replace(/:/g, '');
  const bgId = `cta-learn-bg-${uid}`;
  const capGradId = `cta-learn-cap-${uid}`;
  const bookGradId = `cta-learn-book-${uid}`;
  const shieldGradId = `cta-learn-shield-${uid}`;

  return (
    <div
      className={`${className} rounded-xl bg-white border border-cyan-200/90 shadow-sm shadow-cyan-500/10 flex items-center justify-center p-1 transition-all duration-300 group-hover:scale-105 group-hover:shadow-md group-hover:border-cyan-300 shrink-0`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
      >
        <defs>
          <radialGradient id={bgId} cx="50%" cy="48%" r="54%">
            <stop offset="0%" stopColor="#ECFEFF" />
            <stop offset="65%" stopColor="#EFF6FF" />
            <stop offset="100%" stopColor="#F5F3FF" stopOpacity="0.5" />
          </radialGradient>
          <linearGradient id={capGradId} x1="18" y1="8" x2="46" y2="27" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="50%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
          <linearGradient id={bookGradId} x1="14" y1="39" x2="50" y2="56" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="50%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#4F46E5" />
          </linearGradient>
          <linearGradient id={shieldGradId} x1="42" y1="30" x2="56" y2="48" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#06B6D4" />
            <stop offset="55%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
        </defs>

        {/* Soft pastel light backdrop */}
        <circle cx="32" cy="32" r="29" fill={`url(#${bgId})`} />

        {/* Subtle circuit traces */}
        <g className="cyber-icon-pulse" strokeLinecap="round">
          <path d="M12 28H7L5.5 25.5" stroke="#06B6D4" strokeWidth="1.4" />
          <path d="M52 28H57L58.5 25.5" stroke="#7C3AED" strokeWidth="1.4" />
          <circle cx="5" cy="25" r="1.4" fill="#06B6D4" />
          <circle cx="59" cy="25" r="1.4" fill="#7C3AED" />
        </g>

        {/* Video Play Lesson Tile (top left) */}
        <g>
          <rect
            x="9.5"
            y="14"
            width="13"
            height="9.5"
            rx="2.4"
            fill="#2563EB"
            stroke="#FFFFFF"
            strokeWidth="1.2"
          />
          <path d="M14.7 16.7L18.5 18.75L14.7 20.8V16.7Z" fill="#FFFFFF" />
        </g>

        {/* Glowing Lightbulb (bottom left) */}
        <g className="cyber-icon-pulse">
          <path d="M11 31.5L9.5 30M18.5 31.5L20 30" stroke="#F59E0B" strokeWidth="1.4" strokeLinecap="round" />
          <path
            d="M11.2 35C11.2 33 12.8 31.4 14.8 31.4C16.8 31.4 18.4 33 18.4 35C18.4 36.3 17.7 37.5 16.6 38.1V39.6H13V38.1C11.9 37.5 11.2 36.3 11.2 35Z"
            fill="#FACC15"
            stroke="#D97706"
            strokeWidth="1.1"
          />
          <rect x="13" y="40.1" width="3.6" height="1.8" rx="0.9" fill="#64748B" />
        </g>

        {/* Checklist Card (top right) */}
        <g>
          <rect
            x="43"
            y="14"
            width="12.5"
            height="14.5"
            rx="2.4"
            fill="#FFFFFF"
            stroke="#2563EB"
            strokeWidth="1.5"
          />
          <rect x="45.2" y="16.5" width="2.8" height="2.8" rx="0.7" fill="#06B6D4" />
          <path d="M49.2 17.9H53.2" stroke="#64748B" strokeWidth="1.3" strokeLinecap="round" />
          <rect x="45.2" y="20.6" width="2.8" height="2.8" rx="0.7" fill="#2563EB" />
          <path d="M49.2 22H53.2" stroke="#64748B" strokeWidth="1.3" strokeLinecap="round" />
          <rect x="45.2" y="24.7" width="2.8" height="2.6" rx="0.7" fill="#7C3AED" />
          <path d="M49.2 26H52.5" stroke="#94A3B8" strokeWidth="1.3" strokeLinecap="round" />
        </g>

        {/* Open Cybersecurity Book at Bottom */}
        <g>
          <path
            d="M14.5 42.5C19.5 40.8 26.5 41.2 32 44.3C37.5 41.2 44.5 40.8 49.5 42.5V52C44.5 50.2 37.5 50.6 32 53.5C26.5 50.6 19.5 50.2 14.5 52V42.5Z"
            fill={`url(#${bookGradId})`}
          />
          <path
            d="M16.8 41.2C21.2 39.8 27 40.2 32 43.1V50.5C27 47.8 21.2 47.5 16.8 48.9V41.2Z"
            fill="#FFFFFF"
          />
          <path
            d="M47.2 41.2C42.8 39.8 37 40.2 32 43.1V50.5C37 47.8 42.8 47.5 47.2 48.9V41.2Z"
            fill="#F8FAFC"
          />
          <path d="M19.5 43.8C22.5 43.1 26 43.4 29 44.6" stroke="#93C5FD" strokeWidth="1.3" strokeLinecap="round" />
          <path d="M44.5 43.8C41.5 43.1 38 43.4 35 44.6" stroke="#93C5FD" strokeWidth="1.3" strokeLinecap="round" />
        </g>

        {/* Central Graduation Cap with Golden Tassel */}
        <g className="cyber-icon-float">
          <path
            d="M23 21.5V27C23 29.2 27 31 32 31C37 31 41 29.2 41 27V21.5H23Z"
            fill="#1E3A8A"
          />
          <path
            d="M32 10.5L47.5 17.5L32 24.5L16.5 17.5L32 10.5Z"
            fill={`url(#${capGradId})`}
            stroke="#FFFFFF"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M32 17.5L42.2 20.5V28.5" stroke="#F59E0B" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="42.2" cy="29.4" r="1.7" fill="#FBBF24" />
        </g>

        {/* Padlock Shield Badge (bottom right) */}
        <g>
          <path
            d="M49.5 32.5L56 35V40.5C56 44.6 53.3 48 49.5 49.4C45.7 48 43 44.6 43 40.5V35L49.5 32.5Z"
            fill={`url(#${shieldGradId})`}
            stroke="#FFFFFF"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path
            d="M47.6 39.4V38.1C47.6 37 48.5 36.1 49.5 36.1C50.5 36.1 51.4 37 51.4 38.1V39.4"
            stroke="#FFFFFF"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
          <rect x="46.6" y="39.3" width="5.8" height="4.4" rx="1.2" fill="#FFFFFF" />
          <circle cx="49.5" cy="41.4" r="0.8" fill="#1E3A8A" />
        </g>
      </svg>
    </div>
  );
};
