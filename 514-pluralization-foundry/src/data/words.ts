import { GateConfig, RuleId, ShiftConfig, WordEntry } from '../types';

export const GATES: GateConfig[] = [
  {
    id: 's',
    index: 0,
    keyLabel: '1',
    title: '-s',
    subtitle: 'Regular',
    accentHex: 0x4db6ac,
    accentCss: '#4db6ac',
    glowHex: 0x80cbc4,
    darkCss: '#1f5c55',
  },
  {
    id: 'es',
    index: 1,
    keyLabel: '2',
    title: '-es',
    subtitle: 's,x,ch,sh,z',
    accentHex: 0xff8a65,
    accentCss: '#ff8a65',
    glowHex: 0xffab91,
    darkCss: '#8a341b',
  },
  {
    id: 'ies',
    index: 2,
    keyLabel: '3',
    title: '-ies',
    subtitle: 'cons + y',
    accentHex: 0x5c9ce6,
    accentCss: '#5c9ce6',
    glowHex: 0x90caf9,
    darkCss: '#1e4a7a',
  },
  {
    id: 'ves',
    index: 3,
    keyLabel: '4',
    title: '-ves',
    subtitle: 'f / fe',
    accentHex: 0xf4b942,
    accentCss: '#f4b942',
    glowHex: 0xffe082,
    darkCss: '#7a5207',
  },
  {
    id: 'irregular',
    index: 4,
    keyLabel: '5',
    title: 'IRREG',
    subtitle: 'Vault ★',
    accentHex: 0xb37feb,
    accentCss: '#b37feb',
    glowHex: 0xd9b8ff,
    darkCss: '#4f277a',
    isIrregular: true,
  },
];

export const GATE_BY_ID: Record<RuleId, GateConfig> = {
  s: GATES[0],
  es: GATES[1],
  ies: GATES[2],
  ves: GATES[3],
  irregular: GATES[4],
};

