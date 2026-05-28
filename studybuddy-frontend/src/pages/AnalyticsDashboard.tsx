import React from 'react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { motion } from 'framer-motion';
import { TrendingUp, Target, ZapOff, Trophy } from 'lucide-react';

const AnalyticsDashboard: React.FC = () => {
  const progressData = [
    { week: 'Week 1', progress: 20 },
    { week: 'Week 2', progress: 35 },
    { week: 'Week 3', progress: 50 },
    { week: 'Week 4', progress: 65 },
  ];

  const topicData = [
    { topic: 'Mathematics', mastery: 75 },
    { topic: 'Physics', mastery: 60 },
    { topic: 'Chemistry', mastery: 45 },
    { topic: 'Biology', mastery: 80 },
    { topic: 'History', mastery: 50 },
  ];

  const quizScores = [
    { quiz: 'Quiz 1', score: 70 },
    { quiz: 'Quiz 2', score: 80 },
    { quiz: 'Quiz 3', score: 85 },
    { quiz: 'Quiz 4', score: 75 },
    { quiz: 'Quiz 5', score: 90 },
  ];

  const radarData = [
    { subject: 'Understanding', value: 75 },
    { subject: 'Problem Solving', value: 60 },
    { subject: 'Retention', value: 80 },
    { subject: 'Application', value: 70 },
    { subject: 'Speed', value: 65 },
  ];

  const stats = [
    { icon: <TrendingUp size={24} />, label: 'Total Questions', value: '127', color: 'from-blue-500 to-cyan-500' },
    { icon: <Target size={24} />, label: 'Avg Score', value: '80%', color: 'from-green-500 to-emerald-500' },
    { icon: <ZapOff size={24} />, label: 'Weak Topics', value: '3', color: 'from-orange-500 to-red-500' },
    { icon: <Trophy size={24} />, label: 'Achievements', value: '12', color: 'from-yellow-500 to-orange-500' },
  ];

  const statCards = stats.map((stat, idx) => (
    <motion.div
      key={idx}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: idx * 0.1 }}
      className={`bg-gradient-to-br ${stat.color} rounded-xl p-6 backdrop-blur-sm border border-white/10`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-white/70 text-lg font-medium mb-2">{stat.label}</p>
          <p className="text-5xl font-bold text-white">{stat.value}</p>
        </div>
        <div className="text-white/30">{stat.icon}</div>
      </div>
    </motion.div>
  ));

  return (
    <div className="min-h-screen p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-primary-500 to-blue-400 bg-clip-text text-transparent">
            Learning Analytics
          </h1>
          <p className="text-gray-400">Track your progress and identify areas for improvement</p>
        </motion.div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {statCards}
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Progress Over Time */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white/5 rounded-xl backdrop-blur-sm border border-white/10 p-6"
          >
            <h2 className="text-2xl font-semibold mb-4 text-white">Progress Over Time</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={progressData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
                <XAxis dataKey="week" stroke="#999" />
                <YAxis stroke="#999" />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)' }} />
                <Line type="monotone" dataKey="progress" stroke="#4f46e5" strokeWidth={3} dot={{ fill: '#4f46e5' }} />
              </LineChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Quiz Scores */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-white/5 rounded-xl backdrop-blur-sm border border-white/10 p-6"
          >
            <h2 className="text-2xl font-semibold mb-4 text-white">Quiz Performance</h2>
            <ResponsiveContainer width="100%" height={300}>
               <BarChart data={quizScores}>
                 <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
-                <XAxis dataKey="quiz" stroke="#999" />
-                <YAxis stroke="#999" />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)' }} />
                <Bar dataKey="score" fill="#10b981" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Topic Mastery */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-white/5 rounded-xl backdrop-blur-sm border border-white/10 p-6"
          >
             <h2 className="text-2xl font-semibold mb-4 text-white">Topic Mastery</h2>
             <ResponsiveContainer width="100%" height={300}>
              <BarChart data={topicData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff20" />
                <XAxis type="number" stroke="#999" />
                <YAxis dataKey="topic" type="category" stroke="#999" width={100} />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid rgba(255,255,255,0.1)' }} />
                <Bar dataKey="mastery" fill="#8b5cf6" radius={[0, 8, 8, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </motion.div>

          {/* Skills Radar */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3 }}
            className="bg-white/5 rounded-xl backdrop-blur-sm border border-white/10 p-6"
          >
             <h2 className="text-2xl font-semibold mb-4 text-white">Skills Assessment</h2>
             <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="#ffffff20" />
                <PolarAngleAxis dataKey="subject" stroke="#999" />
                <PolarRadiusAxis stroke="#999" />
                <Radar name="Proficiency" dataKey="value" stroke="#4f46e5" fill="#4f46e5" fillOpacity={0.6} />
              </RadarChart>
            </ResponsiveContainer>
          </motion.div>
        </div>

        {/* Weak Topics */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white/5 rounded-xl backdrop-blur-sm border border-white/10 p-6"
        >
          <h2 className="text-2xl font-semibold mb-4 text-white">Focus Areas</h2>
           <div className="space-y-3">
             {['Quadratic Equations', 'Organic Chemistry', 'Photosynthesis'].map((topic, idx) => (
               <div key={idx} className="flex items-center justify-between p-4 bg-red-500/10 border border-red-500/20 rounded-lg">
-                <span className="text-gray-200">{topic}</span>
-                <button className="px-3 py-1 text-xs font-semibold bg-red-500/30 hover:bg-red-500/50 text-red-200 rounded-lg transition-colors">
                  Start Review
                </button>
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default AnalyticsDashboard;







