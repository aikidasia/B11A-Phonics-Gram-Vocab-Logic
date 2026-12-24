import type { GateId, VowelTeam, WordItem } from '../types';

export const GATE_ORDER: GateId[] = ['ar', 'or', 'er_ir_ur'];

export const GATE_META: Record<
  GateId,
  { label: string; shortLabel: string; color: number; darkColor: number; accentHex: string; keyLabel: string }
> = {
  ar: {
    label: 'ar',
    shortLabel: 'ar',
    color: 0xe79624,
    darkColor: 0x8f4e08,
    accentHex: '#ffb84d',
    keyLabel: '1',
  },
  or: {
    label: 'or',
    shortLabel: 'or',
    color: 0x2a8d8e,
    darkColor: 0x124d4f,
    accentHex: '#5be0df',
    keyLabel: '2',
  },
  er_ir_ur: {
    label: 'er / ir / ur',
    shortLabel: 'er·ir·ur',
    color: 0x8b4da8,
    darkColor: 0x4c2163,
    accentHex: '#d38ef7',
    keyLabel: '3',
  },
};

export const WORD_BANK: WordItem[] = [
  // 'ar' words
  { id: 'car', word: 'car', prefix: 'c', suffix: '', vowel: 'ar', gate: 'ar', hint: 'zooms on roads' },
  { id: 'star', word: 'star', prefix: 'st', suffix: '', vowel: 'ar', gate: 'ar', hint: 'shines in the sky' },
  { id: 'shark', word: 'shark', prefix: 'sh', suffix: 'k', vowel: 'ar', gate: 'ar', hint: 'ocean swimmer' },
  { id: 'farm', word: 'farm', prefix: 'f', suffix: 'm', vowel: 'ar', gate: 'ar', hint: 'barn and crops' },
  { id: 'park', word: 'park', prefix: 'p', suffix: 'k', vowel: 'ar', gate: 'ar', hint: 'trees and bench' },
  { id: 'barn', word: 'barn', prefix: 'b', suffix: 'n', vowel: 'ar', gate: 'ar', hint: 'red hay house' },

  // 'or' words
  { id: 'fork', word: 'fork', prefix: 'f', suffix: 'k', vowel: 'or', gate: 'or', hint: 'dinner utensil' },
  { id: 'corn', word: 'corn', prefix: 'c', suffix: 'n', vowel: 'or', gate: 'or', hint: 'yellow cob' },
  { id: 'horn', word: 'horn', prefix: 'h', suffix: 'n', vowel: 'or', gate: 'or', hint: 'musical brass' },
  { id: 'storm', word: 'storm', prefix: 'st', suffix: 'm', vowel: 'or', gate: 'or', hint: 'rain and lightning' },

  // 'er' words
  { id: 'fern', word: 'fern', prefix: 'f', suffix: 'n', vowel: 'er', gate: 'er_ir_ur', hint: 'green leafy plant' },
  { id: 'herd', word: 'herd', prefix: 'h', suffix: 'd', vowel: 'er', gate: 'er_ir_ur', hint: 'group of cows' },
  { id: 'germ', word: 'germ', prefix: 'g', suffix: 'm', vowel: 'er', gate: 'er_ir_ur', hint: 'tiny wiggly bug' },

  // 'ir' words
  { id: 'bird', word: 'bird', prefix: 'b', suffix: 'd', vowel: 'ir', gate: 'er_ir_ur', hint: 'chirps and flies' },
  { id: 'girl', word: 'girl', prefix: 'g', suffix: 'l', vowel: 'ir', gate: 'er_ir_ur', hint: 'smiling kid' },
  { id: 'shirt', word: 'shirt', prefix: 'sh', suffix: 't', vowel: 'ir', gate: 'er_ir_ur', hint: 'cozy top to wear' },

  // 'ur' words
  { id: 'surf', word: 'surf', prefix: 's', suffix: 'f', vowel: 'ur', gate: 'er_ir_ur', hint: 'ride ocean waves' },
  { id: 'turn', word: 'turn', prefix: 't', suffix: 'n', vowel: 'ur', gate: 'er_ir_ur', hint: 'spin around' },
];

export const GEARS_PER_ROUND = 8;

function shuffle<T>(arr: T[], seed: number): T[] {
  const out = [...arr];
  let s = seed | 0;
  const nextRand = () => {
    s = (s * 1664525 + 1013904223) | 0;
    return ((s >>> 0) % 10000) / 10000;
  };
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    const tmp = out[i];
    out[i] = out[j];
    out[j] = tmp;
  }
  return out;
}

/**
 * Builds a balanced 8-word deck covering ar, or, er, ir, and ur every round.
 */
export function buildRoundWords(roundNumber: number): WordItem[] {
  const byVowel = (v: VowelTeam) =>
    shuffle(
      WORD_BANK.filter((w) => w.vowel === v),
      roundNumber * 7919 + v.charCodeAt(0) * 131
    );

  const ars = byVowel('ar');
  const ors = byVowel('or');
  const ers = byVowel('er');
  const irs = byVowel('ir');
  const urs = byVowel('ur');

  const deck: WordItem[] = [
    ars[0],
    ors[0],
    irs[0],
    ars[1],
    ers[0],
    ors[1],
    urs[0],
    ars[2] ?? ors[2] ?? irs[1],
  ];

  // Keep the very first word friendly and clear (e.g., car / star / fork), shuffle the rest
  const first = deck[0];
  const rest = shuffle(deck.slice(1), roundNumber * 3571 + 42);
  return [first, ...rest];
}
