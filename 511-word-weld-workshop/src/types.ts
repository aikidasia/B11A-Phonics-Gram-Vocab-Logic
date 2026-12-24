export type GameScreen = 'title' | 'playing' | 'gameover';

export interface WordDef {
  id: string;
  label: string;
  accent: string;
}

export interface CompoundRecipe {
  id: string;
  wordA: string;
  wordB: string;
  label: string;
  funFact: string;
}

export interface ScenarioDef {
  id: string;
  targetCompound: string;
  wordA: string;
  wordB: string;
  clue: string;
  solvedText: string;
  tokens: string[];
}

export interface SaveData {
  schemaVersion: number;
  bestStars: number;
  workshopsCompleted: number;
  discoveredCompounds: string[];
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  puzzleIndex: number;
  totalPuzzles: number;
  targetWord: string;
  slots: [string | null, string | null];
  welding: boolean;
  bonusCount: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectTokenByIndex(index: number): void;
  clearSlots(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
