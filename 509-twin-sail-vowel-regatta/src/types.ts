export type LeftVowel = 'a' | 'e' | 'o';
export type RightVowel = 'i' | 'a' | 'u' | 'w';
export type VowelTeam = 'ai' | 'ea' | 'oa' | 'oi' | 'ou' | 'ow';

export const LEFT_VOWELS: readonly LeftVowel[] = ['a', 'e', 'o'] as const;
export const RIGHT_VOWELS: readonly RightVowel[] = ['i', 'a', 'u', 'w'] as const;

export const VALID_TEAMS: readonly VowelTeam[] = ['ai', 'ea', 'oa', 'oi', 'ou', 'ow'] as const;

export interface BuoyWord {
  word: string;
  prefix: string;
  team: VowelTeam;
  suffix: string;
  clue: string;
}

export interface LegConfig {
  index: number;
  name: string;
  buoyCount: number;
  teams: VowelTeam[];
  currentStrength: number;
  buoySpacing: number;
}

export interface UpgradeState {
  hullVarnish: number; // 0..3
  compassCharm: boolean;
  weatherVane: boolean;
}

export interface SaveData {
  schemaVersion: number;
  stars: number;
  bestScore: number;
  bestStreak: number;
  wordsMastered: number;
  highestLegCleared: number;
  upgrades: UpgradeState;
}

export type GameScreen = 'title' | 'playing' | 'harbor' | 'gameover';

export interface CurrentInfo {
  direction: 'north' | 'south' | 'calm';
  strength: number; // -1..1 (negative = upward, positive = downward)
  label: string;
}

export interface GameSnapshot {
  screen: GameScreen;
  score: number;
  stars: number;
  lives: number;
  streak: number;
  bestStreak: number;
  legIndex: number;
  legName: string;
  buoyIndex: number;
  buoyTotal: number;
  leftVowel: LeftVowel;
  rightVowel: RightVowel;
  currentWord: BuoyWord | null;
  nextWord: BuoyWord | null;
  currentInfo: CurrentInfo;
  upgrades: UpgradeState;
  player: { x: number; y: number; vx: number; vy: number };
}

export interface GameHandle {
  state: GameSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  hoist(): boolean;
  setVowels(left: LeftVowel, right: RightVowel): void;
  startGame(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
