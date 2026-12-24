import type { ActiveBeam, SentencePrompt, TruckWave } from '../types';

export const TOTAL_WAVES = 10;
export const HEAVY_WAVE_NUMBERS = new Set([4, 7, 10]);

/**
 * Curated Grade 2-5 grammar bank covering:
 * - Complete sentences (balanced Subject + Predicate)
 * - Missing-Subject fragments
 * - Missing-Predicate fragments
 * - Run-on sentences (two fused independent clauses)
 */
const COMPLETE_BANK: SentencePrompt[] = [
  {
    id: 'comp_1',
    kind: 'complete',
    leftText: 'The steel bridge',
    rightText: 'spans the deep canyon.',
    plates: [],
    failureSummary: 'Balanced complete sentence.',
  },
  {
    id: 'comp_2',
    kind: 'complete',
    leftText: 'Our science class',
    rightText: 'built a wooden model tower.',
    plates: [],
    failureSummary: 'Balanced complete sentence.',
  },
  {
    id: 'comp_3',
    kind: 'complete',
    leftText: 'Three bright eagles',
    rightText: 'soared above the blue river.',
    plates: [],
    failureSummary: 'Balanced complete sentence.',
  },
  {
    id: 'comp_4',
    kind: 'complete',
    leftText: 'The cheerful engineer',
    rightText: 'checked every heavy bolt.',
    plates: [],
    failureSummary: 'Balanced complete sentence.',
  },
  {
    id: 'comp_5',
    kind: 'complete',
    leftText: 'A shiny red train',
    rightText: 'rumbled past the tall cliffs.',
    plates: [],
    failureSummary: 'Balanced complete sentence.',
  },
];

const FRAGMENT_SUBJECT_BANK: SentencePrompt[] = [
  {
    id: 'fsub_1',
    kind: 'fragment_subject',
    leftText: '',
    rightText: 'raced across the suspension bridge.',
    plates: [
      { id: 'p1', text: 'The yellow delivery truck', role: 'subject', isCorrect: true },
      { id: 'p2', text: 'painted the steel rails', role: 'predicate', isCorrect: false, wrongReason: 'That is a Predicate (action). Add a Subject (who/what)!' },
      { id: 'p3', text: 'jumped over the puddle', role: 'predicate', isCorrect: false, wrongReason: 'That is an action. Pick a Subject (who/what)!' },
    ],
    failureSummary: 'FRAGMENT! Missing a Subject (who or what).',
  },
  {
    id: 'fsub_2',
    kind: 'fragment_subject',
    leftText: '',
    rightText: 'measured the canyon with a blueprint.',
    plates: [
      { id: 'p1', text: 'The bridge inspector', role: 'subject', isCorrect: true },
      { id: 'p2', text: 'tightened the thick cables', role: 'predicate', isCorrect: false, wrongReason: 'That is a Predicate. You need a Subject!' },
      { id: 'p3', text: 'sparkled in the sunlight', role: 'predicate', isCorrect: false, wrongReason: 'Need a Subject (who/what) on the left!' },
    ],
    failureSummary: 'FRAGMENT! Missing a Subject (who or what).',
  },
  {
    id: 'fsub_3',
    kind: 'fragment_subject',
    leftText: '',
    rightText: 'barked happily at the passing barge.',
    plates: [
      { id: 'p1', text: 'The playful puppy', role: 'subject', isCorrect: true },
      { id: 'p2', text: 'chased the floating leaves', role: 'predicate', isCorrect: false, wrongReason: 'That is a Predicate. Pick who barked!' },
      { id: 'p3', text: 'wagged its fluffy tail', role: 'predicate', isCorrect: false, wrongReason: 'That is an action. Choose a Subject!' },
    ],
    failureSummary: 'FRAGMENT! Missing a Subject (who or what).',
  },
  {
    id: 'fsub_4',
    kind: 'fragment_subject',
    leftText: '',
    rightText: 'glowed brightly in the night sky.',
    plates: [
      { id: 'p1', text: 'The silver full moon', role: 'subject', isCorrect: true },
      { id: 'p2', text: 'drifted past the mountains', role: 'predicate', isCorrect: false, wrongReason: 'That is a Predicate. Pick what glowed!' },
      { id: 'p3', text: 'twinkled over the valley', role: 'predicate', isCorrect: false, wrongReason: 'Need a Subject (who/what)!' },
    ],
    failureSummary: 'FRAGMENT! Missing a Subject (who or what).',
  },
  {
    id: 'fsub_5',
    kind: 'fragment_subject',
    leftText: '',
    rightText: 'lifted the giant steel beam smoothly.',
    plates: [
      { id: 'p1', text: 'The tall orange crane', role: 'subject', isCorrect: true },
      { id: 'p2', text: 'clanked loudly in the wind', role: 'predicate', isCorrect: false, wrongReason: 'That is a Predicate. Add a Subject!' },
      { id: 'p3', text: 'swung toward the tower', role: 'predicate', isCorrect: false, wrongReason: 'Choose a Subject (who/what)!' },
    ],
    failureSummary: 'FRAGMENT! Missing a Subject (who or what).',
  },
  {
    id: 'fsub_6',
    kind: 'fragment_subject',
    leftText: '',
    rightText: 'cheered when the robot finished the maze.',
    plates: [
      { id: 'p1', text: 'The fourth-grade students', role: 'subject', isCorrect: true },
      { id: 'p2', text: 'clapped their hands loudly', role: 'predicate', isCorrect: false, wrongReason: 'That is an action. Pick a Subject!' },
      { id: 'p3', text: 'built the winning robot', role: 'predicate', isCorrect: false, wrongReason: 'Need a Subject (who/what)!' },
    ],
    failureSummary: 'FRAGMENT! Missing a Subject (who or what).',
  },
  {
    id: 'fsub_7',
    kind: 'fragment_subject',
    leftText: '',
    rightText: 'splashed down the rocky waterfall.',
    plates: [
      { id: 'p1', text: 'The rushing cold water', role: 'subject', isCorrect: true },
      { id: 'p2', text: 'foamed around the stones', role: 'predicate', isCorrect: false, wrongReason: 'That is a Predicate. Choose a Subject!' },
      { id: 'p3', text: 'echoed through the gorge', role: 'predicate', isCorrect: false, wrongReason: 'Need a Subject (who/what)!' },
    ],
    failureSummary: 'FRAGMENT! Missing a Subject (who or what).',
  },
];

