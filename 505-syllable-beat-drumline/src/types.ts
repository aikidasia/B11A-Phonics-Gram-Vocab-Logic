export type GameScreen = 'title' | 'playing' | 'gameover';

export type SyllablePattern = 'Closed' | 'Open' | 'VCe' | 'Mixed';

export interface WordItem {
  word: string;
  syllables: string[];
  /** Character boundary indices (1 .. word.length - 1) where splits belong */
  splits: number[];
  /** 1 = stressed syllable, 0 = unstressed */
  stress: number[];
  pattern: SyllablePattern;
  hint: string;
  tier: 1 | 2 | 3;
}

export interface SaveData {
  bestScore: number;
  bestStreak: number;
  paradesCompleted: number;
}

export interface AnimMeta {
  origin: [number, number];
  textureSize: [number, number];
  contentBox: [number, number, number, number];
  cycleSeconds?: number;
  strideHeights?: number;
  durationSeconds?: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  streak: number;
  bestStreak: number;
  multiplier: number;
  fever: number;
  feverActive: boolean;
  wordIndex: number;
  totalWords: number;
  correctCount: number;
  currentWord: string;
  targetSplits: number[];
  placedSplits: number[];
  phase: 'slicing' | 'marching' | 'feedback' | 'idle';
  player: {
    x: number;
    y: number;
    anim: string;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startParade?: () => void;
  placeSplits?: (splits: number[]) => void;
  triggerMarch?: () => void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
