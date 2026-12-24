export type GameScreen = 'title' | 'playing' | 'gameover';
export type PlayPhase = 'title' | 'pruning' | 'concluding' | 'summary' | 'complete';

export interface SentencePlotData {
  text: string;
  isWeed: boolean;
  reason: string;
}

export interface ConclusionChoice {
  text: string;
  isCorrect: boolean;
  feedback: string;
}

export interface LevelData {
  id: number;
  title: string;
  gradeTag: string;
  cols: number;
  rows: number;
  timeLimit: number;
  topicSentence: string;
  plots: SentencePlotData[];
  conclusions: ConclusionChoice[];
}

export interface PlotRuntimeState {
  index: number;
  row: number;
  col: number;
  text: string;
  isWeed: boolean;
  reason: string;
  pruned: boolean;
  choked: boolean;
  butterflyVerified: boolean;
  flowerVariant: number;
  weedStage: number; // 0 = disguised/subtle, 1 = growing thistle, 2 = choking briar
}

export interface HudSnapshot {
  phase: PlayPhase;
  levelIndex: number;
  totalLevels: number;
  levelTitle: string;
  gradeTag: string;
  topicSentence: string;
  score: number;
  highScore: number;
  timeLeft: number;
  timeLimit: number;
  weedsRemaining: number;
  totalWeeds: number;
  streak: number;
  sharpShearsCharge: number; // 0..2
  sharpShearsArmed: boolean;
  selectedPlotIndex: number | null;
  selectedPlot: PlotRuntimeState | null;
  conclusions: ConclusionChoice[];
  chokedCount: number;
  mistakesThisLevel: number;
  muted: boolean;
}

export interface LevelSummaryData {
  levelTitle: string;
  isFinalLevel: boolean;
  stars: number;
  levelScore: number;
  totalScore: number;
  highScore: number;
  timeBonus: number;
  mistakes: number;
  chokedCount: number;
  topicSentence: string;
  keptSentences: string[];
  conclusionSentence: string;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  highestLevelCompleted: number;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    phase: PlayPhase;
    score: number;
    lives: number;
    level: number;
    weedsRemaining: number;
    timeLeft: number;
    selectedPlotIndex: number | null;
    sharpShearsArmed: boolean;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectPlot(index: number): void;
  snipSelected(): void;
  chooseConclusion(index: number): void;
  nextLevel(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
