import type { FableData, RingType } from './types';

export const RING_META: Record<
  RingType,
  {
    label: string;
    shortDesc: string;
    color: string;
    glowColor: string;
    badgeBg: string;
  }
> = {
  topic: {
    label: 'TOPIC',
    shortDesc: '1–2 word big idea',
    color: '#f2c16b',
    glowColor: 'rgba(242, 193, 107, 0.55)',
    badgeBg: '#6e4519',
  },
  summary: {
    label: 'SUMMARY',
    shortDesc: 'Story-specific events',
    color: '#7ed4cc',
    glowColor: 'rgba(110, 206, 198, 0.52)',
    badgeBg: '#1b5357',
  },
  theme: {
    label: 'THEME',
    shortDesc: 'Universal life lesson',
    color: '#ffe082',
    glowColor: 'rgba(255, 215, 96, 0.62)',
    badgeBg: '#7a520e',
  },
};

export const FABLES: FableData[] = [
  {
    id: 'borrowed_lantern',
    numeral: 'I',
    title: 'The Borrowed Lantern',
    story:
      'When autumn fog rolled over the harbor, Mira noticed old Tomas struggling to mend his fishing nets in the dark. Though her own lantern had barely an hour of oil left, she hung it on his post so he could finish before the tide rose. Walking home by moonlight, Mira shivered in the chill, yet smiled at the warm glow still shining behind her.',
    trinket: {
      id: 'lantern',
      name: "Storyteller's Lantern",
      subtitle: 'Awarded for calibrating generosity',
      spritePath: 'assets/sprites/trinket_lantern.png',
    },
    cards: [
      {
        id: 'f1_c1',
        text: 'Generosity',
        ring: 'topic',
        hints: {
          summary: 'A single big-idea word with no story plot belongs in the Topic ring.',
          theme: 'One word names a subject, not a full life lesson — try the Topic ring!',
        },
      },
      {
        id: 'f1_c2',
        text: "Mira hung her last lantern on Tomas's post so he could mend his nets.",
        ring: 'summary',
        hints: {
          topic: 'This full sentence tells what happened in the story rather than a 1–2 word Topic.',
          theme: 'Notice it names Mira and Tomas — plot-specific events belong in Summary, not Theme.',
        },
      },
      {
        id: 'f1_c3',
        text: 'True kindness often asks us to share something we need ourselves.',
        ring: 'theme',
        hints: {
          topic: 'This is a complete life lesson, much deeper than a 1–2 word Topic.',
          summary: 'No character names here! A lesson anyone can apply belongs in the Theme ring.',
        },
      },
    ],
  },
  {
    id: 'clockwork_meadow',
    numeral: 'II',
    title: 'The Wren and the Beetle',
    story:
      'Every morning, a tiny wren watched a proud beetle boast about how fast he could roll pebbles down the hill. When a sudden rainstorm flooded the beetles’ burrows, the wren spent all afternoon weaving dry twigs into a shelter for the whole colony. By sunset, the beetle quietly thanked the wren, realizing speed could not build a roof.',
    trinket: {
      id: 'owl',
      name: 'Clockwork Owl',
      subtitle: 'Awarded for calibrating humility',
      spritePath: 'assets/sprites/trinket_owl.png',
    },
    cards: [
      {
        id: 'f2_c1',
        text: 'Humility & Helpfulness',
        ring: 'topic',
        hints: {
          summary: 'Short big-idea phrases without plot details belong in the Topic ring.',
          theme: 'This names the subject, not a complete life lesson — try the Topic ring.',
        },
      },
      {
        id: 'f2_c2',
        text: 'The wren wove dry twigs into a shelter after rain flooded the burrows.',
        ring: 'summary',
        hints: {
          topic: 'This describes a specific event from the fable, not a short Topic.',
          theme: 'It retells what the wren did in this specific story — place it in Summary.',
        },
      },
      {
        id: 'f2_c3',
        text: 'The proud beetle boasted about rolling pebbles quickly down the hill.',
        ring: 'summary',
        hints: {
          topic: 'This is a plot detail about the beetle, not a 1–2 word Topic.',
          theme: 'This focuses on the beetle’s actions in the story rather than a universal lesson.',
        },
      },
      {
        id: 'f2_c4',
        text: 'Quiet helpfulness matters more than loud boasting when trouble arrives.',
        ring: 'theme',
        hints: {
          topic: 'A full sentence sharing wisdom goes beyond a simple Topic.',
          summary: 'It applies to anyone in real life, with no story characters — that is a Theme!',
        },
      },
    ],
  },
  {
    id: 'crooked_cedar',
    numeral: 'III',
    title: 'The Crooked Cedar',
    story:
      'On a windy cliffside, a young cedar tree bent sideways each winter while the straight pines beside it grew tall and stiff. The pines teased the cedar for its twisted trunk, until a fierce gale swept in from the sea. The rigid pines snapped in the wind, while the flexible cedar bowed low and stood unbroken at dawn.',
    trinket: {
      id: 'quill',
      name: 'Curator’s Brass Quill',
      subtitle: 'Awarded for calibrating adaptability',
      spritePath: 'assets/sprites/trinket_quill.png',
    },
    cards: [
      {
        id: 'f3_c1',
        text: 'Adaptability',
        ring: 'topic',
        hints: {
          summary: 'A single word naming the story’s subject belongs in the inner Topic ring.',
          theme: 'A Theme is a full lesson sentence; a single big-idea word is a Topic.',
        },
      },
      {
        id: 'f3_c2',
        text: 'The twisted cedar bowed in the sea gale while the stiff pines snapped.',
        ring: 'summary',
        hints: {
          topic: 'This retells the climax of the fable rather than naming a 1–2 word Topic.',
          theme: 'It specifically describes the cedar and the pines — that belongs in Summary.',
        },
      },
      {
        id: 'f3_c3',
        text: 'Being willing to bend and adjust can make us stronger than refusing to change.',
        ring: 'theme',
        hints: {
          topic: 'This full statement expresses a life lesson, not just a 1–2 word Topic.',
          summary: 'Notice no trees are mentioned! A universal truth belongs in the Theme ring.',
        },
      },
      {
        id: 'f3_c4',
        text: 'The straight pines teased the young cedar on the windy cliffside.',
        ring: 'summary',
        hints: {
          topic: 'This is a scene from the story, not a short Topic label.',
          theme: 'This tells what happened between the pines and cedar — place it in Summary.',
        },
      },
    ],
  },
  {
    id: 'half_painted_bridge',
    numeral: 'IV',
    title: 'The Half-Painted Bridge',
    story:
      'Devon hurried to finish painting the village footbridge before his friends left for the river. He skipped sanding the damp boards and slapped on a single thin coat of blue paint. By the next afternoon, the paint had peeled into ragged strips, and Devon spent twice as long scraping and repainting it properly.',
    trinket: {
      id: 'hourglass',
      name: 'Golden Sand Hourglass',
      subtitle: 'Awarded for calibrating patience',
      spritePath: 'assets/sprites/trinket_hourglass.png',
    },
    cards: [
      {
        id: 'f4_c1',
        text: 'Careful Craftsmanship',
        ring: 'topic',
        hints: {
          summary: 'A two-word subject with no plot events belongs in the Topic ring.',
          theme: 'This names the subject area, not a complete life lesson — try Topic.',
        },
      },
      {
        id: 'f4_c2',
        text: 'Devon skipped sanding the damp boards so he could reach the river faster.',
        ring: 'summary',
        hints: {
          topic: 'This tells a specific plot event about Devon, not a short Topic.',
          theme: 'It mentions Devon and the river — plot details belong in Summary.',
        },
      },
      {
        id: 'f4_c3',
        text: 'Devon learned he should never rush when painting the village footbridge.',
        ring: 'summary',
        hints: {
          topic: 'This sentence is specific to Devon’s story, not a 1–2 word Topic.',
          theme: 'Tricky! Even though it mentions a lesson, it still names Devon and the footbridge — Themes must be universal.',
        },
      },
      {
        id: 'f4_c4',
        text: 'Taking shortcuts to save time often creates more work in the end.',
        ring: 'theme',
        hints: {
          topic: 'This full life lesson goes far beyond a 1–2 word Topic.',
          summary: 'No Devon or bridge here — this lesson applies to everyone, making it a Theme!',
        },
      },
    ],
  },
  {
    id: 'whispering_orchard',
    numeral: 'V',
    title: 'The Stone-Wall Plum Tree',
    story:
      'Two neighbors, Clara and Bram, argued over which side of the stone wall owned a wild plum tree. Neither would prune its branches or water its roots while the quarrel lasted, and the tree grew tangled and barren. The next spring, they agreed to share both the chores and the harvest, and the branches hung heavy with sweet purple fruit.',
    trinket: {
      id: 'key',
      name: 'Compass-Rose Key',
      subtitle: 'Awarded for calibrating cooperation',
      spritePath: 'assets/sprites/trinket_key.png',
    },
    cards: [
      {
        id: 'f5_c1',
        text: 'Cooperation',
        ring: 'topic',
        hints: {
          summary: 'One big-idea word belongs in the inner Topic ring.',
          theme: 'A single word is a Topic — look for a full universal sentence for Theme.',
        },
      },
      {
        id: 'f5_c2',
        text: 'Clara and Bram neglected the plum tree while arguing over the stone wall.',
        ring: 'summary',
        hints: {
          topic: 'This retells what Clara and Bram did, not a 1–2 word Topic.',
          theme: 'Because it names Clara, Bram, and the plum tree, it belongs in Summary.',
        },
      },
      {
        id: 'f5_c3',
        text: 'Clara and Bram harvested sweet plums once they shared the orchard chores.',
        ring: 'summary',
        hints: {
          topic: 'This describes the ending of the plot, not a short Topic.',
          theme: 'It stays inside Clara and Bram’s story — universal Themes reach beyond the characters.',
        },
      },
      {
        id: 'f5_c4',
        text: 'Working together creates rewards that stubborn rivalry destroys.',
        ring: 'theme',
        hints: {
          topic: 'This complete statement teaches a life lesson, not just a Topic.',
          summary: 'No neighbors or plum tree mentioned — this universal message is the Theme!',
        },
      },
    ],
  },
  {
    id: 'stargazers_notebook',
    numeral: 'VI',
    title: "The Stargazer's Notebook",
    story:
      'For three winters, young Eli sketched every shooting star he saw in a battered leather notebook, even when his older cousins laughed at his messy charts. One autumn evening, Eli noticed a faint comet returning right where his notes predicted. When the town astronomer confirmed his discovery, Eli’s careful pages became the pride of the observatory.',
    trinket: {
      id: 'astrolabe',
      name: 'Pocket Astrolabe',
      subtitle: 'Awarded for calibrating persistence',
      spritePath: 'assets/sprites/trinket_astrolabe.png',
    },
    cards: [
      {
        id: 'f6_c1',
        text: 'Curiosity & Persistence',
        ring: 'topic',
        hints: {
          summary: 'This short subject label belongs in the inner Topic ring.',
          theme: 'A Theme needs a full life lesson sentence; a brief subject belongs in Topic.',
        },
      },
      {
        id: 'f6_c2',
        text: 'Eli sketched shooting stars for three winters even when his cousins laughed.',
        ring: 'summary',
        hints: {
          topic: 'This recounts an event about Eli, not a 1–2 word Topic.',
          theme: 'It mentions Eli and his cousins — story-specific details go in Summary.',
        },
      },
      {
        id: 'f6_c3',
        text: 'Eli used his charts to spot a returning comet for the town astronomer.',
        ring: 'summary',
        hints: {
          topic: 'This tells what happened at the end of the story, not a short Topic.',
          theme: 'It describes Eli’s specific discovery rather than a universal lesson for all readers.',
        },
      },
      {
        id: 'f6_c4',
        text: 'Steady dedication to what you love can lead to remarkable discoveries.',
        ring: 'theme',
        hints: {
          topic: 'This full sentence shares a broad life lesson, not a 1–2 word Topic.',
          summary: 'No Eli or comet here — a timeless truth anyone can learn belongs in Theme!',
        },
      },
    ],
  },
];

export function getFallbackHint(correctRing: RingType, attemptedRing: RingType): string {
  if (correctRing === 'topic') {
    return 'A short 1–2 word big idea without story details belongs in the Topic ring.';
  }
  if (correctRing === 'summary') {
    return attemptedRing === 'theme'
      ? 'This mentions specific characters or events from the fable — place it in Summary, not Theme.'
      : 'Plot events describing what the characters did belong in the Summary ring.';
  }
  return 'This universal life lesson applies beyond the story’s characters — place it in the Theme ring!';
}
