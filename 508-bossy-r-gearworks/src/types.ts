export type GateId = 'ar' | 'or' | 'er_ir_ur';

export type VowelTeam = 'ar' | 'or' | 'er' | 'ir' | 'ur';

export type GameScreen = 'title' | 'playing' | 'gameover';

export type CartPhase =
  | 'idle'
  | 'spawning'
  | 'conveyor'
  | 'branching'
  | 'tile_lock'
  | 'celebrating'
  | 'bouncing'
  | 'round_complete';

export interface WordItem {
  id: string;
  word: string;
  prefix: string;
  suffix: string;
  vowel: VowelTeam;
  gate: GateId;
  hint: string;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  round: number;
  gearsLocked: number;
  gearsTarget: number;
  selectedGate: GateId;
  phase: CartPhase;
  activeWord: string | null;
  activeVowel: VowelTeam | null;
  activeGate: GateId | null;
  accuracy: number;
  player: {
    x: number;
    y: number;
    selectedGate: GateId;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectGate(gate: GateId): void;
  pickSubVowel(vowel: 'er' | 'ir' | 'ur'): void;
  replayWord(): void;
  startGame(): void;
  nextRound(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
