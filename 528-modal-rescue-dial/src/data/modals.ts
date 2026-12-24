import { DistrictDef, DistrictId, ModalDef, ModalId, Scenario } from '../types';

export const MODALS: readonly ModalDef[] = [
  {
    id: 'might',
    index: 0,
    label: 'MIGHT',
    shortTag: 'Slight Chance',
    meaning: 'MIGHT — Low possibility or uncertain chance (15–30%)',
    color: '#64b5f6',
    hex: 0x64b5f6,
  },
  {
    id: 'may',
    index: 1,
    label: 'MAY',
    shortTag: 'Permission',
    meaning: 'MAY — Polite permission or official allowance',
    color: '#26c6da',
    hex: 0x26c6da,
  },
  {
    id: 'could',
    index: 2,
    label: 'COULD',
    shortTag: 'Suggestion',
    meaning: 'COULD — Helpful option or polite suggestion',
    color: '#00e5ff',
    hex: 0x00e5ff,
  },
  {
    id: 'can',
    index: 3,
    label: 'CAN',
    shortTag: 'Ability',
    meaning: 'CAN — Clear ability or open route right now',
    color: '#26e89b',
    hex: 0x26e89b,
  },
  {
    id: 'should',
    index: 4,
    label: 'SHOULD',
    shortTag: 'Advice',
    meaning: 'SHOULD — Strong safety advice or recommendation',
    color: '#d4e157',
    hex: 0xd4e157,
  },
  {
    id: 'would',
    index: 5,
    label: 'WOULD',
    shortTag: 'Conditional',
    meaning: 'WOULD — Expected result in an "if" situation',
    color: '#ffca28',
    hex: 0xffca28,
  },
  {
    id: 'will',
    index: 6,
    label: 'WILL',
    shortTag: 'Certain Future',
    meaning: 'WILL — Definite future event with high certainty',
    color: '#ff8a3d',
    hex: 0xff8a3d,
  },
  {
    id: 'must',
    index: 7,
    label: 'MUST',
    shortTag: 'Mandatory',
    meaning: 'MUST — Absolute necessity or urgent safety command',
    color: '#ff3d57',
    hex: 0xff3d57,
  },
] as const;

export const MODAL_BY_ID: Record<ModalId, ModalDef> = Object.fromEntries(
  MODALS.map((m) => [m.id, m]),
) as Record<ModalId, ModalDef>;

export const DISTRICTS: Record<DistrictId, DistrictDef> = {
  oak_bridge: { id: 'oak_bridge', name: 'OAK BRIDGE', nx: 0.375, ny: 0.495 },
  pine_park: { id: 'pine_park', name: 'PINE PARK', nx: 0.21, ny: 0.22 },
  harbor_pier: { id: 'harbor_pier', name: 'HARBOR PIER', nx: 0.20, ny: 0.80 },
  civic_shelter: { id: 'civic_shelter', name: 'CIVIC SHELTER', nx: 0.81, ny: 0.21 },
  market_square: { id: 'market_square', name: 'MARKET SQUARE', nx: 0.83, ny: 0.74 },
};

/**
 * 16 Grade 4-5 civic-command scenarios (2 per modal verb) with unambiguous clues.
 */
