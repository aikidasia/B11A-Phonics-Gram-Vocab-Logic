export type PartOfSpeech = 'noun' | 'verb' | 'adjective';

export type SketchId =
  | 'bark_tree'
  | 'bark_dog'
  | 'bark_shout'
  | 'spring_water'
  | 'spring_coil'
  | 'spring_season'
  | 'spring_leap'
  | 'bat_animal'
  | 'bat_club'
  | 'bat_swat'
  | 'bat_blink'
  | 'seal_wax_close'
  | 'seal_mammal'
  | 'seal_emblem'
  | 'seal_coat'
  | 'crane_stretch'
  | 'crane_bird'
  | 'crane_machine'
  | 'crane_hoist'
  | 'watch_guard'
  | 'watch_clock'
  | 'watch_observe'
  | 'watch_step'
  | 'scale_climb'
  | 'scale_fish'
  | 'scale_weigh'
  | 'scale_scrape'
  | 'current_river'
  | 'current_electric'
  | 'current_today'
  | 'current_map'
  | 'pitch_tent'
  | 'pitch_tar'
  | 'pitch_music'
  | 'pitch_throw'
  | 'pound_rain'
  | 'pound_weight'
  | 'pound_kennel'
  | 'pound_grind';

export interface DefinitionSense {
  senseNumber: number;
  definition: string;
  example: string;
  sketchId: SketchId;
  sketchCaption: string;
  isCorrect: boolean;
  wrongNote?: string;
}

export interface PosGroup {
  pos: PartOfSpeech;
  label: string;
  abbr: string;
  senses: DefinitionSense[];
}

export interface LexiconEntry {
  id: string;
  entryCode: string;
  dateLabel: string;
  location: string;
  headword: string;
  guideWords: string;
  pronunciation: string;
  sentenceBefore: string;
  targetWord: string;
  sentenceAfter: string;
  correctPos: PartOfSpeech;
  posGroups: PosGroup[];
  archivistFact: string;
}

export type GameScreen = 'title' | 'playing' | 'victory' | 'gameover';

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  maxLives: number;
  entryIndex: number;
  totalEntries: number;
  currentWord: string;
  activePos: PartOfSpeech;
  entrySolved: boolean;
  attempts: number;
  correctCount: number;
  streak: number;
  bestScore: number;
  muted: boolean;
  player: {
    x: number;
    y: number;
    rank: string;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectPos(pos: PartOfSpeech): void;
  selectSense(senseIndex: number): void;
  nextEntry(): void;
  startExpedition(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
