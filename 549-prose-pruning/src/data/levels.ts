import type { LevelData } from '../types';

export const LEVELS: LevelData[] = [
  {
    id: 1,
    title: 'Busy Honeybees',
    gradeTag: 'Grade 3',
    cols: 3,
    rows: 2,
    timeLimit: 75,
    topicSentence: 'Honeybees work together as a team to keep their hive thriving.',
    plots: [
      {
        text: 'Worker bees fly from flower to flower collecting sweet nectar and pollen.',
        isWeed: false,
        reason: 'This shows how worker bees help feed the hive.',
      },
      {
        text: 'My cousin has a bright yellow bicycle with a shiny silver bell.',
        isWeed: true,
        reason: 'A yellow bicycle is off-topic—it has nothing to do with honeybees!',
      },
      {
        text: 'Scout bees perform a waggle dance to show others where to find blossoms.',
        isWeed: false,
        reason: 'This explains how bees communicate to work together.',
      },
      {
        text: 'Nurse bees carefully feed and warm the tiny baby bees inside the comb.',
        isWeed: false,
        reason: 'This describes another teamwork job inside the hive.',
      },
      {
        text: 'Spiders spin sticky webs in shady corners of the porch.',
        isWeed: true,
        reason: 'Spiders spinning webs drifts away from honeybee teamwork.',
      },
      {
        text: 'Guard bees watch the hive entrance to keep hungry intruders away.',
        isWeed: false,
        reason: 'This shows how guard bees protect their team.',
      },
    ],
    conclusions: [
      {
        text: 'Because every bee does its job, the whole hive stays healthy and strong.',
        isCorrect: true,
        feedback: 'Spot on! This wraps up how honeybee teamwork keeps the hive thriving.',
      },
      {
        text: 'Honey tastes delicious drizzled over warm buttermilk pancakes.',
        isCorrect: false,
        feedback: 'That focuses on eating pancakes instead of wrapping up bee teamwork.',
      },
      {
        text: 'Some bumblebees have fuzzy black-and-yellow stripes on their backs.',
        isCorrect: false,
        feedback: 'That introduces a new detail about bumblebees instead of concluding.',
      },
    ],
  },
  {
    id: 2,
    title: 'Playful Sea Otters',
    gradeTag: 'Grade 3',
    cols: 3,
    rows: 2,
    timeLimit: 75,
    topicSentence: 'Sea otters have clever ways of surviving in chilly ocean waters.',
    plots: [
      {
        text: 'Their thick, waterproof fur traps tiny air bubbles to keep them warm.',
        isWeed: false,
        reason: 'Warm fur directly explains how sea otters survive cold water.',
      },
      {
        text: 'Otters float on their backs and crack open clams using flat rocks.',
        isWeed: false,
        reason: 'Using rock tools is a clever ocean survival skill.',
      },
      {
        text: 'Desert camels store fat in their humps for long dry journeys.',
        isWeed: true,
        reason: 'Desert camels are a totally different animal and habitat!',
      },
      {
        text: 'They wrap themselves in giant kelp leaves so they do not drift away while napping.',
        isWeed: false,
        reason: 'Wrapping in kelp is a clever survival habit at sea.',
      },
      {
        text: 'Last Saturday our class painted blue waves with watercolor brushes.',
        isWeed: true,
        reason: 'Painting waves in art class is unrelated to sea otter survival.',
      },
      {
        text: 'Webbed hind feet help sea otters dive quickly to catch sea urchins.',
        isWeed: false,
        reason: 'Webbed feet help otters hunt and survive in the ocean.',
      },
    ],
    conclusions: [
      {
        text: 'With warm fur and smart habits, sea otters are well suited for cold seas.',
        isCorrect: true,
        feedback: 'Wonderful wrap-up! It echoes the topic of clever ocean survival.',
      },
      {
        text: 'Clamshells can be collected along sandy beaches at low tide.',
        isCorrect: false,
        feedback: 'Collecting shells drifts away from the sea otter main idea.',
      },
      {
        text: 'Penguins also love sliding across icy slopes in Antarctica.',
        isCorrect: false,
        feedback: 'Bringing up penguins starts a brand-new topic instead of concluding.',
      },
    ],
  },
  {
    id: 3,
    title: 'Backyard Birdhouses',
    gradeTag: 'Grade 4',
    cols: 4,
    rows: 2,
    timeLimit: 80,
    topicSentence: 'Building a safe birdhouse requires thoughtful planning and sturdy materials.',
    plots: [
      {
        text: 'Untreated cedar wood resists rain without harming the nesting birds.',
        isWeed: false,
        reason: 'Choosing cedar wood is a key sturdy material for a safe birdhouse.',
      },
      {
        text: 'Small drainage holes in the floor keep the nest dry during spring storms.',
        isWeed: false,
        reason: 'Drainage holes are thoughtful safety planning.',
      },
      {
        text: 'Squirrels love burying acorns underneath our oak tree in October.',
        isWeed: true,
        reason: 'Squirrels burying acorns does not explain how to build a birdhouse.',
      },
      {
        text: 'The entrance hole should match the size of the bird you hope to invite.',
        isWeed: false,
        reason: 'Sizing the entrance keeps larger predators out.',
      },
      {
        text: 'A slanted roof with a wide overhang shields baby chicks from hot sun.',
        isWeed: false,
        reason: 'A slanted roof protects the birds inside.',
      },
      {
        text: 'My grandmother bakes cinnamon rolls every Sunday morning.',
        isWeed: true,
        reason: 'Baking cinnamon rolls is completely off-topic!',
      },
      {
        text: 'Mounting the house high on a smooth pole helps protect it from climbing cats.',
        isWeed: false,
        reason: 'Careful mounting keeps the birdhouse safe.',
      },
      {
        text: 'Ostriches are the tallest birds on Earth and cannot fly.',
        isWeed: true,
        reason: 'A random fact about ostriches drifts away from building birdhouses.',
      },
    ],
    conclusions: [
      {
        text: 'Taking time to plan and build carefully creates a cozy, secure home for backyard birds.',
        isCorrect: true,
        feedback: 'Crisp conclusion! It brings together planning, materials, and safety.',
      },
      {
        text: 'Cedar trees grow very tall in rainy northwestern forests.',
        isCorrect: false,
        feedback: 'That focuses too narrowly on cedar forests instead of the birdhouse.',
      },
      {
        text: 'Blue jays have loud calls that echo across the park.',
        isCorrect: false,
        feedback: 'That adds an unrelated bird fact instead of wrapping up the paragraph.',
      },
    ],
  },
  {
    id: 4,
    title: 'How Volcanoes Erupt',
    gradeTag: 'Grade 4',
    cols: 4,
    rows: 2,
    timeLimit: 80,
    topicSentence: 'Deep underground pressure causes a volcano to erupt with dramatic force.',
    plots: [
      {
        text: 'Intense heat beneath Earth’s crust melts solid rock into glowing magma.',
        isWeed: false,
        reason: 'Magma formation is the first step in a volcanic eruption.',
      },
      {
        text: 'Trapped gas bubbles expand inside the magma like a shaken bottle of soda.',
        isWeed: false,
        reason: 'Expanding gases explain how underground pressure builds.',
      },
      {
        text: 'Most glaciers move slowly down mountain valleys over hundreds of years.',
        isWeed: true,
        reason: 'Glaciers moving down valleys is off-topic for volcanic eruptions.',
      },
      {
        text: 'Rising magma pushes upward through cracks and vents in the mountain.',
        isWeed: false,
        reason: 'This shows magma traveling up under pressure.',
      },
      {
        text: 'When pressure becomes too great, lava and ash burst out of the crater.',
        isWeed: false,
        reason: 'This directly describes the forceful eruption.',
      },
      {
        text: 'I wore my red hiking boots on our family camping trip last July.',
        isWeed: true,
        reason: 'A personal story about hiking boots does not belong here.',
      },
      {
        text: 'Some volcanoes rumble with small earthquakes right before they blow.',
        isWeed: false,
        reason: 'Pre-eruption rumbles are caused by rising magma pressure.',
      },
      {
        text: 'Diamonds are the hardest natural minerals used in jewelry.',
        isWeed: true,
        reason: 'Diamonds in jewelry drifts away from how volcanoes erupt.',
      },
    ],
    conclusions: [
      {
        text: 'All that heat and trapped gas make volcanic eruptions one of nature’s mightiest displays.',
        isCorrect: true,
        feedback: 'Strong finish! It ties back to underground pressure and dramatic force.',
      },
      {
        text: 'Soda tastes fizzy because carbon dioxide is dissolved in the drink.',
        isCorrect: false,
        feedback: 'That wanders off into explaining soda instead of volcanoes.',
      },
      {
        text: 'Many tourists enjoy taking photographs of snowy mountain peaks.',
        isCorrect: false,
        feedback: 'Tourism photography does not wrap up how volcanoes erupt.',
      },
    ],
  },
  {
    id: 5,
    title: 'The Endless Water Cycle',
    gradeTag: 'Grade 5',
    cols: 3,
    rows: 3,
    timeLimit: 85,
    topicSentence: 'Earth’s water travels in an endless cycle between land, oceans, and sky.',
    plots: [
      {
        text: 'Warm sunlight turns liquid water from lakes and seas into invisible vapor.',
        isWeed: false,
        reason: 'Evaporation is a core stage of the water cycle.',
      },
      {
        text: 'As water vapor rises into cooler air, it condenses into drifting clouds.',
        isWeed: false,
        reason: 'Condensation moves water into the sky.',
      },
      {
        text: 'Jupiter has a giant swirling storm called the Great Red Spot.',
        isWeed: true,
        reason: 'Storms on Jupiter are off-topic for Earth’s water cycle.',
      },
      {
        text: 'Heavy cloud droplets eventually fall back to the ground as rain or snow.',
        isWeed: false,
        reason: 'Precipitation returns water from the sky to the land.',
      },
      {
        text: 'Rainwater trickles into streams and rivers that flow steadily toward the ocean.',
        isWeed: false,
        reason: 'Collection brings water back to the seas.',
      },
      {
        text: 'My umbrella broke during a windy walk home from soccer practice.',
        isWeed: true,
        reason: 'A broken umbrella anecdote drifts away from the scientific cycle.',
      },
      {
        text: 'Some moisture soaks deep into the soil to refill underground aquifers.',
        isWeed: false,
        reason: 'Groundwater recharge is part of water’s journey through land.',
      },
      {
        text: 'Sailboats use cloth sails to catch breezes across calm harbors.',
        isWeed: true,
        reason: 'How sailboats work does not describe the water cycle.',
      },
      {
        text: 'Plants also release water vapor back into the air through their leaves.',
        isWeed: false,
        reason: 'Transpiration is another key part of the water cycle.',
      },
    ],
    conclusions: [
      {
        text: 'Through evaporation, clouds, and rain, the same water keeps moving around our planet forever.',
        isCorrect: true,
        feedback: 'Excellent conclusion! It summarizes the continuous journey cleanly.',
      },
      {
        text: 'Snowflakes always have six delicate points when seen under a lens.',
        isCorrect: false,
        feedback: 'That zooms in on snowflake shapes instead of wrapping up the whole cycle.',
      },
      {
        text: 'Drinking eight glasses of water each day helps athletes stay energized.',
        isCorrect: false,
        feedback: 'Health advice about hydration shifts to a different topic.',
      },
    ],
  },
  {
    id: 6,
    title: 'Reading Dog Body Language',
    gradeTag: 'Grade 5',
    cols: 3,
    rows: 3,
    timeLimit: 85,
    topicSentence: 'Dogs use clear body signals to share their feelings without speaking a word.',
    plots: [
      {
        text: 'A loose, sweeping tail wag and relaxed ears usually mean a dog feels friendly.',
        isWeed: false,
        reason: 'Tail and ear posture are classic dog body signals.',
      },
      {
        text: 'When a pup bows low on its front paws, it is inviting you to play.',
        isWeed: false,
        reason: 'A play bow communicates joyful intent.',
      },
      {
        text: 'Veterinarians go to college for many years to study animal medicine.',
        isWeed: true,
        reason: 'Vet school training is off-topic for dog body language.',
      },
      {
        text: 'Tucked tails and flattened ears show that a dog is nervous or scared.',
        isWeed: false,
        reason: 'These body signals clearly express fear or nervousness.',
      },
      {
        text: 'Yawning or licking its lips can be a subtle sign that a dog feels stressed.',
        isWeed: false,
        reason: 'Calming signals are an important part of dog communication.',
      },
      {
        text: 'Kibble bags come in chicken, lamb, and salmon flavors at the pet store.',
        isWeed: true,
        reason: 'Pet food flavors do not explain how dogs show their feelings.',
      },
      {
        text: 'A stiff posture and raised fur along the back warn others to give space.',
        isWeed: false,
        reason: 'Stiff posture is a clear warning signal.',
      },
      {
        text: 'Golden retrievers were originally bred in Scotland more than a century ago.',
        isWeed: true,
        reason: 'Breed history drifts away from reading body language.',
      },
      {
        text: 'Tilting its head sideways often shows a dog is curious and listening closely.',
        isWeed: false,
        reason: 'Head tilting is a familiar expression of curiosity.',
      },
    ],
    conclusions: [
      {
        text: 'By watching their tails, ears, and posture, we can easily understand what dogs are telling us.',
        isCorrect: true,
        feedback: 'Masterful conclusion! It echoes the topic and ties all the signals together.',
      },
      {
        text: 'Cats purr softly when they curl up in a warm patch of sunlight.',
        isCorrect: false,
        feedback: 'Switching to cats breaks the unity of a paragraph about dogs.',
      },
      {
        text: 'Daily walks in the neighborhood are great exercise for energetic puppies.',
        isCorrect: false,
        feedback: 'Exercise advice introduces a new idea instead of wrapping up body language.',
      },
    ],
  },
];
