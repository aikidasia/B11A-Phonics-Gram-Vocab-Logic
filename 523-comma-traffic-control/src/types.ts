export type SkillCategory =
  | 'direct_address'
  | 'series'
  | 'dates'
  | 'addresses'
  | 'intro_clause';

export type GamePhase = 'title' | 'playing' | 'gameover';

export interface ComicMixup {
  headline: string;
  caption: string;
  ruleTip: string;
  emoji: string;
  useGrandmaIcon?: boolean;
}

export interface SentencePrompt {
  id: string;
  category: SkillCategory;
  categoryLabel: string;
  /** Consecutive word/phrase chunks carried by vehicles from left to right. */
  segments: string[];
  /** 0-based gap indices (after segments[i]) that MUST have a comma yield sign. */
  commaSlots: number[];
  successBubble: string;
  comicMixup: ComicMixup;
  isMayorTutorial?: boolean;
  mayorTip?: string;
}

export interface ShiftConfig {
  shiftNumber: number;
  title: string;
  focusCategory: SkillCategory;
  tutorialId: string;
  convoysRequired: number;
  baseSpeed: number;
  hasRushWave: boolean;
  allowedCategories: SkillCategory[];
}

export interface SkillStat {
  correct: number;
  total: number;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestStreak: number;
  bestShift: number;
  totalCleared: number;
}

export interface GameStateSnapshot {
  screen: GamePhase;
  score: number;
  highScore: number;
  lives: number;
  maxLives: number;
  combo: number;
  bestCombo: number;
  shift: number;
  convoysClearedInShift: number;
  convoysTargetInShift: number;
  rushHourActive: boolean;
  activeConvoys: number;
  jammedConvoys: number;
  player: {
    x: number;
    y: number;
    state: string;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(): void;
  toggleSlot(slotIndex: number): boolean;
  clearJams(): number;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
