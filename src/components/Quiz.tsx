import { useState, useEffect, useCallback } from 'react';
import type { QuizQuestion, QuizStats } from '../types';
import allQuestions from '../data/dele-spanish.json';

const WRONG_KEY = 'spanish-quiz-wrong';
const STATS_KEY = 'spanish-stats';

const LEVELS = ['A1', 'A2', 'B1', 'B2'] as const;
type Level = (typeof LEVELS)[number];
type Mode = 'drill' | 'exam' | 'review';

function getLevelFromCategory(cat: string): Level {
  if (cat.includes('A2')) return 'A2';
  if (cat.includes('B1')) return 'B1';
  if (cat.includes('B2')) return 'B2';
  return 'A1';
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function loadWrong(): number[] {
  try {
    return JSON.parse(localStorage.getItem(WRONG_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveWrong(ids: number[]) {
  localStorage.setItem(WRONG_KEY, JSON.stringify(ids));
}

function loadStats(): QuizStats {
  try {
    return JSON.parse(localStorage.getItem(STATS_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveStats(stats: QuizStats) {
  localStorage.setItem(STATS_KEY, JSON.stringify(stats));
}

export default function Quiz() {
  const [mode, setMode] = useState<Mode>('drill');
  const [levelFilter, setLevelFilter] = useState<Level>('A1');
  const [shuffleOn, setShuffleOn] = useState(true);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState({ correct: 0, total: 0 });
  const [wrongIds, setWrongIds] = useState<number[]>([]);
  const [stats, setStats] = useState<QuizStats>({});
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    setWrongIds(loadWrong());
    setStats(loadStats());
  }, []);

  const prepareQuestions = useCallback(() => {
    let pool: QuizQuestion[];
    if (mode === 'review') {
      const wrong = loadWrong();
      pool = allQuestions.filter((_, i) => wrong.includes(i));
    } else {
      pool = allQuestions.filter((q) => getLevelFromCategory(q.category) === levelFilter);
    }
    if (shuffleOn) pool = shuffle(pool);
    if (mode === 'exam') pool = pool.slice(0, 20);
    setQuestions(pool);
    setCurrentIdx(0);
    setSelected(null);
    setShowExplanation(false);
    setScore({ correct: 0, total: 0 });
    setFinished(false);
  }, [mode, levelFilter, shuffleOn]);

  useEffect(() => {
    prepareQuestions();
  }, [prepareQuestions]);

  const handleAnswer = (optIdx: number) => {
    if (selected !== null) return;
    setSelected(optIdx);
    setShowExplanation(true);

    const q = questions[currentIdx];
    const isCorrect = q.options[optIdx].correct;
    const qLevel = getLevelFromCategory(q.category);
    const qGlobalIdx = allQuestions.indexOf(q);
    const newScore = { ...score, total: score.total + 1 };

    if (isCorrect) {
      newScore.correct = score.correct + 1;
      // Remove from wrong if present
      const updatedWrong = wrongIds.filter((id) => id !== qGlobalIdx);
      setWrongIds(updatedWrong);
      saveWrong(updatedWrong);
    } else {
      // Add to wrong if not present
      const updatedWrong = wrongIds.includes(qGlobalIdx) ? wrongIds : [...wrongIds, qGlobalIdx];
      setWrongIds(updatedWrong);
      saveWrong(updatedWrong);
    }

    // Update stats
    const newStats = { ...stats };
    if (!newStats[qLevel]) newStats[qLevel] = { total: 0, correct: 0 };
    newStats[qLevel] = {
      total: newStats[qLevel].total + 1,
      correct: newStats[qLevel].correct + (isCorrect ? 1 : 0),
    };
    setStats(newStats);
    saveStats(newStats);

    setScore(newScore);
  };

  const handleNext = () => {
    if (currentIdx + 1 >= questions.length) {
      setFinished(true);
    } else {
      setCurrentIdx(currentIdx + 1);
      setSelected(null);
      setShowExplanation(false);
    }
  };

  const currentQ = questions[currentIdx];
  const modeLabel: Record<Mode, string> = { drill: 'Drill', exam: 'Exam (20Q)', review: `Review (${wrongIds.length})` };

  return (
    <div className="space-y-4">
      {/* Controls */}
      <div className="flex flex-wrap gap-2 items-center">
        {(['drill', 'exam', 'review'] as Mode[]).map((m) => (
          <button
            key={m}
            onClick={() => setMode(m)}
            disabled={m === 'review' && wrongIds.length === 0}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              mode === m
                ? 'bg-red-500 text-white'
                : 'bg-[#1a1a3e] text-gray-300 hover:bg-[#252550] disabled:opacity-40'
            }`}
          >
            {modeLabel[m]}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap gap-2 items-center">
        {LEVELS.map((lv) => (
          <button
            key={lv}
            onClick={() => setLevelFilter(lv)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              levelFilter === lv
                ? 'bg-amber-500 text-black'
                : 'bg-[#1a1a3e] text-gray-300 hover:bg-[#252550]'
            }`}
          >
            {lv}
          </button>
        ))}
        <button
          onClick={() => setShuffleOn(!shuffleOn)}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            shuffleOn ? 'bg-purple-600 text-white' : 'bg-[#1a1a3e] text-gray-300 hover:bg-[#252550]'
          }`}
        >
          Shuffle: {shuffleOn ? 'ON' : 'OFF'}
        </button>
      </div>

      {/* Score bar */}
      <div className="flex justify-between text-sm text-gray-400">
        <span>
          {score.correct}/{score.total} correct
        </span>
        <span>
          Q {currentIdx + 1}/{questions.length}
        </span>
      </div>

      {/* Question area */}
      {!currentQ && !finished && (
        <div className="bg-[#1a1a3e] rounded-xl p-6 text-center text-gray-400">
          {mode === 'review' && wrongIds.length === 0
            ? 'No wrong answers to review!'
            : 'No questions found for this filter.'}
        </div>
      )}

      {currentQ && !finished && (
        <div className="bg-[#1a1a3e] rounded-xl p-5 space-y-4">
          <div className="flex justify-between items-start">
            <span className="text-xs px-2 py-1 rounded-full bg-red-500/20 text-red-400 font-medium">
              {currentQ.category}
            </span>
          </div>
          <p className="text-lg font-medium text-white leading-relaxed">{currentQ.question}</p>
          <div className="space-y-2">
            {currentQ.options.map((opt, i) => {
              let cls = 'border border-gray-600 hover:border-gray-400 hover:bg-[#252550] text-gray-200';
              if (selected !== null) {
                if (opt.correct) cls = 'border border-green-500 bg-green-500/15 text-green-300';
                else if (i === selected) cls = 'border border-red-500 bg-red-500/15 text-red-300';
                else cls = 'border border-gray-700 text-gray-500';
              }
              return (
                <button
                  key={i}
                  onClick={() => handleAnswer(i)}
                  disabled={selected !== null}
                  className={`w-full text-left px-4 py-3 rounded-lg transition-all ${cls}`}
                >
                  <span className="font-medium mr-2 opacity-60">
                    {String.fromCharCode(65 + i)}.
                  </span>
                  {opt.text}
                </button>
              );
            })}
          </div>

          {showExplanation && (
            <div className="bg-[#0f0f23] rounded-lg p-4 text-sm text-gray-300 whitespace-pre-line leading-relaxed border border-gray-700/50">
              {currentQ.explanation}
            </div>
          )}

          {selected !== null && (
            <button
              onClick={handleNext}
              className="w-full py-3 rounded-lg bg-red-500 hover:bg-red-600 text-white font-medium transition-colors"
            >
              {currentIdx + 1 >= questions.length ? 'See Results' : 'Next'}
            </button>
          )}
        </div>
      )}

      {/* Finished */}
      {finished && questions.length > 0 && (
        <div className="bg-[#1a1a3e] rounded-xl p-6 text-center space-y-4">
          <h2 className="text-2xl font-bold text-white">Exam Complete!</h2>
          <div className="text-4xl font-bold text-amber-400">
            {score.correct}/{score.total}
          </div>
          <p className="text-gray-400">
            {score.total > 0 ? Math.round((score.correct / score.total) * 100) : 0}% accuracy
          </p>
          <button
            onClick={prepareQuestions}
            className="px-6 py-3 rounded-lg bg-red-500 hover:bg-red-600 text-white font-medium transition-colors"
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}
