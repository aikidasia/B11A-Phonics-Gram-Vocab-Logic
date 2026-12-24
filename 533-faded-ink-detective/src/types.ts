export type ClueType = 'Definition' | 'Synonym' | 'Antonym' | 'Example';

export type OfficeUpgradeId =
  | 'brass_lamp'
  | 'inkwell_quill'
  | 'pocket_watch'
  | 'gilded_lens'
  | 'wax_seal';

export interface ClueOption {
  text: string;
  correct: boolean;
  eliminatedOnNarrow?: boolean;
}

export interface ClueItem {
  id: string;
  word: string;
  partOfSpeech: string;
  clueType: ClueType;
  /** Full paragraph text */
  paragraph: string;
  /** Exact faded target word substring (matched case-insensitively on token) */
  targetWord: string;
  /** Exact context-clue phrase substring in paragraph */
  cluePhrase: string;
  /** Short educational explanation shown on the definition card */
  explanation: string;
  /** 4 candidate meanings on the brass dial */
  options: ClueOption[];
  /** Index 0..15 into assets/sprites/evidence_icons_4x4.png (4x4 grid) */
  iconIndex: number;
}

export interface OfficeUpgrade {
  id: OfficeUpgradeId;
  name: string;
  description: string;
  spritePath: string;
}

export interface CaseFile {
  id: string;
  caseNumber: number;
  title: string;
  exhibitLabel: string;
  upgrade: OfficeUpgrade;
  clues: ClueItem[];
}

export type GameScreen = 'title' | 'playing' | 'gameover';
export type PlayPhase = 'highlight' | 'dial' | 'card' | 'case_complete' | 'smudged';

export interface SaveData {
  schemaVersion: number;
  score: number;
  highScore: number;
  unlockedWords: string[];
  completedCases: string[];
  unlockedUpgrades: OfficeUpgradeId[];
  currentCaseIndex: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  phase: PlayPhase;
  score: number;
  highScore: number;
  lives: number;
  energy: number;
  caseIndex: number;
  clueIndex: number;
  unlockedWordCount: number;
  completedCaseCount: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  debugHighlightCorrect(): void;
  debugPickCorrectDial(): void;
  debugTriggerWrong(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
