export type WordPairId =
  | 'kit_kite'
  | 'cap_cape'
  | 'tap_tape'
  | 'tub_tube'
  | 'cub_cube'
  | 'pin_pine'
  | 'can_cane';

export type VowelLetter = 'a' | 'e' | 'i' | 'o' | 'u';

export interface WordPairDef {
  id: WordPairId;
  textureKey: string;
  shortWord: string;
  longWord: string;
  letters: [string, VowelLetter, string];
  shortSound: string;
  longSound: string;
  shortLabel: string;
  longLabel: string;
}

export interface RailConfig {
  id: string;
  pairId: WordPairId;
  /** Rail center position in 1280x720 logical workshop coordinates */
  railX: number;
  railY: number;
  /** Connected obstacle pedestal position in 1280x720 logical workshop coordinates */
  obstacleX: number;
  obstacleY: number;
  /** Whether the silent-e crystal starts snapped into the rail */
  startsWithE: boolean;
  /** Whether the obstacle requires the silent-e (long vowel) form (true) or short vowel form (false) */
  requiresE: boolean;
  obstacleTitle: string;
  obstacleNeedHint: string;
  clueUnsolved: string;
  clueSolved: string;
}

export interface StageConfig {
  index: number;
  title: string;
  goalText: string;
  /** Maximum crystals that can be snapped ON simultaneously (equals rails.length unless limited) */
  maxActiveCrystals: number;
  introClue: string;
  clearMessage: string;
  rails: RailConfig[];
}

export type GameScreen = 'title' | 'playing' | 'stageclear' | 'gameover';

export interface RailStateSnapshot {
  id: string;
  word: string;
  hasE: boolean;
  requiresE: boolean;
  solved: boolean;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  stageIndex: number;
  stageTitle: string;
  solvedCount: number;
  totalCount: number;
  activeCrystals: number;
  maxActiveCrystals: number;
  player: { x: number; y: number; shocked: boolean };
  rails: RailStateSnapshot[];
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  nextStage(): void;
  toggleRail(index: number): boolean;
  chirpClue(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
