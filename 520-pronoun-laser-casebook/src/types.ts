export type NeonColorKey = 'cyan' | 'magenta' | 'lime' | 'gold';

export interface NeonPalette {
  stroke: string;
  glow: string;
  bg: string;
  border: string;
  text: string;
}

export const NEON_PALETTES: Record<NeonColorKey, NeonPalette> = {
  cyan: {
    stroke: '#22f2ff',
    glow: 'rgba(34, 242, 255, 0.75)',
    bg: 'rgba(14, 116, 144, 0.16)',
    border: '#0891b2',
    text: '#0c4a6e',
  },
  magenta: {
    stroke: '#ff3df0',
    glow: 'rgba(255, 61, 240, 0.72)',
    bg: 'rgba(192, 38, 211, 0.14)',
    border: '#c026d3',
    text: '#701a75',
  },
  lime: {
    stroke: '#38f986',
    glow: 'rgba(56, 249, 134, 0.72)',
    bg: 'rgba(21, 128, 61, 0.14)',
    border: '#16a34a',
    text: '#14532d',
  },
  gold: {
    stroke: '#ffbe2e',
    glow: 'rgba(255, 190, 46, 0.75)',
    bg: 'rgba(217, 119, 6, 0.16)',
    border: '#d97706',
    text: '#78350f',
  },
};

export interface RewriteOption {
  id: string;
  text: string;
  isCorrect: boolean;
  feedback: string;
  repairedSentence: string;
}

export interface AmbiguousData {
  prompt: string;
  competingNounIds: [string, string];
  options: RewriteOption[];
}

export type Token =
  | {
      kind: 'text';
      text: string;
    }
  | {
      kind: 'noun';
      id: string;
      text: string;
      number: 'singular' | 'plural';
    }
  | {
      kind: 'pronoun';
      id: string;
      text: string;
      number: 'singular' | 'plural';
      color: NeonColorKey;
      targetNounId?: string;
      clueTip?: string;
      ambiguous?: AmbiguousData;
    };

export interface SentenceCard {
  id: string;
  tag: string;
  tokens: Token[];
}

export interface CaseFile {
  id: number;
  code: string;
  title: string;
  skill: string;
  difficulty: 1 | 2 | 3;
  brief: string;
  timeLimit: number | null;
  scrambleInterval: number | null;
  sentences: SentenceCard[];
}

export interface LockedLink {
  pronounId: string;
  nounId: string;
  color: NeonColorKey;
  createdAt: number;
}

export interface SnapBackEffect {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  startTime: number;
  duration: number;
}

export interface SaveProgress {
  schemaVersion: number;
  highScore: number;
  bestStreak: number;
  casesSolved: number;
  highestUnlockedCase: number;
}

export type GameScreen = 'title' | 'playing' | 'case_clear' | 'gameover' | 'victory';

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  highScore: number;
  streak: number;
  lives: number;
  caseIndex: number;
  totalCases: number;
  caseCode: string;
  linkedCount: number;
  totalTargets: number;
  repairedCount: number;
  totalAmbiguous: number;
  timeRemaining: number | null;
  activeModal: string | null;
  player: {
    selectedPinId: string | null;
    dragging: boolean;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startCase(index: number): void;
  solveCurrentCase(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
