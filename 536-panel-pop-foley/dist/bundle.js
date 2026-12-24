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

  // ../tmp/pf-build-phaser-shim-qYnk47/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-qYnk47/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      this.load.image("studio_bg", "assets/backgrounds/studio_bg.png");
      this.load.image("panel_hero_lightning", "assets/panels/hero_lightning.png");
      this.load.image("panel_hero_whoosh", "assets/panels/hero_whoosh.png");
      this.load.image("panel_hero_boing", "assets/panels/hero_boing.png");
      this.load.image("panel_kitchen_sizzle", "assets/panels/kitchen_sizzle.png");
      this.load.image("panel_kitchen_splash", "assets/panels/kitchen_splash.png");
      this.load.image("panel_space_bg", "assets/panels/space_bg.png");
      this.load.image("panel_jungle_bg", "assets/panels/jungle_bg.png");
      this.load.image("burst_yellow", "assets/sprites/burst_yellow.png");
      this.load.image("burst_magenta", "assets/sprites/burst_magenta.png");
      this.load.image("burst_cyan", "assets/sprites/burst_cyan.png");
      this.load.image("act_lightning", "assets/sprites/act_lightning.png");
      this.load.image("act_whoosh", "assets/sprites/act_whoosh.png");
      this.load.image("act_boing", "assets/sprites/act_boing.png");
      this.load.image("act_sizzle", "assets/sprites/act_sizzle.png");
      this.load.image("act_kitchen_splash", "assets/sprites/act_kitchen_splash.png");
      this.load.image("act_pop", "assets/sprites/act_pop.png");
      this.load.image("act_zap", "assets/sprites/act_zap.png");
      this.load.image("act_kaboom", "assets/sprites/act_kaboom.png");
      this.load.image("act_clang", "assets/sprites/act_clang.png");
      this.load.image("act_roar", "assets/sprites/act_roar.png");
      this.load.image("act_buzz", "assets/sprites/act_buzz.png");
      this.load.image("act_jungle_splash", "assets/sprites/act_jungle_splash.png");
    }
    create() {
      const go = () => {
        this.scene.start("StudioScene");
      };
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(go).catch(go);
      } else {
        go();
      }
    }
  };

  // src/scenes/StudioScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/data/issues.ts
  var COMIC_ISSUES = [
    {
      id: "heroic-rescue",
      number: 1,
      title: "HEROIC RESCUE",
      tagline: "Issue #1: Rooftop Storm & Super Save!",
      accentColor: 16770560,
      panels: [
        {
          id: "hero-1",
          actionLabel: "Lightning Strike",
          bgKey: "panel_hero_lightning",
          spriteKey: "act_lightning",
          motion: "lightning",
          foleyId: "crackle",
          foleyText: "CRACKLE!",
          burstStyle: "burst_yellow",
          targetLetter: "C",
          alliterationWords: ["Crackling", "Crazy", "Clouds!"],
          distractorWords: ["Misty", "Quiet"]
        },
        {
          id: "hero-2",
          actionLabel: "Super Cape Dash",
          bgKey: "panel_hero_whoosh",
          spriteKey: "act_whoosh",
          motion: "fly",
          foleyId: "whoosh",
          foleyText: "WHOOSH!",
          burstStyle: "burst_cyan",
          targetLetter: "W",
          alliterationWords: ["Wild", "Windy", "Whoosh!"],
          distractorWords: ["Sleepy", "Tiny"]
        },
        {
          id: "hero-3",
          actionLabel: "Spring Bounce",
          bgKey: "panel_hero_boing",
          spriteKey: "act_boing",
          motion: "bounce",
          foleyId: "boing",
          foleyText: "BOING!",
          burstStyle: "burst_magenta",
          targetLetter: "B",
          alliterationWords: ["Big", "Bouncy", "Bounce!"],
          distractorWords: ["Flat", "Heavy"]
        }
      ],
      distractorBurst: {
        foleyId: "sizzle",
        foleyText: "SIZZLE!",
        burstStyle: "burst_yellow"
      }
    },
    {
      id: "kitchen-chaos",
      number: 2,
      title: "KITCHEN CHAOS",
      tagline: "Issue #2: Breakfast Gone Wild!",
      accentColor: 16719482,
      panels: [
        {
          id: "kitchen-1",
          actionLabel: "Hot Skillet",
          bgKey: "panel_kitchen_sizzle",
          spriteKey: "act_sizzle",
          motion: "sizzle",
          foleyId: "sizzle",
          foleyText: "SIZZLE!",
          burstStyle: "burst_yellow",
          targetLetter: "S",
          alliterationWords: ["Silly", "Sizzling", "Sausages!"],
          distractorWords: ["Frozen", "Bumpy"]
        },
        {
          id: "kitchen-2",
          actionLabel: "Soup Splash",
          bgKey: "panel_kitchen_splash",
          spriteKey: "act_kitchen_splash",
          motion: "splash",
          foleyId: "splash",
          foleyText: "SPLASH!",
          burstStyle: "burst_cyan",
          targetLetter: "D",
          alliterationWords: ["Drippy", "Drenching", "Drops!"],
          distractorWords: ["Neat", "Crispy"]
        },
        {
          id: "kitchen-3",
          actionLabel: "Flying Toast",
          bgKey: "panel_kitchen_sizzle",
          spriteKey: "act_pop",
          motion: "pop",
          foleyId: "pop",
          foleyText: "POP!",
          burstStyle: "burst_magenta",
          targetLetter: "T",
          alliterationWords: ["Toasty", "Tumbling", "Toast!"],
          distractorWords: ["Soggy", "Calm"]
        }
      ],
      distractorBurst: {
        foleyId: "zap",
        foleyText: "ZAP!",
        burstStyle: "burst_cyan"
      }
    },
    {
      id: "space-blasters",
      number: 3,
      title: "SPACE BLASTERS",
      tagline: "Issue #3: Cosmic Ray & Rocket Rumble!",
      accentColor: 58879,
      panels: [
        {
          id: "space-1",
          actionLabel: "Laser Raygun",
          bgKey: "panel_space_bg",
          spriteKey: "act_zap",
          motion: "zap",
          foleyId: "zap",
          foleyText: "ZAP!",
          burstStyle: "burst_cyan",
          targetLetter: "Z",
          alliterationWords: ["Zippy", "Zapping", "Zingers!"],
          distractorWords: ["Fluffy", "Slow"]
        },
        {
          id: "space-2",
          actionLabel: "Rocket Blastoff",
          bgKey: "panel_space_bg",
          spriteKey: "act_kaboom",
          motion: "rocket",
          foleyId: "kaboom",
          foleyText: "KABOOM!",
          burstStyle: "burst_magenta",
          targetLetter: "R",
          alliterationWords: ["Roaring", "Rocket", "Rumble!"],
          distractorWords: ["Gentle", "Silent"]
        },
        {
          id: "space-3",
          actionLabel: "Bumping Robot",
          bgKey: "panel_space_bg",
          spriteKey: "act_clang",
          motion: "wobble",
          foleyId: "clang",
          foleyText: "CLANG!",
          burstStyle: "burst_yellow",
          targetLetter: "C",
          alliterationWords: ["Clanky", "Clumsy", "Clang!"],
          distractorWords: ["Soft", "Velvet"]
        }
      ],
      distractorBurst: {
        foleyId: "splash",
        foleyText: "SPLASH!",
        burstStyle: "burst_cyan"
      }
    },
    {
      id: "jungle-dash",
      number: 4,
      title: "JUNGLE DASH",
      tagline: "Issue #4: Wild Roars & River Waves!",
      accentColor: 6487885,
      panels: [
        {
          id: "jungle-1",
          actionLabel: "Mighty Lion",
          bgKey: "panel_jungle_bg",
          spriteKey: "act_roar",
          motion: "roar",
          foleyId: "roar",
          foleyText: "ROAR!",
          burstStyle: "burst_magenta",
          targetLetter: "L",
          alliterationWords: ["Loud", "Leaping", "Lion!"],
          distractorWords: ["Shy", "Quiet"]
        },
        {
          id: "jungle-2",
          actionLabel: "Bee Swarm",
          bgKey: "panel_jungle_bg",
          spriteKey: "act_buzz",
          motion: "buzz",
          foleyId: "buzz",
          foleyText: "BUZZ!",
          burstStyle: "burst_yellow",
          targetLetter: "B",
          alliterationWords: ["Busy", "Buzzing", "Bees!"],
          distractorWords: ["Lazy", "Still"]
        },
        {
          id: "jungle-3",
          actionLabel: "River Cannonball",
          bgKey: "panel_jungle_bg",
          spriteKey: "act_jungle_splash",
          motion: "cannonball",
          foleyId: "splash",
          foleyText: "SPLASH!",
          burstStyle: "burst_cyan",
          targetLetter: "R",
          alliterationWords: ["Rushing", "River", "Ripples!"],
          distractorWords: ["Dusty", "Dry"]
        }
      ],
      distractorBurst: {
        foleyId: "clang",
        foleyText: "CLANG!",
        burstStyle: "burst_yellow"
      }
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

  // src/audio/foleySynth.ts
  var FoleyAudioEngine = class {
    audio;
    noiseBuffer = null;
    bgmLoaded = false;
    bgmStarted = false;
    speechTimer = null;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.24,
        sfxVolume: 0.85,
        muteStorageKey: "panel_pop_foley_muted"
      });
    }
    async initAndUnlock() {
      this.audio.unlock();
      if (!this.bgmLoaded) {
        this.bgmLoaded = true;
        try {
          await this.audio.load({ bgm_studio: "assets/audio/bgm_studio.mp3" });
        } catch {
        }
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm_studio", { loop: true, fadeMs: 450 });
      }
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      if (muted) {
        this.stopSpeech();
      }
      return muted;
    }
    getCtxAndBus() {
      if (this.audio.isMuted()) return null;
      this.audio.unlock();
      const ctx = this.audio.context;
      const bus = this.audio.sfxGain;
      if (!ctx || !bus) return null;
      return { ctx, bus };
    }
    getNoiseBuffer(ctx) {
      if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
        return this.noiseBuffer;
      }
      const length = ctx.sampleRate * 1.2;
      const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
      return buffer;
    }
    playUiPick() {
      const ab = this.getCtxAndBus();
      if (!ab) return;
      const { ctx, bus } = ab;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(380, now);
      osc.frequency.exponentialRampToValueAtTime(640, now + 0.07);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.08);
      osc.connect(gain).connect(bus);
      osc.start(now);
      osc.stop(now + 0.09);
    }
    playUiSnap() {
      const ab = this.getCtxAndBus();
      if (!ab) return;
      const { ctx, bus } = ab;
      const now = ctx.currentTime;
      const notes = [523.25, 783.99];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now + idx * 0.045);
        gain.gain.setValueAtTime(0.24, now + idx * 0.045);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + idx * 0.045 + 0.13);
        osc.connect(gain).connect(bus);
        osc.start(now + idx * 0.045);
        osc.stop(now + idx * 0.045 + 0.14);
      });
    }
    playBonk() {
      const ab = this.getCtxAndBus();
      if (!ab) return;
      const { ctx, bus } = ab;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(105, now + 0.12);
      osc.frequency.exponentialRampToValueAtTime(145, now + 0.18);
      osc.frequency.exponentialRampToValueAtTime(90, now + 0.28);
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.29);
      osc.connect(gain).connect(bus);
      osc.start(now);
      osc.stop(now + 0.3);
    }
    playEnergizeChord() {
      const ab = this.getCtxAndBus();
      if (!ab) return;
      const { ctx, bus } = ab;
      const now = ctx.currentTime;
      const chord = [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(2400, now + i * 0.04);
        osc.frequency.setValueAtTime(freq, now + i * 0.04);
        gain.gain.setValueAtTime(0.14, now + i * 0.04);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + i * 0.04 + 0.38);
        osc.connect(filter).connect(gain).connect(bus);
        osc.start(now + i * 0.04);
        osc.stop(now + i * 0.04 + 0.4);
      });
    }
    playIssueFanfare() {
      const ab = this.getCtxAndBus();
      if (!ab) return;
      const { ctx, bus } = ab;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((freq, i) => {
        const t = now + i * 0.085;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(0.26, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.32);
        osc.connect(gain).connect(bus);
        osc.start(t);
        osc.stop(t + 0.34);
      });
    }
    playFoley(id) {
      const ab = this.getCtxAndBus();
      if (!ab) return;
      const { ctx, bus } = ab;
      const now = ctx.currentTime;
      switch (id) {
        case "crackle": {
          for (let i = 0; i < 6; i++) {
            const t = now + i * 0.055 + Math.random() * 0.02;
            const src = ctx.createBufferSource();
            src.buffer = this.getNoiseBuffer(ctx);
            const hp = ctx.createBiquadFilter();
            hp.type = "highpass";
            hp.frequency.setValueAtTime(2200 + Math.random() * 1600, t);
            const g = ctx.createGain();
            g.gain.setValueAtTime(0.32, t);
            g.gain.exponentialRampToValueAtTime(1e-3, t + 0.045);
            src.connect(hp).connect(g).connect(bus);
            src.start(t);
            src.stop(t + 0.05);
          }
          const sub = ctx.createOscillator();
          const sg = ctx.createGain();
          sub.type = "sawtooth";
          sub.frequency.setValueAtTime(95, now);
          sub.frequency.exponentialRampToValueAtTime(38, now + 0.36);
          sg.gain.setValueAtTime(0.2, now);
          sg.gain.exponentialRampToValueAtTime(1e-3, now + 0.38);
          sub.connect(sg).connect(bus);
          sub.start(now);
          sub.stop(now + 0.4);
          break;
        }
        case "whoosh": {
          const src = ctx.createBufferSource();
          src.buffer = this.getNoiseBuffer(ctx);
          const bp = ctx.createBiquadFilter();
          bp.type = "bandpass";
          bp.Q.setValueAtTime(2.6, now);
          bp.frequency.setValueAtTime(240, now);
          bp.frequency.exponentialRampToValueAtTime(2400, now + 0.16);
          bp.frequency.exponentialRampToValueAtTime(280, now + 0.48);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.01, now);
          g.gain.linearRampToValueAtTime(0.45, now + 0.15);
          g.gain.exponentialRampToValueAtTime(1e-3, now + 0.5);
          src.connect(bp).connect(g).connect(bus);
          src.start(now);
          src.stop(now + 0.52);
          break;
        }
        case "boing": {
          const osc = ctx.createOscillator();
          const lfo = ctx.createOscillator();
          const lfoGain = ctx.createGain();
          const g = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(140, now);
          osc.frequency.exponentialRampToValueAtTime(420, now + 0.24);
          osc.frequency.exponentialRampToValueAtTime(280, now + 0.52);
          lfo.frequency.setValueAtTime(18, now);
          lfoGain.gain.setValueAtTime(55, now);
          lfoGain.gain.exponentialRampToValueAtTime(8, now + 0.5);
          lfo.connect(lfoGain).connect(osc.frequency);
          g.gain.setValueAtTime(0.36, now);
          g.gain.exponentialRampToValueAtTime(1e-3, now + 0.54);
          osc.connect(g).connect(bus);
          osc.start(now);
          lfo.start(now);
          osc.stop(now + 0.55);
          lfo.stop(now + 0.55);
          break;
        }
        case "sizzle": {
          const src = ctx.createBufferSource();
          src.buffer = this.getNoiseBuffer(ctx);
          const hp = ctx.createBiquadFilter();
          hp.type = "highpass";
          hp.frequency.setValueAtTime(3800, now);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.28, now);
          g.gain.linearRampToValueAtTime(0.22, now + 0.32);
          g.gain.exponentialRampToValueAtTime(1e-3, now + 0.65);
          src.connect(hp).connect(g).connect(bus);
          src.start(now);
          src.stop(now + 0.68);
          for (let i = 0; i < 4; i++) {
            const t = now + 0.07 + i * 0.12;
            const p = ctx.createOscillator();
            const pg = ctx.createGain();
            p.frequency.setValueAtTime(900 + Math.random() * 700, t);
            p.frequency.exponentialRampToValueAtTime(200, t + 0.025);
            pg.gain.setValueAtTime(0.14, t);
            pg.gain.exponentialRampToValueAtTime(1e-3, t + 0.03);
            p.connect(pg).connect(bus);
            p.start(t);
            p.stop(t + 0.032);
          }
          break;
        }
        case "splash": {
          const plop = ctx.createOscillator();
          const pg = ctx.createGain();
          plop.type = "sine";
          plop.frequency.setValueAtTime(240, now);
          plop.frequency.exponentialRampToValueAtTime(620, now + 0.09);
          pg.gain.setValueAtTime(0.26, now);
          pg.gain.exponentialRampToValueAtTime(1e-3, now + 0.11);
          plop.connect(pg).connect(bus);
          plop.start(now);
          plop.stop(now + 0.12);
          const src = ctx.createBufferSource();
          src.buffer = this.getNoiseBuffer(ctx);
          const bp = ctx.createBiquadFilter();
          bp.type = "bandpass";
          bp.Q.setValueAtTime(1.4, now);
          bp.frequency.setValueAtTime(1400, now);
          bp.frequency.exponentialRampToValueAtTime(520, now + 0.45);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.38, now + 0.02);
          g.gain.exponentialRampToValueAtTime(1e-3, now + 0.48);
          src.connect(bp).connect(g).connect(bus);
          src.start(now + 0.02);
          src.stop(now + 0.5);
          break;
        }
        case "pop": {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(170, now);
          osc.frequency.exponentialRampToValueAtTime(760, now + 0.06);
          g.gain.setValueAtTime(0.42, now);
          g.gain.exponentialRampToValueAtTime(1e-3, now + 0.09);
          osc.connect(g).connect(bus);
          osc.start(now);
          osc.stop(now + 0.1);
          const ping = ctx.createOscillator();
          const pg = ctx.createGain();
          ping.type = "triangle";
          ping.frequency.setValueAtTime(1180, now + 0.05);
          pg.gain.setValueAtTime(0.18, now + 0.05);
          pg.gain.exponentialRampToValueAtTime(1e-3, now + 0.24);
          ping.connect(pg).connect(bus);
          ping.start(now + 0.05);
          ping.stop(now + 0.26);
          break;
        }
        case "zap": {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(1950, now);
          osc.frequency.exponentialRampToValueAtTime(190, now + 0.24);
          g.gain.setValueAtTime(0.28, now);
          g.gain.exponentialRampToValueAtTime(1e-3, now + 0.26);
          osc.connect(g).connect(bus);
          osc.start(now);
          osc.stop(now + 0.28);
          break;
        }
        case "kaboom": {
          const sub = ctx.createOscillator();
          const sg = ctx.createGain();
          sub.type = "sine";
          sub.frequency.setValueAtTime(140, now);
          sub.frequency.exponentialRampToValueAtTime(34, now + 0.45);
          sg.gain.setValueAtTime(0.46, now);
          sg.gain.exponentialRampToValueAtTime(1e-3, now + 0.48);
          sub.connect(sg).connect(bus);
          sub.start(now);
          sub.stop(now + 0.5);
          const src = ctx.createBufferSource();
          src.buffer = this.getNoiseBuffer(ctx);
          const lp = ctx.createBiquadFilter();
          lp.type = "lowpass";
          lp.frequency.setValueAtTime(950, now);
          lp.frequency.exponentialRampToValueAtTime(160, now + 0.55);
          const ng = ctx.createGain();
          ng.gain.setValueAtTime(0.42, now);
          ng.gain.exponentialRampToValueAtTime(1e-3, now + 0.58);
          src.connect(lp).connect(ng).connect(bus);
          src.start(now);
          src.stop(now + 0.6);
          break;
        }
        case "clang": {
          const partials = [310, 487, 792, 1245];
          partials.forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = i % 2 === 0 ? "square" : "triangle";
            osc.frequency.setValueAtTime(freq, now);
            g.gain.setValueAtTime(0.16 / (i + 1) + 0.05, now);
            g.gain.exponentialRampToValueAtTime(1e-3, now + 0.42 - i * 0.06);
            osc.connect(g).connect(bus);
            osc.start(now);
            osc.stop(now + 0.44);
          });
          break;
        }
        case "roar": {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(165, now);
          osc.frequency.exponentialRampToValueAtTime(88, now + 0.48);
          const bp = ctx.createBiquadFilter();
          bp.type = "bandpass";
          bp.frequency.setValueAtTime(420, now);
          bp.Q.setValueAtTime(2, now);
          g.gain.setValueAtTime(0.36, now);
          g.gain.exponentialRampToValueAtTime(1e-3, now + 0.52);
          osc.connect(bp).connect(g).connect(bus);
          osc.start(now);
          osc.stop(now + 0.54);
          const src = ctx.createBufferSource();
          src.buffer = this.getNoiseBuffer(ctx);
          const nbp = ctx.createBiquadFilter();
          nbp.type = "bandpass";
          nbp.frequency.setValueAtTime(650, now);
          const ng = ctx.createGain();
          ng.gain.setValueAtTime(0.24, now);
          ng.gain.exponentialRampToValueAtTime(1e-3, now + 0.5);
          src.connect(nbp).connect(ng).connect(bus);
          src.start(now);
          src.stop(now + 0.52);
          break;
        }
        case "buzz": {
          [185, 193].forEach((freq) => {
            const osc = ctx.createOscillator();
            const g = ctx.createGain();
            osc.type = "sawtooth";
            osc.frequency.setValueAtTime(freq, now);
            osc.frequency.linearRampToValueAtTime(freq * 1.12, now + 0.22);
            osc.frequency.linearRampToValueAtTime(freq * 0.94, now + 0.46);
            const bp = ctx.createBiquadFilter();
            bp.type = "bandpass";
            bp.frequency.setValueAtTime(900, now);
            g.gain.setValueAtTime(0.16, now);
            g.gain.exponentialRampToValueAtTime(1e-3, now + 0.48);
            osc.connect(bp).connect(g).connect(bus);
            osc.start(now);
            osc.stop(now + 0.5);
          });
          break;
        }
      }
    }
    stopSpeech() {
      if (this.speechTimer !== null) {
        window.clearTimeout(this.speechTimer);
        this.speechTimer = null;
      }
      try {
        if (typeof window !== "undefined" && "speechSynthesis" in window) {
          window.speechSynthesis.cancel();
        }
      } catch {
      }
    }
    speakHeadline(foleyText, headline, onDone) {
      this.stopSpeech();
      let finished = false;
      const finishOnce = () => {
        if (finished) return;
        finished = true;
        if (this.speechTimer !== null) {
          window.clearTimeout(this.speechTimer);
          this.speechTimer = null;
        }
        onDone?.();
      };
      this.speechTimer = window.setTimeout(finishOnce, 2100);
      if (this.audio.isMuted()) {
        return;
      }
      try {
        if (typeof window !== "undefined" && "speechSynthesis" in window) {
          const cleanFoley = foleyText.replace(/!/g, "");
          const utter = new SpeechSynthesisUtterance(`${cleanFoley}! ${headline}`);
          utter.lang = "en-US";
          utter.rate = 1.04;
          utter.pitch = 1.12;
          utter.volume = 0.95;
          utter.onend = () => {
            window.setTimeout(finishOnce, 260);
          };
          utter.onerror = () => finishOnce();
          window.speechSynthesis.speak(utter);
        }
      } catch {
      }
    }
  };

  // src/vfx/ComicVfx.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());
  var ComicVfxSystem = class {
    constructor(scene) {
      this.scene = scene;
      this.gfx = scene.add.graphics().setDepth(45);
      this.electricGfx = scene.add.graphics().setDepth(35);
    }
    scene;
    ripples = [];
    gfx;
    electricGfx;
    spawnSoundRipples(x, y, maxRadius = 115, colors = [58879, 16770560, 16719482]) {
      colors.forEach((color, idx) => {
        this.ripples.push({
          x,
          y,
          radius: 14 + idx * 14,
          maxRadius: maxRadius + idx * 18,
          color,
          alpha: 0.95,
          lineWidth: 5 - idx * 0.8,
          speed: 185 + idx * 24
        });
      });
    }
    spawnPopCallout(x, y, text, bgColor = "#ffe600", textColor = "#111111") {
      const label = this.scene.add.text(x, y, text, {
        fontFamily: "Bangers, cursive",
        fontSize: "26px",
        color: textColor,
        backgroundColor: bgColor,
        padding: { left: 10, right: 10, top: 4, bottom: 4 },
        stroke: "#111111",
        strokeThickness: bgColor === "#111111" ? 0 : 1
      }).setOrigin(0.5).setDepth(80).setAngle(import_phaser2.default.Math.Between(-6, 6)).setScale(0.3);
      this.scene.tweens.add({
        targets: label,
        scale: 1.08,
        y: y - 34,
        duration: 210,
        ease: "Back.easeOut",
        onComplete: () => {
          this.scene.tweens.add({
            targets: label,
            y: y - 64,
            alpha: 0,
            duration: 580,
            delay: 320,
            ease: "Cubic.easeIn",
            onComplete: () => label.destroy()
          });
        }
      });
    }
    clearElectric() {
      this.electricGfx.clear();
    }
    /**
     * Draws crackling electric lightning surge energy around an energized comic panel.
     */
    drawElectricPanelFrame(x, y, w, h, timeSec, intensity = 1) {
      const g = this.electricGfx;
      const pad = 4;
      const left = x - pad;
      const right = x + w + pad;
      const top = y - pad;
      const bottom = y + h + pad;
      g.lineStyle(9 * intensity, 58879, 0.28 + 0.14 * Math.sin(timeSec * 14));
      g.strokeRect(left - 2, top - 2, w + pad * 2 + 4, h + pad * 2 + 4);
      const drawBoltEdge = (x1, y1, x2, y2, seedOffset) => {
        const steps = 11;
        const dx = (x2 - x1) / steps;
        const dy = (y2 - y1) / steps;
        const nx = -dy;
        const ny = dx;
        const len = Math.hypot(nx, ny) || 1;
        const ux = nx / len;
        const uy = ny / len;
        const pts = [];
        const phase = Math.floor(timeSec * 18) + seedOffset;
        for (let i = 0; i <= steps; i++) {
          let jitter = 0;
          if (i > 0 && i < steps) {
            const hash = Math.sin((i * 19.31 + phase * 7.13) * 1.7);
            jitter = hash * 6.5 * intensity;
          }
          pts.push({
            x: x1 + dx * i + ux * jitter,
            y: y1 + dy * i + uy * jitter
          });
        }
        g.lineStyle(4.5 * intensity, 16770560, 0.95);
        g.beginPath();
        g.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
        g.strokePath();
        g.lineStyle(2 * intensity, 16777215, 0.95);
        g.beginPath();
        g.moveTo(pts[0].x, pts[0].y);
        for (let i = 1; i < pts.length; i++) g.lineTo(pts[i].x, pts[i].y);
        g.strokePath();
      };
      drawBoltEdge(left, top, right, top, 1);
      drawBoltEdge(right, top, right, bottom, 3);
      drawBoltEdge(right, bottom, left, bottom, 5);
      drawBoltEdge(left, bottom, left, top, 7);
      const corners = [
        [left, top, -1, -1],
        [right, top, 1, -1],
        [right, bottom, 1, 1],
        [left, bottom, -1, 1]
      ];
      const pulse = 0.65 + 0.35 * Math.sin(timeSec * 22);
      g.lineStyle(3 * intensity, 58879, 0.9);
      for (const [cx, cy, sx, sy] of corners) {
        const len = 10 * intensity * pulse;
        g.lineBetween(cx, cy, cx + sx * len, cy + sy * len * 0.4);
        g.lineBetween(cx, cy, cx + sx * len * 0.4, cy + sy * len);
      }
    }
    update(dt) {
      this.gfx.clear();
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const r = this.ripples[i];
        r.radius += r.speed * dt;
        const t = import_phaser2.default.Math.Clamp(r.radius / r.maxRadius, 0, 1);
        r.alpha = 1 - t;
        if (t >= 1) {
          this.ripples.splice(i, 1);
          continue;
        }
        this.gfx.lineStyle(r.lineWidth + 2.5, 1118481, r.alpha * 0.75);
        this.gfx.strokeCircle(r.x, r.y, r.radius);
        this.gfx.lineStyle(r.lineWidth, r.color, r.alpha);
        this.gfx.strokeCircle(r.x, r.y, r.radius);
        this.gfx.lineStyle(3, 16777215, r.alpha * 0.8);
        this.gfx.beginPath();
        this.gfx.arc(r.x, r.y, r.radius + 6, -0.5, 0.5);
        this.gfx.strokePath();
        this.gfx.beginPath();
        this.gfx.arc(r.x, r.y, r.radius + 6, Math.PI - 0.5, Math.PI + 0.5);
        this.gfx.strokePath();
      }
    }
    destroy() {
      this.ripples = [];
      this.gfx.destroy();
      this.electricGfx.destroy();
    }
  };

  // src/scenes/StudioScene.ts
  var StudioScene = class extends import_phaser3.default.Scene {
    audioEngine;
    vfx;
    callbacks = {};
    // Game state
    screen = "title";
    score = 0;
    lives = 3;
    issueIndex = 0;
    activePanelIndex = 0;
    mistakes = 0;
    unlockedIssueMax = 0;
    panelStates = [];
    panelVisuals = [];
    burstTiles = [];
    wordTiles = [];
    // Selection / drag state
    selectedBurstId = null;
    draggingBurst = null;
    draggingWord = null;
    // Persistent visual layers
    studioBg;
    boardBackdropGfx;
    trayBackdropGfx;
    hudContainer;
    trayContainer;
    panelsRoot;
    // HUD text elements
    hudIssueText;
    hudProgressText;
    hudScoreText;
    hudMuteText;
    hudMuteBg;
    hudPrevBtn;
    hudNextBtn;
    trayFoleyHeader;
    trayWordHeader;
    // Banner / ticker
    bannerContainer;
    bannerBg;
    bannerText;
    bannerTimer = null;
    // Playback state
    playbackIndex = -1;
    playbackActive = false;
    elapsedSec = 0;
    // Layout metrics
    layoutW = 1280;
    layoutH = 720;
    // Bound resize handler for clean teardown
    onResizeBound = (gameSize) => {
      this.layoutW = gameSize.width;
      this.layoutH = gameSize.height;
      this.rebuildLayout();
    };
    constructor() {
      super({ key: "StudioScene" });
    }
    setCallbacks(cb) {
      this.callbacks = cb;
    }
    get currentIssue() {
      return COMIC_ISSUES[this.issueIndex] ?? COMIC_ISSUES[0];
    }
    get energizedCount() {
      return this.panelStates.filter((p) => p.energized).length;
    }
    create() {
      this.screen = "title";
      this.score = 0;
      this.lives = 3;
      this.issueIndex = 0;
      this.activePanelIndex = 0;
      this.mistakes = 0;
      this.unlockedIssueMax = 0;
      this.selectedBurstId = null;
      this.draggingBurst = null;
      this.draggingWord = null;
      this.playbackActive = false;
      this.playbackIndex = -1;
      this.elapsedSec = 0;
      this.layoutW = this.scale.width;
      this.layoutH = this.scale.height;
      if (!this.audioEngine) {
        this.audioEngine = new FoleyAudioEngine();
      }
      this.studioBg = this.add.image(this.layoutW / 2, this.layoutH / 2, "studio_bg").setDepth(0);
      this.boardBackdropGfx = this.add.graphics().setDepth(5);
      this.trayBackdropGfx = this.add.graphics().setDepth(8);
      this.panelsRoot = this.add.container(0, 0).setDepth(12);
      this.trayContainer = this.add.container(0, 0).setDepth(22);
      this.hudContainer = this.add.container(0, 0).setDepth(50);
      this.vfx = new ComicVfxSystem(this);
      this.bannerContainer = this.add.container(this.layoutW / 2, 0).setDepth(60).setAlpha(0);
      this.bannerBg = this.add.rectangle(0, 0, 480, 34, 1118481, 0.94).setStrokeStyle(3, 16770560);
      this.bannerText = this.add.text(0, 0, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#ffe600"
      }).setOrigin(0.5);
      this.bannerContainer.add([this.bannerBg, this.bannerText]);
      this.buildHud();
      this.loadIssue(0, false);
      this.input.keyboard?.on("keydown-ONE", () => this.focusPanel(0));
      this.input.keyboard?.on("keydown-TWO", () => this.focusPanel(1));
      this.input.keyboard?.on("keydown-THREE", () => this.focusPanel(2));
      this.input.keyboard?.on("keydown-M", () => this.toggleMute());
      this.input.keyboard?.on("keydown-R", () => {
        if (this.screen === "playing" && this.energizedCount === 3) {
          this.startStripPlayback();
        }
      });
      this.input.on("drag", (_pointer, gameObject, dragX, dragY) => {
        if (gameObject instanceof import_phaser3.default.GameObjects.Container) {
          gameObject.setPosition(dragX, dragY);
        }
      });
      this.input.on("dragend", (pointer, gameObject) => {
        if (this.draggingBurst && gameObject === this.draggingBurst.container) {
          this.handleBurstDrop(this.draggingBurst, pointer.x, pointer.y);
          this.draggingBurst = null;
        } else if (this.draggingWord && gameObject === this.draggingWord.container) {
          this.handleWordDrop(this.draggingWord, pointer.x, pointer.y);
          this.draggingWord = null;
        }
      });
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.onResizeBound);
        this.audioEngine?.stopSpeech();
        this.vfx?.destroy();
      });
      this.callbacks.onReady?.();
    }
    startGame() {
      this.audioEngine.initAndUnlock();
      this.audioEngine.playUiSnap();
      this.screen = "playing";
      for (let i = 0; i < this.panelVisuals.length; i++) {
        this.refreshPanelVisual(i);
      }
      this.showBanner("Drop a Sound Burst onto a matching panel & pick 3 words with the same starting sound!", "#ffe600", 4200);
    }
    toggleMute() {
      this.audioEngine.toggleMute();
      this.refreshHud();
    }
    selectIssue(index) {
      const clamped = import_phaser3.default.Math.Clamp(index, 0, COMIC_ISSUES.length - 1);
      this.loadIssue(clamped, true);
    }
    nextIssue() {
      if (this.issueIndex < COMIC_ISSUES.length - 1) {
        this.loadIssue(this.issueIndex + 1, true);
      } else {
        this.score = 0;
        this.loadIssue(0, true);
      }
    }
    replayStrip() {
      this.startStripPlayback();
    }
    buildHud() {
      this.hudContainer.removeAll(true);
      this.hudPrevBtn = this.createSmallHudBtn("<", () => {
        if (this.screen === "playing" && this.issueIndex > 0) {
          this.audioEngine.playUiPick();
          this.loadIssue(this.issueIndex - 1, true);
        }
      });
      this.hudNextBtn = this.createSmallHudBtn(">", () => {
        if (this.screen === "playing" && this.issueIndex < COMIC_ISSUES.length - 1) {
          this.audioEngine.playUiPick();
          this.loadIssue(this.issueIndex + 1, true);
        }
      });
      this.hudIssueText = this.add.text(0, 0, "", {
        fontFamily: "Bangers, cursive",
        fontSize: "24px",
        color: "#ffe600",
        stroke: "#111111",
        strokeThickness: 5,
        letterSpacing: 1.5
      }).setOrigin(0, 0.5);
      this.hudProgressText = this.add.text(0, 0, "", {
        fontFamily: "Bangers, cursive",
        fontSize: "20px",
        color: "#00e5ff",
        stroke: "#111111",
        strokeThickness: 4,
        letterSpacing: 1
      }).setOrigin(0.5, 0.5);
      this.hudScoreText = this.add.text(0, 0, "", {
        fontFamily: "Bangers, cursive",
        fontSize: "22px",
        color: "#ffffff",
        stroke: "#111111",
        strokeThickness: 4,
        letterSpacing: 1
      }).setOrigin(1, 0.5);
      this.hudMuteBg = this.add.rectangle(0, 0, 88, 34, 16770560).setStrokeStyle(3, 1118481).setInteractive({ useHandCursor: true });
      this.hudMuteText = this.add.text(0, 0, "SFX ON", {
        fontFamily: "Bangers, cursive",
        fontSize: "18px",
        color: "#111111",
        letterSpacing: 1
      }).setOrigin(0.5);
      this.hudMuteBg.on("pointerdown", () => {
        this.audioEngine.initAndUnlock();
        this.toggleMute();
      });
      this.hudContainer.add([
        this.hudPrevBtn,
        this.hudNextBtn,
        this.hudIssueText,
        this.hudProgressText,
        this.hudScoreText,
        this.hudMuteBg,
        this.hudMuteText
      ]);
      this.hudContainer.setScrollFactor(0, 0, true);
    }
    createSmallHudBtn(label, onClick) {
      const c = this.add.container(0, 0);
      const bg = this.add.rectangle(0, 0, 32, 32, 58879).setStrokeStyle(3, 1118481).setInteractive({ useHandCursor: true });
      const txt = this.add.text(0, 0, label, {
        fontFamily: "Bangers, cursive",
        fontSize: "20px",
        color: "#111111"
      }).setOrigin(0.5);
      bg.on("pointerdown", onClick);
      c.add([bg, txt]);
      return c;
    }
    loadIssue(index, setPlaying) {
      this.audioEngine?.stopSpeech();
      this.issueIndex = index;
      this.activePanelIndex = 0;
      this.mistakes = 0;
      this.selectedBurstId = null;
      this.playbackActive = false;
      this.playbackIndex = -1;
      if (setPlaying) {
        this.screen = "playing";
      }
      this.panelStates = this.currentIssue.panels.map(() => ({
        foleyMatched: false,
        placedWords: [null, null, null],
        energized: false
      }));
      this.rebuildLayout();
      this.refreshHud();
      if (setPlaying) {
        this.showBanner(`${this.currentIssue.tagline}`, "#00e5ff", 3e3);
      }
    }
    rebuildLayout() {
      const W = this.layoutW;
      const H = this.layoutH;
      const compact = H < 460 || W < 760;
      this.studioBg.setPosition(W / 2, H / 2);
      const bgScale = Math.max(W / this.studioBg.width, H / this.studioBg.height);
      this.studioBg.setScale(bgScale);
      const topBarH = compact ? 40 : 50;
      const safeLeft = compact ? 64 : 72;
      const safeRight = 18;
      const hudY = topBarH / 2 + 4;
      this.hudPrevBtn.setPosition(safeLeft + 14, hudY);
      this.hudNextBtn.setPosition(safeLeft + 52, hudY);
      this.hudIssueText.setPosition(safeLeft + 76, hudY).setFontSize(compact ? "18px" : "24px");
      this.hudMuteBg.setPosition(W - safeRight - 44, hudY).setSize(84, compact ? 30 : 34);
      this.hudMuteText.setPosition(W - safeRight - 44, hudY).setFontSize(compact ? "15px" : "18px");
      this.hudScoreText.setPosition(W - safeRight - 100, hudY).setFontSize(compact ? "17px" : "22px");
      this.hudProgressText.setPosition(W * 0.56, hudY).setFontSize(compact ? "16px" : "20px");
      const sidePad = compact ? 12 : 24;
      const boardTop = topBarH + (compact ? 6 : 12);
      const trayH = Math.round(import_phaser3.default.Math.Clamp(H * (compact ? 0.34 : 0.3), compact ? 126 : 176, 232));
      const bannerGap = compact ? 24 : 34;
      const boardH = Math.max(150, H - boardTop - trayH - bannerGap - 10);
      const boardW = W - sidePad * 2;
      const boardX = sidePad;
      this.boardBackdropGfx.clear();
      this.boardBackdropGfx.fillStyle(725028, 0.86);
      this.boardBackdropGfx.fillRect(0, 0, W, topBarH + 4);
      this.boardBackdropGfx.lineStyle(3, 1118481, 1);
      this.boardBackdropGfx.lineBetween(0, topBarH + 4, W, topBarH + 4);
      this.boardBackdropGfx.lineStyle(2, 58879, 0.5);
      this.boardBackdropGfx.lineBetween(0, topBarH + 1, W, topBarH + 1);
      this.boardBackdropGfx.fillStyle(724508, 0.55);
      this.boardBackdropGfx.fillRect(boardX + 7, boardTop + 7, boardW, boardH);
      this.boardBackdropGfx.fillStyle(16775654, 1);
      this.boardBackdropGfx.fillRect(boardX, boardTop, boardW, boardH);
      this.boardBackdropGfx.lineStyle(4, 1118481, 1);
      this.boardBackdropGfx.strokeRect(boardX, boardTop, boardW, boardH);
      const bannerY = boardTop + boardH + bannerGap / 2;
      this.bannerContainer.setPosition(W / 2, bannerY);
      const bannerW = Math.min(W - 36, 660);
      this.bannerBg.setSize(bannerW, compact ? 24 : 30);
      this.bannerText.setFontSize(compact ? "12px" : "15px");
      this.buildComicPanels(boardX, boardTop, boardW, boardH, compact);
      const trayY = H - trayH - 6;
      const trayX = sidePad;
      const trayW = boardW;
      this.trayBackdropGfx.clear();
      this.trayBackdropGfx.fillStyle(724508, 0.7);
      this.trayBackdropGfx.fillRect(trayX + 5, trayY + 5, trayW, trayH);
      this.trayBackdropGfx.fillStyle(1318205, 0.96);
      this.trayBackdropGfx.fillRect(trayX, trayY, trayW, trayH);
      this.trayBackdropGfx.lineStyle(4, 1118481, 1);
      this.trayBackdropGfx.strokeRect(trayX, trayY, trayW, trayH);
      const splitX = trayX + Math.round(trayW * 0.44);
      this.trayBackdropGfx.lineStyle(3, 58879, 0.55);
      this.trayBackdropGfx.lineBetween(splitX, trayY + 8, splitX, trayY + trayH - 8);
      this.buildSoundboardTray(trayX, trayY, trayW, trayH, splitX, compact);
      this.refreshHud();
    }
    buildComicPanels(boardX, boardTop, boardW, boardH, compact) {
      this.panelsRoot.removeAll(true);
      this.panelVisuals = [];
      const gutter = compact ? 10 : 16;
      const panelW = Math.floor((boardW - gutter * 4) / 3);
      const panelH = boardH - gutter * 2;
      const captionH = Math.round(import_phaser3.default.Math.Clamp(panelH * 0.28, compact ? 48 : 66, 94));
      const artH = panelH - captionH;
      this.currentIssue.panels.forEach((def, idx) => {
        const px = boardX + gutter + idx * (panelW + gutter);
        const py = boardTop + gutter;
        const rect = new import_phaser3.default.Geom.Rectangle(px, py, panelW, panelH);
        const state = this.panelStates[idx];
        const container = this.add.container(0, 0);
        const frameGfx = this.add.graphics();
        const maskShape = this.make.graphics({ x: 0, y: 0 });
        const bgImage = this.add.image(px + panelW / 2, py + artH / 2, def.bgKey);
        const bgScale = Math.max(panelW / bgImage.width, artH / bgImage.height);
        bgImage.setScale(bgScale);
        const cropW = panelW / bgScale;
        const cropH = artH / bgScale;
        bgImage.setCrop((bgImage.width - cropW) / 2, (bgImage.height - cropH) / 2, cropW, cropH);
        if (!state.energized) {
          bgImage.setTint(12964584);
        }
        const actionBaseX = px + panelW * 0.42;
        const actionBaseY = py + artH * 0.56;
        const actionSprite = this.add.image(actionBaseX, actionBaseY, def.spriteKey);
        const fitW = panelW * 0.58;
        const fitH = artH * 0.78;
        const actionBaseScale = Math.min(fitW / actionSprite.width, fitH / actionSprite.height);
        actionSprite.setScale(actionBaseScale);
        const tagW = compact ? 28 : 34;
        const tagH = compact ? 22 : 26;
        const panelTagBg = this.add.rectangle(px + tagW / 2 + 4, py + tagH / 2 + 4, tagW, tagH, 16770560).setStrokeStyle(2.5, 1118481);
        const panelTagText = this.add.text(px + tagW / 2 + 4, py + tagH / 2 + 4, `#${idx + 1}`, {
          fontFamily: "Bangers, cursive",
          fontSize: compact ? "14px" : "17px",
          color: "#111111"
        }).setOrigin(0.5);
        const burstX = px + panelW * 0.74;
        const burstY = py + artH * 0.3;
        const dropHintGfx = this.add.graphics();
        const dropW = Math.min(panelW * 0.44, 134);
        const dropH = Math.min(artH * 0.38, 62);
        dropHintGfx.fillStyle(1118481, 0.52);
        dropHintGfx.fillRoundedRect(burstX - dropW / 2, burstY - dropH / 2, dropW, dropH, 10);
        dropHintGfx.lineStyle(2.5, 16770560, 0.95);
        dropHintGfx.strokeRoundedRect(burstX - dropW / 2, burstY - dropH / 2, dropW, dropH, 10);
        const dropHintText = this.add.text(burstX, burstY, "DROP\nSOUND!", {
          fontFamily: "Bangers, cursive",
          fontSize: compact ? "13px" : "16px",
          color: "#ffe600",
          align: "center",
          lineSpacing: -2,
          stroke: "#111111",
          strokeThickness: 3
        }).setOrigin(0.5);
        const matchedBurstContainer = this.add.container(burstX, burstY);
        const burstImg = this.add.image(0, 0, def.burstStyle);
        const burstScale = Math.min(panelW * 0.48 / burstImg.width, artH * 0.56 / burstImg.height);
        burstImg.setScale(burstScale);
        const burstChildren = [burstImg];
        if (def.burstStyle === "burst_magenta") {
          const innerBacking = this.add.ellipse(0, 0, burstImg.displayWidth * 0.62, burstImg.displayHeight * 0.52, 16775654);
          burstChildren.push(innerBacking);
        }
        const burstWord = this.add.text(0, 0, def.foleyText, {
          fontFamily: "Bangers, cursive",
          fontSize: compact ? "17px" : "24px",
          color: def.burstStyle === "burst_magenta" ? "#ff1e7a" : "#111111",
          stroke: def.burstStyle === "burst_magenta" ? "#111111" : "#ffffff",
          strokeThickness: 4,
          letterSpacing: 1
        }).setOrigin(0.5).setAngle(-5);
        burstChildren.push(burstWord);
        matchedBurstContainer.add(burstChildren);
        matchedBurstContainer.setVisible(state.foleyMatched);
        dropHintGfx.setVisible(!state.foleyMatched);
        dropHintText.setVisible(!state.foleyMatched);
        const capTop = py + artH;
        const captionHeaderText = this.add.text(px + panelW / 2, capTop + (compact ? 10 : 14), "", {
          fontFamily: "Bangers, cursive",
          fontSize: compact ? "13px" : "16px",
          color: "#111111",
          letterSpacing: 1
        }).setOrigin(0.5);
        const slotBgs = [];
        const slotTexts = [];
        const slotPad = compact ? 5 : 8;
        const slotW = Math.floor((panelW - slotPad * 4) / 3);
        const slotH = Math.max(24, captionH - (compact ? 24 : 32));
        const slotY = capTop + (compact ? 21 : 27) + slotH / 2;
        for (let s = 0; s < 3; s++) {
          const sx = px + slotPad + s * (slotW + slotPad) + slotW / 2;
          const sbg = this.add.rectangle(sx, slotY, slotW, slotH, 16777215).setStrokeStyle(2.5, 1118481);
          const stxt = this.add.text(sx, slotY, "", {
            fontFamily: "VarelaRound, sans-serif",
            fontSize: compact ? "11px" : "14px",
            fontStyle: "bold",
            color: "#111111"
          }).setOrigin(0.5);
          slotBgs.push(sbg);
          slotTexts.push(stxt);
        }
        const hitZone = this.add.zone(px + panelW / 2, py + panelH / 2, panelW, panelH).setInteractive({ useHandCursor: true });
        hitZone.on("pointerdown", () => {
          if (this.screen !== "playing") return;
          this.audioEngine.initAndUnlock();
          if (this.selectedBurstId) {
            const chosen = this.selectedBurstId;
            this.selectedBurstId = null;
            this.attemptPlaceFoley(chosen, idx);
          } else {
            this.focusPanel(idx);
          }
        });
        container.add([
          bgImage,
          actionSprite,
          frameGfx,
          panelTagBg,
          panelTagText,
          dropHintGfx,
          dropHintText,
          matchedBurstContainer,
          captionHeaderText,
          ...slotBgs,
          ...slotTexts,
          hitZone
        ]);
        this.panelsRoot.add(container);
        const pv = {
          index: idx,
          def,
          rect,
          container,
          frameGfx,
          bgImage,
          actionSprite,
          actionBaseX,
          actionBaseY,
          actionBaseScale,
          maskShape,
          dropHintGfx,
          dropHintText,
          matchedBurstContainer,
          panelTagBg,
          panelTagText,
          captionHeaderText,
          slotBgs,
          slotTexts,
          hitZone
        };
        this.panelVisuals.push(pv);
        this.refreshPanelVisual(idx);
      });
    }
    refreshPanelVisual(idx) {
      const pv = this.panelVisuals[idx];
      const state = this.panelStates[idx];
      if (!pv || !state) return;
      const { x, y, width, height } = pv.rect;
      const compact = this.layoutH < 460 || this.layoutW < 760;
      const captionH = Math.round(import_phaser3.default.Math.Clamp(height * 0.28, compact ? 48 : 66, 94));
      const artH = height - captionH;
      const isFocused = idx === this.activePanelIndex && this.screen === "playing";
      const isPlaybackFocus = this.playbackActive && idx === this.playbackIndex;
      if (state.energized || isPlaybackFocus) {
        pv.bgImage.clearTint();
      } else {
        pv.bgImage.setTint(12964584);
      }
      const g = pv.frameGfx;
      g.clear();
      const capBgColor = state.energized ? 16770560 : isFocused ? 14285567 : 16052192;
      g.fillStyle(capBgColor, 1);
      g.fillRect(x, y + artH, width, captionH);
      g.lineStyle(3, 1118481, 1);
      g.lineBetween(x, y + artH, x + width, y + artH);
      g.lineStyle(4, 1118481, 1);
      g.strokeRect(x, y, width, height);
      if (isFocused && !state.energized) {
        g.lineStyle(4, 58879, 1);
        g.strokeRect(x - 3, y - 3, width + 6, height + 6);
      }
      pv.panelTagBg.setFillStyle(state.energized ? 6487885 : isFocused ? 58879 : 16770560);
      pv.matchedBurstContainer.setVisible(state.foleyMatched);
      pv.dropHintGfx.setVisible(!state.foleyMatched);
      pv.dropHintText.setVisible(!state.foleyMatched);
      if (state.energized) {
        pv.captionHeaderText.setText(`\u2605 ENERGIZED! (${pv.def.targetLetter}-ALLITERATION) \u2605`).setColor("#b8004c");
      } else if (isFocused) {
        pv.captionHeaderText.setText(`BUILD "${pv.def.targetLetter}" HEADLINE:`).setColor("#0c4a6e");
      } else {
        pv.captionHeaderText.setText(`"${pv.def.targetLetter}" HEADLINE`).setColor("#334155");
      }
      for (let s = 0; s < 3; s++) {
        const placed = state.placedWords[s];
        const bg = pv.slotBgs[s];
        const txt = pv.slotTexts[s];
        if (placed) {
          bg.setFillStyle(state.energized ? 16777215 : 16770560);
          bg.setStrokeStyle(2.5, 1118481);
          txt.setText(placed).setColor("#111111");
          const maxW = bg.width - 8;
          txt.setScale(1);
          if (txt.width > maxW) {
            txt.setScale(maxW / txt.width);
          }
        } else {
          bg.setFillStyle(16777215, 0.72);
          bg.setStrokeStyle(2, isFocused ? 165063 : 6583435);
          txt.setText(`${pv.def.targetLetter}___`).setColor("#64748b").setScale(1);
        }
      }
    }
    buildSoundboardTray(trayX, trayY, trayW, trayH, splitX, compact) {
      this.trayContainer.removeAll(true);
      this.burstTiles = [];
      this.wordTiles = [];
      const leftW = splitX - trayX;
      const rightW = trayX + trayW - splitX;
      const headerY = trayY + (compact ? 14 : 18);
      this.trayFoleyHeader = this.add.text(trayX + leftW / 2, headerY, "FOLEY BURSTS (DRAG OR TAP)", {
        fontFamily: "Bangers, cursive",
        fontSize: compact ? "15px" : "19px",
        color: "#ffe600",
        stroke: "#111111",
        strokeThickness: 3,
        letterSpacing: 1.2
      }).setOrigin(0.5);
      this.trayContainer.add(this.trayFoleyHeader);
      const activeDef = this.currentIssue.panels[this.activePanelIndex];
      this.trayWordHeader = this.add.text(
        splitX + rightW / 2,
        headerY,
        `PANEL #${this.activePanelIndex + 1} WORDS \u2014 FIND "${activeDef.targetLetter}" SOUND!`,
        {
          fontFamily: "Bangers, cursive",
          fontSize: compact ? "15px" : "19px",
          color: "#00e5ff",
          stroke: "#111111",
          strokeThickness: 3,
          letterSpacing: 1.2
        }
      ).setOrigin(0.5);
      this.trayContainer.add(this.trayWordHeader);
      const burstDefs = this.getShuffledIssueBursts();
      const contentTop = trayY + (compact ? 28 : 36);
      const contentH = trayH - (compact ? 34 : 44);
      const cols = 2;
      const rows = 2;
      const cellW = (leftW - 20) / cols;
      const cellH = contentH / rows;
      burstDefs.forEach((b, i) => {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const cx = trayX + 10 + col * cellW + cellW / 2;
        const cy = contentTop + row * cellH + cellH / 2;
        const used = this.panelStates.some(
          (st, pIdx) => st.foleyMatched && this.currentIssue.panels[pIdx].foleyId === b.foleyId
        );
        const tileC = this.add.container(cx, cy);
        const sprite = this.add.image(0, 0, b.burstStyle);
        const scale = Math.min((cellW - 14) / sprite.width, (cellH - 6) / sprite.height);
        sprite.setScale(scale);
        const children = [sprite];
        if (b.burstStyle === "burst_magenta") {
          const innerOval = this.add.ellipse(0, 0, sprite.displayWidth * 0.62, sprite.displayHeight * 0.52, 16775654);
          children.push(innerOval);
        }
        const label = this.add.text(0, 0, b.foleyText, {
          fontFamily: "Bangers, cursive",
          fontSize: compact ? "16px" : "22px",
          color: b.burstStyle === "burst_magenta" ? "#ff1e7a" : "#111111",
          stroke: b.burstStyle === "burst_magenta" ? "#111111" : "#ffffff",
          strokeThickness: 4,
          letterSpacing: 1
        }).setOrigin(0.5).setAngle(-3);
        children.push(label);
        const usedStamp = this.add.text(0, 0, "\u2713 PLACED", {
          fontFamily: "Bangers, cursive",
          fontSize: compact ? "14px" : "17px",
          color: "#62ff4d",
          backgroundColor: "#111111",
          padding: { left: 6, right: 6, top: 2, bottom: 2 }
        }).setOrigin(0.5).setVisible(used);
        children.push(usedStamp);
        tileC.add(children);
        tileC.setSize(Math.max(80, cellW - 12), Math.max(44, cellH - 4));
        const tileVisual = {
          foleyId: b.foleyId,
          foleyText: b.foleyText,
          burstStyle: b.burstStyle,
          used,
          homeX: cx,
          homeY: cy,
          container: tileC,
          bgSprite: sprite,
          label,
          usedStamp
        };
        if (used) {
          tileC.setAlpha(0.45);
        } else {
          tileC.setInteractive({ useHandCursor: true, draggable: true });
          this.input.setDraggable(tileC);
          tileC.on("pointerdown", () => {
            if (this.screen !== "playing" || tileVisual.used) return;
            this.audioEngine.initAndUnlock();
            this.audioEngine.playUiPick();
            this.selectedBurstId = tileVisual.foleyId;
            this.highlightSelectedBurst();
          });
          tileC.on("dragstart", () => {
            if (this.screen !== "playing" || tileVisual.used) return;
            this.draggingBurst = tileVisual;
            this.selectedBurstId = tileVisual.foleyId;
            this.trayContainer.bringToTop(tileC);
            tileC.setScale(1.12);
          });
        }
        this.trayContainer.add(tileC);
        this.burstTiles.push(tileVisual);
      });
      this.buildWordTiles(splitX, contentTop, rightW, contentH, compact);
      this.highlightSelectedBurst();
    }
    buildWordTiles(rightX, contentTop, rightW, contentH, compact) {
      for (const wt of this.wordTiles) {
        wt.container.destroy();
      }
      this.wordTiles = [];
      const panelDef = this.currentIssue.panels[this.activePanelIndex];
      const panelState = this.panelStates[this.activePanelIndex];
      const words = this.getShuffledPanelWords(panelDef);
      const row1Count = 3;
      const row2Count = 2;
      const padX = compact ? 10 : 14;
      const rowH = contentH / 2;
      const tileH = Math.max(compact ? 38 : 46, Math.min(rowH - 10, 56));
      words.forEach((word, i) => {
        const isRow1 = i < row1Count;
        const countInRow = isRow1 ? row1Count : row2Count;
        const idxInRow = isRow1 ? i : i - row1Count;
        const maxTileW = (rightW - padX * (countInRow + 1)) / countInRow;
        const tileW = Math.min(maxTileW, compact ? 132 : 176);
        const totalRowW = countInRow * tileW + (countInRow - 1) * padX;
        const startX = rightX + (rightW - totalRowW) / 2;
        const cx = startX + idxInRow * (tileW + padX) + tileW / 2;
        const cy = contentTop + (isRow1 ? 0 : rowH) + rowH / 2;
        const used = panelState.placedWords.includes(word);
        const tileC = this.add.container(cx, cy);
        const bg = this.add.rectangle(0, 0, tileW, tileH, used ? 3359061 : 16775654).setStrokeStyle(3.5, used ? 6583435 : 1118481);
        const label = this.add.text(0, 0, word, {
          fontFamily: "Bangers, cursive",
          fontSize: compact ? "19px" : "24px",
          color: used ? "#94a3b8" : "#111111",
          letterSpacing: 1
        }).setOrigin(0.5);
        if (label.width > tileW - 14) {
          label.setScale((tileW - 14) / label.width);
        }
        tileC.add([bg, label]);
        tileC.setSize(tileW, tileH);
        const wt = {
          word,
          used,
          homeX: cx,
          homeY: cy,
          container: tileC,
          bg,
          label
        };
        if (used) {
          tileC.setAlpha(0.45);
        } else {
          tileC.setInteractive({ useHandCursor: true, draggable: true });
          this.input.setDraggable(tileC);
          let moved = false;
          tileC.on("dragstart", () => {
            moved = false;
            if (this.screen !== "playing" || wt.used) return;
            this.draggingWord = wt;
            this.trayContainer.bringToTop(tileC);
            tileC.setScale(1.08);
          });
          tileC.on("drag", () => {
            moved = true;
          });
          tileC.on("pointerup", () => {
            if (this.screen !== "playing" || wt.used || moved) return;
            this.audioEngine.initAndUnlock();
            this.attemptPlaceWord(wt.word, this.activePanelIndex, wt);
          });
        }
        this.trayContainer.add(tileC);
        this.wordTiles.push(wt);
      });
    }
    getShuffledIssueBursts() {
      const list = [
        ...this.currentIssue.panels.map((p) => ({
          foleyId: p.foleyId,
          foleyText: p.foleyText,
          burstStyle: p.burstStyle
        })),
        {
          foleyId: this.currentIssue.distractorBurst.foleyId,
          foleyText: this.currentIssue.distractorBurst.foleyText,
          burstStyle: this.currentIssue.distractorBurst.burstStyle
        }
      ];
      const order = [
        [1, 3, 0, 2],
        [2, 0, 3, 1],
        [3, 1, 2, 0],
        [0, 2, 1, 3]
      ][this.issueIndex % 4];
      return order.map((idx) => list[idx]);
    }
    getShuffledPanelWords(def) {
      const combined = [...def.alliterationWords, ...def.distractorWords];
      const seed = def.id.charCodeAt(def.id.length - 1) + this.issueIndex;
      const orders = [
        [0, 3, 1, 4, 2],
        [3, 2, 0, 1, 4],
        [1, 4, 2, 3, 0]
      ];
      return orders[seed % orders.length].map((i) => combined[i]);
    }
    highlightSelectedBurst() {
      for (const bt of this.burstTiles) {
        if (bt.used) continue;
        if (bt.foleyId === this.selectedBurstId) {
          bt.container.setScale(1.1);
          bt.bgSprite.setTint(16777215);
        } else {
          bt.container.setScale(1);
          bt.bgSprite.clearTint();
        }
      }
    }
    handleBurstDrop(tile, x, y) {
      tile.container.setScale(1);
      const targetPanel = this.panelVisuals.findIndex((pv) => pv.rect.contains(x, y));
      if (targetPanel >= 0) {
        this.selectedBurstId = null;
        const ok = this.attemptPlaceFoley(tile.foleyId, targetPanel);
        if (ok) {
          tile.container.setPosition(tile.homeX, tile.homeY);
          return;
        }
      }
      this.tweens.add({
        targets: tile.container,
        x: tile.homeX,
        y: tile.homeY,
        duration: 200,
        ease: "Back.easeOut"
      });
    }
    handleWordDrop(tile, x, y) {
      tile.container.setScale(1);
      const targetPanel = this.panelVisuals.findIndex((pv) => pv.rect.contains(x, y));
      if (targetPanel >= 0) {
        this.attemptPlaceWord(tile.word, targetPanel, tile);
      }
      this.tweens.add({
        targets: tile.container,
        x: tile.homeX,
        y: tile.homeY,
        duration: 180,
        ease: "Back.easeOut"
      });
    }
    focusPanel(index) {
      if (index < 0 || index >= this.panelVisuals.length) return;
      if (this.activePanelIndex === index) return;
      this.activePanelIndex = index;
      this.audioEngine?.playUiPick();
      for (let i = 0; i < this.panelVisuals.length; i++) {
        this.refreshPanelVisual(i);
      }
      const W = this.layoutW;
      const H = this.layoutH;
      const compact = H < 460 || W < 760;
      const sidePad = compact ? 12 : 24;
      const trayH = Math.round(import_phaser3.default.Math.Clamp(H * (compact ? 0.34 : 0.3), compact ? 126 : 176, 232));
      const trayY = H - trayH - 6;
      const trayW = W - sidePad * 2;
      const splitX = sidePad + Math.round(trayW * 0.44);
      const rightW = sidePad + trayW - splitX;
      const contentTop = trayY + (compact ? 28 : 36);
      const contentH = trayH - (compact ? 34 : 44);
      const activeDef = this.currentIssue.panels[this.activePanelIndex];
      this.trayWordHeader.setText(
        `PANEL #${this.activePanelIndex + 1} WORDS \u2014 FIND "${activeDef.targetLetter}" SOUND!`
      );
      this.buildWordTiles(splitX, contentTop, rightW, contentH, compact);
    }
    attemptPlaceFoley(foleyId, panelIndex) {
      if (panelIndex < 0 || panelIndex >= this.currentIssue.panels.length) return false;
      const def = this.currentIssue.panels[panelIndex];
      const state = this.panelStates[panelIndex];
      const pv = this.panelVisuals[panelIndex];
      if (state.foleyMatched) {
        this.showBanner(`Panel #${panelIndex + 1} already has its sound burst!`, "#00e5ff", 1800);
        return false;
      }
      if (def.foleyId === foleyId) {
        state.foleyMatched = true;
        this.score += 100;
        this.audioEngine.playFoley(foleyId);
        this.vfx.spawnSoundRipples(pv.matchedBurstContainer.x, pv.matchedBurstContainer.y, 110);
        this.vfx.spawnPopCallout(pv.matchedBurstContainer.x, pv.matchedBurstContainer.y - 16, `+100 ${def.foleyText}`, "#ffe600");
        pv.matchedBurstContainer.setVisible(true).setScale(0.2);
        this.tweens.add({
          targets: pv.matchedBurstContainer,
          scale: 1,
          duration: 280,
          ease: "Back.easeOut"
        });
        const bt = this.burstTiles.find((t) => t.foleyId === foleyId && !t.used);
        if (bt) {
          bt.used = true;
          bt.usedStamp.setVisible(true);
          bt.container.setAlpha(0.45).disableInteractive();
        }
        if (this.activePanelIndex !== panelIndex) {
          this.focusPanel(panelIndex);
        } else {
          this.refreshPanelVisual(panelIndex);
        }
        this.checkPanelEnergized(panelIndex);
        this.refreshHud();
        return true;
      } else {
        this.mistakes += 1;
        this.audioEngine.playBonk();
        this.wobblePanel(panelIndex);
        this.vfx.spawnPopCallout(pv.rect.centerX, pv.rect.centerY - 20, "BONK!", "#ff1e7a", "#ffffff");
        this.showBanner(
          `BONK! Look closely at Panel #${panelIndex + 1} (${def.actionLabel}) \u2014 try a different sound burst!`,
          "#ff6ec7",
          2600
        );
        this.highlightSelectedBurst();
        return false;
      }
    }
    attemptPlaceWord(word, panelIndex, tile) {
      if (panelIndex < 0 || panelIndex >= this.currentIssue.panels.length) return false;
      const def = this.currentIssue.panels[panelIndex];
      const state = this.panelStates[panelIndex];
      const pv = this.panelVisuals[panelIndex];
      const slotIdx = def.alliterationWords.indexOf(word);
      if (slotIdx !== -1 && state.placedWords[slotIdx] === null) {
        state.placedWords[slotIdx] = word;
        this.score += 50;
        this.audioEngine.playUiSnap();
        this.vfx.spawnSoundRipples(pv.slotBgs[slotIdx].x, pv.slotBgs[slotIdx].y, 68, [16770560, 58879]);
        this.vfx.spawnPopCallout(pv.slotBgs[slotIdx].x, pv.slotBgs[slotIdx].y - 18, `+50 "${def.targetLetter}"!`, "#00e5ff");
        if (tile) {
          tile.used = true;
          tile.bg.setFillStyle(3359061).setStrokeStyle(3, 6583435);
          tile.label.setColor("#94a3b8");
          tile.container.setAlpha(0.45).disableInteractive();
        } else {
          const matchTile = this.wordTiles.find((wt) => wt.word === word);
          if (matchTile) {
            matchTile.used = true;
            matchTile.bg.setFillStyle(3359061).setStrokeStyle(3, 6583435);
            matchTile.label.setColor("#94a3b8");
            matchTile.container.setAlpha(0.45).disableInteractive();
          }
        }
        this.refreshPanelVisual(panelIndex);
        this.checkPanelEnergized(panelIndex);
        this.refreshHud();
        return true;
      }
      this.mistakes += 1;
      this.audioEngine.playBonk();
      const startsWith = word.charAt(0).toUpperCase();
      if (tile) {
        this.tweens.add({
          targets: tile.container,
          x: tile.homeX + 8,
          duration: 55,
          yoyo: true,
          repeat: 3,
          onComplete: () => tile.container.setPosition(tile.homeX, tile.homeY)
        });
      } else {
        this.wobblePanel(panelIndex);
      }
      this.showBanner(
        `BONK! "${word}" starts with "${startsWith}" \u2014 find words starting with "${def.targetLetter}"!`,
        "#ff6ec7",
        2600
      );
      return false;
    }
    wobblePanel(panelIndex) {
      const pv = this.panelVisuals[panelIndex];
      if (!pv) return;
      this.tweens.add({
        targets: pv.container,
        x: 6,
        duration: 50,
        yoyo: true,
        repeat: 3,
        onComplete: () => pv.container.setPosition(0, 0)
      });
    }
    checkPanelEnergized(panelIndex) {
      const state = this.panelStates[panelIndex];
      if (state.energized) return;
      const allWordsDone = state.placedWords.every((w) => w !== null);
      if (!state.foleyMatched || !allWordsDone) return;
      state.energized = true;
      this.score += 150;
      const def = this.currentIssue.panels[panelIndex];
      const pv = this.panelVisuals[panelIndex];
      const headline = def.alliterationWords.join(" ");
      this.refreshPanelVisual(panelIndex);
      this.audioEngine.playEnergizeChord();
      this.audioEngine.playFoley(def.foleyId);
      this.vfx.spawnSoundRipples(pv.rect.centerX, pv.rect.centerY, 155, [58879, 16770560, 16719482]);
      this.vfx.spawnPopCallout(pv.rect.centerX, pv.rect.centerY - 12, "\u26A1 ENERGIZED! +150", "#62ff4d");
      this.showBanner(`\u{1F50A} "${def.foleyText} ${headline}"`, "#62ff4d", 2800);
      const allDone = this.panelStates.every((p) => p.energized);
      this.audioEngine.speakHeadline(def.foleyText, headline, () => {
        if (this.scene.isActive() && allDone && !this.playbackActive) {
          this.time.delayedCall(350, () => {
            if (!this.playbackActive && this.panelStates.every((p) => p.energized)) {
              this.startStripPlayback();
            }
          });
        }
      });
      if (!allDone) {
        const nextOpen = this.panelStates.findIndex((p) => !p.energized);
        if (nextOpen >= 0) {
          this.time.delayedCall(650, () => {
            if (this.screen === "playing" && !this.panelStates[nextOpen].energized) {
              this.focusPanel(nextOpen);
            }
          });
        }
      }
    }
    startStripPlayback() {
      if (this.playbackActive) return;
      this.playbackActive = true;
      this.screen = "playback";
      this.playbackIndex = -1;
      this.showBanner("\u2605 FULL COMIC STRIP PLAYBACK! \u2605", "#ffe600", 2200);
      this.time.delayedCall(450, () => this.advancePlaybackPanel(0));
    }
    advancePlaybackPanel(idx) {
      if (!this.playbackActive) return;
      if (idx >= this.currentIssue.panels.length) {
        this.finishIssuePlayback();
        return;
      }
      this.playbackIndex = idx;
      for (let i = 0; i < this.panelVisuals.length; i++) {
        this.refreshPanelVisual(i);
      }
      const def = this.currentIssue.panels[idx];
      const pv = this.panelVisuals[idx];
      const headline = def.alliterationWords.join(" ");
      this.audioEngine.playFoley(def.foleyId);
      this.vfx.spawnSoundRipples(pv.rect.centerX, pv.rect.centerY, 165, [16770560, 58879, 16719482]);
      this.showBanner(`PANEL #${idx + 1} \u{1F50A} "${def.foleyText} ${headline}"`, "#ffe600", 2400);
      this.tweens.add({
        targets: pv.matchedBurstContainer,
        scale: 1.25,
        duration: 180,
        yoyo: true,
        ease: "Back.easeOut"
      });
      this.audioEngine.speakHeadline(def.foleyText, headline, () => {
        if (this.playbackActive) {
          this.time.delayedCall(260, () => this.advancePlaybackPanel(idx + 1));
        }
      });
    }
    finishIssuePlayback() {
      this.playbackActive = false;
      this.playbackIndex = -1;
      this.screen = "playing";
      this.unlockedIssueMax = Math.max(this.unlockedIssueMax, this.issueIndex + 1);
      this.audioEngine.playIssueFanfare();
      const stars = this.mistakes === 0 ? 3 : this.mistakes <= 2 ? 2 : 1;
      this.callbacks.onIssueComplete?.({
        issueNumber: this.currentIssue.number,
        issueTitle: this.currentIssue.title,
        stars,
        score: this.score,
        isFinalIssue: this.issueIndex >= COMIC_ISSUES.length - 1
      });
    }
    showBanner(message, color = "#ffe600", durationMs = 2400) {
      this.bannerText.setText(message).setColor(color);
      const maxW = this.bannerBg.width - 20;
      this.bannerText.setScale(1);
      if (this.bannerText.width > maxW) {
        this.bannerText.setScale(maxW / this.bannerText.width);
      }
      this.bannerContainer.setAlpha(1);
      if (this.bannerTimer) {
        this.bannerTimer.remove(false);
      }
      this.bannerTimer = this.time.delayedCall(durationMs, () => {
        this.tweens.add({
          targets: this.bannerContainer,
          alpha: 0,
          duration: 240
        });
      });
    }
    refreshHud() {
      if (!this.hudIssueText) return;
      this.hudIssueText.setText(`ISSUE #${this.currentIssue.number}: ${this.currentIssue.title}`);
      this.hudProgressText.setText(`PANELS: ${this.energizedCount}/3`);
      this.hudScoreText.setText(`SCORE: ${this.score}`);
      const muted = this.audioEngine?.isMuted() ?? false;
      this.hudMuteText.setText(muted ? "MUTED" : "SFX ON");
      this.hudMuteBg.setFillStyle(muted ? 16740039 : 16770560);
      this.hudPrevBtn.setAlpha(this.issueIndex > 0 ? 1 : 0.4);
      this.hudNextBtn.setAlpha(this.issueIndex < COMIC_ISSUES.length - 1 ? 1 : 0.4);
    }
    stepSimulation(dt) {
      this.elapsedSec += dt;
      const t = this.elapsedSec;
      for (const pv of this.panelVisuals) {
        const state = this.panelStates[pv.index];
        const boosted = state?.energized || this.playbackActive && this.playbackIndex === pv.index;
        const speed = boosted ? 1.85 : 1;
        const amp = boosted ? 1.55 : 0.85;
        const s = pv.actionSprite;
        const bx = pv.actionBaseX;
        const by = pv.actionBaseY;
        const bs = pv.actionBaseScale;
        switch (pv.def.motion) {
          case "lightning":
            s.setPosition(bx + Math.sin(t * 28 * speed) * 2.5 * amp, by + Math.cos(t * 22 * speed) * 2 * amp);
            s.setScale(bs * (1 + 0.04 * amp * Math.sin(t * 16 * speed)));
            break;
          case "fly":
            s.setPosition(bx + Math.sin(t * 3.2 * speed) * 14 * amp, by + Math.cos(t * 4.5 * speed) * 6 * amp);
            s.setAngle(Math.sin(t * 3.2 * speed) * 4 * amp);
            break;
          case "bounce":
            s.setPosition(bx, by - Math.abs(Math.sin(t * 4.2 * speed)) * 18 * amp);
            s.setScale(bs * (1 + 0.04 * Math.sin(t * 8.4 * speed)), bs * (1 - 0.04 * Math.sin(t * 8.4 * speed)));
            break;
          case "sizzle":
            s.setPosition(bx + Math.sin(t * 24 * speed) * 2 * amp, by + Math.sin(t * 7 * speed) * 3 * amp);
            s.setAngle(Math.sin(t * 5 * speed) * 3 * amp);
            break;
          case "splash":
            s.setPosition(bx, by + Math.sin(t * 4.8 * speed) * 5 * amp);
            s.setScale(bs * (1 + 0.045 * amp * Math.sin(t * 6.5 * speed)));
            break;
          case "pop":
            s.setPosition(bx, by - Math.pow(Math.abs(Math.sin(t * 3.4 * speed)), 2) * 16 * amp);
            break;
          case "zap":
            s.setPosition(bx + Math.sin(t * 18 * speed) * 3 * amp, by);
            s.setAngle(Math.sin(t * 6 * speed) * 3.5 * amp);
            break;
          case "rocket":
            s.setPosition(bx + Math.sin(t * 20 * speed) * 2.5 * amp, by - Math.sin(t * 3.5 * speed) * 10 * amp);
            break;
          case "wobble":
            s.setPosition(bx + Math.sin(t * 5 * speed) * 5 * amp, by);
            s.setAngle(Math.sin(t * 5.2 * speed) * 8 * amp);
            break;
          case "roar":
            s.setPosition(bx, by);
            s.setScale(bs * (1 + 0.06 * amp * Math.abs(Math.sin(t * 4.5 * speed))));
            break;
          case "buzz":
            s.setPosition(bx + Math.sin(t * 4.4 * speed) * 13 * amp, by + Math.sin(t * 8.8 * speed) * 8 * amp);
            break;
          case "cannonball":
            s.setPosition(bx, by + Math.sin(t * 4.6 * speed) * 8 * amp);
            s.setAngle(Math.sin(t * 3.2 * speed) * 5 * amp);
            break;
        }
      }
      this.vfx.clearElectric();
      for (const pv of this.panelVisuals) {
        const st = this.panelStates[pv.index];
        const isPlaybackTarget = this.playbackActive && this.playbackIndex === pv.index;
        if (st?.energized || isPlaybackTarget) {
          this.vfx.drawElectricPanelFrame(
            pv.rect.x,
            pv.rect.y,
            pv.rect.width,
            pv.rect.height,
            t + pv.index * 0.7,
            isPlaybackTarget ? 1.35 : 0.95
          );
        }
      }
      this.vfx.update(dt);
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
  };

  // src/main.ts
  function bootstrap() {
    const titleOverlay = document.getElementById("title-overlay");
    const startBtn = document.getElementById("btn-start");
    const completeOverlay = document.getElementById("complete-overlay");
    const completeHeading = document.getElementById("complete-heading");
    const completeStars = document.getElementById("complete-stars");
    const completeStats = document.getElementById("complete-stats");
    const replayBtn = document.getElementById("btn-replay-strip");
    const nextIssueBtn = document.getElementById("btn-next-issue");
    const studioScene = new StudioScene();
    const game = new import_phaser4.default.Game({
      type: import_phaser4.default.AUTO,
      parent: "game-root",
      backgroundColor: "#0d1530",
      width: window.innerWidth,
      height: window.innerHeight,
      scale: {
        mode: import_phaser4.default.Scale.RESIZE,
        autoCenter: import_phaser4.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [BootScene, studioScene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    let sceneReady = false;
    const dismissTitleAndStart = () => {
      if (!sceneReady) return;
      titleOverlay?.classList.add("hidden");
      completeOverlay?.classList.add("hidden");
      studioScene.startGame();
    };
    studioScene.setCallbacks({
      onReady: () => {
        sceneReady = true;
        if (startBtn) {
          startBtn.disabled = false;
          startBtn.textContent = "START STUDIO!";
        }
      },
      onIssueComplete: ({ issueNumber, issueTitle, stars, score, isFinalIssue }) => {
        if (completeHeading) {
          completeHeading.textContent = isFinalIssue ? "STUDIO MASTERPIECE!" : `ISSUE #${issueNumber} ENERGIZED!`;
        }
        if (completeStars) {
          completeStars.textContent = "\u2605".repeat(stars) + "\u2606".repeat(3 - stars);
        }
        if (completeStats) {
          completeStats.textContent = `${issueTitle}  \u2022  Total Score: ${score}`;
        }
        if (nextIssueBtn) {
          nextIssueBtn.textContent = isFinalIssue ? "PLAY AGAIN!" : "NEXT ISSUE \u2192";
        }
        completeOverlay?.classList.remove("hidden");
      }
    });
    startBtn?.addEventListener("click", dismissTitleAndStart);
    window.addEventListener("keydown", (e) => {
      if (studioScene.screen === "title" && (e.code === "Space" || e.code === "Enter")) {
        e.preventDefault();
        dismissTitleAndStart();
      }
    });
    replayBtn?.addEventListener("click", () => {
      completeOverlay?.classList.add("hidden");
      studioScene.replayStrip();
    });
    nextIssueBtn?.addEventListener("click", () => {
      completeOverlay?.classList.add("hidden");
      studioScene.nextIssue();
    });
    const handle = {
      get state() {
        return {
          screen: studioScene.screen,
          score: studioScene.score,
          lives: studioScene.lives,
          issueIndex: studioScene.issueIndex,
          issueTitle: studioScene.currentIssue.title,
          activePanelIndex: studioScene.activePanelIndex,
          energizedCount: studioScene.energizedCount,
          totalPanels: studioScene.currentIssue.panels.length,
          mistakes: studioScene.mistakes,
          muted: studioScene.audioEngine?.isMuted() ?? false,
          player: { x: studioScene.activePanelIndex * 100, y: 0 }
        };
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          studioScene.stepSimulation(dt);
        }
      },
      pause() {
        game.scene.pause("StudioScene");
      },
      resume() {
        game.scene.resume("StudioScene");
      },
      startGame() {
        dismissTitleAndStart();
      },
      selectIssue(index) {
        completeOverlay?.classList.add("hidden");
        studioScene.selectIssue(index);
      },
      placeFoleyOnPanel(foleyId, panelIndex) {
        return studioScene.attemptPlaceFoley(foleyId, panelIndex);
      },
      placeWordOnActivePanel(word) {
        return studioScene.attemptPlaceWord(word, studioScene.activePanelIndex);
      },
      triggerPlayback() {
        studioScene.startStripPlayback();
      }
    };
    window.game = handle;
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrap);
  } else {
    bootstrap();
  }
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXFZbms0Ny9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvU3R1ZGlvU2NlbmUudHMiLCAiLi4vc3JjL2RhdGEvaXNzdWVzLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8vZm9sZXlTeW50aC50cyIsICIuLi9zcmMvdmZ4L0NvbWljVmZ4LnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEJvb3RTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Jvb3RTY2VuZSc7XG5pbXBvcnQgeyBTdHVkaW9TY2VuZSB9IGZyb20gJy4vc2NlbmVzL1N0dWRpb1NjZW5lJztcbmltcG9ydCB0eXBlIHsgRm9sZXlTb3VuZElkLCBHYW1lSGFuZGxlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uIGJvb3RzdHJhcCgpOiB2b2lkIHtcbiAgY29uc3QgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSBhcyBIVE1MRGl2RWxlbWVudCB8IG51bGw7XG4gIGNvbnN0IHN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50IHwgbnVsbDtcbiAgY29uc3QgY29tcGxldGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbXBsZXRlLW92ZXJsYXknKSBhcyBIVE1MRGl2RWxlbWVudCB8IG51bGw7XG4gIGNvbnN0IGNvbXBsZXRlSGVhZGluZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb21wbGV0ZS1oZWFkaW5nJykgYXMgSFRNTEhlYWRpbmdFbGVtZW50IHwgbnVsbDtcbiAgY29uc3QgY29tcGxldGVTdGFycyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb21wbGV0ZS1zdGFycycpIGFzIEhUTUxEaXZFbGVtZW50IHwgbnVsbDtcbiAgY29uc3QgY29tcGxldGVTdGF0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb21wbGV0ZS1zdGF0cycpIGFzIEhUTUxQYXJhZ3JhcGhFbGVtZW50IHwgbnVsbDtcbiAgY29uc3QgcmVwbGF5QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXBsYXktc3RyaXAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudCB8IG51bGw7XG4gIGNvbnN0IG5leHRJc3N1ZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1pc3N1ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50IHwgbnVsbDtcblxuICBjb25zdCBzdHVkaW9TY2VuZSA9IG5ldyBTdHVkaW9TY2VuZSgpO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtcm9vdCcsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzBkMTUzMCcsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtCb290U2NlbmUsIHN0dWRpb1NjZW5lXSxcbiAgfSk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBzYWZlbHlcbiAgZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIGxldCBzY2VuZVJlYWR5ID0gZmFsc2U7XG5cbiAgY29uc3QgZGlzbWlzc1RpdGxlQW5kU3RhcnQgPSAoKSA9PiB7XG4gICAgaWYgKCFzY2VuZVJlYWR5KSByZXR1cm47XG4gICAgdGl0bGVPdmVybGF5Py5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICBjb21wbGV0ZU92ZXJsYXk/LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHN0dWRpb1NjZW5lLnN0YXJ0R2FtZSgpO1xuICB9O1xuXG4gIHN0dWRpb1NjZW5lLnNldENhbGxiYWNrcyh7XG4gICAgb25SZWFkeTogKCkgPT4ge1xuICAgICAgc2NlbmVSZWFkeSA9IHRydWU7XG4gICAgICBpZiAoc3RhcnRCdG4pIHtcbiAgICAgICAgc3RhcnRCdG4uZGlzYWJsZWQgPSBmYWxzZTtcbiAgICAgICAgc3RhcnRCdG4udGV4dENvbnRlbnQgPSAnU1RBUlQgU1RVRElPISc7XG4gICAgICB9XG4gICAgfSxcbiAgICBvbklzc3VlQ29tcGxldGU6ICh7IGlzc3VlTnVtYmVyLCBpc3N1ZVRpdGxlLCBzdGFycywgc2NvcmUsIGlzRmluYWxJc3N1ZSB9KSA9PiB7XG4gICAgICBpZiAoY29tcGxldGVIZWFkaW5nKSB7XG4gICAgICAgIGNvbXBsZXRlSGVhZGluZy50ZXh0Q29udGVudCA9IGlzRmluYWxJc3N1ZVxuICAgICAgICAgID8gJ1NUVURJTyBNQVNURVJQSUVDRSEnXG4gICAgICAgICAgOiBgSVNTVUUgIyR7aXNzdWVOdW1iZXJ9IEVORVJHSVpFRCFgO1xuICAgICAgfVxuICAgICAgaWYgKGNvbXBsZXRlU3RhcnMpIHtcbiAgICAgICAgY29tcGxldGVTdGFycy50ZXh0Q29udGVudCA9ICdcdTI2MDUnLnJlcGVhdChzdGFycykgKyAnXHUyNjA2Jy5yZXBlYXQoMyAtIHN0YXJzKTtcbiAgICAgIH1cbiAgICAgIGlmIChjb21wbGV0ZVN0YXRzKSB7XG4gICAgICAgIGNvbXBsZXRlU3RhdHMudGV4dENvbnRlbnQgPSBgJHtpc3N1ZVRpdGxlfSAgXHUyMDIyICBUb3RhbCBTY29yZTogJHtzY29yZX1gO1xuICAgICAgfVxuICAgICAgaWYgKG5leHRJc3N1ZUJ0bikge1xuICAgICAgICBuZXh0SXNzdWVCdG4udGV4dENvbnRlbnQgPSBpc0ZpbmFsSXNzdWUgPyAnUExBWSBBR0FJTiEnIDogJ05FWFQgSVNTVUUgXHUyMTkyJztcbiAgICAgIH1cbiAgICAgIGNvbXBsZXRlT3ZlcmxheT8uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSxcbiAgfSk7XG5cbiAgc3RhcnRCdG4/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgZGlzbWlzc1RpdGxlQW5kU3RhcnQpO1xuXG4gIC8vIEFsbG93IHByZXNzaW5nIFNwYWNlIG9yIEVudGVyIG9uIHRpdGxlIHNjcmVlblxuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgaWYgKHN0dWRpb1NjZW5lLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5jb2RlID09PSAnU3BhY2UnIHx8IGUuY29kZSA9PT0gJ0VudGVyJykpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIGRpc21pc3NUaXRsZUFuZFN0YXJ0KCk7XG4gICAgfVxuICB9KTtcblxuICByZXBsYXlCdG4/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgIGNvbXBsZXRlT3ZlcmxheT8uY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgc3R1ZGlvU2NlbmUucmVwbGF5U3RyaXAoKTtcbiAgfSk7XG5cbiAgbmV4dElzc3VlQnRuPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICBjb21wbGV0ZU92ZXJsYXk/LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHN0dWRpb1NjZW5lLm5leHRJc3N1ZSgpO1xuICB9KTtcblxuICAvLyBFeHBvc2UgZGV0ZXJtaW5pc3RpYyB3aW5kb3cuZ2FtZSBoYW5kbGVcbiAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHNjcmVlbjogc3R1ZGlvU2NlbmUuc2NyZWVuLFxuICAgICAgICBzY29yZTogc3R1ZGlvU2NlbmUuc2NvcmUsXG4gICAgICAgIGxpdmVzOiBzdHVkaW9TY2VuZS5saXZlcyxcbiAgICAgICAgaXNzdWVJbmRleDogc3R1ZGlvU2NlbmUuaXNzdWVJbmRleCxcbiAgICAgICAgaXNzdWVUaXRsZTogc3R1ZGlvU2NlbmUuY3VycmVudElzc3VlLnRpdGxlLFxuICAgICAgICBhY3RpdmVQYW5lbEluZGV4OiBzdHVkaW9TY2VuZS5hY3RpdmVQYW5lbEluZGV4LFxuICAgICAgICBlbmVyZ2l6ZWRDb3VudDogc3R1ZGlvU2NlbmUuZW5lcmdpemVkQ291bnQsXG4gICAgICAgIHRvdGFsUGFuZWxzOiBzdHVkaW9TY2VuZS5jdXJyZW50SXNzdWUucGFuZWxzLmxlbmd0aCxcbiAgICAgICAgbWlzdGFrZXM6IHN0dWRpb1NjZW5lLm1pc3Rha2VzLFxuICAgICAgICBtdXRlZDogc3R1ZGlvU2NlbmUuYXVkaW9FbmdpbmU/LmlzTXV0ZWQoKSA/PyBmYWxzZSxcbiAgICAgICAgcGxheWVyOiB7IHg6IHN0dWRpb1NjZW5lLmFjdGl2ZVBhbmVsSW5kZXggKiAxMDAsIHk6IDAgfSxcbiAgICAgIH07XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzdHVkaW9TY2VuZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIGdhbWUuc2NlbmUucGF1c2UoJ1N0dWRpb1NjZW5lJyk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBnYW1lLnNjZW5lLnJlc3VtZSgnU3R1ZGlvU2NlbmUnKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZSgpIHtcbiAgICAgIGRpc21pc3NUaXRsZUFuZFN0YXJ0KCk7XG4gICAgfSxcbiAgICBzZWxlY3RJc3N1ZShpbmRleDogbnVtYmVyKSB7XG4gICAgICBjb21wbGV0ZU92ZXJsYXk/LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgc3R1ZGlvU2NlbmUuc2VsZWN0SXNzdWUoaW5kZXgpO1xuICAgIH0sXG4gICAgcGxhY2VGb2xleU9uUGFuZWwoZm9sZXlJZDogRm9sZXlTb3VuZElkLCBwYW5lbEluZGV4OiBudW1iZXIpIHtcbiAgICAgIHJldHVybiBzdHVkaW9TY2VuZS5hdHRlbXB0UGxhY2VGb2xleShmb2xleUlkLCBwYW5lbEluZGV4KTtcbiAgICB9LFxuICAgIHBsYWNlV29yZE9uQWN0aXZlUGFuZWwod29yZDogc3RyaW5nKSB7XG4gICAgICByZXR1cm4gc3R1ZGlvU2NlbmUuYXR0ZW1wdFBsYWNlV29yZCh3b3JkLCBzdHVkaW9TY2VuZS5hY3RpdmVQYW5lbEluZGV4KTtcbiAgICB9LFxuICAgIHRyaWdnZXJQbGF5YmFjaygpIHtcbiAgICAgIHN0dWRpb1NjZW5lLnN0YXJ0U3RyaXBQbGF5YmFjaygpO1xuICAgIH0sXG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG59XG5cbmlmIChkb2N1bWVudC5yZWFkeVN0YXRlID09PSAnbG9hZGluZycpIHtcbiAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcignRE9NQ29udGVudExvYWRlZCcsIGJvb3RzdHJhcCk7XG59IGVsc2Uge1xuICBib290c3RyYXAoKTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0Jvb3RTY2VuZScgfSk7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIC8vIFN0dWRpbyBiYWNrZ3JvdW5kXG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdHVkaW9fYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL3N0dWRpb19iZy5wbmcnKTtcblxuICAgIC8vIENvbWljIHBhbmVsIGJhY2tkcm9wc1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGFuZWxfaGVyb19saWdodG5pbmcnLCAnYXNzZXRzL3BhbmVscy9oZXJvX2xpZ2h0bmluZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BhbmVsX2hlcm9fd2hvb3NoJywgJ2Fzc2V0cy9wYW5lbHMvaGVyb193aG9vc2gucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwYW5lbF9oZXJvX2JvaW5nJywgJ2Fzc2V0cy9wYW5lbHMvaGVyb19ib2luZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BhbmVsX2tpdGNoZW5fc2l6emxlJywgJ2Fzc2V0cy9wYW5lbHMva2l0Y2hlbl9zaXp6bGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwYW5lbF9raXRjaGVuX3NwbGFzaCcsICdhc3NldHMvcGFuZWxzL2tpdGNoZW5fc3BsYXNoLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGFuZWxfc3BhY2VfYmcnLCAnYXNzZXRzL3BhbmVscy9zcGFjZV9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BhbmVsX2p1bmdsZV9iZycsICdhc3NldHMvcGFuZWxzL2p1bmdsZV9iZy5wbmcnKTtcblxuICAgIC8vIFBvcC1hcnQgYnVyc3Qgc3RpY2tlcnNcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2J1cnN0X3llbGxvdycsICdhc3NldHMvc3ByaXRlcy9idXJzdF95ZWxsb3cucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdidXJzdF9tYWdlbnRhJywgJ2Fzc2V0cy9zcHJpdGVzL2J1cnN0X21hZ2VudGEucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdidXJzdF9jeWFuJywgJ2Fzc2V0cy9zcHJpdGVzL2J1cnN0X2N5YW4ucG5nJyk7XG5cbiAgICAvLyBBbmltYXRlZCBwYW5lbCBmb3JlZ3JvdW5kIGFjdGlvbiBzcHJpdGVzXG4gICAgdGhpcy5sb2FkLmltYWdlKCdhY3RfbGlnaHRuaW5nJywgJ2Fzc2V0cy9zcHJpdGVzL2FjdF9saWdodG5pbmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdhY3Rfd2hvb3NoJywgJ2Fzc2V0cy9zcHJpdGVzL2FjdF93aG9vc2gucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdhY3RfYm9pbmcnLCAnYXNzZXRzL3Nwcml0ZXMvYWN0X2JvaW5nLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYWN0X3NpenpsZScsICdhc3NldHMvc3ByaXRlcy9hY3Rfc2l6emxlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYWN0X2tpdGNoZW5fc3BsYXNoJywgJ2Fzc2V0cy9zcHJpdGVzL2FjdF9raXRjaGVuX3NwbGFzaC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FjdF9wb3AnLCAnYXNzZXRzL3Nwcml0ZXMvYWN0X3BvcC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FjdF96YXAnLCAnYXNzZXRzL3Nwcml0ZXMvYWN0X3phcC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FjdF9rYWJvb20nLCAnYXNzZXRzL3Nwcml0ZXMvYWN0X2thYm9vbS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FjdF9jbGFuZycsICdhc3NldHMvc3ByaXRlcy9hY3RfY2xhbmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdhY3Rfcm9hcicsICdhc3NldHMvc3ByaXRlcy9hY3Rfcm9hci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FjdF9idXp6JywgJ2Fzc2V0cy9zcHJpdGVzL2FjdF9idXp6LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYWN0X2p1bmdsZV9zcGxhc2gnLCAnYXNzZXRzL3Nwcml0ZXMvYWN0X2p1bmdsZV9zcGxhc2gucG5nJyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gV2FpdCBmb3Igb2ZmbGluZSBAZm9udC1mYWNlIGNvbWljIGZvbnRzIGJlZm9yZSBlbnRlcmluZyBTdHVkaW9TY2VuZVxuICAgIGNvbnN0IGdvID0gKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZS5zdGFydCgnU3R1ZGlvU2NlbmUnKTtcbiAgICB9O1xuICAgIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHkudGhlbihnbykuY2F0Y2goZ28pO1xuICAgIH0gZWxzZSB7XG4gICAgICBnbygpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IENPTUlDX0lTU1VFUyB9IGZyb20gJy4uL2RhdGEvaXNzdWVzJztcbmltcG9ydCB7IEZvbGV5QXVkaW9FbmdpbmUgfSBmcm9tICcuLi9hdWRpby9mb2xleVN5bnRoJztcbmltcG9ydCB7IENvbWljVmZ4U3lzdGVtIH0gZnJvbSAnLi4vdmZ4L0NvbWljVmZ4JztcbmltcG9ydCB0eXBlIHtcbiAgQ29taWNJc3N1ZSxcbiAgRm9sZXlTb3VuZElkLFxuICBHYW1lU2NyZWVuLFxuICBQYW5lbERlZmluaXRpb24sXG4gIFBhbmVsUnVudGltZVN0YXRlLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBQYW5lbFZpc3VhbCB7XG4gIGluZGV4OiBudW1iZXI7XG4gIGRlZjogUGFuZWxEZWZpbml0aW9uO1xuICByZWN0OiBQaGFzZXIuR2VvbS5SZWN0YW5nbGU7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgZnJhbWVHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgYmdJbWFnZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBhY3Rpb25TcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgYWN0aW9uQmFzZVg6IG51bWJlcjtcbiAgYWN0aW9uQmFzZVk6IG51bWJlcjtcbiAgYWN0aW9uQmFzZVNjYWxlOiBudW1iZXI7XG4gIG1hc2tTaGFwZTogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBkcm9wSGludEdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBkcm9wSGludFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBtYXRjaGVkQnVyc3RDb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHBhbmVsVGFnQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHBhbmVsVGFnVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGNhcHRpb25IZWFkZXJUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgc2xvdEJnczogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZVtdO1xuICBzbG90VGV4dHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W107XG4gIGhpdFpvbmU6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xufVxuXG5pbnRlcmZhY2UgQnVyc3RUaWxlVmlzdWFsIHtcbiAgZm9sZXlJZDogRm9sZXlTb3VuZElkO1xuICBmb2xleVRleHQ6IHN0cmluZztcbiAgYnVyc3RTdHlsZTogc3RyaW5nO1xuICB1c2VkOiBib29sZWFuO1xuICBob21lWDogbnVtYmVyO1xuICBob21lWTogbnVtYmVyO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGJnU3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgdXNlZFN0YW1wOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbn1cblxuaW50ZXJmYWNlIFdvcmRUaWxlVmlzdWFsIHtcbiAgd29yZDogc3RyaW5nO1xuICB1c2VkOiBib29sZWFuO1xuICBob21lWDogbnVtYmVyO1xuICBob21lWTogbnVtYmVyO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGJnOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgU3R1ZGlvQ2FsbGJhY2tzIHtcbiAgb25SZWFkeT86ICgpID0+IHZvaWQ7XG4gIG9uSXNzdWVDb21wbGV0ZT86IChpbmZvOiB7XG4gICAgaXNzdWVOdW1iZXI6IG51bWJlcjtcbiAgICBpc3N1ZVRpdGxlOiBzdHJpbmc7XG4gICAgc3RhcnM6IG51bWJlcjtcbiAgICBzY29yZTogbnVtYmVyO1xuICAgIGlzRmluYWxJc3N1ZTogYm9vbGVhbjtcbiAgfSkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIFN0dWRpb1NjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHVibGljIGF1ZGlvRW5naW5lITogRm9sZXlBdWRpb0VuZ2luZTtcbiAgcHJpdmF0ZSB2ZnghOiBDb21pY1ZmeFN5c3RlbTtcbiAgcHJpdmF0ZSBjYWxsYmFja3M6IFN0dWRpb0NhbGxiYWNrcyA9IHt9O1xuXG4gIC8vIEdhbWUgc3RhdGVcbiAgcHVibGljIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHB1YmxpYyBzY29yZSA9IDA7XG4gIHB1YmxpYyBsaXZlcyA9IDM7XG4gIHB1YmxpYyBpc3N1ZUluZGV4ID0gMDtcbiAgcHVibGljIGFjdGl2ZVBhbmVsSW5kZXggPSAwO1xuICBwdWJsaWMgbWlzdGFrZXMgPSAwO1xuICBwcml2YXRlIHVubG9ja2VkSXNzdWVNYXggPSAwO1xuXG4gIHByaXZhdGUgcGFuZWxTdGF0ZXM6IFBhbmVsUnVudGltZVN0YXRlW10gPSBbXTtcbiAgcHJpdmF0ZSBwYW5lbFZpc3VhbHM6IFBhbmVsVmlzdWFsW10gPSBbXTtcbiAgcHJpdmF0ZSBidXJzdFRpbGVzOiBCdXJzdFRpbGVWaXN1YWxbXSA9IFtdO1xuICBwcml2YXRlIHdvcmRUaWxlczogV29yZFRpbGVWaXN1YWxbXSA9IFtdO1xuXG4gIC8vIFNlbGVjdGlvbiAvIGRyYWcgc3RhdGVcbiAgcHJpdmF0ZSBzZWxlY3RlZEJ1cnN0SWQ6IEZvbGV5U291bmRJZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdnaW5nQnVyc3Q6IEJ1cnN0VGlsZVZpc3VhbCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdnaW5nV29yZDogV29yZFRpbGVWaXN1YWwgfCBudWxsID0gbnVsbDtcblxuICAvLyBQZXJzaXN0ZW50IHZpc3VhbCBsYXllcnNcbiAgcHJpdmF0ZSBzdHVkaW9CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBib2FyZEJhY2tkcm9wR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRyYXlCYWNrZHJvcEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBodWRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHRyYXlDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHBhbmVsc1Jvb3QhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuXG4gIC8vIEhVRCB0ZXh0IGVsZW1lbnRzXG4gIHByaXZhdGUgaHVkSXNzdWVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkUHJvZ3Jlc3NUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkU2NvcmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkTXV0ZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWRNdXRlQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGh1ZFByZXZCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGh1ZE5leHRCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHRyYXlGb2xleUhlYWRlciE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHRyYXlXb3JkSGVhZGVyITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gQmFubmVyIC8gdGlja2VyXG4gIHByaXZhdGUgYmFubmVyQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBiYW5uZXJCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgYmFubmVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJhbm5lclRpbWVyOiBQaGFzZXIuVGltZS5UaW1lckV2ZW50IHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gUGxheWJhY2sgc3RhdGVcbiAgcHJpdmF0ZSBwbGF5YmFja0luZGV4ID0gLTE7XG4gIHByaXZhdGUgcGxheWJhY2tBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBlbGFwc2VkU2VjID0gMDtcblxuICAvLyBMYXlvdXQgbWV0cmljc1xuICBwcml2YXRlIGxheW91dFcgPSAxMjgwO1xuICBwcml2YXRlIGxheW91dEggPSA3MjA7XG5cbiAgLy8gQm91bmQgcmVzaXplIGhhbmRsZXIgZm9yIGNsZWFuIHRlYXJkb3duXG4gIHByaXZhdGUgb25SZXNpemVCb3VuZCA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgIHRoaXMubGF5b3V0VyA9IGdhbWVTaXplLndpZHRoO1xuICAgIHRoaXMubGF5b3V0SCA9IGdhbWVTaXplLmhlaWdodDtcbiAgICB0aGlzLnJlYnVpbGRMYXlvdXQoKTtcbiAgfTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1N0dWRpb1NjZW5lJyB9KTtcbiAgfVxuXG4gIHNldENhbGxiYWNrcyhjYjogU3R1ZGlvQ2FsbGJhY2tzKTogdm9pZCB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYjtcbiAgfVxuXG4gIGdldCBjdXJyZW50SXNzdWUoKTogQ29taWNJc3N1ZSB7XG4gICAgcmV0dXJuIENPTUlDX0lTU1VFU1t0aGlzLmlzc3VlSW5kZXhdID8/IENPTUlDX0lTU1VFU1swXTtcbiAgfVxuXG4gIGdldCBlbmVyZ2l6ZWRDb3VudCgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLnBhbmVsU3RhdGVzLmZpbHRlcigocCkgPT4gcC5lbmVyZ2l6ZWQpLmxlbmd0aDtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItcnVuIGZsYWdzIHNhZmVseVxuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxpdmVzID0gMztcbiAgICB0aGlzLmlzc3VlSW5kZXggPSAwO1xuICAgIHRoaXMuYWN0aXZlUGFuZWxJbmRleCA9IDA7XG4gICAgdGhpcy5taXN0YWtlcyA9IDA7XG4gICAgdGhpcy51bmxvY2tlZElzc3VlTWF4ID0gMDtcbiAgICB0aGlzLnNlbGVjdGVkQnVyc3RJZCA9IG51bGw7XG4gICAgdGhpcy5kcmFnZ2luZ0J1cnN0ID0gbnVsbDtcbiAgICB0aGlzLmRyYWdnaW5nV29yZCA9IG51bGw7XG4gICAgdGhpcy5wbGF5YmFja0FjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMucGxheWJhY2tJbmRleCA9IC0xO1xuICAgIHRoaXMuZWxhcHNlZFNlYyA9IDA7XG5cbiAgICB0aGlzLmxheW91dFcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIHRoaXMubGF5b3V0SCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgaWYgKCF0aGlzLmF1ZGlvRW5naW5lKSB7XG4gICAgICB0aGlzLmF1ZGlvRW5naW5lID0gbmV3IEZvbGV5QXVkaW9FbmdpbmUoKTtcbiAgICB9XG5cbiAgICAvLyBCYWNrZ3JvdW5kIGltYWdlXG4gICAgdGhpcy5zdHVkaW9CZyA9IHRoaXMuYWRkLmltYWdlKHRoaXMubGF5b3V0VyAvIDIsIHRoaXMubGF5b3V0SCAvIDIsICdzdHVkaW9fYmcnKS5zZXREZXB0aCgwKTtcblxuICAgIC8vIEdyYXBoaWNzIGxheWVyc1xuICAgIHRoaXMuYm9hcmRCYWNrZHJvcEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy50cmF5QmFja2Ryb3BHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDgpO1xuXG4gICAgLy8gUm9vdCBjb250YWluZXJzXG4gICAgdGhpcy5wYW5lbHNSb290ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEyKTtcbiAgICB0aGlzLnRyYXlDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjIpO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDUwKTtcblxuICAgIC8vIFZGWCBsYXllclxuICAgIHRoaXMudmZ4ID0gbmV3IENvbWljVmZ4U3lzdGVtKHRoaXMpO1xuXG4gICAgLy8gRmxvYXRpbmcgZmVlZGJhY2sgLyB2b2ljZS1vdmVyIGJhbm5lclxuICAgIHRoaXMuYmFubmVyQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKHRoaXMubGF5b3V0VyAvIDIsIDApLnNldERlcHRoKDYwKS5zZXRBbHBoYSgwKTtcbiAgICB0aGlzLmJhbm5lckJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgNDgwLCAzNCwgMHgxMTExMTEsIDAuOTQpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMywgMHhmZmU2MDApO1xuICAgIHRoaXMuYmFubmVyVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZlNjAwJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5iYW5uZXJDb250YWluZXIuYWRkKFt0aGlzLmJhbm5lckJnLCB0aGlzLmJhbm5lclRleHRdKTtcblxuICAgIHRoaXMuYnVpbGRIdWQoKTtcbiAgICB0aGlzLmxvYWRJc3N1ZSgwLCBmYWxzZSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1PTkUnLCAoKSA9PiB0aGlzLmZvY3VzUGFuZWwoMCkpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVRXTycsICgpID0+IHRoaXMuZm9jdXNQYW5lbCgxKSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tVEhSRUUnLCAoKSA9PiB0aGlzLmZvY3VzUGFuZWwoMikpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLU0nLCAoKSA9PiB0aGlzLnRvZ2dsZU11dGUoKSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tUicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMuZW5lcmdpemVkQ291bnQgPT09IDMpIHtcbiAgICAgICAgdGhpcy5zdGFydFN0cmlwUGxheWJhY2soKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIEdsb2JhbCBkcmFnIGhhbmRsZXJzXG4gICAgdGhpcy5pbnB1dC5vbignZHJhZycsIChfcG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIsIGdhbWVPYmplY3Q6IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0LCBkcmFnWDogbnVtYmVyLCBkcmFnWTogbnVtYmVyKSA9PiB7XG4gICAgICBpZiAoZ2FtZU9iamVjdCBpbnN0YW5jZW9mIFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIpIHtcbiAgICAgICAgZ2FtZU9iamVjdC5zZXRQb3NpdGlvbihkcmFnWCwgZHJhZ1kpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbignZHJhZ2VuZCcsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgZ2FtZU9iamVjdDogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3QpID0+IHtcbiAgICAgIGlmICh0aGlzLmRyYWdnaW5nQnVyc3QgJiYgZ2FtZU9iamVjdCA9PT0gdGhpcy5kcmFnZ2luZ0J1cnN0LmNvbnRhaW5lcikge1xuICAgICAgICB0aGlzLmhhbmRsZUJ1cnN0RHJvcCh0aGlzLmRyYWdnaW5nQnVyc3QsIHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgICAgdGhpcy5kcmFnZ2luZ0J1cnN0ID0gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5kcmFnZ2luZ1dvcmQgJiYgZ2FtZU9iamVjdCA9PT0gdGhpcy5kcmFnZ2luZ1dvcmQuY29udGFpbmVyKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlV29yZERyb3AodGhpcy5kcmFnZ2luZ1dvcmQsIHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgICAgdGhpcy5kcmFnZ2luZ1dvcmQgPSBudWxsO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5vblJlc2l6ZUJvdW5kKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgICAgdGhpcy5hdWRpb0VuZ2luZT8uc3RvcFNwZWVjaCgpO1xuICAgICAgdGhpcy52Zng/LmRlc3Ryb3koKTtcbiAgICB9KTtcblxuICAgIHRoaXMuY2FsbGJhY2tzLm9uUmVhZHk/LigpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvRW5naW5lLmluaXRBbmRVbmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvRW5naW5lLnBsYXlVaVNuYXAoKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMucGFuZWxWaXN1YWxzLmxlbmd0aDsgaSsrKSB7XG4gICAgICB0aGlzLnJlZnJlc2hQYW5lbFZpc3VhbChpKTtcbiAgICB9XG4gICAgdGhpcy5zaG93QmFubmVyKCdEcm9wIGEgU291bmQgQnVyc3Qgb250byBhIG1hdGNoaW5nIHBhbmVsICYgcGljayAzIHdvcmRzIHdpdGggdGhlIHNhbWUgc3RhcnRpbmcgc291bmQhJywgJyNmZmU2MDAnLCA0MjAwKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW9FbmdpbmUudG9nZ2xlTXV0ZSgpO1xuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICB9XG5cbiAgcHVibGljIHNlbGVjdElzc3VlKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkID0gUGhhc2VyLk1hdGguQ2xhbXAoaW5kZXgsIDAsIENPTUlDX0lTU1VFUy5sZW5ndGggLSAxKTtcbiAgICB0aGlzLmxvYWRJc3N1ZShjbGFtcGVkLCB0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyBuZXh0SXNzdWUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaXNzdWVJbmRleCA8IENPTUlDX0lTU1VFUy5sZW5ndGggLSAxKSB7XG4gICAgICB0aGlzLmxvYWRJc3N1ZSh0aGlzLmlzc3VlSW5kZXggKyAxLCB0cnVlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gTG9vcCBiYWNrIHRvIElzc3VlIDEgZm9yIHJlcGxheWFiaWxpdHlcbiAgICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgICAgdGhpcy5sb2FkSXNzdWUoMCwgdHJ1ZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHJlcGxheVN0cmlwKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRTdHJpcFBsYXliYWNrKCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkSHVkKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcblxuICAgIC8vIElzc3VlIG5hdmlnYXRpb24gJiB0aXRsZSBwaWxsXG4gICAgdGhpcy5odWRQcmV2QnRuID0gdGhpcy5jcmVhdGVTbWFsbEh1ZEJ0bignPCcsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMuaXNzdWVJbmRleCA+IDApIHtcbiAgICAgICAgdGhpcy5hdWRpb0VuZ2luZS5wbGF5VWlQaWNrKCk7XG4gICAgICAgIHRoaXMubG9hZElzc3VlKHRoaXMuaXNzdWVJbmRleCAtIDEsIHRydWUpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuaHVkTmV4dEJ0biA9IHRoaXMuY3JlYXRlU21hbGxIdWRCdG4oJz4nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLmlzc3VlSW5kZXggPCBDT01JQ19JU1NVRVMubGVuZ3RoIC0gMSkge1xuICAgICAgICB0aGlzLmF1ZGlvRW5naW5lLnBsYXlVaVBpY2soKTtcbiAgICAgICAgdGhpcy5sb2FkSXNzdWUodGhpcy5pc3N1ZUluZGV4ICsgMSwgdHJ1ZSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmh1ZElzc3VlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQmFuZ2VycywgY3Vyc2l2ZScsXG4gICAgICAgIGZvbnRTaXplOiAnMjRweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZTYwMCcsXG4gICAgICAgIHN0cm9rZTogJyMxMTExMTEnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICAgIGxldHRlclNwYWNpbmc6IDEuNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLmh1ZFByb2dyZXNzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQmFuZ2VycywgY3Vyc2l2ZScsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGNvbG9yOiAnIzAwZTVmZicsXG4gICAgICAgIHN0cm9rZTogJyMxMTExMTEnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICAgIGxldHRlclNwYWNpbmc6IDEsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLmh1ZFNjb3JlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQmFuZ2VycywgY3Vyc2l2ZScsXG4gICAgICAgIGZvbnRTaXplOiAnMjJweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIHN0cm9rZTogJyMxMTExMTEnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICAgIGxldHRlclNwYWNpbmc6IDEsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwLjUpO1xuXG4gICAgdGhpcy5odWRNdXRlQmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCA4OCwgMzQsIDB4ZmZlNjAwKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDMsIDB4MTExMTExKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLmh1ZE11dGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTRlggT04nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdCYW5nZXJzLCBjdXJzaXZlJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgY29sb3I6ICcjMTExMTExJyxcbiAgICAgICAgbGV0dGVyU3BhY2luZzogMSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmh1ZE11dGVCZy5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvRW5naW5lLmluaXRBbmRVbmxvY2soKTtcbiAgICAgIHRoaXMudG9nZ2xlTXV0ZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMuaHVkUHJldkJ0bixcbiAgICAgIHRoaXMuaHVkTmV4dEJ0bixcbiAgICAgIHRoaXMuaHVkSXNzdWVUZXh0LFxuICAgICAgdGhpcy5odWRQcm9ncmVzc1RleHQsXG4gICAgICB0aGlzLmh1ZFNjb3JlVGV4dCxcbiAgICAgIHRoaXMuaHVkTXV0ZUJnLFxuICAgICAgdGhpcy5odWRNdXRlVGV4dCxcbiAgICBdKTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVNtYWxsSHVkQnRuKGxhYmVsOiBzdHJpbmcsIG9uQ2xpY2s6ICgpID0+IHZvaWQpOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHtcbiAgICBjb25zdCBjID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMzIsIDMyLCAweDAwZTVmZilcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgzLCAweDExMTExMSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIGxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdCYW5nZXJzLCBjdXJzaXZlJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgY29sb3I6ICcjMTExMTExJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgYmcub24oJ3BvaW50ZXJkb3duJywgb25DbGljayk7XG4gICAgYy5hZGQoW2JnLCB0eHRdKTtcbiAgICByZXR1cm4gYztcbiAgfVxuXG4gIHByaXZhdGUgbG9hZElzc3VlKGluZGV4OiBudW1iZXIsIHNldFBsYXlpbmc6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvRW5naW5lPy5zdG9wU3BlZWNoKCk7XG4gICAgdGhpcy5pc3N1ZUluZGV4ID0gaW5kZXg7XG4gICAgdGhpcy5hY3RpdmVQYW5lbEluZGV4ID0gMDtcbiAgICB0aGlzLm1pc3Rha2VzID0gMDtcbiAgICB0aGlzLnNlbGVjdGVkQnVyc3RJZCA9IG51bGw7XG4gICAgdGhpcy5wbGF5YmFja0FjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMucGxheWJhY2tJbmRleCA9IC0xO1xuICAgIGlmIChzZXRQbGF5aW5nKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB9XG5cbiAgICB0aGlzLnBhbmVsU3RhdGVzID0gdGhpcy5jdXJyZW50SXNzdWUucGFuZWxzLm1hcCgoKSA9PiAoe1xuICAgICAgZm9sZXlNYXRjaGVkOiBmYWxzZSxcbiAgICAgIHBsYWNlZFdvcmRzOiBbbnVsbCwgbnVsbCwgbnVsbF0sXG4gICAgICBlbmVyZ2l6ZWQ6IGZhbHNlLFxuICAgIH0pKTtcblxuICAgIHRoaXMucmVidWlsZExheW91dCgpO1xuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuXG4gICAgaWYgKHNldFBsYXlpbmcpIHtcbiAgICAgIHRoaXMuc2hvd0Jhbm5lcihgJHt0aGlzLmN1cnJlbnRJc3N1ZS50YWdsaW5lfWAsICcjMDBlNWZmJywgMzAwMCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkTGF5b3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IFcgPSB0aGlzLmxheW91dFc7XG4gICAgY29uc3QgSCA9IHRoaXMubGF5b3V0SDtcbiAgICBjb25zdCBjb21wYWN0ID0gSCA8IDQ2MCB8fCBXIDwgNzYwO1xuXG4gICAgLy8gQ292ZXIgc3R1ZGlvIGJhY2tkcm9wIGNsZWFubHlcbiAgICB0aGlzLnN0dWRpb0JnLnNldFBvc2l0aW9uKFcgLyAyLCBIIC8gMik7XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KFcgLyB0aGlzLnN0dWRpb0JnLndpZHRoLCBIIC8gdGhpcy5zdHVkaW9CZy5oZWlnaHQpO1xuICAgIHRoaXMuc3R1ZGlvQmcuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICAvLyBTYWZlIG1hcmdpbnMgKGtlZXAgdG9wLWxlZnQgY2xlYXIgb2YgaG9zdCBQbGF5IG1lbnUpXG4gICAgY29uc3QgdG9wQmFySCA9IGNvbXBhY3QgPyA0MCA6IDUwO1xuICAgIGNvbnN0IHNhZmVMZWZ0ID0gY29tcGFjdCA/IDY0IDogNzI7XG4gICAgY29uc3Qgc2FmZVJpZ2h0ID0gMTg7XG5cbiAgICAvLyBQb3NpdGlvbiBIVURcbiAgICBjb25zdCBodWRZID0gdG9wQmFySCAvIDIgKyA0O1xuICAgIHRoaXMuaHVkUHJldkJ0bi5zZXRQb3NpdGlvbihzYWZlTGVmdCArIDE0LCBodWRZKTtcbiAgICB0aGlzLmh1ZE5leHRCdG4uc2V0UG9zaXRpb24oc2FmZUxlZnQgKyA1MiwgaHVkWSk7XG4gICAgdGhpcy5odWRJc3N1ZVRleHRcbiAgICAgIC5zZXRQb3NpdGlvbihzYWZlTGVmdCArIDc2LCBodWRZKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMThweCcgOiAnMjRweCcpO1xuXG4gICAgdGhpcy5odWRNdXRlQmcuc2V0UG9zaXRpb24oVyAtIHNhZmVSaWdodCAtIDQ0LCBodWRZKS5zZXRTaXplKDg0LCBjb21wYWN0ID8gMzAgOiAzNCk7XG4gICAgdGhpcy5odWRNdXRlVGV4dC5zZXRQb3NpdGlvbihXIC0gc2FmZVJpZ2h0IC0gNDQsIGh1ZFkpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTVweCcgOiAnMThweCcpO1xuXG4gICAgdGhpcy5odWRTY29yZVRleHRcbiAgICAgIC5zZXRQb3NpdGlvbihXIC0gc2FmZVJpZ2h0IC0gMTAwLCBodWRZKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTdweCcgOiAnMjJweCcpO1xuXG4gICAgdGhpcy5odWRQcm9ncmVzc1RleHRcbiAgICAgIC5zZXRQb3NpdGlvbihXICogMC41NiwgaHVkWSlcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzE2cHgnIDogJzIwcHgnKTtcblxuICAgIC8vIENvbXB1dGUgQ29taWMgQm9hcmQgJiBUcmF5IGJvdW5kc1xuICAgIGNvbnN0IHNpZGVQYWQgPSBjb21wYWN0ID8gMTIgOiAyNDtcbiAgICBjb25zdCBib2FyZFRvcCA9IHRvcEJhckggKyAoY29tcGFjdCA/IDYgOiAxMik7XG4gICAgY29uc3QgdHJheUggPSBNYXRoLnJvdW5kKFBoYXNlci5NYXRoLkNsYW1wKEggKiAoY29tcGFjdCA/IDAuMzQgOiAwLjMwKSwgY29tcGFjdCA/IDEyNiA6IDE3NiwgMjMyKSk7XG4gICAgY29uc3QgYmFubmVyR2FwID0gY29tcGFjdCA/IDI0IDogMzQ7XG4gICAgY29uc3QgYm9hcmRIID0gTWF0aC5tYXgoMTUwLCBIIC0gYm9hcmRUb3AgLSB0cmF5SCAtIGJhbm5lckdhcCAtIDEwKTtcbiAgICBjb25zdCBib2FyZFcgPSBXIC0gc2lkZVBhZCAqIDI7XG4gICAgY29uc3QgYm9hcmRYID0gc2lkZVBhZDtcblxuICAgIC8vIERyYXcgdG9wIEhVRCBiYXIgYmFja2luZyAmIGNvbWljIHN0cmlwIHBhZ2UgYmFja2luZ1xuICAgIHRoaXMuYm9hcmRCYWNrZHJvcEdmeC5jbGVhcigpO1xuICAgIHRoaXMuYm9hcmRCYWNrZHJvcEdmeC5maWxsU3R5bGUoMHgwYjEwMjQsIDAuODYpO1xuICAgIHRoaXMuYm9hcmRCYWNrZHJvcEdmeC5maWxsUmVjdCgwLCAwLCBXLCB0b3BCYXJIICsgNCk7XG4gICAgdGhpcy5ib2FyZEJhY2tkcm9wR2Z4LmxpbmVTdHlsZSgzLCAweDExMTExMSwgMSk7XG4gICAgdGhpcy5ib2FyZEJhY2tkcm9wR2Z4LmxpbmVCZXR3ZWVuKDAsIHRvcEJhckggKyA0LCBXLCB0b3BCYXJIICsgNCk7XG4gICAgdGhpcy5ib2FyZEJhY2tkcm9wR2Z4LmxpbmVTdHlsZSgyLCAweDAwZTVmZiwgMC41KTtcbiAgICB0aGlzLmJvYXJkQmFja2Ryb3BHZngubGluZUJldHdlZW4oMCwgdG9wQmFySCArIDEsIFcsIHRvcEJhckggKyAxKTtcblxuICAgIC8vIENvbWljIGhhcmQgc2hhZG93XG4gICAgdGhpcy5ib2FyZEJhY2tkcm9wR2Z4LmZpbGxTdHlsZSgweDBiMGUxYywgMC41NSk7XG4gICAgdGhpcy5ib2FyZEJhY2tkcm9wR2Z4LmZpbGxSZWN0KGJvYXJkWCArIDcsIGJvYXJkVG9wICsgNywgYm9hcmRXLCBib2FyZEgpO1xuICAgIC8vIFdhcm0gY29taWMgbmV3c3ByaW50IHBhZ2VcbiAgICB0aGlzLmJvYXJkQmFja2Ryb3BHZnguZmlsbFN0eWxlKDB4ZmZmOWU2LCAxKTtcbiAgICB0aGlzLmJvYXJkQmFja2Ryb3BHZnguZmlsbFJlY3QoYm9hcmRYLCBib2FyZFRvcCwgYm9hcmRXLCBib2FyZEgpO1xuICAgIHRoaXMuYm9hcmRCYWNrZHJvcEdmeC5saW5lU3R5bGUoNCwgMHgxMTExMTEsIDEpO1xuICAgIHRoaXMuYm9hcmRCYWNrZHJvcEdmeC5zdHJva2VSZWN0KGJvYXJkWCwgYm9hcmRUb3AsIGJvYXJkVywgYm9hcmRIKTtcblxuICAgIC8vIFBvc2l0aW9uIGJhbm5lciBiZXR3ZWVuIGJvYXJkIGFuZCB0cmF5XG4gICAgY29uc3QgYmFubmVyWSA9IGJvYXJkVG9wICsgYm9hcmRIICsgYmFubmVyR2FwIC8gMjtcbiAgICB0aGlzLmJhbm5lckNvbnRhaW5lci5zZXRQb3NpdGlvbihXIC8gMiwgYmFubmVyWSk7XG4gICAgY29uc3QgYmFubmVyVyA9IE1hdGgubWluKFcgLSAzNiwgNjYwKTtcbiAgICB0aGlzLmJhbm5lckJnLnNldFNpemUoYmFubmVyVywgY29tcGFjdCA/IDI0IDogMzApO1xuICAgIHRoaXMuYmFubmVyVGV4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEycHgnIDogJzE1cHgnKTtcblxuICAgIC8vIFJlYnVpbGQgMyBjb21pYyBwYW5lbHMgaW5zaWRlIHRoZSBjb21pYyBwYWdlXG4gICAgdGhpcy5idWlsZENvbWljUGFuZWxzKGJvYXJkWCwgYm9hcmRUb3AsIGJvYXJkVywgYm9hcmRILCBjb21wYWN0KTtcblxuICAgIC8vIERyYXcgRm9sZXkgU291bmRib2FyZCBUcmF5XG4gICAgY29uc3QgdHJheVkgPSBIIC0gdHJheUggLSA2O1xuICAgIGNvbnN0IHRyYXlYID0gc2lkZVBhZDtcbiAgICBjb25zdCB0cmF5VyA9IGJvYXJkVztcbiAgICB0aGlzLnRyYXlCYWNrZHJvcEdmeC5jbGVhcigpO1xuICAgIHRoaXMudHJheUJhY2tkcm9wR2Z4LmZpbGxTdHlsZSgweDBiMGUxYywgMC43KTtcbiAgICB0aGlzLnRyYXlCYWNrZHJvcEdmeC5maWxsUmVjdCh0cmF5WCArIDUsIHRyYXlZICsgNSwgdHJheVcsIHRyYXlIKTtcbiAgICB0aGlzLnRyYXlCYWNrZHJvcEdmeC5maWxsU3R5bGUoMHgxNDFkM2QsIDAuOTYpO1xuICAgIHRoaXMudHJheUJhY2tkcm9wR2Z4LmZpbGxSZWN0KHRyYXlYLCB0cmF5WSwgdHJheVcsIHRyYXlIKTtcbiAgICB0aGlzLnRyYXlCYWNrZHJvcEdmeC5saW5lU3R5bGUoNCwgMHgxMTExMTEsIDEpO1xuICAgIHRoaXMudHJheUJhY2tkcm9wR2Z4LnN0cm9rZVJlY3QodHJheVgsIHRyYXlZLCB0cmF5VywgdHJheUgpO1xuXG4gICAgLy8gRGl2aWRlciBiZXR3ZWVuIEZvbGV5IEJ1cnN0cyAobGVmdCA0NCUpIGFuZCBBbGxpdGVyYXRpb24gV29yZHMgKHJpZ2h0IDU2JSlcbiAgICBjb25zdCBzcGxpdFggPSB0cmF5WCArIE1hdGgucm91bmQodHJheVcgKiAwLjQ0KTtcbiAgICB0aGlzLnRyYXlCYWNrZHJvcEdmeC5saW5lU3R5bGUoMywgMHgwMGU1ZmYsIDAuNTUpO1xuICAgIHRoaXMudHJheUJhY2tkcm9wR2Z4LmxpbmVCZXR3ZWVuKHNwbGl0WCwgdHJheVkgKyA4LCBzcGxpdFgsIHRyYXlZICsgdHJheUggLSA4KTtcblxuICAgIHRoaXMuYnVpbGRTb3VuZGJvYXJkVHJheSh0cmF5WCwgdHJheVksIHRyYXlXLCB0cmF5SCwgc3BsaXRYLCBjb21wYWN0KTtcbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRDb21pY1BhbmVscyhcbiAgICBib2FyZFg6IG51bWJlcixcbiAgICBib2FyZFRvcDogbnVtYmVyLFxuICAgIGJvYXJkVzogbnVtYmVyLFxuICAgIGJvYXJkSDogbnVtYmVyLFxuICAgIGNvbXBhY3Q6IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgLy8gQ2xlYW4gdXAgb2xkIHZpc3VhbHNcbiAgICB0aGlzLnBhbmVsc1Jvb3QucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMucGFuZWxWaXN1YWxzID0gW107XG5cbiAgICBjb25zdCBndXR0ZXIgPSBjb21wYWN0ID8gMTAgOiAxNjtcbiAgICBjb25zdCBwYW5lbFcgPSBNYXRoLmZsb29yKChib2FyZFcgLSBndXR0ZXIgKiA0KSAvIDMpO1xuICAgIGNvbnN0IHBhbmVsSCA9IGJvYXJkSCAtIGd1dHRlciAqIDI7XG4gICAgY29uc3QgY2FwdGlvbkggPSBNYXRoLnJvdW5kKFBoYXNlci5NYXRoLkNsYW1wKHBhbmVsSCAqIDAuMjgsIGNvbXBhY3QgPyA0OCA6IDY2LCA5NCkpO1xuICAgIGNvbnN0IGFydEggPSBwYW5lbEggLSBjYXB0aW9uSDtcblxuICAgIHRoaXMuY3VycmVudElzc3VlLnBhbmVscy5mb3JFYWNoKChkZWYsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgcHggPSBib2FyZFggKyBndXR0ZXIgKyBpZHggKiAocGFuZWxXICsgZ3V0dGVyKTtcbiAgICAgIGNvbnN0IHB5ID0gYm9hcmRUb3AgKyBndXR0ZXI7XG4gICAgICBjb25zdCByZWN0ID0gbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZShweCwgcHksIHBhbmVsVywgcGFuZWxIKTtcbiAgICAgIGNvbnN0IHN0YXRlID0gdGhpcy5wYW5lbFN0YXRlc1tpZHhdO1xuXG4gICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgICBjb25zdCBmcmFtZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBtYXNrU2hhcGUgPSB0aGlzLm1ha2UuZ3JhcGhpY3MoeyB4OiAwLCB5OiAwIH0pO1xuXG4gICAgICAvLyBQYW5lbCBiYWNrZHJvcCBpbWFnZSBcdTIwMTQgY3JvcHBlZCBjbGVhbmx5IHRvIHRoZSBleGFjdCBhcnQgcmVjdGFuZ2xlXG4gICAgICBjb25zdCBiZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UocHggKyBwYW5lbFcgLyAyLCBweSArIGFydEggLyAyLCBkZWYuYmdLZXkpO1xuICAgICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHBhbmVsVyAvIGJnSW1hZ2Uud2lkdGgsIGFydEggLyBiZ0ltYWdlLmhlaWdodCk7XG4gICAgICBiZ0ltYWdlLnNldFNjYWxlKGJnU2NhbGUpO1xuICAgICAgY29uc3QgY3JvcFcgPSBwYW5lbFcgLyBiZ1NjYWxlO1xuICAgICAgY29uc3QgY3JvcEggPSBhcnRIIC8gYmdTY2FsZTtcbiAgICAgIGJnSW1hZ2Uuc2V0Q3JvcCgoYmdJbWFnZS53aWR0aCAtIGNyb3BXKSAvIDIsIChiZ0ltYWdlLmhlaWdodCAtIGNyb3BIKSAvIDIsIGNyb3BXLCBjcm9wSCk7XG4gICAgICBpZiAoIXN0YXRlLmVuZXJnaXplZCkge1xuICAgICAgICBiZ0ltYWdlLnNldFRpbnQoMHhjNWQyZTgpO1xuICAgICAgfVxuXG4gICAgICAvLyBBbmltYXRlZCBmb3JlZ3JvdW5kIGFjdGlvbiBzcHJpdGVcbiAgICAgIGNvbnN0IGFjdGlvbkJhc2VYID0gcHggKyBwYW5lbFcgKiAwLjQyO1xuICAgICAgY29uc3QgYWN0aW9uQmFzZVkgPSBweSArIGFydEggKiAwLjU2O1xuICAgICAgY29uc3QgYWN0aW9uU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoYWN0aW9uQmFzZVgsIGFjdGlvbkJhc2VZLCBkZWYuc3ByaXRlS2V5KTtcbiAgICAgIGNvbnN0IGZpdFcgPSBwYW5lbFcgKiAwLjU4O1xuICAgICAgY29uc3QgZml0SCA9IGFydEggKiAwLjc4O1xuICAgICAgY29uc3QgYWN0aW9uQmFzZVNjYWxlID0gTWF0aC5taW4oZml0VyAvIGFjdGlvblNwcml0ZS53aWR0aCwgZml0SCAvIGFjdGlvblNwcml0ZS5oZWlnaHQpO1xuICAgICAgYWN0aW9uU3ByaXRlLnNldFNjYWxlKGFjdGlvbkJhc2VTY2FsZSk7XG5cbiAgICAgIC8vIFBhbmVsICMgdGFnICh0b3AtbGVmdClcbiAgICAgIGNvbnN0IHRhZ1cgPSBjb21wYWN0ID8gMjggOiAzNDtcbiAgICAgIGNvbnN0IHRhZ0ggPSBjb21wYWN0ID8gMjIgOiAyNjtcbiAgICAgIGNvbnN0IHBhbmVsVGFnQmcgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKHB4ICsgdGFnVyAvIDIgKyA0LCBweSArIHRhZ0ggLyAyICsgNCwgdGFnVywgdGFnSCwgMHhmZmU2MDApXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgyLjUsIDB4MTExMTExKTtcbiAgICAgIGNvbnN0IHBhbmVsVGFnVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHB4ICsgdGFnVyAvIDIgKyA0LCBweSArIHRhZ0ggLyAyICsgNCwgYCMke2lkeCArIDF9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdCYW5nZXJzLCBjdXJzaXZlJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxNHB4JyA6ICcxN3B4JyxcbiAgICAgICAgICBjb2xvcjogJyMxMTExMTEnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIC8vIEZvbGV5IGJ1cnN0IGRyb3AgdGFyZ2V0ICh0b3AtcmlnaHQgaW5zaWRlIGFydCBhcmVhKVxuICAgICAgY29uc3QgYnVyc3RYID0gcHggKyBwYW5lbFcgKiAwLjc0O1xuICAgICAgY29uc3QgYnVyc3RZID0gcHkgKyBhcnRIICogMC4zMDtcbiAgICAgIGNvbnN0IGRyb3BIaW50R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IGRyb3BXID0gTWF0aC5taW4ocGFuZWxXICogMC40NCwgMTM0KTtcbiAgICAgIGNvbnN0IGRyb3BIID0gTWF0aC5taW4oYXJ0SCAqIDAuMzgsIDYyKTtcbiAgICAgIGRyb3BIaW50R2Z4LmZpbGxTdHlsZSgweDExMTExMSwgMC41Mik7XG4gICAgICBkcm9wSGludEdmeC5maWxsUm91bmRlZFJlY3QoYnVyc3RYIC0gZHJvcFcgLyAyLCBidXJzdFkgLSBkcm9wSCAvIDIsIGRyb3BXLCBkcm9wSCwgMTApO1xuICAgICAgZHJvcEhpbnRHZngubGluZVN0eWxlKDIuNSwgMHhmZmU2MDAsIDAuOTUpO1xuICAgICAgZHJvcEhpbnRHZnguc3Ryb2tlUm91bmRlZFJlY3QoYnVyc3RYIC0gZHJvcFcgLyAyLCBidXJzdFkgLSBkcm9wSCAvIDIsIGRyb3BXLCBkcm9wSCwgMTApO1xuXG4gICAgICBjb25zdCBkcm9wSGludFRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChidXJzdFgsIGJ1cnN0WSwgJ0RST1BcXG5TT1VORCEnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0JhbmdlcnMsIGN1cnNpdmUnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEzcHgnIDogJzE2cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZTYwMCcsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIGxpbmVTcGFjaW5nOiAtMixcbiAgICAgICAgICBzdHJva2U6ICcjMTExMTExJyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgLy8gTWF0Y2hlZCBCdXJzdCBTdGlja2VyIGNvbnRhaW5lclxuICAgICAgY29uc3QgbWF0Y2hlZEJ1cnN0Q29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKGJ1cnN0WCwgYnVyc3RZKTtcbiAgICAgIGNvbnN0IGJ1cnN0SW1nID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgZGVmLmJ1cnN0U3R5bGUpO1xuICAgICAgY29uc3QgYnVyc3RTY2FsZSA9IE1hdGgubWluKChwYW5lbFcgKiAwLjQ4KSAvIGJ1cnN0SW1nLndpZHRoLCAoYXJ0SCAqIDAuNTYpIC8gYnVyc3RJbWcuaGVpZ2h0KTtcbiAgICAgIGJ1cnN0SW1nLnNldFNjYWxlKGJ1cnN0U2NhbGUpO1xuICAgICAgY29uc3QgYnVyc3RDaGlsZHJlbjogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3RbXSA9IFtidXJzdEltZ107XG4gICAgICBpZiAoZGVmLmJ1cnN0U3R5bGUgPT09ICdidXJzdF9tYWdlbnRhJykge1xuICAgICAgICBjb25zdCBpbm5lckJhY2tpbmcgPSB0aGlzLmFkZC5lbGxpcHNlKDAsIDAsIGJ1cnN0SW1nLmRpc3BsYXlXaWR0aCAqIDAuNjIsIGJ1cnN0SW1nLmRpc3BsYXlIZWlnaHQgKiAwLjUyLCAweGZmZjllNik7XG4gICAgICAgIGJ1cnN0Q2hpbGRyZW4ucHVzaChpbm5lckJhY2tpbmcpO1xuICAgICAgfVxuICAgICAgY29uc3QgYnVyc3RXb3JkID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgZGVmLmZvbGV5VGV4dCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdCYW5nZXJzLCBjdXJzaXZlJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxN3B4JyA6ICcyNHB4JyxcbiAgICAgICAgICBjb2xvcjogZGVmLmJ1cnN0U3R5bGUgPT09ICdidXJzdF9tYWdlbnRhJyA/ICcjZmYxZTdhJyA6ICcjMTExMTExJyxcbiAgICAgICAgICBzdHJva2U6IGRlZi5idXJzdFN0eWxlID09PSAnYnVyc3RfbWFnZW50YScgPyAnIzExMTExMScgOiAnI2ZmZmZmZicsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgICAgIGxldHRlclNwYWNpbmc6IDEsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0QW5nbGUoLTUpO1xuICAgICAgYnVyc3RDaGlsZHJlbi5wdXNoKGJ1cnN0V29yZCk7XG4gICAgICBtYXRjaGVkQnVyc3RDb250YWluZXIuYWRkKGJ1cnN0Q2hpbGRyZW4pO1xuICAgICAgbWF0Y2hlZEJ1cnN0Q29udGFpbmVyLnNldFZpc2libGUoc3RhdGUuZm9sZXlNYXRjaGVkKTtcbiAgICAgIGRyb3BIaW50R2Z4LnNldFZpc2libGUoIXN0YXRlLmZvbGV5TWF0Y2hlZCk7XG4gICAgICBkcm9wSGludFRleHQuc2V0VmlzaWJsZSghc3RhdGUuZm9sZXlNYXRjaGVkKTtcblxuICAgICAgLy8gQ2FwdGlvbiBiYXIgKGJvdHRvbSBvZiBwYW5lbClcbiAgICAgIGNvbnN0IGNhcFRvcCA9IHB5ICsgYXJ0SDtcbiAgICAgIGNvbnN0IGNhcHRpb25IZWFkZXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQocHggKyBwYW5lbFcgLyAyLCBjYXBUb3AgKyAoY29tcGFjdCA/IDEwIDogMTQpLCAnJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdCYW5nZXJzLCBjdXJzaXZlJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxM3B4JyA6ICcxNnB4JyxcbiAgICAgICAgICBjb2xvcjogJyMxMTExMTEnLFxuICAgICAgICAgIGxldHRlclNwYWNpbmc6IDEsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3Qgc2xvdEJnczogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZVtdID0gW107XG4gICAgICBjb25zdCBzbG90VGV4dHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcbiAgICAgIGNvbnN0IHNsb3RQYWQgPSBjb21wYWN0ID8gNSA6IDg7XG4gICAgICBjb25zdCBzbG90VyA9IE1hdGguZmxvb3IoKHBhbmVsVyAtIHNsb3RQYWQgKiA0KSAvIDMpO1xuICAgICAgY29uc3Qgc2xvdEggPSBNYXRoLm1heCgyNCwgY2FwdGlvbkggLSAoY29tcGFjdCA/IDI0IDogMzIpKTtcbiAgICAgIGNvbnN0IHNsb3RZID0gY2FwVG9wICsgKGNvbXBhY3QgPyAyMSA6IDI3KSArIHNsb3RIIC8gMjtcblxuICAgICAgZm9yIChsZXQgcyA9IDA7IHMgPCAzOyBzKyspIHtcbiAgICAgICAgY29uc3Qgc3ggPSBweCArIHNsb3RQYWQgKyBzICogKHNsb3RXICsgc2xvdFBhZCkgKyBzbG90VyAvIDI7XG4gICAgICAgIGNvbnN0IHNiZyA9IHRoaXMuYWRkLnJlY3RhbmdsZShzeCwgc2xvdFksIHNsb3RXLCBzbG90SCwgMHhmZmZmZmYpLnNldFN0cm9rZVN0eWxlKDIuNSwgMHgxMTExMTEpO1xuICAgICAgICBjb25zdCBzdHh0ID0gdGhpcy5hZGRcbiAgICAgICAgICAudGV4dChzeCwgc2xvdFksICcnLCB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTFweCcgOiAnMTRweCcsXG4gICAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICAgIGNvbG9yOiAnIzExMTExMScsXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICAgIHNsb3RCZ3MucHVzaChzYmcpO1xuICAgICAgICBzbG90VGV4dHMucHVzaChzdHh0KTtcbiAgICAgIH1cblxuICAgICAgLy8gSW50ZXJhY3RpdmUgaGl0IHpvbmUgZm9yIHBhbmVsIGNsaWNrLXRvLWZvY3VzICYgY2xpY2stdG8tcGxhY2UgYnVyc3RcbiAgICAgIGNvbnN0IGhpdFpvbmUgPSB0aGlzLmFkZFxuICAgICAgICAuem9uZShweCArIHBhbmVsVyAvIDIsIHB5ICsgcGFuZWxIIC8gMiwgcGFuZWxXLCBwYW5lbEgpXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICAgIGhpdFpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgICB0aGlzLmF1ZGlvRW5naW5lLmluaXRBbmRVbmxvY2soKTtcbiAgICAgICAgaWYgKHRoaXMuc2VsZWN0ZWRCdXJzdElkKSB7XG4gICAgICAgICAgY29uc3QgY2hvc2VuID0gdGhpcy5zZWxlY3RlZEJ1cnN0SWQ7XG4gICAgICAgICAgdGhpcy5zZWxlY3RlZEJ1cnN0SWQgPSBudWxsO1xuICAgICAgICAgIHRoaXMuYXR0ZW1wdFBsYWNlRm9sZXkoY2hvc2VuLCBpZHgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuZm9jdXNQYW5lbChpZHgpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgY29udGFpbmVyLmFkZChbXG4gICAgICAgIGJnSW1hZ2UsXG4gICAgICAgIGFjdGlvblNwcml0ZSxcbiAgICAgICAgZnJhbWVHZngsXG4gICAgICAgIHBhbmVsVGFnQmcsXG4gICAgICAgIHBhbmVsVGFnVGV4dCxcbiAgICAgICAgZHJvcEhpbnRHZngsXG4gICAgICAgIGRyb3BIaW50VGV4dCxcbiAgICAgICAgbWF0Y2hlZEJ1cnN0Q29udGFpbmVyLFxuICAgICAgICBjYXB0aW9uSGVhZGVyVGV4dCxcbiAgICAgICAgLi4uc2xvdEJncyxcbiAgICAgICAgLi4uc2xvdFRleHRzLFxuICAgICAgICBoaXRab25lLFxuICAgICAgXSk7XG4gICAgICB0aGlzLnBhbmVsc1Jvb3QuYWRkKGNvbnRhaW5lcik7XG5cbiAgICAgIGNvbnN0IHB2OiBQYW5lbFZpc3VhbCA9IHtcbiAgICAgICAgaW5kZXg6IGlkeCxcbiAgICAgICAgZGVmLFxuICAgICAgICByZWN0LFxuICAgICAgICBjb250YWluZXIsXG4gICAgICAgIGZyYW1lR2Z4LFxuICAgICAgICBiZ0ltYWdlLFxuICAgICAgICBhY3Rpb25TcHJpdGUsXG4gICAgICAgIGFjdGlvbkJhc2VYLFxuICAgICAgICBhY3Rpb25CYXNlWSxcbiAgICAgICAgYWN0aW9uQmFzZVNjYWxlLFxuICAgICAgICBtYXNrU2hhcGUsXG4gICAgICAgIGRyb3BIaW50R2Z4LFxuICAgICAgICBkcm9wSGludFRleHQsXG4gICAgICAgIG1hdGNoZWRCdXJzdENvbnRhaW5lcixcbiAgICAgICAgcGFuZWxUYWdCZyxcbiAgICAgICAgcGFuZWxUYWdUZXh0LFxuICAgICAgICBjYXB0aW9uSGVhZGVyVGV4dCxcbiAgICAgICAgc2xvdEJncyxcbiAgICAgICAgc2xvdFRleHRzLFxuICAgICAgICBoaXRab25lLFxuICAgICAgfTtcblxuICAgICAgdGhpcy5wYW5lbFZpc3VhbHMucHVzaChwdik7XG4gICAgICB0aGlzLnJlZnJlc2hQYW5lbFZpc3VhbChpZHgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoUGFuZWxWaXN1YWwoaWR4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBwdiA9IHRoaXMucGFuZWxWaXN1YWxzW2lkeF07XG4gICAgY29uc3Qgc3RhdGUgPSB0aGlzLnBhbmVsU3RhdGVzW2lkeF07XG4gICAgaWYgKCFwdiB8fCAhc3RhdGUpIHJldHVybjtcblxuICAgIGNvbnN0IHsgeCwgeSwgd2lkdGgsIGhlaWdodCB9ID0gcHYucmVjdDtcbiAgICBjb25zdCBjb21wYWN0ID0gdGhpcy5sYXlvdXRIIDwgNDYwIHx8IHRoaXMubGF5b3V0VyA8IDc2MDtcbiAgICBjb25zdCBjYXB0aW9uSCA9IE1hdGgucm91bmQoUGhhc2VyLk1hdGguQ2xhbXAoaGVpZ2h0ICogMC4yOCwgY29tcGFjdCA/IDQ4IDogNjYsIDk0KSk7XG4gICAgY29uc3QgYXJ0SCA9IGhlaWdodCAtIGNhcHRpb25IO1xuICAgIGNvbnN0IGlzRm9jdXNlZCA9IGlkeCA9PT0gdGhpcy5hY3RpdmVQYW5lbEluZGV4ICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZyc7XG4gICAgY29uc3QgaXNQbGF5YmFja0ZvY3VzID0gdGhpcy5wbGF5YmFja0FjdGl2ZSAmJiBpZHggPT09IHRoaXMucGxheWJhY2tJbmRleDtcblxuICAgIC8vIFVwZGF0ZSB0aW50XG4gICAgaWYgKHN0YXRlLmVuZXJnaXplZCB8fCBpc1BsYXliYWNrRm9jdXMpIHtcbiAgICAgIHB2LmJnSW1hZ2UuY2xlYXJUaW50KCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHB2LmJnSW1hZ2Uuc2V0VGludCgweGM1ZDJlOCk7XG4gICAgfVxuXG4gICAgLy8gUmVkcmF3IHBhbmVsIGZyYW1lICYgY2FwdGlvbiBiYWNraW5nXG4gICAgY29uc3QgZyA9IHB2LmZyYW1lR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIENhcHRpb24gYmFyIGJhY2tncm91bmRcbiAgICBjb25zdCBjYXBCZ0NvbG9yID0gc3RhdGUuZW5lcmdpemVkID8gMHhmZmU2MDAgOiBpc0ZvY3VzZWQgPyAweGQ5ZmFmZiA6IDB4ZjRlZmUwO1xuICAgIGcuZmlsbFN0eWxlKGNhcEJnQ29sb3IsIDEpO1xuICAgIGcuZmlsbFJlY3QoeCwgeSArIGFydEgsIHdpZHRoLCBjYXB0aW9uSCk7XG5cbiAgICAvLyBEaXZpZGVyIGxpbmUgYmV0d2VlbiBhcnQgYW5kIGNhcHRpb25cbiAgICBnLmxpbmVTdHlsZSgzLCAweDExMTExMSwgMSk7XG4gICAgZy5saW5lQmV0d2Vlbih4LCB5ICsgYXJ0SCwgeCArIHdpZHRoLCB5ICsgYXJ0SCk7XG5cbiAgICAvLyBQYW5lbCBvdXRlciBib3JkZXJcbiAgICBnLmxpbmVTdHlsZSg0LCAweDExMTExMSwgMSk7XG4gICAgZy5zdHJva2VSZWN0KHgsIHksIHdpZHRoLCBoZWlnaHQpO1xuXG4gICAgLy8gQWN0aXZlIGZvY3VzIGluZGljYXRvclxuICAgIGlmIChpc0ZvY3VzZWQgJiYgIXN0YXRlLmVuZXJnaXplZCkge1xuICAgICAgZy5saW5lU3R5bGUoNCwgMHgwMGU1ZmYsIDEpO1xuICAgICAgZy5zdHJva2VSZWN0KHggLSAzLCB5IC0gMywgd2lkdGggKyA2LCBoZWlnaHQgKyA2KTtcbiAgICB9XG5cbiAgICAvLyBQYW5lbCB0YWcgY29sb3JcbiAgICBwdi5wYW5lbFRhZ0JnLnNldEZpbGxTdHlsZShzdGF0ZS5lbmVyZ2l6ZWQgPyAweDYyZmY0ZCA6IGlzRm9jdXNlZCA/IDB4MDBlNWZmIDogMHhmZmU2MDApO1xuXG4gICAgLy8gQnVyc3Qgc3RhdGVcbiAgICBwdi5tYXRjaGVkQnVyc3RDb250YWluZXIuc2V0VmlzaWJsZShzdGF0ZS5mb2xleU1hdGNoZWQpO1xuICAgIHB2LmRyb3BIaW50R2Z4LnNldFZpc2libGUoIXN0YXRlLmZvbGV5TWF0Y2hlZCk7XG4gICAgcHYuZHJvcEhpbnRUZXh0LnNldFZpc2libGUoIXN0YXRlLmZvbGV5TWF0Y2hlZCk7XG5cbiAgICAvLyBDYXB0aW9uIGhlYWRlclxuICAgIGlmIChzdGF0ZS5lbmVyZ2l6ZWQpIHtcbiAgICAgIHB2LmNhcHRpb25IZWFkZXJUZXh0LnNldFRleHQoYFx1MjYwNSBFTkVSR0laRUQhICgke3B2LmRlZi50YXJnZXRMZXR0ZXJ9LUFMTElURVJBVElPTikgXHUyNjA1YCkuc2V0Q29sb3IoJyNiODAwNGMnKTtcbiAgICB9IGVsc2UgaWYgKGlzRm9jdXNlZCkge1xuICAgICAgcHYuY2FwdGlvbkhlYWRlclRleHQuc2V0VGV4dChgQlVJTEQgXCIke3B2LmRlZi50YXJnZXRMZXR0ZXJ9XCIgSEVBRExJTkU6YCkuc2V0Q29sb3IoJyMwYzRhNmUnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgcHYuY2FwdGlvbkhlYWRlclRleHQuc2V0VGV4dChgXCIke3B2LmRlZi50YXJnZXRMZXR0ZXJ9XCIgSEVBRExJTkVgKS5zZXRDb2xvcignIzMzNDE1NScpO1xuICAgIH1cblxuICAgIC8vIFdvcmQgc2xvdHNcbiAgICBmb3IgKGxldCBzID0gMDsgcyA8IDM7IHMrKykge1xuICAgICAgY29uc3QgcGxhY2VkID0gc3RhdGUucGxhY2VkV29yZHNbc107XG4gICAgICBjb25zdCBiZyA9IHB2LnNsb3RCZ3Nbc107XG4gICAgICBjb25zdCB0eHQgPSBwdi5zbG90VGV4dHNbc107XG4gICAgICBpZiAocGxhY2VkKSB7XG4gICAgICAgIGJnLnNldEZpbGxTdHlsZShzdGF0ZS5lbmVyZ2l6ZWQgPyAweGZmZmZmZiA6IDB4ZmZlNjAwKTtcbiAgICAgICAgYmcuc2V0U3Ryb2tlU3R5bGUoMi41LCAweDExMTExMSk7XG4gICAgICAgIHR4dC5zZXRUZXh0KHBsYWNlZCkuc2V0Q29sb3IoJyMxMTExMTEnKTtcbiAgICAgICAgLy8gRml0IGxvbmcgd29yZHMgY2xlYW5seSB3aXRob3V0IGNsaXBwaW5nXG4gICAgICAgIGNvbnN0IG1heFcgPSBiZy53aWR0aCAtIDg7XG4gICAgICAgIHR4dC5zZXRTY2FsZSgxKTtcbiAgICAgICAgaWYgKHR4dC53aWR0aCA+IG1heFcpIHtcbiAgICAgICAgICB0eHQuc2V0U2NhbGUobWF4VyAvIHR4dC53aWR0aCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGJnLnNldEZpbGxTdHlsZSgweGZmZmZmZiwgMC43Mik7XG4gICAgICAgIGJnLnNldFN0cm9rZVN0eWxlKDIsIGlzRm9jdXNlZCA/IDB4MDI4NGM3IDogMHg2NDc0OGIpO1xuICAgICAgICB0eHQuc2V0VGV4dChgJHtwdi5kZWYudGFyZ2V0TGV0dGVyfV9fX2ApLnNldENvbG9yKCcjNjQ3NDhiJykuc2V0U2NhbGUoMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFNvdW5kYm9hcmRUcmF5KFxuICAgIHRyYXlYOiBudW1iZXIsXG4gICAgdHJheVk6IG51bWJlcixcbiAgICB0cmF5VzogbnVtYmVyLFxuICAgIHRyYXlIOiBudW1iZXIsXG4gICAgc3BsaXRYOiBudW1iZXIsXG4gICAgY29tcGFjdDogYm9vbGVhblxuICApOiB2b2lkIHtcbiAgICB0aGlzLnRyYXlDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMuYnVyc3RUaWxlcyA9IFtdO1xuICAgIHRoaXMud29yZFRpbGVzID0gW107XG5cbiAgICBjb25zdCBsZWZ0VyA9IHNwbGl0WCAtIHRyYXlYO1xuICAgIGNvbnN0IHJpZ2h0VyA9IHRyYXlYICsgdHJheVcgLSBzcGxpdFg7XG4gICAgY29uc3QgaGVhZGVyWSA9IHRyYXlZICsgKGNvbXBhY3QgPyAxNCA6IDE4KTtcblxuICAgIC8vIExlZnQgc2VjdGlvbiBoZWFkZXJcbiAgICB0aGlzLnRyYXlGb2xleUhlYWRlciA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh0cmF5WCArIGxlZnRXIC8gMiwgaGVhZGVyWSwgJ0ZPTEVZIEJVUlNUUyAoRFJBRyBPUiBUQVApJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQmFuZ2VycywgY3Vyc2l2ZScsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE1cHgnIDogJzE5cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmU2MDAnLFxuICAgICAgICBzdHJva2U6ICcjMTExMTExJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgICBsZXR0ZXJTcGFjaW5nOiAxLjIsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudHJheUNvbnRhaW5lci5hZGQodGhpcy50cmF5Rm9sZXlIZWFkZXIpO1xuXG4gICAgLy8gUmlnaHQgc2VjdGlvbiBoZWFkZXJcbiAgICBjb25zdCBhY3RpdmVEZWYgPSB0aGlzLmN1cnJlbnRJc3N1ZS5wYW5lbHNbdGhpcy5hY3RpdmVQYW5lbEluZGV4XTtcbiAgICB0aGlzLnRyYXlXb3JkSGVhZGVyID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICBzcGxpdFggKyByaWdodFcgLyAyLFxuICAgICAgICBoZWFkZXJZLFxuICAgICAgICBgUEFORUwgIyR7dGhpcy5hY3RpdmVQYW5lbEluZGV4ICsgMX0gV09SRFMgXHUyMDE0IEZJTkQgXCIke2FjdGl2ZURlZi50YXJnZXRMZXR0ZXJ9XCIgU09VTkQhYCxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdCYW5nZXJzLCBjdXJzaXZlJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxNXB4JyA6ICcxOXB4JyxcbiAgICAgICAgICBjb2xvcjogJyMwMGU1ZmYnLFxuICAgICAgICAgIHN0cm9rZTogJyMxMTExMTEnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgICAgICBsZXR0ZXJTcGFjaW5nOiAxLjIsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnRyYXlDb250YWluZXIuYWRkKHRoaXMudHJheVdvcmRIZWFkZXIpO1xuXG4gICAgLy8gQnVpbGQgNCBPbm9tYXRvcG9laWEgQnVyc3QgdGlsZXMgKDJ4MiBncmlkIG9uIGxlZnQgc2lkZSlcbiAgICBjb25zdCBidXJzdERlZnMgPSB0aGlzLmdldFNodWZmbGVkSXNzdWVCdXJzdHMoKTtcbiAgICBjb25zdCBjb250ZW50VG9wID0gdHJheVkgKyAoY29tcGFjdCA/IDI4IDogMzYpO1xuICAgIGNvbnN0IGNvbnRlbnRIID0gdHJheUggLSAoY29tcGFjdCA/IDM0IDogNDQpO1xuICAgIGNvbnN0IGNvbHMgPSAyO1xuICAgIGNvbnN0IHJvd3MgPSAyO1xuICAgIGNvbnN0IGNlbGxXID0gKGxlZnRXIC0gMjApIC8gY29scztcbiAgICBjb25zdCBjZWxsSCA9IGNvbnRlbnRIIC8gcm93cztcblxuICAgIGJ1cnN0RGVmcy5mb3JFYWNoKChiLCBpKSA9PiB7XG4gICAgICBjb25zdCBjb2wgPSBpICUgY29scztcbiAgICAgIGNvbnN0IHJvdyA9IE1hdGguZmxvb3IoaSAvIGNvbHMpO1xuICAgICAgY29uc3QgY3ggPSB0cmF5WCArIDEwICsgY29sICogY2VsbFcgKyBjZWxsVyAvIDI7XG4gICAgICBjb25zdCBjeSA9IGNvbnRlbnRUb3AgKyByb3cgKiBjZWxsSCArIGNlbGxIIC8gMjtcblxuICAgICAgY29uc3QgdXNlZCA9IHRoaXMucGFuZWxTdGF0ZXMuc29tZShcbiAgICAgICAgKHN0LCBwSWR4KSA9PiBzdC5mb2xleU1hdGNoZWQgJiYgdGhpcy5jdXJyZW50SXNzdWUucGFuZWxzW3BJZHhdLmZvbGV5SWQgPT09IGIuZm9sZXlJZFxuICAgICAgKTtcblxuICAgICAgY29uc3QgdGlsZUMgPSB0aGlzLmFkZC5jb250YWluZXIoY3gsIGN5KTtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsIGIuYnVyc3RTdHlsZSk7XG4gICAgICBjb25zdCBzY2FsZSA9IE1hdGgubWluKChjZWxsVyAtIDE0KSAvIHNwcml0ZS53aWR0aCwgKGNlbGxIIC0gNikgLyBzcHJpdGUuaGVpZ2h0KTtcbiAgICAgIHNwcml0ZS5zZXRTY2FsZShzY2FsZSk7XG5cbiAgICAgIGNvbnN0IGNoaWxkcmVuOiBQaGFzZXIuR2FtZU9iamVjdHMuR2FtZU9iamVjdFtdID0gW3Nwcml0ZV07XG4gICAgICBpZiAoYi5idXJzdFN0eWxlID09PSAnYnVyc3RfbWFnZW50YScpIHtcbiAgICAgICAgY29uc3QgaW5uZXJPdmFsID0gdGhpcy5hZGQuZWxsaXBzZSgwLCAwLCBzcHJpdGUuZGlzcGxheVdpZHRoICogMC42Miwgc3ByaXRlLmRpc3BsYXlIZWlnaHQgKiAwLjUyLCAweGZmZjllNik7XG4gICAgICAgIGNoaWxkcmVuLnB1c2goaW5uZXJPdmFsKTtcbiAgICAgIH1cblxuICAgICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBiLmZvbGV5VGV4dCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdCYW5nZXJzLCBjdXJzaXZlJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxNnB4JyA6ICcyMnB4JyxcbiAgICAgICAgICBjb2xvcjogYi5idXJzdFN0eWxlID09PSAnYnVyc3RfbWFnZW50YScgPyAnI2ZmMWU3YScgOiAnIzExMTExMScsXG4gICAgICAgICAgc3Ryb2tlOiBiLmJ1cnN0U3R5bGUgPT09ICdidXJzdF9tYWdlbnRhJyA/ICcjMTExMTExJyA6ICcjZmZmZmZmJyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICAgICAgbGV0dGVyU3BhY2luZzogMSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXRBbmdsZSgtMyk7XG4gICAgICBjaGlsZHJlbi5wdXNoKGxhYmVsKTtcblxuICAgICAgY29uc3QgdXNlZFN0YW1wID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgJ1x1MjcxMyBQTEFDRUQnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0JhbmdlcnMsIGN1cnNpdmUnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE0cHgnIDogJzE3cHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzYyZmY0ZCcsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzExMTExMScsXG4gICAgICAgICAgcGFkZGluZzogeyBsZWZ0OiA2LCByaWdodDogNiwgdG9wOiAyLCBib3R0b206IDIgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXRWaXNpYmxlKHVzZWQpO1xuICAgICAgY2hpbGRyZW4ucHVzaCh1c2VkU3RhbXApO1xuXG4gICAgICB0aWxlQy5hZGQoY2hpbGRyZW4pO1xuICAgICAgdGlsZUMuc2V0U2l6ZShNYXRoLm1heCg4MCwgY2VsbFcgLSAxMiksIE1hdGgubWF4KDQ0LCBjZWxsSCAtIDQpKTtcblxuICAgICAgY29uc3QgdGlsZVZpc3VhbDogQnVyc3RUaWxlVmlzdWFsID0ge1xuICAgICAgICBmb2xleUlkOiBiLmZvbGV5SWQsXG4gICAgICAgIGZvbGV5VGV4dDogYi5mb2xleVRleHQsXG4gICAgICAgIGJ1cnN0U3R5bGU6IGIuYnVyc3RTdHlsZSxcbiAgICAgICAgdXNlZCxcbiAgICAgICAgaG9tZVg6IGN4LFxuICAgICAgICBob21lWTogY3ksXG4gICAgICAgIGNvbnRhaW5lcjogdGlsZUMsXG4gICAgICAgIGJnU3ByaXRlOiBzcHJpdGUsXG4gICAgICAgIGxhYmVsLFxuICAgICAgICB1c2VkU3RhbXAsXG4gICAgICB9O1xuXG4gICAgICBpZiAodXNlZCkge1xuICAgICAgICB0aWxlQy5zZXRBbHBoYSgwLjQ1KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRpbGVDLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSwgZHJhZ2dhYmxlOiB0cnVlIH0pO1xuICAgICAgICB0aGlzLmlucHV0LnNldERyYWdnYWJsZSh0aWxlQyk7XG5cbiAgICAgICAgdGlsZUMub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRpbGVWaXN1YWwudXNlZCkgcmV0dXJuO1xuICAgICAgICAgIHRoaXMuYXVkaW9FbmdpbmUuaW5pdEFuZFVubG9jaygpO1xuICAgICAgICAgIHRoaXMuYXVkaW9FbmdpbmUucGxheVVpUGljaygpO1xuICAgICAgICAgIHRoaXMuc2VsZWN0ZWRCdXJzdElkID0gdGlsZVZpc3VhbC5mb2xleUlkO1xuICAgICAgICAgIHRoaXMuaGlnaGxpZ2h0U2VsZWN0ZWRCdXJzdCgpO1xuICAgICAgICB9KTtcblxuICAgICAgICB0aWxlQy5vbignZHJhZ3N0YXJ0JywgKCkgPT4ge1xuICAgICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRpbGVWaXN1YWwudXNlZCkgcmV0dXJuO1xuICAgICAgICAgIHRoaXMuZHJhZ2dpbmdCdXJzdCA9IHRpbGVWaXN1YWw7XG4gICAgICAgICAgdGhpcy5zZWxlY3RlZEJ1cnN0SWQgPSB0aWxlVmlzdWFsLmZvbGV5SWQ7XG4gICAgICAgICAgdGhpcy50cmF5Q29udGFpbmVyLmJyaW5nVG9Ub3AodGlsZUMpO1xuICAgICAgICAgIHRpbGVDLnNldFNjYWxlKDEuMTIpO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgdGhpcy50cmF5Q29udGFpbmVyLmFkZCh0aWxlQyk7XG4gICAgICB0aGlzLmJ1cnN0VGlsZXMucHVzaCh0aWxlVmlzdWFsKTtcbiAgICB9KTtcblxuICAgIC8vIEJ1aWxkIEFsbGl0ZXJhdGl2ZSBXb3JkIFRpbGVzIGZvciB0aGUgYWN0aXZlIHBhbmVsICg1IHRpbGVzIG9uIHJpZ2h0IHNpZGUpXG4gICAgdGhpcy5idWlsZFdvcmRUaWxlcyhzcGxpdFgsIGNvbnRlbnRUb3AsIHJpZ2h0VywgY29udGVudEgsIGNvbXBhY3QpO1xuICAgIHRoaXMuaGlnaGxpZ2h0U2VsZWN0ZWRCdXJzdCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFdvcmRUaWxlcyhcbiAgICByaWdodFg6IG51bWJlcixcbiAgICBjb250ZW50VG9wOiBudW1iZXIsXG4gICAgcmlnaHRXOiBudW1iZXIsXG4gICAgY29udGVudEg6IG51bWJlcixcbiAgICBjb21wYWN0OiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIC8vIERlc3Ryb3kgcHJldmlvdXMgd29yZCB0aWxlc1xuICAgIGZvciAoY29uc3Qgd3Qgb2YgdGhpcy53b3JkVGlsZXMpIHtcbiAgICAgIHd0LmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMud29yZFRpbGVzID0gW107XG5cbiAgICBjb25zdCBwYW5lbERlZiA9IHRoaXMuY3VycmVudElzc3VlLnBhbmVsc1t0aGlzLmFjdGl2ZVBhbmVsSW5kZXhdO1xuICAgIGNvbnN0IHBhbmVsU3RhdGUgPSB0aGlzLnBhbmVsU3RhdGVzW3RoaXMuYWN0aXZlUGFuZWxJbmRleF07XG4gICAgY29uc3Qgd29yZHMgPSB0aGlzLmdldFNodWZmbGVkUGFuZWxXb3JkcyhwYW5lbERlZik7XG5cbiAgICAvLyBBcnJhbmdlIDUgd29yZCB0aWxlcyBpbiAyIHRpZHkgcm93cyAoMyBvbiB0b3AsIDIgb24gYm90dG9tKVxuICAgIGNvbnN0IHJvdzFDb3VudCA9IDM7XG4gICAgY29uc3Qgcm93MkNvdW50ID0gMjtcbiAgICBjb25zdCBwYWRYID0gY29tcGFjdCA/IDEwIDogMTQ7XG4gICAgY29uc3Qgcm93SCA9IGNvbnRlbnRIIC8gMjtcbiAgICBjb25zdCB0aWxlSCA9IE1hdGgubWF4KGNvbXBhY3QgPyAzOCA6IDQ2LCBNYXRoLm1pbihyb3dIIC0gMTAsIDU2KSk7XG5cbiAgICB3b3Jkcy5mb3JFYWNoKCh3b3JkLCBpKSA9PiB7XG4gICAgICBjb25zdCBpc1JvdzEgPSBpIDwgcm93MUNvdW50O1xuICAgICAgY29uc3QgY291bnRJblJvdyA9IGlzUm93MSA/IHJvdzFDb3VudCA6IHJvdzJDb3VudDtcbiAgICAgIGNvbnN0IGlkeEluUm93ID0gaXNSb3cxID8gaSA6IGkgLSByb3cxQ291bnQ7XG4gICAgICBjb25zdCBtYXhUaWxlVyA9IChyaWdodFcgLSBwYWRYICogKGNvdW50SW5Sb3cgKyAxKSkgLyBjb3VudEluUm93O1xuICAgICAgY29uc3QgdGlsZVcgPSBNYXRoLm1pbihtYXhUaWxlVywgY29tcGFjdCA/IDEzMiA6IDE3Nik7XG4gICAgICBjb25zdCB0b3RhbFJvd1cgPSBjb3VudEluUm93ICogdGlsZVcgKyAoY291bnRJblJvdyAtIDEpICogcGFkWDtcbiAgICAgIGNvbnN0IHN0YXJ0WCA9IHJpZ2h0WCArIChyaWdodFcgLSB0b3RhbFJvd1cpIC8gMjtcbiAgICAgIGNvbnN0IGN4ID0gc3RhcnRYICsgaWR4SW5Sb3cgKiAodGlsZVcgKyBwYWRYKSArIHRpbGVXIC8gMjtcbiAgICAgIGNvbnN0IGN5ID0gY29udGVudFRvcCArIChpc1JvdzEgPyAwIDogcm93SCkgKyByb3dIIC8gMjtcblxuICAgICAgY29uc3QgdXNlZCA9IHBhbmVsU3RhdGUucGxhY2VkV29yZHMuaW5jbHVkZXMod29yZCk7XG4gICAgICBjb25zdCB0aWxlQyA9IHRoaXMuYWRkLmNvbnRhaW5lcihjeCwgY3kpO1xuICAgICAgY29uc3QgYmcgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKDAsIDAsIHRpbGVXLCB0aWxlSCwgdXNlZCA/IDB4MzM0MTU1IDogMHhmZmY5ZTYpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgzLjUsIHVzZWQgPyAweDY0NzQ4YiA6IDB4MTExMTExKTtcblxuICAgICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCB3b3JkLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0JhbmdlcnMsIGN1cnNpdmUnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE5cHgnIDogJzI0cHgnLFxuICAgICAgICAgIGNvbG9yOiB1c2VkID8gJyM5NGEzYjgnIDogJyMxMTExMTEnLFxuICAgICAgICAgIGxldHRlclNwYWNpbmc6IDEsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgaWYgKGxhYmVsLndpZHRoID4gdGlsZVcgLSAxNCkge1xuICAgICAgICBsYWJlbC5zZXRTY2FsZSgodGlsZVcgLSAxNCkgLyBsYWJlbC53aWR0aCk7XG4gICAgICB9XG5cbiAgICAgIHRpbGVDLmFkZChbYmcsIGxhYmVsXSk7XG4gICAgICB0aWxlQy5zZXRTaXplKHRpbGVXLCB0aWxlSCk7XG5cbiAgICAgIGNvbnN0IHd0OiBXb3JkVGlsZVZpc3VhbCA9IHtcbiAgICAgICAgd29yZCxcbiAgICAgICAgdXNlZCxcbiAgICAgICAgaG9tZVg6IGN4LFxuICAgICAgICBob21lWTogY3ksXG4gICAgICAgIGNvbnRhaW5lcjogdGlsZUMsXG4gICAgICAgIGJnLFxuICAgICAgICBsYWJlbCxcbiAgICAgIH07XG5cbiAgICAgIGlmICh1c2VkKSB7XG4gICAgICAgIHRpbGVDLnNldEFscGhhKDAuNDUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGlsZUMuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlLCBkcmFnZ2FibGU6IHRydWUgfSk7XG4gICAgICAgIHRoaXMuaW5wdXQuc2V0RHJhZ2dhYmxlKHRpbGVDKTtcblxuICAgICAgICBsZXQgbW92ZWQgPSBmYWxzZTtcbiAgICAgICAgdGlsZUMub24oJ2RyYWdzdGFydCcsICgpID0+IHtcbiAgICAgICAgICBtb3ZlZCA9IGZhbHNlO1xuICAgICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHd0LnVzZWQpIHJldHVybjtcbiAgICAgICAgICB0aGlzLmRyYWdnaW5nV29yZCA9IHd0O1xuICAgICAgICAgIHRoaXMudHJheUNvbnRhaW5lci5icmluZ1RvVG9wKHRpbGVDKTtcbiAgICAgICAgICB0aWxlQy5zZXRTY2FsZSgxLjA4KTtcbiAgICAgICAgfSk7XG4gICAgICAgIHRpbGVDLm9uKCdkcmFnJywgKCkgPT4ge1xuICAgICAgICAgIG1vdmVkID0gdHJ1ZTtcbiAgICAgICAgfSk7XG4gICAgICAgIHRpbGVDLm9uKCdwb2ludGVydXAnLCAoKSA9PiB7XG4gICAgICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgd3QudXNlZCB8fCBtb3ZlZCkgcmV0dXJuO1xuICAgICAgICAgIHRoaXMuYXVkaW9FbmdpbmUuaW5pdEFuZFVubG9jaygpO1xuICAgICAgICAgIHRoaXMuYXR0ZW1wdFBsYWNlV29yZCh3dC53b3JkLCB0aGlzLmFjdGl2ZVBhbmVsSW5kZXgsIHd0KTtcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMudHJheUNvbnRhaW5lci5hZGQodGlsZUMpO1xuICAgICAgdGhpcy53b3JkVGlsZXMucHVzaCh3dCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGdldFNodWZmbGVkSXNzdWVCdXJzdHMoKTogeyBmb2xleUlkOiBGb2xleVNvdW5kSWQ7IGZvbGV5VGV4dDogc3RyaW5nOyBidXJzdFN0eWxlOiBzdHJpbmcgfVtdIHtcbiAgICBjb25zdCBsaXN0ID0gW1xuICAgICAgLi4udGhpcy5jdXJyZW50SXNzdWUucGFuZWxzLm1hcCgocCkgPT4gKHtcbiAgICAgICAgZm9sZXlJZDogcC5mb2xleUlkLFxuICAgICAgICBmb2xleVRleHQ6IHAuZm9sZXlUZXh0LFxuICAgICAgICBidXJzdFN0eWxlOiBwLmJ1cnN0U3R5bGUsXG4gICAgICB9KSksXG4gICAgICB7XG4gICAgICAgIGZvbGV5SWQ6IHRoaXMuY3VycmVudElzc3VlLmRpc3RyYWN0b3JCdXJzdC5mb2xleUlkLFxuICAgICAgICBmb2xleVRleHQ6IHRoaXMuY3VycmVudElzc3VlLmRpc3RyYWN0b3JCdXJzdC5mb2xleVRleHQsXG4gICAgICAgIGJ1cnN0U3R5bGU6IHRoaXMuY3VycmVudElzc3VlLmRpc3RyYWN0b3JCdXJzdC5idXJzdFN0eWxlLFxuICAgICAgfSxcbiAgICBdO1xuICAgIC8vIERldGVybWluaXN0aWMgY29taWMgc2h1ZmZsZSBieSBpc3N1ZSBudW1iZXJcbiAgICBjb25zdCBvcmRlciA9IFtcbiAgICAgIFsxLCAzLCAwLCAyXSxcbiAgICAgIFsyLCAwLCAzLCAxXSxcbiAgICAgIFszLCAxLCAyLCAwXSxcbiAgICAgIFswLCAyLCAxLCAzXSxcbiAgICBdW3RoaXMuaXNzdWVJbmRleCAlIDRdO1xuICAgIHJldHVybiBvcmRlci5tYXAoKGlkeCkgPT4gbGlzdFtpZHhdKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U2h1ZmZsZWRQYW5lbFdvcmRzKGRlZjogUGFuZWxEZWZpbml0aW9uKTogc3RyaW5nW10ge1xuICAgIGNvbnN0IGNvbWJpbmVkID0gWy4uLmRlZi5hbGxpdGVyYXRpb25Xb3JkcywgLi4uZGVmLmRpc3RyYWN0b3JXb3Jkc107XG4gICAgY29uc3Qgc2VlZCA9IGRlZi5pZC5jaGFyQ29kZUF0KGRlZi5pZC5sZW5ndGggLSAxKSArIHRoaXMuaXNzdWVJbmRleDtcbiAgICBjb25zdCBvcmRlcnMgPSBbXG4gICAgICBbMCwgMywgMSwgNCwgMl0sXG4gICAgICBbMywgMiwgMCwgMSwgNF0sXG4gICAgICBbMSwgNCwgMiwgMywgMF0sXG4gICAgXTtcbiAgICByZXR1cm4gb3JkZXJzW3NlZWQgJSBvcmRlcnMubGVuZ3RoXS5tYXAoKGkpID0+IGNvbWJpbmVkW2ldKTtcbiAgfVxuXG4gIHByaXZhdGUgaGlnaGxpZ2h0U2VsZWN0ZWRCdXJzdCgpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGJ0IG9mIHRoaXMuYnVyc3RUaWxlcykge1xuICAgICAgaWYgKGJ0LnVzZWQpIGNvbnRpbnVlO1xuICAgICAgaWYgKGJ0LmZvbGV5SWQgPT09IHRoaXMuc2VsZWN0ZWRCdXJzdElkKSB7XG4gICAgICAgIGJ0LmNvbnRhaW5lci5zZXRTY2FsZSgxLjEpO1xuICAgICAgICBidC5iZ1Nwcml0ZS5zZXRUaW50KDB4ZmZmZmZmKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGJ0LmNvbnRhaW5lci5zZXRTY2FsZSgxLjApO1xuICAgICAgICBidC5iZ1Nwcml0ZS5jbGVhclRpbnQoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUJ1cnN0RHJvcCh0aWxlOiBCdXJzdFRpbGVWaXN1YWwsIHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGlsZS5jb250YWluZXIuc2V0U2NhbGUoMSk7XG4gICAgY29uc3QgdGFyZ2V0UGFuZWwgPSB0aGlzLnBhbmVsVmlzdWFscy5maW5kSW5kZXgoKHB2KSA9PiBwdi5yZWN0LmNvbnRhaW5zKHgsIHkpKTtcbiAgICBpZiAodGFyZ2V0UGFuZWwgPj0gMCkge1xuICAgICAgdGhpcy5zZWxlY3RlZEJ1cnN0SWQgPSBudWxsO1xuICAgICAgY29uc3Qgb2sgPSB0aGlzLmF0dGVtcHRQbGFjZUZvbGV5KHRpbGUuZm9sZXlJZCwgdGFyZ2V0UGFuZWwpO1xuICAgICAgaWYgKG9rKSB7XG4gICAgICAgIHRpbGUuY29udGFpbmVyLnNldFBvc2l0aW9uKHRpbGUuaG9tZVgsIHRpbGUuaG9tZVkpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIC8vIFNuYXAgYmFjayBob21lIHdpdGggY29taWMgYm91bmNlXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRpbGUuY29udGFpbmVyLFxuICAgICAgeDogdGlsZS5ob21lWCxcbiAgICAgIHk6IHRpbGUuaG9tZVksXG4gICAgICBkdXJhdGlvbjogMjAwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVdvcmREcm9wKHRpbGU6IFdvcmRUaWxlVmlzdWFsLCB4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIHRpbGUuY29udGFpbmVyLnNldFNjYWxlKDEpO1xuICAgIGNvbnN0IHRhcmdldFBhbmVsID0gdGhpcy5wYW5lbFZpc3VhbHMuZmluZEluZGV4KChwdikgPT4gcHYucmVjdC5jb250YWlucyh4LCB5KSk7XG4gICAgaWYgKHRhcmdldFBhbmVsID49IDApIHtcbiAgICAgIHRoaXMuYXR0ZW1wdFBsYWNlV29yZCh0aWxlLndvcmQsIHRhcmdldFBhbmVsLCB0aWxlKTtcbiAgICB9XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRpbGUuY29udGFpbmVyLFxuICAgICAgeDogdGlsZS5ob21lWCxcbiAgICAgIHk6IHRpbGUuaG9tZVksXG4gICAgICBkdXJhdGlvbjogMTgwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgZm9jdXNQYW5lbChpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKGluZGV4IDwgMCB8fCBpbmRleCA+PSB0aGlzLnBhbmVsVmlzdWFscy5sZW5ndGgpIHJldHVybjtcbiAgICBpZiAodGhpcy5hY3RpdmVQYW5lbEluZGV4ID09PSBpbmRleCkgcmV0dXJuO1xuICAgIHRoaXMuYWN0aXZlUGFuZWxJbmRleCA9IGluZGV4O1xuICAgIHRoaXMuYXVkaW9FbmdpbmU/LnBsYXlVaVBpY2soKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMucGFuZWxWaXN1YWxzLmxlbmd0aDsgaSsrKSB7XG4gICAgICB0aGlzLnJlZnJlc2hQYW5lbFZpc3VhbChpKTtcbiAgICB9XG4gICAgLy8gUmVmcmVzaCByaWdodCB0cmF5IHdvcmRzIGZvciB0aGUgbmV3bHkgZm9jdXNlZCBwYW5lbFxuICAgIGNvbnN0IFcgPSB0aGlzLmxheW91dFc7XG4gICAgY29uc3QgSCA9IHRoaXMubGF5b3V0SDtcbiAgICBjb25zdCBjb21wYWN0ID0gSCA8IDQ2MCB8fCBXIDwgNzYwO1xuICAgIGNvbnN0IHNpZGVQYWQgPSBjb21wYWN0ID8gMTIgOiAyNDtcbiAgICBjb25zdCB0cmF5SCA9IE1hdGgucm91bmQoUGhhc2VyLk1hdGguQ2xhbXAoSCAqIChjb21wYWN0ID8gMC4zNCA6IDAuMzApLCBjb21wYWN0ID8gMTI2IDogMTc2LCAyMzIpKTtcbiAgICBjb25zdCB0cmF5WSA9IEggLSB0cmF5SCAtIDY7XG4gICAgY29uc3QgdHJheVcgPSBXIC0gc2lkZVBhZCAqIDI7XG4gICAgY29uc3Qgc3BsaXRYID0gc2lkZVBhZCArIE1hdGgucm91bmQodHJheVcgKiAwLjQ0KTtcbiAgICBjb25zdCByaWdodFcgPSBzaWRlUGFkICsgdHJheVcgLSBzcGxpdFg7XG4gICAgY29uc3QgY29udGVudFRvcCA9IHRyYXlZICsgKGNvbXBhY3QgPyAyOCA6IDM2KTtcbiAgICBjb25zdCBjb250ZW50SCA9IHRyYXlIIC0gKGNvbXBhY3QgPyAzNCA6IDQ0KTtcbiAgICBjb25zdCBhY3RpdmVEZWYgPSB0aGlzLmN1cnJlbnRJc3N1ZS5wYW5lbHNbdGhpcy5hY3RpdmVQYW5lbEluZGV4XTtcbiAgICB0aGlzLnRyYXlXb3JkSGVhZGVyLnNldFRleHQoXG4gICAgICBgUEFORUwgIyR7dGhpcy5hY3RpdmVQYW5lbEluZGV4ICsgMX0gV09SRFMgXHUyMDE0IEZJTkQgXCIke2FjdGl2ZURlZi50YXJnZXRMZXR0ZXJ9XCIgU09VTkQhYFxuICAgICk7XG4gICAgdGhpcy5idWlsZFdvcmRUaWxlcyhzcGxpdFgsIGNvbnRlbnRUb3AsIHJpZ2h0VywgY29udGVudEgsIGNvbXBhY3QpO1xuICB9XG5cbiAgcHVibGljIGF0dGVtcHRQbGFjZUZvbGV5KGZvbGV5SWQ6IEZvbGV5U291bmRJZCwgcGFuZWxJbmRleDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHBhbmVsSW5kZXggPCAwIHx8IHBhbmVsSW5kZXggPj0gdGhpcy5jdXJyZW50SXNzdWUucGFuZWxzLmxlbmd0aCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGRlZiA9IHRoaXMuY3VycmVudElzc3VlLnBhbmVsc1twYW5lbEluZGV4XTtcbiAgICBjb25zdCBzdGF0ZSA9IHRoaXMucGFuZWxTdGF0ZXNbcGFuZWxJbmRleF07XG4gICAgY29uc3QgcHYgPSB0aGlzLnBhbmVsVmlzdWFsc1twYW5lbEluZGV4XTtcblxuICAgIGlmIChzdGF0ZS5mb2xleU1hdGNoZWQpIHtcbiAgICAgIHRoaXMuc2hvd0Jhbm5lcihgUGFuZWwgIyR7cGFuZWxJbmRleCArIDF9IGFscmVhZHkgaGFzIGl0cyBzb3VuZCBidXJzdCFgLCAnIzAwZTVmZicsIDE4MDApO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIGlmIChkZWYuZm9sZXlJZCA9PT0gZm9sZXlJZCkge1xuICAgICAgc3RhdGUuZm9sZXlNYXRjaGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMTAwO1xuICAgICAgdGhpcy5hdWRpb0VuZ2luZS5wbGF5Rm9sZXkoZm9sZXlJZCk7XG4gICAgICB0aGlzLnZmeC5zcGF3blNvdW5kUmlwcGxlcyhwdi5tYXRjaGVkQnVyc3RDb250YWluZXIueCwgcHYubWF0Y2hlZEJ1cnN0Q29udGFpbmVyLnksIDExMCk7XG4gICAgICB0aGlzLnZmeC5zcGF3blBvcENhbGxvdXQocHYubWF0Y2hlZEJ1cnN0Q29udGFpbmVyLngsIHB2Lm1hdGNoZWRCdXJzdENvbnRhaW5lci55IC0gMTYsIGArMTAwICR7ZGVmLmZvbGV5VGV4dH1gLCAnI2ZmZTYwMCcpO1xuXG4gICAgICAvLyBQb3AtaW4gYW5pbWF0aW9uIG9uIHRoZSBtYXRjaGVkIGJ1cnN0XG4gICAgICBwdi5tYXRjaGVkQnVyc3RDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKS5zZXRTY2FsZSgwLjIpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogcHYubWF0Y2hlZEJ1cnN0Q29udGFpbmVyLFxuICAgICAgICBzY2FsZTogMSxcbiAgICAgICAgZHVyYXRpb246IDI4MCxcbiAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICB9KTtcblxuICAgICAgLy8gTWFyayBidXJzdCB0aWxlIGFzIHVzZWRcbiAgICAgIGNvbnN0IGJ0ID0gdGhpcy5idXJzdFRpbGVzLmZpbmQoKHQpID0+IHQuZm9sZXlJZCA9PT0gZm9sZXlJZCAmJiAhdC51c2VkKTtcbiAgICAgIGlmIChidCkge1xuICAgICAgICBidC51c2VkID0gdHJ1ZTtcbiAgICAgICAgYnQudXNlZFN0YW1wLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgIGJ0LmNvbnRhaW5lci5zZXRBbHBoYSgwLjQ1KS5kaXNhYmxlSW50ZXJhY3RpdmUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gRm9jdXMgdGhpcyBwYW5lbCBzbyBwbGF5ZXIgY2FuIGltbWVkaWF0ZWx5IGZpbmlzaCBpdHMgaGVhZGxpbmVcbiAgICAgIGlmICh0aGlzLmFjdGl2ZVBhbmVsSW5kZXggIT09IHBhbmVsSW5kZXgpIHtcbiAgICAgICAgdGhpcy5mb2N1c1BhbmVsKHBhbmVsSW5kZXgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5yZWZyZXNoUGFuZWxWaXN1YWwocGFuZWxJbmRleCk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuY2hlY2tQYW5lbEVuZXJnaXplZChwYW5lbEluZGV4KTtcbiAgICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEdlbnRsZSBjb21pYyBib25rIHdvYmJsZSAmIGhpbnRcbiAgICAgIHRoaXMubWlzdGFrZXMgKz0gMTtcbiAgICAgIHRoaXMuYXVkaW9FbmdpbmUucGxheUJvbmsoKTtcbiAgICAgIHRoaXMud29iYmxlUGFuZWwocGFuZWxJbmRleCk7XG4gICAgICB0aGlzLnZmeC5zcGF3blBvcENhbGxvdXQocHYucmVjdC5jZW50ZXJYLCBwdi5yZWN0LmNlbnRlclkgLSAyMCwgJ0JPTkshJywgJyNmZjFlN2EnLCAnI2ZmZmZmZicpO1xuICAgICAgdGhpcy5zaG93QmFubmVyKFxuICAgICAgICBgQk9OSyEgTG9vayBjbG9zZWx5IGF0IFBhbmVsICMke3BhbmVsSW5kZXggKyAxfSAoJHtkZWYuYWN0aW9uTGFiZWx9KSBcdTIwMTQgdHJ5IGEgZGlmZmVyZW50IHNvdW5kIGJ1cnN0IWAsXG4gICAgICAgICcjZmY2ZWM3JyxcbiAgICAgICAgMjYwMFxuICAgICAgKTtcbiAgICAgIHRoaXMuaGlnaGxpZ2h0U2VsZWN0ZWRCdXJzdCgpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBhdHRlbXB0UGxhY2VXb3JkKHdvcmQ6IHN0cmluZywgcGFuZWxJbmRleDogbnVtYmVyLCB0aWxlPzogV29yZFRpbGVWaXN1YWwpOiBib29sZWFuIHtcbiAgICBpZiAocGFuZWxJbmRleCA8IDAgfHwgcGFuZWxJbmRleCA+PSB0aGlzLmN1cnJlbnRJc3N1ZS5wYW5lbHMubGVuZ3RoKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgZGVmID0gdGhpcy5jdXJyZW50SXNzdWUucGFuZWxzW3BhbmVsSW5kZXhdO1xuICAgIGNvbnN0IHN0YXRlID0gdGhpcy5wYW5lbFN0YXRlc1twYW5lbEluZGV4XTtcbiAgICBjb25zdCBwdiA9IHRoaXMucGFuZWxWaXN1YWxzW3BhbmVsSW5kZXhdO1xuXG4gICAgY29uc3Qgc2xvdElkeCA9IGRlZi5hbGxpdGVyYXRpb25Xb3Jkcy5pbmRleE9mKHdvcmQpO1xuICAgIGlmIChzbG90SWR4ICE9PSAtMSAmJiBzdGF0ZS5wbGFjZWRXb3Jkc1tzbG90SWR4XSA9PT0gbnVsbCkge1xuICAgICAgc3RhdGUucGxhY2VkV29yZHNbc2xvdElkeF0gPSB3b3JkO1xuICAgICAgdGhpcy5zY29yZSArPSA1MDtcbiAgICAgIHRoaXMuYXVkaW9FbmdpbmUucGxheVVpU25hcCgpO1xuICAgICAgdGhpcy52Znguc3Bhd25Tb3VuZFJpcHBsZXMocHYuc2xvdEJnc1tzbG90SWR4XS54LCBwdi5zbG90QmdzW3Nsb3RJZHhdLnksIDY4LCBbMHhmZmU2MDAsIDB4MDBlNWZmXSk7XG4gICAgICB0aGlzLnZmeC5zcGF3blBvcENhbGxvdXQocHYuc2xvdEJnc1tzbG90SWR4XS54LCBwdi5zbG90QmdzW3Nsb3RJZHhdLnkgLSAxOCwgYCs1MCBcIiR7ZGVmLnRhcmdldExldHRlcn1cIiFgLCAnIzAwZTVmZicpO1xuXG4gICAgICBpZiAodGlsZSkge1xuICAgICAgICB0aWxlLnVzZWQgPSB0cnVlO1xuICAgICAgICB0aWxlLmJnLnNldEZpbGxTdHlsZSgweDMzNDE1NSkuc2V0U3Ryb2tlU3R5bGUoMywgMHg2NDc0OGIpO1xuICAgICAgICB0aWxlLmxhYmVsLnNldENvbG9yKCcjOTRhM2I4Jyk7XG4gICAgICAgIHRpbGUuY29udGFpbmVyLnNldEFscGhhKDAuNDUpLmRpc2FibGVJbnRlcmFjdGl2ZSgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgbWF0Y2hUaWxlID0gdGhpcy53b3JkVGlsZXMuZmluZCgod3QpID0+IHd0LndvcmQgPT09IHdvcmQpO1xuICAgICAgICBpZiAobWF0Y2hUaWxlKSB7XG4gICAgICAgICAgbWF0Y2hUaWxlLnVzZWQgPSB0cnVlO1xuICAgICAgICAgIG1hdGNoVGlsZS5iZy5zZXRGaWxsU3R5bGUoMHgzMzQxNTUpLnNldFN0cm9rZVN0eWxlKDMsIDB4NjQ3NDhiKTtcbiAgICAgICAgICBtYXRjaFRpbGUubGFiZWwuc2V0Q29sb3IoJyM5NGEzYjgnKTtcbiAgICAgICAgICBtYXRjaFRpbGUuY29udGFpbmVyLnNldEFscGhhKDAuNDUpLmRpc2FibGVJbnRlcmFjdGl2ZSgpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHRoaXMucmVmcmVzaFBhbmVsVmlzdWFsKHBhbmVsSW5kZXgpO1xuICAgICAgdGhpcy5jaGVja1BhbmVsRW5lcmdpemVkKHBhbmVsSW5kZXgpO1xuICAgICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICAvLyBXcm9uZyB3b3JkIChkaXN0cmFjdG9yIG9yIHdyb25nIHBhbmVsKVxuICAgIHRoaXMubWlzdGFrZXMgKz0gMTtcbiAgICB0aGlzLmF1ZGlvRW5naW5lLnBsYXlCb25rKCk7XG4gICAgY29uc3Qgc3RhcnRzV2l0aCA9IHdvcmQuY2hhckF0KDApLnRvVXBwZXJDYXNlKCk7XG4gICAgaWYgKHRpbGUpIHtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRpbGUuY29udGFpbmVyLFxuICAgICAgICB4OiB0aWxlLmhvbWVYICsgOCxcbiAgICAgICAgZHVyYXRpb246IDU1LFxuICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICByZXBlYXQ6IDMsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHRpbGUuY29udGFpbmVyLnNldFBvc2l0aW9uKHRpbGUuaG9tZVgsIHRpbGUuaG9tZVkpLFxuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMud29iYmxlUGFuZWwocGFuZWxJbmRleCk7XG4gICAgfVxuICAgIHRoaXMuc2hvd0Jhbm5lcihcbiAgICAgIGBCT05LISBcIiR7d29yZH1cIiBzdGFydHMgd2l0aCBcIiR7c3RhcnRzV2l0aH1cIiBcdTIwMTQgZmluZCB3b3JkcyBzdGFydGluZyB3aXRoIFwiJHtkZWYudGFyZ2V0TGV0dGVyfVwiIWAsXG4gICAgICAnI2ZmNmVjNycsXG4gICAgICAyNjAwXG4gICAgKTtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICBwcml2YXRlIHdvYmJsZVBhbmVsKHBhbmVsSW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHB2ID0gdGhpcy5wYW5lbFZpc3VhbHNbcGFuZWxJbmRleF07XG4gICAgaWYgKCFwdikgcmV0dXJuO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBwdi5jb250YWluZXIsXG4gICAgICB4OiA2LFxuICAgICAgZHVyYXRpb246IDUwLFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIHJlcGVhdDogMyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHB2LmNvbnRhaW5lci5zZXRQb3NpdGlvbigwLCAwKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tQYW5lbEVuZXJnaXplZChwYW5lbEluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzdGF0ZSA9IHRoaXMucGFuZWxTdGF0ZXNbcGFuZWxJbmRleF07XG4gICAgaWYgKHN0YXRlLmVuZXJnaXplZCkgcmV0dXJuO1xuICAgIGNvbnN0IGFsbFdvcmRzRG9uZSA9IHN0YXRlLnBsYWNlZFdvcmRzLmV2ZXJ5KCh3KSA9PiB3ICE9PSBudWxsKTtcbiAgICBpZiAoIXN0YXRlLmZvbGV5TWF0Y2hlZCB8fCAhYWxsV29yZHNEb25lKSByZXR1cm47XG5cbiAgICBzdGF0ZS5lbmVyZ2l6ZWQgPSB0cnVlO1xuICAgIHRoaXMuc2NvcmUgKz0gMTUwO1xuICAgIGNvbnN0IGRlZiA9IHRoaXMuY3VycmVudElzc3VlLnBhbmVsc1twYW5lbEluZGV4XTtcbiAgICBjb25zdCBwdiA9IHRoaXMucGFuZWxWaXN1YWxzW3BhbmVsSW5kZXhdO1xuICAgIGNvbnN0IGhlYWRsaW5lID0gZGVmLmFsbGl0ZXJhdGlvbldvcmRzLmpvaW4oJyAnKTtcblxuICAgIHRoaXMucmVmcmVzaFBhbmVsVmlzdWFsKHBhbmVsSW5kZXgpO1xuICAgIHRoaXMuYXVkaW9FbmdpbmUucGxheUVuZXJnaXplQ2hvcmQoKTtcbiAgICB0aGlzLmF1ZGlvRW5naW5lLnBsYXlGb2xleShkZWYuZm9sZXlJZCk7XG4gICAgdGhpcy52Znguc3Bhd25Tb3VuZFJpcHBsZXMocHYucmVjdC5jZW50ZXJYLCBwdi5yZWN0LmNlbnRlclksIDE1NSwgWzB4MDBlNWZmLCAweGZmZTYwMCwgMHhmZjFlN2FdKTtcbiAgICB0aGlzLnZmeC5zcGF3blBvcENhbGxvdXQocHYucmVjdC5jZW50ZXJYLCBwdi5yZWN0LmNlbnRlclkgLSAxMiwgJ1x1MjZBMSBFTkVSR0laRUQhICsxNTAnLCAnIzYyZmY0ZCcpO1xuXG4gICAgdGhpcy5zaG93QmFubmVyKGBcdUQ4M0RcdUREMEEgXCIke2RlZi5mb2xleVRleHR9ICR7aGVhZGxpbmV9XCJgLCAnIzYyZmY0ZCcsIDI4MDApO1xuXG4gICAgLy8gQ2hlY2sgaWYgYWxsIDMgcGFuZWxzIGFyZSBub3cgZW5lcmdpemVkXG4gICAgY29uc3QgYWxsRG9uZSA9IHRoaXMucGFuZWxTdGF0ZXMuZXZlcnkoKHApID0+IHAuZW5lcmdpemVkKTtcbiAgICB0aGlzLmF1ZGlvRW5naW5lLnNwZWFrSGVhZGxpbmUoZGVmLmZvbGV5VGV4dCwgaGVhZGxpbmUsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjZW5lLmlzQWN0aXZlKCkgJiYgYWxsRG9uZSAmJiAhdGhpcy5wbGF5YmFja0FjdGl2ZSkge1xuICAgICAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMzUwLCAoKSA9PiB7XG4gICAgICAgICAgaWYgKCF0aGlzLnBsYXliYWNrQWN0aXZlICYmIHRoaXMucGFuZWxTdGF0ZXMuZXZlcnkoKHApID0+IHAuZW5lcmdpemVkKSkge1xuICAgICAgICAgICAgdGhpcy5zdGFydFN0cmlwUGxheWJhY2soKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gQXV0by1mb2N1cyBuZXh0IHVuZmluaXNoZWQgcGFuZWxcbiAgICBpZiAoIWFsbERvbmUpIHtcbiAgICAgIGNvbnN0IG5leHRPcGVuID0gdGhpcy5wYW5lbFN0YXRlcy5maW5kSW5kZXgoKHApID0+ICFwLmVuZXJnaXplZCk7XG4gICAgICBpZiAobmV4dE9wZW4gPj0gMCkge1xuICAgICAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoNjUwLCAoKSA9PiB7XG4gICAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMucGFuZWxTdGF0ZXNbbmV4dE9wZW5dLmVuZXJnaXplZCkge1xuICAgICAgICAgICAgdGhpcy5mb2N1c1BhbmVsKG5leHRPcGVuKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGFydFN0cmlwUGxheWJhY2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGxheWJhY2tBY3RpdmUpIHJldHVybjtcbiAgICB0aGlzLnBsYXliYWNrQWN0aXZlID0gdHJ1ZTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5YmFjayc7XG4gICAgdGhpcy5wbGF5YmFja0luZGV4ID0gLTE7XG4gICAgdGhpcy5zaG93QmFubmVyKCdcdTI2MDUgRlVMTCBDT01JQyBTVFJJUCBQTEFZQkFDSyEgXHUyNjA1JywgJyNmZmU2MDAnLCAyMjAwKTtcbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoNDUwLCAoKSA9PiB0aGlzLmFkdmFuY2VQbGF5YmFja1BhbmVsKDApKTtcbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZVBsYXliYWNrUGFuZWwoaWR4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMucGxheWJhY2tBY3RpdmUpIHJldHVybjtcbiAgICBpZiAoaWR4ID49IHRoaXMuY3VycmVudElzc3VlLnBhbmVscy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuZmluaXNoSXNzdWVQbGF5YmFjaygpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMucGxheWJhY2tJbmRleCA9IGlkeDtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMucGFuZWxWaXN1YWxzLmxlbmd0aDsgaSsrKSB7XG4gICAgICB0aGlzLnJlZnJlc2hQYW5lbFZpc3VhbChpKTtcbiAgICB9XG5cbiAgICBjb25zdCBkZWYgPSB0aGlzLmN1cnJlbnRJc3N1ZS5wYW5lbHNbaWR4XTtcbiAgICBjb25zdCBwdiA9IHRoaXMucGFuZWxWaXN1YWxzW2lkeF07XG4gICAgY29uc3QgaGVhZGxpbmUgPSBkZWYuYWxsaXRlcmF0aW9uV29yZHMuam9pbignICcpO1xuXG4gICAgdGhpcy5hdWRpb0VuZ2luZS5wbGF5Rm9sZXkoZGVmLmZvbGV5SWQpO1xuICAgIHRoaXMudmZ4LnNwYXduU291bmRSaXBwbGVzKHB2LnJlY3QuY2VudGVyWCwgcHYucmVjdC5jZW50ZXJZLCAxNjUsIFsweGZmZTYwMCwgMHgwMGU1ZmYsIDB4ZmYxZTdhXSk7XG4gICAgdGhpcy5zaG93QmFubmVyKGBQQU5FTCAjJHtpZHggKyAxfSBcdUQ4M0RcdUREMEEgXCIke2RlZi5mb2xleVRleHR9ICR7aGVhZGxpbmV9XCJgLCAnI2ZmZTYwMCcsIDI0MDApO1xuXG4gICAgLy8gUHVuY2h5IGNvbWljIGJ1cnN0IHB1bHNlXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHB2Lm1hdGNoZWRCdXJzdENvbnRhaW5lcixcbiAgICAgIHNjYWxlOiAxLjI1LFxuICAgICAgZHVyYXRpb246IDE4MCxcbiAgICAgIHlveW86IHRydWUsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICB9KTtcblxuICAgIHRoaXMuYXVkaW9FbmdpbmUuc3BlYWtIZWFkbGluZShkZWYuZm9sZXlUZXh0LCBoZWFkbGluZSwgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucGxheWJhY2tBY3RpdmUpIHtcbiAgICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDI2MCwgKCkgPT4gdGhpcy5hZHZhbmNlUGxheWJhY2tQYW5lbChpZHggKyAxKSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaElzc3VlUGxheWJhY2soKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5YmFja0FjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMucGxheWJhY2tJbmRleCA9IC0xO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudW5sb2NrZWRJc3N1ZU1heCA9IE1hdGgubWF4KHRoaXMudW5sb2NrZWRJc3N1ZU1heCwgdGhpcy5pc3N1ZUluZGV4ICsgMSk7XG4gICAgdGhpcy5hdWRpb0VuZ2luZS5wbGF5SXNzdWVGYW5mYXJlKCk7XG5cbiAgICBjb25zdCBzdGFycyA9IHRoaXMubWlzdGFrZXMgPT09IDAgPyAzIDogdGhpcy5taXN0YWtlcyA8PSAyID8gMiA6IDE7XG4gICAgdGhpcy5jYWxsYmFja3Mub25Jc3N1ZUNvbXBsZXRlPy4oe1xuICAgICAgaXNzdWVOdW1iZXI6IHRoaXMuY3VycmVudElzc3VlLm51bWJlcixcbiAgICAgIGlzc3VlVGl0bGU6IHRoaXMuY3VycmVudElzc3VlLnRpdGxlLFxuICAgICAgc3RhcnMsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGlzRmluYWxJc3N1ZTogdGhpcy5pc3N1ZUluZGV4ID49IENPTUlDX0lTU1VFUy5sZW5ndGggLSAxLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93QmFubmVyKG1lc3NhZ2U6IHN0cmluZywgY29sb3IgPSAnI2ZmZTYwMCcsIGR1cmF0aW9uTXMgPSAyNDAwKTogdm9pZCB7XG4gICAgdGhpcy5iYW5uZXJUZXh0LnNldFRleHQobWVzc2FnZSkuc2V0Q29sb3IoY29sb3IpO1xuICAgIGNvbnN0IG1heFcgPSB0aGlzLmJhbm5lckJnLndpZHRoIC0gMjA7XG4gICAgdGhpcy5iYW5uZXJUZXh0LnNldFNjYWxlKDEpO1xuICAgIGlmICh0aGlzLmJhbm5lclRleHQud2lkdGggPiBtYXhXKSB7XG4gICAgICB0aGlzLmJhbm5lclRleHQuc2V0U2NhbGUobWF4VyAvIHRoaXMuYmFubmVyVGV4dC53aWR0aCk7XG4gICAgfVxuICAgIHRoaXMuYmFubmVyQ29udGFpbmVyLnNldEFscGhhKDEpO1xuXG4gICAgaWYgKHRoaXMuYmFubmVyVGltZXIpIHtcbiAgICAgIHRoaXMuYmFubmVyVGltZXIucmVtb3ZlKGZhbHNlKTtcbiAgICB9XG4gICAgdGhpcy5iYW5uZXJUaW1lciA9IHRoaXMudGltZS5kZWxheWVkQ2FsbChkdXJhdGlvbk1zLCAoKSA9PiB7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0aGlzLmJhbm5lckNvbnRhaW5lcixcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIGR1cmF0aW9uOiAyNDAsXG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaEh1ZCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuaHVkSXNzdWVUZXh0KSByZXR1cm47XG4gICAgdGhpcy5odWRJc3N1ZVRleHQuc2V0VGV4dChgSVNTVUUgIyR7dGhpcy5jdXJyZW50SXNzdWUubnVtYmVyfTogJHt0aGlzLmN1cnJlbnRJc3N1ZS50aXRsZX1gKTtcbiAgICB0aGlzLmh1ZFByb2dyZXNzVGV4dC5zZXRUZXh0KGBQQU5FTFM6ICR7dGhpcy5lbmVyZ2l6ZWRDb3VudH0vM2ApO1xuICAgIHRoaXMuaHVkU2NvcmVUZXh0LnNldFRleHQoYFNDT1JFOiAke3RoaXMuc2NvcmV9YCk7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvRW5naW5lPy5pc011dGVkKCkgPz8gZmFsc2U7XG4gICAgdGhpcy5odWRNdXRlVGV4dC5zZXRUZXh0KG11dGVkID8gJ01VVEVEJyA6ICdTRlggT04nKTtcbiAgICB0aGlzLmh1ZE11dGVCZy5zZXRGaWxsU3R5bGUobXV0ZWQgPyAweGZmNmVjNyA6IDB4ZmZlNjAwKTtcbiAgICB0aGlzLmh1ZFByZXZCdG4uc2V0QWxwaGEodGhpcy5pc3N1ZUluZGV4ID4gMCA/IDEgOiAwLjQpO1xuICAgIHRoaXMuaHVkTmV4dEJ0bi5zZXRBbHBoYSh0aGlzLmlzc3VlSW5kZXggPCBDT01JQ19JU1NVRVMubGVuZ3RoIC0gMSA/IDEgOiAwLjQpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWRTZWMgKz0gZHQ7XG4gICAgY29uc3QgdCA9IHRoaXMuZWxhcHNlZFNlYztcblxuICAgIC8vIEFuaW1hdGUgZWFjaCBjb21pYyBwYW5lbCdzIGZvcmVncm91bmQgYWN0aW9uIHNwcml0ZVxuICAgIGZvciAoY29uc3QgcHYgb2YgdGhpcy5wYW5lbFZpc3VhbHMpIHtcbiAgICAgIGNvbnN0IHN0YXRlID0gdGhpcy5wYW5lbFN0YXRlc1twdi5pbmRleF07XG4gICAgICBjb25zdCBib29zdGVkID0gc3RhdGU/LmVuZXJnaXplZCB8fCAodGhpcy5wbGF5YmFja0FjdGl2ZSAmJiB0aGlzLnBsYXliYWNrSW5kZXggPT09IHB2LmluZGV4KTtcbiAgICAgIGNvbnN0IHNwZWVkID0gYm9vc3RlZCA/IDEuODUgOiAxLjA7XG4gICAgICBjb25zdCBhbXAgPSBib29zdGVkID8gMS41NSA6IDAuODU7XG4gICAgICBjb25zdCBzID0gcHYuYWN0aW9uU3ByaXRlO1xuICAgICAgY29uc3QgYnggPSBwdi5hY3Rpb25CYXNlWDtcbiAgICAgIGNvbnN0IGJ5ID0gcHYuYWN0aW9uQmFzZVk7XG4gICAgICBjb25zdCBicyA9IHB2LmFjdGlvbkJhc2VTY2FsZTtcblxuICAgICAgc3dpdGNoIChwdi5kZWYubW90aW9uKSB7XG4gICAgICAgIGNhc2UgJ2xpZ2h0bmluZyc6XG4gICAgICAgICAgcy5zZXRQb3NpdGlvbihieCArIE1hdGguc2luKHQgKiAyOCAqIHNwZWVkKSAqIDIuNSAqIGFtcCwgYnkgKyBNYXRoLmNvcyh0ICogMjIgKiBzcGVlZCkgKiAyICogYW1wKTtcbiAgICAgICAgICBzLnNldFNjYWxlKGJzICogKDEgKyAwLjA0ICogYW1wICogTWF0aC5zaW4odCAqIDE2ICogc3BlZWQpKSk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ2ZseSc6XG4gICAgICAgICAgcy5zZXRQb3NpdGlvbihieCArIE1hdGguc2luKHQgKiAzLjIgKiBzcGVlZCkgKiAxNCAqIGFtcCwgYnkgKyBNYXRoLmNvcyh0ICogNC41ICogc3BlZWQpICogNiAqIGFtcCk7XG4gICAgICAgICAgcy5zZXRBbmdsZShNYXRoLnNpbih0ICogMy4yICogc3BlZWQpICogNCAqIGFtcCk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ2JvdW5jZSc6XG4gICAgICAgICAgcy5zZXRQb3NpdGlvbihieCwgYnkgLSBNYXRoLmFicyhNYXRoLnNpbih0ICogNC4yICogc3BlZWQpKSAqIDE4ICogYW1wKTtcbiAgICAgICAgICBzLnNldFNjYWxlKGJzICogKDEgKyAwLjA0ICogTWF0aC5zaW4odCAqIDguNCAqIHNwZWVkKSksIGJzICogKDEgLSAwLjA0ICogTWF0aC5zaW4odCAqIDguNCAqIHNwZWVkKSkpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICdzaXp6bGUnOlxuICAgICAgICAgIHMuc2V0UG9zaXRpb24oYnggKyBNYXRoLnNpbih0ICogMjQgKiBzcGVlZCkgKiAyICogYW1wLCBieSArIE1hdGguc2luKHQgKiA3ICogc3BlZWQpICogMyAqIGFtcCk7XG4gICAgICAgICAgcy5zZXRBbmdsZShNYXRoLnNpbih0ICogNSAqIHNwZWVkKSAqIDMgKiBhbXApO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICdzcGxhc2gnOlxuICAgICAgICAgIHMuc2V0UG9zaXRpb24oYngsIGJ5ICsgTWF0aC5zaW4odCAqIDQuOCAqIHNwZWVkKSAqIDUgKiBhbXApO1xuICAgICAgICAgIHMuc2V0U2NhbGUoYnMgKiAoMSArIDAuMDQ1ICogYW1wICogTWF0aC5zaW4odCAqIDYuNSAqIHNwZWVkKSkpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICdwb3AnOlxuICAgICAgICAgIHMuc2V0UG9zaXRpb24oYngsIGJ5IC0gTWF0aC5wb3coTWF0aC5hYnMoTWF0aC5zaW4odCAqIDMuNCAqIHNwZWVkKSksIDIpICogMTYgKiBhbXApO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICd6YXAnOlxuICAgICAgICAgIHMuc2V0UG9zaXRpb24oYnggKyBNYXRoLnNpbih0ICogMTggKiBzcGVlZCkgKiAzICogYW1wLCBieSk7XG4gICAgICAgICAgcy5zZXRBbmdsZShNYXRoLnNpbih0ICogNiAqIHNwZWVkKSAqIDMuNSAqIGFtcCk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ3JvY2tldCc6XG4gICAgICAgICAgcy5zZXRQb3NpdGlvbihieCArIE1hdGguc2luKHQgKiAyMCAqIHNwZWVkKSAqIDIuNSAqIGFtcCwgYnkgLSBNYXRoLnNpbih0ICogMy41ICogc3BlZWQpICogMTAgKiBhbXApO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICd3b2JibGUnOlxuICAgICAgICAgIHMuc2V0UG9zaXRpb24oYnggKyBNYXRoLnNpbih0ICogNSAqIHNwZWVkKSAqIDUgKiBhbXAsIGJ5KTtcbiAgICAgICAgICBzLnNldEFuZ2xlKE1hdGguc2luKHQgKiA1LjIgKiBzcGVlZCkgKiA4ICogYW1wKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAncm9hcic6XG4gICAgICAgICAgcy5zZXRQb3NpdGlvbihieCwgYnkpO1xuICAgICAgICAgIHMuc2V0U2NhbGUoYnMgKiAoMSArIDAuMDYgKiBhbXAgKiBNYXRoLmFicyhNYXRoLnNpbih0ICogNC41ICogc3BlZWQpKSkpO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICBjYXNlICdidXp6JzpcbiAgICAgICAgICBzLnNldFBvc2l0aW9uKGJ4ICsgTWF0aC5zaW4odCAqIDQuNCAqIHNwZWVkKSAqIDEzICogYW1wLCBieSArIE1hdGguc2luKHQgKiA4LjggKiBzcGVlZCkgKiA4ICogYW1wKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnY2Fubm9uYmFsbCc6XG4gICAgICAgICAgcy5zZXRQb3NpdGlvbihieCwgYnkgKyBNYXRoLnNpbih0ICogNC42ICogc3BlZWQpICogOCAqIGFtcCk7XG4gICAgICAgICAgcy5zZXRBbmdsZShNYXRoLnNpbih0ICogMy4yICogc3BlZWQpICogNSAqIGFtcCk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRHJhdyBsaWdodG5pbmcgc3VyZ2UgZWxlY3RyaWMgZW5lcmd5IGFyb3VuZCBlbmVyZ2l6ZWQgcGFuZWxzXG4gICAgdGhpcy52ZnguY2xlYXJFbGVjdHJpYygpO1xuICAgIGZvciAoY29uc3QgcHYgb2YgdGhpcy5wYW5lbFZpc3VhbHMpIHtcbiAgICAgIGNvbnN0IHN0ID0gdGhpcy5wYW5lbFN0YXRlc1twdi5pbmRleF07XG4gICAgICBjb25zdCBpc1BsYXliYWNrVGFyZ2V0ID0gdGhpcy5wbGF5YmFja0FjdGl2ZSAmJiB0aGlzLnBsYXliYWNrSW5kZXggPT09IHB2LmluZGV4O1xuICAgICAgaWYgKHN0Py5lbmVyZ2l6ZWQgfHwgaXNQbGF5YmFja1RhcmdldCkge1xuICAgICAgICB0aGlzLnZmeC5kcmF3RWxlY3RyaWNQYW5lbEZyYW1lKFxuICAgICAgICAgIHB2LnJlY3QueCxcbiAgICAgICAgICBwdi5yZWN0LnksXG4gICAgICAgICAgcHYucmVjdC53aWR0aCxcbiAgICAgICAgICBwdi5yZWN0LmhlaWdodCxcbiAgICAgICAgICB0ICsgcHYuaW5kZXggKiAwLjcsXG4gICAgICAgICAgaXNQbGF5YmFja1RhcmdldCA/IDEuMzUgOiAwLjk1XG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy52ZngudXBkYXRlKGR0KTtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBDb21pY0lzc3VlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQ09NSUNfSVNTVUVTOiBDb21pY0lzc3VlW10gPSBbXG4gIHtcbiAgICBpZDogJ2hlcm9pYy1yZXNjdWUnLFxuICAgIG51bWJlcjogMSxcbiAgICB0aXRsZTogJ0hFUk9JQyBSRVNDVUUnLFxuICAgIHRhZ2xpbmU6ICdJc3N1ZSAjMTogUm9vZnRvcCBTdG9ybSAmIFN1cGVyIFNhdmUhJyxcbiAgICBhY2NlbnRDb2xvcjogMHhmZmU2MDAsXG4gICAgcGFuZWxzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnaGVyby0xJyxcbiAgICAgICAgYWN0aW9uTGFiZWw6ICdMaWdodG5pbmcgU3RyaWtlJyxcbiAgICAgICAgYmdLZXk6ICdwYW5lbF9oZXJvX2xpZ2h0bmluZycsXG4gICAgICAgIHNwcml0ZUtleTogJ2FjdF9saWdodG5pbmcnLFxuICAgICAgICBtb3Rpb246ICdsaWdodG5pbmcnLFxuICAgICAgICBmb2xleUlkOiAnY3JhY2tsZScsXG4gICAgICAgIGZvbGV5VGV4dDogJ0NSQUNLTEUhJyxcbiAgICAgICAgYnVyc3RTdHlsZTogJ2J1cnN0X3llbGxvdycsXG4gICAgICAgIHRhcmdldExldHRlcjogJ0MnLFxuICAgICAgICBhbGxpdGVyYXRpb25Xb3JkczogWydDcmFja2xpbmcnLCAnQ3JhenknLCAnQ2xvdWRzISddLFxuICAgICAgICBkaXN0cmFjdG9yV29yZHM6IFsnTWlzdHknLCAnUXVpZXQnXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnaGVyby0yJyxcbiAgICAgICAgYWN0aW9uTGFiZWw6ICdTdXBlciBDYXBlIERhc2gnLFxuICAgICAgICBiZ0tleTogJ3BhbmVsX2hlcm9fd2hvb3NoJyxcbiAgICAgICAgc3ByaXRlS2V5OiAnYWN0X3dob29zaCcsXG4gICAgICAgIG1vdGlvbjogJ2ZseScsXG4gICAgICAgIGZvbGV5SWQ6ICd3aG9vc2gnLFxuICAgICAgICBmb2xleVRleHQ6ICdXSE9PU0ghJyxcbiAgICAgICAgYnVyc3RTdHlsZTogJ2J1cnN0X2N5YW4nLFxuICAgICAgICB0YXJnZXRMZXR0ZXI6ICdXJyxcbiAgICAgICAgYWxsaXRlcmF0aW9uV29yZHM6IFsnV2lsZCcsICdXaW5keScsICdXaG9vc2ghJ10sXG4gICAgICAgIGRpc3RyYWN0b3JXb3JkczogWydTbGVlcHknLCAnVGlueSddLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdoZXJvLTMnLFxuICAgICAgICBhY3Rpb25MYWJlbDogJ1NwcmluZyBCb3VuY2UnLFxuICAgICAgICBiZ0tleTogJ3BhbmVsX2hlcm9fYm9pbmcnLFxuICAgICAgICBzcHJpdGVLZXk6ICdhY3RfYm9pbmcnLFxuICAgICAgICBtb3Rpb246ICdib3VuY2UnLFxuICAgICAgICBmb2xleUlkOiAnYm9pbmcnLFxuICAgICAgICBmb2xleVRleHQ6ICdCT0lORyEnLFxuICAgICAgICBidXJzdFN0eWxlOiAnYnVyc3RfbWFnZW50YScsXG4gICAgICAgIHRhcmdldExldHRlcjogJ0InLFxuICAgICAgICBhbGxpdGVyYXRpb25Xb3JkczogWydCaWcnLCAnQm91bmN5JywgJ0JvdW5jZSEnXSxcbiAgICAgICAgZGlzdHJhY3RvcldvcmRzOiBbJ0ZsYXQnLCAnSGVhdnknXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBkaXN0cmFjdG9yQnVyc3Q6IHtcbiAgICAgIGZvbGV5SWQ6ICdzaXp6bGUnLFxuICAgICAgZm9sZXlUZXh0OiAnU0laWkxFIScsXG4gICAgICBidXJzdFN0eWxlOiAnYnVyc3RfeWVsbG93JyxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdraXRjaGVuLWNoYW9zJyxcbiAgICBudW1iZXI6IDIsXG4gICAgdGl0bGU6ICdLSVRDSEVOIENIQU9TJyxcbiAgICB0YWdsaW5lOiAnSXNzdWUgIzI6IEJyZWFrZmFzdCBHb25lIFdpbGQhJyxcbiAgICBhY2NlbnRDb2xvcjogMHhmZjFlN2EsXG4gICAgcGFuZWxzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAna2l0Y2hlbi0xJyxcbiAgICAgICAgYWN0aW9uTGFiZWw6ICdIb3QgU2tpbGxldCcsXG4gICAgICAgIGJnS2V5OiAncGFuZWxfa2l0Y2hlbl9zaXp6bGUnLFxuICAgICAgICBzcHJpdGVLZXk6ICdhY3Rfc2l6emxlJyxcbiAgICAgICAgbW90aW9uOiAnc2l6emxlJyxcbiAgICAgICAgZm9sZXlJZDogJ3NpenpsZScsXG4gICAgICAgIGZvbGV5VGV4dDogJ1NJWlpMRSEnLFxuICAgICAgICBidXJzdFN0eWxlOiAnYnVyc3RfeWVsbG93JyxcbiAgICAgICAgdGFyZ2V0TGV0dGVyOiAnUycsXG4gICAgICAgIGFsbGl0ZXJhdGlvbldvcmRzOiBbJ1NpbGx5JywgJ1NpenpsaW5nJywgJ1NhdXNhZ2VzISddLFxuICAgICAgICBkaXN0cmFjdG9yV29yZHM6IFsnRnJvemVuJywgJ0J1bXB5J10sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ2tpdGNoZW4tMicsXG4gICAgICAgIGFjdGlvbkxhYmVsOiAnU291cCBTcGxhc2gnLFxuICAgICAgICBiZ0tleTogJ3BhbmVsX2tpdGNoZW5fc3BsYXNoJyxcbiAgICAgICAgc3ByaXRlS2V5OiAnYWN0X2tpdGNoZW5fc3BsYXNoJyxcbiAgICAgICAgbW90aW9uOiAnc3BsYXNoJyxcbiAgICAgICAgZm9sZXlJZDogJ3NwbGFzaCcsXG4gICAgICAgIGZvbGV5VGV4dDogJ1NQTEFTSCEnLFxuICAgICAgICBidXJzdFN0eWxlOiAnYnVyc3RfY3lhbicsXG4gICAgICAgIHRhcmdldExldHRlcjogJ0QnLFxuICAgICAgICBhbGxpdGVyYXRpb25Xb3JkczogWydEcmlwcHknLCAnRHJlbmNoaW5nJywgJ0Ryb3BzISddLFxuICAgICAgICBkaXN0cmFjdG9yV29yZHM6IFsnTmVhdCcsICdDcmlzcHknXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAna2l0Y2hlbi0zJyxcbiAgICAgICAgYWN0aW9uTGFiZWw6ICdGbHlpbmcgVG9hc3QnLFxuICAgICAgICBiZ0tleTogJ3BhbmVsX2tpdGNoZW5fc2l6emxlJyxcbiAgICAgICAgc3ByaXRlS2V5OiAnYWN0X3BvcCcsXG4gICAgICAgIG1vdGlvbjogJ3BvcCcsXG4gICAgICAgIGZvbGV5SWQ6ICdwb3AnLFxuICAgICAgICBmb2xleVRleHQ6ICdQT1AhJyxcbiAgICAgICAgYnVyc3RTdHlsZTogJ2J1cnN0X21hZ2VudGEnLFxuICAgICAgICB0YXJnZXRMZXR0ZXI6ICdUJyxcbiAgICAgICAgYWxsaXRlcmF0aW9uV29yZHM6IFsnVG9hc3R5JywgJ1R1bWJsaW5nJywgJ1RvYXN0ISddLFxuICAgICAgICBkaXN0cmFjdG9yV29yZHM6IFsnU29nZ3knLCAnQ2FsbSddLFxuICAgICAgfSxcbiAgICBdLFxuICAgIGRpc3RyYWN0b3JCdXJzdDoge1xuICAgICAgZm9sZXlJZDogJ3phcCcsXG4gICAgICBmb2xleVRleHQ6ICdaQVAhJyxcbiAgICAgIGJ1cnN0U3R5bGU6ICdidXJzdF9jeWFuJyxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdzcGFjZS1ibGFzdGVycycsXG4gICAgbnVtYmVyOiAzLFxuICAgIHRpdGxlOiAnU1BBQ0UgQkxBU1RFUlMnLFxuICAgIHRhZ2xpbmU6ICdJc3N1ZSAjMzogQ29zbWljIFJheSAmIFJvY2tldCBSdW1ibGUhJyxcbiAgICBhY2NlbnRDb2xvcjogMHgwMGU1ZmYsXG4gICAgcGFuZWxzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnc3BhY2UtMScsXG4gICAgICAgIGFjdGlvbkxhYmVsOiAnTGFzZXIgUmF5Z3VuJyxcbiAgICAgICAgYmdLZXk6ICdwYW5lbF9zcGFjZV9iZycsXG4gICAgICAgIHNwcml0ZUtleTogJ2FjdF96YXAnLFxuICAgICAgICBtb3Rpb246ICd6YXAnLFxuICAgICAgICBmb2xleUlkOiAnemFwJyxcbiAgICAgICAgZm9sZXlUZXh0OiAnWkFQIScsXG4gICAgICAgIGJ1cnN0U3R5bGU6ICdidXJzdF9jeWFuJyxcbiAgICAgICAgdGFyZ2V0TGV0dGVyOiAnWicsXG4gICAgICAgIGFsbGl0ZXJhdGlvbldvcmRzOiBbJ1ppcHB5JywgJ1phcHBpbmcnLCAnWmluZ2VycyEnXSxcbiAgICAgICAgZGlzdHJhY3RvcldvcmRzOiBbJ0ZsdWZmeScsICdTbG93J10sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3NwYWNlLTInLFxuICAgICAgICBhY3Rpb25MYWJlbDogJ1JvY2tldCBCbGFzdG9mZicsXG4gICAgICAgIGJnS2V5OiAncGFuZWxfc3BhY2VfYmcnLFxuICAgICAgICBzcHJpdGVLZXk6ICdhY3Rfa2Fib29tJyxcbiAgICAgICAgbW90aW9uOiAncm9ja2V0JyxcbiAgICAgICAgZm9sZXlJZDogJ2thYm9vbScsXG4gICAgICAgIGZvbGV5VGV4dDogJ0tBQk9PTSEnLFxuICAgICAgICBidXJzdFN0eWxlOiAnYnVyc3RfbWFnZW50YScsXG4gICAgICAgIHRhcmdldExldHRlcjogJ1InLFxuICAgICAgICBhbGxpdGVyYXRpb25Xb3JkczogWydSb2FyaW5nJywgJ1JvY2tldCcsICdSdW1ibGUhJ10sXG4gICAgICAgIGRpc3RyYWN0b3JXb3JkczogWydHZW50bGUnLCAnU2lsZW50J10sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3NwYWNlLTMnLFxuICAgICAgICBhY3Rpb25MYWJlbDogJ0J1bXBpbmcgUm9ib3QnLFxuICAgICAgICBiZ0tleTogJ3BhbmVsX3NwYWNlX2JnJyxcbiAgICAgICAgc3ByaXRlS2V5OiAnYWN0X2NsYW5nJyxcbiAgICAgICAgbW90aW9uOiAnd29iYmxlJyxcbiAgICAgICAgZm9sZXlJZDogJ2NsYW5nJyxcbiAgICAgICAgZm9sZXlUZXh0OiAnQ0xBTkchJyxcbiAgICAgICAgYnVyc3RTdHlsZTogJ2J1cnN0X3llbGxvdycsXG4gICAgICAgIHRhcmdldExldHRlcjogJ0MnLFxuICAgICAgICBhbGxpdGVyYXRpb25Xb3JkczogWydDbGFua3knLCAnQ2x1bXN5JywgJ0NsYW5nISddLFxuICAgICAgICBkaXN0cmFjdG9yV29yZHM6IFsnU29mdCcsICdWZWx2ZXQnXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgICBkaXN0cmFjdG9yQnVyc3Q6IHtcbiAgICAgIGZvbGV5SWQ6ICdzcGxhc2gnLFxuICAgICAgZm9sZXlUZXh0OiAnU1BMQVNIIScsXG4gICAgICBidXJzdFN0eWxlOiAnYnVyc3RfY3lhbicsXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnanVuZ2xlLWRhc2gnLFxuICAgIG51bWJlcjogNCxcbiAgICB0aXRsZTogJ0pVTkdMRSBEQVNIJyxcbiAgICB0YWdsaW5lOiAnSXNzdWUgIzQ6IFdpbGQgUm9hcnMgJiBSaXZlciBXYXZlcyEnLFxuICAgIGFjY2VudENvbG9yOiAweDYyZmY0ZCxcbiAgICBwYW5lbHM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdqdW5nbGUtMScsXG4gICAgICAgIGFjdGlvbkxhYmVsOiAnTWlnaHR5IExpb24nLFxuICAgICAgICBiZ0tleTogJ3BhbmVsX2p1bmdsZV9iZycsXG4gICAgICAgIHNwcml0ZUtleTogJ2FjdF9yb2FyJyxcbiAgICAgICAgbW90aW9uOiAncm9hcicsXG4gICAgICAgIGZvbGV5SWQ6ICdyb2FyJyxcbiAgICAgICAgZm9sZXlUZXh0OiAnUk9BUiEnLFxuICAgICAgICBidXJzdFN0eWxlOiAnYnVyc3RfbWFnZW50YScsXG4gICAgICAgIHRhcmdldExldHRlcjogJ0wnLFxuICAgICAgICBhbGxpdGVyYXRpb25Xb3JkczogWydMb3VkJywgJ0xlYXBpbmcnLCAnTGlvbiEnXSxcbiAgICAgICAgZGlzdHJhY3RvcldvcmRzOiBbJ1NoeScsICdRdWlldCddLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdqdW5nbGUtMicsXG4gICAgICAgIGFjdGlvbkxhYmVsOiAnQmVlIFN3YXJtJyxcbiAgICAgICAgYmdLZXk6ICdwYW5lbF9qdW5nbGVfYmcnLFxuICAgICAgICBzcHJpdGVLZXk6ICdhY3RfYnV6eicsXG4gICAgICAgIG1vdGlvbjogJ2J1enonLFxuICAgICAgICBmb2xleUlkOiAnYnV6eicsXG4gICAgICAgIGZvbGV5VGV4dDogJ0JVWlohJyxcbiAgICAgICAgYnVyc3RTdHlsZTogJ2J1cnN0X3llbGxvdycsXG4gICAgICAgIHRhcmdldExldHRlcjogJ0InLFxuICAgICAgICBhbGxpdGVyYXRpb25Xb3JkczogWydCdXN5JywgJ0J1enppbmcnLCAnQmVlcyEnXSxcbiAgICAgICAgZGlzdHJhY3RvcldvcmRzOiBbJ0xhenknLCAnU3RpbGwnXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnanVuZ2xlLTMnLFxuICAgICAgICBhY3Rpb25MYWJlbDogJ1JpdmVyIENhbm5vbmJhbGwnLFxuICAgICAgICBiZ0tleTogJ3BhbmVsX2p1bmdsZV9iZycsXG4gICAgICAgIHNwcml0ZUtleTogJ2FjdF9qdW5nbGVfc3BsYXNoJyxcbiAgICAgICAgbW90aW9uOiAnY2Fubm9uYmFsbCcsXG4gICAgICAgIGZvbGV5SWQ6ICdzcGxhc2gnLFxuICAgICAgICBmb2xleVRleHQ6ICdTUExBU0ghJyxcbiAgICAgICAgYnVyc3RTdHlsZTogJ2J1cnN0X2N5YW4nLFxuICAgICAgICB0YXJnZXRMZXR0ZXI6ICdSJyxcbiAgICAgICAgYWxsaXRlcmF0aW9uV29yZHM6IFsnUnVzaGluZycsICdSaXZlcicsICdSaXBwbGVzISddLFxuICAgICAgICBkaXN0cmFjdG9yV29yZHM6IFsnRHVzdHknLCAnRHJ5J10sXG4gICAgICB9LFxuICAgIF0sXG4gICAgZGlzdHJhY3RvckJ1cnN0OiB7XG4gICAgICBmb2xleUlkOiAnY2xhbmcnLFxuICAgICAgZm9sZXlUZXh0OiAnQ0xBTkchJyxcbiAgICAgIGJ1cnN0U3R5bGU6ICdidXJzdF95ZWxsb3cnLFxuICAgIH0sXG4gIH0sXG5dO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcbmltcG9ydCB0eXBlIHsgRm9sZXlTb3VuZElkIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgRm9sZXlBdWRpb0VuZ2luZSB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBub2lzZUJ1ZmZlcjogQXVkaW9CdWZmZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ21Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG4gIHByaXZhdGUgc3BlZWNoVGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMjQsXG4gICAgICBzZnhWb2x1bWU6IDAuODUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3BhbmVsX3BvcF9mb2xleV9tdXRlZCcsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0QW5kVW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbUxvYWRlZCkge1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSB0cnVlO1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKHsgYmdtX3N0dWRpbzogJ2Fzc2V0cy9hdWRpby9iZ21fc3R1ZGlvLm1wMycgfSk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gQkdNIGxvYWQgZmFpbHVyZSBzaG91bGQgbmV2ZXIgYmxvY2sgZ2FtZXBsYXlcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbV9zdHVkaW8nLCB7IGxvb3A6IHRydWUsIGZhZGVNczogNDUwIH0pO1xuICAgIH1cbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIGlmIChtdXRlZCkge1xuICAgICAgdGhpcy5zdG9wU3BlZWNoKCk7XG4gICAgfVxuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3R4QW5kQnVzKCk6IHsgY3R4OiBBdWRpb0NvbnRleHQ7IGJ1czogR2Fpbk5vZGUgfSB8IG51bGwge1xuICAgIGlmICh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuIG51bGw7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3QgYnVzID0gdGhpcy5hdWRpby5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFidXMpIHJldHVybiBudWxsO1xuICAgIHJldHVybiB7IGN0eCwgYnVzIH07XG4gIH1cblxuICBwcml2YXRlIGdldE5vaXNlQnVmZmVyKGN0eDogQXVkaW9Db250ZXh0KTogQXVkaW9CdWZmZXIge1xuICAgIGlmICh0aGlzLm5vaXNlQnVmZmVyICYmIHRoaXMubm9pc2VCdWZmZXIuc2FtcGxlUmF0ZSA9PT0gY3R4LnNhbXBsZVJhdGUpIHtcbiAgICAgIHJldHVybiB0aGlzLm5vaXNlQnVmZmVyO1xuICAgIH1cbiAgICBjb25zdCBsZW5ndGggPSBjdHguc2FtcGxlUmF0ZSAqIDEuMjtcbiAgICBjb25zdCBidWZmZXIgPSBjdHguY3JlYXRlQnVmZmVyKDEsIGxlbmd0aCwgY3R4LnNhbXBsZVJhdGUpO1xuICAgIGNvbnN0IGRhdGEgPSBidWZmZXIuZ2V0Q2hhbm5lbERhdGEoMCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgZGF0YVtpXSA9IE1hdGgucmFuZG9tKCkgKiAyIC0gMTtcbiAgICB9XG4gICAgdGhpcy5ub2lzZUJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICByZXR1cm4gYnVmZmVyO1xuICB9XG5cbiAgcGxheVVpUGljaygpOiB2b2lkIHtcbiAgICBjb25zdCBhYiA9IHRoaXMuZ2V0Q3R4QW5kQnVzKCk7XG4gICAgaWYgKCFhYikgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBidXMgfSA9IGFiO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDM4MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNjQwLCBub3cgKyAwLjA3KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yMiwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wOCk7XG4gICAgb3NjLmNvbm5lY3QoZ2FpbikuY29ubmVjdChidXMpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDkpO1xuICB9XG5cbiAgcGxheVVpU25hcCgpOiB2b2lkIHtcbiAgICBjb25zdCBhYiA9IHRoaXMuZ2V0Q3R4QW5kQnVzKCk7XG4gICAgaWYgKCFhYikgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBidXMgfSA9IGFiO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBub3RlcyA9IFs1MjMuMjUsIDc4My45OV07XG4gICAgbm90ZXMuZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIG5vdyArIGlkeCAqIDAuMDQ1KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjI0LCBub3cgKyBpZHggKiAwLjA0NSk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgaWR4ICogMC4wNDUgKyAwLjEzKTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pLmNvbm5lY3QoYnVzKTtcbiAgICAgIG9zYy5zdGFydChub3cgKyBpZHggKiAwLjA0NSk7XG4gICAgICBvc2Muc3RvcChub3cgKyBpZHggKiAwLjA0NSArIDAuMTQpO1xuICAgIH0pO1xuICB9XG5cbiAgcGxheUJvbmsoKTogdm9pZCB7XG4gICAgY29uc3QgYWIgPSB0aGlzLmdldEN0eEFuZEJ1cygpO1xuICAgIGlmICghYWIpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgYnVzIH0gPSBhYjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDIxMCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTA1LCBub3cgKyAwLjEyKTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTQ1LCBub3cgKyAwLjE4KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoOTAsIG5vdyArIDAuMjgpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjMyLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjI5KTtcbiAgICBvc2MuY29ubmVjdChnYWluKS5jb25uZWN0KGJ1cyk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4zKTtcbiAgfVxuXG4gIHBsYXlFbmVyZ2l6ZUNob3JkKCk6IHZvaWQge1xuICAgIGNvbnN0IGFiID0gdGhpcy5nZXRDdHhBbmRCdXMoKTtcbiAgICBpZiAoIWFiKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIGJ1cyB9ID0gYWI7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IGNob3JkID0gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDEwNDYuNV07XG4gICAgY2hvcmQuZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDI0MDAsIG5vdyArIGkgKiAwLjA0KTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgbm93ICsgaSAqIDAuMDQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTQsIG5vdyArIGkgKiAwLjA0KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyBpICogMC4wNCArIDAuMzgpO1xuICAgICAgb3NjLmNvbm5lY3QoZmlsdGVyKS5jb25uZWN0KGdhaW4pLmNvbm5lY3QoYnVzKTtcbiAgICAgIG9zYy5zdGFydChub3cgKyBpICogMC4wNCk7XG4gICAgICBvc2Muc3RvcChub3cgKyBpICogMC4wNCArIDAuNCk7XG4gICAgfSk7XG4gIH1cblxuICBwbGF5SXNzdWVGYW5mYXJlKCk6IHZvaWQge1xuICAgIGNvbnN0IGFiID0gdGhpcy5nZXRDdHhBbmRCdXMoKTtcbiAgICBpZiAoIWFiKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIGJ1cyB9ID0gYWI7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG5vdGVzID0gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDEwNDYuNSwgMTMxOC41XTtcbiAgICBub3Rlcy5mb3JFYWNoKChmcmVxLCBpKSA9PiB7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaSAqIDAuMDg1O1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjI2LCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4zMik7XG4gICAgICBvc2MuY29ubmVjdChnYWluKS5jb25uZWN0KGJ1cyk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4zNCk7XG4gICAgfSk7XG4gIH1cblxuICBwbGF5Rm9sZXkoaWQ6IEZvbGV5U291bmRJZCk6IHZvaWQge1xuICAgIGNvbnN0IGFiID0gdGhpcy5nZXRDdHhBbmRCdXMoKTtcbiAgICBpZiAoIWFiKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIGJ1cyB9ID0gYWI7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgc3dpdGNoIChpZCkge1xuICAgICAgY2FzZSAnY3JhY2tsZSc6IHtcbiAgICAgICAgLy8gRWxlY3RyaWMgbGlnaHRuaW5nIGNyYWNrbGUgKyBydW1ibGVcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgICAgICBjb25zdCB0ID0gbm93ICsgaSAqIDAuMDU1ICsgTWF0aC5yYW5kb20oKSAqIDAuMDI7XG4gICAgICAgICAgY29uc3Qgc3JjID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICAgIHNyYy5idWZmZXIgPSB0aGlzLmdldE5vaXNlQnVmZmVyKGN0eCk7XG4gICAgICAgICAgY29uc3QgaHAgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgICAgICAgaHAudHlwZSA9ICdoaWdocGFzcyc7XG4gICAgICAgICAgaHAuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDIyMDAgKyBNYXRoLnJhbmRvbSgpICogMTYwMCwgdCk7XG4gICAgICAgICAgY29uc3QgZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgICAgZy5nYWluLnNldFZhbHVlQXRUaW1lKDAuMzIsIHQpO1xuICAgICAgICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4wNDUpO1xuICAgICAgICAgIHNyYy5jb25uZWN0KGhwKS5jb25uZWN0KGcpLmNvbm5lY3QoYnVzKTtcbiAgICAgICAgICBzcmMuc3RhcnQodCk7XG4gICAgICAgICAgc3JjLnN0b3AodCArIDAuMDUpO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IHN1YiA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICAgIGNvbnN0IHNnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc3ViLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgICAgICBzdWIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDk1LCBub3cpO1xuICAgICAgICBzdWIuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMzgsIG5vdyArIDAuMzYpO1xuICAgICAgICBzZy5nYWluLnNldFZhbHVlQXRUaW1lKDAuMiwgbm93KTtcbiAgICAgICAgc2cuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjM4KTtcbiAgICAgICAgc3ViLmNvbm5lY3Qoc2cpLmNvbm5lY3QoYnVzKTtcbiAgICAgICAgc3ViLnN0YXJ0KG5vdyk7XG4gICAgICAgIHN1Yi5zdG9wKG5vdyArIDAuNCk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgY2FzZSAnd2hvb3NoJzoge1xuICAgICAgICBjb25zdCBzcmMgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIHNyYy5idWZmZXIgPSB0aGlzLmdldE5vaXNlQnVmZmVyKGN0eCk7XG4gICAgICAgIGNvbnN0IGJwID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgICAgICBicC50eXBlID0gJ2JhbmRwYXNzJztcbiAgICAgICAgYnAuUS5zZXRWYWx1ZUF0VGltZSgyLjYsIG5vdyk7XG4gICAgICAgIGJwLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgyNDAsIG5vdyk7XG4gICAgICAgIGJwLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDI0MDAsIG5vdyArIDAuMTYpO1xuICAgICAgICBicC5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgyODAsIG5vdyArIDAuNDgpO1xuICAgICAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgZy5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDEsIG5vdyk7XG4gICAgICAgIGcuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjQ1LCBub3cgKyAwLjE1KTtcbiAgICAgICAgZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuNSk7XG4gICAgICAgIHNyYy5jb25uZWN0KGJwKS5jb25uZWN0KGcpLmNvbm5lY3QoYnVzKTtcbiAgICAgICAgc3JjLnN0YXJ0KG5vdyk7XG4gICAgICAgIHNyYy5zdG9wKG5vdyArIDAuNTIpO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICAgIGNhc2UgJ2JvaW5nJzoge1xuICAgICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgICBjb25zdCBsZm8gPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgICBjb25zdCBsZm9HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgY29uc3QgZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE0MCwgbm93KTtcbiAgICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDQyMCwgbm93ICsgMC4yNCk7XG4gICAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgyODAsIG5vdyArIDAuNTIpO1xuICAgICAgICBsZm8uZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE4LCBub3cpO1xuICAgICAgICBsZm9HYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoNTUsIG5vdyk7XG4gICAgICAgIGxmb0dhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDgsIG5vdyArIDAuNSk7XG4gICAgICAgIGxmby5jb25uZWN0KGxmb0dhaW4pLmNvbm5lY3Qob3NjLmZyZXF1ZW5jeSk7XG4gICAgICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjM2LCBub3cpO1xuICAgICAgICBnLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC41NCk7XG4gICAgICAgIG9zYy5jb25uZWN0KGcpLmNvbm5lY3QoYnVzKTtcbiAgICAgICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgICAgIGxmby5zdGFydChub3cpO1xuICAgICAgICBvc2Muc3RvcChub3cgKyAwLjU1KTtcbiAgICAgICAgbGZvLnN0b3Aobm93ICsgMC41NSk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgY2FzZSAnc2l6emxlJzoge1xuICAgICAgICBjb25zdCBzcmMgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIHNyYy5idWZmZXIgPSB0aGlzLmdldE5vaXNlQnVmZmVyKGN0eCk7XG4gICAgICAgIGNvbnN0IGhwID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgICAgICBocC50eXBlID0gJ2hpZ2hwYXNzJztcbiAgICAgICAgaHAuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDM4MDAsIG5vdyk7XG4gICAgICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBnLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yOCwgbm93KTtcbiAgICAgICAgZy5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMjIsIG5vdyArIDAuMzIpO1xuICAgICAgICBnLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC42NSk7XG4gICAgICAgIHNyYy5jb25uZWN0KGhwKS5jb25uZWN0KGcpLmNvbm5lY3QoYnVzKTtcbiAgICAgICAgc3JjLnN0YXJ0KG5vdyk7XG4gICAgICAgIHNyYy5zdG9wKG5vdyArIDAuNjgpO1xuICAgICAgICAvLyBUaW55IGZyeWluZyBwb3BzXG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICAgICAgY29uc3QgdCA9IG5vdyArIDAuMDcgKyBpICogMC4xMjtcbiAgICAgICAgICBjb25zdCBwID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgICAgICBjb25zdCBwZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgICAgcC5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoOTAwICsgTWF0aC5yYW5kb20oKSAqIDcwMCwgdCk7XG4gICAgICAgICAgcC5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgyMDAsIHQgKyAwLjAyNSk7XG4gICAgICAgICAgcGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE0LCB0KTtcbiAgICAgICAgICBwZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjAzKTtcbiAgICAgICAgICBwLmNvbm5lY3QocGcpLmNvbm5lY3QoYnVzKTtcbiAgICAgICAgICBwLnN0YXJ0KHQpO1xuICAgICAgICAgIHAuc3RvcCh0ICsgMC4wMzIpO1xuICAgICAgICB9XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgY2FzZSAnc3BsYXNoJzoge1xuICAgICAgICAvLyBQbG9wICsgd2F0ZXJ5IG5vaXNlIHNwcmF5XG4gICAgICAgIGNvbnN0IHBsb3AgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgICBjb25zdCBwZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHBsb3AudHlwZSA9ICdzaW5lJztcbiAgICAgICAgcGxvcC5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMjQwLCBub3cpO1xuICAgICAgICBwbG9wLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDYyMCwgbm93ICsgMC4wOSk7XG4gICAgICAgIHBnLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yNiwgbm93KTtcbiAgICAgICAgcGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjExKTtcbiAgICAgICAgcGxvcC5jb25uZWN0KHBnKS5jb25uZWN0KGJ1cyk7XG4gICAgICAgIHBsb3Auc3RhcnQobm93KTtcbiAgICAgICAgcGxvcC5zdG9wKG5vdyArIDAuMTIpO1xuXG4gICAgICAgIGNvbnN0IHNyYyA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgc3JjLmJ1ZmZlciA9IHRoaXMuZ2V0Tm9pc2VCdWZmZXIoY3R4KTtcbiAgICAgICAgY29uc3QgYnAgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgICAgIGJwLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgICAgICBicC5RLnNldFZhbHVlQXRUaW1lKDEuNCwgbm93KTtcbiAgICAgICAgYnAuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE0MDAsIG5vdyk7XG4gICAgICAgIGJwLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDUyMCwgbm93ICsgMC40NSk7XG4gICAgICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBnLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4zOCwgbm93ICsgMC4wMik7XG4gICAgICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjQ4KTtcbiAgICAgICAgc3JjLmNvbm5lY3QoYnApLmNvbm5lY3QoZykuY29ubmVjdChidXMpO1xuICAgICAgICBzcmMuc3RhcnQobm93ICsgMC4wMik7XG4gICAgICAgIHNyYy5zdG9wKG5vdyArIDAuNSk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgY2FzZSAncG9wJzoge1xuICAgICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTcwLCBub3cpO1xuICAgICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNzYwLCBub3cgKyAwLjA2KTtcbiAgICAgICAgZy5nYWluLnNldFZhbHVlQXRUaW1lKDAuNDIsIG5vdyk7XG4gICAgICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA5KTtcbiAgICAgICAgb3NjLmNvbm5lY3QoZykuY29ubmVjdChidXMpO1xuICAgICAgICBvc2Muc3RhcnQobm93KTtcbiAgICAgICAgb3NjLnN0b3Aobm93ICsgMC4xKTtcbiAgICAgICAgLy8gVG9hc3RlciBzcHJpbmcgcGluZ1xuICAgICAgICBjb25zdCBwaW5nID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgICAgY29uc3QgcGcgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBwaW5nLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgICBwaW5nLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxMTgwLCBub3cgKyAwLjA1KTtcbiAgICAgICAgcGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE4LCBub3cgKyAwLjA1KTtcbiAgICAgICAgcGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjI0KTtcbiAgICAgICAgcGluZy5jb25uZWN0KHBnKS5jb25uZWN0KGJ1cyk7XG4gICAgICAgIHBpbmcuc3RhcnQobm93ICsgMC4wNSk7XG4gICAgICAgIHBpbmcuc3RvcChub3cgKyAwLjI2KTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgICBjYXNlICd6YXAnOiB7XG4gICAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTk1MCwgbm93KTtcbiAgICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDE5MCwgbm93ICsgMC4yNCk7XG4gICAgICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjI4LCBub3cpO1xuICAgICAgICBnLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4yNik7XG4gICAgICAgIG9zYy5jb25uZWN0KGcpLmNvbm5lY3QoYnVzKTtcbiAgICAgICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgICAgIG9zYy5zdG9wKG5vdyArIDAuMjgpO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICAgIGNhc2UgJ2thYm9vbSc6IHtcbiAgICAgICAgY29uc3Qgc3ViID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgICAgY29uc3Qgc2cgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzdWIudHlwZSA9ICdzaW5lJztcbiAgICAgICAgc3ViLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxNDAsIG5vdyk7XG4gICAgICAgIHN1Yi5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgzNCwgbm93ICsgMC40NSk7XG4gICAgICAgIHNnLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC40Niwgbm93KTtcbiAgICAgICAgc2cuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjQ4KTtcbiAgICAgICAgc3ViLmNvbm5lY3Qoc2cpLmNvbm5lY3QoYnVzKTtcbiAgICAgICAgc3ViLnN0YXJ0KG5vdyk7XG4gICAgICAgIHN1Yi5zdG9wKG5vdyArIDAuNSk7XG5cbiAgICAgICAgY29uc3Qgc3JjID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBzcmMuYnVmZmVyID0gdGhpcy5nZXROb2lzZUJ1ZmZlcihjdHgpO1xuICAgICAgICBjb25zdCBscCA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICAgICAgbHAudHlwZSA9ICdsb3dwYXNzJztcbiAgICAgICAgbHAuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDk1MCwgbm93KTtcbiAgICAgICAgbHAuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTYwLCBub3cgKyAwLjU1KTtcbiAgICAgICAgY29uc3QgbmcgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBuZy5nYWluLnNldFZhbHVlQXRUaW1lKDAuNDIsIG5vdyk7XG4gICAgICAgIG5nLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC41OCk7XG4gICAgICAgIHNyYy5jb25uZWN0KGxwKS5jb25uZWN0KG5nKS5jb25uZWN0KGJ1cyk7XG4gICAgICAgIHNyYy5zdGFydChub3cpO1xuICAgICAgICBzcmMuc3RvcChub3cgKyAwLjYpO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICAgIGNhc2UgJ2NsYW5nJzoge1xuICAgICAgICBjb25zdCBwYXJ0aWFscyA9IFszMTAsIDQ4NywgNzkyLCAxMjQ1XTtcbiAgICAgICAgcGFydGlhbHMuZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICAgICAgY29uc3QgZyA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgICAgb3NjLnR5cGUgPSBpICUgMiA9PT0gMCA/ICdzcXVhcmUnIDogJ3RyaWFuZ2xlJztcbiAgICAgICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIG5vdyk7XG4gICAgICAgICAgZy5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTYgLyAoaSArIDEpICsgMC4wNSwgbm93KTtcbiAgICAgICAgICBnLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC40MiAtIGkgKiAwLjA2KTtcbiAgICAgICAgICBvc2MuY29ubmVjdChnKS5jb25uZWN0KGJ1cyk7XG4gICAgICAgICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgICAgICAgb3NjLnN0b3Aobm93ICsgMC40NCk7XG4gICAgICAgIH0pO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICAgIGNhc2UgJ3JvYXInOiB7XG4gICAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTY1LCBub3cpO1xuICAgICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoODgsIG5vdyArIDAuNDgpO1xuICAgICAgICBjb25zdCBicCA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICAgICAgYnAudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgICAgIGJwLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg0MjAsIG5vdyk7XG4gICAgICAgIGJwLlEuc2V0VmFsdWVBdFRpbWUoMi4wLCBub3cpO1xuICAgICAgICBnLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4zNiwgbm93KTtcbiAgICAgICAgZy5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuNTIpO1xuICAgICAgICBvc2MuY29ubmVjdChicCkuY29ubmVjdChnKS5jb25uZWN0KGJ1cyk7XG4gICAgICAgIG9zYy5zdGFydChub3cpO1xuICAgICAgICBvc2Muc3RvcChub3cgKyAwLjU0KTtcblxuICAgICAgICBjb25zdCBzcmMgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIHNyYy5idWZmZXIgPSB0aGlzLmdldE5vaXNlQnVmZmVyKGN0eCk7XG4gICAgICAgIGNvbnN0IG5icCA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICAgICAgbmJwLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgICAgICBuYnAuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDY1MCwgbm93KTtcbiAgICAgICAgY29uc3QgbmcgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBuZy5nYWluLnNldFZhbHVlQXRUaW1lKDAuMjQsIG5vdyk7XG4gICAgICAgIG5nLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC41KTtcbiAgICAgICAgc3JjLmNvbm5lY3QobmJwKS5jb25uZWN0KG5nKS5jb25uZWN0KGJ1cyk7XG4gICAgICAgIHNyYy5zdGFydChub3cpO1xuICAgICAgICBzcmMuc3RvcChub3cgKyAwLjUyKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgICBjYXNlICdidXp6Jzoge1xuICAgICAgICBbMTg1LCAxOTNdLmZvckVhY2goKGZyZXEpID0+IHtcbiAgICAgICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICAgICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIG5vdyk7XG4gICAgICAgICAgb3NjLmZyZXF1ZW5jeS5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZShmcmVxICogMS4xMiwgbm93ICsgMC4yMik7XG4gICAgICAgICAgb3NjLmZyZXF1ZW5jeS5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZShmcmVxICogMC45NCwgbm93ICsgMC40Nik7XG4gICAgICAgICAgY29uc3QgYnAgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgICAgICAgYnAudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgICAgICAgYnAuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDkwMCwgbm93KTtcbiAgICAgICAgICBnLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNiwgbm93KTtcbiAgICAgICAgICBnLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC40OCk7XG4gICAgICAgICAgb3NjLmNvbm5lY3QoYnApLmNvbm5lY3QoZykuY29ubmVjdChidXMpO1xuICAgICAgICAgIG9zYy5zdGFydChub3cpO1xuICAgICAgICAgIG9zYy5zdG9wKG5vdyArIDAuNSk7XG4gICAgICAgIH0pO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBzdG9wU3BlZWNoKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNwZWVjaFRpbWVyICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMuc3BlZWNoVGltZXIpO1xuICAgICAgdGhpcy5zcGVlY2hUaW1lciA9IG51bGw7XG4gICAgfVxuICAgIHRyeSB7XG4gICAgICBpZiAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiYgJ3NwZWVjaFN5bnRoZXNpcycgaW4gd2luZG93KSB7XG4gICAgICAgIHdpbmRvdy5zcGVlY2hTeW50aGVzaXMuY2FuY2VsKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgc3BlZWNoU3ludGhlc2lzIGVycm9yc1xuICAgIH1cbiAgfVxuXG4gIHNwZWFrSGVhZGxpbmUoZm9sZXlUZXh0OiBzdHJpbmcsIGhlYWRsaW5lOiBzdHJpbmcsIG9uRG9uZT86ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB0aGlzLnN0b3BTcGVlY2goKTtcbiAgICBsZXQgZmluaXNoZWQgPSBmYWxzZTtcbiAgICBjb25zdCBmaW5pc2hPbmNlID0gKCkgPT4ge1xuICAgICAgaWYgKGZpbmlzaGVkKSByZXR1cm47XG4gICAgICBmaW5pc2hlZCA9IHRydWU7XG4gICAgICBpZiAodGhpcy5zcGVlY2hUaW1lciAhPT0gbnVsbCkge1xuICAgICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMuc3BlZWNoVGltZXIpO1xuICAgICAgICB0aGlzLnNwZWVjaFRpbWVyID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIG9uRG9uZT8uKCk7XG4gICAgfTtcblxuICAgIC8vIEFsd2F5cyBndWFyYW50ZWUgY29tcGxldGlvbiBldmVuIGluIGhlYWRsZXNzIGJyb3dzZXJzIG9yIHdoZW4gbXV0ZWRcbiAgICB0aGlzLnNwZWVjaFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoZmluaXNoT25jZSwgMjEwMCk7XG5cbiAgICBpZiAodGhpcy5hdWRpby5pc011dGVkKCkpIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0cnkge1xuICAgICAgaWYgKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmICdzcGVlY2hTeW50aGVzaXMnIGluIHdpbmRvdykge1xuICAgICAgICBjb25zdCBjbGVhbkZvbGV5ID0gZm9sZXlUZXh0LnJlcGxhY2UoLyEvZywgJycpO1xuICAgICAgICBjb25zdCB1dHRlciA9IG5ldyBTcGVlY2hTeW50aGVzaXNVdHRlcmFuY2UoYCR7Y2xlYW5Gb2xleX0hICR7aGVhZGxpbmV9YCk7XG4gICAgICAgIHV0dGVyLmxhbmcgPSAnZW4tVVMnO1xuICAgICAgICB1dHRlci5yYXRlID0gMS4wNDtcbiAgICAgICAgdXR0ZXIucGl0Y2ggPSAxLjEyO1xuICAgICAgICB1dHRlci52b2x1bWUgPSAwLjk1O1xuICAgICAgICB1dHRlci5vbmVuZCA9ICgpID0+IHtcbiAgICAgICAgICAvLyBTbWFsbCBiZWF0IGFmdGVyIHNwZWVjaCBlbmRzXG4gICAgICAgICAgd2luZG93LnNldFRpbWVvdXQoZmluaXNoT25jZSwgMjYwKTtcbiAgICAgICAgfTtcbiAgICAgICAgdXR0ZXIub25lcnJvciA9ICgpID0+IGZpbmlzaE9uY2UoKTtcbiAgICAgICAgd2luZG93LnNwZWVjaFN5bnRoZXNpcy5zcGVhayh1dHRlcik7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsYmFjayB0aW1lciB3aWxsIGZpbmlzaCBjbGVhbmx5XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNvdW5kUmlwcGxlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBtYXhSYWRpdXM6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbiAgYWxwaGE6IG51bWJlcjtcbiAgbGluZVdpZHRoOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBDb21pY1ZmeFN5c3RlbSB7XG4gIHByaXZhdGUgcmlwcGxlczogU291bmRSaXBwbGVbXSA9IFtdO1xuICBwcml2YXRlIGdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGVsZWN0cmljR2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgY29uc3RydWN0b3IocHJpdmF0ZSBzY2VuZTogUGhhc2VyLlNjZW5lKSB7XG4gICAgdGhpcy5nZnggPSBzY2VuZS5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0NSk7XG4gICAgdGhpcy5lbGVjdHJpY0dmeCA9IHNjZW5lLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDM1KTtcbiAgfVxuXG4gIHNwYXduU291bmRSaXBwbGVzKHg6IG51bWJlciwgeTogbnVtYmVyLCBtYXhSYWRpdXMgPSAxMTUsIGNvbG9ycyA9IFsweDAwZTVmZiwgMHhmZmU2MDAsIDB4ZmYxZTdhXSk6IHZvaWQge1xuICAgIGNvbG9ycy5mb3JFYWNoKChjb2xvciwgaWR4KSA9PiB7XG4gICAgICB0aGlzLnJpcHBsZXMucHVzaCh7XG4gICAgICAgIHgsXG4gICAgICAgIHksXG4gICAgICAgIHJhZGl1czogMTQgKyBpZHggKiAxNCxcbiAgICAgICAgbWF4UmFkaXVzOiBtYXhSYWRpdXMgKyBpZHggKiAxOCxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIGFscGhhOiAwLjk1LFxuICAgICAgICBsaW5lV2lkdGg6IDUgLSBpZHggKiAwLjgsXG4gICAgICAgIHNwZWVkOiAxODUgKyBpZHggKiAyNCxcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgc3Bhd25Qb3BDYWxsb3V0KHg6IG51bWJlciwgeTogbnVtYmVyLCB0ZXh0OiBzdHJpbmcsIGJnQ29sb3IgPSAnI2ZmZTYwMCcsIHRleHRDb2xvciA9ICcjMTExMTExJyk6IHZvaWQge1xuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5zY2VuZS5hZGRcbiAgICAgIC50ZXh0KHgsIHksIHRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0JhbmdlcnMsIGN1cnNpdmUnLFxuICAgICAgICBmb250U2l6ZTogJzI2cHgnLFxuICAgICAgICBjb2xvcjogdGV4dENvbG9yLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6IGJnQ29sb3IsXG4gICAgICAgIHBhZGRpbmc6IHsgbGVmdDogMTAsIHJpZ2h0OiAxMCwgdG9wOiA0LCBib3R0b206IDQgfSxcbiAgICAgICAgc3Ryb2tlOiAnIzExMTExMScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogYmdDb2xvciA9PT0gJyMxMTExMTEnID8gMCA6IDEsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoODApXG4gICAgICAuc2V0QW5nbGUoUGhhc2VyLk1hdGguQmV0d2VlbigtNiwgNikpXG4gICAgICAuc2V0U2NhbGUoMC4zKTtcblxuICAgIHRoaXMuc2NlbmUudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBsYWJlbCxcbiAgICAgIHNjYWxlOiAxLjA4LFxuICAgICAgeTogeSAtIDM0LFxuICAgICAgZHVyYXRpb246IDIxMCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnNjZW5lLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IGxhYmVsLFxuICAgICAgICAgIHk6IHkgLSA2NCxcbiAgICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgICBkdXJhdGlvbjogNTgwLFxuICAgICAgICAgIGRlbGF5OiAzMjAsXG4gICAgICAgICAgZWFzZTogJ0N1YmljLmVhc2VJbicsXG4gICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gbGFiZWwuZGVzdHJveSgpLFxuICAgICAgICB9KTtcbiAgICAgIH0sXG4gICAgfSk7XG4gIH1cblxuICBjbGVhckVsZWN0cmljKCk6IHZvaWQge1xuICAgIHRoaXMuZWxlY3RyaWNHZnguY2xlYXIoKTtcbiAgfVxuXG4gIC8qKlxuICAgKiBEcmF3cyBjcmFja2xpbmcgZWxlY3RyaWMgbGlnaHRuaW5nIHN1cmdlIGVuZXJneSBhcm91bmQgYW4gZW5lcmdpemVkIGNvbWljIHBhbmVsLlxuICAgKi9cbiAgZHJhd0VsZWN0cmljUGFuZWxGcmFtZShcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgdGltZVNlYzogbnVtYmVyLFxuICAgIGludGVuc2l0eSA9IDFcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZWxlY3RyaWNHZng7XG4gICAgY29uc3QgcGFkID0gNDtcbiAgICBjb25zdCBsZWZ0ID0geCAtIHBhZDtcbiAgICBjb25zdCByaWdodCA9IHggKyB3ICsgcGFkO1xuICAgIGNvbnN0IHRvcCA9IHkgLSBwYWQ7XG4gICAgY29uc3QgYm90dG9tID0geSArIGggKyBwYWQ7XG5cbiAgICAvLyBPdXRlciBuZW9uIGN5YW4gZ2xvd1xuICAgIGcubGluZVN0eWxlKDkgKiBpbnRlbnNpdHksIDB4MDBlNWZmLCAwLjI4ICsgMC4xNCAqIE1hdGguc2luKHRpbWVTZWMgKiAxNCkpO1xuICAgIGcuc3Ryb2tlUmVjdChsZWZ0IC0gMiwgdG9wIC0gMiwgdyArIHBhZCAqIDIgKyA0LCBoICsgcGFkICogMiArIDQpO1xuXG4gICAgLy8gSmFnZ2VkIGxpZ2h0bmluZyBib2x0cyBhbG9uZyBlYWNoIGVkZ2VcbiAgICBjb25zdCBkcmF3Qm9sdEVkZ2UgPSAoeDE6IG51bWJlciwgeTE6IG51bWJlciwgeDI6IG51bWJlciwgeTI6IG51bWJlciwgc2VlZE9mZnNldDogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCBzdGVwcyA9IDExO1xuICAgICAgY29uc3QgZHggPSAoeDIgLSB4MSkgLyBzdGVwcztcbiAgICAgIGNvbnN0IGR5ID0gKHkyIC0geTEpIC8gc3RlcHM7XG4gICAgICBjb25zdCBueCA9IC1keTtcbiAgICAgIGNvbnN0IG55ID0gZHg7XG4gICAgICBjb25zdCBsZW4gPSBNYXRoLmh5cG90KG54LCBueSkgfHwgMTtcbiAgICAgIGNvbnN0IHV4ID0gbnggLyBsZW47XG4gICAgICBjb25zdCB1eSA9IG55IC8gbGVuO1xuXG4gICAgICBjb25zdCBwdHM6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfVtdID0gW107XG4gICAgICBjb25zdCBwaGFzZSA9IE1hdGguZmxvb3IodGltZVNlYyAqIDE4KSArIHNlZWRPZmZzZXQ7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzdGVwczsgaSsrKSB7XG4gICAgICAgIGxldCBqaXR0ZXIgPSAwO1xuICAgICAgICBpZiAoaSA+IDAgJiYgaSA8IHN0ZXBzKSB7XG4gICAgICAgICAgY29uc3QgaGFzaCA9IE1hdGguc2luKChpICogMTkuMzEgKyBwaGFzZSAqIDcuMTMpICogMS43KTtcbiAgICAgICAgICBqaXR0ZXIgPSBoYXNoICogNi41ICogaW50ZW5zaXR5O1xuICAgICAgICB9XG4gICAgICAgIHB0cy5wdXNoKHtcbiAgICAgICAgICB4OiB4MSArIGR4ICogaSArIHV4ICogaml0dGVyLFxuICAgICAgICAgIHk6IHkxICsgZHkgKiBpICsgdXkgKiBqaXR0ZXIsXG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICAvLyBFbGVjdHJpYyB5ZWxsb3cgb3V0ZXIgYm9sdFxuICAgICAgZy5saW5lU3R5bGUoNC41ICogaW50ZW5zaXR5LCAweGZmZTYwMCwgMC45NSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8ocHRzWzBdLngsIHB0c1swXS55KTtcbiAgICAgIGZvciAobGV0IGkgPSAxOyBpIDwgcHRzLmxlbmd0aDsgaSsrKSBnLmxpbmVUbyhwdHNbaV0ueCwgcHRzW2ldLnkpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIC8vIFdoaXRlLWN5YW4gaG90IGVsZWN0cmljIGNvcmVcbiAgICAgIGcubGluZVN0eWxlKDIgKiBpbnRlbnNpdHksIDB4ZmZmZmZmLCAwLjk1KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhwdHNbMF0ueCwgcHRzWzBdLnkpO1xuICAgICAgZm9yIChsZXQgaSA9IDE7IGkgPCBwdHMubGVuZ3RoOyBpKyspIGcubGluZVRvKHB0c1tpXS54LCBwdHNbaV0ueSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9O1xuXG4gICAgZHJhd0JvbHRFZGdlKGxlZnQsIHRvcCwgcmlnaHQsIHRvcCwgMSk7XG4gICAgZHJhd0JvbHRFZGdlKHJpZ2h0LCB0b3AsIHJpZ2h0LCBib3R0b20sIDMpO1xuICAgIGRyYXdCb2x0RWRnZShyaWdodCwgYm90dG9tLCBsZWZ0LCBib3R0b20sIDUpO1xuICAgIGRyYXdCb2x0RWRnZShsZWZ0LCBib3R0b20sIGxlZnQsIHRvcCwgNyk7XG5cbiAgICAvLyBDb3JuZXIgZWxlY3RyaWMgc3BhcmsgdGlja3NcbiAgICBjb25zdCBjb3JuZXJzID0gW1xuICAgICAgW2xlZnQsIHRvcCwgLTEsIC0xXSxcbiAgICAgIFtyaWdodCwgdG9wLCAxLCAtMV0sXG4gICAgICBbcmlnaHQsIGJvdHRvbSwgMSwgMV0sXG4gICAgICBbbGVmdCwgYm90dG9tLCAtMSwgMV0sXG4gICAgXTtcbiAgICBjb25zdCBwdWxzZSA9IDAuNjUgKyAwLjM1ICogTWF0aC5zaW4odGltZVNlYyAqIDIyKTtcbiAgICBnLmxpbmVTdHlsZSgzICogaW50ZW5zaXR5LCAweDAwZTVmZiwgMC45KTtcbiAgICBmb3IgKGNvbnN0IFtjeCwgY3ksIHN4LCBzeV0gb2YgY29ybmVycykge1xuICAgICAgY29uc3QgbGVuID0gMTAgKiBpbnRlbnNpdHkgKiBwdWxzZTtcbiAgICAgIGcubGluZUJldHdlZW4oY3gsIGN5LCBjeCArIHN4ICogbGVuLCBjeSArIHN5ICogbGVuICogMC40KTtcbiAgICAgIGcubGluZUJldHdlZW4oY3gsIGN5LCBjeCArIHN4ICogbGVuICogMC40LCBjeSArIHN5ICogbGVuKTtcbiAgICB9XG4gIH1cblxuICB1cGRhdGUoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZ2Z4LmNsZWFyKCk7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMucmlwcGxlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgciA9IHRoaXMucmlwcGxlc1tpXTtcbiAgICAgIHIucmFkaXVzICs9IHIuc3BlZWQgKiBkdDtcbiAgICAgIGNvbnN0IHQgPSBQaGFzZXIuTWF0aC5DbGFtcChyLnJhZGl1cyAvIHIubWF4UmFkaXVzLCAwLCAxKTtcbiAgICAgIHIuYWxwaGEgPSAxIC0gdDtcbiAgICAgIGlmICh0ID49IDEpIHtcbiAgICAgICAgdGhpcy5yaXBwbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG5cbiAgICAgIC8vIERyYXcgYm9sZCBjb21pYyBzb3VuZHdhdmUgcmluZyArIG91dGVyIGJsYWNrIGluayBhY2NlbnRcbiAgICAgIHRoaXMuZ2Z4LmxpbmVTdHlsZShyLmxpbmVXaWR0aCArIDIuNSwgMHgxMTExMTEsIHIuYWxwaGEgKiAwLjc1KTtcbiAgICAgIHRoaXMuZ2Z4LnN0cm9rZUNpcmNsZShyLngsIHIueSwgci5yYWRpdXMpO1xuICAgICAgdGhpcy5nZngubGluZVN0eWxlKHIubGluZVdpZHRoLCByLmNvbG9yLCByLmFscGhhKTtcbiAgICAgIHRoaXMuZ2Z4LnN0cm9rZUNpcmNsZShyLngsIHIueSwgci5yYWRpdXMpO1xuXG4gICAgICAvLyBDb21pYyBzb3VuZCBhcmNzIG9uIGxlZnQvcmlnaHRcbiAgICAgIHRoaXMuZ2Z4LmxpbmVTdHlsZSgzLCAweGZmZmZmZiwgci5hbHBoYSAqIDAuOCk7XG4gICAgICB0aGlzLmdmeC5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMuZ2Z4LmFyYyhyLngsIHIueSwgci5yYWRpdXMgKyA2LCAtMC41LCAwLjUpO1xuICAgICAgdGhpcy5nZnguc3Ryb2tlUGF0aCgpO1xuICAgICAgdGhpcy5nZnguYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLmdmeC5hcmMoci54LCByLnksIHIucmFkaXVzICsgNiwgTWF0aC5QSSAtIDAuNSwgTWF0aC5QSSArIDAuNSk7XG4gICAgICB0aGlzLmdmeC5zdHJva2VQYXRoKCk7XG4gICAgfVxuICB9XG5cbiAgZGVzdHJveSgpOiB2b2lkIHtcbiAgICB0aGlzLnJpcHBsZXMgPSBbXTtcbiAgICB0aGlzLmdmeC5kZXN0cm95KCk7XG4gICAgdGhpcy5lbGVjdHJpY0dmeC5kZXN0cm95KCk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjtBQUVaLE1BQU0sWUFBTixjQUF3QixjQUFBQyxRQUFPLE1BQU07QUFBQSxJQUMxQyxjQUFjO0FBQ1osWUFBTSxFQUFFLEtBQUssWUFBWSxDQUFDO0FBQUEsSUFDNUI7QUFBQSxJQUVBLFVBQWdCO0FBRWQsV0FBSyxLQUFLLE1BQU0sYUFBYSxrQ0FBa0M7QUFHL0QsV0FBSyxLQUFLLE1BQU0sd0JBQXdCLGtDQUFrQztBQUMxRSxXQUFLLEtBQUssTUFBTSxxQkFBcUIsK0JBQStCO0FBQ3BFLFdBQUssS0FBSyxNQUFNLG9CQUFvQiw4QkFBOEI7QUFDbEUsV0FBSyxLQUFLLE1BQU0sd0JBQXdCLGtDQUFrQztBQUMxRSxXQUFLLEtBQUssTUFBTSx3QkFBd0Isa0NBQWtDO0FBQzFFLFdBQUssS0FBSyxNQUFNLGtCQUFrQiw0QkFBNEI7QUFDOUQsV0FBSyxLQUFLLE1BQU0sbUJBQW1CLDZCQUE2QjtBQUdoRSxXQUFLLEtBQUssTUFBTSxnQkFBZ0IsaUNBQWlDO0FBQ2pFLFdBQUssS0FBSyxNQUFNLGlCQUFpQixrQ0FBa0M7QUFDbkUsV0FBSyxLQUFLLE1BQU0sY0FBYywrQkFBK0I7QUFHN0QsV0FBSyxLQUFLLE1BQU0saUJBQWlCLGtDQUFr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QUFPLFlBQVk7QUFBQSxVQUNuQixPQUFPLFlBQVk7QUFBQSxVQUNuQixZQUFZLFlBQVk7QUFBQSxVQUN4QixZQUFZLFlBQVksYUFBYTtBQUFBLFVBQ3JDLGtCQUFrQixZQUFZO0FBQUEsVUFDOUIsZ0JBQWdCLFlBQVk7QUFBQSxVQUM1QixhQUFhLFlBQVksYUFBYSxPQUFPO0FBQUEsVUFDN0MsVUFBVSxZQUFZO0FBQUEsVUFDdEIsT0FBTyxZQUFZLGFBQWEsUUFBUSxLQUFLO0FBQUEsVUFDN0MsUUFBUSxFQUFFLEdBQUcsWUFBWSxtQkFBbUIsS0FBSyxHQUFHLEVBQUU7QUFBQSxRQUN4RDtBQUFBLE1BQ0Y7QUFBQSxNQUNBLElBQUksU0FBaUI7QUFDbkIsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLEVBQUUsQ0FBQztBQUNsRCxjQUFNLEtBQUssVUFBVTtBQUNyQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsc0JBQVksZUFBZSxFQUFFO0FBQUEsUUFDL0I7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFRO0FBQ04sYUFBSyxNQUFNLE1BQU0sYUFBYTtBQUFBLE1BQ2hDO0FBQUEsTUFDQSxTQUFTO0FBQ1AsYUFBSyxNQUFNLE9BQU8sYUFBYTtBQUFBLE1BQ2pDO0FBQUEsTUFDQSxZQUFZO0FBQ1YsNkJBQXFCO0FBQUEsTUFDdkI7QUFBQSxNQUNBLFlBQVksT0FBZTtBQUN6Qix5QkFBaUIsVUFBVSxJQUFJLFFBQVE7QUFDdkMsb0JBQVksWUFBWSxLQUFLO0FBQUEsTUFDL0I7QUFBQSxNQUNBLGtCQUFrQixTQUF1QixZQUFvQjtBQUMzRCxlQUFPLFlBQVksa0JBQWtCLFNBQVMsVUFBVTtBQUFBLE1BQzFEO0FBQUEsTUFDQSx1QkFBdUIsTUFBYztBQUNuQyxlQUFPLFlBQVksaUJBQWlCLE1BQU0sWUFBWSxnQkFBZ0I7QUFBQSxNQUN4RTtBQUFBLE1BQ0Esa0JBQWtCO0FBQ2hCLG9CQUFZLG1CQUFtQjtBQUFBLE1BQ2pDO0FBQUEsSUFDRjtBQUVBLFdBQU8sT0FBTztBQUFBLEVBQ2hCO0FBRUEsTUFBSSxTQUFTLGVBQWUsV0FBVztBQUNyQyxhQUFTLGlCQUFpQixvQkFBb0IsU0FBUztBQUFBLEVBQ3pELE9BQU87QUFDTCxjQUFVO0FBQUEsRUFDWjsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
