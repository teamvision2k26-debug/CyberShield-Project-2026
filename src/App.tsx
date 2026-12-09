/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { Modals } from './components/Modals';
import { HomePage } from './pages/HomePage';
import { ScamCheckerPage } from './pages/ScamCheckerPage';
import { GamesPage } from './pages/GamesPage';
import { Kids3DGamePlayPage } from './pages/games/Kids3DGamePlayPage';
import { CyberWorldAdventure3DPage } from './pages/games/CyberWorldAdventure3DPage';
import { MalwareMonsterBattle3DPage } from './pages/games/MalwareMonsterBattle3DPage';
import { DigitalMoneyRescue3DPage } from './pages/games/DigitalMoneyRescue3DPage';
import { DataCoreMission3DPage } from './pages/games/DataCoreMission3DPage';
import { AdaptiveQuizPage } from './pages/AdaptiveQuizPage';
import { SafetyHubPage } from './pages/SafetyHubPage';
import { DashboardPage } from './pages/DashboardPage';
import { AuthPage } from './pages/AuthPage';
import { CyberAssistantWidget } from './components/assistant/CyberAssistantWidget';

const AppContent: React.FC = () => {
  const { currentPage, user } = useApp();
  const isAuthenticated = Boolean(user && user.uid && user.uid !== 'local-user-guest');

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage />;
      case 'scanner':
        return <ScamCheckerPage />;
      case 'games':
        return <GamesPage />;
      case 'game-cyber-world':
        return <CyberWorldAdventure3DPage />;
      case 'game-malware-arena':
        return <MalwareMonsterBattle3DPage />;
      case 'game-money-rescue':
        return <DigitalMoneyRescue3DPage />;
      case 'game-data-core':
        return <DataCoreMission3DPage />;
      case 'game-3d-virus-catcher':
        return <Kids3DGamePlayPage gameId="game-3d-virus-catcher" />;
      case 'game-3d-cyber-maze':
        return <Kids3DGamePlayPage gameId="game-3d-cyber-maze" />;
      case 'game-3d-tower-defense':
        return <Kids3DGamePlayPage gameId="game-3d-tower-defense" />;
      case 'game-3d-shield-power':
        return <Kids3DGamePlayPage gameId="game-3d-shield-power" />;
      case 'game-3d-city-rescue':
        return <Kids3DGamePlayPage gameId="game-3d-city-rescue" />;
      case 'quiz':
        return <AdaptiveQuizPage />;
      case 'safety':
        return <SafetyHubPage />;
      case 'dashboard':
        return <DashboardPage />;
      case 'login':
      case 'auth':
        return <AuthPage initialMode="login" />;
      case 'signup':
        return <AuthPage initialMode="signup" />;
      default:
        return <HomePage />;
    }
  };

  const isMinimalEntryPage =
    currentPage === 'login' ||
    currentPage === 'signup' ||
    currentPage === 'auth' ||
    (currentPage === 'home' && !isAuthenticated);
  const isDarkRoute =
    isMinimalEntryPage ||
    currentPage === 'scanner' ||
    currentPage === 'home' ||
    currentPage === 'games' ||
    currentPage.startsWith('game-');

  return (
    <div
      className={`min-h-screen flex flex-col relative ${
        isDarkRoute
          ? 'bg-[#030816] text-slate-100 cyber-dark'
          : 'bg-gradient-to-b from-white via-[#F3F8FF]/50 to-white text-[#334155]'
      }`}
    >
      {!isMinimalEntryPage && <Navbar />}
      <main className="flex-1">
        {renderCurrentPage()}
      </main>
      <Modals />
      {!isMinimalEntryPage && <CyberAssistantWidget />}
    </div>
  );
};

class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; errorMessage: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, errorMessage: error?.message || 'An unexpected error occurred.' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#030816] text-slate-100 flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl bg-[#0B193D]/90 border border-rose-400/35 p-6 space-y-4 text-center">
            <h2 className="text-lg font-bold text-white">Something went wrong</h2>
            <p className="text-xs text-slate-300 break-words">
              Please reload the page to restore your CyberShield session.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs cursor-pointer"
            >
              Reload CyberShield
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <AppContent />
      </AppProvider>
    </ErrorBoundary>
  );
}
