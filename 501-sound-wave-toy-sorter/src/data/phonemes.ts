import type { GatePair, PhonemeMode, ToyWord } from '../types';

export const TOY_WORDS: ToyWord[] = [
  {
    id: 'cat',
    word: 'Cat',
    spriteKey: 'toy_cat',
    beginningLetter: 'C',
    beginningPhoneme: '/k/',
    endingLetter: 'T',
    endingPhoneme: '/t/',
    accentColor: 0xf48c42,
  },
  {
    id: 'sun',
    word: 'Sun',
    spriteKey: 'toy_sun',
    beginningLetter: 'S',
    beginningPhoneme: '/s/',
    endingLetter: 'N',
    endingPhoneme: '/n/',
    accentColor: 0xf5b82e,
  },
  {
    id: 'dog',
    word: 'Dog',
    spriteKey: 'toy_dog',
    beginningLetter: 'D',
    beginningPhoneme: '/d/',
    endingLetter: 'G',
    endingPhoneme: '/g/',
    accentColor: 0xc27b48,
  },
  {
    id: 'hat',
    word: 'Hat',
    spriteKey: 'toy_hat',
    beginningLetter: 'H',
    beginningPhoneme: '/h/',
    endingLetter: 'T',
    endingPhoneme: '/t/',
    accentColor: 0xe65252,
  },
  {
    id: 'bus',
    word: 'Bus',
    spriteKey: 'toy_bus',
    beginningLetter: 'B',
    beginningPhoneme: '/b/',
    endingLetter: 'S',
    endingPhoneme: '/s/',
    accentColor: 0xf2bc2c,
  },
  {
    id: 'pig',
    word: 'Pig',
    spriteKey: 'toy_pig',
    beginningLetter: 'P',
    beginningPhoneme: '/p/',
    endingLetter: 'G',
    endingPhoneme: '/g/',
    accentColor: 0xf28db2,
  },
  {
    id: 'cup',
    word: 'Cup',
    spriteKey: 'toy_cup',
    beginningLetter: 'C',
    beginningPhoneme: '/k/',
    endingLetter: 'P',
    endingPhoneme: '/p/',
    accentColor: 0x5ab2e6,
  },
  {
    id: 'bed',
    word: 'Bed',
    spriteKey: 'toy_bed',
    beginningLetter: 'B',
    beginningPhoneme: '/b/',
    endingLetter: 'D',
    endingPhoneme: '/d/',
    accentColor: 0x5cc4a7,
  },
  {
    id: 'fox',
    word: 'Fox',
    spriteKey: 'toy_fox',
    beginningLetter: 'F',
    beginningPhoneme: '/f/',
    endingLetter: 'X',
    endingPhoneme: '/ks/',
    accentColor: 0xee7838,
  },
  {
    id: 'map',
    word: 'Map',
    spriteKey: 'toy_map',
    beginningLetter: 'M',
    beginningPhoneme: '/m/',
    endingLetter: 'P',
    endingPhoneme: '/p/',
    accentColor: 0x6ec274,
  },
];

export const TOY_WORD_MAP: Record<string, ToyWord> = Object.fromEntries(
  TOY_WORDS.map((item) => [item.id, item]),
);

export const BEGINNING_PAIRS: GatePair[] = [
  {
    mode: 'beginning',
    leftLetter: 'C',
    leftPhoneme: '/k/',
    rightLetter: 'S',
    rightPhoneme: '/s/',
    wordIds: ['cat', 'sun', 'cup', 'sun'],
  },
  {
    mode: 'beginning',
    leftLetter: 'B',
    leftPhoneme: '/b/',
    rightLetter: 'D',
    rightPhoneme: '/d/',
    wordIds: ['bus', 'dog', 'bed', 'dog'],
  },
  {
    mode: 'beginning',
    leftLetter: 'H',
    leftPhoneme: '/h/',
    rightLetter: 'P',
    rightPhoneme: '/p/',
    wordIds: ['hat', 'pig', 'hat', 'pig'],
  },
  {
    mode: 'beginning',
    leftLetter: 'F',
    leftPhoneme: '/f/',
    rightLetter: 'M',
    rightPhoneme: '/m/',
    wordIds: ['fox', 'map', 'fox', 'map'],
  },
];

export const ENDING_PAIRS: GatePair[] = [
  {
    mode: 'ending',
    leftLetter: 'T',
    leftPhoneme: '/t/',
    rightLetter: 'G',
    rightPhoneme: '/g/',
    wordIds: ['cat', 'dog', 'hat', 'pig'],
  },
  {
    mode: 'ending',
    leftLetter: 'P',
    leftPhoneme: '/p/',
    rightLetter: 'N',
    rightPhoneme: '/n/',
    wordIds: ['cup', 'sun', 'map', 'sun'],
  },
  {
    mode: 'ending',
    leftLetter: 'S',
    leftPhoneme: '/s/',
    rightLetter: 'D',
    rightPhoneme: '/d/',
    wordIds: ['bus', 'bed', 'bus', 'bed'],
  },
  {
    mode: 'ending',
    leftLetter: 'X',
    leftPhoneme: '/ks/',
    rightLetter: 'T',
    rightPhoneme: '/t/',
    wordIds: ['fox', 'cat', 'fox', 'hat'],
  },
];

export function getTargetLetter(word: ToyWord, mode: PhonemeMode): string {
  return mode === 'beginning' ? word.beginningLetter : word.endingLetter;
}

export function getTargetPhoneme(word: ToyWord, mode: PhonemeMode): string {
  return mode === 'beginning' ? word.beginningPhoneme : word.endingPhoneme;
}

export function getPairForRound(roundIndex: number, preferredMode?: PhonemeMode): GatePair {
  if (preferredMode === 'beginning') {
    return BEGINNING_PAIRS[roundIndex % BEGINNING_PAIRS.length];
  }
  if (preferredMode === 'ending') {
    return ENDING_PAIRS[roundIndex % ENDING_PAIRS.length];
  }
  // Natural Pre-K–K progression: 2 Beginning rounds, then 2 Ending rounds, alternating.
  const cyclePos = roundIndex % 4;
  const cycleBlock = Math.floor(roundIndex / 4);
  if (cyclePos < 2) {
    return BEGINNING_PAIRS[(cycleBlock * 2 + cyclePos) % BEGINNING_PAIRS.length];
  }
  return ENDING_PAIRS[(cycleBlock * 2 + (cyclePos - 2)) % ENDING_PAIRS.length];
}
