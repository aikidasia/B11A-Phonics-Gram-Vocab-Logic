import {
  ForgeQuest,
  LiteraryDevice,
  MixerComparison,
  MixerSubject,
  SparkQuestion,
} from '../types';

export const DEVICE_META: Record<
  LiteraryDevice,
  { label: string; shortHint: string; badgeColor: string; hex: number }
> = {
  simile: {
    label: 'Simile',
    shortHint: 'uses "like" or "as"',
    badgeColor: '#84ead9',
    hex: 0x6cd6c4,
  },
  metaphor: {
    label: 'Metaphor',
    shortHint: 'says it IS another thing',
    badgeColor: '#fad385',
    hex: 0xf4c468,
  },
  personification: {
    label: 'Personification',
    shortHint: 'gives human actions',
    badgeColor: '#f9a8bc',
    hex: 0xef8fa7,
  },
};

export const SPARK_QUESTIONS: SparkQuestion[] = [
  // ---- SIMILES ----
  {
    id: 'sim-1',
    text: 'The crescent moon glowed like a silver coin in the velvet sky.',
    device: 'simile',
    cluePhrase: 'like a silver coin',
    explanation: 'It uses "like" to compare the moon to a silver coin — that makes a Simile!',
    motifKey: 'moon_lens',
    accentColor: 0x9be7db,
  },
  {
    id: 'sim-2',
    text: 'The winding river sparkled like a ribbon of melted glass.',
    device: 'simile',
    cluePhrase: 'like a ribbon',
    explanation: 'Comparing the river to a ribbon using "like" is a Simile!',
    motifKey: 'river_wave',
    accentColor: 0x6cd6c4,
  },
  {
    id: 'sim-3',
    text: 'The afternoon sun was as warm as a freshly baked loaf of bread.',
    device: 'simile',
    cluePhrase: 'as warm as',
    explanation: 'Comparing two things with "as ... as" creates a Simile!',
    motifKey: 'sun_emblem',
    accentColor: 0xf6c978,
  },
  {
    id: 'sim-4',
    text: 'Thunder rumbled across the hills like a sleepy lion.',
    device: 'simile',
    cluePhrase: 'like a sleepy lion',
    explanation: 'Using "like" to compare thunder to a sleepy lion is a Simile!',
    motifKey: 'storm_cloud',
    accentColor: 0xa78bfa,
  },
  {
    id: 'sim-5',
    text: 'The weeping willow swayed as gracefully as a dancer in silk.',
    device: 'simile',
    cluePhrase: 'as gracefully as',
    explanation: 'Notice "as gracefully as" — comparing with "as" makes a Simile!',
    motifKey: 'willow_tree',
    accentColor: 0x7dd3b0,
  },
  {
    id: 'sim-6',
    text: 'The evening breeze drifted through the meadow like a soft feather.',
    device: 'simile',
    cluePhrase: 'like a soft feather',
    explanation: 'It compares the breeze to a feather using "like" — a Simile!',
    motifKey: 'wind_ribbon',
    accentColor: 0xf7d59c,
  },
  {
    id: 'sim-7',
    text: 'Lantern stars shimmered as brightly as scattered diamonds.',
    device: 'simile',
    cluePhrase: 'as brightly as',
    explanation: 'Comparing stars to diamonds with "as ... as" is a Simile!',
    motifKey: 'star_lantern',
    accentColor: 0xffe49e,
  },
  {
    id: 'sim-8',
    text: 'Raindrops tapped on the windowpane like tiny silver drums.',
    device: 'simile',
    cluePhrase: 'like tiny silver drums',
    explanation: 'The word "like" connects raindrops and drums — a Simile!',
    motifKey: 'storm_cloud',
    accentColor: 0x8cc8e8,
  },

  // ---- METAPHORS ----
  {
    id: 'met-1',
    text: 'The moon is a glowing pearl resting on a dark velvet pillow.',
    device: 'metaphor',
    cluePhrase: 'is a glowing pearl',
    explanation: 'It says the moon IS a glowing pearl directly (no "like" or "as") — a Metaphor!',
    motifKey: 'moon_lens',
    accentColor: 0xf6c978,
  },
  {
    id: 'met-2',
    text: 'The golden sun is a warm lantern lighting the morning valley.',
    device: 'metaphor',
    cluePhrase: 'is a warm lantern',
    explanation: 'Calling the sun "a warm lantern" directly makes a Metaphor!',
    motifKey: 'sun_emblem',
    accentColor: 0xffc66d,
  },
  {
    id: 'met-3',
    text: 'The quiet river is a winding highway of starlight and lilies.',
    device: 'metaphor',
    cluePhrase: 'is a winding highway',
    explanation: 'It directly says the river IS a highway — that is a Metaphor!',
    motifKey: 'river_wave',
    accentColor: 0x6cd6c4,
  },
  {
    id: 'met-4',
    text: 'The tall willow tree is a green umbrella over the brook.',
    device: 'metaphor',
    cluePhrase: 'is a green umbrella',
    explanation: 'Saying the willow IS an umbrella without "like" or "as" is a Metaphor!',
    motifKey: 'willow_tree',
    accentColor: 0x7dd3b0,
  },
  {
    id: 'met-5',
    text: 'The storm cloud is a rumbling castle floating across the dusk.',
    device: 'metaphor',
    cluePhrase: 'is a rumbling castle',
    explanation: 'Directly naming the storm cloud a castle is a Metaphor!',
    motifKey: 'storm_cloud',
    accentColor: 0xb197fc,
  },
  {
    id: 'met-6',
    text: 'The night stars are tiny fireflies trapped in a jar of twilight.',
    device: 'metaphor',
    cluePhrase: 'are tiny fireflies',
    explanation: 'Saying the stars ARE fireflies directly creates a Metaphor!',
    motifKey: 'star_lantern',
    accentColor: 0xffe08a,
  },
  {
    id: 'met-7',
    text: 'The autumn wind is an invisible broom sweeping the garden path.',
    device: 'metaphor',
    cluePhrase: 'is an invisible broom',
    explanation: 'Calling the wind an invisible broom directly makes a Metaphor!',
    motifKey: 'wind_ribbon',
    accentColor: 0xf5b87a,
  },
  {
    id: 'met-8',
    text: 'The twilight sky is a watercolor painting of rose and indigo.',
    device: 'metaphor',
    cluePhrase: 'is a watercolor painting',
    explanation: 'It says the sky IS a painting directly — that is a Metaphor!',
    motifKey: 'star_lantern',
    accentColor: 0xf39bb0,
  },

  // ---- PERSONIFICATION ----
  {
    id: 'per-1',
    text: 'The evening wind whispered ancient secrets through the valley.',
    device: 'personification',
    cluePhrase: 'whispered ancient secrets',
    explanation: 'Wind cannot really whisper secrets — giving it a human action is Personification!',
    motifKey: 'wind_ribbon',
    accentColor: 0xf59bb0,
  },
  {
    id: 'per-2',
    text: 'The weeping willow danced happily along the misty riverbank.',
    device: 'personification',
    cluePhrase: 'danced happily',
    explanation: 'Trees do not dance happily — giving human feelings and actions is Personification!',
    motifKey: 'willow_tree',
    accentColor: 0x82e0aa,
  },
  {
    id: 'per-3',
    text: 'The friendly sun smiled down and woke the sleepy wildflowers.',
    device: 'personification',
    cluePhrase: 'smiled down',
    explanation: 'Giving the sun a human smile and calling flowers sleepy is Personification!',
    motifKey: 'sun_emblem',
    accentColor: 0xffcf77,
  },
  {
    id: 'per-4',
    text: 'The playful river giggled as it leaped over smooth pebbles.',
    device: 'personification',
    cluePhrase: 'giggled',
    explanation: 'A river cannot giggle — giving it a human sound is Personification!',
    motifKey: 'river_wave',
    accentColor: 0x76e0d0,
  },
  {
    id: 'per-5',
    text: 'The grumpy storm cloud grumbled and tossed golden sparks.',
    device: 'personification',
    cluePhrase: 'grumbled',
    explanation: 'Describing a cloud as grumpy and grumbling is Personification!',
    motifKey: 'storm_cloud',
    accentColor: 0xb794f4,
  },
  {
    id: 'per-6',
    text: 'The silver moon tiptoed quietly across the starry rooftops.',
    device: 'personification',
    cluePhrase: 'tiptoed quietly',
    explanation: 'The moon cannot tiptoe — giving it a human action is Personification!',
    motifKey: 'moon_lens',
    accentColor: 0xd6bcfa,
  },
  {
    id: 'per-7',
    text: 'The golden stars winked at the young poet from the twilight sky.',
    device: 'personification',
    cluePhrase: 'winked',
    explanation: 'Stars do not really wink — giving them a human gesture is Personification!',
    motifKey: 'star_lantern',
    accentColor: 0xf9a8bc,
  },
  {
    id: 'per-8',
    text: 'The gentle breeze hugged the tall grass before dusk settled.',
    device: 'personification',
    cluePhrase: 'hugged',
    explanation: 'A breeze cannot hug — giving it a human action is Personification!',
    motifKey: 'wind_ribbon',
    accentColor: 0xf5a3b8,
  },
];

