import type { LevelConfig, PartOfSpeech, WordChip } from '../types';

export interface RoleMeta {
  label: string;
  icon: string;
  shortHelp: string;
  hintDesc: string;
  colorHex: string;
}

export const ROLE_META: Record<PartOfSpeech, RoleMeta> = {
  noun: {
    label: 'Noun',
    icon: '🏠',
    shortHelp: 'person, place, or thing',
    hintDesc: 'a Noun that names a person, place, or thing',
    colorHex: '#d97706',
  },
  adjective: {
    label: 'Adjective',
    icon: '🎨',
    shortHelp: 'describes a noun',
    hintDesc: 'an Adjective that describes how something looks or feels',
    colorHex: '#0284c7',
  },
  verb: {
    label: 'Verb',
    icon: '⚡',
    shortHelp: 'action word',
    hintDesc: 'a Verb that shows an action',
    colorHex: '#059669',
  },
  adverb: {
    label: 'Adverb',
    icon: '✨',
    shortHelp: 'how or how fast',
    hintDesc: 'an Adverb that tells how or how fast the action happens',
    colorHex: '#9333ea',
  },
};

export function buildWrongSlotHint(chip: WordChip, expectedRole: PartOfSpeech): string {
  const actual = ROLE_META[chip.role];
  const expected = ROLE_META[expectedRole];
  return `❄️ Frozen! "${chip.text}" is ${actual.hintDesc} — try ${expected.hintDesc}!`;
}

