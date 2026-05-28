import React from 'react';
import { motion } from 'framer-motion';
import Quiz from './Quiz';

interface ChatMessageProps {
  type: 'user' | 'ai' | 'quiz';
  content: any;
  timestamp?: Date;
}

const ChatMessage: React.FC<ChatMessageProps> = ({ type, content, timestamp }) => {
  const isUser = type === 'user';

  const messageVariants = {
    initial: { opacity: 0, y: 10 },
    animate: { opacity: 1, y: 0 },
    exit: { opacity: 0, y: -10 },
  };

  const isQuizFormat = (data: any): boolean => {
    return (
      Array.isArray(data) &&
      data.every(q =>
        q.question &&
        Array.isArray(q.options) &&
        q.options.length === 4 &&
        q.correct &&
        q.explanation
      )
    );
  };

  // ✅ Markdown renderer (STRICT TYPES FIXED)
  const renderMarkdown = (text: unknown) => {
    let safeText: string;

    if (typeof text !== 'string') {
      safeText = JSON.stringify(text, null, 2);
    } else {
      safeText = text;
    }

    return (
      <div className="space-y-2">
        {safeText.split('\n').map((line: string, i: number) => {
          if (line.startsWith('# ')) {
            return (
              <h1 key={i} className="text-lg font-bold">
                {line.substring(2)}
              </h1>
            );
          }

          if (line.startsWith('## ')) {
            return (
              <h2 key={i} className="text-base font-semibold">
                {line.substring(3)}
              </h2>
            );
          }

          if (line.startsWith('- ') || line.startsWith('* ')) {
            return (
              <li key={i} className="ml-4">
                • {line.substring(2)}
              </li>
            );
          }

          if (line.includes('`')) {
            return (
              <p key={i} className="text-sm">
                {line.split('`').map((part: string, j: number) =>
                  j % 2 === 0 ? (
                    <span key={j}>{part}</span>
                  ) : (
                    <code
                      key={j}
                      className="bg-black/30 px-2 py-1 rounded text-orange-300 font-mono"
                    >
                      {part}
                    </code>
                  )
                )}
              </p>
            );
          }

          return line.trim() ? (
            <p key={i}>{line}</p>
          ) : (
            <div key={i} className="h-2" />
          );
        })}
      </div>
    );
  };

  // ✅ Main renderer
  const renderContent = () => {
    if (isUser) return <p>{content}</p>;

    // Handle quiz type
    if (type === 'quiz' && isQuizFormat(content)) {
      return <Quiz questions={content} />;
    }

    // Try to parse as quiz if content is a string
    if (typeof content === 'string') {
      try {
        const data = JSON.parse(content);
        if (isQuizFormat(data)) {
          return <Quiz questions={data} />;
        }
      } catch (e) {
        // Not JSON or not quiz format, will render as markdown
      }
    }

    // fallback → markdown
    return renderMarkdown(content);
  };

  return (
    <motion.div
      variants={messageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      transition={{ duration: 0.3 }}
      className={`flex gap-3 mb-4 ${
        isUser ? 'justify-end' : 'justify-start'
      }`}
    >
      <div
        className={`max-w-xs md:max-w-md lg:max-w-lg xl:max-w-2xl rounded-2xl px-4 py-3 backdrop-blur-sm ${
          isUser
            ? 'bg-gradient-to-r from-primary-500 to-primary-600 text-white rounded-br-none'
            : 'bg-white/10 border border-white/20 text-gray-100 rounded-bl-none'
        }`}
      >
        <div className="text-sm leading-relaxed">
          {renderContent()}
        </div>

        {timestamp && (
          <span className="text-xs opacity-60 mt-2 block">
            {timestamp.toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        )}
      </div>
    </motion.div>
  );
};

export default ChatMessage;