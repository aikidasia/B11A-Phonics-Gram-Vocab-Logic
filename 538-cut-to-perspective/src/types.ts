export type PovMode = 'first' | 'second' | 'third_limited' | 'third_omniscient';

export type ClueKind = 'pronoun' | 'thought';

export type ScreenMode = 'title' | 'playing' | 'gameover';

export interface ClueInfo {
  id: string;
  kind: ClueKind;
  label: string;
}

export interface ScriptSegment {
  text: string;
  clue?: ClueInfo;
}

export interface SceneTake {
  id: string;
  takeNumber: number;
  title: string;
  locationSlug: string;
  correctPov: PovMode;
  segments: ScriptSegment[];
  successNote: string;
  hintTip: string;
  wrongNotes: Record<PovMode, string>;
}

export interface PovMeta {
  id: PovMode;
  camCode: string;
  shortName: string;
  fullName: string;
  pronounTag: string;
  cameraLabel: string;
  lensSpec: string;
  accentColor: string;
}

export interface TakeResult {
  takeId: string;
  pov: PovMode;
  stars: number;
  firstTry: boolean;
  cluesFound: number;
  totalClues: number;
}

export interface SaveData {
  schemaVersion: number;
  bestScore: number;
  bestStars: number;
  totalCompleted: number;
}

export interface GameStateSnapshot {
  screen: ScreenMode;
  score: number;
  lives: number;
  takeIndex: number;
  totalTakes: number;
  activeCamera: PovMode;
  locked: boolean;
  starsEarned: number;
  cluesFound: number;
  totalCluesInTake: number;
  hintActive: boolean;
  player: {
    camera: PovMode;
    takeNumber: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectCamera(pov: PovMode): void;
  lockCut(): void;
  nextTake(): void;
  activateHint(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
