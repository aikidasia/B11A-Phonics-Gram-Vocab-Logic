import { DispatchConfig } from '../types';

export const CABLE_PALETTE = {
  crimson: { hex: '#c94338', num: 0xc94338 },
  cobalt: { hex: '#34689c', num: 0x34689c },
  emerald: { hex: '#2f825b', num: 0x2f825b },
  ochre: { hex: '#c98824', num: 0xc98824 },
  plum: { hex: '#7f4485', num: 0x7f4485 },
};

export const DISPATCHES: DispatchConfig[] = [
  {
    id: 'bare_feet',
    code: 'DISPATCH #01',
    sender: 'RANGER BARNABY',
    isTongueTwister: false,
    crackleEnabled: false,
    comicId: 'bare_feet',
    segments: [
      { type: 'text', text: 'The hiker walked with ' },
      { type: 'blank', blankIndex: 0, answer: 'bare' },
      { type: 'text', text: ' feet on the trail.' },
    ],
    choices: [
      { id: 'c1', word: 'bare', color: CABLE_PALETTE.cobalt.num, colorHex: CABLE_PALETTE.cobalt.hex },
      { id: 'c2', word: 'bear', color: CABLE_PALETTE.crimson.num, colorHex: CABLE_PALETTE.crimson.hex },
    ],
    wrongGags: {
      bear: {
        headline: 'BEAR FEET?!',
        subline: 'GRRR! Those fuzzy paws will not fit in boots!',
        sfx: 'boing',
      },
    },
    hint: 'Hint: "bare" means uncovered; "bear" is the furry forest animal.',
  },
  {
    id: 'flower_pot',
    code: 'DISPATCH #02',
    sender: 'GARDENER MAYA',
    isTongueTwister: false,
    crackleEnabled: false,
    comicId: 'flower_pot',
    segments: [
      { type: 'text', text: 'Maya watered the bright ' },
      { type: 'blank', blankIndex: 0, answer: 'flower' },
      { type: 'text', text: ' in the pot.' },
    ],
    choices: [
      { id: 'c1', word: 'flour', color: CABLE_PALETTE.ochre.num, colorHex: CABLE_PALETTE.ochre.hex },
      { id: 'c2', word: 'flower', color: CABLE_PALETTE.emerald.num, colorHex: CABLE_PALETTE.emerald.hex },
    ],
    wrongGags: {
      flour: {
        headline: 'FLOUR POT?!',
        subline: 'POOF! A baker\'s sack of dough powder erupted!',
        sfx: 'boing',
      },
    },
    hint: 'Hint: "flower" grows in a garden; "flour" is used for baking.',
  },
  {
    id: 'brave_knight',
    code: 'DISPATCH #03',
    sender: 'ROYAL HERALD',
    isTongueTwister: false,
    crackleEnabled: false,
    comicId: 'brave_knight',
    segments: [
      { type: 'text', text: 'The brave ' },
      { type: 'blank', blankIndex: 0, answer: 'knight' },
      { type: 'text', text: ' rode a white horse.' },
    ],
    choices: [
      { id: 'c1', word: 'night', color: CABLE_PALETTE.plum.num, colorHex: CABLE_PALETTE.plum.hex },
      { id: 'c2', word: 'knight', color: CABLE_PALETTE.cobalt.num, colorHex: CABLE_PALETTE.cobalt.hex },
    ],
    wrongGags: {
      night: {
        headline: 'SLEEPY NIGHT?!',
        subline: 'ZZZ... The starry moon is snoring in the saddle!',
        sfx: 'buzz',
      },
    },
    hint: 'Hint: "knight" is an armored hero; "night" is when the stars come out.',
  },
  {
    id: 'puppy_tail',
    code: 'DISPATCH #04',
    sender: 'KENNEL CLUB',
    isTongueTwister: false,
    crackleEnabled: true,
    comicId: 'puppy_tail',
    segments: [
      { type: 'text', text: 'The happy puppy wagged its fluffy ' },
      { type: 'blank', blankIndex: 0, answer: 'tail' },
      { type: 'text', text: '.' },
    ],
    choices: [
      { id: 'c1', word: 'tail', color: CABLE_PALETTE.ochre.num, colorHex: CABLE_PALETTE.ochre.hex },
      { id: 'c2', word: 'tale', color: CABLE_PALETTE.crimson.num, colorHex: CABLE_PALETTE.crimson.hex },
    ],
    wrongGags: {
      tale: {
        headline: 'FAIRY TALE?!',
        subline: 'FLAP! A storybook is wagging behind the pup!',
        sfx: 'boing',
      },
    },
    hint: 'Hint: "tail" is part of an animal; "tale" is a story.',
  },
  {
    id: 'lunch_pear',
    code: 'DISPATCH #05',
    sender: 'CAFETERIA CHEF',
    isTongueTwister: false,
    crackleEnabled: true,
    comicId: 'lunch_pear',
    segments: [
      { type: 'text', text: 'Leo packed a juicy green ' },
      { type: 'blank', blankIndex: 0, answer: 'pear' },
      { type: 'text', text: ' for lunch.' },
    ],
    choices: [
      { id: 'c1', word: 'pair', color: CABLE_PALETTE.crimson.num, colorHex: CABLE_PALETTE.crimson.hex },
      { id: 'c2', word: 'pear', color: CABLE_PALETTE.emerald.num, colorHex: CABLE_PALETTE.emerald.hex },
    ],
    wrongGags: {
      pair: {
        headline: 'SHOE LUNCH?!',
        subline: 'SQUEAK! A pair of sneakers will not taste sweet!',
        sfx: 'boing',
      },
    },
    hint: 'Hint: "pear" is a sweet fruit; "pair" means two matching things.',
  },
  {
    id: 'blue_sea',
    code: 'DISPATCH #06',
    sender: 'CAPTAIN FINN',
    isTongueTwister: false,
    crackleEnabled: true,
    comicId: 'blue_sea',
    segments: [
      { type: 'text', text: 'The sailboat drifted across the blue ' },
      { type: 'blank', blankIndex: 0, answer: 'sea' },
      { type: 'text', text: '.' },
    ],
    choices: [
      { id: 'c1', word: 'see', color: CABLE_PALETTE.plum.num, colorHex: CABLE_PALETTE.plum.hex },
      { id: 'c2', word: 'sea', color: CABLE_PALETTE.cobalt.num, colorHex: CABLE_PALETTE.cobalt.hex },
    ],
    wrongGags: {
      see: {
        headline: 'GIANT EYES?!',
        subline: 'BLINK! Giant eyeballs are staring up at the hull!',
        sfx: 'buzz',
      },
    },
    hint: 'Hint: "sea" is the ocean; "see" means to look with your eyes.',
  },
  {
    id: 'write_card',
    code: 'DISPATCH #07',
    sender: 'POSTMASTER DOT',
    isTongueTwister: false,
    crackleEnabled: true,
    comicId: 'write_card',
    segments: [
      { type: 'text', text: 'Please ' },
      { type: 'blank', blankIndex: 0, answer: 'write' },
      { type: 'text', text: ' your name on the card.' },
    ],
    choices: [
      { id: 'c1', word: 'right', color: CABLE_PALETTE.emerald.num, colorHex: CABLE_PALETTE.emerald.hex },
      { id: 'c2', word: 'write', color: CABLE_PALETTE.cobalt.num, colorHex: CABLE_PALETTE.cobalt.hex },
    ],
    wrongGags: {
      right: {
        headline: 'TURN RIGHT?!',
        subline: 'CLANG! A giant traffic arrow slammed onto the card!',
        sfx: 'boing',
      },
    },
    hint: 'Hint: "write" means putting words on paper; "right" is a direction.',
  },
  {
    id: 'picnic_their',
    code: 'DISPATCH #08',
    sender: 'PARKS OFFICE',
    isTongueTwister: true,
    crackleEnabled: true,
    comicId: 'picnic_their',
    segments: [
      { type: 'blank', blankIndex: 0, answer: "They're" },
      { type: 'text', text: ' bringing ' },
      { type: 'blank', blankIndex: 1, answer: 'their' },
      { type: 'text', text: ' picnic basket!' },
    ],
    choices: [
      { id: 'c1', word: 'their', color: CABLE_PALETTE.ochre.num, colorHex: CABLE_PALETTE.ochre.hex },
      { id: 'c2', word: 'there', color: CABLE_PALETTE.crimson.num, colorHex: CABLE_PALETTE.crimson.hex },
      { id: 'c3', word: "They're", color: CABLE_PALETTE.cobalt.num, colorHex: CABLE_PALETTE.cobalt.hex },
    ],
    wrongGags: {
      there: {
        headline: 'OVER THERE?!',
        subline: 'A giant wooden signpost is trying to carry lunch!',
        sfx: 'boing',
      },
      their: {
        headline: 'TANGLED TAGS?!',
        subline: '"Their" shows ownership — it cannot start "They are"!',
        sfx: 'buzz',
      },
      "They're": {
        headline: 'WHO IS INSIDE?!',
        subline: '"They\'re" means "they are" — tiny twins popped out!',
        sfx: 'boing',
      },
    },
    hint: 'Hint: "They\'re" = they are; "their" = belongs to them; "there" = a place.',
  },
  {
    id: 'twins_park',
    code: 'DISPATCH #09',
    sender: 'TOWN GAZETTE',
    isTongueTwister: true,
    crackleEnabled: true,
    comicId: 'twins_park',
    segments: [
      { type: 'text', text: 'The ' },
      { type: 'blank', blankIndex: 0, answer: 'two' },
      { type: 'text', text: ' twins walked ' },
      { type: 'blank', blankIndex: 1, answer: 'to' },
      { type: 'text', text: ' the park, and the pup came ' },
      { type: 'blank', blankIndex: 2, answer: 'too' },
      { type: 'text', text: '!' },
    ],
    choices: [
      { id: 'c1', word: 'to', color: CABLE_PALETTE.cobalt.num, colorHex: CABLE_PALETTE.cobalt.hex },
      { id: 'c2', word: 'too', color: CABLE_PALETTE.plum.num, colorHex: CABLE_PALETTE.plum.hex },
      { id: 'c3', word: 'two', color: CABLE_PALETTE.emerald.num, colorHex: CABLE_PALETTE.emerald.hex },
    ],
    wrongGags: {
      two: {
        headline: 'GIANT NUMBER 2?!',
        subline: 'BONK! A giant wooden numeral "2" dropped from the sky!',
        sfx: 'boing',
      },
      too: {
        headline: 'TOO MANY BALLOONS?!',
        subline: 'WHOOSH! Way too many balloons lifted them up!',
        sfx: 'boing',
      },
      to: {
        headline: 'POSTAGE STAMP?!',
        subline: 'SLAP! A "TO:" shipping label stuck right on the pup!',
        sfx: 'buzz',
      },
    },
    hint: 'Hint: "two" = number 2; "to" = direction; "too" = also / as well.',
  },
  {
    id: 'sailors_there',
    code: 'DISPATCH #10',
    sender: 'HARBOR MASTER',
    isTongueTwister: true,
    crackleEnabled: true,
    comicId: 'sailors_there',
    segments: [
      { type: 'blank', blankIndex: 0, answer: "They're" },
      { type: 'text', text: ' sailing ' },
      { type: 'blank', blankIndex: 1, answer: 'their' },
      { type: 'text', text: ' red boat right over ' },
      { type: 'blank', blankIndex: 2, answer: 'there' },
      { type: 'text', text: '!' },
    ],
    choices: [
      { id: 'c1', word: 'there', color: CABLE_PALETTE.crimson.num, colorHex: CABLE_PALETTE.crimson.hex },
      { id: 'c2', word: "They're", color: CABLE_PALETTE.cobalt.num, colorHex: CABLE_PALETTE.cobalt.hex },
      { id: 'c3', word: 'their', color: CABLE_PALETTE.ochre.num, colorHex: CABLE_PALETTE.ochre.hex },
    ],
    wrongGags: {
      there: {
        headline: 'LOST SIGNPOST?!',
        subline: 'A giant arrow sign grabbed the oars and spun in circles!',
        sfx: 'boing',
      },
      their: {
        headline: 'OWNERSHIP MIX-UP!',
        subline: 'A floating brass name tag tangled up the rigging!',
        sfx: 'buzz',
      },
      "They're": {
        headline: 'TOO MANY CAPTAINS!',
        subline: '"They\'re" means "they are" — extra sailors popped up!',
        sfx: 'boing',
      },
    },
    hint: 'Hint: "They\'re" = they are; "their" = belongs to them; "there" = that spot.',
  },
];