export function buildCompassSlotTip(expectedRole: PartOfSpeech): string {
  const meta = ROLE_META[expectedRole];
  return `🧭 Hint Compass: This slot needs ${meta.hintDesc} (${meta.icon} ${meta.label})!`;
}

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    title: 'Morning Wake-Up',
    prompt: 'Spawn a villager and give them an action!',
    leadWord: 'The',
    slots: [
      { id: 's1', role: 'noun' },
      { id: 's2', role: 'verb' },
    ],
    chips: [
      { id: 'c1_baker', text: 'Baker', role: 'noun', effectKey: 'baker' },
      { id: 'c1_dances', text: 'dances', role: 'verb', effectKey: 'dances' },
      { id: 'c1_golden', text: 'Golden', role: 'adjective', effectKey: 'golden' },
      { id: 'c1_quickly', text: 'quickly', role: 'adverb', effectKey: 'quickly' },
    ],
  },
  {
    id: 2,
    title: 'Puppy Plaza',
    prompt: 'Bring a playful friend onto the meadow!',
    leadWord: 'The',
    slots: [
      { id: 's1', role: 'noun' },
      { id: 's2', role: 'verb' },
    ],
    chips: [
      { id: 'c2_pup', text: 'Pup', role: 'noun', effectKey: 'pup' },
      { id: 'c2_frog', text: 'Frog', role: 'noun', effectKey: 'frog' },
      { id: 'c2_bounces', text: 'bounces', role: 'verb', effectKey: 'bounces' },
      { id: 'c2_marches', text: 'marches', role: 'verb', effectKey: 'marches' },
      { id: 'c2_sparkly', text: 'Sparkly', role: 'adjective', effectKey: 'sparkly' },
    ],
  },
  {
    id: 3,
    title: 'Painted Windmill',
    prompt: 'Add an Adjective to paint the town scene!',
    leadWord: 'The',
    slots: [
      { id: 's1', role: 'adjective' },
      { id: 's2', role: 'noun' },
      { id: 's3', role: 'verb' },
    ],
    chips: [
      { id: 'c3_golden', text: 'Golden', role: 'adjective', effectKey: 'golden' },
      { id: 'c3_giant', text: 'Giant', role: 'adjective', effectKey: 'giant' },
      { id: 'c3_windmill', text: 'Windmill', role: 'noun', effectKey: 'windmill' },
      { id: 'c3_spins', text: 'spins', role: 'verb', effectKey: 'spins' },
      { id: 'c3_gently', text: 'gently', role: 'adverb', effectKey: 'gently' },
    ],
  },
  {
    id: 4,
    title: 'Splashy Square',
    prompt: 'Paint a trait, spawn a landmark, and animate it!',
    leadWord: 'The',
    slots: [
      { id: 's1', role: 'adjective' },
      { id: 's2', role: 'noun' },
      { id: 's3', role: 'verb' },
    ],
    chips: [
      { id: 'c4_sparkly', text: 'Sparkly', role: 'adjective', effectKey: 'sparkly' },
      { id: 'c4_crimson', text: 'Crimson', role: 'adjective', effectKey: 'crimson' },
      { id: 'c4_fountain', text: 'Fountain', role: 'noun', effectKey: 'fountain' },
      { id: 'c4_frog', text: 'Frog', role: 'noun', effectKey: 'frog' },
      { id: 'c4_splashes', text: 'splashes', role: 'verb', effectKey: 'splashes' },
      { id: 'c4_slowly', text: 'slowly', role: 'adverb', effectKey: 'slowly' },
    ],
  },
  {
    id: 5,
    title: 'Market Delivery',
    prompt: 'Add an Adverb to tune the motion speed!',
    leadWord: 'The',
    slots: [
      { id: 's1', role: 'noun' },
      { id: 's2', role: 'verb' },
      { id: 's3', role: 'adverb' },
    ],
    chips: [
      { id: 'c5_cart', text: 'Cart', role: 'noun', effectKey: 'cart' },
      { id: 'c5_pup', text: 'Pup', role: 'noun', effectKey: 'pup' },
      { id: 'c5_marches', text: 'marches', role: 'verb', effectKey: 'marches' },
      { id: 'c5_bounces', text: 'bounces', role: 'verb', effectKey: 'bounces' },
      { id: 'c5_quickly', text: 'quickly', role: 'adverb', effectKey: 'quickly' },
      { id: 'c5_wildly', text: 'wildly', role: 'adverb', effectKey: 'wildly' },
      { id: 'c5_tiny', text: 'Tiny', role: 'adjective', effectKey: 'tiny' },
    ],
  },
  {
    id: 6,
    title: 'Storybook Festival',
    prompt: 'Build a full 4-part living sentence!',
    leadWord: 'The',
    slots: [
      { id: 's1', role: 'adjective' },
      { id: 's2', role: 'noun' },
      { id: 's3', role: 'verb' },
      { id: 's4', role: 'adverb' },
    ],
    chips: [
      { id: 'c6_tiny', text: 'Tiny', role: 'adjective', effectKey: 'tiny' },
      { id: 'c6_golden', text: 'Golden', role: 'adjective', effectKey: 'golden' },
      { id: 'c6_baker', text: 'Baker', role: 'noun', effectKey: 'baker' },
      { id: 'c6_dances', text: 'dances', role: 'verb', effectKey: 'dances' },
      { id: 'c6_spins', text: 'spins', role: 'verb', effectKey: 'spins' },
      { id: 'c6_happily', text: 'happily', role: 'adverb', effectKey: 'happily' },
      { id: 'c6_quickly', text: 'quickly', role: 'adverb', effectKey: 'quickly' },
    ],
  },
  {
    id: 7,
    title: 'Twilight Meadow',
    prompt: 'Direct a cozy evening scene in the village!',
    leadWord: 'The',
    slots: [
      { id: 's1', role: 'adjective' },
      { id: 's2', role: 'noun' },
      { id: 's3', role: 'verb' },
      { id: 's4', role: 'adverb' },
    ],
    chips: [
      { id: 'c7_sleepy', text: 'Sleepy', role: 'adjective', effectKey: 'sleepy' },
      { id: 'c7_giant', text: 'Giant', role: 'adjective', effectKey: 'giant' },
      { id: 'c7_frog', text: 'Frog', role: 'noun', effectKey: 'frog' },
      { id: 'c7_pup', text: 'Pup', role: 'noun', effectKey: 'pup' },
      { id: 'c7_naps', text: 'naps', role: 'verb', effectKey: 'naps' },
      { id: 'c7_gently', text: 'gently', role: 'adverb', effectKey: 'gently' },
      { id: 'c7_slowly', text: 'slowly', role: 'adverb', effectKey: 'slowly' },
    ],
  },
  {
    id: 8,
    title: 'Grand Harvest Finale',
    prompt: 'Direct the grand finale for the whole town!',
    leadWord: 'The',
    slots: [
      { id: 's1', role: 'adjective' },
      { id: 's2', role: 'noun' },
      { id: 's3', role: 'verb' },
      { id: 's4', role: 'adverb' },
    ],
    chips: [
      { id: 'c8_sparkly', text: 'Sparkly', role: 'adjective', effectKey: 'sparkly' },
      { id: 'c8_crimson', text: 'Crimson', role: 'adjective', effectKey: 'crimson' },
      { id: 'c8_windmill', text: 'Windmill', role: 'noun', effectKey: 'windmill' },
      { id: 'c8_cart', text: 'Cart', role: 'noun', effectKey: 'cart' },
      { id: 'c8_spins', text: 'spins', role: 'verb', effectKey: 'spins' },
      { id: 'c8_dances', text: 'dances', role: 'verb', effectKey: 'dances' },
      { id: 'c8_wildly', text: 'wildly', role: 'adverb', effectKey: 'wildly' },
      { id: 'c8_happily', text: 'happily', role: 'adverb', effectKey: 'happily' },
    ],
  },
];
