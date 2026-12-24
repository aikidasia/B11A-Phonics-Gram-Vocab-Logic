export type PartOfSpeech = 'noun' | 'adjective' | 'verb' | 'adverb';

export type NounKey = 'baker' | 'pup' | 'windmill' | 'fountain' | 'frog' | 'cart';
export type AdjectiveKey = 'giant' | 'tiny' | 'golden' | 'crimson' | 'sleepy' | 'sparkly';
export type VerbKey = 'dances' | 'spins' | 'bounces' | 'marches' | 'splashes' | 'naps';
export type AdverbKey = 'quickly' | 'slowly' | 'wildly' | 'gently' | 'happily';

export interface WordChip {
  id: string;
  text: string;
  role: PartOfSpeech;
  effectKey: NounKey | AdjectiveKey | VerbKey | AdverbKey;
}

export interface SlotDef {
  id: string;
  role: PartOfSpeech;
}

export interface PlacedChip {
  slotId: string;
  chip: WordChip;
  isValid: boolean;
}

export interface LevelConfig {
  id: number;
  title: string;
  prompt: string;
  leadWord: string;
  slots: SlotDef[];
  chips: WordChip[];
}

export interface SceneActorState {
  noun: NounKey | null;
  adjective: AdjectiveKey | null;
  verb: VerbKey | null;
  adverb: AdverbKey | null;
  frozen: boolean;
  completed: boolean;
  sentenceText: string;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  lives: number;
  levelIndex: number;
  levelCount: number;
  streak: number;
  bestStreak: number;
  upgradesUnlocked: number;
  frozen: boolean;
  completed: boolean;
  placedCount: number;
  requiredSlots: number;
  player: {
    noun: NounKey | null;
    adjective: AdjectiveKey | null;
    verb: VerbKey | null;
    adverb: AdverbKey | null;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  placeChipById?(chipId: string, slotId: string): boolean;
  clearSlot?(slotId: string): void;
  useEraser?(): number;
  useCompass?(): string;
  nextLevel?(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