export const MIXER_SUBJECTS: MixerSubject[] = [
  {
    id: 'moon',
    label: 'The Moon',
    motifKey: 'moon_lens',
    zone: 'upper-left',
    accentColor: 0xdbeafe,
    skyTint: 0xd8d0ff,
  },
  {
    id: 'sun',
    label: 'The Sun',
    motifKey: 'sun_emblem',
    zone: 'upper-right',
    accentColor: 0xffd17a,
    skyTint: 0xffe8cc,
  },
  {
    id: 'wind',
    label: 'The Wind',
    motifKey: 'wind_ribbon',
    zone: 'center-sky',
    accentColor: 0xf6c992,
    skyTint: 0xf5e2dc,
  },
  {
    id: 'willow',
    label: 'The Willow',
    motifKey: 'willow_tree',
    zone: 'lower-left',
    accentColor: 0x86e0be,
    skyTint: 0xdcf4eb,
  },
  {
    id: 'river',
    label: 'The River',
    motifKey: 'river_wave',
    zone: 'center-low',
    accentColor: 0x72dfd0,
    skyTint: 0xd9f2f7,
  },
  {
    id: 'storm',
    label: 'The Storm',
    motifKey: 'storm_cloud',
    zone: 'upper-right',
    accentColor: 0xb799ff,
    skyTint: 0xc9c2f0,
  },
  {
    id: 'stars',
    label: 'The Stars',
    motifKey: 'star_lantern',
    zone: 'upper-left',
    accentColor: 0xffe49e,
    skyTint: 0xe6d6ff,
  },
];

