export type LiteraryDevice = 'simile' | 'metaphor' | 'personification';

export type GameScreen = 'title' | 'playing' | 'gameover';

export type GameMode = 'forge' | 'sandbox';

export type ForgePhase = 'classify' | 'mixer';

export type MotifKey =
  | 'moon_lens'
  | 'sun_emblem'
  | 'wind_ribbon'
  | 'river_wave'
  | 'willow_tree'
  | 'storm_cloud'
  | 'star_lantern';

export type MotifMotion = 'float' | 'sway' | 'spin' | 'shimmer' | 'pulse' | 'ripple';

export interface SparkQuestion {
  id: string;
  text: string;
  device: LiteraryDevice;
  cluePhrase: string;
  explanation: string;
  motifKey: MotifKey;
  accentColor: number;
}

export interface MixerSubject {
  id: string;
  label: string;
  motifKey: MotifKey;
  zone: 'upper-left' | 'upper-right' | 'center-sky' | 'lower-left' | 'lower-right' | 'center-low';
  accentColor: number;
  skyTint: number;
}

export interface MixerComparison {
  id: string;
  device: LiteraryDevice;
  phrase: string;
  motion: MotifMotion;
  glowColor: number;
}

export interface ForgedPoem {
  id: string;
  line: string;
  subject: MixerSubject;
  device: LiteraryDevice;
  comparison: MixerComparison;
}

export interface ForgeQuest {
  subjectId?: string;
  device: LiteraryDevice;
  label: string;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  mode: GameMode;
  phase: ForgePhase;
  score: number;
  bestScore: number;
  lives: number;
  maxLives: number;
  streak: number;
  bestStreak: number;
  charge: number;
  chargeNeeded: number;
  inkTimer: number;
  inkDuration: number;
  classifiedCount: number;
  forgedCount: number;
  muted: boolean;
  player: {
    activeMotifs: number;
    lastForgedLine: string;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startForge(): void;
  startSandbox(): void;
  classify(device: LiteraryDevice): void;
  forgeCurrent(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
