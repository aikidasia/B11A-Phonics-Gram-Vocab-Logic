import type { SightWordEntry } from '../types';

export const SIGHT_WORDS: SightWordEntry[] = [
  // Tier 1: Core K-G1 high-frequency irregular sight words
  {
    word: 'said',
    prefix: 's',
    tricky: 'ai',
    suffix: 'd',
    tip: "'ai' makes the short 'e' sound here!",
    distractors: ['sand', 'sad', 'paid', 'seed', 'stay'],
    tier: 1,
  },
  {
    word: 'was',
    prefix: 'w',
    tricky: 'a',
    suffix: 's',
    tip: "The 'a' sounds like 'uh' and 's' sounds like 'z'!",
    distractors: ['saw', 'has', 'way', 'wax', 'wag'],
    tier: 1,
  },
  {
    word: 'they',
    prefix: 'th',
    tricky: 'ey',
    suffix: '',
    tip: "'ey' sounds like long 'a' in 'they'!",
    distractors: ['them', 'then', 'that', 'this', 'there'],
    tier: 1,
  },
  {
    word: 'where',
    prefix: 'wh',
    tricky: 'ere',
    suffix: '',
    tip: "'ere' sounds like 'air' in 'where'!",
    distractors: ['were', 'when', 'what', 'here', 'there'],
    tier: 1,
  },
  {
    word: 'come',
    prefix: 'c',
    tricky: 'o',
    suffix: 'me',
    tip: "The 'o' makes a short 'u' sound, not long 'o'!",
    distractors: ['some', 'home', 'cone', 'came', 'comb'],
    tier: 1,
  },
  {
    word: 'some',
    prefix: 's',
    tricky: 'o',
    suffix: 'me',
    tip: "The 'o' sounds like 'uh', with a silent 'e'!",
    distractors: ['come', 'same', 'home', 'soon', 'sum'],
    tier: 1,
  },
  {
    word: 'does',
    prefix: 'd',
    tricky: 'oe',
    suffix: 's',
    tip: "'oe' makes the short 'u' sound in 'does'!",
    distractors: ['done', 'goes', 'dogs', 'down', 'door'],
    tier: 1,
  },
  {
    word: 'many',
    prefix: 'm',
    tricky: 'a',
    suffix: 'ny',
    tip: "The 'a' sounds like short 'e' in 'many'!",
    distractors: ['make', 'man', 'may', 'more', 'any'],
    tier: 1,
  },
  {
    word: 'what',
    prefix: 'wh',
    tricky: 'a',
    suffix: 't',
    tip: "The 'a' makes a short 'u' sound in 'what'!",
    distractors: ['when', 'that', 'want', 'with', 'who'],
    tier: 1,
  },
  {
    word: 'who',
    prefix: 'wh',
    tricky: 'o',
    suffix: '',
    tip: "Silent 'w' and 'o' sounds like 'oo'!",
    distractors: ['how', 'why', 'what', 'two', 'now'],
    tier: 1,
  },
  {
    word: 'two',
    prefix: 't',
    tricky: 'w',
    suffix: 'o',
    tip: "The 'w' is silent — it sounds just like 'too'!",
    distractors: ['too', 'to', 'who', 'tow', 'ten'],
    tier: 1,
  },
  {
    word: 'once',
    prefix: '',
    tricky: 'o',
    suffix: 'nce',
    tip: "Starts with a sneaky 'w' sound even with no 'w'!",
    distractors: ['one', 'only', 'over', 'open', 'on'],
    tier: 1,
  },
  {
    word: 'gone',
    prefix: 'g',
    tricky: 'o',
    suffix: 'ne',
    tip: "Short 'o' sound even with the silent 'e' at the end!",
    distractors: ['done', 'good', 'give', 'goes', 'bone'],
    tier: 1,
  },
  {
    word: 'walk',
    prefix: 'w',
    tricky: 'al',
    suffix: 'k',
    tip: "The 'l' is silent — 'al' sounds like 'aw'!",
    distractors: ['talk', 'work', 'wall', 'want', 'wake'],
    tier: 1,
  },

  // Tier 2: G1-G2 high-frequency irregular sight words
  {
    word: 'because',
    prefix: 'bec',
    tricky: 'au',
    suffix: 'se',
    tip: "'au' sounds like 'uh' or 'aw' in 'because'!",
    distractors: ['before', 'behind', 'become', 'between', 'began'],
    tier: 2,
  },
  {
    word: 'through',
    prefix: 'thr',
    tricky: 'ough',
    suffix: '',
    tip: "'ough' makes a smooth 'oo' sound here!",
    distractors: ['though', 'thought', 'throw', 'three', 'threw'],
    tier: 2,
  },
  {
    word: 'enough',
    prefix: 'en',
    tricky: 'ough',
    suffix: '',
    tip: "'ough' sounds like 'uff' at the end of 'enough'!",
    distractors: ['every', 'eight', 'though', 'tough', 'early'],
    tier: 2,
  },
  {
    word: 'friend',
    prefix: 'fr',
    tricky: 'ie',
    suffix: 'nd',
    tip: "'ie' makes a short 'e' sound — 'i' before 'e'!",
    distractors: ['find', 'first', 'front', 'from', 'field'],
    tier: 2,
  },
  {
    word: 'could',
    prefix: 'c',
    tricky: 'oul',
    suffix: 'd',
    tip: "Silent 'l'! 'oul' sounds like 'oo' in 'book'!",
    distractors: ['would', 'should', 'cold', 'cloud', 'called'],
    tier: 2,
  },
  {
    word: 'should',
    prefix: 'sh',
    tricky: 'oul',
    suffix: 'd',
    tip: "Silent 'l' — rhymes with 'could' and 'would'!",
    distractors: ['could', 'would', 'shout', 'showed', 'shell'],
    tier: 2,
  },
  {
    word: 'would',
    prefix: 'w',
    tricky: 'oul',
    suffix: 'd',
    tip: "Silent 'l'! Sounds just like 'wood'!",
    distractors: ['could', 'should', 'world', 'words', 'found'],
    tier: 2,
  },
  {
    word: 'know',
    prefix: '',
    tricky: 'kn',
    suffix: 'ow',
    tip: "Silent 'k' at the start — 'kn' sounds like 'n'!",
    distractors: ['now', 'knew', 'new', 'show', 'snow'],
    tier: 2,
  },
  {
    word: 'laugh',
    prefix: 'l',
    tricky: 'augh',
    suffix: '',
    tip: "'gh' sounds like 'f' at the end of 'laugh'!",
    distractors: ['light', 'large', 'learn', 'long', 'caught'],
    tier: 2,
  },
  {
    word: 'people',
    prefix: 'p',
    tricky: 'eo',
    suffix: 'ple',
    tip: "'eo' makes the long 'e' sound in 'people'!",
    distractors: ['please', 'place', 'purple', 'paper', 'pretty'],
    tier: 2,
  },
  {
    word: 'busy',
    prefix: 'b',
    tricky: 'u',
    suffix: 'sy',
    tip: "The 'u' sounds like short 'i' in 'busy'!",
    distractors: ['buy', 'best', 'both', 'body', 'bury'],
    tier: 2,
  },
  {
    word: 'their',
    prefix: 'th',
    tricky: 'eir',
    suffix: '',
    tip: "'eir' sounds like 'air' — it means belonging to them!",
    distractors: ['there', 'they', 'these', 'three', 'thing'],
    tier: 2,
  },
  {
    word: 'eight',
    prefix: '',
    tricky: 'eigh',
    suffix: 't',
    tip: "'eigh' makes the long 'a' sound with silent 'gh'!",
    distractors: ['night', 'right', 'light', 'every', 'earth'],
    tier: 2,
  },
  {
    word: 'talk',
    prefix: 't',
    tricky: 'al',
    suffix: 'k',
    tip: "Silent 'l' — 'al' sounds like 'aw'!",
    distractors: ['walk', 'take', 'tall', 'tell', 'took'],
    tier: 2,
  },
];