const FRAGMENT_PREDICATE_BANK: SentencePrompt[] = [
  {
    id: 'fpred_1',
    kind: 'fragment_predicate',
    leftText: 'The heavy cargo truck',
    rightText: '',
    plates: [
      { id: 'p1', text: 'carried steel beams safely.', role: 'predicate', isCorrect: true },
      { id: 'p2', text: 'the tall suspension tower', role: 'subject', isCorrect: false, wrongReason: 'That is a Subject. Add a Predicate (action)!' },
      { id: 'p3', text: 'a busy canyon highway', role: 'subject', isCorrect: false, wrongReason: 'Need an action (Predicate) on the right!' },
    ],
    failureSummary: 'FRAGMENT! Missing a Predicate (action/state).',
  },
  {
    id: 'fpred_2',
    kind: 'fragment_predicate',
    leftText: 'Two curious squirrels',
    rightText: '',
    plates: [
      { id: 'p1', text: 'scampered up the oak tree.', role: 'predicate', isCorrect: true },
      { id: 'p2', text: 'a basket of crunchy acorns', role: 'subject', isCorrect: false, wrongReason: 'That is a Subject. Pick an action (Predicate)!' },
      { id: 'p3', text: 'the sunny park trail', role: 'subject', isCorrect: false, wrongReason: 'Add a Predicate telling what they did!' },
    ],
    failureSummary: 'FRAGMENT! Missing a Predicate (action/state).',
  },
  {
    id: 'fpred_3',
    kind: 'fragment_predicate',
    leftText: 'My clever little sister',
    rightText: '',
    plates: [
      { id: 'p1', text: 'solved the tricky bridge puzzle.', role: 'predicate', isCorrect: true },
      { id: 'p2', text: 'her blue drafting pencil', role: 'subject', isCorrect: false, wrongReason: 'That is a Subject. Add a Predicate (action)!' },
      { id: 'p3', text: 'a stack of clean paper', role: 'subject', isCorrect: false, wrongReason: 'Need a Predicate (what she did)!' },
    ],
    failureSummary: 'FRAGMENT! Missing a Predicate (action/state).',
  },
  {
    id: 'fpred_4',
    kind: 'fragment_predicate',
    leftText: 'The bright green weld sparks',
    rightText: '',
    plates: [
      { id: 'p1', text: 'lit up the steel truss.', role: 'predicate', isCorrect: true },
      { id: 'p2', text: 'a sturdy iron girder', role: 'subject', isCorrect: false, wrongReason: 'That is a Subject. Pick a Predicate!' },
      { id: 'p3', text: 'the inspector in the hard hat', role: 'subject', isCorrect: false, wrongReason: 'Need an action (Predicate) on the right!' },
    ],
    failureSummary: 'FRAGMENT! Missing a Predicate (action/state).',
  },
  {
    id: 'fpred_5',
    kind: 'fragment_predicate',
    leftText: 'A colorful hot-air balloon',
    rightText: '',
    plates: [
      { id: 'p1', text: 'floated gently over the canyon.', role: 'predicate', isCorrect: true },
      { id: 'p2', text: 'the crisp morning breeze', role: 'subject', isCorrect: false, wrongReason: 'That is a Subject. Add a Predicate!' },
      { id: 'p3', text: 'five fluffy white clouds', role: 'subject', isCorrect: false, wrongReason: 'Pick a Predicate (action/state)!' },
    ],
    failureSummary: 'FRAGMENT! Missing a Predicate (action/state).',
  },
  {
    id: 'fpred_6',
    kind: 'fragment_predicate',
    leftText: 'The goalie on our team',
    rightText: '',
    plates: [
      { id: 'p1', text: 'blocked the fast soccer shot.', role: 'predicate', isCorrect: true },
      { id: 'p2', text: 'a brand new soccer ball', role: 'subject', isCorrect: false, wrongReason: 'That is a Subject. Add a Predicate!' },
      { id: 'p3', text: 'the cheering crowd', role: 'subject', isCorrect: false, wrongReason: 'Need an action (Predicate)!' },
    ],
    failureSummary: 'FRAGMENT! Missing a Predicate (action/state).',
  },
  {
    id: 'fpred_7',
    kind: 'fragment_predicate',
    leftText: 'Our neighborhood library',
    rightText: '',
    plates: [
      { id: 'p1', text: 'opens early every Saturday.', role: 'predicate', isCorrect: true },
      { id: 'p2', text: 'rows of adventure books', role: 'subject', isCorrect: false, wrongReason: 'That is a Subject. Pick a Predicate!' },
      { id: 'p3', text: 'the quiet reading corner', role: 'subject', isCorrect: false, wrongReason: 'Add a Predicate (action/state)!' },
    ],
    failureSummary: 'FRAGMENT! Missing a Predicate (action/state).',
  },
];

