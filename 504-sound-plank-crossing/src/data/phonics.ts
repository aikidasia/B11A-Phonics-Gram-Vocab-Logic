import { LevelConfig, SoundCode, SoundInfo, WordPrompt } from '../types';

export const SOUNDS: Record<SoundCode, SoundInfo> = {
  sh: {
    code: 'sh',
    category: 'digraph',
    phonemeText: '/sh/',
    spokenHint: 'shh',
    shortRule: '1 fused digraph sound',
  },
  ch: {
    code: 'ch',
    category: 'digraph',
    phonemeText: '/ch/',
    spokenHint: 'chuh',
    shortRule: '1 fused digraph sound',
  },
  th: {
    code: 'th',
    category: 'digraph',
    phonemeText: '/th/',
    spokenHint: 'thh',
    shortRule: '1 fused digraph sound',
  },
  wh: {
    code: 'wh',
    category: 'digraph',
    phonemeText: '/wh/',
    spokenHint: 'wuh',
    shortRule: '1 fused digraph sound',
  },
  bl: {
    code: 'bl',
    category: 'blend',
    phonemeText: '/b/ + /l/',
    spokenHint: 'buh-luh',
    shortRule: '2 twin blend sounds',
  },
  cr: {
    code: 'cr',
    category: 'blend',
    phonemeText: '/k/ + /r/',
    spokenHint: 'kuh-ruh',
    shortRule: '2 twin blend sounds',
  },
  st: {
    code: 'st',
    category: 'blend',
    phonemeText: '/s/ + /t/',
    spokenHint: 'sss-tuh',
    shortRule: '2 twin blend sounds',
  },
};

export const WORD_BANK: Record<string, WordPrompt> = {
  ship: { id: 'ship', word: 'ship', onset: 'sh', rime: 'ip', category: 'digraph', iconKey: 'icon_ship' },
  shop: { id: 'shop', word: 'shop', onset: 'sh', rime: 'op', category: 'digraph', iconKey: 'icon_shop' },
  shell: { id: 'shell', word: 'shell', onset: 'sh', rime: 'ell', category: 'digraph', iconKey: 'icon_shell' },
  chick: { id: 'chick', word: 'chick', onset: 'ch', rime: 'ick', category: 'digraph', iconKey: 'icon_chick' },
  chest: { id: 'chest', word: 'chest', onset: 'ch', rime: 'est', category: 'digraph', iconKey: 'icon_chest' },
  chair: { id: 'chair', word: 'chair', onset: 'ch', rime: 'air', category: 'digraph', iconKey: 'icon_chair' },
  thumb: { id: 'thumb', word: 'thumb', onset: 'th', rime: 'umb', category: 'digraph', iconKey: 'icon_thumb' },
  thorn: { id: 'thorn', word: 'thorn', onset: 'th', rime: 'orn', category: 'digraph', iconKey: 'icon_thorn' },
  whale: { id: 'whale', word: 'whale', onset: 'wh', rime: 'ale', category: 'digraph', iconKey: 'icon_whale' },
  wheel: { id: 'wheel', word: 'wheel', onset: 'wh', rime: 'eel', category: 'digraph', iconKey: 'icon_wheel' },
  crab: { id: 'crab', word: 'crab', onset: 'cr', rime: 'ab', category: 'blend', iconKey: 'icon_crab' },
  crown: { id: 'crown', word: 'crown', onset: 'cr', rime: 'own', category: 'blend', iconKey: 'icon_crown' },
  star: { id: 'star', word: 'star', onset: 'st', rime: 'ar', category: 'blend', iconKey: 'icon_star' },
  stamp: { id: 'stamp', word: 'stamp', onset: 'st', rime: 'amp', category: 'blend', iconKey: 'icon_stamp' },
  stone: { id: 'stone', word: 'stone', onset: 'st', rime: 'one', category: 'blend', iconKey: 'icon_stone' },
  blimp: { id: 'blimp', word: 'blimp', onset: 'bl', rime: 'imp', category: 'blend', iconKey: 'icon_blimp' },
  block: { id: 'block', word: 'block', onset: 'bl', rime: 'ock', category: 'blend', iconKey: 'icon_block' },
};

// Design coordinate space: 1280 x 720
// Top HUD occupies y: 0..64
// Playable river valley: y: 68..555
// Floating River Plank Tray: y: 560..712

