import React, { useRef, useEffect, useState } from 'react';
import { Send, Sparkles, BookMarked, Lightbulb, BarChart3, Search } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import ChatMessage from '../components/ChatMessage';
import { useAppStore, Message } from '../store/appStore';
import { apiClient } from '../services/apiClient';

const ChatPage: React.FC = () => {
  const [input, setInput] = useState('');
  const [quizTopic, setQuizTopic] = useState('');
  const [showQuizInput, setShowQuizInput] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  const { messages, addMessage, isLoading, setIsLoading } = useAppStore();

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // ================= NORMAL ASK =================
  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: input,
      timestamp: new Date(),
    };

    addMessage(userMessage);
    setInput('');
    setIsLoading(true);

    try {
      const response = await apiClient.ask(`
You are a study assistant.

STRICT RULES:
- DO NOT generate quizzes
- DO NOT return JSON
- ONLY explain clearly

Explain clearly:
${input}
`);

      addMessage({
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: response,
        timestamp: new Date(),
      });

    } catch {
      toast.error('Failed to get response');
    } finally {
      setIsLoading(false);
    }
  };

   // ================= QUIZ =================
   const handleQuiz = async () => {
     if (!quizTopic.trim()) {
       toast.error('Enter quiz topic');
       return;
     }

     setIsLoading(true);

     try {
       const response = await apiClient.quiz(quizTopic);

       let parsed;
       try {
         parsed = JSON.parse(response);
       } catch {
         parsed = null;
       }

       addMessage({
         id: Date.now().toString(),
         type: 'user',
         content: `Create quiz on "${quizTopic}"`,
         timestamp: new Date(),
       });

       addMessage({
         id: (Date.now() + 1).toString(),
         type: 'quiz',
         content: parsed || response,
         timestamp: new Date(),
       });

       toast.success('Quiz generated!');
       setQuizTopic('');
       setShowQuizInput(false);

     } catch (error) {
       toast.error('Failed to generate quiz');
       console.error(error);
     } finally {
       setIsLoading(false);
     }
   };

  // ================= ACTION HANDLERS =================
  const handleAction = async (label: string, promptText: string) => {
    if (!input.trim()) {
      toast.error(`Enter text to ${label}`);
      return;
    }

    setIsLoading(true);

    try {
      const response = await apiClient.ask(`Explain clearly:\n${promptText}\n${input}`);

      addMessage({
        id: Date.now().toString(),
        type: 'user',
        content: `${label}: ${input.substring(0, 50)}...`,
        timestamp: new Date(),
      });

      addMessage({
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: response,
        timestamp: new Date(),
      });

      setInput('');
    } catch {
      toast.error(`Failed to ${label}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-dark-900 via-dark-800 to-dark-900">

      {/* HEADER */}
      <div className="bg-dark-800/50 backdrop-blur-xl border-b border-white/10 px-6 py-4">

      </div>

      {/* MAIN CONTENT */}
      <div className="flex-1 overflow-y-auto flex flex-col">

        <div className="flex-1 overflow-y-auto p-6">
          <div className="max-w-4xl mx-auto">

            {messages.length === 0 ? (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="h-full flex flex-col items-center justify-center text-center py-12"
              >
                <div className="text-8xl mb-6 leading-none select-none">
                  📚
                </div>

                <h2 className="text-4xl font-bold mb-4 text-cyan-300">
                  Master Anything Faster
                </h2>

                <p className="text-gray-400 text-lg mb-12 max-w-md">
                  Your AI-powered learning companion. Ask questions, create quizzes, summarize notes, and master any topic!
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-md">

                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    onClick={() => setShowQuizInput(true)}
                    className="p-6 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 text-white font-semibold flex gap-3 justify-center"
                  >
                    <Sparkles size={24} />
                    Create Quiz
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    onClick={() => handleAction('Summarize', 'Summarize')}
                    className="p-6 rounded-xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white font-semibold flex gap-3 justify-center"
                  >
                    <BookMarked size={24} />
                    Summarize Notes
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    onClick={() => handleAction('Explain', 'Explain')}
                    className="p-6 rounded-xl bg-gradient-to-br from-yellow-500 to-orange-500 text-white font-semibold flex gap-3 justify-center"
                  >
                    <Lightbulb size={24} />
                    Get Explanation
                  </motion.button>

                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    onClick={() => handleAction('Analyze', 'Analyze')}
                    className="p-6 rounded-xl bg-gradient-to-br from-green-500 to-emerald-500 text-white font-semibold flex gap-3 justify-center"
                  >
                    <BarChart3 size={24} />
                    Analyze Content
                  </motion.button>

                </div>
              </motion.div>
            ) : (
              <div className="space-y-4">
                {messages.map((msg) => (
                  <ChatMessage key={msg.id} {...msg} />
                ))}
                <div ref={chatEndRef} />
              </div>
            )}

          </div>
        </div>

        {/* QUIZ MODAL */}
        {showQuizInput && (
          <motion.div className="fixed inset-0 bg-black/50 flex items-center justify-center">
            <div className="bg-dark-800 p-8 rounded-2xl border border-white/20 w-96">
              <h3 className="text-2xl font-bold text-white mb-4">Create a Quiz</h3>

              <input
                value={quizTopic}
                onChange={(e) => setQuizTopic(e.target.value)}
                className="w-full bg-white/10 border border-white/20 px-4 py-3 text-white mb-4"
              />

              <div className="flex gap-3">
                <button onClick={handleQuiz} className="flex-1 bg-primary-500 p-2 rounded">
                  Create
                </button>
                <button onClick={() => setShowQuizInput(false)} className="flex-1 bg-white/10 p-2 rounded">
                  Cancel
                </button>
              </div>
            </div>
          </motion.div>
        )}

      </div>

      {/* INPUT */}
      <div className="border-t border-white/10 bg-dark-900/50 p-6">
        <form onSubmit={handleAsk} className="flex gap-3">
           <input
             value={input}
             onChange={(e) => setInput(e.target.value)}
             className="flex-1 bg-white/10 px-4 py-3 text-lg text-white rounded-xl placeholder-gray-400"
             placeholder="Ask me anything..."
           />
          <button className="bg-primary-500 px-6 rounded-xl text-white">
            <Send />
          </button>
        </form>
        {/* 🔥 ALWAYS VISIBLE ACTION BUTTONS */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">

          <motion.button
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowQuizInput(true)}
            disabled={isLoading}
            className="p-4 rounded-lg bg-gradient-to-br from-purple-500/20 to-pink-500/20 border border-purple-500/30 hover:border-purple-500/60 text-purple-300 hover:text-purple-200 font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50 text-base"
          >
            <Sparkles size={20} />
            Quiz
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleAction('Summarize', 'Summarize')}
            disabled={isLoading || !input.trim()}
            className="p-4 rounded-lg bg-gradient-to-br from-blue-500/20 to-cyan-500/20 border border-blue-500/30 hover:border-blue-500/60 text-blue-300 hover:text-blue-200 font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50 text-base"
          >
            <BookMarked size={20} />
            Summarize
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleAction('Explain', 'Explain')}
            disabled={isLoading || !input.trim()}
            className="p-4 rounded-lg bg-gradient-to-br from-yellow-500/20 to-orange-500/20 border border-yellow-500/30 hover:border-yellow-500/60 text-yellow-300 hover:text-yellow-200 font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50 text-base"
          >
            <Lightbulb size={20} />
            Explain
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05, y: -2 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => handleAction('Analyze', 'Analyze')}
            disabled={isLoading || !input.trim()}
            className="p-4 rounded-lg bg-gradient-to-br from-green-500/20 to-emerald-500/20 border border-green-500/30 hover:border-green-500/60 text-green-300 hover:text-green-200 font-semibold flex items-center justify-center gap-2 transition-all disabled:opacity-50 text-base"
          >
            <BarChart3 size={18} />
            Analyze
          </motion.button>
        </div>
      </div>
    </div>
  );
};

export default ChatPage;