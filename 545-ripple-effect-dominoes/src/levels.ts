import { ChainEvaluation, EventCardData, LevelData } from './types';

export const LEVELS: LevelData[] = [
  {
    id: 1,
    title: 'The Water Cycle',
    category: 'Science',
    prompt: 'Trace how sunshine turns ocean water into garden rain!',
    trigger: {
      id: 'l1_trigger',
      label: 'Sun heats ocean water',
      icon: 'sun_ocean',
    },
    solution: [
      {
        id: 'l1_s1',
        label: 'Water evaporates into vapor',
        icon: 'vapor',
      },
      {
        id: 'l1_s2',
        label: 'Vapor cools into clouds',
        icon: 'clouds',
      },
      {
        id: 'l1_s3',
        label: 'Rain falls on the garden',
        icon: 'rain_garden',
      },
    ],
    redHerrings: [],
    summary: 'Solar heat makes ocean water evaporate, rise and cool into clouds, and fall back down as rain!',
  },
  {
    id: 2,
    title: 'Cookie Baking Mix-Up',
    category: 'Story',
    prompt: 'Follow the kitchen chain reaction from one tiny mistake!',
    trigger: {
      id: 'l2_trigger',
      label: 'Forgot to set the timer',
      icon: 'timer',
    },
    solution: [
      {
        id: 'l2_s1',
        label: 'Cookies bake way too long',
        icon: 'cookies_oven',
      },
      {
        id: 'l2_s2',
        label: 'Smoke alarm starts beeping',
        icon: 'smoke_alarm',
      },
      {
        id: 'l2_s3',
        label: 'Everyone opens the windows',
        icon: 'open_window',
      },
    ],
    redHerrings: [],
    summary: 'Forgetting the timer caused overbaked cookies, which set off the smoke alarm and sent everyone rushing to air out the kitchen!',
  },
  {
    id: 3,
    title: 'Bees & Apple Blossoms',
    category: 'Science',
    prompt: 'Watch out for coincidences! Only true causes grow apples.',
    trigger: {
      id: 'l3_trigger',
      label: 'Spring flowers bloom',
      icon: 'flower',
    },
    solution: [
      {
        id: 'l3_s1',
        label: 'Bees visit to sip nectar',
        icon: 'bee',
      },
      {
        id: 'l3_s2',
        label: 'Pollen sticks to bee legs',
        icon: 'pollen',
      },
      {
        id: 'l3_s3',
        label: 'Flowers grow into apples',
        icon: 'apple',
      },
    ],
    redHerrings: [
      {
        id: 'l3_rh1',
        label: 'A cloud passes overhead',
        icon: 'passing_cloud',
        isRedHerring: true,
        redHerringReason:
          'Coincidence! A cloud drifting by happened on the same spring day, but it didn’t bring bees or pollinate the flowers.',
      },
      {
        id: 'l3_rh2',
        label: 'A squirrel climbs a tree',
        icon: 'squirrel',
        isRedHerring: true,
        redHerringReason:
          'Coincidence! Squirrels live near orchards, but climbing a branch doesn’t carry pollen between flowers.',
      },
    ],
    summary: 'Blooming flowers attract bees for nectar; pollen sticks to their legs and pollinates blossoms so they can grow into apples!',
  },
  {
    id: 4,
    title: 'Rain on the Bare Hill',
    category: 'Science',
    prompt: 'Link how erosion changes a stream—leave coincidences behind!',
    trigger: {
      id: 'l4_trigger',
      label: 'Heavy rain hits bare hill',
      icon: 'rain_hill',
    },
    solution: [
      {
        id: 'l4_s1',
        label: 'Loose soil washes down',
        icon: 'wash_soil',
      },
      {
        id: 'l4_s2',
        label: 'Stream water turns muddy',
        icon: 'muddy_stream',
      },
      {
        id: 'l4_s3',
        label: 'Fish swim to clear pools',
        icon: 'fish',
      },
    ],
    redHerrings: [
      {
        id: 'l4_rh1',
        label: 'A frog croaks on a log',
        icon: 'frog',
        isRedHerring: true,
        redHerringReason:
          'Coincidence! Frogs love rainy days, but croaking on a log didn’t wash soil into the water.',
      },
      {
        id: 'l4_rh2',
        label: 'Hiker puts on yellow coat',
        icon: 'raincoat',
        isRedHerring: true,
        redHerringReason:
          'Coincidence! A hiker wearing a raincoat happens during rain, but it doesn’t cause the stream to turn muddy.',
      },
    ],
    summary: 'Heavy rain washes loose soil off a bare hill into the stream, muddying the water so fish move to clearer pools.',
  },
  {
    id: 5,
    title: 'The Cobblestone Road',
    category: 'History',
    prompt: 'See how a muddy problem sparked a clever town invention!',
    trigger: {
      id: 'l5_trigger',
      label: 'Heavy rain floods road',
      icon: 'flood_road',
    },
    solution: [
      {
        id: 'l5_s1',
        label: 'Wagons get stuck in mud',
        icon: 'stuck_wagon',
      },
      {
        id: 'l5_s2',
        label: 'Town lays down flat stones',
        icon: 'flat_stones',
      },
      {
        id: 'l5_s3',
        label: 'Carts roll smooth to market',
        icon: 'market_cart',
      },
    ],
    redHerrings: [
      {
        id: 'l5_rh1',
        label: 'Town clock strikes noon',
        icon: 'town_clock',
        isRedHerring: true,
        redHerringReason:
          'Coincidence! The clock strikes noon every day—whether the road is muddy or paved with stones.',
      },
      {
        id: 'l5_rh2',
        label: 'Bakers sell warm bread',
        icon: 'warm_bread',
        isRedHerring: true,
        redHerringReason:
          'Coincidence! Bakers work at the market, but selling bread didn’t pull wagons out of mud or pave the road.',
      },
    ],
    summary: 'Flooded roads trapped wagons in mud, inspiring townspeople to pave the road with flat stones so carts could roll smoothly!',
  },
  {
    id: 6,
    title: 'Workshop Garden Machine',
    category: 'Science',
    prompt: 'Grand Finale! Wire a 4-step Rube-Goldberg garden contraption.',
    trigger: {
      id: 'l6_trigger',
      label: 'Marble rolls down ramp',
      icon: 'marble_ramp',
    },
    solution: [
      {
        id: 'l6_s1',
        label: 'Marble bumps brass lever',
        icon: 'lever',
      },
      {
        id: 'l6_s2',
        label: 'Lever tips watering can',
        icon: 'watering_can',
      },
      {
        id: 'l6_s3',
        label: 'Water pours on dry seeds',
        icon: 'water_seeds',
      },
      {
        id: 'l6_s4',
        label: 'Green sprouts pop up',
        icon: 'sprouts',
      },
    ],
    redHerrings: [
      {
        id: 'l6_rh1',
        label: 'A cat naps by the window',
        icon: 'nap_cat',
        isRedHerring: true,
        redHerringReason:
          'Coincidence! The sleepy cat is just watching nearby—napping doesn’t tip the lever or water the seeds.',
      },
      {
        id: 'l6_rh2',
        label: 'Bell rings down the street',
        icon: 'street_bell',
        isRedHerring: true,
        redHerringReason:
          'Coincidence! Hearing a distant street bell happened at the same time, but it didn’t move any part of our machine.',
      },
    ],
    summary: 'Rolling energy bumped the lever, tipped the watering can, soaked the seeds, and helped green sprouts grow!',
  },
];