const RUNON_BANK: SentencePrompt[] = [
  {
    id: 'run_1',
    kind: 'runon',
    leftText: 'The crane lifted the girder',
    rightText: 'the crew cheered loudly.',
    plates: [
      { id: 's1', text: '.', role: 'split', isCorrect: true },
      { id: 's2', text: ', and', role: 'split', isCorrect: true },
      { id: 's3', text: ', but', role: 'split', isCorrect: false, wrongReason: 'Both ideas agree—use a Period (.) or ", and"!' },
    ],
    failureSummary: 'RUN-ON! Split the two fused clauses with "." or ", and".',
  },
  {
    id: 'run_2',
    kind: 'runon',
    leftText: 'The wind blew fiercely',
    rightText: 'the sturdy bridge held firm.',
    plates: [
      { id: 's1', text: '.', role: 'split', isCorrect: true },
      { id: 's2', text: ', but', role: 'split', isCorrect: true },
      { id: 's3', text: ', and', role: 'split', isCorrect: false, wrongReason: 'These two ideas contrast—use "." or ", but"!' },
    ],
    failureSummary: 'RUN-ON! Split the two fused clauses with "." or ", but".',
  },
  {
    id: 'run_3',
    kind: 'runon',
    leftText: 'Maya drew the blueprint',
    rightText: 'Leo checked the steel cables.',
    plates: [
      { id: 's1', text: '.', role: 'split', isCorrect: true },
      { id: 's2', text: ', and', role: 'split', isCorrect: true },
      { id: 's3', text: ', but', role: 'split', isCorrect: false, wrongReason: 'They are working together—use "." or ", and"!' },
    ],
    failureSummary: 'RUN-ON! Split the two fused clauses with "." or ", and".',
  },
  {
    id: 'run_4',
    kind: 'runon',
    leftText: 'The truck was very heavy',
    rightText: 'it rolled across smoothly.',
    plates: [
      { id: 's1', text: '.', role: 'split', isCorrect: true },
      { id: 's2', text: ', but', role: 'split', isCorrect: true },
      { id: 's3', text: ', and', role: 'split', isCorrect: false, wrongReason: 'That is a surprising contrast—use "." or ", but"!' },
    ],
    failureSummary: 'RUN-ON! Split the two fused clauses with "." or ", but".',
  },
  {
    id: 'run_5',
    kind: 'runon',
    leftText: 'Rain tapped on the roof',
    rightText: 'thunder echoed in the canyon.',
    plates: [
      { id: 's1', text: '.', role: 'split', isCorrect: true },
      { id: 's2', text: ', and', role: 'split', isCorrect: true },
      { id: 's3', text: ', but', role: 'split', isCorrect: false, wrongReason: 'Both describe the storm—use "." or ", and"!' },
    ],
    failureSummary: 'RUN-ON! Split the two fused clauses with "." or ", and".',
  },
  {
    id: 'run_6',
    kind: 'runon',
    leftText: 'We packed our lunches',
    rightText: 'we forgot the juice boxes.',
    plates: [
      { id: 's1', text: '.', role: 'split', isCorrect: true },
      { id: 's2', text: ', but', role: 'split', isCorrect: true },
      { id: 's3', text: ', and', role: 'split', isCorrect: false, wrongReason: 'These ideas contrast—use "." or ", but"!' },
    ],
    failureSummary: 'RUN-ON! Split the two fused clauses with "." or ", but".',
  },
  {
    id: 'run_7',
    kind: 'runon',
    leftText: 'The rivets locked tight',
    rightText: 'the green gauge lit up.',
    plates: [
      { id: 's1', text: '.', role: 'split', isCorrect: true },
      { id: 's2', text: ', and', role: 'split', isCorrect: true },
      { id: 's3', text: ', but', role: 'split', isCorrect: false, wrongReason: 'One event follows the other—use "." or ", and"!' },
    ],
    failureSummary: 'RUN-ON! Split the two fused clauses with "." or ", and".',
  },
];

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function clonePromptWithShuffledPlates(prompt: SentencePrompt): SentencePrompt {
  return {
    ...prompt,
    plates: prompt.kind === 'runon' ? [...prompt.plates] : shuffle(prompt.plates),
  };
}

