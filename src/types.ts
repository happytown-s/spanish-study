export interface QuizOption {
  text: string;
  correct: boolean;
}

export interface QuizQuestion {
  category: string;
  question: string;
  options: QuizOption[];
  explanation: string;
}

export interface VocabExample {
  es: string;
  ja: string;
}

export interface VocabWord {
  word: string;
  lang: string;
  level: string;
  pos: string;
  meaning: string;
  pron: string;
  examples: VocabExample[];
}

export interface QuizStats {
  [level: string]: {
    total: number;
    correct: number;
  };
}
