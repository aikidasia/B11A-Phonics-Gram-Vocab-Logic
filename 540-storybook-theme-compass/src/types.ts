export type RingType = 'topic' | 'summary' | 'theme';

export type GameScreen = 'title' | 'playing' | 'gameover';

export interface StatementCard {
  id: string;
  text: string;
  ring: RingType;
  /** Specific hint shown if placed in the wrong ring */
  hints: {
    topic?: string;
    summary?: string;
    theme?: string;
  };
}

export interface TrinketInfo {
  id: string;
  name: string;
  subtitle: string;
  spritePath: string;
}

export interface FableData {
  id: string;
  numeral: string;
  title: string;
  story: string;
  cards: StatementCard[];
  trinket: TrinketInfo;
}

export interface SaveData {
  schemaVersion: number;
  currentFableIndex: number;
  completedFableIds: string[];
  earnedTrinketIds: string[];
  score: number;
  perfectCalibrations: number;
  totalAttempts: number;
  correctPlacements: number;
}

export interface PlacedCardRecord {
  card: StatementCard;
  ring: RingType;
  placedAt: number;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    fableIndex: number;
    fableId: string;
    fableComplete: boolean;
    remainingCards: number;
    placedCount: number;
    earnedTrinkets: string[];
    selectedCardId: string | null;
    muted: boolean;
    player: {
      x: number;
      y: number;
    };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startNewGame(): void;
  placeCard?(cardId: string, ring: RingType): boolean;
  nextFable?(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
