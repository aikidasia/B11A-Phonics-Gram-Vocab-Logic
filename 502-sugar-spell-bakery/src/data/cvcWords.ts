import type { CvcWordEntry, ShortVowel } from '../types';

export const SHORT_VOWELS: readonly ShortVowel[] = ['a', 'e', 'i', 'o', 'u'];

export const SHORT_VOWEL_SET = new Set<string>(SHORT_VOWELS);

export function isShortVowel(ch: string): ch is ShortVowel {
  return SHORT_VOWEL_SET.has(ch.toLowerCase());
}

/**
 * Rich K–G1 CVC word dictionary covering all 5 short vowels.
 * - `orderable: true` words are concrete, instantly recognizable objects/animals
 *   with bespoke illustrated frosted-cookie artwork for Picture Orders.
 * - `orderable: false` words are still valid real CVC words that pop into
 *   charming frosted treats whenever the player experiments!
 */
const RAW_WORDS: Array<[string, boolean, string]> = [
  // Short A
  ['cat', true, 'A purring furry pet'],
  ['hat', true, 'Wear it on your head'],
  ['bat', true, 'Flies in the night sky'],
  ['mat', true, 'A cozy floor rug'],
  ['rat', true, 'A squeaky little critter'],
  ['sat', false, 'Rested in a chair'],
  ['pat', false, 'A gentle friendly tap'],
  ['map', true, 'Shows the way to treasure'],
  ['cap', true, 'A sporty hat with a brim'],
  ['tap', true, 'Water flows from it'],
  ['nap', false, 'A cozy little sleep'],
  ['van', true, 'A big family ride'],
  ['pan', true, 'Sizzles on the stove'],
  ['can', true, 'A shiny tin container'],
  ['fan', true, 'Blows a cool breeze'],
  ['man', false, 'A friendly grown-up'],
  ['jam', true, 'Sweet berry spread'],
  ['ham', true, 'A tasty picnic slice'],
  ['bag', true, 'Carries snacks and toys'],
  ['tag', true, 'A little gift label'],
  ['sad', false, 'Feeling a little blue'],
  ['dad', false, 'A caring father'],
  ['mad', false, 'Feeling grumpy'],
  ['cab', true, 'A yellow city taxi'],

  // Short E
  ['bed', true, 'A cozy place to sleep'],
  ['red', true, 'The color of strawberries'],
  ['fed', false, 'Gave a yummy meal'],
  ['web', true, 'Spun by a tiny spider'],
  ['pen', true, 'Draws with ink'],
  ['hen', true, 'A clucking farm bird'],
  ['ten', true, 'Count to this number'],
  ['men', false, 'Friendly grown-ups'],
  ['net', true, 'Catches butterflies'],
  ['jet', true, 'Zooms through the clouds'],
  ['pet', true, 'A cuddly animal friend'],
  ['wet', false, 'Splashed with water'],
  ['gem', true, 'A sparkling jewel'],
  ['leg', false, 'Helps you jump and run'],
  ['peg', false, 'A wooden pin'],

  // Short I
  ['pig', true, 'A pink oinking farm friend'],
  ['wig', true, 'Silly dress-up hair'],
  ['dig', false, 'Scoop in the dirt'],
  ['big', false, 'Very large'],
  ['six', true, 'Number after five'],
  ['mix', false, 'Stir the cookie batter'],
  ['fix', false, 'Make it work again'],
  ['pin', true, 'A shiny sewing tack'],
  ['fin', true, 'Helps a fish swim'],
  ['bin', true, 'A tidy storage basket'],
  ['tin', false, 'A little metal box'],
  ['lip', false, 'Part of a smile'],
  ['sip', false, 'A tiny drink'],
  ['zip', false, 'Fasten up a coat'],
  ['sit', false, 'Take a seat'],
  ['hit', false, 'Tap the baseball'],
  ['lid', true, 'Goes on top of a jar'],
  ['bib', true, 'Keeps a baby clean'],

  // Short O
  ['dog', true, 'A happy barking pup'],
  ['log', true, 'A chunky piece of wood'],
  ['hog', true, 'A chubby wild pig'],
  ['fog', false, 'A misty cloud'],
  ['pot', true, 'Cooks warm soup'],
  ['cot', true, 'A little folding bed'],
  ['dot', true, 'A cute polka spot'],
  ['hot', true, 'Steaming warm'],
  ['box', true, 'Holds a surprise gift'],
  ['fox', true, 'A clever orange critter'],
  ['mop', true, 'Sweeps up spills'],
  ['top', true, 'A spinning toy'],
  ['pop', true, 'A sweet frozen treat'],
  ['hop', false, 'Jump like a bunny'],
  ['cob', true, 'Sweet yellow corn'],
  ['pod', true, 'Holds little green peas'],

  // Short U
  ['cup', true, 'Holds warm cocoa'],
  ['pup', true, 'A playful baby dog'],
  ['bug', true, 'A cute spotted ladybug'],
  ['rug', true, 'A soft woven carpet'],
  ['mug', true, 'A cozy cup with a handle'],
  ['hug', false, 'A warm friendly squeeze'],
  ['jug', true, 'Pours fresh milk'],
  ['sun', true, 'Shines bright in the sky'],
  ['bun', true, 'A warm bakery roll'],
  ['fun', false, 'Happy playtime'],
  ['run', false, 'Dash really fast'],
  ['bus', true, 'A big yellow school ride'],
  ['nut', true, 'A crunchy acorn treat'],
  ['hut', true, 'A cozy little cottage'],
  ['cut', false, 'Snip with scissors'],
  ['tub', true, 'A bubbly bath'],
  ['cub', true, 'A fluffy baby bear'],
  ['sub', true, 'A diving submarine'],
  ['gum', false, 'Chewy bubble treat'],
  ['mud', false, 'Squishy puddle dirt'],
];

