export type GameScreen = 'title' | 'playing' | 'gameover';

export type ComicSceneId =
  | 'bare_feet'
  | 'flower_pot'
  | 'brave_knight'
  | 'puppy_tail'
  | 'lunch_pear'
  | 'blue_sea'
  | 'write_card'
  | 'picnic_their'
  | 'twins_park'
  | 'sailors_there';

export interface SentenceSegmentText {
  type: 'text';
  text: string;
}

export interface SentenceSegmentBlank {
  type: 'blank';
  blankIndex: number;
  answer: string;
}

export type SentenceSegment = SentenceSegmentText | SentenceSegmentBlank;

export interface CableChoice {
  id: string;
  word: string;
  color: number;
  colorHex: string;
}

export interface WrongGagInfo {
  headline: string;
  subline: string;
  sfx: 'boing' | 'buzz';
}

export interface DispatchConfig {
  id: string;
  code: string;
  sender: string;
  isTongueTwister: boolean;
  crackleEnabled: boolean;
  comicId: ComicSceneId;
  segments: SentenceSegment[];
  choices: CableChoice[];
  wrongGags: Record<string, WrongGagInfo>;
  hint: string;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestAccuracy: number;
  shiftsCompleted: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  highScore: number;
  streak: number;
  bestStreak: number;
  accuracy: number;
  attempts: number;
  correctCount: number;
  dispatchIndex: number;
  totalDispatches: number;
  blanksFilled: number;
  totalBlanks: number;
  crackleActive: boolean;
  lives: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(): void;
  restart(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
