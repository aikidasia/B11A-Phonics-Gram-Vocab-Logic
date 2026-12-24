import type { SyllablePattern, WordItem } from '../types';

interface RawWordDef {
  syllables: string[];
  stress: number[];
  pattern: SyllablePattern;
  hint: string;
  tier: 1 | 2 | 3;
}

const RAW_WORDS: RawWordDef[] = [
  // Tier 1: 2-syllable words (Closed, Open, VCe)
  {
    syllables: ['rab', 'bit'],
    stress: [1, 0],
    pattern: 'Closed',
    hint: 'Split between twin consonants: rab-bit',
    tier: 1,
  },
  {
    syllables: ['ti', 'ger'],
    stress: [1, 0],
    pattern: 'Open',
    hint: 'Open syllable ends in a long vowel: ti-ger',
    tier: 1,
  },
  {
    syllables: ['nap', 'kin'],
    stress: [1, 0],
    pattern: 'Closed',
    hint: 'Split between two middle consonants: nap-kin',
    tier: 1,
  },
  {
    syllables: ['cup', 'cake'],
    stress: [1, 0],
    pattern: 'VCe',
    hint: 'Keep magic-e syllable together: cup-cake',
    tier: 1,
  },
  {
    syllables: ['ro', 'bot'],
    stress: [1, 0],
    pattern: 'Open',
    hint: 'Long O ends the open first syllable: ro-bot',
    tier: 1,
  },
  {
    syllables: ['bas', 'ket'],
    stress: [1, 0],
    pattern: 'Closed',
    hint: 'Two closed syllables split VC/CV: bas-ket',
    tier: 1,
  },
  {
    syllables: ['mu', 'sic'],
    stress: [1, 0],
    pattern: 'Open',
    hint: 'Long U ends the open first syllable: mu-sic',
    tier: 1,
  },
  {
    syllables: ['pa', 'per'],
    stress: [1, 0],
    pattern: 'Open',
    hint: 'Long A ends the open first syllable: pa-per',
    tier: 1,
  },
  {
    syllables: ['pic', 'nic'],
    stress: [1, 0],
    pattern: 'Closed',
    hint: 'Split between consonants C and N: pic-nic',
    tier: 1,
  },
  {
    syllables: ['sun', 'shine'],
    stress: [1, 0],
    pattern: 'VCe',
    hint: 'Closed + magic-e VCe syllable: sun-shine',
    tier: 1,
  },
  {
    syllables: ['ta', 'ble'],
    stress: [1, 0],
    pattern: 'Open',
    hint: 'Open first syllable + consonant-le: ta-ble',
    tier: 1,
  },
  {
    syllables: ['ap', 'ple'],
    stress: [1, 0],
    pattern: 'Closed',
    hint: 'Split between the twin Ps: ap-ple',
    tier: 1,
  },
  {
    syllables: ['mar', 'ket'],
    stress: [1, 0],
    pattern: 'Closed',
    hint: 'Split between R and K: mar-ket',
    tier: 1,
  },
  {
    syllables: ['win', 'dow'],
    stress: [1, 0],
    pattern: 'Closed',
    hint: 'Split between N and D: win-dow',
    tier: 1,
  },
  {
    syllables: ['kit', 'ten'],
    stress: [1, 0],
    pattern: 'Closed',
    hint: 'Split between twin Ts: kit-ten',
    tier: 1,
  },
  {
    syllables: ['for', 'est'],
    stress: [1, 0],
    pattern: 'Closed',
    hint: 'Split after the first vowel-r chunk: for-est',
    tier: 1,
  },
  {
    syllables: ['dol', 'phin'],
    stress: [1, 0],
    pattern: 'Closed',
    hint: 'Keep PH digraph together: dol-phin',
    tier: 1,
  },
  {
    syllables: ['rep', 'tile'],
    stress: [1, 0],
    pattern: 'VCe',
    hint: 'Closed + magic-e VCe syllable: rep-tile',
    tier: 1,
  },
  {
    syllables: ['com', 'pute'],
    stress: [0, 1],
    pattern: 'VCe',
    hint: 'Closed + magic-e VCe syllable: com-pute',
    tier: 1,
  },

  // Tier 2: 3-syllable words
  {
    syllables: ['ba', 'na', 'na'],
    stress: [0, 1, 0],
    pattern: 'Open',
    hint: 'Three open vowel-ending beats: ba-na-na',
    tier: 2,
  },
  {
    syllables: ['vol', 'ca', 'no'],
    stress: [0, 1, 0],
    pattern: 'Mixed',
    hint: 'Closed + two open syllables: vol-ca-no',
    tier: 2,
  },
  {
    syllables: ['um', 'brel', 'la'],
    stress: [0, 1, 0],
    pattern: 'Mixed',
    hint: 'Split between M/B and twin Ls: um-brel-la',
    tier: 2,
  },
  {
    syllables: ['po', 'ta', 'to'],
    stress: [0, 1, 0],
    pattern: 'Open',
    hint: 'Three open syllables: po-ta-to',
    tier: 2,
  },
  {
    syllables: ['fan', 'tas', 'tic'],
    stress: [0, 1, 0],
    pattern: 'Closed',
    hint: 'Three crisp closed beats: fan-tas-tic',
    tier: 2,
  },
  {
    syllables: ['to', 'ma', 'to'],
    stress: [0, 1, 0],
    pattern: 'Open',
    hint: 'Three open syllables: to-ma-to',
    tier: 2,
  },
  {
    syllables: ['but', 'ter', 'fly'],
    stress: [1, 0, 0],
    pattern: 'Mixed',
    hint: 'Split twin Ts and before fly: but-ter-fly',
    tier: 2,
  },
  {
    syllables: ['cel', 'e', 'brate'],
    stress: [1, 0, 0],
    pattern: 'VCe',
    hint: 'Ends with magic-e VCe beat: cel-e-brate',
    tier: 2,
  },
  {
    syllables: ['mu', 'si', 'cal'],
    stress: [1, 0, 0],
    pattern: 'Mixed',
    hint: 'Open + open + closed: mu-si-cal',
    tier: 2,
  },
  {
    syllables: ['val', 'en', 'tine'],
    stress: [1, 0, 0],
    pattern: 'VCe',
    hint: 'Ends with magic-e VCe beat: val-en-tine',
    tier: 2,
  },

  // Tier 3: 4-syllable finale words
  {
    syllables: ['al', 'li', 'ga', 'tor'],
    stress: [1, 0, 1, 0],
    pattern: 'Mixed',
    hint: 'Four parade beats: al-li-ga-tor',
    tier: 3,
  },
  {
    syllables: ['wa', 'ter', 'mel', 'on'],
    stress: [1, 0, 1, 0],
    pattern: 'Mixed',
    hint: 'Four juicy beats: wa-ter-mel-on',
    tier: 3,
  },
  {
    syllables: ['hel', 'i', 'cop', 'ter'],
    stress: [1, 0, 1, 0],
    pattern: 'Mixed',
    hint: 'Four spinning beats: hel-i-cop-ter',
    tier: 3,
  },
  {
    syllables: ['cat', 'er', 'pil', 'lar'],
    stress: [1, 0, 1, 0],
    pattern: 'Mixed',
    hint: 'Four marching beats: cat-er-pil-lar',
    tier: 3,
  },
  {
    syllables: ['kin', 'der', 'gar', 'ten'],
    stress: [1, 0, 1, 0],
    pattern: 'Closed',
    hint: 'Four closed beats: kin-der-gar-ten',
    tier: 3,
  },
];

