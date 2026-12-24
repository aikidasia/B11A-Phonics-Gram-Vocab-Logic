export type GameScreen = 'title' | 'playing' | 'gameover';

export type GameMode = 'mad_conductor' | 'speed_run' | 'endless_rush';

export type ConjunctionCategory = 'fanboys' | 'subordinating';

export type BadgeTier = 'none' | 'bronze' | 'silver' | 'gold';

export interface ConjunctionOption {
  word: string;
  category: ConjunctionCategory;
  meaning: string;
}

export interface ClausePuzzle {
  id: string;
  leftClause: string;
  rightClause: string;
  answer: string;
  category: ConjunctionCategory;
  requiresComma: boolean;
  logicLabel: string; // e.g., "Contrast", "Cause", "Result", "Concession", "Time", "Condition", "Addition", "Choice"
  options: ConjunctionOption[]; // 4 choices
  conductorTip: string;
  wrongLogicFlavor: string;
}

export interface RoundOutcome {
  correct: boolean;
  reason: 'express' | 'wrong_conjunction' | 'missing_comma' | 'extra_comma' | 'no_selection';
  bangTitle: string;
  explanation: string;
  correctSentence: string;
  pointsAwarded: number;
  speedBonus: number;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestBadge: BadgeTier;
  totalCoupled: number;
  muted: boolean;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  mode: GameMode;
  score: number;
  lives: number;
  maxLives: number;
  streak: number;
  bestStreak: number;
  multiplier: number;
  roundIndex: number;
  totalRounds: number;
  timeRemaining: number;
  trainsCoupled: number;
  attempts: number;
  selectedOptionIndex: number;
  commaEnabled: boolean;
  trainProgress: number; // 0 to 1 approaching hub
  phase: 'approaching' | 'coupled' | 'derailed' | 'idle';
  currentPuzzleId: string | null;
  player: {
    selectedWord: string | null;
    commaEnabled: boolean;
    badge: BadgeTier;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMode(mode?: GameMode): void;
  selectOption(index: number): void;
  toggleComma(): void;
  coupleNow(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
