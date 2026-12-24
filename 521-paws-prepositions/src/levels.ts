import type { LandmarkId, LevelConfig, PrepositionId, PropId, Vec3 } from './types';

export const PROP_LABELS: Record<PropId, string> = {
  cat: 'Curious Cat',
  key: 'Golden Key',
  yarn: 'Yarn Ball',
  teacup: 'Teacup',
  musicbox: 'Music Box',
};

export const PREP_LABELS: Record<PrepositionId, string> = {
  on: 'on',
  under: 'under',
  inside: 'inside',
  between: 'between',
  beside: 'beside',
  behind: 'behind',
  in_front_of: 'in front of',
  across: 'across',
};

export const LANDMARK_LABELS: Record<LandmarkId, string> = {
  oak_table: 'the oak table',
  twin_lamps: 'the twin lamps',
  bookshelf: 'the bookshelf',
  cushion: 'the cushion',
  wooden_bridge: 'the wooden bridge',
  treasure_chest: 'the treasure chest',
};

/**
 * Compute exact local anchor offset for placing a prop relative to a landmark.
 * Coordinates are in landmark local space (where +Z is front, -Z is back, +X is right, +Y is up).
 */
export function getLocalAnchor(landmark: LandmarkId, prep: PrepositionId): { pos: Vec3; arcOverBridge?: boolean } {
  switch (landmark) {
    case 'oak_table':
      switch (prep) {
        case 'on':          return { pos: { x: 0, y: 1.02, z: 0 } };
        case 'under':       return { pos: { x: 0, y: 0.0, z: 0.02 } };
        case 'beside':      return { pos: { x: 1.38, y: 0.0, z: 0.05 } };
        case 'behind':      return { pos: { x: 0, y: 0.0, z: -0.96 } };
        case 'in_front_of': return { pos: { x: 0, y: 0.0, z: 0.98 } };
        case 'between':     return { pos: { x: 0, y: 0.0, z: 0.0 } };
        case 'across':      return { pos: { x: 0, y: 1.02, z: 0.25 } };
        case 'inside':      return { pos: { x: 0, y: 0.0, z: 0.0 } };
      }
      break;

    case 'twin_lamps':
      // Twin lamps stand on a cozy low console (height 0.34) at x = -0.68 and x = +0.68
      switch (prep) {
        case 'between':     return { pos: { x: 0, y: 0.34, z: 0.02 } };
        case 'on':          return { pos: { x: -0.68, y: 1.24, z: 0 } };
        case 'under':       return { pos: { x: 0, y: 0.0, z: 0.45 } };
        case 'beside':      return { pos: { x: 1.26, y: 0.0, z: 0.08 } };
        case 'behind':      return { pos: { x: 0, y: 0.0, z: -0.64 } };
        case 'in_front_of': return { pos: { x: 0, y: 0.0, z: 0.72 } };
        case 'across':      return { pos: { x: 0, y: 0.34, z: 0.02 } };
        case 'inside':      return { pos: { x: 0, y: 0.34, z: 0.02 } };
      }
      break;

    case 'bookshelf':
      switch (prep) {
        case 'behind':      return { pos: { x: 0, y: 0.0, z: -0.66 } };
        case 'in_front_of': return { pos: { x: 0, y: 0.0, z: 0.68 } };
        case 'beside':      return { pos: { x: 1.15, y: 0.0, z: 0.05 } };
        case 'on':          return { pos: { x: -0.18, y: 1.71, z: 0.02 } };
        case 'under':       return { pos: { x: 0, y: 0.0, z: 0.42 } };
        case 'between':     return { pos: { x: 0, y: 0.64, z: 0.04 } };
        case 'inside':      return { pos: { x: 0.02, y: 0.12, z: 0.06 } };
        case 'across':      return { pos: { x: 0, y: 0.0, z: 0.68 } };
      }
      break;

    case 'cushion':
      switch (prep) {
        case 'on':          return { pos: { x: 0, y: 0.24, z: 0 } };
        case 'beside':      return { pos: { x: 0.86, y: 0.0, z: 0.08 } };
        case 'behind':      return { pos: { x: 0, y: 0.0, z: -0.84 } };
        case 'in_front_of': return { pos: { x: 0, y: 0.0, z: 0.84 } };
        case 'under':       return { pos: { x: 0.35, y: 0.0, z: 0.35 } };
        case 'between':     return { pos: { x: 0, y: 0.24, z: 0 } };
        case 'inside':      return { pos: { x: 0, y: 0.24, z: 0 } };
        case 'across':      return { pos: { x: 0.92, y: 0.0, z: 0 } };
      }
      break;

    case 'wooden_bridge':
      switch (prep) {
        case 'across':      return { pos: { x: 1.38, y: 0.0, z: 0.0 }, arcOverBridge: true };
        case 'on':          return { pos: { x: 0, y: 0.44, z: 0.0 } };
        case 'under':       return { pos: { x: 0, y: 0.0, z: 0.0 } };
        case 'beside':      return { pos: { x: -1.35, y: 0.0, z: 0.0 } };
        case 'behind':      return { pos: { x: 0, y: 0.0, z: -0.92 } };
        case 'in_front_of': return { pos: { x: 0, y: 0.0, z: 0.92 } };
        case 'between':     return { pos: { x: 0, y: 0.44, z: 0.0 } };
        case 'inside':      return { pos: { x: 0, y: 0.0, z: 0.0 } };
      }
      break;

    case 'treasure_chest':
      switch (prep) {
        case 'inside':      return { pos: { x: 0, y: 0.08, z: 0.02 } };
        case 'in_front_of': return { pos: { x: 0, y: 0.0, z: 0.72 } };
        case 'behind':      return { pos: { x: 0, y: 0.0, z: -0.78 } };
        case 'beside':      return { pos: { x: 0.88, y: 0.0, z: 0.05 } };
        case 'on':          return { pos: { x: 0, y: 0.50, z: 0.28 } };
        case 'under':       return { pos: { x: 0, y: 0.0, z: 0.56 } };
        case 'between':     return { pos: { x: 0, y: 0.08, z: 0.02 } };
        case 'across':      return { pos: { x: 0.9, y: 0.0, z: 0.0 } };
      }
      break;
  }
  return { pos: { x: 0, y: 0, z: 0 } };
}

