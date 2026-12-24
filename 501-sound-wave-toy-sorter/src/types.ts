export type PhonemeMode = 'beginning' | 'ending';
export type GateSide = 'left' | 'right';
export type ScreenState = 'title' | 'playing' | 'gameover';

export interface ToyWord {
  id: string;
  word: string;
  spriteKey: string;
  beginningLetter: string;
  beginningPhoneme: string;
  endingLetter: string;
  endingPhoneme: string;
  accentColor: number;
}

export interface GatePair {
  mode: PhonemeMode;
  leftLetter: string;
  leftPhoneme: string;
  rightLetter: string;
  rightPhoneme: string;
  wordIds: string[];
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  bestScore: number;
  streak: number;
  bestStreak: number;
  lives: number;
  mode: PhonemeMode;
  round: number;
  activeGate: GateSide;
  leftLetter: string;
  rightLetter: string;
  currentWord: string | null;
  muted: boolean;
  player: {
    activeGate: GateSide;
    streak: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setGate(side: GateSide): void;
  replayCue(): void;
  toggleMute(): void;
  toggleMode(): void;
  startGame(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