export const SCENARIO_POOL: readonly Scenario[] = [
  // MIGHT (index 0) - slight chance / low possibility
  {
    id: 'might_drizzle',
    district: 'pine_park',
    category: 'WEATHER',
    clueTag: '20% CHANCE',
    briefing: 'Radar shows thin clouds west of Pine Park with only a 20% chance of light drizzle.',
    templateBefore: 'Light showers ',
    templateAfter: ' pass over Pine Park this afternoon.',
    targetModal: 'might',
    hazardVisual: 'rain',
    explanation: 'Use "might" for a small, uncertain chance like a 20% drizzle.',
  },
  {
    id: 'might_fog',
    district: 'harbor_pier',
    category: 'WEATHER',
    clueTag: 'LOW POSSIBILITY',
    briefing: 'Cool sea air is drifting near Harbor Pier; a thin patch of mist is barely possible.',
    templateBefore: 'A light mist ',
    templateAfter: ' form along Harbor Pier near sunset.',
    targetModal: 'might',
    hazardVisual: 'fog',
    explanation: 'Use "might" when an event is only a slight possibility.',
  },

  // MAY (index 1) - polite permission
  {
    id: 'may_shelter',
    district: 'civic_shelter',
    category: 'SHELTER',
    clueTag: 'OFFICIAL PERMISSION',
    briefing: 'Neighbors with leashed pets are asking if they are officially allowed inside Civic Shelter.',
    templateBefore: 'Families with leashed pets ',
    templateAfter: ' enter Civic Shelter now.',
    targetModal: 'may',
    hazardVisual: 'shelter',
    explanation: 'Use "may" to grant official or polite permission.',
  },
  {
    id: 'may_park',
    district: 'pine_park',
    category: 'SAFETY',
    clueTag: 'GRANT PERMISSION',
    briefing: 'Park rangers cleared the north trail and are allowing hikers back onto the paved path.',
    templateBefore: 'Visitors ',
    templateAfter: ' now enter the north trail at Pine Park.',
    targetModal: 'may',
    hazardVisual: 'shelter',
    explanation: 'Use "may" when giving official permission to enter an area.',
  },

  // COULD (index 2) - polite suggestion / alternative option
  {
    id: 'could_detour',
    district: 'market_square',
    category: 'TRAFFIC',
    clueTag: 'HELPFUL OPTION',
    briefing: 'Delivery vans are slowing Main Ave. Taking East Lane is one helpful optional route.',
    templateBefore: 'Drivers ',
    templateAfter: ' take East Lane to skip the Market Square slowdown.',
    targetModal: 'could',
    hazardVisual: 'traffic',
    explanation: 'Use "could" to offer a helpful option or polite suggestion.',
  },
  {
    id: 'could_carpool',
    district: 'civic_shelter',
    category: 'TRAFFIC',
    clueTag: 'SUGGESTION',
    briefing: 'Parking is filling up near Civic Shelter. Sharing rides is a smart optional idea.',
    templateBefore: 'Neighbors ',
    templateAfter: ' carpool to save parking space at Civic Shelter.',
    targetModal: 'could',
    hazardVisual: 'traffic',
    explanation: 'Use "could" to suggest a possible option without making it a rule.',
  },

  // CAN (index 3) - present ability / open capacity
  {
    id: 'can_bridge',
    district: 'oak_bridge',
    category: 'TRAFFIC',
    clueTag: 'ABILITY / OPEN',
    briefing: 'Engineers finished inspecting Oak Bridge. Both lanes are sturdy and able to carry buses.',
    templateBefore: 'City buses ',
    templateAfter: ' cross Oak Bridge safely again.',
    targetModal: 'can',
    hazardVisual: 'traffic',
    explanation: 'Use "can" to show present ability or that something is physically able to happen.',
  },
  {
    id: 'can_charge',
    district: 'civic_shelter',
    category: 'UTILITY',
    clueTag: 'CAPABILITY',
    briefing: 'The backup solar bank at Civic Shelter is online and able to charge 200 phones at once.',
    templateBefore: 'Residents ',
    templateAfter: ' charge emergency radios at Civic Shelter right now.',
    targetModal: 'can',
    hazardVisual: 'shelter',
    explanation: 'Use "can" to state what people are able to do right now.',
  },

  // SHOULD (index 4) - strong advice / recommendation
  {
    id: 'should_signs',
    district: 'market_square',
    category: 'WEATHER',
    clueTag: 'STRONG ADVICE',
    briefing: 'Gusty winds are picking up in Market Square. Securing patio umbrellas is strongly advised.',
    templateBefore: 'Shopkeepers ',
    templateAfter: ' tie down outdoor signs in Market Square.',
    targetModal: 'should',
    hazardVisual: 'wind',
    explanation: 'Use "should" to give strong safety advice or a wise recommendation.',
  },
  {
    id: 'should_coats',
    district: 'pine_park',
    category: 'WEATHER',
    clueTag: 'RECOMMENDATION',
    briefing: 'Temperatures at Pine Park are dropping fast. Wearing a warm jacket is recommended.',
    templateBefore: 'Evening walkers ',
    templateAfter: ' bring a warm jacket to Pine Park.',
    targetModal: 'should',
    hazardVisual: 'wind',
    explanation: 'Use "should" when recommending a smart precaution.',
  },

  // WOULD (index 5) - conditional result ("if...")
  {
    id: 'would_delay',
    district: 'oak_bridge',
    category: 'TRAFFIC',
    clueTag: 'IF-CONDITION',
    briefing: 'Traffic model check: if a stall happens on Oak Bridge, evening buses are expected to run late.',
    templateBefore: 'If a lane closes, buses ',
    templateAfter: ' be delayed by fifteen minutes.',
    targetModal: 'would',
    hazardVisual: 'traffic',
    explanation: 'Use "would" to describe an expected result in an "if" condition.',
  },
  {
    id: 'would_help',
    district: 'harbor_pier',
    category: 'SAFETY',
    clueTag: 'CONDITIONAL',
    briefing: 'Harbor crew report: moving small boats inland now if the tide rises is expected to prevent damage.',
    templateBefore: 'If the tide surges, extra ropes ',
    templateAfter: ' keep Harbor Pier boats steady.',
    targetModal: 'would',
    hazardVisual: 'flood',
    explanation: 'Use "would" for a conditional outcome linked to an "if" clause.',
  },

  // WILL (index 6) - definite future event / 100% scheduled
  {
    id: 'will_siren',
    district: 'market_square',
    category: 'UTILITY',
    clueTag: 'CERTAIN FUTURE',
    briefing: 'Scheduled bulletin: the storm front is 100% locked in and reaches Market Square at 6:00 PM.',
    templateBefore: 'Heavy rain ',
    templateAfter: ' arrive in Market Square at 6:00 PM sharp.',
    targetModal: 'will',
    hazardVisual: 'rain',
    explanation: 'Use "will" for a definite, certain future event.',
  },
  {
    id: 'will_close',
    district: 'harbor_pier',
    category: 'SAFETY',
    clueTag: 'DEFINITE SCHEDULE',
    briefing: 'The Coast Guard confirmed the Harbor Pier gate locks automatically at high tide tonight.',
    templateBefore: 'The Harbor Pier gate ',
    templateAfter: ' close at 8:00 PM tonight.',
    targetModal: 'will',
    hazardVisual: 'flood',
    explanation: 'Use "will" for a confirmed, certain future action.',
  },

  // MUST (index 7) - absolute necessity / emergency command
  {
    id: 'must_flood',
    district: 'oak_bridge',
    category: 'SAFETY',
    clueTag: 'URGENT COMMAND',
    briefing: 'FLASH FLOOD ALERT! Rising river water is rushing over Oak Bridge right now!',
    templateBefore: 'All drivers ',
    templateAfter: ' evacuate Oak Bridge immediately!',
    targetModal: 'must',
    hazardVisual: 'flood',
    explanation: 'Use "must" for an absolute necessity or life-safety emergency command.',
  },
  {
    id: 'must_wire',
    district: 'harbor_pier',
    category: 'SAFETY',
    clueTag: 'MANDATORY RULE',
    briefing: 'EMERGENCY! High waves are crashing across the Harbor Pier seawall—zero exceptions!',
    templateBefore: 'All visitors ',
    templateAfter: ' clear Harbor Pier right away!',
    targetModal: 'must',
    hazardVisual: 'flood',
    explanation: 'Use "must" when a safety action is mandatory with no exceptions.',
  },
];

