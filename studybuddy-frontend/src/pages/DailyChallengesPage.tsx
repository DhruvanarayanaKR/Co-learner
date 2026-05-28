import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import DailyChallengeCard from '../components/DailyChallengeCard';
import { apiClient } from '../services/apiClient';
import { Trophy, Zap, Sparkles } from 'lucide-react';
import ChallengeRewardModal from '../components/ChallengeRewardModal';

interface Challenge {
  id: number;
  name: string;
  description: string;
  type: string;
  iconEmoji: string;
  difficulty: string;
  rewardPoints: number;
  isCompleted: boolean;
  externalUrl?: string;
  streak?: number; //
}

const DailyChallengesPage: React.FC = () => {
  const [challenges, setChallenges] = useState<Challenge[]>([]);
  const [loading, setLoading] = useState(true);
  const [streak, setStreak] = useState(3); // demo value
  const navigate = useNavigate();
  const [rewardModal, setRewardModal] = useState({
    isOpen: false,
    reward: 0,
    challengeName: ''
  });

  useEffect(() => {
    loadChallenges();
  }, []);

  const loadChallenges = async () => {
    try {
      setLoading(true);


      // For demo purposes, use mock data if API fails
      const mockChallenges = [
        {
          id: 1,
          name: "Pomodoro Power Hour",
          description: "Complete 2 pomodoro sessions (50 mins total) to build focus",
          type: "POMODORO",
          iconEmoji: "🍅",
          difficulty: "EASY",
          rewardPoints: 15,
          isCompleted: false
        },
        {
          id: 2,
          name: "Reaction Time Challenge",
          description: "Test and improve your reaction speed",
          type: "EXTERNAL",
          iconEmoji: "⚡",
          difficulty: "EASY",
          rewardPoints: 15,
          isCompleted: false,
          externalUrl: "https://humanbenchmark.com"
        },
        {
          id: 3,
          name: "Brain Training",
          description: "Boost memory, attention, and flexibility",
          type: "EXTERNAL",
          iconEmoji: "🧠",
          difficulty: "MEDIUM",
          rewardPoints: 20,
          isCompleted: false,
          externalUrl: "https://www.lumosity.com"
        },
        {
          id: 4,
          name: "Vocabulary Builder Game",
          description: "Play word games and learn new vocabulary",
          type: "EXTERNAL",
          iconEmoji: "📖",
          difficulty: "EASY",
          rewardPoints: 10,
          isCompleted: false,
          externalUrl: "https://www.vocabulary.com"
        },
        {
          id: 5,
          name: "Speed Reading Challenge",
          description: "Increase reading speed using RSVP technique",
          type: "EXTERNAL",
          iconEmoji: "⚡",
          difficulty: "MEDIUM",
          rewardPoints: 15,
          isCompleted: false,
          externalUrl: "https://www.spreeder.com/app.php"
        },
        {
          id: 6,
          name: "Logic Puzzle Challenge",
          description: "Solve interactive logic and reasoning problems",
          type: "EXTERNAL",
          iconEmoji: "🧩",
          difficulty: "HARD",
          rewardPoints: 25,
          isCompleted: false,
          externalUrl: "https://brilliant.org/practice/"
        }
      ];

      try {
        // First, try to initialize challenges if not already done

        console.log('Challenges initialized');

        const data = await apiClient.getTodaysChallenges();
        setChallenges(Array.isArray(data) ? data : mockChallenges);
      } catch (apiError) {
        console.log('API not available, using mock data:', apiError);
        setChallenges(mockChallenges);
        toast('Using demo data - backend not connected');
      }
    } catch (error) {
      console.error('Error loading challenges:', error);
      toast.error('Failed to load challenges');
    } finally {
      setLoading(false);
    }
  };

  const handleCompleteChallenge = async (challengeId: number) => {
    try {
      const result = await apiClient.completeChallenge(challengeId);
      toast.success(result.message);
    } catch (apiError) {
      toast.success('Challenge completed! You earned points! 🎉');
    }

    // ✅ Find BEFORE updating state (important)
    const completedChallenge = challenges.find(c => c.id === challengeId);

    // ✅ Update state
    setChallenges(prev =>
      prev.map(c =>
        c.id === challengeId ? { ...c, isCompleted: true } : c
      )
    );

    // ✅ Safe usage
    if (completedChallenge) {
      setRewardModal({
        isOpen: true,
        reward: completedChallenge.rewardPoints,
        challengeName: completedChallenge.name
      });
    }
  };

  const completedCount = challenges.filter(c => c.isCompleted).length;
  const totalRewards = challenges
    .filter(c => c.isCompleted)
    .reduce((sum, c) => {
      let multiplier = 1;
      if (c.difficulty === 'MEDIUM') multiplier = 1.5;
      if (c.difficulty === 'HARD') multiplier = 2;
      return sum + Math.floor(c.rewardPoints * multiplier);
    }, 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-900 via-dark-800 to-dark-900 p-6 pt-24">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center gap-3 mb-4">
            <div className="text-5xl">🎯</div>
            <h1 className="text-5xl font-bold bg-gradient-to-r from-primary-500 to-blue-400 bg-clip-text text-transparent">
              Daily Study Challenges
            </h1>
          </div>
          <p className="text-gray-400 text-lg">
            Complete gamified challenges to earn points and build your streak!
          </p>
        </motion.div>

        {/* Stats Bar */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8"
        >
          <div className="bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-xl border border-cyan-500/30 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Challenges Completed</p>
                <p className="text-4xl font-bold text-cyan-300">{completedCount}/{challenges.length}</p>
              </div>
              <Trophy size={40} className="text-cyan-400 opacity-50" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-yellow-500/20 to-orange-500/20 rounded-xl border border-yellow-500/30 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Points Earned Today</p>
                <p className="text-4xl font-bold text-yellow-300">+{totalRewards}</p>
              </div>
              <Zap size={40} className="text-yellow-400 opacity-50" />
            </div>
          </div>

          <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-xl border border-purple-500/30 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">Your Streak</p>
                <p className="text-4xl font-bold text-purple-300">🔥 {streak} days</p>
              </div>
              <Sparkles size={40} className="text-purple-400 opacity-50" />
            </div>
          </div>
        </motion.div>

        {/* Challenges Grid */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <p className="text-gray-400 text-lg">Loading challenges...</p>
            </div>
          </div>
        ) : challenges.length === 0 ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <p className="text-gray-400 text-lg">No challenges available</p>
            </div>
          </div>
        ) : (
          <motion.div
            variants={{
              hidden: { opacity: 0 },
              visible: {
                opacity: 1,
                transition: { staggerChildren: 0.1 },
              },
            }}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {challenges.map((challenge) => (
              <motion.div
                key={challenge.id}
                variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
              >
                <DailyChallengeCard
                  {...challenge}
                  onComplete={handleCompleteChallenge}

                />
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* Info Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-12 bg-white/5 border border-white/10 rounded-2xl p-8"
        >
          <h3 className="text-2xl font-bold text-white mb-4">💡 How It Works</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h4 className="font-semibold text-cyan-300 mb-2">1️⃣ Pick a Challenge</h4>
              <p className="text-gray-400 text-sm">
                Choose from daily gamified challenges tailored to different study styles
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-cyan-300 mb-2">2️⃣ Complete & Earn</h4>
              <p className="text-gray-400 text-sm">
                Complete challenges to earn points and unlock achievements
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-cyan-300 mb-2">3️⃣ Build Your Streak</h4>
              <p className="text-gray-400 text-sm">
                Complete at least one challenge daily to maintain your study streak
              </p>
            </div>
          </div>
        </motion.div>
      </div>
      <ChallengeRewardModal
                   isOpen={rewardModal.isOpen}
                   reward={rewardModal.reward}
                   challengeName={rewardModal.challengeName}
                   onClose={() => setRewardModal({ ...rewardModal, isOpen: false })}
                 />
    </div>
  );
};

export default DailyChallengesPage;

