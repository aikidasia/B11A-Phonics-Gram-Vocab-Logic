export type GameScreen = 'title' | 'playing' | 'gameover';

export type BargeColorKey = 'barge_red' | 'barge_blue' | 'barge_teal';

export interface WordItem {
  word: string;
  /** The true rhyming family ID (e.g. '-ight', '-ake', '-own'), or 'decoy' if it does not rhyme with any active barge */
  familyId: string;
  /** Icon drawing identifier for crisp storybook illustration */
  icon: string;
  /** Optional phonics hint shown when a look-alike or near-rhyme triggers a foghorn */
  decoyNote?: string;
}

export interface WordFamily {
  id: string;
  label: string;
  accentColor: number;
  bannerHex: string;
  words: WordItem[];
  decoys: WordItem[];
}

export interface WaveDefinition {
  waveNumber: number;
  title: string;
  families: [string, string, string];
  conveyorSpeed: number;
  spawnInterval: number;
  decoyChance: number;
  goldChance: number;
  bargesToClear: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  bestScore: number;
  streak: number;
  bestStreak: number;
  wave: number;
  bargesCleared: number;
  waveBargesCleared: number;
  waveBargesTarget: number;
  cratesSorted: number;
  foghorns: number;
  muted: boolean;
  lives: number;
  player: {
    x: number;
    y: number;
    holdingWord: string | null;
    holdingFamily: string | null;
  };
  activeBarges: Array<{
    berth: number;
    familyId: string;
    filled: number;
    capacity: number;
    state: string;
  }>;
  activeCrates: number;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  restartGame(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