export function getAllDockCards(level: LevelData): EventCardData[] {
  return [...level.solution, ...level.redHerrings];
}

export function findCardById(level: LevelData, id: string): EventCardData | undefined {
  if (level.trigger.id === id) return level.trigger;
  return getAllDockCards(level).find((c) => c.id === id);
}

/**
 * Evaluates a player's placed dominoes against the true causal order.
 * Returns exact stall index and a kid-friendly Cause-and-Effect explanation.
 */
export function evaluateChain(level: LevelData, placedIds: (string | null)[]): ChainEvaluation {
  for (let i = 0; i < level.solution.length; i++) {
    const placedId = placedIds[i];
    const expected = level.solution[i];
    const prevLabel = i === 0 ? level.trigger.label : level.solution[i - 1].label;

    if (!placedId) {
      return {
        ok: false,
        stallSlotIndex: i,
        stallTag: 'Empty Slot',
        stallTitle: '💨 Track Gap!',
        stallReason: `Slot ${i + 1} is empty! Place the domino caused by "${prevLabel}".`,
        validSlotCount: i,
      };
    }

    if (placedId === expected.id) {
      continue;
    }

    const placedCard = findCardById(level, placedId);
    if (!placedCard) {
      return {
        ok: false,
        stallSlotIndex: i,
        stallTag: 'Broken Link',
        stallTitle: '💨 Chain Stalled!',
        stallReason: `"${prevLabel}" doesn't directly cause that step. Try another tile!`,
        validSlotCount: i,
      };
    }

    if (placedCard.isRedHerring) {
      return {
        ok: false,
        stallSlotIndex: i,
        stallTag: 'Coincidence!',
        stallTitle: '💨 Not a True Cause!',
        stallReason:
          placedCard.redHerringReason ||
          `"${placedCard.label}" happened around the same time, but it didn't cause the next step! Move it back to the tray.`,
        validSlotCount: i,
      };
    }

    // Valid event tile, but placed in the wrong order
    const trueIndex = level.solution.findIndex((s) => s.id === placedId);
    if (trueIndex > i) {
      return {
        ok: false,
        stallSlotIndex: i,
        stallTag: 'Skipped Step',
        stallTitle: '💨 Missing Middle Step!',
        stallReason: `"${prevLabel}" doesn't jump straight to "${placedCard.label}". Something needs to happen in between first!`,
        validSlotCount: i,
      };
    }

    return {
      ok: false,
      stallSlotIndex: i,
      stallTag: 'Out of Order',
      stallTitle: '💨 Cause & Effect Swapped!',
      stallReason: `Check the order! "${placedCard.label}" happens earlier in the chain, not after "${prevLabel}".`,
      validSlotCount: i,
    };
  }

  return {
    ok: true,
    stallSlotIndex: -1,
    stallTag: 'Complete',
    stallTitle: '🔔 Chain Complete!',
    stallReason: level.summary,
    validSlotCount: level.solution.length,
  };
}
