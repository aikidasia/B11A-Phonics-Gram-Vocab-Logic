export type GameScreen = 'title' | 'playing' | 'gameover' | 'victory';

export interface ShelfBayDef {
  leftGuide: string;
  rightGuide: string;
  words: string[];
}

export interface WaveDef {
  waveNumber: number;
  title: string;
  skillLabel: string;
  targetBooks: number;
  baseSpeed: number; // world fraction per second across conveyor
  spawnInterval: number; // seconds
  breezeEnabled: boolean;
  bays: ShelfBayDef[];
}

export interface DecidingInfo {
  columnIndex: number; // 0-based deciding letter index (1 = 2nd letter, 2 = 3rd, 3 = 4th)
  compareGuide: string;
  tieLength: number; // number of tied prefix letters
}

export interface SummaryData {
  victory: boolean;
  score: number;
  bestStreak: number;
  booksSorted: number;
  accuracy: number;
  waveReached: number;
  highScore: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  streak: number;
  bestStreak: number;
  wave: number;
  booksSorted: number;
  waveSorted: number;
  waveTarget: number;
  lives: number;
  maxLives: number;
  selectedBay: number;
  activeWord: string | null;
  activeCorrectBay: number;
  breezeActive: boolean;
  speedBoostActive: boolean;
  magicStacks: number;
  muted: boolean;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(endless?: boolean): void;
  placeInBay(bayIndex: number): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
