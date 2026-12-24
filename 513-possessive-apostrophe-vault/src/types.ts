export type PossessiveCategory = 'singular' | 'plural-regular' | 'plural-irregular';

export type ApostrophePosition = 'before' | 'after';

export type GameScreen = 'title' | 'playing' | 'gameover';

export interface SpriteBounds {
  w: number;
  h: number;
  /** Opaque bounding box [x0, y0, x1, y1] in source texture pixels */
  bbox: [number, number, number, number];
}

export interface RoundData {
  id: number;
  ownerSprite: string;
  ownerCount: number;
  /** Label shown on the owner count badge, e.g. "1 CAT", "3 CATS", "2 GEESE" */
  ownerCountLabel: string;
  /** Noun stem before the trailing 's', e.g. "cat", "dog", "children", "geese", "mice", "curator" */
  baseBeforeS: string;
  /** Correct apostrophe slot: 'before' -> stem's, 'after' -> stems' */
  correctPosition: ApostrophePosition;
  /** Initial slider position when the round begins (intentionally varied so player must think) */
  initialPosition: ApostrophePosition;
  category: PossessiveCategory;
  artifactSprite: string;
  /** Display name of the lost artifact, e.g. "umbrella" */
  artifactName: string;
  /** Short uppercase plaque name, e.g. "UMBRELLA" */
  artifactPlaque: string;
  /** Gentle grade-appropriate hint shown if the player picks the wrong slot */
  wrongHint: string;
  /** Brief affirming rule note shown when stamped CATALOGED */
  successNote: string;
}

export interface VaultGameState {
  screen: GameScreen;
  score: number;
  lives: number;
  roundIndex: number;
  totalRounds: number;
  currentPosition: ApostrophePosition;
  firstTryCount: number;
  attemptsOnRound: number;
  roundSolved: boolean;
  muted: boolean;
  player: {
    x: number;
    y: number;
    position: ApostrophePosition;
  };
}

export interface GameHandle {
  state: VaultGameState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  setPosition(pos: ApostrophePosition): void;
  submitAttempt(): void;
  restartGame(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
