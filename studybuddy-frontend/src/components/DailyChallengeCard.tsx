import React from 'react';
import { motion } from 'framer-motion';
import { CheckCircle, ExternalLink, ArrowRight } from 'lucide-react';

interface DailyChallengeCardProps {
  id: number;
  name: string;
  description: string;
  type: string;
  iconEmoji: string;
  difficulty: string;
  streak?: number;
  rewardPoints: number;
  isCompleted: boolean;
  externalUrl?: string;
  onComplete: (id: number) => void;
}

const DailyChallengeCard: React.FC<DailyChallengeCardProps> = ({
  id,
  name,
  description,
  type,
  iconEmoji,
  difficulty,
  rewardPoints,
  isCompleted,
  externalUrl,
  onComplete,
}) => {
  const getDifficultyColor = (diff: string) => {
    switch (diff) {
      case 'EASY':
        return 'from-green-500 to-emerald-500';
      case 'MEDIUM':
        return 'from-yellow-500 to-orange-500';
      case 'HARD':
        return 'from-red-500 to-orange-500';
      default:
        return 'from-blue-500 to-cyan-500';
    }
  };

  const handleClick = () => {
    if (type === 'POMODORO') {
      window.location.href = '/challenges/pomodoro';
    } else if (type === 'EXTERNAL' && externalUrl) {
      window.open(externalUrl, '_blank');
    }
  };

  return (
    <motion.div
      whileHover={!isCompleted ? { scale: 1.05, y: -5 } : {}}
      className={`relative rounded-2xl border-2 overflow-hidden backdrop-blur-sm transition-all ${
        isCompleted
          ? 'bg-white/5 border-white/10 opacity-60'
          : 'bg-gradient-to-br from-white/10 to-white/5 border-white/20 hover:border-white/40'
      }`}
    >
      <div className="p-6">
        {/* Completed Badge */}
        {isCompleted && (
          <div className="absolute top-3 right-3">
            <CheckCircle className="text-green-400" size={24} />
          </div>
        )}

        {/* Icon & Title */}
        <div className="mb-4">
          <div className="text-5xl mb-3">{iconEmoji}</div>
          <h3 className="text-xl font-bold text-white mb-1">{name}</h3>
          <p className="text-sm text-gray-300">{description}</p>
        </div>

        {/* Difficulty & Reward */}
        <div className="flex items-center justify-between mb-4">
          <span
            className={`px-3 py-1 text-xs font-semibold bg-gradient-to-r ${getDifficultyColor(difficulty)} text-white rounded-full`}
          >
            {difficulty}
          </span>
          <span className="text-lg font-bold text-yellow-300">+{rewardPoints} pts</span>
        </div>

        {/* Action Button */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={isCompleted ? () => {} : handleClick}
          disabled={isCompleted}
          className={`w-full py-3 rounded-lg font-semibold flex items-center justify-center gap-2 transition-all ${
            isCompleted
              ? 'bg-white/10 text-gray-400 cursor-default'
              : 'bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:shadow-lg'
          }`}
        >
          {isCompleted ? (
            <>
              <CheckCircle size={20} />
              Completed
            </>
          ) : type === 'EXTERNAL' ? (
            <>
              Open Challenge
              <ExternalLink size={18} />
            </>
          ) : (
            <>
              Start Challenge
              <ArrowRight size={18} />
            </>
          )}
        </motion.button>
      </div>
    </motion.div>
  );
};

export default DailyChallengeCard;

