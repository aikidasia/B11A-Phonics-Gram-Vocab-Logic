import { DecidingInfo, ShelfBayDef, WaveDef } from './types';

export const WAVES: WaveDef[] = [
  {
    waveNumber: 1,
    title: 'Morning Returns',
    skillLabel: '1st & 2nd Letters',
    targetBooks: 6,
    baseSpeed: 0.052,
    spawnInterval: 4.4,
    breezeEnabled: false,
    bays: [
      {
        leftGuide: 'ACORN',
        rightGuide: 'APRON',
        words: ['ALMOND', 'ANCHOR', 'ANGEL', 'ANTLER', 'APPLE'],
      },
      {
        leftGuide: 'BAKER',
        rightGuide: 'BRICK',
        words: ['BEACH', 'BARN', 'BENCH', 'BLOOM', 'BREAD'],
      },
      {
        leftGuide: 'CABIN',
        rightGuide: 'CROWN',
        words: ['CAMEL', 'CEDAR', 'CHALK', 'CLOVER', 'CORAL'],
      },
    ],
  },
  {
    waveNumber: 2,
    title: 'Sunlit S-Shelves',
    skillLabel: '2nd Letter Ties',
    targetBooks: 7,
    baseSpeed: 0.058,
    spawnInterval: 4.1,
    breezeEnabled: true,
    bays: [
      {
        leftGuide: 'SAIL',
        rightGuide: 'SEED',
        words: ['SALAD', 'SAND', 'SCARF', 'SCOUT', 'SEAL'],
      },
      {
        leftGuide: 'SHADE',
        rightGuide: 'SKIRT',
        words: ['SHARK', 'SHELL', 'SHIRT', 'SILVER', 'SKATE'],
      },
      {
        leftGuide: 'SLATE',
        rightGuide: 'SPARK',
        words: ['SLEEP', 'SLICE', 'SMILE', 'SNAIL', 'SNOW'],
      },
    ],
  },
  {
    waveNumber: 3,
    title: 'Catalog of C-A',
    skillLabel: '3rd Letter Ties',
    targetBooks: 8,
    baseSpeed: 0.062,
    spawnInterval: 3.9,
    breezeEnabled: true,
    bays: [
      {
        leftGuide: 'CABIN',
        rightGuide: 'CAMEL',
        words: ['CABLE', 'CACTUS', 'CAGE', 'CAKE', 'CALF'],
      },
      {
        leftGuide: 'CAMP',
        rightGuide: 'CAPE',
        words: ['CANAL', 'CANDY', 'CANOE', 'CANVAS', 'CANYON'],
      },
      {
        leftGuide: 'CARD',
        rightGuide: 'CART',
        words: ['CARE', 'CARGO', 'CAROL', 'CARP', 'CARROT'],
      },
      {
        leftGuide: 'CASE',
        rightGuide: 'CAVE',
        words: ['CASH', 'CAST', 'CASTLE', 'CAT', 'CATCH'],
      },
    ],
  },
  {
    waveNumber: 4,
    title: 'Starlight Stacks',
    skillLabel: '3rd & 4th Letters',
    targetBooks: 8,
    baseSpeed: 0.067,
    spawnInterval: 3.7,
    breezeEnabled: true,
    bays: [
      {
        leftGuide: 'STACK',
        rightGuide: 'STAMP',
        words: ['STAFF', 'STAGE', 'STAIN', 'STAIR', 'STALK'],
      },
      {
        leftGuide: 'STAND',
        rightGuide: 'START',
        words: ['STAPLE', 'STAR', 'STARE', 'STARK', 'STARRY'],
      },
      {
        leftGuide: 'STATE',
        rightGuide: 'STEER',
        words: ['STATUE', 'STAY', 'STEAD', 'STEAM', 'STEEL'],
      },
      {
        leftGuide: 'STEP',
        rightGuide: 'STONE',
        words: ['STERN', 'STEW', 'STICK', 'STILL', 'STING'],
      },
    ],
  },
  {
    waveNumber: 5,
    title: 'Grand Trail Archive',
    skillLabel: '4th Letter Precision',
    targetBooks: 9,
    baseSpeed: 0.072,
    spawnInterval: 3.5,
    breezeEnabled: true,
    bays: [
      {
        leftGuide: 'TRACE',
        rightGuide: 'TRAIL',
        words: ['TRACK', 'TRACT', 'TRADE', 'TRAFFIC', 'TRAGIC'],
      },
      {
        leftGuide: 'TRAIN',
        rightGuide: 'TRAWL',
        words: ['TRAIT', 'TRAMP', 'TRANCE', 'TRASH', 'TRAVEL'],
      },
      {
        leftGuide: 'TRAY',
        rightGuide: 'TREND',
        words: ['TREAD', 'TREAT', 'TREE', 'TREK', 'TREMBLE'],
      },
      {
        leftGuide: 'TRIAL',
        rightGuide: 'TRUNK',
        words: ['TRIBE', 'TRICK', 'TRIM', 'TRIP', 'TROUT'],
      },
    ],
  },
];

