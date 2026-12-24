export type SpeakerId = 'barnaby' | 'pip';

export type PunctuationMark = '"' | ',' | '.' | '?' | '!';

export type SlotRole =
  | 'open_quote'
  | 'close_quote'
  | 'tag_comma'
  | 'inside_comma'
  | 'inside_period'
  | 'inside_question'
  | 'inside_exclamation'
  | 'end_period'
  | 'split_comma'
  | 'split_period';

export interface TextToken {
  kind: 'text';
  text: string;
  /** Keep no space before this token (e.g., after an opening quote or before punctuation). */
  tightLeft?: boolean;
  tightRight?: boolean;
}

export interface SlotToken {
  kind: 'slot';
  id: string;
  expected: PunctuationMark;
  role: SlotRole;
  /** Optional custom hint when this specific slot is wrong. */
  hint: string;
  /** Spacing hints for natural typesetting around the slot. */
  spaceBefore?: boolean;
  spaceAfter?: boolean;
}

export interface CapToken {
  kind: 'cap';
  id: string;
  lower: string;
  upper: string;
  expectedUpper: boolean;
  hint: string;
  spaceBefore?: boolean;
  spaceAfter?: boolean;
}

export type CueToken = TextToken | SlotToken | CapToken;

export interface DialogueCue {
  id: string;
  act: 1 | 2 | 3;
  actTitle: string;
  cueNumber: number;
  speaker: SpeakerId;
  speakerName: string;
  /** Raw spoken words shown in the stage speech bubble (without print punctuation). */
  spokenBubble: string;
  /** Final correctly punctuated print sentence shown when performed. */
  completedLine: string;
  /** Short director's prompt / tip shown subtly on the desk. */
  directorTip: string;
  /** Target rhythm time in seconds for the optional Spot-On Timing bonus. */
  parSeconds: number;
  tokens: CueToken[];
}

export type PuppetMood = 'idle' | 'talking' | 'happy' | 'confused';

export type GameScreen = 'title' | 'playing' | 'act_complete' | 'gameover';

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  stars: number;
  maxStars: number;
  act: number;
  cueIndex: number;
  totalCues: number;
  attemptsOnCue: number;
  streak: number;
  performing: boolean;
  muted: boolean;
  player: {
    activeSpeaker: SpeakerId;
    barnabyMood: PuppetMood;
    pipMood: PuppetMood;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  /** Test helper to jump to or complete a cue deterministically. */
  solveCurrentCue?(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
