import { useState, useEffect } from 'react';
import type { QuizStats } from '../types';

const STATS_KEY = 'spanish-stats';
const FAV_KEY = 'spanish-favorites';
const WRONG_KEY = 'spanish-quiz-wrong';

interface StatItem {
  level: string;
  total: number;
  correct: number;
}

export default function Progress() {
  const [stats, setStats] = useState<QuizStats>({});
  const [favCount, setFavCount] = useState(0);
  const [wrongCount, setWrongCount] = useState(0);
  const totalWords = 300;

  useEffect(() => {
    try {
      const s = JSON.parse(localStorage.getItem(STATS_KEY) || '{}');
      setStats(s);
    } catch { /* empty */ }
    try {
      setFavCount(JSON.parse(localStorage.getItem(FAV_KEY) || '[]').length);
    } catch { /* empty */ }
    try {
      setWrongCount(JSON.parse(localStorage.getItem(WRONG_KEY) || '[]').length);
    } catch { /* empty */ }
  }, []);

  const levels: StatItem[] = ['A1', 'A2', 'B1', 'B2'].map((lv) => ({
    level: lv,
    total: stats[lv]?.total || 0,
    correct: stats[lv]?.correct || 0,
  }));

  const grandTotal = levels.reduce((s, l) => s + l.total, 0);
  const grandCorrect = levels.reduce((s, l) => s + l.correct, 0);
  const grandPct = grandTotal > 0 ? Math.round((grandCorrect / grandTotal) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Overview cards */}
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-[#1a1a3e] rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-amber-400">{grandPct}%</div>
          <div className="text-xs text-gray-400 mt-1">Accuracy</div>
        </div>
        <div className="bg-[#1a1a3e] rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-green-400">{totalWords}</div>
          <div className="text-xs text-gray-400 mt-1">Vocabulary</div>
        </div>
        <div className="bg-[#1a1a3e] rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-amber-400">{favCount}</div>
          <div className="text-xs text-gray-400 mt-1">Favorites</div>
        </div>
      </div>

      {/* Per-level stats */}
      <div className="space-y-3">
        <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider">Quiz Performance by Level</h3>
        {levels.map((l) => {
          const pct = l.total > 0 ? Math.round((l.correct / l.total) * 100) : 0;
          return (
            <div key={l.level} className="bg-[#1a1a3e] rounded-xl p-4 space-y-2">
              <div className="flex justify-between items-center">
                <span className="font-medium text-white">{l.level}</span>
                <span className="text-sm text-gray-400">
                  {l.correct}/{l.total} ({pct}%)
                </span>
              </div>
              <div className="w-full bg-gray-700/50 rounded-full h-2.5">
                <div
                  className="h-2.5 rounded-full transition-all duration-500"
                  style={{
                    width: `${pct}%`,
                    backgroundColor: pct >= 80 ? '#22c55e' : pct >= 50 ? '#f59e0b' : '#ef4444',
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Summary */}
      <div className="bg-[#1a1a3e] rounded-xl p-4 space-y-2">
        <h3 className="text-sm font-medium text-gray-400 uppercase tracking-wider">Summary</h3>
        <div className="flex justify-between text-sm">
          <span className="text-gray-400">Total questions answered</span>
          <span className="text-white">{grandTotal}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-400">Questions to review</span>
          <span className={wrongCount > 0 ? 'text-red-400' : 'text-green-400'}>{wrongCount}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-400">Favorite words</span>
          <span className="text-amber-400">{favCount}</span>
        </div>
      </div>
    </div>
  );
}