/**
 * Builds a balanced 10-truck inspection shift:
 * - Wave 1: Missing-Subject Fragment (easy intro!)
 * - Wave 2: Missing-Predicate Fragment
 * - Wave 3: Run-On Sentence
 * - Wave 4: OVERSIZED HEAVY TRUCK (2 beams: Fragment + Run-On)
 * - Wave 5: Complete Sentence (already green/stable — verify & clear!)
 * - Wave 6: Fragment (Subject or Predicate)
 * - Wave 7: OVERSIZED HEAVY TRUCK (2 beams: Missing Subject + Missing Predicate)
 * - Wave 8: Run-On Sentence
 * - Wave 9: Complete Sentence or Fragment
 * - Wave 10: FINAL OVERSIZED HEAVY TRUCK (2 beams: Fragment + Run-On)
 */
export function generateShiftWaves(): TruckWave[] {
  const completes = shuffle(COMPLETE_BANK);
  const fSubs = shuffle(FRAGMENT_SUBJECT_BANK);
  const fPreds = shuffle(FRAGMENT_PREDICATE_BANK);
  const runons = shuffle(RUNON_BANK);

  let ci = 0;
  let si = 0;
  let pi = 0;
  let ri = 0;

  const takeComplete = () => clonePromptWithShuffledPlates(completes[ci++ % completes.length]);
  const takeFSub = () => clonePromptWithShuffledPlates(fSubs[si++ % fSubs.length]);
  const takeFPred = () => clonePromptWithShuffledPlates(fPreds[pi++ % fPreds.length]);
  const takeRunon = () => clonePromptWithShuffledPlates(runons[ri++ % runons.length]);

  const makeBeam = (index: number, prompt: SentencePrompt): ActiveBeam => ({
    index,
    prompt,
    repaired: prompt.kind === 'complete',
    approved: false,
    failed: false,
  });

  const wavePlans: SentencePrompt[][] = [
    [takeFSub()],
    [takeFPred()],
    [takeRunon()],
    [takeFSub(), takeRunon()], // Wave 4: Heavy
    [takeComplete()],
    [takeFPred()],
    [takeFSub(), takeFPred()], // Wave 7: Heavy
    [takeRunon()],
    [takeComplete()],
    [takeFPred(), takeRunon()], // Wave 10: Final Heavy
  ];

  return wavePlans.map((prompts, idx) => {
    const waveNumber = idx + 1;
    const isHeavy = HEAVY_WAVE_NUMBERS.has(waveNumber);
    // Comfortable, fair speed: ~13.5s approach for normal, ~19s approach for heavy (2 beams)
    // Truck hits the span fail threshold around progress = 0.48
    const baseSpeed = isHeavy ? 0.026 : 0.036 + idx * 0.0012;
    return {
      waveNumber,
      isHeavy,
      beams: prompts.map((p, bIdx) => makeBeam(bIdx, p)),
      progress: 0,
      baseSpeed,
      boosting: false,
      failed: false,
    };
  });
}
