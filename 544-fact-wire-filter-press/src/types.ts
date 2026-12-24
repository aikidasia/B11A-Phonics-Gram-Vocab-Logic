export type RouteTarget = 'fact' | 'opinion';
export type StripKind = 'fact' | 'opinion' | 'mixed';
export type GameScreen = 'title' | 'playing' | 'paused' | 'gameover';

export interface WordTrigger {
  /** Lowercase normalized word or phrase token to match */
  match: string;
  /** Whether this token signals a verifiable fact or subjective opinion */
  kind: RouteTarget;
}

export interface SimpleSentenceSpec {
  id: string;
  kind: RouteTarget;
  text: string;
  triggers: WordTrigger[];
  explanation: string;
  minShift: number;
}

export interface MixedSentenceSpec {
  id: string;
  kind: 'mixed';
  leftText: string;
  leftKind: RouteTarget;
  leftTriggers: WordTrigger[];
  leftExplanation: string;
  rightText: string;
  rightKind: RouteTarget;
  rightTriggers: WordTrigger[];
  rightExplanation: string;
  minShift: number;
}

export type SentenceSpec = SimpleSentenceSpec | MixedSentenceSpec;

export interface ShiftConfig {
  shift: number;
  title: string;
  subtitle: string;
  beltSpeed: number;        // px per second (at 1280px reference width)
  spawnInterval: number;    // seconds between strips
  mixedChance: number;      // probability [0..1] of mixed sentence
  priorityChance: number;   // probability [0..1] of glowing priority strip
  targetSorts: number;      // cumulative sorts required to advance to next shift
}

export interface PersistentRecords {
  schemaVersion: number;
  highScore: number;
  bestStreak: number;
}

export interface GameSummary {
  score: number;
  highScore: number;
  accuracy: number;
  bestStreak: number;
  shift: number;
  sortedCount: number;
  correctCount: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  highScore: number;
  streak: number;
  bestStreak: number;
  reputation: number;
  maxReputation: number;
  lives: number;
  shift: number;
  gateTarget: RouteTarget;
  stampCharge: number;
  stampReady: boolean;
  activeStrips: number;
  sortedCount: number;
  correctCount: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  start(): void;
  restart(): void;
  pause(): void;
  resume(): void;
  sim(seconds: number): void;
  flipGate(target?: RouteTarget): void;
  splitFrontMixed(): boolean;
  useStamp(): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
