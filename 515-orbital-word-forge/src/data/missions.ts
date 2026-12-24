import type { AssemblyEvaluation, MissionBrief, OrbitMilestone } from '../types';

export const ORBIT_MILESTONES: OrbitMilestone[] = [
  {
    id: 0,
    name: 'LOW ORBIT',
    tierLabel: 'G2 • LAUNCHPAD',
    altitudeKm: 200,
    minLaunches: 0,
    skyTint: 0xffffff,
    accentColor: '#38e8d8',
  },
  {
    id: 1,
    name: 'STRATOSPHERE',
    tierLabel: 'G3 • HIGH ALTITUDE',
    altitudeKm: 850,
    minLaunches: 6,
    skyTint: 0xd8d6ff,
    accentColor: '#fbbf24',
  },
  {
    id: 2,
    name: 'LUNAR TRANSFER',
    tierLabel: 'G4 • CISLUNAR',
    altitudeKm: 38400,
    minLaunches: 12,
    skyTint: 0xaab8ff,
    accentColor: '#fb923c',
  },
  {
    id: 3,
    name: 'DEEP SPACE',
    tierLabel: 'G5 • INTERPLANETARY',
    altitudeKm: 420000,
    minLaunches: 18,
    skyTint: 0x7c8cf8,
    accentColor: '#c084fc',
  },
];

export const AFFIX_GLOSSARY: Record<string, { meaning: string; role: 'prefix' | 'suffix' }> = {
  'un-': { meaning: 'not / reverse', role: 'prefix' },
  're-': { meaning: 'again / back', role: 'prefix' },
  'pre-': { meaning: 'before', role: 'prefix' },
  'dis-': { meaning: 'not / opposite of', role: 'prefix' },
  'in-': { meaning: 'not', role: 'prefix' },
  'im-': { meaning: 'not', role: 'prefix' },
  '-ful': { meaning: 'full of', role: 'suffix' },
  '-less': { meaning: 'without', role: 'suffix' },
  '-ly': { meaning: 'in a ___ way', role: 'suffix' },
  '-ness': { meaning: 'state of being', role: 'suffix' },
  '-able': { meaning: 'able to be', role: 'suffix' },
  '-ible': { meaning: 'able to be', role: 'suffix' },
};

