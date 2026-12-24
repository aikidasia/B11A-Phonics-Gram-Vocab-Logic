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

  // ../tmp/pf-build-phaser-shim-Sylx1K/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-Sylx1K/phaser-global-shim.cjs"(exports, module) {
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

  // src/audio/soundEngine.ts
  var SoundEngine = class {
    audio;
    bgmLoaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "living_sentence_town_muted",
        defaultSfxMinGapMs: 40
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmLoaded) {
        this.bgmLoaded = true;
        void this.audio.load({ town_bgm: "assets/audio/town_bgm.mp3" }).then(({ loaded }) => {
          if (loaded.includes("town_bgm") && !this.bgmStarted) {
            this.bgmStarted = true;
            this.audio.playBgm("town_bgm", { loop: true, volume: 0.34, fadeMs: 600 });
          }
        });
      } else if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("town_bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      this.audio.unlock();
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    playTone(freqStart, freqEnd, duration, type = "triangle", gainPeak = 0.25, delay = 0) {
      const ctx = this.audio.context;
      const bus = this.audio.sfxGain;
      if (!ctx || !bus || this.audio.isMuted()) return;
      const now = ctx.currentTime + delay;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== freqStart) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
      }
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + duration);
      osc.connect(gain);
      gain.connect(bus);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }
    playPickup() {
      this.audio.unlock();
      this.playTone(390, 560, 0.09, "sine", 0.22);
    }
    playSnapValid() {
      this.audio.unlock();
      this.playTone(523.25, 659.25, 0.11, "triangle", 0.28, 0);
      this.playTone(659.25, 783.99, 0.15, "sine", 0.24, 0.06);
    }
    playFreezeWrong() {
      this.audio.unlock();
      this.playTone(320, 175, 0.22, "sawtooth", 0.18, 0);
      this.playTone(210, 140, 0.26, "triangle", 0.2, 0.08);
    }
    playEraserPop() {
      this.audio.unlock();
      this.playTone(620, 310, 0.12, "sine", 0.25, 0);
      this.playTone(480, 740, 0.09, "triangle", 0.16, 0.06);
    }
    playCompassChime() {
      this.audio.unlock();
      this.playTone(698.46, 698.46, 0.14, "sine", 0.2, 0);
      this.playTone(880, 880, 0.18, "sine", 0.22, 0.09);
      this.playTone(1046.5, 1046.5, 0.22, "triangle", 0.18, 0.18);
    }
    playSentenceComplete() {
      this.audio.unlock();
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, idx) => {
        this.playTone(n, n, 0.24, "triangle", 0.26, idx * 0.08);
      });
    }
    playGoldenHarvest() {
      this.audio.unlock();
      const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5];
      notes.forEach((n, idx) => {
        this.playTone(n, n * 1.01, 0.34, "triangle", 0.28, idx * 0.075);
        this.playTone(n * 0.5, n * 0.5, 0.34, "sine", 0.14, idx * 0.075);
      });
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/scenes/TownScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var NOUN_METRICS = {
    baker: { key: "noun_baker", contentHeight: 280, originY: 0.985, targetDisplayHeight: 148 },
    pup: { key: "noun_pup", contentHeight: 246, originY: 0.975, targetDisplayHeight: 112 },
    windmill: { key: "noun_windmill", contentHeight: 320, originY: 0.985, targetDisplayHeight: 185 },
    fountain: { key: "noun_fountain", contentHeight: 236, originY: 0.98, targetDisplayHeight: 142 },
    frog: { key: "noun_frog", contentHeight: 247, originY: 0.98, targetDisplayHeight: 108 },
    cart: { key: "noun_cart", contentHeight: 229, originY: 0.975, targetDisplayHeight: 132 }
  };
  var TownScene = class extends import_phaser.default.Scene {
    bg;
    gridGraphics;
    frostOverlay;
    harvestOverlay;
    cottages = [];
    villagers = [];
    actorShadow;
    actorSprite;
    actorBadgeBg;
    actorBadgeText;
    frozenBadge;
    zzzText;
    particles = [];
    particleTimer = 0;
    stageX = 640;
    stageY = 300;
    stageScale = 1;
    animTime = 0;
    celebrationTimer = 0;
    harvestFlashTimer = 0;
    upgradesUnlocked = 0;
    actorState = {
      noun: "baker",
      adjective: null,
      verb: "dances",
      adverb: "gently",
      frozen: false,
      completed: false,
      sentenceText: ""
    };
    isDemoMode = true;
    onReadyCallback;
    constructor() {
      super({ key: "TownScene" });
    }
    setOnReady(cb) {
      this.onReadyCallback = cb;
    }
    preload() {
      this.load.image("village_meadow", "assets/backgrounds/village_meadow.png");
      this.load.image("cottage_basic", "assets/sprites/cottage_basic.png");
      this.load.image("cottage_upgraded", "assets/sprites/cottage_upgraded.png");
      this.load.image("villager_cheer", "assets/sprites/villager_cheer.png");
      this.load.image("noun_baker", "assets/sprites/noun_baker.png");
      this.load.image("noun_pup", "assets/sprites/noun_pup.png");
      this.load.image("noun_windmill", "assets/sprites/noun_windmill.png");
      this.load.image("noun_fountain", "assets/sprites/noun_fountain.png");
      this.load.image("noun_frog", "assets/sprites/noun_frog.png");
      this.load.image("noun_cart", "assets/sprites/noun_cart.png");
    }
    create() {
      this.particles = [];
      this.cottages = [];
      this.villagers = [];
      this.animTime = 0;
      this.celebrationTimer = 0;
      this.harvestFlashTimer = 0;
      this.ensureParticleTextures();
      this.bg = this.add.image(0, 0, "village_meadow").setOrigin(0.5, 0.5).setDepth(0);
      this.gridGraphics = this.add.graphics().setDepth(5);
      for (let i = 0; i < 4; i++) {
        const key = i < this.upgradesUnlocked ? "cottage_upgraded" : "cottage_basic";
        const c = this.add.image(0, 0, key).setOrigin(0.5, 0.985).setDepth(12 + i);
        this.cottages.push(c);
      }
      for (let i = 0; i < 3; i++) {
        const v = this.add.image(0, 0, "villager_cheer").setOrigin(0.5, 0.985).setDepth(28).setVisible(false);
        this.villagers.push(v);
      }
      this.actorShadow = this.add.ellipse(0, 0, 90, 34, 2902557, 0.32).setDepth(18).setVisible(false);
      this.actorSprite = this.add.image(0, 0, "noun_baker").setOrigin(0.5, 0.985).setDepth(22).setVisible(false);
      this.zzzText = this.add.text(0, 0, "Zzz", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "24px",
        color: "#e0e7ff",
        stroke: "#312e81",
        strokeThickness: 5
      }).setOrigin(0.5).setDepth(26).setVisible(false);
      this.actorBadgeBg = this.add.graphics().setDepth(30);
      this.actorBadgeText = this.add.text(0, 0, "", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color: "#4a2c18"
      }).setOrigin(0.5).setDepth(31).setVisible(false);
      this.frostOverlay = this.add.graphics().setDepth(35);
      this.harvestOverlay = this.add.graphics().setDepth(36);
      this.frozenBadge = this.add.text(0, 0, "\u2744\uFE0F SCENE FROZEN", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "22px",
        color: "#ffffff",
        stroke: "#0369a1",
        strokeThickness: 6
      }).setOrigin(0.5).setDepth(38).setVisible(false);
      const onResize = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
      });
      this.layoutScene(this.scale.width, this.scale.height);
      this.applyActorVisuals(true);
      if (this.onReadyCallback) {
        this.onReadyCallback();
      }
    }
    ensureParticleTextures() {
      if (!this.textures.exists("p_circle")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(16777215, 1);
        g.fillCircle(8, 8, 8);
        g.generateTexture("p_circle", 16, 16);
        g.destroy();
      }
      if (!this.textures.exists("p_star")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(16777215, 1);
        g.fillTriangle(10, 0, 13, 7, 7, 7);
        g.fillTriangle(10, 20, 13, 13, 7, 13);
        g.fillTriangle(0, 10, 7, 7, 7, 13);
        g.fillTriangle(20, 10, 13, 7, 13, 13);
        g.fillCircle(10, 10, 4);
        g.generateTexture("p_star", 20, 20);
        g.destroy();
      }
    }
    setDemoMode(demo) {
      this.isDemoMode = demo;
      if (demo) {
        this.actorState = {
          noun: "baker",
          adjective: null,
          verb: "dances",
          adverb: "gently",
          frozen: false,
          completed: false,
          sentenceText: ""
        };
        this.applyActorVisuals(false);
      }
    }
    setUpgradesUnlocked(count) {
      this.upgradesUnlocked = Math.max(0, Math.min(4, count));
      if (!this.cottages.length) return;
      this.cottages.forEach((cottage, idx) => {
        const targetKey = idx < this.upgradesUnlocked ? "cottage_upgraded" : "cottage_basic";
        if (cottage.texture.key !== targetKey) {
          cottage.setTexture(targetKey);
        }
      });
      this.layoutScene(this.scale.width, this.scale.height);
    }
    updateActorState(nextState, popActor = false) {
      this.isDemoMode = false;
      const prevNoun = this.actorState.noun;
      this.actorState = { ...nextState };
      this.applyActorVisuals(popActor || prevNoun !== nextState.noun);
    }
    triggerSentenceCelebration() {
      this.celebrationTimer = 3.2;
      this.spawnBurst(this.stageX, this.stageY - 40 * this.stageScale, 24, [16498468, 3462041, 3718648, 16020150], "p_star");
    }
    triggerGoldenHarvest(upgradeIndex) {
      this.upgradesUnlocked = Math.max(this.upgradesUnlocked, Math.min(4, upgradeIndex + 1));
      this.celebrationTimer = 4.6;
      this.harvestFlashTimer = 2.4;
      const targetIdx = Math.max(0, Math.min(3, upgradeIndex));
      const cottage = this.cottages[targetIdx];
      if (cottage) {
        cottage.setTexture("cottage_upgraded");
        this.layoutScene(this.scale.width, this.scale.height);
        const baseScale = cottage.scaleX;
        this.tweens.add({
          targets: cottage,
          scaleX: baseScale * 1.18,
          scaleY: baseScale * 1.18,
          duration: 240,
          yoyo: true,
          ease: "Back.easeOut"
        });
        this.spawnBurst(cottage.x, cottage.y - 60 * this.stageScale, 32, [16498468, 16707722, 16096779, 16777215], "p_star");
      }
      this.spawnBurst(this.stageX, this.stageY - 60 * this.stageScale, 40, [16498468, 16096779, 16707722, 3462041], "p_star");
    }
    applyActorVisuals(doPop) {
      if (!this.actorSprite) return;
      const { noun, adjective, frozen, sentenceText } = this.actorState;
      if (!noun) {
        this.actorSprite.setVisible(false);
        this.actorShadow.setVisible(false);
        this.zzzText.setVisible(false);
        this.updateSentenceBadge("");
        this.redrawFrostOverlay();
        return;
      }
      const metric = NOUN_METRICS[noun];
      if (this.actorSprite.texture.key !== metric.key) {
        this.actorSprite.setTexture(metric.key);
      }
      this.actorSprite.setOrigin(0.5, metric.originY);
      this.actorSprite.setVisible(true);
      this.actorShadow.setVisible(true);
      this.actorSprite.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
      if (frozen) {
        this.actorSprite.setTint(9684477);
      } else if (adjective === "golden") {
        this.actorSprite.setTint(16769126);
      } else if (adjective === "crimson") {
        this.actorSprite.setTint(16743305);
      } else if (adjective === "sleepy") {
        this.actorSprite.setTint(13095678);
      } else if (adjective === "sparkly") {
        this.actorSprite.setTint(16710083);
      }
      const baseScale = this.computeActorBaseScale(noun, adjective);
      if (doPop && !frozen) {
        this.actorSprite.setScale(baseScale * 0.4);
        this.tweens.killTweensOf(this.actorSprite);
        this.tweens.add({
          targets: this.actorSprite,
          scaleX: baseScale,
          scaleY: baseScale,
          duration: 260,
          ease: "Back.easeOut"
        });
        this.spawnBurst(this.stageX, this.stageY - 30 * this.stageScale, 12, [16639626, 3718648, 3462041], "p_circle");
      } else {
        this.actorSprite.setScale(baseScale);
      }
      this.updateSentenceBadge(this.isDemoMode ? "" : sentenceText);
      this.redrawFrostOverlay();
    }
    computeActorBaseScale(noun, adjective) {
      const metric = NOUN_METRICS[noun];
      let traitMult = 1;
      if (adjective === "giant") traitMult = 1.38;
      if (adjective === "tiny") traitMult = 0.66;
      return metric.targetDisplayHeight * this.stageScale / metric.contentHeight * traitMult;
    }
    updateSentenceBadge(text) {
      this.actorBadgeBg.clear();
      if (!text || this.actorState.frozen) {
        this.actorBadgeText.setVisible(false);
        return;
      }
      this.actorBadgeText.setText(text).setVisible(true);
      const padX = 16;
      const padY = 7;
      const bx = this.stageX;
      const by = Math.max(76, this.stageY - 148 * this.stageScale);
      this.actorBadgeText.setPosition(bx, by);
      const w = this.actorBadgeText.width + padX * 2;
      const h = this.actorBadgeText.height + padY * 2;
      this.actorBadgeBg.fillStyle(16775659, 0.94);
      this.actorBadgeBg.lineStyle(3, this.actorState.completed ? 366185 : 8145446, 1);
      this.actorBadgeBg.fillRoundedRect(bx - w / 2, by - h / 2, w, h, 14);
      this.actorBadgeBg.strokeRoundedRect(bx - w / 2, by - h / 2, w, h, 14);
    }
    redrawFrostOverlay() {
      this.frostOverlay.clear();
      if (!this.actorState.frozen) {
        this.frozenBadge.setVisible(false);
        return;
      }
      const w = this.scale.width;
      const h = this.scale.height;
      this.frostOverlay.fillStyle(8246268, 0.16);
      this.frostOverlay.fillRect(0, 0, w, h);
      this.frostOverlay.lineStyle(5, 3718648, 0.9);
      this.frostOverlay.strokeEllipse(this.stageX, this.stageY + 6 * this.stageScale, 170 * this.stageScale, 82 * this.stageScale);
      this.frozenBadge.setPosition(this.stageX, Math.max(82, this.stageY - 120 * this.stageScale)).setVisible(true);
    }
    layoutScene(width, height) {
      if (!this.bg) return;
      const scaleX = width / this.bg.width;
      const scaleY = height / this.bg.height;
      const bgScale = Math.max(scaleX, scaleY);
      this.bg.setPosition(width * 0.5, height * 0.5).setScale(bgScale);
      const isShort = height < 480;
      this.stageX = width * 0.5;
      this.stageY = height * (isShort ? 0.44 : 0.47);
      this.stageScale = import_phaser.default.Math.Clamp(Math.min(width / 1100, height / 680), 0.56, 1.15);
      this.drawIsometricBlueprintGrid();
      const cottageOffsets = [
        { dx: -275, dy: -88, scale: 0.34 },
        { dx: 278, dy: -82, scale: 0.34 },
        { dx: -330, dy: 42, scale: 0.37 },
        { dx: 332, dy: 44, scale: 0.37 }
      ];
      this.cottages.forEach((c, idx) => {
        const off = cottageOffsets[idx];
        const upgradedBoost = c.texture.key === "cottage_upgraded" ? 1.07 : 1;
        c.setPosition(this.stageX + off.dx * this.stageScale, this.stageY + off.dy * this.stageScale);
        c.setScale(off.scale * this.stageScale * upgradedBoost);
      });
      const villagerOffsets = [
        { dx: -168, dy: 28 },
        { dx: 170, dy: 24 },
        { dx: -115, dy: 82 }
      ];
      this.villagers.forEach((v, idx) => {
        const off = villagerOffsets[idx];
        v.setPosition(this.stageX + off.dx * this.stageScale, this.stageY + off.dy * this.stageScale);
        v.setScale(0.38 * this.stageScale);
      });
      this.actorShadow.setPosition(this.stageX, this.stageY + 6 * this.stageScale);
      this.actorShadow.setScale(this.stageScale);
      if (this.actorState.noun) {
        this.actorSprite.setPosition(this.stageX, this.stageY + 4 * this.stageScale);
        this.actorSprite.setScale(this.computeActorBaseScale(this.actorState.noun, this.actorState.adjective));
      }
      this.updateSentenceBadge(this.isDemoMode ? "" : this.actorState.sentenceText);
      this.redrawFrostOverlay();
    }
    drawIsometricBlueprintGrid() {
      this.gridGraphics.clear();
      const tileW = 76 * this.stageScale;
      const tileH = 38 * this.stageScale;
      const gridN = 5;
      const half = (gridN - 1) / 2;
      for (let gx = 0; gx < gridN; gx++) {
        for (let gy = 0; gy < gridN; gy++) {
          const ix = gx - half;
          const iy = gy - half;
          const cx = this.stageX + (ix - iy) * (tileW * 0.5);
          const cy = this.stageY + (ix + iy) * (tileH * 0.5);
          const isCenter = gx === 2 && gy === 2;
          const pts = [
            new import_phaser.default.Math.Vector2(cx, cy - tileH * 0.5),
            new import_phaser.default.Math.Vector2(cx + tileW * 0.5, cy),
            new import_phaser.default.Math.Vector2(cx, cy + tileH * 0.5),
            new import_phaser.default.Math.Vector2(cx - tileW * 0.5, cy)
          ];
          if (isCenter) {
            this.gridGraphics.fillStyle(16708551, 0.72);
            this.gridGraphics.lineStyle(3, 14251782, 0.95);
          } else {
            this.gridGraphics.fillStyle(14742270, 0.28);
            this.gridGraphics.lineStyle(1.5, 165063, 0.42);
          }
          this.gridGraphics.fillPoints(pts, true);
          this.gridGraphics.strokePoints(pts, true);
        }
      }
    }
    spawnBurst(x, y, count, colors, texKey) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + import_phaser.default.Math.FloatBetween(-0.25, 0.25);
        const speed = import_phaser.default.Math.FloatBetween(60, 210) * this.stageScale;
        const color = colors[i % colors.length];
        const img = this.add.image(x, y, texKey).setTint(color).setScale(import_phaser.default.Math.FloatBetween(0.45, 0.95) * this.stageScale).setDepth(34);
        this.particles.push({
          sprite: img,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 60 * this.stageScale,
          life: 0,
          maxLife: import_phaser.default.Math.FloatBetween(0.55, 1.15),
          spin: import_phaser.default.Math.FloatBetween(-5, 5),
          gravity: 260 * this.stageScale
        });
      }
    }
    stepSim(dt) {
      const safeDt = Math.min(dt, 0.05);
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += safeDt;
        if (p.life >= p.maxLife) {
          p.sprite.destroy();
          this.particles.splice(i, 1);
          continue;
        }
        p.vy += p.gravity * safeDt;
        p.sprite.x += p.vx * safeDt;
        p.sprite.y += p.vy * safeDt;
        p.sprite.rotation += p.spin * safeDt;
        p.sprite.setAlpha(1 - p.life / p.maxLife);
      }
      if (this.harvestFlashTimer > 0) {
        this.harvestFlashTimer = Math.max(0, this.harvestFlashTimer - safeDt);
        this.harvestOverlay.clear();
        const alpha = Math.sin(this.harvestFlashTimer / 2.4 * Math.PI) * 0.22;
        if (alpha > 0.01) {
          this.harvestOverlay.fillStyle(16638023, alpha);
          this.harvestOverlay.fillRect(0, 0, this.scale.width, this.scale.height);
        }
      } else {
        this.harvestOverlay.clear();
      }
      if (this.celebrationTimer > 0) {
        this.celebrationTimer = Math.max(0, this.celebrationTimer - safeDt);
        const villagerOffsets = [
          { dx: -168, dy: 28 },
          { dx: 170, dy: 24 },
          { dx: -115, dy: 82 }
        ];
        this.villagers.forEach((v, idx) => {
          v.setVisible(this.celebrationTimer > 0);
          const hop = Math.abs(Math.sin(this.celebrationTimer * 9 + idx * 1.4)) * 22 * this.stageScale;
          const off = villagerOffsets[idx];
          v.setPosition(
            this.stageX + off.dx * this.stageScale,
            this.stageY + off.dy * this.stageScale - hop
          );
          v.setRotation(Math.sin(this.celebrationTimer * 10 + idx) * 0.12);
        });
      } else if (this.villagers.length && this.villagers[0].visible) {
        this.villagers.forEach((v) => v.setVisible(false));
      }
      if (this.actorState.frozen) {
        this.particleTimer += safeDt;
        if (this.particleTimer > 0.16) {
          this.particleTimer = 0;
          const sx2 = this.stageX + import_phaser.default.Math.FloatBetween(-120, 120) * this.stageScale;
          const sy2 = this.stageY - 120 * this.stageScale;
          const img = this.add.image(sx2, sy2, "p_star").setTint(14742270).setScale(0.42 * this.stageScale).setDepth(34);
          this.particles.push({
            sprite: img,
            vx: import_phaser.default.Math.FloatBetween(-18, 18),
            vy: 42 * this.stageScale,
            life: 0,
            maxLife: 1.4,
            spin: 2.5,
            gravity: 0
          });
        }
        return;
      }
      if (!this.actorState.noun || !this.actorSprite.visible) return;
      let speedMult = 1;
      let ampMult = 1;
      switch (this.actorState.adverb) {
        case "quickly":
          speedMult = 2.05;
          ampMult = 1.1;
          break;
        case "slowly":
          speedMult = 0.45;
          ampMult = 0.85;
          break;
        case "wildly":
          speedMult = 1.75;
          ampMult = 1.45;
          break;
        case "gently":
          speedMult = 0.65;
          ampMult = 0.72;
          break;
        case "happily":
          speedMult = 1.25;
          ampMult = 1.2;
          break;
      }
      this.animTime += safeDt * speedMult;
      const t = this.animTime;
      const baseScale = this.computeActorBaseScale(this.actorState.noun, this.actorState.adjective);
      let offsetX = 0;
      let offsetY = 0;
      let rot = 0;
      let sx = baseScale;
      let sy = baseScale;
      switch (this.actorState.verb) {
        case "dances": {
          offsetX = Math.sin(t * 4.2) * 18 * ampMult * this.stageScale;
          offsetY = -Math.abs(Math.sin(t * 4.2)) * 22 * ampMult * this.stageScale;
          rot = Math.sin(t * 4.2) * 0.16 * ampMult;
          sx = baseScale * (1 + Math.sin(t * 8.4) * 0.06);
          sy = baseScale * (1 - Math.sin(t * 8.4) * 0.06);
          break;
        }
        case "spins": {
          const spinWave = Math.cos(t * 5.2);
          sx = baseScale * (Math.abs(spinWave) < 0.15 ? 0.15 * Math.sign(spinWave || 1) : spinWave);
          offsetY = -Math.abs(Math.sin(t * 2.6)) * 14 * ampMult * this.stageScale;
          rot = Math.sin(t * 5.2) * 0.12 * ampMult;
          break;
        }
        case "bounces": {
          const bounce = Math.abs(Math.sin(t * 4.8));
          offsetY = -bounce * 52 * ampMult * this.stageScale;
          const squash = bounce < 0.18 ? 0.16 : -0.07;
          sx = baseScale * (1 + squash);
          sy = baseScale * (1 - squash);
          break;
        }
        case "marches": {
          const cycle = Math.sin(t * 2.4);
          offsetX = cycle * 74 * ampMult * this.stageScale;
          offsetY = -Math.abs(Math.sin(t * 7.2)) * 12 * this.stageScale;
          rot = Math.sin(t * 7.2) * 0.09;
          sx = baseScale * (Math.cos(t * 2.4) >= 0 ? 1 : -1);
          break;
        }
        case "splashes": {
          offsetY = -Math.abs(Math.sin(t * 6.5)) * 14 * ampMult * this.stageScale;
          rot = Math.sin(t * 11) * 0.1 * ampMult;
          sx = baseScale * (1 + Math.sin(t * 11) * 0.08);
          sy = baseScale * (1 - Math.sin(t * 11) * 0.08);
          break;
        }
        case "naps": {
          const breath = Math.sin(t * 2.2);
          sx = baseScale * (1 + breath * 0.06);
          sy = baseScale * (1 - breath * 0.05);
          rot = -0.14 + breath * 0.04;
          break;
        }
        default: {
          const breath = Math.sin(t * 2.8);
          sx = baseScale * (1 + breath * 0.025);
          sy = baseScale * (1 - breath * 0.025);
          break;
        }
      }
      this.actorSprite.setPosition(this.stageX + offsetX, this.stageY + 4 * this.stageScale + offsetY);
      this.actorSprite.setScale(sx, sy);
      this.actorSprite.setRotation(rot);
      const shadowShrink = import_phaser.default.Math.Clamp(1 + offsetY / (140 * this.stageScale), 0.55, 1.05);
      this.actorShadow.setPosition(this.stageX + offsetX, this.stageY + 8 * this.stageScale);
      this.actorShadow.setScale(this.stageScale * shadowShrink * (this.actorState.adjective === "giant" ? 1.3 : this.actorState.adjective === "tiny" ? 0.7 : 1));
      const showZzz = this.actorState.verb === "naps" || this.actorState.adjective === "sleepy";
      this.zzzText.setVisible(showZzz);
      if (showZzz) {
        this.zzzText.setPosition(
          this.stageX + offsetX + 44 * this.stageScale,
          this.stageY - 82 * this.stageScale - t * 18 % 26
        );
        this.zzzText.setAlpha(0.5 + 0.5 * Math.sin(t * 3));
      }
      this.particleTimer += safeDt;
      const emitRate = this.actorState.adverb === "quickly" || this.actorState.adverb === "wildly" ? 0.14 : 0.26;
      if (this.particleTimer >= emitRate) {
        this.particleTimer = 0;
        if (this.actorState.verb === "splashes") {
          this.spawnBurst(this.stageX + offsetX, this.stageY - 38 * this.stageScale, 4, [3718648, 12248829, 959977], "p_circle");
        } else if (this.actorState.adjective === "sparkly" || this.actorState.adjective === "golden" || this.actorState.adverb === "happily") {
          const px = this.stageX + offsetX + import_phaser.default.Math.FloatBetween(-46, 46) * this.stageScale;
          const py = this.stageY - import_phaser.default.Math.FloatBetween(24, 110) * this.stageScale;
          const color = this.actorState.adjective === "golden" ? 16498468 : this.actorState.adverb === "happily" ? 16020150 : 16707722;
          const img = this.add.image(px, py, "p_star").setTint(color).setScale(0.52 * this.stageScale).setDepth(34);
          this.particles.push({
            sprite: img,
            vx: import_phaser.default.Math.FloatBetween(-16, 16),
            vy: -38 * this.stageScale,
            life: 0,
            maxLife: 0.85,
            spin: 3.5,
            gravity: 0
          });
        }
      }
    }
    update(_time, delta) {
      this.stepSim(delta / 1e3);
    }
  };

  // src/data/levels.ts
  var ROLE_META = {
    noun: {
      label: "Noun",
      icon: "\u{1F3E0}",
      shortHelp: "person, place, or thing",
      hintDesc: "a Noun that names a person, place, or thing",
      colorHex: "#d97706"
    },
    adjective: {
      label: "Adjective",
      icon: "\u{1F3A8}",
      shortHelp: "describes a noun",
      hintDesc: "an Adjective that describes how something looks or feels",
      colorHex: "#0284c7"
    },
    verb: {
      label: "Verb",
      icon: "\u26A1",
      shortHelp: "action word",
      hintDesc: "a Verb that shows an action",
      colorHex: "#059669"
    },
    adverb: {
      label: "Adverb",
      icon: "\u2728",
      shortHelp: "how or how fast",
      hintDesc: "an Adverb that tells how or how fast the action happens",
      colorHex: "#9333ea"
    }
  };
  function buildWrongSlotHint(chip, expectedRole) {
    const actual = ROLE_META[chip.role];
    const expected = ROLE_META[expectedRole];
    return `\u2744\uFE0F Frozen! "${chip.text}" is ${actual.hintDesc} \u2014 try ${expected.hintDesc}!`;
  }
  function buildCompassSlotTip(expectedRole) {
    const meta = ROLE_META[expectedRole];
    return `\u{1F9ED} Hint Compass: This slot needs ${meta.hintDesc} (${meta.icon} ${meta.label})!`;
  }
  var LEVELS = [
    {
      id: 1,
      title: "Morning Wake-Up",
      prompt: "Spawn a villager and give them an action!",
      leadWord: "The",
      slots: [
        { id: "s1", role: "noun" },
        { id: "s2", role: "verb" }
      ],
      chips: [
        { id: "c1_baker", text: "Baker", role: "noun", effectKey: "baker" },
        { id: "c1_dances", text: "dances", role: "verb", effectKey: "dances" },
        { id: "c1_golden", text: "Golden", role: "adjective", effectKey: "golden" },
        { id: "c1_quickly", text: "quickly", role: "adverb", effectKey: "quickly" }
      ]
    },
    {
      id: 2,
      title: "Puppy Plaza",
      prompt: "Bring a playful friend onto the meadow!",
      leadWord: "The",
      slots: [
        { id: "s1", role: "noun" },
        { id: "s2", role: "verb" }
      ],
      chips: [
        { id: "c2_pup", text: "Pup", role: "noun", effectKey: "pup" },
        { id: "c2_frog", text: "Frog", role: "noun", effectKey: "frog" },
        { id: "c2_bounces", text: "bounces", role: "verb", effectKey: "bounces" },
        { id: "c2_marches", text: "marches", role: "verb", effectKey: "marches" },
        { id: "c2_sparkly", text: "Sparkly", role: "adjective", effectKey: "sparkly" }
      ]
    },
    {
      id: 3,
      title: "Painted Windmill",
      prompt: "Add an Adjective to paint the town scene!",
      leadWord: "The",
      slots: [
        { id: "s1", role: "adjective" },
        { id: "s2", role: "noun" },
        { id: "s3", role: "verb" }
      ],
      chips: [
        { id: "c3_golden", text: "Golden", role: "adjective", effectKey: "golden" },
        { id: "c3_giant", text: "Giant", role: "adjective", effectKey: "giant" },
        { id: "c3_windmill", text: "Windmill", role: "noun", effectKey: "windmill" },
        { id: "c3_spins", text: "spins", role: "verb", effectKey: "spins" },
        { id: "c3_gently", text: "gently", role: "adverb", effectKey: "gently" }
      ]
    },
    {
      id: 4,
      title: "Splashy Square",
      prompt: "Paint a trait, spawn a landmark, and animate it!",
      leadWord: "The",
      slots: [
        { id: "s1", role: "adjective" },
        { id: "s2", role: "noun" },
        { id: "s3", role: "verb" }
      ],
      chips: [
        { id: "c4_sparkly", text: "Sparkly", role: "adjective", effectKey: "sparkly" },
        { id: "c4_crimson", text: "Crimson", role: "adjective", effectKey: "crimson" },
        { id: "c4_fountain", text: "Fountain", role: "noun", effectKey: "fountain" },
        { id: "c4_frog", text: "Frog", role: "noun", effectKey: "frog" },
        { id: "c4_splashes", text: "splashes", role: "verb", effectKey: "splashes" },
        { id: "c4_slowly", text: "slowly", role: "adverb", effectKey: "slowly" }
      ]
    },
    {
      id: 5,
      title: "Market Delivery",
      prompt: "Add an Adverb to tune the motion speed!",
      leadWord: "The",
      slots: [
        { id: "s1", role: "noun" },
        { id: "s2", role: "verb" },
        { id: "s3", role: "adverb" }
      ],
      chips: [
        { id: "c5_cart", text: "Cart", role: "noun", effectKey: "cart" },
        { id: "c5_pup", text: "Pup", role: "noun", effectKey: "pup" },
        { id: "c5_marches", text: "marches", role: "verb", effectKey: "marches" },
        { id: "c5_bounces", text: "bounces", role: "verb", effectKey: "bounces" },
        { id: "c5_quickly", text: "quickly", role: "adverb", effectKey: "quickly" },
        { id: "c5_wildly", text: "wildly", role: "adverb", effectKey: "wildly" },
        { id: "c5_tiny", text: "Tiny", role: "adjective", effectKey: "tiny" }
      ]
    },
    {
      id: 6,
      title: "Storybook Festival",
      prompt: "Build a full 4-part living sentence!",
      leadWord: "The",
      slots: [
        { id: "s1", role: "adjective" },
        { id: "s2", role: "noun" },
        { id: "s3", role: "verb" },
        { id: "s4", role: "adverb" }
      ],
      chips: [
        { id: "c6_tiny", text: "Tiny", role: "adjective", effectKey: "tiny" },
        { id: "c6_golden", text: "Golden", role: "adjective", effectKey: "golden" },
        { id: "c6_baker", text: "Baker", role: "noun", effectKey: "baker" },
        { id: "c6_dances", text: "dances", role: "verb", effectKey: "dances" },
        { id: "c6_spins", text: "spins", role: "verb", effectKey: "spins" },
        { id: "c6_happily", text: "happily", role: "adverb", effectKey: "happily" },
        { id: "c6_quickly", text: "quickly", role: "adverb", effectKey: "quickly" }
      ]
    },
    {
      id: 7,
      title: "Twilight Meadow",
      prompt: "Direct a cozy evening scene in the village!",
      leadWord: "The",
      slots: [
        { id: "s1", role: "adjective" },
        { id: "s2", role: "noun" },
        { id: "s3", role: "verb" },
        { id: "s4", role: "adverb" }
      ],
      chips: [
        { id: "c7_sleepy", text: "Sleepy", role: "adjective", effectKey: "sleepy" },
        { id: "c7_giant", text: "Giant", role: "adjective", effectKey: "giant" },
        { id: "c7_frog", text: "Frog", role: "noun", effectKey: "frog" },
        { id: "c7_pup", text: "Pup", role: "noun", effectKey: "pup" },
        { id: "c7_naps", text: "naps", role: "verb", effectKey: "naps" },
        { id: "c7_gently", text: "gently", role: "adverb", effectKey: "gently" },
        { id: "c7_slowly", text: "slowly", role: "adverb", effectKey: "slowly" }
      ]
    },
    {
      id: 8,
      title: "Grand Harvest Finale",
      prompt: "Direct the grand finale for the whole town!",
      leadWord: "The",
      slots: [
        { id: "s1", role: "adjective" },
        { id: "s2", role: "noun" },
        { id: "s3", role: "verb" },
        { id: "s4", role: "adverb" }
      ],
      chips: [
        { id: "c8_sparkly", text: "Sparkly", role: "adjective", effectKey: "sparkly" },
        { id: "c8_crimson", text: "Crimson", role: "adjective", effectKey: "crimson" },
        { id: "c8_windmill", text: "Windmill", role: "noun", effectKey: "windmill" },
        { id: "c8_cart", text: "Cart", role: "noun", effectKey: "cart" },
        { id: "c8_spins", text: "spins", role: "verb", effectKey: "spins" },
        { id: "c8_dances", text: "dances", role: "verb", effectKey: "dances" },
        { id: "c8_wildly", text: "wildly", role: "adverb", effectKey: "wildly" },
        { id: "c8_happily", text: "happily", role: "adverb", effectKey: "happily" }
      ]
    }
  ];

  // src/ui/GameUI.ts
  var GameUI = class {
    sound;
    callbacks;
    screen = "title";
    levelIndex = 0;
    score = 0;
    streak = 0;
    bestStreak = 0;
    upgradesUnlocked = 0;
    hadErrorThisLevel = false;
    levelCompleted = false;
    placed = /* @__PURE__ */ new Map();
    selectedChipId = null;
    eraserActive = false;
    // Drag state
    draggingChip = null;
    dragGhostEl = null;
    dragStartX = 0;
    dragStartY = 0;
    dragMoved = false;
    // DOM refs
    hudTop = document.getElementById("hud-top");
    dockContainer = document.getElementById("dock-container");
    hudLevel = document.getElementById("hud-level");
    hudSceneTitle = document.getElementById("hud-scene-title");
    hudStreak = document.getElementById("hud-streak");
    harvestBarFill = document.getElementById("harvest-bar-fill");
    hudUpgrades = document.getElementById("hud-upgrades");
    btnMute = document.getElementById("btn-mute");
    btnReset = document.getElementById("btn-reset");
    btnEraser = document.getElementById("btn-eraser");
    btnCompass = document.getElementById("btn-compass");
    sentenceRow = document.getElementById("sentence-row");
    chipTray = document.getElementById("chip-tray");
    feedbackBanner = document.getElementById("feedback-banner");
    titleOverlay = document.getElementById("title-overlay");
    victoryOverlay = document.getElementById("victory-overlay");
    btnStart = document.getElementById("btn-start");
    btnPlayAgain = document.getElementById("btn-play-again");
    vicScore = document.getElementById("vic-score");
    vicStreak = document.getElementById("vic-streak");
    vicUpgrades = document.getElementById("vic-upgrades");
    feedbackTimer = null;
    constructor(sound, callbacks) {
      this.sound = sound;
      this.callbacks = callbacks;
      this.bindStaticEvents();
      this.syncMuteLabel();
    }
    bindStaticEvents() {
      this.btnStart.addEventListener("click", () => this.startGame());
      this.btnPlayAgain.addEventListener("click", () => this.startGame());
      this.btnMute.addEventListener("click", () => {
        this.sound.toggleMute();
        this.syncMuteLabel();
      });
      this.btnReset.addEventListener("click", () => {
        if (this.screen !== "playing") return;
        this.clearAllSlots();
        this.sound.playEraserPop();
        this.showFeedback("Scene cleared! Place words into the blueprint slots.", "hint", 2600);
      });
      this.btnEraser.addEventListener("click", () => {
        if (this.screen !== "playing") return;
        this.useEraser();
      });
      this.btnCompass.addEventListener("click", () => {
        if (this.screen !== "playing") return;
        this.useCompass();
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startGame();
        } else if (this.screen === "gameover" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startGame();
        } else if (this.screen === "playing" && e.key === "Escape") {
          this.selectedChipId = null;
          this.eraserActive = false;
          this.renderLevel();
        }
      });
      window.addEventListener("pointermove", (e) => this.onPointerMove(e));
      window.addEventListener("pointerup", (e) => this.onPointerUp(e));
      window.addEventListener("pointercancel", (e) => this.onPointerUp(e));
    }
    syncMuteLabel() {
      const muted = this.sound.isMuted();
      this.btnMute.textContent = muted ? "\u{1F507} Muted" : "\u{1F50A} Sound";
    }
    startGame() {
      this.sound.unlockAndStartBgm();
      this.screen = "playing";
      this.levelIndex = 0;
      this.score = 0;
      this.streak = 0;
      this.bestStreak = 0;
      this.upgradesUnlocked = 0;
      this.callbacks.onResetUpgrades();
      this.titleOverlay.classList.add("hidden");
      this.victoryOverlay.classList.add("hidden");
      this.hudTop.style.display = "flex";
      this.dockContainer.style.display = "block";
      this.callbacks.onStartGame();
      this.loadLevel(0);
    }
    getCurrentLevel() {
      return LEVELS[this.levelIndex] || LEVELS[0];
    }
    loadLevel(idx) {
      this.levelIndex = idx;
      this.placed.clear();
      this.selectedChipId = null;
      this.eraserActive = false;
      this.hadErrorThisLevel = false;
      this.levelCompleted = false;
      const lvl = this.getCurrentLevel();
      this.hudLevel.textContent = `Scene ${lvl.id}/${LEVELS.length}`;
      this.hudSceneTitle.textContent = lvl.title;
      this.updateStreakHud();
      this.renderLevel();
      this.emitActorState(false);
      this.showFeedback(lvl.prompt, "hint", 4200);
    }
    updateStreakHud() {
      this.hudStreak.textContent = `\u2605 Streak: ${this.streak}`;
      const progressInPair = this.streak === 0 ? 0 : (this.streak - 1) % 2 + 1;
      const pct = this.streak > 0 && this.streak % 2 === 0 ? 100 : progressInPair / 2 * 100;
      this.harvestBarFill.style.width = `${pct}%`;
      this.hudUpgrades.textContent = `${this.upgradesUnlocked}/4`;
    }
    isSceneFrozen() {
      for (const entry of this.placed.values()) {
        if (!entry.isValid) return true;
      }
      return false;
    }
    placeChipById(chipId, slotId) {
      if (this.screen !== "playing") return false;
      const lvl = this.getCurrentLevel();
      const chip = lvl.chips.find((c) => c.id === chipId);
      const slot = lvl.slots.find((s) => s.id === slotId);
      if (!chip || !slot) return false;
      for (const [existingSlotId, placedEntry] of this.placed.entries()) {
        if (placedEntry.chip.id === chip.id) {
          this.placed.delete(existingSlotId);
        }
      }
      const isValid = chip.role === slot.role;
      this.placed.set(slotId, { slotId, chip, isValid });
      this.selectedChipId = null;
      this.eraserActive = false;
      if (isValid) {
        this.sound.playSnapValid();
        if (!this.isSceneFrozen()) {
          this.hideFeedback();
        }
        this.checkLevelCompletion();
      } else {
        this.hadErrorThisLevel = true;
        this.streak = 0;
        this.levelCompleted = false;
        this.updateStreakHud();
        this.sound.playFreezeWrong();
        this.showFeedback(buildWrongSlotHint(chip, slot.role), "frost", 0);
      }
      this.renderLevel();
      this.emitActorState(isValid);
      return isValid;
    }
    clearSlot(slotId) {
      if (!this.placed.has(slotId)) return;
      this.placed.delete(slotId);
      this.levelCompleted = false;
      this.sound.playEraserPop();
      if (!this.isSceneFrozen()) {
        this.hideFeedback();
      }
      this.renderLevel();
      this.emitActorState(false);
    }
    clearAllSlots() {
      this.placed.clear();
      this.selectedChipId = null;
      this.eraserActive = false;
      this.levelCompleted = false;
      this.renderLevel();
      this.emitActorState(false);
    }
    useEraser() {
      const wrongSlots = [];
      for (const [slotId, entry] of this.placed.entries()) {
        if (!entry.isValid) wrongSlots.push(slotId);
      }
      if (wrongSlots.length > 0) {
        wrongSlots.forEach((id) => this.placed.delete(id));
        this.eraserActive = false;
        this.sound.playEraserPop();
        this.showFeedback("\u{1F9F9} Misplaced word popped back! Scene unfrozen!", "success", 2600);
        this.renderLevel();
        this.emitActorState(false);
        return wrongSlots.length;
      }
      this.eraserActive = !this.eraserActive;
      this.selectedChipId = null;
      this.sound.playPickup();
      if (this.eraserActive) {
        this.showFeedback("\u{1F9F9} Eraser active \u2014 tap any placed word to pop it back!", "hint", 2800);
      } else {
        this.hideFeedback();
      }
      this.renderLevel();
      return 0;
    }
    useCompass() {
      this.sound.playCompassChime();
      this.clearHintPulses();
      const lvl = this.getCurrentLevel();
      for (const slot of lvl.slots) {
        const placed = this.placed.get(slot.id);
        if (placed && !placed.isValid) {
          const slotEl = this.sentenceRow.querySelector(`[data-slot-id="${slot.id}"]`);
          slotEl?.classList.add("hint-pulse");
          const msg = `${buildWrongSlotHint(placed.chip, slot.role)} Tap the Glowing Eraser!`;
          this.showFeedback(msg, "frost", 4500);
          return msg;
        }
      }
      const usedChipIds = new Set(Array.from(this.placed.values()).map((p) => p.chip.id));
      for (const slot of lvl.slots) {
        if (!this.placed.has(slot.id)) {
          const slotEl = this.sentenceRow.querySelector(`[data-slot-id="${slot.id}"]`);
          slotEl?.classList.add("hint-pulse");
          const matchingChip = lvl.chips.find((c) => c.role === slot.role && !usedChipIds.has(c.id));
          if (matchingChip) {
            const chipEl = this.chipTray.querySelector(`[data-chip-id="${matchingChip.id}"]`);
            chipEl?.classList.add("hint-pulse");
          }
          const tip = buildCompassSlotTip(slot.role);
          this.showFeedback(tip, "hint", 4e3);
          return tip;
        }
      }
      const doneTip = "\u{1F9ED} Your sentence is complete! Tap Next Scene to continue!";
      this.showFeedback(doneTip, "success", 3e3);
      return doneTip;
    }
    clearHintPulses() {
      this.sentenceRow.querySelectorAll(".hint-pulse").forEach((el) => el.classList.remove("hint-pulse"));
      this.chipTray.querySelectorAll(".hint-pulse").forEach((el) => el.classList.remove("hint-pulse"));
    }
    checkLevelCompletion() {
      if (this.levelCompleted) return;
      const lvl = this.getCurrentLevel();
      const allFilledValid = lvl.slots.every((s) => {
        const p = this.placed.get(s.id);
        return p && p.isValid;
      });
      if (!allFilledValid) return;
      this.levelCompleted = true;
      const basePoints = 100 * lvl.slots.length;
      let isGoldenHarvest = false;
      let upgradeIdx = this.upgradesUnlocked;
      if (!this.hadErrorThisLevel) {
        this.streak += 1;
        this.bestStreak = Math.max(this.bestStreak, this.streak);
        this.score += basePoints + 50;
        if (this.streak % 2 === 0 && this.upgradesUnlocked < 4) {
          isGoldenHarvest = true;
          upgradeIdx = this.upgradesUnlocked;
          this.upgradesUnlocked += 1;
          this.score += 200;
        }
      } else {
        this.score += basePoints;
      }
      this.updateStreakHud();
      if (isGoldenHarvest) {
        this.sound.playGoldenHarvest();
        this.showFeedback("\u{1F31F} GOLDEN HARVEST! Error-free streak upgraded a village cottage!", "harvest", 0);
      } else {
        this.sound.playSentenceComplete();
        const bonusNote = !this.hadErrorThisLevel ? " (Error-Free Streak +1!)" : "";
        this.showFeedback(`\u{1F389} Living Sentence Complete!${bonusNote}`, "success", 0);
      }
      this.callbacks.onSentenceCompleted(isGoldenHarvest, upgradeIdx);
    }
    nextLevel() {
      if (this.screen !== "playing") return;
      if (this.levelIndex + 1 >= LEVELS.length) {
        this.screen = "gameover";
        this.hudTop.style.display = "none";
        this.dockContainer.style.display = "none";
        this.vicScore.textContent = String(this.score);
        this.vicStreak.textContent = String(this.bestStreak);
        this.vicUpgrades.textContent = `${this.upgradesUnlocked}/4`;
        this.victoryOverlay.classList.remove("hidden");
        this.sound.playGoldenHarvest();
        return;
      }
      this.loadLevel(this.levelIndex + 1);
    }
    emitActorState(popActor) {
      const lvl = this.getCurrentLevel();
      let noun = null;
      let adjective = null;
      let verb = null;
      let adverb = null;
      const words = [lvl.leadWord];
      let hasAnyWord = false;
      for (const slot of lvl.slots) {
        const entry = this.placed.get(slot.id);
        if (entry && entry.isValid) {
          hasAnyWord = true;
          words.push(entry.chip.text);
          if (slot.role === "noun") noun = entry.chip.effectKey;
          if (slot.role === "adjective") adjective = entry.chip.effectKey;
          if (slot.role === "verb") verb = entry.chip.effectKey;
          if (slot.role === "adverb") adverb = entry.chip.effectKey;
        } else if (entry && !entry.isValid) {
          words.push(`\u2744\uFE0F${entry.chip.text}`);
          hasAnyWord = true;
        } else {
          words.push("____");
        }
      }
      const sentenceText = hasAnyWord ? `${words.join(" ")}.` : "";
      this.callbacks.onActorStateChange(
        {
          noun,
          adjective,
          verb,
          adverb,
          frozen: this.isSceneFrozen(),
          completed: this.levelCompleted,
          sentenceText
        },
        popActor
      );
    }
    renderLevel() {
      const lvl = this.getCurrentLevel();
      const frozen = this.isSceneFrozen();
      this.btnEraser.classList.toggle("eraser-glow", frozen);
      this.btnEraser.classList.toggle("eraser-active", this.eraserActive && !frozen);
      this.sentenceRow.innerHTML = "";
      const lead = document.createElement("span");
      lead.className = "sentence-lead";
      lead.textContent = lvl.leadWord;
      this.sentenceRow.appendChild(lead);
      for (const slot of lvl.slots) {
        const meta = ROLE_META[slot.role];
        const placedEntry = this.placed.get(slot.id);
        const slotEl = document.createElement("div");
        slotEl.className = "word-slot";
        slotEl.dataset.role = slot.role;
        slotEl.dataset.slotId = slot.id;
        if (placedEntry) {
          slotEl.classList.add(placedEntry.isValid ? "filled-valid" : "filled-wrong");
        }
        if (this.selectedChipId) {
          slotEl.classList.add("selectable-target");
        }
        const roleLabel = document.createElement("span");
        roleLabel.className = "slot-role-label";
        roleLabel.textContent = `${meta.icon} ${meta.label}`;
        slotEl.appendChild(roleLabel);
        if (placedEntry) {
          const wordSpan = document.createElement("span");
          wordSpan.className = "slot-placed-word";
          wordSpan.textContent = placedEntry.isValid ? placedEntry.chip.text : `\u2744\uFE0F ${placedEntry.chip.text}`;
          slotEl.appendChild(wordSpan);
          const removeBtn = document.createElement("button");
          removeBtn.type = "button";
          removeBtn.className = "slot-remove-x";
          removeBtn.textContent = "\xD7";
          removeBtn.setAttribute("aria-label", `Remove ${placedEntry.chip.text}`);
          removeBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            this.clearSlot(slot.id);
          });
          slotEl.appendChild(removeBtn);
        } else {
          const ph = document.createElement("span");
          ph.className = "slot-placeholder";
          ph.textContent = meta.shortHelp;
          slotEl.appendChild(ph);
        }
        slotEl.addEventListener("click", () => {
          if (this.eraserActive && placedEntry) {
            this.clearSlot(slot.id);
            return;
          }
          if (this.selectedChipId) {
            this.placeChipById(this.selectedChipId, slot.id);
          } else if (placedEntry && !placedEntry.isValid) {
            this.clearSlot(slot.id);
          }
        });
        this.sentenceRow.appendChild(slotEl);
      }
      const period = document.createElement("span");
      period.className = "sentence-lead";
      period.textContent = ".";
      this.sentenceRow.appendChild(period);
      const nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = `next-scene-btn${this.levelCompleted ? " visible" : ""}`;
      nextBtn.id = "btn-next-scene";
      nextBtn.textContent = this.levelIndex + 1 >= LEVELS.length ? "Finish Town \u2192" : "Next Scene \u2192";
      nextBtn.addEventListener("click", () => this.nextLevel());
      this.sentenceRow.appendChild(nextBtn);
      const usedIds = new Set(Array.from(this.placed.values()).map((p) => p.chip.id));
      this.chipTray.innerHTML = "";
      for (const chip of lvl.chips) {
        const chipEl = document.createElement("button");
        chipEl.type = "button";
        chipEl.className = "word-chip";
        chipEl.dataset.role = chip.role;
        chipEl.dataset.chipId = chip.id;
        if (usedIds.has(chip.id)) chipEl.classList.add("used");
        if (this.selectedChipId === chip.id) chipEl.classList.add("selected");
        const dot = document.createElement("span");
        dot.className = "chip-role-dot";
        chipEl.appendChild(dot);
        const label = document.createElement("span");
        label.textContent = chip.text;
        chipEl.appendChild(label);
        chipEl.addEventListener("pointerdown", (e) => this.onChipPointerDown(e, chip));
        this.chipTray.appendChild(chipEl);
      }
    }
    onChipPointerDown(e, chip) {
      if (this.screen !== "playing") return;
      e.preventDefault();
      this.sound.playPickup();
      this.draggingChip = chip;
      this.dragStartX = e.clientX;
      this.dragStartY = e.clientY;
      this.dragMoved = false;
    }
    onPointerMove(e) {
      if (!this.draggingChip) return;
      const dx = e.clientX - this.dragStartX;
      const dy = e.clientY - this.dragStartY;
      if (!this.dragMoved && Math.hypot(dx, dy) > 8) {
        this.dragMoved = true;
        this.createDragGhost(this.draggingChip, e.clientX, e.clientY);
      }
      if (this.dragMoved && this.dragGhostEl) {
        this.dragGhostEl.style.left = `${e.clientX}px`;
        this.dragGhostEl.style.top = `${e.clientY}px`;
        this.highlightHoveredSlot(e.clientX, e.clientY);
      }
    }
    onPointerUp(e) {
      if (!this.draggingChip) return;
      const chip = this.draggingChip;
      this.draggingChip = null;
      if (this.dragMoved) {
        const slotId = this.findSlotUnderPoint(e.clientX, e.clientY);
        this.removeDragGhost();
        this.clearSlotHoverHighlights();
        if (slotId) {
          this.placeChipById(chip.id, slotId);
        }
      } else {
        this.eraserActive = false;
        this.selectedChipId = this.selectedChipId === chip.id ? null : chip.id;
        this.renderLevel();
      }
    }
    createDragGhost(chip, x, y) {
      this.removeDragGhost();
      const ghost = document.createElement("div");
      ghost.className = "word-chip drag-ghost";
      ghost.dataset.role = chip.role;
      ghost.innerHTML = `<span class="chip-role-dot"></span><span>${chip.text}</span>`;
      ghost.style.left = `${x}px`;
      ghost.style.top = `${y}px`;
      document.body.appendChild(ghost);
      this.dragGhostEl = ghost;
    }
    removeDragGhost() {
      if (this.dragGhostEl) {
        this.dragGhostEl.remove();
        this.dragGhostEl = null;
      }
    }
    findSlotUnderPoint(x, y) {
      const slots = this.sentenceRow.querySelectorAll(".word-slot");
      for (const el of slots) {
        const r = el.getBoundingClientRect();
        if (x >= r.left - 10 && x <= r.right + 10 && y >= r.top - 10 && y <= r.bottom + 10) {
          return el.dataset.slotId || null;
        }
      }
      return null;
    }
    highlightHoveredSlot(x, y) {
      const hoveredId = this.findSlotUnderPoint(x, y);
      this.sentenceRow.querySelectorAll(".word-slot").forEach((el) => {
        el.classList.toggle("drag-over", el.dataset.slotId === hoveredId);
      });
    }
    clearSlotHoverHighlights() {
      this.sentenceRow.querySelectorAll(".word-slot.drag-over").forEach((el) => el.classList.remove("drag-over"));
    }
    showFeedback(message, kind, autoHideMs) {
      if (this.feedbackTimer !== null) {
        window.clearTimeout(this.feedbackTimer);
        this.feedbackTimer = null;
      }
      this.feedbackBanner.textContent = message;
      this.feedbackBanner.className = `feedback-banner visible ${kind}`;
      if (autoHideMs > 0) {
        this.feedbackTimer = window.setTimeout(() => {
          if (!this.isSceneFrozen()) {
            this.hideFeedback();
          }
        }, autoHideMs);
      }
    }
    hideFeedback() {
      if (this.feedbackTimer !== null) {
        window.clearTimeout(this.feedbackTimer);
        this.feedbackTimer = null;
      }
      this.feedbackBanner.classList.remove("visible");
    }
    getStateSnapshot() {
      const lvl = this.getCurrentLevel();
      let noun = null;
      let adjective = null;
      let verb = null;
      let adverb = null;
      for (const slot of lvl.slots) {
        const entry = this.placed.get(slot.id);
        if (entry && entry.isValid) {
          if (slot.role === "noun") noun = entry.chip.effectKey;
          if (slot.role === "adjective") adjective = entry.chip.effectKey;
          if (slot.role === "verb") verb = entry.chip.effectKey;
          if (slot.role === "adverb") adverb = entry.chip.effectKey;
        }
      }
      return {
        screen: this.screen,
        score: this.score,
        lives: 3,
        levelIndex: this.levelIndex,
        levelCount: LEVELS.length,
        streak: this.streak,
        bestStreak: this.bestStreak,
        upgradesUnlocked: this.upgradesUnlocked,
        frozen: this.isSceneFrozen(),
        completed: this.levelCompleted,
        placedCount: this.placed.size,
        requiredSlots: lvl.slots.length,
        player: { noun, adjective, verb, adverb }
      };
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const sound = new SoundEngine();
    const townScene = new TownScene();
    let ui = null;
    const phaserGame = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "phaser-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#7bb661",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [townScene]
    });
    phaserGame.canvas?.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
    });
    ui = new GameUI(sound, {
      onStartGame: () => {
        townScene.setDemoMode(false);
      },
      onActorStateChange: (actorState, popActor) => {
        townScene.updateActorState(actorState, popActor);
      },
      onSentenceCompleted: (isGoldenHarvest, upgradeIndex) => {
        if (isGoldenHarvest) {
          townScene.triggerGoldenHarvest(upgradeIndex);
        } else {
          townScene.triggerSentenceCelebration();
        }
      },
      onResetUpgrades: () => {
        townScene.setUpgradesUnlocked(0);
      }
    });
    const gameHandle = {
      get state() {
        return ui.getStateSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          townScene.stepSim(dt);
        }
      },
      pause() {
        phaserGame.scene.pause("TownScene");
      },
      resume() {
        phaserGame.scene.resume("TownScene");
      },
      placeChipById(chipId, slotId) {
        return ui.placeChipById(chipId, slotId);
      },
      clearSlot(slotId) {
        ui.clearSlot(slotId);
      },
      useEraser() {
        return ui.useEraser();
      },
      useCompass() {
        return ui.useCompass();
      },
      nextLevel() {
        ui.nextLevel();
      }
    };
    window.game = gameHandle;
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVN5bHgxSy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8vc291bmRFbmdpbmUudHMiLCAiLi4vc3JjL3NjZW5lcy9Ub3duU2NlbmUudHMiLCAiLi4vc3JjL2RhdGEvbGV2ZWxzLnRzIiwgIi4uL3NyYy91aS9HYW1lVUkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgU291bmRFbmdpbmUgfSBmcm9tICcuL2F1ZGlvL3NvdW5kRW5naW5lJztcbmltcG9ydCB7IFRvd25TY2VuZSB9IGZyb20gJy4vc2NlbmVzL1Rvd25TY2VuZSc7XG5pbXBvcnQgeyBHYW1lVUkgfSBmcm9tICcuL3VpL0dhbWVVSSc7XG5pbXBvcnQgdHlwZSB7IEdhbWVIYW5kbGUgfSBmcm9tICcuL3R5cGVzJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gQ29udGludWUgZXZlbiBpZiBmb250IHJlYWRpbmVzcyByZWplY3RzXG4gICAgfVxuICB9XG5cbiAgY29uc3Qgc291bmQgPSBuZXcgU291bmRFbmdpbmUoKTtcbiAgY29uc3QgdG93blNjZW5lID0gbmV3IFRvd25TY2VuZSgpO1xuXG4gIGxldCB1aTogR2FtZVVJIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3QgcGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAncGhhc2VyLWNvbnRhaW5lcicsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGJhY2tncm91bmRDb2xvcjogJyM3YmI2NjEnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFt0b3duU2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgcGhhc2VyR2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXZlbnQpID0+IHtcbiAgICBldmVudC5wcmV2ZW50RGVmYXVsdCgpO1xuICB9KTtcblxuICB1aSA9IG5ldyBHYW1lVUkoc291bmQsIHtcbiAgICBvblN0YXJ0R2FtZTogKCkgPT4ge1xuICAgICAgdG93blNjZW5lLnNldERlbW9Nb2RlKGZhbHNlKTtcbiAgICB9LFxuICAgIG9uQWN0b3JTdGF0ZUNoYW5nZTogKGFjdG9yU3RhdGUsIHBvcEFjdG9yKSA9PiB7XG4gICAgICB0b3duU2NlbmUudXBkYXRlQWN0b3JTdGF0ZShhY3RvclN0YXRlLCBwb3BBY3Rvcik7XG4gICAgfSxcbiAgICBvblNlbnRlbmNlQ29tcGxldGVkOiAoaXNHb2xkZW5IYXJ2ZXN0LCB1cGdyYWRlSW5kZXgpID0+IHtcbiAgICAgIGlmIChpc0dvbGRlbkhhcnZlc3QpIHtcbiAgICAgICAgdG93blNjZW5lLnRyaWdnZXJHb2xkZW5IYXJ2ZXN0KHVwZ3JhZGVJbmRleCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0b3duU2NlbmUudHJpZ2dlclNlbnRlbmNlQ2VsZWJyYXRpb24oKTtcbiAgICAgIH1cbiAgICB9LFxuICAgIG9uUmVzZXRVcGdyYWRlczogKCkgPT4ge1xuICAgICAgdG93blNjZW5lLnNldFVwZ3JhZGVzVW5sb2NrZWQoMCk7XG4gICAgfSxcbiAgfSk7XG5cbiAgY29uc3QgZ2FtZUhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gdWkhLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHRvd25TY2VuZS5zdGVwU2ltKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgcGhhc2VyR2FtZS5zY2VuZS5wYXVzZSgnVG93blNjZW5lJyk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBwaGFzZXJHYW1lLnNjZW5lLnJlc3VtZSgnVG93blNjZW5lJyk7XG4gICAgfSxcbiAgICBwbGFjZUNoaXBCeUlkKGNoaXBJZDogc3RyaW5nLCBzbG90SWQ6IHN0cmluZykge1xuICAgICAgcmV0dXJuIHVpIS5wbGFjZUNoaXBCeUlkKGNoaXBJZCwgc2xvdElkKTtcbiAgICB9LFxuICAgIGNsZWFyU2xvdChzbG90SWQ6IHN0cmluZykge1xuICAgICAgdWkhLmNsZWFyU2xvdChzbG90SWQpO1xuICAgIH0sXG4gICAgdXNlRXJhc2VyKCkge1xuICAgICAgcmV0dXJuIHVpIS51c2VFcmFzZXIoKTtcbiAgICB9LFxuICAgIHVzZUNvbXBhc3MoKSB7XG4gICAgICByZXR1cm4gdWkhLnVzZUNvbXBhc3MoKTtcbiAgICB9LFxuICAgIG5leHRMZXZlbCgpIHtcbiAgICAgIHVpIS5uZXh0TGV2ZWwoKTtcbiAgICB9LFxuICB9O1xuXG4gIHdpbmRvdy5nYW1lID0gZ2FtZUhhbmRsZTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgU291bmRFbmdpbmUge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgYmdtTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2xpdmluZ19zZW50ZW5jZV90b3duX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDAsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtTG9hZGVkKSB7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IHRydWU7XG4gICAgICB2b2lkIHRoaXMuYXVkaW8ubG9hZCh7IHRvd25fYmdtOiAnYXNzZXRzL2F1ZGlvL3Rvd25fYmdtLm1wMycgfSkudGhlbigoeyBsb2FkZWQgfSkgPT4ge1xuICAgICAgICBpZiAobG9hZGVkLmluY2x1ZGVzKCd0b3duX2JnbScpICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgndG93bl9iZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgndG93bl9iZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICBwcml2YXRlIHBsYXlUb25lKFxuICAgIGZyZXFTdGFydDogbnVtYmVyLFxuICAgIGZyZXFFbmQ6IG51bWJlcixcbiAgICBkdXJhdGlvbjogbnVtYmVyLFxuICAgIHR5cGU6IE9zY2lsbGF0b3JUeXBlID0gJ3RyaWFuZ2xlJyxcbiAgICBnYWluUGVhayA9IDAuMjUsXG4gICAgZGVsYXkgPSAwXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBjb25zdCBidXMgPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWJ1cyB8fCB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lICsgZGVsYXk7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9IHR5cGU7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxU3RhcnQsIG5vdyk7XG4gICAgaWYgKGZyZXFFbmQgIT09IGZyZXFTdGFydCkge1xuICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKE1hdGgubWF4KDQwLCBmcmVxRW5kKSwgbm93ICsgZHVyYXRpb24pO1xuICAgIH1cblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKGdhaW5QZWFrLCBub3cgKyAwLjAxNSk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyBkdXJhdGlvbik7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3QoYnVzKTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyBkdXJhdGlvbiArIDAuMDIpO1xuICB9XG5cbiAgcHVibGljIHBsYXlQaWNrdXAoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLnBsYXlUb25lKDM5MCwgNTYwLCAwLjA5LCAnc2luZScsIDAuMjIpO1xuICB9XG5cbiAgcHVibGljIHBsYXlTbmFwVmFsaWQoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLnBsYXlUb25lKDUyMy4yNSwgNjU5LjI1LCAwLjExLCAndHJpYW5nbGUnLCAwLjI4LCAwKTtcbiAgICB0aGlzLnBsYXlUb25lKDY1OS4yNSwgNzgzLjk5LCAwLjE1LCAnc2luZScsIDAuMjQsIDAuMDYpO1xuICB9XG5cbiAgcHVibGljIHBsYXlGcmVlemVXcm9uZygpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMucGxheVRvbmUoMzIwLCAxNzUsIDAuMjIsICdzYXd0b290aCcsIDAuMTgsIDApO1xuICAgIHRoaXMucGxheVRvbmUoMjEwLCAxNDAsIDAuMjYsICd0cmlhbmdsZScsIDAuMiwgMC4wOCk7XG4gIH1cblxuICBwdWJsaWMgcGxheUVyYXNlclBvcCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMucGxheVRvbmUoNjIwLCAzMTAsIDAuMTIsICdzaW5lJywgMC4yNSwgMCk7XG4gICAgdGhpcy5wbGF5VG9uZSg0ODAsIDc0MCwgMC4wOSwgJ3RyaWFuZ2xlJywgMC4xNiwgMC4wNik7XG4gIH1cblxuICBwdWJsaWMgcGxheUNvbXBhc3NDaGltZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMucGxheVRvbmUoNjk4LjQ2LCA2OTguNDYsIDAuMTQsICdzaW5lJywgMC4yLCAwKTtcbiAgICB0aGlzLnBsYXlUb25lKDg4MCwgODgwLCAwLjE4LCAnc2luZScsIDAuMjIsIDAuMDkpO1xuICAgIHRoaXMucGxheVRvbmUoMTA0Ni41LCAxMDQ2LjUsIDAuMjIsICd0cmlhbmdsZScsIDAuMTgsIDAuMTgpO1xuICB9XG5cbiAgcHVibGljIHBsYXlTZW50ZW5jZUNvbXBsZXRlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgY29uc3Qgbm90ZXMgPSBbNTIzLjI1LCA2NTkuMjUsIDc4My45OSwgMTA0Ni41XTtcbiAgICBub3Rlcy5mb3JFYWNoKChuLCBpZHgpID0+IHtcbiAgICAgIHRoaXMucGxheVRvbmUobiwgbiwgMC4yNCwgJ3RyaWFuZ2xlJywgMC4yNiwgaWR4ICogMC4wOCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUdvbGRlbkhhcnZlc3QoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBub3RlcyA9IFs1MjMuMjUsIDY1OS4yNSwgNzgzLjk5LCA5ODcuNzcsIDEwNDYuNSwgMTMxOC41XTtcbiAgICBub3Rlcy5mb3JFYWNoKChuLCBpZHgpID0+IHtcbiAgICAgIHRoaXMucGxheVRvbmUobiwgbiAqIDEuMDEsIDAuMzQsICd0cmlhbmdsZScsIDAuMjgsIGlkeCAqIDAuMDc1KTtcbiAgICAgIHRoaXMucGxheVRvbmUobiAqIDAuNSwgbiAqIDAuNSwgMC4zNCwgJ3NpbmUnLCAwLjE0LCBpZHggKiAwLjA3NSk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB0eXBlIHsgTm91bktleSwgU2NlbmVBY3RvclN0YXRlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgU3ByaXRlTWV0cmljIHtcbiAga2V5OiBzdHJpbmc7XG4gIGNvbnRlbnRIZWlnaHQ6IG51bWJlcjtcbiAgb3JpZ2luWTogbnVtYmVyO1xuICB0YXJnZXREaXNwbGF5SGVpZ2h0OiBudW1iZXI7XG59XG5cbmNvbnN0IE5PVU5fTUVUUklDUzogUmVjb3JkPE5vdW5LZXksIFNwcml0ZU1ldHJpYz4gPSB7XG4gIGJha2VyOiB7IGtleTogJ25vdW5fYmFrZXInLCBjb250ZW50SGVpZ2h0OiAyODAsIG9yaWdpblk6IDAuOTg1LCB0YXJnZXREaXNwbGF5SGVpZ2h0OiAxNDggfSxcbiAgcHVwOiB7IGtleTogJ25vdW5fcHVwJywgY29udGVudEhlaWdodDogMjQ2LCBvcmlnaW5ZOiAwLjk3NSwgdGFyZ2V0RGlzcGxheUhlaWdodDogMTEyIH0sXG4gIHdpbmRtaWxsOiB7IGtleTogJ25vdW5fd2luZG1pbGwnLCBjb250ZW50SGVpZ2h0OiAzMjAsIG9yaWdpblk6IDAuOTg1LCB0YXJnZXREaXNwbGF5SGVpZ2h0OiAxODUgfSxcbiAgZm91bnRhaW46IHsga2V5OiAnbm91bl9mb3VudGFpbicsIGNvbnRlbnRIZWlnaHQ6IDIzNiwgb3JpZ2luWTogMC45OCwgdGFyZ2V0RGlzcGxheUhlaWdodDogMTQyIH0sXG4gIGZyb2c6IHsga2V5OiAnbm91bl9mcm9nJywgY29udGVudEhlaWdodDogMjQ3LCBvcmlnaW5ZOiAwLjk4LCB0YXJnZXREaXNwbGF5SGVpZ2h0OiAxMDggfSxcbiAgY2FydDogeyBrZXk6ICdub3VuX2NhcnQnLCBjb250ZW50SGVpZ2h0OiAyMjksIG9yaWdpblk6IDAuOTc1LCB0YXJnZXREaXNwbGF5SGVpZ2h0OiAxMzIgfSxcbn07XG5cbmludGVyZmFjZSBQYXJ0aWNsZUl0ZW0ge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIHNwaW46IG51bWJlcjtcbiAgZ3Jhdml0eTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgVG93blNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBiZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBncmlkR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnJvc3RPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGhhcnZlc3RPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNvdHRhZ2VzOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuICBwcml2YXRlIHZpbGxhZ2VyczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcblxuICBwcml2YXRlIGFjdG9yU2hhZG93ITogUGhhc2VyLkdhbWVPYmplY3RzLkVsbGlwc2U7XG4gIHByaXZhdGUgYWN0b3JTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYWN0b3JCYWRnZUJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGFjdG9yQmFkZ2VUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZnJvemVuQmFkZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB6enpUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBwYXJ0aWNsZXM6IFBhcnRpY2xlSXRlbVtdID0gW107XG4gIHByaXZhdGUgcGFydGljbGVUaW1lciA9IDA7XG5cbiAgcHJpdmF0ZSBzdGFnZVggPSA2NDA7XG4gIHByaXZhdGUgc3RhZ2VZID0gMzAwO1xuICBwcml2YXRlIHN0YWdlU2NhbGUgPSAxO1xuXG4gIHByaXZhdGUgYW5pbVRpbWUgPSAwO1xuICBwcml2YXRlIGNlbGVicmF0aW9uVGltZXIgPSAwO1xuICBwcml2YXRlIGhhcnZlc3RGbGFzaFRpbWVyID0gMDtcbiAgcHJpdmF0ZSB1cGdyYWRlc1VubG9ja2VkID0gMDtcblxuICBwcml2YXRlIGFjdG9yU3RhdGU6IFNjZW5lQWN0b3JTdGF0ZSA9IHtcbiAgICBub3VuOiAnYmFrZXInLFxuICAgIGFkamVjdGl2ZTogbnVsbCxcbiAgICB2ZXJiOiAnZGFuY2VzJyxcbiAgICBhZHZlcmI6ICdnZW50bHknLFxuICAgIGZyb3plbjogZmFsc2UsXG4gICAgY29tcGxldGVkOiBmYWxzZSxcbiAgICBzZW50ZW5jZVRleHQ6ICcnLFxuICB9O1xuXG4gIHByaXZhdGUgaXNEZW1vTW9kZSA9IHRydWU7XG4gIHByaXZhdGUgb25SZWFkeUNhbGxiYWNrPzogKCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1Rvd25TY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgc2V0T25SZWFkeShjYjogKCkgPT4gdm9pZCk6IHZvaWQge1xuICAgIHRoaXMub25SZWFkeUNhbGxiYWNrID0gY2I7XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3ZpbGxhZ2VfbWVhZG93JywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy92aWxsYWdlX21lYWRvdy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NvdHRhZ2VfYmFzaWMnLCAnYXNzZXRzL3Nwcml0ZXMvY290dGFnZV9iYXNpYy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NvdHRhZ2VfdXBncmFkZWQnLCAnYXNzZXRzL3Nwcml0ZXMvY290dGFnZV91cGdyYWRlZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3ZpbGxhZ2VyX2NoZWVyJywgJ2Fzc2V0cy9zcHJpdGVzL3ZpbGxhZ2VyX2NoZWVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbm91bl9iYWtlcicsICdhc3NldHMvc3ByaXRlcy9ub3VuX2Jha2VyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbm91bl9wdXAnLCAnYXNzZXRzL3Nwcml0ZXMvbm91bl9wdXAucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdub3VuX3dpbmRtaWxsJywgJ2Fzc2V0cy9zcHJpdGVzL25vdW5fd2luZG1pbGwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdub3VuX2ZvdW50YWluJywgJ2Fzc2V0cy9zcHJpdGVzL25vdW5fZm91bnRhaW4ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdub3VuX2Zyb2cnLCAnYXNzZXRzL3Nwcml0ZXMvbm91bl9mcm9nLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbm91bl9jYXJ0JywgJ2Fzc2V0cy9zcHJpdGVzL25vdW5fY2FydC5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5wYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLmNvdHRhZ2VzID0gW107XG4gICAgdGhpcy52aWxsYWdlcnMgPSBbXTtcbiAgICB0aGlzLmFuaW1UaW1lID0gMDtcbiAgICB0aGlzLmNlbGVicmF0aW9uVGltZXIgPSAwO1xuICAgIHRoaXMuaGFydmVzdEZsYXNoVGltZXIgPSAwO1xuXG4gICAgdGhpcy5lbnN1cmVQYXJ0aWNsZVRleHR1cmVzKCk7XG5cbiAgICB0aGlzLmJnID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3ZpbGxhZ2VfbWVhZG93Jykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLmdyaWRHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNSk7XG5cbiAgICAvLyA0IHZpbGxhZ2UgY290dGFnZXMgYXJvdW5kIHRoZSBtZWFkb3cgcGVyaW1ldGVyXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0OyBpKyspIHtcbiAgICAgIGNvbnN0IGtleSA9IGkgPCB0aGlzLnVwZ3JhZGVzVW5sb2NrZWQgPyAnY290dGFnZV91cGdyYWRlZCcgOiAnY290dGFnZV9iYXNpYyc7XG4gICAgICBjb25zdCBjID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwga2V5KS5zZXRPcmlnaW4oMC41LCAwLjk4NSkuc2V0RGVwdGgoMTIgKyBpKTtcbiAgICAgIHRoaXMuY290dGFnZXMucHVzaChjKTtcbiAgICB9XG5cbiAgICAvLyAzIGNoZWVyaW5nIHZpbGxhZ2VycyAoYXBwZWFyIGR1cmluZyBzZW50ZW5jZSBjb21wbGV0ZSAmIGdvbGRlbiBoYXJ2ZXN0KVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCB2ID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKDAsIDAsICd2aWxsYWdlcl9jaGVlcicpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjk4NSlcbiAgICAgICAgLnNldERlcHRoKDI4KVxuICAgICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLnZpbGxhZ2Vycy5wdXNoKHYpO1xuICAgIH1cblxuICAgIC8vIENlbnRyYWwgYWN0b3Igc2hhZG93ICsgc3ByaXRlXG4gICAgdGhpcy5hY3RvclNoYWRvdyA9IHRoaXMuYWRkXG4gICAgICAuZWxsaXBzZSgwLCAwLCA5MCwgMzQsIDB4MmM0YTFkLCAwLjMyKVxuICAgICAgLnNldERlcHRoKDE4KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5hY3RvclNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ25vdW5fYmFrZXInKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuOTg1KVxuICAgICAgLnNldERlcHRoKDIyKVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy56enpUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdaenonLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzI0cHgnLFxuICAgICAgICBjb2xvcjogJyNlMGU3ZmYnLFxuICAgICAgICBzdHJva2U6ICcjMzEyZTgxJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDI2KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5hY3RvckJhZGdlQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMwKTtcbiAgICB0aGlzLmFjdG9yQmFkZ2VUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyM0YTJjMTgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDMxKVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5mcm9zdE92ZXJsYXkgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDM1KTtcbiAgICB0aGlzLmhhcnZlc3RPdmVybGF5ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzNik7XG5cbiAgICB0aGlzLmZyb3plbkJhZGdlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdcdTI3NDRcdUZFMEYgU0NFTkUgRlJPWkVOJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzAzNjlhMScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgzOClcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIGNvbnN0IG9uUmVzaXplID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dFNjZW5lKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgb25SZXNpemUpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICB9KTtcblxuICAgIHRoaXMubGF5b3V0U2NlbmUodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMuYXBwbHlBY3RvclZpc3VhbHModHJ1ZSk7XG5cbiAgICBpZiAodGhpcy5vblJlYWR5Q2FsbGJhY2spIHtcbiAgICAgIHRoaXMub25SZWFkeUNhbGxiYWNrKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBlbnN1cmVQYXJ0aWNsZVRleHR1cmVzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3BfY2lyY2xlJykpIHtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLm1ha2UuZ3JhcGhpY3MoeyB4OiAwLCB5OiAwIH0pO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKDgsIDgsIDgpO1xuICAgICAgZy5nZW5lcmF0ZVRleHR1cmUoJ3BfY2lyY2xlJywgMTYsIDE2KTtcbiAgICAgIGcuZGVzdHJveSgpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdwX3N0YXInKSkge1xuICAgICAgY29uc3QgZyA9IHRoaXMubWFrZS5ncmFwaGljcyh7IHg6IDAsIHk6IDAgfSk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMSk7XG4gICAgICBnLmZpbGxUcmlhbmdsZSgxMCwgMCwgMTMsIDcsIDcsIDcpO1xuICAgICAgZy5maWxsVHJpYW5nbGUoMTAsIDIwLCAxMywgMTMsIDcsIDEzKTtcbiAgICAgIGcuZmlsbFRyaWFuZ2xlKDAsIDEwLCA3LCA3LCA3LCAxMyk7XG4gICAgICBnLmZpbGxUcmlhbmdsZSgyMCwgMTAsIDEzLCA3LCAxMywgMTMpO1xuICAgICAgZy5maWxsQ2lyY2xlKDEwLCAxMCwgNCk7XG4gICAgICBnLmdlbmVyYXRlVGV4dHVyZSgncF9zdGFyJywgMjAsIDIwKTtcbiAgICAgIGcuZGVzdHJveSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXREZW1vTW9kZShkZW1vOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5pc0RlbW9Nb2RlID0gZGVtbztcbiAgICBpZiAoZGVtbykge1xuICAgICAgdGhpcy5hY3RvclN0YXRlID0ge1xuICAgICAgICBub3VuOiAnYmFrZXInLFxuICAgICAgICBhZGplY3RpdmU6IG51bGwsXG4gICAgICAgIHZlcmI6ICdkYW5jZXMnLFxuICAgICAgICBhZHZlcmI6ICdnZW50bHknLFxuICAgICAgICBmcm96ZW46IGZhbHNlLFxuICAgICAgICBjb21wbGV0ZWQ6IGZhbHNlLFxuICAgICAgICBzZW50ZW5jZVRleHQ6ICcnLFxuICAgICAgfTtcbiAgICAgIHRoaXMuYXBwbHlBY3RvclZpc3VhbHMoZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRVcGdyYWRlc1VubG9ja2VkKGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnVwZ3JhZGVzVW5sb2NrZWQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbig0LCBjb3VudCkpO1xuICAgIGlmICghdGhpcy5jb3R0YWdlcy5sZW5ndGgpIHJldHVybjtcbiAgICB0aGlzLmNvdHRhZ2VzLmZvckVhY2goKGNvdHRhZ2UsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgdGFyZ2V0S2V5ID0gaWR4IDwgdGhpcy51cGdyYWRlc1VubG9ja2VkID8gJ2NvdHRhZ2VfdXBncmFkZWQnIDogJ2NvdHRhZ2VfYmFzaWMnO1xuICAgICAgaWYgKGNvdHRhZ2UudGV4dHVyZS5rZXkgIT09IHRhcmdldEtleSkge1xuICAgICAgICBjb3R0YWdlLnNldFRleHR1cmUodGFyZ2V0S2V5KTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmxheW91dFNjZW5lKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVBY3RvclN0YXRlKG5leHRTdGF0ZTogU2NlbmVBY3RvclN0YXRlLCBwb3BBY3RvciA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5pc0RlbW9Nb2RlID0gZmFsc2U7XG4gICAgY29uc3QgcHJldk5vdW4gPSB0aGlzLmFjdG9yU3RhdGUubm91bjtcbiAgICB0aGlzLmFjdG9yU3RhdGUgPSB7IC4uLm5leHRTdGF0ZSB9O1xuICAgIHRoaXMuYXBwbHlBY3RvclZpc3VhbHMocG9wQWN0b3IgfHwgcHJldk5vdW4gIT09IG5leHRTdGF0ZS5ub3VuKTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyU2VudGVuY2VDZWxlYnJhdGlvbigpOiB2b2lkIHtcbiAgICB0aGlzLmNlbGVicmF0aW9uVGltZXIgPSAzLjI7XG4gICAgdGhpcy5zcGF3bkJ1cnN0KHRoaXMuc3RhZ2VYLCB0aGlzLnN0YWdlWSAtIDQwICogdGhpcy5zdGFnZVNjYWxlLCAyNCwgWzB4ZmJiZjI0LCAweDM0ZDM5OSwgMHgzOGJkZjgsIDB4ZjQ3MmI2XSwgJ3Bfc3RhcicpO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJHb2xkZW5IYXJ2ZXN0KHVwZ3JhZGVJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy51cGdyYWRlc1VubG9ja2VkID0gTWF0aC5tYXgodGhpcy51cGdyYWRlc1VubG9ja2VkLCBNYXRoLm1pbig0LCB1cGdyYWRlSW5kZXggKyAxKSk7XG4gICAgdGhpcy5jZWxlYnJhdGlvblRpbWVyID0gNC42O1xuICAgIHRoaXMuaGFydmVzdEZsYXNoVGltZXIgPSAyLjQ7XG5cbiAgICBjb25zdCB0YXJnZXRJZHggPSBNYXRoLm1heCgwLCBNYXRoLm1pbigzLCB1cGdyYWRlSW5kZXgpKTtcbiAgICBjb25zdCBjb3R0YWdlID0gdGhpcy5jb3R0YWdlc1t0YXJnZXRJZHhdO1xuICAgIGlmIChjb3R0YWdlKSB7XG4gICAgICBjb3R0YWdlLnNldFRleHR1cmUoJ2NvdHRhZ2VfdXBncmFkZWQnKTtcbiAgICAgIHRoaXMubGF5b3V0U2NlbmUodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgICAgY29uc3QgYmFzZVNjYWxlID0gY290dGFnZS5zY2FsZVg7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBjb3R0YWdlLFxuICAgICAgICBzY2FsZVg6IGJhc2VTY2FsZSAqIDEuMTgsXG4gICAgICAgIHNjYWxlWTogYmFzZVNjYWxlICogMS4xOCxcbiAgICAgICAgZHVyYXRpb246IDI0MCxcbiAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuc3Bhd25CdXJzdChjb3R0YWdlLngsIGNvdHRhZ2UueSAtIDYwICogdGhpcy5zdGFnZVNjYWxlLCAzMiwgWzB4ZmJiZjI0LCAweGZlZjA4YSwgMHhmNTllMGIsIDB4ZmZmZmZmXSwgJ3Bfc3RhcicpO1xuICAgIH1cblxuICAgIHRoaXMuc3Bhd25CdXJzdCh0aGlzLnN0YWdlWCwgdGhpcy5zdGFnZVkgLSA2MCAqIHRoaXMuc3RhZ2VTY2FsZSwgNDAsIFsweGZiYmYyNCwgMHhmNTllMGIsIDB4ZmVmMDhhLCAweDM0ZDM5OV0sICdwX3N0YXInKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlBY3RvclZpc3VhbHMoZG9Qb3A6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYWN0b3JTcHJpdGUpIHJldHVybjtcbiAgICBjb25zdCB7IG5vdW4sIGFkamVjdGl2ZSwgZnJvemVuLCBzZW50ZW5jZVRleHQgfSA9IHRoaXMuYWN0b3JTdGF0ZTtcblxuICAgIGlmICghbm91bikge1xuICAgICAgdGhpcy5hY3RvclNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuYWN0b3JTaGFkb3cuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLnp6elRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLnVwZGF0ZVNlbnRlbmNlQmFkZ2UoJycpO1xuICAgICAgdGhpcy5yZWRyYXdGcm9zdE92ZXJsYXkoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBtZXRyaWMgPSBOT1VOX01FVFJJQ1Nbbm91bl07XG4gICAgaWYgKHRoaXMuYWN0b3JTcHJpdGUudGV4dHVyZS5rZXkgIT09IG1ldHJpYy5rZXkpIHtcbiAgICAgIHRoaXMuYWN0b3JTcHJpdGUuc2V0VGV4dHVyZShtZXRyaWMua2V5KTtcbiAgICB9XG4gICAgdGhpcy5hY3RvclNwcml0ZS5zZXRPcmlnaW4oMC41LCBtZXRyaWMub3JpZ2luWSk7XG4gICAgdGhpcy5hY3RvclNwcml0ZS5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMuYWN0b3JTaGFkb3cuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgIC8vIEFwcGx5IGFkamVjdGl2ZSB0aW50IG9yIGZyb3N0IHRpbnRcbiAgICB0aGlzLmFjdG9yU3ByaXRlLmNsZWFyVGludCgpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgIGlmIChmcm96ZW4pIHtcbiAgICAgIHRoaXMuYWN0b3JTcHJpdGUuc2V0VGludCgweDkzYzVmZCk7XG4gICAgfSBlbHNlIGlmIChhZGplY3RpdmUgPT09ICdnb2xkZW4nKSB7XG4gICAgICB0aGlzLmFjdG9yU3ByaXRlLnNldFRpbnQoMHhmZmUwNjYpO1xuICAgIH0gZWxzZSBpZiAoYWRqZWN0aXZlID09PSAnY3JpbXNvbicpIHtcbiAgICAgIHRoaXMuYWN0b3JTcHJpdGUuc2V0VGludCgweGZmN2I4OSk7XG4gICAgfSBlbHNlIGlmIChhZGplY3RpdmUgPT09ICdzbGVlcHknKSB7XG4gICAgICB0aGlzLmFjdG9yU3ByaXRlLnNldFRpbnQoMHhjN2QyZmUpO1xuICAgIH0gZWxzZSBpZiAoYWRqZWN0aXZlID09PSAnc3BhcmtseScpIHtcbiAgICAgIHRoaXMuYWN0b3JTcHJpdGUuc2V0VGludCgweGZlZjljMyk7XG4gICAgfVxuXG4gICAgY29uc3QgYmFzZVNjYWxlID0gdGhpcy5jb21wdXRlQWN0b3JCYXNlU2NhbGUobm91biwgYWRqZWN0aXZlKTtcbiAgICBpZiAoZG9Qb3AgJiYgIWZyb3plbikge1xuICAgICAgdGhpcy5hY3RvclNwcml0ZS5zZXRTY2FsZShiYXNlU2NhbGUgKiAwLjQpO1xuICAgICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKHRoaXMuYWN0b3JTcHJpdGUpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdGhpcy5hY3RvclNwcml0ZSxcbiAgICAgICAgc2NhbGVYOiBiYXNlU2NhbGUsXG4gICAgICAgIHNjYWxlWTogYmFzZVNjYWxlLFxuICAgICAgICBkdXJhdGlvbjogMjYwLFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KHRoaXMuc3RhZ2VYLCB0aGlzLnN0YWdlWSAtIDMwICogdGhpcy5zdGFnZVNjYWxlLCAxMiwgWzB4ZmRlNjhhLCAweDM4YmRmOCwgMHgzNGQzOTldLCAncF9jaXJjbGUnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hY3RvclNwcml0ZS5zZXRTY2FsZShiYXNlU2NhbGUpO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlU2VudGVuY2VCYWRnZSh0aGlzLmlzRGVtb01vZGUgPyAnJyA6IHNlbnRlbmNlVGV4dCk7XG4gICAgdGhpcy5yZWRyYXdGcm9zdE92ZXJsYXkoKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZUFjdG9yQmFzZVNjYWxlKG5vdW46IE5vdW5LZXksIGFkamVjdGl2ZTogU2NlbmVBY3RvclN0YXRlWydhZGplY3RpdmUnXSk6IG51bWJlciB7XG4gICAgY29uc3QgbWV0cmljID0gTk9VTl9NRVRSSUNTW25vdW5dO1xuICAgIGxldCB0cmFpdE11bHQgPSAxLjA7XG4gICAgaWYgKGFkamVjdGl2ZSA9PT0gJ2dpYW50JykgdHJhaXRNdWx0ID0gMS4zODtcbiAgICBpZiAoYWRqZWN0aXZlID09PSAndGlueScpIHRyYWl0TXVsdCA9IDAuNjY7XG4gICAgcmV0dXJuICgobWV0cmljLnRhcmdldERpc3BsYXlIZWlnaHQgKiB0aGlzLnN0YWdlU2NhbGUpIC8gbWV0cmljLmNvbnRlbnRIZWlnaHQpICogdHJhaXRNdWx0O1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTZW50ZW5jZUJhZGdlKHRleHQ6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuYWN0b3JCYWRnZUJnLmNsZWFyKCk7XG4gICAgaWYgKCF0ZXh0IHx8IHRoaXMuYWN0b3JTdGF0ZS5mcm96ZW4pIHtcbiAgICAgIHRoaXMuYWN0b3JCYWRnZVRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuYWN0b3JCYWRnZVRleHQuc2V0VGV4dCh0ZXh0KS5zZXRWaXNpYmxlKHRydWUpO1xuICAgIGNvbnN0IHBhZFggPSAxNjtcbiAgICBjb25zdCBwYWRZID0gNztcbiAgICBjb25zdCBieCA9IHRoaXMuc3RhZ2VYO1xuICAgIGNvbnN0IGJ5ID0gTWF0aC5tYXgoNzYsIHRoaXMuc3RhZ2VZIC0gMTQ4ICogdGhpcy5zdGFnZVNjYWxlKTtcbiAgICB0aGlzLmFjdG9yQmFkZ2VUZXh0LnNldFBvc2l0aW9uKGJ4LCBieSk7XG4gICAgY29uc3QgdyA9IHRoaXMuYWN0b3JCYWRnZVRleHQud2lkdGggKyBwYWRYICogMjtcbiAgICBjb25zdCBoID0gdGhpcy5hY3RvckJhZGdlVGV4dC5oZWlnaHQgKyBwYWRZICogMjtcblxuICAgIHRoaXMuYWN0b3JCYWRnZUJnLmZpbGxTdHlsZSgweGZmZjllYiwgMC45NCk7XG4gICAgdGhpcy5hY3RvckJhZGdlQmcubGluZVN0eWxlKDMsIHRoaXMuYWN0b3JTdGF0ZS5jb21wbGV0ZWQgPyAweDA1OTY2OSA6IDB4N2M0YTI2LCAxKTtcbiAgICB0aGlzLmFjdG9yQmFkZ2VCZy5maWxsUm91bmRlZFJlY3QoYnggLSB3IC8gMiwgYnkgLSBoIC8gMiwgdywgaCwgMTQpO1xuICAgIHRoaXMuYWN0b3JCYWRnZUJnLnN0cm9rZVJvdW5kZWRSZWN0KGJ4IC0gdyAvIDIsIGJ5IC0gaCAvIDIsIHcsIGgsIDE0KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3RnJvc3RPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMuZnJvc3RPdmVybGF5LmNsZWFyKCk7XG4gICAgaWYgKCF0aGlzLmFjdG9yU3RhdGUuZnJvemVuKSB7XG4gICAgICB0aGlzLmZyb3plbkJhZGdlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICB0aGlzLmZyb3N0T3ZlcmxheS5maWxsU3R5bGUoMHg3ZGQzZmMsIDAuMTYpO1xuICAgIHRoaXMuZnJvc3RPdmVybGF5LmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gRnJvc3QgcmluZyBhcm91bmQgaXNvbWV0cmljIGJsdWVwcmludCBwYWRcbiAgICB0aGlzLmZyb3N0T3ZlcmxheS5saW5lU3R5bGUoNSwgMHgzOGJkZjgsIDAuOSk7XG4gICAgdGhpcy5mcm9zdE92ZXJsYXkuc3Ryb2tlRWxsaXBzZSh0aGlzLnN0YWdlWCwgdGhpcy5zdGFnZVkgKyA2ICogdGhpcy5zdGFnZVNjYWxlLCAxNzAgKiB0aGlzLnN0YWdlU2NhbGUsIDgyICogdGhpcy5zdGFnZVNjYWxlKTtcblxuICAgIHRoaXMuZnJvemVuQmFkZ2VcbiAgICAgIC5zZXRQb3NpdGlvbih0aGlzLnN0YWdlWCwgTWF0aC5tYXgoODIsIHRoaXMuc3RhZ2VZIC0gMTIwICogdGhpcy5zdGFnZVNjYWxlKSlcbiAgICAgIC5zZXRWaXNpYmxlKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRTY2VuZSh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZykgcmV0dXJuO1xuXG4gICAgLy8gQ292ZXIgdmlld3BvcnQgY2xlYW5seVxuICAgIGNvbnN0IHNjYWxlWCA9IHdpZHRoIC8gdGhpcy5iZy53aWR0aDtcbiAgICBjb25zdCBzY2FsZVkgPSBoZWlnaHQgLyB0aGlzLmJnLmhlaWdodDtcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgoc2NhbGVYLCBzY2FsZVkpO1xuICAgIHRoaXMuYmcuc2V0UG9zaXRpb24od2lkdGggKiAwLjUsIGhlaWdodCAqIDAuNSkuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICAvLyBSZXNlcnZlIGJvdHRvbSB+MzUlIGZvciB0aGUgYmx1ZXByaW50IGRvY2sgc28gdGhlIGlzb21ldHJpYyB2aWxsYWdlIGlzIGFsd2F5cyB1bm9ic3RydWN0ZWRcbiAgICBjb25zdCBpc1Nob3J0ID0gaGVpZ2h0IDwgNDgwO1xuICAgIHRoaXMuc3RhZ2VYID0gd2lkdGggKiAwLjU7XG4gICAgdGhpcy5zdGFnZVkgPSBoZWlnaHQgKiAoaXNTaG9ydCA/IDAuNDQgOiAwLjQ3KTtcbiAgICB0aGlzLnN0YWdlU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLm1pbih3aWR0aCAvIDExMDAsIGhlaWdodCAvIDY4MCksIDAuNTYsIDEuMTUpO1xuXG4gICAgdGhpcy5kcmF3SXNvbWV0cmljQmx1ZXByaW50R3JpZCgpO1xuXG4gICAgLy8gUGxhY2UgNCBjb3R0YWdlcyBhcm91bmQgdGhlIG1lYWRvdyBwbGF6YVxuICAgIGNvbnN0IGNvdHRhZ2VPZmZzZXRzID0gW1xuICAgICAgeyBkeDogLTI3NSwgZHk6IC04OCwgc2NhbGU6IDAuMzQgfSxcbiAgICAgIHsgZHg6IDI3OCwgZHk6IC04Miwgc2NhbGU6IDAuMzQgfSxcbiAgICAgIHsgZHg6IC0zMzAsIGR5OiA0Miwgc2NhbGU6IDAuMzcgfSxcbiAgICAgIHsgZHg6IDMzMiwgZHk6IDQ0LCBzY2FsZTogMC4zNyB9LFxuICAgIF07XG4gICAgdGhpcy5jb3R0YWdlcy5mb3JFYWNoKChjLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG9mZiA9IGNvdHRhZ2VPZmZzZXRzW2lkeF07XG4gICAgICBjb25zdCB1cGdyYWRlZEJvb3N0ID0gYy50ZXh0dXJlLmtleSA9PT0gJ2NvdHRhZ2VfdXBncmFkZWQnID8gMS4wNyA6IDEuMDtcbiAgICAgIGMuc2V0UG9zaXRpb24odGhpcy5zdGFnZVggKyBvZmYuZHggKiB0aGlzLnN0YWdlU2NhbGUsIHRoaXMuc3RhZ2VZICsgb2ZmLmR5ICogdGhpcy5zdGFnZVNjYWxlKTtcbiAgICAgIGMuc2V0U2NhbGUob2ZmLnNjYWxlICogdGhpcy5zdGFnZVNjYWxlICogdXBncmFkZWRCb29zdCk7XG4gICAgfSk7XG5cbiAgICAvLyBQbGFjZSBjaGVlcmluZyB2aWxsYWdlcnMgbmVhciB0aGUgcGxhemFcbiAgICBjb25zdCB2aWxsYWdlck9mZnNldHMgPSBbXG4gICAgICB7IGR4OiAtMTY4LCBkeTogMjggfSxcbiAgICAgIHsgZHg6IDE3MCwgZHk6IDI0IH0sXG4gICAgICB7IGR4OiAtMTE1LCBkeTogODIgfSxcbiAgICBdO1xuICAgIHRoaXMudmlsbGFnZXJzLmZvckVhY2goKHYsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgb2ZmID0gdmlsbGFnZXJPZmZzZXRzW2lkeF07XG4gICAgICB2LnNldFBvc2l0aW9uKHRoaXMuc3RhZ2VYICsgb2ZmLmR4ICogdGhpcy5zdGFnZVNjYWxlLCB0aGlzLnN0YWdlWSArIG9mZi5keSAqIHRoaXMuc3RhZ2VTY2FsZSk7XG4gICAgICB2LnNldFNjYWxlKDAuMzggKiB0aGlzLnN0YWdlU2NhbGUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5hY3RvclNoYWRvdy5zZXRQb3NpdGlvbih0aGlzLnN0YWdlWCwgdGhpcy5zdGFnZVkgKyA2ICogdGhpcy5zdGFnZVNjYWxlKTtcbiAgICB0aGlzLmFjdG9yU2hhZG93LnNldFNjYWxlKHRoaXMuc3RhZ2VTY2FsZSk7XG5cbiAgICBpZiAodGhpcy5hY3RvclN0YXRlLm5vdW4pIHtcbiAgICAgIHRoaXMuYWN0b3JTcHJpdGUuc2V0UG9zaXRpb24odGhpcy5zdGFnZVgsIHRoaXMuc3RhZ2VZICsgNCAqIHRoaXMuc3RhZ2VTY2FsZSk7XG4gICAgICB0aGlzLmFjdG9yU3ByaXRlLnNldFNjYWxlKHRoaXMuY29tcHV0ZUFjdG9yQmFzZVNjYWxlKHRoaXMuYWN0b3JTdGF0ZS5ub3VuLCB0aGlzLmFjdG9yU3RhdGUuYWRqZWN0aXZlKSk7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVTZW50ZW5jZUJhZGdlKHRoaXMuaXNEZW1vTW9kZSA/ICcnIDogdGhpcy5hY3RvclN0YXRlLnNlbnRlbmNlVGV4dCk7XG4gICAgdGhpcy5yZWRyYXdGcm9zdE92ZXJsYXkoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0lzb21ldHJpY0JsdWVwcmludEdyaWQoKTogdm9pZCB7XG4gICAgdGhpcy5ncmlkR3JhcGhpY3MuY2xlYXIoKTtcbiAgICBjb25zdCB0aWxlVyA9IDc2ICogdGhpcy5zdGFnZVNjYWxlO1xuICAgIGNvbnN0IHRpbGVIID0gMzggKiB0aGlzLnN0YWdlU2NhbGU7XG4gICAgY29uc3QgZ3JpZE4gPSA1O1xuICAgIGNvbnN0IGhhbGYgPSAoZ3JpZE4gLSAxKSAvIDI7XG5cbiAgICBmb3IgKGxldCBneCA9IDA7IGd4IDwgZ3JpZE47IGd4KyspIHtcbiAgICAgIGZvciAobGV0IGd5ID0gMDsgZ3kgPCBncmlkTjsgZ3krKykge1xuICAgICAgICBjb25zdCBpeCA9IGd4IC0gaGFsZjtcbiAgICAgICAgY29uc3QgaXkgPSBneSAtIGhhbGY7XG4gICAgICAgIGNvbnN0IGN4ID0gdGhpcy5zdGFnZVggKyAoaXggLSBpeSkgKiAodGlsZVcgKiAwLjUpO1xuICAgICAgICBjb25zdCBjeSA9IHRoaXMuc3RhZ2VZICsgKGl4ICsgaXkpICogKHRpbGVIICogMC41KTtcbiAgICAgICAgY29uc3QgaXNDZW50ZXIgPSBneCA9PT0gMiAmJiBneSA9PT0gMjtcblxuICAgICAgICBjb25zdCBwdHMgPSBbXG4gICAgICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoY3gsIGN5IC0gdGlsZUggKiAwLjUpLFxuICAgICAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKGN4ICsgdGlsZVcgKiAwLjUsIGN5KSxcbiAgICAgICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihjeCwgY3kgKyB0aWxlSCAqIDAuNSksXG4gICAgICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoY3ggLSB0aWxlVyAqIDAuNSwgY3kpLFxuICAgICAgICBdO1xuXG4gICAgICAgIGlmIChpc0NlbnRlcikge1xuICAgICAgICAgIHRoaXMuZ3JpZEdyYXBoaWNzLmZpbGxTdHlsZSgweGZlZjNjNywgMC43Mik7XG4gICAgICAgICAgdGhpcy5ncmlkR3JhcGhpY3MubGluZVN0eWxlKDMsIDB4ZDk3NzA2LCAwLjk1KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmdyaWRHcmFwaGljcy5maWxsU3R5bGUoMHhlMGYyZmUsIDAuMjgpO1xuICAgICAgICAgIHRoaXMuZ3JpZEdyYXBoaWNzLmxpbmVTdHlsZSgxLjUsIDB4MDI4NGM3LCAwLjQyKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmdyaWRHcmFwaGljcy5maWxsUG9pbnRzKHB0cywgdHJ1ZSk7XG4gICAgICAgIHRoaXMuZ3JpZEdyYXBoaWNzLnN0cm9rZVBvaW50cyhwdHMsIHRydWUpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25CdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgY291bnQ6IG51bWJlciwgY29sb3JzOiBudW1iZXJbXSwgdGV4S2V5OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMC4yNSwgMC4yNSk7XG4gICAgICBjb25zdCBzcGVlZCA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2Vlbig2MCwgMjEwKSAqIHRoaXMuc3RhZ2VTY2FsZTtcbiAgICAgIGNvbnN0IGNvbG9yID0gY29sb3JzW2kgJSBjb2xvcnMubGVuZ3RoXTtcbiAgICAgIGNvbnN0IGltZyA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSh4LCB5LCB0ZXhLZXkpXG4gICAgICAgIC5zZXRUaW50KGNvbG9yKVxuICAgICAgICAuc2V0U2NhbGUoUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuNDUsIDAuOTUpICogdGhpcy5zdGFnZVNjYWxlKVxuICAgICAgICAuc2V0RGVwdGgoMzQpO1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHNwcml0ZTogaW1nLFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCAtIDYwICogdGhpcy5zdGFnZVNjYWxlLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC41NSwgMS4xNSksXG4gICAgICAgIHNwaW46IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtNSwgNSksXG4gICAgICAgIGdyYXZpdHk6IDI2MCAqIHRoaXMuc3RhZ2VTY2FsZSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzYWZlRHQgPSBNYXRoLm1pbihkdCwgMC4wNSk7XG5cbiAgICAvLyBVcGRhdGUgcGFydGljbGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wYXJ0aWNsZXNbaV07XG4gICAgICBwLmxpZmUgKz0gc2FmZUR0O1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgcC5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC52eSArPSBwLmdyYXZpdHkgKiBzYWZlRHQ7XG4gICAgICBwLnNwcml0ZS54ICs9IHAudnggKiBzYWZlRHQ7XG4gICAgICBwLnNwcml0ZS55ICs9IHAudnkgKiBzYWZlRHQ7XG4gICAgICBwLnNwcml0ZS5yb3RhdGlvbiArPSBwLnNwaW4gKiBzYWZlRHQ7XG4gICAgICBwLnNwcml0ZS5zZXRBbHBoYSgxIC0gcC5saWZlIC8gcC5tYXhMaWZlKTtcbiAgICB9XG5cbiAgICAvLyBHb2xkZW4gaGFydmVzdCBzdW5saXQgZ2xvd1xuICAgIGlmICh0aGlzLmhhcnZlc3RGbGFzaFRpbWVyID4gMCkge1xuICAgICAgdGhpcy5oYXJ2ZXN0Rmxhc2hUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuaGFydmVzdEZsYXNoVGltZXIgLSBzYWZlRHQpO1xuICAgICAgdGhpcy5oYXJ2ZXN0T3ZlcmxheS5jbGVhcigpO1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLnNpbigodGhpcy5oYXJ2ZXN0Rmxhc2hUaW1lciAvIDIuNCkgKiBNYXRoLlBJKSAqIDAuMjI7XG4gICAgICBpZiAoYWxwaGEgPiAwLjAxKSB7XG4gICAgICAgIHRoaXMuaGFydmVzdE92ZXJsYXkuZmlsbFN0eWxlKDB4ZmRlMDQ3LCBhbHBoYSk7XG4gICAgICAgIHRoaXMuaGFydmVzdE92ZXJsYXkuZmlsbFJlY3QoMCwgMCwgdGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmhhcnZlc3RPdmVybGF5LmNsZWFyKCk7XG4gICAgfVxuXG4gICAgLy8gQ2hlZXJpbmcgdmlsbGFnZXJzIGFuaW1hdGlvbiBkdXJpbmcgY2VsZWJyYXRpb25cbiAgICBpZiAodGhpcy5jZWxlYnJhdGlvblRpbWVyID4gMCkge1xuICAgICAgdGhpcy5jZWxlYnJhdGlvblRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5jZWxlYnJhdGlvblRpbWVyIC0gc2FmZUR0KTtcbiAgICAgIGNvbnN0IHZpbGxhZ2VyT2Zmc2V0cyA9IFtcbiAgICAgICAgeyBkeDogLTE2OCwgZHk6IDI4IH0sXG4gICAgICAgIHsgZHg6IDE3MCwgZHk6IDI0IH0sXG4gICAgICAgIHsgZHg6IC0xMTUsIGR5OiA4MiB9LFxuICAgICAgXTtcbiAgICAgIHRoaXMudmlsbGFnZXJzLmZvckVhY2goKHYsIGlkeCkgPT4ge1xuICAgICAgICB2LnNldFZpc2libGUodGhpcy5jZWxlYnJhdGlvblRpbWVyID4gMCk7XG4gICAgICAgIGNvbnN0IGhvcCA9IE1hdGguYWJzKE1hdGguc2luKHRoaXMuY2VsZWJyYXRpb25UaW1lciAqIDkgKyBpZHggKiAxLjQpKSAqIDIyICogdGhpcy5zdGFnZVNjYWxlO1xuICAgICAgICBjb25zdCBvZmYgPSB2aWxsYWdlck9mZnNldHNbaWR4XTtcbiAgICAgICAgdi5zZXRQb3NpdGlvbihcbiAgICAgICAgICB0aGlzLnN0YWdlWCArIG9mZi5keCAqIHRoaXMuc3RhZ2VTY2FsZSxcbiAgICAgICAgICB0aGlzLnN0YWdlWSArIG9mZi5keSAqIHRoaXMuc3RhZ2VTY2FsZSAtIGhvcFxuICAgICAgICApO1xuICAgICAgICB2LnNldFJvdGF0aW9uKE1hdGguc2luKHRoaXMuY2VsZWJyYXRpb25UaW1lciAqIDEwICsgaWR4KSAqIDAuMTIpO1xuICAgICAgfSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnZpbGxhZ2Vycy5sZW5ndGggJiYgdGhpcy52aWxsYWdlcnNbMF0udmlzaWJsZSkge1xuICAgICAgdGhpcy52aWxsYWdlcnMuZm9yRWFjaCgodikgPT4gdi5zZXRWaXNpYmxlKGZhbHNlKSk7XG4gICAgfVxuXG4gICAgLy8gRnJvemVuIHN0YXRlOiBwYXVzZSBhY3RvciBtb3Rpb24gJiBlbWl0IGdlbnRsZSBzbm93Zmxha2VzXG4gICAgaWYgKHRoaXMuYWN0b3JTdGF0ZS5mcm96ZW4pIHtcbiAgICAgIHRoaXMucGFydGljbGVUaW1lciArPSBzYWZlRHQ7XG4gICAgICBpZiAodGhpcy5wYXJ0aWNsZVRpbWVyID4gMC4xNikge1xuICAgICAgICB0aGlzLnBhcnRpY2xlVGltZXIgPSAwO1xuICAgICAgICBjb25zdCBzeCA9IHRoaXMuc3RhZ2VYICsgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0xMjAsIDEyMCkgKiB0aGlzLnN0YWdlU2NhbGU7XG4gICAgICAgIGNvbnN0IHN5ID0gdGhpcy5zdGFnZVkgLSAxMjAgKiB0aGlzLnN0YWdlU2NhbGU7XG4gICAgICAgIGNvbnN0IGltZyA9IHRoaXMuYWRkLmltYWdlKHN4LCBzeSwgJ3Bfc3RhcicpLnNldFRpbnQoMHhlMGYyZmUpLnNldFNjYWxlKDAuNDIgKiB0aGlzLnN0YWdlU2NhbGUpLnNldERlcHRoKDM0KTtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgICAgc3ByaXRlOiBpbWcsXG4gICAgICAgICAgdng6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMTgsIDE4KSxcbiAgICAgICAgICB2eTogNDIgKiB0aGlzLnN0YWdlU2NhbGUsXG4gICAgICAgICAgbGlmZTogMCxcbiAgICAgICAgICBtYXhMaWZlOiAxLjQsXG4gICAgICAgICAgc3BpbjogMi41LFxuICAgICAgICAgIGdyYXZpdHk6IDAsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICghdGhpcy5hY3RvclN0YXRlLm5vdW4gfHwgIXRoaXMuYWN0b3JTcHJpdGUudmlzaWJsZSkgcmV0dXJuO1xuXG4gICAgLy8gRGV0ZXJtaW5lIGFkdmVyYiBzcGVlZCAmIGVuZXJneSBtdWx0aXBsaWVyc1xuICAgIGxldCBzcGVlZE11bHQgPSAxLjA7XG4gICAgbGV0IGFtcE11bHQgPSAxLjA7XG4gICAgc3dpdGNoICh0aGlzLmFjdG9yU3RhdGUuYWR2ZXJiKSB7XG4gICAgICBjYXNlICdxdWlja2x5JzpcbiAgICAgICAgc3BlZWRNdWx0ID0gMi4wNTtcbiAgICAgICAgYW1wTXVsdCA9IDEuMTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdzbG93bHknOlxuICAgICAgICBzcGVlZE11bHQgPSAwLjQ1O1xuICAgICAgICBhbXBNdWx0ID0gMC44NTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICd3aWxkbHknOlxuICAgICAgICBzcGVlZE11bHQgPSAxLjc1O1xuICAgICAgICBhbXBNdWx0ID0gMS40NTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdnZW50bHknOlxuICAgICAgICBzcGVlZE11bHQgPSAwLjY1O1xuICAgICAgICBhbXBNdWx0ID0gMC43MjtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdoYXBwaWx5JzpcbiAgICAgICAgc3BlZWRNdWx0ID0gMS4yNTtcbiAgICAgICAgYW1wTXVsdCA9IDEuMjtcbiAgICAgICAgYnJlYWs7XG4gICAgfVxuXG4gICAgdGhpcy5hbmltVGltZSArPSBzYWZlRHQgKiBzcGVlZE11bHQ7XG4gICAgY29uc3QgdCA9IHRoaXMuYW5pbVRpbWU7XG4gICAgY29uc3QgYmFzZVNjYWxlID0gdGhpcy5jb21wdXRlQWN0b3JCYXNlU2NhbGUodGhpcy5hY3RvclN0YXRlLm5vdW4sIHRoaXMuYWN0b3JTdGF0ZS5hZGplY3RpdmUpO1xuXG4gICAgbGV0IG9mZnNldFggPSAwO1xuICAgIGxldCBvZmZzZXRZID0gMDtcbiAgICBsZXQgcm90ID0gMDtcbiAgICBsZXQgc3ggPSBiYXNlU2NhbGU7XG4gICAgbGV0IHN5ID0gYmFzZVNjYWxlO1xuXG4gICAgLy8gVmVyYiBjaG9yZW9ncmFwaHlcbiAgICBzd2l0Y2ggKHRoaXMuYWN0b3JTdGF0ZS52ZXJiKSB7XG4gICAgICBjYXNlICdkYW5jZXMnOiB7XG4gICAgICAgIG9mZnNldFggPSBNYXRoLnNpbih0ICogNC4yKSAqIDE4ICogYW1wTXVsdCAqIHRoaXMuc3RhZ2VTY2FsZTtcbiAgICAgICAgb2Zmc2V0WSA9IC1NYXRoLmFicyhNYXRoLnNpbih0ICogNC4yKSkgKiAyMiAqIGFtcE11bHQgKiB0aGlzLnN0YWdlU2NhbGU7XG4gICAgICAgIHJvdCA9IE1hdGguc2luKHQgKiA0LjIpICogMC4xNiAqIGFtcE11bHQ7XG4gICAgICAgIHN4ID0gYmFzZVNjYWxlICogKDEgKyBNYXRoLnNpbih0ICogOC40KSAqIDAuMDYpO1xuICAgICAgICBzeSA9IGJhc2VTY2FsZSAqICgxIC0gTWF0aC5zaW4odCAqIDguNCkgKiAwLjA2KTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgICBjYXNlICdzcGlucyc6IHtcbiAgICAgICAgY29uc3Qgc3BpbldhdmUgPSBNYXRoLmNvcyh0ICogNS4yKTtcbiAgICAgICAgc3ggPSBiYXNlU2NhbGUgKiAoTWF0aC5hYnMoc3BpbldhdmUpIDwgMC4xNSA/IDAuMTUgKiBNYXRoLnNpZ24oc3BpbldhdmUgfHwgMSkgOiBzcGluV2F2ZSk7XG4gICAgICAgIG9mZnNldFkgPSAtTWF0aC5hYnMoTWF0aC5zaW4odCAqIDIuNikpICogMTQgKiBhbXBNdWx0ICogdGhpcy5zdGFnZVNjYWxlO1xuICAgICAgICByb3QgPSBNYXRoLnNpbih0ICogNS4yKSAqIDAuMTIgKiBhbXBNdWx0O1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICAgIGNhc2UgJ2JvdW5jZXMnOiB7XG4gICAgICAgIGNvbnN0IGJvdW5jZSA9IE1hdGguYWJzKE1hdGguc2luKHQgKiA0LjgpKTtcbiAgICAgICAgb2Zmc2V0WSA9IC1ib3VuY2UgKiA1MiAqIGFtcE11bHQgKiB0aGlzLnN0YWdlU2NhbGU7XG4gICAgICAgIGNvbnN0IHNxdWFzaCA9IGJvdW5jZSA8IDAuMTggPyAwLjE2IDogLTAuMDc7XG4gICAgICAgIHN4ID0gYmFzZVNjYWxlICogKDEgKyBzcXVhc2gpO1xuICAgICAgICBzeSA9IGJhc2VTY2FsZSAqICgxIC0gc3F1YXNoKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgICBjYXNlICdtYXJjaGVzJzoge1xuICAgICAgICBjb25zdCBjeWNsZSA9IE1hdGguc2luKHQgKiAyLjQpO1xuICAgICAgICBvZmZzZXRYID0gY3ljbGUgKiA3NCAqIGFtcE11bHQgKiB0aGlzLnN0YWdlU2NhbGU7XG4gICAgICAgIG9mZnNldFkgPSAtTWF0aC5hYnMoTWF0aC5zaW4odCAqIDcuMikpICogMTIgKiB0aGlzLnN0YWdlU2NhbGU7XG4gICAgICAgIHJvdCA9IE1hdGguc2luKHQgKiA3LjIpICogMC4wOTtcbiAgICAgICAgc3ggPSBiYXNlU2NhbGUgKiAoTWF0aC5jb3ModCAqIDIuNCkgPj0gMCA/IDEgOiAtMSk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgICAgY2FzZSAnc3BsYXNoZXMnOiB7XG4gICAgICAgIG9mZnNldFkgPSAtTWF0aC5hYnMoTWF0aC5zaW4odCAqIDYuNSkpICogMTQgKiBhbXBNdWx0ICogdGhpcy5zdGFnZVNjYWxlO1xuICAgICAgICByb3QgPSBNYXRoLnNpbih0ICogMTEpICogMC4xICogYW1wTXVsdDtcbiAgICAgICAgc3ggPSBiYXNlU2NhbGUgKiAoMSArIE1hdGguc2luKHQgKiAxMSkgKiAwLjA4KTtcbiAgICAgICAgc3kgPSBiYXNlU2NhbGUgKiAoMSAtIE1hdGguc2luKHQgKiAxMSkgKiAwLjA4KTtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgICBjYXNlICduYXBzJzoge1xuICAgICAgICBjb25zdCBicmVhdGggPSBNYXRoLnNpbih0ICogMi4yKTtcbiAgICAgICAgc3ggPSBiYXNlU2NhbGUgKiAoMSArIGJyZWF0aCAqIDAuMDYpO1xuICAgICAgICBzeSA9IGJhc2VTY2FsZSAqICgxIC0gYnJlYXRoICogMC4wNSk7XG4gICAgICAgIHJvdCA9IC0wLjE0ICsgYnJlYXRoICogMC4wNDtcbiAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgICBkZWZhdWx0OiB7XG4gICAgICAgIC8vIElkbGUgZ2VudGxlIGJyZWF0aGluZyB3aGVuIG9ubHkgTm91biAoYW5kIG9wdGlvbmFsIEFkamVjdGl2ZSkgaXMgcGxhY2VkXG4gICAgICAgIGNvbnN0IGJyZWF0aCA9IE1hdGguc2luKHQgKiAyLjgpO1xuICAgICAgICBzeCA9IGJhc2VTY2FsZSAqICgxICsgYnJlYXRoICogMC4wMjUpO1xuICAgICAgICBzeSA9IGJhc2VTY2FsZSAqICgxIC0gYnJlYXRoICogMC4wMjUpO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmFjdG9yU3ByaXRlLnNldFBvc2l0aW9uKHRoaXMuc3RhZ2VYICsgb2Zmc2V0WCwgdGhpcy5zdGFnZVkgKyA0ICogdGhpcy5zdGFnZVNjYWxlICsgb2Zmc2V0WSk7XG4gICAgdGhpcy5hY3RvclNwcml0ZS5zZXRTY2FsZShzeCwgc3kpO1xuICAgIHRoaXMuYWN0b3JTcHJpdGUuc2V0Um90YXRpb24ocm90KTtcblxuICAgIGNvbnN0IHNoYWRvd1NocmluayA9IFBoYXNlci5NYXRoLkNsYW1wKDEgKyBvZmZzZXRZIC8gKDE0MCAqIHRoaXMuc3RhZ2VTY2FsZSksIDAuNTUsIDEuMDUpO1xuICAgIHRoaXMuYWN0b3JTaGFkb3cuc2V0UG9zaXRpb24odGhpcy5zdGFnZVggKyBvZmZzZXRYLCB0aGlzLnN0YWdlWSArIDggKiB0aGlzLnN0YWdlU2NhbGUpO1xuICAgIHRoaXMuYWN0b3JTaGFkb3cuc2V0U2NhbGUodGhpcy5zdGFnZVNjYWxlICogc2hhZG93U2hyaW5rICogKHRoaXMuYWN0b3JTdGF0ZS5hZGplY3RpdmUgPT09ICdnaWFudCcgPyAxLjMgOiB0aGlzLmFjdG9yU3RhdGUuYWRqZWN0aXZlID09PSAndGlueScgPyAwLjcgOiAxKSk7XG5cbiAgICAvLyBTbGVlcHkgb3IgTmFwcyBmbG9hdGluZyBaenpcbiAgICBjb25zdCBzaG93Wnp6ID0gdGhpcy5hY3RvclN0YXRlLnZlcmIgPT09ICduYXBzJyB8fCB0aGlzLmFjdG9yU3RhdGUuYWRqZWN0aXZlID09PSAnc2xlZXB5JztcbiAgICB0aGlzLnp6elRleHQuc2V0VmlzaWJsZShzaG93Wnp6KTtcbiAgICBpZiAoc2hvd1p6eikge1xuICAgICAgdGhpcy56enpUZXh0LnNldFBvc2l0aW9uKFxuICAgICAgICB0aGlzLnN0YWdlWCArIG9mZnNldFggKyA0NCAqIHRoaXMuc3RhZ2VTY2FsZSxcbiAgICAgICAgdGhpcy5zdGFnZVkgLSA4MiAqIHRoaXMuc3RhZ2VTY2FsZSAtICgodCAqIDE4KSAlIDI2KVxuICAgICAgKTtcbiAgICAgIHRoaXMuenp6VGV4dC5zZXRBbHBoYSgwLjUgKyAwLjUgKiBNYXRoLnNpbih0ICogMykpO1xuICAgIH1cblxuICAgIC8vIEFtYmllbnQgdHJhaXQgLyB2ZXJiIC8gYWR2ZXJiIHBhcnRpY2xlc1xuICAgIHRoaXMucGFydGljbGVUaW1lciArPSBzYWZlRHQ7XG4gICAgY29uc3QgZW1pdFJhdGUgPSB0aGlzLmFjdG9yU3RhdGUuYWR2ZXJiID09PSAncXVpY2tseScgfHwgdGhpcy5hY3RvclN0YXRlLmFkdmVyYiA9PT0gJ3dpbGRseScgPyAwLjE0IDogMC4yNjtcbiAgICBpZiAodGhpcy5wYXJ0aWNsZVRpbWVyID49IGVtaXRSYXRlKSB7XG4gICAgICB0aGlzLnBhcnRpY2xlVGltZXIgPSAwO1xuICAgICAgaWYgKHRoaXMuYWN0b3JTdGF0ZS52ZXJiID09PSAnc3BsYXNoZXMnKSB7XG4gICAgICAgIHRoaXMuc3Bhd25CdXJzdCh0aGlzLnN0YWdlWCArIG9mZnNldFgsIHRoaXMuc3RhZ2VZIC0gMzggKiB0aGlzLnN0YWdlU2NhbGUsIDQsIFsweDM4YmRmOCwgMHhiYWU2ZmQsIDB4MGVhNWU5XSwgJ3BfY2lyY2xlJyk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuYWN0b3JTdGF0ZS5hZGplY3RpdmUgPT09ICdzcGFya2x5JyB8fCB0aGlzLmFjdG9yU3RhdGUuYWRqZWN0aXZlID09PSAnZ29sZGVuJyB8fCB0aGlzLmFjdG9yU3RhdGUuYWR2ZXJiID09PSAnaGFwcGlseScpIHtcbiAgICAgICAgY29uc3QgcHggPSB0aGlzLnN0YWdlWCArIG9mZnNldFggKyBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTQ2LCA0NikgKiB0aGlzLnN0YWdlU2NhbGU7XG4gICAgICAgIGNvbnN0IHB5ID0gdGhpcy5zdGFnZVkgLSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMjQsIDExMCkgKiB0aGlzLnN0YWdlU2NhbGU7XG4gICAgICAgIGNvbnN0IGNvbG9yID0gdGhpcy5hY3RvclN0YXRlLmFkamVjdGl2ZSA9PT0gJ2dvbGRlbicgPyAweGZiYmYyNCA6IHRoaXMuYWN0b3JTdGF0ZS5hZHZlcmIgPT09ICdoYXBwaWx5JyA/IDB4ZjQ3MmI2IDogMHhmZWYwOGE7XG4gICAgICAgIGNvbnN0IGltZyA9IHRoaXMuYWRkLmltYWdlKHB4LCBweSwgJ3Bfc3RhcicpLnNldFRpbnQoY29sb3IpLnNldFNjYWxlKDAuNTIgKiB0aGlzLnN0YWdlU2NhbGUpLnNldERlcHRoKDM0KTtcbiAgICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgICAgc3ByaXRlOiBpbWcsXG4gICAgICAgICAgdng6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMTYsIDE2KSxcbiAgICAgICAgICB2eTogLTM4ICogdGhpcy5zdGFnZVNjYWxlLFxuICAgICAgICAgIGxpZmU6IDAsXG4gICAgICAgICAgbWF4TGlmZTogMC44NSxcbiAgICAgICAgICBzcGluOiAzLjUsXG4gICAgICAgICAgZ3Jhdml0eTogMCxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zdGVwU2ltKGRlbHRhIC8gMTAwMCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IExldmVsQ29uZmlnLCBQYXJ0T2ZTcGVlY2gsIFdvcmRDaGlwIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFJvbGVNZXRhIHtcbiAgbGFiZWw6IHN0cmluZztcbiAgaWNvbjogc3RyaW5nO1xuICBzaG9ydEhlbHA6IHN0cmluZztcbiAgaGludERlc2M6IHN0cmluZztcbiAgY29sb3JIZXg6IHN0cmluZztcbn1cblxuZXhwb3J0IGNvbnN0IFJPTEVfTUVUQTogUmVjb3JkPFBhcnRPZlNwZWVjaCwgUm9sZU1ldGE+ID0ge1xuICBub3VuOiB7XG4gICAgbGFiZWw6ICdOb3VuJyxcbiAgICBpY29uOiAnXHVEODNDXHVERkUwJyxcbiAgICBzaG9ydEhlbHA6ICdwZXJzb24sIHBsYWNlLCBvciB0aGluZycsXG4gICAgaGludERlc2M6ICdhIE5vdW4gdGhhdCBuYW1lcyBhIHBlcnNvbiwgcGxhY2UsIG9yIHRoaW5nJyxcbiAgICBjb2xvckhleDogJyNkOTc3MDYnLFxuICB9LFxuICBhZGplY3RpdmU6IHtcbiAgICBsYWJlbDogJ0FkamVjdGl2ZScsXG4gICAgaWNvbjogJ1x1RDgzQ1x1REZBOCcsXG4gICAgc2hvcnRIZWxwOiAnZGVzY3JpYmVzIGEgbm91bicsXG4gICAgaGludERlc2M6ICdhbiBBZGplY3RpdmUgdGhhdCBkZXNjcmliZXMgaG93IHNvbWV0aGluZyBsb29rcyBvciBmZWVscycsXG4gICAgY29sb3JIZXg6ICcjMDI4NGM3JyxcbiAgfSxcbiAgdmVyYjoge1xuICAgIGxhYmVsOiAnVmVyYicsXG4gICAgaWNvbjogJ1x1MjZBMScsXG4gICAgc2hvcnRIZWxwOiAnYWN0aW9uIHdvcmQnLFxuICAgIGhpbnREZXNjOiAnYSBWZXJiIHRoYXQgc2hvd3MgYW4gYWN0aW9uJyxcbiAgICBjb2xvckhleDogJyMwNTk2NjknLFxuICB9LFxuICBhZHZlcmI6IHtcbiAgICBsYWJlbDogJ0FkdmVyYicsXG4gICAgaWNvbjogJ1x1MjcyOCcsXG4gICAgc2hvcnRIZWxwOiAnaG93IG9yIGhvdyBmYXN0JyxcbiAgICBoaW50RGVzYzogJ2FuIEFkdmVyYiB0aGF0IHRlbGxzIGhvdyBvciBob3cgZmFzdCB0aGUgYWN0aW9uIGhhcHBlbnMnLFxuICAgIGNvbG9ySGV4OiAnIzkzMzNlYScsXG4gIH0sXG59O1xuXG5leHBvcnQgZnVuY3Rpb24gYnVpbGRXcm9uZ1Nsb3RIaW50KGNoaXA6IFdvcmRDaGlwLCBleHBlY3RlZFJvbGU6IFBhcnRPZlNwZWVjaCk6IHN0cmluZyB7XG4gIGNvbnN0IGFjdHVhbCA9IFJPTEVfTUVUQVtjaGlwLnJvbGVdO1xuICBjb25zdCBleHBlY3RlZCA9IFJPTEVfTUVUQVtleHBlY3RlZFJvbGVdO1xuICByZXR1cm4gYFx1Mjc0NFx1RkUwRiBGcm96ZW4hIFwiJHtjaGlwLnRleHR9XCIgaXMgJHthY3R1YWwuaGludERlc2N9IFx1MjAxNCB0cnkgJHtleHBlY3RlZC5oaW50RGVzY30hYDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJ1aWxkQ29tcGFzc1Nsb3RUaXAoZXhwZWN0ZWRSb2xlOiBQYXJ0T2ZTcGVlY2gpOiBzdHJpbmcge1xuICBjb25zdCBtZXRhID0gUk9MRV9NRVRBW2V4cGVjdGVkUm9sZV07XG4gIHJldHVybiBgXHVEODNFXHVEREVEIEhpbnQgQ29tcGFzczogVGhpcyBzbG90IG5lZWRzICR7bWV0YS5oaW50RGVzY30gKCR7bWV0YS5pY29ufSAke21ldGEubGFiZWx9KSFgO1xufVxuXG5leHBvcnQgY29uc3QgTEVWRUxTOiBMZXZlbENvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgdGl0bGU6ICdNb3JuaW5nIFdha2UtVXAnLFxuICAgIHByb21wdDogJ1NwYXduIGEgdmlsbGFnZXIgYW5kIGdpdmUgdGhlbSBhbiBhY3Rpb24hJyxcbiAgICBsZWFkV29yZDogJ1RoZScsXG4gICAgc2xvdHM6IFtcbiAgICAgIHsgaWQ6ICdzMScsIHJvbGU6ICdub3VuJyB9LFxuICAgICAgeyBpZDogJ3MyJywgcm9sZTogJ3ZlcmInIH0sXG4gICAgXSxcbiAgICBjaGlwczogW1xuICAgICAgeyBpZDogJ2MxX2Jha2VyJywgdGV4dDogJ0Jha2VyJywgcm9sZTogJ25vdW4nLCBlZmZlY3RLZXk6ICdiYWtlcicgfSxcbiAgICAgIHsgaWQ6ICdjMV9kYW5jZXMnLCB0ZXh0OiAnZGFuY2VzJywgcm9sZTogJ3ZlcmInLCBlZmZlY3RLZXk6ICdkYW5jZXMnIH0sXG4gICAgICB7IGlkOiAnYzFfZ29sZGVuJywgdGV4dDogJ0dvbGRlbicsIHJvbGU6ICdhZGplY3RpdmUnLCBlZmZlY3RLZXk6ICdnb2xkZW4nIH0sXG4gICAgICB7IGlkOiAnYzFfcXVpY2tseScsIHRleHQ6ICdxdWlja2x5Jywgcm9sZTogJ2FkdmVyYicsIGVmZmVjdEtleTogJ3F1aWNrbHknIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIHRpdGxlOiAnUHVwcHkgUGxhemEnLFxuICAgIHByb21wdDogJ0JyaW5nIGEgcGxheWZ1bCBmcmllbmQgb250byB0aGUgbWVhZG93IScsXG4gICAgbGVhZFdvcmQ6ICdUaGUnLFxuICAgIHNsb3RzOiBbXG4gICAgICB7IGlkOiAnczEnLCByb2xlOiAnbm91bicgfSxcbiAgICAgIHsgaWQ6ICdzMicsIHJvbGU6ICd2ZXJiJyB9LFxuICAgIF0sXG4gICAgY2hpcHM6IFtcbiAgICAgIHsgaWQ6ICdjMl9wdXAnLCB0ZXh0OiAnUHVwJywgcm9sZTogJ25vdW4nLCBlZmZlY3RLZXk6ICdwdXAnIH0sXG4gICAgICB7IGlkOiAnYzJfZnJvZycsIHRleHQ6ICdGcm9nJywgcm9sZTogJ25vdW4nLCBlZmZlY3RLZXk6ICdmcm9nJyB9LFxuICAgICAgeyBpZDogJ2MyX2JvdW5jZXMnLCB0ZXh0OiAnYm91bmNlcycsIHJvbGU6ICd2ZXJiJywgZWZmZWN0S2V5OiAnYm91bmNlcycgfSxcbiAgICAgIHsgaWQ6ICdjMl9tYXJjaGVzJywgdGV4dDogJ21hcmNoZXMnLCByb2xlOiAndmVyYicsIGVmZmVjdEtleTogJ21hcmNoZXMnIH0sXG4gICAgICB7IGlkOiAnYzJfc3BhcmtseScsIHRleHQ6ICdTcGFya2x5Jywgcm9sZTogJ2FkamVjdGl2ZScsIGVmZmVjdEtleTogJ3NwYXJrbHknIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIHRpdGxlOiAnUGFpbnRlZCBXaW5kbWlsbCcsXG4gICAgcHJvbXB0OiAnQWRkIGFuIEFkamVjdGl2ZSB0byBwYWludCB0aGUgdG93biBzY2VuZSEnLFxuICAgIGxlYWRXb3JkOiAnVGhlJyxcbiAgICBzbG90czogW1xuICAgICAgeyBpZDogJ3MxJywgcm9sZTogJ2FkamVjdGl2ZScgfSxcbiAgICAgIHsgaWQ6ICdzMicsIHJvbGU6ICdub3VuJyB9LFxuICAgICAgeyBpZDogJ3MzJywgcm9sZTogJ3ZlcmInIH0sXG4gICAgXSxcbiAgICBjaGlwczogW1xuICAgICAgeyBpZDogJ2MzX2dvbGRlbicsIHRleHQ6ICdHb2xkZW4nLCByb2xlOiAnYWRqZWN0aXZlJywgZWZmZWN0S2V5OiAnZ29sZGVuJyB9LFxuICAgICAgeyBpZDogJ2MzX2dpYW50JywgdGV4dDogJ0dpYW50Jywgcm9sZTogJ2FkamVjdGl2ZScsIGVmZmVjdEtleTogJ2dpYW50JyB9LFxuICAgICAgeyBpZDogJ2MzX3dpbmRtaWxsJywgdGV4dDogJ1dpbmRtaWxsJywgcm9sZTogJ25vdW4nLCBlZmZlY3RLZXk6ICd3aW5kbWlsbCcgfSxcbiAgICAgIHsgaWQ6ICdjM19zcGlucycsIHRleHQ6ICdzcGlucycsIHJvbGU6ICd2ZXJiJywgZWZmZWN0S2V5OiAnc3BpbnMnIH0sXG4gICAgICB7IGlkOiAnYzNfZ2VudGx5JywgdGV4dDogJ2dlbnRseScsIHJvbGU6ICdhZHZlcmInLCBlZmZlY3RLZXk6ICdnZW50bHknIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIHRpdGxlOiAnU3BsYXNoeSBTcXVhcmUnLFxuICAgIHByb21wdDogJ1BhaW50IGEgdHJhaXQsIHNwYXduIGEgbGFuZG1hcmssIGFuZCBhbmltYXRlIGl0IScsXG4gICAgbGVhZFdvcmQ6ICdUaGUnLFxuICAgIHNsb3RzOiBbXG4gICAgICB7IGlkOiAnczEnLCByb2xlOiAnYWRqZWN0aXZlJyB9LFxuICAgICAgeyBpZDogJ3MyJywgcm9sZTogJ25vdW4nIH0sXG4gICAgICB7IGlkOiAnczMnLCByb2xlOiAndmVyYicgfSxcbiAgICBdLFxuICAgIGNoaXBzOiBbXG4gICAgICB7IGlkOiAnYzRfc3BhcmtseScsIHRleHQ6ICdTcGFya2x5Jywgcm9sZTogJ2FkamVjdGl2ZScsIGVmZmVjdEtleTogJ3NwYXJrbHknIH0sXG4gICAgICB7IGlkOiAnYzRfY3JpbXNvbicsIHRleHQ6ICdDcmltc29uJywgcm9sZTogJ2FkamVjdGl2ZScsIGVmZmVjdEtleTogJ2NyaW1zb24nIH0sXG4gICAgICB7IGlkOiAnYzRfZm91bnRhaW4nLCB0ZXh0OiAnRm91bnRhaW4nLCByb2xlOiAnbm91bicsIGVmZmVjdEtleTogJ2ZvdW50YWluJyB9LFxuICAgICAgeyBpZDogJ2M0X2Zyb2cnLCB0ZXh0OiAnRnJvZycsIHJvbGU6ICdub3VuJywgZWZmZWN0S2V5OiAnZnJvZycgfSxcbiAgICAgIHsgaWQ6ICdjNF9zcGxhc2hlcycsIHRleHQ6ICdzcGxhc2hlcycsIHJvbGU6ICd2ZXJiJywgZWZmZWN0S2V5OiAnc3BsYXNoZXMnIH0sXG4gICAgICB7IGlkOiAnYzRfc2xvd2x5JywgdGV4dDogJ3Nsb3dseScsIHJvbGU6ICdhZHZlcmInLCBlZmZlY3RLZXk6ICdzbG93bHknIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIHRpdGxlOiAnTWFya2V0IERlbGl2ZXJ5JyxcbiAgICBwcm9tcHQ6ICdBZGQgYW4gQWR2ZXJiIHRvIHR1bmUgdGhlIG1vdGlvbiBzcGVlZCEnLFxuICAgIGxlYWRXb3JkOiAnVGhlJyxcbiAgICBzbG90czogW1xuICAgICAgeyBpZDogJ3MxJywgcm9sZTogJ25vdW4nIH0sXG4gICAgICB7IGlkOiAnczInLCByb2xlOiAndmVyYicgfSxcbiAgICAgIHsgaWQ6ICdzMycsIHJvbGU6ICdhZHZlcmInIH0sXG4gICAgXSxcbiAgICBjaGlwczogW1xuICAgICAgeyBpZDogJ2M1X2NhcnQnLCB0ZXh0OiAnQ2FydCcsIHJvbGU6ICdub3VuJywgZWZmZWN0S2V5OiAnY2FydCcgfSxcbiAgICAgIHsgaWQ6ICdjNV9wdXAnLCB0ZXh0OiAnUHVwJywgcm9sZTogJ25vdW4nLCBlZmZlY3RLZXk6ICdwdXAnIH0sXG4gICAgICB7IGlkOiAnYzVfbWFyY2hlcycsIHRleHQ6ICdtYXJjaGVzJywgcm9sZTogJ3ZlcmInLCBlZmZlY3RLZXk6ICdtYXJjaGVzJyB9LFxuICAgICAgeyBpZDogJ2M1X2JvdW5jZXMnLCB0ZXh0OiAnYm91bmNlcycsIHJvbGU6ICd2ZXJiJywgZWZmZWN0S2V5OiAnYm91bmNlcycgfSxcbiAgICAgIHsgaWQ6ICdjNV9xdWlja2x5JywgdGV4dDogJ3F1aWNrbHknLCByb2xlOiAnYWR2ZXJiJywgZWZmZWN0S2V5OiAncXVpY2tseScgfSxcbiAgICAgIHsgaWQ6ICdjNV93aWxkbHknLCB0ZXh0OiAnd2lsZGx5Jywgcm9sZTogJ2FkdmVyYicsIGVmZmVjdEtleTogJ3dpbGRseScgfSxcbiAgICAgIHsgaWQ6ICdjNV90aW55JywgdGV4dDogJ1RpbnknLCByb2xlOiAnYWRqZWN0aXZlJywgZWZmZWN0S2V5OiAndGlueScgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDYsXG4gICAgdGl0bGU6ICdTdG9yeWJvb2sgRmVzdGl2YWwnLFxuICAgIHByb21wdDogJ0J1aWxkIGEgZnVsbCA0LXBhcnQgbGl2aW5nIHNlbnRlbmNlIScsXG4gICAgbGVhZFdvcmQ6ICdUaGUnLFxuICAgIHNsb3RzOiBbXG4gICAgICB7IGlkOiAnczEnLCByb2xlOiAnYWRqZWN0aXZlJyB9LFxuICAgICAgeyBpZDogJ3MyJywgcm9sZTogJ25vdW4nIH0sXG4gICAgICB7IGlkOiAnczMnLCByb2xlOiAndmVyYicgfSxcbiAgICAgIHsgaWQ6ICdzNCcsIHJvbGU6ICdhZHZlcmInIH0sXG4gICAgXSxcbiAgICBjaGlwczogW1xuICAgICAgeyBpZDogJ2M2X3RpbnknLCB0ZXh0OiAnVGlueScsIHJvbGU6ICdhZGplY3RpdmUnLCBlZmZlY3RLZXk6ICd0aW55JyB9LFxuICAgICAgeyBpZDogJ2M2X2dvbGRlbicsIHRleHQ6ICdHb2xkZW4nLCByb2xlOiAnYWRqZWN0aXZlJywgZWZmZWN0S2V5OiAnZ29sZGVuJyB9LFxuICAgICAgeyBpZDogJ2M2X2Jha2VyJywgdGV4dDogJ0Jha2VyJywgcm9sZTogJ25vdW4nLCBlZmZlY3RLZXk6ICdiYWtlcicgfSxcbiAgICAgIHsgaWQ6ICdjNl9kYW5jZXMnLCB0ZXh0OiAnZGFuY2VzJywgcm9sZTogJ3ZlcmInLCBlZmZlY3RLZXk6ICdkYW5jZXMnIH0sXG4gICAgICB7IGlkOiAnYzZfc3BpbnMnLCB0ZXh0OiAnc3BpbnMnLCByb2xlOiAndmVyYicsIGVmZmVjdEtleTogJ3NwaW5zJyB9LFxuICAgICAgeyBpZDogJ2M2X2hhcHBpbHknLCB0ZXh0OiAnaGFwcGlseScsIHJvbGU6ICdhZHZlcmInLCBlZmZlY3RLZXk6ICdoYXBwaWx5JyB9LFxuICAgICAgeyBpZDogJ2M2X3F1aWNrbHknLCB0ZXh0OiAncXVpY2tseScsIHJvbGU6ICdhZHZlcmInLCBlZmZlY3RLZXk6ICdxdWlja2x5JyB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogNyxcbiAgICB0aXRsZTogJ1R3aWxpZ2h0IE1lYWRvdycsXG4gICAgcHJvbXB0OiAnRGlyZWN0IGEgY296eSBldmVuaW5nIHNjZW5lIGluIHRoZSB2aWxsYWdlIScsXG4gICAgbGVhZFdvcmQ6ICdUaGUnLFxuICAgIHNsb3RzOiBbXG4gICAgICB7IGlkOiAnczEnLCByb2xlOiAnYWRqZWN0aXZlJyB9LFxuICAgICAgeyBpZDogJ3MyJywgcm9sZTogJ25vdW4nIH0sXG4gICAgICB7IGlkOiAnczMnLCByb2xlOiAndmVyYicgfSxcbiAgICAgIHsgaWQ6ICdzNCcsIHJvbGU6ICdhZHZlcmInIH0sXG4gICAgXSxcbiAgICBjaGlwczogW1xuICAgICAgeyBpZDogJ2M3X3NsZWVweScsIHRleHQ6ICdTbGVlcHknLCByb2xlOiAnYWRqZWN0aXZlJywgZWZmZWN0S2V5OiAnc2xlZXB5JyB9LFxuICAgICAgeyBpZDogJ2M3X2dpYW50JywgdGV4dDogJ0dpYW50Jywgcm9sZTogJ2FkamVjdGl2ZScsIGVmZmVjdEtleTogJ2dpYW50JyB9LFxuICAgICAgeyBpZDogJ2M3X2Zyb2cnLCB0ZXh0OiAnRnJvZycsIHJvbGU6ICdub3VuJywgZWZmZWN0S2V5OiAnZnJvZycgfSxcbiAgICAgIHsgaWQ6ICdjN19wdXAnLCB0ZXh0OiAnUHVwJywgcm9sZTogJ25vdW4nLCBlZmZlY3RLZXk6ICdwdXAnIH0sXG4gICAgICB7IGlkOiAnYzdfbmFwcycsIHRleHQ6ICduYXBzJywgcm9sZTogJ3ZlcmInLCBlZmZlY3RLZXk6ICduYXBzJyB9LFxuICAgICAgeyBpZDogJ2M3X2dlbnRseScsIHRleHQ6ICdnZW50bHknLCByb2xlOiAnYWR2ZXJiJywgZWZmZWN0S2V5OiAnZ2VudGx5JyB9LFxuICAgICAgeyBpZDogJ2M3X3Nsb3dseScsIHRleHQ6ICdzbG93bHknLCByb2xlOiAnYWR2ZXJiJywgZWZmZWN0S2V5OiAnc2xvd2x5JyB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogOCxcbiAgICB0aXRsZTogJ0dyYW5kIEhhcnZlc3QgRmluYWxlJyxcbiAgICBwcm9tcHQ6ICdEaXJlY3QgdGhlIGdyYW5kIGZpbmFsZSBmb3IgdGhlIHdob2xlIHRvd24hJyxcbiAgICBsZWFkV29yZDogJ1RoZScsXG4gICAgc2xvdHM6IFtcbiAgICAgIHsgaWQ6ICdzMScsIHJvbGU6ICdhZGplY3RpdmUnIH0sXG4gICAgICB7IGlkOiAnczInLCByb2xlOiAnbm91bicgfSxcbiAgICAgIHsgaWQ6ICdzMycsIHJvbGU6ICd2ZXJiJyB9LFxuICAgICAgeyBpZDogJ3M0Jywgcm9sZTogJ2FkdmVyYicgfSxcbiAgICBdLFxuICAgIGNoaXBzOiBbXG4gICAgICB7IGlkOiAnYzhfc3BhcmtseScsIHRleHQ6ICdTcGFya2x5Jywgcm9sZTogJ2FkamVjdGl2ZScsIGVmZmVjdEtleTogJ3NwYXJrbHknIH0sXG4gICAgICB7IGlkOiAnYzhfY3JpbXNvbicsIHRleHQ6ICdDcmltc29uJywgcm9sZTogJ2FkamVjdGl2ZScsIGVmZmVjdEtleTogJ2NyaW1zb24nIH0sXG4gICAgICB7IGlkOiAnYzhfd2luZG1pbGwnLCB0ZXh0OiAnV2luZG1pbGwnLCByb2xlOiAnbm91bicsIGVmZmVjdEtleTogJ3dpbmRtaWxsJyB9LFxuICAgICAgeyBpZDogJ2M4X2NhcnQnLCB0ZXh0OiAnQ2FydCcsIHJvbGU6ICdub3VuJywgZWZmZWN0S2V5OiAnY2FydCcgfSxcbiAgICAgIHsgaWQ6ICdjOF9zcGlucycsIHRleHQ6ICdzcGlucycsIHJvbGU6ICd2ZXJiJywgZWZmZWN0S2V5OiAnc3BpbnMnIH0sXG4gICAgICB7IGlkOiAnYzhfZGFuY2VzJywgdGV4dDogJ2RhbmNlcycsIHJvbGU6ICd2ZXJiJywgZWZmZWN0S2V5OiAnZGFuY2VzJyB9LFxuICAgICAgeyBpZDogJ2M4X3dpbGRseScsIHRleHQ6ICd3aWxkbHknLCByb2xlOiAnYWR2ZXJiJywgZWZmZWN0S2V5OiAnd2lsZGx5JyB9LFxuICAgICAgeyBpZDogJ2M4X2hhcHBpbHknLCB0ZXh0OiAnaGFwcGlseScsIHJvbGU6ICdhZHZlcmInLCBlZmZlY3RLZXk6ICdoYXBwaWx5JyB9LFxuICAgIF0sXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IExFVkVMUywgUk9MRV9NRVRBLCBidWlsZENvbXBhc3NTbG90VGlwLCBidWlsZFdyb25nU2xvdEhpbnQgfSBmcm9tICcuLi9kYXRhL2xldmVscyc7XG5pbXBvcnQgdHlwZSB7XG4gIEFkamVjdGl2ZUtleSxcbiAgQWR2ZXJiS2V5LFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgTGV2ZWxDb25maWcsXG4gIE5vdW5LZXksXG4gIFBsYWNlZENoaXAsXG4gIFNjZW5lQWN0b3JTdGF0ZSxcbiAgVmVyYktleSxcbiAgV29yZENoaXAsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB0eXBlIHsgU291bmRFbmdpbmUgfSBmcm9tICcuLi9hdWRpby9zb3VuZEVuZ2luZSc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZVVJQ2FsbGJhY2tzIHtcbiAgb25TdGFydEdhbWU6ICgpID0+IHZvaWQ7XG4gIG9uQWN0b3JTdGF0ZUNoYW5nZTogKHN0YXRlOiBTY2VuZUFjdG9yU3RhdGUsIHBvcEFjdG9yOiBib29sZWFuKSA9PiB2b2lkO1xuICBvblNlbnRlbmNlQ29tcGxldGVkOiAoaXNHb2xkZW5IYXJ2ZXN0OiBib29sZWFuLCB1cGdyYWRlSW5kZXg6IG51bWJlcikgPT4gdm9pZDtcbiAgb25SZXNldFVwZ3JhZGVzOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZVVJIHtcbiAgcHJpdmF0ZSBzb3VuZDogU291bmRFbmdpbmU7XG4gIHByaXZhdGUgY2FsbGJhY2tzOiBHYW1lVUlDYWxsYmFja3M7XG5cbiAgcHJpdmF0ZSBzY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBsZXZlbEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBiZXN0U3RyZWFrID0gMDtcbiAgcHJpdmF0ZSB1cGdyYWRlc1VubG9ja2VkID0gMDtcbiAgcHJpdmF0ZSBoYWRFcnJvclRoaXNMZXZlbCA9IGZhbHNlO1xuICBwcml2YXRlIGxldmVsQ29tcGxldGVkID0gZmFsc2U7XG5cbiAgcHJpdmF0ZSBwbGFjZWQgPSBuZXcgTWFwPHN0cmluZywgUGxhY2VkQ2hpcD4oKTtcbiAgcHJpdmF0ZSBzZWxlY3RlZENoaXBJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZXJhc2VyQWN0aXZlID0gZmFsc2U7XG5cbiAgLy8gRHJhZyBzdGF0ZVxuICBwcml2YXRlIGRyYWdnaW5nQ2hpcDogV29yZENoaXAgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnR2hvc3RFbDogSFRNTEVsZW1lbnQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRZID0gMDtcbiAgcHJpdmF0ZSBkcmFnTW92ZWQgPSBmYWxzZTtcblxuICAvLyBET00gcmVmc1xuICBwcml2YXRlIGh1ZFRvcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdG9wJykhO1xuICBwcml2YXRlIGRvY2tDb250YWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZG9jay1jb250YWluZXInKSE7XG4gIHByaXZhdGUgaHVkTGV2ZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxldmVsJykhO1xuICBwcml2YXRlIGh1ZFNjZW5lVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjZW5lLXRpdGxlJykhO1xuICBwcml2YXRlIGh1ZFN0cmVhayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RyZWFrJykhO1xuICBwcml2YXRlIGhhcnZlc3RCYXJGaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hhcnZlc3QtYmFyLWZpbGwnKSE7XG4gIHByaXZhdGUgaHVkVXBncmFkZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXVwZ3JhZGVzJykhO1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSE7XG4gIHByaXZhdGUgYnRuUmVzZXQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc2V0JykhO1xuICBwcml2YXRlIGJ0bkVyYXNlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZXJhc2VyJykhO1xuICBwcml2YXRlIGJ0bkNvbXBhc3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWNvbXBhc3MnKSE7XG4gIHByaXZhdGUgc2VudGVuY2VSb3cgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2VudGVuY2Utcm93JykhO1xuICBwcml2YXRlIGNoaXBUcmF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NoaXAtdHJheScpITtcbiAgcHJpdmF0ZSBmZWVkYmFja0Jhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmZWVkYmFjay1iYW5uZXInKSE7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgdmljdG9yeU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1vdmVybGF5JykhO1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpITtcbiAgcHJpdmF0ZSBidG5QbGF5QWdhaW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBsYXktYWdhaW4nKSE7XG4gIHByaXZhdGUgdmljU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljLXNjb3JlJykhO1xuICBwcml2YXRlIHZpY1N0cmVhayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWMtc3RyZWFrJykhO1xuICBwcml2YXRlIHZpY1VwZ3JhZGVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpYy11cGdyYWRlcycpITtcblxuICBwcml2YXRlIGZlZWRiYWNrVGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKHNvdW5kOiBTb3VuZEVuZ2luZSwgY2FsbGJhY2tzOiBHYW1lVUlDYWxsYmFja3MpIHtcbiAgICB0aGlzLnNvdW5kID0gc291bmQ7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5iaW5kU3RhdGljRXZlbnRzKCk7XG4gICAgdGhpcy5zeW5jTXV0ZUxhYmVsKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRTdGF0aWNFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuc3RhcnRHYW1lKCkpO1xuICAgIHRoaXMuYnRuUGxheUFnYWluLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zdGFydEdhbWUoKSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc3luY011dGVMYWJlbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SZXNldC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLmNsZWFyQWxsU2xvdHMoKTtcbiAgICAgIHRoaXMuc291bmQucGxheUVyYXNlclBvcCgpO1xuICAgICAgdGhpcy5zaG93RmVlZGJhY2soJ1NjZW5lIGNsZWFyZWQhIFBsYWNlIHdvcmRzIGludG8gdGhlIGJsdWVwcmludCBzbG90cy4nLCAnaGludCcsIDI2MDApO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5FcmFzZXIuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy51c2VFcmFzZXIoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ29tcGFzcy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLnVzZUNvbXBhc3MoKTtcbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIGUua2V5ID09PSAnRXNjYXBlJykge1xuICAgICAgICB0aGlzLnNlbGVjdGVkQ2hpcElkID0gbnVsbDtcbiAgICAgICAgdGhpcy5lcmFzZXJBY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5yZW5kZXJMZXZlbCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHRoaXMub25Qb2ludGVyTW92ZShlKSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIChlKSA9PiB0aGlzLm9uUG9pbnRlclVwKGUpKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsIChlKSA9PiB0aGlzLm9uUG9pbnRlclVwKGUpKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY011dGVMYWJlbCgpOiB2b2lkIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuc291bmQuaXNNdXRlZCgpO1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1x1RDgzRFx1REQwNyBNdXRlZCcgOiAnXHVEODNEXHVERDBBIFNvdW5kJztcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IDA7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuYmVzdFN0cmVhayA9IDA7XG4gICAgdGhpcy51cGdyYWRlc1VubG9ja2VkID0gMDtcbiAgICB0aGlzLmNhbGxiYWNrcy5vblJlc2V0VXBncmFkZXMoKTtcblxuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudmljdG9yeU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5odWRUb3Auc3R5bGUuZGlzcGxheSA9ICdmbGV4JztcbiAgICB0aGlzLmRvY2tDb250YWluZXIuc3R5bGUuZGlzcGxheSA9ICdibG9jayc7XG5cbiAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0R2FtZSgpO1xuICAgIHRoaXMubG9hZExldmVsKDApO1xuICB9XG5cbiAgcHVibGljIGdldEN1cnJlbnRMZXZlbCgpOiBMZXZlbENvbmZpZyB7XG4gICAgcmV0dXJuIExFVkVMU1t0aGlzLmxldmVsSW5kZXhdIHx8IExFVkVMU1swXTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZExldmVsKGlkeDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5sZXZlbEluZGV4ID0gaWR4O1xuICAgIHRoaXMucGxhY2VkLmNsZWFyKCk7XG4gICAgdGhpcy5zZWxlY3RlZENoaXBJZCA9IG51bGw7XG4gICAgdGhpcy5lcmFzZXJBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmhhZEVycm9yVGhpc0xldmVsID0gZmFsc2U7XG4gICAgdGhpcy5sZXZlbENvbXBsZXRlZCA9IGZhbHNlO1xuXG4gICAgY29uc3QgbHZsID0gdGhpcy5nZXRDdXJyZW50TGV2ZWwoKTtcbiAgICB0aGlzLmh1ZExldmVsLnRleHRDb250ZW50ID0gYFNjZW5lICR7bHZsLmlkfS8ke0xFVkVMUy5sZW5ndGh9YDtcbiAgICB0aGlzLmh1ZFNjZW5lVGl0bGUudGV4dENvbnRlbnQgPSBsdmwudGl0bGU7XG4gICAgdGhpcy51cGRhdGVTdHJlYWtIdWQoKTtcbiAgICB0aGlzLnJlbmRlckxldmVsKCk7XG4gICAgdGhpcy5lbWl0QWN0b3JTdGF0ZShmYWxzZSk7XG4gICAgdGhpcy5zaG93RmVlZGJhY2sobHZsLnByb21wdCwgJ2hpbnQnLCA0MjAwKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlU3RyZWFrSHVkKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkU3RyZWFrLnRleHRDb250ZW50ID0gYFx1MjYwNSBTdHJlYWs6ICR7dGhpcy5zdHJlYWt9YDtcbiAgICBjb25zdCBwcm9ncmVzc0luUGFpciA9IHRoaXMuc3RyZWFrID09PSAwID8gMCA6ICgodGhpcy5zdHJlYWsgLSAxKSAlIDIpICsgMTtcbiAgICBjb25zdCBwY3QgPSB0aGlzLnN0cmVhayA+IDAgJiYgdGhpcy5zdHJlYWsgJSAyID09PSAwID8gMTAwIDogKHByb2dyZXNzSW5QYWlyIC8gMikgKiAxMDA7XG4gICAgdGhpcy5oYXJ2ZXN0QmFyRmlsbC5zdHlsZS53aWR0aCA9IGAke3BjdH0lYDtcbiAgICB0aGlzLmh1ZFVwZ3JhZGVzLnRleHRDb250ZW50ID0gYCR7dGhpcy51cGdyYWRlc1VubG9ja2VkfS80YDtcbiAgfVxuXG4gIHByaXZhdGUgaXNTY2VuZUZyb3plbigpOiBib29sZWFuIHtcbiAgICBmb3IgKGNvbnN0IGVudHJ5IG9mIHRoaXMucGxhY2VkLnZhbHVlcygpKSB7XG4gICAgICBpZiAoIWVudHJ5LmlzVmFsaWQpIHJldHVybiB0cnVlO1xuICAgIH1cbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cblxuICBwdWJsaWMgcGxhY2VDaGlwQnlJZChjaGlwSWQ6IHN0cmluZywgc2xvdElkOiBzdHJpbmcpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgY29uc3QgY2hpcCA9IGx2bC5jaGlwcy5maW5kKChjKSA9PiBjLmlkID09PSBjaGlwSWQpO1xuICAgIGNvbnN0IHNsb3QgPSBsdmwuc2xvdHMuZmluZCgocykgPT4gcy5pZCA9PT0gc2xvdElkKTtcbiAgICBpZiAoIWNoaXAgfHwgIXNsb3QpIHJldHVybiBmYWxzZTtcblxuICAgIC8vIFJlbW92ZSBjaGlwIGlmIGFscmVhZHkgcGxhY2VkIGluIGFub3RoZXIgc2xvdFxuICAgIGZvciAoY29uc3QgW2V4aXN0aW5nU2xvdElkLCBwbGFjZWRFbnRyeV0gb2YgdGhpcy5wbGFjZWQuZW50cmllcygpKSB7XG4gICAgICBpZiAocGxhY2VkRW50cnkuY2hpcC5pZCA9PT0gY2hpcC5pZCkge1xuICAgICAgICB0aGlzLnBsYWNlZC5kZWxldGUoZXhpc3RpbmdTbG90SWQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGlzVmFsaWQgPSBjaGlwLnJvbGUgPT09IHNsb3Qucm9sZTtcbiAgICB0aGlzLnBsYWNlZC5zZXQoc2xvdElkLCB7IHNsb3RJZCwgY2hpcCwgaXNWYWxpZCB9KTtcbiAgICB0aGlzLnNlbGVjdGVkQ2hpcElkID0gbnVsbDtcbiAgICB0aGlzLmVyYXNlckFjdGl2ZSA9IGZhbHNlO1xuXG4gICAgaWYgKGlzVmFsaWQpIHtcbiAgICAgIHRoaXMuc291bmQucGxheVNuYXBWYWxpZCgpO1xuICAgICAgaWYgKCF0aGlzLmlzU2NlbmVGcm96ZW4oKSkge1xuICAgICAgICB0aGlzLmhpZGVGZWVkYmFjaygpO1xuICAgICAgfVxuICAgICAgdGhpcy5jaGVja0xldmVsQ29tcGxldGlvbigpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmhhZEVycm9yVGhpc0xldmVsID0gdHJ1ZTtcbiAgICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMubGV2ZWxDb21wbGV0ZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMudXBkYXRlU3RyZWFrSHVkKCk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlGcmVlemVXcm9uZygpO1xuICAgICAgdGhpcy5zaG93RmVlZGJhY2soYnVpbGRXcm9uZ1Nsb3RIaW50KGNoaXAsIHNsb3Qucm9sZSksICdmcm9zdCcsIDApO1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVyTGV2ZWwoKTtcbiAgICB0aGlzLmVtaXRBY3RvclN0YXRlKGlzVmFsaWQpO1xuICAgIHJldHVybiBpc1ZhbGlkO1xuICB9XG5cbiAgcHVibGljIGNsZWFyU2xvdChzbG90SWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICghdGhpcy5wbGFjZWQuaGFzKHNsb3RJZCkpIHJldHVybjtcbiAgICB0aGlzLnBsYWNlZC5kZWxldGUoc2xvdElkKTtcbiAgICB0aGlzLmxldmVsQ29tcGxldGVkID0gZmFsc2U7XG4gICAgdGhpcy5zb3VuZC5wbGF5RXJhc2VyUG9wKCk7XG4gICAgaWYgKCF0aGlzLmlzU2NlbmVGcm96ZW4oKSkge1xuICAgICAgdGhpcy5oaWRlRmVlZGJhY2soKTtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXJMZXZlbCgpO1xuICAgIHRoaXMuZW1pdEFjdG9yU3RhdGUoZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckFsbFNsb3RzKCk6IHZvaWQge1xuICAgIHRoaXMucGxhY2VkLmNsZWFyKCk7XG4gICAgdGhpcy5zZWxlY3RlZENoaXBJZCA9IG51bGw7XG4gICAgdGhpcy5lcmFzZXJBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmxldmVsQ29tcGxldGVkID0gZmFsc2U7XG4gICAgdGhpcy5yZW5kZXJMZXZlbCgpO1xuICAgIHRoaXMuZW1pdEFjdG9yU3RhdGUoZmFsc2UpO1xuICB9XG5cbiAgcHVibGljIHVzZUVyYXNlcigpOiBudW1iZXIge1xuICAgIC8vIElmIHRoZXJlIGFyZSBtaXNwbGFjZWQgY2hpcHMsIGltbWVkaWF0ZWx5IHBvcCBhbGwgbWlzcGxhY2VkIGNoaXBzIGJhY2sgdG8gdGhlIHRyYXkhXG4gICAgY29uc3Qgd3JvbmdTbG90czogc3RyaW5nW10gPSBbXTtcbiAgICBmb3IgKGNvbnN0IFtzbG90SWQsIGVudHJ5XSBvZiB0aGlzLnBsYWNlZC5lbnRyaWVzKCkpIHtcbiAgICAgIGlmICghZW50cnkuaXNWYWxpZCkgd3JvbmdTbG90cy5wdXNoKHNsb3RJZCk7XG4gICAgfVxuXG4gICAgaWYgKHdyb25nU2xvdHMubGVuZ3RoID4gMCkge1xuICAgICAgd3JvbmdTbG90cy5mb3JFYWNoKChpZCkgPT4gdGhpcy5wbGFjZWQuZGVsZXRlKGlkKSk7XG4gICAgICB0aGlzLmVyYXNlckFjdGl2ZSA9IGZhbHNlO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5RXJhc2VyUG9wKCk7XG4gICAgICB0aGlzLnNob3dGZWVkYmFjaygnXHVEODNFXHVEREY5IE1pc3BsYWNlZCB3b3JkIHBvcHBlZCBiYWNrISBTY2VuZSB1bmZyb3plbiEnLCAnc3VjY2VzcycsIDI2MDApO1xuICAgICAgdGhpcy5yZW5kZXJMZXZlbCgpO1xuICAgICAgdGhpcy5lbWl0QWN0b3JTdGF0ZShmYWxzZSk7XG4gICAgICByZXR1cm4gd3JvbmdTbG90cy5sZW5ndGg7XG4gICAgfVxuXG4gICAgLy8gT3RoZXJ3aXNlIHRvZ2dsZSBlcmFzZXIgbW9kZSBzbyB0aGUgcGxheWVyIGNhbiB0YXAgYW55IHBsYWNlZCBjaGlwIHRvIHJlbW92ZSBpdFxuICAgIHRoaXMuZXJhc2VyQWN0aXZlID0gIXRoaXMuZXJhc2VyQWN0aXZlO1xuICAgIHRoaXMuc2VsZWN0ZWRDaGlwSWQgPSBudWxsO1xuICAgIHRoaXMuc291bmQucGxheVBpY2t1cCgpO1xuICAgIGlmICh0aGlzLmVyYXNlckFjdGl2ZSkge1xuICAgICAgdGhpcy5zaG93RmVlZGJhY2soJ1x1RDgzRVx1RERGOSBFcmFzZXIgYWN0aXZlIFx1MjAxNCB0YXAgYW55IHBsYWNlZCB3b3JkIHRvIHBvcCBpdCBiYWNrIScsICdoaW50JywgMjgwMCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaGlkZUZlZWRiYWNrKCk7XG4gICAgfVxuICAgIHRoaXMucmVuZGVyTGV2ZWwoKTtcbiAgICByZXR1cm4gMDtcbiAgfVxuXG4gIHB1YmxpYyB1c2VDb21wYXNzKCk6IHN0cmluZyB7XG4gICAgdGhpcy5zb3VuZC5wbGF5Q29tcGFzc0NoaW1lKCk7XG4gICAgdGhpcy5jbGVhckhpbnRQdWxzZXMoKTtcbiAgICBjb25zdCBsdmwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuXG4gICAgLy8gMS4gQ2hlY2sgaWYgYW55IHNsb3QgaGFzIGEgbWlzcGxhY2VkIGNoaXBcbiAgICBmb3IgKGNvbnN0IHNsb3Qgb2YgbHZsLnNsb3RzKSB7XG4gICAgICBjb25zdCBwbGFjZWQgPSB0aGlzLnBsYWNlZC5nZXQoc2xvdC5pZCk7XG4gICAgICBpZiAocGxhY2VkICYmICFwbGFjZWQuaXNWYWxpZCkge1xuICAgICAgICBjb25zdCBzbG90RWwgPSB0aGlzLnNlbnRlbmNlUm93LnF1ZXJ5U2VsZWN0b3IoYFtkYXRhLXNsb3QtaWQ9XCIke3Nsb3QuaWR9XCJdYCk7XG4gICAgICAgIHNsb3RFbD8uY2xhc3NMaXN0LmFkZCgnaGludC1wdWxzZScpO1xuICAgICAgICBjb25zdCBtc2cgPSBgJHtidWlsZFdyb25nU2xvdEhpbnQocGxhY2VkLmNoaXAsIHNsb3Qucm9sZSl9IFRhcCB0aGUgR2xvd2luZyBFcmFzZXIhYDtcbiAgICAgICAgdGhpcy5zaG93RmVlZGJhY2sobXNnLCAnZnJvc3QnLCA0NTAwKTtcbiAgICAgICAgcmV0dXJuIG1zZztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAyLiBGaW5kIGZpcnN0IGVtcHR5IHNsb3QgYW5kIHB1bHNlIGl0ICsgb25lIG1hdGNoaW5nIHVudXNlZCBjaGlwXG4gICAgY29uc3QgdXNlZENoaXBJZHMgPSBuZXcgU2V0KEFycmF5LmZyb20odGhpcy5wbGFjZWQudmFsdWVzKCkpLm1hcCgocCkgPT4gcC5jaGlwLmlkKSk7XG4gICAgZm9yIChjb25zdCBzbG90IG9mIGx2bC5zbG90cykge1xuICAgICAgaWYgKCF0aGlzLnBsYWNlZC5oYXMoc2xvdC5pZCkpIHtcbiAgICAgICAgY29uc3Qgc2xvdEVsID0gdGhpcy5zZW50ZW5jZVJvdy5xdWVyeVNlbGVjdG9yKGBbZGF0YS1zbG90LWlkPVwiJHtzbG90LmlkfVwiXWApO1xuICAgICAgICBzbG90RWw/LmNsYXNzTGlzdC5hZGQoJ2hpbnQtcHVsc2UnKTtcbiAgICAgICAgY29uc3QgbWF0Y2hpbmdDaGlwID0gbHZsLmNoaXBzLmZpbmQoKGMpID0+IGMucm9sZSA9PT0gc2xvdC5yb2xlICYmICF1c2VkQ2hpcElkcy5oYXMoYy5pZCkpO1xuICAgICAgICBpZiAobWF0Y2hpbmdDaGlwKSB7XG4gICAgICAgICAgY29uc3QgY2hpcEVsID0gdGhpcy5jaGlwVHJheS5xdWVyeVNlbGVjdG9yKGBbZGF0YS1jaGlwLWlkPVwiJHttYXRjaGluZ0NoaXAuaWR9XCJdYCk7XG4gICAgICAgICAgY2hpcEVsPy5jbGFzc0xpc3QuYWRkKCdoaW50LXB1bHNlJyk7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgdGlwID0gYnVpbGRDb21wYXNzU2xvdFRpcChzbG90LnJvbGUpO1xuICAgICAgICB0aGlzLnNob3dGZWVkYmFjayh0aXAsICdoaW50JywgNDAwMCk7XG4gICAgICAgIHJldHVybiB0aXA7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgZG9uZVRpcCA9ICdcdUQ4M0VcdURERUQgWW91ciBzZW50ZW5jZSBpcyBjb21wbGV0ZSEgVGFwIE5leHQgU2NlbmUgdG8gY29udGludWUhJztcbiAgICB0aGlzLnNob3dGZWVkYmFjayhkb25lVGlwLCAnc3VjY2VzcycsIDMwMDApO1xuICAgIHJldHVybiBkb25lVGlwO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckhpbnRQdWxzZXMoKTogdm9pZCB7XG4gICAgdGhpcy5zZW50ZW5jZVJvdy5xdWVyeVNlbGVjdG9yQWxsKCcuaGludC1wdWxzZScpLmZvckVhY2goKGVsKSA9PiBlbC5jbGFzc0xpc3QucmVtb3ZlKCdoaW50LXB1bHNlJykpO1xuICAgIHRoaXMuY2hpcFRyYXkucXVlcnlTZWxlY3RvckFsbCgnLmhpbnQtcHVsc2UnKS5mb3JFYWNoKChlbCkgPT4gZWwuY2xhc3NMaXN0LnJlbW92ZSgnaGludC1wdWxzZScpKTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tMZXZlbENvbXBsZXRpb24oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubGV2ZWxDb21wbGV0ZWQpIHJldHVybjtcbiAgICBjb25zdCBsdmwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIGNvbnN0IGFsbEZpbGxlZFZhbGlkID0gbHZsLnNsb3RzLmV2ZXJ5KChzKSA9PiB7XG4gICAgICBjb25zdCBwID0gdGhpcy5wbGFjZWQuZ2V0KHMuaWQpO1xuICAgICAgcmV0dXJuIHAgJiYgcC5pc1ZhbGlkO1xuICAgIH0pO1xuICAgIGlmICghYWxsRmlsbGVkVmFsaWQpIHJldHVybjtcblxuICAgIHRoaXMubGV2ZWxDb21wbGV0ZWQgPSB0cnVlO1xuICAgIGNvbnN0IGJhc2VQb2ludHMgPSAxMDAgKiBsdmwuc2xvdHMubGVuZ3RoO1xuICAgIGxldCBpc0dvbGRlbkhhcnZlc3QgPSBmYWxzZTtcbiAgICBsZXQgdXBncmFkZUlkeCA9IHRoaXMudXBncmFkZXNVbmxvY2tlZDtcblxuICAgIGlmICghdGhpcy5oYWRFcnJvclRoaXNMZXZlbCkge1xuICAgICAgdGhpcy5zdHJlYWsgKz0gMTtcbiAgICAgIHRoaXMuYmVzdFN0cmVhayA9IE1hdGgubWF4KHRoaXMuYmVzdFN0cmVhaywgdGhpcy5zdHJlYWspO1xuICAgICAgdGhpcy5zY29yZSArPSBiYXNlUG9pbnRzICsgNTA7XG5cbiAgICAgIGlmICh0aGlzLnN0cmVhayAlIDIgPT09IDAgJiYgdGhpcy51cGdyYWRlc1VubG9ja2VkIDwgNCkge1xuICAgICAgICBpc0dvbGRlbkhhcnZlc3QgPSB0cnVlO1xuICAgICAgICB1cGdyYWRlSWR4ID0gdGhpcy51cGdyYWRlc1VubG9ja2VkO1xuICAgICAgICB0aGlzLnVwZ3JhZGVzVW5sb2NrZWQgKz0gMTtcbiAgICAgICAgdGhpcy5zY29yZSArPSAyMDA7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2NvcmUgKz0gYmFzZVBvaW50cztcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZVN0cmVha0h1ZCgpO1xuXG4gICAgaWYgKGlzR29sZGVuSGFydmVzdCkge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5R29sZGVuSGFydmVzdCgpO1xuICAgICAgdGhpcy5zaG93RmVlZGJhY2soJ1x1RDgzQ1x1REYxRiBHT0xERU4gSEFSVkVTVCEgRXJyb3ItZnJlZSBzdHJlYWsgdXBncmFkZWQgYSB2aWxsYWdlIGNvdHRhZ2UhJywgJ2hhcnZlc3QnLCAwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5U2VudGVuY2VDb21wbGV0ZSgpO1xuICAgICAgY29uc3QgYm9udXNOb3RlID0gIXRoaXMuaGFkRXJyb3JUaGlzTGV2ZWwgPyAnIChFcnJvci1GcmVlIFN0cmVhayArMSEpJyA6ICcnO1xuICAgICAgdGhpcy5zaG93RmVlZGJhY2soYFx1RDgzQ1x1REY4OSBMaXZpbmcgU2VudGVuY2UgQ29tcGxldGUhJHtib251c05vdGV9YCwgJ3N1Y2Nlc3MnLCAwKTtcbiAgICB9XG5cbiAgICB0aGlzLmNhbGxiYWNrcy5vblNlbnRlbmNlQ29tcGxldGVkKGlzR29sZGVuSGFydmVzdCwgdXBncmFkZUlkeCk7XG4gIH1cblxuICBwdWJsaWMgbmV4dExldmVsKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKHRoaXMubGV2ZWxJbmRleCArIDEgPj0gTEVWRUxTLmxlbmd0aCkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5odWRUb3Auc3R5bGUuZGlzcGxheSA9ICdub25lJztcbiAgICAgIHRoaXMuZG9ja0NvbnRhaW5lci5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICAgICAgdGhpcy52aWNTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNjb3JlKTtcbiAgICAgIHRoaXMudmljU3RyZWFrLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuYmVzdFN0cmVhayk7XG4gICAgICB0aGlzLnZpY1VwZ3JhZGVzLnRleHRDb250ZW50ID0gYCR7dGhpcy51cGdyYWRlc1VubG9ja2VkfS80YDtcbiAgICAgIHRoaXMudmljdG9yeU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlHb2xkZW5IYXJ2ZXN0KCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMubG9hZExldmVsKHRoaXMubGV2ZWxJbmRleCArIDEpO1xuICB9XG5cbiAgcHJpdmF0ZSBlbWl0QWN0b3JTdGF0ZShwb3BBY3RvcjogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgbGV0IG5vdW46IE5vdW5LZXkgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYWRqZWN0aXZlOiBBZGplY3RpdmVLZXkgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgdmVyYjogVmVyYktleSB8IG51bGwgPSBudWxsO1xuICAgIGxldCBhZHZlcmI6IEFkdmVyYktleSB8IG51bGwgPSBudWxsO1xuXG4gICAgY29uc3Qgd29yZHM6IHN0cmluZ1tdID0gW2x2bC5sZWFkV29yZF07XG4gICAgbGV0IGhhc0FueVdvcmQgPSBmYWxzZTtcblxuICAgIGZvciAoY29uc3Qgc2xvdCBvZiBsdmwuc2xvdHMpIHtcbiAgICAgIGNvbnN0IGVudHJ5ID0gdGhpcy5wbGFjZWQuZ2V0KHNsb3QuaWQpO1xuICAgICAgaWYgKGVudHJ5ICYmIGVudHJ5LmlzVmFsaWQpIHtcbiAgICAgICAgaGFzQW55V29yZCA9IHRydWU7XG4gICAgICAgIHdvcmRzLnB1c2goZW50cnkuY2hpcC50ZXh0KTtcbiAgICAgICAgaWYgKHNsb3Qucm9sZSA9PT0gJ25vdW4nKSBub3VuID0gZW50cnkuY2hpcC5lZmZlY3RLZXkgYXMgTm91bktleTtcbiAgICAgICAgaWYgKHNsb3Qucm9sZSA9PT0gJ2FkamVjdGl2ZScpIGFkamVjdGl2ZSA9IGVudHJ5LmNoaXAuZWZmZWN0S2V5IGFzIEFkamVjdGl2ZUtleTtcbiAgICAgICAgaWYgKHNsb3Qucm9sZSA9PT0gJ3ZlcmInKSB2ZXJiID0gZW50cnkuY2hpcC5lZmZlY3RLZXkgYXMgVmVyYktleTtcbiAgICAgICAgaWYgKHNsb3Qucm9sZSA9PT0gJ2FkdmVyYicpIGFkdmVyYiA9IGVudHJ5LmNoaXAuZWZmZWN0S2V5IGFzIEFkdmVyYktleTtcbiAgICAgIH0gZWxzZSBpZiAoZW50cnkgJiYgIWVudHJ5LmlzVmFsaWQpIHtcbiAgICAgICAgd29yZHMucHVzaChgXHUyNzQ0XHVGRTBGJHtlbnRyeS5jaGlwLnRleHR9YCk7XG4gICAgICAgIGhhc0FueVdvcmQgPSB0cnVlO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgd29yZHMucHVzaCgnX19fXycpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHNlbnRlbmNlVGV4dCA9IGhhc0FueVdvcmQgPyBgJHt3b3Jkcy5qb2luKCcgJyl9LmAgOiAnJztcbiAgICB0aGlzLmNhbGxiYWNrcy5vbkFjdG9yU3RhdGVDaGFuZ2UoXG4gICAgICB7XG4gICAgICAgIG5vdW4sXG4gICAgICAgIGFkamVjdGl2ZSxcbiAgICAgICAgdmVyYixcbiAgICAgICAgYWR2ZXJiLFxuICAgICAgICBmcm96ZW46IHRoaXMuaXNTY2VuZUZyb3plbigpLFxuICAgICAgICBjb21wbGV0ZWQ6IHRoaXMubGV2ZWxDb21wbGV0ZWQsXG4gICAgICAgIHNlbnRlbmNlVGV4dCxcbiAgICAgIH0sXG4gICAgICBwb3BBY3RvclxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckxldmVsKCk6IHZvaWQge1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgY29uc3QgZnJvemVuID0gdGhpcy5pc1NjZW5lRnJvemVuKCk7XG5cbiAgICAvLyBVcGRhdGUgRXJhc2VyIGJ1dHRvbiBnbG93L2FjdGl2ZVxuICAgIHRoaXMuYnRuRXJhc2VyLmNsYXNzTGlzdC50b2dnbGUoJ2VyYXNlci1nbG93JywgZnJvemVuKTtcbiAgICB0aGlzLmJ0bkVyYXNlci5jbGFzc0xpc3QudG9nZ2xlKCdlcmFzZXItYWN0aXZlJywgdGhpcy5lcmFzZXJBY3RpdmUgJiYgIWZyb3plbik7XG5cbiAgICAvLyBSZW5kZXIgc2VudGVuY2UgYmx1ZXByaW50IHNsb3RzXG4gICAgdGhpcy5zZW50ZW5jZVJvdy5pbm5lckhUTUwgPSAnJztcbiAgICBjb25zdCBsZWFkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgIGxlYWQuY2xhc3NOYW1lID0gJ3NlbnRlbmNlLWxlYWQnO1xuICAgIGxlYWQudGV4dENvbnRlbnQgPSBsdmwubGVhZFdvcmQ7XG4gICAgdGhpcy5zZW50ZW5jZVJvdy5hcHBlbmRDaGlsZChsZWFkKTtcblxuICAgIGZvciAoY29uc3Qgc2xvdCBvZiBsdmwuc2xvdHMpIHtcbiAgICAgIGNvbnN0IG1ldGEgPSBST0xFX01FVEFbc2xvdC5yb2xlXTtcbiAgICAgIGNvbnN0IHBsYWNlZEVudHJ5ID0gdGhpcy5wbGFjZWQuZ2V0KHNsb3QuaWQpO1xuXG4gICAgICBjb25zdCBzbG90RWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHNsb3RFbC5jbGFzc05hbWUgPSAnd29yZC1zbG90JztcbiAgICAgIHNsb3RFbC5kYXRhc2V0LnJvbGUgPSBzbG90LnJvbGU7XG4gICAgICBzbG90RWwuZGF0YXNldC5zbG90SWQgPSBzbG90LmlkO1xuXG4gICAgICBpZiAocGxhY2VkRW50cnkpIHtcbiAgICAgICAgc2xvdEVsLmNsYXNzTGlzdC5hZGQocGxhY2VkRW50cnkuaXNWYWxpZCA/ICdmaWxsZWQtdmFsaWQnIDogJ2ZpbGxlZC13cm9uZycpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2VsZWN0ZWRDaGlwSWQpIHtcbiAgICAgICAgc2xvdEVsLmNsYXNzTGlzdC5hZGQoJ3NlbGVjdGFibGUtdGFyZ2V0Jyk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHJvbGVMYWJlbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIHJvbGVMYWJlbC5jbGFzc05hbWUgPSAnc2xvdC1yb2xlLWxhYmVsJztcbiAgICAgIHJvbGVMYWJlbC50ZXh0Q29udGVudCA9IGAke21ldGEuaWNvbn0gJHttZXRhLmxhYmVsfWA7XG4gICAgICBzbG90RWwuYXBwZW5kQ2hpbGQocm9sZUxhYmVsKTtcblxuICAgICAgaWYgKHBsYWNlZEVudHJ5KSB7XG4gICAgICAgIGNvbnN0IHdvcmRTcGFuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgICB3b3JkU3Bhbi5jbGFzc05hbWUgPSAnc2xvdC1wbGFjZWQtd29yZCc7XG4gICAgICAgIHdvcmRTcGFuLnRleHRDb250ZW50ID0gcGxhY2VkRW50cnkuaXNWYWxpZCA/IHBsYWNlZEVudHJ5LmNoaXAudGV4dCA6IGBcdTI3NDRcdUZFMEYgJHtwbGFjZWRFbnRyeS5jaGlwLnRleHR9YDtcbiAgICAgICAgc2xvdEVsLmFwcGVuZENoaWxkKHdvcmRTcGFuKTtcblxuICAgICAgICBjb25zdCByZW1vdmVCdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgcmVtb3ZlQnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgICAgcmVtb3ZlQnRuLmNsYXNzTmFtZSA9ICdzbG90LXJlbW92ZS14JztcbiAgICAgICAgcmVtb3ZlQnRuLnRleHRDb250ZW50ID0gJ1x1MDBENyc7XG4gICAgICAgIHJlbW92ZUJ0bi5zZXRBdHRyaWJ1dGUoJ2FyaWEtbGFiZWwnLCBgUmVtb3ZlICR7cGxhY2VkRW50cnkuY2hpcC50ZXh0fWApO1xuICAgICAgICByZW1vdmVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICAgICAgdGhpcy5jbGVhclNsb3Qoc2xvdC5pZCk7XG4gICAgICAgIH0pO1xuICAgICAgICBzbG90RWwuYXBwZW5kQ2hpbGQocmVtb3ZlQnRuKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHBoID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgICBwaC5jbGFzc05hbWUgPSAnc2xvdC1wbGFjZWhvbGRlcic7XG4gICAgICAgIHBoLnRleHRDb250ZW50ID0gbWV0YS5zaG9ydEhlbHA7XG4gICAgICAgIHNsb3RFbC5hcHBlbmRDaGlsZChwaCk7XG4gICAgICB9XG5cbiAgICAgIHNsb3RFbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuZXJhc2VyQWN0aXZlICYmIHBsYWNlZEVudHJ5KSB7XG4gICAgICAgICAgdGhpcy5jbGVhclNsb3Qoc2xvdC5pZCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIGlmICh0aGlzLnNlbGVjdGVkQ2hpcElkKSB7XG4gICAgICAgICAgdGhpcy5wbGFjZUNoaXBCeUlkKHRoaXMuc2VsZWN0ZWRDaGlwSWQsIHNsb3QuaWQpO1xuICAgICAgICB9IGVsc2UgaWYgKHBsYWNlZEVudHJ5ICYmICFwbGFjZWRFbnRyeS5pc1ZhbGlkKSB7XG4gICAgICAgICAgdGhpcy5jbGVhclNsb3Qoc2xvdC5pZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLnNlbnRlbmNlUm93LmFwcGVuZENoaWxkKHNsb3RFbCk7XG4gICAgfVxuXG4gICAgY29uc3QgcGVyaW9kID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgIHBlcmlvZC5jbGFzc05hbWUgPSAnc2VudGVuY2UtbGVhZCc7XG4gICAgcGVyaW9kLnRleHRDb250ZW50ID0gJy4nO1xuICAgIHRoaXMuc2VudGVuY2VSb3cuYXBwZW5kQ2hpbGQocGVyaW9kKTtcblxuICAgIC8vIE5leHQgU2NlbmUgQ1RBIHdoZW4gY29tcGxldGVkXG4gICAgY29uc3QgbmV4dEJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgIG5leHRCdG4udHlwZSA9ICdidXR0b24nO1xuICAgIG5leHRCdG4uY2xhc3NOYW1lID0gYG5leHQtc2NlbmUtYnRuJHt0aGlzLmxldmVsQ29tcGxldGVkID8gJyB2aXNpYmxlJyA6ICcnfWA7XG4gICAgbmV4dEJ0bi5pZCA9ICdidG4tbmV4dC1zY2VuZSc7XG4gICAgbmV4dEJ0bi50ZXh0Q29udGVudCA9IHRoaXMubGV2ZWxJbmRleCArIDEgPj0gTEVWRUxTLmxlbmd0aCA/ICdGaW5pc2ggVG93biBcdTIxOTInIDogJ05leHQgU2NlbmUgXHUyMTkyJztcbiAgICBuZXh0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5uZXh0TGV2ZWwoKSk7XG4gICAgdGhpcy5zZW50ZW5jZVJvdy5hcHBlbmRDaGlsZChuZXh0QnRuKTtcblxuICAgIC8vIFJlbmRlciB3b3JkIGNoaXAgdHJheVxuICAgIGNvbnN0IHVzZWRJZHMgPSBuZXcgU2V0KEFycmF5LmZyb20odGhpcy5wbGFjZWQudmFsdWVzKCkpLm1hcCgocCkgPT4gcC5jaGlwLmlkKSk7XG4gICAgdGhpcy5jaGlwVHJheS5pbm5lckhUTUwgPSAnJztcblxuICAgIGZvciAoY29uc3QgY2hpcCBvZiBsdmwuY2hpcHMpIHtcbiAgICAgIGNvbnN0IGNoaXBFbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgY2hpcEVsLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGNoaXBFbC5jbGFzc05hbWUgPSAnd29yZC1jaGlwJztcbiAgICAgIGNoaXBFbC5kYXRhc2V0LnJvbGUgPSBjaGlwLnJvbGU7XG4gICAgICBjaGlwRWwuZGF0YXNldC5jaGlwSWQgPSBjaGlwLmlkO1xuXG4gICAgICBpZiAodXNlZElkcy5oYXMoY2hpcC5pZCkpIGNoaXBFbC5jbGFzc0xpc3QuYWRkKCd1c2VkJyk7XG4gICAgICBpZiAodGhpcy5zZWxlY3RlZENoaXBJZCA9PT0gY2hpcC5pZCkgY2hpcEVsLmNsYXNzTGlzdC5hZGQoJ3NlbGVjdGVkJyk7XG5cbiAgICAgIGNvbnN0IGRvdCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIGRvdC5jbGFzc05hbWUgPSAnY2hpcC1yb2xlLWRvdCc7XG4gICAgICBjaGlwRWwuYXBwZW5kQ2hpbGQoZG90KTtcblxuICAgICAgY29uc3QgbGFiZWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBsYWJlbC50ZXh0Q29udGVudCA9IGNoaXAudGV4dDtcbiAgICAgIGNoaXBFbC5hcHBlbmRDaGlsZChsYWJlbCk7XG5cbiAgICAgIGNoaXBFbC5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIChlKSA9PiB0aGlzLm9uQ2hpcFBvaW50ZXJEb3duKGUsIGNoaXApKTtcbiAgICAgIHRoaXMuY2hpcFRyYXkuYXBwZW5kQ2hpbGQoY2hpcEVsKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG9uQ2hpcFBvaW50ZXJEb3duKGU6IFBvaW50ZXJFdmVudCwgY2hpcDogV29yZENoaXApOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICB0aGlzLnNvdW5kLnBsYXlQaWNrdXAoKTtcbiAgICB0aGlzLmRyYWdnaW5nQ2hpcCA9IGNoaXA7XG4gICAgdGhpcy5kcmFnU3RhcnRYID0gZS5jbGllbnRYO1xuICAgIHRoaXMuZHJhZ1N0YXJ0WSA9IGUuY2xpZW50WTtcbiAgICB0aGlzLmRyYWdNb3ZlZCA9IGZhbHNlO1xuICB9XG5cbiAgcHJpdmF0ZSBvblBvaW50ZXJNb3ZlKGU6IFBvaW50ZXJFdmVudCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5kcmFnZ2luZ0NoaXApIHJldHVybjtcbiAgICBjb25zdCBkeCA9IGUuY2xpZW50WCAtIHRoaXMuZHJhZ1N0YXJ0WDtcbiAgICBjb25zdCBkeSA9IGUuY2xpZW50WSAtIHRoaXMuZHJhZ1N0YXJ0WTtcblxuICAgIGlmICghdGhpcy5kcmFnTW92ZWQgJiYgTWF0aC5oeXBvdChkeCwgZHkpID4gOCkge1xuICAgICAgdGhpcy5kcmFnTW92ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5jcmVhdGVEcmFnR2hvc3QodGhpcy5kcmFnZ2luZ0NoaXAsIGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5kcmFnTW92ZWQgJiYgdGhpcy5kcmFnR2hvc3RFbCkge1xuICAgICAgdGhpcy5kcmFnR2hvc3RFbC5zdHlsZS5sZWZ0ID0gYCR7ZS5jbGllbnRYfXB4YDtcbiAgICAgIHRoaXMuZHJhZ0dob3N0RWwuc3R5bGUudG9wID0gYCR7ZS5jbGllbnRZfXB4YDtcbiAgICAgIHRoaXMuaGlnaGxpZ2h0SG92ZXJlZFNsb3QoZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb25Qb2ludGVyVXAoZTogUG9pbnRlckV2ZW50KTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmRyYWdnaW5nQ2hpcCkgcmV0dXJuO1xuICAgIGNvbnN0IGNoaXAgPSB0aGlzLmRyYWdnaW5nQ2hpcDtcbiAgICB0aGlzLmRyYWdnaW5nQ2hpcCA9IG51bGw7XG5cbiAgICBpZiAodGhpcy5kcmFnTW92ZWQpIHtcbiAgICAgIGNvbnN0IHNsb3RJZCA9IHRoaXMuZmluZFNsb3RVbmRlclBvaW50KGUuY2xpZW50WCwgZS5jbGllbnRZKTtcbiAgICAgIHRoaXMucmVtb3ZlRHJhZ0dob3N0KCk7XG4gICAgICB0aGlzLmNsZWFyU2xvdEhvdmVySGlnaGxpZ2h0cygpO1xuICAgICAgaWYgKHNsb3RJZCkge1xuICAgICAgICB0aGlzLnBsYWNlQ2hpcEJ5SWQoY2hpcC5pZCwgc2xvdElkKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gVHJlYXQgYXMgdGFwL2NsaWNrIHRvIHNlbGVjdFxuICAgICAgdGhpcy5lcmFzZXJBY3RpdmUgPSBmYWxzZTtcbiAgICAgIHRoaXMuc2VsZWN0ZWRDaGlwSWQgPSB0aGlzLnNlbGVjdGVkQ2hpcElkID09PSBjaGlwLmlkID8gbnVsbCA6IGNoaXAuaWQ7XG4gICAgICB0aGlzLnJlbmRlckxldmVsKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVEcmFnR2hvc3QoY2hpcDogV29yZENoaXAsIHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5yZW1vdmVEcmFnR2hvc3QoKTtcbiAgICBjb25zdCBnaG9zdCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgIGdob3N0LmNsYXNzTmFtZSA9ICd3b3JkLWNoaXAgZHJhZy1naG9zdCc7XG4gICAgZ2hvc3QuZGF0YXNldC5yb2xlID0gY2hpcC5yb2xlO1xuICAgIGdob3N0LmlubmVySFRNTCA9IGA8c3BhbiBjbGFzcz1cImNoaXAtcm9sZS1kb3RcIj48L3NwYW4+PHNwYW4+JHtjaGlwLnRleHR9PC9zcGFuPmA7XG4gICAgZ2hvc3Quc3R5bGUubGVmdCA9IGAke3h9cHhgO1xuICAgIGdob3N0LnN0eWxlLnRvcCA9IGAke3l9cHhgO1xuICAgIGRvY3VtZW50LmJvZHkuYXBwZW5kQ2hpbGQoZ2hvc3QpO1xuICAgIHRoaXMuZHJhZ0dob3N0RWwgPSBnaG9zdDtcbiAgfVxuXG4gIHByaXZhdGUgcmVtb3ZlRHJhZ0dob3N0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmRyYWdHaG9zdEVsKSB7XG4gICAgICB0aGlzLmRyYWdHaG9zdEVsLnJlbW92ZSgpO1xuICAgICAgdGhpcy5kcmFnR2hvc3RFbCA9IG51bGw7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5kU2xvdFVuZGVyUG9pbnQoeDogbnVtYmVyLCB5OiBudW1iZXIpOiBzdHJpbmcgfCBudWxsIHtcbiAgICBjb25zdCBzbG90cyA9IHRoaXMuc2VudGVuY2VSb3cucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJy53b3JkLXNsb3QnKTtcbiAgICBmb3IgKGNvbnN0IGVsIG9mIHNsb3RzKSB7XG4gICAgICBjb25zdCByID0gZWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBpZiAoeCA+PSByLmxlZnQgLSAxMCAmJiB4IDw9IHIucmlnaHQgKyAxMCAmJiB5ID49IHIudG9wIC0gMTAgJiYgeSA8PSByLmJvdHRvbSArIDEwKSB7XG4gICAgICAgIHJldHVybiBlbC5kYXRhc2V0LnNsb3RJZCB8fCBudWxsO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgaGlnaGxpZ2h0SG92ZXJlZFNsb3QoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBob3ZlcmVkSWQgPSB0aGlzLmZpbmRTbG90VW5kZXJQb2ludCh4LCB5KTtcbiAgICB0aGlzLnNlbnRlbmNlUm93LnF1ZXJ5U2VsZWN0b3JBbGw8SFRNTEVsZW1lbnQ+KCcud29yZC1zbG90JykuZm9yRWFjaCgoZWwpID0+IHtcbiAgICAgIGVsLmNsYXNzTGlzdC50b2dnbGUoJ2RyYWctb3ZlcicsIGVsLmRhdGFzZXQuc2xvdElkID09PSBob3ZlcmVkSWQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhclNsb3RIb3ZlckhpZ2hsaWdodHMoKTogdm9pZCB7XG4gICAgdGhpcy5zZW50ZW5jZVJvdy5xdWVyeVNlbGVjdG9yQWxsKCcud29yZC1zbG90LmRyYWctb3ZlcicpLmZvckVhY2goKGVsKSA9PiBlbC5jbGFzc0xpc3QucmVtb3ZlKCdkcmFnLW92ZXInKSk7XG4gIH1cblxuICBwcml2YXRlIHNob3dGZWVkYmFjayhtZXNzYWdlOiBzdHJpbmcsIGtpbmQ6ICdmcm9zdCcgfCAnaGludCcgfCAnc3VjY2VzcycgfCAnaGFydmVzdCcsIGF1dG9IaWRlTXM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmZlZWRiYWNrVGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy5mZWVkYmFja1RpbWVyKTtcbiAgICAgIHRoaXMuZmVlZGJhY2tUaW1lciA9IG51bGw7XG4gICAgfVxuICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIuY2xhc3NOYW1lID0gYGZlZWRiYWNrLWJhbm5lciB2aXNpYmxlICR7a2luZH1gO1xuXG4gICAgaWYgKGF1dG9IaWRlTXMgPiAwKSB7XG4gICAgICB0aGlzLmZlZWRiYWNrVGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgIGlmICghdGhpcy5pc1NjZW5lRnJvemVuKCkpIHtcbiAgICAgICAgICB0aGlzLmhpZGVGZWVkYmFjaygpO1xuICAgICAgICB9XG4gICAgICB9LCBhdXRvSGlkZU1zKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhpZGVGZWVkYmFjaygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5mZWVkYmFja1RpbWVyICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMuZmVlZGJhY2tUaW1lcik7XG4gICAgICB0aGlzLmZlZWRiYWNrVGltZXIgPSBudWxsO1xuICAgIH1cbiAgICB0aGlzLmZlZWRiYWNrQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBsdmwgPSB0aGlzLmdldEN1cnJlbnRMZXZlbCgpO1xuICAgIGxldCBub3VuOiBOb3VuS2V5IHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGFkamVjdGl2ZTogQWRqZWN0aXZlS2V5IHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IHZlcmI6IFZlcmJLZXkgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYWR2ZXJiOiBBZHZlcmJLZXkgfCBudWxsID0gbnVsbDtcblxuICAgIGZvciAoY29uc3Qgc2xvdCBvZiBsdmwuc2xvdHMpIHtcbiAgICAgIGNvbnN0IGVudHJ5ID0gdGhpcy5wbGFjZWQuZ2V0KHNsb3QuaWQpO1xuICAgICAgaWYgKGVudHJ5ICYmIGVudHJ5LmlzVmFsaWQpIHtcbiAgICAgICAgaWYgKHNsb3Qucm9sZSA9PT0gJ25vdW4nKSBub3VuID0gZW50cnkuY2hpcC5lZmZlY3RLZXkgYXMgTm91bktleTtcbiAgICAgICAgaWYgKHNsb3Qucm9sZSA9PT0gJ2FkamVjdGl2ZScpIGFkamVjdGl2ZSA9IGVudHJ5LmNoaXAuZWZmZWN0S2V5IGFzIEFkamVjdGl2ZUtleTtcbiAgICAgICAgaWYgKHNsb3Qucm9sZSA9PT0gJ3ZlcmInKSB2ZXJiID0gZW50cnkuY2hpcC5lZmZlY3RLZXkgYXMgVmVyYktleTtcbiAgICAgICAgaWYgKHNsb3Qucm9sZSA9PT0gJ2FkdmVyYicpIGFkdmVyYiA9IGVudHJ5LmNoaXAuZWZmZWN0S2V5IGFzIEFkdmVyYktleTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBsZXZlbEluZGV4OiB0aGlzLmxldmVsSW5kZXgsXG4gICAgICBsZXZlbENvdW50OiBMRVZFTFMubGVuZ3RoLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIGJlc3RTdHJlYWs6IHRoaXMuYmVzdFN0cmVhayxcbiAgICAgIHVwZ3JhZGVzVW5sb2NrZWQ6IHRoaXMudXBncmFkZXNVbmxvY2tlZCxcbiAgICAgIGZyb3plbjogdGhpcy5pc1NjZW5lRnJvemVuKCksXG4gICAgICBjb21wbGV0ZWQ6IHRoaXMubGV2ZWxDb21wbGV0ZWQsXG4gICAgICBwbGFjZWRDb3VudDogdGhpcy5wbGFjZWQuc2l6ZSxcbiAgICAgIHJlcXVpcmVkU2xvdHM6IGx2bC5zbG90cy5sZW5ndGgsXG4gICAgICBwbGF5ZXI6IHsgbm91biwgYWRqZWN0aXZlLCB2ZXJiLCBhZHZlcmIgfSxcbiAgICB9O1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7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
