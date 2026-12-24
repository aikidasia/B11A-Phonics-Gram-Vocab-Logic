import { ShowDefinition, CostumePuzzle, CATEGORY_META } from '../types';

export const SHOWS: ShowDefinition[] = [
  {
    id: 'midnight_masquerade',
    index: 0,
    title: 'The Midnight Masquerade',
    subtitle: 'Act I • Opening Gala',
    costumes: [
      {
        id: 'mm_1',
        determiner: 'a',
        noun: 'hat',
        spriteKey: 'costume_hat',
        tintColor: 0x5c8de0,
        sizeScale: 1.08,
        adjectives: [
          { word: 'charming', category: 'opinion' },
          { word: 'tall', category: 'size' },
          { word: 'blue', category: 'color' },
          { word: 'felt', category: 'material' },
        ],
        scriptTitle: 'Act I, Scene 1 • The Arrival',
        scriptClue: 'The stagehand whispers: "Our hero needs a delightful sky-tinted felt topper that stands high above the crowd!"',
        applauseLine: 'Dashing! The feathered brim steals the spotlight!',
      },
      {
        id: 'mm_2',
        determiner: 'a',
        noun: 'cloak',
        spriteKey: 'costume_cloak',
        tintColor: 0xc44b5e,
        sizeScale: 1.06,
        adjectives: [
          { word: 'magnificent', category: 'opinion' },
          { word: 'long', category: 'size' },
          { word: 'crimson', category: 'color' },
          { word: 'velvet', category: 'material' },
        ],
        scriptTitle: 'Act I, Scene 2 • Balcony Entrance',
        scriptClue: 'Script note: "Sweeping dramatically across the floorboards in rich red plush fabric—truly grand!"',
        applauseLine: 'Magnificent! Every velvet fold shimmers under the lights!',
      },
      {
        id: 'mm_3',
        determiner: 'a',
        noun: 'mask',
        spriteKey: 'costume_mask',
        tintColor: 0xe6c15a,
        sizeScale: 0.94,
        adjectives: [
          { word: 'lovely', category: 'opinion' },
          { word: 'antique', category: 'age' },
          { word: 'golden', category: 'color' },
          { word: 'Italian', category: 'origin' },
          { word: 'porcelain', category: 'material' },
        ],
        scriptTitle: 'Act I, Scene 3 • Masked Waltz',
        scriptClue: 'Script note: "A treasured heirloom from Venice, gleaming gold and delicate as fine china."',
        applauseLine: 'Bellissimo! A true Venetian masquerade masterpiece!',
      },
      {
        id: 'mm_4',
        determiner: 'a',
        noun: 'vest',
        spriteKey: 'costume_vest',
        tintColor: 0x4ca678,
        sizeScale: 1.0,
        adjectives: [
          { word: 'dapper', category: 'opinion' },
          { word: 'fitted', category: 'shape' },
          { word: 'emerald', category: 'color' },
          { word: 'English', category: 'origin' },
          { word: 'silk', category: 'material' },
        ],
        scriptTitle: 'Act II, Scene 1 • The Parlor',
        scriptClue: 'Script note: "Tailored neatly in London from glossy green fabric for our sharpest gentleman."',
        applauseLine: 'Splendid tailoring! Crisp seams and emerald sheen!',
      },
      {
        id: 'mm_5',
        determiner: 'a',
        noun: 'gown',
        spriteKey: 'costume_gown',
        tintColor: 0x9b76d6,
        sizeScale: 1.04,
        adjectives: [
          { word: 'stunning', category: 'opinion' },
          { word: 'large', category: 'size' },
          { word: 'vintage', category: 'age' },
          { word: 'flowing', category: 'shape' },
          { word: 'lavender', category: 'color' },
          { word: 'French', category: 'origin' },
          { word: 'lace', category: 'material' },
        ],
        scriptTitle: 'Act II, Finale • Grand Ballroom',
        scriptClue: 'Script note: "Our showstopping Parisian heirloom! Every single Royal Order peg is needed for this finale!"',
        applauseLine: 'STANDING OVATION! All seven adjective pegs in royal harmony!',
      },
    ],
  },
  {
    id: 'clockwork_opera',
    index: 1,
    title: 'The Clockwork Opera',
    subtitle: 'Act II • Backstage Mystery',
    costumes: [
      {
        id: 'co_1',
        determiner: 'a',
        noun: 'satchel',
        spriteKey: 'costume_satchel',
        tintColor: 0xb87a4b,
        sizeScale: 0.9,
        adjectives: [
          { word: 'sturdy', category: 'opinion' },
          { word: 'small', category: 'size' },
          { word: 'old', category: 'age' },
          { word: 'leather', category: 'material' },
        ],
        scriptTitle: 'Act I, Scene 1 • The Courier',
        scriptClue: 'Script note: "The messenger carries secret blueprints in a compact, well-worn hide bag."',
        applauseLine: 'Spot on! Ready for a midnight rooftop delivery!',
      },
      {
        id: 'co_2',
        determiner: 'two',
        noun: 'boots',
        spriteKey: 'costume_boots',
        tintColor: 0x6c7a8c,
        sizeScale: 1.08,
        adjectives: [
          { word: 'shiny', category: 'opinion' },
          { word: 'tall', category: 'size' },
          { word: 'new', category: 'age' },
          { word: 'silver', category: 'color' },
          { word: 'suede', category: 'material' },
        ],
        scriptTitle: 'Act I, Scene 2 • Bell Tower Steps',
        scriptClue: 'Script note: "Fresh from the cobbler—gleaming metallic-toned tall boots for the lead tenor!"',
        applauseLine: 'Bravo! Those boots could march across any stage!',
      },
      {
        id: 'co_3',
        determiner: 'a',
        noun: 'hat',
        spriteKey: 'costume_hat',
        tintColor: 0xd98a4a,
        sizeScale: 1.0,
        adjectives: [
          { word: 'quirky', category: 'opinion' },
          { word: 'wide', category: 'shape' },
          { word: 'amber', category: 'color' },
          { word: 'Swiss', category: 'origin' },
          { word: 'wool', category: 'material' },
        ],
        scriptTitle: 'Act II, Scene 1 • Watchmaker Shop',
        scriptClue: 'Script note: "An eccentric warm-orange alpine hat spun from cozy fleece with a broad brim."',
        applauseLine: 'Marvelous! Right on time like Swiss clockwork!',
      },
      {
        id: 'co_4',
        determiner: 'a',
        noun: 'cloak',
        spriteKey: 'costume_cloak',
        tintColor: 0x4b5c9e,
        sizeScale: 1.08,
        adjectives: [
          { word: 'mysterious', category: 'opinion' },
          { word: 'huge', category: 'size' },
          { word: 'ancient', category: 'age' },
          { word: 'indigo', category: 'color' },
          { word: 'Scottish', category: 'origin' },
          { word: 'linen', category: 'material' },
        ],
        scriptTitle: 'Act II, Scene 3 • Foggy Pier',
        scriptClue: 'Script note: "Woven centuries ago in the Highlands—an oversized midnight-blue cape of woven flax."',
        applauseLine: 'Dramatic! The audience gasped as the cape swirled!',
      },
      {
        id: 'co_5',
        determiner: 'a',
        noun: 'satchel',
        spriteKey: 'costume_satchel',
        tintColor: 0x5299a8,
        sizeScale: 0.88,
        adjectives: [
          { word: 'precious', category: 'opinion' },
          { word: 'tiny', category: 'size' },
          { word: 'old', category: 'age' },
          { word: 'square', category: 'shape' },
          { word: 'teal', category: 'color' },
          { word: 'Japanese', category: 'origin' },
          { word: 'cotton', category: 'material' },
        ],
        scriptTitle: 'Act III, Finale • The Golden Gear',
        scriptClue: 'Script note: "Inside this boxy miniature treasure pouch from Kyoto lies the final key!"',
        applauseLine: 'ENCORE! All seven Royal Order tags clicked like gears!',
      },
    ],
  },
  {
    id: 'royal_garden_gala',
    index: 2,
    title: 'The Royal Garden Gala',
    subtitle: 'Act III • Grand Encore',
    costumes: [
      {
        id: 'rg_1',
        determiner: 'a',
        noun: 'vest',
        spriteKey: 'costume_vest',
        tintColor: 0xe6b84c,
        sizeScale: 1.0,
        adjectives: [
          { word: 'elegant', category: 'opinion' },
          { word: 'modern', category: 'age' },
          { word: 'golden', category: 'color' },
          { word: 'satin', category: 'material' },
        ],
        scriptTitle: 'Act I, Scene 1 • Rose Hedge',
        scriptClue: 'Script note: "A sleek contemporary waistcoat gleaming like morning sunshine in smooth sheen."',
        applauseLine: 'Radiant! The spotlight loves that satin sheen!',
      },
      {
        id: 'rg_2',
        determiner: 'a',
        noun: 'mask',
        spriteKey: 'costume_mask',
        tintColor: 0xe07596,
        sizeScale: 0.96,
        adjectives: [
          { word: 'graceful', category: 'opinion' },
          { word: 'oval', category: 'shape' },
          { word: 'rose', category: 'color' },
          { word: 'Spanish', category: 'origin' },
          { word: 'paper', category: 'material' },
        ],
        scriptTitle: 'Act I, Scene 3 • Lantern Pavilion',
        scriptClue: 'Script note: "Delicately crafted in Madrid from sculpted petal-pink sheets."',
        applauseLine: 'Exquisite! Graceful as a garden butterfly!',
      },
      {
        id: 'rg_3',
        determiner: 'two',
        noun: 'boots',
        spriteKey: 'costume_boots',
        tintColor: 0x5c965c,
        sizeScale: 0.92,
        adjectives: [
          { word: 'cozy', category: 'opinion' },
          { word: 'short', category: 'size' },
          { word: 'curved', category: 'shape' },
          { word: 'moss', category: 'color' },
          { word: 'Irish', category: 'origin' },
          { word: 'felt', category: 'material' },
        ],
        scriptTitle: 'Act II, Scene 2 • Secret Orchard',
        scriptClue: 'Script note: "The garden sprite dances in low, curved woodland-green boots from Dublin."',
        applauseLine: 'Charming! Light on the stage boards and full of whimsy!',
      },
      {
        id: 'rg_4',
        determiner: 'a',
        noun: 'gown',
        spriteKey: 'costume_gown',
        tintColor: 0x56a3c9,
        sizeScale: 1.05,
        adjectives: [
          { word: 'radiant', category: 'opinion' },
          { word: 'grand', category: 'size' },
          { word: 'new', category: 'age' },
          { word: 'sky-blue', category: 'color' },
          { word: 'Greek', category: 'origin' },
          { word: 'silk', category: 'material' },
        ],
        scriptTitle: 'Act II, Scene 4 • Fountain Waltz',
        scriptClue: 'Script note: "Freshly sewn in Athens—a majestic pale-blue dress that floats like water."',
        applauseLine: 'Breathtaking! The fountain lights dance across the silk!',
      },
      {
        id: 'rg_5',
        determiner: 'a',
        noun: 'hat',
        spriteKey: 'costume_hat',
        tintColor: 0xd9596d,
        sizeScale: 1.06,
        adjectives: [
          { word: 'dazzling', category: 'opinion' },
          { word: 'giant', category: 'size' },
          { word: 'antique', category: 'age' },
          { word: 'round', category: 'shape' },
          { word: 'scarlet', category: 'color' },
          { word: 'French', category: 'origin' },
          { word: 'velvet', category: 'material' },
        ],
        scriptTitle: 'Act III, Finale • Royal Curtain Call',
        scriptClue: 'Script note: "The crowning jewel of the entire theater—all seven categories in perfect Royal Order!"',
        applauseLine: 'TRIUMPH! Opening night is officially a smash hit!',
      },
    ],
  },
];