export const MISSIONS: MissionBrief[] = [
  // === MILESTONE 0: LOW ORBIT (G2 — Single-Stage Foundations) ===
  {
    id: 'm01_unhappy',
    milestoneId: 0,
    gradeLabel: 'G2',
    brief: 'not happy',
    root: 'happy',
    rootMeaning: 'feeling joy',
    targetPrefix: 'un-',
    targetSuffix: null,
    targetWord: 'unhappy',
    prefixOptions: ['un-', 're-', 'pre-', 'dis-'],
    suffixOptions: ['-ful', '-less', '-ly', '-ness'],
    hint: 'Prefix "un-" means "not". Leave the suffix booster empty!',
    knownCombos: {
      '|': { word: 'happy', meaning: 'feeling joy (root word)' },
      '|-ly': { word: 'happily', meaning: 'in a happy way' },
      '|-ness': { word: 'happiness', meaning: 'the state of being happy' },
      'un-|-ly': { word: 'unhappily', meaning: 'in a not happy way' },
      'un-|-ness': { word: 'unhappiness', meaning: 'the state of not being happy' },
    },
  },
  {
    id: 'm02_careful',
    milestoneId: 0,
    gradeLabel: 'G2',
    brief: 'full of care',
    root: 'care',
    rootMeaning: 'attention & caution',
    targetPrefix: null,
    targetSuffix: '-ful',
    targetWord: 'careful',
    prefixOptions: ['un-', 're-', 'pre-', 'dis-'],
    suffixOptions: ['-ful', '-less', '-ly', '-ness'],
    hint: 'Suffix "-ful" means "full of". No prefix nosecone needed!',
    knownCombos: {
      '|': { word: 'care', meaning: 'attention and caution (root word)' },
      '|-less': { word: 'careless', meaning: 'without care' },
    },
  },
  {
    id: 'm03_rebuild',
    milestoneId: 0,
    gradeLabel: 'G2',
    brief: 'to build again',
    root: 'build',
    rootMeaning: 'construct or make',
    targetPrefix: 're-',
    targetSuffix: null,
    targetWord: 'rebuild',
    prefixOptions: ['un-', 're-', 'pre-', 'dis-'],
    suffixOptions: ['-ful', '-less', '-able', '-ness'],
    hint: 'Prefix "re-" means "again". Leave the suffix slot empty!',
    knownCombos: {
      '|': { word: 'build', meaning: 'to construct or make (root word)' },
      '|-able': { word: 'buildable', meaning: 'able to be built' },
      'pre-|': { word: 'prebuild', meaning: 'to build beforehand' },
      're-|-able': { word: 'rebuildable', meaning: 'able to be built again' },
    },
  },
  {
    id: 'm04_fearless',
    milestoneId: 0,
    gradeLabel: 'G2',
    brief: 'without fear',
    root: 'fear',
    rootMeaning: 'feeling afraid',
    targetPrefix: null,
    targetSuffix: '-less',
    targetWord: 'fearless',
    prefixOptions: ['un-', 're-', 'pre-', 'dis-'],
    suffixOptions: ['-ful', '-less', '-ly', '-ness'],
    hint: 'Suffix "-less" means "without". No prefix nosecone needed!',
    knownCombos: {
      '|': { word: 'fear', meaning: 'feeling afraid (root word)' },
      '|-ful': { word: 'fearful', meaning: 'full of fear' },
    },
  },
  {
    id: 'm05_unlock',
    milestoneId: 0,
    gradeLabel: 'G2',
    brief: 'to open a lock',
    root: 'lock',
    rootMeaning: 'fasten shut',
    targetPrefix: 'un-',
    targetSuffix: null,
    targetWord: 'unlock',
    prefixOptions: ['un-', 're-', 'pre-', 'dis-'],
    suffixOptions: ['-ful', '-less', '-able', '-ly'],
    hint: 'Prefix "un-" reverses an action (the opposite of locking).',
    knownCombos: {
      '|': { word: 'lock', meaning: 'to fasten shut (root word)' },
      're-|': { word: 'relock', meaning: 'to lock again' },
      '|-able': { word: 'lockable', meaning: 'able to be locked' },
      'un-|-able': { word: 'unlockable', meaning: 'able to be unlocked' },
    },
  },
  {
    id: 'm06_helpful',
    milestoneId: 0,
    gradeLabel: 'G2',
    brief: 'full of help',
    root: 'help',
    rootMeaning: 'give aid',
    targetPrefix: null,
    targetSuffix: '-ful',
    targetWord: 'helpful',
    prefixOptions: ['un-', 're-', 'pre-', 'dis-'],
    suffixOptions: ['-ful', '-less', '-ly', '-ness'],
    hint: 'Suffix "-ful" means "full of". Leave the prefix empty!',
    knownCombos: {
      '|': { word: 'help', meaning: 'to give aid (root word)' },
      '|-less': { word: 'helpless', meaning: 'without help' },
      'un-|-ful': { word: 'unhelpful', meaning: 'not helpful' },
    },
  },

  // === MILESTONE 1: STRATOSPHERE (G3 — Precision Affixes) ===
  {
    id: 'm07_preview',
    milestoneId: 1,
    gradeLabel: 'G3',
    brief: 'to look at before',
    root: 'view',
    rootMeaning: 'look at or see',
    targetPrefix: 'pre-',
    targetSuffix: null,
    targetWord: 'preview',
    prefixOptions: ['pre-', 're-', 'un-', 'dis-'],
    suffixOptions: ['-ful', '-less', '-able', '-ly'],
    hint: 'Prefix "pre-" means "before". No suffix booster needed!',
    knownCombos: {
      '|': { word: 'view', meaning: 'to look at or see (root word)' },
      're-|': { word: 'review', meaning: 'to look at again' },
      '|-able': { word: 'viewable', meaning: 'able to be viewed' },
      'pre-|-able': { word: 'previewable', meaning: 'able to be viewed before' },
    },
  },
  {
    id: 'm08_disagree',
    milestoneId: 1,
    gradeLabel: 'G3',
    brief: 'to not agree',
    root: 'agree',
    rootMeaning: 'share the same view',
    targetPrefix: 'dis-',
    targetSuffix: null,
    targetWord: 'disagree',
    prefixOptions: ['dis-', 'un-', 're-', 'pre-'],
    suffixOptions: ['-able', '-ful', '-less', '-ly'],
    hint: 'Prefix "dis-" means "not" or "opposite of".',
    knownCombos: {
      '|': { word: 'agree', meaning: 'to share the same view (root word)' },
      '|-able': { word: 'agreeable', meaning: 'pleasant or willing to agree' },
      'dis-|-able': { word: 'disagreeable', meaning: 'unpleasant or not agreeable' },
    },
  },
  {
    id: 'm09_quickly',
    milestoneId: 1,
    gradeLabel: 'G3',
    brief: 'in a quick way',
    root: 'quick',
    rootMeaning: 'fast',
    targetPrefix: null,
    targetSuffix: '-ly',
    targetWord: 'quickly',
    prefixOptions: ['un-', 're-', 'pre-', 'dis-'],
    suffixOptions: ['-ly', '-ness', '-ful', '-less'],
    hint: 'Suffix "-ly" turns a word into "in a ___ way".',
    knownCombos: {
      '|': { word: 'quick', meaning: 'fast (root word)' },
      '|-ness': { word: 'quickness', meaning: 'the state of being quick' },
    },
  },
  {
    id: 'm10_kindness',
    milestoneId: 1,
    gradeLabel: 'G3',
    brief: 'the state of being kind',
    root: 'kind',
    rootMeaning: 'gentle and caring',
    targetPrefix: null,
    targetSuffix: '-ness',
    targetWord: 'kindness',
    prefixOptions: ['un-', 're-', 'pre-', 'dis-'],
    suffixOptions: ['-ness', '-ly', '-ful', '-less'],
    hint: 'Suffix "-ness" means "the state of being".',
    knownCombos: {
      '|': { word: 'kind', meaning: 'gentle and caring (root word)' },
      '|-ly': { word: 'kindly', meaning: 'in a kind way' },
      'un-|': { word: 'unkind', meaning: 'not kind' },
      'un-|-ness': { word: 'unkindness', meaning: 'the state of not being kind' },
      'un-|-ly': { word: 'unkindly', meaning: 'in a not kind way' },
    },
  },
  {
    id: 'm11_preheat',
    milestoneId: 1,
    gradeLabel: 'G3',
    brief: 'to warm up beforehand',
    root: 'heat',
    rootMeaning: 'make warm',
    targetPrefix: 'pre-',
    targetSuffix: null,
    targetWord: 'preheat',
    prefixOptions: ['pre-', 're-', 'un-', 'dis-'],
    suffixOptions: ['-ful', '-less', '-ly', '-ness'],
    hint: 'Prefix "pre-" means "before" (warm up before cooking).',
    knownCombos: {
      '|': { word: 'heat', meaning: 'to make warm (root word)' },
      're-|': { word: 'reheat', meaning: 'to warm up again' },
    },
  },
  {
    id: 'm12_hopeless',
    milestoneId: 1,
    gradeLabel: 'G3',
    brief: 'without any hope',
    root: 'hope',
    rootMeaning: 'wish for good',
    targetPrefix: null,
    targetSuffix: '-less',
    targetWord: 'hopeless',
    prefixOptions: ['un-', 're-', 'pre-', 'dis-'],
    suffixOptions: ['-less', '-ful', '-ly', '-ness'],
    hint: 'Suffix "-less" means "without". No prefix nosecone needed!',
    knownCombos: {
      '|': { word: 'hope', meaning: 'a wish for good (root word)' },
      '|-ful': { word: 'hopeful', meaning: 'full of hope' },
    },
  },

  // === MILESTONE 2: LUNAR TRANSFER (G4 — Dual-Stage Staging) ===
  {
    id: 'm13_invisible',
    milestoneId: 2,
    gradeLabel: 'G4',
    brief: 'not able to be seen',
    root: 'vis',
    rootMeaning: 'to see',
    targetPrefix: 'in-',
    targetSuffix: '-ible',
    targetWord: 'invisible',
    prefixOptions: ['in-', 're-', 'pre-', 'dis-'],
    suffixOptions: ['-ible', '-ful', '-less', '-ness'],
    hint: 'Bolt BOTH stages: "in-" (not) + "vis" (see) + "-ible" (able to be).',
    knownCombos: {
      '|': { word: 'vis', meaning: 'Latin root meaning "see" (needs affixes!)' },
      '|-ible': { word: 'visible', meaning: 'able to be seen' },
    },
  },
  {
    id: 'm14_unbreakable',
    milestoneId: 2,
    gradeLabel: 'G4',
    brief: 'not able to be broken',
    root: 'break',
    rootMeaning: 'snap or shatter',
    targetPrefix: 'un-',
    targetSuffix: '-able',
    targetWord: 'unbreakable',
    prefixOptions: ['un-', 're-', 'pre-', 'dis-'],
    suffixOptions: ['-able', '-ful', '-less', '-ly'],
    hint: 'Combine "un-" (not) + "break" + "-able" (able to be).',
    knownCombos: {
      '|': { word: 'break', meaning: 'to snap or shatter (root word)' },
      '|-able': { word: 'breakable', meaning: 'able to be broken' },
    },
  },
  {
    id: 'm15_replayable',
    milestoneId: 2,
    gradeLabel: 'G4',
    brief: 'able to be played again',
    root: 'play',
    rootMeaning: 'run or play',
    targetPrefix: 're-',
    targetSuffix: '-able',
    targetWord: 'replayable',
    prefixOptions: ['re-', 'un-', 'pre-', 'dis-'],
    suffixOptions: ['-able', '-ful', '-less', '-ly'],
    hint: 'Combine "re-" (again) + "play" + "-able" (able to be).',
    knownCombos: {
      '|': { word: 'play', meaning: 'to run or play (root word)' },
      're-|': { word: 'replay', meaning: 'to play again' },
      '|-able': { word: 'playable', meaning: 'able to be played' },
      '|-ful': { word: 'playful', meaning: 'full of play and fun' },
      'un-|-able': { word: 'unplayable', meaning: 'not able to be played' },
    },
  },
  {
    id: 'm16_disrespectful',
    milestoneId: 2,
    gradeLabel: 'G4',
    brief: 'not showing respect',
    root: 'respect',
    rootMeaning: 'polite regard',
    targetPrefix: 'dis-',
    targetSuffix: '-ful',
    targetWord: 'disrespectful',
    prefixOptions: ['dis-', 're-', 'pre-', 'in-'],
    suffixOptions: ['-ful', '-less', '-ly', '-ness'],
    hint: 'Use "dis-" (opposite of) + "respect" + "-ful" (showing/full of).',
    knownCombos: {
      '|': { word: 'respect', meaning: 'polite regard (root word)' },
      'dis-|': { word: 'disrespect', meaning: 'lack of respect (noun/verb)' },
      '|-ful': { word: 'respectful', meaning: 'full of respect' },
    },
  },
  {
    id: 'm17_unkindness',
    milestoneId: 2,
    gradeLabel: 'G4',
    brief: 'the state of not being kind',
    root: 'kind',
    rootMeaning: 'gentle and caring',
    targetPrefix: 'un-',
    targetSuffix: '-ness',
    targetWord: 'unkindness',
    prefixOptions: ['un-', 'dis-', 're-', 'pre-'],
    suffixOptions: ['-ness', '-ly', '-ful', '-less'],
    hint: 'Combine "un-" (not) + "kind" + "-ness" (state of being).',
    knownCombos: {
      '|': { word: 'kind', meaning: 'gentle and caring (root word)' },
      'un-|': { word: 'unkind', meaning: 'not kind' },
      '|-ness': { word: 'kindness', meaning: 'the state of being kind' },
      '|-ly': { word: 'kindly', meaning: 'in a kind way' },
      'un-|-ly': { word: 'unkindly', meaning: 'in a not kind way' },
    },
  },
  {
    id: 'm18_impolitely',
    milestoneId: 2,
    gradeLabel: 'G4',
    brief: 'in a not polite way',
    root: 'polite',
    rootMeaning: 'courteous',
    targetPrefix: 'im-',
    targetSuffix: '-ly',
    targetWord: 'impolitely',
    prefixOptions: ['im-', 're-', 'pre-', 'dis-'],
    suffixOptions: ['-ly', '-ness', '-ful', '-less'],
    hint: 'Use "im-" (not, used before p) + "polite" + "-ly" (in a ___ way).',
    knownCombos: {
      '|': { word: 'polite', meaning: 'courteous (root word)' },
      'im-|': { word: 'impolite', meaning: 'not polite' },
      '|-ly': { word: 'politely', meaning: 'in a polite way' },
      '|-ness': { word: 'politeness', meaning: 'the state of being polite' },
      'im-|-ness': { word: 'impoliteness', meaning: 'the state of being not polite' },
    },
  },

  // === MILESTONE 3: DEEP SPACE (G5 — Master Linguistic Forge) ===
  {
    id: 'm19_reusable',
    milestoneId: 3,
    gradeLabel: 'G5',
    brief: 'able to be used again',
    root: 'use',
    rootMeaning: 'put to work',
    targetPrefix: 're-',
    targetSuffix: '-able',
    targetWord: 'reusable',
    prefixOptions: ['re-', 'un-', 'pre-', 'dis-'],
    suffixOptions: ['-able', '-ful', '-less', '-ness'],
    hint: 'Combine "re-" (again) + "use" + "-able" (able to be).',
    knownCombos: {
      '|': { word: 'use', meaning: 'to put to work (root word)' },
      're-|': { word: 'reuse', meaning: 'to use again' },
      '|-able': { word: 'usable', meaning: 'able to be used' },
      '|-ful': { word: 'useful', meaning: 'full of use / helpful' },
      '|-less': { word: 'useless', meaning: 'without use' },
      'un-|-able': { word: 'unusable', meaning: 'not able to be used' },
    },
  },
  {
    id: 'm20_incorrectly',
    milestoneId: 3,
    gradeLabel: 'G5',
    brief: 'in a way that is not right',
    root: 'correct',
    rootMeaning: 'right or accurate',
    targetPrefix: 'in-',
    targetSuffix: '-ly',
    targetWord: 'incorrectly',
    prefixOptions: ['in-', 're-', 'pre-', 'dis-'],
    suffixOptions: ['-ly', '-ness', '-able', '-less'],
    hint: 'Combine "in-" (not) + "correct" + "-ly" (in a ___ way).',
    knownCombos: {
      '|': { word: 'correct', meaning: 'right or accurate (root word)' },
      'in-|': { word: 'incorrect', meaning: 'not right' },
      '|-ly': { word: 'correctly', meaning: 'in a right way' },
      '|-ness': { word: 'correctness', meaning: 'the state of being right' },
      '|-able': { word: 'correctable', meaning: 'able to be fixed' },
    },
  },
  {
    id: 'm21_predictable',
    milestoneId: 3,
    gradeLabel: 'G5',
    brief: 'able to be told beforehand',
    root: 'dict',
    rootMeaning: 'to say or tell',
    targetPrefix: 'pre-',
    targetSuffix: '-able',
    targetWord: 'predictable',
    prefixOptions: ['pre-', 're-', 'un-', 'in-'],
    suffixOptions: ['-able', '-ful', '-less', '-ness'],
    hint: 'Combine "pre-" (before) + "dict" (tell) + "-able" (able to be).',
    knownCombos: {
      '|': { word: 'dict', meaning: 'Latin root meaning "tell" (needs affixes!)' },
      'pre-|': { word: 'predict', meaning: 'to tell beforehand' },
    },
  },
  {
    id: 'm22_uncomfortable',
    milestoneId: 3,
    gradeLabel: 'G5',
    brief: 'not feeling at ease',
    root: 'comfort',
    rootMeaning: 'ease and coziness',
    targetPrefix: 'un-',
    targetSuffix: '-able',
    targetWord: 'uncomfortable',
    prefixOptions: ['un-', 're-', 'pre-', 'in-'],
    suffixOptions: ['-able', '-ful', '-less', '-ly'],
    hint: 'Combine "un-" (not) + "comfort" + "-able" (giving/feeling).',
    knownCombos: {
      '|': { word: 'comfort', meaning: 'ease and coziness (root word)' },
      '|-able': { word: 'comfortable', meaning: 'feeling at ease' },
      'dis-|': { word: 'discomfort', meaning: 'lack of comfort' },
    },
  },
  {
    id: 'm23_impassable',
    milestoneId: 3,
    gradeLabel: 'G5',
    brief: 'not able to be crossed',
    root: 'pass',
    rootMeaning: 'go across or through',
    targetPrefix: 'im-',
    targetSuffix: '-able',
    targetWord: 'impassable',
    prefixOptions: ['im-', 're-', 'pre-', 'dis-'],
    suffixOptions: ['-able', '-ful', '-less', '-ness'],
    hint: 'Combine "im-" (not, before p) + "pass" + "-able" (able to be).',
    knownCombos: {
      '|': { word: 'pass', meaning: 'to go across (root word)' },
      '|-able': { word: 'passable', meaning: 'able to be crossed' },
      're-|': { word: 'repass', meaning: 'to cross again' },
    },
  },
  {
    id: 'm24_dishonestly',
    milestoneId: 3,
    gradeLabel: 'G5',
    brief: 'in a way that is not truthful',
    root: 'honest',
    rootMeaning: 'truthful',
    targetPrefix: 'dis-',
    targetSuffix: '-ly',
    targetWord: 'dishonestly',
    prefixOptions: ['dis-', 're-', 'pre-', 'im-'],
    suffixOptions: ['-ly', '-ness', '-ful', '-less'],
    hint: 'Combine "dis-" (not) + "honest" + "-ly" (in a ___ way).',
    knownCombos: {
      '|': { word: 'honest', meaning: 'truthful (root word)' },
      'dis-|': { word: 'dishonest', meaning: 'not truthful' },
      '|-ly': { word: 'honestly', meaning: 'in a truthful way' },
    },
  },
];

