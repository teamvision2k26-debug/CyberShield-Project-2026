import React, { useState, useRef, useEffect } from 'react';
import { UserRoundCog, Menu, X, LayoutDashboard, Languages, Check, ChevronDown } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { SUPPORTED_LANGUAGES } from '../i18n/translations';
import { CyberShieldIcon } from './FeatureIcons';

export const Navbar: React.FC = () => {
  const { currentPage, setCurrentPage, user, language, setLanguage, t } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langMenuRef = useRef<HTMLDivElement>(null);

  const navLinks = [
    { id: 'home', label: t.nav.home, activeText: 'text-cyan-300', activeBar: 'from-cyan-400 to-violet-400' },
    { id: 'scanner', label: t.nav.scanner, activeText: 'text-cyan-300', activeBar: 'from-cyan-400 to-violet-400' },
    { id: 'safety', label: t.nav.safety, activeText: 'text-teal-300', activeBar: 'from-teal-400 to-cyan-400' },
    { id: 'games', label: t.nav.games, activeText: 'text-amber-300', activeBar: 'from-amber-400 to-orange-400' },
    { id: 'quiz', label: t.nav.quiz, activeText: 'text-violet-300', activeBar: 'from-violet-400 to-cyan-400' },
  ];

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(event.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  const handleNavClick = (id: string) => {
    setCurrentPage(id);
    setMobileMenuOpen(false);
    setLangMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const isGuestOrLoggedOut = !user || user.uid === 'local-user-guest';
  const currentLangOption = SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-cyan-400/15 bg-[#06091A]/88 backdrop-blur-xl shadow-[0_8px_32px_rgba(2,6,23,0.45)]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Left: CyberShield Logo & Name */}
        <button
          onClick={() => handleNavClick('home')}
          className="flex items-center gap-2.5 text-left group whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400 rounded-lg cursor-pointer"
        >
          <CyberShieldIcon className="w-10 h-10 drop-shadow-[0_0_12px_rgba(34,211,238,0.35)]" />
          <span className="text-lg font-extrabold tracking-tight text-white">
            {t.common.brandPrefix}
            <span className="bg-gradient-to-r from-cyan-300 via-sky-300 to-violet-400 bg-clip-text text-transparent">
              {t.common.brandSuffix}
            </span>
          </span>
        </button>

        {/* Center: Essential Navigation Links (Desktop) */}
        <nav className="hidden md:flex items-center gap-5 lg:gap-7 text-sm font-semibold">
          {navLinks.map((link) => {
            const isActive =
              currentPage === link.id || (link.id === 'games' && currentPage.startsWith('game-'));
            return (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`transition-colors whitespace-nowrap shrink-0 relative py-1.5 cursor-pointer ${
                  isActive
                    ? link.activeText
                    : 'text-slate-300 hover:text-cyan-300'
                }`}
              >
                {link.label}
                {isActive && (
                  <span
                    className={`absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r ${link.activeBar} rounded-full`}
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right: Language Selector + Dashboard + Profile / Login */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Language Dropdown Selector (English, Kannada, Hindi) */}
          <div className="relative" ref={langMenuRef}>
            <button
              type="button"
              onClick={() => setLangMenuOpen((prev) => !prev)}
              aria-haspopup="listbox"
              aria-expanded={langMenuOpen}
              aria-label={t.common.languageLabel}
              className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 sm:py-2 rounded-xl bg-white/5 hover:bg-white/10 border border-cyan-400/25 text-xs sm:text-sm font-semibold text-slate-100 transition-all whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Languages className="w-4 h-4 text-cyan-300 shrink-0" />
              <span>{currentLangOption.nativeName}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-400 transition-transform duration-150 ${
                  langMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {langMenuOpen && (
              <div
                role="listbox"
                aria-label={t.common.languageLabel}
                className="absolute right-0 mt-2 w-48 rounded-2xl bg-[#0D132B]/95 backdrop-blur-xl border border-cyan-400/25 shadow-[0_20px_50px_rgba(2,6,23,0.75)] py-1.5 z-50 animate-fadeIn"
              >
                {SUPPORTED_LANGUAGES.map((lang) => {
                  const isSelected = lang.code === language;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      role="option"
                      aria-selected={isSelected}
                      onClick={() => {
                        setLanguage(lang.code);
                        setLangMenuOpen(false);
                      }}
                      className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2 text-sm transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-cyan-500/15 text-cyan-300 font-bold'
                          : 'text-slate-200 hover:bg-white/5 font-medium'
                      }`}
                    >
                      <div className="flex flex-col">
                        <span className="leading-tight">{lang.nativeName}</span>
                        <span className="text-[11px] text-slate-400 font-normal">
                          {lang.englishName}
                        </span>
                      </div>
                      {isSelected && <Check className="w-4 h-4 text-cyan-300 shrink-0" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="hidden md:flex items-center gap-2.5 shrink-0">
            {user && (
              <button
                onClick={() => handleNavClick('dashboard')}
                className={`flex items-center gap-1.5 px-3 py-2 text-sm font-semibold rounded-xl transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  currentPage === 'dashboard'
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/35'
                    : 'text-slate-200 hover:text-emerald-300 hover:bg-white/5'
                }`}
              >
                <LayoutDashboard className="w-4 h-4 text-emerald-400" />
                <span>{t.nav.dashboard}</span>
              </button>
            )}

            {isGuestOrLoggedOut ? (
              <button
                onClick={() => handleNavClick('auth')}
                className="flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-xl bg-gradient-to-r from-violet-600 via-indigo-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-white shadow-[0_8px_24px_rgba(6,182,212,0.28)] transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <UserRoundCog className="w-4 h-4" />
                <span>{t.nav.login}</span>
              </button>
            ) : (
              <button
                onClick={() => handleNavClick('dashboard')}
                className="flex items-center gap-2 px-3.5 py-2 text-sm font-semibold rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-white shadow-[0_8px_24px_rgba(124,58,237,0.3)] transition-all whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span className="w-5 h-5 rounded-full bg-white/20 text-white flex items-center justify-center font-bold text-xs">
                  {user.displayName.charAt(0).toUpperCase()}
                </span>
                <span className="max-w-[110px] truncate">{user.displayName}</span>
              </button>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <div className="flex md:hidden items-center">
            <button
              onClick={() => {
                setMobileMenuOpen(!mobileMenuOpen);
                setLangMenuOpen(false);
              }}
              className="p-2 rounded-xl text-slate-200 hover:text-cyan-300 hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400"
              aria-label={t.nav.toggleMenu}
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-cyan-400/20 bg-[#080D23]/95 backdrop-blur-xl px-4 pt-3 pb-5 space-y-1.5 shadow-2xl">
          {navLinks.map((link) => {
            const isActive =
              currentPage === link.id || (link.id === 'games' && currentPage.startsWith('game-'));
            return (
              <button
                key={link.id}
                onClick={() => handleNavClick(link.id)}
                className={`block w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                  isActive
                    ? `bg-cyan-500/15 ${link.activeText}`
                    : 'text-slate-200 hover:bg-white/5'
                }`}
              >
                {link.label}
              </button>
            );
          })}

          {user && (
            <button
              onClick={() => handleNavClick('dashboard')}
              className={`block w-full text-left px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-colors ${
                currentPage === 'dashboard'
                  ? 'bg-emerald-500/15 text-emerald-300'
                  : 'text-slate-200 hover:bg-white/5 hover:text-emerald-300'
              }`}
            >
              {t.nav.dashboard}
            </button>
          )}

          <div className="pt-3 border-t border-white/10">
            <button
              onClick={() => handleNavClick('auth')}
              className="w-full py-2.5 px-4 rounded-xl bg-gradient-to-r from-violet-600 to-cyan-500 hover:from-violet-500 hover:to-cyan-400 text-sm font-semibold text-white shadow-sm transition-all"
            >
              {isGuestOrLoggedOut ? t.nav.loginRegister : `${t.nav.profilePrefix} (${user?.displayName})`}
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
