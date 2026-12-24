export type PropId = 'cat' | 'key' | 'yarn' | 'teacup' | 'musicbox';

export type PrepositionId =
  | 'on'
  | 'under'
  | 'inside'
  | 'between'
  | 'beside'
  | 'behind'
  | 'in_front_of'
  | 'across';

export type LandmarkId =
  | 'oak_table'
  | 'twin_lamps'
  | 'bookshelf'
  | 'cushion'
  | 'wooden_bridge'
  | 'treasure_chest';

export interface Vec3 {
  x: number;
  y: number;
  z: number;
}

export interface LandmarkInstance {
  id: LandmarkId;
  position: Vec3;
  rotationY?: number;
}

export interface SpatialGoal {
  propId: PropId;
  prep: PrepositionId;
  landmark: LandmarkId;
}

export interface LevelConfig {
  id: number;
  title: string;
  timeOfDay: number; // 0 = sunny afternoon, 0.5 = golden hour, 1 = starry evening
  promptHtml: string;
  props: PropId[];
  landmarks: LandmarkInstance[];
  prepositions: PrepositionId[];
  initialPositions: Partial<Record<PropId, Vec3>>;
  goals: SpatialGoal[];
  successNote: string;
}

export interface PropState {
  propId: PropId;
  prep: PrepositionId | null;
  landmark: LandmarkId | null;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  lives: number;
  levelIndex: number;
  levelCount: number;
  timeOfDay: number;
  selectedProp: PropId;
  placements: Record<string, { prep: string | null; landmark: string | null }>;
  player: { x: number; y: number; z: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectProp(propId: PropId): void;
  placeProp(propId: PropId, prep: PrepositionId, landmark: LandmarkId): void;
  runComfortTest(): boolean;
  nextLevel(): void;
  setTimeOfDay(val: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
