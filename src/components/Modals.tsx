import React, { useState } from 'react';
import { X, Mail, Lock, Database, AlertCircle, CheckCircle, Send } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CyberShieldIcon } from './FeatureIcons';

export const Modals: React.FC = () => {
  const {
    aboutModalOpen, setAboutModalOpen,
    contactModalOpen, setContactModalOpen,
    privacyModalOpen, setPrivacyModalOpen,
    firebaseModalOpen, setFirebaseModalOpen,
    isFirebase,
    t,
  } = useApp();

  const [contactSubmitted, setContactSubmitted] = useState(false);
  const [contactForm, setContactForm] = useState({ name: '', email: '', category: 'Scam Report', message: '' });

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setContactSubmitted(true);
    setTimeout(() => {
      setContactSubmitted(false);
      setContactModalOpen(false);
      setContactForm({ name: '', email: '', category: 'Scam Report', message: '' });
    }, 2000);
  };

  return (
    <>
      {/* About Modal */}
      {aboutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="w-full max-w-xl bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 text-[#475569] shadow-xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setAboutModalOpen(false)}
              className="absolute top-5 right-5 p-1.5 text-slate-400 hover:text-[#172554] rounded-lg hover:bg-slate-100 transition-colors"
              aria-label={t.common.close}
            >
              <X className="w-5 h-5" />
            </button>

            <div className="group flex items-center gap-3 mb-4">
              <CyberShieldIcon className="w-11 h-11" />
              <div>
                <h3 className="text-xl font-bold text-[#172554]">{t.modals.aboutTitle}</h3>
                <p className="text-xs text-[#475569]">{t.modals.aboutSub}</p>
              </div>
            </div>

            <div className="space-y-4 text-sm text-[#475569] leading-relaxed">
              <p>{t.modals.aboutIntro}</p>
              <div className="p-4 rounded-xl bg-gradient-to-br from-blue-50/90 to-indigo-50/70 border border-blue-200/80 space-y-2">
                <h4 className="text-xs font-semibold text-[#2563EB] uppercase tracking-wider">{t.modals.aboutPillarsTitle}</h4>
                <ul className="space-y-1.5 text-xs text-[#475569]">
                  <li><strong className="text-[#2563EB]">{t.modals.aboutPillar1Title}</strong> {t.modals.aboutPillar1Desc}</li>
                  <li><strong className="text-[#EA580C]">{t.modals.aboutPillar2Title}</strong> {t.modals.aboutPillar2Desc}</li>
                  <li><strong className="text-[#7C3AED]">{t.modals.aboutPillar3Title}</strong> {t.modals.aboutPillar3Desc}</li>
                  <li><strong className="text-[#0D9488]">{t.modals.aboutPillar4Title}</strong> {t.modals.aboutPillar4Desc}</li>
                </ul>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setAboutModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold bg-gradient-to-r from-[#2563EB] to-[#4F46E5] hover:from-blue-700 hover:to-indigo-700 text-white rounded-lg shadow-sm shadow-blue-500/20 transition-all"
              >
                {t.common.close}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Contact & Reporting Modal */}
      {contactModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 text-[#475569] shadow-xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setContactModalOpen(false)}
              className="absolute top-5 right-5 p-1.5 text-slate-400 hover:text-[#172554] rounded-lg hover:bg-slate-100 transition-colors"
              aria-label={t.common.close}
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0D9488] to-[#0891B2] text-white flex items-center justify-center shadow-sm shadow-teal-500/20">
                <Mail className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-[#172554]">{t.modals.contactTitle}</h3>
                <p className="text-xs text-[#475569]">{t.modals.contactSub}</p>
              </div>
            </div>

            {contactSubmitted ? (
              <div className="py-8 text-center space-y-3">
                <CheckCircle className="w-12 h-12 text-emerald-600 mx-auto" />
                <h4 className="text-lg font-bold text-[#172554]">{t.modals.contactSuccessTitle}</h4>
                <p className="text-xs text-[#475569] max-w-sm mx-auto">
                  {t.modals.contactSuccessDesc}
                </p>
              </div>
            ) : (
              <form onSubmit={handleContactSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#172554] mb-1">{t.modals.contactNameLabel}</label>
                  <input
                    type="text"
                    required
                    value={contactForm.name}
                    onChange={(e) => setContactForm({ ...contactForm, name: e.target.value })}
                    placeholder={t.modals.contactNamePlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-slate-300 text-[#172554] placeholder-slate-400 text-sm focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#172554] mb-1">{t.modals.contactEmailLabel}</label>
                  <input
                    type="email"
                    required
                    value={contactForm.email}
                    onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                    placeholder={t.modals.contactEmailPlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-slate-300 text-[#172554] placeholder-slate-400 text-sm focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#172554] mb-1">{t.modals.contactCategoryLabel}</label>
                  <select
                    value={contactForm.category}
                    onChange={(e) => setContactForm({ ...contactForm, category: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-slate-300 text-[#172554] text-sm focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20"
                  >
                    <option value="Scam Report">{t.modals.catScamReport}</option>
                    <option value="Feedback">{t.modals.catFeedback}</option>
                    <option value="Academic Inquiry">{t.modals.catAcademic}</option>
                    <option value="Bug Report">{t.modals.catBug}</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#172554] mb-1">{t.modals.contactMsgLabel}</label>
                  <textarea
                    rows={4}
                    required
                    value={contactForm.message}
                    onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                    placeholder={t.modals.contactMsgPlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-lg bg-white border border-slate-300 text-[#172554] placeholder-slate-400 text-sm focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/20 resize-none"
                  />
                </div>
                <div className="pt-2 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setContactModalOpen(false)}
                    className="px-4 py-2 text-xs font-medium bg-slate-100 text-[#475569] rounded-lg hover:bg-slate-200"
                  >
                    {t.common.cancel}
                  </button>
                  <button
                    type="submit"
                    className="flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-gradient-to-r from-[#0D9488] to-[#0891B2] hover:from-teal-700 hover:to-cyan-700 text-white rounded-lg shadow-sm shadow-teal-500/20 transition-all"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{t.modals.contactSubmit}</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Privacy Policy Modal */}
      {privacyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="w-full max-w-xl bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 text-[#475569] shadow-xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setPrivacyModalOpen(false)}
              className="absolute top-5 right-5 p-1.5 text-slate-400 hover:text-[#172554] rounded-lg hover:bg-slate-100 transition-colors"
              aria-label={t.common.close}
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#7C3AED] to-[#DB2777] text-white flex items-center justify-center shadow-sm shadow-purple-500/20">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-[#172554]">{t.modals.privacyTitle}</h3>
                <p className="text-xs text-[#475569]">{t.modals.privacySub}</p>
              </div>
            </div>

            <div className="space-y-4 text-xs text-[#475569] leading-relaxed">
              <p>{t.modals.privacyIntro}</p>

              <div className="p-3.5 rounded-xl bg-purple-50/70 border border-purple-200/80 space-y-1.5">
                <div className="font-semibold text-[#172554]">{t.modals.privacy1Title}</div>
                <p>{t.modals.privacy1Desc}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-blue-50/70 border border-blue-200/80 space-y-1.5">
                <div className="font-semibold text-[#172554]">{t.modals.privacy2Title}</div>
                <p>{t.modals.privacy2Desc}</p>
              </div>

              <div className="p-3.5 rounded-xl bg-teal-50/70 border border-teal-200/80 space-y-1.5">
                <div className="font-semibold text-[#172554]">{t.modals.privacy3Title}</div>
                <p>{t.modals.privacy3Desc}</p>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setPrivacyModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold bg-gradient-to-r from-[#7C3AED] to-[#6D28D9] hover:from-purple-700 hover:to-violet-800 text-white rounded-lg shadow-sm shadow-purple-500/20 transition-all"
              >
                {t.modals.privacyUnderstood}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Firebase Status & Configuration Helper Modal */}
      {firebaseModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs">
          <div className="w-full max-w-lg bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 text-[#475569] shadow-xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setFirebaseModalOpen(false)}
              className="absolute top-5 right-5 p-1.5 text-slate-400 hover:text-[#172554] rounded-lg hover:bg-slate-100 transition-colors"
              aria-label={t.common.close}
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center border ${
                isFirebase
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-600'
                  : 'bg-amber-50 border-amber-200 text-amber-600'
              }`}>
                <Database className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-xl font-bold text-[#172554]">
                  {isFirebase ? t.modals.firebaseConnectedTitle : t.modals.firebaseStatusTitle}
                </h3>
                <p className="text-xs text-[#475569]">{t.modals.firebaseSub}</p>
              </div>
            </div>

            <div className="space-y-4 text-xs text-[#475569] leading-relaxed">
              <div className={`p-4 rounded-xl border ${
                isFirebase
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-amber-50 border-amber-200 text-amber-900'
              }`}>
                <div className="font-semibold text-sm flex items-center gap-2 mb-1">
                  {isFirebase ? <CheckCircle className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-amber-600" />}
                  <span>{isFirebase ? t.modals.firebaseActiveBadge : t.modals.firebaseLocalBadge}</span>
                </div>
                <p className="text-xs">
                  {isFirebase ? t.modals.firebaseActiveDesc : t.modals.firebaseLocalDesc}
                </p>
              </div>

              {!isFirebase && (
                <div className="space-y-2 p-3.5 rounded-xl bg-[#F3F8FF] border border-blue-100">
                  <div className="font-semibold text-[#172554]">{t.modals.firebaseSetupHeading}</div>
                  <ol className="list-decimal list-inside space-y-1 text-[#475569] text-xs">
                    <li>{t.modals.firebaseStep1}</li>
                    <li>{t.modals.firebaseStep2}</li>
                    <li>
                      {t.modals.firebaseStep3Prefix}{' '}
                      <code className="text-[#2563EB] bg-white px-1 py-0.5 rounded border border-blue-200">firebase-applet-config.json</code>{' '}
                      {t.modals.firebaseStep3Suffix}
                    </li>
                    <li>{t.modals.firebaseStep4}</li>
                  </ol>
                </div>
              )}

              <p>{t.modals.firebaseFooterNote}</p>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setFirebaseModalOpen(false)}
                className="px-4 py-2 text-xs font-semibold bg-gradient-to-r from-[#16A34A] to-[#0D9488] hover:from-green-700 hover:to-teal-700 text-white rounded-lg shadow-sm shadow-green-500/20 transition-all"
              >
                {t.modals.firebaseGotIt}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