export const WORD_BANK: WordEntry[] = [
  // 1. -s (Regular)
  { singular: 'cat', plural: 'cats', rule: 's', ruleHint: 'Regular noun → add -s', endingHighlight: 't' },
  { singular: 'book', plural: 'books', rule: 's', ruleHint: 'Regular noun → add -s', endingHighlight: 'k' },
  { singular: 'tree', plural: 'trees', rule: 's', ruleHint: 'Regular noun → add -s', endingHighlight: 'e' },
  { singular: 'star', plural: 'stars', rule: 's', ruleHint: 'Regular noun → add -s', endingHighlight: 'r' },
  { singular: 'cup', plural: 'cups', rule: 's', ruleHint: 'Regular noun → add -s', endingHighlight: 'p' },
  { singular: 'hat', plural: 'hats', rule: 's', ruleHint: 'Regular noun → add -s', endingHighlight: 't' },
  { singular: 'lamp', plural: 'lamps', rule: 's', ruleHint: 'Regular noun → add -s', endingHighlight: 'p' },
  { singular: 'frog', plural: 'frogs', rule: 's', ruleHint: 'Regular noun → add -s', endingHighlight: 'g' },
  { singular: 'kite', plural: 'kites', rule: 's', ruleHint: 'Regular noun → add -s', endingHighlight: 'e' },
  { singular: 'desk', plural: 'desks', rule: 's', ruleHint: 'Regular noun → add -s', endingHighlight: 'k' },
  { singular: 'spoon', plural: 'spoons', rule: 's', ruleHint: 'Regular noun → add -s', endingHighlight: 'n' },
  { singular: 'drum', plural: 'drums', rule: 's', ruleHint: 'Regular noun → add -s', endingHighlight: 'm' },

  // 2. -es (s, x, ch, sh, z)
  { singular: 'box', plural: 'boxes', rule: 'es', ruleHint: 'Ends in -x → add -es', endingHighlight: 'x', sillyOverrides: { s: 'boxs' } },
  { singular: 'bus', plural: 'buses', rule: 'es', ruleHint: 'Ends in -s → add -es', endingHighlight: 's', sillyOverrides: { s: 'buss' } },
  { singular: 'watch', plural: 'watches', rule: 'es', ruleHint: 'Ends in -ch → add -es', endingHighlight: 'ch', sillyOverrides: { s: 'watchs' } },
  { singular: 'brush', plural: 'brushes', rule: 'es', ruleHint: 'Ends in -sh → add -es', endingHighlight: 'sh', sillyOverrides: { s: 'brushs' } },
  { singular: 'dish', plural: 'dishes', rule: 'es', ruleHint: 'Ends in -sh → add -es', endingHighlight: 'sh', sillyOverrides: { s: 'dishs' } },
  { singular: 'fox', plural: 'foxes', rule: 'es', ruleHint: 'Ends in -x → add -es', endingHighlight: 'x', sillyOverrides: { s: 'foxs' } },
  { singular: 'peach', plural: 'peaches', rule: 'es', ruleHint: 'Ends in -ch → add -es', endingHighlight: 'ch', sillyOverrides: { s: 'peachs' } },
  { singular: 'bench', plural: 'benches', rule: 'es', ruleHint: 'Ends in -ch → add -es', endingHighlight: 'ch', sillyOverrides: { s: 'benchs' } },
  { singular: 'glass', plural: 'glasses', rule: 'es', ruleHint: 'Ends in -ss → add -es', endingHighlight: 'ss', sillyOverrides: { s: 'glasss' } },
  { singular: 'wish', plural: 'wishes', rule: 'es', ruleHint: 'Ends in -sh → add -es', endingHighlight: 'sh', sillyOverrides: { s: 'wishs' } },
  { singular: 'buzz', plural: 'buzzes', rule: 'es', ruleHint: 'Ends in -z → add -es', endingHighlight: 'zz', sillyOverrides: { s: 'buzzs' } },
  { singular: 'lunch', plural: 'lunches', rule: 'es', ruleHint: 'Ends in -ch → add -es', endingHighlight: 'ch', sillyOverrides: { s: 'lunchs' } },

  // 3. -ies (consonant + y -> ies)
  { singular: 'baby', plural: 'babies', rule: 'ies', ruleHint: 'Consonant + y → -ies', endingHighlight: 'by', sillyOverrides: { s: 'babys' } },
  { singular: 'city', plural: 'cities', rule: 'ies', ruleHint: 'Consonant + y → -ies', endingHighlight: 'ty', sillyOverrides: { s: 'citys' } },
  { singular: 'puppy', plural: 'puppies', rule: 'ies', ruleHint: 'Consonant + y → -ies', endingHighlight: 'py', sillyOverrides: { s: 'puppys' } },
  { singular: 'berry', plural: 'berries', rule: 'ies', ruleHint: 'Consonant + y → -ies', endingHighlight: 'ry', sillyOverrides: { s: 'berrys' } },
  { singular: 'story', plural: 'stories', rule: 'ies', ruleHint: 'Consonant + y → -ies', endingHighlight: 'ry', sillyOverrides: { s: 'storys' } },
  { singular: 'fly', plural: 'flies', rule: 'ies', ruleHint: 'Consonant + y → -ies', endingHighlight: 'ly', sillyOverrides: { s: 'flys' } },
  { singular: 'bunny', plural: 'bunnies', rule: 'ies', ruleHint: 'Consonant + y → -ies', endingHighlight: 'ny', sillyOverrides: { s: 'bunnys' } },
  { singular: 'penny', plural: 'pennies', rule: 'ies', ruleHint: 'Consonant + y → -ies', endingHighlight: 'ny', sillyOverrides: { s: 'pennys' } },
  { singular: 'cherry', plural: 'cherries', rule: 'ies', ruleHint: 'Consonant + y → -ies', endingHighlight: 'ry', sillyOverrides: { s: 'cherrys' } },
  { singular: 'pony', plural: 'ponies', rule: 'ies', ruleHint: 'Consonant + y → -ies', endingHighlight: 'ny', sillyOverrides: { s: 'ponys' } },
  { singular: 'daisy', plural: 'daisies', rule: 'ies', ruleHint: 'Consonant + y → -ies', endingHighlight: 'sy', sillyOverrides: { s: 'daisys' } },
  { singular: 'candy', plural: 'candies', rule: 'ies', ruleHint: 'Consonant + y → -ies', endingHighlight: 'dy', sillyOverrides: { s: 'candys' } },

  // 4. -ves (f / fe -> ves)
  { singular: 'leaf', plural: 'leaves', rule: 'ves', ruleHint: 'Ends in -f → -ves', endingHighlight: 'f', sillyOverrides: { s: 'leafs' } },
  { singular: 'wolf', plural: 'wolves', rule: 'ves', ruleHint: 'Ends in -f → -ves', endingHighlight: 'f', sillyOverrides: { s: 'wolfs' } },
  { singular: 'knife', plural: 'knives', rule: 'ves', ruleHint: 'Ends in -fe → -ves', endingHighlight: 'fe', sillyOverrides: { s: 'knifes' } },
  { singular: 'shelf', plural: 'shelves', rule: 'ves', ruleHint: 'Ends in -f → -ves', endingHighlight: 'f', sillyOverrides: { s: 'shelfs' } },
  { singular: 'loaf', plural: 'loaves', rule: 'ves', ruleHint: 'Ends in -f → -ves', endingHighlight: 'f', sillyOverrides: { s: 'loafs' } },
  { singular: 'scarf', plural: 'scarves', rule: 'ves', ruleHint: 'Ends in -f → -ves', endingHighlight: 'f', sillyOverrides: { s: 'scarfs' } },
  { singular: 'calf', plural: 'calves', rule: 'ves', ruleHint: 'Ends in -f → -ves', endingHighlight: 'f', sillyOverrides: { s: 'calfs' } },
  { singular: 'elf', plural: 'elves', rule: 'ves', ruleHint: 'Ends in -f → -ves', endingHighlight: 'f', sillyOverrides: { s: 'elfs' } },
  { singular: 'half', plural: 'halves', rule: 'ves', ruleHint: 'Ends in -f → -ves', endingHighlight: 'f', sillyOverrides: { s: 'halfs' } },
  { singular: 'thief', plural: 'thieves', rule: 'ves', ruleHint: 'Ends in -f → -ves', endingHighlight: 'f', sillyOverrides: { s: 'thiefs' } },

  // 5. Irregular Vault
  { singular: 'mouse', plural: 'mice', rule: 'irregular', ruleHint: 'Irregular! mouse → mice', endingHighlight: 'mouse', sillyOverrides: { s: 'mouses', es: 'mousees' } },
  { singular: 'child', plural: 'children', rule: 'irregular', ruleHint: 'Irregular! child → children', endingHighlight: 'child', sillyOverrides: { s: 'childs', es: 'childes' } },
  { singular: 'foot', plural: 'feet', rule: 'irregular', ruleHint: 'Irregular! foot → feet', endingHighlight: 'foot', sillyOverrides: { s: 'foots', es: 'footes' } },
  { singular: 'tooth', plural: 'teeth', rule: 'irregular', ruleHint: 'Irregular! tooth → teeth', endingHighlight: 'tooth', sillyOverrides: { s: 'tooths', es: 'toothes' } },
  { singular: 'goose', plural: 'geese', rule: 'irregular', ruleHint: 'Irregular! goose → geese', endingHighlight: 'goose', sillyOverrides: { s: 'gooses', es: 'goosees' } },
  { singular: 'person', plural: 'people', rule: 'irregular', ruleHint: 'Irregular! person → people', endingHighlight: 'person', sillyOverrides: { s: 'persons', es: 'persones' } },
  { singular: 'man', plural: 'men', rule: 'irregular', ruleHint: 'Irregular! man → men', endingHighlight: 'man', sillyOverrides: { s: 'mans', es: 'manes' } },
  { singular: 'woman', plural: 'women', rule: 'irregular', ruleHint: 'Irregular! woman → women', endingHighlight: 'woman', sillyOverrides: { s: 'womans', es: 'womanes' } },
  { singular: 'ox', plural: 'oxen', rule: 'irregular', ruleHint: 'Irregular! ox → oxen', endingHighlight: 'ox', sillyOverrides: { s: 'oxs', es: 'oxes' } },
];