/**
 * Builds a balanced 10-dispatch shift that covers all 8 modal verbs
 * in an escalating rhythm (calm morning -> active afternoon -> storm peak).
 */
export function buildShiftScenarios(): Scenario[] {
  const byModal = new Map<ModalId, Scenario[]>();
  for (const s of SCENARIO_POOL) {
    const arr = byModal.get(s.targetModal) ?? [];
    arr.push(s);
    byModal.set(s.targetModal, arr);
  }

  // Pick 1 from each of the 8 modals + 2 extra dramatic ones (should/must/might/will)
  const pickOne = (id: ModalId, alt = false): Scenario => {
    const list = byModal.get(id)!;
    const idx = alt ? (list.length > 1 ? 1 : 0) : Math.floor(Math.random() * list.length);
    return list[idx];
  };

  // Start with a clear, approachable opener, then mix across the spectrum, ending with high stakes
  const chosen: Scenario[] = [
    pickOne('might'),
    pickOne('can'),
    pickOne('should'),
    pickOne('may'),
    pickOne('must'),
    pickOne('could'),
    pickOne('will'),
    pickOne('would'),
    SCENARIO_POOL.find((s) => s.id === 'should_coats') ?? pickOne('should', true),
    SCENARIO_POOL.find((s) => s.id === 'must_wire') ?? pickOne('must', true),
  ];

  // Ensure no duplicate scenario IDs
  const seen = new Set<string>();
  const unique: Scenario[] = [];
  for (const s of chosen) {
    if (!seen.has(s.id)) {
      seen.add(s.id);
      unique.push(s);
    } else {
      const fallback = SCENARIO_POOL.find((cand) => !seen.has(cand.id));
      if (fallback) {
        seen.add(fallback.id);
        unique.push(fallback);
      }
    }
  }
  return unique;
}
