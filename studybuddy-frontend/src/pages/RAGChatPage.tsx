import React, { useState, useRef, useEffect } from 'react';
import { Send, BookOpen, Sparkles, Zap, Upload } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import axios from 'axios';

interface Message {
  id: string;
  type: 'user' | 'ai';
  content: string;
  sources?: any[];
  timestamp: Date;
}

const RAGChatPage: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [subject, setSubject] = useState('');
  const [loading, setLoading] = useState(false);
  const [subjects, setSubjects] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Fetch available subjects
  const fetchSubjects = async () => {
    try {
      const response = await axios.get('/api/rag/documents');
      const uniqueSubjects = [...new Set(response.data.documents?.map((d: any) => d.subject))];
      setSubjects(uniqueSubjects as string[]);
    } catch (error) {
      console.error('Failed to fetch subjects:', error);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Handle file upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!subject.trim()) {
      toast.error('Please select a subject before uploading');
      return;
    }

    setUploading(true);

    const formData = new FormData();
    formData.append('file', file);
    formData.append('subject', subject);

    try {
      const response = await axios.post('/api/rag/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const documentId = response.data.documentId;
      toast.success(`Document uploaded! Processing in background...`, { id: 'upload-success' });

      // Reset file input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }

      // Refresh subjects list
      fetchSubjects();

      // Poll for document processing status
      pollDocumentStatus(documentId, file.name);
    } catch (error: any) {
      toast.error(error.response?.data?.error || 'Failed to upload document');
    } finally {
      setUploading(false);
    }
  };

  // Poll document processing status
  const pollDocumentStatus = async (documentId: number, fileName: string) => {
    const maxAttempts = 30; // Poll for up to 30 seconds (30 attempts * 1 second)
    let attempts = 0;

    const poll = setInterval(async () => {
      attempts++;
      
      try {
        const response = await axios.get(`/api/rag/documents/${documentId}/status`);
        const { processed, totalChunks } = response.data;

        if (processed) {
          clearInterval(poll);
          toast.success(
            `✅ "${fileName}" is now ready! Processed ${totalChunks} chunks. You can now ask questions about it.`,
            { duration: 5000, id: 'processing-complete' }
          );
          // Refresh subjects list to ensure the new document's subject is included
          fetchSubjects();
        } else if (attempts >= maxAttempts) {
          clearInterval(poll);
          toast.error(
            `⏳ "${fileName}" is still processing. This may take a moment. Try asking your question in a minute.`,
            { duration: 5000, id: 'processing-timeout' }
          );
        }
      } catch (error) {
        console.error('Error polling document status:', error);
        clearInterval(poll);
      }
    }, 1000); // Poll every 1 second
  };

  // Handle sending question
  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: input,
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await axios.post('/api/rag/ask', {
        question: input,
        subject: subject || null,
        topK: 4,
      });

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: response.data.answer,
        sources: response.data.sources,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, aiMessage]);

      if (response.data.sourceCount === 0) {
        toast('No documents found for this query. Using general knowledge.', {
          icon: 'ℹ️',
        });
      } else {
        toast.success(
          `Answer based on ${response.data.sourceCount} document(s)`
        );
      }
    } catch (error: any) {
      toast.error(
        error.response?.data?.error || 'Failed to get response'
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-dark-900 via-dark-800 to-dark-900">
      {/* Header */}
      <div className="bg-dark-800/50 backdrop-blur-xl border-b border-white/10 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <BookOpen size={28} className="text-blue-400" />
              RAG-Powered Study Assistant
            </h1>
            <p className="text-gray-400 text-sm">
              Ask questions about your uploaded documents
            </p>
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 overflow-y-auto p-6 flex flex-col">
        <div className="max-w-4xl mx-auto w-full flex-1 flex flex-col">
          {messages.length === 0 ? (
            /* Empty State */
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="h-full flex flex-col items-center justify-center text-center py-12"
            >
              <div className="text-8xl mb-6 leading-none select-none">📚</div>
              <h2 className="text-4xl font-bold mb-4 text-cyan-300">
                Ask Your Documents
              </h2>
              <p className="text-gray-400 text-lg mb-8 max-w-md">
                Upload your study materials, then ask questions about them.
                The AI will answer using your documents as context.
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full max-w-md">
                <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/30">
                  <p className="text-blue-300 font-semibold mb-2">
                    📤 Tip 1
                  </p>
                  <p className="text-gray-400 text-sm">
                    Upload a PDF or image of your study materials
                  </p>
                </div>
                <div className="p-4 rounded-lg bg-purple-500/10 border border-purple-500/30">
                  <p className="text-purple-300 font-semibold mb-2">
                    💡 Tip 2
                  </p>
                  <p className="text-gray-400 text-sm">
                    Ask specific questions about the content
                  </p>
                </div>
              </div>
            </motion.div>
          ) : (
            /* Messages */
            <div className="space-y-4">
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex ${
                    msg.type === 'user' ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <div
                    className={`max-w-2xl rounded-lg p-4 ${
                      msg.type === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-800 text-gray-100 border border-gray-700'
                    }`}
                  >
                    {/* Message Content */}
                    <p className="whitespace-pre-wrap">{msg.content}</p>

                    {/* Sources */}
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-gray-600">
                        <p className="text-sm font-semibold text-gray-300 mb-2">
                          📖 Sources:
                        </p>
                        <div className="space-y-2">
                          {msg.sources.map((source, idx) => (
                            <div
                              key={idx}
                              className="text-xs bg-dark-900/50 rounded px-2 py-1 text-gray-300"
                            >
                              <p className="font-semibold">
                                {source.document}
                              </p>
                              <p className="text-gray-500">
                                Subject: {source.subject} •
                                Relevance: {(source.relevanceScore * 100).toFixed(0)}%
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Timestamp */}
                    <p className="text-xs opacity-70 mt-2">
                      {msg.timestamp.toLocaleTimeString()}
                    </p>
                  </div>
                </motion.div>
              ))}

              {loading && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex justify-start"
                >
                  <div className="bg-gray-800 rounded-lg p-4 border border-gray-700">
                    <div className="flex items-center gap-2">
                      <Sparkles size={20} className="animate-spin text-blue-400" />
                      <p className="text-gray-300">
                        Searching your documents...
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              <div ref={chatEndRef} />
            </div>
          )}
        </div>
      </div>

      {/* Input Area */}
      <div className="border-t border-white/10 bg-dark-900/50 p-6">
        <div className="max-w-4xl mx-auto">
          {/* Subject Filter */}
          {subjects.length > 0 && (
            <div className="mb-4">
              <label className="block text-gray-300 text-sm mb-2 font-semibold">
                Filter by Subject (optional)
              </label>
              <select
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full bg-dark-800 border border-gray-600 rounded-lg px-4 py-2 text-white focus:outline-none focus:border-blue-500"
              >
                <option value="">All subjects</option>
                {subjects.map((subj) => (
                  <option key={subj} value={subj}>
                    {subj}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Input Form */}
          <form onSubmit={handleSend} className="flex gap-3">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={loading}
              className="flex-1 bg-dark-800 border border-gray-600 px-4 py-3 text-lg text-white rounded-lg placeholder-gray-500 focus:outline-none focus:border-blue-500 disabled:opacity-50"
              placeholder="Ask a question about your documents..."
            />
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading}
              className="bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white px-4 rounded-lg font-semibold flex items-center gap-2 transition-all"
              title="Upload document"
            >
              {uploading ? (
                <Sparkles size={20} className="animate-spin" />
              ) : (
                <Upload size={20} />
              )}
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={loading || !input.trim()}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-6 rounded-lg font-semibold flex items-center gap-2 transition-all"
            >
              {loading ? (
                <Sparkles size={20} className="animate-spin" />
              ) : (
                <Send size={20} />
              )}
            </motion.button>
          </form>

          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.png,.jpg,.jpeg,.gif"
            onChange={handleFileUpload}
            className="hidden"
          />

          {/* Info */}
          <p className="text-gray-500 text-xs mt-3 flex items-center gap-2">
            <Zap size={14} />
            Answers are based on your uploaded documents. Upload more materials to
            improve responses.
          </p>
        </div>
      </div>
    </div>
  );
};

export default RAGChatPage;

