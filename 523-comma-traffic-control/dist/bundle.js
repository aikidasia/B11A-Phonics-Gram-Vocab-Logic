(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-CLjOVl/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-CLjOVl/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/PlazaScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/sentences.ts
  var CATEGORY_LABELS = {
    direct_address: "Direct Address",
    series: "Lists & Series",
    dates: "Dates",
    addresses: "Addresses",
    intro_clause: "Intro Clauses"
  };
  var MAYOR_TUTORIALS = {
    mayor_1: {
      id: "mayor_1",
      category: "direct_address",
      categoryLabel: "Direct Address",
      segments: ["Welcome", "Mayor!"],
      commaSlots: [0],
      isMayorTutorial: true,
      mayorTip: "Tap the glowing slot before a name in direct address!",
      successBubble: "Thank you, Officer!",
      comicMixup: {
        headline: "WAIT\u2014WHO IS WELCOME?!",
        caption: 'Missing a comma before "Mayor!"',
        ruleTip: "Put a comma before a name when speaking directly to someone.",
        emoji: "\u{1F3A9}"
      }
    },
    mayor_2: {
      id: "mayor_2",
      category: "series",
      categoryLabel: "Lists & Series",
      segments: ["Parade flags", "horns", "and confetti!"],
      commaSlots: [0, 1],
      isMayorTutorial: true,
      mayorTip: "Separate 3 or more items in a list with commas!",
      successBubble: "What a parade!",
      comicMixup: {
        headline: "FLAG-HORN-CONFETTI BLOB!",
        caption: "The parade supplies got mashed together!",
        ruleTip: "Use commas to separate three or more items in a series.",
        emoji: "\u{1F3BA}"
      }
    },
    mayor_3: {
      id: "mayor_3",
      category: "dates",
      categoryLabel: "Dates",
      segments: ["On July 4", "1776", "we cheered."],
      commaSlots: [0, 1],
      isMayorTutorial: true,
      mayorTip: "Put commas between the day and year, and after the year!",
      successBubble: "Mark the calendar!",
      comicMixup: {
        headline: "JULY 41,776?!",
        caption: "That month has way too many days!",
        ruleTip: "Use a comma between the day and year, and after the year mid-sentence.",
        emoji: "\u{1F4C5}"
      }
    },
    mayor_4: {
      id: "mayor_4",
      category: "addresses",
      categoryLabel: "Addresses",
      segments: ["Mail to 12 Oak St", "Austin", "Texas."],
      commaSlots: [0, 1],
      isMayorTutorial: true,
      mayorTip: "Put commas between street, city, and state!",
      successBubble: "Delivered right on time!",
      comicMixup: {
        headline: "LOST IN AUSTINTEXAS ST!",
        caption: "The mail truck drove in circles!",
        ruleTip: "Separate street, city, and state with commas in an address.",
        emoji: "\u{1F4EC}"
      }
    },
    mayor_5: {
      id: "mayor_5",
      category: "intro_clause",
      categoryLabel: "Intro Clauses",
      segments: ["After the parade ended", "everyone waved."],
      commaSlots: [0],
      isMayorTutorial: true,
      mayorTip: "Place a comma right after an introductory clause!",
      successBubble: "Smooth downtown flow!",
      comicMixup: {
        headline: "THE PARADE ENDED EVERYONE?!",
        caption: "Whoa, pause after the intro phrase!",
        ruleTip: "Use a comma after an introductory clause at the start of a sentence.",
        emoji: "\u{1F6A6}"
      }
    }
  };
  var SENTENCE_BANK = [
    // --- DIRECT ADDRESS ---
    {
      id: "da_1",
      category: "direct_address",
      categoryLabel: "Direct Address",
      segments: ["Let's", "eat", "Grandma!"],
      commaSlots: [1],
      successBubble: "Yum! Dinner is served!",
      comicMixup: {
        headline: "WHOA! DON'T EAT ME!",
        caption: "Without a comma, it sounds like Grandma is dinner!",
        ruleTip: "Put a comma before a name when talking directly to someone.",
        emoji: "\u{1F475}",
        useGrandmaIcon: true
      }
    },
    {
      id: "da_2",
      category: "direct_address",
      categoryLabel: "Direct Address",
      segments: ["Please", "pass the map", "Leo."],
      commaSlots: [1],
      successBubble: "Here you go, pal!",
      comicMixup: {
        headline: "PASS THE MAP-LEO?!",
        caption: "Leo is a friend, not a type of map!",
        ruleTip: "Use a comma before a person\u2019s name at the end of a sentence.",
        emoji: "\u{1F5FA}\uFE0F"
      }
    },
    {
      id: "da_3",
      category: "direct_address",
      categoryLabel: "Direct Address",
      segments: ["Maya", "watch out", "for puddles!"],
      commaSlots: [0],
      successBubble: "Dry shoes saved!",
      comicMixup: {
        headline: "MAYA-WATCH ACTIVATED?!",
        caption: "Pause right after calling Maya\u2019s name!",
        ruleTip: "Put a comma after a name when addressing someone at the start.",
        emoji: "\u{1F4A6}"
      }
    },
    {
      id: "da_4",
      category: "direct_address",
      categoryLabel: "Direct Address",
      segments: ["Time to", "bake", "Grandpa!"],
      commaSlots: [1],
      successBubble: "Fresh cookies coming up!",
      comicMixup: {
        headline: "HEY! I AM NOT A PIE!",
        caption: "Grandpa jumped out of the kitchen in alarm!",
        ruleTip: "A comma before a name saves Grandpa from the oven!",
        emoji: "\u{1F36A}",
        useGrandmaIcon: true
      }
    },
    {
      id: "da_5",
      category: "direct_address",
      categoryLabel: "Direct Address",
      segments: ["Can you", "help me", "Coach?"],
      commaSlots: [1],
      successBubble: "Teamwork wins!",
      comicMixup: {
        headline: "HELP ME-COACH?!",
        caption: "The whistle tangled in the sentence!",
        ruleTip: "Add a comma before a title or name in direct address.",
        emoji: "\u{1F3C5}"
      }
    },
    {
      id: "da_6",
      category: "direct_address",
      categoryLabel: "Direct Address",
      segments: ["Sam", "your backpack", "is open."],
      commaSlots: [0],
      successBubble: "Zipped right up!",
      comicMixup: {
        headline: "WHO IS SAM-YOUR?!",
        caption: "Notebooks tumbled onto the crosswalk!",
        ruleTip: "Place a comma right after the name you are calling.",
        emoji: "\u{1F392}"
      }
    },
    // --- SERIES / LISTS ---
    {
      id: "sr_1",
      category: "series",
      categoryLabel: "Lists & Series",
      segments: ["I need apples", "bananas", "and milk."],
      commaSlots: [0, 1],
      successBubble: "Fresh grocery run!",
      comicMixup: {
        headline: "APPLE-BANANA-MILK SOUP!",
        caption: "All the groceries crashed into one weird smoothie!",
        ruleTip: "Put commas between items in a list of three or more.",
        emoji: "\u{1F34C}"
      }
    },
    {
      id: "sr_2",
      category: "series",
      categoryLabel: "Lists & Series",
      segments: ["We saw lions", "zebras", "and bears."],
      commaSlots: [0, 1],
      successBubble: "Best zoo trip ever!",
      comicMixup: {
        headline: "A LION-ZEBRA-BEAR?!",
        caption: "What kind of striped furry monster is that?!",
        ruleTip: "Separate each animal in the list with a comma.",
        emoji: "\u{1F981}"
      }
    },
    {
      id: "sr_3",
      category: "series",
      categoryLabel: "Lists & Series",
      segments: ["Pack hats", "gloves", "and scarves."],
      commaSlots: [0, 1],
      successBubble: "Cozy and ready!",
      comicMixup: {
        headline: "HAT-GLOVE-SCARF MONSTER!",
        caption: "Winter gear tangled in a giant knot!",
        ruleTip: "Use commas to separate three or more items in a series.",
        emoji: "\u{1F9E4}"
      }
    },
    {
      id: "sr_4",
      category: "series",
      categoryLabel: "Lists & Series",
      segments: ["She likes cooking", "her dog", "and music."],
      commaSlots: [0, 1],
      successBubble: "Happy puppy & tunes!",
      comicMixup: {
        headline: "COOKING HER DOG?!",
        caption: "The puppy gasped and hid behind a hydrant!",
        ruleTip: "Commas keep every item in a list safely separate!",
        emoji: "\u{1F436}"
      }
    },
    {
      id: "sr_5",
      category: "series",
      categoryLabel: "Lists & Series",
      segments: ["Paint red", "yellow", "and blue."],
      commaSlots: [0, 1],
      successBubble: "Bright rainbow!",
      comicMixup: {
        headline: "MUDDY BROWN PUDDLE!",
        caption: "The paint buckets collided without commas!",
        ruleTip: "Separate items in a 3-item series with commas.",
        emoji: "\u{1F3A8}"
      }
    },
    {
      id: "sr_6",
      category: "series",
      categoryLabel: "Lists & Series",
      segments: ["Dogs bark", "cats purr", "and birds sing."],
      commaSlots: [0, 1],
      successBubble: "Sweet city music!",
      comicMixup: {
        headline: "BARKING CAT-BIRDS?!",
        caption: "The neighborhood pets swapped sounds!",
        ruleTip: "Use commas between three short clauses in a series.",
        emoji: "\u{1F426}"
      }
    },
    // --- DATES ---
    {
      id: "dt_1",
      category: "dates",
      categoryLabel: "Dates",
      segments: ["Born on May 5", "2015", "in sunny Rome."],
      commaSlots: [0, 1],
      successBubble: "Happy birthday!",
      comicMixup: {
        headline: "MAY 52,015?!",
        caption: "The calendar exploded into confetti!",
        ruleTip: "Put a comma between day and year, and after the year mid-sentence.",
        emoji: "\u{1F382}"
      }
    },
    {
      id: "dt_2",
      category: "dates",
      categoryLabel: "Dates",
      segments: ["Meet us Monday", "June 8", "at noon."],
      commaSlots: [0, 1],
      successBubble: "Right on schedule!",
      comicMixup: {
        headline: "MONDAY-JUNE-8-NOON?!",
        caption: "Everyone showed up on the wrong day!",
        ruleTip: "Put a comma after the day of the week and after the date.",
        emoji: "\u23F0"
      }
    },
    {
      id: "dt_3",
      category: "dates",
      categoryLabel: "Dates",
      segments: ["School starts", "August 24", "2026."],
      commaSlots: [1],
      successBubble: "Pencils sharpened!",
      comicMixup: {
        headline: "AUGUST 242,026?!",
        caption: "Summer vacation lasted a thousand years!",
        ruleTip: "Place a comma between the day number and the year.",
        emoji: "\u{1F68C}"
      }
    },
    {
      id: "dt_4",
      category: "dates",
      categoryLabel: "Dates",
      segments: ["On October 31", "2025", "we wore capes."],
      commaSlots: [0, 1],
      successBubble: "Spooky fun!",
      comicMixup: {
        headline: "OCTOBER 312,025?!",
        caption: "The costume parade got stuck in time!",
        ruleTip: "Use commas before AND after the year inside a sentence.",
        emoji: "\u{1F383}"
      }
    },
    {
      id: "dt_5",
      category: "dates",
      categoryLabel: "Dates",
      segments: ["The fair opens", "Friday", "April 10."],
      commaSlots: [1],
      successBubble: "See you at the fair!",
      comicMixup: {
        headline: "FRIDAY-APRIL?!",
        caption: "The Ferris wheel spun backward!",
        ruleTip: "Put a comma between the weekday and the month.",
        emoji: "\u{1F3A1}"
      }
    },
    // --- ADDRESSES ---
    {
      id: "ad_1",
      category: "addresses",
      categoryLabel: "Addresses",
      segments: ["Send to 42 Pine Rd", "Denver", "Colorado."],
      commaSlots: [0, 1],
      successBubble: "Special delivery!",
      comicMixup: {
        headline: "PINE-DENVER-COLORADO?!",
        caption: "The postcard flew into a pine tree!",
        ruleTip: "Put commas between the street, city, and state.",
        emoji: "\u2709\uFE0F"
      }
    },
    {
      id: "ad_2",
      category: "addresses",
      categoryLabel: "Addresses",
      segments: ["She lives in", "Seattle", "Washington."],
      commaSlots: [1],
      successBubble: "Rainy day cozy!",
      comicMixup: {
        headline: "SEATTLEWASHINGTON?!",
        caption: "The GPS got dizzy trying to read one giant word!",
        ruleTip: "Always put a comma between a city and its state.",
        emoji: "\u{1F9ED}"
      }
    },
    {
      id: "ad_3",
      category: "addresses",
      categoryLabel: "Addresses",
      segments: ["Visit 9 Park Ave", "Boston", "MA today."],
      commaSlots: [0, 1],
      successBubble: "Welcome to the park!",
      comicMixup: {
        headline: "PARK AVE-BOSTON-MA?!",
        caption: "The tour bus missed the exit!",
        ruleTip: "Separate street, city, and state with commas.",
        emoji: "\u{1F5FA}\uFE0F"
      }
    },
    {
      id: "ad_4",
      category: "addresses",
      categoryLabel: "Addresses",
      segments: ["We drove to", "Miami", "Florida."],
      commaSlots: [1],
      successBubble: "Beach time!",
      comicMixup: {
        headline: "MIAMIFLORIDA?!",
        caption: "The road sign ran out of space!",
        ruleTip: "Use a comma between the city name and the state name.",
        emoji: "\u{1F334}"
      }
    },
    {
      id: "ad_5",
      category: "addresses",
      categoryLabel: "Addresses",
      segments: ["Ship to 88 Main St", "Chicago", "Illinois."],
      commaSlots: [0, 1],
      successBubble: "Package arrived!",
      comicMixup: {
        headline: "MAIN ST-CHICAGO?!",
        caption: "The parcel bounced off a pizza shop!",
        ruleTip: "Place commas between street, city, and state.",
        emoji: "\u{1F4E6}"
      }
    },
    // --- INTRODUCTORY CLAUSES ---
    {
      id: "ic_1",
      category: "intro_clause",
      categoryLabel: "Intro Clauses",
      segments: ["After the rain stopped", "we played", "outside."],
      commaSlots: [0],
      successBubble: "Sunshine recess!",
      comicMixup: {
        headline: "THE RAIN STOPPED WE?!",
        caption: "The sentence bumped right into the next car!",
        ruleTip: "Put a comma after an introductory clause at the start.",
        emoji: "\u{1F308}"
      }
    },
    {
      id: "ic_2",
      category: "intro_clause",
      categoryLabel: "Intro Clauses",
      segments: ["When the bell rings", "line up", "quietly."],
      commaSlots: [0],
      successBubble: "Gold star line!",
      comicMixup: {
        headline: "BELL RINGS LINE UP?!",
        caption: "The bell itself tried to stand in line!",
        ruleTip: 'Add a comma right after a "When..." introductory clause.',
        emoji: "\u{1F514}"
      }
    },
    {
      id: "ic_3",
      category: "intro_clause",
      categoryLabel: "Intro Clauses",
      segments: ["Before we eat", "wash your", "hands."],
      commaSlots: [0],
      successBubble: "Squeaky clean!",
      comicMixup: {
        headline: "WE EAT WASH?!",
        caption: "Soap bubbles floated into the soup!",
        ruleTip: 'Put a comma after an introductory "Before..." clause.',
        emoji: "\u{1F9FC}"
      }
    },
    {
      id: "ic_4",
      category: "intro_clause",
      categoryLabel: "Intro Clauses",
      segments: ["If you study hard", "you will", "shine!"],
      commaSlots: [0],
      successBubble: "A+ superstar!",
      comicMixup: {
        headline: "STUDY HARD YOU?!",
        caption: "The words piled up at the crosswalk!",
        ruleTip: 'Use a comma after an "If..." introductory clause.',
        emoji: "\u2B50"
      }
    },
    {
      id: "ic_5",
      category: "intro_clause",
      categoryLabel: "Intro Clauses",
      segments: ["While the band played", "everyone", "danced."],
      commaSlots: [0],
      successBubble: "Groovy downtown!",
      comicMixup: {
        headline: "THE BAND PLAYED EVERYONE?!",
        caption: "The tuba tried to play the dancers!",
        ruleTip: 'Place a comma after a "While..." introductory clause.',
        emoji: "\u{1F3B7}"
      }
    },
    {
      id: "ic_6",
      category: "intro_clause",
      categoryLabel: "Intro Clauses",
      segments: ["Because it snowed", "we built", "a fort."],
      commaSlots: [0],
      successBubble: "Snow day fun!",
      comicMixup: {
        headline: "IT SNOWED WE?!",
        caption: "Snowballs rolled across the avenue!",
        ruleTip: 'Put a comma after a "Because..." introductory clause.',
        emoji: "\u26C4"
      }
    }
  ];
  var SHIFTS = [
    {
      shiftNumber: 1,
      title: "SHIFT 1 \xB7 DIRECT ADDRESS",
      focusCategory: "direct_address",
      tutorialId: "mayor_1",
      convoysRequired: 5,
      baseSpeed: 68,
      hasRushWave: false,
      allowedCategories: ["direct_address", "series"]
    },
    {
      shiftNumber: 2,
      title: "SHIFT 2 \xB7 LISTS & SERIES",
      focusCategory: "series",
      tutorialId: "mayor_2",
      convoysRequired: 6,
      baseSpeed: 76,
      hasRushWave: true,
      allowedCategories: ["series", "direct_address"]
    },
    {
      shiftNumber: 3,
      title: "SHIFT 3 \xB7 CALENDAR CROSSING",
      focusCategory: "dates",
      tutorialId: "mayor_3",
      convoysRequired: 6,
      baseSpeed: 82,
      hasRushWave: true,
      allowedCategories: ["dates", "series", "direct_address"]
    },
    {
      shiftNumber: 4,
      title: "SHIFT 4 \xB7 POST OFFICE PLAZA",
      focusCategory: "addresses",
      tutorialId: "mayor_4",
      convoysRequired: 7,
      baseSpeed: 88,
      hasRushWave: true,
      allowedCategories: ["addresses", "dates", "series", "direct_address"]
    },
    {
      shiftNumber: 5,
      title: "SHIFT 5 \xB7 RUSH HOUR MASTER",
      focusCategory: "intro_clause",
      tutorialId: "mayor_5",
      convoysRequired: 8,
      baseSpeed: 94,
      hasRushWave: true,
      allowedCategories: ["intro_clause", "addresses", "dates", "series", "direct_address"]
    }
  ];
  function getShiftConfig(shiftNumber) {
    if (shiftNumber <= SHIFTS.length) {
      return SHIFTS[shiftNumber - 1];
    }
    const extra = shiftNumber - SHIFTS.length;
    return {
      shiftNumber,
      title: `SHIFT ${shiftNumber} \xB7 DOWNTOWN PRO`,
      focusCategory: "intro_clause",
      tutorialId: `mayor_${(shiftNumber - 1) % 5 + 1}`,
      convoysRequired: 8 + Math.min(extra, 4),
      baseSpeed: Math.min(126, 94 + extra * 6),
      hasRushWave: true,
      allowedCategories: ["intro_clause", "addresses", "dates", "series", "direct_address"]
    };
  }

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

  // src/systems/storage.ts
  var SAVE_KEY = "comma_traffic_records_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestStreak: 0,
    bestShift: 1,
    totalCleared: 0
  };
  async function loadRecords() {
    const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE };
    }
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
      bestStreak: Number.isFinite(raw.bestStreak) ? Math.max(0, Number(raw.bestStreak)) : 0,
      bestShift: Number.isFinite(raw.bestShift) ? Math.max(1, Number(raw.bestShift)) : 1,
      totalCleared: Number.isFinite(raw.totalCleared) ? Math.max(0, Number(raw.totalCleared)) : 0
    };
  }
  async function saveRecords(data) {
    await saveState(SAVE_KEY, data);
  }

  // src/scenes/PlazaScene.ts
  var MAX_LIVES = 5;
  var PlazaScene = class extends import_phaser.default.Scene {
    audio;
    hud;
    records = { ...DEFAULT_SAVE };
    phase = "title";
    score = 0;
    lives = MAX_LIVES;
    combo = 0;
    bestCombo = 0;
    shiftNumber = 1;
    shiftConfig = getShiftConfig(1);
    convoysClearedInShift = 0;
    rushHourActive = false;
    rushWaveTriggered = false;
    tutorialSpawnedForShift = false;
    spawnCooldown = 0;
    nextConvoyId = 1;
    simTime = 0;
    paused = false;
    usedSentenceIds = /* @__PURE__ */ new Set();
    skillStats = {
      direct_address: { correct: 0, total: 0 },
      series: { correct: 0, total: 0 },
      dates: { correct: 0, total: 0 },
      addresses: { correct: 0, total: 0 },
      intro_clause: { correct: 0, total: 0 }
    };
    layout;
    bgImage;
    officerSprite;
    officerState = "idle";
    stoplights = [];
    stoplightGlows = [];
    checkpointLine;
    ambientCars = [];
    convoys = [];
    resizeHandler;
    isCoarsePointer = false;
    constructor() {
      super({ key: "PlazaScene" });
    }
    init(data) {
      if (data?.audio) this.audio = data.audio;
      if (data?.hud) this.hud = data.hud;
      this.phase = "title";
      this.paused = false;
      this.convoys = [];
      this.ambientCars = [];
      this.stoplights = [];
      this.stoplightGlows = [];
      this.isCoarsePointer = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches === true;
    }
    preload() {
      this.load.image("plaza_bg", "assets/backgrounds/plaza_bg.png");
      this.load.image("officer", "assets/sprites/officer.png");
      this.load.image("mayor_car", "assets/sprites/mayor_car.png");
      this.load.spritesheet("vehicles", "assets/sprites/vehicles_sheet_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("props", "assets/sprites/props_sheet_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
    }
    create() {
      this.computeLayout(this.scale.width, this.scale.height);
      this.bgImage = this.add.image(0, 0, "plaza_bg").setOrigin(0, 0).setDepth(0);
      this.checkpointLine = this.add.graphics().setDepth(4);
      for (let i = 0; i < 2; i++) {
        const light = this.add.sprite(0, 0, "props", 0).setOrigin(0.5, 0.92).setDepth(15);
        const glow = this.add.circle(0, 0, 14, 2278750, 0).setDepth(16);
        this.stoplights.push(light);
        this.stoplightGlows.push(glow);
      }
      this.officerSprite = this.add.image(0, 0, "officer").setOrigin(0.5, 0.88).setDepth(18);
      this.applyLayout();
      this.spawnAmbientTraffic();
      this.input.keyboard?.on("keydown", (ev) => {
        if (this.phase !== "playing" || this.paused) return;
        if (ev.key >= "1" && ev.key <= "5") {
          const idx = parseInt(ev.key, 10) - 1;
          this.toggleFrontSlot(idx);
        } else if (ev.code === "Space" || ev.code === "Enter") {
          ev.preventDefault();
          if (this.clearAllJams() === 0) {
            this.boostFrontConvoy();
          }
        }
      });
      this.resizeHandler = (gameSize) => {
        this.computeLayout(gameSize.width, gameSize.height);
        this.applyLayout();
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
      loadRecords().then((rec) => {
        this.records = rec;
        this.hud?.updateTitleBest(rec.highScore, rec.bestShift);
      });
      this.hud?.setPhase("title");
      this.hud?.setMuted(this.audio?.isMuted() ?? false);
    }
    computeLayout(viewW, viewH) {
      const w = Math.max(320, viewW);
      const h = Math.max(240, viewH);
      const bgScale = Math.max(w / 2048, h / 1024);
      const bgW = 2048 * bgScale;
      const bgH = 1024 * bgScale;
      const bgLeft = (w - bgW) / 2;
      const bgTop = (h - bgH) / 2;
      const upperY = import_phaser.default.Math.Clamp(bgTop + 0.425 * bgH, h * 0.3, h * 0.48);
      const lowerY = import_phaser.default.Math.Clamp(bgTop + 0.685 * bgH, h * 0.6, h * 0.78);
      const checkpointX = import_phaser.default.Math.Clamp(bgLeft + 0.275 * bgW, w * 0.17, w * 0.31);
      const slotSpacing = import_phaser.default.Math.Clamp(w * 0.225, 165, 270);
      const uiScale = import_phaser.default.Math.Clamp(Math.min(w / 1280, h / 720), 0.62, 1.12);
      this.layout = {
        viewW: w,
        viewH: h,
        bgScale,
        bgW,
        bgH,
        bgLeft,
        bgTop,
        laneY: [upperY, lowerY],
        checkpointX,
        spawnX: w - 40,
        despawnX: -320,
        slotSpacing,
        uiScale
      };
    }
    applyLayout() {
      const L = this.layout;
      this.bgImage.setPosition(L.bgLeft, L.bgTop).setScale(L.bgScale);
      this.checkpointLine.clear();
      this.checkpointLine.lineStyle(4, 16763432, 0.7);
      const lineTop = L.laneY[0] - 52 * L.uiScale;
      const lineBot = L.laneY[1] + 52 * L.uiScale;
      for (let y = lineTop; y < lineBot; y += 18) {
        this.checkpointLine.beginPath();
        this.checkpointLine.moveTo(L.checkpointX, y);
        this.checkpointLine.lineTo(L.checkpointX, Math.min(y + 10, lineBot));
        this.checkpointLine.strokePath();
      }
      const lightScale = 0.46 * L.uiScale;
      const upperLightY = L.laneY[0] - 58 * L.uiScale;
      const lowerLightY = L.laneY[1] + 92 * L.uiScale;
      this.stoplights[0].setPosition(L.checkpointX - 8 * L.uiScale, upperLightY).setScale(lightScale);
      this.stoplights[1].setPosition(L.checkpointX - 8 * L.uiScale, lowerLightY).setScale(lightScale);
      this.stoplightGlows[0].setPosition(this.stoplights[0].x, upperLightY - 46 * L.uiScale);
      this.stoplightGlows[1].setPosition(this.stoplights[1].x, lowerLightY - 46 * L.uiScale);
      const officerX = import_phaser.default.Math.Clamp(L.bgLeft + 0.215 * L.bgW, L.viewW * 0.11, L.checkpointX - 30);
      const officerY = (L.laneY[0] + L.laneY[1]) * 0.5 + 8 * L.uiScale;
      this.officerSprite.setPosition(officerX, officerY).setScale(0.3 * L.uiScale);
      for (const convoy of this.convoys) {
        this.layoutConvoyVisuals(convoy, 0);
      }
    }
    spawnAmbientTraffic() {
      this.clearAmbientTraffic();
      const L = this.layout;
      for (let i = 0; i < 4; i++) {
        const lane = i % 2;
        const frame = i % 4;
        const x = L.viewW * 0.25 + i * (L.viewW * 0.24);
        const sp = this.add.sprite(x, L.laneY[lane], "vehicles", frame).setOrigin(0.5, 0.72).setScale(0.28 * L.uiScale).setDepth(10 + lane);
        this.ambientCars.push({ sprite: sp, lane, speed: 78 + i * 14 });
      }
    }
    clearAmbientTraffic() {
      for (const c of this.ambientCars) {
        c.sprite.destroy();
      }
      this.ambientCars = [];
    }
    // --- PUBLIC GAMEPLAY CONTROLS ---
    startNewGame() {
      this.audio?.unlockAndStartBgm();
      this.audio?.playClick();
      this.clearAmbientTraffic();
      this.destroyAllConvoys();
      this.phase = "playing";
      this.paused = false;
      this.score = 0;
      this.lives = MAX_LIVES;
      this.combo = 0;
      this.bestCombo = 0;
      this.shiftNumber = 1;
      this.shiftConfig = getShiftConfig(1);
      this.convoysClearedInShift = 0;
      this.rushHourActive = false;
      this.rushWaveTriggered = false;
      this.tutorialSpawnedForShift = false;
      this.spawnCooldown = 0.25;
      this.usedSentenceIds.clear();
      this.skillStats = {
        direct_address: { correct: 0, total: 0 },
        series: { correct: 0, total: 0 },
        dates: { correct: 0, total: 0 },
        addresses: { correct: 0, total: 0 },
        intro_clause: { correct: 0, total: 0 }
      };
      this.hud.setPhase("playing");
      this.syncHud();
      this.startShift(1);
    }
    startShift(num) {
      this.shiftNumber = num;
      this.shiftConfig = getShiftConfig(num);
      this.convoysClearedInShift = 0;
      this.rushHourActive = false;
      this.rushWaveTriggered = false;
      this.tutorialSpawnedForShift = false;
      this.spawnCooldown = 0.3;
      this.syncHud();
      this.hud.showToast(`MAYOR'S VISIT \xB7 SHIFT ${num}`, "mayor", 2e3);
      this.hud.setTip(
        "MAYOR'S VISIT",
        MAYOR_TUTORIALS[this.shiftConfig.tutorialId]?.mayorTip ?? "Tap the glowing slot between cars to drop a comma yield sign!",
        "mayor"
      );
    }
    boostFrontConvoy() {
      if (this.phase !== "playing") return;
      const front = this.getFrontActionableConvoy();
      if (!front || front.status !== "approaching") return;
      if (!front.boosted) {
        front.boosted = true;
        front.speed = Math.max(front.speed * 2.5, 290);
        this.audio?.playClick();
      }
    }
    toggleFrontSlot(slotIndex) {
      if (this.phase !== "playing") return false;
      const front = this.getFrontActionableConvoy();
      if (!front) return false;
      const slot = front.slots[slotIndex];
      if (!slot) return false;
      this.toggleSlot(front, slot);
      return true;
    }
    clearAllJams() {
      let cleared = 0;
      for (const c of this.convoys) {
        if (c.status === "jammed") {
          this.resolveJam(c);
          cleared++;
        }
      }
      return cleared;
    }
    setPaused(p) {
      this.paused = p;
    }
    getStateSnapshot() {
      return {
        screen: this.phase,
        score: this.score,
        highScore: Math.max(this.records.highScore, this.score),
        lives: this.lives,
        maxLives: MAX_LIVES,
        combo: this.combo,
        bestCombo: this.bestCombo,
        shift: this.shiftNumber,
        convoysClearedInShift: this.convoysClearedInShift,
        convoysTargetInShift: this.shiftConfig.convoysRequired,
        rushHourActive: this.rushHourActive,
        activeConvoys: this.convoys.length,
        jammedConvoys: this.convoys.filter((c) => c.status === "jammed").length,
        player: {
          x: Math.round(this.officerSprite?.x ?? 0),
          y: Math.round(this.officerSprite?.y ?? 0),
          state: this.officerState
        }
      };
    }
    // --- SIMULATION LOOP ---
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      if (this.paused) return;
      this.simTime += dt;
      if (this.officerSprite) {
        const baseScale = 0.3 * this.layout.uiScale;
        const bob = Math.sin(this.simTime * 3.8) * 0.012;
        this.officerSprite.setScale(baseScale * (1 - bob * 0.5), baseScale * (1 + bob));
      }
      if (this.phase === "title") {
        this.updateAmbientTraffic(dt);
        return;
      }
      if (this.phase !== "playing") return;
      this.spawnCooldown -= dt;
      if (this.spawnCooldown <= 0) {
        this.trySpawnNextConvoy();
      }
      for (let i = this.convoys.length - 1; i >= 0; i--) {
        const c = this.convoys[i];
        this.updateConvoy(c, dt);
        if (c.leadX + c.vehicles.length * this.layout.slotSpacing < this.layout.despawnX) {
          this.destroyConvoy(c);
          this.convoys.splice(i, 1);
        }
      }
    }
    updateAmbientTraffic(dt) {
      const L = this.layout;
      for (const car of this.ambientCars) {
        car.sprite.x -= car.speed * dt;
        car.sprite.y = L.laneY[car.lane] + Math.sin(this.simTime * 8 + car.speed) * 2;
        if (car.sprite.x < -140) {
          car.sprite.x = L.viewW + 140;
        }
      }
    }
    trySpawnNextConvoy() {
      if (!this.tutorialSpawnedForShift) {
        if (this.convoys.length > 0) return;
        this.tutorialSpawnedForShift = true;
        const tut = MAYOR_TUTORIALS[this.shiftConfig.tutorialId] ?? MAYOR_TUTORIALS.mayor_1;
        this.spawnConvoy(tut, 0);
        this.spawnCooldown = 1;
        return;
      }
      if (this.convoys.some((c) => c.prompt.isMayorTutorial && c.status !== "passed")) {
        return;
      }
      if (this.shiftConfig.hasRushWave && !this.rushWaveTriggered && this.convoysClearedInShift >= Math.floor(this.shiftConfig.convoysRequired * 0.5)) {
        this.rushWaveTriggered = true;
        this.rushHourActive = true;
        this.audio?.playRush();
        this.hud.showToast("RUSH HOUR WAVE! DOUBLE LANES!", "rush", 2300);
        this.hud.setTip(
          "RUSH HOUR!",
          "Both lanes are rolling faster! Drop commas before cars reach the crosswalk!",
          "rush"
        );
      }
      const maxConcurrent = this.rushHourActive ? 2 : 1;
      const activeNonPassed = this.convoys.filter((c) => c.status !== "passed");
      if (activeNonPassed.length >= maxConcurrent) return;
      const lane0Busy = this.convoys.some((c) => c.lane === 0 && c.status !== "passed");
      const lane1Busy = this.convoys.some((c) => c.lane === 1 && c.status !== "passed");
      let lane = null;
      if (!lane0Busy && !lane1Busy) {
        lane = this.convoysClearedInShift % 2 === 0 ? 0 : 1;
      } else if (!lane0Busy) {
        lane = 0;
      } else if (!lane1Busy) {
        lane = 1;
      }
      if (lane === null) return;
      const prompt = this.pickNextSentence();
      this.spawnConvoy(prompt, lane);
      this.spawnCooldown = this.rushHourActive ? 2.4 : 1.1;
      if (!this.rushHourActive) {
        this.hud.setTip(
          prompt.categoryLabel.toUpperCase(),
          this.isCoarsePointer ? "Tap the road slots between cars to drop comma yield signs!" : "Click road slots (or press 1\u20132) to place commas. Press Space to boost!",
          "default"
        );
      }
    }
    pickNextSentence() {
      const allowed = this.shiftConfig.allowedCategories;
      const focus = this.shiftConfig.focusCategory;
      const pool = SENTENCE_BANK.filter((s) => allowed.includes(s.category));
      const fresh = pool.filter((s) => !this.usedSentenceIds.has(s.id));
      const source = fresh.length > 0 ? fresh : pool;
      if (fresh.length === 0) {
        this.usedSentenceIds.clear();
      }
      const focusPool = source.filter((s) => s.category === focus);
      const useFocus = focusPool.length > 0 && Math.random() < 0.58;
      const chosenList = useFocus ? focusPool : source;
      const pick = chosenList[Math.floor(Math.random() * chosenList.length)] ?? SENTENCE_BANK[0];
      this.usedSentenceIds.add(pick.id);
      return pick;
    }
    spawnConvoy(prompt, lane) {
      const L = this.layout;
      const baseSpeed = prompt.isMayorTutorial ? 92 : (this.shiftConfig.baseSpeed + 14) * (this.rushHourActive ? 1.24 : 1);
      const convoy = {
        id: this.nextConvoyId++,
        lane,
        prompt,
        leadX: L.spawnX,
        speed: baseSpeed,
        baseSpeed,
        boosted: false,
        status: "approaching",
        jamTimer: 0,
        vehicles: [],
        slots: []
      };
      const depthBase = lane === 0 ? 22 : 36;
      prompt.segments.forEach((word, i) => {
        const container = this.add.container(0, 0).setDepth(depthBase + i * 0.1);
        let sprite;
        if (prompt.isMayorTutorial && i === 0) {
          sprite = this.add.image(0, 14 * L.uiScale, "mayor_car").setOrigin(0.5, 0.72);
          sprite.setScale(0.38 * L.uiScale);
        } else {
          const frame = (convoy.id + i) % 4;
          sprite = this.add.sprite(0, 14 * L.uiScale, "vehicles", frame).setOrigin(0.5, 0.72);
          sprite.setScale(0.29 * L.uiScale);
        }
        const fontSize = Math.round(import_phaser.default.Math.Clamp(18 * L.uiScale, 14, 21));
        const plaqueText = this.add.text(0, -50 * L.uiScale, word, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: `${fontSize}px`,
          fontStyle: "bold",
          color: "#172542",
          align: "center"
        }).setOrigin(0.5);
        const padX = 14 * L.uiScale;
        const padY = 8 * L.uiScale;
        const w = Math.max(76 * L.uiScale, plaqueText.width + padX * 2);
        const h = plaqueText.height + padY * 2;
        const plaqueBg = this.add.graphics();
        const fillCol = prompt.isMayorTutorial ? 16708551 : 16775660;
        const strokeCol = prompt.isMayorTutorial ? 8141549 : 1516866;
        plaqueBg.fillStyle(1516866, 0.32);
        plaqueBg.fillRoundedRect(-w / 2 + 2, -50 * L.uiScale - h / 2 + 4, w, h, 10);
        plaqueBg.fillStyle(fillCol, 1);
        plaqueBg.lineStyle(3, strokeCol, 1);
        plaqueBg.fillRoundedRect(-w / 2, -50 * L.uiScale - h / 2, w, h, 10);
        plaqueBg.strokeRoundedRect(-w / 2, -50 * L.uiScale - h / 2, w, h, 10);
        plaqueBg.fillStyle(fillCol, 1);
        plaqueBg.fillTriangle(-6, -50 * L.uiScale + h / 2 - 1, 6, -50 * L.uiScale + h / 2 - 1, 0, -50 * L.uiScale + h / 2 + 7);
        container.add([sprite, plaqueBg, plaqueText]);
        convoy.vehicles.push({ container, sprite, plaqueBg, plaqueText, wordWidth: w });
      });
      for (let i = 0; i < prompt.segments.length - 1; i++) {
        const container = this.add.container(0, 0).setDepth(depthBase + 4);
        const ring = this.add.graphics();
        const signSprite = this.add.sprite(0, -6 * L.uiScale, "props", 1).setOrigin(0.5, 0.62).setScale(0.34 * L.uiScale).setVisible(false);
        const isNeededInTut = prompt.isMayorTutorial && prompt.commaSlots.includes(i);
        const hintLabel = isNeededInTut ? "," : this.isCoarsePointer ? "," : `${i + 1}`;
        const hintText = this.add.text(0, isNeededInTut ? -3 * L.uiScale : 0, hintLabel, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: `${Math.round((isNeededInTut ? 28 : 18) * L.uiScale)}px`,
          color: isNeededInTut ? "#ffffff" : "#fef08a",
          stroke: "#172542",
          strokeThickness: 3
        }).setOrigin(0.5);
        const hitSize = Math.max(58, Math.round(66 * L.uiScale));
        const hitZone = this.add.zone(0, 0, hitSize, hitSize).setOrigin(0.5).setInteractive({ useHandCursor: true });
        container.add([ring, signSprite, hintText, hitZone]);
        const slotObj = {
          index: i,
          active: false,
          container,
          ring,
          signSprite,
          hintText,
          hitZone
        };
        this.redrawSlotRing(slotObj, convoy);
        hitZone.on("pointerdown", () => {
          if (this.phase !== "playing" || this.paused) return;
          if (convoy.status === "jammed") {
            this.resolveJam(convoy);
            return;
          }
          if (convoy.status === "approaching" || convoy.status === "mayor_wait") {
            this.toggleSlot(convoy, slotObj);
          }
        });
        convoy.slots.push(slotObj);
      }
      this.layoutConvoyVisuals(convoy, 0);
      this.convoys.push(convoy);
    }
    redrawSlotRing(slot, convoy, state = "normal") {
      const r = Math.round(25 * this.layout.uiScale);
      slot.ring.clear();
      const isTutTarget = convoy.prompt.isMayorTutorial && convoy.prompt.commaSlots.includes(slot.index) && !slot.active;
      if (state === "error") {
        slot.ring.fillStyle(16734558, 0.85);
        slot.ring.lineStyle(3.5, 16777215, 1);
        slot.ring.fillCircle(0, 0, r);
        slot.ring.strokeCircle(0, 0, r);
        return;
      }
      if (state === "good") {
        slot.ring.fillStyle(2278750, 0.85);
        slot.ring.lineStyle(3.5, 16777215, 1);
        slot.ring.fillCircle(0, 0, r);
        slot.ring.strokeCircle(0, 0, r);
        return;
      }
      if (slot.active) {
        slot.ring.fillStyle(1516866, 0.45);
        slot.ring.fillEllipse(0, 14 * this.layout.uiScale, r * 1.7, r * 0.65);
      } else if (isTutTarget) {
        slot.ring.fillStyle(2278750, 0.88);
        slot.ring.lineStyle(4, 16777215, 1);
        slot.ring.fillCircle(0, 0, r + 3);
        slot.ring.strokeCircle(0, 0, r + 3);
      } else {
        slot.ring.fillStyle(1516866, 0.65);
        slot.ring.lineStyle(3, 16763432, 0.95);
        slot.ring.fillCircle(0, 0, r);
        slot.ring.strokeCircle(0, 0, r);
      }
    }
    toggleSlot(convoy, slot) {
      slot.active = !slot.active;
      slot.signSprite.setVisible(slot.active);
      slot.hintText.setVisible(!slot.active);
      this.redrawSlotRing(slot, convoy);
      if (slot.active) {
        this.audio?.playCommaOn();
        slot.signSprite.setScale(0.08 * this.layout.uiScale);
        this.tweens.add({
          targets: slot.signSprite,
          scale: 0.3 * this.layout.uiScale,
          duration: 160,
          ease: "Back.Out"
        });
      } else {
        this.audio?.playCommaOff();
      }
      if (convoy.status === "mayor_wait" && this.isConvoyCorrect(convoy)) {
        this.handleConvoySuccess(convoy);
      }
    }
    updateConvoy(convoy, dt) {
      const L = this.layout;
      if (convoy.status === "approaching") {
        convoy.leadX -= convoy.speed * dt;
        if (convoy.leadX <= L.checkpointX) {
          convoy.leadX = L.checkpointX;
          this.evaluateConvoyAtCheckpoint(convoy);
        }
      } else if (convoy.status === "mayor_wait") {
        convoy.leadX = L.checkpointX;
      } else if (convoy.status === "jammed") {
        convoy.jamTimer += dt;
        if (convoy.jamTimer >= 7.5) {
          this.resolveJam(convoy);
        }
      } else if (convoy.status === "clearing" || convoy.status === "passed") {
        convoy.leadX -= convoy.speed * dt;
      }
      this.layoutConvoyVisuals(convoy, this.simTime);
    }
    layoutConvoyVisuals(convoy, t) {
      const L = this.layout;
      const laneY = L.laneY[convoy.lane];
      const spacing = convoy.status === "jammed" ? L.slotSpacing * 0.84 : L.slotSpacing;
      convoy.vehicles.forEach((v, i) => {
        const vx = convoy.leadX + i * spacing;
        const bounce = convoy.status === "jammed" ? Math.sin(t * 28 + i * 2) * 1.6 : convoy.status === "mayor_wait" ? Math.sin(t * 4 + i) * 1.2 : Math.sin(t * 10 + i * 1.4) * 2.2;
        v.container.setPosition(vx, laneY + bounce);
        v.sprite.setRotation(convoy.status === "jammed" ? i % 2 === 0 ? -0.06 : 0.06 : 0);
      });
      convoy.slots.forEach((s, i) => {
        const midX = convoy.leadX + (i + 0.5) * spacing;
        const pulse = convoy.prompt.isMayorTutorial && convoy.prompt.commaSlots.includes(i) && !s.active ? 1 + Math.sin(t * 7) * 0.1 : 1;
        s.container.setPosition(midX, laneY + 2 * L.uiScale);
        s.container.setScale(pulse);
      });
      if (convoy.bubbleContainer) {
        const bx = import_phaser.default.Math.Clamp(
          convoy.leadX + spacing * 0.6,
          Math.min(L.viewW * 0.5, 210 * L.uiScale),
          L.viewW - 210 * L.uiScale
        );
        const by = Math.max(96 * L.uiScale, laneY - 122 * L.uiScale);
        convoy.bubbleContainer.setPosition(bx, by);
      }
    }
    isConvoyCorrect(convoy) {
      const expected = new Set(convoy.prompt.commaSlots);
      for (const s of convoy.slots) {
        if (expected.has(s.index) !== s.active) {
          return false;
        }
      }
      return true;
    }
    evaluateConvoyAtCheckpoint(convoy) {
      const correct = this.isConvoyCorrect(convoy);
      if (convoy.prompt.isMayorTutorial && !correct) {
        convoy.status = "mayor_wait";
        this.flashStoplight(convoy.lane, 16763432);
        this.hud.setTip(
          "MAYOR'S VISIT",
          convoy.prompt.mayorTip ?? "Tap the green glowing slot to drop the comma!",
          "mayor"
        );
        return;
      }
      const stat = this.skillStats[convoy.prompt.category];
      stat.total += 1;
      if (correct) {
        stat.correct += 1;
        this.handleConvoySuccess(convoy);
      } else {
        this.handleConvoyJam(convoy);
      }
    }
    handleConvoySuccess(convoy) {
      convoy.status = "passed";
      convoy.speed = Math.max(convoy.baseSpeed * 3.4, 340);
      this.combo += 1;
      this.bestCombo = Math.max(this.bestCombo, this.combo);
      const speedBonus = convoy.boosted ? 50 : 0;
      const points = 100 * Math.min(this.combo, 5) + speedBonus;
      this.score += points;
      this.convoysClearedInShift += 1;
      this.audio?.playSuccess(this.combo);
      this.flashStoplight(convoy.lane, 2278750);
      this.officerCelebrate();
      for (const s of convoy.slots) {
        if (s.active) this.redrawSlotRing(s, convoy, "good");
      }
      this.spawnFloatingBubble(
        convoy.leadX + 70,
        this.layout.laneY[convoy.lane] - 96 * this.layout.uiScale,
        `${convoy.prompt.successBubble}  +${points}`,
        2278750
      );
      if (this.score > this.records.highScore || this.bestCombo > this.records.bestStreak) {
        this.records.highScore = Math.max(this.records.highScore, this.score);
        this.records.bestStreak = Math.max(this.records.bestStreak, this.bestCombo);
        this.records.bestShift = Math.max(this.records.bestShift, this.shiftNumber);
        this.records.totalCleared += 1;
        saveRecords(this.records);
      }
      this.syncHud();
      if (this.convoysClearedInShift >= this.shiftConfig.convoysRequired) {
        this.hud.showToast(`SHIFT ${this.shiftNumber} COMPLETE! +250`, "success", 2e3);
        this.score += 250;
        this.lives = Math.min(MAX_LIVES, this.lives + 1);
        this.startShift(this.shiftNumber + 1);
      }
    }
    handleConvoyJam(convoy) {
      convoy.status = "jammed";
      convoy.speed = 0;
      convoy.jamTimer = 0;
      this.combo = 0;
      this.lives = Math.max(0, this.lives - 1);
      this.audio?.playJam();
      this.flashStoplight(convoy.lane, 16734558);
      this.cameras.main.shake(220, 7e-3);
      this.officerState = "surprised";
      this.time.delayedCall(600, () => {
        this.officerState = "idle";
      });
      const expected = new Set(convoy.prompt.commaSlots);
      for (const s of convoy.slots) {
        if (expected.has(s.index) !== s.active) {
          this.redrawSlotRing(s, convoy, "error");
        }
      }
      this.createComicMisunderstandingBubble(convoy);
      this.syncHud();
      if (this.lives <= 0) {
        this.time.delayedCall(1200, () => {
          if (this.phase === "playing" && this.lives <= 0) {
            this.triggerGameOver();
          }
        });
      }
    }
    createComicMisunderstandingBubble(convoy) {
      const L = this.layout;
      const mix = convoy.prompt.comicMixup;
      const c = this.add.container(0, 0).setDepth(60);
      const bw = Math.round(import_phaser.default.Math.Clamp(390 * L.uiScale, 285, 420));
      const bh = Math.round(import_phaser.default.Math.Clamp(118 * L.uiScale, 98, 126));
      const bg = this.add.graphics();
      bg.fillStyle(1516866, 0.4);
      bg.fillRoundedRect(-bw / 2 + 4, -bh / 2 + 5, bw, bh, 18);
      bg.fillStyle(16775660, 1);
      bg.lineStyle(4, 16734558, 1);
      bg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 18);
      bg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 18);
      bg.fillStyle(16775660, 1);
      bg.fillTriangle(-12, bh / 2 - 2, 12, bh / 2 - 2, 0, bh / 2 + 12);
      c.add(bg);
      const iconX = -bw / 2 + 42 * L.uiScale;
      if (mix.useGrandmaIcon) {
        const grandma = this.add.sprite(iconX, -4 * L.uiScale, "props", 2).setScale(0.28 * L.uiScale);
        c.add(grandma);
      } else {
        const badge = this.add.circle(iconX, -4 * L.uiScale, 26 * L.uiScale, 16704226);
        badge.setStrokeStyle(3, 16734558);
        const em = this.add.text(iconX, -4 * L.uiScale, mix.emoji, {
          fontSize: `${Math.round(28 * L.uiScale)}px`
        }).setOrigin(0.5);
        c.add([badge, em]);
      }
      const textX = -bw / 2 + 82 * L.uiScale;
      const wrapW = bw - 96 * L.uiScale;
      const headTxt = this.add.text(textX, -bh / 2 + 10 * L.uiScale, mix.headline, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: `${Math.round(18 * L.uiScale)}px`,
        color: "#dc2626",
        wordWrap: { width: wrapW }
      });
      const capTxt = this.add.text(textX, -bh / 2 + 34 * L.uiScale, mix.ruleTip, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: `${Math.round(13 * L.uiScale)}px`,
        fontStyle: "bold",
        color: "#1e293b",
        wordWrap: { width: wrapW }
      });
      const ctaTxt = this.add.text(0, bh / 2 - 18 * L.uiScale, "TAP HERE TO CLEAR JAM & FIX COMMAS!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: `${Math.round(13 * L.uiScale)}px`,
        color: "#ffffff",
        backgroundColor: "#ff595e",
        padding: { left: 10, right: 10, top: 3, bottom: 3 }
      }).setOrigin(0.5);
      const hit = this.add.zone(0, 0, bw + 20, bh + 20).setOrigin(0.5).setInteractive({ useHandCursor: true });
      hit.on("pointerdown", () => {
        if (convoy.status === "jammed") {
          this.resolveJam(convoy);
        }
      });
      c.add([headTxt, capTxt, ctaTxt, hit]);
      c.setScale(0.3);
      this.tweens.add({
        targets: c,
        scale: 1,
        duration: 210,
        ease: "Back.Out"
      });
      convoy.bubbleContainer = c;
      convoy.clearHitZone = hit;
    }
    resolveJam(convoy) {
      if (convoy.status !== "jammed") return;
      convoy.status = "clearing";
      convoy.speed = 290;
      const expected = new Set(convoy.prompt.commaSlots);
      for (const s of convoy.slots) {
        s.active = expected.has(s.index);
        s.signSprite.setVisible(s.active);
        s.hintText.setVisible(false);
        this.redrawSlotRing(s, convoy, s.active ? "good" : "normal");
      }
      if (convoy.bubbleContainer) {
        convoy.bubbleContainer.destroy();
        convoy.bubbleContainer = void 0;
      }
      this.audio?.playClear();
      this.flashStoplight(convoy.lane, 2278750);
    }
    triggerGameOver() {
      this.phase = "gameover";
      this.records.highScore = Math.max(this.records.highScore, this.score);
      this.records.bestStreak = Math.max(this.records.bestStreak, this.bestCombo);
      this.records.bestShift = Math.max(this.records.bestShift, this.shiftNumber);
      saveRecords(this.records);
      this.hud.showGameOver({
        score: this.score,
        highScore: this.records.highScore,
        bestCombo: this.bestCombo,
        stats: this.skillStats
      });
    }
    spawnFloatingBubble(x, y, text, color) {
      const L = this.layout;
      const clampedX = import_phaser.default.Math.Clamp(x, 120, L.viewW - 140);
      const clampedY = import_phaser.default.Math.Clamp(y, 82, L.viewH - 90);
      const label = this.add.text(clampedX, clampedY, text, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: `${Math.round(19 * L.uiScale)}px`,
        color: "#ffffff",
        backgroundColor: `#${color.toString(16).padStart(6, "0")}`,
        stroke: "#172542",
        strokeThickness: 4,
        padding: { left: 12, right: 12, top: 5, bottom: 5 }
      }).setOrigin(0.5).setDepth(65);
      this.tweens.add({
        targets: label,
        y: clampedY - 46 * L.uiScale,
        alpha: 0,
        duration: 1050,
        ease: "Cubic.Out",
        onComplete: () => label.destroy()
      });
    }
    flashStoplight(lane, color) {
      const glow = this.stoplightGlows[lane];
      if (!glow) return;
      glow.setFillStyle(color, 0.9);
      glow.setScale(1.3);
      this.tweens.add({
        targets: glow,
        alpha: 0,
        scale: 0.7,
        duration: 650,
        ease: "Quad.Out",
        onStart: () => glow.setAlpha(0.9)
      });
    }
    officerCelebrate() {
      this.officerState = "cheer";
      const startY = this.officerSprite.y;
      this.tweens.add({
        targets: this.officerSprite,
        y: startY - 12 * this.layout.uiScale,
        duration: 140,
        yoyo: true,
        ease: "Quad.Out",
        onComplete: () => {
          this.officerState = "idle";
        }
      });
    }
    getFrontActionableConvoy() {
      const candidates = this.convoys.filter(
        (c) => c.status === "approaching" || c.status === "mayor_wait"
      );
      candidates.sort((a, b) => a.leadX - b.leadX);
      return candidates[0];
    }
    destroyConvoy(convoy) {
      for (const v of convoy.vehicles) v.container.destroy();
      for (const s of convoy.slots) s.container.destroy();
      if (convoy.bubbleContainer) convoy.bubbleContainer.destroy();
    }
    destroyAllConvoys() {
      for (const c of this.convoys) {
        this.destroyConvoy(c);
      }
      this.convoys = [];
    }
    syncHud() {
      this.hud.updateHud({
        score: this.score,
        combo: this.combo,
        lives: this.lives,
        maxLives: MAX_LIVES,
        shiftTitle: this.shiftConfig.title,
        cleared: this.convoysClearedInShift,
        target: this.shiftConfig.convoysRequired
      });
    }
  };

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

  // src/systems/audio.ts
  var GameAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.38,
        sfxVolume: 0.85,
        muteStorageKey: "comma_traffic_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load({
        bgm: "assets/audio/bgm_city.mp3",
        comma_on: "assets/audio/sfx_comma_on.wav",
        comma_off: "assets/audio/sfx_comma_off.wav",
        success: "assets/audio/sfx_success.wav",
        jam: "assets/audio/sfx_jam.wav",
        clear: "assets/audio/sfx_clear.wav",
        rush: "assets/audio/sfx_rush.wav",
        click: "assets/audio/sfx_click.wav"
      });
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
      }
    }
    toggleMute() {
      this.mgr.unlock();
      this.mgr.toggleMute();
      return this.mgr.isMuted();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    playCommaOn() {
      this.mgr.playSfx("comma_on", { volume: 0.9, jitter: 0.05 });
    }
    playCommaOff() {
      this.mgr.playSfx("comma_off", { volume: 0.75, jitter: 0.05 });
    }
    playSuccess(combo = 1) {
      const rate = Math.min(1.22, 1 + (combo - 1) * 0.035);
      this.mgr.playSfx("success", { volume: 0.9, rate });
    }
    playJam() {
      this.mgr.playSfx("jam", { volume: 0.92 });
    }
    playClear() {
      this.mgr.playSfx("clear", { volume: 0.85 });
    }
    playRush() {
      this.mgr.playSfx("rush", { volume: 0.9 });
    }
    playClick() {
      this.mgr.playSfx("click", { volume: 0.75 });
    }
  };

  // src/systems/hud.ts
  var HudController = class {
    hudTop;
    hudBottom;
    scoreEl;
    comboEl;
    shiftTitleEl;
    progressTextEl;
    progressFillEl;
    heartsEl;
    tipBadgeEl;
    tipTextEl;
    toastEl;
    titleOverlay;
    titleBestEl;
    gameoverOverlay;
    goScoreEl;
    goBestEl;
    goStreakEl;
    goSkillsEl;
    btnMute;
    btnStart;
    btnRestart;
    btnGo;
    toastTimer = null;
    isCoarsePointer;
    constructor(callbacks) {
      this.hudTop = document.getElementById("hud-top");
      this.hudBottom = document.getElementById("hud-bottom");
      this.scoreEl = document.getElementById("hud-score");
      this.comboEl = document.getElementById("hud-combo");
      this.shiftTitleEl = document.getElementById("hud-shift-title");
      this.progressTextEl = document.getElementById("hud-progress-text");
      this.progressFillEl = document.getElementById("hud-progress-fill");
      this.heartsEl = document.getElementById("hud-hearts");
      this.tipBadgeEl = document.getElementById("tip-badge");
      this.tipTextEl = document.getElementById("tip-text");
      this.toastEl = document.getElementById("center-toast");
      this.titleOverlay = document.getElementById("title-overlay");
      this.titleBestEl = document.getElementById("title-best");
      this.gameoverOverlay = document.getElementById("gameover-overlay");
      this.goScoreEl = document.getElementById("go-score");
      this.goBestEl = document.getElementById("go-best");
      this.goStreakEl = document.getElementById("go-streak");
      this.goSkillsEl = document.getElementById("go-skills");
      this.btnMute = document.getElementById("btn-mute");
      this.btnStart = document.getElementById("btn-start");
      this.btnRestart = document.getElementById("btn-restart");
      this.btnGo = document.getElementById("btn-go");
      this.isCoarsePointer = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches === true;
      this.btnStart.addEventListener("click", () => callbacks.onStart());
      this.btnRestart.addEventListener("click", () => callbacks.onRestart());
      this.btnGo.addEventListener("click", () => callbacks.onBoost());
      this.btnMute.addEventListener("click", () => {
        const muted = callbacks.onToggleMute();
        this.setMuted(muted);
      });
      this.titleOverlay.addEventListener("pointerdown", (e) => {
        if (e.target === this.titleOverlay) {
          callbacks.onStart();
        }
      });
    }
    setMuted(muted) {
      this.btnMute.textContent = muted ? "MUTED" : "SFX ON";
    }
    setPhase(phase) {
      this.titleOverlay.classList.toggle("visible", phase === "title");
      this.gameoverOverlay.classList.toggle("visible", phase === "gameover");
      this.hudTop.classList.toggle("visible", phase === "playing");
      this.hudBottom.classList.toggle("visible", phase === "playing");
    }
    updateTitleBest(highScore, bestShift) {
      if (highScore > 0) {
        this.titleBestEl.textContent = `Best Score: ${highScore.toLocaleString()} \xB7 Highest Shift: ${bestShift}`;
      } else {
        this.titleBestEl.textContent = this.isCoarsePointer ? "Tap road slots between cars to drop commas \xB7 Mayor's Visit opens each shift!" : "Click road slots (or keys 1\u20132) to place commas \xB7 Space boosts convoy!";
      }
    }
    updateHud(params) {
      this.scoreEl.textContent = params.score.toLocaleString();
      if (params.combo >= 2) {
        this.comboEl.textContent = `x${params.combo}`;
        this.comboEl.classList.add("active");
      } else {
        this.comboEl.classList.remove("active");
      }
      this.shiftTitleEl.textContent = params.shiftTitle;
      this.progressTextEl.textContent = `${params.cleared} / ${params.target}`;
      const pct = Math.min(100, Math.round(params.cleared / Math.max(1, params.target) * 100));
      this.progressFillEl.style.width = `${pct}%`;
      if (this.heartsEl.childElementCount !== params.maxLives) {
        this.heartsEl.innerHTML = "";
        for (let i = 0; i < params.maxLives; i++) {
          const pip = document.createElement("span");
          pip.className = "heart-pip";
          pip.textContent = ",";
          this.heartsEl.appendChild(pip);
        }
      }
      const children = this.heartsEl.children;
      for (let i = 0; i < children.length; i++) {
        children[i].classList.toggle("lost", i >= params.lives);
      }
    }
    setTip(badge, text, variant = "default") {
      this.tipBadgeEl.textContent = badge;
      this.tipBadgeEl.className = variant === "default" ? "" : variant;
      this.tipTextEl.textContent = text;
    }
    showToast(text, variant = "rush", durationMs = 2100) {
      this.toastEl.textContent = text;
      this.toastEl.className = `show ${variant}`;
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.toastEl.classList.remove("show");
        this.toastTimer = null;
      }, durationMs);
    }
    showGameOver(params) {
      this.goScoreEl.textContent = params.score.toLocaleString();
      this.goBestEl.textContent = params.highScore.toLocaleString();
      this.goStreakEl.textContent = `${params.bestCombo}`;
      this.goSkillsEl.innerHTML = "";
      const cats = [
        "direct_address",
        "series",
        "dates",
        "addresses",
        "intro_clause"
      ];
      for (const c of cats) {
        const st = params.stats[c];
        if (!st || st.total === 0) continue;
        const pct = Math.round(st.correct / st.total * 100);
        const chip = document.createElement("span");
        chip.className = "skill-chip";
        chip.textContent = `${CATEGORY_LABELS[c]}: ${st.correct}/${st.total} (${pct}%)`;
        this.goSkillsEl.appendChild(chip);
      }
      if (this.goSkillsEl.childElementCount === 0) {
        const chip = document.createElement("span");
        chip.className = "skill-chip";
        chip.textContent = "Ready for your next shift!";
        this.goSkillsEl.appendChild(chip);
      }
      this.setPhase("gameover");
    }
  };

  // src/main.ts
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    const audio = new GameAudio();
    void audio.preload();
    let sceneRef = null;
    const hud = new HudController({
      onStart: () => sceneRef?.startNewGame(),
      onRestart: () => sceneRef?.startNewGame(),
      onToggleMute: () => audio.toggleMute(),
      onBoost: () => sceneRef?.boostFrontConvoy()
    });
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#2b3a4a",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [PlazaScene]
    };
    const game = new import_phaser2.default.Game(config);
    game.canvas?.addEventListener("webglcontextlost", (ev) => {
      ev.preventDefault();
    });
    game.events.once("ready", () => {
      const plaza = game.scene.getScene("PlazaScene");
      sceneRef = plaza;
      plaza.scene.restart({ audio, hud });
    });
    window.game = {
      get state() {
        if (sceneRef) {
          return sceneRef.getStateSnapshot();
        }
        return {
          screen: "title",
          score: 0,
          highScore: 0,
          lives: 5,
          maxLives: 5,
          combo: 0,
          bestCombo: 0,
          shift: 1,
          convoysClearedInShift: 0,
          convoysTargetInShift: 5,
          rushHourActive: false,
          activeConvoys: 0,
          jammedConvoys: 0,
          player: { x: 0, y: 0, state: "idle" }
        };
      },
      sim(seconds) {
        if (!sceneRef || !Number.isFinite(seconds) || seconds <= 0) return;
        const step = 1 / 60;
        let remaining = seconds;
        while (remaining > 0) {
          const dt = Math.min(step, remaining);
          sceneRef.stepSimulation(dt);
          remaining -= dt;
        }
      },
      pause() {
        sceneRef?.setPaused(true);
      },
      resume() {
        sceneRef?.setPaused(false);
      },
      start() {
        sceneRef?.startNewGame();
      },
      toggleSlot(slotIndex) {
        return sceneRef?.toggleFrontSlot(slotIndex) ?? false;
      },
      clearJams() {
        return sceneRef?.clearAllJams() ?? 0;
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUNMak9WbC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvUGxhemFTY2VuZS50cyIsICIuLi9zcmMvZGF0YS9zZW50ZW5jZXMudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi9zcmMvc3lzdGVtcy9zdG9yYWdlLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL3N5c3RlbXMvYXVkaW8udHMiLCAiLi4vc3JjL3N5c3RlbXMvaHVkLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFBsYXphU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9QbGF6YVNjZW5lJztcbmltcG9ydCB7IEdhbWVBdWRpbyB9IGZyb20gJy4vc3lzdGVtcy9hdWRpbyc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi9zeXN0ZW1zL2h1ZCc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIHRyeSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFByb2NlZWQgY2xlYW5seSBldmVuIGlmIEZvbnRGYWNlU2V0IHJlamVjdHNcbiAgfVxuXG4gIGNvbnN0IGF1ZGlvID0gbmV3IEdhbWVBdWRpbygpO1xuICB2b2lkIGF1ZGlvLnByZWxvYWQoKTtcblxuICBsZXQgc2NlbmVSZWY6IFBsYXphU2NlbmUgfCBudWxsID0gbnVsbDtcblxuICBjb25zdCBodWQgPSBuZXcgSHVkQ29udHJvbGxlcih7XG4gICAgb25TdGFydDogKCkgPT4gc2NlbmVSZWY/LnN0YXJ0TmV3R2FtZSgpLFxuICAgIG9uUmVzdGFydDogKCkgPT4gc2NlbmVSZWY/LnN0YXJ0TmV3R2FtZSgpLFxuICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYXVkaW8udG9nZ2xlTXV0ZSgpLFxuICAgIG9uQm9vc3Q6ICgpID0+IHNjZW5lUmVmPy5ib29zdEZyb250Q29udm95KCksXG4gIH0pO1xuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMyYjNhNGEnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtQbGF6YVNjZW5lXSxcbiAgfTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGV2KSA9PiB7XG4gICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgY29uc3QgcGxhemEgPSBnYW1lLnNjZW5lLmdldFNjZW5lKCdQbGF6YVNjZW5lJykgYXMgUGxhemFTY2VuZTtcbiAgICBzY2VuZVJlZiA9IHBsYXphO1xuICAgIHBsYXphLnNjZW5lLnJlc3RhcnQoeyBhdWRpbywgaHVkIH0pO1xuICB9KTtcblxuICAvLyBSZWdpc3RlciBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgJiBkZWJ1Z2dpbmdcbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgaWYgKHNjZW5lUmVmKSB7XG4gICAgICAgIHJldHVybiBzY2VuZVJlZi5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gICAgICB9XG4gICAgICByZXR1cm4ge1xuICAgICAgICBzY3JlZW46ICd0aXRsZScgYXMgY29uc3QsXG4gICAgICAgIHNjb3JlOiAwLFxuICAgICAgICBoaWdoU2NvcmU6IDAsXG4gICAgICAgIGxpdmVzOiA1LFxuICAgICAgICBtYXhMaXZlczogNSxcbiAgICAgICAgY29tYm86IDAsXG4gICAgICAgIGJlc3RDb21ibzogMCxcbiAgICAgICAgc2hpZnQ6IDEsXG4gICAgICAgIGNvbnZveXNDbGVhcmVkSW5TaGlmdDogMCxcbiAgICAgICAgY29udm95c1RhcmdldEluU2hpZnQ6IDUsXG4gICAgICAgIHJ1c2hIb3VyQWN0aXZlOiBmYWxzZSxcbiAgICAgICAgYWN0aXZlQ29udm95czogMCxcbiAgICAgICAgamFtbWVkQ29udm95czogMCxcbiAgICAgICAgcGxheWVyOiB7IHg6IDAsIHk6IDAsIHN0YXRlOiAnaWRsZScgfSxcbiAgICAgIH07XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBpZiAoIXNjZW5lUmVmIHx8ICFOdW1iZXIuaXNGaW5pdGUoc2Vjb25kcykgfHwgc2Vjb25kcyA8PSAwKSByZXR1cm47XG4gICAgICBjb25zdCBzdGVwID0gMSAvIDYwO1xuICAgICAgbGV0IHJlbWFpbmluZyA9IHNlY29uZHM7XG4gICAgICB3aGlsZSAocmVtYWluaW5nID4gMCkge1xuICAgICAgICBjb25zdCBkdCA9IE1hdGgubWluKHN0ZXAsIHJlbWFpbmluZyk7XG4gICAgICAgIHNjZW5lUmVmLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgICAgcmVtYWluaW5nIC09IGR0O1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzY2VuZVJlZj8uc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc2NlbmVSZWY/LnNldFBhdXNlZChmYWxzZSk7XG4gICAgfSxcbiAgICBzdGFydCgpIHtcbiAgICAgIHNjZW5lUmVmPy5zdGFydE5ld0dhbWUoKTtcbiAgICB9LFxuICAgIHRvZ2dsZVNsb3Qoc2xvdEluZGV4OiBudW1iZXIpIHtcbiAgICAgIHJldHVybiBzY2VuZVJlZj8udG9nZ2xlRnJvbnRTbG90KHNsb3RJbmRleCkgPz8gZmFsc2U7XG4gICAgfSxcbiAgICBjbGVhckphbXMoKSB7XG4gICAgICByZXR1cm4gc2NlbmVSZWY/LmNsZWFyQWxsSmFtcygpID8/IDA7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHtcbiAgZ2V0U2hpZnRDb25maWcsXG4gIE1BWU9SX1RVVE9SSUFMUyxcbiAgU0VOVEVOQ0VfQkFOSyxcbn0gZnJvbSAnLi4vZGF0YS9zZW50ZW5jZXMnO1xuaW1wb3J0IHsgR2FtZUF1ZGlvIH0gZnJvbSAnLi4vc3lzdGVtcy9hdWRpbyc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi4vc3lzdGVtcy9odWQnO1xuaW1wb3J0IHsgREVGQVVMVF9TQVZFLCBsb2FkUmVjb3Jkcywgc2F2ZVJlY29yZHMgfSBmcm9tICcuLi9zeXN0ZW1zL3N0b3JhZ2UnO1xuaW1wb3J0IHtcbiAgR2FtZVBoYXNlLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgU2F2ZURhdGEsXG4gIFNlbnRlbmNlUHJvbXB0LFxuICBTaGlmdENvbmZpZyxcbiAgU2tpbGxDYXRlZ29yeSxcbiAgU2tpbGxTdGF0LFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBMYXlvdXRNZXRyaWNzIHtcbiAgdmlld1c6IG51bWJlcjtcbiAgdmlld0g6IG51bWJlcjtcbiAgYmdTY2FsZTogbnVtYmVyO1xuICBiZ1c6IG51bWJlcjtcbiAgYmdIOiBudW1iZXI7XG4gIGJnTGVmdDogbnVtYmVyO1xuICBiZ1RvcDogbnVtYmVyO1xuICBsYW5lWTogW251bWJlciwgbnVtYmVyXTtcbiAgY2hlY2twb2ludFg6IG51bWJlcjtcbiAgc3Bhd25YOiBudW1iZXI7XG4gIGRlc3Bhd25YOiBudW1iZXI7XG4gIHNsb3RTcGFjaW5nOiBudW1iZXI7XG4gIHVpU2NhbGU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFZlaGljbGVWaXN1YWwge1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZSB8IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcGxhcXVlQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcGxhcXVlVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHdvcmRXaWR0aDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU2xvdFZpc3VhbCB7XG4gIGluZGV4OiBudW1iZXI7XG4gIGFjdGl2ZTogYm9vbGVhbjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICByaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHNpZ25TcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIGhpbnRUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgaGl0Wm9uZTogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG59XG5cbmludGVyZmFjZSBDb252b3lFbnRpdHkge1xuICBpZDogbnVtYmVyO1xuICBsYW5lOiAwIHwgMTtcbiAgcHJvbXB0OiBTZW50ZW5jZVByb21wdDtcbiAgbGVhZFg6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgYmFzZVNwZWVkOiBudW1iZXI7XG4gIGJvb3N0ZWQ6IGJvb2xlYW47XG4gIHN0YXR1czogJ2FwcHJvYWNoaW5nJyB8ICdtYXlvcl93YWl0JyB8ICdqYW1tZWQnIHwgJ2NsZWFyaW5nJyB8ICdwYXNzZWQnO1xuICBqYW1UaW1lcjogbnVtYmVyO1xuICB2ZWhpY2xlczogVmVoaWNsZVZpc3VhbFtdO1xuICBzbG90czogU2xvdFZpc3VhbFtdO1xuICBidWJibGVDb250YWluZXI/OiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBjbGVhckhpdFpvbmU/OiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbn1cblxuaW50ZXJmYWNlIEFtYmllbnRDYXIge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIGxhbmU6IDAgfCAxO1xuICBzcGVlZDogbnVtYmVyO1xufVxuXG5jb25zdCBNQVhfTElWRVMgPSA1O1xuXG5leHBvcnQgY2xhc3MgUGxhemFTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYXVkaW8hOiBHYW1lQXVkaW87XG4gIHByaXZhdGUgaHVkITogSHVkQ29udHJvbGxlcjtcbiAgcHJpdmF0ZSByZWNvcmRzOiBTYXZlRGF0YSA9IHsgLi4uREVGQVVMVF9TQVZFIH07XG5cbiAgcHJpdmF0ZSBwaGFzZTogR2FtZVBoYXNlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgbGl2ZXMgPSBNQVhfTElWRVM7XG4gIHByaXZhdGUgY29tYm8gPSAwO1xuICBwcml2YXRlIGJlc3RDb21ibyA9IDA7XG4gIHByaXZhdGUgc2hpZnROdW1iZXIgPSAxO1xuICBwcml2YXRlIHNoaWZ0Q29uZmlnOiBTaGlmdENvbmZpZyA9IGdldFNoaWZ0Q29uZmlnKDEpO1xuICBwcml2YXRlIGNvbnZveXNDbGVhcmVkSW5TaGlmdCA9IDA7XG4gIHByaXZhdGUgcnVzaEhvdXJBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBydXNoV2F2ZVRyaWdnZXJlZCA9IGZhbHNlO1xuICBwcml2YXRlIHR1dG9yaWFsU3Bhd25lZEZvclNoaWZ0ID0gZmFsc2U7XG4gIHByaXZhdGUgc3Bhd25Db29sZG93biA9IDA7XG4gIHByaXZhdGUgbmV4dENvbnZveUlkID0gMTtcbiAgcHJpdmF0ZSBzaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB1c2VkU2VudGVuY2VJZHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSBza2lsbFN0YXRzOiBSZWNvcmQ8U2tpbGxDYXRlZ29yeSwgU2tpbGxTdGF0PiA9IHtcbiAgICBkaXJlY3RfYWRkcmVzczogeyBjb3JyZWN0OiAwLCB0b3RhbDogMCB9LFxuICAgIHNlcmllczogeyBjb3JyZWN0OiAwLCB0b3RhbDogMCB9LFxuICAgIGRhdGVzOiB7IGNvcnJlY3Q6IDAsIHRvdGFsOiAwIH0sXG4gICAgYWRkcmVzc2VzOiB7IGNvcnJlY3Q6IDAsIHRvdGFsOiAwIH0sXG4gICAgaW50cm9fY2xhdXNlOiB7IGNvcnJlY3Q6IDAsIHRvdGFsOiAwIH0sXG4gIH07XG5cbiAgcHJpdmF0ZSBsYXlvdXQhOiBMYXlvdXRNZXRyaWNzO1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgb2ZmaWNlclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBvZmZpY2VyU3RhdGUgPSAnaWRsZSc7XG4gIHByaXZhdGUgc3RvcGxpZ2h0czogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZVtdID0gW107XG4gIHByaXZhdGUgc3RvcGxpZ2h0R2xvd3M6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmNbXSA9IFtdO1xuICBwcml2YXRlIGNoZWNrcG9pbnRMaW5lITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgYW1iaWVudENhcnM6IEFtYmllbnRDYXJbXSA9IFtdO1xuICBwcml2YXRlIGNvbnZveXM6IENvbnZveUVudGl0eVtdID0gW107XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBpc0NvYXJzZVBvaW50ZXIgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1BsYXphU2NlbmUnIH0pO1xuICB9XG5cbiAgaW5pdChkYXRhPzogeyBhdWRpbz86IEdhbWVBdWRpbzsgaHVkPzogSHVkQ29udHJvbGxlciB9KTogdm9pZCB7XG4gICAgaWYgKGRhdGE/LmF1ZGlvKSB0aGlzLmF1ZGlvID0gZGF0YS5hdWRpbztcbiAgICBpZiAoZGF0YT8uaHVkKSB0aGlzLmh1ZCA9IGRhdGEuaHVkO1xuICAgIHRoaXMucGhhc2UgPSAndGl0bGUnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5jb252b3lzID0gW107XG4gICAgdGhpcy5hbWJpZW50Q2FycyA9IFtdO1xuICAgIHRoaXMuc3RvcGxpZ2h0cyA9IFtdO1xuICAgIHRoaXMuc3RvcGxpZ2h0R2xvd3MgPSBbXTtcbiAgICB0aGlzLmlzQ29hcnNlUG9pbnRlciA9XG4gICAgICB0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJlxuICAgICAgd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzID09PSB0cnVlO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BsYXphX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9wbGF6YV9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ29mZmljZXInLCAnYXNzZXRzL3Nwcml0ZXMvb2ZmaWNlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21heW9yX2NhcicsICdhc3NldHMvc3ByaXRlcy9tYXlvcl9jYXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCd2ZWhpY2xlcycsICdhc3NldHMvc3ByaXRlcy92ZWhpY2xlc19zaGVldF80eDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ3Byb3BzJywgJ2Fzc2V0cy9zcHJpdGVzL3Byb3BzX3NoZWV0XzR4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiAyNTYsXG4gICAgICBmcmFtZUhlaWdodDogMjU2LFxuICAgIH0pO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuY29tcHV0ZUxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kIHN1bmxpdCBkb3dudG93biBwbGF6YVxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdwbGF6YV9iZycpLnNldE9yaWdpbigwLCAwKS5zZXREZXB0aCgwKTtcblxuICAgIC8vIFN1YnRsZSBnbG93aW5nIGNoZWNrcG9pbnQgc3RyaXAgcmlnaHQgYXQgdGhlIGNyb3Nzd2FsayBlZGdlXG4gICAgdGhpcy5jaGVja3BvaW50TGluZSA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG5cbiAgICAvLyBTdG9wbGlnaHRzIG9uIHVwcGVyICYgbG93ZXIgc2lkZXdhbGtzIGF0IHRoZSBjcm9zc3dhbGtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI7IGkrKykge1xuICAgICAgY29uc3QgbGlnaHQgPSB0aGlzLmFkZC5zcHJpdGUoMCwgMCwgJ3Byb3BzJywgMCkuc2V0T3JpZ2luKDAuNSwgMC45Mikuc2V0RGVwdGgoMTUpO1xuICAgICAgY29uc3QgZ2xvdyA9IHRoaXMuYWRkLmNpcmNsZSgwLCAwLCAxNCwgMHgyMmM1NWUsIDApLnNldERlcHRoKDE2KTtcbiAgICAgIHRoaXMuc3RvcGxpZ2h0cy5wdXNoKGxpZ2h0KTtcbiAgICAgIHRoaXMuc3RvcGxpZ2h0R2xvd3MucHVzaChnbG93KTtcbiAgICB9XG5cbiAgICAvLyBQdW5jdHVhdGlvbiBUcmFmZmljIE9mZmljZXIgb24gdGhlIGJyaWNrIHRyYWZmaWMgaXNsYW5kXG4gICAgdGhpcy5vZmZpY2VyU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ29mZmljZXInKS5zZXRPcmlnaW4oMC41LCAwLjg4KS5zZXREZXB0aCgxOCk7XG5cbiAgICB0aGlzLmFwcGx5TGF5b3V0KCk7XG4gICAgdGhpcy5zcGF3bkFtYmllbnRUcmFmZmljKCk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgKDEtNCBmb3Igc2xvdHMgb24gZnJvbnQgY29udm95LCBTcGFjZSB0byBib29zdCBvciBjbGVhciBqYW0pXG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24nLCAoZXY6IEtleWJvYXJkRXZlbnQpID0+IHtcbiAgICAgIGlmICh0aGlzLnBoYXNlICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICAgIGlmIChldi5rZXkgPj0gJzEnICYmIGV2LmtleSA8PSAnNScpIHtcbiAgICAgICAgY29uc3QgaWR4ID0gcGFyc2VJbnQoZXYua2V5LCAxMCkgLSAxO1xuICAgICAgICB0aGlzLnRvZ2dsZUZyb250U2xvdChpZHgpO1xuICAgICAgfSBlbHNlIGlmIChldi5jb2RlID09PSAnU3BhY2UnIHx8IGV2LmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgaWYgKHRoaXMuY2xlYXJBbGxKYW1zKCkgPT09IDApIHtcbiAgICAgICAgICB0aGlzLmJvb3N0RnJvbnRDb252b3koKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gUmVzaXplIGxpc3RlbmVyIHdpdGggY2xlYW4gdGVhcmRvd25cbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMuY29tcHV0ZUxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICAgIHRoaXMuYXBwbHlMYXlvdXQoKTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBMb2FkIHNhdmVkIGxpZmV0aW1lIHJlY29yZHNcbiAgICBsb2FkUmVjb3JkcygpLnRoZW4oKHJlYykgPT4ge1xuICAgICAgdGhpcy5yZWNvcmRzID0gcmVjO1xuICAgICAgdGhpcy5odWQ/LnVwZGF0ZVRpdGxlQmVzdChyZWMuaGlnaFNjb3JlLCByZWMuYmVzdFNoaWZ0KTtcbiAgICB9KTtcblxuICAgIHRoaXMuaHVkPy5zZXRQaGFzZSgndGl0bGUnKTtcbiAgICB0aGlzLmh1ZD8uc2V0TXV0ZWQodGhpcy5hdWRpbz8uaXNNdXRlZCgpID8/IGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZUxheW91dCh2aWV3VzogbnVtYmVyLCB2aWV3SDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IE1hdGgubWF4KDMyMCwgdmlld1cpO1xuICAgIGNvbnN0IGggPSBNYXRoLm1heCgyNDAsIHZpZXdIKTtcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICBjb25zdCBiZ1cgPSAyMDQ4ICogYmdTY2FsZTtcbiAgICBjb25zdCBiZ0ggPSAxMDI0ICogYmdTY2FsZTtcbiAgICBjb25zdCBiZ0xlZnQgPSAodyAtIGJnVykgLyAyO1xuICAgIGNvbnN0IGJnVG9wID0gKGggLSBiZ0gpIC8gMjtcblxuICAgIGNvbnN0IHVwcGVyWSA9IFBoYXNlci5NYXRoLkNsYW1wKGJnVG9wICsgMC40MjUgKiBiZ0gsIGggKiAwLjMwLCBoICogMC40OCk7XG4gICAgY29uc3QgbG93ZXJZID0gUGhhc2VyLk1hdGguQ2xhbXAoYmdUb3AgKyAwLjY4NSAqIGJnSCwgaCAqIDAuNjAsIGggKiAwLjc4KTtcbiAgICBjb25zdCBjaGVja3BvaW50WCA9IFBoYXNlci5NYXRoLkNsYW1wKGJnTGVmdCArIDAuMjc1ICogYmdXLCB3ICogMC4xNywgdyAqIDAuMzEpO1xuICAgIGNvbnN0IHNsb3RTcGFjaW5nID0gUGhhc2VyLk1hdGguQ2xhbXAodyAqIDAuMjI1LCAxNjUsIDI3MCk7XG4gICAgY29uc3QgdWlTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWluKHcgLyAxMjgwLCBoIC8gNzIwKSwgMC42MiwgMS4xMik7XG5cbiAgICB0aGlzLmxheW91dCA9IHtcbiAgICAgIHZpZXdXOiB3LFxuICAgICAgdmlld0g6IGgsXG4gICAgICBiZ1NjYWxlLFxuICAgICAgYmdXLFxuICAgICAgYmdILFxuICAgICAgYmdMZWZ0LFxuICAgICAgYmdUb3AsXG4gICAgICBsYW5lWTogW3VwcGVyWSwgbG93ZXJZXSxcbiAgICAgIGNoZWNrcG9pbnRYLFxuICAgICAgc3Bhd25YOiB3IC0gNDAsXG4gICAgICBkZXNwYXduWDogLTMyMCxcbiAgICAgIHNsb3RTcGFjaW5nLFxuICAgICAgdWlTY2FsZSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUxheW91dCgpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKEwuYmdMZWZ0LCBMLmJnVG9wKS5zZXRTY2FsZShMLmJnU2NhbGUpO1xuXG4gICAgLy8gQ2hlY2twb2ludCB5ZWxsb3ctd2hpdGUgZGFzaGVkIHRyaWdnZXIgbGluZSByaWdodCBiZXNpZGUgdGhlIGNyb3Nzd2Fsa1xuICAgIHRoaXMuY2hlY2twb2ludExpbmUuY2xlYXIoKTtcbiAgICB0aGlzLmNoZWNrcG9pbnRMaW5lLmxpbmVTdHlsZSg0LCAweGZmY2EyOCwgMC43KTtcbiAgICBjb25zdCBsaW5lVG9wID0gTC5sYW5lWVswXSAtIDUyICogTC51aVNjYWxlO1xuICAgIGNvbnN0IGxpbmVCb3QgPSBMLmxhbmVZWzFdICsgNTIgKiBMLnVpU2NhbGU7XG4gICAgZm9yIChsZXQgeSA9IGxpbmVUb3A7IHkgPCBsaW5lQm90OyB5ICs9IDE4KSB7XG4gICAgICB0aGlzLmNoZWNrcG9pbnRMaW5lLmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5jaGVja3BvaW50TGluZS5tb3ZlVG8oTC5jaGVja3BvaW50WCwgeSk7XG4gICAgICB0aGlzLmNoZWNrcG9pbnRMaW5lLmxpbmVUbyhMLmNoZWNrcG9pbnRYLCBNYXRoLm1pbih5ICsgMTAsIGxpbmVCb3QpKTtcbiAgICAgIHRoaXMuY2hlY2twb2ludExpbmUuc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIFN0b3BsaWdodHMgYXQgdXBwZXIgJiBsb3dlciBjcm9zc3dhbGsgZWRnZXNcbiAgICBjb25zdCBsaWdodFNjYWxlID0gMC40NiAqIEwudWlTY2FsZTtcbiAgICBjb25zdCB1cHBlckxpZ2h0WSA9IEwubGFuZVlbMF0gLSA1OCAqIEwudWlTY2FsZTtcbiAgICBjb25zdCBsb3dlckxpZ2h0WSA9IEwubGFuZVlbMV0gKyA5MiAqIEwudWlTY2FsZTtcbiAgICB0aGlzLnN0b3BsaWdodHNbMF0uc2V0UG9zaXRpb24oTC5jaGVja3BvaW50WCAtIDggKiBMLnVpU2NhbGUsIHVwcGVyTGlnaHRZKS5zZXRTY2FsZShsaWdodFNjYWxlKTtcbiAgICB0aGlzLnN0b3BsaWdodHNbMV0uc2V0UG9zaXRpb24oTC5jaGVja3BvaW50WCAtIDggKiBMLnVpU2NhbGUsIGxvd2VyTGlnaHRZKS5zZXRTY2FsZShsaWdodFNjYWxlKTtcbiAgICB0aGlzLnN0b3BsaWdodEdsb3dzWzBdLnNldFBvc2l0aW9uKHRoaXMuc3RvcGxpZ2h0c1swXS54LCB1cHBlckxpZ2h0WSAtIDQ2ICogTC51aVNjYWxlKTtcbiAgICB0aGlzLnN0b3BsaWdodEdsb3dzWzFdLnNldFBvc2l0aW9uKHRoaXMuc3RvcGxpZ2h0c1sxXS54LCBsb3dlckxpZ2h0WSAtIDQ2ICogTC51aVNjYWxlKTtcblxuICAgIC8vIE9mZmljZXIgc3RhbmRpbmcgcHJvdWRseSBvbiB0aGUgYnJpY2sgdHJhZmZpYyBpc2xhbmQgYmV0d2VlbiB0aGUgbGFuZXNcbiAgICBjb25zdCBvZmZpY2VyWCA9IFBoYXNlci5NYXRoLkNsYW1wKEwuYmdMZWZ0ICsgMC4yMTUgKiBMLmJnVywgTC52aWV3VyAqIDAuMTEsIEwuY2hlY2twb2ludFggLSAzMCk7XG4gICAgY29uc3Qgb2ZmaWNlclkgPSAoTC5sYW5lWVswXSArIEwubGFuZVlbMV0pICogMC41ICsgOCAqIEwudWlTY2FsZTtcbiAgICB0aGlzLm9mZmljZXJTcHJpdGUuc2V0UG9zaXRpb24ob2ZmaWNlclgsIG9mZmljZXJZKS5zZXRTY2FsZSgwLjMwICogTC51aVNjYWxlKTtcblxuICAgIC8vIFJlcG9zaXRpb24gYWN0aXZlIGNvbnZveXMgdG8gdXBkYXRlZCBsYW5lIGhlaWdodHNcbiAgICBmb3IgKGNvbnN0IGNvbnZveSBvZiB0aGlzLmNvbnZveXMpIHtcbiAgICAgIHRoaXMubGF5b3V0Q29udm95VmlzdWFscyhjb252b3ksIDApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25BbWJpZW50VHJhZmZpYygpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyQW1iaWVudFRyYWZmaWMoKTtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0OyBpKyspIHtcbiAgICAgIGNvbnN0IGxhbmUgPSAoaSAlIDIpIGFzIDAgfCAxO1xuICAgICAgY29uc3QgZnJhbWUgPSBpICUgNDtcbiAgICAgIGNvbnN0IHggPSBMLnZpZXdXICogMC4yNSArIGkgKiAoTC52aWV3VyAqIDAuMjQpO1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZFxuICAgICAgICAuc3ByaXRlKHgsIEwubGFuZVlbbGFuZV0sICd2ZWhpY2xlcycsIGZyYW1lKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC43MilcbiAgICAgICAgLnNldFNjYWxlKDAuMjggKiBMLnVpU2NhbGUpXG4gICAgICAgIC5zZXREZXB0aCgxMCArIGxhbmUpO1xuICAgICAgdGhpcy5hbWJpZW50Q2Fycy5wdXNoKHsgc3ByaXRlOiBzcCwgbGFuZSwgc3BlZWQ6IDc4ICsgaSAqIDE0IH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJBbWJpZW50VHJhZmZpYygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5hbWJpZW50Q2Fycykge1xuICAgICAgYy5zcHJpdGUuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmFtYmllbnRDYXJzID0gW107XG4gIH1cblxuICAvLyAtLS0gUFVCTElDIEdBTUVQTEFZIENPTlRST0xTIC0tLVxuXG4gIHB1YmxpYyBzdGFydE5ld0dhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5Q2xpY2soKTtcbiAgICB0aGlzLmNsZWFyQW1iaWVudFRyYWZmaWMoKTtcbiAgICB0aGlzLmRlc3Ryb3lBbGxDb252b3lzKCk7XG5cbiAgICB0aGlzLnBoYXNlID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5saXZlcyA9IE1BWF9MSVZFUztcbiAgICB0aGlzLmNvbWJvID0gMDtcbiAgICB0aGlzLmJlc3RDb21ibyA9IDA7XG4gICAgdGhpcy5zaGlmdE51bWJlciA9IDE7XG4gICAgdGhpcy5zaGlmdENvbmZpZyA9IGdldFNoaWZ0Q29uZmlnKDEpO1xuICAgIHRoaXMuY29udm95c0NsZWFyZWRJblNoaWZ0ID0gMDtcbiAgICB0aGlzLnJ1c2hIb3VyQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5ydXNoV2F2ZVRyaWdnZXJlZCA9IGZhbHNlO1xuICAgIHRoaXMudHV0b3JpYWxTcGF3bmVkRm9yU2hpZnQgPSBmYWxzZTtcbiAgICB0aGlzLnNwYXduQ29vbGRvd24gPSAwLjI1O1xuICAgIHRoaXMudXNlZFNlbnRlbmNlSWRzLmNsZWFyKCk7XG4gICAgdGhpcy5za2lsbFN0YXRzID0ge1xuICAgICAgZGlyZWN0X2FkZHJlc3M6IHsgY29ycmVjdDogMCwgdG90YWw6IDAgfSxcbiAgICAgIHNlcmllczogeyBjb3JyZWN0OiAwLCB0b3RhbDogMCB9LFxuICAgICAgZGF0ZXM6IHsgY29ycmVjdDogMCwgdG90YWw6IDAgfSxcbiAgICAgIGFkZHJlc3NlczogeyBjb3JyZWN0OiAwLCB0b3RhbDogMCB9LFxuICAgICAgaW50cm9fY2xhdXNlOiB7IGNvcnJlY3Q6IDAsIHRvdGFsOiAwIH0sXG4gICAgfTtcblxuICAgIHRoaXMuaHVkLnNldFBoYXNlKCdwbGF5aW5nJyk7XG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgdGhpcy5zdGFydFNoaWZ0KDEpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydFNoaWZ0KG51bTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zaGlmdE51bWJlciA9IG51bTtcbiAgICB0aGlzLnNoaWZ0Q29uZmlnID0gZ2V0U2hpZnRDb25maWcobnVtKTtcbiAgICB0aGlzLmNvbnZveXNDbGVhcmVkSW5TaGlmdCA9IDA7XG4gICAgdGhpcy5ydXNoSG91ckFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMucnVzaFdhdmVUcmlnZ2VyZWQgPSBmYWxzZTtcbiAgICB0aGlzLnR1dG9yaWFsU3Bhd25lZEZvclNoaWZ0ID0gZmFsc2U7XG4gICAgdGhpcy5zcGF3bkNvb2xkb3duID0gMC4zO1xuXG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgdGhpcy5odWQuc2hvd1RvYXN0KGBNQVlPUidTIFZJU0lUIFx1MDBCNyBTSElGVCAke251bX1gLCAnbWF5b3InLCAyMDAwKTtcbiAgICB0aGlzLmh1ZC5zZXRUaXAoXG4gICAgICBcIk1BWU9SJ1MgVklTSVRcIixcbiAgICAgIE1BWU9SX1RVVE9SSUFMU1t0aGlzLnNoaWZ0Q29uZmlnLnR1dG9yaWFsSWRdPy5tYXlvclRpcCA/P1xuICAgICAgICAnVGFwIHRoZSBnbG93aW5nIHNsb3QgYmV0d2VlbiBjYXJzIHRvIGRyb3AgYSBjb21tYSB5aWVsZCBzaWduIScsXG4gICAgICAnbWF5b3InXG4gICAgKTtcbiAgfVxuXG4gIHB1YmxpYyBib29zdEZyb250Q29udm95KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCBmcm9udCA9IHRoaXMuZ2V0RnJvbnRBY3Rpb25hYmxlQ29udm95KCk7XG4gICAgaWYgKCFmcm9udCB8fCBmcm9udC5zdGF0dXMgIT09ICdhcHByb2FjaGluZycpIHJldHVybjtcbiAgICBpZiAoIWZyb250LmJvb3N0ZWQpIHtcbiAgICAgIGZyb250LmJvb3N0ZWQgPSB0cnVlO1xuICAgICAgZnJvbnQuc3BlZWQgPSBNYXRoLm1heChmcm9udC5zcGVlZCAqIDIuNSwgMjkwKTtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXlDbGljaygpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVGcm9udFNsb3Qoc2xvdEluZGV4OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgZnJvbnQgPSB0aGlzLmdldEZyb250QWN0aW9uYWJsZUNvbnZveSgpO1xuICAgIGlmICghZnJvbnQpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBzbG90ID0gZnJvbnQuc2xvdHNbc2xvdEluZGV4XTtcbiAgICBpZiAoIXNsb3QpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLnRvZ2dsZVNsb3QoZnJvbnQsIHNsb3QpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIGNsZWFyQWxsSmFtcygpOiBudW1iZXIge1xuICAgIGxldCBjbGVhcmVkID0gMDtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jb252b3lzKSB7XG4gICAgICBpZiAoYy5zdGF0dXMgPT09ICdqYW1tZWQnKSB7XG4gICAgICAgIHRoaXMucmVzb2x2ZUphbShjKTtcbiAgICAgICAgY2xlYXJlZCsrO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gY2xlYXJlZDtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gcDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnBoYXNlLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBoaWdoU2NvcmU6IE1hdGgubWF4KHRoaXMucmVjb3Jkcy5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICBtYXhMaXZlczogTUFYX0xJVkVTLFxuICAgICAgY29tYm86IHRoaXMuY29tYm8sXG4gICAgICBiZXN0Q29tYm86IHRoaXMuYmVzdENvbWJvLFxuICAgICAgc2hpZnQ6IHRoaXMuc2hpZnROdW1iZXIsXG4gICAgICBjb252b3lzQ2xlYXJlZEluU2hpZnQ6IHRoaXMuY29udm95c0NsZWFyZWRJblNoaWZ0LFxuICAgICAgY29udm95c1RhcmdldEluU2hpZnQ6IHRoaXMuc2hpZnRDb25maWcuY29udm95c1JlcXVpcmVkLFxuICAgICAgcnVzaEhvdXJBY3RpdmU6IHRoaXMucnVzaEhvdXJBY3RpdmUsXG4gICAgICBhY3RpdmVDb252b3lzOiB0aGlzLmNvbnZveXMubGVuZ3RoLFxuICAgICAgamFtbWVkQ29udm95czogdGhpcy5jb252b3lzLmZpbHRlcigoYykgPT4gYy5zdGF0dXMgPT09ICdqYW1tZWQnKS5sZW5ndGgsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLm9mZmljZXJTcHJpdGU/LnggPz8gMCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5vZmZpY2VyU3ByaXRlPy55ID8/IDApLFxuICAgICAgICBzdGF0ZTogdGhpcy5vZmZpY2VyU3RhdGUsXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICAvLyAtLS0gU0lNVUxBVElPTiBMT09QIC0tLVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICB0aGlzLnNpbVRpbWUgKz0gZHQ7XG5cbiAgICAvLyBHZW50bGUgaWRsZSBhbmltYXRpb24gZm9yIHRoZSBUcmFmZmljIE9mZmljZXJcbiAgICBpZiAodGhpcy5vZmZpY2VyU3ByaXRlKSB7XG4gICAgICBjb25zdCBiYXNlU2NhbGUgPSAwLjMwICogdGhpcy5sYXlvdXQudWlTY2FsZTtcbiAgICAgIGNvbnN0IGJvYiA9IE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDMuOCkgKiAwLjAxMjtcbiAgICAgIHRoaXMub2ZmaWNlclNwcml0ZS5zZXRTY2FsZShiYXNlU2NhbGUgKiAoMSAtIGJvYiAqIDAuNSksIGJhc2VTY2FsZSAqICgxICsgYm9iKSk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMudXBkYXRlQW1iaWVudFRyYWZmaWMoZHQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnBoYXNlICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIC8vIFNwYXduaW5nIGxvZ2ljXG4gICAgdGhpcy5zcGF3bkNvb2xkb3duIC09IGR0O1xuICAgIGlmICh0aGlzLnNwYXduQ29vbGRvd24gPD0gMCkge1xuICAgICAgdGhpcy50cnlTcGF3bk5leHRDb252b3koKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgY29udm95c1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmNvbnZveXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLmNvbnZveXNbaV07XG4gICAgICB0aGlzLnVwZGF0ZUNvbnZveShjLCBkdCk7XG4gICAgICBpZiAoYy5sZWFkWCArIGMudmVoaWNsZXMubGVuZ3RoICogdGhpcy5sYXlvdXQuc2xvdFNwYWNpbmcgPCB0aGlzLmxheW91dC5kZXNwYXduWCkge1xuICAgICAgICB0aGlzLmRlc3Ryb3lDb252b3koYyk7XG4gICAgICAgIHRoaXMuY29udm95cy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVBbWJpZW50VHJhZmZpYyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGZvciAoY29uc3QgY2FyIG9mIHRoaXMuYW1iaWVudENhcnMpIHtcbiAgICAgIGNhci5zcHJpdGUueCAtPSBjYXIuc3BlZWQgKiBkdDtcbiAgICAgIGNhci5zcHJpdGUueSA9IEwubGFuZVlbY2FyLmxhbmVdICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogOCArIGNhci5zcGVlZCkgKiAyO1xuICAgICAgaWYgKGNhci5zcHJpdGUueCA8IC0xNDApIHtcbiAgICAgICAgY2FyLnNwcml0ZS54ID0gTC52aWV3VyArIDE0MDtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyeVNwYXduTmV4dENvbnZveSgpOiB2b2lkIHtcbiAgICAvLyAxLiBNYXlvcidzIFZpc2l0IHR1dG9yaWFsIGFsd2F5cyBvcGVucyBlYWNoIHNoaWZ0IG9uIFVwcGVyIExhbmUgd2hlbiBjbGVhclxuICAgIGlmICghdGhpcy50dXRvcmlhbFNwYXduZWRGb3JTaGlmdCkge1xuICAgICAgaWYgKHRoaXMuY29udm95cy5sZW5ndGggPiAwKSByZXR1cm47XG4gICAgICB0aGlzLnR1dG9yaWFsU3Bhd25lZEZvclNoaWZ0ID0gdHJ1ZTtcbiAgICAgIGNvbnN0IHR1dCA9IE1BWU9SX1RVVE9SSUFMU1t0aGlzLnNoaWZ0Q29uZmlnLnR1dG9yaWFsSWRdID8/IE1BWU9SX1RVVE9SSUFMUy5tYXlvcl8xO1xuICAgICAgdGhpcy5zcGF3bkNvbnZveSh0dXQsIDApO1xuICAgICAgdGhpcy5zcGF3bkNvb2xkb3duID0gMS4wO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIERvbid0IHNwYXduIG5ldyBjb252b3lzIHdoaWxlIE1heW9yJ3MgVmlzaXQgaXMgc3RpbGwgb24gc2NyZWVuXG4gICAgaWYgKHRoaXMuY29udm95cy5zb21lKChjKSA9PiBjLnByb21wdC5pc01heW9yVHV0b3JpYWwgJiYgYy5zdGF0dXMgIT09ICdwYXNzZWQnKSkge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFRyaWdnZXIgUnVzaCBIb3VyIFdhdmUgaGFsZndheSB0aHJvdWdoIHNoaWZ0cyAyK1xuICAgIGlmIChcbiAgICAgIHRoaXMuc2hpZnRDb25maWcuaGFzUnVzaFdhdmUgJiZcbiAgICAgICF0aGlzLnJ1c2hXYXZlVHJpZ2dlcmVkICYmXG4gICAgICB0aGlzLmNvbnZveXNDbGVhcmVkSW5TaGlmdCA+PSBNYXRoLmZsb29yKHRoaXMuc2hpZnRDb25maWcuY29udm95c1JlcXVpcmVkICogMC41KVxuICAgICkge1xuICAgICAgdGhpcy5ydXNoV2F2ZVRyaWdnZXJlZCA9IHRydWU7XG4gICAgICB0aGlzLnJ1c2hIb3VyQWN0aXZlID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXlSdXNoKCk7XG4gICAgICB0aGlzLmh1ZC5zaG93VG9hc3QoJ1JVU0ggSE9VUiBXQVZFISBET1VCTEUgTEFORVMhJywgJ3J1c2gnLCAyMzAwKTtcbiAgICAgIHRoaXMuaHVkLnNldFRpcChcbiAgICAgICAgJ1JVU0ggSE9VUiEnLFxuICAgICAgICAnQm90aCBsYW5lcyBhcmUgcm9sbGluZyBmYXN0ZXIhIERyb3AgY29tbWFzIGJlZm9yZSBjYXJzIHJlYWNoIHRoZSBjcm9zc3dhbGshJyxcbiAgICAgICAgJ3J1c2gnXG4gICAgICApO1xuICAgIH1cblxuICAgIGNvbnN0IG1heENvbmN1cnJlbnQgPSB0aGlzLnJ1c2hIb3VyQWN0aXZlID8gMiA6IDE7XG4gICAgY29uc3QgYWN0aXZlTm9uUGFzc2VkID0gdGhpcy5jb252b3lzLmZpbHRlcigoYykgPT4gYy5zdGF0dXMgIT09ICdwYXNzZWQnKTtcbiAgICBpZiAoYWN0aXZlTm9uUGFzc2VkLmxlbmd0aCA+PSBtYXhDb25jdXJyZW50KSByZXR1cm47XG5cbiAgICAvLyBQaWNrIGEgZnJlZSBsYW5lXG4gICAgY29uc3QgbGFuZTBCdXN5ID0gdGhpcy5jb252b3lzLnNvbWUoKGMpID0+IGMubGFuZSA9PT0gMCAmJiBjLnN0YXR1cyAhPT0gJ3Bhc3NlZCcpO1xuICAgIGNvbnN0IGxhbmUxQnVzeSA9IHRoaXMuY29udm95cy5zb21lKChjKSA9PiBjLmxhbmUgPT09IDEgJiYgYy5zdGF0dXMgIT09ICdwYXNzZWQnKTtcblxuICAgIGxldCBsYW5lOiAwIHwgMSB8IG51bGwgPSBudWxsO1xuICAgIGlmICghbGFuZTBCdXN5ICYmICFsYW5lMUJ1c3kpIHtcbiAgICAgIGxhbmUgPSB0aGlzLmNvbnZveXNDbGVhcmVkSW5TaGlmdCAlIDIgPT09IDAgPyAwIDogMTtcbiAgICB9IGVsc2UgaWYgKCFsYW5lMEJ1c3kpIHtcbiAgICAgIGxhbmUgPSAwO1xuICAgIH0gZWxzZSBpZiAoIWxhbmUxQnVzeSkge1xuICAgICAgbGFuZSA9IDE7XG4gICAgfVxuICAgIGlmIChsYW5lID09PSBudWxsKSByZXR1cm47XG5cbiAgICBjb25zdCBwcm9tcHQgPSB0aGlzLnBpY2tOZXh0U2VudGVuY2UoKTtcbiAgICB0aGlzLnNwYXduQ29udm95KHByb21wdCwgbGFuZSk7XG4gICAgdGhpcy5zcGF3bkNvb2xkb3duID0gdGhpcy5ydXNoSG91ckFjdGl2ZSA/IDIuNCA6IDEuMTtcblxuICAgIGlmICghdGhpcy5ydXNoSG91ckFjdGl2ZSkge1xuICAgICAgdGhpcy5odWQuc2V0VGlwKFxuICAgICAgICBwcm9tcHQuY2F0ZWdvcnlMYWJlbC50b1VwcGVyQ2FzZSgpLFxuICAgICAgICB0aGlzLmlzQ29hcnNlUG9pbnRlclxuICAgICAgICAgID8gJ1RhcCB0aGUgcm9hZCBzbG90cyBiZXR3ZWVuIGNhcnMgdG8gZHJvcCBjb21tYSB5aWVsZCBzaWducyEnXG4gICAgICAgICAgOiAnQ2xpY2sgcm9hZCBzbG90cyAob3IgcHJlc3MgMVx1MjAxMzIpIHRvIHBsYWNlIGNvbW1hcy4gUHJlc3MgU3BhY2UgdG8gYm9vc3QhJyxcbiAgICAgICAgJ2RlZmF1bHQnXG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGlja05leHRTZW50ZW5jZSgpOiBTZW50ZW5jZVByb21wdCB7XG4gICAgY29uc3QgYWxsb3dlZCA9IHRoaXMuc2hpZnRDb25maWcuYWxsb3dlZENhdGVnb3JpZXM7XG4gICAgY29uc3QgZm9jdXMgPSB0aGlzLnNoaWZ0Q29uZmlnLmZvY3VzQ2F0ZWdvcnk7XG5cbiAgICAvLyBQcmVmZXIgZm9jdXMgY2F0ZWdvcnkgfjU1JSBvZiB0aGUgdGltZSwgYXZvaWRpbmcgcmVjZW50IHJlcGVhdHNcbiAgICBjb25zdCBwb29sID0gU0VOVEVOQ0VfQkFOSy5maWx0ZXIoKHMpID0+IGFsbG93ZWQuaW5jbHVkZXMocy5jYXRlZ29yeSkpO1xuICAgIGNvbnN0IGZyZXNoID0gcG9vbC5maWx0ZXIoKHMpID0+ICF0aGlzLnVzZWRTZW50ZW5jZUlkcy5oYXMocy5pZCkpO1xuICAgIGNvbnN0IHNvdXJjZSA9IGZyZXNoLmxlbmd0aCA+IDAgPyBmcmVzaCA6IHBvb2w7XG4gICAgaWYgKGZyZXNoLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy51c2VkU2VudGVuY2VJZHMuY2xlYXIoKTtcbiAgICB9XG5cbiAgICBjb25zdCBmb2N1c1Bvb2wgPSBzb3VyY2UuZmlsdGVyKChzKSA9PiBzLmNhdGVnb3J5ID09PSBmb2N1cyk7XG4gICAgY29uc3QgdXNlRm9jdXMgPSBmb2N1c1Bvb2wubGVuZ3RoID4gMCAmJiBNYXRoLnJhbmRvbSgpIDwgMC41ODtcbiAgICBjb25zdCBjaG9zZW5MaXN0ID0gdXNlRm9jdXMgPyBmb2N1c1Bvb2wgOiBzb3VyY2U7XG4gICAgY29uc3QgcGljayA9IGNob3Nlbkxpc3RbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogY2hvc2VuTGlzdC5sZW5ndGgpXSA/PyBTRU5URU5DRV9CQU5LWzBdO1xuICAgIHRoaXMudXNlZFNlbnRlbmNlSWRzLmFkZChwaWNrLmlkKTtcbiAgICByZXR1cm4gcGljaztcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Db252b3kocHJvbXB0OiBTZW50ZW5jZVByb21wdCwgbGFuZTogMCB8IDEpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgYmFzZVNwZWVkID0gcHJvbXB0LmlzTWF5b3JUdXRvcmlhbFxuICAgICAgPyA5MlxuICAgICAgOiAodGhpcy5zaGlmdENvbmZpZy5iYXNlU3BlZWQgKyAxNCkgKiAodGhpcy5ydXNoSG91ckFjdGl2ZSA/IDEuMjQgOiAxLjApO1xuXG4gICAgY29uc3QgY29udm95OiBDb252b3lFbnRpdHkgPSB7XG4gICAgICBpZDogdGhpcy5uZXh0Q29udm95SWQrKyxcbiAgICAgIGxhbmUsXG4gICAgICBwcm9tcHQsXG4gICAgICBsZWFkWDogTC5zcGF3blgsXG4gICAgICBzcGVlZDogYmFzZVNwZWVkLFxuICAgICAgYmFzZVNwZWVkLFxuICAgICAgYm9vc3RlZDogZmFsc2UsXG4gICAgICBzdGF0dXM6ICdhcHByb2FjaGluZycsXG4gICAgICBqYW1UaW1lcjogMCxcbiAgICAgIHZlaGljbGVzOiBbXSxcbiAgICAgIHNsb3RzOiBbXSxcbiAgICB9O1xuXG4gICAgY29uc3QgZGVwdGhCYXNlID0gbGFuZSA9PT0gMCA/IDIyIDogMzY7XG5cbiAgICAvLyBDcmVhdGUgd29yZC12ZWhpY2xlc1xuICAgIHByb21wdC5zZWdtZW50cy5mb3JFYWNoKCh3b3JkLCBpKSA9PiB7XG4gICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoZGVwdGhCYXNlICsgaSAqIDAuMSk7XG4gICAgICBsZXQgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlIHwgUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuXG4gICAgICBpZiAocHJvbXB0LmlzTWF5b3JUdXRvcmlhbCAmJiBpID09PSAwKSB7XG4gICAgICAgIHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDE0ICogTC51aVNjYWxlLCAnbWF5b3JfY2FyJykuc2V0T3JpZ2luKDAuNSwgMC43Mik7XG4gICAgICAgIHNwcml0ZS5zZXRTY2FsZSgwLjM4ICogTC51aVNjYWxlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IGZyYW1lID0gKGNvbnZveS5pZCArIGkpICUgNDtcbiAgICAgICAgc3ByaXRlID0gdGhpcy5hZGQuc3ByaXRlKDAsIDE0ICogTC51aVNjYWxlLCAndmVoaWNsZXMnLCBmcmFtZSkuc2V0T3JpZ2luKDAuNSwgMC43Mik7XG4gICAgICAgIHNwcml0ZS5zZXRTY2FsZSgwLjI5ICogTC51aVNjYWxlKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgZm9udFNpemUgPSBNYXRoLnJvdW5kKFBoYXNlci5NYXRoLkNsYW1wKDE4ICogTC51aVNjYWxlLCAxNCwgMjEpKTtcbiAgICAgIGNvbnN0IHBsYXF1ZVRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAtNTAgKiBMLnVpU2NhbGUsIHdvcmQsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBgJHtmb250U2l6ZX1weGAsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjMTcyNTQyJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgcGFkWCA9IDE0ICogTC51aVNjYWxlO1xuICAgICAgY29uc3QgcGFkWSA9IDggKiBMLnVpU2NhbGU7XG4gICAgICBjb25zdCB3ID0gTWF0aC5tYXgoNzYgKiBMLnVpU2NhbGUsIHBsYXF1ZVRleHQud2lkdGggKyBwYWRYICogMik7XG4gICAgICBjb25zdCBoID0gcGxhcXVlVGV4dC5oZWlnaHQgKyBwYWRZICogMjtcblxuICAgICAgY29uc3QgcGxhcXVlQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3QgZmlsbENvbCA9IHByb21wdC5pc01heW9yVHV0b3JpYWwgPyAweGZlZjNjNyA6IDB4ZmZmOWVjO1xuICAgICAgY29uc3Qgc3Ryb2tlQ29sID0gcHJvbXB0LmlzTWF5b3JUdXRvcmlhbCA/IDB4N2MzYWVkIDogMHgxNzI1NDI7XG4gICAgICAvLyBEcm9wIHNoYWRvd1xuICAgICAgcGxhcXVlQmcuZmlsbFN0eWxlKDB4MTcyNTQyLCAwLjMyKTtcbiAgICAgIHBsYXF1ZUJnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIgKyAyLCAtNTAgKiBMLnVpU2NhbGUgLSBoIC8gMiArIDQsIHcsIGgsIDEwKTtcbiAgICAgIC8vIE1haW4gcGxhcXVlXG4gICAgICBwbGFxdWVCZy5maWxsU3R5bGUoZmlsbENvbCwgMSk7XG4gICAgICBwbGFxdWVCZy5saW5lU3R5bGUoMywgc3Ryb2tlQ29sLCAxKTtcbiAgICAgIHBsYXF1ZUJnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC01MCAqIEwudWlTY2FsZSAtIGggLyAyLCB3LCBoLCAxMCk7XG4gICAgICBwbGFxdWVCZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC01MCAqIEwudWlTY2FsZSAtIGggLyAyLCB3LCBoLCAxMCk7XG4gICAgICAvLyBTbWFsbCBwb2ludGVyIHRyaWFuZ2xlIGRvd24gdG93YXJkIHJvb2ZcbiAgICAgIHBsYXF1ZUJnLmZpbGxTdHlsZShmaWxsQ29sLCAxKTtcbiAgICAgIHBsYXF1ZUJnLmZpbGxUcmlhbmdsZSgtNiwgLTUwICogTC51aVNjYWxlICsgaCAvIDIgLSAxLCA2LCAtNTAgKiBMLnVpU2NhbGUgKyBoIC8gMiAtIDEsIDAsIC01MCAqIEwudWlTY2FsZSArIGggLyAyICsgNyk7XG5cbiAgICAgIGNvbnRhaW5lci5hZGQoW3Nwcml0ZSwgcGxhcXVlQmcsIHBsYXF1ZVRleHRdKTtcbiAgICAgIGNvbnZveS52ZWhpY2xlcy5wdXNoKHsgY29udGFpbmVyLCBzcHJpdGUsIHBsYXF1ZUJnLCBwbGFxdWVUZXh0LCB3b3JkV2lkdGg6IHcgfSk7XG4gICAgfSk7XG5cbiAgICAvLyBDcmVhdGUgaW50ZXJhY3RpdmUgQ29tbWEgWWllbGQgU2xvdHMgYmV0d2VlbiBldmVyeSBwYWlyIG9mIGFkamFjZW50IHZlaGljbGVzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwcm9tcHQuc2VnbWVudHMubGVuZ3RoIC0gMTsgaSsrKSB7XG4gICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoZGVwdGhCYXNlICsgNCk7XG4gICAgICBjb25zdCByaW5nID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IHNpZ25TcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuc3ByaXRlKDAsIC02ICogTC51aVNjYWxlLCAncHJvcHMnLCAxKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC42MilcbiAgICAgICAgLnNldFNjYWxlKDAuMzQgKiBMLnVpU2NhbGUpXG4gICAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgICAgY29uc3QgaXNOZWVkZWRJblR1dCA9IHByb21wdC5pc01heW9yVHV0b3JpYWwgJiYgcHJvbXB0LmNvbW1hU2xvdHMuaW5jbHVkZXMoaSk7XG4gICAgICBjb25zdCBoaW50TGFiZWwgPSBpc05lZWRlZEluVHV0XG4gICAgICAgID8gJywnXG4gICAgICAgIDogdGhpcy5pc0NvYXJzZVBvaW50ZXJcbiAgICAgICAgICA/ICcsJ1xuICAgICAgICAgIDogYCR7aSArIDF9YDtcbiAgICAgIGNvbnN0IGhpbnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgaXNOZWVkZWRJblR1dCA/IC0zICogTC51aVNjYWxlIDogMCwgaGludExhYmVsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGAke01hdGgucm91bmQoKGlzTmVlZGVkSW5UdXQgPyAyOCA6IDE4KSAqIEwudWlTY2FsZSl9cHhgLFxuICAgICAgICAgIGNvbG9yOiBpc05lZWRlZEluVHV0ID8gJyNmZmZmZmYnIDogJyNmZWYwOGEnLFxuICAgICAgICAgIHN0cm9rZTogJyMxNzI1NDInLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBoaXRTaXplID0gTWF0aC5tYXgoNTgsIE1hdGgucm91bmQoNjYgKiBMLnVpU2NhbGUpKTtcbiAgICAgIGNvbnN0IGhpdFpvbmUgPSB0aGlzLmFkZFxuICAgICAgICAuem9uZSgwLCAwLCBoaXRTaXplLCBoaXRTaXplKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgICAgY29udGFpbmVyLmFkZChbcmluZywgc2lnblNwcml0ZSwgaGludFRleHQsIGhpdFpvbmVdKTtcblxuICAgICAgY29uc3Qgc2xvdE9iajogU2xvdFZpc3VhbCA9IHtcbiAgICAgICAgaW5kZXg6IGksXG4gICAgICAgIGFjdGl2ZTogZmFsc2UsXG4gICAgICAgIGNvbnRhaW5lcixcbiAgICAgICAgcmluZyxcbiAgICAgICAgc2lnblNwcml0ZSxcbiAgICAgICAgaGludFRleHQsXG4gICAgICAgIGhpdFpvbmUsXG4gICAgICB9O1xuICAgICAgdGhpcy5yZWRyYXdTbG90UmluZyhzbG90T2JqLCBjb252b3kpO1xuXG4gICAgICBoaXRab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMucGhhc2UgIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgICAgICBpZiAoY29udm95LnN0YXR1cyA9PT0gJ2phbW1lZCcpIHtcbiAgICAgICAgICB0aGlzLnJlc29sdmVKYW0oY29udm95KTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGNvbnZveS5zdGF0dXMgPT09ICdhcHByb2FjaGluZycgfHwgY29udm95LnN0YXR1cyA9PT0gJ21heW9yX3dhaXQnKSB7XG4gICAgICAgICAgdGhpcy50b2dnbGVTbG90KGNvbnZveSwgc2xvdE9iaik7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICBjb252b3kuc2xvdHMucHVzaChzbG90T2JqKTtcbiAgICB9XG5cbiAgICB0aGlzLmxheW91dENvbnZveVZpc3VhbHMoY29udm95LCAwKTtcbiAgICB0aGlzLmNvbnZveXMucHVzaChjb252b3kpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdTbG90UmluZyhzbG90OiBTbG90VmlzdWFsLCBjb252b3k6IENvbnZveUVudGl0eSwgc3RhdGU6ICdub3JtYWwnIHwgJ2Vycm9yJyB8ICdnb29kJyA9ICdub3JtYWwnKTogdm9pZCB7XG4gICAgY29uc3QgciA9IE1hdGgucm91bmQoMjUgKiB0aGlzLmxheW91dC51aVNjYWxlKTtcbiAgICBzbG90LnJpbmcuY2xlYXIoKTtcblxuICAgIGNvbnN0IGlzVHV0VGFyZ2V0ID1cbiAgICAgIGNvbnZveS5wcm9tcHQuaXNNYXlvclR1dG9yaWFsICYmIGNvbnZveS5wcm9tcHQuY29tbWFTbG90cy5pbmNsdWRlcyhzbG90LmluZGV4KSAmJiAhc2xvdC5hY3RpdmU7XG5cbiAgICBpZiAoc3RhdGUgPT09ICdlcnJvcicpIHtcbiAgICAgIHNsb3QucmluZy5maWxsU3R5bGUoMHhmZjU5NWUsIDAuODUpO1xuICAgICAgc2xvdC5yaW5nLmxpbmVTdHlsZSgzLjUsIDB4ZmZmZmZmLCAxKTtcbiAgICAgIHNsb3QucmluZy5maWxsQ2lyY2xlKDAsIDAsIHIpO1xuICAgICAgc2xvdC5yaW5nLnN0cm9rZUNpcmNsZSgwLCAwLCByKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHN0YXRlID09PSAnZ29vZCcpIHtcbiAgICAgIHNsb3QucmluZy5maWxsU3R5bGUoMHgyMmM1NWUsIDAuODUpO1xuICAgICAgc2xvdC5yaW5nLmxpbmVTdHlsZSgzLjUsIDB4ZmZmZmZmLCAxKTtcbiAgICAgIHNsb3QucmluZy5maWxsQ2lyY2xlKDAsIDAsIHIpO1xuICAgICAgc2xvdC5yaW5nLnN0cm9rZUNpcmNsZSgwLCAwLCByKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoc2xvdC5hY3RpdmUpIHtcbiAgICAgIHNsb3QucmluZy5maWxsU3R5bGUoMHgxNzI1NDIsIDAuNDUpO1xuICAgICAgc2xvdC5yaW5nLmZpbGxFbGxpcHNlKDAsIDE0ICogdGhpcy5sYXlvdXQudWlTY2FsZSwgciAqIDEuNywgciAqIDAuNjUpO1xuICAgIH0gZWxzZSBpZiAoaXNUdXRUYXJnZXQpIHtcbiAgICAgIHNsb3QucmluZy5maWxsU3R5bGUoMHgyMmM1NWUsIDAuODgpO1xuICAgICAgc2xvdC5yaW5nLmxpbmVTdHlsZSg0LCAweGZmZmZmZiwgMSk7XG4gICAgICBzbG90LnJpbmcuZmlsbENpcmNsZSgwLCAwLCByICsgMyk7XG4gICAgICBzbG90LnJpbmcuc3Ryb2tlQ2lyY2xlKDAsIDAsIHIgKyAzKTtcbiAgICB9IGVsc2Uge1xuICAgICAgc2xvdC5yaW5nLmZpbGxTdHlsZSgweDE3MjU0MiwgMC42NSk7XG4gICAgICBzbG90LnJpbmcubGluZVN0eWxlKDMsIDB4ZmZjYTI4LCAwLjk1KTtcbiAgICAgIHNsb3QucmluZy5maWxsQ2lyY2xlKDAsIDAsIHIpO1xuICAgICAgc2xvdC5yaW5nLnN0cm9rZUNpcmNsZSgwLCAwLCByKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZVNsb3QoY29udm95OiBDb252b3lFbnRpdHksIHNsb3Q6IFNsb3RWaXN1YWwpOiB2b2lkIHtcbiAgICBzbG90LmFjdGl2ZSA9ICFzbG90LmFjdGl2ZTtcbiAgICBzbG90LnNpZ25TcHJpdGUuc2V0VmlzaWJsZShzbG90LmFjdGl2ZSk7XG4gICAgc2xvdC5oaW50VGV4dC5zZXRWaXNpYmxlKCFzbG90LmFjdGl2ZSk7XG4gICAgdGhpcy5yZWRyYXdTbG90UmluZyhzbG90LCBjb252b3kpO1xuXG4gICAgaWYgKHNsb3QuYWN0aXZlKSB7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5Q29tbWFPbigpO1xuICAgICAgc2xvdC5zaWduU3ByaXRlLnNldFNjYWxlKDAuMDggKiB0aGlzLmxheW91dC51aVNjYWxlKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHNsb3Quc2lnblNwcml0ZSxcbiAgICAgICAgc2NhbGU6IDAuMzAgKiB0aGlzLmxheW91dC51aVNjYWxlLFxuICAgICAgICBkdXJhdGlvbjogMTYwLFxuICAgICAgICBlYXNlOiAnQmFjay5PdXQnLFxuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXlDb21tYU9mZigpO1xuICAgIH1cblxuICAgIC8vIElmIE1heW9yIHdhcyBnZW50bHkgd2FpdGluZyBhdCB0aGUgY3Jvc3N3YWxrLCBjaGVjayBpZiBwbGF5ZXIganVzdCBjb21wbGV0ZWQgaXQhXG4gICAgaWYgKGNvbnZveS5zdGF0dXMgPT09ICdtYXlvcl93YWl0JyAmJiB0aGlzLmlzQ29udm95Q29ycmVjdChjb252b3kpKSB7XG4gICAgICB0aGlzLmhhbmRsZUNvbnZveVN1Y2Nlc3MoY29udm95KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUNvbnZveShjb252b3k6IENvbnZveUVudGl0eSwgZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcblxuICAgIGlmIChjb252b3kuc3RhdHVzID09PSAnYXBwcm9hY2hpbmcnKSB7XG4gICAgICBjb252b3kubGVhZFggLT0gY29udm95LnNwZWVkICogZHQ7XG4gICAgICBpZiAoY29udm95LmxlYWRYIDw9IEwuY2hlY2twb2ludFgpIHtcbiAgICAgICAgY29udm95LmxlYWRYID0gTC5jaGVja3BvaW50WDtcbiAgICAgICAgdGhpcy5ldmFsdWF0ZUNvbnZveUF0Q2hlY2twb2ludChjb252b3kpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoY29udm95LnN0YXR1cyA9PT0gJ21heW9yX3dhaXQnKSB7XG4gICAgICAvLyBHZW50bHkgd2FpdCBhdCBjcm9zc3dhbGsgdW50aWwgcGxheWVyIGRyb3BzIHRoZSBjb21tYShzKVxuICAgICAgY29udm95LmxlYWRYID0gTC5jaGVja3BvaW50WDtcbiAgICB9IGVsc2UgaWYgKGNvbnZveS5zdGF0dXMgPT09ICdqYW1tZWQnKSB7XG4gICAgICBjb252b3kuamFtVGltZXIgKz0gZHQ7XG4gICAgICAvLyBBdXRvLWNsZWFyIGFmdGVyIDcuNXMgc28gdGhlIGxhbmUgbmV2ZXIgcGVybWFuZW50bHkgc29mdGxvY2tzXG4gICAgICBpZiAoY29udm95LmphbVRpbWVyID49IDcuNSkge1xuICAgICAgICB0aGlzLnJlc29sdmVKYW0oY29udm95KTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGNvbnZveS5zdGF0dXMgPT09ICdjbGVhcmluZycgfHwgY29udm95LnN0YXR1cyA9PT0gJ3Bhc3NlZCcpIHtcbiAgICAgIGNvbnZveS5sZWFkWCAtPSBjb252b3kuc3BlZWQgKiBkdDtcbiAgICB9XG5cbiAgICB0aGlzLmxheW91dENvbnZveVZpc3VhbHMoY29udm95LCB0aGlzLnNpbVRpbWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRDb252b3lWaXN1YWxzKGNvbnZveTogQ29udm95RW50aXR5LCB0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgbGFuZVkgPSBMLmxhbmVZW2NvbnZveS5sYW5lXTtcbiAgICBjb25zdCBzcGFjaW5nID0gY29udm95LnN0YXR1cyA9PT0gJ2phbW1lZCcgPyBMLnNsb3RTcGFjaW5nICogMC44NCA6IEwuc2xvdFNwYWNpbmc7XG5cbiAgICBjb252b3kudmVoaWNsZXMuZm9yRWFjaCgodiwgaSkgPT4ge1xuICAgICAgY29uc3QgdnggPSBjb252b3kubGVhZFggKyBpICogc3BhY2luZztcbiAgICAgIGNvbnN0IGJvdW5jZSA9XG4gICAgICAgIGNvbnZveS5zdGF0dXMgPT09ICdqYW1tZWQnXG4gICAgICAgICAgPyBNYXRoLnNpbih0ICogMjggKyBpICogMikgKiAxLjZcbiAgICAgICAgICA6IGNvbnZveS5zdGF0dXMgPT09ICdtYXlvcl93YWl0J1xuICAgICAgICAgICAgPyBNYXRoLnNpbih0ICogNCArIGkpICogMS4yXG4gICAgICAgICAgICA6IE1hdGguc2luKHQgKiAxMCArIGkgKiAxLjQpICogMi4yO1xuICAgICAgdi5jb250YWluZXIuc2V0UG9zaXRpb24odngsIGxhbmVZICsgYm91bmNlKTtcbiAgICAgIHYuc3ByaXRlLnNldFJvdGF0aW9uKGNvbnZveS5zdGF0dXMgPT09ICdqYW1tZWQnID8gKGkgJSAyID09PSAwID8gLTAuMDYgOiAwLjA2KSA6IDApO1xuICAgIH0pO1xuXG4gICAgY29udm95LnNsb3RzLmZvckVhY2goKHMsIGkpID0+IHtcbiAgICAgIGNvbnN0IG1pZFggPSBjb252b3kubGVhZFggKyAoaSArIDAuNSkgKiBzcGFjaW5nO1xuICAgICAgY29uc3QgcHVsc2UgPVxuICAgICAgICBjb252b3kucHJvbXB0LmlzTWF5b3JUdXRvcmlhbCAmJiBjb252b3kucHJvbXB0LmNvbW1hU2xvdHMuaW5jbHVkZXMoaSkgJiYgIXMuYWN0aXZlXG4gICAgICAgICAgPyAxICsgTWF0aC5zaW4odCAqIDcpICogMC4xXG4gICAgICAgICAgOiAxO1xuICAgICAgcy5jb250YWluZXIuc2V0UG9zaXRpb24obWlkWCwgbGFuZVkgKyAyICogTC51aVNjYWxlKTtcbiAgICAgIHMuY29udGFpbmVyLnNldFNjYWxlKHB1bHNlKTtcbiAgICB9KTtcblxuICAgIGlmIChjb252b3kuYnViYmxlQ29udGFpbmVyKSB7XG4gICAgICBjb25zdCBieCA9IFBoYXNlci5NYXRoLkNsYW1wKFxuICAgICAgICBjb252b3kubGVhZFggKyBzcGFjaW5nICogMC42LFxuICAgICAgICBNYXRoLm1pbihMLnZpZXdXICogMC41LCAyMTAgKiBMLnVpU2NhbGUpLFxuICAgICAgICBMLnZpZXdXIC0gMjEwICogTC51aVNjYWxlXG4gICAgICApO1xuICAgICAgY29uc3QgYnkgPSBNYXRoLm1heCg5NiAqIEwudWlTY2FsZSwgbGFuZVkgLSAxMjIgKiBMLnVpU2NhbGUpO1xuICAgICAgY29udm95LmJ1YmJsZUNvbnRhaW5lci5zZXRQb3NpdGlvbihieCwgYnkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaXNDb252b3lDb3JyZWN0KGNvbnZveTogQ29udm95RW50aXR5KTogYm9vbGVhbiB7XG4gICAgY29uc3QgZXhwZWN0ZWQgPSBuZXcgU2V0KGNvbnZveS5wcm9tcHQuY29tbWFTbG90cyk7XG4gICAgZm9yIChjb25zdCBzIG9mIGNvbnZveS5zbG90cykge1xuICAgICAgaWYgKGV4cGVjdGVkLmhhcyhzLmluZGV4KSAhPT0gcy5hY3RpdmUpIHtcbiAgICAgICAgcmV0dXJuIGZhbHNlO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgZXZhbHVhdGVDb252b3lBdENoZWNrcG9pbnQoY29udm95OiBDb252b3lFbnRpdHkpOiB2b2lkIHtcbiAgICBjb25zdCBjb3JyZWN0ID0gdGhpcy5pc0NvbnZveUNvcnJlY3QoY29udm95KTtcblxuICAgIC8vIE1heW9yJ3MgVmlzaXQgdHV0b3JpYWwgaXMgZ2VudGxlOiBwYXVzZXMgYXQgY3Jvc3N3YWxrIHVudGlsIGNvcnJlY3QhXG4gICAgaWYgKGNvbnZveS5wcm9tcHQuaXNNYXlvclR1dG9yaWFsICYmICFjb3JyZWN0KSB7XG4gICAgICBjb252b3kuc3RhdHVzID0gJ21heW9yX3dhaXQnO1xuICAgICAgdGhpcy5mbGFzaFN0b3BsaWdodChjb252b3kubGFuZSwgMHhmZmNhMjgpO1xuICAgICAgdGhpcy5odWQuc2V0VGlwKFxuICAgICAgICBcIk1BWU9SJ1MgVklTSVRcIixcbiAgICAgICAgY29udm95LnByb21wdC5tYXlvclRpcCA/PyAnVGFwIHRoZSBncmVlbiBnbG93aW5nIHNsb3QgdG8gZHJvcCB0aGUgY29tbWEhJyxcbiAgICAgICAgJ21heW9yJ1xuICAgICAgKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBUcmFjayBncmFtbWFyIGNhdGVnb3J5IGFjY3VyYWN5XG4gICAgY29uc3Qgc3RhdCA9IHRoaXMuc2tpbGxTdGF0c1tjb252b3kucHJvbXB0LmNhdGVnb3J5XTtcbiAgICBzdGF0LnRvdGFsICs9IDE7XG5cbiAgICBpZiAoY29ycmVjdCkge1xuICAgICAgc3RhdC5jb3JyZWN0ICs9IDE7XG4gICAgICB0aGlzLmhhbmRsZUNvbnZveVN1Y2Nlc3MoY29udm95KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5oYW5kbGVDb252b3lKYW0oY29udm95KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUNvbnZveVN1Y2Nlc3MoY29udm95OiBDb252b3lFbnRpdHkpOiB2b2lkIHtcbiAgICBjb252b3kuc3RhdHVzID0gJ3Bhc3NlZCc7XG4gICAgY29udm95LnNwZWVkID0gTWF0aC5tYXgoY29udm95LmJhc2VTcGVlZCAqIDMuNCwgMzQwKTtcblxuICAgIHRoaXMuY29tYm8gKz0gMTtcbiAgICB0aGlzLmJlc3RDb21ibyA9IE1hdGgubWF4KHRoaXMuYmVzdENvbWJvLCB0aGlzLmNvbWJvKTtcbiAgICBjb25zdCBzcGVlZEJvbnVzID0gY29udm95LmJvb3N0ZWQgPyA1MCA6IDA7XG4gICAgY29uc3QgcG9pbnRzID0gMTAwICogTWF0aC5taW4odGhpcy5jb21ibywgNSkgKyBzcGVlZEJvbnVzO1xuICAgIHRoaXMuc2NvcmUgKz0gcG9pbnRzO1xuICAgIHRoaXMuY29udm95c0NsZWFyZWRJblNoaWZ0ICs9IDE7XG5cbiAgICB0aGlzLmF1ZGlvPy5wbGF5U3VjY2Vzcyh0aGlzLmNvbWJvKTtcbiAgICB0aGlzLmZsYXNoU3RvcGxpZ2h0KGNvbnZveS5sYW5lLCAweDIyYzU1ZSk7XG4gICAgdGhpcy5vZmZpY2VyQ2VsZWJyYXRlKCk7XG5cbiAgICAvLyBNYXJrIGFjdGl2ZSBjb21tYSBzbG90cyBncmVlblxuICAgIGZvciAoY29uc3QgcyBvZiBjb252b3kuc2xvdHMpIHtcbiAgICAgIGlmIChzLmFjdGl2ZSkgdGhpcy5yZWRyYXdTbG90UmluZyhzLCBjb252b3ksICdnb29kJyk7XG4gICAgfVxuXG4gICAgLy8gRmxvYXRpbmcgaGFwcHkgY29taWMgYnViYmxlICsgc2NvcmUgcG9wdXBcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdCdWJibGUoXG4gICAgICBjb252b3kubGVhZFggKyA3MCxcbiAgICAgIHRoaXMubGF5b3V0LmxhbmVZW2NvbnZveS5sYW5lXSAtIDk2ICogdGhpcy5sYXlvdXQudWlTY2FsZSxcbiAgICAgIGAke2NvbnZveS5wcm9tcHQuc3VjY2Vzc0J1YmJsZX0gICske3BvaW50c31gLFxuICAgICAgMHgyMmM1NWVcbiAgICApO1xuXG4gICAgLy8gQ2hlY2sgaGlnaCBzY29yZSBwZXJzaXN0ZW5jZVxuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5yZWNvcmRzLmhpZ2hTY29yZSB8fCB0aGlzLmJlc3RDb21ibyA+IHRoaXMucmVjb3Jkcy5iZXN0U3RyZWFrKSB7XG4gICAgICB0aGlzLnJlY29yZHMuaGlnaFNjb3JlID0gTWF0aC5tYXgodGhpcy5yZWNvcmRzLmhpZ2hTY29yZSwgdGhpcy5zY29yZSk7XG4gICAgICB0aGlzLnJlY29yZHMuYmVzdFN0cmVhayA9IE1hdGgubWF4KHRoaXMucmVjb3Jkcy5iZXN0U3RyZWFrLCB0aGlzLmJlc3RDb21ibyk7XG4gICAgICB0aGlzLnJlY29yZHMuYmVzdFNoaWZ0ID0gTWF0aC5tYXgodGhpcy5yZWNvcmRzLmJlc3RTaGlmdCwgdGhpcy5zaGlmdE51bWJlcik7XG4gICAgICB0aGlzLnJlY29yZHMudG90YWxDbGVhcmVkICs9IDE7XG4gICAgICBzYXZlUmVjb3Jkcyh0aGlzLnJlY29yZHMpO1xuICAgIH1cblxuICAgIHRoaXMuc3luY0h1ZCgpO1xuXG4gICAgLy8gQ2hlY2sgU2hpZnQgY29tcGxldGlvblxuICAgIGlmICh0aGlzLmNvbnZveXNDbGVhcmVkSW5TaGlmdCA+PSB0aGlzLnNoaWZ0Q29uZmlnLmNvbnZveXNSZXF1aXJlZCkge1xuICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KGBTSElGVCAke3RoaXMuc2hpZnROdW1iZXJ9IENPTVBMRVRFISArMjUwYCwgJ3N1Y2Nlc3MnLCAyMDAwKTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMjUwO1xuICAgICAgdGhpcy5saXZlcyA9IE1hdGgubWluKE1BWF9MSVZFUywgdGhpcy5saXZlcyArIDEpO1xuICAgICAgdGhpcy5zdGFydFNoaWZ0KHRoaXMuc2hpZnROdW1iZXIgKyAxKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUNvbnZveUphbShjb252b3k6IENvbnZveUVudGl0eSk6IHZvaWQge1xuICAgIGNvbnZveS5zdGF0dXMgPSAnamFtbWVkJztcbiAgICBjb252b3kuc3BlZWQgPSAwO1xuICAgIGNvbnZveS5qYW1UaW1lciA9IDA7XG4gICAgdGhpcy5jb21ibyA9IDA7XG4gICAgdGhpcy5saXZlcyA9IE1hdGgubWF4KDAsIHRoaXMubGl2ZXMgLSAxKTtcblxuICAgIHRoaXMuYXVkaW8/LnBsYXlKYW0oKTtcbiAgICB0aGlzLmZsYXNoU3RvcGxpZ2h0KGNvbnZveS5sYW5lLCAweGZmNTk1ZSk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjIwLCAwLjAwNyk7XG4gICAgdGhpcy5vZmZpY2VyU3RhdGUgPSAnc3VycHJpc2VkJztcbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoNjAwLCAoKSA9PiB7XG4gICAgICB0aGlzLm9mZmljZXJTdGF0ZSA9ICdpZGxlJztcbiAgICB9KTtcblxuICAgIC8vIEhpZ2hsaWdodCB3cm9uZy9taXNzaW5nIHNsb3RzIGluIGNvcmFsIHJlZFxuICAgIGNvbnN0IGV4cGVjdGVkID0gbmV3IFNldChjb252b3kucHJvbXB0LmNvbW1hU2xvdHMpO1xuICAgIGZvciAoY29uc3QgcyBvZiBjb252b3kuc2xvdHMpIHtcbiAgICAgIGlmIChleHBlY3RlZC5oYXMocy5pbmRleCkgIT09IHMuYWN0aXZlKSB7XG4gICAgICAgIHRoaXMucmVkcmF3U2xvdFJpbmcocywgY29udm95LCAnZXJyb3InKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBCdWlsZCBhbmltYXRlZCBjb21pYyBtaXN1bmRlcnN0YW5kaW5nIGJ1YmJsZVxuICAgIHRoaXMuY3JlYXRlQ29taWNNaXN1bmRlcnN0YW5kaW5nQnViYmxlKGNvbnZveSk7XG4gICAgdGhpcy5zeW5jSHVkKCk7XG5cbiAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMTIwMCwgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3BsYXlpbmcnICYmIHRoaXMubGl2ZXMgPD0gMCkge1xuICAgICAgICAgIHRoaXMudHJpZ2dlckdhbWVPdmVyKCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQ29taWNNaXN1bmRlcnN0YW5kaW5nQnViYmxlKGNvbnZveTogQ29udm95RW50aXR5KTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IG1peCA9IGNvbnZveS5wcm9tcHQuY29taWNNaXh1cDtcbiAgICBjb25zdCBjID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDYwKTtcblxuICAgIGNvbnN0IGJ3ID0gTWF0aC5yb3VuZChQaGFzZXIuTWF0aC5DbGFtcCgzOTAgKiBMLnVpU2NhbGUsIDI4NSwgNDIwKSk7XG4gICAgY29uc3QgYmggPSBNYXRoLnJvdW5kKFBoYXNlci5NYXRoLkNsYW1wKDExOCAqIEwudWlTY2FsZSwgOTgsIDEyNikpO1xuXG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIC8vIFNoYWRvd1xuICAgIGJnLmZpbGxTdHlsZSgweDE3MjU0MiwgMC40KTtcbiAgICBiZy5maWxsUm91bmRlZFJlY3QoLWJ3IC8gMiArIDQsIC1iaCAvIDIgKyA1LCBidywgYmgsIDE4KTtcbiAgICAvLyBNYWluIGNvbWljIGNhcmRcbiAgICBiZy5maWxsU3R5bGUoMHhmZmY5ZWMsIDEpO1xuICAgIGJnLmxpbmVTdHlsZSg0LCAweGZmNTk1ZSwgMSk7XG4gICAgYmcuZmlsbFJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgMTgpO1xuICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgMTgpO1xuICAgIC8vIFBvaW50ZXIgdGFpbFxuICAgIGJnLmZpbGxTdHlsZSgweGZmZjllYywgMSk7XG4gICAgYmcuZmlsbFRyaWFuZ2xlKC0xMiwgYmggLyAyIC0gMiwgMTIsIGJoIC8gMiAtIDIsIDAsIGJoIC8gMiArIDEyKTtcbiAgICBjLmFkZChiZyk7XG5cbiAgICAvLyBMZWZ0IGNvbWljIHZpc3VhbDogU3VycHJpc2VkIEdyYW5kbWEgc3ByaXRlIG9yIGV4cHJlc3NpdmUgYmFkZ2VcbiAgICBjb25zdCBpY29uWCA9IC1idyAvIDIgKyA0MiAqIEwudWlTY2FsZTtcbiAgICBpZiAobWl4LnVzZUdyYW5kbWFJY29uKSB7XG4gICAgICBjb25zdCBncmFuZG1hID0gdGhpcy5hZGRcbiAgICAgICAgLnNwcml0ZShpY29uWCwgLTQgKiBMLnVpU2NhbGUsICdwcm9wcycsIDIpXG4gICAgICAgIC5zZXRTY2FsZSgwLjI4ICogTC51aVNjYWxlKTtcbiAgICAgIGMuYWRkKGdyYW5kbWEpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBiYWRnZSA9IHRoaXMuYWRkLmNpcmNsZShpY29uWCwgLTQgKiBMLnVpU2NhbGUsIDI2ICogTC51aVNjYWxlLCAweGZlZTJlMik7XG4gICAgICBiYWRnZS5zZXRTdHJva2VTdHlsZSgzLCAweGZmNTk1ZSk7XG4gICAgICBjb25zdCBlbSA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGljb25YLCAtNCAqIEwudWlTY2FsZSwgbWl4LmVtb2ppLCB7XG4gICAgICAgICAgZm9udFNpemU6IGAke01hdGgucm91bmQoMjggKiBMLnVpU2NhbGUpfXB4YCxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgYy5hZGQoW2JhZGdlLCBlbV0pO1xuICAgIH1cblxuICAgIGNvbnN0IHRleHRYID0gLWJ3IC8gMiArIDgyICogTC51aVNjYWxlO1xuICAgIGNvbnN0IHdyYXBXID0gYncgLSA5NiAqIEwudWlTY2FsZTtcblxuICAgIGNvbnN0IGhlYWRUeHQgPSB0aGlzLmFkZC50ZXh0KHRleHRYLCAtYmggLyAyICsgMTAgKiBMLnVpU2NhbGUsIG1peC5oZWFkbGluZSwge1xuICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogYCR7TWF0aC5yb3VuZCgxOCAqIEwudWlTY2FsZSl9cHhgLFxuICAgICAgY29sb3I6ICcjZGMyNjI2JyxcbiAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiB3cmFwVyB9LFxuICAgIH0pO1xuXG4gICAgY29uc3QgY2FwVHh0ID0gdGhpcy5hZGQudGV4dCh0ZXh0WCwgLWJoIC8gMiArIDM0ICogTC51aVNjYWxlLCBtaXgucnVsZVRpcCwge1xuICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiBgJHtNYXRoLnJvdW5kKDEzICogTC51aVNjYWxlKX1weGAsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnIzFlMjkzYicsXG4gICAgICB3b3JkV3JhcDogeyB3aWR0aDogd3JhcFcgfSxcbiAgICB9KTtcblxuICAgIC8vIFRhcCB0byBjbGVhciBDVEEgcGlsbCBhdCBib3R0b20gcmlnaHQgb2YgYnViYmxlXG4gICAgY29uc3QgY3RhVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIGJoIC8gMiAtIDE4ICogTC51aVNjYWxlLCAnVEFQIEhFUkUgVE8gQ0xFQVIgSkFNICYgRklYIENPTU1BUyEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogYCR7TWF0aC5yb3VuZCgxMyAqIEwudWlTY2FsZSl9cHhgLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjZmY1OTVlJyxcbiAgICAgICAgcGFkZGluZzogeyBsZWZ0OiAxMCwgcmlnaHQ6IDEwLCB0b3A6IDMsIGJvdHRvbTogMyB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGhpdCA9IHRoaXMuYWRkXG4gICAgICAuem9uZSgwLCAwLCBidyArIDIwLCBiaCArIDIwKVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGhpdC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAoY29udm95LnN0YXR1cyA9PT0gJ2phbW1lZCcpIHtcbiAgICAgICAgdGhpcy5yZXNvbHZlSmFtKGNvbnZveSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBjLmFkZChbaGVhZFR4dCwgY2FwVHh0LCBjdGFUeHQsIGhpdF0pO1xuICAgIGMuc2V0U2NhbGUoMC4zKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogYyxcbiAgICAgIHNjYWxlOiAxLFxuICAgICAgZHVyYXRpb246IDIxMCxcbiAgICAgIGVhc2U6ICdCYWNrLk91dCcsXG4gICAgfSk7XG5cbiAgICBjb252b3kuYnViYmxlQ29udGFpbmVyID0gYztcbiAgICBjb252b3kuY2xlYXJIaXRab25lID0gaGl0O1xuICB9XG5cbiAgcHJpdmF0ZSByZXNvbHZlSmFtKGNvbnZveTogQ29udm95RW50aXR5KTogdm9pZCB7XG4gICAgaWYgKGNvbnZveS5zdGF0dXMgIT09ICdqYW1tZWQnKSByZXR1cm47XG4gICAgY29udm95LnN0YXR1cyA9ICdjbGVhcmluZyc7XG4gICAgY29udm95LnNwZWVkID0gMjkwO1xuXG4gICAgLy8gU25hcCBjb3JyZWN0IGNvbW1hcyBpbnRvIHBsYWNlIHNvIHBsYXllciBzZWVzIHRoZSBleGFjdCByaWdodCBhbnN3ZXIhXG4gICAgY29uc3QgZXhwZWN0ZWQgPSBuZXcgU2V0KGNvbnZveS5wcm9tcHQuY29tbWFTbG90cyk7XG4gICAgZm9yIChjb25zdCBzIG9mIGNvbnZveS5zbG90cykge1xuICAgICAgcy5hY3RpdmUgPSBleHBlY3RlZC5oYXMocy5pbmRleCk7XG4gICAgICBzLnNpZ25TcHJpdGUuc2V0VmlzaWJsZShzLmFjdGl2ZSk7XG4gICAgICBzLmhpbnRUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5yZWRyYXdTbG90UmluZyhzLCBjb252b3ksIHMuYWN0aXZlID8gJ2dvb2QnIDogJ25vcm1hbCcpO1xuICAgIH1cblxuICAgIGlmIChjb252b3kuYnViYmxlQ29udGFpbmVyKSB7XG4gICAgICBjb252b3kuYnViYmxlQ29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICAgIGNvbnZveS5idWJibGVDb250YWluZXIgPSB1bmRlZmluZWQ7XG4gICAgfVxuXG4gICAgdGhpcy5hdWRpbz8ucGxheUNsZWFyKCk7XG4gICAgdGhpcy5mbGFzaFN0b3BsaWdodChjb252b3kubGFuZSwgMHgyMmM1NWUpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyR2FtZU92ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5waGFzZSA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5yZWNvcmRzLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMucmVjb3Jkcy5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgIHRoaXMucmVjb3Jkcy5iZXN0U3RyZWFrID0gTWF0aC5tYXgodGhpcy5yZWNvcmRzLmJlc3RTdHJlYWssIHRoaXMuYmVzdENvbWJvKTtcbiAgICB0aGlzLnJlY29yZHMuYmVzdFNoaWZ0ID0gTWF0aC5tYXgodGhpcy5yZWNvcmRzLmJlc3RTaGlmdCwgdGhpcy5zaGlmdE51bWJlcik7XG4gICAgc2F2ZVJlY29yZHModGhpcy5yZWNvcmRzKTtcblxuICAgIHRoaXMuaHVkLnNob3dHYW1lT3Zlcih7XG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGhpZ2hTY29yZTogdGhpcy5yZWNvcmRzLmhpZ2hTY29yZSxcbiAgICAgIGJlc3RDb21ibzogdGhpcy5iZXN0Q29tYm8sXG4gICAgICBzdGF0czogdGhpcy5za2lsbFN0YXRzLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nQnViYmxlKHg6IG51bWJlciwgeTogbnVtYmVyLCB0ZXh0OiBzdHJpbmcsIGNvbG9yOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgY2xhbXBlZFggPSBQaGFzZXIuTWF0aC5DbGFtcCh4LCAxMjAsIEwudmlld1cgLSAxNDApO1xuICAgIGNvbnN0IGNsYW1wZWRZID0gUGhhc2VyLk1hdGguQ2xhbXAoeSwgODIsIEwudmlld0ggLSA5MCk7XG4gICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY2xhbXBlZFgsIGNsYW1wZWRZLCB0ZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogYCR7TWF0aC5yb3VuZCgxOSAqIEwudWlTY2FsZSl9cHhgLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6IGAjJHtjb2xvci50b1N0cmluZygxNikucGFkU3RhcnQoNiwgJzAnKX1gLFxuICAgICAgICBzdHJva2U6ICcjMTcyNTQyJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgICBwYWRkaW5nOiB7IGxlZnQ6IDEyLCByaWdodDogMTIsIHRvcDogNSwgYm90dG9tOiA1IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoNjUpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGxhYmVsLFxuICAgICAgeTogY2xhbXBlZFkgLSA0NiAqIEwudWlTY2FsZSxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDEwNTAsXG4gICAgICBlYXNlOiAnQ3ViaWMuT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IGxhYmVsLmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZmxhc2hTdG9wbGlnaHQobGFuZTogMCB8IDEsIGNvbG9yOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBnbG93ID0gdGhpcy5zdG9wbGlnaHRHbG93c1tsYW5lXTtcbiAgICBpZiAoIWdsb3cpIHJldHVybjtcbiAgICBnbG93LnNldEZpbGxTdHlsZShjb2xvciwgMC45KTtcbiAgICBnbG93LnNldFNjYWxlKDEuMyk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGdsb3csXG4gICAgICBhbHBoYTogMCxcbiAgICAgIHNjYWxlOiAwLjcsXG4gICAgICBkdXJhdGlvbjogNjUwLFxuICAgICAgZWFzZTogJ1F1YWQuT3V0JyxcbiAgICAgIG9uU3RhcnQ6ICgpID0+IGdsb3cuc2V0QWxwaGEoMC45KSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgb2ZmaWNlckNlbGVicmF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLm9mZmljZXJTdGF0ZSA9ICdjaGVlcic7XG4gICAgY29uc3Qgc3RhcnRZID0gdGhpcy5vZmZpY2VyU3ByaXRlLnk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMub2ZmaWNlclNwcml0ZSxcbiAgICAgIHk6IHN0YXJ0WSAtIDEyICogdGhpcy5sYXlvdXQudWlTY2FsZSxcbiAgICAgIGR1cmF0aW9uOiAxNDAsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgZWFzZTogJ1F1YWQuT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5vZmZpY2VyU3RhdGUgPSAnaWRsZSc7XG4gICAgICB9LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRGcm9udEFjdGlvbmFibGVDb252b3koKTogQ29udm95RW50aXR5IHwgdW5kZWZpbmVkIHtcbiAgICBjb25zdCBjYW5kaWRhdGVzID0gdGhpcy5jb252b3lzLmZpbHRlcihcbiAgICAgIChjKSA9PiBjLnN0YXR1cyA9PT0gJ2FwcHJvYWNoaW5nJyB8fCBjLnN0YXR1cyA9PT0gJ21heW9yX3dhaXQnXG4gICAgKTtcbiAgICBjYW5kaWRhdGVzLnNvcnQoKGEsIGIpID0+IGEubGVhZFggLSBiLmxlYWRYKTtcbiAgICByZXR1cm4gY2FuZGlkYXRlc1swXTtcbiAgfVxuXG4gIHByaXZhdGUgZGVzdHJveUNvbnZveShjb252b3k6IENvbnZveUVudGl0eSk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgdiBvZiBjb252b3kudmVoaWNsZXMpIHYuY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICBmb3IgKGNvbnN0IHMgb2YgY29udm95LnNsb3RzKSBzLmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgaWYgKGNvbnZveS5idWJibGVDb250YWluZXIpIGNvbnZveS5idWJibGVDb250YWluZXIuZGVzdHJveSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkZXN0cm95QWxsQ29udm95cygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jb252b3lzKSB7XG4gICAgICB0aGlzLmRlc3Ryb3lDb252b3koYyk7XG4gICAgfVxuICAgIHRoaXMuY29udm95cyA9IFtdO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jSHVkKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkLnVwZGF0ZUh1ZCh7XG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGNvbWJvOiB0aGlzLmNvbWJvLFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICBtYXhMaXZlczogTUFYX0xJVkVTLFxuICAgICAgc2hpZnRUaXRsZTogdGhpcy5zaGlmdENvbmZpZy50aXRsZSxcbiAgICAgIGNsZWFyZWQ6IHRoaXMuY29udm95c0NsZWFyZWRJblNoaWZ0LFxuICAgICAgdGFyZ2V0OiB0aGlzLnNoaWZ0Q29uZmlnLmNvbnZveXNSZXF1aXJlZCxcbiAgICB9KTtcbiAgfVxufVxuIiwgImltcG9ydCB7IFNlbnRlbmNlUHJvbXB0LCBTaGlmdENvbmZpZywgU2tpbGxDYXRlZ29yeSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IENBVEVHT1JZX0xBQkVMUzogUmVjb3JkPFNraWxsQ2F0ZWdvcnksIHN0cmluZz4gPSB7XG4gIGRpcmVjdF9hZGRyZXNzOiAnRGlyZWN0IEFkZHJlc3MnLFxuICBzZXJpZXM6ICdMaXN0cyAmIFNlcmllcycsXG4gIGRhdGVzOiAnRGF0ZXMnLFxuICBhZGRyZXNzZXM6ICdBZGRyZXNzZXMnLFxuICBpbnRyb19jbGF1c2U6ICdJbnRybyBDbGF1c2VzJyxcbn07XG5cbmV4cG9ydCBjb25zdCBNQVlPUl9UVVRPUklBTFM6IFJlY29yZDxzdHJpbmcsIFNlbnRlbmNlUHJvbXB0PiA9IHtcbiAgbWF5b3JfMToge1xuICAgIGlkOiAnbWF5b3JfMScsXG4gICAgY2F0ZWdvcnk6ICdkaXJlY3RfYWRkcmVzcycsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ0RpcmVjdCBBZGRyZXNzJyxcbiAgICBzZWdtZW50czogWydXZWxjb21lJywgJ01heW9yISddLFxuICAgIGNvbW1hU2xvdHM6IFswXSxcbiAgICBpc01heW9yVHV0b3JpYWw6IHRydWUsXG4gICAgbWF5b3JUaXA6ICdUYXAgdGhlIGdsb3dpbmcgc2xvdCBiZWZvcmUgYSBuYW1lIGluIGRpcmVjdCBhZGRyZXNzIScsXG4gICAgc3VjY2Vzc0J1YmJsZTogJ1RoYW5rIHlvdSwgT2ZmaWNlciEnLFxuICAgIGNvbWljTWl4dXA6IHtcbiAgICAgIGhlYWRsaW5lOiAnV0FJVFx1MjAxNFdITyBJUyBXRUxDT01FPyEnLFxuICAgICAgY2FwdGlvbjogJ01pc3NpbmcgYSBjb21tYSBiZWZvcmUgXCJNYXlvciFcIicsXG4gICAgICBydWxlVGlwOiAnUHV0IGEgY29tbWEgYmVmb3JlIGEgbmFtZSB3aGVuIHNwZWFraW5nIGRpcmVjdGx5IHRvIHNvbWVvbmUuJyxcbiAgICAgIGVtb2ppOiAnXHVEODNDXHVERkE5JyxcbiAgICB9LFxuICB9LFxuICBtYXlvcl8yOiB7XG4gICAgaWQ6ICdtYXlvcl8yJyxcbiAgICBjYXRlZ29yeTogJ3NlcmllcycsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ0xpc3RzICYgU2VyaWVzJyxcbiAgICBzZWdtZW50czogWydQYXJhZGUgZmxhZ3MnLCAnaG9ybnMnLCAnYW5kIGNvbmZldHRpISddLFxuICAgIGNvbW1hU2xvdHM6IFswLCAxXSxcbiAgICBpc01heW9yVHV0b3JpYWw6IHRydWUsXG4gICAgbWF5b3JUaXA6ICdTZXBhcmF0ZSAzIG9yIG1vcmUgaXRlbXMgaW4gYSBsaXN0IHdpdGggY29tbWFzIScsXG4gICAgc3VjY2Vzc0J1YmJsZTogJ1doYXQgYSBwYXJhZGUhJyxcbiAgICBjb21pY01peHVwOiB7XG4gICAgICBoZWFkbGluZTogJ0ZMQUctSE9STi1DT05GRVRUSSBCTE9CIScsXG4gICAgICBjYXB0aW9uOiAnVGhlIHBhcmFkZSBzdXBwbGllcyBnb3QgbWFzaGVkIHRvZ2V0aGVyIScsXG4gICAgICBydWxlVGlwOiAnVXNlIGNvbW1hcyB0byBzZXBhcmF0ZSB0aHJlZSBvciBtb3JlIGl0ZW1zIGluIGEgc2VyaWVzLicsXG4gICAgICBlbW9qaTogJ1x1RDgzQ1x1REZCQScsXG4gICAgfSxcbiAgfSxcbiAgbWF5b3JfMzoge1xuICAgIGlkOiAnbWF5b3JfMycsXG4gICAgY2F0ZWdvcnk6ICdkYXRlcycsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ0RhdGVzJyxcbiAgICBzZWdtZW50czogWydPbiBKdWx5IDQnLCAnMTc3NicsICd3ZSBjaGVlcmVkLiddLFxuICAgIGNvbW1hU2xvdHM6IFswLCAxXSxcbiAgICBpc01heW9yVHV0b3JpYWw6IHRydWUsXG4gICAgbWF5b3JUaXA6ICdQdXQgY29tbWFzIGJldHdlZW4gdGhlIGRheSBhbmQgeWVhciwgYW5kIGFmdGVyIHRoZSB5ZWFyIScsXG4gICAgc3VjY2Vzc0J1YmJsZTogJ01hcmsgdGhlIGNhbGVuZGFyIScsXG4gICAgY29taWNNaXh1cDoge1xuICAgICAgaGVhZGxpbmU6ICdKVUxZIDQxLDc3Nj8hJyxcbiAgICAgIGNhcHRpb246ICdUaGF0IG1vbnRoIGhhcyB3YXkgdG9vIG1hbnkgZGF5cyEnLFxuICAgICAgcnVsZVRpcDogJ1VzZSBhIGNvbW1hIGJldHdlZW4gdGhlIGRheSBhbmQgeWVhciwgYW5kIGFmdGVyIHRoZSB5ZWFyIG1pZC1zZW50ZW5jZS4nLFxuICAgICAgZW1vamk6ICdcdUQ4M0RcdURDQzUnLFxuICAgIH0sXG4gIH0sXG4gIG1heW9yXzQ6IHtcbiAgICBpZDogJ21heW9yXzQnLFxuICAgIGNhdGVnb3J5OiAnYWRkcmVzc2VzJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnQWRkcmVzc2VzJyxcbiAgICBzZWdtZW50czogWydNYWlsIHRvIDEyIE9hayBTdCcsICdBdXN0aW4nLCAnVGV4YXMuJ10sXG4gICAgY29tbWFTbG90czogWzAsIDFdLFxuICAgIGlzTWF5b3JUdXRvcmlhbDogdHJ1ZSxcbiAgICBtYXlvclRpcDogJ1B1dCBjb21tYXMgYmV0d2VlbiBzdHJlZXQsIGNpdHksIGFuZCBzdGF0ZSEnLFxuICAgIHN1Y2Nlc3NCdWJibGU6ICdEZWxpdmVyZWQgcmlnaHQgb24gdGltZSEnLFxuICAgIGNvbWljTWl4dXA6IHtcbiAgICAgIGhlYWRsaW5lOiAnTE9TVCBJTiBBVVNUSU5URVhBUyBTVCEnLFxuICAgICAgY2FwdGlvbjogJ1RoZSBtYWlsIHRydWNrIGRyb3ZlIGluIGNpcmNsZXMhJyxcbiAgICAgIHJ1bGVUaXA6ICdTZXBhcmF0ZSBzdHJlZXQsIGNpdHksIGFuZCBzdGF0ZSB3aXRoIGNvbW1hcyBpbiBhbiBhZGRyZXNzLicsXG4gICAgICBlbW9qaTogJ1x1RDgzRFx1RENFQycsXG4gICAgfSxcbiAgfSxcbiAgbWF5b3JfNToge1xuICAgIGlkOiAnbWF5b3JfNScsXG4gICAgY2F0ZWdvcnk6ICdpbnRyb19jbGF1c2UnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdJbnRybyBDbGF1c2VzJyxcbiAgICBzZWdtZW50czogWydBZnRlciB0aGUgcGFyYWRlIGVuZGVkJywgJ2V2ZXJ5b25lIHdhdmVkLiddLFxuICAgIGNvbW1hU2xvdHM6IFswXSxcbiAgICBpc01heW9yVHV0b3JpYWw6IHRydWUsXG4gICAgbWF5b3JUaXA6ICdQbGFjZSBhIGNvbW1hIHJpZ2h0IGFmdGVyIGFuIGludHJvZHVjdG9yeSBjbGF1c2UhJyxcbiAgICBzdWNjZXNzQnViYmxlOiAnU21vb3RoIGRvd250b3duIGZsb3chJyxcbiAgICBjb21pY01peHVwOiB7XG4gICAgICBoZWFkbGluZTogJ1RIRSBQQVJBREUgRU5ERUQgRVZFUllPTkU/IScsXG4gICAgICBjYXB0aW9uOiAnV2hvYSwgcGF1c2UgYWZ0ZXIgdGhlIGludHJvIHBocmFzZSEnLFxuICAgICAgcnVsZVRpcDogJ1VzZSBhIGNvbW1hIGFmdGVyIGFuIGludHJvZHVjdG9yeSBjbGF1c2UgYXQgdGhlIHN0YXJ0IG9mIGEgc2VudGVuY2UuJyxcbiAgICAgIGVtb2ppOiAnXHVEODNEXHVERUE2JyxcbiAgICB9LFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFNFTlRFTkNFX0JBTks6IFNlbnRlbmNlUHJvbXB0W10gPSBbXG4gIC8vIC0tLSBESVJFQ1QgQUREUkVTUyAtLS1cbiAge1xuICAgIGlkOiAnZGFfMScsXG4gICAgY2F0ZWdvcnk6ICdkaXJlY3RfYWRkcmVzcycsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ0RpcmVjdCBBZGRyZXNzJyxcbiAgICBzZWdtZW50czogW1wiTGV0J3NcIiwgJ2VhdCcsICdHcmFuZG1hISddLFxuICAgIGNvbW1hU2xvdHM6IFsxXSxcbiAgICBzdWNjZXNzQnViYmxlOiAnWXVtISBEaW5uZXIgaXMgc2VydmVkIScsXG4gICAgY29taWNNaXh1cDoge1xuICAgICAgaGVhZGxpbmU6IFwiV0hPQSEgRE9OJ1QgRUFUIE1FIVwiLFxuICAgICAgY2FwdGlvbjogJ1dpdGhvdXQgYSBjb21tYSwgaXQgc291bmRzIGxpa2UgR3JhbmRtYSBpcyBkaW5uZXIhJyxcbiAgICAgIHJ1bGVUaXA6ICdQdXQgYSBjb21tYSBiZWZvcmUgYSBuYW1lIHdoZW4gdGFsa2luZyBkaXJlY3RseSB0byBzb21lb25lLicsXG4gICAgICBlbW9qaTogJ1x1RDgzRFx1REM3NScsXG4gICAgICB1c2VHcmFuZG1hSWNvbjogdHJ1ZSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdkYV8yJyxcbiAgICBjYXRlZ29yeTogJ2RpcmVjdF9hZGRyZXNzJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnRGlyZWN0IEFkZHJlc3MnLFxuICAgIHNlZ21lbnRzOiBbJ1BsZWFzZScsICdwYXNzIHRoZSBtYXAnLCAnTGVvLiddLFxuICAgIGNvbW1hU2xvdHM6IFsxXSxcbiAgICBzdWNjZXNzQnViYmxlOiAnSGVyZSB5b3UgZ28sIHBhbCEnLFxuICAgIGNvbWljTWl4dXA6IHtcbiAgICAgIGhlYWRsaW5lOiAnUEFTUyBUSEUgTUFQLUxFTz8hJyxcbiAgICAgIGNhcHRpb246ICdMZW8gaXMgYSBmcmllbmQsIG5vdCBhIHR5cGUgb2YgbWFwIScsXG4gICAgICBydWxlVGlwOiAnVXNlIGEgY29tbWEgYmVmb3JlIGEgcGVyc29uXHUyMDE5cyBuYW1lIGF0IHRoZSBlbmQgb2YgYSBzZW50ZW5jZS4nLFxuICAgICAgZW1vamk6ICdcdUQ4M0RcdURERkFcdUZFMEYnLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2RhXzMnLFxuICAgIGNhdGVnb3J5OiAnZGlyZWN0X2FkZHJlc3MnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdEaXJlY3QgQWRkcmVzcycsXG4gICAgc2VnbWVudHM6IFsnTWF5YScsICd3YXRjaCBvdXQnLCAnZm9yIHB1ZGRsZXMhJ10sXG4gICAgY29tbWFTbG90czogWzBdLFxuICAgIHN1Y2Nlc3NCdWJibGU6ICdEcnkgc2hvZXMgc2F2ZWQhJyxcbiAgICBjb21pY01peHVwOiB7XG4gICAgICBoZWFkbGluZTogJ01BWUEtV0FUQ0ggQUNUSVZBVEVEPyEnLFxuICAgICAgY2FwdGlvbjogJ1BhdXNlIHJpZ2h0IGFmdGVyIGNhbGxpbmcgTWF5YVx1MjAxOXMgbmFtZSEnLFxuICAgICAgcnVsZVRpcDogJ1B1dCBhIGNvbW1hIGFmdGVyIGEgbmFtZSB3aGVuIGFkZHJlc3Npbmcgc29tZW9uZSBhdCB0aGUgc3RhcnQuJyxcbiAgICAgIGVtb2ppOiAnXHVEODNEXHVEQ0E2JyxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdkYV80JyxcbiAgICBjYXRlZ29yeTogJ2RpcmVjdF9hZGRyZXNzJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnRGlyZWN0IEFkZHJlc3MnLFxuICAgIHNlZ21lbnRzOiBbJ1RpbWUgdG8nLCAnYmFrZScsICdHcmFuZHBhISddLFxuICAgIGNvbW1hU2xvdHM6IFsxXSxcbiAgICBzdWNjZXNzQnViYmxlOiAnRnJlc2ggY29va2llcyBjb21pbmcgdXAhJyxcbiAgICBjb21pY01peHVwOiB7XG4gICAgICBoZWFkbGluZTogJ0hFWSEgSSBBTSBOT1QgQSBQSUUhJyxcbiAgICAgIGNhcHRpb246ICdHcmFuZHBhIGp1bXBlZCBvdXQgb2YgdGhlIGtpdGNoZW4gaW4gYWxhcm0hJyxcbiAgICAgIHJ1bGVUaXA6ICdBIGNvbW1hIGJlZm9yZSBhIG5hbWUgc2F2ZXMgR3JhbmRwYSBmcm9tIHRoZSBvdmVuIScsXG4gICAgICBlbW9qaTogJ1x1RDgzQ1x1REY2QScsXG4gICAgICB1c2VHcmFuZG1hSWNvbjogdHJ1ZSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdkYV81JyxcbiAgICBjYXRlZ29yeTogJ2RpcmVjdF9hZGRyZXNzJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnRGlyZWN0IEFkZHJlc3MnLFxuICAgIHNlZ21lbnRzOiBbJ0NhbiB5b3UnLCAnaGVscCBtZScsICdDb2FjaD8nXSxcbiAgICBjb21tYVNsb3RzOiBbMV0sXG4gICAgc3VjY2Vzc0J1YmJsZTogJ1RlYW13b3JrIHdpbnMhJyxcbiAgICBjb21pY01peHVwOiB7XG4gICAgICBoZWFkbGluZTogJ0hFTFAgTUUtQ09BQ0g/IScsXG4gICAgICBjYXB0aW9uOiAnVGhlIHdoaXN0bGUgdGFuZ2xlZCBpbiB0aGUgc2VudGVuY2UhJyxcbiAgICAgIHJ1bGVUaXA6ICdBZGQgYSBjb21tYSBiZWZvcmUgYSB0aXRsZSBvciBuYW1lIGluIGRpcmVjdCBhZGRyZXNzLicsXG4gICAgICBlbW9qaTogJ1x1RDgzQ1x1REZDNScsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZGFfNicsXG4gICAgY2F0ZWdvcnk6ICdkaXJlY3RfYWRkcmVzcycsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ0RpcmVjdCBBZGRyZXNzJyxcbiAgICBzZWdtZW50czogWydTYW0nLCAneW91ciBiYWNrcGFjaycsICdpcyBvcGVuLiddLFxuICAgIGNvbW1hU2xvdHM6IFswXSxcbiAgICBzdWNjZXNzQnViYmxlOiAnWmlwcGVkIHJpZ2h0IHVwIScsXG4gICAgY29taWNNaXh1cDoge1xuICAgICAgaGVhZGxpbmU6ICdXSE8gSVMgU0FNLVlPVVI/IScsXG4gICAgICBjYXB0aW9uOiAnTm90ZWJvb2tzIHR1bWJsZWQgb250byB0aGUgY3Jvc3N3YWxrIScsXG4gICAgICBydWxlVGlwOiAnUGxhY2UgYSBjb21tYSByaWdodCBhZnRlciB0aGUgbmFtZSB5b3UgYXJlIGNhbGxpbmcuJyxcbiAgICAgIGVtb2ppOiAnXHVEODNDXHVERjkyJyxcbiAgICB9LFxuICB9LFxuXG4gIC8vIC0tLSBTRVJJRVMgLyBMSVNUUyAtLS1cbiAge1xuICAgIGlkOiAnc3JfMScsXG4gICAgY2F0ZWdvcnk6ICdzZXJpZXMnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdMaXN0cyAmIFNlcmllcycsXG4gICAgc2VnbWVudHM6IFsnSSBuZWVkIGFwcGxlcycsICdiYW5hbmFzJywgJ2FuZCBtaWxrLiddLFxuICAgIGNvbW1hU2xvdHM6IFswLCAxXSxcbiAgICBzdWNjZXNzQnViYmxlOiAnRnJlc2ggZ3JvY2VyeSBydW4hJyxcbiAgICBjb21pY01peHVwOiB7XG4gICAgICBoZWFkbGluZTogJ0FQUExFLUJBTkFOQS1NSUxLIFNPVVAhJyxcbiAgICAgIGNhcHRpb246ICdBbGwgdGhlIGdyb2NlcmllcyBjcmFzaGVkIGludG8gb25lIHdlaXJkIHNtb290aGllIScsXG4gICAgICBydWxlVGlwOiAnUHV0IGNvbW1hcyBiZXR3ZWVuIGl0ZW1zIGluIGEgbGlzdCBvZiB0aHJlZSBvciBtb3JlLicsXG4gICAgICBlbW9qaTogJ1x1RDgzQ1x1REY0QycsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3JfMicsXG4gICAgY2F0ZWdvcnk6ICdzZXJpZXMnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdMaXN0cyAmIFNlcmllcycsXG4gICAgc2VnbWVudHM6IFsnV2Ugc2F3IGxpb25zJywgJ3plYnJhcycsICdhbmQgYmVhcnMuJ10sXG4gICAgY29tbWFTbG90czogWzAsIDFdLFxuICAgIHN1Y2Nlc3NCdWJibGU6ICdCZXN0IHpvbyB0cmlwIGV2ZXIhJyxcbiAgICBjb21pY01peHVwOiB7XG4gICAgICBoZWFkbGluZTogJ0EgTElPTi1aRUJSQS1CRUFSPyEnLFxuICAgICAgY2FwdGlvbjogJ1doYXQga2luZCBvZiBzdHJpcGVkIGZ1cnJ5IG1vbnN0ZXIgaXMgdGhhdD8hJyxcbiAgICAgIHJ1bGVUaXA6ICdTZXBhcmF0ZSBlYWNoIGFuaW1hbCBpbiB0aGUgbGlzdCB3aXRoIGEgY29tbWEuJyxcbiAgICAgIGVtb2ppOiAnXHVEODNFXHVERDgxJyxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdzcl8zJyxcbiAgICBjYXRlZ29yeTogJ3NlcmllcycsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ0xpc3RzICYgU2VyaWVzJyxcbiAgICBzZWdtZW50czogWydQYWNrIGhhdHMnLCAnZ2xvdmVzJywgJ2FuZCBzY2FydmVzLiddLFxuICAgIGNvbW1hU2xvdHM6IFswLCAxXSxcbiAgICBzdWNjZXNzQnViYmxlOiAnQ296eSBhbmQgcmVhZHkhJyxcbiAgICBjb21pY01peHVwOiB7XG4gICAgICBoZWFkbGluZTogJ0hBVC1HTE9WRS1TQ0FSRiBNT05TVEVSIScsXG4gICAgICBjYXB0aW9uOiAnV2ludGVyIGdlYXIgdGFuZ2xlZCBpbiBhIGdpYW50IGtub3QhJyxcbiAgICAgIHJ1bGVUaXA6ICdVc2UgY29tbWFzIHRvIHNlcGFyYXRlIHRocmVlIG9yIG1vcmUgaXRlbXMgaW4gYSBzZXJpZXMuJyxcbiAgICAgIGVtb2ppOiAnXHVEODNFXHVEREU0JyxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdzcl80JyxcbiAgICBjYXRlZ29yeTogJ3NlcmllcycsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ0xpc3RzICYgU2VyaWVzJyxcbiAgICBzZWdtZW50czogWydTaGUgbGlrZXMgY29va2luZycsICdoZXIgZG9nJywgJ2FuZCBtdXNpYy4nXSxcbiAgICBjb21tYVNsb3RzOiBbMCwgMV0sXG4gICAgc3VjY2Vzc0J1YmJsZTogJ0hhcHB5IHB1cHB5ICYgdHVuZXMhJyxcbiAgICBjb21pY01peHVwOiB7XG4gICAgICBoZWFkbGluZTogJ0NPT0tJTkcgSEVSIERPRz8hJyxcbiAgICAgIGNhcHRpb246ICdUaGUgcHVwcHkgZ2FzcGVkIGFuZCBoaWQgYmVoaW5kIGEgaHlkcmFudCEnLFxuICAgICAgcnVsZVRpcDogJ0NvbW1hcyBrZWVwIGV2ZXJ5IGl0ZW0gaW4gYSBsaXN0IHNhZmVseSBzZXBhcmF0ZSEnLFxuICAgICAgZW1vamk6ICdcdUQ4M0RcdURDMzYnLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NyXzUnLFxuICAgIGNhdGVnb3J5OiAnc2VyaWVzJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnTGlzdHMgJiBTZXJpZXMnLFxuICAgIHNlZ21lbnRzOiBbJ1BhaW50IHJlZCcsICd5ZWxsb3cnLCAnYW5kIGJsdWUuJ10sXG4gICAgY29tbWFTbG90czogWzAsIDFdLFxuICAgIHN1Y2Nlc3NCdWJibGU6ICdCcmlnaHQgcmFpbmJvdyEnLFxuICAgIGNvbWljTWl4dXA6IHtcbiAgICAgIGhlYWRsaW5lOiAnTVVERFkgQlJPV04gUFVERExFIScsXG4gICAgICBjYXB0aW9uOiAnVGhlIHBhaW50IGJ1Y2tldHMgY29sbGlkZWQgd2l0aG91dCBjb21tYXMhJyxcbiAgICAgIHJ1bGVUaXA6ICdTZXBhcmF0ZSBpdGVtcyBpbiBhIDMtaXRlbSBzZXJpZXMgd2l0aCBjb21tYXMuJyxcbiAgICAgIGVtb2ppOiAnXHVEODNDXHVERkE4JyxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdzcl82JyxcbiAgICBjYXRlZ29yeTogJ3NlcmllcycsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ0xpc3RzICYgU2VyaWVzJyxcbiAgICBzZWdtZW50czogWydEb2dzIGJhcmsnLCAnY2F0cyBwdXJyJywgJ2FuZCBiaXJkcyBzaW5nLiddLFxuICAgIGNvbW1hU2xvdHM6IFswLCAxXSxcbiAgICBzdWNjZXNzQnViYmxlOiAnU3dlZXQgY2l0eSBtdXNpYyEnLFxuICAgIGNvbWljTWl4dXA6IHtcbiAgICAgIGhlYWRsaW5lOiAnQkFSS0lORyBDQVQtQklSRFM/IScsXG4gICAgICBjYXB0aW9uOiAnVGhlIG5laWdoYm9yaG9vZCBwZXRzIHN3YXBwZWQgc291bmRzIScsXG4gICAgICBydWxlVGlwOiAnVXNlIGNvbW1hcyBiZXR3ZWVuIHRocmVlIHNob3J0IGNsYXVzZXMgaW4gYSBzZXJpZXMuJyxcbiAgICAgIGVtb2ppOiAnXHVEODNEXHVEQzI2JyxcbiAgICB9LFxuICB9LFxuXG4gIC8vIC0tLSBEQVRFUyAtLS1cbiAge1xuICAgIGlkOiAnZHRfMScsXG4gICAgY2F0ZWdvcnk6ICdkYXRlcycsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ0RhdGVzJyxcbiAgICBzZWdtZW50czogWydCb3JuIG9uIE1heSA1JywgJzIwMTUnLCAnaW4gc3VubnkgUm9tZS4nXSxcbiAgICBjb21tYVNsb3RzOiBbMCwgMV0sXG4gICAgc3VjY2Vzc0J1YmJsZTogJ0hhcHB5IGJpcnRoZGF5IScsXG4gICAgY29taWNNaXh1cDoge1xuICAgICAgaGVhZGxpbmU6ICdNQVkgNTIsMDE1PyEnLFxuICAgICAgY2FwdGlvbjogJ1RoZSBjYWxlbmRhciBleHBsb2RlZCBpbnRvIGNvbmZldHRpIScsXG4gICAgICBydWxlVGlwOiAnUHV0IGEgY29tbWEgYmV0d2VlbiBkYXkgYW5kIHllYXIsIGFuZCBhZnRlciB0aGUgeWVhciBtaWQtc2VudGVuY2UuJyxcbiAgICAgIGVtb2ppOiAnXHVEODNDXHVERjgyJyxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdkdF8yJyxcbiAgICBjYXRlZ29yeTogJ2RhdGVzJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnRGF0ZXMnLFxuICAgIHNlZ21lbnRzOiBbJ01lZXQgdXMgTW9uZGF5JywgJ0p1bmUgOCcsICdhdCBub29uLiddLFxuICAgIGNvbW1hU2xvdHM6IFswLCAxXSxcbiAgICBzdWNjZXNzQnViYmxlOiAnUmlnaHQgb24gc2NoZWR1bGUhJyxcbiAgICBjb21pY01peHVwOiB7XG4gICAgICBoZWFkbGluZTogJ01PTkRBWS1KVU5FLTgtTk9PTj8hJyxcbiAgICAgIGNhcHRpb246ICdFdmVyeW9uZSBzaG93ZWQgdXAgb24gdGhlIHdyb25nIGRheSEnLFxuICAgICAgcnVsZVRpcDogJ1B1dCBhIGNvbW1hIGFmdGVyIHRoZSBkYXkgb2YgdGhlIHdlZWsgYW5kIGFmdGVyIHRoZSBkYXRlLicsXG4gICAgICBlbW9qaTogJ1x1MjNGMCcsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZHRfMycsXG4gICAgY2F0ZWdvcnk6ICdkYXRlcycsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ0RhdGVzJyxcbiAgICBzZWdtZW50czogWydTY2hvb2wgc3RhcnRzJywgJ0F1Z3VzdCAyNCcsICcyMDI2LiddLFxuICAgIGNvbW1hU2xvdHM6IFsxXSxcbiAgICBzdWNjZXNzQnViYmxlOiAnUGVuY2lscyBzaGFycGVuZWQhJyxcbiAgICBjb21pY01peHVwOiB7XG4gICAgICBoZWFkbGluZTogJ0FVR1VTVCAyNDIsMDI2PyEnLFxuICAgICAgY2FwdGlvbjogJ1N1bW1lciB2YWNhdGlvbiBsYXN0ZWQgYSB0aG91c2FuZCB5ZWFycyEnLFxuICAgICAgcnVsZVRpcDogJ1BsYWNlIGEgY29tbWEgYmV0d2VlbiB0aGUgZGF5IG51bWJlciBhbmQgdGhlIHllYXIuJyxcbiAgICAgIGVtb2ppOiAnXHVEODNEXHVERThDJyxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdkdF80JyxcbiAgICBjYXRlZ29yeTogJ2RhdGVzJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnRGF0ZXMnLFxuICAgIHNlZ21lbnRzOiBbJ09uIE9jdG9iZXIgMzEnLCAnMjAyNScsICd3ZSB3b3JlIGNhcGVzLiddLFxuICAgIGNvbW1hU2xvdHM6IFswLCAxXSxcbiAgICBzdWNjZXNzQnViYmxlOiAnU3Bvb2t5IGZ1biEnLFxuICAgIGNvbWljTWl4dXA6IHtcbiAgICAgIGhlYWRsaW5lOiAnT0NUT0JFUiAzMTIsMDI1PyEnLFxuICAgICAgY2FwdGlvbjogJ1RoZSBjb3N0dW1lIHBhcmFkZSBnb3Qgc3R1Y2sgaW4gdGltZSEnLFxuICAgICAgcnVsZVRpcDogJ1VzZSBjb21tYXMgYmVmb3JlIEFORCBhZnRlciB0aGUgeWVhciBpbnNpZGUgYSBzZW50ZW5jZS4nLFxuICAgICAgZW1vamk6ICdcdUQ4M0NcdURGODMnLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2R0XzUnLFxuICAgIGNhdGVnb3J5OiAnZGF0ZXMnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdEYXRlcycsXG4gICAgc2VnbWVudHM6IFsnVGhlIGZhaXIgb3BlbnMnLCAnRnJpZGF5JywgJ0FwcmlsIDEwLiddLFxuICAgIGNvbW1hU2xvdHM6IFsxXSxcbiAgICBzdWNjZXNzQnViYmxlOiAnU2VlIHlvdSBhdCB0aGUgZmFpciEnLFxuICAgIGNvbWljTWl4dXA6IHtcbiAgICAgIGhlYWRsaW5lOiAnRlJJREFZLUFQUklMPyEnLFxuICAgICAgY2FwdGlvbjogJ1RoZSBGZXJyaXMgd2hlZWwgc3B1biBiYWNrd2FyZCEnLFxuICAgICAgcnVsZVRpcDogJ1B1dCBhIGNvbW1hIGJldHdlZW4gdGhlIHdlZWtkYXkgYW5kIHRoZSBtb250aC4nLFxuICAgICAgZW1vamk6ICdcdUQ4M0NcdURGQTEnLFxuICAgIH0sXG4gIH0sXG5cbiAgLy8gLS0tIEFERFJFU1NFUyAtLS1cbiAge1xuICAgIGlkOiAnYWRfMScsXG4gICAgY2F0ZWdvcnk6ICdhZGRyZXNzZXMnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdBZGRyZXNzZXMnLFxuICAgIHNlZ21lbnRzOiBbJ1NlbmQgdG8gNDIgUGluZSBSZCcsICdEZW52ZXInLCAnQ29sb3JhZG8uJ10sXG4gICAgY29tbWFTbG90czogWzAsIDFdLFxuICAgIHN1Y2Nlc3NCdWJibGU6ICdTcGVjaWFsIGRlbGl2ZXJ5IScsXG4gICAgY29taWNNaXh1cDoge1xuICAgICAgaGVhZGxpbmU6ICdQSU5FLURFTlZFUi1DT0xPUkFETz8hJyxcbiAgICAgIGNhcHRpb246ICdUaGUgcG9zdGNhcmQgZmxldyBpbnRvIGEgcGluZSB0cmVlIScsXG4gICAgICBydWxlVGlwOiAnUHV0IGNvbW1hcyBiZXR3ZWVuIHRoZSBzdHJlZXQsIGNpdHksIGFuZCBzdGF0ZS4nLFxuICAgICAgZW1vamk6ICdcdTI3MDlcdUZFMEYnLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2FkXzInLFxuICAgIGNhdGVnb3J5OiAnYWRkcmVzc2VzJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnQWRkcmVzc2VzJyxcbiAgICBzZWdtZW50czogWydTaGUgbGl2ZXMgaW4nLCAnU2VhdHRsZScsICdXYXNoaW5ndG9uLiddLFxuICAgIGNvbW1hU2xvdHM6IFsxXSxcbiAgICBzdWNjZXNzQnViYmxlOiAnUmFpbnkgZGF5IGNvenkhJyxcbiAgICBjb21pY01peHVwOiB7XG4gICAgICBoZWFkbGluZTogJ1NFQVRUTEVXQVNISU5HVE9OPyEnLFxuICAgICAgY2FwdGlvbjogJ1RoZSBHUFMgZ290IGRpenp5IHRyeWluZyB0byByZWFkIG9uZSBnaWFudCB3b3JkIScsXG4gICAgICBydWxlVGlwOiAnQWx3YXlzIHB1dCBhIGNvbW1hIGJldHdlZW4gYSBjaXR5IGFuZCBpdHMgc3RhdGUuJyxcbiAgICAgIGVtb2ppOiAnXHVEODNFXHVEREVEJyxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdhZF8zJyxcbiAgICBjYXRlZ29yeTogJ2FkZHJlc3NlcycsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ0FkZHJlc3NlcycsXG4gICAgc2VnbWVudHM6IFsnVmlzaXQgOSBQYXJrIEF2ZScsICdCb3N0b24nLCAnTUEgdG9kYXkuJ10sXG4gICAgY29tbWFTbG90czogWzAsIDFdLFxuICAgIHN1Y2Nlc3NCdWJibGU6ICdXZWxjb21lIHRvIHRoZSBwYXJrIScsXG4gICAgY29taWNNaXh1cDoge1xuICAgICAgaGVhZGxpbmU6ICdQQVJLIEFWRS1CT1NUT04tTUE/IScsXG4gICAgICBjYXB0aW9uOiAnVGhlIHRvdXIgYnVzIG1pc3NlZCB0aGUgZXhpdCEnLFxuICAgICAgcnVsZVRpcDogJ1NlcGFyYXRlIHN0cmVldCwgY2l0eSwgYW5kIHN0YXRlIHdpdGggY29tbWFzLicsXG4gICAgICBlbW9qaTogJ1x1RDgzRFx1RERGQVx1RkUwRicsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnYWRfNCcsXG4gICAgY2F0ZWdvcnk6ICdhZGRyZXNzZXMnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdBZGRyZXNzZXMnLFxuICAgIHNlZ21lbnRzOiBbJ1dlIGRyb3ZlIHRvJywgJ01pYW1pJywgJ0Zsb3JpZGEuJ10sXG4gICAgY29tbWFTbG90czogWzFdLFxuICAgIHN1Y2Nlc3NCdWJibGU6ICdCZWFjaCB0aW1lIScsXG4gICAgY29taWNNaXh1cDoge1xuICAgICAgaGVhZGxpbmU6ICdNSUFNSUZMT1JJREE/IScsXG4gICAgICBjYXB0aW9uOiAnVGhlIHJvYWQgc2lnbiByYW4gb3V0IG9mIHNwYWNlIScsXG4gICAgICBydWxlVGlwOiAnVXNlIGEgY29tbWEgYmV0d2VlbiB0aGUgY2l0eSBuYW1lIGFuZCB0aGUgc3RhdGUgbmFtZS4nLFxuICAgICAgZW1vamk6ICdcdUQ4M0NcdURGMzQnLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2FkXzUnLFxuICAgIGNhdGVnb3J5OiAnYWRkcmVzc2VzJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnQWRkcmVzc2VzJyxcbiAgICBzZWdtZW50czogWydTaGlwIHRvIDg4IE1haW4gU3QnLCAnQ2hpY2FnbycsICdJbGxpbm9pcy4nXSxcbiAgICBjb21tYVNsb3RzOiBbMCwgMV0sXG4gICAgc3VjY2Vzc0J1YmJsZTogJ1BhY2thZ2UgYXJyaXZlZCEnLFxuICAgIGNvbWljTWl4dXA6IHtcbiAgICAgIGhlYWRsaW5lOiAnTUFJTiBTVC1DSElDQUdPPyEnLFxuICAgICAgY2FwdGlvbjogJ1RoZSBwYXJjZWwgYm91bmNlZCBvZmYgYSBwaXp6YSBzaG9wIScsXG4gICAgICBydWxlVGlwOiAnUGxhY2UgY29tbWFzIGJldHdlZW4gc3RyZWV0LCBjaXR5LCBhbmQgc3RhdGUuJyxcbiAgICAgIGVtb2ppOiAnXHVEODNEXHVEQ0U2JyxcbiAgICB9LFxuICB9LFxuXG4gIC8vIC0tLSBJTlRST0RVQ1RPUlkgQ0xBVVNFUyAtLS1cbiAge1xuICAgIGlkOiAnaWNfMScsXG4gICAgY2F0ZWdvcnk6ICdpbnRyb19jbGF1c2UnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdJbnRybyBDbGF1c2VzJyxcbiAgICBzZWdtZW50czogWydBZnRlciB0aGUgcmFpbiBzdG9wcGVkJywgJ3dlIHBsYXllZCcsICdvdXRzaWRlLiddLFxuICAgIGNvbW1hU2xvdHM6IFswXSxcbiAgICBzdWNjZXNzQnViYmxlOiAnU3Vuc2hpbmUgcmVjZXNzIScsXG4gICAgY29taWNNaXh1cDoge1xuICAgICAgaGVhZGxpbmU6ICdUSEUgUkFJTiBTVE9QUEVEIFdFPyEnLFxuICAgICAgY2FwdGlvbjogJ1RoZSBzZW50ZW5jZSBidW1wZWQgcmlnaHQgaW50byB0aGUgbmV4dCBjYXIhJyxcbiAgICAgIHJ1bGVUaXA6ICdQdXQgYSBjb21tYSBhZnRlciBhbiBpbnRyb2R1Y3RvcnkgY2xhdXNlIGF0IHRoZSBzdGFydC4nLFxuICAgICAgZW1vamk6ICdcdUQ4M0NcdURGMDgnLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ljXzInLFxuICAgIGNhdGVnb3J5OiAnaW50cm9fY2xhdXNlJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnSW50cm8gQ2xhdXNlcycsXG4gICAgc2VnbWVudHM6IFsnV2hlbiB0aGUgYmVsbCByaW5ncycsICdsaW5lIHVwJywgJ3F1aWV0bHkuJ10sXG4gICAgY29tbWFTbG90czogWzBdLFxuICAgIHN1Y2Nlc3NCdWJibGU6ICdHb2xkIHN0YXIgbGluZSEnLFxuICAgIGNvbWljTWl4dXA6IHtcbiAgICAgIGhlYWRsaW5lOiAnQkVMTCBSSU5HUyBMSU5FIFVQPyEnLFxuICAgICAgY2FwdGlvbjogJ1RoZSBiZWxsIGl0c2VsZiB0cmllZCB0byBzdGFuZCBpbiBsaW5lIScsXG4gICAgICBydWxlVGlwOiAnQWRkIGEgY29tbWEgcmlnaHQgYWZ0ZXIgYSBcIldoZW4uLi5cIiBpbnRyb2R1Y3RvcnkgY2xhdXNlLicsXG4gICAgICBlbW9qaTogJ1x1RDgzRFx1REQxNCcsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnaWNfMycsXG4gICAgY2F0ZWdvcnk6ICdpbnRyb19jbGF1c2UnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdJbnRybyBDbGF1c2VzJyxcbiAgICBzZWdtZW50czogWydCZWZvcmUgd2UgZWF0JywgJ3dhc2ggeW91cicsICdoYW5kcy4nXSxcbiAgICBjb21tYVNsb3RzOiBbMF0sXG4gICAgc3VjY2Vzc0J1YmJsZTogJ1NxdWVha3kgY2xlYW4hJyxcbiAgICBjb21pY01peHVwOiB7XG4gICAgICBoZWFkbGluZTogJ1dFIEVBVCBXQVNIPyEnLFxuICAgICAgY2FwdGlvbjogJ1NvYXAgYnViYmxlcyBmbG9hdGVkIGludG8gdGhlIHNvdXAhJyxcbiAgICAgIHJ1bGVUaXA6ICdQdXQgYSBjb21tYSBhZnRlciBhbiBpbnRyb2R1Y3RvcnkgXCJCZWZvcmUuLi5cIiBjbGF1c2UuJyxcbiAgICAgIGVtb2ppOiAnXHVEODNFXHVEREZDJyxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdpY180JyxcbiAgICBjYXRlZ29yeTogJ2ludHJvX2NsYXVzZScsXG4gICAgY2F0ZWdvcnlMYWJlbDogJ0ludHJvIENsYXVzZXMnLFxuICAgIHNlZ21lbnRzOiBbJ0lmIHlvdSBzdHVkeSBoYXJkJywgJ3lvdSB3aWxsJywgJ3NoaW5lISddLFxuICAgIGNvbW1hU2xvdHM6IFswXSxcbiAgICBzdWNjZXNzQnViYmxlOiAnQSsgc3VwZXJzdGFyIScsXG4gICAgY29taWNNaXh1cDoge1xuICAgICAgaGVhZGxpbmU6ICdTVFVEWSBIQVJEIFlPVT8hJyxcbiAgICAgIGNhcHRpb246ICdUaGUgd29yZHMgcGlsZWQgdXAgYXQgdGhlIGNyb3Nzd2FsayEnLFxuICAgICAgcnVsZVRpcDogJ1VzZSBhIGNvbW1hIGFmdGVyIGFuIFwiSWYuLi5cIiBpbnRyb2R1Y3RvcnkgY2xhdXNlLicsXG4gICAgICBlbW9qaTogJ1x1MkI1MCcsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnaWNfNScsXG4gICAgY2F0ZWdvcnk6ICdpbnRyb19jbGF1c2UnLFxuICAgIGNhdGVnb3J5TGFiZWw6ICdJbnRybyBDbGF1c2VzJyxcbiAgICBzZWdtZW50czogWydXaGlsZSB0aGUgYmFuZCBwbGF5ZWQnLCAnZXZlcnlvbmUnLCAnZGFuY2VkLiddLFxuICAgIGNvbW1hU2xvdHM6IFswXSxcbiAgICBzdWNjZXNzQnViYmxlOiAnR3Jvb3Z5IGRvd250b3duIScsXG4gICAgY29taWNNaXh1cDoge1xuICAgICAgaGVhZGxpbmU6ICdUSEUgQkFORCBQTEFZRUQgRVZFUllPTkU/IScsXG4gICAgICBjYXB0aW9uOiAnVGhlIHR1YmEgdHJpZWQgdG8gcGxheSB0aGUgZGFuY2VycyEnLFxuICAgICAgcnVsZVRpcDogJ1BsYWNlIGEgY29tbWEgYWZ0ZXIgYSBcIldoaWxlLi4uXCIgaW50cm9kdWN0b3J5IGNsYXVzZS4nLFxuICAgICAgZW1vamk6ICdcdUQ4M0NcdURGQjcnLFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ljXzYnLFxuICAgIGNhdGVnb3J5OiAnaW50cm9fY2xhdXNlJyxcbiAgICBjYXRlZ29yeUxhYmVsOiAnSW50cm8gQ2xhdXNlcycsXG4gICAgc2VnbWVudHM6IFsnQmVjYXVzZSBpdCBzbm93ZWQnLCAnd2UgYnVpbHQnLCAnYSBmb3J0LiddLFxuICAgIGNvbW1hU2xvdHM6IFswXSxcbiAgICBzdWNjZXNzQnViYmxlOiAnU25vdyBkYXkgZnVuIScsXG4gICAgY29taWNNaXh1cDoge1xuICAgICAgaGVhZGxpbmU6ICdJVCBTTk9XRUQgV0U/IScsXG4gICAgICBjYXB0aW9uOiAnU25vd2JhbGxzIHJvbGxlZCBhY3Jvc3MgdGhlIGF2ZW51ZSEnLFxuICAgICAgcnVsZVRpcDogJ1B1dCBhIGNvbW1hIGFmdGVyIGEgXCJCZWNhdXNlLi4uXCIgaW50cm9kdWN0b3J5IGNsYXVzZS4nLFxuICAgICAgZW1vamk6ICdcdTI2QzQnLFxuICAgIH0sXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgU0hJRlRTOiBTaGlmdENvbmZpZ1tdID0gW1xuICB7XG4gICAgc2hpZnROdW1iZXI6IDEsXG4gICAgdGl0bGU6ICdTSElGVCAxIFx1MDBCNyBESVJFQ1QgQUREUkVTUycsXG4gICAgZm9jdXNDYXRlZ29yeTogJ2RpcmVjdF9hZGRyZXNzJyxcbiAgICB0dXRvcmlhbElkOiAnbWF5b3JfMScsXG4gICAgY29udm95c1JlcXVpcmVkOiA1LFxuICAgIGJhc2VTcGVlZDogNjgsXG4gICAgaGFzUnVzaFdhdmU6IGZhbHNlLFxuICAgIGFsbG93ZWRDYXRlZ29yaWVzOiBbJ2RpcmVjdF9hZGRyZXNzJywgJ3NlcmllcyddLFxuICB9LFxuICB7XG4gICAgc2hpZnROdW1iZXI6IDIsXG4gICAgdGl0bGU6ICdTSElGVCAyIFx1MDBCNyBMSVNUUyAmIFNFUklFUycsXG4gICAgZm9jdXNDYXRlZ29yeTogJ3NlcmllcycsXG4gICAgdHV0b3JpYWxJZDogJ21heW9yXzInLFxuICAgIGNvbnZveXNSZXF1aXJlZDogNixcbiAgICBiYXNlU3BlZWQ6IDc2LFxuICAgIGhhc1J1c2hXYXZlOiB0cnVlLFxuICAgIGFsbG93ZWRDYXRlZ29yaWVzOiBbJ3NlcmllcycsICdkaXJlY3RfYWRkcmVzcyddLFxuICB9LFxuICB7XG4gICAgc2hpZnROdW1iZXI6IDMsXG4gICAgdGl0bGU6ICdTSElGVCAzIFx1MDBCNyBDQUxFTkRBUiBDUk9TU0lORycsXG4gICAgZm9jdXNDYXRlZ29yeTogJ2RhdGVzJyxcbiAgICB0dXRvcmlhbElkOiAnbWF5b3JfMycsXG4gICAgY29udm95c1JlcXVpcmVkOiA2LFxuICAgIGJhc2VTcGVlZDogODIsXG4gICAgaGFzUnVzaFdhdmU6IHRydWUsXG4gICAgYWxsb3dlZENhdGVnb3JpZXM6IFsnZGF0ZXMnLCAnc2VyaWVzJywgJ2RpcmVjdF9hZGRyZXNzJ10sXG4gIH0sXG4gIHtcbiAgICBzaGlmdE51bWJlcjogNCxcbiAgICB0aXRsZTogJ1NISUZUIDQgXHUwMEI3IFBPU1QgT0ZGSUNFIFBMQVpBJyxcbiAgICBmb2N1c0NhdGVnb3J5OiAnYWRkcmVzc2VzJyxcbiAgICB0dXRvcmlhbElkOiAnbWF5b3JfNCcsXG4gICAgY29udm95c1JlcXVpcmVkOiA3LFxuICAgIGJhc2VTcGVlZDogODgsXG4gICAgaGFzUnVzaFdhdmU6IHRydWUsXG4gICAgYWxsb3dlZENhdGVnb3JpZXM6IFsnYWRkcmVzc2VzJywgJ2RhdGVzJywgJ3NlcmllcycsICdkaXJlY3RfYWRkcmVzcyddLFxuICB9LFxuICB7XG4gICAgc2hpZnROdW1iZXI6IDUsXG4gICAgdGl0bGU6ICdTSElGVCA1IFx1MDBCNyBSVVNIIEhPVVIgTUFTVEVSJyxcbiAgICBmb2N1c0NhdGVnb3J5OiAnaW50cm9fY2xhdXNlJyxcbiAgICB0dXRvcmlhbElkOiAnbWF5b3JfNScsXG4gICAgY29udm95c1JlcXVpcmVkOiA4LFxuICAgIGJhc2VTcGVlZDogOTQsXG4gICAgaGFzUnVzaFdhdmU6IHRydWUsXG4gICAgYWxsb3dlZENhdGVnb3JpZXM6IFsnaW50cm9fY2xhdXNlJywgJ2FkZHJlc3NlcycsICdkYXRlcycsICdzZXJpZXMnLCAnZGlyZWN0X2FkZHJlc3MnXSxcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRTaGlmdENvbmZpZyhzaGlmdE51bWJlcjogbnVtYmVyKTogU2hpZnRDb25maWcge1xuICBpZiAoc2hpZnROdW1iZXIgPD0gU0hJRlRTLmxlbmd0aCkge1xuICAgIHJldHVybiBTSElGVFNbc2hpZnROdW1iZXIgLSAxXTtcbiAgfVxuICBjb25zdCBleHRyYSA9IHNoaWZ0TnVtYmVyIC0gU0hJRlRTLmxlbmd0aDtcbiAgcmV0dXJuIHtcbiAgICBzaGlmdE51bWJlcixcbiAgICB0aXRsZTogYFNISUZUICR7c2hpZnROdW1iZXJ9IFx1MDBCNyBET1dOVE9XTiBQUk9gLFxuICAgIGZvY3VzQ2F0ZWdvcnk6ICdpbnRyb19jbGF1c2UnLFxuICAgIHR1dG9yaWFsSWQ6IGBtYXlvcl8keygoc2hpZnROdW1iZXIgLSAxKSAlIDUpICsgMX1gLFxuICAgIGNvbnZveXNSZXF1aXJlZDogOCArIE1hdGgubWluKGV4dHJhLCA0KSxcbiAgICBiYXNlU3BlZWQ6IE1hdGgubWluKDEyNiwgOTQgKyBleHRyYSAqIDYpLFxuICAgIGhhc1J1c2hXYXZlOiB0cnVlLFxuICAgIGFsbG93ZWRDYXRlZ29yaWVzOiBbJ2ludHJvX2NsYXVzZScsICdhZGRyZXNzZXMnLCAnZGF0ZXMnLCAnc2VyaWVzJywgJ2RpcmVjdF9hZGRyZXNzJ10sXG4gIH07XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IFNhdmVEYXRhIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdjb21tYV90cmFmZmljX3JlY29yZHNfdjEnO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICBiZXN0U3RyZWFrOiAwLFxuICBiZXN0U2hpZnQ6IDEsXG4gIHRvdGFsQ2xlYXJlZDogMCxcbn07XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkUmVjb3JkcygpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPj4oU0FWRV9LRVksIERFRkFVTFRfU0FWRSk7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFIH07XG4gIH1cbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdy5oaWdoU2NvcmUpID8gTWF0aC5tYXgoMCwgTnVtYmVyKHJhdy5oaWdoU2NvcmUpKSA6IDAsXG4gICAgYmVzdFN0cmVhazogTnVtYmVyLmlzRmluaXRlKHJhdy5iZXN0U3RyZWFrKSA/IE1hdGgubWF4KDAsIE51bWJlcihyYXcuYmVzdFN0cmVhaykpIDogMCxcbiAgICBiZXN0U2hpZnQ6IE51bWJlci5pc0Zpbml0ZShyYXcuYmVzdFNoaWZ0KSA/IE1hdGgubWF4KDEsIE51bWJlcihyYXcuYmVzdFNoaWZ0KSkgOiAxLFxuICAgIHRvdGFsQ2xlYXJlZDogTnVtYmVyLmlzRmluaXRlKHJhdy50b3RhbENsZWFyZWQpID8gTWF0aC5tYXgoMCwgTnVtYmVyKHJhdy50b3RhbENsZWFyZWQpKSA6IDAsXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlUmVjb3JkcyhkYXRhOiBTYXZlRGF0YSk6IFByb21pc2U8dm9pZD4ge1xuICBhd2FpdCBzYXZlU3RhdGUoU0FWRV9LRVksIGRhdGEpO1xufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIEdhbWVBdWRpbyB7XG4gIHByaXZhdGUgbWdyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWdyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM4LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjg1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdjb21tYV90cmFmZmljX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDAsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLm1nci5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fY2l0eS5tcDMnLFxuICAgICAgY29tbWFfb246ICdhc3NldHMvYXVkaW8vc2Z4X2NvbW1hX29uLndhdicsXG4gICAgICBjb21tYV9vZmY6ICdhc3NldHMvYXVkaW8vc2Z4X2NvbW1hX29mZi53YXYnLFxuICAgICAgc3VjY2VzczogJ2Fzc2V0cy9hdWRpby9zZnhfc3VjY2Vzcy53YXYnLFxuICAgICAgamFtOiAnYXNzZXRzL2F1ZGlvL3NmeF9qYW0ud2F2JyxcbiAgICAgIGNsZWFyOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGVhci53YXYnLFxuICAgICAgcnVzaDogJ2Fzc2V0cy9hdWRpby9zZnhfcnVzaC53YXYnLFxuICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubWdyLnVubG9jaygpO1xuICAgIHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG5cbiAgcGxheUNvbW1hT24oKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnY29tbWFfb24nLCB7IHZvbHVtZTogMC45LCBqaXR0ZXI6IDAuMDUgfSk7XG4gIH1cblxuICBwbGF5Q29tbWFPZmYoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnY29tbWFfb2ZmJywgeyB2b2x1bWU6IDAuNzUsIGppdHRlcjogMC4wNSB9KTtcbiAgfVxuXG4gIHBsYXlTdWNjZXNzKGNvbWJvID0gMSk6IHZvaWQge1xuICAgIGNvbnN0IHJhdGUgPSBNYXRoLm1pbigxLjIyLCAxICsgKGNvbWJvIC0gMSkgKiAwLjAzNSk7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnc3VjY2VzcycsIHsgdm9sdW1lOiAwLjksIHJhdGUgfSk7XG4gIH1cblxuICBwbGF5SmFtKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2phbScsIHsgdm9sdW1lOiAwLjkyIH0pO1xuICB9XG5cbiAgcGxheUNsZWFyKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2NsZWFyJywgeyB2b2x1bWU6IDAuODUgfSk7XG4gIH1cblxuICBwbGF5UnVzaCgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdydXNoJywgeyB2b2x1bWU6IDAuOSB9KTtcbiAgfVxuXG4gIHBsYXlDbGljaygpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjc1IH0pO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgQ0FURUdPUllfTEFCRUxTIH0gZnJvbSAnLi4vZGF0YS9zZW50ZW5jZXMnO1xuaW1wb3J0IHsgR2FtZVBoYXNlLCBTa2lsbENhdGVnb3J5LCBTa2lsbFN0YXQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkQ2FsbGJhY2tzIHtcbiAgb25TdGFydDogKCkgPT4gdm9pZDtcbiAgb25SZXN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IGJvb2xlYW47XG4gIG9uQm9vc3Q6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBodWRUb3A6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZEJvdHRvbTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2NvcmVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29tYm9FbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2hpZnRUaXRsZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwcm9ncmVzc1RleHRFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcHJvZ3Jlc3NGaWxsRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGhlYXJ0c0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXBCYWRnZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXBUZXh0RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRvYXN0RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGl0bGVCZXN0RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdhbWVvdmVyT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ29TY29yZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnb0Jlc3RFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ29TdHJlYWtFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ29Ta2lsbHNFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3RhcnQ6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlc3RhcnQ6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkdvOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBpc0NvYXJzZVBvaW50ZXI6IGJvb2xlYW47XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBIdWRDYWxsYmFja3MpIHtcbiAgICB0aGlzLmh1ZFRvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdG9wJykhO1xuICAgIHRoaXMuaHVkQm90dG9tID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1ib3R0b20nKSE7XG4gICAgdGhpcy5zY29yZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbiAgICB0aGlzLmNvbWJvRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWNvbWJvJykhO1xuICAgIHRoaXMuc2hpZnRUaXRsZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zaGlmdC10aXRsZScpITtcbiAgICB0aGlzLnByb2dyZXNzVGV4dEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1wcm9ncmVzcy10ZXh0JykhO1xuICAgIHRoaXMucHJvZ3Jlc3NGaWxsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXByb2dyZXNzLWZpbGwnKSE7XG4gICAgdGhpcy5oZWFydHNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtaGVhcnRzJykhO1xuICAgIHRoaXMudGlwQmFkZ2VFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXAtYmFkZ2UnKSE7XG4gICAgdGhpcy50aXBUZXh0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGlwLXRleHQnKSE7XG4gICAgdGhpcy50b2FzdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NlbnRlci10b2FzdCcpITtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICAgIHRoaXMudGl0bGVCZXN0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtYmVzdCcpITtcbiAgICB0aGlzLmdhbWVvdmVyT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci1vdmVybGF5JykhO1xuICAgIHRoaXMuZ29TY29yZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLXNjb3JlJykhO1xuICAgIHRoaXMuZ29CZXN0RWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tYmVzdCcpITtcbiAgICB0aGlzLmdvU3RyZWFrRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tc3RyZWFrJykhO1xuICAgIHRoaXMuZ29Ta2lsbHNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1za2lsbHMnKSE7XG4gICAgdGhpcy5idG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0blJlc3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0bkdvID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1nbycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5pc0NvYXJzZVBvaW50ZXIgPVxuICAgICAgdHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiZcbiAgICAgIHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcyA9PT0gdHJ1ZTtcblxuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBjYWxsYmFja3Mub25TdGFydCgpKTtcbiAgICB0aGlzLmJ0blJlc3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBjYWxsYmFja3Mub25SZXN0YXJ0KCkpO1xuICAgIHRoaXMuYnRuR28uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBjYWxsYmFja3Mub25Cb29zdCgpKTtcbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IGNhbGxiYWNrcy5vblRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc2V0TXV0ZWQobXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgLy8gQWxsb3cgdGFwcGluZyB0aXRsZSBvdmVybGF5IGJhY2tkcm9wIG9uIG1vYmlsZS9kZXNrdG9wIHRvIHN0YXJ0IGltbWVkaWF0ZWx5XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLnRpdGxlT3ZlcmxheSkge1xuICAgICAgICBjYWxsYmFja3Mub25TdGFydCgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNVVRFRCcgOiAnU0ZYIE9OJztcbiAgfVxuXG4gIHNldFBoYXNlKHBoYXNlOiBHYW1lUGhhc2UpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJywgcGhhc2UgPT09ICd0aXRsZScpO1xuICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ3Zpc2libGUnLCBwaGFzZSA9PT0gJ2dhbWVvdmVyJyk7XG4gICAgdGhpcy5odWRUb3AuY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScsIHBoYXNlID09PSAncGxheWluZycpO1xuICAgIHRoaXMuaHVkQm90dG9tLmNsYXNzTGlzdC50b2dnbGUoJ3Zpc2libGUnLCBwaGFzZSA9PT0gJ3BsYXlpbmcnKTtcbiAgfVxuXG4gIHVwZGF0ZVRpdGxlQmVzdChoaWdoU2NvcmU6IG51bWJlciwgYmVzdFNoaWZ0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoaGlnaFNjb3JlID4gMCkge1xuICAgICAgdGhpcy50aXRsZUJlc3RFbC50ZXh0Q29udGVudCA9IGBCZXN0IFNjb3JlOiAke2hpZ2hTY29yZS50b0xvY2FsZVN0cmluZygpfSBcdTAwQjcgSGlnaGVzdCBTaGlmdDogJHtiZXN0U2hpZnR9YDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50aXRsZUJlc3RFbC50ZXh0Q29udGVudCA9IHRoaXMuaXNDb2Fyc2VQb2ludGVyXG4gICAgICAgID8gXCJUYXAgcm9hZCBzbG90cyBiZXR3ZWVuIGNhcnMgdG8gZHJvcCBjb21tYXMgXHUwMEI3IE1heW9yJ3MgVmlzaXQgb3BlbnMgZWFjaCBzaGlmdCFcIlxuICAgICAgICA6IFwiQ2xpY2sgcm9hZCBzbG90cyAob3Iga2V5cyAxXHUyMDEzMikgdG8gcGxhY2UgY29tbWFzIFx1MDBCNyBTcGFjZSBib29zdHMgY29udm95IVwiO1xuICAgIH1cbiAgfVxuXG4gIHVwZGF0ZUh1ZChwYXJhbXM6IHtcbiAgICBzY29yZTogbnVtYmVyO1xuICAgIGNvbWJvOiBudW1iZXI7XG4gICAgbGl2ZXM6IG51bWJlcjtcbiAgICBtYXhMaXZlczogbnVtYmVyO1xuICAgIHNoaWZ0VGl0bGU6IHN0cmluZztcbiAgICBjbGVhcmVkOiBudW1iZXI7XG4gICAgdGFyZ2V0OiBudW1iZXI7XG4gIH0pOiB2b2lkIHtcbiAgICB0aGlzLnNjb3JlRWwudGV4dENvbnRlbnQgPSBwYXJhbXMuc2NvcmUudG9Mb2NhbGVTdHJpbmcoKTtcbiAgICBpZiAocGFyYW1zLmNvbWJvID49IDIpIHtcbiAgICAgIHRoaXMuY29tYm9FbC50ZXh0Q29udGVudCA9IGB4JHtwYXJhbXMuY29tYm99YDtcbiAgICAgIHRoaXMuY29tYm9FbC5jbGFzc0xpc3QuYWRkKCdhY3RpdmUnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jb21ib0VsLmNsYXNzTGlzdC5yZW1vdmUoJ2FjdGl2ZScpO1xuICAgIH1cblxuICAgIHRoaXMuc2hpZnRUaXRsZUVsLnRleHRDb250ZW50ID0gcGFyYW1zLnNoaWZ0VGl0bGU7XG4gICAgdGhpcy5wcm9ncmVzc1RleHRFbC50ZXh0Q29udGVudCA9IGAke3BhcmFtcy5jbGVhcmVkfSAvICR7cGFyYW1zLnRhcmdldH1gO1xuICAgIGNvbnN0IHBjdCA9IE1hdGgubWluKDEwMCwgTWF0aC5yb3VuZCgocGFyYW1zLmNsZWFyZWQgLyBNYXRoLm1heCgxLCBwYXJhbXMudGFyZ2V0KSkgKiAxMDApKTtcbiAgICB0aGlzLnByb2dyZXNzRmlsbEVsLnN0eWxlLndpZHRoID0gYCR7cGN0fSVgO1xuXG4gICAgaWYgKHRoaXMuaGVhcnRzRWwuY2hpbGRFbGVtZW50Q291bnQgIT09IHBhcmFtcy5tYXhMaXZlcykge1xuICAgICAgdGhpcy5oZWFydHNFbC5pbm5lckhUTUwgPSAnJztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcGFyYW1zLm1heExpdmVzOyBpKyspIHtcbiAgICAgICAgY29uc3QgcGlwID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgICBwaXAuY2xhc3NOYW1lID0gJ2hlYXJ0LXBpcCc7XG4gICAgICAgIHBpcC50ZXh0Q29udGVudCA9ICcsJztcbiAgICAgICAgdGhpcy5oZWFydHNFbC5hcHBlbmRDaGlsZChwaXApO1xuICAgICAgfVxuICAgIH1cbiAgICBjb25zdCBjaGlsZHJlbiA9IHRoaXMuaGVhcnRzRWwuY2hpbGRyZW47XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjaGlsZHJlbi5sZW5ndGg7IGkrKykge1xuICAgICAgY2hpbGRyZW5baV0uY2xhc3NMaXN0LnRvZ2dsZSgnbG9zdCcsIGkgPj0gcGFyYW1zLmxpdmVzKTtcbiAgICB9XG4gIH1cblxuICBzZXRUaXAoYmFkZ2U6IHN0cmluZywgdGV4dDogc3RyaW5nLCB2YXJpYW50OiAnZGVmYXVsdCcgfCAnbWF5b3InIHwgJ3J1c2gnID0gJ2RlZmF1bHQnKTogdm9pZCB7XG4gICAgdGhpcy50aXBCYWRnZUVsLnRleHRDb250ZW50ID0gYmFkZ2U7XG4gICAgdGhpcy50aXBCYWRnZUVsLmNsYXNzTmFtZSA9IHZhcmlhbnQgPT09ICdkZWZhdWx0JyA/ICcnIDogdmFyaWFudDtcbiAgICB0aGlzLnRpcFRleHRFbC50ZXh0Q29udGVudCA9IHRleHQ7XG4gIH1cblxuICBzaG93VG9hc3QodGV4dDogc3RyaW5nLCB2YXJpYW50OiAncnVzaCcgfCAnbWF5b3InIHwgJ3N1Y2Nlc3MnID0gJ3J1c2gnLCBkdXJhdGlvbk1zID0gMjEwMCk6IHZvaWQge1xuICAgIHRoaXMudG9hc3RFbC50ZXh0Q29udGVudCA9IHRleHQ7XG4gICAgdGhpcy50b2FzdEVsLmNsYXNzTmFtZSA9IGBzaG93ICR7dmFyaWFudH1gO1xuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVyKTtcbiAgICB9XG4gICAgdGhpcy50b2FzdFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy50b2FzdEVsLmNsYXNzTGlzdC5yZW1vdmUoJ3Nob3cnKTtcbiAgICAgIHRoaXMudG9hc3RUaW1lciA9IG51bGw7XG4gICAgfSwgZHVyYXRpb25Ncyk7XG4gIH1cblxuICBzaG93R2FtZU92ZXIocGFyYW1zOiB7XG4gICAgc2NvcmU6IG51bWJlcjtcbiAgICBoaWdoU2NvcmU6IG51bWJlcjtcbiAgICBiZXN0Q29tYm86IG51bWJlcjtcbiAgICBzdGF0czogUmVjb3JkPFNraWxsQ2F0ZWdvcnksIFNraWxsU3RhdD47XG4gIH0pOiB2b2lkIHtcbiAgICB0aGlzLmdvU2NvcmVFbC50ZXh0Q29udGVudCA9IHBhcmFtcy5zY29yZS50b0xvY2FsZVN0cmluZygpO1xuICAgIHRoaXMuZ29CZXN0RWwudGV4dENvbnRlbnQgPSBwYXJhbXMuaGlnaFNjb3JlLnRvTG9jYWxlU3RyaW5nKCk7XG4gICAgdGhpcy5nb1N0cmVha0VsLnRleHRDb250ZW50ID0gYCR7cGFyYW1zLmJlc3RDb21ib31gO1xuXG4gICAgdGhpcy5nb1NraWxsc0VsLmlubmVySFRNTCA9ICcnO1xuICAgIGNvbnN0IGNhdHM6IFNraWxsQ2F0ZWdvcnlbXSA9IFtcbiAgICAgICdkaXJlY3RfYWRkcmVzcycsXG4gICAgICAnc2VyaWVzJyxcbiAgICAgICdkYXRlcycsXG4gICAgICAnYWRkcmVzc2VzJyxcbiAgICAgICdpbnRyb19jbGF1c2UnLFxuICAgIF07XG4gICAgZm9yIChjb25zdCBjIG9mIGNhdHMpIHtcbiAgICAgIGNvbnN0IHN0ID0gcGFyYW1zLnN0YXRzW2NdO1xuICAgICAgaWYgKCFzdCB8fCBzdC50b3RhbCA9PT0gMCkgY29udGludWU7XG4gICAgICBjb25zdCBwY3QgPSBNYXRoLnJvdW5kKChzdC5jb3JyZWN0IC8gc3QudG90YWwpICogMTAwKTtcbiAgICAgIGNvbnN0IGNoaXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBjaGlwLmNsYXNzTmFtZSA9ICdza2lsbC1jaGlwJztcbiAgICAgIGNoaXAudGV4dENvbnRlbnQgPSBgJHtDQVRFR09SWV9MQUJFTFNbY119OiAke3N0LmNvcnJlY3R9LyR7c3QudG90YWx9ICgke3BjdH0lKWA7XG4gICAgICB0aGlzLmdvU2tpbGxzRWwuYXBwZW5kQ2hpbGQoY2hpcCk7XG4gICAgfVxuICAgIGlmICh0aGlzLmdvU2tpbGxzRWwuY2hpbGRFbGVtZW50Q291bnQgPT09IDApIHtcbiAgICAgIGNvbnN0IGNoaXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBjaGlwLmNsYXNzTmFtZSA9ICdza2lsbC1jaGlwJztcbiAgICAgIGNoaXAudGV4dENvbnRlbnQgPSAnUmVhZHkgZm9yIHlvdXIgbmV4dCBzaGlmdCEnO1xuICAgICAgdGhpcy5nb1NraWxsc0VsLmFwcGVuZENoaWxkKGNoaXApO1xuICAgIH1cbiAgICB0aGlzLnNldFBoYXNlKCdnYW1lb3ZlcicpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQ0VaLE1BQU0sa0JBQWlEO0FBQUEsSUFDNUQsZ0JBQWdCO0FBQUEsSUFDaEIsUUFBUTtBQUFBLElBQ1IsT0FBTztBQUFBLElBQ1AsV0FBVztBQUFBLElBQ1gsY0FBYztBQUFBLEVBQ2hCO0FBRU8sTUFBTSxrQkFBa0Q7QUFBQSxJQUM3RCxTQUFTO0FBQUEsTUFDUCxJQUFJO0FBQUEsTUFDSixVQUFVO0FBQUEsTUFDVixlQUFlO0FBQUEsTUFDZixVQUFVLENBQUMsV0FBVyxRQUFRO0FBQUEsTUFDOUIsWUFBWSxDQUFDLENBQUM7QUFBQSxNQUNkLGlCQUFpQjtBQUFBLE1BQ2pCLFVBQVU7QUFBQSxNQUNWLGVBQWU7QUFBQSxNQUNmLFlBQVk7QUFBQSxRQUNWLFVBQVU7QUFBQSxRQUNWLFNBQVM7QUFBQSxRQUNULFNBQVM7QUFBQSxRQUNULE9BQU87QUFBQSxNQUNUO0FBQUEsSUFDRjtBQUFBLElBQ0EsU0FBUztBQUFBLE1BQ1AsSUFBSTtBQUFBLE1BQ0osVUFBVTtBQUFBLE1BQ1YsZUFBZTtBQUFBLE1BQ2YsVUFBVSxDQUFDLGdCQUFnQixTQUFTLGVBQWU7QUFBQSxNQUNuRCxZQUFZLENBQUMsR0FBRyxDQUFDO0FBQUEsTUFDakIsaUJBQWlCO0FBQUEsTUFDakIsVUFBVTtBQUFBLE1BQ1YsZUFBZTtBQUFBLE1BQ2YsWUFBWTtBQUFBLFFBQ1YsVUFBVTtBQUFBLFFBQ1YsU0FBUztBQUFBLFFBQ1QsU0FBUztBQUFBLFFBQ1QsT0FBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBQUEsSUFDQSxTQUFTO0FBQUEsTUFDUCxJQUFJO0FBQUEsTUFDSixVQUFVO0FBQUEsTUFDVixlQUFlO0FBQUEsTUFDZixVQUFVLENBQUMsYUFBYSxRQUFRLGFBQWE7QUFBQSxNQUM3QyxZQUFZLENBQUMsR0FBRyxDQUFDO0FBQUEsTUFDakIsaUJBQWlCO0FBQUEsTUFDakIsVUFBVTtBQUFBLE1BQ1YsZUFBZTtBQUFBLE1BQ2YsWUFBWTtBQUFBLFFBQ1YsVUFBVTtBQUFBLFFBQ1YsU0FBUztBQUFBLFFBQ1QsU0FBUztBQUFBLFFBQ1QsT0FBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBQUEsSUFDQSxTQUFTO0FBQUEsTUFDUCxJQUFJO0FBQUEsTUFDSixVQUFVO0FBQUEsTUFDVixlQUFlO0FBQUEsTUFDZixVQUFVLENBQUMscUJBQXFCLFVBQVUsUUFBUTtBQUFBLE1BQ2xELFlBQVksQ0FBQyxHQUFHLENBQUM7QUFBQSxNQUNqQixpQkFBaUI7QUFBQSxNQUNqQixVQUFVO0FBQUEsTUFDVixlQUFlO0FBQUEsTUFDZixZQUFZO0FBQUEsUUFDVixVQUFVO0FBQUEsUUFDVixTQUFTO0FBQUEsUUFDVCxTQUFTO0FBQUEsUUFDVCxPQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFBQSxJQUNBLFNBQVM7QUFBQSxNQUNQLElBQUk7QUFBQSxNQUNKLFVBQVU7QUFBQSxNQUNWLGVBQWU7QUFBQSxNQUNmLFVBQVUsQ0FBQywwQkFBMEIsaUJBQWlCO0FBQUEsTUFDdEQsWUFBWSxDQUFDLENBQUM7QUFBQSxNQUNkLGlCQUFpQjtBQUFBLE1BQ2pCLFVBQVU7QUFBQSxNQUNWLGVBQWU7QUFBQSxNQUNmLFlBQVk7QUFBQSxRQUNWLFVBQVU7QUFBQSxRQUNWLFNBQVM7QUFBQSxRQUNULFNBQVM7QUFBQSxRQUNULE9BQU87QUFBQSxNQUNUO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFTyxNQUFNLGdCQUFrQztBQUFBO0FBQUEsSUFFN0M7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFVBQVU7QUFBQSxNQUNWLGVBQWU7QUFBQSxNQUNmLFVBQVUsQ0FBQyxTQUFTLE9BQU8sVUFBVTtBQUFBLE1BQ3JDLFlBQVksQ0FBQyxDQUFDO0FBQUEsTUFDZCxlQUFlO0FBQUEsTUFDZixZQUFZO0FBQUEsUUFDVixVQUFVO0FBQUEsUUFDVixTQUFTO0FBQUEsUUFDVCxTQUFTO0FBQUEsUUFDVCxPQUFPO0FBQUEsUUFDUCxnQkFBZ0I7QUFBQSxNQUNsQjtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixVQUFVO0FBQUEsTUFDVixlQUFlO0FBQUEsTUFDZixVQUFVLENBQUMsVUFBVSxnQkFBZ0IsTUFBTTtBQUFBLE1BQzNDLFlBQVksQ0FBQyxDQUFDO0FBQUEsTUFDZCxlQUFlO0FBQUEsTUFDZixZQUFZO0FBQUEsUUFDVixVQUFVO0FBQUEsUUFDVixTQUFTO0FBQUEsUUFDVCxTQUFTO0FBQUEsUUFDVCxPQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixVQUFVO0FBQUEsTUFDVixlQUFlO0FBQUEsTUFDZixVQUFVLENBQUMsUUFBUSxhQUFhLGNBQWM7QUFBQSxNQUM5QyxZQUFZLENBQUMsQ0FBQztBQUFBLE1BQ2QsZUFBZTtBQUFBLE1BQ2YsWUFBWTtBQUFBLFFBQ1YsVUFBVTtBQUFBLFFBQ1YsU0FBUztBQUFBLFFBQ1QsU0FBUztBQUFBLFFBQ1QsT0FBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osVUFBVTtBQUFBLE1BQ1YsZUFBZTtBQUFBLE1BQ2YsVUFBVSxDQUFDLFdBQVcsUUFBUSxVQUFVO0FBQUEsTUFDeEMsWUFBWSxDQUFDLENBQUM7QUFBQSxNQUNkLGVBQWU7QUFBQSxNQUNmLFlBQVk7QUFBQSxRQUNWLFVBQVU7QUFBQSxRQUNWLFNBQVM7QUFBQSxRQUNULFNBQVM7QUFBQSxRQUNULE9BQU87QUFBQSxRQUNQLGdCQUFnQjtBQUFBLE1BQ2xCO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFVBQVU7QUFBQSxNQUNWLGVBQWU7QUFBQSxNQUNmLFVBQVUsQ0FBQyxXQUFXLFdBQVcsUUFBUTtBQUFBLE1BQ3pDLFlBQVksQ0FBQyxDQUFDO0FBQUEsTUFDZCxlQUFlO0FBQUEsTUFDZixZQUFZO0FBQUEsUUFDVixVQUFVO0FBQUEsUUFDVixTQUFTO0FBQUEsUUFDVCxTQUFTO0FBQUEsUUFDVCxPQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixVQUFVO0FBQUEsTUFDVixlQUFlO0FBQUEsTUFDZixVQUFVLENBQUMsT0FBTyxpQkFBaUIsVUFBVTtBQUFBLE1BQzdDLFlBQVksQ0FBQyxDQUFDO0FBQUEsTUFDZCxlQUFlO0FBQUEsTUFDZixZQUFZO0FBQUEsUUFDVixVQUFVO0FBQUEsUUFDVixTQUFTO0FBQUEsUUFDVCxTQUFTO0FBQUEsUUFDVCxPQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFBQTtBQUFBLElBR0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFVBQVU7QUFBQSxNQUNWLGVBQWU7QUFBQSxNQUNmLFVBQVUsQ0FBQyxpQkFBaUIsV0FBVyxXQUFXO0FBQUEsTUFDbEQsWUFBWSxDQUFDLEdBQUcsQ0FBQztBQUFBLE1BQ2pCLGVBQWU7QUFBQSxNQUNmLFlBQVk7QUFBQSxRQUNWLFVBQVU7QUFBQSxRQUNWLFNBQVM7QUFBQSxRQUNULFNBQVM7QUFBQSxRQUNULE9BQU87QUFBQSxNQUNUO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFVBQVU7QUFBQSxNQUNWLGVBQWU7QUFBQSxNQUNmLFVBQVUsQ0FBQyxnQkFBZ0IsVUFBVSxZQUFZO0FBQUEsTUFDakQsWUFBWSxDQUFDLEdBQUcsQ0FBQztBQUFBLE1BQ2pCLGVBQWU7QUFBQSxNQUNmLFlBQVk7QUFBQSxRQUNWLFVBQVU7QUFBQSxRQUNWLFNBQVM7QUFBQSxRQUNULFNBQVM7QUFBQSxRQUNULE9BQU87QUFBQSxNQUNUO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFVBQVU7QUFBQSxNQUNWLGVBQWU7QUFBQSxNQUNmLFVBQVUsQ0FBQyxhQUFhLFVBQVUsY0FBYztBQUFBLE1BQ2hELFlBQVksQ0FBQyxHQUFHLENBQUM7QUFBQSxNQUNqQixlQUFlO0FBQUEsTUFDZixZQUFZO0FBQUEsUUFDVixVQUFVO0FBQUEsUUFDVixTQUFTO0FBQUEsUUFDVCxTQUFTO0FBQUEsUUFDVCxPQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixVQUFVO0FBQUEsTUFDVixlQUFlO0FBQUEsTUFDZixVQUFVLENBQUMscUJBQXFCLFdBQVcsWUFBWTtBQUFBLE1BQ3ZELFlBQVksQ0FBQyxHQUFHLENBQUM7QUFBQSxNQUNqQixlQUFlO0FBQUEsTUFDZixZQUFZO0FBQUEsUUFDVixVQUFVO0FBQUEsUUFDVixTQUFTO0FBQUEsUUFDVCxTQUFTO0FBQUEsUUFDVCxPQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixVQUFVO0FBQUEsTUFDVixlQUFlO0FBQUEsTUFDZixVQUFVLENBQUMsYUFBYSxVQUFVLFdBQVc7QUFBQSxNQUM3QyxZQUFZLENBQUMsR0FBRyxDQUFDO0FBQUEsTUFDakIsZUFBZTtBQUFBLE1BQ2YsWUFBWTtBQUFBLFFBQ1YsVUFBVTtBQUFBLFFBQ1YsU0FBUztBQUFBLFFBQ1QsU0FBUztBQUFBLFFBQ1QsT0FBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osVUFBVTtBQUFBLE1BQ1YsZUFBZTtBQUFBLE1BQ2YsVUFBVSxDQUFDLGFBQWEsYUFBYSxpQkFBaUI7QUFBQSxNQUN0RCxZQUFZLENBQUMsR0FBRyxDQUFDO0FBQUEsTUFDakIsZUFBZTtBQUFBLE1BQ2YsWUFBWTtBQUFBLFFBQ1YsVUFBVTtBQUFBLFFBQ1YsU0FBUztBQUFBLFFBQ1QsU0FBUztBQUFBLFFBQ1QsT0FBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBQUE7QUFBQSxJQUdBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixVQUFVO0FBQUEsTUFDVixlQUFlO0FBQUEsTUFDZixVQUFVLENBQUMsaUJBQWlCLFFBQVEsZ0JBQWdCO0FBQUEsTUFDcEQsWUFBWSxDQUFDLEdBQUcsQ0FBQztBQUFBLE1BQ2pCLGVBQWU7QUFBQSxNQUNmLFlBQVk7QUFBQSxRQUNWLFVBQVU7QUFBQSxRQUNWLFNBQVM7QUFBQSxRQUNULFNBQVM7QUFBQSxRQUNULE9BQU87QUFBQSxNQUNUO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFVBQVU7QUFBQSxNQUNWLGVBQWU7QUFBQSxNQUNmLFVBQVUsQ0FBQyxrQkFBa0IsVUFBVSxVQUFVO0FBQUEsTUFDakQsWUFBWSxDQUFDLEdBQUcsQ0FBQztBQUFBLE1BQ2pCLGVBQWU7QUFBQSxNQUNmLFlBQVk7QUFBQSxRQUNWLFVBQVU7QUFBQSxRQUNWLFNBQVM7QUFBQSxRQUNULFNBQVM7QUFBQSxRQUNULE9BQU87QUFBQSxNQUNUO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFVBQVU7QUFBQSxNQUNWLGVBQWU7QUFBQSxNQUNmLFVBQVUsQ0FBQyxpQkFBaUIsYUFBYSxPQUFPO0FBQUEsTUFDaEQsWUFBWSxDQUFDLENBQUM7QUFBQSxNQUNkLGVBQWU7QUFBQSxNQUNmLFlBQVk7QUFBQSxRQUNWLFVBQVU7QUFBQSxRQUNWLFNBQVM7QUFBQSxRQUNULFNBQVM7QUFBQSxRQUNULE9BQU87QUFBQSxNQUNUO0FBQUEsSUFDRjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFVBQVU7QUFBQSxNQUNWLGVBQWU7QUFBQSxNQUNmLFVBQVUsQ0FBQyxpQkFBaUIsUUFBUSxnQkFBZ0I7QUFBQSxNQUNwRCxZQUFZLENBQUMsR0FBRyxDQUFDO0FBQUEsTUFDakIsZUFBZTtBQUFBLE1BQ2YsWUFBWTtBQUFBLFFBQ1YsVUFBVTtBQUFBLFFBQ1YsU0FBUztBQUFBLFFBQ1QsU0FBUztBQUFBLFFBQ1QsT0FBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osVUFBVTtBQUFBLE1BQ1YsZUFBZTtBQUFBLE1BQ2YsVUFBVSxDQUFDLGtCQUFrQixVQUFVLFdBQVc7QUFBQSxNQUNsRCxZQUFZLENBQUMsQ0FBQztBQUFBLE1BQ2QsZUFBZTtBQUFBLE1BQ2YsWUFBWTtBQUFBLFFBQ1YsVUFBVTtBQUFBLFFBQ1YsU0FBUztBQUFBLFFBQ1QsU0FBUztBQUFBLFFBQ1QsT0FBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBQUE7QUFBQSxJQUdBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixVQUFVO0FBQUEsTUFDVixlQUFlO0FBQUEsTUFDZixVQUFVLENBQUMsc0JBQXNCLFVBQVUsV0FBVztBQUFBLE1BQ3RELFlBQVksQ0FBQyxHQUFHLENBQUM7QUFBQSxNQUNqQixlQUFlO0FBQUEsTUFDZixZQUFZO0FBQUEsUUFDVixVQUFVO0FBQUEsUUFDVixTQUFTO0FBQUEsUUFDVCxTQUFTO0FBQUEsUUFDVCxPQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixVQUFVO0FBQUEsTUFDVixlQUFlO0FBQUEsTUFDZixVQUFVLENBQUMsZ0JBQWdCLFdBQVcsYUFBYTtBQUFBLE1BQ25ELFlBQVksQ0FBQyxDQUFDO0FBQUEsTUFDZCxlQUFlO0FBQUEsTUFDZixZQUFZO0FBQUEsUUFDVixVQUFVO0FBQUEsUUFDVixTQUFTO0FBQUEsUUFDVCxTQUFTO0FBQUEsUUFDVCxPQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixVQUFVO0FBQUEsTUFDVixlQUFlO0FBQUEsTUFDZixVQUFVLENBQUMsb0JBQW9CLFVBQVUsV0FBVztBQUFBLE1BQ3BELFlBQVksQ0FBQyxHQUFHLENBQUM7QUFBQSxNQUNqQixlQUFlO0FBQUEsTUFDZixZQUFZO0FBQUEsUUFDVixVQUFVO0FBQUEsUUFDVixTQUFTO0FBQUEsUUFDVCxTQUFTO0FBQUEsUUFDVCxPQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixVQUFVO0FBQUEsTUFDVixlQUFlO0FBQUEsTUFDZixVQUFVLENBQUMsZUFBZSxTQUFTLFVBQVU7QUFBQSxNQUM3QyxZQUFZLENBQUMsQ0FBQztBQUFBLE1BQ2QsZUFBZTtBQUFBLE1BQ2YsWUFBWTtBQUFBLFFBQ1YsVUFBVTtBQUFBLFFBQ1YsU0FBUztBQUFBLFFBQ1QsU0FBUztBQUFBLFFBQ1QsT0FBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osVUFBVTtBQUFBLE1BQ1YsZUFBZTtBQUFBLE1BQ2YsVUFBVSxDQUFDLHNCQUFzQixXQUFXLFdBQVc7QUFBQSxNQUN2RCxZQUFZLENBQUMsR0FBRyxDQUFDO0FBQUEsTUFDakIsZUFBZTtBQUFBLE1BQ2YsWUFBWTtBQUFBLFFBQ1YsVUFBVTtBQUFBLFFBQ1YsU0FBUztBQUFBLFFBQ1QsU0FBUztBQUFBLFFBQ1QsT0FBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBQUE7QUFBQSxJQUdBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixVQUFVO0FBQUEsTUFDVixlQUFlO0FBQUEsTUFDZixVQUFVLENBQUMsMEJBQTBCLGFBQWEsVUFBVTtBQUFBLE1BQzVELFlBQVksQ0FBQyxDQUFDO0FBQUEsTUFDZCxlQUFlO0FBQUEsTUFDZixZQUFZO0FBQUEsUUFDVixVQUFVO0FBQUEsUUFDVixTQUFTO0FBQUEsUUFDVCxTQUFTO0FBQUEsUUFDVCxPQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixVQUFVO0FBQUEsTUFDVixlQUFlO0FBQUEsTUFDZixVQUFVLENBQUMsdUJBQXVCLFdBQVcsVUFBVTtBQUFBLE1BQ3ZELFlBQVksQ0FBQyxDQUFDO0FBQUEsTUFDZCxlQUFlO0FBQUEsTUFDZixZQUFZO0FBQUEsUUFDVixVQUFVO0FBQUEsUUFDVixTQUFTO0FBQUEsUUFDVCxTQUFTO0FBQUEsUUFDVCxPQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixVQUFVO0FBQUEsTUFDVixlQUFlO0FBQUEsTUFDZixVQUFVLENBQUMsaUJBQWlCLGFBQWEsUUFBUTtBQUFBLE1BQ2pELFlBQVksQ0FBQyxDQUFDO0FBQUEsTUFDZCxlQUFlO0FBQUEsTUFDZixZQUFZO0FBQUEsUUFDVixVQUFVO0FBQUEsUUFDVixTQUFTO0FBQUEsUUFDVCxTQUFTO0FBQUEsUUFDVCxPQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixVQUFVO0FBQUEsTUFDVixlQUFlO0FBQUEsTUFDZixVQUFVLENBQUMscUJBQXFCLFlBQVksUUFBUTtBQUFBLE1BQ3BELFlBQVksQ0FBQyxDQUFDO0FBQUEsTUFDZCxlQUFlO0FBQUEsTUFDZixZQUFZO0FBQUEsUUFDVixVQUFVO0FBQUEsUUFDVixTQUFTO0FBQUEsUUFDVCxTQUFTO0FBQUEsUUFDVCxPQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixVQUFVO0FBQUEsTUFDVixlQUFlO0FBQUEsTUFDZixVQUFVLENBQUMseUJBQXlCLFlBQVksU0FBUztBQUFBLE1BQ3pELFlBQVksQ0FBQyxDQUFDO0FBQUEsTUFDZCxlQUFlO0FBQUEsTUFDZixZQUFZO0FBQUEsUUFDVixVQUFVO0FBQUEsUUFDVixTQUFTO0FBQUEsUUFDVCxTQUFTO0FBQUEsUUFDVCxPQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixVQUFVO0FBQUEsTUFDVixlQUFlO0FBQUEsTUFDZixVQUFVLENBQUMscUJBQXFCLFlBQVksU0FBUztBQUFBLE1BQ3JELFlBQVksQ0FBQyxDQUFDO0FBQUEsTUFDZCxlQUFlO0FBQUEsTUFDZixZQUFZO0FBQUEsUUFDVixVQUFVO0FBQUEsUUFDVixTQUFTO0FBQUEsUUFDVCxTQUFTO0FBQUEsUUFDVCxPQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRU8sTUFBTSxTQUF3QjtBQUFBLElBQ25DO0FBQUEsTUFDRSxhQUFhO0FBQUEsTUFDYixPQUFPO0FBQUEsTUFDUCxlQUFlO0FBQUEsTUFDZixZQUFZO0FBQUEsTUFDWixpQkFBaUI7QUFBQSxNQUNqQixXQUFXO0FBQUEsTUFDWCxhQUFhO0FBQUEsTUFDYixtQkFBbUIsQ0FBQyxrQkFBa0IsUUFBUTtBQUFBLElBQ2hEO0FBQUEsSUFDQTtBQUFBLE1BQ0UsYUFBYTtBQUFBLE1BQ2IsT0FBTztBQUFBLE1BQ1AsZUFBZTtBQUFBLE1BQ2YsWUFBWTtBQUFBLE1BQ1osaUJBQWlCO0FBQUEsTUFDakIsV0FBVztBQUFBLE1BQ1gsYUFBYTtBQUFBLE1BQ2IsbUJBQW1CLENBQUMsVUFBVSxnQkFBZ0I7QUFBQSxJQUNoRDtBQUFBLElBQ0E7QUFBQSxNQUNFLGFBQWE7QUFBQSxNQUNiLE9BQU87QUFBQSxNQUNQLGVBQWU7QUFBQSxNQUNmLFlBQVk7QUFBQSxNQUNaLGlCQUFpQjtBQUFBLE1BQ2pCLFdBQVc7QUFBQSxNQUNYLGFBQWE7QUFBQSxNQUNiLG1CQUFtQixDQUFDLFNBQVMsVUFBVSxnQkFBZ0I7QUFBQSxJQUN6RDtBQUFBLElBQ0E7QUFBQSxNQUNFLGFBQWE7QUFBQSxNQUNiLE9BQU87QUFBQSxNQUNQLGVBQWU7QUFBQSxNQUNmLFlBQVk7QUFBQSxNQUNaLGlCQUFpQjtBQUFBLE1BQ2pCLFdBQVc7QUFBQSxNQUNYLGFBQWE7QUFBQSxNQUNiLG1CQUFtQixDQUFDLGFBQWEsU0FBUyxVQUFVLGdCQUFnQjtBQUFBLElBQ3RFO0FBQUEsSUFDQTtBQUFBLE1BQ0UsYUFBYTtBQUFBLE1BQ2IsT0FBTztBQUFBLE1BQ1AsZUFBZTtBQUFBLE1BQ2YsWUFBWTtBQUFBLE1BQ1osaUJBQWlCO0FBQUEsTUFDakIsV0FBVztBQUFBLE1BQ1gsYUFBYTtBQUFBLE1BQ2IsbUJBQW1CLENBQUMsZ0JBQWdCLGFBQWEsU0FBUyxVQUFVLGdCQUFnQjtBQUFBLElBQ3RGO0FBQUEsRUFDRjtBQUVPLFdBQVMsZUFBZSxhQUFrQztBQUMvRCxRQUFJLGVBQWUsT0FBTyxRQUFRO0FBQ2hDLGFBQU8sT0FBTyxjQUFjLENBQUM7QUFBQSxJQUMvQjtBQUNBLFVBQU0sUUFBUSxjQUFjLE9BQU87QUFDbkMsV0FBTztBQUFBLE1BQ0w7QUFBQSxNQUNBLE9BQU8sU0FBUyxXQUFXO0FBQUEsTUFDM0IsZUFBZTtBQUFBLE1BQ2YsWUFBWSxVQUFXLGNBQWMsS0FBSyxJQUFLLENBQUM7QUFBQSxNQUNoRCxpQkFBaUIsSUFBSSxLQUFLLElBQUksT0FBTyxDQUFDO0FBQUEsTUFDdEMsV0FBVyxLQUFLLElBQUksS0FBSyxLQUFLLFFBQVEsQ0FBQztBQUFBLE1BQ3ZDLGFBQWE7QUFBQSxNQUNiLG1CQUFtQixDQUFDLGdCQUFnQixhQUFhLFNBQVMsVUFBVSxnQkFBZ0I7QUFBQSxJQUN0RjtBQUFBLEVBQ0Y7OztBQzNmQSxNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1YsbUJBQU8sR0FBRztBQUFBLFVBQ1o7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0osQ0FBQztBQUFBLEVBQ0g7QUFFQSxXQUFTLGlCQUFvQixLQUFhLGNBQW9CO0FBQzVELFFBQUk7QUFDRixZQUFNLE1BQU0sV0FBVyxjQUFjLFFBQVEsR0FBRztBQUNoRCxVQUFJLFFBQVEsUUFBUSxRQUFRLE9BQVcsUUFBTztBQUM5QyxhQUFPLEtBQUssTUFBTSxHQUFHO0FBQUEsSUFDdkIsUUFBUTtBQUNOLGFBQU87QUFBQSxJQUNUO0FBQUEsRUFDRjtBQUVBLFdBQVMsa0JBQWtCLEtBQWEsT0FBc0I7QUFDNUQsUUFBSTtBQUNGLFVBQUksVUFBVSxRQUFXO0FBQ3ZCLG1CQUFXLGNBQWMsV0FBVyxHQUFHO0FBQ3ZDO0FBQUEsTUFDRjtBQUNBLFlBQU0sYUFBYSxLQUFLLFVBQVUsS0FBSztBQUN2QyxVQUFJLGVBQWUsUUFBVztBQUM1QixtQkFBVyxjQUFjLFFBQVEsS0FBSyxVQUFVO0FBQUEsTUFDbEQ7QUFBQSxJQUNGLFFBQVE7QUFBQSxJQUVSO0FBQUEsRUFDRjtBQU1BLGlCQUFzQixVQUFhLEtBQWEsY0FBNkI7QUFDM0UsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsY0FBTSxRQUFRLE1BQU07QUFBQSxVQUFnQjtBQUFBLFVBQVMsTUFDM0MsUUFBUSxJQUFPLEtBQUssWUFBWTtBQUFBLFFBQ2xDO0FBQ0EsZUFBTyxVQUFVLFFBQVEsVUFBVSxTQUFZLGVBQWU7QUFBQSxNQUNoRSxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxXQUFPLGlCQUFpQixLQUFLLFlBQVk7QUFBQSxFQUMzQztBQU1BLGlCQUFzQixVQUFhLEtBQWEsT0FBc0I7QUFDcEUsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsZUFBTyxNQUFNLGdCQUFnQixTQUFTLE1BQU0sUUFBUSxJQUFJLEtBQUssS0FBSyxDQUFDO0FBQUEsTUFDckUsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQ0Esc0JBQWtCLEtBQUssS0FBSztBQUM1QixXQUFPO0FBQUEsRUFDVDs7O0FDcktBLE1BQU0sV0FBVztBQUVWLE1BQU0sZUFBeUI7QUFBQSxJQUNwQyxlQUFlO0FBQUEsSUFDZixXQUFXO0FBQUEsSUFDWCxZQUFZO0FBQUEsSUFDWixXQUFXO0FBQUEsSUFDWCxjQUFjO0FBQUEsRUFDaEI7QUFFQSxpQkFBc0IsY0FBaUM7QUFDckQsVUFBTSxNQUFNLE1BQU0sVUFBNkIsVUFBVSxZQUFZO0FBQ3JFLFFBQUksQ0FBQyxPQUFPLE9BQU8sUUFBUSxVQUFVO0FBQ25DLGFBQU8sRUFBRSxHQUFHLGFBQWE7QUFBQSxJQUMzQjtBQUNBLFdBQU87QUFBQSxNQUNMLGVBQWU7QUFBQSxNQUNmLFdBQVcsT0FBTyxTQUFTLElBQUksU0FBUyxJQUFJLEtBQUssSUFBSSxHQUFHLE9BQU8sSUFBSSxTQUFTLENBQUMsSUFBSTtBQUFBLE1BQ2pGLFlBQVksT0FBTyxTQUFTLElBQUksVUFBVSxJQUFJLEtBQUssSUFBSSxHQUFHLE9BQU8sSUFBSSxVQUFVLENBQUMsSUFBSTtBQUFBLE1BQ3BGLFdBQVcsT0FBTyxTQUFTLElBQUksU0FBUyxJQUFJLEtBQUssSUFBSSxHQUFHLE9BQU8sSUFBSSxTQUFTLENBQUMsSUFBSTtBQUFBLE1BQ2pGLGNBQWMsT0FBTyxTQUFTLElBQUksWUFBWSxJQUFJLEtBQUssSUFBSSxHQUFHLE9BQU8sSUFBSSxZQUFZLENBQUMsSUFBSTtBQUFBLElBQzVGO0FBQUEsRUFDRjtBQUVBLGlCQUFzQixZQUFZLE1BQStCO0FBQy9ELFVBQU0sVUFBVSxVQUFVLElBQUk7QUFBQSxFQUNoQzs7O0FIOENBLE1BQU0sWUFBWTtBQUVYLE1BQU0sYUFBTixjQUF5QixjQUFBQyxRQUFPLE1BQU07QUFBQSxJQUNuQztBQUFBLElBQ0E7QUFBQSxJQUNBLFVBQW9CLEVBQUUsR0FBRyxhQUFhO0FBQUEsSUFFdEMsUUFBbUI7QUFBQSxJQUNuQixRQUFRO0FBQUEsSUFDUixRQUFRO0FBQUEsSUFDUixRQUFRO0FBQUEsSUFDUixZQUFZO0FBQUEsSUFDWixjQUFjO0FBQUEsSUFDZCxjQUEyQixlQUFlLENBQUM7QUFBQSxJQUMzQyx3QkFBd0I7QUFBQSxJQUN4QixpQkFBaUI7QUFBQSxJQUNqQixvQkFBb0I7QUFBQSxJQUNwQiwwQkFBMEI7QUFBQSxJQUMxQixnQkFBZ0I7QUFBQSxJQUNoQixlQUFlO0FBQUEsSUFDZixVQUFVO0FBQUEsSUFDVixTQUFTO0FBQUEsSUFDVCxrQkFBa0Isb0JBQUksSUFBWTtBQUFBLElBQ2xDLGFBQStDO0FBQUEsTUFDckQsZ0JBQWdCLEVBQUUsU0FBUyxHQUFHLE9BQU8sRUFBRTtBQUFBLE1BQ3ZDLFFBQVEsRUFBRSxTQUFTLEdBQUcsT0FBTyxFQUFFO0FBQUEsTUFDL0IsT0FBTyxFQUFFLFNBQVMsR0FBRyxPQUFPLEVBQUU7QUFBQSxNQUM5QixXQUFXLEVBQUUsU0FBUyxHQUFHLE9BQU8sRUFBRTtBQUFBLE1BQ2xDLGNBQWMsRUFBRSxTQUFTLEdBQUcsT0FBTyxFQUFFO0FBQUEsSUFDdkM7QUFBQSxJQUVRO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBLGVBQWU7QUFBQSxJQUNmLGFBQTBDLENBQUM7QUFBQSxJQUMzQyxpQkFBMkMsQ0FBQztBQUFBLElBQzVDO0FBQUEsSUFFQSxjQUE0QixDQUFDO0FBQUEsSUFDN0IsVUFBMEIsQ0FBQztBQUFBLElBQzNCO0FBQUEsSUFDQSxrQkFBa0I7QUFBQSxJQUUxQixjQUFjO0FBQ1osWUFBTSxFQUFFLEtBQUssYUFBYSxDQUFDO0FBQUEsSUFDN0I7QUFBQSxJQUVBLEtBQUssTUFBeUQ7QUFDNUQsVUFBSSxNQUFNLE1BQU8sTUFBSyxRQUFRLEtBQUs7QUFDbkMsVUFBSSxNQUFNLElBQUssTUFBSyxNQUFNLEtBQUs7QUFDL0IsV0FBSyxRQUFRO0FBQ2IsV0FBSyxTQUFTO0FBQ2QsV0FBSyxVQUFVLENBQUM7QUFDaEIsV0FBSyxjQUFjLENBQUM7QUFDcEIsV0FBSyxhQUFhLENBQUM7QUFDbkIsV0FBSyxpQkFBaUIsQ0FBQztBQUN2QixXQUFLLGtCQUNILE9BQU8sV0FBVyxlQUNsQixPQUFPLGFBQWEsbUJBQW1CLEVBQUUsWUFBWTtBQUFBLElBQ3pEO0FBQUEsSUFFQSxVQUFnQjtBQUNkLFdBQUssS0FBSyxNQUFNLFlBQVksaUNBQWlDO0FBQzdELFdBQUssS0FBSyxNQUFNLFdBQVcsNEJBQTRCO0FBQ3ZELFdBQUssS0FBSyxNQUFNLGFBQWEsOEJBQThCO0FBQzNELFdBQUssS0FBSyxZQUFZLFlBQVkseUNBQXlDO0FBQUEsUUFDekUsWUFBWTtBQUFBLFFBQ1osYUFBYTtBQUFBLE1BQ2YsQ0FBQztBQUNELFdBQUssS0FBSyxZQUFZLFNBQVMsc0NBQXNDO0FBQUEsUUFDbkUsWUFBWTtBQUFBLFFBQ1osYUFBYTtBQUFBLE1BQ2YsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVBLFNBQWU7QUFDYixXQUFLLGNBQWMsS0FBSyxNQUFNLE9BQU8sS0FBSyxNQUFNLE1BQU07QUFHdEQsV0FBSyxVQUFVLEtBQUssSUFBSSxNQUFNLEdBQUcsR0FBRyxVQUFVLEVBQUUsVUFBVSxHQUFHLENBQUMsRUFBRSxTQUFTLENBQUM7QUFHMUUsV0FBSyxpQkFBaUIsS0FBSyxJQUFJLFNBQVMsRUFBRSxTQUFTLENBQUM7QUFHcEQsZUFBUyxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDMUIsY0FBTSxRQUFRLEtBQUssSUFBSSxPQUFPLEdBQUcsR0FBRyxTQUFTLENBQUMsRUFBRSxVQUFVLEtBQUssSUFBSSxFQUFFLFNBQVMsRUFBRTtBQUNoRixjQUFNLE9BQU8sS0FBSyxJQUFJLE9BQU8sR0FBRyxHQUFHLElBQUksU0FBVSxDQUFDLEVBQUUsU0FBUyxFQUFFO0FBQy9ELGFBQUssV0FBVyxLQUFLLEtBQUs7QUFDMUIsYUFBSyxlQUFlLEtBQUssSUFBSTtBQUFBLE1BQy9CO0FBR0EsV0FBSyxnQkFBZ0IsS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLFNBQVMsRUFBRSxVQUFVLEtBQUssSUFBSSxFQUFFLFNBQVMsRUFBRTtBQUVyRixXQUFLLFlBQVk7QUFDakIsV0FBSyxvQkFBb0I7QUFHekIsV0FBSyxNQUFNLFVBQVUsR0FBRyxXQUFXLENBQUMsT0FBc0I7QUFDeEQsWUFBSSxLQUFLLFVBQVUsYUFBYSxLQUFLLE9BQVE7QUFDN0MsWUFBSSxHQUFHLE9BQU8sT0FBTyxHQUFHLE9BQU8sS0FBSztBQUNsQyxnQkFBTSxNQUFNLFNBQVMsR0FBRyxLQUFLLEVBQUUsSUFBSTtBQUNuQyxlQUFLLGdCQUFnQixHQUFHO0FBQUEsUUFDMUIsV0FBVyxHQUFHLFNBQVMsV0FBVyxHQUFHLFNBQVMsU0FBUztBQUNyRCxhQUFHLGVBQWU7QUFDbEIsY0FBSSxLQUFLLGFBQWEsTUFBTSxHQUFHO0FBQzdCLGlCQUFLLGlCQUFpQjtBQUFBLFVBQ3hCO0FBQUEsUUFDRjtBQUFBLE1BQ0YsQ0FBQztBQUdELFdBQUssZ0JBQWdCLENBQUMsYUFBa0M7QUFDdEQsYUFBSyxjQUFjLFNBQVMsT0FBTyxTQUFTLE1BQU07QUFDbEQsYUFBSyxZQUFZO0FBQUEsTUFDbkI7QUFDQSxXQUFLLE1BQU0sR0FBRyxVQUFVLEtBQUssYUFBYTtBQUMxQyxXQUFLLE9BQU8sS0FBSyxZQUFZLE1BQU07QUFDakMsWUFBSSxLQUFLLGVBQWU7QUFDdEIsZUFBSyxNQUFNLElBQUksVUFBVSxLQUFLLGFBQWE7QUFDM0MsZUFBSyxnQkFBZ0I7QUFBQSxRQUN2QjtBQUFBLE1BQ0YsQ0FBQztBQUdELGtCQUFZLEVBQUUsS0FBSyxDQUFDLFFBQVE7QUFDMUIsYUFBSyxVQUFVO0FBQ2YsYUFBSyxLQUFLLGdCQUFnQixJQUFJLFdBQVcsSUFBSSxTQUFTO0FBQUEsTUFDeEQsQ0FBQztBQUVELFdBQUssS0FBSyxTQUFTLE9BQU87QUFDMUIsV0FBSyxLQUFLLFNBQVMsS0FBSyxPQUFPLFFBQVEsS0FBSyxLQUFLO0FBQUEsSUFDbkQ7QUFBQSxJQUVRLGNBQWMsT0FBZSxPQUFxQjtBQUN4RCxZQUFNLElBQUksS0FBSyxJQUFJLEtBQUssS0FBSztBQUM3QixZQUFNLElBQUksS0FBSyxJQUFJLEtBQUssS0FBSztBQUM3QixZQUFNLFVBQVUsS0FBSyxJQUFJLElBQUksTUFBTSxJQUFJLElBQUk7QUFDM0MsWUFBTSxNQUFNLE9BQU87QUFDbkIsWUFBTSxNQUFNLE9BQU87QUFDbkIsWUFBTSxVQUFVLElBQUksT0FBTztBQUMzQixZQUFNLFNBQVMsSUFBSSxPQUFPO0FBRTFCLFlBQU0sU0FBUyxjQUFBQSxRQUFPLEtBQUssTUFBTSxRQUFRLFFBQVEsS0FBSyxJQUFJLEtBQU0sSUFBSSxJQUFJO0FBQ3hFLFlBQU0sU0FBUyxjQUFBQSxRQUFPLEtBQUssTUFBTSxRQUFRLFFBQVEsS0FBSyxJQUFJLEtBQU0sSUFBSSxJQUFJO0FBQ3hFLFlBQU0sY0FBYyxjQUFBQSxRQUFPLEtBQUssTUFBTSxTQUFTLFFBQVEsS0FBSyxJQUFJLE1BQU0sSUFBSSxJQUFJO0FBQzlFLFlBQU0sY0FBYyxjQUFBQSxRQUFPLEtBQUssTUFBTSxJQUFJLE9BQU8sS0FBSyxHQUFHO0FBQ3pELFlBQU0sVUFBVSxjQUFBQSxRQUFPLEtBQUssTUFBTSxLQUFLLElBQUksSUFBSSxNQUFNLElBQUksR0FBRyxHQUFHLE1BQU0sSUFBSTtBQUV6RSxXQUFLLFNBQVM7QUFBQSxRQUNaLE9BQU87QUFBQSxRQUNQLE9BQU87QUFBQSxRQUNQO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0EsT0FBTyxDQUFDLFFBQVEsTUFBTTtBQUFBLFFBQ3RCO0FBQUEsUUFDQSxRQUFRLElBQUk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxjQUFvQjtBQUMxQixZQUFNLElBQUksS0FBSztBQUNmLFdBQUssUUFBUSxZQUFZLEVBQUUsUUFBUSxFQUFFLEtBQUssRUFBRSxTQUFTLEVBQUUsT0FBTztBQUc5RCxXQUFLLGVBQWUsTUFBTTtBQUMxQixXQUFLLGVBQWUsVUFBVSxHQUFHLFVBQVUsR0FBRztBQUM5QyxZQUFNLFVBQVUsRUFBRSxNQUFNLENBQUMsSUFBSSxLQUFLLEVBQUU7QUFDcEMsWUFBTSxVQUFVLEVBQUUsTUFBTSxDQUFDLElBQUksS0FBSyxFQUFFO0FBQ3BDLGVBQVMsSUFBSSxTQUFTLElBQUksU0FBUyxLQUFLLElBQUk7QUFDMUMsYUFBSyxlQUFlLFVBQVU7QUFDOUIsYUFBSyxlQUFlLE9BQU8sRUFBRSxhQUFhLENBQUM7QUFDM0MsYUFBSyxlQUFlLE9BQU8sRUFBRSxhQUFhLEtBQUssSUFBSSxJQUFJLElBQUksT0FBTyxDQUFDO0FBQ25FLGFBQUssZUFBZSxXQUFXO0FBQUEsTUFDakM7QUFHQSxZQUFNLGFBQWEsT0FBTyxFQUFFO0FBQzVCLFlBQU0sY0FBYyxFQUFFLE1BQU0sQ0FBQyxJQUFJLEtBQUssRUFBRTtBQUN4QyxZQUFNLGNBQWMsRUFBRSxNQUFNLENBQUMsSUFBSSxLQUFLLEVBQUU7QUFDeEMsV0FBSyxXQUFXLENBQUMsRUFBRSxZQUFZLEVBQUUsY0FBYyxJQUFJLEVBQUUsU0FBUyxXQUFXLEVBQUUsU0FBUyxVQUFVO0FBQzlGLFdBQUssV0FBVyxDQUFDLEVBQUUsWUFBWSxFQUFFLGNBQWMsSUFBSSxFQUFFLFNBQVMsV0FBVyxFQUFFLFNBQVMsVUFBVTtBQUM5RixXQUFLLGVBQWUsQ0FBQyxFQUFFLFlBQVksS0FBSyxXQUFXLENBQUMsRUFBRSxHQUFHLGNBQWMsS0FBSyxFQUFFLE9BQU87QUFDckYsV0FBSyxlQUFlLENBQUMsRUFBRSxZQUFZLEtBQUssV0FBVyxDQUFDLEVBQUUsR0FBRyxjQUFjLEtBQUssRUFBRSxPQUFPO0FBR3JGLFlBQU0sV0FBVyxjQUFBQSxRQUFPLEtBQUssTUFBTSxFQUFFLFNBQVMsUUFBUSxFQUFFLEtBQUssRUFBRSxRQUFRLE1BQU0sRUFBRSxjQUFjLEVBQUU7QUFDL0YsWUFBTSxZQUFZLEVBQUUsTUFBTSxDQUFDLElBQUksRUFBRSxNQUFNLENBQUMsS0FBSyxNQUFNLElBQUksRUFBRTtBQUN6RCxXQUFLLGNBQWMsWUFBWSxVQUFVLFFBQVEsRUFBRSxTQUFTLE1BQU8sRUFBRSxPQUFPO0FBRzVFLGlCQUFXLFVBQVUsS0FBSyxTQUFTO0FBQ2pDLGFBQUssb0JBQW9CLFFBQVEsQ0FBQztBQUFBLE1BQ3BDO0FBQUEsSUFDRjtBQUFBLElBRVEsc0JBQTRCO0FBQ2xDLFdBQUssb0JBQW9CO0FBQ3pCLFlBQU0sSUFBSSxLQUFLO0FBQ2YsZUFBUyxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDMUIsY0FBTSxPQUFRLElBQUk7QUFDbEIsY0FBTSxRQUFRLElBQUk7QUFDbEIsY0FBTSxJQUFJLEVBQUUsUUFBUSxPQUFPLEtBQUssRUFBRSxRQUFRO0FBQzFDLGNBQU0sS0FBSyxLQUFLLElBQ2IsT0FBTyxHQUFHLEVBQUUsTUFBTSxJQUFJLEdBQUcsWUFBWSxLQUFLLEVBQzFDLFVBQVUsS0FBSyxJQUFJLEVBQ25CLFNBQVMsT0FBTyxFQUFFLE9BQU8sRUFDekIsU0FBUyxLQUFLLElBQUk7QUFDckIsYUFBSyxZQUFZLEtBQUssRUFBRSxRQUFRLElBQUksTUFBTSxPQUFPLEtBQUssSUFBSSxHQUFHLENBQUM7QUFBQSxNQUNoRTtBQUFBLElBQ0Y7QUFBQSxJQUVRLHNCQUE0QjtBQUNsQyxpQkFBVyxLQUFLLEtBQUssYUFBYTtBQUNoQyxVQUFFLE9BQU8sUUFBUTtBQUFBLE1BQ25CO0FBQ0EsV0FBSyxjQUFjLENBQUM7QUFBQSxJQUN0QjtBQUFBO0FBQUEsSUFJTyxlQUFxQjtBQUMxQixXQUFLLE9BQU8sa0JBQWtCO0FBQzlCLFdBQUssT0FBTyxVQUFVO0FBQ3RCLFdBQUssb0JBQW9CO0FBQ3pCLFdBQUssa0JBQWtCO0FBRXZCLFdBQUssUUFBUTtBQUNiLFdBQUssU0FBUztBQUNkLFdBQUssUUFBUTtBQUNiLFdBQUssUUFBUTtBQUNiLFdBQUssUUFBUTtBQUNiLFdBQUssWUFBWTtBQUNqQixXQUFLLGNBQWM7QUFDbkIsV0FBSyxjQUFjLGVBQWUsQ0FBQztBQUNuQyxXQUFLLHdCQUF3QjtBQUM3QixXQUFLLGlCQUFpQjtBQUN0QixXQUFLLG9CQUFvQjtBQUN6QixXQUFLLDBCQUEwQjtBQUMvQixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLGdCQUFnQixNQUFNO0FBQzNCLFdBQUssYUFBYTtBQUFBLFFBQ2hCLGdCQUFnQixFQUFFLFNBQVMsR0FBRyxPQUFPLEVBQUU7QUFBQSxRQUN2QyxRQUFRLEVBQUUsU0FBUyxHQUFHLE9BQU8sRUFBRTtBQUFBLFFBQy9CLE9BQU8sRUFBRSxTQUFTLEdBQUcsT0FBTyxFQUFFO0FBQUEsUUFDOUIsV0FBVyxFQUFFLFNBQVMsR0FBRyxPQUFPLEVBQUU7QUFBQSxRQUNsQyxjQUFjLEVBQUUsU0FBUyxHQUFHLE9BQU8sRUFBRTtBQUFBLE1BQ3ZDO0FBRUEsV0FBSyxJQUFJLFNBQVMsU0FBUztBQUMzQixXQUFLLFFBQVE7QUFDYixXQUFLLFdBQVcsQ0FBQztBQUFBLElBQ25CO0FBQUEsSUFFUSxXQUFXLEtBQW1CO0FBQ3BDLFdBQUssY0FBYztBQUNuQixXQUFLLGNBQWMsZUFBZSxHQUFHO0FBQ3JDLFdBQUssd0JBQXdCO0FBQzdCLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUssb0JBQW9CO0FBQ3pCLFdBQUssMEJBQTBCO0FBQy9CLFdBQUssZ0JBQWdCO0FBRXJCLFdBQUssUUFBUTtBQUNiLFdBQUssSUFBSSxVQUFVLDRCQUF5QixHQUFHLElBQUksU0FBUyxHQUFJO0FBQ2hFLFdBQUssSUFBSTtBQUFBLFFBQ1A7QUFBQSxRQUNBLGdCQUFnQixLQUFLLFlBQVksVUFBVSxHQUFHLFlBQzVDO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFTyxtQkFBeUI7QUFDOUIsVUFBSSxLQUFLLFVBQVUsVUFBVztBQUM5QixZQUFNLFFBQVEsS0FBSyx5QkFBeUI7QUFDNUMsVUFBSSxDQUFDLFNBQVMsTUFBTSxXQUFXLGNBQWU7QUFDOUMsVUFBSSxDQUFDLE1BQU0sU0FBUztBQUNsQixjQUFNLFVBQVU7QUFDaEIsY0FBTSxRQUFRLEtBQUssSUFBSSxNQUFNLFFBQVEsS0FBSyxHQUFHO0FBQzdDLGFBQUssT0FBTyxVQUFVO0FBQUEsTUFDeEI7QUFBQSxJQUNGO0FBQUEsSUFFTyxnQkFBZ0IsV0FBNEI7QUFDakQsVUFBSSxLQUFLLFVBQVUsVUFBVyxRQUFPO0FBQ3JDLFlBQU0sUUFBUSxLQUFLLHlCQUF5QjtBQUM1QyxVQUFJLENBQUMsTUFBTyxRQUFPO0FBQ25CLFlBQU0sT0FBTyxNQUFNLE1BQU0sU0FBUztBQUNsQyxVQUFJLENBQUMsS0FBTSxRQUFPO0FBQ2xCLFdBQUssV0FBVyxPQUFPLElBQUk7QUFDM0IsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVPLGVBQXVCO0FBQzVCLFVBQUksVUFBVTtBQUNkLGlCQUFXLEtBQUssS0FBSyxTQUFTO0FBQzVCLFlBQUksRUFBRSxXQUFXLFVBQVU7QUFDekIsZUFBSyxXQUFXLENBQUM7QUFDakI7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUNBLGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFTyxVQUFVLEdBQWtCO0FBQ2pDLFdBQUssU0FBUztBQUFBLElBQ2hCO0FBQUEsSUFFTyxtQkFBc0M7QUFDM0MsYUFBTztBQUFBLFFBQ0wsUUFBUSxLQUFLO0FBQUEsUUFDYixPQUFPLEtBQUs7QUFBQSxRQUNaLFdBQVcsS0FBSyxJQUFJLEtBQUssUUFBUSxXQUFXLEtBQUssS0FBSztBQUFBLFFBQ3RELE9BQU8sS0FBSztBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTyxLQUFLO0FBQUEsUUFDWixXQUFXLEtBQUs7QUFBQSxRQUNoQixPQUFPLEtBQUs7QUFBQSxRQUNaLHVCQUF1QixLQUFLO0FBQUEsUUFDNUIsc0JBQXNCLEtBQUssWUFBWTtBQUFBLFFBQ3ZDLGdCQUFnQixLQUFLO0FBQUEsUUFDckIsZUFBZSxLQUFLLFFBQVE7QUFBQSxRQUM1QixlQUFlLEtBQUssUUFBUSxPQUFPLENBQUMsTUFBTSxFQUFFLFdBQVcsUUFBUSxFQUFFO0FBQUEsUUFDakUsUUFBUTtBQUFBLFVBQ04sR0FBRyxLQUFLLE1BQU0sS0FBSyxlQUFlLEtBQUssQ0FBQztBQUFBLFVBQ3hDLEdBQUcsS0FBSyxNQUFNLEtBQUssZUFBZSxLQUFLLENBQUM7QUFBQSxVQUN4QyxPQUFPLEtBQUs7QUFBQSxRQUNkO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQTtBQUFBLElBSUEsT0FBTyxPQUFlLE9BQXFCO0FBQ3pDLFlBQU0sS0FBSyxLQUFLLElBQUksUUFBUSxLQUFNLElBQUk7QUFDdEMsV0FBSyxlQUFlLEVBQUU7QUFBQSxJQUN4QjtBQUFBLElBRU8sZUFBZSxJQUFrQjtBQUN0QyxVQUFJLEtBQUssT0FBUTtBQUNqQixXQUFLLFdBQVc7QUFHaEIsVUFBSSxLQUFLLGVBQWU7QUFDdEIsY0FBTSxZQUFZLE1BQU8sS0FBSyxPQUFPO0FBQ3JDLGNBQU0sTUFBTSxLQUFLLElBQUksS0FBSyxVQUFVLEdBQUcsSUFBSTtBQUMzQyxhQUFLLGNBQWMsU0FBUyxhQUFhLElBQUksTUFBTSxNQUFNLGFBQWEsSUFBSSxJQUFJO0FBQUEsTUFDaEY7QUFFQSxVQUFJLEtBQUssVUFBVSxTQUFTO0FBQzFCLGFBQUsscUJBQXFCLEVBQUU7QUFDNUI7QUFBQSxNQUNGO0FBRUEsVUFBSSxLQUFLLFVBQVUsVUFBVztBQUc5QixXQUFLLGlCQUFpQjtBQUN0QixVQUFJLEtBQUssaUJBQWlCLEdBQUc7QUFDM0IsYUFBSyxtQkFBbUI7QUFBQSxNQUMxQjtBQUdBLGVBQVMsSUFBSSxLQUFLLFFBQVEsU0FBUyxHQUFHLEtBQUssR0FBRyxLQUFLO0FBQ2pELGNBQU0sSUFBSSxLQUFLLFFBQVEsQ0FBQztBQUN4QixhQUFLLGFBQWEsR0FBRyxFQUFFO0FBQ3ZCLFlBQUksRUFBRSxRQUFRLEVBQUUsU0FBUyxTQUFTLEtBQUssT0FBTyxjQUFjLEtBQUssT0FBTyxVQUFVO0FBQ2hGLGVBQUssY0FBYyxDQUFDO0FBQ3BCLGVBQUssUUFBUSxPQUFPLEdBQUcsQ0FBQztBQUFBLFFBQzFCO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLHFCQUFxQixJQUFrQjtBQUM3QyxZQUFNLElBQUksS0FBSztBQUNmLGlCQUFXLE9BQU8sS0FBSyxhQUFhO0FBQ2xDLFlBQUksT0FBTyxLQUFLLElBQUksUUFBUTtBQUM1QixZQUFJLE9BQU8sSUFBSSxFQUFFLE1BQU0sSUFBSSxJQUFJLElBQUksS0FBSyxJQUFJLEtBQUssVUFBVSxJQUFJLElBQUksS0FBSyxJQUFJO0FBQzVFLFlBQUksSUFBSSxPQUFPLElBQUksTUFBTTtBQUN2QixjQUFJLE9BQU8sSUFBSSxFQUFFLFFBQVE7QUFBQSxRQUMzQjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxxQkFBMkI7QUFFakMsVUFBSSxDQUFDLEtBQUsseUJBQXlCO0FBQ2pDLFlBQUksS0FBSyxRQUFRLFNBQVMsRUFBRztBQUM3QixhQUFLLDBCQUEwQjtBQUMvQixjQUFNLE1BQU0sZ0JBQWdCLEtBQUssWUFBWSxVQUFVLEtBQUssZ0JBQWdCO0FBQzVFLGFBQUssWUFBWSxLQUFLLENBQUM7QUFDdkIsYUFBSyxnQkFBZ0I7QUFDckI7QUFBQSxNQUNGO0FBR0EsVUFBSSxLQUFLLFFBQVEsS0FBSyxDQUFDLE1BQU0sRUFBRSxPQUFPLG1CQUFtQixFQUFFLFdBQVcsUUFBUSxHQUFHO0FBQy9FO0FBQUEsTUFDRjtBQUdBLFVBQ0UsS0FBSyxZQUFZLGVBQ2pCLENBQUMsS0FBSyxxQkFDTixLQUFLLHlCQUF5QixLQUFLLE1BQU0sS0FBSyxZQUFZLGtCQUFrQixHQUFHLEdBQy9FO0FBQ0EsYUFBSyxvQkFBb0I7QUFDekIsYUFBSyxpQkFBaUI7QUFDdEIsYUFBSyxPQUFPLFNBQVM7QUFDckIsYUFBSyxJQUFJLFVBQVUsaUNBQWlDLFFBQVEsSUFBSTtBQUNoRSxhQUFLLElBQUk7QUFBQSxVQUNQO0FBQUEsVUFDQTtBQUFBLFVBQ0E7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUVBLFlBQU0sZ0JBQWdCLEtBQUssaUJBQWlCLElBQUk7QUFDaEQsWUFBTSxrQkFBa0IsS0FBSyxRQUFRLE9BQU8sQ0FBQyxNQUFNLEVBQUUsV0FBVyxRQUFRO0FBQ3hFLFVBQUksZ0JBQWdCLFVBQVUsY0FBZTtBQUc3QyxZQUFNLFlBQVksS0FBSyxRQUFRLEtBQUssQ0FBQyxNQUFNLEVBQUUsU0FBUyxLQUFLLEVBQUUsV0FBVyxRQUFRO0FBQ2hGLFlBQU0sWUFBWSxLQUFLLFFBQVEsS0FBSyxDQUFDLE1BQU0sRUFBRSxTQUFTLEtBQUssRUFBRSxXQUFXLFFBQVE7QUFFaEYsVUFBSSxPQUFxQjtBQUN6QixVQUFJLENBQUMsYUFBYSxDQUFDLFdBQVc7QUFDNUIsZUFBTyxLQUFLLHdCQUF3QixNQUFNLElBQUksSUFBSTtBQUFBLE1BQ3BELFdBQVcsQ0FBQyxXQUFXO0FBQ3JCLGVBQU87QUFBQSxNQUNULFdBQVcsQ0FBQyxXQUFXO0FBQ3JCLGVBQU87QUFBQSxNQUNUO0FBQ0EsVUFBSSxTQUFTLEtBQU07QUFFbkIsWUFBTSxTQUFTLEtBQUssaUJBQWlCO0FBQ3JDLFdBQUssWUFBWSxRQUFRLElBQUk7QUFDN0IsV0FBSyxnQkFBZ0IsS0FBSyxpQkFBaUIsTUFBTTtBQUVqRCxVQUFJLENBQUMsS0FBSyxnQkFBZ0I7QUFDeEIsYUFBSyxJQUFJO0FBQUEsVUFDUCxPQUFPLGNBQWMsWUFBWTtBQUFBLFVBQ2pDLEtBQUssa0JBQ0QsK0RBQ0E7QUFBQSxVQUNKO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxtQkFBbUM7QUFDekMsWUFBTSxVQUFVLEtBQUssWUFBWTtBQUNqQyxZQUFNLFFBQVEsS0FBSyxZQUFZO0FBRy9CLFlBQU0sT0FBTyxjQUFjLE9BQU8sQ0FBQyxNQUFNLFFBQVEsU0FBUyxFQUFFLFFBQVEsQ0FBQztBQUNyRSxZQUFNLFFBQVEsS0FBSyxPQUFPLENBQUMsTUFBTSxDQUFDLEtBQUssZ0JBQWdCLElBQUksRUFBRSxFQUFFLENBQUM7QUFDaEUsWUFBTSxTQUFTLE1BQU0sU0FBUyxJQUFJLFFBQVE7QUFDMUMsVUFBSSxNQUFNLFdBQVcsR0FBRztBQUN0QixhQUFLLGdCQUFnQixNQUFNO0FBQUEsTUFDN0I7QUFFQSxZQUFNLFlBQVksT0FBTyxPQUFPLENBQUMsTUFBTSxFQUFFLGFBQWEsS0FBSztBQUMzRCxZQUFNLFdBQVcsVUFBVSxTQUFTLEtBQUssS0FBSyxPQUFPLElBQUk7QUFDekQsWUFBTSxhQUFhLFdBQVcsWUFBWTtBQUMxQyxZQUFNLE9BQU8sV0FBVyxLQUFLLE1BQU0sS0FBSyxPQUFPLElBQUksV0FBVyxNQUFNLENBQUMsS0FBSyxjQUFjLENBQUM7QUFDekYsV0FBSyxnQkFBZ0IsSUFBSSxLQUFLLEVBQUU7QUFDaEMsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVRLFlBQVksUUFBd0IsTUFBbUI7QUFDN0QsWUFBTSxJQUFJLEtBQUs7QUFDZixZQUFNLFlBQVksT0FBTyxrQkFDckIsTUFDQyxLQUFLLFlBQVksWUFBWSxPQUFPLEtBQUssaUJBQWlCLE9BQU87QUFFdEUsWUFBTSxTQUF1QjtBQUFBLFFBQzNCLElBQUksS0FBSztBQUFBLFFBQ1Q7QUFBQSxRQUNBO0FBQUEsUUFDQSxPQUFPLEVBQUU7QUFBQSxRQUNULE9BQU87QUFBQSxRQUNQO0FBQUEsUUFDQSxTQUFTO0FBQUEsUUFDVCxRQUFRO0FBQUEsUUFDUixVQUFVO0FBQUEsUUFDVixVQUFVLENBQUM7QUFBQSxRQUNYLE9BQU8sQ0FBQztBQUFBLE1BQ1Y7QUFFQSxZQUFNLFlBQVksU0FBUyxJQUFJLEtBQUs7QUFHcEMsYUFBTyxTQUFTLFFBQVEsQ0FBQyxNQUFNLE1BQU07QUFDbkMsY0FBTSxZQUFZLEtBQUssSUFBSSxVQUFVLEdBQUcsQ0FBQyxFQUFFLFNBQVMsWUFBWSxJQUFJLEdBQUc7QUFDdkUsWUFBSTtBQUVKLFlBQUksT0FBTyxtQkFBbUIsTUFBTSxHQUFHO0FBQ3JDLG1CQUFTLEtBQUssSUFBSSxNQUFNLEdBQUcsS0FBSyxFQUFFLFNBQVMsV0FBVyxFQUFFLFVBQVUsS0FBSyxJQUFJO0FBQzNFLGlCQUFPLFNBQVMsT0FBTyxFQUFFLE9BQU87QUFBQSxRQUNsQyxPQUFPO0FBQ0wsZ0JBQU0sU0FBUyxPQUFPLEtBQUssS0FBSztBQUNoQyxtQkFBUyxLQUFLLElBQUksT0FBTyxHQUFHLEtBQUssRUFBRSxTQUFTLFlBQVksS0FBSyxFQUFFLFVBQVUsS0FBSyxJQUFJO0FBQ2xGLGlCQUFPLFNBQVMsT0FBTyxFQUFFLE9BQU87QUFBQSxRQUNsQztBQUVBLGNBQU0sV0FBVyxLQUFLLE1BQU0sY0FBQUEsUUFBTyxLQUFLLE1BQU0sS0FBSyxFQUFFLFNBQVMsSUFBSSxFQUFFLENBQUM7QUFDckUsY0FBTSxhQUFhLEtBQUssSUFDckIsS0FBSyxHQUFHLE1BQU0sRUFBRSxTQUFTLE1BQU07QUFBQSxVQUM5QixZQUFZO0FBQUEsVUFDWixVQUFVLEdBQUcsUUFBUTtBQUFBLFVBQ3JCLFdBQVc7QUFBQSxVQUNYLE9BQU87QUFBQSxVQUNQLE9BQU87QUFBQSxRQUNULENBQUMsRUFDQSxVQUFVLEdBQUc7QUFFaEIsY0FBTSxPQUFPLEtBQUssRUFBRTtBQUNwQixjQUFNLE9BQU8sSUFBSSxFQUFFO0FBQ25CLGNBQU0sSUFBSSxLQUFLLElBQUksS0FBSyxFQUFFLFNBQVMsV0FBVyxRQUFRLE9BQU8sQ0FBQztBQUM5RCxjQUFNLElBQUksV0FBVyxTQUFTLE9BQU87QUFFckMsY0FBTSxXQUFXLEtBQUssSUFBSSxTQUFTO0FBQ25DLGNBQU0sVUFBVSxPQUFPLGtCQUFrQixXQUFXO0FBQ3BELGNBQU0sWUFBWSxPQUFPLGtCQUFrQixVQUFXO0FBRXRELGlCQUFTLFVBQVUsU0FBVSxJQUFJO0FBQ2pDLGlCQUFTLGdCQUFnQixDQUFDLElBQUksSUFBSSxHQUFHLE1BQU0sRUFBRSxVQUFVLElBQUksSUFBSSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBRTFFLGlCQUFTLFVBQVUsU0FBUyxDQUFDO0FBQzdCLGlCQUFTLFVBQVUsR0FBRyxXQUFXLENBQUM7QUFDbEMsaUJBQVMsZ0JBQWdCLENBQUMsSUFBSSxHQUFHLE1BQU0sRUFBRSxVQUFVLElBQUksR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUNsRSxpQkFBUyxrQkFBa0IsQ0FBQyxJQUFJLEdBQUcsTUFBTSxFQUFFLFVBQVUsSUFBSSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBRXBFLGlCQUFTLFVBQVUsU0FBUyxDQUFDO0FBQzdCLGlCQUFTLGFBQWEsSUFBSSxNQUFNLEVBQUUsVUFBVSxJQUFJLElBQUksR0FBRyxHQUFHLE1BQU0sRUFBRSxVQUFVLElBQUksSUFBSSxHQUFHLEdBQUcsTUFBTSxFQUFFLFVBQVUsSUFBSSxJQUFJLENBQUM7QUFFckgsa0JBQVUsSUFBSSxDQUFDLFFBQVEsVUFBVSxVQUFVLENBQUM7QUFDNUMsZUFBTyxTQUFTLEtBQUssRUFBRSxXQUFXLFFBQVEsVUFBVSxZQUFZLFdBQVcsRUFBRSxDQUFDO0FBQUEsTUFDaEYsQ0FBQztBQUdELGVBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxTQUFTLFNBQVMsR0FBRyxLQUFLO0FBQ25ELGNBQU0sWUFBWSxLQUFLLElBQUksVUFBVSxHQUFHLENBQUMsRUFBRSxTQUFTLFlBQVksQ0FBQztBQUNqRSxjQUFNLE9BQU8sS0FBSyxJQUFJLFNBQVM7QUFDL0IsY0FBTSxhQUFhLEtBQUssSUFDckIsT0FBTyxHQUFHLEtBQUssRUFBRSxTQUFTLFNBQVMsQ0FBQyxFQUNwQyxVQUFVLEtBQUssSUFBSSxFQUNuQixTQUFTLE9BQU8sRUFBRSxPQUFPLEVBQ3pCLFdBQVcsS0FBSztBQUVuQixjQUFNLGdCQUFnQixPQUFPLG1CQUFtQixPQUFPLFdBQVcsU0FBUyxDQUFDO0FBQzVFLGNBQU0sWUFBWSxnQkFDZCxNQUNBLEtBQUssa0JBQ0gsTUFDQSxHQUFHLElBQUksQ0FBQztBQUNkLGNBQU0sV0FBVyxLQUFLLElBQ25CLEtBQUssR0FBRyxnQkFBZ0IsS0FBSyxFQUFFLFVBQVUsR0FBRyxXQUFXO0FBQUEsVUFDdEQsWUFBWTtBQUFBLFVBQ1osVUFBVSxHQUFHLEtBQUssT0FBTyxnQkFBZ0IsS0FBSyxNQUFNLEVBQUUsT0FBTyxDQUFDO0FBQUEsVUFDOUQsT0FBTyxnQkFBZ0IsWUFBWTtBQUFBLFVBQ25DLFFBQVE7QUFBQSxVQUNSLGlCQUFpQjtBQUFBLFFBQ25CLENBQUMsRUFDQSxVQUFVLEdBQUc7QUFFaEIsY0FBTSxVQUFVLEtBQUssSUFBSSxJQUFJLEtBQUssTUFBTSxLQUFLLEVBQUUsT0FBTyxDQUFDO0FBQ3ZELGNBQU0sVUFBVSxLQUFLLElBQ2xCLEtBQUssR0FBRyxHQUFHLFNBQVMsT0FBTyxFQUMzQixVQUFVLEdBQUcsRUFDYixlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUM7QUFFekMsa0JBQVUsSUFBSSxDQUFDLE1BQU0sWUFBWSxVQUFVLE9BQU8sQ0FBQztBQUVuRCxjQUFNLFVBQXNCO0FBQUEsVUFDMUIsT0FBTztBQUFBLFVBQ1AsUUFBUTtBQUFBLFVBQ1I7QUFBQSxVQUNBO0FBQUEsVUFDQTtBQUFBLFVBQ0E7QUFBQSxVQUNBO0FBQUEsUUFDRjtBQUNBLGFBQUssZUFBZSxTQUFTLE1BQU07QUFFbkMsZ0JBQVEsR0FBRyxlQUFlLE1BQU07QUFDOUIsY0FBSSxLQUFLLFVBQVUsYUFBYSxLQUFLLE9BQVE7QUFDN0MsY0FBSSxPQUFPLFdBQVcsVUFBVTtBQUM5QixpQkFBSyxXQUFXLE1BQU07QUFDdEI7QUFBQSxVQUNGO0FBQ0EsY0FBSSxPQUFPLFdBQVcsaUJBQWlCLE9BQU8sV0FBVyxjQUFjO0FBQ3JFLGlCQUFLLFdBQVcsUUFBUSxPQUFPO0FBQUEsVUFDakM7QUFBQSxRQUNGLENBQUM7QUFFRCxlQUFPLE1BQU0sS0FBSyxPQUFPO0FBQUEsTUFDM0I7QUFFQSxXQUFLLG9CQUFvQixRQUFRLENBQUM7QUFDbEMsV0FBSyxRQUFRLEtBQUssTUFBTTtBQUFBLElBQzFCO0FBQUEsSUFFUSxlQUFlLE1BQWtCLFFBQXNCLFFBQXFDLFVBQWdCO0FBQ2xILFlBQU0sSUFBSSxLQUFLLE1BQU0sS0FBSyxLQUFLLE9BQU8sT0FBTztBQUM3QyxXQUFLLEtBQUssTUFBTTtBQUVoQixZQUFNLGNBQ0osT0FBTyxPQUFPLG1CQUFtQixPQUFPLE9BQU8sV0FBVyxTQUFTLEtBQUssS0FBSyxLQUFLLENBQUMsS0FBSztBQUUxRixVQUFJLFVBQVUsU0FBUztBQUNyQixhQUFLLEtBQUssVUFBVSxVQUFVLElBQUk7QUFDbEMsYUFBSyxLQUFLLFVBQVUsS0FBSyxVQUFVLENBQUM7QUFDcEMsYUFBSyxLQUFLLFdBQVcsR0FBRyxHQUFHLENBQUM7QUFDNUIsYUFBSyxLQUFLLGFBQWEsR0FBRyxHQUFHLENBQUM7QUFDOUI7QUFBQSxNQUNGO0FBQ0EsVUFBSSxVQUFVLFFBQVE7QUFDcEIsYUFBSyxLQUFLLFVBQVUsU0FBVSxJQUFJO0FBQ2xDLGFBQUssS0FBSyxVQUFVLEtBQUssVUFBVSxDQUFDO0FBQ3BDLGFBQUssS0FBSyxXQUFXLEdBQUcsR0FBRyxDQUFDO0FBQzVCLGFBQUssS0FBSyxhQUFhLEdBQUcsR0FBRyxDQUFDO0FBQzlCO0FBQUEsTUFDRjtBQUVBLFVBQUksS0FBSyxRQUFRO0FBQ2YsYUFBSyxLQUFLLFVBQVUsU0FBVSxJQUFJO0FBQ2xDLGFBQUssS0FBSyxZQUFZLEdBQUcsS0FBSyxLQUFLLE9BQU8sU0FBUyxJQUFJLEtBQUssSUFBSSxJQUFJO0FBQUEsTUFDdEUsV0FBVyxhQUFhO0FBQ3RCLGFBQUssS0FBSyxVQUFVLFNBQVUsSUFBSTtBQUNsQyxhQUFLLEtBQUssVUFBVSxHQUFHLFVBQVUsQ0FBQztBQUNsQyxhQUFLLEtBQUssV0FBVyxHQUFHLEdBQUcsSUFBSSxDQUFDO0FBQ2hDLGFBQUssS0FBSyxhQUFhLEdBQUcsR0FBRyxJQUFJLENBQUM7QUFBQSxNQUNwQyxPQUFPO0FBQ0wsYUFBSyxLQUFLLFVBQVUsU0FBVSxJQUFJO0FBQ2xDLGFBQUssS0FBSyxVQUFVLEdBQUcsVUFBVSxJQUFJO0FBQ3JDLGFBQUssS0FBSyxXQUFXLEdBQUcsR0FBRyxDQUFDO0FBQzVCLGFBQUssS0FBSyxhQUFhLEdBQUcsR0FBRyxDQUFDO0FBQUEsTUFDaEM7QUFBQSxJQUNGO0FBQUEsSUFFUSxXQUFXLFFBQXNCLE1BQXdCO0FBQy9ELFdBQUssU0FBUyxDQUFDLEtBQUs7QUFDcEIsV0FBSyxXQUFXLFdBQVcsS0FBSyxNQUFNO0FBQ3RDLFdBQUssU0FBUyxXQUFXLENBQUMsS0FBSyxNQUFNO0FBQ3JDLFdBQUssZUFBZSxNQUFNLE1BQU07QUFFaEMsVUFBSSxLQUFLLFFBQVE7QUFDZixhQUFLLE9BQU8sWUFBWTtBQUN4QixhQUFLLFdBQVcsU0FBUyxPQUFPLEtBQUssT0FBTyxPQUFPO0FBQ25ELGFBQUssT0FBTyxJQUFJO0FBQUEsVUFDZCxTQUFTLEtBQUs7QUFBQSxVQUNkLE9BQU8sTUFBTyxLQUFLLE9BQU87QUFBQSxVQUMxQixVQUFVO0FBQUEsVUFDVixNQUFNO0FBQUEsUUFDUixDQUFDO0FBQUEsTUFDSCxPQUFPO0FBQ0wsYUFBSyxPQUFPLGFBQWE7QUFBQSxNQUMzQjtBQUdBLFVBQUksT0FBTyxXQUFXLGdCQUFnQixLQUFLLGdCQUFnQixNQUFNLEdBQUc7QUFDbEUsYUFBSyxvQkFBb0IsTUFBTTtBQUFBLE1BQ2pDO0FBQUEsSUFDRjtBQUFBLElBRVEsYUFBYSxRQUFzQixJQUFrQjtBQUMzRCxZQUFNLElBQUksS0FBSztBQUVmLFVBQUksT0FBTyxXQUFXLGVBQWU7QUFDbkMsZUFBTyxTQUFTLE9BQU8sUUFBUTtBQUMvQixZQUFJLE9BQU8sU0FBUyxFQUFFLGFBQWE7QUFDakMsaUJBQU8sUUFBUSxFQUFFO0FBQ2pCLGVBQUssMkJBQTJCLE1BQU07QUFBQSxRQUN4QztBQUFBLE1BQ0YsV0FBVyxPQUFPLFdBQVcsY0FBYztBQUV6QyxlQUFPLFFBQVEsRUFBRTtBQUFBLE1BQ25CLFdBQVcsT0FBTyxXQUFXLFVBQVU7QUFDckMsZUFBTyxZQUFZO0FBRW5CLFlBQUksT0FBTyxZQUFZLEtBQUs7QUFDMUIsZUFBSyxXQUFXLE1BQU07QUFBQSxRQUN4QjtBQUFBLE1BQ0YsV0FBVyxPQUFPLFdBQVcsY0FBYyxPQUFPLFdBQVcsVUFBVTtBQUNyRSxlQUFPLFNBQVMsT0FBTyxRQUFRO0FBQUEsTUFDakM7QUFFQSxXQUFLLG9CQUFvQixRQUFRLEtBQUssT0FBTztBQUFBLElBQy9DO0FBQUEsSUFFUSxvQkFBb0IsUUFBc0IsR0FBaUI7QUFDakUsWUFBTSxJQUFJLEtBQUs7QUFDZixZQUFNLFFBQVEsRUFBRSxNQUFNLE9BQU8sSUFBSTtBQUNqQyxZQUFNLFVBQVUsT0FBTyxXQUFXLFdBQVcsRUFBRSxjQUFjLE9BQU8sRUFBRTtBQUV0RSxhQUFPLFNBQVMsUUFBUSxDQUFDLEdBQUcsTUFBTTtBQUNoQyxjQUFNLEtBQUssT0FBTyxRQUFRLElBQUk7QUFDOUIsY0FBTSxTQUNKLE9BQU8sV0FBVyxXQUNkLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxDQUFDLElBQUksTUFDM0IsT0FBTyxXQUFXLGVBQ2hCLEtBQUssSUFBSSxJQUFJLElBQUksQ0FBQyxJQUFJLE1BQ3RCLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxHQUFHLElBQUk7QUFDckMsVUFBRSxVQUFVLFlBQVksSUFBSSxRQUFRLE1BQU07QUFDMUMsVUFBRSxPQUFPLFlBQVksT0FBTyxXQUFXLFdBQVksSUFBSSxNQUFNLElBQUksUUFBUSxPQUFRLENBQUM7QUFBQSxNQUNwRixDQUFDO0FBRUQsYUFBTyxNQUFNLFFBQVEsQ0FBQyxHQUFHLE1BQU07QUFDN0IsY0FBTSxPQUFPLE9BQU8sU0FBUyxJQUFJLE9BQU87QUFDeEMsY0FBTSxRQUNKLE9BQU8sT0FBTyxtQkFBbUIsT0FBTyxPQUFPLFdBQVcsU0FBUyxDQUFDLEtBQUssQ0FBQyxFQUFFLFNBQ3hFLElBQUksS0FBSyxJQUFJLElBQUksQ0FBQyxJQUFJLE1BQ3RCO0FBQ04sVUFBRSxVQUFVLFlBQVksTUFBTSxRQUFRLElBQUksRUFBRSxPQUFPO0FBQ25ELFVBQUUsVUFBVSxTQUFTLEtBQUs7QUFBQSxNQUM1QixDQUFDO0FBRUQsVUFBSSxPQUFPLGlCQUFpQjtBQUMxQixjQUFNLEtBQUssY0FBQUEsUUFBTyxLQUFLO0FBQUEsVUFDckIsT0FBTyxRQUFRLFVBQVU7QUFBQSxVQUN6QixLQUFLLElBQUksRUFBRSxRQUFRLEtBQUssTUFBTSxFQUFFLE9BQU87QUFBQSxVQUN2QyxFQUFFLFFBQVEsTUFBTSxFQUFFO0FBQUEsUUFDcEI7QUFDQSxjQUFNLEtBQUssS0FBSyxJQUFJLEtBQUssRUFBRSxTQUFTLFFBQVEsTUFBTSxFQUFFLE9BQU87QUFDM0QsZUFBTyxnQkFBZ0IsWUFBWSxJQUFJLEVBQUU7QUFBQSxNQUMzQztBQUFBLElBQ0Y7QUFBQSxJQUVRLGdCQUFnQixRQUErQjtBQUNyRCxZQUFNLFdBQVcsSUFBSSxJQUFJLE9BQU8sT0FBTyxVQUFVO0FBQ2pELGlCQUFXLEtBQUssT0FBTyxPQUFPO0FBQzVCLFlBQUksU0FBUyxJQUFJLEVBQUUsS0FBSyxNQUFNLEVBQUUsUUFBUTtBQUN0QyxpQkFBTztBQUFBLFFBQ1Q7QUFBQSxNQUNGO0FBQ0EsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVRLDJCQUEyQixRQUE0QjtBQUM3RCxZQUFNLFVBQVUsS0FBSyxnQkFBZ0IsTUFBTTtBQUczQyxVQUFJLE9BQU8sT0FBTyxtQkFBbUIsQ0FBQyxTQUFTO0FBQzdDLGVBQU8sU0FBUztBQUNoQixhQUFLLGVBQWUsT0FBTyxNQUFNLFFBQVE7QUFDekMsYUFBSyxJQUFJO0FBQUEsVUFDUDtBQUFBLFVBQ0EsT0FBTyxPQUFPLFlBQVk7QUFBQSxVQUMxQjtBQUFBLFFBQ0Y7QUFDQTtBQUFBLE1BQ0Y7QUFHQSxZQUFNLE9BQU8sS0FBSyxXQUFXLE9BQU8sT0FBTyxRQUFRO0FBQ25ELFdBQUssU0FBUztBQUVkLFVBQUksU0FBUztBQUNYLGFBQUssV0FBVztBQUNoQixhQUFLLG9CQUFvQixNQUFNO0FBQUEsTUFDakMsT0FBTztBQUNMLGFBQUssZ0JBQWdCLE1BQU07QUFBQSxNQUM3QjtBQUFBLElBQ0Y7QUFBQSxJQUVRLG9CQUFvQixRQUE0QjtBQUN0RCxhQUFPLFNBQVM7QUFDaEIsYUFBTyxRQUFRLEtBQUssSUFBSSxPQUFPLFlBQVksS0FBSyxHQUFHO0FBRW5ELFdBQUssU0FBUztBQUNkLFdBQUssWUFBWSxLQUFLLElBQUksS0FBSyxXQUFXLEtBQUssS0FBSztBQUNwRCxZQUFNLGFBQWEsT0FBTyxVQUFVLEtBQUs7QUFDekMsWUFBTSxTQUFTLE1BQU0sS0FBSyxJQUFJLEtBQUssT0FBTyxDQUFDLElBQUk7QUFDL0MsV0FBSyxTQUFTO0FBQ2QsV0FBSyx5QkFBeUI7QUFFOUIsV0FBSyxPQUFPLFlBQVksS0FBSyxLQUFLO0FBQ2xDLFdBQUssZUFBZSxPQUFPLE1BQU0sT0FBUTtBQUN6QyxXQUFLLGlCQUFpQjtBQUd0QixpQkFBVyxLQUFLLE9BQU8sT0FBTztBQUM1QixZQUFJLEVBQUUsT0FBUSxNQUFLLGVBQWUsR0FBRyxRQUFRLE1BQU07QUFBQSxNQUNyRDtBQUdBLFdBQUs7QUFBQSxRQUNILE9BQU8sUUFBUTtBQUFBLFFBQ2YsS0FBSyxPQUFPLE1BQU0sT0FBTyxJQUFJLElBQUksS0FBSyxLQUFLLE9BQU87QUFBQSxRQUNsRCxHQUFHLE9BQU8sT0FBTyxhQUFhLE1BQU0sTUFBTTtBQUFBLFFBQzFDO0FBQUEsTUFDRjtBQUdBLFVBQUksS0FBSyxRQUFRLEtBQUssUUFBUSxhQUFhLEtBQUssWUFBWSxLQUFLLFFBQVEsWUFBWTtBQUNuRixhQUFLLFFBQVEsWUFBWSxLQUFLLElBQUksS0FBSyxRQUFRLFdBQVcsS0FBSyxLQUFLO0FBQ3BFLGFBQUssUUFBUSxhQUFhLEtBQUssSUFBSSxLQUFLLFFBQVEsWUFBWSxLQUFLLFNBQVM7QUFDMUUsYUFBSyxRQUFRLFlBQVksS0FBSyxJQUFJLEtBQUssUUFBUSxXQUFXLEtBQUssV0FBVztBQUMxRSxhQUFLLFFBQVEsZ0JBQWdCO0FBQzdCLG9CQUFZLEtBQUssT0FBTztBQUFBLE1BQzFCO0FBRUEsV0FBSyxRQUFRO0FBR2IsVUFBSSxLQUFLLHlCQUF5QixLQUFLLFlBQVksaUJBQWlCO0FBQ2xFLGFBQUssSUFBSSxVQUFVLFNBQVMsS0FBSyxXQUFXLG1CQUFtQixXQUFXLEdBQUk7QUFDOUUsYUFBSyxTQUFTO0FBQ2QsYUFBSyxRQUFRLEtBQUssSUFBSSxXQUFXLEtBQUssUUFBUSxDQUFDO0FBQy9DLGFBQUssV0FBVyxLQUFLLGNBQWMsQ0FBQztBQUFBLE1BQ3RDO0FBQUEsSUFDRjtBQUFBLElBRVEsZ0JBQWdCLFFBQTRCO0FBQ2xELGFBQU8sU0FBUztBQUNoQixhQUFPLFFBQVE7QUFDZixhQUFPLFdBQVc7QUFDbEIsV0FBSyxRQUFRO0FBQ2IsV0FBSyxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssUUFBUSxDQUFDO0FBRXZDLFdBQUssT0FBTyxRQUFRO0FBQ3BCLFdBQUssZUFBZSxPQUFPLE1BQU0sUUFBUTtBQUN6QyxXQUFLLFFBQVEsS0FBSyxNQUFNLEtBQUssSUFBSztBQUNsQyxXQUFLLGVBQWU7QUFDcEIsV0FBSyxLQUFLLFlBQVksS0FBSyxNQUFNO0FBQy9CLGFBQUssZUFBZTtBQUFBLE1BQ3RCLENBQUM7QUFHRCxZQUFNLFdBQVcsSUFBSSxJQUFJLE9BQU8sT0FBTyxVQUFVO0FBQ2pELGlCQUFXLEtBQUssT0FBTyxPQUFPO0FBQzVCLFlBQUksU0FBUyxJQUFJLEVBQUUsS0FBSyxNQUFNLEVBQUUsUUFBUTtBQUN0QyxlQUFLLGVBQWUsR0FBRyxRQUFRLE9BQU87QUFBQSxRQUN4QztBQUFBLE1BQ0Y7QUFHQSxXQUFLLGtDQUFrQyxNQUFNO0FBQzdDLFdBQUssUUFBUTtBQUViLFVBQUksS0FBSyxTQUFTLEdBQUc7QUFDbkIsYUFBSyxLQUFLLFlBQVksTUFBTSxNQUFNO0FBQ2hDLGNBQUksS0FBSyxVQUFVLGFBQWEsS0FBSyxTQUFTLEdBQUc7QUFDL0MsaUJBQUssZ0JBQWdCO0FBQUEsVUFDdkI7QUFBQSxRQUNGLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRjtBQUFBLElBRVEsa0NBQWtDLFFBQTRCO0FBQ3BFLFlBQU0sSUFBSSxLQUFLO0FBQ2YsWUFBTSxNQUFNLE9BQU8sT0FBTztBQUMxQixZQUFNLElBQUksS0FBSyxJQUFJLFVBQVUsR0FBRyxDQUFDLEVBQUUsU0FBUyxFQUFFO0FBRTlDLFlBQU0sS0FBSyxLQUFLLE1BQU0sY0FBQUEsUUFBTyxLQUFLLE1BQU0sTUFBTSxFQUFFLFNBQVMsS0FBSyxHQUFHLENBQUM7QUFDbEUsWUFBTSxLQUFLLEtBQUssTUFBTSxjQUFBQSxRQUFPLEtBQUssTUFBTSxNQUFNLEVBQUUsU0FBUyxJQUFJLEdBQUcsQ0FBQztBQUVqRSxZQUFNLEtBQUssS0FBSyxJQUFJLFNBQVM7QUFFN0IsU0FBRyxVQUFVLFNBQVUsR0FBRztBQUMxQixTQUFHLGdCQUFnQixDQUFDLEtBQUssSUFBSSxHQUFHLENBQUMsS0FBSyxJQUFJLEdBQUcsSUFBSSxJQUFJLEVBQUU7QUFFdkQsU0FBRyxVQUFVLFVBQVUsQ0FBQztBQUN4QixTQUFHLFVBQVUsR0FBRyxVQUFVLENBQUM7QUFDM0IsU0FBRyxnQkFBZ0IsQ0FBQyxLQUFLLEdBQUcsQ0FBQyxLQUFLLEdBQUcsSUFBSSxJQUFJLEVBQUU7QUFDL0MsU0FBRyxrQkFBa0IsQ0FBQyxLQUFLLEdBQUcsQ0FBQyxLQUFLLEdBQUcsSUFBSSxJQUFJLEVBQUU7QUFFakQsU0FBRyxVQUFVLFVBQVUsQ0FBQztBQUN4QixTQUFHLGFBQWEsS0FBSyxLQUFLLElBQUksR0FBRyxJQUFJLEtBQUssSUFBSSxHQUFHLEdBQUcsS0FBSyxJQUFJLEVBQUU7QUFDL0QsUUFBRSxJQUFJLEVBQUU7QUFHUixZQUFNLFFBQVEsQ0FBQyxLQUFLLElBQUksS0FBSyxFQUFFO0FBQy9CLFVBQUksSUFBSSxnQkFBZ0I7QUFDdEIsY0FBTSxVQUFVLEtBQUssSUFDbEIsT0FBTyxPQUFPLEtBQUssRUFBRSxTQUFTLFNBQVMsQ0FBQyxFQUN4QyxTQUFTLE9BQU8sRUFBRSxPQUFPO0FBQzVCLFVBQUUsSUFBSSxPQUFPO0FBQUEsTUFDZixPQUFPO0FBQ0wsY0FBTSxRQUFRLEtBQUssSUFBSSxPQUFPLE9BQU8sS0FBSyxFQUFFLFNBQVMsS0FBSyxFQUFFLFNBQVMsUUFBUTtBQUM3RSxjQUFNLGVBQWUsR0FBRyxRQUFRO0FBQ2hDLGNBQU0sS0FBSyxLQUFLLElBQ2IsS0FBSyxPQUFPLEtBQUssRUFBRSxTQUFTLElBQUksT0FBTztBQUFBLFVBQ3RDLFVBQVUsR0FBRyxLQUFLLE1BQU0sS0FBSyxFQUFFLE9BQU8sQ0FBQztBQUFBLFFBQ3pDLENBQUMsRUFDQSxVQUFVLEdBQUc7QUFDaEIsVUFBRSxJQUFJLENBQUMsT0FBTyxFQUFFLENBQUM7QUFBQSxNQUNuQjtBQUVBLFlBQU0sUUFBUSxDQUFDLEtBQUssSUFBSSxLQUFLLEVBQUU7QUFDL0IsWUFBTSxRQUFRLEtBQUssS0FBSyxFQUFFO0FBRTFCLFlBQU0sVUFBVSxLQUFLLElBQUksS0FBSyxPQUFPLENBQUMsS0FBSyxJQUFJLEtBQUssRUFBRSxTQUFTLElBQUksVUFBVTtBQUFBLFFBQzNFLFlBQVk7QUFBQSxRQUNaLFVBQVUsR0FBRyxLQUFLLE1BQU0sS0FBSyxFQUFFLE9BQU8sQ0FBQztBQUFBLFFBQ3ZDLE9BQU87QUFBQSxRQUNQLFVBQVUsRUFBRSxPQUFPLE1BQU07QUFBQSxNQUMzQixDQUFDO0FBRUQsWUFBTSxTQUFTLEtBQUssSUFBSSxLQUFLLE9BQU8sQ0FBQyxLQUFLLElBQUksS0FBSyxFQUFFLFNBQVMsSUFBSSxTQUFTO0FBQUEsUUFDekUsWUFBWTtBQUFBLFFBQ1osVUFBVSxHQUFHLEtBQUssTUFBTSxLQUFLLEVBQUUsT0FBTyxDQUFDO0FBQUEsUUFDdkMsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLFFBQ1AsVUFBVSxFQUFFLE9BQU8sTUFBTTtBQUFBLE1BQzNCLENBQUM7QUFHRCxZQUFNLFNBQVMsS0FBSyxJQUNqQixLQUFLLEdBQUcsS0FBSyxJQUFJLEtBQUssRUFBRSxTQUFTLHVDQUF1QztBQUFBLFFBQ3ZFLFlBQVk7QUFBQSxRQUNaLFVBQVUsR0FBRyxLQUFLLE1BQU0sS0FBSyxFQUFFLE9BQU8sQ0FBQztBQUFBLFFBQ3ZDLE9BQU87QUFBQSxRQUNQLGlCQUFpQjtBQUFBLFFBQ2pCLFNBQVMsRUFBRSxNQUFNLElBQUksT0FBTyxJQUFJLEtBQUssR0FBRyxRQUFRLEVBQUU7QUFBQSxNQUNwRCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBRWhCLFlBQU0sTUFBTSxLQUFLLElBQ2QsS0FBSyxHQUFHLEdBQUcsS0FBSyxJQUFJLEtBQUssRUFBRSxFQUMzQixVQUFVLEdBQUcsRUFDYixlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUM7QUFDekMsVUFBSSxHQUFHLGVBQWUsTUFBTTtBQUMxQixZQUFJLE9BQU8sV0FBVyxVQUFVO0FBQzlCLGVBQUssV0FBVyxNQUFNO0FBQUEsUUFDeEI7QUFBQSxNQUNGLENBQUM7QUFFRCxRQUFFLElBQUksQ0FBQyxTQUFTLFFBQVEsUUFBUSxHQUFHLENBQUM7QUFDcEMsUUFBRSxTQUFTLEdBQUc7QUFDZCxXQUFLLE9BQU8sSUFBSTtBQUFBLFFBQ2QsU0FBUztBQUFBLFFBQ1QsT0FBTztBQUFBLFFBQ1AsVUFBVTtBQUFBLFFBQ1YsTUFBTTtBQUFBLE1BQ1IsQ0FBQztBQUVELGFBQU8sa0JBQWtCO0FBQ3pCLGFBQU8sZUFBZTtBQUFBLElBQ3hCO0FBQUEsSUFFUSxXQUFXLFFBQTRCO0FBQzdDLFVBQUksT0FBTyxXQUFXLFNBQVU7QUFDaEMsYUFBTyxTQUFTO0FBQ2hCLGFBQU8sUUFBUTtBQUdmLFlBQU0sV0FBVyxJQUFJLElBQUksT0FBTyxPQUFPLFVBQVU7QUFDakQsaUJBQVcsS0FBSyxPQUFPLE9BQU87QUFDNUIsVUFBRSxTQUFTLFNBQVMsSUFBSSxFQUFFLEtBQUs7QUFDL0IsVUFBRSxXQUFXLFdBQVcsRUFBRSxNQUFNO0FBQ2hDLFVBQUUsU0FBUyxXQUFXLEtBQUs7QUFDM0IsYUFBSyxlQUFlLEdBQUcsUUFBUSxFQUFFLFNBQVMsU0FBUyxRQUFRO0FBQUEsTUFDN0Q7QUFFQSxVQUFJLE9BQU8saUJBQWlCO0FBQzFCLGVBQU8sZ0JBQWdCLFFBQVE7QUFDL0IsZUFBTyxrQkFBa0I7QUFBQSxNQUMzQjtBQUVBLFdBQUssT0FBTyxVQUFVO0FBQ3RCLFdBQUssZUFBZSxPQUFPLE1BQU0sT0FBUTtBQUFBLElBQzNDO0FBQUEsSUFFUSxrQkFBd0I7QUFDOUIsV0FBSyxRQUFRO0FBQ2IsV0FBSyxRQUFRLFlBQVksS0FBSyxJQUFJLEtBQUssUUFBUSxXQUFXLEtBQUssS0FBSztBQUNwRSxXQUFLLFFBQVEsYUFBYSxLQUFLLElBQUksS0FBSyxRQUFRLFlBQVksS0FBSyxTQUFTO0FBQzFFLFdBQUssUUFBUSxZQUFZLEtBQUssSUFBSSxLQUFLLFFBQVEsV0FBVyxLQUFLLFdBQVc7QUFDMUUsa0JBQVksS0FBSyxPQUFPO0FBRXhCLFdBQUssSUFBSSxhQUFhO0FBQUEsUUFDcEIsT0FBTyxLQUFLO0FBQUEsUUFDWixXQUFXLEtBQUssUUFBUTtBQUFBLFFBQ3hCLFdBQVcsS0FBSztBQUFBLFFBQ2hCLE9BQU8sS0FBSztBQUFBLE1BQ2QsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLG9CQUFvQixHQUFXLEdBQVcsTUFBYyxPQUFxQjtBQUNuRixZQUFNLElBQUksS0FBSztBQUNmLFlBQU0sV0FBVyxjQUFBQSxRQUFPLEtBQUssTUFBTSxHQUFHLEtBQUssRUFBRSxRQUFRLEdBQUc7QUFDeEQsWUFBTSxXQUFXLGNBQUFBLFFBQU8sS0FBSyxNQUFNLEdBQUcsSUFBSSxFQUFFLFFBQVEsRUFBRTtBQUN0RCxZQUFNLFFBQVEsS0FBSyxJQUNoQixLQUFLLFVBQVUsVUFBVSxNQUFNO0FBQUEsUUFDOUIsWUFBWTtBQUFBLFFBQ1osVUFBVSxHQUFHLEtBQUssTUFBTSxLQUFLLEVBQUUsT0FBTyxDQUFDO0FBQUEsUUFDdkMsT0FBTztBQUFBLFFBQ1AsaUJBQWlCLElBQUksTUFBTSxTQUFTLEVBQUUsRUFBRSxTQUFTLEdBQUcsR0FBRyxDQUFDO0FBQUEsUUFDeEQsUUFBUTtBQUFBLFFBQ1IsaUJBQWlCO0FBQUEsUUFDakIsU0FBUyxFQUFFLE1BQU0sSUFBSSxPQUFPLElBQUksS0FBSyxHQUFHLFFBQVEsRUFBRTtBQUFBLE1BQ3BELENBQUMsRUFDQSxVQUFVLEdBQUcsRUFDYixTQUFTLEVBQUU7QUFFZCxXQUFLLE9BQU8sSUFBSTtBQUFBLFFBQ2QsU0FBUztBQUFBLFFBQ1QsR0FBRyxXQUFXLEtBQUssRUFBRTtBQUFBLFFBQ3JCLE9BQU87QUFBQSxRQUNQLFVBQVU7QUFBQSxRQUNWLE1BQU07QUFBQSxRQUNOLFlBQVksTUFBTSxNQUFNLFFBQVE7QUFBQSxNQUNsQyxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsZUFBZSxNQUFhLE9BQXFCO0FBQ3ZELFlBQU0sT0FBTyxLQUFLLGVBQWUsSUFBSTtBQUNyQyxVQUFJLENBQUMsS0FBTTtBQUNYLFdBQUssYUFBYSxPQUFPLEdBQUc7QUFDNUIsV0FBSyxTQUFTLEdBQUc7QUFDakIsV0FBSyxPQUFPLElBQUk7QUFBQSxRQUNkLFNBQVM7QUFBQSxRQUNULE9BQU87QUFBQSxRQUNQLE9BQU87QUFBQSxRQUNQLFVBQVU7QUFBQSxRQUNWLE1BQU07QUFBQSxRQUNOLFNBQVMsTUFBTSxLQUFLLFNBQVMsR0FBRztBQUFBLE1BQ2xDLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxtQkFBeUI7QUFDL0IsV0FBSyxlQUFlO0FBQ3BCLFlBQU0sU0FBUyxLQUFLLGNBQWM7QUFDbEMsV0FBSyxPQUFPLElBQUk7QUFBQSxRQUNkLFNBQVMsS0FBSztBQUFBLFFBQ2QsR0FBRyxTQUFTLEtBQUssS0FBSyxPQUFPO0FBQUEsUUFDN0IsVUFBVTtBQUFBLFFBQ1YsTUFBTTtBQUFBLFFBQ04sTUFBTTtBQUFBLFFBQ04sWUFBWSxNQUFNO0FBQ2hCLGVBQUssZUFBZTtBQUFBLFFBQ3RCO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsMkJBQXFEO0FBQzNELFlBQU0sYUFBYSxLQUFLLFFBQVE7QUFBQSxRQUM5QixDQUFDLE1BQU0sRUFBRSxXQUFXLGlCQUFpQixFQUFFLFdBQVc7QUFBQSxNQUNwRDtBQUNBLGlCQUFXLEtBQUssQ0FBQyxHQUFHLE1BQU0sRUFBRSxRQUFRLEVBQUUsS0FBSztBQUMzQyxhQUFPLFdBQVcsQ0FBQztBQUFBLElBQ3JCO0FBQUEsSUFFUSxjQUFjLFFBQTRCO0FBQ2hELGlCQUFXLEtBQUssT0FBTyxTQUFVLEdBQUUsVUFBVSxRQUFRO0FBQ3JELGlCQUFXLEtBQUssT0FBTyxNQUFPLEdBQUUsVUFBVSxRQUFRO0FBQ2xELFVBQUksT0FBTyxnQkFBaUIsUUFBTyxnQkFBZ0IsUUFBUTtBQUFBLElBQzdEO0FBQUEsSUFFUSxvQkFBMEI7QUFDaEMsaUJBQVcsS0FBSyxLQUFLLFNBQVM7QUFDNUIsYUFBSyxjQUFjLENBQUM7QUFBQSxNQUN0QjtBQUNBLFdBQUssVUFBVSxDQUFDO0FBQUEsSUFDbEI7QUFBQSxJQUVRLFVBQWdCO0FBQ3RCLFdBQUssSUFBSSxVQUFVO0FBQUEsUUFDakIsT0FBTyxLQUFLO0FBQUEsUUFDWixPQUFPLEtBQUs7QUFBQSxRQUNaLE9BQU8sS0FBSztBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsWUFBWSxLQUFLLFlBQVk7QUFBQSxRQUM3QixTQUFTLEtBQUs7QUFBQSxRQUNkLFFBQVEsS0FBSyxZQUFZO0FBQUEsTUFDM0IsQ0FBQztBQUFBLElBQ0g7QUFBQSxFQUNGOzs7QUlsakNBLFdBQVMsUUFBUSxHQUFtQjtBQUNsQyxXQUFPLE9BQU8sU0FBUyxDQUFDLElBQUksS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEdBQUcsQ0FBQyxDQUFDLElBQUk7QUFBQSxFQUM1RDtBQUVBLGlCQUFlLGNBQWMsS0FBc0M7QUFDakUsVUFBTSxNQUFNLE1BQU0sVUFBMEIsS0FBSyxJQUFJO0FBQ3JELFdBQU8sT0FBTyxRQUFRLFlBQVksTUFBTTtBQUFBLEVBQzFDO0FBRUEsV0FBUyxlQUFlLEtBQWEsT0FBc0I7QUFDekQsU0FBSyxVQUFVLEtBQUssS0FBSztBQUFBLEVBQzNCO0FBR08sV0FBUyxZQUFZLFVBQXdCLENBQUMsR0FBaUI7QUFDcEUsUUFBSSxZQUFZLFFBQVEsUUFBUSxhQUFhLEdBQUc7QUFDaEQsUUFBSSxZQUFZLFFBQVEsUUFBUSxhQUFhLEdBQUc7QUFDaEQsUUFBSSxRQUFRLFFBQVEsUUFBUSxTQUFTLEtBQUs7QUFDMUMsVUFBTSxpQkFBaUIsUUFBUTtBQUMvQixVQUFNLHFCQUFxQixLQUFLLElBQUksR0FBRyxRQUFRLHNCQUFzQixFQUFFO0FBQ3ZFLFVBQU0sTUFBTSxRQUFRLFFBQVEsTUFBTSxZQUFZLElBQUk7QUFFbEQsUUFBSSxNQUEyQjtBQUMvQixRQUFJLGFBQThCO0FBQ2xDLFFBQUksVUFBMkI7QUFDL0IsUUFBSSxVQUEyQjtBQUMvQixRQUFJLFdBQVc7QUFDZixRQUFJLG9CQUFvQjtBQUV4QixVQUFNLFdBQVcsb0JBQUksSUFBeUI7QUFDOUMsVUFBTSxVQUFVLG9CQUFJLElBQXlCO0FBQzdDLFVBQU0sZUFBZSxvQkFBSSxJQUEyQjtBQUNwRCxVQUFNLGlCQUFpQixvQkFBSSxJQUFZO0FBQ3ZDLFVBQU0saUJBQWlCLG9CQUFJLElBQXlDO0FBQ3BFLFVBQU0sWUFBWSxvQkFBSSxJQUFvQjtBQUUxQyxRQUFJLGFBSU87QUFDWCxRQUFJLGFBQXlEO0FBQzdELFFBQUksZ0JBQStCO0FBQ25DLFFBQUksZ0JBQWdCO0FBRXBCLFFBQUksZ0JBQWdCO0FBQ2xCLFdBQUssY0FBYyxjQUFjLEVBQUUsS0FBSyxDQUFDLFVBQVU7QUFDakQsWUFBSSxDQUFDLFlBQVksQ0FBQyxxQkFBcUIsVUFBVSxNQUFNO0FBQ3JELGtCQUFRO0FBQ1Isb0JBQVU7QUFBQSxRQUNaO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUVBLGFBQVMsWUFBa0I7QUFDekIsVUFBSSxXQUFZLFlBQVcsS0FBSyxRQUFRLFFBQVEsSUFBSTtBQUNwRCxVQUFJLFFBQVMsU0FBUSxLQUFLLFFBQVE7QUFDbEMsVUFBSSxRQUFTLFNBQVEsS0FBSyxRQUFRO0FBQUEsSUFDcEM7QUFFQSxhQUFTLGdCQUFxQztBQUM1QyxVQUFJLFNBQVUsUUFBTztBQUNyQixVQUFJLElBQUssUUFBTztBQUNoQixZQUFNLE9BQ0osUUFBUSxrQkFDUCxNQUFNO0FBQ0wsY0FBTSxXQUNKLFdBQVcsZ0JBQ1YsV0FDRTtBQUNMLFlBQUksQ0FBQyxTQUFVLE9BQU0sSUFBSSxNQUFNLDBCQUEwQjtBQUN6RCxlQUFPLElBQUksU0FBUztBQUFBLE1BQ3RCO0FBQ0YsVUFBSTtBQUNGLGNBQU0sS0FBSztBQUNYLHFCQUFhLElBQUksV0FBVztBQUM1QixrQkFBVSxJQUFJLFdBQVc7QUFDekIsa0JBQVUsSUFBSSxXQUFXO0FBQ3pCLGdCQUFRLFFBQVEsVUFBVTtBQUMxQixnQkFBUSxRQUFRLFVBQVU7QUFDMUIsbUJBQVcsUUFBUSxJQUFJLFdBQVc7QUFDbEMsa0JBQVU7QUFDVixlQUFPO0FBQUEsTUFDVCxRQUFRO0FBQ04sY0FBTTtBQUNOLGVBQU87QUFBQSxNQUNUO0FBQUEsSUFDRjtBQUVBLG1CQUFlLFdBQVcsS0FBZ0Q7QUFDeEUsVUFBSTtBQUVGLGNBQU0sTUFBTSxNQUFNLE1BQU0sT0FBTyxHQUFHLENBQUM7QUFDbkMsWUFBSSxDQUFDLElBQUksR0FBSSxRQUFPO0FBQ3BCLGVBQU8sTUFBTSxJQUFJLFlBQVk7QUFBQSxNQUMvQixRQUFRO0FBQ04sZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBRUEsbUJBQWUsY0FBYyxVQUErQztBQUMxRSxVQUFJLFNBQVUsUUFBTztBQUNyQixZQUFNLFNBQVMsUUFBUSxJQUFJLFFBQVE7QUFDbkMsVUFBSSxPQUFRLFFBQU87QUFDbkIsWUFBTSxXQUFXLGVBQWUsSUFBSSxRQUFRO0FBQzVDLFVBQUksU0FBVSxRQUFPO0FBRXJCLFlBQU0sUUFBUSxZQUFZO0FBQ3hCLFlBQUk7QUFDRixnQkFBTSxjQUFjLGFBQWEsSUFBSSxRQUFRO0FBQzdDLGNBQUksYUFBYTtBQUNmLGtCQUFNO0FBQ04sZ0JBQUksU0FBVSxRQUFPO0FBQ3JCLGtCQUFNLFlBQVksUUFBUSxJQUFJLFFBQVE7QUFDdEMsZ0JBQUksVUFBVyxRQUFPO0FBQUEsVUFDeEI7QUFDQSxnQkFBTSxXQUFXLGNBQWM7QUFDL0IsY0FBSSxDQUFDLFNBQVUsUUFBTztBQUN0QixjQUFJLFFBQVEsU0FBUyxJQUFJLFFBQVE7QUFDakMsY0FBSSxDQUFDLE9BQU87QUFDVixnQkFBSSxlQUFlLElBQUksUUFBUSxFQUFHLFFBQU87QUFDekMsa0JBQU0sVUFBVSxNQUFNLFdBQVcsUUFBUTtBQUN6QyxnQkFBSSxDQUFDLFdBQVcsU0FBVSxRQUFPO0FBQ2pDLG9CQUFRO0FBQUEsVUFDVjtBQUVBLGdCQUFNLE1BQU0sTUFBTSxTQUFTLGdCQUFnQixNQUFNLE1BQU0sQ0FBQyxDQUFDO0FBQ3pELGNBQUksU0FBVSxRQUFPO0FBQ3JCLG1CQUFTLE9BQU8sUUFBUTtBQUN4QixrQkFBUSxJQUFJLFVBQVUsR0FBRztBQUN6QixpQkFBTztBQUFBLFFBQ1QsUUFBUTtBQUNOLG1CQUFTLE9BQU8sUUFBUTtBQUN4QixpQkFBTztBQUFBLFFBQ1QsVUFBRTtBQUNBLHlCQUFlLE9BQU8sUUFBUTtBQUFBLFFBQ2hDO0FBQUEsTUFDRixHQUFHO0FBQ0gscUJBQWUsSUFBSSxVQUFVLElBQUk7QUFDakMsYUFBTztBQUFBLElBQ1Q7QUFFQSxhQUFTLFFBQVEsU0FBUyxHQUFTO0FBQ2pDO0FBQ0EsbUJBQWE7QUFDYixzQkFBZ0I7QUFDaEIsVUFBSSxDQUFDLFdBQVk7QUFDakIsWUFBTSxTQUFTO0FBQ2YsbUJBQWE7QUFDYixVQUFJO0FBQ0YsWUFBSSxTQUFTLEtBQUssT0FBTyxPQUFPLEtBQUssS0FBSyx5QkFBeUI7QUFDakUsZ0JBQU0sSUFBSSxJQUFJO0FBQ2QsaUJBQU8sS0FBSyxLQUFLLHdCQUF3QixDQUFDO0FBQzFDLGlCQUFPLEtBQUssS0FBSyxpQkFBaUIsT0FBTyxLQUFLLEtBQUssT0FBTyxDQUFDO0FBQzNELGlCQUFPLEtBQUssS0FBSyx3QkFBd0IsR0FBRyxJQUFJLFNBQVMsR0FBSTtBQUM3RCxpQkFBTyxPQUFPLEtBQUssSUFBSSxTQUFTLEdBQUk7QUFBQSxRQUN0QyxPQUFPO0FBQ0wsaUJBQU8sT0FBTyxLQUFLO0FBQUEsUUFDckI7QUFBQSxNQUNGLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUVBLGFBQVMsWUFBWSxLQUFhLE1BQXNCLEtBQW1CO0FBQ3pFLHNCQUFnQjtBQUNoQixXQUFLLGNBQWMsR0FBRyxFQUFFLEtBQUssQ0FBQyxXQUFXO0FBQ3ZDLFlBQUksUUFBUSxpQkFBaUIsa0JBQWtCLEtBQUs7QUFDbEQsMEJBQWdCO0FBQUEsUUFDbEI7QUFDQSxZQUFJLFlBQVksUUFBUSxpQkFBaUIsQ0FBQyxVQUFVLENBQUMsT0FBTyxDQUFDLFNBQVM7QUFDcEU7QUFBQSxRQUNGO0FBQ0EsWUFBSSxJQUFJLFVBQVUsYUFBYTtBQUM3Qix1QkFBYSxFQUFDLEtBQUssS0FBSTtBQUN2QjtBQUFBLFFBQ0Y7QUFDQSxjQUFNLFNBQVMsSUFBSSxtQkFBbUI7QUFDdEMsY0FBTSxPQUFPLElBQUksV0FBVztBQUM1QixjQUFNLFlBQVksUUFBUSxLQUFLLFVBQVUsQ0FBQztBQUMxQyxlQUFPLFNBQVM7QUFDaEIsZUFBTyxPQUFPLEtBQUssUUFBUTtBQUMzQixlQUFPLFFBQVEsSUFBSTtBQUNuQixhQUFLLFFBQVEsT0FBTztBQUNwQixjQUFNLFNBQVMsS0FBSyxJQUFJLEdBQUcsS0FBSyxVQUFVLENBQUM7QUFDM0MsWUFBSSxTQUFTLEtBQUssS0FBSyxLQUFLLHlCQUF5QjtBQUNuRCxnQkFBTSxJQUFJLElBQUk7QUFDZCxlQUFLLEtBQUssaUJBQWlCLEdBQUcsQ0FBQztBQUMvQixlQUFLLEtBQUssd0JBQXdCLFdBQVcsSUFBSSxTQUFTLEdBQUk7QUFBQSxRQUNoRSxPQUFPO0FBQ0wsZUFBSyxLQUFLLFFBQVE7QUFBQSxRQUNwQjtBQUNBLGVBQU8sVUFBVSxNQUFNO0FBQ3JCLGNBQUksWUFBWSxXQUFXLFFBQVE7QUFDakMseUJBQWE7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUNBLGVBQU8sTUFBTTtBQUNiLHFCQUFhLEVBQUMsS0FBSyxRQUFRLEtBQUk7QUFBQSxNQUNqQyxDQUFDO0FBQUEsSUFDSDtBQUVBLGFBQVMsUUFBUSxVQUFrQixPQUF1QixDQUFDLEdBQVM7QUFDbEUsVUFBSSxTQUFVO0FBQ2QsVUFBSSxZQUFZLFFBQVEsWUFBWSxrQkFBa0IsU0FBVTtBQUNoRSxjQUFRLEtBQUssVUFBVSxDQUFDO0FBQ3hCLFlBQU0sTUFBTSxFQUFFO0FBQ2QsWUFBTSxXQUFXLGNBQWM7QUFDL0IsVUFBSSxDQUFDLFlBQVksU0FBUyxVQUFVLGFBQWE7QUFDL0MscUJBQWEsRUFBQyxLQUFLLFVBQVUsS0FBSTtBQUNqQztBQUFBLE1BQ0Y7QUFDQSxrQkFBWSxVQUFVLE1BQU0sR0FBRztBQUFBLElBQ2pDO0FBRUEsbUJBQWUsU0FBd0I7QUFDckMsVUFBSSxTQUFVO0FBQ2QsWUFBTSxXQUFXLGNBQWM7QUFDL0IsVUFBSSxDQUFDLFNBQVU7QUFDZixVQUFJLFNBQVMsVUFBVSxhQUFhO0FBQ2xDLFlBQUk7QUFDRixnQkFBTSxTQUFTLE9BQU87QUFBQSxRQUN4QixRQUFRO0FBQ047QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUNBLFVBQUksU0FBUyxVQUFVLFdBQVc7QUFDaEMsY0FBTSxNQUFNO0FBQ1osWUFBSSxjQUFjLENBQUMsVUFBVTtBQUMzQixnQkFBTSxFQUFDLEtBQUssS0FBSSxJQUFJO0FBQ3BCLHVCQUFhO0FBQ2Isc0JBQVksS0FBSyxNQUFNLGFBQWE7QUFBQSxRQUN0QztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBRUEsVUFBTSxRQUFRLElBQUksZ0JBQWdCO0FBQ2xDLFVBQU0sTUFBTyxXQUFpQztBQUM5QyxRQUFJLEtBQUssa0JBQWtCO0FBQ3pCLFlBQU0sWUFBWSxNQUFNO0FBQ3RCLGFBQUssT0FBTztBQUFBLE1BQ2Q7QUFDQSxVQUFJLGlCQUFpQixlQUFlLFdBQVcsRUFBQyxRQUFRLE1BQU0sT0FBTSxDQUFDO0FBQ3JFLFVBQUksaUJBQWlCLFdBQVcsV0FBVyxFQUFDLFFBQVEsTUFBTSxPQUFNLENBQUM7QUFBQSxJQUNuRTtBQUVBLFdBQU87QUFBQSxNQUNMLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBO0FBQUEsTUFDQSxNQUFNLEtBQUssUUFBUTtBQUNqQixZQUFJLFNBQVUsUUFBTyxFQUFDLFFBQVEsQ0FBQyxHQUFHLFFBQVEsT0FBTyxLQUFLLE1BQU0sRUFBQztBQUM3RCxjQUFNLFNBQW1CLENBQUM7QUFDMUIsY0FBTSxTQUFtQixDQUFDO0FBQzFCLGNBQU0sUUFBUTtBQUFBLFVBQ1osT0FBTyxRQUFRLE1BQU0sRUFBRSxJQUFJLENBQUMsQ0FBQyxLQUFLLEdBQUcsTUFBTTtBQUN6QywyQkFBZSxJQUFJLEdBQUc7QUFDdEIsa0JBQU0sUUFBUSxZQUFZO0FBQ3hCLG9CQUFNLFFBQVEsTUFBTSxXQUFXLEdBQUc7QUFDbEMsa0JBQUksQ0FBQyxTQUFTLFVBQVU7QUFDdEIsdUJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxjQUNGO0FBQ0Esa0JBQUksS0FBSztBQUNQLG9CQUFJO0FBQ0Ysd0JBQU0sTUFBTSxNQUFNLElBQUksZ0JBQWdCLE1BQU0sTUFBTSxDQUFDLENBQUM7QUFDcEQsc0JBQUksVUFBVTtBQUNaLDJCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsa0JBQ0Y7QUFDQSwwQkFBUSxJQUFJLEtBQUssR0FBRztBQUNwQix5QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGdCQUNGLFFBQVE7QUFDTix5QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGdCQUNGO0FBQUEsY0FDRjtBQUNBLHVCQUFTLElBQUksS0FBSyxLQUFLO0FBQ3ZCLHFCQUFPLEtBQUssR0FBRztBQUFBLFlBQ2pCLEdBQUc7QUFDSCxrQkFBTSxVQUFVLEtBQUssUUFBUSxNQUFNO0FBQ2pDLGtCQUFJLGFBQWEsSUFBSSxHQUFHLE1BQU0sU0FBUztBQUNyQyw2QkFBYSxPQUFPLEdBQUc7QUFBQSxjQUN6QjtBQUFBLFlBQ0YsQ0FBQztBQUNELHlCQUFhLElBQUksS0FBSyxPQUFPO0FBQzdCLG1CQUFPO0FBQUEsVUFDVCxDQUFDO0FBQUEsUUFDSDtBQUNBLGVBQU8sRUFBQyxRQUFRLE9BQU07QUFBQSxNQUN4QjtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQSxRQUFRLFVBQVUsT0FBTyxDQUFDLEdBQUc7QUFDM0IsWUFBSSxZQUFZLE1BQU87QUFDdkIsY0FBTSxXQUFXLGNBQWM7QUFDL0IsWUFBSSxDQUFDLFlBQVksU0FBUyxVQUFVLGVBQWUsQ0FBQyxRQUFTO0FBQzdELGNBQU0sU0FBUyxLQUFLLFlBQVk7QUFDaEMsY0FBTSxJQUFJLElBQUk7QUFDZCxjQUFNLE9BQU8sVUFBVSxJQUFJLFFBQVE7QUFDbkMsWUFBSSxTQUFTLEtBQUssU0FBUyxVQUFhLElBQUksT0FBTyxPQUFRO0FBQzNELGtCQUFVLElBQUksVUFBVSxDQUFDO0FBRXpCLGFBQUssY0FBYyxRQUFRLEVBQUUsS0FBSyxDQUFDLFdBQVc7QUFDNUMsY0FBSSxZQUFZLFNBQVMsQ0FBQyxVQUFVLENBQUMsT0FBTyxDQUFDLFFBQVM7QUFDdEQsZ0JBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxnQkFBTSxPQUFPLElBQUksV0FBVztBQUM1QixpQkFBTyxTQUFTO0FBQ2hCLGdCQUFNLFdBQVcsS0FBSyxRQUFRO0FBQzlCLGdCQUFNLFNBQVMsS0FBSyxVQUFVO0FBQzlCLGNBQUksT0FBTyxjQUFjO0FBQ3ZCLG1CQUFPLGFBQWEsUUFDbEIsU0FBUyxJQUNMLEtBQUssSUFBSSxNQUFNLFlBQVksS0FBSyxPQUFPLElBQUksSUFBSSxLQUFLLE1BQU0sSUFDMUQ7QUFBQSxVQUNSO0FBQ0EsZUFBSyxLQUFLLFFBQVEsUUFBUSxLQUFLLFVBQVUsQ0FBQztBQUMxQyxpQkFBTyxRQUFRLElBQUk7QUFDbkIsZUFBSyxRQUFRLE9BQU87QUFDcEIsaUJBQU8sTUFBTTtBQUFBLFFBQ2YsQ0FBQztBQUFBLE1BQ0g7QUFBQSxNQUNBLFNBQVMsTUFBTTtBQUNiLDRCQUFvQjtBQUNwQixnQkFBUSxRQUFRLElBQUk7QUFDcEIsa0JBQVU7QUFDVixZQUFJLGVBQWdCLGdCQUFlLGdCQUFnQixLQUFLO0FBQUEsTUFDMUQ7QUFBQSxNQUNBLGFBQWE7QUFDWCw0QkFBb0I7QUFDcEIsZ0JBQVEsQ0FBQztBQUNULGtCQUFVO0FBQ1YsWUFBSSxlQUFnQixnQkFBZSxnQkFBZ0IsS0FBSztBQUN4RCxlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsU0FBUyxNQUFNO0FBQUEsTUFDZixhQUFhLFFBQVE7QUFDbkIsb0JBQVksUUFBUSxNQUFNO0FBQzFCLGtCQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsYUFBYSxRQUFRO0FBQ25CLG9CQUFZLFFBQVEsTUFBTTtBQUMxQixrQkFBVTtBQUFBLE1BQ1o7QUFBQSxNQUNBLFVBQVU7QUFDUixtQkFBVztBQUNYLGdCQUFRO0FBQ1IsY0FBTSxNQUFNO0FBQ1osY0FBTSxVQUFVO0FBQ2hCLGNBQU07QUFDTixxQkFBYTtBQUNiLGtCQUFVO0FBQ1Ysa0JBQVU7QUFDVixhQUFLLFNBQVMsUUFBUSxFQUFFLE1BQU0sTUFBTTtBQUFBLFFBQUMsQ0FBQztBQUFBLE1BQ3hDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBQzFiTyxNQUFNLFlBQU4sTUFBZ0I7QUFBQSxJQUNiO0FBQUEsSUFDQSxTQUFTO0FBQUEsSUFDVCxhQUFhO0FBQUEsSUFFckIsY0FBYztBQUNaLFdBQUssTUFBTSxZQUFZO0FBQUEsUUFDckIsV0FBVztBQUFBLFFBQ1gsV0FBVztBQUFBLFFBQ1gsZ0JBQWdCO0FBQUEsUUFDaEIsb0JBQW9CO0FBQUEsTUFDdEIsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVBLE1BQU0sVUFBeUI7QUFDN0IsVUFBSSxLQUFLLE9BQVE7QUFDakIsV0FBSyxTQUFTO0FBQ2QsWUFBTSxLQUFLLElBQUksS0FBSztBQUFBLFFBQ2xCLEtBQUs7QUFBQSxRQUNMLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLFNBQVM7QUFBQSxRQUNULEtBQUs7QUFBQSxRQUNMLE9BQU87QUFBQSxRQUNQLE1BQU07QUFBQSxRQUNOLE9BQU87QUFBQSxNQUNULENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFQSxvQkFBMEI7QUFDeEIsV0FBSyxJQUFJLE9BQU87QUFDaEIsVUFBSSxDQUFDLEtBQUssWUFBWTtBQUNwQixhQUFLLGFBQWE7QUFDbEIsYUFBSyxJQUFJLFFBQVEsT0FBTyxFQUFFLE1BQU0sTUFBTSxRQUFRLE1BQU0sUUFBUSxJQUFJLENBQUM7QUFBQSxNQUNuRTtBQUFBLElBQ0Y7QUFBQSxJQUVBLGFBQXNCO0FBQ3BCLFdBQUssSUFBSSxPQUFPO0FBQ2hCLFdBQUssSUFBSSxXQUFXO0FBQ3BCLGFBQU8sS0FBSyxJQUFJLFFBQVE7QUFBQSxJQUMxQjtBQUFBLElBRUEsVUFBbUI7QUFDakIsYUFBTyxLQUFLLElBQUksUUFBUTtBQUFBLElBQzFCO0FBQUEsSUFFQSxjQUFvQjtBQUNsQixXQUFLLElBQUksUUFBUSxZQUFZLEVBQUUsUUFBUSxLQUFLLFFBQVEsS0FBSyxDQUFDO0FBQUEsSUFDNUQ7QUFBQSxJQUVBLGVBQXFCO0FBQ25CLFdBQUssSUFBSSxRQUFRLGFBQWEsRUFBRSxRQUFRLE1BQU0sUUFBUSxLQUFLLENBQUM7QUFBQSxJQUM5RDtBQUFBLElBRUEsWUFBWSxRQUFRLEdBQVM7QUFDM0IsWUFBTSxPQUFPLEtBQUssSUFBSSxNQUFNLEtBQUssUUFBUSxLQUFLLEtBQUs7QUFDbkQsV0FBSyxJQUFJLFFBQVEsV0FBVyxFQUFFLFFBQVEsS0FBSyxLQUFLLENBQUM7QUFBQSxJQUNuRDtBQUFBLElBRUEsVUFBZ0I7QUFDZCxXQUFLLElBQUksUUFBUSxPQUFPLEVBQUUsUUFBUSxLQUFLLENBQUM7QUFBQSxJQUMxQztBQUFBLElBRUEsWUFBa0I7QUFDaEIsV0FBSyxJQUFJLFFBQVEsU0FBUyxFQUFFLFFBQVEsS0FBSyxDQUFDO0FBQUEsSUFDNUM7QUFBQSxJQUVBLFdBQWlCO0FBQ2YsV0FBSyxJQUFJLFFBQVEsUUFBUSxFQUFFLFFBQVEsSUFBSSxDQUFDO0FBQUEsSUFDMUM7QUFBQSxJQUVBLFlBQWtCO0FBQ2hCLFdBQUssSUFBSSxRQUFRLFNBQVMsRUFBRSxRQUFRLEtBQUssQ0FBQztBQUFBLElBQzVDO0FBQUEsRUFDRjs7O0FDbkVPLE1BQU0sZ0JBQU4sTUFBb0I7QUFBQSxJQUNqQjtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0EsYUFBNEI7QUFBQSxJQUM1QjtBQUFBLElBRVIsWUFBWSxXQUF5QjtBQUNuQyxXQUFLLFNBQVMsU0FBUyxlQUFlLFNBQVM7QUFDL0MsV0FBSyxZQUFZLFNBQVMsZUFBZSxZQUFZO0FBQ3JELFdBQUssVUFBVSxTQUFTLGVBQWUsV0FBVztBQUNsRCxXQUFLLFVBQVUsU0FBUyxlQUFlLFdBQVc7QUFDbEQsV0FBSyxlQUFlLFNBQVMsZUFBZSxpQkFBaUI7QUFDN0QsV0FBSyxpQkFBaUIsU0FBUyxlQUFlLG1CQUFtQjtBQUNqRSxXQUFLLGlCQUFpQixTQUFTLGVBQWUsbUJBQW1CO0FBQ2pFLFdBQUssV0FBVyxTQUFTLGVBQWUsWUFBWTtBQUNwRCxXQUFLLGFBQWEsU0FBUyxlQUFlLFdBQVc7QUFDckQsV0FBSyxZQUFZLFNBQVMsZUFBZSxVQUFVO0FBQ25ELFdBQUssVUFBVSxTQUFTLGVBQWUsY0FBYztBQUNyRCxXQUFLLGVBQWUsU0FBUyxlQUFlLGVBQWU7QUFDM0QsV0FBSyxjQUFjLFNBQVMsZUFBZSxZQUFZO0FBQ3ZELFdBQUssa0JBQWtCLFNBQVMsZUFBZSxrQkFBa0I7QUFDakUsV0FBSyxZQUFZLFNBQVMsZUFBZSxVQUFVO0FBQ25ELFdBQUssV0FBVyxTQUFTLGVBQWUsU0FBUztBQUNqRCxXQUFLLGFBQWEsU0FBUyxlQUFlLFdBQVc7QUFDckQsV0FBSyxhQUFhLFNBQVMsZUFBZSxXQUFXO0FBQ3JELFdBQUssVUFBVSxTQUFTLGVBQWUsVUFBVTtBQUNqRCxXQUFLLFdBQVcsU0FBUyxlQUFlLFdBQVc7QUFDbkQsV0FBSyxhQUFhLFNBQVMsZUFBZSxhQUFhO0FBQ3ZELFdBQUssUUFBUSxTQUFTLGVBQWUsUUFBUTtBQUU3QyxXQUFLLGtCQUNILE9BQU8sV0FBVyxlQUNsQixPQUFPLGFBQWEsbUJBQW1CLEVBQUUsWUFBWTtBQUV2RCxXQUFLLFNBQVMsaUJBQWlCLFNBQVMsTUFBTSxVQUFVLFFBQVEsQ0FBQztBQUNqRSxXQUFLLFdBQVcsaUJBQWlCLFNBQVMsTUFBTSxVQUFVLFVBQVUsQ0FBQztBQUNyRSxXQUFLLE1BQU0saUJBQWlCLFNBQVMsTUFBTSxVQUFVLFFBQVEsQ0FBQztBQUM5RCxXQUFLLFFBQVEsaUJBQWlCLFNBQVMsTUFBTTtBQUMzQyxjQUFNLFFBQVEsVUFBVSxhQUFhO0FBQ3JDLGFBQUssU0FBUyxLQUFLO0FBQUEsTUFDckIsQ0FBQztBQUdELFdBQUssYUFBYSxpQkFBaUIsZUFBZSxDQUFDLE1BQU07QUFDdkQsWUFBSSxFQUFFLFdBQVcsS0FBSyxjQUFjO0FBQ2xDLG9CQUFVLFFBQVE7QUFBQSxRQUNwQjtBQUFBLE1BQ0YsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVBLFNBQVMsT0FBc0I7QUFDN0IsV0FBSyxRQUFRLGNBQWMsUUFBUSxVQUFVO0FBQUEsSUFDL0M7QUFBQSxJQUVBLFNBQVMsT0FBd0I7QUFDL0IsV0FBSyxhQUFhLFVBQVUsT0FBTyxXQUFXLFVBQVUsT0FBTztBQUMvRCxXQUFLLGdCQUFnQixVQUFVLE9BQU8sV0FBVyxVQUFVLFVBQVU7QUFDckUsV0FBSyxPQUFPLFVBQVUsT0FBTyxXQUFXLFVBQVUsU0FBUztBQUMzRCxXQUFLLFVBQVUsVUFBVSxPQUFPLFdBQVcsVUFBVSxTQUFTO0FBQUEsSUFDaEU7QUFBQSxJQUVBLGdCQUFnQixXQUFtQixXQUF5QjtBQUMxRCxVQUFJLFlBQVksR0FBRztBQUNqQixhQUFLLFlBQVksY0FBYyxlQUFlLFVBQVUsZUFBZSxDQUFDLHdCQUFxQixTQUFTO0FBQUEsTUFDeEcsT0FBTztBQUNMLGFBQUssWUFBWSxjQUFjLEtBQUssa0JBQ2hDLG9GQUNBO0FBQUEsTUFDTjtBQUFBLElBQ0Y7QUFBQSxJQUVBLFVBQVUsUUFRRDtBQUNQLFdBQUssUUFBUSxjQUFjLE9BQU8sTUFBTSxlQUFlO0FBQ3ZELFVBQUksT0FBTyxTQUFTLEdBQUc7QUFDckIsYUFBSyxRQUFRLGNBQWMsSUFBSSxPQUFPLEtBQUs7QUFDM0MsYUFBSyxRQUFRLFVBQVUsSUFBSSxRQUFRO0FBQUEsTUFDckMsT0FBTztBQUNMLGFBQUssUUFBUSxVQUFVLE9BQU8sUUFBUTtBQUFBLE1BQ3hDO0FBRUEsV0FBSyxhQUFhLGNBQWMsT0FBTztBQUN2QyxXQUFLLGVBQWUsY0FBYyxHQUFHLE9BQU8sT0FBTyxNQUFNLE9BQU8sTUFBTTtBQUN0RSxZQUFNLE1BQU0sS0FBSyxJQUFJLEtBQUssS0FBSyxNQUFPLE9BQU8sVUFBVSxLQUFLLElBQUksR0FBRyxPQUFPLE1BQU0sSUFBSyxHQUFHLENBQUM7QUFDekYsV0FBSyxlQUFlLE1BQU0sUUFBUSxHQUFHLEdBQUc7QUFFeEMsVUFBSSxLQUFLLFNBQVMsc0JBQXNCLE9BQU8sVUFBVTtBQUN2RCxhQUFLLFNBQVMsWUFBWTtBQUMxQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLFVBQVUsS0FBSztBQUN4QyxnQkFBTSxNQUFNLFNBQVMsY0FBYyxNQUFNO0FBQ3pDLGNBQUksWUFBWTtBQUNoQixjQUFJLGNBQWM7QUFDbEIsZUFBSyxTQUFTLFlBQVksR0FBRztBQUFBLFFBQy9CO0FBQUEsTUFDRjtBQUNBLFlBQU0sV0FBVyxLQUFLLFNBQVM7QUFDL0IsZUFBUyxJQUFJLEdBQUcsSUFBSSxTQUFTLFFBQVEsS0FBSztBQUN4QyxpQkFBUyxDQUFDLEVBQUUsVUFBVSxPQUFPLFFBQVEsS0FBSyxPQUFPLEtBQUs7QUFBQSxNQUN4RDtBQUFBLElBQ0Y7QUFBQSxJQUVBLE9BQU8sT0FBZSxNQUFjLFVBQXdDLFdBQWlCO0FBQzNGLFdBQUssV0FBVyxjQUFjO0FBQzlCLFdBQUssV0FBVyxZQUFZLFlBQVksWUFBWSxLQUFLO0FBQ3pELFdBQUssVUFBVSxjQUFjO0FBQUEsSUFDL0I7QUFBQSxJQUVBLFVBQVUsTUFBYyxVQUF3QyxRQUFRLGFBQWEsTUFBWTtBQUMvRixXQUFLLFFBQVEsY0FBYztBQUMzQixXQUFLLFFBQVEsWUFBWSxRQUFRLE9BQU87QUFDeEMsVUFBSSxLQUFLLGVBQWUsTUFBTTtBQUM1QixlQUFPLGFBQWEsS0FBSyxVQUFVO0FBQUEsTUFDckM7QUFDQSxXQUFLLGFBQWEsT0FBTyxXQUFXLE1BQU07QUFDeEMsYUFBSyxRQUFRLFVBQVUsT0FBTyxNQUFNO0FBQ3BDLGFBQUssYUFBYTtBQUFBLE1BQ3BCLEdBQUcsVUFBVTtBQUFBLElBQ2Y7QUFBQSxJQUVBLGFBQWEsUUFLSjtBQUNQLFdBQUssVUFBVSxjQUFjLE9BQU8sTUFBTSxlQUFlO0FBQ3pELFdBQUssU0FBUyxjQUFjLE9BQU8sVUFBVSxlQUFlO0FBQzVELFdBQUssV0FBVyxjQUFjLEdBQUcsT0FBTyxTQUFTO0FBRWpELFdBQUssV0FBVyxZQUFZO0FBQzVCLFlBQU0sT0FBd0I7QUFBQSxRQUM1QjtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBQ0EsaUJBQVcsS0FBSyxNQUFNO0FBQ3BCLGNBQU0sS0FBSyxPQUFPLE1BQU0sQ0FBQztBQUN6QixZQUFJLENBQUMsTUFBTSxHQUFHLFVBQVUsRUFBRztBQUMzQixjQUFNLE1BQU0sS0FBSyxNQUFPLEdBQUcsVUFBVSxHQUFHLFFBQVMsR0FBRztBQUNwRCxjQUFNLE9BQU8sU0FBUyxjQUFjLE1BQU07QUFDMUMsYUFBSyxZQUFZO0FBQ2pCLGFBQUssY0FBYyxHQUFHLGdCQUFnQixDQUFDLENBQUMsS0FBSyxHQUFHLE9BQU8sSUFBSSxHQUFHLEtBQUssS0FBSyxHQUFHO0FBQzNFLGFBQUssV0FBVyxZQUFZLElBQUk7QUFBQSxNQUNsQztBQUNBLFVBQUksS0FBSyxXQUFXLHNCQUFzQixHQUFHO0FBQzNDLGNBQU0sT0FBTyxTQUFTLGNBQWMsTUFBTTtBQUMxQyxhQUFLLFlBQVk7QUFDakIsYUFBSyxjQUFjO0FBQ25CLGFBQUssV0FBVyxZQUFZLElBQUk7QUFBQSxNQUNsQztBQUNBLFdBQUssU0FBUyxVQUFVO0FBQUEsSUFDMUI7QUFBQSxFQUNGOzs7QVAxTEEsaUJBQWUsT0FBc0I7QUFDbkMsUUFBSTtBQUNGLFlBQU0sU0FBUyxNQUFNO0FBQUEsSUFDdkIsUUFBUTtBQUFBLElBRVI7QUFFQSxVQUFNLFFBQVEsSUFBSSxVQUFVO0FBQzVCLFNBQUssTUFBTSxRQUFRO0FBRW5CLFFBQUksV0FBOEI7QUFFbEMsVUFBTSxNQUFNLElBQUksY0FBYztBQUFBLE1BQzVCLFNBQVMsTUFBTSxVQUFVLGFBQWE7QUFBQSxNQUN0QyxXQUFXLE1BQU0sVUFBVSxhQUFhO0FBQUEsTUFDeEMsY0FBYyxNQUFNLE1BQU0sV0FBVztBQUFBLE1BQ3JDLFNBQVMsTUFBTSxVQUFVLGlCQUFpQjtBQUFBLElBQzVDLENBQUM7QUFFRCxVQUFNLFNBQXVDO0FBQUEsTUFDM0MsTUFBTSxlQUFBQyxRQUFPO0FBQUEsTUFDYixRQUFRO0FBQUEsTUFDUixPQUFPLE9BQU87QUFBQSxNQUNkLFFBQVEsT0FBTztBQUFBLE1BQ2YsaUJBQWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixZQUFZLGVBQUFBLFFBQU8sTUFBTTtBQUFBLE1BQzNCO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixXQUFXO0FBQUEsUUFDWCxjQUFjO0FBQUEsTUFDaEI7QUFBQSxNQUNBLE9BQU8sQ0FBQyxVQUFVO0FBQUEsSUFDcEI7QUFFQSxVQUFNLE9BQU8sSUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTTtBQUduQyxTQUFLLFFBQVEsaUJBQWlCLG9CQUFvQixDQUFDLE9BQU87QUFDeEQsU0FBRyxlQUFlO0FBQUEsSUFDcEIsQ0FBQztBQUVELFNBQUssT0FBTyxLQUFLLFNBQVMsTUFBTTtBQUM5QixZQUFNLFFBQVEsS0FBSyxNQUFNLFNBQVMsWUFBWTtBQUM5QyxpQkFBVztBQUNYLFlBQU0sTUFBTSxRQUFRLEVBQUUsT0FBTyxJQUFJLENBQUM7QUFBQSxJQUNwQyxDQUFDO0FBR0QsV0FBTyxPQUFPO0FBQUEsTUFDWixJQUFJLFFBQVE7QUFDVixZQUFJLFVBQVU7QUFDWixpQkFBTyxTQUFTLGlCQUFpQjtBQUFBLFFBQ25DO0FBQ0EsZUFBTztBQUFBLFVBQ0wsUUFBUTtBQUFBLFVBQ1IsT0FBTztBQUFBLFVBQ1AsV0FBVztBQUFBLFVBQ1gsT0FBTztBQUFBLFVBQ1AsVUFBVTtBQUFBLFVBQ1YsT0FBTztBQUFBLFVBQ1AsV0FBVztBQUFBLFVBQ1gsT0FBTztBQUFBLFVBQ1AsdUJBQXVCO0FBQUEsVUFDdkIsc0JBQXNCO0FBQUEsVUFDdEIsZ0JBQWdCO0FBQUEsVUFDaEIsZUFBZTtBQUFBLFVBQ2YsZUFBZTtBQUFBLFVBQ2YsUUFBUSxFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUcsT0FBTyxPQUFPO0FBQUEsUUFDdEM7QUFBQSxNQUNGO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLFlBQUksQ0FBQyxZQUFZLENBQUMsT0FBTyxTQUFTLE9BQU8sS0FBSyxXQUFXLEVBQUc7QUFDNUQsY0FBTSxPQUFPLElBQUk7QUFDakIsWUFBSSxZQUFZO0FBQ2hCLGVBQU8sWUFBWSxHQUFHO0FBQ3BCLGdCQUFNLEtBQUssS0FBSyxJQUFJLE1BQU0sU0FBUztBQUNuQyxtQkFBUyxlQUFlLEVBQUU7QUFDMUIsdUJBQWE7QUFBQSxRQUNmO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUNOLGtCQUFVLFVBQVUsSUFBSTtBQUFBLE1BQzFCO0FBQUEsTUFDQSxTQUFTO0FBQ1Asa0JBQVUsVUFBVSxLQUFLO0FBQUEsTUFDM0I7QUFBQSxNQUNBLFFBQVE7QUFDTixrQkFBVSxhQUFhO0FBQUEsTUFDekI7QUFBQSxNQUNBLFdBQVcsV0FBbUI7QUFDNUIsZUFBTyxVQUFVLGdCQUFnQixTQUFTLEtBQUs7QUFBQSxNQUNqRDtBQUFBLE1BQ0EsWUFBWTtBQUNWLGVBQU8sVUFBVSxhQUFhLEtBQUs7QUFBQSxNQUNyQztBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
