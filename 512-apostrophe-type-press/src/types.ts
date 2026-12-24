export type GameScreen = 'title' | 'playing' | 'gameover';

export type PressPhase =
  | 'rolling_in'
  | 'eject_letters'
  | 'squeezing'
  | 'place_apostrophe'
  | 'stamping'
  | 'jammed'
  | 'edition_up'
  | 'gameover';

export interface ContractionDef {
  id: string;
  word1: string;
  word2: string;
  /** 0-based indices inside word2 that must be ejected */
  ejectWord2Indices: number[];
  /** Computed full contraction string, e.g. "don't" */
  contraction: string;
  /** 0-based gap index between adjacent remaining letters where the apostrophe belongs */
  correctGapIndex: number;
  /** The removed letters concatenated, e.g. "o" or "ha" */
  removedText: string;
  /** Edition tier: 1 = Morning, 2 = Afternoon, 3 = Breaking News */
  tier: 1 | 2 | 3;
}

export interface EditionConfig {
  level: number;
  name: string;
  subtitle: string;
  timeLimitSec: number;
  papersRequired: number;
  hasSmudges: boolean;
}

export interface SaveData {
  schemaVersion: number;
  bestScore: number;
  bestPapers: number;
  bestStreak: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  phase: PressPhase;
  score: number;
  lives: number;
  streak: number;
  bestStreak: number;
  papersPrinted: number;
  editionIndex: number;
  editionName: string;
  currentWordPair: string;
  targetContraction: string;
  selectedGapIndex: number;
  correctGapIndex: number;
  timeRemaining: number;
  isJammed: boolean;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
