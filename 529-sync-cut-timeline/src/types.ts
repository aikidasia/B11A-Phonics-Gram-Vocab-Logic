export type AspectType = 'progressive' | 'perfect';
export type TimeFrame = 'past' | 'present' | 'future';
export type GameScreen = 'title' | 'playing' | 'gameover';

export interface VerbChoice {
  id: string;
  auxiliary: string;
  participle: string;
  label: string;
  isCorrect: boolean;
  tenseTag: string;
}

export interface ReelData {
  id: number;
  code: string;
  documentaryTitle: string;
  aspect: AspectType;
  timeFrame: TimeFrame;
  tenseLabel: string;
  storyboardPath: string;
  beforeBlank: string;
  afterBlank: string;
  actionLabel: string;
  referenceLabel: string;
  referenceIsNow?: boolean;
  /** Normalized 0..1 positions on the timeline (0.50 = NOW) */
  timeline: {
    /** For progressive: ribbon start..end. For perfect: completed action span/checkpoint position */
    actionStart: number;
    actionEnd: number;
    /** Exact checkpoint pin position (used for perfect aspect) */
    checkpointPos: number;
    /** Anchor event position on the timeline */
    referencePos: number;
  };
  choices: VerbChoice[];
  geometryHint: string;
  successNote: string;
}

export interface ReelResult {
  reelId: number;
  tenseLabel: string;
  aspect: AspectType;
  attempts: number;
  pointsEarned: number;
  firstTry: boolean;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  bestScore: number;
  streak: number;
  bestStreak: number;
  lives: number;
  reelIndex: number;
  totalReels: number;
  locked: boolean;
  attemptsOnReel: number;
  muted: boolean;
  player: {
    playhead: number;
    selectedChoice: string | null;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectChoice(index: number): void;
  nextReel(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