export const WORLD_WIDTH = 1280;
export const WORLD_HEIGHT = 720;
export const TRAY_TOP_Y = 562;
export const TRAY_CENTER_Y = 636;

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    name: 'Sunny Brook',
    subtitle: 'Snap a fused Digraph plank and a twin Blend plank!',
    rivers: [
      {
        width: 86,
        points: [
          { x: 430, y: -24 },
          { x: 410, y: 185 },
          { x: 445, y: 315 },
          { x: 425, y: 445 },
          { x: 450, y: 565 },
        ],
      },
      {
        width: 86,
        points: [
          { x: 855, y: -24 },
          { x: 880, y: 190 },
          { x: 840, y: 330 },
          { x: 865, y: 460 },
          { x: 845, y: 565 },
        ],
      },
    ],
    cartPath: [
      { x: 90, y: 315 },
      { x: 260, y: 315 },
      { x: 445, y: 315 },
      { x: 640, y: 325 },
      { x: 840, y: 330 },
      { x: 1030, y: 325 },
      { x: 1185, y: 320 },
    ],
    rivalPath: [
      { x: 95, y: 145 },
      { x: 310, y: 138 },
      { x: 640, y: 132 },
      { x: 960, y: 138 },
      { x: 1185, y: 155 },
    ],
    gaps: [
      { id: 'l1_g1', x: 445, y: 315, angle: 0, wordId: 'ship', pathIndex: 2, signOffsetX: 0, signOffsetY: -102 },
      { id: 'l1_g2', x: 840, y: 330, angle: 0, wordId: 'crab', pathIndex: 4, signOffsetX: 0, signOffsetY: -102 },
    ],
    distractors: ['ch', 'st'],
    discoveries: [
      { id: 'l1_d1', x: 642, y: 462, label: 'Meadow Compass' },
    ],
    trees: [
      { x: 165, y: 455, scale: 0.34 },
      { x: 280, y: 485, scale: 0.28 },
      { x: 635, y: 215, scale: 0.31 },
      { x: 1045, y: 468, scale: 0.35 },
      { x: 1155, y: 435, scale: 0.27 },
      { x: 225, y: 205, scale: 0.26 },
    ],
    cartSpeed: 42,
    rivalSpeed: 33,
    currentSpeed: 22,
    showSocketHint: true,
  },
  {
    id: 2,
    name: 'Millstream Fork',
    subtitle: 'Three bridges ahead! Watch the drifting river planks.',
    rivers: [
      {
        width: 80,
        points: [
          { x: 345, y: -24 },
          { x: 365, y: 185 },
          { x: 340, y: 335 },
          { x: 375, y: 465 },
          { x: 350, y: 565 },
        ],
      },
      {
        width: 82,
        points: [
          { x: 650, y: -24 },
          { x: 620, y: 185 },
          { x: 650, y: 320 },
          { x: 625, y: 450 },
          { x: 660, y: 565 },
        ],
      },
      {
        width: 80,
        points: [
          { x: 945, y: -24 },
          { x: 970, y: 190 },
          { x: 945, y: 335 },
          { x: 920, y: 470 },
          { x: 955, y: 565 },
        ],
      },
    ],
    cartPath: [
      { x: 85, y: 340 },
      { x: 210, y: 340 },
      { x: 340, y: 335 },
      { x: 495, y: 325 },
      { x: 650, y: 320 },
      { x: 800, y: 330 },
      { x: 945, y: 335 },
      { x: 1185, y: 335 },
    ],
    rivalPath: [
      { x: 85, y: 132 },
      { x: 400, y: 128 },
      { x: 780, y: 128 },
      { x: 1185, y: 145 },
    ],
    gaps: [
      { id: 'l2_g1', x: 340, y: 335, angle: 0, wordId: 'chick', pathIndex: 2, signOffsetX: 0, signOffsetY: -102 },
      { id: 'l2_g2', x: 650, y: 320, angle: 0, wordId: 'star', pathIndex: 4, signOffsetX: 0, signOffsetY: -102 },
      { id: 'l2_g3', x: 945, y: 335, angle: 0, wordId: 'whale', pathIndex: 6, signOffsetX: 0, signOffsetY: -102 },
    ],
    distractors: ['sh', 'cr'],
    discoveries: [
      { id: 'l2_d1', x: 496, y: 474, label: 'Millstream Star' },
    ],
    trees: [
      { x: 155, y: 475, scale: 0.34 },
      { x: 495, y: 210, scale: 0.28 },
      { x: 795, y: 465, scale: 0.32 },
      { x: 1110, y: 460, scale: 0.33 },
      { x: 195, y: 215, scale: 0.25 },
    ],
    cartSpeed: 46,
    rivalSpeed: 39,
    currentSpeed: 30,
    showSocketHint: true,
  },
  {
    id: 3,
    name: 'Willow Bend',
    subtitle: 'Listen closely to th, bl, and sh along the winding river!',
    rivers: [
      {
        width: 82,
        points: [
          { x: 320, y: -24 },
          { x: 340, y: 200 },
          { x: 315, y: 360 },
          { x: 350, y: 565 },
        ],
      },
      {
        width: 82,
        points: [
          { x: 640, y: -24 },
          { x: 670, y: 190 },
          { x: 635, y: 335 },
          { x: 605, y: 465 },
          { x: 645, y: 565 },
        ],
      },
      {
        width: 82,
        points: [
          { x: 955, y: -24 },
          { x: 925, y: 200 },
          { x: 960, y: 355 },
          { x: 935, y: 565 },
        ],
      },
    ],
    cartPath: [
      { x: 80, y: 365 },
      { x: 205, y: 365 },
      { x: 315, y: 360 },
      { x: 480, y: 345 },
      { x: 635, y: 335 },
      { x: 800, y: 350 },
      { x: 960, y: 355 },
      { x: 1185, y: 350 },
    ],
    rivalPath: [
      { x: 85, y: 132 },
      { x: 420, y: 126 },
      { x: 820, y: 130 },
      { x: 1185, y: 145 },
    ],
    gaps: [
      { id: 'l3_g1', x: 315, y: 360, angle: 0, wordId: 'thumb', pathIndex: 2, signOffsetX: 0, signOffsetY: -102 },
      { id: 'l3_g2', x: 635, y: 335, angle: 0, wordId: 'blimp', pathIndex: 4, signOffsetX: 0, signOffsetY: -102 },
      { id: 'l3_g3', x: 960, y: 355, angle: 0, wordId: 'shop', pathIndex: 6, signOffsetX: 0, signOffsetY: -102 },
    ],
    distractors: ['wh', 'st'],
    discoveries: [
      { id: 'l3_d1', x: 482, y: 482, label: 'Willow Compass' },
      { id: 'l3_d2', x: 798, y: 208, label: 'Sunlit Medallion' },
    ],
    trees: [
      { x: 150, y: 480, scale: 0.33 },
      { x: 470, y: 215, scale: 0.27 },
      { x: 795, y: 472, scale: 0.32 },
      { x: 1125, y: 472, scale: 0.34 },
      { x: 1120, y: 220, scale: 0.26 },
    ],
    cartSpeed: 50,
    rivalSpeed: 43,
    currentSpeed: 36,
    showSocketHint: true,
  },
  {
    id: 4,
    name: 'Twin Rapids',
    subtitle: 'Four crossings! The river current is brisk!',
    rivers: [
      {
        width: 74,
        points: [
          { x: 280, y: -24 },
          { x: 295, y: 190 },
          { x: 275, y: 345 },
          { x: 295, y: 565 },
        ],
      },
      {
        width: 74,
        points: [
          { x: 525, y: -24 },
          { x: 510, y: 195 },
          { x: 525, y: 335 },
          { x: 505, y: 565 },
        ],
      },
      {
        width: 74,
        points: [
          { x: 775, y: -24 },
          { x: 790, y: 195 },
          { x: 775, y: 345 },
          { x: 795, y: 565 },
        ],
      },
      {
        width: 74,
        points: [
          { x: 1020, y: -24 },
          { x: 1005, y: 190 },
          { x: 1020, y: 335 },
          { x: 1005, y: 565 },
        ],
      },
    ],
    cartPath: [
      { x: 75, y: 345 },
      { x: 180, y: 345 },
      { x: 275, y: 345 },
      { x: 400, y: 340 },
      { x: 525, y: 335 },
      { x: 650, y: 340 },
      { x: 775, y: 345 },
      { x: 900, y: 340 },
      { x: 1020, y: 335 },
      { x: 1190, y: 335 },
    ],
    rivalPath: [
      { x: 75, y: 126 },
      { x: 430, y: 122 },
      { x: 820, y: 124 },
      { x: 1190, y: 138 },
    ],
    gaps: [
      { id: 'l4_g1', x: 275, y: 345, angle: 0, wordId: 'crown', pathIndex: 2, signOffsetX: 0, signOffsetY: -102 },
      { id: 'l4_g2', x: 525, y: 335, angle: 0, wordId: 'chest', pathIndex: 4, signOffsetX: 0, signOffsetY: 104 },
      { id: 'l4_g3', x: 775, y: 345, angle: 0, wordId: 'stamp', pathIndex: 6, signOffsetX: 0, signOffsetY: -102 },
      { id: 'l4_g4', x: 1020, y: 335, angle: 0, wordId: 'wheel', pathIndex: 8, signOffsetX: 0, signOffsetY: 104 },
    ],
    distractors: ['th', 'bl'],
    discoveries: [
      { id: 'l4_d1', x: 402, y: 478, label: 'Rapids Compass' },
      { id: 'l4_d2', x: 896, y: 212, label: 'Golden Crest' },
    ],
    trees: [
      { x: 145, y: 472, scale: 0.32 },
      { x: 650, y: 475, scale: 0.30 },
      { x: 650, y: 205, scale: 0.25 },
      { x: 1140, y: 470, scale: 0.32 },
    ],
    cartSpeed: 52,
    rivalSpeed: 46,
    currentSpeed: 42,
    showSocketHint: false,
  },
  {
    id: 5,
    name: 'Grand Valley Delta',
    subtitle: 'Final crossing! Master every digraph and blend to win!',
    rivers: [
      {
        width: 74,
        points: [
          { x: 275, y: -24 },
          { x: 290, y: 200 },
          { x: 270, y: 345 },
          { x: 295, y: 565 },
        ],
      },
      {
        width: 74,
        points: [
          { x: 520, y: -24 },
          { x: 505, y: 195 },
          { x: 525, y: 340 },
          { x: 505, y: 565 },
        ],
      },
      {
        width: 74,
        points: [
          { x: 775, y: -24 },
          { x: 795, y: 195 },
          { x: 770, y: 345 },
          { x: 795, y: 565 },
        ],
      },
      {
        width: 74,
        points: [
          { x: 1025, y: -24 },
          { x: 1005, y: 190 },
          { x: 1025, y: 335 },
          { x: 1010, y: 565 },
        ],
      },
    ],
    cartPath: [
      { x: 75, y: 345 },
      { x: 175, y: 345 },
      { x: 270, y: 345 },
      { x: 398, y: 342 },
      { x: 525, y: 340 },
      { x: 648, y: 342 },
      { x: 770, y: 345 },
      { x: 898, y: 340 },
      { x: 1025, y: 335 },
      { x: 1190, y: 335 },
    ],
    rivalPath: [
      { x: 75, y: 126 },
      { x: 430, y: 122 },
      { x: 820, y: 124 },
      { x: 1190, y: 138 },
    ],
    gaps: [
      { id: 'l5_g1', x: 270, y: 345, angle: 0, wordId: 'block', pathIndex: 2, signOffsetX: 0, signOffsetY: -102 },
      { id: 'l5_g2', x: 525, y: 340, angle: 0, wordId: 'thorn', pathIndex: 4, signOffsetX: 0, signOffsetY: 104 },
      { id: 'l5_g3', x: 770, y: 345, angle: 0, wordId: 'shell', pathIndex: 6, signOffsetX: 0, signOffsetY: -102 },
      { id: 'l5_g4', x: 1025, y: 335, angle: 0, wordId: 'stone', pathIndex: 8, signOffsetX: 0, signOffsetY: 104 },
    ],
    distractors: ['ch', 'cr'],
    discoveries: [
      { id: 'l5_d1', x: 398, y: 478, label: 'Valley Compass' },
      { id: 'l5_d2', x: 648, y: 210, label: 'Master Star' },
    ],
    trees: [
      { x: 145, y: 470, scale: 0.33 },
      { x: 648, y: 476, scale: 0.30 },
      { x: 898, y: 476, scale: 0.28 },
      { x: 1142, y: 472, scale: 0.33 },
    ],
    cartSpeed: 55,
    rivalSpeed: 49,
    currentSpeed: 46,
    showSocketHint: false,
  },
];
