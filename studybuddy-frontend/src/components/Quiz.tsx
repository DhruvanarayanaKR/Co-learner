import React, { useState } from 'react';
import { ChevronRight, RotateCcw } from 'lucide-react';

interface Question {
  question: string;
  options: string[];
  correct: string;
  explanation: string;
}

const Quiz: React.FC<{ questions: Question[] }> = ({ questions }) => {
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<(string | null)[]>(questions.map(() => null));
  const [showResult, setShowResult] = useState(false);

  if (!questions || questions.length === 0) {
    return <p className="text-red-400">Invalid quiz data</p>;
  }

  const getAnswerLetter = (option: string): string => {
    // Extract A, B, C, D from option (handles both "A" and "A. Something" formats)
    const letter = option.trim().charAt(0).toUpperCase();
    return ['A', 'B', 'C', 'D'].includes(letter) ? letter : 'A';
  };

  const handleAnswer = (option: string) => {
    const letter = getAnswerLetter(option);
    const updated = [...answers];
    updated[current] = letter;
    setAnswers(updated);

    if (current + 1 < questions.length) {
      setCurrent(current + 1);
    } else {
      setShowResult(true);
    }
  };

  const score = answers.filter(
    (ans, i) => ans === questions[i].correct[0].toUpperCase()
  ).length;

  const handleRestart = () => {
    setCurrent(0);
    setAnswers(questions.map(() => null));
    setShowResult(false);
  };

  if (showResult) {
    const percentage = Math.round((score / questions.length) * 100);
    return (
      <div className="w-full space-y-4">
        <div className="bg-gradient-to-r from-purple-500/20 to-pink-500/20 border border-purple-500/40 p-6 rounded-lg">
          <h2 className="text-3xl font-bold text-white mb-2">
            🎯 Quiz Complete!
          </h2>
          <div className="text-4xl font-bold text-cyan-300 mb-2">
            {score} / {questions.length}
          </div>
          <div className="text-lg text-gray-300">
            {percentage}% Correct
          </div>
        </div>

        <div className="space-y-4 max-h-96 overflow-y-auto">
          {questions.map((q, i) => {
            const correct = q.correct[0].toUpperCase();
            const userAnswer = answers[i];
            const isCorrect = userAnswer === correct;

            return (
              <div
                key={i}
                className={`p-4 rounded-lg border-2 ${
                  isCorrect
                    ? 'border-green-500/40 bg-green-500/10'
                    : 'border-red-500/40 bg-red-500/10'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="flex-1">
                    <p className="font-semibold text-gray-100">
                      Q{i + 1}. {q.question}
                    </p>
                  </div>
                  <div className="text-xl ml-2">
                    {isCorrect ? '✅' : '❌'}
                  </div>
                </div>

                <div className="space-y-1 text-sm">
                  <p className="text-gray-300">
                    Your answer: <span className="font-bold text-white">{userAnswer}</span>
                  </p>
                  {!isCorrect && (
                    <>
                      <p className="text-green-400">
                        Correct answer: <span className="font-bold">{correct}</span>
                      </p>
                      <p className="text-cyan-300 mt-2 italic">
                        💡 {q.explanation}
                      </p>
                    </>
                  )}
                  {isCorrect && (
                    <p className="text-green-400 text-xs mt-1">
                      ✓ {q.explanation}
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <button
          onClick={handleRestart}
          className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 transition-all"
        >
          <RotateCcw size={20} />
          Retake Quiz
        </button>
      </div>
    );
  }

  const q = questions[current];
  const selectedAnswer = answers[current];

  return (
    <div className="w-full space-y-4">
      {/* Progress bar */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm text-gray-400">
          <span>Question {current + 1} of {questions.length}</span>
          <span>{Math.round(((current + 1) / questions.length) * 100)}%</span>
        </div>
        <div className="w-full bg-gray-700 rounded-full h-2">
          <div
            className="bg-gradient-to-r from-purple-500 to-pink-500 h-2 rounded-full transition-all"
            style={{ width: `${((current + 1) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="bg-white/5 border border-white/10 p-4 rounded-lg">
        <h3 className="text-lg font-bold text-gray-100">
          {q.question}
        </h3>
      </div>

      {/* Options */}
      <div className="space-y-3">
        {q.options.map((opt, i) => {
          const letter = getAnswerLetter(opt);
          const isSelected = selectedAnswer === letter;

          return (
            <button
              key={i}
              onClick={() => handleAnswer(opt)}
              disabled={selectedAnswer !== null}
              className={`w-full text-left p-4 rounded-lg border-2 transition-all font-semibold ${
                isSelected
                  ? 'border-cyan-500 bg-cyan-500/20 text-cyan-100'
                  : 'border-white/10 bg-white/5 text-gray-300 hover:bg-white/10'
              } ${selectedAnswer !== null && 'opacity-60 cursor-not-allowed'}`}
            >
              <div className="flex items-center gap-3">
                <span className="text-lg font-bold">{letter}</span>
                <span className="flex-1">{opt}</span>
                {isSelected && selectedAnswer !== null && (
                  <ChevronRight className="text-cyan-300" />
                )}
              </div>
            </button>
          );
        })}
      </div>

      {/* Next button */}
      {selectedAnswer !== null && (
        <button
          onClick={() => {
            if (current + 1 < questions.length) {
              setCurrent(current + 1);
            } else {
              setShowResult(true);
            }
          }}
          className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-bold py-3 rounded-lg transition-all flex items-center justify-center gap-2"
        >
          {current + 1 === questions.length ? 'Finish Quiz' : 'Next Question'}
          <ChevronRight size={20} />
        </button>
      )}
    </div>
  );
};

export default Quiz;