export function pickShiftWords(count: number): SightWordEntry[] {
  const tier1 = SIGHT_WORDS.filter((w) => w.tier === 1).sort(() => Math.random() - 0.5);
  const tier2 = SIGHT_WORDS.filter((w) => w.tier === 2).sort(() => Math.random() - 0.5);

  // Mix gentler tier 1 words early, then ramp into tier 2 irregulars
  const half = Math.floor(count / 2);
  const chosen: SightWordEntry[] = [];
  for (let i = 0; i < count; i++) {
    if (i < half && tier1.length > 0) {
      chosen.push(tier1.pop()!);
    } else if (tier2.length > 0) {
      chosen.push(tier2.pop()!);
    } else if (tier1.length > 0) {
      chosen.push(tier1.pop()!);
    }
  }
  return chosen;
}

export function buildBranchOptions(target: SightWordEntry): {
  words: string[];
  correctIndex: number;
} {
  const pool = [...target.distractors].sort(() => Math.random() - 0.5);
  const chosenDistractors = pool.slice(0, 2);
  const words = [target.word, ...chosenDistractors];
  // Fisher-Yates shuffle
  for (let i = words.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [words[i], words[j]] = [words[j], words[i]];
  }
  return {
    words,
    correctIndex: words.indexOf(target.word),
  };
}
