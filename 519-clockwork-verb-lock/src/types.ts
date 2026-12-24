export type ScreenState = 'title' | 'playing' | 'gameover';

export type SubjectCategory = 'Singular' | 'Plural' | 'Compound (and)' | 'Compound (or/nor)';

export interface PuzzleDef {
  id: number;
  subject: string;
  subjectCategory: SubjectCategory;
  subjectNumber: 'Singular' | 'Plural';
  distractors: string[];
  predicate: string;
  verbOptions: string[];
  correctVerb: string;
  hint: string;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestStreak: number;
  completions: number;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  lives: number;
  streak: number;
  bestStreak: number;
  highScore: number;
  puzzleIndex: number;
  totalPuzzles: number;
  shieldsRemaining: number;
  selectedVerb: string;
  locked: boolean;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
