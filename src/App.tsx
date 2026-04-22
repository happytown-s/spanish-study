import { useState } from 'react';
import Quiz from './components/Quiz';
import Vocabulary from './components/Vocabulary';
import Progress from './components/Progress';

type Tab = 'quiz' | 'vocab' | 'progress';

const TABS: { key: Tab; label: string }[] = [
  { key: 'quiz', label: 'Quiz' },
  { key: 'vocab', label: 'Vocabulary' },
  { key: 'progress', label: 'Progress' },
];

export default function App() {
  const [tab, setTab] = useState<Tab>('quiz');

  return (
    <div className="min-h-screen bg-[#0f0f23] text-gray-200">
      {/* Header */}
      <header className="sticky top-0 z-10 bg-[#0f0f23]/95 backdrop-blur border-b border-gray-800">
        <div className="max-w-2xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between mb-2">
            <h1 className="text-lg font-bold">
              <span className="text-red-500">Spanish</span>{' '}
              <span className="text-amber-400">Study</span>
            </h1>
            <span className="text-xs text-gray-600">DELE Prep + Vocabulary</span>
          </div>
          {/* Tab bar */}
          <div className="flex gap-1">
            {TABS.map((t) => (
              <button
                key={t.key}
                onClick={() => setTab(t.key)}
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                  tab === t.key
                    ? 'bg-red-500 text-white shadow-lg shadow-red-500/20'
                    : 'text-gray-400 hover:text-gray-200 hover:bg-[#1a1a3e]'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-2xl mx-auto px-4 py-4">
        {tab === 'quiz' && <Quiz />}
        {tab === 'vocab' && <Vocabulary />}
        {tab === 'progress' && <Progress />}
      </main>

      {/* Footer */}
      <footer className="text-center py-6 text-xs text-gray-700">
        Spanish Study App - DELE A1/B2
      </footer>
    </div>
  );
}
