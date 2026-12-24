export type FoleySoundId =
  | 'crackle'
  | 'whoosh'
  | 'boing'
  | 'sizzle'
  | 'splash'
  | 'pop'
  | 'zap'
  | 'kaboom'
  | 'clang'
  | 'roar'
  | 'buzz';

export type BurstStyle = 'burst_yellow' | 'burst_magenta' | 'burst_cyan';

export type ActionMotion =
  | 'lightning'
  | 'fly'
  | 'bounce'
  | 'sizzle'
  | 'splash'
  | 'pop'
  | 'zap'
  | 'rocket'
  | 'wobble'
  | 'roar'
  | 'buzz'
  | 'cannonball';

export interface PanelDefinition {
  id: string;
  actionLabel: string;
  bgKey: string;
  spriteKey: string;
  motion: ActionMotion;
  foleyId: FoleySoundId;
  foleyText: string;
  burstStyle: BurstStyle;
  /** Target initial consonant letter (uppercase, e.g. 'C', 'W', 'B') */
  targetLetter: string;
  /** The 3 alliterative words in headline order */
  alliterationWords: [string, string, string];
  /** 2 non-alliterative distractor words with different starting sounds */
  distractorWords: [string, string];
}

export interface ComicIssue {
  id: string;
  number: number;
  title: string;
  tagline: string;
  accentColor: number;
  panels: [PanelDefinition, PanelDefinition, PanelDefinition];
  distractorBurst: {
    foleyId: FoleySoundId;
    foleyText: string;
    burstStyle: BurstStyle;
  };
}

export type GameScreen = 'title' | 'playing' | 'playback' | 'gameover';

export interface PanelRuntimeState {
  foleyMatched: boolean;
  placedWords: (string | null)[];
  energized: boolean;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    issueIndex: number;
    issueTitle: string;
    activePanelIndex: number;
    energizedCount: number;
    totalPanels: number;
    mistakes: number;
    muted: boolean;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectIssue(index: number): void;
  placeFoleyOnPanel(foleyId: FoleySoundId, panelIndex: number): boolean;
  placeWordOnActivePanel(word: string): boolean;
  triggerPlayback(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
