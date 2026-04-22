import { useState, useEffect, useMemo } from 'react';
import type { VocabWord } from '../types';
import allVocab from '../data/vocab.json';

const FAV_KEY = 'spanish-favorites';
const LEVELS = ['A1', 'A2', 'B1', 'B2'] as const;

function loadFavorites(): string[] {
  try {
    return JSON.parse(localStorage.getItem(FAV_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveFavorites(favs: string[]) {
  localStorage.setItem(FAV_KEY, JSON.stringify(favs));
}

function speak(text: string) {
  if ('speechSynthesis' in window) {
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'es-ES';
    u.rate = 0.85;
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  }
}

type RecognitionResult = { recognized: string; isMatch: boolean };

export default function Vocabulary() {
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<string>('ALL');
  const [favorites, setFavorites] = useState<string[]>([]);
  const [expandedWord, setExpandedWord] = useState<string | null>(null);
  const [showFavOnly, setShowFavOnly] = useState(false);
  const [listening, setListening] = useState(false);
  const [listenTarget, setListenTarget] = useState<string | null>(null);
  const [recognitionResult, setRecognitionResult] = useState<RecognitionResult | null>(null);

  useEffect(() => {
    setFavorites(loadFavorites());
  }, []);

  const toggleFav = (word: string) => {
    const next = favorites.includes(word) ? favorites.filter((w) => w !== word) : [...favorites, word];
    setFavorites(next);
    saveFavorites(next);
  };

  const filtered = useMemo(() => {
    let list: VocabWord[] = allVocab;
    if (levelFilter !== 'ALL') list = list.filter((w) => w.level === levelFilter);
    if (showFavOnly) list = list.filter((w) => favorites.includes(w.word));
    if (search.trim()) {
      const q = search.toLowerCase().trim();
      list = list.filter(
        (w) =>
          w.word.toLowerCase().includes(q) ||
          w.meaning.includes(q) ||
          w.pron.includes(q),
      );
    }
    return list;
  }, [search, levelFilter, favorites, showFavOnly]);

  const startListening = (word: string) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) {
      setRecognitionResult({ recognized: 'Not supported', isMatch: false });
      return;
    }
    const recognition = new SR();
    recognition.lang = 'es-ES';
    recognition.interimResults = false;
    recognition.maxAlternatives = 3;

    setListening(true);
    setListenTarget(word);
    setRecognitionResult(null);

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      const results: string[] = [];
      for (let i = 0; i < event.results[0].length; i++) {
        results.push(event.results[0][i].transcript.toLowerCase().trim());
      }
      const matched = results.some((r) => r === word.toLowerCase());
      setRecognitionResult({
        recognized: results[0],
        isMatch: matched,
      });
      setListening(false);
    };

    recognition.onerror = () => {
      setRecognitionResult({ recognized: 'Error', isMatch: false });
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognition.start();
  };

  return (
    <div className="space-y-4">
      {/* Search */}
      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        placeholder="Search word or meaning..."
        className="w-full px-4 py-3 rounded-xl bg-[#1a1a3e] border border-gray-700 text-white placeholder-gray-500 focus:outline-none focus:border-amber-500 transition-colors"
      />

      {/* Filters */}
      <div className="flex flex-wrap gap-2 items-center">
        <button
          onClick={() => setLevelFilter('ALL')}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            levelFilter === 'ALL' ? 'bg-amber-500 text-black' : 'bg-[#1a1a3e] text-gray-300 hover:bg-[#252550]'
          }`}
        >
          ALL
        </button>
        {LEVELS.map((lv) => (
          <button
            key={lv}
            onClick={() => setLevelFilter(lv)}
            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              levelFilter === lv ? 'bg-amber-500 text-black' : 'bg-[#1a1a3e] text-gray-300 hover:bg-[#252550]'
            }`}
          >
            {lv}
          </button>
        ))}
        <button
          onClick={() => setShowFavOnly(!showFavOnly)}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
            showFavOnly ? 'bg-amber-500 text-black' : 'bg-[#1a1a3e] text-gray-300 hover:bg-[#252550]'
          }`}
        >
          Favorites ({favorites.length})
        </button>
      </div>

      <p className="text-sm text-gray-500">{filtered.length} words</p>

      {/* Word list */}
      <div className="space-y-2">
        {filtered.map((w) => {
          const isExpanded = expandedWord === w.word;
          const isFav = favorites.includes(w.word);
          return (
            <div key={w.word} className="bg-[#1a1a3e] rounded-xl overflow-hidden transition-all">
              <button
                onClick={() => setExpandedWord(isExpanded ? null : w.word)}
                className="w-full px-4 py-3 flex items-center gap-3 text-left"
              >
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleFav(w.word);
                  }}
                  className={`text-lg transition-colors ${isFav ? 'text-amber-400' : 'text-gray-600 hover:text-gray-400'}`}
                >
                  {isFav ? '\u2605' : '\u2606'}
                </button>
                <div className="flex-1 min-w-0">
                  <span className="font-medium text-white">{w.word}</span>
                  <span className="text-gray-500 text-sm ml-2">{w.pron}</span>
                </div>
                <span className="text-xs px-2 py-0.5 rounded-full bg-red-500/20 text-red-400 font-medium">
                  {w.level}
                </span>
                <span className="text-xs text-gray-500">{w.pos}</span>
                <span className="text-xs text-gray-500">{isExpanded ? '\u25B2' : '\u25BC'}</span>
              </button>

              {isExpanded && (
                <div className="px-4 pb-4 space-y-3 border-t border-gray-700/50 pt-3">
                  <p className="text-amber-300 font-medium">{w.meaning}</p>

                  {/* Pronunciation buttons */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => speak(w.word)}
                      className="px-3 py-1.5 rounded-lg bg-red-500/20 text-red-400 text-sm hover:bg-red-500/30 transition-colors"
                    >
                      Play
                    </button>
                    <button
                      onClick={() => startListening(w.word)}
                      disabled={listening}
                      className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                        listening && listenTarget === w.word
                          ? 'bg-amber-500/30 text-amber-400 animate-pulse'
                          : 'bg-amber-500/20 text-amber-400 hover:bg-amber-500/30'
                      }`}
                    >
                      {listening && listenTarget === w.word ? 'Listening...' : 'Mic Check'}
                    </button>
                  </div>

                  {/* Recognition result */}
                  {recognitionResult && listenTarget === w.word && (
                    <div
                      className={`text-sm px-3 py-2 rounded-lg ${
                        recognitionResult.isMatch
                          ? 'bg-green-500/15 text-green-400'
                          : 'bg-red-500/15 text-red-400'
                      }`}
                    >
                      Heard: &quot;{recognitionResult.recognized}&quot;{' '}
                      {recognitionResult.isMatch ? '- Correct!' : '- Try again'}
                    </div>
                  )}

                  {/* Examples */}
                  <div className="space-y-2">
                    {w.examples.map((ex, i) => (
                      <div
                        key={i}
                        className="text-sm bg-[#0f0f23] rounded-lg p-3 border border-gray-700/30"
                      >
                        <p className="text-gray-200">{ex.es}</p>
                        <p className="text-gray-500">{ex.ja}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
