export type GameScreen = 'title' | 'playing' | 'gameover';
export type GameMode = 'shift' | 'endless';

export interface SightWordEntry {
  word: string;
  prefix: string;
  tricky: string;
  suffix: string;
  tip: string;
  distractors: string[];
  tier: 1 | 2;
}

export interface PersistentRecords {
  highScore: number;
  bestStreak: number;
  shiftsCompleted: number;
}

export interface SwitchyardState {
  screen: GameScreen;
  mode: GameMode;
  score: number;
  lives: number;
  streak: number;
  bestStreak: number;
  doublePoints: boolean;
  trainNumber: number;
  totalTrains: number;
  correctCount: number;
  missedCount: number;
  selectedBranch: number | null;
  correctBranch: number;
  targetWord: string;
  branchWords: string[];
  phase: 'idle' | 'approaching' | 'departing' | 'maintenance' | 'complete';
  muted: boolean;
  player: {
    x: number;
    y: number;
    selectedBranch: number | null;
  };
}

export interface GameHandle {
  state: SwitchyardState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectBranch(index: number): void;
  replayPA(): void;
  startGame(mode?: GameMode): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