export const MIXER_COMPARISONS: MixerComparison[] = [
  // Simile comparisons
  {
    id: 'cmp-sim-1',
    device: 'simile',
    phrase: 'glows like a silver coin',
    motion: 'shimmer',
    glowColor: 0x84ead9,
  },
  {
    id: 'cmp-sim-2',
    device: 'simile',
    phrase: 'swirls like a silk ribbon',
    motion: 'sway',
    glowColor: 0xf5b3c4,
  },
  {
    id: 'cmp-sim-3',
    device: 'simile',
    phrase: 'shines as bright as a golden lantern',
    motion: 'pulse',
    glowColor: 0xffd678,
  },
  {
    id: 'cmp-sim-4',
    device: 'simile',
    phrase: 'drifts like a painted dream',
    motion: 'float',
    glowColor: 0xb799ff,
  },
  {
    id: 'cmp-sim-5',
    device: 'simile',
    phrase: 'ripples like melted starlight',
    motion: 'ripple',
    glowColor: 0x72dfd0,
  },

  // Metaphor comparisons
  {
    id: 'cmp-met-1',
    device: 'metaphor',
    phrase: 'is a luminous treasure in the twilight',
    motion: 'shimmer',
    glowColor: 0xffd678,
  },
  {
    id: 'cmp-met-2',
    device: 'metaphor',
    phrase: 'is a velvet melody of gold and rose',
    motion: 'float',
    glowColor: 0xf59bb0,
  },
  {
    id: 'cmp-met-3',
    device: 'metaphor',
    phrase: 'is a glowing compass for dreamers',
    motion: 'spin',
    glowColor: 0x84ead9,
  },
  {
    id: 'cmp-met-4',
    device: 'metaphor',
    phrase: 'is an enchanted brushstroke of light',
    motion: 'pulse',
    glowColor: 0xf7c572,
  },
  {
    id: 'cmp-met-5',
    device: 'metaphor',
    phrase: 'is a shimmering bridge across the sky',
    motion: 'ripple',
    glowColor: 0xa78bfa,
  },

  // Personification comparisons
  {
    id: 'cmp-per-1',
    device: 'personification',
    phrase: 'whispers cozy secrets to the hills',
    motion: 'float',
    glowColor: 0xf59bb0,
  },
  {
    id: 'cmp-per-2',
    device: 'personification',
    phrase: 'dances joyfully beneath the stars',
    motion: 'sway',
    glowColor: 0x86e0be,
  },
  {
    id: 'cmp-per-3',
    device: 'personification',
    phrase: 'sings a gentle lullaby to the valley',
    motion: 'ripple',
    glowColor: 0x72dfd0,
  },
  {
    id: 'cmp-per-4',
    device: 'personification',
    phrase: 'winks playfully at the evening poet',
    motion: 'pulse',
    glowColor: 0xffd678,
  },
  {
    id: 'cmp-per-5',
    device: 'personification',
    phrase: 'paints glowing petals across the dusk',
    motion: 'shimmer',
    glowColor: 0xf497b6,
  },
];

