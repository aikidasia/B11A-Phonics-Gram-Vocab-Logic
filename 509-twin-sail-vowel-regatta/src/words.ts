import { BuoyWord, LegConfig, VowelTeam } from './types';

export const WORD_BANK: readonly BuoyWord[] = [
  // ai
  { word: 'SAIL', prefix: 'S', team: 'ai', suffix: 'L', clue: 'Catches the wind on a boat' },
  { word: 'RAIN', prefix: 'R', team: 'ai', suffix: 'N', clue: 'Drops falling from storm clouds' },
  { word: 'TRAIN', prefix: 'TR', team: 'ai', suffix: 'N', clue: 'Rides along metal tracks' },
  { word: 'SNAIL', prefix: 'SN', team: 'ai', suffix: 'L', clue: 'Slow creature with a spiral shell' },
  { word: 'CHAIN', prefix: 'CH', team: 'ai', suffix: 'N', clue: 'Metal links holding an anchor' },
  { word: 'PAIL', prefix: 'P', team: 'ai', suffix: 'L', clue: 'Bucket for sand and water' },
  { word: 'MAIL', prefix: 'M', team: 'ai', suffix: 'L', clue: 'Letters sent in a postbox' },

  // ea
  { word: 'BEACH', prefix: 'B', team: 'ea', suffix: 'CH', clue: 'Warm sandy ocean shore' },
  { word: 'LEAF', prefix: 'L', team: 'ea', suffix: 'F', clue: 'Grows green on a tree branch' },
  { word: 'PEACH', prefix: 'P', team: 'ea', suffix: 'CH', clue: 'Sweet fuzzy summer fruit' },
  { word: 'DREAM', prefix: 'DR', team: 'ea', suffix: 'M', clue: 'Story you see while sleeping' },
  { word: 'TEAM', prefix: 'T', team: 'ea', suffix: 'M', clue: 'Crew sailing together' },
  { word: 'SEA', prefix: 'S', team: 'ea', suffix: '', clue: 'Big salty ocean water' },
  { word: 'SEAL', prefix: 'S', team: 'ea', suffix: 'L', clue: 'Playful whiskered ocean swimmer' },

  // oa
  { word: 'BOAT', prefix: 'B', team: 'oa', suffix: 'T', clue: 'Floats and sails on water' },
  { word: 'SOAP', prefix: 'S', team: 'oa', suffix: 'P', clue: 'Makes bubbles to wash hands' },
  { word: 'GOAT', prefix: 'G', team: 'oa', suffix: 'T', clue: 'Farm animal with little horns' },
  { word: 'FLOAT', prefix: 'FL', team: 'oa', suffix: 'T', clue: 'Stay up on top of the waves' },
  { word: 'TOAST', prefix: 'T', team: 'oa', suffix: 'ST', clue: 'Warm crispy breakfast bread' },
  { word: 'COAST', prefix: 'C', team: 'oa', suffix: 'ST', clue: 'Land right beside the ocean' },
  { word: 'COAT', prefix: 'C', team: 'oa', suffix: 'T', clue: 'Warm jacket for chilly breezes' },

  // oi
  { word: 'COIN', prefix: 'C', team: 'oi', suffix: 'N', clue: 'Shiny metal treasure piece' },
  { word: 'POINT', prefix: 'P', team: 'oi', suffix: 'NT', clue: 'Show the way with a finger' },
  { word: 'SOIL', prefix: 'S', team: 'oi', suffix: 'L', clue: 'Rich garden earth for plants' },
  { word: 'BOIL', prefix: 'B', team: 'oi', suffix: 'L', clue: 'Bubble hot water on a stove' },
  { word: 'JOIN', prefix: 'J', team: 'oi', suffix: 'N', clue: 'Come together with the crew' },
  { word: 'NOISE', prefix: 'N', team: 'oi', suffix: 'SE', clue: 'A loud sound you can hear' },

  // ou
  { word: 'CLOUD', prefix: 'CL', team: 'ou', suffix: 'D', clue: 'Fluffy white puff in the sky' },
  { word: 'SHOUT', prefix: 'SH', team: 'ou', suffix: 'T', clue: 'Call out loud across the bay' },
  { word: 'HOUSE', prefix: 'H', team: 'ou', suffix: 'SE', clue: 'Cozy home by the harbor' },
  { word: 'MOUSE', prefix: 'M', team: 'ou', suffix: 'SE', clue: 'Tiny squeaking furry critter' },
  { word: 'SOUTH', prefix: 'S', team: 'ou', suffix: 'TH', clue: 'Compass direction opposite north' },
  { word: 'ROUND', prefix: 'R', team: 'ou', suffix: 'ND', clue: 'Shaped like a ship wheel' },

  // ow
  { word: 'CROWN', prefix: 'CR', team: 'ow', suffix: 'N', clue: 'Golden royal hat for a winner' },
  { word: 'SNOW', prefix: 'SN', team: 'ow', suffix: '', clue: 'Soft white winter flakes' },
  { word: 'BOWL', prefix: 'B', team: 'ow', suffix: 'L', clue: 'Deep dish for warm soup' },
  { word: 'CLOWN', prefix: 'CL', team: 'ow', suffix: 'N', clue: 'Funny circus performer' },
  { word: 'GROW', prefix: 'GR', team: 'ow', suffix: '', clue: 'Get taller like a plant' },
  { word: 'TOWN', prefix: 'T', team: 'ow', suffix: 'N', clue: 'Small seaside village' },
  { word: 'GLOW', prefix: 'GL', team: 'ow', suffix: '', clue: 'Warm lighthouse shine at dusk' },
];

