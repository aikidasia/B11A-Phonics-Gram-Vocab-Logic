export type AthleteId = 'cheetah' | 'frog' | 'bear' | 'peacock';

export type ChoiceKind =
  | 'correct'
  | 'double_comparative'
  | 'wrong_group_size'
  | 'wrong_form';

export interface RibbonChoice {
  id: string;
  label: string;
  kind: ChoiceKind;
  explanation: string;
}

export interface RoundSpec {
  id: string;
  baseWord: string;
  partOfSpeech: 'adjective' | 'adverb';
  syllables: number;
  syllableDisplay: string;
  isIrregular?: boolean;
  isBonus?: boolean;
  groupSize: 2 | 3;
  athletes: AthleteId[];
  winnerName: string;
  sentenceBefore: string;
  sentenceAfter: string;
  ruleSummary: string;
  choices: RibbonChoice[];
}

export type GameScreen = 'title' | 'playing' | 'gameover';

export interface GameSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  roundIndex: number;
  totalRounds: number;
  streak: number;
  bestStreak: number;
  multiplier: number;
  trophyCharge: number;
  bonusRoundsCleared: number;
  correctCount: number;
  attemptCount: number;
  isBonusRound: boolean;
  roundResolved: boolean;
  currentWord: string;
  player: {
    streak: number;
    multiplier: number;
    score: number;
  };
}

export interface GameHandle {
  state: GameSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  awardRibbon(choiceIndex: number): void;
  nextRound(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
