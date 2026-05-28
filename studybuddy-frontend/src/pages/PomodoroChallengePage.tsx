import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import PomodoroTimer from '../components/PomodoroTimer';
import ChallengeRewardModal from '../components/ChallengeRewardModal';
import { Clock } from 'lucide-react';

const PomodoroChallengePage: React.FC = () => {
  const [showRewardModal, setShowRewardModal] = useState(false);
  const [lastReward, setLastReward] = useState(0);
  const [stats, setStats] = useState({
    sessionsToday: 0,
    totalMinutesToday: 0,
    bestStreak: 0,
  });
  const navigate = useNavigate();

  useEffect(() => {
    // Load stats from localStorage or API
    const savedStats = localStorage.getItem('pomodoroStats');
    if (savedStats) {
      setStats(JSON.parse(savedStats));
    }
  }, []);

  const handleComplete = (duration: number) => {
    setLastReward(15); // Pomodoro reward points
    setShowRewardModal(true);

    // Update stats
    const newStats = {
      sessionsToday: stats.sessionsToday + 1,
      totalMinutesToday: stats.totalMinutesToday + duration,
      bestStreak: Math.max(stats.bestStreak, stats.sessionsToday + 1),
    };
    setStats(newStats);
    localStorage.setItem('pomodoroStats', JSON.stringify(newStats));
  };

  const handleCloseReward = () => {
    setShowRewardModal(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-900 via-dark-800 to-dark-900 p-6 pt-24">
      <div className="max-w-6xl mx-auto">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 text-center"
        >
          <h1 className="text-5xl font-bold bg-gradient-to-r from-red-500 via-pink-500 to-purple-500 bg-clip-text text-transparent mb-2">
            🍅 Pomodoro Challenge
          </h1>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            Master the art of focused work with the Pomodoro Technique. Work for 25 minutes, take a 5-minute break, and repeat!
          </p>
        </motion.div>

        {/* Main Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Timer Section */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="lg:col-span-2"
          >
            <PomodoroTimer onComplete={handleComplete} />
          </motion.div>

          {/* Stats Section */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-6"
          >
            {/* Today's Stats */}
            <div className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 rounded-2xl border border-blue-500/30 p-6">
              <h3 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
                <Clock size={24} className="text-blue-400" />
                Today's Progress
              </h3>
              <div className="space-y-4">
                <div className="bg-black/30 rounded-lg p-3">
                  <p className="text-sm text-gray-400 mb-1">Sessions Completed</p>
                  <p className="text-3xl font-bold text-blue-300">{stats.sessionsToday}</p>
                </div>
                <div className="bg-black/30 rounded-lg p-3">
                  <p className="text-sm text-gray-400 mb-1">Minutes Studied</p>
                  <p className="text-3xl font-bold text-cyan-300">{stats.totalMinutesToday}</p>
                </div>
              </div>
            </div>

            {/* Tips */}
            <div className="bg-gradient-to-br from-yellow-500/10 to-orange-500/10 rounded-2xl border border-yellow-500/30 p-6">
              <h4 className="font-semibold text-yellow-300 mb-3">💡 Pro Tips</h4>
              <ul className="text-sm text-gray-300 space-y-2">
                <li>✓ Eliminate distractions</li>
                <li>✓ Keep water nearby</li>
                <li>✓ Use breaks wisely</li>
                <li>✓ Track patterns</li>
              </ul>
            </div>

            {/* How It Works */}
            <div className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-2xl border border-purple-500/30 p-6">
              <h4 className="font-semibold text-purple-300 mb-3">📋 How It Works</h4>
              <div className="text-sm text-gray-300 space-y-2">
                <div className="flex gap-2">
                  <span className="text-lg">🎯</span>
                  <span>25 min focus time</span>
                </div>
                <div className="flex gap-2">
                  <span className="text-lg">☕</span>
                  <span>5 min break</span>
                </div>
                <div className="flex gap-2">
                  <span className="text-lg">🔄</span>
                  <span>Repeat 4 times</span>
                </div>
                <div className="flex gap-2">
                  <span className="text-lg">🎉</span>
                  <span>15 min long break</span>
                </div>
              </div>
            </div>

            {/* Navigation */}
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => navigate('/challenges')}
              className="w-full px-4 py-3 bg-white/10 hover:bg-white/20 text-white font-semibold rounded-lg transition-colors"
            >
              View All Challenges
            </motion.button>
          </motion.div>
        </div>

        {/* Benefits Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-12 bg-white/5 border border-white/10 rounded-2xl p-8"
        >
          <h3 className="text-2xl font-bold text-white mb-6">Why Pomodoro? 🤔</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="text-4xl mb-3">⚡</div>
              <h4 className="font-semibold text-cyan-300 mb-2">Boost Focus</h4>
              <p className="text-sm text-gray-400">
                Short, intense focus sessions improve concentration
              </p>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-3">🧠</div>
              <h4 className="font-semibold text-cyan-300 mb-2">Reduce Burnout</h4>
              <p className="text-sm text-gray-400">
                Regular breaks prevent mental exhaustion
              </p>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-3">📊</div>
              <h4 className="font-semibold text-cyan-300 mb-2">Track Progress</h4>
              <p className="text-sm text-gray-400">
                See tangible results with session counts
              </p>
            </div>
            <div className="text-center">
              <div className="text-4xl mb-3">🎯</div>
              <h4 className="font-semibold text-cyan-300 mb-2">Build Momentum</h4>
              <p className="text-sm text-gray-400">
                Consistent sessions create positive habits
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Reward Modal */}
      <ChallengeRewardModal
        isOpen={showRewardModal}
        reward={lastReward}
        challengeName="Pomodoro Challenge"
        onClose={handleCloseReward}
      />
    </div>
  );
};

export default PomodoroChallengePage;

