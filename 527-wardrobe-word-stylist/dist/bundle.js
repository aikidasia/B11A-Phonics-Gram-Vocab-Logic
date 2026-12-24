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

  // ../tmp/pf-build-phaser-shim-ulH1yz/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-ulH1yz/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser5 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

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
  var WardrobeAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "wardrobe_word_stylist_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load({
        bgm: "assets/audio/backstage_bgm.mp3",
        tag_click: "assets/audio/tag_click.wav",
        tag_pickup: "assets/audio/tag_pickup.wav",
        rail_rattle: "assets/audio/rail_rattle.wav",
        mirror_chime: "assets/audio/mirror_chime.wav",
        curtain_swoosh: "assets/audio/curtain_swoosh.wav",
        applause: "assets/audio/applause.wav",
        director_stamp: "assets/audio/director_stamp.wav"
      });
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.32, fadeMs: 600 });
      }
    }
    play(key, opts) {
      this.mgr.unlock();
      this.mgr.playSfx(key, opts);
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    toggleMute() {
      this.mgr.unlock();
      return this.mgr.toggleMute();
    }
  };
  var wardrobeAudio = new WardrobeAudio();

  // src/storage.ts
  var SAVE_KEY = "wardrobe_word_stylist_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestStarsByShow: {},
    showsCompleted: 0
  };
  var cachedSave = { ...DEFAULT_SAVE, bestStarsByShow: {} };
  async function hydrateSave() {
    const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
    const starsMap = {};
    if (raw && typeof raw.bestStarsByShow === "object" && raw.bestStarsByShow !== null) {
      for (const [k, v] of Object.entries(raw.bestStarsByShow)) {
        if (typeof v === "number" && Number.isFinite(v)) {
          starsMap[k] = Math.max(0, Math.min(3, Math.floor(v)));
        }
      }
    }
    cachedSave = {
      schemaVersion: 1,
      highScore: typeof raw?.highScore === "number" && Number.isFinite(raw.highScore) ? Math.max(0, Math.floor(raw.highScore)) : 0,
      bestStarsByShow: starsMap,
      showsCompleted: typeof raw?.showsCompleted === "number" && Number.isFinite(raw.showsCompleted) ? Math.max(0, Math.floor(raw.showsCompleted)) : 0
    };
    return cachedSave;
  }
  function getCachedSave() {
    return cachedSave;
  }
  async function recordShowCompletion(showId, score, stars) {
    const prevStars = cachedSave.bestStarsByShow[showId] ?? 0;
    cachedSave = {
      schemaVersion: 1,
      highScore: Math.max(cachedSave.highScore, Math.floor(score)),
      bestStarsByShow: {
        ...cachedSave.bestStarsByShow,
        [showId]: Math.max(prevStars, stars)
      },
      showsCompleted: cachedSave.showsCompleted + 1
    };
    await saveState(SAVE_KEY, cachedSave);
    return cachedSave;
  }

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const { width, height } = this.scale;
      this.cameras.main.setBackgroundColor("#1f1210");
      const titleText = this.add.text(width / 2, height / 2 - 28, "Wardrobe Word Stylist", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "30px",
        color: "#f7dfa4"
      }).setOrigin(0.5);
      const barBg = this.add.rectangle(width / 2, height / 2 + 18, 260, 14, 3875868).setStrokeStyle(2, 13212750);
      const barFill = this.add.rectangle(width / 2 - 126, height / 2 + 18, 0, 8, 15251803).setOrigin(0, 0.5);
      this.load.on("progress", (val) => {
        barFill.width = Math.max(4, Math.floor(252 * val));
      });
      this.load.once("complete", () => {
        titleText.setText("Opening Backstage...");
        barBg.setAlpha(0.7);
      });
      this.load.image("backstage_room", "assets/backgrounds/backstage_room.png");
      this.load.image("mannequin_base", "assets/sprites/mannequin_base.png");
      this.load.image("hint_mirror", "assets/sprites/hint_mirror.png");
      this.load.spritesheet("director_sheet", "assets/sprites/director_sheet_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.image("costume_hat", "assets/sprites/costume_hat.png");
      this.load.image("costume_cloak", "assets/sprites/costume_cloak.png");
      this.load.image("costume_gown", "assets/sprites/costume_gown.png");
      this.load.image("costume_boots", "assets/sprites/costume_boots.png");
      this.load.image("costume_mask", "assets/sprites/costume_mask.png");
      this.load.image("costume_satchel", "assets/sprites/costume_satchel.png");
      this.load.image("costume_vest", "assets/sprites/costume_vest.png");
    }
    async create() {
      await Promise.all([
        hydrateSave().catch(() => null),
        wardrobeAudio.preload().catch(() => null),
        (document.fonts?.ready ?? Promise.resolve()).catch(() => null)
      ]);
      this.scene.start("TitleScene");
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/types.ts
  var CATEGORY_ORDER = [
    "opinion",
    "size",
    "age",
    "shape",
    "color",
    "origin",
    "material"
  ];
  var CATEGORY_META = {
    opinion: {
      key: "opinion",
      label: "Opinion",
      shortLabel: "OPIN",
      rank: 0,
      colorHex: "#d95b70",
      colorNum: 14244720,
      example: "lovely, dazzling",
      tip: "What you think about it comes FIRST!"
    },
    size: {
      key: "size",
      label: "Size",
      shortLabel: "SIZE",
      rank: 1,
      colorHex: "#d98a2b",
      colorNum: 14256683,
      example: "tiny, enormous",
      tip: "How big or small it is follows Opinion."
    },
    age: {
      key: "age",
      label: "Age",
      shortLabel: "AGE",
      rank: 2,
      colorHex: "#6c9c43",
      colorNum: 7117891,
      example: "old, ancient, new",
      tip: "How old it is goes right after Size."
    },
    shape: {
      key: "shape",
      label: "Shape",
      shortLabel: "SHAPE",
      rank: 3,
      colorHex: "#2f8f96",
      colorNum: 3116950,
      example: "round, wide, pointed",
      tip: "Its outline or shape sits between Age and Color."
    },
    color: {
      key: "color",
      label: "Color",
      shortLabel: "COLOR",
      rank: 4,
      colorHex: "#4373c9",
      colorNum: 4420553,
      example: "blue, crimson, golden",
      tip: "Color comes after Shape and before Origin."
    },
    origin: {
      key: "origin",
      label: "Origin",
      shortLabel: "ORIG",
      rank: 5,
      colorHex: "#8654b8",
      colorNum: 8803512,
      example: "French, Italian, royal",
      tip: "Where it comes from sits right before Material."
    },
    material: {
      key: "material",
      label: "Material",
      shortLabel: "MATL",
      rank: 6,
      colorHex: "#b85c38",
      colorNum: 12082232,
      example: "velvet, silk, wooden",
      tip: "What it is made of ALWAYS hugs the noun!"
    }
  };

  // src/data/costumes.ts
  var SHOWS = [
    {
      id: "midnight_masquerade",
      index: 0,
      title: "The Midnight Masquerade",
      subtitle: "Act I \u2022 Opening Gala",
      costumes: [
        {
          id: "mm_1",
          determiner: "a",
          noun: "hat",
          spriteKey: "costume_hat",
          tintColor: 6065632,
          sizeScale: 1.08,
          adjectives: [
            { word: "charming", category: "opinion" },
            { word: "tall", category: "size" },
            { word: "blue", category: "color" },
            { word: "felt", category: "material" }
          ],
          scriptTitle: "Act I, Scene 1 \u2022 The Arrival",
          scriptClue: 'The stagehand whispers: "Our hero needs a delightful sky-tinted felt topper that stands high above the crowd!"',
          applauseLine: "Dashing! The feathered brim steals the spotlight!"
        },
        {
          id: "mm_2",
          determiner: "a",
          noun: "cloak",
          spriteKey: "costume_cloak",
          tintColor: 12864350,
          sizeScale: 1.06,
          adjectives: [
            { word: "magnificent", category: "opinion" },
            { word: "long", category: "size" },
            { word: "crimson", category: "color" },
            { word: "velvet", category: "material" }
          ],
          scriptTitle: "Act I, Scene 2 \u2022 Balcony Entrance",
          scriptClue: 'Script note: "Sweeping dramatically across the floorboards in rich red plush fabric\u2014truly grand!"',
          applauseLine: "Magnificent! Every velvet fold shimmers under the lights!"
        },
        {
          id: "mm_3",
          determiner: "a",
          noun: "mask",
          spriteKey: "costume_mask",
          tintColor: 15122778,
          sizeScale: 0.94,
          adjectives: [
            { word: "lovely", category: "opinion" },
            { word: "antique", category: "age" },
            { word: "golden", category: "color" },
            { word: "Italian", category: "origin" },
            { word: "porcelain", category: "material" }
          ],
          scriptTitle: "Act I, Scene 3 \u2022 Masked Waltz",
          scriptClue: 'Script note: "A treasured heirloom from Venice, gleaming gold and delicate as fine china."',
          applauseLine: "Bellissimo! A true Venetian masquerade masterpiece!"
        },
        {
          id: "mm_4",
          determiner: "a",
          noun: "vest",
          spriteKey: "costume_vest",
          tintColor: 5023352,
          sizeScale: 1,
          adjectives: [
            { word: "dapper", category: "opinion" },
            { word: "fitted", category: "shape" },
            { word: "emerald", category: "color" },
            { word: "English", category: "origin" },
            { word: "silk", category: "material" }
          ],
          scriptTitle: "Act II, Scene 1 \u2022 The Parlor",
          scriptClue: 'Script note: "Tailored neatly in London from glossy green fabric for our sharpest gentleman."',
          applauseLine: "Splendid tailoring! Crisp seams and emerald sheen!"
        },
        {
          id: "mm_5",
          determiner: "a",
          noun: "gown",
          spriteKey: "costume_gown",
          tintColor: 10188502,
          sizeScale: 1.04,
          adjectives: [
            { word: "stunning", category: "opinion" },
            { word: "large", category: "size" },
            { word: "vintage", category: "age" },
            { word: "flowing", category: "shape" },
            { word: "lavender", category: "color" },
            { word: "French", category: "origin" },
            { word: "lace", category: "material" }
          ],
          scriptTitle: "Act II, Finale \u2022 Grand Ballroom",
          scriptClue: 'Script note: "Our showstopping Parisian heirloom! Every single Royal Order peg is needed for this finale!"',
          applauseLine: "STANDING OVATION! All seven adjective pegs in royal harmony!"
        }
      ]
    },
    {
      id: "clockwork_opera",
      index: 1,
      title: "The Clockwork Opera",
      subtitle: "Act II \u2022 Backstage Mystery",
      costumes: [
        {
          id: "co_1",
          determiner: "a",
          noun: "satchel",
          spriteKey: "costume_satchel",
          tintColor: 12089931,
          sizeScale: 0.9,
          adjectives: [
            { word: "sturdy", category: "opinion" },
            { word: "small", category: "size" },
            { word: "old", category: "age" },
            { word: "leather", category: "material" }
          ],
          scriptTitle: "Act I, Scene 1 \u2022 The Courier",
          scriptClue: 'Script note: "The messenger carries secret blueprints in a compact, well-worn hide bag."',
          applauseLine: "Spot on! Ready for a midnight rooftop delivery!"
        },
        {
          id: "co_2",
          determiner: "two",
          noun: "boots",
          spriteKey: "costume_boots",
          tintColor: 7109260,
          sizeScale: 1.08,
          adjectives: [
            { word: "shiny", category: "opinion" },
            { word: "tall", category: "size" },
            { word: "new", category: "age" },
            { word: "silver", category: "color" },
            { word: "suede", category: "material" }
          ],
          scriptTitle: "Act I, Scene 2 \u2022 Bell Tower Steps",
          scriptClue: 'Script note: "Fresh from the cobbler\u2014gleaming metallic-toned tall boots for the lead tenor!"',
          applauseLine: "Bravo! Those boots could march across any stage!"
        },
        {
          id: "co_3",
          determiner: "a",
          noun: "hat",
          spriteKey: "costume_hat",
          tintColor: 14256714,
          sizeScale: 1,
          adjectives: [
            { word: "quirky", category: "opinion" },
            { word: "wide", category: "shape" },
            { word: "amber", category: "color" },
            { word: "Swiss", category: "origin" },
            { word: "wool", category: "material" }
          ],
          scriptTitle: "Act II, Scene 1 \u2022 Watchmaker Shop",
          scriptClue: 'Script note: "An eccentric warm-orange alpine hat spun from cozy fleece with a broad brim."',
          applauseLine: "Marvelous! Right on time like Swiss clockwork!"
        },
        {
          id: "co_4",
          determiner: "a",
          noun: "cloak",
          spriteKey: "costume_cloak",
          tintColor: 4938910,
          sizeScale: 1.08,
          adjectives: [
            { word: "mysterious", category: "opinion" },
            { word: "huge", category: "size" },
            { word: "ancient", category: "age" },
            { word: "indigo", category: "color" },
            { word: "Scottish", category: "origin" },
            { word: "linen", category: "material" }
          ],
          scriptTitle: "Act II, Scene 3 \u2022 Foggy Pier",
          scriptClue: 'Script note: "Woven centuries ago in the Highlands\u2014an oversized midnight-blue cape of woven flax."',
          applauseLine: "Dramatic! The audience gasped as the cape swirled!"
        },
        {
          id: "co_5",
          determiner: "a",
          noun: "satchel",
          spriteKey: "costume_satchel",
          tintColor: 5413288,
          sizeScale: 0.88,
          adjectives: [
            { word: "precious", category: "opinion" },
            { word: "tiny", category: "size" },
            { word: "old", category: "age" },
            { word: "square", category: "shape" },
            { word: "teal", category: "color" },
            { word: "Japanese", category: "origin" },
            { word: "cotton", category: "material" }
          ],
          scriptTitle: "Act III, Finale \u2022 The Golden Gear",
          scriptClue: 'Script note: "Inside this boxy miniature treasure pouch from Kyoto lies the final key!"',
          applauseLine: "ENCORE! All seven Royal Order tags clicked like gears!"
        }
      ]
    },
    {
      id: "royal_garden_gala",
      index: 2,
      title: "The Royal Garden Gala",
      subtitle: "Act III \u2022 Grand Encore",
      costumes: [
        {
          id: "rg_1",
          determiner: "a",
          noun: "vest",
          spriteKey: "costume_vest",
          tintColor: 15120460,
          sizeScale: 1,
          adjectives: [
            { word: "elegant", category: "opinion" },
            { word: "modern", category: "age" },
            { word: "golden", category: "color" },
            { word: "satin", category: "material" }
          ],
          scriptTitle: "Act I, Scene 1 \u2022 Rose Hedge",
          scriptClue: 'Script note: "A sleek contemporary waistcoat gleaming like morning sunshine in smooth sheen."',
          applauseLine: "Radiant! The spotlight loves that satin sheen!"
        },
        {
          id: "rg_2",
          determiner: "a",
          noun: "mask",
          spriteKey: "costume_mask",
          tintColor: 14710166,
          sizeScale: 0.96,
          adjectives: [
            { word: "graceful", category: "opinion" },
            { word: "oval", category: "shape" },
            { word: "rose", category: "color" },
            { word: "Spanish", category: "origin" },
            { word: "paper", category: "material" }
          ],
          scriptTitle: "Act I, Scene 3 \u2022 Lantern Pavilion",
          scriptClue: 'Script note: "Delicately crafted in Madrid from sculpted petal-pink sheets."',
          applauseLine: "Exquisite! Graceful as a garden butterfly!"
        },
        {
          id: "rg_3",
          determiner: "two",
          noun: "boots",
          spriteKey: "costume_boots",
          tintColor: 6067804,
          sizeScale: 0.92,
          adjectives: [
            { word: "cozy", category: "opinion" },
            { word: "short", category: "size" },
            { word: "curved", category: "shape" },
            { word: "moss", category: "color" },
            { word: "Irish", category: "origin" },
            { word: "felt", category: "material" }
          ],
          scriptTitle: "Act II, Scene 2 \u2022 Secret Orchard",
          scriptClue: 'Script note: "The garden sprite dances in low, curved woodland-green boots from Dublin."',
          applauseLine: "Charming! Light on the stage boards and full of whimsy!"
        },
        {
          id: "rg_4",
          determiner: "a",
          noun: "gown",
          spriteKey: "costume_gown",
          tintColor: 5678025,
          sizeScale: 1.05,
          adjectives: [
            { word: "radiant", category: "opinion" },
            { word: "grand", category: "size" },
            { word: "new", category: "age" },
            { word: "sky-blue", category: "color" },
            { word: "Greek", category: "origin" },
            { word: "silk", category: "material" }
          ],
          scriptTitle: "Act II, Scene 4 \u2022 Fountain Waltz",
          scriptClue: 'Script note: "Freshly sewn in Athens\u2014a majestic pale-blue dress that floats like water."',
          applauseLine: "Breathtaking! The fountain lights dance across the silk!"
        },
        {
          id: "rg_5",
          determiner: "a",
          noun: "hat",
          spriteKey: "costume_hat",
          tintColor: 14244205,
          sizeScale: 1.06,
          adjectives: [
            { word: "dazzling", category: "opinion" },
            { word: "giant", category: "size" },
            { word: "antique", category: "age" },
            { word: "round", category: "shape" },
            { word: "scarlet", category: "color" },
            { word: "French", category: "origin" },
            { word: "velvet", category: "material" }
          ],
          scriptTitle: "Act III, Finale \u2022 Royal Curtain Call",
          scriptClue: 'Script note: "The crowning jewel of the entire theater\u2014all seven categories in perfect Royal Order!"',
          applauseLine: "TRIUMPH! Opening night is officially a smash hit!"
        }
      ]
    }
  ];
  function formatDeterminer(baseDet, firstWord) {
    if (baseDet !== "a" && baseDet !== "an") return baseDet;
    if (!firstWord) return baseDet;
    const ch = firstWord.trim().toLowerCase()[0];
    const isVowel = ch === "a" || ch === "e" || ch === "i" || ch === "o" || ch === "u";
    return isVowel ? "an" : "a";
  }
  function buildCorrectPhrase(puzzle) {
    const ordered = [...puzzle.adjectives].sort(
      (a, b) => CATEGORY_META[a.category].rank - CATEGORY_META[b.category].rank
    );
    const det = formatDeterminer(puzzle.determiner, ordered[0]?.word ?? puzzle.noun);
    return `${det} ${ordered.map((a) => a.word).join(" ")} ${puzzle.noun}`;
  }
  function scrambleAdjectives(puzzle) {
    const n = puzzle.adjectives.length;
    const indices = Array.from({ length: n }, (_, i) => i);
    let seed = 0;
    for (let i = 0; i < puzzle.id.length; i++) {
      seed = seed * 31 + puzzle.id.charCodeAt(i) >>> 0;
    }
    const nextRand = () => {
      seed = seed * 1664525 + 1013904223 >>> 0;
      return seed / 4294967295;
    };
    for (let attempt = 0; attempt < 12; attempt++) {
      for (let i = n - 1; i > 0; i--) {
        const j = Math.floor(nextRand() * (i + 1));
        [indices[i], indices[j]] = [indices[j], indices[i]];
      }
      const isSorted = indices.every((val, idx) => val === idx);
      if (!isSorted) return indices;
    }
    if (n >= 2) {
      [indices[0], indices[n - 1]] = [indices[n - 1], indices[0]];
    }
    return indices;
  }

  // src/gameState.ts
  var sharedGameState = {
    screen: "title",
    score: 0,
    lives: 3,
    showIndex: 0,
    costumeIndex: 0,
    totalCostumes: 5,
    costumeSolved: false,
    hintsUsed: 0,
    firstTryCount: 0,
    stars: 0,
    player: {
      placedWords: [],
      targetOrder: [],
      noun: ""
    }
  };
  function patchGameState(partial) {
    Object.assign(sharedGameState, partial);
  }

  // src/scenes/TitleScene.ts
  var TitleScene = class extends import_phaser2.default.Scene {
    selectedShow = 0;
    starting = false;
    rootContainer;
    onResizeBound;
    constructor() {
      super({ key: "TitleScene" });
    }
    init(data) {
      this.starting = false;
      if (typeof data?.showIndex === "number") {
        this.selectedShow = import_phaser2.default.Math.Clamp(data.showIndex, 0, SHOWS.length - 1);
      }
    }
    create() {
      patchGameState({
        screen: "title",
        showIndex: this.selectedShow,
        costumeIndex: 0,
        costumeSolved: false
      });
      this.buildLayout();
      this.onResizeBound = () => {
        if (!this.scene.isActive("TitleScene")) return;
        this.buildLayout();
      };
      this.scale.on("resize", this.onResizeBound);
      this.input.keyboard?.on("keydown-ENTER", () => this.beginShow());
      this.input.keyboard?.on("keydown-SPACE", () => this.beginShow());
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
        this.input.keyboard?.removeAllListeners();
      });
    }
    buildLayout() {
      this.rootContainer?.destroy(true);
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 500 || w < 720;
      const root = this.add.container(0, 0);
      this.rootContainer = root;
      const bg = this.add.image(w / 2, h / 2, "backstage_room");
      const bgScale = Math.max(w / bg.width, h / bg.height);
      bg.setScale(bgScale);
      root.add(bg);
      const vignette = this.add.rectangle(w / 2, h / 2, w, h, 1444360, 0.42);
      root.add(vignette);
      const spotX = compact ? w * 0.14 : w * 0.17;
      const spotGfx = this.add.graphics();
      spotGfx.fillStyle(16770984, 0.14);
      spotGfx.fillTriangle(spotX, 0, spotX - w * 0.14, h, spotX + w * 0.14, h);
      root.add(spotGfx);
      const manScale = Math.min(h * 0.62 / 420, w * 0.17 / 128);
      const mannequin = this.add.image(spotX, h * 0.62, "mannequin_base").setScale(manScale).setOrigin(0.5, 0.5);
      root.add(mannequin);
      const cloak = this.add.image(spotX, h * 0.495, "costume_cloak").setScale(manScale * 0.64).setTint(13126497).setOrigin(0.5, 0.32);
      root.add(cloak);
      this.tweens.add({
        targets: [mannequin, cloak],
        y: "+=5",
        duration: 2100,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut"
      });
      const mirrorX = compact ? w * 0.86 : w * 0.83;
      const mirrorScale = Math.min(h * 0.46 / 360, w * 0.18 / 256);
      const mirror = this.add.image(mirrorX, h * 0.64, "hint_mirror").setScale(mirrorScale).setOrigin(0.5, 0.5);
      root.add(mirror);
      this.createMuteButton(root, w - 44, 28);
      const cardW = Math.min(w * (compact ? 0.72 : 0.56), 660);
      const cardH = Math.min(h * (compact ? 0.86 : 0.68), 445);
      const cx = w / 2;
      const cy = h / 2 + (compact ? 4 : 6);
      const cardShadow = this.add.rectangle(cx + 4, cy + 6, cardW, cardH, 722180, 0.55).setOrigin(0.5);
      root.add(cardShadow);
      const cardBg = this.add.graphics();
      cardBg.fillStyle(2955284, 0.94);
      cardBg.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);
      cardBg.lineStyle(3, 14264398, 1);
      cardBg.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);
      cardBg.lineStyle(1, 9200171, 0.7);
      cardBg.strokeRoundedRect(cx - cardW / 2 + 7, cy - cardH / 2 + 7, cardW - 14, cardH - 14, 13);
      root.add(cardBg);
      const topY = cy - cardH / 2;
      const eyebrow = this.add.text(cx, topY + (compact ? 22 : 30), "BACKSTAGE GRAMMAR THEATER \u2022 GRADES 4\u20135", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "11px" : "13px",
        color: "#e8c474",
        letterSpacing: 1.5
      }).setOrigin(0.5);
      root.add(eyebrow);
      const titleSize = compact ? Math.max(24, Math.min(34, cardW * 0.065)) : Math.min(44, cardW * 0.072);
      const title = this.add.text(cx, topY + (compact ? 52 : 72), "Wardrobe Word Stylist", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: `${Math.round(titleSize)}px`,
        color: "#fff4d6",
        stroke: "#3a1a10",
        strokeThickness: 5
      }).setOrigin(0.5);
      root.add(title);
      const subtitle = this.add.text(
        cx,
        topY + (compact ? 82 : 112),
        "Slide adjective tags onto the hanger rail in Royal Order to dress the mannequin!",
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "12px" : "15px",
          color: "#edd9b7",
          align: "center",
          wordWrap: { width: cardW - 48 }
        }
      ).setOrigin(0.5);
      root.add(subtitle);
      const pegY = topY + (compact ? 120 : 162);
      const pegGap = compact ? 4 : 6;
      const totalPegW = cardW - 44;
      const pegW = (totalPegW - pegGap * 6) / 7;
      const pegH = compact ? 28 : 34;
      const pegStartX = cx - totalPegW / 2 + pegW / 2;
      CATEGORY_ORDER.forEach((cat, idx) => {
        const meta = CATEGORY_META[cat];
        const px = pegStartX + idx * (pegW + pegGap);
        const pill = this.add.graphics();
        pill.fillStyle(meta.colorNum, 1);
        pill.fillRoundedRect(px - pegW / 2, pegY - pegH / 2, pegW, pegH, 7);
        pill.lineStyle(1.5, 16774100, 0.65);
        pill.strokeRoundedRect(px - pegW / 2, pegY - pegH / 2, pegW, pegH, 7);
        root.add(pill);
        const label = this.add.text(px, pegY, compact ? meta.shortLabel : meta.label, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "10px" : "12px",
          color: "#ffffff",
          stroke: "#1a0c09",
          strokeThickness: 2
        }).setOrigin(0.5);
        root.add(label);
      });
      const save = getCachedSave();
      const showRowY = topY + (compact ? 174 : 238);
      const showLabel = this.add.text(cx, showRowY - (compact ? 26 : 34), "Choose Tonight\u2019s Show:", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "12px" : "14px",
        color: "#e6c88a"
      }).setOrigin(0.5);
      root.add(showLabel);
      const pillGap = 10;
      const pillW = (cardW - 56 - pillGap * 2) / 3;
      const pillH = compact ? 54 : 72;
      const pillStartX = cx - (cardW - 56) / 2 + pillW / 2;
      SHOWS.forEach((show, idx) => {
        const px = pillStartX + idx * (pillW + pillGap);
        const isSelected = idx === this.selectedShow;
        const earnedStars = save.bestStarsByShow[show.id] ?? 0;
        const btn = this.add.container(px, showRowY + (compact ? 8 : 14));
        const g = this.add.graphics();
        g.fillStyle(isSelected ? 6039332 : 3875356, 1);
        g.fillRoundedRect(-pillW / 2, -pillH / 2, pillW, pillH, 10);
        g.lineStyle(isSelected ? 2.5 : 1.5, isSelected ? 15909978 : 9069635, 1);
        g.strokeRoundedRect(-pillW / 2, -pillH / 2, pillW, pillH, 10);
        const t1 = this.add.text(0, compact ? -13 : -17, `Show ${idx + 1}`, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: compact ? "13px" : "16px",
          color: isSelected ? "#ffe599" : "#e6cfb0"
        }).setOrigin(0.5);
        const shortTitle = show.title.replace(/^The /, "");
        const t2 = this.add.text(0, compact ? 3 : 3, shortTitle, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "10px" : "11px",
          color: "#f2e2c7",
          align: "center",
          wordWrap: { width: pillW - 10 }
        }).setOrigin(0.5);
        const starStr = earnedStars > 0 ? "\u2605".repeat(earnedStars) + "\u2606".repeat(3 - earnedStars) : "\u2606\u2606\u2606";
        const t3 = this.add.text(0, compact ? 18 : 23, starStr, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "11px" : "13px",
          color: earnedStars > 0 ? "#f5c84c" : "#8a7258"
        }).setOrigin(0.5);
        btn.add([g, t1, t2, t3]);
        btn.setSize(pillW, pillH);
        btn.setInteractive({ useHandCursor: true });
        btn.on("pointerdown", () => {
          wardrobeAudio.unlockAndStartBgm();
          wardrobeAudio.play("tag_click", { rate: 1.05 });
          this.selectedShow = idx;
          this.buildLayout();
        });
        root.add(btn);
      });
      const ctaY = cy + cardH / 2 - (compact ? 42 : 58);
      const ctaW = Math.min(260, cardW - 60);
      const ctaH = compact ? 44 : 52;
      const cta = this.add.container(cx, ctaY);
      const ctaG = this.add.graphics();
      const drawCta = (hover) => {
        ctaG.clear();
        ctaG.fillStyle(hover ? 15910236 : 14394683, 1);
        ctaG.fillRoundedRect(-ctaW / 2, -ctaH / 2, ctaW, ctaH, 12);
        ctaG.lineStyle(2.5, 16774351, 0.9);
        ctaG.strokeRoundedRect(-ctaW / 2, -ctaH / 2, ctaW, ctaH, 12);
      };
      drawCta(false);
      const ctaLabel = this.add.text(0, 0, "Open Backstage", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: compact ? "20px" : "24px",
        color: "#2b1209"
      }).setOrigin(0.5);
      cta.add([ctaG, ctaLabel]);
      cta.setSize(ctaW, ctaH);
      cta.setInteractive({ useHandCursor: true });
      cta.on("pointerover", () => {
        drawCta(true);
        cta.setScale(1.03);
      });
      cta.on("pointerout", () => {
        drawCta(false);
        cta.setScale(1);
      });
      cta.on("pointerdown", () => {
        this.beginShow();
      });
      root.add(cta);
      if (save.highScore > 0) {
        const hs = this.add.text(cx, ctaY + ctaH / 2 + (compact ? 11 : 15), `Best Show Score: ${save.highScore}`, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "12px",
          color: "#d9bc8b"
        }).setOrigin(0.5);
        root.add(hs);
      }
    }
    createMuteButton(parent, x, y) {
      const btn = this.add.container(x, y);
      const bg = this.add.graphics();
      bg.fillStyle(2955284, 0.9);
      bg.fillRoundedRect(-32, -18, 64, 36, 9);
      bg.lineStyle(1.5, 14264398, 0.9);
      bg.strokeRoundedRect(-32, -18, 64, 36, 9);
      const txt = this.add.text(0, 0, wardrobeAudio.isMuted() ? "\u266A Off" : "\u266A On", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "13px",
        color: "#fff1d0"
      }).setOrigin(0.5);
      btn.add([bg, txt]);
      btn.setSize(64, 36);
      btn.setInteractive({ useHandCursor: true });
      btn.on("pointerdown", () => {
        const muted = wardrobeAudio.toggleMute();
        txt.setText(muted ? "\u266A Off" : "\u266A On");
      });
      parent.add(btn);
    }
    beginShow(overrideIndex) {
      if (this.starting) return;
      this.starting = true;
      const idx = typeof overrideIndex === "number" ? overrideIndex : this.selectedShow;
      wardrobeAudio.unlockAndStartBgm();
      wardrobeAudio.play("curtain_swoosh", { volume: 0.7 });
      this.scene.start("WardrobeScene", { showIndex: import_phaser2.default.Math.Clamp(idx, 0, SHOWS.length - 1) });
    }
  };

  // src/scenes/WardrobeScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var GARMENT_OFFSETS = {
    costume_hat: { dyRatio: -0.39, scaleMul: 0.42 },
    costume_cloak: { dyRatio: -0.02, scaleMul: 0.56 },
    costume_gown: { dyRatio: 0.04, scaleMul: 0.62 },
    costume_boots: { dyRatio: 0.37, scaleMul: 0.36 },
    costume_mask: { dyRatio: -0.25, scaleMul: 0.24 },
    costume_satchel: { dyRatio: 0.09, scaleMul: 0.34, dxRatio: 0.09 },
    costume_vest: { dyRatio: -0.1, scaleMul: 0.39 }
  };
  var WardrobeScene = class extends import_phaser3.default.Scene {
    show;
    showIndex = 0;
    costumeIndex = 0;
    puzzle;
    // Per-show run state
    totalScore = 0;
    records = [];
    totalHintsUsed = 0;
    // Per-costume state
    trayOrder = [];
    // canonical indices currently in tray
    railSlots = [];
    // length = puzzle.adjectives.length
    selectedRailSlot = null;
    attemptsThisCostume = 0;
    hintsThisCostume = 0;
    costumeSolved = false;
    revealCategories = false;
    wrongSlots = /* @__PURE__ */ new Set();
    feedbackMessage = "";
    feedbackTone = "neutral";
    showRulesModal = false;
    // Display objects
    rootContainer;
    railContainer;
    modalContainer;
    leftCurtain;
    rightCurtain;
    garmentSprite;
    mannequinSprite;
    spotlightGfx;
    mirrorSprite;
    slotRects = [];
    tagVisuals = [];
    currentLayout;
    // Dragging state
    draggingTag = null;
    dragStartX = 0;
    dragStartY = 0;
    isDraggingMoved = false;
    onResizeBound;
    constructor() {
      super({ key: "WardrobeScene" });
    }
    init(data) {
      this.showIndex = import_phaser3.default.Math.Clamp(data?.showIndex ?? 0, 0, SHOWS.length - 1);
      this.show = SHOWS[this.showIndex];
      this.costumeIndex = 0;
      this.totalScore = 0;
      this.records = [];
      this.totalHintsUsed = 0;
      this.showRulesModal = false;
    }
    create() {
      this.loadCostume(0);
      this.onResizeBound = () => {
        if (!this.scene.isActive("WardrobeScene")) return;
        this.rebuildUI();
      };
      this.scale.on("resize", this.onResizeBound);
      this.input.on("pointermove", (pointer) => {
        if (!this.draggingTag || this.costumeSolved) return;
        const dist = import_phaser3.default.Math.Distance.Between(
          this.dragStartX,
          this.dragStartY,
          pointer.x,
          pointer.y
        );
        if (dist > 7) {
          this.isDraggingMoved = true;
        }
        if (this.isDraggingMoved) {
          this.draggingTag.container.setPosition(pointer.x, pointer.y);
          this.draggingTag.container.setDepth(500);
          this.draggingTag.container.setScale(1.06);
        }
      });
      this.input.on("pointerup", (pointer) => {
        if (!this.draggingTag) return;
        const tag = this.draggingTag;
        this.draggingTag = null;
        if (this.isDraggingMoved) {
          this.isDraggingMoved = false;
          this.handleTagDrop(tag, pointer.x, pointer.y);
        } else {
          this.handleTagClick(tag);
        }
      });
      this.input.keyboard?.on("keydown-ENTER", () => {
        if (this.showRulesModal) {
          this.showRulesModal = false;
          this.rebuildUI();
          return;
        }
        if (this.costumeSolved) {
          this.advanceCostume();
        } else if (this.isRailFull()) {
          this.checkOrder();
        }
      });
      this.input.keyboard?.on("keydown-BACKSPACE", () => {
        if (this.costumeSolved || this.showRulesModal) return;
        for (let i = this.railSlots.length - 1; i >= 0; i--) {
          if (this.railSlots[i] !== null) {
            this.returnSlotToTray(i);
            break;
          }
        }
      });
      this.input.keyboard?.on("keydown-H", () => {
        if (!this.costumeSolved && !this.showRulesModal) {
          this.triggerHintMirror();
        }
      });
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
        this.input.removeAllListeners();
        this.input.keyboard?.removeAllListeners();
      });
    }
    loadCostume(index) {
      this.costumeIndex = index;
      this.puzzle = this.show.costumes[index];
      this.trayOrder = scrambleAdjectives(this.puzzle);
      this.railSlots = Array(this.puzzle.adjectives.length).fill(null);
      this.selectedRailSlot = null;
      this.attemptsThisCostume = 0;
      this.hintsThisCostume = 0;
      this.costumeSolved = false;
      this.revealCategories = false;
      this.wrongSlots.clear();
      this.feedbackMessage = "Drag or tap adjective tags onto the hanger rail in Royal Order, then press Dress Mannequin!";
      this.feedbackTone = "neutral";
      this.syncExternalState();
      this.rebuildUI();
    }
    syncExternalState() {
      const placedWords = this.railSlots.map(
        (idx) => idx === null ? null : this.puzzle.adjectives[idx].word
      );
      const targetOrder = this.puzzle.adjectives.map((a) => a.word);
      patchGameState({
        screen: "playing",
        score: this.totalScore,
        lives: 3,
        showIndex: this.showIndex,
        costumeIndex: this.costumeIndex,
        totalCostumes: this.show.costumes.length,
        costumeSolved: this.costumeSolved,
        hintsUsed: this.totalHintsUsed,
        firstTryCount: this.records.filter((r) => r.firstTry).length,
        player: {
          placedWords,
          targetOrder,
          noun: this.puzzle.noun
        }
      });
    }
    computeLayout(w, h) {
      const compact = h < 500 || w < 760;
      const topH = compact ? 38 : 48;
      const padX = compact ? 10 : 18;
      const usableH = h - topH - 12;
      const trayH = compact ? Math.max(66, usableH * 0.21) : Math.max(88, Math.min(106, usableH * 0.17));
      const railH = compact ? Math.max(76, usableH * 0.24) : Math.max(106, Math.min(126, usableH * 0.21));
      const legendH = compact ? 24 : 32;
      const upperH = Math.max(120, usableH - trayH - railH - legendH - (compact ? 14 : 24));
      const upperTop = topH + (compact ? 4 : 8);
      const legendY = upperTop + upperH + (compact ? 14 : 18);
      const railY = legendY + legendH / 2 + railH / 2 + (compact ? 4 : 8);
      const trayY = railY + railH / 2 + trayH / 2 + (compact ? 4 : 8);
      const stageW = Math.min(compact ? w * 0.34 : w * 0.35, 420);
      const stageX = padX;
      const rightX = stageX + stageW + (compact ? 10 : 16);
      const rightW = w - rightX - padX;
      return {
        w,
        h,
        compact,
        topH,
        stageX,
        stageY: upperTop,
        stageW,
        stageH: upperH,
        rightX,
        rightW,
        upperTop,
        upperH,
        legendY,
        railY,
        railH,
        trayY,
        trayH
      };
    }
    rebuildUI() {
      this.rootContainer?.destroy(true);
      this.modalContainer?.destroy(true);
      this.tagVisuals = [];
      this.slotRects = [];
      const layout = this.computeLayout(this.scale.width, this.scale.height);
      this.currentLayout = layout;
      const { w, h, compact } = layout;
      const root = this.add.container(0, 0);
      this.rootContainer = root;
      const bg = this.add.image(w / 2, h / 2, "backstage_room");
      bg.setScale(Math.max(w / bg.width, h / bg.height));
      root.add(bg);
      root.add(this.add.rectangle(w / 2, h / 2, w, h, 1444360, 0.34));
      this.buildTopHud(root, layout);
      this.buildMannequinStage(root, layout);
      this.buildPropsPanel(root, layout);
      this.buildCategoryLegend(root, layout);
      this.buildHangerRail(root, layout);
      this.buildTrayAndActions(root, layout);
      if (this.showRulesModal) {
        this.buildRulesModal(w, h, compact);
      }
    }
    buildTopHud(root, l) {
      const { w, topH, compact } = l;
      const bar = this.add.graphics();
      bar.fillStyle(2495248, 0.94);
      bar.fillRect(0, 0, w, topH);
      bar.lineStyle(2, 13079874, 0.9);
      bar.lineBetween(0, topH, w, topH);
      root.add(bar);
      const cy = topH / 2;
      const pad = compact ? 10 : 16;
      const progText = `Show ${this.showIndex + 1} \u2022 Costume ${this.costumeIndex + 1}/${this.show.costumes.length}`;
      root.add(
        this.add.text(pad, cy, progText, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "12px" : "15px",
          color: "#ffe5a3"
        }).setOrigin(0, 0.5)
      );
      const scoreX = pad + (compact ? 168 : 215);
      root.add(
        this.add.text(scoreX, cy, `Score: ${this.totalScore}`, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "12px" : "15px",
          color: "#9ee09e"
        }).setOrigin(0, 0.5)
      );
      if (w >= 760) {
        root.add(
          this.add.text(w / 2, cy, this.show.title, {
            fontFamily: "Spectral, Georgia, serif",
            fontSize: compact ? "15px" : "20px",
            color: "#fff4d6"
          }).setOrigin(0.5)
        );
      }
      const btnH = compact ? 28 : 32;
      let rx = w - pad;
      const homeW = compact ? 54 : 64;
      this.makeHudBtn(root, rx - homeW / 2, cy, homeW, btnH, "Title", () => {
        wardrobeAudio.play("tag_click");
        this.scene.start("TitleScene", { showIndex: this.showIndex });
      });
      rx -= homeW + 8;
      const muteW = compact ? 54 : 62;
      const muteBtn = this.makeHudBtn(
        root,
        rx - muteW / 2,
        cy,
        muteW,
        btnH,
        wardrobeAudio.isMuted() ? "\u266A Off" : "\u266A On",
        () => {
          const muted = wardrobeAudio.toggleMute();
          const txt = muteBtn.getAt(1);
          txt.setText(muted ? "\u266A Off" : "\u266A On");
        }
      );
      rx -= muteW + 8;
      const rulesW = compact ? 64 : 82;
      this.makeHudBtn(root, rx - rulesW / 2, cy, rulesW, btnH, "? Rules", () => {
        wardrobeAudio.play("tag_click");
        this.showRulesModal = !this.showRulesModal;
        this.rebuildUI();
      });
    }
    makeHudBtn(parent, x, y, bw, bh, label, onClick) {
      const c = this.add.container(x, y);
      const g = this.add.graphics();
      g.fillStyle(4530972, 1);
      g.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);
      g.lineStyle(1.5, 13935436, 0.9);
      g.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);
      const t = this.add.text(0, 0, label, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: bh < 30 ? "12px" : "13px",
        color: "#fff1d0"
      }).setOrigin(0.5);
      c.add([g, t]);
      c.setSize(bw, bh);
      c.setInteractive({ useHandCursor: true });
      c.on("pointerdown", onClick);
      parent.add(c);
      return c;
    }
    buildMannequinStage(root, l) {
      const { stageX, stageY, stageW, stageH, compact } = l;
      const cx = stageX + stageW / 2;
      const phraseH = compact ? 36 : 44;
      const frameH = stageH - phraseH - 6;
      const frameCy = stageY + frameH / 2;
      const frame = this.add.graphics();
      frame.fillStyle(2364176, 0.86);
      frame.fillRoundedRect(stageX, stageY, stageW, frameH, 14);
      frame.lineStyle(2.5, 13605701, 0.95);
      frame.strokeRoundedRect(stageX, stageY, stageW, frameH, 14);
      root.add(frame);
      const spot = this.add.graphics();
      const spotAlpha = this.costumeSolved ? 0.28 : 0.14;
      spot.fillStyle(16770460, spotAlpha);
      spot.fillTriangle(
        cx,
        stageY + 4,
        stageX + stageW * 0.15,
        stageY + frameH - 4,
        stageX + stageW * 0.85,
        stageY + frameH - 4
      );
      root.add(spot);
      this.spotlightGfx = spot;
      const floorG = this.add.graphics();
      floorG.fillStyle(5386527, 0.85);
      floorG.fillEllipse(cx, stageY + frameH - 16, stageW * 0.68, compact ? 18 : 24);
      floorG.lineStyle(1.5, 12092989, 0.6);
      floorG.strokeEllipse(cx, stageY + frameH - 16, stageW * 0.68, compact ? 18 : 24);
      root.add(floorG);
      const manTargetH = frameH * 0.84;
      const manScale = manTargetH / 425;
      const manY = stageY + frameH * 0.52;
      const mannequin = this.add.image(cx, manY, "mannequin_base").setScale(manScale).setOrigin(0.5, 0.5);
      root.add(mannequin);
      this.mannequinSprite = mannequin;
      const placedCount = this.railSlots.filter((s) => s !== null).length;
      const offsetCfg = GARMENT_OFFSETS[this.puzzle.spriteKey];
      const garmentY = manY + manTargetH * offsetCfg.dyRatio;
      const garmentX = cx + manTargetH * (offsetCfg.dxRatio ?? 0);
      const garment = this.add.image(garmentX, garmentY, this.puzzle.spriteKey).setOrigin(0.5, 0.5);
      const maxGDim = Math.max(garment.width, garment.height);
      const gScale = manTargetH * offsetCfg.scaleMul / maxGDim * this.puzzle.sizeScale;
      garment.setScale(gScale);
      garment.setTint(this.puzzle.tintColor);
      if (this.costumeSolved) {
        garment.setAlpha(1);
      } else if (placedCount > 0) {
        const ratio = placedCount / this.puzzle.adjectives.length;
        garment.setAlpha(0.25 + ratio * 0.45);
      } else {
        garment.setAlpha(0.14);
      }
      root.add(garment);
      this.garmentSprite = garment;
      const curtainW = this.costumeSolved ? stageW * 0.11 : stageW * 0.2;
      const leftC = this.add.graphics();
      leftC.fillStyle(8199206, 0.94);
      leftC.fillRoundedRect(stageX + 2, stageY + 2, curtainW, frameH - 4, {
        tl: 12,
        bl: 12,
        tr: 0,
        br: 24
      });
      leftC.lineStyle(2, 13934918, 0.75);
      leftC.lineBetween(stageX + curtainW - 2, stageY + 6, stageX + curtainW - 6, stageY + frameH - 8);
      root.add(leftC);
      this.leftCurtain = leftC;
      const rightC = this.add.graphics();
      rightC.fillStyle(8199206, 0.94);
      rightC.fillRoundedRect(stageX + stageW - curtainW - 2, stageY + 2, curtainW, frameH - 4, {
        tl: 0,
        bl: 24,
        tr: 12,
        br: 12
      });
      rightC.lineStyle(2, 13934918, 0.75);
      rightC.lineBetween(
        stageX + stageW - curtainW + 2,
        stageY + 6,
        stageX + stageW - curtainW + 6,
        stageY + frameH - 8
      );
      root.add(rightC);
      this.rightCurtain = rightC;
      if (this.costumeSolved) {
        const badgeW = Math.min(stageW - 24, 200);
        const badge = this.add.graphics();
        badge.fillStyle(14394683, 1);
        badge.fillRoundedRect(cx - badgeW / 2, stageY + 8, badgeW, compact ? 22 : 26, 12);
        root.add(badge);
        root.add(
          this.add.text(cx, stageY + (compact ? 19 : 21), "\u2605 BRAVO! ON STAGE \u2605", {
            fontFamily: "Spectral, Georgia, serif",
            fontSize: compact ? "12px" : "14px",
            color: "#2b1209"
          }).setOrigin(0.5)
        );
      }
      const plaqueY = stageY + frameH + 6 + phraseH / 2;
      const plaqueG = this.add.graphics();
      plaqueG.fillStyle(this.costumeSolved ? 3886379 : 3349269, 0.95);
      plaqueG.fillRoundedRect(stageX, plaqueY - phraseH / 2, stageW, phraseH, 10);
      plaqueG.lineStyle(2, this.costumeSolved ? 9426026 : 13079874, 0.95);
      plaqueG.strokeRoundedRect(stageX, plaqueY - phraseH / 2, stageW, phraseH, 10);
      root.add(plaqueG);
      const livePhrase = this.buildLivePhrasePreview();
      root.add(
        this.add.text(cx, plaqueY, livePhrase, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "12px" : "14px",
          color: this.costumeSolved ? "#eaffd6" : "#fff2d4",
          align: "center",
          wordWrap: { width: stageW - 18 }
        }).setOrigin(0.5)
      );
    }
    buildLivePhrasePreview() {
      const firstIdx = this.railSlots.find((s) => s !== null);
      const firstWord = firstIdx !== void 0 && firstIdx !== null ? this.puzzle.adjectives[firstIdx].word : null;
      const det = formatDeterminer(this.puzzle.determiner, firstWord);
      const parts = this.railSlots.map((idx) => idx === null ? "___" : this.puzzle.adjectives[idx].word);
      return `\u201C${det} ${parts.join(" ")} ${this.puzzle.noun}\u201D`;
    }
    buildPropsPanel(root, l) {
      const { rightX, rightW, upperTop, upperH, compact } = l;
      const mirrorColW = Math.min(compact ? 116 : 162, rightW * 0.34);
      const gap = compact ? 8 : 12;
      const scrollW = rightW - mirrorColW - gap;
      const feedbackH = compact ? 54 : 68;
      const scrollH = upperH - feedbackH - gap;
      const scrollG = this.add.graphics();
      scrollG.fillStyle(16181968, 0.96);
      scrollG.fillRoundedRect(rightX, upperTop, scrollW, scrollH, 12);
      scrollG.lineStyle(2.5, 9198130, 1);
      scrollG.strokeRoundedRect(rightX, upperTop, scrollW, scrollH, 12);
      scrollG.fillStyle(10365493, 1);
      scrollG.fillCircle(rightX + scrollW - 18, upperTop + 18, compact ? 7 : 9);
      scrollG.lineStyle(1.5, 15251803, 0.85);
      scrollG.strokeCircle(rightX + scrollW - 18, upperTop + 18, compact ? 7 : 9);
      root.add(scrollG);
      root.add(
        this.add.text(rightX + 14, upperTop + (compact ? 11 : 14), `MYSTERIOUS SCRIPT \u2022 ${this.puzzle.scriptTitle}`, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: compact ? "12px" : "15px",
          color: "#6e2324"
        }).setOrigin(0, 0)
      );
      root.add(
        this.add.text(rightX + 14, upperTop + (compact ? 30 : 38), this.puzzle.scriptClue, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "12px" : "15px",
          color: "#382115",
          wordWrap: { width: scrollW - 30 },
          lineSpacing: compact ? 2 : 4
        }).setOrigin(0, 0)
      );
      if (scrollH >= 132) {
        const divY = upperTop + scrollH - (compact ? 48 : 66);
        scrollG.lineStyle(1, 12887164, 0.75);
        scrollG.lineBetween(rightX + 14, divY, rightX + scrollW - 14, divY);
        const swY = divY + (compact ? 24 : 33);
        const swBoxSize = compact ? 26 : 34;
        const swX = rightX + 16 + swBoxSize / 2;
        scrollG.fillStyle(this.puzzle.tintColor, 1);
        scrollG.fillRoundedRect(swX - swBoxSize / 2, swY - swBoxSize / 2, swBoxSize, swBoxSize, 6);
        scrollG.lineStyle(2, 7227179, 0.9);
        scrollG.strokeRoundedRect(swX - swBoxSize / 2, swY - swBoxSize / 2, swBoxSize, swBoxSize, 6);
        root.add(
          this.add.text(swX + swBoxSize / 2 + 10, swY - (compact ? 7 : 9), `Swatch: ${this.puzzle.noun.toUpperCase()}`, {
            fontFamily: "Spectral, Georgia, serif",
            fontSize: compact ? "12px" : "14px",
            color: "#5c2424"
          }).setOrigin(0, 0.5)
        );
        root.add(
          this.add.text(
            swX + swBoxSize / 2 + 10,
            swY + (compact ? 8 : 10),
            `${this.puzzle.adjectives.length} adjective tags to order`,
            {
              fontFamily: "VarelaRound, sans-serif",
              fontSize: compact ? "11px" : "12px",
              color: "#6b4d38"
            }
          ).setOrigin(0, 0.5)
        );
        const totalC = this.show.costumes.length;
        const pipSize = compact ? 22 : 28;
        const pipGap = compact ? 5 : 8;
        const pipStartX = rightX + scrollW - 16 - (totalC - 1) * (pipSize + pipGap) - pipSize / 2;
        for (let ci = 0; ci < totalC; ci++) {
          const px = pipStartX + ci * (pipSize + pipGap);
          const done = ci < this.records.length;
          const current = ci === this.costumeIndex;
          scrollG.fillStyle(done ? 5016650 : current ? 14394683 : 14667956, 1);
          scrollG.fillRoundedRect(px - pipSize / 2, swY - pipSize / 2, pipSize, pipSize, 6);
          scrollG.lineStyle(1.5, current ? 7217956 : 9201732, 0.9);
          scrollG.strokeRoundedRect(px - pipSize / 2, swY - pipSize / 2, pipSize, pipSize, 6);
          root.add(
            this.add.text(px, swY, done ? "\u2713" : `${ci + 1}`, {
              fontFamily: "VarelaRound, sans-serif",
              fontSize: compact ? "11px" : "13px",
              color: done ? "#ffffff" : current ? "#2b1209" : "#73573d"
            }).setOrigin(0.5)
          );
        }
      }
      const mirrorX = rightX + scrollW + gap + mirrorColW / 2;
      const mirrorCardH = upperH;
      const mirrorBg = this.add.graphics();
      mirrorBg.fillStyle(2823955, 0.88);
      mirrorBg.fillRoundedRect(rightX + scrollW + gap, upperTop, mirrorColW, mirrorCardH, 12);
      mirrorBg.lineStyle(2, 13935436, 0.9);
      mirrorBg.strokeRoundedRect(rightX + scrollW + gap, upperTop, mirrorColW, mirrorCardH, 12);
      root.add(mirrorBg);
      const mirrorImgH = mirrorCardH - (compact ? 36 : 44);
      const mirrorSprite = this.add.image(mirrorX, upperTop + mirrorImgH / 2 + 6, "hint_mirror").setOrigin(0.5, 0.5);
      const mScale = Math.min((mirrorColW - 18) / 220, mirrorImgH / 340);
      mirrorSprite.setScale(mScale);
      root.add(mirrorSprite);
      this.mirrorSprite = mirrorSprite;
      const mirrorLabel = this.add.text(mirrorX, upperTop + mirrorCardH - (compact ? 15 : 18), "\u2728 Hint Mirror", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: compact ? "13px" : "15px",
        color: "#ffe08a"
      }).setOrigin(0.5);
      root.add(mirrorLabel);
      const mirrorHit = this.add.zone(mirrorX, upperTop + mirrorCardH / 2, mirrorColW, mirrorCardH).setInteractive({ useHandCursor: true });
      mirrorHit.on("pointerover", () => mirrorSprite.setScale(mScale * 1.05));
      mirrorHit.on("pointerout", () => mirrorSprite.setScale(mScale));
      mirrorHit.on("pointerdown", () => this.triggerHintMirror());
      root.add(mirrorHit);
      const fbY = upperTop + scrollH + gap;
      const toneColors = {
        neutral: { bg: 3349527, border: 10252868, text: "#f2dfc0" },
        hint: { bg: 2501186, border: 9024760, text: "#e3efff" },
        warn: { bg: 5054492, border: 15764565, text: "#ffe1cc" },
        success: { bg: 2309413, border: 9426026, text: "#e8ffd9" }
      };
      const tc = toneColors[this.feedbackTone];
      const fbG = this.add.graphics();
      fbG.fillStyle(tc.bg, 0.95);
      fbG.fillRoundedRect(rightX, fbY, scrollW, feedbackH, 10);
      fbG.lineStyle(2, tc.border, 1);
      fbG.strokeRoundedRect(rightX, fbY, scrollW, feedbackH, 10);
      root.add(fbG);
      root.add(
        this.add.text(rightX + 14, fbY + feedbackH / 2, this.feedbackMessage, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "12px" : "14px",
          color: tc.text,
          wordWrap: { width: scrollW - 28 },
          lineSpacing: 2
        }).setOrigin(0, 0.5)
      );
    }
    buildCategoryLegend(root, l) {
      const { w, legendY, compact } = l;
      const pad = compact ? 10 : 18;
      const availW = w - pad * 2;
      const activeCats = new Set(this.puzzle.adjectives.map((a) => a.category));
      const gap = compact ? 4 : 8;
      const pillW = (availW - gap * 6) / 7;
      const pillH = compact ? 22 : 28;
      const startX = pad + pillW / 2;
      CATEGORY_ORDER.forEach((cat, idx) => {
        const meta = CATEGORY_META[cat];
        const isUsed = activeCats.has(cat);
        const px = startX + idx * (pillW + gap);
        const g = this.add.graphics();
        g.fillStyle(meta.colorNum, isUsed ? 1 : 0.36);
        g.fillRoundedRect(px - pillW / 2, legendY - pillH / 2, pillW, pillH, 7);
        if (isUsed) {
          g.lineStyle(1.5, 16774100, 0.85);
          g.strokeRoundedRect(px - pillW / 2, legendY - pillH / 2, pillW, pillH, 7);
        }
        root.add(g);
        const labelText = compact ? `${idx + 1}.${meta.shortLabel}` : `${idx + 1}. ${meta.label}`;
        root.add(
          this.add.text(px, legendY, labelText, {
            fontFamily: "VarelaRound, sans-serif",
            fontSize: compact ? "10px" : "12px",
            color: isUsed ? "#ffffff" : "#cbb9a6",
            stroke: "#1a0c09",
            strokeThickness: isUsed ? 2 : 0
          }).setOrigin(0.5)
        );
      });
    }
    buildHangerRail(root, l) {
      const { w, railY, railH, compact } = l;
      const pad = compact ? 10 : 18;
      const railW = w - pad * 2;
      const railCont = this.add.container(0, 0);
      root.add(railCont);
      this.railContainer = railCont;
      const bg = this.add.graphics();
      bg.fillStyle(2823955, 0.86);
      bg.fillRoundedRect(pad, railY - railH / 2, railW, railH, 14);
      bg.lineStyle(2, 9396790, 0.85);
      bg.strokeRoundedRect(pad, railY - railH / 2, railW, railH, 14);
      const barY = railY - railH / 2 + (compact ? 14 : 18);
      bg.fillStyle(8014888, 1);
      bg.fillRoundedRect(pad + 14, barY - 4, railW - 28, 8, 4);
      bg.lineStyle(1.5, 15251803, 0.85);
      bg.strokeRoundedRect(pad + 14, barY - 4, railW - 28, 8, 4);
      railCont.add(bg);
      const n = this.puzzle.adjectives.length;
      const totalSlots = n + 1;
      const innerPad = compact ? 16 : 24;
      const slotGap = compact ? 6 : 10;
      const maxSlotW = compact ? 116 : 148;
      const slotW = Math.min(maxSlotW, (railW - innerPad * 2 - slotGap * (totalSlots - 1)) / totalSlots);
      const slotH = compact ? 50 : 66;
      const totalRowW = slotW * totalSlots + slotGap * (totalSlots - 1);
      const startX = w / 2 - totalRowW / 2 + slotW / 2;
      const slotCenterY = railY + (compact ? 7 : 9);
      const showPegHints = this.costumeIndex < 2;
      for (let i = 0; i < n; i++) {
        const sx = startX + i * (slotW + slotGap);
        this.slotRects.push({ index: i, x: sx, y: slotCenterY, w: slotW, h: slotH });
        const expectedCat = this.puzzle.adjectives[i].category;
        const pegColor = showPegHints ? CATEGORY_META[expectedCat].colorNum : 14264398;
        const isSelected = this.selectedRailSlot === i;
        const isWrong = this.wrongSlots.has(i);
        const sg = this.add.graphics();
        sg.fillStyle(pegColor, 1);
        sg.fillCircle(sx, barY, compact ? 5 : 6.5);
        sg.lineStyle(1.5, 16773584, 0.9);
        sg.strokeCircle(sx, barY, compact ? 5 : 6.5);
        sg.lineStyle(2, 13212750, 0.85);
        sg.lineBetween(sx, barY + 5, sx, slotCenterY - slotH / 2);
        sg.fillStyle(isSelected ? 6043174 : 2232847, 0.72);
        sg.fillRoundedRect(sx - slotW / 2, slotCenterY - slotH / 2, slotW, slotH, 10);
        sg.lineStyle(
          isSelected || isWrong ? 2.5 : 1.5,
          isWrong ? 16740434 : isSelected ? 16769154 : showPegHints ? pegColor : 9069635,
          0.9
        );
        sg.strokeRoundedRect(sx - slotW / 2, slotCenterY - slotH / 2, slotW, slotH, 10);
        railCont.add(sg);
        if (this.railSlots[i] === null) {
          const hintLabel = showPegHints ? CATEGORY_META[expectedCat].label : `Slot ${i + 1}`;
          railCont.add(
            this.add.text(sx, slotCenterY, hintLabel, {
              fontFamily: "VarelaRound, sans-serif",
              fontSize: compact ? "11px" : "12px",
              color: showPegHints ? "#e8d4b0" : "#8c725a"
            }).setOrigin(0.5)
          );
        }
        const hitZone = this.add.zone(sx, slotCenterY, slotW, slotH).setInteractive({ useHandCursor: true });
        hitZone.on("pointerdown", () => {
          if (this.costumeSolved) return;
          if (this.selectedRailSlot !== null && this.selectedRailSlot !== i) {
            this.swapRailSlots(this.selectedRailSlot, i);
          } else if (this.railSlots[i] === null) {
            this.selectedRailSlot = this.selectedRailSlot === i ? null : i;
            wardrobeAudio.play("tag_pickup", { rate: 1.1 });
            this.rebuildUI();
          }
        });
        railCont.add(hitZone);
        const adjIdx = this.railSlots[i];
        if (adjIdx !== null) {
          const tv = this.createTagVisual(
            railCont,
            adjIdx,
            sx,
            slotCenterY,
            slotW - 6,
            slotH - 6,
            "rail",
            i,
            isSelected,
            isWrong
          );
          this.tagVisuals.push(tv);
        }
      }
      const nounX = startX + n * (slotW + slotGap);
      const ng = this.add.graphics();
      ng.fillStyle(15251803, 1);
      ng.fillCircle(nounX, barY, compact ? 5 : 6.5);
      ng.lineStyle(2, 15251803, 0.9);
      ng.lineBetween(nounX, barY + 5, nounX, slotCenterY - slotH / 2);
      ng.fillStyle(6038569, 1);
      ng.fillRoundedRect(nounX - slotW / 2, slotCenterY - slotH / 2, slotW, slotH, 10);
      ng.lineStyle(2, 15778138, 1);
      ng.strokeRoundedRect(nounX - slotW / 2, slotCenterY - slotH / 2, slotW, slotH, 10);
      railCont.add(ng);
      railCont.add(
        this.add.text(nounX, slotCenterY - (compact ? 7 : 9), this.puzzle.noun.toUpperCase(), {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: compact ? "14px" : "18px",
          color: "#fff4d6"
        }).setOrigin(0.5)
      );
      railCont.add(
        this.add.text(nounX, slotCenterY + (compact ? 11 : 14), "NOUN", {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "9px" : "11px",
          color: "#f2c86b"
        }).setOrigin(0.5)
      );
    }
    buildTrayAndActions(root, l) {
      const { w, trayY, trayH, compact } = l;
      const pad = compact ? 10 : 18;
      const actionsW = compact ? 196 : 264;
      const gap = compact ? 10 : 14;
      const trayW = w - pad * 2 - actionsW - gap;
      const tg = this.add.graphics();
      tg.fillStyle(2692370, 0.88);
      tg.fillRoundedRect(pad, trayY - trayH / 2, trayW, trayH, 14);
      tg.lineStyle(2, 9068344, 0.85);
      tg.strokeRoundedRect(pad, trayY - trayH / 2, trayW, trayH, 14);
      root.add(tg);
      if (this.trayOrder.length === 0) {
        const msg = this.costumeSolved ? "All tags neatly hung! Ready for the next costume!" : "All tags are on the rail \u2014 click Dress Mannequin! to check order.";
        root.add(
          this.add.text(pad + trayW / 2, trayY, msg, {
            fontFamily: "VarelaRound, sans-serif",
            fontSize: compact ? "12px" : "14px",
            color: "#d9c09e",
            align: "center",
            wordWrap: { width: trayW - 24 }
          }).setOrigin(0.5)
        );
      } else {
        const count = this.trayOrder.length;
        const tGap = compact ? 6 : 10;
        const maxTagW = compact ? 114 : 138;
        const tagW = Math.min(maxTagW, (trayW - 20 - tGap * (count - 1)) / count);
        const tagH = Math.min(compact ? 48 : 58, trayH - 14);
        const totalW = tagW * count + tGap * (count - 1);
        const startX = pad + trayW / 2 - totalW / 2 + tagW / 2;
        this.trayOrder.forEach((adjIdx, idx) => {
          const tx = startX + idx * (tagW + tGap);
          const tv = this.createTagVisual(root, adjIdx, tx, trayY, tagW, tagH, "tray", -1, false, false);
          this.tagVisuals.push(tv);
        });
      }
      const actLeft = pad + trayW + gap;
      const btnH = compact ? 44 : 52;
      if (this.costumeSolved) {
        const isLast = this.costumeIndex + 1 >= this.show.costumes.length;
        const nextLabel = isLast ? "Director\u2019s Review \u2192" : "Next Costume \u2192";
        this.makePrimaryBtn(
          root,
          actLeft + actionsW / 2,
          trayY,
          actionsW,
          btnH,
          nextLabel,
          6730580,
          "#ffffff",
          true,
          () => this.advanceCostume()
        );
      } else {
        const clearW = compact ? 60 : 74;
        const checkW = actionsW - clearW - 8;
        this.makePrimaryBtn(
          root,
          actLeft + clearW / 2,
          trayY,
          clearW,
          btnH,
          "Clear",
          5384738,
          "#f2dfc0",
          this.railSlots.some((s) => s !== null),
          () => this.clearRail()
        );
        const full = this.isRailFull();
        this.makePrimaryBtn(
          root,
          actLeft + clearW + 8 + checkW / 2,
          trayY,
          checkW,
          btnH,
          compact ? "Dress!" : "Dress Mannequin!",
          full ? 14394683 : 6047544,
          full ? "#2b1209" : "#baa896",
          full,
          () => this.checkOrder()
        );
      }
    }
    makePrimaryBtn(parent, x, y, bw, bh, label, fillColor, textColor, enabled, onClick) {
      const c = this.add.container(x, y);
      const g = this.add.graphics();
      g.fillStyle(fillColor, enabled ? 1 : 0.72);
      g.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 11);
      g.lineStyle(2, enabled ? 16773577 : 8021333, enabled ? 0.95 : 0.55);
      g.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 11);
      const t = this.add.text(0, 0, label, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: bh < 48 ? "15px" : "18px",
        color: textColor
      }).setOrigin(0.5);
      c.add([g, t]);
      c.setSize(bw, bh);
      if (enabled) {
        c.setInteractive({ useHandCursor: true });
        c.on("pointerover", () => c.setScale(1.03));
        c.on("pointerout", () => c.setScale(1));
        c.on("pointerdown", onClick);
      }
      parent.add(c);
    }
    createTagVisual(parent, adjIdx, x, y, tw, th, location, railSlot, isSelected, isWrong) {
      const item = this.puzzle.adjectives[adjIdx];
      const meta = CATEGORY_META[item.category];
      const compact = this.currentLayout.compact;
      const c = this.add.container(x, y);
      const g = this.add.graphics();
      g.fillStyle(1181702, 0.35);
      g.fillRoundedRect(-tw / 2 + 2, -th / 2 + 3, tw, th, 9);
      g.fillStyle(16511709, 1);
      g.fillRoundedRect(-tw / 2, -th / 2, tw, th, 9);
      g.lineStyle(1, 13283463, 0.85);
      g.strokeRoundedRect(-tw / 2 + 4, -th / 2 + 4, tw - 8, th - 8, 6);
      const borderCol = isWrong ? 15222844 : isSelected ? 16106818 : this.costumeSolved ? meta.colorNum : 7227179;
      g.lineStyle(isSelected || isWrong || this.costumeSolved ? 2.5 : 1.5, borderCol, 1);
      g.strokeRoundedRect(-tw / 2, -th / 2, tw, th, 9);
      g.fillStyle(5386527, 1);
      g.fillCircle(0, -th / 2 + 7, 3);
      g.lineStyle(1.2, 14264398, 1);
      g.strokeCircle(0, -th / 2 + 7, 3);
      c.add(g);
      const showCatBadge = (this.revealCategories || this.costumeSolved) && location === "rail";
      const wordY = showCatBadge ? -5 : 2;
      const fontSize = Math.max(12, Math.min(compact ? 14 : 17, Math.floor((tw - 10) / Math.max(5, item.word.length * 0.62))));
      const wordTxt = this.add.text(0, wordY, item.word, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: `${fontSize}px`,
        color: "#2b150c"
      }).setOrigin(0.5);
      c.add(wordTxt);
      if (showCatBadge) {
        const pillH = compact ? 13 : 15;
        const pillW = Math.min(tw - 10, 74);
        const pillY = th / 2 - pillH / 2 - 4;
        const pg = this.add.graphics();
        pg.fillStyle(meta.colorNum, 1);
        pg.fillRoundedRect(-pillW / 2, pillY - pillH / 2, pillW, pillH, 5);
        c.add(pg);
        c.add(
          this.add.text(0, pillY, meta.shortLabel, {
            fontFamily: "VarelaRound, sans-serif",
            fontSize: compact ? "9px" : "10px",
            color: "#ffffff"
          }).setOrigin(0.5)
        );
      }
      c.setSize(tw, th);
      if (!this.costumeSolved) {
        c.setInteractive({ useHandCursor: true });
        c.on("pointerdown", (pointer) => {
          if (this.showRulesModal || this.costumeSolved) return;
          wardrobeAudio.unlockAndStartBgm();
          this.draggingTag = tv;
          this.dragStartX = pointer.x;
          this.dragStartY = pointer.y;
          this.isDraggingMoved = false;
          if (c.parentContainer && c.parentContainer !== this.rootContainer && this.rootContainer) {
            this.rootContainer.add(c);
          }
        });
      }
      parent.add(c);
      const tv = {
        adjIndex: adjIdx,
        item,
        container: c,
        homeX: x,
        homeY: y,
        location,
        railSlot
      };
      return tv;
    }
    handleTagClick(tag) {
      if (this.costumeSolved) return;
      this.wrongSlots.clear();
      if (tag.location === "tray") {
        let targetSlot = this.selectedRailSlot;
        if (targetSlot === null || this.railSlots[targetSlot] !== null) {
          targetSlot = this.railSlots.findIndex((s) => s === null);
        }
        if (targetSlot !== -1) {
          this.placeFromTrayToSlot(tag.adjIndex, targetSlot);
        }
      } else {
        const slotIdx = tag.railSlot;
        if (this.selectedRailSlot === null) {
          this.selectedRailSlot = slotIdx;
          wardrobeAudio.play("tag_pickup", { rate: 1.05 });
          this.rebuildUI();
        } else if (this.selectedRailSlot === slotIdx) {
          this.returnSlotToTray(slotIdx);
        } else {
          this.swapRailSlots(this.selectedRailSlot, slotIdx);
        }
      }
    }
    handleTagDrop(tag, dropX, dropY) {
      if (this.costumeSolved) return;
      this.wrongSlots.clear();
      let bestSlot = -1;
      let bestDist = Infinity;
      for (const rect of this.slotRects) {
        const dx = Math.abs(dropX - rect.x);
        const dy = Math.abs(dropY - rect.y);
        if (dx <= rect.w * 0.68 && dy <= rect.h * 0.85) {
          const d = Math.hypot(dropX - rect.x, dropY - rect.y);
          if (d < bestDist) {
            bestDist = d;
            bestSlot = rect.index;
          }
        }
      }
      if (bestSlot !== -1) {
        if (tag.location === "tray") {
          this.placeFromTrayToSlot(tag.adjIndex, bestSlot);
        } else if (tag.railSlot !== bestSlot) {
          this.swapRailSlots(tag.railSlot, bestSlot);
        } else {
          this.rebuildUI();
        }
        return;
      }
      if (tag.location === "rail" && dropY > this.currentLayout.railY + this.currentLayout.railH * 0.35) {
        this.returnSlotToTray(tag.railSlot);
        return;
      }
      this.rebuildUI();
    }
    placeFromTrayToSlot(adjIdx, slotIdx) {
      const displaced = this.railSlots[slotIdx];
      this.trayOrder = this.trayOrder.filter((i) => i !== adjIdx);
      if (displaced !== null) {
        this.trayOrder.push(displaced);
      }
      this.railSlots[slotIdx] = adjIdx;
      this.selectedRailSlot = null;
      wardrobeAudio.play("tag_click", { rate: 0.96 + slotIdx * 0.04 });
      this.syncExternalState();
      this.rebuildUI();
    }
    swapRailSlots(a, b) {
      const tmp = this.railSlots[a];
      this.railSlots[a] = this.railSlots[b];
      this.railSlots[b] = tmp;
      this.selectedRailSlot = null;
      wardrobeAudio.play("tag_click", { rate: 1.08 });
      this.syncExternalState();
      this.rebuildUI();
    }
    returnSlotToTray(slotIdx) {
      const adjIdx = this.railSlots[slotIdx];
      if (adjIdx === null) return;
      this.railSlots[slotIdx] = null;
      this.trayOrder.push(adjIdx);
      this.selectedRailSlot = null;
      wardrobeAudio.play("tag_pickup", { rate: 0.92 });
      this.syncExternalState();
      this.rebuildUI();
    }
    clearRail() {
      if (this.costumeSolved) return;
      for (let i = 0; i < this.railSlots.length; i++) {
        const val = this.railSlots[i];
        if (val !== null) {
          this.trayOrder.push(val);
          this.railSlots[i] = null;
        }
      }
      this.selectedRailSlot = null;
      this.wrongSlots.clear();
      wardrobeAudio.play("tag_pickup", { rate: 0.85 });
      this.syncExternalState();
      this.rebuildUI();
    }
    isRailFull() {
      return this.railSlots.every((s) => s !== null);
    }
    checkOrder() {
      if (this.costumeSolved || !this.isRailFull()) return;
      this.attemptsThisCostume++;
      const wrong = /* @__PURE__ */ new Set();
      for (let i = 0; i < this.railSlots.length; i++) {
        if (this.railSlots[i] !== i) {
          wrong.add(i);
        }
      }
      if (wrong.size === 0) {
        this.onCostumeSolved();
      } else {
        this.wrongSlots = wrong;
        this.revealCategories = true;
        const neededSeq = this.puzzle.adjectives.map((a) => CATEGORY_META[a.category].label).join(" \u2192 ");
        this.feedbackTone = "warn";
        this.feedbackMessage = `The hanger rail rattled! Try this Royal Order: ${neededSeq}`;
        wardrobeAudio.play("rail_rattle", { volume: 0.85 });
        this.syncExternalState();
        this.rebuildUI();
        if (this.railContainer) {
          this.tweens.add({
            targets: this.railContainer,
            x: { from: -7, to: 7 },
            duration: 55,
            yoyo: true,
            repeat: 3,
            ease: "Sine.easeInOut",
            onComplete: () => {
              if (this.railContainer) this.railContainer.x = 0;
            }
          });
        }
      }
    }
    onCostumeSolved() {
      this.costumeSolved = true;
      this.revealCategories = true;
      this.wrongSlots.clear();
      this.selectedRailSlot = null;
      const firstTry = this.attemptsThisCostume === 1;
      const basePts = 100 + this.puzzle.adjectives.length * 20;
      const firstTryBonus = firstTry ? 60 : 0;
      const hintPenalty = Math.min(40, this.hintsThisCostume * 15);
      const earned = Math.max(60, basePts + firstTryBonus - hintPenalty);
      this.totalScore += earned;
      this.records.push({
        puzzle: this.puzzle,
        phrase: buildCorrectPhrase(this.puzzle),
        firstTry,
        attempts: this.attemptsThisCostume,
        hintsUsed: this.hintsThisCostume,
        pointsEarned: earned
      });
      this.feedbackTone = "success";
      this.feedbackMessage = `${this.puzzle.applauseLine} (+${earned} pts${firstTry ? " \u2022 First-Try Bonus!" : ""})`;
      wardrobeAudio.play("curtain_swoosh", { volume: 0.8 });
      this.time.delayedCall(180, () => {
        if (this.scene.isActive("WardrobeScene")) {
          wardrobeAudio.play("applause", { volume: 0.8 });
        }
      });
      this.syncExternalState();
      this.rebuildUI();
      if (this.garmentSprite) {
        const targetScale = this.garmentSprite.scale;
        this.garmentSprite.setScale(targetScale * 0.72);
        this.tweens.add({
          targets: this.garmentSprite,
          scale: targetScale,
          duration: 420,
          ease: "Back.easeOut"
        });
      }
      this.spawnStageConfetti();
    }
    spawnStageConfetti() {
      const { stageX, stageY, stageW, stageH } = this.currentLayout;
      const colors = [16768883, 15895426, 9426026, 8174066, 16774100];
      for (let i = 0; i < 20; i++) {
        const sx = stageX + stageW * (0.2 + Math.random() * 0.6);
        const sy = stageY + 14 + Math.random() * 24;
        const star = this.add.text(sx, sy, i % 2 === 0 ? "\u2605" : "\u2726", {
          fontSize: `${12 + Math.floor(Math.random() * 10)}px`,
          color: `#${colors[i % colors.length].toString(16).padStart(6, "0")}`
        }).setOrigin(0.5).setDepth(300);
        this.tweens.add({
          targets: star,
          y: sy + stageH * (0.45 + Math.random() * 0.35),
          x: sx + (Math.random() - 0.5) * 70,
          alpha: 0,
          angle: (Math.random() - 0.5) * 240,
          duration: 950 + Math.random() * 550,
          ease: "Cubic.easeOut",
          onComplete: () => star.destroy()
        });
      }
    }
    triggerHintMirror() {
      if (this.costumeSolved) return;
      this.hintsThisCostume++;
      this.totalHintsUsed++;
      wardrobeAudio.play("mirror_chime", { volume: 0.85 });
      let whisper = "Mirror whispers: Follow Royal Order \u2014 Opinion, Size, Age, Shape, Color, Origin, and Material always hugs the noun!";
      for (let i = 0; i < this.railSlots.length - 1; i++) {
        const aIdx = this.railSlots[i];
        const bIdx = this.railSlots[i + 1];
        if (aIdx !== null && bIdx !== null && aIdx > bIdx) {
          const aItem = this.puzzle.adjectives[aIdx];
          const bItem = this.puzzle.adjectives[bIdx];
          const aCat = CATEGORY_META[aItem.category].label;
          const bCat = CATEGORY_META[bItem.category].label;
          whisper = `Mirror whispers: ${bCat} (\u201C${bItem.word}\u201D) belongs BEFORE ${aCat} (\u201C${aItem.word}\u201D)!`;
          break;
        }
      }
      if (whisper.startsWith("Mirror whispers: Follow")) {
        for (let i = 0; i < this.railSlots.length; i++) {
          if (this.railSlots[i] !== i) {
            const expected = this.puzzle.adjectives[i];
            const meta = CATEGORY_META[expected.category];
            whisper = `Mirror whispers: Slot ${i + 1} wants ${meta.label} (\u201C${expected.word}\u201D) \u2014 ${meta.tip}`;
            break;
          }
        }
      }
      this.feedbackTone = "hint";
      this.feedbackMessage = whisper;
      this.syncExternalState();
      this.rebuildUI();
      if (this.mirrorSprite) {
        const baseScale = this.mirrorSprite.scale;
        this.tweens.add({
          targets: this.mirrorSprite,
          scale: baseScale * 1.1,
          duration: 180,
          yoyo: true,
          ease: "Sine.easeInOut"
        });
      }
    }
    advanceCostume() {
      if (this.costumeIndex + 1 < this.show.costumes.length) {
        wardrobeAudio.play("tag_click", { rate: 1.12 });
        this.loadCostume(this.costumeIndex + 1);
      } else {
        const firstTryCount = this.records.filter((r) => r.firstTry).length;
        let stars = 1;
        if (firstTryCount >= 4 && this.totalHintsUsed <= 2) {
          stars = 3;
        } else if (firstTryCount >= 2 || this.totalHintsUsed <= 5) {
          stars = 2;
        }
        const result = {
          showIndex: this.showIndex,
          showTitle: this.show.title,
          records: this.records,
          totalScore: this.totalScore,
          firstTryCount,
          totalHintsUsed: this.totalHintsUsed,
          stars
        };
        this.scene.start("DirectorScene", result);
      }
    }
    buildRulesModal(w, h, compact) {
      const mc = this.add.container(0, 0).setDepth(600);
      this.modalContainer = mc;
      const backdrop = this.add.rectangle(w / 2, h / 2, w, h, 919045, 0.72).setInteractive();
      backdrop.on("pointerdown", () => {
        this.showRulesModal = false;
        this.rebuildUI();
      });
      mc.add(backdrop);
      const mw = Math.min(w - 36, 560);
      const mh = Math.min(h - 32, 430);
      const cx = w / 2;
      const cy = h / 2;
      const panel = this.add.graphics();
      panel.fillStyle(2955284, 0.98);
      panel.fillRoundedRect(cx - mw / 2, cy - mh / 2, mw, mh, 16);
      panel.lineStyle(3, 14395723, 1);
      panel.strokeRoundedRect(cx - mw / 2, cy - mh / 2, mw, mh, 16);
      mc.add(panel);
      mc.add(
        this.add.text(cx, cy - mh / 2 + 28, "Royal Order of Adjectives Guide", {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: compact ? "20px" : "24px",
          color: "#fff4d6"
        }).setOrigin(0.5)
      );
      const startY = cy - mh / 2 + (compact ? 64 : 74);
      const stepY = (mh - (compact ? 116 : 136)) / 7;
      CATEGORY_ORDER.forEach((cat, idx) => {
        const meta = CATEGORY_META[cat];
        const ry = startY + idx * stepY + stepY / 2;
        const badgeW = compact ? 86 : 102;
        const badgeX = cx - mw / 2 + 24 + badgeW / 2;
        const pg = this.add.graphics();
        pg.fillStyle(meta.colorNum, 1);
        pg.fillRoundedRect(badgeX - badgeW / 2, ry - 12, badgeW, 24, 6);
        mc.add(pg);
        mc.add(
          this.add.text(badgeX, ry, `${idx + 1}. ${meta.label}`, {
            fontFamily: "VarelaRound, sans-serif",
            fontSize: compact ? "11px" : "13px",
            color: "#ffffff"
          }).setOrigin(0.5)
        );
        mc.add(
          this.add.text(badgeX + badgeW / 2 + 12, ry, `${meta.example} \u2014 ${meta.tip}`, {
            fontFamily: "VarelaRound, sans-serif",
            fontSize: compact ? "11px" : "13px",
            color: "#f2dfc0",
            wordWrap: { width: mw - badgeW - 60 }
          }).setOrigin(0, 0.5)
        );
      });
      this.makePrimaryBtn(mc, cx, cy + mh / 2 - 28, 150, 38, "Got It!", 14394683, "#2b1209", true, () => {
        wardrobeAudio.play("tag_click");
        this.showRulesModal = false;
        this.rebuildUI();
      });
    }
    /** Helper used by window.game.solveCurrentCostume() for deterministic testing */
    debugSolveCurrent() {
      if (this.costumeSolved) return;
      this.trayOrder = [];
      this.railSlots = this.puzzle.adjectives.map((_, i) => i);
      this.checkOrder();
    }
  };

  // src/scenes/DirectorScene.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());
  var DirectorScene = class extends import_phaser4.default.Scene {
    result;
    rootContainer;
    onResizeBound;
    constructor() {
      super({ key: "DirectorScene" });
    }
    init(data) {
      const fallbackShow = SHOWS[0];
      this.result = {
        showIndex: typeof data?.showIndex === "number" ? data.showIndex : 0,
        showTitle: data?.showTitle ?? fallbackShow.title,
        records: Array.isArray(data?.records) ? data.records : [],
        totalScore: typeof data?.totalScore === "number" ? data.totalScore : 0,
        firstTryCount: typeof data?.firstTryCount === "number" ? data.firstTryCount : 0,
        totalHintsUsed: typeof data?.totalHintsUsed === "number" ? data.totalHintsUsed : 0,
        stars: data?.stars === 1 || data?.stars === 2 || data?.stars === 3 ? data.stars : 2
      };
    }
    create() {
      const show = SHOWS[this.result.showIndex] ?? SHOWS[0];
      recordShowCompletion(show.id, this.result.totalScore, this.result.stars).catch(() => null);
      patchGameState({
        screen: "gameover",
        score: this.result.totalScore,
        stars: this.result.stars,
        showIndex: this.result.showIndex,
        costumeIndex: this.result.records.length,
        costumeSolved: true,
        hintsUsed: this.result.totalHintsUsed,
        firstTryCount: this.result.firstTryCount
      });
      wardrobeAudio.play("director_stamp", { volume: 0.8 });
      this.time.delayedCall(260, () => {
        if (this.scene.isActive("DirectorScene") && this.result.stars >= 2) {
          wardrobeAudio.play("applause", { volume: 0.65 });
        }
      });
      this.buildLayout();
      this.onResizeBound = () => {
        if (!this.scene.isActive("DirectorScene")) return;
        this.buildLayout();
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
      });
    }
    getDirectorReview() {
      if (this.result.stars === 3) {
        return {
          frame: 2,
          // Delighted clapping
          headline: "OPENING-NIGHT TRIUMPH!",
          quote: '"Magnificent! Every single costume rack sings in flawless Royal Order. The critics will adore us!"'
        };
      }
      if (this.result.stars === 2) {
        return {
          frame: 1,
          // Warm approving smile
          headline: "SPLENDID DRESS REHEARSAL!",
          quote: '"Well styled, my dear! Only a few tiny tag tangles backstage\u2014you are nearly ready for the grand premiere!"'
        };
      }
      return {
        frame: 0,
        // Skeptical monocle
        headline: "CURTAIN CALL SAVED!",
        quote: '"Hmm! We made it to opening night, though a few hangers rattled! Remember: Opinion first, Material last!"'
      };
    }
    buildLayout() {
      this.rootContainer?.destroy(true);
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 500 || w < 760;
      const root = this.add.container(0, 0);
      this.rootContainer = root;
      const bg = this.add.image(w / 2, h / 2, "backstage_room");
      bg.setScale(Math.max(w / bg.width, h / bg.height));
      root.add(bg);
      root.add(this.add.rectangle(w / 2, h / 2, w, h, 1444360, 0.58));
      const cardW = Math.min(w - 32, 860);
      const cardH = Math.min(h - 28, 590);
      const cx = w / 2;
      const cy = h / 2;
      const panel = this.add.graphics();
      panel.fillStyle(2823955, 0.96);
      panel.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);
      panel.lineStyle(3, 14395723, 1);
      panel.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);
      root.add(panel);
      const review = this.getDirectorReview();
      const topY = cy - cardH / 2;
      const header = this.add.text(cx, topY + (compact ? 22 : 30), `THEATER DIRECTOR\u2019S REVIEW \u2022 ${this.result.showTitle.toUpperCase()}`, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "11px" : "13px",
        color: "#e8c474"
      }).setOrigin(0.5);
      root.add(header);
      const dirY = topY + (compact ? 84 : 114);
      const portraitX = cx - cardW / 2 + (compact ? 72 : 108);
      const portraitR = compact ? 42 : 56;
      const pFrame = this.add.graphics();
      pFrame.fillStyle(4662045, 1);
      pFrame.fillCircle(portraitX, dirY, portraitR + 4);
      pFrame.lineStyle(3, 15251803, 1);
      pFrame.strokeCircle(portraitX, dirY, portraitR + 4);
      root.add(pFrame);
      const directorImg = this.add.image(portraitX, dirY + 4, "director_sheet", review.frame).setScale(portraitR * 2.15 / 512).setOrigin(0.5, 0.5);
      root.add(directorImg);
      const textLeft = portraitX + portraitR + 20;
      const textMaxW = cx + cardW / 2 - textLeft - 24;
      const starsStr = "\u2605".repeat(this.result.stars) + "\u2606".repeat(3 - this.result.stars);
      const starsTxt = this.add.text(textLeft, dirY - (compact ? 36 : 46), starsStr, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "24px" : "32px",
        color: "#f7c948",
        stroke: "#2b1209",
        strokeThickness: 4
      }).setOrigin(0, 0.5);
      root.add(starsTxt);
      const headTxt = this.add.text(textLeft + (compact ? 88 : 118), dirY - (compact ? 35 : 44), review.headline, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: compact ? "18px" : "24px",
        color: "#fff4d6"
      }).setOrigin(0, 0.5);
      root.add(headTxt);
      const quoteTxt = this.add.text(textLeft, dirY + (compact ? 2 : 6), review.quote, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "12px" : "15px",
        color: "#f2dec0",
        wordWrap: { width: textMaxW }
      }).setOrigin(0, 0.5);
      root.add(quoteTxt);
      const statsY = topY + (compact ? 148 : 196);
      const statsH = compact ? 36 : 44;
      const statsBg = this.add.graphics();
      statsBg.fillStyle(4006428, 1);
      statsBg.fillRoundedRect(cx - cardW / 2 + 24, statsY - statsH / 2, cardW - 48, statsH, 10);
      statsBg.lineStyle(1.5, 10252868, 0.8);
      statsBg.strokeRoundedRect(cx - cardW / 2 + 24, statsY - statsH / 2, cardW - 48, statsH, 10);
      root.add(statsBg);
      const save = getCachedSave();
      const statItems = [
        `Score: ${this.result.totalScore}`,
        `First-Try: ${this.result.firstTryCount}/${this.result.records.length}`,
        `Mirror Hints: ${this.result.totalHintsUsed}`,
        `Best: ${Math.max(save.highScore, this.result.totalScore)}`
      ];
      const statStep = (cardW - 48) / statItems.length;
      statItems.forEach((label, i) => {
        const sx = cx - cardW / 2 + 24 + statStep * (i + 0.5);
        root.add(
          this.add.text(sx, statsY, label, {
            fontFamily: "VarelaRound, sans-serif",
            fontSize: compact ? "12px" : "15px",
            color: i === 0 ? "#ffe082" : "#f2dfc0"
          }).setOrigin(0.5)
        );
      });
      const rackTop = statsY + (compact ? 28 : 38);
      const rackTitle = this.add.text(cx - cardW / 2 + 28, rackTop, "Opening-Night Costume Rack:", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: compact ? "14px" : "17px",
        color: "#e8c474"
      }).setOrigin(0, 0.5);
      root.add(rackTitle);
      const listStartY = rackTop + (compact ? 22 : 30);
      const availH = cy + cardH / 2 - (compact ? 64 : 84) - listStartY;
      const rowH = Math.min(compact ? 28 : 42, Math.floor(availH / Math.max(1, this.result.records.length)));
      this.result.records.forEach((rec, i) => {
        const ry = listStartY + i * rowH + rowH / 2;
        const rowG = this.add.graphics();
        rowG.fillStyle(i % 2 === 0 ? 3677978 : 3218199, 0.9);
        rowG.fillRoundedRect(cx - cardW / 2 + 24, ry - rowH / 2 + 2, cardW - 48, rowH - 4, 7);
        root.add(rowG);
        const icon = this.add.image(cx - cardW / 2 + 48, ry, rec.puzzle.spriteKey).setTint(rec.puzzle.tintColor);
        const maxDim = Math.max(icon.width, icon.height);
        icon.setScale((rowH - 8) / maxDim);
        root.add(icon);
        const phraseTxt = this.add.text(cx - cardW / 2 + 76, ry, `\u201C${rec.phrase}\u201D`, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "12px" : "15px",
          color: "#fff4dc"
        }).setOrigin(0, 0.5);
        root.add(phraseTxt);
        const badgeStr = rec.firstTry ? "\u2605 First Try!" : `\u2713 ${rec.attempts} tries`;
        const badge = this.add.text(cx + cardW / 2 - 36, ry, badgeStr, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "11px" : "13px",
          color: rec.firstTry ? "#f7c948" : "#b7d49c"
        }).setOrigin(1, 0.5);
        root.add(badge);
      });
      const btnY = cy + cardH / 2 - (compact ? 32 : 42);
      const hasNextShow = this.result.showIndex + 1 < SHOWS.length;
      const btnH = compact ? 38 : 44;
      if (hasNextShow) {
        this.createActionButton(root, cx - 125, btnY, 190, btnH, "Next Show \u2192", 14394683, "#2b1209", () => {
          wardrobeAudio.play("curtain_swoosh");
          this.scene.start("WardrobeScene", { showIndex: this.result.showIndex + 1 });
        });
        this.createActionButton(root, cx + 65, btnY, 150, btnH, "Replay Show", 6041640, "#fff2d4", () => {
          wardrobeAudio.play("tag_click");
          this.scene.start("WardrobeScene", { showIndex: this.result.showIndex });
        });
        this.createActionButton(root, cx + 215, btnY, 110, btnH, "Title", 4531487, "#e8cfa4", () => {
          wardrobeAudio.play("tag_click");
          this.scene.start("TitleScene", { showIndex: this.result.showIndex });
        });
      } else {
        this.createActionButton(root, cx - 95, btnY, 180, btnH, "Play Again", 14394683, "#2b1209", () => {
          wardrobeAudio.play("curtain_swoosh");
          this.scene.start("WardrobeScene", { showIndex: 0 });
        });
        this.createActionButton(root, cx + 95, btnY, 150, btnH, "Title Menu", 6041640, "#fff2d4", () => {
          wardrobeAudio.play("tag_click");
          this.scene.start("TitleScene", { showIndex: 0 });
        });
      }
    }
    createActionButton(parent, x, y, bw, bh, label, fillColor, textColor, onClick) {
      const c = this.add.container(x, y);
      const g = this.add.graphics();
      const draw = (bright) => {
        g.clear();
        g.fillStyle(fillColor, bright ? 1 : 0.92);
        g.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
        g.lineStyle(2, 15912830, bright ? 1 : 0.75);
        g.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
      };
      draw(false);
      const txt = this.add.text(0, 0, label, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: bh < 42 ? "16px" : "19px",
        color: textColor
      }).setOrigin(0.5);
      c.add([g, txt]);
      c.setSize(bw, bh);
      c.setInteractive({ useHandCursor: true });
      c.on("pointerover", () => {
        draw(true);
        c.setScale(1.03);
      });
      c.on("pointerout", () => {
        draw(false);
        c.setScale(1);
      });
      c.on("pointerdown", onClick);
      parent.add(c);
    }
  };

  // src/main.ts
  var config = {
    type: import_phaser5.default.AUTO,
    parent: "game-container",
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: "#1f1210",
    scale: {
      mode: import_phaser5.default.Scale.RESIZE,
      autoCenter: import_phaser5.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      roundPixels: false
    },
    scene: [BootScene, TitleScene, WardrobeScene, DirectorScene]
  };
  var game = new import_phaser5.default.Game(config);
  game.events.once("ready", () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
      canvas.addEventListener("webglcontextrestored", () => {
        game.scale.refresh();
      });
    }
  });
  window.game = {
    get state() {
      return sharedGameState;
    },
    sim(seconds) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = 1e3 / 60;
      for (let i = 0; i < steps; i++) {
        game.step(performance.now() + i * dt, dt);
      }
    },
    pause() {
      game.loop.sleep();
    },
    resume() {
      game.loop.wake();
    },
    startShow(showIndex = 0) {
      const title = game.scene.getScene("TitleScene");
      if (title && game.scene.isActive("TitleScene")) {
        title.beginShow(showIndex);
      } else {
        game.scene.start("WardrobeScene", { showIndex });
      }
    },
    solveCurrentCostume() {
      const ws = game.scene.getScene("WardrobeScene");
      if (ws && game.scene.isActive("WardrobeScene")) {
        ws.debugSolveCurrent();
      }
    }
  };
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXVsSDF5ei9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3N0b3JhZ2UudHMiLCAiLi4vc3JjL3NjZW5lcy9UaXRsZVNjZW5lLnRzIiwgIi4uL3NyYy90eXBlcy50cyIsICIuLi9zcmMvZGF0YS9jb3N0dW1lcy50cyIsICIuLi9zcmMvZ2FtZVN0YXRlLnRzIiwgIi4uL3NyYy9zY2VuZXMvV2FyZHJvYmVTY2VuZS50cyIsICIuLi9zcmMvc2NlbmVzL0RpcmVjdG9yU2NlbmUudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQm9vdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9vdFNjZW5lJztcbmltcG9ydCB7IFRpdGxlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UaXRsZVNjZW5lJztcbmltcG9ydCB7IFdhcmRyb2JlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9XYXJkcm9iZVNjZW5lJztcbmltcG9ydCB7IERpcmVjdG9yU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9EaXJlY3RvclNjZW5lJztcbmltcG9ydCB7IHNoYXJlZEdhbWVTdGF0ZSB9IGZyb20gJy4vZ2FtZVN0YXRlJztcblxuY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICBiYWNrZ3JvdW5kQ29sb3I6ICcjMWYxMjEwJyxcbiAgc2NhbGU6IHtcbiAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gIH0sXG4gIHJlbmRlcjoge1xuICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgcm91bmRQaXhlbHM6IGZhbHNlLFxuICB9LFxuICBzY2VuZTogW0Jvb3RTY2VuZSwgVGl0bGVTY2VuZSwgV2FyZHJvYmVTY2VuZSwgRGlyZWN0b3JTY2VuZV0sXG59O1xuXG5jb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbi8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICBpZiAoY2FudmFzKSB7XG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIH0pO1xuICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRyZXN0b3JlZCcsICgpID0+IHtcbiAgICAgIGdhbWUuc2NhbGUucmVmcmVzaCgpO1xuICAgIH0pO1xuICB9XG59KTtcblxuLy8gUmVnaXN0ZXIgdHlwZWQgd2luZG93LmdhbWUgZGVidWcvc3RhdGUgaGFuZGxlIGZvciBkZXRlcm1pbmlzdGljIHBsYXl0ZXN0aW5nXG53aW5kb3cuZ2FtZSA9IHtcbiAgZ2V0IHN0YXRlKCkge1xuICAgIHJldHVybiBzaGFyZWRHYW1lU3RhdGU7XG4gIH0sXG4gIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgY29uc3QgZHQgPSAxMDAwIC8gNjA7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICBnYW1lLnN0ZXAocGVyZm9ybWFuY2Uubm93KCkgKyBpICogZHQsIGR0KTtcbiAgICB9XG4gIH0sXG4gIHBhdXNlKCk6IHZvaWQge1xuICAgIGdhbWUubG9vcC5zbGVlcCgpO1xuICB9LFxuICByZXN1bWUoKTogdm9pZCB7XG4gICAgZ2FtZS5sb29wLndha2UoKTtcbiAgfSxcbiAgc3RhcnRTaG93KHNob3dJbmRleCA9IDApOiB2b2lkIHtcbiAgICBjb25zdCB0aXRsZSA9IGdhbWUuc2NlbmUuZ2V0U2NlbmUoJ1RpdGxlU2NlbmUnKSBhcyBUaXRsZVNjZW5lIHwgdW5kZWZpbmVkO1xuICAgIGlmICh0aXRsZSAmJiBnYW1lLnNjZW5lLmlzQWN0aXZlKCdUaXRsZVNjZW5lJykpIHtcbiAgICAgIHRpdGxlLmJlZ2luU2hvdyhzaG93SW5kZXgpO1xuICAgIH0gZWxzZSB7XG4gICAgICBnYW1lLnNjZW5lLnN0YXJ0KCdXYXJkcm9iZVNjZW5lJywgeyBzaG93SW5kZXggfSk7XG4gICAgfVxuICB9LFxuICBzb2x2ZUN1cnJlbnRDb3N0dW1lKCk6IHZvaWQge1xuICAgIGNvbnN0IHdzID0gZ2FtZS5zY2VuZS5nZXRTY2VuZSgnV2FyZHJvYmVTY2VuZScpIGFzIFdhcmRyb2JlU2NlbmUgfCB1bmRlZmluZWQ7XG4gICAgaWYgKHdzICYmIGdhbWUuc2NlbmUuaXNBY3RpdmUoJ1dhcmRyb2JlU2NlbmUnKSkge1xuICAgICAgd3MuZGVidWdTb2x2ZUN1cnJlbnQoKTtcbiAgICB9XG4gIH0sXG59O1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IHdhcmRyb2JlQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBoeWRyYXRlU2F2ZSB9IGZyb20gJy4uL3N0b3JhZ2UnO1xuXG5leHBvcnQgY2xhc3MgQm9vdFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdCb290U2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuXG4gICAgLy8gV2FybSBkYXJrIHRoZWF0ZXIgbG9hZGluZyBiYWNrZHJvcFxuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJhY2tncm91bmRDb2xvcignIzFmMTIxMCcpO1xuXG4gICAgY29uc3QgdGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHdpZHRoIC8gMiwgaGVpZ2h0IC8gMiAtIDI4LCAnV2FyZHJvYmUgV29yZCBTdHlsaXN0Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICczMHB4JyxcbiAgICAgICAgY29sb3I6ICcjZjdkZmE0JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBiYXJCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMiArIDE4LCAyNjAsIDE0LCAweDNiMjQxYylcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweGM5OWM0ZSk7XG4gICAgY29uc3QgYmFyRmlsbCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKHdpZHRoIC8gMiAtIDEyNiwgaGVpZ2h0IC8gMiArIDE4LCAwLCA4LCAweGU4Yjk1YilcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMubG9hZC5vbigncHJvZ3Jlc3MnLCAodmFsOiBudW1iZXIpID0+IHtcbiAgICAgIGJhckZpbGwud2lkdGggPSBNYXRoLm1heCg0LCBNYXRoLmZsb29yKDI1MiAqIHZhbCkpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5sb2FkLm9uY2UoJ2NvbXBsZXRlJywgKCkgPT4ge1xuICAgICAgdGl0bGVUZXh0LnNldFRleHQoJ09wZW5pbmcgQmFja3N0YWdlLi4uJyk7XG4gICAgICBiYXJCZy5zZXRBbHBoYSgwLjcpO1xuICAgIH0pO1xuXG4gICAgLy8gQmFja2dyb3VuZFxuICAgIHRoaXMubG9hZC5pbWFnZSgnYmFja3N0YWdlX3Jvb20nLCAnYXNzZXRzL2JhY2tncm91bmRzL2JhY2tzdGFnZV9yb29tLnBuZycpO1xuXG4gICAgLy8gQ29yZSBQcm9wcyAmIENoYXJhY3RlcnNcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21hbm5lcXVpbl9iYXNlJywgJ2Fzc2V0cy9zcHJpdGVzL21hbm5lcXVpbl9iYXNlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnaGludF9taXJyb3InLCAnYXNzZXRzL3Nwcml0ZXMvaGludF9taXJyb3IucG5nJyk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdkaXJlY3Rvcl9zaGVldCcsICdhc3NldHMvc3ByaXRlcy9kaXJlY3Rvcl9zaGVldF80eDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcblxuICAgIC8vIDcgQ29zdHVtZSBQaWVjZXNcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Nvc3R1bWVfaGF0JywgJ2Fzc2V0cy9zcHJpdGVzL2Nvc3R1bWVfaGF0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY29zdHVtZV9jbG9haycsICdhc3NldHMvc3ByaXRlcy9jb3N0dW1lX2Nsb2FrLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY29zdHVtZV9nb3duJywgJ2Fzc2V0cy9zcHJpdGVzL2Nvc3R1bWVfZ293bi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Nvc3R1bWVfYm9vdHMnLCAnYXNzZXRzL3Nwcml0ZXMvY29zdHVtZV9ib290cy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Nvc3R1bWVfbWFzaycsICdhc3NldHMvc3ByaXRlcy9jb3N0dW1lX21hc2sucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjb3N0dW1lX3NhdGNoZWwnLCAnYXNzZXRzL3Nwcml0ZXMvY29zdHVtZV9zYXRjaGVsLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY29zdHVtZV92ZXN0JywgJ2Fzc2V0cy9zcHJpdGVzL2Nvc3R1bWVfdmVzdC5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBjcmVhdGUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgLy8gSHlkcmF0ZSBzYXZlIGRhdGEsIHByZWxvYWQgYXVkaW8gYnVmZmVycywgYW5kIGF3YWl0IG9mZmxpbmUgQGZvbnQtZmFjZSByZWFkaW5lc3NcbiAgICBhd2FpdCBQcm9taXNlLmFsbChbXG4gICAgICBoeWRyYXRlU2F2ZSgpLmNhdGNoKCgpID0+IG51bGwpLFxuICAgICAgd2FyZHJvYmVBdWRpby5wcmVsb2FkKCkuY2F0Y2goKCkgPT4gbnVsbCksXG4gICAgICAoZG9jdW1lbnQuZm9udHM/LnJlYWR5ID8/IFByb21pc2UucmVzb2x2ZSgpKS5jYXRjaCgoKSA9PiBudWxsKSxcbiAgICBdKTtcblxuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1RpdGxlU2NlbmUnKTtcbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAndGFnX2NsaWNrJ1xuICB8ICd0YWdfcGlja3VwJ1xuICB8ICdyYWlsX3JhdHRsZSdcbiAgfCAnbWlycm9yX2NoaW1lJ1xuICB8ICdjdXJ0YWluX3N3b29zaCdcbiAgfCAnYXBwbGF1c2UnXG4gIHwgJ2RpcmVjdG9yX3N0YW1wJztcblxuY2xhc3MgV2FyZHJvYmVBdWRpbyB7XG4gIHByaXZhdGUgbWdyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWdyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICd3YXJkcm9iZV93b3JkX3N0eWxpc3RfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLm1nci5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iYWNrc3RhZ2VfYmdtLm1wMycsXG4gICAgICB0YWdfY2xpY2s6ICdhc3NldHMvYXVkaW8vdGFnX2NsaWNrLndhdicsXG4gICAgICB0YWdfcGlja3VwOiAnYXNzZXRzL2F1ZGlvL3RhZ19waWNrdXAud2F2JyxcbiAgICAgIHJhaWxfcmF0dGxlOiAnYXNzZXRzL2F1ZGlvL3JhaWxfcmF0dGxlLndhdicsXG4gICAgICBtaXJyb3JfY2hpbWU6ICdhc3NldHMvYXVkaW8vbWlycm9yX2NoaW1lLndhdicsXG4gICAgICBjdXJ0YWluX3N3b29zaDogJ2Fzc2V0cy9hdWRpby9jdXJ0YWluX3N3b29zaC53YXYnLFxuICAgICAgYXBwbGF1c2U6ICdhc3NldHMvYXVkaW8vYXBwbGF1c2Uud2F2JyxcbiAgICAgIGRpcmVjdG9yX3N0YW1wOiAnYXNzZXRzL2F1ZGlvL2RpcmVjdG9yX3N0YW1wLndhdicsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zMiwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXkoa2V5OiBTZnhLZXksIG9wdHM/OiB7IHZvbHVtZT86IG51bWJlcjsgcmF0ZT86IG51bWJlcjsgaml0dGVyPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KGtleSwgb3B0cyk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgcmV0dXJuIHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgfVxufVxuXG5leHBvcnQgY29uc3Qgd2FyZHJvYmVBdWRpbyA9IG5ldyBXYXJkcm9iZUF1ZGlvKCk7XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IFdhcmRyb2JlU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnd2FyZHJvYmVfd29yZF9zdHlsaXN0X3YxJztcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogV2FyZHJvYmVTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICBiZXN0U3RhcnNCeVNob3c6IHt9LFxuICBzaG93c0NvbXBsZXRlZDogMCxcbn07XG5cbmxldCBjYWNoZWRTYXZlOiBXYXJkcm9iZVNhdmVEYXRhID0geyAuLi5ERUZBVUxUX1NBVkUsIGJlc3RTdGFyc0J5U2hvdzoge30gfTtcblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8V2FyZHJvYmVTYXZlRGF0YT4ge1xuICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxXYXJkcm9iZVNhdmVEYXRhPj4oU0FWRV9LRVksIERFRkFVTFRfU0FWRSk7XG4gIGNvbnN0IHN0YXJzTWFwOiBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+ID0ge307XG4gIGlmIChyYXcgJiYgdHlwZW9mIHJhdy5iZXN0U3RhcnNCeVNob3cgPT09ICdvYmplY3QnICYmIHJhdy5iZXN0U3RhcnNCeVNob3cgIT09IG51bGwpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhyYXcuYmVzdFN0YXJzQnlTaG93KSkge1xuICAgICAgaWYgKHR5cGVvZiB2ID09PSAnbnVtYmVyJyAmJiBOdW1iZXIuaXNGaW5pdGUodikpIHtcbiAgICAgICAgc3RhcnNNYXBba10gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigzLCBNYXRoLmZsb29yKHYpKSk7XG4gICAgICB9XG4gICAgfVxuICB9XG4gIGNhY2hlZFNhdmUgPSB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBoaWdoU2NvcmU6XG4gICAgICB0eXBlb2YgcmF3Py5oaWdoU2NvcmUgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZShyYXcuaGlnaFNjb3JlKVxuICAgICAgICA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3IocmF3LmhpZ2hTY29yZSkpXG4gICAgICAgIDogMCxcbiAgICBiZXN0U3RhcnNCeVNob3c6IHN0YXJzTWFwLFxuICAgIHNob3dzQ29tcGxldGVkOlxuICAgICAgdHlwZW9mIHJhdz8uc2hvd3NDb21wbGV0ZWQgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZShyYXcuc2hvd3NDb21wbGV0ZWQpXG4gICAgICAgID8gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihyYXcuc2hvd3NDb21wbGV0ZWQpKVxuICAgICAgICA6IDAsXG4gIH07XG4gIHJldHVybiBjYWNoZWRTYXZlO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0Q2FjaGVkU2F2ZSgpOiBXYXJkcm9iZVNhdmVEYXRhIHtcbiAgcmV0dXJuIGNhY2hlZFNhdmU7XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiByZWNvcmRTaG93Q29tcGxldGlvbihcbiAgc2hvd0lkOiBzdHJpbmcsXG4gIHNjb3JlOiBudW1iZXIsXG4gIHN0YXJzOiAxIHwgMiB8IDMsXG4pOiBQcm9taXNlPFdhcmRyb2JlU2F2ZURhdGE+IHtcbiAgY29uc3QgcHJldlN0YXJzID0gY2FjaGVkU2F2ZS5iZXN0U3RhcnNCeVNob3dbc2hvd0lkXSA/PyAwO1xuICBjYWNoZWRTYXZlID0ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgaGlnaFNjb3JlOiBNYXRoLm1heChjYWNoZWRTYXZlLmhpZ2hTY29yZSwgTWF0aC5mbG9vcihzY29yZSkpLFxuICAgIGJlc3RTdGFyc0J5U2hvdzoge1xuICAgICAgLi4uY2FjaGVkU2F2ZS5iZXN0U3RhcnNCeVNob3csXG4gICAgICBbc2hvd0lkXTogTWF0aC5tYXgocHJldlN0YXJzLCBzdGFycyksXG4gICAgfSxcbiAgICBzaG93c0NvbXBsZXRlZDogY2FjaGVkU2F2ZS5zaG93c0NvbXBsZXRlZCArIDEsXG4gIH07XG4gIGF3YWl0IHNhdmVTdGF0ZShTQVZFX0tFWSwgY2FjaGVkU2F2ZSk7XG4gIHJldHVybiBjYWNoZWRTYXZlO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IENBVEVHT1JZX09SREVSLCBDQVRFR09SWV9NRVRBIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgU0hPV1MgfSBmcm9tICcuLi9kYXRhL2Nvc3R1bWVzJztcbmltcG9ydCB7IHdhcmRyb2JlQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBnZXRDYWNoZWRTYXZlIH0gZnJvbSAnLi4vc3RvcmFnZSc7XG5pbXBvcnQgeyBwYXRjaEdhbWVTdGF0ZSB9IGZyb20gJy4uL2dhbWVTdGF0ZSc7XG5cbmV4cG9ydCBjbGFzcyBUaXRsZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzZWxlY3RlZFNob3cgPSAwO1xuICBwcml2YXRlIHN0YXJ0aW5nID0gZmFsc2U7XG4gIHByaXZhdGUgcm9vdENvbnRhaW5lcj86IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgb25SZXNpemVCb3VuZD86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdUaXRsZVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KGRhdGE/OiB7IHNob3dJbmRleD86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5zdGFydGluZyA9IGZhbHNlO1xuICAgIGlmICh0eXBlb2YgZGF0YT8uc2hvd0luZGV4ID09PSAnbnVtYmVyJykge1xuICAgICAgdGhpcy5zZWxlY3RlZFNob3cgPSBQaGFzZXIuTWF0aC5DbGFtcChkYXRhLnNob3dJbmRleCwgMCwgU0hPV1MubGVuZ3RoIC0gMSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBwYXRjaEdhbWVTdGF0ZSh7XG4gICAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgICBzaG93SW5kZXg6IHRoaXMuc2VsZWN0ZWRTaG93LFxuICAgICAgY29zdHVtZUluZGV4OiAwLFxuICAgICAgY29zdHVtZVNvbHZlZDogZmFsc2UsXG4gICAgfSk7XG5cbiAgICB0aGlzLmJ1aWxkTGF5b3V0KCk7XG5cbiAgICB0aGlzLm9uUmVzaXplQm91bmQgPSAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc2NlbmUuaXNBY3RpdmUoJ1RpdGxlU2NlbmUnKSkgcmV0dXJuO1xuICAgICAgdGhpcy5idWlsZExheW91dCgpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcblxuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUVOVEVSJywgKCkgPT4gdGhpcy5iZWdpblNob3coKSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tU1BBQ0UnLCAoKSA9PiB0aGlzLmJlZ2luU2hvdygpKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMub25SZXNpemVCb3VuZCkge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/LnJlbW92ZUFsbExpc3RlbmVycygpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZExheW91dCgpOiB2b2lkIHtcbiAgICB0aGlzLnJvb3RDb250YWluZXI/LmRlc3Ryb3kodHJ1ZSk7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNTAwIHx8IHcgPCA3MjA7XG5cbiAgICBjb25zdCByb290ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMucm9vdENvbnRhaW5lciA9IHJvb3Q7XG5cbiAgICAvLyAxLiBMaXZlIGFuaW1hdGVkIGJhY2tzdGFnZSByb29tIGJhY2tkcm9wIChjb3Zlci1zY2FsZWQpXG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5pbWFnZSh3IC8gMiwgaCAvIDIsICdiYWNrc3RhZ2Vfcm9vbScpO1xuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gYmcud2lkdGgsIGggLyBiZy5oZWlnaHQpO1xuICAgIGJnLnNldFNjYWxlKGJnU2NhbGUpO1xuICAgIHJvb3QuYWRkKGJnKTtcblxuICAgIC8vIFN1YnRsZSB3YXJtIHZpZ25ldHRlIG92ZXJsYXkgc28gbWFycXVlZSBzdGFuZHMgb3V0IGNyaXNwbHlcbiAgICBjb25zdCB2aWduZXR0ZSA9IHRoaXMuYWRkLnJlY3RhbmdsZSh3IC8gMiwgaCAvIDIsIHcsIGgsIDB4MTYwYTA4LCAwLjQyKTtcbiAgICByb290LmFkZCh2aWduZXR0ZSk7XG5cbiAgICAvLyBXYXJtIHN0YWdlIHNwb3RsaWdodCBjb25lIG92ZXIgbGVmdCBtYW5uZXF1aW5cbiAgICBjb25zdCBzcG90WCA9IGNvbXBhY3QgPyB3ICogMC4xNCA6IHcgKiAwLjE3O1xuICAgIGNvbnN0IHNwb3RHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHNwb3RHZnguZmlsbFN0eWxlKDB4ZmZlN2E4LCAwLjE0KTtcbiAgICBzcG90R2Z4LmZpbGxUcmlhbmdsZShzcG90WCwgMCwgc3BvdFggLSB3ICogMC4xNCwgaCwgc3BvdFggKyB3ICogMC4xNCwgaCk7XG4gICAgcm9vdC5hZGQoc3BvdEdmeCk7XG5cbiAgICAvLyBBbmltYXRlZCBwcmV2aWV3IG1hbm5lcXVpbiArIGNyaW1zb24gY2xvYWsgb24gdGhlIGxlZnRcbiAgICBjb25zdCBtYW5TY2FsZSA9IE1hdGgubWluKChoICogMC42MikgLyA0MjAsICh3ICogMC4xNykgLyAxMjgpO1xuICAgIGNvbnN0IG1hbm5lcXVpbiA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2Uoc3BvdFgsIGggKiAwLjYyLCAnbWFubmVxdWluX2Jhc2UnKVxuICAgICAgLnNldFNjYWxlKG1hblNjYWxlKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgcm9vdC5hZGQobWFubmVxdWluKTtcblxuICAgIGNvbnN0IGNsb2FrID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShzcG90WCwgaCAqIDAuNDk1LCAnY29zdHVtZV9jbG9haycpXG4gICAgICAuc2V0U2NhbGUobWFuU2NhbGUgKiAwLjY0KVxuICAgICAgLnNldFRpbnQoMHhjODRiNjEpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC4zMik7XG4gICAgcm9vdC5hZGQoY2xvYWspO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IFttYW5uZXF1aW4sIGNsb2FrXSxcbiAgICAgIHk6ICcrPTUnLFxuICAgICAgZHVyYXRpb246IDIxMDAsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgcmVwZWF0OiAtMSxcbiAgICAgIGVhc2U6ICdTaW5lLmVhc2VJbk91dCcsXG4gICAgfSk7XG5cbiAgICAvLyBPcm5hdGUgSGludCBNaXJyb3Igb24gdGhlIHJpZ2h0XG4gICAgY29uc3QgbWlycm9yWCA9IGNvbXBhY3QgPyB3ICogMC44NiA6IHcgKiAwLjgzO1xuICAgIGNvbnN0IG1pcnJvclNjYWxlID0gTWF0aC5taW4oKGggKiAwLjQ2KSAvIDM2MCwgKHcgKiAwLjE4KSAvIDI1Nik7XG4gICAgY29uc3QgbWlycm9yID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShtaXJyb3JYLCBoICogMC42NCwgJ2hpbnRfbWlycm9yJylcbiAgICAgIC5zZXRTY2FsZShtaXJyb3JTY2FsZSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHJvb3QuYWRkKG1pcnJvcik7XG5cbiAgICAvLyBNdXRlIGJ1dHRvbiB0b3AtcmlnaHRcbiAgICB0aGlzLmNyZWF0ZU11dGVCdXR0b24ocm9vdCwgdyAtIDQ0LCAyOCk7XG5cbiAgICAvLyBDZW50ZXIgTWFycXVlZSBDYXJkXG4gICAgY29uc3QgY2FyZFcgPSBNYXRoLm1pbih3ICogKGNvbXBhY3QgPyAwLjcyIDogMC41NiksIDY2MCk7XG4gICAgY29uc3QgY2FyZEggPSBNYXRoLm1pbihoICogKGNvbXBhY3QgPyAwLjg2IDogMC42OCksIDQ0NSk7XG4gICAgY29uc3QgY3ggPSB3IC8gMjtcbiAgICBjb25zdCBjeSA9IGggLyAyICsgKGNvbXBhY3QgPyA0IDogNik7XG5cbiAgICBjb25zdCBjYXJkU2hhZG93ID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoY3ggKyA0LCBjeSArIDYsIGNhcmRXLCBjYXJkSCwgMHgwYjA1MDQsIDAuNTUpXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgcm9vdC5hZGQoY2FyZFNoYWRvdyk7XG5cbiAgICBjb25zdCBjYXJkQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNhcmRCZy5maWxsU3R5bGUoMHgyZDE4MTQsIDAuOTQpO1xuICAgIGNhcmRCZy5maWxsUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE4KTtcbiAgICBjYXJkQmcubGluZVN0eWxlKDMsIDB4ZDlhODRlLCAxKTtcbiAgICBjYXJkQmcuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE4KTtcbiAgICBjYXJkQmcubGluZVN0eWxlKDEsIDB4OGM2MjJiLCAwLjcpO1xuICAgIGNhcmRCZy5zdHJva2VSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiArIDcsIGN5IC0gY2FyZEggLyAyICsgNywgY2FyZFcgLSAxNCwgY2FyZEggLSAxNCwgMTMpO1xuICAgIHJvb3QuYWRkKGNhcmRCZyk7XG5cbiAgICAvLyBFeWVicm93IGJhZGdlXG4gICAgY29uc3QgdG9wWSA9IGN5IC0gY2FyZEggLyAyO1xuICAgIGNvbnN0IGV5ZWJyb3cgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIHRvcFkgKyAoY29tcGFjdCA/IDIyIDogMzApLCAnQkFDS1NUQUdFIEdSQU1NQVIgVEhFQVRFUiBcdTIwMjIgR1JBREVTIDRcdTIwMTM1Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjZThjNDc0JyxcbiAgICAgICAgbGV0dGVyU3BhY2luZzogMS41LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICByb290LmFkZChleWVicm93KTtcblxuICAgIC8vIE1haW4gVGl0bGVcbiAgICBjb25zdCB0aXRsZVNpemUgPSBjb21wYWN0ID8gTWF0aC5tYXgoMjQsIE1hdGgubWluKDM0LCBjYXJkVyAqIDAuMDY1KSkgOiBNYXRoLm1pbig0NCwgY2FyZFcgKiAwLjA3Mik7XG4gICAgY29uc3QgdGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIHRvcFkgKyAoY29tcGFjdCA/IDUyIDogNzIpLCAnV2FyZHJvYmUgV29yZCBTdHlsaXN0Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGAke01hdGgucm91bmQodGl0bGVTaXplKX1weGAsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjRkNicsXG4gICAgICAgIHN0cm9rZTogJyMzYTFhMTAnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHJvb3QuYWRkKHRpdGxlKTtcblxuICAgIC8vIFN1YnRpdGxlXG4gICAgY29uc3Qgc3VidGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIGN4LFxuICAgICAgICB0b3BZICsgKGNvbXBhY3QgPyA4MiA6IDExMiksXG4gICAgICAgICdTbGlkZSBhZGplY3RpdmUgdGFncyBvbnRvIHRoZSBoYW5nZXIgcmFpbCBpbiBSb3lhbCBPcmRlciB0byBkcmVzcyB0aGUgbWFubmVxdWluIScsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEycHgnIDogJzE1cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2VkZDliNycsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiBjYXJkVyAtIDQ4IH0sXG4gICAgICAgIH0sXG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgcm9vdC5hZGQoc3VidGl0bGUpO1xuXG4gICAgLy8gNy1QZWcgUm95YWwgT3JkZXIgUHJldmlldyBTdHJpcFxuICAgIGNvbnN0IHBlZ1kgPSB0b3BZICsgKGNvbXBhY3QgPyAxMjAgOiAxNjIpO1xuICAgIGNvbnN0IHBlZ0dhcCA9IGNvbXBhY3QgPyA0IDogNjtcbiAgICBjb25zdCB0b3RhbFBlZ1cgPSBjYXJkVyAtIDQ0O1xuICAgIGNvbnN0IHBlZ1cgPSAodG90YWxQZWdXIC0gcGVnR2FwICogNikgLyA3O1xuICAgIGNvbnN0IHBlZ0ggPSBjb21wYWN0ID8gMjggOiAzNDtcbiAgICBjb25zdCBwZWdTdGFydFggPSBjeCAtIHRvdGFsUGVnVyAvIDIgKyBwZWdXIC8gMjtcblxuICAgIENBVEVHT1JZX09SREVSLmZvckVhY2goKGNhdCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBtZXRhID0gQ0FURUdPUllfTUVUQVtjYXRdO1xuICAgICAgY29uc3QgcHggPSBwZWdTdGFydFggKyBpZHggKiAocGVnVyArIHBlZ0dhcCk7XG4gICAgICBjb25zdCBwaWxsID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIHBpbGwuZmlsbFN0eWxlKG1ldGEuY29sb3JOdW0sIDEpO1xuICAgICAgcGlsbC5maWxsUm91bmRlZFJlY3QocHggLSBwZWdXIC8gMiwgcGVnWSAtIHBlZ0ggLyAyLCBwZWdXLCBwZWdILCA3KTtcbiAgICAgIHBpbGwubGluZVN0eWxlKDEuNSwgMHhmZmYzZDQsIDAuNjUpO1xuICAgICAgcGlsbC5zdHJva2VSb3VuZGVkUmVjdChweCAtIHBlZ1cgLyAyLCBwZWdZIC0gcGVnSCAvIDIsIHBlZ1csIHBlZ0gsIDcpO1xuICAgICAgcm9vdC5hZGQocGlsbCk7XG5cbiAgICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQocHgsIHBlZ1ksIGNvbXBhY3QgPyBtZXRhLnNob3J0TGFiZWwgOiBtZXRhLmxhYmVsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMHB4JyA6ICcxMnB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICAgIHN0cm9rZTogJyMxYTBjMDknLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogMixcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgcm9vdC5hZGQobGFiZWwpO1xuICAgIH0pO1xuXG4gICAgLy8gU2hvdyBTZWxlY3RvciBQaWxsc1xuICAgIGNvbnN0IHNhdmUgPSBnZXRDYWNoZWRTYXZlKCk7XG4gICAgY29uc3Qgc2hvd1Jvd1kgPSB0b3BZICsgKGNvbXBhY3QgPyAxNzQgOiAyMzgpO1xuICAgIGNvbnN0IHNob3dMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgc2hvd1Jvd1kgLSAoY29tcGFjdCA/IDI2IDogMzQpLCAnQ2hvb3NlIFRvbmlnaHRcdTIwMTlzIFNob3c6Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZTZjODhhJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgcm9vdC5hZGQoc2hvd0xhYmVsKTtcblxuICAgIGNvbnN0IHBpbGxHYXAgPSAxMDtcbiAgICBjb25zdCBwaWxsVyA9IChjYXJkVyAtIDU2IC0gcGlsbEdhcCAqIDIpIC8gMztcbiAgICBjb25zdCBwaWxsSCA9IGNvbXBhY3QgPyA1NCA6IDcyO1xuICAgIGNvbnN0IHBpbGxTdGFydFggPSBjeCAtIChjYXJkVyAtIDU2KSAvIDIgKyBwaWxsVyAvIDI7XG5cbiAgICBTSE9XUy5mb3JFYWNoKChzaG93LCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHB4ID0gcGlsbFN0YXJ0WCArIGlkeCAqIChwaWxsVyArIHBpbGxHYXApO1xuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IGlkeCA9PT0gdGhpcy5zZWxlY3RlZFNob3c7XG4gICAgICBjb25zdCBlYXJuZWRTdGFycyA9IHNhdmUuYmVzdFN0YXJzQnlTaG93W3Nob3cuaWRdID8/IDA7XG5cbiAgICAgIGNvbnN0IGJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcihweCwgc2hvd1Jvd1kgKyAoY29tcGFjdCA/IDggOiAxNCkpO1xuICAgICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBnLmZpbGxTdHlsZShpc1NlbGVjdGVkID8gMHg1YzI3MjQgOiAweDNiMjIxYywgMSk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdCgtcGlsbFcgLyAyLCAtcGlsbEggLyAyLCBwaWxsVywgcGlsbEgsIDEwKTtcbiAgICAgIGcubGluZVN0eWxlKGlzU2VsZWN0ZWQgPyAyLjUgOiAxLjUsIGlzU2VsZWN0ZWQgPyAweGYyYzQ1YSA6IDB4OGE2NDQzLCAxKTtcbiAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoLXBpbGxXIC8gMiwgLXBpbGxIIC8gMiwgcGlsbFcsIHBpbGxILCAxMCk7XG5cbiAgICAgIGNvbnN0IHQxID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgY29tcGFjdCA/IC0xMyA6IC0xNywgYFNob3cgJHtpZHggKyAxfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxM3B4JyA6ICcxNnB4JyxcbiAgICAgICAgICBjb2xvcjogaXNTZWxlY3RlZCA/ICcjZmZlNTk5JyA6ICcjZTZjZmIwJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBzaG9ydFRpdGxlID0gc2hvdy50aXRsZS5yZXBsYWNlKC9eVGhlIC8sICcnKTtcbiAgICAgIGNvbnN0IHQyID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgY29tcGFjdCA/IDMgOiAzLCBzaG9ydFRpdGxlLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMHB4JyA6ICcxMXB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmMmUyYzcnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogcGlsbFcgLSAxMCB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGNvbnN0IHN0YXJTdHIgPSBlYXJuZWRTdGFycyA+IDAgPyAnXHUyNjA1Jy5yZXBlYXQoZWFybmVkU3RhcnMpICsgJ1x1MjYwNicucmVwZWF0KDMgLSBlYXJuZWRTdGFycykgOiAnXHUyNjA2XHUyNjA2XHUyNjA2JztcbiAgICAgIGNvbnN0IHQzID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgY29tcGFjdCA/IDE4IDogMjMsIHN0YXJTdHIsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnLFxuICAgICAgICAgIGNvbG9yOiBlYXJuZWRTdGFycyA+IDAgPyAnI2Y1Yzg0YycgOiAnIzhhNzI1OCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgYnRuLmFkZChbZywgdDEsIHQyLCB0M10pO1xuICAgICAgYnRuLnNldFNpemUocGlsbFcsIHBpbGxIKTtcbiAgICAgIGJ0bi5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgICBidG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICB3YXJkcm9iZUF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHdhcmRyb2JlQXVkaW8ucGxheSgndGFnX2NsaWNrJywgeyByYXRlOiAxLjA1IH0pO1xuICAgICAgICB0aGlzLnNlbGVjdGVkU2hvdyA9IGlkeDtcbiAgICAgICAgdGhpcy5idWlsZExheW91dCgpO1xuICAgICAgfSk7XG4gICAgICByb290LmFkZChidG4pO1xuICAgIH0pO1xuXG4gICAgLy8gUHJpbWFyeSBTdGFydCBDVEEgQnV0dG9uXG4gICAgY29uc3QgY3RhWSA9IGN5ICsgY2FyZEggLyAyIC0gKGNvbXBhY3QgPyA0MiA6IDU4KTtcbiAgICBjb25zdCBjdGFXID0gTWF0aC5taW4oMjYwLCBjYXJkVyAtIDYwKTtcbiAgICBjb25zdCBjdGFIID0gY29tcGFjdCA/IDQ0IDogNTI7XG4gICAgY29uc3QgY3RhID0gdGhpcy5hZGQuY29udGFpbmVyKGN4LCBjdGFZKTtcblxuICAgIGNvbnN0IGN0YUcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGRyYXdDdGEgPSAoaG92ZXI6IGJvb2xlYW4pID0+IHtcbiAgICAgIGN0YUcuY2xlYXIoKTtcbiAgICAgIGN0YUcuZmlsbFN0eWxlKGhvdmVyID8gMHhmMmM1NWMgOiAweGRiYTUzYiwgMSk7XG4gICAgICBjdGFHLmZpbGxSb3VuZGVkUmVjdCgtY3RhVyAvIDIsIC1jdGFIIC8gMiwgY3RhVywgY3RhSCwgMTIpO1xuICAgICAgY3RhRy5saW5lU3R5bGUoMi41LCAweGZmZjRjZiwgMC45KTtcbiAgICAgIGN0YUcuc3Ryb2tlUm91bmRlZFJlY3QoLWN0YVcgLyAyLCAtY3RhSCAvIDIsIGN0YVcsIGN0YUgsIDEyKTtcbiAgICB9O1xuICAgIGRyYXdDdGEoZmFsc2UpO1xuXG4gICAgY29uc3QgY3RhTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ09wZW4gQmFja3N0YWdlJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMjBweCcgOiAnMjRweCcsXG4gICAgICAgIGNvbG9yOiAnIzJiMTIwOScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY3RhLmFkZChbY3RhRywgY3RhTGFiZWxdKTtcbiAgICBjdGEuc2V0U2l6ZShjdGFXLCBjdGFIKTtcbiAgICBjdGEuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGN0YS5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgICBkcmF3Q3RhKHRydWUpO1xuICAgICAgY3RhLnNldFNjYWxlKDEuMDMpO1xuICAgIH0pO1xuICAgIGN0YS5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICAgIGRyYXdDdGEoZmFsc2UpO1xuICAgICAgY3RhLnNldFNjYWxlKDEpO1xuICAgIH0pO1xuICAgIGN0YS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmJlZ2luU2hvdygpO1xuICAgIH0pO1xuICAgIHJvb3QuYWRkKGN0YSk7XG5cbiAgICAvLyBIaWdoIHNjb3JlIGNhcHRpb25cbiAgICBpZiAoc2F2ZS5oaWdoU2NvcmUgPiAwKSB7XG4gICAgICBjb25zdCBocyA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGN4LCBjdGFZICsgY3RhSCAvIDIgKyAoY29tcGFjdCA/IDExIDogMTUpLCBgQmVzdCBTaG93IFNjb3JlOiAke3NhdmUuaGlnaFNjb3JlfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgY29sb3I6ICcjZDliYzhiJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgcm9vdC5hZGQoaHMpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlTXV0ZUJ1dHRvbihwYXJlbnQ6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIsIHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgYnRuID0gdGhpcy5hZGQuY29udGFpbmVyKHgsIHkpO1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiZy5maWxsU3R5bGUoMHgyZDE4MTQsIDAuOSk7XG4gICAgYmcuZmlsbFJvdW5kZWRSZWN0KC0zMiwgLTE4LCA2NCwgMzYsIDkpO1xuICAgIGJnLmxpbmVTdHlsZSgxLjUsIDB4ZDlhODRlLCAwLjkpO1xuICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC0zMiwgLTE4LCA2NCwgMzYsIDkpO1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCB3YXJkcm9iZUF1ZGlvLmlzTXV0ZWQoKSA/ICdcdTI2NkEgT2ZmJyA6ICdcdTI2NkEgT24nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjFkMCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGJ0bi5hZGQoW2JnLCB0eHRdKTtcbiAgICBidG4uc2V0U2l6ZSg2NCwgMzYpO1xuICAgIGJ0bi5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgYnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gd2FyZHJvYmVBdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0eHQuc2V0VGV4dChtdXRlZCA/ICdcdTI2NkEgT2ZmJyA6ICdcdTI2NkEgT24nKTtcbiAgICB9KTtcbiAgICBwYXJlbnQuYWRkKGJ0bik7XG4gIH1cblxuICBwdWJsaWMgYmVnaW5TaG93KG92ZXJyaWRlSW5kZXg/OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGFydGluZykgcmV0dXJuO1xuICAgIHRoaXMuc3RhcnRpbmcgPSB0cnVlO1xuICAgIGNvbnN0IGlkeCA9IHR5cGVvZiBvdmVycmlkZUluZGV4ID09PSAnbnVtYmVyJyA/IG92ZXJyaWRlSW5kZXggOiB0aGlzLnNlbGVjdGVkU2hvdztcbiAgICB3YXJkcm9iZUF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgd2FyZHJvYmVBdWRpby5wbGF5KCdjdXJ0YWluX3N3b29zaCcsIHsgdm9sdW1lOiAwLjcgfSk7XG4gICAgdGhpcy5zY2VuZS5zdGFydCgnV2FyZHJvYmVTY2VuZScsIHsgc2hvd0luZGV4OiBQaGFzZXIuTWF0aC5DbGFtcChpZHgsIDAsIFNIT1dTLmxlbmd0aCAtIDEpIH0pO1xuICB9XG59XG4iLCAiZXhwb3J0IHR5cGUgQWRqQ2F0ZWdvcnkgPVxuICB8ICdvcGluaW9uJ1xuICB8ICdzaXplJ1xuICB8ICdhZ2UnXG4gIHwgJ3NoYXBlJ1xuICB8ICdjb2xvcidcbiAgfCAnb3JpZ2luJ1xuICB8ICdtYXRlcmlhbCc7XG5cbmV4cG9ydCBjb25zdCBDQVRFR09SWV9PUkRFUjogcmVhZG9ubHkgQWRqQ2F0ZWdvcnlbXSA9IFtcbiAgJ29waW5pb24nLFxuICAnc2l6ZScsXG4gICdhZ2UnLFxuICAnc2hhcGUnLFxuICAnY29sb3InLFxuICAnb3JpZ2luJyxcbiAgJ21hdGVyaWFsJyxcbl0gYXMgY29uc3Q7XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ2F0ZWdvcnlNZXRhIHtcbiAga2V5OiBBZGpDYXRlZ29yeTtcbiAgbGFiZWw6IHN0cmluZztcbiAgc2hvcnRMYWJlbDogc3RyaW5nO1xuICByYW5rOiBudW1iZXI7XG4gIGNvbG9ySGV4OiBzdHJpbmc7XG4gIGNvbG9yTnVtOiBudW1iZXI7XG4gIGV4YW1wbGU6IHN0cmluZztcbiAgdGlwOiBzdHJpbmc7XG59XG5cbmV4cG9ydCBjb25zdCBDQVRFR09SWV9NRVRBOiBSZWNvcmQ8QWRqQ2F0ZWdvcnksIENhdGVnb3J5TWV0YT4gPSB7XG4gIG9waW5pb246IHtcbiAgICBrZXk6ICdvcGluaW9uJyxcbiAgICBsYWJlbDogJ09waW5pb24nLFxuICAgIHNob3J0TGFiZWw6ICdPUElOJyxcbiAgICByYW5rOiAwLFxuICAgIGNvbG9ySGV4OiAnI2Q5NWI3MCcsXG4gICAgY29sb3JOdW06IDB4ZDk1YjcwLFxuICAgIGV4YW1wbGU6ICdsb3ZlbHksIGRhenpsaW5nJyxcbiAgICB0aXA6ICdXaGF0IHlvdSB0aGluayBhYm91dCBpdCBjb21lcyBGSVJTVCEnLFxuICB9LFxuICBzaXplOiB7XG4gICAga2V5OiAnc2l6ZScsXG4gICAgbGFiZWw6ICdTaXplJyxcbiAgICBzaG9ydExhYmVsOiAnU0laRScsXG4gICAgcmFuazogMSxcbiAgICBjb2xvckhleDogJyNkOThhMmInLFxuICAgIGNvbG9yTnVtOiAweGQ5OGEyYixcbiAgICBleGFtcGxlOiAndGlueSwgZW5vcm1vdXMnLFxuICAgIHRpcDogJ0hvdyBiaWcgb3Igc21hbGwgaXQgaXMgZm9sbG93cyBPcGluaW9uLicsXG4gIH0sXG4gIGFnZToge1xuICAgIGtleTogJ2FnZScsXG4gICAgbGFiZWw6ICdBZ2UnLFxuICAgIHNob3J0TGFiZWw6ICdBR0UnLFxuICAgIHJhbms6IDIsXG4gICAgY29sb3JIZXg6ICcjNmM5YzQzJyxcbiAgICBjb2xvck51bTogMHg2YzljNDMsXG4gICAgZXhhbXBsZTogJ29sZCwgYW5jaWVudCwgbmV3JyxcbiAgICB0aXA6ICdIb3cgb2xkIGl0IGlzIGdvZXMgcmlnaHQgYWZ0ZXIgU2l6ZS4nLFxuICB9LFxuICBzaGFwZToge1xuICAgIGtleTogJ3NoYXBlJyxcbiAgICBsYWJlbDogJ1NoYXBlJyxcbiAgICBzaG9ydExhYmVsOiAnU0hBUEUnLFxuICAgIHJhbms6IDMsXG4gICAgY29sb3JIZXg6ICcjMmY4Zjk2JyxcbiAgICBjb2xvck51bTogMHgyZjhmOTYsXG4gICAgZXhhbXBsZTogJ3JvdW5kLCB3aWRlLCBwb2ludGVkJyxcbiAgICB0aXA6ICdJdHMgb3V0bGluZSBvciBzaGFwZSBzaXRzIGJldHdlZW4gQWdlIGFuZCBDb2xvci4nLFxuICB9LFxuICBjb2xvcjoge1xuICAgIGtleTogJ2NvbG9yJyxcbiAgICBsYWJlbDogJ0NvbG9yJyxcbiAgICBzaG9ydExhYmVsOiAnQ09MT1InLFxuICAgIHJhbms6IDQsXG4gICAgY29sb3JIZXg6ICcjNDM3M2M5JyxcbiAgICBjb2xvck51bTogMHg0MzczYzksXG4gICAgZXhhbXBsZTogJ2JsdWUsIGNyaW1zb24sIGdvbGRlbicsXG4gICAgdGlwOiAnQ29sb3IgY29tZXMgYWZ0ZXIgU2hhcGUgYW5kIGJlZm9yZSBPcmlnaW4uJyxcbiAgfSxcbiAgb3JpZ2luOiB7XG4gICAga2V5OiAnb3JpZ2luJyxcbiAgICBsYWJlbDogJ09yaWdpbicsXG4gICAgc2hvcnRMYWJlbDogJ09SSUcnLFxuICAgIHJhbms6IDUsXG4gICAgY29sb3JIZXg6ICcjODY1NGI4JyxcbiAgICBjb2xvck51bTogMHg4NjU0YjgsXG4gICAgZXhhbXBsZTogJ0ZyZW5jaCwgSXRhbGlhbiwgcm95YWwnLFxuICAgIHRpcDogJ1doZXJlIGl0IGNvbWVzIGZyb20gc2l0cyByaWdodCBiZWZvcmUgTWF0ZXJpYWwuJyxcbiAgfSxcbiAgbWF0ZXJpYWw6IHtcbiAgICBrZXk6ICdtYXRlcmlhbCcsXG4gICAgbGFiZWw6ICdNYXRlcmlhbCcsXG4gICAgc2hvcnRMYWJlbDogJ01BVEwnLFxuICAgIHJhbms6IDYsXG4gICAgY29sb3JIZXg6ICcjYjg1YzM4JyxcbiAgICBjb2xvck51bTogMHhiODVjMzgsXG4gICAgZXhhbXBsZTogJ3ZlbHZldCwgc2lsaywgd29vZGVuJyxcbiAgICB0aXA6ICdXaGF0IGl0IGlzIG1hZGUgb2YgQUxXQVlTIGh1Z3MgdGhlIG5vdW4hJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBpbnRlcmZhY2UgQWRqZWN0aXZlSXRlbSB7XG4gIHdvcmQ6IHN0cmluZztcbiAgY2F0ZWdvcnk6IEFkakNhdGVnb3J5O1xufVxuXG5leHBvcnQgdHlwZSBDb3N0dW1lU3ByaXRlS2V5ID1cbiAgfCAnY29zdHVtZV9oYXQnXG4gIHwgJ2Nvc3R1bWVfY2xvYWsnXG4gIHwgJ2Nvc3R1bWVfZ293bidcbiAgfCAnY29zdHVtZV9ib290cydcbiAgfCAnY29zdHVtZV9tYXNrJ1xuICB8ICdjb3N0dW1lX3NhdGNoZWwnXG4gIHwgJ2Nvc3R1bWVfdmVzdCc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ29zdHVtZVB1enpsZSB7XG4gIGlkOiBzdHJpbmc7XG4gIGRldGVybWluZXI6IHN0cmluZzsgLy8gJ2EnLCAnYW4nLCAndGhlJywgJ3R3bycsICdhIHBhaXIgb2YnXG4gIG5vdW46IHN0cmluZztcbiAgc3ByaXRlS2V5OiBDb3N0dW1lU3ByaXRlS2V5O1xuICB0aW50Q29sb3I6IG51bWJlcjtcbiAgc2l6ZVNjYWxlOiBudW1iZXI7XG4gIGFkamVjdGl2ZXM6IEFkamVjdGl2ZUl0ZW1bXTsgLy8gU3RvcmVkIGluIGNhbm9uaWNhbCBSb3lhbCBPcmRlcjsgc2NyYW1ibGVkIGF0IHJ1bnRpbWVcbiAgc2NyaXB0VGl0bGU6IHN0cmluZztcbiAgc2NyaXB0Q2x1ZTogc3RyaW5nO1xuICBhcHBsYXVzZUxpbmU6IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBTaG93RGVmaW5pdGlvbiB7XG4gIGlkOiBzdHJpbmc7XG4gIGluZGV4OiBudW1iZXI7XG4gIHRpdGxlOiBzdHJpbmc7XG4gIHN1YnRpdGxlOiBzdHJpbmc7XG4gIGNvc3R1bWVzOiBDb3N0dW1lUHV6emxlW107XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ29tcGxldGVkQ29zdHVtZVJlY29yZCB7XG4gIHB1enpsZTogQ29zdHVtZVB1enpsZTtcbiAgcGhyYXNlOiBzdHJpbmc7XG4gIGZpcnN0VHJ5OiBib29sZWFuO1xuICBhdHRlbXB0czogbnVtYmVyO1xuICBoaW50c1VzZWQ6IG51bWJlcjtcbiAgcG9pbnRzRWFybmVkOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2hvd1J1blJlc3VsdCB7XG4gIHNob3dJbmRleDogbnVtYmVyO1xuICBzaG93VGl0bGU6IHN0cmluZztcbiAgcmVjb3JkczogQ29tcGxldGVkQ29zdHVtZVJlY29yZFtdO1xuICB0b3RhbFNjb3JlOiBudW1iZXI7XG4gIGZpcnN0VHJ5Q291bnQ6IG51bWJlcjtcbiAgdG90YWxIaW50c1VzZWQ6IG51bWJlcjtcbiAgc3RhcnM6IDEgfCAyIHwgMztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBXYXJkcm9iZVNhdmVEYXRhIHtcbiAgc2NoZW1hVmVyc2lvbjogbnVtYmVyO1xuICBoaWdoU2NvcmU6IG51bWJlcjtcbiAgYmVzdFN0YXJzQnlTaG93OiBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+O1xuICBzaG93c0NvbXBsZXRlZDogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgc2NyZWVuOiAndGl0bGUnIHwgJ3BsYXlpbmcnIHwgJ2dhbWVvdmVyJztcbiAgc2NvcmU6IG51bWJlcjtcbiAgbGl2ZXM6IG51bWJlcjtcbiAgc2hvd0luZGV4OiBudW1iZXI7XG4gIGNvc3R1bWVJbmRleDogbnVtYmVyO1xuICB0b3RhbENvc3R1bWVzOiBudW1iZXI7XG4gIGNvc3R1bWVTb2x2ZWQ6IGJvb2xlYW47XG4gIGhpbnRzVXNlZDogbnVtYmVyO1xuICBmaXJzdFRyeUNvdW50OiBudW1iZXI7XG4gIHN0YXJzOiBudW1iZXI7XG4gIHBsYXllcjoge1xuICAgIHBsYWNlZFdvcmRzOiAoc3RyaW5nIHwgbnVsbClbXTtcbiAgICB0YXJnZXRPcmRlcjogc3RyaW5nW107XG4gICAgbm91bjogc3RyaW5nO1xuICB9O1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVIYW5kbGUge1xuICBzdGF0ZTogR2FtZVN0YXRlU25hcHNob3Q7XG4gIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkO1xuICBwYXVzZSgpOiB2b2lkO1xuICByZXN1bWUoKTogdm9pZDtcbiAgc3RhcnRTaG93PyhzaG93SW5kZXg/OiBudW1iZXIpOiB2b2lkO1xuICBzb2x2ZUN1cnJlbnRDb3N0dW1lPygpOiB2b2lkO1xufVxuXG5kZWNsYXJlIGdsb2JhbCB7XG4gIGludGVyZmFjZSBXaW5kb3cge1xuICAgIGdhbWU/OiBHYW1lSGFuZGxlO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgU2hvd0RlZmluaXRpb24sIENvc3R1bWVQdXp6bGUsIENBVEVHT1JZX01FVEEgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBTSE9XUzogU2hvd0RlZmluaXRpb25bXSA9IFtcbiAge1xuICAgIGlkOiAnbWlkbmlnaHRfbWFzcXVlcmFkZScsXG4gICAgaW5kZXg6IDAsXG4gICAgdGl0bGU6ICdUaGUgTWlkbmlnaHQgTWFzcXVlcmFkZScsXG4gICAgc3VidGl0bGU6ICdBY3QgSSBcdTIwMjIgT3BlbmluZyBHYWxhJyxcbiAgICBjb3N0dW1lczogW1xuICAgICAge1xuICAgICAgICBpZDogJ21tXzEnLFxuICAgICAgICBkZXRlcm1pbmVyOiAnYScsXG4gICAgICAgIG5vdW46ICdoYXQnLFxuICAgICAgICBzcHJpdGVLZXk6ICdjb3N0dW1lX2hhdCcsXG4gICAgICAgIHRpbnRDb2xvcjogMHg1YzhkZTAsXG4gICAgICAgIHNpemVTY2FsZTogMS4wOCxcbiAgICAgICAgYWRqZWN0aXZlczogW1xuICAgICAgICAgIHsgd29yZDogJ2NoYXJtaW5nJywgY2F0ZWdvcnk6ICdvcGluaW9uJyB9LFxuICAgICAgICAgIHsgd29yZDogJ3RhbGwnLCBjYXRlZ29yeTogJ3NpemUnIH0sXG4gICAgICAgICAgeyB3b3JkOiAnYmx1ZScsIGNhdGVnb3J5OiAnY29sb3InIH0sXG4gICAgICAgICAgeyB3b3JkOiAnZmVsdCcsIGNhdGVnb3J5OiAnbWF0ZXJpYWwnIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHNjcmlwdFRpdGxlOiAnQWN0IEksIFNjZW5lIDEgXHUyMDIyIFRoZSBBcnJpdmFsJyxcbiAgICAgICAgc2NyaXB0Q2x1ZTogJ1RoZSBzdGFnZWhhbmQgd2hpc3BlcnM6IFwiT3VyIGhlcm8gbmVlZHMgYSBkZWxpZ2h0ZnVsIHNreS10aW50ZWQgZmVsdCB0b3BwZXIgdGhhdCBzdGFuZHMgaGlnaCBhYm92ZSB0aGUgY3Jvd2QhXCInLFxuICAgICAgICBhcHBsYXVzZUxpbmU6ICdEYXNoaW5nISBUaGUgZmVhdGhlcmVkIGJyaW0gc3RlYWxzIHRoZSBzcG90bGlnaHQhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbW1fMicsXG4gICAgICAgIGRldGVybWluZXI6ICdhJyxcbiAgICAgICAgbm91bjogJ2Nsb2FrJyxcbiAgICAgICAgc3ByaXRlS2V5OiAnY29zdHVtZV9jbG9haycsXG4gICAgICAgIHRpbnRDb2xvcjogMHhjNDRiNWUsXG4gICAgICAgIHNpemVTY2FsZTogMS4wNixcbiAgICAgICAgYWRqZWN0aXZlczogW1xuICAgICAgICAgIHsgd29yZDogJ21hZ25pZmljZW50JywgY2F0ZWdvcnk6ICdvcGluaW9uJyB9LFxuICAgICAgICAgIHsgd29yZDogJ2xvbmcnLCBjYXRlZ29yeTogJ3NpemUnIH0sXG4gICAgICAgICAgeyB3b3JkOiAnY3JpbXNvbicsIGNhdGVnb3J5OiAnY29sb3InIH0sXG4gICAgICAgICAgeyB3b3JkOiAndmVsdmV0JywgY2F0ZWdvcnk6ICdtYXRlcmlhbCcgfSxcbiAgICAgICAgXSxcbiAgICAgICAgc2NyaXB0VGl0bGU6ICdBY3QgSSwgU2NlbmUgMiBcdTIwMjIgQmFsY29ueSBFbnRyYW5jZScsXG4gICAgICAgIHNjcmlwdENsdWU6ICdTY3JpcHQgbm90ZTogXCJTd2VlcGluZyBkcmFtYXRpY2FsbHkgYWNyb3NzIHRoZSBmbG9vcmJvYXJkcyBpbiByaWNoIHJlZCBwbHVzaCBmYWJyaWNcdTIwMTR0cnVseSBncmFuZCFcIicsXG4gICAgICAgIGFwcGxhdXNlTGluZTogJ01hZ25pZmljZW50ISBFdmVyeSB2ZWx2ZXQgZm9sZCBzaGltbWVycyB1bmRlciB0aGUgbGlnaHRzIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ21tXzMnLFxuICAgICAgICBkZXRlcm1pbmVyOiAnYScsXG4gICAgICAgIG5vdW46ICdtYXNrJyxcbiAgICAgICAgc3ByaXRlS2V5OiAnY29zdHVtZV9tYXNrJyxcbiAgICAgICAgdGludENvbG9yOiAweGU2YzE1YSxcbiAgICAgICAgc2l6ZVNjYWxlOiAwLjk0LFxuICAgICAgICBhZGplY3RpdmVzOiBbXG4gICAgICAgICAgeyB3b3JkOiAnbG92ZWx5JywgY2F0ZWdvcnk6ICdvcGluaW9uJyB9LFxuICAgICAgICAgIHsgd29yZDogJ2FudGlxdWUnLCBjYXRlZ29yeTogJ2FnZScgfSxcbiAgICAgICAgICB7IHdvcmQ6ICdnb2xkZW4nLCBjYXRlZ29yeTogJ2NvbG9yJyB9LFxuICAgICAgICAgIHsgd29yZDogJ0l0YWxpYW4nLCBjYXRlZ29yeTogJ29yaWdpbicgfSxcbiAgICAgICAgICB7IHdvcmQ6ICdwb3JjZWxhaW4nLCBjYXRlZ29yeTogJ21hdGVyaWFsJyB9LFxuICAgICAgICBdLFxuICAgICAgICBzY3JpcHRUaXRsZTogJ0FjdCBJLCBTY2VuZSAzIFx1MjAyMiBNYXNrZWQgV2FsdHonLFxuICAgICAgICBzY3JpcHRDbHVlOiAnU2NyaXB0IG5vdGU6IFwiQSB0cmVhc3VyZWQgaGVpcmxvb20gZnJvbSBWZW5pY2UsIGdsZWFtaW5nIGdvbGQgYW5kIGRlbGljYXRlIGFzIGZpbmUgY2hpbmEuXCInLFxuICAgICAgICBhcHBsYXVzZUxpbmU6ICdCZWxsaXNzaW1vISBBIHRydWUgVmVuZXRpYW4gbWFzcXVlcmFkZSBtYXN0ZXJwaWVjZSEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdtbV80JyxcbiAgICAgICAgZGV0ZXJtaW5lcjogJ2EnLFxuICAgICAgICBub3VuOiAndmVzdCcsXG4gICAgICAgIHNwcml0ZUtleTogJ2Nvc3R1bWVfdmVzdCcsXG4gICAgICAgIHRpbnRDb2xvcjogMHg0Y2E2NzgsXG4gICAgICAgIHNpemVTY2FsZTogMS4wLFxuICAgICAgICBhZGplY3RpdmVzOiBbXG4gICAgICAgICAgeyB3b3JkOiAnZGFwcGVyJywgY2F0ZWdvcnk6ICdvcGluaW9uJyB9LFxuICAgICAgICAgIHsgd29yZDogJ2ZpdHRlZCcsIGNhdGVnb3J5OiAnc2hhcGUnIH0sXG4gICAgICAgICAgeyB3b3JkOiAnZW1lcmFsZCcsIGNhdGVnb3J5OiAnY29sb3InIH0sXG4gICAgICAgICAgeyB3b3JkOiAnRW5nbGlzaCcsIGNhdGVnb3J5OiAnb3JpZ2luJyB9LFxuICAgICAgICAgIHsgd29yZDogJ3NpbGsnLCBjYXRlZ29yeTogJ21hdGVyaWFsJyB9LFxuICAgICAgICBdLFxuICAgICAgICBzY3JpcHRUaXRsZTogJ0FjdCBJSSwgU2NlbmUgMSBcdTIwMjIgVGhlIFBhcmxvcicsXG4gICAgICAgIHNjcmlwdENsdWU6ICdTY3JpcHQgbm90ZTogXCJUYWlsb3JlZCBuZWF0bHkgaW4gTG9uZG9uIGZyb20gZ2xvc3N5IGdyZWVuIGZhYnJpYyBmb3Igb3VyIHNoYXJwZXN0IGdlbnRsZW1hbi5cIicsXG4gICAgICAgIGFwcGxhdXNlTGluZTogJ1NwbGVuZGlkIHRhaWxvcmluZyEgQ3Jpc3Agc2VhbXMgYW5kIGVtZXJhbGQgc2hlZW4hJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnbW1fNScsXG4gICAgICAgIGRldGVybWluZXI6ICdhJyxcbiAgICAgICAgbm91bjogJ2dvd24nLFxuICAgICAgICBzcHJpdGVLZXk6ICdjb3N0dW1lX2dvd24nLFxuICAgICAgICB0aW50Q29sb3I6IDB4OWI3NmQ2LFxuICAgICAgICBzaXplU2NhbGU6IDEuMDQsXG4gICAgICAgIGFkamVjdGl2ZXM6IFtcbiAgICAgICAgICB7IHdvcmQ6ICdzdHVubmluZycsIGNhdGVnb3J5OiAnb3BpbmlvbicgfSxcbiAgICAgICAgICB7IHdvcmQ6ICdsYXJnZScsIGNhdGVnb3J5OiAnc2l6ZScgfSxcbiAgICAgICAgICB7IHdvcmQ6ICd2aW50YWdlJywgY2F0ZWdvcnk6ICdhZ2UnIH0sXG4gICAgICAgICAgeyB3b3JkOiAnZmxvd2luZycsIGNhdGVnb3J5OiAnc2hhcGUnIH0sXG4gICAgICAgICAgeyB3b3JkOiAnbGF2ZW5kZXInLCBjYXRlZ29yeTogJ2NvbG9yJyB9LFxuICAgICAgICAgIHsgd29yZDogJ0ZyZW5jaCcsIGNhdGVnb3J5OiAnb3JpZ2luJyB9LFxuICAgICAgICAgIHsgd29yZDogJ2xhY2UnLCBjYXRlZ29yeTogJ21hdGVyaWFsJyB9LFxuICAgICAgICBdLFxuICAgICAgICBzY3JpcHRUaXRsZTogJ0FjdCBJSSwgRmluYWxlIFx1MjAyMiBHcmFuZCBCYWxscm9vbScsXG4gICAgICAgIHNjcmlwdENsdWU6ICdTY3JpcHQgbm90ZTogXCJPdXIgc2hvd3N0b3BwaW5nIFBhcmlzaWFuIGhlaXJsb29tISBFdmVyeSBzaW5nbGUgUm95YWwgT3JkZXIgcGVnIGlzIG5lZWRlZCBmb3IgdGhpcyBmaW5hbGUhXCInLFxuICAgICAgICBhcHBsYXVzZUxpbmU6ICdTVEFORElORyBPVkFUSU9OISBBbGwgc2V2ZW4gYWRqZWN0aXZlIHBlZ3MgaW4gcm95YWwgaGFybW9ueSEnLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjbG9ja3dvcmtfb3BlcmEnLFxuICAgIGluZGV4OiAxLFxuICAgIHRpdGxlOiAnVGhlIENsb2Nrd29yayBPcGVyYScsXG4gICAgc3VidGl0bGU6ICdBY3QgSUkgXHUyMDIyIEJhY2tzdGFnZSBNeXN0ZXJ5JyxcbiAgICBjb3N0dW1lczogW1xuICAgICAge1xuICAgICAgICBpZDogJ2NvXzEnLFxuICAgICAgICBkZXRlcm1pbmVyOiAnYScsXG4gICAgICAgIG5vdW46ICdzYXRjaGVsJyxcbiAgICAgICAgc3ByaXRlS2V5OiAnY29zdHVtZV9zYXRjaGVsJyxcbiAgICAgICAgdGludENvbG9yOiAweGI4N2E0YixcbiAgICAgICAgc2l6ZVNjYWxlOiAwLjksXG4gICAgICAgIGFkamVjdGl2ZXM6IFtcbiAgICAgICAgICB7IHdvcmQ6ICdzdHVyZHknLCBjYXRlZ29yeTogJ29waW5pb24nIH0sXG4gICAgICAgICAgeyB3b3JkOiAnc21hbGwnLCBjYXRlZ29yeTogJ3NpemUnIH0sXG4gICAgICAgICAgeyB3b3JkOiAnb2xkJywgY2F0ZWdvcnk6ICdhZ2UnIH0sXG4gICAgICAgICAgeyB3b3JkOiAnbGVhdGhlcicsIGNhdGVnb3J5OiAnbWF0ZXJpYWwnIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHNjcmlwdFRpdGxlOiAnQWN0IEksIFNjZW5lIDEgXHUyMDIyIFRoZSBDb3VyaWVyJyxcbiAgICAgICAgc2NyaXB0Q2x1ZTogJ1NjcmlwdCBub3RlOiBcIlRoZSBtZXNzZW5nZXIgY2FycmllcyBzZWNyZXQgYmx1ZXByaW50cyBpbiBhIGNvbXBhY3QsIHdlbGwtd29ybiBoaWRlIGJhZy5cIicsXG4gICAgICAgIGFwcGxhdXNlTGluZTogJ1Nwb3Qgb24hIFJlYWR5IGZvciBhIG1pZG5pZ2h0IHJvb2Z0b3AgZGVsaXZlcnkhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY29fMicsXG4gICAgICAgIGRldGVybWluZXI6ICd0d28nLFxuICAgICAgICBub3VuOiAnYm9vdHMnLFxuICAgICAgICBzcHJpdGVLZXk6ICdjb3N0dW1lX2Jvb3RzJyxcbiAgICAgICAgdGludENvbG9yOiAweDZjN2E4YyxcbiAgICAgICAgc2l6ZVNjYWxlOiAxLjA4LFxuICAgICAgICBhZGplY3RpdmVzOiBbXG4gICAgICAgICAgeyB3b3JkOiAnc2hpbnknLCBjYXRlZ29yeTogJ29waW5pb24nIH0sXG4gICAgICAgICAgeyB3b3JkOiAndGFsbCcsIGNhdGVnb3J5OiAnc2l6ZScgfSxcbiAgICAgICAgICB7IHdvcmQ6ICduZXcnLCBjYXRlZ29yeTogJ2FnZScgfSxcbiAgICAgICAgICB7IHdvcmQ6ICdzaWx2ZXInLCBjYXRlZ29yeTogJ2NvbG9yJyB9LFxuICAgICAgICAgIHsgd29yZDogJ3N1ZWRlJywgY2F0ZWdvcnk6ICdtYXRlcmlhbCcgfSxcbiAgICAgICAgXSxcbiAgICAgICAgc2NyaXB0VGl0bGU6ICdBY3QgSSwgU2NlbmUgMiBcdTIwMjIgQmVsbCBUb3dlciBTdGVwcycsXG4gICAgICAgIHNjcmlwdENsdWU6ICdTY3JpcHQgbm90ZTogXCJGcmVzaCBmcm9tIHRoZSBjb2JibGVyXHUyMDE0Z2xlYW1pbmcgbWV0YWxsaWMtdG9uZWQgdGFsbCBib290cyBmb3IgdGhlIGxlYWQgdGVub3IhXCInLFxuICAgICAgICBhcHBsYXVzZUxpbmU6ICdCcmF2byEgVGhvc2UgYm9vdHMgY291bGQgbWFyY2ggYWNyb3NzIGFueSBzdGFnZSEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjb18zJyxcbiAgICAgICAgZGV0ZXJtaW5lcjogJ2EnLFxuICAgICAgICBub3VuOiAnaGF0JyxcbiAgICAgICAgc3ByaXRlS2V5OiAnY29zdHVtZV9oYXQnLFxuICAgICAgICB0aW50Q29sb3I6IDB4ZDk4YTRhLFxuICAgICAgICBzaXplU2NhbGU6IDEuMCxcbiAgICAgICAgYWRqZWN0aXZlczogW1xuICAgICAgICAgIHsgd29yZDogJ3F1aXJreScsIGNhdGVnb3J5OiAnb3BpbmlvbicgfSxcbiAgICAgICAgICB7IHdvcmQ6ICd3aWRlJywgY2F0ZWdvcnk6ICdzaGFwZScgfSxcbiAgICAgICAgICB7IHdvcmQ6ICdhbWJlcicsIGNhdGVnb3J5OiAnY29sb3InIH0sXG4gICAgICAgICAgeyB3b3JkOiAnU3dpc3MnLCBjYXRlZ29yeTogJ29yaWdpbicgfSxcbiAgICAgICAgICB7IHdvcmQ6ICd3b29sJywgY2F0ZWdvcnk6ICdtYXRlcmlhbCcgfSxcbiAgICAgICAgXSxcbiAgICAgICAgc2NyaXB0VGl0bGU6ICdBY3QgSUksIFNjZW5lIDEgXHUyMDIyIFdhdGNobWFrZXIgU2hvcCcsXG4gICAgICAgIHNjcmlwdENsdWU6ICdTY3JpcHQgbm90ZTogXCJBbiBlY2NlbnRyaWMgd2FybS1vcmFuZ2UgYWxwaW5lIGhhdCBzcHVuIGZyb20gY296eSBmbGVlY2Ugd2l0aCBhIGJyb2FkIGJyaW0uXCInLFxuICAgICAgICBhcHBsYXVzZUxpbmU6ICdNYXJ2ZWxvdXMhIFJpZ2h0IG9uIHRpbWUgbGlrZSBTd2lzcyBjbG9ja3dvcmshJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnY29fNCcsXG4gICAgICAgIGRldGVybWluZXI6ICdhJyxcbiAgICAgICAgbm91bjogJ2Nsb2FrJyxcbiAgICAgICAgc3ByaXRlS2V5OiAnY29zdHVtZV9jbG9haycsXG4gICAgICAgIHRpbnRDb2xvcjogMHg0YjVjOWUsXG4gICAgICAgIHNpemVTY2FsZTogMS4wOCxcbiAgICAgICAgYWRqZWN0aXZlczogW1xuICAgICAgICAgIHsgd29yZDogJ215c3RlcmlvdXMnLCBjYXRlZ29yeTogJ29waW5pb24nIH0sXG4gICAgICAgICAgeyB3b3JkOiAnaHVnZScsIGNhdGVnb3J5OiAnc2l6ZScgfSxcbiAgICAgICAgICB7IHdvcmQ6ICdhbmNpZW50JywgY2F0ZWdvcnk6ICdhZ2UnIH0sXG4gICAgICAgICAgeyB3b3JkOiAnaW5kaWdvJywgY2F0ZWdvcnk6ICdjb2xvcicgfSxcbiAgICAgICAgICB7IHdvcmQ6ICdTY290dGlzaCcsIGNhdGVnb3J5OiAnb3JpZ2luJyB9LFxuICAgICAgICAgIHsgd29yZDogJ2xpbmVuJywgY2F0ZWdvcnk6ICdtYXRlcmlhbCcgfSxcbiAgICAgICAgXSxcbiAgICAgICAgc2NyaXB0VGl0bGU6ICdBY3QgSUksIFNjZW5lIDMgXHUyMDIyIEZvZ2d5IFBpZXInLFxuICAgICAgICBzY3JpcHRDbHVlOiAnU2NyaXB0IG5vdGU6IFwiV292ZW4gY2VudHVyaWVzIGFnbyBpbiB0aGUgSGlnaGxhbmRzXHUyMDE0YW4gb3ZlcnNpemVkIG1pZG5pZ2h0LWJsdWUgY2FwZSBvZiB3b3ZlbiBmbGF4LlwiJyxcbiAgICAgICAgYXBwbGF1c2VMaW5lOiAnRHJhbWF0aWMhIFRoZSBhdWRpZW5jZSBnYXNwZWQgYXMgdGhlIGNhcGUgc3dpcmxlZCEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdjb181JyxcbiAgICAgICAgZGV0ZXJtaW5lcjogJ2EnLFxuICAgICAgICBub3VuOiAnc2F0Y2hlbCcsXG4gICAgICAgIHNwcml0ZUtleTogJ2Nvc3R1bWVfc2F0Y2hlbCcsXG4gICAgICAgIHRpbnRDb2xvcjogMHg1Mjk5YTgsXG4gICAgICAgIHNpemVTY2FsZTogMC44OCxcbiAgICAgICAgYWRqZWN0aXZlczogW1xuICAgICAgICAgIHsgd29yZDogJ3ByZWNpb3VzJywgY2F0ZWdvcnk6ICdvcGluaW9uJyB9LFxuICAgICAgICAgIHsgd29yZDogJ3RpbnknLCBjYXRlZ29yeTogJ3NpemUnIH0sXG4gICAgICAgICAgeyB3b3JkOiAnb2xkJywgY2F0ZWdvcnk6ICdhZ2UnIH0sXG4gICAgICAgICAgeyB3b3JkOiAnc3F1YXJlJywgY2F0ZWdvcnk6ICdzaGFwZScgfSxcbiAgICAgICAgICB7IHdvcmQ6ICd0ZWFsJywgY2F0ZWdvcnk6ICdjb2xvcicgfSxcbiAgICAgICAgICB7IHdvcmQ6ICdKYXBhbmVzZScsIGNhdGVnb3J5OiAnb3JpZ2luJyB9LFxuICAgICAgICAgIHsgd29yZDogJ2NvdHRvbicsIGNhdGVnb3J5OiAnbWF0ZXJpYWwnIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHNjcmlwdFRpdGxlOiAnQWN0IElJSSwgRmluYWxlIFx1MjAyMiBUaGUgR29sZGVuIEdlYXInLFxuICAgICAgICBzY3JpcHRDbHVlOiAnU2NyaXB0IG5vdGU6IFwiSW5zaWRlIHRoaXMgYm94eSBtaW5pYXR1cmUgdHJlYXN1cmUgcG91Y2ggZnJvbSBLeW90byBsaWVzIHRoZSBmaW5hbCBrZXkhXCInLFxuICAgICAgICBhcHBsYXVzZUxpbmU6ICdFTkNPUkUhIEFsbCBzZXZlbiBSb3lhbCBPcmRlciB0YWdzIGNsaWNrZWQgbGlrZSBnZWFycyEnLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdyb3lhbF9nYXJkZW5fZ2FsYScsXG4gICAgaW5kZXg6IDIsXG4gICAgdGl0bGU6ICdUaGUgUm95YWwgR2FyZGVuIEdhbGEnLFxuICAgIHN1YnRpdGxlOiAnQWN0IElJSSBcdTIwMjIgR3JhbmQgRW5jb3JlJyxcbiAgICBjb3N0dW1lczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3JnXzEnLFxuICAgICAgICBkZXRlcm1pbmVyOiAnYScsXG4gICAgICAgIG5vdW46ICd2ZXN0JyxcbiAgICAgICAgc3ByaXRlS2V5OiAnY29zdHVtZV92ZXN0JyxcbiAgICAgICAgdGludENvbG9yOiAweGU2Yjg0YyxcbiAgICAgICAgc2l6ZVNjYWxlOiAxLjAsXG4gICAgICAgIGFkamVjdGl2ZXM6IFtcbiAgICAgICAgICB7IHdvcmQ6ICdlbGVnYW50JywgY2F0ZWdvcnk6ICdvcGluaW9uJyB9LFxuICAgICAgICAgIHsgd29yZDogJ21vZGVybicsIGNhdGVnb3J5OiAnYWdlJyB9LFxuICAgICAgICAgIHsgd29yZDogJ2dvbGRlbicsIGNhdGVnb3J5OiAnY29sb3InIH0sXG4gICAgICAgICAgeyB3b3JkOiAnc2F0aW4nLCBjYXRlZ29yeTogJ21hdGVyaWFsJyB9LFxuICAgICAgICBdLFxuICAgICAgICBzY3JpcHRUaXRsZTogJ0FjdCBJLCBTY2VuZSAxIFx1MjAyMiBSb3NlIEhlZGdlJyxcbiAgICAgICAgc2NyaXB0Q2x1ZTogJ1NjcmlwdCBub3RlOiBcIkEgc2xlZWsgY29udGVtcG9yYXJ5IHdhaXN0Y29hdCBnbGVhbWluZyBsaWtlIG1vcm5pbmcgc3Vuc2hpbmUgaW4gc21vb3RoIHNoZWVuLlwiJyxcbiAgICAgICAgYXBwbGF1c2VMaW5lOiAnUmFkaWFudCEgVGhlIHNwb3RsaWdodCBsb3ZlcyB0aGF0IHNhdGluIHNoZWVuIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3JnXzInLFxuICAgICAgICBkZXRlcm1pbmVyOiAnYScsXG4gICAgICAgIG5vdW46ICdtYXNrJyxcbiAgICAgICAgc3ByaXRlS2V5OiAnY29zdHVtZV9tYXNrJyxcbiAgICAgICAgdGludENvbG9yOiAweGUwNzU5NixcbiAgICAgICAgc2l6ZVNjYWxlOiAwLjk2LFxuICAgICAgICBhZGplY3RpdmVzOiBbXG4gICAgICAgICAgeyB3b3JkOiAnZ3JhY2VmdWwnLCBjYXRlZ29yeTogJ29waW5pb24nIH0sXG4gICAgICAgICAgeyB3b3JkOiAnb3ZhbCcsIGNhdGVnb3J5OiAnc2hhcGUnIH0sXG4gICAgICAgICAgeyB3b3JkOiAncm9zZScsIGNhdGVnb3J5OiAnY29sb3InIH0sXG4gICAgICAgICAgeyB3b3JkOiAnU3BhbmlzaCcsIGNhdGVnb3J5OiAnb3JpZ2luJyB9LFxuICAgICAgICAgIHsgd29yZDogJ3BhcGVyJywgY2F0ZWdvcnk6ICdtYXRlcmlhbCcgfSxcbiAgICAgICAgXSxcbiAgICAgICAgc2NyaXB0VGl0bGU6ICdBY3QgSSwgU2NlbmUgMyBcdTIwMjIgTGFudGVybiBQYXZpbGlvbicsXG4gICAgICAgIHNjcmlwdENsdWU6ICdTY3JpcHQgbm90ZTogXCJEZWxpY2F0ZWx5IGNyYWZ0ZWQgaW4gTWFkcmlkIGZyb20gc2N1bHB0ZWQgcGV0YWwtcGluayBzaGVldHMuXCInLFxuICAgICAgICBhcHBsYXVzZUxpbmU6ICdFeHF1aXNpdGUhIEdyYWNlZnVsIGFzIGEgZ2FyZGVuIGJ1dHRlcmZseSEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyZ18zJyxcbiAgICAgICAgZGV0ZXJtaW5lcjogJ3R3bycsXG4gICAgICAgIG5vdW46ICdib290cycsXG4gICAgICAgIHNwcml0ZUtleTogJ2Nvc3R1bWVfYm9vdHMnLFxuICAgICAgICB0aW50Q29sb3I6IDB4NWM5NjVjLFxuICAgICAgICBzaXplU2NhbGU6IDAuOTIsXG4gICAgICAgIGFkamVjdGl2ZXM6IFtcbiAgICAgICAgICB7IHdvcmQ6ICdjb3p5JywgY2F0ZWdvcnk6ICdvcGluaW9uJyB9LFxuICAgICAgICAgIHsgd29yZDogJ3Nob3J0JywgY2F0ZWdvcnk6ICdzaXplJyB9LFxuICAgICAgICAgIHsgd29yZDogJ2N1cnZlZCcsIGNhdGVnb3J5OiAnc2hhcGUnIH0sXG4gICAgICAgICAgeyB3b3JkOiAnbW9zcycsIGNhdGVnb3J5OiAnY29sb3InIH0sXG4gICAgICAgICAgeyB3b3JkOiAnSXJpc2gnLCBjYXRlZ29yeTogJ29yaWdpbicgfSxcbiAgICAgICAgICB7IHdvcmQ6ICdmZWx0JywgY2F0ZWdvcnk6ICdtYXRlcmlhbCcgfSxcbiAgICAgICAgXSxcbiAgICAgICAgc2NyaXB0VGl0bGU6ICdBY3QgSUksIFNjZW5lIDIgXHUyMDIyIFNlY3JldCBPcmNoYXJkJyxcbiAgICAgICAgc2NyaXB0Q2x1ZTogJ1NjcmlwdCBub3RlOiBcIlRoZSBnYXJkZW4gc3ByaXRlIGRhbmNlcyBpbiBsb3csIGN1cnZlZCB3b29kbGFuZC1ncmVlbiBib290cyBmcm9tIER1Ymxpbi5cIicsXG4gICAgICAgIGFwcGxhdXNlTGluZTogJ0NoYXJtaW5nISBMaWdodCBvbiB0aGUgc3RhZ2UgYm9hcmRzIGFuZCBmdWxsIG9mIHdoaW1zeSEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdyZ180JyxcbiAgICAgICAgZGV0ZXJtaW5lcjogJ2EnLFxuICAgICAgICBub3VuOiAnZ293bicsXG4gICAgICAgIHNwcml0ZUtleTogJ2Nvc3R1bWVfZ293bicsXG4gICAgICAgIHRpbnRDb2xvcjogMHg1NmEzYzksXG4gICAgICAgIHNpemVTY2FsZTogMS4wNSxcbiAgICAgICAgYWRqZWN0aXZlczogW1xuICAgICAgICAgIHsgd29yZDogJ3JhZGlhbnQnLCBjYXRlZ29yeTogJ29waW5pb24nIH0sXG4gICAgICAgICAgeyB3b3JkOiAnZ3JhbmQnLCBjYXRlZ29yeTogJ3NpemUnIH0sXG4gICAgICAgICAgeyB3b3JkOiAnbmV3JywgY2F0ZWdvcnk6ICdhZ2UnIH0sXG4gICAgICAgICAgeyB3b3JkOiAnc2t5LWJsdWUnLCBjYXRlZ29yeTogJ2NvbG9yJyB9LFxuICAgICAgICAgIHsgd29yZDogJ0dyZWVrJywgY2F0ZWdvcnk6ICdvcmlnaW4nIH0sXG4gICAgICAgICAgeyB3b3JkOiAnc2lsaycsIGNhdGVnb3J5OiAnbWF0ZXJpYWwnIH0sXG4gICAgICAgIF0sXG4gICAgICAgIHNjcmlwdFRpdGxlOiAnQWN0IElJLCBTY2VuZSA0IFx1MjAyMiBGb3VudGFpbiBXYWx0eicsXG4gICAgICAgIHNjcmlwdENsdWU6ICdTY3JpcHQgbm90ZTogXCJGcmVzaGx5IHNld24gaW4gQXRoZW5zXHUyMDE0YSBtYWplc3RpYyBwYWxlLWJsdWUgZHJlc3MgdGhhdCBmbG9hdHMgbGlrZSB3YXRlci5cIicsXG4gICAgICAgIGFwcGxhdXNlTGluZTogJ0JyZWF0aHRha2luZyEgVGhlIGZvdW50YWluIGxpZ2h0cyBkYW5jZSBhY3Jvc3MgdGhlIHNpbGshJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAncmdfNScsXG4gICAgICAgIGRldGVybWluZXI6ICdhJyxcbiAgICAgICAgbm91bjogJ2hhdCcsXG4gICAgICAgIHNwcml0ZUtleTogJ2Nvc3R1bWVfaGF0JyxcbiAgICAgICAgdGludENvbG9yOiAweGQ5NTk2ZCxcbiAgICAgICAgc2l6ZVNjYWxlOiAxLjA2LFxuICAgICAgICBhZGplY3RpdmVzOiBbXG4gICAgICAgICAgeyB3b3JkOiAnZGF6emxpbmcnLCBjYXRlZ29yeTogJ29waW5pb24nIH0sXG4gICAgICAgICAgeyB3b3JkOiAnZ2lhbnQnLCBjYXRlZ29yeTogJ3NpemUnIH0sXG4gICAgICAgICAgeyB3b3JkOiAnYW50aXF1ZScsIGNhdGVnb3J5OiAnYWdlJyB9LFxuICAgICAgICAgIHsgd29yZDogJ3JvdW5kJywgY2F0ZWdvcnk6ICdzaGFwZScgfSxcbiAgICAgICAgICB7IHdvcmQ6ICdzY2FybGV0JywgY2F0ZWdvcnk6ICdjb2xvcicgfSxcbiAgICAgICAgICB7IHdvcmQ6ICdGcmVuY2gnLCBjYXRlZ29yeTogJ29yaWdpbicgfSxcbiAgICAgICAgICB7IHdvcmQ6ICd2ZWx2ZXQnLCBjYXRlZ29yeTogJ21hdGVyaWFsJyB9LFxuICAgICAgICBdLFxuICAgICAgICBzY3JpcHRUaXRsZTogJ0FjdCBJSUksIEZpbmFsZSBcdTIwMjIgUm95YWwgQ3VydGFpbiBDYWxsJyxcbiAgICAgICAgc2NyaXB0Q2x1ZTogJ1NjcmlwdCBub3RlOiBcIlRoZSBjcm93bmluZyBqZXdlbCBvZiB0aGUgZW50aXJlIHRoZWF0ZXJcdTIwMTRhbGwgc2V2ZW4gY2F0ZWdvcmllcyBpbiBwZXJmZWN0IFJveWFsIE9yZGVyIVwiJyxcbiAgICAgICAgYXBwbGF1c2VMaW5lOiAnVFJJVU1QSCEgT3BlbmluZyBuaWdodCBpcyBvZmZpY2lhbGx5IGEgc21hc2ggaGl0IScsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuXG4vKipcbiAqIEZvcm1hdHMgZGV0ZXJtaW5lciAoXCJhXCIvXCJhblwiL1widHdvXCIvXCJ0aGVcIikgY2xlYW5seSBhZ2FpbnN0IHRoZSBmaXJzdCB2aXNpYmxlIHdvcmQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXREZXRlcm1pbmVyKGJhc2VEZXQ6IHN0cmluZywgZmlyc3RXb3JkOiBzdHJpbmcgfCBudWxsKTogc3RyaW5nIHtcbiAgaWYgKGJhc2VEZXQgIT09ICdhJyAmJiBiYXNlRGV0ICE9PSAnYW4nKSByZXR1cm4gYmFzZURldDtcbiAgaWYgKCFmaXJzdFdvcmQpIHJldHVybiBiYXNlRGV0O1xuICBjb25zdCBjaCA9IGZpcnN0V29yZC50cmltKCkudG9Mb3dlckNhc2UoKVswXTtcbiAgY29uc3QgaXNWb3dlbCA9IGNoID09PSAnYScgfHwgY2ggPT09ICdlJyB8fCBjaCA9PT0gJ2knIHx8IGNoID09PSAnbycgfHwgY2ggPT09ICd1JztcbiAgcmV0dXJuIGlzVm93ZWwgPyAnYW4nIDogJ2EnO1xufVxuXG4vKipcbiAqIFJldHVybnMgdGhlIGZ1bGwgbmF0dXJhbCBFbmdsaXNoIHBocmFzZSBmb3IgYSBjb21wbGV0ZWQgY29zdHVtZSBwdXp6bGUuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBidWlsZENvcnJlY3RQaHJhc2UocHV6emxlOiBDb3N0dW1lUHV6emxlKTogc3RyaW5nIHtcbiAgY29uc3Qgb3JkZXJlZCA9IFsuLi5wdXp6bGUuYWRqZWN0aXZlc10uc29ydChcbiAgICAoYSwgYikgPT4gQ0FURUdPUllfTUVUQVthLmNhdGVnb3J5XS5yYW5rIC0gQ0FURUdPUllfTUVUQVtiLmNhdGVnb3J5XS5yYW5rLFxuICApO1xuICBjb25zdCBkZXQgPSBmb3JtYXREZXRlcm1pbmVyKHB1enpsZS5kZXRlcm1pbmVyLCBvcmRlcmVkWzBdPy53b3JkID8/IHB1enpsZS5ub3VuKTtcbiAgcmV0dXJuIGAke2RldH0gJHtvcmRlcmVkLm1hcCgoYSkgPT4gYS53b3JkKS5qb2luKCcgJyl9ICR7cHV6emxlLm5vdW59YDtcbn1cblxuLyoqXG4gKiBEZXRlcm1pbmlzdGljYWxseSBzY3JhbWJsZXMgYSBwdXp6bGUncyBhZGplY3RpdmVzIHNvIHRoZXkgYXJlIE5FVkVSIGFscmVhZHkgaW4gUm95YWwgT3JkZXIuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzY3JhbWJsZUFkamVjdGl2ZXMocHV6emxlOiBDb3N0dW1lUHV6emxlKTogbnVtYmVyW10ge1xuICBjb25zdCBuID0gcHV6emxlLmFkamVjdGl2ZXMubGVuZ3RoO1xuICBjb25zdCBpbmRpY2VzID0gQXJyYXkuZnJvbSh7IGxlbmd0aDogbiB9LCAoXywgaSkgPT4gaSk7XG4gIC8vIFNlZWQgZnJvbSBwdXp6bGUgaWQgZm9yIHZhcmlldHkgeWV0IHByZWRpY3RhYmlsaXR5XG4gIGxldCBzZWVkID0gMDtcbiAgZm9yIChsZXQgaSA9IDA7IGkgPCBwdXp6bGUuaWQubGVuZ3RoOyBpKyspIHtcbiAgICBzZWVkID0gKHNlZWQgKiAzMSArIHB1enpsZS5pZC5jaGFyQ29kZUF0KGkpKSA+Pj4gMDtcbiAgfVxuICBjb25zdCBuZXh0UmFuZCA9ICgpID0+IHtcbiAgICBzZWVkID0gKHNlZWQgKiAxNjY0NTI1ICsgMTAxMzkwNDIyMykgPj4+IDA7XG4gICAgcmV0dXJuIHNlZWQgLyAweGZmZmZmZmZmO1xuICB9O1xuXG4gIGZvciAobGV0IGF0dGVtcHQgPSAwOyBhdHRlbXB0IDwgMTI7IGF0dGVtcHQrKykge1xuICAgIGZvciAobGV0IGkgPSBuIC0gMTsgaSA+IDA7IGktLSkge1xuICAgICAgY29uc3QgaiA9IE1hdGguZmxvb3IobmV4dFJhbmQoKSAqIChpICsgMSkpO1xuICAgICAgW2luZGljZXNbaV0sIGluZGljZXNbal1dID0gW2luZGljZXNbal0sIGluZGljZXNbaV1dO1xuICAgIH1cbiAgICBjb25zdCBpc1NvcnRlZCA9IGluZGljZXMuZXZlcnkoKHZhbCwgaWR4KSA9PiB2YWwgPT09IGlkeCk7XG4gICAgaWYgKCFpc1NvcnRlZCkgcmV0dXJuIGluZGljZXM7XG4gIH1cbiAgLy8gRmFsbGJhY2sgZ3VhcmFudGVlZCBzd2FwXG4gIGlmIChuID49IDIpIHtcbiAgICBbaW5kaWNlc1swXSwgaW5kaWNlc1tuIC0gMV1dID0gW2luZGljZXNbbiAtIDFdLCBpbmRpY2VzWzBdXTtcbiAgfVxuICByZXR1cm4gaW5kaWNlcztcbn1cbiIsICJpbXBvcnQgeyBHYW1lU3RhdGVTbmFwc2hvdCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3Qgc2hhcmVkR2FtZVN0YXRlOiBHYW1lU3RhdGVTbmFwc2hvdCA9IHtcbiAgc2NyZWVuOiAndGl0bGUnLFxuICBzY29yZTogMCxcbiAgbGl2ZXM6IDMsXG4gIHNob3dJbmRleDogMCxcbiAgY29zdHVtZUluZGV4OiAwLFxuICB0b3RhbENvc3R1bWVzOiA1LFxuICBjb3N0dW1lU29sdmVkOiBmYWxzZSxcbiAgaGludHNVc2VkOiAwLFxuICBmaXJzdFRyeUNvdW50OiAwLFxuICBzdGFyczogMCxcbiAgcGxheWVyOiB7XG4gICAgcGxhY2VkV29yZHM6IFtdLFxuICAgIHRhcmdldE9yZGVyOiBbXSxcbiAgICBub3VuOiAnJyxcbiAgfSxcbn07XG5cbmV4cG9ydCBmdW5jdGlvbiBwYXRjaEdhbWVTdGF0ZShwYXJ0aWFsOiBQYXJ0aWFsPEdhbWVTdGF0ZVNuYXBzaG90Pik6IHZvaWQge1xuICBPYmplY3QuYXNzaWduKHNoYXJlZEdhbWVTdGF0ZSwgcGFydGlhbCk7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHtcbiAgQWRqZWN0aXZlSXRlbSxcbiAgQ0FURUdPUllfTUVUQSxcbiAgQ0FURUdPUllfT1JERVIsXG4gIENvbXBsZXRlZENvc3R1bWVSZWNvcmQsXG4gIENvc3R1bWVQdXp6bGUsXG4gIENvc3R1bWVTcHJpdGVLZXksXG4gIFNob3dEZWZpbml0aW9uLFxuICBTaG93UnVuUmVzdWx0LFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQge1xuICBTSE9XUyxcbiAgYnVpbGRDb3JyZWN0UGhyYXNlLFxuICBmb3JtYXREZXRlcm1pbmVyLFxuICBzY3JhbWJsZUFkamVjdGl2ZXMsXG59IGZyb20gJy4uL2RhdGEvY29zdHVtZXMnO1xuaW1wb3J0IHsgd2FyZHJvYmVBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IHBhdGNoR2FtZVN0YXRlIH0gZnJvbSAnLi4vZ2FtZVN0YXRlJztcblxuaW50ZXJmYWNlIFNsb3RSZWN0IHtcbiAgaW5kZXg6IG51bWJlcjtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgVGFnVmlzdWFsIHtcbiAgYWRqSW5kZXg6IG51bWJlcjsgLy8gSW5kZXggaW4gcHV6emxlLmFkamVjdGl2ZXMgKDAuLk4tMSwgY2Fub25pY2FsIG9yZGVyKVxuICBpdGVtOiBBZGplY3RpdmVJdGVtO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGhvbWVYOiBudW1iZXI7XG4gIGhvbWVZOiBudW1iZXI7XG4gIGxvY2F0aW9uOiAndHJheScgfCAncmFpbCc7XG4gIHJhaWxTbG90OiBudW1iZXI7IC8vIC0xIGlmIGluIHRyYXlcbn1cblxuaW50ZXJmYWNlIFN0YWdlTGF5b3V0IHtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG4gIGNvbXBhY3Q6IGJvb2xlYW47XG4gIHRvcEg6IG51bWJlcjtcbiAgc3RhZ2VYOiBudW1iZXI7XG4gIHN0YWdlWTogbnVtYmVyO1xuICBzdGFnZVc6IG51bWJlcjtcbiAgc3RhZ2VIOiBudW1iZXI7XG4gIHJpZ2h0WDogbnVtYmVyO1xuICByaWdodFc6IG51bWJlcjtcbiAgdXBwZXJUb3A6IG51bWJlcjtcbiAgdXBwZXJIOiBudW1iZXI7XG4gIGxlZ2VuZFk6IG51bWJlcjtcbiAgcmFpbFk6IG51bWJlcjtcbiAgcmFpbEg6IG51bWJlcjtcbiAgdHJheVk6IG51bWJlcjtcbiAgdHJheUg6IG51bWJlcjtcbn1cblxuY29uc3QgR0FSTUVOVF9PRkZTRVRTOiBSZWNvcmQ8XG4gIENvc3R1bWVTcHJpdGVLZXksXG4gIHsgZHlSYXRpbzogbnVtYmVyOyBzY2FsZU11bDogbnVtYmVyOyBkeFJhdGlvPzogbnVtYmVyIH1cbj4gPSB7XG4gIGNvc3R1bWVfaGF0OiB7IGR5UmF0aW86IC0wLjM5LCBzY2FsZU11bDogMC40MiB9LFxuICBjb3N0dW1lX2Nsb2FrOiB7IGR5UmF0aW86IC0wLjAyLCBzY2FsZU11bDogMC41NiB9LFxuICBjb3N0dW1lX2dvd246IHsgZHlSYXRpbzogMC4wNCwgc2NhbGVNdWw6IDAuNjIgfSxcbiAgY29zdHVtZV9ib290czogeyBkeVJhdGlvOiAwLjM3LCBzY2FsZU11bDogMC4zNiB9LFxuICBjb3N0dW1lX21hc2s6IHsgZHlSYXRpbzogLTAuMjUsIHNjYWxlTXVsOiAwLjI0IH0sXG4gIGNvc3R1bWVfc2F0Y2hlbDogeyBkeVJhdGlvOiAwLjA5LCBzY2FsZU11bDogMC4zNCwgZHhSYXRpbzogMC4wOSB9LFxuICBjb3N0dW1lX3Zlc3Q6IHsgZHlSYXRpbzogLTAuMSwgc2NhbGVNdWw6IDAuMzkgfSxcbn07XG5cbmV4cG9ydCBjbGFzcyBXYXJkcm9iZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzaG93ITogU2hvd0RlZmluaXRpb247XG4gIHByaXZhdGUgc2hvd0luZGV4ID0gMDtcbiAgcHJpdmF0ZSBjb3N0dW1lSW5kZXggPSAwO1xuICBwcml2YXRlIHB1enpsZSE6IENvc3R1bWVQdXp6bGU7XG5cbiAgLy8gUGVyLXNob3cgcnVuIHN0YXRlXG4gIHByaXZhdGUgdG90YWxTY29yZSA9IDA7XG4gIHByaXZhdGUgcmVjb3JkczogQ29tcGxldGVkQ29zdHVtZVJlY29yZFtdID0gW107XG4gIHByaXZhdGUgdG90YWxIaW50c1VzZWQgPSAwO1xuXG4gIC8vIFBlci1jb3N0dW1lIHN0YXRlXG4gIHByaXZhdGUgdHJheU9yZGVyOiBudW1iZXJbXSA9IFtdOyAvLyBjYW5vbmljYWwgaW5kaWNlcyBjdXJyZW50bHkgaW4gdHJheVxuICBwcml2YXRlIHJhaWxTbG90czogKG51bWJlciB8IG51bGwpW10gPSBbXTsgLy8gbGVuZ3RoID0gcHV6emxlLmFkamVjdGl2ZXMubGVuZ3RoXG4gIHByaXZhdGUgc2VsZWN0ZWRSYWlsU2xvdDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYXR0ZW1wdHNUaGlzQ29zdHVtZSA9IDA7XG4gIHByaXZhdGUgaGludHNUaGlzQ29zdHVtZSA9IDA7XG4gIHByaXZhdGUgY29zdHVtZVNvbHZlZCA9IGZhbHNlO1xuICBwcml2YXRlIHJldmVhbENhdGVnb3JpZXMgPSBmYWxzZTtcbiAgcHJpdmF0ZSB3cm9uZ1Nsb3RzID0gbmV3IFNldDxudW1iZXI+KCk7XG4gIHByaXZhdGUgZmVlZGJhY2tNZXNzYWdlID0gJyc7XG4gIHByaXZhdGUgZmVlZGJhY2tUb25lOiAnbmV1dHJhbCcgfCAnaGludCcgfCAnd2FybicgfCAnc3VjY2VzcycgPSAnbmV1dHJhbCc7XG4gIHByaXZhdGUgc2hvd1J1bGVzTW9kYWwgPSBmYWxzZTtcblxuICAvLyBEaXNwbGF5IG9iamVjdHNcbiAgcHJpdmF0ZSByb290Q29udGFpbmVyPzogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSByYWlsQ29udGFpbmVyPzogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtb2RhbENvbnRhaW5lcj86IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbGVmdEN1cnRhaW4/OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcmlnaHRDdXJ0YWluPzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGdhcm1lbnRTcHJpdGU/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbWFubmVxdWluU3ByaXRlPzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHNwb3RsaWdodEdmeD86IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBtaXJyb3JTcHJpdGU/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc2xvdFJlY3RzOiBTbG90UmVjdFtdID0gW107XG4gIHByaXZhdGUgdGFnVmlzdWFsczogVGFnVmlzdWFsW10gPSBbXTtcbiAgcHJpdmF0ZSBjdXJyZW50TGF5b3V0ITogU3RhZ2VMYXlvdXQ7XG5cbiAgLy8gRHJhZ2dpbmcgc3RhdGVcbiAgcHJpdmF0ZSBkcmFnZ2luZ1RhZzogVGFnVmlzdWFsIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WCA9IDA7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WSA9IDA7XG4gIHByaXZhdGUgaXNEcmFnZ2luZ01vdmVkID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBvblJlc2l6ZUJvdW5kPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1dhcmRyb2JlU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGluaXQoZGF0YT86IHsgc2hvd0luZGV4PzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICB0aGlzLnNob3dJbmRleCA9IFBoYXNlci5NYXRoLkNsYW1wKGRhdGE/LnNob3dJbmRleCA/PyAwLCAwLCBTSE9XUy5sZW5ndGggLSAxKTtcbiAgICB0aGlzLnNob3cgPSBTSE9XU1t0aGlzLnNob3dJbmRleF07XG4gICAgdGhpcy5jb3N0dW1lSW5kZXggPSAwO1xuICAgIHRoaXMudG90YWxTY29yZSA9IDA7XG4gICAgdGhpcy5yZWNvcmRzID0gW107XG4gICAgdGhpcy50b3RhbEhpbnRzVXNlZCA9IDA7XG4gICAgdGhpcy5zaG93UnVsZXNNb2RhbCA9IGZhbHNlO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWRDb3N0dW1lKDApO1xuXG4gICAgdGhpcy5vblJlc2l6ZUJvdW5kID0gKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLnNjZW5lLmlzQWN0aXZlKCdXYXJkcm9iZVNjZW5lJykpIHJldHVybjtcbiAgICAgIHRoaXMucmVidWlsZFVJKCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuXG4gICAgLy8gR2xvYmFsIHBvaW50ZXIgbW92ZSAvIHVwIGZvciBzbW9vdGggZHJhZy1hbmQtZHJvcFxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuZHJhZ2dpbmdUYWcgfHwgdGhpcy5jb3N0dW1lU29sdmVkKSByZXR1cm47XG4gICAgICBjb25zdCBkaXN0ID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihcbiAgICAgICAgdGhpcy5kcmFnU3RhcnRYLFxuICAgICAgICB0aGlzLmRyYWdTdGFydFksXG4gICAgICAgIHBvaW50ZXIueCxcbiAgICAgICAgcG9pbnRlci55LFxuICAgICAgKTtcbiAgICAgIGlmIChkaXN0ID4gNykge1xuICAgICAgICB0aGlzLmlzRHJhZ2dpbmdNb3ZlZCA9IHRydWU7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5pc0RyYWdnaW5nTW92ZWQpIHtcbiAgICAgICAgdGhpcy5kcmFnZ2luZ1RhZy5jb250YWluZXIuc2V0UG9zaXRpb24ocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgICB0aGlzLmRyYWdnaW5nVGFnLmNvbnRhaW5lci5zZXREZXB0aCg1MDApO1xuICAgICAgICB0aGlzLmRyYWdnaW5nVGFnLmNvbnRhaW5lci5zZXRTY2FsZSgxLjA2KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmRyYWdnaW5nVGFnKSByZXR1cm47XG4gICAgICBjb25zdCB0YWcgPSB0aGlzLmRyYWdnaW5nVGFnO1xuICAgICAgdGhpcy5kcmFnZ2luZ1RhZyA9IG51bGw7XG5cbiAgICAgIGlmICh0aGlzLmlzRHJhZ2dpbmdNb3ZlZCkge1xuICAgICAgICB0aGlzLmlzRHJhZ2dpbmdNb3ZlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLmhhbmRsZVRhZ0Ryb3AodGFnLCBwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmhhbmRsZVRhZ0NsaWNrKHRhZyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNob3dSdWxlc01vZGFsKSB7XG4gICAgICAgIHRoaXMuc2hvd1J1bGVzTW9kYWwgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5yZWJ1aWxkVUkoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuY29zdHVtZVNvbHZlZCkge1xuICAgICAgICB0aGlzLmFkdmFuY2VDb3N0dW1lKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuaXNSYWlsRnVsbCgpKSB7XG4gICAgICAgIHRoaXMuY2hlY2tPcmRlcigpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUJBQ0tTUEFDRScsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmNvc3R1bWVTb2x2ZWQgfHwgdGhpcy5zaG93UnVsZXNNb2RhbCkgcmV0dXJuO1xuICAgICAgZm9yIChsZXQgaSA9IHRoaXMucmFpbFNsb3RzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICAgIGlmICh0aGlzLnJhaWxTbG90c1tpXSAhPT0gbnVsbCkge1xuICAgICAgICAgIHRoaXMucmV0dXJuU2xvdFRvVHJheShpKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUgnLCAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuY29zdHVtZVNvbHZlZCAmJiAhdGhpcy5zaG93UnVsZXNNb2RhbCkge1xuICAgICAgICB0aGlzLnRyaWdnZXJIaW50TWlycm9yKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLm9uUmVzaXplQm91bmQpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG4gICAgICB9XG4gICAgICB0aGlzLmlucHV0LnJlbW92ZUFsbExpc3RlbmVycygpO1xuICAgICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ucmVtb3ZlQWxsTGlzdGVuZXJzKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGxvYWRDb3N0dW1lKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmNvc3R1bWVJbmRleCA9IGluZGV4O1xuICAgIHRoaXMucHV6emxlID0gdGhpcy5zaG93LmNvc3R1bWVzW2luZGV4XTtcbiAgICB0aGlzLnRyYXlPcmRlciA9IHNjcmFtYmxlQWRqZWN0aXZlcyh0aGlzLnB1enpsZSk7XG4gICAgdGhpcy5yYWlsU2xvdHMgPSBBcnJheSh0aGlzLnB1enpsZS5hZGplY3RpdmVzLmxlbmd0aCkuZmlsbChudWxsKTtcbiAgICB0aGlzLnNlbGVjdGVkUmFpbFNsb3QgPSBudWxsO1xuICAgIHRoaXMuYXR0ZW1wdHNUaGlzQ29zdHVtZSA9IDA7XG4gICAgdGhpcy5oaW50c1RoaXNDb3N0dW1lID0gMDtcbiAgICB0aGlzLmNvc3R1bWVTb2x2ZWQgPSBmYWxzZTtcbiAgICB0aGlzLnJldmVhbENhdGVnb3JpZXMgPSBmYWxzZTtcbiAgICB0aGlzLndyb25nU2xvdHMuY2xlYXIoKTtcbiAgICB0aGlzLmZlZWRiYWNrTWVzc2FnZSA9XG4gICAgICAnRHJhZyBvciB0YXAgYWRqZWN0aXZlIHRhZ3Mgb250byB0aGUgaGFuZ2VyIHJhaWwgaW4gUm95YWwgT3JkZXIsIHRoZW4gcHJlc3MgRHJlc3MgTWFubmVxdWluISc7XG4gICAgdGhpcy5mZWVkYmFja1RvbmUgPSAnbmV1dHJhbCc7XG5cbiAgICB0aGlzLnN5bmNFeHRlcm5hbFN0YXRlKCk7XG4gICAgdGhpcy5yZWJ1aWxkVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0V4dGVybmFsU3RhdGUoKTogdm9pZCB7XG4gICAgY29uc3QgcGxhY2VkV29yZHMgPSB0aGlzLnJhaWxTbG90cy5tYXAoKGlkeCkgPT5cbiAgICAgIGlkeCA9PT0gbnVsbCA/IG51bGwgOiB0aGlzLnB1enpsZS5hZGplY3RpdmVzW2lkeF0ud29yZCxcbiAgICApO1xuICAgIGNvbnN0IHRhcmdldE9yZGVyID0gdGhpcy5wdXp6bGUuYWRqZWN0aXZlcy5tYXAoKGEpID0+IGEud29yZCk7XG4gICAgcGF0Y2hHYW1lU3RhdGUoe1xuICAgICAgc2NyZWVuOiAncGxheWluZycsXG4gICAgICBzY29yZTogdGhpcy50b3RhbFNjb3JlLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBzaG93SW5kZXg6IHRoaXMuc2hvd0luZGV4LFxuICAgICAgY29zdHVtZUluZGV4OiB0aGlzLmNvc3R1bWVJbmRleCxcbiAgICAgIHRvdGFsQ29zdHVtZXM6IHRoaXMuc2hvdy5jb3N0dW1lcy5sZW5ndGgsXG4gICAgICBjb3N0dW1lU29sdmVkOiB0aGlzLmNvc3R1bWVTb2x2ZWQsXG4gICAgICBoaW50c1VzZWQ6IHRoaXMudG90YWxIaW50c1VzZWQsXG4gICAgICBmaXJzdFRyeUNvdW50OiB0aGlzLnJlY29yZHMuZmlsdGVyKChyKSA9PiByLmZpcnN0VHJ5KS5sZW5ndGgsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgcGxhY2VkV29yZHMsXG4gICAgICAgIHRhcmdldE9yZGVyLFxuICAgICAgICBub3VuOiB0aGlzLnB1enpsZS5ub3VuLFxuICAgICAgfSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZUxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IFN0YWdlTGF5b3V0IHtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDUwMCB8fCB3IDwgNzYwO1xuICAgIGNvbnN0IHRvcEggPSBjb21wYWN0ID8gMzggOiA0ODtcbiAgICBjb25zdCBwYWRYID0gY29tcGFjdCA/IDEwIDogMTg7XG4gICAgY29uc3QgdXNhYmxlSCA9IGggLSB0b3BIIC0gMTI7XG5cbiAgICBjb25zdCB0cmF5SCA9IGNvbXBhY3QgPyBNYXRoLm1heCg2NiwgdXNhYmxlSCAqIDAuMjEpIDogTWF0aC5tYXgoODgsIE1hdGgubWluKDEwNiwgdXNhYmxlSCAqIDAuMTcpKTtcbiAgICBjb25zdCByYWlsSCA9IGNvbXBhY3QgPyBNYXRoLm1heCg3NiwgdXNhYmxlSCAqIDAuMjQpIDogTWF0aC5tYXgoMTA2LCBNYXRoLm1pbigxMjYsIHVzYWJsZUggKiAwLjIxKSk7XG4gICAgY29uc3QgbGVnZW5kSCA9IGNvbXBhY3QgPyAyNCA6IDMyO1xuICAgIGNvbnN0IHVwcGVySCA9IE1hdGgubWF4KDEyMCwgdXNhYmxlSCAtIHRyYXlIIC0gcmFpbEggLSBsZWdlbmRIIC0gKGNvbXBhY3QgPyAxNCA6IDI0KSk7XG5cbiAgICBjb25zdCB1cHBlclRvcCA9IHRvcEggKyAoY29tcGFjdCA/IDQgOiA4KTtcbiAgICBjb25zdCBsZWdlbmRZID0gdXBwZXJUb3AgKyB1cHBlckggKyAoY29tcGFjdCA/IDE0IDogMTgpO1xuICAgIGNvbnN0IHJhaWxZID0gbGVnZW5kWSArIGxlZ2VuZEggLyAyICsgcmFpbEggLyAyICsgKGNvbXBhY3QgPyA0IDogOCk7XG4gICAgY29uc3QgdHJheVkgPSByYWlsWSArIHJhaWxIIC8gMiArIHRyYXlIIC8gMiArIChjb21wYWN0ID8gNCA6IDgpO1xuXG4gICAgY29uc3Qgc3RhZ2VXID0gTWF0aC5taW4oY29tcGFjdCA/IHcgKiAwLjM0IDogdyAqIDAuMzUsIDQyMCk7XG4gICAgY29uc3Qgc3RhZ2VYID0gcGFkWDtcbiAgICBjb25zdCByaWdodFggPSBzdGFnZVggKyBzdGFnZVcgKyAoY29tcGFjdCA/IDEwIDogMTYpO1xuICAgIGNvbnN0IHJpZ2h0VyA9IHcgLSByaWdodFggLSBwYWRYO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIHcsXG4gICAgICBoLFxuICAgICAgY29tcGFjdCxcbiAgICAgIHRvcEgsXG4gICAgICBzdGFnZVgsXG4gICAgICBzdGFnZVk6IHVwcGVyVG9wLFxuICAgICAgc3RhZ2VXLFxuICAgICAgc3RhZ2VIOiB1cHBlckgsXG4gICAgICByaWdodFgsXG4gICAgICByaWdodFcsXG4gICAgICB1cHBlclRvcCxcbiAgICAgIHVwcGVySCxcbiAgICAgIGxlZ2VuZFksXG4gICAgICByYWlsWSxcbiAgICAgIHJhaWxILFxuICAgICAgdHJheVksXG4gICAgICB0cmF5SCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkVUkoKTogdm9pZCB7XG4gICAgdGhpcy5yb290Q29udGFpbmVyPy5kZXN0cm95KHRydWUpO1xuICAgIHRoaXMubW9kYWxDb250YWluZXI/LmRlc3Ryb3kodHJ1ZSk7XG4gICAgdGhpcy50YWdWaXN1YWxzID0gW107XG4gICAgdGhpcy5zbG90UmVjdHMgPSBbXTtcblxuICAgIGNvbnN0IGxheW91dCA9IHRoaXMuY29tcHV0ZUxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5jdXJyZW50TGF5b3V0ID0gbGF5b3V0O1xuICAgIGNvbnN0IHsgdywgaCwgY29tcGFjdCB9ID0gbGF5b3V0O1xuXG4gICAgY29uc3Qgcm9vdCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLnJvb3RDb250YWluZXIgPSByb290O1xuXG4gICAgLy8gMS4gQmFja3N0YWdlIFJvb20gQmFja2Ryb3BcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmltYWdlKHcgLyAyLCBoIC8gMiwgJ2JhY2tzdGFnZV9yb29tJyk7XG4gICAgYmcuc2V0U2NhbGUoTWF0aC5tYXgodyAvIGJnLndpZHRoLCBoIC8gYmcuaGVpZ2h0KSk7XG4gICAgcm9vdC5hZGQoYmcpO1xuICAgIHJvb3QuYWRkKHRoaXMuYWRkLnJlY3RhbmdsZSh3IC8gMiwgaCAvIDIsIHcsIGgsIDB4MTYwYTA4LCAwLjM0KSk7XG5cbiAgICAvLyAyLiBUb3AgSFVEIEJhclxuICAgIHRoaXMuYnVpbGRUb3BIdWQocm9vdCwgbGF5b3V0KTtcblxuICAgIC8vIDMuIExlZnQgU3BvdGxpZ2h0ZWQgTWFubmVxdWluIFN0YWdlXG4gICAgdGhpcy5idWlsZE1hbm5lcXVpblN0YWdlKHJvb3QsIGxheW91dCk7XG5cbiAgICAvLyA0LiBSaWdodCBNeXN0ZXJpb3VzIFNjcmlwdCBTY3JvbGwgKyBIaW50IE1pcnJvciArIEZlZWRiYWNrIEJhbm5lclxuICAgIHRoaXMuYnVpbGRQcm9wc1BhbmVsKHJvb3QsIGxheW91dCk7XG5cbiAgICAvLyA1LiBDb2xvci1Db2RlZCA3LVBlZyBSb3lhbCBPcmRlciBSZWZlcmVuY2UgU3RyaXBcbiAgICB0aGlzLmJ1aWxkQ2F0ZWdvcnlMZWdlbmQocm9vdCwgbGF5b3V0KTtcblxuICAgIC8vIDYuIFdvb2RlbiBIYW5nZXIgUmFpbCAmIFNsb3RzICsgTG9ja2VkIE5vdW4gVGFnXG4gICAgdGhpcy5idWlsZEhhbmdlclJhaWwocm9vdCwgbGF5b3V0KTtcblxuICAgIC8vIDcuIEJvdHRvbSBTY3JhbWJsZWQgVGFnIFRyYXkgJiBBY3Rpb24gQnV0dG9uc1xuICAgIHRoaXMuYnVpbGRUcmF5QW5kQWN0aW9ucyhyb290LCBsYXlvdXQpO1xuXG4gICAgLy8gOC4gUnVsZXMgTW9kYWwgaWYgYWN0aXZlXG4gICAgaWYgKHRoaXMuc2hvd1J1bGVzTW9kYWwpIHtcbiAgICAgIHRoaXMuYnVpbGRSdWxlc01vZGFsKHcsIGgsIGNvbXBhY3QpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUb3BIdWQocm9vdDogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciwgbDogU3RhZ2VMYXlvdXQpOiB2b2lkIHtcbiAgICBjb25zdCB7IHcsIHRvcEgsIGNvbXBhY3QgfSA9IGw7XG5cbiAgICBjb25zdCBiYXIgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGJhci5maWxsU3R5bGUoMHgyNjEzMTAsIDAuOTQpO1xuICAgIGJhci5maWxsUmVjdCgwLCAwLCB3LCB0b3BIKTtcbiAgICBiYXIubGluZVN0eWxlKDIsIDB4Yzc5NTQyLCAwLjkpO1xuICAgIGJhci5saW5lQmV0d2VlbigwLCB0b3BILCB3LCB0b3BIKTtcbiAgICByb290LmFkZChiYXIpO1xuXG4gICAgY29uc3QgY3kgPSB0b3BIIC8gMjtcbiAgICBjb25zdCBwYWQgPSBjb21wYWN0ID8gMTAgOiAxNjtcblxuICAgIC8vIFNob3cgJiBDb3N0dW1lIFByb2dyZXNzIFBpbGxcbiAgICBjb25zdCBwcm9nVGV4dCA9IGBTaG93ICR7dGhpcy5zaG93SW5kZXggKyAxfSBcdTIwMjIgQ29zdHVtZSAke3RoaXMuY29zdHVtZUluZGV4ICsgMX0vJHt0aGlzLnNob3cuY29zdHVtZXMubGVuZ3RofWA7XG4gICAgcm9vdC5hZGQoXG4gICAgICB0aGlzLmFkZFxuICAgICAgICAudGV4dChwYWQsIGN5LCBwcm9nVGV4dCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTJweCcgOiAnMTVweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZlNWEzJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLCAwLjUpLFxuICAgICk7XG5cbiAgICAvLyBTY29yZSBiYWRnZVxuICAgIGNvbnN0IHNjb3JlWCA9IHBhZCArIChjb21wYWN0ID8gMTY4IDogMjE1KTtcbiAgICByb290LmFkZChcbiAgICAgIHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHNjb3JlWCwgY3ksIGBTY29yZTogJHt0aGlzLnRvdGFsU2NvcmV9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTJweCcgOiAnMTVweCcsXG4gICAgICAgICAgY29sb3I6ICcjOWVlMDllJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLCAwLjUpLFxuICAgICk7XG5cbiAgICAvLyBTaG93IHRpdGxlIGNlbnRlcmVkIChoaWRlIG9uIHZlcnkgbmFycm93IHZpZXdwb3J0cyB0byBhdm9pZCBjb2xsaXNpb24pXG4gICAgaWYgKHcgPj0gNzYwKSB7XG4gICAgICByb290LmFkZChcbiAgICAgICAgdGhpcy5hZGRcbiAgICAgICAgICAudGV4dCh3IC8gMiwgY3ksIHRoaXMuc2hvdy50aXRsZSwge1xuICAgICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxNXB4JyA6ICcyMHB4JyxcbiAgICAgICAgICAgIGNvbG9yOiAnI2ZmZjRkNicsXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSksXG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIFJpZ2h0IEhVRCBjb250cm9sczogUnVsZXMgKD8pLCBNdXRlLCBIb21lXG4gICAgY29uc3QgYnRuSCA9IGNvbXBhY3QgPyAyOCA6IDMyO1xuICAgIGxldCByeCA9IHcgLSBwYWQ7XG5cbiAgICAvLyBIb21lIGJ1dHRvblxuICAgIGNvbnN0IGhvbWVXID0gY29tcGFjdCA/IDU0IDogNjQ7XG4gICAgdGhpcy5tYWtlSHVkQnRuKHJvb3QsIHJ4IC0gaG9tZVcgLyAyLCBjeSwgaG9tZVcsIGJ0bkgsICdUaXRsZScsICgpID0+IHtcbiAgICAgIHdhcmRyb2JlQXVkaW8ucGxheSgndGFnX2NsaWNrJyk7XG4gICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdUaXRsZVNjZW5lJywgeyBzaG93SW5kZXg6IHRoaXMuc2hvd0luZGV4IH0pO1xuICAgIH0pO1xuICAgIHJ4IC09IGhvbWVXICsgODtcblxuICAgIC8vIE11dGUgYnV0dG9uXG4gICAgY29uc3QgbXV0ZVcgPSBjb21wYWN0ID8gNTQgOiA2MjtcbiAgICBjb25zdCBtdXRlQnRuID0gdGhpcy5tYWtlSHVkQnRuKFxuICAgICAgcm9vdCxcbiAgICAgIHJ4IC0gbXV0ZVcgLyAyLFxuICAgICAgY3ksXG4gICAgICBtdXRlVyxcbiAgICAgIGJ0bkgsXG4gICAgICB3YXJkcm9iZUF1ZGlvLmlzTXV0ZWQoKSA/ICdcdTI2NkEgT2ZmJyA6ICdcdTI2NkEgT24nLFxuICAgICAgKCkgPT4ge1xuICAgICAgICBjb25zdCBtdXRlZCA9IHdhcmRyb2JlQXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICBjb25zdCB0eHQgPSBtdXRlQnRuLmdldEF0KDEpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICAgICAgICB0eHQuc2V0VGV4dChtdXRlZCA/ICdcdTI2NkEgT2ZmJyA6ICdcdTI2NkEgT24nKTtcbiAgICAgIH0sXG4gICAgKTtcbiAgICByeCAtPSBtdXRlVyArIDg7XG5cbiAgICAvLyBSdWxlcyBHdWlkZSBidXR0b25cbiAgICBjb25zdCBydWxlc1cgPSBjb21wYWN0ID8gNjQgOiA4MjtcbiAgICB0aGlzLm1ha2VIdWRCdG4ocm9vdCwgcnggLSBydWxlc1cgLyAyLCBjeSwgcnVsZXNXLCBidG5ILCAnPyBSdWxlcycsICgpID0+IHtcbiAgICAgIHdhcmRyb2JlQXVkaW8ucGxheSgndGFnX2NsaWNrJyk7XG4gICAgICB0aGlzLnNob3dSdWxlc01vZGFsID0gIXRoaXMuc2hvd1J1bGVzTW9kYWw7XG4gICAgICB0aGlzLnJlYnVpbGRVSSgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBtYWtlSHVkQnRuKFxuICAgIHBhcmVudDogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcixcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIGJ3OiBudW1iZXIsXG4gICAgYmg6IG51bWJlcixcbiAgICBsYWJlbDogc3RyaW5nLFxuICAgIG9uQ2xpY2s6ICgpID0+IHZvaWQsXG4gICk6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIge1xuICAgIGNvbnN0IGMgPSB0aGlzLmFkZC5jb250YWluZXIoeCwgeSk7XG4gICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgZy5maWxsU3R5bGUoMHg0NTIzMWMsIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgOCk7XG4gICAgZy5saW5lU3R5bGUoMS41LCAweGQ0YTM0YywgMC45KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgOCk7XG4gICAgY29uc3QgdCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogYmggPCAzMCA/ICcxMnB4JyA6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmMWQwJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgYy5hZGQoW2csIHRdKTtcbiAgICBjLnNldFNpemUoYncsIGJoKTtcbiAgICBjLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBjLm9uKCdwb2ludGVyZG93bicsIG9uQ2xpY2spO1xuICAgIHBhcmVudC5hZGQoYyk7XG4gICAgcmV0dXJuIGM7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkTWFubmVxdWluU3RhZ2Uocm9vdDogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciwgbDogU3RhZ2VMYXlvdXQpOiB2b2lkIHtcbiAgICBjb25zdCB7IHN0YWdlWCwgc3RhZ2VZLCBzdGFnZVcsIHN0YWdlSCwgY29tcGFjdCB9ID0gbDtcbiAgICBjb25zdCBjeCA9IHN0YWdlWCArIHN0YWdlVyAvIDI7XG4gICAgY29uc3QgcGhyYXNlSCA9IGNvbXBhY3QgPyAzNiA6IDQ0O1xuICAgIGNvbnN0IGZyYW1lSCA9IHN0YWdlSCAtIHBocmFzZUggLSA2O1xuICAgIGNvbnN0IGZyYW1lQ3kgPSBzdGFnZVkgKyBmcmFtZUggLyAyO1xuXG4gICAgLy8gU3RhZ2UgZnJhbWUgYm94XG4gICAgY29uc3QgZnJhbWUgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGZyYW1lLmZpbGxTdHlsZSgweDI0MTMxMCwgMC44Nik7XG4gICAgZnJhbWUuZmlsbFJvdW5kZWRSZWN0KHN0YWdlWCwgc3RhZ2VZLCBzdGFnZVcsIGZyYW1lSCwgMTQpO1xuICAgIGZyYW1lLmxpbmVTdHlsZSgyLjUsIDB4Y2Y5YjQ1LCAwLjk1KTtcbiAgICBmcmFtZS5zdHJva2VSb3VuZGVkUmVjdChzdGFnZVgsIHN0YWdlWSwgc3RhZ2VXLCBmcmFtZUgsIDE0KTtcbiAgICByb290LmFkZChmcmFtZSk7XG5cbiAgICAvLyBTcG90bGlnaHQgY29uZSBpbnNpZGUgc3RhZ2VcbiAgICBjb25zdCBzcG90ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBzcG90QWxwaGEgPSB0aGlzLmNvc3R1bWVTb2x2ZWQgPyAwLjI4IDogMC4xNDtcbiAgICBzcG90LmZpbGxTdHlsZSgweGZmZTU5Yywgc3BvdEFscGhhKTtcbiAgICBzcG90LmZpbGxUcmlhbmdsZShcbiAgICAgIGN4LFxuICAgICAgc3RhZ2VZICsgNCxcbiAgICAgIHN0YWdlWCArIHN0YWdlVyAqIDAuMTUsXG4gICAgICBzdGFnZVkgKyBmcmFtZUggLSA0LFxuICAgICAgc3RhZ2VYICsgc3RhZ2VXICogMC44NSxcbiAgICAgIHN0YWdlWSArIGZyYW1lSCAtIDQsXG4gICAgKTtcbiAgICByb290LmFkZChzcG90KTtcbiAgICB0aGlzLnNwb3RsaWdodEdmeCA9IHNwb3Q7XG5cbiAgICAvLyBXb29kZW4gbWluaSBzdGFnZSBmbG9vciBvdmFsXG4gICAgY29uc3QgZmxvb3JHID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBmbG9vckcuZmlsbFN0eWxlKDB4NTIzMTFmLCAwLjg1KTtcbiAgICBmbG9vckcuZmlsbEVsbGlwc2UoY3gsIHN0YWdlWSArIGZyYW1lSCAtIDE2LCBzdGFnZVcgKiAwLjY4LCBjb21wYWN0ID8gMTggOiAyNCk7XG4gICAgZmxvb3JHLmxpbmVTdHlsZSgxLjUsIDB4Yjg4NjNkLCAwLjYpO1xuICAgIGZsb29yRy5zdHJva2VFbGxpcHNlKGN4LCBzdGFnZVkgKyBmcmFtZUggLSAxNiwgc3RhZ2VXICogMC42OCwgY29tcGFjdCA/IDE4IDogMjQpO1xuICAgIHJvb3QuYWRkKGZsb29yRyk7XG5cbiAgICAvLyBNYW5uZXF1aW4gYmFzZSBzcHJpdGVcbiAgICBjb25zdCBtYW5UYXJnZXRIID0gZnJhbWVIICogMC44NDtcbiAgICBjb25zdCBtYW5TY2FsZSA9IG1hblRhcmdldEggLyA0MjU7XG4gICAgY29uc3QgbWFuWSA9IHN0YWdlWSArIGZyYW1lSCAqIDAuNTI7XG4gICAgY29uc3QgbWFubmVxdWluID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShjeCwgbWFuWSwgJ21hbm5lcXVpbl9iYXNlJylcbiAgICAgIC5zZXRTY2FsZShtYW5TY2FsZSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHJvb3QuYWRkKG1hbm5lcXVpbik7XG4gICAgdGhpcy5tYW5uZXF1aW5TcHJpdGUgPSBtYW5uZXF1aW47XG5cbiAgICAvLyBDb3N0dW1lIGdhcm1lbnQgcGllY2Ugb24gbWFubmVxdWluXG4gICAgY29uc3QgcGxhY2VkQ291bnQgPSB0aGlzLnJhaWxTbG90cy5maWx0ZXIoKHMpID0+IHMgIT09IG51bGwpLmxlbmd0aDtcbiAgICBjb25zdCBvZmZzZXRDZmcgPSBHQVJNRU5UX09GRlNFVFNbdGhpcy5wdXp6bGUuc3ByaXRlS2V5XTtcbiAgICBjb25zdCBnYXJtZW50WSA9IG1hblkgKyBtYW5UYXJnZXRIICogb2Zmc2V0Q2ZnLmR5UmF0aW87XG4gICAgY29uc3QgZ2FybWVudFggPSBjeCArIG1hblRhcmdldEggKiAob2Zmc2V0Q2ZnLmR4UmF0aW8gPz8gMCk7XG5cbiAgICBjb25zdCBnYXJtZW50ID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShnYXJtZW50WCwgZ2FybWVudFksIHRoaXMucHV6emxlLnNwcml0ZUtleSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIGNvbnN0IG1heEdEaW0gPSBNYXRoLm1heChnYXJtZW50LndpZHRoLCBnYXJtZW50LmhlaWdodCk7XG4gICAgY29uc3QgZ1NjYWxlID0gKChtYW5UYXJnZXRIICogb2Zmc2V0Q2ZnLnNjYWxlTXVsKSAvIG1heEdEaW0pICogdGhpcy5wdXp6bGUuc2l6ZVNjYWxlO1xuICAgIGdhcm1lbnQuc2V0U2NhbGUoZ1NjYWxlKTtcbiAgICBnYXJtZW50LnNldFRpbnQodGhpcy5wdXp6bGUudGludENvbG9yKTtcblxuICAgIGlmICh0aGlzLmNvc3R1bWVTb2x2ZWQpIHtcbiAgICAgIGdhcm1lbnQuc2V0QWxwaGEoMSk7XG4gICAgfSBlbHNlIGlmIChwbGFjZWRDb3VudCA+IDApIHtcbiAgICAgIC8vIFByZXZpZXcgZ2hvc3QgdGhhdCBncm93cyBtb3JlIHNvbGlkIGFzIHRhZ3MgYXJlIHBsYWNlZFxuICAgICAgY29uc3QgcmF0aW8gPSBwbGFjZWRDb3VudCAvIHRoaXMucHV6emxlLmFkamVjdGl2ZXMubGVuZ3RoO1xuICAgICAgZ2FybWVudC5zZXRBbHBoYSgwLjI1ICsgcmF0aW8gKiAwLjQ1KTtcbiAgICB9IGVsc2Uge1xuICAgICAgZ2FybWVudC5zZXRBbHBoYSgwLjE0KTtcbiAgICB9XG4gICAgcm9vdC5hZGQoZ2FybWVudCk7XG4gICAgdGhpcy5nYXJtZW50U3ByaXRlID0gZ2FybWVudDtcblxuICAgIC8vIFN0YWdlIFZlbHZldCBDdXJ0YWlucyAocGFydGlhbGx5IGZyYW1pbmcgdGhlIGVkZ2VzOyBzd2VlcCB3aWRlIG9wZW4gd2hlbiBzb2x2ZWQhKVxuICAgIGNvbnN0IGN1cnRhaW5XID0gdGhpcy5jb3N0dW1lU29sdmVkID8gc3RhZ2VXICogMC4xMSA6IHN0YWdlVyAqIDAuMjtcbiAgICBjb25zdCBsZWZ0QyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgbGVmdEMuZmlsbFN0eWxlKDB4N2QxYzI2LCAwLjk0KTtcbiAgICBsZWZ0Qy5maWxsUm91bmRlZFJlY3Qoc3RhZ2VYICsgMiwgc3RhZ2VZICsgMiwgY3VydGFpblcsIGZyYW1lSCAtIDQsIHtcbiAgICAgIHRsOiAxMixcbiAgICAgIGJsOiAxMixcbiAgICAgIHRyOiAwLFxuICAgICAgYnI6IDI0LFxuICAgIH0pO1xuICAgIGxlZnRDLmxpbmVTdHlsZSgyLCAweGQ0YTE0NiwgMC43NSk7XG4gICAgbGVmdEMubGluZUJldHdlZW4oc3RhZ2VYICsgY3VydGFpblcgLSAyLCBzdGFnZVkgKyA2LCBzdGFnZVggKyBjdXJ0YWluVyAtIDYsIHN0YWdlWSArIGZyYW1lSCAtIDgpO1xuICAgIHJvb3QuYWRkKGxlZnRDKTtcbiAgICB0aGlzLmxlZnRDdXJ0YWluID0gbGVmdEM7XG5cbiAgICBjb25zdCByaWdodEMgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHJpZ2h0Qy5maWxsU3R5bGUoMHg3ZDFjMjYsIDAuOTQpO1xuICAgIHJpZ2h0Qy5maWxsUm91bmRlZFJlY3Qoc3RhZ2VYICsgc3RhZ2VXIC0gY3VydGFpblcgLSAyLCBzdGFnZVkgKyAyLCBjdXJ0YWluVywgZnJhbWVIIC0gNCwge1xuICAgICAgdGw6IDAsXG4gICAgICBibDogMjQsXG4gICAgICB0cjogMTIsXG4gICAgICBicjogMTIsXG4gICAgfSk7XG4gICAgcmlnaHRDLmxpbmVTdHlsZSgyLCAweGQ0YTE0NiwgMC43NSk7XG4gICAgcmlnaHRDLmxpbmVCZXR3ZWVuKFxuICAgICAgc3RhZ2VYICsgc3RhZ2VXIC0gY3VydGFpblcgKyAyLFxuICAgICAgc3RhZ2VZICsgNixcbiAgICAgIHN0YWdlWCArIHN0YWdlVyAtIGN1cnRhaW5XICsgNixcbiAgICAgIHN0YWdlWSArIGZyYW1lSCAtIDgsXG4gICAgKTtcbiAgICByb290LmFkZChyaWdodEMpO1xuICAgIHRoaXMucmlnaHRDdXJ0YWluID0gcmlnaHRDO1xuXG4gICAgLy8gXCJPTiBTVEFHRVwiIC8gXCJCUkFWTyFcIiBiYWRnZSBhdCB0b3Agb2Ygc3RhZ2UgZnJhbWVcbiAgICBpZiAodGhpcy5jb3N0dW1lU29sdmVkKSB7XG4gICAgICBjb25zdCBiYWRnZVcgPSBNYXRoLm1pbihzdGFnZVcgLSAyNCwgMjAwKTtcbiAgICAgIGNvbnN0IGJhZGdlID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGJhZGdlLmZpbGxTdHlsZSgweGRiYTUzYiwgMSk7XG4gICAgICBiYWRnZS5maWxsUm91bmRlZFJlY3QoY3ggLSBiYWRnZVcgLyAyLCBzdGFnZVkgKyA4LCBiYWRnZVcsIGNvbXBhY3QgPyAyMiA6IDI2LCAxMik7XG4gICAgICByb290LmFkZChiYWRnZSk7XG4gICAgICByb290LmFkZChcbiAgICAgICAgdGhpcy5hZGRcbiAgICAgICAgICAudGV4dChjeCwgc3RhZ2VZICsgKGNvbXBhY3QgPyAxOSA6IDIxKSwgJ1x1MjYwNSBCUkFWTyEgT04gU1RBR0UgXHUyNjA1Jywge1xuICAgICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JyxcbiAgICAgICAgICAgIGNvbG9yOiAnIzJiMTIwOScsXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSksXG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIExpdmUgQXNzZW1ibGVkIFBocmFzZSBQbGFxdWUgcmlnaHQgYmVsb3cgc3RhZ2UgZnJhbWVcbiAgICBjb25zdCBwbGFxdWVZID0gc3RhZ2VZICsgZnJhbWVIICsgNiArIHBocmFzZUggLyAyO1xuICAgIGNvbnN0IHBsYXF1ZUcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHBsYXF1ZUcuZmlsbFN0eWxlKHRoaXMuY29zdHVtZVNvbHZlZCA/IDB4M2I0ZDJiIDogMHgzMzFiMTUsIDAuOTUpO1xuICAgIHBsYXF1ZUcuZmlsbFJvdW5kZWRSZWN0KHN0YWdlWCwgcGxhcXVlWSAtIHBocmFzZUggLyAyLCBzdGFnZVcsIHBocmFzZUgsIDEwKTtcbiAgICBwbGFxdWVHLmxpbmVTdHlsZSgyLCB0aGlzLmNvc3R1bWVTb2x2ZWQgPyAweDhmZDQ2YSA6IDB4Yzc5NTQyLCAwLjk1KTtcbiAgICBwbGFxdWVHLnN0cm9rZVJvdW5kZWRSZWN0KHN0YWdlWCwgcGxhcXVlWSAtIHBocmFzZUggLyAyLCBzdGFnZVcsIHBocmFzZUgsIDEwKTtcbiAgICByb290LmFkZChwbGFxdWVHKTtcblxuICAgIGNvbnN0IGxpdmVQaHJhc2UgPSB0aGlzLmJ1aWxkTGl2ZVBocmFzZVByZXZpZXcoKTtcbiAgICByb290LmFkZChcbiAgICAgIHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGN4LCBwbGFxdWVZLCBsaXZlUGhyYXNlLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JyxcbiAgICAgICAgICBjb2xvcjogdGhpcy5jb3N0dW1lU29sdmVkID8gJyNlYWZmZDYnIDogJyNmZmYyZDQnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogc3RhZ2VXIC0gMTggfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpLFxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkTGl2ZVBocmFzZVByZXZpZXcoKTogc3RyaW5nIHtcbiAgICBjb25zdCBmaXJzdElkeCA9IHRoaXMucmFpbFNsb3RzLmZpbmQoKHMpID0+IHMgIT09IG51bGwpO1xuICAgIGNvbnN0IGZpcnN0V29yZCA9IGZpcnN0SWR4ICE9PSB1bmRlZmluZWQgJiYgZmlyc3RJZHggIT09IG51bGwgPyB0aGlzLnB1enpsZS5hZGplY3RpdmVzW2ZpcnN0SWR4XS53b3JkIDogbnVsbDtcbiAgICBjb25zdCBkZXQgPSBmb3JtYXREZXRlcm1pbmVyKHRoaXMucHV6emxlLmRldGVybWluZXIsIGZpcnN0V29yZCk7XG4gICAgY29uc3QgcGFydHMgPSB0aGlzLnJhaWxTbG90cy5tYXAoKGlkeCkgPT4gKGlkeCA9PT0gbnVsbCA/ICdfX18nIDogdGhpcy5wdXp6bGUuYWRqZWN0aXZlc1tpZHhdLndvcmQpKTtcbiAgICByZXR1cm4gYFx1MjAxQyR7ZGV0fSAke3BhcnRzLmpvaW4oJyAnKX0gJHt0aGlzLnB1enpsZS5ub3VufVx1MjAxRGA7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkUHJvcHNQYW5lbChyb290OiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyLCBsOiBTdGFnZUxheW91dCk6IHZvaWQge1xuICAgIGNvbnN0IHsgcmlnaHRYLCByaWdodFcsIHVwcGVyVG9wLCB1cHBlckgsIGNvbXBhY3QgfSA9IGw7XG5cbiAgICAvLyBTcGxpdCB1cHBlci1yaWdodCBpbnRvIFNjcmlwdCBTY3JvbGwgKGxlZnQgfjY4JSkgKyBIaW50IE1pcnJvciAocmlnaHQgfjMyJSlcbiAgICBjb25zdCBtaXJyb3JDb2xXID0gTWF0aC5taW4oY29tcGFjdCA/IDExNiA6IDE2MiwgcmlnaHRXICogMC4zNCk7XG4gICAgY29uc3QgZ2FwID0gY29tcGFjdCA/IDggOiAxMjtcbiAgICBjb25zdCBzY3JvbGxXID0gcmlnaHRXIC0gbWlycm9yQ29sVyAtIGdhcDtcbiAgICBjb25zdCBmZWVkYmFja0ggPSBjb21wYWN0ID8gNTQgOiA2ODtcbiAgICBjb25zdCBzY3JvbGxIID0gdXBwZXJIIC0gZmVlZGJhY2tIIC0gZ2FwO1xuXG4gICAgLy8gMS4gTXlzdGVyaW91cyBTY3JpcHQgU2Nyb2xsIENhcmRcbiAgICBjb25zdCBzY3JvbGxHID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBzY3JvbGxHLmZpbGxTdHlsZSgweGY2ZWFkMCwgMC45Nik7XG4gICAgc2Nyb2xsRy5maWxsUm91bmRlZFJlY3QocmlnaHRYLCB1cHBlclRvcCwgc2Nyb2xsVywgc2Nyb2xsSCwgMTIpO1xuICAgIHNjcm9sbEcubGluZVN0eWxlKDIuNSwgMHg4YzVhMzIsIDEpO1xuICAgIHNjcm9sbEcuc3Ryb2tlUm91bmRlZFJlY3QocmlnaHRYLCB1cHBlclRvcCwgc2Nyb2xsVywgc2Nyb2xsSCwgMTIpO1xuICAgIC8vIERlY29yYXRpdmUgd2F4IHNlYWwgZG90XG4gICAgc2Nyb2xsRy5maWxsU3R5bGUoMHg5ZTJhMzUsIDEpO1xuICAgIHNjcm9sbEcuZmlsbENpcmNsZShyaWdodFggKyBzY3JvbGxXIC0gMTgsIHVwcGVyVG9wICsgMTgsIGNvbXBhY3QgPyA3IDogOSk7XG4gICAgc2Nyb2xsRy5saW5lU3R5bGUoMS41LCAweGU4Yjk1YiwgMC44NSk7XG4gICAgc2Nyb2xsRy5zdHJva2VDaXJjbGUocmlnaHRYICsgc2Nyb2xsVyAtIDE4LCB1cHBlclRvcCArIDE4LCBjb21wYWN0ID8gNyA6IDkpO1xuICAgIHJvb3QuYWRkKHNjcm9sbEcpO1xuXG4gICAgcm9vdC5hZGQoXG4gICAgICB0aGlzLmFkZFxuICAgICAgICAudGV4dChyaWdodFggKyAxNCwgdXBwZXJUb3AgKyAoY29tcGFjdCA/IDExIDogMTQpLCBgTVlTVEVSSU9VUyBTQ1JJUFQgXHUyMDIyICR7dGhpcy5wdXp6bGUuc2NyaXB0VGl0bGV9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEycHgnIDogJzE1cHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzZlMjMyNCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMCwgMCksXG4gICAgKTtcblxuICAgIHJvb3QuYWRkKFxuICAgICAgdGhpcy5hZGRcbiAgICAgICAgLnRleHQocmlnaHRYICsgMTQsIHVwcGVyVG9wICsgKGNvbXBhY3QgPyAzMCA6IDM4KSwgdGhpcy5wdXp6bGUuc2NyaXB0Q2x1ZSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTJweCcgOiAnMTVweCcsXG4gICAgICAgICAgY29sb3I6ICcjMzgyMTE1JyxcbiAgICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogc2Nyb2xsVyAtIDMwIH0sXG4gICAgICAgICAgbGluZVNwYWNpbmc6IGNvbXBhY3QgPyAyIDogNCxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLCAwKSxcbiAgICApO1xuXG4gICAgLy8gTG93ZXIgcGFyY2htZW50IGFyZWE6IEJhY2tzdGFnZSBGYWJyaWMgU3dhdGNoICsgU2hvdyBSYWNrIFByb2dyZXNzICh3aGVuIHZlcnRpY2FsIHNwYWNlIGFsbG93cylcbiAgICBpZiAoc2Nyb2xsSCA+PSAxMzIpIHtcbiAgICAgIGNvbnN0IGRpdlkgPSB1cHBlclRvcCArIHNjcm9sbEggLSAoY29tcGFjdCA/IDQ4IDogNjYpO1xuICAgICAgc2Nyb2xsRy5saW5lU3R5bGUoMSwgMHhjNGE0N2MsIDAuNzUpO1xuICAgICAgc2Nyb2xsRy5saW5lQmV0d2VlbihyaWdodFggKyAxNCwgZGl2WSwgcmlnaHRYICsgc2Nyb2xsVyAtIDE0LCBkaXZZKTtcblxuICAgICAgLy8gRmFicmljIHN3YXRjaCBjaGlwIG9uIGxlZnRcbiAgICAgIGNvbnN0IHN3WSA9IGRpdlkgKyAoY29tcGFjdCA/IDI0IDogMzMpO1xuICAgICAgY29uc3Qgc3dCb3hTaXplID0gY29tcGFjdCA/IDI2IDogMzQ7XG4gICAgICBjb25zdCBzd1ggPSByaWdodFggKyAxNiArIHN3Qm94U2l6ZSAvIDI7XG4gICAgICBzY3JvbGxHLmZpbGxTdHlsZSh0aGlzLnB1enpsZS50aW50Q29sb3IsIDEpO1xuICAgICAgc2Nyb2xsRy5maWxsUm91bmRlZFJlY3Qoc3dYIC0gc3dCb3hTaXplIC8gMiwgc3dZIC0gc3dCb3hTaXplIC8gMiwgc3dCb3hTaXplLCBzd0JveFNpemUsIDYpO1xuICAgICAgc2Nyb2xsRy5saW5lU3R5bGUoMiwgMHg2ZTQ3MmIsIDAuOSk7XG4gICAgICBzY3JvbGxHLnN0cm9rZVJvdW5kZWRSZWN0KHN3WCAtIHN3Qm94U2l6ZSAvIDIsIHN3WSAtIHN3Qm94U2l6ZSAvIDIsIHN3Qm94U2l6ZSwgc3dCb3hTaXplLCA2KTtcblxuICAgICAgcm9vdC5hZGQoXG4gICAgICAgIHRoaXMuYWRkXG4gICAgICAgICAgLnRleHQoc3dYICsgc3dCb3hTaXplIC8gMiArIDEwLCBzd1kgLSAoY29tcGFjdCA/IDcgOiA5KSwgYFN3YXRjaDogJHt0aGlzLnB1enpsZS5ub3VuLnRvVXBwZXJDYXNlKCl9YCwge1xuICAgICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JyxcbiAgICAgICAgICAgIGNvbG9yOiAnIzVjMjQyNCcsXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAsIDAuNSksXG4gICAgICApO1xuICAgICAgcm9vdC5hZGQoXG4gICAgICAgIHRoaXMuYWRkXG4gICAgICAgICAgLnRleHQoXG4gICAgICAgICAgICBzd1ggKyBzd0JveFNpemUgLyAyICsgMTAsXG4gICAgICAgICAgICBzd1kgKyAoY29tcGFjdCA/IDggOiAxMCksXG4gICAgICAgICAgICBgJHt0aGlzLnB1enpsZS5hZGplY3RpdmVzLmxlbmd0aH0gYWRqZWN0aXZlIHRhZ3MgdG8gb3JkZXJgLFxuICAgICAgICAgICAge1xuICAgICAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMXB4JyA6ICcxMnB4JyxcbiAgICAgICAgICAgICAgY29sb3I6ICcjNmI0ZDM4JyxcbiAgICAgICAgICAgIH0sXG4gICAgICAgICAgKVxuICAgICAgICAgIC5zZXRPcmlnaW4oMCwgMC41KSxcbiAgICAgICk7XG5cbiAgICAgIC8vIDUtY29zdHVtZSBTaG93IFJhY2sgUHJvZ3Jlc3MgcGlwcyBvbiB0aGUgcmlnaHRcbiAgICAgIGNvbnN0IHRvdGFsQyA9IHRoaXMuc2hvdy5jb3N0dW1lcy5sZW5ndGg7XG4gICAgICBjb25zdCBwaXBTaXplID0gY29tcGFjdCA/IDIyIDogMjg7XG4gICAgICBjb25zdCBwaXBHYXAgPSBjb21wYWN0ID8gNSA6IDg7XG4gICAgICBjb25zdCBwaXBTdGFydFggPSByaWdodFggKyBzY3JvbGxXIC0gMTYgLSAodG90YWxDIC0gMSkgKiAocGlwU2l6ZSArIHBpcEdhcCkgLSBwaXBTaXplIC8gMjtcblxuICAgICAgZm9yIChsZXQgY2kgPSAwOyBjaSA8IHRvdGFsQzsgY2krKykge1xuICAgICAgICBjb25zdCBweCA9IHBpcFN0YXJ0WCArIGNpICogKHBpcFNpemUgKyBwaXBHYXApO1xuICAgICAgICBjb25zdCBkb25lID0gY2kgPCB0aGlzLnJlY29yZHMubGVuZ3RoO1xuICAgICAgICBjb25zdCBjdXJyZW50ID0gY2kgPT09IHRoaXMuY29zdHVtZUluZGV4O1xuICAgICAgICBzY3JvbGxHLmZpbGxTdHlsZShkb25lID8gMHg0YzhjNGEgOiBjdXJyZW50ID8gMHhkYmE1M2IgOiAweGRmZDBiNCwgMSk7XG4gICAgICAgIHNjcm9sbEcuZmlsbFJvdW5kZWRSZWN0KHB4IC0gcGlwU2l6ZSAvIDIsIHN3WSAtIHBpcFNpemUgLyAyLCBwaXBTaXplLCBwaXBTaXplLCA2KTtcbiAgICAgICAgc2Nyb2xsRy5saW5lU3R5bGUoMS41LCBjdXJyZW50ID8gMHg2ZTIzMjQgOiAweDhjNjg0NCwgMC45KTtcbiAgICAgICAgc2Nyb2xsRy5zdHJva2VSb3VuZGVkUmVjdChweCAtIHBpcFNpemUgLyAyLCBzd1kgLSBwaXBTaXplIC8gMiwgcGlwU2l6ZSwgcGlwU2l6ZSwgNik7XG5cbiAgICAgICAgcm9vdC5hZGQoXG4gICAgICAgICAgdGhpcy5hZGRcbiAgICAgICAgICAgIC50ZXh0KHB4LCBzd1ksIGRvbmUgPyAnXHUyNzEzJyA6IGAke2NpICsgMX1gLCB7XG4gICAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnLFxuICAgICAgICAgICAgICBjb2xvcjogZG9uZSA/ICcjZmZmZmZmJyA6IGN1cnJlbnQgPyAnIzJiMTIwOScgOiAnIzczNTczZCcsXG4gICAgICAgICAgICB9KVxuICAgICAgICAgICAgLnNldE9yaWdpbigwLjUpLFxuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIENsaWNrYWJsZSBIaW50IE1pcnJvciAoUmlnaHQgc2lkZSBvZiB1cHBlci1yaWdodClcbiAgICBjb25zdCBtaXJyb3JYID0gcmlnaHRYICsgc2Nyb2xsVyArIGdhcCArIG1pcnJvckNvbFcgLyAyO1xuICAgIGNvbnN0IG1pcnJvckNhcmRIID0gdXBwZXJIO1xuICAgIGNvbnN0IG1pcnJvckJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBtaXJyb3JCZy5maWxsU3R5bGUoMHgyYjE3MTMsIDAuODgpO1xuICAgIG1pcnJvckJnLmZpbGxSb3VuZGVkUmVjdChyaWdodFggKyBzY3JvbGxXICsgZ2FwLCB1cHBlclRvcCwgbWlycm9yQ29sVywgbWlycm9yQ2FyZEgsIDEyKTtcbiAgICBtaXJyb3JCZy5saW5lU3R5bGUoMiwgMHhkNGEzNGMsIDAuOSk7XG4gICAgbWlycm9yQmcuc3Ryb2tlUm91bmRlZFJlY3QocmlnaHRYICsgc2Nyb2xsVyArIGdhcCwgdXBwZXJUb3AsIG1pcnJvckNvbFcsIG1pcnJvckNhcmRILCAxMik7XG4gICAgcm9vdC5hZGQobWlycm9yQmcpO1xuXG4gICAgY29uc3QgbWlycm9ySW1nSCA9IG1pcnJvckNhcmRIIC0gKGNvbXBhY3QgPyAzNiA6IDQ0KTtcbiAgICBjb25zdCBtaXJyb3JTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKG1pcnJvclgsIHVwcGVyVG9wICsgbWlycm9ySW1nSCAvIDIgKyA2LCAnaGludF9taXJyb3InKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgY29uc3QgbVNjYWxlID0gTWF0aC5taW4oKG1pcnJvckNvbFcgLSAxOCkgLyAyMjAsIG1pcnJvckltZ0ggLyAzNDApO1xuICAgIG1pcnJvclNwcml0ZS5zZXRTY2FsZShtU2NhbGUpO1xuICAgIHJvb3QuYWRkKG1pcnJvclNwcml0ZSk7XG4gICAgdGhpcy5taXJyb3JTcHJpdGUgPSBtaXJyb3JTcHJpdGU7XG5cbiAgICBjb25zdCBtaXJyb3JMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChtaXJyb3JYLCB1cHBlclRvcCArIG1pcnJvckNhcmRIIC0gKGNvbXBhY3QgPyAxNSA6IDE4KSwgJ1x1MjcyOCBIaW50IE1pcnJvcicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmUwOGEnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICByb290LmFkZChtaXJyb3JMYWJlbCk7XG5cbiAgICBjb25zdCBtaXJyb3JIaXQgPSB0aGlzLmFkZFxuICAgICAgLnpvbmUobWlycm9yWCwgdXBwZXJUb3AgKyBtaXJyb3JDYXJkSCAvIDIsIG1pcnJvckNvbFcsIG1pcnJvckNhcmRIKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBtaXJyb3JIaXQub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gbWlycm9yU3ByaXRlLnNldFNjYWxlKG1TY2FsZSAqIDEuMDUpKTtcbiAgICBtaXJyb3JIaXQub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiBtaXJyb3JTcHJpdGUuc2V0U2NhbGUobVNjYWxlKSk7XG4gICAgbWlycm9ySGl0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMudHJpZ2dlckhpbnRNaXJyb3IoKSk7XG4gICAgcm9vdC5hZGQobWlycm9ySGl0KTtcblxuICAgIC8vIDMuIEZlZWRiYWNrIC8gTWlycm9yIFdoaXNwZXIgLyBBcHBsYXVzZSBCYW5uZXIgKGJlbG93IHNjcmlwdCBzY3JvbGwpXG4gICAgY29uc3QgZmJZID0gdXBwZXJUb3AgKyBzY3JvbGxIICsgZ2FwO1xuICAgIGNvbnN0IHRvbmVDb2xvcnM6IFJlY29yZDx0eXBlb2YgdGhpcy5mZWVkYmFja1RvbmUsIHsgYmc6IG51bWJlcjsgYm9yZGVyOiBudW1iZXI7IHRleHQ6IHN0cmluZyB9PiA9IHtcbiAgICAgIG5ldXRyYWw6IHsgYmc6IDB4MzMxYzE3LCBib3JkZXI6IDB4OWM3MjQ0LCB0ZXh0OiAnI2YyZGZjMCcgfSxcbiAgICAgIGhpbnQ6IHsgYmc6IDB4MjYyYTQyLCBib3JkZXI6IDB4ODliNGY4LCB0ZXh0OiAnI2UzZWZmZicgfSxcbiAgICAgIHdhcm46IHsgYmc6IDB4NGQyMDFjLCBib3JkZXI6IDB4ZjA4YzU1LCB0ZXh0OiAnI2ZmZTFjYycgfSxcbiAgICAgIHN1Y2Nlc3M6IHsgYmc6IDB4MjMzZDI1LCBib3JkZXI6IDB4OGZkNDZhLCB0ZXh0OiAnI2U4ZmZkOScgfSxcbiAgICB9O1xuICAgIGNvbnN0IHRjID0gdG9uZUNvbG9yc1t0aGlzLmZlZWRiYWNrVG9uZV07XG5cbiAgICBjb25zdCBmYkcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGZiRy5maWxsU3R5bGUodGMuYmcsIDAuOTUpO1xuICAgIGZiRy5maWxsUm91bmRlZFJlY3QocmlnaHRYLCBmYlksIHNjcm9sbFcsIGZlZWRiYWNrSCwgMTApO1xuICAgIGZiRy5saW5lU3R5bGUoMiwgdGMuYm9yZGVyLCAxKTtcbiAgICBmYkcuc3Ryb2tlUm91bmRlZFJlY3QocmlnaHRYLCBmYlksIHNjcm9sbFcsIGZlZWRiYWNrSCwgMTApO1xuICAgIHJvb3QuYWRkKGZiRyk7XG5cbiAgICByb290LmFkZChcbiAgICAgIHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHJpZ2h0WCArIDE0LCBmYlkgKyBmZWVkYmFja0ggLyAyLCB0aGlzLmZlZWRiYWNrTWVzc2FnZSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcsXG4gICAgICAgICAgY29sb3I6IHRjLnRleHQsXG4gICAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IHNjcm9sbFcgLSAyOCB9LFxuICAgICAgICAgIGxpbmVTcGFjaW5nOiAyLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAsIDAuNSksXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRDYXRlZ29yeUxlZ2VuZChyb290OiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyLCBsOiBTdGFnZUxheW91dCk6IHZvaWQge1xuICAgIGNvbnN0IHsgdywgbGVnZW5kWSwgY29tcGFjdCB9ID0gbDtcbiAgICBjb25zdCBwYWQgPSBjb21wYWN0ID8gMTAgOiAxODtcbiAgICBjb25zdCBhdmFpbFcgPSB3IC0gcGFkICogMjtcbiAgICBjb25zdCBhY3RpdmVDYXRzID0gbmV3IFNldCh0aGlzLnB1enpsZS5hZGplY3RpdmVzLm1hcCgoYSkgPT4gYS5jYXRlZ29yeSkpO1xuXG4gICAgY29uc3QgZ2FwID0gY29tcGFjdCA/IDQgOiA4O1xuICAgIGNvbnN0IHBpbGxXID0gKGF2YWlsVyAtIGdhcCAqIDYpIC8gNztcbiAgICBjb25zdCBwaWxsSCA9IGNvbXBhY3QgPyAyMiA6IDI4O1xuICAgIGNvbnN0IHN0YXJ0WCA9IHBhZCArIHBpbGxXIC8gMjtcblxuICAgIENBVEVHT1JZX09SREVSLmZvckVhY2goKGNhdCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBtZXRhID0gQ0FURUdPUllfTUVUQVtjYXRdO1xuICAgICAgY29uc3QgaXNVc2VkID0gYWN0aXZlQ2F0cy5oYXMoY2F0KTtcbiAgICAgIGNvbnN0IHB4ID0gc3RhcnRYICsgaWR4ICogKHBpbGxXICsgZ2FwKTtcblxuICAgICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBnLmZpbGxTdHlsZShtZXRhLmNvbG9yTnVtLCBpc1VzZWQgPyAxIDogMC4zNik7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdChweCAtIHBpbGxXIC8gMiwgbGVnZW5kWSAtIHBpbGxIIC8gMiwgcGlsbFcsIHBpbGxILCA3KTtcbiAgICAgIGlmIChpc1VzZWQpIHtcbiAgICAgICAgZy5saW5lU3R5bGUoMS41LCAweGZmZjNkNCwgMC44NSk7XG4gICAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QocHggLSBwaWxsVyAvIDIsIGxlZ2VuZFkgLSBwaWxsSCAvIDIsIHBpbGxXLCBwaWxsSCwgNyk7XG4gICAgICB9XG4gICAgICByb290LmFkZChnKTtcblxuICAgICAgY29uc3QgbGFiZWxUZXh0ID0gY29tcGFjdCA/IGAke2lkeCArIDF9LiR7bWV0YS5zaG9ydExhYmVsfWAgOiBgJHtpZHggKyAxfS4gJHttZXRhLmxhYmVsfWA7XG4gICAgICByb290LmFkZChcbiAgICAgICAgdGhpcy5hZGRcbiAgICAgICAgICAudGV4dChweCwgbGVnZW5kWSwgbGFiZWxUZXh0LCB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTBweCcgOiAnMTJweCcsXG4gICAgICAgICAgICBjb2xvcjogaXNVc2VkID8gJyNmZmZmZmYnIDogJyNjYmI5YTYnLFxuICAgICAgICAgICAgc3Ryb2tlOiAnIzFhMGMwOScsXG4gICAgICAgICAgICBzdHJva2VUaGlja25lc3M6IGlzVXNlZCA/IDIgOiAwLFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUpLFxuICAgICAgKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRIYW5nZXJSYWlsKHJvb3Q6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIsIGw6IFN0YWdlTGF5b3V0KTogdm9pZCB7XG4gICAgY29uc3QgeyB3LCByYWlsWSwgcmFpbEgsIGNvbXBhY3QgfSA9IGw7XG4gICAgY29uc3QgcGFkID0gY29tcGFjdCA/IDEwIDogMTg7XG4gICAgY29uc3QgcmFpbFcgPSB3IC0gcGFkICogMjtcblxuICAgIGNvbnN0IHJhaWxDb250ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHJvb3QuYWRkKHJhaWxDb250KTtcbiAgICB0aGlzLnJhaWxDb250YWluZXIgPSByYWlsQ29udDtcblxuICAgIC8vIEJhY2tib2FyZCBwbGF0ZSBiZWhpbmQgdGhlIHJhaWxcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYmcuZmlsbFN0eWxlKDB4MmIxNzEzLCAwLjg2KTtcbiAgICBiZy5maWxsUm91bmRlZFJlY3QocGFkLCByYWlsWSAtIHJhaWxIIC8gMiwgcmFpbFcsIHJhaWxILCAxNCk7XG4gICAgYmcubGluZVN0eWxlKDIsIDB4OGY2MjM2LCAwLjg1KTtcbiAgICBiZy5zdHJva2VSb3VuZGVkUmVjdChwYWQsIHJhaWxZIC0gcmFpbEggLyAyLCByYWlsVywgcmFpbEgsIDE0KTtcblxuICAgIC8vIFNjdWxwdGVkIHdvb2RlbiAmIGJyYXNzIGhhbmdlciByb2QgYWNyb3NzIHRvcCBvZiByYWlsXG4gICAgY29uc3QgYmFyWSA9IHJhaWxZIC0gcmFpbEggLyAyICsgKGNvbXBhY3QgPyAxNCA6IDE4KTtcbiAgICBiZy5maWxsU3R5bGUoMHg3YTRjMjgsIDEpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdChwYWQgKyAxNCwgYmFyWSAtIDQsIHJhaWxXIC0gMjgsIDgsIDQpO1xuICAgIGJnLmxpbmVTdHlsZSgxLjUsIDB4ZThiOTViLCAwLjg1KTtcbiAgICBiZy5zdHJva2VSb3VuZGVkUmVjdChwYWQgKyAxNCwgYmFyWSAtIDQsIHJhaWxXIC0gMjgsIDgsIDQpO1xuICAgIHJhaWxDb250LmFkZChiZyk7XG5cbiAgICAvLyBDb21wdXRlIE4gYWRqZWN0aXZlIHNsb3RzICsgMSBsb2NrZWQgTm91biBzbG90IG9uIHRoZSByaWdodFxuICAgIGNvbnN0IG4gPSB0aGlzLnB1enpsZS5hZGplY3RpdmVzLmxlbmd0aDtcbiAgICBjb25zdCB0b3RhbFNsb3RzID0gbiArIDE7XG4gICAgY29uc3QgaW5uZXJQYWQgPSBjb21wYWN0ID8gMTYgOiAyNDtcbiAgICBjb25zdCBzbG90R2FwID0gY29tcGFjdCA/IDYgOiAxMDtcbiAgICBjb25zdCBtYXhTbG90VyA9IGNvbXBhY3QgPyAxMTYgOiAxNDg7XG4gICAgY29uc3Qgc2xvdFcgPSBNYXRoLm1pbihtYXhTbG90VywgKHJhaWxXIC0gaW5uZXJQYWQgKiAyIC0gc2xvdEdhcCAqICh0b3RhbFNsb3RzIC0gMSkpIC8gdG90YWxTbG90cyk7XG4gICAgY29uc3Qgc2xvdEggPSBjb21wYWN0ID8gNTAgOiA2NjtcbiAgICBjb25zdCB0b3RhbFJvd1cgPSBzbG90VyAqIHRvdGFsU2xvdHMgKyBzbG90R2FwICogKHRvdGFsU2xvdHMgLSAxKTtcbiAgICBjb25zdCBzdGFydFggPSB3IC8gMiAtIHRvdGFsUm93VyAvIDIgKyBzbG90VyAvIDI7XG4gICAgY29uc3Qgc2xvdENlbnRlclkgPSByYWlsWSArIChjb21wYWN0ID8gNyA6IDkpO1xuXG4gICAgY29uc3Qgc2hvd1BlZ0hpbnRzID0gdGhpcy5jb3N0dW1lSW5kZXggPCAyOyAvLyBGcmllbmRseSBjb2xvci1wZWcgc2NhZmZvbGRpbmcgb24gQ29zdHVtZXMgMVx1MjAxMzJcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbjsgaSsrKSB7XG4gICAgICBjb25zdCBzeCA9IHN0YXJ0WCArIGkgKiAoc2xvdFcgKyBzbG90R2FwKTtcbiAgICAgIHRoaXMuc2xvdFJlY3RzLnB1c2goeyBpbmRleDogaSwgeDogc3gsIHk6IHNsb3RDZW50ZXJZLCB3OiBzbG90VywgaDogc2xvdEggfSk7XG5cbiAgICAgIGNvbnN0IGV4cGVjdGVkQ2F0ID0gdGhpcy5wdXp6bGUuYWRqZWN0aXZlc1tpXS5jYXRlZ29yeTtcbiAgICAgIGNvbnN0IHBlZ0NvbG9yID0gc2hvd1BlZ0hpbnRzID8gQ0FURUdPUllfTUVUQVtleHBlY3RlZENhdF0uY29sb3JOdW0gOiAweGQ5YTg0ZTtcbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSB0aGlzLnNlbGVjdGVkUmFpbFNsb3QgPT09IGk7XG4gICAgICBjb25zdCBpc1dyb25nID0gdGhpcy53cm9uZ1Nsb3RzLmhhcyhpKTtcblxuICAgICAgY29uc3Qgc2cgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgLy8gSGFuZ2VyIHBlZyBvbiBiYXJcbiAgICAgIHNnLmZpbGxTdHlsZShwZWdDb2xvciwgMSk7XG4gICAgICBzZy5maWxsQ2lyY2xlKHN4LCBiYXJZLCBjb21wYWN0ID8gNSA6IDYuNSk7XG4gICAgICBzZy5saW5lU3R5bGUoMS41LCAweGZmZjFkMCwgMC45KTtcbiAgICAgIHNnLnN0cm9rZUNpcmNsZShzeCwgYmFyWSwgY29tcGFjdCA/IDUgOiA2LjUpO1xuICAgICAgLy8gSGFuZ2VyIGhvb2sgd2lyZVxuICAgICAgc2cubGluZVN0eWxlKDIsIDB4Yzk5YzRlLCAwLjg1KTtcbiAgICAgIHNnLmxpbmVCZXR3ZWVuKHN4LCBiYXJZICsgNSwgc3gsIHNsb3RDZW50ZXJZIC0gc2xvdEggLyAyKTtcblxuICAgICAgLy8gU2xvdCBvdXRsaW5lXG4gICAgICBzZy5maWxsU3R5bGUoaXNTZWxlY3RlZCA/IDB4NWMzNjI2IDogMHgyMjEyMGYsIDAuNzIpO1xuICAgICAgc2cuZmlsbFJvdW5kZWRSZWN0KHN4IC0gc2xvdFcgLyAyLCBzbG90Q2VudGVyWSAtIHNsb3RIIC8gMiwgc2xvdFcsIHNsb3RILCAxMCk7XG4gICAgICBzZy5saW5lU3R5bGUoXG4gICAgICAgIGlzU2VsZWN0ZWQgfHwgaXNXcm9uZyA/IDIuNSA6IDEuNSxcbiAgICAgICAgaXNXcm9uZyA/IDB4ZmY3MDUyIDogaXNTZWxlY3RlZCA/IDB4ZmZlMDgyIDogc2hvd1BlZ0hpbnRzID8gcGVnQ29sb3IgOiAweDhhNjQ0MyxcbiAgICAgICAgMC45LFxuICAgICAgKTtcbiAgICAgIHNnLnN0cm9rZVJvdW5kZWRSZWN0KHN4IC0gc2xvdFcgLyAyLCBzbG90Q2VudGVyWSAtIHNsb3RIIC8gMiwgc2xvdFcsIHNsb3RILCAxMCk7XG4gICAgICByYWlsQ29udC5hZGQoc2cpO1xuXG4gICAgICAvLyBFbXB0eSBzbG90IHBsYWNlaG9sZGVyIHRleHRcbiAgICAgIGlmICh0aGlzLnJhaWxTbG90c1tpXSA9PT0gbnVsbCkge1xuICAgICAgICBjb25zdCBoaW50TGFiZWwgPSBzaG93UGVnSGludHMgPyBDQVRFR09SWV9NRVRBW2V4cGVjdGVkQ2F0XS5sYWJlbCA6IGBTbG90ICR7aSArIDF9YDtcbiAgICAgICAgcmFpbENvbnQuYWRkKFxuICAgICAgICAgIHRoaXMuYWRkXG4gICAgICAgICAgICAudGV4dChzeCwgc2xvdENlbnRlclksIGhpbnRMYWJlbCwge1xuICAgICAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMXB4JyA6ICcxMnB4JyxcbiAgICAgICAgICAgICAgY29sb3I6IHNob3dQZWdIaW50cyA/ICcjZThkNGIwJyA6ICcjOGM3MjVhJyxcbiAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAuc2V0T3JpZ2luKDAuNSksXG4gICAgICAgICk7XG4gICAgICB9XG5cbiAgICAgIC8vIENsaWNrYWJsZSB6b25lIGZvciBlbXB0eSBzbG90IChwbGFjZXMgc2VsZWN0ZWQgcmFpbCB0YWcgb3IgbGV0cyB1c2VyIHRhcmdldCBzbG90KVxuICAgICAgY29uc3QgaGl0Wm9uZSA9IHRoaXMuYWRkXG4gICAgICAgIC56b25lKHN4LCBzbG90Q2VudGVyWSwgc2xvdFcsIHNsb3RIKVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgaGl0Wm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLmNvc3R1bWVTb2x2ZWQpIHJldHVybjtcbiAgICAgICAgaWYgKHRoaXMuc2VsZWN0ZWRSYWlsU2xvdCAhPT0gbnVsbCAmJiB0aGlzLnNlbGVjdGVkUmFpbFNsb3QgIT09IGkpIHtcbiAgICAgICAgICB0aGlzLnN3YXBSYWlsU2xvdHModGhpcy5zZWxlY3RlZFJhaWxTbG90LCBpKTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLnJhaWxTbG90c1tpXSA9PT0gbnVsbCkge1xuICAgICAgICAgIHRoaXMuc2VsZWN0ZWRSYWlsU2xvdCA9IHRoaXMuc2VsZWN0ZWRSYWlsU2xvdCA9PT0gaSA/IG51bGwgOiBpO1xuICAgICAgICAgIHdhcmRyb2JlQXVkaW8ucGxheSgndGFnX3BpY2t1cCcsIHsgcmF0ZTogMS4xIH0pO1xuICAgICAgICAgIHRoaXMucmVidWlsZFVJKCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgICAgcmFpbENvbnQuYWRkKGhpdFpvbmUpO1xuXG4gICAgICAvLyBJZiBvY2N1cGllZCwgcmVuZGVyIHRoZSBzdGl0Y2hlZCB3YXJkcm9iZSB0YWcgaGFuZ2luZyBoZXJlIVxuICAgICAgY29uc3QgYWRqSWR4ID0gdGhpcy5yYWlsU2xvdHNbaV07XG4gICAgICBpZiAoYWRqSWR4ICE9PSBudWxsKSB7XG4gICAgICAgIGNvbnN0IHR2ID0gdGhpcy5jcmVhdGVUYWdWaXN1YWwoXG4gICAgICAgICAgcmFpbENvbnQsXG4gICAgICAgICAgYWRqSWR4LFxuICAgICAgICAgIHN4LFxuICAgICAgICAgIHNsb3RDZW50ZXJZLFxuICAgICAgICAgIHNsb3RXIC0gNixcbiAgICAgICAgICBzbG90SCAtIDYsXG4gICAgICAgICAgJ3JhaWwnLFxuICAgICAgICAgIGksXG4gICAgICAgICAgaXNTZWxlY3RlZCxcbiAgICAgICAgICBpc1dyb25nLFxuICAgICAgICApO1xuICAgICAgICB0aGlzLnRhZ1Zpc3VhbHMucHVzaCh0dik7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gTG9ja2VkIE5vdW4gVGFnIG9uIHRoZSBmYXIgcmlnaHQgb2YgdGhlIHJhaWxcbiAgICBjb25zdCBub3VuWCA9IHN0YXJ0WCArIG4gKiAoc2xvdFcgKyBzbG90R2FwKTtcbiAgICBjb25zdCBuZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgbmcuZmlsbFN0eWxlKDB4ZThiOTViLCAxKTtcbiAgICBuZy5maWxsQ2lyY2xlKG5vdW5YLCBiYXJZLCBjb21wYWN0ID8gNSA6IDYuNSk7XG4gICAgbmcubGluZVN0eWxlKDIsIDB4ZThiOTViLCAwLjkpO1xuICAgIG5nLmxpbmVCZXR3ZWVuKG5vdW5YLCBiYXJZICsgNSwgbm91blgsIHNsb3RDZW50ZXJZIC0gc2xvdEggLyAyKTtcblxuICAgIG5nLmZpbGxTdHlsZSgweDVjMjQyOSwgMSk7XG4gICAgbmcuZmlsbFJvdW5kZWRSZWN0KG5vdW5YIC0gc2xvdFcgLyAyLCBzbG90Q2VudGVyWSAtIHNsb3RIIC8gMiwgc2xvdFcsIHNsb3RILCAxMCk7XG4gICAgbmcubGluZVN0eWxlKDIsIDB4ZjBjMTVhLCAxKTtcbiAgICBuZy5zdHJva2VSb3VuZGVkUmVjdChub3VuWCAtIHNsb3RXIC8gMiwgc2xvdENlbnRlclkgLSBzbG90SCAvIDIsIHNsb3RXLCBzbG90SCwgMTApO1xuICAgIHJhaWxDb250LmFkZChuZyk7XG5cbiAgICByYWlsQ29udC5hZGQoXG4gICAgICB0aGlzLmFkZFxuICAgICAgICAudGV4dChub3VuWCwgc2xvdENlbnRlclkgLSAoY29tcGFjdCA/IDcgOiA5KSwgdGhpcy5wdXp6bGUubm91bi50b1VwcGVyQ2FzZSgpLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTRweCcgOiAnMThweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmNGQ2JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpLFxuICAgICk7XG4gICAgcmFpbENvbnQuYWRkKFxuICAgICAgdGhpcy5hZGRcbiAgICAgICAgLnRleHQobm91blgsIHNsb3RDZW50ZXJZICsgKGNvbXBhY3QgPyAxMSA6IDE0KSwgJ05PVU4nLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICc5cHgnIDogJzExcHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2YyYzg2YicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KSxcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRyYXlBbmRBY3Rpb25zKHJvb3Q6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIsIGw6IFN0YWdlTGF5b3V0KTogdm9pZCB7XG4gICAgY29uc3QgeyB3LCB0cmF5WSwgdHJheUgsIGNvbXBhY3QgfSA9IGw7XG4gICAgY29uc3QgcGFkID0gY29tcGFjdCA/IDEwIDogMTg7XG4gICAgY29uc3QgYWN0aW9uc1cgPSBjb21wYWN0ID8gMTk2IDogMjY0O1xuICAgIGNvbnN0IGdhcCA9IGNvbXBhY3QgPyAxMCA6IDE0O1xuICAgIGNvbnN0IHRyYXlXID0gdyAtIHBhZCAqIDIgLSBhY3Rpb25zVyAtIGdhcDtcblxuICAgIC8vIFRyYXkgQ29udGFpbmVyIFBhbmVsXG4gICAgY29uc3QgdGcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRnLmZpbGxTdHlsZSgweDI5MTUxMiwgMC44OCk7XG4gICAgdGcuZmlsbFJvdW5kZWRSZWN0KHBhZCwgdHJheVkgLSB0cmF5SCAvIDIsIHRyYXlXLCB0cmF5SCwgMTQpO1xuICAgIHRnLmxpbmVTdHlsZSgyLCAweDhhNWYzOCwgMC44NSk7XG4gICAgdGcuc3Ryb2tlUm91bmRlZFJlY3QocGFkLCB0cmF5WSAtIHRyYXlIIC8gMiwgdHJheVcsIHRyYXlILCAxNCk7XG4gICAgcm9vdC5hZGQodGcpO1xuXG4gICAgLy8gVHJheSBsYWJlbCBpZiBlbXB0eVxuICAgIGlmICh0aGlzLnRyYXlPcmRlci5sZW5ndGggPT09IDApIHtcbiAgICAgIGNvbnN0IG1zZyA9IHRoaXMuY29zdHVtZVNvbHZlZFxuICAgICAgICA/ICdBbGwgdGFncyBuZWF0bHkgaHVuZyEgUmVhZHkgZm9yIHRoZSBuZXh0IGNvc3R1bWUhJ1xuICAgICAgICA6ICdBbGwgdGFncyBhcmUgb24gdGhlIHJhaWwgXHUyMDE0IGNsaWNrIERyZXNzIE1hbm5lcXVpbiEgdG8gY2hlY2sgb3JkZXIuJztcbiAgICAgIHJvb3QuYWRkKFxuICAgICAgICB0aGlzLmFkZFxuICAgICAgICAgIC50ZXh0KHBhZCArIHRyYXlXIC8gMiwgdHJheVksIG1zZywge1xuICAgICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEycHgnIDogJzE0cHgnLFxuICAgICAgICAgICAgY29sb3I6ICcjZDljMDllJyxcbiAgICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiB0cmF5VyAtIDI0IH0sXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSksXG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBjb3VudCA9IHRoaXMudHJheU9yZGVyLmxlbmd0aDtcbiAgICAgIGNvbnN0IHRHYXAgPSBjb21wYWN0ID8gNiA6IDEwO1xuICAgICAgY29uc3QgbWF4VGFnVyA9IGNvbXBhY3QgPyAxMTQgOiAxMzg7XG4gICAgICBjb25zdCB0YWdXID0gTWF0aC5taW4obWF4VGFnVywgKHRyYXlXIC0gMjAgLSB0R2FwICogKGNvdW50IC0gMSkpIC8gY291bnQpO1xuICAgICAgY29uc3QgdGFnSCA9IE1hdGgubWluKGNvbXBhY3QgPyA0OCA6IDU4LCB0cmF5SCAtIDE0KTtcbiAgICAgIGNvbnN0IHRvdGFsVyA9IHRhZ1cgKiBjb3VudCArIHRHYXAgKiAoY291bnQgLSAxKTtcbiAgICAgIGNvbnN0IHN0YXJ0WCA9IHBhZCArIHRyYXlXIC8gMiAtIHRvdGFsVyAvIDIgKyB0YWdXIC8gMjtcblxuICAgICAgdGhpcy50cmF5T3JkZXIuZm9yRWFjaCgoYWRqSWR4LCBpZHgpID0+IHtcbiAgICAgICAgY29uc3QgdHggPSBzdGFydFggKyBpZHggKiAodGFnVyArIHRHYXApO1xuICAgICAgICBjb25zdCB0diA9IHRoaXMuY3JlYXRlVGFnVmlzdWFsKHJvb3QsIGFkaklkeCwgdHgsIHRyYXlZLCB0YWdXLCB0YWdILCAndHJheScsIC0xLCBmYWxzZSwgZmFsc2UpO1xuICAgICAgICB0aGlzLnRhZ1Zpc3VhbHMucHVzaCh0dik7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBBY3Rpb24gQnV0dG9ucyBvbiB0aGUgcmlnaHRcbiAgICBjb25zdCBhY3RMZWZ0ID0gcGFkICsgdHJheVcgKyBnYXA7XG4gICAgY29uc3QgYnRuSCA9IGNvbXBhY3QgPyA0NCA6IDUyO1xuXG4gICAgaWYgKHRoaXMuY29zdHVtZVNvbHZlZCkge1xuICAgICAgY29uc3QgaXNMYXN0ID0gdGhpcy5jb3N0dW1lSW5kZXggKyAxID49IHRoaXMuc2hvdy5jb3N0dW1lcy5sZW5ndGg7XG4gICAgICBjb25zdCBuZXh0TGFiZWwgPSBpc0xhc3QgPyAnRGlyZWN0b3JcdTIwMTlzIFJldmlldyBcdTIxOTInIDogJ05leHQgQ29zdHVtZSBcdTIxOTInO1xuICAgICAgdGhpcy5tYWtlUHJpbWFyeUJ0bihcbiAgICAgICAgcm9vdCxcbiAgICAgICAgYWN0TGVmdCArIGFjdGlvbnNXIC8gMixcbiAgICAgICAgdHJheVksXG4gICAgICAgIGFjdGlvbnNXLFxuICAgICAgICBidG5ILFxuICAgICAgICBuZXh0TGFiZWwsXG4gICAgICAgIDB4NjZiMzU0LFxuICAgICAgICAnI2ZmZmZmZicsXG4gICAgICAgIHRydWUsXG4gICAgICAgICgpID0+IHRoaXMuYWR2YW5jZUNvc3R1bWUoKSxcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGNsZWFyVyA9IGNvbXBhY3QgPyA2MCA6IDc0O1xuICAgICAgY29uc3QgY2hlY2tXID0gYWN0aW9uc1cgLSBjbGVhclcgLSA4O1xuXG4gICAgICB0aGlzLm1ha2VQcmltYXJ5QnRuKFxuICAgICAgICByb290LFxuICAgICAgICBhY3RMZWZ0ICsgY2xlYXJXIC8gMixcbiAgICAgICAgdHJheVksXG4gICAgICAgIGNsZWFyVyxcbiAgICAgICAgYnRuSCxcbiAgICAgICAgJ0NsZWFyJyxcbiAgICAgICAgMHg1MjJhMjIsXG4gICAgICAgICcjZjJkZmMwJyxcbiAgICAgICAgdGhpcy5yYWlsU2xvdHMuc29tZSgocykgPT4gcyAhPT0gbnVsbCksXG4gICAgICAgICgpID0+IHRoaXMuY2xlYXJSYWlsKCksXG4gICAgICApO1xuXG4gICAgICBjb25zdCBmdWxsID0gdGhpcy5pc1JhaWxGdWxsKCk7XG4gICAgICB0aGlzLm1ha2VQcmltYXJ5QnRuKFxuICAgICAgICByb290LFxuICAgICAgICBhY3RMZWZ0ICsgY2xlYXJXICsgOCArIGNoZWNrVyAvIDIsXG4gICAgICAgIHRyYXlZLFxuICAgICAgICBjaGVja1csXG4gICAgICAgIGJ0bkgsXG4gICAgICAgIGNvbXBhY3QgPyAnRHJlc3MhJyA6ICdEcmVzcyBNYW5uZXF1aW4hJyxcbiAgICAgICAgZnVsbCA/IDB4ZGJhNTNiIDogMHg1YzQ3MzgsXG4gICAgICAgIGZ1bGwgPyAnIzJiMTIwOScgOiAnI2JhYTg5NicsXG4gICAgICAgIGZ1bGwsXG4gICAgICAgICgpID0+IHRoaXMuY2hlY2tPcmRlcigpLFxuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG1ha2VQcmltYXJ5QnRuKFxuICAgIHBhcmVudDogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcixcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIGJ3OiBudW1iZXIsXG4gICAgYmg6IG51bWJlcixcbiAgICBsYWJlbDogc3RyaW5nLFxuICAgIGZpbGxDb2xvcjogbnVtYmVyLFxuICAgIHRleHRDb2xvcjogc3RyaW5nLFxuICAgIGVuYWJsZWQ6IGJvb2xlYW4sXG4gICAgb25DbGljazogKCkgPT4gdm9pZCxcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgYyA9IHRoaXMuYWRkLmNvbnRhaW5lcih4LCB5KTtcbiAgICBjb25zdCBnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBnLmZpbGxTdHlsZShmaWxsQ29sb3IsIGVuYWJsZWQgPyAxIDogMC43Mik7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoLWJ3IC8gMiwgLWJoIC8gMiwgYncsIGJoLCAxMSk7XG4gICAgZy5saW5lU3R5bGUoMiwgZW5hYmxlZCA/IDB4ZmZmMWM5IDogMHg3YTY1NTUsIGVuYWJsZWQgPyAwLjk1IDogMC41NSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtYncgLyAyLCAtYmggLyAyLCBidywgYmgsIDExKTtcblxuICAgIGNvbnN0IHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgbGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBiaCA8IDQ4ID8gJzE1cHgnIDogJzE4cHgnLFxuICAgICAgICBjb2xvcjogdGV4dENvbG9yLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjLmFkZChbZywgdF0pO1xuICAgIGMuc2V0U2l6ZShidywgYmgpO1xuICAgIGlmIChlbmFibGVkKSB7XG4gICAgICBjLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGMub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gYy5zZXRTY2FsZSgxLjAzKSk7XG4gICAgICBjLm9uKCdwb2ludGVyb3V0JywgKCkgPT4gYy5zZXRTY2FsZSgxKSk7XG4gICAgICBjLm9uKCdwb2ludGVyZG93bicsIG9uQ2xpY2spO1xuICAgIH1cbiAgICBwYXJlbnQuYWRkKGMpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVUYWdWaXN1YWwoXG4gICAgcGFyZW50OiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyLFxuICAgIGFkaklkeDogbnVtYmVyLFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdHc6IG51bWJlcixcbiAgICB0aDogbnVtYmVyLFxuICAgIGxvY2F0aW9uOiAndHJheScgfCAncmFpbCcsXG4gICAgcmFpbFNsb3Q6IG51bWJlcixcbiAgICBpc1NlbGVjdGVkOiBib29sZWFuLFxuICAgIGlzV3Jvbmc6IGJvb2xlYW4sXG4gICk6IFRhZ1Zpc3VhbCB7XG4gICAgY29uc3QgaXRlbSA9IHRoaXMucHV6emxlLmFkamVjdGl2ZXNbYWRqSWR4XTtcbiAgICBjb25zdCBtZXRhID0gQ0FURUdPUllfTUVUQVtpdGVtLmNhdGVnb3J5XTtcbiAgICBjb25zdCBjb21wYWN0ID0gdGhpcy5jdXJyZW50TGF5b3V0LmNvbXBhY3Q7XG5cbiAgICBjb25zdCBjID0gdGhpcy5hZGQuY29udGFpbmVyKHgsIHkpO1xuICAgIGNvbnN0IGcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgLy8gU3VidGxlIGRyb3Agc2hhZG93XG4gICAgZy5maWxsU3R5bGUoMHgxMjA4MDYsIDAuMzUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC10dyAvIDIgKyAyLCAtdGggLyAyICsgMywgdHcsIHRoLCA5KTtcblxuICAgIC8vIENyZWFtIHN0aXRjaGVkIHdhcmRyb2JlIGxpbmVuIHRhZyBib2R5XG4gICAgZy5maWxsU3R5bGUoMHhmYmYyZGQsIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC10dyAvIDIsIC10aCAvIDIsIHR3LCB0aCwgOSk7XG5cbiAgICAvLyBJbm5lciBzdGl0Y2ggbGluZVxuICAgIGcubGluZVN0eWxlKDEsIDB4Y2FiMDg3LCAwLjg1KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC10dyAvIDIgKyA0LCAtdGggLyAyICsgNCwgdHcgLSA4LCB0aCAtIDgsIDYpO1xuXG4gICAgLy8gT3V0ZXIgYm9yZGVyIChoaWdobGlnaHRzIGdvbGQgd2hlbiBzZWxlY3RlZCwgY29yYWwgd2hlbiBvdXQgb2Ygb3JkZXIpXG4gICAgY29uc3QgYm9yZGVyQ29sID0gaXNXcm9uZyA/IDB4ZTg0ODNjIDogaXNTZWxlY3RlZCA/IDB4ZjVjNTQyIDogdGhpcy5jb3N0dW1lU29sdmVkID8gbWV0YS5jb2xvck51bSA6IDB4NmU0NzJiO1xuICAgIGcubGluZVN0eWxlKGlzU2VsZWN0ZWQgfHwgaXNXcm9uZyB8fCB0aGlzLmNvc3R1bWVTb2x2ZWQgPyAyLjUgOiAxLjUsIGJvcmRlckNvbCwgMSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtdHcgLyAyLCAtdGggLyAyLCB0dywgdGgsIDkpO1xuXG4gICAgLy8gTGl0dGxlIGJyYXNzIGdyb21tZXQgaG9sZSBhdCB0b3AgY2VudGVyXG4gICAgZy5maWxsU3R5bGUoMHg1MjMxMWYsIDEpO1xuICAgIGcuZmlsbENpcmNsZSgwLCAtdGggLyAyICsgNywgMyk7XG4gICAgZy5saW5lU3R5bGUoMS4yLCAweGQ5YTg0ZSwgMSk7XG4gICAgZy5zdHJva2VDaXJjbGUoMCwgLXRoIC8gMiArIDcsIDMpO1xuXG4gICAgYy5hZGQoZyk7XG5cbiAgICAvLyBTaG93IGNvbG9yLWNvZGVkIGNhdGVnb3J5IHJpYmJvbiBpZiByZXZlYWxlZCAob24gd3JvbmcgY2hlY2sgb3Igc29sdmVkKVxuICAgIGNvbnN0IHNob3dDYXRCYWRnZSA9ICh0aGlzLnJldmVhbENhdGVnb3JpZXMgfHwgdGhpcy5jb3N0dW1lU29sdmVkKSAmJiBsb2NhdGlvbiA9PT0gJ3JhaWwnO1xuICAgIGNvbnN0IHdvcmRZID0gc2hvd0NhdEJhZGdlID8gLTUgOiAyO1xuICAgIGNvbnN0IGZvbnRTaXplID0gTWF0aC5tYXgoMTIsIE1hdGgubWluKGNvbXBhY3QgPyAxNCA6IDE3LCBNYXRoLmZsb29yKCh0dyAtIDEwKSAvIE1hdGgubWF4KDUsIGl0ZW0ud29yZC5sZW5ndGggKiAwLjYyKSkpKTtcblxuICAgIGNvbnN0IHdvcmRUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgd29yZFksIGl0ZW0ud29yZCwge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogYCR7Zm9udFNpemV9cHhgLFxuICAgICAgICBjb2xvcjogJyMyYjE1MGMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjLmFkZCh3b3JkVHh0KTtcblxuICAgIGlmIChzaG93Q2F0QmFkZ2UpIHtcbiAgICAgIGNvbnN0IHBpbGxIID0gY29tcGFjdCA/IDEzIDogMTU7XG4gICAgICBjb25zdCBwaWxsVyA9IE1hdGgubWluKHR3IC0gMTAsIDc0KTtcbiAgICAgIGNvbnN0IHBpbGxZID0gdGggLyAyIC0gcGlsbEggLyAyIC0gNDtcbiAgICAgIGNvbnN0IHBnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIHBnLmZpbGxTdHlsZShtZXRhLmNvbG9yTnVtLCAxKTtcbiAgICAgIHBnLmZpbGxSb3VuZGVkUmVjdCgtcGlsbFcgLyAyLCBwaWxsWSAtIHBpbGxIIC8gMiwgcGlsbFcsIHBpbGxILCA1KTtcbiAgICAgIGMuYWRkKHBnKTtcbiAgICAgIGMuYWRkKFxuICAgICAgICB0aGlzLmFkZFxuICAgICAgICAgIC50ZXh0KDAsIHBpbGxZLCBtZXRhLnNob3J0TGFiZWwsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICc5cHgnIDogJzEwcHgnLFxuICAgICAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41KSxcbiAgICAgICk7XG4gICAgfVxuXG4gICAgYy5zZXRTaXplKHR3LCB0aCk7XG4gICAgaWYgKCF0aGlzLmNvc3R1bWVTb2x2ZWQpIHtcbiAgICAgIGMuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgYy5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2hvd1J1bGVzTW9kYWwgfHwgdGhpcy5jb3N0dW1lU29sdmVkKSByZXR1cm47XG4gICAgICAgIHdhcmRyb2JlQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5kcmFnZ2luZ1RhZyA9IHR2O1xuICAgICAgICB0aGlzLmRyYWdTdGFydFggPSBwb2ludGVyLng7XG4gICAgICAgIHRoaXMuZHJhZ1N0YXJ0WSA9IHBvaW50ZXIueTtcbiAgICAgICAgdGhpcy5pc0RyYWdnaW5nTW92ZWQgPSBmYWxzZTtcbiAgICAgICAgLy8gUmVwYXJlbnQgdG8gcm9vdCBzbyBkcmFnZ2luZyBpc24ndCBvZmZzZXQgaWYgcmFpbCBzaGFrZXNcbiAgICAgICAgaWYgKGMucGFyZW50Q29udGFpbmVyICYmIGMucGFyZW50Q29udGFpbmVyICE9PSB0aGlzLnJvb3RDb250YWluZXIgJiYgdGhpcy5yb290Q29udGFpbmVyKSB7XG4gICAgICAgICAgdGhpcy5yb290Q29udGFpbmVyLmFkZChjKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgcGFyZW50LmFkZChjKTtcbiAgICBjb25zdCB0djogVGFnVmlzdWFsID0ge1xuICAgICAgYWRqSW5kZXg6IGFkaklkeCxcbiAgICAgIGl0ZW0sXG4gICAgICBjb250YWluZXI6IGMsXG4gICAgICBob21lWDogeCxcbiAgICAgIGhvbWVZOiB5LFxuICAgICAgbG9jYXRpb24sXG4gICAgICByYWlsU2xvdCxcbiAgICB9O1xuICAgIHJldHVybiB0djtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlVGFnQ2xpY2sodGFnOiBUYWdWaXN1YWwpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5jb3N0dW1lU29sdmVkKSByZXR1cm47XG4gICAgdGhpcy53cm9uZ1Nsb3RzLmNsZWFyKCk7XG5cbiAgICBpZiAodGFnLmxvY2F0aW9uID09PSAndHJheScpIHtcbiAgICAgIC8vIFBsYWNlIGludG8gc2VsZWN0ZWQgc2xvdCBpZiBhbnksIG90aGVyd2lzZSBmaXJzdCBlbXB0eSBzbG90XG4gICAgICBsZXQgdGFyZ2V0U2xvdCA9IHRoaXMuc2VsZWN0ZWRSYWlsU2xvdDtcbiAgICAgIGlmICh0YXJnZXRTbG90ID09PSBudWxsIHx8IHRoaXMucmFpbFNsb3RzW3RhcmdldFNsb3RdICE9PSBudWxsKSB7XG4gICAgICAgIHRhcmdldFNsb3QgPSB0aGlzLnJhaWxTbG90cy5maW5kSW5kZXgoKHMpID0+IHMgPT09IG51bGwpO1xuICAgICAgfVxuICAgICAgaWYgKHRhcmdldFNsb3QgIT09IC0xKSB7XG4gICAgICAgIHRoaXMucGxhY2VGcm9tVHJheVRvU2xvdCh0YWcuYWRqSW5kZXgsIHRhcmdldFNsb3QpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBUYWcgaXMgY3VycmVudGx5IG9uIHRoZSByYWlsXG4gICAgICBjb25zdCBzbG90SWR4ID0gdGFnLnJhaWxTbG90O1xuICAgICAgaWYgKHRoaXMuc2VsZWN0ZWRSYWlsU2xvdCA9PT0gbnVsbCkge1xuICAgICAgICB0aGlzLnNlbGVjdGVkUmFpbFNsb3QgPSBzbG90SWR4O1xuICAgICAgICB3YXJkcm9iZUF1ZGlvLnBsYXkoJ3RhZ19waWNrdXAnLCB7IHJhdGU6IDEuMDUgfSk7XG4gICAgICAgIHRoaXMucmVidWlsZFVJKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2VsZWN0ZWRSYWlsU2xvdCA9PT0gc2xvdElkeCkge1xuICAgICAgICAvLyBTZWNvbmQgY2xpY2sgb24gc2FtZSByYWlsIHRhZyBzZW5kcyBpdCBiYWNrIHRvIHRoZSB0cmF5XG4gICAgICAgIHRoaXMucmV0dXJuU2xvdFRvVHJheShzbG90SWR4KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFN3YXAgdGhlIHR3byByYWlsIHNsb3RzIVxuICAgICAgICB0aGlzLnN3YXBSYWlsU2xvdHModGhpcy5zZWxlY3RlZFJhaWxTbG90LCBzbG90SWR4KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVRhZ0Ryb3AodGFnOiBUYWdWaXN1YWwsIGRyb3BYOiBudW1iZXIsIGRyb3BZOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5jb3N0dW1lU29sdmVkKSByZXR1cm47XG4gICAgdGhpcy53cm9uZ1Nsb3RzLmNsZWFyKCk7XG5cbiAgICAvLyBGaW5kIGNsb3Nlc3QgcmFpbCBzbG90IHdpdGhpbiBnZW5lcm91cyBzbmFwIHRvbGVyYW5jZVxuICAgIGxldCBiZXN0U2xvdCA9IC0xO1xuICAgIGxldCBiZXN0RGlzdCA9IEluZmluaXR5O1xuICAgIGZvciAoY29uc3QgcmVjdCBvZiB0aGlzLnNsb3RSZWN0cykge1xuICAgICAgY29uc3QgZHggPSBNYXRoLmFicyhkcm9wWCAtIHJlY3QueCk7XG4gICAgICBjb25zdCBkeSA9IE1hdGguYWJzKGRyb3BZIC0gcmVjdC55KTtcbiAgICAgIGlmIChkeCA8PSByZWN0LncgKiAwLjY4ICYmIGR5IDw9IHJlY3QuaCAqIDAuODUpIHtcbiAgICAgICAgY29uc3QgZCA9IE1hdGguaHlwb3QoZHJvcFggLSByZWN0LngsIGRyb3BZIC0gcmVjdC55KTtcbiAgICAgICAgaWYgKGQgPCBiZXN0RGlzdCkge1xuICAgICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgICBiZXN0U2xvdCA9IHJlY3QuaW5kZXg7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoYmVzdFNsb3QgIT09IC0xKSB7XG4gICAgICBpZiAodGFnLmxvY2F0aW9uID09PSAndHJheScpIHtcbiAgICAgICAgdGhpcy5wbGFjZUZyb21UcmF5VG9TbG90KHRhZy5hZGpJbmRleCwgYmVzdFNsb3QpO1xuICAgICAgfSBlbHNlIGlmICh0YWcucmFpbFNsb3QgIT09IGJlc3RTbG90KSB7XG4gICAgICAgIHRoaXMuc3dhcFJhaWxTbG90cyh0YWcucmFpbFNsb3QsIGJlc3RTbG90KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMucmVidWlsZFVJKCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gRHJvcHBlZCBvdXRzaWRlIHJhaWw6IGlmIGl0IGNhbWUgZnJvbSB0aGUgcmFpbCBhbmQgZHJvcHBlZCBsb3dlciAodG93YXJkIHRyYXkpLCByZXR1cm4gdG8gdHJheVxuICAgIGlmICh0YWcubG9jYXRpb24gPT09ICdyYWlsJyAmJiBkcm9wWSA+IHRoaXMuY3VycmVudExheW91dC5yYWlsWSArIHRoaXMuY3VycmVudExheW91dC5yYWlsSCAqIDAuMzUpIHtcbiAgICAgIHRoaXMucmV0dXJuU2xvdFRvVHJheSh0YWcucmFpbFNsb3QpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIE90aGVyd2lzZSBzbmFwIGJhY2sgY2xlYW5seVxuICAgIHRoaXMucmVidWlsZFVJKCk7XG4gIH1cblxuICBwcml2YXRlIHBsYWNlRnJvbVRyYXlUb1Nsb3QoYWRqSWR4OiBudW1iZXIsIHNsb3RJZHg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGRpc3BsYWNlZCA9IHRoaXMucmFpbFNsb3RzW3Nsb3RJZHhdO1xuICAgIHRoaXMudHJheU9yZGVyID0gdGhpcy50cmF5T3JkZXIuZmlsdGVyKChpKSA9PiBpICE9PSBhZGpJZHgpO1xuICAgIGlmIChkaXNwbGFjZWQgIT09IG51bGwpIHtcbiAgICAgIHRoaXMudHJheU9yZGVyLnB1c2goZGlzcGxhY2VkKTtcbiAgICB9XG4gICAgdGhpcy5yYWlsU2xvdHNbc2xvdElkeF0gPSBhZGpJZHg7XG4gICAgdGhpcy5zZWxlY3RlZFJhaWxTbG90ID0gbnVsbDtcbiAgICB3YXJkcm9iZUF1ZGlvLnBsYXkoJ3RhZ19jbGljaycsIHsgcmF0ZTogMC45NiArIHNsb3RJZHggKiAwLjA0IH0pO1xuICAgIHRoaXMuc3luY0V4dGVybmFsU3RhdGUoKTtcbiAgICB0aGlzLnJlYnVpbGRVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzd2FwUmFpbFNsb3RzKGE6IG51bWJlciwgYjogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdG1wID0gdGhpcy5yYWlsU2xvdHNbYV07XG4gICAgdGhpcy5yYWlsU2xvdHNbYV0gPSB0aGlzLnJhaWxTbG90c1tiXTtcbiAgICB0aGlzLnJhaWxTbG90c1tiXSA9IHRtcDtcbiAgICB0aGlzLnNlbGVjdGVkUmFpbFNsb3QgPSBudWxsO1xuICAgIHdhcmRyb2JlQXVkaW8ucGxheSgndGFnX2NsaWNrJywgeyByYXRlOiAxLjA4IH0pO1xuICAgIHRoaXMuc3luY0V4dGVybmFsU3RhdGUoKTtcbiAgICB0aGlzLnJlYnVpbGRVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXR1cm5TbG90VG9UcmF5KHNsb3RJZHg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGFkaklkeCA9IHRoaXMucmFpbFNsb3RzW3Nsb3RJZHhdO1xuICAgIGlmIChhZGpJZHggPT09IG51bGwpIHJldHVybjtcbiAgICB0aGlzLnJhaWxTbG90c1tzbG90SWR4XSA9IG51bGw7XG4gICAgdGhpcy50cmF5T3JkZXIucHVzaChhZGpJZHgpO1xuICAgIHRoaXMuc2VsZWN0ZWRSYWlsU2xvdCA9IG51bGw7XG4gICAgd2FyZHJvYmVBdWRpby5wbGF5KCd0YWdfcGlja3VwJywgeyByYXRlOiAwLjkyIH0pO1xuICAgIHRoaXMuc3luY0V4dGVybmFsU3RhdGUoKTtcbiAgICB0aGlzLnJlYnVpbGRVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhclJhaWwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuY29zdHVtZVNvbHZlZCkgcmV0dXJuO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5yYWlsU2xvdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHZhbCA9IHRoaXMucmFpbFNsb3RzW2ldO1xuICAgICAgaWYgKHZhbCAhPT0gbnVsbCkge1xuICAgICAgICB0aGlzLnRyYXlPcmRlci5wdXNoKHZhbCk7XG4gICAgICAgIHRoaXMucmFpbFNsb3RzW2ldID0gbnVsbDtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5zZWxlY3RlZFJhaWxTbG90ID0gbnVsbDtcbiAgICB0aGlzLndyb25nU2xvdHMuY2xlYXIoKTtcbiAgICB3YXJkcm9iZUF1ZGlvLnBsYXkoJ3RhZ19waWNrdXAnLCB7IHJhdGU6IDAuODUgfSk7XG4gICAgdGhpcy5zeW5jRXh0ZXJuYWxTdGF0ZSgpO1xuICAgIHRoaXMucmVidWlsZFVJKCk7XG4gIH1cblxuICBwcml2YXRlIGlzUmFpbEZ1bGwoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMucmFpbFNsb3RzLmV2ZXJ5KChzKSA9PiBzICE9PSBudWxsKTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tPcmRlcigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5jb3N0dW1lU29sdmVkIHx8ICF0aGlzLmlzUmFpbEZ1bGwoKSkgcmV0dXJuO1xuICAgIHRoaXMuYXR0ZW1wdHNUaGlzQ29zdHVtZSsrO1xuXG4gICAgLy8gQ2Fub25pY2FsIG9yZGVyIGlzIHN0cmljdGx5IGluY3JlYXNpbmcgYWRqSW5kZXggKHNpbmNlIHB1enpsZS5hZGplY3RpdmVzIGlzIHN0b3JlZCBpbiBSb3lhbCBPcmRlcilcbiAgICBjb25zdCB3cm9uZyA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5yYWlsU2xvdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmICh0aGlzLnJhaWxTbG90c1tpXSAhPT0gaSkge1xuICAgICAgICB3cm9uZy5hZGQoaSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHdyb25nLnNpemUgPT09IDApIHtcbiAgICAgIHRoaXMub25Db3N0dW1lU29sdmVkKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMud3JvbmdTbG90cyA9IHdyb25nO1xuICAgICAgdGhpcy5yZXZlYWxDYXRlZ29yaWVzID0gdHJ1ZTtcbiAgICAgIGNvbnN0IG5lZWRlZFNlcSA9IHRoaXMucHV6emxlLmFkamVjdGl2ZXNcbiAgICAgICAgLm1hcCgoYSkgPT4gQ0FURUdPUllfTUVUQVthLmNhdGVnb3J5XS5sYWJlbClcbiAgICAgICAgLmpvaW4oJyBcdTIxOTIgJyk7XG4gICAgICB0aGlzLmZlZWRiYWNrVG9uZSA9ICd3YXJuJztcbiAgICAgIHRoaXMuZmVlZGJhY2tNZXNzYWdlID0gYFRoZSBoYW5nZXIgcmFpbCByYXR0bGVkISBUcnkgdGhpcyBSb3lhbCBPcmRlcjogJHtuZWVkZWRTZXF9YDtcbiAgICAgIHdhcmRyb2JlQXVkaW8ucGxheSgncmFpbF9yYXR0bGUnLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgICAgIHRoaXMuc3luY0V4dGVybmFsU3RhdGUoKTtcbiAgICAgIHRoaXMucmVidWlsZFVJKCk7XG5cbiAgICAgIC8vIEdlbnRsZSByYWlsIHJhdHRsZSBzaGFrZSBhbmltYXRpb25cbiAgICAgIGlmICh0aGlzLnJhaWxDb250YWluZXIpIHtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiB0aGlzLnJhaWxDb250YWluZXIsXG4gICAgICAgICAgeDogeyBmcm9tOiAtNywgdG86IDcgfSxcbiAgICAgICAgICBkdXJhdGlvbjogNTUsXG4gICAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgICByZXBlYXQ6IDMsXG4gICAgICAgICAgZWFzZTogJ1NpbmUuZWFzZUluT3V0JyxcbiAgICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgICAgICBpZiAodGhpcy5yYWlsQ29udGFpbmVyKSB0aGlzLnJhaWxDb250YWluZXIueCA9IDA7XG4gICAgICAgICAgfSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvbkNvc3R1bWVTb2x2ZWQoKTogdm9pZCB7XG4gICAgdGhpcy5jb3N0dW1lU29sdmVkID0gdHJ1ZTtcbiAgICB0aGlzLnJldmVhbENhdGVnb3JpZXMgPSB0cnVlO1xuICAgIHRoaXMud3JvbmdTbG90cy5jbGVhcigpO1xuICAgIHRoaXMuc2VsZWN0ZWRSYWlsU2xvdCA9IG51bGw7XG5cbiAgICBjb25zdCBmaXJzdFRyeSA9IHRoaXMuYXR0ZW1wdHNUaGlzQ29zdHVtZSA9PT0gMTtcbiAgICBjb25zdCBiYXNlUHRzID0gMTAwICsgdGhpcy5wdXp6bGUuYWRqZWN0aXZlcy5sZW5ndGggKiAyMDtcbiAgICBjb25zdCBmaXJzdFRyeUJvbnVzID0gZmlyc3RUcnkgPyA2MCA6IDA7XG4gICAgY29uc3QgaGludFBlbmFsdHkgPSBNYXRoLm1pbig0MCwgdGhpcy5oaW50c1RoaXNDb3N0dW1lICogMTUpO1xuICAgIGNvbnN0IGVhcm5lZCA9IE1hdGgubWF4KDYwLCBiYXNlUHRzICsgZmlyc3RUcnlCb251cyAtIGhpbnRQZW5hbHR5KTtcbiAgICB0aGlzLnRvdGFsU2NvcmUgKz0gZWFybmVkO1xuXG4gICAgdGhpcy5yZWNvcmRzLnB1c2goe1xuICAgICAgcHV6emxlOiB0aGlzLnB1enpsZSxcbiAgICAgIHBocmFzZTogYnVpbGRDb3JyZWN0UGhyYXNlKHRoaXMucHV6emxlKSxcbiAgICAgIGZpcnN0VHJ5LFxuICAgICAgYXR0ZW1wdHM6IHRoaXMuYXR0ZW1wdHNUaGlzQ29zdHVtZSxcbiAgICAgIGhpbnRzVXNlZDogdGhpcy5oaW50c1RoaXNDb3N0dW1lLFxuICAgICAgcG9pbnRzRWFybmVkOiBlYXJuZWQsXG4gICAgfSk7XG5cbiAgICB0aGlzLmZlZWRiYWNrVG9uZSA9ICdzdWNjZXNzJztcbiAgICB0aGlzLmZlZWRiYWNrTWVzc2FnZSA9IGAke3RoaXMucHV6emxlLmFwcGxhdXNlTGluZX0gKCske2Vhcm5lZH0gcHRzJHtmaXJzdFRyeSA/ICcgXHUyMDIyIEZpcnN0LVRyeSBCb251cyEnIDogJyd9KWA7XG5cbiAgICB3YXJkcm9iZUF1ZGlvLnBsYXkoJ2N1cnRhaW5fc3dvb3NoJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMTgwLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY2VuZS5pc0FjdGl2ZSgnV2FyZHJvYmVTY2VuZScpKSB7XG4gICAgICAgIHdhcmRyb2JlQXVkaW8ucGxheSgnYXBwbGF1c2UnLCB7IHZvbHVtZTogMC44IH0pO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5zeW5jRXh0ZXJuYWxTdGF0ZSgpO1xuICAgIHRoaXMucmVidWlsZFVJKCk7XG5cbiAgICAvLyBQb3AtaW4gYW5pbWF0aW9uIG9uIGRyZXNzZWQgZ2FybWVudCArIGdvbGRlbiBhcHBsYXVzZSBjb25mZXR0aSBzdGFyc1xuICAgIGlmICh0aGlzLmdhcm1lbnRTcHJpdGUpIHtcbiAgICAgIGNvbnN0IHRhcmdldFNjYWxlID0gdGhpcy5nYXJtZW50U3ByaXRlLnNjYWxlO1xuICAgICAgdGhpcy5nYXJtZW50U3ByaXRlLnNldFNjYWxlKHRhcmdldFNjYWxlICogMC43Mik7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0aGlzLmdhcm1lbnRTcHJpdGUsXG4gICAgICAgIHNjYWxlOiB0YXJnZXRTY2FsZSxcbiAgICAgICAgZHVyYXRpb246IDQyMCxcbiAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICB9KTtcbiAgICB9XG4gICAgdGhpcy5zcGF3blN0YWdlQ29uZmV0dGkoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TdGFnZUNvbmZldHRpKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgc3RhZ2VYLCBzdGFnZVksIHN0YWdlVywgc3RhZ2VIIH0gPSB0aGlzLmN1cnJlbnRMYXlvdXQ7XG4gICAgY29uc3QgY29sb3JzID0gWzB4ZmZkZjczLCAweGYyOGI4MiwgMHg4ZmQ0NmEsIDB4N2NiOWYyLCAweGZmZjNkNF07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyMDsgaSsrKSB7XG4gICAgICBjb25zdCBzeCA9IHN0YWdlWCArIHN0YWdlVyAqICgwLjIgKyBNYXRoLnJhbmRvbSgpICogMC42KTtcbiAgICAgIGNvbnN0IHN5ID0gc3RhZ2VZICsgMTQgKyBNYXRoLnJhbmRvbSgpICogMjQ7XG4gICAgICBjb25zdCBzdGFyID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoc3gsIHN5LCBpICUgMiA9PT0gMCA/ICdcdTI2MDUnIDogJ1x1MjcyNicsIHtcbiAgICAgICAgICBmb250U2l6ZTogYCR7MTIgKyBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAxMCl9cHhgLFxuICAgICAgICAgIGNvbG9yOiBgIyR7Y29sb3JzW2kgJSBjb2xvcnMubGVuZ3RoXS50b1N0cmluZygxNikucGFkU3RhcnQoNiwgJzAnKX1gLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgLnNldERlcHRoKDMwMCk7XG5cbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHN0YXIsXG4gICAgICAgIHk6IHN5ICsgc3RhZ2VIICogKDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC4zNSksXG4gICAgICAgIHg6IHN4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNzAsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBhbmdsZTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjQwLFxuICAgICAgICBkdXJhdGlvbjogOTUwICsgTWF0aC5yYW5kb20oKSAqIDU1MCxcbiAgICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBzdGFyLmRlc3Ryb3koKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckhpbnRNaXJyb3IoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuY29zdHVtZVNvbHZlZCkgcmV0dXJuO1xuICAgIHRoaXMuaGludHNUaGlzQ29zdHVtZSsrO1xuICAgIHRoaXMudG90YWxIaW50c1VzZWQrKztcbiAgICB3YXJkcm9iZUF1ZGlvLnBsYXkoJ21pcnJvcl9jaGltZScsIHsgdm9sdW1lOiAwLjg1IH0pO1xuXG4gICAgLy8gU21hcnQgY29udGV4dC1hd2FyZSB3aGlzcGVyIHJ1bGUhXG4gICAgbGV0IHdoaXNwZXIgPVxuICAgICAgJ01pcnJvciB3aGlzcGVyczogRm9sbG93IFJveWFsIE9yZGVyIFx1MjAxNCBPcGluaW9uLCBTaXplLCBBZ2UsIFNoYXBlLCBDb2xvciwgT3JpZ2luLCBhbmQgTWF0ZXJpYWwgYWx3YXlzIGh1Z3MgdGhlIG5vdW4hJztcblxuICAgIC8vIENoZWNrIGlmIHRoZXJlJ3MgYW4gb3V0LW9mLW9yZGVyIHBsYWNlZCBwYWlyIG9uIHRoZSByYWlsXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnJhaWxTbG90cy5sZW5ndGggLSAxOyBpKyspIHtcbiAgICAgIGNvbnN0IGFJZHggPSB0aGlzLnJhaWxTbG90c1tpXTtcbiAgICAgIGNvbnN0IGJJZHggPSB0aGlzLnJhaWxTbG90c1tpICsgMV07XG4gICAgICBpZiAoYUlkeCAhPT0gbnVsbCAmJiBiSWR4ICE9PSBudWxsICYmIGFJZHggPiBiSWR4KSB7XG4gICAgICAgIGNvbnN0IGFJdGVtID0gdGhpcy5wdXp6bGUuYWRqZWN0aXZlc1thSWR4XTtcbiAgICAgICAgY29uc3QgYkl0ZW0gPSB0aGlzLnB1enpsZS5hZGplY3RpdmVzW2JJZHhdO1xuICAgICAgICBjb25zdCBhQ2F0ID0gQ0FURUdPUllfTUVUQVthSXRlbS5jYXRlZ29yeV0ubGFiZWw7XG4gICAgICAgIGNvbnN0IGJDYXQgPSBDQVRFR09SWV9NRVRBW2JJdGVtLmNhdGVnb3J5XS5sYWJlbDtcbiAgICAgICAgd2hpc3BlciA9IGBNaXJyb3Igd2hpc3BlcnM6ICR7YkNhdH0gKFx1MjAxQyR7Ykl0ZW0ud29yZH1cdTIwMUQpIGJlbG9uZ3MgQkVGT1JFICR7YUNhdH0gKFx1MjAxQyR7YUl0ZW0ud29yZH1cdTIwMUQpIWA7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIElmIG5vIGFkamFjZW50IGludmVyc2lvbiBmb3VuZCwgaGludCB0aGUgZmlyc3QgZW1wdHkgb3IgbWlzbWF0Y2hlZCBzbG90XG4gICAgaWYgKHdoaXNwZXIuc3RhcnRzV2l0aCgnTWlycm9yIHdoaXNwZXJzOiBGb2xsb3cnKSkge1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnJhaWxTbG90cy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAodGhpcy5yYWlsU2xvdHNbaV0gIT09IGkpIHtcbiAgICAgICAgICBjb25zdCBleHBlY3RlZCA9IHRoaXMucHV6emxlLmFkamVjdGl2ZXNbaV07XG4gICAgICAgICAgY29uc3QgbWV0YSA9IENBVEVHT1JZX01FVEFbZXhwZWN0ZWQuY2F0ZWdvcnldO1xuICAgICAgICAgIHdoaXNwZXIgPSBgTWlycm9yIHdoaXNwZXJzOiBTbG90ICR7aSArIDF9IHdhbnRzICR7bWV0YS5sYWJlbH0gKFx1MjAxQyR7ZXhwZWN0ZWQud29yZH1cdTIwMUQpIFx1MjAxNCAke21ldGEudGlwfWA7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmZlZWRiYWNrVG9uZSA9ICdoaW50JztcbiAgICB0aGlzLmZlZWRiYWNrTWVzc2FnZSA9IHdoaXNwZXI7XG4gICAgdGhpcy5zeW5jRXh0ZXJuYWxTdGF0ZSgpO1xuICAgIHRoaXMucmVidWlsZFVJKCk7XG5cbiAgICBpZiAodGhpcy5taXJyb3JTcHJpdGUpIHtcbiAgICAgIGNvbnN0IGJhc2VTY2FsZSA9IHRoaXMubWlycm9yU3ByaXRlLnNjYWxlO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdGhpcy5taXJyb3JTcHJpdGUsXG4gICAgICAgIHNjYWxlOiBiYXNlU2NhbGUgKiAxLjEsXG4gICAgICAgIGR1cmF0aW9uOiAxODAsXG4gICAgICAgIHlveW86IHRydWUsXG4gICAgICAgIGVhc2U6ICdTaW5lLmVhc2VJbk91dCcsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VDb3N0dW1lKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmNvc3R1bWVJbmRleCArIDEgPCB0aGlzLnNob3cuY29zdHVtZXMubGVuZ3RoKSB7XG4gICAgICB3YXJkcm9iZUF1ZGlvLnBsYXkoJ3RhZ19jbGljaycsIHsgcmF0ZTogMS4xMiB9KTtcbiAgICAgIHRoaXMubG9hZENvc3R1bWUodGhpcy5jb3N0dW1lSW5kZXggKyAxKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gQ29tcHV0ZSBzdGFyIHJhdGluZyBmb3IgRGlyZWN0b3IncyBSZXZpZXdcbiAgICAgIGNvbnN0IGZpcnN0VHJ5Q291bnQgPSB0aGlzLnJlY29yZHMuZmlsdGVyKChyKSA9PiByLmZpcnN0VHJ5KS5sZW5ndGg7XG4gICAgICBsZXQgc3RhcnM6IDEgfCAyIHwgMyA9IDE7XG4gICAgICBpZiAoZmlyc3RUcnlDb3VudCA+PSA0ICYmIHRoaXMudG90YWxIaW50c1VzZWQgPD0gMikge1xuICAgICAgICBzdGFycyA9IDM7XG4gICAgICB9IGVsc2UgaWYgKGZpcnN0VHJ5Q291bnQgPj0gMiB8fCB0aGlzLnRvdGFsSGludHNVc2VkIDw9IDUpIHtcbiAgICAgICAgc3RhcnMgPSAyO1xuICAgICAgfVxuICAgICAgY29uc3QgcmVzdWx0OiBTaG93UnVuUmVzdWx0ID0ge1xuICAgICAgICBzaG93SW5kZXg6IHRoaXMuc2hvd0luZGV4LFxuICAgICAgICBzaG93VGl0bGU6IHRoaXMuc2hvdy50aXRsZSxcbiAgICAgICAgcmVjb3JkczogdGhpcy5yZWNvcmRzLFxuICAgICAgICB0b3RhbFNjb3JlOiB0aGlzLnRvdGFsU2NvcmUsXG4gICAgICAgIGZpcnN0VHJ5Q291bnQsXG4gICAgICAgIHRvdGFsSGludHNVc2VkOiB0aGlzLnRvdGFsSGludHNVc2VkLFxuICAgICAgICBzdGFycyxcbiAgICAgIH07XG4gICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdEaXJlY3RvclNjZW5lJywgcmVzdWx0KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkUnVsZXNNb2RhbCh3OiBudW1iZXIsIGg6IG51bWJlciwgY29tcGFjdDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IG1jID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDYwMCk7XG4gICAgdGhpcy5tb2RhbENvbnRhaW5lciA9IG1jO1xuXG4gICAgY29uc3QgYmFja2Ryb3AgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSh3IC8gMiwgaCAvIDIsIHcsIGgsIDB4MGUwNjA1LCAwLjcyKVxuICAgICAgLnNldEludGVyYWN0aXZlKCk7XG4gICAgYmFja2Ryb3Aub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zaG93UnVsZXNNb2RhbCA9IGZhbHNlO1xuICAgICAgdGhpcy5yZWJ1aWxkVUkoKTtcbiAgICB9KTtcbiAgICBtYy5hZGQoYmFja2Ryb3ApO1xuXG4gICAgY29uc3QgbXcgPSBNYXRoLm1pbih3IC0gMzYsIDU2MCk7XG4gICAgY29uc3QgbWggPSBNYXRoLm1pbihoIC0gMzIsIDQzMCk7XG4gICAgY29uc3QgY3ggPSB3IC8gMjtcbiAgICBjb25zdCBjeSA9IGggLyAyO1xuXG4gICAgY29uc3QgcGFuZWwgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHBhbmVsLmZpbGxTdHlsZSgweDJkMTgxNCwgMC45OCk7XG4gICAgcGFuZWwuZmlsbFJvdW5kZWRSZWN0KGN4IC0gbXcgLyAyLCBjeSAtIG1oIC8gMiwgbXcsIG1oLCAxNik7XG4gICAgcGFuZWwubGluZVN0eWxlKDMsIDB4ZGJhOTRiLCAxKTtcbiAgICBwYW5lbC5zdHJva2VSb3VuZGVkUmVjdChjeCAtIG13IC8gMiwgY3kgLSBtaCAvIDIsIG13LCBtaCwgMTYpO1xuICAgIG1jLmFkZChwYW5lbCk7XG5cbiAgICBtYy5hZGQoXG4gICAgICB0aGlzLmFkZFxuICAgICAgICAudGV4dChjeCwgY3kgLSBtaCAvIDIgKyAyOCwgJ1JveWFsIE9yZGVyIG9mIEFkamVjdGl2ZXMgR3VpZGUnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMjBweCcgOiAnMjRweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmNGQ2JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpLFxuICAgICk7XG5cbiAgICBjb25zdCBzdGFydFkgPSBjeSAtIG1oIC8gMiArIChjb21wYWN0ID8gNjQgOiA3NCk7XG4gICAgY29uc3Qgc3RlcFkgPSAobWggLSAoY29tcGFjdCA/IDExNiA6IDEzNikpIC8gNztcblxuICAgIENBVEVHT1JZX09SREVSLmZvckVhY2goKGNhdCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBtZXRhID0gQ0FURUdPUllfTUVUQVtjYXRdO1xuICAgICAgY29uc3QgcnkgPSBzdGFydFkgKyBpZHggKiBzdGVwWSArIHN0ZXBZIC8gMjtcbiAgICAgIGNvbnN0IGJhZGdlVyA9IGNvbXBhY3QgPyA4NiA6IDEwMjtcbiAgICAgIGNvbnN0IGJhZGdlWCA9IGN4IC0gbXcgLyAyICsgMjQgKyBiYWRnZVcgLyAyO1xuXG4gICAgICBjb25zdCBwZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBwZy5maWxsU3R5bGUobWV0YS5jb2xvck51bSwgMSk7XG4gICAgICBwZy5maWxsUm91bmRlZFJlY3QoYmFkZ2VYIC0gYmFkZ2VXIC8gMiwgcnkgLSAxMiwgYmFkZ2VXLCAyNCwgNik7XG4gICAgICBtYy5hZGQocGcpO1xuXG4gICAgICBtYy5hZGQoXG4gICAgICAgIHRoaXMuYWRkXG4gICAgICAgICAgLnRleHQoYmFkZ2VYLCByeSwgYCR7aWR4ICsgMX0uICR7bWV0YS5sYWJlbH1gLCB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcsXG4gICAgICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUpLFxuICAgICAgKTtcblxuICAgICAgbWMuYWRkKFxuICAgICAgICB0aGlzLmFkZFxuICAgICAgICAgIC50ZXh0KGJhZGdlWCArIGJhZGdlVyAvIDIgKyAxMiwgcnksIGAke21ldGEuZXhhbXBsZX0gXHUyMDE0ICR7bWV0YS50aXB9YCwge1xuICAgICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnLFxuICAgICAgICAgICAgY29sb3I6ICcjZjJkZmMwJyxcbiAgICAgICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiBtdyAtIGJhZGdlVyAtIDYwIH0sXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAsIDAuNSksXG4gICAgICApO1xuICAgIH0pO1xuXG4gICAgdGhpcy5tYWtlUHJpbWFyeUJ0bihtYywgY3gsIGN5ICsgbWggLyAyIC0gMjgsIDE1MCwgMzgsICdHb3QgSXQhJywgMHhkYmE1M2IsICcjMmIxMjA5JywgdHJ1ZSwgKCkgPT4ge1xuICAgICAgd2FyZHJvYmVBdWRpby5wbGF5KCd0YWdfY2xpY2snKTtcbiAgICAgIHRoaXMuc2hvd1J1bGVzTW9kYWwgPSBmYWxzZTtcbiAgICAgIHRoaXMucmVidWlsZFVJKCk7XG4gICAgfSk7XG4gIH1cblxuICAvKiogSGVscGVyIHVzZWQgYnkgd2luZG93LmdhbWUuc29sdmVDdXJyZW50Q29zdHVtZSgpIGZvciBkZXRlcm1pbmlzdGljIHRlc3RpbmcgKi9cbiAgcHVibGljIGRlYnVnU29sdmVDdXJyZW50KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmNvc3R1bWVTb2x2ZWQpIHJldHVybjtcbiAgICB0aGlzLnRyYXlPcmRlciA9IFtdO1xuICAgIHRoaXMucmFpbFNsb3RzID0gdGhpcy5wdXp6bGUuYWRqZWN0aXZlcy5tYXAoKF8sIGkpID0+IGkpO1xuICAgIHRoaXMuY2hlY2tPcmRlcigpO1xuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgU2hvd1J1blJlc3VsdCB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IFNIT1dTIH0gZnJvbSAnLi4vZGF0YS9jb3N0dW1lcyc7XG5pbXBvcnQgeyB3YXJkcm9iZUF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgZ2V0Q2FjaGVkU2F2ZSwgcmVjb3JkU2hvd0NvbXBsZXRpb24gfSBmcm9tICcuLi9zdG9yYWdlJztcbmltcG9ydCB7IHBhdGNoR2FtZVN0YXRlIH0gZnJvbSAnLi4vZ2FtZVN0YXRlJztcblxuZXhwb3J0IGNsYXNzIERpcmVjdG9yU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHJlc3VsdCE6IFNob3dSdW5SZXN1bHQ7XG4gIHByaXZhdGUgcm9vdENvbnRhaW5lcj86IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgb25SZXNpemVCb3VuZD86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdEaXJlY3RvclNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KGRhdGE/OiBQYXJ0aWFsPFNob3dSdW5SZXN1bHQ+KTogdm9pZCB7XG4gICAgY29uc3QgZmFsbGJhY2tTaG93ID0gU0hPV1NbMF07XG4gICAgdGhpcy5yZXN1bHQgPSB7XG4gICAgICBzaG93SW5kZXg6IHR5cGVvZiBkYXRhPy5zaG93SW5kZXggPT09ICdudW1iZXInID8gZGF0YS5zaG93SW5kZXggOiAwLFxuICAgICAgc2hvd1RpdGxlOiBkYXRhPy5zaG93VGl0bGUgPz8gZmFsbGJhY2tTaG93LnRpdGxlLFxuICAgICAgcmVjb3JkczogQXJyYXkuaXNBcnJheShkYXRhPy5yZWNvcmRzKSA/IGRhdGEucmVjb3JkcyA6IFtdLFxuICAgICAgdG90YWxTY29yZTogdHlwZW9mIGRhdGE/LnRvdGFsU2NvcmUgPT09ICdudW1iZXInID8gZGF0YS50b3RhbFNjb3JlIDogMCxcbiAgICAgIGZpcnN0VHJ5Q291bnQ6IHR5cGVvZiBkYXRhPy5maXJzdFRyeUNvdW50ID09PSAnbnVtYmVyJyA/IGRhdGEuZmlyc3RUcnlDb3VudCA6IDAsXG4gICAgICB0b3RhbEhpbnRzVXNlZDogdHlwZW9mIGRhdGE/LnRvdGFsSGludHNVc2VkID09PSAnbnVtYmVyJyA/IGRhdGEudG90YWxIaW50c1VzZWQgOiAwLFxuICAgICAgc3RhcnM6IGRhdGE/LnN0YXJzID09PSAxIHx8IGRhdGE/LnN0YXJzID09PSAyIHx8IGRhdGE/LnN0YXJzID09PSAzID8gZGF0YS5zdGFycyA6IDIsXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2hvdyA9IFNIT1dTW3RoaXMucmVzdWx0LnNob3dJbmRleF0gPz8gU0hPV1NbMF07XG4gICAgcmVjb3JkU2hvd0NvbXBsZXRpb24oc2hvdy5pZCwgdGhpcy5yZXN1bHQudG90YWxTY29yZSwgdGhpcy5yZXN1bHQuc3RhcnMpLmNhdGNoKCgpID0+IG51bGwpO1xuXG4gICAgcGF0Y2hHYW1lU3RhdGUoe1xuICAgICAgc2NyZWVuOiAnZ2FtZW92ZXInLFxuICAgICAgc2NvcmU6IHRoaXMucmVzdWx0LnRvdGFsU2NvcmUsXG4gICAgICBzdGFyczogdGhpcy5yZXN1bHQuc3RhcnMsXG4gICAgICBzaG93SW5kZXg6IHRoaXMucmVzdWx0LnNob3dJbmRleCxcbiAgICAgIGNvc3R1bWVJbmRleDogdGhpcy5yZXN1bHQucmVjb3Jkcy5sZW5ndGgsXG4gICAgICBjb3N0dW1lU29sdmVkOiB0cnVlLFxuICAgICAgaGludHNVc2VkOiB0aGlzLnJlc3VsdC50b3RhbEhpbnRzVXNlZCxcbiAgICAgIGZpcnN0VHJ5Q291bnQ6IHRoaXMucmVzdWx0LmZpcnN0VHJ5Q291bnQsXG4gICAgfSk7XG5cbiAgICB3YXJkcm9iZUF1ZGlvLnBsYXkoJ2RpcmVjdG9yX3N0YW1wJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMjYwLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY2VuZS5pc0FjdGl2ZSgnRGlyZWN0b3JTY2VuZScpICYmIHRoaXMucmVzdWx0LnN0YXJzID49IDIpIHtcbiAgICAgICAgd2FyZHJvYmVBdWRpby5wbGF5KCdhcHBsYXVzZScsIHsgdm9sdW1lOiAwLjY1IH0pO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5idWlsZExheW91dCgpO1xuXG4gICAgdGhpcy5vblJlc2l6ZUJvdW5kID0gKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLnNjZW5lLmlzQWN0aXZlKCdEaXJlY3RvclNjZW5lJykpIHJldHVybjtcbiAgICAgIHRoaXMuYnVpbGRMYXlvdXQoKTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLm9uUmVzaXplQm91bmQpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGdldERpcmVjdG9yUmV2aWV3KCk6IHsgZnJhbWU6IG51bWJlcjsgaGVhZGxpbmU6IHN0cmluZzsgcXVvdGU6IHN0cmluZyB9IHtcbiAgICBpZiAodGhpcy5yZXN1bHQuc3RhcnMgPT09IDMpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGZyYW1lOiAyLCAvLyBEZWxpZ2h0ZWQgY2xhcHBpbmdcbiAgICAgICAgaGVhZGxpbmU6ICdPUEVOSU5HLU5JR0hUIFRSSVVNUEghJyxcbiAgICAgICAgcXVvdGU6XG4gICAgICAgICAgJ1wiTWFnbmlmaWNlbnQhIEV2ZXJ5IHNpbmdsZSBjb3N0dW1lIHJhY2sgc2luZ3MgaW4gZmxhd2xlc3MgUm95YWwgT3JkZXIuIFRoZSBjcml0aWNzIHdpbGwgYWRvcmUgdXMhXCInLFxuICAgICAgfTtcbiAgICB9XG4gICAgaWYgKHRoaXMucmVzdWx0LnN0YXJzID09PSAyKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBmcmFtZTogMSwgLy8gV2FybSBhcHByb3Zpbmcgc21pbGVcbiAgICAgICAgaGVhZGxpbmU6ICdTUExFTkRJRCBEUkVTUyBSRUhFQVJTQUwhJyxcbiAgICAgICAgcXVvdGU6XG4gICAgICAgICAgJ1wiV2VsbCBzdHlsZWQsIG15IGRlYXIhIE9ubHkgYSBmZXcgdGlueSB0YWcgdGFuZ2xlcyBiYWNrc3RhZ2VcdTIwMTR5b3UgYXJlIG5lYXJseSByZWFkeSBmb3IgdGhlIGdyYW5kIHByZW1pZXJlIVwiJyxcbiAgICAgIH07XG4gICAgfVxuICAgIHJldHVybiB7XG4gICAgICBmcmFtZTogMCwgLy8gU2tlcHRpY2FsIG1vbm9jbGVcbiAgICAgIGhlYWRsaW5lOiAnQ1VSVEFJTiBDQUxMIFNBVkVEIScsXG4gICAgICBxdW90ZTpcbiAgICAgICAgJ1wiSG1tISBXZSBtYWRlIGl0IHRvIG9wZW5pbmcgbmlnaHQsIHRob3VnaCBhIGZldyBoYW5nZXJzIHJhdHRsZWQhIFJlbWVtYmVyOiBPcGluaW9uIGZpcnN0LCBNYXRlcmlhbCBsYXN0IVwiJyxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZExheW91dCgpOiB2b2lkIHtcbiAgICB0aGlzLnJvb3RDb250YWluZXI/LmRlc3Ryb3kodHJ1ZSk7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNTAwIHx8IHcgPCA3NjA7XG5cbiAgICBjb25zdCByb290ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMucm9vdENvbnRhaW5lciA9IHJvb3Q7XG5cbiAgICAvLyBCYWNrc3RhZ2UgYmFja2Ryb3BcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmltYWdlKHcgLyAyLCBoIC8gMiwgJ2JhY2tzdGFnZV9yb29tJyk7XG4gICAgYmcuc2V0U2NhbGUoTWF0aC5tYXgodyAvIGJnLndpZHRoLCBoIC8gYmcuaGVpZ2h0KSk7XG4gICAgcm9vdC5hZGQoYmcpO1xuICAgIHJvb3QuYWRkKHRoaXMuYWRkLnJlY3RhbmdsZSh3IC8gMiwgaCAvIDIsIHcsIGgsIDB4MTYwYTA4LCAwLjU4KSk7XG5cbiAgICAvLyBNYWluIHJldmlldyBib2FyZFxuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4odyAtIDMyLCA4NjApO1xuICAgIGNvbnN0IGNhcmRIID0gTWF0aC5taW4oaCAtIDI4LCA1OTApO1xuICAgIGNvbnN0IGN4ID0gdyAvIDI7XG4gICAgY29uc3QgY3kgPSBoIC8gMjtcblxuICAgIGNvbnN0IHBhbmVsID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwYW5lbC5maWxsU3R5bGUoMHgyYjE3MTMsIDAuOTYpO1xuICAgIHBhbmVsLmZpbGxSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiwgY3kgLSBjYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMTgpO1xuICAgIHBhbmVsLmxpbmVTdHlsZSgzLCAweGRiYTk0YiwgMSk7XG4gICAgcGFuZWwuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE4KTtcbiAgICByb290LmFkZChwYW5lbCk7XG5cbiAgICBjb25zdCByZXZpZXcgPSB0aGlzLmdldERpcmVjdG9yUmV2aWV3KCk7XG4gICAgY29uc3QgdG9wWSA9IGN5IC0gY2FyZEggLyAyO1xuXG4gICAgLy8gSGVhZGVyXG4gICAgY29uc3QgaGVhZGVyID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCB0b3BZICsgKGNvbXBhY3QgPyAyMiA6IDMwKSwgYFRIRUFURVIgRElSRUNUT1JcdTIwMTlTIFJFVklFVyBcdTIwMjIgJHt0aGlzLnJlc3VsdC5zaG93VGl0bGUudG9VcHBlckNhc2UoKX1gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNlOGM0NzQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICByb290LmFkZChoZWFkZXIpO1xuXG4gICAgLy8gRGlyZWN0b3IgcG9ydHJhaXQgKyBzcGVlY2ggcXVvdGUgcm93XG4gICAgY29uc3QgZGlyWSA9IHRvcFkgKyAoY29tcGFjdCA/IDg0IDogMTE0KTtcbiAgICBjb25zdCBwb3J0cmFpdFggPSBjeCAtIGNhcmRXIC8gMiArIChjb21wYWN0ID8gNzIgOiAxMDgpO1xuICAgIGNvbnN0IHBvcnRyYWl0UiA9IGNvbXBhY3QgPyA0MiA6IDU2O1xuXG4gICAgY29uc3QgcEZyYW1lID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwRnJhbWUuZmlsbFN0eWxlKDB4NDcyMzFkLCAxKTtcbiAgICBwRnJhbWUuZmlsbENpcmNsZShwb3J0cmFpdFgsIGRpclksIHBvcnRyYWl0UiArIDQpO1xuICAgIHBGcmFtZS5saW5lU3R5bGUoMywgMHhlOGI5NWIsIDEpO1xuICAgIHBGcmFtZS5zdHJva2VDaXJjbGUocG9ydHJhaXRYLCBkaXJZLCBwb3J0cmFpdFIgKyA0KTtcbiAgICByb290LmFkZChwRnJhbWUpO1xuXG4gICAgY29uc3QgZGlyZWN0b3JJbWcgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHBvcnRyYWl0WCwgZGlyWSArIDQsICdkaXJlY3Rvcl9zaGVldCcsIHJldmlldy5mcmFtZSlcbiAgICAgIC5zZXRTY2FsZSgocG9ydHJhaXRSICogMi4xNSkgLyA1MTIpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICByb290LmFkZChkaXJlY3RvckltZyk7XG5cbiAgICAvLyBTdGFycyArIEhlYWRsaW5lICsgUXVvdGUgb24gdGhlIHJpZ2h0IG9mIHRoZSBwb3J0cmFpdFxuICAgIGNvbnN0IHRleHRMZWZ0ID0gcG9ydHJhaXRYICsgcG9ydHJhaXRSICsgMjA7XG4gICAgY29uc3QgdGV4dE1heFcgPSBjeCArIGNhcmRXIC8gMiAtIHRleHRMZWZ0IC0gMjQ7XG5cbiAgICBjb25zdCBzdGFyc1N0ciA9ICdcdTI2MDUnLnJlcGVhdCh0aGlzLnJlc3VsdC5zdGFycykgKyAnXHUyNjA2Jy5yZXBlYXQoMyAtIHRoaXMucmVzdWx0LnN0YXJzKTtcbiAgICBjb25zdCBzdGFyc1R4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh0ZXh0TGVmdCwgZGlyWSAtIChjb21wYWN0ID8gMzYgOiA0NiksIHN0YXJzU3RyLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzI0cHgnIDogJzMycHgnLFxuICAgICAgICBjb2xvcjogJyNmN2M5NDgnLFxuICAgICAgICBzdHJva2U6ICcjMmIxMjA5JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICByb290LmFkZChzdGFyc1R4dCk7XG5cbiAgICBjb25zdCBoZWFkVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHRleHRMZWZ0ICsgKGNvbXBhY3QgPyA4OCA6IDExOCksIGRpclkgLSAoY29tcGFjdCA/IDM1IDogNDQpLCByZXZpZXcuaGVhZGxpbmUsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE4cHgnIDogJzI0cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmY0ZDYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICByb290LmFkZChoZWFkVHh0KTtcblxuICAgIGNvbnN0IHF1b3RlVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHRleHRMZWZ0LCBkaXJZICsgKGNvbXBhY3QgPyAyIDogNiksIHJldmlldy5xdW90ZSwge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjZjJkZWMwJyxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IHRleHRNYXhXIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIHJvb3QuYWRkKHF1b3RlVHh0KTtcblxuICAgIC8vIFNjb3JlIFN0YXRzIEJhclxuICAgIGNvbnN0IHN0YXRzWSA9IHRvcFkgKyAoY29tcGFjdCA/IDE0OCA6IDE5Nik7XG4gICAgY29uc3Qgc3RhdHNIID0gY29tcGFjdCA/IDM2IDogNDQ7XG4gICAgY29uc3Qgc3RhdHNCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgc3RhdHNCZy5maWxsU3R5bGUoMHgzZDIyMWMsIDEpO1xuICAgIHN0YXRzQmcuZmlsbFJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyICsgMjQsIHN0YXRzWSAtIHN0YXRzSCAvIDIsIGNhcmRXIC0gNDgsIHN0YXRzSCwgMTApO1xuICAgIHN0YXRzQmcubGluZVN0eWxlKDEuNSwgMHg5YzcyNDQsIDAuOCk7XG4gICAgc3RhdHNCZy5zdHJva2VSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiArIDI0LCBzdGF0c1kgLSBzdGF0c0ggLyAyLCBjYXJkVyAtIDQ4LCBzdGF0c0gsIDEwKTtcbiAgICByb290LmFkZChzdGF0c0JnKTtcblxuICAgIGNvbnN0IHNhdmUgPSBnZXRDYWNoZWRTYXZlKCk7XG4gICAgY29uc3Qgc3RhdEl0ZW1zID0gW1xuICAgICAgYFNjb3JlOiAke3RoaXMucmVzdWx0LnRvdGFsU2NvcmV9YCxcbiAgICAgIGBGaXJzdC1Ucnk6ICR7dGhpcy5yZXN1bHQuZmlyc3RUcnlDb3VudH0vJHt0aGlzLnJlc3VsdC5yZWNvcmRzLmxlbmd0aH1gLFxuICAgICAgYE1pcnJvciBIaW50czogJHt0aGlzLnJlc3VsdC50b3RhbEhpbnRzVXNlZH1gLFxuICAgICAgYEJlc3Q6ICR7TWF0aC5tYXgoc2F2ZS5oaWdoU2NvcmUsIHRoaXMucmVzdWx0LnRvdGFsU2NvcmUpfWAsXG4gICAgXTtcbiAgICBjb25zdCBzdGF0U3RlcCA9IChjYXJkVyAtIDQ4KSAvIHN0YXRJdGVtcy5sZW5ndGg7XG4gICAgc3RhdEl0ZW1zLmZvckVhY2goKGxhYmVsLCBpKSA9PiB7XG4gICAgICBjb25zdCBzeCA9IGN4IC0gY2FyZFcgLyAyICsgMjQgKyBzdGF0U3RlcCAqIChpICsgMC41KTtcbiAgICAgIHJvb3QuYWRkKFxuICAgICAgICB0aGlzLmFkZFxuICAgICAgICAgIC50ZXh0KHN4LCBzdGF0c1ksIGxhYmVsLCB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTJweCcgOiAnMTVweCcsXG4gICAgICAgICAgICBjb2xvcjogaSA9PT0gMCA/ICcjZmZlMDgyJyA6ICcjZjJkZmMwJyxcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41KSxcbiAgICAgICk7XG4gICAgfSk7XG5cbiAgICAvLyBDb21wbGV0ZWQgQ29zdHVtZSBSYWNrIFN1bW1hcnlcbiAgICBjb25zdCByYWNrVG9wID0gc3RhdHNZICsgKGNvbXBhY3QgPyAyOCA6IDM4KTtcbiAgICBjb25zdCByYWNrVGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3ggLSBjYXJkVyAvIDIgKyAyOCwgcmFja1RvcCwgJ09wZW5pbmctTmlnaHQgQ29zdHVtZSBSYWNrOicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE0cHgnIDogJzE3cHgnLFxuICAgICAgICBjb2xvcjogJyNlOGM0NzQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICByb290LmFkZChyYWNrVGl0bGUpO1xuXG4gICAgY29uc3QgbGlzdFN0YXJ0WSA9IHJhY2tUb3AgKyAoY29tcGFjdCA/IDIyIDogMzApO1xuICAgIGNvbnN0IGF2YWlsSCA9IGN5ICsgY2FyZEggLyAyIC0gKGNvbXBhY3QgPyA2NCA6IDg0KSAtIGxpc3RTdGFydFk7XG4gICAgY29uc3Qgcm93SCA9IE1hdGgubWluKGNvbXBhY3QgPyAyOCA6IDQyLCBNYXRoLmZsb29yKGF2YWlsSCAvIE1hdGgubWF4KDEsIHRoaXMucmVzdWx0LnJlY29yZHMubGVuZ3RoKSkpO1xuXG4gICAgdGhpcy5yZXN1bHQucmVjb3Jkcy5mb3JFYWNoKChyZWMsIGkpID0+IHtcbiAgICAgIGNvbnN0IHJ5ID0gbGlzdFN0YXJ0WSArIGkgKiByb3dIICsgcm93SCAvIDI7XG4gICAgICBjb25zdCByb3dHID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIHJvd0cuZmlsbFN0eWxlKGkgJSAyID09PSAwID8gMHgzODFmMWEgOiAweDMxMWIxNywgMC45KTtcbiAgICAgIHJvd0cuZmlsbFJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyICsgMjQsIHJ5IC0gcm93SCAvIDIgKyAyLCBjYXJkVyAtIDQ4LCByb3dIIC0gNCwgNyk7XG4gICAgICByb290LmFkZChyb3dHKTtcblxuICAgICAgLy8gTWluaSB0aW50ZWQgZ2FybWVudCBpY29uXG4gICAgICBjb25zdCBpY29uID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKGN4IC0gY2FyZFcgLyAyICsgNDgsIHJ5LCByZWMucHV6emxlLnNwcml0ZUtleSlcbiAgICAgICAgLnNldFRpbnQocmVjLnB1enpsZS50aW50Q29sb3IpO1xuICAgICAgY29uc3QgbWF4RGltID0gTWF0aC5tYXgoaWNvbi53aWR0aCwgaWNvbi5oZWlnaHQpO1xuICAgICAgaWNvbi5zZXRTY2FsZSgocm93SCAtIDgpIC8gbWF4RGltKTtcbiAgICAgIHJvb3QuYWRkKGljb24pO1xuXG4gICAgICAvLyBQaHJhc2VcbiAgICAgIGNvbnN0IHBocmFzZVR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGN4IC0gY2FyZFcgLyAyICsgNzYsIHJ5LCBgXHUyMDFDJHtyZWMucGhyYXNlfVx1MjAxRGAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEycHgnIDogJzE1cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZjRkYycsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICAgIHJvb3QuYWRkKHBocmFzZVR4dCk7XG5cbiAgICAgIC8vIFJpZ2h0IGJhZGdlXG4gICAgICBjb25zdCBiYWRnZVN0ciA9IHJlYy5maXJzdFRyeSA/ICdcdTI2MDUgRmlyc3QgVHJ5IScgOiBgXHUyNzEzICR7cmVjLmF0dGVtcHRzfSB0cmllc2A7XG4gICAgICBjb25zdCBiYWRnZSA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGN4ICsgY2FyZFcgLyAyIC0gMzYsIHJ5LCBiYWRnZVN0ciwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcsXG4gICAgICAgICAgY29sb3I6IHJlYy5maXJzdFRyeSA/ICcjZjdjOTQ4JyA6ICcjYjdkNDljJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigxLCAwLjUpO1xuICAgICAgcm9vdC5hZGQoYmFkZ2UpO1xuICAgIH0pO1xuXG4gICAgLy8gQm90dG9tIEFjdGlvbiBCdXR0b25zXG4gICAgY29uc3QgYnRuWSA9IGN5ICsgY2FyZEggLyAyIC0gKGNvbXBhY3QgPyAzMiA6IDQyKTtcbiAgICBjb25zdCBoYXNOZXh0U2hvdyA9IHRoaXMucmVzdWx0LnNob3dJbmRleCArIDEgPCBTSE9XUy5sZW5ndGg7XG4gICAgY29uc3QgYnRuSCA9IGNvbXBhY3QgPyAzOCA6IDQ0O1xuXG4gICAgaWYgKGhhc05leHRTaG93KSB7XG4gICAgICB0aGlzLmNyZWF0ZUFjdGlvbkJ1dHRvbihyb290LCBjeCAtIDEyNSwgYnRuWSwgMTkwLCBidG5ILCAnTmV4dCBTaG93IFx1MjE5MicsIDB4ZGJhNTNiLCAnIzJiMTIwOScsICgpID0+IHtcbiAgICAgICAgd2FyZHJvYmVBdWRpby5wbGF5KCdjdXJ0YWluX3N3b29zaCcpO1xuICAgICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdXYXJkcm9iZVNjZW5lJywgeyBzaG93SW5kZXg6IHRoaXMucmVzdWx0LnNob3dJbmRleCArIDEgfSk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuY3JlYXRlQWN0aW9uQnV0dG9uKHJvb3QsIGN4ICsgNjUsIGJ0blksIDE1MCwgYnRuSCwgJ1JlcGxheSBTaG93JywgMHg1YzMwMjgsICcjZmZmMmQ0JywgKCkgPT4ge1xuICAgICAgICB3YXJkcm9iZUF1ZGlvLnBsYXkoJ3RhZ19jbGljaycpO1xuICAgICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdXYXJkcm9iZVNjZW5lJywgeyBzaG93SW5kZXg6IHRoaXMucmVzdWx0LnNob3dJbmRleCB9KTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5jcmVhdGVBY3Rpb25CdXR0b24ocm9vdCwgY3ggKyAyMTUsIGJ0blksIDExMCwgYnRuSCwgJ1RpdGxlJywgMHg0NTI1MWYsICcjZThjZmE0JywgKCkgPT4ge1xuICAgICAgICB3YXJkcm9iZUF1ZGlvLnBsYXkoJ3RhZ19jbGljaycpO1xuICAgICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdUaXRsZVNjZW5lJywgeyBzaG93SW5kZXg6IHRoaXMucmVzdWx0LnNob3dJbmRleCB9KTtcbiAgICAgIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNyZWF0ZUFjdGlvbkJ1dHRvbihyb290LCBjeCAtIDk1LCBidG5ZLCAxODAsIGJ0bkgsICdQbGF5IEFnYWluJywgMHhkYmE1M2IsICcjMmIxMjA5JywgKCkgPT4ge1xuICAgICAgICB3YXJkcm9iZUF1ZGlvLnBsYXkoJ2N1cnRhaW5fc3dvb3NoJyk7XG4gICAgICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1dhcmRyb2JlU2NlbmUnLCB7IHNob3dJbmRleDogMCB9KTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5jcmVhdGVBY3Rpb25CdXR0b24ocm9vdCwgY3ggKyA5NSwgYnRuWSwgMTUwLCBidG5ILCAnVGl0bGUgTWVudScsIDB4NWMzMDI4LCAnI2ZmZjJkNCcsICgpID0+IHtcbiAgICAgICAgd2FyZHJvYmVBdWRpby5wbGF5KCd0YWdfY2xpY2snKTtcbiAgICAgICAgdGhpcy5zY2VuZS5zdGFydCgnVGl0bGVTY2VuZScsIHsgc2hvd0luZGV4OiAwIH0pO1xuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVBY3Rpb25CdXR0b24oXG4gICAgcGFyZW50OiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyLFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgYnc6IG51bWJlcixcbiAgICBiaDogbnVtYmVyLFxuICAgIGxhYmVsOiBzdHJpbmcsXG4gICAgZmlsbENvbG9yOiBudW1iZXIsXG4gICAgdGV4dENvbG9yOiBzdHJpbmcsXG4gICAgb25DbGljazogKCkgPT4gdm9pZCxcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgYyA9IHRoaXMuYWRkLmNvbnRhaW5lcih4LCB5KTtcbiAgICBjb25zdCBnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBkcmF3ID0gKGJyaWdodDogYm9vbGVhbikgPT4ge1xuICAgICAgZy5jbGVhcigpO1xuICAgICAgZy5maWxsU3R5bGUoZmlsbENvbG9yLCBicmlnaHQgPyAxIDogMC45Mik7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdCgtYncgLyAyLCAtYmggLyAyLCBidywgYmgsIDEwKTtcbiAgICAgIGcubGluZVN0eWxlKDIsIDB4ZjJjZjdlLCBicmlnaHQgPyAxIDogMC43NSk7XG4gICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgMTApO1xuICAgIH07XG4gICAgZHJhdyhmYWxzZSk7XG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIGxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogYmggPCA0MiA/ICcxNnB4JyA6ICcxOXB4JyxcbiAgICAgICAgY29sb3I6IHRleHRDb2xvcixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgYy5hZGQoW2csIHR4dF0pO1xuICAgIGMuc2V0U2l6ZShidywgYmgpO1xuICAgIGMuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGMub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgZHJhdyh0cnVlKTtcbiAgICAgIGMuc2V0U2NhbGUoMS4wMyk7XG4gICAgfSk7XG4gICAgYy5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICAgIGRyYXcoZmFsc2UpO1xuICAgICAgYy5zZXRTY2FsZSgxKTtcbiAgICB9KTtcbiAgICBjLm9uKCdwb2ludGVyZG93bicsIG9uQ2xpY2spO1xuICAgIHBhcmVudC5hZGQoYyk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0Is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ZUFBZTtBQUFBLE1BQ25CLENBQUM7QUFDRCxhQUFPLGlCQUFpQix3QkFBd0IsTUFBTTtBQUNwRCxhQUFLLE1BQU0sUUFBUTtBQUFBLE1BQ3JCLENBQUM7QUFBQSxJQUNIO0FBQUEsRUFDRixDQUFDO0FBR0QsU0FBTyxPQUFPO0FBQUEsSUFDWixJQUFJLFFBQVE7QUFDVixhQUFPO0FBQUEsSUFDVDtBQUFBLElBQ0EsSUFBSSxTQUF1QjtBQUN6QixZQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELFlBQU0sS0FBSyxNQUFPO0FBQ2xCLGVBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGFBQUssS0FBSyxZQUFZLElBQUksSUFBSSxJQUFJLElBQUksRUFBRTtBQUFBLE1BQzFDO0FBQUEsSUFDRjtBQUFBLElBQ0EsUUFBYztBQUNaLFdBQUssS0FBSyxNQUFNO0FBQUEsSUFDbEI7QUFBQSxJQUNBLFNBQWU7QUFDYixXQUFLLEtBQUssS0FBSztBQUFBLElBQ2pCO0FBQUEsSUFDQSxVQUFVLFlBQVksR0FBUztBQUM3QixZQUFNLFFBQVEsS0FBSyxNQUFNLFNBQVMsWUFBWTtBQUM5QyxVQUFJLFNBQVMsS0FBSyxNQUFNLFNBQVMsWUFBWSxHQUFHO0FBQzlDLGNBQU0sVUFBVSxTQUFTO0FBQUEsTUFDM0IsT0FBTztBQUNMLGFBQUssTUFBTSxNQUFNLGlCQUFpQixFQUFFLFVBQVUsQ0FBQztBQUFBLE1BQ2pEO0FBQUEsSUFDRjtBQUFBLElBQ0Esc0JBQTRCO0FBQzFCLFlBQU0sS0FBSyxLQUFLLE1BQU0sU0FBUyxlQUFlO0FBQzlDLFVBQUksTUFBTSxLQUFLLE1BQU0sU0FBUyxlQUFlLEdBQUc7QUFDOUMsV0FBRyxrQkFBa0I7QUFBQSxNQUN2QjtBQUFBLElBQ0Y7QUFBQSxFQUNGOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
