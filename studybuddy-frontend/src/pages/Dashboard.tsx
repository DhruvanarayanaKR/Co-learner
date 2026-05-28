import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Target, Lightbulb, Check, Plus, Trash2, MessageSquare, ArrowRight } from 'lucide-react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';
import DrawingBoard from '../components/DrawingBoard';
import { apiClient } from '../services/apiClient';
import { useAppStore } from '../store/appStore';

interface TodoItem {
  id: string;
  text: string;
  completed: boolean;
}

const Dashboard: React.FC = () => {
  const [todos, setTodos] = useState<TodoItem[]>([
    { id: '1', text: 'Review JavaScript fundamentals', completed: false },
    { id: '2', text: 'Complete React tutorial', completed: true },
  ]);
  const [newTodo, setNewTodo] = useState('');
  const [streakData, setStreakData] = useState({ currentStreak: 0, longestStreak: 0 });
  const [weeklyProgress, setWeeklyProgress] = useState({ hoursStudied: 0, weeklyGoal: 25, progressPercentage: 0 });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { updateStudyStats } = useAppStore();

  const tips = [
    '💡 Multitasking cuts efficiency—switching costs can waste up to 40% of your time.',
    '📚 The Pomodoro Technique: 25 min focus, 5 min break. Try it!',
    '🧠 Spacing out study sessions improves retention better than cramming.',
    '✍️ Writing notes by hand enhances memory better than typing.',
    '🎯 Set specific goals: "Study X concept for Y minutes" is better than "Study"',
  ];

  const [currentTipIndex, setCurrentTipIndex] = useState(0);

  useEffect(() => {
    loadStudyData();
  }, []);

  const loadStudyData = async () => {
    try {
      setLoading(true);
      const [streakRes, progressRes] = await Promise.all([
        apiClient.getStreakStatus(),
        apiClient.getWeeklyProgress(),
      ]);

      setStreakData(streakRes);
      setWeeklyProgress(progressRes);

      updateStudyStats({
        currentStreak: streakRes.currentStreak,
        longestStreak: streakRes.longestStreak,
        weeklyHours: progressRes.hoursStudied,
        weeklyGoal: progressRes.weeklyGoal,
      });
    } catch (error) {
      console.error('Error loading study data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddTodo = () => {
    if (!newTodo.trim()) {
      toast.error('Please enter a task');
      return;
    }
    const todo: TodoItem = {
      id: Date.now().toString(),
      text: newTodo,
      completed: false,
    };
    setTodos([...todos, todo]);
    setNewTodo('');
    toast.success('Task added!');
  };

  const handleToggleTodo = (id: string) => {
    setTodos(todos.map(t => (t.id === id ? { ...t, completed: !t.completed } : t)));
  };

  const handleDeleteTodo = (id: string) => {
    setTodos(todos.filter(t => t.id !== id));
  };

  const completedTodos = todos.filter(t => t.completed).length;
  const completionPercent =
    todos.length > 0 ? Math.round((completedTodos / todos.length) * 100) : 0;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-dark-900 via-dark-800 to-dark-900 p-6 pt-24">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold bg-gradient-to-r from-primary-500 to-blue-400 bg-clip-text text-transparent mb-2">
            📊 Study Dashboard
          </h1>
          <p className="text-gray-400">
            Track your learning progress and stay motivated
          </p>
        </motion.div>

        {/* Top Cards */}
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8"
        >

           {/* Study Streak */}
           <motion.div variants={cardVariants} className="bg-gradient-to-br from-emerald-500/10 to-green-500/10 rounded-2xl backdrop-blur-sm border border-emerald-500/20 p-6">
             <div className="flex items-center justify-between mb-4">
               <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                 🔥 Study Streak
               </h3>
               <TrendingUp className="text-emerald-400" size={28} />
             </div>
             <div className="text-5xl font-bold text-emerald-400 mb-2">{streakData.currentStreak} Days</div>
             <p className="text-gray-400 text-base">
               Your longest: {streakData.longestStreak} days 📈
             </p>
             <div className="mt-4 h-2 bg-dark-700 rounded-full overflow-hidden">
               <div
                 className="h-full bg-gradient-to-r from-emerald-400 to-green-500 rounded-full transition-all duration-500"
                 style={{ width: `${Math.min((streakData.currentStreak / 30) * 100, 100)}%` }}
               />
             </div>
           </motion.div>

           {/* Weekly Goal */}
           <motion.div variants={cardVariants} className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 rounded-2xl backdrop-blur-sm border border-blue-500/20 p-6">
             <div className="flex items-center justify-between mb-4">
               <h3 className="text-2xl font-bold text-white flex items-center gap-2">
                 🎯 Weekly Goal
               </h3>
               <Target className="text-blue-400" size={28} />
             </div>
             <div className="text-4xl font-bold text-blue-400">{weeklyProgress.hoursStudied.toFixed(1)} hrs</div>
             <p className="text-gray-500 text-base">Goal: {weeklyProgress.weeklyGoal} hrs</p>
             <div className="mt-4 h-3 bg-dark-700 rounded-full overflow-hidden">
               <div
                 className="h-full bg-gradient-to-r from-blue-400 to-cyan-400 transition-all duration-500"
                 style={{ width: `${Math.min(weeklyProgress.progressPercentage, 100)}%` }}
               />
             </div>
           </motion.div>

           {/* Tip */}
           <motion.div variants={cardVariants} className="bg-gradient-to-br from-violet-500/10 to-purple-500/10 rounded-2xl backdrop-blur-sm border border-violet-500/20 p-6">
             <div className="flex justify-between mb-4">
               <h3 className="text-2xl font-bold text-white">💡 Tip Today</h3>
               <Lightbulb className="text-violet-400" size={28} />
             </div>
             <p className="text-gray-300 mb-4 text-base">{tips[currentTipIndex]}</p>
             <button
               onClick={() => setCurrentTipIndex((currentTipIndex + 1) % tips.length)}
               className="text-sm px-4 py-2 bg-violet-500/20 hover:bg-violet-500/40 rounded-lg transition-colors text-violet-300"
             >
               Next Tip →
             </button>
           </motion.div>
         </motion.div>

         {/* Daily Challenges CTA */}
         <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           transition={{ delay: 0.3 }}
           className="mb-8"
         >
           <motion.button
             whileHover={{ scale: 1.02 }}
             whileTap={{ scale: 0.98 }}
             onClick={() => navigate('/challenges')}
             className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-500 hover:to-pink-500 text-white p-6 rounded-2xl flex items-center justify-between group transition-all"
           >
             <div className="text-left">
               <h3 className="text-2xl font-bold mb-1">🎯 Daily Study Challenges</h3>
               <p className="text-white/80 text-base">Complete gamified challenges and earn rewards</p>
             </div>
             <ArrowRight size={28} className="group-hover:translate-x-2 transition-transform" />
           </motion.button>
         </motion.div>

        {/* Bottom Section */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Whiteboard */}
          <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
            <h3 className="text-xl font-bold mb-3">🎨 Whiteboard</h3>
            <DrawingBoard />
          </div>

          {/* Todo */}
          <div className="bg-white/5 p-6 rounded-2xl border border-white/10">
            <h3 className="text-xl font-bold mb-3">✅ To-Do</h3>

            {todos.map(todo => (
              <div key={todo.id} className="flex justify-between mb-2">
                <span>{todo.text}</span>
                <button onClick={() => handleDeleteTodo(todo.id)}>
                  <Trash2 size={16} />
                </button>
              </div>
            ))}

            <div className="flex mt-3 gap-2">
              <input
                value={newTodo}
                onChange={(e) => setNewTodo(e.target.value)}
                className="flex-1 bg-white/10 p-2 rounded"
              />
              <button onClick={handleAddTodo}>
                <Plus size={18} />
              </button>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;