export function computeSillyMisspelling(entry: WordEntry, chosenGate: RuleId): string {
  if (entry.sillyOverrides && entry.sillyOverrides[chosenGate]) {
    return entry.sillyOverrides[chosenGate]!;
  }
  const w = entry.singular;
  switch (chosenGate) {
    case 's':
      return `${w}s`;
    case 'es':
      return `${w}es`;
    case 'ies':
      if (w.endsWith('y')) return `${w.slice(0, -1)}ies`;
      return `${w}ies`;
    case 'ves':
      if (w.endsWith('fe')) return `${w.slice(0, -2)}ves`;
      if (w.endsWith('f')) return `${w.slice(0, -1)}ves`;
      return `${w}ves`;
    case 'irregular':
      // Playfully absurd faux-irregular mutation
      if (w.length >= 3) {
        return `${w.slice(0, -1)}en`;
      }
      return `${w}ice`;
  }
}

export function getShiftConfig(shiftNumber: number): ShiftConfig {
  if (shiftNumber === 1) {
    return {
      shiftNumber: 1,
      name: 'Morning Warm-Up',
      wordCount: 10,
      beltSpeed: 88,
      spawnIntervalMs: 3600,
      memoIntervalMs: 11500,
      irregularWeight: 0.18,
    };
  }
  if (shiftNumber === 2) {
    return {
      shiftNumber: 2,
      name: 'Midday Surge',
      wordCount: 10,
      beltSpeed: 104,
      spawnIntervalMs: 3200,
      memoIntervalMs: 9200,
      irregularWeight: 0.22,
    };
  }
  if (shiftNumber === 3) {
    return {
      shiftNumber: 3,
      name: 'Overtime Forge',
      wordCount: 12,
      beltSpeed: 118,
      spawnIntervalMs: 2850,
      memoIntervalMs: 7800,
      irregularWeight: 0.26,
    };
  }
  return {
    shiftNumber,
    name: `Master Shift ${shiftNumber}`,
    wordCount: 12,
    beltSpeed: Math.min(148, 122 + (shiftNumber - 3) * 7),
    spawnIntervalMs: Math.max(2200, 2750 - (shiftNumber - 3) * 120),
    memoIntervalMs: Math.max(6000, 7400 - (shiftNumber - 3) * 350),
    irregularWeight: 0.28,
  };
}

