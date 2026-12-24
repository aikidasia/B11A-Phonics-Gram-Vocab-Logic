export type SenseType = 'sight' | 'sound' | 'smell' | 'taste' | 'touch';

export type GameScreen = 'title' | 'playing' | 'celebration' | 'gameover';

export interface ParagraphSegment {
  type: 'text' | 'slot';
  text?: string;
  slotId?: string;
}

export interface SensorySlot {
  id: string;
  sense: SenseType;
  vagueWord: string;
  targetChipId: string;
  /** Normalized [0..1] focal point inside the scene canvas for the watercolor bloom & VFX */
  bloomX: number;
  bloomY: number;
  /** Normalized radius fraction of scene width for the bloom reveal */
  bloomRadius: number;
  /** Encouraging hint shown when a mismatched sense is dropped here */
  nudgeHint: string;
}

export interface WordChip {
  id: string;
  label: string;
  sense: SenseType;
  /** True for the Show-Don't-Tell vague decoy chip */
  isDecoy?: boolean;
  decoyHint?: string;
}

export interface SceneLevelData {
  id: string;
  title: string;
  subtitle: string;
  bgColorKey: string;
  bgSketchKey: string;
  bgColorPath: string;
  bgSketchPath: string;
  propColorKey: string;
  propSketchKey: string;
  propColorPath: string;
  propSketchPath: string;
  /** Normalized [0..1] placement & height fraction of the focal prop within the scene frame */
  propPlacement: {
    x: number;
    y: number;
    heightRatio: number;
  };
  /** Ambient palette accent hex color */
  accentHex: string;
  /** Segments forming the draft paragraph */
  segments: ParagraphSegment[];
  slots: SensorySlot[];
  chips: WordChip[];
}

export interface SaveProgress {
  schemaVersion: number;
  completedScenes: string[];
  bestScore: number;
  currentSceneIndex: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  streak: number;
  sceneIndex: number;
  sceneId: string;
  sceneTitle: string;
  filledCount: number;
  totalSlots: number;
  completedScenes: number;
  totalScenes: number;
  muted: boolean;
  player: {
    selectedChipId: string | null;
    draggingChipId: string | null;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  nextScene(): void;
  selectScene(index: number): void;
  placeChip(chipId: string, slotId: string): boolean;
  toggleMute(): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
