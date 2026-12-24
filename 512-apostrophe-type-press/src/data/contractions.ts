import type { ContractionDef, EditionConfig } from '../types';

interface RawContraction {
  word1: string;
  word2: string;
  ejectWord2Indices: number[];
  tier: 1 | 2 | 3;
}

function buildContraction(raw: RawContraction): ContractionDef {
  const ejectSet = new Set(raw.ejectWord2Indices);
  const removedChars: string[] = [];
  const keptWord2: string[] = [];

  for (let i = 0; i < raw.word2.length; i++) {
    if (ejectSet.has(i)) {
      removedChars.push(raw.word2[i]);
    } else {
      keptWord2.push(raw.word2[i]);
    }
  }

  const firstEjectInWord2 = Math.min(...raw.ejectWord2Indices);
  // In the combined remaining letters:
  // indices 0 .. word1.length - 1 are word1
  // indices word1.length .. word1.length + firstEjectInWord2 - 1 are kept letters of word2 before the gap
  // Gap k sits between remaining[k] and remaining[k + 1]
  const charsBeforeGap = raw.word1.length + firstEjectInWord2;
  const correctGapIndex = charsBeforeGap - 1;

  const remaining = raw.word1 + keptWord2.join('');
  const contraction =
    remaining.slice(0, charsBeforeGap) + "'" + remaining.slice(charsBeforeGap);

  return {
    id: `${raw.word1}_${raw.word2}`,
    word1: raw.word1,
    word2: raw.word2,
    ejectWord2Indices: [...raw.ejectWord2Indices].sort((a, b) => a - b),
    contraction,
    correctGapIndex,
    removedText: removedChars.join(''),
    tier: raw.tier,
  };
}

const RAW_CONTRACTIONS: RawContraction[] = [
  // Edition 1: Morning Edition (single-letter removals: not, am, is, us)
  { word1: 'do', word2: 'not', ejectWord2Indices: [1], tier: 1 },
  { word1: 'did', word2: 'not', ejectWord2Indices: [1], tier: 1 },
  { word1: 'is', word2: 'not', ejectWord2Indices: [1], tier: 1 },
  { word1: 'are', word2: 'not', ejectWord2Indices: [1], tier: 1 },
  { word1: 'was', word2: 'not', ejectWord2Indices: [1], tier: 1 },
  { word1: 'I', word2: 'am', ejectWord2Indices: [0], tier: 1 },
  { word1: 'it', word2: 'is', ejectWord2Indices: [0], tier: 1 },
  { word1: 'she', word2: 'is', ejectWord2Indices: [0], tier: 1 },
  { word1: 'he', word2: 'is', ejectWord2Indices: [0], tier: 1 },
  { word1: 'let', word2: 'us', ejectWord2Indices: [0], tier: 1 },

  // Edition 2: Afternoon Edition (are, have, will, can + not)
  { word1: 'you', word2: 'are', ejectWord2Indices: [0], tier: 2 },
  { word1: 'we', word2: 'are', ejectWord2Indices: [0], tier: 2 },
  { word1: 'they', word2: 'are', ejectWord2Indices: [0], tier: 2 },
  { word1: 'they', word2: 'have', ejectWord2Indices: [0, 1], tier: 2 },
  { word1: 'we', word2: 'have', ejectWord2Indices: [0, 1], tier: 2 },
  { word1: 'I', word2: 'have', ejectWord2Indices: [0, 1], tier: 2 },
  { word1: 'you', word2: 'have', ejectWord2Indices: [0, 1], tier: 2 },
  { word1: 'we', word2: 'will', ejectWord2Indices: [0, 1], tier: 2 },
  { word1: 'she', word2: 'will', ejectWord2Indices: [0, 1], tier: 2 },
  { word1: 'can', word2: 'not', ejectWord2Indices: [0, 1], tier: 2 },

  // Edition 3: Breaking News (longer words, could/would/should, does not, had/would)
  { word1: 'does', word2: 'not', ejectWord2Indices: [1], tier: 3 },
  { word1: 'have', word2: 'not', ejectWord2Indices: [1], tier: 3 },
  { word1: 'could', word2: 'not', ejectWord2Indices: [1], tier: 3 },
  { word1: 'would', word2: 'not', ejectWord2Indices: [1], tier: 3 },
  { word1: 'should', word2: 'not', ejectWord2Indices: [1], tier: 3 },
  { word1: 'would', word2: 'have', ejectWord2Indices: [0, 1], tier: 3 },
  { word1: 'could', word2: 'have', ejectWord2Indices: [0, 1], tier: 3 },
  { word1: 'they', word2: 'will', ejectWord2Indices: [0, 1], tier: 3 },
  { word1: 'you', word2: 'will', ejectWord2Indices: [0, 1], tier: 3 },
  { word1: 'I', word2: 'would', ejectWord2Indices: [0, 1, 2, 3], tier: 3 },
  { word1: 'she', word2: 'would', ejectWord2Indices: [0, 1, 2, 3], tier: 3 },
  { word1: 'that', word2: 'is', ejectWord2Indices: [0], tier: 3 },
];

export const CONTRACTIONS: ContractionDef[] = RAW_CONTRACTIONS.map(buildContraction);

export const EDITIONS: EditionConfig[] = [
  {
    level: 1,
    name: 'Morning Edition',
    subtitle: 'Steady Press • Single-Letter Contractions',
    timeLimitSec: 28,
    papersRequired: 5,
    hasSmudges: false,
  },
  {
    level: 2,
    name: 'Afternoon Edition',
    subtitle: 'Faster Belt • Multi-Letter Contractions',
    timeLimitSec: 23,
    papersRequired: 5,
    hasSmudges: false,
  },
  {
    level: 3,
    name: 'Breaking News',
    subtitle: 'Rush Press • Tricky Words & Ink Smudges!',
    timeLimitSec: 19,
    papersRequired: 6,
    hasSmudges: true,
  },
  {
    level: 4,
    name: 'Extra! Extra!',
    subtitle: 'Full Speed • Master Typesetter Run',
    timeLimitSec: 16,
    papersRequired: 999,
    hasSmudges: true,
  },
];

export function getContractionsForEdition(editionLevel: number): ContractionDef[] {
  if (editionLevel <= 1) {
    return CONTRACTIONS.filter((c) => c.tier === 1);
  }
  if (editionLevel === 2) {
    return CONTRACTIONS.filter((c) => c.tier === 2);
  }
  if (editionLevel === 3) {
    return CONTRACTIONS.filter((c) => c.tier === 3);
  }
  return CONTRACTIONS;
}
