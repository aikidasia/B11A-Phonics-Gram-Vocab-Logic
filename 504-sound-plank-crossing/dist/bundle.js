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

  // ../tmp/pf-build-phaser-shim-BcJOwu/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-BcJOwu/phaser-global-shim.cjs"(exports, module) {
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

  // src/data/phonics.ts
  var SOUNDS = {
    sh: {
      code: "sh",
      category: "digraph",
      phonemeText: "/sh/",
      spokenHint: "shh",
      shortRule: "1 fused digraph sound"
    },
    ch: {
      code: "ch",
      category: "digraph",
      phonemeText: "/ch/",
      spokenHint: "chuh",
      shortRule: "1 fused digraph sound"
    },
    th: {
      code: "th",
      category: "digraph",
      phonemeText: "/th/",
      spokenHint: "thh",
      shortRule: "1 fused digraph sound"
    },
    wh: {
      code: "wh",
      category: "digraph",
      phonemeText: "/wh/",
      spokenHint: "wuh",
      shortRule: "1 fused digraph sound"
    },
    bl: {
      code: "bl",
      category: "blend",
      phonemeText: "/b/ + /l/",
      spokenHint: "buh-luh",
      shortRule: "2 twin blend sounds"
    },
    cr: {
      code: "cr",
      category: "blend",
      phonemeText: "/k/ + /r/",
      spokenHint: "kuh-ruh",
      shortRule: "2 twin blend sounds"
    },
    st: {
      code: "st",
      category: "blend",
      phonemeText: "/s/ + /t/",
      spokenHint: "sss-tuh",
      shortRule: "2 twin blend sounds"
    }
  };
  var WORD_BANK = {
    ship: { id: "ship", word: "ship", onset: "sh", rime: "ip", category: "digraph", iconKey: "icon_ship" },
    shop: { id: "shop", word: "shop", onset: "sh", rime: "op", category: "digraph", iconKey: "icon_shop" },
    shell: { id: "shell", word: "shell", onset: "sh", rime: "ell", category: "digraph", iconKey: "icon_shell" },
    chick: { id: "chick", word: "chick", onset: "ch", rime: "ick", category: "digraph", iconKey: "icon_chick" },
    chest: { id: "chest", word: "chest", onset: "ch", rime: "est", category: "digraph", iconKey: "icon_chest" },
    chair: { id: "chair", word: "chair", onset: "ch", rime: "air", category: "digraph", iconKey: "icon_chair" },
    thumb: { id: "thumb", word: "thumb", onset: "th", rime: "umb", category: "digraph", iconKey: "icon_thumb" },
    thorn: { id: "thorn", word: "thorn", onset: "th", rime: "orn", category: "digraph", iconKey: "icon_thorn" },
    whale: { id: "whale", word: "whale", onset: "wh", rime: "ale", category: "digraph", iconKey: "icon_whale" },
    wheel: { id: "wheel", word: "wheel", onset: "wh", rime: "eel", category: "digraph", iconKey: "icon_wheel" },
    crab: { id: "crab", word: "crab", onset: "cr", rime: "ab", category: "blend", iconKey: "icon_crab" },
    crown: { id: "crown", word: "crown", onset: "cr", rime: "own", category: "blend", iconKey: "icon_crown" },
    star: { id: "star", word: "star", onset: "st", rime: "ar", category: "blend", iconKey: "icon_star" },
    stamp: { id: "stamp", word: "stamp", onset: "st", rime: "amp", category: "blend", iconKey: "icon_stamp" },
    stone: { id: "stone", word: "stone", onset: "st", rime: "one", category: "blend", iconKey: "icon_stone" },
    blimp: { id: "blimp", word: "blimp", onset: "bl", rime: "imp", category: "blend", iconKey: "icon_blimp" },
    block: { id: "block", word: "block", onset: "bl", rime: "ock", category: "blend", iconKey: "icon_block" }
  };
  var WORLD_WIDTH = 1280;
  var WORLD_HEIGHT = 720;
  var TRAY_TOP_Y = 562;
  var TRAY_CENTER_Y = 636;
  var LEVELS = [
    {
      id: 1,
      name: "Sunny Brook",
      subtitle: "Snap a fused Digraph plank and a twin Blend plank!",
      rivers: [
        {
          width: 86,
          points: [
            { x: 430, y: -24 },
            { x: 410, y: 185 },
            { x: 445, y: 315 },
            { x: 425, y: 445 },
            { x: 450, y: 565 }
          ]
        },
        {
          width: 86,
          points: [
            { x: 855, y: -24 },
            { x: 880, y: 190 },
            { x: 840, y: 330 },
            { x: 865, y: 460 },
            { x: 845, y: 565 }
          ]
        }
      ],
      cartPath: [
        { x: 90, y: 315 },
        { x: 260, y: 315 },
        { x: 445, y: 315 },
        { x: 640, y: 325 },
        { x: 840, y: 330 },
        { x: 1030, y: 325 },
        { x: 1185, y: 320 }
      ],
      rivalPath: [
        { x: 95, y: 145 },
        { x: 310, y: 138 },
        { x: 640, y: 132 },
        { x: 960, y: 138 },
        { x: 1185, y: 155 }
      ],
      gaps: [
        { id: "l1_g1", x: 445, y: 315, angle: 0, wordId: "ship", pathIndex: 2, signOffsetX: 0, signOffsetY: -102 },
        { id: "l1_g2", x: 840, y: 330, angle: 0, wordId: "crab", pathIndex: 4, signOffsetX: 0, signOffsetY: -102 }
      ],
      distractors: ["ch", "st"],
      discoveries: [
        { id: "l1_d1", x: 642, y: 462, label: "Meadow Compass" }
      ],
      trees: [
        { x: 165, y: 455, scale: 0.34 },
        { x: 280, y: 485, scale: 0.28 },
        { x: 635, y: 215, scale: 0.31 },
        { x: 1045, y: 468, scale: 0.35 },
        { x: 1155, y: 435, scale: 0.27 },
        { x: 225, y: 205, scale: 0.26 }
      ],
      cartSpeed: 42,
      rivalSpeed: 33,
      currentSpeed: 22,
      showSocketHint: true
    },
    {
      id: 2,
      name: "Millstream Fork",
      subtitle: "Three bridges ahead! Watch the drifting river planks.",
      rivers: [
        {
          width: 80,
          points: [
            { x: 345, y: -24 },
            { x: 365, y: 185 },
            { x: 340, y: 335 },
            { x: 375, y: 465 },
            { x: 350, y: 565 }
          ]
        },
        {
          width: 82,
          points: [
            { x: 650, y: -24 },
            { x: 620, y: 185 },
            { x: 650, y: 320 },
            { x: 625, y: 450 },
            { x: 660, y: 565 }
          ]
        },
        {
          width: 80,
          points: [
            { x: 945, y: -24 },
            { x: 970, y: 190 },
            { x: 945, y: 335 },
            { x: 920, y: 470 },
            { x: 955, y: 565 }
          ]
        }
      ],
      cartPath: [
        { x: 85, y: 340 },
        { x: 210, y: 340 },
        { x: 340, y: 335 },
        { x: 495, y: 325 },
        { x: 650, y: 320 },
        { x: 800, y: 330 },
        { x: 945, y: 335 },
        { x: 1185, y: 335 }
      ],
      rivalPath: [
        { x: 85, y: 132 },
        { x: 400, y: 128 },
        { x: 780, y: 128 },
        { x: 1185, y: 145 }
      ],
      gaps: [
        { id: "l2_g1", x: 340, y: 335, angle: 0, wordId: "chick", pathIndex: 2, signOffsetX: 0, signOffsetY: -102 },
        { id: "l2_g2", x: 650, y: 320, angle: 0, wordId: "star", pathIndex: 4, signOffsetX: 0, signOffsetY: -102 },
        { id: "l2_g3", x: 945, y: 335, angle: 0, wordId: "whale", pathIndex: 6, signOffsetX: 0, signOffsetY: -102 }
      ],
      distractors: ["sh", "cr"],
      discoveries: [
        { id: "l2_d1", x: 496, y: 474, label: "Millstream Star" }
      ],
      trees: [
        { x: 155, y: 475, scale: 0.34 },
        { x: 495, y: 210, scale: 0.28 },
        { x: 795, y: 465, scale: 0.32 },
        { x: 1110, y: 460, scale: 0.33 },
        { x: 195, y: 215, scale: 0.25 }
      ],
      cartSpeed: 46,
      rivalSpeed: 39,
      currentSpeed: 30,
      showSocketHint: true
    },
    {
      id: 3,
      name: "Willow Bend",
      subtitle: "Listen closely to th, bl, and sh along the winding river!",
      rivers: [
        {
          width: 82,
          points: [
            { x: 320, y: -24 },
            { x: 340, y: 200 },
            { x: 315, y: 360 },
            { x: 350, y: 565 }
          ]
        },
        {
          width: 82,
          points: [
            { x: 640, y: -24 },
            { x: 670, y: 190 },
            { x: 635, y: 335 },
            { x: 605, y: 465 },
            { x: 645, y: 565 }
          ]
        },
        {
          width: 82,
          points: [
            { x: 955, y: -24 },
            { x: 925, y: 200 },
            { x: 960, y: 355 },
            { x: 935, y: 565 }
          ]
        }
      ],
      cartPath: [
        { x: 80, y: 365 },
        { x: 205, y: 365 },
        { x: 315, y: 360 },
        { x: 480, y: 345 },
        { x: 635, y: 335 },
        { x: 800, y: 350 },
        { x: 960, y: 355 },
        { x: 1185, y: 350 }
      ],
      rivalPath: [
        { x: 85, y: 132 },
        { x: 420, y: 126 },
        { x: 820, y: 130 },
        { x: 1185, y: 145 }
      ],
      gaps: [
        { id: "l3_g1", x: 315, y: 360, angle: 0, wordId: "thumb", pathIndex: 2, signOffsetX: 0, signOffsetY: -102 },
        { id: "l3_g2", x: 635, y: 335, angle: 0, wordId: "blimp", pathIndex: 4, signOffsetX: 0, signOffsetY: -102 },
        { id: "l3_g3", x: 960, y: 355, angle: 0, wordId: "shop", pathIndex: 6, signOffsetX: 0, signOffsetY: -102 }
      ],
      distractors: ["wh", "st"],
      discoveries: [
        { id: "l3_d1", x: 482, y: 482, label: "Willow Compass" },
        { id: "l3_d2", x: 798, y: 208, label: "Sunlit Medallion" }
      ],
      trees: [
        { x: 150, y: 480, scale: 0.33 },
        { x: 470, y: 215, scale: 0.27 },
        { x: 795, y: 472, scale: 0.32 },
        { x: 1125, y: 472, scale: 0.34 },
        { x: 1120, y: 220, scale: 0.26 }
      ],
      cartSpeed: 50,
      rivalSpeed: 43,
      currentSpeed: 36,
      showSocketHint: true
    },
    {
      id: 4,
      name: "Twin Rapids",
      subtitle: "Four crossings! The river current is brisk!",
      rivers: [
        {
          width: 74,
          points: [
            { x: 280, y: -24 },
            { x: 295, y: 190 },
            { x: 275, y: 345 },
            { x: 295, y: 565 }
          ]
        },
        {
          width: 74,
          points: [
            { x: 525, y: -24 },
            { x: 510, y: 195 },
            { x: 525, y: 335 },
            { x: 505, y: 565 }
          ]
        },
        {
          width: 74,
          points: [
            { x: 775, y: -24 },
            { x: 790, y: 195 },
            { x: 775, y: 345 },
            { x: 795, y: 565 }
          ]
        },
        {
          width: 74,
          points: [
            { x: 1020, y: -24 },
            { x: 1005, y: 190 },
            { x: 1020, y: 335 },
            { x: 1005, y: 565 }
          ]
        }
      ],
      cartPath: [
        { x: 75, y: 345 },
        { x: 180, y: 345 },
        { x: 275, y: 345 },
        { x: 400, y: 340 },
        { x: 525, y: 335 },
        { x: 650, y: 340 },
        { x: 775, y: 345 },
        { x: 900, y: 340 },
        { x: 1020, y: 335 },
        { x: 1190, y: 335 }
      ],
      rivalPath: [
        { x: 75, y: 126 },
        { x: 430, y: 122 },
        { x: 820, y: 124 },
        { x: 1190, y: 138 }
      ],
      gaps: [
        { id: "l4_g1", x: 275, y: 345, angle: 0, wordId: "crown", pathIndex: 2, signOffsetX: 0, signOffsetY: -102 },
        { id: "l4_g2", x: 525, y: 335, angle: 0, wordId: "chest", pathIndex: 4, signOffsetX: 0, signOffsetY: 104 },
        { id: "l4_g3", x: 775, y: 345, angle: 0, wordId: "stamp", pathIndex: 6, signOffsetX: 0, signOffsetY: -102 },
        { id: "l4_g4", x: 1020, y: 335, angle: 0, wordId: "wheel", pathIndex: 8, signOffsetX: 0, signOffsetY: 104 }
      ],
      distractors: ["th", "bl"],
      discoveries: [
        { id: "l4_d1", x: 402, y: 478, label: "Rapids Compass" },
        { id: "l4_d2", x: 896, y: 212, label: "Golden Crest" }
      ],
      trees: [
        { x: 145, y: 472, scale: 0.32 },
        { x: 650, y: 475, scale: 0.3 },
        { x: 650, y: 205, scale: 0.25 },
        { x: 1140, y: 470, scale: 0.32 }
      ],
      cartSpeed: 52,
      rivalSpeed: 46,
      currentSpeed: 42,
      showSocketHint: false
    },
    {
      id: 5,
      name: "Grand Valley Delta",
      subtitle: "Final crossing! Master every digraph and blend to win!",
      rivers: [
        {
          width: 74,
          points: [
            { x: 275, y: -24 },
            { x: 290, y: 200 },
            { x: 270, y: 345 },
            { x: 295, y: 565 }
          ]
        },
        {
          width: 74,
          points: [
            { x: 520, y: -24 },
            { x: 505, y: 195 },
            { x: 525, y: 340 },
            { x: 505, y: 565 }
          ]
        },
        {
          width: 74,
          points: [
            { x: 775, y: -24 },
            { x: 795, y: 195 },
            { x: 770, y: 345 },
            { x: 795, y: 565 }
          ]
        },
        {
          width: 74,
          points: [
            { x: 1025, y: -24 },
            { x: 1005, y: 190 },
            { x: 1025, y: 335 },
            { x: 1010, y: 565 }
          ]
        }
      ],
      cartPath: [
        { x: 75, y: 345 },
        { x: 175, y: 345 },
        { x: 270, y: 345 },
        { x: 398, y: 342 },
        { x: 525, y: 340 },
        { x: 648, y: 342 },
        { x: 770, y: 345 },
        { x: 898, y: 340 },
        { x: 1025, y: 335 },
        { x: 1190, y: 335 }
      ],
      rivalPath: [
        { x: 75, y: 126 },
        { x: 430, y: 122 },
        { x: 820, y: 124 },
        { x: 1190, y: 138 }
      ],
      gaps: [
        { id: "l5_g1", x: 270, y: 345, angle: 0, wordId: "block", pathIndex: 2, signOffsetX: 0, signOffsetY: -102 },
        { id: "l5_g2", x: 525, y: 340, angle: 0, wordId: "thorn", pathIndex: 4, signOffsetX: 0, signOffsetY: 104 },
        { id: "l5_g3", x: 770, y: 345, angle: 0, wordId: "shell", pathIndex: 6, signOffsetX: 0, signOffsetY: -102 },
        { id: "l5_g4", x: 1025, y: 335, angle: 0, wordId: "stone", pathIndex: 8, signOffsetX: 0, signOffsetY: 104 }
      ],
      distractors: ["ch", "cr"],
      discoveries: [
        { id: "l5_d1", x: 398, y: 478, label: "Valley Compass" },
        { id: "l5_d2", x: 648, y: 210, label: "Master Star" }
      ],
      trees: [
        { x: 145, y: 470, scale: 0.33 },
        { x: 648, y: 476, scale: 0.3 },
        { x: 898, y: 476, scale: 0.28 },
        { x: 1142, y: 472, scale: 0.33 }
      ],
      cartSpeed: 55,
      rivalSpeed: 49,
      currentSpeed: 46,
      showSocketHint: false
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

  // src/audio/soundSystem.ts
  var SoundSystem = class {
    audio;
    bgmLoaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "sound_plank_crossing_muted"
      });
    }
    async init() {
      try {
        const res = await this.audio.load({
          bgm: "assets/audio/countryside_bgm.mp3"
        });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      const next = this.audio.toggleMute();
      if (!next && this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 400 });
      }
      return next;
    }
    getCtxAndOut() {
      if (this.audio.isMuted()) return null;
      this.audio.unlock();
      if (!this.audio.context || !this.audio.sfxGain) return null;
      return { ctx: this.audio.context, out: this.audio.sfxGain };
    }
    /** Delightful sunlit wooden marimba + bell chime on correct plank placement */
    playSnapChime() {
      const pair = this.getCtxAndOut();
      if (!pair) return;
      const { ctx, out } = pair;
      const now = ctx.currentTime;
      const clickOsc = ctx.createOscillator();
      const clickGain = ctx.createGain();
      clickOsc.type = "triangle";
      clickOsc.frequency.setValueAtTime(240, now);
      clickOsc.frequency.exponentialRampToValueAtTime(110, now + 0.06);
      clickGain.gain.setValueAtTime(0.45, now);
      clickGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.07);
      clickOsc.connect(clickGain).connect(out);
      clickOsc.start(now);
      clickOsc.stop(now + 0.08);
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((freq, i) => {
        const t = now + i * 0.065;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.28, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.42);
        osc.connect(gain).connect(out);
        osc.start(t);
        osc.stop(t + 0.45);
      });
    }
    /** Gentle wooden thud + springy wobble on phoneme mismatch */
    playWobbleMismatch() {
      const pair = this.getCtxAndOut();
      if (!pair) return;
      const { ctx, out } = pair;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.linearRampToValueAtTime(155, now + 0.12);
      osc.frequency.linearRampToValueAtTime(185, now + 0.22);
      osc.frequency.linearRampToValueAtTime(135, now + 0.34);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.38);
      osc.connect(gain).connect(out);
      osc.start(now);
      osc.stop(now + 0.4);
    }
    /** Soft water plop when picking up or dropping a floating plank */
    playWaterPlop(up = true) {
      const pair = this.getCtxAndOut();
      if (!pair) return;
      const { ctx, out } = pair;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(up ? 310 : 480, now);
      osc.frequency.exponentialRampToValueAtTime(up ? 580 : 250, now + 0.1);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.12);
      osc.connect(gain).connect(out);
      osc.start(now);
      osc.stop(now + 0.13);
    }
    /** Brass cart warning bell when delivery cart bumps an open gap */
    playCartBell() {
      const pair = this.getCtxAndOut();
      if (!pair) return;
      const { ctx, out } = pair;
      const now = ctx.currentTime;
      [880, 1174.66].forEach((freq, idx) => {
        const t = now + idx * 0.11;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.26, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.25);
        osc.connect(gain).connect(out);
        osc.start(t);
        osc.stop(t + 0.27);
      });
    }
    /** Sparkling harp arpeggio on hidden discovery token pickup */
    playDiscoveryHarp() {
      const pair = this.getCtxAndOut();
      if (!pair) return;
      const { ctx, out } = pair;
      const now = ctx.currentTime;
      const notes = [587.33, 739.99, 880, 1174.66, 1479.98];
      notes.forEach((freq, i) => {
        const t = now + i * 0.055;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.24, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.45);
        osc.connect(gain).connect(out);
        osc.start(t);
        osc.stop(t + 0.48);
      });
    }
    /** Celebratory countryside fanfare on level clear */
    playLevelFanfare() {
      const pair = this.getCtxAndOut();
      if (!pair) return;
      const { ctx, out } = pair;
      const now = ctx.currentTime;
      const melody = [
        { f: 523.25, t: 0, d: 0.14 },
        { f: 659.25, t: 0.13, d: 0.14 },
        { f: 783.99, t: 0.26, d: 0.14 },
        { f: 1046.5, t: 0.4, d: 0.45 }
      ];
      for (const m of melody) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(m.f, now + m.t);
        gain.gain.setValueAtTime(0.28, now + m.t);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + m.t + m.d);
        osc.connect(gain).connect(out);
        osc.start(now + m.t);
        osc.stop(now + m.t + m.d + 0.03);
      }
    }
    /** Crisp UI click */
    playUiClick() {
      const pair = this.getCtxAndOut();
      if (!pair) return;
      const { ctx, out } = pair;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.05);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.06);
      osc.connect(gain).connect(out);
      osc.start(now);
      osc.stop(now + 0.07);
    }
    /** Safe Web Speech API phoneme & word pronunciation (never throws in headless browsers) */
    speak(text) {
      if (this.audio.isMuted()) return;
      try {
        if (typeof window !== "undefined" && "speechSynthesis" in window && window.speechSynthesis) {
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(text);
          utter.lang = "en-US";
          utter.rate = 0.92;
          utter.pitch = 1.08;
          window.speechSynthesis.speak(utter);
        }
      } catch {
      }
    }
  };

  // src/ui/hudController.ts
  var HudController = class {
    hudTop;
    levelText;
    heartsEl;
    scoreEl;
    discoveryText;
    muteBtn;
    hearBtn;
    toastEl;
    toastTitle;
    toastBody;
    toastTimer = null;
    modalTitle;
    modalComplete;
    modalGameOver;
    modalVictory;
    completeHeading;
    completeStars;
    completeSummary;
    statScore;
    statRival;
    statDiscoveries;
    gameoverReason;
    victorySummary;
    victoryScore;
    victoryStarsCount;
    constructor(callbacks) {
      this.hudTop = document.getElementById("hud-top");
      this.levelText = document.getElementById("hud-level-text");
      this.heartsEl = document.getElementById("hud-hearts");
      this.scoreEl = document.getElementById("hud-score");
      this.discoveryText = document.getElementById("hud-discovery-text");
      this.muteBtn = document.getElementById("btn-mute");
      this.hearBtn = document.getElementById("btn-hear");
      this.toastEl = document.getElementById("phoneme-toast");
      this.toastTitle = document.getElementById("toast-title");
      this.toastBody = document.getElementById("toast-body");
      this.modalTitle = document.getElementById("modal-title");
      this.modalComplete = document.getElementById("modal-complete");
      this.modalGameOver = document.getElementById("modal-gameover");
      this.modalVictory = document.getElementById("modal-victory");
      this.completeHeading = document.getElementById("complete-heading");
      this.completeStars = document.getElementById("complete-stars");
      this.completeSummary = document.getElementById("complete-summary");
      this.statScore = document.getElementById("stat-score");
      this.statRival = document.getElementById("stat-rival");
      this.statDiscoveries = document.getElementById("stat-discoveries");
      this.gameoverReason = document.getElementById("gameover-reason");
      this.victorySummary = document.getElementById("victory-summary");
      this.victoryScore = document.getElementById("victory-score");
      this.victoryStarsCount = document.getElementById("victory-stars-count");
      document.getElementById("btn-play")?.addEventListener("click", callbacks.onPlay);
      document.getElementById("btn-next-level")?.addEventListener("click", callbacks.onNextLevel);
      document.getElementById("btn-replay-level")?.addEventListener("click", callbacks.onReplayLevel);
      document.getElementById("btn-retry")?.addEventListener("click", callbacks.onRetry);
      document.getElementById("btn-play-again")?.addEventListener("click", callbacks.onPlayAgain);
      this.muteBtn.addEventListener("click", callbacks.onToggleMute);
      this.hearBtn.addEventListener("click", callbacks.onHearNextWord);
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      const hint = document.getElementById("title-control-hint");
      if (hint) {
        hint.textContent = isCoarse ? "Drag a floating wood plank onto a bridge gap, or tap a plank then tap a gap!" : "Drag a floating plank onto a bridge gap, or click a plank then click a gap!";
      }
    }
    updateHud(state) {
      this.hudTop.classList.toggle("visible", state.screen === "playing");
      this.levelText.textContent = `River ${state.levelIndex + 1}: ${state.levelName}`;
      this.scoreEl.textContent = String(state.score);
      this.discoveryText.textContent = `${state.discoveriesFound}/${state.discoveriesTotal}`;
      let heartsHtml = "";
      for (let i = 0; i < 3; i++) {
        heartsHtml += i < state.lives ? "<span>\u2764\uFE0F</span>" : '<span class="heart-lost">\u2764\uFE0F</span>';
      }
      this.heartsEl.innerHTML = heartsHtml;
      this.muteBtn.textContent = state.muted ? "\u{1F507}" : "\u{1F3B5}";
      this.muteBtn.classList.toggle("muted", state.muted);
    }
    setScreen(screen) {
      this.modalTitle.classList.toggle("visible", screen === "title");
      this.modalComplete.classList.toggle("visible", screen === "level_complete");
      this.modalGameOver.classList.toggle("visible", screen === "gameover");
      this.modalVictory.classList.toggle("visible", screen === "victory");
      this.hudTop.classList.toggle("visible", screen === "playing");
      if (screen !== "playing") {
        this.hideToast();
      }
    }
    showLevelComplete(opts) {
      this.completeHeading.textContent = `${opts.levelName} Cleared!`;
      let starsHtml = "";
      for (let i = 0; i < 3; i++) {
        starsHtml += i < opts.stars ? "<span>\u2B50</span>" : '<span class="star-dim">\u2B50</span>';
      }
      this.completeStars.innerHTML = starsHtml;
      this.completeSummary.textContent = opts.beatRival ? `The delivery cart beat the rival courier across ${opts.levelName}!` : `Your delivery cart crossed ${opts.levelName} safely! Beat the rival next time for a bonus star!`;
      this.statScore.textContent = `Score: ${opts.score}`;
      this.statRival.textContent = opts.beatRival ? "Rival: Beat!" : "Rival: Ahead";
      this.statDiscoveries.textContent = `Discoveries: ${opts.discoveriesFound}/${opts.discoveriesTotal}`;
      const nextBtn = document.getElementById("btn-next-level");
      if (nextBtn) {
        nextBtn.textContent = opts.isLastLevel ? "Finish Valley" : "Next River";
      }
      this.setScreen("level_complete");
    }
    showGameOver(reason) {
      this.gameoverReason.textContent = reason;
      this.setScreen("gameover");
    }
    showVictory(totalScore, totalStars, maxStars) {
      this.victorySummary.textContent = "Every river bridge in the sunlit countryside is repaired and glowing!";
      this.victoryScore.textContent = `Total Score: ${totalScore}`;
      this.victoryStarsCount.textContent = `Stars: ${totalStars}/${maxStars}`;
      this.setScreen("victory");
    }
    showToast(title, body, kind, durationMs = 2800) {
      this.toastTitle.textContent = title;
      this.toastBody.textContent = body;
      this.toastEl.classList.remove("success", "mismatch");
      if (kind !== "info") {
        this.toastEl.classList.add(kind);
      }
      this.toastEl.classList.add("show");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.hideToast();
      }, durationMs);
    }
    hideToast() {
      this.toastEl.classList.remove("show");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
        this.toastTimer = null;
      }
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/art/wordIcons.ts
  function makeCanvasTexture(scene, key, w, h, draw) {
    if (scene.textures.exists(key)) return;
    const canvasTex = scene.textures.createCanvas(key, w, h);
    if (!canvasTex) return;
    const ctx = canvasTex.getContext();
    ctx.clearRect(0, 0, w, h);
    draw(ctx, w, h);
    canvasTex.refresh();
  }
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function generatePlankTextures(scene) {
    const soundDefs = [
      { code: "sh", category: "digraph" },
      { code: "ch", category: "digraph" },
      { code: "th", category: "digraph" },
      { code: "wh", category: "digraph" },
      { code: "bl", category: "blend" },
      { code: "cr", category: "blend" },
      { code: "st", category: "blend" }
    ];
    const createLabeledPlank = (code, category, luminous) => {
      const key = luminous ? `plank_${code}_glow` : `plank_${code}`;
      makeCanvasTexture(scene, key, 128, 128, (ctx) => {
        const px = 8;
        const py = 20;
        const pw = 112;
        const ph = 88;
        if (luminous) {
          ctx.save();
          ctx.shadowColor = category === "digraph" ? "#ffe066" : "#80e5ff";
          ctx.shadowBlur = 14;
          roundRect(ctx, px, py, pw, ph, 14);
          ctx.fillStyle = category === "digraph" ? "rgba(255, 224, 102, 0.55)" : "rgba(128, 229, 255, 0.55)";
          ctx.fill();
          ctx.restore();
        }
        if (category === "digraph") {
          const grad = ctx.createLinearGradient(0, py, 0, py + ph);
          grad.addColorStop(0, luminous ? "#ffe594" : "#f7ca6d");
          grad.addColorStop(0.5, luminous ? "#f5b841" : "#e09a38");
          grad.addColorStop(1, "#ba721f");
          roundRect(ctx, px, py, pw, ph, 16);
          ctx.fillStyle = grad;
          ctx.fill();
          ctx.strokeStyle = "rgba(110, 58, 14, 0.22)";
          ctx.lineWidth = 2.5;
          for (let i = 0; i < 4; i++) {
            const gy = py + 16 + i * 18;
            ctx.beginPath();
            ctx.moveTo(px + 10, gy);
            ctx.quadraticCurveTo(px + pw * 0.5, gy + (i % 2 === 0 ? 5 : -4), px + pw - 10, gy);
            ctx.stroke();
          }
          roundRect(ctx, px, py, pw, ph, 16);
          ctx.strokeStyle = luminous ? "#fff4b8" : "#5e3414";
          ctx.lineWidth = 4.5;
          ctx.stroke();
          ctx.fillStyle = "#ffe999";
          ctx.strokeStyle = "#7c4a12";
          ctx.lineWidth = 2.5;
          roundRect(ctx, px + pw / 2 - 15, py - 4, 30, 12, 5);
          ctx.fill();
          ctx.stroke();
          roundRect(ctx, px + pw / 2 - 15, py + ph - 8, 30, 12, 5);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#fff1b3";
          for (const [rx, ry] of [
            [px + 14, py + 14],
            [px + pw - 14, py + 14],
            [px + 14, py + ph - 14],
            [px + pw - 14, py + ph - 14]
          ]) {
            ctx.beginPath();
            ctx.arc(rx, ry, 3.5, 0, Math.PI * 2);
            ctx.fill();
            ctx.stroke();
          }
        } else {
          const halfW = (pw - 6) / 2;
          const leftX = px;
          const rightX = px + halfW + 6;
          const drawHalf = (hx, lighter) => {
            const grad = ctx.createLinearGradient(0, py, 0, py + ph);
            grad.addColorStop(0, lighter ? "#f6d8a6" : "#ecc68c");
            grad.addColorStop(0.55, lighter ? "#dfa964" : "#d29852");
            grad.addColorStop(1, "#a96e32");
            roundRect(ctx, hx, py, halfW, ph, 10);
            ctx.fillStyle = grad;
            ctx.fill();
            ctx.strokeStyle = "rgba(98, 56, 20, 0.22)";
            ctx.lineWidth = 2;
            for (let i = 0; i < 3; i++) {
              const gy = py + 20 + i * 22;
              ctx.beginPath();
              ctx.moveTo(hx + 6, gy);
              ctx.lineTo(hx + halfW - 6, gy + (i % 2 === 0 ? 3 : -3));
              ctx.stroke();
            }
            roundRect(ctx, hx, py, halfW, ph, 10);
            ctx.strokeStyle = luminous ? "#c7f2ff" : "#2c5f82";
            ctx.lineWidth = 4;
            ctx.stroke();
          };
          drawHalf(leftX, true);
          drawHalf(rightX, false);
          ctx.fillStyle = "#73c6f2";
          ctx.strokeStyle = "#255373";
          ctx.lineWidth = 2;
          roundRect(ctx, px + halfW - 3, py + 10, 12, 9, 3);
          ctx.fill();
          ctx.stroke();
          roundRect(ctx, px + halfW - 3, py + ph - 19, 12, 9, 3);
          ctx.fill();
          ctx.stroke();
          ctx.fillStyle = "#3b2412";
          ctx.fillRect(px + halfW + 1.5, py + 22, 3, ph - 44);
        }
        ctx.save();
        ctx.font = 'bold 40px LilitaOne, "Arial Rounded MT Bold", sans-serif';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.lineJoin = "round";
        ctx.lineWidth = 7;
        ctx.strokeStyle = "#fff8e1";
        ctx.fillStyle = "#3d200a";
        const textY = luminous ? 64 : 56;
        if (category === "digraph") {
          ctx.strokeText(code, 64, textY);
          ctx.fillText(code, 64, textY);
        } else {
          ctx.strokeText(code[0], 37, textY);
          ctx.fillText(code[0], 37, textY);
          ctx.strokeText(code[1], 91, textY);
          ctx.fillText(code[1], 91, textY);
        }
        if (!luminous) {
          const pillW = 68;
          const pillH = 18;
          const pillX = 64 - pillW / 2;
          const pillY = 82;
          roundRect(ctx, pillX, pillY, pillW, pillH, 6);
          ctx.fillStyle = category === "digraph" ? "#fff3c4" : "#dff4ff";
          ctx.fill();
          ctx.lineWidth = 2;
          ctx.strokeStyle = category === "digraph" ? "#8c5319" : "#255373";
          ctx.stroke();
          ctx.font = "bold 11px VarelaRound, sans-serif";
          ctx.fillStyle = category === "digraph" ? "#5e3414" : "#1b4f72";
          ctx.fillText(category === "digraph" ? "1 SOUND" : "2 SOUNDS", 64, pillY + pillH / 2 + 0.5);
        }
        ctx.restore();
      });
    };
    for (const s of soundDefs) {
      createLabeledPlank(s.code, s.category, false);
      createLabeledPlank(s.code, s.category, true);
    }
    makeCanvasTexture(scene, "sparkle_star", 32, 32, (ctx) => {
      ctx.translate(16, 16);
      ctx.fillStyle = "#fff9d6";
      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const r = i % 2 === 0 ? 14 : 5;
        const a = i * Math.PI / 4;
        const x = Math.cos(a) * r;
        const y = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
    });
  }
  function generateWordIconTextures(scene) {
    const stroke = "#4a2c17";
    const drawIcon = (key, fn) => {
      makeCanvasTexture(scene, key, 128, 128, (ctx) => {
        ctx.save();
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        fn(ctx);
        ctx.restore();
      });
    };
    drawIcon("icon_ship", (ctx) => {
      ctx.fillStyle = "#53b7e8";
      ctx.beginPath();
      ctx.ellipse(64, 98, 46, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#b9652b";
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(22, 74);
      ctx.lineTo(106, 74);
      ctx.lineTo(92, 98);
      ctx.lineTo(36, 98);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#6b4226";
      ctx.fillRect(61, 20, 6, 54);
      ctx.fillStyle = "#fff8e7";
      ctx.beginPath();
      ctx.moveTo(67, 24);
      ctx.quadraticCurveTo(104, 45, 98, 68);
      ctx.lineTo(67, 68);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffe082";
      ctx.beginPath();
      ctx.moveTo(61, 30);
      ctx.lineTo(32, 66);
      ctx.lineTo(61, 66);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#e74c3c";
      ctx.beginPath();
      ctx.moveTo(64, 16);
      ctx.lineTo(84, 22);
      ctx.lineTo(64, 28);
      ctx.closePath();
      ctx.fill();
    });
    drawIcon("icon_shop", (ctx) => {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 4;
      ctx.fillStyle = "#fff0cc";
      roundRect(ctx, 24, 48, 80, 56, 6);
      ctx.fill();
      ctx.stroke();
      const colors = ["#e74c3c", "#ffffff", "#e74c3c", "#ffffff", "#e74c3c"];
      for (let i = 0; i < 5; i++) {
        ctx.fillStyle = colors[i];
        ctx.beginPath();
        ctx.moveTo(18 + i * 18.4, 30);
        ctx.lineTo(18 + (i + 1) * 18.4, 30);
        ctx.lineTo(18 + (i + 1) * 18.4, 52);
        ctx.arc(18 + (i + 0.5) * 18.4, 52, 9.2, 0, Math.PI);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = "#8b5a2b";
      roundRect(ctx, 36, 66, 24, 38, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#7ad0f5";
      roundRect(ctx, 68, 66, 26, 22, 4);
      ctx.fill();
      ctx.stroke();
    });
    drawIcon("icon_shell", (ctx) => {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 4;
      ctx.fillStyle = "#ffbfa8";
      ctx.beginPath();
      ctx.moveTo(64, 98);
      ctx.quadraticCurveTo(18, 84, 22, 52);
      ctx.quadraticCurveTo(36, 22, 64, 24);
      ctx.quadraticCurveTo(92, 22, 106, 52);
      ctx.quadraticCurveTo(110, 84, 64, 98);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#d4745c";
      ctx.lineWidth = 3;
      for (const tx of [34, 48, 64, 80, 94]) {
        ctx.beginPath();
        ctx.moveTo(64, 94);
        ctx.lineTo(tx, 34);
        ctx.stroke();
      }
      ctx.fillStyle = "#f29b82";
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      roundRect(ctx, 48, 92, 32, 14, 6);
      ctx.fill();
      ctx.stroke();
    });
    drawIcon("icon_chick", (ctx) => {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#e67e22";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(54, 94);
      ctx.lineTo(54, 108);
      ctx.lineTo(44, 108);
      ctx.moveTo(74, 94);
      ctx.lineTo(74, 108);
      ctx.lineTo(84, 108);
      ctx.stroke();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 4;
      ctx.fillStyle = "#ffe047";
      ctx.beginPath();
      ctx.arc(64, 66, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f7c52b";
      ctx.beginPath();
      ctx.ellipse(42, 70, 13, 18, -0.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffe047";
      ctx.beginPath();
      ctx.moveTo(58, 34);
      ctx.quadraticCurveTo(64, 16, 70, 34);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#2d1c10";
      ctx.beginPath();
      ctx.arc(54, 56, 4.5, 0, Math.PI * 2);
      ctx.arc(76, 56, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#ff8c24";
      ctx.beginPath();
      ctx.moveTo(58, 64);
      ctx.lineTo(72, 64);
      ctx.lineTo(65, 76);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });
    drawIcon("icon_chest", (ctx) => {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 4;
      ctx.fillStyle = "#a85f27";
      roundRect(ctx, 22, 40, 84, 62, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#c97836";
      roundRect(ctx, 20, 34, 88, 28, 10);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffd54f";
      ctx.fillRect(34, 34, 10, 68);
      ctx.strokeRect(34, 34, 10, 68);
      ctx.fillRect(84, 34, 10, 68);
      ctx.strokeRect(84, 34, 10, 68);
      roundRect(ctx, 56, 54, 16, 20, 4);
      ctx.fill();
      ctx.stroke();
    });
    drawIcon("icon_chair", (ctx) => {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 4;
      ctx.fillStyle = "#c57b3b";
      roundRect(ctx, 36, 22, 56, 42, 8);
      ctx.fill();
      ctx.stroke();
      roundRect(ctx, 28, 64, 72, 16, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#9b5a23";
      ctx.fillRect(36, 80, 10, 30);
      ctx.strokeRect(36, 80, 10, 30);
      ctx.fillRect(82, 80, 10, 30);
      ctx.strokeRect(82, 80, 10, 30);
    });
    drawIcon("icon_thumb", (ctx) => {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 4;
      ctx.fillStyle = "#4e9af1";
      roundRect(ctx, 18, 56, 22, 44, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffcf9e";
      ctx.beginPath();
      ctx.moveTo(40, 60);
      ctx.lineTo(54, 44);
      ctx.quadraticCurveTo(56, 20, 68, 22);
      ctx.quadraticCurveTo(78, 24, 74, 48);
      ctx.lineTo(96, 48);
      ctx.quadraticCurveTo(106, 48, 106, 58);
      ctx.quadraticCurveTo(106, 68, 102, 72);
      ctx.quadraticCurveTo(104, 82, 96, 86);
      ctx.quadraticCurveTo(96, 98, 84, 98);
      ctx.lineTo(40, 98);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffd54f";
      ctx.beginPath();
      ctx.arc(65, 34, 5, 0, Math.PI * 2);
      ctx.fill();
    });
    drawIcon("icon_thorn", (ctx) => {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 4;
      ctx.fillStyle = "#4aa842";
      ctx.beginPath();
      ctx.moveTo(54, 108);
      ctx.lineTo(66, 24);
      ctx.lineTo(76, 26);
      ctx.lineTo(66, 108);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#7bd15a";
      ctx.beginPath();
      ctx.moveTo(60, 68);
      ctx.lineTo(30, 56);
      ctx.lineTo(58, 82);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(71, 56);
      ctx.lineTo(98, 44);
      ctx.lineTo(69, 70);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#e74c3c";
      ctx.beginPath();
      ctx.arc(71, 28, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    drawIcon("icon_whale", (ctx) => {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#56c2f5";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(56, 42);
      ctx.quadraticCurveTo(54, 22, 40, 24);
      ctx.moveTo(56, 42);
      ctx.quadraticCurveTo(58, 22, 72, 24);
      ctx.stroke();
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 4;
      ctx.fillStyle = "#4592d6";
      ctx.beginPath();
      ctx.moveTo(22, 76);
      ctx.quadraticCurveTo(20, 40, 62, 42);
      ctx.quadraticCurveTo(92, 44, 96, 68);
      ctx.lineTo(112, 54);
      ctx.lineTo(110, 74);
      ctx.lineTo(116, 86);
      ctx.lineTo(94, 80);
      ctx.quadraticCurveTo(70, 96, 34, 94);
      ctx.quadraticCurveTo(22, 92, 22, 76);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#d9f2ff";
      ctx.beginPath();
      ctx.ellipse(48, 86, 22, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#1d2b3a";
      ctx.beginPath();
      ctx.arc(40, 68, 4, 0, Math.PI * 2);
      ctx.fill();
    });
    drawIcon("icon_wheel", (ctx) => {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 4;
      ctx.fillStyle = "#c47b35";
      ctx.beginPath();
      ctx.arc(64, 64, 44, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fff8e7";
      ctx.beginPath();
      ctx.arc(64, 64, 31, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = "#8d4f1d";
      ctx.lineWidth = 6;
      for (let i = 0; i < 4; i++) {
        const a = i * Math.PI / 4;
        ctx.beginPath();
        ctx.moveTo(64 - Math.cos(a) * 31, 64 - Math.sin(a) * 31);
        ctx.lineTo(64 + Math.cos(a) * 31, 64 + Math.sin(a) * 31);
        ctx.stroke();
      }
      ctx.fillStyle = "#ffd54f";
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.arc(64, 64, 11, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    drawIcon("icon_crab", (ctx) => {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 4;
      for (const dir of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(64 + dir * 24, 72 + i * 8);
          ctx.lineTo(64 + dir * 46, 78 + i * 10);
          ctx.stroke();
        }
      }
      ctx.fillStyle = "#e74c3c";
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(64 + dir * 34, 42, 13, 0.3, Math.PI * 1.85);
        ctx.lineTo(64 + dir * 34, 42);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = "#f05442";
      ctx.beginPath();
      ctx.ellipse(64, 72, 32, 22, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(52, 50, 6, 0, Math.PI * 2);
      ctx.arc(76, 50, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#1a1a1a";
      ctx.beginPath();
      ctx.arc(52, 50, 3, 0, Math.PI * 2);
      ctx.arc(76, 50, 3, 0, Math.PI * 2);
      ctx.fill();
    });
    drawIcon("icon_crown", (ctx) => {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 4;
      ctx.fillStyle = "#ffd23f";
      ctx.beginPath();
      ctx.moveTo(22, 92);
      ctx.lineTo(18, 42);
      ctx.lineTo(44, 62);
      ctx.lineTo(64, 28);
      ctx.lineTo(84, 62);
      ctx.lineTo(110, 42);
      ctx.lineTo(106, 92);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      const gems = [
        { x: 42, y: 78, c: "#3498db" },
        { x: 64, y: 76, c: "#e74c3c" },
        { x: 86, y: 78, c: "#2ecc71" }
      ];
      for (const g of gems) {
        ctx.fillStyle = g.c;
        ctx.beginPath();
        ctx.arc(g.x, g.y, 7, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    });
    drawIcon("icon_star", (ctx) => {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 4;
      ctx.fillStyle = "#ffd53d";
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 46 : 21;
        const a = -Math.PI / 2 + i * Math.PI / 5;
        const x = 64 + Math.cos(a) * r;
        const y = 66 + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#4a2c17";
      ctx.beginPath();
      ctx.arc(54, 64, 4, 0, Math.PI * 2);
      ctx.arc(74, 64, 4, 0, Math.PI * 2);
      ctx.fill();
    });
    drawIcon("icon_stamp", (ctx) => {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 4;
      ctx.fillStyle = "#fff9eb";
      roundRect(ctx, 24, 20, 80, 88, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#6ec6f5";
      ctx.fillRect(34, 30, 60, 68);
      ctx.strokeRect(34, 30, 60, 68);
      ctx.fillStyle = "#ffd54f";
      ctx.beginPath();
      ctx.arc(52, 48, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#53b85b";
      ctx.beginPath();
      ctx.moveTo(34, 98);
      ctx.quadraticCurveTo(64, 60, 94, 98);
      ctx.closePath();
      ctx.fill();
    });
    drawIcon("icon_stone", (ctx) => {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 4;
      ctx.fillStyle = "#9aa8b3";
      ctx.beginPath();
      ctx.moveTo(22, 84);
      ctx.quadraticCurveTo(18, 46, 52, 34);
      ctx.quadraticCurveTo(88, 28, 104, 58);
      ctx.quadraticCurveTo(110, 86, 84, 96);
      ctx.quadraticCurveTo(46, 102, 22, 84);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#c2ced6";
      ctx.beginPath();
      ctx.ellipse(54, 52, 20, 10, -0.25, 0, Math.PI * 2);
      ctx.fill();
    });
    drawIcon("icon_blimp", (ctx) => {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 4;
      ctx.fillStyle = "#e74c3c";
      ctx.beginPath();
      ctx.moveTo(86, 42);
      ctx.lineTo(108, 28);
      ctx.lineTo(104, 54);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(86, 74);
      ctx.lineTo(108, 88);
      ctx.lineTo(104, 62);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f39c12";
      roundRect(ctx, 48, 82, 28, 14, 4);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#58b4f0";
      ctx.beginPath();
      ctx.ellipse(60, 58, 44, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#ffe066";
      ctx.fillRect(20, 52, 80, 11);
      ctx.strokeRect(20, 52, 80, 11);
    });
    drawIcon("icon_block", (ctx) => {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = 4;
      ctx.fillStyle = "#ff8a65";
      ctx.beginPath();
      ctx.moveTo(64, 22);
      ctx.lineTo(104, 42);
      ctx.lineTo(64, 62);
      ctx.lineTo(24, 42);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#f4511e";
      ctx.beginPath();
      ctx.moveTo(24, 42);
      ctx.lineTo(64, 62);
      ctx.lineTo(64, 104);
      ctx.lineTo(24, 84);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#d84315";
      ctx.beginPath();
      ctx.moveTo(64, 62);
      ctx.lineTo(104, 42);
      ctx.lineTo(104, 84);
      ctx.lineTo(64, 104);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#fff8e7";
      ctx.font = "bold 24px sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("A", 44, 82);
    });
  }

  // src/scenes/GameScene.ts
  function buildPathSampler(points) {
    const cumDist = [0];
    let total = 0;
    for (let i = 1; i < points.length; i++) {
      const dx = points[i].x - points[i - 1].x;
      const dy = points[i].y - points[i - 1].y;
      total += Math.hypot(dx, dy);
      cumDist.push(total);
    }
    return { points, cumDist, totalLength: Math.max(1, total) };
  }
  function samplePath(sampler, dist) {
    const clamped = import_phaser.default.Math.Clamp(dist, 0, sampler.totalLength);
    for (let i = 1; i < sampler.points.length; i++) {
      if (clamped <= sampler.cumDist[i] || i === sampler.points.length - 1) {
        const segStart = sampler.cumDist[i - 1];
        const segLen = Math.max(1e-4, sampler.cumDist[i] - segStart);
        const t = import_phaser.default.Math.Clamp((clamped - segStart) / segLen, 0, 1);
        const p0 = sampler.points[i - 1];
        const p1 = sampler.points[i];
        return {
          x: import_phaser.default.Math.Linear(p0.x, p1.x, t),
          y: import_phaser.default.Math.Linear(p0.y, p1.y, t),
          angle: Math.atan2(p1.y - p0.y, p1.x - p0.x)
        };
      }
    }
    const last = sampler.points[sampler.points.length - 1];
    return { x: last.x, y: last.y, angle: 0 };
  }
  var GameScene = class extends import_phaser.default.Scene {
    soundSys;
    hud;
    saveData = { bestScore: 0, starsByLevel: LEVELS.map(() => 0), unlockedLevel: 0 };
    onSaveCallback;
    screen = "title";
    levelIndex = 0;
    level;
    paused = false;
    score = 0;
    lives = 3;
    mistakes = 0;
    starsEarned = 0;
    elapsedTime = 0;
    // World layers
    meadowTile;
    terrainLayer;
    rippleGfx;
    entityLayer;
    plankLayer;
    fxLayer;
    // Entities
    gaps = [];
    planks = [];
    discoveries = [];
    selectedPlank = null;
    cartSprite;
    rivalSprite;
    carpenterSprite;
    cartSampler;
    rivalSampler;
    cartDist = 0;
    rivalDist = 0;
    cartBumpCooldown = 0;
    rivalFinished = false;
    cartFinished = false;
    resizeHandler;
    constructor() {
      super({ key: "GameScene" });
    }
    configure(opts) {
      this.soundSys = opts.soundSys;
      this.hud = opts.hud;
      this.saveData = opts.saveData;
      this.onSaveCallback = opts.onSave;
    }
    preload() {
      this.load.image("meadow_grass", "assets/backgrounds/meadow_grass.png");
      this.load.image("delivery_cart", "assets/sprites/delivery_cart.png");
      this.load.image("rival_courier", "assets/sprites/rival_courier.png");
      this.load.image("carpenter", "assets/sprites/carpenter.png");
      this.load.image("tree_canopy", "assets/sprites/tree_canopy.png");
      this.load.image("discovery_token", "assets/sprites/discovery_token.png");
    }
    create() {
      generatePlankTextures(this);
      generateWordIconTextures(this);
      this.meadowTile = this.add.tileSprite(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, 2600, 1800, "meadow_grass");
      this.meadowTile.setTileScale(0.45, 0.45);
      this.meadowTile.setDepth(0);
      this.terrainLayer = this.add.container(0, 0).setDepth(10);
      this.rippleGfx = this.add.graphics().setDepth(15);
      this.entityLayer = this.add.container(0, 0).setDepth(20);
      this.plankLayer = this.add.container(0, 0).setDepth(30);
      this.fxLayer = this.add.container(0, 0).setDepth(40);
      this.setupKeyboardControls();
      this.loadLevel(0, "title");
      this.layoutCamera();
      this.resizeHandler = () => this.layoutCamera();
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
      this.input.once("pointerdown", () => {
        this.soundSys.unlockAndStartBgm();
      });
    }
    layoutCamera() {
      const cam = this.cameras.main;
      if (!cam) return;
      const vw = Math.max(1, this.scale.width);
      const vh = Math.max(1, this.scale.height);
      const zoom = Math.min(vw / WORLD_WIDTH, vh / WORLD_HEIGHT);
      cam.setZoom(zoom);
      cam.centerOn(WORLD_WIDTH / 2, WORLD_HEIGHT / 2);
    }
    setupKeyboardControls() {
      this.input.keyboard?.on("keydown", (ev) => {
        if (ev.key === "m" || ev.key === "M") {
          this.toggleMute();
          return;
        }
        if (this.screen !== "playing") {
          if ((ev.key === "Enter" || ev.key === " ") && this.screen === "title") {
            this.startGame();
          }
          return;
        }
        if (ev.key === "h" || ev.key === "H") {
          this.speakNextOpenWord();
          return;
        }
        const num = parseInt(ev.key, 10);
        if (num >= 1 && num <= 9) {
          const available = this.planks.filter((p) => !p.placed);
          if (available[num - 1]) {
            this.selectPlank(available[num - 1]);
          }
          return;
        }
        if ((ev.key === "Enter" || ev.key === " ") && this.selectedPlank) {
          const nextGap = this.gaps.find((g) => !g.fixed);
          if (nextGap) {
            this.attemptSnap(this.selectedPlank, nextGap);
          }
        }
      });
    }
    // ===== Public API for HUD & window.game =====
    startGame() {
      this.soundSys.unlockAndStartBgm();
      this.soundSys.playUiClick();
      this.score = 0;
      this.loadLevel(0, "playing");
    }
    startLevel(index) {
      this.soundSys.unlockAndStartBgm();
      this.soundSys.playUiClick();
      const clamped = import_phaser.default.Math.Clamp(index, 0, LEVELS.length - 1);
      this.loadLevel(clamped, "playing");
    }
    nextLevel() {
      this.soundSys.playUiClick();
      if (this.levelIndex + 1 < LEVELS.length) {
        this.loadLevel(this.levelIndex + 1, "playing");
      } else {
        this.screen = "victory";
        const totalStars = this.saveData.starsByLevel.reduce((a, b) => a + b, 0);
        this.hud.showVictory(this.score, totalStars, LEVELS.length * 3);
        this.soundSys.playLevelFanfare();
      }
    }
    replayLevel() {
      this.soundSys.playUiClick();
      this.loadLevel(this.levelIndex, "playing");
    }
    toggleMute() {
      this.soundSys.toggleMute();
      this.syncHud();
    }
    speakNextOpenWord() {
      const nextGap = this.gaps.find((g) => !g.fixed);
      if (!nextGap) return;
      this.soundSys.playUiClick();
      this.soundSys.speak(nextGap.word.word);
      const sInfo = SOUNDS[nextGap.word.onset];
      this.hud.showToast(
        `Listen: "${nextGap.word.word}"`,
        `Starts with ${sInfo.category === "digraph" ? "1 fused digraph sound" : "2 twin blend sounds"}!`,
        "info",
        2200
      );
    }
    pauseSim() {
      this.paused = true;
    }
    resumeSim() {
      this.paused = false;
    }
    /** Deterministic simulation stepping for pf-playtest */
    sim(seconds) {
      const step = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 1e-4) {
        const dt = Math.min(step, remaining);
        this.stepSimulation(dt);
        remaining -= dt;
      }
    }
    /** Programmatic tile placement helper for deterministic testing */
    placeTileBySound(gapIndex, sound) {
      if (this.screen !== "playing") return false;
      const gap = this.gaps[gapIndex];
      if (!gap || gap.fixed) return false;
      const plank = this.planks.find((p) => !p.placed && p.sound === sound);
      if (!plank) return false;
      return this.attemptSnap(plank, gap);
    }
    collectDiscoveryByIndex(index) {
      const disc = this.discoveries[index];
      if (!disc || disc.collected) return false;
      this.collectDiscovery(disc);
      return true;
    }
    getStateSnapshot() {
      const totalStars = this.saveData.starsByLevel.reduce((a, b) => a + b, 0);
      return {
        screen: this.screen,
        levelIndex: this.levelIndex,
        levelName: this.level ? this.level.name : "",
        score: this.score,
        lives: this.lives,
        starsEarned: this.starsEarned,
        totalStars,
        gapsFixed: this.gaps.filter((g) => g.fixed).length,
        gapsTotal: this.gaps.length,
        discoveriesFound: this.discoveries.filter((d) => d.collected).length,
        discoveriesTotal: this.discoveries.length,
        mistakes: this.mistakes,
        muted: this.soundSys ? this.soundSys.isMuted() : false,
        player: {
          x: Math.round(this.cartSprite ? this.cartSprite.x : 0),
          y: Math.round(this.cartSprite ? this.cartSprite.y : 0),
          cartProgress: this.cartSampler ? Number((this.cartDist / this.cartSampler.totalLength).toFixed(3)) : 0,
          rivalProgress: this.rivalSampler ? Number((this.rivalDist / this.rivalSampler.totalLength).toFixed(3)) : 0
        }
      };
    }
    // ===== Level Construction =====
    clearLevelObjects() {
      this.terrainLayer.removeAll(true);
      this.entityLayer.removeAll(true);
      this.plankLayer.removeAll(true);
      this.fxLayer.removeAll(true);
      for (const p of this.planks) {
        p.sprite.destroy();
        p.selectRing.destroy();
      }
      this.rippleGfx.clear();
      this.gaps = [];
      this.planks = [];
      this.discoveries = [];
      this.selectedPlank = null;
    }
    loadLevel(index, targetScreen) {
      this.clearLevelObjects();
      this.levelIndex = index;
      this.level = LEVELS[index];
      this.screen = targetScreen;
      this.lives = 3;
      this.mistakes = 0;
      this.starsEarned = 0;
      this.cartDist = 0;
      this.rivalDist = 0;
      this.cartBumpCooldown = 0;
      this.rivalFinished = false;
      this.cartFinished = false;
      this.cartSampler = buildPathSampler(this.level.cartPath);
      this.rivalSampler = buildPathSampler(this.level.rivalPath);
      this.drawTerrainAndRivers();
      this.buildBridgeGaps();
      this.buildDiscoveries();
      this.buildTrees();
      this.buildActors();
      this.buildFloatingPlanks();
      this.hud.setScreen(this.screen);
      this.syncHud();
      if (this.screen === "playing") {
        this.hud.showToast(
          `River ${this.level.id}: ${this.level.name}`,
          this.level.subtitle,
          "info",
          2600
        );
      }
    }
    drawTerrainAndRivers() {
      const g = this.add.graphics();
      this.terrainLayer.add(g);
      this.strokePath(g, this.level.rivalPath, 34, 9397817, 0.9);
      this.strokePath(g, this.level.rivalPath, 24, 15255440, 1);
      this.strokePath(g, this.level.cartPath, 54, 8214318, 0.95);
      this.strokePath(g, this.level.cartPath, 42, 15123335, 1);
      g.lineStyle(2.5, 13081951, 0.7);
      for (let i = 1; i < this.level.cartPath.length; i++) {
        const a = this.level.cartPath[i - 1];
        const b = this.level.cartPath[i];
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo(b.x, b.y);
        g.strokePath();
      }
      for (const river of this.level.rivers) {
        const curve = new import_phaser.default.Curves.Spline(river.points.map((p) => new import_phaser.default.Math.Vector2(p.x, p.y)));
        const sampled = curve.getPoints(36);
        this.strokePath(g, sampled, river.width + 24, 14204546, 1);
        this.strokePath(g, sampled, river.width + 6, 2259368, 1);
        this.strokePath(g, sampled, river.width, 3714784, 1);
        this.strokePath(g, sampled, Math.max(16, river.width - 28), 6474741, 0.65);
      }
      for (const river of this.level.rivers) {
        const topX = river.points[0].x;
        const rivalY = this.level.rivalPath[1]?.y ?? 132;
        g.fillStyle(11036978, 1);
        g.fillRoundedRect(topX - 44, rivalY - 17, 88, 34, 6);
        g.lineStyle(3, 6042646, 1);
        g.strokeRoundedRect(topX - 44, rivalY - 17, 88, 34, 6);
        g.lineStyle(2, 7028251, 0.7);
        for (let px = topX - 30; px <= topX + 30; px += 15) {
          g.beginPath();
          g.moveTo(px, rivalY - 15);
          g.lineTo(px, rivalY + 15);
          g.strokePath();
        }
      }
      const startPt = this.level.cartPath[0];
      const endPt = this.level.cartPath[this.level.cartPath.length - 1];
      g.fillStyle(8145441, 1);
      g.fillCircle(startPt.x - 16, startPt.y - 30, 8);
      g.fillCircle(startPt.x - 16, startPt.y + 30, 8);
      const fx = endPt.x - 10;
      const fy = endPt.y;
      for (let row = 0; row < 4; row++) {
        for (let col = 0; col < 2; col++) {
          g.fillStyle((row + col) % 2 === 0 ? 16777215 : 3875858, 1);
          g.fillRect(fx + col * 10, fy - 24 + row * 12, 10, 12);
        }
      }
      const finishLabel = this.add.text(endPt.x - 12, endPt.y - 44, "FINISH", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color: "#fff8e7",
        stroke: "#4a2c17",
        strokeThickness: 5
      }).setOrigin(0.5);
      this.terrainLayer.add(finishLabel);
      g.fillStyle(14204546, 1);
      g.fillRect(0, TRAY_TOP_Y - 12, WORLD_WIDTH, 16);
      g.fillStyle(2259368, 1);
      g.fillRect(0, TRAY_TOP_Y, WORLD_WIDTH, WORLD_HEIGHT - TRAY_TOP_Y);
      g.fillStyle(3581915, 1);
      g.fillRect(0, TRAY_TOP_Y + 6, WORLD_WIDTH, WORLD_HEIGHT - TRAY_TOP_Y - 10);
      g.fillStyle(5948656, 0.5);
      g.fillRect(0, TRAY_TOP_Y + 26, WORLD_WIDTH, WORLD_HEIGHT - TRAY_TOP_Y - 52);
      g.fillStyle(9197096, 1);
      g.fillRect(0, TRAY_TOP_Y - 8, WORLD_WIDTH, 10);
      g.lineStyle(2, 4860951, 1);
      g.strokeRect(0, TRAY_TOP_Y - 8, WORLD_WIDTH, 10);
      const trayTag = this.add.text(18, TRAY_TOP_Y + 10, "RIVER PLANK DRIFT  \u2192  Drag or tap a plank to repair a bridge!", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#ffffff",
        stroke: "#165273",
        strokeThickness: 4
      }).setOrigin(0, 0);
      this.terrainLayer.add(trayTag);
    }
    strokePath(g, pts, width, color, alpha) {
      if (pts.length < 2) return;
      g.lineStyle(width, color, alpha);
      g.beginPath();
      g.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        g.lineTo(pts[i].x, pts[i].y);
      }
      g.strokePath();
    }
    buildBridgeGaps() {
      for (const def of this.level.gaps) {
        const word = WORD_BANK[def.wordId];
        const cartDist = this.cartSampler.cumDist[def.pathIndex] ?? 0;
        const abGfx = this.add.graphics();
        abGfx.setPosition(def.x, def.y);
        abGfx.fillStyle(9064996, 1);
        abGfx.lineStyle(3, 4860951, 1);
        abGfx.fillRoundedRect(-62, -28, 16, 56, 4);
        abGfx.strokeRoundedRect(-62, -28, 16, 56, 4);
        abGfx.fillRoundedRect(46, -28, 16, 56, 4);
        abGfx.strokeRoundedRect(46, -28, 16, 56, 4);
        const hintColor = this.level.showSocketHint ? word.category === "digraph" ? 16769126 : 10086143 : 16774084;
        abGfx.lineStyle(3, hintColor, 0.9);
        abGfx.strokeRoundedRect(-44, -26, 88, 52, 8);
        if (this.level.showSocketHint) {
          if (word.category === "digraph") {
            abGfx.fillStyle(16769126, 0.95);
            abGfx.fillRoundedRect(-12, -31, 24, 8, 4);
            abGfx.fillRoundedRect(-12, 23, 24, 8, 4);
          } else {
            abGfx.lineStyle(2.5, 10086143, 0.9);
            abGfx.beginPath();
            abGfx.moveTo(0, -24);
            abGfx.lineTo(0, 24);
            abGfx.strokePath();
          }
        }
        this.entityLayer.add(abGfx);
        const snapRing = this.add.circle(def.x, def.y, 48, 16769126, 0.16);
        snapRing.setStrokeStyle(3, 16774584, 0.85);
        snapRing.setVisible(false);
        this.entityLayer.add(snapRing);
        const hitZone = this.add.zone(def.x, def.y, 118, 92).setInteractive({ useHandCursor: true });
        this.entityLayer.add(hitZone);
        const signX = def.x + def.signOffsetX;
        const signY = def.y + def.signOffsetY;
        const signContainer = this.add.container(signX, signY);
        const postGfx = this.add.graphics();
        postGfx.lineStyle(6, 7029286, 1);
        postGfx.beginPath();
        postGfx.moveTo(0, 0);
        postGfx.lineTo(-def.signOffsetX, -def.signOffsetY * 0.55);
        postGfx.strokePath();
        signContainer.add(postGfx);
        const badgeBg = this.add.graphics();
        this.drawSignCard(badgeBg, false, word.category);
        signContainer.add(badgeBg);
        const iconImg = this.add.image(-38, 0, word.iconKey).setDisplaySize(54, 54);
        signContainer.add(iconImg);
        const wordText = this.add.text(28, -4, `__${word.rime}`, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "26px",
          color: "#4a2c17"
        }).setOrigin(0.5);
        signContainer.add(wordText);
        const subText = this.add.text(28, 19, "\u{1F50A} tap to hear", {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "11px",
          color: "#7c5230"
        }).setOrigin(0.5);
        signContainer.add(subText);
        const signHit = this.add.zone(0, 0, 152, 68).setInteractive({ useHandCursor: true });
        signContainer.add(signHit);
        this.entityLayer.add(signContainer);
        const gapRuntime = {
          def,
          word,
          fixed: false,
          placedSound: null,
          hitZone,
          abutmentGfx: abGfx,
          snapRing,
          signContainer,
          signWordText: wordText,
          signBadgeBg: badgeBg,
          cartDist
        };
        hitZone.on("pointerdown", () => {
          if (this.screen !== "playing" || gapRuntime.fixed) return;
          if (this.selectedPlank) {
            this.attemptSnap(this.selectedPlank, gapRuntime);
          } else {
            this.soundSys.playUiClick();
            this.soundSys.speak(gapRuntime.word.word);
          }
        });
        signHit.on("pointerdown", () => {
          if (this.screen !== "playing") return;
          if (this.selectedPlank && !gapRuntime.fixed) {
            this.attemptSnap(this.selectedPlank, gapRuntime);
            return;
          }
          this.soundSys.playUiClick();
          this.soundSys.speak(gapRuntime.word.word);
          this.tweens.add({
            targets: signContainer,
            scaleX: 1.08,
            scaleY: 1.08,
            duration: 110,
            yoyo: true
          });
        });
        this.gaps.push(gapRuntime);
      }
    }
    drawSignCard(g, solved, category) {
      g.clear();
      g.fillStyle(2758667, 0.28);
      g.fillRoundedRect(-74, -31, 152, 68, 16);
      g.fillStyle(solved ? 15006439 : 16775920, 1);
      g.fillRoundedRect(-76, -34, 152, 68, 16);
      const borderColor = solved ? 3120708 : category === "digraph" ? 13928490 : 2912158;
      g.lineStyle(4, borderColor, 1);
      g.strokeRoundedRect(-76, -34, 152, 68, 16);
    }
    buildDiscoveries() {
      for (const def of this.level.discoveries) {
        const glow = this.add.circle(def.x, def.y, 28, 16769126, 0.32);
        const sprite = this.add.image(def.x, def.y, "discovery_token").setDisplaySize(46, 46);
        sprite.setInteractive({ useHandCursor: true });
        this.entityLayer.add([glow, sprite]);
        const disc = { def, sprite, glow, collected: false };
        sprite.on("pointerdown", () => {
          if (this.screen !== "playing" || disc.collected) return;
          this.collectDiscovery(disc);
        });
        this.discoveries.push(disc);
      }
    }
    collectDiscovery(disc) {
      disc.collected = true;
      this.score += 50;
      this.soundSys.playDiscoveryHarp();
      this.spawnSparkles(disc.def.x, disc.def.y, 12, 16769126);
      this.hud.showToast(`Hidden Discovery!`, `Found ${disc.def.label} (+50 pts)`, "success", 2e3);
      const baseScale = 46 / 256;
      this.tweens.add({
        targets: disc.sprite,
        scaleX: baseScale * 1.5,
        scaleY: baseScale * 1.5,
        alpha: 0,
        duration: 320,
        onComplete: () => {
          disc.sprite.setVisible(false);
        }
      });
      this.tweens.add({
        targets: disc.glow,
        scaleX: 1.5,
        scaleY: 1.5,
        alpha: 0,
        duration: 320,
        onComplete: () => {
          disc.glow.setVisible(false);
        }
      });
      this.syncHud();
    }
    buildTrees() {
      for (const t of this.level.trees) {
        const tree = this.add.image(t.x, t.y, "tree_canopy");
        tree.setScale(t.scale);
        this.entityLayer.add(tree);
      }
    }
    buildActors() {
      const startCart = samplePath(this.cartSampler, 0);
      this.cartSprite = this.add.image(startCart.x, startCart.y, "delivery_cart");
      this.cartSprite.setDisplaySize(74, 74);
      this.cartSprite.setRotation(startCart.angle);
      this.entityLayer.add(this.cartSprite);
      const startRival = samplePath(this.rivalSampler, 0);
      this.rivalSprite = this.add.image(startRival.x, startRival.y, "rival_courier");
      this.rivalSprite.setDisplaySize(66, 66);
      this.rivalSprite.setRotation(startRival.angle);
      this.entityLayer.add(this.rivalSprite);
      const firstGap = this.gaps[0];
      const carpX = firstGap ? firstGap.def.x - 95 : 220;
      const carpY = firstGap ? firstGap.def.y + 68 : 420;
      this.carpenterSprite = this.add.image(carpX, carpY, "carpenter");
      this.carpenterSprite.setDisplaySize(58, 58);
      this.entityLayer.add(this.carpenterSprite);
    }
    buildFloatingPlanks() {
      const requiredSounds = this.gaps.map((g) => g.word.onset);
      const pool = [...requiredSounds, ...this.level.distractors];
      for (let i = pool.length - 1; i > 0; i--) {
        const j = (i * 7 + this.level.id * 3) % (i + 1);
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }
      const spacing = Math.min(185, (WORLD_WIDTH - 180) / Math.max(1, pool.length));
      const startX = (WORLD_WIDTH - spacing * (pool.length - 1)) / 2;
      pool.forEach((sound, idx) => {
        const x = startX + idx * spacing;
        const y = TRAY_CENTER_Y + (idx % 2 === 0 ? -3 : 5);
        const selectRing = this.add.rectangle(x, y, 122, 92, 16769126, 0.28).setDepth(31);
        selectRing.setStrokeStyle(4, 16774557, 1);
        selectRing.setVisible(false);
        const sprite = this.add.image(x, y, `plank_${sound}`).setDisplaySize(120, 120).setDepth(32);
        sprite.setInteractive({ draggable: true, useHandCursor: true });
        const plank = {
          id: `plank_${idx}_${sound}`,
          sound,
          sprite,
          selectRing,
          baseX: x,
          baseY: y,
          bobPhase: idx * 1.3,
          dragging: false,
          placed: false,
          returning: false
        };
        let dragStartX = 0;
        let dragStartY = 0;
        sprite.on("pointerdown", (pointer) => {
          if (this.screen !== "playing" || plank.placed || plank.returning) return;
          this.soundSys.unlockAndStartBgm();
          dragStartX = pointer.worldX;
          dragStartY = pointer.worldY;
          this.soundSys.playWaterPlop(true);
          this.selectPlank(plank);
        });
        sprite.on("dragstart", () => {
          if (this.screen !== "playing" || plank.placed || plank.returning) return;
          plank.dragging = true;
          selectRing.setDepth(35);
          sprite.setDepth(36);
          sprite.setDisplaySize(130, 130);
          this.setSnapRingsVisible(true);
        });
        sprite.on("drag", (_pointer, dragX, dragY) => {
          if (!plank.dragging) return;
          sprite.setPosition(dragX, dragY);
          selectRing.setPosition(dragX, dragY);
        });
        sprite.on("dragend", (pointer) => {
          if (!plank.dragging) return;
          plank.dragging = false;
          selectRing.setDepth(31);
          sprite.setDepth(32);
          sprite.setDisplaySize(120, 120);
          const movedDist = Math.hypot(pointer.worldX - dragStartX, pointer.worldY - dragStartY);
          if (movedDist < 14) {
            plank.baseX = sprite.x;
            return;
          }
          const nearest = this.findNearestOpenGap(sprite.x, sprite.y, 108);
          if (nearest) {
            this.attemptSnap(plank, nearest);
          } else {
            this.returnPlankToRiver(plank);
            this.clearSelection();
          }
        });
        this.planks.push(plank);
      });
    }
    selectPlank(plank) {
      this.clearSelection();
      this.selectedPlank = plank;
      plank.selectRing.setPosition(plank.sprite.x, plank.sprite.y);
      plank.selectRing.setVisible(true);
      this.setSnapRingsVisible(true);
    }
    clearSelection() {
      if (this.selectedPlank) {
        this.selectedPlank.selectRing.setVisible(false);
        this.selectedPlank = null;
      }
      this.setSnapRingsVisible(false);
    }
    setSnapRingsVisible(visible) {
      for (const gap of this.gaps) {
        gap.snapRing.setVisible(visible && !gap.fixed);
      }
    }
    findNearestOpenGap(x, y, maxDist) {
      let best = null;
      let bestDist = maxDist;
      for (const gap of this.gaps) {
        if (gap.fixed) continue;
        const d = Math.hypot(gap.def.x - x, gap.def.y - y);
        if (d < bestDist) {
          bestDist = d;
          best = gap;
        }
      }
      return best;
    }
    returnPlankToRiver(plank) {
      plank.returning = true;
      this.soundSys.playWaterPlop(false);
      this.tweens.add({
        targets: plank.sprite,
        x: plank.baseX,
        y: plank.baseY,
        angle: 0,
        duration: 240,
        ease: "Back.easeOut",
        onComplete: () => {
          plank.returning = false;
        }
      });
    }
    // ===== Placement & Phonics Validation =====
    attemptSnap(plank, gap) {
      if (gap.fixed || plank.placed) return false;
      this.clearSelection();
      const expected = gap.word.onset;
      const expectedInfo = SOUNDS[expected];
      const chosenInfo = SOUNDS[plank.sound];
      if (plank.sound === expected) {
        gap.fixed = true;
        gap.placedSound = plank.sound;
        plank.placed = true;
        plank.sprite.disableInteractive();
        plank.selectRing.setVisible(false);
        plank.sprite.setTexture(`plank_${expected}_glow`);
        this.tweens.add({
          targets: plank.sprite,
          x: gap.def.x,
          y: gap.def.y,
          displayWidth: 108,
          displayHeight: 108,
          angle: 0,
          duration: 180,
          ease: "Back.easeOut"
        });
        gap.signWordText.setText(gap.word.word);
        gap.signWordText.setColor("#1b6e32");
        this.drawSignCard(gap.signBadgeBg, true, gap.word.category);
        this.tweens.add({
          targets: this.carpenterSprite,
          x: gap.def.x - 54,
          y: gap.def.y + 52,
          duration: 260,
          ease: "Quad.easeOut",
          onComplete: () => {
            this.tweens.add({
              targets: this.carpenterSprite,
              angle: -18,
              duration: 90,
              yoyo: true,
              repeat: 1
            });
          }
        });
        this.score += 100;
        this.soundSys.playSnapChime();
        this.soundSys.speak(gap.word.word);
        this.spawnSparkles(gap.def.x, gap.def.y, 16, expectedInfo.category === "digraph" ? 16769126 : 8447487);
        this.hud.showToast(
          `Bridge Fixed: "${gap.word.word}"!`,
          `"${expected}" makes ${expectedInfo.shortRule} (${expectedInfo.phonemeText})`,
          "success",
          2400
        );
        this.syncHud();
        return true;
      } else {
        this.mistakes += 1;
        plank.returning = true;
        plank.sprite.setPosition(gap.def.x, gap.def.y);
        plank.sprite.setTint(16747136);
        this.soundSys.playWobbleMismatch();
        let reason;
        if (chosenInfo.category !== expectedInfo.category) {
          reason = `"${chosenInfo.code}" is a ${chosenInfo.category === "digraph" ? "Fused Digraph (1 sound)" : "Twin Blend (2 sounds)"}: ${chosenInfo.phonemeText}. "${gap.word.word}" needs a ${expectedInfo.category === "digraph" ? "Fused Digraph (1 sound)" : "Twin Blend (2 sounds)"}!`;
        } else {
          reason = `"${chosenInfo.code}" sounds like ${chosenInfo.phonemeText} \u2014 listen to "${gap.word.word}"!`;
        }
        this.hud.showToast("Oops! Sound Mismatch", reason, "mismatch", 3400);
        this.soundSys.speak(`${chosenInfo.spokenHint}? No, listen: ${gap.word.word}`);
        this.tweens.add({
          targets: plank.sprite,
          angle: { from: -12, to: 12 },
          duration: 75,
          yoyo: true,
          repeat: 3,
          onComplete: () => {
            plank.sprite.clearTint();
            this.returnPlankToRiver(plank);
          }
        });
        this.syncHud();
        return false;
      }
    }
    spawnSparkles(x, y, count, tint) {
      for (let i = 0; i < count; i++) {
        const sp = this.add.image(x, y, "sparkle_star").setTint(tint).setScale(0.7 + Math.random() * 0.5);
        this.fxLayer.add(sp);
        const angle = Math.PI * 2 * i / count + Math.random() * 0.4;
        const dist = 34 + Math.random() * 44;
        this.tweens.add({
          targets: sp,
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist,
          alpha: 0,
          scaleX: 0.1,
          scaleY: 0.1,
          rotation: Math.PI,
          duration: 420 + Math.random() * 200,
          ease: "Quad.easeOut",
          onComplete: () => sp.destroy()
        });
      }
    }
    // ===== Per-frame Simulation & Water Ripples =====
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      if (this.paused) return;
      this.elapsedTime += dt;
      this.drawAnimatedWaterRipples();
      for (const disc of this.discoveries) {
        if (disc.collected) continue;
        const pulse = 1 + Math.sin(this.elapsedTime * 3.5) * 0.1;
        disc.sprite.setScale(46 / 256 * pulse);
        disc.glow.setAlpha(0.24 + Math.sin(this.elapsedTime * 3.5) * 0.14);
      }
      for (const plank of this.planks) {
        if (plank.placed || plank.dragging || plank.returning) continue;
        plank.baseX += this.level.currentSpeed * dt;
        if (plank.baseX > WORLD_WIDTH - 45) {
          plank.baseX = 45;
        }
        const bobY = Math.sin(this.elapsedTime * 2.6 + plank.bobPhase) * 4;
        plank.sprite.setPosition(plank.baseX, plank.baseY + bobY);
        if (plank.selectRing.visible) {
          plank.selectRing.setPosition(plank.baseX, plank.baseY + bobY);
        }
      }
      for (const gap of this.gaps) {
        if (gap.snapRing.visible) {
          gap.snapRing.setScale(1 + Math.sin(this.elapsedTime * 6) * 0.07);
        }
      }
      if (this.screen !== "playing") return;
      if (!this.rivalFinished) {
        this.rivalDist += this.level.rivalSpeed * dt;
        if (this.rivalDist >= this.rivalSampler.totalLength) {
          this.rivalDist = this.rivalSampler.totalLength;
          this.rivalFinished = true;
        }
        const rPose = samplePath(this.rivalSampler, this.rivalDist);
        this.rivalSprite.setPosition(rPose.x, rPose.y + Math.sin(this.elapsedTime * 14) * 1.4);
        this.rivalSprite.setRotation(rPose.angle);
      }
      if (!this.cartFinished) {
        if (this.cartBumpCooldown > 0) {
          this.cartBumpCooldown -= dt;
        } else {
          const nextOpenGap = this.gaps.find((g) => !g.fixed && g.cartDist >= this.cartDist - 10);
          const allFixed = this.gaps.every((g) => g.fixed);
          const speedMultiplier = allFixed ? 2.1 : 1;
          const proposedDist = this.cartDist + this.level.cartSpeed * speedMultiplier * dt;
          if (nextOpenGap && proposedDist >= nextOpenGap.cartDist - 54) {
            this.handleCartBump(nextOpenGap);
          } else {
            this.cartDist = Math.min(proposedDist, this.cartSampler.totalLength);
            const cPose = samplePath(this.cartSampler, this.cartDist);
            this.cartSprite.setPosition(cPose.x, cPose.y + Math.sin(this.elapsedTime * 10) * 1.2);
            this.cartSprite.setRotation(cPose.angle);
            if (this.cartDist >= this.cartSampler.totalLength - 2) {
              this.handleLevelComplete();
            }
          }
        }
      }
    }
    handleCartBump(gap) {
      this.lives = Math.max(0, this.lives - 1);
      this.cartBumpCooldown = 1.8;
      this.cartDist = Math.max(0, gap.cartDist - 110);
      const cPose = samplePath(this.cartSampler, this.cartDist);
      this.cartSprite.setPosition(cPose.x, cPose.y);
      this.soundSys.playCartBell();
      this.tweens.add({
        targets: this.cartSprite,
        scaleX: 74 / 256 * 1.15,
        scaleY: 74 / 256 * 0.88,
        duration: 120,
        yoyo: true
      });
      this.syncHud();
      if (this.lives <= 0) {
        this.screen = "gameover";
        this.hud.showGameOver(`The delivery cart ran out of hearts at the "${gap.word.word}" bridge. Let's try again!`);
      } else {
        this.hud.showToast(
          "Watch Out! Open Bridge Ahead!",
          `Snap the plank for "${gap.word.word}" before the cart rolls back up!`,
          "mismatch",
          2200
        );
      }
    }
    handleLevelComplete() {
      this.cartFinished = true;
      this.screen = "level_complete";
      this.soundSys.playLevelFanfare();
      const beatRival = !this.rivalFinished;
      const discoveriesFound = this.discoveries.filter((d) => d.collected).length;
      const bonus = (beatRival ? 100 : 0) + (this.mistakes === 0 ? 50 : 0);
      this.score += bonus;
      let stars = 1;
      if (beatRival) stars += 1;
      if (this.mistakes === 0 || discoveriesFound > 0) stars += 1;
      this.starsEarned = stars;
      if (this.starsEarned > (this.saveData.starsByLevel[this.levelIndex] || 0)) {
        this.saveData.starsByLevel[this.levelIndex] = this.starsEarned;
      }
      if (this.score > this.saveData.bestScore) {
        this.saveData.bestScore = this.score;
      }
      this.saveData.unlockedLevel = Math.max(this.saveData.unlockedLevel, Math.min(LEVELS.length - 1, this.levelIndex + 1));
      this.onSaveCallback?.(this.saveData);
      this.syncHud();
      this.hud.showLevelComplete({
        levelName: this.level.name,
        stars: this.starsEarned,
        score: this.score,
        beatRival,
        discoveriesFound,
        discoveriesTotal: this.discoveries.length,
        isLastLevel: this.levelIndex === LEVELS.length - 1
      });
    }
    drawAnimatedWaterRipples() {
      const g = this.rippleGfx;
      g.clear();
      g.lineStyle(2.5, 16777215, 0.55);
      const flowT = this.elapsedTime * 38 % 90;
      for (const river of this.level.rivers) {
        const curve = new import_phaser.default.Curves.Spline(river.points.map((p) => new import_phaser.default.Math.Vector2(p.x, p.y)));
        for (let i = 0; i < 6; i++) {
          const u = (i / 6 + flowT / 540) % 1;
          const pt = curve.getPoint(u);
          g.beginPath();
          g.arc(pt.x - 10, pt.y, 10, 0.2, Math.PI - 0.2);
          g.strokePath();
          g.beginPath();
          g.arc(pt.x + 12, pt.y + 14, 8, 0.3, Math.PI - 0.3);
          g.strokePath();
        }
      }
      g.lineStyle(2.5, 14218751, 0.5);
      const trayShift = this.elapsedTime * Math.max(24, this.level.currentSpeed * 1.4) % 140;
      for (let x = -140 + trayShift; x < WORLD_WIDTH + 60; x += 140) {
        for (const y of [TRAY_TOP_Y + 34, TRAY_TOP_Y + 96, TRAY_TOP_Y + 134]) {
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x + 36, y);
          g.strokePath();
        }
      }
      g.lineStyle(2.5, 15268351, 0.55);
      for (const plank of this.planks) {
        if (plank.placed || plank.dragging || plank.returning) continue;
        const px = plank.sprite.x;
        const py = plank.sprite.y + 44;
        g.beginPath();
        g.moveTo(px - 36, py);
        g.lineTo(px + 36, py);
        g.moveTo(px - 22, py + 7);
        g.lineTo(px + 22, py + 7);
        g.strokePath();
      }
    }
    syncHud() {
      this.hud.updateHud(this.getStateSnapshot());
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched || !texturer.run) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f?.u0 === 0 && f?.v0 === 1 && f?.u1 === 1 && f?.v1 === 0;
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
  async function bootstrap() {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => window.setTimeout(resolve, 1200))
      ]);
    } catch {
    }
    const defaultSave = {
      bestScore: 0,
      starsByLevel: LEVELS.map(() => 0),
      unlockedLevel: 0
    };
    const loadedSave = await loadState("sound_plank_crossing_save_v1", defaultSave);
    if (!Array.isArray(loadedSave.starsByLevel) || loadedSave.starsByLevel.length !== LEVELS.length) {
      loadedSave.starsByLevel = LEVELS.map((_, i) => loadedSave.starsByLevel?.[i] ?? 0);
    }
    const soundSys = new SoundSystem();
    void soundSys.init();
    const gameScene = new GameScene();
    const hud = new HudController({
      onPlay: () => gameScene.startGame(),
      onNextLevel: () => gameScene.nextLevel(),
      onReplayLevel: () => gameScene.replayLevel(),
      onRetry: () => gameScene.replayLevel(),
      onPlayAgain: () => gameScene.startGame(),
      onToggleMute: () => gameScene.toggleMute(),
      onHearNextWord: () => gameScene.speakNextOpenWord()
    });
    gameScene.configure({
      soundSys,
      hud,
      saveData: loadedSave,
      onSave: (data) => {
        void saveState("sound_plank_crossing_save_v1", data);
      }
    });
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#3d8c40",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      },
      scene: [gameScene]
    };
    const game = new import_phaser2.default.Game(config);
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    window.game = {
      get state() {
        return gameScene.getStateSnapshot();
      },
      sim(seconds) {
        gameScene.sim(seconds);
      },
      pause() {
        gameScene.pauseSim();
      },
      resume() {
        gameScene.resumeSim();
      },
      startGame() {
        gameScene.startGame();
      },
      startLevel(index) {
        gameScene.startLevel(index);
      },
      placeTile(gapIndex, sound) {
        return gameScene.placeTileBySound(gapIndex, sound);
      },
      collectDiscovery(index) {
        return gameScene.collectDiscoveryByIndex(index);
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUJjSk93dS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vc3JjL2RhdGEvcGhvbmljcy50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby9zb3VuZFN5c3RlbS50cyIsICIuLi9zcmMvdWkvaHVkQ29udHJvbGxlci50cyIsICIuLi9zcmMvc2NlbmVzL0dhbWVTY2VuZS50cyIsICIuLi9zcmMvYXJ0L3dvcmRJY29ucy50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgTEVWRUxTIH0gZnJvbSAnLi9kYXRhL3Bob25pY3MnO1xuaW1wb3J0IHsgU291bmRTeXN0ZW0gfSBmcm9tICcuL2F1ZGlvL3NvdW5kU3lzdGVtJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuL3VpL2h1ZENvbnRyb2xsZXInO1xuaW1wb3J0IHsgR2FtZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvR2FtZVNjZW5lJztcbmltcG9ydCB7IFNhdmVEYXRhLCBTb3VuZENvZGUgfSBmcm9tICcuL3R5cGVzJztcblxuZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgdW5rbm93biBhcyB7IHJlbmRlck5vZGVzPzogeyBnZXROb2RlPzogKG5hbWU6IHN0cmluZykgPT4gdW5rbm93biB9IH0pPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpIGFzIHsgX3JlbmRlck9wdGlvbnM/OiB7IHdyYXBGcmFtZT86IGJvb2xlYW4gfSB9IHwgdW5kZWZpbmVkO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpIGFzIHtcbiAgICBfaHdSZXBlYXRQYXRjaGVkPzogYm9vbGVhbjtcbiAgICBydW4/OiAoY3R4OiB1bmtub3duLCBnbzogdW5rbm93biwgZWw6IHVua25vd24pID0+IHZvaWQ7XG4gICAgZnJhbWU/OiB7IHNvdXJjZT86IHsgZ2xUZXh0dXJlPzogeyB3cmFwUzogbnVtYmVyOyB3cmFwVDogbnVtYmVyIH0gfTsgdTA6IG51bWJlcjsgdjA6IG51bWJlcjsgdTE6IG51bWJlcjsgdjE6IG51bWJlciB9O1xuICAgIHV2TWF0cml4PzogeyBxdWFkOiBudW1iZXJbXSB9O1xuICB9IHwgdW5kZWZpbmVkO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCB8fCAhdGV4dHVyZXIucnVuKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAoY3R4OiB1bmtub3duLCBnbzogeyBpc0Nyb3BwZWQ/OiBib29sZWFuIH0sIGVsOiB1bmtub3duKSB7XG4gICAgb3JpZ1J1bi5jYWxsKHRoaXMsIGN0eCwgZ28sIGVsKTtcbiAgICBjb25zdCBmID0gdGhpcy5mcmFtZTtcbiAgICBjb25zdCBnbFRleCA9IGY/LnNvdXJjZT8uZ2xUZXh0dXJlO1xuICAgIGNvbnN0IGh3UmVwZWF0ID1cbiAgICAgICFnby5pc0Nyb3BwZWQgJiZcbiAgICAgIGdsVGV4Py53cmFwUyA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZ2xUZXg/LndyYXBUID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBmPy51MCA9PT0gMCAmJlxuICAgICAgZj8udjAgPT09IDEgJiZcbiAgICAgIGY/LnUxID09PSAxICYmXG4gICAgICBmPy52MSA9PT0gMDtcbiAgICBpZiAoc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zKSB7XG4gICAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIH1cbiAgICBpZiAoaHdSZXBlYXQgJiYgdGhpcy51dk1hdHJpeD8ucXVhZCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBicmllZmx5IGZvciBvZmZsaW5lIEBmb250LWZhY2UgZm9udHMgc28gUGhhc2VyIGNhbnZhcyB0ZXh0IHJlbmRlcnMgY3Jpc3BseVxuICB0cnkge1xuICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgIG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiB3aW5kb3cuc2V0VGltZW91dChyZXNvbHZlLCAxMjAwKSksXG4gICAgXSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFByb2NlZWQgZXZlbiBpZiBGb250RmFjZVNldCByZWplY3RzXG4gIH1cblxuICBjb25zdCBkZWZhdWx0U2F2ZTogU2F2ZURhdGEgPSB7XG4gICAgYmVzdFNjb3JlOiAwLFxuICAgIHN0YXJzQnlMZXZlbDogTEVWRUxTLm1hcCgoKSA9PiAwKSxcbiAgICB1bmxvY2tlZExldmVsOiAwLFxuICB9O1xuICBjb25zdCBsb2FkZWRTYXZlID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVEYXRhPignc291bmRfcGxhbmtfY3Jvc3Npbmdfc2F2ZV92MScsIGRlZmF1bHRTYXZlKTtcbiAgaWYgKCFBcnJheS5pc0FycmF5KGxvYWRlZFNhdmUuc3RhcnNCeUxldmVsKSB8fCBsb2FkZWRTYXZlLnN0YXJzQnlMZXZlbC5sZW5ndGggIT09IExFVkVMUy5sZW5ndGgpIHtcbiAgICBsb2FkZWRTYXZlLnN0YXJzQnlMZXZlbCA9IExFVkVMUy5tYXAoKF8sIGkpID0+IGxvYWRlZFNhdmUuc3RhcnNCeUxldmVsPy5baV0gPz8gMCk7XG4gIH1cblxuICBjb25zdCBzb3VuZFN5cyA9IG5ldyBTb3VuZFN5c3RlbSgpO1xuICB2b2lkIHNvdW5kU3lzLmluaXQoKTtcblxuICBjb25zdCBnYW1lU2NlbmUgPSBuZXcgR2FtZVNjZW5lKCk7XG5cbiAgY29uc3QgaHVkID0gbmV3IEh1ZENvbnRyb2xsZXIoe1xuICAgIG9uUGxheTogKCkgPT4gZ2FtZVNjZW5lLnN0YXJ0R2FtZSgpLFxuICAgIG9uTmV4dExldmVsOiAoKSA9PiBnYW1lU2NlbmUubmV4dExldmVsKCksXG4gICAgb25SZXBsYXlMZXZlbDogKCkgPT4gZ2FtZVNjZW5lLnJlcGxheUxldmVsKCksXG4gICAgb25SZXRyeTogKCkgPT4gZ2FtZVNjZW5lLnJlcGxheUxldmVsKCksXG4gICAgb25QbGF5QWdhaW46ICgpID0+IGdhbWVTY2VuZS5zdGFydEdhbWUoKSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IGdhbWVTY2VuZS50b2dnbGVNdXRlKCksXG4gICAgb25IZWFyTmV4dFdvcmQ6ICgpID0+IGdhbWVTY2VuZS5zcGVha05leHRPcGVuV29yZCgpLFxuICB9KTtcblxuICBnYW1lU2NlbmUuY29uZmlndXJlKHtcbiAgICBzb3VuZFN5cyxcbiAgICBodWQsXG4gICAgc2F2ZURhdGE6IGxvYWRlZFNhdmUsXG4gICAgb25TYXZlOiAoZGF0YSkgPT4ge1xuICAgICAgdm9pZCBzYXZlU3RhdGUoJ3NvdW5kX3BsYW5rX2Nyb3NzaW5nX3NhdmVfdjEnLCBkYXRhKTtcbiAgICB9LFxuICB9KTtcblxuICBjb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMzZDhjNDAnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIGNhbGxiYWNrczoge1xuICAgICAgcG9zdEJvb3Q6IGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdCxcbiAgICB9LFxuICAgIHNjZW5lOiBbZ2FtZVNjZW5lXSxcbiAgfTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIGdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGYtaW5zcGVjdCAvIHBmLXBsYXl0ZXN0XG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBnYW1lU2NlbmUuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgZ2FtZVNjZW5lLnNpbShzZWNvbmRzKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgZ2FtZVNjZW5lLnBhdXNlU2ltKCk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBnYW1lU2NlbmUucmVzdW1lU2ltKCk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICBnYW1lU2NlbmUuc3RhcnRHYW1lKCk7XG4gICAgfSxcbiAgICBzdGFydExldmVsKGluZGV4OiBudW1iZXIpIHtcbiAgICAgIGdhbWVTY2VuZS5zdGFydExldmVsKGluZGV4KTtcbiAgICB9LFxuICAgIHBsYWNlVGlsZShnYXBJbmRleDogbnVtYmVyLCBzb3VuZDogU291bmRDb2RlKSB7XG4gICAgICByZXR1cm4gZ2FtZVNjZW5lLnBsYWNlVGlsZUJ5U291bmQoZ2FwSW5kZXgsIHNvdW5kKTtcbiAgICB9LFxuICAgIGNvbGxlY3REaXNjb3ZlcnkoaW5kZXg6IG51bWJlcikge1xuICAgICAgcmV0dXJuIGdhbWVTY2VuZS5jb2xsZWN0RGlzY292ZXJ5QnlJbmRleChpbmRleCk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgeyBMZXZlbENvbmZpZywgU291bmRDb2RlLCBTb3VuZEluZm8sIFdvcmRQcm9tcHQgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBTT1VORFM6IFJlY29yZDxTb3VuZENvZGUsIFNvdW5kSW5mbz4gPSB7XG4gIHNoOiB7XG4gICAgY29kZTogJ3NoJyxcbiAgICBjYXRlZ29yeTogJ2RpZ3JhcGgnLFxuICAgIHBob25lbWVUZXh0OiAnL3NoLycsXG4gICAgc3Bva2VuSGludDogJ3NoaCcsXG4gICAgc2hvcnRSdWxlOiAnMSBmdXNlZCBkaWdyYXBoIHNvdW5kJyxcbiAgfSxcbiAgY2g6IHtcbiAgICBjb2RlOiAnY2gnLFxuICAgIGNhdGVnb3J5OiAnZGlncmFwaCcsXG4gICAgcGhvbmVtZVRleHQ6ICcvY2gvJyxcbiAgICBzcG9rZW5IaW50OiAnY2h1aCcsXG4gICAgc2hvcnRSdWxlOiAnMSBmdXNlZCBkaWdyYXBoIHNvdW5kJyxcbiAgfSxcbiAgdGg6IHtcbiAgICBjb2RlOiAndGgnLFxuICAgIGNhdGVnb3J5OiAnZGlncmFwaCcsXG4gICAgcGhvbmVtZVRleHQ6ICcvdGgvJyxcbiAgICBzcG9rZW5IaW50OiAndGhoJyxcbiAgICBzaG9ydFJ1bGU6ICcxIGZ1c2VkIGRpZ3JhcGggc291bmQnLFxuICB9LFxuICB3aDoge1xuICAgIGNvZGU6ICd3aCcsXG4gICAgY2F0ZWdvcnk6ICdkaWdyYXBoJyxcbiAgICBwaG9uZW1lVGV4dDogJy93aC8nLFxuICAgIHNwb2tlbkhpbnQ6ICd3dWgnLFxuICAgIHNob3J0UnVsZTogJzEgZnVzZWQgZGlncmFwaCBzb3VuZCcsXG4gIH0sXG4gIGJsOiB7XG4gICAgY29kZTogJ2JsJyxcbiAgICBjYXRlZ29yeTogJ2JsZW5kJyxcbiAgICBwaG9uZW1lVGV4dDogJy9iLyArIC9sLycsXG4gICAgc3Bva2VuSGludDogJ2J1aC1sdWgnLFxuICAgIHNob3J0UnVsZTogJzIgdHdpbiBibGVuZCBzb3VuZHMnLFxuICB9LFxuICBjcjoge1xuICAgIGNvZGU6ICdjcicsXG4gICAgY2F0ZWdvcnk6ICdibGVuZCcsXG4gICAgcGhvbmVtZVRleHQ6ICcvay8gKyAvci8nLFxuICAgIHNwb2tlbkhpbnQ6ICdrdWgtcnVoJyxcbiAgICBzaG9ydFJ1bGU6ICcyIHR3aW4gYmxlbmQgc291bmRzJyxcbiAgfSxcbiAgc3Q6IHtcbiAgICBjb2RlOiAnc3QnLFxuICAgIGNhdGVnb3J5OiAnYmxlbmQnLFxuICAgIHBob25lbWVUZXh0OiAnL3MvICsgL3QvJyxcbiAgICBzcG9rZW5IaW50OiAnc3NzLXR1aCcsXG4gICAgc2hvcnRSdWxlOiAnMiB0d2luIGJsZW5kIHNvdW5kcycsXG4gIH0sXG59O1xuXG5leHBvcnQgY29uc3QgV09SRF9CQU5LOiBSZWNvcmQ8c3RyaW5nLCBXb3JkUHJvbXB0PiA9IHtcbiAgc2hpcDogeyBpZDogJ3NoaXAnLCB3b3JkOiAnc2hpcCcsIG9uc2V0OiAnc2gnLCByaW1lOiAnaXAnLCBjYXRlZ29yeTogJ2RpZ3JhcGgnLCBpY29uS2V5OiAnaWNvbl9zaGlwJyB9LFxuICBzaG9wOiB7IGlkOiAnc2hvcCcsIHdvcmQ6ICdzaG9wJywgb25zZXQ6ICdzaCcsIHJpbWU6ICdvcCcsIGNhdGVnb3J5OiAnZGlncmFwaCcsIGljb25LZXk6ICdpY29uX3Nob3AnIH0sXG4gIHNoZWxsOiB7IGlkOiAnc2hlbGwnLCB3b3JkOiAnc2hlbGwnLCBvbnNldDogJ3NoJywgcmltZTogJ2VsbCcsIGNhdGVnb3J5OiAnZGlncmFwaCcsIGljb25LZXk6ICdpY29uX3NoZWxsJyB9LFxuICBjaGljazogeyBpZDogJ2NoaWNrJywgd29yZDogJ2NoaWNrJywgb25zZXQ6ICdjaCcsIHJpbWU6ICdpY2snLCBjYXRlZ29yeTogJ2RpZ3JhcGgnLCBpY29uS2V5OiAnaWNvbl9jaGljaycgfSxcbiAgY2hlc3Q6IHsgaWQ6ICdjaGVzdCcsIHdvcmQ6ICdjaGVzdCcsIG9uc2V0OiAnY2gnLCByaW1lOiAnZXN0JywgY2F0ZWdvcnk6ICdkaWdyYXBoJywgaWNvbktleTogJ2ljb25fY2hlc3QnIH0sXG4gIGNoYWlyOiB7IGlkOiAnY2hhaXInLCB3b3JkOiAnY2hhaXInLCBvbnNldDogJ2NoJywgcmltZTogJ2FpcicsIGNhdGVnb3J5OiAnZGlncmFwaCcsIGljb25LZXk6ICdpY29uX2NoYWlyJyB9LFxuICB0aHVtYjogeyBpZDogJ3RodW1iJywgd29yZDogJ3RodW1iJywgb25zZXQ6ICd0aCcsIHJpbWU6ICd1bWInLCBjYXRlZ29yeTogJ2RpZ3JhcGgnLCBpY29uS2V5OiAnaWNvbl90aHVtYicgfSxcbiAgdGhvcm46IHsgaWQ6ICd0aG9ybicsIHdvcmQ6ICd0aG9ybicsIG9uc2V0OiAndGgnLCByaW1lOiAnb3JuJywgY2F0ZWdvcnk6ICdkaWdyYXBoJywgaWNvbktleTogJ2ljb25fdGhvcm4nIH0sXG4gIHdoYWxlOiB7IGlkOiAnd2hhbGUnLCB3b3JkOiAnd2hhbGUnLCBvbnNldDogJ3doJywgcmltZTogJ2FsZScsIGNhdGVnb3J5OiAnZGlncmFwaCcsIGljb25LZXk6ICdpY29uX3doYWxlJyB9LFxuICB3aGVlbDogeyBpZDogJ3doZWVsJywgd29yZDogJ3doZWVsJywgb25zZXQ6ICd3aCcsIHJpbWU6ICdlZWwnLCBjYXRlZ29yeTogJ2RpZ3JhcGgnLCBpY29uS2V5OiAnaWNvbl93aGVlbCcgfSxcbiAgY3JhYjogeyBpZDogJ2NyYWInLCB3b3JkOiAnY3JhYicsIG9uc2V0OiAnY3InLCByaW1lOiAnYWInLCBjYXRlZ29yeTogJ2JsZW5kJywgaWNvbktleTogJ2ljb25fY3JhYicgfSxcbiAgY3Jvd246IHsgaWQ6ICdjcm93bicsIHdvcmQ6ICdjcm93bicsIG9uc2V0OiAnY3InLCByaW1lOiAnb3duJywgY2F0ZWdvcnk6ICdibGVuZCcsIGljb25LZXk6ICdpY29uX2Nyb3duJyB9LFxuICBzdGFyOiB7IGlkOiAnc3RhcicsIHdvcmQ6ICdzdGFyJywgb25zZXQ6ICdzdCcsIHJpbWU6ICdhcicsIGNhdGVnb3J5OiAnYmxlbmQnLCBpY29uS2V5OiAnaWNvbl9zdGFyJyB9LFxuICBzdGFtcDogeyBpZDogJ3N0YW1wJywgd29yZDogJ3N0YW1wJywgb25zZXQ6ICdzdCcsIHJpbWU6ICdhbXAnLCBjYXRlZ29yeTogJ2JsZW5kJywgaWNvbktleTogJ2ljb25fc3RhbXAnIH0sXG4gIHN0b25lOiB7IGlkOiAnc3RvbmUnLCB3b3JkOiAnc3RvbmUnLCBvbnNldDogJ3N0JywgcmltZTogJ29uZScsIGNhdGVnb3J5OiAnYmxlbmQnLCBpY29uS2V5OiAnaWNvbl9zdG9uZScgfSxcbiAgYmxpbXA6IHsgaWQ6ICdibGltcCcsIHdvcmQ6ICdibGltcCcsIG9uc2V0OiAnYmwnLCByaW1lOiAnaW1wJywgY2F0ZWdvcnk6ICdibGVuZCcsIGljb25LZXk6ICdpY29uX2JsaW1wJyB9LFxuICBibG9jazogeyBpZDogJ2Jsb2NrJywgd29yZDogJ2Jsb2NrJywgb25zZXQ6ICdibCcsIHJpbWU6ICdvY2snLCBjYXRlZ29yeTogJ2JsZW5kJywgaWNvbktleTogJ2ljb25fYmxvY2snIH0sXG59O1xuXG4vLyBEZXNpZ24gY29vcmRpbmF0ZSBzcGFjZTogMTI4MCB4IDcyMFxuLy8gVG9wIEhVRCBvY2N1cGllcyB5OiAwLi42NFxuLy8gUGxheWFibGUgcml2ZXIgdmFsbGV5OiB5OiA2OC4uNTU1XG4vLyBGbG9hdGluZyBSaXZlciBQbGFuayBUcmF5OiB5OiA1NjAuLjcxMlxuXG5leHBvcnQgY29uc3QgV09STERfV0lEVEggPSAxMjgwO1xuZXhwb3J0IGNvbnN0IFdPUkxEX0hFSUdIVCA9IDcyMDtcbmV4cG9ydCBjb25zdCBUUkFZX1RPUF9ZID0gNTYyO1xuZXhwb3J0IGNvbnN0IFRSQVlfQ0VOVEVSX1kgPSA2MzY7XG5cbmV4cG9ydCBjb25zdCBMRVZFTFM6IExldmVsQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICBuYW1lOiAnU3VubnkgQnJvb2snLFxuICAgIHN1YnRpdGxlOiAnU25hcCBhIGZ1c2VkIERpZ3JhcGggcGxhbmsgYW5kIGEgdHdpbiBCbGVuZCBwbGFuayEnLFxuICAgIHJpdmVyczogW1xuICAgICAge1xuICAgICAgICB3aWR0aDogODYsXG4gICAgICAgIHBvaW50czogW1xuICAgICAgICAgIHsgeDogNDMwLCB5OiAtMjQgfSxcbiAgICAgICAgICB7IHg6IDQxMCwgeTogMTg1IH0sXG4gICAgICAgICAgeyB4OiA0NDUsIHk6IDMxNSB9LFxuICAgICAgICAgIHsgeDogNDI1LCB5OiA0NDUgfSxcbiAgICAgICAgICB7IHg6IDQ1MCwgeTogNTY1IH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3aWR0aDogODYsXG4gICAgICAgIHBvaW50czogW1xuICAgICAgICAgIHsgeDogODU1LCB5OiAtMjQgfSxcbiAgICAgICAgICB7IHg6IDg4MCwgeTogMTkwIH0sXG4gICAgICAgICAgeyB4OiA4NDAsIHk6IDMzMCB9LFxuICAgICAgICAgIHsgeDogODY1LCB5OiA0NjAgfSxcbiAgICAgICAgICB7IHg6IDg0NSwgeTogNTY1IH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgIF0sXG4gICAgY2FydFBhdGg6IFtcbiAgICAgIHsgeDogOTAsIHk6IDMxNSB9LFxuICAgICAgeyB4OiAyNjAsIHk6IDMxNSB9LFxuICAgICAgeyB4OiA0NDUsIHk6IDMxNSB9LFxuICAgICAgeyB4OiA2NDAsIHk6IDMyNSB9LFxuICAgICAgeyB4OiA4NDAsIHk6IDMzMCB9LFxuICAgICAgeyB4OiAxMDMwLCB5OiAzMjUgfSxcbiAgICAgIHsgeDogMTE4NSwgeTogMzIwIH0sXG4gICAgXSxcbiAgICByaXZhbFBhdGg6IFtcbiAgICAgIHsgeDogOTUsIHk6IDE0NSB9LFxuICAgICAgeyB4OiAzMTAsIHk6IDEzOCB9LFxuICAgICAgeyB4OiA2NDAsIHk6IDEzMiB9LFxuICAgICAgeyB4OiA5NjAsIHk6IDEzOCB9LFxuICAgICAgeyB4OiAxMTg1LCB5OiAxNTUgfSxcbiAgICBdLFxuICAgIGdhcHM6IFtcbiAgICAgIHsgaWQ6ICdsMV9nMScsIHg6IDQ0NSwgeTogMzE1LCBhbmdsZTogMCwgd29yZElkOiAnc2hpcCcsIHBhdGhJbmRleDogMiwgc2lnbk9mZnNldFg6IDAsIHNpZ25PZmZzZXRZOiAtMTAyIH0sXG4gICAgICB7IGlkOiAnbDFfZzInLCB4OiA4NDAsIHk6IDMzMCwgYW5nbGU6IDAsIHdvcmRJZDogJ2NyYWInLCBwYXRoSW5kZXg6IDQsIHNpZ25PZmZzZXRYOiAwLCBzaWduT2Zmc2V0WTogLTEwMiB9LFxuICAgIF0sXG4gICAgZGlzdHJhY3RvcnM6IFsnY2gnLCAnc3QnXSxcbiAgICBkaXNjb3ZlcmllczogW1xuICAgICAgeyBpZDogJ2wxX2QxJywgeDogNjQyLCB5OiA0NjIsIGxhYmVsOiAnTWVhZG93IENvbXBhc3MnIH0sXG4gICAgXSxcbiAgICB0cmVlczogW1xuICAgICAgeyB4OiAxNjUsIHk6IDQ1NSwgc2NhbGU6IDAuMzQgfSxcbiAgICAgIHsgeDogMjgwLCB5OiA0ODUsIHNjYWxlOiAwLjI4IH0sXG4gICAgICB7IHg6IDYzNSwgeTogMjE1LCBzY2FsZTogMC4zMSB9LFxuICAgICAgeyB4OiAxMDQ1LCB5OiA0NjgsIHNjYWxlOiAwLjM1IH0sXG4gICAgICB7IHg6IDExNTUsIHk6IDQzNSwgc2NhbGU6IDAuMjcgfSxcbiAgICAgIHsgeDogMjI1LCB5OiAyMDUsIHNjYWxlOiAwLjI2IH0sXG4gICAgXSxcbiAgICBjYXJ0U3BlZWQ6IDQyLFxuICAgIHJpdmFsU3BlZWQ6IDMzLFxuICAgIGN1cnJlbnRTcGVlZDogMjIsXG4gICAgc2hvd1NvY2tldEhpbnQ6IHRydWUsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICBuYW1lOiAnTWlsbHN0cmVhbSBGb3JrJyxcbiAgICBzdWJ0aXRsZTogJ1RocmVlIGJyaWRnZXMgYWhlYWQhIFdhdGNoIHRoZSBkcmlmdGluZyByaXZlciBwbGFua3MuJyxcbiAgICByaXZlcnM6IFtcbiAgICAgIHtcbiAgICAgICAgd2lkdGg6IDgwLFxuICAgICAgICBwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IDM0NSwgeTogLTI0IH0sXG4gICAgICAgICAgeyB4OiAzNjUsIHk6IDE4NSB9LFxuICAgICAgICAgIHsgeDogMzQwLCB5OiAzMzUgfSxcbiAgICAgICAgICB7IHg6IDM3NSwgeTogNDY1IH0sXG4gICAgICAgICAgeyB4OiAzNTAsIHk6IDU2NSB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgd2lkdGg6IDgyLFxuICAgICAgICBwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IDY1MCwgeTogLTI0IH0sXG4gICAgICAgICAgeyB4OiA2MjAsIHk6IDE4NSB9LFxuICAgICAgICAgIHsgeDogNjUwLCB5OiAzMjAgfSxcbiAgICAgICAgICB7IHg6IDYyNSwgeTogNDUwIH0sXG4gICAgICAgICAgeyB4OiA2NjAsIHk6IDU2NSB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgd2lkdGg6IDgwLFxuICAgICAgICBwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IDk0NSwgeTogLTI0IH0sXG4gICAgICAgICAgeyB4OiA5NzAsIHk6IDE5MCB9LFxuICAgICAgICAgIHsgeDogOTQ1LCB5OiAzMzUgfSxcbiAgICAgICAgICB7IHg6IDkyMCwgeTogNDcwIH0sXG4gICAgICAgICAgeyB4OiA5NTUsIHk6IDU2NSB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGNhcnRQYXRoOiBbXG4gICAgICB7IHg6IDg1LCB5OiAzNDAgfSxcbiAgICAgIHsgeDogMjEwLCB5OiAzNDAgfSxcbiAgICAgIHsgeDogMzQwLCB5OiAzMzUgfSxcbiAgICAgIHsgeDogNDk1LCB5OiAzMjUgfSxcbiAgICAgIHsgeDogNjUwLCB5OiAzMjAgfSxcbiAgICAgIHsgeDogODAwLCB5OiAzMzAgfSxcbiAgICAgIHsgeDogOTQ1LCB5OiAzMzUgfSxcbiAgICAgIHsgeDogMTE4NSwgeTogMzM1IH0sXG4gICAgXSxcbiAgICByaXZhbFBhdGg6IFtcbiAgICAgIHsgeDogODUsIHk6IDEzMiB9LFxuICAgICAgeyB4OiA0MDAsIHk6IDEyOCB9LFxuICAgICAgeyB4OiA3ODAsIHk6IDEyOCB9LFxuICAgICAgeyB4OiAxMTg1LCB5OiAxNDUgfSxcbiAgICBdLFxuICAgIGdhcHM6IFtcbiAgICAgIHsgaWQ6ICdsMl9nMScsIHg6IDM0MCwgeTogMzM1LCBhbmdsZTogMCwgd29yZElkOiAnY2hpY2snLCBwYXRoSW5kZXg6IDIsIHNpZ25PZmZzZXRYOiAwLCBzaWduT2Zmc2V0WTogLTEwMiB9LFxuICAgICAgeyBpZDogJ2wyX2cyJywgeDogNjUwLCB5OiAzMjAsIGFuZ2xlOiAwLCB3b3JkSWQ6ICdzdGFyJywgcGF0aEluZGV4OiA0LCBzaWduT2Zmc2V0WDogMCwgc2lnbk9mZnNldFk6IC0xMDIgfSxcbiAgICAgIHsgaWQ6ICdsMl9nMycsIHg6IDk0NSwgeTogMzM1LCBhbmdsZTogMCwgd29yZElkOiAnd2hhbGUnLCBwYXRoSW5kZXg6IDYsIHNpZ25PZmZzZXRYOiAwLCBzaWduT2Zmc2V0WTogLTEwMiB9LFxuICAgIF0sXG4gICAgZGlzdHJhY3RvcnM6IFsnc2gnLCAnY3InXSxcbiAgICBkaXNjb3ZlcmllczogW1xuICAgICAgeyBpZDogJ2wyX2QxJywgeDogNDk2LCB5OiA0NzQsIGxhYmVsOiAnTWlsbHN0cmVhbSBTdGFyJyB9LFxuICAgIF0sXG4gICAgdHJlZXM6IFtcbiAgICAgIHsgeDogMTU1LCB5OiA0NzUsIHNjYWxlOiAwLjM0IH0sXG4gICAgICB7IHg6IDQ5NSwgeTogMjEwLCBzY2FsZTogMC4yOCB9LFxuICAgICAgeyB4OiA3OTUsIHk6IDQ2NSwgc2NhbGU6IDAuMzIgfSxcbiAgICAgIHsgeDogMTExMCwgeTogNDYwLCBzY2FsZTogMC4zMyB9LFxuICAgICAgeyB4OiAxOTUsIHk6IDIxNSwgc2NhbGU6IDAuMjUgfSxcbiAgICBdLFxuICAgIGNhcnRTcGVlZDogNDYsXG4gICAgcml2YWxTcGVlZDogMzksXG4gICAgY3VycmVudFNwZWVkOiAzMCxcbiAgICBzaG93U29ja2V0SGludDogdHJ1ZSxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIG5hbWU6ICdXaWxsb3cgQmVuZCcsXG4gICAgc3VidGl0bGU6ICdMaXN0ZW4gY2xvc2VseSB0byB0aCwgYmwsIGFuZCBzaCBhbG9uZyB0aGUgd2luZGluZyByaXZlciEnLFxuICAgIHJpdmVyczogW1xuICAgICAge1xuICAgICAgICB3aWR0aDogODIsXG4gICAgICAgIHBvaW50czogW1xuICAgICAgICAgIHsgeDogMzIwLCB5OiAtMjQgfSxcbiAgICAgICAgICB7IHg6IDM0MCwgeTogMjAwIH0sXG4gICAgICAgICAgeyB4OiAzMTUsIHk6IDM2MCB9LFxuICAgICAgICAgIHsgeDogMzUwLCB5OiA1NjUgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdpZHRoOiA4MixcbiAgICAgICAgcG9pbnRzOiBbXG4gICAgICAgICAgeyB4OiA2NDAsIHk6IC0yNCB9LFxuICAgICAgICAgIHsgeDogNjcwLCB5OiAxOTAgfSxcbiAgICAgICAgICB7IHg6IDYzNSwgeTogMzM1IH0sXG4gICAgICAgICAgeyB4OiA2MDUsIHk6IDQ2NSB9LFxuICAgICAgICAgIHsgeDogNjQ1LCB5OiA1NjUgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdpZHRoOiA4MixcbiAgICAgICAgcG9pbnRzOiBbXG4gICAgICAgICAgeyB4OiA5NTUsIHk6IC0yNCB9LFxuICAgICAgICAgIHsgeDogOTI1LCB5OiAyMDAgfSxcbiAgICAgICAgICB7IHg6IDk2MCwgeTogMzU1IH0sXG4gICAgICAgICAgeyB4OiA5MzUsIHk6IDU2NSB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGNhcnRQYXRoOiBbXG4gICAgICB7IHg6IDgwLCB5OiAzNjUgfSxcbiAgICAgIHsgeDogMjA1LCB5OiAzNjUgfSxcbiAgICAgIHsgeDogMzE1LCB5OiAzNjAgfSxcbiAgICAgIHsgeDogNDgwLCB5OiAzNDUgfSxcbiAgICAgIHsgeDogNjM1LCB5OiAzMzUgfSxcbiAgICAgIHsgeDogODAwLCB5OiAzNTAgfSxcbiAgICAgIHsgeDogOTYwLCB5OiAzNTUgfSxcbiAgICAgIHsgeDogMTE4NSwgeTogMzUwIH0sXG4gICAgXSxcbiAgICByaXZhbFBhdGg6IFtcbiAgICAgIHsgeDogODUsIHk6IDEzMiB9LFxuICAgICAgeyB4OiA0MjAsIHk6IDEyNiB9LFxuICAgICAgeyB4OiA4MjAsIHk6IDEzMCB9LFxuICAgICAgeyB4OiAxMTg1LCB5OiAxNDUgfSxcbiAgICBdLFxuICAgIGdhcHM6IFtcbiAgICAgIHsgaWQ6ICdsM19nMScsIHg6IDMxNSwgeTogMzYwLCBhbmdsZTogMCwgd29yZElkOiAndGh1bWInLCBwYXRoSW5kZXg6IDIsIHNpZ25PZmZzZXRYOiAwLCBzaWduT2Zmc2V0WTogLTEwMiB9LFxuICAgICAgeyBpZDogJ2wzX2cyJywgeDogNjM1LCB5OiAzMzUsIGFuZ2xlOiAwLCB3b3JkSWQ6ICdibGltcCcsIHBhdGhJbmRleDogNCwgc2lnbk9mZnNldFg6IDAsIHNpZ25PZmZzZXRZOiAtMTAyIH0sXG4gICAgICB7IGlkOiAnbDNfZzMnLCB4OiA5NjAsIHk6IDM1NSwgYW5nbGU6IDAsIHdvcmRJZDogJ3Nob3AnLCBwYXRoSW5kZXg6IDYsIHNpZ25PZmZzZXRYOiAwLCBzaWduT2Zmc2V0WTogLTEwMiB9LFxuICAgIF0sXG4gICAgZGlzdHJhY3RvcnM6IFsnd2gnLCAnc3QnXSxcbiAgICBkaXNjb3ZlcmllczogW1xuICAgICAgeyBpZDogJ2wzX2QxJywgeDogNDgyLCB5OiA0ODIsIGxhYmVsOiAnV2lsbG93IENvbXBhc3MnIH0sXG4gICAgICB7IGlkOiAnbDNfZDInLCB4OiA3OTgsIHk6IDIwOCwgbGFiZWw6ICdTdW5saXQgTWVkYWxsaW9uJyB9LFxuICAgIF0sXG4gICAgdHJlZXM6IFtcbiAgICAgIHsgeDogMTUwLCB5OiA0ODAsIHNjYWxlOiAwLjMzIH0sXG4gICAgICB7IHg6IDQ3MCwgeTogMjE1LCBzY2FsZTogMC4yNyB9LFxuICAgICAgeyB4OiA3OTUsIHk6IDQ3Miwgc2NhbGU6IDAuMzIgfSxcbiAgICAgIHsgeDogMTEyNSwgeTogNDcyLCBzY2FsZTogMC4zNCB9LFxuICAgICAgeyB4OiAxMTIwLCB5OiAyMjAsIHNjYWxlOiAwLjI2IH0sXG4gICAgXSxcbiAgICBjYXJ0U3BlZWQ6IDUwLFxuICAgIHJpdmFsU3BlZWQ6IDQzLFxuICAgIGN1cnJlbnRTcGVlZDogMzYsXG4gICAgc2hvd1NvY2tldEhpbnQ6IHRydWUsXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICBuYW1lOiAnVHdpbiBSYXBpZHMnLFxuICAgIHN1YnRpdGxlOiAnRm91ciBjcm9zc2luZ3MhIFRoZSByaXZlciBjdXJyZW50IGlzIGJyaXNrIScsXG4gICAgcml2ZXJzOiBbXG4gICAgICB7XG4gICAgICAgIHdpZHRoOiA3NCxcbiAgICAgICAgcG9pbnRzOiBbXG4gICAgICAgICAgeyB4OiAyODAsIHk6IC0yNCB9LFxuICAgICAgICAgIHsgeDogMjk1LCB5OiAxOTAgfSxcbiAgICAgICAgICB7IHg6IDI3NSwgeTogMzQ1IH0sXG4gICAgICAgICAgeyB4OiAyOTUsIHk6IDU2NSB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgd2lkdGg6IDc0LFxuICAgICAgICBwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IDUyNSwgeTogLTI0IH0sXG4gICAgICAgICAgeyB4OiA1MTAsIHk6IDE5NSB9LFxuICAgICAgICAgIHsgeDogNTI1LCB5OiAzMzUgfSxcbiAgICAgICAgICB7IHg6IDUwNSwgeTogNTY1IH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3aWR0aDogNzQsXG4gICAgICAgIHBvaW50czogW1xuICAgICAgICAgIHsgeDogNzc1LCB5OiAtMjQgfSxcbiAgICAgICAgICB7IHg6IDc5MCwgeTogMTk1IH0sXG4gICAgICAgICAgeyB4OiA3NzUsIHk6IDM0NSB9LFxuICAgICAgICAgIHsgeDogNzk1LCB5OiA1NjUgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdpZHRoOiA3NCxcbiAgICAgICAgcG9pbnRzOiBbXG4gICAgICAgICAgeyB4OiAxMDIwLCB5OiAtMjQgfSxcbiAgICAgICAgICB7IHg6IDEwMDUsIHk6IDE5MCB9LFxuICAgICAgICAgIHsgeDogMTAyMCwgeTogMzM1IH0sXG4gICAgICAgICAgeyB4OiAxMDA1LCB5OiA1NjUgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBjYXJ0UGF0aDogW1xuICAgICAgeyB4OiA3NSwgeTogMzQ1IH0sXG4gICAgICB7IHg6IDE4MCwgeTogMzQ1IH0sXG4gICAgICB7IHg6IDI3NSwgeTogMzQ1IH0sXG4gICAgICB7IHg6IDQwMCwgeTogMzQwIH0sXG4gICAgICB7IHg6IDUyNSwgeTogMzM1IH0sXG4gICAgICB7IHg6IDY1MCwgeTogMzQwIH0sXG4gICAgICB7IHg6IDc3NSwgeTogMzQ1IH0sXG4gICAgICB7IHg6IDkwMCwgeTogMzQwIH0sXG4gICAgICB7IHg6IDEwMjAsIHk6IDMzNSB9LFxuICAgICAgeyB4OiAxMTkwLCB5OiAzMzUgfSxcbiAgICBdLFxuICAgIHJpdmFsUGF0aDogW1xuICAgICAgeyB4OiA3NSwgeTogMTI2IH0sXG4gICAgICB7IHg6IDQzMCwgeTogMTIyIH0sXG4gICAgICB7IHg6IDgyMCwgeTogMTI0IH0sXG4gICAgICB7IHg6IDExOTAsIHk6IDEzOCB9LFxuICAgIF0sXG4gICAgZ2FwczogW1xuICAgICAgeyBpZDogJ2w0X2cxJywgeDogMjc1LCB5OiAzNDUsIGFuZ2xlOiAwLCB3b3JkSWQ6ICdjcm93bicsIHBhdGhJbmRleDogMiwgc2lnbk9mZnNldFg6IDAsIHNpZ25PZmZzZXRZOiAtMTAyIH0sXG4gICAgICB7IGlkOiAnbDRfZzInLCB4OiA1MjUsIHk6IDMzNSwgYW5nbGU6IDAsIHdvcmRJZDogJ2NoZXN0JywgcGF0aEluZGV4OiA0LCBzaWduT2Zmc2V0WDogMCwgc2lnbk9mZnNldFk6IDEwNCB9LFxuICAgICAgeyBpZDogJ2w0X2czJywgeDogNzc1LCB5OiAzNDUsIGFuZ2xlOiAwLCB3b3JkSWQ6ICdzdGFtcCcsIHBhdGhJbmRleDogNiwgc2lnbk9mZnNldFg6IDAsIHNpZ25PZmZzZXRZOiAtMTAyIH0sXG4gICAgICB7IGlkOiAnbDRfZzQnLCB4OiAxMDIwLCB5OiAzMzUsIGFuZ2xlOiAwLCB3b3JkSWQ6ICd3aGVlbCcsIHBhdGhJbmRleDogOCwgc2lnbk9mZnNldFg6IDAsIHNpZ25PZmZzZXRZOiAxMDQgfSxcbiAgICBdLFxuICAgIGRpc3RyYWN0b3JzOiBbJ3RoJywgJ2JsJ10sXG4gICAgZGlzY292ZXJpZXM6IFtcbiAgICAgIHsgaWQ6ICdsNF9kMScsIHg6IDQwMiwgeTogNDc4LCBsYWJlbDogJ1JhcGlkcyBDb21wYXNzJyB9LFxuICAgICAgeyBpZDogJ2w0X2QyJywgeDogODk2LCB5OiAyMTIsIGxhYmVsOiAnR29sZGVuIENyZXN0JyB9LFxuICAgIF0sXG4gICAgdHJlZXM6IFtcbiAgICAgIHsgeDogMTQ1LCB5OiA0NzIsIHNjYWxlOiAwLjMyIH0sXG4gICAgICB7IHg6IDY1MCwgeTogNDc1LCBzY2FsZTogMC4zMCB9LFxuICAgICAgeyB4OiA2NTAsIHk6IDIwNSwgc2NhbGU6IDAuMjUgfSxcbiAgICAgIHsgeDogMTE0MCwgeTogNDcwLCBzY2FsZTogMC4zMiB9LFxuICAgIF0sXG4gICAgY2FydFNwZWVkOiA1MixcbiAgICByaXZhbFNwZWVkOiA0NixcbiAgICBjdXJyZW50U3BlZWQ6IDQyLFxuICAgIHNob3dTb2NrZXRIaW50OiBmYWxzZSxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIG5hbWU6ICdHcmFuZCBWYWxsZXkgRGVsdGEnLFxuICAgIHN1YnRpdGxlOiAnRmluYWwgY3Jvc3NpbmchIE1hc3RlciBldmVyeSBkaWdyYXBoIGFuZCBibGVuZCB0byB3aW4hJyxcbiAgICByaXZlcnM6IFtcbiAgICAgIHtcbiAgICAgICAgd2lkdGg6IDc0LFxuICAgICAgICBwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IDI3NSwgeTogLTI0IH0sXG4gICAgICAgICAgeyB4OiAyOTAsIHk6IDIwMCB9LFxuICAgICAgICAgIHsgeDogMjcwLCB5OiAzNDUgfSxcbiAgICAgICAgICB7IHg6IDI5NSwgeTogNTY1IH0sXG4gICAgICAgIF0sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3aWR0aDogNzQsXG4gICAgICAgIHBvaW50czogW1xuICAgICAgICAgIHsgeDogNTIwLCB5OiAtMjQgfSxcbiAgICAgICAgICB7IHg6IDUwNSwgeTogMTk1IH0sXG4gICAgICAgICAgeyB4OiA1MjUsIHk6IDM0MCB9LFxuICAgICAgICAgIHsgeDogNTA1LCB5OiA1NjUgfSxcbiAgICAgICAgXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdpZHRoOiA3NCxcbiAgICAgICAgcG9pbnRzOiBbXG4gICAgICAgICAgeyB4OiA3NzUsIHk6IC0yNCB9LFxuICAgICAgICAgIHsgeDogNzk1LCB5OiAxOTUgfSxcbiAgICAgICAgICB7IHg6IDc3MCwgeTogMzQ1IH0sXG4gICAgICAgICAgeyB4OiA3OTUsIHk6IDU2NSB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgd2lkdGg6IDc0LFxuICAgICAgICBwb2ludHM6IFtcbiAgICAgICAgICB7IHg6IDEwMjUsIHk6IC0yNCB9LFxuICAgICAgICAgIHsgeDogMTAwNSwgeTogMTkwIH0sXG4gICAgICAgICAgeyB4OiAxMDI1LCB5OiAzMzUgfSxcbiAgICAgICAgICB7IHg6IDEwMTAsIHk6IDU2NSB9LFxuICAgICAgICBdLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGNhcnRQYXRoOiBbXG4gICAgICB7IHg6IDc1LCB5OiAzNDUgfSxcbiAgICAgIHsgeDogMTc1LCB5OiAzNDUgfSxcbiAgICAgIHsgeDogMjcwLCB5OiAzNDUgfSxcbiAgICAgIHsgeDogMzk4LCB5OiAzNDIgfSxcbiAgICAgIHsgeDogNTI1LCB5OiAzNDAgfSxcbiAgICAgIHsgeDogNjQ4LCB5OiAzNDIgfSxcbiAgICAgIHsgeDogNzcwLCB5OiAzNDUgfSxcbiAgICAgIHsgeDogODk4LCB5OiAzNDAgfSxcbiAgICAgIHsgeDogMTAyNSwgeTogMzM1IH0sXG4gICAgICB7IHg6IDExOTAsIHk6IDMzNSB9LFxuICAgIF0sXG4gICAgcml2YWxQYXRoOiBbXG4gICAgICB7IHg6IDc1LCB5OiAxMjYgfSxcbiAgICAgIHsgeDogNDMwLCB5OiAxMjIgfSxcbiAgICAgIHsgeDogODIwLCB5OiAxMjQgfSxcbiAgICAgIHsgeDogMTE5MCwgeTogMTM4IH0sXG4gICAgXSxcbiAgICBnYXBzOiBbXG4gICAgICB7IGlkOiAnbDVfZzEnLCB4OiAyNzAsIHk6IDM0NSwgYW5nbGU6IDAsIHdvcmRJZDogJ2Jsb2NrJywgcGF0aEluZGV4OiAyLCBzaWduT2Zmc2V0WDogMCwgc2lnbk9mZnNldFk6IC0xMDIgfSxcbiAgICAgIHsgaWQ6ICdsNV9nMicsIHg6IDUyNSwgeTogMzQwLCBhbmdsZTogMCwgd29yZElkOiAndGhvcm4nLCBwYXRoSW5kZXg6IDQsIHNpZ25PZmZzZXRYOiAwLCBzaWduT2Zmc2V0WTogMTA0IH0sXG4gICAgICB7IGlkOiAnbDVfZzMnLCB4OiA3NzAsIHk6IDM0NSwgYW5nbGU6IDAsIHdvcmRJZDogJ3NoZWxsJywgcGF0aEluZGV4OiA2LCBzaWduT2Zmc2V0WDogMCwgc2lnbk9mZnNldFk6IC0xMDIgfSxcbiAgICAgIHsgaWQ6ICdsNV9nNCcsIHg6IDEwMjUsIHk6IDMzNSwgYW5nbGU6IDAsIHdvcmRJZDogJ3N0b25lJywgcGF0aEluZGV4OiA4LCBzaWduT2Zmc2V0WDogMCwgc2lnbk9mZnNldFk6IDEwNCB9LFxuICAgIF0sXG4gICAgZGlzdHJhY3RvcnM6IFsnY2gnLCAnY3InXSxcbiAgICBkaXNjb3ZlcmllczogW1xuICAgICAgeyBpZDogJ2w1X2QxJywgeDogMzk4LCB5OiA0NzgsIGxhYmVsOiAnVmFsbGV5IENvbXBhc3MnIH0sXG4gICAgICB7IGlkOiAnbDVfZDInLCB4OiA2NDgsIHk6IDIxMCwgbGFiZWw6ICdNYXN0ZXIgU3RhcicgfSxcbiAgICBdLFxuICAgIHRyZWVzOiBbXG4gICAgICB7IHg6IDE0NSwgeTogNDcwLCBzY2FsZTogMC4zMyB9LFxuICAgICAgeyB4OiA2NDgsIHk6IDQ3Niwgc2NhbGU6IDAuMzAgfSxcbiAgICAgIHsgeDogODk4LCB5OiA0NzYsIHNjYWxlOiAwLjI4IH0sXG4gICAgICB7IHg6IDExNDIsIHk6IDQ3Miwgc2NhbGU6IDAuMzMgfSxcbiAgICBdLFxuICAgIGNhcnRTcGVlZDogNTUsXG4gICAgcml2YWxTcGVlZDogNDksXG4gICAgY3VycmVudFNwZWVkOiA0NixcbiAgICBzaG93U29ja2V0SGludDogZmFsc2UsXG4gIH0sXG5dO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBTb3VuZFN5c3RlbSB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBiZ21Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnc291bmRfcGxhbmtfY3Jvc3NpbmdfbXV0ZWQnLFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzID0gYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2NvdW50cnlzaWRlX2JnbS5tcDMnLFxuICAgICAgfSk7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IHJlcy5sb2FkZWQuaW5jbHVkZXMoJ2JnbScpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICh0aGlzLmJnbUxvYWRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG5leHQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIW5leHQgJiYgdGhpcy5iZ21Mb2FkZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNDAwIH0pO1xuICAgIH1cbiAgICByZXR1cm4gbmV4dDtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3R4QW5kT3V0KCk6IHsgY3R4OiBBdWRpb0NvbnRleHQ7IG91dDogR2Fpbk5vZGUgfSB8IG51bGwge1xuICAgIGlmICh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuIG51bGw7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYXVkaW8uY29udGV4dCB8fCAhdGhpcy5hdWRpby5zZnhHYWluKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4geyBjdHg6IHRoaXMuYXVkaW8uY29udGV4dCwgb3V0OiB0aGlzLmF1ZGlvLnNmeEdhaW4gfTtcbiAgfVxuXG4gIC8qKiBEZWxpZ2h0ZnVsIHN1bmxpdCB3b29kZW4gbWFyaW1iYSArIGJlbGwgY2hpbWUgb24gY29ycmVjdCBwbGFuayBwbGFjZW1lbnQgKi9cbiAgcGxheVNuYXBDaGltZSgpOiB2b2lkIHtcbiAgICBjb25zdCBwYWlyID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIXBhaXIpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBwYWlyO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIC8vIFdhcm0gd29vZGVuIHNuYXAgY2xpY2tcbiAgICBjb25zdCBjbGlja09zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgY2xpY2tHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBjbGlja09zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBjbGlja09zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMjQwLCBub3cpO1xuICAgIGNsaWNrT3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDExMCwgbm93ICsgMC4wNik7XG4gICAgY2xpY2tHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC40NSwgbm93KTtcbiAgICBjbGlja0dhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA3KTtcbiAgICBjbGlja09zYy5jb25uZWN0KGNsaWNrR2FpbikuY29ubmVjdChvdXQpO1xuICAgIGNsaWNrT3NjLnN0YXJ0KG5vdyk7XG4gICAgY2xpY2tPc2Muc3RvcChub3cgKyAwLjA4KTtcblxuICAgIC8vIEJyaWdodCBtYWpvci10cmlhZCBtdXNpY2FsIGNoaW1lIChDNSAtPiBFNSAtPiBHNSAtPiBDNilcbiAgICBjb25zdCBub3RlcyA9IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCAxMDQ2LjVdO1xuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpICogMC4wNjU7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMjgsIHQgKyAwLjAxNSk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuNDIpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2FpbikuY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuNDUpO1xuICAgIH0pO1xuICB9XG5cbiAgLyoqIEdlbnRsZSB3b29kZW4gdGh1ZCArIHNwcmluZ3kgd29iYmxlIG9uIHBob25lbWUgbWlzbWF0Y2ggKi9cbiAgcGxheVdvYmJsZU1pc21hdGNoKCk6IHZvaWQge1xuICAgIGNvbnN0IHBhaXIgPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghcGFpcikgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IHBhaXI7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgyMTAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgxNTUsIG5vdyArIDAuMTIpO1xuICAgIG9zYy5mcmVxdWVuY3kubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMTg1LCBub3cgKyAwLjIyKTtcbiAgICBvc2MuZnJlcXVlbmN5LmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDEzNSwgbm93ICsgMC4zNCk7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4zMiwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4zOCk7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKS5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC40KTtcbiAgfVxuXG4gIC8qKiBTb2Z0IHdhdGVyIHBsb3Agd2hlbiBwaWNraW5nIHVwIG9yIGRyb3BwaW5nIGEgZmxvYXRpbmcgcGxhbmsgKi9cbiAgcGxheVdhdGVyUGxvcCh1cCA9IHRydWUpOiB2b2lkIHtcbiAgICBjb25zdCBwYWlyID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIXBhaXIpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBwYWlyO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSh1cCA/IDMxMCA6IDQ4MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUodXAgPyA1ODAgOiAyNTAsIG5vdyArIDAuMSk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMjIsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMTIpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjEzKTtcbiAgfVxuXG4gIC8qKiBCcmFzcyBjYXJ0IHdhcm5pbmcgYmVsbCB3aGVuIGRlbGl2ZXJ5IGNhcnQgYnVtcHMgYW4gb3BlbiBnYXAgKi9cbiAgcGxheUNhcnRCZWxsKCk6IHZvaWQge1xuICAgIGNvbnN0IHBhaXIgPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghcGFpcikgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IHBhaXI7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgWzg4MCwgMTE3NC42Nl0uZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaWR4ICogMC4xMTtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjI2LCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4yNSk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKS5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4yNyk7XG4gICAgfSk7XG4gIH1cblxuICAvKiogU3BhcmtsaW5nIGhhcnAgYXJwZWdnaW8gb24gaGlkZGVuIGRpc2NvdmVyeSB0b2tlbiBwaWNrdXAgKi9cbiAgcGxheURpc2NvdmVyeUhhcnAoKTogdm9pZCB7XG4gICAgY29uc3QgcGFpciA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFwYWlyKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gcGFpcjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBub3RlcyA9IFs1ODcuMzMsIDczOS45OSwgODgwLCAxMTc0LjY2LCAxNDc5Ljk4XTtcbiAgICBub3Rlcy5mb3JFYWNoKChmcmVxLCBpKSA9PiB7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaSAqIDAuMDU1O1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjI0LCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC40NSk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKS5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC40OCk7XG4gICAgfSk7XG4gIH1cblxuICAvKiogQ2VsZWJyYXRvcnkgY291bnRyeXNpZGUgZmFuZmFyZSBvbiBsZXZlbCBjbGVhciAqL1xuICBwbGF5TGV2ZWxGYW5mYXJlKCk6IHZvaWQge1xuICAgIGNvbnN0IHBhaXIgPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghcGFpcikgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IHBhaXI7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3QgbWVsb2R5ID0gW1xuICAgICAgeyBmOiA1MjMuMjUsIHQ6IDAsIGQ6IDAuMTQgfSxcbiAgICAgIHsgZjogNjU5LjI1LCB0OiAwLjEzLCBkOiAwLjE0IH0sXG4gICAgICB7IGY6IDc4My45OSwgdDogMC4yNiwgZDogMC4xNCB9LFxuICAgICAgeyBmOiAxMDQ2LjUsIHQ6IDAuNDAsIGQ6IDAuNDUgfSxcbiAgICBdO1xuICAgIGZvciAoY29uc3QgbSBvZiBtZWxvZHkpIHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUobS5mLCBub3cgKyBtLnQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMjgsIG5vdyArIG0udCk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgbS50ICsgbS5kKTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydChub3cgKyBtLnQpO1xuICAgICAgb3NjLnN0b3Aobm93ICsgbS50ICsgbS5kICsgMC4wMyk7XG4gICAgfVxuICB9XG5cbiAgLyoqIENyaXNwIFVJIGNsaWNrICovXG4gIHBsYXlVaUNsaWNrKCk6IHZvaWQge1xuICAgIGNvbnN0IHBhaXIgPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghcGFpcikgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IHBhaXI7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg2MjAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDQyMCwgbm93ICsgMC4wNSk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTgsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDYpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjA3KTtcbiAgfVxuXG4gIC8qKiBTYWZlIFdlYiBTcGVlY2ggQVBJIHBob25lbWUgJiB3b3JkIHByb251bmNpYXRpb24gKG5ldmVyIHRocm93cyBpbiBoZWFkbGVzcyBicm93c2VycykgKi9cbiAgc3BlYWsodGV4dDogc3RyaW5nKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYXVkaW8uaXNNdXRlZCgpKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGlmICh0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJiAnc3BlZWNoU3ludGhlc2lzJyBpbiB3aW5kb3cgJiYgd2luZG93LnNwZWVjaFN5bnRoZXNpcykge1xuICAgICAgICB3aW5kb3cuc3BlZWNoU3ludGhlc2lzLmNhbmNlbCgpO1xuICAgICAgICBjb25zdCB1dHRlciA9IG5ldyBTcGVlY2hTeW50aGVzaXNVdHRlcmFuY2UodGV4dCk7XG4gICAgICAgIHV0dGVyLmxhbmcgPSAnZW4tVVMnO1xuICAgICAgICB1dHRlci5yYXRlID0gMC45MjtcbiAgICAgICAgdXR0ZXIucGl0Y2ggPSAxLjA4O1xuICAgICAgICB3aW5kb3cuc3BlZWNoU3ludGhlc2lzLnNwZWFrKHV0dGVyKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBzcGVlY2ggc3ludGhlc2lzIGVycm9ycyBvbiB1bnN1cHBvcnRlZCBlbnZpcm9ubWVudHNcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBHYW1lU3RhdGVTbmFwc2hvdCwgU2NyZWVuU3RhdGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkQ2FsbGJhY2tzIHtcbiAgb25QbGF5OiAoKSA9PiB2b2lkO1xuICBvbk5leHRMZXZlbDogKCkgPT4gdm9pZDtcbiAgb25SZXBsYXlMZXZlbDogKCkgPT4gdm9pZDtcbiAgb25SZXRyeTogKCkgPT4gdm9pZDtcbiAgb25QbGF5QWdhaW46ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdm9pZDtcbiAgb25IZWFyTmV4dFdvcmQ6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBodWRUb3A6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGxldmVsVGV4dDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaGVhcnRzRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNjb3JlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGRpc2NvdmVyeVRleHQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG11dGVCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGhlYXJCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdG9hc3RFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdG9hc3RUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdG9hc3RCb2R5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIG1vZGFsVGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsQ29tcGxldGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsR2FtZU92ZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsVmljdG9yeTogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZUhlYWRpbmc6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbXBsZXRlU3RhcnM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbXBsZXRlU3VtbWFyeTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhdFNjb3JlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGF0Uml2YWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YXREaXNjb3ZlcmllczogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBnYW1lb3ZlclJlYXNvbjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmljdG9yeVN1bW1hcnk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHZpY3RvcnlTY29yZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmljdG9yeVN0YXJzQ291bnQ6IEhUTUxFbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogSHVkQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5odWRUb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRvcCcpITtcbiAgICB0aGlzLmxldmVsVGV4dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGV2ZWwtdGV4dCcpITtcbiAgICB0aGlzLmhlYXJ0c0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1oZWFydHMnKSE7XG4gICAgdGhpcy5zY29yZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbiAgICB0aGlzLmRpc2NvdmVyeVRleHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWRpc2NvdmVyeS10ZXh0JykhO1xuICAgIHRoaXMubXV0ZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuaGVhckJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4taGVhcicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy50b2FzdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Bob25lbWUtdG9hc3QnKSE7XG4gICAgdGhpcy50b2FzdFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvYXN0LXRpdGxlJykhO1xuICAgIHRoaXMudG9hc3RCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvYXN0LWJvZHknKSE7XG5cbiAgICB0aGlzLm1vZGFsVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtdGl0bGUnKSE7XG4gICAgdGhpcy5tb2RhbENvbXBsZXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWNvbXBsZXRlJykhO1xuICAgIHRoaXMubW9kYWxHYW1lT3ZlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1nYW1lb3ZlcicpITtcbiAgICB0aGlzLm1vZGFsVmljdG9yeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC12aWN0b3J5JykhO1xuXG4gICAgdGhpcy5jb21wbGV0ZUhlYWRpbmcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29tcGxldGUtaGVhZGluZycpITtcbiAgICB0aGlzLmNvbXBsZXRlU3RhcnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29tcGxldGUtc3RhcnMnKSE7XG4gICAgdGhpcy5jb21wbGV0ZVN1bW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29tcGxldGUtc3VtbWFyeScpITtcbiAgICB0aGlzLnN0YXRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LXNjb3JlJykhO1xuICAgIHRoaXMuc3RhdFJpdmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtcml2YWwnKSE7XG4gICAgdGhpcy5zdGF0RGlzY292ZXJpZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1kaXNjb3ZlcmllcycpITtcblxuICAgIHRoaXMuZ2FtZW92ZXJSZWFzb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZW92ZXItcmVhc29uJykhO1xuICAgIHRoaXMudmljdG9yeVN1bW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1zdW1tYXJ5JykhO1xuICAgIHRoaXMudmljdG9yeVNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3Rvcnktc2NvcmUnKSE7XG4gICAgdGhpcy52aWN0b3J5U3RhcnNDb3VudCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LXN0YXJzLWNvdW50JykhO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wbGF5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgY2FsbGJhY2tzLm9uUGxheSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LWxldmVsJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgY2FsbGJhY2tzLm9uTmV4dExldmVsKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcGxheS1sZXZlbCcpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIGNhbGxiYWNrcy5vblJlcGxheUxldmVsKTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJldHJ5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgY2FsbGJhY2tzLm9uUmV0cnkpO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGxheS1hZ2FpbicpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIGNhbGxiYWNrcy5vblBsYXlBZ2Fpbik7XG4gICAgdGhpcy5tdXRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgY2FsbGJhY2tzLm9uVG9nZ2xlTXV0ZSk7XG4gICAgdGhpcy5oZWFyQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgY2FsbGJhY2tzLm9uSGVhck5leHRXb3JkKTtcblxuICAgIC8vIERldmljZS1hd2FyZSBjb250cm9sIHByb21wdCBjb3B5XG4gICAgY29uc3QgaXNDb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgY29uc3QgaGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1jb250cm9sLWhpbnQnKTtcbiAgICBpZiAoaGludCkge1xuICAgICAgaGludC50ZXh0Q29udGVudCA9IGlzQ29hcnNlXG4gICAgICAgID8gJ0RyYWcgYSBmbG9hdGluZyB3b29kIHBsYW5rIG9udG8gYSBicmlkZ2UgZ2FwLCBvciB0YXAgYSBwbGFuayB0aGVuIHRhcCBhIGdhcCEnXG4gICAgICAgIDogJ0RyYWcgYSBmbG9hdGluZyBwbGFuayBvbnRvIGEgYnJpZGdlIGdhcCwgb3IgY2xpY2sgYSBwbGFuayB0aGVuIGNsaWNrIGEgZ2FwISc7XG4gICAgfVxuICB9XG5cbiAgdXBkYXRlSHVkKHN0YXRlOiBHYW1lU3RhdGVTbmFwc2hvdCk6IHZvaWQge1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC50b2dnbGUoJ3Zpc2libGUnLCBzdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJyk7XG4gICAgdGhpcy5sZXZlbFRleHQudGV4dENvbnRlbnQgPSBgUml2ZXIgJHtzdGF0ZS5sZXZlbEluZGV4ICsgMX06ICR7c3RhdGUubGV2ZWxOYW1lfWA7XG4gICAgdGhpcy5zY29yZUVsLnRleHRDb250ZW50ID0gU3RyaW5nKHN0YXRlLnNjb3JlKTtcbiAgICB0aGlzLmRpc2NvdmVyeVRleHQudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5kaXNjb3Zlcmllc0ZvdW5kfS8ke3N0YXRlLmRpc2NvdmVyaWVzVG90YWx9YDtcblxuICAgIGxldCBoZWFydHNIdG1sID0gJyc7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIGhlYXJ0c0h0bWwgKz0gaSA8IHN0YXRlLmxpdmVzID8gJzxzcGFuPlx1Mjc2NFx1RkUwRjwvc3Bhbj4nIDogJzxzcGFuIGNsYXNzPVwiaGVhcnQtbG9zdFwiPlx1Mjc2NFx1RkUwRjwvc3Bhbj4nO1xuICAgIH1cbiAgICB0aGlzLmhlYXJ0c0VsLmlubmVySFRNTCA9IGhlYXJ0c0h0bWw7XG5cbiAgICB0aGlzLm11dGVCdG4udGV4dENvbnRlbnQgPSBzdGF0ZS5tdXRlZCA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzQ1x1REZCNSc7XG4gICAgdGhpcy5tdXRlQnRuLmNsYXNzTGlzdC50b2dnbGUoJ211dGVkJywgc3RhdGUubXV0ZWQpO1xuICB9XG5cbiAgc2V0U2NyZWVuKHNjcmVlbjogU2NyZWVuU3RhdGUpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsVGl0bGUuY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScsIHNjcmVlbiA9PT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5tb2RhbENvbXBsZXRlLmNsYXNzTGlzdC50b2dnbGUoJ3Zpc2libGUnLCBzY3JlZW4gPT09ICdsZXZlbF9jb21wbGV0ZScpO1xuICAgIHRoaXMubW9kYWxHYW1lT3Zlci5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJywgc2NyZWVuID09PSAnZ2FtZW92ZXInKTtcbiAgICB0aGlzLm1vZGFsVmljdG9yeS5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJywgc2NyZWVuID09PSAndmljdG9yeScpO1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC50b2dnbGUoJ3Zpc2libGUnLCBzY3JlZW4gPT09ICdwbGF5aW5nJyk7XG4gICAgaWYgKHNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmhpZGVUb2FzdCgpO1xuICAgIH1cbiAgfVxuXG4gIHNob3dMZXZlbENvbXBsZXRlKG9wdHM6IHtcbiAgICBsZXZlbE5hbWU6IHN0cmluZztcbiAgICBzdGFyczogbnVtYmVyO1xuICAgIHNjb3JlOiBudW1iZXI7XG4gICAgYmVhdFJpdmFsOiBib29sZWFuO1xuICAgIGRpc2NvdmVyaWVzRm91bmQ6IG51bWJlcjtcbiAgICBkaXNjb3Zlcmllc1RvdGFsOiBudW1iZXI7XG4gICAgaXNMYXN0TGV2ZWw6IGJvb2xlYW47XG4gIH0pOiB2b2lkIHtcbiAgICB0aGlzLmNvbXBsZXRlSGVhZGluZy50ZXh0Q29udGVudCA9IGAke29wdHMubGV2ZWxOYW1lfSBDbGVhcmVkIWA7XG4gICAgbGV0IHN0YXJzSHRtbCA9ICcnO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBzdGFyc0h0bWwgKz0gaSA8IG9wdHMuc3RhcnMgPyAnPHNwYW4+XHUyQjUwPC9zcGFuPicgOiAnPHNwYW4gY2xhc3M9XCJzdGFyLWRpbVwiPlx1MkI1MDwvc3Bhbj4nO1xuICAgIH1cbiAgICB0aGlzLmNvbXBsZXRlU3RhcnMuaW5uZXJIVE1MID0gc3RhcnNIdG1sO1xuICAgIHRoaXMuY29tcGxldGVTdW1tYXJ5LnRleHRDb250ZW50ID0gb3B0cy5iZWF0Uml2YWxcbiAgICAgID8gYFRoZSBkZWxpdmVyeSBjYXJ0IGJlYXQgdGhlIHJpdmFsIGNvdXJpZXIgYWNyb3NzICR7b3B0cy5sZXZlbE5hbWV9IWBcbiAgICAgIDogYFlvdXIgZGVsaXZlcnkgY2FydCBjcm9zc2VkICR7b3B0cy5sZXZlbE5hbWV9IHNhZmVseSEgQmVhdCB0aGUgcml2YWwgbmV4dCB0aW1lIGZvciBhIGJvbnVzIHN0YXIhYDtcbiAgICB0aGlzLnN0YXRTY29yZS50ZXh0Q29udGVudCA9IGBTY29yZTogJHtvcHRzLnNjb3JlfWA7XG4gICAgdGhpcy5zdGF0Uml2YWwudGV4dENvbnRlbnQgPSBvcHRzLmJlYXRSaXZhbCA/ICdSaXZhbDogQmVhdCEnIDogJ1JpdmFsOiBBaGVhZCc7XG4gICAgdGhpcy5zdGF0RGlzY292ZXJpZXMudGV4dENvbnRlbnQgPSBgRGlzY292ZXJpZXM6ICR7b3B0cy5kaXNjb3Zlcmllc0ZvdW5kfS8ke29wdHMuZGlzY292ZXJpZXNUb3RhbH1gO1xuXG4gICAgY29uc3QgbmV4dEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1sZXZlbCcpO1xuICAgIGlmIChuZXh0QnRuKSB7XG4gICAgICBuZXh0QnRuLnRleHRDb250ZW50ID0gb3B0cy5pc0xhc3RMZXZlbCA/ICdGaW5pc2ggVmFsbGV5JyA6ICdOZXh0IFJpdmVyJztcbiAgICB9XG4gICAgdGhpcy5zZXRTY3JlZW4oJ2xldmVsX2NvbXBsZXRlJyk7XG4gIH1cblxuICBzaG93R2FtZU92ZXIocmVhc29uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmdhbWVvdmVyUmVhc29uLnRleHRDb250ZW50ID0gcmVhc29uO1xuICAgIHRoaXMuc2V0U2NyZWVuKCdnYW1lb3ZlcicpO1xuICB9XG5cbiAgc2hvd1ZpY3RvcnkodG90YWxTY29yZTogbnVtYmVyLCB0b3RhbFN0YXJzOiBudW1iZXIsIG1heFN0YXJzOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnZpY3RvcnlTdW1tYXJ5LnRleHRDb250ZW50ID0gJ0V2ZXJ5IHJpdmVyIGJyaWRnZSBpbiB0aGUgc3VubGl0IGNvdW50cnlzaWRlIGlzIHJlcGFpcmVkIGFuZCBnbG93aW5nISc7XG4gICAgdGhpcy52aWN0b3J5U2NvcmUudGV4dENvbnRlbnQgPSBgVG90YWwgU2NvcmU6ICR7dG90YWxTY29yZX1gO1xuICAgIHRoaXMudmljdG9yeVN0YXJzQ291bnQudGV4dENvbnRlbnQgPSBgU3RhcnM6ICR7dG90YWxTdGFyc30vJHttYXhTdGFyc31gO1xuICAgIHRoaXMuc2V0U2NyZWVuKCd2aWN0b3J5Jyk7XG4gIH1cblxuICBzaG93VG9hc3QodGl0bGU6IHN0cmluZywgYm9keTogc3RyaW5nLCBraW5kOiAnc3VjY2VzcycgfCAnbWlzbWF0Y2gnIHwgJ2luZm8nLCBkdXJhdGlvbk1zID0gMjgwMCk6IHZvaWQge1xuICAgIHRoaXMudG9hc3RUaXRsZS50ZXh0Q29udGVudCA9IHRpdGxlO1xuICAgIHRoaXMudG9hc3RCb2R5LnRleHRDb250ZW50ID0gYm9keTtcbiAgICB0aGlzLnRvYXN0RWwuY2xhc3NMaXN0LnJlbW92ZSgnc3VjY2VzcycsICdtaXNtYXRjaCcpO1xuICAgIGlmIChraW5kICE9PSAnaW5mbycpIHtcbiAgICAgIHRoaXMudG9hc3RFbC5jbGFzc0xpc3QuYWRkKGtpbmQpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0RWwuY2xhc3NMaXN0LmFkZCgnc2hvdycpO1xuXG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZXIpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLmhpZGVUb2FzdCgpO1xuICAgIH0sIGR1cmF0aW9uTXMpO1xuICB9XG5cbiAgaGlkZVRvYXN0KCk6IHZvaWQge1xuICAgIHRoaXMudG9hc3RFbC5jbGFzc0xpc3QucmVtb3ZlKCdzaG93Jyk7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZXIpO1xuICAgICAgdGhpcy50b2FzdFRpbWVyID0gbnVsbDtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQge1xuICBMRVZFTFMsXG4gIFNPVU5EUyxcbiAgVFJBWV9DRU5URVJfWSxcbiAgVFJBWV9UT1BfWSxcbiAgV09SRF9CQU5LLFxuICBXT1JMRF9IRUlHSFQsXG4gIFdPUkxEX1dJRFRILFxufSBmcm9tICcuLi9kYXRhL3Bob25pY3MnO1xuaW1wb3J0IHsgZ2VuZXJhdGVQbGFua1RleHR1cmVzLCBnZW5lcmF0ZVdvcmRJY29uVGV4dHVyZXMgfSBmcm9tICcuLi9hcnQvd29yZEljb25zJztcbmltcG9ydCB7IFNvdW5kU3lzdGVtIH0gZnJvbSAnLi4vYXVkaW8vc291bmRTeXN0ZW0nO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4uL3VpL2h1ZENvbnRyb2xsZXInO1xuaW1wb3J0IHtcbiAgQnJpZGdlR2FwRGVmLFxuICBEaXNjb3ZlcnlEZWYsXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBMZXZlbENvbmZpZyxcbiAgU2F2ZURhdGEsXG4gIFNjcmVlblN0YXRlLFxuICBTb3VuZENvZGUsXG4gIFdheXBvaW50LFxuICBXb3JkUHJvbXB0LFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBHYXBSdW50aW1lIHtcbiAgZGVmOiBCcmlkZ2VHYXBEZWY7XG4gIHdvcmQ6IFdvcmRQcm9tcHQ7XG4gIGZpeGVkOiBib29sZWFuO1xuICBwbGFjZWRTb3VuZDogU291bmRDb2RlIHwgbnVsbDtcbiAgaGl0Wm9uZTogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG4gIGFidXRtZW50R2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHNuYXBSaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBwbGFjZWRTcHJpdGU/OiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBzaWduQ29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBzaWduV29yZFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBzaWduQmFkZ2VCZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBjYXJ0RGlzdDogbnVtYmVyOyAvLyBkaXN0YW5jZSBhbG9uZyBjYXJ0UGF0aCB3aGVyZSB0aGlzIGdhcCBzaXRzXG59XG5cbmludGVyZmFjZSBQbGFua1RpbGVSdW50aW1lIHtcbiAgaWQ6IHN0cmluZztcbiAgc291bmQ6IFNvdW5kQ29kZTtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHNlbGVjdFJpbmc6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIGJhc2VYOiBudW1iZXI7XG4gIGJhc2VZOiBudW1iZXI7XG4gIGJvYlBoYXNlOiBudW1iZXI7XG4gIGRyYWdnaW5nOiBib29sZWFuO1xuICBwbGFjZWQ6IGJvb2xlYW47XG4gIHJldHVybmluZzogYm9vbGVhbjtcbn1cblxuaW50ZXJmYWNlIERpc2NvdmVyeVJ1bnRpbWUge1xuICBkZWY6IERpc2NvdmVyeURlZjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGdsb3c6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIGNvbGxlY3RlZDogYm9vbGVhbjtcbn1cblxuaW50ZXJmYWNlIFBhdGhTYW1wbGVyIHtcbiAgcG9pbnRzOiBXYXlwb2ludFtdO1xuICBjdW1EaXN0OiBudW1iZXJbXTtcbiAgdG90YWxMZW5ndGg6IG51bWJlcjtcbn1cblxuZnVuY3Rpb24gYnVpbGRQYXRoU2FtcGxlcihwb2ludHM6IFdheXBvaW50W10pOiBQYXRoU2FtcGxlciB7XG4gIGNvbnN0IGN1bURpc3Q6IG51bWJlcltdID0gWzBdO1xuICBsZXQgdG90YWwgPSAwO1xuICBmb3IgKGxldCBpID0gMTsgaSA8IHBvaW50cy5sZW5ndGg7IGkrKykge1xuICAgIGNvbnN0IGR4ID0gcG9pbnRzW2ldLnggLSBwb2ludHNbaSAtIDFdLng7XG4gICAgY29uc3QgZHkgPSBwb2ludHNbaV0ueSAtIHBvaW50c1tpIC0gMV0ueTtcbiAgICB0b3RhbCArPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgY3VtRGlzdC5wdXNoKHRvdGFsKTtcbiAgfVxuICByZXR1cm4geyBwb2ludHMsIGN1bURpc3QsIHRvdGFsTGVuZ3RoOiBNYXRoLm1heCgxLCB0b3RhbCkgfTtcbn1cblxuZnVuY3Rpb24gc2FtcGxlUGF0aChzYW1wbGVyOiBQYXRoU2FtcGxlciwgZGlzdDogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgYW5nbGU6IG51bWJlciB9IHtcbiAgY29uc3QgY2xhbXBlZCA9IFBoYXNlci5NYXRoLkNsYW1wKGRpc3QsIDAsIHNhbXBsZXIudG90YWxMZW5ndGgpO1xuICBmb3IgKGxldCBpID0gMTsgaSA8IHNhbXBsZXIucG9pbnRzLmxlbmd0aDsgaSsrKSB7XG4gICAgaWYgKGNsYW1wZWQgPD0gc2FtcGxlci5jdW1EaXN0W2ldIHx8IGkgPT09IHNhbXBsZXIucG9pbnRzLmxlbmd0aCAtIDEpIHtcbiAgICAgIGNvbnN0IHNlZ1N0YXJ0ID0gc2FtcGxlci5jdW1EaXN0W2kgLSAxXTtcbiAgICAgIGNvbnN0IHNlZ0xlbiA9IE1hdGgubWF4KDAuMDAwMSwgc2FtcGxlci5jdW1EaXN0W2ldIC0gc2VnU3RhcnQpO1xuICAgICAgY29uc3QgdCA9IFBoYXNlci5NYXRoLkNsYW1wKChjbGFtcGVkIC0gc2VnU3RhcnQpIC8gc2VnTGVuLCAwLCAxKTtcbiAgICAgIGNvbnN0IHAwID0gc2FtcGxlci5wb2ludHNbaSAtIDFdO1xuICAgICAgY29uc3QgcDEgPSBzYW1wbGVyLnBvaW50c1tpXTtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHg6IFBoYXNlci5NYXRoLkxpbmVhcihwMC54LCBwMS54LCB0KSxcbiAgICAgICAgeTogUGhhc2VyLk1hdGguTGluZWFyKHAwLnksIHAxLnksIHQpLFxuICAgICAgICBhbmdsZTogTWF0aC5hdGFuMihwMS55IC0gcDAueSwgcDEueCAtIHAwLngpLFxuICAgICAgfTtcbiAgICB9XG4gIH1cbiAgY29uc3QgbGFzdCA9IHNhbXBsZXIucG9pbnRzW3NhbXBsZXIucG9pbnRzLmxlbmd0aCAtIDFdO1xuICByZXR1cm4geyB4OiBsYXN0LngsIHk6IGxhc3QueSwgYW5nbGU6IDAgfTtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc291bmRTeXMhOiBTb3VuZFN5c3RlbTtcbiAgcHJpdmF0ZSBodWQhOiBIdWRDb250cm9sbGVyO1xuICBwcml2YXRlIHNhdmVEYXRhOiBTYXZlRGF0YSA9IHsgYmVzdFNjb3JlOiAwLCBzdGFyc0J5TGV2ZWw6IExFVkVMUy5tYXAoKCkgPT4gMCksIHVubG9ja2VkTGV2ZWw6IDAgfTtcbiAgcHJpdmF0ZSBvblNhdmVDYWxsYmFjaz86IChkYXRhOiBTYXZlRGF0YSkgPT4gdm9pZDtcblxuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwcml2YXRlIGxldmVsSW5kZXggPSAwO1xuICBwcml2YXRlIGxldmVsITogTGV2ZWxDb25maWc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgbGl2ZXMgPSAzO1xuICBwcml2YXRlIG1pc3Rha2VzID0gMDtcbiAgcHJpdmF0ZSBzdGFyc0Vhcm5lZCA9IDA7XG4gIHByaXZhdGUgZWxhcHNlZFRpbWUgPSAwO1xuXG4gIC8vIFdvcmxkIGxheWVyc1xuICBwcml2YXRlIG1lYWRvd1RpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSB0ZXJyYWluTGF5ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHJpcHBsZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBlbnRpdHlMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgcGxhbmtMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZnhMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG5cbiAgLy8gRW50aXRpZXNcbiAgcHJpdmF0ZSBnYXBzOiBHYXBSdW50aW1lW10gPSBbXTtcbiAgcHJpdmF0ZSBwbGFua3M6IFBsYW5rVGlsZVJ1bnRpbWVbXSA9IFtdO1xuICBwcml2YXRlIGRpc2NvdmVyaWVzOiBEaXNjb3ZlcnlSdW50aW1lW10gPSBbXTtcbiAgcHJpdmF0ZSBzZWxlY3RlZFBsYW5rOiBQbGFua1RpbGVSdW50aW1lIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSBjYXJ0U3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHJpdmFsU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGNhcnBlbnRlclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcblxuICBwcml2YXRlIGNhcnRTYW1wbGVyITogUGF0aFNhbXBsZXI7XG4gIHByaXZhdGUgcml2YWxTYW1wbGVyITogUGF0aFNhbXBsZXI7XG4gIHByaXZhdGUgY2FydERpc3QgPSAwO1xuICBwcml2YXRlIHJpdmFsRGlzdCA9IDA7XG4gIHByaXZhdGUgY2FydEJ1bXBDb29sZG93biA9IDA7XG4gIHByaXZhdGUgcml2YWxGaW5pc2hlZCA9IGZhbHNlO1xuICBwcml2YXRlIGNhcnRGaW5pc2hlZCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0dhbWVTY2VuZScgfSk7XG4gIH1cblxuICBjb25maWd1cmUob3B0czoge1xuICAgIHNvdW5kU3lzOiBTb3VuZFN5c3RlbTtcbiAgICBodWQ6IEh1ZENvbnRyb2xsZXI7XG4gICAgc2F2ZURhdGE6IFNhdmVEYXRhO1xuICAgIG9uU2F2ZTogKGRhdGE6IFNhdmVEYXRhKSA9PiB2b2lkO1xuICB9KTogdm9pZCB7XG4gICAgdGhpcy5zb3VuZFN5cyA9IG9wdHMuc291bmRTeXM7XG4gICAgdGhpcy5odWQgPSBvcHRzLmh1ZDtcbiAgICB0aGlzLnNhdmVEYXRhID0gb3B0cy5zYXZlRGF0YTtcbiAgICB0aGlzLm9uU2F2ZUNhbGxiYWNrID0gb3B0cy5vblNhdmU7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWVhZG93X2dyYXNzJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9tZWFkb3dfZ3Jhc3MucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkZWxpdmVyeV9jYXJ0JywgJ2Fzc2V0cy9zcHJpdGVzL2RlbGl2ZXJ5X2NhcnQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdyaXZhbF9jb3VyaWVyJywgJ2Fzc2V0cy9zcHJpdGVzL3JpdmFsX2NvdXJpZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYXJwZW50ZXInLCAnYXNzZXRzL3Nwcml0ZXMvY2FycGVudGVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndHJlZV9jYW5vcHknLCAnYXNzZXRzL3Nwcml0ZXMvdHJlZV9jYW5vcHkucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkaXNjb3ZlcnlfdG9rZW4nLCAnYXNzZXRzL3Nwcml0ZXMvZGlzY292ZXJ5X3Rva2VuLnBuZycpO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIGdlbmVyYXRlUGxhbmtUZXh0dXJlcyh0aGlzKTtcbiAgICBnZW5lcmF0ZVdvcmRJY29uVGV4dHVyZXModGhpcyk7XG5cbiAgICAvLyBPdmVyc2l6ZWQgbWVhZG93IGJhY2tncm91bmQgc28gYW55IHZpZXdwb3J0IGFzcGVjdCByYXRpbyBzZWVzIGx1c2ggc3VubGl0IGdyYXNzLCBuZXZlciBibGFjayBiYXJzXG4gICAgdGhpcy5tZWFkb3dUaWxlID0gdGhpcy5hZGQudGlsZVNwcml0ZShXT1JMRF9XSURUSCAvIDIsIFdPUkxEX0hFSUdIVCAvIDIsIDI2MDAsIDE4MDAsICdtZWFkb3dfZ3Jhc3MnKTtcbiAgICB0aGlzLm1lYWRvd1RpbGUuc2V0VGlsZVNjYWxlKDAuNDUsIDAuNDUpO1xuICAgIHRoaXMubWVhZG93VGlsZS5zZXREZXB0aCgwKTtcblxuICAgIHRoaXMudGVycmFpbkxheWVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEwKTtcbiAgICB0aGlzLnJpcHBsZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTUpO1xuICAgIHRoaXMuZW50aXR5TGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjApO1xuICAgIHRoaXMucGxhbmtMYXllciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgzMCk7XG4gICAgdGhpcy5meExheWVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDQwKTtcblxuICAgIHRoaXMuc2V0dXBLZXlib2FyZENvbnRyb2xzKCk7XG4gICAgdGhpcy5sb2FkTGV2ZWwoMCwgJ3RpdGxlJyk7XG5cbiAgICB0aGlzLmxheW91dENhbWVyYSgpO1xuICAgIHRoaXMucmVzaXplSGFuZGxlciA9ICgpID0+IHRoaXMubGF5b3V0Q2FtZXJhKCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICAgIHRoaXMucmVzaXplSGFuZGxlciA9IHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIEdsb2JhbCBwb2ludGVyIHVubG9jayBmb3IgaU9TIC8gYnJvd3NlciBhdWRpbyBhdXRvcGxheSBwb2xpY3lcbiAgICB0aGlzLmlucHV0Lm9uY2UoJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zb3VuZFN5cy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRDYW1lcmEoKTogdm9pZCB7XG4gICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzLm1haW47XG4gICAgaWYgKCFjYW0pIHJldHVybjtcbiAgICBjb25zdCB2dyA9IE1hdGgubWF4KDEsIHRoaXMuc2NhbGUud2lkdGgpO1xuICAgIGNvbnN0IHZoID0gTWF0aC5tYXgoMSwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIGNvbnN0IHpvb20gPSBNYXRoLm1pbih2dyAvIFdPUkxEX1dJRFRILCB2aCAvIFdPUkxEX0hFSUdIVCk7XG4gICAgY2FtLnNldFpvb20oem9vbSk7XG4gICAgY2FtLmNlbnRlck9uKFdPUkxEX1dJRFRIIC8gMiwgV09STERfSEVJR0hUIC8gMik7XG4gIH1cblxuICBwcml2YXRlIHNldHVwS2V5Ym9hcmRDb250cm9scygpOiB2b2lkIHtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bicsIChldjogS2V5Ym9hcmRFdmVudCkgPT4ge1xuICAgICAgaWYgKGV2LmtleSA9PT0gJ20nIHx8IGV2LmtleSA9PT0gJ00nKSB7XG4gICAgICAgIHRoaXMudG9nZ2xlTXV0ZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykge1xuICAgICAgICBpZiAoKGV2LmtleSA9PT0gJ0VudGVyJyB8fCBldi5rZXkgPT09ICcgJykgJiYgdGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChldi5rZXkgPT09ICdoJyB8fCBldi5rZXkgPT09ICdIJykge1xuICAgICAgICB0aGlzLnNwZWFrTmV4dE9wZW5Xb3JkKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IG51bSA9IHBhcnNlSW50KGV2LmtleSwgMTApO1xuICAgICAgaWYgKG51bSA+PSAxICYmIG51bSA8PSA5KSB7XG4gICAgICAgIGNvbnN0IGF2YWlsYWJsZSA9IHRoaXMucGxhbmtzLmZpbHRlcigocCkgPT4gIXAucGxhY2VkKTtcbiAgICAgICAgaWYgKGF2YWlsYWJsZVtudW0gLSAxXSkge1xuICAgICAgICAgIHRoaXMuc2VsZWN0UGxhbmsoYXZhaWxhYmxlW251bSAtIDFdKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoKGV2LmtleSA9PT0gJ0VudGVyJyB8fCBldi5rZXkgPT09ICcgJykgJiYgdGhpcy5zZWxlY3RlZFBsYW5rKSB7XG4gICAgICAgIGNvbnN0IG5leHRHYXAgPSB0aGlzLmdhcHMuZmluZCgoZykgPT4gIWcuZml4ZWQpO1xuICAgICAgICBpZiAobmV4dEdhcCkge1xuICAgICAgICAgIHRoaXMuYXR0ZW1wdFNuYXAodGhpcy5zZWxlY3RlZFBsYW5rLCBuZXh0R2FwKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgLy8gPT09PT0gUHVibGljIEFQSSBmb3IgSFVEICYgd2luZG93LmdhbWUgPT09PT1cblxuICBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5zb3VuZFN5cy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc291bmRTeXMucGxheVVpQ2xpY2soKTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxvYWRMZXZlbCgwLCAncGxheWluZycpO1xuICB9XG5cbiAgc3RhcnRMZXZlbChpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zb3VuZFN5cy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc291bmRTeXMucGxheVVpQ2xpY2soKTtcbiAgICBjb25zdCBjbGFtcGVkID0gUGhhc2VyLk1hdGguQ2xhbXAoaW5kZXgsIDAsIExFVkVMUy5sZW5ndGggLSAxKTtcbiAgICB0aGlzLmxvYWRMZXZlbChjbGFtcGVkLCAncGxheWluZycpO1xuICB9XG5cbiAgbmV4dExldmVsKCk6IHZvaWQge1xuICAgIHRoaXMuc291bmRTeXMucGxheVVpQ2xpY2soKTtcbiAgICBpZiAodGhpcy5sZXZlbEluZGV4ICsgMSA8IExFVkVMUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMubG9hZExldmVsKHRoaXMubGV2ZWxJbmRleCArIDEsICdwbGF5aW5nJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgICAgY29uc3QgdG90YWxTdGFycyA9IHRoaXMuc2F2ZURhdGEuc3RhcnNCeUxldmVsLnJlZHVjZSgoYSwgYikgPT4gYSArIGIsIDApO1xuICAgICAgdGhpcy5odWQuc2hvd1ZpY3RvcnkodGhpcy5zY29yZSwgdG90YWxTdGFycywgTEVWRUxTLmxlbmd0aCAqIDMpO1xuICAgICAgdGhpcy5zb3VuZFN5cy5wbGF5TGV2ZWxGYW5mYXJlKCk7XG4gICAgfVxuICB9XG5cbiAgcmVwbGF5TGV2ZWwoKTogdm9pZCB7XG4gICAgdGhpcy5zb3VuZFN5cy5wbGF5VWlDbGljaygpO1xuICAgIHRoaXMubG9hZExldmVsKHRoaXMubGV2ZWxJbmRleCwgJ3BsYXlpbmcnKTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogdm9pZCB7XG4gICAgdGhpcy5zb3VuZFN5cy50b2dnbGVNdXRlKCk7XG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gIH1cblxuICBzcGVha05leHRPcGVuV29yZCgpOiB2b2lkIHtcbiAgICBjb25zdCBuZXh0R2FwID0gdGhpcy5nYXBzLmZpbmQoKGcpID0+ICFnLmZpeGVkKTtcbiAgICBpZiAoIW5leHRHYXApIHJldHVybjtcbiAgICB0aGlzLnNvdW5kU3lzLnBsYXlVaUNsaWNrKCk7XG4gICAgdGhpcy5zb3VuZFN5cy5zcGVhayhuZXh0R2FwLndvcmQud29yZCk7XG4gICAgY29uc3Qgc0luZm8gPSBTT1VORFNbbmV4dEdhcC53b3JkLm9uc2V0XTtcbiAgICB0aGlzLmh1ZC5zaG93VG9hc3QoXG4gICAgICBgTGlzdGVuOiBcIiR7bmV4dEdhcC53b3JkLndvcmR9XCJgLFxuICAgICAgYFN0YXJ0cyB3aXRoICR7c0luZm8uY2F0ZWdvcnkgPT09ICdkaWdyYXBoJyA/ICcxIGZ1c2VkIGRpZ3JhcGggc291bmQnIDogJzIgdHdpbiBibGVuZCBzb3VuZHMnfSFgLFxuICAgICAgJ2luZm8nLFxuICAgICAgMjIwMFxuICAgICk7XG4gIH1cblxuICBwYXVzZVNpbSgpOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gIH1cblxuICByZXN1bWVTaW0oKTogdm9pZCB7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgfVxuXG4gIC8qKiBEZXRlcm1pbmlzdGljIHNpbXVsYXRpb24gc3RlcHBpbmcgZm9yIHBmLXBsYXl0ZXN0ICovXG4gIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwID0gMSAvIDYwO1xuICAgIGxldCByZW1haW5pbmcgPSBNYXRoLm1heCgwLCBzZWNvbmRzKTtcbiAgICB3aGlsZSAocmVtYWluaW5nID4gMC4wMDAxKSB7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKHN0ZXAsIHJlbWFpbmluZyk7XG4gICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIHJlbWFpbmluZyAtPSBkdDtcbiAgICB9XG4gIH1cblxuICAvKiogUHJvZ3JhbW1hdGljIHRpbGUgcGxhY2VtZW50IGhlbHBlciBmb3IgZGV0ZXJtaW5pc3RpYyB0ZXN0aW5nICovXG4gIHBsYWNlVGlsZUJ5U291bmQoZ2FwSW5kZXg6IG51bWJlciwgc291bmQ6IFNvdW5kQ29kZSk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgZ2FwID0gdGhpcy5nYXBzW2dhcEluZGV4XTtcbiAgICBpZiAoIWdhcCB8fCBnYXAuZml4ZWQpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBwbGFuayA9IHRoaXMucGxhbmtzLmZpbmQoKHApID0+ICFwLnBsYWNlZCAmJiBwLnNvdW5kID09PSBzb3VuZCk7XG4gICAgaWYgKCFwbGFuaykgcmV0dXJuIGZhbHNlO1xuICAgIHJldHVybiB0aGlzLmF0dGVtcHRTbmFwKHBsYW5rLCBnYXApO1xuICB9XG5cbiAgY29sbGVjdERpc2NvdmVyeUJ5SW5kZXgoaW5kZXg6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGRpc2MgPSB0aGlzLmRpc2NvdmVyaWVzW2luZGV4XTtcbiAgICBpZiAoIWRpc2MgfHwgZGlzYy5jb2xsZWN0ZWQpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLmNvbGxlY3REaXNjb3ZlcnkoZGlzYyk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBnZXRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCB0b3RhbFN0YXJzID0gdGhpcy5zYXZlRGF0YS5zdGFyc0J5TGV2ZWwucmVkdWNlKChhLCBiKSA9PiBhICsgYiwgMCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBsZXZlbEluZGV4OiB0aGlzLmxldmVsSW5kZXgsXG4gICAgICBsZXZlbE5hbWU6IHRoaXMubGV2ZWwgPyB0aGlzLmxldmVsLm5hbWUgOiAnJyxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICBzdGFyc0Vhcm5lZDogdGhpcy5zdGFyc0Vhcm5lZCxcbiAgICAgIHRvdGFsU3RhcnMsXG4gICAgICBnYXBzRml4ZWQ6IHRoaXMuZ2Fwcy5maWx0ZXIoKGcpID0+IGcuZml4ZWQpLmxlbmd0aCxcbiAgICAgIGdhcHNUb3RhbDogdGhpcy5nYXBzLmxlbmd0aCxcbiAgICAgIGRpc2NvdmVyaWVzRm91bmQ6IHRoaXMuZGlzY292ZXJpZXMuZmlsdGVyKChkKSA9PiBkLmNvbGxlY3RlZCkubGVuZ3RoLFxuICAgICAgZGlzY292ZXJpZXNUb3RhbDogdGhpcy5kaXNjb3Zlcmllcy5sZW5ndGgsXG4gICAgICBtaXN0YWtlczogdGhpcy5taXN0YWtlcyxcbiAgICAgIG11dGVkOiB0aGlzLnNvdW5kU3lzID8gdGhpcy5zb3VuZFN5cy5pc011dGVkKCkgOiBmYWxzZSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBNYXRoLnJvdW5kKHRoaXMuY2FydFNwcml0ZSA/IHRoaXMuY2FydFNwcml0ZS54IDogMCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5jYXJ0U3ByaXRlID8gdGhpcy5jYXJ0U3ByaXRlLnkgOiAwKSxcbiAgICAgICAgY2FydFByb2dyZXNzOiB0aGlzLmNhcnRTYW1wbGVyID8gTnVtYmVyKCh0aGlzLmNhcnREaXN0IC8gdGhpcy5jYXJ0U2FtcGxlci50b3RhbExlbmd0aCkudG9GaXhlZCgzKSkgOiAwLFxuICAgICAgICByaXZhbFByb2dyZXNzOiB0aGlzLnJpdmFsU2FtcGxlciA/IE51bWJlcigodGhpcy5yaXZhbERpc3QgLyB0aGlzLnJpdmFsU2FtcGxlci50b3RhbExlbmd0aCkudG9GaXhlZCgzKSkgOiAwLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgLy8gPT09PT0gTGV2ZWwgQ29uc3RydWN0aW9uID09PT09XG5cbiAgcHJpdmF0ZSBjbGVhckxldmVsT2JqZWN0cygpOiB2b2lkIHtcbiAgICB0aGlzLnRlcnJhaW5MYXllci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgdGhpcy5lbnRpdHlMYXllci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgdGhpcy5wbGFua0xheWVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICB0aGlzLmZ4TGF5ZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnBsYW5rcykge1xuICAgICAgcC5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgcC5zZWxlY3RSaW5nLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5yaXBwbGVHZnguY2xlYXIoKTtcbiAgICB0aGlzLmdhcHMgPSBbXTtcbiAgICB0aGlzLnBsYW5rcyA9IFtdO1xuICAgIHRoaXMuZGlzY292ZXJpZXMgPSBbXTtcbiAgICB0aGlzLnNlbGVjdGVkUGxhbmsgPSBudWxsO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkTGV2ZWwoaW5kZXg6IG51bWJlciwgdGFyZ2V0U2NyZWVuOiBTY3JlZW5TdGF0ZSk6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJMZXZlbE9iamVjdHMoKTtcbiAgICB0aGlzLmxldmVsSW5kZXggPSBpbmRleDtcbiAgICB0aGlzLmxldmVsID0gTEVWRUxTW2luZGV4XTtcbiAgICB0aGlzLnNjcmVlbiA9IHRhcmdldFNjcmVlbjtcbiAgICB0aGlzLmxpdmVzID0gMztcbiAgICB0aGlzLm1pc3Rha2VzID0gMDtcbiAgICB0aGlzLnN0YXJzRWFybmVkID0gMDtcbiAgICB0aGlzLmNhcnREaXN0ID0gMDtcbiAgICB0aGlzLnJpdmFsRGlzdCA9IDA7XG4gICAgdGhpcy5jYXJ0QnVtcENvb2xkb3duID0gMDtcbiAgICB0aGlzLnJpdmFsRmluaXNoZWQgPSBmYWxzZTtcbiAgICB0aGlzLmNhcnRGaW5pc2hlZCA9IGZhbHNlO1xuXG4gICAgdGhpcy5jYXJ0U2FtcGxlciA9IGJ1aWxkUGF0aFNhbXBsZXIodGhpcy5sZXZlbC5jYXJ0UGF0aCk7XG4gICAgdGhpcy5yaXZhbFNhbXBsZXIgPSBidWlsZFBhdGhTYW1wbGVyKHRoaXMubGV2ZWwucml2YWxQYXRoKTtcblxuICAgIHRoaXMuZHJhd1RlcnJhaW5BbmRSaXZlcnMoKTtcbiAgICB0aGlzLmJ1aWxkQnJpZGdlR2FwcygpO1xuICAgIHRoaXMuYnVpbGREaXNjb3ZlcmllcygpO1xuICAgIHRoaXMuYnVpbGRUcmVlcygpO1xuICAgIHRoaXMuYnVpbGRBY3RvcnMoKTtcbiAgICB0aGlzLmJ1aWxkRmxvYXRpbmdQbGFua3MoKTtcblxuICAgIHRoaXMuaHVkLnNldFNjcmVlbih0aGlzLnNjcmVlbik7XG4gICAgdGhpcy5zeW5jSHVkKCk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KFxuICAgICAgICBgUml2ZXIgJHt0aGlzLmxldmVsLmlkfTogJHt0aGlzLmxldmVsLm5hbWV9YCxcbiAgICAgICAgdGhpcy5sZXZlbC5zdWJ0aXRsZSxcbiAgICAgICAgJ2luZm8nLFxuICAgICAgICAyNjAwXG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RlcnJhaW5BbmRSaXZlcnMoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy50ZXJyYWluTGF5ZXIuYWRkKGcpO1xuXG4gICAgLy8gMS4gRHJhdyBSaXZhbCBDb3VyaWVyIHVwcGVyIHRyYWlsIChvY2hyZS1zYW5kIGV4cHJlc3MgbGFuZSlcbiAgICB0aGlzLnN0cm9rZVBhdGgoZywgdGhpcy5sZXZlbC5yaXZhbFBhdGgsIDM0LCAweDhmNjYzOSwgMC45KTtcbiAgICB0aGlzLnN0cm9rZVBhdGgoZywgdGhpcy5sZXZlbC5yaXZhbFBhdGgsIDI0LCAweGU4Yzc5MCwgMSk7XG5cbiAgICAvLyAyLiBEcmF3IERlbGl2ZXJ5IENhcnQgbWFpbiBjb3VudHJ5c2lkZSByb2FkXG4gICAgdGhpcy5zdHJva2VQYXRoKGcsIHRoaXMubGV2ZWwuY2FydFBhdGgsIDU0LCAweDdkNTcyZSwgMC45NSk7XG4gICAgdGhpcy5zdHJva2VQYXRoKGcsIHRoaXMubGV2ZWwuY2FydFBhdGgsIDQyLCAweGU2YzM4NywgMSk7XG4gICAgLy8gU3VidGxlIHJvYWQgY2VudGVyIGRhc2hcbiAgICBnLmxpbmVTdHlsZSgyLjUsIDB4Yzc5ZDVmLCAwLjcpO1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDwgdGhpcy5sZXZlbC5jYXJ0UGF0aC5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgYSA9IHRoaXMubGV2ZWwuY2FydFBhdGhbaSAtIDFdO1xuICAgICAgY29uc3QgYiA9IHRoaXMubGV2ZWwuY2FydFBhdGhbaV07XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oYS54LCBhLnkpO1xuICAgICAgZy5saW5lVG8oYi54LCBiLnkpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gMy4gRHJhdyBzY2VuaWMgY3VydmluZyByaXZlcnMgT04gVE9QIG9mIHJvYWRzIChjcmVhdGluZyBuYXR1cmFsIGJyb2tlbiByaXZlciBjcm9zc2luZ3MhKVxuICAgIGZvciAoY29uc3Qgcml2ZXIgb2YgdGhpcy5sZXZlbC5yaXZlcnMpIHtcbiAgICAgIGNvbnN0IGN1cnZlID0gbmV3IFBoYXNlci5DdXJ2ZXMuU3BsaW5lKHJpdmVyLnBvaW50cy5tYXAoKHApID0+IG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKHAueCwgcC55KSkpO1xuICAgICAgY29uc3Qgc2FtcGxlZCA9IGN1cnZlLmdldFBvaW50cygzNik7XG4gICAgICAvLyBXYXJtIHNhbmR5IGJhbmtcbiAgICAgIHRoaXMuc3Ryb2tlUGF0aChnLCBzYW1wbGVkLCByaXZlci53aWR0aCArIDI0LCAweGQ4YmU4MiwgMSk7XG4gICAgICAvLyBEZWVwIGJhbmsgZWRnZVxuICAgICAgdGhpcy5zdHJva2VQYXRoKGcsIHNhbXBsZWQsIHJpdmVyLndpZHRoICsgNiwgMHgyMjc5YTgsIDEpO1xuICAgICAgLy8gU3BhcmtsaW5nIGNlcnVsZWFuIHdhdGVyXG4gICAgICB0aGlzLnN0cm9rZVBhdGgoZywgc2FtcGxlZCwgcml2ZXIud2lkdGgsIDB4MzhhZWUwLCAxKTtcbiAgICAgIC8vIFN1bmxpdCBjZW50ZXIgc2hpbW1lclxuICAgICAgdGhpcy5zdHJva2VQYXRoKGcsIHNhbXBsZWQsIE1hdGgubWF4KDE2LCByaXZlci53aWR0aCAtIDI4KSwgMHg2MmNiZjUsIDAuNjUpO1xuICAgIH1cblxuICAgIC8vIDQuIERyYXcgc21hbGwgaW50YWN0IHRpbWJlciBmb290YnJpZGdlcyBhbG9uZyB0aGUgUml2YWwgQ291cmllcidzIHVwcGVyIHRyYWlsIHNvIHRoZSByaXZhbCByYWNlcyBjbGVhbmx5IVxuICAgIGZvciAoY29uc3Qgcml2ZXIgb2YgdGhpcy5sZXZlbC5yaXZlcnMpIHtcbiAgICAgIGNvbnN0IHRvcFggPSByaXZlci5wb2ludHNbMF0ueDtcbiAgICAgIGNvbnN0IHJpdmFsWSA9IHRoaXMubGV2ZWwucml2YWxQYXRoWzFdPy55ID8/IDEzMjtcbiAgICAgIGcuZmlsbFN0eWxlKDB4YTg2OTMyLCAxKTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KHRvcFggLSA0NCwgcml2YWxZIC0gMTcsIDg4LCAzNCwgNik7XG4gICAgICBnLmxpbmVTdHlsZSgzLCAweDVjMzQxNiwgMSk7XG4gICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHRvcFggLSA0NCwgcml2YWxZIC0gMTcsIDg4LCAzNCwgNik7XG4gICAgICAvLyBQbGFuayBzbGF0c1xuICAgICAgZy5saW5lU3R5bGUoMiwgMHg2YjNlMWIsIDAuNyk7XG4gICAgICBmb3IgKGxldCBweCA9IHRvcFggLSAzMDsgcHggPD0gdG9wWCArIDMwOyBweCArPSAxNSkge1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLm1vdmVUbyhweCwgcml2YWxZIC0gMTUpO1xuICAgICAgICBnLmxpbmVUbyhweCwgcml2YWxZICsgMTUpO1xuICAgICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA1LiBTdGFydCBWaWxsYWdlIEJhbm5lciAmIEZpbmlzaCBDaGVja2VyZWQgQXJjaFxuICAgIGNvbnN0IHN0YXJ0UHQgPSB0aGlzLmxldmVsLmNhcnRQYXRoWzBdO1xuICAgIGNvbnN0IGVuZFB0ID0gdGhpcy5sZXZlbC5jYXJ0UGF0aFt0aGlzLmxldmVsLmNhcnRQYXRoLmxlbmd0aCAtIDFdO1xuXG4gICAgLy8gU3RhcnQgd29vZGVuIHNpZ25wb3N0c1xuICAgIGcuZmlsbFN0eWxlKDB4N2M0YTIxLCAxKTtcbiAgICBnLmZpbGxDaXJjbGUoc3RhcnRQdC54IC0gMTYsIHN0YXJ0UHQueSAtIDMwLCA4KTtcbiAgICBnLmZpbGxDaXJjbGUoc3RhcnRQdC54IC0gMTYsIHN0YXJ0UHQueSArIDMwLCA4KTtcblxuICAgIC8vIEZpbmlzaCBDaGVja2VyZWQgU3RyaXBcbiAgICBjb25zdCBmeCA9IGVuZFB0LnggLSAxMDtcbiAgICBjb25zdCBmeSA9IGVuZFB0Lnk7XG4gICAgZm9yIChsZXQgcm93ID0gMDsgcm93IDwgNDsgcm93KyspIHtcbiAgICAgIGZvciAobGV0IGNvbCA9IDA7IGNvbCA8IDI7IGNvbCsrKSB7XG4gICAgICAgIGcuZmlsbFN0eWxlKChyb3cgKyBjb2wpICUgMiA9PT0gMCA/IDB4ZmZmZmZmIDogMHgzYjI0MTIsIDEpO1xuICAgICAgICBnLmZpbGxSZWN0KGZ4ICsgY29sICogMTAsIGZ5IC0gMjQgKyByb3cgKiAxMiwgMTAsIDEyKTtcbiAgICAgIH1cbiAgICB9XG4gICAgY29uc3QgZmluaXNoTGFiZWwgPSB0aGlzLmFkZC50ZXh0KGVuZFB0LnggLSAxMiwgZW5kUHQueSAtIDQ0LCAnRklOSVNIJywge1xuICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgY29sb3I6ICcjZmZmOGU3JyxcbiAgICAgIHN0cm9rZTogJyM0YTJjMTcnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudGVycmFpbkxheWVyLmFkZChmaW5pc2hMYWJlbCk7XG5cbiAgICAvLyA2LiBGbG9hdGluZyBSaXZlciBQbGFuayBUcmF5IGF0IHRoZSBib3R0b20gKHk6IDU2Mi4uNzIwKVxuICAgIC8vIFRvcCB3b29kZW4gZW1iYW5rbWVudCByYWlsXG4gICAgZy5maWxsU3R5bGUoMHhkOGJlODIsIDEpO1xuICAgIGcuZmlsbFJlY3QoMCwgVFJBWV9UT1BfWSAtIDEyLCBXT1JMRF9XSURUSCwgMTYpO1xuICAgIGcuZmlsbFN0eWxlKDB4MjI3OWE4LCAxKTtcbiAgICBnLmZpbGxSZWN0KDAsIFRSQVlfVE9QX1ksIFdPUkxEX1dJRFRILCBXT1JMRF9IRUlHSFQgLSBUUkFZX1RPUF9ZKTtcbiAgICBnLmZpbGxTdHlsZSgweDM2YTdkYiwgMSk7XG4gICAgZy5maWxsUmVjdCgwLCBUUkFZX1RPUF9ZICsgNiwgV09STERfV0lEVEgsIFdPUkxEX0hFSUdIVCAtIFRSQVlfVE9QX1kgLSAxMCk7XG4gICAgZy5maWxsU3R5bGUoMHg1YWM0ZjAsIDAuNSk7XG4gICAgZy5maWxsUmVjdCgwLCBUUkFZX1RPUF9ZICsgMjYsIFdPUkxEX1dJRFRILCBXT1JMRF9IRUlHSFQgLSBUUkFZX1RPUF9ZIC0gNTIpO1xuXG4gICAgLy8gU3VidGxlIHRpbWJlciByYWlsIHNlcGFyYXRpbmcgdmFsbGV5IGZyb20gcGxhbmsgZHJpZnQgY2hhbm5lbFxuICAgIGcuZmlsbFN0eWxlKDB4OGM1NjI4LCAxKTtcbiAgICBnLmZpbGxSZWN0KDAsIFRSQVlfVE9QX1kgLSA4LCBXT1JMRF9XSURUSCwgMTApO1xuICAgIGcubGluZVN0eWxlKDIsIDB4NGEyYzE3LCAxKTtcbiAgICBnLnN0cm9rZVJlY3QoMCwgVFJBWV9UT1BfWSAtIDgsIFdPUkxEX1dJRFRILCAxMCk7XG5cbiAgICAvLyBUcmF5IGNhcHRpb24gcGxhdGVcbiAgICBjb25zdCB0cmF5VGFnID0gdGhpcy5hZGQudGV4dCgxOCwgVFJBWV9UT1BfWSArIDEwLCAnUklWRVIgUExBTksgRFJJRlQgIFx1MjE5MiAgRHJhZyBvciB0YXAgYSBwbGFuayB0byByZXBhaXIgYSBicmlkZ2UhJywge1xuICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgc3Ryb2tlOiAnIzE2NTI3MycsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgfSkuc2V0T3JpZ2luKDAsIDApO1xuICAgIHRoaXMudGVycmFpbkxheWVyLmFkZCh0cmF5VGFnKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Ryb2tlUGF0aChcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgcHRzOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+LFxuICAgIHdpZHRoOiBudW1iZXIsXG4gICAgY29sb3I6IG51bWJlcixcbiAgICBhbHBoYTogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGlmIChwdHMubGVuZ3RoIDwgMikgcmV0dXJuO1xuICAgIGcubGluZVN0eWxlKHdpZHRoLCBjb2xvciwgYWxwaGEpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8ocHRzWzBdLngsIHB0c1swXS55KTtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8IHB0cy5sZW5ndGg7IGkrKykge1xuICAgICAgZy5saW5lVG8ocHRzW2ldLngsIHB0c1tpXS55KTtcbiAgICB9XG4gICAgZy5zdHJva2VQYXRoKCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQnJpZGdlR2FwcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGRlZiBvZiB0aGlzLmxldmVsLmdhcHMpIHtcbiAgICAgIGNvbnN0IHdvcmQgPSBXT1JEX0JBTktbZGVmLndvcmRJZF07XG4gICAgICBjb25zdCBjYXJ0RGlzdCA9IHRoaXMuY2FydFNhbXBsZXIuY3VtRGlzdFtkZWYucGF0aEluZGV4XSA/PyAwO1xuXG4gICAgICAvLyBXb29kZW4gYnJpZGdlIGFidXRtZW50cyBvbiBsZWZ0ICYgcmlnaHQgYmFua3Mgb2YgdGhlIGdhcFxuICAgICAgY29uc3QgYWJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgYWJHZnguc2V0UG9zaXRpb24oZGVmLngsIGRlZi55KTtcbiAgICAgIC8vIExlZnQgJiByaWdodCBiYW5rIHRpbWJlcnNcbiAgICAgIGFiR2Z4LmZpbGxTdHlsZSgweDhhNTIyNCwgMSk7XG4gICAgICBhYkdmeC5saW5lU3R5bGUoMywgMHg0YTJjMTcsIDEpO1xuICAgICAgYWJHZnguZmlsbFJvdW5kZWRSZWN0KC02MiwgLTI4LCAxNiwgNTYsIDQpO1xuICAgICAgYWJHZnguc3Ryb2tlUm91bmRlZFJlY3QoLTYyLCAtMjgsIDE2LCA1NiwgNCk7XG4gICAgICBhYkdmeC5maWxsUm91bmRlZFJlY3QoNDYsIC0yOCwgMTYsIDU2LCA0KTtcbiAgICAgIGFiR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KDQ2LCAtMjgsIDE2LCA1NiwgNCk7XG5cbiAgICAgIC8vIERhc2hlZCBlbXB0eSBnYXAgb3V0bGluZVxuICAgICAgY29uc3QgaGludENvbG9yID0gdGhpcy5sZXZlbC5zaG93U29ja2V0SGludFxuICAgICAgICA/IHdvcmQuY2F0ZWdvcnkgPT09ICdkaWdyYXBoJ1xuICAgICAgICAgID8gMHhmZmUwNjZcbiAgICAgICAgICA6IDB4OTllNmZmXG4gICAgICAgIDogMHhmZmYzYzQ7XG4gICAgICBhYkdmeC5saW5lU3R5bGUoMywgaGludENvbG9yLCAwLjkpO1xuICAgICAgYWJHZnguc3Ryb2tlUm91bmRlZFJlY3QoLTQ0LCAtMjYsIDg4LCA1MiwgOCk7XG5cbiAgICAgIC8vIFN1YnRsZSBzaW5nbGUgdnMgdHdpbiBub3RjaCBjdWUgd2hlbiBzY2FmZm9sZGluZyBpcyBvblxuICAgICAgaWYgKHRoaXMubGV2ZWwuc2hvd1NvY2tldEhpbnQpIHtcbiAgICAgICAgaWYgKHdvcmQuY2F0ZWdvcnkgPT09ICdkaWdyYXBoJykge1xuICAgICAgICAgIC8vIFNpbmdsZSBmdXNlZCBjZW50ZXIgY2xhc3AgY3VlXG4gICAgICAgICAgYWJHZnguZmlsbFN0eWxlKDB4ZmZlMDY2LCAwLjk1KTtcbiAgICAgICAgICBhYkdmeC5maWxsUm91bmRlZFJlY3QoLTEyLCAtMzEsIDI0LCA4LCA0KTtcbiAgICAgICAgICBhYkdmeC5maWxsUm91bmRlZFJlY3QoLTEyLCAyMywgMjQsIDgsIDQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIFR3aW4gc3BsaXQgc2VhbSBjdWVcbiAgICAgICAgICBhYkdmeC5saW5lU3R5bGUoMi41LCAweDk5ZTZmZiwgMC45KTtcbiAgICAgICAgICBhYkdmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgICBhYkdmeC5tb3ZlVG8oMCwgLTI0KTtcbiAgICAgICAgICBhYkdmeC5saW5lVG8oMCwgMjQpO1xuICAgICAgICAgIGFiR2Z4LnN0cm9rZVBhdGgoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5lbnRpdHlMYXllci5hZGQoYWJHZngpO1xuXG4gICAgICAvLyBQdWxzaW5nIHNuYXAgcmluZyAoaGlnaGxpZ2h0ZWQgd2hlbiBkcmFnZ2luZyBvciBwbGFuayBzZWxlY3RlZClcbiAgICAgIGNvbnN0IHNuYXBSaW5nID0gdGhpcy5hZGQuY2lyY2xlKGRlZi54LCBkZWYueSwgNDgsIDB4ZmZlMDY2LCAwLjE2KTtcbiAgICAgIHNuYXBSaW5nLnNldFN0cm9rZVN0eWxlKDMsIDB4ZmZmNWI4LCAwLjg1KTtcbiAgICAgIHNuYXBSaW5nLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5lbnRpdHlMYXllci5hZGQoc25hcFJpbmcpO1xuXG4gICAgICAvLyBJbnRlcmFjdGl2ZSBoaXQgem9uZSBmb3IgdGFwLXRvLXBsYWNlXG4gICAgICBjb25zdCBoaXRab25lID0gdGhpcy5hZGQuem9uZShkZWYueCwgZGVmLnksIDExOCwgOTIpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIHRoaXMuZW50aXR5TGF5ZXIuYWRkKGhpdFpvbmUpO1xuXG4gICAgICAvLyBJbGx1c3RyYXRlZCBUcmF2ZWwgV29yZCBTaWducG9zdCBNZWRhbGxpb25cbiAgICAgIGNvbnN0IHNpZ25YID0gZGVmLnggKyBkZWYuc2lnbk9mZnNldFg7XG4gICAgICBjb25zdCBzaWduWSA9IGRlZi55ICsgZGVmLnNpZ25PZmZzZXRZO1xuICAgICAgY29uc3Qgc2lnbkNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcihzaWduWCwgc2lnblkpO1xuXG4gICAgICAvLyBXb29kZW4gcG9zdCBjb25uZWN0aW5nIHNpZ25wb3N0IHRvIGJyaWRnZSBiYW5rXG4gICAgICBjb25zdCBwb3N0R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIHBvc3RHZngubGluZVN0eWxlKDYsIDB4NmI0MjI2LCAxKTtcbiAgICAgIHBvc3RHZnguYmVnaW5QYXRoKCk7XG4gICAgICBwb3N0R2Z4Lm1vdmVUbygwLCAwKTtcbiAgICAgIHBvc3RHZngubGluZVRvKC1kZWYuc2lnbk9mZnNldFgsIC1kZWYuc2lnbk9mZnNldFkgKiAwLjU1KTtcbiAgICAgIHBvc3RHZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgc2lnbkNvbnRhaW5lci5hZGQocG9zdEdmeCk7XG5cbiAgICAgIC8vIFN0b3J5Ym9vayBjYXJkIHBsYXRlXG4gICAgICBjb25zdCBiYWRnZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIHRoaXMuZHJhd1NpZ25DYXJkKGJhZGdlQmcsIGZhbHNlLCB3b3JkLmNhdGVnb3J5KTtcbiAgICAgIHNpZ25Db250YWluZXIuYWRkKGJhZGdlQmcpO1xuXG4gICAgICAvLyBWZWN0b3IgaWxsdXN0cmF0aW9uIGljb25cbiAgICAgIGNvbnN0IGljb25JbWcgPSB0aGlzLmFkZC5pbWFnZSgtMzgsIDAsIHdvcmQuaWNvbktleSkuc2V0RGlzcGxheVNpemUoNTQsIDU0KTtcbiAgICAgIHNpZ25Db250YWluZXIuYWRkKGljb25JbWcpO1xuXG4gICAgICAvLyBXb3JkIHByb21wdCB0ZXh0IChlLmcuIFwiX19pcFwiIC0+IFwic2hpcFwiKVxuICAgICAgY29uc3Qgd29yZFRleHQgPSB0aGlzLmFkZC50ZXh0KDI4LCAtNCwgYF9fJHt3b3JkLnJpbWV9YCwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyNnB4JyxcbiAgICAgICAgY29sb3I6ICcjNGEyYzE3JyxcbiAgICAgIH0pLnNldE9yaWdpbigwLjUpO1xuICAgICAgc2lnbkNvbnRhaW5lci5hZGQod29yZFRleHQpO1xuXG4gICAgICAvLyBTdWJ0bGUgY2F0ZWdvcnkvdGFwLXRvLWhlYXIgc3VidGl0bGVcbiAgICAgIGNvbnN0IHN1YlRleHQgPSB0aGlzLmFkZC50ZXh0KDI4LCAxOSwgJ1x1RDgzRFx1REQwQSB0YXAgdG8gaGVhcicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjN2M1MjMwJyxcbiAgICAgIH0pLnNldE9yaWdpbigwLjUpO1xuICAgICAgc2lnbkNvbnRhaW5lci5hZGQoc3ViVGV4dCk7XG5cbiAgICAgIC8vIENsaWNrIHNpZ25wb3N0IHRvIGhlYXIgdGhlIHdvcmQgKG9yIHNuYXAgc2VsZWN0ZWQgcGxhbmsgaWYgb25lIGlzIHNlbGVjdGVkISlcbiAgICAgIGNvbnN0IHNpZ25IaXQgPSB0aGlzLmFkZC56b25lKDAsIDAsIDE1MiwgNjgpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIHNpZ25Db250YWluZXIuYWRkKHNpZ25IaXQpO1xuXG4gICAgICB0aGlzLmVudGl0eUxheWVyLmFkZChzaWduQ29udGFpbmVyKTtcblxuICAgICAgY29uc3QgZ2FwUnVudGltZTogR2FwUnVudGltZSA9IHtcbiAgICAgICAgZGVmLFxuICAgICAgICB3b3JkLFxuICAgICAgICBmaXhlZDogZmFsc2UsXG4gICAgICAgIHBsYWNlZFNvdW5kOiBudWxsLFxuICAgICAgICBoaXRab25lLFxuICAgICAgICBhYnV0bWVudEdmeDogYWJHZngsXG4gICAgICAgIHNuYXBSaW5nLFxuICAgICAgICBzaWduQ29udGFpbmVyLFxuICAgICAgICBzaWduV29yZFRleHQ6IHdvcmRUZXh0LFxuICAgICAgICBzaWduQmFkZ2VCZzogYmFkZ2VCZyxcbiAgICAgICAgY2FydERpc3QsXG4gICAgICB9O1xuXG4gICAgICBoaXRab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgZ2FwUnVudGltZS5maXhlZCkgcmV0dXJuO1xuICAgICAgICBpZiAodGhpcy5zZWxlY3RlZFBsYW5rKSB7XG4gICAgICAgICAgdGhpcy5hdHRlbXB0U25hcCh0aGlzLnNlbGVjdGVkUGxhbmssIGdhcFJ1bnRpbWUpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc291bmRTeXMucGxheVVpQ2xpY2soKTtcbiAgICAgICAgICB0aGlzLnNvdW5kU3lzLnNwZWFrKGdhcFJ1bnRpbWUud29yZC53b3JkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHNpZ25IaXQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgICBpZiAodGhpcy5zZWxlY3RlZFBsYW5rICYmICFnYXBSdW50aW1lLmZpeGVkKSB7XG4gICAgICAgICAgdGhpcy5hdHRlbXB0U25hcCh0aGlzLnNlbGVjdGVkUGxhbmssIGdhcFJ1bnRpbWUpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnNvdW5kU3lzLnBsYXlVaUNsaWNrKCk7XG4gICAgICAgIHRoaXMuc291bmRTeXMuc3BlYWsoZ2FwUnVudGltZS53b3JkLndvcmQpO1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IHNpZ25Db250YWluZXIsXG4gICAgICAgICAgc2NhbGVYOiAxLjA4LFxuICAgICAgICAgIHNjYWxlWTogMS4wOCxcbiAgICAgICAgICBkdXJhdGlvbjogMTEwLFxuICAgICAgICAgIHlveW86IHRydWUsXG4gICAgICAgIH0pO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuZ2Fwcy5wdXNoKGdhcFJ1bnRpbWUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NpZ25DYXJkKGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcywgc29sdmVkOiBib29sZWFuLCBjYXRlZ29yeTogJ2RpZ3JhcGgnIHwgJ2JsZW5kJyk6IHZvaWQge1xuICAgIGcuY2xlYXIoKTtcbiAgICAvLyBEcm9wIHNoYWRvd1xuICAgIGcuZmlsbFN0eWxlKDB4MmExODBiLCAwLjI4KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCgtNzQsIC0zMSwgMTUyLCA2OCwgMTYpO1xuICAgIC8vIENhcmQgZmlsbFxuICAgIGcuZmlsbFN0eWxlKHNvbHZlZCA/IDB4ZTRmYWU3IDogMHhmZmZhZjAsIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC03NiwgLTM0LCAxNTIsIDY4LCAxNik7XG4gICAgLy8gQm9yZGVyXG4gICAgY29uc3QgYm9yZGVyQ29sb3IgPSBzb2x2ZWQgPyAweDJmOWU0NCA6IGNhdGVnb3J5ID09PSAnZGlncmFwaCcgPyAweGQ0ODgyYSA6IDB4MmM2ZjllO1xuICAgIGcubGluZVN0eWxlKDQsIGJvcmRlckNvbG9yLCAxKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC03NiwgLTM0LCAxNTIsIDY4LCAxNik7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkRGlzY292ZXJpZXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBkZWYgb2YgdGhpcy5sZXZlbC5kaXNjb3Zlcmllcykge1xuICAgICAgY29uc3QgZ2xvdyA9IHRoaXMuYWRkLmNpcmNsZShkZWYueCwgZGVmLnksIDI4LCAweGZmZTA2NiwgMC4zMik7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZShkZWYueCwgZGVmLnksICdkaXNjb3ZlcnlfdG9rZW4nKS5zZXREaXNwbGF5U2l6ZSg0NiwgNDYpO1xuICAgICAgc3ByaXRlLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIHRoaXMuZW50aXR5TGF5ZXIuYWRkKFtnbG93LCBzcHJpdGVdKTtcblxuICAgICAgY29uc3QgZGlzYzogRGlzY292ZXJ5UnVudGltZSA9IHsgZGVmLCBzcHJpdGUsIGdsb3csIGNvbGxlY3RlZDogZmFsc2UgfTtcbiAgICAgIHNwcml0ZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IGRpc2MuY29sbGVjdGVkKSByZXR1cm47XG4gICAgICAgIHRoaXMuY29sbGVjdERpc2NvdmVyeShkaXNjKTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmRpc2NvdmVyaWVzLnB1c2goZGlzYyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjb2xsZWN0RGlzY292ZXJ5KGRpc2M6IERpc2NvdmVyeVJ1bnRpbWUpOiB2b2lkIHtcbiAgICBkaXNjLmNvbGxlY3RlZCA9IHRydWU7XG4gICAgdGhpcy5zY29yZSArPSA1MDtcbiAgICB0aGlzLnNvdW5kU3lzLnBsYXlEaXNjb3ZlcnlIYXJwKCk7XG4gICAgdGhpcy5zcGF3blNwYXJrbGVzKGRpc2MuZGVmLngsIGRpc2MuZGVmLnksIDEyLCAweGZmZTA2Nik7XG4gICAgdGhpcy5odWQuc2hvd1RvYXN0KGBIaWRkZW4gRGlzY292ZXJ5IWAsIGBGb3VuZCAke2Rpc2MuZGVmLmxhYmVsfSAoKzUwIHB0cylgLCAnc3VjY2VzcycsIDIwMDApO1xuXG4gICAgY29uc3QgYmFzZVNjYWxlID0gNDYgLyAyNTY7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGRpc2Muc3ByaXRlLFxuICAgICAgc2NhbGVYOiBiYXNlU2NhbGUgKiAxLjUsXG4gICAgICBzY2FsZVk6IGJhc2VTY2FsZSAqIDEuNSxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDMyMCxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgZGlzYy5zcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9LFxuICAgIH0pO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBkaXNjLmdsb3csXG4gICAgICBzY2FsZVg6IDEuNSxcbiAgICAgIHNjYWxlWTogMS41LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogMzIwLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICBkaXNjLmdsb3cuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9LFxuICAgIH0pO1xuICAgIHRoaXMuc3luY0h1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRyZWVzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgdCBvZiB0aGlzLmxldmVsLnRyZWVzKSB7XG4gICAgICBjb25zdCB0cmVlID0gdGhpcy5hZGQuaW1hZ2UodC54LCB0LnksICd0cmVlX2Nhbm9weScpO1xuICAgICAgdHJlZS5zZXRTY2FsZSh0LnNjYWxlKTtcbiAgICAgIHRoaXMuZW50aXR5TGF5ZXIuYWRkKHRyZWUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRBY3RvcnMoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnRDYXJ0ID0gc2FtcGxlUGF0aCh0aGlzLmNhcnRTYW1wbGVyLCAwKTtcbiAgICB0aGlzLmNhcnRTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZShzdGFydENhcnQueCwgc3RhcnRDYXJ0LnksICdkZWxpdmVyeV9jYXJ0Jyk7XG4gICAgdGhpcy5jYXJ0U3ByaXRlLnNldERpc3BsYXlTaXplKDc0LCA3NCk7XG4gICAgdGhpcy5jYXJ0U3ByaXRlLnNldFJvdGF0aW9uKHN0YXJ0Q2FydC5hbmdsZSk7XG4gICAgdGhpcy5lbnRpdHlMYXllci5hZGQodGhpcy5jYXJ0U3ByaXRlKTtcblxuICAgIGNvbnN0IHN0YXJ0Uml2YWwgPSBzYW1wbGVQYXRoKHRoaXMucml2YWxTYW1wbGVyLCAwKTtcbiAgICB0aGlzLnJpdmFsU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2Uoc3RhcnRSaXZhbC54LCBzdGFydFJpdmFsLnksICdyaXZhbF9jb3VyaWVyJyk7XG4gICAgdGhpcy5yaXZhbFNwcml0ZS5zZXREaXNwbGF5U2l6ZSg2NiwgNjYpO1xuICAgIHRoaXMucml2YWxTcHJpdGUuc2V0Um90YXRpb24oc3RhcnRSaXZhbC5hbmdsZSk7XG4gICAgdGhpcy5lbnRpdHlMYXllci5hZGQodGhpcy5yaXZhbFNwcml0ZSk7XG5cbiAgICAvLyBGcmllbmRseSBjYXJwZW50ZXIgd2FpdGluZyBuZWFyIHRoZSBmaXJzdCByaXZlciBiYW5rXG4gICAgY29uc3QgZmlyc3RHYXAgPSB0aGlzLmdhcHNbMF07XG4gICAgY29uc3QgY2FycFggPSBmaXJzdEdhcCA/IGZpcnN0R2FwLmRlZi54IC0gOTUgOiAyMjA7XG4gICAgY29uc3QgY2FycFkgPSBmaXJzdEdhcCA/IGZpcnN0R2FwLmRlZi55ICsgNjggOiA0MjA7XG4gICAgdGhpcy5jYXJwZW50ZXJTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZShjYXJwWCwgY2FycFksICdjYXJwZW50ZXInKTtcbiAgICB0aGlzLmNhcnBlbnRlclNwcml0ZS5zZXREaXNwbGF5U2l6ZSg1OCwgNTgpO1xuICAgIHRoaXMuZW50aXR5TGF5ZXIuYWRkKHRoaXMuY2FycGVudGVyU3ByaXRlKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRGbG9hdGluZ1BsYW5rcygpOiB2b2lkIHtcbiAgICAvLyBDb21iaW5lIHJlcXVpcmVkIG9uc2V0cyArIGRpc3RyYWN0b3JzLCB0aGVuIGRldGVybWluaXN0aWNhbGx5IGludGVybGVhdmUgc28gYW5zd2VycyBhcmVuJ3QgdHJpdmlhbGx5IG9yZGVyZWRcbiAgICBjb25zdCByZXF1aXJlZFNvdW5kcyA9IHRoaXMuZ2Fwcy5tYXAoKGcpID0+IGcud29yZC5vbnNldCk7XG4gICAgY29uc3QgcG9vbDogU291bmRDb2RlW10gPSBbLi4ucmVxdWlyZWRTb3VuZHMsIC4uLnRoaXMubGV2ZWwuZGlzdHJhY3RvcnNdO1xuICAgIC8vIERldGVybWluaXN0aWMgc2h1ZmZsZSBzZWVkZWQgYnkgbGV2ZWwgaWRcbiAgICBmb3IgKGxldCBpID0gcG9vbC5sZW5ndGggLSAxOyBpID4gMDsgaS0tKSB7XG4gICAgICBjb25zdCBqID0gKGkgKiA3ICsgdGhpcy5sZXZlbC5pZCAqIDMpICUgKGkgKyAxKTtcbiAgICAgIFtwb29sW2ldLCBwb29sW2pdXSA9IFtwb29sW2pdLCBwb29sW2ldXTtcbiAgICB9XG5cbiAgICBjb25zdCBzcGFjaW5nID0gTWF0aC5taW4oMTg1LCAoV09STERfV0lEVEggLSAxODApIC8gTWF0aC5tYXgoMSwgcG9vbC5sZW5ndGgpKTtcbiAgICBjb25zdCBzdGFydFggPSAoV09STERfV0lEVEggLSBzcGFjaW5nICogKHBvb2wubGVuZ3RoIC0gMSkpIC8gMjtcblxuICAgIHBvb2wuZm9yRWFjaCgoc291bmQsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgeCA9IHN0YXJ0WCArIGlkeCAqIHNwYWNpbmc7XG4gICAgICBjb25zdCB5ID0gVFJBWV9DRU5URVJfWSArIChpZHggJSAyID09PSAwID8gLTMgOiA1KTtcblxuICAgICAgY29uc3Qgc2VsZWN0UmluZyA9IHRoaXMuYWRkLnJlY3RhbmdsZSh4LCB5LCAxMjIsIDkyLCAweGZmZTA2NiwgMC4yOCkuc2V0RGVwdGgoMzEpO1xuICAgICAgc2VsZWN0UmluZy5zZXRTdHJva2VTdHlsZSg0LCAweGZmZjU5ZCwgMSk7XG4gICAgICBzZWxlY3RSaW5nLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSh4LCB5LCBgcGxhbmtfJHtzb3VuZH1gKS5zZXREaXNwbGF5U2l6ZSgxMjAsIDEyMCkuc2V0RGVwdGgoMzIpO1xuICAgICAgc3ByaXRlLnNldEludGVyYWN0aXZlKHsgZHJhZ2dhYmxlOiB0cnVlLCB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgICBjb25zdCBwbGFuazogUGxhbmtUaWxlUnVudGltZSA9IHtcbiAgICAgICAgaWQ6IGBwbGFua18ke2lkeH1fJHtzb3VuZH1gLFxuICAgICAgICBzb3VuZCxcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICBzZWxlY3RSaW5nLFxuICAgICAgICBiYXNlWDogeCxcbiAgICAgICAgYmFzZVk6IHksXG4gICAgICAgIGJvYlBoYXNlOiBpZHggKiAxLjMsXG4gICAgICAgIGRyYWdnaW5nOiBmYWxzZSxcbiAgICAgICAgcGxhY2VkOiBmYWxzZSxcbiAgICAgICAgcmV0dXJuaW5nOiBmYWxzZSxcbiAgICAgIH07XG5cbiAgICAgIGxldCBkcmFnU3RhcnRYID0gMDtcbiAgICAgIGxldCBkcmFnU3RhcnRZID0gMDtcblxuICAgICAgc3ByaXRlLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCBwbGFuay5wbGFjZWQgfHwgcGxhbmsucmV0dXJuaW5nKSByZXR1cm47XG4gICAgICAgIHRoaXMuc291bmRTeXMudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgZHJhZ1N0YXJ0WCA9IHBvaW50ZXIud29ybGRYO1xuICAgICAgICBkcmFnU3RhcnRZID0gcG9pbnRlci53b3JsZFk7XG4gICAgICAgIHRoaXMuc291bmRTeXMucGxheVdhdGVyUGxvcCh0cnVlKTtcbiAgICAgICAgdGhpcy5zZWxlY3RQbGFuayhwbGFuayk7XG4gICAgICB9KTtcblxuICAgICAgc3ByaXRlLm9uKCdkcmFnc3RhcnQnLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHBsYW5rLnBsYWNlZCB8fCBwbGFuay5yZXR1cm5pbmcpIHJldHVybjtcbiAgICAgICAgcGxhbmsuZHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgICBzZWxlY3RSaW5nLnNldERlcHRoKDM1KTtcbiAgICAgICAgc3ByaXRlLnNldERlcHRoKDM2KTtcbiAgICAgICAgc3ByaXRlLnNldERpc3BsYXlTaXplKDEzMCwgMTMwKTtcbiAgICAgICAgdGhpcy5zZXRTbmFwUmluZ3NWaXNpYmxlKHRydWUpO1xuICAgICAgfSk7XG5cbiAgICAgIHNwcml0ZS5vbignZHJhZycsIChfcG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIsIGRyYWdYOiBudW1iZXIsIGRyYWdZOiBudW1iZXIpID0+IHtcbiAgICAgICAgaWYgKCFwbGFuay5kcmFnZ2luZykgcmV0dXJuO1xuICAgICAgICBzcHJpdGUuc2V0UG9zaXRpb24oZHJhZ1gsIGRyYWdZKTtcbiAgICAgICAgc2VsZWN0UmluZy5zZXRQb3NpdGlvbihkcmFnWCwgZHJhZ1kpO1xuICAgICAgfSk7XG5cbiAgICAgIHNwcml0ZS5vbignZHJhZ2VuZCcsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgICBpZiAoIXBsYW5rLmRyYWdnaW5nKSByZXR1cm47XG4gICAgICAgIHBsYW5rLmRyYWdnaW5nID0gZmFsc2U7XG4gICAgICAgIHNlbGVjdFJpbmcuc2V0RGVwdGgoMzEpO1xuICAgICAgICBzcHJpdGUuc2V0RGVwdGgoMzIpO1xuICAgICAgICBzcHJpdGUuc2V0RGlzcGxheVNpemUoMTIwLCAxMjApO1xuXG4gICAgICAgIGNvbnN0IG1vdmVkRGlzdCA9IE1hdGguaHlwb3QocG9pbnRlci53b3JsZFggLSBkcmFnU3RhcnRYLCBwb2ludGVyLndvcmxkWSAtIGRyYWdTdGFydFkpO1xuICAgICAgICBpZiAobW92ZWREaXN0IDwgMTQpIHtcbiAgICAgICAgICBwbGFuay5iYXNlWCA9IHNwcml0ZS54O1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGNvbnN0IG5lYXJlc3QgPSB0aGlzLmZpbmROZWFyZXN0T3BlbkdhcChzcHJpdGUueCwgc3ByaXRlLnksIDEwOCk7XG4gICAgICAgIGlmIChuZWFyZXN0KSB7XG4gICAgICAgICAgdGhpcy5hdHRlbXB0U25hcChwbGFuaywgbmVhcmVzdCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5yZXR1cm5QbGFua1RvUml2ZXIocGxhbmspO1xuICAgICAgICAgIHRoaXMuY2xlYXJTZWxlY3Rpb24oKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMucGxhbmtzLnB1c2gocGxhbmspO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzZWxlY3RQbGFuayhwbGFuazogUGxhbmtUaWxlUnVudGltZSk6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJTZWxlY3Rpb24oKTtcbiAgICB0aGlzLnNlbGVjdGVkUGxhbmsgPSBwbGFuaztcbiAgICBwbGFuay5zZWxlY3RSaW5nLnNldFBvc2l0aW9uKHBsYW5rLnNwcml0ZS54LCBwbGFuay5zcHJpdGUueSk7XG4gICAgcGxhbmsuc2VsZWN0UmluZy5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMuc2V0U25hcFJpbmdzVmlzaWJsZSh0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJTZWxlY3Rpb24oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRQbGFuaykge1xuICAgICAgdGhpcy5zZWxlY3RlZFBsYW5rLnNlbGVjdFJpbmcuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLnNlbGVjdGVkUGxhbmsgPSBudWxsO1xuICAgIH1cbiAgICB0aGlzLnNldFNuYXBSaW5nc1Zpc2libGUoZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRTbmFwUmluZ3NWaXNpYmxlKHZpc2libGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGdhcCBvZiB0aGlzLmdhcHMpIHtcbiAgICAgIGdhcC5zbmFwUmluZy5zZXRWaXNpYmxlKHZpc2libGUgJiYgIWdhcC5maXhlZCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5kTmVhcmVzdE9wZW5HYXAoeDogbnVtYmVyLCB5OiBudW1iZXIsIG1heERpc3Q6IG51bWJlcik6IEdhcFJ1bnRpbWUgfCBudWxsIHtcbiAgICBsZXQgYmVzdDogR2FwUnVudGltZSB8IG51bGwgPSBudWxsO1xuICAgIGxldCBiZXN0RGlzdCA9IG1heERpc3Q7XG4gICAgZm9yIChjb25zdCBnYXAgb2YgdGhpcy5nYXBzKSB7XG4gICAgICBpZiAoZ2FwLmZpeGVkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KGdhcC5kZWYueCAtIHgsIGdhcC5kZWYueSAtIHkpO1xuICAgICAgaWYgKGQgPCBiZXN0RGlzdCkge1xuICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICAgIGJlc3QgPSBnYXA7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0O1xuICB9XG5cbiAgcHJpdmF0ZSByZXR1cm5QbGFua1RvUml2ZXIocGxhbms6IFBsYW5rVGlsZVJ1bnRpbWUpOiB2b2lkIHtcbiAgICBwbGFuay5yZXR1cm5pbmcgPSB0cnVlO1xuICAgIHRoaXMuc291bmRTeXMucGxheVdhdGVyUGxvcChmYWxzZSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHBsYW5rLnNwcml0ZSxcbiAgICAgIHg6IHBsYW5rLmJhc2VYLFxuICAgICAgeTogcGxhbmsuYmFzZVksXG4gICAgICBhbmdsZTogMCxcbiAgICAgIGR1cmF0aW9uOiAyNDAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgcGxhbmsucmV0dXJuaW5nID0gZmFsc2U7XG4gICAgICB9LFxuICAgIH0pO1xuICB9XG5cbiAgLy8gPT09PT0gUGxhY2VtZW50ICYgUGhvbmljcyBWYWxpZGF0aW9uID09PT09XG5cbiAgcHJpdmF0ZSBhdHRlbXB0U25hcChwbGFuazogUGxhbmtUaWxlUnVudGltZSwgZ2FwOiBHYXBSdW50aW1lKTogYm9vbGVhbiB7XG4gICAgaWYgKGdhcC5maXhlZCB8fCBwbGFuay5wbGFjZWQpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLmNsZWFyU2VsZWN0aW9uKCk7XG5cbiAgICBjb25zdCBleHBlY3RlZCA9IGdhcC53b3JkLm9uc2V0O1xuICAgIGNvbnN0IGV4cGVjdGVkSW5mbyA9IFNPVU5EU1tleHBlY3RlZF07XG4gICAgY29uc3QgY2hvc2VuSW5mbyA9IFNPVU5EU1twbGFuay5zb3VuZF07XG5cbiAgICBpZiAocGxhbmsuc291bmQgPT09IGV4cGVjdGVkKSB7XG4gICAgICAvLyBDT1JSRUNUIFNOQVAhXG4gICAgICBnYXAuZml4ZWQgPSB0cnVlO1xuICAgICAgZ2FwLnBsYWNlZFNvdW5kID0gcGxhbmsuc291bmQ7XG4gICAgICBwbGFuay5wbGFjZWQgPSB0cnVlO1xuICAgICAgcGxhbmsuc3ByaXRlLmRpc2FibGVJbnRlcmFjdGl2ZSgpO1xuICAgICAgcGxhbmsuc2VsZWN0UmluZy5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgICAgLy8gU3dhcCB0byBsdW1pbm91cyBnbG93aW5nIHBsYW5rIHRleHR1cmUhXG4gICAgICBwbGFuay5zcHJpdGUuc2V0VGV4dHVyZShgcGxhbmtfJHtleHBlY3RlZH1fZ2xvd2ApO1xuXG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBwbGFuay5zcHJpdGUsXG4gICAgICAgIHg6IGdhcC5kZWYueCxcbiAgICAgICAgeTogZ2FwLmRlZi55LFxuICAgICAgICBkaXNwbGF5V2lkdGg6IDEwOCxcbiAgICAgICAgZGlzcGxheUhlaWdodDogMTA4LFxuICAgICAgICBhbmdsZTogMCxcbiAgICAgICAgZHVyYXRpb246IDE4MCxcbiAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICB9KTtcblxuICAgICAgLy8gVXBkYXRlIHNpZ25wb3N0IGNhcmQgdG8gc29sdmVkIHN0YXRlXG4gICAgICBnYXAuc2lnbldvcmRUZXh0LnNldFRleHQoZ2FwLndvcmQud29yZCk7XG4gICAgICBnYXAuc2lnbldvcmRUZXh0LnNldENvbG9yKCcjMWI2ZTMyJyk7XG4gICAgICB0aGlzLmRyYXdTaWduQ2FyZChnYXAuc2lnbkJhZGdlQmcsIHRydWUsIGdhcC53b3JkLmNhdGVnb3J5KTtcblxuICAgICAgLy8gQ2FycGVudGVyIGhvcHMgb3ZlciB0byBoYW1tZXIgaXQgaW4hXG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0aGlzLmNhcnBlbnRlclNwcml0ZSxcbiAgICAgICAgeDogZ2FwLmRlZi54IC0gNTQsXG4gICAgICAgIHk6IGdhcC5kZWYueSArIDUyLFxuICAgICAgICBkdXJhdGlvbjogMjYwLFxuICAgICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgICB0YXJnZXRzOiB0aGlzLmNhcnBlbnRlclNwcml0ZSxcbiAgICAgICAgICAgIGFuZ2xlOiAtMTgsXG4gICAgICAgICAgICBkdXJhdGlvbjogOTAsXG4gICAgICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICAgICAgcmVwZWF0OiAxLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9LFxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuc2NvcmUgKz0gMTAwO1xuICAgICAgdGhpcy5zb3VuZFN5cy5wbGF5U25hcENoaW1lKCk7XG4gICAgICB0aGlzLnNvdW5kU3lzLnNwZWFrKGdhcC53b3JkLndvcmQpO1xuICAgICAgdGhpcy5zcGF3blNwYXJrbGVzKGdhcC5kZWYueCwgZ2FwLmRlZi55LCAxNiwgZXhwZWN0ZWRJbmZvLmNhdGVnb3J5ID09PSAnZGlncmFwaCcgPyAweGZmZTA2NiA6IDB4ODBlNWZmKTtcblxuICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KFxuICAgICAgICBgQnJpZGdlIEZpeGVkOiBcIiR7Z2FwLndvcmQud29yZH1cIiFgLFxuICAgICAgICBgXCIke2V4cGVjdGVkfVwiIG1ha2VzICR7ZXhwZWN0ZWRJbmZvLnNob3J0UnVsZX0gKCR7ZXhwZWN0ZWRJbmZvLnBob25lbWVUZXh0fSlgLFxuICAgICAgICAnc3VjY2VzcycsXG4gICAgICAgIDI0MDBcbiAgICAgICk7XG5cbiAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFBIT05FTUUgTUlTTUFUQ0g6IFdvYmJsZSwgZmxhc2ggYW1iZXItcmVkLCBhbmQgZXhwbGFpbiB0aGUgc3Bva2VuIHNvdW5kIGRpZmZlcmVuY2UhXG4gICAgICB0aGlzLm1pc3Rha2VzICs9IDE7XG4gICAgICBwbGFuay5yZXR1cm5pbmcgPSB0cnVlO1xuICAgICAgcGxhbmsuc3ByaXRlLnNldFBvc2l0aW9uKGdhcC5kZWYueCwgZ2FwLmRlZi55KTtcbiAgICAgIHBsYW5rLnNwcml0ZS5zZXRUaW50KDB4ZmY4YTgwKTtcbiAgICAgIHRoaXMuc291bmRTeXMucGxheVdvYmJsZU1pc21hdGNoKCk7XG5cbiAgICAgIGxldCByZWFzb246IHN0cmluZztcbiAgICAgIGlmIChjaG9zZW5JbmZvLmNhdGVnb3J5ICE9PSBleHBlY3RlZEluZm8uY2F0ZWdvcnkpIHtcbiAgICAgICAgcmVhc29uID0gYFwiJHtjaG9zZW5JbmZvLmNvZGV9XCIgaXMgYSAke2Nob3NlbkluZm8uY2F0ZWdvcnkgPT09ICdkaWdyYXBoJyA/ICdGdXNlZCBEaWdyYXBoICgxIHNvdW5kKScgOiAnVHdpbiBCbGVuZCAoMiBzb3VuZHMpJ306ICR7Y2hvc2VuSW5mby5waG9uZW1lVGV4dH0uIFwiJHtnYXAud29yZC53b3JkfVwiIG5lZWRzIGEgJHtleHBlY3RlZEluZm8uY2F0ZWdvcnkgPT09ICdkaWdyYXBoJyA/ICdGdXNlZCBEaWdyYXBoICgxIHNvdW5kKScgOiAnVHdpbiBCbGVuZCAoMiBzb3VuZHMpJ30hYDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJlYXNvbiA9IGBcIiR7Y2hvc2VuSW5mby5jb2RlfVwiIHNvdW5kcyBsaWtlICR7Y2hvc2VuSW5mby5waG9uZW1lVGV4dH0gXHUyMDE0IGxpc3RlbiB0byBcIiR7Z2FwLndvcmQud29yZH1cIiFgO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmh1ZC5zaG93VG9hc3QoJ09vcHMhIFNvdW5kIE1pc21hdGNoJywgcmVhc29uLCAnbWlzbWF0Y2gnLCAzNDAwKTtcbiAgICAgIHRoaXMuc291bmRTeXMuc3BlYWsoYCR7Y2hvc2VuSW5mby5zcG9rZW5IaW50fT8gTm8sIGxpc3RlbjogJHtnYXAud29yZC53b3JkfWApO1xuXG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBwbGFuay5zcHJpdGUsXG4gICAgICAgIGFuZ2xlOiB7IGZyb206IC0xMiwgdG86IDEyIH0sXG4gICAgICAgIGR1cmF0aW9uOiA3NSxcbiAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgcmVwZWF0OiAzLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgICAgcGxhbmsuc3ByaXRlLmNsZWFyVGludCgpO1xuICAgICAgICAgIHRoaXMucmV0dXJuUGxhbmtUb1JpdmVyKHBsYW5rKTtcbiAgICAgICAgfSxcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3BhcmtsZXMoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvdW50OiBudW1iZXIsIHRpbnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZC5pbWFnZSh4LCB5LCAnc3BhcmtsZV9zdGFyJykuc2V0VGludCh0aW50KS5zZXRTY2FsZSgwLjcgKyBNYXRoLnJhbmRvbSgpICogMC41KTtcbiAgICAgIHRoaXMuZnhMYXllci5hZGQoc3ApO1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIGNvdW50ICsgTWF0aC5yYW5kb20oKSAqIDAuNDtcbiAgICAgIGNvbnN0IGRpc3QgPSAzNCArIE1hdGgucmFuZG9tKCkgKiA0NDtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHNwLFxuICAgICAgICB4OiB4ICsgTWF0aC5jb3MoYW5nbGUpICogZGlzdCxcbiAgICAgICAgeTogeSArIE1hdGguc2luKGFuZ2xlKSAqIGRpc3QsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBzY2FsZVg6IDAuMSxcbiAgICAgICAgc2NhbGVZOiAwLjEsXG4gICAgICAgIHJvdGF0aW9uOiBNYXRoLlBJLFxuICAgICAgICBkdXJhdGlvbjogNDIwICsgTWF0aC5yYW5kb20oKSAqIDIwMCxcbiAgICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHNwLmRlc3Ryb3koKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIC8vID09PT09IFBlci1mcmFtZSBTaW11bGF0aW9uICYgV2F0ZXIgUmlwcGxlcyA9PT09PVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgdGhpcy5lbGFwc2VkVGltZSArPSBkdDtcblxuICAgIC8vIDEuIEFuaW1hdGUgbGl2ZWx5IHdhdGVyIHJpcHBsZXMgJiBzdW5saXQgc3BhcmtsZXMgKGV2ZW4gb24gVGl0bGUgc2NyZWVuISlcbiAgICB0aGlzLmRyYXdBbmltYXRlZFdhdGVyUmlwcGxlcygpO1xuXG4gICAgLy8gMi4gUHVsc2UgaGlkZGVuIGRpc2NvdmVyeSB0b2tlbnNcbiAgICBmb3IgKGNvbnN0IGRpc2Mgb2YgdGhpcy5kaXNjb3Zlcmllcykge1xuICAgICAgaWYgKGRpc2MuY29sbGVjdGVkKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMuZWxhcHNlZFRpbWUgKiAzLjUpICogMC4xO1xuICAgICAgZGlzYy5zcHJpdGUuc2V0U2NhbGUoKDQ2IC8gMjU2KSAqIHB1bHNlKTtcbiAgICAgIGRpc2MuZ2xvdy5zZXRBbHBoYSgwLjI0ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkVGltZSAqIDMuNSkgKiAwLjE0KTtcbiAgICB9XG5cbiAgICAvLyAzLiBHZW50bHkgZHJpZnQgdW5wbGFjZWQgZmxvYXRpbmcgcGxhbmtzIGFsb25nIHRoZSBib3R0b20gcml2ZXIgY3VycmVudFxuICAgIGZvciAoY29uc3QgcGxhbmsgb2YgdGhpcy5wbGFua3MpIHtcbiAgICAgIGlmIChwbGFuay5wbGFjZWQgfHwgcGxhbmsuZHJhZ2dpbmcgfHwgcGxhbmsucmV0dXJuaW5nKSBjb250aW51ZTtcbiAgICAgIHBsYW5rLmJhc2VYICs9IHRoaXMubGV2ZWwuY3VycmVudFNwZWVkICogZHQ7XG4gICAgICBpZiAocGxhbmsuYmFzZVggPiBXT1JMRF9XSURUSCAtIDQ1KSB7XG4gICAgICAgIHBsYW5rLmJhc2VYID0gNDU7XG4gICAgICB9XG4gICAgICBjb25zdCBib2JZID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkVGltZSAqIDIuNiArIHBsYW5rLmJvYlBoYXNlKSAqIDQ7XG4gICAgICBwbGFuay5zcHJpdGUuc2V0UG9zaXRpb24ocGxhbmsuYmFzZVgsIHBsYW5rLmJhc2VZICsgYm9iWSk7XG4gICAgICBpZiAocGxhbmsuc2VsZWN0UmluZy52aXNpYmxlKSB7XG4gICAgICAgIHBsYW5rLnNlbGVjdFJpbmcuc2V0UG9zaXRpb24ocGxhbmsuYmFzZVgsIHBsYW5rLmJhc2VZICsgYm9iWSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUHVsc2Ugc25hcCByaW5ncyB3aGVuIGFjdGl2ZVxuICAgIGZvciAoY29uc3QgZ2FwIG9mIHRoaXMuZ2Fwcykge1xuICAgICAgaWYgKGdhcC5zbmFwUmluZy52aXNpYmxlKSB7XG4gICAgICAgIGdhcC5zbmFwUmluZy5zZXRTY2FsZSgxICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkVGltZSAqIDYpICogMC4wNyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIC8vIDQuIEFkdmFuY2UgUml2YWwgQ291cmllciBhbG9uZyBwYXJhbGxlbCB1cHBlciB0cmFpbFxuICAgIGlmICghdGhpcy5yaXZhbEZpbmlzaGVkKSB7XG4gICAgICB0aGlzLnJpdmFsRGlzdCArPSB0aGlzLmxldmVsLnJpdmFsU3BlZWQgKiBkdDtcbiAgICAgIGlmICh0aGlzLnJpdmFsRGlzdCA+PSB0aGlzLnJpdmFsU2FtcGxlci50b3RhbExlbmd0aCkge1xuICAgICAgICB0aGlzLnJpdmFsRGlzdCA9IHRoaXMucml2YWxTYW1wbGVyLnRvdGFsTGVuZ3RoO1xuICAgICAgICB0aGlzLnJpdmFsRmluaXNoZWQgPSB0cnVlO1xuICAgICAgfVxuICAgICAgY29uc3QgclBvc2UgPSBzYW1wbGVQYXRoKHRoaXMucml2YWxTYW1wbGVyLCB0aGlzLnJpdmFsRGlzdCk7XG4gICAgICB0aGlzLnJpdmFsU3ByaXRlLnNldFBvc2l0aW9uKHJQb3NlLngsIHJQb3NlLnkgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogMTQpICogMS40KTtcbiAgICAgIHRoaXMucml2YWxTcHJpdGUuc2V0Um90YXRpb24oclBvc2UuYW5nbGUpO1xuICAgIH1cblxuICAgIC8vIDUuIEFkdmFuY2UgRGVsaXZlcnkgQ2FydCBhbG9uZyBtYWluIHJvYWQgdG93YXJkIGVhY2ggYnJpZGdlIGdhcFxuICAgIGlmICghdGhpcy5jYXJ0RmluaXNoZWQpIHtcbiAgICAgIGlmICh0aGlzLmNhcnRCdW1wQ29vbGRvd24gPiAwKSB7XG4gICAgICAgIHRoaXMuY2FydEJ1bXBDb29sZG93biAtPSBkdDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIENoZWNrIGlmIGFuIHVuZml4ZWQgZ2FwIGJsb2NrcyB0aGUgcGF0aCBqdXN0IGFoZWFkXG4gICAgICAgIGNvbnN0IG5leHRPcGVuR2FwID0gdGhpcy5nYXBzLmZpbmQoKGcpID0+ICFnLmZpeGVkICYmIGcuY2FydERpc3QgPj0gdGhpcy5jYXJ0RGlzdCAtIDEwKTtcbiAgICAgICAgY29uc3QgYWxsRml4ZWQgPSB0aGlzLmdhcHMuZXZlcnkoKGcpID0+IGcuZml4ZWQpO1xuICAgICAgICBjb25zdCBzcGVlZE11bHRpcGxpZXIgPSBhbGxGaXhlZCA/IDIuMSA6IDEuMDsgLy8gSGFwcHkgY2VsZWJyYXRvcnkgc3ByaW50IG9uY2UgYWxsIGJyaWRnZXMgYXJlIGZpeGVkIVxuICAgICAgICBjb25zdCBwcm9wb3NlZERpc3QgPSB0aGlzLmNhcnREaXN0ICsgdGhpcy5sZXZlbC5jYXJ0U3BlZWQgKiBzcGVlZE11bHRpcGxpZXIgKiBkdDtcblxuICAgICAgICBpZiAobmV4dE9wZW5HYXAgJiYgcHJvcG9zZWREaXN0ID49IG5leHRPcGVuR2FwLmNhcnREaXN0IC0gNTQpIHtcbiAgICAgICAgICAvLyBDYXJ0IGJ1bXBlZCBpbnRvIGFuIG9wZW4gYnJpZGdlIGdhcCFcbiAgICAgICAgICB0aGlzLmhhbmRsZUNhcnRCdW1wKG5leHRPcGVuR2FwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmNhcnREaXN0ID0gTWF0aC5taW4ocHJvcG9zZWREaXN0LCB0aGlzLmNhcnRTYW1wbGVyLnRvdGFsTGVuZ3RoKTtcbiAgICAgICAgICBjb25zdCBjUG9zZSA9IHNhbXBsZVBhdGgodGhpcy5jYXJ0U2FtcGxlciwgdGhpcy5jYXJ0RGlzdCk7XG4gICAgICAgICAgdGhpcy5jYXJ0U3ByaXRlLnNldFBvc2l0aW9uKGNQb3NlLngsIGNQb3NlLnkgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogMTApICogMS4yKTtcbiAgICAgICAgICB0aGlzLmNhcnRTcHJpdGUuc2V0Um90YXRpb24oY1Bvc2UuYW5nbGUpO1xuXG4gICAgICAgICAgaWYgKHRoaXMuY2FydERpc3QgPj0gdGhpcy5jYXJ0U2FtcGxlci50b3RhbExlbmd0aCAtIDIpIHtcbiAgICAgICAgICAgIHRoaXMuaGFuZGxlTGV2ZWxDb21wbGV0ZSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQ2FydEJ1bXAoZ2FwOiBHYXBSdW50aW1lKTogdm9pZCB7XG4gICAgdGhpcy5saXZlcyA9IE1hdGgubWF4KDAsIHRoaXMubGl2ZXMgLSAxKTtcbiAgICB0aGlzLmNhcnRCdW1wQ29vbGRvd24gPSAxLjg7XG4gICAgLy8gR2VudGx5IGJvdW5jZSBjYXJ0IGJhY2sgYSBiaXQgc28gcGxheWVyIGhhcyB0aW1lIHRvIHBsYWNlIHRoZSBwbGFua1xuICAgIHRoaXMuY2FydERpc3QgPSBNYXRoLm1heCgwLCBnYXAuY2FydERpc3QgLSAxMTApO1xuICAgIGNvbnN0IGNQb3NlID0gc2FtcGxlUGF0aCh0aGlzLmNhcnRTYW1wbGVyLCB0aGlzLmNhcnREaXN0KTtcbiAgICB0aGlzLmNhcnRTcHJpdGUuc2V0UG9zaXRpb24oY1Bvc2UueCwgY1Bvc2UueSk7XG4gICAgdGhpcy5zb3VuZFN5cy5wbGF5Q2FydEJlbGwoKTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLmNhcnRTcHJpdGUsXG4gICAgICBzY2FsZVg6ICg3NCAvIDI1NikgKiAxLjE1LFxuICAgICAgc2NhbGVZOiAoNzQgLyAyNTYpICogMC44OCxcbiAgICAgIGR1cmF0aW9uOiAxMjAsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgIH0pO1xuXG4gICAgdGhpcy5zeW5jSHVkKCk7XG5cbiAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLmh1ZC5zaG93R2FtZU92ZXIoYFRoZSBkZWxpdmVyeSBjYXJ0IHJhbiBvdXQgb2YgaGVhcnRzIGF0IHRoZSBcIiR7Z2FwLndvcmQud29yZH1cIiBicmlkZ2UuIExldCdzIHRyeSBhZ2FpbiFgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KFxuICAgICAgICAnV2F0Y2ggT3V0ISBPcGVuIEJyaWRnZSBBaGVhZCEnLFxuICAgICAgICBgU25hcCB0aGUgcGxhbmsgZm9yIFwiJHtnYXAud29yZC53b3JkfVwiIGJlZm9yZSB0aGUgY2FydCByb2xscyBiYWNrIHVwIWAsXG4gICAgICAgICdtaXNtYXRjaCcsXG4gICAgICAgIDIyMDBcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVMZXZlbENvbXBsZXRlKCk6IHZvaWQge1xuICAgIHRoaXMuY2FydEZpbmlzaGVkID0gdHJ1ZTtcbiAgICB0aGlzLnNjcmVlbiA9ICdsZXZlbF9jb21wbGV0ZSc7XG4gICAgdGhpcy5zb3VuZFN5cy5wbGF5TGV2ZWxGYW5mYXJlKCk7XG5cbiAgICBjb25zdCBiZWF0Uml2YWwgPSAhdGhpcy5yaXZhbEZpbmlzaGVkO1xuICAgIGNvbnN0IGRpc2NvdmVyaWVzRm91bmQgPSB0aGlzLmRpc2NvdmVyaWVzLmZpbHRlcigoZCkgPT4gZC5jb2xsZWN0ZWQpLmxlbmd0aDtcbiAgICBjb25zdCBib251cyA9IChiZWF0Uml2YWwgPyAxMDAgOiAwKSArICh0aGlzLm1pc3Rha2VzID09PSAwID8gNTAgOiAwKTtcbiAgICB0aGlzLnNjb3JlICs9IGJvbnVzO1xuXG4gICAgLy8gMSBzdGFyIGZvciBjcm9zc2luZywgKzEgZm9yIGJlYXRpbmcgcml2YWwsICsxIGZvciB6ZXJvIG1pc3Rha2VzIE9SIGZpbmRpbmcgYSBkaXNjb3ZlcnlcbiAgICBsZXQgc3RhcnMgPSAxO1xuICAgIGlmIChiZWF0Uml2YWwpIHN0YXJzICs9IDE7XG4gICAgaWYgKHRoaXMubWlzdGFrZXMgPT09IDAgfHwgZGlzY292ZXJpZXNGb3VuZCA+IDApIHN0YXJzICs9IDE7XG4gICAgdGhpcy5zdGFyc0Vhcm5lZCA9IHN0YXJzO1xuXG4gICAgLy8gUGVyc2lzdCBiZXN0IHN0YXJzICYgc2NvcmVcbiAgICBpZiAodGhpcy5zdGFyc0Vhcm5lZCA+ICh0aGlzLnNhdmVEYXRhLnN0YXJzQnlMZXZlbFt0aGlzLmxldmVsSW5kZXhdIHx8IDApKSB7XG4gICAgICB0aGlzLnNhdmVEYXRhLnN0YXJzQnlMZXZlbFt0aGlzLmxldmVsSW5kZXhdID0gdGhpcy5zdGFyc0Vhcm5lZDtcbiAgICB9XG4gICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLnNhdmVEYXRhLmJlc3RTY29yZSkge1xuICAgICAgdGhpcy5zYXZlRGF0YS5iZXN0U2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgIH1cbiAgICB0aGlzLnNhdmVEYXRhLnVubG9ja2VkTGV2ZWwgPSBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLnVubG9ja2VkTGV2ZWwsIE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCB0aGlzLmxldmVsSW5kZXggKyAxKSk7XG4gICAgdGhpcy5vblNhdmVDYWxsYmFjaz8uKHRoaXMuc2F2ZURhdGEpO1xuXG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgdGhpcy5odWQuc2hvd0xldmVsQ29tcGxldGUoe1xuICAgICAgbGV2ZWxOYW1lOiB0aGlzLmxldmVsLm5hbWUsXG4gICAgICBzdGFyczogdGhpcy5zdGFyc0Vhcm5lZCxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgYmVhdFJpdmFsLFxuICAgICAgZGlzY292ZXJpZXNGb3VuZCxcbiAgICAgIGRpc2NvdmVyaWVzVG90YWw6IHRoaXMuZGlzY292ZXJpZXMubGVuZ3RoLFxuICAgICAgaXNMYXN0TGV2ZWw6IHRoaXMubGV2ZWxJbmRleCA9PT0gTEVWRUxTLmxlbmd0aCAtIDEsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdBbmltYXRlZFdhdGVyUmlwcGxlcygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5yaXBwbGVHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gUml2ZXIgYnJhbmNoIGRvd253YXJkIHJpcHBsZXNcbiAgICBnLmxpbmVTdHlsZSgyLjUsIDB4ZmZmZmZmLCAwLjU1KTtcbiAgICBjb25zdCBmbG93VCA9ICh0aGlzLmVsYXBzZWRUaW1lICogMzgpICUgOTA7XG4gICAgZm9yIChjb25zdCByaXZlciBvZiB0aGlzLmxldmVsLnJpdmVycykge1xuICAgICAgY29uc3QgY3VydmUgPSBuZXcgUGhhc2VyLkN1cnZlcy5TcGxpbmUocml2ZXIucG9pbnRzLm1hcCgocCkgPT4gbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIocC54LCBwLnkpKSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgICBjb25zdCB1ID0gKChpIC8gNikgKyAoZmxvd1QgLyA1NDApKSAlIDE7XG4gICAgICAgIGNvbnN0IHB0ID0gY3VydmUuZ2V0UG9pbnQodSk7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcuYXJjKHB0LnggLSAxMCwgcHQueSwgMTAsIDAuMiwgTWF0aC5QSSAtIDAuMik7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgICBnLmFyYyhwdC54ICsgMTIsIHB0LnkgKyAxNCwgOCwgMC4zLCBNYXRoLlBJIC0gMC4zKTtcbiAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQm90dG9tIHRyYXkgcmlnaHR3YXJkIGN1cnJlbnQgd2F2ZXMgJiBzdW5saXQgc3BhcmtsZXNcbiAgICBnLmxpbmVTdHlsZSgyLjUsIDB4ZDhmNWZmLCAwLjUpO1xuICAgIGNvbnN0IHRyYXlTaGlmdCA9ICh0aGlzLmVsYXBzZWRUaW1lICogTWF0aC5tYXgoMjQsIHRoaXMubGV2ZWwuY3VycmVudFNwZWVkICogMS40KSkgJSAxNDA7XG4gICAgZm9yIChsZXQgeCA9IC0xNDAgKyB0cmF5U2hpZnQ7IHggPCBXT1JMRF9XSURUSCArIDYwOyB4ICs9IDE0MCkge1xuICAgICAgZm9yIChjb25zdCB5IG9mIFtUUkFZX1RPUF9ZICsgMzQsIFRSQVlfVE9QX1kgKyA5NiwgVFJBWV9UT1BfWSArIDEzNF0pIHtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8oeCwgeSk7XG4gICAgICAgIGcubGluZVRvKHggKyAzNiwgeSk7XG4gICAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFN1YnRsZSBob3Jpem9udGFsIHdhdGVyIHdha2UgbGluZXMgYmVsb3cgZmxvYXRpbmcgcGxhbmtzXG4gICAgZy5saW5lU3R5bGUoMi41LCAweGU4ZjlmZiwgMC41NSk7XG4gICAgZm9yIChjb25zdCBwbGFuayBvZiB0aGlzLnBsYW5rcykge1xuICAgICAgaWYgKHBsYW5rLnBsYWNlZCB8fCBwbGFuay5kcmFnZ2luZyB8fCBwbGFuay5yZXR1cm5pbmcpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgcHggPSBwbGFuay5zcHJpdGUueDtcbiAgICAgIGNvbnN0IHB5ID0gcGxhbmsuc3ByaXRlLnkgKyA0NDtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhweCAtIDM2LCBweSk7XG4gICAgICBnLmxpbmVUbyhweCArIDM2LCBweSk7XG4gICAgICBnLm1vdmVUbyhweCAtIDIyLCBweSArIDcpO1xuICAgICAgZy5saW5lVG8ocHggKyAyMiwgcHkgKyA3KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3luY0h1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZC51cGRhdGVIdWQodGhpcy5nZXRTdGF0ZVNuYXBzaG90KCkpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgU291bmRDYXRlZ29yeSB9IGZyb20gJy4uL3R5cGVzJztcblxuZnVuY3Rpb24gbWFrZUNhbnZhc1RleHR1cmUoXG4gIHNjZW5lOiBQaGFzZXIuU2NlbmUsXG4gIGtleTogc3RyaW5nLFxuICB3OiBudW1iZXIsXG4gIGg6IG51bWJlcixcbiAgZHJhdzogKGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELCB3OiBudW1iZXIsIGg6IG51bWJlcikgPT4gdm9pZFxuKTogdm9pZCB7XG4gIGlmIChzY2VuZS50ZXh0dXJlcy5leGlzdHMoa2V5KSkgcmV0dXJuO1xuICBjb25zdCBjYW52YXNUZXggPSBzY2VuZS50ZXh0dXJlcy5jcmVhdGVDYW52YXMoa2V5LCB3LCBoKTtcbiAgaWYgKCFjYW52YXNUZXgpIHJldHVybjtcbiAgY29uc3QgY3R4ID0gY2FudmFzVGV4LmdldENvbnRleHQoKTtcbiAgY3R4LmNsZWFyUmVjdCgwLCAwLCB3LCBoKTtcbiAgZHJhdyhjdHgsIHcsIGgpO1xuICBjYW52YXNUZXgucmVmcmVzaCgpO1xufVxuXG5mdW5jdGlvbiByb3VuZFJlY3QoXG4gIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICB4OiBudW1iZXIsXG4gIHk6IG51bWJlcixcbiAgdzogbnVtYmVyLFxuICBoOiBudW1iZXIsXG4gIHI6IG51bWJlclxuKTogdm9pZCB7XG4gIGN0eC5iZWdpblBhdGgoKTtcbiAgY3R4Lm1vdmVUbyh4ICsgciwgeSk7XG4gIGN0eC5hcmNUbyh4ICsgdywgeSwgeCArIHcsIHkgKyBoLCByKTtcbiAgY3R4LmFyY1RvKHggKyB3LCB5ICsgaCwgeCwgeSArIGgsIHIpO1xuICBjdHguYXJjVG8oeCwgeSArIGgsIHgsIHksIHIpO1xuICBjdHguYXJjVG8oeCwgeSwgeCArIHcsIHksIHIpO1xuICBjdHguY2xvc2VQYXRoKCk7XG59XG5cbi8qKlxuICogR2VuZXJhdGVzIGNyaXNwIHN1bmxpdC1jb3VudHJ5c2lkZSB2ZWN0b3Igd29vZGVuIHBsYW5rIHRleHR1cmVzICgxMjh4MTI4IHBvd2VyLW9mLXR3bylcbiAqIHByZS1yZW5kZXJlZCB3aXRoIHRoZWlyIHNvdW5kIGxldHRlcnMgYW5kIDEtU09VTkQgLyAyLVNPVU5EUyBiYWRnZSBmb3IgZXZlcnkgc291bmQgY29kZSxcbiAqIHZpc3VhbGx5IGRpc3Rpbmd1aXNoaW5nIEZ1c2VkIERpZ3JhcGhzIChzaW5nbGUgc29saWQgZ29sZGVuLW9hayBwbGFuayB3aXRoIGJyYXNzIGNlbnRlciBjbGFzcClcbiAqIGZyb20gVHdpbiBCbGVuZHMgKHR3byBwYXJhbGxlbCBzcGxpdC1zZWFtIHBpbmUgcGxhbmtzIHdpdGggYSB2aXNpYmxlIGNlbnRlciBncm9vdmUpLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZ2VuZXJhdGVQbGFua1RleHR1cmVzKHNjZW5lOiBQaGFzZXIuU2NlbmUpOiB2b2lkIHtcbiAgY29uc3Qgc291bmREZWZzOiBBcnJheTx7IGNvZGU6IHN0cmluZzsgY2F0ZWdvcnk6IFNvdW5kQ2F0ZWdvcnkgfT4gPSBbXG4gICAgeyBjb2RlOiAnc2gnLCBjYXRlZ29yeTogJ2RpZ3JhcGgnIH0sXG4gICAgeyBjb2RlOiAnY2gnLCBjYXRlZ29yeTogJ2RpZ3JhcGgnIH0sXG4gICAgeyBjb2RlOiAndGgnLCBjYXRlZ29yeTogJ2RpZ3JhcGgnIH0sXG4gICAgeyBjb2RlOiAnd2gnLCBjYXRlZ29yeTogJ2RpZ3JhcGgnIH0sXG4gICAgeyBjb2RlOiAnYmwnLCBjYXRlZ29yeTogJ2JsZW5kJyB9LFxuICAgIHsgY29kZTogJ2NyJywgY2F0ZWdvcnk6ICdibGVuZCcgfSxcbiAgICB7IGNvZGU6ICdzdCcsIGNhdGVnb3J5OiAnYmxlbmQnIH0sXG4gIF07XG5cbiAgY29uc3QgY3JlYXRlTGFiZWxlZFBsYW5rID0gKGNvZGU6IHN0cmluZywgY2F0ZWdvcnk6IFNvdW5kQ2F0ZWdvcnksIGx1bWlub3VzOiBib29sZWFuKSA9PiB7XG4gICAgY29uc3Qga2V5ID0gbHVtaW5vdXMgPyBgcGxhbmtfJHtjb2RlfV9nbG93YCA6IGBwbGFua18ke2NvZGV9YDtcbiAgICBtYWtlQ2FudmFzVGV4dHVyZShzY2VuZSwga2V5LCAxMjgsIDEyOCwgKGN0eCkgPT4ge1xuICAgICAgY29uc3QgcHggPSA4O1xuICAgICAgY29uc3QgcHkgPSAyMDtcbiAgICAgIGNvbnN0IHB3ID0gMTEyO1xuICAgICAgY29uc3QgcGggPSA4ODtcblxuICAgICAgaWYgKGx1bWlub3VzKSB7XG4gICAgICAgIGN0eC5zYXZlKCk7XG4gICAgICAgIGN0eC5zaGFkb3dDb2xvciA9IGNhdGVnb3J5ID09PSAnZGlncmFwaCcgPyAnI2ZmZTA2NicgOiAnIzgwZTVmZic7XG4gICAgICAgIGN0eC5zaGFkb3dCbHVyID0gMTQ7XG4gICAgICAgIHJvdW5kUmVjdChjdHgsIHB4LCBweSwgcHcsIHBoLCAxNCk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBjYXRlZ29yeSA9PT0gJ2RpZ3JhcGgnID8gJ3JnYmEoMjU1LCAyMjQsIDEwMiwgMC41NSknIDogJ3JnYmEoMTI4LCAyMjksIDI1NSwgMC41NSknO1xuICAgICAgICBjdHguZmlsbCgpO1xuICAgICAgICBjdHgucmVzdG9yZSgpO1xuICAgICAgfVxuXG4gICAgICBpZiAoY2F0ZWdvcnkgPT09ICdkaWdyYXBoJykge1xuICAgICAgICAvLyBGVVNFRCBESUdSQVBIOiBPbmUgY29udGludW91cywgc29saWQgZ29sZGVuLW9hayBwbGFua1xuICAgICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZUxpbmVhckdyYWRpZW50KDAsIHB5LCAwLCBweSArIHBoKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgbHVtaW5vdXMgPyAnI2ZmZTU5NCcgOiAnI2Y3Y2E2ZCcpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgwLjUsIGx1bWlub3VzID8gJyNmNWI4NDEnIDogJyNlMDlhMzgnKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJyNiYTcyMWYnKTtcblxuICAgICAgICByb3VuZFJlY3QoY3R4LCBweCwgcHksIHB3LCBwaCwgMTYpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgICAgY3R4LmZpbGwoKTtcblxuICAgICAgICAvLyBXYXJtIHdvb2QgZ3JhaW4gY3VydmVzXG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICdyZ2JhKDExMCwgNTgsIDE0LCAwLjIyKSc7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICAgICAgY29uc3QgZ3kgPSBweSArIDE2ICsgaSAqIDE4O1xuICAgICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgICBjdHgubW92ZVRvKHB4ICsgMTAsIGd5KTtcbiAgICAgICAgICBjdHgucXVhZHJhdGljQ3VydmVUbyhweCArIHB3ICogMC41LCBneSArIChpICUgMiA9PT0gMCA/IDUgOiAtNCksIHB4ICsgcHcgLSAxMCwgZ3kpO1xuICAgICAgICAgIGN0eC5zdHJva2UoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIE91dGVyIGJvcmRlclxuICAgICAgICByb3VuZFJlY3QoY3R4LCBweCwgcHksIHB3LCBwaCwgMTYpO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBsdW1pbm91cyA/ICcjZmZmNGI4JyA6ICcjNWUzNDE0JztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDQuNTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgIC8vIEJyYXNzIFwiZnVzZWRcIiBjbGFzcCBiYW5kcyBhY3Jvc3MgdG9wICYgYm90dG9tIGNlbnRlclxuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyNmZmU5OTknO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzdjNGExMic7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyLjU7XG4gICAgICAgIHJvdW5kUmVjdChjdHgsIHB4ICsgcHcgLyAyIC0gMTUsIHB5IC0gNCwgMzAsIDEyLCA1KTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICByb3VuZFJlY3QoY3R4LCBweCArIHB3IC8gMiAtIDE1LCBweSArIHBoIC0gOCwgMzAsIDEyLCA1KTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgIC8vIENvcm5lciBicmFzcyByaXZldHNcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmMWIzJztcbiAgICAgICAgZm9yIChjb25zdCBbcngsIHJ5XSBvZiBbXG4gICAgICAgICAgW3B4ICsgMTQsIHB5ICsgMTRdLFxuICAgICAgICAgIFtweCArIHB3IC0gMTQsIHB5ICsgMTRdLFxuICAgICAgICAgIFtweCArIDE0LCBweSArIHBoIC0gMTRdLFxuICAgICAgICAgIFtweCArIHB3IC0gMTQsIHB5ICsgcGggLSAxNF0sXG4gICAgICAgIF0pIHtcbiAgICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgICAgY3R4LmFyYyhyeCwgcnksIDMuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBTRVBBUkFCTEUgQkxFTkQ6IFR3byB0d2luIHNwbGl0LXNlYW0gcGluZSBwbGFua3MgYm91bmQgYnkgc2t5LWJsdWUgdGllc1xuICAgICAgICBjb25zdCBoYWxmVyA9IChwdyAtIDYpIC8gMjtcbiAgICAgICAgY29uc3QgbGVmdFggPSBweDtcbiAgICAgICAgY29uc3QgcmlnaHRYID0gcHggKyBoYWxmVyArIDY7XG5cbiAgICAgICAgY29uc3QgZHJhd0hhbGYgPSAoaHg6IG51bWJlciwgbGlnaHRlcjogYm9vbGVhbikgPT4ge1xuICAgICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlTGluZWFyR3JhZGllbnQoMCwgcHksIDAsIHB5ICsgcGgpO1xuICAgICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsIGxpZ2h0ZXIgPyAnI2Y2ZDhhNicgOiAnI2VjYzY4YycpO1xuICAgICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNTUsIGxpZ2h0ZXIgPyAnI2RmYTk2NCcgOiAnI2QyOTg1MicpO1xuICAgICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICcjYTk2ZTMyJyk7XG5cbiAgICAgICAgICByb3VuZFJlY3QoY3R4LCBoeCwgcHksIGhhbGZXLCBwaCwgMTApO1xuICAgICAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgICAgIGN0eC5maWxsKCk7XG5cbiAgICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSAncmdiYSg5OCwgNTYsIDIwLCAwLjIyKSc7XG4gICAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDI7XG4gICAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgICAgICAgIGNvbnN0IGd5ID0gcHkgKyAyMCArIGkgKiAyMjtcbiAgICAgICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgICAgIGN0eC5tb3ZlVG8oaHggKyA2LCBneSk7XG4gICAgICAgICAgICBjdHgubGluZVRvKGh4ICsgaGFsZlcgLSA2LCBneSArIChpICUgMiA9PT0gMCA/IDMgOiAtMykpO1xuICAgICAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHJvdW5kUmVjdChjdHgsIGh4LCBweSwgaGFsZlcsIHBoLCAxMCk7XG4gICAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gbHVtaW5vdXMgPyAnI2M3ZjJmZicgOiAnIzJjNWY4Mic7XG4gICAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICB9O1xuXG4gICAgICAgIGRyYXdIYWxmKGxlZnRYLCB0cnVlKTtcbiAgICAgICAgZHJhd0hhbGYocmlnaHRYLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gVHdpbiBza3ktYmx1ZSByb3BlIHRpZXMgYnJpZGdpbmcgdGhlIHNwbGl0IHNlYW1cbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjNzNjNmYyJztcbiAgICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyMyNTUzNzMnO1xuICAgICAgICBjdHgubGluZVdpZHRoID0gMjtcbiAgICAgICAgcm91bmRSZWN0KGN0eCwgcHggKyBoYWxmVyAtIDMsIHB5ICsgMTAsIDEyLCA5LCAzKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgICByb3VuZFJlY3QoY3R4LCBweCArIGhhbGZXIC0gMywgcHkgKyBwaCAtIDE5LCAxMiwgOSwgMyk7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5zdHJva2UoKTtcblxuICAgICAgICAvLyBDZW50ZXIgc2VhbSBzaGFkb3dcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjM2IyNDEyJztcbiAgICAgICAgY3R4LmZpbGxSZWN0KHB4ICsgaGFsZlcgKyAxLjUsIHB5ICsgMjIsIDMsIHBoIC0gNDQpO1xuICAgICAgfVxuXG4gICAgICAvLyBEcmF3IGNyaXNwIHNvdW5kIGxldHRlcnMgZGlyZWN0bHkgb250byB0aGUgcGxhbmsgdGV4dHVyZVxuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5mb250ID0gJ2JvbGQgNDBweCBMaWxpdGFPbmUsIFwiQXJpYWwgUm91bmRlZCBNVCBCb2xkXCIsIHNhbnMtc2VyaWYnO1xuICAgICAgY3R4LnRleHRBbGlnbiA9ICdjZW50ZXInO1xuICAgICAgY3R4LnRleHRCYXNlbGluZSA9ICdtaWRkbGUnO1xuICAgICAgY3R4LmxpbmVKb2luID0gJ3JvdW5kJztcbiAgICAgIGN0eC5saW5lV2lkdGggPSA3O1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNmZmY4ZTEnO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjM2QyMDBhJztcblxuICAgICAgY29uc3QgdGV4dFkgPSBsdW1pbm91cyA/IDY0IDogNTY7XG4gICAgICBpZiAoY2F0ZWdvcnkgPT09ICdkaWdyYXBoJykge1xuICAgICAgICBjdHguc3Ryb2tlVGV4dChjb2RlLCA2NCwgdGV4dFkpO1xuICAgICAgICBjdHguZmlsbFRleHQoY29kZSwgNjQsIHRleHRZKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIERyYXcgZWFjaCBibGVuZCBsZXR0ZXIgY2VudGVyZWQgb24gaXRzIG93biB0d2luIHBsYW5rIGhhbGYhXG4gICAgICAgIGN0eC5zdHJva2VUZXh0KGNvZGVbMF0sIDM3LCB0ZXh0WSk7XG4gICAgICAgIGN0eC5maWxsVGV4dChjb2RlWzBdLCAzNywgdGV4dFkpO1xuICAgICAgICBjdHguc3Ryb2tlVGV4dChjb2RlWzFdLCA5MSwgdGV4dFkpO1xuICAgICAgICBjdHguZmlsbFRleHQoY29kZVsxXSwgOTEsIHRleHRZKTtcbiAgICAgIH1cblxuICAgICAgLy8gU21hbGwgMS1TT1VORCAvIDItU09VTkRTIGJhZGdlIHBpbGwgb24gdW5wbGFjZWQgcGxhbmtzXG4gICAgICBpZiAoIWx1bWlub3VzKSB7XG4gICAgICAgIGNvbnN0IHBpbGxXID0gNjg7XG4gICAgICAgIGNvbnN0IHBpbGxIID0gMTg7XG4gICAgICAgIGNvbnN0IHBpbGxYID0gNjQgLSBwaWxsVyAvIDI7XG4gICAgICAgIGNvbnN0IHBpbGxZID0gODI7XG4gICAgICAgIHJvdW5kUmVjdChjdHgsIHBpbGxYLCBwaWxsWSwgcGlsbFcsIHBpbGxILCA2KTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGNhdGVnb3J5ID09PSAnZGlncmFwaCcgPyAnI2ZmZjNjNCcgOiAnI2RmZjRmZic7XG4gICAgICAgIGN0eC5maWxsKCk7XG4gICAgICAgIGN0eC5saW5lV2lkdGggPSAyO1xuICAgICAgICBjdHguc3Ryb2tlU3R5bGUgPSBjYXRlZ29yeSA9PT0gJ2RpZ3JhcGgnID8gJyM4YzUzMTknIDogJyMyNTUzNzMnO1xuICAgICAgICBjdHguc3Ryb2tlKCk7XG5cbiAgICAgICAgY3R4LmZvbnQgPSAnYm9sZCAxMXB4IFZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJztcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGNhdGVnb3J5ID09PSAnZGlncmFwaCcgPyAnIzVlMzQxNCcgOiAnIzFiNGY3Mic7XG4gICAgICAgIGN0eC5maWxsVGV4dChjYXRlZ29yeSA9PT0gJ2RpZ3JhcGgnID8gJzEgU09VTkQnIDogJzIgU09VTkRTJywgNjQsIHBpbGxZICsgcGlsbEggLyAyICsgMC41KTtcbiAgICAgIH1cbiAgICAgIGN0eC5yZXN0b3JlKCk7XG4gICAgfSk7XG4gIH07XG5cbiAgZm9yIChjb25zdCBzIG9mIHNvdW5kRGVmcykge1xuICAgIGNyZWF0ZUxhYmVsZWRQbGFuayhzLmNvZGUsIHMuY2F0ZWdvcnksIGZhbHNlKTtcbiAgICBjcmVhdGVMYWJlbGVkUGxhbmsocy5jb2RlLCBzLmNhdGVnb3J5LCB0cnVlKTtcbiAgfVxuXG4gIC8vIFNvZnQgc3VubGl0IHNwYXJrbGUgcGFydGljbGUgKDMyeDMyIHBvd2VyIG9mIHR3bylcbiAgbWFrZUNhbnZhc1RleHR1cmUoc2NlbmUsICdzcGFya2xlX3N0YXInLCAzMiwgMzIsIChjdHgpID0+IHtcbiAgICBjdHgudHJhbnNsYXRlKDE2LCAxNik7XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmOWQ2JztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA4OyBpKyspIHtcbiAgICAgIGNvbnN0IHIgPSBpICUgMiA9PT0gMCA/IDE0IDogNTtcbiAgICAgIGNvbnN0IGEgPSAoaSAqIE1hdGguUEkpIC8gNDtcbiAgICAgIGNvbnN0IHggPSBNYXRoLmNvcyhhKSAqIHI7XG4gICAgICBjb25zdCB5ID0gTWF0aC5zaW4oYSkgKiByO1xuICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8oeCwgeSk7XG4gICAgICBlbHNlIGN0eC5saW5lVG8oeCwgeSk7XG4gICAgfVxuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuICB9KTtcbn1cblxuLyoqXG4gKiBHZW5lcmF0ZXMgY3Jpc3AgMTI4eDEyOCBzdG9yeWJvb2sgdmVjdG9yIGlsbHVzdHJhdGlvbnMgZm9yIGFsbCAxNyB0cmF2ZWwgd29yZHMuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0ZVdvcmRJY29uVGV4dHVyZXMoc2NlbmU6IFBoYXNlci5TY2VuZSk6IHZvaWQge1xuICBjb25zdCBzdHJva2UgPSAnIzRhMmMxNyc7XG5cbiAgY29uc3QgZHJhd0ljb24gPSAoa2V5OiBzdHJpbmcsIGZuOiAoY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQpID0+IHZvaWQpID0+IHtcbiAgICBtYWtlQ2FudmFzVGV4dHVyZShzY2VuZSwga2V5LCAxMjgsIDEyOCwgKGN0eCkgPT4ge1xuICAgICAgY3R4LnNhdmUoKTtcbiAgICAgIGN0eC5saW5lSm9pbiA9ICdyb3VuZCc7XG4gICAgICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG4gICAgICBmbihjdHgpO1xuICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICB9KTtcbiAgfTtcblxuICAvLyBTSElQIChzaCArIGlwKVxuICBkcmF3SWNvbignaWNvbl9zaGlwJywgKGN0eCkgPT4ge1xuICAgIC8vIFdhdGVyIHdhdmVcbiAgICBjdHguZmlsbFN0eWxlID0gJyM1M2I3ZTgnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguZWxsaXBzZSg2NCwgOTgsIDQ2LCAxMiwgMCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgLy8gSHVsbFxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2I5NjUyYic7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc3Ryb2tlO1xuICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDIyLCA3NCk7XG4gICAgY3R4LmxpbmVUbygxMDYsIDc0KTtcbiAgICBjdHgubGluZVRvKDkyLCA5OCk7XG4gICAgY3R4LmxpbmVUbygzNiwgOTgpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICAvLyBNYXN0XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjNmI0MjI2JztcbiAgICBjdHguZmlsbFJlY3QoNjEsIDIwLCA2LCA1NCk7XG4gICAgLy8gTWFpbiBzYWlsXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmOGU3JztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyg2NywgMjQpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDEwNCwgNDUsIDk4LCA2OCk7XG4gICAgY3R4LmxpbmVUbyg2NywgNjgpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICAvLyBGcm9udCBzYWlsXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZlMDgyJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyg2MSwgMzApO1xuICAgIGN0eC5saW5lVG8oMzIsIDY2KTtcbiAgICBjdHgubGluZVRvKDYxLCA2Nik7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIC8vIFBlbm5hbnRcbiAgICBjdHguZmlsbFN0eWxlID0gJyNlNzRjM2MnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDY0LCAxNik7XG4gICAgY3R4LmxpbmVUbyg4NCwgMjIpO1xuICAgIGN0eC5saW5lVG8oNjQsIDI4KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgfSk7XG5cbiAgLy8gU0hPUCAoc2ggKyBvcClcbiAgZHJhd0ljb24oJ2ljb25fc2hvcCcsIChjdHgpID0+IHtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBzdHJva2U7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgLy8gQnVpbGRpbmdcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmZmYwY2MnO1xuICAgIHJvdW5kUmVjdChjdHgsIDI0LCA0OCwgODAsIDU2LCA2KTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICAvLyBBd25pbmcgc3RyaXBlc1xuICAgIGNvbnN0IGNvbG9ycyA9IFsnI2U3NGMzYycsICcjZmZmZmZmJywgJyNlNzRjM2MnLCAnI2ZmZmZmZicsICcjZTc0YzNjJ107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA1OyBpKyspIHtcbiAgICAgIGN0eC5maWxsU3R5bGUgPSBjb2xvcnNbaV07XG4gICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICBjdHgubW92ZVRvKDE4ICsgaSAqIDE4LjQsIDMwKTtcbiAgICAgIGN0eC5saW5lVG8oMTggKyAoaSArIDEpICogMTguNCwgMzApO1xuICAgICAgY3R4LmxpbmVUbygxOCArIChpICsgMSkgKiAxOC40LCA1Mik7XG4gICAgICBjdHguYXJjKDE4ICsgKGkgKyAwLjUpICogMTguNCwgNTIsIDkuMiwgMCwgTWF0aC5QSSk7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICAvLyBEb29yXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjOGI1YTJiJztcbiAgICByb3VuZFJlY3QoY3R4LCAzNiwgNjYsIDI0LCAzOCwgNCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgLy8gV2luZG93XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjN2FkMGY1JztcbiAgICByb3VuZFJlY3QoY3R4LCA2OCwgNjYsIDI2LCAyMiwgNCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH0pO1xuXG4gIC8vIFNIRUxMIChzaCArIGVsbClcbiAgZHJhd0ljb24oJ2ljb25fc2hlbGwnLCAoY3R4KSA9PiB7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc3Ryb2tlO1xuICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmYmZhOCc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oNjQsIDk4KTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbygxOCwgODQsIDIyLCA1Mik7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oMzYsIDIyLCA2NCwgMjQpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDkyLCAyMiwgMTA2LCA1Mik7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oMTEwLCA4NCwgNjQsIDk4KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgLy8gUmlkZ2VzXG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNkNDc0NWMnO1xuICAgIGN0eC5saW5lV2lkdGggPSAzO1xuICAgIGZvciAoY29uc3QgdHggb2YgWzM0LCA0OCwgNjQsIDgwLCA5NF0pIHtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oNjQsIDk0KTtcbiAgICAgIGN0eC5saW5lVG8odHgsIDM0KTtcbiAgICAgIGN0eC5zdHJva2UoKTtcbiAgICB9XG4gICAgLy8gQmFzZSBoaW5nZVxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2YyOWI4Mic7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc3Ryb2tlO1xuICAgIGN0eC5saW5lV2lkdGggPSAzLjU7XG4gICAgcm91bmRSZWN0KGN0eCwgNDgsIDkyLCAzMiwgMTQsIDYpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9KTtcblxuICAvLyBDSElDSyAoY2ggKyBpY2spXG4gIGRyYXdJY29uKCdpY29uX2NoaWNrJywgKGN0eCkgPT4ge1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0cm9rZTtcbiAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAvLyBGZWV0XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyNlNjdlMjInO1xuICAgIGN0eC5saW5lV2lkdGggPSA1O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDU0LCA5NCk7IGN0eC5saW5lVG8oNTQsIDEwOCk7IGN0eC5saW5lVG8oNDQsIDEwOCk7XG4gICAgY3R4Lm1vdmVUbyg3NCwgOTQpOyBjdHgubGluZVRvKDc0LCAxMDgpOyBjdHgubGluZVRvKDg0LCAxMDgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICAvLyBCb2R5XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc3Ryb2tlO1xuICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZTA0Nyc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoNjQsIDY2LCAzNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIC8vIFdpbmdcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmN2M1MmInO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguZWxsaXBzZSg0MiwgNzAsIDEzLCAxOCwgLTAuMzUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICAvLyBUdWZ0XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZlMDQ3JztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyg1OCwgMzQpOyBjdHgucXVhZHJhdGljQ3VydmVUbyg2NCwgMTYsIDcwLCAzNCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgLy8gRXllc1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzJkMWMxMCc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoNTQsIDU2LCA0LjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguYXJjKDc2LCA1NiwgNC41LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICAvLyBCZWFrXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmY4YzI0JztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyg1OCwgNjQpO1xuICAgIGN0eC5saW5lVG8oNzIsIDY0KTtcbiAgICBjdHgubGluZVRvKDY1LCA3Nik7XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9KTtcblxuICAvLyBDSEVTVCAoY2ggKyBlc3QpXG4gIGRyYXdJY29uKCdpY29uX2NoZXN0JywgKGN0eCkgPT4ge1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0cm9rZTtcbiAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNhODVmMjcnO1xuICAgIHJvdW5kUmVjdChjdHgsIDIyLCA0MCwgODQsIDYyLCAxMCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgLy8gTGlkIHNwbGl0XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjYzk3ODM2JztcbiAgICByb3VuZFJlY3QoY3R4LCAyMCwgMzQsIDg4LCAyOCwgMTApO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIC8vIEdvbGQgYmFuZHNcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmZmQ1NGYnO1xuICAgIGN0eC5maWxsUmVjdCgzNCwgMzQsIDEwLCA2OCk7XG4gICAgY3R4LnN0cm9rZVJlY3QoMzQsIDM0LCAxMCwgNjgpO1xuICAgIGN0eC5maWxsUmVjdCg4NCwgMzQsIDEwLCA2OCk7XG4gICAgY3R4LnN0cm9rZVJlY3QoODQsIDM0LCAxMCwgNjgpO1xuICAgIC8vIExvY2tcbiAgICByb3VuZFJlY3QoY3R4LCA1NiwgNTQsIDE2LCAyMCwgNCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH0pO1xuXG4gIC8vIENIQUlSIChjaCArIGFpcilcbiAgZHJhd0ljb24oJ2ljb25fY2hhaXInLCAoY3R4KSA9PiB7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc3Ryb2tlO1xuICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2M1N2IzYic7XG4gICAgLy8gQmFja3Jlc3RcbiAgICByb3VuZFJlY3QoY3R4LCAzNiwgMjIsIDU2LCA0MiwgOCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgLy8gU2VhdFxuICAgIHJvdW5kUmVjdChjdHgsIDI4LCA2NCwgNzIsIDE2LCA2KTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICAvLyBMZWdzXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjOWI1YTIzJztcbiAgICBjdHguZmlsbFJlY3QoMzYsIDgwLCAxMCwgMzApO1xuICAgIGN0eC5zdHJva2VSZWN0KDM2LCA4MCwgMTAsIDMwKTtcbiAgICBjdHguZmlsbFJlY3QoODIsIDgwLCAxMCwgMzApO1xuICAgIGN0eC5zdHJva2VSZWN0KDgyLCA4MCwgMTAsIDMwKTtcbiAgfSk7XG5cbiAgLy8gVEhVTUIgKHRoICsgdW1iKVxuICBkcmF3SWNvbignaWNvbl90aHVtYicsIChjdHgpID0+IHtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBzdHJva2U7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgLy8gU2xlZXZlIGN1ZmZcbiAgICBjdHguZmlsbFN0eWxlID0gJyM0ZTlhZjEnO1xuICAgIHJvdW5kUmVjdChjdHgsIDE4LCA1NiwgMjIsIDQ0LCA2KTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICAvLyBIYW5kICYgYmlnIHRodW1icy11cCFcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmZmNmOWUnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDQwLCA2MCk7XG4gICAgY3R4LmxpbmVUbyg1NCwgNDQpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDU2LCAyMCwgNjgsIDIyKTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyg3OCwgMjQsIDc0LCA0OCk7XG4gICAgY3R4LmxpbmVUbyg5NiwgNDgpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDEwNiwgNDgsIDEwNiwgNTgpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDEwNiwgNjgsIDEwMiwgNzIpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDEwNCwgODIsIDk2LCA4Nik7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oOTYsIDk4LCA4NCwgOTgpO1xuICAgIGN0eC5saW5lVG8oNDAsIDk4KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgLy8gSGlnaGxpZ2h0IGFycm93IHBvaW50aW5nIHRvIHRodW1iXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZkNTRmJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyg2NSwgMzQsIDUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICB9KTtcblxuICAvLyBUSE9STiAodGggKyBvcm4pXG4gIGRyYXdJY29uKCdpY29uX3Rob3JuJywgKGN0eCkgPT4ge1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0cm9rZTtcbiAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAvLyBSb3NlIHN0ZW1cbiAgICBjdHguZmlsbFN0eWxlID0gJyM0YWE4NDInO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDU0LCAxMDgpO1xuICAgIGN0eC5saW5lVG8oNjYsIDI0KTtcbiAgICBjdHgubGluZVRvKDc2LCAyNik7XG4gICAgY3R4LmxpbmVUbyg2NiwgMTA4KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgLy8gUHJvbWluZW50IHNoYXJwIHRob3Juc1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzdiZDE1YSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oNjAsIDY4KTsgY3R4LmxpbmVUbygzMCwgNTYpOyBjdHgubGluZVRvKDU4LCA4Mik7IGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpOyBjdHguc3Ryb2tlKCk7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5tb3ZlVG8oNzEsIDU2KTsgY3R4LmxpbmVUbyg5OCwgNDQpOyBjdHgubGluZVRvKDY5LCA3MCk7IGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpOyBjdHguc3Ryb2tlKCk7XG4gICAgLy8gUm9zZSBidWQgdG9wXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZTc0YzNjJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyg3MSwgMjgsIDE0LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH0pO1xuXG4gIC8vIFdIQUxFICh3aCArIGFsZSlcbiAgZHJhd0ljb24oJ2ljb25fd2hhbGUnLCAoY3R4KSA9PiB7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc3Ryb2tlO1xuICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgIC8vIFdhdGVyIHNwb3V0XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gJyM1NmMyZjUnO1xuICAgIGN0eC5saW5lV2lkdGggPSA1O1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDU2LCA0Mik7IGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDU0LCAyMiwgNDAsIDI0KTtcbiAgICBjdHgubW92ZVRvKDU2LCA0Mik7IGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDU4LCAyMiwgNzIsIDI0KTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgLy8gQm9keVxuICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0cm9rZTtcbiAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICBjdHguZmlsbFN0eWxlID0gJyM0NTkyZDYnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDIyLCA3Nik7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oMjAsIDQwLCA2MiwgNDIpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDkyLCA0NCwgOTYsIDY4KTtcbiAgICBjdHgubGluZVRvKDExMiwgNTQpO1xuICAgIGN0eC5saW5lVG8oMTEwLCA3NCk7XG4gICAgY3R4LmxpbmVUbygxMTYsIDg2KTtcbiAgICBjdHgubGluZVRvKDk0LCA4MCk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oNzAsIDk2LCAzNCwgOTQpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDIyLCA5MiwgMjIsIDc2KTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgLy8gQmVsbHlcbiAgICBjdHguZmlsbFN0eWxlID0gJyNkOWYyZmYnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguZWxsaXBzZSg0OCwgODYsIDIyLCA4LCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICAvLyBFeWVcbiAgICBjdHguZmlsbFN0eWxlID0gJyMxZDJiM2EnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDQwLCA2OCwgNCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gIH0pO1xuXG4gIC8vIFdIRUVMICh3aCArIGVlbClcbiAgZHJhd0ljb24oJ2ljb25fd2hlZWwnLCAoY3R4KSA9PiB7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc3Ryb2tlO1xuICAgIGN0eC5saW5lV2lkdGggPSA0O1xuICAgIC8vIE91dGVyIHdvb2RlbiByaW1cbiAgICBjdHguZmlsbFN0eWxlID0gJyNjNDdiMzUnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDY0LCA2NCwgNDQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICAvLyBJbm5lciBjdXRvdXRcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmZmY4ZTcnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguYXJjKDY0LCA2NCwgMzEsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICAvLyBTcG9rZXNcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSAnIzhkNGYxZCc7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDY7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0OyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSAoaSAqIE1hdGguUEkpIC8gNDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5tb3ZlVG8oNjQgLSBNYXRoLmNvcyhhKSAqIDMxLCA2NCAtIE1hdGguc2luKGEpICogMzEpO1xuICAgICAgY3R4LmxpbmVUbyg2NCArIE1hdGguY29zKGEpICogMzEsIDY0ICsgTWF0aC5zaW4oYSkgKiAzMSk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICAgIC8vIEh1YlxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZDU0Zic7XG4gICAgY3R4LnN0cm9rZVN0eWxlID0gc3Ryb2tlO1xuICAgIGN0eC5saW5lV2lkdGggPSAzLjU7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoNjQsIDY0LCAxMSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICB9KTtcblxuICAvLyBDUkFCIChjciArIGFiKVxuICBkcmF3SWNvbignaWNvbl9jcmFiJywgKGN0eCkgPT4ge1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0cm9rZTtcbiAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAvLyBMZWdzXG4gICAgZm9yIChjb25zdCBkaXIgb2YgWy0xLCAxXSkge1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHgubW92ZVRvKDY0ICsgZGlyICogMjQsIDcyICsgaSAqIDgpO1xuICAgICAgICBjdHgubGluZVRvKDY0ICsgZGlyICogNDYsIDc4ICsgaSAqIDEwKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgfVxuICAgIH1cbiAgICAvLyBDbGF3c1xuICAgIGN0eC5maWxsU3R5bGUgPSAnI2U3NGMzYyc7XG4gICAgZm9yIChjb25zdCBkaXIgb2YgWy0xLCAxXSkge1xuICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgY3R4LmFyYyg2NCArIGRpciAqIDM0LCA0MiwgMTMsIDAuMywgTWF0aC5QSSAqIDEuODUpO1xuICAgICAgY3R4LmxpbmVUbyg2NCArIGRpciAqIDM0LCA0Mik7XG4gICAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgICBjdHguZmlsbCgpO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgIH1cbiAgICAvLyBTaGVsbCBib2R5XG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZjA1NDQyJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmVsbGlwc2UoNjQsIDcyLCAzMiwgMjIsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICAvLyBFeWVzXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmZmZmJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyg1MiwgNTAsIDYsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguYXJjKDc2LCA1MCwgNiwgMCwgTWF0aC5QSSAqIDIpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzFhMWExYSc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoNTIsIDUwLCAzLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmFyYyg3NiwgNTAsIDMsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICB9KTtcblxuICAvLyBDUk9XTiAoY3IgKyBvd24pXG4gIGRyYXdJY29uKCdpY29uX2Nyb3duJywgKGN0eCkgPT4ge1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0cm9rZTtcbiAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmZmQyM2YnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDIyLCA5Mik7XG4gICAgY3R4LmxpbmVUbygxOCwgNDIpO1xuICAgIGN0eC5saW5lVG8oNDQsIDYyKTtcbiAgICBjdHgubGluZVRvKDY0LCAyOCk7XG4gICAgY3R4LmxpbmVUbyg4NCwgNjIpO1xuICAgIGN0eC5saW5lVG8oMTEwLCA0Mik7XG4gICAgY3R4LmxpbmVUbygxMDYsIDkyKTtcbiAgICBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gICAgLy8gR2Vtc1xuICAgIGNvbnN0IGdlbXMgPSBbXG4gICAgICB7IHg6IDQyLCB5OiA3OCwgYzogJyMzNDk4ZGInIH0sXG4gICAgICB7IHg6IDY0LCB5OiA3NiwgYzogJyNlNzRjM2MnIH0sXG4gICAgICB7IHg6IDg2LCB5OiA3OCwgYzogJyMyZWNjNzEnIH0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IGcgb2YgZ2Vtcykge1xuICAgICAgY3R4LmZpbGxTdHlsZSA9IGcuYztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoZy54LCBnLnksIDcsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgfVxuICB9KTtcblxuICAvLyBTVEFSIChzdCArIGFyKVxuICBkcmF3SWNvbignaWNvbl9zdGFyJywgKGN0eCkgPT4ge1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0cm9rZTtcbiAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmZmQ1M2QnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEwOyBpKyspIHtcbiAgICAgIGNvbnN0IHIgPSBpICUgMiA9PT0gMCA/IDQ2IDogMjE7XG4gICAgICBjb25zdCBhID0gLU1hdGguUEkgLyAyICsgKGkgKiBNYXRoLlBJKSAvIDU7XG4gICAgICBjb25zdCB4ID0gNjQgKyBNYXRoLmNvcyhhKSAqIHI7XG4gICAgICBjb25zdCB5ID0gNjYgKyBNYXRoLnNpbihhKSAqIHI7XG4gICAgICBpZiAoaSA9PT0gMCkgY3R4Lm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgY3R4LmxpbmVUbyh4LCB5KTtcbiAgICB9XG4gICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIC8vIEN1dGUgZXllc1xuICAgIGN0eC5maWxsU3R5bGUgPSAnIzRhMmMxNyc7XG4gICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgIGN0eC5hcmMoNTQsIDY0LCA0LCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmFyYyg3NCwgNjQsIDQsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICB9KTtcblxuICAvLyBTVEFNUCAoc3QgKyBhbXApXG4gIGRyYXdJY29uKCdpY29uX3N0YW1wJywgKGN0eCkgPT4ge1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0cm9rZTtcbiAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmZmY5ZWInO1xuICAgIHJvdW5kUmVjdChjdHgsIDI0LCAyMCwgODAsIDg4LCA2KTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICAvLyBJbm5lciBhcnRcbiAgICBjdHguZmlsbFN0eWxlID0gJyM2ZWM2ZjUnO1xuICAgIGN0eC5maWxsUmVjdCgzNCwgMzAsIDYwLCA2OCk7XG4gICAgY3R4LnN0cm9rZVJlY3QoMzQsIDMwLCA2MCwgNjgpO1xuICAgIC8vIFN1biAmIGhpbGxzIGluc2lkZSBwb3N0YWdlIHN0YW1wXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZkNTRmJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmFyYyg1MiwgNDgsIDEwLCAwLCBNYXRoLlBJICogMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguZmlsbFN0eWxlID0gJyM1M2I4NWInO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDM0LCA5OCk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oNjQsIDYwLCA5NCwgOTgpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuICB9KTtcblxuICAvLyBTVE9ORSAoc3QgKyBvbmUpXG4gIGRyYXdJY29uKCdpY29uX3N0b25lJywgKGN0eCkgPT4ge1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0cm9rZTtcbiAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICBjdHguZmlsbFN0eWxlID0gJyM5YWE4YjMnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDIyLCA4NCk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oMTgsIDQ2LCA1MiwgMzQpO1xuICAgIGN0eC5xdWFkcmF0aWNDdXJ2ZVRvKDg4LCAyOCwgMTA0LCA1OCk7XG4gICAgY3R4LnF1YWRyYXRpY0N1cnZlVG8oMTEwLCA4NiwgODQsIDk2KTtcbiAgICBjdHgucXVhZHJhdGljQ3VydmVUbyg0NiwgMTAyLCAyMiwgODQpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICAvLyBIaWdobGlnaHQgZmFjZXRcbiAgICBjdHguZmlsbFN0eWxlID0gJyNjMmNlZDYnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHguZWxsaXBzZSg1NCwgNTIsIDIwLCAxMCwgLTAuMjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICB9KTtcblxuICAvLyBCTElNUCAoYmwgKyBpbXApXG4gIGRyYXdJY29uKCdpY29uX2JsaW1wJywgKGN0eCkgPT4ge1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IHN0cm9rZTtcbiAgICBjdHgubGluZVdpZHRoID0gNDtcbiAgICAvLyBGaW5zXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZTc0YzNjJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyg4NiwgNDIpOyBjdHgubGluZVRvKDEwOCwgMjgpOyBjdHgubGluZVRvKDEwNCwgNTQpOyBjdHguY2xvc2VQYXRoKCk7XG4gICAgY3R4LmZpbGwoKTsgY3R4LnN0cm9rZSgpO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDg2LCA3NCk7IGN0eC5saW5lVG8oMTA4LCA4OCk7IGN0eC5saW5lVG8oMTA0LCA2Mik7IGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpOyBjdHguc3Ryb2tlKCk7XG4gICAgLy8gR29uZG9sYVxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2YzOWMxMic7XG4gICAgcm91bmRSZWN0KGN0eCwgNDgsIDgyLCAyOCwgMTQsIDQpO1xuICAgIGN0eC5maWxsKCk7XG4gICAgY3R4LnN0cm9rZSgpO1xuICAgIC8vIEVudmVsb3BlXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjNThiNGYwJztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4LmVsbGlwc2UoNjAsIDU4LCA0NCwgMjYsIDAsIDAsIE1hdGguUEkgKiAyKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICAvLyBZZWxsb3cgc3RyaXBlXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZlMDY2JztcbiAgICBjdHguZmlsbFJlY3QoMjAsIDUyLCA4MCwgMTEpO1xuICAgIGN0eC5zdHJva2VSZWN0KDIwLCA1MiwgODAsIDExKTtcbiAgfSk7XG5cbiAgLy8gQkxPQ0sgKGJsICsgb2NrKVxuICBkcmF3SWNvbignaWNvbl9ibG9jaycsIChjdHgpID0+IHtcbiAgICBjdHguc3Ryb2tlU3R5bGUgPSBzdHJva2U7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgLy8gVG9wIGZhY2VcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmZjhhNjUnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDY0LCAyMik7XG4gICAgY3R4LmxpbmVUbygxMDQsIDQyKTtcbiAgICBjdHgubGluZVRvKDY0LCA2Mik7XG4gICAgY3R4LmxpbmVUbygyNCwgNDIpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICAvLyBMZWZ0IGZhY2VcbiAgICBjdHguZmlsbFN0eWxlID0gJyNmNDUxMWUnO1xuICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICBjdHgubW92ZVRvKDI0LCA0Mik7XG4gICAgY3R4LmxpbmVUbyg2NCwgNjIpO1xuICAgIGN0eC5saW5lVG8oNjQsIDEwNCk7XG4gICAgY3R4LmxpbmVUbygyNCwgODQpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICAvLyBSaWdodCBmYWNlXG4gICAgY3R4LmZpbGxTdHlsZSA9ICcjZDg0MzE1JztcbiAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgY3R4Lm1vdmVUbyg2NCwgNjIpO1xuICAgIGN0eC5saW5lVG8oMTA0LCA0Mik7XG4gICAgY3R4LmxpbmVUbygxMDQsIDg0KTtcbiAgICBjdHgubGluZVRvKDY0LCAxMDQpO1xuICAgIGN0eC5jbG9zZVBhdGgoKTtcbiAgICBjdHguZmlsbCgpO1xuICAgIGN0eC5zdHJva2UoKTtcbiAgICAvLyBMZXR0ZXIgJ0EnIG9uIGxlZnQgZmFjZVxuICAgIGN0eC5maWxsU3R5bGUgPSAnI2ZmZjhlNyc7XG4gICAgY3R4LmZvbnQgPSAnYm9sZCAyNHB4IHNhbnMtc2VyaWYnO1xuICAgIGN0eC50ZXh0QWxpZ24gPSAnY2VudGVyJztcbiAgICBjdHguZmlsbFRleHQoJ0EnLCA0NCwgODIpO1xuICB9KTtcbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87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QUNBLElBQUk7QUFBQSxNQUNGLE1BQU07QUFBQSxNQUNOLFVBQVU7QUFBQSxNQUNWLGFBQWE7QUFBQSxNQUNiLFlBQVk7QUFBQSxNQUNaLFdBQVc7QUFBQSxJQUNiO0FBQUEsSUFDQSxJQUFJO0FBQUEsTUFDRixNQUFNO0FBQUEsTUFDTixVQUFVO0FBQUEsTUFDVixhQUFhO0FBQUEsTUFDYixZQUFZO0FBQUEsTUFDWixXQUFXO0FBQUEsSUFDYjtBQUFBLEVBQ0Y7QUFFTyxNQUFNLFlBQXdDO0FBQUEsSUFDbkQsTUFBTSxFQUFFLElBQUksUUFBUSxNQUFNLFFBQVEsT0FBTyxNQUFNLE1BQU0sTUFBTSxVQUFVLFdBQVcsU0FBUyxZQUFZO0FBQUEsSUFDckcsTUFBTSxFQUFFLElBQUksUUFBUSxNQUFNLFFBQVEsT0FBTyxNQUFNLE1BQU0sTUFBTSxVQUFVLFdBQVcsU0FBUyxZQUFZO0FBQUEsSUFDckcsT0FBTyxFQUFFLElBQUksU0FBUyxNQUFNLFNBQVMsT0FBTyxNQUFNLE1BQU0sT0FBTyxVQUFVLFdBQVcsU0FBUyxhQUFhO0FBQUEsSUFDMUcsT0FBTyxFQUFFLElBQUksU0FBUyxNQUFNLFNBQVMsT0FBTyxNQUFNLE1BQU0sT0FBTyxVQUFVLFdBQVcsU0FBUyxhQUFhO0FBQUEsSUFDMUcsT0FBTyxFQUFFLElBQUksU0FBUyxNQUFNLFNBQVMsT0FBTyxNQUFNLE1BQU0sT0FBTyxVQUFVLFdBQVcsU0FBUyxhQUFhO0FBQUEsSUFDMUcsT0FBTyxFQUFFLElBQUksU0FBUyxNQUFNLFNBQVMsT0FBTyxNQUFNLE1BQU0sT0FBTyxVQUFVLFdBQVcsU0FBUyxhQUFhO0FBQUEsSUFDMUcsT0FBTyxFQUFFLElBQUksU0FBUyxNQUFNLFNBQVMsT0FBTyxNQUFNLE1BQU0sT0FBTyxVQUFVLFdBQVcsU0FBUyxhQUFhO0FBQUEsSUFDMUcsT0FBTyxFQUFFLElBQUksU0FBUyxNQUFNLFNBQVMsT0FBTyxNQUFNLE1BQU0sT0FBTyxVQUFVLFdBQVcsU0FBUyxhQUFhO0FBQUEsSUFDMUcsT0FBTyxFQUFFLElBQUksU0FBUyxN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QUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsWUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsWUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsWUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsVUFDbkI7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLFVBQ0UsT0FBTztBQUFBLFVBQ1AsUUFBUTtBQUFBLFlBQ04sRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsWUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsWUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsWUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsWUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsVUFDbkI7QUFBQSxRQUNGO0FBQUEsUUFDQTtBQUFBLFVBQ0UsT0FBTztBQUFBLFVBQ1AsUUFBUTtBQUFBLFlBQ04sRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsWUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsWUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsWUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsWUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsVUFDbkI7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLE1BQ0EsVUFBVTtBQUFBLFFBQ1IsRUFBRSxHQUFHLElBQUksR0FBRyxJQUFJO0FBQUEsUUFDaEIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJQUFJO0FBQUEsUUFDakIsRUFBRSxHQUFHLEtBQUssR0FBRyxJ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QUFPO0FBQUEsVUFDUCxRQUFRO0FBQUEsWUFDTixFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxZQUNqQixFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxZQUNqQixFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxZQUNqQixFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxVQUNuQjtBQUFBLFFBQ0Y7QUFBQSxRQUNBO0FBQUEsVUFDRSxPQUFPO0FBQUEsVUFDUCxRQUFRO0FBQUEsWUFDTixFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxZQUNqQixFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxZQUNqQixFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxZQUNqQixFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxVQUNuQjtBQUFBLFFBQ0Y7QUFBQSxRQUNBO0FBQUEsVUFDRSxPQUFPO0FBQUEsVUFDUCxRQUFRO0FBQUEsWUFDTixFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxZQUNqQixFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxZQUNqQixFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxZQUNqQixFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxVQUNuQjtBQUFBLFFBQ0Y7QUFBQSxRQUNBO0FBQUEsVUFDRSxPQUFPO0FBQUEsVUFDUCxRQUFRO0FBQUEsWUFDTixFQUFFLEdBQUcsTUFBTSxHQUFHLElBQUk7QUFBQSxZQUNsQixFQUFFLEdBQUcsTUFBTSxHQUFHLElBQUk7QUFBQSxZQUNsQixFQUFFLEdBQUcsTUFBTSxHQUFHLElBQUk7QUFBQSxZQUNsQixFQUFFLEdBQUcsTUFBTSxHQUFHLElBQUk7QUFBQSxVQUNwQjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsTUFDQSxVQUFVO0FBQUEsUUFDUixFQUFFLEdBQUcsSUFBSSxHQUFHLElBQUk7QUFBQSxRQUNoQixFQUFFLEdBQUcsS0FBSyxHQUFHLElBQUk7QUFBQSxRQUNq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QUFBLE1BQ1osSUFBSSxRQUFRO0FBQ1YsZUFBTyxVQUFVLGlCQUFpQjtBQUFBLE1BQ3BDO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGtCQUFVLElBQUksT0FBTztBQUFBLE1BQ3ZCO0FBQUEsTUFDQSxRQUFRO0FBQ04sa0JBQVUsU0FBUztBQUFBLE1BQ3JCO0FBQUEsTUFDQSxTQUFTO0FBQ1Asa0JBQVUsVUFBVTtBQUFBLE1BQ3RCO0FBQUEsTUFDQSxZQUFZO0FBQ1Ysa0JBQVUsVUFBVTtBQUFBLE1BQ3RCO0FBQUEsTUFDQSxXQUFXLE9BQWU7QUFDeEIsa0JBQVUsV0FBVyxLQUFLO0FBQUEsTUFDNUI7QUFBQSxNQUNBLFVBQVUsVUFBa0IsT0FBa0I7QUFDNUMsZUFBTyxVQUFVLGlCQUFpQixVQUFVLEtBQUs7QUFBQSxNQUNuRDtBQUFBLE1BQ0EsaUJBQWlCLE9BQWU7QUFDOUIsZUFBTyxVQUFVLHdCQUF3QixLQUFLO0FBQUEsTUFDaEQ7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssVUFBVTsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
