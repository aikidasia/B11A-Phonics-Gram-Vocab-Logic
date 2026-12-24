export type SoundCategory = 'digraph' | 'blend';

export type SoundCode = 'sh' | 'ch' | 'th' | 'wh' | 'bl' | 'cr' | 'st';

export interface SoundInfo {
  code: SoundCode;
  category: SoundCategory;
  phonemeText: string;      // e.g. "/sh/" or "/k/ + /r/"
  spokenHint: string;       // spoken via Web Speech API
  shortRule: string;        // e.g. "1 fused sound" or "2 blended sounds"
}

export interface WordPrompt {
  id: string;
  word: string;             // e.g. "ship"
  onset: SoundCode;         // e.g. "sh"
  rime: string;             // e.g. "ip"
  category: SoundCategory;
  iconKey: string;          // e.g. "icon_ship"
}

export interface Waypoint {
  x: number;
  y: number;
}

export interface RiverBranch {
  points: Waypoint[];
  width: number;
}

export interface BridgeGapDef {
  id: string;
  x: number;
  y: number;
  angle: number;            // radians, orientation of road crossing river
  wordId: string;
  pathIndex: number;        // index along cartPath where gap sits
  signOffsetX: number;      // offset for illustrated signpost medallion
  signOffsetY: number;
}

export interface DiscoveryDef {
  id: string;
  x: number;
  y: number;
  label: string;
}

export interface LevelConfig {
  id: number;
  name: string;
  subtitle: string;
  rivers: RiverBranch[];
  cartPath: Waypoint[];
  rivalPath: Waypoint[];
  gaps: BridgeGapDef[];
  distractors: SoundCode[];
  discoveries: DiscoveryDef[];
  trees: Array<{ x: number; y: number; scale: number }>;
  cartSpeed: number;        // world px/sec
  rivalSpeed: number;       // world px/sec
  currentSpeed: number;     // px/sec river tray drift
  showSocketHint: boolean;  // subtle abutment single vs twin groove hint
}

export type ScreenState = 'title' | 'playing' | 'level_complete' | 'gameover' | 'victory';

export interface GameStateSnapshot {
  screen: ScreenState;
  levelIndex: number;
  levelName: string;
  score: number;
  lives: number;
  starsEarned: number;
  totalStars: number;
  gapsFixed: number;
  gapsTotal: number;
  discoveriesFound: number;
  discoveriesTotal: number;
  mistakes: number;
  muted: boolean;
  player: {
    x: number;
    y: number;
    cartProgress: number;
    rivalProgress: number;
  };
}

export interface SaveData {
  bestScore: number;
  starsByLevel: number[];
  unlockedLevel: number;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  startLevel(index: number): void;
  placeTile(gapIndex: number, sound: SoundCode): boolean;
  collectDiscovery(index: number): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
