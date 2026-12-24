export type ParticleStyle =
  | 'fireflies'
  | 'frost'
  | 'embers'
  | 'shadows'
  | 'wind'
  | 'stardust'
  | 'rain'
  | 'aurora';

export type FoxFrame = 0 | 1 | 2 | 3;

export interface SynonymSwatch {
  word: string;
  color: string;
  glowColor: string;
  skyTint: number;
  washAlpha: number;
  foxFrame: FoxFrame;
  particleStyle: ParticleStyle;
  particleIntensity: number;
  moodNote: string;
}

export interface StoryRound {
  id: string;
  title: string;
  captionBefore: string;
  captionAfter: string;
  swatches: SynonymSwatch[];
  targetIndex: number;
  targetLabel: string;
  leftLabel: string;
  rightLabel: string;
  gradientCss: string;
}

export type GameScreen = 'title' | 'playing' | 'gameover';
export type RoundPhase = 'order' | 'brush' | 'painted';

export interface GameStateSnapshot {
  screen: GameScreen;
  phase: RoundPhase;
  roundIndex: number;
  totalRounds: number;
  score: number;
  stars: number;
  lives: number;
  paintedWords: string[];
  player: {
    foxFrame: FoxFrame;
    activeWord: string | null;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