/** Build a well-balanced batch covering every pluralization rule at least once */
export function buildBatchWords(shiftNumber: number): WordEntry[] {
  const cfg = getShiftConfig(shiftNumber);
  const byRule: Record<RuleId, WordEntry[]> = {
    s: [],
    es: [],
    ies: [],
    ves: [],
    irregular: [],
  };
  for (const w of WORD_BANK) {
    byRule[w.rule].push(w);
  }
  const shuffle = <T,>(arr: T[]): T[] => {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const pools: Record<RuleId, WordEntry[]> = {
    s: shuffle(byRule.s),
    es: shuffle(byRule.es),
    ies: shuffle(byRule.ies),
    ves: shuffle(byRule.ves),
    irregular: shuffle(byRule.irregular),
  };

  const picked: WordEntry[] = [];
  // Guarantee at least 2 of each rule in a 10+ word batch
  const rules: RuleId[] = ['s', 'es', 'ies', 'ves', 'irregular'];
  for (let round = 0; round < 2; round++) {
    for (const r of rules) {
      if (picked.length < cfg.wordCount && pools[r].length > 0) {
        picked.push(pools[r].pop()!);
      }
    }
  }
  // Fill any remaining slots (e.g. 12-word shifts) favoring tricky rules
  const extraRules: RuleId[] = ['irregular', 'ves', 'ies', 'es', 's'];
  let idx = 0;
  while (picked.length < cfg.wordCount) {
    const r = extraRules[idx % extraRules.length];
    if (pools[r].length > 0) {
      picked.push(pools[r].pop()!);
    }
    idx++;
  }

  return shuffle(picked);
}