function buildWordItem(raw: RawWordDef): WordItem {
  const word = raw.syllables.join('');
  const splits: number[] = [];
  let cursor = 0;
  for (let i = 0; i < raw.syllables.length - 1; i++) {
    cursor += raw.syllables[i].length;
    splits.push(cursor);
  }
  return {
    word,
    syllables: raw.syllables,
    splits,
    stress: raw.stress,
    pattern: raw.pattern,
    hint: raw.hint,
    tier: raw.tier,
  };
}

export const ALL_WORDS: WordItem[] = RAW_WORDS.map(buildWordItem);

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/**
 * Generates a 10-word parade set with smooth difficulty progression:
 * - Words 1–4: 2-syllable words (Tier 1)
 * - Words 5–8: 3-syllable words (Tier 2)
 * - Words 9–10: 4-syllable finale words (Tier 3)
 */
export function buildParadeSet(): WordItem[] {
  const tier1 = shuffle(ALL_WORDS.filter((w) => w.tier === 1)).slice(0, 4);
  const tier2 = shuffle(ALL_WORDS.filter((w) => w.tier === 2)).slice(0, 4);
  const tier3 = shuffle(ALL_WORDS.filter((w) => w.tier === 3)).slice(0, 2);
  return [...tier1, ...tier2, ...tier3];
}
