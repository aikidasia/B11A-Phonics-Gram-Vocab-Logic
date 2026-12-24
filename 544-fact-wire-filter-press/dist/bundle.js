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

  // ../tmp/pf-build-phaser-shim-54UBdO/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-54UBdO/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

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

  // src/audio/soundManager.ts
  var TRACKS = {
    bgm: "assets/audio/newsroom_bgm.mp3",
    conveyor_hum: "assets/audio/conveyor_hum.wav",
    lever_flip: "assets/audio/lever_flip.wav",
    word_blip: "assets/audio/word_blip.wav",
    clause_snip: "assets/audio/clause_snip.wav",
    stamp_thud: "assets/audio/stamp_thud.wav",
    sort_correct: "assets/audio/sort_correct.wav",
    sort_wrong: "assets/audio/sort_wrong.wav",
    shift_up: "assets/audio/shift_up.wav"
  };
  var SoundManager = class {
    audio;
    loaded = false;
    loadingPromise = null;
    bgmStarted = false;
    humSource = null;
    humGain = null;
    humBuffer = null;
    humRunning = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.78,
        muteStorageKey: "fact_wire_muted",
        defaultSfxMinGapMs: 40
      });
    }
    unlockAndStart() {
      this.audio.unlock();
      if (!this.loadingPromise) {
        this.loadingPromise = this.audio.load(TRACKS).then(() => {
          this.loaded = true;
          if (!this.bgmStarted) {
            this.bgmStarted = true;
            this.audio.playBgm("bgm", { loop: true, volume: 0.9, fadeMs: 400 });
          }
          if (this.humRunning) {
            this.startHumLoop();
          }
        }).catch(() => {
        });
      } else if (this.loaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.9, fadeMs: 400 });
      }
    }
    setConveyorHum(active) {
      this.humRunning = active;
      if (active) {
        this.startHumLoop();
      } else {
        this.stopHumLoop();
      }
    }
    async startHumLoop() {
      if (this.humSource || !this.audio.context || !this.audio.sfxGain) return;
      try {
        if (!this.humBuffer) {
          const resp = await fetch(TRACKS.conveyor_hum);
          if (!resp.ok) return;
          const arr = await resp.arrayBuffer();
          this.humBuffer = await this.audio.context.decodeAudioData(arr);
        }
        if (!this.humRunning || this.humSource || !this.audio.context || !this.audio.sfxGain) return;
        const src = this.audio.context.createBufferSource();
        src.buffer = this.humBuffer;
        src.loop = true;
        const g = this.audio.context.createGain();
        g.gain.value = 0.14;
        src.connect(g);
        g.connect(this.audio.sfxGain);
        src.start(0);
        this.humSource = src;
        this.humGain = g;
      } catch {
      }
    }
    stopHumLoop() {
      if (this.humSource) {
        try {
          this.humSource.stop();
          this.humSource.disconnect();
        } catch {
        }
        this.humSource = null;
      }
      if (this.humGain) {
        try {
          this.humGain.disconnect();
        } catch {
        }
        this.humGain = null;
      }
    }
    playSfx(key, opts) {
      if (!this.loaded) return;
      this.audio.playSfx(key, opts);
    }
    toggleMute() {
      return this.audio.toggleMute();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    dispose() {
      this.stopHumLoop();
      this.audio.dispose();
    }
  };

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      this.load.image("newsroom_desk", "assets/backgrounds/newsroom_desk.png");
      this.load.image("conveyor_belt", "assets/sprites/conveyor_belt.png");
      this.load.image("fact_stamp", "assets/sprites/fact_stamp.png");
      this.load.spritesheet("editor_portraits", "assets/sprites/editor_expressions_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
    }
    create() {
      const beltTex = this.textures.get("conveyor_belt");
      const source = beltTex?.source?.[0];
      if (source?.glTexture) {
        source.glTexture.wrapS = import_phaser.default.Textures.WrapMode.REPEAT;
        source.glTexture.wrapT = import_phaser.default.Textures.WrapMode.REPEAT;
      }
      this.scene.start("DeskScene");
    }
  };

  // src/scenes/DeskScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/data/sentences.ts
  var SHIFT_CONFIGS = [
    {
      shift: 1,
      title: "SHIFT 1: MORNING WIRE",
      subtitle: "Clear Facts vs. Clear Opinions",
      beltSpeed: 88,
      spawnInterval: 5.2,
      mixedChance: 0,
      priorityChance: 0.22,
      targetSorts: 7
    },
    {
      shift: 2,
      title: "SHIFT 2: DATA DESK",
      subtitle: "Data Markers & Value Judgments",
      beltSpeed: 102,
      spawnInterval: 4.7,
      mixedChance: 0.15,
      priorityChance: 0.22,
      targetSorts: 16
    },
    {
      shift: 3,
      title: "SHIFT 3: MIXED EDITION",
      subtitle: "Split Fact & Opinion Clauses!",
      beltSpeed: 112,
      spawnInterval: 4.5,
      mixedChance: 0.45,
      priorityChance: 0.24,
      targetSorts: 26
    },
    {
      shift: 4,
      title: "SHIFT 4: PRIME DEADLINE",
      subtitle: "High-Speed Verification Press",
      beltSpeed: 126,
      spawnInterval: 4.1,
      mixedChance: 0.52,
      priorityChance: 0.25,
      targetSorts: 38
    },
    {
      shift: 5,
      title: "SHIFT 5: BREAKING NEWS",
      subtitle: "Master Copy-Editor Blitz",
      beltSpeed: 140,
      spawnInterval: 3.7,
      mixedChance: 0.55,
      priorityChance: 0.28,
      targetSorts: 9999
    }
  ];
  var SIMPLE_SENTENCES = [
    // --- SHIFT 1: Clear Facts ---
    {
      id: "f1",
      kind: "fact",
      text: "Water freezes at 32 degrees Fahrenheit.",
      triggers: [
        { match: "32", kind: "fact" },
        { match: "degrees", kind: "fact" },
        { match: "fahrenheit", kind: "fact" }
      ],
      explanation: '"32 degrees Fahrenheit" is a measurable scientific fact \u2192 News Wire.',
      minShift: 1
    },
    {
      id: "f2",
      kind: "fact",
      text: "The city library has 48,000 books on its shelves.",
      triggers: [
        { match: "48,000", kind: "fact" },
        { match: "books", kind: "fact" }
      ],
      explanation: '"48,000 books" is a countable, verifiable number \u2192 News Wire.',
      minShift: 1
    },
    {
      id: "f3",
      kind: "fact",
      text: "A spider has eight legs and two body segments.",
      triggers: [
        { match: "eight", kind: "fact" },
        { match: "two", kind: "fact" }
      ],
      explanation: 'Counting "eight legs" can be checked and verified \u2192 News Wire.',
      minShift: 1
    },
    {
      id: "f4",
      kind: "fact",
      text: "The new science museum opened in 2024.",
      triggers: [
        { match: "opened", kind: "fact" },
        { match: "2024", kind: "fact" }
      ],
      explanation: 'Opening year "2024" is a verifiable historical date \u2192 News Wire.',
      minShift: 1
    },
    {
      id: "f5",
      kind: "fact",
      text: "Earth orbits the Sun once every 365 days.",
      triggers: [
        { match: "orbits", kind: "fact" },
        { match: "365", kind: "fact" },
        { match: "days", kind: "fact" }
      ],
      explanation: '"365 days" is a measurable astronomical fact \u2192 News Wire.',
      minShift: 1
    },
    {
      id: "f6",
      kind: "fact",
      text: "The river trail measures 12 miles from start to finish.",
      triggers: [
        { match: "measures", kind: "fact" },
        { match: "12", kind: "fact" },
        { match: "miles", kind: "fact" }
      ],
      explanation: '"12 miles" is a measurable distance \u2192 News Wire.',
      minShift: 1
    },
    {
      id: "f7",
      kind: "fact",
      text: "Penguins are birds that swim but cannot fly.",
      triggers: [
        { match: "birds", kind: "fact" },
        { match: "swim", kind: "fact" }
      ],
      explanation: "Observable animal traits are verifiable facts \u2192 News Wire.",
      minShift: 1
    },
    {
      id: "f8",
      kind: "fact",
      text: "Rain fell for four hours on Tuesday morning.",
      triggers: [
        { match: "four", kind: "fact" },
        { match: "hours", kind: "fact" },
        { match: "tuesday", kind: "fact" }
      ],
      explanation: '"Four hours on Tuesday" is a recorded weather fact \u2192 News Wire.',
      minShift: 1
    },
    // --- SHIFT 1: Clear Opinions ---
    {
      id: "o1",
      kind: "opinion",
      text: "Mint chocolate chip is the best ice cream flavor.",
      triggers: [{ match: "best", kind: "opinion" }],
      explanation: '"best" is a personal preference / value judgment \u2192 Op-Ed Desk.',
      minShift: 1
    },
    {
      id: "o2",
      kind: "opinion",
      text: "Monday morning traffic is completely unbearable.",
      triggers: [{ match: "unbearable", kind: "opinion" }],
      explanation: '"unbearable" expresses a personal feeling \u2192 Op-Ed Desk.',
      minShift: 1
    },
    {
      id: "o3",
      kind: "opinion",
      text: "Long chess matches are the most boring games to watch.",
      triggers: [
        { match: "most", kind: "opinion" },
        { match: "boring", kind: "opinion" }
      ],
      explanation: '"boring" is a subjective judgment, not a fact \u2192 Op-Ed Desk.',
      minShift: 1
    },
    {
      id: "o4",
      kind: "opinion",
      text: "The new park curfew rule feels totally unfair.",
      triggers: [
        { match: "feels", kind: "opinion" },
        { match: "unfair", kind: "opinion" }
      ],
      explanation: '"unfair" is a value judgment that people can debate \u2192 Op-Ed Desk.',
      minShift: 1
    },
    {
      id: "o5",
      kind: "opinion",
      text: "Autumn is definitely the prettiest season of the year.",
      triggers: [
        { match: "definitely", kind: "opinion" },
        { match: "prettiest", kind: "opinion" }
      ],
      explanation: '"prettiest" is an opinion about beauty \u2192 Op-Ed Desk.',
      minShift: 1
    },
    {
      id: "o6",
      kind: "opinion",
      text: "That mystery novel had a terrible ending.",
      triggers: [{ match: "terrible", kind: "opinion" }],
      explanation: '"terrible" is a subjective critique \u2192 Op-Ed Desk.',
      minShift: 1
    },
    {
      id: "o7",
      kind: "opinion",
      text: "Golden retrievers are the friendliest pets ever.",
      triggers: [
        { match: "friendliest", kind: "opinion" },
        { match: "ever", kind: "opinion" }
      ],
      explanation: '"friendliest ever" cannot be objectively measured \u2192 Op-Ed Desk.',
      minShift: 1
    },
    {
      id: "o8",
      kind: "opinion",
      text: "Skateboarding is way more exciting than swimming.",
      triggers: [{ match: "exciting", kind: "opinion" }],
      explanation: '"exciting" depends on personal taste \u2192 Op-Ed Desk.',
      minShift: 1
    },
    // --- SHIFT 2: Trickier Data Markers & Value Judgments ---
    {
      id: "f9",
      kind: "fact",
      text: "The survey recorded 62 percent support for bike lanes.",
      triggers: [
        { match: "recorded", kind: "fact" },
        { match: "62", kind: "fact" },
        { match: "percent", kind: "fact" }
      ],
      explanation: 'Reporting a measured "62 percent" survey result is a fact \u2192 News Wire.',
      minShift: 2
    },
    {
      id: "f10",
      kind: "fact",
      text: "A giant redwood tree can grow taller than 300 feet.",
      triggers: [
        { match: "300", kind: "fact" },
        { match: "feet", kind: "fact" }
      ],
      explanation: 'Height of "300 feet" is measurable data \u2192 News Wire.',
      minShift: 2
    },
    {
      id: "f11",
      kind: "fact",
      text: "Our town council voted 5 to 2 to repair the bridge.",
      triggers: [
        { match: "voted", kind: "fact" },
        { match: "5", kind: "fact" },
        { match: "2", kind: "fact" }
      ],
      explanation: 'An official "5 to 2" vote tally is public record \u2192 News Wire.',
      minShift: 2
    },
    {
      id: "f12",
      kind: "fact",
      text: "Mercury is the closest planet to the Sun.",
      triggers: [
        { match: "mercury", kind: "fact" },
        { match: "closest", kind: "fact" }
      ],
      explanation: "Distance from the Sun is objectively measured \u2192 News Wire.",
      minShift: 2
    },
    {
      id: "f13",
      kind: "fact",
      text: "The ferry departs Pier 4 every 30 minutes.",
      triggers: [
        { match: "pier", kind: "fact" },
        { match: "30", kind: "fact" },
        { match: "minutes", kind: "fact" }
      ],
      explanation: 'A posted "30 minutes" schedule is verifiable \u2192 News Wire.',
      minShift: 2
    },
    {
      id: "o9",
      kind: "opinion",
      text: "Every school should teach students how to cook.",
      triggers: [{ match: "should", kind: "opinion" }],
      explanation: '"should" makes a recommendation, not a verifiable fact \u2192 Op-Ed Desk.',
      minShift: 2
    },
    {
      id: "o10",
      kind: "opinion",
      text: "The downtown statue looks outdated and dull.",
      triggers: [
        { match: "outdated", kind: "opinion" },
        { match: "dull", kind: "opinion" }
      ],
      explanation: '"outdated" and "dull" are aesthetic judgments \u2192 Op-Ed Desk.',
      minShift: 2
    },
    {
      id: "o11",
      kind: "opinion",
      text: "Building a second stadium would be a wasteful mistake.",
      triggers: [
        { match: "wasteful", kind: "opinion" },
        { match: "mistake", kind: "opinion" }
      ],
      explanation: '"wasteful mistake" is a value judgment \u2192 Op-Ed Desk.',
      minShift: 2
    },
    {
      id: "o12",
      kind: "opinion",
      text: "Her piano solo was the most brilliant performance tonight.",
      triggers: [{ match: "brilliant", kind: "opinion" }],
      explanation: '"brilliant" is praise based on opinion \u2192 Op-Ed Desk.',
      minShift: 2
    },
    {
      id: "o13",
      kind: "opinion",
      text: "Homework on weekends is completely unnecessary.",
      triggers: [{ match: "unnecessary", kind: "opinion" }],
      explanation: '"unnecessary" is a debatable viewpoint \u2192 Op-Ed Desk.',
      minShift: 2
    },
    {
      id: "o14",
      kind: "opinion",
      text: "The new electric buses are overrated by commuters.",
      triggers: [{ match: "overrated", kind: "opinion" }],
      explanation: '"overrated" is a subjective value judgment \u2192 Op-Ed Desk.',
      minShift: 2
    }
  ];
  var MIXED_SENTENCES = [
    {
      id: "m1",
      kind: "mixed",
      leftText: "The bridge opened in 1998,",
      leftKind: "fact",
      leftTriggers: [
        { match: "opened", kind: "fact" },
        { match: "1998", kind: "fact" }
      ],
      leftExplanation: '"opened in 1998" is a verifiable date \u2192 News Wire.',
      rightText: "and it is the ugliest bridge in town.",
      rightKind: "opinion",
      rightTriggers: [{ match: "ugliest", kind: "opinion" }],
      rightExplanation: '"ugliest" is a subjective opinion \u2192 Op-Ed Desk.',
      minShift: 2
    },
    {
      id: "m2",
      kind: "mixed",
      leftText: "The film runs 140 minutes,",
      leftKind: "fact",
      leftTriggers: [
        { match: "140", kind: "fact" },
        { match: "minutes", kind: "fact" }
      ],
      leftExplanation: '"140 minutes" is a measurable runtime \u2192 News Wire.',
      rightText: "but the story is painfully boring.",
      rightKind: "opinion",
      rightTriggers: [{ match: "boring", kind: "opinion" }],
      rightExplanation: '"boring" is a personal critique \u2192 Op-Ed Desk.',
      minShift: 2
    },
    {
      id: "m3",
      kind: "mixed",
      leftText: "That roller coaster is way too scary,",
      leftKind: "opinion",
      leftTriggers: [{ match: "scary", kind: "opinion" }],
      leftExplanation: '"scary" depends on personal feelings \u2192 Op-Ed Desk.',
      rightText: "even though it is 80 feet tall.",
      rightKind: "fact",
      rightTriggers: [
        { match: "80", kind: "fact" },
        { match: "feet", kind: "fact" }
      ],
      rightExplanation: '"80 feet tall" is a measured height \u2192 News Wire.',
      minShift: 3
    },
    {
      id: "m4",
      kind: "mixed",
      leftText: "The bakery sells 200 loaves daily,",
      leftKind: "fact",
      leftTriggers: [
        { match: "200", kind: "fact" },
        { match: "loaves", kind: "fact" }
      ],
      leftExplanation: '"200 loaves daily" is a countable figure \u2192 News Wire.',
      rightText: "and their sourdough is the best ever.",
      rightKind: "opinion",
      rightTriggers: [
        { match: "best", kind: "opinion" },
        { match: "ever", kind: "opinion" }
      ],
      rightExplanation: '"best ever" is a taste judgment \u2192 Op-Ed Desk.',
      minShift: 3
    },
    {
      id: "m5",
      kind: "mixed",
      leftText: "The new uniforms look silly,",
      leftKind: "opinion",
      leftTriggers: [{ match: "silly", kind: "opinion" }],
      leftExplanation: '"silly" is a personal judgment \u2192 Op-Ed Desk.',
      rightText: "yet they cost 25 dollars each.",
      rightKind: "fact",
      rightTriggers: [
        { match: "25", kind: "fact" },
        { match: "dollars", kind: "fact" }
      ],
      rightExplanation: '"25 dollars" is a verifiable price \u2192 News Wire.',
      minShift: 3
    },
    {
      id: "m6",
      kind: "mixed",
      leftText: "The train reached 110 miles per hour,",
      leftKind: "fact",
      leftTriggers: [
        { match: "110", kind: "fact" },
        { match: "miles", kind: "fact" }
      ],
      leftExplanation: '"110 miles per hour" is measured speed \u2192 News Wire.',
      rightText: "making it the coolest ride in the state.",
      rightKind: "opinion",
      rightTriggers: [{ match: "coolest", kind: "opinion" }],
      rightExplanation: '"coolest" is an opinion \u2192 Op-Ed Desk.',
      minShift: 3
    },
    {
      id: "m7",
      kind: "mixed",
      leftText: "Our mayor should fund more murals,",
      leftKind: "opinion",
      leftTriggers: [{ match: "should", kind: "opinion" }],
      leftExplanation: '"should" is a policy opinion \u2192 Op-Ed Desk.',
      rightText: "since the city painted 14 walls in 2023.",
      rightKind: "fact",
      rightTriggers: [
        { match: "14", kind: "fact" },
        { match: "2023", kind: "fact" }
      ],
      rightExplanation: '"14 walls in 2023" is a verifiable count \u2192 News Wire.',
      minShift: 3
    },
    {
      id: "m8",
      kind: "mixed",
      leftText: "The zoo welcomed two baby pandas,",
      leftKind: "fact",
      leftTriggers: [
        { match: "two", kind: "fact" },
        { match: "pandas", kind: "fact" }
      ],
      leftExplanation: '"two baby pandas" is a verified count \u2192 News Wire.',
      rightText: "and they are the cutest animals alive.",
      rightKind: "opinion",
      rightTriggers: [{ match: "cutest", kind: "opinion" }],
      rightExplanation: '"cutest" is a subjective judgment \u2192 Op-Ed Desk.',
      minShift: 3
    },
    {
      id: "m9",
      kind: "mixed",
      leftText: "The stadium seats 15,000 fans,",
      leftKind: "fact",
      leftTriggers: [
        { match: "15,000", kind: "fact" },
        { match: "fans", kind: "fact" }
      ],
      leftExplanation: 'Seating capacity of "15,000" is measurable \u2192 News Wire.',
      rightText: "but the ticket prices are outrageous.",
      rightKind: "opinion",
      rightTriggers: [{ match: "outrageous", kind: "opinion" }],
      rightExplanation: '"outrageous" is a value judgment \u2192 Op-Ed Desk.',
      minShift: 3
    },
    {
      id: "m10",
      kind: "mixed",
      leftText: "Winter mornings feel miserable,",
      leftKind: "opinion",
      leftTriggers: [
        { match: "feel", kind: "opinion" },
        { match: "miserable", kind: "opinion" }
      ],
      leftExplanation: '"miserable" describes a personal feeling \u2192 Op-Ed Desk.',
      rightText: "when the thermometer drops to 18 degrees.",
      rightKind: "fact",
      rightTriggers: [
        { match: "18", kind: "fact" },
        { match: "degrees", kind: "fact" }
      ],
      rightExplanation: '"18 degrees" is a thermometer measurement \u2192 News Wire.',
      minShift: 3
    }
  ];
  function getShiftConfig(shift) {
    const idx = Math.max(0, Math.min(SHIFT_CONFIGS.length - 1, shift - 1));
    return SHIFT_CONFIGS[idx];
  }
  function normalizeWord(raw) {
    return raw.toLowerCase().replace(/^[^a-z0-9,]+|[^a-z0-9,]+$/g, "").replace(/,$/, "");
  }

  // src/scenes/DeskScene.ts
  var COLOR_TEAL = 1357990;
  var COLOR_TEAL_BRIGHT = 3003583;
  var COLOR_AMBER = 16096779;
  var COLOR_AMBER_BRIGHT = 16498468;
  var COLOR_GREEN = 2278750;
  var COLOR_RED = 15680580;
  var COLOR_SKY = 3718648;
  var COLOR_SLATE_DARK = 988970;
  var COLOR_SLATE_MID = 1976635;
  var COLOR_NEWSPRINT = 16315886;
  var MAX_REPUTATION = 100;
  var MISTAKE_PENALTY = 20;
  var STAMP_SORTS_PER_CHARGE = 4;
  var DeskScene = class extends import_phaser2.default.Scene {
    hooks;
    // Game state
    screen = "title";
    score = 0;
    streak = 0;
    bestStreakRun = 0;
    reputation = MAX_REPUTATION;
    shift = 1;
    sortedCount = 0;
    correctCount = 0;
    gateTarget = "fact";
    stampCharge = 100;
    // 0..100, starts ready
    spawnTimer = 0;
    nextStripId = 1;
    spawnedCounter = 0;
    simTime = 0;
    recentIds = [];
    activeStrips = [];
    isTouchDevice = false;
    // Layout geometry (updated dynamically on resize)
    viewW = 1280;
    viewH = 720;
    isCompact = false;
    topBarH = 58;
    bottomBarH = 110;
    beltY = 340;
    beltH = 152;
    gateX = 900;
    chuteX = 1100;
    factChuteY = 230;
    opinionChuteY = 450;
    // World display objects
    bgImage;
    bgScrim;
    conveyorTile;
    beltFrameGfx;
    chuteGfx;
    diverterArm;
    leverHandle;
    factChuteZone;
    opinionChuteZone;
    factChuteBg;
    opinionChuteBg;
    factChuteArrow;
    opinionChuteArrow;
    stripsLayer;
    fxLayer;
    lensRing;
    screenFlash;
    flyingStamp;
    // Top HUD
    topHudBg;
    scoreText;
    streakText;
    shiftText;
    repLabelText;
    repBarGfx;
    pauseBtn;
    muteBtn;
    muteBtnLabel;
    // Bottom Desk Bar
    bottomHudBg;
    editorFrame;
    editorSprite;
    editorRevertEvent;
    feedbackTitle;
    feedbackBody;
    feedbackAccent;
    flipBtn;
    flipBtnBg;
    flipBtnSub;
    stampBtn;
    stampBtnBg;
    stampIcon;
    stampChargeText;
    stampChargeBar;
    stampPulseTween;
    // Gamepad polling state
    prevGamepadButtons = [];
    constructor() {
      super({ key: "DeskScene" });
    }
    configure(hooks) {
      this.hooks = hooks;
    }
    init() {
      this.screen = "title";
      this.score = 0;
      this.streak = 0;
      this.bestStreakRun = 0;
      this.reputation = MAX_REPUTATION;
      this.shift = 1;
      this.sortedCount = 0;
      this.correctCount = 0;
      this.gateTarget = "fact";
      this.stampCharge = 100;
      this.spawnTimer = 0.6;
      this.nextStripId = 1;
      this.spawnedCounter = 0;
      this.simTime = 0;
      this.recentIds = [];
      this.activeStrips = [];
      this.prevGamepadButtons = [];
      this.isTouchDevice = Boolean(window.matchMedia?.("(pointer: coarse)").matches);
    }
    create() {
      this.viewW = this.scale.width;
      this.viewH = this.scale.height;
      this.buildBackdropAndBelt();
      this.buildChutesAndGate();
      this.stripsLayer = this.add.layer().setDepth(20);
      this.fxLayer = this.add.layer().setDepth(40);
      this.buildHud();
      this.buildFxObjects();
      this.bindInputs();
      this.layoutScene(this.viewW, this.viewH);
      this.spawnDemoStrip();
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
        this.hooks?.sound.setConveyorHum(false);
      });
      this.hooks?.onReady();
    }
    buildBackdropAndBelt() {
      this.bgImage = this.add.image(0, 0, "newsroom_desk").setOrigin(0.5).setDepth(0);
      this.bgScrim = this.add.rectangle(0, 0, 100, 100, COLOR_SLATE_DARK, 0.42).setOrigin(0).setDepth(1);
      this.conveyorTile = this.add.tileSprite(0, 0, 800, 150, "conveyor_belt").setOrigin(0, 0.5).setDepth(5);
      this.beltFrameGfx = this.add.graphics().setDepth(6);
    }
    buildChutesAndGate() {
      this.chuteGfx = this.add.graphics().setDepth(7);
      this.factChuteBg = this.add.rectangle(0, 0, 190, 84, 731693, 0.94).setStrokeStyle(3, COLOR_TEAL);
      const factTitle = this.add.text(0, -16, "NEWS WIRE", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#2dd4bf"
      }).setOrigin(0.5);
      const factSub = this.add.text(0, 5, "VERIFIABLE FACT", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: "#ccfbf1"
      }).setOrigin(0.5);
      this.factChuteArrow = this.add.text(0, 25, "\u25B6\u25B6 ACTIVE ROUTE", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#2dd4bf"
      }).setOrigin(0.5);
      this.factChuteZone = this.add.container(0, 0, [this.factChuteBg, factTitle, factSub, this.factChuteArrow]).setDepth(12);
      this.factChuteBg.setInteractive({ useHandCursor: true }).on("pointerdown", () => {
        if (this.screen !== "playing") return;
        this.flipGate("fact");
      });
      this.opinionChuteBg = this.add.rectangle(0, 0, 190, 84, 2891019, 0.94).setStrokeStyle(3, COLOR_AMBER);
      const opTitle = this.add.text(0, -16, "OP-ED DESK", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#fbbf24"
      }).setOrigin(0.5);
      const opSub = this.add.text(0, 5, "OPINION / JUDGMENT", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: "#fef3c7"
      }).setOrigin(0.5);
      this.opinionChuteArrow = this.add.text(0, 25, "STANDBY", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#94a3b8"
      }).setOrigin(0.5);
      this.opinionChuteZone = this.add.container(0, 0, [this.opinionChuteBg, opTitle, opSub, this.opinionChuteArrow]).setDepth(12);
      this.opinionChuteBg.setInteractive({ useHandCursor: true }).on("pointerdown", () => {
        if (this.screen !== "playing") return;
        this.flipGate("opinion");
      });
      const armBar = this.add.rectangle(44, 0, 88, 14, 9741240).setStrokeStyle(2, 988970);
      const armStripe = this.add.rectangle(52, 0, 56, 4, COLOR_TEAL_BRIGHT);
      const armPivot = this.add.circle(0, 0, 16, 3359061).setStrokeStyle(3, 14870768);
      const armBolt = this.add.circle(0, 0, 6, 988970);
      this.diverterArm = this.add.container(0, 0, [armBar, armStripe, armPivot, armBolt]).setDepth(14);
      this.diverterArm.setData("stripe", armStripe);
      const leverHit = this.add.circle(0, 0, 34, 0, 1e-3).setInteractive({ useHandCursor: true });
      const leverHint = this.add.text(0, 32, "LEVER", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "10px",
        fontStyle: "bold",
        color: "#e2e8f0",
        backgroundColor: "#0f172a",
        padding: { x: 4, y: 2 }
      }).setOrigin(0.5);
      this.leverHandle = this.add.container(0, 0, [leverHit, leverHint]).setDepth(15);
      leverHit.on("pointerdown", () => {
        if (this.screen !== "playing") return;
        this.flipGate();
      });
    }
    buildHud() {
      this.topHudBg = this.add.rectangle(0, 0, 1280, 58, COLOR_SLATE_DARK, 0.92).setOrigin(0).setDepth(30);
      this.scoreText = this.add.text(0, 0, "SCORE 0", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#f8fafc"
      }).setOrigin(0, 0.5).setDepth(31);
      this.streakText = this.add.text(0, 0, "STREAK 0", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#fbbf24"
      }).setOrigin(0, 0.5).setDepth(31);
      this.shiftText = this.add.text(0, 0, "SHIFT 1", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#2dd4bf"
      }).setOrigin(0.5, 0.5).setDepth(31);
      this.repLabelText = this.add.text(0, 0, "REP 100%", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#e2e8f0"
      }).setOrigin(1, 0.5).setDepth(31);
      this.repBarGfx = this.add.graphics().setDepth(31);
      const pauseBg = this.add.rectangle(0, 0, 44, 38, COLOR_SLATE_MID).setStrokeStyle(2, 4674921).setInteractive({ useHandCursor: true });
      const pauseLabel = this.add.text(0, 0, "\u275A\u275A", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#f8fafc"
      }).setOrigin(0.5);
      this.pauseBtn = this.add.container(0, 0, [pauseBg, pauseLabel]).setDepth(32);
      pauseBg.on("pointerdown", () => {
        if (this.screen === "playing") this.pauseGame();
        else if (this.screen === "paused") this.resumeGame();
      });
      const muteBg = this.add.rectangle(0, 0, 44, 38, COLOR_SLATE_MID).setStrokeStyle(2, 4674921).setInteractive({ useHandCursor: true });
      this.muteBtnLabel = this.add.text(0, 0, "SFX", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#2dd4bf"
      }).setOrigin(0.5);
      this.muteBtn = this.add.container(0, 0, [muteBg, this.muteBtnLabel]).setDepth(32);
      muteBg.on("pointerdown", () => {
        const muted = this.hooks?.sound.toggleMute() ?? false;
        this.refreshMuteIcon(muted);
      });
      this.bottomHudBg = this.add.rectangle(0, 0, 1280, 110, COLOR_SLATE_DARK, 0.94).setOrigin(0).setDepth(30);
      const monitorBezel = this.add.rectangle(0, 0, 82, 82, 725796).setStrokeStyle(2, COLOR_TEAL);
      this.editorSprite = this.add.sprite(0, 2, "editor_portraits", 0).setDisplaySize(74, 74);
      this.editorFrame = this.add.container(0, 0, [monitorBezel, this.editorSprite]).setDepth(31);
      this.feedbackAccent = this.add.rectangle(0, 0, 5, 66, COLOR_TEAL).setOrigin(0, 0.5).setDepth(31);
      this.feedbackTitle = this.add.text(0, 0, "DESK READY \u2014 BIAS-DETECTOR ACTIVE", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#2dd4bf"
      }).setOrigin(0, 0).setDepth(31);
      this.feedbackBody = this.add.text(0, 0, "Scan words for facts (teal) or opinions (amber), then route to the matching chute.", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        color: "#e2e8f0",
        wordWrap: { width: 520 }
      }).setOrigin(0, 0).setDepth(31);
      this.flipBtnBg = this.add.rectangle(0, 0, 134, 72, 731693).setStrokeStyle(2, COLOR_TEAL).setInteractive({ useHandCursor: true });
      const flipLabel = this.add.text(0, -14, "FLIP GATE", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#f8fafc"
      }).setOrigin(0.5);
      this.flipBtnSub = this.add.text(0, 10, "\u25B2 NEWS WIRE", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#2dd4bf"
      }).setOrigin(0.5);
      this.flipBtn = this.add.container(0, 0, [this.flipBtnBg, flipLabel, this.flipBtnSub]).setDepth(32);
      this.flipBtnBg.on("pointerdown", () => {
        if (this.screen !== "playing") return;
        this.flipGate();
      });
      this.stampBtnBg = this.add.rectangle(0, 0, 168, 72, 862239).setStrokeStyle(2, COLOR_GREEN).setInteractive({ useHandCursor: true });
      this.stampIcon = this.add.image(-54, -2, "fact_stamp").setDisplaySize(50, 50);
      const stampTitle = this.add.text(-18, -22, "FACT STAMP", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#4ade80"
      }).setOrigin(0, 0.5);
      this.stampChargeText = this.add.text(-18, -2, this.isTouchDevice ? "READY!" : "READY [F]", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#f8fafc"
      }).setOrigin(0, 0.5);
      const chargeTrack = this.add.rectangle(26, 20, 88, 8, 1976635).setOrigin(0.5);
      this.stampChargeBar = this.add.rectangle(-18, 20, 88, 8, COLOR_GREEN).setOrigin(0, 0.5);
      this.stampBtn = this.add.container(0, 0, [
        this.stampBtnBg,
        this.stampIcon,
        stampTitle,
        this.stampChargeText,
        chargeTrack,
        this.stampChargeBar
      ]).setDepth(32);
      this.stampBtnBg.on("pointerdown", () => {
        if (this.screen !== "playing") return;
        this.useStamp();
      });
    }
    buildFxObjects() {
      this.lensRing = this.add.circle(-100, -100, 20, COLOR_TEAL_BRIGHT, 0.08).setStrokeStyle(2, COLOR_TEAL_BRIGHT, 0.65).setVisible(false);
      this.fxLayer.add(this.lensRing);
      this.screenFlash = this.add.rectangle(0, 0, 1280, 720, COLOR_GREEN, 0).setOrigin(0).setDepth(45);
      this.flyingStamp = this.add.image(-200, -200, "fact_stamp").setDisplaySize(110, 110).setVisible(false);
      this.fxLayer.add(this.flyingStamp);
    }
    bindInputs() {
      this.input.on("pointermove", (pointer) => {
        if (this.screen !== "playing" || this.isTouchDevice) {
          this.lensRing.setVisible(false);
          return;
        }
        const onBelt = pointer.y >= this.beltY - this.beltH * 0.6 && pointer.y <= this.beltY + this.beltH * 0.6 && pointer.x < this.gateX;
        this.lensRing.setVisible(onBelt);
        if (onBelt) {
          this.lensRing.setPosition(pointer.x, pointer.y);
        }
      });
      this.input.keyboard?.on("keydown", (ev) => {
        if (this.screen === "title") {
          if (ev.code === "Enter" || ev.code === "Space") {
            ev.preventDefault();
            this.startShift();
          }
          return;
        }
        if (ev.code === "KeyP" || ev.code === "Escape") {
          ev.preventDefault();
          if (this.screen === "playing") this.pauseGame();
          else if (this.screen === "paused") this.resumeGame();
          return;
        }
        if (ev.code === "KeyM") {
          const muted = this.hooks?.sound.toggleMute() ?? false;
          this.refreshMuteIcon(muted);
          return;
        }
        if (this.screen !== "playing") return;
        if (ev.code === "Space") {
          ev.preventDefault();
          this.flipGate();
        } else if (ev.code === "ArrowUp" || ev.code === "KeyW") {
          ev.preventDefault();
          this.flipGate("fact");
        } else if (ev.code === "ArrowDown" || ev.code === "KeyS") {
          ev.preventDefault();
          this.flipGate("opinion");
        } else if (ev.code === "KeyX") {
          ev.preventDefault();
          this.splitFrontMixed();
        } else if (ev.code === "KeyF") {
          ev.preventDefault();
          this.useStamp();
        }
      });
    }
    handleResize(gameSize) {
      this.layoutScene(gameSize.width, gameSize.height);
    }
    layoutScene(w, h) {
      this.viewW = Math.max(320, w);
      this.viewH = Math.max(300, h);
      this.isCompact = this.viewH < 460 || this.viewW < 860;
      this.topBarH = this.isCompact ? 46 : 58;
      this.bottomBarH = this.isCompact ? 84 : 108;
      const playTop = this.topBarH;
      const playH = this.viewH - this.topBarH - this.bottomBarH;
      this.beltY = playTop + playH * 0.5;
      this.beltH = Math.min(this.isCompact ? 114 : 158, Math.max(96, playH * 0.42));
      const chuteColW = this.isCompact ? Math.min(176, this.viewW * 0.25) : Math.min(218, this.viewW * 0.2);
      this.gateX = this.viewW - chuteColW - (this.isCompact ? 54 : 84);
      this.chuteX = this.viewW - chuteColW * 0.52 - 12;
      const chuteSpread = Math.min(playH * 0.3, this.isCompact ? 74 : 118);
      this.factChuteY = this.beltY - chuteSpread;
      this.opinionChuteY = this.beltY + chuteSpread;
      const bgScale = Math.max(this.viewW / 2048, this.viewH / 1024);
      this.bgImage.setPosition(this.viewW * 0.5, this.viewH * 0.5).setScale(bgScale);
      this.bgScrim.setSize(this.viewW, this.viewH);
      this.screenFlash.setSize(this.viewW, this.viewH);
      const beltTileScale = this.beltH / 1024;
      this.conveyorTile.setPosition(0, this.beltY).setSize(this.gateX + 10, this.beltH).setTileScale(beltTileScale, beltTileScale);
      this.beltFrameGfx.clear();
      this.beltFrameGfx.fillStyle(988970, 0.95);
      this.beltFrameGfx.fillRect(0, this.beltY - this.beltH * 0.5 - 8, this.gateX + 10, 8);
      this.beltFrameGfx.fillRect(0, this.beltY + this.beltH * 0.5, this.gateX + 10, 8);
      this.beltFrameGfx.lineStyle(2, 3359061, 1);
      this.beltFrameGfx.strokeRect(0, this.beltY - this.beltH * 0.5 - 8, this.gateX + 10, this.beltH + 16);
      this.drawChuteRails();
      const chuteW = this.isCompact ? Math.min(160, chuteColW - 10) : 196;
      const chuteH = this.isCompact ? 68 : 88;
      this.factChuteBg.setSize(chuteW, chuteH);
      this.opinionChuteBg.setSize(chuteW, chuteH);
      this.factChuteZone.setPosition(this.chuteX, this.factChuteY);
      this.opinionChuteZone.setPosition(this.chuteX, this.opinionChuteY);
      this.diverterArm.setPosition(this.gateX, this.beltY);
      this.leverHandle.setPosition(this.gateX, this.beltY);
      this.updateGateVisuals(true);
      const safeLeft = this.isCompact ? 62 : 20;
      this.topHudBg.setSize(this.viewW, this.topBarH);
      const topMidY = this.topBarH * 0.5;
      this.scoreText.setFontSize(this.isCompact ? "14px" : "16px").setPosition(safeLeft, topMidY);
      this.streakText.setFontSize(this.isCompact ? "13px" : "14px").setPosition(safeLeft + (this.isCompact ? 116 : 155), topMidY);
      this.shiftText.setFontSize(this.isCompact ? "13px" : "15px").setPosition(this.viewW * 0.5, topMidY);
      const rightEdge = this.viewW - 14;
      this.muteBtn.setPosition(rightEdge - 22, topMidY);
      this.pauseBtn.setPosition(rightEdge - 74, topMidY);
      const repBarRight = rightEdge - 108;
      const repBarW = this.isCompact ? 90 : 140;
      this.repLabelText.setFontSize(this.isCompact ? "12px" : "13px").setPosition(repBarRight - repBarW - 10, topMidY);
      this.drawReputationBar(repBarRight - repBarW, topMidY - 8, repBarW, 16);
      const bottomY = this.viewH - this.bottomBarH;
      this.bottomHudBg.setPosition(0, bottomY).setSize(this.viewW, this.bottomBarH);
      const botMidY = bottomY + this.bottomBarH * 0.5;
      const editorScale = this.isCompact ? 0.78 : 1;
      const editorX = 16 + 42 * editorScale;
      this.editorFrame.setPosition(editorX, botMidY).setScale(editorScale);
      const stampW = this.isCompact ? 148 : 168;
      const flipW = this.isCompact ? 118 : 134;
      const stampX = this.viewW - 16 - stampW * 0.5;
      const flipX = stampX - stampW * 0.5 - 10 - flipW * 0.5;
      const btnScale = this.isCompact ? 0.86 : 1;
      this.stampBtn.setPosition(stampX, botMidY).setScale(btnScale);
      this.flipBtn.setPosition(flipX, botMidY).setScale(btnScale);
      const fbLeft = editorX + 48 * editorScale + 12;
      const fbRight = flipX - flipW * btnScale * 0.5 - 14;
      const fbWidth = Math.max(140, fbRight - fbLeft);
      this.feedbackAccent.setPosition(fbLeft, botMidY).setSize(4, this.bottomBarH - 28);
      this.feedbackTitle.setFontSize(this.isCompact ? "11px" : "13px").setPosition(fbLeft + 12, bottomY + (this.isCompact ? 12 : 18));
      this.feedbackBody.setFontSize(this.isCompact ? "11px" : "13px").setWordWrapWidth(fbWidth - 16).setPosition(fbLeft + 12, bottomY + (this.isCompact ? 30 : 40));
      for (const strip of this.activeStrips) {
        if (strip.state === "belt") {
          strip.y = this.beltY;
          strip.container.y = this.beltY;
        }
      }
    }
    drawChuteRails() {
      this.chuteGfx.clear();
      const isFact = this.gateTarget === "fact";
      this.chuteGfx.lineStyle(18, 988970, 0.9);
      this.chuteGfx.beginPath();
      this.chuteGfx.moveTo(this.gateX, this.beltY);
      this.chuteGfx.lineTo(this.chuteX - 72, this.factChuteY);
      this.chuteGfx.strokePath();
      this.chuteGfx.lineStyle(5, isFact ? COLOR_TEAL_BRIGHT : 1980986, isFact ? 1 : 0.65);
      this.chuteGfx.beginPath();
      this.chuteGfx.moveTo(this.gateX, this.beltY);
      this.chuteGfx.lineTo(this.chuteX - 72, this.factChuteY);
      this.chuteGfx.strokePath();
      this.chuteGfx.lineStyle(18, 988970, 0.9);
      this.chuteGfx.beginPath();
      this.chuteGfx.moveTo(this.gateX, this.beltY);
      this.chuteGfx.lineTo(this.chuteX - 72, this.opinionChuteY);
      this.chuteGfx.strokePath();
      this.chuteGfx.lineStyle(5, !isFact ? COLOR_AMBER_BRIGHT : 3877906, !isFact ? 1 : 0.65);
      this.chuteGfx.beginPath();
      this.chuteGfx.moveTo(this.gateX, this.beltY);
      this.chuteGfx.lineTo(this.chuteX - 72, this.opinionChuteY);
      this.chuteGfx.strokePath();
    }
    drawReputationBar(x, y, w, h) {
      this.repBarGfx.clear();
      const segments = 5;
      const gap = 4;
      const segW = (w - gap * (segments - 1)) / segments;
      const filled = Math.ceil(this.reputation / MAX_REPUTATION * segments);
      for (let i = 0; i < segments; i++) {
        const sx = x + i * (segW + gap);
        const isFilled = i < filled;
        let fillColor = COLOR_TEAL;
        if (this.reputation <= 20) fillColor = COLOR_RED;
        else if (this.reputation <= 40) fillColor = COLOR_AMBER;
        this.repBarGfx.fillStyle(isFilled ? fillColor : 1976635, 1);
        this.repBarGfx.fillRoundedRect(sx, y, segW, h, 3);
        this.repBarGfx.lineStyle(1, isFilled ? 16777215 : 4674921, isFilled ? 0.35 : 0.8);
        this.repBarGfx.strokeRoundedRect(sx, y, segW, h, 3);
      }
    }
    refreshHud() {
      this.scoreText.setText(`SCORE ${this.score}`);
      const mult = this.getStreakMultiplier();
      this.streakText.setText(mult > 1 ? `STREAK ${this.streak} (\xD7${mult})` : `STREAK ${this.streak}`);
      this.shiftText.setText(getShiftConfig(this.shift).title);
      this.repLabelText.setText(`REP ${this.reputation}%`);
      const rightEdge = this.viewW - 14;
      const repBarRight = rightEdge - 108;
      const repBarW = this.isCompact ? 90 : 140;
      this.drawReputationBar(repBarRight - repBarW, this.topBarH * 0.5 - 8, repBarW, 16);
      const ready = this.stampCharge >= 100;
      const pct = Math.min(100, Math.max(0, this.stampCharge));
      this.stampChargeBar.setSize(88 * (pct / 100), 8);
      this.stampChargeBar.setFillStyle(ready ? COLOR_GREEN : COLOR_TEAL);
      this.stampBtnBg.setStrokeStyle(ready ? 3 : 2, ready ? COLOR_GREEN : 3359061);
      this.stampBtnBg.setFillStyle(ready ? 864034 : 1450291);
      this.stampChargeText.setText(
        ready ? this.isTouchDevice ? "TAP TO STAMP!" : "READY [F]" : `${Math.floor(pct)}% CHARGED`
      );
      if (ready && !this.stampPulseTween) {
        this.stampPulseTween = this.tweens.add({
          targets: this.stampIcon,
          scaleX: 0.22,
          scaleY: 0.22,
          duration: 420,
          yoyo: true,
          repeat: -1,
          ease: "Sine.easeInOut"
        });
      } else if (!ready && this.stampPulseTween) {
        this.stampPulseTween.stop();
        this.stampPulseTween = void 0;
        this.stampIcon.setDisplaySize(50, 50);
      }
    }
    refreshMuteIcon(muted) {
      this.muteBtnLabel.setText(muted ? "MUTE" : "SFX");
      this.muteBtnLabel.setColor(muted ? "#f87171" : "#2dd4bf");
    }
    setFeedback(title, body, accentColor) {
      this.feedbackTitle.setText(title);
      this.feedbackTitle.setColor(
        accentColor === COLOR_RED ? "#f87171" : accentColor === COLOR_AMBER ? "#fbbf24" : accentColor === COLOR_GREEN ? "#4ade80" : "#2dd4bf"
      );
      this.feedbackBody.setText(body);
      this.feedbackAccent.setFillStyle(accentColor);
    }
    setEditorExpression(frame, holdMs = 1100) {
      this.editorSprite.setFrame(frame);
      if (this.editorRevertEvent) {
        this.editorRevertEvent.remove(false);
      }
      if (frame !== 0) {
        this.editorRevertEvent = this.time.delayedCall(holdMs, () => {
          if (this.editorSprite && this.editorSprite.active) {
            this.editorSprite.setFrame(0);
          }
        });
      }
    }
    getStreakMultiplier() {
      if (this.streak >= 10) return 3;
      if (this.streak >= 5) return 2;
      return 1;
    }
    // --- Public Control Methods ---
    startShift() {
      this.hooks?.sound.unlockAndStart();
      this.clearAllStrips();
      this.screen = "playing";
      this.score = 0;
      this.streak = 0;
      this.bestStreakRun = 0;
      this.reputation = MAX_REPUTATION;
      this.shift = 1;
      this.sortedCount = 0;
      this.correctCount = 0;
      this.gateTarget = "fact";
      this.stampCharge = 100;
      this.spawnTimer = 0.35;
      this.spawnedCounter = 0;
      this.recentIds = [];
      this.updateGateVisuals(true);
      this.setEditorExpression(0);
      this.setFeedback(
        "SHIFT 1 STARTED \u2014 MORNING WIRE",
        "Route verifiable facts to NEWS WIRE (teal) and subjective judgments to OP-ED DESK (amber).",
        COLOR_TEAL
      );
      this.refreshHud();
      this.hooks?.sound.setConveyorHum(true);
      this.hooks?.onScreenChange("playing");
      this.spawnNextSentence();
    }
    pauseGame() {
      if (this.screen !== "playing") return;
      this.screen = "paused";
      this.hooks?.sound.setConveyorHum(false);
      this.hooks?.onScreenChange("paused");
    }
    resumeGame() {
      if (this.screen !== "paused") return;
      this.screen = "playing";
      this.hooks?.sound.setConveyorHum(true);
      this.hooks?.onScreenChange("playing");
    }
    flipGate(target) {
      const next = target ?? (this.gateTarget === "fact" ? "opinion" : "fact");
      if (next === this.gateTarget && target !== void 0) return;
      this.gateTarget = next;
      this.hooks?.sound.playSfx("lever_flip", { volume: 0.75, jitter: 0.06 });
      navigator.vibrate?.(10);
      this.updateGateVisuals(false);
    }
    updateGateVisuals(instant) {
      const isFact = this.gateTarget === "fact";
      const targetAngle = isFact ? -34 : 34;
      if (instant) {
        this.diverterArm.setAngle(targetAngle);
      } else {
        this.tweens.add({
          targets: this.diverterArm,
          angle: targetAngle,
          duration: 120,
          ease: "Back.easeOut"
        });
      }
      const stripe = this.diverterArm.getData("stripe");
      if (stripe) {
        stripe.setFillStyle(isFact ? COLOR_TEAL_BRIGHT : COLOR_AMBER_BRIGHT);
      }
      this.factChuteBg.setStrokeStyle(isFact ? 4 : 2, isFact ? COLOR_TEAL_BRIGHT : 1980986);
      this.factChuteBg.setFillStyle(isFact ? 998206 : 728868, 0.95);
      this.factChuteArrow.setText(isFact ? "\u25B6\u25B6 ACTIVE ROUTE" : "TAP TO ROUTE");
      this.factChuteArrow.setColor(isFact ? "#2dd4bf" : "#64748b");
      this.opinionChuteBg.setStrokeStyle(!isFact ? 4 : 2, !isFact ? COLOR_AMBER_BRIGHT : 4337685);
      this.opinionChuteBg.setFillStyle(!isFact ? 3876364 : 2037774, 0.95);
      this.opinionChuteArrow.setText(!isFact ? "\u25B6\u25B6 ACTIVE ROUTE" : "TAP TO ROUTE");
      this.opinionChuteArrow.setColor(!isFact ? "#fbbf24" : "#64748b");
      this.flipBtnBg.setStrokeStyle(2, isFact ? COLOR_TEAL_BRIGHT : COLOR_AMBER_BRIGHT);
      this.flipBtnBg.setFillStyle(isFact ? 731693 : 2891019);
      this.flipBtnSub.setText(isFact ? "\u25B2 NEWS WIRE" : "\u25BC OP-ED DESK");
      this.flipBtnSub.setColor(isFact ? "#2dd4bf" : "#fbbf24");
      this.drawChuteRails();
    }
    splitFrontMixed() {
      if (this.screen !== "playing") return false;
      const mixedStrips = this.activeStrips.filter((s) => s.state === "belt" && s.kind === "mixed" && s.mixedSpec).sort((a, b) => b.x - a.x);
      if (mixedStrips.length === 0) return false;
      this.splitStrip(mixedStrips[0]);
      return true;
    }
    useStamp() {
      if (this.screen !== "playing") return false;
      if (this.stampCharge < 100) return false;
      const beltStrips = this.activeStrips.filter((s) => s.state === "belt");
      if (beltStrips.length === 0) return false;
      const priorityStrips = beltStrips.filter((s) => s.priority).sort((a, b) => b.x - a.x);
      const target = priorityStrips[0] ?? beltStrips.sort((a, b) => b.x - a.x)[0];
      if (!target) return false;
      this.stampCharge = 0;
      target.state = "stamped";
      const bonus = target.priority ? 150 : 100;
      const pts = bonus * this.getStreakMultiplier();
      this.score += pts;
      this.sortedCount += 1;
      this.correctCount += 1;
      this.streak += 1;
      this.bestStreakRun = Math.max(this.bestStreakRun, this.streak);
      this.hooks?.sound.playSfx("stamp_thud", { volume: 0.9 });
      navigator.vibrate?.([15, 25, 20]);
      this.triggerFlash(COLOR_GREEN, 0.24);
      this.cameras.main.shake(150, 5e-3);
      this.setEditorExpression(3, 1300);
      this.setFeedback(
        target.priority ? "PRIORITY VERIFIED! (+150 BASE)" : "FACT-CHECK STAMPED!",
        `Instant verification cleared "${target.kind.toUpperCase()}" strip cleanly.`,
        COLOR_GREEN
      );
      this.flyingStamp.setPosition(target.x, target.y - 80).setScale(0.55).setAlpha(1).setVisible(true);
      this.tweens.add({
        targets: this.flyingStamp,
        y: target.y - 6,
        scaleX: 0.42,
        scaleY: 0.42,
        duration: 110,
        ease: "Cubic.easeIn",
        onComplete: () => {
          this.spawnFloatingText(target.x, target.y - 26, `VERIFIED! +${pts}`, "#4ade80", "18px");
          this.spawnConfetti(target.x, target.y, COLOR_GREEN, 14);
          this.tweens.add({
            targets: this.flyingStamp,
            y: target.y - 54,
            alpha: 0,
            duration: 240,
            delay: 140,
            onComplete: () => this.flyingStamp.setVisible(false)
          });
        }
      });
      this.tweens.add({
        targets: target.container,
        scaleX: 1.08,
        scaleY: 0.88,
        alpha: 0,
        duration: 320,
        delay: 110,
        onComplete: () => this.destroyStrip(target)
      });
      this.checkShiftAdvance();
      this.updateRecords();
      this.refreshHud();
      return true;
    }
    // --- Sentence Spawning & Strip Construction ---
    spawnDemoStrip() {
      const demo = SIMPLE_SENTENCES[0];
      const strip = this.createSimpleStrip(demo, false, this.gateX * 0.48);
      this.activeStrips.push(strip);
    }
    spawnNextSentence(startXOverride) {
      const cfg = getShiftConfig(this.shift);
      this.spawnedCounter += 1;
      if (startXOverride === void 0) {
        const leftmost = this.activeStrips.filter((s) => s.state === "belt").reduce((minX, s) => Math.min(minX, s.x - s.width * 0.5), Infinity);
        if (leftmost < 40) {
          this.spawnTimer = 0.85;
          return;
        }
      }
      const useMixed = startXOverride === void 0 && Math.random() < cfg.mixedChance;
      const isPriority = this.spawnedCounter % 5 === 0 || Math.random() < cfg.priorityChance;
      if (useMixed) {
        const pool = MIXED_SENTENCES.filter((m) => m.minShift <= this.shift);
        const spec = this.pickNonRecent(pool.length > 0 ? pool : MIXED_SENTENCES);
        const strip = this.createMixedStrip(spec, isPriority);
        this.activeStrips.push(strip);
      } else {
        const pool = SIMPLE_SENTENCES.filter((s) => s.minShift <= this.shift);
        const spec = this.pickNonRecent(pool.length > 0 ? pool : SIMPLE_SENTENCES);
        const strip = this.createSimpleStrip(spec, isPriority, startXOverride);
        this.activeStrips.push(strip);
      }
    }
    pickNonRecent(pool) {
      const filtered = pool.filter((item) => !this.recentIds.includes(item.id));
      const list = filtered.length > 0 ? filtered : pool;
      const chosen = list[Math.floor(Math.random() * list.length)];
      this.recentIds.push(chosen.id);
      if (this.recentIds.length > 8) this.recentIds.shift();
      return chosen;
    }
    createSimpleStrip(spec, priority, startXOverride) {
      const stripH = this.isCompact ? 76 : 94;
      const fontSize = this.isCompact ? 13 : 16;
      const maxLineW = this.isCompact ? 235 : 310;
      const triggerMap = /* @__PURE__ */ new Map();
      for (const t of spec.triggers) {
        triggerMap.set(normalizeWord(t.match), t.kind);
      }
      const words = spec.text.split(/\s+/);
      const { chips, contentW, contentH } = this.layoutWordChips(words, triggerMap, fontSize, maxLineW);
      const stripW = Math.max(this.isCompact ? 210 : 260, contentW + 34);
      const finalH = Math.max(stripH, contentH + 30);
      const startX = startXOverride ?? -stripW * 0.5 - 12;
      const container = this.add.container(startX, this.beltY);
      this.stripsLayer.add(container);
      let glowRect;
      if (priority) {
        glowRect = this.add.rectangle(0, 0, stripW + 14, finalH + 14, COLOR_GREEN, 0.28).setStrokeStyle(3, COLOR_GREEN, 0.95);
        container.add(glowRect);
      }
      const shadow = this.add.rectangle(4, 6, stripW, finalH, 0, 0.42);
      const paper = this.add.rectangle(0, 0, stripW, finalH, COLOR_NEWSPRINT).setStrokeStyle(2, priority ? COLOR_GREEN : 3359061);
      const topTape = this.add.rectangle(0, -finalH * 0.5 + 5, stripW - 8, 5, priority ? COLOR_GREEN : 9741240, 0.55);
      container.add([shadow, paper, topTape]);
      if (priority) {
        const badge = this.add.text(stripW * 0.5 - 8, -finalH * 0.5 - 8, "\u2605 PRIORITY", {
          fontFamily: "SpaceMono, monospace",
          fontSize: "10px",
          fontStyle: "bold",
          color: "#042f2e",
          backgroundColor: "#4ade80",
          padding: { x: 5, y: 2 }
        }).setOrigin(1, 0.5);
        container.add(badge);
      }
      for (const chip of chips) {
        container.add([chip.bg, chip.text]);
      }
      const strip = {
        id: this.nextStripId++,
        kind: spec.kind,
        priority,
        x: startX,
        y: this.beltY,
        width: stripW,
        height: finalH,
        state: "belt",
        routeProgress: 0,
        routeStartX: startX,
        routeStartY: this.beltY,
        explanation: spec.explanation,
        container,
        glowRect,
        chips
      };
      this.wireWordChips(strip);
      return strip;
    }
    createMixedStrip(spec, priority) {
      const stripH = this.isCompact ? 84 : 102;
      const fontSize = this.isCompact ? 12 : 14;
      const halfMaxW = this.isCompact ? 150 : 190;
      const leftMap = /* @__PURE__ */ new Map();
      for (const t of spec.leftTriggers) leftMap.set(normalizeWord(t.match), t.kind);
      const rightMap = /* @__PURE__ */ new Map();
      for (const t of spec.rightTriggers) rightMap.set(normalizeWord(t.match), t.kind);
      const leftLayout = this.layoutWordChips(spec.leftText.split(/\s+/), leftMap, fontSize, halfMaxW);
      const rightLayout = this.layoutWordChips(spec.rightText.split(/\s+/), rightMap, fontSize, halfMaxW);
      const splitGap = this.isCompact ? 46 : 56;
      const halfW = Math.max(leftLayout.contentW, rightLayout.contentW) + 24;
      const stripW = halfW * 2 + splitGap;
      const finalH = Math.max(stripH, Math.max(leftLayout.contentH, rightLayout.contentH) + 32);
      const startX = -stripW * 0.5 - 12;
      const container = this.add.container(startX, this.beltY);
      this.stripsLayer.add(container);
      let glowRect;
      if (priority) {
        glowRect = this.add.rectangle(0, 0, stripW + 14, finalH + 14, COLOR_GREEN, 0.28).setStrokeStyle(3, COLOR_GREEN, 0.95);
        container.add(glowRect);
      }
      const shadow = this.add.rectangle(4, 6, stripW, finalH, 0, 0.45);
      const paper = this.add.rectangle(0, 0, stripW, finalH, COLOR_NEWSPRINT).setStrokeStyle(3, COLOR_SKY);
      const topBanner = this.add.text(0, -finalH * 0.5 - 9, "MIXED HEADLINE \u2014 SPLIT CLAUSES!", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "10px",
        fontStyle: "bold",
        color: "#0f172a",
        backgroundColor: "#38bdf8",
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5);
      container.add([shadow, paper, topBanner]);
      const leftOffsetX = -(splitGap * 0.5 + halfW * 0.5);
      const rightOffsetX = splitGap * 0.5 + halfW * 0.5;
      for (const chip of leftLayout.chips) {
        chip.bg.x += leftOffsetX;
        chip.text.x += leftOffsetX;
        container.add([chip.bg, chip.text]);
      }
      for (const chip of rightLayout.chips) {
        chip.bg.x += rightOffsetX;
        chip.text.x += rightOffsetX;
        container.add([chip.bg, chip.text]);
      }
      const perf = this.add.graphics();
      perf.lineStyle(2, 165063, 0.9);
      for (let py = -finalH * 0.44; py < finalH * 0.44; py += 10) {
        perf.lineBetween(0, py, 0, Math.min(py + 5, finalH * 0.44));
      }
      container.add(perf);
      const splitBtnBg = this.add.rectangle(0, 0, 44, 44, 165063).setStrokeStyle(2, 14742270).setInteractive({ useHandCursor: true });
      const splitIcon = this.add.text(0, -6, "\u2702", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(0.5);
      const splitHint = this.add.text(0, 12, this.isTouchDevice ? "SPLIT" : "[X]", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "10px",
        fontStyle: "bold",
        color: "#e0f2fe"
      }).setOrigin(0.5);
      container.add([splitBtnBg, splitIcon, splitHint]);
      const strip = {
        id: this.nextStripId++,
        kind: "mixed",
        priority,
        x: startX,
        y: this.beltY,
        width: stripW,
        height: finalH,
        state: "belt",
        routeProgress: 0,
        routeStartX: startX,
        routeStartY: this.beltY,
        explanation: "Mixed sentence! Split the Fact & Opinion clauses before the gate.",
        mixedSpec: spec,
        container,
        glowRect,
        chips: [...leftLayout.chips, ...rightLayout.chips]
      };
      splitBtnBg.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation?.();
        if (this.screen !== "playing" || strip.state !== "belt") return;
        this.splitStrip(strip);
      });
      this.wireWordChips(strip);
      return strip;
    }
    layoutWordChips(words, triggerMap, fontSize, maxLineW) {
      const gapX = 6;
      const lineH = fontSize + 12;
      const lines = [[]];
      const lineWidths = [0];
      for (const word of words) {
        const txt = this.add.text(0, 0, word, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: `${fontSize}px`,
          fontStyle: "bold",
          color: "#0f172a"
        }).setOrigin(0.5);
        const w = Math.ceil(txt.width) + 8;
        const h = Math.ceil(txt.height) + 4;
        const norm = normalizeWord(word);
        const triggerKind = triggerMap.get(norm) ?? null;
        const curIdx = lines.length - 1;
        const nextW = lineWidths[curIdx] === 0 ? w : lineWidths[curIdx] + gapX + w;
        if (lineWidths[curIdx] > 0 && nextW > maxLineW) {
          lines.push([{ word, w, h, triggerKind, text: txt }]);
          lineWidths.push(w);
        } else {
          lines[curIdx].push({ word, w, h, triggerKind, text: txt });
          lineWidths[curIdx] = nextW;
        }
      }
      const totalH = lines.length * lineH;
      const maxW = Math.max(...lineWidths, 80);
      const chips = [];
      for (let li = 0; li < lines.length; li++) {
        const line = lines[li];
        const lw = lineWidths[li];
        let curX = -lw * 0.5;
        const cy = -totalH * 0.5 + li * lineH + lineH * 0.5;
        for (const item of line) {
          const cx = curX + item.w * 0.5;
          item.text.setPosition(cx, cy);
          const bg = this.add.rectangle(cx, cy, item.w, Math.max(item.h, 24), 14870768, 0.01).setInteractive({ useHandCursor: true });
          chips.push({
            bg,
            text: item.text,
            triggerKind: item.triggerKind,
            scanned: false
          });
          curX += item.w + gapX;
        }
      }
      return { chips, contentW: maxW, contentH: totalH };
    }
    wireWordChips(strip) {
      for (const chip of strip.chips) {
        chip.bg.on("pointerover", () => {
          if (this.screen !== "playing" || strip.state !== "belt" || chip.scanned) return;
          chip.bg.setFillStyle(13358561, 0.45);
        });
        chip.bg.on("pointerout", () => {
          if (chip.scanned) return;
          chip.bg.setFillStyle(14870768, 0.01);
        });
        chip.bg.on("pointerdown", (pointer) => {
          pointer.event?.stopPropagation?.();
          if (this.screen !== "playing" || strip.state !== "belt") return;
          this.scanWordChip(strip, chip);
        });
      }
    }
    scanWordChip(strip, chip) {
      if (chip.scanned) return;
      chip.scanned = true;
      const worldX = strip.x + chip.bg.x;
      const worldY = strip.y + chip.bg.y;
      if (chip.triggerKind === "fact") {
        chip.bg.setFillStyle(COLOR_TEAL, 0.95);
        chip.text.setColor("#ffffff");
        this.score += 15;
        this.hooks?.sound.playSfx("word_blip", { volume: 0.7, rate: 1.1 });
        this.spawnFloatingText(worldX, worldY - 22, "+15 FACT DATA", "#2dd4bf", "13px");
        this.refreshHud();
      } else if (chip.triggerKind === "opinion") {
        chip.bg.setFillStyle(COLOR_AMBER, 0.95);
        chip.text.setColor("#0f172a");
        this.score += 15;
        this.hooks?.sound.playSfx("word_blip", { volume: 0.7, rate: 0.92 });
        this.spawnFloatingText(worldX, worldY - 22, "+15 OPINION CLUE", "#fbbf24", "13px");
        this.refreshHud();
      } else {
        chip.bg.setFillStyle(9741240, 0.35);
        this.hooks?.sound.playSfx("word_blip", { volume: 0.35, rate: 0.75 });
      }
    }
    splitStrip(strip) {
      const spec = strip.mixedSpec;
      if (!spec) return;
      const origX = strip.x;
      const wasPriority = strip.priority;
      this.hooks?.sound.playSfx("clause_snip", { volume: 0.85 });
      navigator.vibrate?.(15);
      this.spawnConfetti(origX, this.beltY, COLOR_SKY, 12);
      this.spawnFloatingText(origX, this.beltY - 38, "\u2702 SPLIT! +25", "#7dd3fc", "15px");
      this.score += 25;
      this.destroyStrip(strip);
      const rightSpec = {
        id: `${spec.id}_r`,
        kind: spec.rightKind,
        text: spec.rightText,
        triggers: spec.rightTriggers,
        explanation: spec.rightExplanation,
        minShift: spec.minShift
      };
      const leftSpec = {
        id: `${spec.id}_l`,
        kind: spec.leftKind,
        text: spec.leftText,
        triggers: spec.leftTriggers,
        explanation: spec.leftExplanation,
        minShift: spec.minShift
      };
      const leadX = Math.min(this.gateX - 110, origX + 74);
      const leadStrip = this.createSimpleStrip(rightSpec, wasPriority, leadX);
      const trailX = leadX - leadStrip.width * 0.5 - 155;
      const trailStrip = this.createSimpleStrip(leftSpec, false, trailX);
      const beltBehind = this.activeStrips.filter((s) => s.state === "belt" && s.x < origX).sort((a, b) => b.x - a.x);
      let cursorLeft = trailStrip.x - trailStrip.width * 0.5;
      for (const behind of beltBehind) {
        const desiredRight = cursorLeft - 36;
        if (behind.x + behind.width * 0.5 > desiredRight) {
          behind.x = desiredRight - behind.width * 0.5;
          behind.container.x = behind.x;
        }
        cursorLeft = behind.x - behind.width * 0.5;
      }
      this.activeStrips.push(leadStrip, trailStrip);
      leadStrip.container.setScale(0.92);
      trailStrip.container.setScale(0.92);
      this.tweens.add({ targets: [leadStrip.container, trailStrip.container], scaleX: 1, scaleY: 1, duration: 160, ease: "Back.easeOut" });
      this.refreshHud();
    }
    // --- Core Simulation Step ---
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.pollGamepad();
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      if (this.screen === "title") {
        this.conveyorTile.tilePositionX -= 42 * dt;
        return;
      }
      if (this.screen !== "playing") return;
      this.simTime += dt;
      const cfg = getShiftConfig(this.shift);
      const speedScale = this.viewW / 1280;
      const beltSpeedPx = cfg.beltSpeed * Math.max(0.72, speedScale);
      this.conveyorTile.tilePositionX -= beltSpeedPx * dt;
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnNextSentence();
        this.spawnTimer = cfg.spawnInterval;
      }
      const gateTriggerX = this.gateX - 16;
      for (let i = this.activeStrips.length - 1; i >= 0; i--) {
        const strip = this.activeStrips[i];
        if (strip.glowRect) {
          strip.glowRect.setAlpha(0.2 + 0.16 * Math.sin(this.simTime * 7));
        }
        if (strip.state === "belt") {
          strip.x += beltSpeedPx * dt;
          strip.container.x = strip.x;
          if (strip.x + strip.width * 0.42 >= gateTriggerX) {
            this.evaluateStripAtGate(strip);
          }
        } else if (strip.state === "routing") {
          strip.routeProgress += dt * 2.8;
          const t = Math.min(1, strip.routeProgress);
          const targetY = strip.routeTarget === "fact" ? this.factChuteY : this.opinionChuteY;
          const targetX = this.chuteX + 24;
          strip.x = import_phaser2.default.Math.Linear(strip.routeStartX, targetX, t);
          strip.y = import_phaser2.default.Math.Linear(strip.routeStartY, targetY, t);
          strip.container.setPosition(strip.x, strip.y);
          strip.container.setScale(1 - t * 0.45);
          strip.container.setAlpha(1 - t * 0.85);
          if (t >= 1) {
            this.destroyStrip(strip);
          }
        }
      }
    }
    evaluateStripAtGate(strip) {
      strip.state = "routing";
      strip.routeTarget = this.gateTarget;
      strip.routeStartX = strip.x;
      strip.routeStartY = strip.y;
      strip.routeProgress = 0;
      this.sortedCount += 1;
      if (strip.kind === "mixed") {
        this.handleMistake(strip, "UNSPLIT MIXED HEADLINE!", strip.explanation);
        return;
      }
      if (strip.kind === this.gateTarget) {
        this.handleCorrectSort(strip);
      } else {
        const expected = strip.kind === "fact" ? "NEWS WIRE (FACT)" : "OP-ED DESK (OPINION)";
        this.handleMistake(strip, `MISROUTED \u2192 NEEDED ${expected}`, strip.explanation);
      }
    }
    handleCorrectSort(strip) {
      this.correctCount += 1;
      this.streak += 1;
      this.bestStreakRun = Math.max(this.bestStreakRun, this.streak);
      const pts = 100 * this.getStreakMultiplier();
      this.score += pts;
      this.stampCharge = Math.min(100, this.stampCharge + 100 / STAMP_SORTS_PER_CHARGE);
      this.hooks?.sound.playSfx("sort_correct", { volume: 0.8, jitter: 0.04 });
      navigator.vibrate?.(12);
      this.triggerFlash(COLOR_GREEN, 0.2);
      const destY = this.gateTarget === "fact" ? this.factChuteY : this.opinionChuteY;
      this.spawnFloatingText(this.chuteX, destY - 46, `+${pts} VERIFIED!`, "#4ade80", "17px");
      this.spawnConfetti(this.chuteX - 30, destY, strip.kind === "fact" ? COLOR_TEAL_BRIGHT : COLOR_AMBER_BRIGHT, 10);
      this.setEditorExpression(1, 1e3);
      this.setFeedback(
        strip.kind === "fact" ? "CLEAN FACT \u2192 NEWS WIRE" : "OPINION FLAGGED \u2192 OP-ED DESK",
        strip.explanation,
        COLOR_GREEN
      );
      this.checkShiftAdvance();
      this.updateRecords();
      this.refreshHud();
    }
    handleMistake(strip, title, reason) {
      this.streak = 0;
      this.reputation = Math.max(0, this.reputation - MISTAKE_PENALTY);
      this.hooks?.sound.playSfx("sort_wrong", { volume: 0.85 });
      navigator.vibrate?.([35, 30, 35]);
      this.triggerFlash(COLOR_RED, 0.28);
      this.cameras.main.shake(180, 8e-3);
      const destY = this.gateTarget === "fact" ? this.factChuteY : this.opinionChuteY;
      this.spawnFloatingText(this.chuteX, destY - 46, `-${MISTAKE_PENALTY}% REP`, "#f87171", "17px");
      this.setEditorExpression(2, 1400);
      this.setFeedback(title, reason, COLOR_RED);
      this.refreshHud();
      if (this.reputation <= 0) {
        this.triggerGameOver();
      }
    }
    checkShiftAdvance() {
      const cfg = getShiftConfig(this.shift);
      if (this.correctCount >= cfg.targetSorts && this.shift < 5) {
        this.shift += 1;
        const nextCfg = getShiftConfig(this.shift);
        this.reputation = Math.min(MAX_REPUTATION, this.reputation + 10);
        this.hooks?.sound.playSfx("shift_up", { volume: 0.85 });
        this.spawnFloatingText(this.viewW * 0.45, this.beltY - 76, `${nextCfg.title}!`, "#2dd4bf", "22px");
        this.setFeedback(`${nextCfg.title} (+10% REP)`, nextCfg.subtitle, COLOR_TEAL);
      }
    }
    triggerGameOver() {
      this.screen = "gameover";
      this.hooks?.sound.setConveyorHum(false);
      this.updateRecords();
      const accuracy = this.sortedCount > 0 ? Math.round(this.correctCount / this.sortedCount * 100) : 0;
      const summary = {
        score: this.score,
        highScore: Math.max(this.hooks?.getHighScore() ?? 0, this.score),
        accuracy,
        bestStreak: this.bestStreakRun,
        shift: this.shift,
        sortedCount: this.sortedCount,
        correctCount: this.correctCount
      };
      this.hooks?.onScreenChange("gameover", summary);
    }
    updateRecords() {
      const prevHigh = this.hooks?.getHighScore() ?? 0;
      const prevStreak = this.hooks?.getBestStreak() ?? 0;
      if (this.score > prevHigh || this.bestStreakRun > prevStreak) {
        this.hooks?.onRecordsUpdated(
          Math.max(prevHigh, this.score),
          Math.max(prevStreak, this.bestStreakRun)
        );
      }
    }
    pollGamepad() {
      if (this.screen !== "playing") return;
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads[0];
      if (!pad) return;
      const pressed = (idx) => {
        const now = Boolean(pad.buttons[idx]?.pressed);
        const was = Boolean(this.prevGamepadButtons[idx]);
        this.prevGamepadButtons[idx] = now;
        return now && !was;
      };
      if (pressed(12)) this.flipGate("fact");
      if (pressed(13)) this.flipGate("opinion");
      if (pressed(0)) this.flipGate();
      if (pressed(2)) this.splitFrontMixed();
      if (pressed(1) || pressed(3)) this.useStamp();
      if (pressed(9)) this.pauseGame();
    }
    // --- FX Helpers ---
    triggerFlash(color, alpha) {
      this.screenFlash.setFillStyle(color, alpha);
      this.tweens.killTweensOf(this.screenFlash);
      this.tweens.add({
        targets: this.screenFlash,
        alpha: 0,
        duration: 280,
        ease: "Quad.easeOut"
      });
    }
    spawnFloatingText(x, y, label, color, fontSize) {
      const txt = this.add.text(x, y, label, {
        fontFamily: "SpaceMono, monospace",
        fontSize,
        fontStyle: "bold",
        color,
        stroke: "#0f172a",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.fxLayer.add(txt);
      this.tweens.add({
        targets: txt,
        y: y - 42,
        alpha: 0,
        duration: 780,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    spawnConfetti(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const p = this.add.rectangle(x, y, 7, 7, i % 2 === 0 ? color : COLOR_NEWSPRINT);
        this.fxLayer.add(p);
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.4;
        const dist = 32 + Math.random() * 54;
        this.tweens.add({
          targets: p,
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist,
          angle: (Math.random() - 0.5) * 360,
          alpha: 0,
          duration: 420 + Math.random() * 200,
          ease: "Quad.easeOut",
          onComplete: () => p.destroy()
        });
      }
    }
    destroyStrip(strip) {
      const idx = this.activeStrips.indexOf(strip);
      if (idx !== -1) this.activeStrips.splice(idx, 1);
      if (strip.container && strip.container.active) {
        strip.container.destroy(true);
      }
    }
    clearAllStrips() {
      for (const strip of [...this.activeStrips]) {
        this.destroyStrip(strip);
      }
      this.activeStrips = [];
    }
    getStateSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        highScore: Math.max(this.hooks?.getHighScore() ?? 0, this.score),
        streak: this.streak,
        bestStreak: Math.max(this.hooks?.getBestStreak() ?? 0, this.bestStreakRun),
        reputation: this.reputation,
        maxReputation: MAX_REPUTATION,
        lives: Math.ceil(this.reputation / MISTAKE_PENALTY),
        shift: this.shift,
        gateTarget: this.gateTarget,
        stampCharge: Math.round(this.stampCharge),
        stampReady: this.stampCharge >= 100,
        activeStrips: this.activeStrips.filter((s) => s.state === "belt").length,
        sortedCount: this.sortedCount,
        correctCount: this.correctCount,
        player: { x: Math.round(this.gateX), y: Math.round(this.beltY) }
      };
    }
  };

  // src/ui/overlays.ts
  var OverlayController = class {
    titleCard;
    pauseCard;
    gameoverCard;
    titleBestEl;
    controlsHintEl;
    statScoreEl;
    statAccuracyEl;
    statStreakEl;
    statBestEl;
    gameoverShiftEl;
    gameoverNoteEl;
    btnStart;
    btnResume;
    btnRestartPause;
    btnPlayAgain;
    ready = false;
    constructor(callbacks) {
      this.titleCard = document.getElementById("title-card");
      this.pauseCard = document.getElementById("pause-card");
      this.gameoverCard = document.getElementById("gameover-card");
      this.titleBestEl = document.getElementById("title-best");
      this.controlsHintEl = document.getElementById("controls-hint");
      this.statScoreEl = document.getElementById("stat-score");
      this.statAccuracyEl = document.getElementById("stat-accuracy");
      this.statStreakEl = document.getElementById("stat-streak");
      this.statBestEl = document.getElementById("stat-best");
      this.gameoverShiftEl = document.getElementById("gameover-shift");
      this.gameoverNoteEl = document.getElementById("gameover-note");
      this.btnStart = document.getElementById("btn-start");
      this.btnResume = document.getElementById("btn-resume");
      this.btnRestartPause = document.getElementById("btn-restart-pause");
      this.btnPlayAgain = document.getElementById("btn-play-again");
      this.btnStart.disabled = true;
      this.btnStart.textContent = "Loading Desk...";
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      if (isCoarse) {
        this.controlsHintEl.innerHTML = "<strong>Touch Controls:</strong> Tap words to scan clues \u2022 Tap <strong>News Wire</strong> or <strong>Op-Ed Desk</strong> to flip gate \u2022 Tap <strong>\u2702 Split</strong> on mixed strips \u2022 Tap <strong>Stamp</strong> to verify";
      }
      this.btnStart.addEventListener("click", () => {
        if (!this.ready) return;
        callbacks.onStart();
      });
      this.btnResume.addEventListener("click", () => {
        callbacks.onResume();
      });
      this.btnRestartPause.addEventListener("click", () => {
        callbacks.onRestart();
      });
      this.btnPlayAgain.addEventListener("click", () => {
        callbacks.onRestart();
      });
    }
    setReady(highScore) {
      this.ready = true;
      this.btnStart.disabled = false;
      this.btnStart.textContent = "Start Shift";
      this.updateHighScore(highScore);
    }
    updateHighScore(highScore) {
      this.titleBestEl.innerHTML = `Desk Record: <strong>${highScore}</strong> pts`;
    }
    setScreen(screen, summary) {
      this.titleCard.classList.toggle("hidden", screen !== "title");
      this.pauseCard.classList.toggle("hidden", screen !== "paused");
      this.gameoverCard.classList.toggle("hidden", screen !== "gameover");
      if (screen === "gameover" && summary) {
        this.statScoreEl.textContent = String(summary.score);
        this.statAccuracyEl.textContent = `${summary.accuracy}%`;
        this.statStreakEl.textContent = String(summary.bestStreak);
        this.statBestEl.textContent = String(summary.highScore);
        this.gameoverShiftEl.textContent = `SHIFT ${summary.shift}`;
        if (summary.accuracy >= 85) {
          this.gameoverNoteEl.textContent = "Sharp editorial eye! Keep splitting mixed headlines early to push into higher shifts.";
        } else if (summary.accuracy >= 65) {
          this.gameoverNoteEl.textContent = 'Solid run on the wire. Scan words for numbers/dates (Facts) vs. judgment words like "best" or "unfair" (Opinions).';
        } else {
          this.gameoverNoteEl.textContent = "Watch out for sneaky opinion words! Click or tap words on the strip with your bias-detector lens to highlight clues.";
        }
      }
    }
  };

  // src/main.ts
  var DEFAULT_RECORDS = {
    schemaVersion: 1,
    highScore: 0,
    bestStreak: 0
  };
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
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser3.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser3.default.Textures.WrapMode.REPEAT && f?.u0 === 0 && f?.v0 === 1 && f?.u1 === 1 && f?.v1 === 0;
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
    if (document.fonts?.ready) {
      await document.fonts.ready.catch(() => void 0);
    }
    let records = { ...DEFAULT_RECORDS };
    try {
      const loaded = await loadState("fact_wire_records", DEFAULT_RECORDS);
      if (loaded && typeof loaded === "object") {
        records = {
          schemaVersion: 1,
          highScore: Number.isFinite(loaded.highScore) ? Number(loaded.highScore) : 0,
          bestStreak: Number.isFinite(loaded.bestStreak) ? Number(loaded.bestStreak) : 0
        };
      }
    } catch {
      records = { ...DEFAULT_RECORDS };
    }
    const sound = new SoundManager();
    const deskScene = new DeskScene();
    const overlays = new OverlayController({
      onStart: () => deskScene.startShift(),
      onResume: () => deskScene.resumeGame(),
      onRestart: () => deskScene.startShift()
    });
    deskScene.configure({
      sound,
      getHighScore: () => records.highScore,
      getBestStreak: () => records.bestStreak,
      onRecordsUpdated: (highScore, bestStreak) => {
        records = { schemaVersion: 1, highScore, bestStreak };
        overlays.updateHighScore(highScore);
        saveState("fact_wire_records", records).catch(() => void 0);
      },
      onScreenChange: (screen, summary) => {
        overlays.setScreen(screen, summary);
      },
      onReady: () => {
        overlays.setReady(records.highScore);
      }
    });
    const game = new import_phaser3.default.Game({
      type: import_phaser3.default.AUTO,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#0f172a",
      scale: {
        mode: import_phaser3.default.Scale.RESIZE,
        autoCenter: import_phaser3.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: (bootedGame) => {
          enableTileSpriteHardwareRepeat(bootedGame);
          const canvas = bootedGame.canvas;
          if (canvas) {
            canvas.addEventListener("webglcontextlost", (e) => {
              e.preventDefault();
            });
          }
        }
      },
      scene: [BootScene, deskScene]
    });
    const unsubscribeAutoSave = registerAutoSave(
      () => ({ fact_wire_records: records }),
      { intervalMs: 15e3 }
    );
    window.addEventListener("beforeunload", () => {
      unsubscribeAutoSave();
      sound.dispose();
    });
    window.game = {
      get state() {
        return deskScene.getStateSnapshot();
      },
      start() {
        deskScene.startShift();
      },
      restart() {
        deskScene.startShift();
      },
      pause() {
        deskScene.pauseGame();
      },
      resume() {
        deskScene.resumeGame();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          deskScene.stepSimulation(dt);
        }
      },
      flipGate(target) {
        deskScene.flipGate(target);
      },
      splitFrontMixed() {
        return deskScene.splitFrontMixed();
      },
      useStamp() {
        return deskScene.useStamp();
      }
    };
    void game;
  }
  bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTU0VUJkTy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8vc291bmRNYW5hZ2VyLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvRGVza1NjZW5lLnRzIiwgIi4uL3NyYy9kYXRhL3NlbnRlbmNlcy50cyIsICIuLi9zcmMvdWkvb3ZlcmxheXMudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IFNvdW5kTWFuYWdlciB9IGZyb20gJy4vYXVkaW8vc291bmRNYW5hZ2VyJztcbmltcG9ydCB7IEJvb3RTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Jvb3RTY2VuZSc7XG5pbXBvcnQgeyBEZXNrU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9EZXNrU2NlbmUnO1xuaW1wb3J0IHsgUGVyc2lzdGVudFJlY29yZHMsIFJvdXRlVGFyZ2V0IH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBPdmVybGF5Q29udHJvbGxlciB9IGZyb20gJy4vdWkvb3ZlcmxheXMnO1xuXG5jb25zdCBERUZBVUxUX1JFQ09SRFM6IFBlcnNpc3RlbnRSZWNvcmRzID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBoaWdoU2NvcmU6IDAsXG4gIGJlc3RTdHJlYWs6IDAsXG59O1xuXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyB1bmtub3duIGFzIHsgcmVuZGVyTm9kZXM/OiB7IGdldE5vZGU/OiAoazogc3RyaW5nKSA9PiB1bmtub3duIH0gfSk/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJykgYXNcbiAgICB8IHsgX3JlbmRlck9wdGlvbnM/OiB7IHdyYXBGcmFtZT86IGJvb2xlYW4gfSB9XG4gICAgfCB1bmRlZmluZWQ7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJykgYXNcbiAgICB8IHtcbiAgICAgICAgX2h3UmVwZWF0UGF0Y2hlZD86IGJvb2xlYW47XG4gICAgICAgIHJ1bj86IChjdHg6IHVua25vd24sIGdvOiB7IGlzQ3JvcHBlZD86IGJvb2xlYW4gfSwgZWw6IHVua25vd24pID0+IHZvaWQ7XG4gICAgICAgIGZyYW1lPzoge1xuICAgICAgICAgIHUwOiBudW1iZXI7XG4gICAgICAgICAgdjA6IG51bWJlcjtcbiAgICAgICAgICB1MTogbnVtYmVyO1xuICAgICAgICAgIHYxOiBudW1iZXI7XG4gICAgICAgICAgc291cmNlPzogeyBnbFRleHR1cmU/OiB7IHdyYXBTPzogbnVtYmVyOyB3cmFwVD86IG51bWJlciB9IH07XG4gICAgICAgIH07XG4gICAgICAgIHV2TWF0cml4PzogeyBxdWFkOiBudW1iZXJbXSB9O1xuICAgICAgfVxuICAgIHwgdW5kZWZpbmVkO1xuICBpZiAoIXN1Ym1pdHRlciB8fCAhdGV4dHVyZXIgfHwgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCB8fCAhdGV4dHVyZXIucnVuKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAoY3R4OiB1bmtub3duLCBnbzogeyBpc0Nyb3BwZWQ/OiBib29sZWFuIH0sIGVsOiB1bmtub3duKSB7XG4gICAgb3JpZ1J1bi5jYWxsKHRoaXMsIGN0eCwgZ28sIGVsKTtcbiAgICBjb25zdCBmID0gdGhpcy5mcmFtZTtcbiAgICBjb25zdCBnbFRleCA9IGY/LnNvdXJjZT8uZ2xUZXh0dXJlO1xuICAgIGNvbnN0IGh3UmVwZWF0ID1cbiAgICAgICFnby5pc0Nyb3BwZWQgJiZcbiAgICAgIGdsVGV4Py53cmFwUyA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZ2xUZXg/LndyYXBUID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBmPy51MCA9PT0gMCAmJlxuICAgICAgZj8udjAgPT09IDEgJiZcbiAgICAgIGY/LnUxID09PSAxICYmXG4gICAgICBmPy52MSA9PT0gMDtcbiAgICBpZiAoc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zKSB7XG4gICAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIH1cbiAgICBpZiAoaHdSZXBlYXQgJiYgdGhpcy51dk1hdHJpeD8ucXVhZCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBmb3IgbG9jYWwgT0ZMIGZvbnRzIHRvIGxvYWQgYmVmb3JlIHJlbmRlcmluZyBjYW52YXMgdGV4dFxuICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHkuY2F0Y2goKCkgPT4gdW5kZWZpbmVkKTtcbiAgfVxuXG4gIGxldCByZWNvcmRzOiBQZXJzaXN0ZW50UmVjb3JkcyA9IHsgLi4uREVGQVVMVF9SRUNPUkRTIH07XG4gIHRyeSB7XG4gICAgY29uc3QgbG9hZGVkID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8UGVyc2lzdGVudFJlY29yZHM+PignZmFjdF93aXJlX3JlY29yZHMnLCBERUZBVUxUX1JFQ09SRFMpO1xuICAgIGlmIChsb2FkZWQgJiYgdHlwZW9mIGxvYWRlZCA9PT0gJ29iamVjdCcpIHtcbiAgICAgIHJlY29yZHMgPSB7XG4gICAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKGxvYWRlZC5oaWdoU2NvcmUpID8gTnVtYmVyKGxvYWRlZC5oaWdoU2NvcmUpIDogMCxcbiAgICAgICAgYmVzdFN0cmVhazogTnVtYmVyLmlzRmluaXRlKGxvYWRlZC5iZXN0U3RyZWFrKSA/IE51bWJlcihsb2FkZWQuYmVzdFN0cmVhaykgOiAwLFxuICAgICAgfTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIHJlY29yZHMgPSB7IC4uLkRFRkFVTFRfUkVDT1JEUyB9O1xuICB9XG5cbiAgY29uc3Qgc291bmQgPSBuZXcgU291bmRNYW5hZ2VyKCk7XG4gIGNvbnN0IGRlc2tTY2VuZSA9IG5ldyBEZXNrU2NlbmUoKTtcbiAgY29uc3Qgb3ZlcmxheXMgPSBuZXcgT3ZlcmxheUNvbnRyb2xsZXIoe1xuICAgIG9uU3RhcnQ6ICgpID0+IGRlc2tTY2VuZS5zdGFydFNoaWZ0KCksXG4gICAgb25SZXN1bWU6ICgpID0+IGRlc2tTY2VuZS5yZXN1bWVHYW1lKCksXG4gICAgb25SZXN0YXJ0OiAoKSA9PiBkZXNrU2NlbmUuc3RhcnRTaGlmdCgpLFxuICB9KTtcblxuICBkZXNrU2NlbmUuY29uZmlndXJlKHtcbiAgICBzb3VuZCxcbiAgICBnZXRIaWdoU2NvcmU6ICgpID0+IHJlY29yZHMuaGlnaFNjb3JlLFxuICAgIGdldEJlc3RTdHJlYWs6ICgpID0+IHJlY29yZHMuYmVzdFN0cmVhayxcbiAgICBvblJlY29yZHNVcGRhdGVkOiAoaGlnaFNjb3JlLCBiZXN0U3RyZWFrKSA9PiB7XG4gICAgICByZWNvcmRzID0geyBzY2hlbWFWZXJzaW9uOiAxLCBoaWdoU2NvcmUsIGJlc3RTdHJlYWsgfTtcbiAgICAgIG92ZXJsYXlzLnVwZGF0ZUhpZ2hTY29yZShoaWdoU2NvcmUpO1xuICAgICAgc2F2ZVN0YXRlKCdmYWN0X3dpcmVfcmVjb3JkcycsIHJlY29yZHMpLmNhdGNoKCgpID0+IHVuZGVmaW5lZCk7XG4gICAgfSxcbiAgICBvblNjcmVlbkNoYW5nZTogKHNjcmVlbiwgc3VtbWFyeSkgPT4ge1xuICAgICAgb3ZlcmxheXMuc2V0U2NyZWVuKHNjcmVlbiwgc3VtbWFyeSk7XG4gICAgfSxcbiAgICBvblJlYWR5OiAoKSA9PiB7XG4gICAgICBvdmVybGF5cy5zZXRSZWFkeShyZWNvcmRzLmhpZ2hTY29yZSk7XG4gICAgfSxcbiAgfSk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1yb290JyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzBmMTcyYScsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBjYWxsYmFja3M6IHtcbiAgICAgIHBvc3RCb290OiAoYm9vdGVkR2FtZTogUGhhc2VyLkdhbWUpID0+IHtcbiAgICAgICAgZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGJvb3RlZEdhbWUpO1xuICAgICAgICBjb25zdCBjYW52YXMgPSBib290ZWRHYW1lLmNhbnZhcztcbiAgICAgICAgaWYgKGNhbnZhcykge1xuICAgICAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICB9LFxuICAgIHNjZW5lOiBbQm9vdFNjZW5lLCBkZXNrU2NlbmVdLFxuICB9KTtcblxuICBjb25zdCB1bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAoKSA9PiAoeyBmYWN0X3dpcmVfcmVjb3JkczogcmVjb3JkcyB9KSxcbiAgICB7IGludGVydmFsTXM6IDE1MDAwIH1cbiAgKTtcblxuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcignYmVmb3JldW5sb2FkJywgKCkgPT4ge1xuICAgIHVuc3Vic2NyaWJlQXV0b1NhdmUoKTtcbiAgICBzb3VuZC5kaXNwb3NlKCk7XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgYW5kIGluc3BlY3Rpb25cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIGRlc2tTY2VuZS5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzdGFydCgpIHtcbiAgICAgIGRlc2tTY2VuZS5zdGFydFNoaWZ0KCk7XG4gICAgfSxcbiAgICByZXN0YXJ0KCkge1xuICAgICAgZGVza1NjZW5lLnN0YXJ0U2hpZnQoKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgZGVza1NjZW5lLnBhdXNlR2FtZSgpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgZGVza1NjZW5lLnJlc3VtZUdhbWUoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIGRlc2tTY2VuZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBmbGlwR2F0ZSh0YXJnZXQ/OiBSb3V0ZVRhcmdldCkge1xuICAgICAgZGVza1NjZW5lLmZsaXBHYXRlKHRhcmdldCk7XG4gICAgfSxcbiAgICBzcGxpdEZyb250TWl4ZWQoKSB7XG4gICAgICByZXR1cm4gZGVza1NjZW5lLnNwbGl0RnJvbnRNaXhlZCgpO1xuICAgIH0sXG4gICAgdXNlU3RhbXAoKSB7XG4gICAgICByZXR1cm4gZGVza1NjZW5lLnVzZVN0YW1wKCk7XG4gICAgfSxcbiAgfTtcblxuICAvLyBQcmV2ZW50IHVudXNlZCB3YXJuaW5nIHdoaWxlIGtlZXBpbmcgcmVmZXJlbmNlIGFsaXZlXG4gIHZvaWQgZ2FtZTtcbn1cblxuYm9vdHN0cmFwKCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5jb25zdCBUUkFDS1M6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIGJnbTogJ2Fzc2V0cy9hdWRpby9uZXdzcm9vbV9iZ20ubXAzJyxcbiAgY29udmV5b3JfaHVtOiAnYXNzZXRzL2F1ZGlvL2NvbnZleW9yX2h1bS53YXYnLFxuICBsZXZlcl9mbGlwOiAnYXNzZXRzL2F1ZGlvL2xldmVyX2ZsaXAud2F2JyxcbiAgd29yZF9ibGlwOiAnYXNzZXRzL2F1ZGlvL3dvcmRfYmxpcC53YXYnLFxuICBjbGF1c2Vfc25pcDogJ2Fzc2V0cy9hdWRpby9jbGF1c2Vfc25pcC53YXYnLFxuICBzdGFtcF90aHVkOiAnYXNzZXRzL2F1ZGlvL3N0YW1wX3RodWQud2F2JyxcbiAgc29ydF9jb3JyZWN0OiAnYXNzZXRzL2F1ZGlvL3NvcnRfY29ycmVjdC53YXYnLFxuICBzb3J0X3dyb25nOiAnYXNzZXRzL2F1ZGlvL3NvcnRfd3Jvbmcud2F2JyxcbiAgc2hpZnRfdXA6ICdhc3NldHMvYXVkaW8vc2hpZnRfdXAud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBTb3VuZE1hbmFnZXIge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbG9hZGluZ1Byb21pc2U6IFByb21pc2U8dm9pZD4gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG4gIHByaXZhdGUgaHVtU291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBodW1HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGh1bUJ1ZmZlcjogQXVkaW9CdWZmZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBodW1SdW5uaW5nID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43OCxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnZmFjdF93aXJlX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDAsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnQoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMubG9hZGluZ1Byb21pc2UpIHtcbiAgICAgIHRoaXMubG9hZGluZ1Byb21pc2UgPSB0aGlzLmF1ZGlvLmxvYWQoVFJBQ0tTKS50aGVuKCgpID0+IHtcbiAgICAgICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgICAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC45LCBmYWRlTXM6IDQwMCB9KTtcbiAgICAgICAgfVxuICAgICAgICBpZiAodGhpcy5odW1SdW5uaW5nKSB7XG4gICAgICAgICAgdGhpcy5zdGFydEh1bUxvb3AoKTtcbiAgICAgICAgfVxuICAgICAgfSkuY2F0Y2goKCkgPT4ge1xuICAgICAgICAvLyBJZ25vcmUgYXVkaW8gbG9hZCBmYWlsdXJlcyBpbiBoZWFkbGVzcyBlbnZpcm9ubWVudHNcbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAodGhpcy5sb2FkZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuOSwgZmFkZU1zOiA0MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldENvbnZleW9ySHVtKGFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuaHVtUnVubmluZyA9IGFjdGl2ZTtcbiAgICBpZiAoYWN0aXZlKSB7XG4gICAgICB0aGlzLnN0YXJ0SHVtTG9vcCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0b3BIdW1Mb29wKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBzdGFydEh1bUxvb3AoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMuaHVtU291cmNlIHx8ICF0aGlzLmF1ZGlvLmNvbnRleHQgfHwgIXRoaXMuYXVkaW8uc2Z4R2FpbikgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBpZiAoIXRoaXMuaHVtQnVmZmVyKSB7XG4gICAgICAgIGNvbnN0IHJlc3AgPSBhd2FpdCBmZXRjaChUUkFDS1MuY29udmV5b3JfaHVtKTtcbiAgICAgICAgaWYgKCFyZXNwLm9rKSByZXR1cm47XG4gICAgICAgIGNvbnN0IGFyciA9IGF3YWl0IHJlc3AuYXJyYXlCdWZmZXIoKTtcbiAgICAgICAgdGhpcy5odW1CdWZmZXIgPSBhd2FpdCB0aGlzLmF1ZGlvLmNvbnRleHQuZGVjb2RlQXVkaW9EYXRhKGFycik7XG4gICAgICB9XG4gICAgICBpZiAoIXRoaXMuaHVtUnVubmluZyB8fCB0aGlzLmh1bVNvdXJjZSB8fCAhdGhpcy5hdWRpby5jb250ZXh0IHx8ICF0aGlzLmF1ZGlvLnNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IHNyYyA9IHRoaXMuYXVkaW8uY29udGV4dC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIHNyYy5idWZmZXIgPSB0aGlzLmh1bUJ1ZmZlcjtcbiAgICAgIHNyYy5sb29wID0gdHJ1ZTtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLmF1ZGlvLmNvbnRleHQuY3JlYXRlR2FpbigpO1xuICAgICAgZy5nYWluLnZhbHVlID0gMC4xNDtcbiAgICAgIHNyYy5jb25uZWN0KGcpO1xuICAgICAgZy5jb25uZWN0KHRoaXMuYXVkaW8uc2Z4R2Fpbik7XG4gICAgICBzcmMuc3RhcnQoMCk7XG4gICAgICB0aGlzLmh1bVNvdXJjZSA9IHNyYztcbiAgICAgIHRoaXMuaHVtR2FpbiA9IGc7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgaW4gaGVhZGxlc3MvcmVzdHJpY3RlZCBhdWRpbyBjb250ZXh0c1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RvcEh1bUxvb3AoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaHVtU291cmNlKSB7XG4gICAgICB0cnkge1xuICAgICAgICB0aGlzLmh1bVNvdXJjZS5zdG9wKCk7XG4gICAgICAgIHRoaXMuaHVtU291cmNlLmRpc2Nvbm5lY3QoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBBbHJlYWR5IHN0b3BwZWRcbiAgICAgIH1cbiAgICAgIHRoaXMuaHVtU291cmNlID0gbnVsbDtcbiAgICB9XG4gICAgaWYgKHRoaXMuaHVtR2Fpbikge1xuICAgICAgdHJ5IHtcbiAgICAgICAgdGhpcy5odW1HYWluLmRpc2Nvbm5lY3QoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBBbHJlYWR5IGRpc2Nvbm5lY3RlZFxuICAgICAgfVxuICAgICAgdGhpcy5odW1HYWluID0gbnVsbDtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChcbiAgICBrZXk6ICdsZXZlcl9mbGlwJyB8ICd3b3JkX2JsaXAnIHwgJ2NsYXVzZV9zbmlwJyB8ICdzdGFtcF90aHVkJyB8ICdzb3J0X2NvcnJlY3QnIHwgJ3NvcnRfd3JvbmcnIHwgJ3NoaWZ0X3VwJyxcbiAgICBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9XG4gICk6IHZvaWQge1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoa2V5LCBvcHRzKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMuc3RvcEh1bUxvb3AoKTtcbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcblxuZXhwb3J0IGNsYXNzIEJvb3RTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQm9vdFNjZW5lJyB9KTtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCduZXdzcm9vbV9kZXNrJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9uZXdzcm9vbV9kZXNrLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY29udmV5b3JfYmVsdCcsICdhc3NldHMvc3ByaXRlcy9jb252ZXlvcl9iZWx0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZmFjdF9zdGFtcCcsICdhc3NldHMvc3ByaXRlcy9mYWN0X3N0YW1wLnBuZycpO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnZWRpdG9yX3BvcnRyYWl0cycsICdhc3NldHMvc3ByaXRlcy9lZGl0b3JfZXhwcmVzc2lvbnNfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDI1NixcbiAgICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgfSk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gRW5hYmxlIGhhcmR3YXJlIHJlcGVhdCBvbiB0aGUgc2VhbWxlc3MgY29udmV5b3IgdGV4dHVyZSBzbyBUaWxlU3ByaXRlIHNjcm9sbHMgc2VhbWxlc3NseVxuICAgIGNvbnN0IGJlbHRUZXggPSB0aGlzLnRleHR1cmVzLmdldCgnY29udmV5b3JfYmVsdCcpO1xuICAgIGNvbnN0IHNvdXJjZSA9IGJlbHRUZXg/LnNvdXJjZT8uWzBdIGFzIHsgZ2xUZXh0dXJlPzogeyB3cmFwUz86IG51bWJlcjsgd3JhcFQ/OiBudW1iZXIgfSB9IHwgdW5kZWZpbmVkO1xuICAgIGlmIChzb3VyY2U/LmdsVGV4dHVyZSkge1xuICAgICAgc291cmNlLmdsVGV4dHVyZS53cmFwUyA9IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQ7XG4gICAgICBzb3VyY2UuZ2xUZXh0dXJlLndyYXBUID0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVDtcbiAgICB9XG5cbiAgICB0aGlzLnNjZW5lLnN0YXJ0KCdEZXNrU2NlbmUnKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFNvdW5kTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvL3NvdW5kTWFuYWdlcic7XG5pbXBvcnQge1xuICBnZXRTaGlmdENvbmZpZyxcbiAgTUlYRURfU0VOVEVOQ0VTLFxuICBub3JtYWxpemVXb3JkLFxuICBTSU1QTEVfU0VOVEVOQ0VTLFxufSBmcm9tICcuLi9kYXRhL3NlbnRlbmNlcyc7XG5pbXBvcnQge1xuICBHYW1lU2NyZWVuLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgR2FtZVN1bW1hcnksXG4gIE1peGVkU2VudGVuY2VTcGVjLFxuICBSb3V0ZVRhcmdldCxcbiAgU2ltcGxlU2VudGVuY2VTcGVjLFxuICBTdHJpcEtpbmQsXG4gIFdvcmRUcmlnZ2VyLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IENPTE9SX1RFQUwgPSAweDE0YjhhNjtcbmNvbnN0IENPTE9SX1RFQUxfQlJJR0hUID0gMHgyZGQ0YmY7XG5jb25zdCBDT0xPUl9BTUJFUiA9IDB4ZjU5ZTBiO1xuY29uc3QgQ09MT1JfQU1CRVJfQlJJR0hUID0gMHhmYmJmMjQ7XG5jb25zdCBDT0xPUl9HUkVFTiA9IDB4MjJjNTVlO1xuY29uc3QgQ09MT1JfUkVEID0gMHhlZjQ0NDQ7XG5jb25zdCBDT0xPUl9TS1kgPSAweDM4YmRmODtcbmNvbnN0IENPTE9SX1NMQVRFX0RBUksgPSAweDBmMTcyYTtcbmNvbnN0IENPTE9SX1NMQVRFX01JRCA9IDB4MWUyOTNiO1xuY29uc3QgQ09MT1JfTkVXU1BSSU5UID0gMHhmOGY1ZWU7XG5cbmNvbnN0IE1BWF9SRVBVVEFUSU9OID0gMTAwO1xuY29uc3QgTUlTVEFLRV9QRU5BTFRZID0gMjA7XG5jb25zdCBTVEFNUF9TT1JUU19QRVJfQ0hBUkdFID0gNDtcblxuaW50ZXJmYWNlIFdvcmRDaGlwIHtcbiAgYmc6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB0cmlnZ2VyS2luZDogUm91dGVUYXJnZXQgfCBudWxsO1xuICBzY2FubmVkOiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgQWN0aXZlU3RyaXAge1xuICBpZDogbnVtYmVyO1xuICBraW5kOiBTdHJpcEtpbmQ7XG4gIHByaW9yaXR5OiBib29sZWFuO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgd2lkdGg6IG51bWJlcjtcbiAgaGVpZ2h0OiBudW1iZXI7XG4gIHN0YXRlOiAnYmVsdCcgfCAncm91dGluZycgfCAnc3RhbXBlZCc7XG4gIHJvdXRlVGFyZ2V0PzogUm91dGVUYXJnZXQ7XG4gIHJvdXRlUHJvZ3Jlc3M6IG51bWJlcjtcbiAgcm91dGVTdGFydFg6IG51bWJlcjtcbiAgcm91dGVTdGFydFk6IG51bWJlcjtcbiAgZXhwbGFuYXRpb246IHN0cmluZztcbiAgbWl4ZWRTcGVjPzogTWl4ZWRTZW50ZW5jZVNwZWM7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgZ2xvd1JlY3Q/OiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBjaGlwczogV29yZENoaXBbXTtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBEZXNrU2NlbmVIb29rcyB7XG4gIHNvdW5kOiBTb3VuZE1hbmFnZXI7XG4gIGdldEhpZ2hTY29yZTogKCkgPT4gbnVtYmVyO1xuICBnZXRCZXN0U3RyZWFrOiAoKSA9PiBudW1iZXI7XG4gIG9uUmVjb3Jkc1VwZGF0ZWQ6IChoaWdoU2NvcmU6IG51bWJlciwgYmVzdFN0cmVhazogbnVtYmVyKSA9PiB2b2lkO1xuICBvblNjcmVlbkNoYW5nZTogKHNjcmVlbjogR2FtZVNjcmVlbiwgc3VtbWFyeT86IEdhbWVTdW1tYXJ5KSA9PiB2b2lkO1xuICBvblJlYWR5OiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgRGVza1NjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBob29rcyE6IERlc2tTY2VuZUhvb2tzO1xuXG4gIC8vIEdhbWUgc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIGJlc3RTdHJlYWtSdW4gPSAwO1xuICBwcml2YXRlIHJlcHV0YXRpb24gPSBNQVhfUkVQVVRBVElPTjtcbiAgcHJpdmF0ZSBzaGlmdCA9IDE7XG4gIHByaXZhdGUgc29ydGVkQ291bnQgPSAwO1xuICBwcml2YXRlIGNvcnJlY3RDb3VudCA9IDA7XG4gIHByaXZhdGUgZ2F0ZVRhcmdldDogUm91dGVUYXJnZXQgPSAnZmFjdCc7XG4gIHByaXZhdGUgc3RhbXBDaGFyZ2UgPSAxMDA7IC8vIDAuLjEwMCwgc3RhcnRzIHJlYWR5XG4gIHByaXZhdGUgc3Bhd25UaW1lciA9IDA7XG4gIHByaXZhdGUgbmV4dFN0cmlwSWQgPSAxO1xuICBwcml2YXRlIHNwYXduZWRDb3VudGVyID0gMDtcbiAgcHJpdmF0ZSBzaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSByZWNlbnRJZHM6IHN0cmluZ1tdID0gW107XG4gIHByaXZhdGUgYWN0aXZlU3RyaXBzOiBBY3RpdmVTdHJpcFtdID0gW107XG4gIHByaXZhdGUgaXNUb3VjaERldmljZSA9IGZhbHNlO1xuXG4gIC8vIExheW91dCBnZW9tZXRyeSAodXBkYXRlZCBkeW5hbWljYWxseSBvbiByZXNpemUpXG4gIHByaXZhdGUgdmlld1cgPSAxMjgwO1xuICBwcml2YXRlIHZpZXdIID0gNzIwO1xuICBwcml2YXRlIGlzQ29tcGFjdCA9IGZhbHNlO1xuICBwcml2YXRlIHRvcEJhckggPSA1ODtcbiAgcHJpdmF0ZSBib3R0b21CYXJIID0gMTEwO1xuICBwcml2YXRlIGJlbHRZID0gMzQwO1xuICBwcml2YXRlIGJlbHRIID0gMTUyO1xuICBwcml2YXRlIGdhdGVYID0gOTAwO1xuICBwcml2YXRlIGNodXRlWCA9IDExMDA7XG4gIHByaXZhdGUgZmFjdENodXRlWSA9IDIzMDtcbiAgcHJpdmF0ZSBvcGluaW9uQ2h1dGVZID0gNDUwO1xuXG4gIC8vIFdvcmxkIGRpc3BsYXkgb2JqZWN0c1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYmdTY3JpbSE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgY29udmV5b3JUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgYmVsdEZyYW1lR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNodXRlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGRpdmVydGVyQXJtITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBsZXZlckhhbmRsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZmFjdENodXRlWm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgb3BpbmlvbkNodXRlWm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZmFjdENodXRlQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIG9waW5pb25DaHV0ZUJnITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBmYWN0Q2h1dGVBcnJvdyE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG9waW5pb25DaHV0ZUFycm93ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3RyaXBzTGF5ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuTGF5ZXI7XG4gIHByaXZhdGUgZnhMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5MYXllcjtcbiAgcHJpdmF0ZSBsZW5zUmluZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIHByaXZhdGUgc2NyZWVuRmxhc2ghOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGZseWluZ1N0YW1wITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuXG4gIC8vIFRvcCBIVURcbiAgcHJpdmF0ZSB0b3BIdWRCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgc2NvcmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3RyZWFrVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNoaWZ0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHJlcExhYmVsVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHJlcEJhckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwYXVzZUJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbXV0ZUJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbXV0ZUJ0bkxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gQm90dG9tIERlc2sgQmFyXG4gIHByaXZhdGUgYm90dG9tSHVkQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGVkaXRvckZyYW1lITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBlZGl0b3JTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIGVkaXRvclJldmVydEV2ZW50PzogUGhhc2VyLlRpbWUuVGltZXJFdmVudDtcbiAgcHJpdmF0ZSBmZWVkYmFja1RpdGxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZmVlZGJhY2tCb2R5ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZmVlZGJhY2tBY2NlbnQhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGZsaXBCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGZsaXBCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgZmxpcEJ0blN1YiE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN0YW1wQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzdGFtcEJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBzdGFtcEljb24hOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc3RhbXBDaGFyZ2VUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3RhbXBDaGFyZ2VCYXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIHN0YW1wUHVsc2VUd2Vlbj86IFBoYXNlci5Ud2VlbnMuVHdlZW47XG5cbiAgLy8gR2FtZXBhZCBwb2xsaW5nIHN0YXRlXG4gIHByaXZhdGUgcHJldkdhbWVwYWRCdXR0b25zOiBib29sZWFuW10gPSBbXTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0Rlc2tTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgY29uZmlndXJlKGhvb2tzOiBEZXNrU2NlbmVIb29rcyk6IHZvaWQge1xuICAgIHRoaXMuaG9va3MgPSBob29rcztcbiAgfVxuXG4gIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLmJlc3RTdHJlYWtSdW4gPSAwO1xuICAgIHRoaXMucmVwdXRhdGlvbiA9IE1BWF9SRVBVVEFUSU9OO1xuICAgIHRoaXMuc2hpZnQgPSAxO1xuICAgIHRoaXMuc29ydGVkQ291bnQgPSAwO1xuICAgIHRoaXMuY29ycmVjdENvdW50ID0gMDtcbiAgICB0aGlzLmdhdGVUYXJnZXQgPSAnZmFjdCc7XG4gICAgdGhpcy5zdGFtcENoYXJnZSA9IDEwMDtcbiAgICB0aGlzLnNwYXduVGltZXIgPSAwLjY7XG4gICAgdGhpcy5uZXh0U3RyaXBJZCA9IDE7XG4gICAgdGhpcy5zcGF3bmVkQ291bnRlciA9IDA7XG4gICAgdGhpcy5zaW1UaW1lID0gMDtcbiAgICB0aGlzLnJlY2VudElkcyA9IFtdO1xuICAgIHRoaXMuYWN0aXZlU3RyaXBzID0gW107XG4gICAgdGhpcy5wcmV2R2FtZXBhZEJ1dHRvbnMgPSBbXTtcbiAgICB0aGlzLmlzVG91Y2hEZXZpY2UgPSBCb29sZWFuKHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy52aWV3VyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgdGhpcy52aWV3SCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgdGhpcy5idWlsZEJhY2tkcm9wQW5kQmVsdCgpO1xuICAgIHRoaXMuYnVpbGRDaHV0ZXNBbmRHYXRlKCk7XG5cbiAgICB0aGlzLnN0cmlwc0xheWVyID0gdGhpcy5hZGQubGF5ZXIoKS5zZXREZXB0aCgyMCk7XG4gICAgdGhpcy5meExheWVyID0gdGhpcy5hZGQubGF5ZXIoKS5zZXREZXB0aCg0MCk7XG5cbiAgICB0aGlzLmJ1aWxkSHVkKCk7XG4gICAgdGhpcy5idWlsZEZ4T2JqZWN0cygpO1xuICAgIHRoaXMuYmluZElucHV0cygpO1xuXG4gICAgdGhpcy5sYXlvdXRTY2VuZSh0aGlzLnZpZXdXLCB0aGlzLnZpZXdIKTtcblxuICAgIC8vIFNwYXduIG9uZSBhbWJpZW50IHByZXZpZXcgc3RyaXAgb24gdGhlIHRpdGxlIHNjcmVlbiBzbyB0aGUgbGl2ZSB3b3JsZCBsb29rcyBhbGl2ZVxuICAgIHRoaXMuc3Bhd25EZW1vU3RyaXAoKTtcblxuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgICB0aGlzLmhvb2tzPy5zb3VuZC5zZXRDb252ZXlvckh1bShmYWxzZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmhvb2tzPy5vblJlYWR5KCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQmFja2Ryb3BBbmRCZWx0KCk6IHZvaWQge1xuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICduZXdzcm9vbV9kZXNrJykuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5iZ1NjcmltID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDAsIDEwMCwgMTAwLCBDT0xPUl9TTEFURV9EQVJLLCAwLjQyKS5zZXRPcmlnaW4oMCkuc2V0RGVwdGgoMSk7XG5cbiAgICB0aGlzLmNvbnZleW9yVGlsZSA9IHRoaXMuYWRkXG4gICAgICAudGlsZVNwcml0ZSgwLCAwLCA4MDAsIDE1MCwgJ2NvbnZleW9yX2JlbHQnKVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpXG4gICAgICAuc2V0RGVwdGgoNSk7XG5cbiAgICB0aGlzLmJlbHRGcmFtZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNik7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQ2h1dGVzQW5kR2F0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNodXRlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg3KTtcblxuICAgIC8vIFRvcCBDaHV0ZTogTkVXUyBXSVJFIChGQUNUKVxuICAgIHRoaXMuZmFjdENodXRlQmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCAxOTAsIDg0LCAweDBiMmEyZCwgMC45NClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgzLCBDT0xPUl9URUFMKTtcbiAgICBjb25zdCBmYWN0VGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTE2LCAnTkVXUyBXSVJFJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMmRkNGJmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgY29uc3QgZmFjdFN1YiA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCA1LCAnVkVSSUZJQUJMRSBGQUNUJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyNjY2ZiZjEnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmZhY3RDaHV0ZUFycm93ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDI1LCAnXHUyNUI2XHUyNUI2IEFDVElWRSBST1VURScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzJkZDRiZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5mYWN0Q2h1dGVab25lID0gdGhpcy5hZGRcbiAgICAgIC5jb250YWluZXIoMCwgMCwgW3RoaXMuZmFjdENodXRlQmcsIGZhY3RUaXRsZSwgZmFjdFN1YiwgdGhpcy5mYWN0Q2h1dGVBcnJvd10pXG4gICAgICAuc2V0RGVwdGgoMTIpO1xuICAgIHRoaXMuZmFjdENodXRlQmcuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLmZsaXBHYXRlKCdmYWN0Jyk7XG4gICAgfSk7XG5cbiAgICAvLyBCb3R0b20gQ2h1dGU6IE9QLUVEIERFU0sgKE9QSU5JT04pXG4gICAgdGhpcy5vcGluaW9uQ2h1dGVCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDE5MCwgODQsIDB4MmMxZDBiLCAwLjk0KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDMsIENPTE9SX0FNQkVSKTtcbiAgICBjb25zdCBvcFRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xNiwgJ09QLUVEIERFU0snLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmYmJmMjQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjb25zdCBvcFN1YiA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCA1LCAnT1BJTklPTiAvIEpVREdNRU5UJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyNmZWYzYzcnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLm9waW5pb25DaHV0ZUFycm93ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDI1LCAnU1RBTkRCWScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzk0YTNiOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5vcGluaW9uQ2h1dGVab25lID0gdGhpcy5hZGRcbiAgICAgIC5jb250YWluZXIoMCwgMCwgW3RoaXMub3BpbmlvbkNodXRlQmcsIG9wVGl0bGUsIG9wU3ViLCB0aGlzLm9waW5pb25DaHV0ZUFycm93XSlcbiAgICAgIC5zZXREZXB0aCgxMik7XG4gICAgdGhpcy5vcGluaW9uQ2h1dGVCZy5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSkub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHRoaXMuZmxpcEdhdGUoJ29waW5pb24nKTtcbiAgICB9KTtcblxuICAgIC8vIE1lY2hhbmljYWwgZGl2ZXJ0ZXIgYXJtIGF0IFktanVuY3Rpb25cbiAgICBjb25zdCBhcm1CYXIgPSB0aGlzLmFkZC5yZWN0YW5nbGUoNDQsIDAsIDg4LCAxNCwgMHg5NGEzYjgpLnNldFN0cm9rZVN0eWxlKDIsIDB4MGYxNzJhKTtcbiAgICBjb25zdCBhcm1TdHJpcGUgPSB0aGlzLmFkZC5yZWN0YW5nbGUoNTIsIDAsIDU2LCA0LCBDT0xPUl9URUFMX0JSSUdIVCk7XG4gICAgY29uc3QgYXJtUGl2b3QgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgMTYsIDB4MzM0MTU1KS5zZXRTdHJva2VTdHlsZSgzLCAweGUyZThmMCk7XG4gICAgY29uc3QgYXJtQm9sdCA9IHRoaXMuYWRkLmNpcmNsZSgwLCAwLCA2LCAweDBmMTcyYSk7XG4gICAgdGhpcy5kaXZlcnRlckFybSA9IHRoaXMuYWRkXG4gICAgICAuY29udGFpbmVyKDAsIDAsIFthcm1CYXIsIGFybVN0cmlwZSwgYXJtUGl2b3QsIGFybUJvbHRdKVxuICAgICAgLnNldERlcHRoKDE0KTtcbiAgICB0aGlzLmRpdmVydGVyQXJtLnNldERhdGEoJ3N0cmlwZScsIGFybVN0cmlwZSk7XG5cbiAgICAvLyBJbnRlcmFjdGl2ZSBsZXZlciBoYW5kbGUgcmlnaHQgb24gdGhlIGp1bmN0aW9uIGh1YlxuICAgIGNvbnN0IGxldmVySGl0ID0gdGhpcy5hZGQuY2lyY2xlKDAsIDAsIDM0LCAweDAwMDAwMCwgMC4wMDEpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBjb25zdCBsZXZlckhpbnQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMzIsICdMRVZFUicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2UyZThmMCcsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMwZjE3MmEnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDQsIHk6IDIgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5sZXZlckhhbmRsZSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwLCBbbGV2ZXJIaXQsIGxldmVySGludF0pLnNldERlcHRoKDE1KTtcbiAgICBsZXZlckhpdC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5mbGlwR2F0ZSgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEh1ZCgpOiB2b2lkIHtcbiAgICAvLyBUb3AgYmFyIGJhY2tncm91bmRcbiAgICB0aGlzLnRvcEh1ZEJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMTI4MCwgNTgsIENPTE9SX1NMQVRFX0RBUkssIDAuOTIpXG4gICAgICAuc2V0T3JpZ2luKDApXG4gICAgICAuc2V0RGVwdGgoMzApO1xuXG4gICAgdGhpcy5zY29yZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NDT1JFIDAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmOGZhZmMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldERlcHRoKDMxKTtcblxuICAgIHRoaXMuc3RyZWFrVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU1RSRUFLIDAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmYmJmMjQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldERlcHRoKDMxKTtcblxuICAgIHRoaXMuc2hpZnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTSElGVCAxJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMmRkNGJmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDMxKTtcblxuICAgIHRoaXMucmVwTGFiZWxUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdSRVAgMTAwJScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2UyZThmMCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMzEpO1xuXG4gICAgdGhpcy5yZXBCYXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMxKTtcblxuICAgIC8vIFBhdXNlIGJ1dHRvblxuICAgIGNvbnN0IHBhdXNlQmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCA0NCwgMzgsIENPTE9SX1NMQVRFX01JRClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweDQ3NTU2OSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgY29uc3QgcGF1c2VMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnXHUyNzVBXHUyNzVBJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjhmYWZjJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5wYXVzZUJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwLCBbcGF1c2VCZywgcGF1c2VMYWJlbF0pLnNldERlcHRoKDMyKTtcbiAgICBwYXVzZUJnLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB0aGlzLnBhdXNlR2FtZSgpO1xuICAgICAgZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdwYXVzZWQnKSB0aGlzLnJlc3VtZUdhbWUoKTtcbiAgICB9KTtcblxuICAgIC8vIE11dGUgYnV0dG9uXG4gICAgY29uc3QgbXV0ZUJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgNDQsIDM4LCBDT0xPUl9TTEFURV9NSUQpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHg0NzU1NjkpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMubXV0ZUJ0bkxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTRlgnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMyZGQ0YmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLm11dGVCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCwgW211dGVCZywgdGhpcy5tdXRlQnRuTGFiZWxdKS5zZXREZXB0aCgzMik7XG4gICAgbXV0ZUJnLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5ob29rcz8uc291bmQudG9nZ2xlTXV0ZSgpID8/IGZhbHNlO1xuICAgICAgdGhpcy5yZWZyZXNoTXV0ZUljb24obXV0ZWQpO1xuICAgIH0pO1xuXG4gICAgLy8gQm90dG9tIERlc2sgQmFyXG4gICAgdGhpcy5ib3R0b21IdWRCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDEyODAsIDExMCwgQ09MT1JfU0xBVEVfREFSSywgMC45NClcbiAgICAgIC5zZXRPcmlnaW4oMClcbiAgICAgIC5zZXREZXB0aCgzMCk7XG5cbiAgICAvLyBDb3B5LWVkaXRvciBkZXNrIG1vbml0b3JcbiAgICBjb25zdCBtb25pdG9yQmV6ZWwgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCA4MiwgODIsIDB4MGIxMzI0KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIENPTE9SX1RFQUwpO1xuICAgIHRoaXMuZWRpdG9yU3ByaXRlID0gdGhpcy5hZGQuc3ByaXRlKDAsIDIsICdlZGl0b3JfcG9ydHJhaXRzJywgMCkuc2V0RGlzcGxheVNpemUoNzQsIDc0KTtcbiAgICB0aGlzLmVkaXRvckZyYW1lID0gdGhpcy5hZGRcbiAgICAgIC5jb250YWluZXIoMCwgMCwgW21vbml0b3JCZXplbCwgdGhpcy5lZGl0b3JTcHJpdGVdKVxuICAgICAgLnNldERlcHRoKDMxKTtcblxuICAgIC8vIEVkaXRvcmlhbCBmZWVkYmFjayBiYW5uZXJcbiAgICB0aGlzLmZlZWRiYWNrQWNjZW50ID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgNSwgNjYsIENPTE9SX1RFQUwpXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgzMSk7XG4gICAgdGhpcy5mZWVkYmFja1RpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdERVNLIFJFQURZIFx1MjAxNCBCSUFTLURFVEVDVE9SIEFDVElWRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzJkZDRiZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldERlcHRoKDMxKTtcbiAgICB0aGlzLmZlZWRiYWNrQm9keSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU2NhbiB3b3JkcyBmb3IgZmFjdHMgKHRlYWwpIG9yIG9waW5pb25zIChhbWJlciksIHRoZW4gcm91dGUgdG8gdGhlIG1hdGNoaW5nIGNodXRlLicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjZTJlOGYwJyxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IDUyMCB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXREZXB0aCgzMSk7XG5cbiAgICAvLyBGbGlwIExldmVyIHRhY3RpbGUgYnV0dG9uIChncmVhdCBmb3IgbW9iaWxlICYgcXVpY2sgY2xpY2tzKVxuICAgIHRoaXMuZmxpcEJ0bkJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMTM0LCA3MiwgMHgwYjJhMmQpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgQ09MT1JfVEVBTClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgY29uc3QgZmxpcExhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xNCwgJ0ZMSVAgR0FURScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y4ZmFmYycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuZmxpcEJ0blN1YiA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAxMCwgJ1x1MjVCMiBORVdTIFdJUkUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMyZGQ0YmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmZsaXBCdG4gPSB0aGlzLmFkZFxuICAgICAgLmNvbnRhaW5lcigwLCAwLCBbdGhpcy5mbGlwQnRuQmcsIGZsaXBMYWJlbCwgdGhpcy5mbGlwQnRuU3ViXSlcbiAgICAgIC5zZXREZXB0aCgzMik7XG4gICAgdGhpcy5mbGlwQnRuQmcub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHRoaXMuZmxpcEdhdGUoKTtcbiAgICB9KTtcblxuICAgIC8vIEZhY3QtQ2hlY2sgU3RhbXAgYnV0dG9uXG4gICAgdGhpcy5zdGFtcEJ0bkJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMTY4LCA3MiwgMHgwZDI4MWYpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgQ09MT1JfR1JFRU4pXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMuc3RhbXBJY29uID0gdGhpcy5hZGQuaW1hZ2UoLTU0LCAtMiwgJ2ZhY3Rfc3RhbXAnKS5zZXREaXNwbGF5U2l6ZSg1MCwgNTApO1xuICAgIGNvbnN0IHN0YW1wVGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoLTE4LCAtMjIsICdGQUNUIFNUQU1QJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjNGFkZTgwJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgdGhpcy5zdGFtcENoYXJnZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoLTE4LCAtMiwgdGhpcy5pc1RvdWNoRGV2aWNlID8gJ1JFQURZIScgOiAnUkVBRFkgW0ZdJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjhmYWZjJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgY29uc3QgY2hhcmdlVHJhY2sgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMjYsIDIwLCA4OCwgOCwgMHgxZTI5M2IpLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuc3RhbXBDaGFyZ2VCYXIgPSB0aGlzLmFkZC5yZWN0YW5nbGUoLTE4LCAyMCwgODgsIDgsIENPTE9SX0dSRUVOKS5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMuc3RhbXBCdG4gPSB0aGlzLmFkZFxuICAgICAgLmNvbnRhaW5lcigwLCAwLCBbXG4gICAgICAgIHRoaXMuc3RhbXBCdG5CZyxcbiAgICAgICAgdGhpcy5zdGFtcEljb24sXG4gICAgICAgIHN0YW1wVGl0bGUsXG4gICAgICAgIHRoaXMuc3RhbXBDaGFyZ2VUZXh0LFxuICAgICAgICBjaGFyZ2VUcmFjayxcbiAgICAgICAgdGhpcy5zdGFtcENoYXJnZUJhcixcbiAgICAgIF0pXG4gICAgICAuc2V0RGVwdGgoMzIpO1xuICAgIHRoaXMuc3RhbXBCdG5CZy5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy51c2VTdGFtcCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEZ4T2JqZWN0cygpOiB2b2lkIHtcbiAgICAvLyBTdWJ0bGUgQmlhcy1EZXRlY3RvciBMZW5zIHJpbmcgZm9sbG93aW5nIHBvaW50ZXIgb3ZlciBjb252ZXlvclxuICAgIHRoaXMubGVuc1JpbmcgPSB0aGlzLmFkZFxuICAgICAgLmNpcmNsZSgtMTAwLCAtMTAwLCAyMCwgQ09MT1JfVEVBTF9CUklHSFQsIDAuMDgpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgQ09MT1JfVEVBTF9CUklHSFQsIDAuNjUpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5meExheWVyLmFkZCh0aGlzLmxlbnNSaW5nKTtcblxuICAgIC8vIEZ1bGwtc2NyZWVuIGZsYXNoIG92ZXJsYXkgZm9yIGdyZWVuIGNvcnJlY3QgZmxhc2ggLyByZWQgbWlzdGFrZSBmbGFzaFxuICAgIHRoaXMuc2NyZWVuRmxhc2ggPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCAxMjgwLCA3MjAsIENPTE9SX0dSRUVOLCAwKVxuICAgICAgLnNldE9yaWdpbigwKVxuICAgICAgLnNldERlcHRoKDQ1KTtcblxuICAgIC8vIEFuaW1hdGVkIHJ1YmJlciBzdGFtcCB0aGF0IHNsYW1zIG9udG8gc3RhbXBlZCBzdHJpcHNcbiAgICB0aGlzLmZseWluZ1N0YW1wID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgtMjAwLCAtMjAwLCAnZmFjdF9zdGFtcCcpXG4gICAgICAuc2V0RGlzcGxheVNpemUoMTEwLCAxMTApXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5meExheWVyLmFkZCh0aGlzLmZseWluZ1N0YW1wKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZElucHV0cygpOiB2b2lkIHtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5pc1RvdWNoRGV2aWNlKSB7XG4gICAgICAgIHRoaXMubGVuc1Jpbmcuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IG9uQmVsdCA9XG4gICAgICAgIHBvaW50ZXIueSA+PSB0aGlzLmJlbHRZIC0gdGhpcy5iZWx0SCAqIDAuNiAmJlxuICAgICAgICBwb2ludGVyLnkgPD0gdGhpcy5iZWx0WSArIHRoaXMuYmVsdEggKiAwLjYgJiZcbiAgICAgICAgcG9pbnRlci54IDwgdGhpcy5nYXRlWDtcbiAgICAgIHRoaXMubGVuc1Jpbmcuc2V0VmlzaWJsZShvbkJlbHQpO1xuICAgICAgaWYgKG9uQmVsdCkge1xuICAgICAgICB0aGlzLmxlbnNSaW5nLnNldFBvc2l0aW9uKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duJywgKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgaWYgKGV2LmNvZGUgPT09ICdFbnRlcicgfHwgZXYuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zdGFydFNoaWZ0KCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoZXYuY29kZSA9PT0gJ0tleVAnIHx8IGV2LmNvZGUgPT09ICdFc2NhcGUnKSB7XG4gICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB0aGlzLnBhdXNlR2FtZSgpO1xuICAgICAgICBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BhdXNlZCcpIHRoaXMucmVzdW1lR2FtZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmIChldi5jb2RlID09PSAnS2V5TScpIHtcbiAgICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmhvb2tzPy5zb3VuZC50b2dnbGVNdXRlKCkgPz8gZmFsc2U7XG4gICAgICAgIHRoaXMucmVmcmVzaE11dGVJY29uKG11dGVkKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgICBpZiAoZXYuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmZsaXBHYXRlKCk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdBcnJvd1VwJyB8fCBldi5jb2RlID09PSAnS2V5VycpIHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5mbGlwR2F0ZSgnZmFjdCcpO1xuICAgICAgfSBlbHNlIGlmIChldi5jb2RlID09PSAnQXJyb3dEb3duJyB8fCBldi5jb2RlID09PSAnS2V5UycpIHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5mbGlwR2F0ZSgnb3BpbmlvbicpO1xuICAgICAgfSBlbHNlIGlmIChldi5jb2RlID09PSAnS2V5WCcpIHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zcGxpdEZyb250TWl4ZWQoKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYuY29kZSA9PT0gJ0tleUYnKSB7XG4gICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMudXNlU3RhbXAoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKTogdm9pZCB7XG4gICAgdGhpcy5sYXlvdXRTY2VuZShnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0U2NlbmUodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnZpZXdXID0gTWF0aC5tYXgoMzIwLCB3KTtcbiAgICB0aGlzLnZpZXdIID0gTWF0aC5tYXgoMzAwLCBoKTtcbiAgICB0aGlzLmlzQ29tcGFjdCA9IHRoaXMudmlld0ggPCA0NjAgfHwgdGhpcy52aWV3VyA8IDg2MDtcblxuICAgIHRoaXMudG9wQmFySCA9IHRoaXMuaXNDb21wYWN0ID8gNDYgOiA1ODtcbiAgICB0aGlzLmJvdHRvbUJhckggPSB0aGlzLmlzQ29tcGFjdCA/IDg0IDogMTA4O1xuXG4gICAgY29uc3QgcGxheVRvcCA9IHRoaXMudG9wQmFySDtcbiAgICBjb25zdCBwbGF5SCA9IHRoaXMudmlld0ggLSB0aGlzLnRvcEJhckggLSB0aGlzLmJvdHRvbUJhckg7XG4gICAgdGhpcy5iZWx0WSA9IHBsYXlUb3AgKyBwbGF5SCAqIDAuNTtcbiAgICB0aGlzLmJlbHRIID0gTWF0aC5taW4odGhpcy5pc0NvbXBhY3QgPyAxMTQgOiAxNTgsIE1hdGgubWF4KDk2LCBwbGF5SCAqIDAuNDIpKTtcblxuICAgIGNvbnN0IGNodXRlQ29sVyA9IHRoaXMuaXNDb21wYWN0ID8gTWF0aC5taW4oMTc2LCB0aGlzLnZpZXdXICogMC4yNSkgOiBNYXRoLm1pbigyMTgsIHRoaXMudmlld1cgKiAwLjIpO1xuICAgIHRoaXMuZ2F0ZVggPSB0aGlzLnZpZXdXIC0gY2h1dGVDb2xXIC0gKHRoaXMuaXNDb21wYWN0ID8gNTQgOiA4NCk7XG4gICAgdGhpcy5jaHV0ZVggPSB0aGlzLnZpZXdXIC0gY2h1dGVDb2xXICogMC41MiAtIDEyO1xuICAgIGNvbnN0IGNodXRlU3ByZWFkID0gTWF0aC5taW4ocGxheUggKiAwLjMsIHRoaXMuaXNDb21wYWN0ID8gNzQgOiAxMTgpO1xuICAgIHRoaXMuZmFjdENodXRlWSA9IHRoaXMuYmVsdFkgLSBjaHV0ZVNwcmVhZDtcbiAgICB0aGlzLm9waW5pb25DaHV0ZVkgPSB0aGlzLmJlbHRZICsgY2h1dGVTcHJlYWQ7XG5cbiAgICAvLyBDb3ZlciBiYWNrZ3JvdW5kXG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHRoaXMudmlld1cgLyAyMDQ4LCB0aGlzLnZpZXdIIC8gMTAyNCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHRoaXMudmlld1cgKiAwLjUsIHRoaXMudmlld0ggKiAwLjUpLnNldFNjYWxlKGJnU2NhbGUpO1xuICAgIHRoaXMuYmdTY3JpbS5zZXRTaXplKHRoaXMudmlld1csIHRoaXMudmlld0gpO1xuICAgIHRoaXMuc2NyZWVuRmxhc2guc2V0U2l6ZSh0aGlzLnZpZXdXLCB0aGlzLnZpZXdIKTtcblxuICAgIC8vIENvbnZleW9yIGJlbHQgVGlsZVNwcml0ZVxuICAgIGNvbnN0IGJlbHRUaWxlU2NhbGUgPSB0aGlzLmJlbHRIIC8gMTAyNDtcbiAgICB0aGlzLmNvbnZleW9yVGlsZVxuICAgICAgLnNldFBvc2l0aW9uKDAsIHRoaXMuYmVsdFkpXG4gICAgICAuc2V0U2l6ZSh0aGlzLmdhdGVYICsgMTAsIHRoaXMuYmVsdEgpXG4gICAgICAuc2V0VGlsZVNjYWxlKGJlbHRUaWxlU2NhbGUsIGJlbHRUaWxlU2NhbGUpO1xuXG4gICAgLy8gQmVsdCBzaWRlIHRyaW0gJiBmZWVkIHNsb3RcbiAgICB0aGlzLmJlbHRGcmFtZUdmeC5jbGVhcigpO1xuICAgIHRoaXMuYmVsdEZyYW1lR2Z4LmZpbGxTdHlsZSgweDBmMTcyYSwgMC45NSk7XG4gICAgdGhpcy5iZWx0RnJhbWVHZnguZmlsbFJlY3QoMCwgdGhpcy5iZWx0WSAtIHRoaXMuYmVsdEggKiAwLjUgLSA4LCB0aGlzLmdhdGVYICsgMTAsIDgpO1xuICAgIHRoaXMuYmVsdEZyYW1lR2Z4LmZpbGxSZWN0KDAsIHRoaXMuYmVsdFkgKyB0aGlzLmJlbHRIICogMC41LCB0aGlzLmdhdGVYICsgMTAsIDgpO1xuICAgIHRoaXMuYmVsdEZyYW1lR2Z4LmxpbmVTdHlsZSgyLCAweDMzNDE1NSwgMSk7XG4gICAgdGhpcy5iZWx0RnJhbWVHZnguc3Ryb2tlUmVjdCgwLCB0aGlzLmJlbHRZIC0gdGhpcy5iZWx0SCAqIDAuNSAtIDgsIHRoaXMuZ2F0ZVggKyAxMCwgdGhpcy5iZWx0SCArIDE2KTtcblxuICAgIC8vIERyYXcgWS1qdW5jdGlvbiByYWlscyBjb25uZWN0aW5nIGdhdGVYIHRvIGJvdGggY2h1dGVzXG4gICAgdGhpcy5kcmF3Q2h1dGVSYWlscygpO1xuXG4gICAgLy8gUG9zaXRpb24gY2h1dGVzIGFuZCBkaXZlcnRlciBnYXRlXG4gICAgY29uc3QgY2h1dGVXID0gdGhpcy5pc0NvbXBhY3QgPyBNYXRoLm1pbigxNjAsIGNodXRlQ29sVyAtIDEwKSA6IDE5NjtcbiAgICBjb25zdCBjaHV0ZUggPSB0aGlzLmlzQ29tcGFjdCA/IDY4IDogODg7XG4gICAgdGhpcy5mYWN0Q2h1dGVCZy5zZXRTaXplKGNodXRlVywgY2h1dGVIKTtcbiAgICB0aGlzLm9waW5pb25DaHV0ZUJnLnNldFNpemUoY2h1dGVXLCBjaHV0ZUgpO1xuICAgIHRoaXMuZmFjdENodXRlWm9uZS5zZXRQb3NpdGlvbih0aGlzLmNodXRlWCwgdGhpcy5mYWN0Q2h1dGVZKTtcbiAgICB0aGlzLm9waW5pb25DaHV0ZVpvbmUuc2V0UG9zaXRpb24odGhpcy5jaHV0ZVgsIHRoaXMub3BpbmlvbkNodXRlWSk7XG5cbiAgICB0aGlzLmRpdmVydGVyQXJtLnNldFBvc2l0aW9uKHRoaXMuZ2F0ZVgsIHRoaXMuYmVsdFkpO1xuICAgIHRoaXMubGV2ZXJIYW5kbGUuc2V0UG9zaXRpb24odGhpcy5nYXRlWCwgdGhpcy5iZWx0WSk7XG4gICAgdGhpcy51cGRhdGVHYXRlVmlzdWFscyh0cnVlKTtcblxuICAgIC8vIFRvcCBIVUQgbGF5b3V0IChsZWF2ZSBzYWZlIGxlZnQgbWFyZ2luIG9uIG5hcnJvdy9tb2JpbGUgc2NyZWVucyBmb3IgaG9zdCBQbGF5IG1lbnUpXG4gICAgY29uc3Qgc2FmZUxlZnQgPSB0aGlzLmlzQ29tcGFjdCA/IDYyIDogMjA7XG4gICAgdGhpcy50b3BIdWRCZy5zZXRTaXplKHRoaXMudmlld1csIHRoaXMudG9wQmFySCk7XG4gICAgY29uc3QgdG9wTWlkWSA9IHRoaXMudG9wQmFySCAqIDAuNTtcblxuICAgIHRoaXMuc2NvcmVUZXh0XG4gICAgICAuc2V0Rm9udFNpemUodGhpcy5pc0NvbXBhY3QgPyAnMTRweCcgOiAnMTZweCcpXG4gICAgICAuc2V0UG9zaXRpb24oc2FmZUxlZnQsIHRvcE1pZFkpO1xuICAgIHRoaXMuc3RyZWFrVGV4dFxuICAgICAgLnNldEZvbnRTaXplKHRoaXMuaXNDb21wYWN0ID8gJzEzcHgnIDogJzE0cHgnKVxuICAgICAgLnNldFBvc2l0aW9uKHNhZmVMZWZ0ICsgKHRoaXMuaXNDb21wYWN0ID8gMTE2IDogMTU1KSwgdG9wTWlkWSk7XG4gICAgdGhpcy5zaGlmdFRleHRcbiAgICAgIC5zZXRGb250U2l6ZSh0aGlzLmlzQ29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4JylcbiAgICAgIC5zZXRQb3NpdGlvbih0aGlzLnZpZXdXICogMC41LCB0b3BNaWRZKTtcblxuICAgIGNvbnN0IHJpZ2h0RWRnZSA9IHRoaXMudmlld1cgLSAxNDtcbiAgICB0aGlzLm11dGVCdG4uc2V0UG9zaXRpb24ocmlnaHRFZGdlIC0gMjIsIHRvcE1pZFkpO1xuICAgIHRoaXMucGF1c2VCdG4uc2V0UG9zaXRpb24ocmlnaHRFZGdlIC0gNzQsIHRvcE1pZFkpO1xuXG4gICAgY29uc3QgcmVwQmFyUmlnaHQgPSByaWdodEVkZ2UgLSAxMDg7XG4gICAgY29uc3QgcmVwQmFyVyA9IHRoaXMuaXNDb21wYWN0ID8gOTAgOiAxNDA7XG4gICAgdGhpcy5yZXBMYWJlbFRleHRcbiAgICAgIC5zZXRGb250U2l6ZSh0aGlzLmlzQ29tcGFjdCA/ICcxMnB4JyA6ICcxM3B4JylcbiAgICAgIC5zZXRQb3NpdGlvbihyZXBCYXJSaWdodCAtIHJlcEJhclcgLSAxMCwgdG9wTWlkWSk7XG4gICAgdGhpcy5kcmF3UmVwdXRhdGlvbkJhcihyZXBCYXJSaWdodCAtIHJlcEJhclcsIHRvcE1pZFkgLSA4LCByZXBCYXJXLCAxNik7XG5cbiAgICAvLyBCb3R0b20gRGVzayBCYXIgbGF5b3V0XG4gICAgY29uc3QgYm90dG9tWSA9IHRoaXMudmlld0ggLSB0aGlzLmJvdHRvbUJhckg7XG4gICAgdGhpcy5ib3R0b21IdWRCZy5zZXRQb3NpdGlvbigwLCBib3R0b21ZKS5zZXRTaXplKHRoaXMudmlld1csIHRoaXMuYm90dG9tQmFySCk7XG4gICAgY29uc3QgYm90TWlkWSA9IGJvdHRvbVkgKyB0aGlzLmJvdHRvbUJhckggKiAwLjU7XG5cbiAgICBjb25zdCBlZGl0b3JTY2FsZSA9IHRoaXMuaXNDb21wYWN0ID8gMC43OCA6IDE7XG4gICAgY29uc3QgZWRpdG9yWCA9IDE2ICsgNDIgKiBlZGl0b3JTY2FsZTtcbiAgICB0aGlzLmVkaXRvckZyYW1lLnNldFBvc2l0aW9uKGVkaXRvclgsIGJvdE1pZFkpLnNldFNjYWxlKGVkaXRvclNjYWxlKTtcblxuICAgIGNvbnN0IHN0YW1wVyA9IHRoaXMuaXNDb21wYWN0ID8gMTQ4IDogMTY4O1xuICAgIGNvbnN0IGZsaXBXID0gdGhpcy5pc0NvbXBhY3QgPyAxMTggOiAxMzQ7XG4gICAgY29uc3Qgc3RhbXBYID0gdGhpcy52aWV3VyAtIDE2IC0gc3RhbXBXICogMC41O1xuICAgIGNvbnN0IGZsaXBYID0gc3RhbXBYIC0gc3RhbXBXICogMC41IC0gMTAgLSBmbGlwVyAqIDAuNTtcbiAgICBjb25zdCBidG5TY2FsZSA9IHRoaXMuaXNDb21wYWN0ID8gMC44NiA6IDE7XG5cbiAgICB0aGlzLnN0YW1wQnRuLnNldFBvc2l0aW9uKHN0YW1wWCwgYm90TWlkWSkuc2V0U2NhbGUoYnRuU2NhbGUpO1xuICAgIHRoaXMuZmxpcEJ0bi5zZXRQb3NpdGlvbihmbGlwWCwgYm90TWlkWSkuc2V0U2NhbGUoYnRuU2NhbGUpO1xuXG4gICAgY29uc3QgZmJMZWZ0ID0gZWRpdG9yWCArIDQ4ICogZWRpdG9yU2NhbGUgKyAxMjtcbiAgICBjb25zdCBmYlJpZ2h0ID0gZmxpcFggLSAoZmxpcFcgKiBidG5TY2FsZSkgKiAwLjUgLSAxNDtcbiAgICBjb25zdCBmYldpZHRoID0gTWF0aC5tYXgoMTQwLCBmYlJpZ2h0IC0gZmJMZWZ0KTtcbiAgICB0aGlzLmZlZWRiYWNrQWNjZW50LnNldFBvc2l0aW9uKGZiTGVmdCwgYm90TWlkWSkuc2V0U2l6ZSg0LCB0aGlzLmJvdHRvbUJhckggLSAyOCk7XG4gICAgdGhpcy5mZWVkYmFja1RpdGxlXG4gICAgICAuc2V0Rm9udFNpemUodGhpcy5pc0NvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpXG4gICAgICAuc2V0UG9zaXRpb24oZmJMZWZ0ICsgMTIsIGJvdHRvbVkgKyAodGhpcy5pc0NvbXBhY3QgPyAxMiA6IDE4KSk7XG4gICAgdGhpcy5mZWVkYmFja0JvZHlcbiAgICAgIC5zZXRGb250U2l6ZSh0aGlzLmlzQ29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JylcbiAgICAgIC5zZXRXb3JkV3JhcFdpZHRoKGZiV2lkdGggLSAxNilcbiAgICAgIC5zZXRQb3NpdGlvbihmYkxlZnQgKyAxMiwgYm90dG9tWSArICh0aGlzLmlzQ29tcGFjdCA/IDMwIDogNDApKTtcblxuICAgIC8vIFJlLWNlbnRlciBhbnkgYWN0aXZlIGJlbHQgc3RyaXBzIHZlcnRpY2FsbHlcbiAgICBmb3IgKGNvbnN0IHN0cmlwIG9mIHRoaXMuYWN0aXZlU3RyaXBzKSB7XG4gICAgICBpZiAoc3RyaXAuc3RhdGUgPT09ICdiZWx0Jykge1xuICAgICAgICBzdHJpcC55ID0gdGhpcy5iZWx0WTtcbiAgICAgICAgc3RyaXAuY29udGFpbmVyLnkgPSB0aGlzLmJlbHRZO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NodXRlUmFpbHMoKTogdm9pZCB7XG4gICAgdGhpcy5jaHV0ZUdmeC5jbGVhcigpO1xuICAgIGNvbnN0IGlzRmFjdCA9IHRoaXMuZ2F0ZVRhcmdldCA9PT0gJ2ZhY3QnO1xuXG4gICAgLy8gVG9wIGJyYW5jaCAoRmFjdCAvIFRlYWwpXG4gICAgdGhpcy5jaHV0ZUdmeC5saW5lU3R5bGUoMTgsIDB4MGYxNzJhLCAwLjkpO1xuICAgIHRoaXMuY2h1dGVHZnguYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5jaHV0ZUdmeC5tb3ZlVG8odGhpcy5nYXRlWCwgdGhpcy5iZWx0WSk7XG4gICAgdGhpcy5jaHV0ZUdmeC5saW5lVG8odGhpcy5jaHV0ZVggLSA3MiwgdGhpcy5mYWN0Q2h1dGVZKTtcbiAgICB0aGlzLmNodXRlR2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgIHRoaXMuY2h1dGVHZngubGluZVN0eWxlKDUsIGlzRmFjdCA/IENPTE9SX1RFQUxfQlJJR0hUIDogMHgxZTNhM2EsIGlzRmFjdCA/IDEgOiAwLjY1KTtcbiAgICB0aGlzLmNodXRlR2Z4LmJlZ2luUGF0aCgpO1xuICAgIHRoaXMuY2h1dGVHZngubW92ZVRvKHRoaXMuZ2F0ZVgsIHRoaXMuYmVsdFkpO1xuICAgIHRoaXMuY2h1dGVHZngubGluZVRvKHRoaXMuY2h1dGVYIC0gNzIsIHRoaXMuZmFjdENodXRlWSk7XG4gICAgdGhpcy5jaHV0ZUdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBCb3R0b20gYnJhbmNoIChPcGluaW9uIC8gQW1iZXIpXG4gICAgdGhpcy5jaHV0ZUdmeC5saW5lU3R5bGUoMTgsIDB4MGYxNzJhLCAwLjkpO1xuICAgIHRoaXMuY2h1dGVHZnguYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5jaHV0ZUdmeC5tb3ZlVG8odGhpcy5nYXRlWCwgdGhpcy5iZWx0WSk7XG4gICAgdGhpcy5jaHV0ZUdmeC5saW5lVG8odGhpcy5jaHV0ZVggLSA3MiwgdGhpcy5vcGluaW9uQ2h1dGVZKTtcbiAgICB0aGlzLmNodXRlR2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgIHRoaXMuY2h1dGVHZngubGluZVN0eWxlKDUsICFpc0ZhY3QgPyBDT0xPUl9BTUJFUl9CUklHSFQgOiAweDNiMmMxMiwgIWlzRmFjdCA/IDEgOiAwLjY1KTtcbiAgICB0aGlzLmNodXRlR2Z4LmJlZ2luUGF0aCgpO1xuICAgIHRoaXMuY2h1dGVHZngubW92ZVRvKHRoaXMuZ2F0ZVgsIHRoaXMuYmVsdFkpO1xuICAgIHRoaXMuY2h1dGVHZngubGluZVRvKHRoaXMuY2h1dGVYIC0gNzIsIHRoaXMub3BpbmlvbkNodXRlWSk7XG4gICAgdGhpcy5jaHV0ZUdmeC5zdHJva2VQYXRoKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdSZXB1dGF0aW9uQmFyKHg6IG51bWJlciwgeTogbnVtYmVyLCB3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucmVwQmFyR2Z4LmNsZWFyKCk7XG4gICAgY29uc3Qgc2VnbWVudHMgPSA1O1xuICAgIGNvbnN0IGdhcCA9IDQ7XG4gICAgY29uc3Qgc2VnVyA9ICh3IC0gZ2FwICogKHNlZ21lbnRzIC0gMSkpIC8gc2VnbWVudHM7XG4gICAgY29uc3QgZmlsbGVkID0gTWF0aC5jZWlsKCh0aGlzLnJlcHV0YXRpb24gLyBNQVhfUkVQVVRBVElPTikgKiBzZWdtZW50cyk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHNlZ21lbnRzOyBpKyspIHtcbiAgICAgIGNvbnN0IHN4ID0geCArIGkgKiAoc2VnVyArIGdhcCk7XG4gICAgICBjb25zdCBpc0ZpbGxlZCA9IGkgPCBmaWxsZWQ7XG4gICAgICBsZXQgZmlsbENvbG9yID0gQ09MT1JfVEVBTDtcbiAgICAgIGlmICh0aGlzLnJlcHV0YXRpb24gPD0gMjApIGZpbGxDb2xvciA9IENPTE9SX1JFRDtcbiAgICAgIGVsc2UgaWYgKHRoaXMucmVwdXRhdGlvbiA8PSA0MCkgZmlsbENvbG9yID0gQ09MT1JfQU1CRVI7XG5cbiAgICAgIHRoaXMucmVwQmFyR2Z4LmZpbGxTdHlsZShpc0ZpbGxlZCA/IGZpbGxDb2xvciA6IDB4MWUyOTNiLCAxKTtcbiAgICAgIHRoaXMucmVwQmFyR2Z4LmZpbGxSb3VuZGVkUmVjdChzeCwgeSwgc2VnVywgaCwgMyk7XG4gICAgICB0aGlzLnJlcEJhckdmeC5saW5lU3R5bGUoMSwgaXNGaWxsZWQgPyAweGZmZmZmZiA6IDB4NDc1NTY5LCBpc0ZpbGxlZCA/IDAuMzUgOiAwLjgpO1xuICAgICAgdGhpcy5yZXBCYXJHZnguc3Ryb2tlUm91bmRlZFJlY3Qoc3gsIHksIHNlZ1csIGgsIDMpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaEh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjb3JlVGV4dC5zZXRUZXh0KGBTQ09SRSAke3RoaXMuc2NvcmV9YCk7XG4gICAgY29uc3QgbXVsdCA9IHRoaXMuZ2V0U3RyZWFrTXVsdGlwbGllcigpO1xuICAgIHRoaXMuc3RyZWFrVGV4dC5zZXRUZXh0KG11bHQgPiAxID8gYFNUUkVBSyAke3RoaXMuc3RyZWFrfSAoXHUwMEQ3JHttdWx0fSlgIDogYFNUUkVBSyAke3RoaXMuc3RyZWFrfWApO1xuICAgIHRoaXMuc2hpZnRUZXh0LnNldFRleHQoZ2V0U2hpZnRDb25maWcodGhpcy5zaGlmdCkudGl0bGUpO1xuICAgIHRoaXMucmVwTGFiZWxUZXh0LnNldFRleHQoYFJFUCAke3RoaXMucmVwdXRhdGlvbn0lYCk7XG5cbiAgICBjb25zdCByaWdodEVkZ2UgPSB0aGlzLnZpZXdXIC0gMTQ7XG4gICAgY29uc3QgcmVwQmFyUmlnaHQgPSByaWdodEVkZ2UgLSAxMDg7XG4gICAgY29uc3QgcmVwQmFyVyA9IHRoaXMuaXNDb21wYWN0ID8gOTAgOiAxNDA7XG4gICAgdGhpcy5kcmF3UmVwdXRhdGlvbkJhcihyZXBCYXJSaWdodCAtIHJlcEJhclcsIHRoaXMudG9wQmFySCAqIDAuNSAtIDgsIHJlcEJhclcsIDE2KTtcblxuICAgIC8vIFN0YW1wIGJ1dHRvbiB2aXN1YWwgc3RhdGVcbiAgICBjb25zdCByZWFkeSA9IHRoaXMuc3RhbXBDaGFyZ2UgPj0gMTAwO1xuICAgIGNvbnN0IHBjdCA9IE1hdGgubWluKDEwMCwgTWF0aC5tYXgoMCwgdGhpcy5zdGFtcENoYXJnZSkpO1xuICAgIHRoaXMuc3RhbXBDaGFyZ2VCYXIuc2V0U2l6ZSg4OCAqIChwY3QgLyAxMDApLCA4KTtcbiAgICB0aGlzLnN0YW1wQ2hhcmdlQmFyLnNldEZpbGxTdHlsZShyZWFkeSA/IENPTE9SX0dSRUVOIDogQ09MT1JfVEVBTCk7XG4gICAgdGhpcy5zdGFtcEJ0bkJnLnNldFN0cm9rZVN0eWxlKHJlYWR5ID8gMyA6IDIsIHJlYWR5ID8gQ09MT1JfR1JFRU4gOiAweDMzNDE1NSk7XG4gICAgdGhpcy5zdGFtcEJ0bkJnLnNldEZpbGxTdHlsZShyZWFkeSA/IDB4MGQyZjIyIDogMHgxNjIxMzMpO1xuICAgIHRoaXMuc3RhbXBDaGFyZ2VUZXh0LnNldFRleHQoXG4gICAgICByZWFkeSA/ICh0aGlzLmlzVG91Y2hEZXZpY2UgPyAnVEFQIFRPIFNUQU1QIScgOiAnUkVBRFkgW0ZdJykgOiBgJHtNYXRoLmZsb29yKHBjdCl9JSBDSEFSR0VEYFxuICAgICk7XG5cbiAgICBpZiAocmVhZHkgJiYgIXRoaXMuc3RhbXBQdWxzZVR3ZWVuKSB7XG4gICAgICB0aGlzLnN0YW1wUHVsc2VUd2VlbiA9IHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRoaXMuc3RhbXBJY29uLFxuICAgICAgICBzY2FsZVg6IDAuMjIsXG4gICAgICAgIHNjYWxlWTogMC4yMixcbiAgICAgICAgZHVyYXRpb246IDQyMCxcbiAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgcmVwZWF0OiAtMSxcbiAgICAgICAgZWFzZTogJ1NpbmUuZWFzZUluT3V0JyxcbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAoIXJlYWR5ICYmIHRoaXMuc3RhbXBQdWxzZVR3ZWVuKSB7XG4gICAgICB0aGlzLnN0YW1wUHVsc2VUd2Vlbi5zdG9wKCk7XG4gICAgICB0aGlzLnN0YW1wUHVsc2VUd2VlbiA9IHVuZGVmaW5lZDtcbiAgICAgIHRoaXMuc3RhbXBJY29uLnNldERpc3BsYXlTaXplKDUwLCA1MCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoTXV0ZUljb24obXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVCdG5MYWJlbC5zZXRUZXh0KG11dGVkID8gJ01VVEUnIDogJ1NGWCcpO1xuICAgIHRoaXMubXV0ZUJ0bkxhYmVsLnNldENvbG9yKG11dGVkID8gJyNmODcxNzEnIDogJyMyZGQ0YmYnKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0RmVlZGJhY2sodGl0bGU6IHN0cmluZywgYm9keTogc3RyaW5nLCBhY2NlbnRDb2xvcjogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5mZWVkYmFja1RpdGxlLnNldFRleHQodGl0bGUpO1xuICAgIHRoaXMuZmVlZGJhY2tUaXRsZS5zZXRDb2xvcihcbiAgICAgIGFjY2VudENvbG9yID09PSBDT0xPUl9SRURcbiAgICAgICAgPyAnI2Y4NzE3MSdcbiAgICAgICAgOiBhY2NlbnRDb2xvciA9PT0gQ09MT1JfQU1CRVJcbiAgICAgICAgPyAnI2ZiYmYyNCdcbiAgICAgICAgOiBhY2NlbnRDb2xvciA9PT0gQ09MT1JfR1JFRU5cbiAgICAgICAgPyAnIzRhZGU4MCdcbiAgICAgICAgOiAnIzJkZDRiZidcbiAgICApO1xuICAgIHRoaXMuZmVlZGJhY2tCb2R5LnNldFRleHQoYm9keSk7XG4gICAgdGhpcy5mZWVkYmFja0FjY2VudC5zZXRGaWxsU3R5bGUoYWNjZW50Q29sb3IpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRFZGl0b3JFeHByZXNzaW9uKGZyYW1lOiAwIHwgMSB8IDIgfCAzLCBob2xkTXMgPSAxMTAwKTogdm9pZCB7XG4gICAgdGhpcy5lZGl0b3JTcHJpdGUuc2V0RnJhbWUoZnJhbWUpO1xuICAgIGlmICh0aGlzLmVkaXRvclJldmVydEV2ZW50KSB7XG4gICAgICB0aGlzLmVkaXRvclJldmVydEV2ZW50LnJlbW92ZShmYWxzZSk7XG4gICAgfVxuICAgIGlmIChmcmFtZSAhPT0gMCkge1xuICAgICAgdGhpcy5lZGl0b3JSZXZlcnRFdmVudCA9IHRoaXMudGltZS5kZWxheWVkQ2FsbChob2xkTXMsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuZWRpdG9yU3ByaXRlICYmIHRoaXMuZWRpdG9yU3ByaXRlLmFjdGl2ZSkge1xuICAgICAgICAgIHRoaXMuZWRpdG9yU3ByaXRlLnNldEZyYW1lKDApO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldFN0cmVha011bHRpcGxpZXIoKTogbnVtYmVyIHtcbiAgICBpZiAodGhpcy5zdHJlYWsgPj0gMTApIHJldHVybiAzO1xuICAgIGlmICh0aGlzLnN0cmVhayA+PSA1KSByZXR1cm4gMjtcbiAgICByZXR1cm4gMTtcbiAgfVxuXG4gIC8vIC0tLSBQdWJsaWMgQ29udHJvbCBNZXRob2RzIC0tLVxuXG4gIHB1YmxpYyBzdGFydFNoaWZ0KCk6IHZvaWQge1xuICAgIHRoaXMuaG9va3M/LnNvdW5kLnVubG9ja0FuZFN0YXJ0KCk7XG4gICAgdGhpcy5jbGVhckFsbFN0cmlwcygpO1xuXG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuYmVzdFN0cmVha1J1biA9IDA7XG4gICAgdGhpcy5yZXB1dGF0aW9uID0gTUFYX1JFUFVUQVRJT047XG4gICAgdGhpcy5zaGlmdCA9IDE7XG4gICAgdGhpcy5zb3J0ZWRDb3VudCA9IDA7XG4gICAgdGhpcy5jb3JyZWN0Q291bnQgPSAwO1xuICAgIHRoaXMuZ2F0ZVRhcmdldCA9ICdmYWN0JztcbiAgICB0aGlzLnN0YW1wQ2hhcmdlID0gMTAwO1xuICAgIHRoaXMuc3Bhd25UaW1lciA9IDAuMzU7XG4gICAgdGhpcy5zcGF3bmVkQ291bnRlciA9IDA7XG4gICAgdGhpcy5yZWNlbnRJZHMgPSBbXTtcblxuICAgIHRoaXMudXBkYXRlR2F0ZVZpc3VhbHModHJ1ZSk7XG4gICAgdGhpcy5zZXRFZGl0b3JFeHByZXNzaW9uKDApO1xuICAgIHRoaXMuc2V0RmVlZGJhY2soXG4gICAgICAnU0hJRlQgMSBTVEFSVEVEIFx1MjAxNCBNT1JOSU5HIFdJUkUnLFxuICAgICAgJ1JvdXRlIHZlcmlmaWFibGUgZmFjdHMgdG8gTkVXUyBXSVJFICh0ZWFsKSBhbmQgc3ViamVjdGl2ZSBqdWRnbWVudHMgdG8gT1AtRUQgREVTSyAoYW1iZXIpLicsXG4gICAgICBDT0xPUl9URUFMXG4gICAgKTtcbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICB0aGlzLmhvb2tzPy5zb3VuZC5zZXRDb252ZXlvckh1bSh0cnVlKTtcbiAgICB0aGlzLmhvb2tzPy5vblNjcmVlbkNoYW5nZSgncGxheWluZycpO1xuXG4gICAgLy8gU3Bhd24gdGhlIGZpcnN0IGhlYWRsaW5lIGltbWVkaWF0ZWx5IHNvIGdhbWVwbGF5IHN0YXJ0cyByaWdodCBhd2F5XG4gICAgdGhpcy5zcGF3bk5leHRTZW50ZW5jZSgpO1xuICB9XG5cbiAgcHVibGljIHBhdXNlR2FtZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BhdXNlZCc7XG4gICAgdGhpcy5ob29rcz8uc291bmQuc2V0Q29udmV5b3JIdW0oZmFsc2UpO1xuICAgIHRoaXMuaG9va3M/Lm9uU2NyZWVuQ2hhbmdlKCdwYXVzZWQnKTtcbiAgfVxuXG4gIHB1YmxpYyByZXN1bWVHYW1lKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BhdXNlZCcpIHJldHVybjtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmhvb2tzPy5zb3VuZC5zZXRDb252ZXlvckh1bSh0cnVlKTtcbiAgICB0aGlzLmhvb2tzPy5vblNjcmVlbkNoYW5nZSgncGxheWluZycpO1xuICB9XG5cbiAgcHVibGljIGZsaXBHYXRlKHRhcmdldD86IFJvdXRlVGFyZ2V0KTogdm9pZCB7XG4gICAgY29uc3QgbmV4dDogUm91dGVUYXJnZXQgPSB0YXJnZXQgPz8gKHRoaXMuZ2F0ZVRhcmdldCA9PT0gJ2ZhY3QnID8gJ29waW5pb24nIDogJ2ZhY3QnKTtcbiAgICBpZiAobmV4dCA9PT0gdGhpcy5nYXRlVGFyZ2V0ICYmIHRhcmdldCAhPT0gdW5kZWZpbmVkKSByZXR1cm47XG4gICAgdGhpcy5nYXRlVGFyZ2V0ID0gbmV4dDtcbiAgICB0aGlzLmhvb2tzPy5zb3VuZC5wbGF5U2Z4KCdsZXZlcl9mbGlwJywgeyB2b2x1bWU6IDAuNzUsIGppdHRlcjogMC4wNiB9KTtcbiAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDEwKTtcbiAgICB0aGlzLnVwZGF0ZUdhdGVWaXN1YWxzKGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlR2F0ZVZpc3VhbHMoaW5zdGFudDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGlzRmFjdCA9IHRoaXMuZ2F0ZVRhcmdldCA9PT0gJ2ZhY3QnO1xuICAgIGNvbnN0IHRhcmdldEFuZ2xlID0gaXNGYWN0ID8gLTM0IDogMzQ7XG5cbiAgICBpZiAoaW5zdGFudCkge1xuICAgICAgdGhpcy5kaXZlcnRlckFybS5zZXRBbmdsZSh0YXJnZXRBbmdsZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRoaXMuZGl2ZXJ0ZXJBcm0sXG4gICAgICAgIGFuZ2xlOiB0YXJnZXRBbmdsZSxcbiAgICAgICAgZHVyYXRpb246IDEyMCxcbiAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBjb25zdCBzdHJpcGUgPSB0aGlzLmRpdmVydGVyQXJtLmdldERhdGEoJ3N0cmlwZScpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGUgfCB1bmRlZmluZWQ7XG4gICAgaWYgKHN0cmlwZSkge1xuICAgICAgc3RyaXBlLnNldEZpbGxTdHlsZShpc0ZhY3QgPyBDT0xPUl9URUFMX0JSSUdIVCA6IENPTE9SX0FNQkVSX0JSSUdIVCk7XG4gICAgfVxuXG4gICAgdGhpcy5mYWN0Q2h1dGVCZy5zZXRTdHJva2VTdHlsZShpc0ZhY3QgPyA0IDogMiwgaXNGYWN0ID8gQ09MT1JfVEVBTF9CUklHSFQgOiAweDFlM2EzYSk7XG4gICAgdGhpcy5mYWN0Q2h1dGVCZy5zZXRGaWxsU3R5bGUoaXNGYWN0ID8gMHgwZjNiM2UgOiAweDBiMWYyNCwgMC45NSk7XG4gICAgdGhpcy5mYWN0Q2h1dGVBcnJvdy5zZXRUZXh0KGlzRmFjdCA/ICdcdTI1QjZcdTI1QjYgQUNUSVZFIFJPVVRFJyA6ICdUQVAgVE8gUk9VVEUnKTtcbiAgICB0aGlzLmZhY3RDaHV0ZUFycm93LnNldENvbG9yKGlzRmFjdCA/ICcjMmRkNGJmJyA6ICcjNjQ3NDhiJyk7XG5cbiAgICB0aGlzLm9waW5pb25DaHV0ZUJnLnNldFN0cm9rZVN0eWxlKCFpc0ZhY3QgPyA0IDogMiwgIWlzRmFjdCA/IENPTE9SX0FNQkVSX0JSSUdIVCA6IDB4NDIzMDE1KTtcbiAgICB0aGlzLm9waW5pb25DaHV0ZUJnLnNldEZpbGxTdHlsZSghaXNGYWN0ID8gMHgzYjI2MGMgOiAweDFmMTgwZSwgMC45NSk7XG4gICAgdGhpcy5vcGluaW9uQ2h1dGVBcnJvdy5zZXRUZXh0KCFpc0ZhY3QgPyAnXHUyNUI2XHUyNUI2IEFDVElWRSBST1VURScgOiAnVEFQIFRPIFJPVVRFJyk7XG4gICAgdGhpcy5vcGluaW9uQ2h1dGVBcnJvdy5zZXRDb2xvcighaXNGYWN0ID8gJyNmYmJmMjQnIDogJyM2NDc0OGInKTtcblxuICAgIHRoaXMuZmxpcEJ0bkJnLnNldFN0cm9rZVN0eWxlKDIsIGlzRmFjdCA/IENPTE9SX1RFQUxfQlJJR0hUIDogQ09MT1JfQU1CRVJfQlJJR0hUKTtcbiAgICB0aGlzLmZsaXBCdG5CZy5zZXRGaWxsU3R5bGUoaXNGYWN0ID8gMHgwYjJhMmQgOiAweDJjMWQwYik7XG4gICAgdGhpcy5mbGlwQnRuU3ViLnNldFRleHQoaXNGYWN0ID8gJ1x1MjVCMiBORVdTIFdJUkUnIDogJ1x1MjVCQyBPUC1FRCBERVNLJyk7XG4gICAgdGhpcy5mbGlwQnRuU3ViLnNldENvbG9yKGlzRmFjdCA/ICcjMmRkNGJmJyA6ICcjZmJiZjI0Jyk7XG5cbiAgICB0aGlzLmRyYXdDaHV0ZVJhaWxzKCk7XG4gIH1cblxuICBwdWJsaWMgc3BsaXRGcm9udE1peGVkKCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgbWl4ZWRTdHJpcHMgPSB0aGlzLmFjdGl2ZVN0cmlwc1xuICAgICAgLmZpbHRlcigocykgPT4gcy5zdGF0ZSA9PT0gJ2JlbHQnICYmIHMua2luZCA9PT0gJ21peGVkJyAmJiBzLm1peGVkU3BlYylcbiAgICAgIC5zb3J0KChhLCBiKSA9PiBiLnggLSBhLngpO1xuICAgIGlmIChtaXhlZFN0cmlwcy5sZW5ndGggPT09IDApIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLnNwbGl0U3RyaXAobWl4ZWRTdHJpcHNbMF0pO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHVzZVN0YW1wKCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMuc3RhbXBDaGFyZ2UgPCAxMDApIHJldHVybiBmYWxzZTtcblxuICAgIGNvbnN0IGJlbHRTdHJpcHMgPSB0aGlzLmFjdGl2ZVN0cmlwcy5maWx0ZXIoKHMpID0+IHMuc3RhdGUgPT09ICdiZWx0Jyk7XG4gICAgaWYgKGJlbHRTdHJpcHMubGVuZ3RoID09PSAwKSByZXR1cm4gZmFsc2U7XG5cbiAgICAvLyBQcmVmZXIgYSBnbG93aW5nIHByaW9yaXR5IHN0cmlwLCBvdGhlcndpc2Ugc3RhbXAgdGhlIGZyb250bW9zdCBzdHJpcFxuICAgIGNvbnN0IHByaW9yaXR5U3RyaXBzID0gYmVsdFN0cmlwcy5maWx0ZXIoKHMpID0+IHMucHJpb3JpdHkpLnNvcnQoKGEsIGIpID0+IGIueCAtIGEueCk7XG4gICAgY29uc3QgdGFyZ2V0ID0gcHJpb3JpdHlTdHJpcHNbMF0gPz8gYmVsdFN0cmlwcy5zb3J0KChhLCBiKSA9PiBiLnggLSBhLngpWzBdO1xuICAgIGlmICghdGFyZ2V0KSByZXR1cm4gZmFsc2U7XG5cbiAgICB0aGlzLnN0YW1wQ2hhcmdlID0gMDtcbiAgICB0YXJnZXQuc3RhdGUgPSAnc3RhbXBlZCc7XG5cbiAgICBjb25zdCBib251cyA9IHRhcmdldC5wcmlvcml0eSA/IDE1MCA6IDEwMDtcbiAgICBjb25zdCBwdHMgPSBib251cyAqIHRoaXMuZ2V0U3RyZWFrTXVsdGlwbGllcigpO1xuICAgIHRoaXMuc2NvcmUgKz0gcHRzO1xuICAgIHRoaXMuc29ydGVkQ291bnQgKz0gMTtcbiAgICB0aGlzLmNvcnJlY3RDb3VudCArPSAxO1xuICAgIHRoaXMuc3RyZWFrICs9IDE7XG4gICAgdGhpcy5iZXN0U3RyZWFrUnVuID0gTWF0aC5tYXgodGhpcy5iZXN0U3RyZWFrUnVuLCB0aGlzLnN0cmVhayk7XG5cbiAgICB0aGlzLmhvb2tzPy5zb3VuZC5wbGF5U2Z4KCdzdGFtcF90aHVkJywgeyB2b2x1bWU6IDAuOSB9KTtcbiAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKFsxNSwgMjUsIDIwXSk7XG4gICAgdGhpcy50cmlnZ2VyRmxhc2goQ09MT1JfR1JFRU4sIDAuMjQpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE1MCwgMC4wMDUpO1xuICAgIHRoaXMuc2V0RWRpdG9yRXhwcmVzc2lvbigzLCAxMzAwKTtcbiAgICB0aGlzLnNldEZlZWRiYWNrKFxuICAgICAgdGFyZ2V0LnByaW9yaXR5ID8gJ1BSSU9SSVRZIFZFUklGSUVEISAoKzE1MCBCQVNFKScgOiAnRkFDVC1DSEVDSyBTVEFNUEVEIScsXG4gICAgICBgSW5zdGFudCB2ZXJpZmljYXRpb24gY2xlYXJlZCBcIiR7dGFyZ2V0LmtpbmQudG9VcHBlckNhc2UoKX1cIiBzdHJpcCBjbGVhbmx5LmAsXG4gICAgICBDT0xPUl9HUkVFTlxuICAgICk7XG5cbiAgICAvLyBTdGFtcCBzbGFtIGFuaW1hdGlvblxuICAgIHRoaXMuZmx5aW5nU3RhbXBcbiAgICAgIC5zZXRQb3NpdGlvbih0YXJnZXQueCwgdGFyZ2V0LnkgLSA4MClcbiAgICAgIC5zZXRTY2FsZSgwLjU1KVxuICAgICAgLnNldEFscGhhKDEpXG4gICAgICAuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLmZseWluZ1N0YW1wLFxuICAgICAgeTogdGFyZ2V0LnkgLSA2LFxuICAgICAgc2NhbGVYOiAwLjQyLFxuICAgICAgc2NhbGVZOiAwLjQyLFxuICAgICAgZHVyYXRpb246IDExMCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlSW4nLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHRhcmdldC54LCB0YXJnZXQueSAtIDI2LCBgVkVSSUZJRUQhICske3B0c31gLCAnIzRhZGU4MCcsICcxOHB4Jyk7XG4gICAgICAgIHRoaXMuc3Bhd25Db25mZXR0aSh0YXJnZXQueCwgdGFyZ2V0LnksIENPTE9SX0dSRUVOLCAxNCk7XG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogdGhpcy5mbHlpbmdTdGFtcCxcbiAgICAgICAgICB5OiB0YXJnZXQueSAtIDU0LFxuICAgICAgICAgIGFscGhhOiAwLFxuICAgICAgICAgIGR1cmF0aW9uOiAyNDAsXG4gICAgICAgICAgZGVsYXk6IDE0MCxcbiAgICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0aGlzLmZseWluZ1N0YW1wLnNldFZpc2libGUoZmFsc2UpLFxuICAgICAgICB9KTtcbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGFyZ2V0LmNvbnRhaW5lcixcbiAgICAgIHNjYWxlWDogMS4wOCxcbiAgICAgIHNjYWxlWTogMC44OCxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDMyMCxcbiAgICAgIGRlbGF5OiAxMTAsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0aGlzLmRlc3Ryb3lTdHJpcCh0YXJnZXQpLFxuICAgIH0pO1xuXG4gICAgdGhpcy5jaGVja1NoaWZ0QWR2YW5jZSgpO1xuICAgIHRoaXMudXBkYXRlUmVjb3JkcygpO1xuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgLy8gLS0tIFNlbnRlbmNlIFNwYXduaW5nICYgU3RyaXAgQ29uc3RydWN0aW9uIC0tLVxuXG4gIHByaXZhdGUgc3Bhd25EZW1vU3RyaXAoKTogdm9pZCB7XG4gICAgY29uc3QgZGVtbyA9IFNJTVBMRV9TRU5URU5DRVNbMF07XG4gICAgY29uc3Qgc3RyaXAgPSB0aGlzLmNyZWF0ZVNpbXBsZVN0cmlwKGRlbW8sIGZhbHNlLCB0aGlzLmdhdGVYICogMC40OCk7XG4gICAgdGhpcy5hY3RpdmVTdHJpcHMucHVzaChzdHJpcCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduTmV4dFNlbnRlbmNlKHN0YXJ0WE92ZXJyaWRlPzogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2ZnID0gZ2V0U2hpZnRDb25maWcodGhpcy5zaGlmdCk7XG4gICAgdGhpcy5zcGF3bmVkQ291bnRlciArPSAxO1xuXG4gICAgLy8gRW5zdXJlIHRoZXJlJ3MgZW5vdWdoIHNwYWNlIGF0IHRoZSBsZWZ0IGVkZ2Ugc28gc3RyaXBzIG5ldmVyIG92ZXJsYXBcbiAgICBpZiAoc3RhcnRYT3ZlcnJpZGUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgY29uc3QgbGVmdG1vc3QgPSB0aGlzLmFjdGl2ZVN0cmlwc1xuICAgICAgICAuZmlsdGVyKChzKSA9PiBzLnN0YXRlID09PSAnYmVsdCcpXG4gICAgICAgIC5yZWR1Y2UoKG1pblgsIHMpID0+IE1hdGgubWluKG1pblgsIHMueCAtIHMud2lkdGggKiAwLjUpLCBJbmZpbml0eSk7XG4gICAgICBpZiAobGVmdG1vc3QgPCA0MCkge1xuICAgICAgICB0aGlzLnNwYXduVGltZXIgPSAwLjg1O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgdXNlTWl4ZWQgPSBzdGFydFhPdmVycmlkZSA9PT0gdW5kZWZpbmVkICYmIE1hdGgucmFuZG9tKCkgPCBjZmcubWl4ZWRDaGFuY2U7XG4gICAgY29uc3QgaXNQcmlvcml0eSA9IHRoaXMuc3Bhd25lZENvdW50ZXIgJSA1ID09PSAwIHx8IE1hdGgucmFuZG9tKCkgPCBjZmcucHJpb3JpdHlDaGFuY2U7XG5cbiAgICBpZiAodXNlTWl4ZWQpIHtcbiAgICAgIGNvbnN0IHBvb2wgPSBNSVhFRF9TRU5URU5DRVMuZmlsdGVyKChtKSA9PiBtLm1pblNoaWZ0IDw9IHRoaXMuc2hpZnQpO1xuICAgICAgY29uc3Qgc3BlYyA9IHRoaXMucGlja05vblJlY2VudChwb29sLmxlbmd0aCA+IDAgPyBwb29sIDogTUlYRURfU0VOVEVOQ0VTKTtcbiAgICAgIGNvbnN0IHN0cmlwID0gdGhpcy5jcmVhdGVNaXhlZFN0cmlwKHNwZWMsIGlzUHJpb3JpdHkpO1xuICAgICAgdGhpcy5hY3RpdmVTdHJpcHMucHVzaChzdHJpcCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHBvb2wgPSBTSU1QTEVfU0VOVEVOQ0VTLmZpbHRlcigocykgPT4gcy5taW5TaGlmdCA8PSB0aGlzLnNoaWZ0KTtcbiAgICAgIGNvbnN0IHNwZWMgPSB0aGlzLnBpY2tOb25SZWNlbnQocG9vbC5sZW5ndGggPiAwID8gcG9vbCA6IFNJTVBMRV9TRU5URU5DRVMpO1xuICAgICAgY29uc3Qgc3RyaXAgPSB0aGlzLmNyZWF0ZVNpbXBsZVN0cmlwKHNwZWMsIGlzUHJpb3JpdHksIHN0YXJ0WE92ZXJyaWRlKTtcbiAgICAgIHRoaXMuYWN0aXZlU3RyaXBzLnB1c2goc3RyaXApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGlja05vblJlY2VudDxUIGV4dGVuZHMgeyBpZDogc3RyaW5nIH0+KHBvb2w6IFRbXSk6IFQge1xuICAgIGNvbnN0IGZpbHRlcmVkID0gcG9vbC5maWx0ZXIoKGl0ZW0pID0+ICF0aGlzLnJlY2VudElkcy5pbmNsdWRlcyhpdGVtLmlkKSk7XG4gICAgY29uc3QgbGlzdCA9IGZpbHRlcmVkLmxlbmd0aCA+IDAgPyBmaWx0ZXJlZCA6IHBvb2w7XG4gICAgY29uc3QgY2hvc2VuID0gbGlzdFtNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBsaXN0Lmxlbmd0aCldO1xuICAgIHRoaXMucmVjZW50SWRzLnB1c2goY2hvc2VuLmlkKTtcbiAgICBpZiAodGhpcy5yZWNlbnRJZHMubGVuZ3RoID4gOCkgdGhpcy5yZWNlbnRJZHMuc2hpZnQoKTtcbiAgICByZXR1cm4gY2hvc2VuO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVTaW1wbGVTdHJpcChcbiAgICBzcGVjOiBTaW1wbGVTZW50ZW5jZVNwZWMsXG4gICAgcHJpb3JpdHk6IGJvb2xlYW4sXG4gICAgc3RhcnRYT3ZlcnJpZGU/OiBudW1iZXJcbiAgKTogQWN0aXZlU3RyaXAge1xuICAgIGNvbnN0IHN0cmlwSCA9IHRoaXMuaXNDb21wYWN0ID8gNzYgOiA5NDtcbiAgICBjb25zdCBmb250U2l6ZSA9IHRoaXMuaXNDb21wYWN0ID8gMTMgOiAxNjtcbiAgICBjb25zdCBtYXhMaW5lVyA9IHRoaXMuaXNDb21wYWN0ID8gMjM1IDogMzEwO1xuXG4gICAgY29uc3QgdHJpZ2dlck1hcCA9IG5ldyBNYXA8c3RyaW5nLCBSb3V0ZVRhcmdldD4oKTtcbiAgICBmb3IgKGNvbnN0IHQgb2Ygc3BlYy50cmlnZ2Vycykge1xuICAgICAgdHJpZ2dlck1hcC5zZXQobm9ybWFsaXplV29yZCh0Lm1hdGNoKSwgdC5raW5kKTtcbiAgICB9XG5cbiAgICBjb25zdCB3b3JkcyA9IHNwZWMudGV4dC5zcGxpdCgvXFxzKy8pO1xuICAgIGNvbnN0IHsgY2hpcHMsIGNvbnRlbnRXLCBjb250ZW50SCB9ID0gdGhpcy5sYXlvdXRXb3JkQ2hpcHMod29yZHMsIHRyaWdnZXJNYXAsIGZvbnRTaXplLCBtYXhMaW5lVyk7XG4gICAgY29uc3Qgc3RyaXBXID0gTWF0aC5tYXgodGhpcy5pc0NvbXBhY3QgPyAyMTAgOiAyNjAsIGNvbnRlbnRXICsgMzQpO1xuICAgIGNvbnN0IGZpbmFsSCA9IE1hdGgubWF4KHN0cmlwSCwgY29udGVudEggKyAzMCk7XG5cbiAgICBjb25zdCBzdGFydFggPSBzdGFydFhPdmVycmlkZSA/PyAtc3RyaXBXICogMC41IC0gMTI7XG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKHN0YXJ0WCwgdGhpcy5iZWx0WSk7XG4gICAgdGhpcy5zdHJpcHNMYXllci5hZGQoY29udGFpbmVyKTtcblxuICAgIC8vIE9wdGlvbmFsIHByaW9yaXR5IGdsb3cgYmVoaW5kIHN0cmlwXG4gICAgbGV0IGdsb3dSZWN0OiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlIHwgdW5kZWZpbmVkO1xuICAgIGlmIChwcmlvcml0eSkge1xuICAgICAgZ2xvd1JlY3QgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKDAsIDAsIHN0cmlwVyArIDE0LCBmaW5hbEggKyAxNCwgQ09MT1JfR1JFRU4sIDAuMjgpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgzLCBDT0xPUl9HUkVFTiwgMC45NSk7XG4gICAgICBjb250YWluZXIuYWRkKGdsb3dSZWN0KTtcbiAgICB9XG5cbiAgICAvLyBTaGFkb3cgKyB3YXJtIG5ld3NwcmludCBwYXBlciBjYXJkXG4gICAgY29uc3Qgc2hhZG93ID0gdGhpcy5hZGQucmVjdGFuZ2xlKDQsIDYsIHN0cmlwVywgZmluYWxILCAweDAwMDAwMCwgMC40Mik7XG4gICAgY29uc3QgcGFwZXIgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCBzdHJpcFcsIGZpbmFsSCwgQ09MT1JfTkVXU1BSSU5UKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIHByaW9yaXR5ID8gQ09MT1JfR1JFRU4gOiAweDMzNDE1NSk7XG4gICAgY29uc3QgdG9wVGFwZSA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAtZmluYWxIICogMC41ICsgNSwgc3RyaXBXIC0gOCwgNSwgcHJpb3JpdHkgPyBDT0xPUl9HUkVFTiA6IDB4OTRhM2I4LCAwLjU1KTtcblxuICAgIGNvbnRhaW5lci5hZGQoW3NoYWRvdywgcGFwZXIsIHRvcFRhcGVdKTtcblxuICAgIGlmIChwcmlvcml0eSkge1xuICAgICAgY29uc3QgYmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChzdHJpcFcgKiAwLjUgLSA4LCAtZmluYWxIICogMC41IC0gOCwgJ1x1MjYwNSBQUklPUklUWScsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTBweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjMDQyZjJlJyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjNGFkZTgwJyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDUsIHk6IDIgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigxLCAwLjUpO1xuICAgICAgY29udGFpbmVyLmFkZChiYWRnZSk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBjaGlwIG9mIGNoaXBzKSB7XG4gICAgICBjb250YWluZXIuYWRkKFtjaGlwLmJnLCBjaGlwLnRleHRdKTtcbiAgICB9XG5cbiAgICBjb25zdCBzdHJpcDogQWN0aXZlU3RyaXAgPSB7XG4gICAgICBpZDogdGhpcy5uZXh0U3RyaXBJZCsrLFxuICAgICAga2luZDogc3BlYy5raW5kLFxuICAgICAgcHJpb3JpdHksXG4gICAgICB4OiBzdGFydFgsXG4gICAgICB5OiB0aGlzLmJlbHRZLFxuICAgICAgd2lkdGg6IHN0cmlwVyxcbiAgICAgIGhlaWdodDogZmluYWxILFxuICAgICAgc3RhdGU6ICdiZWx0JyxcbiAgICAgIHJvdXRlUHJvZ3Jlc3M6IDAsXG4gICAgICByb3V0ZVN0YXJ0WDogc3RhcnRYLFxuICAgICAgcm91dGVTdGFydFk6IHRoaXMuYmVsdFksXG4gICAgICBleHBsYW5hdGlvbjogc3BlYy5leHBsYW5hdGlvbixcbiAgICAgIGNvbnRhaW5lcixcbiAgICAgIGdsb3dSZWN0LFxuICAgICAgY2hpcHMsXG4gICAgfTtcblxuICAgIHRoaXMud2lyZVdvcmRDaGlwcyhzdHJpcCk7XG4gICAgcmV0dXJuIHN0cmlwO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVNaXhlZFN0cmlwKHNwZWM6IE1peGVkU2VudGVuY2VTcGVjLCBwcmlvcml0eTogYm9vbGVhbik6IEFjdGl2ZVN0cmlwIHtcbiAgICBjb25zdCBzdHJpcEggPSB0aGlzLmlzQ29tcGFjdCA/IDg0IDogMTAyO1xuICAgIGNvbnN0IGZvbnRTaXplID0gdGhpcy5pc0NvbXBhY3QgPyAxMiA6IDE0O1xuICAgIGNvbnN0IGhhbGZNYXhXID0gdGhpcy5pc0NvbXBhY3QgPyAxNTAgOiAxOTA7XG5cbiAgICBjb25zdCBsZWZ0TWFwID0gbmV3IE1hcDxzdHJpbmcsIFJvdXRlVGFyZ2V0PigpO1xuICAgIGZvciAoY29uc3QgdCBvZiBzcGVjLmxlZnRUcmlnZ2VycykgbGVmdE1hcC5zZXQobm9ybWFsaXplV29yZCh0Lm1hdGNoKSwgdC5raW5kKTtcbiAgICBjb25zdCByaWdodE1hcCA9IG5ldyBNYXA8c3RyaW5nLCBSb3V0ZVRhcmdldD4oKTtcbiAgICBmb3IgKGNvbnN0IHQgb2Ygc3BlYy5yaWdodFRyaWdnZXJzKSByaWdodE1hcC5zZXQobm9ybWFsaXplV29yZCh0Lm1hdGNoKSwgdC5raW5kKTtcblxuICAgIGNvbnN0IGxlZnRMYXlvdXQgPSB0aGlzLmxheW91dFdvcmRDaGlwcyhzcGVjLmxlZnRUZXh0LnNwbGl0KC9cXHMrLyksIGxlZnRNYXAsIGZvbnRTaXplLCBoYWxmTWF4Vyk7XG4gICAgY29uc3QgcmlnaHRMYXlvdXQgPSB0aGlzLmxheW91dFdvcmRDaGlwcyhzcGVjLnJpZ2h0VGV4dC5zcGxpdCgvXFxzKy8pLCByaWdodE1hcCwgZm9udFNpemUsIGhhbGZNYXhXKTtcblxuICAgIGNvbnN0IHNwbGl0R2FwID0gdGhpcy5pc0NvbXBhY3QgPyA0NiA6IDU2O1xuICAgIGNvbnN0IGhhbGZXID0gTWF0aC5tYXgobGVmdExheW91dC5jb250ZW50VywgcmlnaHRMYXlvdXQuY29udGVudFcpICsgMjQ7XG4gICAgY29uc3Qgc3RyaXBXID0gaGFsZlcgKiAyICsgc3BsaXRHYXA7XG4gICAgY29uc3QgZmluYWxIID0gTWF0aC5tYXgoc3RyaXBILCBNYXRoLm1heChsZWZ0TGF5b3V0LmNvbnRlbnRILCByaWdodExheW91dC5jb250ZW50SCkgKyAzMik7XG5cbiAgICBjb25zdCBzdGFydFggPSAtc3RyaXBXICogMC41IC0gMTI7XG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKHN0YXJ0WCwgdGhpcy5iZWx0WSk7XG4gICAgdGhpcy5zdHJpcHNMYXllci5hZGQoY29udGFpbmVyKTtcblxuICAgIGxldCBnbG93UmVjdDogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZSB8IHVuZGVmaW5lZDtcbiAgICBpZiAocHJpb3JpdHkpIHtcbiAgICAgIGdsb3dSZWN0ID0gdGhpcy5hZGRcbiAgICAgICAgLnJlY3RhbmdsZSgwLCAwLCBzdHJpcFcgKyAxNCwgZmluYWxIICsgMTQsIENPTE9SX0dSRUVOLCAwLjI4KVxuICAgICAgICAuc2V0U3Ryb2tlU3R5bGUoMywgQ09MT1JfR1JFRU4sIDAuOTUpO1xuICAgICAgY29udGFpbmVyLmFkZChnbG93UmVjdCk7XG4gICAgfVxuXG4gICAgY29uc3Qgc2hhZG93ID0gdGhpcy5hZGQucmVjdGFuZ2xlKDQsIDYsIHN0cmlwVywgZmluYWxILCAweDAwMDAwMCwgMC40NSk7XG4gICAgY29uc3QgcGFwZXIgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCBzdHJpcFcsIGZpbmFsSCwgQ09MT1JfTkVXU1BSSU5UKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDMsIENPTE9SX1NLWSk7XG4gICAgY29uc3QgdG9wQmFubmVyID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC1maW5hbEggKiAwLjUgLSA5LCAnTUlYRUQgSEVBRExJTkUgXHUyMDE0IFNQTElUIENMQVVTRVMhJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEwcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMGYxNzJhJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzM4YmRmOCcsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnRhaW5lci5hZGQoW3NoYWRvdywgcGFwZXIsIHRvcEJhbm5lcl0pO1xuXG4gICAgLy8gT2Zmc2V0IGxlZnQgY2hpcHMgdG8gbGVmdCBoYWxmLCByaWdodCBjaGlwcyB0byByaWdodCBoYWxmXG4gICAgY29uc3QgbGVmdE9mZnNldFggPSAtKHNwbGl0R2FwICogMC41ICsgaGFsZlcgKiAwLjUpO1xuICAgIGNvbnN0IHJpZ2h0T2Zmc2V0WCA9IHNwbGl0R2FwICogMC41ICsgaGFsZlcgKiAwLjU7XG4gICAgZm9yIChjb25zdCBjaGlwIG9mIGxlZnRMYXlvdXQuY2hpcHMpIHtcbiAgICAgIGNoaXAuYmcueCArPSBsZWZ0T2Zmc2V0WDtcbiAgICAgIGNoaXAudGV4dC54ICs9IGxlZnRPZmZzZXRYO1xuICAgICAgY29udGFpbmVyLmFkZChbY2hpcC5iZywgY2hpcC50ZXh0XSk7XG4gICAgfVxuICAgIGZvciAoY29uc3QgY2hpcCBvZiByaWdodExheW91dC5jaGlwcykge1xuICAgICAgY2hpcC5iZy54ICs9IHJpZ2h0T2Zmc2V0WDtcbiAgICAgIGNoaXAudGV4dC54ICs9IHJpZ2h0T2Zmc2V0WDtcbiAgICAgIGNvbnRhaW5lci5hZGQoW2NoaXAuYmcsIGNoaXAudGV4dF0pO1xuICAgIH1cblxuICAgIC8vIFZlcnRpY2FsIHBlcmZvcmF0aW9uIGxpbmUgKyBpbnRlcmFjdGl2ZSBTY2lzc29ycyBTcGxpdCBidXR0b25cbiAgICBjb25zdCBwZXJmID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwZXJmLmxpbmVTdHlsZSgyLCAweDAyODRjNywgMC45KTtcbiAgICBmb3IgKGxldCBweSA9IC1maW5hbEggKiAwLjQ0OyBweSA8IGZpbmFsSCAqIDAuNDQ7IHB5ICs9IDEwKSB7XG4gICAgICBwZXJmLmxpbmVCZXR3ZWVuKDAsIHB5LCAwLCBNYXRoLm1pbihweSArIDUsIGZpbmFsSCAqIDAuNDQpKTtcbiAgICB9XG4gICAgY29udGFpbmVyLmFkZChwZXJmKTtcblxuICAgIGNvbnN0IHNwbGl0QnRuQmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCA0NCwgNDQsIDB4MDI4NGM3KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIDB4ZTBmMmZlKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBjb25zdCBzcGxpdEljb24gPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTYsICdcdTI3MDInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjb25zdCBzcGxpdEhpbnQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMTIsIHRoaXMuaXNUb3VjaERldmljZSA/ICdTUExJVCcgOiAnW1hdJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEwcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZTBmMmZlJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgY29udGFpbmVyLmFkZChbc3BsaXRCdG5CZywgc3BsaXRJY29uLCBzcGxpdEhpbnRdKTtcblxuICAgIGNvbnN0IHN0cmlwOiBBY3RpdmVTdHJpcCA9IHtcbiAgICAgIGlkOiB0aGlzLm5leHRTdHJpcElkKyssXG4gICAgICBraW5kOiAnbWl4ZWQnLFxuICAgICAgcHJpb3JpdHksXG4gICAgICB4OiBzdGFydFgsXG4gICAgICB5OiB0aGlzLmJlbHRZLFxuICAgICAgd2lkdGg6IHN0cmlwVyxcbiAgICAgIGhlaWdodDogZmluYWxILFxuICAgICAgc3RhdGU6ICdiZWx0JyxcbiAgICAgIHJvdXRlUHJvZ3Jlc3M6IDAsXG4gICAgICByb3V0ZVN0YXJ0WDogc3RhcnRYLFxuICAgICAgcm91dGVTdGFydFk6IHRoaXMuYmVsdFksXG4gICAgICBleHBsYW5hdGlvbjogJ01peGVkIHNlbnRlbmNlISBTcGxpdCB0aGUgRmFjdCAmIE9waW5pb24gY2xhdXNlcyBiZWZvcmUgdGhlIGdhdGUuJyxcbiAgICAgIG1peGVkU3BlYzogc3BlYyxcbiAgICAgIGNvbnRhaW5lcixcbiAgICAgIGdsb3dSZWN0LFxuICAgICAgY2hpcHM6IFsuLi5sZWZ0TGF5b3V0LmNoaXBzLCAuLi5yaWdodExheW91dC5jaGlwc10sXG4gICAgfTtcblxuICAgIHNwbGl0QnRuQmcub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBwb2ludGVyLmV2ZW50Py5zdG9wUHJvcGFnYXRpb24/LigpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgc3RyaXAuc3RhdGUgIT09ICdiZWx0JykgcmV0dXJuO1xuICAgICAgdGhpcy5zcGxpdFN0cmlwKHN0cmlwKTtcbiAgICB9KTtcblxuICAgIHRoaXMud2lyZVdvcmRDaGlwcyhzdHJpcCk7XG4gICAgcmV0dXJuIHN0cmlwO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRXb3JkQ2hpcHMoXG4gICAgd29yZHM6IHN0cmluZ1tdLFxuICAgIHRyaWdnZXJNYXA6IE1hcDxzdHJpbmcsIFJvdXRlVGFyZ2V0PixcbiAgICBmb250U2l6ZTogbnVtYmVyLFxuICAgIG1heExpbmVXOiBudW1iZXJcbiAgKTogeyBjaGlwczogV29yZENoaXBbXTsgY29udGVudFc6IG51bWJlcjsgY29udGVudEg6IG51bWJlciB9IHtcbiAgICBjb25zdCBnYXBYID0gNjtcbiAgICBjb25zdCBsaW5lSCA9IGZvbnRTaXplICsgMTI7XG5cbiAgICBpbnRlcmZhY2UgTWVhc3VyZWRXb3JkIHtcbiAgICAgIHdvcmQ6IHN0cmluZztcbiAgICAgIHc6IG51bWJlcjtcbiAgICAgIGg6IG51bWJlcjtcbiAgICAgIHRyaWdnZXJLaW5kOiBSb3V0ZVRhcmdldCB8IG51bGw7XG4gICAgICB0ZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgICB9XG5cbiAgICBjb25zdCBsaW5lczogTWVhc3VyZWRXb3JkW11bXSA9IFtbXV07XG4gICAgY29uc3QgbGluZVdpZHRoczogbnVtYmVyW10gPSBbMF07XG5cbiAgICBmb3IgKGNvbnN0IHdvcmQgb2Ygd29yZHMpIHtcbiAgICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIHdvcmQsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogYCR7Zm9udFNpemV9cHhgLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnIzBmMTcyYScsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIGNvbnN0IHcgPSBNYXRoLmNlaWwodHh0LndpZHRoKSArIDg7XG4gICAgICBjb25zdCBoID0gTWF0aC5jZWlsKHR4dC5oZWlnaHQpICsgNDtcbiAgICAgIGNvbnN0IG5vcm0gPSBub3JtYWxpemVXb3JkKHdvcmQpO1xuICAgICAgY29uc3QgdHJpZ2dlcktpbmQgPSB0cmlnZ2VyTWFwLmdldChub3JtKSA/PyBudWxsO1xuXG4gICAgICBjb25zdCBjdXJJZHggPSBsaW5lcy5sZW5ndGggLSAxO1xuICAgICAgY29uc3QgbmV4dFcgPSBsaW5lV2lkdGhzW2N1cklkeF0gPT09IDAgPyB3IDogbGluZVdpZHRoc1tjdXJJZHhdICsgZ2FwWCArIHc7XG4gICAgICBpZiAobGluZVdpZHRoc1tjdXJJZHhdID4gMCAmJiBuZXh0VyA+IG1heExpbmVXKSB7XG4gICAgICAgIGxpbmVzLnB1c2goW3sgd29yZCwgdywgaCwgdHJpZ2dlcktpbmQsIHRleHQ6IHR4dCB9XSk7XG4gICAgICAgIGxpbmVXaWR0aHMucHVzaCh3KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGxpbmVzW2N1cklkeF0ucHVzaCh7IHdvcmQsIHcsIGgsIHRyaWdnZXJLaW5kLCB0ZXh0OiB0eHQgfSk7XG4gICAgICAgIGxpbmVXaWR0aHNbY3VySWR4XSA9IG5leHRXO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHRvdGFsSCA9IGxpbmVzLmxlbmd0aCAqIGxpbmVIO1xuICAgIGNvbnN0IG1heFcgPSBNYXRoLm1heCguLi5saW5lV2lkdGhzLCA4MCk7XG4gICAgY29uc3QgY2hpcHM6IFdvcmRDaGlwW10gPSBbXTtcblxuICAgIGZvciAobGV0IGxpID0gMDsgbGkgPCBsaW5lcy5sZW5ndGg7IGxpKyspIHtcbiAgICAgIGNvbnN0IGxpbmUgPSBsaW5lc1tsaV07XG4gICAgICBjb25zdCBsdyA9IGxpbmVXaWR0aHNbbGldO1xuICAgICAgbGV0IGN1clggPSAtbHcgKiAwLjU7XG4gICAgICBjb25zdCBjeSA9IC10b3RhbEggKiAwLjUgKyBsaSAqIGxpbmVIICsgbGluZUggKiAwLjU7XG5cbiAgICAgIGZvciAoY29uc3QgaXRlbSBvZiBsaW5lKSB7XG4gICAgICAgIGNvbnN0IGN4ID0gY3VyWCArIGl0ZW0udyAqIDAuNTtcbiAgICAgICAgaXRlbS50ZXh0LnNldFBvc2l0aW9uKGN4LCBjeSk7XG4gICAgICAgIGNvbnN0IGJnID0gdGhpcy5hZGRcbiAgICAgICAgICAucmVjdGFuZ2xlKGN4LCBjeSwgaXRlbS53LCBNYXRoLm1heChpdGVtLmgsIDI0KSwgMHhlMmU4ZjAsIDAuMDEpXG4gICAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgICAgY2hpcHMucHVzaCh7XG4gICAgICAgICAgYmcsXG4gICAgICAgICAgdGV4dDogaXRlbS50ZXh0LFxuICAgICAgICAgIHRyaWdnZXJLaW5kOiBpdGVtLnRyaWdnZXJLaW5kLFxuICAgICAgICAgIHNjYW5uZWQ6IGZhbHNlLFxuICAgICAgICB9KTtcbiAgICAgICAgY3VyWCArPSBpdGVtLncgKyBnYXBYO1xuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiB7IGNoaXBzLCBjb250ZW50VzogbWF4VywgY29udGVudEg6IHRvdGFsSCB9O1xuICB9XG5cbiAgcHJpdmF0ZSB3aXJlV29yZENoaXBzKHN0cmlwOiBBY3RpdmVTdHJpcCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgY2hpcCBvZiBzdHJpcC5jaGlwcykge1xuICAgICAgY2hpcC5iZy5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHN0cmlwLnN0YXRlICE9PSAnYmVsdCcgfHwgY2hpcC5zY2FubmVkKSByZXR1cm47XG4gICAgICAgIGNoaXAuYmcuc2V0RmlsbFN0eWxlKDB4Y2JkNWUxLCAwLjQ1KTtcbiAgICAgIH0pO1xuICAgICAgY2hpcC5iZy5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICAgICAgaWYgKGNoaXAuc2Nhbm5lZCkgcmV0dXJuO1xuICAgICAgICBjaGlwLmJnLnNldEZpbGxTdHlsZSgweGUyZThmMCwgMC4wMSk7XG4gICAgICB9KTtcbiAgICAgIGNoaXAuYmcub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICAgIHBvaW50ZXIuZXZlbnQ/LnN0b3BQcm9wYWdhdGlvbj8uKCk7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHN0cmlwLnN0YXRlICE9PSAnYmVsdCcpIHJldHVybjtcbiAgICAgICAgdGhpcy5zY2FuV29yZENoaXAoc3RyaXAsIGNoaXApO1xuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzY2FuV29yZENoaXAoc3RyaXA6IEFjdGl2ZVN0cmlwLCBjaGlwOiBXb3JkQ2hpcCk6IHZvaWQge1xuICAgIGlmIChjaGlwLnNjYW5uZWQpIHJldHVybjtcbiAgICBjaGlwLnNjYW5uZWQgPSB0cnVlO1xuICAgIGNvbnN0IHdvcmxkWCA9IHN0cmlwLnggKyBjaGlwLmJnLng7XG4gICAgY29uc3Qgd29ybGRZID0gc3RyaXAueSArIGNoaXAuYmcueTtcblxuICAgIGlmIChjaGlwLnRyaWdnZXJLaW5kID09PSAnZmFjdCcpIHtcbiAgICAgIGNoaXAuYmcuc2V0RmlsbFN0eWxlKENPTE9SX1RFQUwsIDAuOTUpO1xuICAgICAgY2hpcC50ZXh0LnNldENvbG9yKCcjZmZmZmZmJyk7XG4gICAgICB0aGlzLnNjb3JlICs9IDE1O1xuICAgICAgdGhpcy5ob29rcz8uc291bmQucGxheVNmeCgnd29yZF9ibGlwJywgeyB2b2x1bWU6IDAuNywgcmF0ZTogMS4xIH0pO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh3b3JsZFgsIHdvcmxkWSAtIDIyLCAnKzE1IEZBQ1QgREFUQScsICcjMmRkNGJmJywgJzEzcHgnKTtcbiAgICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICAgIH0gZWxzZSBpZiAoY2hpcC50cmlnZ2VyS2luZCA9PT0gJ29waW5pb24nKSB7XG4gICAgICBjaGlwLmJnLnNldEZpbGxTdHlsZShDT0xPUl9BTUJFUiwgMC45NSk7XG4gICAgICBjaGlwLnRleHQuc2V0Q29sb3IoJyMwZjE3MmEnKTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMTU7XG4gICAgICB0aGlzLmhvb2tzPy5zb3VuZC5wbGF5U2Z4KCd3b3JkX2JsaXAnLCB7IHZvbHVtZTogMC43LCByYXRlOiAwLjkyIH0pO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh3b3JsZFgsIHdvcmxkWSAtIDIyLCAnKzE1IE9QSU5JT04gQ0xVRScsICcjZmJiZjI0JywgJzEzcHgnKTtcbiAgICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjaGlwLmJnLnNldEZpbGxTdHlsZSgweDk0YTNiOCwgMC4zNSk7XG4gICAgICB0aGlzLmhvb2tzPy5zb3VuZC5wbGF5U2Z4KCd3b3JkX2JsaXAnLCB7IHZvbHVtZTogMC4zNSwgcmF0ZTogMC43NSB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwbGl0U3RyaXAoc3RyaXA6IEFjdGl2ZVN0cmlwKTogdm9pZCB7XG4gICAgY29uc3Qgc3BlYyA9IHN0cmlwLm1peGVkU3BlYztcbiAgICBpZiAoIXNwZWMpIHJldHVybjtcblxuICAgIGNvbnN0IG9yaWdYID0gc3RyaXAueDtcbiAgICBjb25zdCB3YXNQcmlvcml0eSA9IHN0cmlwLnByaW9yaXR5O1xuICAgIHRoaXMuaG9va3M/LnNvdW5kLnBsYXlTZngoJ2NsYXVzZV9zbmlwJywgeyB2b2x1bWU6IDAuODUgfSk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxNSk7XG4gICAgdGhpcy5zcGF3bkNvbmZldHRpKG9yaWdYLCB0aGlzLmJlbHRZLCBDT0xPUl9TS1ksIDEyKTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KG9yaWdYLCB0aGlzLmJlbHRZIC0gMzgsICdcdTI3MDIgU1BMSVQhICsyNScsICcjN2RkM2ZjJywgJzE1cHgnKTtcbiAgICB0aGlzLnNjb3JlICs9IDI1O1xuXG4gICAgLy8gRGVzdHJveSBvcmlnaW5hbCBtaXhlZCBzdHJpcFxuICAgIHRoaXMuZGVzdHJveVN0cmlwKHN0cmlwKTtcblxuICAgIC8vIENyZWF0ZSByaWdodCAobGVhZGluZykgY2xhdXNlIGFoZWFkIGFuZCBsZWZ0ICh0cmFpbGluZykgY2xhdXNlIGJlaGluZCB3aXRoIHNhZmUgc3BhY2luZ1xuICAgIGNvbnN0IHJpZ2h0U3BlYzogU2ltcGxlU2VudGVuY2VTcGVjID0ge1xuICAgICAgaWQ6IGAke3NwZWMuaWR9X3JgLFxuICAgICAga2luZDogc3BlYy5yaWdodEtpbmQsXG4gICAgICB0ZXh0OiBzcGVjLnJpZ2h0VGV4dCxcbiAgICAgIHRyaWdnZXJzOiBzcGVjLnJpZ2h0VHJpZ2dlcnMsXG4gICAgICBleHBsYW5hdGlvbjogc3BlYy5yaWdodEV4cGxhbmF0aW9uLFxuICAgICAgbWluU2hpZnQ6IHNwZWMubWluU2hpZnQsXG4gICAgfTtcbiAgICBjb25zdCBsZWZ0U3BlYzogU2ltcGxlU2VudGVuY2VTcGVjID0ge1xuICAgICAgaWQ6IGAke3NwZWMuaWR9X2xgLFxuICAgICAga2luZDogc3BlYy5sZWZ0S2luZCxcbiAgICAgIHRleHQ6IHNwZWMubGVmdFRleHQsXG4gICAgICB0cmlnZ2Vyczogc3BlYy5sZWZ0VHJpZ2dlcnMsXG4gICAgICBleHBsYW5hdGlvbjogc3BlYy5sZWZ0RXhwbGFuYXRpb24sXG4gICAgICBtaW5TaGlmdDogc3BlYy5taW5TaGlmdCxcbiAgICB9O1xuXG4gICAgY29uc3QgbGVhZFggPSBNYXRoLm1pbih0aGlzLmdhdGVYIC0gMTEwLCBvcmlnWCArIDc0KTtcbiAgICBjb25zdCBsZWFkU3RyaXAgPSB0aGlzLmNyZWF0ZVNpbXBsZVN0cmlwKHJpZ2h0U3BlYywgd2FzUHJpb3JpdHksIGxlYWRYKTtcbiAgICBjb25zdCB0cmFpbFggPSBsZWFkWCAtIGxlYWRTdHJpcC53aWR0aCAqIDAuNSAtIDE1NTtcbiAgICBjb25zdCB0cmFpbFN0cmlwID0gdGhpcy5jcmVhdGVTaW1wbGVTdHJpcChsZWZ0U3BlYywgZmFsc2UsIHRyYWlsWCk7XG5cbiAgICAvLyBQdXNoIGFueSBzdHJpcHMgYmVoaW5kIHRyYWlsU3RyaXAgYmFja3dhcmQgc28gbm90aGluZyBvdmVybGFwc1xuICAgIGNvbnN0IGJlbHRCZWhpbmQgPSB0aGlzLmFjdGl2ZVN0cmlwc1xuICAgICAgLmZpbHRlcigocykgPT4gcy5zdGF0ZSA9PT0gJ2JlbHQnICYmIHMueCA8IG9yaWdYKVxuICAgICAgLnNvcnQoKGEsIGIpID0+IGIueCAtIGEueCk7XG4gICAgbGV0IGN1cnNvckxlZnQgPSB0cmFpbFN0cmlwLnggLSB0cmFpbFN0cmlwLndpZHRoICogMC41O1xuICAgIGZvciAoY29uc3QgYmVoaW5kIG9mIGJlbHRCZWhpbmQpIHtcbiAgICAgIGNvbnN0IGRlc2lyZWRSaWdodCA9IGN1cnNvckxlZnQgLSAzNjtcbiAgICAgIGlmIChiZWhpbmQueCArIGJlaGluZC53aWR0aCAqIDAuNSA+IGRlc2lyZWRSaWdodCkge1xuICAgICAgICBiZWhpbmQueCA9IGRlc2lyZWRSaWdodCAtIGJlaGluZC53aWR0aCAqIDAuNTtcbiAgICAgICAgYmVoaW5kLmNvbnRhaW5lci54ID0gYmVoaW5kLng7XG4gICAgICB9XG4gICAgICBjdXJzb3JMZWZ0ID0gYmVoaW5kLnggLSBiZWhpbmQud2lkdGggKiAwLjU7XG4gICAgfVxuXG4gICAgdGhpcy5hY3RpdmVTdHJpcHMucHVzaChsZWFkU3RyaXAsIHRyYWlsU3RyaXApO1xuXG4gICAgLy8gU3VidGxlIHBvcCB0d2VlbiBvbiBib3RoIGhhbHZlc1xuICAgIGxlYWRTdHJpcC5jb250YWluZXIuc2V0U2NhbGUoMC45Mik7XG4gICAgdHJhaWxTdHJpcC5jb250YWluZXIuc2V0U2NhbGUoMC45Mik7XG4gICAgdGhpcy50d2VlbnMuYWRkKHsgdGFyZ2V0czogW2xlYWRTdHJpcC5jb250YWluZXIsIHRyYWlsU3RyaXAuY29udGFpbmVyXSwgc2NhbGVYOiAxLCBzY2FsZVk6IDEsIGR1cmF0aW9uOiAxNjAsIGVhc2U6ICdCYWNrLmVhc2VPdXQnIH0pO1xuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICB9XG5cbiAgLy8gLS0tIENvcmUgU2ltdWxhdGlvbiBTdGVwIC0tLVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMucG9sbEdhbWVwYWQoKTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAvLyBHZW50bGUgYW1iaWVudCBjb252ZXlvciBtb3Rpb24gb24gdGl0bGUgc2NyZWVuXG4gICAgICB0aGlzLmNvbnZleW9yVGlsZS50aWxlUG9zaXRpb25YIC09IDQyICogZHQ7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICB0aGlzLnNpbVRpbWUgKz0gZHQ7XG4gICAgY29uc3QgY2ZnID0gZ2V0U2hpZnRDb25maWcodGhpcy5zaGlmdCk7XG4gICAgY29uc3Qgc3BlZWRTY2FsZSA9IHRoaXMudmlld1cgLyAxMjgwO1xuICAgIGNvbnN0IGJlbHRTcGVlZFB4ID0gY2ZnLmJlbHRTcGVlZCAqIE1hdGgubWF4KDAuNzIsIHNwZWVkU2NhbGUpO1xuXG4gICAgLy8gU2Nyb2xsIGNvbnZleW9yIGJlbHQgdGV4dHVyZSByaWdodHdhcmRcbiAgICB0aGlzLmNvbnZleW9yVGlsZS50aWxlUG9zaXRpb25YIC09IGJlbHRTcGVlZFB4ICogZHQ7XG5cbiAgICAvLyBTcGF3biB0aW1lclxuICAgIHRoaXMuc3Bhd25UaW1lciAtPSBkdDtcbiAgICBpZiAodGhpcy5zcGF3blRpbWVyIDw9IDApIHtcbiAgICAgIHRoaXMuc3Bhd25OZXh0U2VudGVuY2UoKTtcbiAgICAgIHRoaXMuc3Bhd25UaW1lciA9IGNmZy5zcGF3bkludGVydmFsO1xuICAgIH1cblxuICAgIC8vIE1vdmUgc3RyaXBzXG4gICAgY29uc3QgZ2F0ZVRyaWdnZXJYID0gdGhpcy5nYXRlWCAtIDE2O1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmFjdGl2ZVN0cmlwcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3Qgc3RyaXAgPSB0aGlzLmFjdGl2ZVN0cmlwc1tpXTtcbiAgICAgIGlmIChzdHJpcC5nbG93UmVjdCkge1xuICAgICAgICBzdHJpcC5nbG93UmVjdC5zZXRBbHBoYSgwLjIgKyAwLjE2ICogTWF0aC5zaW4odGhpcy5zaW1UaW1lICogNykpO1xuICAgICAgfVxuXG4gICAgICBpZiAoc3RyaXAuc3RhdGUgPT09ICdiZWx0Jykge1xuICAgICAgICBzdHJpcC54ICs9IGJlbHRTcGVlZFB4ICogZHQ7XG4gICAgICAgIHN0cmlwLmNvbnRhaW5lci54ID0gc3RyaXAueDtcblxuICAgICAgICBpZiAoc3RyaXAueCArIHN0cmlwLndpZHRoICogMC40MiA+PSBnYXRlVHJpZ2dlclgpIHtcbiAgICAgICAgICB0aGlzLmV2YWx1YXRlU3RyaXBBdEdhdGUoc3RyaXApO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHN0cmlwLnN0YXRlID09PSAncm91dGluZycpIHtcbiAgICAgICAgc3RyaXAucm91dGVQcm9ncmVzcyArPSBkdCAqIDIuODtcbiAgICAgICAgY29uc3QgdCA9IE1hdGgubWluKDEsIHN0cmlwLnJvdXRlUHJvZ3Jlc3MpO1xuICAgICAgICBjb25zdCB0YXJnZXRZID0gc3RyaXAucm91dGVUYXJnZXQgPT09ICdmYWN0JyA/IHRoaXMuZmFjdENodXRlWSA6IHRoaXMub3BpbmlvbkNodXRlWTtcbiAgICAgICAgY29uc3QgdGFyZ2V0WCA9IHRoaXMuY2h1dGVYICsgMjQ7XG4gICAgICAgIHN0cmlwLnggPSBQaGFzZXIuTWF0aC5MaW5lYXIoc3RyaXAucm91dGVTdGFydFgsIHRhcmdldFgsIHQpO1xuICAgICAgICBzdHJpcC55ID0gUGhhc2VyLk1hdGguTGluZWFyKHN0cmlwLnJvdXRlU3RhcnRZLCB0YXJnZXRZLCB0KTtcbiAgICAgICAgc3RyaXAuY29udGFpbmVyLnNldFBvc2l0aW9uKHN0cmlwLngsIHN0cmlwLnkpO1xuICAgICAgICBzdHJpcC5jb250YWluZXIuc2V0U2NhbGUoMSAtIHQgKiAwLjQ1KTtcbiAgICAgICAgc3RyaXAuY29udGFpbmVyLnNldEFscGhhKDEgLSB0ICogMC44NSk7XG4gICAgICAgIGlmICh0ID49IDEpIHtcbiAgICAgICAgICB0aGlzLmRlc3Ryb3lTdHJpcChzdHJpcCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGV2YWx1YXRlU3RyaXBBdEdhdGUoc3RyaXA6IEFjdGl2ZVN0cmlwKTogdm9pZCB7XG4gICAgc3RyaXAuc3RhdGUgPSAncm91dGluZyc7XG4gICAgc3RyaXAucm91dGVUYXJnZXQgPSB0aGlzLmdhdGVUYXJnZXQ7XG4gICAgc3RyaXAucm91dGVTdGFydFggPSBzdHJpcC54O1xuICAgIHN0cmlwLnJvdXRlU3RhcnRZID0gc3RyaXAueTtcbiAgICBzdHJpcC5yb3V0ZVByb2dyZXNzID0gMDtcblxuICAgIHRoaXMuc29ydGVkQ291bnQgKz0gMTtcblxuICAgIGlmIChzdHJpcC5raW5kID09PSAnbWl4ZWQnKSB7XG4gICAgICAvLyBGYWlsZWQgdG8gc3BsaXQgbWl4ZWQgc2VudGVuY2UhXG4gICAgICB0aGlzLmhhbmRsZU1pc3Rha2Uoc3RyaXAsICdVTlNQTElUIE1JWEVEIEhFQURMSU5FIScsIHN0cmlwLmV4cGxhbmF0aW9uKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoc3RyaXAua2luZCA9PT0gdGhpcy5nYXRlVGFyZ2V0KSB7XG4gICAgICB0aGlzLmhhbmRsZUNvcnJlY3RTb3J0KHN0cmlwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgZXhwZWN0ZWQgPSBzdHJpcC5raW5kID09PSAnZmFjdCcgPyAnTkVXUyBXSVJFIChGQUNUKScgOiAnT1AtRUQgREVTSyAoT1BJTklPTiknO1xuICAgICAgdGhpcy5oYW5kbGVNaXN0YWtlKHN0cmlwLCBgTUlTUk9VVEVEIFx1MjE5MiBORUVERUQgJHtleHBlY3RlZH1gLCBzdHJpcC5leHBsYW5hdGlvbik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVDb3JyZWN0U29ydChzdHJpcDogQWN0aXZlU3RyaXApOiB2b2lkIHtcbiAgICB0aGlzLmNvcnJlY3RDb3VudCArPSAxO1xuICAgIHRoaXMuc3RyZWFrICs9IDE7XG4gICAgdGhpcy5iZXN0U3RyZWFrUnVuID0gTWF0aC5tYXgodGhpcy5iZXN0U3RyZWFrUnVuLCB0aGlzLnN0cmVhayk7XG5cbiAgICBjb25zdCBwdHMgPSAxMDAgKiB0aGlzLmdldFN0cmVha011bHRpcGxpZXIoKTtcbiAgICB0aGlzLnNjb3JlICs9IHB0cztcbiAgICB0aGlzLnN0YW1wQ2hhcmdlID0gTWF0aC5taW4oMTAwLCB0aGlzLnN0YW1wQ2hhcmdlICsgMTAwIC8gU1RBTVBfU09SVFNfUEVSX0NIQVJHRSk7XG5cbiAgICB0aGlzLmhvb2tzPy5zb3VuZC5wbGF5U2Z4KCdzb3J0X2NvcnJlY3QnLCB7IHZvbHVtZTogMC44LCBqaXR0ZXI6IDAuMDQgfSk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxMik7XG4gICAgdGhpcy50cmlnZ2VyRmxhc2goQ09MT1JfR1JFRU4sIDAuMik7XG5cbiAgICBjb25zdCBkZXN0WSA9IHRoaXMuZ2F0ZVRhcmdldCA9PT0gJ2ZhY3QnID8gdGhpcy5mYWN0Q2h1dGVZIDogdGhpcy5vcGluaW9uQ2h1dGVZO1xuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQodGhpcy5jaHV0ZVgsIGRlc3RZIC0gNDYsIGArJHtwdHN9IFZFUklGSUVEIWAsICcjNGFkZTgwJywgJzE3cHgnKTtcbiAgICB0aGlzLnNwYXduQ29uZmV0dGkodGhpcy5jaHV0ZVggLSAzMCwgZGVzdFksIHN0cmlwLmtpbmQgPT09ICdmYWN0JyA/IENPTE9SX1RFQUxfQlJJR0hUIDogQ09MT1JfQU1CRVJfQlJJR0hULCAxMCk7XG5cbiAgICB0aGlzLnNldEVkaXRvckV4cHJlc3Npb24oMSwgMTAwMCk7XG4gICAgdGhpcy5zZXRGZWVkYmFjayhcbiAgICAgIHN0cmlwLmtpbmQgPT09ICdmYWN0JyA/ICdDTEVBTiBGQUNUIFx1MjE5MiBORVdTIFdJUkUnIDogJ09QSU5JT04gRkxBR0dFRCBcdTIxOTIgT1AtRUQgREVTSycsXG4gICAgICBzdHJpcC5leHBsYW5hdGlvbixcbiAgICAgIENPTE9SX0dSRUVOXG4gICAgKTtcblxuICAgIHRoaXMuY2hlY2tTaGlmdEFkdmFuY2UoKTtcbiAgICB0aGlzLnVwZGF0ZVJlY29yZHMoKTtcbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlTWlzdGFrZShzdHJpcDogQWN0aXZlU3RyaXAsIHRpdGxlOiBzdHJpbmcsIHJlYXNvbjogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMucmVwdXRhdGlvbiA9IE1hdGgubWF4KDAsIHRoaXMucmVwdXRhdGlvbiAtIE1JU1RBS0VfUEVOQUxUWSk7XG5cbiAgICB0aGlzLmhvb2tzPy5zb3VuZC5wbGF5U2Z4KCdzb3J0X3dyb25nJywgeyB2b2x1bWU6IDAuODUgfSk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LihbMzUsIDMwLCAzNV0pO1xuICAgIHRoaXMudHJpZ2dlckZsYXNoKENPTE9SX1JFRCwgMC4yOCk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTgwLCAwLjAwOCk7XG5cbiAgICBjb25zdCBkZXN0WSA9IHRoaXMuZ2F0ZVRhcmdldCA9PT0gJ2ZhY3QnID8gdGhpcy5mYWN0Q2h1dGVZIDogdGhpcy5vcGluaW9uQ2h1dGVZO1xuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQodGhpcy5jaHV0ZVgsIGRlc3RZIC0gNDYsIGAtJHtNSVNUQUtFX1BFTkFMVFl9JSBSRVBgLCAnI2Y4NzE3MScsICcxN3B4Jyk7XG5cbiAgICB0aGlzLnNldEVkaXRvckV4cHJlc3Npb24oMiwgMTQwMCk7XG4gICAgdGhpcy5zZXRGZWVkYmFjayh0aXRsZSwgcmVhc29uLCBDT0xPUl9SRUQpO1xuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuXG4gICAgaWYgKHRoaXMucmVwdXRhdGlvbiA8PSAwKSB7XG4gICAgICB0aGlzLnRyaWdnZXJHYW1lT3ZlcigpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tTaGlmdEFkdmFuY2UoKTogdm9pZCB7XG4gICAgY29uc3QgY2ZnID0gZ2V0U2hpZnRDb25maWcodGhpcy5zaGlmdCk7XG4gICAgaWYgKHRoaXMuY29ycmVjdENvdW50ID49IGNmZy50YXJnZXRTb3J0cyAmJiB0aGlzLnNoaWZ0IDwgNSkge1xuICAgICAgdGhpcy5zaGlmdCArPSAxO1xuICAgICAgY29uc3QgbmV4dENmZyA9IGdldFNoaWZ0Q29uZmlnKHRoaXMuc2hpZnQpO1xuICAgICAgdGhpcy5yZXB1dGF0aW9uID0gTWF0aC5taW4oTUFYX1JFUFVUQVRJT04sIHRoaXMucmVwdXRhdGlvbiArIDEwKTtcbiAgICAgIHRoaXMuaG9va3M/LnNvdW5kLnBsYXlTZngoJ3NoaWZ0X3VwJywgeyB2b2x1bWU6IDAuODUgfSk7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHRoaXMudmlld1cgKiAwLjQ1LCB0aGlzLmJlbHRZIC0gNzYsIGAke25leHRDZmcudGl0bGV9IWAsICcjMmRkNGJmJywgJzIycHgnKTtcbiAgICAgIHRoaXMuc2V0RmVlZGJhY2soYCR7bmV4dENmZy50aXRsZX0gKCsxMCUgUkVQKWAsIG5leHRDZmcuc3VidGl0bGUsIENPTE9SX1RFQUwpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckdhbWVPdmVyKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLmhvb2tzPy5zb3VuZC5zZXRDb252ZXlvckh1bShmYWxzZSk7XG4gICAgdGhpcy51cGRhdGVSZWNvcmRzKCk7XG5cbiAgICBjb25zdCBhY2N1cmFjeSA9XG4gICAgICB0aGlzLnNvcnRlZENvdW50ID4gMCA/IE1hdGgucm91bmQoKHRoaXMuY29ycmVjdENvdW50IC8gdGhpcy5zb3J0ZWRDb3VudCkgKiAxMDApIDogMDtcbiAgICBjb25zdCBzdW1tYXJ5OiBHYW1lU3VtbWFyeSA9IHtcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgaGlnaFNjb3JlOiBNYXRoLm1heCh0aGlzLmhvb2tzPy5nZXRIaWdoU2NvcmUoKSA/PyAwLCB0aGlzLnNjb3JlKSxcbiAgICAgIGFjY3VyYWN5LFxuICAgICAgYmVzdFN0cmVhazogdGhpcy5iZXN0U3RyZWFrUnVuLFxuICAgICAgc2hpZnQ6IHRoaXMuc2hpZnQsXG4gICAgICBzb3J0ZWRDb3VudDogdGhpcy5zb3J0ZWRDb3VudCxcbiAgICAgIGNvcnJlY3RDb3VudDogdGhpcy5jb3JyZWN0Q291bnQsXG4gICAgfTtcbiAgICB0aGlzLmhvb2tzPy5vblNjcmVlbkNoYW5nZSgnZ2FtZW92ZXInLCBzdW1tYXJ5KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUmVjb3JkcygpOiB2b2lkIHtcbiAgICBjb25zdCBwcmV2SGlnaCA9IHRoaXMuaG9va3M/LmdldEhpZ2hTY29yZSgpID8/IDA7XG4gICAgY29uc3QgcHJldlN0cmVhayA9IHRoaXMuaG9va3M/LmdldEJlc3RTdHJlYWsoKSA/PyAwO1xuICAgIGlmICh0aGlzLnNjb3JlID4gcHJldkhpZ2ggfHwgdGhpcy5iZXN0U3RyZWFrUnVuID4gcHJldlN0cmVhaykge1xuICAgICAgdGhpcy5ob29rcz8ub25SZWNvcmRzVXBkYXRlZChcbiAgICAgICAgTWF0aC5tYXgocHJldkhpZ2gsIHRoaXMuc2NvcmUpLFxuICAgICAgICBNYXRoLm1heChwcmV2U3RyZWFrLCB0aGlzLmJlc3RTdHJlYWtSdW4pXG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICBpZiAoIXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBwYWQgPSBwYWRzWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICBjb25zdCBwcmVzc2VkID0gKGlkeDogbnVtYmVyKTogYm9vbGVhbiA9PiB7XG4gICAgICBjb25zdCBub3cgPSBCb29sZWFuKHBhZC5idXR0b25zW2lkeF0/LnByZXNzZWQpO1xuICAgICAgY29uc3Qgd2FzID0gQm9vbGVhbih0aGlzLnByZXZHYW1lcGFkQnV0dG9uc1tpZHhdKTtcbiAgICAgIHRoaXMucHJldkdhbWVwYWRCdXR0b25zW2lkeF0gPSBub3c7XG4gICAgICByZXR1cm4gbm93ICYmICF3YXM7XG4gICAgfTtcblxuICAgIGlmIChwcmVzc2VkKDEyKSkgdGhpcy5mbGlwR2F0ZSgnZmFjdCcpOyAgICAgICAvLyBELXBhZCBVcFxuICAgIGlmIChwcmVzc2VkKDEzKSkgdGhpcy5mbGlwR2F0ZSgnb3BpbmlvbicpOyAgICAvLyBELXBhZCBEb3duXG4gICAgaWYgKHByZXNzZWQoMCkpIHRoaXMuZmxpcEdhdGUoKTsgICAgICAgICAgICAgIC8vIEEgYnV0dG9uIHRvZ2dsZXMgZ2F0ZVxuICAgIGlmIChwcmVzc2VkKDIpKSB0aGlzLnNwbGl0RnJvbnRNaXhlZCgpOyAgICAgICAvLyBYIGJ1dHRvbiBzcGxpdHMgbWl4ZWRcbiAgICBpZiAocHJlc3NlZCgxKSB8fCBwcmVzc2VkKDMpKSB0aGlzLnVzZVN0YW1wKCk7IC8vIEIgLyBZIGJ1dHRvbiB1c2VzIHN0YW1wXG4gICAgaWYgKHByZXNzZWQoOSkpIHRoaXMucGF1c2VHYW1lKCk7ICAgICAgICAgICAgIC8vIFN0YXJ0IGJ1dHRvbiBwYXVzZXNcbiAgfVxuXG4gIC8vIC0tLSBGWCBIZWxwZXJzIC0tLVxuXG4gIHByaXZhdGUgdHJpZ2dlckZsYXNoKGNvbG9yOiBudW1iZXIsIGFscGhhOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbkZsYXNoLnNldEZpbGxTdHlsZShjb2xvciwgYWxwaGEpO1xuICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzLnNjcmVlbkZsYXNoKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5zY3JlZW5GbGFzaCxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDI4MCxcbiAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nVGV4dCh4OiBudW1iZXIsIHk6IG51bWJlciwgbGFiZWw6IHN0cmluZywgY29sb3I6IHN0cmluZywgZm9udFNpemU6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZSxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjMGYxNzJhJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmZ4TGF5ZXIuYWRkKHR4dCk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHR4dCxcbiAgICAgIHk6IHkgLSA0MixcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDc4MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHR4dC5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduQ29uZmV0dGkoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLmFkZC5yZWN0YW5nbGUoeCwgeSwgNywgNywgaSAlIDIgPT09IDAgPyBjb2xvciA6IENPTE9SX05FV1NQUklOVCk7XG4gICAgICB0aGlzLmZ4TGF5ZXIuYWRkKHApO1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIGNvdW50ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC40O1xuICAgICAgY29uc3QgZGlzdCA9IDMyICsgTWF0aC5yYW5kb20oKSAqIDU0O1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogcCxcbiAgICAgICAgeDogeCArIE1hdGguY29zKGFuZ2xlKSAqIGRpc3QsXG4gICAgICAgIHk6IHkgKyBNYXRoLnNpbihhbmdsZSkgKiBkaXN0LFxuICAgICAgICBhbmdsZTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMzYwLFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgZHVyYXRpb246IDQyMCArIE1hdGgucmFuZG9tKCkgKiAyMDAsXG4gICAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBwLmRlc3Ryb3koKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZGVzdHJveVN0cmlwKHN0cmlwOiBBY3RpdmVTdHJpcCk6IHZvaWQge1xuICAgIGNvbnN0IGlkeCA9IHRoaXMuYWN0aXZlU3RyaXBzLmluZGV4T2Yoc3RyaXApO1xuICAgIGlmIChpZHggIT09IC0xKSB0aGlzLmFjdGl2ZVN0cmlwcy5zcGxpY2UoaWR4LCAxKTtcbiAgICBpZiAoc3RyaXAuY29udGFpbmVyICYmIHN0cmlwLmNvbnRhaW5lci5hY3RpdmUpIHtcbiAgICAgIHN0cmlwLmNvbnRhaW5lci5kZXN0cm95KHRydWUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJBbGxTdHJpcHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBzdHJpcCBvZiBbLi4udGhpcy5hY3RpdmVTdHJpcHNdKSB7XG4gICAgICB0aGlzLmRlc3Ryb3lTdHJpcChzdHJpcCk7XG4gICAgfVxuICAgIHRoaXMuYWN0aXZlU3RyaXBzID0gW107XG4gIH1cblxuICBwdWJsaWMgZ2V0U3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGhpZ2hTY29yZTogTWF0aC5tYXgodGhpcy5ob29rcz8uZ2V0SGlnaFNjb3JlKCkgPz8gMCwgdGhpcy5zY29yZSksXG4gICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgYmVzdFN0cmVhazogTWF0aC5tYXgodGhpcy5ob29rcz8uZ2V0QmVzdFN0cmVhaygpID8/IDAsIHRoaXMuYmVzdFN0cmVha1J1biksXG4gICAgICByZXB1dGF0aW9uOiB0aGlzLnJlcHV0YXRpb24sXG4gICAgICBtYXhSZXB1dGF0aW9uOiBNQVhfUkVQVVRBVElPTixcbiAgICAgIGxpdmVzOiBNYXRoLmNlaWwodGhpcy5yZXB1dGF0aW9uIC8gTUlTVEFLRV9QRU5BTFRZKSxcbiAgICAgIHNoaWZ0OiB0aGlzLnNoaWZ0LFxuICAgICAgZ2F0ZVRhcmdldDogdGhpcy5nYXRlVGFyZ2V0LFxuICAgICAgc3RhbXBDaGFyZ2U6IE1hdGgucm91bmQodGhpcy5zdGFtcENoYXJnZSksXG4gICAgICBzdGFtcFJlYWR5OiB0aGlzLnN0YW1wQ2hhcmdlID49IDEwMCxcbiAgICAgIGFjdGl2ZVN0cmlwczogdGhpcy5hY3RpdmVTdHJpcHMuZmlsdGVyKChzKSA9PiBzLnN0YXRlID09PSAnYmVsdCcpLmxlbmd0aCxcbiAgICAgIHNvcnRlZENvdW50OiB0aGlzLnNvcnRlZENvdW50LFxuICAgICAgY29ycmVjdENvdW50OiB0aGlzLmNvcnJlY3RDb3VudCxcbiAgICAgIHBsYXllcjogeyB4OiBNYXRoLnJvdW5kKHRoaXMuZ2F0ZVgpLCB5OiBNYXRoLnJvdW5kKHRoaXMuYmVsdFkpIH0sXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCB7IE1peGVkU2VudGVuY2VTcGVjLCBTaGlmdENvbmZpZywgU2ltcGxlU2VudGVuY2VTcGVjIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgU0hJRlRfQ09ORklHUzogU2hpZnRDb25maWdbXSA9IFtcbiAge1xuICAgIHNoaWZ0OiAxLFxuICAgIHRpdGxlOiAnU0hJRlQgMTogTU9STklORyBXSVJFJyxcbiAgICBzdWJ0aXRsZTogJ0NsZWFyIEZhY3RzIHZzLiBDbGVhciBPcGluaW9ucycsXG4gICAgYmVsdFNwZWVkOiA4OCxcbiAgICBzcGF3bkludGVydmFsOiA1LjIsXG4gICAgbWl4ZWRDaGFuY2U6IDAuMCxcbiAgICBwcmlvcml0eUNoYW5jZTogMC4yMixcbiAgICB0YXJnZXRTb3J0czogNyxcbiAgfSxcbiAge1xuICAgIHNoaWZ0OiAyLFxuICAgIHRpdGxlOiAnU0hJRlQgMjogREFUQSBERVNLJyxcbiAgICBzdWJ0aXRsZTogJ0RhdGEgTWFya2VycyAmIFZhbHVlIEp1ZGdtZW50cycsXG4gICAgYmVsdFNwZWVkOiAxMDIsXG4gICAgc3Bhd25JbnRlcnZhbDogNC43LFxuICAgIG1peGVkQ2hhbmNlOiAwLjE1LFxuICAgIHByaW9yaXR5Q2hhbmNlOiAwLjIyLFxuICAgIHRhcmdldFNvcnRzOiAxNixcbiAgfSxcbiAge1xuICAgIHNoaWZ0OiAzLFxuICAgIHRpdGxlOiAnU0hJRlQgMzogTUlYRUQgRURJVElPTicsXG4gICAgc3VidGl0bGU6ICdTcGxpdCBGYWN0ICYgT3BpbmlvbiBDbGF1c2VzIScsXG4gICAgYmVsdFNwZWVkOiAxMTIsXG4gICAgc3Bhd25JbnRlcnZhbDogNC41LFxuICAgIG1peGVkQ2hhbmNlOiAwLjQ1LFxuICAgIHByaW9yaXR5Q2hhbmNlOiAwLjI0LFxuICAgIHRhcmdldFNvcnRzOiAyNixcbiAgfSxcbiAge1xuICAgIHNoaWZ0OiA0LFxuICAgIHRpdGxlOiAnU0hJRlQgNDogUFJJTUUgREVBRExJTkUnLFxuICAgIHN1YnRpdGxlOiAnSGlnaC1TcGVlZCBWZXJpZmljYXRpb24gUHJlc3MnLFxuICAgIGJlbHRTcGVlZDogMTI2LFxuICAgIHNwYXduSW50ZXJ2YWw6IDQuMSxcbiAgICBtaXhlZENoYW5jZTogMC41MixcbiAgICBwcmlvcml0eUNoYW5jZTogMC4yNSxcbiAgICB0YXJnZXRTb3J0czogMzgsXG4gIH0sXG4gIHtcbiAgICBzaGlmdDogNSxcbiAgICB0aXRsZTogJ1NISUZUIDU6IEJSRUFLSU5HIE5FV1MnLFxuICAgIHN1YnRpdGxlOiAnTWFzdGVyIENvcHktRWRpdG9yIEJsaXR6JyxcbiAgICBiZWx0U3BlZWQ6IDE0MCxcbiAgICBzcGF3bkludGVydmFsOiAzLjcsXG4gICAgbWl4ZWRDaGFuY2U6IDAuNTUsXG4gICAgcHJpb3JpdHlDaGFuY2U6IDAuMjgsXG4gICAgdGFyZ2V0U29ydHM6IDk5OTksXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgU0lNUExFX1NFTlRFTkNFUzogU2ltcGxlU2VudGVuY2VTcGVjW10gPSBbXG4gIC8vIC0tLSBTSElGVCAxOiBDbGVhciBGYWN0cyAtLS1cbiAge1xuICAgIGlkOiAnZjEnLFxuICAgIGtpbmQ6ICdmYWN0JyxcbiAgICB0ZXh0OiAnV2F0ZXIgZnJlZXplcyBhdCAzMiBkZWdyZWVzIEZhaHJlbmhlaXQuJyxcbiAgICB0cmlnZ2VyczogW1xuICAgICAgeyBtYXRjaDogJzMyJywga2luZDogJ2ZhY3QnIH0sXG4gICAgICB7IG1hdGNoOiAnZGVncmVlcycsIGtpbmQ6ICdmYWN0JyB9LFxuICAgICAgeyBtYXRjaDogJ2ZhaHJlbmhlaXQnLCBraW5kOiAnZmFjdCcgfSxcbiAgICBdLFxuICAgIGV4cGxhbmF0aW9uOiAnXCIzMiBkZWdyZWVzIEZhaHJlbmhlaXRcIiBpcyBhIG1lYXN1cmFibGUgc2NpZW50aWZpYyBmYWN0IFx1MjE5MiBOZXdzIFdpcmUuJyxcbiAgICBtaW5TaGlmdDogMSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZjInLFxuICAgIGtpbmQ6ICdmYWN0JyxcbiAgICB0ZXh0OiAnVGhlIGNpdHkgbGlicmFyeSBoYXMgNDgsMDAwIGJvb2tzIG9uIGl0cyBzaGVsdmVzLicsXG4gICAgdHJpZ2dlcnM6IFtcbiAgICAgIHsgbWF0Y2g6ICc0OCwwMDAnLCBraW5kOiAnZmFjdCcgfSxcbiAgICAgIHsgbWF0Y2g6ICdib29rcycsIGtpbmQ6ICdmYWN0JyB9LFxuICAgIF0sXG4gICAgZXhwbGFuYXRpb246ICdcIjQ4LDAwMCBib29rc1wiIGlzIGEgY291bnRhYmxlLCB2ZXJpZmlhYmxlIG51bWJlciBcdTIxOTIgTmV3cyBXaXJlLicsXG4gICAgbWluU2hpZnQ6IDEsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2YzJyxcbiAgICBraW5kOiAnZmFjdCcsXG4gICAgdGV4dDogJ0Egc3BpZGVyIGhhcyBlaWdodCBsZWdzIGFuZCB0d28gYm9keSBzZWdtZW50cy4nLFxuICAgIHRyaWdnZXJzOiBbXG4gICAgICB7IG1hdGNoOiAnZWlnaHQnLCBraW5kOiAnZmFjdCcgfSxcbiAgICAgIHsgbWF0Y2g6ICd0d28nLCBraW5kOiAnZmFjdCcgfSxcbiAgICBdLFxuICAgIGV4cGxhbmF0aW9uOiAnQ291bnRpbmcgXCJlaWdodCBsZWdzXCIgY2FuIGJlIGNoZWNrZWQgYW5kIHZlcmlmaWVkIFx1MjE5MiBOZXdzIFdpcmUuJyxcbiAgICBtaW5TaGlmdDogMSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZjQnLFxuICAgIGtpbmQ6ICdmYWN0JyxcbiAgICB0ZXh0OiAnVGhlIG5ldyBzY2llbmNlIG11c2V1bSBvcGVuZWQgaW4gMjAyNC4nLFxuICAgIHRyaWdnZXJzOiBbXG4gICAgICB7IG1hdGNoOiAnb3BlbmVkJywga2luZDogJ2ZhY3QnIH0sXG4gICAgICB7IG1hdGNoOiAnMjAyNCcsIGtpbmQ6ICdmYWN0JyB9LFxuICAgIF0sXG4gICAgZXhwbGFuYXRpb246ICdPcGVuaW5nIHllYXIgXCIyMDI0XCIgaXMgYSB2ZXJpZmlhYmxlIGhpc3RvcmljYWwgZGF0ZSBcdTIxOTIgTmV3cyBXaXJlLicsXG4gICAgbWluU2hpZnQ6IDEsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Y1JyxcbiAgICBraW5kOiAnZmFjdCcsXG4gICAgdGV4dDogJ0VhcnRoIG9yYml0cyB0aGUgU3VuIG9uY2UgZXZlcnkgMzY1IGRheXMuJyxcbiAgICB0cmlnZ2VyczogW1xuICAgICAgeyBtYXRjaDogJ29yYml0cycsIGtpbmQ6ICdmYWN0JyB9LFxuICAgICAgeyBtYXRjaDogJzM2NScsIGtpbmQ6ICdmYWN0JyB9LFxuICAgICAgeyBtYXRjaDogJ2RheXMnLCBraW5kOiAnZmFjdCcgfSxcbiAgICBdLFxuICAgIGV4cGxhbmF0aW9uOiAnXCIzNjUgZGF5c1wiIGlzIGEgbWVhc3VyYWJsZSBhc3Ryb25vbWljYWwgZmFjdCBcdTIxOTIgTmV3cyBXaXJlLicsXG4gICAgbWluU2hpZnQ6IDEsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2Y2JyxcbiAgICBraW5kOiAnZmFjdCcsXG4gICAgdGV4dDogJ1RoZSByaXZlciB0cmFpbCBtZWFzdXJlcyAxMiBtaWxlcyBmcm9tIHN0YXJ0IHRvIGZpbmlzaC4nLFxuICAgIHRyaWdnZXJzOiBbXG4gICAgICB7IG1hdGNoOiAnbWVhc3VyZXMnLCBraW5kOiAnZmFjdCcgfSxcbiAgICAgIHsgbWF0Y2g6ICcxMicsIGtpbmQ6ICdmYWN0JyB9LFxuICAgICAgeyBtYXRjaDogJ21pbGVzJywga2luZDogJ2ZhY3QnIH0sXG4gICAgXSxcbiAgICBleHBsYW5hdGlvbjogJ1wiMTIgbWlsZXNcIiBpcyBhIG1lYXN1cmFibGUgZGlzdGFuY2UgXHUyMTkyIE5ld3MgV2lyZS4nLFxuICAgIG1pblNoaWZ0OiAxLFxuICB9LFxuICB7XG4gICAgaWQ6ICdmNycsXG4gICAga2luZDogJ2ZhY3QnLFxuICAgIHRleHQ6ICdQZW5ndWlucyBhcmUgYmlyZHMgdGhhdCBzd2ltIGJ1dCBjYW5ub3QgZmx5LicsXG4gICAgdHJpZ2dlcnM6IFtcbiAgICAgIHsgbWF0Y2g6ICdiaXJkcycsIGtpbmQ6ICdmYWN0JyB9LFxuICAgICAgeyBtYXRjaDogJ3N3aW0nLCBraW5kOiAnZmFjdCcgfSxcbiAgICBdLFxuICAgIGV4cGxhbmF0aW9uOiAnT2JzZXJ2YWJsZSBhbmltYWwgdHJhaXRzIGFyZSB2ZXJpZmlhYmxlIGZhY3RzIFx1MjE5MiBOZXdzIFdpcmUuJyxcbiAgICBtaW5TaGlmdDogMSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZjgnLFxuICAgIGtpbmQ6ICdmYWN0JyxcbiAgICB0ZXh0OiAnUmFpbiBmZWxsIGZvciBmb3VyIGhvdXJzIG9uIFR1ZXNkYXkgbW9ybmluZy4nLFxuICAgIHRyaWdnZXJzOiBbXG4gICAgICB7IG1hdGNoOiAnZm91cicsIGtpbmQ6ICdmYWN0JyB9LFxuICAgICAgeyBtYXRjaDogJ2hvdXJzJywga2luZDogJ2ZhY3QnIH0sXG4gICAgICB7IG1hdGNoOiAndHVlc2RheScsIGtpbmQ6ICdmYWN0JyB9LFxuICAgIF0sXG4gICAgZXhwbGFuYXRpb246ICdcIkZvdXIgaG91cnMgb24gVHVlc2RheVwiIGlzIGEgcmVjb3JkZWQgd2VhdGhlciBmYWN0IFx1MjE5MiBOZXdzIFdpcmUuJyxcbiAgICBtaW5TaGlmdDogMSxcbiAgfSxcblxuICAvLyAtLS0gU0hJRlQgMTogQ2xlYXIgT3BpbmlvbnMgLS0tXG4gIHtcbiAgICBpZDogJ28xJyxcbiAgICBraW5kOiAnb3BpbmlvbicsXG4gICAgdGV4dDogJ01pbnQgY2hvY29sYXRlIGNoaXAgaXMgdGhlIGJlc3QgaWNlIGNyZWFtIGZsYXZvci4nLFxuICAgIHRyaWdnZXJzOiBbeyBtYXRjaDogJ2Jlc3QnLCBraW5kOiAnb3BpbmlvbicgfV0sXG4gICAgZXhwbGFuYXRpb246ICdcImJlc3RcIiBpcyBhIHBlcnNvbmFsIHByZWZlcmVuY2UgLyB2YWx1ZSBqdWRnbWVudCBcdTIxOTIgT3AtRWQgRGVzay4nLFxuICAgIG1pblNoaWZ0OiAxLFxuICB9LFxuICB7XG4gICAgaWQ6ICdvMicsXG4gICAga2luZDogJ29waW5pb24nLFxuICAgIHRleHQ6ICdNb25kYXkgbW9ybmluZyB0cmFmZmljIGlzIGNvbXBsZXRlbHkgdW5iZWFyYWJsZS4nLFxuICAgIHRyaWdnZXJzOiBbeyBtYXRjaDogJ3VuYmVhcmFibGUnLCBraW5kOiAnb3BpbmlvbicgfV0sXG4gICAgZXhwbGFuYXRpb246ICdcInVuYmVhcmFibGVcIiBleHByZXNzZXMgYSBwZXJzb25hbCBmZWVsaW5nIFx1MjE5MiBPcC1FZCBEZXNrLicsXG4gICAgbWluU2hpZnQ6IDEsXG4gIH0sXG4gIHtcbiAgICBpZDogJ28zJyxcbiAgICBraW5kOiAnb3BpbmlvbicsXG4gICAgdGV4dDogJ0xvbmcgY2hlc3MgbWF0Y2hlcyBhcmUgdGhlIG1vc3QgYm9yaW5nIGdhbWVzIHRvIHdhdGNoLicsXG4gICAgdHJpZ2dlcnM6IFtcbiAgICAgIHsgbWF0Y2g6ICdtb3N0Jywga2luZDogJ29waW5pb24nIH0sXG4gICAgICB7IG1hdGNoOiAnYm9yaW5nJywga2luZDogJ29waW5pb24nIH0sXG4gICAgXSxcbiAgICBleHBsYW5hdGlvbjogJ1wiYm9yaW5nXCIgaXMgYSBzdWJqZWN0aXZlIGp1ZGdtZW50LCBub3QgYSBmYWN0IFx1MjE5MiBPcC1FZCBEZXNrLicsXG4gICAgbWluU2hpZnQ6IDEsXG4gIH0sXG4gIHtcbiAgICBpZDogJ280JyxcbiAgICBraW5kOiAnb3BpbmlvbicsXG4gICAgdGV4dDogJ1RoZSBuZXcgcGFyayBjdXJmZXcgcnVsZSBmZWVscyB0b3RhbGx5IHVuZmFpci4nLFxuICAgIHRyaWdnZXJzOiBbXG4gICAgICB7IG1hdGNoOiAnZmVlbHMnLCBraW5kOiAnb3BpbmlvbicgfSxcbiAgICAgIHsgbWF0Y2g6ICd1bmZhaXInLCBraW5kOiAnb3BpbmlvbicgfSxcbiAgICBdLFxuICAgIGV4cGxhbmF0aW9uOiAnXCJ1bmZhaXJcIiBpcyBhIHZhbHVlIGp1ZGdtZW50IHRoYXQgcGVvcGxlIGNhbiBkZWJhdGUgXHUyMTkyIE9wLUVkIERlc2suJyxcbiAgICBtaW5TaGlmdDogMSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbzUnLFxuICAgIGtpbmQ6ICdvcGluaW9uJyxcbiAgICB0ZXh0OiAnQXV0dW1uIGlzIGRlZmluaXRlbHkgdGhlIHByZXR0aWVzdCBzZWFzb24gb2YgdGhlIHllYXIuJyxcbiAgICB0cmlnZ2VyczogW1xuICAgICAgeyBtYXRjaDogJ2RlZmluaXRlbHknLCBraW5kOiAnb3BpbmlvbicgfSxcbiAgICAgIHsgbWF0Y2g6ICdwcmV0dGllc3QnLCBraW5kOiAnb3BpbmlvbicgfSxcbiAgICBdLFxuICAgIGV4cGxhbmF0aW9uOiAnXCJwcmV0dGllc3RcIiBpcyBhbiBvcGluaW9uIGFib3V0IGJlYXV0eSBcdTIxOTIgT3AtRWQgRGVzay4nLFxuICAgIG1pblNoaWZ0OiAxLFxuICB9LFxuICB7XG4gICAgaWQ6ICdvNicsXG4gICAga2luZDogJ29waW5pb24nLFxuICAgIHRleHQ6ICdUaGF0IG15c3Rlcnkgbm92ZWwgaGFkIGEgdGVycmlibGUgZW5kaW5nLicsXG4gICAgdHJpZ2dlcnM6IFt7IG1hdGNoOiAndGVycmlibGUnLCBraW5kOiAnb3BpbmlvbicgfV0sXG4gICAgZXhwbGFuYXRpb246ICdcInRlcnJpYmxlXCIgaXMgYSBzdWJqZWN0aXZlIGNyaXRpcXVlIFx1MjE5MiBPcC1FZCBEZXNrLicsXG4gICAgbWluU2hpZnQ6IDEsXG4gIH0sXG4gIHtcbiAgICBpZDogJ283JyxcbiAgICBraW5kOiAnb3BpbmlvbicsXG4gICAgdGV4dDogJ0dvbGRlbiByZXRyaWV2ZXJzIGFyZSB0aGUgZnJpZW5kbGllc3QgcGV0cyBldmVyLicsXG4gICAgdHJpZ2dlcnM6IFtcbiAgICAgIHsgbWF0Y2g6ICdmcmllbmRsaWVzdCcsIGtpbmQ6ICdvcGluaW9uJyB9LFxuICAgICAgeyBtYXRjaDogJ2V2ZXInLCBraW5kOiAnb3BpbmlvbicgfSxcbiAgICBdLFxuICAgIGV4cGxhbmF0aW9uOiAnXCJmcmllbmRsaWVzdCBldmVyXCIgY2Fubm90IGJlIG9iamVjdGl2ZWx5IG1lYXN1cmVkIFx1MjE5MiBPcC1FZCBEZXNrLicsXG4gICAgbWluU2hpZnQ6IDEsXG4gIH0sXG4gIHtcbiAgICBpZDogJ284JyxcbiAgICBraW5kOiAnb3BpbmlvbicsXG4gICAgdGV4dDogJ1NrYXRlYm9hcmRpbmcgaXMgd2F5IG1vcmUgZXhjaXRpbmcgdGhhbiBzd2ltbWluZy4nLFxuICAgIHRyaWdnZXJzOiBbeyBtYXRjaDogJ2V4Y2l0aW5nJywga2luZDogJ29waW5pb24nIH1dLFxuICAgIGV4cGxhbmF0aW9uOiAnXCJleGNpdGluZ1wiIGRlcGVuZHMgb24gcGVyc29uYWwgdGFzdGUgXHUyMTkyIE9wLUVkIERlc2suJyxcbiAgICBtaW5TaGlmdDogMSxcbiAgfSxcblxuICAvLyAtLS0gU0hJRlQgMjogVHJpY2tpZXIgRGF0YSBNYXJrZXJzICYgVmFsdWUgSnVkZ21lbnRzIC0tLVxuICB7XG4gICAgaWQ6ICdmOScsXG4gICAga2luZDogJ2ZhY3QnLFxuICAgIHRleHQ6ICdUaGUgc3VydmV5IHJlY29yZGVkIDYyIHBlcmNlbnQgc3VwcG9ydCBmb3IgYmlrZSBsYW5lcy4nLFxuICAgIHRyaWdnZXJzOiBbXG4gICAgICB7IG1hdGNoOiAncmVjb3JkZWQnLCBraW5kOiAnZmFjdCcgfSxcbiAgICAgIHsgbWF0Y2g6ICc2MicsIGtpbmQ6ICdmYWN0JyB9LFxuICAgICAgeyBtYXRjaDogJ3BlcmNlbnQnLCBraW5kOiAnZmFjdCcgfSxcbiAgICBdLFxuICAgIGV4cGxhbmF0aW9uOiAnUmVwb3J0aW5nIGEgbWVhc3VyZWQgXCI2MiBwZXJjZW50XCIgc3VydmV5IHJlc3VsdCBpcyBhIGZhY3QgXHUyMTkyIE5ld3MgV2lyZS4nLFxuICAgIG1pblNoaWZ0OiAyLFxuICB9LFxuICB7XG4gICAgaWQ6ICdmMTAnLFxuICAgIGtpbmQ6ICdmYWN0JyxcbiAgICB0ZXh0OiAnQSBnaWFudCByZWR3b29kIHRyZWUgY2FuIGdyb3cgdGFsbGVyIHRoYW4gMzAwIGZlZXQuJyxcbiAgICB0cmlnZ2VyczogW1xuICAgICAgeyBtYXRjaDogJzMwMCcsIGtpbmQ6ICdmYWN0JyB9LFxuICAgICAgeyBtYXRjaDogJ2ZlZXQnLCBraW5kOiAnZmFjdCcgfSxcbiAgICBdLFxuICAgIGV4cGxhbmF0aW9uOiAnSGVpZ2h0IG9mIFwiMzAwIGZlZXRcIiBpcyBtZWFzdXJhYmxlIGRhdGEgXHUyMTkyIE5ld3MgV2lyZS4nLFxuICAgIG1pblNoaWZ0OiAyLFxuICB9LFxuICB7XG4gICAgaWQ6ICdmMTEnLFxuICAgIGtpbmQ6ICdmYWN0JyxcbiAgICB0ZXh0OiAnT3VyIHRvd24gY291bmNpbCB2b3RlZCA1IHRvIDIgdG8gcmVwYWlyIHRoZSBicmlkZ2UuJyxcbiAgICB0cmlnZ2VyczogW1xuICAgICAgeyBtYXRjaDogJ3ZvdGVkJywga2luZDogJ2ZhY3QnIH0sXG4gICAgICB7IG1hdGNoOiAnNScsIGtpbmQ6ICdmYWN0JyB9LFxuICAgICAgeyBtYXRjaDogJzInLCBraW5kOiAnZmFjdCcgfSxcbiAgICBdLFxuICAgIGV4cGxhbmF0aW9uOiAnQW4gb2ZmaWNpYWwgXCI1IHRvIDJcIiB2b3RlIHRhbGx5IGlzIHB1YmxpYyByZWNvcmQgXHUyMTkyIE5ld3MgV2lyZS4nLFxuICAgIG1pblNoaWZ0OiAyLFxuICB9LFxuICB7XG4gICAgaWQ6ICdmMTInLFxuICAgIGtpbmQ6ICdmYWN0JyxcbiAgICB0ZXh0OiAnTWVyY3VyeSBpcyB0aGUgY2xvc2VzdCBwbGFuZXQgdG8gdGhlIFN1bi4nLFxuICAgIHRyaWdnZXJzOiBbXG4gICAgICB7IG1hdGNoOiAnbWVyY3VyeScsIGtpbmQ6ICdmYWN0JyB9LFxuICAgICAgeyBtYXRjaDogJ2Nsb3Nlc3QnLCBraW5kOiAnZmFjdCcgfSxcbiAgICBdLFxuICAgIGV4cGxhbmF0aW9uOiAnRGlzdGFuY2UgZnJvbSB0aGUgU3VuIGlzIG9iamVjdGl2ZWx5IG1lYXN1cmVkIFx1MjE5MiBOZXdzIFdpcmUuJyxcbiAgICBtaW5TaGlmdDogMixcbiAgfSxcbiAge1xuICAgIGlkOiAnZjEzJyxcbiAgICBraW5kOiAnZmFjdCcsXG4gICAgdGV4dDogJ1RoZSBmZXJyeSBkZXBhcnRzIFBpZXIgNCBldmVyeSAzMCBtaW51dGVzLicsXG4gICAgdHJpZ2dlcnM6IFtcbiAgICAgIHsgbWF0Y2g6ICdwaWVyJywga2luZDogJ2ZhY3QnIH0sXG4gICAgICB7IG1hdGNoOiAnMzAnLCBraW5kOiAnZmFjdCcgfSxcbiAgICAgIHsgbWF0Y2g6ICdtaW51dGVzJywga2luZDogJ2ZhY3QnIH0sXG4gICAgXSxcbiAgICBleHBsYW5hdGlvbjogJ0EgcG9zdGVkIFwiMzAgbWludXRlc1wiIHNjaGVkdWxlIGlzIHZlcmlmaWFibGUgXHUyMTkyIE5ld3MgV2lyZS4nLFxuICAgIG1pblNoaWZ0OiAyLFxuICB9LFxuICB7XG4gICAgaWQ6ICdvOScsXG4gICAga2luZDogJ29waW5pb24nLFxuICAgIHRleHQ6ICdFdmVyeSBzY2hvb2wgc2hvdWxkIHRlYWNoIHN0dWRlbnRzIGhvdyB0byBjb29rLicsXG4gICAgdHJpZ2dlcnM6IFt7IG1hdGNoOiAnc2hvdWxkJywga2luZDogJ29waW5pb24nIH1dLFxuICAgIGV4cGxhbmF0aW9uOiAnXCJzaG91bGRcIiBtYWtlcyBhIHJlY29tbWVuZGF0aW9uLCBub3QgYSB2ZXJpZmlhYmxlIGZhY3QgXHUyMTkyIE9wLUVkIERlc2suJyxcbiAgICBtaW5TaGlmdDogMixcbiAgfSxcbiAge1xuICAgIGlkOiAnbzEwJyxcbiAgICBraW5kOiAnb3BpbmlvbicsXG4gICAgdGV4dDogJ1RoZSBkb3dudG93biBzdGF0dWUgbG9va3Mgb3V0ZGF0ZWQgYW5kIGR1bGwuJyxcbiAgICB0cmlnZ2VyczogW1xuICAgICAgeyBtYXRjaDogJ291dGRhdGVkJywga2luZDogJ29waW5pb24nIH0sXG4gICAgICB7IG1hdGNoOiAnZHVsbCcsIGtpbmQ6ICdvcGluaW9uJyB9LFxuICAgIF0sXG4gICAgZXhwbGFuYXRpb246ICdcIm91dGRhdGVkXCIgYW5kIFwiZHVsbFwiIGFyZSBhZXN0aGV0aWMganVkZ21lbnRzIFx1MjE5MiBPcC1FZCBEZXNrLicsXG4gICAgbWluU2hpZnQ6IDIsXG4gIH0sXG4gIHtcbiAgICBpZDogJ28xMScsXG4gICAga2luZDogJ29waW5pb24nLFxuICAgIHRleHQ6ICdCdWlsZGluZyBhIHNlY29uZCBzdGFkaXVtIHdvdWxkIGJlIGEgd2FzdGVmdWwgbWlzdGFrZS4nLFxuICAgIHRyaWdnZXJzOiBbXG4gICAgICB7IG1hdGNoOiAnd2FzdGVmdWwnLCBraW5kOiAnb3BpbmlvbicgfSxcbiAgICAgIHsgbWF0Y2g6ICdtaXN0YWtlJywga2luZDogJ29waW5pb24nIH0sXG4gICAgXSxcbiAgICBleHBsYW5hdGlvbjogJ1wid2FzdGVmdWwgbWlzdGFrZVwiIGlzIGEgdmFsdWUganVkZ21lbnQgXHUyMTkyIE9wLUVkIERlc2suJyxcbiAgICBtaW5TaGlmdDogMixcbiAgfSxcbiAge1xuICAgIGlkOiAnbzEyJyxcbiAgICBraW5kOiAnb3BpbmlvbicsXG4gICAgdGV4dDogJ0hlciBwaWFubyBzb2xvIHdhcyB0aGUgbW9zdCBicmlsbGlhbnQgcGVyZm9ybWFuY2UgdG9uaWdodC4nLFxuICAgIHRyaWdnZXJzOiBbeyBtYXRjaDogJ2JyaWxsaWFudCcsIGtpbmQ6ICdvcGluaW9uJyB9XSxcbiAgICBleHBsYW5hdGlvbjogJ1wiYnJpbGxpYW50XCIgaXMgcHJhaXNlIGJhc2VkIG9uIG9waW5pb24gXHUyMTkyIE9wLUVkIERlc2suJyxcbiAgICBtaW5TaGlmdDogMixcbiAgfSxcbiAge1xuICAgIGlkOiAnbzEzJyxcbiAgICBraW5kOiAnb3BpbmlvbicsXG4gICAgdGV4dDogJ0hvbWV3b3JrIG9uIHdlZWtlbmRzIGlzIGNvbXBsZXRlbHkgdW5uZWNlc3NhcnkuJyxcbiAgICB0cmlnZ2VyczogW3sgbWF0Y2g6ICd1bm5lY2Vzc2FyeScsIGtpbmQ6ICdvcGluaW9uJyB9XSxcbiAgICBleHBsYW5hdGlvbjogJ1widW5uZWNlc3NhcnlcIiBpcyBhIGRlYmF0YWJsZSB2aWV3cG9pbnQgXHUyMTkyIE9wLUVkIERlc2suJyxcbiAgICBtaW5TaGlmdDogMixcbiAgfSxcbiAge1xuICAgIGlkOiAnbzE0JyxcbiAgICBraW5kOiAnb3BpbmlvbicsXG4gICAgdGV4dDogJ1RoZSBuZXcgZWxlY3RyaWMgYnVzZXMgYXJlIG92ZXJyYXRlZCBieSBjb21tdXRlcnMuJyxcbiAgICB0cmlnZ2VyczogW3sgbWF0Y2g6ICdvdmVycmF0ZWQnLCBraW5kOiAnb3BpbmlvbicgfV0sXG4gICAgZXhwbGFuYXRpb246ICdcIm92ZXJyYXRlZFwiIGlzIGEgc3ViamVjdGl2ZSB2YWx1ZSBqdWRnbWVudCBcdTIxOTIgT3AtRWQgRGVzay4nLFxuICAgIG1pblNoaWZ0OiAyLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IE1JWEVEX1NFTlRFTkNFUzogTWl4ZWRTZW50ZW5jZVNwZWNbXSA9IFtcbiAge1xuICAgIGlkOiAnbTEnLFxuICAgIGtpbmQ6ICdtaXhlZCcsXG4gICAgbGVmdFRleHQ6ICdUaGUgYnJpZGdlIG9wZW5lZCBpbiAxOTk4LCcsXG4gICAgbGVmdEtpbmQ6ICdmYWN0JyxcbiAgICBsZWZ0VHJpZ2dlcnM6IFtcbiAgICAgIHsgbWF0Y2g6ICdvcGVuZWQnLCBraW5kOiAnZmFjdCcgfSxcbiAgICAgIHsgbWF0Y2g6ICcxOTk4Jywga2luZDogJ2ZhY3QnIH0sXG4gICAgXSxcbiAgICBsZWZ0RXhwbGFuYXRpb246ICdcIm9wZW5lZCBpbiAxOTk4XCIgaXMgYSB2ZXJpZmlhYmxlIGRhdGUgXHUyMTkyIE5ld3MgV2lyZS4nLFxuICAgIHJpZ2h0VGV4dDogJ2FuZCBpdCBpcyB0aGUgdWdsaWVzdCBicmlkZ2UgaW4gdG93bi4nLFxuICAgIHJpZ2h0S2luZDogJ29waW5pb24nLFxuICAgIHJpZ2h0VHJpZ2dlcnM6IFt7IG1hdGNoOiAndWdsaWVzdCcsIGtpbmQ6ICdvcGluaW9uJyB9XSxcbiAgICByaWdodEV4cGxhbmF0aW9uOiAnXCJ1Z2xpZXN0XCIgaXMgYSBzdWJqZWN0aXZlIG9waW5pb24gXHUyMTkyIE9wLUVkIERlc2suJyxcbiAgICBtaW5TaGlmdDogMixcbiAgfSxcbiAge1xuICAgIGlkOiAnbTInLFxuICAgIGtpbmQ6ICdtaXhlZCcsXG4gICAgbGVmdFRleHQ6ICdUaGUgZmlsbSBydW5zIDE0MCBtaW51dGVzLCcsXG4gICAgbGVmdEtpbmQ6ICdmYWN0JyxcbiAgICBsZWZ0VHJpZ2dlcnM6IFtcbiAgICAgIHsgbWF0Y2g6ICcxNDAnLCBraW5kOiAnZmFjdCcgfSxcbiAgICAgIHsgbWF0Y2g6ICdtaW51dGVzJywga2luZDogJ2ZhY3QnIH0sXG4gICAgXSxcbiAgICBsZWZ0RXhwbGFuYXRpb246ICdcIjE0MCBtaW51dGVzXCIgaXMgYSBtZWFzdXJhYmxlIHJ1bnRpbWUgXHUyMTkyIE5ld3MgV2lyZS4nLFxuICAgIHJpZ2h0VGV4dDogJ2J1dCB0aGUgc3RvcnkgaXMgcGFpbmZ1bGx5IGJvcmluZy4nLFxuICAgIHJpZ2h0S2luZDogJ29waW5pb24nLFxuICAgIHJpZ2h0VHJpZ2dlcnM6IFt7IG1hdGNoOiAnYm9yaW5nJywga2luZDogJ29waW5pb24nIH1dLFxuICAgIHJpZ2h0RXhwbGFuYXRpb246ICdcImJvcmluZ1wiIGlzIGEgcGVyc29uYWwgY3JpdGlxdWUgXHUyMTkyIE9wLUVkIERlc2suJyxcbiAgICBtaW5TaGlmdDogMixcbiAgfSxcbiAge1xuICAgIGlkOiAnbTMnLFxuICAgIGtpbmQ6ICdtaXhlZCcsXG4gICAgbGVmdFRleHQ6ICdUaGF0IHJvbGxlciBjb2FzdGVyIGlzIHdheSB0b28gc2NhcnksJyxcbiAgICBsZWZ0S2luZDogJ29waW5pb24nLFxuICAgIGxlZnRUcmlnZ2VyczogW3sgbWF0Y2g6ICdzY2FyeScsIGtpbmQ6ICdvcGluaW9uJyB9XSxcbiAgICBsZWZ0RXhwbGFuYXRpb246ICdcInNjYXJ5XCIgZGVwZW5kcyBvbiBwZXJzb25hbCBmZWVsaW5ncyBcdTIxOTIgT3AtRWQgRGVzay4nLFxuICAgIHJpZ2h0VGV4dDogJ2V2ZW4gdGhvdWdoIGl0IGlzIDgwIGZlZXQgdGFsbC4nLFxuICAgIHJpZ2h0S2luZDogJ2ZhY3QnLFxuICAgIHJpZ2h0VHJpZ2dlcnM6IFtcbiAgICAgIHsgbWF0Y2g6ICc4MCcsIGtpbmQ6ICdmYWN0JyB9LFxuICAgICAgeyBtYXRjaDogJ2ZlZXQnLCBraW5kOiAnZmFjdCcgfSxcbiAgICBdLFxuICAgIHJpZ2h0RXhwbGFuYXRpb246ICdcIjgwIGZlZXQgdGFsbFwiIGlzIGEgbWVhc3VyZWQgaGVpZ2h0IFx1MjE5MiBOZXdzIFdpcmUuJyxcbiAgICBtaW5TaGlmdDogMyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbTQnLFxuICAgIGtpbmQ6ICdtaXhlZCcsXG4gICAgbGVmdFRleHQ6ICdUaGUgYmFrZXJ5IHNlbGxzIDIwMCBsb2F2ZXMgZGFpbHksJyxcbiAgICBsZWZ0S2luZDogJ2ZhY3QnLFxuICAgIGxlZnRUcmlnZ2VyczogW1xuICAgICAgeyBtYXRjaDogJzIwMCcsIGtpbmQ6ICdmYWN0JyB9LFxuICAgICAgeyBtYXRjaDogJ2xvYXZlcycsIGtpbmQ6ICdmYWN0JyB9LFxuICAgIF0sXG4gICAgbGVmdEV4cGxhbmF0aW9uOiAnXCIyMDAgbG9hdmVzIGRhaWx5XCIgaXMgYSBjb3VudGFibGUgZmlndXJlIFx1MjE5MiBOZXdzIFdpcmUuJyxcbiAgICByaWdodFRleHQ6ICdhbmQgdGhlaXIgc291cmRvdWdoIGlzIHRoZSBiZXN0IGV2ZXIuJyxcbiAgICByaWdodEtpbmQ6ICdvcGluaW9uJyxcbiAgICByaWdodFRyaWdnZXJzOiBbXG4gICAgICB7IG1hdGNoOiAnYmVzdCcsIGtpbmQ6ICdvcGluaW9uJyB9LFxuICAgICAgeyBtYXRjaDogJ2V2ZXInLCBraW5kOiAnb3BpbmlvbicgfSxcbiAgICBdLFxuICAgIHJpZ2h0RXhwbGFuYXRpb246ICdcImJlc3QgZXZlclwiIGlzIGEgdGFzdGUganVkZ21lbnQgXHUyMTkyIE9wLUVkIERlc2suJyxcbiAgICBtaW5TaGlmdDogMyxcbiAgfSxcbiAge1xuICAgIGlkOiAnbTUnLFxuICAgIGtpbmQ6ICdtaXhlZCcsXG4gICAgbGVmdFRleHQ6ICdUaGUgbmV3IHVuaWZvcm1zIGxvb2sgc2lsbHksJyxcbiAgICBsZWZ0S2luZDogJ29waW5pb24nLFxuICAgIGxlZnRUcmlnZ2VyczogW3sgbWF0Y2g6ICdzaWxseScsIGtpbmQ6ICdvcGluaW9uJyB9XSxcbiAgICBsZWZ0RXhwbGFuYXRpb246ICdcInNpbGx5XCIgaXMgYSBwZXJzb25hbCBqdWRnbWVudCBcdTIxOTIgT3AtRWQgRGVzay4nLFxuICAgIHJpZ2h0VGV4dDogJ3lldCB0aGV5IGNvc3QgMjUgZG9sbGFycyBlYWNoLicsXG4gICAgcmlnaHRLaW5kOiAnZmFjdCcsXG4gICAgcmlnaHRUcmlnZ2VyczogW1xuICAgICAgeyBtYXRjaDogJzI1Jywga2luZDogJ2ZhY3QnIH0sXG4gICAgICB7IG1hdGNoOiAnZG9sbGFycycsIGtpbmQ6ICdmYWN0JyB9LFxuICAgIF0sXG4gICAgcmlnaHRFeHBsYW5hdGlvbjogJ1wiMjUgZG9sbGFyc1wiIGlzIGEgdmVyaWZpYWJsZSBwcmljZSBcdTIxOTIgTmV3cyBXaXJlLicsXG4gICAgbWluU2hpZnQ6IDMsXG4gIH0sXG4gIHtcbiAgICBpZDogJ202JyxcbiAgICBraW5kOiAnbWl4ZWQnLFxuICAgIGxlZnRUZXh0OiAnVGhlIHRyYWluIHJlYWNoZWQgMTEwIG1pbGVzIHBlciBob3VyLCcsXG4gICAgbGVmdEtpbmQ6ICdmYWN0JyxcbiAgICBsZWZ0VHJpZ2dlcnM6IFtcbiAgICAgIHsgbWF0Y2g6ICcxMTAnLCBraW5kOiAnZmFjdCcgfSxcbiAgICAgIHsgbWF0Y2g6ICdtaWxlcycsIGtpbmQ6ICdmYWN0JyB9LFxuICAgIF0sXG4gICAgbGVmdEV4cGxhbmF0aW9uOiAnXCIxMTAgbWlsZXMgcGVyIGhvdXJcIiBpcyBtZWFzdXJlZCBzcGVlZCBcdTIxOTIgTmV3cyBXaXJlLicsXG4gICAgcmlnaHRUZXh0OiAnbWFraW5nIGl0IHRoZSBjb29sZXN0IHJpZGUgaW4gdGhlIHN0YXRlLicsXG4gICAgcmlnaHRLaW5kOiAnb3BpbmlvbicsXG4gICAgcmlnaHRUcmlnZ2VyczogW3sgbWF0Y2g6ICdjb29sZXN0Jywga2luZDogJ29waW5pb24nIH1dLFxuICAgIHJpZ2h0RXhwbGFuYXRpb246ICdcImNvb2xlc3RcIiBpcyBhbiBvcGluaW9uIFx1MjE5MiBPcC1FZCBEZXNrLicsXG4gICAgbWluU2hpZnQ6IDMsXG4gIH0sXG4gIHtcbiAgICBpZDogJ203JyxcbiAgICBraW5kOiAnbWl4ZWQnLFxuICAgIGxlZnRUZXh0OiAnT3VyIG1heW9yIHNob3VsZCBmdW5kIG1vcmUgbXVyYWxzLCcsXG4gICAgbGVmdEtpbmQ6ICdvcGluaW9uJyxcbiAgICBsZWZ0VHJpZ2dlcnM6IFt7IG1hdGNoOiAnc2hvdWxkJywga2luZDogJ29waW5pb24nIH1dLFxuICAgIGxlZnRFeHBsYW5hdGlvbjogJ1wic2hvdWxkXCIgaXMgYSBwb2xpY3kgb3BpbmlvbiBcdTIxOTIgT3AtRWQgRGVzay4nLFxuICAgIHJpZ2h0VGV4dDogJ3NpbmNlIHRoZSBjaXR5IHBhaW50ZWQgMTQgd2FsbHMgaW4gMjAyMy4nLFxuICAgIHJpZ2h0S2luZDogJ2ZhY3QnLFxuICAgIHJpZ2h0VHJpZ2dlcnM6IFtcbiAgICAgIHsgbWF0Y2g6ICcxNCcsIGtpbmQ6ICdmYWN0JyB9LFxuICAgICAgeyBtYXRjaDogJzIwMjMnLCBraW5kOiAnZmFjdCcgfSxcbiAgICBdLFxuICAgIHJpZ2h0RXhwbGFuYXRpb246ICdcIjE0IHdhbGxzIGluIDIwMjNcIiBpcyBhIHZlcmlmaWFibGUgY291bnQgXHUyMTkyIE5ld3MgV2lyZS4nLFxuICAgIG1pblNoaWZ0OiAzLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtOCcsXG4gICAga2luZDogJ21peGVkJyxcbiAgICBsZWZ0VGV4dDogJ1RoZSB6b28gd2VsY29tZWQgdHdvIGJhYnkgcGFuZGFzLCcsXG4gICAgbGVmdEtpbmQ6ICdmYWN0JyxcbiAgICBsZWZ0VHJpZ2dlcnM6IFtcbiAgICAgIHsgbWF0Y2g6ICd0d28nLCBraW5kOiAnZmFjdCcgfSxcbiAgICAgIHsgbWF0Y2g6ICdwYW5kYXMnLCBraW5kOiAnZmFjdCcgfSxcbiAgICBdLFxuICAgIGxlZnRFeHBsYW5hdGlvbjogJ1widHdvIGJhYnkgcGFuZGFzXCIgaXMgYSB2ZXJpZmllZCBjb3VudCBcdTIxOTIgTmV3cyBXaXJlLicsXG4gICAgcmlnaHRUZXh0OiAnYW5kIHRoZXkgYXJlIHRoZSBjdXRlc3QgYW5pbWFscyBhbGl2ZS4nLFxuICAgIHJpZ2h0S2luZDogJ29waW5pb24nLFxuICAgIHJpZ2h0VHJpZ2dlcnM6IFt7IG1hdGNoOiAnY3V0ZXN0Jywga2luZDogJ29waW5pb24nIH1dLFxuICAgIHJpZ2h0RXhwbGFuYXRpb246ICdcImN1dGVzdFwiIGlzIGEgc3ViamVjdGl2ZSBqdWRnbWVudCBcdTIxOTIgT3AtRWQgRGVzay4nLFxuICAgIG1pblNoaWZ0OiAzLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtOScsXG4gICAga2luZDogJ21peGVkJyxcbiAgICBsZWZ0VGV4dDogJ1RoZSBzdGFkaXVtIHNlYXRzIDE1LDAwMCBmYW5zLCcsXG4gICAgbGVmdEtpbmQ6ICdmYWN0JyxcbiAgICBsZWZ0VHJpZ2dlcnM6IFtcbiAgICAgIHsgbWF0Y2g6ICcxNSwwMDAnLCBraW5kOiAnZmFjdCcgfSxcbiAgICAgIHsgbWF0Y2g6ICdmYW5zJywga2luZDogJ2ZhY3QnIH0sXG4gICAgXSxcbiAgICBsZWZ0RXhwbGFuYXRpb246ICdTZWF0aW5nIGNhcGFjaXR5IG9mIFwiMTUsMDAwXCIgaXMgbWVhc3VyYWJsZSBcdTIxOTIgTmV3cyBXaXJlLicsXG4gICAgcmlnaHRUZXh0OiAnYnV0IHRoZSB0aWNrZXQgcHJpY2VzIGFyZSBvdXRyYWdlb3VzLicsXG4gICAgcmlnaHRLaW5kOiAnb3BpbmlvbicsXG4gICAgcmlnaHRUcmlnZ2VyczogW3sgbWF0Y2g6ICdvdXRyYWdlb3VzJywga2luZDogJ29waW5pb24nIH1dLFxuICAgIHJpZ2h0RXhwbGFuYXRpb246ICdcIm91dHJhZ2VvdXNcIiBpcyBhIHZhbHVlIGp1ZGdtZW50IFx1MjE5MiBPcC1FZCBEZXNrLicsXG4gICAgbWluU2hpZnQ6IDMsXG4gIH0sXG4gIHtcbiAgICBpZDogJ20xMCcsXG4gICAga2luZDogJ21peGVkJyxcbiAgICBsZWZ0VGV4dDogJ1dpbnRlciBtb3JuaW5ncyBmZWVsIG1pc2VyYWJsZSwnLFxuICAgIGxlZnRLaW5kOiAnb3BpbmlvbicsXG4gICAgbGVmdFRyaWdnZXJzOiBbXG4gICAgICB7IG1hdGNoOiAnZmVlbCcsIGtpbmQ6ICdvcGluaW9uJyB9LFxuICAgICAgeyBtYXRjaDogJ21pc2VyYWJsZScsIGtpbmQ6ICdvcGluaW9uJyB9LFxuICAgIF0sXG4gICAgbGVmdEV4cGxhbmF0aW9uOiAnXCJtaXNlcmFibGVcIiBkZXNjcmliZXMgYSBwZXJzb25hbCBmZWVsaW5nIFx1MjE5MiBPcC1FZCBEZXNrLicsXG4gICAgcmlnaHRUZXh0OiAnd2hlbiB0aGUgdGhlcm1vbWV0ZXIgZHJvcHMgdG8gMTggZGVncmVlcy4nLFxuICAgIHJpZ2h0S2luZDogJ2ZhY3QnLFxuICAgIHJpZ2h0VHJpZ2dlcnM6IFtcbiAgICAgIHsgbWF0Y2g6ICcxOCcsIGtpbmQ6ICdmYWN0JyB9LFxuICAgICAgeyBtYXRjaDogJ2RlZ3JlZXMnLCBraW5kOiAnZmFjdCcgfSxcbiAgICBdLFxuICAgIHJpZ2h0RXhwbGFuYXRpb246ICdcIjE4IGRlZ3JlZXNcIiBpcyBhIHRoZXJtb21ldGVyIG1lYXN1cmVtZW50IFx1MjE5MiBOZXdzIFdpcmUuJyxcbiAgICBtaW5TaGlmdDogMyxcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRTaGlmdENvbmZpZyhzaGlmdDogbnVtYmVyKTogU2hpZnRDb25maWcge1xuICBjb25zdCBpZHggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihTSElGVF9DT05GSUdTLmxlbmd0aCAtIDEsIHNoaWZ0IC0gMSkpO1xuICByZXR1cm4gU0hJRlRfQ09ORklHU1tpZHhdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbm9ybWFsaXplV29yZChyYXc6IHN0cmluZyk6IHN0cmluZyB7XG4gIHJldHVybiByYXcudG9Mb3dlckNhc2UoKS5yZXBsYWNlKC9eW15hLXowLTksXSt8W15hLXowLTksXSskL2csICcnKS5yZXBsYWNlKC8sJC8sICcnKTtcbn1cbiIsICJpbXBvcnQgeyBHYW1lU2NyZWVuLCBHYW1lU3VtbWFyeSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBPdmVybGF5Q2FsbGJhY2tzIHtcbiAgb25TdGFydDogKCkgPT4gdm9pZDtcbiAgb25SZXN1bWU6ICgpID0+IHZvaWQ7XG4gIG9uUmVzdGFydDogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIE92ZXJsYXlDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSB0aXRsZUNhcmQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHBhdXNlQ2FyZDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZ2FtZW92ZXJDYXJkOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXRsZUJlc3RFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY29udHJvbHNIaW50RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YXRTY29yZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGF0QWNjdXJhY3lFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhdFN0cmVha0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGF0QmVzdEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnYW1lb3ZlclNoaWZ0RWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGdhbWVvdmVyTm90ZUVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TdGFydDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVzdW1lOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXN0YXJ0UGF1c2U6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blBsYXlBZ2FpbjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcmVhZHkgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IE92ZXJsYXlDYWxsYmFja3MpIHtcbiAgICB0aGlzLnRpdGxlQ2FyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1jYXJkJykhO1xuICAgIHRoaXMucGF1c2VDYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhdXNlLWNhcmQnKSE7XG4gICAgdGhpcy5nYW1lb3ZlckNhcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZW92ZXItY2FyZCcpITtcbiAgICB0aGlzLnRpdGxlQmVzdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWJlc3QnKSE7XG4gICAgdGhpcy5jb250cm9sc0hpbnRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb250cm9scy1oaW50JykhO1xuICAgIHRoaXMuc3RhdFNjb3JlRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1zY29yZScpITtcbiAgICB0aGlzLnN0YXRBY2N1cmFjeUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtYWNjdXJhY3knKSE7XG4gICAgdGhpcy5zdGF0U3RyZWFrRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1zdHJlYWsnKSE7XG4gICAgdGhpcy5zdGF0QmVzdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtYmVzdCcpITtcbiAgICB0aGlzLmdhbWVvdmVyU2hpZnRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci1zaGlmdCcpITtcbiAgICB0aGlzLmdhbWVvdmVyTm90ZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLW5vdGUnKSE7XG4gICAgdGhpcy5idG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0blJlc3VtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdW1lJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5SZXN0YXJ0UGF1c2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQtcGF1c2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0blBsYXlBZ2FpbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGxheS1hZ2FpbicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5idG5TdGFydC5kaXNhYmxlZCA9IHRydWU7XG4gICAgdGhpcy5idG5TdGFydC50ZXh0Q29udGVudCA9ICdMb2FkaW5nIERlc2suLi4nO1xuXG4gICAgY29uc3QgaXNDb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgaWYgKGlzQ29hcnNlKSB7XG4gICAgICB0aGlzLmNvbnRyb2xzSGludEVsLmlubmVySFRNTCA9XG4gICAgICAgICc8c3Ryb25nPlRvdWNoIENvbnRyb2xzOjwvc3Ryb25nPiBUYXAgd29yZHMgdG8gc2NhbiBjbHVlcyBcdTIwMjIgVGFwIDxzdHJvbmc+TmV3cyBXaXJlPC9zdHJvbmc+IG9yIDxzdHJvbmc+T3AtRWQgRGVzazwvc3Ryb25nPiB0byBmbGlwIGdhdGUgXHUyMDIyIFRhcCA8c3Ryb25nPlx1MjcwMiBTcGxpdDwvc3Ryb25nPiBvbiBtaXhlZCBzdHJpcHMgXHUyMDIyIFRhcCA8c3Ryb25nPlN0YW1wPC9zdHJvbmc+IHRvIHZlcmlmeSc7XG4gICAgfVxuXG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICghdGhpcy5yZWFkeSkgcmV0dXJuO1xuICAgICAgY2FsbGJhY2tzLm9uU3RhcnQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUmVzdW1lLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY2FsbGJhY2tzLm9uUmVzdW1lKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlc3RhcnRQYXVzZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNhbGxiYWNrcy5vblJlc3RhcnQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuUGxheUFnYWluLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY2FsbGJhY2tzLm9uUmVzdGFydCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNldFJlYWR5KGhpZ2hTY29yZTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5yZWFkeSA9IHRydWU7XG4gICAgdGhpcy5idG5TdGFydC5kaXNhYmxlZCA9IGZhbHNlO1xuICAgIHRoaXMuYnRuU3RhcnQudGV4dENvbnRlbnQgPSAnU3RhcnQgU2hpZnQnO1xuICAgIHRoaXMudXBkYXRlSGlnaFNjb3JlKGhpZ2hTY29yZSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlSGlnaFNjb3JlKGhpZ2hTY29yZTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZUJlc3RFbC5pbm5lckhUTUwgPSBgRGVzayBSZWNvcmQ6IDxzdHJvbmc+JHtoaWdoU2NvcmV9PC9zdHJvbmc+IHB0c2A7XG4gIH1cblxuICBwdWJsaWMgc2V0U2NyZWVuKHNjcmVlbjogR2FtZVNjcmVlbiwgc3VtbWFyeT86IEdhbWVTdW1tYXJ5KTogdm9pZCB7XG4gICAgdGhpcy50aXRsZUNhcmQuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAndGl0bGUnKTtcbiAgICB0aGlzLnBhdXNlQ2FyZC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzY3JlZW4gIT09ICdwYXVzZWQnKTtcbiAgICB0aGlzLmdhbWVvdmVyQ2FyZC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzY3JlZW4gIT09ICdnYW1lb3ZlcicpO1xuXG4gICAgaWYgKHNjcmVlbiA9PT0gJ2dhbWVvdmVyJyAmJiBzdW1tYXJ5KSB7XG4gICAgICB0aGlzLnN0YXRTY29yZUVsLnRleHRDb250ZW50ID0gU3RyaW5nKHN1bW1hcnkuc2NvcmUpO1xuICAgICAgdGhpcy5zdGF0QWNjdXJhY3lFbC50ZXh0Q29udGVudCA9IGAke3N1bW1hcnkuYWNjdXJhY3l9JWA7XG4gICAgICB0aGlzLnN0YXRTdHJlYWtFbC50ZXh0Q29udGVudCA9IFN0cmluZyhzdW1tYXJ5LmJlc3RTdHJlYWspO1xuICAgICAgdGhpcy5zdGF0QmVzdEVsLnRleHRDb250ZW50ID0gU3RyaW5nKHN1bW1hcnkuaGlnaFNjb3JlKTtcbiAgICAgIHRoaXMuZ2FtZW92ZXJTaGlmdEVsLnRleHRDb250ZW50ID0gYFNISUZUICR7c3VtbWFyeS5zaGlmdH1gO1xuICAgICAgaWYgKHN1bW1hcnkuYWNjdXJhY3kgPj0gODUpIHtcbiAgICAgICAgdGhpcy5nYW1lb3Zlck5vdGVFbC50ZXh0Q29udGVudCA9XG4gICAgICAgICAgJ1NoYXJwIGVkaXRvcmlhbCBleWUhIEtlZXAgc3BsaXR0aW5nIG1peGVkIGhlYWRsaW5lcyBlYXJseSB0byBwdXNoIGludG8gaGlnaGVyIHNoaWZ0cy4nO1xuICAgICAgfSBlbHNlIGlmIChzdW1tYXJ5LmFjY3VyYWN5ID49IDY1KSB7XG4gICAgICAgIHRoaXMuZ2FtZW92ZXJOb3RlRWwudGV4dENvbnRlbnQgPVxuICAgICAgICAgICdTb2xpZCBydW4gb24gdGhlIHdpcmUuIFNjYW4gd29yZHMgZm9yIG51bWJlcnMvZGF0ZXMgKEZhY3RzKSB2cy4ganVkZ21lbnQgd29yZHMgbGlrZSBcImJlc3RcIiBvciBcInVuZmFpclwiIChPcGluaW9ucykuJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZ2FtZW92ZXJOb3RlRWwudGV4dENvbnRlbnQgPVxuICAgICAgICAgICdXYXRjaCBvdXQgZm9yIHNuZWFreSBvcGluaW9uIHdvcmRzISBDbGljayBvciB0YXAgd29yZHMgb24gdGhlIHN0cmlwIHdpdGggeW91ciBiaWFzLWRldGVjdG9yIGxlbnMgdG8gaGlnaGxpZ2h0IGNsdWVzLic7XG4gICAgICB9XG4gICAgfVxuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQzREbkIsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsUUFDQyxDQUFDLFVBQVU7QUFDVCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixvQkFBUSxLQUFLO0FBQUEsVUFDZjtBQUFBLFFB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QWMsTUFBTSxPQUFPO0FBQUEsTUFDdEM7QUFBQSxNQUNBLGFBQWE7QUFBQSxNQUNiLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLFFBQ1IsRUFBRSxPQUFPLFVBQVUsTUFBTSxPQUFPO0FBQUEsUUFDaEMsRUFBRSxPQUFPLFNBQVMsTUFBTSxPQUFPO0FBQUEsTUFDakM7QUFBQSxNQUNBLGFBQWE7QUFBQSxNQUNiLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLFFBQ1IsRUFBRSxPQUFPLFNBQVMsTUFBTSxPQUFPO0FBQUEsUUFDL0IsRUFBRSxPQUFPLE9BQU8sTUFBTSxPQUFPO0FBQUEsTUFDL0I7QUFBQSxNQUNBLGFBQWE7QUFBQSxNQUNiLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLFFBQ1IsRUFBRSxPQUFPLFVBQVUsTUFBTSxPQUFPO0FBQUEsUUFDaEMsRUFBRSxPQUFPLFFBQVEsTUFBTSxPQUFPO0FBQUEsTUFDaEM7QUFBQSxNQUNBLGFBQWE7QUFBQSxNQUNiLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sVUFBVTtBQUFBLFFBQ1IsRUFBRSxPQUFPLFVBQVUsTUFBTSxPQUFPO0FBQUEsUUFDaEMsRUFBRSxPQUFPLE9BQU8sTUFBTSxPQUFPO0FBQUEsUUFDN0IsRUFBRSxPQUFPLFFBQVEsTUFBTSxPQUFPO0FBQUEsTUFDaEM7QUFBQSxNQUNBLGFBQWE7QUFBQSxNQUNiLFVBQVU7QUFBQSxJQUNaO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1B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T0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixZQUFZLGVBQUFBLFFBQU8sTUFBTTtBQUFBLE1BQzNCO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixXQUFXO0FBQUEsUUFDWCxjQUFjO0FBQUEsTUFDaEI7QUFBQSxNQUNBLFdBQVc7QUFBQSxRQUNULFVBQVUsQ0FBQyxlQUE0QjtBQUNyQyx5Q0FBK0IsVUFBVTtBQUN6QyxnQkFBTSxTQUFTLFdBQVc7QUFDMUIsY0FBSSxRQUFRO0FBQ1YsbUJBQU8saUJBQWlCLG9CQUFvQixDQUFDLE1BQU07QUFDakQsZ0JBQUUsZUFBZTtBQUFBLFlBQ25CLENBQUM7QUFBQSxVQUNIO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLE9BQU8sQ0FBQyxXQUFXLFNBQVM7QUFBQSxJQUM5QixDQUFDO0FBRUQsVUFBTSxzQkFBc0I7QUFBQSxNQUMxQixPQUFPLEVBQUUsbUJBQW1CLFFBQVE7QUFBQSxNQUNwQyxFQUFFLFlBQVksS0FBTTtBQUFBLElBQ3RCO0FBRUEsV0FBTyxpQkFBaUIsZ0JBQWdCLE1BQU07QUFDNUMsMEJBQW9CO0FBQ3BCLFlBQU0sUUFBUTtBQUFBLElBQ2hCLENBQUM7QUFHRCxXQUFPLE9BQU87QUFBQSxNQUNaLElBQUksUUFBUTtBQUNWLGVBQU8sVUFBVSxpQkFBaUI7QUFBQSxNQUNwQztBQUFBLE1BQ0EsUUFBUTtBQUNOLGtCQUFVLFdBQVc7QUFBQSxNQUN2QjtBQUFBLE1BQ0EsVUFBVTtBQUNSLGtCQUFVLFdBQVc7QUFBQSxNQUN2QjtBQUFBLE1BQ0EsUUFBUTtBQUNOLGtCQUFVLFVBQVU7QUFBQSxNQUN0QjtBQUFBLE1BQ0EsU0FBUztBQUNQLGtCQUFVLFdBQVc7QUFBQSxNQUN2QjtBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixvQkFBVSxlQUFlLEVBQUU7QUFBQSxRQUM3QjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFNBQVMsUUFBc0I7QUFDN0Isa0JBQVUsU0FBUyxNQUFNO0FBQUEsTUFDM0I7QUFBQSxNQUNBLGtCQUFrQjtBQUNoQixlQUFPLFVBQVUsZ0JBQWdCO0FBQUEsTUFDbkM7QUFBQSxNQUNBLFdBQVc7QUFDVCxlQUFPLFVBQVUsU0FBUztBQUFBLE1BQzVCO0FBQUEsSUFDRjtBQUdBLFNBQUs7QUFBQSxFQUNQO0FBRUEsWUFBVTsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
