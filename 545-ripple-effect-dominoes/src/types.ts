export type LevelCategory = 'Science' | 'Story' | 'History';

export type IconId =
  | 'sun_ocean'
  | 'vapor'
  | 'clouds'
  | 'rain_garden'
  | 'timer'
  | 'cookies_oven'
  | 'smoke_alarm'
  | 'open_window'
  | 'flower'
  | 'bee'
  | 'pollen'
  | 'apple'
  | 'passing_cloud'
  | 'squirrel'
  | 'rain_hill'
  | 'wash_soil'
  | 'muddy_stream'
  | 'fish'
  | 'frog'
  | 'raincoat'
  | 'flood_road'
  | 'stuck_wagon'
  | 'flat_stones'
  | 'market_cart'
  | 'town_clock'
  | 'warm_bread'
  | 'marble_ramp'
  | 'lever'
  | 'watering_can'
  | 'water_seeds'
  | 'sprouts'
  | 'nap_cat'
  | 'street_bell';

export interface EventCardData {
  id: string;
  label: string;
  icon: IconId;
  isRedHerring?: boolean;
  /** Tailored explanation shown if this red herring is placed in the chain */
  redHerringReason?: string;
  /** Short causal connector phrase when linking cleanly to the next step */
  causesNext?: string;
}

export interface LevelData {
  id: number;
  title: string;
  category: LevelCategory;
  prompt: string;
  trigger: EventCardData;
  /** Ordered true causal chain after the trigger */
  solution: EventCardData[];
  /** Coincidence / red-herring cards that do NOT belong in the chain */
  redHerrings: EventCardData[];
  summary: string;
}

export interface ChainEvaluation {
  ok: boolean;
  /** Index of the slot (0-based in track slots, after trigger) where the chain stalled; -1 if ok */
  stallSlotIndex: number;
  stallTag: string;
  stallTitle: string;
  stallReason: string;
  /** Number of track slots that toppled cleanly before stalling */
  validSlotCount: number;
}

export interface SaveData {
  schemaVersion: number;
  completedLevels: number[];
  currentLevelIndex: number;
  totalClears: number;
}

export type GameScreen = 'title' | 'playing' | 'animating' | 'stalled' | 'victory';

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  levelIndex: number;
  levelId: number;
  levelTitle: string;
  completedLevels: number[];
  placedIds: (string | null)[];
  totalSlots: number;
  filledSlots: number;
  muted: boolean;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectLevel(index: number): void;
  placeTileInSlot(cardId: string, slotIndex: number): boolean;
  runChain(): void;
  resetTrack(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