/**
 * Formats determiner ("a"/"an"/"two"/"the") cleanly against the first visible word.
 */
export function formatDeterminer(baseDet: string, firstWord: string | null): string {
  if (baseDet !== 'a' && baseDet !== 'an') return baseDet;
  if (!firstWord) return baseDet;
  const ch = firstWord.trim().toLowerCase()[0];
  const isVowel = ch === 'a' || ch === 'e' || ch === 'i' || ch === 'o' || ch === 'u';
  return isVowel ? 'an' : 'a';
}

/**
 * Returns the full natural English phrase for a completed costume puzzle.
 */
export function buildCorrectPhrase(puzzle: CostumePuzzle): string {
  const ordered = [...puzzle.adjectives].sort(
    (a, b) => CATEGORY_META[a.category].rank - CATEGORY_META[b.category].rank,
  );
  const det = formatDeterminer(puzzle.determiner, ordered[0]?.word ?? puzzle.noun);
  return `${det} ${ordered.map((a) => a.word).join(' ')} ${puzzle.noun}`;
}

/**
 * Deterministically scrambles a puzzle's adjectives so they are NEVER already in Royal Order.
 */
export function scrambleAdjectives(puzzle: CostumePuzzle): number[] {
  const n = puzzle.adjectives.length;
  const indices = Array.from({ length: n }, (_, i) => i);
  // Seed from puzzle id for variety yet predictability
  let seed = 0;
  for (let i = 0; i < puzzle.id.length; i++) {
    seed = (seed * 31 + puzzle.id.charCodeAt(i)) >>> 0;
  }
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 0xffffffff;
  };

  for (let attempt = 0; attempt < 12; attempt++) {
    for (let i = n - 1; i > 0; i--) {
      const j = Math.floor(nextRand() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    const isSorted = indices.every((val, idx) => val === idx);
    if (!isSorted) return indices;
  }
  // Fallback guaranteed swap
  if (n >= 2) {
    [indices[0], indices[n - 1]] = [indices[n - 1], indices[0]];
  }
  return indices;
}
