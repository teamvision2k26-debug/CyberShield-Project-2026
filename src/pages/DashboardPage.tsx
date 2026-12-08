import React, { useState, useMemo, useEffect, useRef } from 'react';
import { 
  ScanSearch, 
  ShieldCheck, 
  AlertTriangle, 
  CheckCircle2, 
  LogOut, 
  CloudOff, 
  CloudCheck,
  Eye,
  Sparkles,
  BookOpen,
  ArrowRight
} from 'lucide-react';
import { UserDashboardIcon } from '../components/FeatureIcons';
import { useApp } from '../context/AppContext';
import { buildDashboardRecommendations } from '../utils/recommendationEngine';
import { ScoreBreakdownPanel } from '../components/scanner/ScoreBreakdownPanel';
import type { ScamScanResult, QuizTopic } from '../types';

export const DashboardPage: React.FC = () => {
  const { 
    user, 
    logoutUser, 
    scanHistory,
    completedGuideIds,
    gameHistory,
    quizHistory,
    recentRecommendationIds,
    recordRecommendationIds,
    openSafetyGuide,
    isFirebase, 
    setFirebaseModalOpen, 
    setCurrentPage,
    language,
    t,
  } = useApp();

  const [filterRisk, setFilterRisk] = useState<string>('all');
  const [activeModalScan, setActiveModalScan] = useState<ScamScanResult | null>(null);

  const stats = user?.stats || {
    totalQuizzesAttempted: 0,
    totalQuestionsAnswered: 0,
    correctAnswers: 0,
    accuracyPercentage: 0,
    scamsScanned: 0,
    threatReadinessLevel: 'Cyber Recruit (Level 1)',
  };

  const dashboardRec = useMemo(
    () =>
      buildDashboardRecommendations({
        user,
        scanHistory,
        completedGuideIds,
        gameHistory,
        quizHistory,
        language,
        recentRecommendationIds,
      }),
    [user, scanHistory, completedGuideIds, gameHistory, quizHistory, language, recentRecommendationIds]
  );

  const lastRecordedKeyRef = useRef<string>('');
  useEffect(() => {
    const key = dashboardRec.recommendationIds.join('|');
    if (key && key !== lastRecordedKeyRef.current) {
      lastRecordedKeyRef.current = key;
      recordRecommendationIds(dashboardRec.recommendationIds);
    }
  }, [dashboardRec.recommendationIds, recordRecommendationIds]);

  const filteredHistory = scanHistory.filter((scan) => {
    if (filterRisk === 'all') return true;
    return scan.riskLevel.toLowerCase().includes(filterRisk.toLowerCase());
  });

  const dateLocale = language === 'kn' ? 'kn-IN' : language === 'hi' ? 'hi-IN' : 'en-US';
  const translatedReadiness =
    t.dashboard.readinessLabels[stats.threatReadinessLevel] || stats.threatReadinessLevel;

  return (
    <div className="cyber-dark relative min-h-screen overflow-hidden bg-[#0B0524] text-slate-100 py-8 sm:py-10 px-4 sm:px-6 lg:px-8 animate-fadeIn">
      {/* Prismatic Twilight Aurora Background */}
      <div className="pointer-events-none absolute inset-0 quiz-aurora-dots opacity-80" />
      <div className="pointer-events-none absolute -top-28 -left-24 w-[34rem] h-[34rem] rounded-full bg-fuchsia-600/25 blur-[135px]" />
      <div className="pointer-events-none absolute top-24 right-[-6rem] w-[32rem] h-[32rem] rounded-full bg-orange-500/20 blur-[135px]" />
      <div className="pointer-events-none absolute bottom-10 left-1/3 w-[30rem] h-[30rem] rounded-full bg-cyan-500/20 blur-[135px]" />

      <div className="relative z-10 max-w-6xl mx-auto space-y-7">
        
        {/* User Header Profile Card */}
        <div className="p-6 sm:p-8 rounded-3xl bg-[#130A36]/82 backdrop-blur-xl border border-pink-400/25 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-[0_24px_68px_rgba(4,2,20,0.7)]">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-pink-500 via-violet-600 to-cyan-500 flex items-center justify-center font-extrabold text-xl text-white shadow-lg shrink-0">
              {user?.displayName ? user.displayName.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="space-y-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <h1 className="text-xl sm:text-2xl font-extrabold text-white">
                  {user?.displayName || t.dashboard.defaultUser}
                </h1>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-pink-500/20 text-pink-200 border border-pink-400/35">
                  {translatedReadiness}
                </span>
              </div>
              <p className="text-xs text-slate-300 font-mono">
                {user?.email || 'guest.session@cybershield.local'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setFirebaseModalOpen(true)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs text-slate-200 transition-colors font-bold cursor-pointer"
            >
              {isFirebase ? (
                <>
                  <CloudCheck className="w-4 h-4 text-emerald-300" />
                  <span>{t.dashboard.firestoreSynced}</span>
                </>
              ) : (
                <>
                  <CloudOff className="w-4 h-4 text-amber-300" />
                  <span>{t.dashboard.localSessionBtn}</span>
                </>
              )}
            </button>

            <button
              onClick={logoutUser}
              className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 text-xs font-bold border border-rose-400/35 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>{t.dashboard.signOut}</span>
            </button>
          </div>
        </div>

        {/* KPI Metrics Strip */}
        <div className="space-y-3">
          <div className="flex items-center gap-2.5">
            <UserDashboardIcon className="w-8 h-8 text-cyan-300" />
            <h2 className="text-sm font-bold text-pink-300 uppercase tracking-wider">{t.dashboard.metricsBadge}</h2>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-emerald-500/20 to-teal-600/20 border border-emerald-400/35 space-y-1">
              <div className="text-xs text-slate-300 font-semibold">{t.dashboard.kpiQuizzes}</div>
              <div className="text-2xl sm:text-3xl font-extrabold text-emerald-300 font-mono tabular-nums">
                {stats.totalQuizzesAttempted}
              </div>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-violet-500/20 to-indigo-600/20 border border-violet-400/35 space-y-1">
              <div className="text-xs text-slate-300 font-semibold">{t.dashboard.kpiQuestions}</div>
              <div className="text-2xl sm:text-3xl font-extrabold text-violet-300 font-mono tabular-nums">
                {stats.totalQuestionsAnswered}
              </div>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-cyan-500/20 to-blue-600/20 border border-cyan-400/35 space-y-1">
              <div className="text-xs text-slate-300 font-semibold">{t.dashboard.kpiAccuracy}</div>
              <div className="text-2xl sm:text-3xl font-extrabold text-cyan-300 font-mono tabular-nums">
                {stats.accuracyPercentage}%
              </div>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-pink-500/20 to-fuchsia-600/20 border border-pink-400/35 space-y-1">
              <div className="text-xs text-slate-300 font-semibold">{t.dashboard.kpiScans}</div>
              <div className="text-2xl sm:text-3xl font-extrabold text-pink-300 font-mono tabular-nums">
                {scanHistory.length}
              </div>
            </div>
          </div>
        </div>

        {/* Scam Checking History Section */}
        <div className="p-6 sm:p-8 rounded-3xl bg-[#130A36]/82 backdrop-blur-xl border border-violet-400/25 shadow-[0_24px_68px_rgba(4,2,20,0.7)] space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <h2 className="text-xl font-bold text-white">{t.dashboard.historyTitle}</h2>

            <div className="flex items-center gap-2">
              <select
                value={filterRisk}
                onChange={(e) => setFilterRisk(e.target.value)}
                className="px-3.5 py-2 rounded-xl bg-[#0A0522] border border-violet-400/35 text-xs text-slate-200 font-medium focus:outline-none focus:border-cyan-400"
              >
                <option value="all">{t.dashboard.filterAll}</option>
                <option value="high">{t.dashboard.filterHigh}</option>
                <option value="medium">{t.dashboard.filterMedium}</option>
                <option value="low">{t.dashboard.filterLow}</option>
                <option value="no risk">{t.dashboard.filterNoRisk}</option>
              </select>

              <button
                onClick={() => setCurrentPage('scanner')}
                className="px-4 py-2 rounded-xl bg-gradient-to-r from-pink-500 via-violet-600 to-cyan-500 hover:from-pink-400 hover:to-cyan-400 text-white text-xs font-bold shadow-md transition-all cursor-pointer"
              >
                {t.dashboard.newScan}
              </button>
            </div>
          </div>

          {filteredHistory.length > 0 ? (
            <div className="space-y-3">
              {filteredHistory.map((scan) => {
                const dateStr = new Date(scan.timestamp).toLocaleDateString(dateLocale, {
                  month: 'short',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                });

                return (
                  <div
                    key={scan.id}
                    className="p-4 rounded-2xl bg-[#0A0522]/90 border border-white/10 hover:border-pink-400/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="space-y-1.5 flex-1 min-w-0">
                      <div className="flex items-center gap-2 text-[11px] text-slate-300">
                        <span className="font-bold text-cyan-300">{scan.contentType}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{dateStr}</span>
                        {scan.sender && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="truncate max-w-[140px] text-white">{t.dashboard.senderPrefix} {scan.sender}</span>
                          </>
                        )}
                      </div>
                      <p className="text-xs text-slate-200 line-clamp-1 font-mono">
                        "{scan.content}"
                      </p>
                    </div>

                    <div className="flex items-center gap-3 shrink-0 self-end sm:self-auto">
                      <span className={`px-3 py-1 rounded-xl text-xs font-mono font-bold border ${
                        scan.riskLevel === 'High Risk'
                          ? 'bg-rose-500/20 text-rose-200 border-rose-400/40'
                          : scan.riskLevel === 'Medium Risk'
                          ? 'bg-amber-500/20 text-amber-200 border-amber-400/40'
                          : 'bg-emerald-500/20 text-emerald-200 border-emerald-400/40'
                      }`}>
                        {t.riskLevels[scan.riskLevel] || scan.riskLevel} ({scan.riskScore})
                      </span>

                      <button
                        onClick={() => setActiveModalScan(scan)}
                        className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-cyan-300 border border-white/15 transition-colors cursor-pointer"
                        title={t.dashboard.viewFullReport}
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-10 rounded-2xl bg-white/5 border border-dashed border-violet-400/30 text-center space-y-3">
              <ScanSearch className="w-10 h-10 text-cyan-300 mx-auto" />
              <h4 className="text-sm font-bold text-white">{t.dashboard.emptyTitle}</h4>
              <p className="text-xs text-slate-300 max-w-sm mx-auto">
                {t.dashboard.emptyDesc}
              </p>
              <div className="pt-2">
                <button
                  onClick={() => setCurrentPage('scanner')}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-pink-500 via-violet-600 to-cyan-500 text-white text-xs font-bold shadow-md transition-all cursor-pointer"
                >
                  {t.dashboard.scanFirstBtn}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Historical Scan Detail Modal */}
        {activeModalScan && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040212]/80 backdrop-blur-md">
            <div className="w-full max-w-xl bg-[#130A36] border border-pink-400/35 rounded-3xl p-6 sm:p-8 text-slate-100 shadow-2xl relative max-h-[90vh] overflow-y-auto space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-cyan-300 uppercase tracking-wider">
                    {activeModalScan.contentType} {t.dashboard.modalTitleSuffix}
                  </span>
                  <span className="text-xs text-slate-400">
                    {new Date(activeModalScan.timestamp).toLocaleDateString(dateLocale)}
                  </span>
                </div>
                <button
                  onClick={() => setActiveModalScan(null)}
                  className="text-slate-300 hover:text-white text-xs font-bold cursor-pointer"
                >
                  {t.common.close}
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-[#0A0522] border border-violet-400/25 space-y-1">
                <span className="text-[11px] text-cyan-300 font-mono uppercase font-bold">{t.dashboard.rawPayloadLabel}</span>
                <p className="text-xs text-slate-200 font-mono">{activeModalScan.content}</p>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-300">{t.dashboard.riskAssessmentLabel}</span>
                  <span className={`text-xs font-bold font-mono ${
                    activeModalScan.riskLevel === 'High Risk'
                      ? 'text-rose-300'
                      : activeModalScan.riskLevel === 'Medium Risk'
                      ? 'text-amber-300'
                      : activeModalScan.riskLevel === 'Uncertain'
                      ? 'text-slate-300'
                      : 'text-emerald-300'
                  }`}>
                    {t.riskLevels[activeModalScan.riskLevel] || activeModalScan.riskLevel} ({t.dashboard.scorePrefix} {activeModalScan.riskScore}/100)
                  </span>
                </div>
                <p className="text-xs text-slate-200 leading-relaxed bg-white/5 p-4 rounded-2xl border border-white/10">
                  {activeModalScan.explanation}
                </p>
              </div>

              {activeModalScan.scoreBreakdown && (
                <ScoreBreakdownPanel breakdown={activeModalScan.scoreBreakdown} compact />
              )}

              <div className="space-y-2">
                <span className="text-xs font-bold text-emerald-300">{t.dashboard.recommendedActionsLabel}</span>
                <ul className="text-xs text-slate-300 space-y-1 pl-1 list-disc list-inside">
                  {activeModalScan.safetyActions.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setActiveModalScan(null)}
                  className="px-5 py-2.5 text-xs font-bold bg-gradient-to-r from-pink-500 via-violet-600 to-cyan-500 hover:from-pink-400 hover:to-cyan-400 text-white rounded-xl transition-all cursor-pointer shadow-md"
                >
                  {t.common.done}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
