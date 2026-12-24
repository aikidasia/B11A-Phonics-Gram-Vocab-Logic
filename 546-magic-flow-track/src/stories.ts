import type { StoryDefinition } from './types';

export const STORIES: StoryDefinition[] = [
  {
    id: 'pancake_expedition',
    shortLabel: '1. Pancakes (4)',
    title: 'The Sky-High Pancake Expedition',
    gradeTag: 'Grade 2–3',
    panels: [
      {
        id: 'p1_1',
        orderIndex: 0,
        image: 'assets/panels/p1_1.jpg',
        caption: 'Pip whisked flour, milk, and blueberries in a giant yellow mixing bowl.',
        actionPop: 'WHISK!',
        orderHint: 'Mixing the batter always happens right at the start of a recipe (Slot 1)!',
      },
      {
        id: 'p1_2',
        orderIndex: 1,
        image: 'assets/panels/p1_2.jpg',
        caption: 'He poured golden batter onto the hot griddle until tiny bubbles popped.',
        actionPop: 'SIZZLE!',
        orderHint: 'Pip pours the batter right after whisking it (Slot 2).',
      },
      {
        id: 'p1_3',
        orderIndex: 2,
        image: 'assets/panels/p1_3.jpg',
        caption: 'A cheeky squirrel peeked through the window and reached for a pancake!',
        actionPop: 'YOINK?!',
        orderHint: 'The squirrel sneaks in right after the pancakes are cooked (Slot 3).',
      },
      {
        id: 'p1_4',
        orderIndex: 3,
        image: 'assets/panels/p1_4.jpg',
        caption: 'Pip shared a warm, syrupy stack with his new squirrel friend on the porch.',
        actionPop: 'YUM!',
        orderHint: 'Sharing the finished pancakes on the porch wraps up the story (Slot 4)!',
      },
    ],
    bridges: [
      {
        gapIndex: 0,
        options: [
          {
            word: 'Next',
            isCorrect: true,
            feedback: 'Smooth weld! "Next" shows pouring the batter follows right after mixing.',
          },
          {
            word: 'Finally',
            isCorrect: false,
            feedback: 'Time clash: "Finally" belongs at the very end of the story, not near the beginning!',
          },
          {
            word: 'However',
            isCorrect: false,
            feedback: 'Logic clash: "However" introduces an opposite or surprise, but cooking follows mixing naturally.',
          },
          {
            word: 'Meanwhile',
            isCorrect: false,
            feedback: 'Time clash: "Meanwhile" means happening at the same time—Pip had to finish mixing first!',
          },
        ],
      },
      {
        gapIndex: 1,
        options: [
          {
            word: 'Suddenly',
            isCorrect: true,
            feedback: 'Crisp weld! "Suddenly" signals the surprise arrival of the cheeky squirrel!',
          },
          {
            word: 'First',
            isCorrect: false,
            feedback: 'Time clash: "First" starts a story—we are already in the middle of cooking!',
          },
          {
            word: 'Finally',
            isCorrect: false,
            feedback: 'Time clash: "Finally" is for the last event, but there is still one more panel after this.',
          },
          {
            word: 'Consequently',
            isCorrect: false,
            feedback: 'Logic clash: "Consequently" means a direct result—cooking batter did not force the squirrel to climb in!',
          },
        ],
      },
      {
        gapIndex: 2,
        options: [
          {
            word: 'Finally',
            isCorrect: true,
            feedback: 'Golden weld! "Finally" brings the pancake adventure to a cozy ending.',
          },
          {
            word: 'First',
            isCorrect: false,
            feedback: 'Time clash: "First" belongs at the opening step, not the final panel!',
          },
          {
            word: 'Before',
            isCorrect: false,
            feedback: 'Time clash: "Before" points backward in time, but porch sharing happens last.',
          },
          {
            word: 'Meanwhile',
            isCorrect: false,
            feedback: 'Time clash: Pip invited the squirrel to the porch after catching him, not at the exact same moment.',
          },
        ],
      },
    ],
    plotTwist: {
      title: 'THE SYRUP VOLCANO!',
      introText: 'Whoa! Slot 3 just changed: Pip bumped the syrup jug and flooded the counter! Re-weld the bridges so the story still makes sense!',
      replaceSlotIndex: 2,
      twistPanel: {
        id: 'p1_twist',
        orderIndex: 2,
        image: 'assets/panels/p1_twist.jpg',
        caption: 'Pip bumped the syrup jug, sending a sticky amber wave across the counter!',
        actionPop: 'SPLOSH!',
        orderHint: 'The syrup volcano erupts right in Slot 3!',
      },
      updatedBridges: [
        {
          gapIndex: 1,
          options: [
            {
              word: 'Suddenly',
              isCorrect: true,
              feedback: 'Spot on! "Suddenly" sets up the unexpected syrup spill!',
            },
            {
              word: 'Finally',
              isCorrect: false,
              feedback: 'Time clash: "Finally" belongs at the ending, not during a mid-story mishap!',
            },
            {
              word: 'First',
              isCorrect: false,
              feedback: 'Time clash: "First" only introduces the very first step.',
            },
            {
              word: 'In summary',
              isCorrect: false,
              feedback: 'Logic clash: "In summary" recaps an ending, not a sudden kitchen splash!',
            },
          ],
        },
        {
          gapIndex: 2,
          options: [
            {
              word: 'However',
              isCorrect: true,
              feedback: 'Brilliant contrast! Even though the syrup spilled, Pip still saved the porch snack!',
            },
            {
              word: 'First',
              isCorrect: false,
              feedback: 'Time clash: "First" cannot bridge into the last panel of the strip!',
            },
            {
              word: 'Before',
              isCorrect: false,
              feedback: 'Time clash: Sharing the stack happens after the mess, not before it.',
            },
            {
              word: 'Meanwhile',
              isCorrect: false,
              feedback: 'Logic clash: Pip cannot spill syrup in the kitchen and eat peacefully on the porch at the exact same time!',
            },
          ],
        },
      ],
    },
  },

  {
    id: 'clockwork_lemonade',
    shortLabel: '2. Lemonade (5)',
    title: 'The Clockwork Lemonade Stand',
    gradeTag: 'Grade 3–4',
    panels: [
      {
        id: 'p2_1',
        orderIndex: 0,
        image: 'assets/panels/p2_1.jpg',
        caption: 'Maya sketched a blueprint and bolted brass gears onto her lemonade stand.',
        actionPop: 'CLANK!',
        orderHint: 'Building the lemonade stand from blueprints comes first (Slot 1)!',
      },
      {
        id: 'p2_2',
        orderIndex: 1,
        image: 'assets/panels/p2_2.jpg',
        caption: 'She loaded fresh yellow lemons into the funnel and turned the big crank.',
        actionPop: 'CRANK!',
        orderHint: 'Maya loads lemons into the stand right after building it (Slot 2).',
      },
      {
        id: 'p2_3',
        orderIndex: 2,
        image: 'assets/panels/p2_3.jpg',
        caption: 'A long line of thirsty neighbors gathered on the sidewalk with coins ready.',
        actionPop: 'BUZZ!',
        orderHint: 'Neighbors line up while Maya is cranking the lemonade machine (Slot 3).',
      },
      {
        id: 'p2_4',
        orderIndex: 3,
        image: 'assets/panels/p2_4.jpg',
        caption: 'The over-wound spring snapped and sprayed fizzy lemonade high in the air!',
        actionPop: 'WHOOSH!',
        orderHint: 'The lemonade fountain erupts right before everyone catches it (Slot 4).',
      },
      {
        id: 'p2_5',
        orderIndex: 4,
        image: 'assets/panels/p2_5.jpg',
        caption: 'Everyone laughed and held up cups to catch the sparkling lemonade shower.',
        actionPop: 'SPLASH!',
        orderHint: 'Catching the lemonade shower in cups is the joyful ending (Slot 5)!',
      },
    ],
    bridges: [
      {
        gapIndex: 0,
        options: [
          {
            word: 'Afterward',
            isCorrect: true,
            feedback: 'Clean weld! "Afterward" shows Maya loads lemons once the stand is built.',
          },
          {
            word: 'However',
            isCorrect: false,
            feedback: 'Logic clash: "However" signals a contrast, but loading lemons is the next planned step.',
          },
          {
            word: 'Finally',
            isCorrect: false,
            feedback: 'Time clash: "Finally" belongs at the end—there are three more panels to go!',
          },
          {
            word: 'Consequently',
            isCorrect: false,
            feedback: 'Logic clash: Bolting gears lets her use the stand, but "Afterward" fits the step-by-step sequence.',
          },
        ],
      },
      {
        gapIndex: 1,
        options: [
          {
            word: 'Meanwhile',
            isCorrect: true,
            feedback: 'Awesome weld! "Meanwhile" shows neighbors lining up while Maya cranks the machine!',
          },
          {
            word: 'Finally',
            isCorrect: false,
            feedback: 'Time clash: "Finally" wraps up the story, not the middle!',
          },
          {
            word: 'First',
            isCorrect: false,
            feedback: 'Time clash: "First" only starts the sequence at Slot 1.',
          },
          {
            word: 'However',
            isCorrect: false,
            feedback: 'Logic clash: Thirsty customers lining up is not a contradiction to making lemonade!',
          },
        ],
      },
      {
        gapIndex: 2,
        options: [
          {
            word: 'Suddenly',
            isCorrect: true,
            feedback: 'Electric weld! "Suddenly" introduces the snapping spring surprise!',
          },
          {
            word: 'First',
            isCorrect: false,
            feedback: 'Time clash: "First" cannot appear near the end of the track.',
          },
          {
            word: 'Finally',
            isCorrect: false,
            feedback: 'Time clash: There is still one more panel showing how everyone reacts!',
          },
          {
            word: 'For example',
            isCorrect: false,
            feedback: 'Logic clash: "For example" lists an illustration, not a sudden mechanical snap!',
          },
        ],
      },
      {
        gapIndex: 3,
        options: [
          {
            word: 'Consequently',
            isCorrect: true,
            feedback: 'Master weld! "Consequently" links cause (fountain) to effect (catching cups)!',
          },
          {
            word: 'Before',
            isCorrect: false,
            feedback: 'Time clash: Kids could not catch the lemonade shower before it sprayed!',
          },
          {
            word: 'First',
            isCorrect: false,
            feedback: 'Time clash: "First" starts a story, not the final payoff.',
          },
          {
            word: 'However',
            isCorrect: false,
            feedback: 'Logic clash: Holding up cups is a direct result of the lemonade shower, not an opposite!',
          },
        ],
      },
    ],
    plotTwist: {
      title: 'THE RAINCLOUD SABOTAGE!',
      introText: 'Twist alert! Instead of a lemonade fountain, a surprise summer raincloud pours on Slot 4! Re-weld Bridges 3 and 4 to match!',
      replaceSlotIndex: 3,
      twistPanel: {
        id: 'p2_twist',
        orderIndex: 3,
        image: 'assets/panels/p2_twist.jpg',
        caption: 'A surprise summer raincloud rolled overhead and poured cool raindrops onto the stand!',
        actionPop: 'DRIP-DROP!',
        orderHint: 'The surprise raincloud arrives in Slot 4!',
      },
      updatedBridges: [
        {
          gapIndex: 2,
          options: [
            {
              word: 'However',
              isCorrect: true,
              feedback: 'Sharp contrast! Customers lined up for a sunny treat—HOWEVER, a raincloud rolled in!',
            },
            {
              word: 'First',
              isCorrect: false,
              feedback: 'Time clash: "First" belongs at the beginning of the comic.',
            },
            {
              word: 'Finally',
              isCorrect: false,
              feedback: 'Time clash: There is still one more panel after the raincloud!',
            },
            {
              word: 'Therefore',
              isCorrect: false,
              feedback: 'Logic clash: Neighbors lining up did not cause a raincloud to appear!',
            },
          ],
        },
        {
          gapIndex: 3,
          options: [
            {
              word: 'Even so',
              isCorrect: true,
              feedback: 'Superb weld! "Even so" shows everyone kept laughing and celebrating despite the rain!',
            },
            {
              word: 'First',
              isCorrect: false,
              feedback: 'Time clash: "First" cannot introduce the last panel!',
            },
            {
              word: 'Before',
              isCorrect: false,
              feedback: 'Time clash: "Before" points backward instead of wrapping up the scene.',
            },
            {
              word: 'Because',
              isCorrect: false,
              feedback: 'Logic clash: Rain normally sends people inside—you need a contrast word like "Even so"!',
            },
          ],
        },
      ],
    },
  },

  {
    id: 'moonpie_rescue',
    shortLabel: '3. Moon-Pie (6)',
    title: 'The Midnight Moon-Pie Rescue',
    gradeTag: 'Grade 4–5',
    panels: [
      {
        id: 'p3_1',
        orderIndex: 0,
        image: 'assets/panels/p3_1.jpg',
        caption: 'Barnaby packed the warm moon-pie into a brass lantern basket at sunset.',
        actionPop: 'CLICK!',
        orderHint: 'Packing the moon-pie in the bakery happens first (Slot 1)!',
      },
      {
        id: 'p3_2',
        orderIndex: 1,
        image: 'assets/panels/p3_2.jpg',
        caption: 'He launched his glider off the bakery roof and soared above the sleepy town.',
        actionPop: 'SOAR!',
        orderHint: 'Barnaby takes off from the roof right after packing (Slot 2).',
      },
      {
        id: 'p3_3',
        orderIndex: 2,
        image: 'assets/panels/p3_3.jpg',
        caption: 'Down below, the lighthouse keeper squinted into the thick harbor fog.',
        actionPop: 'HMMM...',
        orderHint: 'Meanwhile, the lighthouse keeper watches the foggy sky (Slot 3).',
      },
      {
        id: 'p3_4',
        orderIndex: 3,
        image: 'assets/panels/p3_4.jpg',
        caption: 'A gust of salty sea wind rattled Barnaby’s wings and blew him off course!',
        actionPop: 'GUST!',
        orderHint: 'The gust of wind hits mid-flight before Barnaby opens the lantern (Slot 4).',
      },
      {
        id: 'p3_5',
        orderIndex: 4,
        image: 'assets/panels/p3_5.jpg',
        caption: 'Barnaby flipped open the lantern lid so the pie’s golden glow cut the mist.',
        actionPop: 'GLEAM!',
        orderHint: 'Opening the glowing lantern solves the fog problem right before landing (Slot 5).',
      },
      {
        id: 'p3_6',
        orderIndex: 5,
        image: 'assets/panels/p3_6.jpg',
        caption: 'Guided by the warm beam, he landed safely and shared the moon-pie by the sea.',
        actionPop: 'HOORAY!',
        orderHint: 'Landing safely and sharing the moon-pie is the grand finale (Slot 6)!',
      },
    ],
    bridges: [
      {
        gapIndex: 0,
        options: [
          {
            word: 'Next',
            isCorrect: true,
            feedback: 'Smooth weld! "Next" connects packing the basket to launching the glider.',
          },
          {
            word: 'However',
            isCorrect: false,
            feedback: 'Logic clash: Launching the glider continues Barnaby’s plan rather than opposing it.',
          },
          {
            word: 'Finally',
            isCorrect: false,
            feedback: 'Time clash: "Finally" belongs at the end of a 6-panel adventure!',
          },
          {
            word: 'Consequently',
            isCorrect: false,
            feedback: 'Logic clash: Packing a pie does not force a glider to launch—use a time-order word!',
          },
        ],
      },
      {
        gapIndex: 1,
        options: [
          {
            word: 'Meanwhile',
            isCorrect: true,
            feedback: 'Spot on! "Meanwhile" shifts to the lighthouse keeper watching at the same time!',
          },
          {
            word: 'Finally',
            isCorrect: false,
            feedback: 'Time clash: The rescue is only halfway started!',
          },
          {
            word: 'First',
            isCorrect: false,
            feedback: 'Time clash: "First" only opens Panel 1.',
          },
          {
            word: 'Therefore',
            isCorrect: false,
            feedback: 'Logic clash: Barnaby soaring over town did not cause thick harbor fog!',
          },
        ],
      },
      {
        gapIndex: 2,
        options: [
          {
            word: 'Suddenly',
            isCorrect: true,
            feedback: 'Dramatic weld! "Suddenly" signals the sharp gust of sea wind!',
          },
          {
            word: 'Finally',
            isCorrect: false,
            feedback: 'Time clash: Two more panels still follow the wind gust!',
          },
          {
            word: 'First',
            isCorrect: false,
            feedback: 'Time clash: "First" cannot go in the middle of the flight.',
          },
          {
            word: 'In conclusion',
            isCorrect: false,
            feedback: 'Logic clash: "In conclusion" wraps up a story, not a sudden mid-air storm!',
          },
        ],
      },
      {
        gapIndex: 3,
        options: [
          {
            word: 'Therefore',
            isCorrect: true,
            feedback: 'Smart logic weld! Because the wind blew him into fog, he opened the glowing lantern!',
          },
          {
            word: 'First',
            isCorrect: false,
            feedback: 'Time clash: "First" only belongs at the start.',
          },
          {
            word: 'Before',
            isCorrect: false,
            feedback: 'Time clash: Barnaby opened the lantern after the wind gust, not before.',
          },
          {
            word: 'Finally',
            isCorrect: false,
            feedback: 'Time clash: He still has to land and share the moon-pie in Slot 6!',
          },
        ],
      },
      {
        gapIndex: 4,
        options: [
          {
            word: 'Finally',
            isCorrect: true,
            feedback: 'Golden finale weld! "Finally" lands the midnight moon-pie rescue!',
          },
          {
            word: 'First',
            isCorrect: false,
            feedback: 'Time clash: "First" opens a story, never the last panel!',
          },
          {
            word: 'Meanwhile',
            isCorrect: false,
            feedback: 'Time clash: Sharing pie on the porch happens after cutting through the mist.',
          },
          {
            word: 'However',
            isCorrect: false,
            feedback: 'Logic clash: Landing safely is the happy result of the light beam, not a contrast!',
          },
        ],
      },
    ],
    plotTwist: {
      title: 'THE SLEEPY SEAGULL!',
      introText: 'Wild twist! In Slot 4, a giant sleepy seagull perches right on Barnaby’s wing! Re-weld Bridges 3 and 4 to guide them safely home!',
      replaceSlotIndex: 3,
      twistPanel: {
        id: 'p3_twist',
        orderIndex: 3,
        image: 'assets/panels/p3_twist.jpg',
        caption: 'A giant sleepy seagull mistook the glider for a cloud and perched on the wing!',
        actionPop: 'SQUAWK!',
        orderHint: 'The sleepy seagull lands on the glider wing in Slot 4!',
      },
      updatedBridges: [
        {
          gapIndex: 2,
          options: [
            {
              word: 'Suddenly',
              isCorrect: true,
              feedback: 'Crisp weld! "Suddenly" introduces the surprise seagull passenger!',
            },
            {
              word: 'First',
              isCorrect: false,
              feedback: 'Time clash: "First" belongs at the very start of the strip.',
            },
            {
              word: 'Finally',
              isCorrect: false,
              feedback: 'Time clash: There are still two panels left after the seagull lands!',
            },
            {
              word: 'In summary',
              isCorrect: false,
              feedback: 'Logic clash: "In summary" closes an essay, not a surprise mid-air visitor!',
            },
          ],
        },
        {
          gapIndex: 3,
          options: [
            {
              word: 'Consequently',
              isCorrect: true,
              feedback: 'Brilliant cause-and-effect weld! Because the seagull tilted them in the fog, Barnaby lit the lantern!',
            },
            {
              word: 'First',
              isCorrect: false,
              feedback: 'Time clash: "First" cannot go between Slots 4 and 5!',
            },
            {
              word: 'Before',
              isCorrect: false,
              feedback: 'Time clash: Opening the lantern happens as a response after the seagull lands.',
            },
            {
              word: 'Finally',
              isCorrect: false,
              feedback: 'Time clash: Slot 6 is still waiting for the finale!',
            },
          ],
        },
      ],
    },
  },
];
