export type WordCategory =
  | 'Proper Noun'
  | 'Day / Month'
  | 'Holiday'
  | 'Book Title'
  | 'Geographic Name'
  | 'Common Noun';

export interface WordPrompt {
  raw: string;
  capitalized: string;
  shouldCapitalize: boolean;
  category: WordCategory;
  reason: string;
}

export interface RoundConfig {
  id: number;
  title: string;
  subtitle: string;
  scrollSpeed: number; // px/sec on reference 1280px width
  spawnSpacing: number; // horizontal spacing in px between cards
  words: WordPrompt[];
}

export type ScreenMode = 'title' | 'playing' | 'round_summary' | 'gameover';

export interface TooltipEvent {
  kind: 'jester' | 'missed';
  text: string;
}

export interface RoundSummaryData {
  roundIndex: number;
  totalRounds: number;
  roundTitle: string;
  score: number;
  accuracy: number;
  bestStreak: number;
  correctCount: number;
  totalCount: number;
  isFinal: boolean;
}

export interface HudSnapshot {
  roundIndex: number;
  totalRounds: number;
  roundTitle: string;
  resolvedCount: number;
  totalWords: number;
  score: number;
  streak: number;
  haloActive: boolean;
}

export interface PersistedSave {
  bestScore: number;
  bestStreak: number;
}

export interface GameHandle {
  state: {
    screen: ScreenMode;
    score: number;
    lives: number;
    streak: number;
    bestStreak: number;
    roundIndex: number;
    roundTitle: string;
    resolvedCount: number;
    totalWords: number;
    activeWordCount: number;
    player: {
      x: number;
      y: number;
      haloActive: boolean;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  stampGate(): boolean;
  startGame(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