export const FORGE_QUESTS: ForgeQuest[] = [
  { subjectId: 'moon', device: 'simile', label: 'Bonus: Forge a Simile for The Moon!' },
  { subjectId: 'wind', device: 'personification', label: 'Bonus: Bring The Wind to life with Personification!' },
  { subjectId: 'river', device: 'metaphor', label: 'Bonus: Forge a Metaphor for The River!' },
  { subjectId: 'willow', device: 'personification', label: 'Bonus: Craft a Personification for The Willow!' },
  { subjectId: 'sun', device: 'metaphor', label: 'Bonus: Forge a Metaphor for The Sun!' },
  { subjectId: 'storm', device: 'simile', label: 'Bonus: Forge a Simile for The Storm!' },
  { subjectId: 'stars', device: 'personification', label: 'Bonus: Bring The Stars to life with Personification!' },
];

export function formatPoeticLine(
  subject: MixerSubject,
  comparison: MixerComparison,
): string {
  // Handle plural "The Stars" gracefully with singular/plural verb adjustment
  let phrase = comparison.phrase;
  if (subject.id === 'stars') {
    if (phrase.startsWith('is ')) {
      phrase = 'are ' + phrase.slice(3).replace(/^a |^an /, '');
    } else if (phrase.startsWith('glows ')) {
      phrase = 'glow ' + phrase.slice(6);
    } else if (phrase.startsWith('swirls ')) {
      phrase = 'swirl ' + phrase.slice(7);
    } else if (phrase.startsWith('shines ')) {
      phrase = 'shine ' + phrase.slice(7);
    } else if (phrase.startsWith('drifts ')) {
      phrase = 'drift ' + phrase.slice(7);
    } else if (phrase.startsWith('ripples ')) {
      phrase = 'ripple ' + phrase.slice(8);
    } else if (phrase.startsWith('whispers ')) {
      phrase = 'whisper ' + phrase.slice(9);
    } else if (phrase.startsWith('dances ')) {
      phrase = 'dance ' + phrase.slice(7);
    } else if (phrase.startsWith('sings ')) {
      phrase = 'sing ' + phrase.slice(6);
    } else if (phrase.startsWith('winks ')) {
      phrase = 'wink ' + phrase.slice(6);
    } else if (phrase.startsWith('paints ')) {
      phrase = 'paint ' + phrase.slice(7);
    }
  }
  return `${subject.label} ${phrase}.`;
}
