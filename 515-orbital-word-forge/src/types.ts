export type GameScreen = 'title' | 'playing' | 'gameover';

export type StageType = 'prefix' | 'suffix';

export interface OrbitMilestone {
  id: number;
  name: string;
  tierLabel: string;
  altitudeKm: number;
  minLaunches: number;
  skyTint: number;
  accentColor: string;
}

export interface MissionBrief {
  id: string;
  milestoneId: number;
  gradeLabel: string;
  brief: string;
  root: string;
  rootMeaning: string;
  targetPrefix: string | null;
  targetSuffix: string | null;
  targetWord: string;
  prefixOptions: string[];
  suffixOptions: string[];
  hint: string;
  /** Optional known valid distractor assemblies for accurate live meaning readouts */
  knownCombos?: Record<string, { word: string; meaning: string }>;
}

export interface AssemblyEvaluation {
  formula: string;
  assembledWord: string;
  liveMeaning: string;
  isValidWord: boolean;
  isExactMatch: boolean;
  status: 'empty' | 'partial' | 'valid_other' | 'invalid' | 'match';
}

export interface SavedProgress {
  schemaVersion: number;
  highScore: number;
  bestStreak: number;
  totalLaunches: number;
  highestMilestone: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  highScore: number;
  lives: number;
  streak: number;
  fuelCells: number;
  launchesCompleted: number;
  milestoneIndex: number;
  milestoneName: string;
  missionIndex: number;
  missionBrief: string;
  rootWord: string;
  mountedPrefix: string | null;
  mountedSuffix: string | null;
  assembledWord: string;
  windLevel: number;
  windStabilizedSec: number;
  muted: boolean;
  player: {
    x: number;
    y: number;
    launching: boolean;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  snapAffix(type: StageType, value: string | null): void;
  ignite(): void;
  useFuelBoost(): void;
  triggerWindGust(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
