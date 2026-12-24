export interface ComicPanel {
  id: string;
  orderIndex: number; // 0-based chronological index
  image: string;
  caption: string;
  actionPop: string;
  orderHint: string; // friendly hint if placed in wrong slot
}

export interface TransitionOption {
  word: string;
  isCorrect: boolean;
  feedback: string; // shown on weld (if correct) or clash (if wrong)
}

export interface BridgeSpec {
  gapIndex: number; // connects slot gapIndex -> gapIndex + 1
  options: TransitionOption[];
}

export interface PlotTwistSpec {
  title: string;
  introText: string;
  replaceSlotIndex: number; // which 0-based slot gets swapped with the twist panel
  twistPanel: ComicPanel;
  /** Bridges whose options/correct answer update when the twist is active */
  updatedBridges: BridgeSpec[];
}

export interface StoryDefinition {
  id: string;
  shortLabel: string;
  title: string;
  gradeTag: string;
  panels: ComicPanel[];
  bridges: BridgeSpec[];
  plotTwist: PlotTwistSpec;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  completedStories: string[];
  completedTwists: string[];
  lastStoryIndex: number;
}

export interface GameDebugState {
  screen: 'title' | 'playing' | 'playback' | 'gameover';
  score: number;
  lives: number;
  storyIndex: number;
  storyId: string;
  storyTitle: string;
  twistActive: boolean;
  panelsCorrect: number;
  totalPanels: number;
  bridgesWelded: number;
  totalBridges: number;
  solved: boolean;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameDebugState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectStory(index: number): void;
  solveCurrent(): void;
  triggerTwist(): void;
  openPlayback(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
