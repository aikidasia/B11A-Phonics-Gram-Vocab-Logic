import type { WaveDefinition, WordFamily } from '../types';

export const WORD_FAMILIES: Record<string, WordFamily> = {
  '-ight': {
    id: '-ight',
    label: '-ight',
    accentColor: 0xe84a43,
    bannerHex: '#e84a43',
    words: [
      { word: 'light', familyId: '-ight', icon: 'light' },
      { word: 'night', familyId: '-ight', icon: 'night' },
      { word: 'kite', familyId: '-ight', icon: 'kite' },
      { word: 'bright', familyId: '-ight', icon: 'bright' },
      { word: 'knight', familyId: '-ight', icon: 'knight' },
    ],
    decoys: [
      {
        word: 'eight',
        familyId: 'decoy',
        icon: 'eight',
        decoyNote: '"eight" sounds like -ate, not -ight!',
      },
      {
        word: 'weight',
        familyId: 'decoy',
        icon: 'weight',
        decoyNote: '"weight" sounds like -ate, not -ight!',
      },
    ],
  },
  '-ake': {
    id: '-ake',
    label: '-ake',
    accentColor: 0x2b82d9,
    bannerHex: '#2b82d9',
    words: [
      { word: 'cake', familyId: '-ake', icon: 'cake' },
      { word: 'snake', familyId: '-ake', icon: 'snake' },
      { word: 'lake', familyId: '-ake', icon: 'lake' },
      { word: 'rake', familyId: '-ake', icon: 'rake' },
      { word: 'bake', familyId: '-ake', icon: 'bake' },
    ],
    decoys: [
      {
        word: 'have',
        familyId: 'decoy',
        icon: 'have',
        decoyNote: '"have" does not rhyme with -ake!',
      },
      {
        word: 'said',
        familyId: 'decoy',
        icon: 'said',
        decoyNote: '"said" does not rhyme with -ake!',
      },
    ],
  },
  '-own': {
    id: '-own',
    label: '-own',
    accentColor: 0x1ca382,
    bannerHex: '#1ca382',
    words: [
      { word: 'crown', familyId: '-own', icon: 'crown' },
      { word: 'clown', familyId: '-own', icon: 'clown' },
      { word: 'town', familyId: '-own', icon: 'town' },
      { word: 'gown', familyId: '-own', icon: 'gown' },
      { word: 'down', familyId: '-own', icon: 'down' },
    ],
    decoys: [
      {
        word: 'snow',
        familyId: 'decoy',
        icon: 'snow',
        decoyNote: '"snow" ends in -oh, not -own!',
      },
      {
        word: 'crow',
        familyId: 'decoy',
        icon: 'crow',
        decoyNote: '"crow" ends in -oh, not -own!',
      },
    ],
  },
  '-at': {
    id: '-at',
    label: '-at',
    accentColor: 0xe84a43,
    bannerHex: '#e84a43',
    words: [
      { word: 'cat', familyId: '-at', icon: 'cat' },
      { word: 'hat', familyId: '-at', icon: 'hat' },
      { word: 'bat', familyId: '-at', icon: 'bat' },
      { word: 'mat', familyId: '-at', icon: 'mat' },
      { word: 'rat', familyId: '-at', icon: 'rat' },
    ],
    decoys: [
      {
        word: 'car',
        familyId: 'decoy',
        icon: 'car',
        decoyNote: '"car" ends in -ar, not -at!',
      },
      {
        word: 'cap',
        familyId: 'decoy',
        icon: 'cap',
        decoyNote: '"cap" ends in -ap, not -at!',
      },
    ],
  },
  '-op': {
    id: '-op',
    label: '-op',
    accentColor: 0x2b82d9,
    bannerHex: '#2b82d9',
    words: [
      { word: 'hop', familyId: '-op', icon: 'hop' },
      { word: 'mop', familyId: '-op', icon: 'mop' },
      { word: 'top', familyId: '-op', icon: 'top' },
      { word: 'pop', familyId: '-op', icon: 'pop' },
      { word: 'stop', familyId: '-op', icon: 'stop' },
    ],
    decoys: [
      {
        word: 'dog',
        familyId: 'decoy',
        icon: 'dog',
        decoyNote: '"dog" ends in -og, not -op!',
      },
      {
        word: 'box',
        familyId: 'decoy',
        icon: 'box',
        decoyNote: '"box" ends in -ox, not -op!',
      },
    ],
  },
  '-ug': {
    id: '-ug',
    label: '-ug',
    accentColor: 0x1ca382,
    bannerHex: '#1ca382',
    words: [
      { word: 'bug', familyId: '-ug', icon: 'bug' },
      { word: 'mug', familyId: '-ug', icon: 'mug' },
      { word: 'rug', familyId: '-ug', icon: 'rug' },
      { word: 'jug', familyId: '-ug', icon: 'jug' },
      { word: 'hug', familyId: '-ug', icon: 'hug' },
    ],
    decoys: [
      {
        word: 'sun',
        familyId: 'decoy',
        icon: 'sun',
        decoyNote: '"sun" ends in -un, not -ug!',
      },
      {
        word: 'cup',
        familyId: 'decoy',
        icon: 'cup',
        decoyNote: '"cup" ends in -up, not -ug!',
      },
    ],
  },
  '-in': {
    id: '-in',
    label: '-in',
    accentColor: 0xe84a43,
    bannerHex: '#e84a43',
    words: [
      { word: 'pin', familyId: '-in', icon: 'pin' },
      { word: 'fin', familyId: '-in', icon: 'fin' },
      { word: 'bin', familyId: '-in', icon: 'bin' },
      { word: 'win', familyId: '-in', icon: 'win' },
      { word: 'tin', familyId: '-in', icon: 'tin' },
    ],
    decoys: [
      {
        word: 'pine',
        familyId: 'decoy',
        icon: 'pine',
        decoyNote: '"pine" has a long I, not -in!',
      },
    ],
  },
  '-ed': {
    id: '-ed',
    label: '-ed',
    accentColor: 0x2b82d9,
    bannerHex: '#2b82d9',
    words: [
      { word: 'bed', familyId: '-ed', icon: 'bed' },
      { word: 'red', familyId: '-ed', icon: 'red' },
      { word: 'sled', familyId: '-ed', icon: 'sled' },
      { word: 'shed', familyId: '-ed', icon: 'shed' },
    ],
    decoys: [
      {
        word: 'bead',
        familyId: 'decoy',
        icon: 'bead',
        decoyNote: '"bead" has a long E, not -ed!',
      },
    ],
  },
  '-an': {
    id: '-an',
    label: '-an',
    accentColor: 0x1ca382,
    bannerHex: '#1ca382',
    words: [
      { word: 'fan', familyId: '-an', icon: 'fan' },
      { word: 'van', familyId: '-an', icon: 'van' },
      { word: 'pan', familyId: '-an', icon: 'pan' },
      { word: 'can', familyId: '-an', icon: 'can' },
    ],
    decoys: [
      {
        word: 'ant',
        familyId: 'decoy',
        icon: 'ant',
        decoyNote: '"ant" ends in -nt, not -an!',
      },
    ],
  },
};

