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

  // ../tmp/pf-build-phaser-shim-0HMDMF/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-0HMDMF/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/rounds.ts
  var SPRITE_BOUNDS = {
    item_compass: { w: 256, h: 512, bbox: [39, 228, 217, 508] },
    item_magnifying_glass: { w: 512, h: 512, bbox: [118, 228, 394, 508] },
    item_pocket_watch: { w: 256, h: 512, bbox: [12, 228, 244, 508] },
    item_satchel: { w: 512, h: 256, bbox: [116, 44, 396, 251] },
    item_scarf: { w: 512, h: 256, bbox: [119, 4, 393, 252] },
    item_spectacles: { w: 512, h: 128, bbox: [116, 14, 396, 124] },
    item_top_hat: { w: 512, h: 256, bbox: [116, 10, 396, 251] },
    item_umbrella: { w: 128, h: 512, bbox: [9, 228, 118, 508] },
    owner_cat: { w: 256, h: 512, bbox: [17, 188, 239, 508] },
    owner_child: { w: 256, h: 512, bbox: [54, 150, 202, 508] },
    owner_curator: { w: 256, h: 512, bbox: [51, 128, 205, 508] },
    owner_dog: { w: 512, h: 512, bbox: [109, 188, 403, 508] },
    owner_goose: { w: 256, h: 512, bbox: [4, 193, 252, 508] },
    owner_mouse: { w: 512, h: 512, bbox: [117, 208, 395, 508] }
  };
  var ROUNDS = [
    {
      id: 1,
      ownerSprite: "owner_cat",
      ownerCount: 1,
      ownerCountLabel: "1 CAT",
      baseBeforeS: "cat",
      correctPosition: "before",
      initialPosition: "after",
      category: "singular",
      artifactSprite: "item_umbrella",
      artifactName: "umbrella",
      artifactPlaque: "UMBRELLA",
      wrongHint: "Count the cat! There is only 1 cat (singular), so slide the apostrophe BEFORE the s \u2192 cat's.",
      successNote: "Singular possessive: 1 cat \u2192 the cat's umbrella"
    },
    {
      id: 2,
      ownerSprite: "owner_cat",
      ownerCount: 3,
      ownerCountLabel: "3 CATS",
      baseBeforeS: "cat",
      correctPosition: "after",
      initialPosition: "before",
      category: "plural-regular",
      artifactSprite: "item_scarf",
      artifactName: "scarf",
      artifactPlaque: "KNITTED SCARF",
      wrongHint: "Count the cats! There are 3 cats (plural ending in -s), so slide the apostrophe AFTER the s \u2192 cats'.",
      successNote: "Regular plural possessive: 3 cats \u2192 the cats' scarf"
    },
    {
      id: 3,
      ownerSprite: "owner_dog",
      ownerCount: 1,
      ownerCountLabel: "1 DOG",
      baseBeforeS: "dog",
      correctPosition: "before",
      initialPosition: "after",
      category: "singular",
      artifactSprite: "item_pocket_watch",
      artifactName: "pocket watch",
      artifactPlaque: "POCKET WATCH",
      wrongHint: "Look closely: only 1 dog owns this watch! For a singular noun, put the apostrophe BEFORE the s \u2192 dog's.",
      successNote: "Singular possessive: 1 dog \u2192 the dog's pocket watch"
    },
    {
      id: 4,
      ownerSprite: "owner_dog",
      ownerCount: 2,
      ownerCountLabel: "2 DOGS",
      baseBeforeS: "dog",
      correctPosition: "after",
      initialPosition: "before",
      category: "plural-regular",
      artifactSprite: "item_satchel",
      artifactName: "satchel",
      artifactPlaque: "LEATHER SATCHEL",
      wrongHint: "There are 2 dogs sharing this satchel! For a plural noun ending in -s, put the apostrophe AFTER the s \u2192 dogs'.",
      successNote: "Regular plural possessive: 2 dogs \u2192 the dogs' satchel"
    },
    {
      id: 5,
      ownerSprite: "owner_child",
      ownerCount: 3,
      ownerCountLabel: "3 CHILDREN",
      baseBeforeS: "children",
      correctPosition: "before",
      initialPosition: "after",
      category: "plural-irregular",
      artifactSprite: "item_magnifying_glass",
      artifactName: "magnifying glass",
      artifactPlaque: "MAGNIFYING GLASS",
      wrongHint: "Irregular plural! 'Children' already means more than one and does NOT end in -s, so add 's \u2192 children's.",
      successNote: "Irregular plural possessive: 3 children \u2192 the children's magnifying glass"
    },
    {
      id: 6,
      ownerSprite: "owner_curator",
      ownerCount: 1,
      ownerCountLabel: "1 CURATOR",
      baseBeforeS: "curator",
      correctPosition: "before",
      initialPosition: "after",
      category: "singular",
      artifactSprite: "item_spectacles",
      artifactName: "spectacles",
      artifactPlaque: "SPECTACLES",
      wrongHint: "Only 1 curator is waiting for these spectacles! For a singular owner, slide the apostrophe BEFORE the s \u2192 curator's.",
      successNote: "Singular possessive: 1 curator \u2192 the curator's spectacles"
    },
    {
      id: 7,
      ownerSprite: "owner_goose",
      ownerCount: 2,
      ownerCountLabel: "2 GEESE",
      baseBeforeS: "geese",
      correctPosition: "before",
      initialPosition: "after",
      category: "plural-irregular",
      artifactSprite: "item_top_hat",
      artifactName: "top hat",
      artifactPlaque: "VELVET TOP HAT",
      wrongHint: "Irregular plural! 'Geese' is already plural and doesn't end in -s, so place the apostrophe BEFORE the s \u2192 geese's.",
      successNote: "Irregular plural possessive: 2 geese \u2192 the geese's top hat"
    },
    {
      id: 8,
      ownerSprite: "owner_curator",
      ownerCount: 3,
      ownerCountLabel: "3 CURATORS",
      baseBeforeS: "curator",
      correctPosition: "after",
      initialPosition: "before",
      category: "plural-regular",
      artifactSprite: "item_compass",
      artifactName: "compass",
      artifactPlaque: "BRASS COMPASS",
      wrongHint: "Count the curators! 3 curators is a regular plural ending in -s, so slide the apostrophe AFTER the s \u2192 curators'.",
      successNote: "Regular plural possessive: 3 curators \u2192 the curators' compass"
    },
    {
      id: 9,
      ownerSprite: "owner_mouse",
      ownerCount: 2,
      ownerCountLabel: "2 MICE",
      baseBeforeS: "mice",
      correctPosition: "before",
      initialPosition: "after",
      category: "plural-irregular",
      artifactSprite: "item_pocket_watch",
      artifactName: "pocket watch",
      artifactPlaque: "POCKET WATCH",
      wrongHint: "Irregular plural! 'Mice' is already plural without an -s, so add 's with the apostrophe BEFORE the s \u2192 mice's.",
      successNote: "Irregular plural possessive: 2 mice \u2192 the mice's pocket watch"
    },
    {
      id: 10,
      ownerSprite: "owner_child",
      ownerCount: 1,
      ownerCountLabel: "1 CHILD",
      baseBeforeS: "child",
      correctPosition: "before",
      initialPosition: "after",
      category: "singular",
      artifactSprite: "item_umbrella",
      artifactName: "umbrella",
      artifactPlaque: "UMBRELLA",
      wrongHint: "Only 1 child owns this umbrella! Singular nouns always take 's with the apostrophe BEFORE the s \u2192 child's.",
      successNote: "Singular possessive: 1 child \u2192 the child's umbrella"
    }
  ];
  function formatPossessiveWord(baseBeforeS, pos) {
    return pos === "before" ? `${baseBeforeS}'s` : `${baseBeforeS}s'`;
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
  var TRACKS = {
    bgm: "assets/audio/museum_bgm.mp3",
    slide: "assets/audio/sfx_slide.wav",
    error: "assets/audio/sfx_error.wav",
    correct: "assets/audio/sfx_correct.wav",
    button: "assets/audio/sfx_button.wav",
    complete: "assets/audio/sfx_complete.wav"
  };
  var VaultAudio = class {
    manager;
    loaded = false;
    loadingPromise = null;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "possessive_apostrophe_vault_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async unlockAndStart() {
      this.manager.unlock();
      if (!this.loaded) {
        if (!this.loadingPromise) {
          this.loadingPromise = this.manager.load(TRACKS).then(() => {
            this.loaded = true;
          });
        }
        await this.loadingPromise;
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, fadeMs: 600 });
      }
    }
    preload() {
      if (!this.loadingPromise) {
        this.loadingPromise = this.manager.load(TRACKS).then(() => {
          this.loaded = true;
        });
      }
    }
    playSlide() {
      this.manager.unlock();
      this.manager.playSfx("slide", { volume: 0.85, jitter: 0.04 });
    }
    playError() {
      this.manager.unlock();
      this.manager.playSfx("error", { volume: 0.85 });
    }
    playCorrect() {
      this.manager.unlock();
      this.manager.playSfx("correct", { volume: 0.92 });
    }
    playButton() {
      this.manager.unlock();
      this.manager.playSfx("button", { volume: 0.75, jitter: 0.03 });
    }
    playComplete() {
      this.manager.unlock();
      this.manager.playSfx("complete", { volume: 0.9 });
    }
    toggleMute() {
      this.manager.unlock();
      const muted = this.manager.toggleMute();
      if (!muted && !this.bgmStarted && this.loaded) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, fadeMs: 400 });
      }
      return muted;
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };
  var vaultAudio = new VaultAudio();

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    fontsReady = false;
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const { width, height } = this.scale;
      this.cameras.main.setBackgroundColor("#1f140d");
      const barW = Math.min(360, width * 0.65);
      const barH = 16;
      const barX = width / 2 - barW / 2;
      const barY = height / 2 + 12;
      const title = this.add.text(width / 2, height / 2 - 28, "Opening Museum Vault...", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "24px",
        fontStyle: "bold",
        color: "#f5e4bc"
      }).setOrigin(0.5);
      const frame = this.add.graphics();
      frame.lineStyle(2, 13146695, 1);
      frame.fillStyle(3087634, 1);
      frame.fillRoundedRect(barX - 4, barY - 4, barW + 8, barH + 8, 8);
      frame.strokeRoundedRect(barX - 4, barY - 4, barW + 8, barH + 8, 8);
      const fill = this.add.graphics();
      this.load.on("progress", (p) => {
        fill.clear();
        fill.fillStyle(14264398, 1);
        fill.fillRoundedRect(barX, barY, Math.max(8, barW * p), barH, 5);
      });
      this.load.on("complete", () => {
        title.destroy();
        frame.destroy();
        fill.destroy();
      });
      this.load.image("bg_vault", "assets/backgrounds/museum_vault.png");
      for (const key of Object.keys(SPRITE_BOUNDS)) {
        this.load.image(key, `assets/sprites/${key}.png`);
      }
      vaultAudio.preload();
    }
    create() {
      const startVault = () => {
        if (this.fontsReady) return;
        this.fontsReady = true;
        this.scene.start("VaultScene");
      };
      if (document.fonts && document.fonts.ready) {
        Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]).then(startVault);
      } else {
        startVault();
      }
    }
  };

  // src/scenes/VaultScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());
  var COLORS = {
    mahoganyDark: 2496013,
    mahoganyMid: 4072470,
    mahoganyLight: 6043169,
    brassDark: 9068836,
    brassMid: 13212229,
    brassBright: 15847290,
    parchment: 16247762,
    parchmentDark: 15127469,
    emeraldDeep: 1456940,
    emeraldMid: 2386764,
    emeraldBright: 4437373,
    burgundyDeep: 4527901,
    burgundyMid: 7217965,
    amberWarn: 14256683,
    inkDark: "#23150c",
    creamText: "#f7ebd2",
    goldText: "#f2cf7a"
  };
  var VaultScene = class extends import_phaser2.default.Scene {
    // Game state
    screen = "title";
    roundIndex = 0;
    score = 0;
    firstTryCount = 0;
    attemptsOnRound = 0;
    roundSolved = false;
    currentPosition = "after";
    isDraggingShuttle = false;
    guideOpen = false;
    advancingTimer = null;
    isTouchDevice = false;
    // Gamepad edge detection
    gpPrevLeft = false;
    gpPrevRight = false;
    gpPrevConfirm = false;
    // Layout
    metrics;
    animTime = 0;
    // Background & ambient
    bgImage;
    bgVignette;
    dustMotes = [];
    // Persistent HUD
    headerContainer;
    headerBg;
    headerTitleText;
    progressLabel;
    progressPipsGfx;
    scoreBadgeBg;
    scoreText;
    muteBtnContainer;
    muteBtnBg;
    muteBtnText;
    guideBtnContainer;
    guideBtnBg;
    guideBtnText;
    // Exhibit Stage (Owners + Artifact Vitrine)
    stageContainer;
    stageGraphics;
    ownerSprites = [];
    ownerBaseYs = [];
    ownerCountPlateText;
    ownerPipsGfx;
    connectorText;
    artifactSprite;
    artifactBaseY = 0;
    artifactPlaqueText;
    stampContainer;
    stampGraphics;
    stampText;
    stampSubText;
    // Interactive Brass Lock Deck
    deckContainer;
    lockPlaqueGfx;
    fulcrumGfx;
    fulcrumAngle = 0;
    targetFulcrumAngle = 0;
    phrasePrefixText;
    phraseStemText;
    phraseSText;
    phraseSuffixText;
    inlineApostropheText;
    trackGfx;
    slotBeforeZone;
    slotAfterZone;
    slotBeforeLabel;
    slotAfterLabel;
    leftArrowBtn;
    leftArrowBg;
    leftArrowTxt;
    rightArrowBtn;
    rightArrowBg;
    rightArrowTxt;
    shuttleContainer;
    shuttleGfx;
    shuttleText;
    shuttleX = 0;
    unlockBtnContainer;
    unlockBtnBg;
    unlockBtnText;
    feedbackBg;
    feedbackText;
    feedbackTone = "neutral";
    feedbackMessage = "";
    // Overlays: Title, Grammar Guide, Completion
    titleOverlay;
    guideOverlay;
    completeOverlay;
    // Sparkles
    sparkleGfx;
    sparkles = [];
    // Keyboard
    onKeyDownBound;
    onResizeBound;
    constructor() {
      super({ key: "VaultScene" });
    }
    init() {
      this.screen = "title";
      this.roundIndex = 0;
      this.score = 0;
      this.firstTryCount = 0;
      this.attemptsOnRound = 0;
      this.roundSolved = false;
      this.currentPosition = ROUNDS[0].initialPosition;
      this.isDraggingShuttle = false;
      this.guideOpen = false;
      this.advancingTimer = null;
      this.animTime = 0;
      this.fulcrumAngle = 0;
      this.targetFulcrumAngle = 0;
      this.feedbackTone = "neutral";
      this.feedbackMessage = "";
      this.sparkles = [];
      this.ownerSprites = [];
      this.ownerBaseYs = [];
      this.dustMotes = [];
      this.isTouchDevice = typeof window !== "undefined" && (window.matchMedia?.("(pointer: coarse)").matches || "ontouchstart" in window);
    }
    create() {
      this.computeMetrics();
      this.buildBackground();
      this.buildHeader();
      this.buildExhibitStage();
      this.buildLockDeck();
      this.sparkleGfx = this.add.graphics().setDepth(45);
      this.buildGuideOverlay();
      this.buildTitleOverlay();
      this.buildCompleteOverlay();
      this.loadRound(0, false);
      this.layoutAll();
      this.syncVisibility();
      this.bindInputs();
      this.onResizeBound = () => this.handleResize();
      this.scale.on("resize", this.onResizeBound);
      this.events.once(import_phaser2.default.Scenes.Events.SHUTDOWN, () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
        if (this.onKeyDownBound) {
          window.removeEventListener("keydown", this.onKeyDownBound);
        }
        if (this.advancingTimer) {
          this.advancingTimer.remove(false);
          this.advancingTimer = null;
        }
      });
    }
    getPublicState() {
      return {
        screen: this.screen,
        score: this.score,
        lives: 3,
        roundIndex: this.roundIndex,
        totalRounds: ROUNDS.length,
        currentPosition: this.currentPosition,
        firstTryCount: this.firstTryCount,
        attemptsOnRound: this.attemptsOnRound,
        roundSolved: this.roundSolved,
        muted: vaultAudio.isMuted(),
        player: {
          x: Math.round(this.shuttleX),
          y: Math.round(this.metrics ? this.metrics.trackY : 0),
          position: this.currentPosition
        }
      };
    }
    handleResize() {
      if (!this.scene || !this.scene.isActive()) return;
      this.computeMetrics();
      this.layoutAll();
    }
    computeMetrics() {
      const w = Math.max(320, this.scale.width || window.innerWidth || 1280);
      const h = Math.max(320, this.scale.height || window.innerHeight || 720);
      const portrait = w < h;
      const compact = h < 500;
      const headerH = compact ? 48 : 64;
      const padX = Math.max(14, Math.min(36, w * 0.03));
      const usableW = w - padX * 2;
      const stageTop = headerH + (compact ? 6 : 14);
      const deckH = compact ? Math.max(148, h * 0.41) : portrait ? Math.min(280, h * 0.34) : Math.min(238, Math.max(198, h * 0.34));
      const deckTop = h - deckH - (compact ? 6 : 14);
      const stageH = Math.max(120, deckTop - stageTop - (compact ? 6 : 14));
      const gapX = compact ? 16 : portrait ? 12 : 28;
      const leftW = Math.min(usableW * 0.56, Math.max(180, usableW * 0.56 - gapX * 0.5));
      const rightW = Math.min(usableW * 0.4, Math.max(130, usableW - leftW - gapX));
      const totalStageW = leftW + gapX + rightW;
      const startX = (w - totalStageW) / 2;
      const pedestalRect = new import_phaser2.default.Geom.Rectangle(startX, stageTop, leftW, stageH);
      const vitrineRect = new import_phaser2.default.Geom.Rectangle(startX + leftW + gapX, stageTop, rightW, stageH);
      const lockW = Math.min(920, usableW);
      const lockH = deckH;
      const lockCenterX = w / 2;
      const lockCenterY = deckTop + lockH / 2;
      const trackY = deckTop + (compact ? 38 : 44);
      const slotHalfSpan = compact ? 52 : 68;
      this.metrics = {
        w,
        h,
        compact,
        portrait,
        headerH,
        stageTop,
        stageH,
        deckTop,
        deckH,
        pedestalRect,
        vitrineRect,
        lockCenterX,
        lockCenterY,
        lockW,
        lockH,
        trackY,
        slotBeforeX: lockCenterX - slotHalfSpan,
        slotAfterX: lockCenterX + slotHalfSpan
      };
    }
    buildBackground() {
      this.bgImage = this.add.image(0, 0, "bg_vault").setOrigin(0.5).setDepth(0);
      this.bgVignette = this.add.graphics().setDepth(1);
      for (let i = 0; i < 22; i++) {
        const x = import_phaser2.default.Math.Between(40, Math.max(200, this.metrics.w - 40));
        const y = import_phaser2.default.Math.Between(40, Math.max(200, this.metrics.h - 40));
        const radius = import_phaser2.default.Math.FloatBetween(1.4, 3.2);
        const gfx = this.add.circle(x, y, radius, 16244640, import_phaser2.default.Math.FloatBetween(0.18, 0.45)).setDepth(2);
        this.dustMotes.push({
          gfx,
          baseX: x,
          baseY: y,
          speedY: import_phaser2.default.Math.FloatBetween(5, 14),
          driftAmp: import_phaser2.default.Math.FloatBetween(8, 22),
          phase: import_phaser2.default.Math.FloatBetween(0, Math.PI * 2)
        });
      }
    }
    buildHeader() {
      this.headerContainer = this.add.container(0, 0).setDepth(20);
      this.headerBg = this.add.graphics();
      this.headerTitleText = this.add.text(0, 0, "POSSESSIVE APOSTROPHE VAULT", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "19px",
        fontStyle: "bold",
        color: COLORS.goldText,
        stroke: "#1a0e07",
        strokeThickness: 3
      }).setOrigin(0, 0.5);
      this.progressLabel = this.add.text(0, 0, "Artifact 1 / 10", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: COLORS.creamText
      }).setOrigin(0.5, 0.5);
      this.progressPipsGfx = this.add.graphics();
      this.scoreBadgeBg = this.add.graphics();
      this.scoreText = this.add.text(0, 0, "SCORE: 0", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: COLORS.goldText
      }).setOrigin(0.5, 0.5);
      this.guideBtnContainer = this.add.container(0, 0);
      this.guideBtnBg = this.add.graphics();
      this.guideBtnText = this.add.text(0, 0, "?", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "20px",
        fontStyle: "bold",
        color: COLORS.creamText
      }).setOrigin(0.5);
      this.guideBtnContainer.add([this.guideBtnBg, this.guideBtnText]);
      this.guideBtnContainer.setSize(44, 44).setInteractive({ useHandCursor: true });
      this.guideBtnContainer.on("pointerdown", () => {
        vaultAudio.playButton();
        this.toggleGuide();
      });
      this.muteBtnContainer = this.add.container(0, 0);
      this.muteBtnBg = this.add.graphics();
      this.muteBtnText = this.add.text(0, 0, vaultAudio.isMuted() ? "OFF" : "SFX", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: COLORS.creamText
      }).setOrigin(0.5);
      this.muteBtnContainer.add([this.muteBtnBg, this.muteBtnText]);
      this.muteBtnContainer.setSize(48, 44).setInteractive({ useHandCursor: true });
      this.muteBtnContainer.on("pointerdown", () => {
        const muted = vaultAudio.toggleMute();
        this.muteBtnText.setText(muted ? "OFF" : "SFX");
        this.drawHeaderButtons();
      });
      this.headerContainer.add([
        this.headerBg,
        this.headerTitleText,
        this.progressLabel,
        this.progressPipsGfx,
        this.scoreBadgeBg,
        this.scoreText,
        this.guideBtnContainer,
        this.muteBtnContainer
      ]);
    }
    buildExhibitStage() {
      this.stageContainer = this.add.container(0, 0).setDepth(10);
      this.stageGraphics = this.add.graphics();
      this.ownerPipsGfx = this.add.graphics();
      this.ownerCountPlateText = this.add.text(0, 0, "1 CAT", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "20px",
        fontStyle: "bold",
        color: COLORS.inkDark
      }).setOrigin(0.5);
      this.connectorText = this.add.text(0, 0, "\u2192", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "28px",
        fontStyle: "bold",
        color: COLORS.goldText,
        stroke: "#1f1209",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.artifactSprite = this.add.image(0, 0, "item_umbrella");
      this.artifactPlaqueText = this.add.text(0, 0, "UMBRELLA", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "17px",
        fontStyle: "bold",
        color: COLORS.inkDark
      }).setOrigin(0.5);
      this.stampContainer = this.add.container(0, 0).setDepth(25).setVisible(false);
      this.stampGraphics = this.add.graphics();
      this.stampText = this.add.text(0, -5, "CATALOGED", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "24px",
        fontStyle: "bold",
        color: "#e8ffef"
      }).setOrigin(0.5);
      this.stampSubText = this.add.text(0, 16, "VERIFIED", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#b7f5ce"
      }).setOrigin(0.5);
      this.stampContainer.add([this.stampGraphics, this.stampText, this.stampSubText]);
      this.drawStampVisual();
      this.stageContainer.add([
        this.stageGraphics,
        this.ownerPipsGfx,
        this.ownerCountPlateText,
        this.connectorText,
        this.artifactSprite,
        this.artifactPlaqueText
      ]);
    }
    drawStampVisual() {
      const g = this.stampGraphics;
      g.clear();
      const w = 176;
      const h = 62;
      g.fillStyle(1464632, 0.94);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
      g.lineStyle(4, 8319150, 1);
      g.strokeRoundedRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 6);
      g.lineStyle(1.5, 13959142, 0.85);
      g.strokeRoundedRect(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16, 4);
    }
    buildLockDeck() {
      this.deckContainer = this.add.container(0, 0).setDepth(18);
      this.lockPlaqueGfx = this.add.graphics();
      this.fulcrumGfx = this.add.graphics();
      this.trackGfx = this.add.graphics();
      const phraseStyle = {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "34px",
        fontStyle: "bold",
        color: COLORS.creamText,
        stroke: "#1a0e07",
        strokeThickness: 4
      };
      this.phrasePrefixText = this.add.text(0, 0, "the", phraseStyle).setOrigin(1, 0.5);
      this.phraseStemText = this.add.text(0, 0, "cat", { ...phraseStyle, color: "#fff6de" }).setOrigin(1, 0.5);
      this.phraseSText = this.add.text(0, 0, "s", { ...phraseStyle, color: COLORS.goldText }).setOrigin(0.5, 0.5);
      this.phraseSuffixText = this.add.text(0, 0, "umbrella", phraseStyle).setOrigin(0, 0.5);
      this.inlineApostropheText = this.add.text(0, 0, "'", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "42px",
        fontStyle: "bold",
        color: "#ffe074",
        stroke: "#3a2007",
        strokeThickness: 5
      }).setOrigin(0.5, 0.55);
      this.slotBeforeLabel = this.add.text(0, 0, "BEFORE s", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: COLORS.goldText
      }).setOrigin(0.5);
      this.slotAfterLabel = this.add.text(0, 0, "AFTER s", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: COLORS.goldText
      }).setOrigin(0.5);
      this.slotBeforeZone = this.add.zone(0, 0, 110, 56).setInteractive({ useHandCursor: true });
      this.slotBeforeZone.on("pointerdown", () => {
        if (this.screen !== "playing" || this.roundSolved) return;
        this.setApostrophePosition("before", true);
      });
      this.slotAfterZone = this.add.zone(0, 0, 110, 56).setInteractive({ useHandCursor: true });
      this.slotAfterZone.on("pointerdown", () => {
        if (this.screen !== "playing" || this.roundSolved) return;
        this.setApostrophePosition("after", true);
      });
      this.leftArrowBtn = this.add.container(0, 0);
      this.leftArrowBg = this.add.graphics();
      this.leftArrowTxt = this.add.text(0, 0, "\u25C0", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "20px",
        fontStyle: "bold",
        color: COLORS.inkDark
      }).setOrigin(0.5);
      this.leftArrowBtn.add([this.leftArrowBg, this.leftArrowTxt]);
      this.leftArrowBtn.setSize(48, 44).setInteractive({ useHandCursor: true });
      this.leftArrowBtn.on("pointerdown", () => {
        if (this.screen !== "playing" || this.roundSolved) return;
        this.setApostrophePosition("before", true);
      });
      this.rightArrowBtn = this.add.container(0, 0);
      this.rightArrowBg = this.add.graphics();
      this.rightArrowTxt = this.add.text(0, 0, "\u25B6", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "20px",
        fontStyle: "bold",
        color: COLORS.inkDark
      }).setOrigin(0.5);
      this.rightArrowBtn.add([this.rightArrowBg, this.rightArrowTxt]);
      this.rightArrowBtn.setSize(48, 44).setInteractive({ useHandCursor: true });
      this.rightArrowBtn.on("pointerdown", () => {
        if (this.screen !== "playing" || this.roundSolved) return;
        this.setApostrophePosition("after", true);
      });
      this.shuttleContainer = this.add.container(0, 0);
      this.shuttleGfx = this.add.graphics();
      this.shuttleText = this.add.text(0, -1, "'", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "30px",
        fontStyle: "bold",
        color: COLORS.inkDark
      }).setOrigin(0.5, 0.45);
      this.shuttleContainer.add([this.shuttleGfx, this.shuttleText]);
      this.shuttleContainer.setSize(52, 46).setInteractive({ useHandCursor: true, draggable: true });
      this.drawShuttleVisual(false);
      this.input.setDraggable(this.shuttleContainer);
      this.shuttleContainer.on("dragstart", () => {
        if (this.screen !== "playing" || this.roundSolved) return;
        this.isDraggingShuttle = true;
        this.drawShuttleVisual(true);
      });
      this.shuttleContainer.on("drag", (_pointer, dragX) => {
        if (!this.isDraggingShuttle || this.screen !== "playing" || this.roundSolved) return;
        const minX = this.metrics.slotBeforeX;
        const maxX = this.metrics.slotAfterX;
        const clamped = import_phaser2.default.Math.Clamp(dragX, minX, maxX);
        this.shuttleX = clamped;
        this.shuttleContainer.x = clamped;
        const mid = (minX + maxX) / 2;
        const nextPos = clamped <= mid ? "before" : "after";
        if (nextPos !== this.currentPosition) {
          this.currentPosition = nextPos;
          vaultAudio.playSlide();
          this.updateInlineApostropheAndFulcrum();
        }
      });
      this.shuttleContainer.on("dragend", () => {
        if (!this.isDraggingShuttle) return;
        this.isDraggingShuttle = false;
        this.drawShuttleVisual(false);
        this.snapShuttleToPosition(this.currentPosition, true);
      });
      this.unlockBtnContainer = this.add.container(0, 0);
      this.unlockBtnBg = this.add.graphics();
      this.unlockBtnText = this.add.text(0, 0, "UNLOCK & STAMP", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#fff8e8",
        stroke: "#0e2b1d",
        strokeThickness: 2
      }).setOrigin(0.5);
      this.unlockBtnContainer.add([this.unlockBtnBg, this.unlockBtnText]);
      this.unlockBtnContainer.setSize(220, 48).setInteractive({ useHandCursor: true });
      this.unlockBtnContainer.on("pointerdown", () => {
        if (this.screen !== "playing") return;
        if (this.roundSolved) {
          this.advanceToNextRound();
        } else {
          this.submitCurrentPlacement();
        }
      });
      this.feedbackBg = this.add.graphics();
      this.feedbackText = this.add.text(0, 0, "", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: COLORS.creamText,
        align: "center",
        wordWrap: { width: 700 }
      }).setOrigin(0.5);
      this.deckContainer.add([
        this.lockPlaqueGfx,
        this.fulcrumGfx,
        this.trackGfx,
        this.slotBeforeLabel,
        this.slotAfterLabel,
        this.slotBeforeZone,
        this.slotAfterZone,
        this.leftArrowBtn,
        this.rightArrowBtn,
        this.phrasePrefixText,
        this.phraseStemText,
        this.phraseSText,
        this.phraseSuffixText,
        this.inlineApostropheText,
        this.shuttleContainer,
        this.unlockBtnContainer,
        this.feedbackBg,
        this.feedbackText
      ]);
    }
    drawShuttleVisual(active) {
      const g = this.shuttleGfx;
      g.clear();
      const w = 46;
      const h = 38;
      g.fillStyle(1181956, 0.55);
      g.fillRoundedRect(-w / 2 + 2, -h / 2 + 4, w, h, 9);
      g.fillStyle(active ? 16769162 : COLORS.brassBright, 1);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 9);
      g.lineStyle(2.5, active ? 16775382 : COLORS.brassDark, 1);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 9);
      g.lineStyle(1.2, 16774348, 0.7);
      g.strokeRoundedRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 6);
    }
    buildTitleOverlay() {
      this.titleOverlay = this.add.container(0, 0).setDepth(50);
      const backdrop = this.add.rectangle(0, 0, 1280, 720, 1444870, 0.62).setOrigin(0.5).setInteractive();
      const cardGfx = this.add.graphics();
      const crestText = this.add.text(0, 0, "NATURAL-HISTORY LOST & FOUND", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: COLORS.goldText,
        letterSpacing: 2
      }).setOrigin(0.5);
      const titleText = this.add.text(0, 0, "Possessive Apostrophe Vault", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "42px",
        fontStyle: "bold",
        color: "#fff6de",
        stroke: "#211108",
        strokeThickness: 5,
        align: "center"
      }).setOrigin(0.5);
      const subtitleText = this.add.text(
        0,
        0,
        'Count the illustrated owners, then slide the brass apostrophe\nbefore or after the "s" to stamp each display plaque!',
        {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "17px",
          color: COLORS.creamText,
          align: "center",
          lineSpacing: 4
        }
      ).setOrigin(0.5);
      const rulesText = this.add.text(
        0,
        0,
        "1 Owner: cat's   \u2022   Plural -s: cats'   \u2022   Irregular: children's",
        {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "15px",
          fontStyle: "bold",
          color: "#f5d888",
          align: "center"
        }
      ).setOrigin(0.5);
      const startBtn = this.add.container(0, 0);
      const startBg = this.add.graphics();
      const startTxt = this.add.text(0, 0, "ENTER VAULT", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "22px",
        fontStyle: "bold",
        color: "#1e1107"
      }).setOrigin(0.5);
      startBtn.add([startBg, startTxt]);
      startBtn.setSize(240, 56).setInteractive({ useHandCursor: true });
      startBtn.on("pointerdown", () => {
        this.startPlayFromTitle();
      });
      backdrop.on("pointerdown", () => {
        this.startPlayFromTitle();
      });
      this.titleOverlay.add([backdrop, cardGfx, crestText, titleText, subtitleText, rulesText, startBtn]);
      this.titleOverlay.setData("parts", {
        backdrop,
        cardGfx,
        crestText,
        titleText,
        subtitleText,
        rulesText,
        startBtn,
        startBg,
        startTxt
      });
    }
    buildGuideOverlay() {
      this.guideOverlay = this.add.container(0, 0).setDepth(55).setVisible(false);
      const backdrop = this.add.rectangle(0, 0, 1280, 720, 1182213, 0.65).setOrigin(0.5).setInteractive();
      backdrop.on("pointerdown", () => this.toggleGuide(false));
      const cardGfx = this.add.graphics();
      const heading = this.add.text(0, 0, "REGISTRAR APOSTROPHE GUIDE", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "22px",
        fontStyle: "bold",
        color: COLORS.goldText
      }).setOrigin(0.5);
      const body = this.add.text(
        0,
        0,
        "1. Singular (1 owner): Add 's  \u2192  the cat's umbrella\n\n2. Regular Plural (2+ ending in -s): Add ' after s  \u2192  the cats' scarf\n\n3. Irregular Plural (2+ NOT ending in -s): Add 's  \u2192  the children's glass, the geese's hat",
        {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "16px",
          color: COLORS.creamText,
          align: "left",
          lineSpacing: 4
        }
      ).setOrigin(0.5);
      const closeBtn = this.add.container(0, 0);
      const closeBg = this.add.graphics();
      const closeTxt = this.add.text(0, 0, "GOT IT", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "17px",
        fontStyle: "bold",
        color: COLORS.inkDark
      }).setOrigin(0.5);
      closeBtn.add([closeBg, closeTxt]);
      closeBtn.setSize(150, 46).setInteractive({ useHandCursor: true });
      closeBtn.on("pointerdown", () => {
        vaultAudio.playButton();
        this.toggleGuide(false);
      });
      this.guideOverlay.add([backdrop, cardGfx, heading, body, closeBtn]);
      this.guideOverlay.setData("parts", { backdrop, cardGfx, heading, body, closeBtn, closeBg });
    }
    buildCompleteOverlay() {
      this.completeOverlay = this.add.container(0, 0).setDepth(52).setVisible(false);
      const backdrop = this.add.rectangle(0, 0, 1280, 720, 1444870, 0.72).setOrigin(0.5).setInteractive();
      const cardGfx = this.add.graphics();
      const badgeText = this.add.text(0, 0, "MASTER REGISTRAR", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#7ef0ae",
        letterSpacing: 2
      }).setOrigin(0.5);
      const heading = this.add.text(0, 0, "Vault Catalog Complete!", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "36px",
        fontStyle: "bold",
        color: "#fff6de",
        stroke: "#1e1007",
        strokeThickness: 4
      }).setOrigin(0.5);
      const statsText = this.add.text(0, 0, "", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "19px",
        fontStyle: "bold",
        color: COLORS.goldText,
        align: "center",
        lineSpacing: 6
      }).setOrigin(0.5);
      const summaryText = this.add.text(
        0,
        0,
        "Rules Mastered:\nSingular \u2192 cat's   \u2022   Plural -s \u2192 cats'   \u2022   Irregular \u2192 children's, geese's, mice's",
        {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "15px",
          color: COLORS.creamText,
          align: "center",
          lineSpacing: 5
        }
      ).setOrigin(0.5);
      const replayBtn = this.add.container(0, 0);
      const replayBg = this.add.graphics();
      const replayTxt = this.add.text(0, 0, "PLAY AGAIN", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "20px",
        fontStyle: "bold",
        color: "#1e1107"
      }).setOrigin(0.5);
      replayBtn.add([replayBg, replayTxt]);
      replayBtn.setSize(220, 54).setInteractive({ useHandCursor: true });
      replayBtn.on("pointerdown", () => {
        this.restartVault();
      });
      this.completeOverlay.add([backdrop, cardGfx, badgeText, heading, statsText, summaryText, replayBtn]);
      this.completeOverlay.setData("parts", {
        backdrop,
        cardGfx,
        badgeText,
        heading,
        statsText,
        summaryText,
        replayBtn,
        replayBg
      });
    }
    bindInputs() {
      this.onKeyDownBound = (ev) => {
        if (this.guideOpen) {
          if (ev.key === "Escape" || ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault();
            this.toggleGuide(false);
          }
          return;
        }
        if (this.screen === "title") {
          if (ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault();
            this.startPlayFromTitle();
          }
          return;
        }
        if (this.screen === "gameover") {
          if (ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault();
            this.restartVault();
          }
          return;
        }
        if (this.screen === "playing") {
          if (ev.key === "ArrowLeft" || ev.key === "a" || ev.key === "A") {
            ev.preventDefault();
            if (!this.roundSolved) this.setApostrophePosition("before", true);
          } else if (ev.key === "ArrowRight" || ev.key === "d" || ev.key === "D") {
            ev.preventDefault();
            if (!this.roundSolved) this.setApostrophePosition("after", true);
          } else if (ev.key === "Enter" || ev.key === " ") {
            ev.preventDefault();
            if (this.roundSolved) {
              this.advanceToNextRound();
            } else {
              this.submitCurrentPlacement();
            }
          } else if (ev.key === "m" || ev.key === "M") {
            const muted = vaultAudio.toggleMute();
            this.muteBtnText.setText(muted ? "OFF" : "SFX");
            this.drawHeaderButtons();
          }
        }
      };
      window.addEventListener("keydown", this.onKeyDownBound);
    }
    startPlayFromTitle() {
      if (this.screen !== "title") return;
      vaultAudio.unlockAndStart();
      vaultAudio.playButton();
      this.screen = "playing";
      this.syncVisibility();
      this.layoutAll();
    }
    restartVault() {
      vaultAudio.unlockAndStart();
      vaultAudio.playButton();
      if (this.advancingTimer) {
        this.advancingTimer.remove(false);
        this.advancingTimer = null;
      }
      this.roundIndex = 0;
      this.score = 0;
      this.firstTryCount = 0;
      this.attemptsOnRound = 0;
      this.roundSolved = false;
      this.screen = "playing";
      this.loadRound(0, false);
      this.syncVisibility();
      this.layoutAll();
    }
    toggleGuide(force) {
      this.guideOpen = force !== void 0 ? force : !this.guideOpen;
      this.guideOverlay.setVisible(this.guideOpen);
      if (this.guideOpen) {
        this.layoutGuideOverlay();
      }
    }
    syncVisibility() {
      const isPlaying = this.screen === "playing";
      this.titleOverlay.setVisible(this.screen === "title");
      this.completeOverlay.setVisible(this.screen === "gameover");
      this.headerContainer.setVisible(isPlaying || this.screen === "gameover");
      this.stageContainer.setVisible(isPlaying || this.screen === "gameover");
      this.deckContainer.setVisible(isPlaying);
      this.stampContainer.setVisible(isPlaying && this.roundSolved);
    }
    getCurrentRound() {
      return ROUNDS[import_phaser2.default.Math.Clamp(this.roundIndex, 0, ROUNDS.length - 1)];
    }
    loadRound(index, animateIn) {
      this.roundIndex = index;
      const round = this.getCurrentRound();
      this.attemptsOnRound = 0;
      this.roundSolved = false;
      this.currentPosition = round.initialPosition;
      this.feedbackTone = "neutral";
      this.feedbackMessage = this.isTouchDevice ? 'Count the owners, slide the apostrophe before or after the "s", then tap Unlock.' : "Count the owners, slide the apostrophe (\u25C0 / \u25B6 or drag), then press Unlock & Stamp.";
      for (const spr of this.ownerSprites) {
        spr.destroy();
      }
      this.ownerSprites = [];
      this.ownerBaseYs = [];
      for (let i = 0; i < round.ownerCount; i++) {
        const spr = this.add.image(0, 0, round.ownerSprite);
        if (round.ownerCount > 1 && i === 1) {
          spr.setTint(16183266);
        } else if (round.ownerCount > 2 && i === 2) {
          spr.setTint(15721682);
        }
        this.stageContainer.add(spr);
        this.ownerSprites.push(spr);
        this.ownerBaseYs.push(0);
      }
      this.artifactSprite.setTexture(round.artifactSprite);
      this.ownerCountPlateText.setText(round.ownerCountLabel);
      this.artifactPlaqueText.setText(round.artifactPlaque);
      this.phraseStemText.setText(round.baseBeforeS);
      this.phraseSuffixText.setText(round.artifactName);
      this.unlockBtnText.setText("UNLOCK & STAMP");
      this.stampContainer.setVisible(false);
      this.updateHeaderTexts();
      this.layoutExhibitStage();
      this.layoutLockDeck();
      this.snapShuttleToPosition(this.currentPosition, false);
      if (animateIn) {
        this.stageContainer.setAlpha(0);
        this.tweens.add({
          targets: this.stageContainer,
          alpha: 1,
          duration: 240,
          ease: "Quad.easeOut"
        });
      }
    }
    setApostrophePosition(pos, playSound) {
      if (this.screen !== "playing" || this.roundSolved) return;
      const changed = this.currentPosition !== pos;
      this.currentPosition = pos;
      if (changed && playSound) {
        vaultAudio.playSlide();
      }
      this.snapShuttleToPosition(pos, true);
      this.updateInlineApostropheAndFulcrum();
    }
    snapShuttleToPosition(pos, animated) {
      const targetX = pos === "before" ? this.metrics.slotBeforeX : this.metrics.slotAfterX;
      this.tweens.killTweensOf(this.shuttleContainer);
      if (animated) {
        this.tweens.add({
          targets: this.shuttleContainer,
          x: targetX,
          duration: 130,
          ease: "Back.easeOut",
          onUpdate: () => {
            this.shuttleX = this.shuttleContainer.x;
          },
          onComplete: () => {
            this.shuttleX = targetX;
          }
        });
      } else {
        this.shuttleX = targetX;
        this.shuttleContainer.x = targetX;
      }
      this.updateInlineApostropheAndFulcrum();
      this.drawTrackAndSlots();
    }
    updateInlineApostropheAndFulcrum() {
      const sBounds = this.phraseSText.getBounds();
      const beforeX = sBounds.left - 2;
      const afterX = sBounds.right + 4;
      const targetAposX = this.currentPosition === "before" ? beforeX : afterX;
      this.inlineApostropheText.setPosition(targetAposX, this.phraseSText.y - 2);
      this.targetFulcrumAngle = this.roundSolved ? 0 : this.currentPosition === "before" ? -0.11 : 0.11;
    }
    submitCurrentPlacement() {
      if (this.screen !== "playing" || this.roundSolved) return;
      vaultAudio.unlockAndStart();
      const round = this.getCurrentRound();
      this.attemptsOnRound += 1;
      if (this.currentPosition === round.correctPosition) {
        this.roundSolved = true;
        const firstTry = this.attemptsOnRound === 1;
        if (firstTry) {
          this.firstTryCount += 1;
          this.score += 100;
        } else {
          this.score += 60;
        }
        vaultAudio.playCorrect();
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          navigator.vibrate(18);
        }
        this.feedbackTone = "success";
        this.feedbackMessage = `\u2713 ${round.successNote}`;
        this.unlockBtnText.setText(this.roundIndex < ROUNDS.length - 1 ? "NEXT ARTIFACT \u2192" : "FINISH CATALOG \u2192");
        this.targetFulcrumAngle = 0;
        this.updateHeaderTexts();
        this.drawLockPlaque();
        this.drawFeedbackStrip();
        this.drawUnlockButton();
        this.playStampAnimation();
        this.spawnGoldenSparkles(
          this.metrics.vitrineRect.centerX,
          this.metrics.vitrineRect.centerY,
          24
        );
        this.advancingTimer = this.time.delayedCall(1850, () => {
          if (this.screen === "playing" && this.roundSolved) {
            this.advanceToNextRound();
          }
        });
      } else {
        vaultAudio.playError();
        const chosenWord = formatPossessiveWord(round.baseBeforeS, this.currentPosition);
        this.feedbackTone = "error";
        this.feedbackMessage = `Not quite "${chosenWord}" \u2014 ${round.wrongHint}`;
        this.drawLockPlaque();
        this.drawFeedbackStrip();
        this.tweens.killTweensOf(this.deckContainer);
        this.deckContainer.x = 0;
        this.tweens.add({
          targets: this.deckContainer,
          x: { from: -8, to: 8 },
          duration: 55,
          yoyo: true,
          repeat: 2,
          ease: "Sine.easeInOut",
          onComplete: () => {
            this.deckContainer.x = 0;
          }
        });
      }
    }
    playStampAnimation() {
      const vr = this.metrics.vitrineRect;
      this.stampContainer.setVisible(true);
      this.stampContainer.setPosition(vr.centerX, vr.centerY - 8);
      this.stampContainer.setAngle(-11);
      this.stampContainer.setScale(1.85);
      this.stampContainer.setAlpha(0.1);
      this.tweens.killTweensOf(this.stampContainer);
      this.tweens.add({
        targets: this.stampContainer,
        scale: this.metrics.compact ? 0.78 : 1,
        alpha: 1,
        duration: 210,
        ease: "Back.easeOut"
      });
    }
    spawnGoldenSparkles(x, y, count) {
      const palette = [16242812, 7271080, 16774614, 14264398];
      for (let i = 0; i < count; i++) {
        const ang = import_phaser2.default.Math.FloatBetween(0, Math.PI * 2);
        const spd = import_phaser2.default.Math.FloatBetween(55, 190);
        this.sparkles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 35,
          life: 0,
          maxLife: import_phaser2.default.Math.FloatBetween(0.45, 0.9),
          size: import_phaser2.default.Math.FloatBetween(3, 6.5),
          color: palette[i % palette.length]
        });
      }
    }
    advanceToNextRound() {
      if (this.advancingTimer) {
        this.advancingTimer.remove(false);
        this.advancingTimer = null;
      }
      if (this.roundIndex + 1 >= ROUNDS.length) {
        this.showCompleteScreen();
      } else {
        this.loadRound(this.roundIndex + 1, true);
      }
    }
    showCompleteScreen() {
      this.screen = "gameover";
      vaultAudio.playComplete();
      this.syncVisibility();
      this.layoutCompleteOverlay();
    }
    // =========================================================================
    // RESPONSIVE LAYOUT & DRAWING
    // =========================================================================
    layoutAll() {
      this.layoutBackground();
      this.layoutHeader();
      this.layoutExhibitStage();
      this.layoutLockDeck();
      this.layoutTitleOverlay();
      this.layoutGuideOverlay();
      this.layoutCompleteOverlay();
    }
    layoutBackground() {
      const { w, h } = this.metrics;
      this.bgImage.setPosition(w / 2, h / 2);
      const scale = Math.max(w / this.bgImage.width, h / this.bgImage.height);
      this.bgImage.setScale(scale);
      const g = this.bgVignette;
      g.clear();
      g.fillStyle(1773320, 0.36);
      g.fillRect(0, 0, w, h);
      g.fillStyle(1313542, 0.42);
      g.fillRect(0, 0, w, this.metrics.headerH + 8);
      g.fillRect(0, this.metrics.deckTop - 8, w, h - this.metrics.deckTop + 8);
    }
    layoutHeader() {
      const { w, headerH, compact } = this.metrics;
      const g = this.headerBg;
      g.clear();
      g.fillStyle(COLORS.mahoganyDark, 0.94);
      g.fillRect(0, 0, w, headerH);
      g.lineStyle(2, COLORS.brassMid, 0.95);
      g.beginPath();
      g.moveTo(0, headerH - 1);
      g.lineTo(w, headerH - 1);
      g.strokePath();
      const showTitle = w >= 860;
      this.headerTitleText.setVisible(showTitle);
      this.headerTitleText.setFontSize(compact ? "15px" : "18px");
      this.headerTitleText.setPosition(20, headerH / 2);
      const progX = showTitle ? w * 0.5 : Math.max(120, w * 0.32);
      this.progressLabel.setFontSize(compact ? "13px" : "15px");
      this.progressLabel.setPosition(progX, compact ? headerH * 0.32 : headerH * 0.33);
      this.drawProgressPips(progX, compact ? headerH * 0.72 : headerH * 0.72);
      const rightMargin = 14;
      this.muteBtnContainer.setPosition(w - rightMargin - 24, headerH / 2);
      this.guideBtnContainer.setPosition(w - rightMargin - 76, headerH / 2);
      const scoreW = compact ? 98 : 118;
      const scoreX = w - rightMargin - 106 - scoreW / 2;
      this.scoreBadgeBg.clear();
      this.scoreBadgeBg.fillStyle(COLORS.mahoganyMid, 1);
      this.scoreBadgeBg.fillRoundedRect(scoreX - scoreW / 2, headerH / 2 - 16, scoreW, 32, 6);
      this.scoreBadgeBg.lineStyle(1.5, COLORS.brassMid, 0.9);
      this.scoreBadgeBg.strokeRoundedRect(scoreX - scoreW / 2, headerH / 2 - 16, scoreW, 32, 6);
      this.scoreText.setFontSize(compact ? "13px" : "15px");
      this.scoreText.setPosition(scoreX, headerH / 2);
      this.drawHeaderButtons();
      this.updateHeaderTexts();
    }
    drawHeaderButtons() {
      const drawSmallBtn = (g, w, h, active) => {
        g.clear();
        g.fillStyle(active ? COLORS.emeraldMid : COLORS.mahoganyMid, 1);
        g.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
        g.lineStyle(1.8, COLORS.brassMid, 1);
        g.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
      };
      drawSmallBtn(this.guideBtnBg, 38, 34, this.guideOpen);
      drawSmallBtn(this.muteBtnBg, 44, 34, !vaultAudio.isMuted());
    }
    drawProgressPips(centerX, y) {
      const g = this.progressPipsGfx;
      g.clear();
      const total = ROUNDS.length;
      const spacing = this.metrics.compact ? 14 : 18;
      const startX = centerX - (total - 1) * spacing / 2;
      for (let i = 0; i < total; i++) {
        const px = startX + i * spacing;
        const done = i < this.roundIndex || i === this.roundIndex && this.roundSolved;
        const current = i === this.roundIndex && !this.roundSolved;
        if (done) {
          g.fillStyle(COLORS.emeraldBright, 1);
          g.fillCircle(px, y, 5.2);
          g.lineStyle(1.2, 13959142, 0.9);
          g.strokeCircle(px, y, 5.2);
        } else if (current) {
          g.fillStyle(COLORS.brassBright, 1);
          g.fillCircle(px, y, 5.8);
          g.lineStyle(1.5, 16777215, 0.9);
          g.strokeCircle(px, y, 5.8);
        } else {
          g.fillStyle(COLORS.mahoganyLight, 0.9);
          g.fillCircle(px, y, 4.2);
          g.lineStyle(1, COLORS.brassDark, 0.8);
          g.strokeCircle(px, y, 4.2);
        }
      }
    }
    updateHeaderTexts() {
      const shownIndex = Math.min(this.roundIndex + 1, ROUNDS.length);
      this.progressLabel.setText(`Artifact ${shownIndex} / ${ROUNDS.length}`);
      this.scoreText.setText(`SCORE: ${this.score}`);
      if (this.metrics) {
        const showTitle = this.metrics.w >= 860;
        const progX = showTitle ? this.metrics.w * 0.5 : Math.max(120, this.metrics.w * 0.32);
        this.drawProgressPips(progX, this.metrics.headerH * 0.72);
      }
    }
    layoutExhibitStage() {
      const { pedestalRect: pr, vitrineRect: vr, compact } = this.metrics;
      const round = this.getCurrentRound();
      const g = this.stageGraphics;
      g.clear();
      const plateH = compact ? 32 : 42;
      const innerTop = pr.y + 8;
      const floorY = pr.bottom - plateH - 10;
      g.fillStyle(COLORS.mahoganyDark, 0.88);
      g.fillRoundedRect(pr.x, pr.y, pr.width, pr.height, 14);
      g.lineStyle(3, COLORS.brassMid, 0.95);
      g.strokeRoundedRect(pr.x, pr.y, pr.width, pr.height, 14);
      g.fillStyle(COLORS.emeraldDeep, 0.92);
      g.fillRoundedRect(pr.x + 8, innerTop, pr.width - 16, floorY - innerTop + 6, 10);
      g.lineStyle(1.5, COLORS.brassDark, 0.7);
      g.strokeRoundedRect(pr.x + 8, innerTop, pr.width - 16, floorY - innerTop + 6, 10);
      g.fillStyle(16508322, 0.08);
      g.fillTriangle(
        pr.centerX,
        innerTop,
        pr.x + 24,
        floorY,
        pr.right - 24,
        floorY
      );
      g.fillStyle(COLORS.mahoganyLight, 1);
      g.fillRect(pr.x + 8, floorY - 4, pr.width - 16, 10);
      g.lineStyle(1.5, COLORS.brassBright, 0.7);
      g.lineBetween(pr.x + 8, floorY - 4, pr.right - 8, floorY - 4);
      const countPlateW = Math.min(pr.width - 36, compact ? 185 : 230);
      const countPlateY = pr.bottom - plateH / 2 - 4;
      g.fillStyle(COLORS.brassBright, 1);
      g.fillRoundedRect(pr.centerX - countPlateW / 2, countPlateY - plateH / 2 + 2, countPlateW, plateH - 4, 7);
      g.lineStyle(2, COLORS.brassDark, 1);
      g.strokeRoundedRect(pr.centerX - countPlateW / 2, countPlateY - plateH / 2 + 2, countPlateW, plateH - 4, 7);
      this.ownerCountPlateText.setFontSize(compact ? "15px" : "19px");
      this.ownerCountPlateText.setPosition(pr.centerX, countPlateY);
      const pg = this.ownerPipsGfx;
      pg.clear();
      const pipY = innerTop + (compact ? 14 : 18);
      const pipSpacing = 18;
      const pipStartX = pr.centerX - (round.ownerCount - 1) * pipSpacing / 2;
      for (let i = 0; i < round.ownerCount; i++) {
        pg.fillStyle(COLORS.brassBright, 1);
        pg.fillCircle(pipStartX + i * pipSpacing, pipY, 5.5);
        pg.lineStyle(1.5, COLORS.mahoganyDark, 0.9);
        pg.strokeCircle(pipStartX + i * pipSpacing, pipY, 5.5);
      }
      const bounds = SPRITE_BOUNDS[round.ownerSprite];
      const ow = bounds.bbox[2] - bounds.bbox[0];
      const oh = bounds.bbox[3] - bounds.bbox[1];
      const ocx = (bounds.bbox[0] + bounds.bbox[2]) / 2;
      const oy1 = bounds.bbox[3];
      const availW = pr.width - 36;
      const availH = Math.max(60, floorY - (pipY + 14) - 8);
      const slotW = availW / round.ownerCount;
      const targetScale = Math.min(slotW * 0.88 / ow, availH * 0.94 / oh);
      for (let i = 0; i < this.ownerSprites.length; i++) {
        const spr = this.ownerSprites[i];
        spr.setOrigin(ocx / bounds.w, oy1 / bounds.h);
        spr.setScale(targetScale);
        const cx = pr.x + 18 + slotW * (i + 0.5);
        const baseY = floorY - 2;
        spr.setPosition(cx, baseY);
        this.ownerBaseYs[i] = baseY;
        g.fillStyle(788228, 0.35);
        g.fillEllipse(cx, floorY, Math.min(slotW * 0.56, ow * targetScale * 0.72), 10);
      }
      this.connectorText.setFontSize(compact ? "22px" : "28px");
      this.connectorText.setPosition((pr.right + vr.x) / 2, pr.centerY - 8);
      const vitFloorY = vr.bottom - plateH - 10;
      g.fillStyle(COLORS.mahoganyDark, 0.88);
      g.fillRoundedRect(vr.x, vr.y, vr.width, vr.height, 14);
      g.lineStyle(3, COLORS.brassMid, 0.95);
      g.strokeRoundedRect(vr.x, vr.y, vr.width, vr.height, 14);
      g.fillStyle(COLORS.burgundyDeep, 0.92);
      g.fillRoundedRect(vr.x + 8, innerTop, vr.width - 16, vitFloorY - innerTop + 6, 10);
      g.lineStyle(1.5, COLORS.brassDark, 0.75);
      g.strokeRoundedRect(vr.x + 8, innerTop, vr.width - 16, vitFloorY - innerTop + 6, 10);
      const artCenterY = (innerTop + vitFloorY) / 2;
      g.fillStyle(16309909, 0.12);
      g.fillCircle(vr.centerX, artCenterY, Math.min(vr.width, vitFloorY - innerTop) * 0.36);
      g.fillStyle(16777215, 0.06);
      g.fillPoints([
        new import_phaser2.default.Math.Vector2(vr.x + 16, innerTop + 6),
        new import_phaser2.default.Math.Vector2(vr.x + 56, innerTop + 6),
        new import_phaser2.default.Math.Vector2(vr.x + 26, vitFloorY - 4),
        new import_phaser2.default.Math.Vector2(vr.x + 12, vitFloorY - 4)
      ], true);
      g.fillStyle(COLORS.burgundyMid, 1);
      g.fillRoundedRect(vr.centerX - vr.width * 0.32, vitFloorY - 8, vr.width * 0.64, 14, 6);
      g.lineStyle(1.5, COLORS.brassMid, 0.85);
      g.strokeRoundedRect(vr.centerX - vr.width * 0.32, vitFloorY - 8, vr.width * 0.64, 14, 6);
      const artPlateW = Math.min(vr.width - 28, compact ? 165 : 210);
      const artPlateY = vr.bottom - plateH / 2 - 4;
      g.fillStyle(COLORS.parchment, 1);
      g.fillRoundedRect(vr.centerX - artPlateW / 2, artPlateY - plateH / 2 + 2, artPlateW, plateH - 4, 7);
      g.lineStyle(2, COLORS.brassDark, 1);
      g.strokeRoundedRect(vr.centerX - artPlateW / 2, artPlateY - plateH / 2 + 2, artPlateW, plateH - 4, 7);
      this.artifactPlaqueText.setFontSize(compact ? "13px" : "16px");
      this.artifactPlaqueText.setPosition(vr.centerX, artPlateY);
      const ab = SPRITE_BOUNDS[round.artifactSprite];
      const aow = ab.bbox[2] - ab.bbox[0];
      const aoh = ab.bbox[3] - ab.bbox[1];
      const aocx = (ab.bbox[0] + ab.bbox[2]) / 2;
      const aocy = (ab.bbox[1] + ab.bbox[3]) / 2;
      const artAvailW = vr.width - 42;
      const artAvailH = Math.max(54, vitFloorY - innerTop - 28);
      const artScale = Math.min(artAvailW * 0.84 / aow, artAvailH * 0.84 / aoh);
      this.artifactSprite.setOrigin(aocx / ab.w, aocy / ab.h);
      this.artifactSprite.setScale(artScale);
      this.artifactBaseY = artCenterY - 2;
      this.artifactSprite.setPosition(vr.centerX, this.artifactBaseY);
      if (this.roundSolved) {
        this.stampContainer.setPosition(vr.centerX, vr.centerY - 8);
        this.stampContainer.setScale(compact ? 0.78 : 1);
      }
    }
    layoutLockDeck() {
      const { lockCenterX, deckTop, lockW, lockH, compact, trackY, slotBeforeX, slotAfterX } = this.metrics;
      const phraseY = deckTop + (compact ? 80 : 102);
      const phraseSize = compact ? this.metrics.w < 680 ? 22 : 25 : this.metrics.w < 780 ? 28 : 34;
      const fontStr = `${phraseSize}px`;
      this.phrasePrefixText.setFontSize(fontStr);
      this.phraseStemText.setFontSize(fontStr);
      this.phraseSText.setFontSize(fontStr);
      this.phraseSuffixText.setFontSize(fontStr);
      this.inlineApostropheText.setFontSize(`${Math.round(phraseSize * 1.18)}px`);
      const sp = compact ? 9 : 13;
      const aposGap = compact ? 5 : 7;
      const wPrefix = this.phrasePrefixText.width;
      const wStem = this.phraseStemText.width;
      const wS = this.phraseSText.width;
      const wSuffix = this.phraseSuffixText.width;
      const totalPhraseW = wPrefix + sp + wStem + aposGap + wS + aposGap + sp + wSuffix;
      const btnW = compact ? 182 : 224;
      const btnH = compact ? 42 : 46;
      const contentCenterX = compact ? lockCenterX - btnW * 0.52 : lockCenterX;
      const startX = contentCenterX - totalPhraseW / 2;
      const prefixRightX = startX + wPrefix;
      const stemRightX = prefixRightX + sp + wStem;
      const sCenterX = stemRightX + aposGap + wS / 2;
      const suffixLeftX = sCenterX + wS / 2 + aposGap + sp;
      this.phrasePrefixText.setPosition(prefixRightX, phraseY);
      this.phraseStemText.setPosition(stemRightX, phraseY);
      this.phraseSText.setPosition(sCenterX, phraseY);
      this.phraseSuffixText.setPosition(suffixLeftX, phraseY);
      const halfSpan = compact ? 50 : 68;
      const minTrackX = lockCenterX - lockW / 2 + halfSpan + 74;
      const maxTrackX = compact ? lockCenterX + lockW / 2 - btnW - halfSpan - 82 : lockCenterX + lockW / 2 - halfSpan - 74;
      const safeTrackCenterX = import_phaser2.default.Math.Clamp(sCenterX, minTrackX, Math.max(minTrackX, maxTrackX));
      this.metrics.slotBeforeX = safeTrackCenterX - halfSpan;
      this.metrics.slotAfterX = safeTrackCenterX + halfSpan;
      const curBeforeX = this.metrics.slotBeforeX;
      const curAfterX = this.metrics.slotAfterX;
      this.slotBeforeLabel.setFontSize(compact ? "10px" : "12px");
      this.slotAfterLabel.setFontSize(compact ? "10px" : "12px");
      this.slotBeforeLabel.setPosition(curBeforeX, trackY - (compact ? 25 : 27));
      this.slotAfterLabel.setPosition(curAfterX, trackY - (compact ? 25 : 27));
      this.slotBeforeZone.setPosition(curBeforeX, trackY);
      this.slotAfterZone.setPosition(curAfterX, trackY);
      const arrowOffset = halfSpan + (compact ? 48 : 60);
      this.leftArrowBtn.setPosition(safeTrackCenterX - arrowOffset, trackY);
      this.rightArrowBtn.setPosition(safeTrackCenterX + arrowOffset, trackY);
      this.drawArrowButton(this.leftArrowBg);
      this.drawArrowButton(this.rightArrowBg);
      this.shuttleContainer.setPosition(
        this.currentPosition === "before" ? curBeforeX : curAfterX,
        trackY
      );
      this.shuttleX = this.shuttleContainer.x;
      const btnY = deckTop + lockH - (compact ? 26 : 33);
      const fbY = deckTop + (compact ? 94 : 144);
      if (compact) {
        const btnX = lockCenterX + lockW / 2 - btnW / 2 - 14;
        this.unlockBtnContainer.setPosition(btnX, deckTop + 50);
        this.unlockBtnContainer.setSize(btnW, btnH);
        this.unlockBtnText.setFontSize("15px");
        this.feedbackText.setFontSize("13px");
        this.feedbackText.setWordWrapWidth(lockW - 36);
        this.feedbackText.setPosition(lockCenterX, deckTop + lockH - 22);
      } else {
        this.unlockBtnContainer.setPosition(lockCenterX, btnY);
        this.unlockBtnContainer.setSize(btnW, btnH);
        this.unlockBtnText.setFontSize("18px");
        this.feedbackText.setFontSize("15px");
        this.feedbackText.setWordWrapWidth(lockW - 56);
        this.feedbackText.setPosition(lockCenterX, fbY);
      }
      this.drawLockPlaque();
      this.drawTrackAndSlots();
      this.drawUnlockButton();
      this.drawFeedbackStrip();
      this.updateInlineApostropheAndFulcrum();
      this.drawFulcrum();
      void slotBeforeX;
      void slotAfterX;
    }
    drawArrowButton(g) {
      g.clear();
      const w = 40;
      const h = 34;
      g.fillStyle(COLORS.brassMid, 1);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
      g.lineStyle(2, COLORS.brassBright, 0.9);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
    }
    drawLockPlaque() {
      const { lockCenterX, deckTop, lockW, lockH } = this.metrics;
      const g = this.lockPlaqueGfx;
      g.clear();
      const x = lockCenterX - lockW / 2;
      const y = deckTop;
      const borderCol = this.feedbackTone === "success" ? COLORS.emeraldBright : this.feedbackTone === "error" ? COLORS.amberWarn : COLORS.brassMid;
      g.fillStyle(COLORS.mahoganyDark, 0.95);
      g.fillRoundedRect(x, y, lockW, lockH, 16);
      g.lineStyle(3, borderCol, 1);
      g.strokeRoundedRect(x, y, lockW, lockH, 16);
      g.lineStyle(1, COLORS.brassDark, 0.65);
      g.strokeRoundedRect(x + 7, y + 7, lockW - 14, lockH - 14, 11);
      const rivets = [
        [x + 16, y + 16],
        [x + lockW - 16, y + 16],
        [x + 16, y + lockH - 16],
        [x + lockW - 16, y + lockH - 16]
      ];
      for (const [rx, ry] of rivets) {
        g.fillStyle(COLORS.brassBright, 1);
        g.fillCircle(rx, ry, 4);
        g.lineStyle(1, COLORS.brassDark, 1);
        g.strokeCircle(rx, ry, 4);
      }
    }
    drawTrackAndSlots() {
      const { slotBeforeX, slotAfterX, trackY } = this.metrics;
      const g = this.trackGfx;
      g.clear();
      const trackLeft = slotBeforeX - 24;
      const trackRight = slotAfterX + 24;
      const trackW = trackRight - trackLeft;
      g.fillStyle(1313542, 0.95);
      g.fillRoundedRect(trackLeft, trackY - 10, trackW, 20, 10);
      g.lineStyle(2, COLORS.brassMid, 0.9);
      g.strokeRoundedRect(trackLeft, trackY - 10, trackW, 20, 10);
      const drawSocket = (sx, selected) => {
        g.fillStyle(selected ? COLORS.brassBright : COLORS.mahoganyLight, 1);
        g.fillCircle(sx, trackY, selected ? 8 : 6);
        g.lineStyle(1.5, COLORS.brassBright, selected ? 1 : 0.6);
        g.strokeCircle(sx, trackY, selected ? 8 : 6);
      };
      drawSocket(slotBeforeX, this.currentPosition === "before");
      drawSocket(slotAfterX, this.currentPosition === "after");
    }
    drawFulcrum() {
      const { slotBeforeX, slotAfterX, trackY, compact } = this.metrics;
      const g = this.fulcrumGfx;
      g.clear();
      if (compact) return;
      const cx = (slotBeforeX + slotAfterX) / 2;
      const baseY = trackY + 25;
      const beamHalf = 56;
      const dx = Math.cos(this.fulcrumAngle) * beamHalf;
      const dy = Math.sin(this.fulcrumAngle) * beamHalf;
      g.fillStyle(this.roundSolved ? COLORS.emeraldBright : COLORS.brassMid, 1);
      g.fillTriangle(cx, baseY - 6, cx - 7, baseY + 4, cx + 7, baseY + 4);
      g.lineStyle(2.5, this.roundSolved ? COLORS.emeraldBright : COLORS.brassBright, 0.85);
      g.lineBetween(cx - dx, baseY - 5 - dy, cx + dx, baseY - 5 + dy);
    }
    drawUnlockButton() {
      const g = this.unlockBtnBg;
      g.clear();
      const w = this.unlockBtnContainer.width || 224;
      const h = this.unlockBtnContainer.height || 46;
      const fillCol = this.roundSolved ? COLORS.brassMid : COLORS.emeraldMid;
      const strokeCol = this.roundSolved ? COLORS.brassBright : COLORS.emeraldBright;
      g.fillStyle(1181956, 0.5);
      g.fillRoundedRect(-w / 2 + 2, -h / 2 + 4, w, h, 10);
      g.fillStyle(fillCol, 1);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
      g.lineStyle(2.5, strokeCol, 1);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
    }
    drawFeedbackStrip() {
      const { lockCenterX, lockW, compact } = this.metrics;
      this.feedbackText.setText(this.feedbackMessage);
      const g = this.feedbackBg;
      g.clear();
      const stripW = lockW - (compact ? 28 : 44);
      const stripH = compact ? 30 : 38;
      const y = this.feedbackText.y;
      const bgCol = this.feedbackTone === "success" ? COLORS.emeraldDeep : this.feedbackTone === "error" ? 5057037 : 3152656;
      const borderCol = this.feedbackTone === "success" ? COLORS.emeraldBright : this.feedbackTone === "error" ? COLORS.amberWarn : COLORS.brassDark;
      g.fillStyle(bgCol, 0.94);
      g.fillRoundedRect(lockCenterX - stripW / 2, y - stripH / 2, stripW, stripH, 8);
      g.lineStyle(1.5, borderCol, 0.95);
      g.strokeRoundedRect(lockCenterX - stripW / 2, y - stripH / 2, stripW, stripH, 8);
      this.feedbackText.setColor(
        this.feedbackTone === "success" ? "#d9ffe8" : this.feedbackTone === "error" ? "#ffe5b8" : COLORS.parchmentDark.toString(16) ? "#f0dec0" : COLORS.creamText
      );
    }
    layoutTitleOverlay() {
      const { w, h, compact } = this.metrics;
      const parts = this.titleOverlay.getData("parts");
      if (!parts) return;
      parts.backdrop.setPosition(w / 2, h / 2).setSize(w, h);
      const cardW = Math.min(640, w - 32);
      const cardH = compact ? Math.min(320, h - 28) : Math.min(390, h - 48);
      const cx = w / 2;
      const cy = h / 2;
      const g = parts.cardGfx;
      g.clear();
      g.fillStyle(COLORS.mahoganyDark, 0.96);
      g.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);
      g.lineStyle(3.5, COLORS.brassMid, 1);
      g.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);
      g.lineStyle(1.2, COLORS.brassBright, 0.55);
      g.strokeRoundedRect(cx - cardW / 2 + 8, cy - cardH / 2 + 8, cardW - 16, cardH - 16, 12);
      parts.crestText.setFontSize(compact ? "12px" : "14px").setPosition(cx, cy - cardH * 0.36);
      parts.titleText.setFontSize(compact ? "28px" : w < 640 ? "30px" : "40px").setWordWrapWidth(cardW - 40).setPosition(cx, cy - cardH * 0.19);
      parts.subtitleText.setFontSize(compact ? "14px" : "17px").setWordWrapWidth(cardW - 50).setPosition(cx, cy + cardH * 0.02);
      parts.rulesText.setFontSize(compact ? "13px" : "15px").setWordWrapWidth(cardW - 40).setPosition(cx, cy + cardH * 0.17);
      const btnW = 230;
      const btnH = compact ? 48 : 56;
      parts.startBtn.setPosition(cx, cy + cardH * 0.34).setSize(btnW, btnH);
      const sbg = parts.startBg;
      sbg.clear();
      sbg.fillStyle(COLORS.brassBright, 1);
      sbg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 12);
      sbg.lineStyle(2.5, 16774612, 0.95);
      sbg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 12);
    }
    layoutGuideOverlay() {
      const { w, h, compact } = this.metrics;
      const parts = this.guideOverlay.getData("parts");
      if (!parts) return;
      parts.backdrop.setPosition(w / 2, h / 2).setSize(w, h);
      const cardW = Math.min(560, w - 32);
      const cardH = compact ? Math.min(300, h - 24) : 330;
      const cx = w / 2;
      const cy = h / 2;
      const g = parts.cardGfx;
      g.clear();
      g.fillStyle(COLORS.mahoganyDark, 0.98);
      g.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
      g.lineStyle(3, COLORS.brassMid, 1);
      g.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
      parts.heading.setFontSize(compact ? "18px" : "22px").setPosition(cx, cy - cardH * 0.36);
      parts.body.setFontSize(compact ? "14px" : "16px").setWordWrapWidth(cardW - 48).setPosition(cx, cy - cardH * 0.02);
      const bw = 150;
      const bh = 44;
      parts.closeBtn.setPosition(cx, cy + cardH * 0.36).setSize(bw, bh);
      const cbg = parts.closeBg;
      cbg.clear();
      cbg.fillStyle(COLORS.brassBright, 1);
      cbg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
      cbg.lineStyle(2, 16774612, 0.9);
      cbg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
    }
    layoutCompleteOverlay() {
      const { w, h, compact } = this.metrics;
      const parts = this.completeOverlay.getData("parts");
      if (!parts) return;
      parts.backdrop.setPosition(w / 2, h / 2).setSize(w, h);
      const cardW = Math.min(600, w - 32);
      const cardH = compact ? Math.min(320, h - 24) : 380;
      const cx = w / 2;
      const cy = h / 2;
      const g = parts.cardGfx;
      g.clear();
      g.fillStyle(COLORS.mahoganyDark, 0.97);
      g.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);
      g.lineStyle(3.5, COLORS.emeraldBright, 1);
      g.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 18);
      const rank = this.firstTryCount >= 9 ? "MASTER REGISTRAR" : this.firstTryCount >= 6 ? "SENIOR ARCHIVIST" : "JUNIOR CURATOR";
      parts.badgeText.setText(rank).setPosition(cx, cy - cardH * 0.37);
      parts.heading.setFontSize(compact ? "26px" : "34px").setPosition(cx, cy - cardH * 0.22);
      parts.statsText.setFontSize(compact ? "15px" : "19px").setText(
        `Artifacts Cataloged: ${ROUNDS.length} / ${ROUNDS.length}
First-Try Stamps: ${this.firstTryCount} / ${ROUNDS.length}   \u2022   Score: ${this.score}`
      ).setPosition(cx, cy - cardH * 0.01);
      parts.summaryText.setFontSize(compact ? "13px" : "15px").setWordWrapWidth(cardW - 44).setPosition(cx, cy + cardH * 0.17);
      const bw = 220;
      const bh = compact ? 46 : 54;
      parts.replayBtn.setPosition(cx, cy + cardH * 0.35).setSize(bw, bh);
      const rbg = parts.replayBg;
      rbg.clear();
      rbg.fillStyle(COLORS.brassBright, 1);
      rbg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 12);
      rbg.lineStyle(2.5, 16774612, 0.95);
      rbg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 12);
    }
    // =========================================================================
    // FRAME UPDATE (IDLE ANIMATIONS, FULCRUM, PARTICLES, HARDWARE GAMEPAD)
    // =========================================================================
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.animTime += dt;
      for (const m of this.dustMotes) {
        m.baseY -= m.speedY * dt;
        if (m.baseY < -10) {
          m.baseY = this.metrics.h + 10;
          m.baseX = import_phaser2.default.Math.Between(30, Math.max(120, this.metrics.w - 30));
        }
        m.gfx.x = m.baseX + Math.sin(this.animTime * 0.9 + m.phase) * m.driftAmp;
        m.gfx.y = m.baseY;
      }
      for (let i = 0; i < this.ownerSprites.length; i++) {
        const spr = this.ownerSprites[i];
        const bob = Math.sin(this.animTime * 2.4 + i * 1.15) * 2.4;
        spr.y = this.ownerBaseYs[i] + bob;
      }
      if (this.artifactSprite) {
        this.artifactSprite.y = this.artifactBaseY + Math.sin(this.animTime * 1.9) * 3.5;
      }
      if (Math.abs(this.fulcrumAngle - this.targetFulcrumAngle) > 1e-3) {
        this.fulcrumAngle = import_phaser2.default.Math.Linear(this.fulcrumAngle, this.targetFulcrumAngle, Math.min(1, dt * 12));
        this.drawFulcrum();
      }
      if (this.sparkles.length > 0) {
        this.sparkleGfx.clear();
        for (let i = this.sparkles.length - 1; i >= 0; i--) {
          const p = this.sparkles[i];
          p.life += dt;
          if (p.life >= p.maxLife) {
            this.sparkles.splice(i, 1);
            continue;
          }
          p.vy += 180 * dt;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          const alpha = 1 - p.life / p.maxLife;
          this.sparkleGfx.fillStyle(p.color, alpha);
          this.sparkleGfx.fillCircle(p.x, p.y, p.size * (0.5 + 0.5 * alpha));
        }
      }
      this.pollHardwareGamepad();
    }
    pollHardwareGamepad() {
      if (typeof navigator === "undefined" || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const pad = pads ? pads[0] : null;
      if (!pad) return;
      const left = (pad.axes[0] ?? 0) < -0.5 || Boolean(pad.buttons[14]?.pressed);
      const right = (pad.axes[0] ?? 0) > 0.5 || Boolean(pad.buttons[15]?.pressed);
      const confirm = Boolean(pad.buttons[0]?.pressed);
      if (left && !this.gpPrevLeft && this.screen === "playing" && !this.roundSolved) {
        this.setApostrophePosition("before", true);
      }
      if (right && !this.gpPrevRight && this.screen === "playing" && !this.roundSolved) {
        this.setApostrophePosition("after", true);
      }
      if (confirm && !this.gpPrevConfirm) {
        if (this.screen === "title") {
          this.startPlayFromTitle();
        } else if (this.screen === "gameover") {
          this.restartVault();
        } else if (this.screen === "playing") {
          if (this.roundSolved) {
            this.advanceToNextRound();
          } else {
            this.submitCurrentPlacement();
          }
        }
      }
      this.gpPrevLeft = left;
      this.gpPrevRight = right;
      this.gpPrevConfirm = confirm;
    }
  };

  // src/main.ts
  var container = document.getElementById("game-container") ?? document.body;
  var config = {
    type: import_phaser3.default.AUTO,
    parent: container,
    width: window.innerWidth || 1280,
    height: window.innerHeight || 720,
    backgroundColor: "#1f140d",
    scale: {
      mode: import_phaser3.default.Scale.RESIZE,
      autoCenter: import_phaser3.default.Scale.NO_CENTER,
      width: "100%",
      height: "100%"
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      roundPixels: false
    },
    scene: [BootScene, VaultScene]
  };
  var game = new import_phaser3.default.Game(config);
  game.events.once(import_phaser3.default.Core.Events.READY, () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (ev) => {
        ev.preventDefault();
      });
      canvas.addEventListener("webglcontextrestored", () => {
        const vault = getVaultScene();
        if (vault) vault.handleResize();
      });
    }
  });
  function getVaultScene() {
    if (!game.scene) return null;
    const s = game.scene.getScene("VaultScene");
    return s && s.scene.isActive() ? s : null;
  }
  var fallbackState = {
    screen: "title",
    score: 0,
    lives: 3,
    roundIndex: 0,
    totalRounds: ROUNDS.length,
    currentPosition: "after",
    firstTryCount: 0,
    attemptsOnRound: 0,
    roundSolved: false,
    muted: false,
    player: { x: 0, y: 0, position: "after" }
  };
  var handle = {
    get state() {
      const vault = getVaultScene();
      return vault ? vault.getPublicState() : fallbackState;
    },
    sim(seconds) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dtMs = seconds * 1e3 / steps;
      for (let i = 0; i < steps; i++) {
        game.step(performance.now() + i * dtMs, dtMs);
      }
    },
    pause() {
      const vault = getVaultScene();
      if (vault) vault.scene.pause();
    },
    resume() {
      const vault = getVaultScene();
      if (vault) vault.scene.resume();
    },
    startGame() {
      const vault = getVaultScene();
      if (vault) vault.startPlayFromTitle();
    },
    setPosition(pos) {
      const vault = getVaultScene();
      if (vault) vault.setApostrophePosition(pos, true);
    },
    submitAttempt() {
      const vault = getVaultScene();
      if (vault) vault.submitCurrentPlacement();
    },
    restartGame() {
      const vault = getVaultScene();
      if (vault) vault.restartVault();
    }
  };
  window.game = handle;
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTBITURNRi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9kYXRhL3JvdW5kcy50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZXMvVmF1bHRTY2VuZS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBCb290U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Cb290U2NlbmUnO1xuaW1wb3J0IHsgVmF1bHRTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1ZhdWx0U2NlbmUnO1xuaW1wb3J0IHsgQXBvc3Ryb3BoZVBvc2l0aW9uLCBHYW1lSGFuZGxlLCBWYXVsdEdhbWVTdGF0ZSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgUk9VTkRTIH0gZnJvbSAnLi9kYXRhL3JvdW5kcyc7XG5cbmNvbnN0IGNvbnRhaW5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLWNvbnRhaW5lcicpID8/IGRvY3VtZW50LmJvZHk7XG5cbmNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgdHlwZTogUGhhc2VyLkFVVE8sXG4gIHBhcmVudDogY29udGFpbmVyLFxuICB3aWR0aDogd2luZG93LmlubmVyV2lkdGggfHwgMTI4MCxcbiAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQgfHwgNzIwLFxuICBiYWNrZ3JvdW5kQ29sb3I6ICcjMWYxNDBkJyxcbiAgc2NhbGU6IHtcbiAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgd2lkdGg6ICcxMDAlJyxcbiAgICBoZWlnaHQ6ICcxMDAlJyxcbiAgfSxcbiAgcmVuZGVyOiB7XG4gICAgYW50aWFsaWFzOiB0cnVlLFxuICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICByb3VuZFBpeGVsczogZmFsc2UsXG4gIH0sXG4gIHNjZW5lOiBbQm9vdFNjZW5lLCBWYXVsdFNjZW5lXSxcbn07XG5cbmNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuLy8gV2ViR0wgY29udGV4dCBsb3NzIGd1YXJkXG5nYW1lLmV2ZW50cy5vbmNlKFBoYXNlci5Db3JlLkV2ZW50cy5SRUFEWSwgKCkgPT4ge1xuICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgaWYgKGNhbnZhcykge1xuICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGV2KSA9PiB7XG4gICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIH0pO1xuICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRyZXN0b3JlZCcsICgpID0+IHtcbiAgICAgIGNvbnN0IHZhdWx0ID0gZ2V0VmF1bHRTY2VuZSgpO1xuICAgICAgaWYgKHZhdWx0KSB2YXVsdC5oYW5kbGVSZXNpemUoKTtcbiAgICB9KTtcbiAgfVxufSk7XG5cbmZ1bmN0aW9uIGdldFZhdWx0U2NlbmUoKTogVmF1bHRTY2VuZSB8IG51bGwge1xuICBpZiAoIWdhbWUuc2NlbmUpIHJldHVybiBudWxsO1xuICBjb25zdCBzID0gZ2FtZS5zY2VuZS5nZXRTY2VuZSgnVmF1bHRTY2VuZScpIGFzIFZhdWx0U2NlbmUgfCB1bmRlZmluZWQ7XG4gIHJldHVybiBzICYmIHMuc2NlbmUuaXNBY3RpdmUoKSA/IHMgOiBudWxsO1xufVxuXG5jb25zdCBmYWxsYmFja1N0YXRlOiBWYXVsdEdhbWVTdGF0ZSA9IHtcbiAgc2NyZWVuOiAndGl0bGUnLFxuICBzY29yZTogMCxcbiAgbGl2ZXM6IDMsXG4gIHJvdW5kSW5kZXg6IDAsXG4gIHRvdGFsUm91bmRzOiBST1VORFMubGVuZ3RoLFxuICBjdXJyZW50UG9zaXRpb246ICdhZnRlcicsXG4gIGZpcnN0VHJ5Q291bnQ6IDAsXG4gIGF0dGVtcHRzT25Sb3VuZDogMCxcbiAgcm91bmRTb2x2ZWQ6IGZhbHNlLFxuICBtdXRlZDogZmFsc2UsXG4gIHBsYXllcjogeyB4OiAwLCB5OiAwLCBwb3NpdGlvbjogJ2FmdGVyJyB9LFxufTtcblxuY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICBnZXQgc3RhdGUoKTogVmF1bHRHYW1lU3RhdGUge1xuICAgIGNvbnN0IHZhdWx0ID0gZ2V0VmF1bHRTY2VuZSgpO1xuICAgIHJldHVybiB2YXVsdCA/IHZhdWx0LmdldFB1YmxpY1N0YXRlKCkgOiBmYWxsYmFja1N0YXRlO1xuICB9LFxuICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgIGNvbnN0IGR0TXMgPSAoc2Vjb25kcyAqIDEwMDApIC8gc3RlcHM7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICBnYW1lLnN0ZXAocGVyZm9ybWFuY2Uubm93KCkgKyBpICogZHRNcywgZHRNcyk7XG4gICAgfVxuICB9LFxuICBwYXVzZSgpOiB2b2lkIHtcbiAgICBjb25zdCB2YXVsdCA9IGdldFZhdWx0U2NlbmUoKTtcbiAgICBpZiAodmF1bHQpIHZhdWx0LnNjZW5lLnBhdXNlKCk7XG4gIH0sXG4gIHJlc3VtZSgpOiB2b2lkIHtcbiAgICBjb25zdCB2YXVsdCA9IGdldFZhdWx0U2NlbmUoKTtcbiAgICBpZiAodmF1bHQpIHZhdWx0LnNjZW5lLnJlc3VtZSgpO1xuICB9LFxuICBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgY29uc3QgdmF1bHQgPSBnZXRWYXVsdFNjZW5lKCk7XG4gICAgaWYgKHZhdWx0KSB2YXVsdC5zdGFydFBsYXlGcm9tVGl0bGUoKTtcbiAgfSxcbiAgc2V0UG9zaXRpb24ocG9zOiBBcG9zdHJvcGhlUG9zaXRpb24pOiB2b2lkIHtcbiAgICBjb25zdCB2YXVsdCA9IGdldFZhdWx0U2NlbmUoKTtcbiAgICBpZiAodmF1bHQpIHZhdWx0LnNldEFwb3N0cm9waGVQb3NpdGlvbihwb3MsIHRydWUpO1xuICB9LFxuICBzdWJtaXRBdHRlbXB0KCk6IHZvaWQge1xuICAgIGNvbnN0IHZhdWx0ID0gZ2V0VmF1bHRTY2VuZSgpO1xuICAgIGlmICh2YXVsdCkgdmF1bHQuc3VibWl0Q3VycmVudFBsYWNlbWVudCgpO1xuICB9LFxuICByZXN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICBjb25zdCB2YXVsdCA9IGdldFZhdWx0U2NlbmUoKTtcbiAgICBpZiAodmF1bHQpIHZhdWx0LnJlc3RhcnRWYXVsdCgpO1xuICB9LFxufTtcblxud2luZG93LmdhbWUgPSBoYW5kbGU7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgU1BSSVRFX0JPVU5EUyB9IGZyb20gJy4uL2RhdGEvcm91bmRzJztcbmltcG9ydCB7IHZhdWx0QXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGZvbnRzUmVhZHkgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0Jvb3RTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0QmFja2dyb3VuZENvbG9yKCcjMWYxNDBkJyk7XG5cbiAgICBjb25zdCBiYXJXID0gTWF0aC5taW4oMzYwLCB3aWR0aCAqIDAuNjUpO1xuICAgIGNvbnN0IGJhckggPSAxNjtcbiAgICBjb25zdCBiYXJYID0gd2lkdGggLyAyIC0gYmFyVyAvIDI7XG4gICAgY29uc3QgYmFyWSA9IGhlaWdodCAvIDIgKyAxMjtcblxuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGQudGV4dCh3aWR0aCAvIDIsIGhlaWdodCAvIDIgLSAyOCwgJ09wZW5pbmcgTXVzZXVtIFZhdWx0Li4uJywge1xuICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICBmb250U2l6ZTogJzI0cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNmNWU0YmMnLFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgZnJhbWUgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGZyYW1lLmxpbmVTdHlsZSgyLCAweGM4OWE0NywgMSk7XG4gICAgZnJhbWUuZmlsbFN0eWxlKDB4MmYxZDEyLCAxKTtcbiAgICBmcmFtZS5maWxsUm91bmRlZFJlY3QoYmFyWCAtIDQsIGJhclkgLSA0LCBiYXJXICsgOCwgYmFySCArIDgsIDgpO1xuICAgIGZyYW1lLnN0cm9rZVJvdW5kZWRSZWN0KGJhclggLSA0LCBiYXJZIC0gNCwgYmFyVyArIDgsIGJhckggKyA4LCA4KTtcblxuICAgIGNvbnN0IGZpbGwgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMubG9hZC5vbigncHJvZ3Jlc3MnLCAocDogbnVtYmVyKSA9PiB7XG4gICAgICBmaWxsLmNsZWFyKCk7XG4gICAgICBmaWxsLmZpbGxTdHlsZSgweGQ5YTg0ZSwgMSk7XG4gICAgICBmaWxsLmZpbGxSb3VuZGVkUmVjdChiYXJYLCBiYXJZLCBNYXRoLm1heCg4LCBiYXJXICogcCksIGJhckgsIDUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5sb2FkLm9uKCdjb21wbGV0ZScsICgpID0+IHtcbiAgICAgIHRpdGxlLmRlc3Ryb3koKTtcbiAgICAgIGZyYW1lLmRlc3Ryb3koKTtcbiAgICAgIGZpbGwuZGVzdHJveSgpO1xuICAgIH0pO1xuXG4gICAgLy8gQmFja2dyb3VuZFxuICAgIHRoaXMubG9hZC5pbWFnZSgnYmdfdmF1bHQnLCAnYXNzZXRzL2JhY2tncm91bmRzL211c2V1bV92YXVsdC5wbmcnKTtcblxuICAgIC8vIEFsbCBvd25lciBhbmQgYXJ0aWZhY3Qgc3ByaXRlc1xuICAgIGZvciAoY29uc3Qga2V5IG9mIE9iamVjdC5rZXlzKFNQUklURV9CT1VORFMpKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2Uoa2V5LCBgYXNzZXRzL3Nwcml0ZXMvJHtrZXl9LnBuZ2ApO1xuICAgIH1cblxuICAgIC8vIEtpY2sgb2ZmIGF1ZGlvIGRlY29kZSBwcmVsb2FkXG4gICAgdmF1bHRBdWRpby5wcmVsb2FkKCk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0VmF1bHQgPSAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5mb250c1JlYWR5KSByZXR1cm47XG4gICAgICB0aGlzLmZvbnRzUmVhZHkgPSB0cnVlO1xuICAgICAgdGhpcy5zY2VuZS5zdGFydCgnVmF1bHRTY2VuZScpO1xuICAgIH07XG5cbiAgICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICAgIFByb21pc2UucmFjZShbXG4gICAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgICBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCA2MDApKSxcbiAgICAgIF0pLnRoZW4oc3RhcnRWYXVsdCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHN0YXJ0VmF1bHQoKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBSb3VuZERhdGEsIFNwcml0ZUJvdW5kcyB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFNQUklURV9CT1VORFM6IFJlY29yZDxzdHJpbmcsIFNwcml0ZUJvdW5kcz4gPSB7XG4gIGl0ZW1fY29tcGFzczogeyB3OiAyNTYsIGg6IDUxMiwgYmJveDogWzM5LCAyMjgsIDIxNywgNTA4XSB9LFxuICBpdGVtX21hZ25pZnlpbmdfZ2xhc3M6IHsgdzogNTEyLCBoOiA1MTIsIGJib3g6IFsxMTgsIDIyOCwgMzk0LCA1MDhdIH0sXG4gIGl0ZW1fcG9ja2V0X3dhdGNoOiB7IHc6IDI1NiwgaDogNTEyLCBiYm94OiBbMTIsIDIyOCwgMjQ0LCA1MDhdIH0sXG4gIGl0ZW1fc2F0Y2hlbDogeyB3OiA1MTIsIGg6IDI1NiwgYmJveDogWzExNiwgNDQsIDM5NiwgMjUxXSB9LFxuICBpdGVtX3NjYXJmOiB7IHc6IDUxMiwgaDogMjU2LCBiYm94OiBbMTE5LCA0LCAzOTMsIDI1Ml0gfSxcbiAgaXRlbV9zcGVjdGFjbGVzOiB7IHc6IDUxMiwgaDogMTI4LCBiYm94OiBbMTE2LCAxNCwgMzk2LCAxMjRdIH0sXG4gIGl0ZW1fdG9wX2hhdDogeyB3OiA1MTIsIGg6IDI1NiwgYmJveDogWzExNiwgMTAsIDM5NiwgMjUxXSB9LFxuICBpdGVtX3VtYnJlbGxhOiB7IHc6IDEyOCwgaDogNTEyLCBiYm94OiBbOSwgMjI4LCAxMTgsIDUwOF0gfSxcbiAgb3duZXJfY2F0OiB7IHc6IDI1NiwgaDogNTEyLCBiYm94OiBbMTcsIDE4OCwgMjM5LCA1MDhdIH0sXG4gIG93bmVyX2NoaWxkOiB7IHc6IDI1NiwgaDogNTEyLCBiYm94OiBbNTQsIDE1MCwgMjAyLCA1MDhdIH0sXG4gIG93bmVyX2N1cmF0b3I6IHsgdzogMjU2LCBoOiA1MTIsIGJib3g6IFs1MSwgMTI4LCAyMDUsIDUwOF0gfSxcbiAgb3duZXJfZG9nOiB7IHc6IDUxMiwgaDogNTEyLCBiYm94OiBbMTA5LCAxODgsIDQwMywgNTA4XSB9LFxuICBvd25lcl9nb29zZTogeyB3OiAyNTYsIGg6IDUxMiwgYmJveDogWzQsIDE5MywgMjUyLCA1MDhdIH0sXG4gIG93bmVyX21vdXNlOiB7IHc6IDUxMiwgaDogNTEyLCBiYm94OiBbMTE3LCAyMDgsIDM5NSwgNTA4XSB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFJPVU5EUzogUm91bmREYXRhW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICBvd25lclNwcml0ZTogJ293bmVyX2NhdCcsXG4gICAgb3duZXJDb3VudDogMSxcbiAgICBvd25lckNvdW50TGFiZWw6ICcxIENBVCcsXG4gICAgYmFzZUJlZm9yZVM6ICdjYXQnLFxuICAgIGNvcnJlY3RQb3NpdGlvbjogJ2JlZm9yZScsXG4gICAgaW5pdGlhbFBvc2l0aW9uOiAnYWZ0ZXInLFxuICAgIGNhdGVnb3J5OiAnc2luZ3VsYXInLFxuICAgIGFydGlmYWN0U3ByaXRlOiAnaXRlbV91bWJyZWxsYScsXG4gICAgYXJ0aWZhY3ROYW1lOiAndW1icmVsbGEnLFxuICAgIGFydGlmYWN0UGxhcXVlOiAnVU1CUkVMTEEnLFxuICAgIHdyb25nSGludDogXCJDb3VudCB0aGUgY2F0ISBUaGVyZSBpcyBvbmx5IDEgY2F0IChzaW5ndWxhciksIHNvIHNsaWRlIHRoZSBhcG9zdHJvcGhlIEJFRk9SRSB0aGUgcyBcdTIxOTIgY2F0J3MuXCIsXG4gICAgc3VjY2Vzc05vdGU6IFwiU2luZ3VsYXIgcG9zc2Vzc2l2ZTogMSBjYXQgXHUyMTkyIHRoZSBjYXQncyB1bWJyZWxsYVwiLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgb3duZXJTcHJpdGU6ICdvd25lcl9jYXQnLFxuICAgIG93bmVyQ291bnQ6IDMsXG4gICAgb3duZXJDb3VudExhYmVsOiAnMyBDQVRTJyxcbiAgICBiYXNlQmVmb3JlUzogJ2NhdCcsXG4gICAgY29ycmVjdFBvc2l0aW9uOiAnYWZ0ZXInLFxuICAgIGluaXRpYWxQb3NpdGlvbjogJ2JlZm9yZScsXG4gICAgY2F0ZWdvcnk6ICdwbHVyYWwtcmVndWxhcicsXG4gICAgYXJ0aWZhY3RTcHJpdGU6ICdpdGVtX3NjYXJmJyxcbiAgICBhcnRpZmFjdE5hbWU6ICdzY2FyZicsXG4gICAgYXJ0aWZhY3RQbGFxdWU6ICdLTklUVEVEIFNDQVJGJyxcbiAgICB3cm9uZ0hpbnQ6IFwiQ291bnQgdGhlIGNhdHMhIFRoZXJlIGFyZSAzIGNhdHMgKHBsdXJhbCBlbmRpbmcgaW4gLXMpLCBzbyBzbGlkZSB0aGUgYXBvc3Ryb3BoZSBBRlRFUiB0aGUgcyBcdTIxOTIgY2F0cycuXCIsXG4gICAgc3VjY2Vzc05vdGU6IFwiUmVndWxhciBwbHVyYWwgcG9zc2Vzc2l2ZTogMyBjYXRzIFx1MjE5MiB0aGUgY2F0cycgc2NhcmZcIixcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIG93bmVyU3ByaXRlOiAnb3duZXJfZG9nJyxcbiAgICBvd25lckNvdW50OiAxLFxuICAgIG93bmVyQ291bnRMYWJlbDogJzEgRE9HJyxcbiAgICBiYXNlQmVmb3JlUzogJ2RvZycsXG4gICAgY29ycmVjdFBvc2l0aW9uOiAnYmVmb3JlJyxcbiAgICBpbml0aWFsUG9zaXRpb246ICdhZnRlcicsXG4gICAgY2F0ZWdvcnk6ICdzaW5ndWxhcicsXG4gICAgYXJ0aWZhY3RTcHJpdGU6ICdpdGVtX3BvY2tldF93YXRjaCcsXG4gICAgYXJ0aWZhY3ROYW1lOiAncG9ja2V0IHdhdGNoJyxcbiAgICBhcnRpZmFjdFBsYXF1ZTogJ1BPQ0tFVCBXQVRDSCcsXG4gICAgd3JvbmdIaW50OiBcIkxvb2sgY2xvc2VseTogb25seSAxIGRvZyBvd25zIHRoaXMgd2F0Y2ghIEZvciBhIHNpbmd1bGFyIG5vdW4sIHB1dCB0aGUgYXBvc3Ryb3BoZSBCRUZPUkUgdGhlIHMgXHUyMTkyIGRvZydzLlwiLFxuICAgIHN1Y2Nlc3NOb3RlOiBcIlNpbmd1bGFyIHBvc3Nlc3NpdmU6IDEgZG9nIFx1MjE5MiB0aGUgZG9nJ3MgcG9ja2V0IHdhdGNoXCIsXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICBvd25lclNwcml0ZTogJ293bmVyX2RvZycsXG4gICAgb3duZXJDb3VudDogMixcbiAgICBvd25lckNvdW50TGFiZWw6ICcyIERPR1MnLFxuICAgIGJhc2VCZWZvcmVTOiAnZG9nJyxcbiAgICBjb3JyZWN0UG9zaXRpb246ICdhZnRlcicsXG4gICAgaW5pdGlhbFBvc2l0aW9uOiAnYmVmb3JlJyxcbiAgICBjYXRlZ29yeTogJ3BsdXJhbC1yZWd1bGFyJyxcbiAgICBhcnRpZmFjdFNwcml0ZTogJ2l0ZW1fc2F0Y2hlbCcsXG4gICAgYXJ0aWZhY3ROYW1lOiAnc2F0Y2hlbCcsXG4gICAgYXJ0aWZhY3RQbGFxdWU6ICdMRUFUSEVSIFNBVENIRUwnLFxuICAgIHdyb25nSGludDogXCJUaGVyZSBhcmUgMiBkb2dzIHNoYXJpbmcgdGhpcyBzYXRjaGVsISBGb3IgYSBwbHVyYWwgbm91biBlbmRpbmcgaW4gLXMsIHB1dCB0aGUgYXBvc3Ryb3BoZSBBRlRFUiB0aGUgcyBcdTIxOTIgZG9ncycuXCIsXG4gICAgc3VjY2Vzc05vdGU6IFwiUmVndWxhciBwbHVyYWwgcG9zc2Vzc2l2ZTogMiBkb2dzIFx1MjE5MiB0aGUgZG9ncycgc2F0Y2hlbFwiLFxuICB9LFxuICB7XG4gICAgaWQ6IDUsXG4gICAgb3duZXJTcHJpdGU6ICdvd25lcl9jaGlsZCcsXG4gICAgb3duZXJDb3VudDogMyxcbiAgICBvd25lckNvdW50TGFiZWw6ICczIENISUxEUkVOJyxcbiAgICBiYXNlQmVmb3JlUzogJ2NoaWxkcmVuJyxcbiAgICBjb3JyZWN0UG9zaXRpb246ICdiZWZvcmUnLFxuICAgIGluaXRpYWxQb3NpdGlvbjogJ2FmdGVyJyxcbiAgICBjYXRlZ29yeTogJ3BsdXJhbC1pcnJlZ3VsYXInLFxuICAgIGFydGlmYWN0U3ByaXRlOiAnaXRlbV9tYWduaWZ5aW5nX2dsYXNzJyxcbiAgICBhcnRpZmFjdE5hbWU6ICdtYWduaWZ5aW5nIGdsYXNzJyxcbiAgICBhcnRpZmFjdFBsYXF1ZTogJ01BR05JRllJTkcgR0xBU1MnLFxuICAgIHdyb25nSGludDogXCJJcnJlZ3VsYXIgcGx1cmFsISAnQ2hpbGRyZW4nIGFscmVhZHkgbWVhbnMgbW9yZSB0aGFuIG9uZSBhbmQgZG9lcyBOT1QgZW5kIGluIC1zLCBzbyBhZGQgJ3MgXHUyMTkyIGNoaWxkcmVuJ3MuXCIsXG4gICAgc3VjY2Vzc05vdGU6IFwiSXJyZWd1bGFyIHBsdXJhbCBwb3NzZXNzaXZlOiAzIGNoaWxkcmVuIFx1MjE5MiB0aGUgY2hpbGRyZW4ncyBtYWduaWZ5aW5nIGdsYXNzXCIsXG4gIH0sXG4gIHtcbiAgICBpZDogNixcbiAgICBvd25lclNwcml0ZTogJ293bmVyX2N1cmF0b3InLFxuICAgIG93bmVyQ291bnQ6IDEsXG4gICAgb3duZXJDb3VudExhYmVsOiAnMSBDVVJBVE9SJyxcbiAgICBiYXNlQmVmb3JlUzogJ2N1cmF0b3InLFxuICAgIGNvcnJlY3RQb3NpdGlvbjogJ2JlZm9yZScsXG4gICAgaW5pdGlhbFBvc2l0aW9uOiAnYWZ0ZXInLFxuICAgIGNhdGVnb3J5OiAnc2luZ3VsYXInLFxuICAgIGFydGlmYWN0U3ByaXRlOiAnaXRlbV9zcGVjdGFjbGVzJyxcbiAgICBhcnRpZmFjdE5hbWU6ICdzcGVjdGFjbGVzJyxcbiAgICBhcnRpZmFjdFBsYXF1ZTogJ1NQRUNUQUNMRVMnLFxuICAgIHdyb25nSGludDogXCJPbmx5IDEgY3VyYXRvciBpcyB3YWl0aW5nIGZvciB0aGVzZSBzcGVjdGFjbGVzISBGb3IgYSBzaW5ndWxhciBvd25lciwgc2xpZGUgdGhlIGFwb3N0cm9waGUgQkVGT1JFIHRoZSBzIFx1MjE5MiBjdXJhdG9yJ3MuXCIsXG4gICAgc3VjY2Vzc05vdGU6IFwiU2luZ3VsYXIgcG9zc2Vzc2l2ZTogMSBjdXJhdG9yIFx1MjE5MiB0aGUgY3VyYXRvcidzIHNwZWN0YWNsZXNcIixcbiAgfSxcbiAge1xuICAgIGlkOiA3LFxuICAgIG93bmVyU3ByaXRlOiAnb3duZXJfZ29vc2UnLFxuICAgIG93bmVyQ291bnQ6IDIsXG4gICAgb3duZXJDb3VudExhYmVsOiAnMiBHRUVTRScsXG4gICAgYmFzZUJlZm9yZVM6ICdnZWVzZScsXG4gICAgY29ycmVjdFBvc2l0aW9uOiAnYmVmb3JlJyxcbiAgICBpbml0aWFsUG9zaXRpb246ICdhZnRlcicsXG4gICAgY2F0ZWdvcnk6ICdwbHVyYWwtaXJyZWd1bGFyJyxcbiAgICBhcnRpZmFjdFNwcml0ZTogJ2l0ZW1fdG9wX2hhdCcsXG4gICAgYXJ0aWZhY3ROYW1lOiAndG9wIGhhdCcsXG4gICAgYXJ0aWZhY3RQbGFxdWU6ICdWRUxWRVQgVE9QIEhBVCcsXG4gICAgd3JvbmdIaW50OiBcIklycmVndWxhciBwbHVyYWwhICdHZWVzZScgaXMgYWxyZWFkeSBwbHVyYWwgYW5kIGRvZXNuJ3QgZW5kIGluIC1zLCBzbyBwbGFjZSB0aGUgYXBvc3Ryb3BoZSBCRUZPUkUgdGhlIHMgXHUyMTkyIGdlZXNlJ3MuXCIsXG4gICAgc3VjY2Vzc05vdGU6IFwiSXJyZWd1bGFyIHBsdXJhbCBwb3NzZXNzaXZlOiAyIGdlZXNlIFx1MjE5MiB0aGUgZ2Vlc2UncyB0b3AgaGF0XCIsXG4gIH0sXG4gIHtcbiAgICBpZDogOCxcbiAgICBvd25lclNwcml0ZTogJ293bmVyX2N1cmF0b3InLFxuICAgIG93bmVyQ291bnQ6IDMsXG4gICAgb3duZXJDb3VudExhYmVsOiAnMyBDVVJBVE9SUycsXG4gICAgYmFzZUJlZm9yZVM6ICdjdXJhdG9yJyxcbiAgICBjb3JyZWN0UG9zaXRpb246ICdhZnRlcicsXG4gICAgaW5pdGlhbFBvc2l0aW9uOiAnYmVmb3JlJyxcbiAgICBjYXRlZ29yeTogJ3BsdXJhbC1yZWd1bGFyJyxcbiAgICBhcnRpZmFjdFNwcml0ZTogJ2l0ZW1fY29tcGFzcycsXG4gICAgYXJ0aWZhY3ROYW1lOiAnY29tcGFzcycsXG4gICAgYXJ0aWZhY3RQbGFxdWU6ICdCUkFTUyBDT01QQVNTJyxcbiAgICB3cm9uZ0hpbnQ6IFwiQ291bnQgdGhlIGN1cmF0b3JzISAzIGN1cmF0b3JzIGlzIGEgcmVndWxhciBwbHVyYWwgZW5kaW5nIGluIC1zLCBzbyBzbGlkZSB0aGUgYXBvc3Ryb3BoZSBBRlRFUiB0aGUgcyBcdTIxOTIgY3VyYXRvcnMnLlwiLFxuICAgIHN1Y2Nlc3NOb3RlOiBcIlJlZ3VsYXIgcGx1cmFsIHBvc3Nlc3NpdmU6IDMgY3VyYXRvcnMgXHUyMTkyIHRoZSBjdXJhdG9ycycgY29tcGFzc1wiLFxuICB9LFxuICB7XG4gICAgaWQ6IDksXG4gICAgb3duZXJTcHJpdGU6ICdvd25lcl9tb3VzZScsXG4gICAgb3duZXJDb3VudDogMixcbiAgICBvd25lckNvdW50TGFiZWw6ICcyIE1JQ0UnLFxuICAgIGJhc2VCZWZvcmVTOiAnbWljZScsXG4gICAgY29ycmVjdFBvc2l0aW9uOiAnYmVmb3JlJyxcbiAgICBpbml0aWFsUG9zaXRpb246ICdhZnRlcicsXG4gICAgY2F0ZWdvcnk6ICdwbHVyYWwtaXJyZWd1bGFyJyxcbiAgICBhcnRpZmFjdFNwcml0ZTogJ2l0ZW1fcG9ja2V0X3dhdGNoJyxcbiAgICBhcnRpZmFjdE5hbWU6ICdwb2NrZXQgd2F0Y2gnLFxuICAgIGFydGlmYWN0UGxhcXVlOiAnUE9DS0VUIFdBVENIJyxcbiAgICB3cm9uZ0hpbnQ6IFwiSXJyZWd1bGFyIHBsdXJhbCEgJ01pY2UnIGlzIGFscmVhZHkgcGx1cmFsIHdpdGhvdXQgYW4gLXMsIHNvIGFkZCAncyB3aXRoIHRoZSBhcG9zdHJvcGhlIEJFRk9SRSB0aGUgcyBcdTIxOTIgbWljZSdzLlwiLFxuICAgIHN1Y2Nlc3NOb3RlOiBcIklycmVndWxhciBwbHVyYWwgcG9zc2Vzc2l2ZTogMiBtaWNlIFx1MjE5MiB0aGUgbWljZSdzIHBvY2tldCB3YXRjaFwiLFxuICB9LFxuICB7XG4gICAgaWQ6IDEwLFxuICAgIG93bmVyU3ByaXRlOiAnb3duZXJfY2hpbGQnLFxuICAgIG93bmVyQ291bnQ6IDEsXG4gICAgb3duZXJDb3VudExhYmVsOiAnMSBDSElMRCcsXG4gICAgYmFzZUJlZm9yZVM6ICdjaGlsZCcsXG4gICAgY29ycmVjdFBvc2l0aW9uOiAnYmVmb3JlJyxcbiAgICBpbml0aWFsUG9zaXRpb246ICdhZnRlcicsXG4gICAgY2F0ZWdvcnk6ICdzaW5ndWxhcicsXG4gICAgYXJ0aWZhY3RTcHJpdGU6ICdpdGVtX3VtYnJlbGxhJyxcbiAgICBhcnRpZmFjdE5hbWU6ICd1bWJyZWxsYScsXG4gICAgYXJ0aWZhY3RQbGFxdWU6ICdVTUJSRUxMQScsXG4gICAgd3JvbmdIaW50OiBcIk9ubHkgMSBjaGlsZCBvd25zIHRoaXMgdW1icmVsbGEhIFNpbmd1bGFyIG5vdW5zIGFsd2F5cyB0YWtlICdzIHdpdGggdGhlIGFwb3N0cm9waGUgQkVGT1JFIHRoZSBzIFx1MjE5MiBjaGlsZCdzLlwiLFxuICAgIHN1Y2Nlc3NOb3RlOiBcIlNpbmd1bGFyIHBvc3Nlc3NpdmU6IDEgY2hpbGQgXHUyMTkyIHRoZSBjaGlsZCdzIHVtYnJlbGxhXCIsXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0UG9zc2Vzc2l2ZVdvcmQoYmFzZUJlZm9yZVM6IHN0cmluZywgcG9zOiAnYmVmb3JlJyB8ICdhZnRlcicpOiBzdHJpbmcge1xuICByZXR1cm4gcG9zID09PSAnYmVmb3JlJyA/IGAke2Jhc2VCZWZvcmVTfSdzYCA6IGAke2Jhc2VCZWZvcmVTfXMnYDtcbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IFRSQUNLUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL211c2V1bV9iZ20ubXAzJyxcbiAgc2xpZGU6ICdhc3NldHMvYXVkaW8vc2Z4X3NsaWRlLndhdicsXG4gIGVycm9yOiAnYXNzZXRzL2F1ZGlvL3NmeF9lcnJvci53YXYnLFxuICBjb3JyZWN0OiAnYXNzZXRzL2F1ZGlvL3NmeF9jb3JyZWN0LndhdicsXG4gIGJ1dHRvbjogJ2Fzc2V0cy9hdWRpby9zZnhfYnV0dG9uLndhdicsXG4gIGNvbXBsZXRlOiAnYXNzZXRzL2F1ZGlvL3NmeF9jb21wbGV0ZS53YXYnLFxufTtcblxuY2xhc3MgVmF1bHRBdWRpbyB7XG4gIHByaXZhdGUgbWFuYWdlcjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxvYWRpbmdQcm9taXNlOiBQcm9taXNlPHZvaWQ+IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAncG9zc2Vzc2l2ZV9hcG9zdHJvcGhlX3ZhdWx0X211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgdW5sb2NrQW5kU3RhcnQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHtcbiAgICAgIGlmICghdGhpcy5sb2FkaW5nUHJvbWlzZSkge1xuICAgICAgICB0aGlzLmxvYWRpbmdQcm9taXNlID0gdGhpcy5tYW5hZ2VyLmxvYWQoVFJBQ0tTKS50aGVuKCgpID0+IHtcbiAgICAgICAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgYXdhaXQgdGhpcy5sb2FkaW5nUHJvbWlzZTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubG9hZGluZ1Byb21pc2UpIHtcbiAgICAgIHRoaXMubG9hZGluZ1Byb21pc2UgPSB0aGlzLm1hbmFnZXIubG9hZChUUkFDS1MpLnRoZW4oKCkgPT4ge1xuICAgICAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVNsaWRlKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnc2xpZGUnLCB7IHZvbHVtZTogMC44NSwgaml0dGVyOiAwLjA0IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlFcnJvcigpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ2Vycm9yJywgeyB2b2x1bWU6IDAuODUgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNvcnJlY3QoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdjb3JyZWN0JywgeyB2b2x1bWU6IDAuOTIgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUJ1dHRvbigpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ2J1dHRvbicsIHsgdm9sdW1lOiAwLjc1LCBqaXR0ZXI6IDAuMDMgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNvbXBsZXRlKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnY29tcGxldGUnLCB7IHZvbHVtZTogMC45IH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIW11dGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQgJiYgdGhpcy5sb2FkZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCBmYWRlTXM6IDQwMCB9KTtcbiAgICB9XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IHZhdWx0QXVkaW8gPSBuZXcgVmF1bHRBdWRpbygpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFJPVU5EUywgU1BSSVRFX0JPVU5EUywgZm9ybWF0UG9zc2Vzc2l2ZVdvcmQgfSBmcm9tICcuLi9kYXRhL3JvdW5kcyc7XG5pbXBvcnQgeyBBcG9zdHJvcGhlUG9zaXRpb24sIEdhbWVTY3JlZW4sIFJvdW5kRGF0YSwgVmF1bHRHYW1lU3RhdGUgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyB2YXVsdEF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuXG5pbnRlcmZhY2UgRHVzdE1vdGUge1xuICBnZng6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIGJhc2VYOiBudW1iZXI7XG4gIGJhc2VZOiBudW1iZXI7XG4gIHNwZWVkWTogbnVtYmVyO1xuICBkcmlmdEFtcDogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgTGF5b3V0TWV0cmljcyB7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xuICBjb21wYWN0OiBib29sZWFuO1xuICBwb3J0cmFpdDogYm9vbGVhbjtcbiAgaGVhZGVySDogbnVtYmVyO1xuICBzdGFnZVRvcDogbnVtYmVyO1xuICBzdGFnZUg6IG51bWJlcjtcbiAgZGVja1RvcDogbnVtYmVyO1xuICBkZWNrSDogbnVtYmVyO1xuICBwZWRlc3RhbFJlY3Q6IFBoYXNlci5HZW9tLlJlY3RhbmdsZTtcbiAgdml0cmluZVJlY3Q6IFBoYXNlci5HZW9tLlJlY3RhbmdsZTtcbiAgbG9ja0NlbnRlclg6IG51bWJlcjtcbiAgbG9ja0NlbnRlclk6IG51bWJlcjtcbiAgbG9ja1c6IG51bWJlcjtcbiAgbG9ja0g6IG51bWJlcjtcbiAgdHJhY2tZOiBudW1iZXI7XG4gIHNsb3RCZWZvcmVYOiBudW1iZXI7XG4gIHNsb3RBZnRlclg6IG51bWJlcjtcbn1cblxuY29uc3QgQ09MT1JTID0ge1xuICBtYWhvZ2FueURhcms6IDB4MjYxNjBkLFxuICBtYWhvZ2FueU1pZDogMHgzZTI0MTYsXG4gIG1haG9nYW55TGlnaHQ6IDB4NWMzNjIxLFxuICBicmFzc0Rhcms6IDB4OGE2MTI0LFxuICBicmFzc01pZDogMHhjOTlhNDUsXG4gIGJyYXNzQnJpZ2h0OiAweGYxY2Y3YSxcbiAgcGFyY2htZW50OiAweGY3ZWJkMixcbiAgcGFyY2htZW50RGFyazogMHhlNmQzYWQsXG4gIGVtZXJhbGREZWVwOiAweDE2M2IyYyxcbiAgZW1lcmFsZE1pZDogMHgyNDZiNGMsXG4gIGVtZXJhbGRCcmlnaHQ6IDB4NDNiNTdkLFxuICBidXJndW5keURlZXA6IDB4NDUxNzFkLFxuICBidXJndW5keU1pZDogMHg2ZTIzMmQsXG4gIGFtYmVyV2FybjogMHhkOThhMmIsXG4gIGlua0Rhcms6ICcjMjMxNTBjJyxcbiAgY3JlYW1UZXh0OiAnI2Y3ZWJkMicsXG4gIGdvbGRUZXh0OiAnI2YyY2Y3YScsXG59O1xuXG5leHBvcnQgY2xhc3MgVmF1bHRTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIC8vIEdhbWUgc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHJvdW5kSW5kZXggPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBmaXJzdFRyeUNvdW50ID0gMDtcbiAgcHJpdmF0ZSBhdHRlbXB0c09uUm91bmQgPSAwO1xuICBwcml2YXRlIHJvdW5kU29sdmVkID0gZmFsc2U7XG4gIHByaXZhdGUgY3VycmVudFBvc2l0aW9uOiBBcG9zdHJvcGhlUG9zaXRpb24gPSAnYWZ0ZXInO1xuICBwcml2YXRlIGlzRHJhZ2dpbmdTaHV0dGxlID0gZmFsc2U7XG4gIHByaXZhdGUgZ3VpZGVPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgYWR2YW5jaW5nVGltZXI6IFBoYXNlci5UaW1lLlRpbWVyRXZlbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBpc1RvdWNoRGV2aWNlID0gZmFsc2U7XG5cbiAgLy8gR2FtZXBhZCBlZGdlIGRldGVjdGlvblxuICBwcml2YXRlIGdwUHJldkxlZnQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBncFByZXZSaWdodCA9IGZhbHNlO1xuICBwcml2YXRlIGdwUHJldkNvbmZpcm0gPSBmYWxzZTtcblxuICAvLyBMYXlvdXRcbiAgcHJpdmF0ZSBtZXRyaWNzITogTGF5b3V0TWV0cmljcztcbiAgcHJpdmF0ZSBhbmltVGltZSA9IDA7XG5cbiAgLy8gQmFja2dyb3VuZCAmIGFtYmllbnRcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJnVmlnbmV0dGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZHVzdE1vdGVzOiBEdXN0TW90ZVtdID0gW107XG5cbiAgLy8gUGVyc2lzdGVudCBIVURcbiAgcHJpdmF0ZSBoZWFkZXJDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGhlYWRlckJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGhlYWRlclRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHByb2dyZXNzTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBwcm9ncmVzc1BpcHNHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc2NvcmVCYWRnZUJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNjb3JlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG11dGVCdG5Db250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG11dGVCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBtdXRlQnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGd1aWRlQnRuQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBndWlkZUJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGd1aWRlQnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIEV4aGliaXQgU3RhZ2UgKE93bmVycyArIEFydGlmYWN0IFZpdHJpbmUpXG4gIHByaXZhdGUgc3RhZ2VDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHN0YWdlR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgb3duZXJTcHJpdGVzOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuICBwcml2YXRlIG93bmVyQmFzZVlzOiBudW1iZXJbXSA9IFtdO1xuICBwcml2YXRlIG93bmVyQ291bnRQbGF0ZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBvd25lclBpcHNHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY29ubmVjdG9yVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGFydGlmYWN0U3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGFydGlmYWN0QmFzZVkgPSAwO1xuICBwcml2YXRlIGFydGlmYWN0UGxhcXVlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN0YW1wQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzdGFtcEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHN0YW1wVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN0YW1wU3ViVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIEludGVyYWN0aXZlIEJyYXNzIExvY2sgRGVja1xuICBwcml2YXRlIGRlY2tDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGxvY2tQbGFxdWVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnVsY3J1bUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmdWxjcnVtQW5nbGUgPSAwO1xuICBwcml2YXRlIHRhcmdldEZ1bGNydW1BbmdsZSA9IDA7XG4gIHByaXZhdGUgcGhyYXNlUHJlZml4VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHBocmFzZVN0ZW1UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcGhyYXNlU1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBwaHJhc2VTdWZmaXhUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaW5saW5lQXBvc3Ryb3BoZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0cmFja0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzbG90QmVmb3JlWm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBwcml2YXRlIHNsb3RBZnRlclpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbiAgcHJpdmF0ZSBzbG90QmVmb3JlTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzbG90QWZ0ZXJMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxlZnRBcnJvd0J0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbGVmdEFycm93QmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbGVmdEFycm93VHh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcmlnaHRBcnJvd0J0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgcmlnaHRBcnJvd0JnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHJpZ2h0QXJyb3dUeHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzaHV0dGxlQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzaHV0dGxlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNodXR0bGVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2h1dHRsZVggPSAwO1xuICBwcml2YXRlIHVubG9ja0J0bkNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdW5sb2NrQnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdW5sb2NrQnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGZlZWRiYWNrQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZmVlZGJhY2tUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZmVlZGJhY2tUb25lOiAnbmV1dHJhbCcgfCAnZXJyb3InIHwgJ3N1Y2Nlc3MnID0gJ25ldXRyYWwnO1xuICBwcml2YXRlIGZlZWRiYWNrTWVzc2FnZSA9ICcnO1xuXG4gIC8vIE92ZXJsYXlzOiBUaXRsZSwgR3JhbW1hciBHdWlkZSwgQ29tcGxldGlvblxuICBwcml2YXRlIHRpdGxlT3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZ3VpZGVPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBjb21wbGV0ZU92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuXG4gIC8vIFNwYXJrbGVzXG4gIHByaXZhdGUgc3BhcmtsZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzcGFya2xlczogQXJyYXk8e1xuICAgIHg6IG51bWJlcjtcbiAgICB5OiBudW1iZXI7XG4gICAgdng6IG51bWJlcjtcbiAgICB2eTogbnVtYmVyO1xuICAgIGxpZmU6IG51bWJlcjtcbiAgICBtYXhMaWZlOiBudW1iZXI7XG4gICAgc2l6ZTogbnVtYmVyO1xuICAgIGNvbG9yOiBudW1iZXI7XG4gIH0+ID0gW107XG5cbiAgLy8gS2V5Ym9hcmRcbiAgcHJpdmF0ZSBvbktleURvd25Cb3VuZD86IChldjogS2V5Ym9hcmRFdmVudCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBvblJlc2l6ZUJvdW5kPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1ZhdWx0U2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMucm91bmRJbmRleCA9IDA7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5maXJzdFRyeUNvdW50ID0gMDtcbiAgICB0aGlzLmF0dGVtcHRzT25Sb3VuZCA9IDA7XG4gICAgdGhpcy5yb3VuZFNvbHZlZCA9IGZhbHNlO1xuICAgIHRoaXMuY3VycmVudFBvc2l0aW9uID0gUk9VTkRTWzBdLmluaXRpYWxQb3NpdGlvbjtcbiAgICB0aGlzLmlzRHJhZ2dpbmdTaHV0dGxlID0gZmFsc2U7XG4gICAgdGhpcy5ndWlkZU9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLmFkdmFuY2luZ1RpbWVyID0gbnVsbDtcbiAgICB0aGlzLmFuaW1UaW1lID0gMDtcbiAgICB0aGlzLmZ1bGNydW1BbmdsZSA9IDA7XG4gICAgdGhpcy50YXJnZXRGdWxjcnVtQW5nbGUgPSAwO1xuICAgIHRoaXMuZmVlZGJhY2tUb25lID0gJ25ldXRyYWwnO1xuICAgIHRoaXMuZmVlZGJhY2tNZXNzYWdlID0gJyc7XG4gICAgdGhpcy5zcGFya2xlcyA9IFtdO1xuICAgIHRoaXMub3duZXJTcHJpdGVzID0gW107XG4gICAgdGhpcy5vd25lckJhc2VZcyA9IFtdO1xuICAgIHRoaXMuZHVzdE1vdGVzID0gW107XG4gICAgdGhpcy5pc1RvdWNoRGV2aWNlID1cbiAgICAgIHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmXG4gICAgICAod2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzIHx8ICdvbnRvdWNoc3RhcnQnIGluIHdpbmRvdyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuY29tcHV0ZU1ldHJpY3MoKTtcbiAgICB0aGlzLmJ1aWxkQmFja2dyb3VuZCgpO1xuICAgIHRoaXMuYnVpbGRIZWFkZXIoKTtcbiAgICB0aGlzLmJ1aWxkRXhoaWJpdFN0YWdlKCk7XG4gICAgdGhpcy5idWlsZExvY2tEZWNrKCk7XG4gICAgdGhpcy5zcGFya2xlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0NSk7XG4gICAgdGhpcy5idWlsZEd1aWRlT3ZlcmxheSgpO1xuICAgIHRoaXMuYnVpbGRUaXRsZU92ZXJsYXkoKTtcbiAgICB0aGlzLmJ1aWxkQ29tcGxldGVPdmVybGF5KCk7XG5cbiAgICB0aGlzLmxvYWRSb3VuZCgwLCBmYWxzZSk7XG4gICAgdGhpcy5sYXlvdXRBbGwoKTtcbiAgICB0aGlzLnN5bmNWaXNpYmlsaXR5KCk7XG4gICAgdGhpcy5iaW5kSW5wdXRzKCk7XG5cbiAgICB0aGlzLm9uUmVzaXplQm91bmQgPSAoKSA9PiB0aGlzLmhhbmRsZVJlc2l6ZSgpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKFBoYXNlci5TY2VuZXMuRXZlbnRzLlNIVVRET1dOLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5vblJlc2l6ZUJvdW5kKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMub25LZXlEb3duQm91bmQpIHtcbiAgICAgICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB0aGlzLm9uS2V5RG93bkJvdW5kKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmFkdmFuY2luZ1RpbWVyKSB7XG4gICAgICAgIHRoaXMuYWR2YW5jaW5nVGltZXIucmVtb3ZlKGZhbHNlKTtcbiAgICAgICAgdGhpcy5hZHZhbmNpbmdUaW1lciA9IG51bGw7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgZ2V0UHVibGljU3RhdGUoKTogVmF1bHRHYW1lU3RhdGUge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogMyxcbiAgICAgIHJvdW5kSW5kZXg6IHRoaXMucm91bmRJbmRleCxcbiAgICAgIHRvdGFsUm91bmRzOiBST1VORFMubGVuZ3RoLFxuICAgICAgY3VycmVudFBvc2l0aW9uOiB0aGlzLmN1cnJlbnRQb3NpdGlvbixcbiAgICAgIGZpcnN0VHJ5Q291bnQ6IHRoaXMuZmlyc3RUcnlDb3VudCxcbiAgICAgIGF0dGVtcHRzT25Sb3VuZDogdGhpcy5hdHRlbXB0c09uUm91bmQsXG4gICAgICByb3VuZFNvbHZlZDogdGhpcy5yb3VuZFNvbHZlZCxcbiAgICAgIG11dGVkOiB2YXVsdEF1ZGlvLmlzTXV0ZWQoKSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBNYXRoLnJvdW5kKHRoaXMuc2h1dHRsZVgpLFxuICAgICAgICB5OiBNYXRoLnJvdW5kKHRoaXMubWV0cmljcyA/IHRoaXMubWV0cmljcy50cmFja1kgOiAwKSxcbiAgICAgICAgcG9zaXRpb246IHRoaXMuY3VycmVudFBvc2l0aW9uLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGhhbmRsZVJlc2l6ZSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2NlbmUgfHwgIXRoaXMuc2NlbmUuaXNBY3RpdmUoKSkgcmV0dXJuO1xuICAgIHRoaXMuY29tcHV0ZU1ldHJpY3MoKTtcbiAgICB0aGlzLmxheW91dEFsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlTWV0cmljcygpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gTWF0aC5tYXgoMzIwLCB0aGlzLnNjYWxlLndpZHRoIHx8IHdpbmRvdy5pbm5lcldpZHRoIHx8IDEyODApO1xuICAgIGNvbnN0IGggPSBNYXRoLm1heCgzMjAsIHRoaXMuc2NhbGUuaGVpZ2h0IHx8IHdpbmRvdy5pbm5lckhlaWdodCB8fCA3MjApO1xuICAgIGNvbnN0IHBvcnRyYWl0ID0gdyA8IGg7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA1MDA7XG5cbiAgICBjb25zdCBoZWFkZXJIID0gY29tcGFjdCA/IDQ4IDogNjQ7XG4gICAgY29uc3QgcGFkWCA9IE1hdGgubWF4KDE0LCBNYXRoLm1pbigzNiwgdyAqIDAuMDMpKTtcbiAgICBjb25zdCB1c2FibGVXID0gdyAtIHBhZFggKiAyO1xuXG4gICAgY29uc3Qgc3RhZ2VUb3AgPSBoZWFkZXJIICsgKGNvbXBhY3QgPyA2IDogMTQpO1xuICAgIGNvbnN0IGRlY2tIID0gY29tcGFjdCA/IE1hdGgubWF4KDE0OCwgaCAqIDAuNDEpIDogcG9ydHJhaXQgPyBNYXRoLm1pbigyODAsIGggKiAwLjM0KSA6IE1hdGgubWluKDIzOCwgTWF0aC5tYXgoMTk4LCBoICogMC4zNCkpO1xuICAgIGNvbnN0IGRlY2tUb3AgPSBoIC0gZGVja0ggLSAoY29tcGFjdCA/IDYgOiAxNCk7XG4gICAgY29uc3Qgc3RhZ2VIID0gTWF0aC5tYXgoMTIwLCBkZWNrVG9wIC0gc3RhZ2VUb3AgLSAoY29tcGFjdCA/IDYgOiAxNCkpO1xuXG4gICAgY29uc3QgZ2FwWCA9IGNvbXBhY3QgPyAxNiA6IHBvcnRyYWl0ID8gMTIgOiAyODtcbiAgICBjb25zdCBsZWZ0VyA9IE1hdGgubWluKHVzYWJsZVcgKiAwLjU2LCBNYXRoLm1heCgxODAsIHVzYWJsZVcgKiAwLjU2IC0gZ2FwWCAqIDAuNSkpO1xuICAgIGNvbnN0IHJpZ2h0VyA9IE1hdGgubWluKHVzYWJsZVcgKiAwLjQwLCBNYXRoLm1heCgxMzAsIHVzYWJsZVcgLSBsZWZ0VyAtIGdhcFgpKTtcbiAgICBjb25zdCB0b3RhbFN0YWdlVyA9IGxlZnRXICsgZ2FwWCArIHJpZ2h0VztcbiAgICBjb25zdCBzdGFydFggPSAodyAtIHRvdGFsU3RhZ2VXKSAvIDI7XG5cbiAgICBjb25zdCBwZWRlc3RhbFJlY3QgPSBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKHN0YXJ0WCwgc3RhZ2VUb3AsIGxlZnRXLCBzdGFnZUgpO1xuICAgIGNvbnN0IHZpdHJpbmVSZWN0ID0gbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZShzdGFydFggKyBsZWZ0VyArIGdhcFgsIHN0YWdlVG9wLCByaWdodFcsIHN0YWdlSCk7XG5cbiAgICBjb25zdCBsb2NrVyA9IE1hdGgubWluKDkyMCwgdXNhYmxlVyk7XG4gICAgY29uc3QgbG9ja0ggPSBkZWNrSDtcbiAgICBjb25zdCBsb2NrQ2VudGVyWCA9IHcgLyAyO1xuICAgIGNvbnN0IGxvY2tDZW50ZXJZID0gZGVja1RvcCArIGxvY2tIIC8gMjtcbiAgICBjb25zdCB0cmFja1kgPSBkZWNrVG9wICsgKGNvbXBhY3QgPyAzOCA6IDQ0KTtcbiAgICBjb25zdCBzbG90SGFsZlNwYW4gPSBjb21wYWN0ID8gNTIgOiA2ODtcblxuICAgIHRoaXMubWV0cmljcyA9IHtcbiAgICAgIHcsXG4gICAgICBoLFxuICAgICAgY29tcGFjdCxcbiAgICAgIHBvcnRyYWl0LFxuICAgICAgaGVhZGVySCxcbiAgICAgIHN0YWdlVG9wLFxuICAgICAgc3RhZ2VILFxuICAgICAgZGVja1RvcCxcbiAgICAgIGRlY2tILFxuICAgICAgcGVkZXN0YWxSZWN0LFxuICAgICAgdml0cmluZVJlY3QsXG4gICAgICBsb2NrQ2VudGVyWCxcbiAgICAgIGxvY2tDZW50ZXJZLFxuICAgICAgbG9ja1csXG4gICAgICBsb2NrSCxcbiAgICAgIHRyYWNrWSxcbiAgICAgIHNsb3RCZWZvcmVYOiBsb2NrQ2VudGVyWCAtIHNsb3RIYWxmU3BhbixcbiAgICAgIHNsb3RBZnRlclg6IGxvY2tDZW50ZXJYICsgc2xvdEhhbGZTcGFuLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQmFja2dyb3VuZCgpOiB2b2lkIHtcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYmdfdmF1bHQnKS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLmJnVmlnbmV0dGUgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEpO1xuXG4gICAgLy8gV2FybSBmbG9hdGluZyBtdXNldW0gZHVzdCBtb3Rlc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjI7IGkrKykge1xuICAgICAgY29uc3QgeCA9IFBoYXNlci5NYXRoLkJldHdlZW4oNDAsIE1hdGgubWF4KDIwMCwgdGhpcy5tZXRyaWNzLncgLSA0MCkpO1xuICAgICAgY29uc3QgeSA9IFBoYXNlci5NYXRoLkJldHdlZW4oNDAsIE1hdGgubWF4KDIwMCwgdGhpcy5tZXRyaWNzLmggLSA0MCkpO1xuICAgICAgY29uc3QgcmFkaXVzID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDEuNCwgMy4yKTtcbiAgICAgIGNvbnN0IGdmeCA9IHRoaXMuYWRkLmNpcmNsZSh4LCB5LCByYWRpdXMsIDB4ZjdkZmEwLCBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC4xOCwgMC40NSkpLnNldERlcHRoKDIpO1xuICAgICAgdGhpcy5kdXN0TW90ZXMucHVzaCh7XG4gICAgICAgIGdmeCxcbiAgICAgICAgYmFzZVg6IHgsXG4gICAgICAgIGJhc2VZOiB5LFxuICAgICAgICBzcGVlZFk6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2Vlbig1LCAxNCksXG4gICAgICAgIGRyaWZ0QW1wOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oOCwgMjIpLFxuICAgICAgICBwaGFzZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAsIE1hdGguUEkgKiAyKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRIZWFkZXIoKTogdm9pZCB7XG4gICAgdGhpcy5oZWFkZXJDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjApO1xuICAgIHRoaXMuaGVhZGVyQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuaGVhZGVyVGl0bGVUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnUE9TU0VTU0lWRSBBUE9TVFJPUEhFIFZBVUxUJywge1xuICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE5cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogQ09MT1JTLmdvbGRUZXh0LFxuICAgICAgc3Ryb2tlOiAnIzFhMGUwNycsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgfSkuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLnByb2dyZXNzTGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdBcnRpZmFjdCAxIC8gMTAnLCB7XG4gICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiBDT0xPUlMuY3JlYW1UZXh0LFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLnByb2dyZXNzUGlwc0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5zY29yZUJhZGdlQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuc2NvcmVUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnU0NPUkU6IDAnLCB7XG4gICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiBDT0xPUlMuZ29sZFRleHQsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIC8vIEd1aWRlICg/KSBidXR0b25cbiAgICB0aGlzLmd1aWRlQnRuQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMuZ3VpZGVCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5ndWlkZUJ0blRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICc/Jywge1xuICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogQ09MT1JTLmNyZWFtVGV4dCxcbiAgICB9KS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmd1aWRlQnRuQ29udGFpbmVyLmFkZChbdGhpcy5ndWlkZUJ0bkJnLCB0aGlzLmd1aWRlQnRuVGV4dF0pO1xuICAgIHRoaXMuZ3VpZGVCdG5Db250YWluZXIuc2V0U2l6ZSg0NCwgNDQpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLmd1aWRlQnRuQ29udGFpbmVyLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHZhdWx0QXVkaW8ucGxheUJ1dHRvbigpO1xuICAgICAgdGhpcy50b2dnbGVHdWlkZSgpO1xuICAgIH0pO1xuXG4gICAgLy8gTXV0ZSBidXR0b25cbiAgICB0aGlzLm11dGVCdG5Db250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5tdXRlQnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMubXV0ZUJ0blRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsIHZhdWx0QXVkaW8uaXNNdXRlZCgpID8gJ09GRicgOiAnU0ZYJywge1xuICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogQ09MT1JTLmNyZWFtVGV4dCxcbiAgICB9KS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLm11dGVCdG5Db250YWluZXIuYWRkKFt0aGlzLm11dGVCdG5CZywgdGhpcy5tdXRlQnRuVGV4dF0pO1xuICAgIHRoaXMubXV0ZUJ0bkNvbnRhaW5lci5zZXRTaXplKDQ4LCA0NCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMubXV0ZUJ0bkNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHZhdWx0QXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5tdXRlQnRuVGV4dC5zZXRUZXh0KG11dGVkID8gJ09GRicgOiAnU0ZYJyk7XG4gICAgICB0aGlzLmRyYXdIZWFkZXJCdXR0b25zKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmhlYWRlckNvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5oZWFkZXJCZyxcbiAgICAgIHRoaXMuaGVhZGVyVGl0bGVUZXh0LFxuICAgICAgdGhpcy5wcm9ncmVzc0xhYmVsLFxuICAgICAgdGhpcy5wcm9ncmVzc1BpcHNHZngsXG4gICAgICB0aGlzLnNjb3JlQmFkZ2VCZyxcbiAgICAgIHRoaXMuc2NvcmVUZXh0LFxuICAgICAgdGhpcy5ndWlkZUJ0bkNvbnRhaW5lcixcbiAgICAgIHRoaXMubXV0ZUJ0bkNvbnRhaW5lcixcbiAgICBdKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRFeGhpYml0U3RhZ2UoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFnZUNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxMCk7XG4gICAgdGhpcy5zdGFnZUdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLm93bmVyUGlwc0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICB0aGlzLm93bmVyQ291bnRQbGF0ZVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcxIENBVCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6IENPTE9SUy5pbmtEYXJrLFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5jb25uZWN0b3JUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnXHUyMTkyJywge1xuICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICBmb250U2l6ZTogJzI4cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogQ09MT1JTLmdvbGRUZXh0LFxuICAgICAgc3Ryb2tlOiAnIzFmMTIwOScsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmFydGlmYWN0U3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2l0ZW1fdW1icmVsbGEnKTtcblxuICAgIHRoaXMuYXJ0aWZhY3RQbGFxdWVUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnVU1CUkVMTEEnLCB7XG4gICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTdweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiBDT0xPUlMuaW5rRGFyayxcbiAgICB9KS5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIEdyZWVuIFwiQ0FUQUxPR0VEXCIgbXVzZXVtIHdheC9pbmsgc3RhbXBcbiAgICB0aGlzLnN0YW1wQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDI1KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnN0YW1wR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuc3RhbXBUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAtNSwgJ0NBVEFMT0dFRCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcyNHB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZThmZmVmJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnN0YW1wU3ViVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMTYsICdWRVJJRklFRCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjYjdmNWNlJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnN0YW1wQ29udGFpbmVyLmFkZChbdGhpcy5zdGFtcEdyYXBoaWNzLCB0aGlzLnN0YW1wVGV4dCwgdGhpcy5zdGFtcFN1YlRleHRdKTtcbiAgICB0aGlzLmRyYXdTdGFtcFZpc3VhbCgpO1xuXG4gICAgdGhpcy5zdGFnZUNvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5zdGFnZUdyYXBoaWNzLFxuICAgICAgdGhpcy5vd25lclBpcHNHZngsXG4gICAgICB0aGlzLm93bmVyQ291bnRQbGF0ZVRleHQsXG4gICAgICB0aGlzLmNvbm5lY3RvclRleHQsXG4gICAgICB0aGlzLmFydGlmYWN0U3ByaXRlLFxuICAgICAgdGhpcy5hcnRpZmFjdFBsYXF1ZVRleHQsXG4gICAgXSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTdGFtcFZpc3VhbCgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5zdGFtcEdyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCB3ID0gMTc2O1xuICAgIGNvbnN0IGggPSA2MjtcbiAgICBnLmZpbGxTdHlsZSgweDE2NTkzOCwgMC45NCk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDgpO1xuICAgIGcubGluZVN0eWxlKDQsIDB4N2VmMGFlLCAxKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiArIDMsIC1oIC8gMiArIDMsIHcgLSA2LCBoIC0gNiwgNik7XG4gICAgZy5saW5lU3R5bGUoMS41LCAweGQ0ZmZlNiwgMC44NSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIgKyA4LCAtaCAvIDIgKyA4LCB3IC0gMTYsIGggLSAxNiwgNCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkTG9ja0RlY2soKTogdm9pZCB7XG4gICAgdGhpcy5kZWNrQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDE4KTtcbiAgICB0aGlzLmxvY2tQbGFxdWVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZnVsY3J1bUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy50cmFja0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICBjb25zdCBwaHJhc2VTdHlsZTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICBmb250U2l6ZTogJzM0cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogQ09MT1JTLmNyZWFtVGV4dCxcbiAgICAgIHN0cm9rZTogJyMxYTBlMDcnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgIH07XG5cbiAgICB0aGlzLnBocmFzZVByZWZpeFRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICd0aGUnLCBwaHJhc2VTdHlsZSkuc2V0T3JpZ2luKDEsIDAuNSk7XG4gICAgdGhpcy5waHJhc2VTdGVtVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ2NhdCcsIHsgLi4ucGhyYXNlU3R5bGUsIGNvbG9yOiAnI2ZmZjZkZScgfSkuc2V0T3JpZ2luKDEsIDAuNSk7XG4gICAgdGhpcy5waHJhc2VTVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ3MnLCB7IC4uLnBocmFzZVN0eWxlLCBjb2xvcjogQ09MT1JTLmdvbGRUZXh0IH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5waHJhc2VTdWZmaXhUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAndW1icmVsbGEnLCBwaHJhc2VTdHlsZSkuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgdGhpcy5pbmxpbmVBcG9zdHJvcGhlVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgXCInXCIsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICc0MnB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6ICcjZmZlMDc0JyxcbiAgICAgIHN0cm9rZTogJyMzYTIwMDcnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNTUpO1xuXG4gICAgdGhpcy5zbG90QmVmb3JlTGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdCRUZPUkUgcycsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6IENPTE9SUy5nb2xkVGV4dCxcbiAgICB9KS5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuc2xvdEFmdGVyTGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdBRlRFUiBzJywge1xuICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogQ09MT1JTLmdvbGRUZXh0LFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gQ2xpY2thYmxlIHNsb3QgaGl0IHpvbmVzXG4gICAgdGhpcy5zbG90QmVmb3JlWm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgMTEwLCA1Nikuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMuc2xvdEJlZm9yZVpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5yb3VuZFNvbHZlZCkgcmV0dXJuO1xuICAgICAgdGhpcy5zZXRBcG9zdHJvcGhlUG9zaXRpb24oJ2JlZm9yZScsIHRydWUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zbG90QWZ0ZXJab25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCAxMTAsIDU2KS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5zbG90QWZ0ZXJab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucm91bmRTb2x2ZWQpIHJldHVybjtcbiAgICAgIHRoaXMuc2V0QXBvc3Ryb3BoZVBvc2l0aW9uKCdhZnRlcicsIHRydWUpO1xuICAgIH0pO1xuXG4gICAgLy8gTGVmdCAvIFJpZ2h0IGJyYXNzIGFycm93IGJ1dHRvbnNcbiAgICB0aGlzLmxlZnRBcnJvd0J0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmxlZnRBcnJvd0JnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmxlZnRBcnJvd1R4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1x1MjVDMCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6IENPTE9SUy5pbmtEYXJrLFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMubGVmdEFycm93QnRuLmFkZChbdGhpcy5sZWZ0QXJyb3dCZywgdGhpcy5sZWZ0QXJyb3dUeHRdKTtcbiAgICB0aGlzLmxlZnRBcnJvd0J0bi5zZXRTaXplKDQ4LCA0NCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMubGVmdEFycm93QnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucm91bmRTb2x2ZWQpIHJldHVybjtcbiAgICAgIHRoaXMuc2V0QXBvc3Ryb3BoZVBvc2l0aW9uKCdiZWZvcmUnLCB0cnVlKTtcbiAgICB9KTtcblxuICAgIHRoaXMucmlnaHRBcnJvd0J0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLnJpZ2h0QXJyb3dCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5yaWdodEFycm93VHh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnXHUyNUI2Jywge1xuICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogQ09MT1JTLmlua0RhcmssXG4gICAgfSkuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5yaWdodEFycm93QnRuLmFkZChbdGhpcy5yaWdodEFycm93QmcsIHRoaXMucmlnaHRBcnJvd1R4dF0pO1xuICAgIHRoaXMucmlnaHRBcnJvd0J0bi5zZXRTaXplKDQ4LCA0NCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMucmlnaHRBcnJvd0J0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnJvdW5kU29sdmVkKSByZXR1cm47XG4gICAgICB0aGlzLnNldEFwb3N0cm9waGVQb3NpdGlvbignYWZ0ZXInLCB0cnVlKTtcbiAgICB9KTtcblxuICAgIC8vIERyYWdnYWJsZSBicmFzcyBhcG9zdHJvcGhlIHNodXR0bGVcbiAgICB0aGlzLnNodXR0bGVDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5zaHV0dGxlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnNodXR0bGVUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAtMSwgXCInXCIsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICczMHB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6IENPTE9SUy5pbmtEYXJrLFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNDUpO1xuICAgIHRoaXMuc2h1dHRsZUNvbnRhaW5lci5hZGQoW3RoaXMuc2h1dHRsZUdmeCwgdGhpcy5zaHV0dGxlVGV4dF0pO1xuICAgIHRoaXMuc2h1dHRsZUNvbnRhaW5lci5zZXRTaXplKDUyLCA0Nikuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlLCBkcmFnZ2FibGU6IHRydWUgfSk7XG4gICAgdGhpcy5kcmF3U2h1dHRsZVZpc3VhbChmYWxzZSk7XG5cbiAgICB0aGlzLmlucHV0LnNldERyYWdnYWJsZSh0aGlzLnNodXR0bGVDb250YWluZXIpO1xuXG4gICAgdGhpcy5zaHV0dGxlQ29udGFpbmVyLm9uKCdkcmFnc3RhcnQnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnJvdW5kU29sdmVkKSByZXR1cm47XG4gICAgICB0aGlzLmlzRHJhZ2dpbmdTaHV0dGxlID0gdHJ1ZTtcbiAgICAgIHRoaXMuZHJhd1NodXR0bGVWaXN1YWwodHJ1ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNodXR0bGVDb250YWluZXIub24oJ2RyYWcnLCAoX3BvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBkcmFnWDogbnVtYmVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNEcmFnZ2luZ1NodXR0bGUgfHwgdGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnJvdW5kU29sdmVkKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5YID0gdGhpcy5tZXRyaWNzLnNsb3RCZWZvcmVYO1xuICAgICAgY29uc3QgbWF4WCA9IHRoaXMubWV0cmljcy5zbG90QWZ0ZXJYO1xuICAgICAgY29uc3QgY2xhbXBlZCA9IFBoYXNlci5NYXRoLkNsYW1wKGRyYWdYLCBtaW5YLCBtYXhYKTtcbiAgICAgIHRoaXMuc2h1dHRsZVggPSBjbGFtcGVkO1xuICAgICAgdGhpcy5zaHV0dGxlQ29udGFpbmVyLnggPSBjbGFtcGVkO1xuICAgICAgY29uc3QgbWlkID0gKG1pblggKyBtYXhYKSAvIDI7XG4gICAgICBjb25zdCBuZXh0UG9zOiBBcG9zdHJvcGhlUG9zaXRpb24gPSBjbGFtcGVkIDw9IG1pZCA/ICdiZWZvcmUnIDogJ2FmdGVyJztcbiAgICAgIGlmIChuZXh0UG9zICE9PSB0aGlzLmN1cnJlbnRQb3NpdGlvbikge1xuICAgICAgICB0aGlzLmN1cnJlbnRQb3NpdGlvbiA9IG5leHRQb3M7XG4gICAgICAgIHZhdWx0QXVkaW8ucGxheVNsaWRlKCk7XG4gICAgICAgIHRoaXMudXBkYXRlSW5saW5lQXBvc3Ryb3BoZUFuZEZ1bGNydW0oKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuc2h1dHRsZUNvbnRhaW5lci5vbignZHJhZ2VuZCcsICgpID0+IHtcbiAgICAgIGlmICghdGhpcy5pc0RyYWdnaW5nU2h1dHRsZSkgcmV0dXJuO1xuICAgICAgdGhpcy5pc0RyYWdnaW5nU2h1dHRsZSA9IGZhbHNlO1xuICAgICAgdGhpcy5kcmF3U2h1dHRsZVZpc3VhbChmYWxzZSk7XG4gICAgICB0aGlzLnNuYXBTaHV0dGxlVG9Qb3NpdGlvbih0aGlzLmN1cnJlbnRQb3NpdGlvbiwgdHJ1ZSk7XG4gICAgfSk7XG5cbiAgICAvLyBVbmxvY2sgJiBTdGFtcCBDVEEgYnV0dG9uXG4gICAgdGhpcy51bmxvY2tCdG5Db250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy51bmxvY2tCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy51bmxvY2tCdG5UZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnVU5MT0NLICYgU1RBTVAnLCB7XG4gICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2ZmZjhlOCcsXG4gICAgICBzdHJva2U6ICcjMGUyYjFkJyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogMixcbiAgICB9KS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnVubG9ja0J0bkNvbnRhaW5lci5hZGQoW3RoaXMudW5sb2NrQnRuQmcsIHRoaXMudW5sb2NrQnRuVGV4dF0pO1xuICAgIHRoaXMudW5sb2NrQnRuQ29udGFpbmVyLnNldFNpemUoMjIwLCA0OCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMudW5sb2NrQnRuQ29udGFpbmVyLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBpZiAodGhpcy5yb3VuZFNvbHZlZCkge1xuICAgICAgICB0aGlzLmFkdmFuY2VUb05leHRSb3VuZCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zdWJtaXRDdXJyZW50UGxhY2VtZW50KCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBGZWVkYmFjayAvIEhpbnQgcGFyY2htZW50IHN0cmlwXG4gICAgdGhpcy5mZWVkYmFja0JnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmZlZWRiYWNrVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6IENPTE9SUy5jcmVhbVRleHQsXG4gICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB3b3JkV3JhcDogeyB3aWR0aDogNzAwIH0sXG4gICAgfSkuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmRlY2tDb250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMubG9ja1BsYXF1ZUdmeCxcbiAgICAgIHRoaXMuZnVsY3J1bUdmeCxcbiAgICAgIHRoaXMudHJhY2tHZngsXG4gICAgICB0aGlzLnNsb3RCZWZvcmVMYWJlbCxcbiAgICAgIHRoaXMuc2xvdEFmdGVyTGFiZWwsXG4gICAgICB0aGlzLnNsb3RCZWZvcmVab25lLFxuICAgICAgdGhpcy5zbG90QWZ0ZXJab25lLFxuICAgICAgdGhpcy5sZWZ0QXJyb3dCdG4sXG4gICAgICB0aGlzLnJpZ2h0QXJyb3dCdG4sXG4gICAgICB0aGlzLnBocmFzZVByZWZpeFRleHQsXG4gICAgICB0aGlzLnBocmFzZVN0ZW1UZXh0LFxuICAgICAgdGhpcy5waHJhc2VTVGV4dCxcbiAgICAgIHRoaXMucGhyYXNlU3VmZml4VGV4dCxcbiAgICAgIHRoaXMuaW5saW5lQXBvc3Ryb3BoZVRleHQsXG4gICAgICB0aGlzLnNodXR0bGVDb250YWluZXIsXG4gICAgICB0aGlzLnVubG9ja0J0bkNvbnRhaW5lcixcbiAgICAgIHRoaXMuZmVlZGJhY2tCZyxcbiAgICAgIHRoaXMuZmVlZGJhY2tUZXh0LFxuICAgIF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U2h1dHRsZVZpc3VhbChhY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5zaHV0dGxlR2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCB3ID0gNDY7XG4gICAgY29uc3QgaCA9IDM4O1xuICAgIC8vIFNoYWRvd1xuICAgIGcuZmlsbFN0eWxlKDB4MTIwOTA0LCAwLjU1KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIgKyAyLCAtaCAvIDIgKyA0LCB3LCBoLCA5KTtcbiAgICAvLyBCcmFzcyBib2R5XG4gICAgZy5maWxsU3R5bGUoYWN0aXZlID8gMHhmZmUwOGEgOiBDT0xPUlMuYnJhc3NCcmlnaHQsIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCA5KTtcbiAgICBnLmxpbmVTdHlsZSgyLjUsIGFjdGl2ZSA/IDB4ZmZmOGQ2IDogQ09MT1JTLmJyYXNzRGFyaywgMSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgOSk7XG4gICAgLy8gSW5uZXIgYmV2ZWwgaGlnaGxpZ2h0XG4gICAgZy5saW5lU3R5bGUoMS4yLCAweGZmZjRjYywgMC43KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiArIDMsIC1oIC8gMiArIDMsIHcgLSA2LCBoIC0gNiwgNik7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVGl0bGVPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDUwKTtcblxuICAgIGNvbnN0IGJhY2tkcm9wID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDAsIDEyODAsIDcyMCwgMHgxNjBjMDYsIDAuNjIpLnNldE9yaWdpbigwLjUpLnNldEludGVyYWN0aXZlKCk7XG4gICAgY29uc3QgY2FyZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgY3Jlc3RUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnTkFUVVJBTC1ISVNUT1JZIExPU1QgJiBGT1VORCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6IENPTE9SUy5nb2xkVGV4dCxcbiAgICAgIGxldHRlclNwYWNpbmc6IDIsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCB0aXRsZVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdQb3NzZXNzaXZlIEFwb3N0cm9waGUgVmF1bHQnLCB7XG4gICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnNDJweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2ZmZjZkZScsXG4gICAgICBzdHJva2U6ICcjMjExMTA4JyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHN1YnRpdGxlVGV4dCA9IHRoaXMuYWRkLnRleHQoXG4gICAgICAwLFxuICAgICAgMCxcbiAgICAgICdDb3VudCB0aGUgaWxsdXN0cmF0ZWQgb3duZXJzLCB0aGVuIHNsaWRlIHRoZSBicmFzcyBhcG9zdHJvcGhlXFxuYmVmb3JlIG9yIGFmdGVyIHRoZSBcInNcIiB0byBzdGFtcCBlYWNoIGRpc3BsYXkgcGxhcXVlIScsXG4gICAgICB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE3cHgnLFxuICAgICAgICBjb2xvcjogQ09MT1JTLmNyZWFtVGV4dCxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICBsaW5lU3BhY2luZzogNCxcbiAgICAgIH1cbiAgICApLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgcnVsZXNUZXh0ID0gdGhpcy5hZGQudGV4dChcbiAgICAgIDAsXG4gICAgICAwLFxuICAgICAgXCIxIE93bmVyOiBjYXQncyAgIFx1MjAyMiAgIFBsdXJhbCAtczogY2F0cycgICBcdTIwMjIgICBJcnJlZ3VsYXI6IGNoaWxkcmVuJ3NcIixcbiAgICAgIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmNWQ4ODgnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9XG4gICAgKS5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIFN0YXJ0IENUQSBidXR0b25cbiAgICBjb25zdCBzdGFydEJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICBjb25zdCBzdGFydEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBzdGFydFR4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0VOVEVSIFZBVUxUJywge1xuICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyMxZTExMDcnLFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuICAgIHN0YXJ0QnRuLmFkZChbc3RhcnRCZywgc3RhcnRUeHRdKTtcbiAgICBzdGFydEJ0bi5zZXRTaXplKDI0MCwgNTYpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBzdGFydEJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnN0YXJ0UGxheUZyb21UaXRsZSgpO1xuICAgIH0pO1xuXG4gICAgLy8gQWxzbyBhbGxvdyB0YXBwaW5nIGFueXdoZXJlIG9uIHRoZSBiYWNrZHJvcCB0byBzdGFydCBvbiB0b3VjaC9jbGlja1xuICAgIGJhY2tkcm9wLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnRQbGF5RnJvbVRpdGxlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGQoW2JhY2tkcm9wLCBjYXJkR2Z4LCBjcmVzdFRleHQsIHRpdGxlVGV4dCwgc3VidGl0bGVUZXh0LCBydWxlc1RleHQsIHN0YXJ0QnRuXSk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuc2V0RGF0YSgncGFydHMnLCB7XG4gICAgICBiYWNrZHJvcCxcbiAgICAgIGNhcmRHZngsXG4gICAgICBjcmVzdFRleHQsXG4gICAgICB0aXRsZVRleHQsXG4gICAgICBzdWJ0aXRsZVRleHQsXG4gICAgICBydWxlc1RleHQsXG4gICAgICBzdGFydEJ0bixcbiAgICAgIHN0YXJ0QmcsXG4gICAgICBzdGFydFR4dCxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRHdWlkZU92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy5ndWlkZU92ZXJsYXkgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNTUpLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgY29uc3QgYmFja2Ryb3AgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgMTI4MCwgNzIwLCAweDEyMGEwNSwgMC42NSkuc2V0T3JpZ2luKDAuNSkuc2V0SW50ZXJhY3RpdmUoKTtcbiAgICBiYWNrZHJvcC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLnRvZ2dsZUd1aWRlKGZhbHNlKSk7XG5cbiAgICBjb25zdCBjYXJkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBoZWFkaW5nID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnUkVHSVNUUkFSIEFQT1NUUk9QSEUgR1VJREUnLCB7XG4gICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMjJweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiBDT0xPUlMuZ29sZFRleHQsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBib2R5ID0gdGhpcy5hZGQudGV4dChcbiAgICAgIDAsXG4gICAgICAwLFxuICAgICAgXCIxLiBTaW5ndWxhciAoMSBvd25lcik6IEFkZCAncyAgXHUyMTkyICB0aGUgY2F0J3MgdW1icmVsbGFcXG5cXG5cIiArXG4gICAgICAgIFwiMi4gUmVndWxhciBQbHVyYWwgKDIrIGVuZGluZyBpbiAtcyk6IEFkZCAnIGFmdGVyIHMgIFx1MjE5MiAgdGhlIGNhdHMnIHNjYXJmXFxuXFxuXCIgK1xuICAgICAgICBcIjMuIElycmVndWxhciBQbHVyYWwgKDIrIE5PVCBlbmRpbmcgaW4gLXMpOiBBZGQgJ3MgIFx1MjE5MiAgdGhlIGNoaWxkcmVuJ3MgZ2xhc3MsIHRoZSBnZWVzZSdzIGhhdFwiLFxuICAgICAge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6IENPTE9SUy5jcmVhbVRleHQsXG4gICAgICAgIGFsaWduOiAnbGVmdCcsXG4gICAgICAgIGxpbmVTcGFjaW5nOiA0LFxuICAgICAgfVxuICAgICkuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBjbG9zZUJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICBjb25zdCBjbG9zZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBjbG9zZVR4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0dPVCBJVCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxN3B4JyxcbiAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgY29sb3I6IENPTE9SUy5pbmtEYXJrLFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuICAgIGNsb3NlQnRuLmFkZChbY2xvc2VCZywgY2xvc2VUeHRdKTtcbiAgICBjbG9zZUJ0bi5zZXRTaXplKDE1MCwgNDYpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBjbG9zZUJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB2YXVsdEF1ZGlvLnBsYXlCdXR0b24oKTtcbiAgICAgIHRoaXMudG9nZ2xlR3VpZGUoZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5ndWlkZU92ZXJsYXkuYWRkKFtiYWNrZHJvcCwgY2FyZEdmeCwgaGVhZGluZywgYm9keSwgY2xvc2VCdG5dKTtcbiAgICB0aGlzLmd1aWRlT3ZlcmxheS5zZXREYXRhKCdwYXJ0cycsIHsgYmFja2Ryb3AsIGNhcmRHZngsIGhlYWRpbmcsIGJvZHksIGNsb3NlQnRuLCBjbG9zZUJnIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZENvbXBsZXRlT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLmNvbXBsZXRlT3ZlcmxheSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg1Mikuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICBjb25zdCBiYWNrZHJvcCA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAxMjgwLCA3MjAsIDB4MTYwYzA2LCAwLjcyKS5zZXRPcmlnaW4oMC41KS5zZXRJbnRlcmFjdGl2ZSgpO1xuICAgIGNvbnN0IGNhcmRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGJhZGdlVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ01BU1RFUiBSRUdJU1RSQVInLCB7XG4gICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnIzdlZjBhZScsXG4gICAgICBsZXR0ZXJTcGFjaW5nOiAyLFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgaGVhZGluZyA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1ZhdWx0IENhdGFsb2cgQ29tcGxldGUhJywge1xuICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICBmb250U2l6ZTogJzM2cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNmZmY2ZGUnLFxuICAgICAgc3Ryb2tlOiAnIzFlMTAwNycsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzdGF0c1RleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTlweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiBDT0xPUlMuZ29sZFRleHQsXG4gICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICBsaW5lU3BhY2luZzogNixcbiAgICB9KS5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHN1bW1hcnlUZXh0ID0gdGhpcy5hZGQudGV4dChcbiAgICAgIDAsXG4gICAgICAwLFxuICAgICAgXCJSdWxlcyBNYXN0ZXJlZDpcXG5TaW5ndWxhciBcdTIxOTIgY2F0J3MgICBcdTIwMjIgICBQbHVyYWwgLXMgXHUyMTkyIGNhdHMnICAgXHUyMDIyICAgSXJyZWd1bGFyIFx1MjE5MiBjaGlsZHJlbidzLCBnZWVzZSdzLCBtaWNlJ3NcIixcbiAgICAgIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiBDT0xPUlMuY3JlYW1UZXh0LFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIGxpbmVTcGFjaW5nOiA1LFxuICAgICAgfVxuICAgICkuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCByZXBsYXlCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgY29uc3QgcmVwbGF5QmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IHJlcGxheVR4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1BMQVkgQUdBSU4nLCB7XG4gICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnIzFlMTEwNycsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSk7XG4gICAgcmVwbGF5QnRuLmFkZChbcmVwbGF5QmcsIHJlcGxheVR4dF0pO1xuICAgIHJlcGxheUJ0bi5zZXRTaXplKDIyMCwgNTQpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICByZXBsYXlCdG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5yZXN0YXJ0VmF1bHQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuY29tcGxldGVPdmVybGF5LmFkZChbYmFja2Ryb3AsIGNhcmRHZngsIGJhZGdlVGV4dCwgaGVhZGluZywgc3RhdHNUZXh0LCBzdW1tYXJ5VGV4dCwgcmVwbGF5QnRuXSk7XG4gICAgdGhpcy5jb21wbGV0ZU92ZXJsYXkuc2V0RGF0YSgncGFydHMnLCB7XG4gICAgICBiYWNrZHJvcCxcbiAgICAgIGNhcmRHZngsXG4gICAgICBiYWRnZVRleHQsXG4gICAgICBoZWFkaW5nLFxuICAgICAgc3RhdHNUZXh0LFxuICAgICAgc3VtbWFyeVRleHQsXG4gICAgICByZXBsYXlCdG4sXG4gICAgICByZXBsYXlCZyxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZElucHV0cygpOiB2b2lkIHtcbiAgICB0aGlzLm9uS2V5RG93bkJvdW5kID0gKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICBpZiAodGhpcy5ndWlkZU9wZW4pIHtcbiAgICAgICAgaWYgKGV2LmtleSA9PT0gJ0VzY2FwZScgfHwgZXYua2V5ID09PSAnRW50ZXInIHx8IGV2LmtleSA9PT0gJyAnKSB7XG4gICAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnRvZ2dsZUd1aWRlKGZhbHNlKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgICBpZiAoZXYua2V5ID09PSAnRW50ZXInIHx8IGV2LmtleSA9PT0gJyAnKSB7XG4gICAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnN0YXJ0UGxheUZyb21UaXRsZSgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgIGlmIChldi5rZXkgPT09ICdFbnRlcicgfHwgZXYua2V5ID09PSAnICcpIHtcbiAgICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMucmVzdGFydFZhdWx0KCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICBpZiAoZXYua2V5ID09PSAnQXJyb3dMZWZ0JyB8fCBldi5rZXkgPT09ICdhJyB8fCBldi5rZXkgPT09ICdBJykge1xuICAgICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgaWYgKCF0aGlzLnJvdW5kU29sdmVkKSB0aGlzLnNldEFwb3N0cm9waGVQb3NpdGlvbignYmVmb3JlJywgdHJ1ZSk7XG4gICAgICAgIH0gZWxzZSBpZiAoZXYua2V5ID09PSAnQXJyb3dSaWdodCcgfHwgZXYua2V5ID09PSAnZCcgfHwgZXYua2V5ID09PSAnRCcpIHtcbiAgICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIGlmICghdGhpcy5yb3VuZFNvbHZlZCkgdGhpcy5zZXRBcG9zdHJvcGhlUG9zaXRpb24oJ2FmdGVyJywgdHJ1ZSk7XG4gICAgICAgIH0gZWxzZSBpZiAoZXYua2V5ID09PSAnRW50ZXInIHx8IGV2LmtleSA9PT0gJyAnKSB7XG4gICAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICBpZiAodGhpcy5yb3VuZFNvbHZlZCkge1xuICAgICAgICAgICAgdGhpcy5hZHZhbmNlVG9OZXh0Um91bmQoKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgdGhpcy5zdWJtaXRDdXJyZW50UGxhY2VtZW50KCk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJ20nIHx8IGV2LmtleSA9PT0gJ00nKSB7XG4gICAgICAgICAgY29uc3QgbXV0ZWQgPSB2YXVsdEF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgICB0aGlzLm11dGVCdG5UZXh0LnNldFRleHQobXV0ZWQgPyAnT0ZGJyA6ICdTRlgnKTtcbiAgICAgICAgICB0aGlzLmRyYXdIZWFkZXJCdXR0b25zKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9O1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdGhpcy5vbktleURvd25Cb3VuZCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRQbGF5RnJvbVRpdGxlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3RpdGxlJykgcmV0dXJuO1xuICAgIHZhdWx0QXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICB2YXVsdEF1ZGlvLnBsYXlCdXR0b24oKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnN5bmNWaXNpYmlsaXR5KCk7XG4gICAgdGhpcy5sYXlvdXRBbGwoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXN0YXJ0VmF1bHQoKTogdm9pZCB7XG4gICAgdmF1bHRBdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgIHZhdWx0QXVkaW8ucGxheUJ1dHRvbigpO1xuICAgIGlmICh0aGlzLmFkdmFuY2luZ1RpbWVyKSB7XG4gICAgICB0aGlzLmFkdmFuY2luZ1RpbWVyLnJlbW92ZShmYWxzZSk7XG4gICAgICB0aGlzLmFkdmFuY2luZ1RpbWVyID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5yb3VuZEluZGV4ID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmZpcnN0VHJ5Q291bnQgPSAwO1xuICAgIHRoaXMuYXR0ZW1wdHNPblJvdW5kID0gMDtcbiAgICB0aGlzLnJvdW5kU29sdmVkID0gZmFsc2U7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5sb2FkUm91bmQoMCwgZmFsc2UpO1xuICAgIHRoaXMuc3luY1Zpc2liaWxpdHkoKTtcbiAgICB0aGlzLmxheW91dEFsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSB0b2dnbGVHdWlkZShmb3JjZT86IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmd1aWRlT3BlbiA9IGZvcmNlICE9PSB1bmRlZmluZWQgPyBmb3JjZSA6ICF0aGlzLmd1aWRlT3BlbjtcbiAgICB0aGlzLmd1aWRlT3ZlcmxheS5zZXRWaXNpYmxlKHRoaXMuZ3VpZGVPcGVuKTtcbiAgICBpZiAodGhpcy5ndWlkZU9wZW4pIHtcbiAgICAgIHRoaXMubGF5b3V0R3VpZGVPdmVybGF5KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jVmlzaWJpbGl0eSgpOiB2b2lkIHtcbiAgICBjb25zdCBpc1BsYXlpbmcgPSB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LnNldFZpc2libGUodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpO1xuICAgIHRoaXMuY29tcGxldGVPdmVybGF5LnNldFZpc2libGUodGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpO1xuICAgIHRoaXMuaGVhZGVyQ29udGFpbmVyLnNldFZpc2libGUoaXNQbGF5aW5nIHx8IHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKTtcbiAgICB0aGlzLnN0YWdlQ29udGFpbmVyLnNldFZpc2libGUoaXNQbGF5aW5nIHx8IHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKTtcbiAgICB0aGlzLmRlY2tDb250YWluZXIuc2V0VmlzaWJsZShpc1BsYXlpbmcpO1xuICAgIHRoaXMuc3RhbXBDb250YWluZXIuc2V0VmlzaWJsZShpc1BsYXlpbmcgJiYgdGhpcy5yb3VuZFNvbHZlZCk7XG4gIH1cblxuICBwcml2YXRlIGdldEN1cnJlbnRSb3VuZCgpOiBSb3VuZERhdGEge1xuICAgIHJldHVybiBST1VORFNbUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5yb3VuZEluZGV4LCAwLCBST1VORFMubGVuZ3RoIC0gMSldO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkUm91bmQoaW5kZXg6IG51bWJlciwgYW5pbWF0ZUluOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5yb3VuZEluZGV4ID0gaW5kZXg7XG4gICAgY29uc3Qgcm91bmQgPSB0aGlzLmdldEN1cnJlbnRSb3VuZCgpO1xuICAgIHRoaXMuYXR0ZW1wdHNPblJvdW5kID0gMDtcbiAgICB0aGlzLnJvdW5kU29sdmVkID0gZmFsc2U7XG4gICAgdGhpcy5jdXJyZW50UG9zaXRpb24gPSByb3VuZC5pbml0aWFsUG9zaXRpb247XG4gICAgdGhpcy5mZWVkYmFja1RvbmUgPSAnbmV1dHJhbCc7XG4gICAgdGhpcy5mZWVkYmFja01lc3NhZ2UgPSB0aGlzLmlzVG91Y2hEZXZpY2VcbiAgICAgID8gJ0NvdW50IHRoZSBvd25lcnMsIHNsaWRlIHRoZSBhcG9zdHJvcGhlIGJlZm9yZSBvciBhZnRlciB0aGUgXCJzXCIsIHRoZW4gdGFwIFVubG9jay4nXG4gICAgICA6ICdDb3VudCB0aGUgb3duZXJzLCBzbGlkZSB0aGUgYXBvc3Ryb3BoZSAoXHUyNUMwIC8gXHUyNUI2IG9yIGRyYWcpLCB0aGVuIHByZXNzIFVubG9jayAmIFN0YW1wLic7XG5cbiAgICAvLyBDbGVhciBvbGQgb3duZXIgc3ByaXRlc1xuICAgIGZvciAoY29uc3Qgc3ByIG9mIHRoaXMub3duZXJTcHJpdGVzKSB7XG4gICAgICBzcHIuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLm93bmVyU3ByaXRlcyA9IFtdO1xuICAgIHRoaXMub3duZXJCYXNlWXMgPSBbXTtcblxuICAgIC8vIENyZWF0ZSAxLCAyLCBvciAzIG93bmVyIHNwcml0ZXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHJvdW5kLm93bmVyQ291bnQ7IGkrKykge1xuICAgICAgY29uc3Qgc3ByID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgcm91bmQub3duZXJTcHJpdGUpO1xuICAgICAgLy8gU3VidGxlIHRpbnQgdmFyaWF0aW9uIGZvciBncm91cHMgc28gZWFjaCBpbmRpdmlkdWFsIHN0YW5kcyBvdXQgd2FybWx5XG4gICAgICBpZiAocm91bmQub3duZXJDb3VudCA+IDEgJiYgaSA9PT0gMSkge1xuICAgICAgICBzcHIuc2V0VGludCgweGY2ZWZlMik7XG4gICAgICB9IGVsc2UgaWYgKHJvdW5kLm93bmVyQ291bnQgPiAyICYmIGkgPT09IDIpIHtcbiAgICAgICAgc3ByLnNldFRpbnQoMHhlZmU0ZDIpO1xuICAgICAgfVxuICAgICAgdGhpcy5zdGFnZUNvbnRhaW5lci5hZGQoc3ByKTtcbiAgICAgIHRoaXMub3duZXJTcHJpdGVzLnB1c2goc3ByKTtcbiAgICAgIHRoaXMub3duZXJCYXNlWXMucHVzaCgwKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgYXJ0aWZhY3QgJiB0ZXh0c1xuICAgIHRoaXMuYXJ0aWZhY3RTcHJpdGUuc2V0VGV4dHVyZShyb3VuZC5hcnRpZmFjdFNwcml0ZSk7XG4gICAgdGhpcy5vd25lckNvdW50UGxhdGVUZXh0LnNldFRleHQocm91bmQub3duZXJDb3VudExhYmVsKTtcbiAgICB0aGlzLmFydGlmYWN0UGxhcXVlVGV4dC5zZXRUZXh0KHJvdW5kLmFydGlmYWN0UGxhcXVlKTtcbiAgICB0aGlzLnBocmFzZVN0ZW1UZXh0LnNldFRleHQocm91bmQuYmFzZUJlZm9yZVMpO1xuICAgIHRoaXMucGhyYXNlU3VmZml4VGV4dC5zZXRUZXh0KHJvdW5kLmFydGlmYWN0TmFtZSk7XG4gICAgdGhpcy51bmxvY2tCdG5UZXh0LnNldFRleHQoJ1VOTE9DSyAmIFNUQU1QJyk7XG4gICAgdGhpcy5zdGFtcENvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMudXBkYXRlSGVhZGVyVGV4dHMoKTtcbiAgICB0aGlzLmxheW91dEV4aGliaXRTdGFnZSgpO1xuICAgIHRoaXMubGF5b3V0TG9ja0RlY2soKTtcbiAgICB0aGlzLnNuYXBTaHV0dGxlVG9Qb3NpdGlvbih0aGlzLmN1cnJlbnRQb3NpdGlvbiwgZmFsc2UpO1xuXG4gICAgaWYgKGFuaW1hdGVJbikge1xuICAgICAgdGhpcy5zdGFnZUNvbnRhaW5lci5zZXRBbHBoYSgwKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRoaXMuc3RhZ2VDb250YWluZXIsXG4gICAgICAgIGFscGhhOiAxLFxuICAgICAgICBkdXJhdGlvbjogMjQwLFxuICAgICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRBcG9zdHJvcGhlUG9zaXRpb24ocG9zOiBBcG9zdHJvcGhlUG9zaXRpb24sIHBsYXlTb3VuZDogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucm91bmRTb2x2ZWQpIHJldHVybjtcbiAgICBjb25zdCBjaGFuZ2VkID0gdGhpcy5jdXJyZW50UG9zaXRpb24gIT09IHBvcztcbiAgICB0aGlzLmN1cnJlbnRQb3NpdGlvbiA9IHBvcztcbiAgICBpZiAoY2hhbmdlZCAmJiBwbGF5U291bmQpIHtcbiAgICAgIHZhdWx0QXVkaW8ucGxheVNsaWRlKCk7XG4gICAgfVxuICAgIHRoaXMuc25hcFNodXR0bGVUb1Bvc2l0aW9uKHBvcywgdHJ1ZSk7XG4gICAgdGhpcy51cGRhdGVJbmxpbmVBcG9zdHJvcGhlQW5kRnVsY3J1bSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzbmFwU2h1dHRsZVRvUG9zaXRpb24ocG9zOiBBcG9zdHJvcGhlUG9zaXRpb24sIGFuaW1hdGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgdGFyZ2V0WCA9IHBvcyA9PT0gJ2JlZm9yZScgPyB0aGlzLm1ldHJpY3Muc2xvdEJlZm9yZVggOiB0aGlzLm1ldHJpY3Muc2xvdEFmdGVyWDtcbiAgICB0aGlzLnR3ZWVucy5raWxsVHdlZW5zT2YodGhpcy5zaHV0dGxlQ29udGFpbmVyKTtcbiAgICBpZiAoYW5pbWF0ZWQpIHtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRoaXMuc2h1dHRsZUNvbnRhaW5lcixcbiAgICAgICAgeDogdGFyZ2V0WCxcbiAgICAgICAgZHVyYXRpb246IDEzMCxcbiAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICAgIG9uVXBkYXRlOiAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5zaHV0dGxlWCA9IHRoaXMuc2h1dHRsZUNvbnRhaW5lci54O1xuICAgICAgICB9LFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5zaHV0dGxlWCA9IHRhcmdldFg7XG4gICAgICAgIH0sXG4gICAgICB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zaHV0dGxlWCA9IHRhcmdldFg7XG4gICAgICB0aGlzLnNodXR0bGVDb250YWluZXIueCA9IHRhcmdldFg7XG4gICAgfVxuICAgIHRoaXMudXBkYXRlSW5saW5lQXBvc3Ryb3BoZUFuZEZ1bGNydW0oKTtcbiAgICB0aGlzLmRyYXdUcmFja0FuZFNsb3RzKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUlubGluZUFwb3N0cm9waGVBbmRGdWxjcnVtKCk6IHZvaWQge1xuICAgIGNvbnN0IHNCb3VuZHMgPSB0aGlzLnBocmFzZVNUZXh0LmdldEJvdW5kcygpO1xuICAgIGNvbnN0IGJlZm9yZVggPSBzQm91bmRzLmxlZnQgLSAyO1xuICAgIGNvbnN0IGFmdGVyWCA9IHNCb3VuZHMucmlnaHQgKyA0O1xuICAgIGNvbnN0IHRhcmdldEFwb3NYID0gdGhpcy5jdXJyZW50UG9zaXRpb24gPT09ICdiZWZvcmUnID8gYmVmb3JlWCA6IGFmdGVyWDtcbiAgICB0aGlzLmlubGluZUFwb3N0cm9waGVUZXh0LnNldFBvc2l0aW9uKHRhcmdldEFwb3NYLCB0aGlzLnBocmFzZVNUZXh0LnkgLSAyKTtcbiAgICB0aGlzLnRhcmdldEZ1bGNydW1BbmdsZSA9IHRoaXMucm91bmRTb2x2ZWQgPyAwIDogdGhpcy5jdXJyZW50UG9zaXRpb24gPT09ICdiZWZvcmUnID8gLTAuMTEgOiAwLjExO1xuICB9XG5cbiAgcHVibGljIHN1Ym1pdEN1cnJlbnRQbGFjZW1lbnQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5yb3VuZFNvbHZlZCkgcmV0dXJuO1xuICAgIHZhdWx0QXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcblxuICAgIGNvbnN0IHJvdW5kID0gdGhpcy5nZXRDdXJyZW50Um91bmQoKTtcbiAgICB0aGlzLmF0dGVtcHRzT25Sb3VuZCArPSAxO1xuXG4gICAgaWYgKHRoaXMuY3VycmVudFBvc2l0aW9uID09PSByb3VuZC5jb3JyZWN0UG9zaXRpb24pIHtcbiAgICAgIC8vIENvcnJlY3QhXG4gICAgICB0aGlzLnJvdW5kU29sdmVkID0gdHJ1ZTtcbiAgICAgIGNvbnN0IGZpcnN0VHJ5ID0gdGhpcy5hdHRlbXB0c09uUm91bmQgPT09IDE7XG4gICAgICBpZiAoZmlyc3RUcnkpIHtcbiAgICAgICAgdGhpcy5maXJzdFRyeUNvdW50ICs9IDE7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gMTAwO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zY29yZSArPSA2MDtcbiAgICAgIH1cblxuICAgICAgdmF1bHRBdWRpby5wbGF5Q29ycmVjdCgpO1xuICAgICAgaWYgKHR5cGVvZiBuYXZpZ2F0b3IgIT09ICd1bmRlZmluZWQnICYmIG5hdmlnYXRvci52aWJyYXRlKSB7XG4gICAgICAgIG5hdmlnYXRvci52aWJyYXRlKDE4KTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5mZWVkYmFja1RvbmUgPSAnc3VjY2Vzcyc7XG4gICAgICB0aGlzLmZlZWRiYWNrTWVzc2FnZSA9IGBcdTI3MTMgJHtyb3VuZC5zdWNjZXNzTm90ZX1gO1xuICAgICAgdGhpcy51bmxvY2tCdG5UZXh0LnNldFRleHQodGhpcy5yb3VuZEluZGV4IDwgUk9VTkRTLmxlbmd0aCAtIDEgPyAnTkVYVCBBUlRJRkFDVCBcdTIxOTInIDogJ0ZJTklTSCBDQVRBTE9HIFx1MjE5MicpO1xuICAgICAgdGhpcy50YXJnZXRGdWxjcnVtQW5nbGUgPSAwO1xuXG4gICAgICB0aGlzLnVwZGF0ZUhlYWRlclRleHRzKCk7XG4gICAgICB0aGlzLmRyYXdMb2NrUGxhcXVlKCk7XG4gICAgICB0aGlzLmRyYXdGZWVkYmFja1N0cmlwKCk7XG4gICAgICB0aGlzLmRyYXdVbmxvY2tCdXR0b24oKTtcbiAgICAgIHRoaXMucGxheVN0YW1wQW5pbWF0aW9uKCk7XG4gICAgICB0aGlzLnNwYXduR29sZGVuU3BhcmtsZXMoXG4gICAgICAgIHRoaXMubWV0cmljcy52aXRyaW5lUmVjdC5jZW50ZXJYLFxuICAgICAgICB0aGlzLm1ldHJpY3Mudml0cmluZVJlY3QuY2VudGVyWSxcbiAgICAgICAgMjRcbiAgICAgICk7XG5cbiAgICAgIC8vIEF1dG8tYWR2YW5jZSBhZnRlciByZWFkYWJsZSBwYXVzZVxuICAgICAgdGhpcy5hZHZhbmNpbmdUaW1lciA9IHRoaXMudGltZS5kZWxheWVkQ2FsbCgxODUwLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMucm91bmRTb2x2ZWQpIHtcbiAgICAgICAgICB0aGlzLmFkdmFuY2VUb05leHRSb3VuZCgpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gV3JvbmcgcGxhY2VtZW50OiBzb2Z0IGJyYXNzIGNoaW1lICsgZ2VudGxlIG51ZGdlICsgaGVscGZ1bCBoaW50XG4gICAgICB2YXVsdEF1ZGlvLnBsYXlFcnJvcigpO1xuICAgICAgY29uc3QgY2hvc2VuV29yZCA9IGZvcm1hdFBvc3Nlc3NpdmVXb3JkKHJvdW5kLmJhc2VCZWZvcmVTLCB0aGlzLmN1cnJlbnRQb3NpdGlvbik7XG4gICAgICB0aGlzLmZlZWRiYWNrVG9uZSA9ICdlcnJvcic7XG4gICAgICB0aGlzLmZlZWRiYWNrTWVzc2FnZSA9IGBOb3QgcXVpdGUgXCIke2Nob3NlbldvcmR9XCIgXHUyMDE0ICR7cm91bmQud3JvbmdIaW50fWA7XG4gICAgICB0aGlzLmRyYXdMb2NrUGxhcXVlKCk7XG4gICAgICB0aGlzLmRyYXdGZWVkYmFja1N0cmlwKCk7XG5cbiAgICAgIC8vIEdlbnRsZSBob3Jpem9udGFsIHNoYWtlIG9uIHRoZSBicmFzcyBsb2NrIGRlY2tcbiAgICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzLmRlY2tDb250YWluZXIpO1xuICAgICAgdGhpcy5kZWNrQ29udGFpbmVyLnggPSAwO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdGhpcy5kZWNrQ29udGFpbmVyLFxuICAgICAgICB4OiB7IGZyb206IC04LCB0bzogOCB9LFxuICAgICAgICBkdXJhdGlvbjogNTUsXG4gICAgICAgIHlveW86IHRydWUsXG4gICAgICAgIHJlcGVhdDogMixcbiAgICAgICAgZWFzZTogJ1NpbmUuZWFzZUluT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAgIHRoaXMuZGVja0NvbnRhaW5lci54ID0gMDtcbiAgICAgICAgfSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGxheVN0YW1wQW5pbWF0aW9uKCk6IHZvaWQge1xuICAgIGNvbnN0IHZyID0gdGhpcy5tZXRyaWNzLnZpdHJpbmVSZWN0O1xuICAgIHRoaXMuc3RhbXBDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLnN0YW1wQ29udGFpbmVyLnNldFBvc2l0aW9uKHZyLmNlbnRlclgsIHZyLmNlbnRlclkgLSA4KTtcbiAgICB0aGlzLnN0YW1wQ29udGFpbmVyLnNldEFuZ2xlKC0xMSk7XG4gICAgdGhpcy5zdGFtcENvbnRhaW5lci5zZXRTY2FsZSgxLjg1KTtcbiAgICB0aGlzLnN0YW1wQ29udGFpbmVyLnNldEFscGhhKDAuMSk7XG5cbiAgICB0aGlzLnR3ZWVucy5raWxsVHdlZW5zT2YodGhpcy5zdGFtcENvbnRhaW5lcik7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuc3RhbXBDb250YWluZXIsXG4gICAgICBzY2FsZTogdGhpcy5tZXRyaWNzLmNvbXBhY3QgPyAwLjc4IDogMS4wLFxuICAgICAgYWxwaGE6IDEsXG4gICAgICBkdXJhdGlvbjogMjEwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduR29sZGVuU3BhcmtsZXMoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBwYWxldHRlID0gWzB4ZjdkODdjLCAweDZlZjJhOCwgMHhmZmY1ZDYsIDB4ZDlhODRlXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLCBNYXRoLlBJICogMik7XG4gICAgICBjb25zdCBzcGQgPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oNTUsIDE5MCk7XG4gICAgICB0aGlzLnNwYXJrbGVzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQgLSAzNSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuNDUsIDAuOSksXG4gICAgICAgIHNpemU6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigzLCA2LjUpLFxuICAgICAgICBjb2xvcjogcGFsZXR0ZVtpICUgcGFsZXR0ZS5sZW5ndGhdLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlVG9OZXh0Um91bmQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYWR2YW5jaW5nVGltZXIpIHtcbiAgICAgIHRoaXMuYWR2YW5jaW5nVGltZXIucmVtb3ZlKGZhbHNlKTtcbiAgICAgIHRoaXMuYWR2YW5jaW5nVGltZXIgPSBudWxsO1xuICAgIH1cbiAgICBpZiAodGhpcy5yb3VuZEluZGV4ICsgMSA+PSBST1VORFMubGVuZ3RoKSB7XG4gICAgICB0aGlzLnNob3dDb21wbGV0ZVNjcmVlbigpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmxvYWRSb3VuZCh0aGlzLnJvdW5kSW5kZXggKyAxLCB0cnVlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dDb21wbGV0ZVNjcmVlbigpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdmF1bHRBdWRpby5wbGF5Q29tcGxldGUoKTtcbiAgICB0aGlzLnN5bmNWaXNpYmlsaXR5KCk7XG4gICAgdGhpcy5sYXlvdXRDb21wbGV0ZU92ZXJsYXkoKTtcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gUkVTUE9OU0lWRSBMQVlPVVQgJiBEUkFXSU5HXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cblxuICBwcml2YXRlIGxheW91dEFsbCgpOiB2b2lkIHtcbiAgICB0aGlzLmxheW91dEJhY2tncm91bmQoKTtcbiAgICB0aGlzLmxheW91dEhlYWRlcigpO1xuICAgIHRoaXMubGF5b3V0RXhoaWJpdFN0YWdlKCk7XG4gICAgdGhpcy5sYXlvdXRMb2NrRGVjaygpO1xuICAgIHRoaXMubGF5b3V0VGl0bGVPdmVybGF5KCk7XG4gICAgdGhpcy5sYXlvdXRHdWlkZU92ZXJsYXkoKTtcbiAgICB0aGlzLmxheW91dENvbXBsZXRlT3ZlcmxheSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRCYWNrZ3JvdW5kKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgdywgaCB9ID0gdGhpcy5tZXRyaWNzO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpO1xuICAgIGNvbnN0IHNjYWxlID0gTWF0aC5tYXgodyAvIHRoaXMuYmdJbWFnZS53aWR0aCwgaCAvIHRoaXMuYmdJbWFnZS5oZWlnaHQpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRTY2FsZShzY2FsZSk7XG5cbiAgICAvLyBTdWJ0bGUgd2FybSBkYXJrZW5pbmcgd2FzaCBzbyBmb3JlZ3JvdW5kIGV4aGliaXRzICYgYnJhc3MgcGxhcXVlcyBwb3BcbiAgICBjb25zdCBnID0gdGhpcy5iZ1ZpZ25ldHRlO1xuICAgIGcuY2xlYXIoKTtcbiAgICBnLmZpbGxTdHlsZSgweDFiMGYwOCwgMC4zNik7XG4gICAgZy5maWxsUmVjdCgwLCAwLCB3LCBoKTtcbiAgICAvLyBEYXJrZXIgdG9wIGFuZCBib3R0b20gZ2FsbGVyeSBzdHJpcHNcbiAgICBnLmZpbGxTdHlsZSgweDE0MGIwNiwgMC40Mik7XG4gICAgZy5maWxsUmVjdCgwLCAwLCB3LCB0aGlzLm1ldHJpY3MuaGVhZGVySCArIDgpO1xuICAgIGcuZmlsbFJlY3QoMCwgdGhpcy5tZXRyaWNzLmRlY2tUb3AgLSA4LCB3LCBoIC0gdGhpcy5tZXRyaWNzLmRlY2tUb3AgKyA4KTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0SGVhZGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgdywgaGVhZGVySCwgY29tcGFjdCB9ID0gdGhpcy5tZXRyaWNzO1xuICAgIGNvbnN0IGcgPSB0aGlzLmhlYWRlckJnO1xuICAgIGcuY2xlYXIoKTtcbiAgICBnLmZpbGxTdHlsZShDT0xPUlMubWFob2dhbnlEYXJrLCAwLjk0KTtcbiAgICBnLmZpbGxSZWN0KDAsIDAsIHcsIGhlYWRlckgpO1xuICAgIGcubGluZVN0eWxlKDIsIENPTE9SUy5icmFzc01pZCwgMC45NSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbygwLCBoZWFkZXJIIC0gMSk7XG4gICAgZy5saW5lVG8odywgaGVhZGVySCAtIDEpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgY29uc3Qgc2hvd1RpdGxlID0gdyA+PSA4NjA7XG4gICAgdGhpcy5oZWFkZXJUaXRsZVRleHQuc2V0VmlzaWJsZShzaG93VGl0bGUpO1xuICAgIHRoaXMuaGVhZGVyVGl0bGVUZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTVweCcgOiAnMThweCcpO1xuICAgIHRoaXMuaGVhZGVyVGl0bGVUZXh0LnNldFBvc2l0aW9uKDIwLCBoZWFkZXJIIC8gMik7XG5cbiAgICAvLyBQcm9ncmVzcyBjZW50ZXIgYmxvY2tcbiAgICBjb25zdCBwcm9nWCA9IHNob3dUaXRsZSA/IHcgKiAwLjUgOiBNYXRoLm1heCgxMjAsIHcgKiAwLjMyKTtcbiAgICB0aGlzLnByb2dyZXNzTGFiZWwuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4Jyk7XG4gICAgdGhpcy5wcm9ncmVzc0xhYmVsLnNldFBvc2l0aW9uKHByb2dYLCBjb21wYWN0ID8gaGVhZGVySCAqIDAuMzIgOiBoZWFkZXJIICogMC4zMyk7XG4gICAgdGhpcy5kcmF3UHJvZ3Jlc3NQaXBzKHByb2dYLCBjb21wYWN0ID8gaGVhZGVySCAqIDAuNzIgOiBoZWFkZXJIICogMC43Mik7XG5cbiAgICAvLyBSaWdodCBjb250cm9sczogTXV0ZSwgR3VpZGUsIFNjb3JlXG4gICAgY29uc3QgcmlnaHRNYXJnaW4gPSAxNDtcbiAgICB0aGlzLm11dGVCdG5Db250YWluZXIuc2V0UG9zaXRpb24odyAtIHJpZ2h0TWFyZ2luIC0gMjQsIGhlYWRlckggLyAyKTtcbiAgICB0aGlzLmd1aWRlQnRuQ29udGFpbmVyLnNldFBvc2l0aW9uKHcgLSByaWdodE1hcmdpbiAtIDc2LCBoZWFkZXJIIC8gMik7XG5cbiAgICBjb25zdCBzY29yZVcgPSBjb21wYWN0ID8gOTggOiAxMTg7XG4gICAgY29uc3Qgc2NvcmVYID0gdyAtIHJpZ2h0TWFyZ2luIC0gMTA2IC0gc2NvcmVXIC8gMjtcbiAgICB0aGlzLnNjb3JlQmFkZ2VCZy5jbGVhcigpO1xuICAgIHRoaXMuc2NvcmVCYWRnZUJnLmZpbGxTdHlsZShDT0xPUlMubWFob2dhbnlNaWQsIDEpO1xuICAgIHRoaXMuc2NvcmVCYWRnZUJnLmZpbGxSb3VuZGVkUmVjdChzY29yZVggLSBzY29yZVcgLyAyLCBoZWFkZXJIIC8gMiAtIDE2LCBzY29yZVcsIDMyLCA2KTtcbiAgICB0aGlzLnNjb3JlQmFkZ2VCZy5saW5lU3R5bGUoMS41LCBDT0xPUlMuYnJhc3NNaWQsIDAuOSk7XG4gICAgdGhpcy5zY29yZUJhZGdlQmcuc3Ryb2tlUm91bmRlZFJlY3Qoc2NvcmVYIC0gc2NvcmVXIC8gMiwgaGVhZGVySCAvIDIgLSAxNiwgc2NvcmVXLCAzMiwgNik7XG4gICAgdGhpcy5zY29yZVRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4Jyk7XG4gICAgdGhpcy5zY29yZVRleHQuc2V0UG9zaXRpb24oc2NvcmVYLCBoZWFkZXJIIC8gMik7XG5cbiAgICB0aGlzLmRyYXdIZWFkZXJCdXR0b25zKCk7XG4gICAgdGhpcy51cGRhdGVIZWFkZXJUZXh0cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SGVhZGVyQnV0dG9ucygpOiB2b2lkIHtcbiAgICBjb25zdCBkcmF3U21hbGxCdG4gPSAoZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLCB3OiBudW1iZXIsIGg6IG51bWJlciwgYWN0aXZlOiBib29sZWFuKSA9PiB7XG4gICAgICBnLmNsZWFyKCk7XG4gICAgICBnLmZpbGxTdHlsZShhY3RpdmUgPyBDT0xPUlMuZW1lcmFsZE1pZCA6IENPTE9SUy5tYWhvZ2FueU1pZCwgMSk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgOCk7XG4gICAgICBnLmxpbmVTdHlsZSgxLjgsIENPTE9SUy5icmFzc01pZCwgMSk7XG4gICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCA4KTtcbiAgICB9O1xuICAgIGRyYXdTbWFsbEJ0bih0aGlzLmd1aWRlQnRuQmcsIDM4LCAzNCwgdGhpcy5ndWlkZU9wZW4pO1xuICAgIGRyYXdTbWFsbEJ0bih0aGlzLm11dGVCdG5CZywgNDQsIDM0LCAhdmF1bHRBdWRpby5pc011dGVkKCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UHJvZ3Jlc3NQaXBzKGNlbnRlclg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMucHJvZ3Jlc3NQaXBzR2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCB0b3RhbCA9IFJPVU5EUy5sZW5ndGg7XG4gICAgY29uc3Qgc3BhY2luZyA9IHRoaXMubWV0cmljcy5jb21wYWN0ID8gMTQgOiAxODtcbiAgICBjb25zdCBzdGFydFggPSBjZW50ZXJYIC0gKCh0b3RhbCAtIDEpICogc3BhY2luZykgLyAyO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdG90YWw7IGkrKykge1xuICAgICAgY29uc3QgcHggPSBzdGFydFggKyBpICogc3BhY2luZztcbiAgICAgIGNvbnN0IGRvbmUgPSBpIDwgdGhpcy5yb3VuZEluZGV4IHx8IChpID09PSB0aGlzLnJvdW5kSW5kZXggJiYgdGhpcy5yb3VuZFNvbHZlZCk7XG4gICAgICBjb25zdCBjdXJyZW50ID0gaSA9PT0gdGhpcy5yb3VuZEluZGV4ICYmICF0aGlzLnJvdW5kU29sdmVkO1xuICAgICAgaWYgKGRvbmUpIHtcbiAgICAgICAgZy5maWxsU3R5bGUoQ09MT1JTLmVtZXJhbGRCcmlnaHQsIDEpO1xuICAgICAgICBnLmZpbGxDaXJjbGUocHgsIHksIDUuMik7XG4gICAgICAgIGcubGluZVN0eWxlKDEuMiwgMHhkNGZmZTYsIDAuOSk7XG4gICAgICAgIGcuc3Ryb2tlQ2lyY2xlKHB4LCB5LCA1LjIpO1xuICAgICAgfSBlbHNlIGlmIChjdXJyZW50KSB7XG4gICAgICAgIGcuZmlsbFN0eWxlKENPTE9SUy5icmFzc0JyaWdodCwgMSk7XG4gICAgICAgIGcuZmlsbENpcmNsZShweCwgeSwgNS44KTtcbiAgICAgICAgZy5saW5lU3R5bGUoMS41LCAweGZmZmZmZiwgMC45KTtcbiAgICAgICAgZy5zdHJva2VDaXJjbGUocHgsIHksIDUuOCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnLmZpbGxTdHlsZShDT0xPUlMubWFob2dhbnlMaWdodCwgMC45KTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKHB4LCB5LCA0LjIpO1xuICAgICAgICBnLmxpbmVTdHlsZSgxLCBDT0xPUlMuYnJhc3NEYXJrLCAwLjgpO1xuICAgICAgICBnLnN0cm9rZUNpcmNsZShweCwgeSwgNC4yKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUhlYWRlclRleHRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHNob3duSW5kZXggPSBNYXRoLm1pbih0aGlzLnJvdW5kSW5kZXggKyAxLCBST1VORFMubGVuZ3RoKTtcbiAgICB0aGlzLnByb2dyZXNzTGFiZWwuc2V0VGV4dChgQXJ0aWZhY3QgJHtzaG93bkluZGV4fSAvICR7Uk9VTkRTLmxlbmd0aH1gKTtcbiAgICB0aGlzLnNjb3JlVGV4dC5zZXRUZXh0KGBTQ09SRTogJHt0aGlzLnNjb3JlfWApO1xuICAgIGlmICh0aGlzLm1ldHJpY3MpIHtcbiAgICAgIGNvbnN0IHNob3dUaXRsZSA9IHRoaXMubWV0cmljcy53ID49IDg2MDtcbiAgICAgIGNvbnN0IHByb2dYID0gc2hvd1RpdGxlID8gdGhpcy5tZXRyaWNzLncgKiAwLjUgOiBNYXRoLm1heCgxMjAsIHRoaXMubWV0cmljcy53ICogMC4zMik7XG4gICAgICB0aGlzLmRyYXdQcm9ncmVzc1BpcHMocHJvZ1gsIHRoaXMubWV0cmljcy5oZWFkZXJIICogMC43Mik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRFeGhpYml0U3RhZ2UoKTogdm9pZCB7XG4gICAgY29uc3QgeyBwZWRlc3RhbFJlY3Q6IHByLCB2aXRyaW5lUmVjdDogdnIsIGNvbXBhY3QgfSA9IHRoaXMubWV0cmljcztcbiAgICBjb25zdCByb3VuZCA9IHRoaXMuZ2V0Q3VycmVudFJvdW5kKCk7XG4gICAgY29uc3QgZyA9IHRoaXMuc3RhZ2VHcmFwaGljcztcbiAgICBnLmNsZWFyKCk7XG5cbiAgICAvLyAtLS0gTEVGVDogT1dORVIgUEVERVNUQUwgQ0FTRSAtLS1cbiAgICBjb25zdCBwbGF0ZUggPSBjb21wYWN0ID8gMzIgOiA0MjtcbiAgICBjb25zdCBpbm5lclRvcCA9IHByLnkgKyA4O1xuICAgIGNvbnN0IGZsb29yWSA9IHByLmJvdHRvbSAtIHBsYXRlSCAtIDEwO1xuXG4gICAgLy8gT3V0ZXIgbWFob2dhbnkgZnJhbWVcbiAgICBnLmZpbGxTdHlsZShDT0xPUlMubWFob2dhbnlEYXJrLCAwLjg4KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChwci54LCBwci55LCBwci53aWR0aCwgcHIuaGVpZ2h0LCAxNCk7XG4gICAgZy5saW5lU3R5bGUoMywgQ09MT1JTLmJyYXNzTWlkLCAwLjk1KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHByLngsIHByLnksIHByLndpZHRoLCBwci5oZWlnaHQsIDE0KTtcblxuICAgIC8vIEVtZXJhbGQgdmVsdmV0IGJhY2tkcm9wIGJlaGluZCBvd25lcnNcbiAgICBnLmZpbGxTdHlsZShDT0xPUlMuZW1lcmFsZERlZXAsIDAuOTIpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHByLnggKyA4LCBpbm5lclRvcCwgcHIud2lkdGggLSAxNiwgZmxvb3JZIC0gaW5uZXJUb3AgKyA2LCAxMCk7XG4gICAgZy5saW5lU3R5bGUoMS41LCBDT0xPUlMuYnJhc3NEYXJrLCAwLjcpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QocHIueCArIDgsIGlubmVyVG9wLCBwci53aWR0aCAtIDE2LCBmbG9vclkgLSBpbm5lclRvcCArIDYsIDEwKTtcblxuICAgIC8vIFdhcm0gb3ZlcmhlYWQgZ2FsbGVyeSBzcG90bGlnaHQgY29uZVxuICAgIGcuZmlsbFN0eWxlKDB4ZmJlNWEyLCAwLjA4KTtcbiAgICBnLmZpbGxUcmlhbmdsZShcbiAgICAgIHByLmNlbnRlclgsXG4gICAgICBpbm5lclRvcCxcbiAgICAgIHByLnggKyAyNCxcbiAgICAgIGZsb29yWSxcbiAgICAgIHByLnJpZ2h0IC0gMjQsXG4gICAgICBmbG9vcllcbiAgICApO1xuXG4gICAgLy8gUG9saXNoZWQgbWFob2dhbnkgc2hlbGYgZmxvb3JcbiAgICBnLmZpbGxTdHlsZShDT0xPUlMubWFob2dhbnlMaWdodCwgMSk7XG4gICAgZy5maWxsUmVjdChwci54ICsgOCwgZmxvb3JZIC0gNCwgcHIud2lkdGggLSAxNiwgMTApO1xuICAgIGcubGluZVN0eWxlKDEuNSwgQ09MT1JTLmJyYXNzQnJpZ2h0LCAwLjcpO1xuICAgIGcubGluZUJldHdlZW4ocHIueCArIDgsIGZsb29yWSAtIDQsIHByLnJpZ2h0IC0gOCwgZmxvb3JZIC0gNCk7XG5cbiAgICAvLyBCcmFzcyBvd25lciBjb3VudCBwbGFxdWUgYXQgYm90dG9tIG9mIHBlZGVzdGFsXG4gICAgY29uc3QgY291bnRQbGF0ZVcgPSBNYXRoLm1pbihwci53aWR0aCAtIDM2LCBjb21wYWN0ID8gMTg1IDogMjMwKTtcbiAgICBjb25zdCBjb3VudFBsYXRlWSA9IHByLmJvdHRvbSAtIHBsYXRlSCAvIDIgLSA0O1xuICAgIGcuZmlsbFN0eWxlKENPTE9SUy5icmFzc0JyaWdodCwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QocHIuY2VudGVyWCAtIGNvdW50UGxhdGVXIC8gMiwgY291bnRQbGF0ZVkgLSBwbGF0ZUggLyAyICsgMiwgY291bnRQbGF0ZVcsIHBsYXRlSCAtIDQsIDcpO1xuICAgIGcubGluZVN0eWxlKDIsIENPTE9SUy5icmFzc0RhcmssIDEpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QocHIuY2VudGVyWCAtIGNvdW50UGxhdGVXIC8gMiwgY291bnRQbGF0ZVkgLSBwbGF0ZUggLyAyICsgMiwgY291bnRQbGF0ZVcsIHBsYXRlSCAtIDQsIDcpO1xuXG4gICAgdGhpcy5vd25lckNvdW50UGxhdGVUZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTVweCcgOiAnMTlweCcpO1xuICAgIHRoaXMub3duZXJDb3VudFBsYXRlVGV4dC5zZXRQb3NpdGlvbihwci5jZW50ZXJYLCBjb3VudFBsYXRlWSk7XG5cbiAgICAvLyBDb3VudCBwaXBzIG5leHQgdG8gbGFiZWwgKGluc3RhbnQgdmlzdWFsIGNvdW50ISlcbiAgICBjb25zdCBwZyA9IHRoaXMub3duZXJQaXBzR2Z4O1xuICAgIHBnLmNsZWFyKCk7XG4gICAgY29uc3QgcGlwWSA9IGlubmVyVG9wICsgKGNvbXBhY3QgPyAxNCA6IDE4KTtcbiAgICBjb25zdCBwaXBTcGFjaW5nID0gMTg7XG4gICAgY29uc3QgcGlwU3RhcnRYID0gcHIuY2VudGVyWCAtICgocm91bmQub3duZXJDb3VudCAtIDEpICogcGlwU3BhY2luZykgLyAyO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcm91bmQub3duZXJDb3VudDsgaSsrKSB7XG4gICAgICBwZy5maWxsU3R5bGUoQ09MT1JTLmJyYXNzQnJpZ2h0LCAxKTtcbiAgICAgIHBnLmZpbGxDaXJjbGUocGlwU3RhcnRYICsgaSAqIHBpcFNwYWNpbmcsIHBpcFksIDUuNSk7XG4gICAgICBwZy5saW5lU3R5bGUoMS41LCBDT0xPUlMubWFob2dhbnlEYXJrLCAwLjkpO1xuICAgICAgcGcuc3Ryb2tlQ2lyY2xlKHBpcFN0YXJ0WCArIGkgKiBwaXBTcGFjaW5nLCBwaXBZLCA1LjUpO1xuICAgIH1cblxuICAgIC8vIFBvc2l0aW9uIDEsIDIsIG9yIDMgb3duZXIgc3ByaXRlcyBjbGVhbmx5IG9uIHRoZSB2ZWx2ZXQgZmxvb3IgdXNpbmcgZXhhY3Qgb3BhcXVlIGJvdW5kc1xuICAgIGNvbnN0IGJvdW5kcyA9IFNQUklURV9CT1VORFNbcm91bmQub3duZXJTcHJpdGVdO1xuICAgIGNvbnN0IG93ID0gYm91bmRzLmJib3hbMl0gLSBib3VuZHMuYmJveFswXTtcbiAgICBjb25zdCBvaCA9IGJvdW5kcy5iYm94WzNdIC0gYm91bmRzLmJib3hbMV07XG4gICAgY29uc3Qgb2N4ID0gKGJvdW5kcy5iYm94WzBdICsgYm91bmRzLmJib3hbMl0pIC8gMjtcbiAgICBjb25zdCBveTEgPSBib3VuZHMuYmJveFszXTtcblxuICAgIGNvbnN0IGF2YWlsVyA9IHByLndpZHRoIC0gMzY7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoNjAsIGZsb29yWSAtIChwaXBZICsgMTQpIC0gOCk7XG4gICAgY29uc3Qgc2xvdFcgPSBhdmFpbFcgLyByb3VuZC5vd25lckNvdW50O1xuICAgIGNvbnN0IHRhcmdldFNjYWxlID0gTWF0aC5taW4oKHNsb3RXICogMC44OCkgLyBvdywgKGF2YWlsSCAqIDAuOTQpIC8gb2gpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLm93bmVyU3ByaXRlcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3Qgc3ByID0gdGhpcy5vd25lclNwcml0ZXNbaV07XG4gICAgICBzcHIuc2V0T3JpZ2luKG9jeCAvIGJvdW5kcy53LCBveTEgLyBib3VuZHMuaCk7XG4gICAgICBzcHIuc2V0U2NhbGUodGFyZ2V0U2NhbGUpO1xuICAgICAgY29uc3QgY3ggPSBwci54ICsgMTggKyBzbG90VyAqIChpICsgMC41KTtcbiAgICAgIGNvbnN0IGJhc2VZID0gZmxvb3JZIC0gMjtcbiAgICAgIHNwci5zZXRQb3NpdGlvbihjeCwgYmFzZVkpO1xuICAgICAgdGhpcy5vd25lckJhc2VZc1tpXSA9IGJhc2VZO1xuXG4gICAgICAvLyBHcm91bmQgc2hhZG93IHVuZGVyIGVhY2ggb3duZXJcbiAgICAgIGcuZmlsbFN0eWxlKDB4MGMwNzA0LCAwLjM1KTtcbiAgICAgIGcuZmlsbEVsbGlwc2UoY3gsIGZsb29yWSwgTWF0aC5taW4oc2xvdFcgKiAwLjU2LCBvdyAqIHRhcmdldFNjYWxlICogMC43MiksIDEwKTtcbiAgICB9XG5cbiAgICAvLyAtLS0gQ09OTkVDVE9SIEFSUk9XIC0tLVxuICAgIHRoaXMuY29ubmVjdG9yVGV4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzIycHgnIDogJzI4cHgnKTtcbiAgICB0aGlzLmNvbm5lY3RvclRleHQuc2V0UG9zaXRpb24oKHByLnJpZ2h0ICsgdnIueCkgLyAyLCBwci5jZW50ZXJZIC0gOCk7XG5cbiAgICAvLyAtLS0gUklHSFQ6IEdMQVNTIERJU1BMQVkgQ0FTRSAoVklUUklORSkgLS0tXG4gICAgY29uc3Qgdml0Rmxvb3JZID0gdnIuYm90dG9tIC0gcGxhdGVIIC0gMTA7XG5cbiAgICAvLyBPdXRlciBtYWhvZ2FueSBjYWJpbmV0XG4gICAgZy5maWxsU3R5bGUoQ09MT1JTLm1haG9nYW55RGFyaywgMC44OCk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QodnIueCwgdnIueSwgdnIud2lkdGgsIHZyLmhlaWdodCwgMTQpO1xuICAgIGcubGluZVN0eWxlKDMsIENPTE9SUy5icmFzc01pZCwgMC45NSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCh2ci54LCB2ci55LCB2ci53aWR0aCwgdnIuaGVpZ2h0LCAxNCk7XG5cbiAgICAvLyBCdXJndW5keSB2ZWx2ZXQgZGlzcGxheSBiYWNraW5nXG4gICAgZy5maWxsU3R5bGUoQ09MT1JTLmJ1cmd1bmR5RGVlcCwgMC45Mik7XG4gICAgZy5maWxsUm91bmRlZFJlY3QodnIueCArIDgsIGlubmVyVG9wLCB2ci53aWR0aCAtIDE2LCB2aXRGbG9vclkgLSBpbm5lclRvcCArIDYsIDEwKTtcbiAgICBnLmxpbmVTdHlsZSgxLjUsIENPTE9SUy5icmFzc0RhcmssIDAuNzUpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QodnIueCArIDgsIGlubmVyVG9wLCB2ci53aWR0aCAtIDE2LCB2aXRGbG9vclkgLSBpbm5lclRvcCArIDYsIDEwKTtcblxuICAgIC8vIFdhcm0gZ29sZGVuIGdsb3cgYmVoaW5kIGFydGlmYWN0XG4gICAgY29uc3QgYXJ0Q2VudGVyWSA9IChpbm5lclRvcCArIHZpdEZsb29yWSkgLyAyO1xuICAgIGcuZmlsbFN0eWxlKDB4ZjhkZTk1LCAwLjEyKTtcbiAgICBnLmZpbGxDaXJjbGUodnIuY2VudGVyWCwgYXJ0Q2VudGVyWSwgTWF0aC5taW4odnIud2lkdGgsIHZpdEZsb29yWSAtIGlubmVyVG9wKSAqIDAuMzYpO1xuXG4gICAgLy8gR2xhc3Mgdml0cmluZSBkaWFnb25hbCByZWZsZWN0aW9uIHNoZWVuXG4gICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuMDYpO1xuICAgIGcuZmlsbFBvaW50cyhbXG4gICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMih2ci54ICsgMTYsIGlubmVyVG9wICsgNiksXG4gICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMih2ci54ICsgNTYsIGlubmVyVG9wICsgNiksXG4gICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMih2ci54ICsgMjYsIHZpdEZsb29yWSAtIDQpLFxuICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIodnIueCArIDEyLCB2aXRGbG9vclkgLSA0KSxcbiAgICBdLCB0cnVlKTtcblxuICAgIC8vIFZlbHZldCBjdXNoaW9uIHVuZGVyIGFydGlmYWN0XG4gICAgZy5maWxsU3R5bGUoQ09MT1JTLmJ1cmd1bmR5TWlkLCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCh2ci5jZW50ZXJYIC0gdnIud2lkdGggKiAwLjMyLCB2aXRGbG9vclkgLSA4LCB2ci53aWR0aCAqIDAuNjQsIDE0LCA2KTtcbiAgICBnLmxpbmVTdHlsZSgxLjUsIENPTE9SUy5icmFzc01pZCwgMC44NSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCh2ci5jZW50ZXJYIC0gdnIud2lkdGggKiAwLjMyLCB2aXRGbG9vclkgLSA4LCB2ci53aWR0aCAqIDAuNjQsIDE0LCA2KTtcblxuICAgIC8vIEFydGlmYWN0IGJyYXNzIG5hbWUgcGxhcXVlXG4gICAgY29uc3QgYXJ0UGxhdGVXID0gTWF0aC5taW4odnIud2lkdGggLSAyOCwgY29tcGFjdCA/IDE2NSA6IDIxMCk7XG4gICAgY29uc3QgYXJ0UGxhdGVZID0gdnIuYm90dG9tIC0gcGxhdGVIIC8gMiAtIDQ7XG4gICAgZy5maWxsU3R5bGUoQ09MT1JTLnBhcmNobWVudCwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QodnIuY2VudGVyWCAtIGFydFBsYXRlVyAvIDIsIGFydFBsYXRlWSAtIHBsYXRlSCAvIDIgKyAyLCBhcnRQbGF0ZVcsIHBsYXRlSCAtIDQsIDcpO1xuICAgIGcubGluZVN0eWxlKDIsIENPTE9SUy5icmFzc0RhcmssIDEpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QodnIuY2VudGVyWCAtIGFydFBsYXRlVyAvIDIsIGFydFBsYXRlWSAtIHBsYXRlSCAvIDIgKyAyLCBhcnRQbGF0ZVcsIHBsYXRlSCAtIDQsIDcpO1xuXG4gICAgdGhpcy5hcnRpZmFjdFBsYXF1ZVRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxM3B4JyA6ICcxNnB4Jyk7XG4gICAgdGhpcy5hcnRpZmFjdFBsYXF1ZVRleHQuc2V0UG9zaXRpb24odnIuY2VudGVyWCwgYXJ0UGxhdGVZKTtcblxuICAgIC8vIFBvc2l0aW9uIGFydGlmYWN0IHNwcml0ZSBjbGVhbmx5IGNlbnRlcmVkIGluc2lkZSB0aGUgZ2xhc3MgY2FzZVxuICAgIGNvbnN0IGFiID0gU1BSSVRFX0JPVU5EU1tyb3VuZC5hcnRpZmFjdFNwcml0ZV07XG4gICAgY29uc3QgYW93ID0gYWIuYmJveFsyXSAtIGFiLmJib3hbMF07XG4gICAgY29uc3QgYW9oID0gYWIuYmJveFszXSAtIGFiLmJib3hbMV07XG4gICAgY29uc3QgYW9jeCA9IChhYi5iYm94WzBdICsgYWIuYmJveFsyXSkgLyAyO1xuICAgIGNvbnN0IGFvY3kgPSAoYWIuYmJveFsxXSArIGFiLmJib3hbM10pIC8gMjtcbiAgICBjb25zdCBhcnRBdmFpbFcgPSB2ci53aWR0aCAtIDQyO1xuICAgIGNvbnN0IGFydEF2YWlsSCA9IE1hdGgubWF4KDU0LCB2aXRGbG9vclkgLSBpbm5lclRvcCAtIDI4KTtcbiAgICBjb25zdCBhcnRTY2FsZSA9IE1hdGgubWluKChhcnRBdmFpbFcgKiAwLjg0KSAvIGFvdywgKGFydEF2YWlsSCAqIDAuODQpIC8gYW9oKTtcblxuICAgIHRoaXMuYXJ0aWZhY3RTcHJpdGUuc2V0T3JpZ2luKGFvY3ggLyBhYi53LCBhb2N5IC8gYWIuaCk7XG4gICAgdGhpcy5hcnRpZmFjdFNwcml0ZS5zZXRTY2FsZShhcnRTY2FsZSk7XG4gICAgdGhpcy5hcnRpZmFjdEJhc2VZID0gYXJ0Q2VudGVyWSAtIDI7XG4gICAgdGhpcy5hcnRpZmFjdFNwcml0ZS5zZXRQb3NpdGlvbih2ci5jZW50ZXJYLCB0aGlzLmFydGlmYWN0QmFzZVkpO1xuXG4gICAgaWYgKHRoaXMucm91bmRTb2x2ZWQpIHtcbiAgICAgIHRoaXMuc3RhbXBDb250YWluZXIuc2V0UG9zaXRpb24odnIuY2VudGVyWCwgdnIuY2VudGVyWSAtIDgpO1xuICAgICAgdGhpcy5zdGFtcENvbnRhaW5lci5zZXRTY2FsZShjb21wYWN0ID8gMC43OCA6IDEuMCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRMb2NrRGVjaygpOiB2b2lkIHtcbiAgICBjb25zdCB7IGxvY2tDZW50ZXJYLCBkZWNrVG9wLCBsb2NrVywgbG9ja0gsIGNvbXBhY3QsIHRyYWNrWSwgc2xvdEJlZm9yZVgsIHNsb3RBZnRlclggfSA9IHRoaXMubWV0cmljcztcblxuICAgIC8vIDEuIFBocmFzZSB0eXBvZ3JhcGh5IHJvd1xuICAgIGNvbnN0IHBocmFzZVkgPSBkZWNrVG9wICsgKGNvbXBhY3QgPyA4MCA6IDEwMik7XG4gICAgY29uc3QgcGhyYXNlU2l6ZSA9IGNvbXBhY3QgPyAodGhpcy5tZXRyaWNzLncgPCA2ODAgPyAyMiA6IDI1KSA6ICh0aGlzLm1ldHJpY3MudyA8IDc4MCA/IDI4IDogMzQpO1xuICAgIGNvbnN0IGZvbnRTdHIgPSBgJHtwaHJhc2VTaXplfXB4YDtcblxuICAgIHRoaXMucGhyYXNlUHJlZml4VGV4dC5zZXRGb250U2l6ZShmb250U3RyKTtcbiAgICB0aGlzLnBocmFzZVN0ZW1UZXh0LnNldEZvbnRTaXplKGZvbnRTdHIpO1xuICAgIHRoaXMucGhyYXNlU1RleHQuc2V0Rm9udFNpemUoZm9udFN0cik7XG4gICAgdGhpcy5waHJhc2VTdWZmaXhUZXh0LnNldEZvbnRTaXplKGZvbnRTdHIpO1xuICAgIHRoaXMuaW5saW5lQXBvc3Ryb3BoZVRleHQuc2V0Rm9udFNpemUoYCR7TWF0aC5yb3VuZChwaHJhc2VTaXplICogMS4xOCl9cHhgKTtcblxuICAgIC8vIE1lYXN1cmUgcGhyYXNlIHNlZ21lbnRzIHRvIGNlbnRlciB0aGUgZW50aXJlIG93bmVyc2hpcCBwaHJhc2UgY2xlYW5seVxuICAgIGNvbnN0IHNwID0gY29tcGFjdCA/IDkgOiAxMztcbiAgICBjb25zdCBhcG9zR2FwID0gY29tcGFjdCA/IDUgOiA3O1xuICAgIGNvbnN0IHdQcmVmaXggPSB0aGlzLnBocmFzZVByZWZpeFRleHQud2lkdGg7XG4gICAgY29uc3Qgd1N0ZW0gPSB0aGlzLnBocmFzZVN0ZW1UZXh0LndpZHRoO1xuICAgIGNvbnN0IHdTID0gdGhpcy5waHJhc2VTVGV4dC53aWR0aDtcbiAgICBjb25zdCB3U3VmZml4ID0gdGhpcy5waHJhc2VTdWZmaXhUZXh0LndpZHRoO1xuICAgIGNvbnN0IHRvdGFsUGhyYXNlVyA9IHdQcmVmaXggKyBzcCArIHdTdGVtICsgYXBvc0dhcCArIHdTICsgYXBvc0dhcCArIHNwICsgd1N1ZmZpeDtcblxuICAgIGNvbnN0IGJ0blcgPSBjb21wYWN0ID8gMTgyIDogMjI0O1xuICAgIGNvbnN0IGJ0bkggPSBjb21wYWN0ID8gNDIgOiA0NjtcbiAgICBjb25zdCBjb250ZW50Q2VudGVyWCA9IGNvbXBhY3QgPyBsb2NrQ2VudGVyWCAtIGJ0blcgKiAwLjUyIDogbG9ja0NlbnRlclg7XG5cbiAgICBjb25zdCBzdGFydFggPSBjb250ZW50Q2VudGVyWCAtIHRvdGFsUGhyYXNlVyAvIDI7XG4gICAgY29uc3QgcHJlZml4UmlnaHRYID0gc3RhcnRYICsgd1ByZWZpeDtcbiAgICBjb25zdCBzdGVtUmlnaHRYID0gcHJlZml4UmlnaHRYICsgc3AgKyB3U3RlbTtcbiAgICBjb25zdCBzQ2VudGVyWCA9IHN0ZW1SaWdodFggKyBhcG9zR2FwICsgd1MgLyAyO1xuICAgIGNvbnN0IHN1ZmZpeExlZnRYID0gc0NlbnRlclggKyB3UyAvIDIgKyBhcG9zR2FwICsgc3A7XG5cbiAgICB0aGlzLnBocmFzZVByZWZpeFRleHQuc2V0UG9zaXRpb24ocHJlZml4UmlnaHRYLCBwaHJhc2VZKTtcbiAgICB0aGlzLnBocmFzZVN0ZW1UZXh0LnNldFBvc2l0aW9uKHN0ZW1SaWdodFgsIHBocmFzZVkpO1xuICAgIHRoaXMucGhyYXNlU1RleHQuc2V0UG9zaXRpb24oc0NlbnRlclgsIHBocmFzZVkpO1xuICAgIHRoaXMucGhyYXNlU3VmZml4VGV4dC5zZXRQb3NpdGlvbihzdWZmaXhMZWZ0WCwgcGhyYXNlWSk7XG5cbiAgICAvLyBBbGlnbiB0aGUgYnJhc3Mgc2xpZGVyIHRyYWNrIGRpcmVjdGx5IG92ZXIgdGhlIGNlbnRlciBvZiB0aGUgJ3MnIChjbGFtcGVkIHNhZmVseSBpbnNpZGUgcGxhcXVlKVxuICAgIGNvbnN0IGhhbGZTcGFuID0gY29tcGFjdCA/IDUwIDogNjg7XG4gICAgY29uc3QgbWluVHJhY2tYID0gbG9ja0NlbnRlclggLSBsb2NrVyAvIDIgKyBoYWxmU3BhbiArIDc0O1xuICAgIGNvbnN0IG1heFRyYWNrWCA9IGNvbXBhY3QgPyBsb2NrQ2VudGVyWCArIGxvY2tXIC8gMiAtIGJ0blcgLSBoYWxmU3BhbiAtIDgyIDogbG9ja0NlbnRlclggKyBsb2NrVyAvIDIgLSBoYWxmU3BhbiAtIDc0O1xuICAgIGNvbnN0IHNhZmVUcmFja0NlbnRlclggPSBQaGFzZXIuTWF0aC5DbGFtcChzQ2VudGVyWCwgbWluVHJhY2tYLCBNYXRoLm1heChtaW5UcmFja1gsIG1heFRyYWNrWCkpO1xuICAgIHRoaXMubWV0cmljcy5zbG90QmVmb3JlWCA9IHNhZmVUcmFja0NlbnRlclggLSBoYWxmU3BhbjtcbiAgICB0aGlzLm1ldHJpY3Muc2xvdEFmdGVyWCA9IHNhZmVUcmFja0NlbnRlclggKyBoYWxmU3BhbjtcblxuICAgIC8vIFBvc2l0aW9uIGludGVyYWN0aXZlIHRyYWNrIGxhYmVscywgem9uZXMsIGFuZCBhcnJvdyBidXR0b25zXG4gICAgY29uc3QgY3VyQmVmb3JlWCA9IHRoaXMubWV0cmljcy5zbG90QmVmb3JlWDtcbiAgICBjb25zdCBjdXJBZnRlclggPSB0aGlzLm1ldHJpY3Muc2xvdEFmdGVyWDtcblxuICAgIHRoaXMuc2xvdEJlZm9yZUxhYmVsLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTBweCcgOiAnMTJweCcpO1xuICAgIHRoaXMuc2xvdEFmdGVyTGFiZWwuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMHB4JyA6ICcxMnB4Jyk7XG4gICAgdGhpcy5zbG90QmVmb3JlTGFiZWwuc2V0UG9zaXRpb24oY3VyQmVmb3JlWCwgdHJhY2tZIC0gKGNvbXBhY3QgPyAyNSA6IDI3KSk7XG4gICAgdGhpcy5zbG90QWZ0ZXJMYWJlbC5zZXRQb3NpdGlvbihjdXJBZnRlclgsIHRyYWNrWSAtIChjb21wYWN0ID8gMjUgOiAyNykpO1xuXG4gICAgdGhpcy5zbG90QmVmb3JlWm9uZS5zZXRQb3NpdGlvbihjdXJCZWZvcmVYLCB0cmFja1kpO1xuICAgIHRoaXMuc2xvdEFmdGVyWm9uZS5zZXRQb3NpdGlvbihjdXJBZnRlclgsIHRyYWNrWSk7XG5cbiAgICBjb25zdCBhcnJvd09mZnNldCA9IGhhbGZTcGFuICsgKGNvbXBhY3QgPyA0OCA6IDYwKTtcbiAgICB0aGlzLmxlZnRBcnJvd0J0bi5zZXRQb3NpdGlvbihzYWZlVHJhY2tDZW50ZXJYIC0gYXJyb3dPZmZzZXQsIHRyYWNrWSk7XG4gICAgdGhpcy5yaWdodEFycm93QnRuLnNldFBvc2l0aW9uKHNhZmVUcmFja0NlbnRlclggKyBhcnJvd09mZnNldCwgdHJhY2tZKTtcbiAgICB0aGlzLmRyYXdBcnJvd0J1dHRvbih0aGlzLmxlZnRBcnJvd0JnKTtcbiAgICB0aGlzLmRyYXdBcnJvd0J1dHRvbih0aGlzLnJpZ2h0QXJyb3dCZyk7XG5cbiAgICB0aGlzLnNodXR0bGVDb250YWluZXIuc2V0UG9zaXRpb24oXG4gICAgICB0aGlzLmN1cnJlbnRQb3NpdGlvbiA9PT0gJ2JlZm9yZScgPyBjdXJCZWZvcmVYIDogY3VyQWZ0ZXJYLFxuICAgICAgdHJhY2tZXG4gICAgKTtcbiAgICB0aGlzLnNodXR0bGVYID0gdGhpcy5zaHV0dGxlQ29udGFpbmVyLng7XG5cbiAgICAvLyBVbmxvY2sgYnV0dG9uICsgRmVlZGJhY2sgYmFubmVyIHBsYWNlbWVudFxuICAgIGNvbnN0IGJ0blkgPSBkZWNrVG9wICsgbG9ja0ggLSAoY29tcGFjdCA/IDI2IDogMzMpO1xuICAgIGNvbnN0IGZiWSA9IGRlY2tUb3AgKyAoY29tcGFjdCA/IDk0IDogMTQ0KTtcblxuICAgIGlmIChjb21wYWN0KSB7XG4gICAgICBjb25zdCBidG5YID0gbG9ja0NlbnRlclggKyBsb2NrVyAvIDIgLSBidG5XIC8gMiAtIDE0O1xuICAgICAgdGhpcy51bmxvY2tCdG5Db250YWluZXIuc2V0UG9zaXRpb24oYnRuWCwgZGVja1RvcCArIDUwKTtcbiAgICAgIHRoaXMudW5sb2NrQnRuQ29udGFpbmVyLnNldFNpemUoYnRuVywgYnRuSCk7XG4gICAgICB0aGlzLnVubG9ja0J0blRleHQuc2V0Rm9udFNpemUoJzE1cHgnKTtcbiAgICAgIHRoaXMuZmVlZGJhY2tUZXh0LnNldEZvbnRTaXplKCcxM3B4Jyk7XG4gICAgICB0aGlzLmZlZWRiYWNrVGV4dC5zZXRXb3JkV3JhcFdpZHRoKGxvY2tXIC0gMzYpO1xuICAgICAgdGhpcy5mZWVkYmFja1RleHQuc2V0UG9zaXRpb24obG9ja0NlbnRlclgsIGRlY2tUb3AgKyBsb2NrSCAtIDIyKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy51bmxvY2tCdG5Db250YWluZXIuc2V0UG9zaXRpb24obG9ja0NlbnRlclgsIGJ0blkpO1xuICAgICAgdGhpcy51bmxvY2tCdG5Db250YWluZXIuc2V0U2l6ZShidG5XLCBidG5IKTtcbiAgICAgIHRoaXMudW5sb2NrQnRuVGV4dC5zZXRGb250U2l6ZSgnMThweCcpO1xuICAgICAgdGhpcy5mZWVkYmFja1RleHQuc2V0Rm9udFNpemUoJzE1cHgnKTtcbiAgICAgIHRoaXMuZmVlZGJhY2tUZXh0LnNldFdvcmRXcmFwV2lkdGgobG9ja1cgLSA1Nik7XG4gICAgICB0aGlzLmZlZWRiYWNrVGV4dC5zZXRQb3NpdGlvbihsb2NrQ2VudGVyWCwgZmJZKTtcbiAgICB9XG5cbiAgICB0aGlzLmRyYXdMb2NrUGxhcXVlKCk7XG4gICAgdGhpcy5kcmF3VHJhY2tBbmRTbG90cygpO1xuICAgIHRoaXMuZHJhd1VubG9ja0J1dHRvbigpO1xuICAgIHRoaXMuZHJhd0ZlZWRiYWNrU3RyaXAoKTtcbiAgICB0aGlzLnVwZGF0ZUlubGluZUFwb3N0cm9waGVBbmRGdWxjcnVtKCk7XG4gICAgdGhpcy5kcmF3RnVsY3J1bSgpO1xuXG4gICAgLy8gU3VwcHJlc3MgdW51c2VkIGxvY2FsIGxpbnRzXG4gICAgdm9pZCBzbG90QmVmb3JlWDtcbiAgICB2b2lkIHNsb3RBZnRlclg7XG4gIH1cblxuICBwcml2YXRlIGRyYXdBcnJvd0J1dHRvbihnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MpOiB2b2lkIHtcbiAgICBnLmNsZWFyKCk7XG4gICAgY29uc3QgdyA9IDQwO1xuICAgIGNvbnN0IGggPSAzNDtcbiAgICBnLmZpbGxTdHlsZShDT0xPUlMuYnJhc3NNaWQsIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCA4KTtcbiAgICBnLmxpbmVTdHlsZSgyLCBDT0xPUlMuYnJhc3NCcmlnaHQsIDAuOSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgOCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdMb2NrUGxhcXVlKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgbG9ja0NlbnRlclgsIGRlY2tUb3AsIGxvY2tXLCBsb2NrSCB9ID0gdGhpcy5tZXRyaWNzO1xuICAgIGNvbnN0IGcgPSB0aGlzLmxvY2tQbGFxdWVHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgeCA9IGxvY2tDZW50ZXJYIC0gbG9ja1cgLyAyO1xuICAgIGNvbnN0IHkgPSBkZWNrVG9wO1xuICAgIGNvbnN0IGJvcmRlckNvbCA9XG4gICAgICB0aGlzLmZlZWRiYWNrVG9uZSA9PT0gJ3N1Y2Nlc3MnXG4gICAgICAgID8gQ09MT1JTLmVtZXJhbGRCcmlnaHRcbiAgICAgICAgOiB0aGlzLmZlZWRiYWNrVG9uZSA9PT0gJ2Vycm9yJ1xuICAgICAgICAgID8gQ09MT1JTLmFtYmVyV2FyblxuICAgICAgICAgIDogQ09MT1JTLmJyYXNzTWlkO1xuXG4gICAgLy8gT3V0ZXIgbWFob2dhbnkgbG9jayBkZWNrXG4gICAgZy5maWxsU3R5bGUoQ09MT1JTLm1haG9nYW55RGFyaywgMC45NSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoeCwgeSwgbG9ja1csIGxvY2tILCAxNik7XG4gICAgZy5saW5lU3R5bGUoMywgYm9yZGVyQ29sLCAxKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHgsIHksIGxvY2tXLCBsb2NrSCwgMTYpO1xuXG4gICAgLy8gSW5uZXIgZGVjb3JhdGl2ZSBicmFzcyB0cmltXG4gICAgZy5saW5lU3R5bGUoMSwgQ09MT1JTLmJyYXNzRGFyaywgMC42NSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCh4ICsgNywgeSArIDcsIGxvY2tXIC0gMTQsIGxvY2tIIC0gMTQsIDExKTtcblxuICAgIC8vIENvcm5lciBicmFzcyByaXZldHNcbiAgICBjb25zdCByaXZldHMgPSBbXG4gICAgICBbeCArIDE2LCB5ICsgMTZdLFxuICAgICAgW3ggKyBsb2NrVyAtIDE2LCB5ICsgMTZdLFxuICAgICAgW3ggKyAxNiwgeSArIGxvY2tIIC0gMTZdLFxuICAgICAgW3ggKyBsb2NrVyAtIDE2LCB5ICsgbG9ja0ggLSAxNl0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IFtyeCwgcnldIG9mIHJpdmV0cykge1xuICAgICAgZy5maWxsU3R5bGUoQ09MT1JTLmJyYXNzQnJpZ2h0LCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZShyeCwgcnksIDQpO1xuICAgICAgZy5saW5lU3R5bGUoMSwgQ09MT1JTLmJyYXNzRGFyaywgMSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShyeCwgcnksIDQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1RyYWNrQW5kU2xvdHMoKTogdm9pZCB7XG4gICAgY29uc3QgeyBzbG90QmVmb3JlWCwgc2xvdEFmdGVyWCwgdHJhY2tZIH0gPSB0aGlzLm1ldHJpY3M7XG4gICAgY29uc3QgZyA9IHRoaXMudHJhY2tHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgdHJhY2tMZWZ0ID0gc2xvdEJlZm9yZVggLSAyNDtcbiAgICBjb25zdCB0cmFja1JpZ2h0ID0gc2xvdEFmdGVyWCArIDI0O1xuICAgIGNvbnN0IHRyYWNrVyA9IHRyYWNrUmlnaHQgLSB0cmFja0xlZnQ7XG5cbiAgICAvLyBSZWNlc3NlZCBicmFzcyByYWlsXG4gICAgZy5maWxsU3R5bGUoMHgxNDBiMDYsIDAuOTUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHRyYWNrTGVmdCwgdHJhY2tZIC0gMTAsIHRyYWNrVywgMjAsIDEwKTtcbiAgICBnLmxpbmVTdHlsZSgyLCBDT0xPUlMuYnJhc3NNaWQsIDAuOSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCh0cmFja0xlZnQsIHRyYWNrWSAtIDEwLCB0cmFja1csIDIwLCAxMCk7XG5cbiAgICAvLyBMZWZ0ICYgUmlnaHQgZGV0ZW50IHNvY2tldHNcbiAgICBjb25zdCBkcmF3U29ja2V0ID0gKHN4OiBudW1iZXIsIHNlbGVjdGVkOiBib29sZWFuKSA9PiB7XG4gICAgICBnLmZpbGxTdHlsZShzZWxlY3RlZCA/IENPTE9SUy5icmFzc0JyaWdodCA6IENPTE9SUy5tYWhvZ2FueUxpZ2h0LCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZShzeCwgdHJhY2tZLCBzZWxlY3RlZCA/IDggOiA2KTtcbiAgICAgIGcubGluZVN0eWxlKDEuNSwgQ09MT1JTLmJyYXNzQnJpZ2h0LCBzZWxlY3RlZCA/IDEgOiAwLjYpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoc3gsIHRyYWNrWSwgc2VsZWN0ZWQgPyA4IDogNik7XG4gICAgfTtcbiAgICBkcmF3U29ja2V0KHNsb3RCZWZvcmVYLCB0aGlzLmN1cnJlbnRQb3NpdGlvbiA9PT0gJ2JlZm9yZScpO1xuICAgIGRyYXdTb2NrZXQoc2xvdEFmdGVyWCwgdGhpcy5jdXJyZW50UG9zaXRpb24gPT09ICdhZnRlcicpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RnVsY3J1bSgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHNsb3RCZWZvcmVYLCBzbG90QWZ0ZXJYLCB0cmFja1ksIGNvbXBhY3QgfSA9IHRoaXMubWV0cmljcztcbiAgICBjb25zdCBnID0gdGhpcy5mdWxjcnVtR2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBpZiAoY29tcGFjdCkgcmV0dXJuO1xuXG4gICAgY29uc3QgY3ggPSAoc2xvdEJlZm9yZVggKyBzbG90QWZ0ZXJYKSAvIDI7XG4gICAgY29uc3QgYmFzZVkgPSB0cmFja1kgKyAyNTtcbiAgICBjb25zdCBiZWFtSGFsZiA9IDU2O1xuICAgIGNvbnN0IGR4ID0gTWF0aC5jb3ModGhpcy5mdWxjcnVtQW5nbGUpICogYmVhbUhhbGY7XG4gICAgY29uc3QgZHkgPSBNYXRoLnNpbih0aGlzLmZ1bGNydW1BbmdsZSkgKiBiZWFtSGFsZjtcblxuICAgIC8vIEZ1bGNydW0gdHJpYW5nbGUgcGl2b3RcbiAgICBnLmZpbGxTdHlsZSh0aGlzLnJvdW5kU29sdmVkID8gQ09MT1JTLmVtZXJhbGRCcmlnaHQgOiBDT0xPUlMuYnJhc3NNaWQsIDEpO1xuICAgIGcuZmlsbFRyaWFuZ2xlKGN4LCBiYXNlWSAtIDYsIGN4IC0gNywgYmFzZVkgKyA0LCBjeCArIDcsIGJhc2VZICsgNCk7XG5cbiAgICAvLyBCYWxhbmNlIHNjYWxlIGJlYW1cbiAgICBnLmxpbmVTdHlsZSgyLjUsIHRoaXMucm91bmRTb2x2ZWQgPyBDT0xPUlMuZW1lcmFsZEJyaWdodCA6IENPTE9SUy5icmFzc0JyaWdodCwgMC44NSk7XG4gICAgZy5saW5lQmV0d2VlbihjeCAtIGR4LCBiYXNlWSAtIDUgLSBkeSwgY3ggKyBkeCwgYmFzZVkgLSA1ICsgZHkpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VW5sb2NrQnV0dG9uKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnVubG9ja0J0bkJnO1xuICAgIGcuY2xlYXIoKTtcbiAgICBjb25zdCB3ID0gdGhpcy51bmxvY2tCdG5Db250YWluZXIud2lkdGggfHwgMjI0O1xuICAgIGNvbnN0IGggPSB0aGlzLnVubG9ja0J0bkNvbnRhaW5lci5oZWlnaHQgfHwgNDY7XG4gICAgY29uc3QgZmlsbENvbCA9IHRoaXMucm91bmRTb2x2ZWQgPyBDT0xPUlMuYnJhc3NNaWQgOiBDT0xPUlMuZW1lcmFsZE1pZDtcbiAgICBjb25zdCBzdHJva2VDb2wgPSB0aGlzLnJvdW5kU29sdmVkID8gQ09MT1JTLmJyYXNzQnJpZ2h0IDogQ09MT1JTLmVtZXJhbGRCcmlnaHQ7XG5cbiAgICBnLmZpbGxTdHlsZSgweDEyMDkwNCwgMC41KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIgKyAyLCAtaCAvIDIgKyA0LCB3LCBoLCAxMCk7XG4gICAgZy5maWxsU3R5bGUoZmlsbENvbCwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDEwKTtcbiAgICBnLmxpbmVTdHlsZSgyLjUsIHN0cm9rZUNvbCwgMSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTApO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RmVlZGJhY2tTdHJpcCgpOiB2b2lkIHtcbiAgICBjb25zdCB7IGxvY2tDZW50ZXJYLCBsb2NrVywgY29tcGFjdCB9ID0gdGhpcy5tZXRyaWNzO1xuICAgIHRoaXMuZmVlZGJhY2tUZXh0LnNldFRleHQodGhpcy5mZWVkYmFja01lc3NhZ2UpO1xuXG4gICAgY29uc3QgZyA9IHRoaXMuZmVlZGJhY2tCZztcbiAgICBnLmNsZWFyKCk7XG5cbiAgICBjb25zdCBzdHJpcFcgPSBsb2NrVyAtIChjb21wYWN0ID8gMjggOiA0NCk7XG4gICAgY29uc3Qgc3RyaXBIID0gY29tcGFjdCA/IDMwIDogMzg7XG4gICAgY29uc3QgeSA9IHRoaXMuZmVlZGJhY2tUZXh0Lnk7XG5cbiAgICBjb25zdCBiZ0NvbCA9XG4gICAgICB0aGlzLmZlZWRiYWNrVG9uZSA9PT0gJ3N1Y2Nlc3MnXG4gICAgICAgID8gQ09MT1JTLmVtZXJhbGREZWVwXG4gICAgICAgIDogdGhpcy5mZWVkYmFja1RvbmUgPT09ICdlcnJvcidcbiAgICAgICAgICA/IDB4NGQyYTBkXG4gICAgICAgICAgOiAweDMwMWIxMDtcbiAgICBjb25zdCBib3JkZXJDb2wgPVxuICAgICAgdGhpcy5mZWVkYmFja1RvbmUgPT09ICdzdWNjZXNzJ1xuICAgICAgICA/IENPTE9SUy5lbWVyYWxkQnJpZ2h0XG4gICAgICAgIDogdGhpcy5mZWVkYmFja1RvbmUgPT09ICdlcnJvcidcbiAgICAgICAgICA/IENPTE9SUy5hbWJlcldhcm5cbiAgICAgICAgICA6IENPTE9SUy5icmFzc0Rhcms7XG5cbiAgICBnLmZpbGxTdHlsZShiZ0NvbCwgMC45NCk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QobG9ja0NlbnRlclggLSBzdHJpcFcgLyAyLCB5IC0gc3RyaXBIIC8gMiwgc3RyaXBXLCBzdHJpcEgsIDgpO1xuICAgIGcubGluZVN0eWxlKDEuNSwgYm9yZGVyQ29sLCAwLjk1KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGxvY2tDZW50ZXJYIC0gc3RyaXBXIC8gMiwgeSAtIHN0cmlwSCAvIDIsIHN0cmlwVywgc3RyaXBILCA4KTtcblxuICAgIHRoaXMuZmVlZGJhY2tUZXh0LnNldENvbG9yKFxuICAgICAgdGhpcy5mZWVkYmFja1RvbmUgPT09ICdzdWNjZXNzJ1xuICAgICAgICA/ICcjZDlmZmU4J1xuICAgICAgICA6IHRoaXMuZmVlZGJhY2tUb25lID09PSAnZXJyb3InXG4gICAgICAgICAgPyAnI2ZmZTViOCdcbiAgICAgICAgICA6IENPTE9SUy5wYXJjaG1lbnREYXJrLnRvU3RyaW5nKDE2KSA/ICcjZjBkZWMwJyA6IENPTE9SUy5jcmVhbVRleHRcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRUaXRsZU92ZXJsYXkoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3LCBoLCBjb21wYWN0IH0gPSB0aGlzLm1ldHJpY3M7XG4gICAgY29uc3QgcGFydHMgPSB0aGlzLnRpdGxlT3ZlcmxheS5nZXREYXRhKCdwYXJ0cycpO1xuICAgIGlmICghcGFydHMpIHJldHVybjtcblxuICAgIHBhcnRzLmJhY2tkcm9wLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2l6ZSh3LCBoKTtcblxuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4oNjQwLCB3IC0gMzIpO1xuICAgIGNvbnN0IGNhcmRIID0gY29tcGFjdCA/IE1hdGgubWluKDMyMCwgaCAtIDI4KSA6IE1hdGgubWluKDM5MCwgaCAtIDQ4KTtcbiAgICBjb25zdCBjeCA9IHcgLyAyO1xuICAgIGNvbnN0IGN5ID0gaCAvIDI7XG5cbiAgICBjb25zdCBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MgPSBwYXJ0cy5jYXJkR2Z4O1xuICAgIGcuY2xlYXIoKTtcbiAgICBnLmZpbGxTdHlsZShDT0xPUlMubWFob2dhbnlEYXJrLCAwLjk2KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiwgY3kgLSBjYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMTgpO1xuICAgIGcubGluZVN0eWxlKDMuNSwgQ09MT1JTLmJyYXNzTWlkLCAxKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyLCBjeSAtIGNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAxOCk7XG4gICAgZy5saW5lU3R5bGUoMS4yLCBDT0xPUlMuYnJhc3NCcmlnaHQsIDAuNTUpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIgKyA4LCBjeSAtIGNhcmRIIC8gMiArIDgsIGNhcmRXIC0gMTYsIGNhcmRIIC0gMTYsIDEyKTtcblxuICAgIHBhcnRzLmNyZXN0VGV4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEycHgnIDogJzE0cHgnKS5zZXRQb3NpdGlvbihjeCwgY3kgLSBjYXJkSCAqIDAuMzYpO1xuICAgIHBhcnRzLnRpdGxlVGV4dFxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMjhweCcgOiB3IDwgNjQwID8gJzMwcHgnIDogJzQwcHgnKVxuICAgICAgLnNldFdvcmRXcmFwV2lkdGgoY2FyZFcgLSA0MClcbiAgICAgIC5zZXRQb3NpdGlvbihjeCwgY3kgLSBjYXJkSCAqIDAuMTkpO1xuICAgIHBhcnRzLnN1YnRpdGxlVGV4dFxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTRweCcgOiAnMTdweCcpXG4gICAgICAuc2V0V29yZFdyYXBXaWR0aChjYXJkVyAtIDUwKVxuICAgICAgLnNldFBvc2l0aW9uKGN4LCBjeSArIGNhcmRIICogMC4wMik7XG4gICAgcGFydHMucnVsZXNUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4JylcbiAgICAgIC5zZXRXb3JkV3JhcFdpZHRoKGNhcmRXIC0gNDApXG4gICAgICAuc2V0UG9zaXRpb24oY3gsIGN5ICsgY2FyZEggKiAwLjE3KTtcblxuICAgIGNvbnN0IGJ0blcgPSAyMzA7XG4gICAgY29uc3QgYnRuSCA9IGNvbXBhY3QgPyA0OCA6IDU2O1xuICAgIHBhcnRzLnN0YXJ0QnRuLnNldFBvc2l0aW9uKGN4LCBjeSArIGNhcmRIICogMC4zNCkuc2V0U2l6ZShidG5XLCBidG5IKTtcbiAgICBjb25zdCBzYmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyA9IHBhcnRzLnN0YXJ0Qmc7XG4gICAgc2JnLmNsZWFyKCk7XG4gICAgc2JnLmZpbGxTdHlsZShDT0xPUlMuYnJhc3NCcmlnaHQsIDEpO1xuICAgIHNiZy5maWxsUm91bmRlZFJlY3QoLWJ0blcgLyAyLCAtYnRuSCAvIDIsIGJ0blcsIGJ0bkgsIDEyKTtcbiAgICBzYmcubGluZVN0eWxlKDIuNSwgMHhmZmY1ZDQsIDAuOTUpO1xuICAgIHNiZy5zdHJva2VSb3VuZGVkUmVjdCgtYnRuVyAvIDIsIC1idG5IIC8gMiwgYnRuVywgYnRuSCwgMTIpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRHdWlkZU92ZXJsYXkoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3LCBoLCBjb21wYWN0IH0gPSB0aGlzLm1ldHJpY3M7XG4gICAgY29uc3QgcGFydHMgPSB0aGlzLmd1aWRlT3ZlcmxheS5nZXREYXRhKCdwYXJ0cycpO1xuICAgIGlmICghcGFydHMpIHJldHVybjtcblxuICAgIHBhcnRzLmJhY2tkcm9wLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2l6ZSh3LCBoKTtcbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKDU2MCwgdyAtIDMyKTtcbiAgICBjb25zdCBjYXJkSCA9IGNvbXBhY3QgPyBNYXRoLm1pbigzMDAsIGggLSAyNCkgOiAzMzA7XG4gICAgY29uc3QgY3ggPSB3IC8gMjtcbiAgICBjb25zdCBjeSA9IGggLyAyO1xuXG4gICAgY29uc3QgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzID0gcGFydHMuY2FyZEdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgZy5maWxsU3R5bGUoQ09MT1JTLm1haG9nYW55RGFyaywgMC45OCk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE2KTtcbiAgICBnLmxpbmVTdHlsZSgzLCBDT0xPUlMuYnJhc3NNaWQsIDEpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE2KTtcblxuICAgIHBhcnRzLmhlYWRpbmcuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxOHB4JyA6ICcyMnB4Jykuc2V0UG9zaXRpb24oY3gsIGN5IC0gY2FyZEggKiAwLjM2KTtcbiAgICBwYXJ0cy5ib2R5XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxNHB4JyA6ICcxNnB4JylcbiAgICAgIC5zZXRXb3JkV3JhcFdpZHRoKGNhcmRXIC0gNDgpXG4gICAgICAuc2V0UG9zaXRpb24oY3gsIGN5IC0gY2FyZEggKiAwLjAyKTtcblxuICAgIGNvbnN0IGJ3ID0gMTUwO1xuICAgIGNvbnN0IGJoID0gNDQ7XG4gICAgcGFydHMuY2xvc2VCdG4uc2V0UG9zaXRpb24oY3gsIGN5ICsgY2FyZEggKiAwLjM2KS5zZXRTaXplKGJ3LCBiaCk7XG4gICAgY29uc3QgY2JnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MgPSBwYXJ0cy5jbG9zZUJnO1xuICAgIGNiZy5jbGVhcigpO1xuICAgIGNiZy5maWxsU3R5bGUoQ09MT1JTLmJyYXNzQnJpZ2h0LCAxKTtcbiAgICBjYmcuZmlsbFJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgMTApO1xuICAgIGNiZy5saW5lU3R5bGUoMiwgMHhmZmY1ZDQsIDAuOSk7XG4gICAgY2JnLnN0cm9rZVJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgMTApO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRDb21wbGV0ZU92ZXJsYXkoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3LCBoLCBjb21wYWN0IH0gPSB0aGlzLm1ldHJpY3M7XG4gICAgY29uc3QgcGFydHMgPSB0aGlzLmNvbXBsZXRlT3ZlcmxheS5nZXREYXRhKCdwYXJ0cycpO1xuICAgIGlmICghcGFydHMpIHJldHVybjtcblxuICAgIHBhcnRzLmJhY2tkcm9wLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2l6ZSh3LCBoKTtcbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKDYwMCwgdyAtIDMyKTtcbiAgICBjb25zdCBjYXJkSCA9IGNvbXBhY3QgPyBNYXRoLm1pbigzMjAsIGggLSAyNCkgOiAzODA7XG4gICAgY29uc3QgY3ggPSB3IC8gMjtcbiAgICBjb25zdCBjeSA9IGggLyAyO1xuXG4gICAgY29uc3QgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzID0gcGFydHMuY2FyZEdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgZy5maWxsU3R5bGUoQ09MT1JTLm1haG9nYW55RGFyaywgMC45Nyk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE4KTtcbiAgICBnLmxpbmVTdHlsZSgzLjUsIENPTE9SUy5lbWVyYWxkQnJpZ2h0LCAxKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyLCBjeSAtIGNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAxOCk7XG5cbiAgICBjb25zdCByYW5rID1cbiAgICAgIHRoaXMuZmlyc3RUcnlDb3VudCA+PSA5XG4gICAgICAgID8gJ01BU1RFUiBSRUdJU1RSQVInXG4gICAgICAgIDogdGhpcy5maXJzdFRyeUNvdW50ID49IDZcbiAgICAgICAgICA/ICdTRU5JT1IgQVJDSElWSVNUJ1xuICAgICAgICAgIDogJ0pVTklPUiBDVVJBVE9SJztcblxuICAgIHBhcnRzLmJhZGdlVGV4dC5zZXRUZXh0KHJhbmspLnNldFBvc2l0aW9uKGN4LCBjeSAtIGNhcmRIICogMC4zNyk7XG4gICAgcGFydHMuaGVhZGluZy5zZXRGb250U2l6ZShjb21wYWN0ID8gJzI2cHgnIDogJzM0cHgnKS5zZXRQb3NpdGlvbihjeCwgY3kgLSBjYXJkSCAqIDAuMjIpO1xuICAgIHBhcnRzLnN0YXRzVGV4dFxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTVweCcgOiAnMTlweCcpXG4gICAgICAuc2V0VGV4dChcbiAgICAgICAgYEFydGlmYWN0cyBDYXRhbG9nZWQ6ICR7Uk9VTkRTLmxlbmd0aH0gLyAke1JPVU5EUy5sZW5ndGh9XFxuRmlyc3QtVHJ5IFN0YW1wczogJHt0aGlzLmZpcnN0VHJ5Q291bnR9IC8gJHtST1VORFMubGVuZ3RofSAgIFx1MjAyMiAgIFNjb3JlOiAke3RoaXMuc2NvcmV9YFxuICAgICAgKVxuICAgICAgLnNldFBvc2l0aW9uKGN4LCBjeSAtIGNhcmRIICogMC4wMSk7XG4gICAgcGFydHMuc3VtbWFyeVRleHRcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnKVxuICAgICAgLnNldFdvcmRXcmFwV2lkdGgoY2FyZFcgLSA0NClcbiAgICAgIC5zZXRQb3NpdGlvbihjeCwgY3kgKyBjYXJkSCAqIDAuMTcpO1xuXG4gICAgY29uc3QgYncgPSAyMjA7XG4gICAgY29uc3QgYmggPSBjb21wYWN0ID8gNDYgOiA1NDtcbiAgICBwYXJ0cy5yZXBsYXlCdG4uc2V0UG9zaXRpb24oY3gsIGN5ICsgY2FyZEggKiAwLjM1KS5zZXRTaXplKGJ3LCBiaCk7XG4gICAgY29uc3QgcmJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MgPSBwYXJ0cy5yZXBsYXlCZztcbiAgICByYmcuY2xlYXIoKTtcbiAgICByYmcuZmlsbFN0eWxlKENPTE9SUy5icmFzc0JyaWdodCwgMSk7XG4gICAgcmJnLmZpbGxSb3VuZGVkUmVjdCgtYncgLyAyLCAtYmggLyAyLCBidywgYmgsIDEyKTtcbiAgICByYmcubGluZVN0eWxlKDIuNSwgMHhmZmY1ZDQsIDAuOTUpO1xuICAgIHJiZy5zdHJva2VSb3VuZGVkUmVjdCgtYncgLyAyLCAtYmggLyAyLCBidywgYmgsIDEyKTtcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gRlJBTUUgVVBEQVRFIChJRExFIEFOSU1BVElPTlMsIEZVTENSVU0sIFBBUlRJQ0xFUywgSEFSRFdBUkUgR0FNRVBBRClcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGEgLyAxMDAwKTtcbiAgICB0aGlzLmFuaW1UaW1lICs9IGR0O1xuXG4gICAgLy8gR2VudGxlIGZsb2F0aW5nIGR1c3QgbW90ZXNcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5kdXN0TW90ZXMpIHtcbiAgICAgIG0uYmFzZVkgLT0gbS5zcGVlZFkgKiBkdDtcbiAgICAgIGlmIChtLmJhc2VZIDwgLTEwKSB7XG4gICAgICAgIG0uYmFzZVkgPSB0aGlzLm1ldHJpY3MuaCArIDEwO1xuICAgICAgICBtLmJhc2VYID0gUGhhc2VyLk1hdGguQmV0d2VlbigzMCwgTWF0aC5tYXgoMTIwLCB0aGlzLm1ldHJpY3MudyAtIDMwKSk7XG4gICAgICB9XG4gICAgICBtLmdmeC54ID0gbS5iYXNlWCArIE1hdGguc2luKHRoaXMuYW5pbVRpbWUgKiAwLjkgKyBtLnBoYXNlKSAqIG0uZHJpZnRBbXA7XG4gICAgICBtLmdmeC55ID0gbS5iYXNlWTtcbiAgICB9XG5cbiAgICAvLyBHZW50bGUgaWRsZSBicmVhdGhpbmcgYm9iIG9uIG93bmVyIHNwcml0ZXMgYW5kIGFydGlmYWN0XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLm93bmVyU3ByaXRlcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3Qgc3ByID0gdGhpcy5vd25lclNwcml0ZXNbaV07XG4gICAgICBjb25zdCBib2IgPSBNYXRoLnNpbih0aGlzLmFuaW1UaW1lICogMi40ICsgaSAqIDEuMTUpICogMi40O1xuICAgICAgc3ByLnkgPSB0aGlzLm93bmVyQmFzZVlzW2ldICsgYm9iO1xuICAgIH1cbiAgICBpZiAodGhpcy5hcnRpZmFjdFNwcml0ZSkge1xuICAgICAgdGhpcy5hcnRpZmFjdFNwcml0ZS55ID0gdGhpcy5hcnRpZmFjdEJhc2VZICsgTWF0aC5zaW4odGhpcy5hbmltVGltZSAqIDEuOSkgKiAzLjU7XG4gICAgfVxuXG4gICAgLy8gU21vb3RoIGZ1bGNydW0gdGlsdCBpbnRlcnBvbGF0aW9uXG4gICAgaWYgKE1hdGguYWJzKHRoaXMuZnVsY3J1bUFuZ2xlIC0gdGhpcy50YXJnZXRGdWxjcnVtQW5nbGUpID4gMC4wMDEpIHtcbiAgICAgIHRoaXMuZnVsY3J1bUFuZ2xlID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuZnVsY3J1bUFuZ2xlLCB0aGlzLnRhcmdldEZ1bGNydW1BbmdsZSwgTWF0aC5taW4oMSwgZHQgKiAxMikpO1xuICAgICAgdGhpcy5kcmF3RnVsY3J1bSgpO1xuICAgIH1cblxuICAgIC8vIEdvbGRlbiB2ZXJpZmljYXRpb24gc3BhcmtsZXNcbiAgICBpZiAodGhpcy5zcGFya2xlcy5sZW5ndGggPiAwKSB7XG4gICAgICB0aGlzLnNwYXJrbGVHZnguY2xlYXIoKTtcbiAgICAgIGZvciAobGV0IGkgPSB0aGlzLnNwYXJrbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICAgIGNvbnN0IHAgPSB0aGlzLnNwYXJrbGVzW2ldO1xuICAgICAgICBwLmxpZmUgKz0gZHQ7XG4gICAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgICAgdGhpcy5zcGFya2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH1cbiAgICAgICAgcC52eSArPSAxODAgKiBkdDtcbiAgICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgICAgY29uc3QgYWxwaGEgPSAxIC0gcC5saWZlIC8gcC5tYXhMaWZlO1xuICAgICAgICB0aGlzLnNwYXJrbGVHZnguZmlsbFN0eWxlKHAuY29sb3IsIGFscGhhKTtcbiAgICAgICAgdGhpcy5zcGFya2xlR2Z4LmZpbGxDaXJjbGUocC54LCBwLnksIHAuc2l6ZSAqICgwLjUgKyAwLjUgKiBhbHBoYSkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEhhcmR3YXJlIGdhbWVwYWQgcG9sbGluZ1xuICAgIHRoaXMucG9sbEhhcmR3YXJlR2FtZXBhZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsSGFyZHdhcmVHYW1lcGFkKCk6IHZvaWQge1xuICAgIGlmICh0eXBlb2YgbmF2aWdhdG9yID09PSAndW5kZWZpbmVkJyB8fCAhbmF2aWdhdG9yLmdldEdhbWVwYWRzKSByZXR1cm47XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpO1xuICAgIGNvbnN0IHBhZCA9IHBhZHMgPyBwYWRzWzBdIDogbnVsbDtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgbGVmdCA9IChwYWQuYXhlc1swXSA/PyAwKSA8IC0wLjUgfHwgQm9vbGVhbihwYWQuYnV0dG9uc1sxNF0/LnByZXNzZWQpO1xuICAgIGNvbnN0IHJpZ2h0ID0gKHBhZC5heGVzWzBdID8/IDApID4gMC41IHx8IEJvb2xlYW4ocGFkLmJ1dHRvbnNbMTVdPy5wcmVzc2VkKTtcbiAgICBjb25zdCBjb25maXJtID0gQm9vbGVhbihwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCk7XG5cbiAgICBpZiAobGVmdCAmJiAhdGhpcy5ncFByZXZMZWZ0ICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMucm91bmRTb2x2ZWQpIHtcbiAgICAgIHRoaXMuc2V0QXBvc3Ryb3BoZVBvc2l0aW9uKCdiZWZvcmUnLCB0cnVlKTtcbiAgICB9XG4gICAgaWYgKHJpZ2h0ICYmICF0aGlzLmdwUHJldlJpZ2h0ICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMucm91bmRTb2x2ZWQpIHtcbiAgICAgIHRoaXMuc2V0QXBvc3Ryb3BoZVBvc2l0aW9uKCdhZnRlcicsIHRydWUpO1xuICAgIH1cbiAgICBpZiAoY29uZmlybSAmJiAhdGhpcy5ncFByZXZDb25maXJtKSB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgdGhpcy5zdGFydFBsYXlGcm9tVGl0bGUoKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgdGhpcy5yZXN0YXJ0VmF1bHQoKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICBpZiAodGhpcy5yb3VuZFNvbHZlZCkge1xuICAgICAgICAgIHRoaXMuYWR2YW5jZVRvTmV4dFJvdW5kKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zdWJtaXRDdXJyZW50UGxhY2VtZW50KCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmdwUHJldkxlZnQgPSBsZWZ0O1xuICAgIHRoaXMuZ3BQcmV2UmlnaHQgPSByaWdodDtcbiAgICB0aGlzLmdwUHJldkNvbmZpcm0gPSBjb25maXJtO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQ0VaLE1BQU0sZ0JBQThDO0FBQUEsSUFDekQsY0FBYyxFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUssTUFBTSxDQUFDLElBQUksS0FBSyxLQUFLLEdBQUcsRUFBRTtBQUFBLElBQzFELHVCQUF1QixFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUssTUFBTSxDQUFDLEtBQUssS0FBSyxLQUFLLEdBQUcsRUFBRTtBQUFBLElBQ3BFLG1CQUFtQixFQUFFLEdBQUcsS0FBSyxHQUFHLEtBQUssTUFBTSxDQUFDLElBQUksS0FBSyxLQUFLLEdBQUcsRUFBRTtBQUFBLElBQy9ELGNBQWMsRUFBRSxHQUFHLEtBQUssR0FBRyxLQUFLLE1BQU0sQ0FBQyxLQUFLLElBQUksS0FBSyxHQUFHLEVBQUU7QUFBQSxJQUMxRCxZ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UUFBUTtBQUFBLElBQ1IsT0FBTztBQUFBLElBQ1AsT0FBTztBQUFBLElBQ1AsWUFBWTtBQUFBLElBQ1osYUFBYSxPQUFPO0FBQUEsSUFDcEIsaUJBQWlCO0FBQUEsSUFDakIsZUFBZTtBQUFBLElBQ2YsaUJBQWlCO0FBQUEsSUFDakIsYUFBYTtBQUFBLElBQ2IsT0FBTztBQUFBLElBQ1AsUUFBUSxFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUcsVUFBVSxRQUFRO0FBQUEsRUFDMUM7QUFFQSxNQUFNLFNBQXFCO0FBQUEsSUFDekIsSUFBSSxRQUF3QjtBQUMxQixZQUFNLFFBQVEsY0FBYztBQUM1QixhQUFPLFFBQVEsTUFBTSxlQUFlLElBQUk7QUFBQSxJQUMxQztBQUFBLElBQ0EsSUFBSSxTQUF1QjtBQUN6QixZQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELFlBQU0sT0FBUSxVQUFVLE1BQVE7QUFDaEMsZUFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsYUFBSyxLQUFLLFlBQVksSUFBSSxJQUFJLElBQUksTUFBTSxJQUFJO0FBQUEsTUFDOUM7QUFBQSxJQUNGO0FBQUEsSUFDQSxRQUFjO0FBQ1osWUFBTSxRQUFRLGNBQWM7QUFDNUIsVUFBSSxNQUFPLE9BQU0sTUFBTSxNQUFNO0FBQUEsSUFDL0I7QUFBQSxJQUNBLFNBQWU7QUFDYixZQUFNLFFBQVEsY0FBYztBQUM1QixVQUFJLE1BQU8sT0FBTSxNQUFNLE9BQU87QUFBQSxJQUNoQztBQUFBLElBQ0EsWUFBa0I7QUFDaEIsWUFBTSxRQUFRLGNBQWM7QUFDNUIsVUFBSSxNQUFPLE9BQU0sbUJBQW1CO0FBQUEsSUFDdEM7QUFBQSxJQUNBLFlBQVksS0FBK0I7QUFDekMsWUFBTSxRQUFRLGNBQWM7QUFDNUIsVUFBSSxNQUFPLE9BQU0sc0JBQXNCLEtBQUssSUFBSTtBQUFBLElBQ2xEO0FBQUEsSUFDQSxnQkFBc0I7QUFDcEIsWUFBTSxRQUFRLGNBQWM7QUFDNUIsVUFBSSxNQUFPLE9BQU0sdUJBQXVCO0FBQUEsSUFDMUM7QUFBQSxJQUNBLGNBQW9CO0FBQ2xCLFlBQU0sUUFBUSxjQUFjO0FBQzVCLFVBQUksTUFBTyxPQUFNLGFBQWE7QUFBQSxJQUNoQztBQUFBLEVBQ0Y7QUFFQSxTQUFPLE9BQU87IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