export function isWordInBay(word: string, bay: ShelfBayDef): boolean {
  const w = word.toUpperCase();
  return w >= bay.leftGuide.toUpperCase() && w <= bay.rightGuide.toUpperCase();
}

export function findCorrectBayIndex(word: string, bays: ShelfBayDef[]): number {
  for (let i = 0; i < bays.length; i++) {
    if (isWordInBay(word, bays[i])) return i;
  }
  return 0;
}

export function sharedPrefixLength(a: string, b: string): number {
  const ua = a.toUpperCase();
  const ub = b.toUpperCase();
  const len = Math.min(ua.length, ub.length);
  let i = 0;
  while (i < len && ua[i] === ub[i]) i++;
  return i;
}

/**
 * Finds the exact 0-based deciding letter column when comparing `word` against
 * a bay's left/right guide words (picking whichever guide word shares a deeper
 * prefix tie so the magnifying lens zooms straight onto the tie-breaking column).
 */
export function findDecidingInfo(word: string, bay: ShelfBayDef): DecidingInfo {
  const leftTie = sharedPrefixLength(word, bay.leftGuide);
  const rightTie = sharedPrefixLength(word, bay.rightGuide);
  const tieLength = Math.max(leftTie, rightTie);
  const compareGuide = leftTie >= rightTie ? bay.leftGuide : bay.rightGuide;
  const maxCol = Math.max(0, Math.min(word.length - 1, 3));
  const columnIndex = Math.min(tieLength, maxCol);
  return { columnIndex, compareGuide, tieLength };
}

export function ordinalLabel(colIndex: number): string {
  const n = colIndex + 1;
  if (n === 1) return '1st';
  if (n === 2) return '2nd';
  if (n === 3) return '3rd';
  return `${n}th`;
}

/**
 * Generates a short encouraging hint explaining why a word belongs in `correctBay`
 * rather than `chosenBay`.
 */
export function buildSortingHint(
  word: string,
  chosenBay: ShelfBayDef,
  correctBay: ShelfBayDef
): { message: string; columnIndex: number } {
  const info = findDecidingInfo(word, correctBay);
  const w = word.toUpperCase();
  const col = info.columnIndex;
  const ord = ordinalLabel(col);
  const letter = w[col] ?? w[w.length - 1];

  if (w < chosenBay.leftGuide) {
    const tie = sharedPrefixLength(w, chosenBay.leftGuide);
    const cmpCol = Math.min(tie, w.length - 1, chosenBay.leftGuide.length - 1);
    const wChar = w[cmpCol] ?? '';
    const gChar = chosenBay.leftGuide[cmpCol] ?? '';
    return {
      message: `Check ${ordinalLabel(cmpCol)} letter: "${wChar}" in ${w} comes before "${gChar}" in ${chosenBay.leftGuide}!`,
      columnIndex: cmpCol,
    };
  }
  if (w > chosenBay.rightGuide) {
    const tie = sharedPrefixLength(w, chosenBay.rightGuide);
    const cmpCol = Math.min(tie, w.length - 1, chosenBay.rightGuide.length - 1);
    const wChar = w[cmpCol] ?? '';
    const gChar = chosenBay.rightGuide[cmpCol] ?? '';
    return {
      message: `Check ${ordinalLabel(cmpCol)} letter: "${wChar}" in ${w} comes after "${gChar}" in ${chosenBay.rightGuide}!`,
      columnIndex: cmpCol,
    };
  }
  return {
    message: `Look at the ${ord} letter "${letter}" — fits between ${correctBay.leftGuide} and ${correctBay.rightGuide}!`,
    columnIndex: col,
  };
}
