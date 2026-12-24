(() => {
  // src/cases.ts
  var CASE_FILES = [
    {
      id: 1,
      code: "CASE #01",
      title: "The Missing Brass Key",
      skill: "Singular Pronouns (she, it)",
      difficulty: 1,
      brief: "Link each glowing pronoun pin to the exact singular noun it replaces.",
      timeLimit: null,
      scrambleInterval: null,
      sentences: [
        {
          id: "c1_s1",
          tag: "CLUE A",
          tokens: [
            { kind: "noun", id: "c1_n1", text: "Detective Nora", number: "singular" },
            { kind: "text", text: " inspected " },
            { kind: "noun", id: "c1_n2", text: "the iron lock", number: "singular" },
            { kind: "text", text: ", and " },
            {
              kind: "pronoun",
              id: "c1_p1",
              text: "she",
              number: "singular",
              color: "cyan",
              targetNounId: "c1_n1",
              clueTip: '"she" refers to a singular person.'
            },
            { kind: "text", text: " spotted a fresh scratch." }
          ]
        },
        {
          id: "c1_s2",
          tag: "CLUE B",
          tokens: [
            { kind: "noun", id: "c1_n3", text: "The brass key", number: "singular" },
            { kind: "text", text: " hid under " },
            { kind: "noun", id: "c1_n4", text: "the welcome mat", number: "singular" },
            { kind: "text", text: ", so " },
            {
              kind: "pronoun",
              id: "c1_p2",
              text: "it",
              number: "singular",
              color: "magenta",
              targetNounId: "c1_n3",
              clueTip: "Think: what stayed dry underneath the mat?"
            },
            { kind: "text", text: " stayed dry in the rain." }
          ]
        }
      ]
    },
    {
      id: 2,
      code: "CASE #02",
      title: "Footprints in the Greenhouse",
      skill: "Singular vs. Plural (they, he)",
      difficulty: 1,
      brief: "Match plural pronouns to plural nouns and singular pronouns to singular nouns.",
      timeLimit: null,
      scrambleInterval: null,
      sentences: [
        {
          id: "c2_s1",
          tag: "CLUE A",
          tokens: [
            { kind: "noun", id: "c2_n1", text: "The muddy boots", number: "plural" },
            { kind: "text", text: " stood beside " },
            { kind: "noun", id: "c2_n2", text: "the glass door", number: "singular" },
            { kind: "text", text: ", and " },
            {
              kind: "pronoun",
              id: "c2_p1",
              text: "they",
              number: "plural",
              color: "lime",
              targetNounId: "c2_n1",
              clueTip: '"they" is plural, so it must match a plural noun.'
            },
            { kind: "text", text: " left prints across the tile." }
          ]
        },
        {
          id: "c2_s2",
          tag: "CLUE B",
          tokens: [
            { kind: "noun", id: "c2_n3", text: "The gardener", number: "singular" },
            { kind: "text", text: " trimmed " },
            { kind: "noun", id: "c2_n4", text: "the tall ferns", number: "plural" },
            { kind: "text", text: " before " },
            {
              kind: "pronoun",
              id: "c2_p2",
              text: "he",
              number: "singular",
              color: "cyan",
              targetNounId: "c2_n3",
              clueTip: '"he" is singular and refers to a person.'
            },
            { kind: "text", text: " latched the side gate." }
          ]
        }
      ]
    },
    {
      id: 3,
      code: "CASE #03",
      title: "The Clocktower Note",
      skill: "Possessive Pronouns (their, its, his)",
      difficulty: 1,
      brief: "Trace each possessive pronoun back to the owner it belongs to.",
      timeLimit: null,
      scrambleInterval: null,
      sentences: [
        {
          id: "c3_s1",
          tag: "CLUE A",
          tokens: [
            { kind: "noun", id: "c3_n1", text: "The barn owls", number: "plural" },
            { kind: "text", text: " perched on " },
            { kind: "noun", id: "c3_n2", text: "the bell tower", number: "singular" },
            { kind: "text", text: " and ruffled " },
            {
              kind: "pronoun",
              id: "c3_p1",
              text: "their",
              number: "plural",
              color: "gold",
              targetNounId: "c3_n1",
              clueTip: '"their" is plural \u2014 who has feathers?'
            },
            { kind: "text", text: " feathers." }
          ]
        },
        {
          id: "c3_s2",
          tag: "CLUE B",
          tokens: [
            { kind: "noun", id: "c3_n3", text: "The pocket watch", number: "singular" },
            { kind: "text", text: " stopped at nine because " },
            {
              kind: "pronoun",
              id: "c3_p2",
              text: "its",
              number: "singular",
              color: "cyan",
              targetNounId: "c3_n3",
              clueTip: '"its" shows belonging for one object.'
            },
            { kind: "text", text: " brass gear snapped." }
          ]
        },
        {
          id: "c3_s3",
          tag: "CLUE C",
          tokens: [
            { kind: "noun", id: "c3_n4", text: "Inspector Leo", number: "singular" },
            { kind: "text", text: " folded " },
            { kind: "noun", id: "c3_n5", text: "the coded note", number: "singular" },
            { kind: "text", text: " and slipped " },
            {
              kind: "pronoun",
              id: "c3_p3",
              text: "it",
              number: "singular",
              color: "magenta",
              targetNounId: "c3_n5",
              clueTip: "What did Inspector Leo slip into the coat?"
            },
            { kind: "text", text: " into " },
            {
              kind: "pronoun",
              id: "c3_p4",
              text: "his",
              number: "singular",
              color: "lime",
              targetNounId: "c3_n4",
              clueTip: "Whose coat is it?"
            },
            { kind: "text", text: " coat." }
          ]
        }
      ]
    },
    {
      id: 4,
      code: "CASE #04",
      title: "The Two Notebooks",
      skill: "Ambiguous Pronoun Repair",
      difficulty: 2,
      brief: "Link clear pronouns, then click the pulsing amber pin to fix the ambiguous clue!",
      timeLimit: null,
      scrambleInterval: null,
      sentences: [
        {
          id: "c4_s1",
          tag: "CLUE A",
          tokens: [
            { kind: "noun", id: "c4_n1", text: "The hallway locker", number: "singular" },
            { kind: "text", text: " stayed jammed until " },
            {
              kind: "pronoun",
              id: "c4_p1",
              text: "it",
              number: "singular",
              color: "cyan",
              targetNounId: "c4_n1",
              clueTip: '"it" refers to the jammed locker.'
            },
            { kind: "text", text: " clicked open with a pop." }
          ]
        },
        {
          id: "c4_s2",
          tag: "AMBIGUOUS CLUE",
          tokens: [
            { kind: "noun", id: "c4_n2", text: "Maya", number: "singular" },
            { kind: "text", text: " handed " },
            { kind: "noun", id: "c4_n3", text: "Elena", number: "singular" },
            { kind: "text", text: " " },
            {
              kind: "pronoun",
              id: "c4_p2",
              text: "her",
              number: "singular",
              color: "gold",
              ambiguous: {
                prompt: 'Two people ("Maya" and "Elena") could match "her". Pick the rewrite that makes ownership crystal clear:',
                competingNounIds: ["c4_n2", "c4_n3"],
                options: [
                  {
                    id: "c4_o1",
                    text: "Maya handed Elena the blue notebook that belonged to Maya.",
                    isCorrect: true,
                    feedback: "Case clarified! Naming the owner removes the confusion.",
                    repairedSentence: "Maya handed Elena the blue notebook that belonged to Maya."
                  },
                  {
                    id: "c4_o2",
                    text: "She handed her the notebook before the bell rang.",
                    isCorrect: false,
                    feedback: "Two vague pronouns make the sentence even harder to follow.",
                    repairedSentence: ""
                  },
                  {
                    id: "c4_o3",
                    text: "Maya handed Elena their notebook before the bell rang.",
                    isCorrect: false,
                    feedback: '"their" is plural and still does not tell us whose notebook it is.',
                    repairedSentence: ""
                  }
                ]
              }
            },
            { kind: "text", text: " notebook before the bell rang." }
          ]
        }
      ]
    },
    {
      id: 5,
      code: "CASE #05",
      title: "The Museum Lantern",
      skill: 'Relative "Whose" & Object "Them"',
      difficulty: 2,
      brief: 'Connect "whose" to the person it describes, and link plural object pronouns.',
      timeLimit: null,
      scrambleInterval: null,
      sentences: [
        {
          id: "c5_s1",
          tag: "CLUE A",
          tokens: [
            { kind: "text", text: "We interviewed " },
            { kind: "noun", id: "c5_n1", text: "the curator", number: "singular" },
            { kind: "text", text: ", " },
            {
              kind: "pronoun",
              id: "c5_p1",
              text: "whose",
              number: "singular",
              color: "magenta",
              targetNounId: "c5_n1",
              clueTip: '"whose" links back to the owner of the silver lantern.'
            },
            { kind: "text", text: " " },
            { kind: "noun", id: "c5_n2", text: "silver lantern", number: "singular" },
            { kind: "text", text: " vanished last night." }
          ]
        },
        {
          id: "c5_s2",
          tag: "CLUE B",
          tokens: [
            { kind: "noun", id: "c5_n3", text: "The tour guides", number: "plural" },
            { kind: "text", text: " checked " },
            { kind: "noun", id: "c5_n4", text: "the velvet ropes", number: "plural" },
            { kind: "text", text: " and tightened " },
            {
              kind: "pronoun",
              id: "c5_p2",
              text: "them",
              number: "plural",
              color: "cyan",
              targetNounId: "c5_n4",
              clueTip: "What did the tour guides tighten?"
            },
            { kind: "text", text: " before opening." }
          ]
        }
      ]
    },
    {
      id: 6,
      code: "CASE #06",
      title: "Alleyway Chase",
      skill: "Timed Case + Ambiguous Repair",
      difficulty: 2,
      brief: "Beat the clock! Link clear clues and repair the ambiguous witness report.",
      timeLimit: 75,
      scrambleInterval: null,
      sentences: [
        {
          id: "c6_s1",
          tag: "CLUE A",
          tokens: [
            { kind: "noun", id: "c6_n1", text: "The bakery crates", number: "plural" },
            { kind: "text", text: " tipped over, and " },
            {
              kind: "pronoun",
              id: "c6_p1",
              text: "they",
              number: "plural",
              color: "lime",
              targetNounId: "c6_n1",
              clueTip: '"they" matches the plural crates.'
            },
            { kind: "text", text: " spilled flour across " },
            { kind: "noun", id: "c6_n2", text: "the narrow alley", number: "singular" },
            { kind: "text", text: "." }
          ]
        },
        {
          id: "c6_s2",
          tag: "AMBIGUOUS CLUE",
          tokens: [
            { kind: "noun", id: "c6_n3", text: "The dog", number: "singular" },
            { kind: "text", text: " chased " },
            { kind: "noun", id: "c6_n4", text: "the cat", number: "singular" },
            { kind: "text", text: " until " },
            {
              kind: "pronoun",
              id: "c6_p2",
              text: "it",
              number: "singular",
              color: "gold",
              ambiguous: {
                prompt: 'Both "The dog" and "the cat" could be "it". Choose the clearest rewrite:',
                competingNounIds: ["c6_n3", "c6_n4"],
                options: [
                  {
                    id: "c6_o1",
                    text: "It chased the cat until it grew tired.",
                    isCorrect: false,
                    feedback: 'Using "it" twice makes the sentence even more confusing.',
                    repairedSentence: ""
                  },
                  {
                    id: "c6_o2",
                    text: "The dog chased the cat until the dog grew tired.",
                    isCorrect: true,
                    feedback: "Sharp eye! Repeating the exact noun solves the ambiguity.",
                    repairedSentence: "The dog chased the cat until the dog grew tired."
                  },
                  {
                    id: "c6_o3",
                    text: "The dog chased the cat until they grew tired.",
                    isCorrect: false,
                    feedback: '"they" changes the meaning to both animals instead of naming one.',
                    repairedSentence: ""
                  }
                ]
              }
            },
            { kind: "text", text: " grew tired." }
          ]
        },
        {
          id: "c6_s3",
          tag: "CLUE C",
          tokens: [
            { kind: "noun", id: "c6_n5", text: "Officer Diaz", number: "singular" },
            { kind: "text", text: " sketched " },
            { kind: "noun", id: "c6_n6", text: "the paw prints", number: "plural" },
            { kind: "text", text: " and labeled " },
            {
              kind: "pronoun",
              id: "c6_p3",
              text: "them",
              number: "plural",
              color: "cyan",
              targetNounId: "c6_n6",
              clueTip: '"them" is plural and refers to the paw prints.'
            },
            { kind: "text", text: " right away." }
          ]
        }
      ]
    },
    {
      id: 7,
      code: "CASE #07",
      title: "The Baker's Alibi",
      skill: "Timed: Whose, Their & It",
      difficulty: 2,
      brief: "Three fast clues on the board \u2014 check singular vs. plural carefully!",
      timeLimit: 75,
      scrambleInterval: null,
      sentences: [
        {
          id: "c7_s1",
          tag: "CLUE A",
          tokens: [
            { kind: "noun", id: "c7_n1", text: "Chef Lin", number: "singular" },
            { kind: "text", text: ", " },
            {
              kind: "pronoun",
              id: "c7_p1",
              text: "whose",
              number: "singular",
              color: "magenta",
              targetNounId: "c7_n1",
              clueTip: "Who owns the cinnamon-scented apron?"
            },
            { kind: "text", text: " apron smelled of cinnamon, unlocked " },
            { kind: "noun", id: "c7_n2", text: "the back kitchen", number: "singular" },
            { kind: "text", text: "." }
          ]
        },
        {
          id: "c7_s2",
          tag: "CLUE B",
          tokens: [
            { kind: "noun", id: "c7_n3", text: "The warm ovens", number: "plural" },
            { kind: "text", text: " hummed softly while " },
            {
              kind: "pronoun",
              id: "c7_p2",
              text: "their",
              number: "plural",
              color: "lime",
              targetNounId: "c7_n3",
              clueTip: '"their" matches the plural ovens.'
            },
            { kind: "text", text: " timers ticked down." }
          ]
        },
        {
          id: "c7_s3",
          tag: "CLUE C",
          tokens: [
            { kind: "noun", id: "c7_n4", text: "The recipe card", number: "singular" },
            { kind: "text", text: " fluttered behind " },
            { kind: "noun", id: "c7_n5", text: "the flour bin", number: "singular" },
            { kind: "text", text: ", where " },
            {
              kind: "pronoun",
              id: "c7_p3",
              text: "it",
              number: "singular",
              color: "cyan",
              targetNounId: "c7_n4",
              clueTip: "What stayed hidden behind the flour bin?"
            },
            { kind: "text", text: " stayed hidden." }
          ]
        }
      ]
    },
    {
      id: 8,
      code: "CASE #08",
      title: "The Train Ticket Mix-Up",
      skill: "Timed + Shifting Evidence Cards",
      difficulty: 3,
      brief: "Watch out! Case cards shuffle periodically \u2014 lock your links and repair the ambiguity.",
      timeLimit: 80,
      scrambleInterval: 20,
      sentences: [
        {
          id: "c8_s1",
          tag: "CLUE A",
          tokens: [
            { kind: "noun", id: "c8_n1", text: "The brass whistles", number: "plural" },
            { kind: "text", text: " gleamed on " },
            { kind: "noun", id: "c8_n2", text: "the wooden rack", number: "singular" },
            { kind: "text", text: ", and " },
            {
              kind: "pronoun",
              id: "c8_p1",
              text: "they",
              number: "plural",
              color: "cyan",
              targetNounId: "c8_n1",
              clueTip: '"they" is plural \u2014 match the whistles.'
            },
            { kind: "text", text: " belonged to the conductors." }
          ]
        },
        {
          id: "c8_s2",
          tag: "AMBIGUOUS CLUE",
          tokens: [
            { kind: "noun", id: "c8_n3", text: "Coach Rivera", number: "singular" },
            { kind: "text", text: " told " },
            { kind: "noun", id: "c8_n4", text: "Sam", number: "singular" },
            { kind: "text", text: " that " },
            {
              kind: "pronoun",
              id: "c8_p2",
              text: "he",
              number: "singular",
              color: "gold",
              ambiguous: {
                prompt: "Who forgot the ticket \u2014 Coach Rivera or Sam? Pick the clear rewrite:",
                competingNounIds: ["c8_n3", "c8_n4"],
                options: [
                  {
                    id: "c8_o1",
                    text: "He told Sam that he forgot the train ticket.",
                    isCorrect: false,
                    feedback: 'Two "he" pronouns leave the reader even more puzzled.',
                    repairedSentence: ""
                  },
                  {
                    id: "c8_o2",
                    text: "Coach Rivera told Sam that it forgot the train ticket.",
                    isCorrect: false,
                    feedback: '"it" is for objects, not people.',
                    repairedSentence: ""
                  },
                  {
                    id: "c8_o3",
                    text: "Coach Rivera reminded Sam that Sam had forgotten the train ticket.",
                    isCorrect: true,
                    feedback: "Crystal clear! Naming Sam removes all doubt.",
                    repairedSentence: "Coach Rivera reminded Sam that Sam had forgotten the train ticket."
                  }
                ]
              }
            },
            { kind: "text", text: " forgot the train ticket." }
          ]
        },
        {
          id: "c8_s3",
          tag: "CLUE C",
          tokens: [
            { kind: "noun", id: "c8_n5", text: "The station bell", number: "singular" },
            { kind: "text", text: " rang twice before " },
            {
              kind: "pronoun",
              id: "c8_p3",
              text: "its",
              number: "singular",
              color: "magenta",
              targetNounId: "c8_n5",
              clueTip: "Whose echo faded down the track?"
            },
            { kind: "text", text: " echo faded down " },
            { kind: "noun", id: "c8_n6", text: "the rail track", number: "singular" },
            { kind: "text", text: "." }
          ]
        }
      ]
    },
    {
      id: 9,
      code: "CASE #09",
      title: "The Midnight Observatory",
      skill: "Double Ambiguity Repair",
      difficulty: 3,
      brief: "Two competing-noun clues are hiding in this observatory log \u2014 untangle them both!",
      timeLimit: 90,
      scrambleInterval: 22,
      sentences: [
        {
          id: "c9_s1",
          tag: "CLUE A",
          tokens: [
            { kind: "text", text: "We thanked " },
            { kind: "noun", id: "c9_n1", text: "the astronomer", number: "singular" },
            { kind: "text", text: ", " },
            {
              kind: "pronoun",
              id: "c9_p1",
              text: "whose",
              number: "singular",
              color: "cyan",
              targetNounId: "c9_n1",
              clueTip: '"whose" points back to the owner of the star chart.'
            },
            { kind: "text", text: " " },
            { kind: "noun", id: "c9_n2", text: "star chart", number: "singular" },
            { kind: "text", text: " cracked the riddle." }
          ]
        },
        {
          id: "c9_s2",
          tag: "AMBIGUOUS CLUE",
          tokens: [
            { kind: "noun", id: "c9_n3", text: "The detectives", number: "plural" },
            { kind: "text", text: " questioned " },
            { kind: "noun", id: "c9_n4", text: "the witnesses", number: "plural" },
            { kind: "text", text: " after " },
            {
              kind: "pronoun",
              id: "c9_p2",
              text: "they",
              number: "plural",
              color: "gold",
              ambiguous: {
                prompt: 'Both "The detectives" and "the witnesses" are plural. Who arrived? Choose the clear rewrite:',
                competingNounIds: ["c9_n3", "c9_n4"],
                options: [
                  {
                    id: "c9_o1",
                    text: "After the witnesses arrived, the detectives questioned them.",
                    isCorrect: true,
                    feedback: "Spot on! Reordering the clause makes it clear who arrived.",
                    repairedSentence: "After the witnesses arrived, the detectives questioned them."
                  },
                  {
                    id: "c9_o2",
                    text: "They questioned the witnesses after they arrived.",
                    isCorrect: false,
                    feedback: 'Two "they" pronouns make both groups unclear.',
                    repairedSentence: ""
                  },
                  {
                    id: "c9_o3",
                    text: "The detectives questioned the witnesses after it arrived.",
                    isCorrect: false,
                    feedback: '"it" is singular and cannot refer to people.',
                    repairedSentence: ""
                  }
                ]
              }
            },
            { kind: "text", text: " arrived." }
          ]
        },
        {
          id: "c9_s3",
          tag: "AMBIGUOUS CLUE",
          tokens: [
            { kind: "text", text: "Priya set " },
            { kind: "noun", id: "c9_n5", text: "the telescope", number: "singular" },
            { kind: "text", text: " on " },
            { kind: "noun", id: "c9_n6", text: "the folding table", number: "singular" },
            { kind: "text", text: " before " },
            {
              kind: "pronoun",
              id: "c9_p3",
              text: "it",
              number: "singular",
              color: "gold",
              ambiguous: {
                prompt: 'Which object wobbled \u2014 "the telescope" or "the folding table"? Pick the clearest fix:',
                competingNounIds: ["c9_n5", "c9_n6"],
                options: [
                  {
                    id: "c9_o1",
                    text: "Priya set it on the folding table before it wobbled.",
                    isCorrect: false,
                    feedback: 'Replacing "telescope" with "it" adds more confusion.',
                    repairedSentence: ""
                  },
                  {
                    id: "c9_o2",
                    text: "Priya set the telescope on the folding table, and the table wobbled.",
                    isCorrect: true,
                    feedback: "Nicely repaired! Now the reader knows the table wobbled.",
                    repairedSentence: "Priya set the telescope on the folding table, and the table wobbled."
                  },
                  {
                    id: "c9_o3",
                    text: "Priya set the telescope on the folding table before they wobbled.",
                    isCorrect: false,
                    feedback: '"they" is plural and still does not name which object wobbled.',
                    repairedSentence: ""
                  }
                ]
              }
            },
            { kind: "text", text: " wobbled." }
          ]
        }
      ]
    },
    {
      id: 10,
      code: "CASE #10",
      title: "The Grand Casebook Finale",
      skill: "Master Detective Challenge",
      difficulty: 3,
      brief: "Final board! Link multi-pronoun clues and repair two tricky ambiguities before time expires.",
      timeLimit: 95,
      scrambleInterval: 18,
      sentences: [
        {
          id: "c10_s1",
          tag: "CLUE A",
          tokens: [
            { kind: "noun", id: "c10_n1", text: "The museum guards", number: "plural" },
            { kind: "text", text: ", " },
            {
              kind: "pronoun",
              id: "c10_p1",
              text: "whose",
              number: "plural",
              color: "magenta",
              targetNounId: "c10_n1",
              clueTip: "Who carried the sweeping flashlights?"
            },
            { kind: "text", text: " flashlights swept the hall, spotted " },
            { kind: "noun", id: "c10_n2", text: "the velvet case", number: "singular" },
            { kind: "text", text: " and opened " },
            {
              kind: "pronoun",
              id: "c10_p2",
              text: "it",
              number: "singular",
              color: "cyan",
              targetNounId: "c10_n2",
              clueTip: "What single object did the guards open?"
            },
            { kind: "text", text: "." }
          ]
        },
        {
          id: "c10_s2",
          tag: "AMBIGUOUS CLUE",
          tokens: [
            { kind: "noun", id: "c10_n3", text: "Devon", number: "singular" },
            { kind: "text", text: " waved to " },
            { kind: "noun", id: "c10_n4", text: "Marcus", number: "singular" },
            { kind: "text", text: " when " },
            {
              kind: "pronoun",
              id: "c10_p3",
              text: "he",
              number: "singular",
              color: "gold",
              ambiguous: {
                prompt: "Who stepped off the ferry \u2014 Devon or Marcus? Choose the clearest rewrite:",
                competingNounIds: ["c10_n3", "c10_n4"],
                options: [
                  {
                    id: "c10_o1",
                    text: "Devon waved as Marcus stepped off the ferry.",
                    isCorrect: true,
                    feedback: "Masterful edit! Now we know Marcus stepped off the ferry.",
                    repairedSentence: "Devon waved as Marcus stepped off the ferry."
                  },
                  {
                    id: "c10_o2",
                    text: "He waved to Marcus when he stepped off the ferry.",
                    isCorrect: false,
                    feedback: 'Two "he" pronouns leave the sentence unclear.',
                    repairedSentence: ""
                  },
                  {
                    id: "c10_o3",
                    text: "Devon waved to Marcus when they stepped off the ferry.",
                    isCorrect: false,
                    feedback: '"they" changes the meaning to both people.',
                    repairedSentence: ""
                  }
                ]
              }
            },
            { kind: "text", text: " stepped off the ferry." }
          ]
        },
        {
          id: "c10_s3",
          tag: "AMBIGUOUS CLUE",
          tokens: [
            { kind: "noun", id: "c10_n5", text: "The brass compass", number: "singular" },
            { kind: "text", text: " bumped " },
            { kind: "noun", id: "c10_n6", text: "the glass jar", number: "singular" },
            { kind: "text", text: " until " },
            {
              kind: "pronoun",
              id: "c10_p4",
              text: "it",
              number: "singular",
              color: "gold",
              ambiguous: {
                prompt: "Did the brass compass or the glass jar crack? Pick the unambiguous rewrite:",
                competingNounIds: ["c10_n5", "c10_n6"],
                options: [
                  {
                    id: "c10_o1",
                    text: "It bumped the glass jar until it cracked.",
                    isCorrect: false,
                    feedback: 'Still ambiguous \u2014 which "it" cracked?',
                    repairedSentence: ""
                  },
                  {
                    id: "c10_o2",
                    text: "The brass compass bumped the glass jar until its cracked.",
                    isCorrect: false,
                    feedback: '"its" is possessive and does not fit here grammatically.',
                    repairedSentence: ""
                  },
                  {
                    id: "c10_o3",
                    text: "The brass compass bumped the glass jar until the jar cracked.",
                    isCorrect: true,
                    feedback: 'Case closed! Naming "the jar" makes the clue exact.',
                    repairedSentence: "The brass compass bumped the glass jar until the jar cracked."
                  }
                ]
              }
            },
            { kind: "text", text: " cracked." }
          ]
        }
      ]
    }
  ];

  // ../opt/pillowfort/web-kit/platform.ts
  var HOST_STORAGE_TIMEOUT_MS = 2e3;
  var timedOutStorages = /* @__PURE__ */ new WeakSet();
  function getPillowfort() {
    return globalThis.pillowfort;
  }
  function callHostStorage(storage, fn) {
    if (timedOutStorages.has(storage)) {
      return Promise.reject(new Error("Host storage timed out"));
    }
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        timedOutStorages.add(storage);
        console.warn(
          "[web-kit] host storage timed out; falling back to localStorage for this session."
        );
        reject(new Error("Host storage timed out"));
      }, HOST_STORAGE_TIMEOUT_MS);
      Promise.resolve().then(fn).then(
        (value) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            resolve(value);
          }
        },
        (err) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            reject(err);
          }
        }
      );
    });
  }
  function readLocalStorage(key, defaultValue) {
    try {
      const raw = globalThis.localStorage?.getItem(key);
      if (raw === null || raw === void 0) return defaultValue;
      return JSON.parse(raw);
    } catch {
      return defaultValue;
    }
  }
  function writeLocalStorage(key, value) {
    try {
      if (value === void 0) {
        globalThis.localStorage?.removeItem(key);
        return;
      }
      const serialized = JSON.stringify(value);
      if (serialized !== void 0) {
        globalThis.localStorage?.setItem(key, serialized);
      }
    } catch {
    }
  }
  async function loadState(key, defaultValue) {
    const storage = getPillowfort()?.storage;
    if (storage?.get) {
      try {
        const value = await callHostStorage(
          storage,
          () => storage.get(key, defaultValue)
        );
        return value === null || value === void 0 ? defaultValue : value;
      } catch {
      }
    }
    return readLocalStorage(key, defaultValue);
  }
  async function saveState(key, value) {
    const storage = getPillowfort()?.storage;
    if (storage?.set) {
      try {
        return await callHostStorage(storage, () => storage.set(key, value));
      } catch {
      }
    }
    writeLocalStorage(key, value);
    return value;
  }
  function mirrorAutoSaveToLocalStorage(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      writeLocalStorage(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      for (const [k, v] of Object.entries(data)) {
        if (v !== void 0) writeLocalStorage(k, v);
      }
    }
  }
  async function persistAutoSaveResult(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      await saveState(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      await Promise.all(
        Object.entries(data).filter(([, v]) => v !== void 0).map(([k, v]) => saveState(k, v))
      );
    }
  }
  function registerAutoSave(callback, options = {}) {
    const storage = getPillowfort()?.storage;
    if (storage?.onAutoSave && !timedOutStorages.has(storage)) {
      return storage.onAutoSave(async (reason) => {
        const data = await callback(reason);
        if (timedOutStorages.has(storage)) {
          await persistAutoSaveResult(data, options);
          return void 0;
        }
        mirrorAutoSaveToLocalStorage(data, options);
        return data;
      }, options);
    }
    let disposed = false;
    const run = async (reason) => {
      if (disposed) return;
      try {
        const data = await callback(reason);
        await persistAutoSaveResult(data, options);
      } catch (error) {
        console.error("[web-kit] auto-save:", error);
      }
    };
    const abort = new AbortController();
    const listenerOpts = { signal: abort.signal };
    const doc = globalThis.document;
    const win = globalThis.window;
    doc?.addEventListener(
      "visibilitychange",
      () => {
        if (doc?.visibilityState === "hidden") void run("visibilitychange");
      },
      listenerOpts
    );
    win?.addEventListener("pagehide", () => void run("pagehide"), listenerOpts);
    const rawInterval = options.intervalMs ?? 1e4;
    let timer = null;
    if (Number.isFinite(rawInterval) && rawInterval > 0) {
      const clampedMs = Math.max(1e3, rawInterval);
      timer = setInterval(() => void run("interval"), clampedMs);
    }
    return () => {
      disposed = true;
      abort.abort();
      if (timer !== null) clearInterval(timer);
    };
  }

  // ../opt/pillowfort/web-kit/audio.ts
  function clamp01(v) {
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
  }
  async function readSavedMute(key) {
    const val = await loadState(key, null);
    return typeof val === "boolean" ? val : null;
  }
  function writeSavedMute(key, muted) {
    void saveState(key, muted);
  }
  function createAudio(options = {}) {
    let bgmVolume = clamp01(options.bgmVolume ?? 0.5);
    let sfxVolume = clamp01(options.sfxVolume ?? 0.8);
    let muted = Boolean(options.muted ?? false);
    const muteStorageKey = options.muteStorageKey;
    const defaultSfxMinGapMs = Math.max(0, options.defaultSfxMinGapMs ?? 40);
    const now = options.now ?? (() => performance.now());
    let ctx = null;
    let masterGain = null;
    let bgmGain = null;
    let sfxGain = null;
    let disposed = false;
    let muteExplicitlySet = false;
    const rawBytes = /* @__PURE__ */ new Map();
    const decoded = /* @__PURE__ */ new Map();
    const pendingLoads = /* @__PURE__ */ new Map();
    const registeredKeys = /* @__PURE__ */ new Set();
    const pendingDecodes = /* @__PURE__ */ new Map();
    const lastSfxAt = /* @__PURE__ */ new Map();
    let currentBgm = null;
    let pendingBgm = null;
    let loadingBgmKey = null;
    let bgmGeneration = 0;
    if (muteStorageKey) {
      void readSavedMute(muteStorageKey).then((saved) => {
        if (!disposed && !muteExplicitlySet && saved !== null) {
          muted = saved;
          syncGains();
        }
      });
    }
    function syncGains() {
      if (masterGain) masterGain.gain.value = muted ? 0 : 1;
      if (bgmGain) bgmGain.gain.value = bgmVolume;
      if (sfxGain) sfxGain.gain.value = sfxVolume;
    }
    function ensureContext() {
      if (disposed) return null;
      if (ctx) return ctx;
      const ctor = options.createContext ?? (() => {
        const AudioCtx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
        if (!AudioCtx) throw new Error("AudioContext unavailable");
        return new AudioCtx();
      });
      try {
        ctx = ctor();
        masterGain = ctx.createGain();
        bgmGain = ctx.createGain();
        sfxGain = ctx.createGain();
        bgmGain.connect(masterGain);
        sfxGain.connect(masterGain);
        masterGain.connect(ctx.destination);
        syncGains();
        return ctx;
      } catch {
        ctx = null;
        return null;
      }
    }
    async function fetchBytes(url) {
      try {
        const res = await fetch(String(url));
        if (!res.ok) return null;
        return await res.arrayBuffer();
      } catch {
        return null;
      }
    }
    async function resolveBuffer(keyOrUrl) {
      if (disposed) return null;
      const cached = decoded.get(keyOrUrl);
      if (cached) return cached;
      const inflight = pendingDecodes.get(keyOrUrl);
      if (inflight) return inflight;
      const task = (async () => {
        try {
          const pendingLoad = pendingLoads.get(keyOrUrl);
          if (pendingLoad) {
            await pendingLoad;
            if (disposed) return null;
            const afterLoad = decoded.get(keyOrUrl);
            if (afterLoad) return afterLoad;
          }
          const audioCtx = ensureContext();
          if (!audioCtx) return null;
          let bytes = rawBytes.get(keyOrUrl);
          if (!bytes) {
            if (registeredKeys.has(keyOrUrl)) return null;
            const fetched = await fetchBytes(keyOrUrl);
            if (!fetched || disposed) return null;
            bytes = fetched;
          }
          const buf = await audioCtx.decodeAudioData(bytes.slice(0));
          if (disposed) return null;
          rawBytes.delete(keyOrUrl);
          decoded.set(keyOrUrl, buf);
          return buf;
        } catch {
          rawBytes.delete(keyOrUrl);
          return null;
        } finally {
          pendingDecodes.delete(keyOrUrl);
        }
      })();
      pendingDecodes.set(keyOrUrl, task);
      return task;
    }
    function stopBgm(fadeMs = 0) {
      bgmGeneration++;
      pendingBgm = null;
      loadingBgmKey = null;
      if (!currentBgm) return;
      const active = currentBgm;
      currentBgm = null;
      try {
        if (fadeMs > 0 && ctx && active.gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          active.gain.gain.cancelScheduledValues?.(t);
          active.gain.gain.setValueAtTime?.(active.gain.gain.value, t);
          active.gain.gain.linearRampToValueAtTime(0, t + fadeMs / 1e3);
          active.source.stop(t + fadeMs / 1e3);
        } else {
          active.source.stop();
        }
      } catch {
      }
    }
    function startBgmNow(key, opts, gen) {
      loadingBgmKey = key;
      void resolveBuffer(key).then((buffer) => {
        if (gen === bgmGeneration && loadingBgmKey === key) {
          loadingBgmKey = null;
        }
        if (disposed || gen !== bgmGeneration || !buffer || !ctx || !bgmGain) {
          return;
        }
        if (ctx.state === "suspended") {
          pendingBgm = { key, opts };
          return;
        }
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        const targetVol = clamp01(opts.volume ?? 1);
        source.buffer = buffer;
        source.loop = opts.loop ?? true;
        source.connect(gain);
        gain.connect(bgmGain);
        const fadeMs = Math.max(0, opts.fadeMs ?? 0);
        if (fadeMs > 0 && gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          gain.gain.setValueAtTime?.(0, t);
          gain.gain.linearRampToValueAtTime(targetVol, t + fadeMs / 1e3);
        } else {
          gain.gain.value = targetVol;
        }
        source.onended = () => {
          if (currentBgm?.source === source) {
            currentBgm = null;
          }
        };
        source.start();
        currentBgm = { key, source, gain };
      });
    }
    function playBgm(keyOrUrl, opts = {}) {
      if (disposed) return;
      if (currentBgm?.key === keyOrUrl || loadingBgmKey === keyOrUrl) return;
      stopBgm(opts.fadeMs ?? 0);
      const gen = ++bgmGeneration;
      const audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state === "suspended") {
        pendingBgm = { key: keyOrUrl, opts };
        return;
      }
      startBgmNow(keyOrUrl, opts, gen);
    }
    async function unlock() {
      if (disposed) return;
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      if (audioCtx.state === "suspended") {
        try {
          await audioCtx.resume();
        } catch {
          return;
        }
      }
      if (audioCtx.state === "running") {
        abort.abort();
        if (pendingBgm && !disposed) {
          const { key, opts } = pendingBgm;
          pendingBgm = null;
          startBgmNow(key, opts, bgmGeneration);
        }
      }
    }
    const abort = new AbortController();
    const win = globalThis.window;
    if (win?.addEventListener) {
      const onGesture = () => {
        void unlock();
      };
      win.addEventListener("pointerdown", onGesture, { signal: abort.signal });
      win.addEventListener("keydown", onGesture, { signal: abort.signal });
    }
    return {
      get context() {
        return ctx;
      },
      get bgmGain() {
        return bgmGain;
      },
      get sfxGain() {
        return sfxGain;
      },
      unlock,
      async load(tracks) {
        if (disposed) return { loaded: [], failed: Object.keys(tracks) };
        const loaded = [];
        const failed = [];
        await Promise.all(
          Object.entries(tracks).map(([key, url]) => {
            registeredKeys.add(key);
            const task = (async () => {
              const bytes = await fetchBytes(url);
              if (!bytes || disposed) {
                failed.push(key);
                return;
              }
              if (ctx) {
                try {
                  const buf = await ctx.decodeAudioData(bytes.slice(0));
                  if (disposed) {
                    failed.push(key);
                    return;
                  }
                  decoded.set(key, buf);
                  loaded.push(key);
                  return;
                } catch {
                  failed.push(key);
                  return;
                }
              }
              rawBytes.set(key, bytes);
              loaded.push(key);
            })();
            const tracked = task.finally(() => {
              if (pendingLoads.get(key) === tracked) {
                pendingLoads.delete(key);
              }
            });
            pendingLoads.set(key, tracked);
            return tracked;
          })
        );
        return { loaded, failed };
      },
      playBgm,
      stopBgm,
      playSfx(keyOrUrl, opts = {}) {
        if (disposed || muted) return;
        const audioCtx = ensureContext();
        if (!audioCtx || audioCtx.state === "suspended" || !sfxGain) return;
        const minGap = opts.minGapMs ?? defaultSfxMinGapMs;
        const t = now();
        const prev = lastSfxAt.get(keyOrUrl);
        if (minGap > 0 && prev !== void 0 && t - prev < minGap) return;
        lastSfxAt.set(keyOrUrl, t);
        void resolveBuffer(keyOrUrl).then((buffer) => {
          if (disposed || muted || !buffer || !ctx || !sfxGain) return;
          const source = ctx.createBufferSource();
          const gain = ctx.createGain();
          source.buffer = buffer;
          const baseRate = opts.rate ?? 1;
          const jitter = opts.jitter ?? 0;
          if (source.playbackRate) {
            source.playbackRate.value = jitter > 0 ? Math.max(0.25, baseRate + (Math.random() * 2 - 1) * jitter) : baseRate;
          }
          gain.gain.value = clamp01(opts.volume ?? 1);
          source.connect(gain);
          gain.connect(sfxGain);
          source.start();
        });
      },
      setMuted(next) {
        muteExplicitlySet = true;
        muted = Boolean(next);
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
      },
      toggleMute() {
        muteExplicitlySet = true;
        muted = !muted;
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
        return muted;
      },
      isMuted: () => muted,
      setBgmVolume(volume) {
        bgmVolume = clamp01(volume);
        syncGains();
      },
      setSfxVolume(volume) {
        sfxVolume = clamp01(volume);
        syncGains();
      },
      dispose() {
        disposed = true;
        stopBgm();
        abort.abort();
        const toClose = ctx;
        ctx = null;
        masterGain = null;
        bgmGain = null;
        sfxGain = null;
        void toClose?.close?.().catch(() => {
        });
      }
    };
  }

  // src/audio.ts
  var DetectiveAudio = class {
    mgr;
    bgmLoaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "pronoun_laser_casebook_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmLoaded) {
        this.bgmLoaded = true;
        await this.mgr.load({ bgm: "assets/audio/noir_lofi_bgm.mp3" });
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    toggleMute() {
      this.mgr.unlock();
      this.mgr.toggleMute();
      if (!this.mgr.isMuted() && !this.bgmStarted) {
        void this.unlockAndStartBgm();
      }
      return this.mgr.isMuted();
    }
    withSfxContext(fn) {
      const ctx = this.mgr.context;
      const dest = this.mgr.sfxGain;
      if (!ctx || !dest || this.mgr.isMuted()) return;
      if (ctx.state === "suspended") {
        void ctx.resume();
      }
      fn(ctx, dest, ctx.currentTime);
    }
    playPinSelect() {
      this.withSfxContext((ctx, dest, now) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(780, now + 0.055);
        gain.gain.setValueAtTime(0.18, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.08);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.085);
      });
    }
    playLinkSuccess(streak = 1) {
      this.withSfxContext((ctx, dest, now) => {
        const semitoneBoost = Math.min(streak - 1, 6);
        const base = 523.25 * Math.pow(2, semitoneBoost / 12);
        const notes = [base, base * 1.25, base * 1.5];
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = i === 0 ? "sine" : "triangle";
          const t = now + i * 0.055;
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(1e-3, t);
          gain.gain.linearRampToValueAtTime(0.22 - i * 0.03, t + 0.015);
          gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.24);
          osc.connect(gain);
          gain.connect(dest);
          osc.start(t);
          osc.stop(t + 0.26);
        });
      });
    }
    playLinkError() {
      this.withSfxContext((ctx, dest, now) => {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(220, now);
        osc.frequency.exponentialRampToValueAtTime(115, now + 0.2);
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(700, now);
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.22);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.24);
      });
    }
    playAmbiguityAlert() {
      this.withSfxContext((ctx, dest, now) => {
        [440, 587.33].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          const t = now + idx * 0.09;
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.18, t);
          gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.16);
          osc.connect(gain);
          gain.connect(dest);
          osc.start(t);
          osc.stop(t + 0.18);
        });
      });
    }
    playRepairSuccess() {
      this.withSfxContext((ctx, dest, now) => {
        [440, 554.37, 659.25, 880].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          const t = now + idx * 0.06;
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(0.2, t);
          gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.28);
          osc.connect(gain);
          gain.connect(dest);
          osc.start(t);
          osc.stop(t + 0.3);
        });
      });
    }
    playStampThud() {
      this.withSfxContext((ctx, dest, now) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(145, now);
        osc.frequency.exponentialRampToValueAtTime(42, now + 0.14);
        gain.gain.setValueAtTime(0.45, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.18);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.19);
        const bufferSize = Math.floor(ctx.sampleRate * 0.08);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.3));
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = "bandpass";
        filter.frequency.setValueAtTime(950, now);
        const nGain = ctx.createGain();
        nGain.gain.setValueAtTime(0.24, now);
        nGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.08);
        noise.connect(filter);
        filter.connect(nGain);
        nGain.connect(dest);
        noise.start(now);
      });
    }
    playCaseSolvedFanfare() {
      this.withSfxContext((ctx, dest, now) => {
        const notes = [392, 493.88, 587.33, 739.99, 880];
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          const t = now + 0.14 + i * 0.075;
          osc.frequency.setValueAtTime(freq, t);
          gain.gain.setValueAtTime(1e-3, t);
          gain.gain.linearRampToValueAtTime(0.2, t + 0.02);
          gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.45);
          osc.connect(gain);
          gain.connect(dest);
          osc.start(t);
          osc.stop(t + 0.48);
        });
      });
    }
    playTick() {
      this.withSfxContext((ctx, dest, now) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(1100, now);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.035);
        osc.connect(gain);
        gain.connect(dest);
        osc.start(now);
        osc.stop(now + 0.04);
      });
    }
    playPaperShuffle() {
      this.withSfxContext((ctx, dest, now) => {
        const bufferSize = Math.floor(ctx.sampleRate * 0.14);
        const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < bufferSize; i++) {
          const env = Math.sin(i / bufferSize * Math.PI);
          data[i] = (Math.random() * 2 - 1) * env;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = buffer;
        const filter = ctx.createBiquadFilter();
        filter.type = "highpass";
        filter.frequency.setValueAtTime(1400, now);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.16, now);
        noise.connect(filter);
        filter.connect(gain);
        gain.connect(dest);
        noise.start(now);
      });
    }
  };
  var detectiveAudio = new DetectiveAudio();

  // src/types.ts
  var NEON_PALETTES = {
    cyan: {
      stroke: "#22f2ff",
      glow: "rgba(34, 242, 255, 0.75)",
      bg: "rgba(14, 116, 144, 0.16)",
      border: "#0891b2",
      text: "#0c4a6e"
    },
    magenta: {
      stroke: "#ff3df0",
      glow: "rgba(255, 61, 240, 0.72)",
      bg: "rgba(192, 38, 211, 0.14)",
      border: "#c026d3",
      text: "#701a75"
    },
    lime: {
      stroke: "#38f986",
      glow: "rgba(56, 249, 134, 0.72)",
      bg: "rgba(21, 128, 61, 0.14)",
      border: "#16a34a",
      text: "#14532d"
    },
    gold: {
      stroke: "#ffbe2e",
      glow: "rgba(255, 190, 46, 0.75)",
      bg: "rgba(217, 119, 6, 0.16)",
      border: "#d97706",
      text: "#78350f"
    }
  };

  // src/laserRenderer.ts
  var LaserBoardRenderer = class {
    bgCanvas;
    bgCtx;
    fxCanvas;
    fxCtx;
    bgImage = null;
    magImage = null;
    stampImage = null;
    width = 1280;
    height = 720;
    dpr = 1;
    motes = [];
    sparks = [];
    snapBacks = [];
    elapsed = 0;
    constructor(bgCanvas, fxCanvas) {
      this.bgCanvas = bgCanvas;
      this.fxCanvas = fxCanvas;
      const bgCtx = bgCanvas.getContext("2d");
      const fxCtx = fxCanvas.getContext("2d");
      if (!bgCtx || !fxCtx) {
        throw new Error("Could not acquire 2D rendering context");
      }
      this.bgCtx = bgCtx;
      this.fxCtx = fxCtx;
      this.initDustMotes();
      this.loadImages();
      this.resize();
    }
    loadImages() {
      const load = (src, onLoad) => {
        const img = new Image();
        img.onload = () => onLoad(img);
        img.src = src;
      };
      load("assets/backgrounds/corkboard_bg.png", (img) => {
        this.bgImage = img;
      });
      load("assets/sprites/magnifying_glass.png", (img) => {
        this.magImage = img;
      });
      load("assets/sprites/ink_stamp.png", (img) => {
        this.stampImage = img;
      });
    }
    initDustMotes() {
      this.motes = [];
      for (let i = 0; i < 28; i++) {
        this.motes.push({
          x: Math.random(),
          y: Math.random(),
          r: 1 + Math.random() * 2.1,
          vx: (Math.random() - 0.5) * 8e-3,
          vy: -4e-3 - Math.random() * 9e-3,
          alpha: 0.14 + Math.random() * 0.25,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    resize() {
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = Math.max(320, window.innerWidth);
      this.height = Math.max(240, window.innerHeight);
      for (const canvas of [this.bgCanvas, this.fxCanvas]) {
        canvas.width = Math.round(this.width * this.dpr);
        canvas.height = Math.round(this.height * this.dpr);
        canvas.style.width = `${this.width}px`;
        canvas.style.height = `${this.height}px`;
      }
      this.bgCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
      this.fxCtx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }
    spawnSparks(x, y, color, count = 18) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.45;
        const speed = 70 + Math.random() * 170;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: 0.32 + Math.random() * 0.28,
          color,
          size: 2 + Math.random() * 2.6
        });
      }
    }
    addSnapBack(fromX, fromY, toX, toY) {
      this.snapBacks.push({
        fromX,
        fromY,
        toX,
        toY,
        startTime: this.elapsed,
        duration: 0.36
      });
      this.spawnSparks(toX, toY, "#ff3b5c", 14);
    }
    step(dt, lockedLinks, anchors, activeDrag, hintPair) {
      this.elapsed += dt;
      for (const m of this.motes) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.y < -0.05) {
          m.y = 1.05;
          m.x = Math.random();
        }
        if (m.x < -0.05) m.x = 1.05;
        if (m.x > 1.05) m.x = -0.05;
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          this.sparks.splice(i, 1);
          continue;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vx *= 0.92;
        s.vy *= 0.92;
      }
      for (let i = this.snapBacks.length - 1; i >= 0; i--) {
        if (this.elapsed - this.snapBacks[i].startTime >= this.snapBacks[i].duration) {
          this.snapBacks.splice(i, 1);
        }
      }
      this.renderBackground();
      this.renderLasersAndFx(lockedLinks, anchors, activeDrag, hintPair);
    }
    renderBackground() {
      const ctx = this.bgCtx;
      const w = this.width;
      const h = this.height;
      ctx.clearRect(0, 0, w, h);
      if (this.bgImage && this.bgImage.complete && this.bgImage.naturalWidth > 0) {
        const imgAspect = this.bgImage.naturalWidth / this.bgImage.naturalHeight;
        const viewAspect = w / h;
        let drawW = w;
        let drawH = h;
        let offsetX = 0;
        let offsetY = 0;
        if (viewAspect > imgAspect) {
          drawH = w / imgAspect;
          offsetY = (h - drawH) * 0.5;
        } else {
          drawW = h * imgAspect;
          offsetX = (w - drawW) * 0.5;
        }
        ctx.drawImage(this.bgImage, offsetX, offsetY, drawW, drawH);
      } else {
        const grad = ctx.createRadialGradient(w * 0.5, h * 0.45, 80, w * 0.5, h * 0.5, Math.max(w, h) * 0.72);
        grad.addColorStop(0, "#6e492d");
        grad.addColorStop(0.65, "#3b2416");
        grad.addColorStop(1, "#1b0f0a");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
      }
      const lampPulse = 0.06 + Math.sin(this.elapsed * 0.9) * 0.015;
      const lampGrad = ctx.createRadialGradient(w * 0.5, h * 0.28, 30, w * 0.5, h * 0.45, Math.max(w, h) * 0.65);
      lampGrad.addColorStop(0, `rgba(255, 214, 138, ${lampPulse})`);
      lampGrad.addColorStop(0.6, "rgba(0, 0, 0, 0.06)");
      lampGrad.addColorStop(1, "rgba(8, 5, 4, 0.48)");
      ctx.fillStyle = lampGrad;
      ctx.fillRect(0, 0, w, h);
      if (w >= 960 && h >= 540) {
        const propSize = Math.min(118, w * 0.092);
        if (this.magImage && this.magImage.complete) {
          ctx.save();
          ctx.globalAlpha = 0.86;
          ctx.shadowColor = "rgba(0,0,0,0.55)";
          ctx.shadowBlur = 18;
          ctx.shadowOffsetY = 8;
          ctx.translate(w - propSize * 0.62, h - propSize * 0.62);
          ctx.rotate(-0.34);
          ctx.drawImage(this.magImage, -propSize * 0.5, -propSize * 0.5, propSize, propSize);
          ctx.restore();
        }
        if (this.stampImage && this.stampImage.complete) {
          ctx.save();
          ctx.globalAlpha = 0.84;
          ctx.shadowColor = "rgba(0,0,0,0.55)";
          ctx.shadowBlur = 16;
          ctx.shadowOffsetY = 7;
          ctx.translate(propSize * 0.64, h - propSize * 0.6);
          ctx.rotate(0.18);
          ctx.drawImage(this.stampImage, -propSize * 0.48, -propSize * 0.48, propSize * 0.96, propSize * 0.96);
          ctx.restore();
        }
      }
      for (const m of this.motes) {
        const shimmer = 0.6 + 0.4 * Math.sin(this.elapsed * 2.1 + m.phase);
        ctx.beginPath();
        ctx.fillStyle = `rgba(255, 232, 184, ${m.alpha * shimmer})`;
        ctx.arc(m.x * w, m.y * h, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    drawLaserCurve(ctx, x1, y1, x2, y2, strokeColor, glowColor, sagFactor, pulsePhase, isDashed = false, alpha = 1) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const dist = Math.hypot(dx, dy);
      const midX = (x1 + x2) * 0.5;
      const sway = Math.sin(this.elapsed * 2.6 + pulsePhase) * Math.min(4, dist * 0.012);
      const lift = Math.min(76, Math.max(38, dist * sagFactor * 1.45));
      const ctrlY = Math.min(y1, y2) - lift + sway;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      if (isDashed) {
        ctx.setLineDash([8, 7]);
        ctx.lineDashOffset = -this.elapsed * 34;
      }
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(midX, ctrlY, x2, y2);
      ctx.strokeStyle = glowColor;
      ctx.lineWidth = isDashed ? 5 : 9;
      ctx.shadowColor = strokeColor;
      ctx.shadowBlur = 16;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(midX, ctrlY, x2, y2);
      ctx.strokeStyle = strokeColor;
      ctx.lineWidth = isDashed ? 2.5 : 3.4;
      ctx.shadowBlur = 8;
      ctx.stroke();
      if (!isDashed) {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.quadraticCurveTo(midX, ctrlY, x2, y2);
        ctx.strokeStyle = "rgba(255, 255, 255, 0.85)";
        ctx.lineWidth = 1.25;
        ctx.shadowBlur = 0;
        ctx.stroke();
        const t = (this.elapsed * 0.65 + pulsePhase * 0.3) % 1;
        const inv = 1 - t;
        const px = inv * inv * x1 + 2 * inv * t * midX + t * t * x2;
        const py = inv * inv * y1 + 2 * inv * t * ctrlY + t * t * y2;
        ctx.beginPath();
        ctx.fillStyle = "#ffffff";
        ctx.shadowColor = strokeColor;
        ctx.shadowBlur = 12;
        ctx.arc(px, py, 3.6, 0, Math.PI * 2);
        ctx.fill();
      }
      for (const [ex, ey] of [
        [x1, y1],
        [x2, y2]
      ]) {
        ctx.beginPath();
        ctx.fillStyle = strokeColor;
        ctx.shadowColor = strokeColor;
        ctx.shadowBlur = 10;
        ctx.arc(ex, ey, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.fillStyle = "#ffffff";
        ctx.shadowBlur = 0;
        ctx.arc(ex, ey, 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }
    renderLasersAndFx(lockedLinks, anchors, activeDrag, hintPair) {
      const ctx = this.fxCtx;
      ctx.clearRect(0, 0, this.width, this.height);
      if (hintPair) {
        const a = anchors.get(hintPair.fromId);
        const b = anchors.get(hintPair.toId);
        if (a && b) {
          const pulse = 0.45 + 0.35 * Math.sin(this.elapsed * 6);
          this.drawLaserCurve(
            ctx,
            a.x,
            a.y,
            b.x,
            b.y,
            "#ffcf33",
            "rgba(255, 207, 51, 0.65)",
            0.22,
            0,
            true,
            pulse
          );
        }
      }
      lockedLinks.forEach((link, idx) => {
        const a = anchors.get(link.pronounId);
        const b = anchors.get(link.nounId);
        if (!a || !b) return;
        const pal = NEON_PALETTES[link.color];
        this.drawLaserCurve(ctx, a.x, a.y, b.x, b.y, pal.stroke, pal.glow, 0.19, idx * 1.7);
      });
      if (activeDrag) {
        const pal = NEON_PALETTES[activeDrag.color];
        const tx = activeDrag.snappedTarget ? activeDrag.snappedTarget.x : activeDrag.toX;
        const ty = activeDrag.snappedTarget ? activeDrag.snappedTarget.y : activeDrag.toY;
        this.drawLaserCurve(ctx, activeDrag.fromX, activeDrag.fromY, tx, ty, pal.stroke, pal.glow, 0.14, 0.5);
      }
      for (const snap of this.snapBacks) {
        const progress = Math.min(1, (this.elapsed - snap.startTime) / snap.duration);
        const retract = 1 - Math.pow(progress, 1.5);
        const curX = snap.fromX + (snap.toX - snap.fromX) * retract;
        const curY = snap.fromY + (snap.toY - snap.fromY) * retract;
        const alpha = Math.max(0, 1 - progress);
        this.drawLaserCurve(
          ctx,
          snap.fromX,
          snap.fromY,
          curX,
          curY,
          "#ff3b5c",
          "rgba(255, 59, 92, 0.85)",
          0.1,
          progress * 10,
          false,
          alpha
        );
      }
      for (const s of this.sparks) {
        const alpha = 1 - s.life / s.maxLife;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = s.color;
        ctx.shadowColor = s.color;
        ctx.shadowBlur = 8;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.size * alpha, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
  };

  // src/storage.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestStreak: 0,
    casesSolved: 0,
    highestUnlockedCase: 0
  };
  var SAVE_KEY = "pronoun_laser_casebook_progress_v1";
  async function loadProgress() {
    try {
      const raw = await loadState(SAVE_KEY, null);
      if (!raw || typeof raw !== "object") {
        return { ...DEFAULT_SAVE };
      }
      return {
        schemaVersion: 1,
        highScore: Number.isFinite(raw.highScore) ? Math.max(0, raw.highScore) : 0,
        bestStreak: Number.isFinite(raw.bestStreak) ? Math.max(0, raw.bestStreak) : 0,
        casesSolved: Number.isFinite(raw.casesSolved) ? Math.max(0, raw.casesSolved) : 0,
        highestUnlockedCase: Number.isFinite(raw.highestUnlockedCase) ? Math.max(0, raw.highestUnlockedCase) : 0
      };
    } catch {
      return { ...DEFAULT_SAVE };
    }
  }
  async function saveProgress(progress) {
    try {
      await saveState(SAVE_KEY, progress);
    } catch {
    }
  }
  function bindAutoSave(getSnapshot) {
    return registerAutoSave(() => ({ [SAVE_KEY]: getSnapshot() }), {
      intervalMs: 12e3,
      key: SAVE_KEY
    });
  }

  // src/main.ts
  var PronounLaserGame = class {
    renderer;
    // DOM refs
    hudBar = document.getElementById("hud-bar");
    hudCaseCode = document.getElementById("hud-case-code");
    hudCaseProgress = document.getElementById("hud-case-progress");
    hudSkillPill = document.getElementById("hud-skill-pill");
    hudScore = document.getElementById("hud-score");
    hudStreak = document.getElementById("hud-streak");
    hudTimerPill = document.getElementById("hud-timer-pill");
    hudTimer = document.getElementById("hud-timer");
    hudShufflePill = document.getElementById("hud-shuffle-pill");
    hudShuffle = document.getElementById("hud-shuffle");
    btnHint = document.getElementById("btn-hint");
    btnMute = document.getElementById("btn-mute");
    caseFolder = document.getElementById("case-folder");
    folderCode = document.getElementById("folder-code");
    folderTitle = document.getElementById("folder-title");
    folderLinksBadge = document.getElementById("folder-links-badge");
    folderBrief = document.getElementById("folder-brief");
    inputTip = document.getElementById("input-tip");
    sentencesList = document.getElementById("sentences-list");
    feedbackBar = document.getElementById("feedback-bar");
    caseStamp = document.getElementById("case-stamp");
    titleOverlay = document.getElementById("title-overlay");
    titleBestRow = document.getElementById("title-best-row");
    titleBestScore = document.getElementById("title-best-score");
    titleBestCases = document.getElementById("title-best-cases");
    btnStart = document.getElementById("btn-start");
    clarifyModal = document.getElementById("clarify-modal");
    clarifyPrompt = document.getElementById("clarify-prompt");
    clarifyOriginal = document.getElementById("clarify-original");
    clarifyOptions = document.getElementById("clarify-options");
    clarifyFeedback = document.getElementById("clarify-feedback");
    btnClarifyCancel = document.getElementById("btn-clarify-cancel");
    caseClearOverlay = document.getElementById("case-clear-overlay");
    clearTitle = document.getElementById("clear-title");
    clearSkill = document.getElementById("clear-skill");
    clearBonus = document.getElementById("clear-bonus");
    clearScore = document.getElementById("clear-score");
    clearStreak = document.getElementById("clear-streak");
    btnNextCase = document.getElementById("btn-next-case");
    gameoverOverlay = document.getElementById("gameover-overlay");
    gameoverTitle = document.getElementById("gameover-title");
    gameoverScore = document.getElementById("gameover-score");
    gameoverCases = document.getElementById("gameover-cases");
    btnRetryCase = document.getElementById("btn-retry-case");
    btnRestartAll = document.getElementById("btn-restart-all");
    victoryOverlay = document.getElementById("victory-overlay");
    victoryScore = document.getElementById("victory-score");
    victoryStreak = document.getElementById("victory-streak");
    victoryBest = document.getElementById("victory-best");
    btnPlayAgain = document.getElementById("btn-play-again");
    // Game state
    screen = "title";
    paused = false;
    score = 0;
    streak = 0;
    bestStreakRun = 0;
    casesClearedRun = 0;
    caseIndex = 0;
    timeRemaining = null;
    lastTickSecond = -1;
    shuffleCountdown = null;
    pendingClearTimer = null;
    save = { ...DEFAULT_SAVE };
    // Per-case dynamic state
    orderedSentences = [];
    pinMap = /* @__PURE__ */ new Map();
    pinElements = /* @__PURE__ */ new Map();
    lockedLinks = [];
    repairedSentences = /* @__PURE__ */ new Map();
    // sentenceId -> repaired text
    activeAmbiguousPinId = null;
    // Interaction state
    selectedPinId = null;
    isDragging = false;
    dragStartX = 0;
    dragStartY = 0;
    pointerX = 0;
    pointerY = 0;
    hoveredPinId = null;
    hintPair = null;
    hintClearTimer = 0;
    // Loop
    rafId = 0;
    lastFrameTs = 0;
    constructor() {
      const bgCanvas = document.getElementById("bg-canvas");
      const fxCanvas = document.getElementById("fx-canvas");
      this.renderer = new LaserBoardRenderer(bgCanvas, fxCanvas);
      this.updateInputTip();
      this.bindEvents();
      this.registerWindowHandle();
      void this.hydrateSave();
      this.lastFrameTs = performance.now();
      this.rafId = requestAnimationFrame(this.loop);
    }
    async hydrateSave() {
      this.save = await loadProgress();
      if (this.save.highScore > 0 || this.save.casesSolved > 0) {
        this.titleBestScore.textContent = String(this.save.highScore);
        this.titleBestCases.textContent = String(this.save.casesSolved);
        this.titleBestRow.classList.remove("hidden");
      }
      bindAutoSave(() => this.buildSaveSnapshot());
    }
    buildSaveSnapshot() {
      return {
        schemaVersion: 1,
        highScore: Math.max(this.save.highScore, this.score),
        bestStreak: Math.max(this.save.bestStreak, this.bestStreakRun),
        casesSolved: Math.max(this.save.casesSolved, this.casesClearedRun),
        highestUnlockedCase: Math.max(this.save.highestUnlockedCase, this.caseIndex)
      };
    }
    updateInputTip() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      this.inputTip.textContent = isCoarse ? "Drag or tap pins to link" : "Drag or click pins to link";
    }
    bindEvents() {
      window.addEventListener("resize", () => {
        this.renderer.resize();
        this.updateInputTip();
      });
      this.btnStart.addEventListener("click", () => {
        void detectiveAudio.unlockAndStartBgm();
        this.syncMuteLabel();
        this.startNewRun();
      });
      this.btnHint.addEventListener("click", () => {
        void detectiveAudio.unlockAndStartBgm();
        this.triggerHint();
      });
      this.btnMute.addEventListener("click", () => {
        detectiveAudio.toggleMute();
        this.syncMuteLabel();
      });
      this.btnClarifyCancel.addEventListener("click", () => {
        this.closeClarifyModal();
      });
      this.btnNextCase.addEventListener("click", () => {
        void detectiveAudio.unlockAndStartBgm();
        if (this.caseIndex + 1 < CASE_FILES.length) {
          this.loadCase(this.caseIndex + 1);
        } else {
          this.showVictory();
        }
      });
      this.btnRetryCase.addEventListener("click", () => {
        void detectiveAudio.unlockAndStartBgm();
        this.loadCase(this.caseIndex);
      });
      this.btnRestartAll.addEventListener("click", () => {
        void detectiveAudio.unlockAndStartBgm();
        this.startNewRun();
      });
      this.btnPlayAgain.addEventListener("click", () => {
        void detectiveAudio.unlockAndStartBgm();
        this.startNewRun();
      });
      window.addEventListener("pointermove", this.onPointerMove);
      window.addEventListener("pointerup", this.onPointerUp);
      window.addEventListener("pointercancel", this.onPointerUp);
      window.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
          if (!this.clarifyModal.classList.contains("hidden")) {
            this.closeClarifyModal();
          } else {
            this.clearSelection();
          }
        } else if (e.key.toLowerCase() === "h" && this.screen === "playing" && !this.activeAmbiguousPinId) {
          this.triggerHint();
        } else if (e.key.toLowerCase() === "m") {
          detectiveAudio.toggleMute();
          this.syncMuteLabel();
        } else if ((e.key === "Enter" || e.key === " ") && this.screen === "title") {
          e.preventDefault();
          void detectiveAudio.unlockAndStartBgm();
          this.startNewRun();
        } else if ((e.key === "Enter" || e.key === " ") && this.screen === "case_clear") {
          e.preventDefault();
          this.btnNextCase.click();
        }
      });
    }
    syncMuteLabel() {
      const muted = detectiveAudio.isMuted();
      this.btnMute.textContent = muted ? "Sound: Off" : "Sound: On";
      this.btnMute.setAttribute("aria-pressed", String(muted));
    }
    startNewRun() {
      this.score = 0;
      this.streak = 0;
      this.bestStreakRun = 0;
      this.casesClearedRun = 0;
      this.titleOverlay.classList.add("hidden");
      this.victoryOverlay.classList.add("hidden");
      this.gameoverOverlay.classList.add("hidden");
      this.caseClearOverlay.classList.add("hidden");
      this.hudBar.classList.remove("hidden");
      this.caseFolder.classList.remove("hidden");
      this.loadCase(0);
    }
    getCurrentCase() {
      return CASE_FILES[this.caseIndex] ?? CASE_FILES[0];
    }
    loadCase(index) {
      this.caseIndex = Math.max(0, Math.min(CASE_FILES.length - 1, index));
      const c = this.getCurrentCase();
      this.screen = "playing";
      this.pendingClearTimer = null;
      this.lockedLinks = [];
      this.repairedSentences.clear();
      this.activeAmbiguousPinId = null;
      this.selectedPinId = null;
      this.isDragging = false;
      this.hoveredPinId = null;
      this.hintPair = null;
      this.hintClearTimer = 0;
      this.timeRemaining = c.timeLimit;
      this.lastTickSecond = c.timeLimit ?? -1;
      this.shuffleCountdown = c.scrambleInterval;
      this.orderedSentences = [...c.sentences];
      this.titleOverlay.classList.add("hidden");
      this.caseClearOverlay.classList.add("hidden");
      this.gameoverOverlay.classList.add("hidden");
      this.victoryOverlay.classList.add("hidden");
      this.clarifyModal.classList.add("hidden");
      this.caseStamp.classList.add("hidden");
      this.hudBar.classList.remove("hidden");
      this.caseFolder.classList.remove("hidden");
      this.hudCaseCode.textContent = c.code;
      this.hudCaseProgress.textContent = `${this.caseIndex + 1} / ${CASE_FILES.length}`;
      this.hudSkillPill.textContent = c.skill;
      this.folderCode.textContent = c.code;
      this.folderTitle.textContent = c.title;
      this.folderBrief.textContent = c.brief;
      this.updateTimerHud();
      this.updateShuffleHud();
      this.renderCaseSentences();
      this.updateProgressBadge();
      this.updateScoreHud();
      this.setFeedback("Link each glowing pronoun pin to its matching noun antecedent.", "neutral");
    }
    renderCaseSentences(animateShuffle = false) {
      this.pinMap.clear();
      this.pinElements.clear();
      this.sentencesList.innerHTML = "";
      for (const sentence of this.orderedSentences) {
        const card = document.createElement("div");
        card.className = "sentence-card";
        card.dataset.sentenceId = sentence.id;
        if (animateShuffle) {
          card.classList.add("shuffling");
        }
        const isRepaired = this.repairedSentences.has(sentence.id);
        const hasAmbiguous = sentence.tokens.some((t) => t.kind === "pronoun" && Boolean(t.ambiguous));
        if (isRepaired) {
          card.classList.add("repaired-card");
        } else if (hasAmbiguous) {
          card.classList.add("ambiguous-card");
        }
        const tagEl = document.createElement("div");
        tagEl.className = "sentence-tag";
        tagEl.textContent = isRepaired ? `${sentence.tag} \u2022 CLARIFIED` : sentence.tag;
        card.appendChild(tagEl);
        if (isRepaired) {
          const line = document.createElement("div");
          line.className = "repaired-line";
          line.textContent = this.repairedSentences.get(sentence.id) ?? "";
          card.appendChild(line);
        } else {
          const textWrap = document.createElement("div");
          textWrap.className = "sentence-text";
          for (const token of sentence.tokens) {
            if (token.kind === "text") {
              textWrap.appendChild(document.createTextNode(token.text));
            } else if (token.kind === "noun") {
              this.pinMap.set(token.id, { kind: "noun", token, sentenceId: sentence.id });
              const el = this.createPinElement(token);
              this.pinElements.set(token.id, el);
              textWrap.appendChild(el);
            } else {
              this.pinMap.set(token.id, { kind: "pronoun", token, sentenceId: sentence.id });
              const el = this.createPinElement(token);
              this.pinElements.set(token.id, el);
              textWrap.appendChild(el);
            }
          }
          card.appendChild(textWrap);
        }
        this.sentencesList.appendChild(card);
      }
      this.refreshPinStyles();
    }
    createPinElement(token) {
      const el = document.createElement("span");
      el.className = "pin-token";
      el.dataset.pinId = token.id;
      el.dataset.pinKind = token.kind;
      el.setAttribute("role", "button");
      el.setAttribute("tabindex", "0");
      const socket = document.createElement("span");
      socket.className = "pin-socket";
      if (token.kind === "noun") {
        el.classList.add("pin-noun");
        el.appendChild(socket);
        el.appendChild(document.createTextNode(token.text));
      } else if (token.ambiguous) {
        el.classList.add("pin-ambiguous");
        socket.textContent = "!";
        el.appendChild(socket);
        el.appendChild(document.createTextNode(token.text));
        el.title = "Ambiguous pronoun \u2014 click to clarify!";
      } else {
        const pal = NEON_PALETTES[token.color];
        el.classList.add("pin-pronoun");
        el.style.setProperty("--pin-stroke", pal.stroke);
        el.style.setProperty("--pin-glow", pal.glow);
        el.style.setProperty("--pin-bg", pal.bg);
        el.style.setProperty("--pin-border", pal.border);
        el.style.setProperty("--pin-text", pal.text);
        el.appendChild(socket);
        el.appendChild(document.createTextNode(token.text));
      }
      el.addEventListener("pointerdown", (ev) => this.onPinPointerDown(ev, token.id));
      el.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          this.handlePinActivate(token.id);
        }
      });
      return el;
    }
    onPinPointerDown(ev, pinId) {
      if (this.screen !== "playing" || this.activeAmbiguousPinId) return;
      ev.preventDefault();
      void detectiveAudio.unlockAndStartBgm();
      const info = this.pinMap.get(pinId);
      if (!info) return;
      if (info.kind === "pronoun" && info.token.ambiguous) {
        this.clearSelection();
        this.openClarifyModal(pinId);
        return;
      }
      if (info.kind === "pronoun" && this.isPronounLocked(pinId)) {
        return;
      }
      if (this.selectedPinId && this.selectedPinId !== pinId) {
        const selectedInfo = this.pinMap.get(this.selectedPinId);
        if (selectedInfo && selectedInfo.kind !== info.kind) {
          const pronounId = info.kind === "pronoun" ? pinId : this.selectedPinId;
          const nounId = info.kind === "noun" ? pinId : this.selectedPinId;
          this.attemptLink(pronounId, nounId);
          return;
        }
      }
      this.selectedPinId = pinId;
      this.isDragging = true;
      this.dragStartX = ev.clientX;
      this.dragStartY = ev.clientY;
      this.pointerX = ev.clientX;
      this.pointerY = ev.clientY;
      detectiveAudio.playPinSelect();
      this.refreshPinStyles();
    }
    handlePinActivate(pinId) {
      if (this.screen !== "playing" || this.activeAmbiguousPinId) return;
      const info = this.pinMap.get(pinId);
      if (!info) return;
      if (info.kind === "pronoun" && info.token.ambiguous) {
        this.openClarifyModal(pinId);
        return;
      }
      if (this.selectedPinId && this.selectedPinId !== pinId) {
        const prev = this.pinMap.get(this.selectedPinId);
        if (prev && prev.kind !== info.kind) {
          const pronounId = info.kind === "pronoun" ? pinId : this.selectedPinId;
          const nounId = info.kind === "noun" ? pinId : this.selectedPinId;
          this.attemptLink(pronounId, nounId);
          return;
        }
      }
      this.selectedPinId = pinId;
      detectiveAudio.playPinSelect();
      this.refreshPinStyles();
    }
    onPointerMove = (ev) => {
      this.pointerX = ev.clientX;
      this.pointerY = ev.clientY;
      if (!this.isDragging && !this.selectedPinId) return;
      const hitEl = document.elementFromPoint(ev.clientX, ev.clientY)?.closest(".pin-token");
      const hitId = hitEl?.dataset.pinId ?? null;
      if (hitId !== this.hoveredPinId) {
        this.hoveredPinId = hitId;
        this.refreshPinStyles();
      }
    };
    onPointerUp = (ev) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      const dragDist = Math.hypot(ev.clientX - this.dragStartX, ev.clientY - this.dragStartY);
      const hitEl = document.elementFromPoint(ev.clientX, ev.clientY)?.closest(".pin-token");
      const hitId = hitEl?.dataset.pinId ?? null;
      if (hitId && this.selectedPinId && hitId !== this.selectedPinId) {
        const a = this.pinMap.get(this.selectedPinId);
        const b = this.pinMap.get(hitId);
        if (a && b && a.kind !== b.kind) {
          const pronounId = a.kind === "pronoun" ? a.token.id : b.token.id;
          const nounId = a.kind === "noun" ? a.token.id : b.token.id;
          this.attemptLink(pronounId, nounId);
          return;
        }
      }
      if (dragDist > 18) {
        this.clearSelection();
      } else {
        this.refreshPinStyles();
      }
    };
    clearSelection() {
      this.selectedPinId = null;
      this.isDragging = false;
      this.hoveredPinId = null;
      this.refreshPinStyles();
    }
    isPronounLocked(pronounId) {
      return this.lockedLinks.some((l) => l.pronounId === pronounId);
    }
    attemptLink(pronounId, nounId) {
      const pInfo = this.pinMap.get(pronounId);
      const nInfo = this.pinMap.get(nounId);
      this.clearSelection();
      if (!pInfo || !nInfo || pInfo.kind !== "pronoun" || nInfo.kind !== "noun") return;
      if (this.isPronounLocked(pronounId)) return;
      const pronoun = pInfo.token;
      const noun = nInfo.token;
      const anchors = this.collectPinAnchors();
      const pAnchor = anchors.get(pronounId);
      const nAnchor = anchors.get(nounId);
      if (pronoun.targetNounId === noun.id) {
        this.lockedLinks.push({
          pronounId: pronoun.id,
          nounId: noun.id,
          color: pronoun.color,
          createdAt: performance.now()
        });
        this.hintPair = null;
        this.streak += 1;
        this.bestStreakRun = Math.max(this.bestStreakRun, this.streak);
        const pts = 100 + Math.min(this.streak - 1, 5) * 25;
        this.score += pts;
        detectiveAudio.playLinkSuccess(this.streak);
        navigator.vibrate?.(12);
        if (nAnchor) {
          this.renderer.spawnSparks(nAnchor.x, nAnchor.y, NEON_PALETTES[pronoun.color].stroke, 22);
        }
        this.setFeedback(
          `Locked! "${pronoun.text}" accurately replaces "${noun.text}" (+${pts} pts).`,
          "good"
        );
        this.refreshPinStyles();
        this.updateScoreHud();
        this.updateProgressBadge();
        this.checkCaseCompletion();
      } else {
        this.streak = 0;
        detectiveAudio.playLinkError();
        navigator.vibrate?.([20, 30, 20]);
        if (pAnchor && nAnchor) {
          this.renderer.addSnapBack(pAnchor.x, pAnchor.y, nAnchor.x, nAnchor.y);
        }
        this.flashPinError(pronounId);
        this.flashPinError(nounId);
        this.triggerFolderShake();
        let reason = pronoun.clueTip || `Check meaning: "${pronoun.text}" does not match "${noun.text}".`;
        if (pronoun.number !== noun.number) {
          reason = `Number mismatch: "${pronoun.text}" is ${pronoun.number}, but "${noun.text}" is ${noun.number}.`;
        } else if (pInfo.sentenceId !== nInfo.sentenceId) {
          reason = `Stay on the same clue card \u2014 look for "${pronoun.text}"'s noun in its own sentence!`;
        }
        this.setFeedback(reason, "bad");
        this.updateScoreHud();
      }
    }
    flashPinError(pinId) {
      const el = this.pinElements.get(pinId);
      if (!el) return;
      el.classList.add("error-flash");
      window.setTimeout(() => el.classList.remove("error-flash"), 380);
    }
    triggerFolderShake() {
      this.caseFolder.classList.remove("shake");
      void this.caseFolder.offsetWidth;
      this.caseFolder.classList.add("shake");
    }
    openClarifyModal(pronounId) {
      const info = this.pinMap.get(pronounId);
      if (!info || info.kind !== "pronoun" || !info.token.ambiguous) return;
      this.activeAmbiguousPinId = pronounId;
      const amb = info.token.ambiguous;
      detectiveAudio.playAmbiguityAlert();
      this.clarifyPrompt.textContent = amb.prompt;
      this.clarifyFeedback.textContent = "";
      this.clarifyFeedback.className = "clarify-feedback";
      const sentence = this.orderedSentences.find((s) => s.id === info.sentenceId);
      this.clarifyOriginal.innerHTML = "";
      if (sentence) {
        for (const tok of sentence.tokens) {
          if (tok.kind === "text") {
            this.clarifyOriginal.appendChild(document.createTextNode(tok.text));
          } else if (tok.id === pronounId) {
            const span = document.createElement("strong");
            span.style.color = "#b45309";
            span.style.textDecoration = "underline wavy #d97706";
            span.textContent = tok.text;
            this.clarifyOriginal.appendChild(span);
          } else if (amb.competingNounIds.includes(tok.id)) {
            const span = document.createElement("strong");
            span.style.background = "rgba(217, 119, 6, 0.2)";
            span.style.padding = "0 4px";
            span.style.borderRadius = "4px";
            span.textContent = tok.text;
            this.clarifyOriginal.appendChild(span);
          } else {
            this.clarifyOriginal.appendChild(document.createTextNode(tok.text));
          }
        }
      }
      this.clarifyOptions.innerHTML = "";
      amb.options.forEach((opt) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "clarify-opt-btn";
        btn.textContent = opt.text;
        btn.addEventListener("click", () => {
          if (opt.isCorrect) {
            btn.classList.add("correct");
            this.clarifyFeedback.textContent = opt.feedback;
            this.clarifyFeedback.className = "clarify-feedback good";
            detectiveAudio.playRepairSuccess();
            navigator.vibrate?.(15);
            this.streak += 1;
            this.bestStreakRun = Math.max(this.bestStreakRun, this.streak);
            const pts = 175 + Math.min(this.streak - 1, 5) * 25;
            this.score += pts;
            this.repairedSentences.set(info.sentenceId, opt.repairedSentence);
            this.hintPair = null;
            window.setTimeout(() => {
              this.closeClarifyModal();
              this.renderCaseSentences();
              this.updateScoreHud();
              this.updateProgressBadge();
              this.setFeedback(`Statement clarified! (+${pts} pts)`, "good");
              this.checkCaseCompletion();
            }, 420);
          } else {
            btn.classList.add("wrong");
            this.clarifyFeedback.textContent = opt.feedback;
            this.clarifyFeedback.className = "clarify-feedback";
            this.streak = 0;
            detectiveAudio.playLinkError();
            this.updateScoreHud();
          }
        });
        this.clarifyOptions.appendChild(btn);
      });
      this.clarifyModal.classList.remove("hidden");
    }
    closeClarifyModal() {
      this.activeAmbiguousPinId = null;
      this.clarifyModal.classList.add("hidden");
    }
    triggerHint() {
      if (this.screen !== "playing" || this.activeAmbiguousPinId) return;
      for (const [, info] of this.pinMap) {
        if (info.kind === "pronoun" && !info.token.ambiguous && info.token.targetNounId) {
          if (!this.isPronounLocked(info.token.id)) {
            this.hintPair = { fromId: info.token.id, toId: info.token.targetNounId };
            this.hintClearTimer = 3.5;
            detectiveAudio.playPinSelect();
            this.setFeedback(
              `Hint: Trace "${info.token.text}" along the gold dotted guide!`,
              "warn"
            );
            this.refreshPinStyles();
            return;
          }
        }
      }
      for (const [, info] of this.pinMap) {
        if (info.kind === "pronoun" && info.token.ambiguous && !this.repairedSentences.has(info.sentenceId)) {
          const el = this.pinElements.get(info.token.id);
          if (el) {
            el.classList.add("hint-glow");
            window.setTimeout(() => el.classList.remove("hint-glow"), 2400);
          }
          detectiveAudio.playAmbiguityAlert();
          this.setFeedback(
            `Hint: Click the pulsing amber "${info.token.text}" pin to clarify the ambiguous clue!`,
            "warn"
          );
          return;
        }
      }
    }
    getCaseTotals() {
      const c = this.getCurrentCase();
      let totalClear = 0;
      let totalAmbiguous = 0;
      for (const s of c.sentences) {
        for (const t of s.tokens) {
          if (t.kind === "pronoun") {
            if (t.ambiguous) totalAmbiguous += 1;
            else totalClear += 1;
          }
        }
      }
      return {
        linkedCount: this.lockedLinks.length,
        totalClear,
        repairedCount: this.repairedSentences.size,
        totalAmbiguous
      };
    }
    checkCaseCompletion() {
      const totals = this.getCaseTotals();
      if (totals.linkedCount >= totals.totalClear && totals.repairedCount >= totals.totalAmbiguous) {
        this.completeCurrentCase();
      }
    }
    completeCurrentCase() {
      if (this.screen !== "playing") return;
      this.screen = "case_clear";
      this.clearSelection();
      this.closeClarifyModal();
      const c = this.getCurrentCase();
      const timeBonus = this.timeRemaining ? Math.round(this.timeRemaining * 5) : 0;
      const caseBonus = 200 + timeBonus;
      this.score += caseBonus;
      this.casesClearedRun = Math.max(this.casesClearedRun, this.caseIndex + 1);
      this.save = this.buildSaveSnapshot();
      void saveProgress(this.save);
      this.updateScoreHud();
      this.caseStamp.classList.remove("hidden");
      detectiveAudio.playStampThud();
      detectiveAudio.playCaseSolvedFanfare();
      navigator.vibrate?.([18, 40, 25]);
      const rect = this.caseFolder.getBoundingClientRect();
      this.renderer.spawnSparks(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, "#ffbe2e", 30);
      this.renderer.spawnSparks(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, "#22f2ff", 22);
      this.clearTitle.textContent = `${c.code}: ${c.title}`;
      this.clearSkill.textContent = `Mastered: ${c.skill}`;
      this.clearBonus.textContent = `+${caseBonus}`;
      this.clearScore.textContent = String(this.score);
      this.clearStreak.textContent = String(this.streak);
      this.btnNextCase.textContent = this.caseIndex + 1 < CASE_FILES.length ? "Next Case File" : "View Final Verdict";
      this.pendingClearTimer = 0.95;
    }
    showVictory() {
      this.screen = "victory";
      this.caseClearOverlay.classList.add("hidden");
      this.save = this.buildSaveSnapshot();
      void saveProgress(this.save);
      this.victoryScore.textContent = String(this.score);
      this.victoryStreak.textContent = String(this.bestStreakRun);
      this.victoryBest.textContent = String(this.save.highScore);
      this.victoryOverlay.classList.remove("hidden");
    }
    triggerTimeOut() {
      if (this.screen !== "playing") return;
      this.screen = "gameover";
      this.clearSelection();
      this.closeClarifyModal();
      detectiveAudio.playLinkError();
      const c = this.getCurrentCase();
      this.gameoverTitle.textContent = `${c.code} Went Cold`;
      this.gameoverScore.textContent = String(this.score);
      this.gameoverCases.textContent = `${this.casesClearedRun} / ${CASE_FILES.length}`;
      this.gameoverOverlay.classList.remove("hidden");
    }
    reshuffleCards() {
      if (this.orderedSentences.length < 2) return;
      const first = this.orderedSentences.shift();
      if (first) this.orderedSentences.push(first);
      detectiveAudio.playPaperShuffle();
      this.renderCaseSentences(true);
      this.setFeedback("Evidence cards shifted on the board! Follow your neon trails.", "warn");
    }
    refreshPinStyles() {
      const linkedNounIds = new Set(this.lockedLinks.map((l) => l.nounId));
      const linkedPronounIds = new Set(this.lockedLinks.map((l) => l.pronounId));
      for (const [pinId, el] of this.pinElements) {
        el.classList.toggle("selected", this.selectedPinId === pinId);
        el.classList.toggle("locked", linkedPronounIds.has(pinId));
        el.classList.toggle("linked-noun", linkedNounIds.has(pinId));
        el.classList.toggle(
          "drop-hover",
          Boolean(this.selectedPinId && this.hoveredPinId === pinId && this.hoveredPinId !== this.selectedPinId)
        );
        el.classList.toggle(
          "hint-glow",
          Boolean(this.hintPair && (this.hintPair.fromId === pinId || this.hintPair.toId === pinId))
        );
      }
    }
    updateProgressBadge() {
      const t = this.getCaseTotals();
      const done = t.linkedCount + t.repairedCount;
      const total = t.totalClear + t.totalAmbiguous;
      this.folderLinksBadge.textContent = `${done} / ${total} SOLVED`;
    }
    updateScoreHud() {
      this.hudScore.textContent = String(this.score);
      this.hudStreak.textContent = String(this.streak);
    }
    updateTimerHud() {
      if (this.timeRemaining === null) {
        this.hudTimerPill.classList.add("hidden");
        return;
      }
      this.hudTimerPill.classList.remove("hidden");
      const sec = Math.max(0, Math.ceil(this.timeRemaining));
      this.hudTimer.textContent = `${sec}s`;
      this.hudTimerPill.classList.toggle("urgent", sec <= 15);
    }
    updateShuffleHud() {
      if (this.shuffleCountdown === null) {
        this.hudShufflePill.classList.add("hidden");
        return;
      }
      this.hudShufflePill.classList.remove("hidden");
      const sec = Math.max(0, Math.ceil(this.shuffleCountdown));
      this.hudShuffle.textContent = `${sec}s`;
      this.hudShufflePill.classList.toggle("imminent", sec <= 4);
    }
    setFeedback(msg, tone) {
      this.feedbackBar.textContent = msg;
      this.feedbackBar.className = `feedback-bar${tone === "neutral" ? "" : ` ${tone}`}`;
    }
    collectPinAnchors() {
      const map = /* @__PURE__ */ new Map();
      for (const [pinId, el] of this.pinElements) {
        const socket = el.querySelector(".pin-socket");
        const rect = (socket ?? el).getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          map.set(pinId, {
            x: rect.left + rect.width * 0.5,
            y: rect.top + rect.height * 0.5
          });
        }
      }
      return map;
    }
    buildActiveDragState(anchors) {
      if (!this.selectedPinId || this.screen !== "playing" || this.activeAmbiguousPinId) return null;
      const fromAnchor = anchors.get(this.selectedPinId);
      const info = this.pinMap.get(this.selectedPinId);
      if (!fromAnchor || !info) return null;
      const isFinePointer = !window.matchMedia?.("(pointer: coarse)").matches;
      if (!this.isDragging && !isFinePointer) return null;
      const color = info.kind === "pronoun" ? info.token.color : "cyan";
      let snappedTarget = null;
      if (this.hoveredPinId && this.hoveredPinId !== this.selectedPinId) {
        const hoverInfo = this.pinMap.get(this.hoveredPinId);
        if (hoverInfo && hoverInfo.kind !== info.kind) {
          snappedTarget = anchors.get(this.hoveredPinId) ?? null;
        }
      }
      return {
        fromX: fromAnchor.x,
        fromY: fromAnchor.y,
        toX: this.pointerX || fromAnchor.x,
        toY: this.pointerY || fromAnchor.y,
        color,
        snappedTarget
      };
    }
    stepSimulation(dt) {
      if (this.paused) return;
      if (this.hintClearTimer > 0) {
        this.hintClearTimer -= dt;
        if (this.hintClearTimer <= 0) {
          this.hintPair = null;
          this.refreshPinStyles();
        }
      }
      if (this.pendingClearTimer !== null) {
        this.pendingClearTimer -= dt;
        if (this.pendingClearTimer <= 0) {
          this.pendingClearTimer = null;
          if (this.screen === "case_clear") {
            this.caseClearOverlay.classList.remove("hidden");
          }
        }
      }
      if (this.screen === "playing" && !this.activeAmbiguousPinId) {
        if (this.timeRemaining !== null) {
          this.timeRemaining -= dt;
          const sec = Math.ceil(this.timeRemaining);
          if (sec <= 10 && sec > 0 && sec !== this.lastTickSecond) {
            this.lastTickSecond = sec;
            detectiveAudio.playTick();
          }
          this.updateTimerHud();
          if (this.timeRemaining <= 0) {
            this.timeRemaining = 0;
            this.updateTimerHud();
            this.triggerTimeOut();
          }
        }
        const c = this.getCurrentCase();
        if (c.scrambleInterval !== null && this.shuffleCountdown !== null) {
          this.shuffleCountdown -= dt;
          if (this.shuffleCountdown <= 0) {
            if (!this.isDragging) {
              this.reshuffleCards();
              this.shuffleCountdown = c.scrambleInterval;
            } else {
              this.shuffleCountdown = 1;
            }
          }
          this.updateShuffleHud();
        }
      }
      const anchors = this.collectPinAnchors();
      const activeDrag = this.buildActiveDragState(anchors);
      this.renderer.step(dt, this.lockedLinks, anchors, activeDrag, this.hintPair);
    }
    loop = (ts) => {
      const dt = Math.min(0.05, Math.max(1e-3, (ts - this.lastFrameTs) / 1e3));
      this.lastFrameTs = ts;
      this.stepSimulation(dt);
      this.rafId = requestAnimationFrame(this.loop);
    };
    getStateSnapshot() {
      const totals = this.getCaseTotals();
      const mappedScreen = this.screen;
      return {
        screen: mappedScreen === "case_clear" || mappedScreen === "victory" ? "playing" : mappedScreen,
        score: this.score,
        highScore: Math.max(this.save.highScore, this.score),
        streak: this.streak,
        lives: 1,
        caseIndex: this.caseIndex,
        totalCases: CASE_FILES.length,
        caseCode: this.getCurrentCase().code,
        linkedCount: totals.linkedCount,
        totalTargets: totals.totalClear,
        repairedCount: totals.repairedCount,
        totalAmbiguous: totals.totalAmbiguous,
        timeRemaining: this.timeRemaining !== null ? Math.round(this.timeRemaining * 10) / 10 : null,
        activeModal: this.activeAmbiguousPinId ? "clarify" : this.screen === "case_clear" ? "case_clear" : this.screen === "victory" ? "victory" : null,
        player: {
          selectedPinId: this.selectedPinId,
          dragging: this.isDragging
        }
      };
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getStateSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds / (1 / 60)));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(stepDt);
          }
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        startCase(index) {
          self.loadCase(index);
        },
        solveCurrentCase() {
          const c = self.getCurrentCase();
          for (const s of c.sentences) {
            for (const t of s.tokens) {
              if (t.kind === "pronoun") {
                if (t.ambiguous) {
                  const ok = t.ambiguous.options.find((o) => o.isCorrect);
                  if (ok) self.repairedSentences.set(s.id, ok.repairedSentence);
                } else if (t.targetNounId && !self.isPronounLocked(t.id)) {
                  self.lockedLinks.push({
                    pronounId: t.id,
                    nounId: t.targetNounId,
                    color: t.color,
                    createdAt: performance.now()
                  });
                }
              }
            }
          }
          self.renderCaseSentences();
          self.updateProgressBadge();
          self.checkCaseCompletion();
        }
      };
    }
  };
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    new PronounLaserGame();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => void boot());
  } else {
    void boot();
  }
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vc3JjL2Nhc2VzLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3R5cGVzLnRzIiwgIi4uL3NyYy9sYXNlclJlbmRlcmVyLnRzIiwgIi4uL3NyYy9zdG9yYWdlLnRzIiwgIi4uL3NyYy9tYWluLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJpbXBvcnQgeyBDYXNlRmlsZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQ0FTRV9GSUxFUzogQ2FzZUZpbGVbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIGNvZGU6ICdDQVNFICMwMScsXG4gICAgdGl0bGU6ICdUaGUgTWlzc2luZyBCcmFzcyBLZXknLFxuICAgIHNraWxsOiAnU2luZ3VsYXIgUHJvbm91bnMgKHNoZSwgaXQpJyxcbiAgICBkaWZmaWN1bHR5OiAxLFxuICAgIGJyaWVmOiAnTGluayBlYWNoIGdsb3dpbmcgcHJvbm91biBwaW4gdG8gdGhlIGV4YWN0IHNpbmd1bGFyIG5vdW4gaXQgcmVwbGFjZXMuJyxcbiAgICB0aW1lTGltaXQ6IG51bGwsXG4gICAgc2NyYW1ibGVJbnRlcnZhbDogbnVsbCxcbiAgICBzZW50ZW5jZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMV9zMScsXG4gICAgICAgIHRhZzogJ0NMVUUgQScsXG4gICAgICAgIHRva2VuczogW1xuICAgICAgICAgIHsga2luZDogJ25vdW4nLCBpZDogJ2MxX24xJywgdGV4dDogJ0RldGVjdGl2ZSBOb3JhJywgbnVtYmVyOiAnc2luZ3VsYXInIH0sXG4gICAgICAgICAgeyBraW5kOiAndGV4dCcsIHRleHQ6ICcgaW5zcGVjdGVkICcgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdub3VuJywgaWQ6ICdjMV9uMicsIHRleHQ6ICd0aGUgaXJvbiBsb2NrJywgbnVtYmVyOiAnc2luZ3VsYXInIH0sXG4gICAgICAgICAgeyBraW5kOiAndGV4dCcsIHRleHQ6ICcsIGFuZCAnIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAga2luZDogJ3Byb25vdW4nLFxuICAgICAgICAgICAgaWQ6ICdjMV9wMScsXG4gICAgICAgICAgICB0ZXh0OiAnc2hlJyxcbiAgICAgICAgICAgIG51bWJlcjogJ3Npbmd1bGFyJyxcbiAgICAgICAgICAgIGNvbG9yOiAnY3lhbicsXG4gICAgICAgICAgICB0YXJnZXROb3VuSWQ6ICdjMV9uMScsXG4gICAgICAgICAgICBjbHVlVGlwOiAnXCJzaGVcIiByZWZlcnMgdG8gYSBzaW5ndWxhciBwZXJzb24uJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHsga2luZDogJ3RleHQnLCB0ZXh0OiAnIHNwb3R0ZWQgYSBmcmVzaCBzY3JhdGNoLicgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzFfczInLFxuICAgICAgICB0YWc6ICdDTFVFIEInLFxuICAgICAgICB0b2tlbnM6IFtcbiAgICAgICAgICB7IGtpbmQ6ICdub3VuJywgaWQ6ICdjMV9uMycsIHRleHQ6ICdUaGUgYnJhc3Mga2V5JywgbnVtYmVyOiAnc2luZ3VsYXInIH0sXG4gICAgICAgICAgeyBraW5kOiAndGV4dCcsIHRleHQ6ICcgaGlkIHVuZGVyICcgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdub3VuJywgaWQ6ICdjMV9uNCcsIHRleHQ6ICd0aGUgd2VsY29tZSBtYXQnLCBudW1iZXI6ICdzaW5ndWxhcicgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJywgc28gJyB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGtpbmQ6ICdwcm9ub3VuJyxcbiAgICAgICAgICAgIGlkOiAnYzFfcDInLFxuICAgICAgICAgICAgdGV4dDogJ2l0JyxcbiAgICAgICAgICAgIG51bWJlcjogJ3Npbmd1bGFyJyxcbiAgICAgICAgICAgIGNvbG9yOiAnbWFnZW50YScsXG4gICAgICAgICAgICB0YXJnZXROb3VuSWQ6ICdjMV9uMycsXG4gICAgICAgICAgICBjbHVlVGlwOiAnVGhpbms6IHdoYXQgc3RheWVkIGRyeSB1bmRlcm5lYXRoIHRoZSBtYXQ/JyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHsga2luZDogJ3RleHQnLCB0ZXh0OiAnIHN0YXllZCBkcnkgaW4gdGhlIHJhaW4uJyB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgY29kZTogJ0NBU0UgIzAyJyxcbiAgICB0aXRsZTogJ0Zvb3RwcmludHMgaW4gdGhlIEdyZWVuaG91c2UnLFxuICAgIHNraWxsOiAnU2luZ3VsYXIgdnMuIFBsdXJhbCAodGhleSwgaGUpJyxcbiAgICBkaWZmaWN1bHR5OiAxLFxuICAgIGJyaWVmOiAnTWF0Y2ggcGx1cmFsIHByb25vdW5zIHRvIHBsdXJhbCBub3VucyBhbmQgc2luZ3VsYXIgcHJvbm91bnMgdG8gc2luZ3VsYXIgbm91bnMuJyxcbiAgICB0aW1lTGltaXQ6IG51bGwsXG4gICAgc2NyYW1ibGVJbnRlcnZhbDogbnVsbCxcbiAgICBzZW50ZW5jZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMl9zMScsXG4gICAgICAgIHRhZzogJ0NMVUUgQScsXG4gICAgICAgIHRva2VuczogW1xuICAgICAgICAgIHsga2luZDogJ25vdW4nLCBpZDogJ2MyX24xJywgdGV4dDogJ1RoZSBtdWRkeSBib290cycsIG51bWJlcjogJ3BsdXJhbCcgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJyBzdG9vZCBiZXNpZGUgJyB9LFxuICAgICAgICAgIHsga2luZDogJ25vdW4nLCBpZDogJ2MyX24yJywgdGV4dDogJ3RoZSBnbGFzcyBkb29yJywgbnVtYmVyOiAnc2luZ3VsYXInIH0sXG4gICAgICAgICAgeyBraW5kOiAndGV4dCcsIHRleHQ6ICcsIGFuZCAnIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAga2luZDogJ3Byb25vdW4nLFxuICAgICAgICAgICAgaWQ6ICdjMl9wMScsXG4gICAgICAgICAgICB0ZXh0OiAndGhleScsXG4gICAgICAgICAgICBudW1iZXI6ICdwbHVyYWwnLFxuICAgICAgICAgICAgY29sb3I6ICdsaW1lJyxcbiAgICAgICAgICAgIHRhcmdldE5vdW5JZDogJ2MyX24xJyxcbiAgICAgICAgICAgIGNsdWVUaXA6ICdcInRoZXlcIiBpcyBwbHVyYWwsIHNvIGl0IG11c3QgbWF0Y2ggYSBwbHVyYWwgbm91bi4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAgeyBraW5kOiAndGV4dCcsIHRleHQ6ICcgbGVmdCBwcmludHMgYWNyb3NzIHRoZSB0aWxlLicgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzJfczInLFxuICAgICAgICB0YWc6ICdDTFVFIEInLFxuICAgICAgICB0b2tlbnM6IFtcbiAgICAgICAgICB7IGtpbmQ6ICdub3VuJywgaWQ6ICdjMl9uMycsIHRleHQ6ICdUaGUgZ2FyZGVuZXInLCBudW1iZXI6ICdzaW5ndWxhcicgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJyB0cmltbWVkICcgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdub3VuJywgaWQ6ICdjMl9uNCcsIHRleHQ6ICd0aGUgdGFsbCBmZXJucycsIG51bWJlcjogJ3BsdXJhbCcgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJyBiZWZvcmUgJyB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGtpbmQ6ICdwcm9ub3VuJyxcbiAgICAgICAgICAgIGlkOiAnYzJfcDInLFxuICAgICAgICAgICAgdGV4dDogJ2hlJyxcbiAgICAgICAgICAgIG51bWJlcjogJ3Npbmd1bGFyJyxcbiAgICAgICAgICAgIGNvbG9yOiAnY3lhbicsXG4gICAgICAgICAgICB0YXJnZXROb3VuSWQ6ICdjMl9uMycsXG4gICAgICAgICAgICBjbHVlVGlwOiAnXCJoZVwiIGlzIHNpbmd1bGFyIGFuZCByZWZlcnMgdG8gYSBwZXJzb24uJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHsga2luZDogJ3RleHQnLCB0ZXh0OiAnIGxhdGNoZWQgdGhlIHNpZGUgZ2F0ZS4nIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICBjb2RlOiAnQ0FTRSAjMDMnLFxuICAgIHRpdGxlOiAnVGhlIENsb2NrdG93ZXIgTm90ZScsXG4gICAgc2tpbGw6ICdQb3NzZXNzaXZlIFByb25vdW5zICh0aGVpciwgaXRzLCBoaXMpJyxcbiAgICBkaWZmaWN1bHR5OiAxLFxuICAgIGJyaWVmOiAnVHJhY2UgZWFjaCBwb3NzZXNzaXZlIHByb25vdW4gYmFjayB0byB0aGUgb3duZXIgaXQgYmVsb25ncyB0by4nLFxuICAgIHRpbWVMaW1pdDogbnVsbCxcbiAgICBzY3JhbWJsZUludGVydmFsOiBudWxsLFxuICAgIHNlbnRlbmNlczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2MzX3MxJyxcbiAgICAgICAgdGFnOiAnQ0xVRSBBJyxcbiAgICAgICAgdG9rZW5zOiBbXG4gICAgICAgICAgeyBraW5kOiAnbm91bicsIGlkOiAnYzNfbjEnLCB0ZXh0OiAnVGhlIGJhcm4gb3dscycsIG51bWJlcjogJ3BsdXJhbCcgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJyBwZXJjaGVkIG9uICcgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdub3VuJywgaWQ6ICdjM19uMicsIHRleHQ6ICd0aGUgYmVsbCB0b3dlcicsIG51bWJlcjogJ3Npbmd1bGFyJyB9LFxuICAgICAgICAgIHsga2luZDogJ3RleHQnLCB0ZXh0OiAnIGFuZCBydWZmbGVkICcgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBraW5kOiAncHJvbm91bicsXG4gICAgICAgICAgICBpZDogJ2MzX3AxJyxcbiAgICAgICAgICAgIHRleHQ6ICd0aGVpcicsXG4gICAgICAgICAgICBudW1iZXI6ICdwbHVyYWwnLFxuICAgICAgICAgICAgY29sb3I6ICdnb2xkJyxcbiAgICAgICAgICAgIHRhcmdldE5vdW5JZDogJ2MzX24xJyxcbiAgICAgICAgICAgIGNsdWVUaXA6ICdcInRoZWlyXCIgaXMgcGx1cmFsIFx1MjAxNCB3aG8gaGFzIGZlYXRoZXJzPycsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJyBmZWF0aGVycy4nIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MzX3MyJyxcbiAgICAgICAgdGFnOiAnQ0xVRSBCJyxcbiAgICAgICAgdG9rZW5zOiBbXG4gICAgICAgICAgeyBraW5kOiAnbm91bicsIGlkOiAnYzNfbjMnLCB0ZXh0OiAnVGhlIHBvY2tldCB3YXRjaCcsIG51bWJlcjogJ3Npbmd1bGFyJyB9LFxuICAgICAgICAgIHsga2luZDogJ3RleHQnLCB0ZXh0OiAnIHN0b3BwZWQgYXQgbmluZSBiZWNhdXNlICcgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBraW5kOiAncHJvbm91bicsXG4gICAgICAgICAgICBpZDogJ2MzX3AyJyxcbiAgICAgICAgICAgIHRleHQ6ICdpdHMnLFxuICAgICAgICAgICAgbnVtYmVyOiAnc2luZ3VsYXInLFxuICAgICAgICAgICAgY29sb3I6ICdjeWFuJyxcbiAgICAgICAgICAgIHRhcmdldE5vdW5JZDogJ2MzX24zJyxcbiAgICAgICAgICAgIGNsdWVUaXA6ICdcIml0c1wiIHNob3dzIGJlbG9uZ2luZyBmb3Igb25lIG9iamVjdC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAgeyBraW5kOiAndGV4dCcsIHRleHQ6ICcgYnJhc3MgZ2VhciBzbmFwcGVkLicgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzNfczMnLFxuICAgICAgICB0YWc6ICdDTFVFIEMnLFxuICAgICAgICB0b2tlbnM6IFtcbiAgICAgICAgICB7IGtpbmQ6ICdub3VuJywgaWQ6ICdjM19uNCcsIHRleHQ6ICdJbnNwZWN0b3IgTGVvJywgbnVtYmVyOiAnc2luZ3VsYXInIH0sXG4gICAgICAgICAgeyBraW5kOiAndGV4dCcsIHRleHQ6ICcgZm9sZGVkICcgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdub3VuJywgaWQ6ICdjM19uNScsIHRleHQ6ICd0aGUgY29kZWQgbm90ZScsIG51bWJlcjogJ3Npbmd1bGFyJyB9LFxuICAgICAgICAgIHsga2luZDogJ3RleHQnLCB0ZXh0OiAnIGFuZCBzbGlwcGVkICcgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBraW5kOiAncHJvbm91bicsXG4gICAgICAgICAgICBpZDogJ2MzX3AzJyxcbiAgICAgICAgICAgIHRleHQ6ICdpdCcsXG4gICAgICAgICAgICBudW1iZXI6ICdzaW5ndWxhcicsXG4gICAgICAgICAgICBjb2xvcjogJ21hZ2VudGEnLFxuICAgICAgICAgICAgdGFyZ2V0Tm91bklkOiAnYzNfbjUnLFxuICAgICAgICAgICAgY2x1ZVRpcDogJ1doYXQgZGlkIEluc3BlY3RvciBMZW8gc2xpcCBpbnRvIHRoZSBjb2F0PycsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJyBpbnRvICcgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBraW5kOiAncHJvbm91bicsXG4gICAgICAgICAgICBpZDogJ2MzX3A0JyxcbiAgICAgICAgICAgIHRleHQ6ICdoaXMnLFxuICAgICAgICAgICAgbnVtYmVyOiAnc2luZ3VsYXInLFxuICAgICAgICAgICAgY29sb3I6ICdsaW1lJyxcbiAgICAgICAgICAgIHRhcmdldE5vdW5JZDogJ2MzX240JyxcbiAgICAgICAgICAgIGNsdWVUaXA6ICdXaG9zZSBjb2F0IGlzIGl0PycsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJyBjb2F0LicgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIGNvZGU6ICdDQVNFICMwNCcsXG4gICAgdGl0bGU6ICdUaGUgVHdvIE5vdGVib29rcycsXG4gICAgc2tpbGw6ICdBbWJpZ3VvdXMgUHJvbm91biBSZXBhaXInLFxuICAgIGRpZmZpY3VsdHk6IDIsXG4gICAgYnJpZWY6ICdMaW5rIGNsZWFyIHByb25vdW5zLCB0aGVuIGNsaWNrIHRoZSBwdWxzaW5nIGFtYmVyIHBpbiB0byBmaXggdGhlIGFtYmlndW91cyBjbHVlIScsXG4gICAgdGltZUxpbWl0OiBudWxsLFxuICAgIHNjcmFtYmxlSW50ZXJ2YWw6IG51bGwsXG4gICAgc2VudGVuY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzRfczEnLFxuICAgICAgICB0YWc6ICdDTFVFIEEnLFxuICAgICAgICB0b2tlbnM6IFtcbiAgICAgICAgICB7IGtpbmQ6ICdub3VuJywgaWQ6ICdjNF9uMScsIHRleHQ6ICdUaGUgaGFsbHdheSBsb2NrZXInLCBudW1iZXI6ICdzaW5ndWxhcicgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJyBzdGF5ZWQgamFtbWVkIHVudGlsICcgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBraW5kOiAncHJvbm91bicsXG4gICAgICAgICAgICBpZDogJ2M0X3AxJyxcbiAgICAgICAgICAgIHRleHQ6ICdpdCcsXG4gICAgICAgICAgICBudW1iZXI6ICdzaW5ndWxhcicsXG4gICAgICAgICAgICBjb2xvcjogJ2N5YW4nLFxuICAgICAgICAgICAgdGFyZ2V0Tm91bklkOiAnYzRfbjEnLFxuICAgICAgICAgICAgY2x1ZVRpcDogJ1wiaXRcIiByZWZlcnMgdG8gdGhlIGphbW1lZCBsb2NrZXIuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHsga2luZDogJ3RleHQnLCB0ZXh0OiAnIGNsaWNrZWQgb3BlbiB3aXRoIGEgcG9wLicgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzRfczInLFxuICAgICAgICB0YWc6ICdBTUJJR1VPVVMgQ0xVRScsXG4gICAgICAgIHRva2VuczogW1xuICAgICAgICAgIHsga2luZDogJ25vdW4nLCBpZDogJ2M0X24yJywgdGV4dDogJ01heWEnLCBudW1iZXI6ICdzaW5ndWxhcicgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJyBoYW5kZWQgJyB9LFxuICAgICAgICAgIHsga2luZDogJ25vdW4nLCBpZDogJ2M0X24zJywgdGV4dDogJ0VsZW5hJywgbnVtYmVyOiAnc2luZ3VsYXInIH0sXG4gICAgICAgICAgeyBraW5kOiAndGV4dCcsIHRleHQ6ICcgJyB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGtpbmQ6ICdwcm9ub3VuJyxcbiAgICAgICAgICAgIGlkOiAnYzRfcDInLFxuICAgICAgICAgICAgdGV4dDogJ2hlcicsXG4gICAgICAgICAgICBudW1iZXI6ICdzaW5ndWxhcicsXG4gICAgICAgICAgICBjb2xvcjogJ2dvbGQnLFxuICAgICAgICAgICAgYW1iaWd1b3VzOiB7XG4gICAgICAgICAgICAgIHByb21wdDpcbiAgICAgICAgICAgICAgICAnVHdvIHBlb3BsZSAoXCJNYXlhXCIgYW5kIFwiRWxlbmFcIikgY291bGQgbWF0Y2ggXCJoZXJcIi4gUGljayB0aGUgcmV3cml0ZSB0aGF0IG1ha2VzIG93bmVyc2hpcCBjcnlzdGFsIGNsZWFyOicsXG4gICAgICAgICAgICAgIGNvbXBldGluZ05vdW5JZHM6IFsnYzRfbjInLCAnYzRfbjMnXSxcbiAgICAgICAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgICAgIGlkOiAnYzRfbzEnLFxuICAgICAgICAgICAgICAgICAgdGV4dDogJ01heWEgaGFuZGVkIEVsZW5hIHRoZSBibHVlIG5vdGVib29rIHRoYXQgYmVsb25nZWQgdG8gTWF5YS4nLFxuICAgICAgICAgICAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICAgICAgICAgICAgZmVlZGJhY2s6ICdDYXNlIGNsYXJpZmllZCEgTmFtaW5nIHRoZSBvd25lciByZW1vdmVzIHRoZSBjb25mdXNpb24uJyxcbiAgICAgICAgICAgICAgICAgIHJlcGFpcmVkU2VudGVuY2U6XG4gICAgICAgICAgICAgICAgICAgICdNYXlhIGhhbmRlZCBFbGVuYSB0aGUgYmx1ZSBub3RlYm9vayB0aGF0IGJlbG9uZ2VkIHRvIE1heWEuJyxcbiAgICAgICAgICAgICAgICB9LFxuICAgICAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgICAgIGlkOiAnYzRfbzInLFxuICAgICAgICAgICAgICAgICAgdGV4dDogJ1NoZSBoYW5kZWQgaGVyIHRoZSBub3RlYm9vayBiZWZvcmUgdGhlIGJlbGwgcmFuZy4nLFxuICAgICAgICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgICAgICAgIGZlZWRiYWNrOiAnVHdvIHZhZ3VlIHByb25vdW5zIG1ha2UgdGhlIHNlbnRlbmNlIGV2ZW4gaGFyZGVyIHRvIGZvbGxvdy4nLFxuICAgICAgICAgICAgICAgICAgcmVwYWlyZWRTZW50ZW5jZTogJycsXG4gICAgICAgICAgICAgICAgfSxcbiAgICAgICAgICAgICAgICB7XG4gICAgICAgICAgICAgICAgICBpZDogJ2M0X28zJyxcbiAgICAgICAgICAgICAgICAgIHRleHQ6ICdNYXlhIGhhbmRlZCBFbGVuYSB0aGVpciBub3RlYm9vayBiZWZvcmUgdGhlIGJlbGwgcmFuZy4nLFxuICAgICAgICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgICAgICAgIGZlZWRiYWNrOiAnXCJ0aGVpclwiIGlzIHBsdXJhbCBhbmQgc3RpbGwgZG9lcyBub3QgdGVsbCB1cyB3aG9zZSBub3RlYm9vayBpdCBpcy4nLFxuICAgICAgICAgICAgICAgICAgcmVwYWlyZWRTZW50ZW5jZTogJycsXG4gICAgICAgICAgICAgICAgfSxcbiAgICAgICAgICAgICAgXSxcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJyBub3RlYm9vayBiZWZvcmUgdGhlIGJlbGwgcmFuZy4nIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogNSxcbiAgICBjb2RlOiAnQ0FTRSAjMDUnLFxuICAgIHRpdGxlOiAnVGhlIE11c2V1bSBMYW50ZXJuJyxcbiAgICBza2lsbDogJ1JlbGF0aXZlIFwiV2hvc2VcIiAmIE9iamVjdCBcIlRoZW1cIicsXG4gICAgZGlmZmljdWx0eTogMixcbiAgICBicmllZjogJ0Nvbm5lY3QgXCJ3aG9zZVwiIHRvIHRoZSBwZXJzb24gaXQgZGVzY3JpYmVzLCBhbmQgbGluayBwbHVyYWwgb2JqZWN0IHByb25vdW5zLicsXG4gICAgdGltZUxpbWl0OiBudWxsLFxuICAgIHNjcmFtYmxlSW50ZXJ2YWw6IG51bGwsXG4gICAgc2VudGVuY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzVfczEnLFxuICAgICAgICB0YWc6ICdDTFVFIEEnLFxuICAgICAgICB0b2tlbnM6IFtcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJ1dlIGludGVydmlld2VkICcgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdub3VuJywgaWQ6ICdjNV9uMScsIHRleHQ6ICd0aGUgY3VyYXRvcicsIG51bWJlcjogJ3Npbmd1bGFyJyB9LFxuICAgICAgICAgIHsga2luZDogJ3RleHQnLCB0ZXh0OiAnLCAnIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAga2luZDogJ3Byb25vdW4nLFxuICAgICAgICAgICAgaWQ6ICdjNV9wMScsXG4gICAgICAgICAgICB0ZXh0OiAnd2hvc2UnLFxuICAgICAgICAgICAgbnVtYmVyOiAnc2luZ3VsYXInLFxuICAgICAgICAgICAgY29sb3I6ICdtYWdlbnRhJyxcbiAgICAgICAgICAgIHRhcmdldE5vdW5JZDogJ2M1X24xJyxcbiAgICAgICAgICAgIGNsdWVUaXA6ICdcIndob3NlXCIgbGlua3MgYmFjayB0byB0aGUgb3duZXIgb2YgdGhlIHNpbHZlciBsYW50ZXJuLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJyAnIH0sXG4gICAgICAgICAgeyBraW5kOiAnbm91bicsIGlkOiAnYzVfbjInLCB0ZXh0OiAnc2lsdmVyIGxhbnRlcm4nLCBudW1iZXI6ICdzaW5ndWxhcicgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJyB2YW5pc2hlZCBsYXN0IG5pZ2h0LicgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzVfczInLFxuICAgICAgICB0YWc6ICdDTFVFIEInLFxuICAgICAgICB0b2tlbnM6IFtcbiAgICAgICAgICB7IGtpbmQ6ICdub3VuJywgaWQ6ICdjNV9uMycsIHRleHQ6ICdUaGUgdG91ciBndWlkZXMnLCBudW1iZXI6ICdwbHVyYWwnIH0sXG4gICAgICAgICAgeyBraW5kOiAndGV4dCcsIHRleHQ6ICcgY2hlY2tlZCAnIH0sXG4gICAgICAgICAgeyBraW5kOiAnbm91bicsIGlkOiAnYzVfbjQnLCB0ZXh0OiAndGhlIHZlbHZldCByb3BlcycsIG51bWJlcjogJ3BsdXJhbCcgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJyBhbmQgdGlnaHRlbmVkICcgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBraW5kOiAncHJvbm91bicsXG4gICAgICAgICAgICBpZDogJ2M1X3AyJyxcbiAgICAgICAgICAgIHRleHQ6ICd0aGVtJyxcbiAgICAgICAgICAgIG51bWJlcjogJ3BsdXJhbCcsXG4gICAgICAgICAgICBjb2xvcjogJ2N5YW4nLFxuICAgICAgICAgICAgdGFyZ2V0Tm91bklkOiAnYzVfbjQnLFxuICAgICAgICAgICAgY2x1ZVRpcDogJ1doYXQgZGlkIHRoZSB0b3VyIGd1aWRlcyB0aWdodGVuPycsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJyBiZWZvcmUgb3BlbmluZy4nIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogNixcbiAgICBjb2RlOiAnQ0FTRSAjMDYnLFxuICAgIHRpdGxlOiAnQWxsZXl3YXkgQ2hhc2UnLFxuICAgIHNraWxsOiAnVGltZWQgQ2FzZSArIEFtYmlndW91cyBSZXBhaXInLFxuICAgIGRpZmZpY3VsdHk6IDIsXG4gICAgYnJpZWY6ICdCZWF0IHRoZSBjbG9jayEgTGluayBjbGVhciBjbHVlcyBhbmQgcmVwYWlyIHRoZSBhbWJpZ3VvdXMgd2l0bmVzcyByZXBvcnQuJyxcbiAgICB0aW1lTGltaXQ6IDc1LFxuICAgIHNjcmFtYmxlSW50ZXJ2YWw6IG51bGwsXG4gICAgc2VudGVuY2VzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzZfczEnLFxuICAgICAgICB0YWc6ICdDTFVFIEEnLFxuICAgICAgICB0b2tlbnM6IFtcbiAgICAgICAgICB7IGtpbmQ6ICdub3VuJywgaWQ6ICdjNl9uMScsIHRleHQ6ICdUaGUgYmFrZXJ5IGNyYXRlcycsIG51bWJlcjogJ3BsdXJhbCcgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJyB0aXBwZWQgb3ZlciwgYW5kICcgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBraW5kOiAncHJvbm91bicsXG4gICAgICAgICAgICBpZDogJ2M2X3AxJyxcbiAgICAgICAgICAgIHRleHQ6ICd0aGV5JyxcbiAgICAgICAgICAgIG51bWJlcjogJ3BsdXJhbCcsXG4gICAgICAgICAgICBjb2xvcjogJ2xpbWUnLFxuICAgICAgICAgICAgdGFyZ2V0Tm91bklkOiAnYzZfbjEnLFxuICAgICAgICAgICAgY2x1ZVRpcDogJ1widGhleVwiIG1hdGNoZXMgdGhlIHBsdXJhbCBjcmF0ZXMuJyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHsga2luZDogJ3RleHQnLCB0ZXh0OiAnIHNwaWxsZWQgZmxvdXIgYWNyb3NzICcgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdub3VuJywgaWQ6ICdjNl9uMicsIHRleHQ6ICd0aGUgbmFycm93IGFsbGV5JywgbnVtYmVyOiAnc2luZ3VsYXInIH0sXG4gICAgICAgICAgeyBraW5kOiAndGV4dCcsIHRleHQ6ICcuJyB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjNl9zMicsXG4gICAgICAgIHRhZzogJ0FNQklHVU9VUyBDTFVFJyxcbiAgICAgICAgdG9rZW5zOiBbXG4gICAgICAgICAgeyBraW5kOiAnbm91bicsIGlkOiAnYzZfbjMnLCB0ZXh0OiAnVGhlIGRvZycsIG51bWJlcjogJ3Npbmd1bGFyJyB9LFxuICAgICAgICAgIHsga2luZDogJ3RleHQnLCB0ZXh0OiAnIGNoYXNlZCAnIH0sXG4gICAgICAgICAgeyBraW5kOiAnbm91bicsIGlkOiAnYzZfbjQnLCB0ZXh0OiAndGhlIGNhdCcsIG51bWJlcjogJ3Npbmd1bGFyJyB9LFxuICAgICAgICAgIHsga2luZDogJ3RleHQnLCB0ZXh0OiAnIHVudGlsICcgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBraW5kOiAncHJvbm91bicsXG4gICAgICAgICAgICBpZDogJ2M2X3AyJyxcbiAgICAgICAgICAgIHRleHQ6ICdpdCcsXG4gICAgICAgICAgICBudW1iZXI6ICdzaW5ndWxhcicsXG4gICAgICAgICAgICBjb2xvcjogJ2dvbGQnLFxuICAgICAgICAgICAgYW1iaWd1b3VzOiB7XG4gICAgICAgICAgICAgIHByb21wdDpcbiAgICAgICAgICAgICAgICAnQm90aCBcIlRoZSBkb2dcIiBhbmQgXCJ0aGUgY2F0XCIgY291bGQgYmUgXCJpdFwiLiBDaG9vc2UgdGhlIGNsZWFyZXN0IHJld3JpdGU6JyxcbiAgICAgICAgICAgICAgY29tcGV0aW5nTm91bklkczogWydjNl9uMycsICdjNl9uNCddLFxuICAgICAgICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAgICAgICAge1xuICAgICAgICAgICAgICAgICAgaWQ6ICdjNl9vMScsXG4gICAgICAgICAgICAgICAgICB0ZXh0OiAnSXQgY2hhc2VkIHRoZSBjYXQgdW50aWwgaXQgZ3JldyB0aXJlZC4nLFxuICAgICAgICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgICAgICAgIGZlZWRiYWNrOiAnVXNpbmcgXCJpdFwiIHR3aWNlIG1ha2VzIHRoZSBzZW50ZW5jZSBldmVuIG1vcmUgY29uZnVzaW5nLicsXG4gICAgICAgICAgICAgICAgICByZXBhaXJlZFNlbnRlbmNlOiAnJyxcbiAgICAgICAgICAgICAgICB9LFxuICAgICAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgICAgIGlkOiAnYzZfbzInLFxuICAgICAgICAgICAgICAgICAgdGV4dDogJ1RoZSBkb2cgY2hhc2VkIHRoZSBjYXQgdW50aWwgdGhlIGRvZyBncmV3IHRpcmVkLicsXG4gICAgICAgICAgICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgICAgICAgICAgICBmZWVkYmFjazogJ1NoYXJwIGV5ZSEgUmVwZWF0aW5nIHRoZSBleGFjdCBub3VuIHNvbHZlcyB0aGUgYW1iaWd1aXR5LicsXG4gICAgICAgICAgICAgICAgICByZXBhaXJlZFNlbnRlbmNlOlxuICAgICAgICAgICAgICAgICAgICAnVGhlIGRvZyBjaGFzZWQgdGhlIGNhdCB1bnRpbCB0aGUgZG9nIGdyZXcgdGlyZWQuJyxcbiAgICAgICAgICAgICAgICB9LFxuICAgICAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgICAgIGlkOiAnYzZfbzMnLFxuICAgICAgICAgICAgICAgICAgdGV4dDogJ1RoZSBkb2cgY2hhc2VkIHRoZSBjYXQgdW50aWwgdGhleSBncmV3IHRpcmVkLicsXG4gICAgICAgICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgICAgICAgZmVlZGJhY2s6ICdcInRoZXlcIiBjaGFuZ2VzIHRoZSBtZWFuaW5nIHRvIGJvdGggYW5pbWFscyBpbnN0ZWFkIG9mIG5hbWluZyBvbmUuJyxcbiAgICAgICAgICAgICAgICAgIHJlcGFpcmVkU2VudGVuY2U6ICcnLFxuICAgICAgICAgICAgICAgIH0sXG4gICAgICAgICAgICAgIF0sXG4gICAgICAgICAgICB9LFxuICAgICAgICAgIH0sXG4gICAgICAgICAgeyBraW5kOiAndGV4dCcsIHRleHQ6ICcgZ3JldyB0aXJlZC4nIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2M2X3MzJyxcbiAgICAgICAgdGFnOiAnQ0xVRSBDJyxcbiAgICAgICAgdG9rZW5zOiBbXG4gICAgICAgICAgeyBraW5kOiAnbm91bicsIGlkOiAnYzZfbjUnLCB0ZXh0OiAnT2ZmaWNlciBEaWF6JywgbnVtYmVyOiAnc2luZ3VsYXInIH0sXG4gICAgICAgICAgeyBraW5kOiAndGV4dCcsIHRleHQ6ICcgc2tldGNoZWQgJyB9LFxuICAgICAgICAgIHsga2luZDogJ25vdW4nLCBpZDogJ2M2X242JywgdGV4dDogJ3RoZSBwYXcgcHJpbnRzJywgbnVtYmVyOiAncGx1cmFsJyB9LFxuICAgICAgICAgIHsga2luZDogJ3RleHQnLCB0ZXh0OiAnIGFuZCBsYWJlbGVkICcgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBraW5kOiAncHJvbm91bicsXG4gICAgICAgICAgICBpZDogJ2M2X3AzJyxcbiAgICAgICAgICAgIHRleHQ6ICd0aGVtJyxcbiAgICAgICAgICAgIG51bWJlcjogJ3BsdXJhbCcsXG4gICAgICAgICAgICBjb2xvcjogJ2N5YW4nLFxuICAgICAgICAgICAgdGFyZ2V0Tm91bklkOiAnYzZfbjYnLFxuICAgICAgICAgICAgY2x1ZVRpcDogJ1widGhlbVwiIGlzIHBsdXJhbCBhbmQgcmVmZXJzIHRvIHRoZSBwYXcgcHJpbnRzLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJyByaWdodCBhd2F5LicgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA3LFxuICAgIGNvZGU6ICdDQVNFICMwNycsXG4gICAgdGl0bGU6IFwiVGhlIEJha2VyJ3MgQWxpYmlcIixcbiAgICBza2lsbDogJ1RpbWVkOiBXaG9zZSwgVGhlaXIgJiBJdCcsXG4gICAgZGlmZmljdWx0eTogMixcbiAgICBicmllZjogJ1RocmVlIGZhc3QgY2x1ZXMgb24gdGhlIGJvYXJkIFx1MjAxNCBjaGVjayBzaW5ndWxhciB2cy4gcGx1cmFsIGNhcmVmdWxseSEnLFxuICAgIHRpbWVMaW1pdDogNzUsXG4gICAgc2NyYW1ibGVJbnRlcnZhbDogbnVsbCxcbiAgICBzZW50ZW5jZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjN19zMScsXG4gICAgICAgIHRhZzogJ0NMVUUgQScsXG4gICAgICAgIHRva2VuczogW1xuICAgICAgICAgIHsga2luZDogJ25vdW4nLCBpZDogJ2M3X24xJywgdGV4dDogJ0NoZWYgTGluJywgbnVtYmVyOiAnc2luZ3VsYXInIH0sXG4gICAgICAgICAgeyBraW5kOiAndGV4dCcsIHRleHQ6ICcsICcgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBraW5kOiAncHJvbm91bicsXG4gICAgICAgICAgICBpZDogJ2M3X3AxJyxcbiAgICAgICAgICAgIHRleHQ6ICd3aG9zZScsXG4gICAgICAgICAgICBudW1iZXI6ICdzaW5ndWxhcicsXG4gICAgICAgICAgICBjb2xvcjogJ21hZ2VudGEnLFxuICAgICAgICAgICAgdGFyZ2V0Tm91bklkOiAnYzdfbjEnLFxuICAgICAgICAgICAgY2x1ZVRpcDogJ1dobyBvd25zIHRoZSBjaW5uYW1vbi1zY2VudGVkIGFwcm9uPycsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJyBhcHJvbiBzbWVsbGVkIG9mIGNpbm5hbW9uLCB1bmxvY2tlZCAnIH0sXG4gICAgICAgICAgeyBraW5kOiAnbm91bicsIGlkOiAnYzdfbjInLCB0ZXh0OiAndGhlIGJhY2sga2l0Y2hlbicsIG51bWJlcjogJ3Npbmd1bGFyJyB9LFxuICAgICAgICAgIHsga2luZDogJ3RleHQnLCB0ZXh0OiAnLicgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzdfczInLFxuICAgICAgICB0YWc6ICdDTFVFIEInLFxuICAgICAgICB0b2tlbnM6IFtcbiAgICAgICAgICB7IGtpbmQ6ICdub3VuJywgaWQ6ICdjN19uMycsIHRleHQ6ICdUaGUgd2FybSBvdmVucycsIG51bWJlcjogJ3BsdXJhbCcgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJyBodW1tZWQgc29mdGx5IHdoaWxlICcgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBraW5kOiAncHJvbm91bicsXG4gICAgICAgICAgICBpZDogJ2M3X3AyJyxcbiAgICAgICAgICAgIHRleHQ6ICd0aGVpcicsXG4gICAgICAgICAgICBudW1iZXI6ICdwbHVyYWwnLFxuICAgICAgICAgICAgY29sb3I6ICdsaW1lJyxcbiAgICAgICAgICAgIHRhcmdldE5vdW5JZDogJ2M3X24zJyxcbiAgICAgICAgICAgIGNsdWVUaXA6ICdcInRoZWlyXCIgbWF0Y2hlcyB0aGUgcGx1cmFsIG92ZW5zLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJyB0aW1lcnMgdGlja2VkIGRvd24uJyB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjN19zMycsXG4gICAgICAgIHRhZzogJ0NMVUUgQycsXG4gICAgICAgIHRva2VuczogW1xuICAgICAgICAgIHsga2luZDogJ25vdW4nLCBpZDogJ2M3X240JywgdGV4dDogJ1RoZSByZWNpcGUgY2FyZCcsIG51bWJlcjogJ3Npbmd1bGFyJyB9LFxuICAgICAgICAgIHsga2luZDogJ3RleHQnLCB0ZXh0OiAnIGZsdXR0ZXJlZCBiZWhpbmQgJyB9LFxuICAgICAgICAgIHsga2luZDogJ25vdW4nLCBpZDogJ2M3X241JywgdGV4dDogJ3RoZSBmbG91ciBiaW4nLCBudW1iZXI6ICdzaW5ndWxhcicgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJywgd2hlcmUgJyB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGtpbmQ6ICdwcm9ub3VuJyxcbiAgICAgICAgICAgIGlkOiAnYzdfcDMnLFxuICAgICAgICAgICAgdGV4dDogJ2l0JyxcbiAgICAgICAgICAgIG51bWJlcjogJ3Npbmd1bGFyJyxcbiAgICAgICAgICAgIGNvbG9yOiAnY3lhbicsXG4gICAgICAgICAgICB0YXJnZXROb3VuSWQ6ICdjN19uNCcsXG4gICAgICAgICAgICBjbHVlVGlwOiAnV2hhdCBzdGF5ZWQgaGlkZGVuIGJlaGluZCB0aGUgZmxvdXIgYmluPycsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJyBzdGF5ZWQgaGlkZGVuLicgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA4LFxuICAgIGNvZGU6ICdDQVNFICMwOCcsXG4gICAgdGl0bGU6ICdUaGUgVHJhaW4gVGlja2V0IE1peC1VcCcsXG4gICAgc2tpbGw6ICdUaW1lZCArIFNoaWZ0aW5nIEV2aWRlbmNlIENhcmRzJyxcbiAgICBkaWZmaWN1bHR5OiAzLFxuICAgIGJyaWVmOiAnV2F0Y2ggb3V0ISBDYXNlIGNhcmRzIHNodWZmbGUgcGVyaW9kaWNhbGx5IFx1MjAxNCBsb2NrIHlvdXIgbGlua3MgYW5kIHJlcGFpciB0aGUgYW1iaWd1aXR5LicsXG4gICAgdGltZUxpbWl0OiA4MCxcbiAgICBzY3JhbWJsZUludGVydmFsOiAyMCxcbiAgICBzZW50ZW5jZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjOF9zMScsXG4gICAgICAgIHRhZzogJ0NMVUUgQScsXG4gICAgICAgIHRva2VuczogW1xuICAgICAgICAgIHsga2luZDogJ25vdW4nLCBpZDogJ2M4X24xJywgdGV4dDogJ1RoZSBicmFzcyB3aGlzdGxlcycsIG51bWJlcjogJ3BsdXJhbCcgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJyBnbGVhbWVkIG9uICcgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdub3VuJywgaWQ6ICdjOF9uMicsIHRleHQ6ICd0aGUgd29vZGVuIHJhY2snLCBudW1iZXI6ICdzaW5ndWxhcicgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJywgYW5kICcgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBraW5kOiAncHJvbm91bicsXG4gICAgICAgICAgICBpZDogJ2M4X3AxJyxcbiAgICAgICAgICAgIHRleHQ6ICd0aGV5JyxcbiAgICAgICAgICAgIG51bWJlcjogJ3BsdXJhbCcsXG4gICAgICAgICAgICBjb2xvcjogJ2N5YW4nLFxuICAgICAgICAgICAgdGFyZ2V0Tm91bklkOiAnYzhfbjEnLFxuICAgICAgICAgICAgY2x1ZVRpcDogJ1widGhleVwiIGlzIHBsdXJhbCBcdTIwMTQgbWF0Y2ggdGhlIHdoaXN0bGVzLicsXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJyBiZWxvbmdlZCB0byB0aGUgY29uZHVjdG9ycy4nIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2M4X3MyJyxcbiAgICAgICAgdGFnOiAnQU1CSUdVT1VTIENMVUUnLFxuICAgICAgICB0b2tlbnM6IFtcbiAgICAgICAgICB7IGtpbmQ6ICdub3VuJywgaWQ6ICdjOF9uMycsIHRleHQ6ICdDb2FjaCBSaXZlcmEnLCBudW1iZXI6ICdzaW5ndWxhcicgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJyB0b2xkICcgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdub3VuJywgaWQ6ICdjOF9uNCcsIHRleHQ6ICdTYW0nLCBudW1iZXI6ICdzaW5ndWxhcicgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJyB0aGF0ICcgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBraW5kOiAncHJvbm91bicsXG4gICAgICAgICAgICBpZDogJ2M4X3AyJyxcbiAgICAgICAgICAgIHRleHQ6ICdoZScsXG4gICAgICAgICAgICBudW1iZXI6ICdzaW5ndWxhcicsXG4gICAgICAgICAgICBjb2xvcjogJ2dvbGQnLFxuICAgICAgICAgICAgYW1iaWd1b3VzOiB7XG4gICAgICAgICAgICAgIHByb21wdDpcbiAgICAgICAgICAgICAgICAnV2hvIGZvcmdvdCB0aGUgdGlja2V0IFx1MjAxNCBDb2FjaCBSaXZlcmEgb3IgU2FtPyBQaWNrIHRoZSBjbGVhciByZXdyaXRlOicsXG4gICAgICAgICAgICAgIGNvbXBldGluZ05vdW5JZHM6IFsnYzhfbjMnLCAnYzhfbjQnXSxcbiAgICAgICAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgICAgIGlkOiAnYzhfbzEnLFxuICAgICAgICAgICAgICAgICAgdGV4dDogJ0hlIHRvbGQgU2FtIHRoYXQgaGUgZm9yZ290IHRoZSB0cmFpbiB0aWNrZXQuJyxcbiAgICAgICAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICAgICAgICBmZWVkYmFjazogJ1R3byBcImhlXCIgcHJvbm91bnMgbGVhdmUgdGhlIHJlYWRlciBldmVuIG1vcmUgcHV6emxlZC4nLFxuICAgICAgICAgICAgICAgICAgcmVwYWlyZWRTZW50ZW5jZTogJycsXG4gICAgICAgICAgICAgICAgfSxcbiAgICAgICAgICAgICAgICB7XG4gICAgICAgICAgICAgICAgICBpZDogJ2M4X28yJyxcbiAgICAgICAgICAgICAgICAgIHRleHQ6ICdDb2FjaCBSaXZlcmEgdG9sZCBTYW0gdGhhdCBpdCBmb3Jnb3QgdGhlIHRyYWluIHRpY2tldC4nLFxuICAgICAgICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgICAgICAgIGZlZWRiYWNrOiAnXCJpdFwiIGlzIGZvciBvYmplY3RzLCBub3QgcGVvcGxlLicsXG4gICAgICAgICAgICAgICAgICByZXBhaXJlZFNlbnRlbmNlOiAnJyxcbiAgICAgICAgICAgICAgICB9LFxuICAgICAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgICAgIGlkOiAnYzhfbzMnLFxuICAgICAgICAgICAgICAgICAgdGV4dDogJ0NvYWNoIFJpdmVyYSByZW1pbmRlZCBTYW0gdGhhdCBTYW0gaGFkIGZvcmdvdHRlbiB0aGUgdHJhaW4gdGlja2V0LicsXG4gICAgICAgICAgICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgICAgICAgICAgICBmZWVkYmFjazogJ0NyeXN0YWwgY2xlYXIhIE5hbWluZyBTYW0gcmVtb3ZlcyBhbGwgZG91YnQuJyxcbiAgICAgICAgICAgICAgICAgIHJlcGFpcmVkU2VudGVuY2U6XG4gICAgICAgICAgICAgICAgICAgICdDb2FjaCBSaXZlcmEgcmVtaW5kZWQgU2FtIHRoYXQgU2FtIGhhZCBmb3Jnb3R0ZW4gdGhlIHRyYWluIHRpY2tldC4nLFxuICAgICAgICAgICAgICAgIH0sXG4gICAgICAgICAgICAgIF0sXG4gICAgICAgICAgICB9LFxuICAgICAgICAgIH0sXG4gICAgICAgICAgeyBraW5kOiAndGV4dCcsIHRleHQ6ICcgZm9yZ290IHRoZSB0cmFpbiB0aWNrZXQuJyB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjOF9zMycsXG4gICAgICAgIHRhZzogJ0NMVUUgQycsXG4gICAgICAgIHRva2VuczogW1xuICAgICAgICAgIHsga2luZDogJ25vdW4nLCBpZDogJ2M4X241JywgdGV4dDogJ1RoZSBzdGF0aW9uIGJlbGwnLCBudW1iZXI6ICdzaW5ndWxhcicgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJyByYW5nIHR3aWNlIGJlZm9yZSAnIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAga2luZDogJ3Byb25vdW4nLFxuICAgICAgICAgICAgaWQ6ICdjOF9wMycsXG4gICAgICAgICAgICB0ZXh0OiAnaXRzJyxcbiAgICAgICAgICAgIG51bWJlcjogJ3Npbmd1bGFyJyxcbiAgICAgICAgICAgIGNvbG9yOiAnbWFnZW50YScsXG4gICAgICAgICAgICB0YXJnZXROb3VuSWQ6ICdjOF9uNScsXG4gICAgICAgICAgICBjbHVlVGlwOiAnV2hvc2UgZWNobyBmYWRlZCBkb3duIHRoZSB0cmFjaz8nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAgeyBraW5kOiAndGV4dCcsIHRleHQ6ICcgZWNobyBmYWRlZCBkb3duICcgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdub3VuJywgaWQ6ICdjOF9uNicsIHRleHQ6ICd0aGUgcmFpbCB0cmFjaycsIG51bWJlcjogJ3Npbmd1bGFyJyB9LFxuICAgICAgICAgIHsga2luZDogJ3RleHQnLCB0ZXh0OiAnLicgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA5LFxuICAgIGNvZGU6ICdDQVNFICMwOScsXG4gICAgdGl0bGU6ICdUaGUgTWlkbmlnaHQgT2JzZXJ2YXRvcnknLFxuICAgIHNraWxsOiAnRG91YmxlIEFtYmlndWl0eSBSZXBhaXInLFxuICAgIGRpZmZpY3VsdHk6IDMsXG4gICAgYnJpZWY6ICdUd28gY29tcGV0aW5nLW5vdW4gY2x1ZXMgYXJlIGhpZGluZyBpbiB0aGlzIG9ic2VydmF0b3J5IGxvZyBcdTIwMTQgdW50YW5nbGUgdGhlbSBib3RoIScsXG4gICAgdGltZUxpbWl0OiA5MCxcbiAgICBzY3JhbWJsZUludGVydmFsOiAyMixcbiAgICBzZW50ZW5jZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjOV9zMScsXG4gICAgICAgIHRhZzogJ0NMVUUgQScsXG4gICAgICAgIHRva2VuczogW1xuICAgICAgICAgIHsga2luZDogJ3RleHQnLCB0ZXh0OiAnV2UgdGhhbmtlZCAnIH0sXG4gICAgICAgICAgeyBraW5kOiAnbm91bicsIGlkOiAnYzlfbjEnLCB0ZXh0OiAndGhlIGFzdHJvbm9tZXInLCBudW1iZXI6ICdzaW5ndWxhcicgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJywgJyB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGtpbmQ6ICdwcm9ub3VuJyxcbiAgICAgICAgICAgIGlkOiAnYzlfcDEnLFxuICAgICAgICAgICAgdGV4dDogJ3dob3NlJyxcbiAgICAgICAgICAgIG51bWJlcjogJ3Npbmd1bGFyJyxcbiAgICAgICAgICAgIGNvbG9yOiAnY3lhbicsXG4gICAgICAgICAgICB0YXJnZXROb3VuSWQ6ICdjOV9uMScsXG4gICAgICAgICAgICBjbHVlVGlwOiAnXCJ3aG9zZVwiIHBvaW50cyBiYWNrIHRvIHRoZSBvd25lciBvZiB0aGUgc3RhciBjaGFydC4nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAgeyBraW5kOiAndGV4dCcsIHRleHQ6ICcgJyB9LFxuICAgICAgICAgIHsga2luZDogJ25vdW4nLCBpZDogJ2M5X24yJywgdGV4dDogJ3N0YXIgY2hhcnQnLCBudW1iZXI6ICdzaW5ndWxhcicgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJyBjcmFja2VkIHRoZSByaWRkbGUuJyB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjOV9zMicsXG4gICAgICAgIHRhZzogJ0FNQklHVU9VUyBDTFVFJyxcbiAgICAgICAgdG9rZW5zOiBbXG4gICAgICAgICAgeyBraW5kOiAnbm91bicsIGlkOiAnYzlfbjMnLCB0ZXh0OiAnVGhlIGRldGVjdGl2ZXMnLCBudW1iZXI6ICdwbHVyYWwnIH0sXG4gICAgICAgICAgeyBraW5kOiAndGV4dCcsIHRleHQ6ICcgcXVlc3Rpb25lZCAnIH0sXG4gICAgICAgICAgeyBraW5kOiAnbm91bicsIGlkOiAnYzlfbjQnLCB0ZXh0OiAndGhlIHdpdG5lc3NlcycsIG51bWJlcjogJ3BsdXJhbCcgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJyBhZnRlciAnIH0sXG4gICAgICAgICAge1xuICAgICAgICAgICAga2luZDogJ3Byb25vdW4nLFxuICAgICAgICAgICAgaWQ6ICdjOV9wMicsXG4gICAgICAgICAgICB0ZXh0OiAndGhleScsXG4gICAgICAgICAgICBudW1iZXI6ICdwbHVyYWwnLFxuICAgICAgICAgICAgY29sb3I6ICdnb2xkJyxcbiAgICAgICAgICAgIGFtYmlndW91czoge1xuICAgICAgICAgICAgICBwcm9tcHQ6XG4gICAgICAgICAgICAgICAgJ0JvdGggXCJUaGUgZGV0ZWN0aXZlc1wiIGFuZCBcInRoZSB3aXRuZXNzZXNcIiBhcmUgcGx1cmFsLiBXaG8gYXJyaXZlZD8gQ2hvb3NlIHRoZSBjbGVhciByZXdyaXRlOicsXG4gICAgICAgICAgICAgIGNvbXBldGluZ05vdW5JZHM6IFsnYzlfbjMnLCAnYzlfbjQnXSxcbiAgICAgICAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgICAgIGlkOiAnYzlfbzEnLFxuICAgICAgICAgICAgICAgICAgdGV4dDogJ0FmdGVyIHRoZSB3aXRuZXNzZXMgYXJyaXZlZCwgdGhlIGRldGVjdGl2ZXMgcXVlc3Rpb25lZCB0aGVtLicsXG4gICAgICAgICAgICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgICAgICAgICAgICBmZWVkYmFjazogJ1Nwb3Qgb24hIFJlb3JkZXJpbmcgdGhlIGNsYXVzZSBtYWtlcyBpdCBjbGVhciB3aG8gYXJyaXZlZC4nLFxuICAgICAgICAgICAgICAgICAgcmVwYWlyZWRTZW50ZW5jZTpcbiAgICAgICAgICAgICAgICAgICAgJ0FmdGVyIHRoZSB3aXRuZXNzZXMgYXJyaXZlZCwgdGhlIGRldGVjdGl2ZXMgcXVlc3Rpb25lZCB0aGVtLicsXG4gICAgICAgICAgICAgICAgfSxcbiAgICAgICAgICAgICAgICB7XG4gICAgICAgICAgICAgICAgICBpZDogJ2M5X28yJyxcbiAgICAgICAgICAgICAgICAgIHRleHQ6ICdUaGV5IHF1ZXN0aW9uZWQgdGhlIHdpdG5lc3NlcyBhZnRlciB0aGV5IGFycml2ZWQuJyxcbiAgICAgICAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICAgICAgICBmZWVkYmFjazogJ1R3byBcInRoZXlcIiBwcm9ub3VucyBtYWtlIGJvdGggZ3JvdXBzIHVuY2xlYXIuJyxcbiAgICAgICAgICAgICAgICAgIHJlcGFpcmVkU2VudGVuY2U6ICcnLFxuICAgICAgICAgICAgICAgIH0sXG4gICAgICAgICAgICAgICAge1xuICAgICAgICAgICAgICAgICAgaWQ6ICdjOV9vMycsXG4gICAgICAgICAgICAgICAgICB0ZXh0OiAnVGhlIGRldGVjdGl2ZXMgcXVlc3Rpb25lZCB0aGUgd2l0bmVzc2VzIGFmdGVyIGl0IGFycml2ZWQuJyxcbiAgICAgICAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICAgICAgICBmZWVkYmFjazogJ1wiaXRcIiBpcyBzaW5ndWxhciBhbmQgY2Fubm90IHJlZmVyIHRvIHBlb3BsZS4nLFxuICAgICAgICAgICAgICAgICAgcmVwYWlyZWRTZW50ZW5jZTogJycsXG4gICAgICAgICAgICAgICAgfSxcbiAgICAgICAgICAgICAgXSxcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJyBhcnJpdmVkLicgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzlfczMnLFxuICAgICAgICB0YWc6ICdBTUJJR1VPVVMgQ0xVRScsXG4gICAgICAgIHRva2VuczogW1xuICAgICAgICAgIHsga2luZDogJ3RleHQnLCB0ZXh0OiAnUHJpeWEgc2V0ICcgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdub3VuJywgaWQ6ICdjOV9uNScsIHRleHQ6ICd0aGUgdGVsZXNjb3BlJywgbnVtYmVyOiAnc2luZ3VsYXInIH0sXG4gICAgICAgICAgeyBraW5kOiAndGV4dCcsIHRleHQ6ICcgb24gJyB9LFxuICAgICAgICAgIHsga2luZDogJ25vdW4nLCBpZDogJ2M5X242JywgdGV4dDogJ3RoZSBmb2xkaW5nIHRhYmxlJywgbnVtYmVyOiAnc2luZ3VsYXInIH0sXG4gICAgICAgICAgeyBraW5kOiAndGV4dCcsIHRleHQ6ICcgYmVmb3JlICcgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBraW5kOiAncHJvbm91bicsXG4gICAgICAgICAgICBpZDogJ2M5X3AzJyxcbiAgICAgICAgICAgIHRleHQ6ICdpdCcsXG4gICAgICAgICAgICBudW1iZXI6ICdzaW5ndWxhcicsXG4gICAgICAgICAgICBjb2xvcjogJ2dvbGQnLFxuICAgICAgICAgICAgYW1iaWd1b3VzOiB7XG4gICAgICAgICAgICAgIHByb21wdDpcbiAgICAgICAgICAgICAgICAnV2hpY2ggb2JqZWN0IHdvYmJsZWQgXHUyMDE0IFwidGhlIHRlbGVzY29wZVwiIG9yIFwidGhlIGZvbGRpbmcgdGFibGVcIj8gUGljayB0aGUgY2xlYXJlc3QgZml4OicsXG4gICAgICAgICAgICAgIGNvbXBldGluZ05vdW5JZHM6IFsnYzlfbjUnLCAnYzlfbjYnXSxcbiAgICAgICAgICAgICAgb3B0aW9uczogW1xuICAgICAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgICAgIGlkOiAnYzlfbzEnLFxuICAgICAgICAgICAgICAgICAgdGV4dDogJ1ByaXlhIHNldCBpdCBvbiB0aGUgZm9sZGluZyB0YWJsZSBiZWZvcmUgaXQgd29iYmxlZC4nLFxuICAgICAgICAgICAgICAgICAgaXNDb3JyZWN0OiBmYWxzZSxcbiAgICAgICAgICAgICAgICAgIGZlZWRiYWNrOiAnUmVwbGFjaW5nIFwidGVsZXNjb3BlXCIgd2l0aCBcIml0XCIgYWRkcyBtb3JlIGNvbmZ1c2lvbi4nLFxuICAgICAgICAgICAgICAgICAgcmVwYWlyZWRTZW50ZW5jZTogJycsXG4gICAgICAgICAgICAgICAgfSxcbiAgICAgICAgICAgICAgICB7XG4gICAgICAgICAgICAgICAgICBpZDogJ2M5X28yJyxcbiAgICAgICAgICAgICAgICAgIHRleHQ6ICdQcml5YSBzZXQgdGhlIHRlbGVzY29wZSBvbiB0aGUgZm9sZGluZyB0YWJsZSwgYW5kIHRoZSB0YWJsZSB3b2JibGVkLicsXG4gICAgICAgICAgICAgICAgICBpc0NvcnJlY3Q6IHRydWUsXG4gICAgICAgICAgICAgICAgICBmZWVkYmFjazogJ05pY2VseSByZXBhaXJlZCEgTm93IHRoZSByZWFkZXIga25vd3MgdGhlIHRhYmxlIHdvYmJsZWQuJyxcbiAgICAgICAgICAgICAgICAgIHJlcGFpcmVkU2VudGVuY2U6XG4gICAgICAgICAgICAgICAgICAgICdQcml5YSBzZXQgdGhlIHRlbGVzY29wZSBvbiB0aGUgZm9sZGluZyB0YWJsZSwgYW5kIHRoZSB0YWJsZSB3b2JibGVkLicsXG4gICAgICAgICAgICAgICAgfSxcbiAgICAgICAgICAgICAgICB7XG4gICAgICAgICAgICAgICAgICBpZDogJ2M5X28zJyxcbiAgICAgICAgICAgICAgICAgIHRleHQ6ICdQcml5YSBzZXQgdGhlIHRlbGVzY29wZSBvbiB0aGUgZm9sZGluZyB0YWJsZSBiZWZvcmUgdGhleSB3b2JibGVkLicsXG4gICAgICAgICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgICAgICAgZmVlZGJhY2s6ICdcInRoZXlcIiBpcyBwbHVyYWwgYW5kIHN0aWxsIGRvZXMgbm90IG5hbWUgd2hpY2ggb2JqZWN0IHdvYmJsZWQuJyxcbiAgICAgICAgICAgICAgICAgIHJlcGFpcmVkU2VudGVuY2U6ICcnLFxuICAgICAgICAgICAgICAgIH0sXG4gICAgICAgICAgICAgIF0sXG4gICAgICAgICAgICB9LFxuICAgICAgICAgIH0sXG4gICAgICAgICAgeyBraW5kOiAndGV4dCcsIHRleHQ6ICcgd29iYmxlZC4nIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogMTAsXG4gICAgY29kZTogJ0NBU0UgIzEwJyxcbiAgICB0aXRsZTogJ1RoZSBHcmFuZCBDYXNlYm9vayBGaW5hbGUnLFxuICAgIHNraWxsOiAnTWFzdGVyIERldGVjdGl2ZSBDaGFsbGVuZ2UnLFxuICAgIGRpZmZpY3VsdHk6IDMsXG4gICAgYnJpZWY6ICdGaW5hbCBib2FyZCEgTGluayBtdWx0aS1wcm9ub3VuIGNsdWVzIGFuZCByZXBhaXIgdHdvIHRyaWNreSBhbWJpZ3VpdGllcyBiZWZvcmUgdGltZSBleHBpcmVzLicsXG4gICAgdGltZUxpbWl0OiA5NSxcbiAgICBzY3JhbWJsZUludGVydmFsOiAxOCxcbiAgICBzZW50ZW5jZXM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjMTBfczEnLFxuICAgICAgICB0YWc6ICdDTFVFIEEnLFxuICAgICAgICB0b2tlbnM6IFtcbiAgICAgICAgICB7IGtpbmQ6ICdub3VuJywgaWQ6ICdjMTBfbjEnLCB0ZXh0OiAnVGhlIG11c2V1bSBndWFyZHMnLCBudW1iZXI6ICdwbHVyYWwnIH0sXG4gICAgICAgICAgeyBraW5kOiAndGV4dCcsIHRleHQ6ICcsICcgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBraW5kOiAncHJvbm91bicsXG4gICAgICAgICAgICBpZDogJ2MxMF9wMScsXG4gICAgICAgICAgICB0ZXh0OiAnd2hvc2UnLFxuICAgICAgICAgICAgbnVtYmVyOiAncGx1cmFsJyxcbiAgICAgICAgICAgIGNvbG9yOiAnbWFnZW50YScsXG4gICAgICAgICAgICB0YXJnZXROb3VuSWQ6ICdjMTBfbjEnLFxuICAgICAgICAgICAgY2x1ZVRpcDogJ1dobyBjYXJyaWVkIHRoZSBzd2VlcGluZyBmbGFzaGxpZ2h0cz8nLFxuICAgICAgICAgIH0sXG4gICAgICAgICAgeyBraW5kOiAndGV4dCcsIHRleHQ6ICcgZmxhc2hsaWdodHMgc3dlcHQgdGhlIGhhbGwsIHNwb3R0ZWQgJyB9LFxuICAgICAgICAgIHsga2luZDogJ25vdW4nLCBpZDogJ2MxMF9uMicsIHRleHQ6ICd0aGUgdmVsdmV0IGNhc2UnLCBudW1iZXI6ICdzaW5ndWxhcicgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJyBhbmQgb3BlbmVkICcgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBraW5kOiAncHJvbm91bicsXG4gICAgICAgICAgICBpZDogJ2MxMF9wMicsXG4gICAgICAgICAgICB0ZXh0OiAnaXQnLFxuICAgICAgICAgICAgbnVtYmVyOiAnc2luZ3VsYXInLFxuICAgICAgICAgICAgY29sb3I6ICdjeWFuJyxcbiAgICAgICAgICAgIHRhcmdldE5vdW5JZDogJ2MxMF9uMicsXG4gICAgICAgICAgICBjbHVlVGlwOiAnV2hhdCBzaW5nbGUgb2JqZWN0IGRpZCB0aGUgZ3VhcmRzIG9wZW4/JyxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHsga2luZDogJ3RleHQnLCB0ZXh0OiAnLicgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnYzEwX3MyJyxcbiAgICAgICAgdGFnOiAnQU1CSUdVT1VTIENMVUUnLFxuICAgICAgICB0b2tlbnM6IFtcbiAgICAgICAgICB7IGtpbmQ6ICdub3VuJywgaWQ6ICdjMTBfbjMnLCB0ZXh0OiAnRGV2b24nLCBudW1iZXI6ICdzaW5ndWxhcicgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJyB3YXZlZCB0byAnIH0sXG4gICAgICAgICAgeyBraW5kOiAnbm91bicsIGlkOiAnYzEwX240JywgdGV4dDogJ01hcmN1cycsIG51bWJlcjogJ3Npbmd1bGFyJyB9LFxuICAgICAgICAgIHsga2luZDogJ3RleHQnLCB0ZXh0OiAnIHdoZW4gJyB9LFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGtpbmQ6ICdwcm9ub3VuJyxcbiAgICAgICAgICAgIGlkOiAnYzEwX3AzJyxcbiAgICAgICAgICAgIHRleHQ6ICdoZScsXG4gICAgICAgICAgICBudW1iZXI6ICdzaW5ndWxhcicsXG4gICAgICAgICAgICBjb2xvcjogJ2dvbGQnLFxuICAgICAgICAgICAgYW1iaWd1b3VzOiB7XG4gICAgICAgICAgICAgIHByb21wdDpcbiAgICAgICAgICAgICAgICAnV2hvIHN0ZXBwZWQgb2ZmIHRoZSBmZXJyeSBcdTIwMTQgRGV2b24gb3IgTWFyY3VzPyBDaG9vc2UgdGhlIGNsZWFyZXN0IHJld3JpdGU6JyxcbiAgICAgICAgICAgICAgY29tcGV0aW5nTm91bklkczogWydjMTBfbjMnLCAnYzEwX240J10sXG4gICAgICAgICAgICAgIG9wdGlvbnM6IFtcbiAgICAgICAgICAgICAgICB7XG4gICAgICAgICAgICAgICAgICBpZDogJ2MxMF9vMScsXG4gICAgICAgICAgICAgICAgICB0ZXh0OiAnRGV2b24gd2F2ZWQgYXMgTWFyY3VzIHN0ZXBwZWQgb2ZmIHRoZSBmZXJyeS4nLFxuICAgICAgICAgICAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICAgICAgICAgICAgZmVlZGJhY2s6ICdNYXN0ZXJmdWwgZWRpdCEgTm93IHdlIGtub3cgTWFyY3VzIHN0ZXBwZWQgb2ZmIHRoZSBmZXJyeS4nLFxuICAgICAgICAgICAgICAgICAgcmVwYWlyZWRTZW50ZW5jZTogJ0Rldm9uIHdhdmVkIGFzIE1hcmN1cyBzdGVwcGVkIG9mZiB0aGUgZmVycnkuJyxcbiAgICAgICAgICAgICAgICB9LFxuICAgICAgICAgICAgICAgIHtcbiAgICAgICAgICAgICAgICAgIGlkOiAnYzEwX28yJyxcbiAgICAgICAgICAgICAgICAgIHRleHQ6ICdIZSB3YXZlZCB0byBNYXJjdXMgd2hlbiBoZSBzdGVwcGVkIG9mZiB0aGUgZmVycnkuJyxcbiAgICAgICAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICAgICAgICBmZWVkYmFjazogJ1R3byBcImhlXCIgcHJvbm91bnMgbGVhdmUgdGhlIHNlbnRlbmNlIHVuY2xlYXIuJyxcbiAgICAgICAgICAgICAgICAgIHJlcGFpcmVkU2VudGVuY2U6ICcnLFxuICAgICAgICAgICAgICAgIH0sXG4gICAgICAgICAgICAgICAge1xuICAgICAgICAgICAgICAgICAgaWQ6ICdjMTBfbzMnLFxuICAgICAgICAgICAgICAgICAgdGV4dDogJ0Rldm9uIHdhdmVkIHRvIE1hcmN1cyB3aGVuIHRoZXkgc3RlcHBlZCBvZmYgdGhlIGZlcnJ5LicsXG4gICAgICAgICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgICAgICAgZmVlZGJhY2s6ICdcInRoZXlcIiBjaGFuZ2VzIHRoZSBtZWFuaW5nIHRvIGJvdGggcGVvcGxlLicsXG4gICAgICAgICAgICAgICAgICByZXBhaXJlZFNlbnRlbmNlOiAnJyxcbiAgICAgICAgICAgICAgICB9LFxuICAgICAgICAgICAgICBdLFxuICAgICAgICAgICAgfSxcbiAgICAgICAgICB9LFxuICAgICAgICAgIHsga2luZDogJ3RleHQnLCB0ZXh0OiAnIHN0ZXBwZWQgb2ZmIHRoZSBmZXJyeS4nIH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2MxMF9zMycsXG4gICAgICAgIHRhZzogJ0FNQklHVU9VUyBDTFVFJyxcbiAgICAgICAgdG9rZW5zOiBbXG4gICAgICAgICAgeyBraW5kOiAnbm91bicsIGlkOiAnYzEwX241JywgdGV4dDogJ1RoZSBicmFzcyBjb21wYXNzJywgbnVtYmVyOiAnc2luZ3VsYXInIH0sXG4gICAgICAgICAgeyBraW5kOiAndGV4dCcsIHRleHQ6ICcgYnVtcGVkICcgfSxcbiAgICAgICAgICB7IGtpbmQ6ICdub3VuJywgaWQ6ICdjMTBfbjYnLCB0ZXh0OiAndGhlIGdsYXNzIGphcicsIG51bWJlcjogJ3Npbmd1bGFyJyB9LFxuICAgICAgICAgIHsga2luZDogJ3RleHQnLCB0ZXh0OiAnIHVudGlsICcgfSxcbiAgICAgICAgICB7XG4gICAgICAgICAgICBraW5kOiAncHJvbm91bicsXG4gICAgICAgICAgICBpZDogJ2MxMF9wNCcsXG4gICAgICAgICAgICB0ZXh0OiAnaXQnLFxuICAgICAgICAgICAgbnVtYmVyOiAnc2luZ3VsYXInLFxuICAgICAgICAgICAgY29sb3I6ICdnb2xkJyxcbiAgICAgICAgICAgIGFtYmlndW91czoge1xuICAgICAgICAgICAgICBwcm9tcHQ6XG4gICAgICAgICAgICAgICAgJ0RpZCB0aGUgYnJhc3MgY29tcGFzcyBvciB0aGUgZ2xhc3MgamFyIGNyYWNrPyBQaWNrIHRoZSB1bmFtYmlndW91cyByZXdyaXRlOicsXG4gICAgICAgICAgICAgIGNvbXBldGluZ05vdW5JZHM6IFsnYzEwX241JywgJ2MxMF9uNiddLFxuICAgICAgICAgICAgICBvcHRpb25zOiBbXG4gICAgICAgICAgICAgICAge1xuICAgICAgICAgICAgICAgICAgaWQ6ICdjMTBfbzEnLFxuICAgICAgICAgICAgICAgICAgdGV4dDogJ0l0IGJ1bXBlZCB0aGUgZ2xhc3MgamFyIHVudGlsIGl0IGNyYWNrZWQuJyxcbiAgICAgICAgICAgICAgICAgIGlzQ29ycmVjdDogZmFsc2UsXG4gICAgICAgICAgICAgICAgICBmZWVkYmFjazogJ1N0aWxsIGFtYmlndW91cyBcdTIwMTQgd2hpY2ggXCJpdFwiIGNyYWNrZWQ/JyxcbiAgICAgICAgICAgICAgICAgIHJlcGFpcmVkU2VudGVuY2U6ICcnLFxuICAgICAgICAgICAgICAgIH0sXG4gICAgICAgICAgICAgICAge1xuICAgICAgICAgICAgICAgICAgaWQ6ICdjMTBfbzInLFxuICAgICAgICAgICAgICAgICAgdGV4dDogJ1RoZSBicmFzcyBjb21wYXNzIGJ1bXBlZCB0aGUgZ2xhc3MgamFyIHVudGlsIGl0cyBjcmFja2VkLicsXG4gICAgICAgICAgICAgICAgICBpc0NvcnJlY3Q6IGZhbHNlLFxuICAgICAgICAgICAgICAgICAgZmVlZGJhY2s6ICdcIml0c1wiIGlzIHBvc3Nlc3NpdmUgYW5kIGRvZXMgbm90IGZpdCBoZXJlIGdyYW1tYXRpY2FsbHkuJyxcbiAgICAgICAgICAgICAgICAgIHJlcGFpcmVkU2VudGVuY2U6ICcnLFxuICAgICAgICAgICAgICAgIH0sXG4gICAgICAgICAgICAgICAge1xuICAgICAgICAgICAgICAgICAgaWQ6ICdjMTBfbzMnLFxuICAgICAgICAgICAgICAgICAgdGV4dDogJ1RoZSBicmFzcyBjb21wYXNzIGJ1bXBlZCB0aGUgZ2xhc3MgamFyIHVudGlsIHRoZSBqYXIgY3JhY2tlZC4nLFxuICAgICAgICAgICAgICAgICAgaXNDb3JyZWN0OiB0cnVlLFxuICAgICAgICAgICAgICAgICAgZmVlZGJhY2s6ICdDYXNlIGNsb3NlZCEgTmFtaW5nIFwidGhlIGphclwiIG1ha2VzIHRoZSBjbHVlIGV4YWN0LicsXG4gICAgICAgICAgICAgICAgICByZXBhaXJlZFNlbnRlbmNlOlxuICAgICAgICAgICAgICAgICAgICAnVGhlIGJyYXNzIGNvbXBhc3MgYnVtcGVkIHRoZSBnbGFzcyBqYXIgdW50aWwgdGhlIGphciBjcmFja2VkLicsXG4gICAgICAgICAgICAgICAgfSxcbiAgICAgICAgICAgICAgXSxcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgfSxcbiAgICAgICAgICB7IGtpbmQ6ICd0ZXh0JywgdGV4dDogJyBjcmFja2VkLicgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbl07XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5jbGFzcyBEZXRlY3RpdmVBdWRpbyB7XG4gIHByaXZhdGUgbWdyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgYmdtTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWdyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdwcm9ub3VuX2xhc2VyX2Nhc2Vib29rX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDAsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgdW5sb2NrQW5kU3RhcnRCZ20oKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbUxvYWRlZCkge1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSB0cnVlO1xuICAgICAgYXdhaXQgdGhpcy5tZ3IubG9hZCh7IGJnbTogJ2Fzc2V0cy9hdWRpby9ub2lyX2xvZmlfYmdtLm1wMycgfSk7XG4gICAgfVxuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tZ3IucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCF0aGlzLm1nci5pc011dGVkKCkgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdm9pZCB0aGlzLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cblxuICBwcml2YXRlIHdpdGhTZnhDb250ZXh0KGZuOiAoY3R4OiBBdWRpb0NvbnRleHQsIGRlc3Q6IEdhaW5Ob2RlLCBub3c6IG51bWJlcikgPT4gdm9pZCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWdyLmNvbnRleHQ7XG4gICAgY29uc3QgZGVzdCA9IHRoaXMubWdyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWRlc3QgfHwgdGhpcy5tZ3IuaXNNdXRlZCgpKSByZXR1cm47XG4gICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHZvaWQgY3R4LnJlc3VtZSgpO1xuICAgIH1cbiAgICBmbihjdHgsIGRlc3QsIGN0eC5jdXJyZW50VGltZSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVBpblNlbGVjdCgpOiB2b2lkIHtcbiAgICB0aGlzLndpdGhTZnhDb250ZXh0KChjdHgsIGRlc3QsIG5vdykgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg1MjAsIG5vdyk7XG4gICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNzgwLCBub3cgKyAwLjA1NSk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xOCwgbm93KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA4KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgICBvc2Muc3RvcChub3cgKyAwLjA4NSk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUxpbmtTdWNjZXNzKHN0cmVhayA9IDEpOiB2b2lkIHtcbiAgICB0aGlzLndpdGhTZnhDb250ZXh0KChjdHgsIGRlc3QsIG5vdykgPT4ge1xuICAgICAgY29uc3Qgc2VtaXRvbmVCb29zdCA9IE1hdGgubWluKHN0cmVhayAtIDEsIDYpO1xuICAgICAgY29uc3QgYmFzZSA9IDUyMy4yNSAqIE1hdGgucG93KDIsIHNlbWl0b25lQm9vc3QgLyAxMik7XG4gICAgICBjb25zdCBub3RlcyA9IFtiYXNlLCBiYXNlICogMS4yNSwgYmFzZSAqIDEuNV07XG4gICAgICBub3Rlcy5mb3JFYWNoKChmcmVxLCBpKSA9PiB7XG4gICAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBvc2MudHlwZSA9IGkgPT09IDAgPyAnc2luZScgOiAndHJpYW5nbGUnO1xuICAgICAgICBjb25zdCB0ID0gbm93ICsgaSAqIDAuMDU1O1xuICAgICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQpO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4yMiAtIGkgKiAwLjAzLCB0ICsgMC4wMTUpO1xuICAgICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMjQpO1xuICAgICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgICAgICBvc2Muc3RhcnQodCk7XG4gICAgICAgIG9zYy5zdG9wKHQgKyAwLjI2KTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlMaW5rRXJyb3IoKTogdm9pZCB7XG4gICAgdGhpcy53aXRoU2Z4Q29udGV4dCgoY3R4LCBkZXN0LCBub3cpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMjIwLCBub3cpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDExNSwgbm93ICsgMC4yKTtcbiAgICAgIGZpbHRlci50eXBlID0gJ2xvd3Bhc3MnO1xuICAgICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg3MDAsIG5vdyk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yMiwgbm93KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjIyKTtcbiAgICAgIG9zYy5jb25uZWN0KGZpbHRlcik7XG4gICAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChkZXN0KTtcbiAgICAgIG9zYy5zdGFydChub3cpO1xuICAgICAgb3NjLnN0b3Aobm93ICsgMC4yNCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUFtYmlndWl0eUFsZXJ0KCk6IHZvaWQge1xuICAgIHRoaXMud2l0aFNmeENvbnRleHQoKGN0eCwgZGVzdCwgbm93KSA9PiB7XG4gICAgICBbNDQwLCA1ODcuMzNdLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICAgIGNvbnN0IHQgPSBub3cgKyBpZHggKiAwLjA5O1xuICAgICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQpO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xOCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4xNik7XG4gICAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgICAgb3NjLnN0b3AodCArIDAuMTgpO1xuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVJlcGFpclN1Y2Nlc3MoKTogdm9pZCB7XG4gICAgdGhpcy53aXRoU2Z4Q29udGV4dCgoY3R4LCBkZXN0LCBub3cpID0+IHtcbiAgICAgIFs0NDAsIDU1NC4zNywgNjU5LjI1LCA4ODBdLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgICBjb25zdCB0ID0gbm93ICsgaWR4ICogMC4wNjtcbiAgICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMiwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4yOCk7XG4gICAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgICAgb3NjLnN0b3AodCArIDAuMyk7XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U3RhbXBUaHVkKCk6IHZvaWQge1xuICAgIHRoaXMud2l0aFNmeENvbnRleHQoKGN0eCwgZGVzdCwgbm93KSA9PiB7XG4gICAgICAvLyBIZWF2eSB3b29kZW4gdGh1bXBcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxNDUsIG5vdyk7XG4gICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNDIsIG5vdyArIDAuMTQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuNDUsIG5vdyk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xOCk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChkZXN0KTtcbiAgICAgIG9zYy5zdGFydChub3cpO1xuICAgICAgb3NjLnN0b3Aobm93ICsgMC4xOSk7XG5cbiAgICAgIC8vIFBhcGVyIHNsYXAgbm9pc2UgYnVyc3RcbiAgICAgIGNvbnN0IGJ1ZmZlclNpemUgPSBNYXRoLmZsb29yKGN0eC5zYW1wbGVSYXRlICogMC4wOCk7XG4gICAgICBjb25zdCBidWZmZXIgPSBjdHguY3JlYXRlQnVmZmVyKDEsIGJ1ZmZlclNpemUsIGN0eC5zYW1wbGVSYXRlKTtcbiAgICAgIGNvbnN0IGRhdGEgPSBidWZmZXIuZ2V0Q2hhbm5lbERhdGEoMCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJ1ZmZlclNpemU7IGkrKykge1xuICAgICAgICBkYXRhW2ldID0gKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBNYXRoLmV4cCgtaSAvIChidWZmZXJTaXplICogMC4zKSk7XG4gICAgICB9XG4gICAgICBjb25zdCBub2lzZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIG5vaXNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICAgIGZpbHRlci50eXBlID0gJ2JhbmRwYXNzJztcbiAgICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoOTUwLCBub3cpO1xuICAgICAgY29uc3QgbkdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgbkdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjI0LCBub3cpO1xuICAgICAgbkdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA4KTtcbiAgICAgIG5vaXNlLmNvbm5lY3QoZmlsdGVyKTtcbiAgICAgIGZpbHRlci5jb25uZWN0KG5HYWluKTtcbiAgICAgIG5HYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgICBub2lzZS5zdGFydChub3cpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlDYXNlU29sdmVkRmFuZmFyZSgpOiB2b2lkIHtcbiAgICB0aGlzLndpdGhTZnhDb250ZXh0KChjdHgsIGRlc3QsIG5vdykgPT4ge1xuICAgICAgLy8gU2xlZWsgbm9pciBtYWpvci05dGggYXJwZWdnaW9cbiAgICAgIGNvbnN0IG5vdGVzID0gWzM5Mi4wLCA0OTMuODgsIDU4Ny4zMywgNzM5Ljk5LCA4ODAuMF07XG4gICAgICBub3Rlcy5mb3JFYWNoKChmcmVxLCBpKSA9PiB7XG4gICAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICAgIGNvbnN0IHQgPSBub3cgKyAwLjE0ICsgaSAqIDAuMDc1O1xuICAgICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQpO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4yLCB0ICsgMC4wMik7XG4gICAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC40NSk7XG4gICAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgICAgb3NjLnN0b3AodCArIDAuNDgpO1xuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVRpY2soKTogdm9pZCB7XG4gICAgdGhpcy53aXRoU2Z4Q29udGV4dCgoY3R4LCBkZXN0LCBub3cpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxMTAwLCBub3cpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDksIG5vdyk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wMzUpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoZGVzdCk7XG4gICAgICBvc2Muc3RhcnQobm93KTtcbiAgICAgIG9zYy5zdG9wKG5vdyArIDAuMDQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlQYXBlclNodWZmbGUoKTogdm9pZCB7XG4gICAgdGhpcy53aXRoU2Z4Q29udGV4dCgoY3R4LCBkZXN0LCBub3cpID0+IHtcbiAgICAgIGNvbnN0IGJ1ZmZlclNpemUgPSBNYXRoLmZsb29yKGN0eC5zYW1wbGVSYXRlICogMC4xNCk7XG4gICAgICBjb25zdCBidWZmZXIgPSBjdHguY3JlYXRlQnVmZmVyKDEsIGJ1ZmZlclNpemUsIGN0eC5zYW1wbGVSYXRlKTtcbiAgICAgIGNvbnN0IGRhdGEgPSBidWZmZXIuZ2V0Q2hhbm5lbERhdGEoMCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJ1ZmZlclNpemU7IGkrKykge1xuICAgICAgICBjb25zdCBlbnYgPSBNYXRoLnNpbigoaSAvIGJ1ZmZlclNpemUpICogTWF0aC5QSSk7XG4gICAgICAgIGRhdGFbaV0gPSAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGVudjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IG5vaXNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgbm9pc2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgICAgZmlsdGVyLnR5cGUgPSAnaGlnaHBhc3MnO1xuICAgICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxNDAwLCBub3cpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNiwgbm93KTtcbiAgICAgIG5vaXNlLmNvbm5lY3QoZmlsdGVyKTtcbiAgICAgIGZpbHRlci5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGRlc3QpO1xuICAgICAgbm9pc2Uuc3RhcnQobm93KTtcbiAgICB9KTtcbiAgfVxufVxuXG5leHBvcnQgY29uc3QgZGV0ZWN0aXZlQXVkaW8gPSBuZXcgRGV0ZWN0aXZlQXVkaW8oKTtcbiIsICJleHBvcnQgdHlwZSBOZW9uQ29sb3JLZXkgPSAnY3lhbicgfCAnbWFnZW50YScgfCAnbGltZScgfCAnZ29sZCc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgTmVvblBhbGV0dGUge1xuICBzdHJva2U6IHN0cmluZztcbiAgZ2xvdzogc3RyaW5nO1xuICBiZzogc3RyaW5nO1xuICBib3JkZXI6IHN0cmluZztcbiAgdGV4dDogc3RyaW5nO1xufVxuXG5leHBvcnQgY29uc3QgTkVPTl9QQUxFVFRFUzogUmVjb3JkPE5lb25Db2xvcktleSwgTmVvblBhbGV0dGU+ID0ge1xuICBjeWFuOiB7XG4gICAgc3Ryb2tlOiAnIzIyZjJmZicsXG4gICAgZ2xvdzogJ3JnYmEoMzQsIDI0MiwgMjU1LCAwLjc1KScsXG4gICAgYmc6ICdyZ2JhKDE0LCAxMTYsIDE0NCwgMC4xNiknLFxuICAgIGJvcmRlcjogJyMwODkxYjInLFxuICAgIHRleHQ6ICcjMGM0YTZlJyxcbiAgfSxcbiAgbWFnZW50YToge1xuICAgIHN0cm9rZTogJyNmZjNkZjAnLFxuICAgIGdsb3c6ICdyZ2JhKDI1NSwgNjEsIDI0MCwgMC43MiknLFxuICAgIGJnOiAncmdiYSgxOTIsIDM4LCAyMTEsIDAuMTQpJyxcbiAgICBib3JkZXI6ICcjYzAyNmQzJyxcbiAgICB0ZXh0OiAnIzcwMWE3NScsXG4gIH0sXG4gIGxpbWU6IHtcbiAgICBzdHJva2U6ICcjMzhmOTg2JyxcbiAgICBnbG93OiAncmdiYSg1NiwgMjQ5LCAxMzQsIDAuNzIpJyxcbiAgICBiZzogJ3JnYmEoMjEsIDEyOCwgNjEsIDAuMTQpJyxcbiAgICBib3JkZXI6ICcjMTZhMzRhJyxcbiAgICB0ZXh0OiAnIzE0NTMyZCcsXG4gIH0sXG4gIGdvbGQ6IHtcbiAgICBzdHJva2U6ICcjZmZiZTJlJyxcbiAgICBnbG93OiAncmdiYSgyNTUsIDE5MCwgNDYsIDAuNzUpJyxcbiAgICBiZzogJ3JnYmEoMjE3LCAxMTksIDYsIDAuMTYpJyxcbiAgICBib3JkZXI6ICcjZDk3NzA2JyxcbiAgICB0ZXh0OiAnIzc4MzUwZicsXG4gIH0sXG59O1xuXG5leHBvcnQgaW50ZXJmYWNlIFJld3JpdGVPcHRpb24ge1xuICBpZDogc3RyaW5nO1xuICB0ZXh0OiBzdHJpbmc7XG4gIGlzQ29ycmVjdDogYm9vbGVhbjtcbiAgZmVlZGJhY2s6IHN0cmluZztcbiAgcmVwYWlyZWRTZW50ZW5jZTogc3RyaW5nO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEFtYmlndW91c0RhdGEge1xuICBwcm9tcHQ6IHN0cmluZztcbiAgY29tcGV0aW5nTm91bklkczogW3N0cmluZywgc3RyaW5nXTtcbiAgb3B0aW9uczogUmV3cml0ZU9wdGlvbltdO1xufVxuXG5leHBvcnQgdHlwZSBUb2tlbiA9XG4gIHwge1xuICAgICAga2luZDogJ3RleHQnO1xuICAgICAgdGV4dDogc3RyaW5nO1xuICAgIH1cbiAgfCB7XG4gICAgICBraW5kOiAnbm91bic7XG4gICAgICBpZDogc3RyaW5nO1xuICAgICAgdGV4dDogc3RyaW5nO1xuICAgICAgbnVtYmVyOiAnc2luZ3VsYXInIHwgJ3BsdXJhbCc7XG4gICAgfVxuICB8IHtcbiAgICAgIGtpbmQ6ICdwcm9ub3VuJztcbiAgICAgIGlkOiBzdHJpbmc7XG4gICAgICB0ZXh0OiBzdHJpbmc7XG4gICAgICBudW1iZXI6ICdzaW5ndWxhcicgfCAncGx1cmFsJztcbiAgICAgIGNvbG9yOiBOZW9uQ29sb3JLZXk7XG4gICAgICB0YXJnZXROb3VuSWQ/OiBzdHJpbmc7XG4gICAgICBjbHVlVGlwPzogc3RyaW5nO1xuICAgICAgYW1iaWd1b3VzPzogQW1iaWd1b3VzRGF0YTtcbiAgICB9O1xuXG5leHBvcnQgaW50ZXJmYWNlIFNlbnRlbmNlQ2FyZCB7XG4gIGlkOiBzdHJpbmc7XG4gIHRhZzogc3RyaW5nO1xuICB0b2tlbnM6IFRva2VuW107XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ2FzZUZpbGUge1xuICBpZDogbnVtYmVyO1xuICBjb2RlOiBzdHJpbmc7XG4gIHRpdGxlOiBzdHJpbmc7XG4gIHNraWxsOiBzdHJpbmc7XG4gIGRpZmZpY3VsdHk6IDEgfCAyIHwgMztcbiAgYnJpZWY6IHN0cmluZztcbiAgdGltZUxpbWl0OiBudW1iZXIgfCBudWxsO1xuICBzY3JhbWJsZUludGVydmFsOiBudW1iZXIgfCBudWxsO1xuICBzZW50ZW5jZXM6IFNlbnRlbmNlQ2FyZFtdO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIExvY2tlZExpbmsge1xuICBwcm9ub3VuSWQ6IHN0cmluZztcbiAgbm91bklkOiBzdHJpbmc7XG4gIGNvbG9yOiBOZW9uQ29sb3JLZXk7XG4gIGNyZWF0ZWRBdDogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFNuYXBCYWNrRWZmZWN0IHtcbiAgZnJvbVg6IG51bWJlcjtcbiAgZnJvbVk6IG51bWJlcjtcbiAgdG9YOiBudW1iZXI7XG4gIHRvWTogbnVtYmVyO1xuICBzdGFydFRpbWU6IG51bWJlcjtcbiAgZHVyYXRpb246IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBTYXZlUHJvZ3Jlc3Mge1xuICBzY2hlbWFWZXJzaW9uOiBudW1iZXI7XG4gIGhpZ2hTY29yZTogbnVtYmVyO1xuICBiZXN0U3RyZWFrOiBudW1iZXI7XG4gIGNhc2VzU29sdmVkOiBudW1iZXI7XG4gIGhpZ2hlc3RVbmxvY2tlZENhc2U6IG51bWJlcjtcbn1cblxuZXhwb3J0IHR5cGUgR2FtZVNjcmVlbiA9ICd0aXRsZScgfCAncGxheWluZycgfCAnY2FzZV9jbGVhcicgfCAnZ2FtZW92ZXInIHwgJ3ZpY3RvcnknO1xuXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgc2NyZWVuOiBHYW1lU2NyZWVuO1xuICBzY29yZTogbnVtYmVyO1xuICBoaWdoU2NvcmU6IG51bWJlcjtcbiAgc3RyZWFrOiBudW1iZXI7XG4gIGxpdmVzOiBudW1iZXI7XG4gIGNhc2VJbmRleDogbnVtYmVyO1xuICB0b3RhbENhc2VzOiBudW1iZXI7XG4gIGNhc2VDb2RlOiBzdHJpbmc7XG4gIGxpbmtlZENvdW50OiBudW1iZXI7XG4gIHRvdGFsVGFyZ2V0czogbnVtYmVyO1xuICByZXBhaXJlZENvdW50OiBudW1iZXI7XG4gIHRvdGFsQW1iaWd1b3VzOiBudW1iZXI7XG4gIHRpbWVSZW1haW5pbmc6IG51bWJlciB8IG51bGw7XG4gIGFjdGl2ZU1vZGFsOiBzdHJpbmcgfCBudWxsO1xuICBwbGF5ZXI6IHtcbiAgICBzZWxlY3RlZFBpbklkOiBzdHJpbmcgfCBudWxsO1xuICAgIGRyYWdnaW5nOiBib29sZWFuO1xuICB9O1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVIYW5kbGUge1xuICBzdGF0ZTogR2FtZVN0YXRlU25hcHNob3Q7XG4gIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkO1xuICBwYXVzZSgpOiB2b2lkO1xuICByZXN1bWUoKTogdm9pZDtcbiAgc3RhcnRDYXNlKGluZGV4OiBudW1iZXIpOiB2b2lkO1xuICBzb2x2ZUN1cnJlbnRDYXNlKCk6IHZvaWQ7XG59XG5cbmRlY2xhcmUgZ2xvYmFsIHtcbiAgaW50ZXJmYWNlIFdpbmRvdyB7XG4gICAgZ2FtZT86IEdhbWVIYW5kbGU7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBMb2NrZWRMaW5rLCBORU9OX1BBTEVUVEVTLCBOZW9uQ29sb3JLZXksIFNuYXBCYWNrRWZmZWN0IH0gZnJvbSAnLi90eXBlcyc7XG5cbmludGVyZmFjZSBEdXN0TW90ZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByOiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTcGFya1BhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBjb2xvcjogc3RyaW5nO1xuICBzaXplOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgQWN0aXZlRHJhZ1N0YXRlIHtcbiAgZnJvbVg6IG51bWJlcjtcbiAgZnJvbVk6IG51bWJlcjtcbiAgdG9YOiBudW1iZXI7XG4gIHRvWTogbnVtYmVyO1xuICBjb2xvcjogTmVvbkNvbG9yS2V5O1xuICBzbmFwcGVkVGFyZ2V0PzogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHwgbnVsbDtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBQaW5BbmNob3Ige1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIExhc2VyQm9hcmRSZW5kZXJlciB7XG4gIHByaXZhdGUgYmdDYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGJnQ3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG4gIHByaXZhdGUgZnhDYW52YXM6IEhUTUxDYW52YXNFbGVtZW50O1xuICBwcml2YXRlIGZ4Q3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQ7XG5cbiAgcHJpdmF0ZSBiZ0ltYWdlOiBIVE1MSW1hZ2VFbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbWFnSW1hZ2U6IEhUTUxJbWFnZUVsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzdGFtcEltYWdlOiBIVE1MSW1hZ2VFbGVtZW50IHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSB3aWR0aCA9IDEyODA7XG4gIHByaXZhdGUgaGVpZ2h0ID0gNzIwO1xuICBwcml2YXRlIGRwciA9IDE7XG5cbiAgcHJpdmF0ZSBtb3RlczogRHVzdE1vdGVbXSA9IFtdO1xuICBwcml2YXRlIHNwYXJrczogU3BhcmtQYXJ0aWNsZVtdID0gW107XG4gIHByaXZhdGUgc25hcEJhY2tzOiBTbmFwQmFja0VmZmVjdFtdID0gW107XG5cbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcblxuICBjb25zdHJ1Y3RvcihiZ0NhbnZhczogSFRNTENhbnZhc0VsZW1lbnQsIGZ4Q2FudmFzOiBIVE1MQ2FudmFzRWxlbWVudCkge1xuICAgIHRoaXMuYmdDYW52YXMgPSBiZ0NhbnZhcztcbiAgICB0aGlzLmZ4Q2FudmFzID0gZnhDYW52YXM7XG4gICAgY29uc3QgYmdDdHggPSBiZ0NhbnZhcy5nZXRDb250ZXh0KCcyZCcpO1xuICAgIGNvbnN0IGZ4Q3R4ID0gZnhDYW52YXMuZ2V0Q29udGV4dCgnMmQnKTtcbiAgICBpZiAoIWJnQ3R4IHx8ICFmeEN0eCkge1xuICAgICAgdGhyb3cgbmV3IEVycm9yKCdDb3VsZCBub3QgYWNxdWlyZSAyRCByZW5kZXJpbmcgY29udGV4dCcpO1xuICAgIH1cbiAgICB0aGlzLmJnQ3R4ID0gYmdDdHg7XG4gICAgdGhpcy5meEN0eCA9IGZ4Q3R4O1xuXG4gICAgdGhpcy5pbml0RHVzdE1vdGVzKCk7XG4gICAgdGhpcy5sb2FkSW1hZ2VzKCk7XG4gICAgdGhpcy5yZXNpemUoKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZEltYWdlcygpOiB2b2lkIHtcbiAgICBjb25zdCBsb2FkID0gKHNyYzogc3RyaW5nLCBvbkxvYWQ6IChpbWc6IEhUTUxJbWFnZUVsZW1lbnQpID0+IHZvaWQpID0+IHtcbiAgICAgIGNvbnN0IGltZyA9IG5ldyBJbWFnZSgpO1xuICAgICAgaW1nLm9ubG9hZCA9ICgpID0+IG9uTG9hZChpbWcpO1xuICAgICAgaW1nLnNyYyA9IHNyYztcbiAgICB9O1xuICAgIGxvYWQoJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9jb3JrYm9hcmRfYmcucG5nJywgKGltZykgPT4ge1xuICAgICAgdGhpcy5iZ0ltYWdlID0gaW1nO1xuICAgIH0pO1xuICAgIGxvYWQoJ2Fzc2V0cy9zcHJpdGVzL21hZ25pZnlpbmdfZ2xhc3MucG5nJywgKGltZykgPT4ge1xuICAgICAgdGhpcy5tYWdJbWFnZSA9IGltZztcbiAgICB9KTtcbiAgICBsb2FkKCdhc3NldHMvc3ByaXRlcy9pbmtfc3RhbXAucG5nJywgKGltZykgPT4ge1xuICAgICAgdGhpcy5zdGFtcEltYWdlID0gaW1nO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0RHVzdE1vdGVzKCk6IHZvaWQge1xuICAgIHRoaXMubW90ZXMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI4OyBpKyspIHtcbiAgICAgIHRoaXMubW90ZXMucHVzaCh7XG4gICAgICAgIHg6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCksXG4gICAgICAgIHI6IDEuMCArIE1hdGgucmFuZG9tKCkgKiAyLjEsXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjAwOCxcbiAgICAgICAgdnk6IC0wLjAwNCAtIE1hdGgucmFuZG9tKCkgKiAwLjAwOSxcbiAgICAgICAgYWxwaGE6IDAuMTQgKyBNYXRoLnJhbmRvbSgpICogMC4yNSxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZXNpemUoKTogdm9pZCB7XG4gICAgdGhpcy5kcHIgPSBNYXRoLm1pbih3aW5kb3cuZGV2aWNlUGl4ZWxSYXRpbyB8fCAxLCAyKTtcbiAgICB0aGlzLndpZHRoID0gTWF0aC5tYXgoMzIwLCB3aW5kb3cuaW5uZXJXaWR0aCk7XG4gICAgdGhpcy5oZWlnaHQgPSBNYXRoLm1heCgyNDAsIHdpbmRvdy5pbm5lckhlaWdodCk7XG5cbiAgICBmb3IgKGNvbnN0IGNhbnZhcyBvZiBbdGhpcy5iZ0NhbnZhcywgdGhpcy5meENhbnZhc10pIHtcbiAgICAgIGNhbnZhcy53aWR0aCA9IE1hdGgucm91bmQodGhpcy53aWR0aCAqIHRoaXMuZHByKTtcbiAgICAgIGNhbnZhcy5oZWlnaHQgPSBNYXRoLnJvdW5kKHRoaXMuaGVpZ2h0ICogdGhpcy5kcHIpO1xuICAgICAgY2FudmFzLnN0eWxlLndpZHRoID0gYCR7dGhpcy53aWR0aH1weGA7XG4gICAgICBjYW52YXMuc3R5bGUuaGVpZ2h0ID0gYCR7dGhpcy5oZWlnaHR9cHhgO1xuICAgIH1cblxuICAgIHRoaXMuYmdDdHguc2V0VHJhbnNmb3JtKHRoaXMuZHByLCAwLCAwLCB0aGlzLmRwciwgMCwgMCk7XG4gICAgdGhpcy5meEN0eC5zZXRUcmFuc2Zvcm0odGhpcy5kcHIsIDAsIDAsIHRoaXMuZHByLCAwLCAwKTtcbiAgfVxuXG4gIHB1YmxpYyBzcGF3blNwYXJrcyh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IHN0cmluZywgY291bnQgPSAxOCk6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIGNvdW50ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC40NTtcbiAgICAgIGNvbnN0IHNwZWVkID0gNzAgKyBNYXRoLnJhbmRvbSgpICogMTcwO1xuICAgICAgdGhpcy5zcGFya3MucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAwLjMyICsgTWF0aC5yYW5kb20oKSAqIDAuMjgsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzaXplOiAyLjAgKyBNYXRoLnJhbmRvbSgpICogMi42LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGFkZFNuYXBCYWNrKGZyb21YOiBudW1iZXIsIGZyb21ZOiBudW1iZXIsIHRvWDogbnVtYmVyLCB0b1k6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc25hcEJhY2tzLnB1c2goe1xuICAgICAgZnJvbVgsXG4gICAgICBmcm9tWSxcbiAgICAgIHRvWCxcbiAgICAgIHRvWSxcbiAgICAgIHN0YXJ0VGltZTogdGhpcy5lbGFwc2VkLFxuICAgICAgZHVyYXRpb246IDAuMzYsXG4gICAgfSk7XG4gICAgdGhpcy5zcGF3blNwYXJrcyh0b1gsIHRvWSwgJyNmZjNiNWMnLCAxNCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcChcbiAgICBkdDogbnVtYmVyLFxuICAgIGxvY2tlZExpbmtzOiBMb2NrZWRMaW5rW10sXG4gICAgYW5jaG9yczogTWFwPHN0cmluZywgUGluQW5jaG9yPixcbiAgICBhY3RpdmVEcmFnOiBBY3RpdmVEcmFnU3RhdGUgfCBudWxsLFxuICAgIGhpbnRQYWlyOiB7IGZyb21JZDogc3RyaW5nOyB0b0lkOiBzdHJpbmcgfSB8IG51bGxcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuXG4gICAgLy8gVXBkYXRlIGR1c3QgbW90ZXNcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb3Rlcykge1xuICAgICAgbS54ICs9IG0udnggKiBkdDtcbiAgICAgIG0ueSArPSBtLnZ5ICogZHQ7XG4gICAgICBpZiAobS55IDwgLTAuMDUpIHtcbiAgICAgICAgbS55ID0gMS4wNTtcbiAgICAgICAgbS54ID0gTWF0aC5yYW5kb20oKTtcbiAgICAgIH1cbiAgICAgIGlmIChtLnggPCAtMC4wNSkgbS54ID0gMS4wNTtcbiAgICAgIGlmIChtLnggPiAxLjA1KSBtLnggPSAtMC4wNTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgc3BhcmtzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BhcmtzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5zcGFya3NbaV07XG4gICAgICBzLmxpZmUgKz0gZHQ7XG4gICAgICBpZiAocy5saWZlID49IHMubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnNwYXJrcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcy54ICs9IHMudnggKiBkdDtcbiAgICAgIHMueSArPSBzLnZ5ICogZHQ7XG4gICAgICBzLnZ4ICo9IDAuOTI7XG4gICAgICBzLnZ5ICo9IDAuOTI7XG4gICAgfVxuXG4gICAgLy8gUHJ1bmUgY29tcGxldGVkIHNuYXAtYmFja3NcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zbmFwQmFja3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGlmICh0aGlzLmVsYXBzZWQgLSB0aGlzLnNuYXBCYWNrc1tpXS5zdGFydFRpbWUgPj0gdGhpcy5zbmFwQmFja3NbaV0uZHVyYXRpb24pIHtcbiAgICAgICAgdGhpcy5zbmFwQmFja3Muc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucmVuZGVyQmFja2dyb3VuZCgpO1xuICAgIHRoaXMucmVuZGVyTGFzZXJzQW5kRngobG9ja2VkTGlua3MsIGFuY2hvcnMsIGFjdGl2ZURyYWcsIGhpbnRQYWlyKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQmFja2dyb3VuZCgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmJnQ3R4O1xuICAgIGNvbnN0IHcgPSB0aGlzLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLmhlaWdodDtcblxuICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICBpZiAodGhpcy5iZ0ltYWdlICYmIHRoaXMuYmdJbWFnZS5jb21wbGV0ZSAmJiB0aGlzLmJnSW1hZ2UubmF0dXJhbFdpZHRoID4gMCkge1xuICAgICAgLy8gQ292ZXItZml0IGNvcmtib2FyZCBiYWNrZ3JvdW5kXG4gICAgICBjb25zdCBpbWdBc3BlY3QgPSB0aGlzLmJnSW1hZ2UubmF0dXJhbFdpZHRoIC8gdGhpcy5iZ0ltYWdlLm5hdHVyYWxIZWlnaHQ7XG4gICAgICBjb25zdCB2aWV3QXNwZWN0ID0gdyAvIGg7XG4gICAgICBsZXQgZHJhd1cgPSB3O1xuICAgICAgbGV0IGRyYXdIID0gaDtcbiAgICAgIGxldCBvZmZzZXRYID0gMDtcbiAgICAgIGxldCBvZmZzZXRZID0gMDtcbiAgICAgIGlmICh2aWV3QXNwZWN0ID4gaW1nQXNwZWN0KSB7XG4gICAgICAgIGRyYXdIID0gdyAvIGltZ0FzcGVjdDtcbiAgICAgICAgb2Zmc2V0WSA9IChoIC0gZHJhd0gpICogMC41O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZHJhd1cgPSBoICogaW1nQXNwZWN0O1xuICAgICAgICBvZmZzZXRYID0gKHcgLSBkcmF3VykgKiAwLjU7XG4gICAgICB9XG4gICAgICBjdHguZHJhd0ltYWdlKHRoaXMuYmdJbWFnZSwgb2Zmc2V0WCwgb2Zmc2V0WSwgZHJhd1csIGRyYXdIKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCh3ICogMC41LCBoICogMC40NSwgODAsIHcgKiAwLjUsIGggKiAwLjUsIE1hdGgubWF4KHcsIGgpICogMC43Mik7XG4gICAgICBncmFkLmFkZENvbG9yU3RvcCgwLCAnIzZlNDkyZCcpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC42NSwgJyMzYjI0MTYnKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICcjMWIwZjBhJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgd2FybSBkZXNrLWxhbXAgY29uZSBicmVhdGhpbmdcbiAgICBjb25zdCBsYW1wUHVsc2UgPSAwLjA2ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMC45KSAqIDAuMDE1O1xuICAgIGNvbnN0IGxhbXBHcmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KHcgKiAwLjUsIGggKiAwLjI4LCAzMCwgdyAqIDAuNSwgaCAqIDAuNDUsIE1hdGgubWF4KHcsIGgpICogMC42NSk7XG4gICAgbGFtcEdyYWQuYWRkQ29sb3JTdG9wKDAsIGByZ2JhKDI1NSwgMjE0LCAxMzgsICR7bGFtcFB1bHNlfSlgKTtcbiAgICBsYW1wR3JhZC5hZGRDb2xvclN0b3AoMC42LCAncmdiYSgwLCAwLCAwLCAwLjA2KScpO1xuICAgIGxhbXBHcmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSg4LCA1LCA0LCAwLjQ4KScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBsYW1wR3JhZDtcbiAgICBjdHguZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBTdWJ0bGUgZGVjb3JhdGl2ZSBkZXNrIHByb3BzIG9uIHdpZGVyIHZpZXdwb3J0cyBzbyB0aGV5IG5ldmVyIGNyb3dkIGNhcmRzIG9uIHBob25lc1xuICAgIGlmICh3ID49IDk2MCAmJiBoID49IDU0MCkge1xuICAgICAgY29uc3QgcHJvcFNpemUgPSBNYXRoLm1pbigxMTgsIHcgKiAwLjA5Mik7XG4gICAgICBpZiAodGhpcy5tYWdJbWFnZSAmJiB0aGlzLm1hZ0ltYWdlLmNvbXBsZXRlKSB7XG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuODY7XG4gICAgICAgIGN0eC5zaGFkb3dDb2xvciA9ICdyZ2JhKDAsMCwwLDAuNTUpJztcbiAgICAgICAgY3R4LnNoYWRvd0JsdXIgPSAxODtcbiAgICAgICAgY3R4LnNoYWRvd09mZnNldFkgPSA4O1xuICAgICAgICBjdHgudHJhbnNsYXRlKHcgLSBwcm9wU2l6ZSAqIDAuNjIsIGggLSBwcm9wU2l6ZSAqIDAuNjIpO1xuICAgICAgICBjdHgucm90YXRlKC0wLjM0KTtcbiAgICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLm1hZ0ltYWdlLCAtcHJvcFNpemUgKiAwLjUsIC1wcm9wU2l6ZSAqIDAuNSwgcHJvcFNpemUsIHByb3BTaXplKTtcbiAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnN0YW1wSW1hZ2UgJiYgdGhpcy5zdGFtcEltYWdlLmNvbXBsZXRlKSB7XG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC5nbG9iYWxBbHBoYSA9IDAuODQ7XG4gICAgICAgIGN0eC5zaGFkb3dDb2xvciA9ICdyZ2JhKDAsMCwwLDAuNTUpJztcbiAgICAgICAgY3R4LnNoYWRvd0JsdXIgPSAxNjtcbiAgICAgICAgY3R4LnNoYWRvd09mZnNldFkgPSA3O1xuICAgICAgICBjdHgudHJhbnNsYXRlKHByb3BTaXplICogMC42NCwgaCAtIHByb3BTaXplICogMC42KTtcbiAgICAgICAgY3R4LnJvdGF0ZSgwLjE4KTtcbiAgICAgICAgY3R4LmRyYXdJbWFnZSh0aGlzLnN0YW1wSW1hZ2UsIC1wcm9wU2l6ZSAqIDAuNDgsIC1wcm9wU2l6ZSAqIDAuNDgsIHByb3BTaXplICogMC45NiwgcHJvcFNpemUgKiAwLjk2KTtcbiAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBGbG9hdGluZyB3YXJtIGR1c3QgbW90ZXNcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tb3Rlcykge1xuICAgICAgY29uc3Qgc2hpbW1lciA9IDAuNiArIDAuNCAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIuMSArIG0ucGhhc2UpO1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGByZ2JhKDI1NSwgMjMyLCAxODQsICR7bS5hbHBoYSAqIHNoaW1tZXJ9KWA7XG4gICAgICBjdHguYXJjKG0ueCAqIHcsIG0ueSAqIGgsIG0uciwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdMYXNlckN1cnZlKFxuICAgIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICAgIHgxOiBudW1iZXIsXG4gICAgeTE6IG51bWJlcixcbiAgICB4MjogbnVtYmVyLFxuICAgIHkyOiBudW1iZXIsXG4gICAgc3Ryb2tlQ29sb3I6IHN0cmluZyxcbiAgICBnbG93Q29sb3I6IHN0cmluZyxcbiAgICBzYWdGYWN0b3I6IG51bWJlcixcbiAgICBwdWxzZVBoYXNlOiBudW1iZXIsXG4gICAgaXNEYXNoZWQgPSBmYWxzZSxcbiAgICBhbHBoYSA9IDFcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgZHggPSB4MiAtIHgxO1xuICAgIGNvbnN0IGR5ID0geTIgLSB5MTtcbiAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgIGNvbnN0IG1pZFggPSAoeDEgKyB4MikgKiAwLjU7XG4gICAgLy8gR3JhY2VmdWwgdXB3YXJkIGFyY2ggc28gbmVvbiB5YXJuIGNsZWFycyB0ZXh0IGNsZWFubHksIHBsdXMgZ2VudGxlIHN3YXlcbiAgICBjb25zdCBzd2F5ID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMi42ICsgcHVsc2VQaGFzZSkgKiBNYXRoLm1pbig0LCBkaXN0ICogMC4wMTIpO1xuICAgIGNvbnN0IGxpZnQgPSBNYXRoLm1pbig3NiwgTWF0aC5tYXgoMzgsIGRpc3QgKiBzYWdGYWN0b3IgKiAxLjQ1KSk7XG4gICAgY29uc3QgY3RybFkgPSBNYXRoLm1pbih5MSwgeTIpIC0gbGlmdCArIHN3YXk7XG5cbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC5nbG9iYWxBbHBoYSA9IGFscGhhO1xuICAgIGN0eC5saW5lQ2FwID0gJ3JvdW5kJztcbiAgICBjdHgubGluZUpvaW4gPSAncm91bmQnO1xuXG4gICAgaWYgKGlzRGFzaGVkKSB7XG4gICAgICBjdHguc2V0TGluZURhc2goWzgsIDddKTtcbiAgICAgIGN0eC5saW5lRGFzaE9mZnNldCA9IC10aGlzLmVsYXBzZWQgKiAzNDtcbiAgICB9XG5cbiAgICAvLyBPdXRlciBuZW9uIGJsb29tXG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oeDEsIHkxKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhtaWRYLCBjdHJsWSwgeDIsIHkyKTtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBnbG93Q29sb3I7XG4gICAgY3R4LmxpbmVXaWR0aCA9IGlzRGFzaGVkID8gNSA6IDk7XG4gICAgY3R4LnNoYWRvd0NvbG9yID0gc3Ryb2tlQ29sb3I7XG4gICAgY3R4LnNoYWRvd0JsdXIgPSAxNjtcbiAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAvLyBDcmlzcCBjb2xvcmVkIGNvcmVcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyh4MSwgeTEpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKG1pZFgsIGN0cmxZLCB4MiwgeTIpO1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0cm9rZUNvbG9yO1xuICAgIGN0eC5saW5lV2lkdGggPSBpc0Rhc2hlZCA/IDIuNSA6IDMuNDtcbiAgICBjdHguc2hhZG93Qmx1ciA9IDg7XG4gICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgLy8gQnJpZ2h0IHdoaXRlIGZpbGFtZW50IGluc2lkZSBsb2NrZWQvYWN0aXZlIGJlYW1zXG4gICAgaWYgKCFpc0Rhc2hlZCkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4Lm1vdmVUbyh4MSwgeTEpO1xuICAgICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8obWlkWCwgY3RybFksIHgyLCB5Mik7XG4gICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjg1KSc7XG4gICAgICBjdHgubGluZVdpZHRoID0gMS4yNTtcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gMDtcbiAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgLy8gVHJhdmVsaW5nIG5lb24gcHVsc2UgYmVhZCBhbG9uZyB0aGUgcXVhZHJhdGljIGN1cnZlXG4gICAgICBjb25zdCB0ID0gKHRoaXMuZWxhcHNlZCAqIDAuNjUgKyBwdWxzZVBoYXNlICogMC4zKSAlIDE7XG4gICAgICBjb25zdCBpbnYgPSAxIC0gdDtcbiAgICAgIGNvbnN0IHB4ID0gaW52ICogaW52ICogeDEgKyAyICogaW52ICogdCAqIG1pZFggKyB0ICogdCAqIHgyO1xuICAgICAgY29uc3QgcHkgPSBpbnYgKiBpbnYgKiB5MSArIDIgKiBpbnYgKiB0ICogY3RybFkgKyB0ICogdCAqIHkyO1xuXG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmZmZmYnO1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gc3Ryb2tlQ29sb3I7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDEyO1xuICAgICAgY3R4LmFyYyhweCwgcHksIDMuNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICB9XG5cbiAgICAvLyBQaW4gc29ja2V0IGdsb3dpbmcgZW5kcG9pbnRzXG4gICAgZm9yIChjb25zdCBbZXgsIGV5XSBvZiBbXG4gICAgICBbeDEsIHkxXSxcbiAgICAgIFt4MiwgeTJdLFxuICAgIF0pIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBzdHJva2VDb2xvcjtcbiAgICAgIGN0eC5zaGFkb3dDb2xvciA9IHN0cm9rZUNvbG9yO1xuICAgICAgY3R4LnNoYWRvd0JsdXIgPSAxMDtcbiAgICAgIGN0eC5hcmMoZXgsIGV5LCA0LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZmZmZic7XG4gICAgICBjdHguc2hhZG93Qmx1ciA9IDA7XG4gICAgICBjdHguYXJjKGV4LCBleSwgMi4wLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cblxuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckxhc2Vyc0FuZEZ4KFxuICAgIGxvY2tlZExpbmtzOiBMb2NrZWRMaW5rW10sXG4gICAgYW5jaG9yczogTWFwPHN0cmluZywgUGluQW5jaG9yPixcbiAgICBhY3RpdmVEcmFnOiBBY3RpdmVEcmFnU3RhdGUgfCBudWxsLFxuICAgIGhpbnRQYWlyOiB7IGZyb21JZDogc3RyaW5nOyB0b0lkOiBzdHJpbmcgfSB8IG51bGxcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5meEN0eDtcbiAgICBjdHguY2xlYXJSZWN0KDAsIDAsIHRoaXMud2lkdGgsIHRoaXMuaGVpZ2h0KTtcblxuICAgIC8vIDEuIE9wdGlvbmFsIGhpbnQgZ3VpZGUgZGFzaGVkIGJlYW1cbiAgICBpZiAoaGludFBhaXIpIHtcbiAgICAgIGNvbnN0IGEgPSBhbmNob3JzLmdldChoaW50UGFpci5mcm9tSWQpO1xuICAgICAgY29uc3QgYiA9IGFuY2hvcnMuZ2V0KGhpbnRQYWlyLnRvSWQpO1xuICAgICAgaWYgKGEgJiYgYikge1xuICAgICAgICBjb25zdCBwdWxzZSA9IDAuNDUgKyAwLjM1ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNik7XG4gICAgICAgIHRoaXMuZHJhd0xhc2VyQ3VydmUoXG4gICAgICAgICAgY3R4LFxuICAgICAgICAgIGEueCxcbiAgICAgICAgICBhLnksXG4gICAgICAgICAgYi54LFxuICAgICAgICAgIGIueSxcbiAgICAgICAgICAnI2ZmY2YzMycsXG4gICAgICAgICAgJ3JnYmEoMjU1LCAyMDcsIDUxLCAwLjY1KScsXG4gICAgICAgICAgMC4yMixcbiAgICAgICAgICAwLFxuICAgICAgICAgIHRydWUsXG4gICAgICAgICAgcHVsc2VcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBMb2NrZWQgbmVvbiBsYXNlci15YXJuIGxpbmtzXG4gICAgbG9ja2VkTGlua3MuZm9yRWFjaCgobGluaywgaWR4KSA9PiB7XG4gICAgICBjb25zdCBhID0gYW5jaG9ycy5nZXQobGluay5wcm9ub3VuSWQpO1xuICAgICAgY29uc3QgYiA9IGFuY2hvcnMuZ2V0KGxpbmsubm91bklkKTtcbiAgICAgIGlmICghYSB8fCAhYikgcmV0dXJuO1xuICAgICAgY29uc3QgcGFsID0gTkVPTl9QQUxFVFRFU1tsaW5rLmNvbG9yXTtcbiAgICAgIHRoaXMuZHJhd0xhc2VyQ3VydmUoY3R4LCBhLngsIGEueSwgYi54LCBiLnksIHBhbC5zdHJva2UsIHBhbC5nbG93LCAwLjE5LCBpZHggKiAxLjcpO1xuICAgIH0pO1xuXG4gICAgLy8gMy4gQWN0aXZlIGRyYWdnaW5nIC8gdGV0aGVyZWQgbGFzZXIgYmVhbVxuICAgIGlmIChhY3RpdmVEcmFnKSB7XG4gICAgICBjb25zdCBwYWwgPSBORU9OX1BBTEVUVEVTW2FjdGl2ZURyYWcuY29sb3JdO1xuICAgICAgY29uc3QgdHggPSBhY3RpdmVEcmFnLnNuYXBwZWRUYXJnZXQgPyBhY3RpdmVEcmFnLnNuYXBwZWRUYXJnZXQueCA6IGFjdGl2ZURyYWcudG9YO1xuICAgICAgY29uc3QgdHkgPSBhY3RpdmVEcmFnLnNuYXBwZWRUYXJnZXQgPyBhY3RpdmVEcmFnLnNuYXBwZWRUYXJnZXQueSA6IGFjdGl2ZURyYWcudG9ZO1xuICAgICAgdGhpcy5kcmF3TGFzZXJDdXJ2ZShjdHgsIGFjdGl2ZURyYWcuZnJvbVgsIGFjdGl2ZURyYWcuZnJvbVksIHR4LCB0eSwgcGFsLnN0cm9rZSwgcGFsLmdsb3csIDAuMTQsIDAuNSk7XG4gICAgfVxuXG4gICAgLy8gNC4gUmVkIHNuYXAtYmFjayByZWNvaWwgYmVhbXNcbiAgICBmb3IgKGNvbnN0IHNuYXAgb2YgdGhpcy5zbmFwQmFja3MpIHtcbiAgICAgIGNvbnN0IHByb2dyZXNzID0gTWF0aC5taW4oMSwgKHRoaXMuZWxhcHNlZCAtIHNuYXAuc3RhcnRUaW1lKSAvIHNuYXAuZHVyYXRpb24pO1xuICAgICAgLy8gRWxhc3RpYyByZXRyYWN0IGJhY2sgdG8gc291cmNlXG4gICAgICBjb25zdCByZXRyYWN0ID0gMSAtIE1hdGgucG93KHByb2dyZXNzLCAxLjUpO1xuICAgICAgY29uc3QgY3VyWCA9IHNuYXAuZnJvbVggKyAoc25hcC50b1ggLSBzbmFwLmZyb21YKSAqIHJldHJhY3Q7XG4gICAgICBjb25zdCBjdXJZID0gc25hcC5mcm9tWSArIChzbmFwLnRvWSAtIHNuYXAuZnJvbVkpICogcmV0cmFjdDtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHByb2dyZXNzKTtcbiAgICAgIHRoaXMuZHJhd0xhc2VyQ3VydmUoXG4gICAgICAgIGN0eCxcbiAgICAgICAgc25hcC5mcm9tWCxcbiAgICAgICAgc25hcC5mcm9tWSxcbiAgICAgICAgY3VyWCxcbiAgICAgICAgY3VyWSxcbiAgICAgICAgJyNmZjNiNWMnLFxuICAgICAgICAncmdiYSgyNTUsIDU5LCA5MiwgMC44NSknLFxuICAgICAgICAwLjEsXG4gICAgICAgIHByb2dyZXNzICogMTAsXG4gICAgICAgIGZhbHNlLFxuICAgICAgICBhbHBoYVxuICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyA1LiBTcGFyayBwYXJ0aWNsZXNcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zcGFya3MpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gMSAtIHMubGlmZSAvIHMubWF4TGlmZTtcbiAgICAgIGN0eC5zYXZlKCk7XG4gICAgICBjdHguZ2xvYmFsQWxwaGEgPSBhbHBoYTtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBzLmNvbG9yO1xuICAgICAgY3R4LnNoYWRvd0NvbG9yID0gcy5jb2xvcjtcbiAgICAgIGN0eC5zaGFkb3dCbHVyID0gODtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMocy54LCBzLnksIHMuc2l6ZSAqIGFscGhhLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgU2F2ZVByb2dyZXNzIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVQcm9ncmVzcyA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICBiZXN0U3RyZWFrOiAwLFxuICBjYXNlc1NvbHZlZDogMCxcbiAgaGlnaGVzdFVubG9ja2VkQ2FzZTogMCxcbn07XG5cbmNvbnN0IFNBVkVfS0VZID0gJ3Byb25vdW5fbGFzZXJfY2FzZWJvb2tfcHJvZ3Jlc3NfdjEnO1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFByb2dyZXNzKCk6IFByb21pc2U8U2F2ZVByb2dyZXNzPiB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZVByb2dyZXNzPiB8IG51bGw+KFNBVkVfS0VZLCBudWxsKTtcbiAgICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFIH07XG4gICAgfVxuICAgIHJldHVybiB7XG4gICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3LmhpZ2hTY29yZSkgPyBNYXRoLm1heCgwLCByYXcuaGlnaFNjb3JlIGFzIG51bWJlcikgOiAwLFxuICAgICAgYmVzdFN0cmVhazogTnVtYmVyLmlzRmluaXRlKHJhdy5iZXN0U3RyZWFrKSA/IE1hdGgubWF4KDAsIHJhdy5iZXN0U3RyZWFrIGFzIG51bWJlcikgOiAwLFxuICAgICAgY2FzZXNTb2x2ZWQ6IE51bWJlci5pc0Zpbml0ZShyYXcuY2FzZXNTb2x2ZWQpID8gTWF0aC5tYXgoMCwgcmF3LmNhc2VzU29sdmVkIGFzIG51bWJlcikgOiAwLFxuICAgICAgaGlnaGVzdFVubG9ja2VkQ2FzZTogTnVtYmVyLmlzRmluaXRlKHJhdy5oaWdoZXN0VW5sb2NrZWRDYXNlKVxuICAgICAgICA/IE1hdGgubWF4KDAsIHJhdy5oaWdoZXN0VW5sb2NrZWRDYXNlIGFzIG51bWJlcilcbiAgICAgICAgOiAwLFxuICAgIH07XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlUHJvZ3Jlc3MocHJvZ3Jlc3M6IFNhdmVQcm9ncmVzcyk6IFByb21pc2U8dm9pZD4ge1xuICB0cnkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShTQVZFX0tFWSwgcHJvZ3Jlc3MpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBIb3N0IHN0b3JhZ2UgZmFsbGJhY2sgaGFuZGxlZCBieSBwbGF0Zm9ybSBraXRcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gYmluZEF1dG9TYXZlKGdldFNuYXBzaG90OiAoKSA9PiBTYXZlUHJvZ3Jlc3MpOiAoKSA9PiB2b2lkIHtcbiAgcmV0dXJuIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gKHsgW1NBVkVfS0VZXTogZ2V0U25hcHNob3QoKSB9KSwge1xuICAgIGludGVydmFsTXM6IDEyMDAwLFxuICAgIGtleTogU0FWRV9LRVksXG4gIH0pO1xufVxuIiwgImltcG9ydCB7IENBU0VfRklMRVMgfSBmcm9tICcuL2Nhc2VzJztcbmltcG9ydCB7IGRldGVjdGl2ZUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBBY3RpdmVEcmFnU3RhdGUsIExhc2VyQm9hcmRSZW5kZXJlciwgUGluQW5jaG9yIH0gZnJvbSAnLi9sYXNlclJlbmRlcmVyJztcbmltcG9ydCB7IGJpbmRBdXRvU2F2ZSwgREVGQVVMVF9TQVZFLCBsb2FkUHJvZ3Jlc3MsIHNhdmVQcm9ncmVzcyB9IGZyb20gJy4vc3RvcmFnZSc7XG5pbXBvcnQge1xuICBDYXNlRmlsZSxcbiAgR2FtZVNjcmVlbixcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIExvY2tlZExpbmssXG4gIE5FT05fUEFMRVRURVMsXG4gIE5lb25Db2xvcktleSxcbiAgU2F2ZVByb2dyZXNzLFxuICBTZW50ZW5jZUNhcmQsXG4gIFRva2VuLFxufSBmcm9tICcuL3R5cGVzJztcblxudHlwZSBQaW5Mb29rdXAgPVxuICB8IHtcbiAgICAgIGtpbmQ6ICdub3VuJztcbiAgICAgIHRva2VuOiBFeHRyYWN0PFRva2VuLCB7IGtpbmQ6ICdub3VuJyB9PjtcbiAgICAgIHNlbnRlbmNlSWQ6IHN0cmluZztcbiAgICB9XG4gIHwge1xuICAgICAga2luZDogJ3Byb25vdW4nO1xuICAgICAgdG9rZW46IEV4dHJhY3Q8VG9rZW4sIHsga2luZDogJ3Byb25vdW4nIH0+O1xuICAgICAgc2VudGVuY2VJZDogc3RyaW5nO1xuICAgIH07XG5cbmNsYXNzIFByb25vdW5MYXNlckdhbWUge1xuICBwcml2YXRlIHJlbmRlcmVyOiBMYXNlckJvYXJkUmVuZGVyZXI7XG5cbiAgLy8gRE9NIHJlZnNcbiAgcHJpdmF0ZSBodWRCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJhcicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZENhc2VDb2RlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1jYXNlLWNvZGUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRDYXNlUHJvZ3Jlc3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWNhc2UtcHJvZ3Jlc3MnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTa2lsbFBpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNraWxsLXBpbGwnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTdHJlYWsgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0cmVhaycpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFRpbWVyUGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdGltZXItcGlsbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFRpbWVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10aW1lcicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFNodWZmbGVQaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zaHVmZmxlLXBpbGwnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTaHVmZmxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zaHVmZmxlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4taGludCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGNhc2VGb2xkZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2FzZS1mb2xkZXInKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmb2xkZXJDb2RlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZvbGRlci1jb2RlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZm9sZGVyVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZm9sZGVyLXRpdGxlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZm9sZGVyTGlua3NCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmb2xkZXItbGlua3MtYmFkZ2UnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmb2xkZXJCcmllZiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmb2xkZXItYnJpZWYnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBpbnB1dFRpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnB1dC10aXAnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzZW50ZW5jZXNMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NlbnRlbmNlcy1saXN0JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZmVlZGJhY2tCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmVlZGJhY2stYmFyJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2FzZVN0YW1wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Nhc2Utc3RhbXAnKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVCZXN0Um93ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWJlc3Qtcm93JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVCZXN0U2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtYmVzdC1zY29yZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpdGxlQmVzdENhc2VzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWJlc3QtY2FzZXMnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGNsYXJpZnlNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbGFyaWZ5LW1vZGFsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2xhcmlmeVByb21wdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbGFyaWZ5LXByb21wdCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNsYXJpZnlPcmlnaW5hbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbGFyaWZ5LW9yaWdpbmFsJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2xhcmlmeU9wdGlvbnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xhcmlmeS1vcHRpb25zJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2xhcmlmeUZlZWRiYWNrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NsYXJpZnktZmVlZGJhY2snKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5DbGFyaWZ5Q2FuY2VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbGFyaWZ5LWNhbmNlbCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgY2FzZUNsZWFyT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjYXNlLWNsZWFyLW92ZXJsYXknKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjbGVhclRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NsZWFyLXRpdGxlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2xlYXJTa2lsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbGVhci1za2lsbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNsZWFyQm9udXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xlYXItYm9udXMnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjbGVhclNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NsZWFyLXNjb3JlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2xlYXJTdHJlYWsgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xlYXItc3RyZWFrJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTmV4dENhc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtY2FzZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgZ2FtZW92ZXJPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLW92ZXJsYXknKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnYW1lb3ZlclRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLXRpdGxlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ2FtZW92ZXJTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci1zY29yZScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdhbWVvdmVyQ2FzZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZW92ZXItY2FzZXMnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXRyeUNhc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJldHJ5LWNhc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXN0YXJ0QWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN0YXJ0LWFsbCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdmljdG9yeU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1vdmVybGF5JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmljdG9yeVNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3Rvcnktc2NvcmUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB2aWN0b3J5U3RyZWFrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3Rvcnktc3RyZWFrJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmljdG9yeUJlc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1iZXN0JykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUGxheUFnYWluID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wbGF5LWFnYWluJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgLy8gR2FtZSBzdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIHN0cmVhayA9IDA7XG4gIHByaXZhdGUgYmVzdFN0cmVha1J1biA9IDA7XG4gIHByaXZhdGUgY2FzZXNDbGVhcmVkUnVuID0gMDtcbiAgcHJpdmF0ZSBjYXNlSW5kZXggPSAwO1xuICBwcml2YXRlIHRpbWVSZW1haW5pbmc6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhc3RUaWNrU2Vjb25kID0gLTE7XG4gIHByaXZhdGUgc2h1ZmZsZUNvdW50ZG93bjogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcGVuZGluZ0NsZWFyVGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgc2F2ZTogU2F2ZVByb2dyZXNzID0geyAuLi5ERUZBVUxUX1NBVkUgfTtcblxuICAvLyBQZXItY2FzZSBkeW5hbWljIHN0YXRlXG4gIHByaXZhdGUgb3JkZXJlZFNlbnRlbmNlczogU2VudGVuY2VDYXJkW10gPSBbXTtcbiAgcHJpdmF0ZSBwaW5NYXAgPSBuZXcgTWFwPHN0cmluZywgUGluTG9va3VwPigpO1xuICBwcml2YXRlIHBpbkVsZW1lbnRzID0gbmV3IE1hcDxzdHJpbmcsIEhUTUxFbGVtZW50PigpO1xuICBwcml2YXRlIGxvY2tlZExpbmtzOiBMb2NrZWRMaW5rW10gPSBbXTtcbiAgcHJpdmF0ZSByZXBhaXJlZFNlbnRlbmNlcyA9IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmc+KCk7IC8vIHNlbnRlbmNlSWQgLT4gcmVwYWlyZWQgdGV4dFxuICBwcml2YXRlIGFjdGl2ZUFtYmlndW91c1BpbklkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcblxuICAvLyBJbnRlcmFjdGlvbiBzdGF0ZVxuICBwcml2YXRlIHNlbGVjdGVkUGluSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRZID0gMDtcbiAgcHJpdmF0ZSBwb2ludGVyWCA9IDA7XG4gIHByaXZhdGUgcG9pbnRlclkgPSAwO1xuICBwcml2YXRlIGhvdmVyZWRQaW5JZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaGludFBhaXI6IHsgZnJvbUlkOiBzdHJpbmc7IHRvSWQ6IHN0cmluZyB9IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaGludENsZWFyVGltZXIgPSAwO1xuXG4gIC8vIExvb3BcbiAgcHJpdmF0ZSByYWZJZCA9IDA7XG4gIHByaXZhdGUgbGFzdEZyYW1lVHMgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIGNvbnN0IGJnQ2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JnLWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIGNvbnN0IGZ4Q2FudmFzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Z4LWNhbnZhcycpIGFzIEhUTUxDYW52YXNFbGVtZW50O1xuICAgIHRoaXMucmVuZGVyZXIgPSBuZXcgTGFzZXJCb2FyZFJlbmRlcmVyKGJnQ2FudmFzLCBmeENhbnZhcyk7XG5cbiAgICB0aGlzLnVwZGF0ZUlucHV0VGlwKCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICAgIHZvaWQgdGhpcy5oeWRyYXRlU2F2ZSgpO1xuXG4gICAgdGhpcy5sYXN0RnJhbWVUcyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy5sb29wKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZVNhdmUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdGhpcy5zYXZlID0gYXdhaXQgbG9hZFByb2dyZXNzKCk7XG4gICAgaWYgKHRoaXMuc2F2ZS5oaWdoU2NvcmUgPiAwIHx8IHRoaXMuc2F2ZS5jYXNlc1NvbHZlZCA+IDApIHtcbiAgICAgIHRoaXMudGl0bGVCZXN0U2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zYXZlLmhpZ2hTY29yZSk7XG4gICAgICB0aGlzLnRpdGxlQmVzdENhc2VzLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2F2ZS5jYXNlc1NvbHZlZCk7XG4gICAgICB0aGlzLnRpdGxlQmVzdFJvdy5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9XG4gICAgYmluZEF1dG9TYXZlKCgpID0+IHRoaXMuYnVpbGRTYXZlU25hcHNob3QoKSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU2F2ZVNuYXBzaG90KCk6IFNhdmVQcm9ncmVzcyB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICBoaWdoU2NvcmU6IE1hdGgubWF4KHRoaXMuc2F2ZS5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgYmVzdFN0cmVhazogTWF0aC5tYXgodGhpcy5zYXZlLmJlc3RTdHJlYWssIHRoaXMuYmVzdFN0cmVha1J1biksXG4gICAgICBjYXNlc1NvbHZlZDogTWF0aC5tYXgodGhpcy5zYXZlLmNhc2VzU29sdmVkLCB0aGlzLmNhc2VzQ2xlYXJlZFJ1biksXG4gICAgICBoaWdoZXN0VW5sb2NrZWRDYXNlOiBNYXRoLm1heCh0aGlzLnNhdmUuaGlnaGVzdFVubG9ja2VkQ2FzZSwgdGhpcy5jYXNlSW5kZXgpLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUlucHV0VGlwKCk6IHZvaWQge1xuICAgIGNvbnN0IGlzQ29hcnNlID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICAgIHRoaXMuaW5wdXRUaXAudGV4dENvbnRlbnQgPSBpc0NvYXJzZVxuICAgICAgPyAnRHJhZyBvciB0YXAgcGlucyB0byBsaW5rJ1xuICAgICAgOiAnRHJhZyBvciBjbGljayBwaW5zIHRvIGxpbmsnO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdyZXNpemUnLCAoKSA9PiB7XG4gICAgICB0aGlzLnJlbmRlcmVyLnJlc2l6ZSgpO1xuICAgICAgdGhpcy51cGRhdGVJbnB1dFRpcCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgZGV0ZWN0aXZlQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc3luY011dGVMYWJlbCgpO1xuICAgICAgdGhpcy5zdGFydE5ld1J1bigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5IaW50LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdm9pZCBkZXRlY3RpdmVBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy50cmlnZ2VySGludCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgZGV0ZWN0aXZlQXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zeW5jTXV0ZUxhYmVsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkNsYXJpZnlDYW5jZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNsb3NlQ2xhcmlmeU1vZGFsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk5leHRDYXNlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdm9pZCBkZXRlY3RpdmVBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaWYgKHRoaXMuY2FzZUluZGV4ICsgMSA8IENBU0VfRklMRVMubGVuZ3RoKSB7XG4gICAgICAgIHRoaXMubG9hZENhc2UodGhpcy5jYXNlSW5kZXggKyAxKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc2hvd1ZpY3RvcnkoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmV0cnlDYXNlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdm9pZCBkZXRlY3RpdmVBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5sb2FkQ2FzZSh0aGlzLmNhc2VJbmRleCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlc3RhcnRBbGwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIGRldGVjdGl2ZUF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnN0YXJ0TmV3UnVuKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blBsYXlBZ2Fpbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHZvaWQgZGV0ZWN0aXZlQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc3RhcnROZXdSdW4oKTtcbiAgICB9KTtcblxuICAgIC8vIEdsb2JhbCBwb2ludGVyIHRyYWNraW5nIGZvciBsYXNlciBkcmFnLWFuZC1saW5rXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgdGhpcy5vblBvaW50ZXJNb3ZlKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgdGhpcy5vblBvaW50ZXJVcCk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJjYW5jZWwnLCB0aGlzLm9uUG9pbnRlclVwKTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0c1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgICAgaWYgKCF0aGlzLmNsYXJpZnlNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICAgICAgdGhpcy5jbG9zZUNsYXJpZnlNb2RhbCgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuY2xlYXJTZWxlY3Rpb24oKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnaCcgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5hY3RpdmVBbWJpZ3VvdXNQaW5JZCkge1xuICAgICAgICB0aGlzLnRyaWdnZXJIaW50KCk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdtJykge1xuICAgICAgICBkZXRlY3RpdmVBdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMuc3luY011dGVMYWJlbCgpO1xuICAgICAgfSBlbHNlIGlmICgoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykgJiYgdGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB2b2lkIGRldGVjdGl2ZUF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuc3RhcnROZXdSdW4oKTtcbiAgICAgIH0gZWxzZSBpZiAoKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpICYmIHRoaXMuc2NyZWVuID09PSAnY2FzZV9jbGVhcicpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmJ0bk5leHRDYXNlLmNsaWNrKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNNdXRlTGFiZWwoKTogdm9pZCB7XG4gICAgY29uc3QgbXV0ZWQgPSBkZXRlY3RpdmVBdWRpby5pc011dGVkKCk7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU291bmQ6IE9mZicgOiAnU291bmQ6IE9uJztcbiAgICB0aGlzLmJ0bk11dGUuc2V0QXR0cmlidXRlKCdhcmlhLXByZXNzZWQnLCBTdHJpbmcobXV0ZWQpKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnROZXdSdW4oKTogdm9pZCB7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuYmVzdFN0cmVha1J1biA9IDA7XG4gICAgdGhpcy5jYXNlc0NsZWFyZWRSdW4gPSAwO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudmljdG9yeU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5nYW1lb3Zlck92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5jYXNlQ2xlYXJPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkQmFyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuY2FzZUZvbGRlci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmxvYWRDYXNlKDApO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDdXJyZW50Q2FzZSgpOiBDYXNlRmlsZSB7XG4gICAgcmV0dXJuIENBU0VfRklMRVNbdGhpcy5jYXNlSW5kZXhdID8/IENBU0VfRklMRVNbMF07XG4gIH1cblxuICBwdWJsaWMgbG9hZENhc2UoaW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuY2FzZUluZGV4ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oQ0FTRV9GSUxFUy5sZW5ndGggLSAxLCBpbmRleCkpO1xuICAgIGNvbnN0IGMgPSB0aGlzLmdldEN1cnJlbnRDYXNlKCk7XG5cbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnBlbmRpbmdDbGVhclRpbWVyID0gbnVsbDtcbiAgICB0aGlzLmxvY2tlZExpbmtzID0gW107XG4gICAgdGhpcy5yZXBhaXJlZFNlbnRlbmNlcy5jbGVhcigpO1xuICAgIHRoaXMuYWN0aXZlQW1iaWd1b3VzUGluSWQgPSBudWxsO1xuICAgIHRoaXMuc2VsZWN0ZWRQaW5JZCA9IG51bGw7XG4gICAgdGhpcy5pc0RyYWdnaW5nID0gZmFsc2U7XG4gICAgdGhpcy5ob3ZlcmVkUGluSWQgPSBudWxsO1xuICAgIHRoaXMuaGludFBhaXIgPSBudWxsO1xuICAgIHRoaXMuaGludENsZWFyVGltZXIgPSAwO1xuXG4gICAgdGhpcy50aW1lUmVtYWluaW5nID0gYy50aW1lTGltaXQ7XG4gICAgdGhpcy5sYXN0VGlja1NlY29uZCA9IGMudGltZUxpbWl0ID8/IC0xO1xuICAgIHRoaXMuc2h1ZmZsZUNvdW50ZG93biA9IGMuc2NyYW1ibGVJbnRlcnZhbDtcblxuICAgIHRoaXMub3JkZXJlZFNlbnRlbmNlcyA9IFsuLi5jLnNlbnRlbmNlc107XG5cbiAgICAvLyBIaWRlIG92ZXJsYXlzXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5jYXNlQ2xlYXJPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudmljdG9yeU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5jbGFyaWZ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5jYXNlU3RhbXAuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRCYXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5jYXNlRm9sZGVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgLy8gVXBkYXRlIEhVRCAmIGZvbGRlciBoZWFkZXJzXG4gICAgdGhpcy5odWRDYXNlQ29kZS50ZXh0Q29udGVudCA9IGMuY29kZTtcbiAgICB0aGlzLmh1ZENhc2VQcm9ncmVzcy50ZXh0Q29udGVudCA9IGAke3RoaXMuY2FzZUluZGV4ICsgMX0gLyAke0NBU0VfRklMRVMubGVuZ3RofWA7XG4gICAgdGhpcy5odWRTa2lsbFBpbGwudGV4dENvbnRlbnQgPSBjLnNraWxsO1xuICAgIHRoaXMuZm9sZGVyQ29kZS50ZXh0Q29udGVudCA9IGMuY29kZTtcbiAgICB0aGlzLmZvbGRlclRpdGxlLnRleHRDb250ZW50ID0gYy50aXRsZTtcbiAgICB0aGlzLmZvbGRlckJyaWVmLnRleHRDb250ZW50ID0gYy5icmllZjtcblxuICAgIHRoaXMudXBkYXRlVGltZXJIdWQoKTtcbiAgICB0aGlzLnVwZGF0ZVNodWZmbGVIdWQoKTtcbiAgICB0aGlzLnJlbmRlckNhc2VTZW50ZW5jZXMoKTtcbiAgICB0aGlzLnVwZGF0ZVByb2dyZXNzQmFkZ2UoKTtcbiAgICB0aGlzLnVwZGF0ZVNjb3JlSHVkKCk7XG4gICAgdGhpcy5zZXRGZWVkYmFjaygnTGluayBlYWNoIGdsb3dpbmcgcHJvbm91biBwaW4gdG8gaXRzIG1hdGNoaW5nIG5vdW4gYW50ZWNlZGVudC4nLCAnbmV1dHJhbCcpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDYXNlU2VudGVuY2VzKGFuaW1hdGVTaHVmZmxlID0gZmFsc2UpOiB2b2lkIHtcbiAgICB0aGlzLnBpbk1hcC5jbGVhcigpO1xuICAgIHRoaXMucGluRWxlbWVudHMuY2xlYXIoKTtcbiAgICB0aGlzLnNlbnRlbmNlc0xpc3QuaW5uZXJIVE1MID0gJyc7XG5cbiAgICBmb3IgKGNvbnN0IHNlbnRlbmNlIG9mIHRoaXMub3JkZXJlZFNlbnRlbmNlcykge1xuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAnc2VudGVuY2UtY2FyZCc7XG4gICAgICBjYXJkLmRhdGFzZXQuc2VudGVuY2VJZCA9IHNlbnRlbmNlLmlkO1xuICAgICAgaWYgKGFuaW1hdGVTaHVmZmxlKSB7XG4gICAgICAgIGNhcmQuY2xhc3NMaXN0LmFkZCgnc2h1ZmZsaW5nJyk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGlzUmVwYWlyZWQgPSB0aGlzLnJlcGFpcmVkU2VudGVuY2VzLmhhcyhzZW50ZW5jZS5pZCk7XG4gICAgICBjb25zdCBoYXNBbWJpZ3VvdXMgPSBzZW50ZW5jZS50b2tlbnMuc29tZSgodCkgPT4gdC5raW5kID09PSAncHJvbm91bicgJiYgQm9vbGVhbih0LmFtYmlndW91cykpO1xuXG4gICAgICBpZiAoaXNSZXBhaXJlZCkge1xuICAgICAgICBjYXJkLmNsYXNzTGlzdC5hZGQoJ3JlcGFpcmVkLWNhcmQnKTtcbiAgICAgIH0gZWxzZSBpZiAoaGFzQW1iaWd1b3VzKSB7XG4gICAgICAgIGNhcmQuY2xhc3NMaXN0LmFkZCgnYW1iaWd1b3VzLWNhcmQnKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgdGFnRWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHRhZ0VsLmNsYXNzTmFtZSA9ICdzZW50ZW5jZS10YWcnO1xuICAgICAgdGFnRWwudGV4dENvbnRlbnQgPSBpc1JlcGFpcmVkID8gYCR7c2VudGVuY2UudGFnfSBcdTIwMjIgQ0xBUklGSUVEYCA6IHNlbnRlbmNlLnRhZztcbiAgICAgIGNhcmQuYXBwZW5kQ2hpbGQodGFnRWwpO1xuXG4gICAgICBpZiAoaXNSZXBhaXJlZCkge1xuICAgICAgICBjb25zdCBsaW5lID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICAgIGxpbmUuY2xhc3NOYW1lID0gJ3JlcGFpcmVkLWxpbmUnO1xuICAgICAgICBsaW5lLnRleHRDb250ZW50ID0gdGhpcy5yZXBhaXJlZFNlbnRlbmNlcy5nZXQoc2VudGVuY2UuaWQpID8/ICcnO1xuICAgICAgICBjYXJkLmFwcGVuZENoaWxkKGxpbmUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgdGV4dFdyYXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgICAgdGV4dFdyYXAuY2xhc3NOYW1lID0gJ3NlbnRlbmNlLXRleHQnO1xuXG4gICAgICAgIGZvciAoY29uc3QgdG9rZW4gb2Ygc2VudGVuY2UudG9rZW5zKSB7XG4gICAgICAgICAgaWYgKHRva2VuLmtpbmQgPT09ICd0ZXh0Jykge1xuICAgICAgICAgICAgdGV4dFdyYXAuYXBwZW5kQ2hpbGQoZG9jdW1lbnQuY3JlYXRlVGV4dE5vZGUodG9rZW4udGV4dCkpO1xuICAgICAgICAgIH0gZWxzZSBpZiAodG9rZW4ua2luZCA9PT0gJ25vdW4nKSB7XG4gICAgICAgICAgICB0aGlzLnBpbk1hcC5zZXQodG9rZW4uaWQsIHsga2luZDogJ25vdW4nLCB0b2tlbiwgc2VudGVuY2VJZDogc2VudGVuY2UuaWQgfSk7XG4gICAgICAgICAgICBjb25zdCBlbCA9IHRoaXMuY3JlYXRlUGluRWxlbWVudCh0b2tlbik7XG4gICAgICAgICAgICB0aGlzLnBpbkVsZW1lbnRzLnNldCh0b2tlbi5pZCwgZWwpO1xuICAgICAgICAgICAgdGV4dFdyYXAuYXBwZW5kQ2hpbGQoZWwpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICB0aGlzLnBpbk1hcC5zZXQodG9rZW4uaWQsIHsga2luZDogJ3Byb25vdW4nLCB0b2tlbiwgc2VudGVuY2VJZDogc2VudGVuY2UuaWQgfSk7XG4gICAgICAgICAgICBjb25zdCBlbCA9IHRoaXMuY3JlYXRlUGluRWxlbWVudCh0b2tlbik7XG4gICAgICAgICAgICB0aGlzLnBpbkVsZW1lbnRzLnNldCh0b2tlbi5pZCwgZWwpO1xuICAgICAgICAgICAgdGV4dFdyYXAuYXBwZW5kQ2hpbGQoZWwpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBjYXJkLmFwcGVuZENoaWxkKHRleHRXcmFwKTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5zZW50ZW5jZXNMaXN0LmFwcGVuZENoaWxkKGNhcmQpO1xuICAgIH1cblxuICAgIHRoaXMucmVmcmVzaFBpblN0eWxlcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVQaW5FbGVtZW50KHRva2VuOiBFeHRyYWN0PFRva2VuLCB7IGtpbmQ6ICdub3VuJyB8ICdwcm9ub3VuJyB9Pik6IEhUTUxFbGVtZW50IHtcbiAgICBjb25zdCBlbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICBlbC5jbGFzc05hbWUgPSAncGluLXRva2VuJztcbiAgICBlbC5kYXRhc2V0LnBpbklkID0gdG9rZW4uaWQ7XG4gICAgZWwuZGF0YXNldC5waW5LaW5kID0gdG9rZW4ua2luZDtcbiAgICBlbC5zZXRBdHRyaWJ1dGUoJ3JvbGUnLCAnYnV0dG9uJyk7XG4gICAgZWwuc2V0QXR0cmlidXRlKCd0YWJpbmRleCcsICcwJyk7XG5cbiAgICBjb25zdCBzb2NrZXQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgc29ja2V0LmNsYXNzTmFtZSA9ICdwaW4tc29ja2V0JztcblxuICAgIGlmICh0b2tlbi5raW5kID09PSAnbm91bicpIHtcbiAgICAgIGVsLmNsYXNzTGlzdC5hZGQoJ3Bpbi1ub3VuJyk7XG4gICAgICBlbC5hcHBlbmRDaGlsZChzb2NrZXQpO1xuICAgICAgZWwuYXBwZW5kQ2hpbGQoZG9jdW1lbnQuY3JlYXRlVGV4dE5vZGUodG9rZW4udGV4dCkpO1xuICAgIH0gZWxzZSBpZiAodG9rZW4uYW1iaWd1b3VzKSB7XG4gICAgICBlbC5jbGFzc0xpc3QuYWRkKCdwaW4tYW1iaWd1b3VzJyk7XG4gICAgICBzb2NrZXQudGV4dENvbnRlbnQgPSAnISc7XG4gICAgICBlbC5hcHBlbmRDaGlsZChzb2NrZXQpO1xuICAgICAgZWwuYXBwZW5kQ2hpbGQoZG9jdW1lbnQuY3JlYXRlVGV4dE5vZGUodG9rZW4udGV4dCkpO1xuICAgICAgZWwudGl0bGUgPSAnQW1iaWd1b3VzIHByb25vdW4gXHUyMDE0IGNsaWNrIHRvIGNsYXJpZnkhJztcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgcGFsID0gTkVPTl9QQUxFVFRFU1t0b2tlbi5jb2xvcl07XG4gICAgICBlbC5jbGFzc0xpc3QuYWRkKCdwaW4tcHJvbm91bicpO1xuICAgICAgZWwuc3R5bGUuc2V0UHJvcGVydHkoJy0tcGluLXN0cm9rZScsIHBhbC5zdHJva2UpO1xuICAgICAgZWwuc3R5bGUuc2V0UHJvcGVydHkoJy0tcGluLWdsb3cnLCBwYWwuZ2xvdyk7XG4gICAgICBlbC5zdHlsZS5zZXRQcm9wZXJ0eSgnLS1waW4tYmcnLCBwYWwuYmcpO1xuICAgICAgZWwuc3R5bGUuc2V0UHJvcGVydHkoJy0tcGluLWJvcmRlcicsIHBhbC5ib3JkZXIpO1xuICAgICAgZWwuc3R5bGUuc2V0UHJvcGVydHkoJy0tcGluLXRleHQnLCBwYWwudGV4dCk7XG4gICAgICBlbC5hcHBlbmRDaGlsZChzb2NrZXQpO1xuICAgICAgZWwuYXBwZW5kQ2hpbGQoZG9jdW1lbnQuY3JlYXRlVGV4dE5vZGUodG9rZW4udGV4dCkpO1xuICAgIH1cblxuICAgIGVsLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGV2KSA9PiB0aGlzLm9uUGluUG9pbnRlckRvd24oZXYsIHRva2VuLmlkKSk7XG4gICAgZWwuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChldikgPT4ge1xuICAgICAgaWYgKGV2LmtleSA9PT0gJ0VudGVyJyB8fCBldi5rZXkgPT09ICcgJykge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmhhbmRsZVBpbkFjdGl2YXRlKHRva2VuLmlkKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHJldHVybiBlbDtcbiAgfVxuXG4gIHByaXZhdGUgb25QaW5Qb2ludGVyRG93bihldjogUG9pbnRlckV2ZW50LCBwaW5JZDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5hY3RpdmVBbWJpZ3VvdXNQaW5JZCkgcmV0dXJuO1xuICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgdm9pZCBkZXRlY3RpdmVBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgY29uc3QgaW5mbyA9IHRoaXMucGluTWFwLmdldChwaW5JZCk7XG4gICAgaWYgKCFpbmZvKSByZXR1cm47XG5cbiAgICAvLyBBbWJpZ3VvdXMgcHJvbm91biBvcGVucyByZXBhaXIgbW9kYWwgcmlnaHQgYXdheVxuICAgIGlmIChpbmZvLmtpbmQgPT09ICdwcm9ub3VuJyAmJiBpbmZvLnRva2VuLmFtYmlndW91cykge1xuICAgICAgdGhpcy5jbGVhclNlbGVjdGlvbigpO1xuICAgICAgdGhpcy5vcGVuQ2xhcmlmeU1vZGFsKHBpbklkKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBBbHJlYWR5IGxvY2tlZCBwcm9ub3VuIGNhbm5vdCBiZSByZS1saW5rZWRcbiAgICBpZiAoaW5mby5raW5kID09PSAncHJvbm91bicgJiYgdGhpcy5pc1Byb25vdW5Mb2NrZWQocGluSWQpKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gSWYgYSBjb21wbGVtZW50YXJ5IHBpbiBpcyBhbHJlYWR5IHNlbGVjdGVkIHZpYSB0YXAtdG8tbGluaywgbGluayBpbW1lZGlhdGVseSFcbiAgICBpZiAodGhpcy5zZWxlY3RlZFBpbklkICYmIHRoaXMuc2VsZWN0ZWRQaW5JZCAhPT0gcGluSWQpIHtcbiAgICAgIGNvbnN0IHNlbGVjdGVkSW5mbyA9IHRoaXMucGluTWFwLmdldCh0aGlzLnNlbGVjdGVkUGluSWQpO1xuICAgICAgaWYgKHNlbGVjdGVkSW5mbyAmJiBzZWxlY3RlZEluZm8ua2luZCAhPT0gaW5mby5raW5kKSB7XG4gICAgICAgIGNvbnN0IHByb25vdW5JZCA9IGluZm8ua2luZCA9PT0gJ3Byb25vdW4nID8gcGluSWQgOiB0aGlzLnNlbGVjdGVkUGluSWQ7XG4gICAgICAgIGNvbnN0IG5vdW5JZCA9IGluZm8ua2luZCA9PT0gJ25vdW4nID8gcGluSWQgOiB0aGlzLnNlbGVjdGVkUGluSWQ7XG4gICAgICAgIHRoaXMuYXR0ZW1wdExpbmsocHJvbm91bklkLCBub3VuSWQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3RhcnQgZHJhZyAvIHNlbGVjdGlvblxuICAgIHRoaXMuc2VsZWN0ZWRQaW5JZCA9IHBpbklkO1xuICAgIHRoaXMuaXNEcmFnZ2luZyA9IHRydWU7XG4gICAgdGhpcy5kcmFnU3RhcnRYID0gZXYuY2xpZW50WDtcbiAgICB0aGlzLmRyYWdTdGFydFkgPSBldi5jbGllbnRZO1xuICAgIHRoaXMucG9pbnRlclggPSBldi5jbGllbnRYO1xuICAgIHRoaXMucG9pbnRlclkgPSBldi5jbGllbnRZO1xuICAgIGRldGVjdGl2ZUF1ZGlvLnBsYXlQaW5TZWxlY3QoKTtcbiAgICB0aGlzLnJlZnJlc2hQaW5TdHlsZXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUGluQWN0aXZhdGUocGluSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuYWN0aXZlQW1iaWd1b3VzUGluSWQpIHJldHVybjtcbiAgICBjb25zdCBpbmZvID0gdGhpcy5waW5NYXAuZ2V0KHBpbklkKTtcbiAgICBpZiAoIWluZm8pIHJldHVybjtcbiAgICBpZiAoaW5mby5raW5kID09PSAncHJvbm91bicgJiYgaW5mby50b2tlbi5hbWJpZ3VvdXMpIHtcbiAgICAgIHRoaXMub3BlbkNsYXJpZnlNb2RhbChwaW5JZCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLnNlbGVjdGVkUGluSWQgJiYgdGhpcy5zZWxlY3RlZFBpbklkICE9PSBwaW5JZCkge1xuICAgICAgY29uc3QgcHJldiA9IHRoaXMucGluTWFwLmdldCh0aGlzLnNlbGVjdGVkUGluSWQpO1xuICAgICAgaWYgKHByZXYgJiYgcHJldi5raW5kICE9PSBpbmZvLmtpbmQpIHtcbiAgICAgICAgY29uc3QgcHJvbm91bklkID0gaW5mby5raW5kID09PSAncHJvbm91bicgPyBwaW5JZCA6IHRoaXMuc2VsZWN0ZWRQaW5JZDtcbiAgICAgICAgY29uc3Qgbm91bklkID0gaW5mby5raW5kID09PSAnbm91bicgPyBwaW5JZCA6IHRoaXMuc2VsZWN0ZWRQaW5JZDtcbiAgICAgICAgdGhpcy5hdHRlbXB0TGluayhwcm9ub3VuSWQsIG5vdW5JZCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5zZWxlY3RlZFBpbklkID0gcGluSWQ7XG4gICAgZGV0ZWN0aXZlQXVkaW8ucGxheVBpblNlbGVjdCgpO1xuICAgIHRoaXMucmVmcmVzaFBpblN0eWxlcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBvblBvaW50ZXJNb3ZlID0gKGV2OiBQb2ludGVyRXZlbnQpOiB2b2lkID0+IHtcbiAgICB0aGlzLnBvaW50ZXJYID0gZXYuY2xpZW50WDtcbiAgICB0aGlzLnBvaW50ZXJZID0gZXYuY2xpZW50WTtcbiAgICBpZiAoIXRoaXMuaXNEcmFnZ2luZyAmJiAhdGhpcy5zZWxlY3RlZFBpbklkKSByZXR1cm47XG5cbiAgICBjb25zdCBoaXRFbCA9IGRvY3VtZW50LmVsZW1lbnRGcm9tUG9pbnQoZXYuY2xpZW50WCwgZXYuY2xpZW50WSk/LmNsb3Nlc3QoJy5waW4tdG9rZW4nKSBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgY29uc3QgaGl0SWQgPSBoaXRFbD8uZGF0YXNldC5waW5JZCA/PyBudWxsO1xuICAgIGlmIChoaXRJZCAhPT0gdGhpcy5ob3ZlcmVkUGluSWQpIHtcbiAgICAgIHRoaXMuaG92ZXJlZFBpbklkID0gaGl0SWQ7XG4gICAgICB0aGlzLnJlZnJlc2hQaW5TdHlsZXMoKTtcbiAgICB9XG4gIH07XG5cbiAgcHJpdmF0ZSBvblBvaW50ZXJVcCA9IChldjogUG9pbnRlckV2ZW50KTogdm9pZCA9PiB7XG4gICAgaWYgKCF0aGlzLmlzRHJhZ2dpbmcpIHJldHVybjtcbiAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcblxuICAgIGNvbnN0IGRyYWdEaXN0ID0gTWF0aC5oeXBvdChldi5jbGllbnRYIC0gdGhpcy5kcmFnU3RhcnRYLCBldi5jbGllbnRZIC0gdGhpcy5kcmFnU3RhcnRZKTtcbiAgICBjb25zdCBoaXRFbCA9IGRvY3VtZW50LmVsZW1lbnRGcm9tUG9pbnQoZXYuY2xpZW50WCwgZXYuY2xpZW50WSk/LmNsb3Nlc3QoJy5waW4tdG9rZW4nKSBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgY29uc3QgaGl0SWQgPSBoaXRFbD8uZGF0YXNldC5waW5JZCA/PyBudWxsO1xuXG4gICAgaWYgKGhpdElkICYmIHRoaXMuc2VsZWN0ZWRQaW5JZCAmJiBoaXRJZCAhPT0gdGhpcy5zZWxlY3RlZFBpbklkKSB7XG4gICAgICBjb25zdCBhID0gdGhpcy5waW5NYXAuZ2V0KHRoaXMuc2VsZWN0ZWRQaW5JZCk7XG4gICAgICBjb25zdCBiID0gdGhpcy5waW5NYXAuZ2V0KGhpdElkKTtcbiAgICAgIGlmIChhICYmIGIgJiYgYS5raW5kICE9PSBiLmtpbmQpIHtcbiAgICAgICAgY29uc3QgcHJvbm91bklkID0gYS5raW5kID09PSAncHJvbm91bicgPyBhLnRva2VuLmlkIDogYi50b2tlbi5pZDtcbiAgICAgICAgY29uc3Qgbm91bklkID0gYS5raW5kID09PSAnbm91bicgPyBhLnRva2VuLmlkIDogYi50b2tlbi5pZDtcbiAgICAgICAgdGhpcy5hdHRlbXB0TGluayhwcm9ub3VuSWQsIG5vdW5JZCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBJZiB1c2VyIGRyYWdnZWQgZmFyIGF3YXkgaW50byBlbXB0eSBzcGFjZSwgY2FuY2VsIHNlbGVjdGlvbjsgaWYgc2hvcnQgdGFwLCBrZWVwIHNlbGVjdGVkIGZvciB0YXAtdG8tbGluayFcbiAgICBpZiAoZHJhZ0Rpc3QgPiAxOCkge1xuICAgICAgdGhpcy5jbGVhclNlbGVjdGlvbigpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnJlZnJlc2hQaW5TdHlsZXMoKTtcbiAgICB9XG4gIH07XG5cbiAgcHJpdmF0ZSBjbGVhclNlbGVjdGlvbigpOiB2b2lkIHtcbiAgICB0aGlzLnNlbGVjdGVkUGluSWQgPSBudWxsO1xuICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgIHRoaXMuaG92ZXJlZFBpbklkID0gbnVsbDtcbiAgICB0aGlzLnJlZnJlc2hQaW5TdHlsZXMoKTtcbiAgfVxuXG4gIHByaXZhdGUgaXNQcm9ub3VuTG9ja2VkKHByb25vdW5JZDogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubG9ja2VkTGlua3Muc29tZSgobCkgPT4gbC5wcm9ub3VuSWQgPT09IHByb25vdW5JZCk7XG4gIH1cblxuICBwcml2YXRlIGF0dGVtcHRMaW5rKHByb25vdW5JZDogc3RyaW5nLCBub3VuSWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHBJbmZvID0gdGhpcy5waW5NYXAuZ2V0KHByb25vdW5JZCk7XG4gICAgY29uc3QgbkluZm8gPSB0aGlzLnBpbk1hcC5nZXQobm91bklkKTtcbiAgICB0aGlzLmNsZWFyU2VsZWN0aW9uKCk7XG5cbiAgICBpZiAoIXBJbmZvIHx8ICFuSW5mbyB8fCBwSW5mby5raW5kICE9PSAncHJvbm91bicgfHwgbkluZm8ua2luZCAhPT0gJ25vdW4nKSByZXR1cm47XG4gICAgaWYgKHRoaXMuaXNQcm9ub3VuTG9ja2VkKHByb25vdW5JZCkpIHJldHVybjtcblxuICAgIGNvbnN0IHByb25vdW4gPSBwSW5mby50b2tlbjtcbiAgICBjb25zdCBub3VuID0gbkluZm8udG9rZW47XG4gICAgY29uc3QgYW5jaG9ycyA9IHRoaXMuY29sbGVjdFBpbkFuY2hvcnMoKTtcbiAgICBjb25zdCBwQW5jaG9yID0gYW5jaG9ycy5nZXQocHJvbm91bklkKTtcbiAgICBjb25zdCBuQW5jaG9yID0gYW5jaG9ycy5nZXQobm91bklkKTtcblxuICAgIGlmIChwcm9ub3VuLnRhcmdldE5vdW5JZCA9PT0gbm91bi5pZCkge1xuICAgICAgLy8gQ29ycmVjdCBsaW5rIVxuICAgICAgdGhpcy5sb2NrZWRMaW5rcy5wdXNoKHtcbiAgICAgICAgcHJvbm91bklkOiBwcm9ub3VuLmlkLFxuICAgICAgICBub3VuSWQ6IG5vdW4uaWQsXG4gICAgICAgIGNvbG9yOiBwcm9ub3VuLmNvbG9yLFxuICAgICAgICBjcmVhdGVkQXQ6IHBlcmZvcm1hbmNlLm5vdygpLFxuICAgICAgfSk7XG4gICAgICB0aGlzLmhpbnRQYWlyID0gbnVsbDtcbiAgICAgIHRoaXMuc3RyZWFrICs9IDE7XG4gICAgICB0aGlzLmJlc3RTdHJlYWtSdW4gPSBNYXRoLm1heCh0aGlzLmJlc3RTdHJlYWtSdW4sIHRoaXMuc3RyZWFrKTtcbiAgICAgIGNvbnN0IHB0cyA9IDEwMCArIE1hdGgubWluKHRoaXMuc3RyZWFrIC0gMSwgNSkgKiAyNTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gcHRzO1xuXG4gICAgICBkZXRlY3RpdmVBdWRpby5wbGF5TGlua1N1Y2Nlc3ModGhpcy5zdHJlYWspO1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxMik7XG5cbiAgICAgIGlmIChuQW5jaG9yKSB7XG4gICAgICAgIHRoaXMucmVuZGVyZXIuc3Bhd25TcGFya3MobkFuY2hvci54LCBuQW5jaG9yLnksIE5FT05fUEFMRVRURVNbcHJvbm91bi5jb2xvcl0uc3Ryb2tlLCAyMik7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuc2V0RmVlZGJhY2soXG4gICAgICAgIGBMb2NrZWQhIFwiJHtwcm9ub3VuLnRleHR9XCIgYWNjdXJhdGVseSByZXBsYWNlcyBcIiR7bm91bi50ZXh0fVwiICgrJHtwdHN9IHB0cykuYCxcbiAgICAgICAgJ2dvb2QnXG4gICAgICApO1xuICAgICAgdGhpcy5yZWZyZXNoUGluU3R5bGVzKCk7XG4gICAgICB0aGlzLnVwZGF0ZVNjb3JlSHVkKCk7XG4gICAgICB0aGlzLnVwZGF0ZVByb2dyZXNzQmFkZ2UoKTtcbiAgICAgIHRoaXMuY2hlY2tDYXNlQ29tcGxldGlvbigpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBXcm9uZyBsaW5rIC0+IHJlZCBzbmFwLWJhY2sgKyBncmFtbWFyIHRpcFxuICAgICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgICAgZGV0ZWN0aXZlQXVkaW8ucGxheUxpbmtFcnJvcigpO1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LihbMjAsIDMwLCAyMF0pO1xuXG4gICAgICBpZiAocEFuY2hvciAmJiBuQW5jaG9yKSB7XG4gICAgICAgIHRoaXMucmVuZGVyZXIuYWRkU25hcEJhY2socEFuY2hvci54LCBwQW5jaG9yLnksIG5BbmNob3IueCwgbkFuY2hvci55KTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5mbGFzaFBpbkVycm9yKHByb25vdW5JZCk7XG4gICAgICB0aGlzLmZsYXNoUGluRXJyb3Iobm91bklkKTtcbiAgICAgIHRoaXMudHJpZ2dlckZvbGRlclNoYWtlKCk7XG5cbiAgICAgIGxldCByZWFzb24gPSBwcm9ub3VuLmNsdWVUaXAgfHwgYENoZWNrIG1lYW5pbmc6IFwiJHtwcm9ub3VuLnRleHR9XCIgZG9lcyBub3QgbWF0Y2ggXCIke25vdW4udGV4dH1cIi5gO1xuICAgICAgaWYgKHByb25vdW4ubnVtYmVyICE9PSBub3VuLm51bWJlcikge1xuICAgICAgICByZWFzb24gPSBgTnVtYmVyIG1pc21hdGNoOiBcIiR7cHJvbm91bi50ZXh0fVwiIGlzICR7cHJvbm91bi5udW1iZXJ9LCBidXQgXCIke25vdW4udGV4dH1cIiBpcyAke25vdW4ubnVtYmVyfS5gO1xuICAgICAgfSBlbHNlIGlmIChwSW5mby5zZW50ZW5jZUlkICE9PSBuSW5mby5zZW50ZW5jZUlkKSB7XG4gICAgICAgIHJlYXNvbiA9IGBTdGF5IG9uIHRoZSBzYW1lIGNsdWUgY2FyZCBcdTIwMTQgbG9vayBmb3IgXCIke3Byb25vdW4udGV4dH1cIidzIG5vdW4gaW4gaXRzIG93biBzZW50ZW5jZSFgO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnNldEZlZWRiYWNrKHJlYXNvbiwgJ2JhZCcpO1xuICAgICAgdGhpcy51cGRhdGVTY29yZUh1ZCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmxhc2hQaW5FcnJvcihwaW5JZDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgZWwgPSB0aGlzLnBpbkVsZW1lbnRzLmdldChwaW5JZCk7XG4gICAgaWYgKCFlbCkgcmV0dXJuO1xuICAgIGVsLmNsYXNzTGlzdC5hZGQoJ2Vycm9yLWZsYXNoJyk7XG4gICAgd2luZG93LnNldFRpbWVvdXQoKCkgPT4gZWwuY2xhc3NMaXN0LnJlbW92ZSgnZXJyb3ItZmxhc2gnKSwgMzgwKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckZvbGRlclNoYWtlKCk6IHZvaWQge1xuICAgIHRoaXMuY2FzZUZvbGRlci5jbGFzc0xpc3QucmVtb3ZlKCdzaGFrZScpO1xuICAgIHZvaWQgdGhpcy5jYXNlRm9sZGVyLm9mZnNldFdpZHRoO1xuICAgIHRoaXMuY2FzZUZvbGRlci5jbGFzc0xpc3QuYWRkKCdzaGFrZScpO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuQ2xhcmlmeU1vZGFsKHByb25vdW5JZDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgaW5mbyA9IHRoaXMucGluTWFwLmdldChwcm9ub3VuSWQpO1xuICAgIGlmICghaW5mbyB8fCBpbmZvLmtpbmQgIT09ICdwcm9ub3VuJyB8fCAhaW5mby50b2tlbi5hbWJpZ3VvdXMpIHJldHVybjtcblxuICAgIHRoaXMuYWN0aXZlQW1iaWd1b3VzUGluSWQgPSBwcm9ub3VuSWQ7XG4gICAgY29uc3QgYW1iID0gaW5mby50b2tlbi5hbWJpZ3VvdXM7XG4gICAgZGV0ZWN0aXZlQXVkaW8ucGxheUFtYmlndWl0eUFsZXJ0KCk7XG5cbiAgICB0aGlzLmNsYXJpZnlQcm9tcHQudGV4dENvbnRlbnQgPSBhbWIucHJvbXB0O1xuICAgIHRoaXMuY2xhcmlmeUZlZWRiYWNrLnRleHRDb250ZW50ID0gJyc7XG4gICAgdGhpcy5jbGFyaWZ5RmVlZGJhY2suY2xhc3NOYW1lID0gJ2NsYXJpZnktZmVlZGJhY2snO1xuXG4gICAgLy8gUmVuZGVyIG9yaWdpbmFsIHNlbnRlbmNlIHdpdGggY29tcGV0aW5nIG5vdW5zICYgYW1iaWd1b3VzIHByb25vdW4gaGlnaGxpZ2h0ZWRcbiAgICBjb25zdCBzZW50ZW5jZSA9IHRoaXMub3JkZXJlZFNlbnRlbmNlcy5maW5kKChzKSA9PiBzLmlkID09PSBpbmZvLnNlbnRlbmNlSWQpO1xuICAgIHRoaXMuY2xhcmlmeU9yaWdpbmFsLmlubmVySFRNTCA9ICcnO1xuICAgIGlmIChzZW50ZW5jZSkge1xuICAgICAgZm9yIChjb25zdCB0b2sgb2Ygc2VudGVuY2UudG9rZW5zKSB7XG4gICAgICAgIGlmICh0b2sua2luZCA9PT0gJ3RleHQnKSB7XG4gICAgICAgICAgdGhpcy5jbGFyaWZ5T3JpZ2luYWwuYXBwZW5kQ2hpbGQoZG9jdW1lbnQuY3JlYXRlVGV4dE5vZGUodG9rLnRleHQpKTtcbiAgICAgICAgfSBlbHNlIGlmICh0b2suaWQgPT09IHByb25vdW5JZCkge1xuICAgICAgICAgIGNvbnN0IHNwYW4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzdHJvbmcnKTtcbiAgICAgICAgICBzcGFuLnN0eWxlLmNvbG9yID0gJyNiNDUzMDknO1xuICAgICAgICAgIHNwYW4uc3R5bGUudGV4dERlY29yYXRpb24gPSAndW5kZXJsaW5lIHdhdnkgI2Q5NzcwNic7XG4gICAgICAgICAgc3Bhbi50ZXh0Q29udGVudCA9IHRvay50ZXh0O1xuICAgICAgICAgIHRoaXMuY2xhcmlmeU9yaWdpbmFsLmFwcGVuZENoaWxkKHNwYW4pO1xuICAgICAgICB9IGVsc2UgaWYgKGFtYi5jb21wZXRpbmdOb3VuSWRzLmluY2x1ZGVzKHRvay5pZCkpIHtcbiAgICAgICAgICBjb25zdCBzcGFuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3Ryb25nJyk7XG4gICAgICAgICAgc3Bhbi5zdHlsZS5iYWNrZ3JvdW5kID0gJ3JnYmEoMjE3LCAxMTksIDYsIDAuMiknO1xuICAgICAgICAgIHNwYW4uc3R5bGUucGFkZGluZyA9ICcwIDRweCc7XG4gICAgICAgICAgc3Bhbi5zdHlsZS5ib3JkZXJSYWRpdXMgPSAnNHB4JztcbiAgICAgICAgICBzcGFuLnRleHRDb250ZW50ID0gdG9rLnRleHQ7XG4gICAgICAgICAgdGhpcy5jbGFyaWZ5T3JpZ2luYWwuYXBwZW5kQ2hpbGQoc3Bhbik7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5jbGFyaWZ5T3JpZ2luYWwuYXBwZW5kQ2hpbGQoZG9jdW1lbnQuY3JlYXRlVGV4dE5vZGUodG9rLnRleHQpKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuY2xhcmlmeU9wdGlvbnMuaW5uZXJIVE1MID0gJyc7XG4gICAgYW1iLm9wdGlvbnMuZm9yRWFjaCgob3B0KSA9PiB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBidG4uY2xhc3NOYW1lID0gJ2NsYXJpZnktb3B0LWJ0bic7XG4gICAgICBidG4udGV4dENvbnRlbnQgPSBvcHQudGV4dDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgaWYgKG9wdC5pc0NvcnJlY3QpIHtcbiAgICAgICAgICBidG4uY2xhc3NMaXN0LmFkZCgnY29ycmVjdCcpO1xuICAgICAgICAgIHRoaXMuY2xhcmlmeUZlZWRiYWNrLnRleHRDb250ZW50ID0gb3B0LmZlZWRiYWNrO1xuICAgICAgICAgIHRoaXMuY2xhcmlmeUZlZWRiYWNrLmNsYXNzTmFtZSA9ICdjbGFyaWZ5LWZlZWRiYWNrIGdvb2QnO1xuICAgICAgICAgIGRldGVjdGl2ZUF1ZGlvLnBsYXlSZXBhaXJTdWNjZXNzKCk7XG4gICAgICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxNSk7XG5cbiAgICAgICAgICB0aGlzLnN0cmVhayArPSAxO1xuICAgICAgICAgIHRoaXMuYmVzdFN0cmVha1J1biA9IE1hdGgubWF4KHRoaXMuYmVzdFN0cmVha1J1biwgdGhpcy5zdHJlYWspO1xuICAgICAgICAgIGNvbnN0IHB0cyA9IDE3NSArIE1hdGgubWluKHRoaXMuc3RyZWFrIC0gMSwgNSkgKiAyNTtcbiAgICAgICAgICB0aGlzLnNjb3JlICs9IHB0cztcbiAgICAgICAgICB0aGlzLnJlcGFpcmVkU2VudGVuY2VzLnNldChpbmZvLnNlbnRlbmNlSWQsIG9wdC5yZXBhaXJlZFNlbnRlbmNlKTtcbiAgICAgICAgICB0aGlzLmhpbnRQYWlyID0gbnVsbDtcblxuICAgICAgICAgIC8vIEJyaWVmIGJlYXQgc28gcGxheWVyIHNlZXMgdGhlIGdyZWVuIGNvbmZpcm1hdGlvblxuICAgICAgICAgIHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgICAgICAgIHRoaXMuY2xvc2VDbGFyaWZ5TW9kYWwoKTtcbiAgICAgICAgICAgIHRoaXMucmVuZGVyQ2FzZVNlbnRlbmNlcygpO1xuICAgICAgICAgICAgdGhpcy51cGRhdGVTY29yZUh1ZCgpO1xuICAgICAgICAgICAgdGhpcy51cGRhdGVQcm9ncmVzc0JhZGdlKCk7XG4gICAgICAgICAgICB0aGlzLnNldEZlZWRiYWNrKGBTdGF0ZW1lbnQgY2xhcmlmaWVkISAoKyR7cHRzfSBwdHMpYCwgJ2dvb2QnKTtcbiAgICAgICAgICAgIHRoaXMuY2hlY2tDYXNlQ29tcGxldGlvbigpO1xuICAgICAgICAgIH0sIDQyMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgYnRuLmNsYXNzTGlzdC5hZGQoJ3dyb25nJyk7XG4gICAgICAgICAgdGhpcy5jbGFyaWZ5RmVlZGJhY2sudGV4dENvbnRlbnQgPSBvcHQuZmVlZGJhY2s7XG4gICAgICAgICAgdGhpcy5jbGFyaWZ5RmVlZGJhY2suY2xhc3NOYW1lID0gJ2NsYXJpZnktZmVlZGJhY2snO1xuICAgICAgICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICAgICAgICBkZXRlY3RpdmVBdWRpby5wbGF5TGlua0Vycm9yKCk7XG4gICAgICAgICAgdGhpcy51cGRhdGVTY29yZUh1ZCgpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICAgIHRoaXMuY2xhcmlmeU9wdGlvbnMuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9KTtcblxuICAgIHRoaXMuY2xhcmlmeU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbG9zZUNsYXJpZnlNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZUFtYmlndW91c1BpbklkID0gbnVsbDtcbiAgICB0aGlzLmNsYXJpZnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckhpbnQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5hY3RpdmVBbWJpZ3VvdXNQaW5JZCkgcmV0dXJuO1xuXG4gICAgLy8gMS4gTG9vayBmb3IgZmlyc3QgdW5sb2NrZWQgY2xlYXIgcHJvbm91blxuICAgIGZvciAoY29uc3QgWywgaW5mb10gb2YgdGhpcy5waW5NYXApIHtcbiAgICAgIGlmIChpbmZvLmtpbmQgPT09ICdwcm9ub3VuJyAmJiAhaW5mby50b2tlbi5hbWJpZ3VvdXMgJiYgaW5mby50b2tlbi50YXJnZXROb3VuSWQpIHtcbiAgICAgICAgaWYgKCF0aGlzLmlzUHJvbm91bkxvY2tlZChpbmZvLnRva2VuLmlkKSkge1xuICAgICAgICAgIHRoaXMuaGludFBhaXIgPSB7IGZyb21JZDogaW5mby50b2tlbi5pZCwgdG9JZDogaW5mby50b2tlbi50YXJnZXROb3VuSWQgfTtcbiAgICAgICAgICB0aGlzLmhpbnRDbGVhclRpbWVyID0gMy41O1xuICAgICAgICAgIGRldGVjdGl2ZUF1ZGlvLnBsYXlQaW5TZWxlY3QoKTtcbiAgICAgICAgICB0aGlzLnNldEZlZWRiYWNrKFxuICAgICAgICAgICAgYEhpbnQ6IFRyYWNlIFwiJHtpbmZvLnRva2VuLnRleHR9XCIgYWxvbmcgdGhlIGdvbGQgZG90dGVkIGd1aWRlIWAsXG4gICAgICAgICAgICAnd2FybidcbiAgICAgICAgICApO1xuICAgICAgICAgIHRoaXMucmVmcmVzaFBpblN0eWxlcygpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIE90aGVyd2lzZSBoaWdobGlnaHQgYW4gdW5yZXBhaXJlZCBhbWJpZ3VvdXMgcHJvbm91blxuICAgIGZvciAoY29uc3QgWywgaW5mb10gb2YgdGhpcy5waW5NYXApIHtcbiAgICAgIGlmIChpbmZvLmtpbmQgPT09ICdwcm9ub3VuJyAmJiBpbmZvLnRva2VuLmFtYmlndW91cyAmJiAhdGhpcy5yZXBhaXJlZFNlbnRlbmNlcy5oYXMoaW5mby5zZW50ZW5jZUlkKSkge1xuICAgICAgICBjb25zdCBlbCA9IHRoaXMucGluRWxlbWVudHMuZ2V0KGluZm8udG9rZW4uaWQpO1xuICAgICAgICBpZiAoZWwpIHtcbiAgICAgICAgICBlbC5jbGFzc0xpc3QuYWRkKCdoaW50LWdsb3cnKTtcbiAgICAgICAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiBlbC5jbGFzc0xpc3QucmVtb3ZlKCdoaW50LWdsb3cnKSwgMjQwMCk7XG4gICAgICAgIH1cbiAgICAgICAgZGV0ZWN0aXZlQXVkaW8ucGxheUFtYmlndWl0eUFsZXJ0KCk7XG4gICAgICAgIHRoaXMuc2V0RmVlZGJhY2soXG4gICAgICAgICAgYEhpbnQ6IENsaWNrIHRoZSBwdWxzaW5nIGFtYmVyIFwiJHtpbmZvLnRva2VuLnRleHR9XCIgcGluIHRvIGNsYXJpZnkgdGhlIGFtYmlndW91cyBjbHVlIWAsXG4gICAgICAgICAgJ3dhcm4nXG4gICAgICAgICk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldENhc2VUb3RhbHMoKToge1xuICAgIGxpbmtlZENvdW50OiBudW1iZXI7XG4gICAgdG90YWxDbGVhcjogbnVtYmVyO1xuICAgIHJlcGFpcmVkQ291bnQ6IG51bWJlcjtcbiAgICB0b3RhbEFtYmlndW91czogbnVtYmVyO1xuICB9IHtcbiAgICBjb25zdCBjID0gdGhpcy5nZXRDdXJyZW50Q2FzZSgpO1xuICAgIGxldCB0b3RhbENsZWFyID0gMDtcbiAgICBsZXQgdG90YWxBbWJpZ3VvdXMgPSAwO1xuICAgIGZvciAoY29uc3QgcyBvZiBjLnNlbnRlbmNlcykge1xuICAgICAgZm9yIChjb25zdCB0IG9mIHMudG9rZW5zKSB7XG4gICAgICAgIGlmICh0LmtpbmQgPT09ICdwcm9ub3VuJykge1xuICAgICAgICAgIGlmICh0LmFtYmlndW91cykgdG90YWxBbWJpZ3VvdXMgKz0gMTtcbiAgICAgICAgICBlbHNlIHRvdGFsQ2xlYXIgKz0gMTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4ge1xuICAgICAgbGlua2VkQ291bnQ6IHRoaXMubG9ja2VkTGlua3MubGVuZ3RoLFxuICAgICAgdG90YWxDbGVhcixcbiAgICAgIHJlcGFpcmVkQ291bnQ6IHRoaXMucmVwYWlyZWRTZW50ZW5jZXMuc2l6ZSxcbiAgICAgIHRvdGFsQW1iaWd1b3VzLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGNoZWNrQ2FzZUNvbXBsZXRpb24oKTogdm9pZCB7XG4gICAgY29uc3QgdG90YWxzID0gdGhpcy5nZXRDYXNlVG90YWxzKCk7XG4gICAgaWYgKHRvdGFscy5saW5rZWRDb3VudCA+PSB0b3RhbHMudG90YWxDbGVhciAmJiB0b3RhbHMucmVwYWlyZWRDb3VudCA+PSB0b3RhbHMudG90YWxBbWJpZ3VvdXMpIHtcbiAgICAgIHRoaXMuY29tcGxldGVDdXJyZW50Q2FzZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVDdXJyZW50Q2FzZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuc2NyZWVuID0gJ2Nhc2VfY2xlYXInO1xuICAgIHRoaXMuY2xlYXJTZWxlY3Rpb24oKTtcbiAgICB0aGlzLmNsb3NlQ2xhcmlmeU1vZGFsKCk7XG5cbiAgICBjb25zdCBjID0gdGhpcy5nZXRDdXJyZW50Q2FzZSgpO1xuICAgIGNvbnN0IHRpbWVCb251cyA9IHRoaXMudGltZVJlbWFpbmluZyA/IE1hdGgucm91bmQodGhpcy50aW1lUmVtYWluaW5nICogNSkgOiAwO1xuICAgIGNvbnN0IGNhc2VCb251cyA9IDIwMCArIHRpbWVCb251cztcbiAgICB0aGlzLnNjb3JlICs9IGNhc2VCb251cztcbiAgICB0aGlzLmNhc2VzQ2xlYXJlZFJ1biA9IE1hdGgubWF4KHRoaXMuY2FzZXNDbGVhcmVkUnVuLCB0aGlzLmNhc2VJbmRleCArIDEpO1xuXG4gICAgdGhpcy5zYXZlID0gdGhpcy5idWlsZFNhdmVTbmFwc2hvdCgpO1xuICAgIHZvaWQgc2F2ZVByb2dyZXNzKHRoaXMuc2F2ZSk7XG4gICAgdGhpcy51cGRhdGVTY29yZUh1ZCgpO1xuXG4gICAgLy8gU2xhbSBDQVNFIENMT1NFRCBzdGFtcCFcbiAgICB0aGlzLmNhc2VTdGFtcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICBkZXRlY3RpdmVBdWRpby5wbGF5U3RhbXBUaHVkKCk7XG4gICAgZGV0ZWN0aXZlQXVkaW8ucGxheUNhc2VTb2x2ZWRGYW5mYXJlKCk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LihbMTgsIDQwLCAyNV0pO1xuXG4gICAgY29uc3QgcmVjdCA9IHRoaXMuY2FzZUZvbGRlci5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICB0aGlzLnJlbmRlcmVyLnNwYXduU3BhcmtzKHJlY3QubGVmdCArIHJlY3Qud2lkdGggKiAwLjUsIHJlY3QudG9wICsgcmVjdC5oZWlnaHQgKiAwLjUsICcjZmZiZTJlJywgMzApO1xuICAgIHRoaXMucmVuZGVyZXIuc3Bhd25TcGFya3MocmVjdC5sZWZ0ICsgcmVjdC53aWR0aCAqIDAuNSwgcmVjdC50b3AgKyByZWN0LmhlaWdodCAqIDAuNSwgJyMyMmYyZmYnLCAyMik7XG5cbiAgICB0aGlzLmNsZWFyVGl0bGUudGV4dENvbnRlbnQgPSBgJHtjLmNvZGV9OiAke2MudGl0bGV9YDtcbiAgICB0aGlzLmNsZWFyU2tpbGwudGV4dENvbnRlbnQgPSBgTWFzdGVyZWQ6ICR7Yy5za2lsbH1gO1xuICAgIHRoaXMuY2xlYXJCb251cy50ZXh0Q29udGVudCA9IGArJHtjYXNlQm9udXN9YDtcbiAgICB0aGlzLmNsZWFyU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5zY29yZSk7XG4gICAgdGhpcy5jbGVhclN0cmVhay50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnN0cmVhayk7XG4gICAgdGhpcy5idG5OZXh0Q2FzZS50ZXh0Q29udGVudCA9XG4gICAgICB0aGlzLmNhc2VJbmRleCArIDEgPCBDQVNFX0ZJTEVTLmxlbmd0aCA/ICdOZXh0IENhc2UgRmlsZScgOiAnVmlldyBGaW5hbCBWZXJkaWN0JztcblxuICAgIHRoaXMucGVuZGluZ0NsZWFyVGltZXIgPSAwLjk1O1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93VmljdG9yeSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICd2aWN0b3J5JztcbiAgICB0aGlzLmNhc2VDbGVhck92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zYXZlID0gdGhpcy5idWlsZFNhdmVTbmFwc2hvdCgpO1xuICAgIHZvaWQgc2F2ZVByb2dyZXNzKHRoaXMuc2F2ZSk7XG5cbiAgICB0aGlzLnZpY3RvcnlTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNjb3JlKTtcbiAgICB0aGlzLnZpY3RvcnlTdHJlYWsudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5iZXN0U3RyZWFrUnVuKTtcbiAgICB0aGlzLnZpY3RvcnlCZXN0LnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2F2ZS5oaWdoU2NvcmUpO1xuICAgIHRoaXMudmljdG9yeU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJUaW1lT3V0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMuY2xlYXJTZWxlY3Rpb24oKTtcbiAgICB0aGlzLmNsb3NlQ2xhcmlmeU1vZGFsKCk7XG4gICAgZGV0ZWN0aXZlQXVkaW8ucGxheUxpbmtFcnJvcigpO1xuXG4gICAgY29uc3QgYyA9IHRoaXMuZ2V0Q3VycmVudENhc2UoKTtcbiAgICB0aGlzLmdhbWVvdmVyVGl0bGUudGV4dENvbnRlbnQgPSBgJHtjLmNvZGV9IFdlbnQgQ29sZGA7XG4gICAgdGhpcy5nYW1lb3ZlclNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2NvcmUpO1xuICAgIHRoaXMuZ2FtZW92ZXJDYXNlcy50ZXh0Q29udGVudCA9IGAke3RoaXMuY2FzZXNDbGVhcmVkUnVufSAvICR7Q0FTRV9GSUxFUy5sZW5ndGh9YDtcbiAgICB0aGlzLmdhbWVvdmVyT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzaHVmZmxlQ2FyZHMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMub3JkZXJlZFNlbnRlbmNlcy5sZW5ndGggPCAyKSByZXR1cm47XG4gICAgLy8gUm90YXRlIHNlbnRlbmNlcyBzbyBvcmRlciB2aXNpYmx5IHNoaWZ0c1xuICAgIGNvbnN0IGZpcnN0ID0gdGhpcy5vcmRlcmVkU2VudGVuY2VzLnNoaWZ0KCk7XG4gICAgaWYgKGZpcnN0KSB0aGlzLm9yZGVyZWRTZW50ZW5jZXMucHVzaChmaXJzdCk7XG4gICAgZGV0ZWN0aXZlQXVkaW8ucGxheVBhcGVyU2h1ZmZsZSgpO1xuICAgIHRoaXMucmVuZGVyQ2FzZVNlbnRlbmNlcyh0cnVlKTtcbiAgICB0aGlzLnNldEZlZWRiYWNrKCdFdmlkZW5jZSBjYXJkcyBzaGlmdGVkIG9uIHRoZSBib2FyZCEgRm9sbG93IHlvdXIgbmVvbiB0cmFpbHMuJywgJ3dhcm4nKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaFBpblN0eWxlcygpOiB2b2lkIHtcbiAgICBjb25zdCBsaW5rZWROb3VuSWRzID0gbmV3IFNldCh0aGlzLmxvY2tlZExpbmtzLm1hcCgobCkgPT4gbC5ub3VuSWQpKTtcbiAgICBjb25zdCBsaW5rZWRQcm9ub3VuSWRzID0gbmV3IFNldCh0aGlzLmxvY2tlZExpbmtzLm1hcCgobCkgPT4gbC5wcm9ub3VuSWQpKTtcblxuICAgIGZvciAoY29uc3QgW3BpbklkLCBlbF0gb2YgdGhpcy5waW5FbGVtZW50cykge1xuICAgICAgZWwuY2xhc3NMaXN0LnRvZ2dsZSgnc2VsZWN0ZWQnLCB0aGlzLnNlbGVjdGVkUGluSWQgPT09IHBpbklkKTtcbiAgICAgIGVsLmNsYXNzTGlzdC50b2dnbGUoJ2xvY2tlZCcsIGxpbmtlZFByb25vdW5JZHMuaGFzKHBpbklkKSk7XG4gICAgICBlbC5jbGFzc0xpc3QudG9nZ2xlKCdsaW5rZWQtbm91bicsIGxpbmtlZE5vdW5JZHMuaGFzKHBpbklkKSk7XG4gICAgICBlbC5jbGFzc0xpc3QudG9nZ2xlKFxuICAgICAgICAnZHJvcC1ob3ZlcicsXG4gICAgICAgIEJvb2xlYW4odGhpcy5zZWxlY3RlZFBpbklkICYmIHRoaXMuaG92ZXJlZFBpbklkID09PSBwaW5JZCAmJiB0aGlzLmhvdmVyZWRQaW5JZCAhPT0gdGhpcy5zZWxlY3RlZFBpbklkKVxuICAgICAgKTtcbiAgICAgIGVsLmNsYXNzTGlzdC50b2dnbGUoXG4gICAgICAgICdoaW50LWdsb3cnLFxuICAgICAgICBCb29sZWFuKHRoaXMuaGludFBhaXIgJiYgKHRoaXMuaGludFBhaXIuZnJvbUlkID09PSBwaW5JZCB8fCB0aGlzLmhpbnRQYWlyLnRvSWQgPT09IHBpbklkKSlcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQcm9ncmVzc0JhZGdlKCk6IHZvaWQge1xuICAgIGNvbnN0IHQgPSB0aGlzLmdldENhc2VUb3RhbHMoKTtcbiAgICBjb25zdCBkb25lID0gdC5saW5rZWRDb3VudCArIHQucmVwYWlyZWRDb3VudDtcbiAgICBjb25zdCB0b3RhbCA9IHQudG90YWxDbGVhciArIHQudG90YWxBbWJpZ3VvdXM7XG4gICAgdGhpcy5mb2xkZXJMaW5rc0JhZGdlLnRleHRDb250ZW50ID0gYCR7ZG9uZX0gLyAke3RvdGFsfSBTT0xWRURgO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTY29yZUh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2NvcmUpO1xuICAgIHRoaXMuaHVkU3RyZWFrLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc3RyZWFrKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlVGltZXJIdWQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudGltZVJlbWFpbmluZyA9PT0gbnVsbCkge1xuICAgICAgdGhpcy5odWRUaW1lclBpbGwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuaHVkVGltZXJQaWxsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIGNvbnN0IHNlYyA9IE1hdGgubWF4KDAsIE1hdGguY2VpbCh0aGlzLnRpbWVSZW1haW5pbmcpKTtcbiAgICB0aGlzLmh1ZFRpbWVyLnRleHRDb250ZW50ID0gYCR7c2VjfXNgO1xuICAgIHRoaXMuaHVkVGltZXJQaWxsLmNsYXNzTGlzdC50b2dnbGUoJ3VyZ2VudCcsIHNlYyA8PSAxNSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVNodWZmbGVIdWQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2h1ZmZsZUNvdW50ZG93biA9PT0gbnVsbCkge1xuICAgICAgdGhpcy5odWRTaHVmZmxlUGlsbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5odWRTaHVmZmxlUGlsbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICBjb25zdCBzZWMgPSBNYXRoLm1heCgwLCBNYXRoLmNlaWwodGhpcy5zaHVmZmxlQ291bnRkb3duKSk7XG4gICAgdGhpcy5odWRTaHVmZmxlLnRleHRDb250ZW50ID0gYCR7c2VjfXNgO1xuICAgIHRoaXMuaHVkU2h1ZmZsZVBpbGwuY2xhc3NMaXN0LnRvZ2dsZSgnaW1taW5lbnQnLCBzZWMgPD0gNCk7XG4gIH1cblxuICBwcml2YXRlIHNldEZlZWRiYWNrKG1zZzogc3RyaW5nLCB0b25lOiAnbmV1dHJhbCcgfCAnZ29vZCcgfCAnYmFkJyB8ICd3YXJuJyk6IHZvaWQge1xuICAgIHRoaXMuZmVlZGJhY2tCYXIudGV4dENvbnRlbnQgPSBtc2c7XG4gICAgdGhpcy5mZWVkYmFja0Jhci5jbGFzc05hbWUgPSBgZmVlZGJhY2stYmFyJHt0b25lID09PSAnbmV1dHJhbCcgPyAnJyA6IGAgJHt0b25lfWB9YDtcbiAgfVxuXG4gIHByaXZhdGUgY29sbGVjdFBpbkFuY2hvcnMoKTogTWFwPHN0cmluZywgUGluQW5jaG9yPiB7XG4gICAgY29uc3QgbWFwID0gbmV3IE1hcDxzdHJpbmcsIFBpbkFuY2hvcj4oKTtcbiAgICBmb3IgKGNvbnN0IFtwaW5JZCwgZWxdIG9mIHRoaXMucGluRWxlbWVudHMpIHtcbiAgICAgIGNvbnN0IHNvY2tldCA9IGVsLnF1ZXJ5U2VsZWN0b3IoJy5waW4tc29ja2V0JykgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgICAgY29uc3QgcmVjdCA9IChzb2NrZXQgPz8gZWwpLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgaWYgKHJlY3Qud2lkdGggPiAwICYmIHJlY3QuaGVpZ2h0ID4gMCkge1xuICAgICAgICBtYXAuc2V0KHBpbklkLCB7XG4gICAgICAgICAgeDogcmVjdC5sZWZ0ICsgcmVjdC53aWR0aCAqIDAuNSxcbiAgICAgICAgICB5OiByZWN0LnRvcCArIHJlY3QuaGVpZ2h0ICogMC41LFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIG1hcDtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRBY3RpdmVEcmFnU3RhdGUoYW5jaG9yczogTWFwPHN0cmluZywgUGluQW5jaG9yPik6IEFjdGl2ZURyYWdTdGF0ZSB8IG51bGwge1xuICAgIGlmICghdGhpcy5zZWxlY3RlZFBpbklkIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5hY3RpdmVBbWJpZ3VvdXNQaW5JZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgZnJvbUFuY2hvciA9IGFuY2hvcnMuZ2V0KHRoaXMuc2VsZWN0ZWRQaW5JZCk7XG4gICAgY29uc3QgaW5mbyA9IHRoaXMucGluTWFwLmdldCh0aGlzLnNlbGVjdGVkUGluSWQpO1xuICAgIGlmICghZnJvbUFuY2hvciB8fCAhaW5mbykgcmV0dXJuIG51bGw7XG5cbiAgICAvLyBPbmx5IGRyYXcgbGl2ZSB0ZXRoZXIgd2hlbiBhY3RpdmVseSBkcmFnZ2luZyBPUiBvbiBmaW5lIHBvaW50ZXIgaG92ZXJcbiAgICBjb25zdCBpc0ZpbmVQb2ludGVyID0gIXdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICBpZiAoIXRoaXMuaXNEcmFnZ2luZyAmJiAhaXNGaW5lUG9pbnRlcikgcmV0dXJuIG51bGw7XG5cbiAgICBjb25zdCBjb2xvcjogTmVvbkNvbG9yS2V5ID0gaW5mby5raW5kID09PSAncHJvbm91bicgPyBpbmZvLnRva2VuLmNvbG9yIDogJ2N5YW4nO1xuICAgIGxldCBzbmFwcGVkVGFyZ2V0OiBQaW5BbmNob3IgfCBudWxsID0gbnVsbDtcbiAgICBpZiAodGhpcy5ob3ZlcmVkUGluSWQgJiYgdGhpcy5ob3ZlcmVkUGluSWQgIT09IHRoaXMuc2VsZWN0ZWRQaW5JZCkge1xuICAgICAgY29uc3QgaG92ZXJJbmZvID0gdGhpcy5waW5NYXAuZ2V0KHRoaXMuaG92ZXJlZFBpbklkKTtcbiAgICAgIGlmIChob3ZlckluZm8gJiYgaG92ZXJJbmZvLmtpbmQgIT09IGluZm8ua2luZCkge1xuICAgICAgICBzbmFwcGVkVGFyZ2V0ID0gYW5jaG9ycy5nZXQodGhpcy5ob3ZlcmVkUGluSWQpID8/IG51bGw7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHtcbiAgICAgIGZyb21YOiBmcm9tQW5jaG9yLngsXG4gICAgICBmcm9tWTogZnJvbUFuY2hvci55LFxuICAgICAgdG9YOiB0aGlzLnBvaW50ZXJYIHx8IGZyb21BbmNob3IueCxcbiAgICAgIHRvWTogdGhpcy5wb2ludGVyWSB8fCBmcm9tQW5jaG9yLnksXG4gICAgICBjb2xvcixcbiAgICAgIHNuYXBwZWRUYXJnZXQsXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5oaW50Q2xlYXJUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuaGludENsZWFyVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5oaW50Q2xlYXJUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuaGludFBhaXIgPSBudWxsO1xuICAgICAgICB0aGlzLnJlZnJlc2hQaW5TdHlsZXMoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5wZW5kaW5nQ2xlYXJUaW1lciAhPT0gbnVsbCkge1xuICAgICAgdGhpcy5wZW5kaW5nQ2xlYXJUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnBlbmRpbmdDbGVhclRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5wZW5kaW5nQ2xlYXJUaW1lciA9IG51bGw7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2Nhc2VfY2xlYXInKSB7XG4gICAgICAgICAgdGhpcy5jYXNlQ2xlYXJPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuYWN0aXZlQW1iaWd1b3VzUGluSWQpIHtcbiAgICAgIGlmICh0aGlzLnRpbWVSZW1haW5pbmcgIT09IG51bGwpIHtcbiAgICAgICAgdGhpcy50aW1lUmVtYWluaW5nIC09IGR0O1xuICAgICAgICBjb25zdCBzZWMgPSBNYXRoLmNlaWwodGhpcy50aW1lUmVtYWluaW5nKTtcbiAgICAgICAgaWYgKHNlYyA8PSAxMCAmJiBzZWMgPiAwICYmIHNlYyAhPT0gdGhpcy5sYXN0VGlja1NlY29uZCkge1xuICAgICAgICAgIHRoaXMubGFzdFRpY2tTZWNvbmQgPSBzZWM7XG4gICAgICAgICAgZGV0ZWN0aXZlQXVkaW8ucGxheVRpY2soKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnVwZGF0ZVRpbWVySHVkKCk7XG4gICAgICAgIGlmICh0aGlzLnRpbWVSZW1haW5pbmcgPD0gMCkge1xuICAgICAgICAgIHRoaXMudGltZVJlbWFpbmluZyA9IDA7XG4gICAgICAgICAgdGhpcy51cGRhdGVUaW1lckh1ZCgpO1xuICAgICAgICAgIHRoaXMudHJpZ2dlclRpbWVPdXQoKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBjb25zdCBjID0gdGhpcy5nZXRDdXJyZW50Q2FzZSgpO1xuICAgICAgaWYgKGMuc2NyYW1ibGVJbnRlcnZhbCAhPT0gbnVsbCAmJiB0aGlzLnNodWZmbGVDb3VudGRvd24gIT09IG51bGwpIHtcbiAgICAgICAgdGhpcy5zaHVmZmxlQ291bnRkb3duIC09IGR0O1xuICAgICAgICBpZiAodGhpcy5zaHVmZmxlQ291bnRkb3duIDw9IDApIHtcbiAgICAgICAgICBpZiAoIXRoaXMuaXNEcmFnZ2luZykge1xuICAgICAgICAgICAgdGhpcy5yZXNodWZmbGVDYXJkcygpO1xuICAgICAgICAgICAgdGhpcy5zaHVmZmxlQ291bnRkb3duID0gYy5zY3JhbWJsZUludGVydmFsO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICB0aGlzLnNodWZmbGVDb3VudGRvd24gPSAxLjA7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIHRoaXMudXBkYXRlU2h1ZmZsZUh1ZCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGFuY2hvcnMgPSB0aGlzLmNvbGxlY3RQaW5BbmNob3JzKCk7XG4gICAgY29uc3QgYWN0aXZlRHJhZyA9IHRoaXMuYnVpbGRBY3RpdmVEcmFnU3RhdGUoYW5jaG9ycyk7XG4gICAgdGhpcy5yZW5kZXJlci5zdGVwKGR0LCB0aGlzLmxvY2tlZExpbmtzLCBhbmNob3JzLCBhY3RpdmVEcmFnLCB0aGlzLmhpbnRQYWlyKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9vcCA9ICh0czogbnVtYmVyKTogdm9pZCA9PiB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBNYXRoLm1heCgwLjAwMSwgKHRzIC0gdGhpcy5sYXN0RnJhbWVUcykgLyAxMDAwKSk7XG4gICAgdGhpcy5sYXN0RnJhbWVUcyA9IHRzO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgIHRoaXMucmFmSWQgPSByZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGhpcy5sb29wKTtcbiAgfTtcblxuICBwcml2YXRlIGdldFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IHRvdGFscyA9IHRoaXMuZ2V0Q2FzZVRvdGFscygpO1xuICAgIGNvbnN0IG1hcHBlZFNjcmVlbjogR2FtZVNjcmVlbiA9IHRoaXMuc2NyZWVuO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IG1hcHBlZFNjcmVlbiA9PT0gJ2Nhc2VfY2xlYXInIHx8IG1hcHBlZFNjcmVlbiA9PT0gJ3ZpY3RvcnknID8gJ3BsYXlpbmcnIDogbWFwcGVkU2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBoaWdoU2NvcmU6IE1hdGgubWF4KHRoaXMuc2F2ZS5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIGxpdmVzOiAxLFxuICAgICAgY2FzZUluZGV4OiB0aGlzLmNhc2VJbmRleCxcbiAgICAgIHRvdGFsQ2FzZXM6IENBU0VfRklMRVMubGVuZ3RoLFxuICAgICAgY2FzZUNvZGU6IHRoaXMuZ2V0Q3VycmVudENhc2UoKS5jb2RlLFxuICAgICAgbGlua2VkQ291bnQ6IHRvdGFscy5saW5rZWRDb3VudCxcbiAgICAgIHRvdGFsVGFyZ2V0czogdG90YWxzLnRvdGFsQ2xlYXIsXG4gICAgICByZXBhaXJlZENvdW50OiB0b3RhbHMucmVwYWlyZWRDb3VudCxcbiAgICAgIHRvdGFsQW1iaWd1b3VzOiB0b3RhbHMudG90YWxBbWJpZ3VvdXMsXG4gICAgICB0aW1lUmVtYWluaW5nOiB0aGlzLnRpbWVSZW1haW5pbmcgIT09IG51bGwgPyBNYXRoLnJvdW5kKHRoaXMudGltZVJlbWFpbmluZyAqIDEwKSAvIDEwIDogbnVsbCxcbiAgICAgIGFjdGl2ZU1vZGFsOiB0aGlzLmFjdGl2ZUFtYmlndW91c1BpbklkXG4gICAgICAgID8gJ2NsYXJpZnknXG4gICAgICAgIDogdGhpcy5zY3JlZW4gPT09ICdjYXNlX2NsZWFyJ1xuICAgICAgICAgID8gJ2Nhc2VfY2xlYXInXG4gICAgICAgICAgOiB0aGlzLnNjcmVlbiA9PT0gJ3ZpY3RvcnknXG4gICAgICAgICAgICA/ICd2aWN0b3J5J1xuICAgICAgICAgICAgOiBudWxsLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHNlbGVjdGVkUGluSWQ6IHRoaXMuc2VsZWN0ZWRQaW5JZCxcbiAgICAgICAgZHJhZ2dpbmc6IHRoaXMuaXNEcmFnZ2luZyxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2VsZiA9IHRoaXM7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBnZXQgc3RhdGUoKSB7XG4gICAgICAgIHJldHVybiBzZWxmLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzIC8gKDEgLyA2MCkpKTtcbiAgICAgICAgY29uc3Qgc3RlcER0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnN0ZXBTaW11bGF0aW9uKHN0ZXBEdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydENhc2UoaW5kZXg6IG51bWJlcikge1xuICAgICAgICBzZWxmLmxvYWRDYXNlKGluZGV4KTtcbiAgICAgIH0sXG4gICAgICBzb2x2ZUN1cnJlbnRDYXNlKCkge1xuICAgICAgICBjb25zdCBjID0gc2VsZi5nZXRDdXJyZW50Q2FzZSgpO1xuICAgICAgICBmb3IgKGNvbnN0IHMgb2YgYy5zZW50ZW5jZXMpIHtcbiAgICAgICAgICBmb3IgKGNvbnN0IHQgb2Ygcy50b2tlbnMpIHtcbiAgICAgICAgICAgIGlmICh0LmtpbmQgPT09ICdwcm9ub3VuJykge1xuICAgICAgICAgICAgICBpZiAodC5hbWJpZ3VvdXMpIHtcbiAgICAgICAgICAgICAgICBjb25zdCBvayA9IHQuYW1iaWd1b3VzLm9wdGlvbnMuZmluZCgobykgPT4gby5pc0NvcnJlY3QpO1xuICAgICAgICAgICAgICAgIGlmIChvaykgc2VsZi5yZXBhaXJlZFNlbnRlbmNlcy5zZXQocy5pZCwgb2sucmVwYWlyZWRTZW50ZW5jZSk7XG4gICAgICAgICAgICAgIH0gZWxzZSBpZiAodC50YXJnZXROb3VuSWQgJiYgIXNlbGYuaXNQcm9ub3VuTG9ja2VkKHQuaWQpKSB7XG4gICAgICAgICAgICAgICAgc2VsZi5sb2NrZWRMaW5rcy5wdXNoKHtcbiAgICAgICAgICAgICAgICAgIHByb25vdW5JZDogdC5pZCxcbiAgICAgICAgICAgICAgICAgIG5vdW5JZDogdC50YXJnZXROb3VuSWQsXG4gICAgICAgICAgICAgICAgICBjb2xvcjogdC5jb2xvcixcbiAgICAgICAgICAgICAgICAgIGNyZWF0ZWRBdDogcGVyZm9ybWFuY2Uubm93KCksXG4gICAgICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgc2VsZi5yZW5kZXJDYXNlU2VudGVuY2VzKCk7XG4gICAgICAgIHNlbGYudXBkYXRlUHJvZ3Jlc3NCYWRnZSgpO1xuICAgICAgICBzZWxmLmNoZWNrQ2FzZUNvbXBsZXRpb24oKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBQcm9jZWVkIHdpdGggZmFsbGJhY2sgZm9udCBpZiBmb250IGxvYWRpbmcgcmVqZWN0c1xuICAgIH1cbiAgfVxuICBuZXcgUHJvbm91bkxhc2VyR2FtZSgpO1xufVxuXG5pZiAoZG9jdW1lbnQucmVhZHlTdGF0ZSA9PT0gJ2xvYWRpbmcnKSB7XG4gIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ0RPTUNvbnRlbnRMb2FkZWQnLCAoKSA9PiB2b2lkIGJvb3QoKSk7XG59IGVsc2Ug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
