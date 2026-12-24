export type ScreenState = 'title' | 'select' | 'playing' | 'approved' | 'timeout';

export type EvidenceKind = 'dialogue' | 'action';

export type LetterGrade = 'S' | 'A' | 'B';

export interface TraitBadgeDef {
  id: string;
  label: string;
  tagline: string;
  color: string;
}

export interface EvidenceCardDef {
  id: string;
  kind: EvidenceKind;
  text: string;
  /** Matches a TraitBadgeDef.id, or null if this card is a distractor/red herring. */
  matchesTraitId: string | null;
  /** Brief G3-G5 coaching explanation shown on mismatch or lock-in. */
  hint: string;
}

export interface CharacterFileDef {
  id: string;
  fileNumber: number;
  name: string;
  roleTitle: string;
  storyTitle: string;
  synopsis: string;
  portraitPath: string;
  difficultyLabel: string;
  timeLimitSec: number;
  traits: TraitBadgeDef[];
  evidence: EvidenceCardDef[];
}

export interface FileRecord {
  completed: boolean;
  bestStars: number;
  bestGrade: LetterGrade | null;
  bestScore: number;
}

export interface SaveData {
  schemaVersion: number;
  unlockedCount: number;
  records: Record<string, FileRecord>;
  muted: boolean;
}

export interface ActiveRoundResult {
  fileId: string;
  score: number;
  stars: number;
  grade: LetterGrade;
  mistakes: number;
  timeRemaining: number;
  unlockedNext: boolean;
}

export interface PublicGameState {
  screen: 'title' | 'playing' | 'gameover';
  uiScreen: ScreenState;
  score: number;
  lives: number;
  player: {
    fileIndex: number;
    fileName: string;
    pinnedCount: number;
    totalTraits: number;
    timeRemaining: number;
    mistakes: number;
  };
  unlockedCount: number;
  muted: boolean;
}

export interface GameHandle {
  state: PublicGameState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(fileIndex?: number): void;
  openFileSelect(): void;
  pinEvidence(cardId: string, traitId: string): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
