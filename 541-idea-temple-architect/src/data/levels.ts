import type { BlueprintLevel } from '../types';

export const BLUEPRINT_LEVELS: BlueprintLevel[] = [
  {
    id: 1,
    code: 'BP-01',
    gradeTag: 'Grade 2–3',
    title: 'Busy Honeybees',
    passage:
      'Every honeybee in a hive has an important job that helps the colony survive. The queen bee stays inside and lays thousands of eggs to keep the hive growing. Worker bees fly from flower to flower gathering sweet nectar to turn into honey. Meanwhile, guard bees wait at the entrance to chase away hungry intruders.',
    requiredPillars: 3,
    hintRoof:
      'Look for the roof beam that explains how ALL the bees in the hive work together, not just one bee or all insects.',
    hintPillars:
      'Choose the 3 details straight from the passage about jobs inside the hive (queen, workers, and guards).',
    roofs: [
      {
        id: 'r1_broad',
        text: 'Insects are the most important animals on Earth.',
        kind: 'broad',
        feedback:
          'Too broad! This passage is only about honeybees in a hive, not every insect on Earth.',
      },
      {
        id: 'r1_correct',
        text: 'Honeybees each do special jobs to keep their hive alive.',
        kind: 'correct',
        feedback: 'Solid Main Idea! Every sentence explains a special hive job.',
      },
      {
        id: 'r1_narrow',
        text: 'Guard bees wait at the hive entrance to chase away intruders.',
        kind: 'narrow',
        feedback:
          'Too narrow! That is just one detail about guard bees, not the whole passage.',
      },
    ],
    pillars: [
      {
        id: 'p1_1',
        text: 'The queen bee lays eggs so the colony keeps growing.',
        shortLabel: 'Queen lays eggs',
        isSupporting: true,
        feedback: 'Strong support! Shows the queen bee’s vital hive job.',
      },
      {
        id: 'p1_2',
        text: 'Honey tastes delicious on warm buttered toast.',
        shortLabel: 'Tasty on toast',
        isSupporting: false,
        feedback:
          'Weak trivia! That is a fun opinion about eating honey, not a job bees do in the hive.',
      },
      {
        id: 'p1_3',
        text: 'Worker bees collect flower nectar to make honey.',
        shortLabel: 'Workers gather nectar',
        isSupporting: true,
        feedback: 'Strong support! Explains the worker bees’ job.',
      },
      {
        id: 'p1_4',
        text: 'Guard bees protect the hive entrance from intruders.',
        shortLabel: 'Guards protect hive',
        isSupporting: true,
        feedback: 'Strong support! Explains the guard bees’ job.',
      },
      {
        id: 'p1_5',
        text: 'Bumblebees have fuzzy black-and-yellow stripes.',
        shortLabel: 'Fuzzy bumblebees',
        isSupporting: false,
        feedback:
          'Off-topic trivia! The passage is about honeybee jobs, not what bumblebees look like.',
      },
    ],
  },
  {
    id: 2,
    code: 'BP-02',
    gradeTag: 'Grade 3',
    title: 'The Water Cycle',
    passage:
      'Water on Earth is always moving in a giant loop between the ground and the sky. Warm sunlight heats rivers and oceans, turning liquid water into invisible vapor that rises into the air. High in the cool sky, that vapor gathers into tiny droplets and forms clouds. When the droplets grow too heavy, they fall back to Earth as rain or snow.',
    requiredPillars: 3,
    hintRoof:
      'Pick the roof beam that covers the entire loop of water moving up and back down—not all weather or just one step.',
    hintPillars:
      'Pick the 3 pillars describing the three steps in the passage: rising vapor, forming clouds, and falling rain or snow.',
    roofs: [
      {
        id: 'r2_narrow',
        text: 'Warm sunlight turns ocean water into invisible vapor.',
        kind: 'narrow',
        feedback:
          'Too narrow! That only describes evaporation, leaving out clouds and rain.',
      },
      {
        id: 'r2_broad',
        text: 'Weather affects every living thing on our planet.',
        kind: 'broad',
        feedback:
          'Too broad! The passage focuses specifically on how water moves in a cycle, not all weather.',
      },
      {
        id: 'r2_correct',
        text: 'Water moves in a continuous cycle between Earth and the sky.',
        kind: 'correct',
        feedback: 'Solid Main Idea! It covers every stage of the water cycle.',
      },
    ],
    pillars: [
      {
        id: 'p2_1',
        text: 'Sunlight warms water so it evaporates into rising vapor.',
        shortLabel: 'Sun evaporates water',
        isSupporting: true,
        feedback: 'Strong support! Step 1 of the water cycle.',
      },
      {
        id: 'p2_2',
        text: 'The Pacific Ocean is the deepest ocean on Earth.',
        shortLabel: 'Deep Pacific Ocean',
        isSupporting: false,
        feedback:
          'Off-topic trivia! Ocean depth does not explain how the water cycle works.',
      },
      {
        id: 'p2_3',
        text: 'Cooled water vapor condenses into floating clouds.',
        shortLabel: 'Vapor forms clouds',
        isSupporting: true,
        feedback: 'Strong support! Step 2 of the water cycle.',
      },
      {
        id: 'p2_4',
        text: 'Kids love splashing in puddles with bright rain boots.',
        shortLabel: 'Splashing in puddles',
        isSupporting: false,
        feedback:
          'Weak trivia! That is an unrelated detail that cannot support the science roof.',
      },
      {
        id: 'p2_5',
        text: 'Heavy cloud droplets fall back down as rain or snow.',
        shortLabel: 'Rain & snow fall',
        isSupporting: true,
        feedback: 'Strong support! Step 3 of the water cycle.',
      },
    ],
  },
  {
    id: 3,
    code: 'BP-03',
    gradeTag: 'Grade 3–4',
    title: 'Monarch Migration',
    passage:
      'Every autumn, millions of monarch butterflies embark on an amazing journey to escape freezing winters. Flying up to 3,000 miles south, they ride warm air currents across North America. Along the way, they stop at blooming wildflowers and milkweed plants for energy. At last, they reach cool mountain forests in Mexico where they cluster together on fir trees until spring.',
    requiredPillars: 3,
    hintRoof:
      'The whole passage is about monarch butterflies traveling south for winter—avoid beams about all animals or just one tree.',
    hintPillars:
      'Choose the 3 facts directly explaining their flight south, fuel stops, and winter forest shelter.',
    roofs: [
      {
        id: 'r3_correct',
        text: 'Monarch butterflies make a long seasonal journey to survive winter.',
        kind: 'correct',
        feedback: 'Solid Main Idea! Covers the journey, fuel, and winter shelter.',
      },
      {
        id: 'r3_narrow',
        text: 'Monarchs cluster together on mountain fir trees in Mexico.',
        kind: 'narrow',
        feedback:
          'Too narrow! That only mentions the final stop, not the whole migration.',
      },
      {
        id: 'r3_broad',
        text: 'Many animals travel from place to place during the year.',
        kind: 'broad',
        feedback:
          'Too broad! This passage is specifically about monarch butterflies, not all animals.',
      },
    ],
    pillars: [
      {
        id: 'p3_1',
        text: 'Butterflies have tiny colorful scales covering their wings.',
        shortLabel: 'Colorful wing scales',
        isSupporting: false,
        feedback:
          'Weak trivia! Wing scales are interesting, but they are not part of this migration passage.',
      },
      {
        id: 'p3_2',
        text: 'Monarchs fly thousands of miles south before winter freezes.',
        shortLabel: '3,000-mile flight',
        isSupporting: true,
        feedback: 'Strong support! Directly describes the long migration.',
      },
      {
        id: 'p3_3',
        text: 'Wildflowers and milkweed give them fuel along the route.',
        shortLabel: 'Milkweed fuel stops',
        isSupporting: true,
        feedback: 'Strong support! Explains how they power their journey.',
      },
      {
        id: 'p3_4',
        text: 'Many songbirds also fly south when autumn arrives.',
        shortLabel: 'Songbirds fly south',
        isSupporting: false,
        feedback:
          'Off-topic trivia! This temple is engineered for monarchs, not songbirds.',
      },
      {
        id: 'p3_5',
        text: 'They huddle on Mexican mountain fir trees until spring.',
        shortLabel: 'Mountain fir shelter',
        isSupporting: true,
        feedback: 'Strong support! Shows where they safely wait out winter.',
      },
    ],
  },
  {
    id: 4,
    code: 'BP-04',
    gradeTag: 'Grade 4',
    title: 'Roman Aqueducts',
    passage:
      'Ancient Roman engineers built remarkable stone aqueducts to bring fresh mountain water into crowded cities. Using carefully measured downhill slopes, gravity pulled water smoothly for dozens of miles without pumps. Whenever the path met a deep valley, builders raised tall stone arches to carry the channel straight across. Once inside the city, clay and lead pipes delivered clean water to public fountains, bathhouses, and homes, helping cities stay healthy.',
    requiredPillars: 4,
    hintRoof:
      'Focus on the roof that explains WHY and HOW Roman aqueducts brought water to cities—not all Roman buildings or just stone arches.',
    hintPillars:
      'Select all 4 engineering details from the passage: gravity slopes, valley arches, city pipes, and healthy cities.',
    roofs: [
      {
        id: 'r4_broad',
        text: 'The Roman Empire built many famous structures across Europe.',
        kind: 'broad',
        feedback:
          'Too broad! The passage is only about aqueducts, not all Roman buildings.',
      },
      {
        id: 'r4_narrow',
        text: 'Tall stone arches helped water channels cross deep valleys.',
        kind: 'narrow',
        feedback:
          'Too narrow! Arches were just one part of how aqueducts worked.',
      },
      {
        id: 'r4_correct',
        text: 'Roman aqueducts were engineered to bring fresh water into cities.',
        kind: 'correct',
        feedback: 'Solid Main Idea! Connects the engineering design to city water.',
      },
    ],
    pillars: [
      {
        id: 'p4_1',
        text: 'Gentle downhill slopes used gravity to move water for miles.',
        shortLabel: 'Gravity-fed slopes',
        isSupporting: true,
        feedback: 'Strong support! Explains how water moved without pumps.',
      },
      {
        id: 'p4_2',
        text: 'Tall stone arches carried water channels across deep valleys.',
        shortLabel: 'Stone valley arches',
        isSupporting: true,
        feedback: 'Strong support! Explains how engineers crossed valleys.',
      },
      {
        id: 'p4_3',
        text: 'Roman gladiators competed inside the giant Colosseum.',
        shortLabel: 'Colosseum gladiators',
        isSupporting: false,
        feedback:
          'Off-topic trivia! Gladiators have nothing to do with water aqueducts.',
      },
      {
        id: 'p4_4',
        text: 'Clay and lead pipes fed public fountains, baths, and homes.',
        shortLabel: 'City pipes & baths',
        isSupporting: true,
        feedback: 'Strong support! Shows how water reached citizens.',
      },
      {
        id: 'p4_5',
        text: 'Ancient Roman coins often showed portraits of emperors.',
        shortLabel: 'Roman emperor coins',
        isSupporting: false,
        feedback:
          'Weak trivia! Coins are a neat history fact, not support for aqueduct engineering.',
      },
      {
        id: 'p4_6',
        text: 'Steady clean water kept crowded Roman cities healthier.',
        shortLabel: 'Healthier cities',
        isSupporting: true,
        feedback: 'Strong support! Shows the big impact of clean water.',
      },
    ],
  },
  {
    id: 5,
    code: 'BP-05',
    gradeTag: 'Grade 4–5',
    title: 'Deep-Sea Hydrothermal Vents',
    passage:
      'Miles beneath the ocean waves, where sunlight never reaches, volcanic cracks called hydrothermal vents power astonishing ecosystems. Superheated water packed with minerals gushes out of chimney-like vents on the seafloor. Instead of using sunlight like plants, special bacteria turn those hot minerals into chemical food energy. Giant red tube worms, pale crabs, and blind shrimp crowd around the vents to feast on the bacteria and thrive in total darkness.',
    requiredPillars: 4,
    hintRoof:
      'Look for the roof beam explaining how hydrothermal vents power life in the pitch-black deep ocean.',
    hintPillars:
      'Pick the 4 facts that build the deep-sea vent food web: hot mineral water, bacteria making food, vent animals, and life without sunlight.',
    roofs: [
      {
        id: 'r5_narrow',
        text: 'Giant red tube worms live clustered around hot seafloor chimneys.',
        kind: 'narrow',
        feedback:
          'Too narrow! Tube worms are just one creature mentioned in the passage.',
      },
      {
        id: 'r5_correct',
        text: 'Hydrothermal vents power unique ocean-floor ecosystems without sunlight.',
        kind: 'correct',
        feedback: 'Solid Main Idea! Captures the vents, darkness, and thriving life.',
      },
      {
        id: 'r5_broad',
        text: 'The ocean floor is full of mysterious underwater landscapes.',
        kind: 'broad',
        feedback:
          'Too broad! This passage is specifically about hydrothermal vent ecosystems.',
      },
    ],
    pillars: [
      {
        id: 'p5_1',
        text: 'Superheated, mineral-rich water erupts from seafloor vents.',
        shortLabel: 'Hot mineral water',
        isSupporting: true,
        feedback: 'Strong support! Explains the energy source from the vents.',
      },
      {
        id: 'p5_2',
        text: 'Blue whales are the largest mammals living in the sea.',
        shortLabel: 'Giant blue whales',
        isSupporting: false,
        feedback:
          'Off-topic trivia! Blue whales live near the surface, not in vent ecosystems.',
      },
      {
        id: 'p5_3',
        text: 'Special bacteria turn vent chemicals into food energy.',
        shortLabel: 'Bacteria make food',
        isSupporting: true,
        feedback: 'Strong support! Shows how food is made without sunlight.',
      },
      {
        id: 'p5_4',
        text: 'Tube worms, crabs, and shrimp feed on the vent bacteria.',
        shortLabel: 'Vent animal food web',
        isSupporting: true,
        feedback: 'Strong support! Shows how animals depend on the bacteria.',
      },
      {
        id: 'p5_5',
        text: 'This deep-sea community thrives miles below any sunlight.',
        shortLabel: 'Thrives without sun',
        isSupporting: true,
        feedback: 'Strong support! Explains what makes the ecosystem unique.',
      },
      {
        id: 'p5_6',
        text: 'Research submarines use thick metal hulls to dive deep.',
        shortLabel: 'Thick sub hulls',
        isSupporting: false,
        feedback:
          'Weak trivia! Submarines are not mentioned and do not support the passage’s main idea.',
      },
    ],
  },
  {
    id: 6,
    code: 'BP-06',
    gradeTag: 'Grade 5',
    title: 'Beaver Ecosystem Engineers',
    passage:
      'Beavers are nature’s master engineers because their dams transform rushing streams into rich wetland habitats. By weaving branches, logs, and mud across a creek, beavers slow fast water and create calm ponds. Those ponds trap muddy silt and filter pollutants, leaving downstream water cleaner. The newly formed wetlands shelter frogs, fish, and nesting waterfowl, while stored pond water keeps nearby meadows green even during dry droughts.',
    requiredPillars: 4,
    hintRoof:
      'Choose the roof that explains how beaver dams reshape streams into healthy wetlands—not all forest mammals or just beaver teeth.',
    hintPillars:
      'Choose all 4 ecological effects of beaver dams from the passage: slowing streams, filtering water, sheltering wildlife, and storing drought water.',
    roofs: [
      {
        id: 'r6_broad',
        text: 'Forest mammals build many different kinds of shelters.',
        kind: 'broad',
        feedback:
          'Too broad! The passage is specifically about how beaver dams transform wetlands.',
      },
      {
        id: 'r6_correct',
        text: 'Beavers transform streams into healthy wetlands by building dams.',
        kind: 'correct',
        feedback: 'Master Architect! That roof covers every single supporting pillar.',
      },
      {
        id: 'r6_narrow',
        text: 'Beavers weave logs, branches, and mud across rushing creeks.',
        kind: 'narrow',
        feedback:
          'Too narrow! That only describes dam building, missing the wetland benefits.',
      },
    ],
    pillars: [
      {
        id: 'p6_1',
        text: 'Branch-and-mud dams slow fast streams into calm ponds.',
        shortLabel: 'Dams create ponds',
        isSupporting: true,
        feedback: 'Strong support! Explains how the wetland begins.',
      },
      {
        id: 'p6_2',
        text: 'A beaver’s flat tail makes a loud slap on the water.',
        shortLabel: 'Loud tail slap',
        isSupporting: false,
        feedback:
          'Weak trivia! Tail slapping is a neat beaver fact, but it is not about wetland engineering.',
      },
      {
        id: 'p6_3',
        text: 'Beaver ponds trap silt and naturally filter downstream water.',
        shortLabel: 'Filters dirty water',
        isSupporting: true,
        feedback: 'Strong support! Shows how dams improve water quality.',
      },
      {
        id: 'p6_4',
        text: 'Calm wetlands shelter frogs, fish, and nesting waterfowl.',
        shortLabel: 'Shelters wildlife',
        isSupporting: true,
        feedback: 'Strong support! Shows the new habitat for animals.',
      },
      {
        id: 'p6_5',
        text: 'Raccoons often search for food near riverbanks at night.',
        shortLabel: 'Nocturnal raccoons',
        isSupporting: false,
        feedback:
          'Off-topic trivia! Raccoons do not support the main idea about beaver dams.',
      },
      {
        id: 'p6_6',
        text: 'Stored pond water keeps nearby meadows green in droughts.',
        shortLabel: 'Drought water reserve',
        isSupporting: true,
        feedback: 'Strong support! Explains how stored water helps the land.',
      },
    ],
  },
];
