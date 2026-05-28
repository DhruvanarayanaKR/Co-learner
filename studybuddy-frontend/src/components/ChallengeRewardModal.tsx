import React from 'react';
import { motion } from 'framer-motion';
import { Trophy, Gift, X } from 'lucide-react';

interface ChallengeRewardModalProps {
  isOpen: boolean;
  reward: number;
  challengeName: string;
  onClose: () => void;
}

const ChallengeRewardModal: React.FC<ChallengeRewardModalProps> = ({
  isOpen,
  reward,
  challengeName,
  onClose,
}) => {
  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/70 flex items-center justify-center z-50"
    >
      <motion.div
        initial={{ scale: 0.8, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.8, y: 20 }}
        className="bg-gradient-to-br from-purple-900 via-dark-800 to-dark-900 rounded-2xl border border-purple-500/50 p-8 max-w-md w-full mx-4 relative"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 hover:bg-white/10 rounded-lg transition-colors"
        >
          <X size={24} className="text-gray-400" />
        </button>

        {/* Confetti Animation */}
        <div className="mb-8">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
            className="text-6xl text-center mb-4"
          >
            🎉
          </motion.div>
        </div>

        {/* Reward Text */}
        <h2 className="text-3xl font-bold text-white text-center mb-4">
          Challenge Complete!
        </h2>

        <p className="text-gray-300 text-center mb-6">
          You successfully completed
          <span className="block text-xl font-semibold text-cyan-300 mt-2">{challengeName}</span>
        </p>

        {/* Points */}
        <div className="bg-gradient-to-r from-yellow-500 to-orange-500 rounded-2xl p-6 text-center mb-6">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Gift size={24} className="text-white" />
            <span className="text-gray-800 font-semibold">Reward</span>
          </div>
          <div className="text-5xl font-bold text-white">+{reward}</div>
          <p className="text-sm text-white/80 mt-1">Points Earned</p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="bg-white/10 rounded-lg p-4 text-center">
            <Trophy size={24} className="text-yellow-400 mx-auto mb-2" />
            <p className="text-xs text-gray-400">Achievement</p>
            <p className="text-lg font-bold text-white">Unlocked</p>
          </div>
          <div className="bg-white/10 rounded-lg p-4 text-center">
            <span className="text-2xl">🏆</span>
            <p className="text-xs text-gray-400 mt-2">Streak</p>
            <p className="text-lg font-bold text-white">+1</p>
          </div>
        </div>

        {/* Close Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={onClose}
          className="w-full px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 text-white font-semibold rounded-lg hover:shadow-lg transition-shadow"
        >
          Continue
        </motion.button>
      </motion.div>
    </motion.div>
  );
};

export default ChallengeRewardModal;