export const LEVELS: LevelConfig[] = [
  {
    id: 1,
    title: 'Afternoon Nap',
    timeOfDay: 0.0,
    promptHtml:
      'Place the <span class="hl-prop">Curious Cat</span> <span class="hl-prep">under</span> <span class="hl-land">the oak table</span>.',
    props: ['cat'],
    landmarks: [
      { id: 'oak_table', position: { x: 0.1, y: 0, z: -0.35 } },
      { id: 'cushion', position: { x: -1.55, y: 0, z: 1.15 } },
    ],
    prepositions: ['on', 'under', 'beside', 'behind'],
    initialPositions: {
      cat: { x: 1.55, y: 0, z: 1.25 },
    },
    goals: [{ propId: 'cat', prep: 'under', landmark: 'oak_table' }],
    successNote: 'Cozy shade under the oak table — nap time approved!',
  },
  {
    id: 2,
    title: 'Hidden Treasure',
    timeOfDay: 0.22,
    promptHtml:
      'Hide the <span class="hl-prop">Golden Key</span> <span class="hl-prep">between</span> <span class="hl-land">the twin lamps</span>.',
    props: ['key', 'cat'],
    landmarks: [
      { id: 'twin_lamps', position: { x: -0.1, y: 0, z: -1.55 } },
      { id: 'oak_table', position: { x: 0.45, y: 0, z: 0.75 } },
    ],
    prepositions: ['between', 'on', 'under', 'beside'],
    initialPositions: {
      key: { x: -1.65, y: 0, z: 1.35 },
      cat: { x: -1.3, y: 0, z: 0.15 },
    },
    goals: [{ propId: 'key', prep: 'between', landmark: 'twin_lamps' }],
    successNote: 'Tucked safely right between the warm twin lamps!',
  },
  {
    id: 3,
    title: 'Across the Creek',
    timeOfDay: 0.48,
    promptHtml:
      'Move the <span class="hl-prop">Yarn Ball</span> <span class="hl-prep">across</span> <span class="hl-land">the wooden bridge</span>.',
    props: ['yarn', 'cat'],
    landmarks: [
      { id: 'wooden_bridge', position: { x: 0.0, y: 0, z: 0.1 } },
      { id: 'cushion', position: { x: -1.55, y: 0, z: -1.45 } },
    ],
    prepositions: ['across', 'on', 'under', 'beside'],
    initialPositions: {
      yarn: { x: -1.45, y: 0, z: 0.15 },
      cat: { x: -1.55, y: 0.24, z: -1.45 },
    },
    goals: [{ propId: 'yarn', prep: 'across', landmark: 'wooden_bridge' }],
    successNote: 'Rolled cleanly across the wooden bridge to the far bank!',
  },
  {
    id: 4,
    title: 'Golden Hour Tea',
    timeOfDay: 0.68,
    promptHtml:
      'Set the <span class="hl-prop">Teacup</span> <span class="hl-prep">beside</span> <span class="hl-land">the cushion</span>, and place the <span class="hl-prop">Curious Cat</span> <span class="hl-prep">on</span> <span class="hl-land">the oak table</span>.',
    props: ['teacup', 'cat'],
    landmarks: [
      { id: 'cushion', position: { x: -1.25, y: 0, z: 1.05 } },
      { id: 'oak_table', position: { x: 0.55, y: 0, z: -0.95 } },
    ],
    prepositions: ['beside', 'on', 'under', 'in_front_of'],
    initialPositions: {
      teacup: { x: 1.65, y: 0, z: 1.45 },
      cat: { x: -1.65, y: 0, z: -1.1 },
    },
    goals: [
      { propId: 'teacup', prep: 'beside', landmark: 'cushion' },
      { propId: 'cat', prep: 'on', landmark: 'oak_table' },
    ],
    successNote: 'Warm tea beside the cushion and a proud perch on the table!',
  },
  {
    id: 5,
    title: 'Secret Stash',
    timeOfDay: 0.86,
    promptHtml:
      'Tuck the <span class="hl-prop">Golden Key</span> <span class="hl-prep">inside</span> <span class="hl-land">the treasure chest</span>, and hide the <span class="hl-prop">Curious Cat</span> <span class="hl-prep">behind</span> <span class="hl-land">the bookshelf</span>.',
    props: ['key', 'cat'],
    landmarks: [
      { id: 'treasure_chest', position: { x: -1.15, y: 0, z: 0.85 }, rotationY: 0.35 },
      { id: 'bookshelf', position: { x: 0.75, y: 0, z: -1.25 } },
    ],
    prepositions: ['inside', 'behind', 'in_front_of', 'on', 'beside'],
    initialPositions: {
      key: { x: 1.45, y: 0, z: 1.35 },
      cat: { x: -0.1, y: 0, z: 1.45 },
    },
    goals: [
      { propId: 'key', prep: 'inside', landmark: 'treasure_chest' },
      { propId: 'cat', prep: 'behind', landmark: 'bookshelf' },
    ],
    successNote: 'Rotate around to peek — key locked inside and cat stealthily behind!',
  },
  {
    id: 6,
    title: 'Starry Lullaby',
    timeOfDay: 1.0,
    promptHtml:
      'Place the <span class="hl-prop">Music Box</span> <span class="hl-prep">between</span> <span class="hl-land">the twin lamps</span>, the <span class="hl-prop">Yarn Ball</span> <span class="hl-prep">in front of</span> <span class="hl-land">the treasure chest</span>, and the <span class="hl-prop">Curious Cat</span> <span class="hl-prep">on</span> <span class="hl-land">the cushion</span>.',
    props: ['musicbox', 'yarn', 'cat'],
    landmarks: [
      { id: 'twin_lamps', position: { x: -0.25, y: 0, z: -1.6 } },
      { id: 'treasure_chest', position: { x: 1.35, y: 0, z: 0.25 }, rotationY: -0.35 },
      { id: 'cushion', position: { x: -1.25, y: 0, z: 1.05 } },
    ],
    prepositions: ['between', 'in_front_of', 'on', 'inside', 'behind'],
    initialPositions: {
      musicbox: { x: 0.2, y: 0, z: 1.25 },
      yarn: { x: -1.65, y: 0, z: -0.2 },
      cat: { x: 0.05, y: 0, z: 0.55 },
    },
    goals: [
      { propId: 'musicbox', prep: 'between', landmark: 'twin_lamps' },
      { propId: 'yarn', prep: 'in_front_of', landmark: 'treasure_chest' },
      { propId: 'cat', prep: 'on', landmark: 'cushion' },
    ],
    successNote: 'The starry evening diorama is complete — sweet dreams, little cat!',
  },
];
