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

  // ../tmp/pf-build-phaser-shim-o5fpYv/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-o5fpYv/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());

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

  // src/audio/sound.ts
  var TRACKS = {
    bgm: "assets/audio/bgm_printshop.mp3",
    clank: "assets/audio/sfx_clank.wav",
    squeeze: "assets/audio/sfx_squeeze.wav",
    stamp: "assets/audio/sfx_stamp.wav",
    bell: "assets/audio/sfx_bell.wav",
    jam: "assets/audio/sfx_jam.wav",
    unjam: "assets/audio/sfx_unjam.wav",
    tick: "assets/audio/sfx_tick.wav",
    edition: "assets/audio/sfx_edition.wav"
  };
  var SoundController = class {
    audio = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.72,
      muteStorageKey: "apostrophe_press_muted",
      defaultSfxMinGapMs: 30
    });
    loaded = false;
    loadingPromise = null;
    bgmStarted = false;
    async preload() {
      if (this.loaded) return;
      if (!this.loadingPromise) {
        this.loadingPromise = this.audio.load(TRACKS).then(() => {
          this.loaded = true;
        }).catch(() => {
          this.loaded = true;
        });
      }
      return this.loadingPromise;
    }
    unlockAndStartBgm() {
      void this.audio.unlock();
      if (!this.loaded) {
        void this.preload().then(() => {
          if (!this.bgmStarted) {
            this.bgmStarted = true;
            this.audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
          }
        });
        return;
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
      }
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      void this.audio.unlock();
      const muted = this.audio.toggleMute();
      if (!muted && !this.bgmStarted) {
        this.unlockAndStartBgm();
      }
      return muted;
    }
    playClank() {
      this.audio.playSfx("clank", { volume: 0.8, jitter: 0.08 });
    }
    playSqueeze() {
      this.audio.playSfx("squeeze", { volume: 0.72, jitter: 0.04 });
    }
    playStamp() {
      this.audio.playSfx("stamp", { volume: 0.88, jitter: 0.03 });
    }
    playBell() {
      this.audio.playSfx("bell", { volume: 0.75, jitter: 0.02 });
    }
    playJam() {
      this.audio.playSfx("jam", { volume: 0.78, jitter: 0.04 });
    }
    playUnjam() {
      this.audio.playSfx("unjam", { volume: 0.78, jitter: 0.04 });
    }
    playTick() {
      this.audio.playSfx("tick", { volume: 0.52, jitter: 0.06, minGapMs: 25 });
    }
    playEdition() {
      this.audio.playSfx("edition", { volume: 0.8 });
    }
  };
  var sound = new SoundController();

  // src/storage.ts
  var SAVE_KEY = "apostrophe_press_records";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestScore: 0,
    bestPapers: 0,
    bestStreak: 0
  };
  var cachedRecords = { ...DEFAULT_SAVE };
  async function hydrateRecords() {
    try {
      const raw = await loadState(SAVE_KEY, null);
      if (raw && typeof raw === "object") {
        cachedRecords = {
          schemaVersion: 1,
          bestScore: Number.isFinite(raw.bestScore) ? Math.max(0, raw.bestScore) : 0,
          bestPapers: Number.isFinite(raw.bestPapers) ? Math.max(0, raw.bestPapers) : 0,
          bestStreak: Number.isFinite(raw.bestStreak) ? Math.max(0, raw.bestStreak) : 0
        };
      }
    } catch {
      cachedRecords = { ...DEFAULT_SAVE };
    }
    return { ...cachedRecords };
  }
  function getCachedRecords() {
    return { ...cachedRecords };
  }
  async function updateRecords(score, papers, streak) {
    const next = {
      schemaVersion: 1,
      bestScore: Math.max(cachedRecords.bestScore, score),
      bestPapers: Math.max(cachedRecords.bestPapers, papers),
      bestStreak: Math.max(cachedRecords.bestStreak, streak)
    };
    const changed = next.bestScore !== cachedRecords.bestScore || next.bestPapers !== cachedRecords.bestPapers || next.bestStreak !== cachedRecords.bestStreak;
    cachedRecords = next;
    if (changed) {
      try {
        await saveState(SAVE_KEY, next);
      } catch {
      }
    }
    return { ...cachedRecords };
  }

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const { width, height } = this.scale;
      const bg = this.add.rectangle(width / 2, height / 2, width, height, 1971472);
      bg.setOrigin(0.5);
      const barW = Math.min(320, width * 0.6);
      const barBg = this.add.rectangle(width / 2, height / 2 + 12, barW, 14, 3811357);
      barBg.setStrokeStyle(2, 13935180);
      const barFill = this.add.rectangle(
        width / 2 - barW / 2 + 2,
        height / 2 + 12,
        4,
        10,
        15779945
      );
      barFill.setOrigin(0, 0.5);
      this.add.text(width / 2, height / 2 - 22, "WARMING UP THE PRESS...", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "20px",
        fontStyle: "bold",
        color: "#f6eedb"
      }).setOrigin(0.5);
      this.load.on("progress", (value) => {
        barFill.width = Math.max(4, (barW - 4) * value);
      });
      this.load.image("printshop_bg", "assets/backgrounds/printshop_bg.png");
      this.load.image("press_frame", "assets/sprites/press_frame.png");
      this.load.image("brass_gear", "assets/sprites/brass_gear.png");
      this.load.image("apostrophe_stamp", "assets/sprites/apostrophe_stamp.png");
      this.load.image("newspaper_sheet", "assets/sprites/newspaper_sheet.png");
      this.load.spritesheet("typesetter", "assets/sprites/typesetter_sheet_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
    }
    create() {
      const audioPromise = sound.preload();
      const recordsPromise = hydrateRecords();
      const fontsPromise = typeof document !== "undefined" && document.fonts?.ready ? document.fonts.ready.catch(() => void 0) : Promise.resolve();
      const timeout = new Promise((resolve) => {
        this.time.delayedCall(600, () => resolve());
      });
      Promise.race([Promise.all([audioPromise, recordsPromise, fontsPromise]), timeout]).then(
        () => {
          if (this.scene.isActive("BootScene")) {
            this.scene.start("TitleScene");
          }
        }
      );
    }
  };

  // src/scenes/PlayScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/data/contractions.ts
  function buildContraction(raw) {
    const ejectSet = new Set(raw.ejectWord2Indices);
    const removedChars = [];
    const keptWord2 = [];
    for (let i = 0; i < raw.word2.length; i++) {
      if (ejectSet.has(i)) {
        removedChars.push(raw.word2[i]);
      } else {
        keptWord2.push(raw.word2[i]);
      }
    }
    const firstEjectInWord2 = Math.min(...raw.ejectWord2Indices);
    const charsBeforeGap = raw.word1.length + firstEjectInWord2;
    const correctGapIndex = charsBeforeGap - 1;
    const remaining = raw.word1 + keptWord2.join("");
    const contraction = remaining.slice(0, charsBeforeGap) + "'" + remaining.slice(charsBeforeGap);
    return {
      id: `${raw.word1}_${raw.word2}`,
      word1: raw.word1,
      word2: raw.word2,
      ejectWord2Indices: [...raw.ejectWord2Indices].sort((a, b) => a - b),
      contraction,
      correctGapIndex,
      removedText: removedChars.join(""),
      tier: raw.tier
    };
  }
  var RAW_CONTRACTIONS = [
    // Edition 1: Morning Edition (single-letter removals: not, am, is, us)
    { word1: "do", word2: "not", ejectWord2Indices: [1], tier: 1 },
    { word1: "did", word2: "not", ejectWord2Indices: [1], tier: 1 },
    { word1: "is", word2: "not", ejectWord2Indices: [1], tier: 1 },
    { word1: "are", word2: "not", ejectWord2Indices: [1], tier: 1 },
    { word1: "was", word2: "not", ejectWord2Indices: [1], tier: 1 },
    { word1: "I", word2: "am", ejectWord2Indices: [0], tier: 1 },
    { word1: "it", word2: "is", ejectWord2Indices: [0], tier: 1 },
    { word1: "she", word2: "is", ejectWord2Indices: [0], tier: 1 },
    { word1: "he", word2: "is", ejectWord2Indices: [0], tier: 1 },
    { word1: "let", word2: "us", ejectWord2Indices: [0], tier: 1 },
    // Edition 2: Afternoon Edition (are, have, will, can + not)
    { word1: "you", word2: "are", ejectWord2Indices: [0], tier: 2 },
    { word1: "we", word2: "are", ejectWord2Indices: [0], tier: 2 },
    { word1: "they", word2: "are", ejectWord2Indices: [0], tier: 2 },
    { word1: "they", word2: "have", ejectWord2Indices: [0, 1], tier: 2 },
    { word1: "we", word2: "have", ejectWord2Indices: [0, 1], tier: 2 },
    { word1: "I", word2: "have", ejectWord2Indices: [0, 1], tier: 2 },
    { word1: "you", word2: "have", ejectWord2Indices: [0, 1], tier: 2 },
    { word1: "we", word2: "will", ejectWord2Indices: [0, 1], tier: 2 },
    { word1: "she", word2: "will", ejectWord2Indices: [0, 1], tier: 2 },
    { word1: "can", word2: "not", ejectWord2Indices: [0, 1], tier: 2 },
    // Edition 3: Breaking News (longer words, could/would/should, does not, had/would)
    { word1: "does", word2: "not", ejectWord2Indices: [1], tier: 3 },
    { word1: "have", word2: "not", ejectWord2Indices: [1], tier: 3 },
    { word1: "could", word2: "not", ejectWord2Indices: [1], tier: 3 },
    { word1: "would", word2: "not", ejectWord2Indices: [1], tier: 3 },
    { word1: "should", word2: "not", ejectWord2Indices: [1], tier: 3 },
    { word1: "would", word2: "have", ejectWord2Indices: [0, 1], tier: 3 },
    { word1: "could", word2: "have", ejectWord2Indices: [0, 1], tier: 3 },
    { word1: "they", word2: "will", ejectWord2Indices: [0, 1], tier: 3 },
    { word1: "you", word2: "will", ejectWord2Indices: [0, 1], tier: 3 },
    { word1: "I", word2: "would", ejectWord2Indices: [0, 1, 2, 3], tier: 3 },
    { word1: "she", word2: "would", ejectWord2Indices: [0, 1, 2, 3], tier: 3 },
    { word1: "that", word2: "is", ejectWord2Indices: [0], tier: 3 }
  ];
  var CONTRACTIONS = RAW_CONTRACTIONS.map(buildContraction);
  var EDITIONS = [
    {
      level: 1,
      name: "Morning Edition",
      subtitle: "Steady Press \u2022 Single-Letter Contractions",
      timeLimitSec: 28,
      papersRequired: 5,
      hasSmudges: false
    },
    {
      level: 2,
      name: "Afternoon Edition",
      subtitle: "Faster Belt \u2022 Multi-Letter Contractions",
      timeLimitSec: 23,
      papersRequired: 5,
      hasSmudges: false
    },
    {
      level: 3,
      name: "Breaking News",
      subtitle: "Rush Press \u2022 Tricky Words & Ink Smudges!",
      timeLimitSec: 19,
      papersRequired: 6,
      hasSmudges: true
    },
    {
      level: 4,
      name: "Extra! Extra!",
      subtitle: "Full Speed \u2022 Master Typesetter Run",
      timeLimitSec: 16,
      papersRequired: 999,
      hasSmudges: true
    }
  ];
  function getContractionsForEdition(editionLevel) {
    if (editionLevel <= 1) {
      return CONTRACTIONS.filter((c) => c.tier === 1);
    }
    if (editionLevel === 2) {
      return CONTRACTIONS.filter((c) => c.tier === 2);
    }
    if (editionLevel === 3) {
      return CONTRACTIONS.filter((c) => c.tier === 3);
    }
    return CONTRACTIONS;
  }

  // src/scenes/PlayScene.ts
  var PlayScene = class extends import_phaser2.default.Scene {
    // Visual layers
    bg;
    vignette;
    gearLeft;
    gearRight;
    pressFrame;
    conveyorGroup;
    conveyorSlats = [];
    timerBarBg;
    timerBarFill;
    timerBarWidth = 360;
    typesetter;
    stackGroup;
    stackCountText;
    // Interactive press pieces
    trayGroup;
    plusClamp;
    letterBlocks = [];
    gapSlots = [];
    flyingLetters = [];
    apostropheStamp;
    stampGlow;
    ghostHintGroup;
    smudgeGroup;
    // Action bar (Preview + Stamp / Unjam)
    actionGroup;
    previewPlate;
    previewText;
    stampBtn;
    stampBtnBg;
    // Jam banner
    jamGroup;
    jamMessageText;
    unjamBtn;
    // Edition-up banner
    editionBanner;
    editionBannerTitle;
    editionBannerSub;
    // Game Over overlay
    gameOverGroup;
    // HUD
    hudLeft;
    hudEditionText;
    hudPapersText;
    lifeDots = [];
    hudCenter;
    hudStepBg;
    hudStepText;
    hudRight;
    hudScoreText;
    hudStreakText;
    muteBtn;
    muteLabel;
    // Gameplay state
    phase = "rolling_in";
    preJamPhase = "eject_letters";
    score = 0;
    lives = 3;
    streak = 0;
    bestStreak = 0;
    papersPrinted = 0;
    papersInEdition = 0;
    editionIndex = 0;
    currentDef;
    deckQueue = [];
    selectedGapIndex = 0;
    timeRemaining = 28;
    timeLimit = 28;
    beltOffset = 0;
    gearTintTimer = 0;
    isDraggingStamp = false;
    lastGamepadTime = 0;
    // Layout metrics
    pressX = 640;
    pressY = 360;
    pressScale = 0.85;
    trayY = 360;
    railY = 230;
    blockW = 54;
    blockH = 66;
    blockGap = 8;
    constructor() {
      super({ key: "PlayScene" });
    }
    init() {
      this.phase = "rolling_in";
      this.preJamPhase = "eject_letters";
      this.score = 0;
      this.lives = 3;
      this.streak = 0;
      this.bestStreak = 0;
      this.papersPrinted = 0;
      this.papersInEdition = 0;
      this.editionIndex = 0;
      this.deckQueue = [];
      this.selectedGapIndex = 0;
      this.letterBlocks = [];
      this.gapSlots = [];
      this.flyingLetters = [];
      this.conveyorSlats = [];
      this.lifeDots = [];
      this.isDraggingStamp = false;
      this.gearTintTimer = 0;
    }
    create() {
      sound.unlockAndStartBgm();
      this.bg = this.add.image(0, 0, "printshop_bg").setOrigin(0.5);
      this.vignette = this.add.rectangle(0, 0, 100, 100, 1379592, 0.24).setOrigin(0.5);
      this.gearLeft = this.add.image(0, 0, "brass_gear").setOrigin(0.5);
      this.gearRight = this.add.image(0, 0, "brass_gear").setOrigin(0.5);
      this.buildConveyor();
      this.pressFrame = this.add.image(0, 0, "press_frame").setOrigin(0.5);
      this.typesetter = this.add.sprite(0, 0, "typesetter", 0).setOrigin(0.5, 1);
      this.buildNewspaperStack();
      this.trayGroup = this.add.container(0, 0);
      this.ghostHintGroup = this.add.container(0, 0);
      this.smudgeGroup = this.add.container(0, 0);
      this.stampGlow = this.add.circle(0, 0, 26, 15779945, 0.22).setVisible(false);
      this.apostropheStamp = this.add.image(0, 0, "apostrophe_stamp").setOrigin(0.5, 0.88).setVisible(false);
      this.apostropheStamp.setInteractive({ useHandCursor: true, draggable: true });
      this.input.on(
        "dragstart",
        (_pointer, obj) => {
          if (obj === this.apostropheStamp && this.phase === "place_apostrophe") {
            this.isDraggingStamp = true;
          }
        }
      );
      this.input.on(
        "drag",
        (_pointer, obj, dragX) => {
          if (obj === this.apostropheStamp && this.phase === "place_apostrophe") {
            this.snapStampToNearestGap(dragX);
          }
        }
      );
      this.input.on(
        "dragend",
        (_pointer, obj) => {
          if (obj === this.apostropheStamp) {
            this.isDraggingStamp = false;
            if (this.phase === "place_apostrophe") {
              this.moveStampToGap(this.selectedGapIndex, true);
            }
          }
        }
      );
      this.buildActionBar();
      this.buildJamBanner();
      this.buildEditionBanner();
      this.buildHUD();
      this.buildGameOverOverlay();
      this.layout(this.scale.width, this.scale.height);
      const onResize = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      const onKeyDown = (ev) => this.handleKeyDown(ev);
      this.input.keyboard?.on("keydown", onKeyDown);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        this.input.keyboard?.off("keydown", onKeyDown);
      });
      this.spawnNextWordPair();
      this.syncWindowState();
    }
    buildConveyor() {
      this.conveyorGroup = this.add.container(0, 0);
      const beltW = 520;
      const beltH = 26;
      const beltTrack = this.add.rectangle(0, 0, beltW, beltH, 2497044).setStrokeStyle(3, 7557669);
      this.conveyorGroup.add(beltTrack);
      this.conveyorSlats = [];
      for (let i = 0; i < 14; i++) {
        const slat = this.add.rectangle(-beltW / 2 + i * 38, 0, 12, beltH - 6, 6045222);
        this.conveyorGroup.add(slat);
        this.conveyorSlats.push(slat);
      }
      this.timerBarWidth = 360;
      this.timerBarBg = this.add.rectangle(0, 22, this.timerBarWidth, 10, 1708299).setStrokeStyle(2, 12092981);
      this.timerBarFill = this.add.rectangle(-this.timerBarWidth / 2 + 2, 22, this.timerBarWidth - 4, 6, 5023339).setOrigin(0, 0.5);
      this.conveyorGroup.add([this.timerBarBg, this.timerBarFill]);
    }
    buildNewspaperStack() {
      this.stackGroup = this.add.container(0, 0);
      const baseSheet = this.add.image(0, 0, "newspaper_sheet").setOrigin(0.5);
      baseSheet.setScale(0.42);
      const badgeBg = this.add.rectangle(0, 56, 114, 30, 2825750, 0.94).setStrokeStyle(2, 13935180);
      this.stackCountText = this.add.text(0, 56, "0 PRINTED", {
        fontFamily: "Space Mono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#f0c869"
      }).setOrigin(0.5);
      this.stackGroup.add([baseSheet, badgeBg, this.stackCountText]);
    }
    buildActionBar() {
      this.actionGroup = this.add.container(0, 0).setVisible(false);
      this.previewPlate = this.add.rectangle(-105, 0, 210, 54, 16183003).setStrokeStyle(3, 7030555);
      this.previewText = this.add.text(-105, 0, "don't", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "30px",
        fontStyle: "bold",
        color: "#1b1817"
      }).setOrigin(0.5);
      this.stampBtn = this.add.container(105, 0);
      const sShadow = this.add.rectangle(0, 4, 176, 54, 990996, 0.7);
      this.stampBtnBg = this.add.rectangle(0, 0, 176, 54, 2981199).setStrokeStyle(3, 15779945);
      const sLabel = this.add.text(0, 1, "STAMP!", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "24px",
        fontStyle: "bold",
        color: "#f6eedb"
      }).setOrigin(0.5);
      this.stampBtn.add([sShadow, this.stampBtnBg, sLabel]);
      this.stampBtn.setSize(176, 54);
      this.stampBtn.setInteractive({ useHandCursor: true });
      this.stampBtn.on("pointerover", () => {
        this.stampBtnBg.setFillStyle(3642462);
      });
      this.stampBtn.on("pointerout", () => {
        this.stampBtnBg.setFillStyle(2981199);
      });
      this.stampBtn.on("pointerdown", () => {
        this.attemptStamp();
      });
      this.actionGroup.add([this.previewPlate, this.previewText, this.stampBtn]);
    }
    buildJamBanner() {
      this.jamGroup = this.add.container(0, 0).setVisible(false).setDepth(30);
      const panelW = 540;
      const panelH = 82;
      const shadow = this.add.rectangle(0, 5, panelW, panelH, 1443589, 0.7);
      const bg = this.add.rectangle(0, 0, panelW, panelH, 4855314, 0.96).setStrokeStyle(3, 15232090);
      const badge = this.add.text(-panelW / 2 + 16, -20, "PRESS JAM!", {
        fontFamily: "Space Mono, monospace",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#ffb4a2"
      }).setOrigin(0, 0.5);
      this.jamMessageText = this.add.text(-panelW / 2 + 16, 12, "", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#f6eedb",
        wordWrap: { width: 340 }
      }).setOrigin(0, 0.5);
      this.unjamBtn = this.add.container(panelW / 2 - 86, 0);
      const uBg = this.add.rectangle(0, 0, 146, 50, 13930026).setStrokeStyle(2.5, 16508322);
      const uText = this.add.text(0, 1, "UNJAM", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "21px",
        fontStyle: "bold",
        color: "#1f1208"
      }).setOrigin(0.5);
      this.unjamBtn.add([uBg, uText]);
      this.unjamBtn.setSize(146, 50);
      this.unjamBtn.setInteractive({ useHandCursor: true });
      this.unjamBtn.on("pointerover", () => uBg.setFillStyle(15049278));
      this.unjamBtn.on("pointerout", () => uBg.setFillStyle(13930026));
      this.unjamBtn.on("pointerdown", () => this.clearJam());
      this.jamGroup.add([shadow, bg, badge, this.jamMessageText, this.unjamBtn]);
    }
    buildEditionBanner() {
      this.editionBanner = this.add.container(0, 0).setVisible(false).setDepth(35);
      const bg = this.add.rectangle(0, 0, 460, 108, 2825750, 0.96).setStrokeStyle(4, 15779945);
      this.editionBannerTitle = this.add.text(0, -18, "AFTERNOON EDITION!", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "32px",
        fontStyle: "bold",
        color: "#f0c869"
      }).setOrigin(0.5);
      this.editionBannerSub = this.add.text(0, 22, "Faster Belt \u2022 Multi-Letter Contractions", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "18px",
        color: "#f6eedb"
      }).setOrigin(0.5);
      this.editionBanner.add([bg, this.editionBannerTitle, this.editionBannerSub]);
    }
    buildHUD() {
      this.hudLeft = this.add.container(0, 0).setDepth(25);
      const leftBg = this.add.rectangle(0, 0, 214, 62, 2497043, 0.92).setOrigin(0, 0).setStrokeStyle(2, 13211202);
      this.hudEditionText = this.add.text(12, 8, "MORNING EDITION", {
        fontFamily: "Space Mono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#f0c869"
      });
      this.hudPapersText = this.add.text(12, 32, "PAPERS: 0", {
        fontFamily: "Space Mono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#f6eedb"
      });
      this.hudLeft.add([leftBg, this.hudEditionText, this.hudPapersText]);
      this.lifeDots = [];
      for (let i = 0; i < 3; i++) {
        const dot = this.add.circle(142 + i * 24, 40, 8, 5023339).setStrokeStyle(2, 16183003);
        this.hudLeft.add(dot);
        this.lifeDots.push(dot);
      }
      this.hudCenter = this.add.container(0, 0).setDepth(25);
      this.hudStepBg = this.add.rectangle(0, 0, 410, 46, 2497043, 0.92).setStrokeStyle(2, 13935180);
      this.hudStepText = this.add.text(0, 0, "STEP 1: Tap letter(s) to POP OUT!", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#f6eedb"
      }).setOrigin(0.5);
      this.hudCenter.add([this.hudStepBg, this.hudStepText]);
      this.hudRight = this.add.container(0, 0).setDepth(25);
      const rightBg = this.add.rectangle(76, 31, 152, 62, 2497043, 0.92).setStrokeStyle(2, 13211202);
      this.hudScoreText = this.add.text(140, 8, "SCORE 0", {
        fontFamily: "Space Mono, monospace",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#f6eedb"
      }).setOrigin(1, 0);
      this.hudStreakText = this.add.text(140, 34, "STREAK 0 (x1)", {
        fontFamily: "Space Mono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#f0c869"
      }).setOrigin(1, 0);
      this.muteBtn = this.add.container(184, 31);
      const mBg = this.add.rectangle(0, 0, 48, 48, 2497043, 0.92).setStrokeStyle(2, 13211202);
      this.muteLabel = this.add.text(0, 0, sound.isMuted() ? "OFF" : "SFX", {
        fontFamily: "Space Mono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: sound.isMuted() ? "#b98968" : "#f0c869"
      }).setOrigin(0.5);
      this.muteBtn.add([mBg, this.muteLabel]);
      this.muteBtn.setSize(48, 48);
      this.muteBtn.setInteractive({ useHandCursor: true });
      this.muteBtn.on("pointerdown", () => this.toggleMute());
      this.hudRight.add([rightBg, this.hudScoreText, this.hudStreakText, this.muteBtn]);
    }
    buildGameOverOverlay() {
      this.gameOverGroup = this.add.container(0, 0).setVisible(false).setDepth(50);
    }
    toggleMute() {
      const muted = sound.toggleMute();
      this.muteLabel.setText(muted ? "OFF" : "SFX");
      this.muteLabel.setColor(muted ? "#b98968" : "#f0c869");
    }
    getCurrentEdition() {
      return EDITIONS[Math.min(this.editionIndex, EDITIONS.length - 1)];
    }
    pullNextContraction() {
      if (this.deckQueue.length === 0) {
        const pool = [...getContractionsForEdition(this.getCurrentEdition().level)];
        import_phaser2.default.Utils.Array.Shuffle(pool);
        this.deckQueue = pool;
      }
      return this.deckQueue.pop();
    }
    spawnNextWordPair() {
      this.clearTray();
      this.ghostHintGroup.removeAll(true);
      this.smudgeGroup.removeAll(true);
      this.jamGroup.setVisible(false);
      this.actionGroup.setVisible(false);
      this.apostropheStamp.setVisible(false);
      this.stampGlow.setVisible(false);
      this.typesetter.setFrame(0);
      const edition = this.getCurrentEdition();
      this.currentDef = this.pullNextContraction();
      this.timeLimit = edition.timeLimitSec;
      this.timeRemaining = this.timeLimit;
      this.phase = "rolling_in";
      this.createLetterBlocksForCurrent();
      this.updateStepBanner();
      this.updateHUD();
      const startOffset = -Math.min(this.scale.width * 0.45, 340);
      this.trayGroup.setPosition(this.pressX + startOffset, this.trayY);
      this.tweens.add({
        targets: this.trayGroup,
        x: this.pressX,
        duration: 420,
        ease: "Cubic.easeOut",
        onComplete: () => {
          if (this.phase === "rolling_in") {
            this.phase = "eject_letters";
            this.syncWindowState();
            if (edition.hasSmudges && this.papersPrinted % 2 === 1) {
              this.spawnInkSmudge();
            }
          }
        }
      });
      this.syncWindowState();
    }
    clearTray() {
      this.trayGroup.removeAll(true);
      this.letterBlocks = [];
      this.gapSlots = [];
    }
    createLetterBlocksForCurrent() {
      const def = this.currentDef;
      const ejectSet = new Set(def.ejectWord2Indices);
      const totalChars = def.word1.length + def.word2.length;
      const maxWindowW = Math.min(this.scale.width * 0.78, 520 * this.pressScale + 120);
      const rawStep = this.blockW + this.blockGap;
      const plusW = 36;
      const neededW = totalChars * rawStep + plusW;
      const scaleFactor = neededW > maxWindowW ? maxWindowW / neededW : 1;
      const bw = Math.max(40, Math.floor(this.blockW * scaleFactor));
      const bh = Math.max(52, Math.floor(this.blockH * scaleFactor));
      const bgap = Math.max(5, Math.floor(this.blockGap * scaleFactor));
      const pW = Math.max(26, Math.floor(plusW * scaleFactor));
      const totalW = totalChars * bw + (totalChars - 2) * bgap + pW + bgap * 2;
      let cursorX = -totalW / 2 + bw / 2;
      for (let i = 0; i < def.word1.length; i++) {
        const blk = this.makeLetterBlock(def.word1[i], 1, -1, false, cursorX, bw, bh);
        this.trayGroup.add(blk.container);
        this.letterBlocks.push(blk);
        cursorX += bw + bgap;
      }
      const plusX = cursorX - bw / 2 + pW / 2;
      this.plusClamp = this.add.container(plusX, 0);
      const clampCircle = this.add.circle(0, 0, Math.max(13, pW * 0.42), 9199130).setStrokeStyle(2, 15779945);
      const clampText = this.add.text(0, -1, "+", {
        fontFamily: "Space Mono, monospace",
        fontSize: `${Math.max(16, Math.round(bw * 0.42))}px`,
        fontStyle: "bold",
        color: "#f6eedb"
      }).setOrigin(0.5);
      this.plusClamp.add([clampCircle, clampText]);
      this.trayGroup.add(this.plusClamp);
      cursorX = plusX + pW / 2 + bgap + bw / 2;
      for (let i = 0; i < def.word2.length; i++) {
        const isRedundant = ejectSet.has(i);
        const blk = this.makeLetterBlock(
          def.word2[i],
          2,
          i,
          isRedundant,
          cursorX,
          bw,
          bh
        );
        this.trayGroup.add(blk.container);
        this.letterBlocks.push(blk);
        cursorX += bw + bgap;
      }
    }
    makeLetterBlock(char, wordPart, word2Index, isRedundant, x, bw, bh) {
      const container = this.add.container(x, 0);
      const shadow = this.add.rectangle(0, 5, bw, bh, 1182986, 0.75);
      const bg = this.add.rectangle(0, 0, bw, bh, 3880758).setStrokeStyle(2.5, 10195594);
      const bevel = this.add.rectangle(0, -bh / 2 + 6, bw - 8, 8, 14208964, 0.25);
      const highlight = this.add.rectangle(0, 0, bw + 6, bh + 6, 15779945, 0).setStrokeStyle(3, 15779945, 0);
      const fontSize = Math.max(22, Math.round(bh * 0.56));
      const label = this.add.text(0, 1, char, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: `${fontSize}px`,
        fontStyle: "bold",
        color: "#f6eedb",
        stroke: "#16110e",
        strokeThickness: 3
      }).setOrigin(0.5);
      container.add([shadow, bg, bevel, highlight, label]);
      container.setSize(Math.max(44, bw), Math.max(44, bh));
      container.setInteractive({ useHandCursor: true });
      const block = {
        container,
        bg,
        bevel,
        highlight,
        label,
        char,
        wordPart,
        word2Index,
        isRedundant,
        ejected: false
      };
      container.on("pointerover", () => {
        if (this.phase === "eject_letters" && !block.ejected) {
          bg.setFillStyle(5393480);
          container.y = -4;
        }
      });
      container.on("pointerout", () => {
        if (this.phase === "eject_letters" && !block.ejected) {
          bg.setFillStyle(3880758);
          container.y = 0;
        }
      });
      container.on("pointerdown", () => {
        this.handleLetterClick(block);
      });
      return block;
    }
    handleLetterClick(block) {
      if (this.phase !== "eject_letters" || block.ejected) return;
      if (block.isRedundant) {
        block.ejected = true;
        sound.playClank();
        const worldX = this.trayGroup.x + block.container.x;
        const worldY = this.trayGroup.y + block.container.y;
        this.trayGroup.remove(block.container, false);
        block.container.setPosition(worldX, worldY);
        block.container.disableInteractive();
        block.bg.setFillStyle(13208108);
        this.flyingLetters.push({
          container: block.container,
          vx: import_phaser2.default.Math.Between(-150, 150),
          vy: import_phaser2.default.Math.Between(-420, -320),
          rotSpeed: import_phaser2.default.Math.FloatBetween(-7, 7),
          life: 1
        });
        this.spawnSparks(worldX, worldY, 15779945, 8);
        const remainingRedundant = this.letterBlocks.filter(
          (b) => b.isRedundant && !b.ejected
        );
        if (remainingRedundant.length === 0) {
          this.beginSqueezePhase();
        } else {
          this.updateStepBanner();
        }
      } else {
        block.bg.setFillStyle(10365474);
        this.tweens.add({
          targets: block.container,
          x: block.container.x + 6,
          duration: 50,
          yoyo: true,
          repeat: 3
        });
        const targetLetters = this.letterBlocks.filter((b) => b.isRedundant && !b.ejected);
        for (const t of targetLetters) {
          t.highlight.setStrokeStyle(3.5, 15779945, 1);
        }
        const hint = `Keep "${block.char}"! Pop out "${this.currentDef.removedText}" from "${this.currentDef.word2}".`;
        this.triggerJam(hint, "eject_letters");
      }
    }
    beginSqueezePhase() {
      this.phase = "squeezing";
      sound.playSqueeze();
      if (this.plusClamp) {
        this.tweens.add({
          targets: this.plusClamp,
          alpha: 0,
          scale: 0.2,
          duration: 200,
          onComplete: () => this.plusClamp.destroy()
        });
      }
      const kept = this.letterBlocks.filter((b) => !b.ejected);
      const maxWindowW = Math.min(this.scale.width * 0.78, 520 * this.pressScale + 120);
      const bw = Math.min(this.blockW, Math.floor((maxWindowW - kept.length * 16) / kept.length));
      const gapSpace = Math.max(24, Math.min(34, Math.floor(bw * 0.55)));
      const totalW = kept.length * bw + (kept.length - 1) * gapSpace;
      let cursorX = -totalW / 2 + bw / 2;
      const targetPositions = [];
      for (let i = 0; i < kept.length; i++) {
        targetPositions.push(cursorX);
        kept[i].container.disableInteractive();
        kept[i].bg.setFillStyle(3880758);
        kept[i].highlight.setStrokeStyle(3, 15779945, 0);
        this.tweens.add({
          targets: kept[i].container,
          x: cursorX,
          y: 0,
          duration: 320,
          ease: "Back.easeOut"
        });
        cursorX += bw + gapSpace;
      }
      this.time.delayedCall(340, () => {
        if (this.phase !== "squeezing") return;
        this.buildGapSlots(targetPositions);
        this.enterApostrophePhase();
      });
    }
    buildGapSlots(letterXs) {
      this.gapSlots = [];
      for (let i = 0; i < letterXs.length - 1; i++) {
        const midX = (letterXs[i] + letterXs[i + 1]) / 2;
        const slotContainer = this.add.container(midX, 0);
        const glow = this.add.rectangle(0, 0, 26, this.blockH + 14, 15779945, 0.08).setStrokeStyle(2, 15779945, 0.35);
        const pillar = this.add.rectangle(0, 0, 4, this.blockH - 12, 15779945, 0.35);
        const marker = this.add.text(0, -this.blockH / 2 - 14, "\u25BC", {
          fontFamily: "Space Mono, monospace",
          fontSize: "14px",
          color: "#f0c869"
        }).setOrigin(0.5).setAlpha(0.55);
        slotContainer.add([glow, pillar, marker]);
        slotContainer.setSize(44, Math.max(76, this.blockH + 24));
        slotContainer.setInteractive({ useHandCursor: true });
        const slotIndex = i;
        slotContainer.on("pointerdown", () => {
          if (this.phase !== "place_apostrophe") return;
          if (this.selectedGapIndex === slotIndex) {
            this.attemptStamp();
          } else {
            this.moveStampToGap(slotIndex, true);
          }
        });
        this.trayGroup.add(slotContainer);
        this.gapSlots.push({
          index: slotIndex,
          container: slotContainer,
          pillar,
          glow,
          marker,
          x: midX
        });
      }
    }
    enterApostrophePhase() {
      this.phase = "place_apostrophe";
      if (this.gapSlots.length > 1 && this.currentDef.correctGapIndex === 0) {
        this.selectedGapIndex = 1;
      } else {
        this.selectedGapIndex = 0;
      }
      this.apostropheStamp.setVisible(true);
      this.stampGlow.setVisible(true);
      this.actionGroup.setVisible(true);
      this.moveStampToGap(this.selectedGapIndex, false);
      this.updateStepBanner();
      this.syncWindowState();
    }
    snapStampToNearestGap(worldX) {
      if (this.gapSlots.length === 0) return;
      let bestIdx = 0;
      let bestDist = Infinity;
      for (const slot of this.gapSlots) {
        const slotWorldX = this.trayGroup.x + slot.x;
        const d = Math.abs(worldX - slotWorldX);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = slot.index;
        }
      }
      if (bestIdx !== this.selectedGapIndex) {
        this.moveStampToGap(bestIdx, true);
      } else {
        const clampedX = import_phaser2.default.Math.Clamp(
          worldX,
          this.trayGroup.x + this.gapSlots[0].x,
          this.trayGroup.x + this.gapSlots[this.gapSlots.length - 1].x
        );
        this.apostropheStamp.x = clampedX;
        this.stampGlow.x = clampedX;
      }
    }
    moveStampToGap(index, playTick) {
      if (this.gapSlots.length === 0) return;
      const clamped = import_phaser2.default.Math.Clamp(index, 0, this.gapSlots.length - 1);
      this.selectedGapIndex = clamped;
      if (playTick) sound.playTick();
      for (const slot of this.gapSlots) {
        const active = slot.index === clamped;
        slot.glow.setFillStyle(15779945, active ? 0.34 : 0.06);
        slot.glow.setStrokeStyle(active ? 2.5 : 1.5, 15779945, active ? 1 : 0.3);
        slot.pillar.setAlpha(active ? 0.95 : 0.25);
        slot.marker.setAlpha(active ? 1 : 0.35);
      }
      const targetX = this.trayGroup.x + this.gapSlots[clamped].x;
      this.tweens.killTweensOf(this.apostropheStamp);
      this.tweens.add({
        targets: [this.apostropheStamp, this.stampGlow],
        x: targetX,
        y: this.railY,
        duration: 120,
        ease: "Cubic.easeOut"
      });
      this.updatePreviewText();
      this.syncWindowState();
    }
    updatePreviewText() {
      const kept = this.letterBlocks.filter((b) => !b.ejected).map((b) => b.char);
      const left = kept.slice(0, this.selectedGapIndex + 1).join("");
      const right = kept.slice(this.selectedGapIndex + 1).join("");
      this.previewText.setText(`${left}'${right}`);
    }
    attemptStamp() {
      if (this.phase !== "place_apostrophe") return;
      this.phase = "stamping";
      this.actionGroup.setVisible(false);
      const targetSlot = this.gapSlots[this.selectedGapIndex];
      const stampWorldX = this.trayGroup.x + targetSlot.x;
      this.tweens.add({
        targets: this.apostropheStamp,
        x: stampWorldX,
        y: this.trayY - 4,
        duration: 110,
        ease: "Cubic.easeIn",
        onComplete: () => {
          if (this.selectedGapIndex === this.currentDef.correctGapIndex) {
            this.handleStampSuccess(stampWorldX);
          } else {
            this.handleStampMisplaced();
          }
        }
      });
    }
    handleStampSuccess(stampWorldX) {
      sound.playStamp();
      this.time.delayedCall(120, () => sound.playBell());
      this.cameras.main.shake(120, 4e-3);
      this.spawnSparks(stampWorldX, this.trayY, 1775639, 12);
      this.spawnSparks(stampWorldX, this.trayY, 15779945, 10);
      this.tweens.add({
        targets: this.apostropheStamp,
        y: this.railY,
        duration: 200,
        ease: "Back.easeOut"
      });
      this.typesetter.setFrame(1);
      this.tweens.add({
        targets: this.typesetter,
        y: this.typesetter.y - 14,
        duration: 140,
        yoyo: true,
        ease: "Quad.easeOut"
      });
      this.streak += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      const mult = Math.min(5, 1 + Math.floor((this.streak - 1) / 2));
      const speedBonus = Math.round(this.timeRemaining / this.timeLimit * 50);
      const points = 100 * mult + speedBonus;
      this.score += points;
      this.papersPrinted += 1;
      this.papersInEdition += 1;
      this.updateHUD();
      this.syncWindowState();
      void updateRecords(this.score, this.papersPrinted, this.bestStreak);
      this.animatePrintedNewspaper(this.currentDef, points);
      const edition = this.getCurrentEdition();
      const shouldAdvance = this.editionIndex < EDITIONS.length - 1 && this.papersInEdition >= edition.papersRequired;
      this.time.delayedCall(1150, () => {
        if (this.phase === "gameover") return;
        if (shouldAdvance) {
          this.advanceEdition();
        } else {
          this.spawnNextWordPair();
        }
      });
    }
    animatePrintedNewspaper(def, points) {
      const sheet = this.add.container(this.pressX, this.trayY).setDepth(28);
      const img = this.add.image(0, 0, "newspaper_sheet").setScale(0.55);
      const plate = this.add.rectangle(0, 6, 178, 66, 16183003, 0.94).setStrokeStyle(2, 1775639);
      const headline = this.add.text(0, -6, def.contraction, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "34px",
        fontStyle: "bold",
        color: "#1b1817"
      }).setOrigin(0.5);
      const sub = this.add.text(0, 22, `${def.word1} + ${def.word2}  +${points}`, {
        fontFamily: "Space Mono, monospace",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#2d7d4f"
      }).setOrigin(0.5);
      sheet.add([img, plate, headline, sub]);
      sheet.setScale(0.35);
      this.tweens.add({
        targets: sheet,
        scale: 1,
        y: this.trayY - 24,
        duration: 260,
        ease: "Back.easeOut",
        onComplete: () => {
          this.time.delayedCall(460, () => {
            this.tweens.add({
              targets: sheet,
              x: this.stackGroup.x,
              y: this.stackGroup.y,
              scale: 0.35,
              angle: 12,
              alpha: 0.2,
              duration: 360,
              ease: "Cubic.easeIn",
              onComplete: () => {
                sheet.destroy();
                this.stackCountText.setText(`${this.papersPrinted} PRINTED`);
                this.tweens.add({
                  targets: this.stackGroup,
                  scale: this.stackGroup.scale * 1.1,
                  duration: 90,
                  yoyo: true
                });
              }
            });
          });
        }
      });
    }
    handleStampMisplaced() {
      this.tweens.add({
        targets: this.apostropheStamp,
        y: this.railY,
        duration: 180,
        ease: "Quad.easeOut"
      });
      this.ghostHintGroup.removeAll(true);
      const trueSlot = this.gapSlots[this.currentDef.correctGapIndex];
      if (trueSlot) {
        const gx = this.trayGroup.x + trueSlot.x;
        const gy = this.trayY;
        const ghostBg = this.add.rectangle(gx, gy, 36, 44, 15779945, 0.92).setStrokeStyle(2.5, 9184024);
        const ghostChar = this.add.text(gx, gy, this.currentDef.removedText, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "20px",
          fontStyle: "bold",
          color: "#4a1612"
        }).setOrigin(0.5);
        const arrow = this.add.text(gx, gy - 38, "HERE!", {
          fontFamily: "Space Mono, monospace",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#f0c869",
          backgroundColor: "#4a1612",
          padding: { x: 4, y: 2 }
        }).setOrigin(0.5);
        this.ghostHintGroup.add([ghostBg, ghostChar, arrow]);
        this.ghostHintGroup.setDepth(26);
      }
      const hint = `The "${this.currentDef.removedText}" was removed here \u2192 ${this.currentDef.contraction}`;
      this.triggerJam(hint, "place_apostrophe");
    }
    triggerJam(message, resumePhase) {
      this.preJamPhase = resumePhase;
      this.phase = "jammed";
      this.streak = 0;
      this.gearTintTimer = 1;
      sound.playJam();
      this.cameras.main.shake(180, 7e-3);
      this.typesetter.setFrame(2);
      this.gearLeft.setTint(14239803);
      this.gearRight.setTint(14239803);
      this.actionGroup.setVisible(false);
      this.jamMessageText.setText(message);
      this.jamGroup.setVisible(true);
      this.updateHUD();
      this.updateStepBanner();
      this.syncWindowState();
    }
    clearJam() {
      if (this.phase !== "jammed") return;
      sound.playUnjam();
      this.jamGroup.setVisible(false);
      this.ghostHintGroup.removeAll(true);
      this.gearLeft.clearTint();
      this.gearRight.clearTint();
      this.typesetter.setFrame(0);
      for (const b of this.letterBlocks) {
        if (!b.ejected) {
          b.bg.setFillStyle(3880758);
        }
      }
      this.phase = this.preJamPhase;
      if (this.phase === "place_apostrophe") {
        this.actionGroup.setVisible(true);
        this.moveStampToGap(this.selectedGapIndex, false);
      }
      this.updateStepBanner();
      this.syncWindowState();
    }
    spawnInkSmudge() {
      this.smudgeGroup.removeAll(true);
      const sx = this.pressX + import_phaser2.default.Math.Between(-150, 150) * this.pressScale;
      const sy = this.trayY - 58 * this.pressScale;
      const blot = this.add.container(sx, sy).setDepth(24);
      const c1 = this.add.circle(0, 0, 26, 1315348, 0.88);
      const c2 = this.add.circle(16, -8, 14, 1315348, 0.85);
      const c3 = this.add.circle(-14, 10, 12, 1315348, 0.85);
      const wipeTxt = this.add.text(0, 0, "WIPE", {
        fontFamily: "Space Mono, monospace",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#f0c869"
      }).setOrigin(0.5);
      blot.add([c1, c2, c3, wipeTxt]);
      blot.setSize(62, 52);
      blot.setInteractive({ useHandCursor: true });
      blot.on("pointerdown", () => {
        sound.playTick();
        this.score += 25;
        this.updateHUD();
        this.spawnSparks(sx, sy, 16183003, 6);
        blot.destroy();
      });
      this.smudgeGroup.add(blot);
    }
    advanceEdition() {
      this.editionIndex = Math.min(this.editionIndex + 1, EDITIONS.length - 1);
      this.papersInEdition = 0;
      this.deckQueue = [];
      this.phase = "edition_up";
      const ed = this.getCurrentEdition();
      sound.playEdition();
      this.editionBannerTitle.setText(`${ed.name.toUpperCase()}!`);
      this.editionBannerSub.setText(ed.subtitle);
      this.editionBanner.setVisible(true).setScale(0.5);
      this.tweens.add({
        targets: this.editionBanner,
        scale: 1,
        duration: 280,
        ease: "Back.easeOut"
      });
      this.updateHUD();
      this.time.delayedCall(1550, () => {
        this.editionBanner.setVisible(false);
        if (this.phase !== "gameover") {
          this.spawnNextWordPair();
        }
      });
    }
    handleTimeOut() {
      sound.playJam();
      this.lives -= 1;
      this.streak = 0;
      this.cameras.main.shake(180, 8e-3);
      this.typesetter.setFrame(2);
      this.updateHUD();
      this.syncWindowState();
      if (this.lives <= 0) {
        this.triggerGameOver();
      } else {
        this.spawnNextWordPair();
      }
    }
    triggerGameOver() {
      this.phase = "gameover";
      this.actionGroup.setVisible(false);
      this.jamGroup.setVisible(false);
      this.apostropheStamp.setVisible(false);
      this.stampGlow.setVisible(false);
      void updateRecords(this.score, this.papersPrinted, this.bestStreak).then(() => {
        this.renderGameOverCard();
      });
      this.renderGameOverCard();
      this.syncWindowState();
    }
    renderGameOverCard() {
      this.gameOverGroup.removeAll(true);
      const w = this.scale.width;
      const h = this.scale.height;
      const backdrop = this.add.rectangle(w / 2, h / 2, w, h, 1051142, 0.72);
      const cardScale = import_phaser2.default.Math.Clamp(Math.min((w - 32) / 480, (h - 32) / 360), 0.62, 1);
      const card = this.add.container(w / 2, h / 2).setScale(cardScale);
      const cardW = 460;
      const cardH = 336;
      const shadow = this.add.rectangle(4, 6, cardW, cardH, 656900, 0.7);
      const paper = this.add.rectangle(0, 0, cardW, cardH, 16183003).setStrokeStyle(5, 3876376);
      const innerRule = this.add.rectangle(0, 0, cardW - 18, cardH - 18, 0, 0).setStrokeStyle(1.5, 9199130);
      const header = this.add.text(0, -124, "EXTRA! SHIFT COMPLETE!", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "30px",
        fontStyle: "bold",
        color: "#1b1817"
      }).setOrigin(0.5);
      const rule = this.add.rectangle(0, -96, cardW - 60, 2, 3876376);
      const records = getCachedRecords();
      const stats = this.add.text(
        0,
        -12,
        [
          `FINAL SCORE:  ${this.score}`,
          `BEST SCORE:   ${Math.max(records.bestScore, this.score)}`,
          `PAPERS PRINTED:  ${this.papersPrinted}`,
          `BEST STREAK:  x${Math.max(1, this.bestStreak)}`,
          `EDITION:  ${this.getCurrentEdition().name}`
        ].join("\n"),
        {
          fontFamily: "Space Mono, monospace",
          fontSize: "16px",
          fontStyle: "bold",
          color: "#2b1e16",
          align: "center",
          lineSpacing: 8
        }
      ).setOrigin(0.5);
      const playAgainBtn = this.add.container(0, 112);
      const bBg = this.add.rectangle(0, 0, 230, 56, 2981199).setStrokeStyle(3, 13935180);
      const bText = this.add.text(0, 1, "PLAY AGAIN", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "24px",
        fontStyle: "bold",
        color: "#f6eedb"
      }).setOrigin(0.5);
      playAgainBtn.add([bBg, bText]);
      playAgainBtn.setSize(230, 56);
      playAgainBtn.setInteractive({ useHandCursor: true });
      playAgainBtn.on("pointerover", () => bBg.setFillStyle(3642462));
      playAgainBtn.on("pointerout", () => bBg.setFillStyle(2981199));
      playAgainBtn.on("pointerdown", () => {
        sound.playBell();
        this.scene.restart();
      });
      card.add([shadow, paper, innerRule, header, rule, stats, playAgainBtn]);
      this.gameOverGroup.add([backdrop, card]);
      this.gameOverGroup.setVisible(true);
    }
    spawnSparks(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const p = this.add.circle(x, y, import_phaser2.default.Math.Between(3, 6), color, 0.95).setDepth(32);
        const angle = import_phaser2.default.Math.FloatBetween(0, Math.PI * 2);
        const dist = import_phaser2.default.Math.Between(24, 72);
        this.tweens.add({
          targets: p,
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist - 14,
          alpha: 0,
          scale: 0.2,
          duration: import_phaser2.default.Math.Between(240, 420),
          ease: "Quad.easeOut",
          onComplete: () => p.destroy()
        });
      }
    }
    updateStepBanner() {
      if (this.phase === "jammed") {
        this.hudStepBg.setStrokeStyle(2.5, 15232090);
        this.hudStepText.setText("PRESS JAMMED! Click UNJAM to clear.");
      } else if (this.phase === "place_apostrophe") {
        this.hudStepBg.setStrokeStyle(2.5, 5023339);
        this.hudStepText.setText("STEP 2: Place the apostrophe & STAMP!");
      } else {
        this.hudStepBg.setStrokeStyle(2, 13935180);
        const remaining = this.letterBlocks.filter((b) => b.isRedundant && !b.ejected).length;
        if (remaining > 1) {
          this.hudStepText.setText(`STEP 1: Pop out ${remaining} extra letters!`);
        } else {
          this.hudStepText.setText("STEP 1: Tap the extra letter to POP OUT!");
        }
      }
    }
    updateHUD() {
      const ed = this.getCurrentEdition();
      this.hudEditionText.setText(ed.name.toUpperCase());
      this.hudPapersText.setText(`PAPERS: ${this.papersPrinted}`);
      this.hudScoreText.setText(`SCORE ${this.score}`);
      const mult = Math.min(5, 1 + Math.floor(Math.max(0, this.streak - 1) / 2));
      this.hudStreakText.setText(`STREAK ${this.streak} (x${mult})`);
      for (let i = 0; i < this.lifeDots.length; i++) {
        this.lifeDots[i].setFillStyle(i < this.lives ? 5023339 : 4858653);
      }
    }
    handleKeyDown(ev) {
      if (ev.code === "KeyM") {
        this.toggleMute();
        return;
      }
      if (this.phase === "gameover") {
        if (ev.code === "Space" || ev.code === "Enter") {
          ev.preventDefault();
          sound.playBell();
          this.scene.restart();
        }
        return;
      }
      if (this.phase === "jammed") {
        if (ev.code === "Space" || ev.code === "Enter") {
          ev.preventDefault();
          this.clearJam();
        }
        return;
      }
      if (this.phase === "place_apostrophe") {
        if (ev.code === "ArrowLeft" || ev.code === "KeyA") {
          ev.preventDefault();
          this.moveStampToGap(this.selectedGapIndex - 1, true);
        } else if (ev.code === "ArrowRight" || ev.code === "KeyD") {
          ev.preventDefault();
          this.moveStampToGap(this.selectedGapIndex + 1, true);
        } else if (ev.code === "Space" || ev.code === "Enter") {
          ev.preventDefault();
          this.attemptStamp();
        }
      }
    }
    pollGamepad(time) {
      if (typeof navigator === "undefined" || !navigator.getGamepads) return;
      if (time - this.lastGamepadTime < 180) return;
      const pads = navigator.getGamepads();
      const pad = pads?.[0];
      if (!pad) return;
      const left = pad.axes[0] < -0.5 || pad.buttons[14]?.pressed;
      const right = pad.axes[0] > 0.5 || pad.buttons[15]?.pressed;
      const confirm = pad.buttons[0]?.pressed;
      if (this.phase === "place_apostrophe") {
        if (left) {
          this.lastGamepadTime = time;
          this.moveStampToGap(this.selectedGapIndex - 1, true);
        } else if (right) {
          this.lastGamepadTime = time;
          this.moveStampToGap(this.selectedGapIndex + 1, true);
        } else if (confirm) {
          this.lastGamepadTime = time;
          this.attemptStamp();
        }
      } else if (this.phase === "jammed" && confirm) {
        this.lastGamepadTime = time;
        this.clearJam();
      } else if (this.phase === "gameover" && confirm) {
        this.lastGamepadTime = time;
        this.scene.restart();
      }
    }
    layout(w, h) {
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
      this.vignette.setPosition(w / 2, h / 2).setSize(w, h);
      const compact = h < 480 || w < 720;
      const uiScale = import_phaser2.default.Math.Clamp(Math.min(w / 1180, h / 680), 0.54, 1);
      this.pressX = w * 0.5;
      this.pressY = h * (compact ? 0.52 : 0.53);
      this.pressScale = uiScale * (compact ? 0.92 : 1.02);
      this.pressFrame.setPosition(this.pressX, this.pressY).setScale(this.pressScale);
      const gearScale = this.pressScale * 0.48;
      this.gearLeft.setPosition(this.pressX - 184 * this.pressScale, this.pressY - 30 * this.pressScale).setScale(gearScale);
      this.gearRight.setPosition(this.pressX + 184 * this.pressScale, this.pressY - 30 * this.pressScale).setScale(gearScale);
      this.trayY = this.pressY + 26 * this.pressScale;
      this.railY = this.trayY - 76 * this.pressScale;
      this.conveyorGroup.setPosition(this.pressX, this.trayY + 46 * this.pressScale).setScale(this.pressScale);
      this.trayGroup.setPosition(this.pressX, this.trayY);
      this.apostropheStamp.setScale(this.pressScale * 0.28);
      if (this.phase === "place_apostrophe" && this.gapSlots[this.selectedGapIndex]) {
        const sx = this.trayGroup.x + this.gapSlots[this.selectedGapIndex].x;
        this.apostropheStamp.setPosition(sx, this.railY);
        this.stampGlow.setPosition(sx, this.railY);
      }
      const sideOffset = Math.min(w * 0.37, 390 * uiScale);
      this.typesetter.setPosition(this.pressX - sideOffset, h * (compact ? 0.9 : 0.85)).setScale(uiScale * (compact ? 0.44 : 0.56)).setVisible(w >= 680);
      this.stackGroup.setPosition(this.pressX + sideOffset, this.pressY + 62 * uiScale).setScale(uiScale * (compact ? 0.75 : 0.95)).setVisible(w >= 680);
      const bottomY = Math.min(h - 46, this.pressY + 220 * this.pressScale);
      const barScale = import_phaser2.default.Math.Clamp(Math.min((w - 24) / 440, uiScale * 1.05), 0.65, 1);
      this.actionGroup.setPosition(w / 2, bottomY).setScale(barScale);
      const jamScale = import_phaser2.default.Math.Clamp(Math.min((w - 24) / 560, uiScale * 1.05), 0.6, 1);
      this.jamGroup.setPosition(w / 2, bottomY - 4).setScale(jamScale);
      this.editionBanner.setPosition(w / 2, h * 0.46).setScale(barScale);
      const hudScale = import_phaser2.default.Math.Clamp(Math.min(w / 1e3, h / 540), 0.68, 1);
      this.hudLeft.setPosition(16, 14).setScale(hudScale);
      this.hudRight.setPosition(w - 16 - 208 * hudScale, 14).setScale(hudScale);
      const topCenterFits = w >= 860;
      this.hudCenter.setPosition(w / 2, topCenterFits ? 38 : 88 * hudScale + 12).setScale(hudScale);
      if (this.phase === "gameover") {
        this.renderGameOverCard();
      }
    }
    stepSimulation(dtSec) {
      const gearSpeed = this.phase === "jammed" ? 0 : this.phase === "rolling_in" ? 2.2 : 0.55 + this.editionIndex * 0.25;
      this.gearLeft.rotation += dtSec * gearSpeed;
      this.gearRight.rotation -= dtSec * gearSpeed;
      if (this.phase !== "jammed" && this.phase !== "gameover") {
        const beltSpeed = this.phase === "rolling_in" ? 220 : 28 + this.editionIndex * 14;
        this.beltOffset = (this.beltOffset + beltSpeed * dtSec) % 38;
        for (let i = 0; i < this.conveyorSlats.length; i++) {
          this.conveyorSlats[i].x = -260 + i * 38 + this.beltOffset;
        }
      }
      for (let i = this.flyingLetters.length - 1; i >= 0; i--) {
        const fl = this.flyingLetters[i];
        fl.vy += 980 * dtSec;
        fl.container.x += fl.vx * dtSec;
        fl.container.y += fl.vy * dtSec;
        fl.container.rotation += fl.rotSpeed * dtSec;
        fl.life -= dtSec;
        if (fl.life <= 0 || fl.container.y > this.scale.height + 80) {
          fl.container.destroy();
          this.flyingLetters.splice(i, 1);
        }
      }
      if (this.phase === "eject_letters" || this.phase === "place_apostrophe") {
        this.timeRemaining = Math.max(0, this.timeRemaining - dtSec);
        const ratio = this.timeLimit > 0 ? this.timeRemaining / this.timeLimit : 0;
        this.timerBarFill.width = Math.max(2, (this.timerBarWidth - 4) * ratio);
        if (ratio > 0.45) {
          this.timerBarFill.setFillStyle(5023339);
        } else if (ratio > 0.22) {
          this.timerBarFill.setFillStyle(15049278);
        } else {
          this.timerBarFill.setFillStyle(14239803);
        }
        if (this.timeRemaining <= 0) {
          this.handleTimeOut();
        }
      }
      this.syncWindowState();
    }
    syncWindowState() {
      if (!window.game) return;
      const ed = this.getCurrentEdition();
      window.game.state = {
        screen: this.phase === "gameover" ? "gameover" : "playing",
        phase: this.phase,
        score: this.score,
        lives: this.lives,
        streak: this.streak,
        bestStreak: this.bestStreak,
        papersPrinted: this.papersPrinted,
        editionIndex: this.editionIndex,
        editionName: ed.name,
        currentWordPair: this.currentDef ? `${this.currentDef.word1} + ${this.currentDef.word2}` : "",
        targetContraction: this.currentDef ? this.currentDef.contraction : "",
        selectedGapIndex: this.selectedGapIndex,
        correctGapIndex: this.currentDef ? this.currentDef.correctGapIndex : 0,
        timeRemaining: Math.round(this.timeRemaining * 10) / 10,
        isJammed: this.phase === "jammed",
        player: { x: Math.round(this.pressX), y: Math.round(this.pressY) }
      };
    }
    update(time, delta) {
      const dtSec = Math.min(0.1, delta / 1e3);
      this.pollGamepad(time);
      this.stepSimulation(dtSec);
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var TitleScene = class extends import_phaser3.default.Scene {
    bg;
    gearLeft;
    gearRight;
    press;
    typesetter;
    newspaper;
    vignette;
    titleGroup;
    startBtn;
    muteBtn;
    muteLabel;
    dustMotes = [];
    starting = false;
    constructor() {
      super({ key: "TitleScene" });
    }
    create() {
      this.starting = false;
      this.dustMotes = [];
      this.bg = this.add.image(0, 0, "printshop_bg").setOrigin(0.5);
      this.vignette = this.add.rectangle(0, 0, 100, 100, 1445642, 0.32).setOrigin(0.5);
      this.gearLeft = this.add.image(0, 0, "brass_gear").setOrigin(0.5);
      this.gearRight = this.add.image(0, 0, "brass_gear").setOrigin(0.5);
      this.press = this.add.image(0, 0, "press_frame").setOrigin(0.5);
      this.typesetter = this.add.sprite(0, 0, "typesetter", 0).setOrigin(0.5, 1);
      this.newspaper = this.add.image(0, 0, "newspaper_sheet").setOrigin(0.5);
      for (let i = 0; i < 16; i++) {
        const mote = this.add.circle(
          import_phaser3.default.Math.Between(0, this.scale.width),
          import_phaser3.default.Math.Between(0, this.scale.height),
          import_phaser3.default.Math.Between(2, 4),
          16110727,
          import_phaser3.default.Math.FloatBetween(0.18, 0.45)
        );
        this.dustMotes.push({
          sprite: mote,
          speedY: import_phaser3.default.Math.FloatBetween(6, 16),
          phase: import_phaser3.default.Math.FloatBetween(0, Math.PI * 2)
        });
      }
      this.buildTitleUI();
      this.layout(this.scale.width, this.scale.height);
      const onResize = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      const onKeyDown = (ev) => {
        if (ev.code === "Space" || ev.code === "Enter") {
          ev.preventDefault();
          this.beginGame();
        } else if (ev.code === "KeyM") {
          this.handleToggleMute();
        }
      };
      this.input.keyboard?.on("keydown", onKeyDown);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        this.input.keyboard?.off("keydown", onKeyDown);
      });
      if (window.game) {
        window.game.state.screen = "title";
        window.game.state.phase = "rolling_in";
      }
    }
    buildTitleUI() {
      const records = getCachedRecords();
      const isCoarse = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
      this.titleGroup = this.add.container(0, 0);
      const cardW = 540;
      const cardH = records.bestScore > 0 ? 228 : 196;
      const shadow = this.add.rectangle(4, 6, cardW, cardH, 919814, 0.55);
      const outerBrass = this.add.rectangle(0, 0, cardW, cardH, 2825750, 0.94).setStrokeStyle(4, 13935180);
      const innerTrim = this.add.rectangle(0, 0, cardW - 14, cardH - 14, 0, 0).setStrokeStyle(1.5, 9397798);
      const kicker = this.add.text(0, -cardH / 2 + 24, "\u2605  THE DAILY CONTRACTION WORKSHOP  \u2605", {
        fontFamily: "Space Mono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#f0c869"
      }).setOrigin(0.5);
      const title = this.add.text(0, -cardH / 2 + 64, "APOSTROPHE TYPE PRESS", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "36px",
        fontStyle: "bold",
        color: "#f6eedb",
        stroke: "#1a110b",
        strokeThickness: 5
      }).setOrigin(0.5);
      const divider = this.add.rectangle(0, -cardH / 2 + 95, cardW - 70, 2, 13935180, 0.7);
      const instructions = this.add.text(
        0,
        -cardH / 2 + 128,
        isCoarse ? "1. Tap extra letters to POP them out!\n2. Slide & STAMP the apostrophe in the gap!" : "1. Click extra letters to POP them out!\n2. Slide & STAMP the apostrophe in the gap!",
        {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "18px",
          color: "#eddcc0",
          align: "center",
          lineSpacing: 4
        }
      ).setOrigin(0.5);
      this.titleGroup.add([shadow, outerBrass, innerTrim, kicker, title, divider, instructions]);
      if (records.bestScore > 0) {
        const recordText = this.add.text(
          0,
          cardH / 2 - 26,
          `BEST SCORE: ${records.bestScore}   \u2022   PAPERS PRINTED: ${records.bestPapers}`,
          {
            fontFamily: "Space Mono, monospace",
            fontSize: "13px",
            fontStyle: "bold",
            color: "#f0c869"
          }
        ).setOrigin(0.5);
        this.titleGroup.add(recordText);
      }
      this.startBtn = this.add.container(0, 0);
      const btnW = 264;
      const btnH = 62;
      const btnShadow = this.add.rectangle(0, 5, btnW, btnH, 1313798, 0.7);
      const btnBg = this.add.rectangle(0, 0, btnW, btnH, 13208108).setStrokeStyle(3, 16441498);
      const btnHighlight = this.add.rectangle(0, -btnH / 2 + 8, btnW - 16, 10, 16508587, 0.25);
      const btnText = this.add.text(0, 1, "START PRESS", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "26px",
        fontStyle: "bold",
        color: "#1e1208"
      }).setOrigin(0.5);
      this.startBtn.add([btnShadow, btnBg, btnHighlight, btnText]);
      this.startBtn.setSize(btnW, btnH);
      this.startBtn.setInteractive({ useHandCursor: true });
      this.startBtn.on("pointerover", () => {
        btnBg.setFillStyle(14458940);
        this.tweens.add({ targets: this.startBtn, scale: 1.04, duration: 100 });
      });
      this.startBtn.on("pointerout", () => {
        btnBg.setFillStyle(13208108);
        this.tweens.add({ targets: this.startBtn, scale: 1, duration: 100 });
      });
      this.startBtn.on("pointerdown", () => {
        this.beginGame();
      });
      this.tweens.add({
        targets: btnHighlight,
        alpha: { from: 0.18, to: 0.42 },
        duration: 900,
        yoyo: true,
        repeat: -1
      });
      this.muteBtn = this.add.container(0, 0);
      const muteBg = this.add.rectangle(0, 0, 48, 48, 2825750, 0.9).setStrokeStyle(2, 13935180);
      this.muteLabel = this.add.text(0, 0, sound.isMuted() ? "OFF" : "SFX", {
        fontFamily: "Space Mono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: sound.isMuted() ? "#b98968" : "#f0c869"
      }).setOrigin(0.5);
      this.muteBtn.add([muteBg, this.muteLabel]);
      this.muteBtn.setSize(48, 48);
      this.muteBtn.setInteractive({ useHandCursor: true });
      this.muteBtn.on("pointerdown", () => this.handleToggleMute());
    }
    handleToggleMute() {
      const muted = sound.toggleMute();
      this.muteLabel.setText(muted ? "OFF" : "SFX");
      this.muteLabel.setColor(muted ? "#b98968" : "#f0c869");
    }
    beginGame() {
      if (this.starting) return;
      this.starting = true;
      sound.unlockAndStartBgm();
      sound.playBell();
      this.scene.start("PlayScene");
    }
    layout(w, h) {
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
      this.vignette.setPosition(w / 2, h / 2).setSize(w, h);
      const compact = h < 480 || w < 700;
      const uiScale = import_phaser3.default.Math.Clamp(Math.min(w / 1024, h / 640), 0.62, 1.05);
      const benchY = h * (compact ? 0.78 : 0.74);
      const pressScale = uiScale * (compact ? 0.66 : 0.78);
      this.press.setPosition(w * 0.5, benchY).setScale(pressScale);
      const gearScale = pressScale * 0.48;
      this.gearLeft.setPosition(this.press.x - 175 * pressScale, this.press.y - 35 * pressScale).setScale(gearScale);
      this.gearRight.setPosition(this.press.x + 175 * pressScale, this.press.y - 35 * pressScale).setScale(gearScale);
      const sideOffset = Math.min(w * 0.34, 340 * uiScale);
      this.typesetter.setPosition(w * 0.5 - sideOffset, h * (compact ? 0.9 : 0.85)).setScale(uiScale * (compact ? 0.48 : 0.6)).setVisible(w >= 540);
      this.newspaper.setPosition(w * 0.5 + sideOffset, benchY + 28 * uiScale).setScale(uiScale * (compact ? 0.42 : 0.54)).setVisible(w >= 540);
      const titleScale = import_phaser3.default.Math.Clamp(Math.min((w - 32) / 560, h * 0.46 / 228), 0.55, 1);
      this.titleGroup.setPosition(w / 2, h * (compact ? 0.3 : 0.31)).setScale(titleScale);
      const btnScale = import_phaser3.default.Math.Clamp(uiScale, 0.75, 1.05);
      this.startBtn.setPosition(w / 2, h * (compact ? 0.76 : 0.73)).setScale(btnScale);
      this.muteBtn.setPosition(w - 40, 38);
    }
    update(_time, delta) {
      const dt = delta / 1e3;
      this.gearLeft.rotation += dt * 0.45;
      this.gearRight.rotation -= dt * 0.45;
      for (const m of this.dustMotes) {
        m.sprite.y -= m.speedY * dt;
        m.sprite.x += Math.sin(_time * 1e-3 + m.phase) * 8 * dt;
        if (m.sprite.y < -10) {
          m.sprite.y = this.scale.height + 10;
          m.sprite.x = import_phaser3.default.Math.Between(0, this.scale.width);
        }
      }
    }
  };

  // src/main.ts
  var config = {
    type: import_phaser4.default.AUTO,
    parent: "game-container",
    backgroundColor: "#1c140f",
    scale: {
      mode: import_phaser4.default.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
      autoCenter: import_phaser4.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      pixelArt: false
    },
    scene: [BootScene, TitleScene, PlayScene]
  };
  var phaserGame = new import_phaser4.default.Game(config);
  phaserGame.events.once(import_phaser4.default.Core.Events.READY, () => {
    const canvas = phaserGame.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    }
  });
  var handle = {
    state: {
      screen: "title",
      phase: "rolling_in",
      score: 0,
      lives: 3,
      streak: 0,
      bestStreak: 0,
      papersPrinted: 0,
      editionIndex: 0,
      editionName: "Morning Edition",
      currentWordPair: "",
      targetContraction: "",
      selectedGapIndex: 0,
      correctGapIndex: 0,
      timeRemaining: 28,
      isJammed: false,
      player: { x: 0, y: 0 }
    },
    sim(seconds) {
      const play = phaserGame.scene.getScene("PlayScene");
      if (play && phaserGame.scene.isActive("PlayScene")) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          play.stepSimulation(dt);
        }
      }
    },
    pause() {
      phaserGame.scene.scenes.forEach((s) => {
        if (s.scene.isActive()) s.scene.pause();
      });
    },
    resume() {
      phaserGame.scene.scenes.forEach((s) => {
        if (s.scene.isPaused()) s.scene.resume();
      });
    },
    startGame() {
      const title = phaserGame.scene.getScene("TitleScene");
      if (title && phaserGame.scene.isActive("TitleScene")) {
        title.beginGame();
      } else if (!phaserGame.scene.isActive("PlayScene")) {
        phaserGame.scene.start("PlayScene");
      }
    }
  };
  window.game = handle;
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLW81ZnBZdi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8vc291bmQudHMiLCAiLi4vc3JjL3N0b3JhZ2UudHMiLCAiLi4vc3JjL3NjZW5lcy9QbGF5U2NlbmUudHMiLCAiLi4vc3JjL2RhdGEvY29udHJhY3Rpb25zLnRzIiwgIi4uL3NyYy9zY2VuZXMvVGl0bGVTY2VuZS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBCb290U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Cb290U2NlbmUnO1xuaW1wb3J0IHsgUGxheVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvUGxheVNjZW5lJztcbmltcG9ydCB7IFRpdGxlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UaXRsZVNjZW5lJztcbmltcG9ydCB0eXBlIHsgR2FtZUhhbmRsZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gIHR5cGU6IFBoYXNlci5BVVRPLFxuICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gIGJhY2tncm91bmRDb2xvcjogJyMxYzE0MGYnLFxuICBzY2FsZToge1xuICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gIH0sXG4gIHJlbmRlcjoge1xuICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgcGl4ZWxBcnQ6IGZhbHNlLFxuICB9LFxuICBzY2VuZTogW0Jvb3RTY2VuZSwgVGl0bGVTY2VuZSwgUGxheVNjZW5lXSxcbn07XG5cbmNvbnN0IHBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG5waGFzZXJHYW1lLmV2ZW50cy5vbmNlKFBoYXNlci5Db3JlLkV2ZW50cy5SRUFEWSwgKCkgPT4ge1xuICBjb25zdCBjYW52YXMgPSBwaGFzZXJHYW1lLmNhbnZhcztcbiAgaWYgKGNhbnZhcykge1xuICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICB9KTtcbiAgfVxufSk7XG5cbi8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgaW5zcGVjdGlvbiAmIHBsYXl0ZXN0aW5nXG5jb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gIHN0YXRlOiB7XG4gICAgc2NyZWVuOiAndGl0bGUnLFxuICAgIHBoYXNlOiAncm9sbGluZ19pbicsXG4gICAgc2NvcmU6IDAsXG4gICAgbGl2ZXM6IDMsXG4gICAgc3RyZWFrOiAwLFxuICAgIGJlc3RTdHJlYWs6IDAsXG4gICAgcGFwZXJzUHJpbnRlZDogMCxcbiAgICBlZGl0aW9uSW5kZXg6IDAsXG4gICAgZWRpdGlvbk5hbWU6ICdNb3JuaW5nIEVkaXRpb24nLFxuICAgIGN1cnJlbnRXb3JkUGFpcjogJycsXG4gICAgdGFyZ2V0Q29udHJhY3Rpb246ICcnLFxuICAgIHNlbGVjdGVkR2FwSW5kZXg6IDAsXG4gICAgY29ycmVjdEdhcEluZGV4OiAwLFxuICAgIHRpbWVSZW1haW5pbmc6IDI4LFxuICAgIGlzSmFtbWVkOiBmYWxzZSxcbiAgICBwbGF5ZXI6IHsgeDogMCwgeTogMCB9LFxuICB9LFxuICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcGxheSA9IHBoYXNlckdhbWUuc2NlbmUuZ2V0U2NlbmUoJ1BsYXlTY2VuZScpIGFzIFBsYXlTY2VuZSB8IHVuZGVmaW5lZDtcbiAgICBpZiAocGxheSAmJiBwaGFzZXJHYW1lLnNjZW5lLmlzQWN0aXZlKCdQbGF5U2NlbmUnKSkge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgcGxheS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICB9XG4gICAgfVxuICB9LFxuICBwYXVzZSgpOiB2b2lkIHtcbiAgICBwaGFzZXJHYW1lLnNjZW5lLnNjZW5lcy5mb3JFYWNoKChzKSA9PiB7XG4gICAgICBpZiAocy5zY2VuZS5pc0FjdGl2ZSgpKSBzLnNjZW5lLnBhdXNlKCk7XG4gICAgfSk7XG4gIH0sXG4gIHJlc3VtZSgpOiB2b2lkIHtcbiAgICBwaGFzZXJHYW1lLnNjZW5lLnNjZW5lcy5mb3JFYWNoKChzKSA9PiB7XG4gICAgICBpZiAocy5zY2VuZS5pc1BhdXNlZCgpKSBzLnNjZW5lLnJlc3VtZSgpO1xuICAgIH0pO1xuICB9LFxuICBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgY29uc3QgdGl0bGUgPSBwaGFzZXJHYW1lLnNjZW5lLmdldFNjZW5lKCdUaXRsZVNjZW5lJykgYXMgVGl0bGVTY2VuZSB8IHVuZGVmaW5lZDtcbiAgICBpZiAodGl0bGUgJiYgcGhhc2VyR2FtZS5zY2VuZS5pc0FjdGl2ZSgnVGl0bGVTY2VuZScpKSB7XG4gICAgICB0aXRsZS5iZWdpbkdhbWUoKTtcbiAgICB9IGVsc2UgaWYgKCFwaGFzZXJHYW1lLnNjZW5lLmlzQWN0aXZlKCdQbGF5U2NlbmUnKSkge1xuICAgICAgcGhhc2VyR2FtZS5zY2VuZS5zdGFydCgnUGxheVNjZW5lJyk7XG4gICAgfVxuICB9LFxufTtcblxud2luZG93LmdhbWUgPSBoYW5kbGU7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgc291bmQgfSBmcm9tICcuLi9hdWRpby9zb3VuZCc7XG5pbXBvcnQgeyBoeWRyYXRlUmVjb3JkcyB9IGZyb20gJy4uL3N0b3JhZ2UnO1xuXG5leHBvcnQgY2xhc3MgQm9vdFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdCb290U2NlbmUnIH0pO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5yZWN0YW5nbGUod2lkdGggLyAyLCBoZWlnaHQgLyAyLCB3aWR0aCwgaGVpZ2h0LCAweDFlMTUxMCk7XG4gICAgYmcuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBiYXJXID0gTWF0aC5taW4oMzIwLCB3aWR0aCAqIDAuNik7XG4gICAgY29uc3QgYmFyQmcgPSB0aGlzLmFkZC5yZWN0YW5nbGUod2lkdGggLyAyLCBoZWlnaHQgLyAyICsgMTIsIGJhclcsIDE0LCAweDNhMjgxZCk7XG4gICAgYmFyQmcuc2V0U3Ryb2tlU3R5bGUoMiwgMHhkNGEyNGMpO1xuICAgIGNvbnN0IGJhckZpbGwgPSB0aGlzLmFkZC5yZWN0YW5nbGUoXG4gICAgICB3aWR0aCAvIDIgLSBiYXJXIC8gMiArIDIsXG4gICAgICBoZWlnaHQgLyAyICsgMTIsXG4gICAgICA0LFxuICAgICAgMTAsXG4gICAgICAweGYwYzg2OVxuICAgICk7XG4gICAgYmFyRmlsbC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMuYWRkXG4gICAgICAudGV4dCh3aWR0aCAvIDIsIGhlaWdodCAvIDIgLSAyMiwgJ1dBUk1JTkcgVVAgVEhFIFBSRVNTLi4uJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y2ZWVkYicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5sb2FkLm9uKCdwcm9ncmVzcycsICh2YWx1ZTogbnVtYmVyKSA9PiB7XG4gICAgICBiYXJGaWxsLndpZHRoID0gTWF0aC5tYXgoNCwgKGJhclcgLSA0KSAqIHZhbHVlKTtcbiAgICB9KTtcblxuICAgIHRoaXMubG9hZC5pbWFnZSgncHJpbnRzaG9wX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9wcmludHNob3BfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwcmVzc19mcmFtZScsICdhc3NldHMvc3ByaXRlcy9wcmVzc19mcmFtZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JyYXNzX2dlYXInLCAnYXNzZXRzL3Nwcml0ZXMvYnJhc3NfZ2Vhci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Fwb3N0cm9waGVfc3RhbXAnLCAnYXNzZXRzL3Nwcml0ZXMvYXBvc3Ryb3BoZV9zdGFtcC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ25ld3NwYXBlcl9zaGVldCcsICdhc3NldHMvc3ByaXRlcy9uZXdzcGFwZXJfc2hlZXQucG5nJyk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCd0eXBlc2V0dGVyJywgJ2Fzc2V0cy9zcHJpdGVzL3R5cGVzZXR0ZXJfc2hlZXRfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgY29uc3QgYXVkaW9Qcm9taXNlID0gc291bmQucHJlbG9hZCgpO1xuICAgIGNvbnN0IHJlY29yZHNQcm9taXNlID0gaHlkcmF0ZVJlY29yZHMoKTtcbiAgICBjb25zdCBmb250c1Byb21pc2UgPVxuICAgICAgdHlwZW9mIGRvY3VtZW50ICE9PSAndW5kZWZpbmVkJyAmJiBkb2N1bWVudC5mb250cz8ucmVhZHlcbiAgICAgICAgPyBkb2N1bWVudC5mb250cy5yZWFkeS5jYXRjaCgoKSA9PiB1bmRlZmluZWQpXG4gICAgICAgIDogUHJvbWlzZS5yZXNvbHZlKCk7XG5cbiAgICAvLyBXYWl0IGJyaWVmbHkgZm9yIGZvbnRzICYgcmVjb3JkcyAoY2FwcGVkIHNvIGJvb3QgbmV2ZXIgaGFuZ3MpXG4gICAgY29uc3QgdGltZW91dCA9IG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiB7XG4gICAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoNjAwLCAoKSA9PiByZXNvbHZlKCkpO1xuICAgIH0pO1xuXG4gICAgUHJvbWlzZS5yYWNlKFtQcm9taXNlLmFsbChbYXVkaW9Qcm9taXNlLCByZWNvcmRzUHJvbWlzZSwgZm9udHNQcm9taXNlXSksIHRpbWVvdXRdKS50aGVuKFxuICAgICAgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY2VuZS5pc0FjdGl2ZSgnQm9vdFNjZW5lJykpIHtcbiAgICAgICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdUaXRsZVNjZW5lJyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICApO1xuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IFRSQUNLUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9wcmludHNob3AubXAzJyxcbiAgY2xhbms6ICdhc3NldHMvYXVkaW8vc2Z4X2NsYW5rLndhdicsXG4gIHNxdWVlemU6ICdhc3NldHMvYXVkaW8vc2Z4X3NxdWVlemUud2F2JyxcbiAgc3RhbXA6ICdhc3NldHMvYXVkaW8vc2Z4X3N0YW1wLndhdicsXG4gIGJlbGw6ICdhc3NldHMvYXVkaW8vc2Z4X2JlbGwud2F2JyxcbiAgamFtOiAnYXNzZXRzL2F1ZGlvL3NmeF9qYW0ud2F2JyxcbiAgdW5qYW06ICdhc3NldHMvYXVkaW8vc2Z4X3VuamFtLndhdicsXG4gIHRpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X3RpY2sud2F2JyxcbiAgZWRpdGlvbjogJ2Fzc2V0cy9hdWRpby9zZnhfZWRpdGlvbi53YXYnLFxufTtcblxuY2xhc3MgU291bmRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBhdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICBiZ21Wb2x1bWU6IDAuMzYsXG4gICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgIG11dGVTdG9yYWdlS2V5OiAnYXBvc3Ryb3BoZV9wcmVzc19tdXRlZCcsXG4gICAgZGVmYXVsdFNmeE1pbkdhcE1zOiAzMCxcbiAgfSk7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbG9hZGluZ1Byb21pc2U6IFByb21pc2U8dm9pZD4gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICBpZiAoIXRoaXMubG9hZGluZ1Byb21pc2UpIHtcbiAgICAgIHRoaXMubG9hZGluZ1Byb21pc2UgPSB0aGlzLmF1ZGlvXG4gICAgICAgIC5sb2FkKFRSQUNLUylcbiAgICAgICAgLnRoZW4oKCkgPT4ge1xuICAgICAgICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICAgICAgfSlcbiAgICAgICAgLmNhdGNoKCgpID0+IHtcbiAgICAgICAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgICAgIH0pO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5sb2FkaW5nUHJvbWlzZTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHZvaWQgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSB7XG4gICAgICB2b2lkIHRoaXMucHJlbG9hZCgpLnRoZW4oKCkgPT4ge1xuICAgICAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzYsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIW11dGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB9XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgcGxheUNsYW5rKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xhbmsnLCB7IHZvbHVtZTogMC44LCBqaXR0ZXI6IDAuMDggfSk7XG4gIH1cblxuICBwbGF5U3F1ZWV6ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NxdWVlemUnLCB7IHZvbHVtZTogMC43Miwgaml0dGVyOiAwLjA0IH0pO1xuICB9XG5cbiAgcGxheVN0YW1wKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc3RhbXAnLCB7IHZvbHVtZTogMC44OCwgaml0dGVyOiAwLjAzIH0pO1xuICB9XG5cbiAgcGxheUJlbGwoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdiZWxsJywgeyB2b2x1bWU6IDAuNzUsIGppdHRlcjogMC4wMiB9KTtcbiAgfVxuXG4gIHBsYXlKYW0oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdqYW0nLCB7IHZvbHVtZTogMC43OCwgaml0dGVyOiAwLjA0IH0pO1xuICB9XG5cbiAgcGxheVVuamFtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndW5qYW0nLCB7IHZvbHVtZTogMC43OCwgaml0dGVyOiAwLjA0IH0pO1xuICB9XG5cbiAgcGxheVRpY2soKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd0aWNrJywgeyB2b2x1bWU6IDAuNTIsIGppdHRlcjogMC4wNiwgbWluR2FwTXM6IDI1IH0pO1xuICB9XG5cbiAgcGxheUVkaXRpb24oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdlZGl0aW9uJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgfVxufVxuXG5leHBvcnQgY29uc3Qgc291bmQgPSBuZXcgU291bmRDb250cm9sbGVyKCk7XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB0eXBlIHsgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnYXBvc3Ryb3BoZV9wcmVzc19yZWNvcmRzJztcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGJlc3RTY29yZTogMCxcbiAgYmVzdFBhcGVyczogMCxcbiAgYmVzdFN0cmVhazogMCxcbn07XG5cbmxldCBjYWNoZWRSZWNvcmRzOiBTYXZlRGF0YSA9IHsgLi4uREVGQVVMVF9TQVZFIH07XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBoeWRyYXRlUmVjb3JkcygpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZURhdGE+IHwgbnVsbD4oU0FWRV9LRVksIG51bGwpO1xuICAgIGlmIChyYXcgJiYgdHlwZW9mIHJhdyA9PT0gJ29iamVjdCcpIHtcbiAgICAgIGNhY2hlZFJlY29yZHMgPSB7XG4gICAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICAgIGJlc3RTY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdy5iZXN0U2NvcmUpID8gTWF0aC5tYXgoMCwgcmF3LmJlc3RTY29yZSEpIDogMCxcbiAgICAgICAgYmVzdFBhcGVyczogTnVtYmVyLmlzRmluaXRlKHJhdy5iZXN0UGFwZXJzKSA/IE1hdGgubWF4KDAsIHJhdy5iZXN0UGFwZXJzISkgOiAwLFxuICAgICAgICBiZXN0U3RyZWFrOiBOdW1iZXIuaXNGaW5pdGUocmF3LmJlc3RTdHJlYWspID8gTWF0aC5tYXgoMCwgcmF3LmJlc3RTdHJlYWshKSA6IDAsXG4gICAgICB9O1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgY2FjaGVkUmVjb3JkcyA9IHsgLi4uREVGQVVMVF9TQVZFIH07XG4gIH1cbiAgcmV0dXJuIHsgLi4uY2FjaGVkUmVjb3JkcyB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0Q2FjaGVkUmVjb3JkcygpOiBTYXZlRGF0YSB7XG4gIHJldHVybiB7IC4uLmNhY2hlZFJlY29yZHMgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHVwZGF0ZVJlY29yZHMoXG4gIHNjb3JlOiBudW1iZXIsXG4gIHBhcGVyczogbnVtYmVyLFxuICBzdHJlYWs6IG51bWJlclxuKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCBuZXh0OiBTYXZlRGF0YSA9IHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGJlc3RTY29yZTogTWF0aC5tYXgoY2FjaGVkUmVjb3Jkcy5iZXN0U2NvcmUsIHNjb3JlKSxcbiAgICBiZXN0UGFwZXJzOiBNYXRoLm1heChjYWNoZWRSZWNvcmRzLmJlc3RQYXBlcnMsIHBhcGVycyksXG4gICAgYmVzdFN0cmVhazogTWF0aC5tYXgoY2FjaGVkUmVjb3Jkcy5iZXN0U3RyZWFrLCBzdHJlYWspLFxuICB9O1xuICBjb25zdCBjaGFuZ2VkID1cbiAgICBuZXh0LmJlc3RTY29yZSAhPT0gY2FjaGVkUmVjb3Jkcy5iZXN0U2NvcmUgfHxcbiAgICBuZXh0LmJlc3RQYXBlcnMgIT09IGNhY2hlZFJlY29yZHMuYmVzdFBhcGVycyB8fFxuICAgIG5leHQuYmVzdFN0cmVhayAhPT0gY2FjaGVkUmVjb3Jkcy5iZXN0U3RyZWFrO1xuICBjYWNoZWRSZWNvcmRzID0gbmV4dDtcbiAgaWYgKGNoYW5nZWQpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgc2F2ZVN0YXRlKFNBVkVfS0VZLCBuZXh0KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSB0cmFuc2llbnQgc3RvcmFnZSBlcnJvcnNcbiAgICB9XG4gIH1cbiAgcmV0dXJuIHsgLi4uY2FjaGVkUmVjb3JkcyB9O1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IHNvdW5kIH0gZnJvbSAnLi4vYXVkaW8vc291bmQnO1xuaW1wb3J0IHsgRURJVElPTlMsIGdldENvbnRyYWN0aW9uc0ZvckVkaXRpb24gfSBmcm9tICcuLi9kYXRhL2NvbnRyYWN0aW9ucyc7XG5pbXBvcnQgeyBnZXRDYWNoZWRSZWNvcmRzLCB1cGRhdGVSZWNvcmRzIH0gZnJvbSAnLi4vc3RvcmFnZSc7XG5pbXBvcnQgdHlwZSB7IENvbnRyYWN0aW9uRGVmLCBFZGl0aW9uQ29uZmlnLCBQcmVzc1BoYXNlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgTGV0dGVyQmxvY2sge1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGJnOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBiZXZlbDogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgaGlnaGxpZ2h0OiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGNoYXI6IHN0cmluZztcbiAgd29yZFBhcnQ6IDEgfCAyO1xuICB3b3JkMkluZGV4OiBudW1iZXI7IC8vIC0xIGlmIHdvcmQxXG4gIGlzUmVkdW5kYW50OiBib29sZWFuO1xuICBlamVjdGVkOiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgR2FwU2xvdCB7XG4gIGluZGV4OiBudW1iZXI7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcGlsbGFyOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBnbG93OiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBtYXJrZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB4OiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBGbHlpbmdMZXR0ZXIge1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHJvdFNwZWVkOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFBsYXlTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIC8vIFZpc3VhbCBsYXllcnNcbiAgcHJpdmF0ZSBiZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB2aWduZXR0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgZ2VhckxlZnQhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZ2VhclJpZ2h0ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHByZXNzRnJhbWUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY29udmV5b3JHcm91cCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgY29udmV5b3JTbGF0czogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZVtdID0gW107XG4gIHByaXZhdGUgdGltZXJCYXJCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgdGltZXJCYXJGaWxsITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSB0aW1lckJhcldpZHRoID0gMzYwO1xuXG4gIHByaXZhdGUgdHlwZXNldHRlciE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgc3RhY2tHcm91cCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgc3RhY2tDb3VudFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBJbnRlcmFjdGl2ZSBwcmVzcyBwaWVjZXNcbiAgcHJpdmF0ZSB0cmF5R3JvdXAhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHBsdXNDbGFtcCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbGV0dGVyQmxvY2tzOiBMZXR0ZXJCbG9ja1tdID0gW107XG4gIHByaXZhdGUgZ2FwU2xvdHM6IEdhcFNsb3RbXSA9IFtdO1xuICBwcml2YXRlIGZseWluZ0xldHRlcnM6IEZseWluZ0xldHRlcltdID0gW107XG4gIHByaXZhdGUgYXBvc3Ryb3BoZVN0YW1wITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHN0YW1wR2xvdyE6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIHByaXZhdGUgZ2hvc3RIaW50R3JvdXAhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHNtdWRnZUdyb3VwITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBBY3Rpb24gYmFyIChQcmV2aWV3ICsgU3RhbXAgLyBVbmphbSlcbiAgcHJpdmF0ZSBhY3Rpb25Hcm91cCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgcHJldmlld1BsYXRlITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBwcmV2aWV3VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN0YW1wQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzdGFtcEJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcblxuICAvLyBKYW0gYmFubmVyXG4gIHByaXZhdGUgamFtR3JvdXAhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGphbU1lc3NhZ2VUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdW5qYW1CdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuXG4gIC8vIEVkaXRpb24tdXAgYmFubmVyXG4gIHByaXZhdGUgZWRpdGlvbkJhbm5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZWRpdGlvbkJhbm5lclRpdGxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZWRpdGlvbkJhbm5lclN1YiE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIEdhbWUgT3ZlciBvdmVybGF5XG4gIHByaXZhdGUgZ2FtZU92ZXJHcm91cCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG5cbiAgLy8gSFVEXG4gIHByaXZhdGUgaHVkTGVmdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgaHVkRWRpdGlvblRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWRQYXBlcnNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGlmZURvdHM6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmNbXSA9IFtdO1xuXG4gIHByaXZhdGUgaHVkQ2VudGVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBodWRTdGVwQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGh1ZFN0ZXBUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBodWRSaWdodCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgaHVkU2NvcmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkU3RyZWFrVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG11dGVCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG11dGVMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIEdhbWVwbGF5IHN0YXRlXG4gIHByaXZhdGUgcGhhc2U6IFByZXNzUGhhc2UgPSAncm9sbGluZ19pbic7XG4gIHByaXZhdGUgcHJlSmFtUGhhc2U6IFByZXNzUGhhc2UgPSAnZWplY3RfbGV0dGVycyc7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gMztcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIGJlc3RTdHJlYWsgPSAwO1xuICBwcml2YXRlIHBhcGVyc1ByaW50ZWQgPSAwO1xuICBwcml2YXRlIHBhcGVyc0luRWRpdGlvbiA9IDA7XG4gIHByaXZhdGUgZWRpdGlvbkluZGV4ID0gMDtcbiAgcHJpdmF0ZSBjdXJyZW50RGVmITogQ29udHJhY3Rpb25EZWY7XG4gIHByaXZhdGUgZGVja1F1ZXVlOiBDb250cmFjdGlvbkRlZltdID0gW107XG4gIHByaXZhdGUgc2VsZWN0ZWRHYXBJbmRleCA9IDA7XG4gIHByaXZhdGUgdGltZVJlbWFpbmluZyA9IDI4O1xuICBwcml2YXRlIHRpbWVMaW1pdCA9IDI4O1xuICBwcml2YXRlIGJlbHRPZmZzZXQgPSAwO1xuICBwcml2YXRlIGdlYXJUaW50VGltZXIgPSAwO1xuICBwcml2YXRlIGlzRHJhZ2dpbmdTdGFtcCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RHYW1lcGFkVGltZSA9IDA7XG5cbiAgLy8gTGF5b3V0IG1ldHJpY3NcbiAgcHJpdmF0ZSBwcmVzc1ggPSA2NDA7XG4gIHByaXZhdGUgcHJlc3NZID0gMzYwO1xuICBwcml2YXRlIHByZXNzU2NhbGUgPSAwLjg1O1xuICBwcml2YXRlIHRyYXlZID0gMzYwO1xuICBwcml2YXRlIHJhaWxZID0gMjMwO1xuICBwcml2YXRlIGJsb2NrVyA9IDU0O1xuICBwcml2YXRlIGJsb2NrSCA9IDY2O1xuICBwcml2YXRlIGJsb2NrR2FwID0gODtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1BsYXlTY2VuZScgfSk7XG4gIH1cblxuICBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMucGhhc2UgPSAncm9sbGluZ19pbic7XG4gICAgdGhpcy5wcmVKYW1QaGFzZSA9ICdlamVjdF9sZXR0ZXJzJztcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxpdmVzID0gMztcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5iZXN0U3RyZWFrID0gMDtcbiAgICB0aGlzLnBhcGVyc1ByaW50ZWQgPSAwO1xuICAgIHRoaXMucGFwZXJzSW5FZGl0aW9uID0gMDtcbiAgICB0aGlzLmVkaXRpb25JbmRleCA9IDA7XG4gICAgdGhpcy5kZWNrUXVldWUgPSBbXTtcbiAgICB0aGlzLnNlbGVjdGVkR2FwSW5kZXggPSAwO1xuICAgIHRoaXMubGV0dGVyQmxvY2tzID0gW107XG4gICAgdGhpcy5nYXBTbG90cyA9IFtdO1xuICAgIHRoaXMuZmx5aW5nTGV0dGVycyA9IFtdO1xuICAgIHRoaXMuY29udmV5b3JTbGF0cyA9IFtdO1xuICAgIHRoaXMubGlmZURvdHMgPSBbXTtcbiAgICB0aGlzLmlzRHJhZ2dpbmdTdGFtcCA9IGZhbHNlO1xuICAgIHRoaXMuZ2VhclRpbnRUaW1lciA9IDA7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcblxuICAgIC8vIEJhY2tncm91bmQgJiB3YXJtIHZpZ25ldHRlXG4gICAgdGhpcy5iZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdwcmludHNob3BfYmcnKS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnZpZ25ldHRlID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDAsIDEwMCwgMTAwLCAweDE1MGQwOCwgMC4yNCkuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyBTcGlubmluZyBicmFzcyBnZWFycyBmbGFua2luZyBwcmVzc1xuICAgIHRoaXMuZ2VhckxlZnQgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYnJhc3NfZ2VhcicpLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuZ2VhclJpZ2h0ID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2JyYXNzX2dlYXInKS5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIENvbnZleW9yIGJlbHQgYmVoaW5kL2luc2lkZSBwcmVzcyB3aW5kb3dcbiAgICB0aGlzLmJ1aWxkQ29udmV5b3IoKTtcblxuICAgIC8vIE1haW4gYnJhc3MgcHJlc3MgZnJhbWVcbiAgICB0aGlzLnByZXNzRnJhbWUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncHJlc3NfZnJhbWUnKS5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIFR5cGVzZXR0ZXIgY2hhcmFjdGVyIChsZWZ0KSAmIE5ld3NwYXBlciBzdGFjayAocmlnaHQpXG4gICAgdGhpcy50eXBlc2V0dGVyID0gdGhpcy5hZGQuc3ByaXRlKDAsIDAsICd0eXBlc2V0dGVyJywgMCkuc2V0T3JpZ2luKDAuNSwgMSk7XG4gICAgdGhpcy5idWlsZE5ld3NwYXBlclN0YWNrKCk7XG5cbiAgICAvLyBJbnRlcmFjdGl2ZSBjb250YWluZXJzIGluc2lkZSB0aGUgcHJlc3NcbiAgICB0aGlzLnRyYXlHcm91cCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmdob3N0SGludEdyb3VwID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMuc211ZGdlR3JvdXAgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG5cbiAgICAvLyBBcG9zdHJvcGhlIHN0YW1wIG9uIHRvcCByYWlsXG4gICAgdGhpcy5zdGFtcEdsb3cgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgMjYsIDB4ZjBjODY5LCAwLjIyKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmFwb3N0cm9waGVTdGFtcCA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ2Fwb3N0cm9waGVfc3RhbXAnKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuODgpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5hcG9zdHJvcGhlU3RhbXAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlLCBkcmFnZ2FibGU6IHRydWUgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKFxuICAgICAgJ2RyYWdzdGFydCcsXG4gICAgICAoX3BvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBvYmo6IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0KSA9PiB7XG4gICAgICAgIGlmIChvYmogPT09IHRoaXMuYXBvc3Ryb3BoZVN0YW1wICYmIHRoaXMucGhhc2UgPT09ICdwbGFjZV9hcG9zdHJvcGhlJykge1xuICAgICAgICAgIHRoaXMuaXNEcmFnZ2luZ1N0YW1wID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICk7XG4gICAgdGhpcy5pbnB1dC5vbihcbiAgICAgICdkcmFnJyxcbiAgICAgIChcbiAgICAgICAgX3BvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyLFxuICAgICAgICBvYmo6IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0LFxuICAgICAgICBkcmFnWDogbnVtYmVyXG4gICAgICApID0+IHtcbiAgICAgICAgaWYgKG9iaiA9PT0gdGhpcy5hcG9zdHJvcGhlU3RhbXAgJiYgdGhpcy5waGFzZSA9PT0gJ3BsYWNlX2Fwb3N0cm9waGUnKSB7XG4gICAgICAgICAgdGhpcy5zbmFwU3RhbXBUb05lYXJlc3RHYXAoZHJhZ1gpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgKTtcbiAgICB0aGlzLmlucHV0Lm9uKFxuICAgICAgJ2RyYWdlbmQnLFxuICAgICAgKF9wb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgb2JqOiBQaGFzZXIuR2FtZU9iamVjdHMuR2FtZU9iamVjdCkgPT4ge1xuICAgICAgICBpZiAob2JqID09PSB0aGlzLmFwb3N0cm9waGVTdGFtcCkge1xuICAgICAgICAgIHRoaXMuaXNEcmFnZ2luZ1N0YW1wID0gZmFsc2U7XG4gICAgICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdwbGFjZV9hcG9zdHJvcGhlJykge1xuICAgICAgICAgICAgdGhpcy5tb3ZlU3RhbXBUb0dhcCh0aGlzLnNlbGVjdGVkR2FwSW5kZXgsIHRydWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgICk7XG5cbiAgICAvLyBBY3Rpb24gYmFyLCBKYW0gcGFuZWwsIEVkaXRpb24gYmFubmVyLCBIVUQsIEdhbWVPdmVyXG4gICAgdGhpcy5idWlsZEFjdGlvbkJhcigpO1xuICAgIHRoaXMuYnVpbGRKYW1CYW5uZXIoKTtcbiAgICB0aGlzLmJ1aWxkRWRpdGlvbkJhbm5lcigpO1xuICAgIHRoaXMuYnVpbGRIVUQoKTtcbiAgICB0aGlzLmJ1aWxkR2FtZU92ZXJPdmVybGF5KCk7XG5cbiAgICAvLyBJbml0aWFsIGxheW91dFxuICAgIHRoaXMubGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIC8vIFJlc2l6ZSBsaXN0ZW5lciB3aXRoIGNsZWFuIHRlYXJkb3duXG4gICAgY29uc3Qgb25SZXNpemUgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgb25SZXNpemUpO1xuXG4gICAgLy8gS2V5Ym9hcmQgY29udHJvbHNcbiAgICBjb25zdCBvbktleURvd24gPSAoZXY6IEtleWJvYXJkRXZlbnQpID0+IHRoaXMuaGFuZGxlS2V5RG93bihldik7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24nLCBvbktleURvd24pO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgb25SZXNpemUpO1xuICAgICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub2ZmKCdrZXlkb3duJywgb25LZXlEb3duKTtcbiAgICB9KTtcblxuICAgIC8vIFNwYXduIGZpcnN0IHdvcmQgcGFpciFcbiAgICB0aGlzLnNwYXduTmV4dFdvcmRQYWlyKCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRDb252ZXlvcigpOiB2b2lkIHtcbiAgICB0aGlzLmNvbnZleW9yR3JvdXAgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgY29uc3QgYmVsdFcgPSA1MjA7XG4gICAgY29uc3QgYmVsdEggPSAyNjtcbiAgICBjb25zdCBiZWx0VHJhY2sgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCBiZWx0VywgYmVsdEgsIDB4MjYxYTE0KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDMsIDB4NzM1MjI1KTtcbiAgICB0aGlzLmNvbnZleW9yR3JvdXAuYWRkKGJlbHRUcmFjayk7XG5cbiAgICAvLyAxNCBhbmltYXRlZCB3b29kZW4gc2xhdHMgYWxvbmcgdGhlIGJlbHRcbiAgICB0aGlzLmNvbnZleW9yU2xhdHMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE0OyBpKyspIHtcbiAgICAgIGNvbnN0IHNsYXQgPSB0aGlzLmFkZC5yZWN0YW5nbGUoLWJlbHRXIC8gMiArIGkgKiAzOCwgMCwgMTIsIGJlbHRIIC0gNiwgMHg1YzNlMjYpO1xuICAgICAgdGhpcy5jb252ZXlvckdyb3VwLmFkZChzbGF0KTtcbiAgICAgIHRoaXMuY29udmV5b3JTbGF0cy5wdXNoKHNsYXQpO1xuICAgIH1cblxuICAgIC8vIENvbnZleW9yIHRpbWVyIGJhciBtb3VudGVkIG9uIGJyYXNzIHJhaWwgYmVuZWF0aCBiZWx0XG4gICAgdGhpcy50aW1lckJhcldpZHRoID0gMzYwO1xuICAgIHRoaXMudGltZXJCYXJCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDIyLCB0aGlzLnRpbWVyQmFyV2lkdGgsIDEwLCAweDFhMTEwYilcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweGI4ODYzNSk7XG4gICAgdGhpcy50aW1lckJhckZpbGwgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgtdGhpcy50aW1lckJhcldpZHRoIC8gMiArIDIsIDIyLCB0aGlzLnRpbWVyQmFyV2lkdGggLSA0LCA2LCAweDRjYTY2YilcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICB0aGlzLmNvbnZleW9yR3JvdXAuYWRkKFt0aGlzLnRpbWVyQmFyQmcsIHRoaXMudGltZXJCYXJGaWxsXSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkTmV3c3BhcGVyU3RhY2soKTogdm9pZCB7XG4gICAgdGhpcy5zdGFja0dyb3VwID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIGNvbnN0IGJhc2VTaGVldCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICduZXdzcGFwZXJfc2hlZXQnKS5zZXRPcmlnaW4oMC41KTtcbiAgICBiYXNlU2hlZXQuc2V0U2NhbGUoMC40Mik7XG4gICAgY29uc3QgYmFkZ2VCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDU2LCAxMTQsIDMwLCAweDJiMWUxNiwgMC45NClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweGQ0YTI0Yyk7XG4gICAgdGhpcy5zdGFja0NvdW50VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCA1NiwgJzAgUFJJTlRFRCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlIE1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmMGM4NjknLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnN0YWNrR3JvdXAuYWRkKFtiYXNlU2hlZXQsIGJhZGdlQmcsIHRoaXMuc3RhY2tDb3VudFRleHRdKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRBY3Rpb25CYXIoKTogdm9pZCB7XG4gICAgdGhpcy5hY3Rpb25Hcm91cCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMucHJldmlld1BsYXRlID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoLTEwNSwgMCwgMjEwLCA1NCwgMHhmNmVlZGIpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMywgMHg2YjQ3MWIpO1xuICAgIHRoaXMucHJldmlld1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoLTEwNSwgMCwgXCJkb24ndFwiLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzMwcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMWIxODE3JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnN0YW1wQnRuID0gdGhpcy5hZGQuY29udGFpbmVyKDEwNSwgMCk7XG4gICAgY29uc3Qgc1NoYWRvdyA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCA0LCAxNzYsIDU0LCAweDBmMWYxNCwgMC43KTtcbiAgICB0aGlzLnN0YW1wQnRuQmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCAxNzYsIDU0LCAweDJkN2Q0ZilcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgzLCAweGYwYzg2OSk7XG4gICAgY29uc3Qgc0xhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDEsICdTVEFNUCEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzI0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjZlZWRiJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5zdGFtcEJ0bi5hZGQoW3NTaGFkb3csIHRoaXMuc3RhbXBCdG5CZywgc0xhYmVsXSk7XG4gICAgdGhpcy5zdGFtcEJ0bi5zZXRTaXplKDE3NiwgNTQpO1xuICAgIHRoaXMuc3RhbXBCdG4uc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgdGhpcy5zdGFtcEJ0bi5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgICB0aGlzLnN0YW1wQnRuQmcuc2V0RmlsbFN0eWxlKDB4Mzc5NDVlKTtcbiAgICB9KTtcbiAgICB0aGlzLnN0YW1wQnRuLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgdGhpcy5zdGFtcEJ0bkJnLnNldEZpbGxTdHlsZSgweDJkN2Q0Zik7XG4gICAgfSk7XG4gICAgdGhpcy5zdGFtcEJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmF0dGVtcHRTdGFtcCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5hY3Rpb25Hcm91cC5hZGQoW3RoaXMucHJldmlld1BsYXRlLCB0aGlzLnByZXZpZXdUZXh0LCB0aGlzLnN0YW1wQnRuXSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkSmFtQmFubmVyKCk6IHZvaWQge1xuICAgIHRoaXMuamFtR3JvdXAgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0VmlzaWJsZShmYWxzZSkuc2V0RGVwdGgoMzApO1xuXG4gICAgY29uc3QgcGFuZWxXID0gNTQwO1xuICAgIGNvbnN0IHBhbmVsSCA9IDgyO1xuICAgIGNvbnN0IHNoYWRvdyA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCA1LCBwYW5lbFcsIHBhbmVsSCwgMHgxNjA3MDUsIDAuNyk7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCBwYW5lbFcsIHBhbmVsSCwgMHg0YTE2MTIsIDAuOTYpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMywgMHhlODZjNWEpO1xuXG4gICAgY29uc3QgYmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoLXBhbmVsVyAvIDIgKyAxNiwgLTIwLCAnUFJFU1MgSkFNIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlIE1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmI0YTInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMuamFtTWVzc2FnZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoLXBhbmVsVyAvIDIgKyAxNiwgMTIsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjZlZWRiJyxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IDM0MCB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMudW5qYW1CdG4gPSB0aGlzLmFkZC5jb250YWluZXIocGFuZWxXIC8gMiAtIDg2LCAwKTtcbiAgICBjb25zdCB1QmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCAxNDYsIDUwLCAweGQ0OGUyYSlcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLjUsIDB4ZmJlNWEyKTtcbiAgICBjb25zdCB1VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAxLCAnVU5KQU0nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIxcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMWYxMjA4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy51bmphbUJ0bi5hZGQoW3VCZywgdVRleHRdKTtcbiAgICB0aGlzLnVuamFtQnRuLnNldFNpemUoMTQ2LCA1MCk7XG4gICAgdGhpcy51bmphbUJ0bi5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy51bmphbUJ0bi5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB1Qmcuc2V0RmlsbFN0eWxlKDB4ZTVhMjNlKSk7XG4gICAgdGhpcy51bmphbUJ0bi5vbigncG9pbnRlcm91dCcsICgpID0+IHVCZy5zZXRGaWxsU3R5bGUoMHhkNDhlMmEpKTtcbiAgICB0aGlzLnVuamFtQnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMuY2xlYXJKYW0oKSk7XG5cbiAgICB0aGlzLmphbUdyb3VwLmFkZChbc2hhZG93LCBiZywgYmFkZ2UsIHRoaXMuamFtTWVzc2FnZVRleHQsIHRoaXMudW5qYW1CdG5dKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRFZGl0aW9uQmFubmVyKCk6IHZvaWQge1xuICAgIHRoaXMuZWRpdGlvbkJhbm5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXRWaXNpYmxlKGZhbHNlKS5zZXREZXB0aCgzNSk7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCA0NjAsIDEwOCwgMHgyYjFlMTYsIDAuOTYpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoNCwgMHhmMGM4NjkpO1xuICAgIHRoaXMuZWRpdGlvbkJhbm5lclRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xOCwgJ0FGVEVSTk9PTiBFRElUSU9OIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMzJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmMGM4NjknLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmVkaXRpb25CYW5uZXJTdWIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMjIsICdGYXN0ZXIgQmVsdCBcdTIwMjIgTXVsdGktTGV0dGVyIENvbnRyYWN0aW9ucycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnI2Y2ZWVkYicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuZWRpdGlvbkJhbm5lci5hZGQoW2JnLCB0aGlzLmVkaXRpb25CYW5uZXJUaXRsZSwgdGhpcy5lZGl0aW9uQmFubmVyU3ViXSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkSFVEKCk6IHZvaWQge1xuICAgIC8vIFRvcC1sZWZ0IHBsYXF1ZTogRWRpdGlvbiArIFBhcGVycyArIDMgSW5rIFJvbGwgTGl2ZXNcbiAgICB0aGlzLmh1ZExlZnQgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjUpO1xuICAgIGNvbnN0IGxlZnRCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDIxNCwgNjIsIDB4MjYxYTEzLCAwLjkyKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIDB4Yzk5NjQyKTtcbiAgICB0aGlzLmh1ZEVkaXRpb25UZXh0ID0gdGhpcy5hZGQudGV4dCgxMiwgOCwgJ01PUk5JTkcgRURJVElPTicsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZSBNb25vLCBtb25vc3BhY2UnLFxuICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZjBjODY5JyxcbiAgICB9KTtcbiAgICB0aGlzLmh1ZFBhcGVyc1RleHQgPSB0aGlzLmFkZC50ZXh0KDEyLCAzMiwgJ1BBUEVSUzogMCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZSBNb25vLCBtb25vc3BhY2UnLFxuICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZjZlZWRiJyxcbiAgICB9KTtcbiAgICB0aGlzLmh1ZExlZnQuYWRkKFtsZWZ0QmcsIHRoaXMuaHVkRWRpdGlvblRleHQsIHRoaXMuaHVkUGFwZXJzVGV4dF0pO1xuXG4gICAgdGhpcy5saWZlRG90cyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCBkb3QgPSB0aGlzLmFkZFxuICAgICAgICAuY2lyY2xlKDE0MiArIGkgKiAyNCwgNDAsIDgsIDB4NGNhNjZiKVxuICAgICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHhmNmVlZGIpO1xuICAgICAgdGhpcy5odWRMZWZ0LmFkZChkb3QpO1xuICAgICAgdGhpcy5saWZlRG90cy5wdXNoKGRvdCk7XG4gICAgfVxuXG4gICAgLy8gVG9wLWNlbnRlciBzdGVwIGluc3RydWN0aW9uIHJpYmJvblxuICAgIHRoaXMuaHVkQ2VudGVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDI1KTtcbiAgICB0aGlzLmh1ZFN0ZXBCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDQxMCwgNDYsIDB4MjYxYTEzLCAwLjkyKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIDB4ZDRhMjRjKTtcbiAgICB0aGlzLmh1ZFN0ZXBUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTVEVQIDE6IFRhcCBsZXR0ZXIocykgdG8gUE9QIE9VVCEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjZlZWRiJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5odWRDZW50ZXIuYWRkKFt0aGlzLmh1ZFN0ZXBCZywgdGhpcy5odWRTdGVwVGV4dF0pO1xuXG4gICAgLy8gVG9wLXJpZ2h0IHNjb3JlICsgc3RyZWFrICsgbXV0ZSAoYWxsIHBvc2l0aXZlIGxvY2FsIHggY29vcmRpbmF0ZXMpXG4gICAgdGhpcy5odWRSaWdodCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyNSk7XG4gICAgY29uc3QgcmlnaHRCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDc2LCAzMSwgMTUyLCA2MiwgMHgyNjFhMTMsIDAuOTIpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHhjOTk2NDIpO1xuICAgIHRoaXMuaHVkU2NvcmVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDE0MCwgOCwgJ1NDT1JFIDAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZSBNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjZlZWRiJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDApO1xuICAgIHRoaXMuaHVkU3RyZWFrVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgxNDAsIDM0LCAnU1RSRUFLIDAgKHgxKScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlIE1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmMGM4NjknLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMCk7XG5cbiAgICB0aGlzLm11dGVCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoMTg0LCAzMSk7XG4gICAgY29uc3QgbUJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgNDgsIDQ4LCAweDI2MWExMywgMC45MilcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweGM5OTY0Mik7XG4gICAgdGhpcy5tdXRlTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgc291bmQuaXNNdXRlZCgpID8gJ09GRicgOiAnU0ZYJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2UgTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiBzb3VuZC5pc011dGVkKCkgPyAnI2I5ODk2OCcgOiAnI2YwYzg2OScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMubXV0ZUJ0bi5hZGQoW21CZywgdGhpcy5tdXRlTGFiZWxdKTtcbiAgICB0aGlzLm11dGVCdG4uc2V0U2l6ZSg0OCwgNDgpO1xuICAgIHRoaXMubXV0ZUJ0bi5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5tdXRlQnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMudG9nZ2xlTXV0ZSgpKTtcblxuICAgIHRoaXMuaHVkUmlnaHQuYWRkKFtyaWdodEJnLCB0aGlzLmh1ZFNjb3JlVGV4dCwgdGhpcy5odWRTdHJlYWtUZXh0LCB0aGlzLm11dGVCdG5dKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRHYW1lT3Zlck92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy5nYW1lT3Zlckdyb3VwID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldFZpc2libGUoZmFsc2UpLnNldERlcHRoKDUwKTtcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlTXV0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBtdXRlZCA9IHNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICB0aGlzLm11dGVMYWJlbC5zZXRUZXh0KG11dGVkID8gJ09GRicgOiAnU0ZYJyk7XG4gICAgdGhpcy5tdXRlTGFiZWwuc2V0Q29sb3IobXV0ZWQgPyAnI2I5ODk2OCcgOiAnI2YwYzg2OScpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDdXJyZW50RWRpdGlvbigpOiBFZGl0aW9uQ29uZmlnIHtcbiAgICByZXR1cm4gRURJVElPTlNbTWF0aC5taW4odGhpcy5lZGl0aW9uSW5kZXgsIEVESVRJT05TLmxlbmd0aCAtIDEpXTtcbiAgfVxuXG4gIHByaXZhdGUgcHVsbE5leHRDb250cmFjdGlvbigpOiBDb250cmFjdGlvbkRlZiB7XG4gICAgaWYgKHRoaXMuZGVja1F1ZXVlLmxlbmd0aCA9PT0gMCkge1xuICAgICAgY29uc3QgcG9vbCA9IFsuLi5nZXRDb250cmFjdGlvbnNGb3JFZGl0aW9uKHRoaXMuZ2V0Q3VycmVudEVkaXRpb24oKS5sZXZlbCldO1xuICAgICAgUGhhc2VyLlV0aWxzLkFycmF5LlNodWZmbGUocG9vbCk7XG4gICAgICB0aGlzLmRlY2tRdWV1ZSA9IHBvb2w7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLmRlY2tRdWV1ZS5wb3AoKSE7XG4gIH1cblxuICBwcml2YXRlIHNwYXduTmV4dFdvcmRQYWlyKCk6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJUcmF5KCk7XG4gICAgdGhpcy5naG9zdEhpbnRHcm91cC5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgdGhpcy5zbXVkZ2VHcm91cC5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgdGhpcy5qYW1Hcm91cC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmFjdGlvbkdyb3VwLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuYXBvc3Ryb3BoZVN0YW1wLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuc3RhbXBHbG93LnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMudHlwZXNldHRlci5zZXRGcmFtZSgwKTtcblxuICAgIGNvbnN0IGVkaXRpb24gPSB0aGlzLmdldEN1cnJlbnRFZGl0aW9uKCk7XG4gICAgdGhpcy5jdXJyZW50RGVmID0gdGhpcy5wdWxsTmV4dENvbnRyYWN0aW9uKCk7XG4gICAgdGhpcy50aW1lTGltaXQgPSBlZGl0aW9uLnRpbWVMaW1pdFNlYztcbiAgICB0aGlzLnRpbWVSZW1haW5pbmcgPSB0aGlzLnRpbWVMaW1pdDtcbiAgICB0aGlzLnBoYXNlID0gJ3JvbGxpbmdfaW4nO1xuXG4gICAgdGhpcy5jcmVhdGVMZXR0ZXJCbG9ja3NGb3JDdXJyZW50KCk7XG4gICAgdGhpcy51cGRhdGVTdGVwQmFubmVyKCk7XG4gICAgdGhpcy51cGRhdGVIVUQoKTtcblxuICAgIC8vIFNsaWRlIHRoZSB0cmF5IGluIGZyb20gdGhlIGxlZnQgb24gdGhlIGNvbnZleW9yIGJlbHRcbiAgICBjb25zdCBzdGFydE9mZnNldCA9IC1NYXRoLm1pbih0aGlzLnNjYWxlLndpZHRoICogMC40NSwgMzQwKTtcbiAgICB0aGlzLnRyYXlHcm91cC5zZXRQb3NpdGlvbih0aGlzLnByZXNzWCArIHN0YXJ0T2Zmc2V0LCB0aGlzLnRyYXlZKTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLnRyYXlHcm91cCxcbiAgICAgIHg6IHRoaXMucHJlc3NYLFxuICAgICAgZHVyYXRpb246IDQyMCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdyb2xsaW5nX2luJykge1xuICAgICAgICAgIHRoaXMucGhhc2UgPSAnZWplY3RfbGV0dGVycyc7XG4gICAgICAgICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgICAgICAgICAvLyBTcGF3biBvcHRpb25hbCBpbmsgc211ZGdlIGluIEJyZWFraW5nIE5ld3MgLyBFeHRyYSEgRXh0cmEhXG4gICAgICAgICAgaWYgKGVkaXRpb24uaGFzU211ZGdlcyAmJiB0aGlzLnBhcGVyc1ByaW50ZWQgJSAyID09PSAxKSB7XG4gICAgICAgICAgICB0aGlzLnNwYXduSW5rU211ZGdlKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJUcmF5KCk6IHZvaWQge1xuICAgIHRoaXMudHJheUdyb3VwLnJlbW92ZUFsbCh0cnVlKTtcbiAgICB0aGlzLmxldHRlckJsb2NrcyA9IFtdO1xuICAgIHRoaXMuZ2FwU2xvdHMgPSBbXTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlTGV0dGVyQmxvY2tzRm9yQ3VycmVudCgpOiB2b2lkIHtcbiAgICBjb25zdCBkZWYgPSB0aGlzLmN1cnJlbnREZWY7XG4gICAgY29uc3QgZWplY3RTZXQgPSBuZXcgU2V0KGRlZi5lamVjdFdvcmQySW5kaWNlcyk7XG4gICAgY29uc3QgdG90YWxDaGFycyA9IGRlZi53b3JkMS5sZW5ndGggKyBkZWYud29yZDIubGVuZ3RoO1xuXG4gICAgLy8gRml0IG5pY2VseSBpbnNpZGUgdGhlIHByZXNzIHdpbmRvd1xuICAgIGNvbnN0IG1heFdpbmRvd1cgPSBNYXRoLm1pbih0aGlzLnNjYWxlLndpZHRoICogMC43OCwgNTIwICogdGhpcy5wcmVzc1NjYWxlICsgMTIwKTtcbiAgICBjb25zdCByYXdTdGVwID0gdGhpcy5ibG9ja1cgKyB0aGlzLmJsb2NrR2FwO1xuICAgIGNvbnN0IHBsdXNXID0gMzY7XG4gICAgY29uc3QgbmVlZGVkVyA9IHRvdGFsQ2hhcnMgKiByYXdTdGVwICsgcGx1c1c7XG4gICAgY29uc3Qgc2NhbGVGYWN0b3IgPSBuZWVkZWRXID4gbWF4V2luZG93VyA/IG1heFdpbmRvd1cgLyBuZWVkZWRXIDogMTtcblxuICAgIGNvbnN0IGJ3ID0gTWF0aC5tYXgoNDAsIE1hdGguZmxvb3IodGhpcy5ibG9ja1cgKiBzY2FsZUZhY3RvcikpO1xuICAgIGNvbnN0IGJoID0gTWF0aC5tYXgoNTIsIE1hdGguZmxvb3IodGhpcy5ibG9ja0ggKiBzY2FsZUZhY3RvcikpO1xuICAgIGNvbnN0IGJnYXAgPSBNYXRoLm1heCg1LCBNYXRoLmZsb29yKHRoaXMuYmxvY2tHYXAgKiBzY2FsZUZhY3RvcikpO1xuICAgIGNvbnN0IHBXID0gTWF0aC5tYXgoMjYsIE1hdGguZmxvb3IocGx1c1cgKiBzY2FsZUZhY3RvcikpO1xuXG4gICAgY29uc3QgdG90YWxXID0gdG90YWxDaGFycyAqIGJ3ICsgKHRvdGFsQ2hhcnMgLSAyKSAqIGJnYXAgKyBwVyArIGJnYXAgKiAyO1xuICAgIGxldCBjdXJzb3JYID0gLXRvdGFsVyAvIDIgKyBidyAvIDI7XG5cbiAgICAvLyBXb3JkIDEgYmxvY2tzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBkZWYud29yZDEubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGJsayA9IHRoaXMubWFrZUxldHRlckJsb2NrKGRlZi53b3JkMVtpXSwgMSwgLTEsIGZhbHNlLCBjdXJzb3JYLCBidywgYmgpO1xuICAgICAgdGhpcy50cmF5R3JvdXAuYWRkKGJsay5jb250YWluZXIpO1xuICAgICAgdGhpcy5sZXR0ZXJCbG9ja3MucHVzaChibGspO1xuICAgICAgY3Vyc29yWCArPSBidyArIGJnYXA7XG4gICAgfVxuXG4gICAgLy8gQnJhc3MgJysnIGRpdmlkZXIgY2xhbXBcbiAgICBjb25zdCBwbHVzWCA9IGN1cnNvclggLSBidyAvIDIgKyBwVyAvIDI7XG4gICAgdGhpcy5wbHVzQ2xhbXAgPSB0aGlzLmFkZC5jb250YWluZXIocGx1c1gsIDApO1xuICAgIGNvbnN0IGNsYW1wQ2lyY2xlID0gdGhpcy5hZGRcbiAgICAgIC5jaXJjbGUoMCwgMCwgTWF0aC5tYXgoMTMsIHBXICogMC40MiksIDB4OGM1ZTFhKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIDB4ZjBjODY5KTtcbiAgICBjb25zdCBjbGFtcFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTEsICcrJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2UgTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6IGAke01hdGgubWF4KDE2LCBNYXRoLnJvdW5kKGJ3ICogMC40MikpfXB4YCxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y2ZWVkYicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMucGx1c0NsYW1wLmFkZChbY2xhbXBDaXJjbGUsIGNsYW1wVGV4dF0pO1xuICAgIHRoaXMudHJheUdyb3VwLmFkZCh0aGlzLnBsdXNDbGFtcCk7XG5cbiAgICBjdXJzb3JYID0gcGx1c1ggKyBwVyAvIDIgKyBiZ2FwICsgYncgLyAyO1xuXG4gICAgLy8gV29yZCAyIGJsb2Nrc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgZGVmLndvcmQyLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBpc1JlZHVuZGFudCA9IGVqZWN0U2V0LmhhcyhpKTtcbiAgICAgIGNvbnN0IGJsayA9IHRoaXMubWFrZUxldHRlckJsb2NrKFxuICAgICAgICBkZWYud29yZDJbaV0sXG4gICAgICAgIDIsXG4gICAgICAgIGksXG4gICAgICAgIGlzUmVkdW5kYW50LFxuICAgICAgICBjdXJzb3JYLFxuICAgICAgICBidyxcbiAgICAgICAgYmhcbiAgICAgICk7XG4gICAgICB0aGlzLnRyYXlHcm91cC5hZGQoYmxrLmNvbnRhaW5lcik7XG4gICAgICB0aGlzLmxldHRlckJsb2Nrcy5wdXNoKGJsayk7XG4gICAgICBjdXJzb3JYICs9IGJ3ICsgYmdhcDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG1ha2VMZXR0ZXJCbG9jayhcbiAgICBjaGFyOiBzdHJpbmcsXG4gICAgd29yZFBhcnQ6IDEgfCAyLFxuICAgIHdvcmQySW5kZXg6IG51bWJlcixcbiAgICBpc1JlZHVuZGFudDogYm9vbGVhbixcbiAgICB4OiBudW1iZXIsXG4gICAgYnc6IG51bWJlcixcbiAgICBiaDogbnVtYmVyXG4gICk6IExldHRlckJsb2NrIHtcbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoeCwgMCk7XG5cbiAgICAvLyAzRCBjYXN0LW1ldGFsIGJsb2NrIHNoYWRvdyArIGJvZHkgKyB0b3AgYmV2ZWxcbiAgICBjb25zdCBzaGFkb3cgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgNSwgYncsIGJoLCAweDEyMGQwYSwgMC43NSk7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCBidywgYmgsIDB4M2IzNzM2KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIuNSwgMHg5YjkyOGEpO1xuICAgIGNvbnN0IGJldmVsID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIC1iaCAvIDIgKyA2LCBidyAtIDgsIDgsIDB4ZDhjZmM0LCAwLjI1KTtcbiAgICBjb25zdCBoaWdobGlnaHQgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCBidyArIDYsIGJoICsgNiwgMHhmMGM4NjksIDApXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMywgMHhmMGM4NjksIDApO1xuXG4gICAgY29uc3QgZm9udFNpemUgPSBNYXRoLm1heCgyMiwgTWF0aC5yb3VuZChiaCAqIDAuNTYpKTtcbiAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAxLCBjaGFyLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogYCR7Zm9udFNpemV9cHhgLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjZlZWRiJyxcbiAgICAgICAgc3Ryb2tlOiAnIzE2MTEwZScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb250YWluZXIuYWRkKFtzaGFkb3csIGJnLCBiZXZlbCwgaGlnaGxpZ2h0LCBsYWJlbF0pO1xuICAgIGNvbnRhaW5lci5zZXRTaXplKE1hdGgubWF4KDQ0LCBidyksIE1hdGgubWF4KDQ0LCBiaCkpO1xuICAgIGNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICBjb25zdCBibG9jazogTGV0dGVyQmxvY2sgPSB7XG4gICAgICBjb250YWluZXIsXG4gICAgICBiZyxcbiAgICAgIGJldmVsLFxuICAgICAgaGlnaGxpZ2h0LFxuICAgICAgbGFiZWwsXG4gICAgICBjaGFyLFxuICAgICAgd29yZFBhcnQsXG4gICAgICB3b3JkMkluZGV4LFxuICAgICAgaXNSZWR1bmRhbnQsXG4gICAgICBlamVjdGVkOiBmYWxzZSxcbiAgICB9O1xuXG4gICAgY29udGFpbmVyLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnZWplY3RfbGV0dGVycycgJiYgIWJsb2NrLmVqZWN0ZWQpIHtcbiAgICAgICAgYmcuc2V0RmlsbFN0eWxlKDB4NTI0YzQ4KTtcbiAgICAgICAgY29udGFpbmVyLnkgPSAtNDtcbiAgICAgIH1cbiAgICB9KTtcbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2VqZWN0X2xldHRlcnMnICYmICFibG9jay5lamVjdGVkKSB7XG4gICAgICAgIGJnLnNldEZpbGxTdHlsZSgweDNiMzczNik7XG4gICAgICAgIGNvbnRhaW5lci55ID0gMDtcbiAgICAgIH1cbiAgICB9KTtcbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5oYW5kbGVMZXR0ZXJDbGljayhibG9jayk7XG4gICAgfSk7XG5cbiAgICByZXR1cm4gYmxvY2s7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUxldHRlckNsaWNrKGJsb2NrOiBMZXR0ZXJCbG9jayk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnZWplY3RfbGV0dGVycycgfHwgYmxvY2suZWplY3RlZCkgcmV0dXJuO1xuXG4gICAgaWYgKGJsb2NrLmlzUmVkdW5kYW50KSB7XG4gICAgICAvLyBQb3AgdGhlIHJlZHVuZGFudCBsZXR0ZXIgb3V0IVxuICAgICAgYmxvY2suZWplY3RlZCA9IHRydWU7XG4gICAgICBzb3VuZC5wbGF5Q2xhbmsoKTtcblxuICAgICAgY29uc3Qgd29ybGRYID0gdGhpcy50cmF5R3JvdXAueCArIGJsb2NrLmNvbnRhaW5lci54O1xuICAgICAgY29uc3Qgd29ybGRZID0gdGhpcy50cmF5R3JvdXAueSArIGJsb2NrLmNvbnRhaW5lci55O1xuXG4gICAgICAvLyBNb3ZlIG91dCBvZiB0cmF5IGludG8gd29ybGQgc3BhY2UgZm9yIGZseWluZyBhcmMgcGh5c2ljc1xuICAgICAgdGhpcy50cmF5R3JvdXAucmVtb3ZlKGJsb2NrLmNvbnRhaW5lciwgZmFsc2UpO1xuICAgICAgYmxvY2suY29udGFpbmVyLnNldFBvc2l0aW9uKHdvcmxkWCwgd29ybGRZKTtcbiAgICAgIGJsb2NrLmNvbnRhaW5lci5kaXNhYmxlSW50ZXJhY3RpdmUoKTtcbiAgICAgIGJsb2NrLmJnLnNldEZpbGxTdHlsZSgweGM5OGEyYyk7XG5cbiAgICAgIHRoaXMuZmx5aW5nTGV0dGVycy5wdXNoKHtcbiAgICAgICAgY29udGFpbmVyOiBibG9jay5jb250YWluZXIsXG4gICAgICAgIHZ4OiBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0xNTAsIDE1MCksXG4gICAgICAgIHZ5OiBQaGFzZXIuTWF0aC5CZXR3ZWVuKC00MjAsIC0zMjApLFxuICAgICAgICByb3RTcGVlZDogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC03LCA3KSxcbiAgICAgICAgbGlmZTogMS4wLFxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuc3Bhd25TcGFya3Mod29ybGRYLCB3b3JsZFksIDB4ZjBjODY5LCA4KTtcblxuICAgICAgLy8gQ2hlY2sgaWYgYWxsIHJlZHVuZGFudCBsZXR0ZXJzIGFyZSBlamVjdGVkXG4gICAgICBjb25zdCByZW1haW5pbmdSZWR1bmRhbnQgPSB0aGlzLmxldHRlckJsb2Nrcy5maWx0ZXIoXG4gICAgICAgIChiKSA9PiBiLmlzUmVkdW5kYW50ICYmICFiLmVqZWN0ZWRcbiAgICAgICk7XG4gICAgICBpZiAocmVtYWluaW5nUmVkdW5kYW50Lmxlbmd0aCA9PT0gMCkge1xuICAgICAgICB0aGlzLmJlZ2luU3F1ZWV6ZVBoYXNlKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnVwZGF0ZVN0ZXBCYW5uZXIoKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gV3JvbmcgbGV0dGVyIGNsaWNrZWQgLT4gSmFtIHRoZSBwcmVzcyBhbmQgdGVhY2ghXG4gICAgICBibG9jay5iZy5zZXRGaWxsU3R5bGUoMHg5ZTJhMjIpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogYmxvY2suY29udGFpbmVyLFxuICAgICAgICB4OiBibG9jay5jb250YWluZXIueCArIDYsXG4gICAgICAgIGR1cmF0aW9uOiA1MCxcbiAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgcmVwZWF0OiAzLFxuICAgICAgfSk7XG5cbiAgICAgIGNvbnN0IHRhcmdldExldHRlcnMgPSB0aGlzLmxldHRlckJsb2Nrcy5maWx0ZXIoKGIpID0+IGIuaXNSZWR1bmRhbnQgJiYgIWIuZWplY3RlZCk7XG4gICAgICBmb3IgKGNvbnN0IHQgb2YgdGFyZ2V0TGV0dGVycykge1xuICAgICAgICB0LmhpZ2hsaWdodC5zZXRTdHJva2VTdHlsZSgzLjUsIDB4ZjBjODY5LCAxKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgaGludCA9IGBLZWVwIFwiJHtibG9jay5jaGFyfVwiISBQb3Agb3V0IFwiJHt0aGlzLmN1cnJlbnREZWYucmVtb3ZlZFRleHR9XCIgZnJvbSBcIiR7dGhpcy5jdXJyZW50RGVmLndvcmQyfVwiLmA7XG4gICAgICB0aGlzLnRyaWdnZXJKYW0oaGludCwgJ2VqZWN0X2xldHRlcnMnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJlZ2luU3F1ZWV6ZVBoYXNlKCk6IHZvaWQge1xuICAgIHRoaXMucGhhc2UgPSAnc3F1ZWV6aW5nJztcbiAgICBzb3VuZC5wbGF5U3F1ZWV6ZSgpO1xuXG4gICAgLy8gRmFkZSBvdXQgJysnIGNsYW1wXG4gICAgaWYgKHRoaXMucGx1c0NsYW1wKSB7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0aGlzLnBsdXNDbGFtcCxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIHNjYWxlOiAwLjIsXG4gICAgICAgIGR1cmF0aW9uOiAyMDAsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHRoaXMucGx1c0NsYW1wLmRlc3Ryb3koKSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGNvbnN0IGtlcHQgPSB0aGlzLmxldHRlckJsb2Nrcy5maWx0ZXIoKGIpID0+ICFiLmVqZWN0ZWQpO1xuICAgIGNvbnN0IG1heFdpbmRvd1cgPSBNYXRoLm1pbih0aGlzLnNjYWxlLndpZHRoICogMC43OCwgNTIwICogdGhpcy5wcmVzc1NjYWxlICsgMTIwKTtcbiAgICBjb25zdCBidyA9IE1hdGgubWluKHRoaXMuYmxvY2tXLCBNYXRoLmZsb29yKChtYXhXaW5kb3dXIC0ga2VwdC5sZW5ndGggKiAxNikgLyBrZXB0Lmxlbmd0aCkpO1xuICAgIGNvbnN0IGdhcFNwYWNlID0gTWF0aC5tYXgoMjQsIE1hdGgubWluKDM0LCBNYXRoLmZsb29yKGJ3ICogMC41NSkpKTtcbiAgICBjb25zdCB0b3RhbFcgPSBrZXB0Lmxlbmd0aCAqIGJ3ICsgKGtlcHQubGVuZ3RoIC0gMSkgKiBnYXBTcGFjZTtcbiAgICBsZXQgY3Vyc29yWCA9IC10b3RhbFcgLyAyICsgYncgLyAyO1xuXG4gICAgY29uc3QgdGFyZ2V0UG9zaXRpb25zOiBudW1iZXJbXSA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwga2VwdC5sZW5ndGg7IGkrKykge1xuICAgICAgdGFyZ2V0UG9zaXRpb25zLnB1c2goY3Vyc29yWCk7XG4gICAgICBrZXB0W2ldLmNvbnRhaW5lci5kaXNhYmxlSW50ZXJhY3RpdmUoKTtcbiAgICAgIGtlcHRbaV0uYmcuc2V0RmlsbFN0eWxlKDB4M2IzNzM2KTtcbiAgICAgIGtlcHRbaV0uaGlnaGxpZ2h0LnNldFN0cm9rZVN0eWxlKDMsIDB4ZjBjODY5LCAwKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGtlcHRbaV0uY29udGFpbmVyLFxuICAgICAgICB4OiBjdXJzb3JYLFxuICAgICAgICB5OiAwLFxuICAgICAgICBkdXJhdGlvbjogMzIwLFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgICAgY3Vyc29yWCArPSBidyArIGdhcFNwYWNlO1xuICAgIH1cblxuICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCgzNDAsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnBoYXNlICE9PSAnc3F1ZWV6aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5idWlsZEdhcFNsb3RzKHRhcmdldFBvc2l0aW9ucyk7XG4gICAgICB0aGlzLmVudGVyQXBvc3Ryb3BoZVBoYXNlKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkR2FwU2xvdHMobGV0dGVyWHM6IG51bWJlcltdKTogdm9pZCB7XG4gICAgdGhpcy5nYXBTbG90cyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbGV0dGVyWHMubGVuZ3RoIC0gMTsgaSsrKSB7XG4gICAgICBjb25zdCBtaWRYID0gKGxldHRlclhzW2ldICsgbGV0dGVyWHNbaSArIDFdKSAvIDI7XG4gICAgICBjb25zdCBzbG90Q29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKG1pZFgsIDApO1xuXG4gICAgICBjb25zdCBnbG93ID0gdGhpcy5hZGRcbiAgICAgICAgLnJlY3RhbmdsZSgwLCAwLCAyNiwgdGhpcy5ibG9ja0ggKyAxNCwgMHhmMGM4NjksIDAuMDgpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweGYwYzg2OSwgMC4zNSk7XG4gICAgICBjb25zdCBwaWxsYXIgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgNCwgdGhpcy5ibG9ja0ggLSAxMiwgMHhmMGM4NjksIDAuMzUpO1xuICAgICAgY29uc3QgbWFya2VyID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgLXRoaXMuYmxvY2tIIC8gMiAtIDE0LCAnXHUyNUJDJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZSBNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgICAgY29sb3I6ICcjZjBjODY5JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXRBbHBoYSgwLjU1KTtcblxuICAgICAgc2xvdENvbnRhaW5lci5hZGQoW2dsb3csIHBpbGxhciwgbWFya2VyXSk7XG4gICAgICAvLyBHZW5lcm91cyA0NHB4IHRvdWNoIHRhcmdldFxuICAgICAgc2xvdENvbnRhaW5lci5zZXRTaXplKDQ0LCBNYXRoLm1heCg3NiwgdGhpcy5ibG9ja0ggKyAyNCkpO1xuICAgICAgc2xvdENvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICAgIGNvbnN0IHNsb3RJbmRleCA9IGk7XG4gICAgICBzbG90Q29udGFpbmVyLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMucGhhc2UgIT09ICdwbGFjZV9hcG9zdHJvcGhlJykgcmV0dXJuO1xuICAgICAgICBpZiAodGhpcy5zZWxlY3RlZEdhcEluZGV4ID09PSBzbG90SW5kZXgpIHtcbiAgICAgICAgICB0aGlzLmF0dGVtcHRTdGFtcCgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMubW92ZVN0YW1wVG9HYXAoc2xvdEluZGV4LCB0cnVlKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMudHJheUdyb3VwLmFkZChzbG90Q29udGFpbmVyKTtcbiAgICAgIHRoaXMuZ2FwU2xvdHMucHVzaCh7XG4gICAgICAgIGluZGV4OiBzbG90SW5kZXgsXG4gICAgICAgIGNvbnRhaW5lcjogc2xvdENvbnRhaW5lcixcbiAgICAgICAgcGlsbGFyLFxuICAgICAgICBnbG93LFxuICAgICAgICBtYXJrZXIsXG4gICAgICAgIHg6IG1pZFgsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGVudGVyQXBvc3Ryb3BoZVBoYXNlKCk6IHZvaWQge1xuICAgIHRoaXMucGhhc2UgPSAncGxhY2VfYXBvc3Ryb3BoZSc7XG5cbiAgICAvLyBEZWZhdWx0IHRvIGEgbm9uLXNwb2lsaW5nIHN0YXJ0aW5nIHNsb3QgKDAsIG9yIDEgaWYgMCBpcyB0aGUgYW5zd2VyIGFuZCA+MSBzbG90cyBleGlzdClcbiAgICBpZiAodGhpcy5nYXBTbG90cy5sZW5ndGggPiAxICYmIHRoaXMuY3VycmVudERlZi5jb3JyZWN0R2FwSW5kZXggPT09IDApIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRHYXBJbmRleCA9IDE7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRHYXBJbmRleCA9IDA7XG4gICAgfVxuXG4gICAgdGhpcy5hcG9zdHJvcGhlU3RhbXAuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLnN0YW1wR2xvdy5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMuYWN0aW9uR3JvdXAuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgIHRoaXMubW92ZVN0YW1wVG9HYXAodGhpcy5zZWxlY3RlZEdhcEluZGV4LCBmYWxzZSk7XG4gICAgdGhpcy51cGRhdGVTdGVwQmFubmVyKCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc25hcFN0YW1wVG9OZWFyZXN0R2FwKHdvcmxkWDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZ2FwU2xvdHMubGVuZ3RoID09PSAwKSByZXR1cm47XG4gICAgbGV0IGJlc3RJZHggPSAwO1xuICAgIGxldCBiZXN0RGlzdCA9IEluZmluaXR5O1xuICAgIGZvciAoY29uc3Qgc2xvdCBvZiB0aGlzLmdhcFNsb3RzKSB7XG4gICAgICBjb25zdCBzbG90V29ybGRYID0gdGhpcy50cmF5R3JvdXAueCArIHNsb3QueDtcbiAgICAgIGNvbnN0IGQgPSBNYXRoLmFicyh3b3JsZFggLSBzbG90V29ybGRYKTtcbiAgICAgIGlmIChkIDwgYmVzdERpc3QpIHtcbiAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgICBiZXN0SWR4ID0gc2xvdC5pbmRleDtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGJlc3RJZHggIT09IHRoaXMuc2VsZWN0ZWRHYXBJbmRleCkge1xuICAgICAgdGhpcy5tb3ZlU3RhbXBUb0dhcChiZXN0SWR4LCB0cnVlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgY2xhbXBlZFggPSBQaGFzZXIuTWF0aC5DbGFtcChcbiAgICAgICAgd29ybGRYLFxuICAgICAgICB0aGlzLnRyYXlHcm91cC54ICsgdGhpcy5nYXBTbG90c1swXS54LFxuICAgICAgICB0aGlzLnRyYXlHcm91cC54ICsgdGhpcy5nYXBTbG90c1t0aGlzLmdhcFNsb3RzLmxlbmd0aCAtIDFdLnhcbiAgICAgICk7XG4gICAgICB0aGlzLmFwb3N0cm9waGVTdGFtcC54ID0gY2xhbXBlZFg7XG4gICAgICB0aGlzLnN0YW1wR2xvdy54ID0gY2xhbXBlZFg7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBtb3ZlU3RhbXBUb0dhcChpbmRleDogbnVtYmVyLCBwbGF5VGljazogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICh0aGlzLmdhcFNsb3RzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgIGNvbnN0IGNsYW1wZWQgPSBQaGFzZXIuTWF0aC5DbGFtcChpbmRleCwgMCwgdGhpcy5nYXBTbG90cy5sZW5ndGggLSAxKTtcbiAgICB0aGlzLnNlbGVjdGVkR2FwSW5kZXggPSBjbGFtcGVkO1xuICAgIGlmIChwbGF5VGljaykgc291bmQucGxheVRpY2soKTtcblxuICAgIGZvciAoY29uc3Qgc2xvdCBvZiB0aGlzLmdhcFNsb3RzKSB7XG4gICAgICBjb25zdCBhY3RpdmUgPSBzbG90LmluZGV4ID09PSBjbGFtcGVkO1xuICAgICAgc2xvdC5nbG93LnNldEZpbGxTdHlsZSgweGYwYzg2OSwgYWN0aXZlID8gMC4zNCA6IDAuMDYpO1xuICAgICAgc2xvdC5nbG93LnNldFN0cm9rZVN0eWxlKGFjdGl2ZSA/IDIuNSA6IDEuNSwgMHhmMGM4NjksIGFjdGl2ZSA/IDEgOiAwLjMpO1xuICAgICAgc2xvdC5waWxsYXIuc2V0QWxwaGEoYWN0aXZlID8gMC45NSA6IDAuMjUpO1xuICAgICAgc2xvdC5tYXJrZXIuc2V0QWxwaGEoYWN0aXZlID8gMSA6IDAuMzUpO1xuICAgIH1cblxuICAgIGNvbnN0IHRhcmdldFggPSB0aGlzLnRyYXlHcm91cC54ICsgdGhpcy5nYXBTbG90c1tjbGFtcGVkXS54O1xuICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzLmFwb3N0cm9waGVTdGFtcCk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IFt0aGlzLmFwb3N0cm9waGVTdGFtcCwgdGhpcy5zdGFtcEdsb3ddLFxuICAgICAgeDogdGFyZ2V0WCxcbiAgICAgIHk6IHRoaXMucmFpbFksXG4gICAgICBkdXJhdGlvbjogMTIwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgdGhpcy51cGRhdGVQcmV2aWV3VGV4dCgpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVByZXZpZXdUZXh0KCk6IHZvaWQge1xuICAgIGNvbnN0IGtlcHQgPSB0aGlzLmxldHRlckJsb2Nrcy5maWx0ZXIoKGIpID0+ICFiLmVqZWN0ZWQpLm1hcCgoYikgPT4gYi5jaGFyKTtcbiAgICBjb25zdCBsZWZ0ID0ga2VwdC5zbGljZSgwLCB0aGlzLnNlbGVjdGVkR2FwSW5kZXggKyAxKS5qb2luKCcnKTtcbiAgICBjb25zdCByaWdodCA9IGtlcHQuc2xpY2UodGhpcy5zZWxlY3RlZEdhcEluZGV4ICsgMSkuam9pbignJyk7XG4gICAgdGhpcy5wcmV2aWV3VGV4dC5zZXRUZXh0KGAke2xlZnR9JyR7cmlnaHR9YCk7XG4gIH1cblxuICBwcml2YXRlIGF0dGVtcHRTdGFtcCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3BsYWNlX2Fwb3N0cm9waGUnKSByZXR1cm47XG4gICAgdGhpcy5waGFzZSA9ICdzdGFtcGluZyc7XG4gICAgdGhpcy5hY3Rpb25Hcm91cC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIGNvbnN0IHRhcmdldFNsb3QgPSB0aGlzLmdhcFNsb3RzW3RoaXMuc2VsZWN0ZWRHYXBJbmRleF07XG4gICAgY29uc3Qgc3RhbXBXb3JsZFggPSB0aGlzLnRyYXlHcm91cC54ICsgdGFyZ2V0U2xvdC54O1xuXG4gICAgLy8gU2xhbSBzdGFtcCBkb3dud2FyZCFcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5hcG9zdHJvcGhlU3RhbXAsXG4gICAgICB4OiBzdGFtcFdvcmxkWCxcbiAgICAgIHk6IHRoaXMudHJheVkgLSA0LFxuICAgICAgZHVyYXRpb246IDExMCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlSW4nLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zZWxlY3RlZEdhcEluZGV4ID09PSB0aGlzLmN1cnJlbnREZWYuY29ycmVjdEdhcEluZGV4KSB7XG4gICAgICAgICAgdGhpcy5oYW5kbGVTdGFtcFN1Y2Nlc3Moc3RhbXBXb3JsZFgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuaGFuZGxlU3RhbXBNaXNwbGFjZWQoKTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlU3RhbXBTdWNjZXNzKHN0YW1wV29ybGRYOiBudW1iZXIpOiB2b2lkIHtcbiAgICBzb3VuZC5wbGF5U3RhbXAoKTtcbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMTIwLCAoKSA9PiBzb3VuZC5wbGF5QmVsbCgpKTtcblxuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDEyMCwgMC4wMDQpO1xuICAgIHRoaXMuc3Bhd25TcGFya3Moc3RhbXBXb3JsZFgsIHRoaXMudHJheVksIDB4MWIxODE3LCAxMik7XG4gICAgdGhpcy5zcGF3blNwYXJrcyhzdGFtcFdvcmxkWCwgdGhpcy50cmF5WSwgMHhmMGM4NjksIDEwKTtcblxuICAgIC8vIEJvdW5jZSBzdGFtcCBiYWNrIHVwXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuYXBvc3Ryb3BoZVN0YW1wLFxuICAgICAgeTogdGhpcy5yYWlsWSxcbiAgICAgIGR1cmF0aW9uOiAyMDAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICB9KTtcblxuICAgIC8vIFR5cGVzZXR0ZXIgY2VsZWJyYXRlcyFcbiAgICB0aGlzLnR5cGVzZXR0ZXIuc2V0RnJhbWUoMSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMudHlwZXNldHRlcixcbiAgICAgIHk6IHRoaXMudHlwZXNldHRlci55IC0gMTQsXG4gICAgICBkdXJhdGlvbjogMTQwLFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgLy8gU2NvcmUgJiBzdHJlYWtcbiAgICB0aGlzLnN0cmVhayArPSAxO1xuICAgIHRoaXMuYmVzdFN0cmVhayA9IE1hdGgubWF4KHRoaXMuYmVzdFN0cmVhaywgdGhpcy5zdHJlYWspO1xuICAgIGNvbnN0IG11bHQgPSBNYXRoLm1pbig1LCAxICsgTWF0aC5mbG9vcigodGhpcy5zdHJlYWsgLSAxKSAvIDIpKTtcbiAgICBjb25zdCBzcGVlZEJvbnVzID0gTWF0aC5yb3VuZCgodGhpcy50aW1lUmVtYWluaW5nIC8gdGhpcy50aW1lTGltaXQpICogNTApO1xuICAgIGNvbnN0IHBvaW50cyA9IDEwMCAqIG11bHQgKyBzcGVlZEJvbnVzO1xuICAgIHRoaXMuc2NvcmUgKz0gcG9pbnRzO1xuICAgIHRoaXMucGFwZXJzUHJpbnRlZCArPSAxO1xuICAgIHRoaXMucGFwZXJzSW5FZGl0aW9uICs9IDE7XG5cbiAgICB0aGlzLnVwZGF0ZUhVRCgpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgdm9pZCB1cGRhdGVSZWNvcmRzKHRoaXMuc2NvcmUsIHRoaXMucGFwZXJzUHJpbnRlZCwgdGhpcy5iZXN0U3RyZWFrKTtcblxuICAgIC8vIFByaW50IGZyZXNobHkgc3RhbXBlZCBjcmVhbSBuZXdzcGFwZXIgc2hlZXQhXG4gICAgdGhpcy5hbmltYXRlUHJpbnRlZE5ld3NwYXBlcih0aGlzLmN1cnJlbnREZWYsIHBvaW50cyk7XG5cbiAgICAvLyBDaGVjayBFZGl0aW9uIGFkdmFuY2VtZW50XG4gICAgY29uc3QgZWRpdGlvbiA9IHRoaXMuZ2V0Q3VycmVudEVkaXRpb24oKTtcbiAgICBjb25zdCBzaG91bGRBZHZhbmNlID1cbiAgICAgIHRoaXMuZWRpdGlvbkluZGV4IDwgRURJVElPTlMubGVuZ3RoIC0gMSAmJlxuICAgICAgdGhpcy5wYXBlcnNJbkVkaXRpb24gPj0gZWRpdGlvbi5wYXBlcnNSZXF1aXJlZDtcblxuICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCgxMTUwLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2dhbWVvdmVyJykgcmV0dXJuO1xuICAgICAgaWYgKHNob3VsZEFkdmFuY2UpIHtcbiAgICAgICAgdGhpcy5hZHZhbmNlRWRpdGlvbigpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zcGF3bk5leHRXb3JkUGFpcigpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBhbmltYXRlUHJpbnRlZE5ld3NwYXBlcihkZWY6IENvbnRyYWN0aW9uRGVmLCBwb2ludHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHNoZWV0ID0gdGhpcy5hZGQuY29udGFpbmVyKHRoaXMucHJlc3NYLCB0aGlzLnRyYXlZKS5zZXREZXB0aCgyOCk7XG4gICAgY29uc3QgaW1nID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ25ld3NwYXBlcl9zaGVldCcpLnNldFNjYWxlKDAuNTUpO1xuICAgIGNvbnN0IHBsYXRlID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgNiwgMTc4LCA2NiwgMHhmNmVlZGIsIDAuOTQpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHgxYjE4MTcpO1xuICAgIGNvbnN0IGhlYWRsaW5lID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC02LCBkZWYuY29udHJhY3Rpb24sIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMzRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMxYjE4MTcnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjb25zdCBzdWIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMjIsIGAke2RlZi53b3JkMX0gKyAke2RlZi53b3JkMn0gICske3BvaW50c31gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZSBNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMmQ3ZDRmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBzaGVldC5hZGQoW2ltZywgcGxhdGUsIGhlYWRsaW5lLCBzdWJdKTtcbiAgICBzaGVldC5zZXRTY2FsZSgwLjM1KTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBzaGVldCxcbiAgICAgIHNjYWxlOiAxLjAsXG4gICAgICB5OiB0aGlzLnRyYXlZIC0gMjQsXG4gICAgICBkdXJhdGlvbjogMjYwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCg0NjAsICgpID0+IHtcbiAgICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgICAgdGFyZ2V0czogc2hlZXQsXG4gICAgICAgICAgICB4OiB0aGlzLnN0YWNrR3JvdXAueCxcbiAgICAgICAgICAgIHk6IHRoaXMuc3RhY2tHcm91cC55LFxuICAgICAgICAgICAgc2NhbGU6IDAuMzUsXG4gICAgICAgICAgICBhbmdsZTogMTIsXG4gICAgICAgICAgICBhbHBoYTogMC4yLFxuICAgICAgICAgICAgZHVyYXRpb246IDM2MCxcbiAgICAgICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlSW4nLFxuICAgICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAgICAgICBzaGVldC5kZXN0cm95KCk7XG4gICAgICAgICAgICAgIHRoaXMuc3RhY2tDb3VudFRleHQuc2V0VGV4dChgJHt0aGlzLnBhcGVyc1ByaW50ZWR9IFBSSU5URURgKTtcbiAgICAgICAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICAgICAgICB0YXJnZXRzOiB0aGlzLnN0YWNrR3JvdXAsXG4gICAgICAgICAgICAgICAgc2NhbGU6IHRoaXMuc3RhY2tHcm91cC5zY2FsZSAqIDEuMSxcbiAgICAgICAgICAgICAgICBkdXJhdGlvbjogOTAsXG4gICAgICAgICAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICB9LFxuICAgICAgICAgIH0pO1xuICAgICAgICB9KTtcbiAgICAgIH0sXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVN0YW1wTWlzcGxhY2VkKCk6IHZvaWQge1xuICAgIC8vIEJvdW5jZSBzdGFtcCBzbGlnaHRseSBiYWNrIHdpdGggcmF0dGxlXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuYXBvc3Ryb3BoZVN0YW1wLFxuICAgICAgeTogdGhpcy5yYWlsWSxcbiAgICAgIGR1cmF0aW9uOiAxODAsXG4gICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICB9KTtcblxuICAgIC8vIFNob3cgZWR1Y2F0aW9uYWwgZ2hvc3QgbGV0dGVyKHMpIGluc2lkZSB0aGUgVFJVRSBnYXAhXG4gICAgdGhpcy5naG9zdEhpbnRHcm91cC5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgdHJ1ZVNsb3QgPSB0aGlzLmdhcFNsb3RzW3RoaXMuY3VycmVudERlZi5jb3JyZWN0R2FwSW5kZXhdO1xuICAgIGlmICh0cnVlU2xvdCkge1xuICAgICAgY29uc3QgZ3ggPSB0aGlzLnRyYXlHcm91cC54ICsgdHJ1ZVNsb3QueDtcbiAgICAgIGNvbnN0IGd5ID0gdGhpcy50cmF5WTtcbiAgICAgIGNvbnN0IGdob3N0QmcgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKGd4LCBneSwgMzYsIDQ0LCAweGYwYzg2OSwgMC45MilcbiAgICAgICAgLnNldFN0cm9rZVN0eWxlKDIuNSwgMHg4YzIzMTgpO1xuICAgICAgY29uc3QgZ2hvc3RDaGFyID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoZ3gsIGd5LCB0aGlzLmN1cnJlbnREZWYucmVtb3ZlZFRleHQsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnIzRhMTYxMicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIGNvbnN0IGFycm93ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoZ3gsIGd5IC0gMzgsICdIRVJFIScsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2UgTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnI2YwYzg2OScsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzRhMTYxMicsXG4gICAgICAgICAgcGFkZGluZzogeyB4OiA0LCB5OiAyIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIHRoaXMuZ2hvc3RIaW50R3JvdXAuYWRkKFtnaG9zdEJnLCBnaG9zdENoYXIsIGFycm93XSk7XG4gICAgICB0aGlzLmdob3N0SGludEdyb3VwLnNldERlcHRoKDI2KTtcbiAgICB9XG5cbiAgICBjb25zdCBoaW50ID0gYFRoZSBcIiR7dGhpcy5jdXJyZW50RGVmLnJlbW92ZWRUZXh0fVwiIHdhcyByZW1vdmVkIGhlcmUgXHUyMTkyICR7dGhpcy5jdXJyZW50RGVmLmNvbnRyYWN0aW9ufWA7XG4gICAgdGhpcy50cmlnZ2VySmFtKGhpbnQsICdwbGFjZV9hcG9zdHJvcGhlJyk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJKYW0obWVzc2FnZTogc3RyaW5nLCByZXN1bWVQaGFzZTogUHJlc3NQaGFzZSk6IHZvaWQge1xuICAgIHRoaXMucHJlSmFtUGhhc2UgPSByZXN1bWVQaGFzZTtcbiAgICB0aGlzLnBoYXNlID0gJ2phbW1lZCc7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuZ2VhclRpbnRUaW1lciA9IDEuMDtcblxuICAgIHNvdW5kLnBsYXlKYW0oKTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxODAsIDAuMDA3KTtcbiAgICB0aGlzLnR5cGVzZXR0ZXIuc2V0RnJhbWUoMik7XG4gICAgdGhpcy5nZWFyTGVmdC5zZXRUaW50KDB4ZDk0ODNiKTtcbiAgICB0aGlzLmdlYXJSaWdodC5zZXRUaW50KDB4ZDk0ODNiKTtcblxuICAgIHRoaXMuYWN0aW9uR3JvdXAuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5qYW1NZXNzYWdlVGV4dC5zZXRUZXh0KG1lc3NhZ2UpO1xuICAgIHRoaXMuamFtR3JvdXAuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgIHRoaXMudXBkYXRlSFVEKCk7XG4gICAgdGhpcy51cGRhdGVTdGVwQmFubmVyKCk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJKYW0oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdqYW1tZWQnKSByZXR1cm47XG4gICAgc291bmQucGxheVVuamFtKCk7XG5cbiAgICB0aGlzLmphbUdyb3VwLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuZ2hvc3RIaW50R3JvdXAucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMuZ2VhckxlZnQuY2xlYXJUaW50KCk7XG4gICAgdGhpcy5nZWFyUmlnaHQuY2xlYXJUaW50KCk7XG4gICAgdGhpcy50eXBlc2V0dGVyLnNldEZyYW1lKDApO1xuXG4gICAgLy8gUmVzZXQgYW55IHJlZC10aW50ZWQgYmxvY2tzIGJhY2sgdG8gaXJvblxuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmxldHRlckJsb2Nrcykge1xuICAgICAgaWYgKCFiLmVqZWN0ZWQpIHtcbiAgICAgICAgYi5iZy5zZXRGaWxsU3R5bGUoMHgzYjM3MzYpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucGhhc2UgPSB0aGlzLnByZUphbVBoYXNlO1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAncGxhY2VfYXBvc3Ryb3BoZScpIHtcbiAgICAgIHRoaXMuYWN0aW9uR3JvdXAuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIHRoaXMubW92ZVN0YW1wVG9HYXAodGhpcy5zZWxlY3RlZEdhcEluZGV4LCBmYWxzZSk7XG4gICAgfVxuICAgIHRoaXMudXBkYXRlU3RlcEJhbm5lcigpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduSW5rU211ZGdlKCk6IHZvaWQge1xuICAgIHRoaXMuc211ZGdlR3JvdXAucmVtb3ZlQWxsKHRydWUpO1xuICAgIGNvbnN0IHN4ID0gdGhpcy5wcmVzc1ggKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0xNTAsIDE1MCkgKiB0aGlzLnByZXNzU2NhbGU7XG4gICAgY29uc3Qgc3kgPSB0aGlzLnRyYXlZIC0gNTggKiB0aGlzLnByZXNzU2NhbGU7XG4gICAgY29uc3QgYmxvdCA9IHRoaXMuYWRkLmNvbnRhaW5lcihzeCwgc3kpLnNldERlcHRoKDI0KTtcblxuICAgIGNvbnN0IGMxID0gdGhpcy5hZGQuY2lyY2xlKDAsIDAsIDI2LCAweDE0MTIxNCwgMC44OCk7XG4gICAgY29uc3QgYzIgPSB0aGlzLmFkZC5jaXJjbGUoMTYsIC04LCAxNCwgMHgxNDEyMTQsIDAuODUpO1xuICAgIGNvbnN0IGMzID0gdGhpcy5hZGQuY2lyY2xlKC0xNCwgMTAsIDEyLCAweDE0MTIxNCwgMC44NSk7XG4gICAgY29uc3Qgd2lwZVR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnV0lQRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlIE1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmMGM4NjknLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGJsb3QuYWRkKFtjMSwgYzIsIGMzLCB3aXBlVHh0XSk7XG4gICAgYmxvdC5zZXRTaXplKDYyLCA1Mik7XG4gICAgYmxvdC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgYmxvdC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBzb3VuZC5wbGF5VGljaygpO1xuICAgICAgdGhpcy5zY29yZSArPSAyNTtcbiAgICAgIHRoaXMudXBkYXRlSFVEKCk7XG4gICAgICB0aGlzLnNwYXduU3BhcmtzKHN4LCBzeSwgMHhmNmVlZGIsIDYpO1xuICAgICAgYmxvdC5kZXN0cm95KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNtdWRnZUdyb3VwLmFkZChibG90KTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZUVkaXRpb24oKTogdm9pZCB7XG4gICAgdGhpcy5lZGl0aW9uSW5kZXggPSBNYXRoLm1pbih0aGlzLmVkaXRpb25JbmRleCArIDEsIEVESVRJT05TLmxlbmd0aCAtIDEpO1xuICAgIHRoaXMucGFwZXJzSW5FZGl0aW9uID0gMDtcbiAgICB0aGlzLmRlY2tRdWV1ZSA9IFtdO1xuICAgIHRoaXMucGhhc2UgPSAnZWRpdGlvbl91cCc7XG5cbiAgICBjb25zdCBlZCA9IHRoaXMuZ2V0Q3VycmVudEVkaXRpb24oKTtcbiAgICBzb3VuZC5wbGF5RWRpdGlvbigpO1xuXG4gICAgdGhpcy5lZGl0aW9uQmFubmVyVGl0bGUuc2V0VGV4dChgJHtlZC5uYW1lLnRvVXBwZXJDYXNlKCl9IWApO1xuICAgIHRoaXMuZWRpdGlvbkJhbm5lclN1Yi5zZXRUZXh0KGVkLnN1YnRpdGxlKTtcbiAgICB0aGlzLmVkaXRpb25CYW5uZXIuc2V0VmlzaWJsZSh0cnVlKS5zZXRTY2FsZSgwLjUpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuZWRpdGlvbkJhbm5lcixcbiAgICAgIHNjYWxlOiAxLFxuICAgICAgZHVyYXRpb246IDI4MCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgdGhpcy51cGRhdGVIVUQoKTtcbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMTU1MCwgKCkgPT4ge1xuICAgICAgdGhpcy5lZGl0aW9uQmFubmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgaWYgKHRoaXMucGhhc2UgIT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgdGhpcy5zcGF3bk5leHRXb3JkUGFpcigpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVUaW1lT3V0KCk6IHZvaWQge1xuICAgIHNvdW5kLnBsYXlKYW0oKTtcbiAgICB0aGlzLmxpdmVzIC09IDE7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE4MCwgMC4wMDgpO1xuICAgIHRoaXMudHlwZXNldHRlci5zZXRGcmFtZSgyKTtcbiAgICB0aGlzLnVwZGF0ZUhVRCgpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG5cbiAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICB0aGlzLnRyaWdnZXJHYW1lT3ZlcigpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNwYXduTmV4dFdvcmRQYWlyKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyR2FtZU92ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5waGFzZSA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5hY3Rpb25Hcm91cC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmphbUdyb3VwLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuYXBvc3Ryb3BoZVN0YW1wLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuc3RhbXBHbG93LnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdm9pZCB1cGRhdGVSZWNvcmRzKHRoaXMuc2NvcmUsIHRoaXMucGFwZXJzUHJpbnRlZCwgdGhpcy5iZXN0U3RyZWFrKS50aGVuKCgpID0+IHtcbiAgICAgIHRoaXMucmVuZGVyR2FtZU92ZXJDYXJkKCk7XG4gICAgfSk7XG4gICAgdGhpcy5yZW5kZXJHYW1lT3ZlckNhcmQoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJHYW1lT3ZlckNhcmQoKTogdm9pZCB7XG4gICAgdGhpcy5nYW1lT3Zlckdyb3VwLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICBjb25zdCBiYWNrZHJvcCA9IHRoaXMuYWRkLnJlY3RhbmdsZSh3IC8gMiwgaCAvIDIsIHcsIGgsIDB4MTAwYTA2LCAwLjcyKTtcbiAgICBjb25zdCBjYXJkU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLm1pbigodyAtIDMyKSAvIDQ4MCwgKGggLSAzMikgLyAzNjApLCAwLjYyLCAxLjApO1xuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5jb250YWluZXIodyAvIDIsIGggLyAyKS5zZXRTY2FsZShjYXJkU2NhbGUpO1xuXG4gICAgY29uc3QgY2FyZFcgPSA0NjA7XG4gICAgY29uc3QgY2FyZEggPSAzMzY7XG4gICAgY29uc3Qgc2hhZG93ID0gdGhpcy5hZGQucmVjdGFuZ2xlKDQsIDYsIGNhcmRXLCBjYXJkSCwgMHgwYTA2MDQsIDAuNyk7XG4gICAgY29uc3QgcGFwZXIgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCBjYXJkVywgY2FyZEgsIDB4ZjZlZWRiKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDUsIDB4M2IyNjE4KTtcbiAgICBjb25zdCBpbm5lclJ1bGUgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCBjYXJkVyAtIDE4LCBjYXJkSCAtIDE4LCAweDAwMDAwMCwgMClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgxLjUsIDB4OGM1ZTFhKTtcblxuICAgIGNvbnN0IGhlYWRlciA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMTI0LCAnRVhUUkEhIFNISUZUIENPTVBMRVRFIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMzBweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMxYjE4MTcnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHJ1bGUgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgLTk2LCBjYXJkVyAtIDYwLCAyLCAweDNiMjYxOCk7XG4gICAgY29uc3QgcmVjb3JkcyA9IGdldENhY2hlZFJlY29yZHMoKTtcblxuICAgIGNvbnN0IHN0YXRzID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICAwLFxuICAgICAgICAtMTIsXG4gICAgICAgIFtcbiAgICAgICAgICBgRklOQUwgU0NPUkU6ICAke3RoaXMuc2NvcmV9YCxcbiAgICAgICAgICBgQkVTVCBTQ09SRTogICAke01hdGgubWF4KHJlY29yZHMuYmVzdFNjb3JlLCB0aGlzLnNjb3JlKX1gLFxuICAgICAgICAgIGBQQVBFUlMgUFJJTlRFRDogICR7dGhpcy5wYXBlcnNQcmludGVkfWAsXG4gICAgICAgICAgYEJFU1QgU1RSRUFLOiAgeCR7TWF0aC5tYXgoMSwgdGhpcy5iZXN0U3RyZWFrKX1gLFxuICAgICAgICAgIGBFRElUSU9OOiAgJHt0aGlzLmdldEN1cnJlbnRFZGl0aW9uKCkubmFtZX1gLFxuICAgICAgICBdLmpvaW4oJ1xcbicpLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlIE1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyMyYjFlMTYnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICBsaW5lU3BhY2luZzogOCxcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gUGxheSBBZ2FpbiBidXR0b25cbiAgICBjb25zdCBwbGF5QWdhaW5CdG4gPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMTEyKTtcbiAgICBjb25zdCBiQmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCAyMzAsIDU2LCAweDJkN2Q0ZilcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgzLCAweGQ0YTI0Yyk7XG4gICAgY29uc3QgYlRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMSwgJ1BMQVkgQUdBSU4nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzI0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjZlZWRiJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgcGxheUFnYWluQnRuLmFkZChbYkJnLCBiVGV4dF0pO1xuICAgIHBsYXlBZ2FpbkJ0bi5zZXRTaXplKDIzMCwgNTYpO1xuICAgIHBsYXlBZ2FpbkJ0bi5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgcGxheUFnYWluQnRuLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IGJCZy5zZXRGaWxsU3R5bGUoMHgzNzk0NWUpKTtcbiAgICBwbGF5QWdhaW5CdG4ub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiBiQmcuc2V0RmlsbFN0eWxlKDB4MmQ3ZDRmKSk7XG4gICAgcGxheUFnYWluQnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHNvdW5kLnBsYXlCZWxsKCk7XG4gICAgICB0aGlzLnNjZW5lLnJlc3RhcnQoKTtcbiAgICB9KTtcblxuICAgIGNhcmQuYWRkKFtzaGFkb3csIHBhcGVyLCBpbm5lclJ1bGUsIGhlYWRlciwgcnVsZSwgc3RhdHMsIHBsYXlBZ2FpbkJ0bl0pO1xuICAgIHRoaXMuZ2FtZU92ZXJHcm91cC5hZGQoW2JhY2tkcm9wLCBjYXJkXSk7XG4gICAgdGhpcy5nYW1lT3Zlckdyb3VwLnNldFZpc2libGUodHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3BhcmtzKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvcjogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5hZGQuY2lyY2xlKHgsIHksIFBoYXNlci5NYXRoLkJldHdlZW4oMywgNiksIGNvbG9yLCAwLjk1KS5zZXREZXB0aCgzMik7XG4gICAgICBjb25zdCBhbmdsZSA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLCBNYXRoLlBJICogMik7XG4gICAgICBjb25zdCBkaXN0ID0gUGhhc2VyLk1hdGguQmV0d2VlbigyNCwgNzIpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogcCxcbiAgICAgICAgeDogeCArIE1hdGguY29zKGFuZ2xlKSAqIGRpc3QsXG4gICAgICAgIHk6IHkgKyBNYXRoLnNpbihhbmdsZSkgKiBkaXN0IC0gMTQsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBzY2FsZTogMC4yLFxuICAgICAgICBkdXJhdGlvbjogUGhhc2VyLk1hdGguQmV0d2VlbigyNDAsIDQyMCksXG4gICAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBwLmRlc3Ryb3koKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU3RlcEJhbm5lcigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2phbW1lZCcpIHtcbiAgICAgIHRoaXMuaHVkU3RlcEJnLnNldFN0cm9rZVN0eWxlKDIuNSwgMHhlODZjNWEpO1xuICAgICAgdGhpcy5odWRTdGVwVGV4dC5zZXRUZXh0KCdQUkVTUyBKQU1NRUQhIENsaWNrIFVOSkFNIHRvIGNsZWFyLicpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ3BsYWNlX2Fwb3N0cm9waGUnKSB7XG4gICAgICB0aGlzLmh1ZFN0ZXBCZy5zZXRTdHJva2VTdHlsZSgyLjUsIDB4NGNhNjZiKTtcbiAgICAgIHRoaXMuaHVkU3RlcFRleHQuc2V0VGV4dCgnU1RFUCAyOiBQbGFjZSB0aGUgYXBvc3Ryb3BoZSAmIFNUQU1QIScpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmh1ZFN0ZXBCZy5zZXRTdHJva2VTdHlsZSgyLCAweGQ0YTI0Yyk7XG4gICAgICBjb25zdCByZW1haW5pbmcgPSB0aGlzLmxldHRlckJsb2Nrcy5maWx0ZXIoKGIpID0+IGIuaXNSZWR1bmRhbnQgJiYgIWIuZWplY3RlZCkubGVuZ3RoO1xuICAgICAgaWYgKHJlbWFpbmluZyA+IDEpIHtcbiAgICAgICAgdGhpcy5odWRTdGVwVGV4dC5zZXRUZXh0KGBTVEVQIDE6IFBvcCBvdXQgJHtyZW1haW5pbmd9IGV4dHJhIGxldHRlcnMhYCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmh1ZFN0ZXBUZXh0LnNldFRleHQoJ1NURVAgMTogVGFwIHRoZSBleHRyYSBsZXR0ZXIgdG8gUE9QIE9VVCEnKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUhVRCgpOiB2b2lkIHtcbiAgICBjb25zdCBlZCA9IHRoaXMuZ2V0Q3VycmVudEVkaXRpb24oKTtcbiAgICB0aGlzLmh1ZEVkaXRpb25UZXh0LnNldFRleHQoZWQubmFtZS50b1VwcGVyQ2FzZSgpKTtcbiAgICB0aGlzLmh1ZFBhcGVyc1RleHQuc2V0VGV4dChgUEFQRVJTOiAke3RoaXMucGFwZXJzUHJpbnRlZH1gKTtcbiAgICB0aGlzLmh1ZFNjb3JlVGV4dC5zZXRUZXh0KGBTQ09SRSAke3RoaXMuc2NvcmV9YCk7XG4gICAgY29uc3QgbXVsdCA9IE1hdGgubWluKDUsIDEgKyBNYXRoLmZsb29yKE1hdGgubWF4KDAsIHRoaXMuc3RyZWFrIC0gMSkgLyAyKSk7XG4gICAgdGhpcy5odWRTdHJlYWtUZXh0LnNldFRleHQoYFNUUkVBSyAke3RoaXMuc3RyZWFrfSAoeCR7bXVsdH0pYCk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMubGlmZURvdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIHRoaXMubGlmZURvdHNbaV0uc2V0RmlsbFN0eWxlKGkgPCB0aGlzLmxpdmVzID8gMHg0Y2E2NmIgOiAweDRhMjMxZCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVLZXlEb3duKGV2OiBLZXlib2FyZEV2ZW50KTogdm9pZCB7XG4gICAgaWYgKGV2LmNvZGUgPT09ICdLZXlNJykge1xuICAgICAgdGhpcy50b2dnbGVNdXRlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIGlmIChldi5jb2RlID09PSAnU3BhY2UnIHx8IGV2LmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgc291bmQucGxheUJlbGwoKTtcbiAgICAgICAgdGhpcy5zY2VuZS5yZXN0YXJ0KCk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdqYW1tZWQnKSB7XG4gICAgICBpZiAoZXYuY29kZSA9PT0gJ1NwYWNlJyB8fCBldi5jb2RlID09PSAnRW50ZXInKSB7XG4gICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuY2xlYXJKYW0oKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3BsYWNlX2Fwb3N0cm9waGUnKSB7XG4gICAgICBpZiAoZXYuY29kZSA9PT0gJ0Fycm93TGVmdCcgfHwgZXYuY29kZSA9PT0gJ0tleUEnKSB7XG4gICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMubW92ZVN0YW1wVG9HYXAodGhpcy5zZWxlY3RlZEdhcEluZGV4IC0gMSwgdHJ1ZSk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdBcnJvd1JpZ2h0JyB8fCBldi5jb2RlID09PSAnS2V5RCcpIHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5tb3ZlU3RhbXBUb0dhcCh0aGlzLnNlbGVjdGVkR2FwSW5kZXggKyAxLCB0cnVlKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYuY29kZSA9PT0gJ1NwYWNlJyB8fCBldi5jb2RlID09PSAnRW50ZXInKSB7XG4gICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuYXR0ZW1wdFN0YW1wKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZCh0aW1lOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodHlwZW9mIG5hdmlnYXRvciA9PT0gJ3VuZGVmaW5lZCcgfHwgIW5hdmlnYXRvci5nZXRHYW1lcGFkcykgcmV0dXJuO1xuICAgIGlmICh0aW1lIC0gdGhpcy5sYXN0R2FtZXBhZFRpbWUgPCAxODApIHJldHVybjtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCk7XG4gICAgY29uc3QgcGFkID0gcGFkcz8uWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICBjb25zdCBsZWZ0ID0gcGFkLmF4ZXNbMF0gPCAtMC41IHx8IHBhZC5idXR0b25zWzE0XT8ucHJlc3NlZDtcbiAgICBjb25zdCByaWdodCA9IHBhZC5heGVzWzBdID4gMC41IHx8IHBhZC5idXR0b25zWzE1XT8ucHJlc3NlZDtcbiAgICBjb25zdCBjb25maXJtID0gcGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQ7XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3BsYWNlX2Fwb3N0cm9waGUnKSB7XG4gICAgICBpZiAobGVmdCkge1xuICAgICAgICB0aGlzLmxhc3RHYW1lcGFkVGltZSA9IHRpbWU7XG4gICAgICAgIHRoaXMubW92ZVN0YW1wVG9HYXAodGhpcy5zZWxlY3RlZEdhcEluZGV4IC0gMSwgdHJ1ZSk7XG4gICAgICB9IGVsc2UgaWYgKHJpZ2h0KSB7XG4gICAgICAgIHRoaXMubGFzdEdhbWVwYWRUaW1lID0gdGltZTtcbiAgICAgICAgdGhpcy5tb3ZlU3RhbXBUb0dhcCh0aGlzLnNlbGVjdGVkR2FwSW5kZXggKyAxLCB0cnVlKTtcbiAgICAgIH0gZWxzZSBpZiAoY29uZmlybSkge1xuICAgICAgICB0aGlzLmxhc3RHYW1lcGFkVGltZSA9IHRpbWU7XG4gICAgICAgIHRoaXMuYXR0ZW1wdFN0YW1wKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnamFtbWVkJyAmJiBjb25maXJtKSB7XG4gICAgICB0aGlzLmxhc3RHYW1lcGFkVGltZSA9IHRpbWU7XG4gICAgICB0aGlzLmNsZWFySmFtKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnZ2FtZW92ZXInICYmIGNvbmZpcm0pIHtcbiAgICAgIHRoaXMubGFzdEdhbWVwYWRUaW1lID0gdGltZTtcbiAgICAgIHRoaXMuc2NlbmUucmVzdGFydCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyAyMDQ4LCBoIC8gMTAyNCk7XG4gICAgdGhpcy5iZy5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNjYWxlKGJnU2NhbGUpO1xuICAgIHRoaXMudmlnbmV0dGUuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTaXplKHcsIGgpO1xuXG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0ODAgfHwgdyA8IDcyMDtcbiAgICBjb25zdCB1aVNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5taW4odyAvIDExODAsIGggLyA2ODApLCAwLjU0LCAxLjApO1xuXG4gICAgdGhpcy5wcmVzc1ggPSB3ICogMC41O1xuICAgIHRoaXMucHJlc3NZID0gaCAqIChjb21wYWN0ID8gMC41MiA6IDAuNTMpO1xuICAgIHRoaXMucHJlc3NTY2FsZSA9IHVpU2NhbGUgKiAoY29tcGFjdCA/IDAuOTIgOiAxLjAyKTtcblxuICAgIHRoaXMucHJlc3NGcmFtZS5zZXRQb3NpdGlvbih0aGlzLnByZXNzWCwgdGhpcy5wcmVzc1kpLnNldFNjYWxlKHRoaXMucHJlc3NTY2FsZSk7XG5cbiAgICBjb25zdCBnZWFyU2NhbGUgPSB0aGlzLnByZXNzU2NhbGUgKiAwLjQ4O1xuICAgIHRoaXMuZ2VhckxlZnRcbiAgICAgIC5zZXRQb3NpdGlvbih0aGlzLnByZXNzWCAtIDE4NCAqIHRoaXMucHJlc3NTY2FsZSwgdGhpcy5wcmVzc1kgLSAzMCAqIHRoaXMucHJlc3NTY2FsZSlcbiAgICAgIC5zZXRTY2FsZShnZWFyU2NhbGUpO1xuICAgIHRoaXMuZ2VhclJpZ2h0XG4gICAgICAuc2V0UG9zaXRpb24odGhpcy5wcmVzc1ggKyAxODQgKiB0aGlzLnByZXNzU2NhbGUsIHRoaXMucHJlc3NZIC0gMzAgKiB0aGlzLnByZXNzU2NhbGUpXG4gICAgICAuc2V0U2NhbGUoZ2VhclNjYWxlKTtcblxuICAgIC8vIENvbnZleW9yICYgdHJheSBjZW50ZXJlZCBpbnNpZGUgdGhlIG9wZW4gcHJlc3Mgd2luZG93XG4gICAgdGhpcy50cmF5WSA9IHRoaXMucHJlc3NZICsgMjYgKiB0aGlzLnByZXNzU2NhbGU7XG4gICAgdGhpcy5yYWlsWSA9IHRoaXMudHJheVkgLSA3NiAqIHRoaXMucHJlc3NTY2FsZTtcblxuICAgIHRoaXMuY29udmV5b3JHcm91cFxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMucHJlc3NYLCB0aGlzLnRyYXlZICsgNDYgKiB0aGlzLnByZXNzU2NhbGUpXG4gICAgICAuc2V0U2NhbGUodGhpcy5wcmVzc1NjYWxlKTtcbiAgICB0aGlzLnRyYXlHcm91cC5zZXRQb3NpdGlvbih0aGlzLnByZXNzWCwgdGhpcy50cmF5WSk7XG5cbiAgICB0aGlzLmFwb3N0cm9waGVTdGFtcC5zZXRTY2FsZSh0aGlzLnByZXNzU2NhbGUgKiAwLjI4KTtcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3BsYWNlX2Fwb3N0cm9waGUnICYmIHRoaXMuZ2FwU2xvdHNbdGhpcy5zZWxlY3RlZEdhcEluZGV4XSkge1xuICAgICAgY29uc3Qgc3ggPSB0aGlzLnRyYXlHcm91cC54ICsgdGhpcy5nYXBTbG90c1t0aGlzLnNlbGVjdGVkR2FwSW5kZXhdLng7XG4gICAgICB0aGlzLmFwb3N0cm9waGVTdGFtcC5zZXRQb3NpdGlvbihzeCwgdGhpcy5yYWlsWSk7XG4gICAgICB0aGlzLnN0YW1wR2xvdy5zZXRQb3NpdGlvbihzeCwgdGhpcy5yYWlsWSk7XG4gICAgfVxuXG4gICAgLy8gU2lkZSBjaGFyYWN0ZXJzIC8gbmV3c3BhcGVyIHN0YWNrIG9uIHdpZGVyIHNjcmVlbnNcbiAgICBjb25zdCBzaWRlT2Zmc2V0ID0gTWF0aC5taW4odyAqIDAuMzcsIDM5MCAqIHVpU2NhbGUpO1xuICAgIHRoaXMudHlwZXNldHRlclxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMucHJlc3NYIC0gc2lkZU9mZnNldCwgaCAqIChjb21wYWN0ID8gMC45MCA6IDAuODUpKVxuICAgICAgLnNldFNjYWxlKHVpU2NhbGUgKiAoY29tcGFjdCA/IDAuNDQgOiAwLjU2KSlcbiAgICAgIC5zZXRWaXNpYmxlKHcgPj0gNjgwKTtcblxuICAgIHRoaXMuc3RhY2tHcm91cFxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMucHJlc3NYICsgc2lkZU9mZnNldCwgdGhpcy5wcmVzc1kgKyA2MiAqIHVpU2NhbGUpXG4gICAgICAuc2V0U2NhbGUodWlTY2FsZSAqIChjb21wYWN0ID8gMC43NSA6IDAuOTUpKVxuICAgICAgLnNldFZpc2libGUodyA+PSA2ODApO1xuXG4gICAgLy8gQWN0aW9uIGJhciAmIEphbSBiYW5uZXIgY2VudGVyZWQgY2xlYW5seSBiZWxvdyB0aGUgcHJlc3NcbiAgICBjb25zdCBib3R0b21ZID0gTWF0aC5taW4oaCAtIDQ2LCB0aGlzLnByZXNzWSArIDIyMCAqIHRoaXMucHJlc3NTY2FsZSk7XG4gICAgY29uc3QgYmFyU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLm1pbigodyAtIDI0KSAvIDQ0MCwgdWlTY2FsZSAqIDEuMDUpLCAwLjY1LCAxLjApO1xuICAgIHRoaXMuYWN0aW9uR3JvdXAuc2V0UG9zaXRpb24odyAvIDIsIGJvdHRvbVkpLnNldFNjYWxlKGJhclNjYWxlKTtcblxuICAgIGNvbnN0IGphbVNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5taW4oKHcgLSAyNCkgLyA1NjAsIHVpU2NhbGUgKiAxLjA1KSwgMC42LCAxLjApO1xuICAgIHRoaXMuamFtR3JvdXAuc2V0UG9zaXRpb24odyAvIDIsIGJvdHRvbVkgLSA0KS5zZXRTY2FsZShqYW1TY2FsZSk7XG5cbiAgICB0aGlzLmVkaXRpb25CYW5uZXIuc2V0UG9zaXRpb24odyAvIDIsIGggKiAwLjQ2KS5zZXRTY2FsZShiYXJTY2FsZSk7XG5cbiAgICAvLyBIVUQgc2FmZS16b25lIGxheW91dCAobm9uLW92ZXJsYXBwaW5nIGFjcm9zcyBkZXNrdG9wLCBlZGl0b3IgcGFuZSwgYW5kIG1vYmlsZSBsYW5kc2NhcGUpXG4gICAgY29uc3QgaHVkU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLm1pbih3IC8gMTAwMCwgaCAvIDU0MCksIDAuNjgsIDEuMCk7XG4gICAgdGhpcy5odWRMZWZ0LnNldFBvc2l0aW9uKDE2LCAxNCkuc2V0U2NhbGUoaHVkU2NhbGUpO1xuICAgIHRoaXMuaHVkUmlnaHQuc2V0UG9zaXRpb24odyAtIDE2IC0gMjA4ICogaHVkU2NhbGUsIDE0KS5zZXRTY2FsZShodWRTY2FsZSk7XG5cbiAgICAvLyBPbiBuYXJyb3cgc2NyZWVucyBwdXQgc3RlcCByaWJib24gc2xpZ2h0bHkgbG93ZXIgYmVsb3cgdG9wIGJhciBzbyBpdCBuZXZlciBjb2xsaWRlc1xuICAgIGNvbnN0IHRvcENlbnRlckZpdHMgPSB3ID49IDg2MDtcbiAgICB0aGlzLmh1ZENlbnRlclxuICAgICAgLnNldFBvc2l0aW9uKHcgLyAyLCB0b3BDZW50ZXJGaXRzID8gMzggOiA4OCAqIGh1ZFNjYWxlICsgMTIpXG4gICAgICAuc2V0U2NhbGUoaHVkU2NhbGUpO1xuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIHRoaXMucmVuZGVyR2FtZU92ZXJDYXJkKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0U2VjOiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBHZWFyIHJvdGF0aW9uXG4gICAgY29uc3QgZ2VhclNwZWVkID1cbiAgICAgIHRoaXMucGhhc2UgPT09ICdqYW1tZWQnXG4gICAgICAgID8gMFxuICAgICAgICA6IHRoaXMucGhhc2UgPT09ICdyb2xsaW5nX2luJ1xuICAgICAgICAgID8gMi4yXG4gICAgICAgICAgOiAwLjU1ICsgdGhpcy5lZGl0aW9uSW5kZXggKiAwLjI1O1xuICAgIHRoaXMuZ2VhckxlZnQucm90YXRpb24gKz0gZHRTZWMgKiBnZWFyU3BlZWQ7XG4gICAgdGhpcy5nZWFyUmlnaHQucm90YXRpb24gLT0gZHRTZWMgKiBnZWFyU3BlZWQ7XG5cbiAgICAvLyBDb252ZXlvciBiZWx0IHNsYXQgc2Nyb2xsaW5nXG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdqYW1tZWQnICYmIHRoaXMucGhhc2UgIT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIGNvbnN0IGJlbHRTcGVlZCA9IHRoaXMucGhhc2UgPT09ICdyb2xsaW5nX2luJyA/IDIyMCA6IDI4ICsgdGhpcy5lZGl0aW9uSW5kZXggKiAxNDtcbiAgICAgIHRoaXMuYmVsdE9mZnNldCA9ICh0aGlzLmJlbHRPZmZzZXQgKyBiZWx0U3BlZWQgKiBkdFNlYykgJSAzODtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5jb252ZXlvclNsYXRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHRoaXMuY29udmV5b3JTbGF0c1tpXS54ID0gLTI2MCArIGkgKiAzOCArIHRoaXMuYmVsdE9mZnNldDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBGbHlpbmcgZWplY3RlZCBtZXRhbCBsZXR0ZXJzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZmx5aW5nTGV0dGVycy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgZmwgPSB0aGlzLmZseWluZ0xldHRlcnNbaV07XG4gICAgICBmbC52eSArPSA5ODAgKiBkdFNlYztcbiAgICAgIGZsLmNvbnRhaW5lci54ICs9IGZsLnZ4ICogZHRTZWM7XG4gICAgICBmbC5jb250YWluZXIueSArPSBmbC52eSAqIGR0U2VjO1xuICAgICAgZmwuY29udGFpbmVyLnJvdGF0aW9uICs9IGZsLnJvdFNwZWVkICogZHRTZWM7XG4gICAgICBmbC5saWZlIC09IGR0U2VjO1xuICAgICAgaWYgKGZsLmxpZmUgPD0gMCB8fCBmbC5jb250YWluZXIueSA+IHRoaXMuc2NhbGUuaGVpZ2h0ICsgODApIHtcbiAgICAgICAgZmwuY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5mbHlpbmdMZXR0ZXJzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDb252ZXlvciB0aW1lciBjb3VudGRvd24gZHVyaW5nIGFjdGl2ZSBpbnB1dCBwaGFzZXNcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2VqZWN0X2xldHRlcnMnIHx8IHRoaXMucGhhc2UgPT09ICdwbGFjZV9hcG9zdHJvcGhlJykge1xuICAgICAgdGhpcy50aW1lUmVtYWluaW5nID0gTWF0aC5tYXgoMCwgdGhpcy50aW1lUmVtYWluaW5nIC0gZHRTZWMpO1xuICAgICAgY29uc3QgcmF0aW8gPSB0aGlzLnRpbWVMaW1pdCA+IDAgPyB0aGlzLnRpbWVSZW1haW5pbmcgLyB0aGlzLnRpbWVMaW1pdCA6IDA7XG4gICAgICB0aGlzLnRpbWVyQmFyRmlsbC53aWR0aCA9IE1hdGgubWF4KDIsICh0aGlzLnRpbWVyQmFyV2lkdGggLSA0KSAqIHJhdGlvKTtcbiAgICAgIGlmIChyYXRpbyA+IDAuNDUpIHtcbiAgICAgICAgdGhpcy50aW1lckJhckZpbGwuc2V0RmlsbFN0eWxlKDB4NGNhNjZiKTtcbiAgICAgIH0gZWxzZSBpZiAocmF0aW8gPiAwLjIyKSB7XG4gICAgICAgIHRoaXMudGltZXJCYXJGaWxsLnNldEZpbGxTdHlsZSgweGU1YTIzZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnRpbWVyQmFyRmlsbC5zZXRGaWxsU3R5bGUoMHhkOTQ4M2IpO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy50aW1lUmVtYWluaW5nIDw9IDApIHtcbiAgICAgICAgdGhpcy5oYW5kbGVUaW1lT3V0KCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1dpbmRvd1N0YXRlKCk6IHZvaWQge1xuICAgIGlmICghd2luZG93LmdhbWUpIHJldHVybjtcbiAgICBjb25zdCBlZCA9IHRoaXMuZ2V0Q3VycmVudEVkaXRpb24oKTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHtcbiAgICAgIHNjcmVlbjogdGhpcy5waGFzZSA9PT0gJ2dhbWVvdmVyJyA/ICdnYW1lb3ZlcicgOiAncGxheWluZycsXG4gICAgICBwaGFzZTogdGhpcy5waGFzZSxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgYmVzdFN0cmVhazogdGhpcy5iZXN0U3RyZWFrLFxuICAgICAgcGFwZXJzUHJpbnRlZDogdGhpcy5wYXBlcnNQcmludGVkLFxuICAgICAgZWRpdGlvbkluZGV4OiB0aGlzLmVkaXRpb25JbmRleCxcbiAgICAgIGVkaXRpb25OYW1lOiBlZC5uYW1lLFxuICAgICAgY3VycmVudFdvcmRQYWlyOiB0aGlzLmN1cnJlbnREZWZcbiAgICAgICAgPyBgJHt0aGlzLmN1cnJlbnREZWYud29yZDF9ICsgJHt0aGlzLmN1cnJlbnREZWYud29yZDJ9YFxuICAgICAgICA6ICcnLFxuICAgICAgdGFyZ2V0Q29udHJhY3Rpb246IHRoaXMuY3VycmVudERlZiA/IHRoaXMuY3VycmVudERlZi5jb250cmFjdGlvbiA6ICcnLFxuICAgICAgc2VsZWN0ZWRHYXBJbmRleDogdGhpcy5zZWxlY3RlZEdhcEluZGV4LFxuICAgICAgY29ycmVjdEdhcEluZGV4OiB0aGlzLmN1cnJlbnREZWYgPyB0aGlzLmN1cnJlbnREZWYuY29ycmVjdEdhcEluZGV4IDogMCxcbiAgICAgIHRpbWVSZW1haW5pbmc6IE1hdGgucm91bmQodGhpcy50aW1lUmVtYWluaW5nICogMTApIC8gMTAsXG4gICAgICBpc0phbW1lZDogdGhpcy5waGFzZSA9PT0gJ2phbW1lZCcsXG4gICAgICBwbGF5ZXI6IHsgeDogTWF0aC5yb3VuZCh0aGlzLnByZXNzWCksIHk6IE1hdGgucm91bmQodGhpcy5wcmVzc1kpIH0sXG4gICAgfTtcbiAgfVxuXG4gIHVwZGF0ZSh0aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdFNlYyA9IE1hdGgubWluKDAuMSwgZGVsdGEgLyAxMDAwKTtcbiAgICB0aGlzLnBvbGxHYW1lcGFkKHRpbWUpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHRTZWMpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBDb250cmFjdGlvbkRlZiwgRWRpdGlvbkNvbmZpZyB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIFJhd0NvbnRyYWN0aW9uIHtcbiAgd29yZDE6IHN0cmluZztcbiAgd29yZDI6IHN0cmluZztcbiAgZWplY3RXb3JkMkluZGljZXM6IG51bWJlcltdO1xuICB0aWVyOiAxIHwgMiB8IDM7XG59XG5cbmZ1bmN0aW9uIGJ1aWxkQ29udHJhY3Rpb24ocmF3OiBSYXdDb250cmFjdGlvbik6IENvbnRyYWN0aW9uRGVmIHtcbiAgY29uc3QgZWplY3RTZXQgPSBuZXcgU2V0KHJhdy5lamVjdFdvcmQySW5kaWNlcyk7XG4gIGNvbnN0IHJlbW92ZWRDaGFyczogc3RyaW5nW10gPSBbXTtcbiAgY29uc3Qga2VwdFdvcmQyOiBzdHJpbmdbXSA9IFtdO1xuXG4gIGZvciAobGV0IGkgPSAwOyBpIDwgcmF3LndvcmQyLmxlbmd0aDsgaSsrKSB7XG4gICAgaWYgKGVqZWN0U2V0LmhhcyhpKSkge1xuICAgICAgcmVtb3ZlZENoYXJzLnB1c2gocmF3LndvcmQyW2ldKTtcbiAgICB9IGVsc2Uge1xuICAgICAga2VwdFdvcmQyLnB1c2gocmF3LndvcmQyW2ldKTtcbiAgICB9XG4gIH1cblxuICBjb25zdCBmaXJzdEVqZWN0SW5Xb3JkMiA9IE1hdGgubWluKC4uLnJhdy5lamVjdFdvcmQySW5kaWNlcyk7XG4gIC8vIEluIHRoZSBjb21iaW5lZCByZW1haW5pbmcgbGV0dGVyczpcbiAgLy8gaW5kaWNlcyAwIC4uIHdvcmQxLmxlbmd0aCAtIDEgYXJlIHdvcmQxXG4gIC8vIGluZGljZXMgd29yZDEubGVuZ3RoIC4uIHdvcmQxLmxlbmd0aCArIGZpcnN0RWplY3RJbldvcmQyIC0gMSBhcmUga2VwdCBsZXR0ZXJzIG9mIHdvcmQyIGJlZm9yZSB0aGUgZ2FwXG4gIC8vIEdhcCBrIHNpdHMgYmV0d2VlbiByZW1haW5pbmdba10gYW5kIHJlbWFpbmluZ1trICsgMV1cbiAgY29uc3QgY2hhcnNCZWZvcmVHYXAgPSByYXcud29yZDEubGVuZ3RoICsgZmlyc3RFamVjdEluV29yZDI7XG4gIGNvbnN0IGNvcnJlY3RHYXBJbmRleCA9IGNoYXJzQmVmb3JlR2FwIC0gMTtcblxuICBjb25zdCByZW1haW5pbmcgPSByYXcud29yZDEgKyBrZXB0V29yZDIuam9pbignJyk7XG4gIGNvbnN0IGNvbnRyYWN0aW9uID1cbiAgICByZW1haW5pbmcuc2xpY2UoMCwgY2hhcnNCZWZvcmVHYXApICsgXCInXCIgKyByZW1haW5pbmcuc2xpY2UoY2hhcnNCZWZvcmVHYXApO1xuXG4gIHJldHVybiB7XG4gICAgaWQ6IGAke3Jhdy53b3JkMX1fJHtyYXcud29yZDJ9YCxcbiAgICB3b3JkMTogcmF3LndvcmQxLFxuICAgIHdvcmQyOiByYXcud29yZDIsXG4gICAgZWplY3RXb3JkMkluZGljZXM6IFsuLi5yYXcuZWplY3RXb3JkMkluZGljZXNdLnNvcnQoKGEsIGIpID0+IGEgLSBiKSxcbiAgICBjb250cmFjdGlvbixcbiAgICBjb3JyZWN0R2FwSW5kZXgsXG4gICAgcmVtb3ZlZFRleHQ6IHJlbW92ZWRDaGFycy5qb2luKCcnKSxcbiAgICB0aWVyOiByYXcudGllcixcbiAgfTtcbn1cblxuY29uc3QgUkFXX0NPTlRSQUNUSU9OUzogUmF3Q29udHJhY3Rpb25bXSA9IFtcbiAgLy8gRWRpdGlvbiAxOiBNb3JuaW5nIEVkaXRpb24gKHNpbmdsZS1sZXR0ZXIgcmVtb3ZhbHM6IG5vdCwgYW0sIGlzLCB1cylcbiAgeyB3b3JkMTogJ2RvJywgd29yZDI6ICdub3QnLCBlamVjdFdvcmQySW5kaWNlczogWzFdLCB0aWVyOiAxIH0sXG4gIHsgd29yZDE6ICdkaWQnLCB3b3JkMjogJ25vdCcsIGVqZWN0V29yZDJJbmRpY2VzOiBbMV0sIHRpZXI6IDEgfSxcbiAgeyB3b3JkMTogJ2lzJywgd29yZDI6ICdub3QnLCBlamVjdFdvcmQySW5kaWNlczogWzFdLCB0aWVyOiAxIH0sXG4gIHsgd29yZDE6ICdhcmUnLCB3b3JkMjogJ25vdCcsIGVqZWN0V29yZDJJbmRpY2VzOiBbMV0sIHRpZXI6IDEgfSxcbiAgeyB3b3JkMTogJ3dhcycsIHdvcmQyOiAnbm90JywgZWplY3RXb3JkMkluZGljZXM6IFsxXSwgdGllcjogMSB9LFxuICB7IHdvcmQxOiAnSScsIHdvcmQyOiAnYW0nLCBlamVjdFdvcmQySW5kaWNlczogWzBdLCB0aWVyOiAxIH0sXG4gIHsgd29yZDE6ICdpdCcsIHdvcmQyOiAnaXMnLCBlamVjdFdvcmQySW5kaWNlczogWzBdLCB0aWVyOiAxIH0sXG4gIHsgd29yZDE6ICdzaGUnLCB3b3JkMjogJ2lzJywgZWplY3RXb3JkMkluZGljZXM6IFswXSwgdGllcjogMSB9LFxuICB7IHdvcmQxOiAnaGUnLCB3b3JkMjogJ2lzJywgZWplY3RXb3JkMkluZGljZXM6IFswXSwgdGllcjogMSB9LFxuICB7IHdvcmQxOiAnbGV0Jywgd29yZDI6ICd1cycsIGVqZWN0V29yZDJJbmRpY2VzOiBbMF0sIHRpZXI6IDEgfSxcblxuICAvLyBFZGl0aW9uIDI6IEFmdGVybm9vbiBFZGl0aW9uIChhcmUsIGhhdmUsIHdpbGwsIGNhbiArIG5vdClcbiAgeyB3b3JkMTogJ3lvdScsIHdvcmQyOiAnYXJlJywgZWplY3RXb3JkMkluZGljZXM6IFswXSwgdGllcjogMiB9LFxuICB7IHdvcmQxOiAnd2UnLCB3b3JkMjogJ2FyZScsIGVqZWN0V29yZDJJbmRpY2VzOiBbMF0sIHRpZXI6IDIgfSxcbiAgeyB3b3JkMTogJ3RoZXknLCB3b3JkMjogJ2FyZScsIGVqZWN0V29yZDJJbmRpY2VzOiBbMF0sIHRpZXI6IDIgfSxcbiAgeyB3b3JkMTogJ3RoZXknLCB3b3JkMjogJ2hhdmUnLCBlamVjdFdvcmQySW5kaWNlczogWzAsIDFdLCB0aWVyOiAyIH0sXG4gIHsgd29yZDE6ICd3ZScsIHdvcmQyOiAnaGF2ZScsIGVqZWN0V29yZDJJbmRpY2VzOiBbMCwgMV0sIHRpZXI6IDIgfSxcbiAgeyB3b3JkMTogJ0knLCB3b3JkMjogJ2hhdmUnLCBlamVjdFdvcmQySW5kaWNlczogWzAsIDFdLCB0aWVyOiAyIH0sXG4gIHsgd29yZDE6ICd5b3UnLCB3b3JkMjogJ2hhdmUnLCBlamVjdFdvcmQySW5kaWNlczogWzAsIDFdLCB0aWVyOiAyIH0sXG4gIHsgd29yZDE6ICd3ZScsIHdvcmQyOiAnd2lsbCcsIGVqZWN0V29yZDJJbmRpY2VzOiBbMCwgMV0sIHRpZXI6IDIgfSxcbiAgeyB3b3JkMTogJ3NoZScsIHdvcmQyOiAnd2lsbCcsIGVqZWN0V29yZDJJbmRpY2VzOiBbMCwgMV0sIHRpZXI6IDIgfSxcbiAgeyB3b3JkMTogJ2NhbicsIHdvcmQyOiAnbm90JywgZWplY3RXb3JkMkluZGljZXM6IFswLCAxXSwgdGllcjogMiB9LFxuXG4gIC8vIEVkaXRpb24gMzogQnJlYWtpbmcgTmV3cyAobG9uZ2VyIHdvcmRzLCBjb3VsZC93b3VsZC9zaG91bGQsIGRvZXMgbm90LCBoYWQvd291bGQpXG4gIHsgd29yZDE6ICdkb2VzJywgd29yZDI6ICdub3QnLCBlamVjdFdvcmQySW5kaWNlczogWzFdLCB0aWVyOiAzIH0sXG4gIHsgd29yZDE6ICdoYXZlJywgd29yZDI6ICdub3QnLCBlamVjdFdvcmQySW5kaWNlczogWzFdLCB0aWVyOiAzIH0sXG4gIHsgd29yZDE6ICdjb3VsZCcsIHdvcmQyOiAnbm90JywgZWplY3RXb3JkMkluZGljZXM6IFsxXSwgdGllcjogMyB9LFxuICB7IHdvcmQxOiAnd291bGQnLCB3b3JkMjogJ25vdCcsIGVqZWN0V29yZDJJbmRpY2VzOiBbMV0sIHRpZXI6IDMgfSxcbiAgeyB3b3JkMTogJ3Nob3VsZCcsIHdvcmQyOiAnbm90JywgZWplY3RXb3JkMkluZGljZXM6IFsxXSwgdGllcjogMyB9LFxuICB7IHdvcmQxOiAnd291bGQnLCB3b3JkMjogJ2hhdmUnLCBlamVjdFdvcmQySW5kaWNlczogWzAsIDFdLCB0aWVyOiAzIH0sXG4gIHsgd29yZDE6ICdjb3VsZCcsIHdvcmQyOiAnaGF2ZScsIGVqZWN0V29yZDJJbmRpY2VzOiBbMCwgMV0sIHRpZXI6IDMgfSxcbiAgeyB3b3JkMTogJ3RoZXknLCB3b3JkMjogJ3dpbGwnLCBlamVjdFdvcmQySW5kaWNlczogWzAsIDFdLCB0aWVyOiAzIH0sXG4gIHsgd29yZDE6ICd5b3UnLCB3b3JkMjogJ3dpbGwnLCBlamVjdFdvcmQySW5kaWNlczogWzAsIDFdLCB0aWVyOiAzIH0sXG4gIHsgd29yZDE6ICdJJywgd29yZDI6ICd3b3VsZCcsIGVqZWN0V29yZDJJbmRpY2VzOiBbMCwgMSwgMiwgM10sIHRpZXI6IDMgfSxcbiAgeyB3b3JkMTogJ3NoZScsIHdvcmQyOiAnd291bGQnLCBlamVjdFdvcmQySW5kaWNlczogWzAsIDEsIDIsIDNdLCB0aWVyOiAzIH0sXG4gIHsgd29yZDE6ICd0aGF0Jywgd29yZDI6ICdpcycsIGVqZWN0V29yZDJJbmRpY2VzOiBbMF0sIHRpZXI6IDMgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBDT05UUkFDVElPTlM6IENvbnRyYWN0aW9uRGVmW10gPSBSQVdfQ09OVFJBQ1RJT05TLm1hcChidWlsZENvbnRyYWN0aW9uKTtcblxuZXhwb3J0IGNvbnN0IEVESVRJT05TOiBFZGl0aW9uQ29uZmlnW10gPSBbXG4gIHtcbiAgICBsZXZlbDogMSxcbiAgICBuYW1lOiAnTW9ybmluZyBFZGl0aW9uJyxcbiAgICBzdWJ0aXRsZTogJ1N0ZWFkeSBQcmVzcyBcdTIwMjIgU2luZ2xlLUxldHRlciBDb250cmFjdGlvbnMnLFxuICAgIHRpbWVMaW1pdFNlYzogMjgsXG4gICAgcGFwZXJzUmVxdWlyZWQ6IDUsXG4gICAgaGFzU211ZGdlczogZmFsc2UsXG4gIH0sXG4gIHtcbiAgICBsZXZlbDogMixcbiAgICBuYW1lOiAnQWZ0ZXJub29uIEVkaXRpb24nLFxuICAgIHN1YnRpdGxlOiAnRmFzdGVyIEJlbHQgXHUyMDIyIE11bHRpLUxldHRlciBDb250cmFjdGlvbnMnLFxuICAgIHRpbWVMaW1pdFNlYzogMjMsXG4gICAgcGFwZXJzUmVxdWlyZWQ6IDUsXG4gICAgaGFzU211ZGdlczogZmFsc2UsXG4gIH0sXG4gIHtcbiAgICBsZXZlbDogMyxcbiAgICBuYW1lOiAnQnJlYWtpbmcgTmV3cycsXG4gICAgc3VidGl0bGU6ICdSdXNoIFByZXNzIFx1MjAyMiBUcmlja3kgV29yZHMgJiBJbmsgU211ZGdlcyEnLFxuICAgIHRpbWVMaW1pdFNlYzogMTksXG4gICAgcGFwZXJzUmVxdWlyZWQ6IDYsXG4gICAgaGFzU211ZGdlczogdHJ1ZSxcbiAgfSxcbiAge1xuICAgIGxldmVsOiA0LFxuICAgIG5hbWU6ICdFeHRyYSEgRXh0cmEhJyxcbiAgICBzdWJ0aXRsZTogJ0Z1bGwgU3BlZWQgXHUyMDIyIE1hc3RlciBUeXBlc2V0dGVyIFJ1bicsXG4gICAgdGltZUxpbWl0U2VjOiAxNixcbiAgICBwYXBlcnNSZXF1aXJlZDogOTk5LFxuICAgIGhhc1NtdWRnZXM6IHRydWUsXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0Q29udHJhY3Rpb25zRm9yRWRpdGlvbihlZGl0aW9uTGV2ZWw6IG51bWJlcik6IENvbnRyYWN0aW9uRGVmW10ge1xuICBpZiAoZWRpdGlvbkxldmVsIDw9IDEpIHtcbiAgICByZXR1cm4gQ09OVFJBQ1RJT05TLmZpbHRlcigoYykgPT4gYy50aWVyID09PSAxKTtcbiAgfVxuICBpZiAoZWRpdGlvbkxldmVsID09PSAyKSB7XG4gICAgcmV0dXJuIENPTlRSQUNUSU9OUy5maWx0ZXIoKGMpID0+IGMudGllciA9PT0gMik7XG4gIH1cbiAgaWYgKGVkaXRpb25MZXZlbCA9PT0gMykge1xuICAgIHJldHVybiBDT05UUkFDVElPTlMuZmlsdGVyKChjKSA9PiBjLnRpZXIgPT09IDMpO1xuICB9XG4gIHJldHVybiBDT05UUkFDVElPTlM7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgc291bmQgfSBmcm9tICcuLi9hdWRpby9zb3VuZCc7XG5pbXBvcnQgeyBnZXRDYWNoZWRSZWNvcmRzIH0gZnJvbSAnLi4vc3RvcmFnZSc7XG5cbmV4cG9ydCBjbGFzcyBUaXRsZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBiZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBnZWFyTGVmdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBnZWFyUmlnaHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcHJlc3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdHlwZXNldHRlciE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgbmV3c3BhcGVyITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHZpZ25ldHRlITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSB0aXRsZUdyb3VwITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzdGFydEJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbXV0ZUJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbXV0ZUxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZHVzdE1vdGVzOiB7IHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkFyYzsgc3BlZWRZOiBudW1iZXI7IHBoYXNlOiBudW1iZXIgfVtdID0gW107XG4gIHByaXZhdGUgc3RhcnRpbmcgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1RpdGxlU2NlbmUnIH0pO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmR1c3RNb3RlcyA9IFtdO1xuXG4gICAgLy8gQmFja2dyb3VuZCB3b3Jrc2hvcFxuICAgIHRoaXMuYmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncHJpbnRzaG9wX2JnJykuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyBTdWJ0bGUgd2FybSBkYXJrZW5pbmcgbGF5ZXIgc28gdGl0bGUgcGxhcXVlICYgcHJlc3MgcG9wXG4gICAgdGhpcy52aWduZXR0ZSA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAxMDAsIDEwMCwgMHgxNjBmMGEsIDAuMzIpLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gQW5pbWF0ZWQgYnJhc3MgZ2VhcnMgYmVoaW5kIHRoZSBwcmVzc1xuICAgIHRoaXMuZ2VhckxlZnQgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYnJhc3NfZ2VhcicpLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuZ2VhclJpZ2h0ID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2JyYXNzX2dlYXInKS5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIE1pbmlhdHVyZSBicmFzcyBwcmVzcyAmIHR5cGVzZXR0ZXIgJiBuZXdzcGFwZXIgcHJldmlld1xuICAgIHRoaXMucHJlc3MgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncHJlc3NfZnJhbWUnKS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnR5cGVzZXR0ZXIgPSB0aGlzLmFkZC5zcHJpdGUoMCwgMCwgJ3R5cGVzZXR0ZXInLCAwKS5zZXRPcmlnaW4oMC41LCAxKTtcbiAgICB0aGlzLm5ld3NwYXBlciA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICduZXdzcGFwZXJfc2hlZXQnKS5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIFdhcm0gZ29sZGVuIHdvcmtzaG9wIGR1c3QgbW90ZXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE2OyBpKyspIHtcbiAgICAgIGNvbnN0IG1vdGUgPSB0aGlzLmFkZC5jaXJjbGUoXG4gICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oMCwgdGhpcy5zY2FsZS53aWR0aCksXG4gICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oMCwgdGhpcy5zY2FsZS5oZWlnaHQpLFxuICAgICAgICBQaGFzZXIuTWF0aC5CZXR3ZWVuKDIsIDQpLFxuICAgICAgICAweGY1ZDQ4NyxcbiAgICAgICAgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuMTgsIDAuNDUpXG4gICAgICApO1xuICAgICAgdGhpcy5kdXN0TW90ZXMucHVzaCh7XG4gICAgICAgIHNwcml0ZTogbW90ZSxcbiAgICAgICAgc3BlZWRZOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oNiwgMTYpLFxuICAgICAgICBwaGFzZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAsIE1hdGguUEkgKiAyKSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuYnVpbGRUaXRsZVVJKCk7XG4gICAgdGhpcy5sYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgY29uc3Qgb25SZXNpemUgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgb25SZXNpemUpO1xuXG4gICAgLy8gS2V5Ym9hcmQgc3RhcnRcbiAgICBjb25zdCBvbktleURvd24gPSAoZXY6IEtleWJvYXJkRXZlbnQpID0+IHtcbiAgICAgIGlmIChldi5jb2RlID09PSAnU3BhY2UnIHx8IGV2LmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5iZWdpbkdhbWUoKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYuY29kZSA9PT0gJ0tleU0nKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlVG9nZ2xlTXV0ZSgpO1xuICAgICAgfVxuICAgIH07XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24nLCBvbktleURvd24pO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgb25SZXNpemUpO1xuICAgICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub2ZmKCdrZXlkb3duJywgb25LZXlEb3duKTtcbiAgICB9KTtcblxuICAgIC8vIFVwZGF0ZSBnbG9iYWwgc3RhdGUgaGFuZGxlXG4gICAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zY3JlZW4gPSAndGl0bGUnO1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUucGhhc2UgPSAncm9sbGluZ19pbic7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRpdGxlVUkoKTogdm9pZCB7XG4gICAgY29uc3QgcmVjb3JkcyA9IGdldENhY2hlZFJlY29yZHMoKTtcbiAgICBjb25zdCBpc0NvYXJzZSA9XG4gICAgICB0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJlxuICAgICAgd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuXG4gICAgdGhpcy50aXRsZUdyb3VwID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuXG4gICAgLy8gVmludGFnZSBicmFzcyAmIGNyZWFtIG5ld3NwYXBlciBoZWFkZXIgY2FyZFxuICAgIGNvbnN0IGNhcmRXID0gNTQwO1xuICAgIGNvbnN0IGNhcmRIID0gcmVjb3Jkcy5iZXN0U2NvcmUgPiAwID8gMjI4IDogMTk2O1xuICAgIGNvbnN0IHNoYWRvdyA9IHRoaXMuYWRkLnJlY3RhbmdsZSg0LCA2LCBjYXJkVywgY2FyZEgsIDB4MGUwOTA2LCAwLjU1KTtcbiAgICBjb25zdCBvdXRlckJyYXNzID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgY2FyZFcsIGNhcmRILCAweDJiMWUxNiwgMC45NClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSg0LCAweGQ0YTI0Yyk7XG4gICAgY29uc3QgaW5uZXJUcmltID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgY2FyZFcgLSAxNCwgY2FyZEggLSAxNCwgMHgwMDAwMDAsIDApXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMS41LCAweDhmNjYyNik7XG5cbiAgICBjb25zdCBraWNrZXIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLWNhcmRIIC8gMiArIDI0LCAnXHUyNjA1ICBUSEUgREFJTFkgQ09OVFJBQ1RJT04gV09SS1NIT1AgIFx1MjYwNScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlIE1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmMGM4NjknLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC1jYXJkSCAvIDIgKyA2NCwgJ0FQT1NUUk9QSEUgVFlQRSBQUkVTUycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMzZweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmNmVlZGInLFxuICAgICAgICBzdHJva2U6ICcjMWExMTBiJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGRpdmlkZXIgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgLWNhcmRIIC8gMiArIDk1LCBjYXJkVyAtIDcwLCAyLCAweGQ0YTI0YywgMC43KTtcblxuICAgIGNvbnN0IGluc3RydWN0aW9ucyA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgMCxcbiAgICAgICAgLWNhcmRIIC8gMiArIDEyOCxcbiAgICAgICAgaXNDb2Fyc2VcbiAgICAgICAgICA/ICcxLiBUYXAgZXh0cmEgbGV0dGVycyB0byBQT1AgdGhlbSBvdXQhXFxuMi4gU2xpZGUgJiBTVEFNUCB0aGUgYXBvc3Ryb3BoZSBpbiB0aGUgZ2FwISdcbiAgICAgICAgICA6ICcxLiBDbGljayBleHRyYSBsZXR0ZXJzIHRvIFBPUCB0aGVtIG91dCFcXG4yLiBTbGlkZSAmIFNUQU1QIHRoZSBhcG9zdHJvcGhlIGluIHRoZSBnYXAhJyxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgICAgY29sb3I6ICcjZWRkY2MwJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgbGluZVNwYWNpbmc6IDQsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMudGl0bGVHcm91cC5hZGQoW3NoYWRvdywgb3V0ZXJCcmFzcywgaW5uZXJUcmltLCBraWNrZXIsIHRpdGxlLCBkaXZpZGVyLCBpbnN0cnVjdGlvbnNdKTtcblxuICAgIGlmIChyZWNvcmRzLmJlc3RTY29yZSA+IDApIHtcbiAgICAgIGNvbnN0IHJlY29yZFRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChcbiAgICAgICAgICAwLFxuICAgICAgICAgIGNhcmRIIC8gMiAtIDI2LFxuICAgICAgICAgIGBCRVNUIFNDT1JFOiAke3JlY29yZHMuYmVzdFNjb3JlfSAgIFx1MjAyMiAgIFBBUEVSUyBQUklOVEVEOiAke3JlY29yZHMuYmVzdFBhcGVyc31gLFxuICAgICAgICAgIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZSBNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgICAgY29sb3I6ICcjZjBjODY5JyxcbiAgICAgICAgICB9XG4gICAgICAgIClcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgdGhpcy50aXRsZUdyb3VwLmFkZChyZWNvcmRUZXh0KTtcbiAgICB9XG5cbiAgICAvLyBCaWcgdGFjdGlsZSBicmFzcyBTdGFydCBidXR0b25cbiAgICB0aGlzLnN0YXJ0QnRuID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIGNvbnN0IGJ0blcgPSAyNjQ7XG4gICAgY29uc3QgYnRuSCA9IDYyO1xuICAgIGNvbnN0IGJ0blNoYWRvdyA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCA1LCBidG5XLCBidG5ILCAweDE0MGMwNiwgMC43KTtcbiAgICBjb25zdCBidG5CZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIGJ0blcsIGJ0bkgsIDB4Yzk4YTJjKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDMsIDB4ZmFlMDlhKTtcbiAgICBjb25zdCBidG5IaWdobGlnaHQgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgLWJ0bkggLyAyICsgOCwgYnRuVyAtIDE2LCAxMCwgMHhmYmU2YWIsIDAuMjUpO1xuICAgIGNvbnN0IGJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMSwgJ1NUQVJUIFBSRVNTJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyNnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzFlMTIwOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5zdGFydEJ0bi5hZGQoW2J0blNoYWRvdywgYnRuQmcsIGJ0bkhpZ2hsaWdodCwgYnRuVGV4dF0pO1xuICAgIHRoaXMuc3RhcnRCdG4uc2V0U2l6ZShidG5XLCBidG5IKTtcbiAgICB0aGlzLnN0YXJ0QnRuLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIHRoaXMuc3RhcnRCdG4ub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgYnRuQmcuc2V0RmlsbFN0eWxlKDB4ZGNhMDNjKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7IHRhcmdldHM6IHRoaXMuc3RhcnRCdG4sIHNjYWxlOiAxLjA0LCBkdXJhdGlvbjogMTAwIH0pO1xuICAgIH0pO1xuICAgIHRoaXMuc3RhcnRCdG4ub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICBidG5CZy5zZXRGaWxsU3R5bGUoMHhjOThhMmMpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHsgdGFyZ2V0czogdGhpcy5zdGFydEJ0biwgc2NhbGU6IDEuMCwgZHVyYXRpb246IDEwMCB9KTtcbiAgICB9KTtcbiAgICB0aGlzLnN0YXJ0QnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuYmVnaW5HYW1lKCk7XG4gICAgfSk7XG5cbiAgICAvLyBHZW50bGUgcHVsc2Ugb24gU3RhcnQgYnV0dG9uXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGJ0bkhpZ2hsaWdodCxcbiAgICAgIGFscGhhOiB7IGZyb206IDAuMTgsIHRvOiAwLjQyIH0sXG4gICAgICBkdXJhdGlvbjogOTAwLFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIHJlcGVhdDogLTEsXG4gICAgfSk7XG5cbiAgICAvLyBNdXRlIGJ1dHRvbiB0b3AtcmlnaHRcbiAgICB0aGlzLm11dGVCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgY29uc3QgbXV0ZUJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgNDgsIDQ4LCAweDJiMWUxNiwgMC45KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIDB4ZDRhMjRjKTtcbiAgICB0aGlzLm11dGVMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBzb3VuZC5pc011dGVkKCkgPyAnT0ZGJyA6ICdTRlgnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZSBNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6IHNvdW5kLmlzTXV0ZWQoKSA/ICcjYjk4OTY4JyA6ICcjZjBjODY5JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5tdXRlQnRuLmFkZChbbXV0ZUJnLCB0aGlzLm11dGVMYWJlbF0pO1xuICAgIHRoaXMubXV0ZUJ0bi5zZXRTaXplKDQ4LCA0OCk7XG4gICAgdGhpcy5tdXRlQnRuLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLm11dGVCdG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy5oYW5kbGVUb2dnbGVNdXRlKCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVUb2dnbGVNdXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IG11dGVkID0gc291bmQudG9nZ2xlTXV0ZSgpO1xuICAgIHRoaXMubXV0ZUxhYmVsLnNldFRleHQobXV0ZWQgPyAnT0ZGJyA6ICdTRlgnKTtcbiAgICB0aGlzLm11dGVMYWJlbC5zZXRDb2xvcihtdXRlZCA/ICcjYjk4OTY4JyA6ICcjZjBjODY5Jyk7XG4gIH1cblxuICBwdWJsaWMgYmVnaW5HYW1lKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXJ0aW5nKSByZXR1cm47XG4gICAgdGhpcy5zdGFydGluZyA9IHRydWU7XG4gICAgc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBzb3VuZC5wbGF5QmVsbCgpO1xuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1BsYXlTY2VuZScpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBDb3ZlciBiYWNrZ3JvdW5kIHNlYW1sZXNzbHlcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2NhbGUoYmdTY2FsZSk7XG4gICAgdGhpcy52aWduZXR0ZS5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNpemUodywgaCk7XG5cbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ4MCB8fCB3IDwgNzAwO1xuICAgIGNvbnN0IHVpU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLm1pbih3IC8gMTAyNCwgaCAvIDY0MCksIDAuNjIsIDEuMDUpO1xuXG4gICAgLy8gUG9zaXRpb24gZGVjb3JhdGl2ZSBwcmVzcywgZ2VhcnMsIHR5cGVzZXR0ZXIsIGFuZCBuZXdzcGFwZXIgYXJvdW5kIHRoZSB3b3JrYmVuY2hcbiAgICBjb25zdCBiZW5jaFkgPSBoICogKGNvbXBhY3QgPyAwLjc4IDogMC43NCk7XG4gICAgY29uc3QgcHJlc3NTY2FsZSA9IHVpU2NhbGUgKiAoY29tcGFjdCA/IDAuNjYgOiAwLjc4KTtcblxuICAgIHRoaXMucHJlc3Muc2V0UG9zaXRpb24odyAqIDAuNSwgYmVuY2hZKS5zZXRTY2FsZShwcmVzc1NjYWxlKTtcblxuICAgIGNvbnN0IGdlYXJTY2FsZSA9IHByZXNzU2NhbGUgKiAwLjQ4O1xuICAgIHRoaXMuZ2VhckxlZnRcbiAgICAgIC5zZXRQb3NpdGlvbih0aGlzLnByZXNzLnggLSAxNzUgKiBwcmVzc1NjYWxlLCB0aGlzLnByZXNzLnkgLSAzNSAqIHByZXNzU2NhbGUpXG4gICAgICAuc2V0U2NhbGUoZ2VhclNjYWxlKTtcbiAgICB0aGlzLmdlYXJSaWdodFxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMucHJlc3MueCArIDE3NSAqIHByZXNzU2NhbGUsIHRoaXMucHJlc3MueSAtIDM1ICogcHJlc3NTY2FsZSlcbiAgICAgIC5zZXRTY2FsZShnZWFyU2NhbGUpO1xuXG4gICAgY29uc3Qgc2lkZU9mZnNldCA9IE1hdGgubWluKHcgKiAwLjM0LCAzNDAgKiB1aVNjYWxlKTtcbiAgICB0aGlzLnR5cGVzZXR0ZXJcbiAgICAgIC5zZXRQb3NpdGlvbih3ICogMC41IC0gc2lkZU9mZnNldCwgaCAqIChjb21wYWN0ID8gMC45MCA6IDAuODUpKVxuICAgICAgLnNldFNjYWxlKHVpU2NhbGUgKiAoY29tcGFjdCA/IDAuNDggOiAwLjYwKSlcbiAgICAgIC5zZXRWaXNpYmxlKHcgPj0gNTQwKTtcblxuICAgIHRoaXMubmV3c3BhcGVyXG4gICAgICAuc2V0UG9zaXRpb24odyAqIDAuNSArIHNpZGVPZmZzZXQsIGJlbmNoWSArIDI4ICogdWlTY2FsZSlcbiAgICAgIC5zZXRTY2FsZSh1aVNjYWxlICogKGNvbXBhY3QgPyAwLjQyIDogMC41NCkpXG4gICAgICAuc2V0VmlzaWJsZSh3ID49IDU0MCk7XG5cbiAgICAvLyBUaXRsZSBjYXJkIGNlbnRlcmVkIHVwcGVyLW1pZGRsZSwgU3RhcnQgYnV0dG9uIHJpZ2h0IGJlbG93XG4gICAgY29uc3QgdGl0bGVTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWluKCh3IC0gMzIpIC8gNTYwLCAoaCAqIDAuNDYpIC8gMjI4KSwgMC41NSwgMS4wKTtcbiAgICB0aGlzLnRpdGxlR3JvdXAuc2V0UG9zaXRpb24odyAvIDIsIGggKiAoY29tcGFjdCA/IDAuMzAgOiAwLjMxKSkuc2V0U2NhbGUodGl0bGVTY2FsZSk7XG5cbiAgICBjb25zdCBidG5TY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKHVpU2NhbGUsIDAuNzUsIDEuMDUpO1xuICAgIHRoaXMuc3RhcnRCdG4uc2V0UG9zaXRpb24odyAvIDIsIGggKiAoY29tcGFjdCA/IDAuNzYgOiAwLjczKSkuc2V0U2NhbGUoYnRuU2NhbGUpO1xuXG4gICAgdGhpcy5tdXRlQnRuLnNldFBvc2l0aW9uKHcgLSA0MCwgMzgpO1xuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IGRlbHRhIC8gMTAwMDtcbiAgICB0aGlzLmdlYXJMZWZ0LnJvdGF0aW9uICs9IGR0ICogMC40NTtcbiAgICB0aGlzLmdlYXJSaWdodC5yb3RhdGlvbiAtPSBkdCAqIDAuNDU7XG5cbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5kdXN0TW90ZXMpIHtcbiAgICAgIG0uc3ByaXRlLnkgLT0gbS5zcGVlZFkgKiBkdDtcbiAgICAgIG0uc3ByaXRlLnggKz0gTWF0aC5zaW4oX3RpbWUgKiAwLjAwMSArIG0ucGhhc2UpICogOCAqIGR0O1xuICAgICAgaWYgKG0uc3ByaXRlLnkgPCAtMTApIHtcbiAgICAgICAgbS5zcHJpdGUueSA9IHRoaXMuc2NhbGUuaGVpZ2h0ICsgMTA7XG4gICAgICAgIG0uc3ByaXRlLnggPSBQaGFzZXIuTWF0aC5CZXR3ZWVuKDAsIHRoaXMuc2NhbGUud2lkdGgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNBbkIsc0JBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFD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QyxDQUFDO0FBQUEsSUFDSDtBQUFBLElBQ0EsU0FBZTtBQUNiLGlCQUFXLE1BQU0sT0FBTyxRQUFRLENBQUMsTUFBTTtBQUNyQyxZQUFJLEVBQUUsTUFBTSxTQUFTLEVBQUcsR0FBRSxNQUFNLE9BQU87QUFBQSxNQUN6QyxDQUFDO0FBQUEsSUFDSDtBQUFBLElBQ0EsWUFBa0I7QUFDaEIsWUFBTSxRQUFRLFdBQVcsTUFBTSxTQUFTLFlBQVk7QUFDcEQsVUFBSSxTQUFTLFdBQVcsTUFBTSxTQUFTLFlBQVksR0FBRztBQUNwRCxjQUFNLFVBQVU7QUFBQSxNQUNsQixXQUFXLENBQUMsV0FBVyxNQUFNLFNBQVMsV0FBVyxHQUFHO0FBQ2xELG1CQUFXLE1BQU0sTUFBTSxXQUFXO0FBQUEsTUFDcEM7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLFNBQU8sT0FBTzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
