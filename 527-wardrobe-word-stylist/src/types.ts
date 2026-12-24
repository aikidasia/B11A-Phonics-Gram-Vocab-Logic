export type AdjCategory =
  | 'opinion'
  | 'size'
  | 'age'
  | 'shape'
  | 'color'
  | 'origin'
  | 'material';

export const CATEGORY_ORDER: readonly AdjCategory[] = [
  'opinion',
  'size',
  'age',
  'shape',
  'color',
  'origin',
  'material',
] as const;

export interface CategoryMeta {
  key: AdjCategory;
  label: string;
  shortLabel: string;
  rank: number;
  colorHex: string;
  colorNum: number;
  example: string;
  tip: string;
}

export const CATEGORY_META: Record<AdjCategory, CategoryMeta> = {
  opinion: {
    key: 'opinion',
    label: 'Opinion',
    shortLabel: 'OPIN',
    rank: 0,
    colorHex: '#d95b70',
    colorNum: 0xd95b70,
    example: 'lovely, dazzling',
    tip: 'What you think about it comes FIRST!',
  },
  size: {
    key: 'size',
    label: 'Size',
    shortLabel: 'SIZE',
    rank: 1,
    colorHex: '#d98a2b',
    colorNum: 0xd98a2b,
    example: 'tiny, enormous',
    tip: 'How big or small it is follows Opinion.',
  },
  age: {
    key: 'age',
    label: 'Age',
    shortLabel: 'AGE',
    rank: 2,
    colorHex: '#6c9c43',
    colorNum: 0x6c9c43,
    example: 'old, ancient, new',
    tip: 'How old it is goes right after Size.',
  },
  shape: {
    key: 'shape',
    label: 'Shape',
    shortLabel: 'SHAPE',
    rank: 3,
    colorHex: '#2f8f96',
    colorNum: 0x2f8f96,
    example: 'round, wide, pointed',
    tip: 'Its outline or shape sits between Age and Color.',
  },
  color: {
    key: 'color',
    label: 'Color',
    shortLabel: 'COLOR',
    rank: 4,
    colorHex: '#4373c9',
    colorNum: 0x4373c9,
    example: 'blue, crimson, golden',
    tip: 'Color comes after Shape and before Origin.',
  },
  origin: {
    key: 'origin',
    label: 'Origin',
    shortLabel: 'ORIG',
    rank: 5,
    colorHex: '#8654b8',
    colorNum: 0x8654b8,
    example: 'French, Italian, royal',
    tip: 'Where it comes from sits right before Material.',
  },
  material: {
    key: 'material',
    label: 'Material',
    shortLabel: 'MATL',
    rank: 6,
    colorHex: '#b85c38',
    colorNum: 0xb85c38,
    example: 'velvet, silk, wooden',
    tip: 'What it is made of ALWAYS hugs the noun!',
  },
};

export interface AdjectiveItem {
  word: string;
  category: AdjCategory;
}

export type CostumeSpriteKey =
  | 'costume_hat'
  | 'costume_cloak'
  | 'costume_gown'
  | 'costume_boots'
  | 'costume_mask'
  | 'costume_satchel'
  | 'costume_vest';

export interface CostumePuzzle {
  id: string;
  determiner: string; // 'a', 'an', 'the', 'two', 'a pair of'
  noun: string;
  spriteKey: CostumeSpriteKey;
  tintColor: number;
  sizeScale: number;
  adjectives: AdjectiveItem[]; // Stored in canonical Royal Order; scrambled at runtime
  scriptTitle: string;
  scriptClue: string;
  applauseLine: string;
}

export interface ShowDefinition {
  id: string;
  index: number;
  title: string;
  subtitle: string;
  costumes: CostumePuzzle[];
}

export interface CompletedCostumeRecord {
  puzzle: CostumePuzzle;
  phrase: string;
  firstTry: boolean;
  attempts: number;
  hintsUsed: number;
  pointsEarned: number;
}

export interface ShowRunResult {
  showIndex: number;
  showTitle: string;
  records: CompletedCostumeRecord[];
  totalScore: number;
  firstTryCount: number;
  totalHintsUsed: number;
  stars: 1 | 2 | 3;
}

export interface WardrobeSaveData {
  schemaVersion: number;
  highScore: number;
  bestStarsByShow: Record<string, number>;
  showsCompleted: number;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  lives: number;
  showIndex: number;
  costumeIndex: number;
  totalCostumes: number;
  costumeSolved: boolean;
  hintsUsed: number;
  firstTryCount: number;
  stars: number;
  player: {
    placedWords: (string | null)[];
    targetOrder: string[];
    noun: string;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startShow?(showIndex?: number): void;
  solveCurrentCostume?(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
