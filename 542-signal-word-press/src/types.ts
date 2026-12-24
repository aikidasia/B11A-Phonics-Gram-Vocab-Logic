export type StructureId =
  | 'chronological'
  | 'cause_effect'
  | 'compare_contrast'
  | 'problem_solution';

export type GameScreen = 'title' | 'playing' | 'publishing' | 'gameover';

export interface PassageSnippet {
  id: string;
  title: string;
  category: string;
  structure: StructureId;
  text: string;
  signalPhrases: string[];
  hint: string;
}

export interface ActiveSnippet {
  snippet: PassageSnippet;
  isBreaking: boolean;
  highlightedPhraseIndices: number[];
  placed: boolean;
}

export interface StructureMeta {
  id: StructureId;
  label: string;
  shortLabel: string;
  cue: string;
  accent: string;
  accentLight: string;
  pageSide: 'left' | 'right';
}

export interface SaveData {
  schemaVersion: number;
  bestCoins: number;
  bestIssue: number;
  totalPublished: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  coins: number;
  issue: number;
  timeLeft: number;
  roundDuration: number;
  placedCount: number;
  totalSlots: number;
  articlesPlacedTotal: number;
  signalWordsFound: number;
  breakingPublished: number;
  streak: number;
  bestCoins: number;
  bestIssue: number;
  muted: boolean;
  activeSnippetId: string | null;
  activeStructure: StructureId | null;
  activeIsBreaking: boolean;
  lives: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(): void;
  highlightCurrentSignals(): number;
  placeCurrentCard(structureId: StructureId): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
