export type RoofKind = 'correct' | 'broad' | 'narrow';

export interface RoofOption {
  id: string;
  text: string;
  kind: RoofKind;
  feedback: string;
}

export interface PillarOption {
  id: string;
  text: string;
  shortLabel: string;
  isSupporting: boolean;
  feedback: string;
}

export interface BlueprintLevel {
  id: number;
  code: string;
  gradeTag: string;
  title: string;
  passage: string;
  requiredPillars: number;
  hintRoof: string;
  hintPillars: string;
  roofs: RoofOption[];
  pillars: PillarOption[];
}

export type ScreenMode = 'title' | 'playing' | 'victory';
export type TestPhase = 'idle' | 'testing' | 'failed' | 'passed';

export interface FailureDetail {
  roofIssue?: {
    kind: 'missing' | 'broad' | 'narrow';
    message: string;
  };
  pillarIssues: Array<{
    slotIndex: number;
    pillarId: string;
    message: string;
  }>;
  missingPillars: number;
  summary: string;
}

export interface GameSnapshot {
  screen: ScreenMode;
  levelIndex: number;
  totalLevels: number;
  score: number;
  lives: number;
  selectedRoofId: string | null;
  placedPillarIds: Array<string | null>;
  testPhase: TestPhase;
  failCountOnLevel: number;
  completedLevels: number[];
  muted: boolean;
  player: {
    x: number;
    y: number;
    level: number;
    blueprintCode: string;
  };
}

export interface GameHandle {
  state: GameSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectRoof(roofId: string): void;
  placePillar(pillarId: string, slotIndex?: number): void;
  removePillar(slotIndex: number): void;
  runLoadTest(): void;
  nextLevel(): void;
  goToLevel(index: number): void;
  restartGame(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
