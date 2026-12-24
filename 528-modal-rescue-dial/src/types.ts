export type ModalId =
  | 'might'
  | 'may'
  | 'could'
  | 'can'
  | 'should'
  | 'would'
  | 'will'
  | 'must';

export type DistrictId =
  | 'oak_bridge'
  | 'pine_park'
  | 'harbor_pier'
  | 'civic_shelter'
  | 'market_square';

export type HazardVisual =
  | 'flood'
  | 'rain'
  | 'wind'
  | 'shelter'
  | 'traffic'
  | 'fog';

export interface ModalDef {
  id: ModalId;
  index: number;
  label: string;
  shortTag: string;
  meaning: string;
  color: string;
  hex: number;
}

export interface DistrictDef {
  id: DistrictId;
  name: string;
  /** Normalized 0..1 coordinates on town_map.png */
  nx: number;
  ny: number;
}

export interface Scenario {
  id: string;
  district: DistrictId;
  category: 'WEATHER' | 'TRAFFIC' | 'SAFETY' | 'SHELTER' | 'UTILITY';
  clueTag: string;
  briefing: string;
  templateBefore: string;
  templateAfter: string;
  targetModal: ModalId;
  hazardVisual: HazardVisual;
  explanation: string;
}

export type OutcomeKind = 'exact' | 'over' | 'under';

export interface DispatchRecord {
  scenario: Scenario;
  chosenModal: ModalId;
  outcome: OutcomeKind;
  diff: number;
}

export interface ShiftStats {
  score: number;
  bestScore: number;
  streak: number;
  bestStreak: number;
  panic: number;
  safety: number;
  currentIndex: number;
  totalDispatches: number;
  exactCount: number;
  overCount: number;
  underCount: number;
  records: DispatchRecord[];
}

export type GameScreen = 'title' | 'playing' | 'gameover';

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  bestScore: number;
  lives: number;
  panic: number;
  safety: number;
  streak: number;
  dispatchIndex: number;
  totalDispatches: number;
  selectedModal: ModalId;
  selectedIndex: number;
  targetModal: ModalId | null;
  activeDistrict: DistrictId | null;
  won: boolean;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startShift(): void;
  setModalIndex(index: number): void;
  transmit(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
