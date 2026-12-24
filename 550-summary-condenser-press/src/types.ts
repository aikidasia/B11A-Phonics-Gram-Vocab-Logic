export type ClauseCategory = 'core' | 'opinion' | 'trivia';

export type CoreBeat = 'who_wanted' | 'but' | 'so_then';

export interface CandidateClause {
  id: string;
  text: string;
  category: ClauseCategory;
  beat?: CoreBeat;
  feedbackHint: string;
}

export interface PassageLevel {
  id: string;
  editionNumber: number;
  title: string;
  passage: string;
  targetMaxWords: number;
  clauses: CandidateClause[];
}

export type GameScreen = 'title' | 'playing' | 'locked' | 'out_of_ink' | 'gameover';

export interface GaugeEvaluation {
  selectedCount: number;
  coreCount: number;
  opinionCount: number;
  triviaCount: number;
  wordCount: number;
  targetMaxWords: number;
  completeness: number; // 0..100
  conciseness: number; // 0..100
  needleAngleDeg: number; // -55..+55 (0 is dead center green)
  beamTiltDeg: number; // -16..+16
  inGreenZone: boolean;
  statusTone: 'neutral' | 'amber' | 'bias' | 'green';
  statusLabel: string;
  hintText: string;
}

export interface SmudgeEntity {
  id: number;
  x: number; // viewport % (12..88)
  y: number; // viewport % (18..82)
  vx: number; // % per sec
  vy: number; // % per sec
  rot: number;
  vrot: number;
  el: HTMLDivElement;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  ink: number;
  levelIndex: number;
  totalLevels: number;
  selectedClauseIds: string[];
  smudgesCleared: number;
  activeSmudges: number;
  inGreenZone: boolean;
  player: {
    x: number;
    y: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  toggleClause(clauseId: string): void;
  flickAllSmudges(): number;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
