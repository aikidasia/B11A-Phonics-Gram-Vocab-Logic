export type GameScreen = 'title' | 'playing' | 'gameover';

export type BeamKind =
  | 'complete'
  | 'fragment_subject'
  | 'fragment_predicate'
  | 'runon';

export type PlateRole = 'subject' | 'predicate' | 'split';

export interface RepairPlate {
  id: string;
  text: string;
  role: PlateRole;
  isCorrect: boolean;
  /** Optional hint shown if player drops a wrong plate */
  wrongReason?: string;
}

export interface SentencePrompt {
  id: string;
  kind: BeamKind;
  /** For complete or fragment_predicate: left subject text. For runon: first clause. */
  leftText: string;
  /** For complete or fragment_subject: right predicate text. For runon: second clause. */
  rightText: string;
  /** Candidate plates shown in tray for this beam */
  plates: RepairPlate[];
  /** Diagnostic label on failure */
  failureSummary: string;
}

export interface ActiveBeam {
  index: number; // 0 for normal, 0 or 1 for oversized heavy truck
  prompt: SentencePrompt;
  repaired: boolean;
  /** Applied plate text once repaired */
  appliedText?: string;
  /** Whether player clicked CLEAR speed boost on a complete sentence */
  approved?: boolean;
  /** Whether this beam already failed under the truck */
  failed?: boolean;
}

export interface TruckWave {
  waveNumber: number; // 1..TOTAL_WAVES
  isHeavy: boolean;
  beams: ActiveBeam[];
  /** 0 = left cliff approach, 0.5 = center span, 1.0 = cleared right cliff */
  progress: number;
  /** Base speed in progress-units per second */
  baseSpeed: number;
  /** Whether the truck is currently accelerating across after all beams repaired */
  boosting: boolean;
  /** Whether this wave has already triggered failure */
  failed: boolean;
}

export type GaugeStatus = 'safe' | 'caution' | 'danger';

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  maxLives: number;
  wave: number;
  totalWaves: number;
  isHeavyWave: boolean;
  gauge: GaugeStatus;
  beamsFixed: number;
  attempts: number;
  correctActions: number;
  streak: number;
  victory: boolean;
  player: {
    activeBeamIndex: number;
    truckProgress: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  restart(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
