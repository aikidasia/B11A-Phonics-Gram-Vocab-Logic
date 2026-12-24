export type RuleId = 's' | 'es' | 'ies' | 'ves' | 'irregular';

export interface WordEntry {
  singular: string;
  plural: string;
  rule: RuleId;
  /** Short educational hint shown on repair or tooltip */
  ruleHint: string;
  /** Emoji or simple visual icon tag for plural cloning flair (rendered as clean vector/badge icons) */
  endingHighlight: string;
  /** Optional custom silly misspellings per wrong gate */
  sillyOverrides?: Partial<Record<RuleId, string>>;
}

export interface GateConfig {
  id: RuleId;
  index: number;
  keyLabel: string;
  title: string;
  subtitle: string;
  accentHex: number;
  accentCss: string;
  glowHex: number;
  darkCss: string;
  isIrregular?: boolean;
}

export interface ShiftConfig {
  shiftNumber: number;
  name: string;
  wordCount: number;
  beltSpeed: number; // world px/sec
  spawnIntervalMs: number;
  memoIntervalMs: number;
  irregularWeight: number;
}

export type ScreenState = 'title' | 'playing' | 'summary' | 'gameover';

export interface ActiveCrateSnapshot {
  id: number;
  singular: string;
  plural: string;
  rule: RuleId;
  x: number;
  y: number;
  state: 'belt' | 'routed' | 'dragging' | 'repair' | 'done';
  needsRepair: boolean;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  highScore: number;
  lives: number;
  streak: number;
  bestStreak: number;
  shift: number;
  batchDone: number;
  batchTotal: number;
  batchCorrectFirstTry: number;
  batchAttempts: number;
  selectedGate: RuleId;
  activeCrates: ActiveCrateSnapshot[];
  activeMemos: number;
  muted: boolean;
  player: {
    selectedGate: RuleId;
    selectedGateIndex: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectGate(gate: RuleId | number): void;
  startGame(): void;
  nextShift(): void;
  swatAllMemos(): number;
  spawnMemoNow(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