export const REGATTA_LEGS: readonly LegConfig[] = [
  {
    index: 0,
    name: 'Leg 1: Sunlit Cove',
    buoyCount: 5,
    teams: ['ai', 'ea', 'oa'],
    currentStrength: 0.35,
    buoySpacing: 520,
  },
  {
    index: 1,
    name: 'Leg 2: Lighthouse Strait',
    buoyCount: 6,
    teams: ['oi', 'ou', 'ow', 'ai', 'ea', 'oa'],
    currentStrength: 0.6,
    buoySpacing: 560,
  },
  {
    index: 2,
    name: 'Leg 3: Golden Harbor',
    buoyCount: 7,
    teams: ['ai', 'ea', 'oa', 'oi', 'ou', 'ow'],
    currentStrength: 0.85,
    buoySpacing: 600,
  },
];

export function getLegConfig(legIndex: number): LegConfig {
  if (legIndex < REGATTA_LEGS.length) {
    return REGATTA_LEGS[legIndex];
  }
  const lapNum = legIndex - REGATTA_LEGS.length + 1;
  return {
    index: legIndex,
    name: `Endless Lap ${lapNum}`,
    buoyCount: 7 + Math.min(3, lapNum),
    teams: ['ai', 'ea', 'oa', 'oi', 'ou', 'ow'],
    currentStrength: Math.min(1.0, 0.85 + lapNum * 0.05),
    buoySpacing: 600,
  };
}

export function pickWordsForLeg(leg: LegConfig): BuoyWord[] {
  const pool = WORD_BANK.filter((w) => leg.teams.includes(w.team));
  // Ensure good variety across teams in the leg
  const byTeam = new Map<VowelTeam, BuoyWord[]>();
  for (const t of leg.teams) {
    byTeam.set(t, shuffle(pool.filter((w) => w.team === t)));
  }

  const chosen: BuoyWord[] = [];
  const usedWords = new Set<string>();
  const teamOrder = shuffle([...leg.teams]);

  // First ensure the opening buoy in Leg 1 is a super iconic word like SAIL or BOAT
  if (leg.index === 0) {
    const starter = WORD_BANK.find((w) => w.word === 'SAIL');
    if (starter) {
      chosen.push(starter);
      usedWords.add(starter.word);
    }
  }

  let cursor = 0;
  while (chosen.length < leg.buoyCount) {
    const team = teamOrder[cursor % teamOrder.length];
    cursor++;
    const list = byTeam.get(team) ?? [];
    const next = list.find((w) => !usedWords.has(w.word));
    if (next) {
      chosen.push(next);
      usedWords.add(next.word);
    } else {
      const fallback = pool.find((w) => !usedWords.has(w.word));
      if (!fallback) break;
      chosen.push(fallback);
      usedWords.add(fallback.word);
    }
  }
  return chosen;
}

function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
