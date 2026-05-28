import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';

import ChatPage from './pages/ChatPage';
import AnalyticsDashboard from './pages/AnalyticsDashboard';
import Settings from './pages/Settings';
import Dashboard from './pages/Dashboard';
import DailyChallengesPage from './pages/DailyChallengesPage';
import PomodoroChallengePage from './pages/PomodoroChallengePage';
import RAGChatPage from './pages/RAGChatPage';
import Navigation from './components/Navigation';

import { useTheme } from './hooks/useTheme';

function App() {
  const { theme } = useTheme();

  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [theme]);

  return (
    <Router>
      <div className="min-h-screen bg-gradient-to-br from-dark-900 via-slate-900 to-dark-800 text-white transition-colors duration-300">
        <Toaster position="top-right" />
        <Navigation />

        <main className="pt-16 px-4">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/chat" element={<ChatPage />} />
            <Route path="/rag" element={<RAGChatPage />} />
            <Route path="/analytics" element={<AnalyticsDashboard />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/challenges" element={<DailyChallengesPage />} />
            <Route path="/challenges/pomodoro" element={<PomodoroChallengePage />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;