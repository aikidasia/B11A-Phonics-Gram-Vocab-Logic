export type ShortVowel = 'a' | 'e' | 'i' | 'o' | 'u';

export interface CvcWordEntry {
  word: string;
  onset: string;
  vowel: ShortVowel;
  coda: string;
  /** Whether this word has a concrete, unmistakable picture order icon */
  orderable: boolean;
  /** Art identifier used by the frosted cookie renderer */
  artId: string;
  /** Optional friendly phonetic hint phrase */
  clue: string;
}

export type GameScreen = 'title' | 'playing' | 'gameover';

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  ordersCompleted: number;
  streak: number;
  bestStreak: number;
  targetWord: string;
  slots: (string | null)[];
  lastBakedWord: string | null;
  lastBakedValid: boolean;
  goldenBonusActive: boolean;
  goldenTimer: number;
  goldenTreatsBaked: number;
  hintLevel: number;
  muted: boolean;
  player: {
    x: number;
    y: number;
    mood: 'idle' | 'happy' | 'thinking';
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  placeWord?(word: string): void;
  clearSlots?(): void;
  triggerHint?(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
