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

  // ../tmp/pf-build-phaser-shim-Qip32J/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-Qip32J/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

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

  // src/scenes/StudioScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/types.ts
  var CHANNELS = {
    P: {
      id: "P",
      number: 1,
      name: "PERSUADE",
      shortHint: "Convince / Act",
      colorHex: 16731533,
      colorCss: "#ff4d8d",
      glowCss: "#ff8fb8",
      dialAngleDeg: -38
    },
    I: {
      id: "I",
      number: 2,
      name: "INFORM",
      shortHint: "Facts / Steps",
      colorHex: 55807,
      colorCss: "#00d9ff",
      glowCss: "#82eeff",
      dialAngleDeg: 0
    },
    E: {
      id: "E",
      number: 3,
      name: "ENTERTAIN",
      shortHint: "Fun / Story",
      colorHex: 16758531,
      colorCss: "#ffb703",
      glowCss: "#ffe082",
      dialAngleDeg: 38
    }
  };
  var CHANNEL_ORDER = ["P", "I", "E"];

  // src/data/scripts.ts
  var SHIFTS = [
    {
      shiftNumber: 1,
      title: "SHIFT 1 \xB7 MORNING BROADCAST",
      scriptCount: 8,
      beltSpeedPxPerSec: 42,
      spawnIntervalSec: 5.2,
      hybridChance: 0
    },
    {
      shiftNumber: 2,
      title: "SHIFT 2 \xB7 MIDDAY MAGAZINE",
      scriptCount: 10,
      beltSpeedPxPerSec: 50,
      spawnIntervalSec: 4.5,
      hybridChance: 0.35
    },
    {
      shiftNumber: 3,
      title: "SHIFT 3 \xB7 PRIME TIME LIVE",
      scriptCount: 12,
      beltSpeedPxPerSec: 58,
      spawnIntervalSec: 4,
      hybridChance: 0.42
    }
  ];
  var SCRIPT_BANK = [
    // ===================== PERSUADE (P) =====================
    {
      id: "p_sneakers",
      format: "TV COMMERCIAL",
      headline: "Zoom into Recess with TurboKicks!",
      body: "Buy now and get 20% off! Every fast runner needs these bouncy shoes today!",
      purposes: ["P"],
      isHybrid: false,
      clueLabel: "Call to Action",
      explanation: '"Buy now!" tries to convince you \u2192 PERSUADE!',
      minShift: 1
    },
    {
      id: "p_park_vote",
      format: "COMMUNITY PSA",
      headline: "Vote YES for Sunny Skate Park!",
      body: "Our town needs a safe place to skate. Sign the petition this Friday!",
      purposes: ["P"],
      isHybrid: false,
      clueLabel: "Strong Opinion",
      explanation: '"Vote YES" & "Sign" urge action \u2192 PERSUADE!',
      minShift: 1
    },
    {
      id: "p_library_club",
      format: "LIVE AD",
      headline: "Join the After-School Robotics Club!",
      body: "Don't miss out! Sign up before Thursday to build your own mini-bot.",
      purposes: ["P"],
      isHybrid: false,
      clueLabel: "Call to Action",
      explanation: `"Join" & "Don't miss out!" convince you \u2192 PERSUADE!`,
      minShift: 1
    },
    {
      id: "p_recycle",
      format: "ECO SPOT",
      headline: "Switch to Reusable Bottles Today!",
      body: "You should ditch plastic cups and help keep our local river clean.",
      purposes: ["P"],
      isHybrid: false,
      clueLabel: 'Persuasive "Should"',
      explanation: '"You should" & "Switch today" \u2192 PERSUADE!',
      minShift: 1
    },
    {
      id: "p_pizza",
      format: "DINER AD",
      headline: "Best Cheesy Pizza in Town!",
      body: "Order two slices tonight and taste why everyone picks Mama Rosa!",
      purposes: ["P"],
      isHybrid: false,
      clueLabel: "Ad Claim",
      explanation: '"Best in town" & "Order tonight" \u2192 PERSUADE!',
      minShift: 1
    },
    {
      id: "p_adopt_pet",
      format: "SHELTER APPEAL",
      headline: "Give a Shelter Pup a Forever Home!",
      body: "Visit Oak Street Shelter this weekend\u2014adopt a loyal new best friend!",
      purposes: ["P"],
      isHybrid: false,
      clueLabel: "Appeal to Act",
      explanation: "Urges viewers to adopt \u2192 PERSUADE!",
      minShift: 1
    },
    {
      id: "p_longer_recess",
      format: "EDITORIAL",
      headline: "Why Schools Need 10 Extra Minutes of Recess",
      body: "Fresh air boosts focus! Principals must give students longer breaks.",
      purposes: ["P"],
      isHybrid: false,
      clueLabel: "Opinion Argument",
      explanation: 'Argues what schools "must" do \u2192 PERSUADE!',
      minShift: 2
    },
    {
      id: "p_book_fair",
      format: "PROMO SPOT",
      headline: "Grab Half-Price Comics at the Book Fair!",
      body: "Hurry in before Friday at 4 PM\u2014these mystery packs sell out fast!",
      purposes: ["P"],
      isHybrid: false,
      clueLabel: "Urgent Promo",
      explanation: '"Grab" & "Hurry in" sell an event \u2192 PERSUADE!',
      minShift: 2
    },
    {
      id: "p_bike_lanes",
      format: "TOWN HALL",
      headline: "Build Safer Bike Lanes on Maple Ave!",
      body: "Tell the city council you support painted bike paths for kids.",
      purposes: ["P"],
      isHybrid: false,
      clueLabel: "Civic Call to Action",
      explanation: "Asks viewers to support a cause \u2192 PERSUADE!",
      minShift: 3
    },
    // ===================== INFORM (I) =====================
    {
      id: "i_bees",
      format: "SCIENCE BRIEF",
      headline: "How Honeybees Make Sweet Honey",
      body: "Worker bees collect flower nectar and fan it with their wings to thicken it.",
      purposes: ["I"],
      isHybrid: false,
      clueLabel: "Science Facts",
      explanation: "Explains how bees make honey \u2192 INFORM!",
      minShift: 1
    },
    {
      id: "i_weather",
      format: "WEATHER ALERT",
      headline: "Weekend Forecast: Rain Moving In",
      body: "Temperatures drop to 58\xB0F tonight with light showers expected by 9 AM.",
      purposes: ["I"],
      isHybrid: false,
      clueLabel: "Data & Forecast",
      explanation: "Shares weather numbers & facts \u2192 INFORM!",
      minShift: 1
    },
    {
      id: "i_origami",
      format: "HOW-TO GUIDE",
      headline: "3 Steps to Fold a Paper Crane",
      body: "First, fold a square sheet in half. Next, crease both corners to the center.",
      purposes: ["I"],
      isHybrid: false,
      clueLabel: "Step-by-Step",
      explanation: 'Teaches clear steps ("First, Next") \u2192 INFORM!',
      minShift: 1
    },
    {
      id: "i_volcano",
      format: "EARTH REPORT",
      headline: "What Causes a Volcano to Erupt?",
      body: "Scientists found that trapped gas pushes melted rock upward through Earth\u2019s crust.",
      purposes: ["I"],
      isHybrid: false,
      clueLabel: "Factual Explanation",
      explanation: '"Scientists found..." teaches facts \u2192 INFORM!',
      minShift: 1
    },
    {
      id: "i_museum",
      format: "NEWS BRIEF",
      headline: "New Dinosaur Fossil Opens Saturday",
      body: "The City Science Museum unveiled a 30-foot Triceratops skeleton in Hall B.",
      purposes: ["I"],
      isHybrid: false,
      clueLabel: "News Facts",
      explanation: "Reports who, what, where & when \u2192 INFORM!",
      minShift: 1
    },
    {
      id: "i_octopus",
      format: "NATURE FACT",
      headline: "Inside the Amazing Octopus",
      body: "An octopus has three hearts, blue blood, and eight arms lined with suction cups.",
      purposes: ["I"],
      isHybrid: false,
      clueLabel: "High Fact Density",
      explanation: "Packed with real animal facts \u2192 INFORM!",
      minShift: 1
    },
    {
      id: "i_seeds",
      format: "GARDEN GUIDE",
      headline: "How to Plant Sunflowers in Spring",
      body: "Place each seed one inch deep in sunny soil and water twice a week.",
      purposes: ["I"],
      isHybrid: false,
      clueLabel: "Instructions",
      explanation: "Gives exact planting directions \u2192 INFORM!",
      minShift: 2
    },
    {
      id: "i_bridge",
      format: "LOCAL NEWS",
      headline: "River Street Bridge Reopens Monday",
      body: "Crews finished repaving the two-lane bridge after six weeks of repair work.",
      purposes: ["I"],
      isHybrid: false,
      clueLabel: "Objective News",
      explanation: "Just-the-facts local news update \u2192 INFORM!",
      minShift: 2
    },
    {
      id: "i_solar_eclipse",
      format: "SPACE DESK",
      headline: "How a Solar Eclipse Happens",
      body: "During a solar eclipse, the Moon passes directly between Earth and the Sun.",
      purposes: ["I"],
      isHybrid: false,
      clueLabel: "Science Definition",
      explanation: "Explains a real space event \u2192 INFORM!",
      minShift: 3
    },
    // ===================== ENTERTAIN (E) =====================
    {
      id: "e_robot_joke",
      format: "COMEDY SKIT",
      headline: "Why Did the Robot Cross the Road?",
      body: "Because someone programmed it to be a chicken! *Ba-dum-tss!*",
      purposes: ["E"],
      isHybrid: false,
      clueLabel: "Joke & Punchline",
      explanation: "Made to make viewers laugh \u2192 ENTERTAIN!",
      minShift: 1
    },
    {
      id: "e_dragon_story",
      format: "STORYTIME",
      headline: "Once Upon a Time in Pancake Kingdom",
      body: "Barnaby the tiny dragon sneezed maple syrup all over the royal castle!",
      purposes: ["E"],
      isHybrid: false,
      clueLabel: "Story Opening",
      explanation: '"Once upon a time" tells a fun story \u2192 ENTERTAIN!',
      minShift: 1
    },
    {
      id: "e_mystery_ep",
      format: "TV DRAMA",
      headline: "Episode 4: The Mystery of the Missing Crown",
      body: "Detective Pip heard a creak in the attic and shone her flashlight into the dark...",
      purposes: ["E"],
      isHybrid: false,
      clueLabel: "Suspense Story",
      explanation: "A fictional mystery episode \u2192 ENTERTAIN!",
      minShift: 1
    },
    {
      id: "e_cat_band",
      format: "CARTOON SHOW",
      headline: "Captain Whiskers & The Space Cats!",
      body: "Watch the goofy feline crew chase a giant glowing yarn ball across Mars!",
      purposes: ["E"],
      isHybrid: false,
      clueLabel: "Silly Adventure",
      explanation: "Fun cartoon adventure for laughs \u2192 ENTERTAIN!",
      minShift: 1
    },
    {
      id: "e_knock_knock",
      format: "LAUGH BREAK",
      headline: "Knock, Knock! Who\u2019s There?",
      body: "Lettuce! Lettuce who? Lettuce in, it\u2019s freezing out here!",
      purposes: ["E"],
      isHybrid: false,
      clueLabel: "Comedy Routine",
      explanation: "Classic knock-knock humor \u2192 ENTERTAIN!",
      minShift: 1
    },
    {
      id: "e_pirate_rhyme",
      format: "PUPPET THEATER",
      headline: "Captain Noodle\u2019s Bumpy Voyage",
      body: "With a rubber ducky compass and a spaghetti sail, he set off for Giggly Island!",
      purposes: ["E"],
      isHybrid: false,
      clueLabel: "Playful Fiction",
      explanation: "Imaginative puppet tale \u2192 ENTERTAIN!",
      minShift: 2
    },
    {
      id: "e_slime_talent",
      format: "VARIETY SHOW",
      headline: "The Great Juggling Llama Showdown!",
      body: "Three tuxedo-wearing llamas juggle bowling pins while dancing the cha-cha!",
      purposes: ["E"],
      isHybrid: false,
      clueLabel: "Goofy Spectacle",
      explanation: "Pure silly variety-show fun \u2192 ENTERTAIN!",
      minShift: 2
    },
    {
      id: "e_time_backpack",
      format: "SCI-FI SERIES",
      headline: "The Time-Traveling Backpack",
      body: "When Leo unzipped his lunchbox, a friendly baby T-Rex popped out and burped!",
      purposes: ["E"],
      isHybrid: false,
      clueLabel: "Adventure Fiction",
      explanation: "Imaginative sci-fi story \u2192 ENTERTAIN!",
      minShift: 3
    },
    // ===================== HYBRID SCRIPTS (Dual Purpose!) =====================
    {
      id: "h_ie_penguins",
      format: "FUN INFOGRAPHIC",
      headline: "5 Hilarious Facts About Clumsy Penguins!",
      body: "Penguins slide on their bellies at 15 mph\u2014like tiny tuxedo toboggans!",
      purposes: ["I", "E"],
      isHybrid: true,
      clueLabel: "Facts + Humor",
      explanation: "Real facts + funny style = INFORM & ENTERTAIN!",
      minShift: 2
    },
    {
      id: "h_ie_dino_rap",
      format: "SCIENCE SONG",
      headline: "The Silly Fossil Rap: Meet the Stegosaurus!",
      body: "Yo! My brain was walnut-sized, my tail had four spikes\u2014facts on the mic!",
      purposes: ["I", "E"],
      isHybrid: true,
      clueLabel: "Song + Science",
      explanation: "Teaches real facts with a fun rap = INFORM & ENTERTAIN!",
      minShift: 2
    },
    {
      id: "h_ie_burp_space",
      format: "COMEDY SCIENCE",
      headline: "Why Astronauts Can\u2019t Burp in Space!",
      body: "Zero gravity keeps gas mixed in your belly\u2014talk about a floating tummy giggle!",
      purposes: ["I", "E"],
      isHybrid: true,
      clueLabel: "Goofy Fact",
      explanation: "Funny science explanation = INFORM & ENTERTAIN!",
      minShift: 2
    },
    {
      id: "h_pe_cereal_song",
      format: "MUSICAL AD",
      headline: "Galaxy O\u2019s: The Silliest Cereal Jingle!",
      body: "Dancing astronauts sing a wacky tune\u2014grab a crunch-tastic box today!",
      purposes: ["P", "E"],
      isHybrid: true,
      clueLabel: "Funny Ad",
      explanation: "Entertains with a song to sell cereal = PERSUADE & ENTERTAIN!",
      minShift: 2
    },
    {
      id: "h_pe_waterpark",
      format: "COMEDY PROMO",
      headline: "Splashzilla: Where Even Sharks Wear Floaties!",
      body: "Laugh all day on our goofy giant slides\u2014book your weekend passes now!",
      purposes: ["P", "E"],
      isHybrid: true,
      clueLabel: "Playful Pitch",
      explanation: 'Jokes + "book now!" = PERSUADE & ENTERTAIN!',
      minShift: 2
    },
    {
      id: "h_pi_solar_guide",
      format: "FACTUAL PSA",
      headline: "3 Proven Reasons Our Town Should Go Solar",
      body: "Solar panels cut power bills by 40%. Vote to add rooftop panels this fall!",
      purposes: ["P", "I"],
      isHybrid: true,
      clueLabel: "Data + Call to Action",
      explanation: "Uses real stats to convince you = PERSUADE & INFORM!",
      minShift: 2
    },
    {
      id: "h_pi_sleep_tips",
      format: "HEALTH REPORT",
      headline: "Why Kids Need 9 Hours of Sleep\u2014Start Tonight!",
      body: "Studies show sleep grows memory. Turn off screens early and rest up!",
      purposes: ["P", "I"],
      isHybrid: true,
      clueLabel: "Research + Advice",
      explanation: "Science facts urging action = PERSUADE & INFORM!",
      minShift: 3
    },
    {
      id: "h_pi_compost",
      format: "HOW-TO PSA",
      headline: "2 Easy Steps to Compost\u2014Save Our Landfill!",
      body: "Layer food scraps with dry leaves. Start a bin at home to cut trash by 30%!",
      purposes: ["P", "I"],
      isHybrid: true,
      clueLabel: "Steps + Persuasion",
      explanation: "Teaches steps + urges you to act = PERSUADE & INFORM!",
      minShift: 3
    },
    {
      id: "h_pe_comic_book",
      format: "STORY AD",
      headline: "Can Super-Hamster Save Cheese City? Buy Issue #1!",
      body: "Follow his hilarious cape-tangled adventure\u2014pick up your copy today!",
      purposes: ["P", "E"],
      isHybrid: true,
      clueLabel: "Story Hook + Ad",
      explanation: "Fun story hook selling a comic = PERSUADE & ENTERTAIN!",
      minShift: 3
    }
  ];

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
  var SFX_URLS = {
    bgm: "assets/audio/studio_bgm.mp3",
    dialClick: "assets/audio/dial_click.wav",
    routeCorrect: "assets/audio/route_correct.wav",
    hybridBonus: "assets/audio/hybrid_bonus.wav",
    staticGlitch: "assets/audio/static_glitch.wav",
    shiftComplete: "assets/audio/shift_complete.wav",
    beltWhoosh: "assets/audio/belt_whoosh.wav"
  };
  var StudioAudio = class {
    manager;
    loaded = false;
    bgmPlaying = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "channel_pie_studio_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.manager.load(SFX_URLS);
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.loaded) {
        void this.init().then(() => {
          if (!this.bgmPlaying) {
            this.bgmPlaying = true;
            this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 450 });
          }
        });
        return;
      }
      if (!this.bgmPlaying) {
        this.bgmPlaying = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 450 });
      }
    }
    playDialClick() {
      this.manager.playSfx("dialClick", { volume: 0.7, jitter: 0.04 });
    }
    playCorrect(streak) {
      const rate = Math.min(1.26, 1 + Math.max(0, streak - 1) * 0.035);
      this.manager.playSfx("routeCorrect", { volume: 0.75, rate });
    }
    playHybrid() {
      this.manager.playSfx("hybridBonus", { volume: 0.85 });
    }
    playStaticGlitch() {
      this.manager.playSfx("staticGlitch", { volume: 0.85, minGapMs: 120 });
    }
    playShiftComplete() {
      this.manager.playSfx("shiftComplete", { volume: 0.8 });
    }
    playBeltWhoosh() {
      this.manager.playSfx("beltWhoosh", { volume: 0.32, jitter: 0.08 });
    }
    toggleMute() {
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };
  var studioAudio = new StudioAudio();

  // src/scenes/StudioScene.ts
  var StudioScene = class extends import_phaser.default.Scene {
    callbacks;
    screenMode = "title";
    stats;
    layout;
    isCoarsePointer = false;
    // World layers
    floorTile;
    beltTile;
    beltMaskGfx;
    cableGfx;
    gateGfx;
    gateLabel;
    // Dial
    dialSprite;
    dialGlowGfx;
    dialChannel = "I";
    dialCurrentAngle = 0;
    dialTargetAngle = 0;
    // Monitors
    monitors = {};
    // Active cards on conveyor
    cards = [];
    scriptDeck = [];
    spawnTimer = 0;
    beltScrollX = 0;
    pulseTime = 0;
    cableFlashChannel = null;
    cableFlashTimer = 0;
    // HUD (canvas)
    hudContainer;
    hudBg;
    hudShiftText;
    hudScoreText;
    hudStreakText;
    hudSignalGfx;
    hudSignalLabel;
    muteBtnBg;
    muteBtnText;
    muteHitZone;
    // Feedback banner
    feedbackContainer;
    feedbackBg;
    feedbackText;
    feedbackTimer = 0;
    // Shift transition banner
    shiftBannerContainer;
    shiftBannerBg;
    shiftBannerTitle;
    shiftBannerSub;
    shiftBannerTimer = 0;
    // TV Static burst overlay
    staticContainer;
    staticTile;
    staticTearGfx;
    staticBannerText;
    staticSubText;
    staticTimer = 0;
    staticFrameIdx = 0;
    staticFrameAccum = 0;
    // Gamepad edge tracking
    prevGamepadButtons = [];
    // Particle texture ready
    resizeHandler;
    keyHandlersBound = false;
    constructor() {
      super({ key: "StudioScene" });
    }
    setCallbacks(cb, initialHighScore) {
      this.callbacks = cb;
      if (this.stats) {
        this.stats.highScore = Math.max(this.stats.highScore, initialHighScore);
      }
    }
    init() {
      this.isCoarsePointer = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches === true;
      this.cards = [];
      this.scriptDeck = [];
      this.monitors = {};
      this.spawnTimer = 0;
      this.beltScrollX = 0;
      this.pulseTime = 0;
      this.cableFlashChannel = null;
      this.cableFlashTimer = 0;
      this.feedbackTimer = 0;
      this.shiftBannerTimer = 0;
      this.staticTimer = 0;
      this.staticFrameIdx = 0;
      this.staticFrameAccum = 0;
      this.dialChannel = "I";
      this.dialCurrentAngle = 0;
      this.dialTargetAngle = 0;
      this.prevGamepadButtons = [];
      this.keyHandlersBound = false;
      this.stats = {
        score: 0,
        highScore: this.stats?.highScore ?? 0,
        streak: 0,
        bestStreak: 0,
        lives: 5,
        maxLives: 5,
        correctCount: 0,
        wrongCount: 0,
        hybridsSpotted: 0,
        shift: 1,
        shiftProgress: 0,
        shiftGoal: SHIFTS[0].scriptCount,
        endless: false
      };
    }
    preload() {
      this.load.image("studio_floor", "assets/backgrounds/studio_floor.png");
      this.load.image("conveyor_track", "assets/sprites/conveyor_track.png");
      this.load.image("broadcast_dial", "assets/sprites/broadcast_dial.png");
      this.load.image("studio_monitor", "assets/sprites/studio_monitor.png");
    }
    create() {
      this.createProceduralTextures();
      this.layout = this.computeLayout(this.scale.width, this.scale.height);
      this.floorTile = this.add.tileSprite(0, 0, this.layout.w, this.layout.h, "studio_floor").setOrigin(0, 0).setTileScale(0.45, 0.45).setTint(13161702).setDepth(0);
      this.cableGfx = this.add.graphics().setDepth(4);
      this.beltTile = this.add.tileSprite(
        this.layout.beltX,
        this.layout.beltY,
        this.layout.beltW,
        this.layout.beltH,
        "conveyor_track"
      ).setOrigin(0, 0.5).setDepth(6);
      this.gateGfx = this.add.graphics().setDepth(12);
      this.gateLabel = this.add.text(0, 0, "BROADCAST GATE", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        color: "#82eeff",
        stroke: "#08101c",
        strokeThickness: 3
      }).setOrigin(0.5, 1).setDepth(13);
      this.dialGlowGfx = this.add.graphics().setDepth(14);
      this.dialSprite = this.add.image(this.layout.dialX, this.layout.dialY, "broadcast_dial").setOrigin(0.5, 0.5).setDepth(15);
      for (const ch of CHANNEL_ORDER) {
        this.monitors[ch] = this.createMonitor(ch);
      }
      this.createHud();
      this.createFeedbackBanner();
      this.createShiftBanner();
      this.createStaticOverlay();
      this.applyLayout();
      this.bindKeyboardInput();
      this.resizeHandler = (gameSize) => {
        this.layout = this.computeLayout(gameSize.width, gameSize.height);
        this.applyLayout();
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
        this.clearAllCards();
      });
      this.callbacks?.onReady();
    }
    createProceduralTextures() {
      if (!this.textures.exists("spark_dot")) {
        const c = this.textures.createCanvas("spark_dot", 16, 16);
        if (c) {
          const ctx = c.getContext();
          const grad = ctx.createRadialGradient(8, 8, 1, 8, 8, 8);
          grad.addColorStop(0, "rgba(255,255,255,1)");
          grad.addColorStop(0.5, "rgba(255,255,255,0.75)");
          grad.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 16, 16);
          c.refresh();
        }
      }
      for (let f = 0; f < 4; f++) {
        const key = `tv_static_${f}`;
        if (!this.textures.exists(key)) {
          const c = this.textures.createCanvas(key, 256, 256);
          if (c) {
            const ctx = c.getContext();
            const img = ctx.createImageData(256, 256);
            const d = img.data;
            let seed = 1337 + f * 9973;
            for (let i = 0; i < d.length; i += 4) {
              seed = seed * 1664525 + 1013904223 >>> 0;
              const v = seed >>> 24 & 255;
              const row = i >> 2 >> 8;
              const scan = row % 3 === 0 ? 0.68 : 1;
              const lum = Math.floor(v * scan);
              d[i] = lum;
              d[i + 1] = lum;
              d[i + 2] = Math.min(255, lum + 12);
              d[i + 3] = 215;
            }
            ctx.putImageData(img, 0, 0);
            c.refresh();
          }
        }
      }
    }
    computeLayout(w, h) {
      const compact = w < 760 || h < 450;
      const hudH = compact ? 50 : 62;
      const playTop = hudH + (compact ? 10 : 18);
      const playBottom = h - (compact ? 54 : 74);
      const playH = Math.max(220, playBottom - playTop);
      const centerY = playTop + playH * 0.5;
      const monitorScale = import_phaser.default.Math.Clamp(
        Math.min(w * 0.22 / 300, playH / 3.15 / 262),
        0.34,
        0.72
      );
      const monitorDisplayW = 300 * monitorScale;
      const monitorX = w - Math.max(monitorDisplayW * 0.58, compact ? 74 : 112) - (compact ? 8 : 18);
      const monSpacing = Math.min(playH * 0.33, compact ? 104 : 172);
      const monitorYs = {
        P: centerY - monSpacing,
        I: centerY,
        E: centerY + monSpacing
      };
      const dialScale = import_phaser.default.Math.Clamp(Math.min(w / 1280, h / 720) * 0.34, 0.2, 0.38);
      const dialRadius = 160 * dialScale;
      const dialX = monitorX - monitorDisplayW * 0.55 - dialRadius - (compact ? 22 : 44);
      const dialY = centerY;
      const beltX = 0;
      const beltW = Math.max(200, dialX - dialRadius - (compact ? 10 : 20));
      const beltH = import_phaser.default.Math.Clamp(playH * (compact ? 0.58 : 0.48), 148, 250);
      const beltY = centerY;
      const cardW = import_phaser.default.Math.Clamp(beltW * (compact ? 0.52 : 0.44), 196, 300);
      const cardH = import_phaser.default.Math.Clamp(beltH * 0.78, 118, 174);
      const gateX = beltW - cardW * 0.52 - 12;
      const gateZoneMinX = gateX - cardW * 0.42;
      const gateZoneMaxX = beltW - 14;
      const feedbackY = h - (compact ? 28 : 38);
      return {
        w,
        h,
        compact,
        hudH,
        beltX,
        beltY,
        beltW,
        beltH,
        gateX,
        gateZoneMinX,
        gateZoneMaxX,
        dialX,
        dialY,
        dialScale,
        monitorX,
        monitorYs,
        monitorScale,
        cardW,
        cardH,
        feedbackY
      };
    }
    createMonitor(ch) {
      const meta = CHANNELS[ch];
      const container = this.add.container(0, 0).setDepth(18);
      const sprite = this.add.image(0, 0, "studio_monitor").setOrigin(0.5, 0.72);
      const screenGlow = this.add.graphics();
      const onAirBg = this.add.graphics();
      const onAirText = this.add.text(0, -138, "ON AIR", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "16px",
        color: "#ffffff",
        stroke: "#090d14",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5).setAlpha(0.45);
      const titleText = this.add.text(0, -16, `${meta.id} \xB7 ${meta.name}`, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "25px",
        color: "#ffffff",
        stroke: "#08101c",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5);
      const hintText = this.add.text(0, 18, meta.shortHint, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "18px",
        color: meta.glowCss
      }).setOrigin(0.5, 0.5);
      const keyLabel = this.isCoarsePointer ? "TAP TO ROUTE" : `[${meta.number}] / [${meta.id}]`;
      const keyText = this.add.text(0, 50, keyLabel, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        color: "#dce8f8"
      }).setOrigin(0.5, 0.5);
      const hitZone = this.add.rectangle(0, 6, 304, 260, 16777215, 1e-3).setInteractive({ useHandCursor: true });
      container.add([sprite, screenGlow, onAirBg, onAirText, titleText, hintText, keyText, hitZone]);
      const ui = {
        channel: ch,
        container,
        sprite,
        screenGlow,
        onAirBg,
        onAirText,
        titleText,
        hintText,
        keyText,
        hitZone,
        baseX: 0,
        baseY: 0,
        flashTimer: 0,
        hovering: false
      };
      hitZone.on("pointerover", () => {
        ui.hovering = true;
        this.redrawMonitorScreen(ui);
      });
      hitZone.on("pointerout", () => {
        ui.hovering = false;
        this.redrawMonitorScreen(ui);
      });
      hitZone.on("pointerdown", () => {
        if (this.screenMode !== "playing") return;
        this.routeActiveScript(ch);
      });
      this.redrawMonitorScreen(ui);
      return ui;
    }
    redrawMonitorScreen(ui) {
      const meta = CHANNELS[ui.channel];
      const isFlashing = ui.flashTimer > 0;
      const isSelected = this.dialChannel === ui.channel;
      ui.screenGlow.clear();
      const fillAlpha = isFlashing ? 0.52 : ui.hovering ? 0.34 : isSelected ? 0.24 : 0.14;
      ui.screenGlow.fillStyle(meta.colorHex, fillAlpha);
      ui.screenGlow.fillRoundedRect(-108, -68, 216, 154, 18);
      const strokeAlpha = isFlashing ? 1 : ui.hovering || isSelected ? 0.92 : 0.55;
      ui.screenGlow.lineStyle(isFlashing ? 6 : 4, meta.colorHex, strokeAlpha);
      ui.screenGlow.strokeRoundedRect(-108, -68, 216, 154, 18);
      ui.onAirBg.clear();
      if (isFlashing) {
        ui.onAirBg.fillStyle(meta.colorHex, 0.95);
        ui.onAirBg.fillRoundedRect(-52, -154, 104, 30, 10);
        ui.onAirText.setAlpha(1).setColor("#09101a");
      } else {
        ui.onAirBg.fillStyle(1318187, 0.88);
        ui.onAirBg.fillRoundedRect(-52, -154, 104, 30, 10);
        ui.onAirBg.lineStyle(2, meta.colorHex, 0.45);
        ui.onAirBg.strokeRoundedRect(-52, -154, 104, 30, 10);
        ui.onAirText.setAlpha(0.52).setColor("#ffffff");
      }
    }
    createHud() {
      this.hudContainer = this.add.container(0, 0).setDepth(40);
      this.hudBg = this.add.graphics();
      this.hudShiftText = this.add.text(0, 0, "SHIFT 1 \xB7 0/8", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "16px",
        color: "#82eeff"
      }).setOrigin(0, 0.5);
      this.hudScoreText = this.add.text(0, 0, "SCORE 0", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "20px",
        color: "#ffffff"
      }).setOrigin(0.5, 0.5);
      this.hudStreakText = this.add.text(0, 0, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        color: "#ffd056"
      }).setOrigin(0.5, 0.5);
      this.hudSignalLabel = this.add.text(0, 0, "SIGNAL", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        color: "#a8bdd6"
      }).setOrigin(1, 0.5);
      this.hudSignalGfx = this.add.graphics();
      this.muteBtnBg = this.add.graphics();
      this.muteBtnText = this.add.text(0, 0, "SFX ON", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        color: "#e6f0ff"
      }).setOrigin(0.5, 0.5);
      this.muteHitZone = this.add.rectangle(0, 0, 66, 44, 16777215, 1e-3).setInteractive({ useHandCursor: true });
      this.muteHitZone.on("pointerdown", () => {
        studioAudio.toggleMute();
        this.refreshHud();
      });
      this.hudContainer.add([
        this.hudBg,
        this.hudShiftText,
        this.hudScoreText,
        this.hudStreakText,
        this.hudSignalLabel,
        this.hudSignalGfx,
        this.muteBtnBg,
        this.muteBtnText,
        this.muteHitZone
      ]);
      this.hudContainer.setScrollFactor(0, 0, true);
    }
    createFeedbackBanner() {
      this.feedbackContainer = this.add.container(0, 0).setDepth(35).setAlpha(0);
      this.feedbackBg = this.add.graphics();
      this.feedbackText = this.add.text(0, 0, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "16px",
        color: "#ffffff",
        align: "center"
      }).setOrigin(0.5, 0.5);
      this.feedbackContainer.add([this.feedbackBg, this.feedbackText]);
      this.feedbackContainer.setScrollFactor(0, 0, true);
    }
    createShiftBanner() {
      this.shiftBannerContainer = this.add.container(0, 0).setDepth(45).setAlpha(0);
      this.shiftBannerBg = this.add.graphics();
      this.shiftBannerTitle = this.add.text(0, -12, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "26px",
        color: "#ffffff"
      }).setOrigin(0.5, 0.5);
      this.shiftBannerSub = this.add.text(0, 18, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "15px",
        color: "#a8e8ff"
      }).setOrigin(0.5, 0.5);
      this.shiftBannerContainer.add([this.shiftBannerBg, this.shiftBannerTitle, this.shiftBannerSub]);
      this.shiftBannerContainer.setScrollFactor(0, 0, true);
    }
    createStaticOverlay() {
      this.staticContainer = this.add.container(0, 0).setDepth(50).setVisible(false);
      this.staticTile = this.add.tileSprite(0, 0, 1280, 720, "tv_static_0").setOrigin(0, 0).setAlpha(0.68);
      this.staticTearGfx = this.add.graphics();
      this.staticBannerText = this.add.text(0, 0, "\u26A0 SIGNAL GLITCH!", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "32px",
        color: "#ff4d6d",
        stroke: "#090d14",
        strokeThickness: 6
      }).setOrigin(0.5, 0.5);
      this.staticSubText = this.add.text(0, 0, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "18px",
        color: "#ffffff",
        backgroundColor: "rgba(10,16,28,0.88)",
        padding: { x: 14, y: 8 }
      }).setOrigin(0.5, 0.5);
      this.staticContainer.add([
        this.staticTile,
        this.staticTearGfx,
        this.staticBannerText,
        this.staticSubText
      ]);
      this.staticContainer.setScrollFactor(0, 0, true);
    }
    applyLayout() {
      const L = this.layout;
      this.floorTile.setSize(L.w, L.h);
      const beltTileScale = L.beltH / 512;
      this.beltTile.setPosition(L.beltX, L.beltY).setSize(L.beltW, L.beltH).setTileScale(beltTileScale, beltTileScale);
      this.dialSprite.setPosition(L.dialX, L.dialY).setScale(L.dialScale);
      for (const ch of CHANNEL_ORDER) {
        const m = this.monitors[ch];
        if (!m) continue;
        m.baseX = L.monitorX;
        m.baseY = L.monitorYs[ch];
        m.container.setPosition(m.baseX, m.baseY).setScale(L.monitorScale);
      }
      this.drawGateAndCables();
      this.gateLabel.setPosition(L.gateX, L.beltY - L.beltH * 0.5 - 4);
      this.gateLabel.setFontSize(L.compact ? "11px" : "13px");
      this.refreshHud();
      this.feedbackContainer.setPosition(L.beltW * 0.55, L.feedbackY);
      this.shiftBannerContainer.setPosition(L.w * 0.5, L.h * 0.42);
      this.staticTile.setSize(L.w, L.h);
      this.staticBannerText.setPosition(L.w * 0.5, L.h * 0.44);
      this.staticSubText.setPosition(L.w * 0.5, L.h * 0.54);
      for (const card of this.cards) {
        if (!card.isDragging && !card.routed) {
          card.y = L.beltY;
          card.container.setPosition(card.x, card.y);
        }
      }
    }
    drawGateAndCables() {
      const L = this.layout;
      this.cableGfx.clear();
      for (const ch of CHANNEL_ORDER) {
        const meta = CHANNELS[ch];
        const targetY = L.monitorYs[ch];
        const targetX = L.monitorX - 130 * L.monitorScale;
        const isLit = this.cableFlashChannel === ch && this.cableFlashTimer > 0;
        const isSelected = this.dialChannel === ch;
        this.cableGfx.lineStyle(L.compact ? 8 : 12, 857378, 0.95);
        this.drawCablePath(this.cableGfx, L.dialX, L.dialY, targetX, targetY);
        const alpha = isLit ? 1 : isSelected ? 0.78 : 0.34;
        const width = isLit ? L.compact ? 5 : 7 : isSelected ? 4 : 2.5;
        this.cableGfx.lineStyle(width, meta.colorHex, alpha);
        this.drawCablePath(this.cableGfx, L.dialX, L.dialY, targetX, targetY);
      }
      this.cableGfx.lineStyle(L.compact ? 10 : 14, 923430, 0.95);
      this.cableGfx.beginPath();
      this.cableGfx.moveTo(L.beltW - 6, L.beltY);
      this.cableGfx.lineTo(L.dialX, L.dialY);
      this.cableGfx.strokePath();
      const activeMeta = CHANNELS[this.dialChannel];
      this.cableGfx.lineStyle(3.5, activeMeta.colorHex, 0.75);
      this.cableGfx.beginPath();
      this.cableGfx.moveTo(L.beltW - 6, L.beltY);
      this.cableGfx.lineTo(L.dialX, L.dialY);
      this.cableGfx.strokePath();
      this.gateGfx.clear();
      const zoneW = Math.max(44, L.gateZoneMaxX - L.gateZoneMinX);
      const zoneH = L.beltH * 0.86;
      const pulse = 0.55 + 0.3 * Math.sin(this.pulseTime * 5);
      this.gateGfx.fillStyle(55807, 0.08 + 0.05 * pulse);
      this.gateGfx.fillRoundedRect(L.gateZoneMinX, L.beltY - zoneH * 0.5, zoneW, zoneH, 10);
      this.gateGfx.lineStyle(2.5, 55807, 0.55 + 0.35 * pulse);
      this.gateGfx.strokeRoundedRect(L.gateZoneMinX, L.beltY - zoneH * 0.5, zoneW, zoneH, 10);
      this.gateGfx.lineStyle(4, 16731501, 0.85);
      this.gateGfx.beginPath();
      this.gateGfx.moveTo(L.beltW - 4, L.beltY - L.beltH * 0.44);
      this.gateGfx.lineTo(L.beltW - 4, L.beltY + L.beltH * 0.44);
      this.gateGfx.strokePath();
      this.dialGlowGfx.clear();
      const dialR = 166 * L.dialScale;
      this.dialGlowGfx.lineStyle(4, activeMeta.colorHex, 0.65);
      this.dialGlowGfx.strokeCircle(L.dialX, L.dialY, dialR);
    }
    drawCablePath(g, x1, y1, x2, y2) {
      const midX = x1 + (x2 - x1) * 0.42;
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(midX, y1);
      g.lineTo(midX + 14, y2);
      g.lineTo(x2, y2);
      g.strokePath();
    }
    refreshHud() {
      const L = this.layout;
      const h = L.hudH;
      this.hudBg.clear();
      this.hudBg.fillStyle(659483, 0.92);
      this.hudBg.fillRect(0, 0, L.w, h);
      this.hudBg.lineStyle(2, 55807, 0.35);
      this.hudBg.beginPath();
      this.hudBg.moveTo(0, h);
      this.hudBg.lineTo(L.w, h);
      this.hudBg.strokePath();
      const leftPad = L.compact ? 58 : 24;
      const shiftLabel = this.stats.endless ? `OVERTIME \xB7 ${this.stats.correctCount} AIRED` : `SHIFT ${this.stats.shift}/${SHIFTS.length} \xB7 ${this.stats.shiftProgress}/${this.stats.shiftGoal}`;
      this.hudShiftText.setPosition(leftPad, h * 0.5).setFontSize(L.compact ? "13px" : "16px").setText(shiftLabel);
      this.hudScoreText.setPosition(L.w * 0.5, this.stats.streak >= 2 ? h * 0.36 : h * 0.5).setFontSize(L.compact ? "16px" : "21px").setText(`SCORE ${this.stats.score.toLocaleString()}`);
      if (this.stats.streak >= 2) {
        const mult = this.getStreakMultiplier();
        this.hudStreakText.setPosition(L.w * 0.5, h * 0.72).setFontSize(L.compact ? "12px" : "14px").setText(`STREAK ${this.stats.streak}  (x${mult.toFixed(1)})`).setVisible(true);
      } else {
        this.hudStreakText.setVisible(false);
      }
      const muteX = L.w - (L.compact ? 40 : 48);
      const muteY = h * 0.5;
      const muteW = L.compact ? 58 : 68;
      const muteH = 34;
      const muted = studioAudio.isMuted();
      this.muteBtnBg.clear();
      this.muteBtnBg.fillStyle(muted ? 3874603 : 1451062, 0.95);
      this.muteBtnBg.fillRoundedRect(muteX - muteW / 2, muteY - muteH / 2, muteW, muteH, 8);
      this.muteBtnBg.lineStyle(1.5, muted ? 16731501 : 55807, 0.65);
      this.muteBtnBg.strokeRoundedRect(muteX - muteW / 2, muteY - muteH / 2, muteW, muteH, 8);
      this.muteBtnText.setPosition(muteX, muteY).setText(muted ? "MUTED" : "AUDIO").setColor(muted ? "#ff8fa3" : "#e6f0ff");
      this.muteHitZone.setPosition(muteX, muteY).setSize(Math.max(44, muteW), 44);
      const barsRight = muteX - muteW / 2 - (L.compact ? 12 : 18);
      const barW = L.compact ? 9 : 12;
      const barGap = 4;
      const totalBarsW = this.stats.maxLives * (barW + barGap) - barGap;
      const barsStartX = barsRight - totalBarsW;
      this.hudSignalGfx.clear();
      for (let i = 0; i < this.stats.maxLives; i++) {
        const filled = i < this.stats.lives;
        const barH = 10 + i * (L.compact ? 3 : 4);
        const bx = barsStartX + i * (barW + barGap);
        const by = h * 0.5 + (L.compact ? 11 : 14) - barH;
        const color = this.stats.lives <= 1 ? 16731501 : this.stats.lives <= 2 ? 16758531 : 3007387;
        this.hudSignalGfx.fillStyle(filled ? color : 2503236, filled ? 0.98 : 0.75);
        this.hudSignalGfx.fillRoundedRect(bx, by, barW, barH, 3);
      }
      this.hudSignalLabel.setPosition(barsStartX - 8, h * 0.5).setFontSize(L.compact ? "11px" : "13px").setVisible(L.w > 540);
    }
    bindKeyboardInput() {
      if (this.keyHandlersBound || !this.input.keyboard) return;
      this.keyHandlersBound = true;
      this.input.keyboard.on("keydown", (event) => {
        if (this.screenMode !== "playing") return;
        const code = event.code;
        if (code === "Digit1" || code === "Numpad1" || code === "KeyP" || code === "ArrowLeft" || code === "ArrowUp") {
          event.preventDefault();
          this.routeActiveScript("P");
        } else if (code === "Digit2" || code === "Numpad2" || code === "KeyI" || code === "ArrowDown") {
          event.preventDefault();
          this.routeActiveScript("I");
        } else if (code === "Digit3" || code === "Numpad3" || code === "KeyE" || code === "ArrowRight") {
          event.preventDefault();
          this.routeActiveScript("E");
        } else if (code === "KeyM") {
          studioAudio.toggleMute();
          this.refreshHud();
        }
      });
    }
    // ===================== PUBLIC GAMEPLAY API =====================
    startBroadcast(endless = false) {
      studioAudio.unlockAndStartBgm();
      this.clearAllCards();
      this.stats = {
        score: 0,
        highScore: this.stats.highScore,
        streak: 0,
        bestStreak: 0,
        lives: 5,
        maxLives: 5,
        correctCount: 0,
        wrongCount: 0,
        hybridsSpotted: 0,
        shift: endless ? 3 : 1,
        shiftProgress: 0,
        shiftGoal: endless ? 999 : SHIFTS[0].scriptCount,
        endless
      };
      this.screenMode = "playing";
      this.staticTimer = 0;
      this.staticContainer.setVisible(false);
      this.feedbackTimer = 0;
      this.feedbackContainer.setAlpha(0);
      this.buildDeckForShift(this.stats.shift);
      this.spawnTimer = 0.25;
      this.refreshHud();
      const shiftCfg = this.getCurrentShiftConfig();
      this.showShiftBanner(
        endless ? "OVERTIME RUSH!" : shiftCfg.title,
        endless ? "Non-stop broadcast with Hybrids! How high can you score?" : "Route each script to Persuade (P), Inform (I), or Entertain (E)!"
      );
      this.callbacks?.onStateChange(this.screenMode, { ...this.stats });
    }
    getStateSnapshot() {
      const active = this.getFrontmostCard();
      return {
        screen: this.screenMode,
        score: this.stats.score,
        highScore: this.stats.highScore,
        lives: this.stats.lives,
        streak: this.stats.streak,
        shift: this.stats.shift,
        activeScriptId: active?.data.id ?? null,
        activeScriptPurposes: active ? [...active.data.purposes] : [],
        isHybridActive: active?.data.isHybrid ?? false,
        player: {
          dialChannel: this.dialChannel,
          muted: studioAudio.isMuted()
        }
      };
    }
    stepSimulation(dtSec) {
      const dt = Math.min(0.05, Math.max(0, dtSec));
      this.pulseTime += dt;
      const diff = this.dialTargetAngle - this.dialCurrentAngle;
      this.dialCurrentAngle += diff * Math.min(1, dt * 16);
      this.dialSprite.setAngle(this.dialCurrentAngle);
      if (this.cableFlashTimer > 0) {
        this.cableFlashTimer = Math.max(0, this.cableFlashTimer - dt);
      }
      for (const ch of CHANNEL_ORDER) {
        const m = this.monitors[ch];
        if (!m) continue;
        if (m.flashTimer > 0) {
          m.flashTimer = Math.max(0, m.flashTimer - dt);
          if (m.flashTimer === 0) {
            this.redrawMonitorScreen(m);
          }
        }
      }
      if (this.feedbackTimer > 0) {
        this.feedbackTimer = Math.max(0, this.feedbackTimer - dt);
        const alpha = this.feedbackTimer < 0.35 ? this.feedbackTimer / 0.35 : 1;
        this.feedbackContainer.setAlpha(alpha);
      }
      if (this.shiftBannerTimer > 0) {
        this.shiftBannerTimer = Math.max(0, this.shiftBannerTimer - dt);
        const alpha = this.shiftBannerTimer < 0.4 ? this.shiftBannerTimer / 0.4 : 1;
        this.shiftBannerContainer.setAlpha(alpha);
      }
      if (this.staticTimer > 0) {
        this.staticTimer = Math.max(0, this.staticTimer - dt);
        this.staticFrameAccum += dt;
        if (this.staticFrameAccum >= 0.045) {
          this.staticFrameAccum = 0;
          this.staticFrameIdx = (this.staticFrameIdx + 1) % 4;
          this.staticTile.setTexture(`tv_static_${this.staticFrameIdx}`);
          this.staticTile.tilePositionX = Math.floor(Math.random() * 256);
          this.staticTile.tilePositionY = Math.floor(Math.random() * 256);
          this.drawStaticTearBars();
        }
        const fade = this.staticTimer < 0.3 ? this.staticTimer / 0.3 : 1;
        this.staticContainer.setAlpha(fade);
        if (this.staticTimer === 0) {
          this.staticContainer.setVisible(false);
        }
      }
      const shiftCfg = this.getCurrentShiftConfig();
      const speed = this.screenMode === "playing" ? shiftCfg.beltSpeedPxPerSec + (this.stats.endless ? Math.min(34, this.stats.correctCount * 0.9) : 0) : 24;
      const beltScale = this.layout.beltH / 512;
      this.beltScrollX -= speed / Math.max(0.15, beltScale) * dt;
      this.beltTile.tilePositionX = this.beltScrollX;
      this.drawGateAndCables();
      if (this.screenMode !== "playing") return;
      this.pollGamepad();
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0 && this.canSpawnNewCard()) {
        this.spawnNextCard();
        const baseInterval = shiftCfg.spawnIntervalSec;
        const endlessFactor = this.stats.endless ? Math.max(0.65, 1 - this.stats.correctCount * 0.012) : 1;
        this.spawnTimer = baseInterval * endlessFactor;
      }
      const activeFront = this.getFrontmostCard();
      for (let i = this.cards.length - 1; i >= 0; i--) {
        const card = this.cards[i];
        if (card.routed) continue;
        if (!card.isDragging) {
          card.x += speed * dt;
          card.y = this.layout.beltY;
          card.container.setPosition(card.x, card.y);
        }
        card.shimmerPhase += dt * 2.1;
        const isFront = card === activeFront;
        this.drawCardChrome(card, isFront);
        if (!card.isDragging && card.x + card.width * 0.35 >= this.layout.beltW) {
          this.handleMissedCard(card);
        }
      }
    }
    update(_time, delta) {
      this.stepSimulation(delta / 1e3);
    }
    // ===================== SCRIPT CARDS & ROUTING =====================
    getCurrentShiftConfig() {
      const idx = import_phaser.default.Math.Clamp(this.stats.shift - 1, 0, SHIFTS.length - 1);
      return SHIFTS[idx];
    }
    buildDeckForShift(shiftNum) {
      const purePool = SCRIPT_BANK.filter((s) => !s.isHybrid && s.minShift <= shiftNum);
      const hybridPool = SCRIPT_BANK.filter((s) => s.isHybrid && s.minShift <= shiftNum);
      const shuffle = (arr) => {
        const copy = [...arr];
        for (let i = copy.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [copy[i], copy[j]] = [copy[j], copy[i]];
        }
        return copy;
      };
      const shuffledPure = shuffle(purePool);
      const shuffledHybrid = shuffle(hybridPool);
      const cfg = this.getCurrentShiftConfig();
      const deck = [];
      const targetLen = 18;
      let pIdx = 0;
      let hIdx = 0;
      for (let i = 0; i < targetLen; i++) {
        const wantHybrid = cfg.hybridChance > 0 && shuffledHybrid.length > 0 && (i === 2 || Math.random() < cfg.hybridChance);
        if (wantHybrid) {
          deck.push(shuffledHybrid[hIdx % shuffledHybrid.length]);
          hIdx++;
        } else {
          deck.push(shuffledPure[pIdx % shuffledPure.length]);
          pIdx++;
        }
      }
      this.scriptDeck = deck;
    }
    canSpawnNewCard() {
      if (this.cards.length >= 3) return false;
      const minSpacing = this.layout.cardW + 24;
      const spawnX = this.layout.cardW * 0.54;
      for (const c of this.cards) {
        if (!c.routed && c.x - spawnX < minSpacing) {
          return false;
        }
      }
      return true;
    }
    spawnNextCard() {
      if (this.scriptDeck.length === 0) {
        this.buildDeckForShift(this.stats.shift);
      }
      const data = this.scriptDeck.shift();
      const L = this.layout;
      const startX = L.cardW * 0.54;
      const startY = L.beltY;
      const container = this.add.container(startX, startY).setDepth(22).setScale(0.88).setAlpha(0);
      this.tweens.add({
        targets: container,
        scaleX: 1,
        scaleY: 1,
        alpha: 1,
        duration: 220,
        ease: "Back.easeOut"
      });
      const bgGfx = this.add.graphics();
      const shimmerGfx = this.add.graphics();
      const padX = L.compact ? 11 : 14;
      const innerW = L.cardW - padX * 2;
      const formatText = this.add.text(-L.cardW * 0.5 + padX, -L.cardH * 0.5 + 10, data.format, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: L.compact ? "11px" : "12px",
        color: data.isHybrid ? "#ffe082" : "#7ee8ff",
        letterSpacing: 1
      }).setOrigin(0, 0);
      const activeBadge = this.add.text(L.cardW * 0.5 - padX, -L.cardH * 0.5 + 10, data.isHybrid ? "\u2728 HYBRID" : "NEXT UP", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: L.compact ? "10px" : "11px",
        color: data.isHybrid ? "#ff9ee0" : "#ffd056"
      }).setOrigin(1, 0);
      const headlineText = this.add.text(-L.cardW * 0.5 + padX, -L.cardH * 0.5 + (L.compact ? 27 : 31), data.headline, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: L.compact ? "14px" : "16px",
        color: "#ffffff",
        wordWrap: { width: innerW, useAdvancedWrap: true },
        lineSpacing: 1
      }).setOrigin(0, 0);
      const bodyTop = headlineText.y + Math.min(headlineText.height, L.compact ? 36 : 44) + 5;
      const bodyText = this.add.text(-L.cardW * 0.5 + padX, bodyTop, data.body, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: L.compact ? "12px" : "13.5px",
        color: "#d4e2f4",
        wordWrap: { width: innerW, useAdvancedWrap: true },
        lineSpacing: 2
      }).setOrigin(0, 0);
      container.add([bgGfx, shimmerGfx, formatText, activeBadge, headlineText, bodyText]);
      const card = {
        id: `${data.id}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        data,
        container,
        bgGfx,
        shimmerGfx,
        activeBadge,
        x: startX,
        y: startY,
        width: L.cardW,
        height: L.cardH,
        shimmerPhase: 0,
        isDragging: false,
        routed: false
      };
      container.setSize(L.cardW, L.cardH);
      container.setInteractive({ draggable: true, useHandCursor: true });
      container.on("dragstart", () => {
        if (this.screenMode !== "playing" || card.routed) return;
        if (card !== this.getFrontmostCard()) return;
        card.isDragging = true;
        container.setDepth(32).setScale(1.04);
      });
      container.on("drag", (_pointer, dragX, dragY) => {
        if (!card.isDragging || card.routed) return;
        container.setPosition(dragX, dragY);
      });
      container.on("dragend", () => {
        if (!card.isDragging || card.routed) return;
        card.isDragging = false;
        container.setDepth(22).setScale(1);
        const matched = this.findDropChannel(container.x, container.y);
        if (matched) {
          this.routeSpecificCard(card, matched);
        } else {
          this.tweens.add({
            targets: container,
            x: card.x,
            y: card.y,
            duration: 140,
            ease: "Cubic.easeOut"
          });
        }
      });
      this.cards.push(card);
      this.drawCardChrome(card, card === this.getFrontmostCard());
      studioAudio.playBeltWhoosh();
    }
    findDropChannel(px, py) {
      const L = this.layout;
      if (px < L.beltW * 0.55) return null;
      let best = null;
      let bestDist = Infinity;
      for (const ch of CHANNEL_ORDER) {
        const m = this.monitors[ch];
        if (!m) continue;
        const dist = import_phaser.default.Math.Distance.Between(px, py, m.baseX, m.baseY);
        if (dist < bestDist) {
          bestDist = dist;
          best = ch;
        }
      }
      return bestDist < Math.max(190, L.w * 0.24) ? best : null;
    }
    drawCardChrome(card, isFront) {
      const hw = card.width * 0.5;
      const hh = card.height * 0.5;
      const g = card.bgGfx;
      g.clear();
      g.fillStyle(33e4, 0.58);
      g.fillRoundedRect(-hw + 4, -hh + 6, card.width, card.height, 14);
      if (card.data.isHybrid && card.data.purposes.length >= 2) {
        const c1 = CHANNELS[card.data.purposes[0]].colorHex;
        const c2 = CHANNELS[card.data.purposes[1]].colorHex;
        const pulse = 0.5 + 0.5 * Math.sin(card.shimmerPhase * 2.2);
        g.lineStyle(8, c1, 0.24 + 0.22 * pulse);
        g.strokeRoundedRect(-hw - 3, -hh - 3, card.width + 6, card.height + 6, 16);
        g.lineStyle(4, c2, 0.32 + 0.3 * (1 - pulse));
        g.strokeRoundedRect(-hw - 1, -hh - 1, card.width + 2, card.height + 2, 15);
      } else if (isFront) {
        g.lineStyle(6, 55807, 0.26);
        g.strokeRoundedRect(-hw - 3, -hh - 3, card.width + 6, card.height + 6, 16);
      }
      g.fillStyle(isFront ? 1450549 : 1120808, 0.98);
      g.fillRoundedRect(-hw, -hh, card.width, card.height, 13);
      g.fillStyle(card.data.isHybrid ? 2497597 : 923430, 0.95);
      g.fillRoundedRect(-hw + 2, -hh + 2, card.width - 4, 26, { tl: 11, tr: 11, bl: 0, br: 0 });
      if (card.data.isHybrid && card.data.purposes.length >= 2) {
        const c1 = CHANNELS[card.data.purposes[0]].colorHex;
        const c2 = CHANNELS[card.data.purposes[1]].colorHex;
        const blendColor = Math.sin(card.shimmerPhase * 2.2) > 0 ? c1 : c2;
        g.lineStyle(isFront ? 3 : 2, blendColor, 0.95);
      } else {
        g.lineStyle(isFront ? 3 : 1.5, isFront ? 58879 : 4545141, isFront ? 0.95 : 0.7);
      }
      g.strokeRoundedRect(-hw, -hh, card.width, card.height, 13);
      card.shimmerGfx.clear();
      if (card.data.isHybrid) {
        const sweep = card.shimmerPhase * 0.45 % 1.6 - 0.3;
        const sx = -hw + sweep * card.width;
        if (sx > -hw - 10 && sx < hw + 10) {
          const x1 = import_phaser.default.Math.Clamp(sx, -hw + 4, hw - 4);
          const x2 = import_phaser.default.Math.Clamp(sx + 26, -hw + 4, hw - 4);
          if (x2 > x1 + 2) {
            card.shimmerGfx.fillStyle(16777215, 0.14);
            card.shimmerGfx.fillRect(x1, -hh + 4, x2 - x1, card.height - 8);
          }
        }
      }
      card.activeBadge.setText(
        card.data.isHybrid ? "\u2728 HYBRID" : isFront ? "\u25B6 ACTIVE" : "INCOMING"
      );
      card.activeBadge.setColor(
        card.data.isHybrid ? "#ff9ee0" : isFront ? "#ffd056" : "#6c829e"
      );
    }
    getFrontmostCard() {
      let front = null;
      for (const c of this.cards) {
        if (c.routed) continue;
        if (!front || c.x > front.x) {
          front = c;
        }
      }
      return front;
    }
    routeActiveScript(channel) {
      if (this.screenMode !== "playing") return;
      this.dialChannel = channel;
      this.dialTargetAngle = CHANNELS[channel].dialAngleDeg;
      studioAudio.playDialClick();
      for (const ch of CHANNEL_ORDER) {
        const m = this.monitors[ch];
        if (m) this.redrawMonitorScreen(m);
      }
      const front = this.getFrontmostCard();
      if (!front) return;
      this.routeSpecificCard(front, channel);
    }
    routeSpecificCard(card, channel) {
      if (card.routed) return;
      card.routed = true;
      card.isDragging = false;
      card.container.disableInteractive();
      this.dialChannel = channel;
      this.dialTargetAngle = CHANNELS[channel].dialAngleDeg;
      this.cableFlashChannel = channel;
      this.cableFlashTimer = 0.55;
      const isCorrect = card.data.purposes.includes(channel);
      const inGateZone = card.x >= this.layout.gateZoneMinX && card.x <= this.layout.gateZoneMaxX;
      const targetMon = this.monitors[channel];
      if (targetMon) {
        this.tweens.add({
          targets: card.container,
          x: targetMon.baseX,
          y: targetMon.baseY,
          scaleX: 0.25,
          scaleY: 0.25,
          alpha: 0,
          duration: 240,
          ease: "Cubic.easeIn",
          onComplete: () => {
            card.container.destroy();
          }
        });
      } else {
        card.container.destroy();
      }
      this.cards = this.cards.filter((c) => c !== card);
      if (isCorrect) {
        this.handleCorrectRoute(card.data, channel, inGateZone);
      } else {
        this.handleMisroute(card.data);
      }
      if (this.screenMode === "playing" && this.cards.length === 0) {
        this.spawnTimer = Math.min(this.spawnTimer, 0.45);
      }
    }
    getStreakMultiplier() {
      return Math.min(3, 1 + Math.floor(this.stats.streak / 3) * 0.5);
    }
    handleCorrectRoute(data, channel, inGateZone) {
      this.stats.correctCount++;
      this.stats.streak++;
      this.stats.bestStreak = Math.max(this.stats.bestStreak, this.stats.streak);
      const mult = this.getStreakMultiplier();
      const basePts = data.isHybrid ? 150 : 100;
      const timingBonus = inGateZone ? 25 : 0;
      const earned = Math.round((basePts + timingBonus) * mult);
      this.stats.score += earned;
      if (this.stats.score > this.stats.highScore) {
        this.stats.highScore = this.stats.score;
        this.callbacks?.onHighScore(this.stats.highScore);
      }
      if (data.isHybrid) {
        this.stats.hybridsSpotted++;
        studioAudio.playHybrid();
        this.showFeedback(
          `\u2728 HYBRID SPOTTED! ${data.explanation}  +${earned}`,
          16752352
        );
      } else {
        studioAudio.playCorrect(this.stats.streak);
        const timingTag = timingBonus > 0 ? " \xB7 GATE BONUS!" : "";
        this.showFeedback(
          `\u2713 ${data.explanation}  +${earned}${timingTag}`,
          CHANNELS[channel].colorHex
        );
      }
      const mon = this.monitors[channel];
      if (mon) {
        mon.flashTimer = 0.85;
        this.redrawMonitorScreen(mon);
        this.tweens.add({
          targets: mon.container,
          scaleX: this.layout.monitorScale * 1.08,
          scaleY: this.layout.monitorScale * 1.08,
          duration: 110,
          yoyo: true,
          ease: "Quad.easeOut"
        });
        this.emitMonitorSparks(mon.baseX, mon.baseY, CHANNELS[channel].colorHex, data.isHybrid ? 22 : 14);
      }
      this.tweens.add({
        targets: this.dialSprite,
        scaleX: this.layout.dialScale * 1.1,
        scaleY: this.layout.dialScale * 1.1,
        duration: 95,
        yoyo: true,
        ease: "Quad.easeOut"
      });
      if (typeof navigator !== "undefined" && navigator.vibrate) {
        navigator.vibrate(15);
      }
      if (!this.stats.endless) {
        this.stats.shiftProgress++;
        if (this.stats.shiftProgress >= this.stats.shiftGoal) {
          this.advanceShift();
        }
      }
      this.refreshHud();
      this.callbacks?.onStateChange(this.screenMode, { ...this.stats });
    }
    handleMisroute(data) {
      const rightNames = data.purposes.map((p) => CHANNELS[p].name).join(" or ");
      this.triggerStaticBurst(
        `SIGNAL GLITCH!`,
        `That script was ${rightNames} (${data.clueLabel})`
      );
    }
    handleMissedCard(card) {
      card.routed = true;
      card.container.destroy();
      this.cards = this.cards.filter((c) => c !== card);
      const rightNames = card.data.purposes.map((p) => CHANNELS[p].name).join(" or ");
      this.triggerStaticBurst(
        `DEAD AIR!`,
        `Script missed the gate! It belonged on ${rightNames}.`
      );
    }
    triggerStaticBurst(title, tip) {
      this.stats.wrongCount++;
      this.stats.streak = 0;
      this.stats.lives = Math.max(0, this.stats.lives - 1);
      studioAudio.playStaticGlitch();
      this.cameras.main.shake(220, 9e-3);
      if (typeof navigator !== "undefined" && navigator.vibrate) {
        navigator.vibrate(45);
      }
      this.staticTimer = 1.35;
      this.staticFrameAccum = 0;
      this.staticBannerText.setText(`\u26A0 ${title}`);
      this.staticSubText.setText(tip);
      this.staticContainer.setAlpha(1).setVisible(true);
      this.drawStaticTearBars();
      this.showFeedback(`\u2717 ${tip}`, 16731501);
      this.refreshHud();
      if (this.stats.lives <= 0) {
        this.endBroadcast("gameover");
      } else {
        this.callbacks?.onStateChange(this.screenMode, { ...this.stats });
      }
    }
    drawStaticTearBars() {
      const L = this.layout;
      this.staticTearGfx.clear();
      for (let i = 0; i < 6; i++) {
        const y = Math.random() * L.h;
        const barH = 4 + Math.random() * 18;
        const color = i % 2 === 0 ? 16777215 : 55807;
        this.staticTearGfx.fillStyle(color, 0.16 + Math.random() * 0.2);
        this.staticTearGfx.fillRect(0, y, L.w, barH);
      }
    }
    advanceShift() {
      if (this.stats.shift >= SHIFTS.length) {
        studioAudio.playShiftComplete();
        this.endBroadcast("victory");
        return;
      }
      this.stats.shift++;
      this.stats.shiftProgress = 0;
      const nextCfg = this.getCurrentShiftConfig();
      this.stats.shiftGoal = nextCfg.scriptCount;
      this.stats.lives = Math.min(this.stats.maxLives, this.stats.lives + 1);
      this.buildDeckForShift(this.stats.shift);
      studioAudio.playShiftComplete();
      const sub = this.stats.shift === 2 ? "\u2728 HYBRIDS INCOMING! Look for dual-glow shimmering scripts!" : "Prime Time pace! Spot clues fast and keep your streak alive!";
      this.showShiftBanner(nextCfg.title, sub);
    }
    endBroadcast(mode) {
      this.screenMode = mode;
      this.clearAllCards();
      this.staticTimer = 0;
      this.staticContainer.setVisible(false);
      this.callbacks?.onStateChange(this.screenMode, { ...this.stats });
    }
    showFeedback(message, accentColor) {
      const L = this.layout;
      this.feedbackText.setFontSize(L.compact ? "13px" : "15px").setText(message);
      const padX = 18;
      const padY = 9;
      const w = Math.min(L.w - 32, this.feedbackText.width + padX * 2);
      const h = this.feedbackText.height + padY * 2;
      this.feedbackBg.clear();
      this.feedbackBg.fillStyle(725536, 0.94);
      this.feedbackBg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
      this.feedbackBg.lineStyle(2, accentColor, 0.85);
      this.feedbackBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
      this.feedbackContainer.setPosition(L.w * 0.5, L.feedbackY).setAlpha(1);
      this.feedbackTimer = 2.6;
    }
    showShiftBanner(title, sub) {
      const L = this.layout;
      this.shiftBannerTitle.setFontSize(L.compact ? "20px" : "26px").setText(title);
      this.shiftBannerSub.setFontSize(L.compact ? "13px" : "15px").setText(sub);
      const w = Math.min(L.w - 40, Math.max(this.shiftBannerTitle.width, this.shiftBannerSub.width) + 48);
      const h = 84;
      this.shiftBannerBg.clear();
      this.shiftBannerBg.fillStyle(791588, 0.94);
      this.shiftBannerBg.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
      this.shiftBannerBg.lineStyle(2.5, 55807, 0.85);
      this.shiftBannerBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
      this.shiftBannerContainer.setPosition(L.w * 0.5, L.hudH + (L.compact ? 44 : 54)).setAlpha(1);
      this.shiftBannerTimer = 2.6;
    }
    emitMonitorSparks(x, y, color, count) {
      const emitter = this.add.particles(x, y, "spark_dot", {
        speed: { min: 65, max: 210 },
        angle: { min: 0, max: 360 },
        scale: { start: 1.1, end: 0 },
        alpha: { start: 1, end: 0 },
        lifespan: { min: 260, max: 520 },
        tint: color,
        blendMode: "ADD",
        emitting: false
      });
      emitter.setDepth(38);
      emitter.explode(count);
      this.time.delayedCall(600, () => emitter.destroy());
    }
    pollGamepad() {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads.find((p) => p && p.connected);
      if (!pad) return;
      const pressed = (idx) => Boolean(pad.buttons[idx]?.pressed);
      const justPressed = (idx) => pressed(idx) && !this.prevGamepadButtons[idx];
      if (justPressed(3) || justPressed(12) || justPressed(14)) {
        this.routeActiveScript("P");
      } else if (justPressed(2) || justPressed(13)) {
        this.routeActiveScript("I");
      } else if (justPressed(1) || justPressed(0) || justPressed(15)) {
        this.routeActiveScript("E");
      }
      this.prevGamepadButtons = pad.buttons.map((b) => Boolean(b?.pressed));
    }
    clearAllCards() {
      for (const c of this.cards) {
        c.container.destroy();
      }
      this.cards = [];
    }
  };

  // src/main.ts
  var HIGH_SCORE_KEY = "channel_pie_high_score";
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
      if (submitter._renderOptions) {
        submitter._renderOptions.wrapFrame = !hwRepeat;
      }
      if (hwRepeat && this.uvMatrix?.quad) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  async function boot() {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    let highScore = await loadState(HIGH_SCORE_KEY, 0);
    if (!Number.isFinite(highScore) || highScore < 0) highScore = 0;
    void studioAudio.init();
    const titleModal = document.getElementById("title-modal");
    const summaryModal = document.getElementById("summary-modal");
    const btnStart = document.getElementById("btn-start");
    const btnReplay = document.getElementById("btn-replay");
    const btnEndless = document.getElementById("btn-endless");
    const controlsHint = document.getElementById("controls-hint");
    const titleBestScore = document.getElementById("title-best-score");
    const summaryBestScore = document.getElementById("summary-best-score");
    const summaryPill = document.getElementById("summary-pill");
    const summaryTitle = document.getElementById("summary-title");
    const summarySubtitle = document.getElementById("summary-subtitle");
    const statScore = document.getElementById("stat-score");
    const statAccuracy = document.getElementById("stat-accuracy");
    const statStreak = document.getElementById("stat-streak");
    const statHybrids = document.getElementById("stat-hybrids");
    if (window.matchMedia?.("(pointer: coarse)").matches) {
      controlsHint.innerHTML = "Tap a glowing <strong>Channel Monitor</strong> or drag a script card to route it!";
    }
    const updateBestScoreLabels = () => {
      const label = highScore > 0 ? `STUDIO RECORD: ${highScore.toLocaleString()} PTS` : "";
      titleBestScore.textContent = label;
      summaryBestScore.textContent = label;
    };
    updateBestScoreLabels();
    const studioScene = new StudioScene();
    let sceneReady = false;
    const startRun = (endless = false) => {
      if (!sceneReady) return;
      titleModal.classList.add("hidden");
      summaryModal.classList.add("hidden");
      studioScene.startBroadcast(endless);
    };
    studioScene.setCallbacks(
      {
        onReady: () => {
          sceneReady = true;
          btnStart.disabled = false;
        },
        onHighScore: (newHigh) => {
          if (newHigh > highScore) {
            highScore = newHigh;
            updateBestScoreLabels();
            void saveState(HIGH_SCORE_KEY, highScore);
          }
        },
        onStateChange: (mode, stats) => {
          if (mode === "gameover" || mode === "victory") {
            const total = stats.correctCount + stats.wrongCount;
            const acc = total > 0 ? Math.round(stats.correctCount / total * 100) : 100;
            statScore.textContent = stats.score.toLocaleString();
            statAccuracy.textContent = `${acc}%`;
            statStreak.textContent = `${stats.bestStreak}`;
            statHybrids.textContent = `${stats.hybridsSpotted}`;
            if (mode === "victory") {
              summaryPill.innerHTML = '<span class="on-air-dot"></span> ALL SHIFTS COMPLETE';
              summaryTitle.textContent = "BROADCAST LEGEND!";
              summarySubtitle.textContent = "You mastered Persuade, Inform, Entertain\u2014and spotted tricky Hybrids!";
              btnEndless.classList.remove("hidden");
            } else {
              summaryPill.innerHTML = '<span class="on-air-dot"></span> SIGNAL LOST';
              summaryTitle.textContent = "OFF AIR!";
              summarySubtitle.textContent = "Too much static knocked the station off air. Ready for another broadcast?";
              btnEndless.classList.add("hidden");
            }
            updateBestScoreLabels();
            summaryModal.classList.remove("hidden");
          }
        }
      },
      highScore
    );
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#0d121a",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      },
      scene: [studioScene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    btnStart.addEventListener("click", () => startRun(false));
    btnReplay.addEventListener("click", () => startRun(false));
    btnEndless.addEventListener("click", () => startRun(true));
    window.addEventListener("keydown", (e) => {
      if (e.code !== "Enter" && e.code !== "Space") return;
      if (!titleModal.classList.contains("hidden") && sceneReady) {
        e.preventDefault();
        startRun(false);
      } else if (!summaryModal.classList.contains("hidden")) {
        e.preventDefault();
        startRun(false);
      }
    });
    registerAutoSave(() => ({ [HIGH_SCORE_KEY]: highScore }), { intervalMs: 15e3 });
    window.game = {
      get state() {
        return studioScene.getStateSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          studioScene.stepSimulation(dt);
        }
      },
      startGame(endless = false) {
        startRun(endless);
      },
      routeChannel(channel) {
        studioScene.routeActiveScript(channel);
      },
      pause() {
        game.scene.pause("StudioScene");
      },
      resume() {
        game.scene.resume("StudioScene");
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVFpcDMySi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NjZW5lcy9TdHVkaW9TY2VuZS50cyIsICIuLi9zcmMvdHlwZXMudHMiLCAiLi4vc3JjL2RhdGEvc2NyaXB0cy50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgU3R1ZGlvU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9TdHVkaW9TY2VuZSc7XG5pbXBvcnQgeyBzdHVkaW9BdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHR5cGUgeyBDaGFubmVsSWQsIEdhbWVTdGF0cywgU2NyZWVuTW9kZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBISUdIX1NDT1JFX0tFWSA9ICdjaGFubmVsX3BpZV9oaWdoX3Njb3JlJztcblxuZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgdW5rbm93biBhcyB7IHJlbmRlck5vZGVzPzogeyBnZXROb2RlPzogKGs6IHN0cmluZykgPT4gdW5rbm93biB9IH0pXG4gICAgPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpIGFzXG4gICAgfCB7IF9yZW5kZXJPcHRpb25zPzogeyB3cmFwRnJhbWU/OiBib29sZWFuIH0gfVxuICAgIHwgdW5kZWZpbmVkO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpIGFzXG4gICAgfCB7XG4gICAgICAgIF9od1JlcGVhdFBhdGNoZWQ/OiBib29sZWFuO1xuICAgICAgICBydW46IChjdHg6IHVua25vd24sIGdvOiB7IGlzQ3JvcHBlZD86IGJvb2xlYW4gfSwgZWw6IHVua25vd24pID0+IHZvaWQ7XG4gICAgICAgIGZyYW1lPzoge1xuICAgICAgICAgIHUwOiBudW1iZXI7XG4gICAgICAgICAgdjA6IG51bWJlcjtcbiAgICAgICAgICB1MTogbnVtYmVyO1xuICAgICAgICAgIHYxOiBudW1iZXI7XG4gICAgICAgICAgc291cmNlPzogeyBnbFRleHR1cmU/OiB7IHdyYXBTOiBudW1iZXI7IHdyYXBUOiBudW1iZXIgfSB9O1xuICAgICAgICB9O1xuICAgICAgICB1dk1hdHJpeD86IHsgcXVhZDogbnVtYmVyW10gfTtcbiAgICAgIH1cbiAgICB8IHVuZGVmaW5lZDtcblxuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCkgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKGN0eDogdW5rbm93biwgZ286IHsgaXNDcm9wcGVkPzogYm9vbGVhbiB9LCBlbDogdW5rbm93bikge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBpZiAoc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zKSB7XG4gICAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIH1cbiAgICBpZiAoaHdSZXBlYXQgJiYgdGhpcy51dk1hdHJpeD8ucXVhZCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIFdhaXQgZm9yIGxvY2FsIG9mZmxpbmUgT0ZMIGZvbnRzIGJlZm9yZSBjcmVhdGluZyBjYW52YXMgdGV4dFxuICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gIH1cblxuICBsZXQgaGlnaFNjb3JlID0gYXdhaXQgbG9hZFN0YXRlPG51bWJlcj4oSElHSF9TQ09SRV9LRVksIDApO1xuICBpZiAoIU51bWJlci5pc0Zpbml0ZShoaWdoU2NvcmUpIHx8IGhpZ2hTY29yZSA8IDApIGhpZ2hTY29yZSA9IDA7XG5cbiAgLy8gUHJlbG9hZCBhdWRpbyBhc3NldHMgaW4gdGhlIGJhY2tncm91bmQgKHVubG9ja3Mgb24gZmlyc3QgdXNlciBnZXN0dXJlKVxuICB2b2lkIHN0dWRpb0F1ZGlvLmluaXQoKTtcblxuICAvLyBET00gb3ZlcmxheSBlbGVtZW50c1xuICBjb25zdCB0aXRsZU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW1vZGFsJykhO1xuICBjb25zdCBzdW1tYXJ5TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1tb2RhbCcpITtcbiAgY29uc3QgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIGNvbnN0IGJ0blJlcGxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVwbGF5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIGNvbnN0IGJ0bkVuZGxlc3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWVuZGxlc3MnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgY29uc3QgY29udHJvbHNIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbnRyb2xzLWhpbnQnKSE7XG4gIGNvbnN0IHRpdGxlQmVzdFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWJlc3Qtc2NvcmUnKSE7XG4gIGNvbnN0IHN1bW1hcnlCZXN0U2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1iZXN0LXNjb3JlJykhO1xuICBjb25zdCBzdW1tYXJ5UGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LXBpbGwnKSE7XG4gIGNvbnN0IHN1bW1hcnlUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LXRpdGxlJykhO1xuICBjb25zdCBzdW1tYXJ5U3VidGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1zdWJ0aXRsZScpITtcbiAgY29uc3Qgc3RhdFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtc2NvcmUnKSE7XG4gIGNvbnN0IHN0YXRBY2N1cmFjeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LWFjY3VyYWN5JykhO1xuICBjb25zdCBzdGF0U3RyZWFrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtc3RyZWFrJykhO1xuICBjb25zdCBzdGF0SHlicmlkcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LWh5YnJpZHMnKSE7XG5cbiAgLy8gRGV2aWNlLWF3YXJlIGNvbnRyb2wgcHJvbXB0IGNvcHlcbiAgaWYgKHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcykge1xuICAgIGNvbnRyb2xzSGludC5pbm5lckhUTUwgPVxuICAgICAgJ1RhcCBhIGdsb3dpbmcgPHN0cm9uZz5DaGFubmVsIE1vbml0b3I8L3N0cm9uZz4gb3IgZHJhZyBhIHNjcmlwdCBjYXJkIHRvIHJvdXRlIGl0ISc7XG4gIH1cblxuICBjb25zdCB1cGRhdGVCZXN0U2NvcmVMYWJlbHMgPSAoKSA9PiB7XG4gICAgY29uc3QgbGFiZWwgPSBoaWdoU2NvcmUgPiAwID8gYFNUVURJTyBSRUNPUkQ6ICR7aGlnaFNjb3JlLnRvTG9jYWxlU3RyaW5nKCl9IFBUU2AgOiAnJztcbiAgICB0aXRsZUJlc3RTY29yZS50ZXh0Q29udGVudCA9IGxhYmVsO1xuICAgIHN1bW1hcnlCZXN0U2NvcmUudGV4dENvbnRlbnQgPSBsYWJlbDtcbiAgfTtcbiAgdXBkYXRlQmVzdFNjb3JlTGFiZWxzKCk7XG5cbiAgY29uc3Qgc3R1ZGlvU2NlbmUgPSBuZXcgU3R1ZGlvU2NlbmUoKTtcbiAgbGV0IHNjZW5lUmVhZHkgPSBmYWxzZTtcblxuICBjb25zdCBzdGFydFJ1biA9IChlbmRsZXNzID0gZmFsc2UpID0+IHtcbiAgICBpZiAoIXNjZW5lUmVhZHkpIHJldHVybjtcbiAgICB0aXRsZU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHN1bW1hcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICBzdHVkaW9TY2VuZS5zdGFydEJyb2FkY2FzdChlbmRsZXNzKTtcbiAgfTtcblxuICBzdHVkaW9TY2VuZS5zZXRDYWxsYmFja3MoXG4gICAge1xuICAgICAgb25SZWFkeTogKCkgPT4ge1xuICAgICAgICBzY2VuZVJlYWR5ID0gdHJ1ZTtcbiAgICAgICAgYnRuU3RhcnQuZGlzYWJsZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBvbkhpZ2hTY29yZTogKG5ld0hpZ2g6IG51bWJlcikgPT4ge1xuICAgICAgICBpZiAobmV3SGlnaCA+IGhpZ2hTY29yZSkge1xuICAgICAgICAgIGhpZ2hTY29yZSA9IG5ld0hpZ2g7XG4gICAgICAgICAgdXBkYXRlQmVzdFNjb3JlTGFiZWxzKCk7XG4gICAgICAgICAgdm9pZCBzYXZlU3RhdGUoSElHSF9TQ09SRV9LRVksIGhpZ2hTY29yZSk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBvblN0YXRlQ2hhbmdlOiAobW9kZTogU2NyZWVuTW9kZSwgc3RhdHM6IEdhbWVTdGF0cykgPT4ge1xuICAgICAgICBpZiAobW9kZSA9PT0gJ2dhbWVvdmVyJyB8fCBtb2RlID09PSAndmljdG9yeScpIHtcbiAgICAgICAgICBjb25zdCB0b3RhbCA9IHN0YXRzLmNvcnJlY3RDb3VudCArIHN0YXRzLndyb25nQ291bnQ7XG4gICAgICAgICAgY29uc3QgYWNjID0gdG90YWwgPiAwID8gTWF0aC5yb3VuZCgoc3RhdHMuY29ycmVjdENvdW50IC8gdG90YWwpICogMTAwKSA6IDEwMDtcblxuICAgICAgICAgIHN0YXRTY29yZS50ZXh0Q29udGVudCA9IHN0YXRzLnNjb3JlLnRvTG9jYWxlU3RyaW5nKCk7XG4gICAgICAgICAgc3RhdEFjY3VyYWN5LnRleHRDb250ZW50ID0gYCR7YWNjfSVgO1xuICAgICAgICAgIHN0YXRTdHJlYWsudGV4dENvbnRlbnQgPSBgJHtzdGF0cy5iZXN0U3RyZWFrfWA7XG4gICAgICAgICAgc3RhdEh5YnJpZHMudGV4dENvbnRlbnQgPSBgJHtzdGF0cy5oeWJyaWRzU3BvdHRlZH1gO1xuXG4gICAgICAgICAgaWYgKG1vZGUgPT09ICd2aWN0b3J5Jykge1xuICAgICAgICAgICAgc3VtbWFyeVBpbGwuaW5uZXJIVE1MID0gJzxzcGFuIGNsYXNzPVwib24tYWlyLWRvdFwiPjwvc3Bhbj4gQUxMIFNISUZUUyBDT01QTEVURSc7XG4gICAgICAgICAgICBzdW1tYXJ5VGl0bGUudGV4dENvbnRlbnQgPSAnQlJPQURDQVNUIExFR0VORCEnO1xuICAgICAgICAgICAgc3VtbWFyeVN1YnRpdGxlLnRleHRDb250ZW50ID1cbiAgICAgICAgICAgICAgJ1lvdSBtYXN0ZXJlZCBQZXJzdWFkZSwgSW5mb3JtLCBFbnRlcnRhaW5cdTIwMTRhbmQgc3BvdHRlZCB0cmlja3kgSHlicmlkcyEnO1xuICAgICAgICAgICAgYnRuRW5kbGVzcy5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc3VtbWFyeVBpbGwuaW5uZXJIVE1MID0gJzxzcGFuIGNsYXNzPVwib24tYWlyLWRvdFwiPjwvc3Bhbj4gU0lHTkFMIExPU1QnO1xuICAgICAgICAgICAgc3VtbWFyeVRpdGxlLnRleHRDb250ZW50ID0gJ09GRiBBSVIhJztcbiAgICAgICAgICAgIHN1bW1hcnlTdWJ0aXRsZS50ZXh0Q29udGVudCA9XG4gICAgICAgICAgICAgICdUb28gbXVjaCBzdGF0aWMga25vY2tlZCB0aGUgc3RhdGlvbiBvZmYgYWlyLiBSZWFkeSBmb3IgYW5vdGhlciBicm9hZGNhc3Q/JztcbiAgICAgICAgICAgIGJ0bkVuZGxlc3MuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgdXBkYXRlQmVzdFNjb3JlTGFiZWxzKCk7XG4gICAgICAgICAgc3VtbWFyeU1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgIH0sXG4gICAgaGlnaFNjb3JlXG4gICk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMGQxMjFhJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIGNhbGxiYWNrczoge1xuICAgICAgcG9zdEJvb3Q6IGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdCxcbiAgICB9LFxuICAgIHNjZW5lOiBbc3R1ZGlvU2NlbmVdLFxuICB9KTtcblxuICAvLyBXZWJHTCBjb250ZXh0IGxvc3Qgc2FmZWd1YXJkXG4gIGdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xuXG4gIC8vIFVJIEJ1dHRvbiBiaW5kaW5nc1xuICBidG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHN0YXJ0UnVuKGZhbHNlKSk7XG4gIGJ0blJlcGxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHN0YXJ0UnVuKGZhbHNlKSk7XG4gIGJ0bkVuZGxlc3MuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBzdGFydFJ1bih0cnVlKSk7XG5cbiAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzIGZvciBTdGFydCAvIFJlcGxheSB3aGVuIG1vZGFsIGlzIG9wZW5cbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgIGlmIChlLmNvZGUgIT09ICdFbnRlcicgJiYgZS5jb2RlICE9PSAnU3BhY2UnKSByZXR1cm47XG4gICAgaWYgKCF0aXRsZU1vZGFsLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgJiYgc2NlbmVSZWFkeSkge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgc3RhcnRSdW4oZmFsc2UpO1xuICAgIH0gZWxzZSBpZiAoIXN1bW1hcnlNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBzdGFydFJ1bihmYWxzZSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBQZXJpb2RpYyAmIHRhYi1jbG9zZSBhdXRvc2F2ZSBvZiBsaWZldGltZSBoaWdoIHNjb3JlXG4gIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gKHsgW0hJR0hfU0NPUkVfS0VZXTogaGlnaFNjb3JlIH0pLCB7IGludGVydmFsTXM6IDE1MDAwIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIGRlYnVnL3N0YXRlIGhhbmRsZSBmb3IgcGYtcGxheXRlc3RcbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIHN0dWRpb1NjZW5lLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHN0dWRpb1NjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHN0YXJ0R2FtZShlbmRsZXNzID0gZmFsc2UpIHtcbiAgICAgIHN0YXJ0UnVuKGVuZGxlc3MpO1xuICAgIH0sXG4gICAgcm91dGVDaGFubmVsKGNoYW5uZWw6IENoYW5uZWxJZCkge1xuICAgICAgc3R1ZGlvU2NlbmUucm91dGVBY3RpdmVTY3JpcHQoY2hhbm5lbCk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIGdhbWUuc2NlbmUucGF1c2UoJ1N0dWRpb1NjZW5lJyk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBnYW1lLnNjZW5lLnJlc3VtZSgnU3R1ZGlvU2NlbmUnKTtcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQge1xuICBDSEFOTkVMUyxcbiAgQ0hBTk5FTF9PUkRFUixcbiAgdHlwZSBDaGFubmVsSWQsXG4gIHR5cGUgR2FtZVN0YXRzLFxuICB0eXBlIFNjcmVlbk1vZGUsXG4gIHR5cGUgU2NyaXB0Q2FyZERhdGEsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IFNDUklQVF9CQU5LLCBTSElGVFMgfSBmcm9tICcuLi9kYXRhL3NjcmlwdHMnO1xuaW1wb3J0IHsgc3R1ZGlvQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5cbmludGVyZmFjZSBBY3RpdmVDYXJkIHtcbiAgaWQ6IHN0cmluZztcbiAgZGF0YTogU2NyaXB0Q2FyZERhdGE7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgYmdHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgc2hpbW1lckdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBhY3RpdmVCYWRnZTogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB3aWR0aDogbnVtYmVyO1xuICBoZWlnaHQ6IG51bWJlcjtcbiAgc2hpbW1lclBoYXNlOiBudW1iZXI7XG4gIGlzRHJhZ2dpbmc6IGJvb2xlYW47XG4gIHJvdXRlZDogYm9vbGVhbjtcbn1cblxuaW50ZXJmYWNlIE1vbml0b3JVSSB7XG4gIGNoYW5uZWw6IENoYW5uZWxJZDtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgc2NyZWVuR2xvdzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBvbkFpckJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIG9uQWlyVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHRpdGxlVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGhpbnRUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAga2V5VGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGhpdFpvbmU6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIGJhc2VYOiBudW1iZXI7XG4gIGJhc2VZOiBudW1iZXI7XG4gIGZsYXNoVGltZXI6IG51bWJlcjtcbiAgaG92ZXJpbmc6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBTdHVkaW9MYXlvdXQge1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbiAgY29tcGFjdDogYm9vbGVhbjtcbiAgaHVkSDogbnVtYmVyO1xuICBiZWx0WDogbnVtYmVyO1xuICBiZWx0WTogbnVtYmVyO1xuICBiZWx0VzogbnVtYmVyO1xuICBiZWx0SDogbnVtYmVyO1xuICBnYXRlWDogbnVtYmVyO1xuICBnYXRlWm9uZU1pblg6IG51bWJlcjtcbiAgZ2F0ZVpvbmVNYXhYOiBudW1iZXI7XG4gIGRpYWxYOiBudW1iZXI7XG4gIGRpYWxZOiBudW1iZXI7XG4gIGRpYWxTY2FsZTogbnVtYmVyO1xuICBtb25pdG9yWDogbnVtYmVyO1xuICBtb25pdG9yWXM6IFJlY29yZDxDaGFubmVsSWQsIG51bWJlcj47XG4gIG1vbml0b3JTY2FsZTogbnVtYmVyO1xuICBjYXJkVzogbnVtYmVyO1xuICBjYXJkSDogbnVtYmVyO1xuICBmZWVkYmFja1k6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBTdHVkaW9TY2VuZUNhbGxiYWNrcyB7XG4gIG9uUmVhZHk6ICgpID0+IHZvaWQ7XG4gIG9uU3RhdGVDaGFuZ2U6IChtb2RlOiBTY3JlZW5Nb2RlLCBzdGF0czogR2FtZVN0YXRzKSA9PiB2b2lkO1xuICBvbkhpZ2hTY29yZTogKG5ld0hpZ2g6IG51bWJlcikgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIFN0dWRpb1NjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBjYWxsYmFja3M/OiBTdHVkaW9TY2VuZUNhbGxiYWNrcztcbiAgcHJpdmF0ZSBzY3JlZW5Nb2RlOiBTY3JlZW5Nb2RlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBzdGF0cyE6IEdhbWVTdGF0cztcblxuICBwcml2YXRlIGxheW91dCE6IFN0dWRpb0xheW91dDtcbiAgcHJpdmF0ZSBpc0NvYXJzZVBvaW50ZXIgPSBmYWxzZTtcblxuICAvLyBXb3JsZCBsYXllcnNcbiAgcHJpdmF0ZSBmbG9vclRpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBiZWx0VGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIGJlbHRNYXNrR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNhYmxlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGdhdGVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZ2F0ZUxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gRGlhbFxuICBwcml2YXRlIGRpYWxTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZGlhbEdsb3dHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZGlhbENoYW5uZWw6IENoYW5uZWxJZCA9ICdJJztcbiAgcHJpdmF0ZSBkaWFsQ3VycmVudEFuZ2xlID0gMDtcbiAgcHJpdmF0ZSBkaWFsVGFyZ2V0QW5nbGUgPSAwO1xuXG4gIC8vIE1vbml0b3JzXG4gIHByaXZhdGUgbW9uaXRvcnM6IFBhcnRpYWw8UmVjb3JkPENoYW5uZWxJZCwgTW9uaXRvclVJPj4gPSB7fTtcblxuICAvLyBBY3RpdmUgY2FyZHMgb24gY29udmV5b3JcbiAgcHJpdmF0ZSBjYXJkczogQWN0aXZlQ2FyZFtdID0gW107XG4gIHByaXZhdGUgc2NyaXB0RGVjazogU2NyaXB0Q2FyZERhdGFbXSA9IFtdO1xuICBwcml2YXRlIHNwYXduVGltZXIgPSAwO1xuICBwcml2YXRlIGJlbHRTY3JvbGxYID0gMDtcbiAgcHJpdmF0ZSBwdWxzZVRpbWUgPSAwO1xuICBwcml2YXRlIGNhYmxlRmxhc2hDaGFubmVsOiBDaGFubmVsSWQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBjYWJsZUZsYXNoVGltZXIgPSAwO1xuXG4gIC8vIEhVRCAoY2FudmFzKVxuICBwcml2YXRlIGh1ZENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgaHVkQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaHVkU2hpZnRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkU2NvcmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkU3RyZWFrVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZFNpZ25hbEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBodWRTaWduYWxMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG11dGVCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBtdXRlQnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG11dGVIaXRab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcblxuICAvLyBGZWVkYmFjayBiYW5uZXJcbiAgcHJpdmF0ZSBmZWVkYmFja0NvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZmVlZGJhY2tCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmZWVkYmFja1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBmZWVkYmFja1RpbWVyID0gMDtcblxuICAvLyBTaGlmdCB0cmFuc2l0aW9uIGJhbm5lclxuICBwcml2YXRlIHNoaWZ0QmFubmVyQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzaGlmdEJhbm5lckJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNoaWZ0QmFubmVyVGl0bGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzaGlmdEJhbm5lclN1YiE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNoaWZ0QmFubmVyVGltZXIgPSAwO1xuXG4gIC8vIFRWIFN0YXRpYyBidXJzdCBvdmVybGF5XG4gIHByaXZhdGUgc3RhdGljQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzdGF0aWNUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgc3RhdGljVGVhckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzdGF0aWNCYW5uZXJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3RhdGljU3ViVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN0YXRpY1RpbWVyID0gMDtcbiAgcHJpdmF0ZSBzdGF0aWNGcmFtZUlkeCA9IDA7XG4gIHByaXZhdGUgc3RhdGljRnJhbWVBY2N1bSA9IDA7XG5cbiAgLy8gR2FtZXBhZCBlZGdlIHRyYWNraW5nXG4gIHByaXZhdGUgcHJldkdhbWVwYWRCdXR0b25zOiBib29sZWFuW10gPSBbXTtcblxuICAvLyBQYXJ0aWNsZSB0ZXh0dXJlIHJlYWR5XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBrZXlIYW5kbGVyc0JvdW5kID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdTdHVkaW9TY2VuZScgfSk7XG4gIH1cblxuICBzZXRDYWxsYmFja3MoY2I6IFN0dWRpb1NjZW5lQ2FsbGJhY2tzLCBpbml0aWFsSGlnaFNjb3JlOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNiO1xuICAgIGlmICh0aGlzLnN0YXRzKSB7XG4gICAgICB0aGlzLnN0YXRzLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuc3RhdHMuaGlnaFNjb3JlLCBpbml0aWFsSGlnaFNjb3JlKTtcbiAgICB9XG4gIH1cblxuICBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMuaXNDb2Fyc2VQb2ludGVyID1cbiAgICAgIHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmXG4gICAgICB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgPT09IHRydWU7XG5cbiAgICB0aGlzLmNhcmRzID0gW107XG4gICAgdGhpcy5zY3JpcHREZWNrID0gW107XG4gICAgdGhpcy5tb25pdG9ycyA9IHt9O1xuICAgIHRoaXMuc3Bhd25UaW1lciA9IDA7XG4gICAgdGhpcy5iZWx0U2Nyb2xsWCA9IDA7XG4gICAgdGhpcy5wdWxzZVRpbWUgPSAwO1xuICAgIHRoaXMuY2FibGVGbGFzaENoYW5uZWwgPSBudWxsO1xuICAgIHRoaXMuY2FibGVGbGFzaFRpbWVyID0gMDtcbiAgICB0aGlzLmZlZWRiYWNrVGltZXIgPSAwO1xuICAgIHRoaXMuc2hpZnRCYW5uZXJUaW1lciA9IDA7XG4gICAgdGhpcy5zdGF0aWNUaW1lciA9IDA7XG4gICAgdGhpcy5zdGF0aWNGcmFtZUlkeCA9IDA7XG4gICAgdGhpcy5zdGF0aWNGcmFtZUFjY3VtID0gMDtcbiAgICB0aGlzLmRpYWxDaGFubmVsID0gJ0knO1xuICAgIHRoaXMuZGlhbEN1cnJlbnRBbmdsZSA9IDA7XG4gICAgdGhpcy5kaWFsVGFyZ2V0QW5nbGUgPSAwO1xuICAgIHRoaXMucHJldkdhbWVwYWRCdXR0b25zID0gW107XG4gICAgdGhpcy5rZXlIYW5kbGVyc0JvdW5kID0gZmFsc2U7XG5cbiAgICB0aGlzLnN0YXRzID0ge1xuICAgICAgc2NvcmU6IDAsXG4gICAgICBoaWdoU2NvcmU6IHRoaXMuc3RhdHM/LmhpZ2hTY29yZSA/PyAwLFxuICAgICAgc3RyZWFrOiAwLFxuICAgICAgYmVzdFN0cmVhazogMCxcbiAgICAgIGxpdmVzOiA1LFxuICAgICAgbWF4TGl2ZXM6IDUsXG4gICAgICBjb3JyZWN0Q291bnQ6IDAsXG4gICAgICB3cm9uZ0NvdW50OiAwLFxuICAgICAgaHlicmlkc1Nwb3R0ZWQ6IDAsXG4gICAgICBzaGlmdDogMSxcbiAgICAgIHNoaWZ0UHJvZ3Jlc3M6IDAsXG4gICAgICBzaGlmdEdvYWw6IFNISUZUU1swXS5zY3JpcHRDb3VudCxcbiAgICAgIGVuZGxlc3M6IGZhbHNlLFxuICAgIH07XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3R1ZGlvX2Zsb29yJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9zdHVkaW9fZmxvb3IucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjb252ZXlvcl90cmFjaycsICdhc3NldHMvc3ByaXRlcy9jb252ZXlvcl90cmFjay5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Jyb2FkY2FzdF9kaWFsJywgJ2Fzc2V0cy9zcHJpdGVzL2Jyb2FkY2FzdF9kaWFsLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3R1ZGlvX21vbml0b3InLCAnYXNzZXRzL3Nwcml0ZXMvc3R1ZGlvX21vbml0b3IucG5nJyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5jcmVhdGVQcm9jZWR1cmFsVGV4dHVyZXMoKTtcbiAgICB0aGlzLmxheW91dCA9IHRoaXMuY29tcHV0ZUxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICAvLyAxLiBTdHVkaW8gZmxvb3JcbiAgICB0aGlzLmZsb29yVGlsZSA9IHRoaXMuYWRkXG4gICAgICAudGlsZVNwcml0ZSgwLCAwLCB0aGlzLmxheW91dC53LCB0aGlzLmxheW91dC5oLCAnc3R1ZGlvX2Zsb29yJylcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXRUaWxlU2NhbGUoMC40NSwgMC40NSlcbiAgICAgIC5zZXRUaW50KDB4YzhkNGU2KVxuICAgICAgLnNldERlcHRoKDApO1xuXG4gICAgLy8gMi4gU2lnbmFsIGNhYmxlcyBsYXllclxuICAgIHRoaXMuY2FibGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQpO1xuXG4gICAgLy8gMy4gQ29udmV5b3IgYmVsdCB0cmFja1xuICAgIHRoaXMuYmVsdFRpbGUgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoXG4gICAgICAgIHRoaXMubGF5b3V0LmJlbHRYLFxuICAgICAgICB0aGlzLmxheW91dC5iZWx0WSxcbiAgICAgICAgdGhpcy5sYXlvdXQuYmVsdFcsXG4gICAgICAgIHRoaXMubGF5b3V0LmJlbHRILFxuICAgICAgICAnY29udmV5b3JfdHJhY2snXG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgIC5zZXREZXB0aCg2KTtcblxuICAgIC8vIEdhdGUgc2Nhbm5lciBvdmVybGF5XG4gICAgdGhpcy5nYXRlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMik7XG4gICAgdGhpcy5nYXRlTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0JST0FEQ0FTVCBHQVRFJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyM4MmVlZmYnLFxuICAgICAgICBzdHJva2U6ICcjMDgxMDFjJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgLnNldERlcHRoKDEzKTtcblxuICAgIC8vIDQuIEJyb2FkY2FzdCBUdW5pbmcgRGlhbFxuICAgIHRoaXMuZGlhbEdsb3dHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE0KTtcbiAgICB0aGlzLmRpYWxTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHRoaXMubGF5b3V0LmRpYWxYLCB0aGlzLmxheW91dC5kaWFsWSwgJ2Jyb2FkY2FzdF9kaWFsJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMTUpO1xuXG4gICAgLy8gNS4gVGhyZWUgQ1JUIENoYW5uZWwgTW9uaXRvcnMgKFAsIEksIEUpXG4gICAgZm9yIChjb25zdCBjaCBvZiBDSEFOTkVMX09SREVSKSB7XG4gICAgICB0aGlzLm1vbml0b3JzW2NoXSA9IHRoaXMuY3JlYXRlTW9uaXRvcihjaCk7XG4gICAgfVxuXG4gICAgLy8gNi4gVG9wIFN0dWRpbyBIVURcbiAgICB0aGlzLmNyZWF0ZUh1ZCgpO1xuXG4gICAgLy8gNy4gRWR1Y2F0aW9uYWwgZmVlZGJhY2sgdG9hc3QgYmFubmVyXG4gICAgdGhpcy5jcmVhdGVGZWVkYmFja0Jhbm5lcigpO1xuXG4gICAgLy8gOC4gU2hpZnQgdHJhbnNpdGlvbiBiYW5uZXJcbiAgICB0aGlzLmNyZWF0ZVNoaWZ0QmFubmVyKCk7XG5cbiAgICAvLyA5LiBUViBTdGF0aWMgYnVyc3Qgb3ZlcmxheSAobWlzcm91dGUgY29uc2VxdWVuY2UpXG4gICAgdGhpcy5jcmVhdGVTdGF0aWNPdmVybGF5KCk7XG5cbiAgICAvLyBBcHBseSBpbml0aWFsIGxheW91dFxuICAgIHRoaXMuYXBwbHlMYXlvdXQoKTtcblxuICAgIC8vIEJpbmQgaW5wdXRcbiAgICB0aGlzLmJpbmRLZXlib2FyZElucHV0KCk7XG5cbiAgICAvLyBSZXNwb25zaXZlIHJlc2l6ZSBsaXN0ZW5lciAoY2xlYW4gdXAgb24gc2h1dGRvd24pXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dCA9IHRoaXMuY29tcHV0ZUxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICAgIHRoaXMuYXBwbHlMYXlvdXQoKTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICAgIHRoaXMucmVzaXplSGFuZGxlciA9IHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIHRoaXMuY2xlYXJBbGxDYXJkcygpO1xuICAgIH0pO1xuXG4gICAgLy8gTm90aWZ5IG1haW4udHMgdGhhdCBzY2VuZSBpcyByZWFkeSBzbyBTdGFydCBidXR0b24gZW5hYmxlc1xuICAgIHRoaXMuY2FsbGJhY2tzPy5vblJlYWR5KCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVByb2NlZHVyYWxUZXh0dXJlcygpOiB2b2lkIHtcbiAgICAvLyBTcGFyayBwYXJ0aWNsZSBkb3RcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdzcGFya19kb3QnKSkge1xuICAgICAgY29uc3QgYyA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKCdzcGFya19kb3QnLCAxNiwgMTYpO1xuICAgICAgaWYgKGMpIHtcbiAgICAgICAgY29uc3QgY3R4ID0gYy5nZXRDb250ZXh0KCk7XG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoOCwgOCwgMSwgOCwgOCwgOCk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwyNTUsMjU1LDEpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNSwgJ3JnYmEoMjU1LDI1NSwyNTUsMC43NSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LDI1NSwyNTUsMCknKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCAxNiwgMTYpO1xuICAgICAgICBjLnJlZnJlc2goKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA0IGZyYW1lcyBvZiBUViBzdGF0aWMgc25vdyBub2lzZSAoMjU2eDI1NiBwb3dlci1vZi10d28pXG4gICAgZm9yIChsZXQgZiA9IDA7IGYgPCA0OyBmKyspIHtcbiAgICAgIGNvbnN0IGtleSA9IGB0dl9zdGF0aWNfJHtmfWA7XG4gICAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKGtleSkpIHtcbiAgICAgICAgY29uc3QgYyA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKGtleSwgMjU2LCAyNTYpO1xuICAgICAgICBpZiAoYykge1xuICAgICAgICAgIGNvbnN0IGN0eCA9IGMuZ2V0Q29udGV4dCgpO1xuICAgICAgICAgIGNvbnN0IGltZyA9IGN0eC5jcmVhdGVJbWFnZURhdGEoMjU2LCAyNTYpO1xuICAgICAgICAgIGNvbnN0IGQgPSBpbWcuZGF0YTtcbiAgICAgICAgICBsZXQgc2VlZCA9IDEzMzcgKyBmICogOTk3MztcbiAgICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGQubGVuZ3RoOyBpICs9IDQpIHtcbiAgICAgICAgICAgIHNlZWQgPSAoc2VlZCAqIDE2NjQ1MjUgKyAxMDEzOTA0MjIzKSA+Pj4gMDtcbiAgICAgICAgICAgIGNvbnN0IHYgPSAoc2VlZCA+Pj4gMjQpICYgMHhmZjtcbiAgICAgICAgICAgIC8vIFN1YnRsZSBDUlQgc2NhbmxpbmUgZGFya2VuaW5nIGV2ZXJ5IDR0aCByb3dcbiAgICAgICAgICAgIGNvbnN0IHJvdyA9IChpID4+IDIpID4+IDg7XG4gICAgICAgICAgICBjb25zdCBzY2FuID0gcm93ICUgMyA9PT0gMCA/IDAuNjggOiAxLjA7XG4gICAgICAgICAgICBjb25zdCBsdW0gPSBNYXRoLmZsb29yKHYgKiBzY2FuKTtcbiAgICAgICAgICAgIGRbaV0gPSBsdW07XG4gICAgICAgICAgICBkW2kgKyAxXSA9IGx1bTtcbiAgICAgICAgICAgIGRbaSArIDJdID0gTWF0aC5taW4oMjU1LCBsdW0gKyAxMik7XG4gICAgICAgICAgICBkW2kgKyAzXSA9IDIxNTtcbiAgICAgICAgICB9XG4gICAgICAgICAgY3R4LnB1dEltYWdlRGF0YShpbWcsIDAsIDApO1xuICAgICAgICAgIGMucmVmcmVzaCgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlTGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogU3R1ZGlvTGF5b3V0IHtcbiAgICBjb25zdCBjb21wYWN0ID0gdyA8IDc2MCB8fCBoIDwgNDUwO1xuICAgIGNvbnN0IGh1ZEggPSBjb21wYWN0ID8gNTAgOiA2MjtcbiAgICBjb25zdCBwbGF5VG9wID0gaHVkSCArIChjb21wYWN0ID8gMTAgOiAxOCk7XG4gICAgY29uc3QgcGxheUJvdHRvbSA9IGggLSAoY29tcGFjdCA/IDU0IDogNzQpO1xuICAgIGNvbnN0IHBsYXlIID0gTWF0aC5tYXgoMjIwLCBwbGF5Qm90dG9tIC0gcGxheVRvcCk7XG4gICAgY29uc3QgY2VudGVyWSA9IHBsYXlUb3AgKyBwbGF5SCAqIDAuNTtcblxuICAgIC8vIFJpZ2h0IGNvbHVtbiBmb3IgMyBtb25pdG9yc1xuICAgIGNvbnN0IG1vbml0b3JTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKFxuICAgICAgTWF0aC5taW4oKHcgKiAwLjIyKSAvIDMwMCwgKHBsYXlIIC8gMy4xNSkgLyAyNjIpLFxuICAgICAgMC4zNCxcbiAgICAgIDAuNzJcbiAgICApO1xuICAgIGNvbnN0IG1vbml0b3JEaXNwbGF5VyA9IDMwMCAqIG1vbml0b3JTY2FsZTtcbiAgICBjb25zdCBtb25pdG9yWCA9IHcgLSBNYXRoLm1heChtb25pdG9yRGlzcGxheVcgKiAwLjU4LCBjb21wYWN0ID8gNzQgOiAxMTIpIC0gKGNvbXBhY3QgPyA4IDogMTgpO1xuICAgIGNvbnN0IG1vblNwYWNpbmcgPSBNYXRoLm1pbihwbGF5SCAqIDAuMzMsIGNvbXBhY3QgPyAxMDQgOiAxNzIpO1xuICAgIGNvbnN0IG1vbml0b3JZczogUmVjb3JkPENoYW5uZWxJZCwgbnVtYmVyPiA9IHtcbiAgICAgIFA6IGNlbnRlclkgLSBtb25TcGFjaW5nLFxuICAgICAgSTogY2VudGVyWSxcbiAgICAgIEU6IGNlbnRlclkgKyBtb25TcGFjaW5nLFxuICAgIH07XG5cbiAgICAvLyBEaWFsIGJldHdlZW4gY29udmV5b3IgZ2F0ZSBhbmQgbW9uaXRvcnNcbiAgICBjb25zdCBkaWFsU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLm1pbih3IC8gMTI4MCwgaCAvIDcyMCkgKiAwLjM0LCAwLjIsIDAuMzgpO1xuICAgIGNvbnN0IGRpYWxSYWRpdXMgPSAxNjAgKiBkaWFsU2NhbGU7XG4gICAgY29uc3QgZGlhbFggPSBtb25pdG9yWCAtIG1vbml0b3JEaXNwbGF5VyAqIDAuNTUgLSBkaWFsUmFkaXVzIC0gKGNvbXBhY3QgPyAyMiA6IDQ0KTtcbiAgICBjb25zdCBkaWFsWSA9IGNlbnRlclk7XG5cbiAgICAvLyBDb252ZXlvciBiZWx0IHJ1bnMgZnJvbSBsZWZ0IGVkZ2UgdG8ganVzdCBiZWZvcmUgdGhlIGRpYWxcbiAgICBjb25zdCBiZWx0WCA9IDA7XG4gICAgY29uc3QgYmVsdFcgPSBNYXRoLm1heCgyMDAsIGRpYWxYIC0gZGlhbFJhZGl1cyAtIChjb21wYWN0ID8gMTAgOiAyMCkpO1xuICAgIGNvbnN0IGJlbHRIID0gUGhhc2VyLk1hdGguQ2xhbXAocGxheUggKiAoY29tcGFjdCA/IDAuNTggOiAwLjQ4KSwgMTQ4LCAyNTApO1xuICAgIGNvbnN0IGJlbHRZID0gY2VudGVyWTtcblxuICAgIGNvbnN0IGNhcmRXID0gUGhhc2VyLk1hdGguQ2xhbXAoYmVsdFcgKiAoY29tcGFjdCA/IDAuNTIgOiAwLjQ0KSwgMTk2LCAzMDApO1xuICAgIGNvbnN0IGNhcmRIID0gUGhhc2VyLk1hdGguQ2xhbXAoYmVsdEggKiAwLjc4LCAxMTgsIDE3NCk7XG5cbiAgICBjb25zdCBnYXRlWCA9IGJlbHRXIC0gY2FyZFcgKiAwLjUyIC0gMTI7XG4gICAgY29uc3QgZ2F0ZVpvbmVNaW5YID0gZ2F0ZVggLSBjYXJkVyAqIDAuNDI7XG4gICAgY29uc3QgZ2F0ZVpvbmVNYXhYID0gYmVsdFcgLSAxNDtcblxuICAgIGNvbnN0IGZlZWRiYWNrWSA9IGggLSAoY29tcGFjdCA/IDI4IDogMzgpO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIHcsXG4gICAgICBoLFxuICAgICAgY29tcGFjdCxcbiAgICAgIGh1ZEgsXG4gICAgICBiZWx0WCxcbiAgICAgIGJlbHRZLFxuICAgICAgYmVsdFcsXG4gICAgICBiZWx0SCxcbiAgICAgIGdhdGVYLFxuICAgICAgZ2F0ZVpvbmVNaW5YLFxuICAgICAgZ2F0ZVpvbmVNYXhYLFxuICAgICAgZGlhbFgsXG4gICAgICBkaWFsWSxcbiAgICAgIGRpYWxTY2FsZSxcbiAgICAgIG1vbml0b3JYLFxuICAgICAgbW9uaXRvcllzLFxuICAgICAgbW9uaXRvclNjYWxlLFxuICAgICAgY2FyZFcsXG4gICAgICBjYXJkSCxcbiAgICAgIGZlZWRiYWNrWSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVNb25pdG9yKGNoOiBDaGFubmVsSWQpOiBNb25pdG9yVUkge1xuICAgIGNvbnN0IG1ldGEgPSBDSEFOTkVMU1tjaF07XG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDE4KTtcblxuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzdHVkaW9fbW9uaXRvcicpLnNldE9yaWdpbigwLjUsIDAuNzIpO1xuICAgIGNvbnN0IHNjcmVlbkdsb3cgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IG9uQWlyQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgY29uc3Qgb25BaXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xMzgsICdPTiBBSVInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIHN0cm9rZTogJyMwOTBkMTQnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXRBbHBoYSgwLjQ1KTtcblxuICAgIGNvbnN0IHRpdGxlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMTYsIGAke21ldGEuaWR9IFx1MDBCNyAke21ldGEubmFtZX1gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjVweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIHN0cm9rZTogJyMwODEwMWMnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb25zdCBoaW50VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAxOCwgbWV0YS5zaG9ydEhpbnQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgY29sb3I6IG1ldGEuZ2xvd0NzcyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIGNvbnN0IGtleUxhYmVsID0gdGhpcy5pc0NvYXJzZVBvaW50ZXIgPyAnVEFQIFRPIFJPVVRFJyA6IGBbJHttZXRhLm51bWJlcn1dIC8gWyR7bWV0YS5pZH1dYDtcbiAgICBjb25zdCBrZXlUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDUwLCBrZXlMYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBjb2xvcjogJyNkY2U4ZjgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgY29uc3QgaGl0Wm9uZSA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDYsIDMwNCwgMjYwLCAweGZmZmZmZiwgMC4wMDEpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgY29udGFpbmVyLmFkZChbc3ByaXRlLCBzY3JlZW5HbG93LCBvbkFpckJnLCBvbkFpclRleHQsIHRpdGxlVGV4dCwgaGludFRleHQsIGtleVRleHQsIGhpdFpvbmVdKTtcblxuICAgIGNvbnN0IHVpOiBNb25pdG9yVUkgPSB7XG4gICAgICBjaGFubmVsOiBjaCxcbiAgICAgIGNvbnRhaW5lcixcbiAgICAgIHNwcml0ZSxcbiAgICAgIHNjcmVlbkdsb3csXG4gICAgICBvbkFpckJnLFxuICAgICAgb25BaXJUZXh0LFxuICAgICAgdGl0bGVUZXh0LFxuICAgICAgaGludFRleHQsXG4gICAgICBrZXlUZXh0LFxuICAgICAgaGl0Wm9uZSxcbiAgICAgIGJhc2VYOiAwLFxuICAgICAgYmFzZVk6IDAsXG4gICAgICBmbGFzaFRpbWVyOiAwLFxuICAgICAgaG92ZXJpbmc6IGZhbHNlLFxuICAgIH07XG5cbiAgICBoaXRab25lLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgIHVpLmhvdmVyaW5nID0gdHJ1ZTtcbiAgICAgIHRoaXMucmVkcmF3TW9uaXRvclNjcmVlbih1aSk7XG4gICAgfSk7XG4gICAgaGl0Wm9uZS5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICAgIHVpLmhvdmVyaW5nID0gZmFsc2U7XG4gICAgICB0aGlzLnJlZHJhd01vbml0b3JTY3JlZW4odWkpO1xuICAgIH0pO1xuICAgIGhpdFpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuTW9kZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLnJvdXRlQWN0aXZlU2NyaXB0KGNoKTtcbiAgICB9KTtcblxuICAgIHRoaXMucmVkcmF3TW9uaXRvclNjcmVlbih1aSk7XG4gICAgcmV0dXJuIHVpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdNb25pdG9yU2NyZWVuKHVpOiBNb25pdG9yVUkpOiB2b2lkIHtcbiAgICBjb25zdCBtZXRhID0gQ0hBTk5FTFNbdWkuY2hhbm5lbF07XG4gICAgY29uc3QgaXNGbGFzaGluZyA9IHVpLmZsYXNoVGltZXIgPiAwO1xuICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSB0aGlzLmRpYWxDaGFubmVsID09PSB1aS5jaGFubmVsO1xuXG4gICAgLy8gU2NyZWVuIGFyZWEgaW5zaWRlIHN0dWRpb19tb25pdG9yLnBuZyB3aXRoIG9yaWdpbiAoMC41LCAwLjcyKSAtPiBjZW50ZXJlZCBhdCB5PSsxMCwgfjIxOHgxNThcbiAgICB1aS5zY3JlZW5HbG93LmNsZWFyKCk7XG4gICAgY29uc3QgZmlsbEFscGhhID0gaXNGbGFzaGluZyA/IDAuNTIgOiB1aS5ob3ZlcmluZyA/IDAuMzQgOiBpc1NlbGVjdGVkID8gMC4yNCA6IDAuMTQ7XG4gICAgdWkuc2NyZWVuR2xvdy5maWxsU3R5bGUobWV0YS5jb2xvckhleCwgZmlsbEFscGhhKTtcbiAgICB1aS5zY3JlZW5HbG93LmZpbGxSb3VuZGVkUmVjdCgtMTA4LCAtNjgsIDIxNiwgMTU0LCAxOCk7XG5cbiAgICBjb25zdCBzdHJva2VBbHBoYSA9IGlzRmxhc2hpbmcgPyAxLjAgOiB1aS5ob3ZlcmluZyB8fCBpc1NlbGVjdGVkID8gMC45MiA6IDAuNTU7XG4gICAgdWkuc2NyZWVuR2xvdy5saW5lU3R5bGUoaXNGbGFzaGluZyA/IDYgOiA0LCBtZXRhLmNvbG9ySGV4LCBzdHJva2VBbHBoYSk7XG4gICAgdWkuc2NyZWVuR2xvdy5zdHJva2VSb3VuZGVkUmVjdCgtMTA4LCAtNjgsIDIxNiwgMTU0LCAxOCk7XG5cbiAgICAvLyBPTiBBSVIgcGlsbCBqdXN0IGFib3ZlIHRoZSByZWQgdGFsbHkgYmVhY29uIGRvbWVcbiAgICB1aS5vbkFpckJnLmNsZWFyKCk7XG4gICAgaWYgKGlzRmxhc2hpbmcpIHtcbiAgICAgIHVpLm9uQWlyQmcuZmlsbFN0eWxlKG1ldGEuY29sb3JIZXgsIDAuOTUpO1xuICAgICAgdWkub25BaXJCZy5maWxsUm91bmRlZFJlY3QoLTUyLCAtMTU0LCAxMDQsIDMwLCAxMCk7XG4gICAgICB1aS5vbkFpclRleHQuc2V0QWxwaGEoMSkuc2V0Q29sb3IoJyMwOTEwMWEnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdWkub25BaXJCZy5maWxsU3R5bGUoMHgxNDFkMmIsIDAuODgpO1xuICAgICAgdWkub25BaXJCZy5maWxsUm91bmRlZFJlY3QoLTUyLCAtMTU0LCAxMDQsIDMwLCAxMCk7XG4gICAgICB1aS5vbkFpckJnLmxpbmVTdHlsZSgyLCBtZXRhLmNvbG9ySGV4LCAwLjQ1KTtcbiAgICAgIHVpLm9uQWlyQmcuc3Ryb2tlUm91bmRlZFJlY3QoLTUyLCAtMTU0LCAxMDQsIDMwLCAxMCk7XG4gICAgICB1aS5vbkFpclRleHQuc2V0QWxwaGEoMC41Mikuc2V0Q29sb3IoJyNmZmZmZmYnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg0MCk7XG4gICAgdGhpcy5odWRCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICB0aGlzLmh1ZFNoaWZ0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0hJRlQgMSBcdTAwQjcgMC84Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyM4MmVlZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMuaHVkU2NvcmVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTQ09SRSAwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5odWRTdHJlYWtUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZDA1NicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLmh1ZFNpZ25hbExhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTSUdOQUwnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI2E4YmRkNicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwLjUpO1xuXG4gICAgdGhpcy5odWRTaWduYWxHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgdGhpcy5tdXRlQnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMubXV0ZUJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NGWCBPTicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZTZmMGZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMubXV0ZUhpdFpvbmUgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCA2NiwgNDQsIDB4ZmZmZmZmLCAwLjAwMSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICB0aGlzLm11dGVIaXRab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHN0dWRpb0F1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMuaHVkQmcsXG4gICAgICB0aGlzLmh1ZFNoaWZ0VGV4dCxcbiAgICAgIHRoaXMuaHVkU2NvcmVUZXh0LFxuICAgICAgdGhpcy5odWRTdHJlYWtUZXh0LFxuICAgICAgdGhpcy5odWRTaWduYWxMYWJlbCxcbiAgICAgIHRoaXMuaHVkU2lnbmFsR2Z4LFxuICAgICAgdGhpcy5tdXRlQnRuQmcsXG4gICAgICB0aGlzLm11dGVCdG5UZXh0LFxuICAgICAgdGhpcy5tdXRlSGl0Wm9uZSxcbiAgICBdKTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUZlZWRiYWNrQmFubmVyKCk6IHZvaWQge1xuICAgIHRoaXMuZmVlZGJhY2tDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMzUpLnNldEFscGhhKDApO1xuICAgIHRoaXMuZmVlZGJhY2tCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5mZWVkYmFja1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMuZmVlZGJhY2tDb250YWluZXIuYWRkKFt0aGlzLmZlZWRiYWNrQmcsIHRoaXMuZmVlZGJhY2tUZXh0XSk7XG4gICAgdGhpcy5mZWVkYmFja0NvbnRhaW5lci5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVNoaWZ0QmFubmVyKCk6IHZvaWQge1xuICAgIHRoaXMuc2hpZnRCYW5uZXJDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNDUpLnNldEFscGhhKDApO1xuICAgIHRoaXMuc2hpZnRCYW5uZXJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5zaGlmdEJhbm5lclRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xMiwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyNnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLnNoaWZ0QmFubmVyU3ViID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDE4LCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBjb2xvcjogJyNhOGU4ZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMuc2hpZnRCYW5uZXJDb250YWluZXIuYWRkKFt0aGlzLnNoaWZ0QmFubmVyQmcsIHRoaXMuc2hpZnRCYW5uZXJUaXRsZSwgdGhpcy5zaGlmdEJhbm5lclN1Yl0pO1xuICAgIHRoaXMuc2hpZnRCYW5uZXJDb250YWluZXIuc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVTdGF0aWNPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMuc3RhdGljQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDUwKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnN0YXRpY1RpbGUgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoMCwgMCwgMTI4MCwgNzIwLCAndHZfc3RhdGljXzAnKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldEFscGhhKDAuNjgpO1xuICAgIHRoaXMuc3RhdGljVGVhckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5zdGF0aWNCYW5uZXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdcdTI2QTAgU0lHTkFMIEdMSVRDSCEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMzJweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmNGQ2ZCcsXG4gICAgICAgIHN0cm9rZTogJyMwOTBkMTQnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5zdGF0aWNTdWJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMTAsMTYsMjgsMC44OCknLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDE0LCB5OiA4IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLnN0YXRpY0NvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5zdGF0aWNUaWxlLFxuICAgICAgdGhpcy5zdGF0aWNUZWFyR2Z4LFxuICAgICAgdGhpcy5zdGF0aWNCYW5uZXJUZXh0LFxuICAgICAgdGhpcy5zdGF0aWNTdWJUZXh0LFxuICAgIF0pO1xuICAgIHRoaXMuc3RhdGljQ29udGFpbmVyLnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlMYXlvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuXG4gICAgLy8gRmxvb3JcbiAgICB0aGlzLmZsb29yVGlsZS5zZXRTaXplKEwudywgTC5oKTtcblxuICAgIC8vIENvbnZleW9yIGJlbHRcbiAgICBjb25zdCBiZWx0VGlsZVNjYWxlID0gTC5iZWx0SCAvIDUxMjtcbiAgICB0aGlzLmJlbHRUaWxlXG4gICAgICAuc2V0UG9zaXRpb24oTC5iZWx0WCwgTC5iZWx0WSlcbiAgICAgIC5zZXRTaXplKEwuYmVsdFcsIEwuYmVsdEgpXG4gICAgICAuc2V0VGlsZVNjYWxlKGJlbHRUaWxlU2NhbGUsIGJlbHRUaWxlU2NhbGUpO1xuXG4gICAgLy8gRGlhbFxuICAgIHRoaXMuZGlhbFNwcml0ZS5zZXRQb3NpdGlvbihMLmRpYWxYLCBMLmRpYWxZKS5zZXRTY2FsZShMLmRpYWxTY2FsZSk7XG5cbiAgICAvLyBNb25pdG9yc1xuICAgIGZvciAoY29uc3QgY2ggb2YgQ0hBTk5FTF9PUkRFUikge1xuICAgICAgY29uc3QgbSA9IHRoaXMubW9uaXRvcnNbY2hdO1xuICAgICAgaWYgKCFtKSBjb250aW51ZTtcbiAgICAgIG0uYmFzZVggPSBMLm1vbml0b3JYO1xuICAgICAgbS5iYXNlWSA9IEwubW9uaXRvcllzW2NoXTtcbiAgICAgIG0uY29udGFpbmVyLnNldFBvc2l0aW9uKG0uYmFzZVgsIG0uYmFzZVkpLnNldFNjYWxlKEwubW9uaXRvclNjYWxlKTtcbiAgICB9XG5cbiAgICAvLyBHYXRlIGdyYXBoaWNzICYgbGFiZWxcbiAgICB0aGlzLmRyYXdHYXRlQW5kQ2FibGVzKCk7XG4gICAgdGhpcy5nYXRlTGFiZWwuc2V0UG9zaXRpb24oTC5nYXRlWCwgTC5iZWx0WSAtIEwuYmVsdEggKiAwLjUgLSA0KTtcbiAgICB0aGlzLmdhdGVMYWJlbC5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpO1xuXG4gICAgLy8gSFVEIGxheW91dFxuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuXG4gICAgLy8gRmVlZGJhY2sgJiBiYW5uZXJzXG4gICAgdGhpcy5mZWVkYmFja0NvbnRhaW5lci5zZXRQb3NpdGlvbihMLmJlbHRXICogMC41NSwgTC5mZWVkYmFja1kpO1xuICAgIHRoaXMuc2hpZnRCYW5uZXJDb250YWluZXIuc2V0UG9zaXRpb24oTC53ICogMC41LCBMLmggKiAwLjQyKTtcblxuICAgIC8vIFN0YXRpYyBvdmVybGF5XG4gICAgdGhpcy5zdGF0aWNUaWxlLnNldFNpemUoTC53LCBMLmgpO1xuICAgIHRoaXMuc3RhdGljQmFubmVyVGV4dC5zZXRQb3NpdGlvbihMLncgKiAwLjUsIEwuaCAqIDAuNDQpO1xuICAgIHRoaXMuc3RhdGljU3ViVGV4dC5zZXRQb3NpdGlvbihMLncgKiAwLjUsIEwuaCAqIDAuNTQpO1xuXG4gICAgLy8gUmVwb3NpdGlvbiBleGlzdGluZyBjYXJkcyBjbGVhbmx5IG9udG8gYmVsdFlcbiAgICBmb3IgKGNvbnN0IGNhcmQgb2YgdGhpcy5jYXJkcykge1xuICAgICAgaWYgKCFjYXJkLmlzRHJhZ2dpbmcgJiYgIWNhcmQucm91dGVkKSB7XG4gICAgICAgIGNhcmQueSA9IEwuYmVsdFk7XG4gICAgICAgIGNhcmQuY29udGFpbmVyLnNldFBvc2l0aW9uKGNhcmQueCwgY2FyZC55KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdHYXRlQW5kQ2FibGVzKCk6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcblxuICAgIC8vIDEuIFNpZ25hbCBjYWJsZXMgZnJvbSBCcm9hZGNhc3QgRGlhbCB0byB0aGUgMyBNb25pdG9yc1xuICAgIHRoaXMuY2FibGVHZnguY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IGNoIG9mIENIQU5ORUxfT1JERVIpIHtcbiAgICAgIGNvbnN0IG1ldGEgPSBDSEFOTkVMU1tjaF07XG4gICAgICBjb25zdCB0YXJnZXRZID0gTC5tb25pdG9yWXNbY2hdO1xuICAgICAgY29uc3QgdGFyZ2V0WCA9IEwubW9uaXRvclggLSAxMzAgKiBMLm1vbml0b3JTY2FsZTtcbiAgICAgIGNvbnN0IGlzTGl0ID0gdGhpcy5jYWJsZUZsYXNoQ2hhbm5lbCA9PT0gY2ggJiYgdGhpcy5jYWJsZUZsYXNoVGltZXIgPiAwO1xuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IHRoaXMuZGlhbENoYW5uZWwgPT09IGNoO1xuXG4gICAgICAvLyBPdXRlciBkYXJrIGNvbmR1aXRcbiAgICAgIHRoaXMuY2FibGVHZngubGluZVN0eWxlKEwuY29tcGFjdCA/IDggOiAxMiwgMHgwZDE1MjIsIDAuOTUpO1xuICAgICAgdGhpcy5kcmF3Q2FibGVQYXRoKHRoaXMuY2FibGVHZngsIEwuZGlhbFgsIEwuZGlhbFksIHRhcmdldFgsIHRhcmdldFkpO1xuXG4gICAgICAvLyBJbm5lciBuZW9uIHNpZ25hbCBsaW5lXG4gICAgICBjb25zdCBhbHBoYSA9IGlzTGl0ID8gMS4wIDogaXNTZWxlY3RlZCA/IDAuNzggOiAwLjM0O1xuICAgICAgY29uc3Qgd2lkdGggPSBpc0xpdCA/IChMLmNvbXBhY3QgPyA1IDogNykgOiBpc1NlbGVjdGVkID8gNCA6IDIuNTtcbiAgICAgIHRoaXMuY2FibGVHZngubGluZVN0eWxlKHdpZHRoLCBtZXRhLmNvbG9ySGV4LCBhbHBoYSk7XG4gICAgICB0aGlzLmRyYXdDYWJsZVBhdGgodGhpcy5jYWJsZUdmeCwgTC5kaWFsWCwgTC5kaWFsWSwgdGFyZ2V0WCwgdGFyZ2V0WSk7XG4gICAgfVxuXG4gICAgLy8gQ29uZHVpdCBmcm9tIGNvbnZleW9yIGdhdGUgdG8gZGlhbFxuICAgIHRoaXMuY2FibGVHZngubGluZVN0eWxlKEwuY29tcGFjdCA/IDEwIDogMTQsIDB4MGUxNzI2LCAwLjk1KTtcbiAgICB0aGlzLmNhYmxlR2Z4LmJlZ2luUGF0aCgpO1xuICAgIHRoaXMuY2FibGVHZngubW92ZVRvKEwuYmVsdFcgLSA2LCBMLmJlbHRZKTtcbiAgICB0aGlzLmNhYmxlR2Z4LmxpbmVUbyhMLmRpYWxYLCBMLmRpYWxZKTtcbiAgICB0aGlzLmNhYmxlR2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgIGNvbnN0IGFjdGl2ZU1ldGEgPSBDSEFOTkVMU1t0aGlzLmRpYWxDaGFubmVsXTtcbiAgICB0aGlzLmNhYmxlR2Z4LmxpbmVTdHlsZSgzLjUsIGFjdGl2ZU1ldGEuY29sb3JIZXgsIDAuNzUpO1xuICAgIHRoaXMuY2FibGVHZnguYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5jYWJsZUdmeC5tb3ZlVG8oTC5iZWx0VyAtIDYsIEwuYmVsdFkpO1xuICAgIHRoaXMuY2FibGVHZngubGluZVRvKEwuZGlhbFgsIEwuZGlhbFkpO1xuICAgIHRoaXMuY2FibGVHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gMi4gQnJvYWRjYXN0IEdhdGUgdGFyZ2V0IHpvbmUgb24gY29udmV5b3JcbiAgICB0aGlzLmdhdGVHZnguY2xlYXIoKTtcbiAgICBjb25zdCB6b25lVyA9IE1hdGgubWF4KDQ0LCBMLmdhdGVab25lTWF4WCAtIEwuZ2F0ZVpvbmVNaW5YKTtcbiAgICBjb25zdCB6b25lSCA9IEwuYmVsdEggKiAwLjg2O1xuICAgIGNvbnN0IHB1bHNlID0gMC41NSArIDAuMyAqIE1hdGguc2luKHRoaXMucHVsc2VUaW1lICogNSk7XG5cbiAgICB0aGlzLmdhdGVHZnguZmlsbFN0eWxlKDB4MDBkOWZmLCAwLjA4ICsgMC4wNSAqIHB1bHNlKTtcbiAgICB0aGlzLmdhdGVHZnguZmlsbFJvdW5kZWRSZWN0KEwuZ2F0ZVpvbmVNaW5YLCBMLmJlbHRZIC0gem9uZUggKiAwLjUsIHpvbmVXLCB6b25lSCwgMTApO1xuXG4gICAgdGhpcy5nYXRlR2Z4LmxpbmVTdHlsZSgyLjUsIDB4MDBkOWZmLCAwLjU1ICsgMC4zNSAqIHB1bHNlKTtcbiAgICB0aGlzLmdhdGVHZnguc3Ryb2tlUm91bmRlZFJlY3QoTC5nYXRlWm9uZU1pblgsIEwuYmVsdFkgLSB6b25lSCAqIDAuNSwgem9uZVcsIHpvbmVILCAxMCk7XG5cbiAgICAvLyBSZWQgZGFuZ2VyIGxpbmUgYXQgdmVyeSBlbmQgb2YgYmVsdFxuICAgIHRoaXMuZ2F0ZUdmeC5saW5lU3R5bGUoNCwgMHhmZjRkNmQsIDAuODUpO1xuICAgIHRoaXMuZ2F0ZUdmeC5iZWdpblBhdGgoKTtcbiAgICB0aGlzLmdhdGVHZngubW92ZVRvKEwuYmVsdFcgLSA0LCBMLmJlbHRZIC0gTC5iZWx0SCAqIDAuNDQpO1xuICAgIHRoaXMuZ2F0ZUdmeC5saW5lVG8oTC5iZWx0VyAtIDQsIEwuYmVsdFkgKyBMLmJlbHRIICogMC40NCk7XG4gICAgdGhpcy5nYXRlR2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIERpYWwgb3V0ZXIgaGFsb1xuICAgIHRoaXMuZGlhbEdsb3dHZnguY2xlYXIoKTtcbiAgICBjb25zdCBkaWFsUiA9IDE2NiAqIEwuZGlhbFNjYWxlO1xuICAgIHRoaXMuZGlhbEdsb3dHZngubGluZVN0eWxlKDQsIGFjdGl2ZU1ldGEuY29sb3JIZXgsIDAuNjUpO1xuICAgIHRoaXMuZGlhbEdsb3dHZnguc3Ryb2tlQ2lyY2xlKEwuZGlhbFgsIEwuZGlhbFksIGRpYWxSKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NhYmxlUGF0aChcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgeDE6IG51bWJlcixcbiAgICB5MTogbnVtYmVyLFxuICAgIHgyOiBudW1iZXIsXG4gICAgeTI6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBtaWRYID0geDEgKyAoeDIgLSB4MSkgKiAwLjQyO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8oeDEsIHkxKTtcbiAgICBnLmxpbmVUbyhtaWRYLCB5MSk7XG4gICAgZy5saW5lVG8obWlkWCArIDE0LCB5Mik7XG4gICAgZy5saW5lVG8oeDIsIHkyKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaEh1ZCgpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgaCA9IEwuaHVkSDtcblxuICAgIHRoaXMuaHVkQmcuY2xlYXIoKTtcbiAgICB0aGlzLmh1ZEJnLmZpbGxTdHlsZSgweDBhMTAxYiwgMC45Mik7XG4gICAgdGhpcy5odWRCZy5maWxsUmVjdCgwLCAwLCBMLncsIGgpO1xuICAgIHRoaXMuaHVkQmcubGluZVN0eWxlKDIsIDB4MDBkOWZmLCAwLjM1KTtcbiAgICB0aGlzLmh1ZEJnLmJlZ2luUGF0aCgpO1xuICAgIHRoaXMuaHVkQmcubW92ZVRvKDAsIGgpO1xuICAgIHRoaXMuaHVkQmcubGluZVRvKEwudywgaCk7XG4gICAgdGhpcy5odWRCZy5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBLZWVwIGxlZnQgSFVEIGNsZWFyIG9mIHRvcC1sZWZ0IGhvc3QgUGxheSBtZW51ICg1NnB4IHNhZmUgaW5zZXQgb24gY29tcGFjdC9tb2JpbGUpXG4gICAgY29uc3QgbGVmdFBhZCA9IEwuY29tcGFjdCA/IDU4IDogMjQ7XG4gICAgY29uc3Qgc2hpZnRMYWJlbCA9IHRoaXMuc3RhdHMuZW5kbGVzc1xuICAgICAgPyBgT1ZFUlRJTUUgXHUwMEI3ICR7dGhpcy5zdGF0cy5jb3JyZWN0Q291bnR9IEFJUkVEYFxuICAgICAgOiBgU0hJRlQgJHt0aGlzLnN0YXRzLnNoaWZ0fS8ke1NISUZUUy5sZW5ndGh9IFx1MDBCNyAke3RoaXMuc3RhdHMuc2hpZnRQcm9ncmVzc30vJHt0aGlzLnN0YXRzLnNoaWZ0R29hbH1gO1xuXG4gICAgdGhpcy5odWRTaGlmdFRleHRcbiAgICAgIC5zZXRQb3NpdGlvbihsZWZ0UGFkLCBoICogMC41KVxuICAgICAgLnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcxM3B4JyA6ICcxNnB4JylcbiAgICAgIC5zZXRUZXh0KHNoaWZ0TGFiZWwpO1xuXG4gICAgdGhpcy5odWRTY29yZVRleHRcbiAgICAgIC5zZXRQb3NpdGlvbihMLncgKiAwLjUsIHRoaXMuc3RhdHMuc3RyZWFrID49IDIgPyBoICogMC4zNiA6IGggKiAwLjUpXG4gICAgICAuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gJzE2cHgnIDogJzIxcHgnKVxuICAgICAgLnNldFRleHQoYFNDT1JFICR7dGhpcy5zdGF0cy5zY29yZS50b0xvY2FsZVN0cmluZygpfWApO1xuXG4gICAgaWYgKHRoaXMuc3RhdHMuc3RyZWFrID49IDIpIHtcbiAgICAgIGNvbnN0IG11bHQgPSB0aGlzLmdldFN0cmVha011bHRpcGxpZXIoKTtcbiAgICAgIHRoaXMuaHVkU3RyZWFrVGV4dFxuICAgICAgICAuc2V0UG9zaXRpb24oTC53ICogMC41LCBoICogMC43MilcbiAgICAgICAgLnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JylcbiAgICAgICAgLnNldFRleHQoYFNUUkVBSyAke3RoaXMuc3RhdHMuc3RyZWFrfSAgKHgke211bHQudG9GaXhlZCgxKX0pYClcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaHVkU3RyZWFrVGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG5cbiAgICAvLyBNdXRlIGJ1dHRvbiBvbiBmYXIgcmlnaHRcbiAgICBjb25zdCBtdXRlWCA9IEwudyAtIChMLmNvbXBhY3QgPyA0MCA6IDQ4KTtcbiAgICBjb25zdCBtdXRlWSA9IGggKiAwLjU7XG4gICAgY29uc3QgbXV0ZVcgPSBMLmNvbXBhY3QgPyA1OCA6IDY4O1xuICAgIGNvbnN0IG11dGVIID0gMzQ7XG4gICAgY29uc3QgbXV0ZWQgPSBzdHVkaW9BdWRpby5pc011dGVkKCk7XG5cbiAgICB0aGlzLm11dGVCdG5CZy5jbGVhcigpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLmZpbGxTdHlsZShtdXRlZCA/IDB4M2IxZjJiIDogMHgxNjI0MzYsIDAuOTUpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLmZpbGxSb3VuZGVkUmVjdChtdXRlWCAtIG11dGVXIC8gMiwgbXV0ZVkgLSBtdXRlSCAvIDIsIG11dGVXLCBtdXRlSCwgOCk7XG4gICAgdGhpcy5tdXRlQnRuQmcubGluZVN0eWxlKDEuNSwgbXV0ZWQgPyAweGZmNGQ2ZCA6IDB4MDBkOWZmLCAwLjY1KTtcbiAgICB0aGlzLm11dGVCdG5CZy5zdHJva2VSb3VuZGVkUmVjdChtdXRlWCAtIG11dGVXIC8gMiwgbXV0ZVkgLSBtdXRlSCAvIDIsIG11dGVXLCBtdXRlSCwgOCk7XG5cbiAgICB0aGlzLm11dGVCdG5UZXh0XG4gICAgICAuc2V0UG9zaXRpb24obXV0ZVgsIG11dGVZKVxuICAgICAgLnNldFRleHQobXV0ZWQgPyAnTVVURUQnIDogJ0FVRElPJylcbiAgICAgIC5zZXRDb2xvcihtdXRlZCA/ICcjZmY4ZmEzJyA6ICcjZTZmMGZmJyk7XG4gICAgdGhpcy5tdXRlSGl0Wm9uZS5zZXRQb3NpdGlvbihtdXRlWCwgbXV0ZVkpLnNldFNpemUoTWF0aC5tYXgoNDQsIG11dGVXKSwgNDQpO1xuXG4gICAgLy8gU2lnbmFsIHN0cmVuZ3RoIGJhcnMgKGxpdmVzKSB0byB0aGUgbGVmdCBvZiBNdXRlIGJ1dHRvblxuICAgIGNvbnN0IGJhcnNSaWdodCA9IG11dGVYIC0gbXV0ZVcgLyAyIC0gKEwuY29tcGFjdCA/IDEyIDogMTgpO1xuICAgIGNvbnN0IGJhclcgPSBMLmNvbXBhY3QgPyA5IDogMTI7XG4gICAgY29uc3QgYmFyR2FwID0gNDtcbiAgICBjb25zdCB0b3RhbEJhcnNXID0gdGhpcy5zdGF0cy5tYXhMaXZlcyAqIChiYXJXICsgYmFyR2FwKSAtIGJhckdhcDtcbiAgICBjb25zdCBiYXJzU3RhcnRYID0gYmFyc1JpZ2h0IC0gdG90YWxCYXJzVztcblxuICAgIHRoaXMuaHVkU2lnbmFsR2Z4LmNsZWFyKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnN0YXRzLm1heExpdmVzOyBpKyspIHtcbiAgICAgIGNvbnN0IGZpbGxlZCA9IGkgPCB0aGlzLnN0YXRzLmxpdmVzO1xuICAgICAgY29uc3QgYmFySCA9IDEwICsgaSAqIChMLmNvbXBhY3QgPyAzIDogNCk7XG4gICAgICBjb25zdCBieCA9IGJhcnNTdGFydFggKyBpICogKGJhclcgKyBiYXJHYXApO1xuICAgICAgY29uc3QgYnkgPSBoICogMC41ICsgKEwuY29tcGFjdCA/IDExIDogMTQpIC0gYmFySDtcbiAgICAgIGNvbnN0IGNvbG9yID1cbiAgICAgICAgdGhpcy5zdGF0cy5saXZlcyA8PSAxID8gMHhmZjRkNmQgOiB0aGlzLnN0YXRzLmxpdmVzIDw9IDIgPyAweGZmYjcwMyA6IDB4MmRlMzliO1xuXG4gICAgICB0aGlzLmh1ZFNpZ25hbEdmeC5maWxsU3R5bGUoZmlsbGVkID8gY29sb3IgOiAweDI2MzI0NCwgZmlsbGVkID8gMC45OCA6IDAuNzUpO1xuICAgICAgdGhpcy5odWRTaWduYWxHZnguZmlsbFJvdW5kZWRSZWN0KGJ4LCBieSwgYmFyVywgYmFySCwgMyk7XG4gICAgfVxuXG4gICAgdGhpcy5odWRTaWduYWxMYWJlbFxuICAgICAgLnNldFBvc2l0aW9uKGJhcnNTdGFydFggLSA4LCBoICogMC41KVxuICAgICAgLnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JylcbiAgICAgIC5zZXRWaXNpYmxlKEwudyA+IDU0MCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRLZXlib2FyZElucHV0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmtleUhhbmRsZXJzQm91bmQgfHwgIXRoaXMuaW5wdXQua2V5Ym9hcmQpIHJldHVybjtcbiAgICB0aGlzLmtleUhhbmRsZXJzQm91bmQgPSB0cnVlO1xuXG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZC5vbigna2V5ZG93bicsIChldmVudDogS2V5Ym9hcmRFdmVudCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuTW9kZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBjb25zdCBjb2RlID0gZXZlbnQuY29kZTtcbiAgICAgIGlmIChjb2RlID09PSAnRGlnaXQxJyB8fCBjb2RlID09PSAnTnVtcGFkMScgfHwgY29kZSA9PT0gJ0tleVAnIHx8IGNvZGUgPT09ICdBcnJvd0xlZnQnIHx8IGNvZGUgPT09ICdBcnJvd1VwJykge1xuICAgICAgICBldmVudC5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnJvdXRlQWN0aXZlU2NyaXB0KCdQJyk7XG4gICAgICB9IGVsc2UgaWYgKGNvZGUgPT09ICdEaWdpdDInIHx8IGNvZGUgPT09ICdOdW1wYWQyJyB8fCBjb2RlID09PSAnS2V5SScgfHwgY29kZSA9PT0gJ0Fycm93RG93bicpIHtcbiAgICAgICAgZXZlbnQucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5yb3V0ZUFjdGl2ZVNjcmlwdCgnSScpO1xuICAgICAgfSBlbHNlIGlmIChjb2RlID09PSAnRGlnaXQzJyB8fCBjb2RlID09PSAnTnVtcGFkMycgfHwgY29kZSA9PT0gJ0tleUUnIHx8IGNvZGUgPT09ICdBcnJvd1JpZ2h0Jykge1xuICAgICAgICBldmVudC5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnJvdXRlQWN0aXZlU2NyaXB0KCdFJyk7XG4gICAgICB9IGVsc2UgaWYgKGNvZGUgPT09ICdLZXlNJykge1xuICAgICAgICBzdHVkaW9BdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09IFBVQkxJQyBHQU1FUExBWSBBUEkgPT09PT09PT09PT09PT09PT09PT09XG5cbiAgc3RhcnRCcm9hZGNhc3QoZW5kbGVzcyA9IGZhbHNlKTogdm9pZCB7XG4gICAgc3R1ZGlvQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmNsZWFyQWxsQ2FyZHMoKTtcblxuICAgIHRoaXMuc3RhdHMgPSB7XG4gICAgICBzY29yZTogMCxcbiAgICAgIGhpZ2hTY29yZTogdGhpcy5zdGF0cy5oaWdoU2NvcmUsXG4gICAgICBzdHJlYWs6IDAsXG4gICAgICBiZXN0U3RyZWFrOiAwLFxuICAgICAgbGl2ZXM6IDUsXG4gICAgICBtYXhMaXZlczogNSxcbiAgICAgIGNvcnJlY3RDb3VudDogMCxcbiAgICAgIHdyb25nQ291bnQ6IDAsXG4gICAgICBoeWJyaWRzU3BvdHRlZDogMCxcbiAgICAgIHNoaWZ0OiBlbmRsZXNzID8gMyA6IDEsXG4gICAgICBzaGlmdFByb2dyZXNzOiAwLFxuICAgICAgc2hpZnRHb2FsOiBlbmRsZXNzID8gOTk5IDogU0hJRlRTWzBdLnNjcmlwdENvdW50LFxuICAgICAgZW5kbGVzcyxcbiAgICB9O1xuXG4gICAgdGhpcy5zY3JlZW5Nb2RlID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc3RhdGljVGltZXIgPSAwO1xuICAgIHRoaXMuc3RhdGljQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuZmVlZGJhY2tUaW1lciA9IDA7XG4gICAgdGhpcy5mZWVkYmFja0NvbnRhaW5lci5zZXRBbHBoYSgwKTtcblxuICAgIHRoaXMuYnVpbGREZWNrRm9yU2hpZnQodGhpcy5zdGF0cy5zaGlmdCk7XG4gICAgdGhpcy5zcGF3blRpbWVyID0gMC4yNTsgLy8gU3Bhd24gZmlyc3Qgc2NyaXB0IGltbWVkaWF0ZWx5XG4gICAgdGhpcy5yZWZyZXNoSHVkKCk7XG5cbiAgICBjb25zdCBzaGlmdENmZyA9IHRoaXMuZ2V0Q3VycmVudFNoaWZ0Q29uZmlnKCk7XG4gICAgdGhpcy5zaG93U2hpZnRCYW5uZXIoXG4gICAgICBlbmRsZXNzID8gJ09WRVJUSU1FIFJVU0ghJyA6IHNoaWZ0Q2ZnLnRpdGxlLFxuICAgICAgZW5kbGVzc1xuICAgICAgICA/ICdOb24tc3RvcCBicm9hZGNhc3Qgd2l0aCBIeWJyaWRzISBIb3cgaGlnaCBjYW4geW91IHNjb3JlPydcbiAgICAgICAgOiAnUm91dGUgZWFjaCBzY3JpcHQgdG8gUGVyc3VhZGUgKFApLCBJbmZvcm0gKEkpLCBvciBFbnRlcnRhaW4gKEUpISdcbiAgICApO1xuXG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uU3RhdGVDaGFuZ2UodGhpcy5zY3JlZW5Nb2RlLCB7IC4uLnRoaXMuc3RhdHMgfSk7XG4gIH1cblxuICBnZXRTdGF0ZVNuYXBzaG90KCk6IHtcbiAgICBzY3JlZW46IFNjcmVlbk1vZGU7XG4gICAgc2NvcmU6IG51bWJlcjtcbiAgICBoaWdoU2NvcmU6IG51bWJlcjtcbiAgICBsaXZlczogbnVtYmVyO1xuICAgIHN0cmVhazogbnVtYmVyO1xuICAgIHNoaWZ0OiBudW1iZXI7XG4gICAgYWN0aXZlU2NyaXB0SWQ6IHN0cmluZyB8IG51bGw7XG4gICAgYWN0aXZlU2NyaXB0UHVycG9zZXM6IENoYW5uZWxJZFtdO1xuICAgIGlzSHlicmlkQWN0aXZlOiBib29sZWFuO1xuICAgIHBsYXllcjogeyBkaWFsQ2hhbm5lbDogQ2hhbm5lbElkOyBtdXRlZDogYm9vbGVhbiB9O1xuICB9IHtcbiAgICBjb25zdCBhY3RpdmUgPSB0aGlzLmdldEZyb250bW9zdENhcmQoKTtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbk1vZGUsXG4gICAgICBzY29yZTogdGhpcy5zdGF0cy5zY29yZSxcbiAgICAgIGhpZ2hTY29yZTogdGhpcy5zdGF0cy5oaWdoU2NvcmUsXG4gICAgICBsaXZlczogdGhpcy5zdGF0cy5saXZlcyxcbiAgICAgIHN0cmVhazogdGhpcy5zdGF0cy5zdHJlYWssXG4gICAgICBzaGlmdDogdGhpcy5zdGF0cy5zaGlmdCxcbiAgICAgIGFjdGl2ZVNjcmlwdElkOiBhY3RpdmU/LmRhdGEuaWQgPz8gbnVsbCxcbiAgICAgIGFjdGl2ZVNjcmlwdFB1cnBvc2VzOiBhY3RpdmUgPyBbLi4uYWN0aXZlLmRhdGEucHVycG9zZXNdIDogW10sXG4gICAgICBpc0h5YnJpZEFjdGl2ZTogYWN0aXZlPy5kYXRhLmlzSHlicmlkID8/IGZhbHNlLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIGRpYWxDaGFubmVsOiB0aGlzLmRpYWxDaGFubmVsLFxuICAgICAgICBtdXRlZDogc3R1ZGlvQXVkaW8uaXNNdXRlZCgpLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgc3RlcFNpbXVsYXRpb24oZHRTZWM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMCwgZHRTZWMpKTtcbiAgICB0aGlzLnB1bHNlVGltZSArPSBkdDtcblxuICAgIC8vIFNtb290aGx5IHJvdGF0ZSBkaWFsIHRvd2FyZCB0YXJnZXQgYW5nbGVcbiAgICBjb25zdCBkaWZmID0gdGhpcy5kaWFsVGFyZ2V0QW5nbGUgLSB0aGlzLmRpYWxDdXJyZW50QW5nbGU7XG4gICAgdGhpcy5kaWFsQ3VycmVudEFuZ2xlICs9IGRpZmYgKiBNYXRoLm1pbigxLCBkdCAqIDE2KTtcbiAgICB0aGlzLmRpYWxTcHJpdGUuc2V0QW5nbGUodGhpcy5kaWFsQ3VycmVudEFuZ2xlKTtcblxuICAgIC8vIENhYmxlIGZsYXNoIHRpbWVyXG4gICAgaWYgKHRoaXMuY2FibGVGbGFzaFRpbWVyID4gMCkge1xuICAgICAgdGhpcy5jYWJsZUZsYXNoVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmNhYmxlRmxhc2hUaW1lciAtIGR0KTtcbiAgICB9XG5cbiAgICAvLyBNb25pdG9yIE9OIEFJUiBmbGFzaCB0aW1lcnNcbiAgICBmb3IgKGNvbnN0IGNoIG9mIENIQU5ORUxfT1JERVIpIHtcbiAgICAgIGNvbnN0IG0gPSB0aGlzLm1vbml0b3JzW2NoXTtcbiAgICAgIGlmICghbSkgY29udGludWU7XG4gICAgICBpZiAobS5mbGFzaFRpbWVyID4gMCkge1xuICAgICAgICBtLmZsYXNoVGltZXIgPSBNYXRoLm1heCgwLCBtLmZsYXNoVGltZXIgLSBkdCk7XG4gICAgICAgIGlmIChtLmZsYXNoVGltZXIgPT09IDApIHtcbiAgICAgICAgICB0aGlzLnJlZHJhd01vbml0b3JTY3JlZW4obSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBGZWVkYmFjayBiYW5uZXIgZmFkZVxuICAgIGlmICh0aGlzLmZlZWRiYWNrVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmZlZWRiYWNrVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmZlZWRiYWNrVGltZXIgLSBkdCk7XG4gICAgICBjb25zdCBhbHBoYSA9IHRoaXMuZmVlZGJhY2tUaW1lciA8IDAuMzUgPyB0aGlzLmZlZWRiYWNrVGltZXIgLyAwLjM1IDogMTtcbiAgICAgIHRoaXMuZmVlZGJhY2tDb250YWluZXIuc2V0QWxwaGEoYWxwaGEpO1xuICAgIH1cblxuICAgIC8vIFNoaWZ0IGJhbm5lciBmYWRlXG4gICAgaWYgKHRoaXMuc2hpZnRCYW5uZXJUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuc2hpZnRCYW5uZXJUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuc2hpZnRCYW5uZXJUaW1lciAtIGR0KTtcbiAgICAgIGNvbnN0IGFscGhhID0gdGhpcy5zaGlmdEJhbm5lclRpbWVyIDwgMC40ID8gdGhpcy5zaGlmdEJhbm5lclRpbWVyIC8gMC40IDogMTtcbiAgICAgIHRoaXMuc2hpZnRCYW5uZXJDb250YWluZXIuc2V0QWxwaGEoYWxwaGEpO1xuICAgIH1cblxuICAgIC8vIFN0YXRpYyBidXJzdCBvdmVybGF5IHVwZGF0ZVxuICAgIGlmICh0aGlzLnN0YXRpY1RpbWVyID4gMCkge1xuICAgICAgdGhpcy5zdGF0aWNUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuc3RhdGljVGltZXIgLSBkdCk7XG4gICAgICB0aGlzLnN0YXRpY0ZyYW1lQWNjdW0gKz0gZHQ7XG4gICAgICBpZiAodGhpcy5zdGF0aWNGcmFtZUFjY3VtID49IDAuMDQ1KSB7XG4gICAgICAgIHRoaXMuc3RhdGljRnJhbWVBY2N1bSA9IDA7XG4gICAgICAgIHRoaXMuc3RhdGljRnJhbWVJZHggPSAodGhpcy5zdGF0aWNGcmFtZUlkeCArIDEpICUgNDtcbiAgICAgICAgdGhpcy5zdGF0aWNUaWxlLnNldFRleHR1cmUoYHR2X3N0YXRpY18ke3RoaXMuc3RhdGljRnJhbWVJZHh9YCk7XG4gICAgICAgIHRoaXMuc3RhdGljVGlsZS50aWxlUG9zaXRpb25YID0gTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogMjU2KTtcbiAgICAgICAgdGhpcy5zdGF0aWNUaWxlLnRpbGVQb3NpdGlvblkgPSBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAyNTYpO1xuICAgICAgICB0aGlzLmRyYXdTdGF0aWNUZWFyQmFycygpO1xuICAgICAgfVxuICAgICAgY29uc3QgZmFkZSA9IHRoaXMuc3RhdGljVGltZXIgPCAwLjMgPyB0aGlzLnN0YXRpY1RpbWVyIC8gMC4zIDogMTtcbiAgICAgIHRoaXMuc3RhdGljQ29udGFpbmVyLnNldEFscGhhKGZhZGUpO1xuICAgICAgaWYgKHRoaXMuc3RhdGljVGltZXIgPT09IDApIHtcbiAgICAgICAgdGhpcy5zdGF0aWNDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU2Nyb2xsIGNvbnZleW9yIGJlbHQgKGFtYmllbnQgZXZlbiBvbiB0aXRsZSBzY3JlZW4hKVxuICAgIGNvbnN0IHNoaWZ0Q2ZnID0gdGhpcy5nZXRDdXJyZW50U2hpZnRDb25maWcoKTtcbiAgICBjb25zdCBzcGVlZCA9XG4gICAgICB0aGlzLnNjcmVlbk1vZGUgPT09ICdwbGF5aW5nJ1xuICAgICAgICA/IHNoaWZ0Q2ZnLmJlbHRTcGVlZFB4UGVyU2VjICsgKHRoaXMuc3RhdHMuZW5kbGVzcyA/IE1hdGgubWluKDM0LCB0aGlzLnN0YXRzLmNvcnJlY3RDb3VudCAqIDAuOSkgOiAwKVxuICAgICAgICA6IDI0O1xuXG4gICAgY29uc3QgYmVsdFNjYWxlID0gdGhpcy5sYXlvdXQuYmVsdEggLyA1MTI7XG4gICAgdGhpcy5iZWx0U2Nyb2xsWCAtPSAoc3BlZWQgLyBNYXRoLm1heCgwLjE1LCBiZWx0U2NhbGUpKSAqIGR0O1xuICAgIHRoaXMuYmVsdFRpbGUudGlsZVBvc2l0aW9uWCA9IHRoaXMuYmVsdFNjcm9sbFg7XG5cbiAgICB0aGlzLmRyYXdHYXRlQW5kQ2FibGVzKCk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW5Nb2RlICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIHRoaXMucG9sbEdhbWVwYWQoKTtcblxuICAgIC8vIFNwYXduIGluY29taW5nIHNjcmlwdHMgd2hlbiB0aGVyZSBpcyByb29tIG9uIHRoZSBiZWx0XG4gICAgdGhpcy5zcGF3blRpbWVyIC09IGR0O1xuICAgIGlmICh0aGlzLnNwYXduVGltZXIgPD0gMCAmJiB0aGlzLmNhblNwYXduTmV3Q2FyZCgpKSB7XG4gICAgICB0aGlzLnNwYXduTmV4dENhcmQoKTtcbiAgICAgIGNvbnN0IGJhc2VJbnRlcnZhbCA9IHNoaWZ0Q2ZnLnNwYXduSW50ZXJ2YWxTZWM7XG4gICAgICBjb25zdCBlbmRsZXNzRmFjdG9yID0gdGhpcy5zdGF0cy5lbmRsZXNzXG4gICAgICAgID8gTWF0aC5tYXgoMC42NSwgMSAtIHRoaXMuc3RhdHMuY29ycmVjdENvdW50ICogMC4wMTIpXG4gICAgICAgIDogMTtcbiAgICAgIHRoaXMuc3Bhd25UaW1lciA9IGJhc2VJbnRlcnZhbCAqIGVuZGxlc3NGYWN0b3I7XG4gICAgfVxuXG4gICAgLy8gTW92ZSB1bnJvdXRlZCBjYXJkcyByaWdodHdhcmQgYWxvbmcgdGhlIGNvbnZleW9yIGJlbHRcbiAgICBjb25zdCBhY3RpdmVGcm9udCA9IHRoaXMuZ2V0RnJvbnRtb3N0Q2FyZCgpO1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmNhcmRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBjYXJkID0gdGhpcy5jYXJkc1tpXTtcbiAgICAgIGlmIChjYXJkLnJvdXRlZCkgY29udGludWU7XG5cbiAgICAgIGlmICghY2FyZC5pc0RyYWdnaW5nKSB7XG4gICAgICAgIGNhcmQueCArPSBzcGVlZCAqIGR0O1xuICAgICAgICBjYXJkLnkgPSB0aGlzLmxheW91dC5iZWx0WTtcbiAgICAgICAgY2FyZC5jb250YWluZXIuc2V0UG9zaXRpb24oY2FyZC54LCBjYXJkLnkpO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgaHlicmlkIGR1YWwtZ2xvdyAmIHNoaW1tZXIgKyBhY3RpdmUgZm9jdXMgaGlnaGxpZ2h0XG4gICAgICBjYXJkLnNoaW1tZXJQaGFzZSArPSBkdCAqIDIuMTtcbiAgICAgIGNvbnN0IGlzRnJvbnQgPSBjYXJkID09PSBhY3RpdmVGcm9udDtcbiAgICAgIHRoaXMuZHJhd0NhcmRDaHJvbWUoY2FyZCwgaXNGcm9udCk7XG5cbiAgICAgIC8vIE1pc3NlZCBjYXJkIGZlbGwgb2ZmIHRoZSBlbmQgb2YgdGhlIGNvbnZleW9yIGJlbHQhXG4gICAgICBpZiAoIWNhcmQuaXNEcmFnZ2luZyAmJiBjYXJkLnggKyBjYXJkLndpZHRoICogMC4zNSA+PSB0aGlzLmxheW91dC5iZWx0Vykge1xuICAgICAgICB0aGlzLmhhbmRsZU1pc3NlZENhcmQoY2FyZCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGRlbHRhIC8gMTAwMCk7XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PT0gU0NSSVBUIENBUkRTICYgUk9VVElORyA9PT09PT09PT09PT09PT09PT09PT1cblxuICBwcml2YXRlIGdldEN1cnJlbnRTaGlmdENvbmZpZygpIHtcbiAgICBjb25zdCBpZHggPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnN0YXRzLnNoaWZ0IC0gMSwgMCwgU0hJRlRTLmxlbmd0aCAtIDEpO1xuICAgIHJldHVybiBTSElGVFNbaWR4XTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGREZWNrRm9yU2hpZnQoc2hpZnROdW06IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHB1cmVQb29sID0gU0NSSVBUX0JBTksuZmlsdGVyKChzKSA9PiAhcy5pc0h5YnJpZCAmJiBzLm1pblNoaWZ0IDw9IHNoaWZ0TnVtKTtcbiAgICBjb25zdCBoeWJyaWRQb29sID0gU0NSSVBUX0JBTksuZmlsdGVyKChzKSA9PiBzLmlzSHlicmlkICYmIHMubWluU2hpZnQgPD0gc2hpZnROdW0pO1xuXG4gICAgY29uc3Qgc2h1ZmZsZSA9IDxULD4oYXJyOiBUW10pOiBUW10gPT4ge1xuICAgICAgY29uc3QgY29weSA9IFsuLi5hcnJdO1xuICAgICAgZm9yIChsZXQgaSA9IGNvcHkubGVuZ3RoIC0gMTsgaSA+IDA7IGktLSkge1xuICAgICAgICBjb25zdCBqID0gTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogKGkgKyAxKSk7XG4gICAgICAgIFtjb3B5W2ldLCBjb3B5W2pdXSA9IFtjb3B5W2pdLCBjb3B5W2ldXTtcbiAgICAgIH1cbiAgICAgIHJldHVybiBjb3B5O1xuICAgIH07XG5cbiAgICBjb25zdCBzaHVmZmxlZFB1cmUgPSBzaHVmZmxlKHB1cmVQb29sKTtcbiAgICBjb25zdCBzaHVmZmxlZEh5YnJpZCA9IHNodWZmbGUoaHlicmlkUG9vbCk7XG4gICAgY29uc3QgY2ZnID0gdGhpcy5nZXRDdXJyZW50U2hpZnRDb25maWcoKTtcbiAgICBjb25zdCBkZWNrOiBTY3JpcHRDYXJkRGF0YVtdID0gW107XG5cbiAgICAvLyBFbnN1cmUgYmFsYW5jZWQgbWl4IGFuZCBndWFyYW50ZWVkIGh5YnJpZHMgb24gU2hpZnQgMitcbiAgICBjb25zdCB0YXJnZXRMZW4gPSAxODtcbiAgICBsZXQgcElkeCA9IDA7XG4gICAgbGV0IGhJZHggPSAwO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGFyZ2V0TGVuOyBpKyspIHtcbiAgICAgIGNvbnN0IHdhbnRIeWJyaWQgPVxuICAgICAgICBjZmcuaHlicmlkQ2hhbmNlID4gMCAmJlxuICAgICAgICBzaHVmZmxlZEh5YnJpZC5sZW5ndGggPiAwICYmXG4gICAgICAgIChpID09PSAyIHx8IE1hdGgucmFuZG9tKCkgPCBjZmcuaHlicmlkQ2hhbmNlKTtcbiAgICAgIGlmICh3YW50SHlicmlkKSB7XG4gICAgICAgIGRlY2sucHVzaChzaHVmZmxlZEh5YnJpZFtoSWR4ICUgc2h1ZmZsZWRIeWJyaWQubGVuZ3RoXSk7XG4gICAgICAgIGhJZHgrKztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGRlY2sucHVzaChzaHVmZmxlZFB1cmVbcElkeCAlIHNodWZmbGVkUHVyZS5sZW5ndGhdKTtcbiAgICAgICAgcElkeCsrO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnNjcmlwdERlY2sgPSBkZWNrO1xuICB9XG5cbiAgcHJpdmF0ZSBjYW5TcGF3bk5ld0NhcmQoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuY2FyZHMubGVuZ3RoID49IDMpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBtaW5TcGFjaW5nID0gdGhpcy5sYXlvdXQuY2FyZFcgKyAyNDtcbiAgICBjb25zdCBzcGF3blggPSB0aGlzLmxheW91dC5jYXJkVyAqIDAuNTQ7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2FyZHMpIHtcbiAgICAgIGlmICghYy5yb3V0ZWQgJiYgYy54IC0gc3Bhd25YIDwgbWluU3BhY2luZykge1xuICAgICAgICByZXR1cm4gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bk5leHRDYXJkKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmlwdERlY2subGVuZ3RoID09PSAwKSB7XG4gICAgICB0aGlzLmJ1aWxkRGVja0ZvclNoaWZ0KHRoaXMuc3RhdHMuc2hpZnQpO1xuICAgIH1cbiAgICBjb25zdCBkYXRhID0gdGhpcy5zY3JpcHREZWNrLnNoaWZ0KCkhO1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBzdGFydFggPSBMLmNhcmRXICogMC41NDtcbiAgICBjb25zdCBzdGFydFkgPSBMLmJlbHRZO1xuXG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKHN0YXJ0WCwgc3RhcnRZKS5zZXREZXB0aCgyMikuc2V0U2NhbGUoMC44OCkuc2V0QWxwaGEoMCk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGNvbnRhaW5lcixcbiAgICAgIHNjYWxlWDogMSxcbiAgICAgIHNjYWxlWTogMSxcbiAgICAgIGFscGhhOiAxLFxuICAgICAgZHVyYXRpb246IDIyMCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuICAgIGNvbnN0IGJnR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBzaGltbWVyR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIGNvbnN0IHBhZFggPSBMLmNvbXBhY3QgPyAxMSA6IDE0O1xuICAgIGNvbnN0IGlubmVyVyA9IEwuY2FyZFcgLSBwYWRYICogMjtcblxuICAgIGNvbnN0IGZvcm1hdFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoLUwuY2FyZFcgKiAwLjUgKyBwYWRYLCAtTC5jYXJkSCAqIDAuNSArIDEwLCBkYXRhLmZvcm1hdCwge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogTC5jb21wYWN0ID8gJzExcHgnIDogJzEycHgnLFxuICAgICAgICBjb2xvcjogZGF0YS5pc0h5YnJpZCA/ICcjZmZlMDgyJyA6ICcjN2VlOGZmJyxcbiAgICAgICAgbGV0dGVyU3BhY2luZzogMSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDApO1xuXG4gICAgY29uc3QgYWN0aXZlQmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoTC5jYXJkVyAqIDAuNSAtIHBhZFgsIC1MLmNhcmRIICogMC41ICsgMTAsIGRhdGEuaXNIeWJyaWQgPyAnXHUyNzI4IEhZQlJJRCcgOiAnTkVYVCBVUCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IEwuY29tcGFjdCA/ICcxMHB4JyA6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6IGRhdGEuaXNIeWJyaWQgPyAnI2ZmOWVlMCcgOiAnI2ZmZDA1NicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwKTtcblxuICAgIGNvbnN0IGhlYWRsaW5lVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgtTC5jYXJkVyAqIDAuNSArIHBhZFgsIC1MLmNhcmRIICogMC41ICsgKEwuY29tcGFjdCA/IDI3IDogMzEpLCBkYXRhLmhlYWRsaW5lLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBMLmNvbXBhY3QgPyAnMTRweCcgOiAnMTZweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiBpbm5lclcsIHVzZUFkdmFuY2VkV3JhcDogdHJ1ZSB9LFxuICAgICAgICBsaW5lU3BhY2luZzogMSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDApO1xuXG4gICAgY29uc3QgYm9keVRvcCA9IGhlYWRsaW5lVGV4dC55ICsgTWF0aC5taW4oaGVhZGxpbmVUZXh0LmhlaWdodCwgTC5jb21wYWN0ID8gMzYgOiA0NCkgKyA1O1xuICAgIGNvbnN0IGJvZHlUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KC1MLmNhcmRXICogMC41ICsgcGFkWCwgYm9keVRvcCwgZGF0YS5ib2R5LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBMLmNvbXBhY3QgPyAnMTJweCcgOiAnMTMuNXB4JyxcbiAgICAgICAgY29sb3I6ICcjZDRlMmY0JyxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IGlubmVyVywgdXNlQWR2YW5jZWRXcmFwOiB0cnVlIH0sXG4gICAgICAgIGxpbmVTcGFjaW5nOiAyLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMCk7XG5cbiAgICBjb250YWluZXIuYWRkKFtiZ0dmeCwgc2hpbW1lckdmeCwgZm9ybWF0VGV4dCwgYWN0aXZlQmFkZ2UsIGhlYWRsaW5lVGV4dCwgYm9keVRleHRdKTtcblxuICAgIGNvbnN0IGNhcmQ6IEFjdGl2ZUNhcmQgPSB7XG4gICAgICBpZDogYCR7ZGF0YS5pZH1fJHtEYXRlLm5vdygpfV8ke01hdGgucmFuZG9tKCkudG9TdHJpbmcoMzYpLnNsaWNlKDIsIDYpfWAsXG4gICAgICBkYXRhLFxuICAgICAgY29udGFpbmVyLFxuICAgICAgYmdHZngsXG4gICAgICBzaGltbWVyR2Z4LFxuICAgICAgYWN0aXZlQmFkZ2UsXG4gICAgICB4OiBzdGFydFgsXG4gICAgICB5OiBzdGFydFksXG4gICAgICB3aWR0aDogTC5jYXJkVyxcbiAgICAgIGhlaWdodDogTC5jYXJkSCxcbiAgICAgIHNoaW1tZXJQaGFzZTogMCxcbiAgICAgIGlzRHJhZ2dpbmc6IGZhbHNlLFxuICAgICAgcm91dGVkOiBmYWxzZSxcbiAgICB9O1xuXG4gICAgLy8gRW5hYmxlIHNtb290aCBkcmFnLXRvLW1vbml0b3IgZm9yIG1vdXNlICYgdG91Y2hcbiAgICBjb250YWluZXIuc2V0U2l6ZShMLmNhcmRXLCBMLmNhcmRIKTtcbiAgICBjb250YWluZXIuc2V0SW50ZXJhY3RpdmUoeyBkcmFnZ2FibGU6IHRydWUsIHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICBjb250YWluZXIub24oJ2RyYWdzdGFydCcsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgIT09ICdwbGF5aW5nJyB8fCBjYXJkLnJvdXRlZCkgcmV0dXJuO1xuICAgICAgaWYgKGNhcmQgIT09IHRoaXMuZ2V0RnJvbnRtb3N0Q2FyZCgpKSByZXR1cm47XG4gICAgICBjYXJkLmlzRHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgY29udGFpbmVyLnNldERlcHRoKDMyKS5zZXRTY2FsZSgxLjA0KTtcbiAgICB9KTtcblxuICAgIGNvbnRhaW5lci5vbignZHJhZycsIChfcG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIsIGRyYWdYOiBudW1iZXIsIGRyYWdZOiBudW1iZXIpID0+IHtcbiAgICAgIGlmICghY2FyZC5pc0RyYWdnaW5nIHx8IGNhcmQucm91dGVkKSByZXR1cm47XG4gICAgICBjb250YWluZXIuc2V0UG9zaXRpb24oZHJhZ1gsIGRyYWdZKTtcbiAgICB9KTtcblxuICAgIGNvbnRhaW5lci5vbignZHJhZ2VuZCcsICgpID0+IHtcbiAgICAgIGlmICghY2FyZC5pc0RyYWdnaW5nIHx8IGNhcmQucm91dGVkKSByZXR1cm47XG4gICAgICBjYXJkLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICAgIGNvbnRhaW5lci5zZXREZXB0aCgyMikuc2V0U2NhbGUoMSk7XG5cbiAgICAgIC8vIENoZWNrIGlmIGRyb3BwZWQgbmVhciBhbnkgbW9uaXRvciBvciBzd2lwZWQgdmVydGljYWxseS9yaWdodHdhcmQgdG93YXJkIGEgY2hhbm5lbFxuICAgICAgY29uc3QgbWF0Y2hlZCA9IHRoaXMuZmluZERyb3BDaGFubmVsKGNvbnRhaW5lci54LCBjb250YWluZXIueSk7XG4gICAgICBpZiAobWF0Y2hlZCkge1xuICAgICAgICB0aGlzLnJvdXRlU3BlY2lmaWNDYXJkKGNhcmQsIG1hdGNoZWQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gU25hcCBiYWNrIHRvIGNvbnZleW9yXG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogY29udGFpbmVyLFxuICAgICAgICAgIHg6IGNhcmQueCxcbiAgICAgICAgICB5OiBjYXJkLnksXG4gICAgICAgICAgZHVyYXRpb246IDE0MCxcbiAgICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5jYXJkcy5wdXNoKGNhcmQpO1xuICAgIHRoaXMuZHJhd0NhcmRDaHJvbWUoY2FyZCwgY2FyZCA9PT0gdGhpcy5nZXRGcm9udG1vc3RDYXJkKCkpO1xuICAgIHN0dWRpb0F1ZGlvLnBsYXlCZWx0V2hvb3NoKCk7XG4gIH1cblxuICBwcml2YXRlIGZpbmREcm9wQ2hhbm5lbChweDogbnVtYmVyLCBweTogbnVtYmVyKTogQ2hhbm5lbElkIHwgbnVsbCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIC8vIE11c3QgYmUgZHJhZ2dlZCBwYXN0IHRoZSBnYXRlIG9yIHNpZ25pZmljYW50bHkgdG93YXJkIHRoZSBtb25pdG9yc1xuICAgIGlmIChweCA8IEwuYmVsdFcgKiAwLjU1KSByZXR1cm4gbnVsbDtcblxuICAgIGxldCBiZXN0OiBDaGFubmVsSWQgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSBJbmZpbml0eTtcbiAgICBmb3IgKGNvbnN0IGNoIG9mIENIQU5ORUxfT1JERVIpIHtcbiAgICAgIGNvbnN0IG0gPSB0aGlzLm1vbml0b3JzW2NoXTtcbiAgICAgIGlmICghbSkgY29udGludWU7XG4gICAgICBjb25zdCBkaXN0ID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihweCwgcHksIG0uYmFzZVgsIG0uYmFzZVkpO1xuICAgICAgaWYgKGRpc3QgPCBiZXN0RGlzdCkge1xuICAgICAgICBiZXN0RGlzdCA9IGRpc3Q7XG4gICAgICAgIGJlc3QgPSBjaDtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3REaXN0IDwgTWF0aC5tYXgoMTkwLCBMLncgKiAwLjI0KSA/IGJlc3QgOiBudWxsO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q2FyZENocm9tZShjYXJkOiBBY3RpdmVDYXJkLCBpc0Zyb250OiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgaHcgPSBjYXJkLndpZHRoICogMC41O1xuICAgIGNvbnN0IGhoID0gY2FyZC5oZWlnaHQgKiAwLjU7XG4gICAgY29uc3QgZyA9IGNhcmQuYmdHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gU29mdCBkcm9wIHNoYWRvd1xuICAgIGcuZmlsbFN0eWxlKDB4MDUwOTEwLCAwLjU4KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCgtaHcgKyA0LCAtaGggKyA2LCBjYXJkLndpZHRoLCBjYXJkLmhlaWdodCwgMTQpO1xuXG4gICAgLy8gSHlicmlkIGR1YWwtY29sb3Igb3V0ZXIgZ2xvdyFcbiAgICBpZiAoY2FyZC5kYXRhLmlzSHlicmlkICYmIGNhcmQuZGF0YS5wdXJwb3Nlcy5sZW5ndGggPj0gMikge1xuICAgICAgY29uc3QgYzEgPSBDSEFOTkVMU1tjYXJkLmRhdGEucHVycG9zZXNbMF1dLmNvbG9ySGV4O1xuICAgICAgY29uc3QgYzIgPSBDSEFOTkVMU1tjYXJkLmRhdGEucHVycG9zZXNbMV1dLmNvbG9ySGV4O1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbihjYXJkLnNoaW1tZXJQaGFzZSAqIDIuMik7XG5cbiAgICAgIC8vIER1YWwtdG9uZSBvdXRlciBhdXJhIChsZWZ0IGhhbGYgPSBjMSwgcmlnaHQgaGFsZiA9IGMyKVxuICAgICAgZy5saW5lU3R5bGUoOCwgYzEsIDAuMjQgKyAwLjIyICogcHVsc2UpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtaHcgLSAzLCAtaGggLSAzLCBjYXJkLndpZHRoICsgNiwgY2FyZC5oZWlnaHQgKyA2LCAxNik7XG4gICAgICBnLmxpbmVTdHlsZSg0LCBjMiwgMC4zMiArIDAuMyAqICgxIC0gcHVsc2UpKTtcbiAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoLWh3IC0gMSwgLWhoIC0gMSwgY2FyZC53aWR0aCArIDIsIGNhcmQuaGVpZ2h0ICsgMiwgMTUpO1xuICAgIH0gZWxzZSBpZiAoaXNGcm9udCkge1xuICAgICAgZy5saW5lU3R5bGUoNiwgMHgwMGQ5ZmYsIDAuMjYpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtaHcgLSAzLCAtaGggLSAzLCBjYXJkLndpZHRoICsgNiwgY2FyZC5oZWlnaHQgKyA2LCAxNik7XG4gICAgfVxuXG4gICAgLy8gQ2FyZCBzbGF0ZSBmaWxsXG4gICAgZy5maWxsU3R5bGUoaXNGcm9udCA/IDB4MTYyMjM1IDogMHgxMTFhMjgsIDAuOTgpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC1odywgLWhoLCBjYXJkLndpZHRoLCBjYXJkLmhlaWdodCwgMTMpO1xuXG4gICAgLy8gVG9wIGZvcm1hdCBoZWFkZXIgc3RyaXBcbiAgICBnLmZpbGxTdHlsZShjYXJkLmRhdGEuaXNIeWJyaWQgPyAweDI2MWMzZCA6IDB4MGUxNzI2LCAwLjk1KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCgtaHcgKyAyLCAtaGggKyAyLCBjYXJkLndpZHRoIC0gNCwgMjYsIHsgdGw6IDExLCB0cjogMTEsIGJsOiAwLCBicjogMCB9KTtcblxuICAgIC8vIENyaXNwIGJvcmRlclxuICAgIGlmIChjYXJkLmRhdGEuaXNIeWJyaWQgJiYgY2FyZC5kYXRhLnB1cnBvc2VzLmxlbmd0aCA+PSAyKSB7XG4gICAgICBjb25zdCBjMSA9IENIQU5ORUxTW2NhcmQuZGF0YS5wdXJwb3Nlc1swXV0uY29sb3JIZXg7XG4gICAgICBjb25zdCBjMiA9IENIQU5ORUxTW2NhcmQuZGF0YS5wdXJwb3Nlc1sxXV0uY29sb3JIZXg7XG4gICAgICBjb25zdCBibGVuZENvbG9yID0gTWF0aC5zaW4oY2FyZC5zaGltbWVyUGhhc2UgKiAyLjIpID4gMCA/IGMxIDogYzI7XG4gICAgICBnLmxpbmVTdHlsZShpc0Zyb250ID8gMyA6IDIsIGJsZW5kQ29sb3IsIDAuOTUpO1xuICAgIH0gZWxzZSB7XG4gICAgICBnLmxpbmVTdHlsZShpc0Zyb250ID8gMyA6IDEuNSwgaXNGcm9udCA/IDB4MDBlNWZmIDogMHg0NTVhNzUsIGlzRnJvbnQgPyAwLjk1IDogMC43KTtcbiAgICB9XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtaHcsIC1oaCwgY2FyZC53aWR0aCwgY2FyZC5oZWlnaHQsIDEzKTtcblxuICAgIC8vIFN1YnRsZSBhbmltYXRlZCBzaGltbWVyIHN3ZWVwIG9uIEh5YnJpZCBjYXJkc1xuICAgIGNhcmQuc2hpbW1lckdmeC5jbGVhcigpO1xuICAgIGlmIChjYXJkLmRhdGEuaXNIeWJyaWQpIHtcbiAgICAgIGNvbnN0IHN3ZWVwID0gKChjYXJkLnNoaW1tZXJQaGFzZSAqIDAuNDUpICUgMS42KSAtIDAuMztcbiAgICAgIGNvbnN0IHN4ID0gLWh3ICsgc3dlZXAgKiBjYXJkLndpZHRoO1xuICAgICAgaWYgKHN4ID4gLWh3IC0gMTAgJiYgc3ggPCBodyArIDEwKSB7XG4gICAgICAgIGNvbnN0IHgxID0gUGhhc2VyLk1hdGguQ2xhbXAoc3gsIC1odyArIDQsIGh3IC0gNCk7XG4gICAgICAgIGNvbnN0IHgyID0gUGhhc2VyLk1hdGguQ2xhbXAoc3ggKyAyNiwgLWh3ICsgNCwgaHcgLSA0KTtcbiAgICAgICAgaWYgKHgyID4geDEgKyAyKSB7XG4gICAgICAgICAgY2FyZC5zaGltbWVyR2Z4LmZpbGxTdHlsZSgweGZmZmZmZiwgMC4xNCk7XG4gICAgICAgICAgY2FyZC5zaGltbWVyR2Z4LmZpbGxSZWN0KHgxLCAtaGggKyA0LCB4MiAtIHgxLCBjYXJkLmhlaWdodCAtIDgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgY2FyZC5hY3RpdmVCYWRnZS5zZXRUZXh0KFxuICAgICAgY2FyZC5kYXRhLmlzSHlicmlkID8gJ1x1MjcyOCBIWUJSSUQnIDogaXNGcm9udCA/ICdcdTI1QjYgQUNUSVZFJyA6ICdJTkNPTUlORydcbiAgICApO1xuICAgIGNhcmQuYWN0aXZlQmFkZ2Uuc2V0Q29sb3IoXG4gICAgICBjYXJkLmRhdGEuaXNIeWJyaWQgPyAnI2ZmOWVlMCcgOiBpc0Zyb250ID8gJyNmZmQwNTYnIDogJyM2YzgyOWUnXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0RnJvbnRtb3N0Q2FyZCgpOiBBY3RpdmVDYXJkIHwgbnVsbCB7XG4gICAgbGV0IGZyb250OiBBY3RpdmVDYXJkIHwgbnVsbCA9IG51bGw7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2FyZHMpIHtcbiAgICAgIGlmIChjLnJvdXRlZCkgY29udGludWU7XG4gICAgICBpZiAoIWZyb250IHx8IGMueCA+IGZyb250LngpIHtcbiAgICAgICAgZnJvbnQgPSBjO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gZnJvbnQ7XG4gIH1cblxuICByb3V0ZUFjdGl2ZVNjcmlwdChjaGFubmVsOiBDaGFubmVsSWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW5Nb2RlICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIC8vIEFsd2F5cyBzbmFwIGRpYWwgaW1tZWRpYXRlbHkgZm9yIGNyaXNwIHRhY3RpbGUgcmVzcG9uc2VcbiAgICB0aGlzLmRpYWxDaGFubmVsID0gY2hhbm5lbDtcbiAgICB0aGlzLmRpYWxUYXJnZXRBbmdsZSA9IENIQU5ORUxTW2NoYW5uZWxdLmRpYWxBbmdsZURlZztcbiAgICBzdHVkaW9BdWRpby5wbGF5RGlhbENsaWNrKCk7XG5cbiAgICAvLyBVcGRhdGUgbW9uaXRvciBoaWdobGlnaHQgc3RhdGVzXG4gICAgZm9yIChjb25zdCBjaCBvZiBDSEFOTkVMX09SREVSKSB7XG4gICAgICBjb25zdCBtID0gdGhpcy5tb25pdG9yc1tjaF07XG4gICAgICBpZiAobSkgdGhpcy5yZWRyYXdNb25pdG9yU2NyZWVuKG0pO1xuICAgIH1cblxuICAgIGNvbnN0IGZyb250ID0gdGhpcy5nZXRGcm9udG1vc3RDYXJkKCk7XG4gICAgaWYgKCFmcm9udCkgcmV0dXJuO1xuICAgIHRoaXMucm91dGVTcGVjaWZpY0NhcmQoZnJvbnQsIGNoYW5uZWwpO1xuICB9XG5cbiAgcHJpdmF0ZSByb3V0ZVNwZWNpZmljQ2FyZChjYXJkOiBBY3RpdmVDYXJkLCBjaGFubmVsOiBDaGFubmVsSWQpOiB2b2lkIHtcbiAgICBpZiAoY2FyZC5yb3V0ZWQpIHJldHVybjtcbiAgICBjYXJkLnJvdXRlZCA9IHRydWU7XG4gICAgY2FyZC5pc0RyYWdnaW5nID0gZmFsc2U7XG4gICAgY2FyZC5jb250YWluZXIuZGlzYWJsZUludGVyYWN0aXZlKCk7XG5cbiAgICB0aGlzLmRpYWxDaGFubmVsID0gY2hhbm5lbDtcbiAgICB0aGlzLmRpYWxUYXJnZXRBbmdsZSA9IENIQU5ORUxTW2NoYW5uZWxdLmRpYWxBbmdsZURlZztcbiAgICB0aGlzLmNhYmxlRmxhc2hDaGFubmVsID0gY2hhbm5lbDtcbiAgICB0aGlzLmNhYmxlRmxhc2hUaW1lciA9IDAuNTU7XG5cbiAgICBjb25zdCBpc0NvcnJlY3QgPSBjYXJkLmRhdGEucHVycG9zZXMuaW5jbHVkZXMoY2hhbm5lbCk7XG4gICAgY29uc3QgaW5HYXRlWm9uZSA9IGNhcmQueCA+PSB0aGlzLmxheW91dC5nYXRlWm9uZU1pblggJiYgY2FyZC54IDw9IHRoaXMubGF5b3V0LmdhdGVab25lTWF4WDtcblxuICAgIC8vIEFuaW1hdGUgY2FyZCB6aXBwaW5nIGludG8gdGhlIHNlbGVjdGVkIG1vbml0b3JcbiAgICBjb25zdCB0YXJnZXRNb24gPSB0aGlzLm1vbml0b3JzW2NoYW5uZWxdO1xuICAgIGlmICh0YXJnZXRNb24pIHtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGNhcmQuY29udGFpbmVyLFxuICAgICAgICB4OiB0YXJnZXRNb24uYmFzZVgsXG4gICAgICAgIHk6IHRhcmdldE1vbi5iYXNlWSxcbiAgICAgICAgc2NhbGVYOiAwLjI1LFxuICAgICAgICBzY2FsZVk6IDAuMjUsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBkdXJhdGlvbjogMjQwLFxuICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZUluJyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAgIGNhcmQuY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICAgICAgfSxcbiAgICAgIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICBjYXJkLmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgfVxuXG4gICAgLy8gUmVtb3ZlIGZyb20gYWN0aXZlIGFycmF5XG4gICAgdGhpcy5jYXJkcyA9IHRoaXMuY2FyZHMuZmlsdGVyKChjKSA9PiBjICE9PSBjYXJkKTtcblxuICAgIGlmIChpc0NvcnJlY3QpIHtcbiAgICAgIHRoaXMuaGFuZGxlQ29ycmVjdFJvdXRlKGNhcmQuZGF0YSwgY2hhbm5lbCwgaW5HYXRlWm9uZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaGFuZGxlTWlzcm91dGUoY2FyZC5kYXRhKTtcbiAgICB9XG5cbiAgICAvLyBTcGF3biBuZXh0IGNhcmQgcXVpY2tseSBpZiBiZWx0IGlzIG5vdyBlbXB0eVxuICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgPT09ICdwbGF5aW5nJyAmJiB0aGlzLmNhcmRzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5zcGF3blRpbWVyID0gTWF0aC5taW4odGhpcy5zcGF3blRpbWVyLCAwLjQ1KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldFN0cmVha011bHRpcGxpZXIoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gTWF0aC5taW4oMy4wLCAxLjAgKyBNYXRoLmZsb29yKHRoaXMuc3RhdHMuc3RyZWFrIC8gMykgKiAwLjUpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVDb3JyZWN0Um91dGUoZGF0YTogU2NyaXB0Q2FyZERhdGEsIGNoYW5uZWw6IENoYW5uZWxJZCwgaW5HYXRlWm9uZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc3RhdHMuY29ycmVjdENvdW50Kys7XG4gICAgdGhpcy5zdGF0cy5zdHJlYWsrKztcbiAgICB0aGlzLnN0YXRzLmJlc3RTdHJlYWsgPSBNYXRoLm1heCh0aGlzLnN0YXRzLmJlc3RTdHJlYWssIHRoaXMuc3RhdHMuc3RyZWFrKTtcblxuICAgIGNvbnN0IG11bHQgPSB0aGlzLmdldFN0cmVha011bHRpcGxpZXIoKTtcbiAgICBjb25zdCBiYXNlUHRzID0gZGF0YS5pc0h5YnJpZCA/IDE1MCA6IDEwMDtcbiAgICBjb25zdCB0aW1pbmdCb251cyA9IGluR2F0ZVpvbmUgPyAyNSA6IDA7XG4gICAgY29uc3QgZWFybmVkID0gTWF0aC5yb3VuZCgoYmFzZVB0cyArIHRpbWluZ0JvbnVzKSAqIG11bHQpO1xuICAgIHRoaXMuc3RhdHMuc2NvcmUgKz0gZWFybmVkO1xuXG4gICAgaWYgKHRoaXMuc3RhdHMuc2NvcmUgPiB0aGlzLnN0YXRzLmhpZ2hTY29yZSkge1xuICAgICAgdGhpcy5zdGF0cy5oaWdoU2NvcmUgPSB0aGlzLnN0YXRzLnNjb3JlO1xuICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uSGlnaFNjb3JlKHRoaXMuc3RhdHMuaGlnaFNjb3JlKTtcbiAgICB9XG5cbiAgICBpZiAoZGF0YS5pc0h5YnJpZCkge1xuICAgICAgdGhpcy5zdGF0cy5oeWJyaWRzU3BvdHRlZCsrO1xuICAgICAgc3R1ZGlvQXVkaW8ucGxheUh5YnJpZCgpO1xuICAgICAgdGhpcy5zaG93RmVlZGJhY2soXG4gICAgICAgIGBcdTI3MjggSFlCUklEIFNQT1RURUQhICR7ZGF0YS5leHBsYW5hdGlvbn0gICske2Vhcm5lZH1gLFxuICAgICAgICAweGZmOWVlMFxuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgc3R1ZGlvQXVkaW8ucGxheUNvcnJlY3QodGhpcy5zdGF0cy5zdHJlYWspO1xuICAgICAgY29uc3QgdGltaW5nVGFnID0gdGltaW5nQm9udXMgPiAwID8gJyBcdTAwQjcgR0FURSBCT05VUyEnIDogJyc7XG4gICAgICB0aGlzLnNob3dGZWVkYmFjayhcbiAgICAgICAgYFx1MjcxMyAke2RhdGEuZXhwbGFuYXRpb259ICArJHtlYXJuZWR9JHt0aW1pbmdUYWd9YCxcbiAgICAgICAgQ0hBTk5FTFNbY2hhbm5lbF0uY29sb3JIZXhcbiAgICAgICk7XG4gICAgfVxuXG4gICAgLy8gTGlnaHQgdXAgY2hhbm5lbCBtb25pdG9yIE9OIEFJUiArIGJ1cnN0IHBhcnRpY2xlc1xuICAgIGNvbnN0IG1vbiA9IHRoaXMubW9uaXRvcnNbY2hhbm5lbF07XG4gICAgaWYgKG1vbikge1xuICAgICAgbW9uLmZsYXNoVGltZXIgPSAwLjg1O1xuICAgICAgdGhpcy5yZWRyYXdNb25pdG9yU2NyZWVuKG1vbik7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBtb24uY29udGFpbmVyLFxuICAgICAgICBzY2FsZVg6IHRoaXMubGF5b3V0Lm1vbml0b3JTY2FsZSAqIDEuMDgsXG4gICAgICAgIHNjYWxlWTogdGhpcy5sYXlvdXQubW9uaXRvclNjYWxlICogMS4wOCxcbiAgICAgICAgZHVyYXRpb246IDExMCxcbiAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuZW1pdE1vbml0b3JTcGFya3MobW9uLmJhc2VYLCBtb24uYmFzZVksIENIQU5ORUxTW2NoYW5uZWxdLmNvbG9ySGV4LCBkYXRhLmlzSHlicmlkID8gMjIgOiAxNCk7XG4gICAgfVxuXG4gICAgLy8gTGlnaHQgZGlhbCBwb3BcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5kaWFsU3ByaXRlLFxuICAgICAgc2NhbGVYOiB0aGlzLmxheW91dC5kaWFsU2NhbGUgKiAxLjEsXG4gICAgICBzY2FsZVk6IHRoaXMubGF5b3V0LmRpYWxTY2FsZSAqIDEuMSxcbiAgICAgIGR1cmF0aW9uOiA5NSxcbiAgICAgIHlveW86IHRydWUsXG4gICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICB9KTtcblxuICAgIGlmICh0eXBlb2YgbmF2aWdhdG9yICE9PSAndW5kZWZpbmVkJyAmJiBuYXZpZ2F0b3IudmlicmF0ZSkge1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGUoMTUpO1xuICAgIH1cblxuICAgIC8vIEFkdmFuY2Ugc2hpZnQgcHJvZ3Jlc3NcbiAgICBpZiAoIXRoaXMuc3RhdHMuZW5kbGVzcykge1xuICAgICAgdGhpcy5zdGF0cy5zaGlmdFByb2dyZXNzKys7XG4gICAgICBpZiAodGhpcy5zdGF0cy5zaGlmdFByb2dyZXNzID49IHRoaXMuc3RhdHMuc2hpZnRHb2FsKSB7XG4gICAgICAgIHRoaXMuYWR2YW5jZVNoaWZ0KCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uU3RhdGVDaGFuZ2UodGhpcy5zY3JlZW5Nb2RlLCB7IC4uLnRoaXMuc3RhdHMgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZU1pc3JvdXRlKGRhdGE6IFNjcmlwdENhcmREYXRhKTogdm9pZCB7XG4gICAgY29uc3QgcmlnaHROYW1lcyA9IGRhdGEucHVycG9zZXMubWFwKChwKSA9PiBDSEFOTkVMU1twXS5uYW1lKS5qb2luKCcgb3IgJyk7XG4gICAgdGhpcy50cmlnZ2VyU3RhdGljQnVyc3QoXG4gICAgICBgU0lHTkFMIEdMSVRDSCFgLFxuICAgICAgYFRoYXQgc2NyaXB0IHdhcyAke3JpZ2h0TmFtZXN9ICgke2RhdGEuY2x1ZUxhYmVsfSlgXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlTWlzc2VkQ2FyZChjYXJkOiBBY3RpdmVDYXJkKTogdm9pZCB7XG4gICAgY2FyZC5yb3V0ZWQgPSB0cnVlO1xuICAgIGNhcmQuY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICB0aGlzLmNhcmRzID0gdGhpcy5jYXJkcy5maWx0ZXIoKGMpID0+IGMgIT09IGNhcmQpO1xuICAgIGNvbnN0IHJpZ2h0TmFtZXMgPSBjYXJkLmRhdGEucHVycG9zZXMubWFwKChwKSA9PiBDSEFOTkVMU1twXS5uYW1lKS5qb2luKCcgb3IgJyk7XG4gICAgdGhpcy50cmlnZ2VyU3RhdGljQnVyc3QoXG4gICAgICBgREVBRCBBSVIhYCxcbiAgICAgIGBTY3JpcHQgbWlzc2VkIHRoZSBnYXRlISBJdCBiZWxvbmdlZCBvbiAke3JpZ2h0TmFtZXN9LmBcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyU3RhdGljQnVyc3QodGl0bGU6IHN0cmluZywgdGlwOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRzLndyb25nQ291bnQrKztcbiAgICB0aGlzLnN0YXRzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5zdGF0cy5saXZlcyA9IE1hdGgubWF4KDAsIHRoaXMuc3RhdHMubGl2ZXMgLSAxKTtcblxuICAgIHN0dWRpb0F1ZGlvLnBsYXlTdGF0aWNHbGl0Y2goKTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyMjAsIDAuMDA5KTtcbiAgICBpZiAodHlwZW9mIG5hdmlnYXRvciAhPT0gJ3VuZGVmaW5lZCcgJiYgbmF2aWdhdG9yLnZpYnJhdGUpIHtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlKDQ1KTtcbiAgICB9XG5cbiAgICAvLyBTaG93IFRWIHN0YXRpYyBzbm93IG92ZXJsYXkgdGVtcG9yYXJpbHkgKH4xLjM1cylcbiAgICB0aGlzLnN0YXRpY1RpbWVyID0gMS4zNTtcbiAgICB0aGlzLnN0YXRpY0ZyYW1lQWNjdW0gPSAwO1xuICAgIHRoaXMuc3RhdGljQmFubmVyVGV4dC5zZXRUZXh0KGBcdTI2QTAgJHt0aXRsZX1gKTtcbiAgICB0aGlzLnN0YXRpY1N1YlRleHQuc2V0VGV4dCh0aXApO1xuICAgIHRoaXMuc3RhdGljQ29udGFpbmVyLnNldEFscGhhKDEpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5kcmF3U3RhdGljVGVhckJhcnMoKTtcblxuICAgIHRoaXMuc2hvd0ZlZWRiYWNrKGBcdTI3MTcgJHt0aXB9YCwgMHhmZjRkNmQpO1xuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuXG4gICAgaWYgKHRoaXMuc3RhdHMubGl2ZXMgPD0gMCkge1xuICAgICAgdGhpcy5lbmRCcm9hZGNhc3QoJ2dhbWVvdmVyJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzPy5vblN0YXRlQ2hhbmdlKHRoaXMuc2NyZWVuTW9kZSwgeyAuLi50aGlzLnN0YXRzIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1N0YXRpY1RlYXJCYXJzKCk6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICB0aGlzLnN0YXRpY1RlYXJHZnguY2xlYXIoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgY29uc3QgeSA9IE1hdGgucmFuZG9tKCkgKiBMLmg7XG4gICAgICBjb25zdCBiYXJIID0gNCArIE1hdGgucmFuZG9tKCkgKiAxODtcbiAgICAgIGNvbnN0IGNvbG9yID0gaSAlIDIgPT09IDAgPyAweGZmZmZmZiA6IDB4MDBkOWZmO1xuICAgICAgdGhpcy5zdGF0aWNUZWFyR2Z4LmZpbGxTdHlsZShjb2xvciwgMC4xNiArIE1hdGgucmFuZG9tKCkgKiAwLjIpO1xuICAgICAgdGhpcy5zdGF0aWNUZWFyR2Z4LmZpbGxSZWN0KDAsIHksIEwudywgYmFySCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlU2hpZnQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdHMuc2hpZnQgPj0gU0hJRlRTLmxlbmd0aCkge1xuICAgICAgc3R1ZGlvQXVkaW8ucGxheVNoaWZ0Q29tcGxldGUoKTtcbiAgICAgIHRoaXMuZW5kQnJvYWRjYXN0KCd2aWN0b3J5Jyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5zdGF0cy5zaGlmdCsrO1xuICAgIHRoaXMuc3RhdHMuc2hpZnRQcm9ncmVzcyA9IDA7XG4gICAgY29uc3QgbmV4dENmZyA9IHRoaXMuZ2V0Q3VycmVudFNoaWZ0Q29uZmlnKCk7XG4gICAgdGhpcy5zdGF0cy5zaGlmdEdvYWwgPSBuZXh0Q2ZnLnNjcmlwdENvdW50O1xuICAgIC8vIFJlc3RvcmUgMSBzaWduYWwgYmFyIGJldHdlZW4gc2hpZnRzIGFzIGEgcmV3YXJkXG4gICAgdGhpcy5zdGF0cy5saXZlcyA9IE1hdGgubWluKHRoaXMuc3RhdHMubWF4TGl2ZXMsIHRoaXMuc3RhdHMubGl2ZXMgKyAxKTtcbiAgICB0aGlzLmJ1aWxkRGVja0ZvclNoaWZ0KHRoaXMuc3RhdHMuc2hpZnQpO1xuXG4gICAgc3R1ZGlvQXVkaW8ucGxheVNoaWZ0Q29tcGxldGUoKTtcbiAgICBjb25zdCBzdWIgPVxuICAgICAgdGhpcy5zdGF0cy5zaGlmdCA9PT0gMlxuICAgICAgICA/ICdcdTI3MjggSFlCUklEUyBJTkNPTUlORyEgTG9vayBmb3IgZHVhbC1nbG93IHNoaW1tZXJpbmcgc2NyaXB0cyEnXG4gICAgICAgIDogJ1ByaW1lIFRpbWUgcGFjZSEgU3BvdCBjbHVlcyBmYXN0IGFuZCBrZWVwIHlvdXIgc3RyZWFrIGFsaXZlISc7XG4gICAgdGhpcy5zaG93U2hpZnRCYW5uZXIobmV4dENmZy50aXRsZSwgc3ViKTtcbiAgfVxuXG4gIHByaXZhdGUgZW5kQnJvYWRjYXN0KG1vZGU6ICdnYW1lb3ZlcicgfCAndmljdG9yeScpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbk1vZGUgPSBtb2RlO1xuICAgIHRoaXMuY2xlYXJBbGxDYXJkcygpO1xuICAgIHRoaXMuc3RhdGljVGltZXIgPSAwO1xuICAgIHRoaXMuc3RhdGljQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuY2FsbGJhY2tzPy5vblN0YXRlQ2hhbmdlKHRoaXMuc2NyZWVuTW9kZSwgeyAuLi50aGlzLnN0YXRzIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93RmVlZGJhY2sobWVzc2FnZTogc3RyaW5nLCBhY2NlbnRDb2xvcjogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIHRoaXMuZmVlZGJhY2tUZXh0LnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4Jykuc2V0VGV4dChtZXNzYWdlKTtcbiAgICBjb25zdCBwYWRYID0gMTg7XG4gICAgY29uc3QgcGFkWSA9IDk7XG4gICAgY29uc3QgdyA9IE1hdGgubWluKEwudyAtIDMyLCB0aGlzLmZlZWRiYWNrVGV4dC53aWR0aCArIHBhZFggKiAyKTtcbiAgICBjb25zdCBoID0gdGhpcy5mZWVkYmFja1RleHQuaGVpZ2h0ICsgcGFkWSAqIDI7XG5cbiAgICB0aGlzLmZlZWRiYWNrQmcuY2xlYXIoKTtcbiAgICB0aGlzLmZlZWRiYWNrQmcuZmlsbFN0eWxlKDB4MGIxMjIwLCAwLjk0KTtcbiAgICB0aGlzLmZlZWRiYWNrQmcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCAxMCk7XG4gICAgdGhpcy5mZWVkYmFja0JnLmxpbmVTdHlsZSgyLCBhY2NlbnRDb2xvciwgMC44NSk7XG4gICAgdGhpcy5mZWVkYmFja0JnLnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCAxMCk7XG5cbiAgICB0aGlzLmZlZWRiYWNrQ29udGFpbmVyLnNldFBvc2l0aW9uKEwudyAqIDAuNSwgTC5mZWVkYmFja1kpLnNldEFscGhhKDEpO1xuICAgIHRoaXMuZmVlZGJhY2tUaW1lciA9IDIuNjtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1NoaWZ0QmFubmVyKHRpdGxlOiBzdHJpbmcsIHN1Yjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIHRoaXMuc2hpZnRCYW5uZXJUaXRsZS5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMjBweCcgOiAnMjZweCcpLnNldFRleHQodGl0bGUpO1xuICAgIHRoaXMuc2hpZnRCYW5uZXJTdWIuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnKS5zZXRUZXh0KHN1Yik7XG5cbiAgICBjb25zdCB3ID0gTWF0aC5taW4oTC53IC0gNDAsIE1hdGgubWF4KHRoaXMuc2hpZnRCYW5uZXJUaXRsZS53aWR0aCwgdGhpcy5zaGlmdEJhbm5lclN1Yi53aWR0aCkgKyA0OCk7XG4gICAgY29uc3QgaCA9IDg0O1xuICAgIHRoaXMuc2hpZnRCYW5uZXJCZy5jbGVhcigpO1xuICAgIHRoaXMuc2hpZnRCYW5uZXJCZy5maWxsU3R5bGUoMHgwYzE0MjQsIDAuOTQpO1xuICAgIHRoaXMuc2hpZnRCYW5uZXJCZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDE0KTtcbiAgICB0aGlzLnNoaWZ0QmFubmVyQmcubGluZVN0eWxlKDIuNSwgMHgwMGQ5ZmYsIDAuODUpO1xuICAgIHRoaXMuc2hpZnRCYW5uZXJCZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTQpO1xuXG4gICAgdGhpcy5zaGlmdEJhbm5lckNvbnRhaW5lci5zZXRQb3NpdGlvbihMLncgKiAwLjUsIEwuaHVkSCArIChMLmNvbXBhY3QgPyA0NCA6IDU0KSkuc2V0QWxwaGEoMSk7XG4gICAgdGhpcy5zaGlmdEJhbm5lclRpbWVyID0gMi42O1xuICB9XG5cbiAgcHJpdmF0ZSBlbWl0TW9uaXRvclNwYXJrcyh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGVtaXR0ZXIgPSB0aGlzLmFkZC5wYXJ0aWNsZXMoeCwgeSwgJ3NwYXJrX2RvdCcsIHtcbiAgICAgIHNwZWVkOiB7IG1pbjogNjUsIG1heDogMjEwIH0sXG4gICAgICBhbmdsZTogeyBtaW46IDAsIG1heDogMzYwIH0sXG4gICAgICBzY2FsZTogeyBzdGFydDogMS4xLCBlbmQ6IDAgfSxcbiAgICAgIGFscGhhOiB7IHN0YXJ0OiAxLCBlbmQ6IDAgfSxcbiAgICAgIGxpZmVzcGFuOiB7IG1pbjogMjYwLCBtYXg6IDUyMCB9LFxuICAgICAgdGludDogY29sb3IsXG4gICAgICBibGVuZE1vZGU6ICdBREQnLFxuICAgICAgZW1pdHRpbmc6IGZhbHNlLFxuICAgIH0pO1xuICAgIGVtaXR0ZXIuc2V0RGVwdGgoMzgpO1xuICAgIGVtaXR0ZXIuZXhwbG9kZShjb3VudCk7XG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDYwMCwgKCkgPT4gZW1pdHRlci5kZXN0cm95KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZCgpOiB2b2lkIHtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICBpZiAoIXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBwYWQgPSBwYWRzLmZpbmQoKHApID0+IHAgJiYgcC5jb25uZWN0ZWQpO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICBjb25zdCBwcmVzc2VkID0gKGlkeDogbnVtYmVyKTogYm9vbGVhbiA9PiBCb29sZWFuKHBhZC5idXR0b25zW2lkeF0/LnByZXNzZWQpO1xuICAgIGNvbnN0IGp1c3RQcmVzc2VkID0gKGlkeDogbnVtYmVyKTogYm9vbGVhbiA9PiBwcmVzc2VkKGlkeCkgJiYgIXRoaXMucHJldkdhbWVwYWRCdXR0b25zW2lkeF07XG5cbiAgICBpZiAoanVzdFByZXNzZWQoMykgfHwganVzdFByZXNzZWQoMTIpIHx8IGp1c3RQcmVzc2VkKDE0KSkge1xuICAgICAgdGhpcy5yb3V0ZUFjdGl2ZVNjcmlwdCgnUCcpO1xuICAgIH0gZWxzZSBpZiAoanVzdFByZXNzZWQoMikgfHwganVzdFByZXNzZWQoMTMpKSB7XG4gICAgICB0aGlzLnJvdXRlQWN0aXZlU2NyaXB0KCdJJyk7XG4gICAgfSBlbHNlIGlmIChqdXN0UHJlc3NlZCgxKSB8fCBqdXN0UHJlc3NlZCgwKSB8fCBqdXN0UHJlc3NlZCgxNSkpIHtcbiAgICAgIHRoaXMucm91dGVBY3RpdmVTY3JpcHQoJ0UnKTtcbiAgICB9XG5cbiAgICB0aGlzLnByZXZHYW1lcGFkQnV0dG9ucyA9IHBhZC5idXR0b25zLm1hcCgoYikgPT4gQm9vbGVhbihiPy5wcmVzc2VkKSk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyQWxsQ2FyZHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2FyZHMpIHtcbiAgICAgIGMuY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5jYXJkcyA9IFtdO1xuICB9XG59XG4iLCAiZXhwb3J0IHR5cGUgQ2hhbm5lbElkID0gJ1AnIHwgJ0knIHwgJ0UnO1xuXG5leHBvcnQgaW50ZXJmYWNlIENoYW5uZWxNZXRhIHtcbiAgaWQ6IENoYW5uZWxJZDtcbiAgbnVtYmVyOiBudW1iZXI7XG4gIG5hbWU6IHN0cmluZztcbiAgc2hvcnRIaW50OiBzdHJpbmc7XG4gIGNvbG9ySGV4OiBudW1iZXI7XG4gIGNvbG9yQ3NzOiBzdHJpbmc7XG4gIGdsb3dDc3M6IHN0cmluZztcbiAgZGlhbEFuZ2xlRGVnOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjb25zdCBDSEFOTkVMUzogUmVjb3JkPENoYW5uZWxJZCwgQ2hhbm5lbE1ldGE+ID0ge1xuICBQOiB7XG4gICAgaWQ6ICdQJyxcbiAgICBudW1iZXI6IDEsXG4gICAgbmFtZTogJ1BFUlNVQURFJyxcbiAgICBzaG9ydEhpbnQ6ICdDb252aW5jZSAvIEFjdCcsXG4gICAgY29sb3JIZXg6IDB4ZmY0ZDhkLFxuICAgIGNvbG9yQ3NzOiAnI2ZmNGQ4ZCcsXG4gICAgZ2xvd0NzczogJyNmZjhmYjgnLFxuICAgIGRpYWxBbmdsZURlZzogLTM4LFxuICB9LFxuICBJOiB7XG4gICAgaWQ6ICdJJyxcbiAgICBudW1iZXI6IDIsXG4gICAgbmFtZTogJ0lORk9STScsXG4gICAgc2hvcnRIaW50OiAnRmFjdHMgLyBTdGVwcycsXG4gICAgY29sb3JIZXg6IDB4MDBkOWZmLFxuICAgIGNvbG9yQ3NzOiAnIzAwZDlmZicsXG4gICAgZ2xvd0NzczogJyM4MmVlZmYnLFxuICAgIGRpYWxBbmdsZURlZzogMCxcbiAgfSxcbiAgRToge1xuICAgIGlkOiAnRScsXG4gICAgbnVtYmVyOiAzLFxuICAgIG5hbWU6ICdFTlRFUlRBSU4nLFxuICAgIHNob3J0SGludDogJ0Z1biAvIFN0b3J5JyxcbiAgICBjb2xvckhleDogMHhmZmI3MDMsXG4gICAgY29sb3JDc3M6ICcjZmZiNzAzJyxcbiAgICBnbG93Q3NzOiAnI2ZmZTA4MicsXG4gICAgZGlhbEFuZ2xlRGVnOiAzOCxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBDSEFOTkVMX09SREVSOiBDaGFubmVsSWRbXSA9IFsnUCcsICdJJywgJ0UnXTtcblxuZXhwb3J0IGludGVyZmFjZSBTY3JpcHRDYXJkRGF0YSB7XG4gIGlkOiBzdHJpbmc7XG4gIGZvcm1hdDogc3RyaW5nO1xuICBoZWFkbGluZTogc3RyaW5nO1xuICBib2R5OiBzdHJpbmc7XG4gIHB1cnBvc2VzOiBDaGFubmVsSWRbXTtcbiAgaXNIeWJyaWQ6IGJvb2xlYW47XG4gIGNsdWVMYWJlbDogc3RyaW5nO1xuICBleHBsYW5hdGlvbjogc3RyaW5nO1xuICBtaW5TaGlmdDogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFNoaWZ0Q29uZmlnIHtcbiAgc2hpZnROdW1iZXI6IG51bWJlcjtcbiAgdGl0bGU6IHN0cmluZztcbiAgc2NyaXB0Q291bnQ6IG51bWJlcjtcbiAgYmVsdFNwZWVkUHhQZXJTZWM6IG51bWJlcjtcbiAgc3Bhd25JbnRlcnZhbFNlYzogbnVtYmVyO1xuICBoeWJyaWRDaGFuY2U6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBHYW1lU3RhdHMge1xuICBzY29yZTogbnVtYmVyO1xuICBoaWdoU2NvcmU6IG51bWJlcjtcbiAgc3RyZWFrOiBudW1iZXI7XG4gIGJlc3RTdHJlYWs6IG51bWJlcjtcbiAgbGl2ZXM6IG51bWJlcjtcbiAgbWF4TGl2ZXM6IG51bWJlcjtcbiAgY29ycmVjdENvdW50OiBudW1iZXI7XG4gIHdyb25nQ291bnQ6IG51bWJlcjtcbiAgaHlicmlkc1Nwb3R0ZWQ6IG51bWJlcjtcbiAgc2hpZnQ6IG51bWJlcjtcbiAgc2hpZnRQcm9ncmVzczogbnVtYmVyO1xuICBzaGlmdEdvYWw6IG51bWJlcjtcbiAgZW5kbGVzczogYm9vbGVhbjtcbn1cblxuZXhwb3J0IHR5cGUgU2NyZWVuTW9kZSA9ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInIHwgJ3ZpY3RvcnknO1xuXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVIYW5kbGUge1xuICBzdGF0ZToge1xuICAgIHNjcmVlbjogU2NyZWVuTW9kZTtcbiAgICBzY29yZTogbnVtYmVyO1xuICAgIGhpZ2hTY29yZTogbnVtYmVyO1xuICAgIGxpdmVzOiBudW1iZXI7XG4gICAgc3RyZWFrOiBudW1iZXI7XG4gICAgc2hpZnQ6IG51bWJlcjtcbiAgICBhY3RpdmVTY3JpcHRJZDogc3RyaW5nIHwgbnVsbDtcbiAgICBhY3RpdmVTY3JpcHRQdXJwb3NlczogQ2hhbm5lbElkW107XG4gICAgaXNIeWJyaWRBY3RpdmU6IGJvb2xlYW47XG4gICAgcGxheWVyOiB7XG4gICAgICBkaWFsQ2hhbm5lbDogQ2hhbm5lbElkO1xuICAgICAgbXV0ZWQ6IGJvb2xlYW47XG4gICAgfTtcbiAgfTtcbiAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQ7XG4gIHN0YXJ0R2FtZShlbmRsZXNzPzogYm9vbGVhbik6IHZvaWQ7XG4gIHJvdXRlQ2hhbm5lbChjaGFubmVsOiBDaGFubmVsSWQpOiB2b2lkO1xuICBwYXVzZSgpOiB2b2lkO1xuICByZXN1bWUoKTogdm9pZDtcbn1cblxuZGVjbGFyZSBnbG9iYWwge1xuICBpbnRlcmZhY2UgV2luZG93IHtcbiAgICBnYW1lPzogR2FtZUhhbmRsZTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgU2NyaXB0Q2FyZERhdGEsIFNoaWZ0Q29uZmlnIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgU0hJRlRTOiBTaGlmdENvbmZpZ1tdID0gW1xuICB7XG4gICAgc2hpZnROdW1iZXI6IDEsXG4gICAgdGl0bGU6ICdTSElGVCAxIFx1MDBCNyBNT1JOSU5HIEJST0FEQ0FTVCcsXG4gICAgc2NyaXB0Q291bnQ6IDgsXG4gICAgYmVsdFNwZWVkUHhQZXJTZWM6IDQyLFxuICAgIHNwYXduSW50ZXJ2YWxTZWM6IDUuMixcbiAgICBoeWJyaWRDaGFuY2U6IDAuMCxcbiAgfSxcbiAge1xuICAgIHNoaWZ0TnVtYmVyOiAyLFxuICAgIHRpdGxlOiAnU0hJRlQgMiBcdTAwQjcgTUlEREFZIE1BR0FaSU5FJyxcbiAgICBzY3JpcHRDb3VudDogMTAsXG4gICAgYmVsdFNwZWVkUHhQZXJTZWM6IDUwLFxuICAgIHNwYXduSW50ZXJ2YWxTZWM6IDQuNSxcbiAgICBoeWJyaWRDaGFuY2U6IDAuMzUsXG4gIH0sXG4gIHtcbiAgICBzaGlmdE51bWJlcjogMyxcbiAgICB0aXRsZTogJ1NISUZUIDMgXHUwMEI3IFBSSU1FIFRJTUUgTElWRScsXG4gICAgc2NyaXB0Q291bnQ6IDEyLFxuICAgIGJlbHRTcGVlZFB4UGVyU2VjOiA1OCxcbiAgICBzcGF3bkludGVydmFsU2VjOiA0LjAsXG4gICAgaHlicmlkQ2hhbmNlOiAwLjQyLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFNDUklQVF9CQU5LOiBTY3JpcHRDYXJkRGF0YVtdID0gW1xuICAvLyA9PT09PT09PT09PT09PT09PT09PT0gUEVSU1VBREUgKFApID09PT09PT09PT09PT09PT09PT09PVxuICB7XG4gICAgaWQ6ICdwX3NuZWFrZXJzJyxcbiAgICBmb3JtYXQ6ICdUViBDT01NRVJDSUFMJyxcbiAgICBoZWFkbGluZTogJ1pvb20gaW50byBSZWNlc3Mgd2l0aCBUdXJib0tpY2tzIScsXG4gICAgYm9keTogJ0J1eSBub3cgYW5kIGdldCAyMCUgb2ZmISBFdmVyeSBmYXN0IHJ1bm5lciBuZWVkcyB0aGVzZSBib3VuY3kgc2hvZXMgdG9kYXkhJyxcbiAgICBwdXJwb3NlczogWydQJ10sXG4gICAgaXNIeWJyaWQ6IGZhbHNlLFxuICAgIGNsdWVMYWJlbDogJ0NhbGwgdG8gQWN0aW9uJyxcbiAgICBleHBsYW5hdGlvbjogJ1wiQnV5IG5vdyFcIiB0cmllcyB0byBjb252aW5jZSB5b3UgXHUyMTkyIFBFUlNVQURFIScsXG4gICAgbWluU2hpZnQ6IDEsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BfcGFya192b3RlJyxcbiAgICBmb3JtYXQ6ICdDT01NVU5JVFkgUFNBJyxcbiAgICBoZWFkbGluZTogJ1ZvdGUgWUVTIGZvciBTdW5ueSBTa2F0ZSBQYXJrIScsXG4gICAgYm9keTogJ091ciB0b3duIG5lZWRzIGEgc2FmZSBwbGFjZSB0byBza2F0ZS4gU2lnbiB0aGUgcGV0aXRpb24gdGhpcyBGcmlkYXkhJyxcbiAgICBwdXJwb3NlczogWydQJ10sXG4gICAgaXNIeWJyaWQ6IGZhbHNlLFxuICAgIGNsdWVMYWJlbDogJ1N0cm9uZyBPcGluaW9uJyxcbiAgICBleHBsYW5hdGlvbjogJ1wiVm90ZSBZRVNcIiAmIFwiU2lnblwiIHVyZ2UgYWN0aW9uIFx1MjE5MiBQRVJTVUFERSEnLFxuICAgIG1pblNoaWZ0OiAxLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwX2xpYnJhcnlfY2x1YicsXG4gICAgZm9ybWF0OiAnTElWRSBBRCcsXG4gICAgaGVhZGxpbmU6ICdKb2luIHRoZSBBZnRlci1TY2hvb2wgUm9ib3RpY3MgQ2x1YiEnLFxuICAgIGJvZHk6IFwiRG9uJ3QgbWlzcyBvdXQhIFNpZ24gdXAgYmVmb3JlIFRodXJzZGF5IHRvIGJ1aWxkIHlvdXIgb3duIG1pbmktYm90LlwiLFxuICAgIHB1cnBvc2VzOiBbJ1AnXSxcbiAgICBpc0h5YnJpZDogZmFsc2UsXG4gICAgY2x1ZUxhYmVsOiAnQ2FsbCB0byBBY3Rpb24nLFxuICAgIGV4cGxhbmF0aW9uOiAnXCJKb2luXCIgJiBcIkRvblxcJ3QgbWlzcyBvdXQhXCIgY29udmluY2UgeW91IFx1MjE5MiBQRVJTVUFERSEnLFxuICAgIG1pblNoaWZ0OiAxLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwX3JlY3ljbGUnLFxuICAgIGZvcm1hdDogJ0VDTyBTUE9UJyxcbiAgICBoZWFkbGluZTogJ1N3aXRjaCB0byBSZXVzYWJsZSBCb3R0bGVzIFRvZGF5IScsXG4gICAgYm9keTogJ1lvdSBzaG91bGQgZGl0Y2ggcGxhc3RpYyBjdXBzIGFuZCBoZWxwIGtlZXAgb3VyIGxvY2FsIHJpdmVyIGNsZWFuLicsXG4gICAgcHVycG9zZXM6IFsnUCddLFxuICAgIGlzSHlicmlkOiBmYWxzZSxcbiAgICBjbHVlTGFiZWw6ICdQZXJzdWFzaXZlIFwiU2hvdWxkXCInLFxuICAgIGV4cGxhbmF0aW9uOiAnXCJZb3Ugc2hvdWxkXCIgJiBcIlN3aXRjaCB0b2RheVwiIFx1MjE5MiBQRVJTVUFERSEnLFxuICAgIG1pblNoaWZ0OiAxLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwX3BpenphJyxcbiAgICBmb3JtYXQ6ICdESU5FUiBBRCcsXG4gICAgaGVhZGxpbmU6ICdCZXN0IENoZWVzeSBQaXp6YSBpbiBUb3duIScsXG4gICAgYm9keTogJ09yZGVyIHR3byBzbGljZXMgdG9uaWdodCBhbmQgdGFzdGUgd2h5IGV2ZXJ5b25lIHBpY2tzIE1hbWEgUm9zYSEnLFxuICAgIHB1cnBvc2VzOiBbJ1AnXSxcbiAgICBpc0h5YnJpZDogZmFsc2UsXG4gICAgY2x1ZUxhYmVsOiAnQWQgQ2xhaW0nLFxuICAgIGV4cGxhbmF0aW9uOiAnXCJCZXN0IGluIHRvd25cIiAmIFwiT3JkZXIgdG9uaWdodFwiIFx1MjE5MiBQRVJTVUFERSEnLFxuICAgIG1pblNoaWZ0OiAxLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwX2Fkb3B0X3BldCcsXG4gICAgZm9ybWF0OiAnU0hFTFRFUiBBUFBFQUwnLFxuICAgIGhlYWRsaW5lOiAnR2l2ZSBhIFNoZWx0ZXIgUHVwIGEgRm9yZXZlciBIb21lIScsXG4gICAgYm9keTogJ1Zpc2l0IE9hayBTdHJlZXQgU2hlbHRlciB0aGlzIHdlZWtlbmRcdTIwMTRhZG9wdCBhIGxveWFsIG5ldyBiZXN0IGZyaWVuZCEnLFxuICAgIHB1cnBvc2VzOiBbJ1AnXSxcbiAgICBpc0h5YnJpZDogZmFsc2UsXG4gICAgY2x1ZUxhYmVsOiAnQXBwZWFsIHRvIEFjdCcsXG4gICAgZXhwbGFuYXRpb246ICdVcmdlcyB2aWV3ZXJzIHRvIGFkb3B0IFx1MjE5MiBQRVJTVUFERSEnLFxuICAgIG1pblNoaWZ0OiAxLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwX2xvbmdlcl9yZWNlc3MnLFxuICAgIGZvcm1hdDogJ0VESVRPUklBTCcsXG4gICAgaGVhZGxpbmU6ICdXaHkgU2Nob29scyBOZWVkIDEwIEV4dHJhIE1pbnV0ZXMgb2YgUmVjZXNzJyxcbiAgICBib2R5OiAnRnJlc2ggYWlyIGJvb3N0cyBmb2N1cyEgUHJpbmNpcGFscyBtdXN0IGdpdmUgc3R1ZGVudHMgbG9uZ2VyIGJyZWFrcy4nLFxuICAgIHB1cnBvc2VzOiBbJ1AnXSxcbiAgICBpc0h5YnJpZDogZmFsc2UsXG4gICAgY2x1ZUxhYmVsOiAnT3BpbmlvbiBBcmd1bWVudCcsXG4gICAgZXhwbGFuYXRpb246ICdBcmd1ZXMgd2hhdCBzY2hvb2xzIFwibXVzdFwiIGRvIFx1MjE5MiBQRVJTVUFERSEnLFxuICAgIG1pblNoaWZ0OiAyLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwX2Jvb2tfZmFpcicsXG4gICAgZm9ybWF0OiAnUFJPTU8gU1BPVCcsXG4gICAgaGVhZGxpbmU6ICdHcmFiIEhhbGYtUHJpY2UgQ29taWNzIGF0IHRoZSBCb29rIEZhaXIhJyxcbiAgICBib2R5OiAnSHVycnkgaW4gYmVmb3JlIEZyaWRheSBhdCA0IFBNXHUyMDE0dGhlc2UgbXlzdGVyeSBwYWNrcyBzZWxsIG91dCBmYXN0IScsXG4gICAgcHVycG9zZXM6IFsnUCddLFxuICAgIGlzSHlicmlkOiBmYWxzZSxcbiAgICBjbHVlTGFiZWw6ICdVcmdlbnQgUHJvbW8nLFxuICAgIGV4cGxhbmF0aW9uOiAnXCJHcmFiXCIgJiBcIkh1cnJ5IGluXCIgc2VsbCBhbiBldmVudCBcdTIxOTIgUEVSU1VBREUhJyxcbiAgICBtaW5TaGlmdDogMixcbiAgfSxcbiAge1xuICAgIGlkOiAncF9iaWtlX2xhbmVzJyxcbiAgICBmb3JtYXQ6ICdUT1dOIEhBTEwnLFxuICAgIGhlYWRsaW5lOiAnQnVpbGQgU2FmZXIgQmlrZSBMYW5lcyBvbiBNYXBsZSBBdmUhJyxcbiAgICBib2R5OiAnVGVsbCB0aGUgY2l0eSBjb3VuY2lsIHlvdSBzdXBwb3J0IHBhaW50ZWQgYmlrZSBwYXRocyBmb3Iga2lkcy4nLFxuICAgIHB1cnBvc2VzOiBbJ1AnXSxcbiAgICBpc0h5YnJpZDogZmFsc2UsXG4gICAgY2x1ZUxhYmVsOiAnQ2l2aWMgQ2FsbCB0byBBY3Rpb24nLFxuICAgIGV4cGxhbmF0aW9uOiAnQXNrcyB2aWV3ZXJzIHRvIHN1cHBvcnQgYSBjYXVzZSBcdTIxOTIgUEVSU1VBREUhJyxcbiAgICBtaW5TaGlmdDogMyxcbiAgfSxcblxuICAvLyA9PT09PT09PT09PT09PT09PT09PT0gSU5GT1JNIChJKSA9PT09PT09PT09PT09PT09PT09PT1cbiAge1xuICAgIGlkOiAnaV9iZWVzJyxcbiAgICBmb3JtYXQ6ICdTQ0lFTkNFIEJSSUVGJyxcbiAgICBoZWFkbGluZTogJ0hvdyBIb25leWJlZXMgTWFrZSBTd2VldCBIb25leScsXG4gICAgYm9keTogJ1dvcmtlciBiZWVzIGNvbGxlY3QgZmxvd2VyIG5lY3RhciBhbmQgZmFuIGl0IHdpdGggdGhlaXIgd2luZ3MgdG8gdGhpY2tlbiBpdC4nLFxuICAgIHB1cnBvc2VzOiBbJ0knXSxcbiAgICBpc0h5YnJpZDogZmFsc2UsXG4gICAgY2x1ZUxhYmVsOiAnU2NpZW5jZSBGYWN0cycsXG4gICAgZXhwbGFuYXRpb246ICdFeHBsYWlucyBob3cgYmVlcyBtYWtlIGhvbmV5IFx1MjE5MiBJTkZPUk0hJyxcbiAgICBtaW5TaGlmdDogMSxcbiAgfSxcbiAge1xuICAgIGlkOiAnaV93ZWF0aGVyJyxcbiAgICBmb3JtYXQ6ICdXRUFUSEVSIEFMRVJUJyxcbiAgICBoZWFkbGluZTogJ1dlZWtlbmQgRm9yZWNhc3Q6IFJhaW4gTW92aW5nIEluJyxcbiAgICBib2R5OiAnVGVtcGVyYXR1cmVzIGRyb3AgdG8gNThcdTAwQjBGIHRvbmlnaHQgd2l0aCBsaWdodCBzaG93ZXJzIGV4cGVjdGVkIGJ5IDkgQU0uJyxcbiAgICBwdXJwb3NlczogWydJJ10sXG4gICAgaXNIeWJyaWQ6IGZhbHNlLFxuICAgIGNsdWVMYWJlbDogJ0RhdGEgJiBGb3JlY2FzdCcsXG4gICAgZXhwbGFuYXRpb246ICdTaGFyZXMgd2VhdGhlciBudW1iZXJzICYgZmFjdHMgXHUyMTkyIElORk9STSEnLFxuICAgIG1pblNoaWZ0OiAxLFxuICB9LFxuICB7XG4gICAgaWQ6ICdpX29yaWdhbWknLFxuICAgIGZvcm1hdDogJ0hPVy1UTyBHVUlERScsXG4gICAgaGVhZGxpbmU6ICczIFN0ZXBzIHRvIEZvbGQgYSBQYXBlciBDcmFuZScsXG4gICAgYm9keTogJ0ZpcnN0LCBmb2xkIGEgc3F1YXJlIHNoZWV0IGluIGhhbGYuIE5leHQsIGNyZWFzZSBib3RoIGNvcm5lcnMgdG8gdGhlIGNlbnRlci4nLFxuICAgIHB1cnBvc2VzOiBbJ0knXSxcbiAgICBpc0h5YnJpZDogZmFsc2UsXG4gICAgY2x1ZUxhYmVsOiAnU3RlcC1ieS1TdGVwJyxcbiAgICBleHBsYW5hdGlvbjogJ1RlYWNoZXMgY2xlYXIgc3RlcHMgKFwiRmlyc3QsIE5leHRcIikgXHUyMTkyIElORk9STSEnLFxuICAgIG1pblNoaWZ0OiAxLFxuICB9LFxuICB7XG4gICAgaWQ6ICdpX3ZvbGNhbm8nLFxuICAgIGZvcm1hdDogJ0VBUlRIIFJFUE9SVCcsXG4gICAgaGVhZGxpbmU6ICdXaGF0IENhdXNlcyBhIFZvbGNhbm8gdG8gRXJ1cHQ/JyxcbiAgICBib2R5OiAnU2NpZW50aXN0cyBmb3VuZCB0aGF0IHRyYXBwZWQgZ2FzIHB1c2hlcyBtZWx0ZWQgcm9jayB1cHdhcmQgdGhyb3VnaCBFYXJ0aFx1MjAxOXMgY3J1c3QuJyxcbiAgICBwdXJwb3NlczogWydJJ10sXG4gICAgaXNIeWJyaWQ6IGZhbHNlLFxuICAgIGNsdWVMYWJlbDogJ0ZhY3R1YWwgRXhwbGFuYXRpb24nLFxuICAgIGV4cGxhbmF0aW9uOiAnXCJTY2llbnRpc3RzIGZvdW5kLi4uXCIgdGVhY2hlcyBmYWN0cyBcdTIxOTIgSU5GT1JNIScsXG4gICAgbWluU2hpZnQ6IDEsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2lfbXVzZXVtJyxcbiAgICBmb3JtYXQ6ICdORVdTIEJSSUVGJyxcbiAgICBoZWFkbGluZTogJ05ldyBEaW5vc2F1ciBGb3NzaWwgT3BlbnMgU2F0dXJkYXknLFxuICAgIGJvZHk6ICdUaGUgQ2l0eSBTY2llbmNlIE11c2V1bSB1bnZlaWxlZCBhIDMwLWZvb3QgVHJpY2VyYXRvcHMgc2tlbGV0b24gaW4gSGFsbCBCLicsXG4gICAgcHVycG9zZXM6IFsnSSddLFxuICAgIGlzSHlicmlkOiBmYWxzZSxcbiAgICBjbHVlTGFiZWw6ICdOZXdzIEZhY3RzJyxcbiAgICBleHBsYW5hdGlvbjogJ1JlcG9ydHMgd2hvLCB3aGF0LCB3aGVyZSAmIHdoZW4gXHUyMTkyIElORk9STSEnLFxuICAgIG1pblNoaWZ0OiAxLFxuICB9LFxuICB7XG4gICAgaWQ6ICdpX29jdG9wdXMnLFxuICAgIGZvcm1hdDogJ05BVFVSRSBGQUNUJyxcbiAgICBoZWFkbGluZTogJ0luc2lkZSB0aGUgQW1hemluZyBPY3RvcHVzJyxcbiAgICBib2R5OiAnQW4gb2N0b3B1cyBoYXMgdGhyZWUgaGVhcnRzLCBibHVlIGJsb29kLCBhbmQgZWlnaHQgYXJtcyBsaW5lZCB3aXRoIHN1Y3Rpb24gY3Vwcy4nLFxuICAgIHB1cnBvc2VzOiBbJ0knXSxcbiAgICBpc0h5YnJpZDogZmFsc2UsXG4gICAgY2x1ZUxhYmVsOiAnSGlnaCBGYWN0IERlbnNpdHknLFxuICAgIGV4cGxhbmF0aW9uOiAnUGFja2VkIHdpdGggcmVhbCBhbmltYWwgZmFjdHMgXHUyMTkyIElORk9STSEnLFxuICAgIG1pblNoaWZ0OiAxLFxuICB9LFxuICB7XG4gICAgaWQ6ICdpX3NlZWRzJyxcbiAgICBmb3JtYXQ6ICdHQVJERU4gR1VJREUnLFxuICAgIGhlYWRsaW5lOiAnSG93IHRvIFBsYW50IFN1bmZsb3dlcnMgaW4gU3ByaW5nJyxcbiAgICBib2R5OiAnUGxhY2UgZWFjaCBzZWVkIG9uZSBpbmNoIGRlZXAgaW4gc3Vubnkgc29pbCBhbmQgd2F0ZXIgdHdpY2UgYSB3ZWVrLicsXG4gICAgcHVycG9zZXM6IFsnSSddLFxuICAgIGlzSHlicmlkOiBmYWxzZSxcbiAgICBjbHVlTGFiZWw6ICdJbnN0cnVjdGlvbnMnLFxuICAgIGV4cGxhbmF0aW9uOiAnR2l2ZXMgZXhhY3QgcGxhbnRpbmcgZGlyZWN0aW9ucyBcdTIxOTIgSU5GT1JNIScsXG4gICAgbWluU2hpZnQ6IDIsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2lfYnJpZGdlJyxcbiAgICBmb3JtYXQ6ICdMT0NBTCBORVdTJyxcbiAgICBoZWFkbGluZTogJ1JpdmVyIFN0cmVldCBCcmlkZ2UgUmVvcGVucyBNb25kYXknLFxuICAgIGJvZHk6ICdDcmV3cyBmaW5pc2hlZCByZXBhdmluZyB0aGUgdHdvLWxhbmUgYnJpZGdlIGFmdGVyIHNpeCB3ZWVrcyBvZiByZXBhaXIgd29yay4nLFxuICAgIHB1cnBvc2VzOiBbJ0knXSxcbiAgICBpc0h5YnJpZDogZmFsc2UsXG4gICAgY2x1ZUxhYmVsOiAnT2JqZWN0aXZlIE5ld3MnLFxuICAgIGV4cGxhbmF0aW9uOiAnSnVzdC10aGUtZmFjdHMgbG9jYWwgbmV3cyB1cGRhdGUgXHUyMTkyIElORk9STSEnLFxuICAgIG1pblNoaWZ0OiAyLFxuICB9LFxuICB7XG4gICAgaWQ6ICdpX3NvbGFyX2VjbGlwc2UnLFxuICAgIGZvcm1hdDogJ1NQQUNFIERFU0snLFxuICAgIGhlYWRsaW5lOiAnSG93IGEgU29sYXIgRWNsaXBzZSBIYXBwZW5zJyxcbiAgICBib2R5OiAnRHVyaW5nIGEgc29sYXIgZWNsaXBzZSwgdGhlIE1vb24gcGFzc2VzIGRpcmVjdGx5IGJldHdlZW4gRWFydGggYW5kIHRoZSBTdW4uJyxcbiAgICBwdXJwb3NlczogWydJJ10sXG4gICAgaXNIeWJyaWQ6IGZhbHNlLFxuICAgIGNsdWVMYWJlbDogJ1NjaWVuY2UgRGVmaW5pdGlvbicsXG4gICAgZXhwbGFuYXRpb246ICdFeHBsYWlucyBhIHJlYWwgc3BhY2UgZXZlbnQgXHUyMTkyIElORk9STSEnLFxuICAgIG1pblNoaWZ0OiAzLFxuICB9LFxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PSBFTlRFUlRBSU4gKEUpID09PT09PT09PT09PT09PT09PT09PVxuICB7XG4gICAgaWQ6ICdlX3JvYm90X2pva2UnLFxuICAgIGZvcm1hdDogJ0NPTUVEWSBTS0lUJyxcbiAgICBoZWFkbGluZTogJ1doeSBEaWQgdGhlIFJvYm90IENyb3NzIHRoZSBSb2FkPycsXG4gICAgYm9keTogJ0JlY2F1c2Ugc29tZW9uZSBwcm9ncmFtbWVkIGl0IHRvIGJlIGEgY2hpY2tlbiEgKkJhLWR1bS10c3MhKicsXG4gICAgcHVycG9zZXM6IFsnRSddLFxuICAgIGlzSHlicmlkOiBmYWxzZSxcbiAgICBjbHVlTGFiZWw6ICdKb2tlICYgUHVuY2hsaW5lJyxcbiAgICBleHBsYW5hdGlvbjogJ01hZGUgdG8gbWFrZSB2aWV3ZXJzIGxhdWdoIFx1MjE5MiBFTlRFUlRBSU4hJyxcbiAgICBtaW5TaGlmdDogMSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZV9kcmFnb25fc3RvcnknLFxuICAgIGZvcm1hdDogJ1NUT1JZVElNRScsXG4gICAgaGVhZGxpbmU6ICdPbmNlIFVwb24gYSBUaW1lIGluIFBhbmNha2UgS2luZ2RvbScsXG4gICAgYm9keTogJ0Jhcm5hYnkgdGhlIHRpbnkgZHJhZ29uIHNuZWV6ZWQgbWFwbGUgc3lydXAgYWxsIG92ZXIgdGhlIHJveWFsIGNhc3RsZSEnLFxuICAgIHB1cnBvc2VzOiBbJ0UnXSxcbiAgICBpc0h5YnJpZDogZmFsc2UsXG4gICAgY2x1ZUxhYmVsOiAnU3RvcnkgT3BlbmluZycsXG4gICAgZXhwbGFuYXRpb246ICdcIk9uY2UgdXBvbiBhIHRpbWVcIiB0ZWxscyBhIGZ1biBzdG9yeSBcdTIxOTIgRU5URVJUQUlOIScsXG4gICAgbWluU2hpZnQ6IDEsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2VfbXlzdGVyeV9lcCcsXG4gICAgZm9ybWF0OiAnVFYgRFJBTUEnLFxuICAgIGhlYWRsaW5lOiAnRXBpc29kZSA0OiBUaGUgTXlzdGVyeSBvZiB0aGUgTWlzc2luZyBDcm93bicsXG4gICAgYm9keTogJ0RldGVjdGl2ZSBQaXAgaGVhcmQgYSBjcmVhayBpbiB0aGUgYXR0aWMgYW5kIHNob25lIGhlciBmbGFzaGxpZ2h0IGludG8gdGhlIGRhcmsuLi4nLFxuICAgIHB1cnBvc2VzOiBbJ0UnXSxcbiAgICBpc0h5YnJpZDogZmFsc2UsXG4gICAgY2x1ZUxhYmVsOiAnU3VzcGVuc2UgU3RvcnknLFxuICAgIGV4cGxhbmF0aW9uOiAnQSBmaWN0aW9uYWwgbXlzdGVyeSBlcGlzb2RlIFx1MjE5MiBFTlRFUlRBSU4hJyxcbiAgICBtaW5TaGlmdDogMSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZV9jYXRfYmFuZCcsXG4gICAgZm9ybWF0OiAnQ0FSVE9PTiBTSE9XJyxcbiAgICBoZWFkbGluZTogJ0NhcHRhaW4gV2hpc2tlcnMgJiBUaGUgU3BhY2UgQ2F0cyEnLFxuICAgIGJvZHk6ICdXYXRjaCB0aGUgZ29vZnkgZmVsaW5lIGNyZXcgY2hhc2UgYSBnaWFudCBnbG93aW5nIHlhcm4gYmFsbCBhY3Jvc3MgTWFycyEnLFxuICAgIHB1cnBvc2VzOiBbJ0UnXSxcbiAgICBpc0h5YnJpZDogZmFsc2UsXG4gICAgY2x1ZUxhYmVsOiAnU2lsbHkgQWR2ZW50dXJlJyxcbiAgICBleHBsYW5hdGlvbjogJ0Z1biBjYXJ0b29uIGFkdmVudHVyZSBmb3IgbGF1Z2hzIFx1MjE5MiBFTlRFUlRBSU4hJyxcbiAgICBtaW5TaGlmdDogMSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZV9rbm9ja19rbm9jaycsXG4gICAgZm9ybWF0OiAnTEFVR0ggQlJFQUsnLFxuICAgIGhlYWRsaW5lOiAnS25vY2ssIEtub2NrISBXaG9cdTIwMTlzIFRoZXJlPycsXG4gICAgYm9keTogJ0xldHR1Y2UhIExldHR1Y2Ugd2hvPyBMZXR0dWNlIGluLCBpdFx1MjAxOXMgZnJlZXppbmcgb3V0IGhlcmUhJyxcbiAgICBwdXJwb3NlczogWydFJ10sXG4gICAgaXNIeWJyaWQ6IGZhbHNlLFxuICAgIGNsdWVMYWJlbDogJ0NvbWVkeSBSb3V0aW5lJyxcbiAgICBleHBsYW5hdGlvbjogJ0NsYXNzaWMga25vY2sta25vY2sgaHVtb3IgXHUyMTkyIEVOVEVSVEFJTiEnLFxuICAgIG1pblNoaWZ0OiAxLFxuICB9LFxuICB7XG4gICAgaWQ6ICdlX3BpcmF0ZV9yaHltZScsXG4gICAgZm9ybWF0OiAnUFVQUEVUIFRIRUFURVInLFxuICAgIGhlYWRsaW5lOiAnQ2FwdGFpbiBOb29kbGVcdTIwMTlzIEJ1bXB5IFZveWFnZScsXG4gICAgYm9keTogJ1dpdGggYSBydWJiZXIgZHVja3kgY29tcGFzcyBhbmQgYSBzcGFnaGV0dGkgc2FpbCwgaGUgc2V0IG9mZiBmb3IgR2lnZ2x5IElzbGFuZCEnLFxuICAgIHB1cnBvc2VzOiBbJ0UnXSxcbiAgICBpc0h5YnJpZDogZmFsc2UsXG4gICAgY2x1ZUxhYmVsOiAnUGxheWZ1bCBGaWN0aW9uJyxcbiAgICBleHBsYW5hdGlvbjogJ0ltYWdpbmF0aXZlIHB1cHBldCB0YWxlIFx1MjE5MiBFTlRFUlRBSU4hJyxcbiAgICBtaW5TaGlmdDogMixcbiAgfSxcbiAge1xuICAgIGlkOiAnZV9zbGltZV90YWxlbnQnLFxuICAgIGZvcm1hdDogJ1ZBUklFVFkgU0hPVycsXG4gICAgaGVhZGxpbmU6ICdUaGUgR3JlYXQgSnVnZ2xpbmcgTGxhbWEgU2hvd2Rvd24hJyxcbiAgICBib2R5OiAnVGhyZWUgdHV4ZWRvLXdlYXJpbmcgbGxhbWFzIGp1Z2dsZSBib3dsaW5nIHBpbnMgd2hpbGUgZGFuY2luZyB0aGUgY2hhLWNoYSEnLFxuICAgIHB1cnBvc2VzOiBbJ0UnXSxcbiAgICBpc0h5YnJpZDogZmFsc2UsXG4gICAgY2x1ZUxhYmVsOiAnR29vZnkgU3BlY3RhY2xlJyxcbiAgICBleHBsYW5hdGlvbjogJ1B1cmUgc2lsbHkgdmFyaWV0eS1zaG93IGZ1biBcdTIxOTIgRU5URVJUQUlOIScsXG4gICAgbWluU2hpZnQ6IDIsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2VfdGltZV9iYWNrcGFjaycsXG4gICAgZm9ybWF0OiAnU0NJLUZJIFNFUklFUycsXG4gICAgaGVhZGxpbmU6ICdUaGUgVGltZS1UcmF2ZWxpbmcgQmFja3BhY2snLFxuICAgIGJvZHk6ICdXaGVuIExlbyB1bnppcHBlZCBoaXMgbHVuY2hib3gsIGEgZnJpZW5kbHkgYmFieSBULVJleCBwb3BwZWQgb3V0IGFuZCBidXJwZWQhJyxcbiAgICBwdXJwb3NlczogWydFJ10sXG4gICAgaXNIeWJyaWQ6IGZhbHNlLFxuICAgIGNsdWVMYWJlbDogJ0FkdmVudHVyZSBGaWN0aW9uJyxcbiAgICBleHBsYW5hdGlvbjogJ0ltYWdpbmF0aXZlIHNjaS1maSBzdG9yeSBcdTIxOTIgRU5URVJUQUlOIScsXG4gICAgbWluU2hpZnQ6IDMsXG4gIH0sXG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09IEhZQlJJRCBTQ1JJUFRTIChEdWFsIFB1cnBvc2UhKSA9PT09PT09PT09PT09PT09PT09PT1cbiAge1xuICAgIGlkOiAnaF9pZV9wZW5ndWlucycsXG4gICAgZm9ybWF0OiAnRlVOIElORk9HUkFQSElDJyxcbiAgICBoZWFkbGluZTogJzUgSGlsYXJpb3VzIEZhY3RzIEFib3V0IENsdW1zeSBQZW5ndWlucyEnLFxuICAgIGJvZHk6ICdQZW5ndWlucyBzbGlkZSBvbiB0aGVpciBiZWxsaWVzIGF0IDE1IG1waFx1MjAxNGxpa2UgdGlueSB0dXhlZG8gdG9ib2dnYW5zIScsXG4gICAgcHVycG9zZXM6IFsnSScsICdFJ10sXG4gICAgaXNIeWJyaWQ6IHRydWUsXG4gICAgY2x1ZUxhYmVsOiAnRmFjdHMgKyBIdW1vcicsXG4gICAgZXhwbGFuYXRpb246ICdSZWFsIGZhY3RzICsgZnVubnkgc3R5bGUgPSBJTkZPUk0gJiBFTlRFUlRBSU4hJyxcbiAgICBtaW5TaGlmdDogMixcbiAgfSxcbiAge1xuICAgIGlkOiAnaF9pZV9kaW5vX3JhcCcsXG4gICAgZm9ybWF0OiAnU0NJRU5DRSBTT05HJyxcbiAgICBoZWFkbGluZTogJ1RoZSBTaWxseSBGb3NzaWwgUmFwOiBNZWV0IHRoZSBTdGVnb3NhdXJ1cyEnLFxuICAgIGJvZHk6ICdZbyEgTXkgYnJhaW4gd2FzIHdhbG51dC1zaXplZCwgbXkgdGFpbCBoYWQgZm91ciBzcGlrZXNcdTIwMTRmYWN0cyBvbiB0aGUgbWljIScsXG4gICAgcHVycG9zZXM6IFsnSScsICdFJ10sXG4gICAgaXNIeWJyaWQ6IHRydWUsXG4gICAgY2x1ZUxhYmVsOiAnU29uZyArIFNjaWVuY2UnLFxuICAgIGV4cGxhbmF0aW9uOiAnVGVhY2hlcyByZWFsIGZhY3RzIHdpdGggYSBmdW4gcmFwID0gSU5GT1JNICYgRU5URVJUQUlOIScsXG4gICAgbWluU2hpZnQ6IDIsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2hfaWVfYnVycF9zcGFjZScsXG4gICAgZm9ybWF0OiAnQ09NRURZIFNDSUVOQ0UnLFxuICAgIGhlYWRsaW5lOiAnV2h5IEFzdHJvbmF1dHMgQ2FuXHUyMDE5dCBCdXJwIGluIFNwYWNlIScsXG4gICAgYm9keTogJ1plcm8gZ3Jhdml0eSBrZWVwcyBnYXMgbWl4ZWQgaW4geW91ciBiZWxseVx1MjAxNHRhbGsgYWJvdXQgYSBmbG9hdGluZyB0dW1teSBnaWdnbGUhJyxcbiAgICBwdXJwb3NlczogWydJJywgJ0UnXSxcbiAgICBpc0h5YnJpZDogdHJ1ZSxcbiAgICBjbHVlTGFiZWw6ICdHb29meSBGYWN0JyxcbiAgICBleHBsYW5hdGlvbjogJ0Z1bm55IHNjaWVuY2UgZXhwbGFuYXRpb24gPSBJTkZPUk0gJiBFTlRFUlRBSU4hJyxcbiAgICBtaW5TaGlmdDogMixcbiAgfSxcbiAge1xuICAgIGlkOiAnaF9wZV9jZXJlYWxfc29uZycsXG4gICAgZm9ybWF0OiAnTVVTSUNBTCBBRCcsXG4gICAgaGVhZGxpbmU6ICdHYWxheHkgT1x1MjAxOXM6IFRoZSBTaWxsaWVzdCBDZXJlYWwgSmluZ2xlIScsXG4gICAgYm9keTogJ0RhbmNpbmcgYXN0cm9uYXV0cyBzaW5nIGEgd2Fja3kgdHVuZVx1MjAxNGdyYWIgYSBjcnVuY2gtdGFzdGljIGJveCB0b2RheSEnLFxuICAgIHB1cnBvc2VzOiBbJ1AnLCAnRSddLFxuICAgIGlzSHlicmlkOiB0cnVlLFxuICAgIGNsdWVMYWJlbDogJ0Z1bm55IEFkJyxcbiAgICBleHBsYW5hdGlvbjogJ0VudGVydGFpbnMgd2l0aCBhIHNvbmcgdG8gc2VsbCBjZXJlYWwgPSBQRVJTVUFERSAmIEVOVEVSVEFJTiEnLFxuICAgIG1pblNoaWZ0OiAyLFxuICB9LFxuICB7XG4gICAgaWQ6ICdoX3BlX3dhdGVycGFyaycsXG4gICAgZm9ybWF0OiAnQ09NRURZIFBST01PJyxcbiAgICBoZWFkbGluZTogJ1NwbGFzaHppbGxhOiBXaGVyZSBFdmVuIFNoYXJrcyBXZWFyIEZsb2F0aWVzIScsXG4gICAgYm9keTogJ0xhdWdoIGFsbCBkYXkgb24gb3VyIGdvb2Z5IGdpYW50IHNsaWRlc1x1MjAxNGJvb2sgeW91ciB3ZWVrZW5kIHBhc3NlcyBub3chJyxcbiAgICBwdXJwb3NlczogWydQJywgJ0UnXSxcbiAgICBpc0h5YnJpZDogdHJ1ZSxcbiAgICBjbHVlTGFiZWw6ICdQbGF5ZnVsIFBpdGNoJyxcbiAgICBleHBsYW5hdGlvbjogJ0pva2VzICsgXCJib29rIG5vdyFcIiA9IFBFUlNVQURFICYgRU5URVJUQUlOIScsXG4gICAgbWluU2hpZnQ6IDIsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2hfcGlfc29sYXJfZ3VpZGUnLFxuICAgIGZvcm1hdDogJ0ZBQ1RVQUwgUFNBJyxcbiAgICBoZWFkbGluZTogJzMgUHJvdmVuIFJlYXNvbnMgT3VyIFRvd24gU2hvdWxkIEdvIFNvbGFyJyxcbiAgICBib2R5OiAnU29sYXIgcGFuZWxzIGN1dCBwb3dlciBiaWxscyBieSA0MCUuIFZvdGUgdG8gYWRkIHJvb2Z0b3AgcGFuZWxzIHRoaXMgZmFsbCEnLFxuICAgIHB1cnBvc2VzOiBbJ1AnLCAnSSddLFxuICAgIGlzSHlicmlkOiB0cnVlLFxuICAgIGNsdWVMYWJlbDogJ0RhdGEgKyBDYWxsIHRvIEFjdGlvbicsXG4gICAgZXhwbGFuYXRpb246ICdVc2VzIHJlYWwgc3RhdHMgdG8gY29udmluY2UgeW91ID0gUEVSU1VBREUgJiBJTkZPUk0hJyxcbiAgICBtaW5TaGlmdDogMixcbiAgfSxcbiAge1xuICAgIGlkOiAnaF9waV9zbGVlcF90aXBzJyxcbiAgICBmb3JtYXQ6ICdIRUFMVEggUkVQT1JUJyxcbiAgICBoZWFkbGluZTogJ1doeSBLaWRzIE5lZWQgOSBIb3VycyBvZiBTbGVlcFx1MjAxNFN0YXJ0IFRvbmlnaHQhJyxcbiAgICBib2R5OiAnU3R1ZGllcyBzaG93IHNsZWVwIGdyb3dzIG1lbW9yeS4gVHVybiBvZmYgc2NyZWVucyBlYXJseSBhbmQgcmVzdCB1cCEnLFxuICAgIHB1cnBvc2VzOiBbJ1AnLCAnSSddLFxuICAgIGlzSHlicmlkOiB0cnVlLFxuICAgIGNsdWVMYWJlbDogJ1Jlc2VhcmNoICsgQWR2aWNlJyxcbiAgICBleHBsYW5hdGlvbjogJ1NjaWVuY2UgZmFjdHMgdXJnaW5nIGFjdGlvbiA9IFBFUlNVQURFICYgSU5GT1JNIScsXG4gICAgbWluU2hpZnQ6IDMsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2hfcGlfY29tcG9zdCcsXG4gICAgZm9ybWF0OiAnSE9XLVRPIFBTQScsXG4gICAgaGVhZGxpbmU6ICcyIEVhc3kgU3RlcHMgdG8gQ29tcG9zdFx1MjAxNFNhdmUgT3VyIExhbmRmaWxsIScsXG4gICAgYm9keTogJ0xheWVyIGZvb2Qgc2NyYXBzIHdpdGggZHJ5IGxlYXZlcy4gU3RhcnQgYSBiaW4gYXQgaG9tZSB0byBjdXQgdHJhc2ggYnkgMzAlIScsXG4gICAgcHVycG9zZXM6IFsnUCcsICdJJ10sXG4gICAgaXNIeWJyaWQ6IHRydWUsXG4gICAgY2x1ZUxhYmVsOiAnU3RlcHMgKyBQZXJzdWFzaW9uJyxcbiAgICBleHBsYW5hdGlvbjogJ1RlYWNoZXMgc3RlcHMgKyB1cmdlcyB5b3UgdG8gYWN0ID0gUEVSU1VBREUgJiBJTkZPUk0hJyxcbiAgICBtaW5TaGlmdDogMyxcbiAgfSxcbiAge1xuICAgIGlkOiAnaF9wZV9jb21pY19ib29rJyxcbiAgICBmb3JtYXQ6ICdTVE9SWSBBRCcsXG4gICAgaGVhZGxpbmU6ICdDYW4gU3VwZXItSGFtc3RlciBTYXZlIENoZWVzZSBDaXR5PyBCdXkgSXNzdWUgIzEhJyxcbiAgICBib2R5OiAnRm9sbG93IGhpcyBoaWxhcmlvdXMgY2FwZS10YW5nbGVkIGFkdmVudHVyZVx1MjAxNHBpY2sgdXAgeW91ciBjb3B5IHRvZGF5IScsXG4gICAgcHVycG9zZXM6IFsnUCcsICdFJ10sXG4gICAgaXNIeWJyaWQ6IHRydWUsXG4gICAgY2x1ZUxhYmVsOiAnU3RvcnkgSG9vayArIEFkJyxcbiAgICBleHBsYW5hdGlvbjogJ0Z1biBzdG9yeSBob29rIHNlbGxpbmcgYSBjb21pYyA9IFBFUlNVQURFICYgRU5URVJUQUlOIScsXG4gICAgbWluU2hpZnQ6IDMsXG4gIH0sXG5dO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY29uc3QgU0ZYX1VSTFMgPSB7XG4gIGJnbTogJ2Fzc2V0cy9hdWRpby9zdHVkaW9fYmdtLm1wMycsXG4gIGRpYWxDbGljazogJ2Fzc2V0cy9hdWRpby9kaWFsX2NsaWNrLndhdicsXG4gIHJvdXRlQ29ycmVjdDogJ2Fzc2V0cy9hdWRpby9yb3V0ZV9jb3JyZWN0LndhdicsXG4gIGh5YnJpZEJvbnVzOiAnYXNzZXRzL2F1ZGlvL2h5YnJpZF9ib251cy53YXYnLFxuICBzdGF0aWNHbGl0Y2g6ICdhc3NldHMvYXVkaW8vc3RhdGljX2dsaXRjaC53YXYnLFxuICBzaGlmdENvbXBsZXRlOiAnYXNzZXRzL2F1ZGlvL3NoaWZ0X2NvbXBsZXRlLndhdicsXG4gIGJlbHRXaG9vc2g6ICdhc3NldHMvYXVkaW8vYmVsdF93aG9vc2gud2F2Jyxcbn07XG5cbmNsYXNzIFN0dWRpb0F1ZGlvIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtUGxheWluZyA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnY2hhbm5lbF9waWVfc3R1ZGlvX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgdGhpcy5tYW5hZ2VyLmxvYWQoU0ZYX1VSTFMpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFpbCBzb2Z0bHkgaWYgYXVkaW8gZGVjb2RpbmcgaXMgYmxvY2tlZCBpbiBoZWFkbGVzcyBicm93c2Vyc1xuICAgIH1cbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSB7XG4gICAgICB2b2lkIHRoaXMuaW5pdCgpLnRoZW4oKCkgPT4ge1xuICAgICAgICBpZiAoIXRoaXMuYmdtUGxheWluZykge1xuICAgICAgICAgIHRoaXMuYmdtUGxheWluZyA9IHRydWU7XG4gICAgICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDQ1MCB9KTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICghdGhpcy5iZ21QbGF5aW5nKSB7XG4gICAgICB0aGlzLmJnbVBsYXlpbmcgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDQ1MCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5RGlhbENsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdkaWFsQ2xpY2snLCB7IHZvbHVtZTogMC43LCBqaXR0ZXI6IDAuMDQgfSk7XG4gIH1cblxuICBwbGF5Q29ycmVjdChzdHJlYWs6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHJhdGUgPSBNYXRoLm1pbigxLjI2LCAxLjAgKyBNYXRoLm1heCgwLCBzdHJlYWsgLSAxKSAqIDAuMDM1KTtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgncm91dGVDb3JyZWN0JywgeyB2b2x1bWU6IDAuNzUsIHJhdGUgfSk7XG4gIH1cblxuICBwbGF5SHlicmlkKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdoeWJyaWRCb251cycsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICB9XG5cbiAgcGxheVN0YXRpY0dsaXRjaCgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnc3RhdGljR2xpdGNoJywgeyB2b2x1bWU6IDAuODUsIG1pbkdhcE1zOiAxMjAgfSk7XG4gIH1cblxuICBwbGF5U2hpZnRDb21wbGV0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnc2hpZnRDb21wbGV0ZScsIHsgdm9sdW1lOiAwLjggfSk7XG4gIH1cblxuICBwbGF5QmVsdFdob29zaCgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnYmVsdFdob29zaCcsIHsgdm9sdW1lOiAwLjMyLCBqaXR0ZXI6IDAuMDggfSk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxufVxuXG5leHBvcnQgY29uc3Qgc3R1ZGlvQXVkaW8gPSBuZXcgU3R1ZGlvQXVkaW8oKTtcbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJLENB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LElBRTNDO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixNQUFNO0FBQUEsTUFDTixVQUFVLENBQUMsR0FBRztBQUFBLE1BQ2QsVUFBVTtBQUFBLE1BQ1YsV0FBVztBQUFBLE1BQ1gsYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixNQUFNO0FBQUEsTUFDTixVQUFVLENBQUMsR0FBRztBQUFBLE1BQ2QsVUFBVTtBQUFBLE1BQ1YsV0FBVztBQUFBLE1BQ1gsYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixNQUFNO0FBQUEsTUFDTixVQUFVLENBQUMsR0FBRztBQUFBLE1BQ2QsVUFBVTtBQUFBLE1BQ1YsV0FBVztBQUFBLE1BQ1gsYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixNQUFNO0FBQUEsTUFDTixVQUFVLENBQUMsR0FBRztBQUFBLE1BQ2QsVUFBVTtBQUFBLE1BQ1YsV0FBVztBQUFBLE1BQ1gsYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixNQUFNO0FBQUEsTUFDTixVQUFVLENBQUMsR0FBRztBQUFBLE1BQ2QsVUFBVTtBQUFBLE1BQ1YsV0FBVztBQUFBLE1BQ1gsYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixNQUFNO0FBQUEsTUFDTixVQUFVLENBQUMsR0FBRztBQUFBLE1BQ2QsVUFBVTtBQUFBLE1BQ1YsV0FBVztBQUFBLE1BQ1gsYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixNQUFNO0FBQUEsTUFDTixVQUFVLENBQUMsR0FBRztBQUFBLE1BQ2QsVUFBVTtBQUFBLE1BQ1YsV0FBVztBQUFBLE1BQ1gsYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixNQUFNO0FBQUEsTUFDTixVQUFVLENBQUMsR0FBRztBQUFBLE1BQ2QsVUFBVTtBQUFBLE1BQ1YsV0FBVztBQUFBLE1BQ1gsYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixNQUFNO0FBQUEsTUFDTixVQUFVLENBQUMsR0FBRztBQUFBLE1BQ2QsVUFBVTtBQUFBLE1BQ1YsV0FBVztBQUFBLE1BQ1gsYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLElBQ1o7QUFBQTtBQUFBLElBR0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFFBQVE7QUFBQSxNQUNSLFVBQVU7QUFBQSxNQUNWLE1BQU07QUFBQSxNQUNOLFVBQVUsQ0FBQyxHQUFHO0FBQUEsTUFDZCxVQUFVO0FBQUEsTUFDVixXQUFXO0FBQUEsTUFDWCxhQUFhO0FBQUEsTUFDYixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFFBQVE7QUFBQSxNQUNSLFVBQVU7QUFBQSxNQUNWLE1BQU07QUFBQSxNQUNOLFVBQVUsQ0FBQyxHQUFHO0FBQUEsTUFDZCxVQUFVO0FBQUEsTUFDVixXQUFXO0FBQUEsTUFDWCxhQUFhO0FBQUEsTUFDYixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFFBQVE7QUFBQSxNQUNSLFVBQVU7QUFBQSxNQUNWLE1BQU07QUFBQSxNQUNOLFVBQVUsQ0FBQyxHQUFHO0FBQUEsTUFDZCxVQUFVO0FBQUEsTUFDVixXQUFXO0FBQUEsTUFDWCxhQUFhO0FBQUEsTUFDYixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFFBQVE7QUFBQSxNQUNSLFVBQVU7QUFBQSxNQUNWLE1BQU07QUFBQSxNQUNOLFVBQVUsQ0FBQyxHQUFHO0FBQUEsTUFDZCxVQUFVO0FBQUEsTUFDVixXQUFXO0FBQUEsTUFDWCxhQUFhO0FBQUEsTUFDYixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFFBQVE7QUFBQSxNQUNSLFVBQVU7QUFBQSxNQUNWLE1BQU07QUFBQSxNQUNOLFVBQVUsQ0FBQyxHQUFHO0FBQUEsTUFDZCxVQUFVO0FBQUEsTUFDVixXQUFXO0FBQUEsTUFDWCxhQUFhO0FBQUEsTUFDYixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFFBQVE7QUFBQSxNQUNSLFVBQVU7QUFBQSxNQUNWLE1BQU07QUFBQSxNQUNOLFVBQVUsQ0FBQyxHQUFHO0FBQUEsTUFDZCxVQUFVO0FBQUEsTUFDVixXQUFXO0FBQUEsTUFDWCxhQUFhO0FBQUEsTUFDYixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFFBQVE7QUFBQSxNQUNSLFVBQVU7QUFBQSxNQUNWLE1BQU07QUFBQSxNQUNOLFVBQVUsQ0FBQyxHQUFHO0FBQUEsTUFDZCxVQUFVO0FBQUEsTUFDVixXQUFXO0FBQUEsTUFDWCxhQUFhO0FBQUEsTUFDYixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFFBQVE7QUFBQSxNQUNSLFVBQVU7QUFBQSxNQUNWLE1BQU07QUFBQSxNQUNOLFVBQVUsQ0FBQyxHQUFHO0FBQUEsTUFDZCxVQUFVO0FBQUEsTUFDVixXQUFXO0FBQUEsTUFDWCxhQUFhO0FBQUEsTUFDYixVQUFVO0FBQUEsSUFDWjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFFBQVE7QUFBQSxNQUNSLFVBQVU7QUFBQSxNQUNWLE1BQU07QUFBQSxNQUNOLFVBQVUsQ0FBQyxHQUFHO0FBQUEsTUFDZCxVQUFVO0FBQUEsTUFDVixXQUFXO0FBQUEsTUFDWCxhQUFhO0FBQUEsTUFDYixVQUFVO0FBQUEsSUFDWjtBQUFBO0FBQUEsSUFHQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osUUFBUTtBQUFBLE1BQ1IsVUFBVTtBQUFBLE1BQ1YsTUFBTTtBQUFBLE1BQ04sVUFBVSxDQUFDLEdBQUc7QUFBQSxNQUNkLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLGFBQWE7QUFBQSxNQUNiLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osUUFBUTtBQUFBLE1BQ1IsVUFBVTtBQUFBLE1BQ1YsTUFBTTtBQUFBLE1BQ04sVUFBVSxDQUFDLEdBQUc7QUFBQSxNQUNkLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLGFBQWE7QUFBQSxNQUNiLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osUUFBUTtBQUFBLE1BQ1IsVUFBVTtBQUFBLE1BQ1YsTUFBTTtBQUFBLE1BQ04sVUFBVSxDQUFDLEdBQUc7QUFBQSxNQUNkLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLGFBQWE7QUFBQSxNQUNiLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osUUFBUTtBQUFBLE1BQ1IsVUFBVTtBQUFBLE1BQ1YsTUFBTTtBQUFBLE1BQ04sVUFBVSxDQUFDLEdBQUc7QUFBQSxNQUNkLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLGFBQWE7QUFBQSxNQUNiLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osUUFBUTtBQUFBLE1BQ1IsVUFBVTtBQUFBLE1BQ1YsTUFBTTtBQUFBLE1BQ04sVUFBVSxDQUFDLEdBQUc7QUFBQSxNQUNkLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLGFBQWE7QUFBQSxNQUNiLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osUUFBUTtBQUFBLE1BQ1IsVUFBVTtBQUFBLE1BQ1YsTUFBTTtBQUFBLE1BQ04sVUFBVSxDQUFDLEdBQUc7QUFBQSxNQUNkLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLGFBQWE7QUFBQSxNQUNiLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osUUFBUTtBQUFBLE1BQ1IsVUFBVTtBQUFBLE1BQ1YsTUFBTTtBQUFBLE1BQ04sVUFBVSxDQUFDLEdBQUc7QUFBQSxNQUNkLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLGFBQWE7QUFBQSxNQUNiLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osUUFBUTtBQUFBLE1BQ1IsVUFBVTtBQUFBLE1BQ1YsTUFBTTtBQUFBLE1BQ04sVUFBVSxDQUFDLEdBQUc7QUFBQSxNQUNkLFVBQVU7QUFBQSxNQUNWLFdBQVc7QUFBQSxNQUNYLGFBQWE7QUFBQSxNQUNiLFVBQVU7QUFBQSxJQUNaO0FBQUE7QUFBQSxJQUdBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixNQUFNO0FBQUEsTUFDTixVQUFVLENBQUMsS0FBSyxHQUFHO0FBQUEsTUFDbkIsVUFBVTtBQUFBLE1BQ1YsV0FBVztBQUFBLE1BQ1gsYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixNQUFNO0FBQUEsTUFDTixVQUFVLENBQUMsS0FBSyxHQUFHO0FBQUEsTUFDbkIsVUFBVTtBQUFBLE1BQ1YsV0FBVztBQUFBLE1BQ1gsYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixNQUFNO0FBQUEsTUFDTixVQUFVLENBQUMsS0FBSyxHQUFHO0FBQUEsTUFDbkIsVUFBVTtBQUFBLE1BQ1YsV0FBVztBQUFBLE1BQ1gsYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixNQUFNO0FBQUEsTUFDTixVQUFVLENBQUMsS0FBSyxHQUFHO0FBQUEsTUFDbkIsVUFBVTtBQUFBLE1BQ1YsV0FBVztBQUFBLE1BQ1gsYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixNQUFNO0FBQUEsTUFDTixVQUFVLENBQUMsS0FBSyxHQUFHO0FBQUEsTUFDbkIsVUFBVTtBQUFBLE1BQ1YsV0FBVztBQUFBLE1BQ1gsYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixNQUFNO0FBQUEsTUFDTixVQUFVLENBQUMsS0FBSyxHQUFHO0FBQUEsTUFDbkIsVUFBVTtBQUFBLE1BQ1YsV0FBVztBQUFBLE1BQ1gsYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLElBQ1o7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixVQUFVO0FBQUEsTUFDVixNQUFNO0FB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QixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixzQkFBWSxlQUFlLEVBQUU7QUFBQSxRQUMvQjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFVBQVUsVUFBVSxPQUFPO0FBQ3pCLGlCQUFTLE9BQU87QUFBQSxNQUNsQjtBQUFBLE1BQ0EsYUFBYSxTQUFvQjtBQUMvQixvQkFBWSxrQkFBa0IsT0FBTztBQUFBLE1BQ3ZDO0FBQUEsTUFDQSxRQUFRO0FBQ04sYUFBSyxNQUFNLE1BQU0sYUFBYTtBQUFBLE1BQ2hDO0FBQUEsTUFDQSxTQUFTO0FBQ1AsYUFBSyxNQUFNLE9BQU8sYUFBYTtBQUFBLE1BQ2pDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
