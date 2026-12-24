export type StationId =
  | 'exposition'
  | 'rising'
  | 'climax'
  | 'falling'
  | 'resolution';

export interface StationMeta {
  index: number;
  id: StationId;
  label: string;
  shortLabel: string;
  elevationLabel: string;
  tensionPct: number;
  /** Normalized X across the mountain stage (0..1) */
  nx: number;
  /** Normalized Y within the mountain stage (0 = top, 1 = bottom) */
  ny: number;
}

export type CelEffectType = 'sparkles' | 'wind' | 'starlight' | 'flour' | 'waves';

export interface StoryBeat {
  id: string;
  stationIndex: number;
  title: string;
  shortCaption: string;
  filmCaption: string;
  imageKey: string;
  imagePath: string;
  clue: string;
  wrongHint: string;
  celEffect: CelEffectType;
  isDirectorsCut?: boolean;
}

export interface DirectorsCutBeat extends StoryBeat {
  replacesStationIndex: number;
  unlockBlurb: string;
}

export interface StoryData {
  id: string;
  shortName: string;
  title: string;
  subtitle: string;
  accentColor: number;
  beats: [StoryBeat, StoryBeat, StoryBeat, StoryBeat, StoryBeat];
  directorsCut: DirectorsCutBeat;
}

export interface SaveData {
  schemaVersion: number;
  completedStoryIds: string[];
  unlockedDirectorsCuts: string[];
  watchedDirectorsCuts: string[];
  totalScore: number;
  lastStoryIndex: number;
}

export type GameScreen = 'title' | 'playing' | 'cinema' | 'complete' | 'gameover';

export interface GameHandleState {
  screen: GameScreen;
  score: number;
  lives: number;
  storyIndex: number;
  storyId: string;
  placedCount: number;
  mistakes: number;
  directorsCutActive: boolean;
  directorsCutUnlocked: boolean;
  cinemaBeatIndex: number;
  player: {
    selectedCardId: string | null;
    completedStories: number;
  };
}

export interface GameHandle {
  state: GameHandleState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startStory(index: number): void;
  placeCardAtStation(cardId: string, stationIndex: number): boolean;
  triggerClue(): string;
  toggleDirectorsCut(): boolean;
  startMiniFilm(useDirectorsCut?: boolean): void;
  skipCinema(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
