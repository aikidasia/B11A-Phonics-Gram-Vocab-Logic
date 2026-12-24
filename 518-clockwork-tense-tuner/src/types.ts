export type Era = 'past' | 'present' | 'future';
export type VignetteSceneId = 'pond' | 'skyship' | 'library' | 'meadow';
export type CharacterId = 'otter' | 'owl' | 'fox' | 'cat';
export type CharacterMotion = 'swim' | 'fly' | 'write' | 'run' | 'jump' | 'dance';
export type GameScreen = 'title' | 'playing' | 'gameover';

export interface EraSentence {
  cue: string;
  before: string;
  after: string;
}

export interface VerbPrompt {
  id: string;
  baseVerb: string;
  isIrregular: boolean;
  scene: VignetteSceneId;
  character: CharacterId;
  motion: CharacterMotion;
  forms: {
    past: string;
    present: string;
    future: string;
    distractor: string;
  };
  templates: Record<Era, EraSentence>;
}

export interface VerbCardModel {
  id: string;
  text: string;
  era: Era | 'distractor';
  glitched: boolean;
  scrambledText: string;
  isCorrect: boolean;
}

export interface UpgradeLevels {
  stabilizingGears: number; // 0..3
  temporalMagnet: number;   // 0..3
}

export interface ActiveRound {
  prompt: VerbPrompt;
  targetEra: Era;
  cards: VerbCardModel[];
  stormActive: boolean;
  resolved: boolean;
  slottedText: string | null;
  slottedStatus: 'empty' | 'ok' | 'bad';
}

export interface BannerMessage {
  text: string;
  tone: 'info' | 'good' | 'warn' | 'storm';
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  bestScore: number;
  shards: number;
  combo: number;
  multiplier: number;
  bestStreak: number;
  lives: number;
  maxLives: number;
  epoch: number;
  roundInEpoch: number;
  roundsPerEpoch: number;
  totalSolved: number;
  leverValue: number; // 0..1
  selectedEra: Era;
  staticActive: boolean;
  graceRemaining: number;
  graceMax: number;
  stormActive: boolean;
  upgrades: UpgradeLevels;
  round: ActiveRound | null;
  banner: BannerMessage | null;
  player: {
    era: Era;
    leverValue: number;
    combo: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  setEra(era: Era): void;
  selectCard(cardId: string): void;
  buyUpgrade(kind: 'gears' | 'magnet' | 'repair'): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
