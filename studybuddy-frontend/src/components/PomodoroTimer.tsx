import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { apiClient } from '../services/apiClient';

interface PomodoroTimerProps {
  onComplete?: (duration: number) => void;
  autoClose?: boolean;
}

const PomodoroTimer: React.FC<PomodoroTimerProps> = ({ onComplete, autoClose = false }) => {
  const [focusDuration] = useState(25); // minutes
  const [breakDuration] = useState(5); // minutes
  const [timeLeft, setTimeLeft] = useState(focusDuration * 60); // seconds
  const [isRunning, setIsRunning] = useState(false);
  const [isBreak, setIsBreak] = useState(false);
  const [sessionsComplete, setSessionsComplete] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (!isRunning) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          playSound();
          handleSessionComplete();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isRunning]);

  const playSound = () => {
    if (audioRef.current) {
      audioRef.current.play().catch(() => {
        // Fallback: use browser notification
        if ('Notification' in window && Notification.permission === 'granted') {
          new Notification('Timer Complete!', {
            body: isBreak ? 'Break time over! Ready to focus?' : 'Focus session complete!',
          });
        }
      });
    }
  };

  const handleSessionComplete = () => {
    if (!isBreak) {
      // Focus session complete
      setSessionsComplete(sessionsComplete + 1);
      if (onComplete) {
        onComplete(focusDuration);
      }

      // Auto-start break
      setIsBreak(true);
      setTimeLeft(breakDuration * 60);
      setIsRunning(true);
      toast.success('Focus session complete! Time for a break 🎉');
    } else {
      // Break complete
      setIsBreak(false);
      setTimeLeft(focusDuration * 60);
      setIsRunning(true);
      toast.success('Break over! Ready for another session?');
    }
  };

  const handleToggle = () => {
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    setTimeLeft(focusDuration * 60);
    setIsBreak(false);
    setSessionsComplete(0);
  };

  const handleFinishSession = async () => {
    setIsRunning(false);
    if (sessionsComplete > 0) {
      try {
        await apiClient.recordStudySession('Pomodoro Challenge', sessionsComplete * focusDuration);
        await apiClient.completeChallenge(1); // Assuming Pomodoro challenge ID is 1
        toast.success(`Great job! Logged ${sessionsComplete * focusDuration} minutes of study time!`);
        if (autoClose) {
          setTimeout(() => window.location.href = '/dashboard', 2000);
        }
      } catch (error) {
        console.error('Error completing challenge:', error);
        toast.error('Failed to save progress');
      }
    }
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const progress = isBreak
    ? ((breakDuration * 60 - timeLeft) / (breakDuration * 60)) * 100
    : ((focusDuration * 60 - timeLeft) / (focusDuration * 60)) * 100;

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-gradient-to-br from-purple-900/20 to-pink-900/20 rounded-2xl border border-purple-500/30">
      <audio
        ref={audioRef}
        src="data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAAB9AAACABAAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj=="
      />

      <div className="mb-8">
        <h2 className="text-3xl font-bold text-white mb-2">
          {isBreak ? '☕ Break Time' : '🍅 Focus Session'}
        </h2>
        <p className="text-gray-300">Session {sessionsComplete + 1}</p>
      </div>

      {/* Timer Display */}
      <motion.div
        animate={{ scale: isRunning ? 1.05 : 1 }}
        transition={{ repeat: isRunning ? Infinity : 0, duration: 1 }}
        className="relative w-48 h-48 mb-8"
      >
        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 200 200">
          <circle
            cx="100"
            cy="100"
            r="90"
            fill="none"
            stroke="rgba(255,255,255,0.1)"
            strokeWidth="8"
          />
          <motion.circle
            cx="100"
            cy="100"
            r="90"
            fill="none"
            stroke={isBreak ? '#10b981' : '#ec4899'}
            strokeWidth="8"
            strokeDasharray={`${565.48 * (progress / 100)} 565.48`}
            strokeLinecap="round"
            transition={{ duration: 1, ease: 'linear' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-6xl font-bold text-white">
              {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
            </div>
          </div>
        </div>
      </motion.div>

      {/* Controls */}
      <div className="flex gap-4 mb-6">
        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleToggle}
          className="p-4 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white hover:shadow-lg transition-shadow"
        >
          {isRunning ? <Pause size={28} /> : <Play size={28} />}
        </motion.button>

        <motion.button
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.95 }}
          onClick={handleReset}
          className="p-4 rounded-full bg-white/10 text-white hover:bg-white/20 transition-colors"
        >
          <RotateCcw size={28} />
        </motion.button>
      </div>

      {/* Session Info */}
      <div className="mb-6 text-center">
        <p className="text-gray-300">
          Sessions Completed: <span className="text-2xl font-bold text-cyan-400">{sessionsComplete}</span>
        </p>
        <p className="text-sm text-gray-400 mt-2">
          Total Time: {sessionsComplete * focusDuration} minutes
        </p>
      </div>

      {/* Finish Button */}
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={handleFinishSession}
        disabled={sessionsComplete === 0}
        className="w-full px-6 py-3 bg-gradient-to-r from-green-500 to-emerald-500 text-white font-semibold rounded-lg disabled:opacity-50 disabled:cursor-not-allowed hover:shadow-lg transition-shadow"
      >
        Finish & Log Session
      </motion.button>
    </div>
  );
};

export default PomodoroTimer;