export const WAVE_DEFINITIONS: WaveDefinition[] = [
  {
    waveNumber: 1,
    title: 'Morning Shift',
    families: ['-ight', '-ake', '-own'],
    conveyorSpeed: 54,
    spawnInterval: 2.8,
    decoyChance: 0.22,
    goldChance: 0.14,
    bargesToClear: 3,
  },
  {
    waveNumber: 2,
    title: 'Midday Tide',
    families: ['-at', '-op', '-ug'],
    conveyorSpeed: 62,
    spawnInterval: 2.5,
    decoyChance: 0.24,
    goldChance: 0.16,
    bargesToClear: 3,
  },
  {
    waveNumber: 3,
    title: 'Golden Sunset',
    families: ['-in', '-ed', '-an'],
    conveyorSpeed: 70,
    spawnInterval: 2.3,
    decoyChance: 0.25,
    goldChance: 0.18,
    bargesToClear: 3,
  },
  {
    waveNumber: 4,
    title: 'Harbor Master',
    families: ['-ight', '-at', '-ug'],
    conveyorSpeed: 76,
    spawnInterval: 2.15,
    decoyChance: 0.26,
    goldChance: 0.2,
    bargesToClear: 4,
  },
  {
    waveNumber: 5,
    title: 'Captain Rush',
    families: ['-ake', '-own', '-op'],
    conveyorSpeed: 82,
    spawnInterval: 2.0,
    decoyChance: 0.28,
    goldChance: 0.22,
    bargesToClear: 4,
  },
];

export function getWaveDefinition(waveNumber: number): WaveDefinition {
  if (waveNumber <= WAVE_DEFINITIONS.length) {
    return WAVE_DEFINITIONS[waveNumber - 1];
  }
  const allIds = Object.keys(WORD_FAMILIES);
  const offset = (waveNumber * 2) % allIds.length;
  const f0 = allIds[offset % allIds.length];
  const f1 = allIds[(offset + 3) % allIds.length];
  const f2 = allIds[(offset + 6) % allIds.length];
  return {
    waveNumber,
    title: `Harbor Shift ${waveNumber}`,
    families: [f0, f1, f2],
    conveyorSpeed: Math.min(104, 82 + (waveNumber - 5) * 4),
    spawnInterval: Math.max(1.65, 2.0 - (waveNumber - 5) * 0.06),
    decoyChance: 0.28,
    goldChance: 0.24,
    bargesToClear: 4,
  };
}
