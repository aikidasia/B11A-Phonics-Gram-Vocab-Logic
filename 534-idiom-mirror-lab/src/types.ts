export type IdiomCategory = 'Idiom' | 'Proverb' | 'Adage';

export type ScreenMode = 'title' | 'playing' | 'museum' | 'gameover';

export type MirrorMode = 'literal' | 'morphing' | 'figurative';

export interface IdiomEntry {
  id: string;
  phrase: string;
  category: IdiomCategory;
  stampTitle: string;
  speaker: string;
  storyLead: string;
  dialogueBefore: string;
  dialogueHighlight: string;
  dialogueAfter: string;
  choices: [string, string, string, string];
  correctIndex: number;
  owlRhyme: string;
  literalCaption: string;
  figurativeCaption: string;
  accentColor: number;
}

export interface SaveData {
  schemaVersion: number;
  solvedIds: string[];
  currentIndex: number;
  streak: number;
  bestStreak: number;
  goldenStamps: number;
  score: number;
  highScore: number;
  totalCalibrations: number;
}

export interface MirrorRect {
  x: number;
  y: number;
  width: number;
  height: number;
  isCompact: boolean;
}

export interface GameStateSnapshot {
  screen: ScreenMode;
  score: number;
  highScore: number;
  lives: number;
  currentIndex: number;
  currentIdiomId: string;
  dialIndex: number;
  mirrorMode: MirrorMode;
  streak: number;
  goldenStamps: number;
  solvedCount: number;
  totalIdioms: number;
  hintUsedOnCurrent: boolean;
  owlVisible: boolean;
  player: {
    x: number;
    y: number;
    dialAngle: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectDial(index: number): void;
  calibrate(): void;
  openMuseum(): void;
  closeMuseum(): void;
  startGame(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
