import React from 'react';
import { PhoneCall } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CyberShieldIcon } from './FeatureIcons';

export const Footer: React.FC = () => {
  const { setAboutModalOpen, setContactModalOpen, setPrivacyModalOpen, t } = useApp();

  return (
    <footer className="w-full border-t border-cyan-400/15 bg-[#050816] text-slate-300 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          {/* Brand */}
          <div className="group flex items-center gap-2.5">
            <CyberShieldIcon className="w-9 h-9 drop-shadow-[0_0_10px_rgba(34,211,238,0.3)]" />
            <span className="text-base font-bold text-white tracking-tight">
              {t.common.brandPrefix}
              <span className="bg-gradient-to-r from-cyan-300 to-violet-400 bg-clip-text text-transparent">
                {t.common.brandSuffix}
              </span>
            </span>
          </div>

          {/* Essential Information Links */}
          <div className="flex flex-wrap items-center gap-6 text-xs font-semibold text-slate-300">
            <button onClick={() => setAboutModalOpen(true)} className="hover:text-cyan-300 transition-colors cursor-pointer">
              {t.footer.about}
            </button>
            <button onClick={() => setContactModalOpen(true)} className="hover:text-cyan-300 transition-colors cursor-pointer">
              {t.footer.contact}
            </button>
            <button onClick={() => setPrivacyModalOpen(true)} className="hover:text-cyan-300 transition-colors cursor-pointer">
              {t.footer.privacy}
            </button>
            <a
              href="tel:1930"
              className="inline-flex items-center gap-1.5 py-1.5 px-3.5 rounded-xl bg-gradient-to-r from-rose-600 to-orange-500 hover:from-rose-500 hover:to-orange-400 text-white font-semibold shadow-[0_8px_20px_rgba(225,29,72,0.3)] transition-all"
            >
              <PhoneCall className="w-3.5 h-3.5" />
              <span>{t.footer.dialHelpline}</span>
            </a>
          </div>
        </div>

        {/* Bottom Copyright & Advisory Note */}
        <div className="pt-5 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-200">{t.footer.copyright}</span>
            <span aria-hidden="true">·</span>
            <span>{t.footer.rights}</span>
          </div>
          <div className="text-slate-400 text-center sm:text-right">
            {t.footer.advisoryNote}
          </div>
        </div>
      </div>
    </footer>
  );
};
