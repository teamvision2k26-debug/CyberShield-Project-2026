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
import { AdaptiveQuizPage } from './pages/AdaptiveQuizPage';
import { SafetyHubPage } from './pages/SafetyHubPage';
import { DashboardPage } from './pages/DashboardPage';
import { AuthPage } from './pages/AuthPage';
import { CyberAssistantWidget } from './components/assistant/CyberAssistantWidget';

const AppContent: React.FC = () => {
  const { currentPage } = useApp();

  const renderCurrentPage = () => {
    switch (currentPage) {
      case 'home':
        return <HomePage />;
      case 'scanner':
        return <ScamCheckerPage />;
      case 'games':
        return <GamesPage />;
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
    currentPage === 'home' ||
    currentPage === 'login' ||
    currentPage === 'signup' ||
    currentPage === 'auth';
  const isDarkRoute = isMinimalEntryPage || currentPage === 'scanner';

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

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