export function getMilestoneForLaunches(launches: number): OrbitMilestone {
  let active = ORBIT_MILESTONES[0];
  for (const m of ORBIT_MILESTONES) {
    if (launches >= m.minLaunches) {
      active = m;
    }
  }
  return active;
}

export function combineSpelling(prefix: string | null, root: string, suffix: string | null): string {
  const pre = prefix ? prefix.replace(/-$/, '') : '';
  const suf = suffix ? suffix.replace(/^-/, '') : '';
  let base = root;

  // Handle standard English spelling adjustments cleanly
  if (suf) {
    if (base.endsWith('y') && !/[aeiou]y$/.test(base) && (suf === 'ly' || suf === 'ness' || suf === 'ful')) {
      base = base.slice(0, -1) + 'i';
    } else if (base.endsWith('e') && (suf === 'able' || suf === 'ible') && !base.endsWith('ee')) {
      base = base.slice(0, -1);
    }
  }
  return `${pre}${base}${suf}`;
}

export function evaluateAssembly(
  mission: MissionBrief,
  prefix: string | null,
  suffix: string | null,
): AssemblyEvaluation {
  const parts: string[] = [];
  if (prefix) parts.push(prefix);
  parts.push(mission.root);
  if (suffix) parts.push(suffix);
  const formula = parts.join(' + ');

  const isExactMatch = prefix === mission.targetPrefix && suffix === mission.targetSuffix;
  if (isExactMatch) {
    return {
      formula,
      assembledWord: mission.targetWord,
      liveMeaning: mission.brief,
      isValidWord: true,
      isExactMatch: true,
      status: 'match',
    };
  }

  const key = `${prefix ?? ''}|${suffix ?? ''}`;
  const known = mission.knownCombos?.[key];
  if (known) {
    return {
      formula,
      assembledWord: known.word,
      liveMeaning: known.meaning,
      isValidWord: true,
      isExactMatch: false,
      status: !prefix && !suffix ? 'empty' : 'valid_other',
    };
  }

  const combined = combineSpelling(prefix, mission.root, suffix);
  if (!prefix && !suffix) {
    return {
      formula,
      assembledWord: mission.root,
      liveMeaning: `${mission.rootMeaning} (bolt affix stages!)`,
      isValidWord: true,
      isExactMatch: false,
      status: 'empty',
    };
  }

  // Build helpful diagnostic meaning for invalid/mismatched assemblies
  const pMean = prefix ? AFFIX_GLOSSARY[prefix]?.meaning : null;
  const sMean = suffix ? AFFIX_GLOSSARY[suffix]?.meaning : null;
  const breakdown = [pMean, `"${mission.root}"`, sMean].filter(Boolean).join(' + ');

  return {
    formula,
    assembledWord: combined,
    liveMeaning: `Mismatched assembly (${breakdown})`,
    isValidWord: false,
    isExactMatch: false,
    status: 'invalid',
  };
}