export const CVC_WORDS: CvcWordEntry[] = RAW_WORDS.map(([word, orderable, clue]) => ({
  word,
  onset: word[0],
  vowel: word[1] as ShortVowel,
  coda: word[2],
  orderable,
  artId: word,
  clue,
}));

export const CVC_MAP: ReadonlyMap<string, CvcWordEntry> = new Map(
  CVC_WORDS.map((entry) => [entry.word, entry])
);

export const ORDERABLE_WORDS: CvcWordEntry[] = CVC_WORDS.filter((w) => w.orderable);

export function lookupCvcWord(word: string): CvcWordEntry | undefined {
  return CVC_MAP.get(word.toLowerCase());
}

/**
 * Returns how many letter positions differ between two 3-letter words.
 */
export function hammingDistance(a: string, b: string): number {
  let diff = 0;
  for (let i = 0; i < 3; i++) {
    if (a[i] !== b[i]) diff++;
  }
  return diff;
}

/**
 * Picks the next picture order, favoring 1-letter-swap word ladders (e.g. cat -> hat -> bat -> mat
 * or cat -> cap -> cup -> pup) about 65% of the time so kids experience live single-tile swaps,
 * while occasionally jumping to a fresh short vowel family for variety.
 */
export function pickNextOrder(
  currentWord: string | null,
  recentHistory: string[]
): CvcWordEntry {
  const recentSet = new Set(recentHistory.slice(-10));
  const pool = ORDERABLE_WORDS.filter((w) => !recentSet.has(w.word));
  const candidates = pool.length > 0 ? pool : ORDERABLE_WORDS;

  if (!currentWord) {
    // Start with an iconic, super-friendly K–G1 word!
    const starters = ['cat', 'hat', 'cup', 'dog', 'sun', 'pig', 'bug', 'bus'];
    const pick = starters[Math.floor(Math.random() * starters.length)];
    return CVC_MAP.get(pick) ?? ORDERABLE_WORDS[0];
  }

  // Prefer a 1-letter swap neighbor ~65% of the time
  const oneSwapNeighbors = candidates.filter((w) => hammingDistance(currentWord, w.word) === 1);
  if (oneSwapNeighbors.length > 0 && Math.random() < 0.68) {
    return oneSwapNeighbors[Math.floor(Math.random() * oneSwapNeighbors.length)];
  }

  // Otherwise pick from a different short vowel if possible
  const diffVowel = candidates.filter((w) => w.vowel !== currentWord[1]);
  const list = diffVowel.length > 0 ? diffVowel : candidates;
  return list[Math.floor(Math.random() * list.length)];
}

/**
 * Builds the consonant tray for a given target word (and optional current mold letters),
 * guaranteeing the target's onset & coda plus rich minimal-pair neighbors so players
 * can experiment and discover many real CVC words by swapping a single tile.
 */
export function buildConsonantTray(
  target: CvcWordEntry,
  currentSlots: (string | null)[],
  traySize = 9
): string[] {
  const chosen = new Set<string>();
  chosen.add(target.onset);
  chosen.add(target.coda);

  // Keep any consonants currently sitting in the mold so nothing vanishes unexpectedly
  for (const ch of currentSlots) {
    if (ch && !isShortVowel(ch)) chosen.add(ch);
  }

  // Gather consonants from 1-letter-swap neighbors of the target word
  const neighborConsonants: string[] = [];
  for (const entry of CVC_WORDS) {
    if (entry.word === target.word) continue;
    if (hammingDistance(entry.word, target.word) === 1) {
      if (!isShortVowel(entry.onset) && !chosen.has(entry.onset)) {
        neighborConsonants.push(entry.onset);
      }
      if (!isShortVowel(entry.coda) && !chosen.has(entry.coda)) {
        neighborConsonants.push(entry.coda);
      }
    }
  }

  // Shuffle neighbor consonants and add
  shuffleInPlace(neighborConsonants);
  for (const c of neighborConsonants) {
    if (chosen.size >= traySize) break;
    chosen.add(c);
  }

  // Fill remaining slots with high-frequency K–G1 CVC consonants
  const commonConsonants = ['b', 'c', 'd', 'f', 'g', 'h', 'j', 'l', 'm', 'n', 'p', 'r', 's', 't', 'v', 'w', 'x'];
  shuffleInPlace(commonConsonants);
  for (const c of commonConsonants) {
    if (chosen.size >= traySize) break;
    chosen.add(c);
  }

  // Sort alphabetically so young K–G1 readers can scan letters comfortably
  return Array.from(chosen).sort();
}

function shuffleInPlace<T>(arr: T[]): void {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
}
