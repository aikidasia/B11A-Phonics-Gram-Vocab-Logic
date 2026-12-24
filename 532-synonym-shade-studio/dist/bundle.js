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

  // ../tmp/pf-build-phaser-shim-LbYuyf/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-LbYuyf/phaser-global-shim.cjs"(exports, module) {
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

  // src/audio.ts
  var StudioAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.36,
        sfxVolume: 0.72,
        muteStorageKey: "synonym_shade_studio_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.audio.load({
          bgm: "assets/audio/twilight_studio_bgm.mp3",
          place: "assets/audio/sfx_place.wav",
          chime: "assets/audio/sfx_chime.wav",
          brush: "assets/audio/sfx_brush.wav",
          nudge: "assets/audio/sfx_nudge.wav",
          complete: "assets/audio/sfx_complete.wav",
          fanfare: "assets/audio/sfx_fanfare.wav"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      void this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
      }
    }
    playPlace() {
      this.audio.playSfx("place", { volume: 0.7, jitter: 0.05 });
    }
    playChime() {
      this.audio.playSfx("chime", { volume: 0.75 });
    }
    playBrush() {
      this.audio.playSfx("brush", { volume: 0.85, jitter: 0.04 });
    }
    playNudge() {
      this.audio.playSfx("nudge", { volume: 0.65 });
    }
    playComplete() {
      this.audio.playSfx("complete", { volume: 0.8 });
    }
    playFanfare() {
      this.audio.playSfx("fanfare", { volume: 0.85 });
    }
    toggleMute() {
      void this.audio.unlock();
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/scenes/StudioScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var DEFAULT_MOOD = {
    skyTint: 8285109,
    washAlpha: 0.1,
    glowColor: 16768926,
    foxFrame: 0,
    particleStyle: "fireflies",
    particleIntensity: 0.5
  };
  var StudioScene = class extends import_phaser.default.Scene {
    bg;
    washRect;
    lanternGlow;
    foxHalo;
    fox;
    brush;
    particles = [];
    splashParticles = [];
    currentMood = { ...DEFAULT_MOOD };
    elapsed = 0;
    foxBaseY = 0;
    foxBaseScale = 0.5;
    foxAnimMode = "idle";
    foxBounceTimer = 0;
    brushSweepProgress = -1;
    brushColor = 15778414;
    onReadyCallback;
    resizeHandler;
    constructor() {
      super({ key: "StudioScene" });
    }
    setOnReady(cb) {
      this.onReadyCallback = cb;
      if (this.scene?.isActive() && this.fox) {
        cb();
      }
    }
    preload() {
      this.load.image("twilight_bg", "assets/backgrounds/twilight_studio_bg.png");
      this.load.spritesheet("fox_sheet", "assets/sprites/fox_expressions_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.image("watercolor_brush", "assets/sprites/watercolor_brush.png");
    }
    create() {
      this.elapsed = 0;
      this.currentMood = { ...DEFAULT_MOOD };
      this.particles = [];
      this.splashParticles = [];
      this.foxAnimMode = "idle";
      this.brushSweepProgress = -1;
      this.ensureProceduralTextures();
      const w = this.scale.width;
      const h = this.scale.height;
      this.bg = this.add.image(w / 2, h / 2, "twilight_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.washRect = this.add.rectangle(w / 2, h / 2, w, h, this.currentMood.skyTint, this.currentMood.washAlpha).setDepth(2).setBlendMode(import_phaser.default.BlendModes.MULTIPLY);
      this.lanternGlow = this.add.image(w * 0.16, h * 0.5, "soft_glow").setTint(16765562).setAlpha(0.45).setDepth(3).setBlendMode(import_phaser.default.BlendModes.ADD);
      this.foxHalo = this.add.image(w * 0.5, h * 0.58, "soft_glow").setTint(this.currentMood.glowColor).setAlpha(0.32).setDepth(4).setBlendMode(import_phaser.default.BlendModes.ADD);
      this.fox = this.add.sprite(w * 0.5, h * 0.6, "fox_sheet", 0).setOrigin(0.5, 0.85).setDepth(6);
      this.brush = this.add.image(-200, -200, "watercolor_brush").setOrigin(0.85, 0.85).setDepth(12).setVisible(false);
      this.createAmbientParticles(44);
      this.applyMoodToParticles();
      this.layout(w, h);
      this.resizeHandler = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
        this.particles = [];
        this.splashParticles = [];
      });
      if (this.onReadyCallback) {
        this.onReadyCallback();
      }
    }
    ensureProceduralTextures() {
      if (!this.textures.exists("soft_glow")) {
        const tex = this.textures.createCanvas("soft_glow", 128, 128);
        if (tex) {
          const ctx = tex.getContext();
          const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 64);
          grad.addColorStop(0, "rgba(255,255,255,1)");
          grad.addColorStop(0.35, "rgba(255,255,255,0.48)");
          grad.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 128, 128);
          tex.refresh();
        }
      }
      if (!this.textures.exists("soft_dot")) {
        const tex = this.textures.createCanvas("soft_dot", 32, 32);
        if (tex) {
          const ctx = tex.getContext();
          const grad = ctx.createRadialGradient(16, 16, 2, 16, 16, 16);
          grad.addColorStop(0, "rgba(255,255,255,1)");
          grad.addColorStop(0.6, "rgba(255,255,255,0.65)");
          grad.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 32, 32);
          tex.refresh();
        }
      }
      if (!this.textures.exists("soft_streak")) {
        const tex = this.textures.createCanvas("soft_streak", 64, 16);
        if (tex) {
          const ctx = tex.getContext();
          const grad = ctx.createLinearGradient(0, 8, 64, 8);
          grad.addColorStop(0, "rgba(255,255,255,0)");
          grad.addColorStop(0.5, "rgba(255,255,255,0.85)");
          grad.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 4, 64, 8);
          tex.refresh();
        }
      }
    }
    createAmbientParticles(count) {
      const w = this.scale.width;
      const h = this.scale.height;
      for (let i = 0; i < count; i++) {
        const sprite = this.add.image(Math.random() * w, Math.random() * h * 0.85, "soft_dot").setDepth(5).setBlendMode(import_phaser.default.BlendModes.ADD);
        this.particles.push({
          sprite,
          vx: (Math.random() - 0.5) * 18,
          vy: -8 - Math.random() * 14,
          phase: Math.random() * Math.PI * 2,
          baseScale: 0.25 + Math.random() * 0.45,
          baseAlpha: 0.35 + Math.random() * 0.45,
          rotSpeed: (Math.random() - 0.5) * 1.2
        });
      }
    }
    layout(width, height) {
      if (!this.bg || !this.fox) return;
      const scaleX = width / this.bg.width;
      const scaleY = height / this.bg.height;
      const bgScale = Math.max(scaleX, scaleY);
      this.bg.setPosition(width / 2, height / 2).setScale(bgScale);
      this.washRect.setPosition(width / 2, height / 2).setSize(width, height);
      const bgLeft = width / 2 - this.bg.width * bgScale / 2;
      const bgTop = height / 2 - this.bg.height * bgScale / 2;
      this.lanternGlow.setPosition(bgLeft + this.bg.width * bgScale * 0.165, bgTop + this.bg.height * bgScale * 0.52).setScale(bgScale * 2.1);
      const isShortLandscape = height < 460;
      const foxTargetHeight = isShortLandscape ? Math.max(96, height * 0.34) : Math.min(265, Math.max(155, height * 0.34));
      this.foxBaseScale = foxTargetHeight / 340;
      this.foxBaseY = isShortLandscape ? height * 0.56 : height * 0.645;
      this.fox.setPosition(width * 0.48, this.foxBaseY).setScale(this.foxBaseScale);
      this.foxHalo.setPosition(width * 0.48, this.foxBaseY - foxTargetHeight * 0.38).setScale(this.foxBaseScale * 3.8);
      this.brush.setScale(Math.max(0.45, this.foxBaseScale * 1.1));
    }
    resetToCalmTwilight() {
      this.currentMood = { ...DEFAULT_MOOD };
      this.foxAnimMode = "idle";
      if (this.fox) {
        this.fox.setFrame(0);
      }
      this.tweenLighting(DEFAULT_MOOD.skyTint, DEFAULT_MOOD.washAlpha, DEFAULT_MOOD.glowColor, 420);
      this.applyMoodToParticles();
    }
    previewSwatch(swatch) {
      const glowNum = import_phaser.default.Display.Color.HexStringToColor(swatch.glowColor).color;
      this.tweenLighting(swatch.skyTint, swatch.washAlpha * 0.65, glowNum, 260);
      this.spawnWatercolorSplash(this.fox.x, this.fox.y - 70, glowNum, 6);
    }
    paintShade(swatch, isTarget) {
      const glowNum = import_phaser.default.Display.Color.HexStringToColor(swatch.glowColor).color;
      const paintNum = import_phaser.default.Display.Color.HexStringToColor(swatch.color).color;
      this.currentMood = {
        skyTint: swatch.skyTint,
        washAlpha: swatch.washAlpha,
        glowColor: glowNum,
        foxFrame: swatch.foxFrame,
        particleStyle: swatch.particleStyle,
        particleIntensity: swatch.particleIntensity
      };
      this.fox.setFrame(swatch.foxFrame);
      this.foxBounceTimer = 0.85;
      if (swatch.foxFrame === 3) {
        this.foxAnimMode = "ecstatic";
      } else if (swatch.foxFrame === 2) {
        this.foxAnimMode = "shiver";
      } else if (swatch.foxFrame === 1) {
        this.foxAnimMode = "happy";
      } else {
        this.foxAnimMode = "idle";
      }
      this.tweenLighting(swatch.skyTint, swatch.washAlpha, glowNum, 520);
      this.applyMoodToParticles();
      this.brushColor = paintNum;
      this.brushSweepProgress = 0;
      this.brush.setVisible(true);
      this.spawnWatercolorSplash(this.fox.x, this.fox.y - 80, glowNum, isTarget ? 18 : 9);
      if (isTarget) {
        this.spawnWatercolorSplash(this.scale.width * 0.34, this.scale.height * 0.45, paintNum, 10);
        this.spawnWatercolorSplash(this.scale.width * 0.64, this.scale.height * 0.45, glowNum, 10);
      }
    }
    tweenLighting(targetTint, targetAlpha, targetGlow, duration) {
      if (!this.washRect || !this.foxHalo) return;
      const startColor = import_phaser.default.Display.Color.IntegerToColor(this.washRect.fillColor);
      const endColor = import_phaser.default.Display.Color.IntegerToColor(targetTint);
      const startAlpha = this.washRect.fillAlpha;
      this.tweens.killTweensOf(this.washRect);
      this.tweens.addCounter({
        from: 0,
        to: 100,
        duration,
        ease: "Sine.easeInOut",
        onUpdate: (tween) => {
          const v = tween.getValue() ?? 0;
          const c = import_phaser.default.Display.Color.Interpolate.ColorWithColor(startColor, endColor, 100, v);
          const colInt = import_phaser.default.Display.Color.GetColor(c.r, c.g, c.b);
          const a = startAlpha + (targetAlpha - startAlpha) * (v / 100);
          this.washRect.setFillStyle(colInt, a);
        }
      });
      this.foxHalo.setTint(targetGlow);
      this.tweens.add({
        targets: this.foxHalo,
        alpha: Math.min(0.65, 0.25 + targetAlpha * 0.9),
        duration,
        ease: "Sine.easeOut"
      });
    }
    applyMoodToParticles() {
      const style = this.currentMood.particleStyle;
      const intensity = this.currentMood.particleIntensity;
      const glow = this.currentMood.glowColor;
      const activeCount = Math.min(this.particles.length, Math.max(10, Math.round(this.particles.length * Math.min(1, intensity * 0.78))));
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        const active = i < activeCount;
        p.sprite.setVisible(active);
        if (!active) continue;
        if (style === "wind" || style === "rain") {
          p.sprite.setTexture("soft_streak");
        } else {
          p.sprite.setTexture("soft_dot");
        }
        p.sprite.setTint(glow);
        if (style === "rain") {
          p.vx = -40 * intensity;
          p.vy = (220 + Math.random() * 140) * intensity;
          p.sprite.setRotation(1.38);
          p.baseScale = 0.32 + Math.random() * 0.25;
          p.baseAlpha = 0.35 + Math.random() * 0.35;
        } else if (style === "wind") {
          p.vx = (110 + Math.random() * 130) * intensity;
          p.vy = (Math.random() - 0.5) * 28 * intensity;
          p.sprite.setRotation(0.08);
          p.baseScale = 0.5 + Math.random() * 0.55;
          p.baseAlpha = 0.26 + Math.random() * 0.32;
        } else if (style === "frost") {
          p.vx = (Math.random() - 0.5) * 24 * intensity;
          p.vy = (22 + Math.random() * 34) * intensity;
          p.sprite.setRotation(0);
          p.baseScale = 0.28 + Math.random() * 0.42;
          p.baseAlpha = 0.45 + Math.random() * 0.4;
        } else if (style === "embers") {
          p.vx = (Math.random() - 0.5) * 26 * intensity;
          p.vy = -(34 + Math.random() * 48) * intensity;
          p.sprite.setRotation(0);
          p.baseScale = 0.26 + Math.random() * 0.44;
          p.baseAlpha = 0.5 + Math.random() * 0.45;
        } else if (style === "shadows") {
          p.vx = (Math.random() - 0.5) * 14;
          p.vy = -8 - Math.random() * 12;
          p.sprite.setRotation(0);
          p.baseScale = 0.35 + Math.random() * 0.5;
          p.baseAlpha = 0.25 + Math.random() * 0.28;
        } else {
          p.vx = (Math.random() - 0.5) * 24 * intensity;
          p.vy = -(12 + Math.random() * 22) * intensity;
          p.sprite.setRotation(0);
          p.baseScale = (0.3 + Math.random() * 0.5) * Math.min(1.3, 0.8 + intensity * 0.35);
          p.baseAlpha = 0.45 + Math.random() * 0.48;
        }
      }
    }
    spawnWatercolorSplash(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const angle = Math.random() * Math.PI * 2;
        const speed = 45 + Math.random() * 130;
        const sprite = this.add.image(x, y, "soft_glow").setTint(color).setScale(0.18 + Math.random() * 0.34).setAlpha(0.75).setDepth(11).setBlendMode(import_phaser.default.BlendModes.ADD);
        this.splashParticles.push({
          sprite,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 20,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.4
        });
      }
    }
    getFoxFrame() {
      return this.currentMood.foxFrame;
    }
    simStep(seconds) {
      const steps = Math.max(1, Math.ceil(seconds / 0.05));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        this.stepSimulation(dt);
      }
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.elapsed += dt;
      const w = this.scale.width;
      const h = this.scale.height;
      if (this.lanternGlow) {
        this.lanternGlow.setAlpha(0.42 + Math.sin(this.elapsed * 3.2) * 0.08);
      }
      if (this.fox) {
        let yOffset = Math.sin(this.elapsed * 2.2) * 2.5;
        let xOffset = 0;
        let scaleX = this.foxBaseScale;
        let scaleY = this.foxBaseScale;
        if (this.foxBounceTimer > 0) {
          this.foxBounceTimer = Math.max(0, this.foxBounceTimer - dt);
          const hop = Math.sin(this.foxBounceTimer / 0.85 * Math.PI);
          if (this.foxAnimMode === "ecstatic") {
            yOffset -= hop * 22;
            scaleY = this.foxBaseScale * (1 + hop * 0.06);
            scaleX = this.foxBaseScale * (1 - hop * 0.04);
          } else if (this.foxAnimMode === "happy") {
            yOffset -= hop * 12;
          } else if (this.foxAnimMode === "shiver") {
            xOffset += Math.sin(this.elapsed * 38) * 3.5 * hop;
          }
        } else if (this.foxAnimMode === "shiver") {
          xOffset += Math.sin(this.elapsed * 24) * 1.1;
        }
        this.fox.setPosition(w * 0.48 + xOffset, this.foxBaseY + yOffset);
        this.fox.setScale(scaleX, scaleY);
      }
      if (this.brushSweepProgress >= 0 && this.brush) {
        this.brushSweepProgress += dt * 1.75;
        if (this.brushSweepProgress >= 1) {
          this.brushSweepProgress = -1;
          this.brush.setVisible(false);
        } else {
          const p = this.brushSweepProgress;
          const bx = w * (0.24 + p * 0.52);
          const by = this.foxBaseY - 95 + Math.sin(p * Math.PI * 2) * 36;
          this.brush.setPosition(bx, by);
          this.brush.setRotation(-0.25 + Math.sin(p * Math.PI * 3) * 0.28);
          this.brush.setAlpha(Math.sin(p * Math.PI));
          if (Math.random() < 0.45) {
            this.spawnWatercolorSplash(bx, by, this.brushColor, 1);
          }
        }
      }
      for (const p of this.particles) {
        if (!p.sprite.visible) continue;
        p.sprite.x += p.vx * dt + Math.sin(this.elapsed * 1.6 + p.phase) * 8 * dt;
        p.sprite.y += p.vy * dt;
        const twinkle = 0.65 + 0.35 * Math.sin(this.elapsed * 3.1 + p.phase);
        p.sprite.setAlpha(p.baseAlpha * twinkle);
        p.sprite.setScale(p.baseScale * (0.9 + 0.14 * twinkle));
        if (p.sprite.x < -40) p.sprite.x = w + 30;
        if (p.sprite.x > w + 40) p.sprite.x = -30;
        if (p.sprite.y < -40) p.sprite.y = h * 0.85;
        if (p.sprite.y > h + 40) p.sprite.y = -20;
      }
      for (let i = this.splashParticles.length - 1; i >= 0; i--) {
        const sp = this.splashParticles[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          sp.sprite.destroy();
          this.splashParticles.splice(i, 1);
          continue;
        }
        const ratio = sp.life / sp.maxLife;
        sp.sprite.x += sp.vx * dt;
        sp.sprite.y += sp.vy * dt;
        sp.vx *= 0.94;
        sp.vy *= 0.94;
        sp.sprite.setAlpha((1 - ratio) * 0.72);
        sp.sprite.setScale(sp.sprite.scaleX + dt * 0.35);
      }
    }
  };

  // src/data/rounds.ts
  var STORY_ROUNDS = [
    {
      id: "joyful-twilight",
      title: "Firefly Clearing",
      captionBefore: "The fox felt ",
      captionAfter: " when a golden swirl of fireflies lit up the clearing!",
      targetIndex: 2,
      targetLabel: "Intense",
      leftLabel: "Mild Joy",
      rightLabel: "Peak Joy",
      gradientCss: "linear-gradient(90deg, #b8d8be 0%, #f0c26e 50%, #e87a4d 100%)",
      swatches: [
        {
          word: "glad",
          color: "#6ca982",
          glowColor: "#b8e0c4",
          skyTint: 7780494,
          washAlpha: 0.14,
          foxFrame: 0,
          particleStyle: "fireflies",
          particleIntensity: 0.45,
          moodNote: "A soft, gentle smile glows in the dusk."
        },
        {
          word: "thrilled",
          color: "#df9b3c",
          glowColor: "#ffe09e",
          skyTint: 15905872,
          washAlpha: 0.24,
          foxFrame: 1,
          particleStyle: "fireflies",
          particleIntensity: 0.85,
          moodNote: "Bright golden fireflies dance around the easel!"
        },
        {
          word: "ecstatic",
          color: "#d95d39",
          glowColor: "#ffbe82",
          skyTint: 16747586,
          washAlpha: 0.34,
          foxFrame: 3,
          particleStyle: "fireflies",
          particleIntensity: 1.35,
          moodNote: "The whole clearing bursts with joyful twilight gold!"
        }
      ]
    },
    {
      id: "evening-breeze",
      title: "Silver Mist",
      captionBefore: "The evening mist felt just a little ",
      captionAfter: ", so the fox tucked into its scarf.",
      targetIndex: 0,
      targetLabel: "Mild",
      leftLabel: "Mild Cool",
      rightLabel: "Icy Cold",
      gradientCss: "linear-gradient(90deg, #9ccae3 0%, #6a9fd4 50%, #3d63b8 100%)",
      swatches: [
        {
          word: "cool",
          color: "#6da9cc",
          glowColor: "#c2e4f7",
          skyTint: 8042718,
          washAlpha: 0.18,
          foxFrame: 0,
          particleStyle: "frost",
          particleIntensity: 0.45,
          moodNote: "A crisp, gentle evening chill drifts through the pines."
        },
        {
          word: "chilly",
          color: "#4e7fc2",
          glowColor: "#9ec5f8",
          skyTint: 4948687,
          washAlpha: 0.28,
          foxFrame: 2,
          particleStyle: "frost",
          particleIntensity: 0.85,
          moodNote: "Frosty twilight air makes the fox hug its fluffy tail."
        },
        {
          word: "frigid",
          color: "#344fa3",
          glowColor: "#8ba8ff",
          skyTint: 3099816,
          washAlpha: 0.4,
          foxFrame: 2,
          particleStyle: "frost",
          particleIntensity: 1.35,
          moodNote: "Biting winter frost sparkles across every branch!"
        }
      ]
    },
    {
      id: "hearth-glow",
      title: "Lantern Warmth",
      captionBefore: "Beside the glowing woodland lantern, the fox\u2019s paws felt ",
      captionAfter: " and snug.",
      targetIndex: 1,
      targetLabel: "Medium",
      leftLabel: "Gentle Warmth",
      rightLabel: "Blazing Heat",
      gradientCss: "linear-gradient(90deg, #f2d399 0%, #ea9b52 50%, #cf4c38 100%)",
      swatches: [
        {
          word: "warm",
          color: "#d9a452",
          glowColor: "#fae0ae",
          skyTint: 15250790,
          washAlpha: 0.16,
          foxFrame: 0,
          particleStyle: "embers",
          particleIntensity: 0.45,
          moodNote: "A soft honeyed glow warms the mossy grass."
        },
        {
          word: "toasty",
          color: "#d97634",
          glowColor: "#ffc285",
          skyTint: 15763518,
          washAlpha: 0.28,
          foxFrame: 1,
          particleStyle: "embers",
          particleIntensity: 0.9,
          moodNote: "Cozy amber lantern embers curl warmly through the air!"
        },
        {
          word: "scorching",
          color: "#bd3b2f",
          glowColor: "#ff967d",
          skyTint: 14238512,
          washAlpha: 0.38,
          foxFrame: 3,
          particleStyle: "embers",
          particleIntensity: 1.35,
          moodNote: "Blazing scarlet sparks shimmer across the twilight sky!"
        }
      ]
    },
    {
      id: "forest-shadows",
      title: "Midnight Pines",
      captionBefore: "Deep beneath the ancient pines, the winding trail grew ",
      captionAfter: " as the moon hid.",
      targetIndex: 2,
      targetLabel: "Intense",
      leftLabel: "Soft Dusk",
      rightLabel: "Deepest Night",
      gradientCss: "linear-gradient(90deg, #9f92c7 0%, #615294 50%, #2a214a 100%)",
      swatches: [
        {
          word: "dim",
          color: "#8273b0",
          glowColor: "#c9bef0",
          skyTint: 7562150,
          washAlpha: 0.2,
          foxFrame: 0,
          particleStyle: "shadows",
          particleIntensity: 0.45,
          moodNote: "A soft lavender hush settles over the ferns."
        },
        {
          word: "shadowy",
          color: "#544382",
          glowColor: "#a292d4",
          skyTint: 4535667,
          washAlpha: 0.34,
          foxFrame: 2,
          particleStyle: "shadows",
          particleIntensity: 0.85,
          moodNote: "Long violet tree shadows stretch across the clearing."
        },
        {
          word: "pitch-black",
          color: "#2c224d",
          glowColor: "#7b6eb5",
          skyTint: 1774646,
          washAlpha: 0.5,
          foxFrame: 2,
          particleStyle: "shadows",
          particleIntensity: 1.25,
          moodNote: "Velvet midnight wraps the forest while the lantern gleams!"
        }
      ]
    },
    {
      id: "autumn-wind",
      title: "Whispering Ridge",
      captionBefore: "High on the mossy ridge, the twilight gale was ",
      captionAfter: " through the branches!",
      targetIndex: 3,
      targetLabel: "Intense",
      leftLabel: "Light Air",
      rightLabel: "Fierce Gale",
      gradientCss: "linear-gradient(90deg, #a8d4c8 0%, #75b4bd 35%, #5889b8 68%, #475ca3 100%)",
      swatches: [
        {
          word: "breezy",
          color: "#76b5a5",
          glowColor: "#c4ede2",
          skyTint: 8307377,
          washAlpha: 0.14,
          foxFrame: 0,
          particleStyle: "wind",
          particleIntensity: 0.4,
          moodNote: "A playful ribbon of air ruffles the fox\u2019s scarf."
        },
        {
          word: "windy",
          color: "#5898a8",
          glowColor: "#a8dce8",
          skyTint: 6069936,
          washAlpha: 0.22,
          foxFrame: 1,
          particleStyle: "wind",
          particleIntensity: 0.72,
          moodNote: "Steady gusts carry drifting pine needles past the easel."
        },
        {
          word: "gusty",
          color: "#4b74ab",
          glowColor: "#9fc0ed",
          skyTint: 4945845,
          washAlpha: 0.3,
          foxFrame: 2,
          particleStyle: "wind",
          particleIntensity: 1.05,
          moodNote: "Sudden whooshes of wind sway the lantern overhead."
        },
        {
          word: "howling",
          color: "#3c4d94",
          glowColor: "#91a2eb",
          skyTint: 3491732,
          washAlpha: 0.4,
          foxFrame: 2,
          particleStyle: "wind",
          particleIntensity: 1.45,
          moodNote: "Wild twilight winds sweep and sing through the treetops!"
        }
      ]
    },
    {
      id: "woodland-surprise",
      title: "Moon-Moth Visit",
      captionBefore: "When a glowing moon-moth landed on the easel, the fox looked ",
      captionAfter: ".",
      targetIndex: 2,
      targetLabel: "Strong",
      leftLabel: "Mild Wonder",
      rightLabel: "Pure Awe",
      gradientCss: "linear-gradient(90deg, #b8b2e3 0%, #a584d9 35%, #c96fc4 70%, #b5458e 100%)",
      swatches: [
        {
          word: "curious",
          color: "#8e84c9",
          glowColor: "#d4cdf7",
          skyTint: 9603028,
          washAlpha: 0.15,
          foxFrame: 0,
          particleStyle: "stardust",
          particleIntensity: 0.4,
          moodNote: "The fox tilts its ears toward a faint shimmer."
        },
        {
          word: "surprised",
          color: "#8e62c4",
          glowColor: "#d4b8f7",
          skyTint: 9923025,
          washAlpha: 0.22,
          foxFrame: 1,
          particleStyle: "stardust",
          particleIntensity: 0.72,
          moodNote: "Sparkles pop softly around the wooden easel!"
        },
        {
          word: "amazed",
          color: "#b854ae",
          glowColor: "#f7b2f0",
          skyTint: 13196992,
          washAlpha: 0.3,
          foxFrame: 3,
          particleStyle: "stardust",
          particleIntensity: 1.08,
          moodNote: "Iridescent moon-moth stardust fills the twilight clearing!"
        },
        {
          word: "astonished",
          color: "#9c3276",
          glowColor: "#ff9ede",
          skyTint: 11877515,
          washAlpha: 0.38,
          foxFrame: 3,
          particleStyle: "stardust",
          particleIntensity: 1.4,
          moodNote: "A breathtaking cascade of violet starlight dazzles the studio!"
        }
      ]
    },
    {
      id: "cozy-rain",
      title: "Cloudburst Shower",
      captionBefore: "After painting through a sudden cloudburst, the fox\u2019s fur was ",
      captionAfter: "!",
      targetIndex: 3,
      targetLabel: "Intense",
      leftLabel: "Light Dew",
      rightLabel: "Pouring Rain",
      gradientCss: "linear-gradient(90deg, #a7ccd6 0%, #6ba3bd 35%, #4879a8 68%, #2e4e85 100%)",
      swatches: [
        {
          word: "damp",
          color: "#76abbd",
          glowColor: "#c2e6f2",
          skyTint: 8172487,
          washAlpha: 0.16,
          foxFrame: 0,
          particleStyle: "rain",
          particleIntensity: 0.4,
          moodNote: "A delicate mist of twilight dew dots the leaves."
        },
        {
          word: "wet",
          color: "#528cb0",
          glowColor: "#a6d3ed",
          skyTint: 5410229,
          washAlpha: 0.24,
          foxFrame: 0,
          particleStyle: "rain",
          particleIntensity: 0.72,
          moodNote: "Gentle silver raindrops patter on the mossy floor."
        },
        {
          word: "soaked",
          color: "#3c689e",
          glowColor: "#91b9eb",
          skyTint: 3893667,
          washAlpha: 0.33,
          foxFrame: 2,
          particleStyle: "rain",
          particleIntensity: 1.05,
          moodNote: "A brisk woodland shower sends puddles rippling!"
        },
        {
          word: "drenched",
          color: "#2a4680",
          glowColor: "#7fa1e8",
          skyTint: 2507906,
          washAlpha: 0.42,
          foxFrame: 2,
          particleStyle: "rain",
          particleIntensity: 1.45,
          moodNote: "Silvery sheets of twilight rain pour down from the clouds!"
        }
      ]
    },
    {
      id: "starlight-wonder",
      title: "Aurora Finale",
      captionBefore: "At the heart of the studio, the finished painting glowed ",
      captionAfter: " under the stars!",
      targetIndex: 2,
      targetLabel: "Strong",
      leftLabel: "Soft Glow",
      rightLabel: "Blinding Brilliance",
      gradientCss: "linear-gradient(90deg, #e8d89b 0%, #f0b673 35%, #e6849a 68%, #9e6ce0 100%)",
      swatches: [
        {
          word: "bright",
          color: "#cfb863",
          glowColor: "#faf0be",
          skyTint: 14928493,
          washAlpha: 0.16,
          foxFrame: 0,
          particleStyle: "aurora",
          particleIntensity: 0.45,
          moodNote: "A warm candlelit sheen touches the canvas."
        },
        {
          word: "shining",
          color: "#e0954a",
          glowColor: "#ffd4a3",
          skyTint: 15769937,
          washAlpha: 0.24,
          foxFrame: 1,
          particleStyle: "aurora",
          particleIntensity: 0.78,
          moodNote: "Golden starlight shimmers across the studio clearing!"
        },
        {
          word: "radiant",
          color: "#d96688",
          glowColor: "#ffb5cc",
          skyTint: 15430553,
          washAlpha: 0.32,
          foxFrame: 3,
          particleStyle: "aurora",
          particleIntensity: 1.15,
          moodNote: "Pastel aurora ribbons bloom across the magical twilight sky!"
        },
        {
          word: "dazzling",
          color: "#8854cc",
          glowColor: "#d9b8ff",
          skyTint: 10052576,
          washAlpha: 0.4,
          foxFrame: 3,
          particleStyle: "aurora",
          particleIntensity: 1.45,
          moodNote: "A luminous symphony of starlight illuminates the whole forest!"
        }
      ]
    }
  ];

  // src/ui/StudioUI.ts
  var StudioUI = class {
    audio;
    scene;
    screen = "title";
    phase = "order";
    roundIndex = 0;
    score = 0;
    stars = 0;
    roundMistakes = 0;
    paintedWords = [];
    activeWord = null;
    // Phase 1 state
    slotWords = [];
    lockedSlots = [];
    trayOrder = [];
    selectedWord = null;
    dragSession = null;
    feedbackTimer = null;
    checkTimer = null;
    // DOM elements
    topHud;
    storyRegion;
    paletteDock;
    titleOverlay;
    completeOverlay;
    startBtn;
    playAgainBtn;
    muteBtn;
    roundPill;
    phasePill;
    scorePill;
    storyCard;
    storyCaption;
    targetMeter;
    feedbackBanner;
    stripLeftLabel;
    stripRightLabel;
    stripInstruction;
    gradientStrip;
    swatchTray;
    finalScoreEl;
    finalStarsEl;
    finalScenesEl;
    galleryGridEl;
    constructor(audio, scene) {
      this.audio = audio;
      this.scene = scene;
      this.bindElements();
      this.bindGlobalEvents();
      this.updateMuteButton();
    }
    bindElements() {
      this.topHud = document.getElementById("top-hud");
      this.storyRegion = document.getElementById("story-region");
      this.paletteDock = document.getElementById("palette-dock");
      this.titleOverlay = document.getElementById("title-overlay");
      this.completeOverlay = document.getElementById("complete-overlay");
      this.startBtn = document.getElementById("start-btn");
      this.playAgainBtn = document.getElementById("play-again-btn");
      this.muteBtn = document.getElementById("mute-btn");
      this.roundPill = document.getElementById("round-pill");
      this.phasePill = document.getElementById("phase-pill");
      this.scorePill = document.getElementById("score-pill");
      this.storyCard = document.getElementById("story-card");
      this.storyCaption = document.getElementById("story-caption");
      this.targetMeter = document.getElementById("target-meter");
      this.feedbackBanner = document.getElementById("feedback-banner");
      this.stripLeftLabel = document.getElementById("strip-left-label");
      this.stripRightLabel = document.getElementById("strip-right-label");
      this.stripInstruction = document.getElementById("strip-instruction");
      this.gradientStrip = document.getElementById("gradient-strip");
      this.swatchTray = document.getElementById("swatch-tray");
      this.finalScoreEl = document.getElementById("final-score");
      this.finalStarsEl = document.getElementById("final-stars");
      this.finalScenesEl = document.getElementById("final-scenes");
      this.galleryGridEl = document.getElementById("gallery-grid");
    }
    bindGlobalEvents() {
      this.startBtn.addEventListener("click", () => this.startGame());
      this.playAgainBtn.addEventListener("click", () => this.startGame());
      this.muteBtn.addEventListener("click", () => {
        this.audio.toggleMute();
        this.updateMuteButton();
      });
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay && !this.startBtn.disabled) {
          this.startGame();
        }
      });
      window.addEventListener("keydown", (e) => {
        if (this.screen === "title" && !this.startBtn.disabled && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startGame();
        } else if (this.screen === "playing" && this.phase === "painted" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.advanceRound();
        } else if (this.screen === "gameover" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startGame();
        }
      });
      window.addEventListener("pointermove", (e) => this.onPointerMove(e));
      window.addEventListener("pointerup", (e) => this.onPointerUp(e));
      window.addEventListener("pointercancel", () => this.cancelDrag());
    }
    markSceneReady() {
      this.startBtn.disabled = false;
      this.startBtn.textContent = "Start Painting";
    }
    updateMuteButton() {
      const muted = this.audio.isMuted();
      this.muteBtn.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      this.muteBtn.setAttribute("aria-label", muted ? "Unmute Audio" : "Mute Audio");
    }
    startGame() {
      if (this.startBtn.disabled) return;
      this.audio.unlockAndStartBgm();
      this.audio.playChime();
      this.screen = "playing";
      this.roundIndex = 0;
      this.score = 0;
      this.stars = 0;
      this.paintedWords = [];
      this.activeWord = null;
      this.titleOverlay.classList.add("hud-hidden");
      this.completeOverlay.classList.add("hud-hidden");
      this.topHud.classList.remove("hud-hidden");
      this.storyRegion.classList.remove("hud-hidden");
      this.paletteDock.classList.remove("hud-hidden");
      this.loadRound(0);
    }
    getCurrentRound() {
      return STORY_ROUNDS[Math.min(this.roundIndex, STORY_ROUNDS.length - 1)];
    }
    getSwatchByWord(round, word) {
      return round.swatches.find((s) => s.word === word);
    }
    loadRound(index) {
      if (this.checkTimer !== null) {
        window.clearTimeout(this.checkTimer);
        this.checkTimer = null;
      }
      this.roundIndex = index;
      this.phase = "order";
      this.roundMistakes = 0;
      this.selectedWord = null;
      this.activeWord = null;
      const round = this.getCurrentRound();
      this.slotWords = new Array(round.swatches.length).fill(null);
      this.lockedSlots = new Array(round.swatches.length).fill(false);
      this.trayOrder = this.shuffleSwatches(round.swatches.map((s) => s.word));
      this.scene.resetToCalmTwilight();
      this.hideFeedback();
      this.renderAll();
    }
    shuffleSwatches(words) {
      const arr = [...words];
      for (let attempt = 0; attempt < 6; attempt++) {
        for (let i = arr.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        if (arr.some((w, idx) => w !== words[idx])) {
          return arr;
        }
      }
      [arr[0], arr[arr.length - 1]] = [arr[arr.length - 1], arr[0]];
      return arr;
    }
    renderAll() {
      const round = this.getCurrentRound();
      this.roundPill.textContent = `Scene ${this.roundIndex + 1} / ${STORY_ROUNDS.length}`;
      this.scorePill.textContent = `\u2605 ${this.stars}  \u2022  ${this.score}`;
      if (this.phase === "order") {
        this.phasePill.textContent = "Step 1: Order Swatches";
        this.stripInstruction.textContent = "Drag or tap swatches to order them from mild to intense";
      } else if (this.phase === "brush") {
        this.phasePill.textContent = "Step 2: Brush the Shade";
        this.stripInstruction.textContent = "Tap or drag the matching shade into the story!";
      } else {
        this.phasePill.textContent = "Scene Painted!";
        this.stripInstruction.textContent = "Beautiful brushwork! Admire the twilight transformation.";
      }
      this.stripLeftLabel.textContent = `\u2190 ${round.leftLabel}`;
      this.stripRightLabel.textContent = `${round.rightLabel} \u2192`;
      this.renderStoryCaption(round);
      this.renderGradientStrip(round);
      this.renderSwatchTray(round);
    }
    renderStoryCaption(round) {
      const targetSwatch = round.swatches[round.targetIndex];
      const isPainted = this.phase === "painted";
      this.storyCard.classList.toggle("drop-ready", this.phase === "brush");
      this.storyCaption.innerHTML = "";
      this.storyCaption.appendChild(document.createTextNode(round.captionBefore));
      const blank = document.createElement("span");
      blank.id = "caption-blank";
      blank.className = "caption-blank";
      if (isPainted) {
        blank.classList.add("filled");
        blank.style.background = targetSwatch.color;
        blank.textContent = targetSwatch.word;
      } else {
        blank.textContent = this.phase === "brush" ? "paint shade" : "___";
        if (this.phase === "brush") {
          blank.classList.add("phase2-pulse");
        }
      }
      this.storyCaption.appendChild(blank);
      this.storyCaption.appendChild(document.createTextNode(round.captionAfter));
      this.targetMeter.innerHTML = "";
      const label = document.createElement("span");
      label.textContent = `Target Intensity: ${round.targetLabel} (${round.targetIndex + 1}/${round.swatches.length})`;
      this.targetMeter.appendChild(label);
      const pips = document.createElement("span");
      pips.className = "intensity-pips";
      round.swatches.forEach((sw, idx) => {
        const pip = document.createElement("span");
        pip.className = "intensity-pip";
        if (idx <= round.targetIndex) {
          pip.classList.add("active");
          pip.style.background = sw.color;
        }
        pips.appendChild(pip);
      });
      this.targetMeter.appendChild(pips);
    }
    renderGradientStrip(round) {
      const count = round.swatches.length;
      this.gradientStrip.style.background = round.gradientCss;
      this.gradientStrip.style.gridTemplateColumns = `repeat(${count}, minmax(0, 1fr))`;
      this.gradientStrip.classList.toggle("ordered-glow", this.phase !== "order");
      this.gradientStrip.innerHTML = "";
      for (let i = 0; i < count; i++) {
        const slot = document.createElement("div");
        slot.className = "strip-slot";
        slot.dataset.slotIndex = String(i);
        const word = this.slotWords[i];
        if (word) {
          slot.classList.add("slot-filled");
          if (this.lockedSlots[i]) {
            slot.classList.add("slot-locked");
          }
          const sw = this.getSwatchByWord(round, word);
          const chip = this.createSwatchChip(sw, true, i);
          slot.appendChild(chip);
        } else {
          const ph = document.createElement("span");
          ph.className = "slot-placeholder";
          ph.textContent = `${i + 1}`;
          slot.appendChild(ph);
        }
        slot.addEventListener("click", () => {
          if (this.phase === "order" && this.selectedWord && !this.lockedSlots[i]) {
            this.placeWordInSlot(this.selectedWord, i);
          }
        });
        this.gradientStrip.appendChild(slot);
      }
    }
    renderSwatchTray(round) {
      this.swatchTray.innerHTML = "";
      if (this.phase === "order") {
        const placedSet = new Set(this.slotWords.filter((w) => w !== null));
        for (const word of this.trayOrder) {
          if (placedSet.has(word)) continue;
          const sw = this.getSwatchByWord(round, word);
          const chip = this.createSwatchChip(sw, false, -1);
          this.swatchTray.appendChild(chip);
        }
      } else if (this.phase === "brush") {
        const hint = document.createElement("div");
        hint.style.fontSize = "14px";
        hint.style.fontWeight = "700";
        hint.style.color = "#4a3566";
        hint.textContent = `Brush the "${round.targetLabel}" word from the color strip above into the story!`;
        this.swatchTray.appendChild(hint);
      } else {
        const nextBtn = document.createElement("button");
        nextBtn.type = "button";
        nextBtn.id = "next-scene-btn";
        nextBtn.className = "primary-btn";
        const isLast = this.roundIndex >= STORY_ROUNDS.length - 1;
        nextBtn.textContent = isLast ? "See Studio Gallery \u2192" : "Next Scene \u2192";
        nextBtn.addEventListener("click", () => this.advanceRound());
        this.swatchTray.appendChild(nextBtn);
      }
    }
    createSwatchChip(swatch, inSlot, slotIndex) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "swatch-chip";
      chip.dataset.word = swatch.word;
      if (inSlot) {
        chip.classList.add("in-slot");
      }
      if (this.phase === "order" && this.selectedWord === swatch.word) {
        chip.classList.add("selected");
      }
      if (this.phase === "brush") {
        chip.classList.add("phase2-selectable");
      }
      if (this.phase === "painted" && swatch.word === this.getCurrentRound().swatches[this.getCurrentRound().targetIndex].word) {
        chip.classList.add("target-painted");
      }
      const dab = document.createElement("span");
      dab.className = "swatch-dab";
      dab.style.background = swatch.color;
      chip.appendChild(dab);
      const text = document.createElement("span");
      text.textContent = swatch.word;
      chip.appendChild(text);
      chip.addEventListener("pointerdown", (e) => {
        if (this.phase === "painted") return;
        if (this.phase === "order" && inSlot && this.lockedSlots[slotIndex]) return;
        e.preventDefault();
        this.audio.unlockAndStartBgm();
        this.dragSession = {
          source: this.phase === "brush" ? "phase2" : inSlot ? "slot" : "tray",
          word: swatch.word,
          fromSlotIndex: slotIndex,
          startX: e.clientX,
          startY: e.clientY,
          moved: false,
          ghost: null
        };
      });
      return chip;
    }
    onPointerMove(e) {
      if (!this.dragSession) return;
      const dx = e.clientX - this.dragSession.startX;
      const dy = e.clientY - this.dragSession.startY;
      if (!this.dragSession.moved && Math.hypot(dx, dy) > 8) {
        this.dragSession.moved = true;
        this.createDragGhost(this.dragSession.word, e.clientX, e.clientY);
      }
      if (this.dragSession.ghost) {
        this.dragSession.ghost.style.left = `${e.clientX}px`;
        this.dragSession.ghost.style.top = `${e.clientY}px`;
        this.highlightDropTarget(e.clientX, e.clientY);
      }
    }
    onPointerUp(e) {
      if (!this.dragSession) return;
      const session = this.dragSession;
      this.dragSession = null;
      if (session.ghost) {
        session.ghost.remove();
      }
      this.clearDropHighlights();
      if (!session.moved) {
        this.handleChipTap(session.word, session.source, session.fromSlotIndex);
        return;
      }
      if (session.source === "phase2") {
        const storyRect = this.storyCard.getBoundingClientRect();
        const dockRect = this.paletteDock.getBoundingClientRect();
        if (e.clientX >= storyRect.left - 30 && e.clientX <= storyRect.right + 30 && e.clientY >= storyRect.top - 30 && e.clientY <= storyRect.bottom + 40 || e.clientY < dockRect.top - 10) {
          this.attemptBrushWord(session.word);
        }
        return;
      }
      const slots = this.gradientStrip.querySelectorAll(".strip-slot");
      let droppedSlot = -1;
      slots.forEach((slotEl) => {
        const rect = slotEl.getBoundingClientRect();
        if (e.clientX >= rect.left - 8 && e.clientX <= rect.right + 8 && e.clientY >= rect.top - 14 && e.clientY <= rect.bottom + 14) {
          droppedSlot = Number(slotEl.dataset.slotIndex);
        }
      });
      if (droppedSlot >= 0 && !this.lockedSlots[droppedSlot]) {
        this.placeWordInSlot(session.word, droppedSlot);
      } else if (session.source === "slot" && session.fromSlotIndex >= 0) {
        this.slotWords[session.fromSlotIndex] = null;
        this.audio.playPlace();
        this.renderAll();
      }
    }
    cancelDrag() {
      if (this.dragSession?.ghost) {
        this.dragSession.ghost.remove();
      }
      this.dragSession = null;
      this.clearDropHighlights();
    }
    createDragGhost(word, x, y) {
      const round = this.getCurrentRound();
      const sw = this.getSwatchByWord(round, word);
      if (!sw || !this.dragSession) return;
      const ghost = document.createElement("div");
      ghost.className = "swatch-chip drag-ghost";
      ghost.style.left = `${x}px`;
      ghost.style.top = `${y}px`;
      const dab = document.createElement("span");
      dab.className = "swatch-dab";
      dab.style.background = sw.color;
      ghost.appendChild(dab);
      const txt = document.createElement("span");
      txt.textContent = sw.word;
      ghost.appendChild(txt);
      document.body.appendChild(ghost);
      this.dragSession.ghost = ghost;
    }
    highlightDropTarget(x, y) {
      this.clearDropHighlights();
      if (!this.dragSession) return;
      if (this.dragSession.source === "phase2") {
        return;
      }
      const slots = this.gradientStrip.querySelectorAll(".strip-slot");
      slots.forEach((slotEl) => {
        const idx = Number(slotEl.dataset.slotIndex);
        if (this.lockedSlots[idx]) return;
        const rect = slotEl.getBoundingClientRect();
        if (x >= rect.left - 8 && x <= rect.right + 8 && y >= rect.top - 14 && y <= rect.bottom + 14) {
          slotEl.classList.add("slot-hover");
        }
      });
    }
    clearDropHighlights() {
      this.gradientStrip.querySelectorAll(".slot-hover").forEach((el) => el.classList.remove("slot-hover"));
    }
    handleChipTap(word, source, fromSlotIndex) {
      if (this.phase === "brush" || source === "phase2") {
        this.attemptBrushWord(word);
        return;
      }
      if (source === "tray") {
        if (this.selectedWord === word) {
          const firstEmpty = this.slotWords.findIndex((w) => w === null);
          if (firstEmpty >= 0) {
            this.placeWordInSlot(word, firstEmpty);
            return;
          }
          this.selectedWord = null;
        } else {
          this.selectedWord = word;
          this.audio.playPlace();
        }
        this.renderAll();
      } else if (source === "slot" && fromSlotIndex >= 0 && !this.lockedSlots[fromSlotIndex]) {
        if (this.selectedWord && this.selectedWord !== word) {
          this.placeWordInSlot(this.selectedWord, fromSlotIndex);
        } else {
          this.slotWords[fromSlotIndex] = null;
          this.selectedWord = null;
          this.audio.playPlace();
          this.renderAll();
        }
      }
    }
    placeWordInSlot(word, targetSlot) {
      if (this.phase !== "order" || this.lockedSlots[targetSlot]) return;
      const prevIdx = this.slotWords.indexOf(word);
      const existingInTarget = this.slotWords[targetSlot];
      if (prevIdx >= 0) {
        this.slotWords[prevIdx] = existingInTarget;
      }
      this.slotWords[targetSlot] = word;
      this.selectedWord = null;
      this.audio.playPlace();
      const round = this.getCurrentRound();
      const sw = this.getSwatchByWord(round, word);
      if (sw) {
        this.scene.previewSwatch(sw);
      }
      this.renderAll();
      if (this.slotWords.every((w) => w !== null)) {
        if (this.checkTimer !== null) window.clearTimeout(this.checkTimer);
        this.checkTimer = window.setTimeout(() => {
          this.checkTimer = null;
          this.validateOrder();
        }, 300);
      }
    }
    validateOrder() {
      if (this.phase !== "order") return;
      const round = this.getCurrentRound();
      let allCorrect = true;
      const wrongWords = [];
      for (let i = 0; i < round.swatches.length; i++) {
        if (this.slotWords[i] === round.swatches[i].word) {
          this.lockedSlots[i] = true;
        } else {
          allCorrect = false;
          if (this.slotWords[i]) wrongWords.push(this.slotWords[i]);
          this.slotWords[i] = null;
        }
      }
      if (allCorrect) {
        this.phase = "brush";
        this.stars += 1;
        this.score += this.roundMistakes === 0 ? 100 : 70;
        this.audio.playChime();
        this.showFeedback("Lovely gradient! Now brush the matching shade into the story.", "success");
        this.renderAll();
      } else {
        this.roundMistakes += 1;
        this.audio.playNudge();
        this.showFeedback(
          `Almost! ${wrongWords.length === 1 ? "One swatch shifted" : "Some swatches shifted"} \u2014 order from mildest to strongest.`,
          "nudge"
        );
        this.renderAll();
        this.swatchTray.querySelectorAll(".swatch-chip").forEach((el) => {
          el.classList.add("wiggle");
        });
      }
    }
    attemptBrushWord(word) {
      if (this.phase !== "brush") return;
      const round = this.getCurrentRound();
      const chosenIdx = round.swatches.findIndex((s) => s.word === word);
      if (chosenIdx < 0) return;
      const chosen = round.swatches[chosenIdx];
      this.activeWord = chosen.word;
      if (chosenIdx === round.targetIndex) {
        this.phase = "painted";
        const roundBonus = this.roundMistakes === 0 ? 2 : 1;
        this.stars += roundBonus;
        this.score += this.roundMistakes === 0 ? 150 : 100;
        this.paintedWords.push(chosen.word);
        this.audio.playBrush();
        window.setTimeout(() => this.audio.playComplete(), 160);
        this.scene.paintShade(chosen, true);
        this.showFeedback(`"${chosen.word}" \u2014 ${chosen.moodNote}`, "success");
        this.renderAll();
      } else {
        this.roundMistakes += 1;
        this.audio.playBrush();
        window.setTimeout(() => this.audio.playNudge(), 140);
        this.scene.paintShade(chosen, false);
        const directionHint = chosenIdx < round.targetIndex ? `"${chosen.word}" is a bit too mild! Try a stronger shade to the right \u2192` : `"${chosen.word}" is a bit too intense! Try a softer shade to the left \u2190`;
        this.showFeedback(directionHint, "nudge");
        const chipEl = this.gradientStrip.querySelector(`[data-word="${word}"]`);
        if (chipEl) {
          chipEl.classList.remove("wiggle");
          void chipEl.offsetWidth;
          chipEl.classList.add("wiggle");
        }
      }
    }
    advanceRound() {
      this.audio.playPlace();
      if (this.roundIndex + 1 < STORY_ROUNDS.length) {
        this.loadRound(this.roundIndex + 1);
      } else {
        this.showCompletionScreen();
      }
    }
    showCompletionScreen() {
      this.screen = "gameover";
      this.audio.playFanfare();
      this.topHud.classList.add("hud-hidden");
      this.storyRegion.classList.add("hud-hidden");
      this.paletteDock.classList.add("hud-hidden");
      this.completeOverlay.classList.remove("hud-hidden");
      this.finalScoreEl.textContent = String(this.score);
      this.finalStarsEl.textContent = `${this.stars} / ${STORY_ROUNDS.length * 3}`;
      this.finalScenesEl.textContent = `${STORY_ROUNDS.length} / ${STORY_ROUNDS.length}`;
      this.galleryGridEl.innerHTML = "";
      STORY_ROUNDS.forEach((r) => {
        const sw = r.swatches[r.targetIndex];
        const tag = document.createElement("span");
        tag.className = "gallery-tag";
        tag.style.background = sw.color;
        tag.textContent = sw.word;
        this.galleryGridEl.appendChild(tag);
      });
    }
    showFeedback(message, kind) {
      if (this.feedbackTimer !== null) {
        window.clearTimeout(this.feedbackTimer);
        this.feedbackTimer = null;
      }
      this.feedbackBanner.textContent = message;
      this.feedbackBanner.className = `feedback-banner visible ${kind}`;
    }
    hideFeedback() {
      if (this.feedbackTimer !== null) {
        window.clearTimeout(this.feedbackTimer);
        this.feedbackTimer = null;
      }
      this.feedbackBanner.textContent = "";
      this.feedbackBanner.className = "feedback-banner";
    }
    getStateSnapshot() {
      return {
        screen: this.screen,
        phase: this.phase,
        roundIndex: this.roundIndex,
        totalRounds: STORY_ROUNDS.length,
        score: this.score,
        stars: this.stars,
        lives: 3,
        paintedWords: [...this.paintedWords],
        player: {
          foxFrame: this.scene.getFoxFrame(),
          activeWord: this.activeWord
        }
      };
    }
  };

  // src/main.ts
  async function bootstrap() {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => window.setTimeout(resolve, 1200))
      ]);
    } catch {
    }
    const audio = new StudioAudio();
    void audio.preload();
    const studioScene = new StudioScene();
    const ui = new StudioUI(audio, studioScene);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "phaser-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#1d1b33",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        powerPreference: "high-performance"
      },
      scene: [studioScene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    studioScene.setOnReady(() => {
      ui.markSceneReady();
    });
    const handle = {
      get state() {
        return ui.getStateSnapshot();
      },
      sim(seconds) {
        studioScene.simStep(seconds);
      },
      pause() {
        game.scene.pause("StudioScene");
      },
      resume() {
        game.scene.resume("StudioScene");
      }
    };
    window.game = handle;
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUxiWXV5Zi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9TdHVkaW9TY2VuZS50cyIsICIuLi9zcmMvZGF0YS9yb3VuZHMudHMiLCAiLi4vc3JjL3VpL1N0dWRpb1VJLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFN0dWRpb0F1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBTdHVkaW9TY2VuZSB9IGZyb20gJy4vc2NlbmVzL1N0dWRpb1NjZW5lJztcbmltcG9ydCB7IFN0dWRpb1VJIH0gZnJvbSAnLi91aS9TdHVkaW9VSSc7XG5pbXBvcnQgdHlwZSB7IEdhbWVIYW5kbGUgfSBmcm9tICcuL3R5cGVzJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdHN0cmFwKCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGJyaWVmbHkgZm9yIG9mZmxpbmUgQGZvbnQtZmFjZSBmb250cyBzbyB0eXBvZ3JhcGh5IHJlbmRlcnMgY3Jpc3BseVxuICB0cnkge1xuICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgIG5ldyBQcm9taXNlKChyZXNvbHZlKSA9PiB3aW5kb3cuc2V0VGltZW91dChyZXNvbHZlLCAxMjAwKSksXG4gICAgXSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFByb2NlZWQgY2xlYW5seSBpZiBkb2N1bWVudC5mb250cyBpcyB1bmF2YWlsYWJsZVxuICB9XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgU3R1ZGlvQXVkaW8oKTtcbiAgdm9pZCBhdWRpby5wcmVsb2FkKCk7XG5cbiAgY29uc3Qgc3R1ZGlvU2NlbmUgPSBuZXcgU3R1ZGlvU2NlbmUoKTtcbiAgY29uc3QgdWkgPSBuZXcgU3R1ZGlvVUkoYXVkaW8sIHN0dWRpb1NjZW5lKTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdwaGFzZXItY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzFkMWIzMycsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICBwb3dlclByZWZlcmVuY2U6ICdoaWdoLXBlcmZvcm1hbmNlJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbc3R1ZGlvU2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIHN0dWRpb1NjZW5lLnNldE9uUmVhZHkoKCkgPT4ge1xuICAgIHVpLm1hcmtTY2VuZVJlYWR5KCk7XG4gIH0pO1xuXG4gIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gdWkuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgc3R1ZGlvU2NlbmUuc2ltU3RlcChzZWNvbmRzKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgZ2FtZS5zY2VuZS5wYXVzZSgnU3R1ZGlvU2NlbmUnKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGdhbWUuc2NlbmUucmVzdW1lKCdTdHVkaW9TY2VuZScpO1xuICAgIH0sXG4gIH07XG5cbiAgd2luZG93LmdhbWUgPSBoYW5kbGU7XG59XG5cbnZvaWQgYm9vdHN0cmFwKCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgU3R1ZGlvQXVkaW8ge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzYsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3N5bm9ueW1fc2hhZGVfc3R1ZGlvX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDAsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby90d2lsaWdodF9zdHVkaW9fYmdtLm1wMycsXG4gICAgICAgIHBsYWNlOiAnYXNzZXRzL2F1ZGlvL3NmeF9wbGFjZS53YXYnLFxuICAgICAgICBjaGltZTogJ2Fzc2V0cy9hdWRpby9zZnhfY2hpbWUud2F2JyxcbiAgICAgICAgYnJ1c2g6ICdhc3NldHMvYXVkaW8vc2Z4X2JydXNoLndhdicsXG4gICAgICAgIG51ZGdlOiAnYXNzZXRzL2F1ZGlvL3NmeF9udWRnZS53YXYnLFxuICAgICAgICBjb21wbGV0ZTogJ2Fzc2V0cy9hdWRpby9zZnhfY29tcGxldGUud2F2JyxcbiAgICAgICAgZmFuZmFyZTogJ2Fzc2V0cy9hdWRpby9zZnhfZmFuZmFyZS53YXYnLFxuICAgICAgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgbG9hZCBpc3N1ZXMgaW4gcmVzdHJpY3RlZC9oZWFkbGVzcyBlbnZpcm9ubWVudHNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlQbGFjZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3BsYWNlJywgeyB2b2x1bWU6IDAuNywgaml0dGVyOiAwLjA1IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlDaGltZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NoaW1lJywgeyB2b2x1bWU6IDAuNzUgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUJydXNoKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnYnJ1c2gnLCB7IHZvbHVtZTogMC44NSwgaml0dGVyOiAwLjA0IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlOdWRnZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ251ZGdlJywgeyB2b2x1bWU6IDAuNjUgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNvbXBsZXRlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY29tcGxldGUnLCB7IHZvbHVtZTogMC44IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlGYW5mYXJlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnZmFuZmFyZScsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB0eXBlIHsgRm94RnJhbWUsIFBhcnRpY2xlU3R5bGUsIFN5bm9ueW1Td2F0Y2ggfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBNb29kU3RhdGUge1xuICBza3lUaW50OiBudW1iZXI7XG4gIHdhc2hBbHBoYTogbnVtYmVyO1xuICBnbG93Q29sb3I6IG51bWJlcjtcbiAgZm94RnJhbWU6IEZveEZyYW1lO1xuICBwYXJ0aWNsZVN0eWxlOiBQYXJ0aWNsZVN0eWxlO1xuICBwYXJ0aWNsZUludGVuc2l0eTogbnVtYmVyO1xufVxuXG5jb25zdCBERUZBVUxUX01PT0Q6IE1vb2RTdGF0ZSA9IHtcbiAgc2t5VGludDogMHg3ZTZiYjUsXG4gIHdhc2hBbHBoYTogMC4xLFxuICBnbG93Q29sb3I6IDB4ZmZkZjllLFxuICBmb3hGcmFtZTogMCxcbiAgcGFydGljbGVTdHlsZTogJ2ZpcmVmbGllcycsXG4gIHBhcnRpY2xlSW50ZW5zaXR5OiAwLjUsXG59O1xuXG5pbnRlcmZhY2UgQW1iaWVudFBhcnRpY2xlIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG4gIGJhc2VTY2FsZTogbnVtYmVyO1xuICBiYXNlQWxwaGE6IG51bWJlcjtcbiAgcm90U3BlZWQ6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFN0dWRpb1NjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBiZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB3YXNoUmVjdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgbGFudGVybkdsb3chOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZm94SGFsbyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBmb3ghOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIGJydXNoITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHBhcnRpY2xlczogQW1iaWVudFBhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBzcGxhc2hQYXJ0aWNsZXM6IHtcbiAgICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgICB2eDogbnVtYmVyO1xuICAgIHZ5OiBudW1iZXI7XG4gICAgbGlmZTogbnVtYmVyO1xuICAgIG1heExpZmU6IG51bWJlcjtcbiAgfVtdID0gW107XG5cbiAgcHJpdmF0ZSBjdXJyZW50TW9vZDogTW9vZFN0YXRlID0geyAuLi5ERUZBVUxUX01PT0QgfTtcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSBmb3hCYXNlWSA9IDA7XG4gIHByaXZhdGUgZm94QmFzZVNjYWxlID0gMC41O1xuICBwcml2YXRlIGZveEFuaW1Nb2RlOiAnaWRsZScgfCAnaGFwcHknIHwgJ3NoaXZlcicgfCAnZWNzdGF0aWMnID0gJ2lkbGUnO1xuICBwcml2YXRlIGZveEJvdW5jZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBicnVzaFN3ZWVwUHJvZ3Jlc3MgPSAtMTtcbiAgcHJpdmF0ZSBicnVzaENvbG9yID0gMHhmMGMyNmU7XG5cbiAgcHJpdmF0ZSBvblJlYWR5Q2FsbGJhY2s/OiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdTdHVkaW9TY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgc2V0T25SZWFkeShjYjogKCkgPT4gdm9pZCk6IHZvaWQge1xuICAgIHRoaXMub25SZWFkeUNhbGxiYWNrID0gY2I7XG4gICAgaWYgKHRoaXMuc2NlbmU/LmlzQWN0aXZlKCkgJiYgdGhpcy5mb3gpIHtcbiAgICAgIGNiKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0d2lsaWdodF9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvdHdpbGlnaHRfc3R1ZGlvX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnZm94X3NoZWV0JywgJ2Fzc2V0cy9zcHJpdGVzL2ZveF9leHByZXNzaW9uc180eDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3dhdGVyY29sb3JfYnJ1c2gnLCAnYXNzZXRzL3Nwcml0ZXMvd2F0ZXJjb2xvcl9icnVzaC5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcbiAgICB0aGlzLmN1cnJlbnRNb29kID0geyAuLi5ERUZBVUxUX01PT0QgfTtcbiAgICB0aGlzLnBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMuc3BsYXNoUGFydGljbGVzID0gW107XG4gICAgdGhpcy5mb3hBbmltTW9kZSA9ICdpZGxlJztcbiAgICB0aGlzLmJydXNoU3dlZXBQcm9ncmVzcyA9IC0xO1xuXG4gICAgdGhpcy5lbnN1cmVQcm9jZWR1cmFsVGV4dHVyZXMoKTtcblxuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIC8vIEZ1bGwtYmxlZWQgdHdpbGlnaHQgd2F0ZXJjb2xvciBiYWNrZ3JvdW5kXG4gICAgdGhpcy5iZyA9IHRoaXMuYWRkLmltYWdlKHcgLyAyLCBoIC8gMiwgJ3R3aWxpZ2h0X2JnJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIER5bmFtaWMgdHdpbGlnaHQgd2F0ZXJjb2xvciBsaWdodGluZyB3YXNoXG4gICAgdGhpcy53YXNoUmVjdCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKHcgLyAyLCBoIC8gMiwgdywgaCwgdGhpcy5jdXJyZW50TW9vZC5za3lUaW50LCB0aGlzLmN1cnJlbnRNb29kLndhc2hBbHBoYSlcbiAgICAgIC5zZXREZXB0aCgyKVxuICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5NVUxUSVBMWSk7XG5cbiAgICAvLyBXYXJtIGFtYmllbnQgZ2xvdyBvdmVyIGhhbmdpbmcgbGFudGVybiBvbiBsZWZ0XG4gICAgdGhpcy5sYW50ZXJuR2xvdyA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UodyAqIDAuMTYsIGggKiAwLjUsICdzb2Z0X2dsb3cnKVxuICAgICAgLnNldFRpbnQoMHhmZmQyN2EpXG4gICAgICAuc2V0QWxwaGEoMC40NSlcbiAgICAgIC5zZXREZXB0aCgzKVxuICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpO1xuXG4gICAgLy8gU29mdCBwYXN0ZWwgaGFsbyBiZWhpbmQgdGhlIGZveCB0aGF0IHJlZmxlY3RzIHRoZSBwYWludGVkIHNoYWRlXG4gICAgdGhpcy5mb3hIYWxvID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSh3ICogMC41LCBoICogMC41OCwgJ3NvZnRfZ2xvdycpXG4gICAgICAuc2V0VGludCh0aGlzLmN1cnJlbnRNb29kLmdsb3dDb2xvcilcbiAgICAgIC5zZXRBbHBoYSgwLjMyKVxuICAgICAgLnNldERlcHRoKDQpXG4gICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERCk7XG5cbiAgICAvLyBDb3p5IGZvcmVzdCBmb3ggY29sb3Jpc3RcbiAgICB0aGlzLmZveCA9IHRoaXMuYWRkXG4gICAgICAuc3ByaXRlKHcgKiAwLjUsIGggKiAwLjYsICdmb3hfc2hlZXQnLCAwKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuODUpXG4gICAgICAuc2V0RGVwdGgoNik7XG5cbiAgICAvLyBTd2VlcGluZyB3YXRlcmNvbG9yIGJydXNoIChoaWRkZW4gdW50aWwgcGFpbnRpbmcpXG4gICAgdGhpcy5icnVzaCA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoLTIwMCwgLTIwMCwgJ3dhdGVyY29sb3JfYnJ1c2gnKVxuICAgICAgLnNldE9yaWdpbigwLjg1LCAwLjg1KVxuICAgICAgLnNldERlcHRoKDEyKVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gQW1iaWVudCBwYXJ0aWNsZSBwb29sICg0NCBzb2Z0IHBhcnRpY2xlcylcbiAgICB0aGlzLmNyZWF0ZUFtYmllbnRQYXJ0aWNsZXMoNDQpO1xuICAgIHRoaXMuYXBwbHlNb29kVG9QYXJ0aWNsZXMoKTtcblxuICAgIHRoaXMubGF5b3V0KHcsIGgpO1xuXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICAgIHRoaXMucmVzaXplSGFuZGxlciA9IHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgICB0aGlzLnNwbGFzaFBhcnRpY2xlcyA9IFtdO1xuICAgIH0pO1xuXG4gICAgaWYgKHRoaXMub25SZWFkeUNhbGxiYWNrKSB7XG4gICAgICB0aGlzLm9uUmVhZHlDYWxsYmFjaygpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZW5zdXJlUHJvY2VkdXJhbFRleHR1cmVzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3NvZnRfZ2xvdycpKSB7XG4gICAgICBjb25zdCB0ZXggPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygnc29mdF9nbG93JywgMTI4LCAxMjgpO1xuICAgICAgaWYgKHRleCkge1xuICAgICAgICBjb25zdCBjdHggPSB0ZXguZ2V0Q29udGV4dCgpO1xuICAgICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KDY0LCA2NCwgNCwgNjQsIDY0LCA2NCk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwyNTUsMjU1LDEpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuMzUsICdyZ2JhKDI1NSwyNTUsMjU1LDAuNDgpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1NSwyNTUsMjU1LDApJyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgICBjdHguZmlsbFJlY3QoMCwgMCwgMTI4LCAxMjgpO1xuICAgICAgICB0ZXgucmVmcmVzaCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3NvZnRfZG90JykpIHtcbiAgICAgIGNvbnN0IHRleCA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKCdzb2Z0X2RvdCcsIDMyLCAzMik7XG4gICAgICBpZiAodGV4KSB7XG4gICAgICAgIGNvbnN0IGN0eCA9IHRleC5nZXRDb250ZXh0KCk7XG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMTYsIDE2LCAyLCAxNiwgMTYsIDE2KTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LDI1NSwyNTUsMSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC42LCAncmdiYSgyNTUsMjU1LDI1NSwwLjY1KScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsMjU1LDI1NSwwKScpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIDMyLCAzMik7XG4gICAgICAgIHRleC5yZWZyZXNoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnc29mdF9zdHJlYWsnKSkge1xuICAgICAgY29uc3QgdGV4ID0gdGhpcy50ZXh0dXJlcy5jcmVhdGVDYW52YXMoJ3NvZnRfc3RyZWFrJywgNjQsIDE2KTtcbiAgICAgIGlmICh0ZXgpIHtcbiAgICAgICAgY29uc3QgY3R4ID0gdGV4LmdldENvbnRleHQoKTtcbiAgICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVMaW5lYXJHcmFkaWVudCgwLCA4LCA2NCwgOCk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwyNTUsMjU1LDApJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNSwgJ3JnYmEoMjU1LDI1NSwyNTUsMC44NSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LDI1NSwyNTUsMCknKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICAgIGN0eC5maWxsUmVjdCgwLCA0LCA2NCwgOCk7XG4gICAgICAgIHRleC5yZWZyZXNoKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVBbWJpZW50UGFydGljbGVzKGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoTWF0aC5yYW5kb20oKSAqIHcsIE1hdGgucmFuZG9tKCkgKiBoICogMC44NSwgJ3NvZnRfZG90JylcbiAgICAgICAgLnNldERlcHRoKDUpXG4gICAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKTtcbiAgICAgIHRoaXMucGFydGljbGVzLnB1c2goe1xuICAgICAgICBzcHJpdGUsXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxOCxcbiAgICAgICAgdnk6IC04IC0gTWF0aC5yYW5kb20oKSAqIDE0LFxuICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICBiYXNlU2NhbGU6IDAuMjUgKyBNYXRoLnJhbmRvbSgpICogMC40NSxcbiAgICAgICAgYmFzZUFscGhhOiAwLjM1ICsgTWF0aC5yYW5kb20oKSAqIDAuNDUsXG4gICAgICAgIHJvdFNwZWVkOiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxLjIsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxheW91dCh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZyB8fCAhdGhpcy5mb3gpIHJldHVybjtcblxuICAgIC8vIENvdmVyLXNjYWxlIGJhY2tncm91bmRcbiAgICBjb25zdCBzY2FsZVggPSB3aWR0aCAvIHRoaXMuYmcud2lkdGg7XG4gICAgY29uc3Qgc2NhbGVZID0gaGVpZ2h0IC8gdGhpcy5iZy5oZWlnaHQ7XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHNjYWxlWCwgc2NhbGVZKTtcbiAgICB0aGlzLmJnLnNldFBvc2l0aW9uKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMikuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICB0aGlzLndhc2hSZWN0LnNldFBvc2l0aW9uKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMikuc2V0U2l6ZSh3aWR0aCwgaGVpZ2h0KTtcblxuICAgIC8vIFBvc2l0aW9uIGxhbnRlcm4gZ2xvdyBvdmVyIGxlZnQgbGFudGVybiBpbiBiYWNrZ3JvdW5kIGFydFxuICAgIGNvbnN0IGJnTGVmdCA9IHdpZHRoIC8gMiAtICh0aGlzLmJnLndpZHRoICogYmdTY2FsZSkgLyAyO1xuICAgIGNvbnN0IGJnVG9wID0gaGVpZ2h0IC8gMiAtICh0aGlzLmJnLmhlaWdodCAqIGJnU2NhbGUpIC8gMjtcbiAgICB0aGlzLmxhbnRlcm5HbG93XG4gICAgICAuc2V0UG9zaXRpb24oYmdMZWZ0ICsgdGhpcy5iZy53aWR0aCAqIGJnU2NhbGUgKiAwLjE2NSwgYmdUb3AgKyB0aGlzLmJnLmhlaWdodCAqIGJnU2NhbGUgKiAwLjUyKVxuICAgICAgLnNldFNjYWxlKGJnU2NhbGUgKiAyLjEpO1xuXG4gICAgLy8gUG9zaXRpb24gZm94IGNvbWZvcnRhYmx5IGluIHRoZSBvcGVuIGNsZWFyaW5nIGJldHdlZW4gdG9wIHN0b3J5IHJpYmJvbiAmIGJvdHRvbSBwYWxldHRlIGRvY2tcbiAgICBjb25zdCBpc1Nob3J0TGFuZHNjYXBlID0gaGVpZ2h0IDwgNDYwO1xuICAgIGNvbnN0IGZveFRhcmdldEhlaWdodCA9IGlzU2hvcnRMYW5kc2NhcGVcbiAgICAgID8gTWF0aC5tYXgoOTYsIGhlaWdodCAqIDAuMzQpXG4gICAgICA6IE1hdGgubWluKDI2NSwgTWF0aC5tYXgoMTU1LCBoZWlnaHQgKiAwLjM0KSk7XG4gICAgdGhpcy5mb3hCYXNlU2NhbGUgPSBmb3hUYXJnZXRIZWlnaHQgLyAzNDA7XG4gICAgdGhpcy5mb3hCYXNlWSA9IGlzU2hvcnRMYW5kc2NhcGUgPyBoZWlnaHQgKiAwLjU2IDogaGVpZ2h0ICogMC42NDU7XG5cbiAgICB0aGlzLmZveC5zZXRQb3NpdGlvbih3aWR0aCAqIDAuNDgsIHRoaXMuZm94QmFzZVkpLnNldFNjYWxlKHRoaXMuZm94QmFzZVNjYWxlKTtcbiAgICB0aGlzLmZveEhhbG9cbiAgICAgIC5zZXRQb3NpdGlvbih3aWR0aCAqIDAuNDgsIHRoaXMuZm94QmFzZVkgLSBmb3hUYXJnZXRIZWlnaHQgKiAwLjM4KVxuICAgICAgLnNldFNjYWxlKHRoaXMuZm94QmFzZVNjYWxlICogMy44KTtcblxuICAgIHRoaXMuYnJ1c2guc2V0U2NhbGUoTWF0aC5tYXgoMC40NSwgdGhpcy5mb3hCYXNlU2NhbGUgKiAxLjEpKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldFRvQ2FsbVR3aWxpZ2h0KCk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudE1vb2QgPSB7IC4uLkRFRkFVTFRfTU9PRCB9O1xuICAgIHRoaXMuZm94QW5pbU1vZGUgPSAnaWRsZSc7XG4gICAgaWYgKHRoaXMuZm94KSB7XG4gICAgICB0aGlzLmZveC5zZXRGcmFtZSgwKTtcbiAgICB9XG4gICAgdGhpcy50d2VlbkxpZ2h0aW5nKERFRkFVTFRfTU9PRC5za3lUaW50LCBERUZBVUxUX01PT0Qud2FzaEFscGhhLCBERUZBVUxUX01PT0QuZ2xvd0NvbG9yLCA0MjApO1xuICAgIHRoaXMuYXBwbHlNb29kVG9QYXJ0aWNsZXMoKTtcbiAgfVxuXG4gIHB1YmxpYyBwcmV2aWV3U3dhdGNoKHN3YXRjaDogU3lub255bVN3YXRjaCk6IHZvaWQge1xuICAgIGNvbnN0IGdsb3dOdW0gPSBQaGFzZXIuRGlzcGxheS5Db2xvci5IZXhTdHJpbmdUb0NvbG9yKHN3YXRjaC5nbG93Q29sb3IpLmNvbG9yO1xuICAgIHRoaXMudHdlZW5MaWdodGluZyhzd2F0Y2guc2t5VGludCwgc3dhdGNoLndhc2hBbHBoYSAqIDAuNjUsIGdsb3dOdW0sIDI2MCk7XG4gICAgdGhpcy5zcGF3bldhdGVyY29sb3JTcGxhc2godGhpcy5mb3gueCwgdGhpcy5mb3gueSAtIDcwLCBnbG93TnVtLCA2KTtcbiAgfVxuXG4gIHB1YmxpYyBwYWludFNoYWRlKHN3YXRjaDogU3lub255bVN3YXRjaCwgaXNUYXJnZXQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBnbG93TnVtID0gUGhhc2VyLkRpc3BsYXkuQ29sb3IuSGV4U3RyaW5nVG9Db2xvcihzd2F0Y2guZ2xvd0NvbG9yKS5jb2xvcjtcbiAgICBjb25zdCBwYWludE51bSA9IFBoYXNlci5EaXNwbGF5LkNvbG9yLkhleFN0cmluZ1RvQ29sb3Ioc3dhdGNoLmNvbG9yKS5jb2xvcjtcblxuICAgIHRoaXMuY3VycmVudE1vb2QgPSB7XG4gICAgICBza3lUaW50OiBzd2F0Y2guc2t5VGludCxcbiAgICAgIHdhc2hBbHBoYTogc3dhdGNoLndhc2hBbHBoYSxcbiAgICAgIGdsb3dDb2xvcjogZ2xvd051bSxcbiAgICAgIGZveEZyYW1lOiBzd2F0Y2guZm94RnJhbWUsXG4gICAgICBwYXJ0aWNsZVN0eWxlOiBzd2F0Y2gucGFydGljbGVTdHlsZSxcbiAgICAgIHBhcnRpY2xlSW50ZW5zaXR5OiBzd2F0Y2gucGFydGljbGVJbnRlbnNpdHksXG4gICAgfTtcblxuICAgIHRoaXMuZm94LnNldEZyYW1lKHN3YXRjaC5mb3hGcmFtZSk7XG4gICAgdGhpcy5mb3hCb3VuY2VUaW1lciA9IDAuODU7XG4gICAgaWYgKHN3YXRjaC5mb3hGcmFtZSA9PT0gMykge1xuICAgICAgdGhpcy5mb3hBbmltTW9kZSA9ICdlY3N0YXRpYyc7XG4gICAgfSBlbHNlIGlmIChzd2F0Y2guZm94RnJhbWUgPT09IDIpIHtcbiAgICAgIHRoaXMuZm94QW5pbU1vZGUgPSAnc2hpdmVyJztcbiAgICB9IGVsc2UgaWYgKHN3YXRjaC5mb3hGcmFtZSA9PT0gMSkge1xuICAgICAgdGhpcy5mb3hBbmltTW9kZSA9ICdoYXBweSc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZm94QW5pbU1vZGUgPSAnaWRsZSc7XG4gICAgfVxuXG4gICAgdGhpcy50d2VlbkxpZ2h0aW5nKHN3YXRjaC5za3lUaW50LCBzd2F0Y2gud2FzaEFscGhhLCBnbG93TnVtLCA1MjApO1xuICAgIHRoaXMuYXBwbHlNb29kVG9QYXJ0aWNsZXMoKTtcblxuICAgIC8vIFRyaWdnZXIgd2F0ZXJjb2xvciBwYWludGJydXNoIHN3ZWVwIGFjcm9zcyB0aGUgc2NlbmVcbiAgICB0aGlzLmJydXNoQ29sb3IgPSBwYWludE51bTtcbiAgICB0aGlzLmJydXNoU3dlZXBQcm9ncmVzcyA9IDA7XG4gICAgdGhpcy5icnVzaC5zZXRWaXNpYmxlKHRydWUpO1xuXG4gICAgLy8gQnVyc3Qgb2Ygc29mdCBwYXN0ZWwgd2F0ZXJjb2xvciBwdWZmc1xuICAgIHRoaXMuc3Bhd25XYXRlcmNvbG9yU3BsYXNoKHRoaXMuZm94LngsIHRoaXMuZm94LnkgLSA4MCwgZ2xvd051bSwgaXNUYXJnZXQgPyAxOCA6IDkpO1xuICAgIGlmIChpc1RhcmdldCkge1xuICAgICAgdGhpcy5zcGF3bldhdGVyY29sb3JTcGxhc2godGhpcy5zY2FsZS53aWR0aCAqIDAuMzQsIHRoaXMuc2NhbGUuaGVpZ2h0ICogMC40NSwgcGFpbnROdW0sIDEwKTtcbiAgICAgIHRoaXMuc3Bhd25XYXRlcmNvbG9yU3BsYXNoKHRoaXMuc2NhbGUud2lkdGggKiAwLjY0LCB0aGlzLnNjYWxlLmhlaWdodCAqIDAuNDUsIGdsb3dOdW0sIDEwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHR3ZWVuTGlnaHRpbmcodGFyZ2V0VGludDogbnVtYmVyLCB0YXJnZXRBbHBoYTogbnVtYmVyLCB0YXJnZXRHbG93OiBudW1iZXIsIGR1cmF0aW9uOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMud2FzaFJlY3QgfHwgIXRoaXMuZm94SGFsbykgcmV0dXJuO1xuXG4gICAgY29uc3Qgc3RhcnRDb2xvciA9IFBoYXNlci5EaXNwbGF5LkNvbG9yLkludGVnZXJUb0NvbG9yKHRoaXMud2FzaFJlY3QuZmlsbENvbG9yKTtcbiAgICBjb25zdCBlbmRDb2xvciA9IFBoYXNlci5EaXNwbGF5LkNvbG9yLkludGVnZXJUb0NvbG9yKHRhcmdldFRpbnQpO1xuICAgIGNvbnN0IHN0YXJ0QWxwaGEgPSB0aGlzLndhc2hSZWN0LmZpbGxBbHBoYTtcblxuICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzLndhc2hSZWN0KTtcbiAgICB0aGlzLnR3ZWVucy5hZGRDb3VudGVyKHtcbiAgICAgIGZyb206IDAsXG4gICAgICB0bzogMTAwLFxuICAgICAgZHVyYXRpb24sXG4gICAgICBlYXNlOiAnU2luZS5lYXNlSW5PdXQnLFxuICAgICAgb25VcGRhdGU6ICh0d2VlbikgPT4ge1xuICAgICAgICBjb25zdCB2ID0gdHdlZW4uZ2V0VmFsdWUoKSA/PyAwO1xuICAgICAgICBjb25zdCBjID0gUGhhc2VyLkRpc3BsYXkuQ29sb3IuSW50ZXJwb2xhdGUuQ29sb3JXaXRoQ29sb3Ioc3RhcnRDb2xvciwgZW5kQ29sb3IsIDEwMCwgdik7XG4gICAgICAgIGNvbnN0IGNvbEludCA9IFBoYXNlci5EaXNwbGF5LkNvbG9yLkdldENvbG9yKGMuciwgYy5nLCBjLmIpO1xuICAgICAgICBjb25zdCBhID0gc3RhcnRBbHBoYSArICh0YXJnZXRBbHBoYSAtIHN0YXJ0QWxwaGEpICogKHYgLyAxMDApO1xuICAgICAgICB0aGlzLndhc2hSZWN0LnNldEZpbGxTdHlsZShjb2xJbnQsIGEpO1xuICAgICAgfSxcbiAgICB9KTtcblxuICAgIHRoaXMuZm94SGFsby5zZXRUaW50KHRhcmdldEdsb3cpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLmZveEhhbG8sXG4gICAgICBhbHBoYTogTWF0aC5taW4oMC42NSwgMC4yNSArIHRhcmdldEFscGhhICogMC45KSxcbiAgICAgIGR1cmF0aW9uLFxuICAgICAgZWFzZTogJ1NpbmUuZWFzZU91dCcsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5TW9vZFRvUGFydGljbGVzKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0eWxlID0gdGhpcy5jdXJyZW50TW9vZC5wYXJ0aWNsZVN0eWxlO1xuICAgIGNvbnN0IGludGVuc2l0eSA9IHRoaXMuY3VycmVudE1vb2QucGFydGljbGVJbnRlbnNpdHk7XG4gICAgY29uc3QgZ2xvdyA9IHRoaXMuY3VycmVudE1vb2QuZ2xvd0NvbG9yO1xuICAgIGNvbnN0IGFjdGl2ZUNvdW50ID0gTWF0aC5taW4odGhpcy5wYXJ0aWNsZXMubGVuZ3RoLCBNYXRoLm1heCgxMCwgTWF0aC5yb3VuZCh0aGlzLnBhcnRpY2xlcy5sZW5ndGggKiBNYXRoLm1pbigxLCBpbnRlbnNpdHkgKiAwLjc4KSkpKTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5wYXJ0aWNsZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIGNvbnN0IGFjdGl2ZSA9IGkgPCBhY3RpdmVDb3VudDtcbiAgICAgIHAuc3ByaXRlLnNldFZpc2libGUoYWN0aXZlKTtcbiAgICAgIGlmICghYWN0aXZlKSBjb250aW51ZTtcblxuICAgICAgaWYgKHN0eWxlID09PSAnd2luZCcgfHwgc3R5bGUgPT09ICdyYWluJykge1xuICAgICAgICBwLnNwcml0ZS5zZXRUZXh0dXJlKCdzb2Z0X3N0cmVhaycpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcC5zcHJpdGUuc2V0VGV4dHVyZSgnc29mdF9kb3QnKTtcbiAgICAgIH1cblxuICAgICAgcC5zcHJpdGUuc2V0VGludChnbG93KTtcblxuICAgICAgaWYgKHN0eWxlID09PSAncmFpbicpIHtcbiAgICAgICAgcC52eCA9IC00MCAqIGludGVuc2l0eTtcbiAgICAgICAgcC52eSA9ICgyMjAgKyBNYXRoLnJhbmRvbSgpICogMTQwKSAqIGludGVuc2l0eTtcbiAgICAgICAgcC5zcHJpdGUuc2V0Um90YXRpb24oMS4zOCk7XG4gICAgICAgIHAuYmFzZVNjYWxlID0gMC4zMiArIE1hdGgucmFuZG9tKCkgKiAwLjI1O1xuICAgICAgICBwLmJhc2VBbHBoYSA9IDAuMzUgKyBNYXRoLnJhbmRvbSgpICogMC4zNTtcbiAgICAgIH0gZWxzZSBpZiAoc3R5bGUgPT09ICd3aW5kJykge1xuICAgICAgICBwLnZ4ID0gKDExMCArIE1hdGgucmFuZG9tKCkgKiAxMzApICogaW50ZW5zaXR5O1xuICAgICAgICBwLnZ5ID0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjggKiBpbnRlbnNpdHk7XG4gICAgICAgIHAuc3ByaXRlLnNldFJvdGF0aW9uKDAuMDgpO1xuICAgICAgICBwLmJhc2VTY2FsZSA9IDAuNSArIE1hdGgucmFuZG9tKCkgKiAwLjU1O1xuICAgICAgICBwLmJhc2VBbHBoYSA9IDAuMjYgKyBNYXRoLnJhbmRvbSgpICogMC4zMjtcbiAgICAgIH0gZWxzZSBpZiAoc3R5bGUgPT09ICdmcm9zdCcpIHtcbiAgICAgICAgcC52eCA9IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDI0ICogaW50ZW5zaXR5O1xuICAgICAgICBwLnZ5ID0gKDIyICsgTWF0aC5yYW5kb20oKSAqIDM0KSAqIGludGVuc2l0eTtcbiAgICAgICAgcC5zcHJpdGUuc2V0Um90YXRpb24oMCk7XG4gICAgICAgIHAuYmFzZVNjYWxlID0gMC4yOCArIE1hdGgucmFuZG9tKCkgKiAwLjQyO1xuICAgICAgICBwLmJhc2VBbHBoYSA9IDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC40O1xuICAgICAgfSBlbHNlIGlmIChzdHlsZSA9PT0gJ2VtYmVycycpIHtcbiAgICAgICAgcC52eCA9IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDI2ICogaW50ZW5zaXR5O1xuICAgICAgICBwLnZ5ID0gLSgzNCArIE1hdGgucmFuZG9tKCkgKiA0OCkgKiBpbnRlbnNpdHk7XG4gICAgICAgIHAuc3ByaXRlLnNldFJvdGF0aW9uKDApO1xuICAgICAgICBwLmJhc2VTY2FsZSA9IDAuMjYgKyBNYXRoLnJhbmRvbSgpICogMC40NDtcbiAgICAgICAgcC5iYXNlQWxwaGEgPSAwLjUgKyBNYXRoLnJhbmRvbSgpICogMC40NTtcbiAgICAgIH0gZWxzZSBpZiAoc3R5bGUgPT09ICdzaGFkb3dzJykge1xuICAgICAgICBwLnZ4ID0gKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTQ7XG4gICAgICAgIHAudnkgPSAtOCAtIE1hdGgucmFuZG9tKCkgKiAxMjtcbiAgICAgICAgcC5zcHJpdGUuc2V0Um90YXRpb24oMCk7XG4gICAgICAgIHAuYmFzZVNjYWxlID0gMC4zNSArIE1hdGgucmFuZG9tKCkgKiAwLjU7XG4gICAgICAgIHAuYmFzZUFscGhhID0gMC4yNSArIE1hdGgucmFuZG9tKCkgKiAwLjI4O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gZmlyZWZsaWVzLCBzdGFyZHVzdCwgYXVyb3JhXG4gICAgICAgIHAudnggPSAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyNCAqIGludGVuc2l0eTtcbiAgICAgICAgcC52eSA9IC0oMTIgKyBNYXRoLnJhbmRvbSgpICogMjIpICogaW50ZW5zaXR5O1xuICAgICAgICBwLnNwcml0ZS5zZXRSb3RhdGlvbigwKTtcbiAgICAgICAgcC5iYXNlU2NhbGUgPSAoMC4zICsgTWF0aC5yYW5kb20oKSAqIDAuNSkgKiBNYXRoLm1pbigxLjMsIDAuOCArIGludGVuc2l0eSAqIDAuMzUpO1xuICAgICAgICBwLmJhc2VBbHBoYSA9IDAuNDUgKyBNYXRoLnJhbmRvbSgpICogMC40ODtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduV2F0ZXJjb2xvclNwbGFzaCh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGVlZCA9IDQ1ICsgTWF0aC5yYW5kb20oKSAqIDEzMDtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSh4LCB5LCAnc29mdF9nbG93JylcbiAgICAgICAgLnNldFRpbnQoY29sb3IpXG4gICAgICAgIC5zZXRTY2FsZSgwLjE4ICsgTWF0aC5yYW5kb20oKSAqIDAuMzQpXG4gICAgICAgIC5zZXRBbHBoYSgwLjc1KVxuICAgICAgICAuc2V0RGVwdGgoMTEpXG4gICAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKTtcblxuICAgICAgdGhpcy5zcGxhc2hQYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQgLSAyMCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC41NSArIE1hdGgucmFuZG9tKCkgKiAwLjQsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZ2V0Rm94RnJhbWUoKTogRm94RnJhbWUge1xuICAgIHJldHVybiB0aGlzLmN1cnJlbnRNb29kLmZveEZyYW1lO1xuICB9XG5cbiAgcHVibGljIHNpbVN0ZXAoc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMDUpKTtcbiAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGEgLyAxMDAwKTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICAvLyBHZW50bGUgbGFudGVybiBmbGlja2VyXG4gICAgaWYgKHRoaXMubGFudGVybkdsb3cpIHtcbiAgICAgIHRoaXMubGFudGVybkdsb3cuc2V0QWxwaGEoMC40MiArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDMuMikgKiAwLjA4KTtcbiAgICB9XG5cbiAgICAvLyBGb3ggZXhwcmVzc2l2ZSBpZGxlIC8gcmVhY3Rpb24gbW90aW9uXG4gICAgaWYgKHRoaXMuZm94KSB7XG4gICAgICBsZXQgeU9mZnNldCA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIuMikgKiAyLjU7XG4gICAgICBsZXQgeE9mZnNldCA9IDA7XG4gICAgICBsZXQgc2NhbGVYID0gdGhpcy5mb3hCYXNlU2NhbGU7XG4gICAgICBsZXQgc2NhbGVZID0gdGhpcy5mb3hCYXNlU2NhbGU7XG5cbiAgICAgIGlmICh0aGlzLmZveEJvdW5jZVRpbWVyID4gMCkge1xuICAgICAgICB0aGlzLmZveEJvdW5jZVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5mb3hCb3VuY2VUaW1lciAtIGR0KTtcbiAgICAgICAgY29uc3QgaG9wID0gTWF0aC5zaW4oKHRoaXMuZm94Qm91bmNlVGltZXIgLyAwLjg1KSAqIE1hdGguUEkpO1xuICAgICAgICBpZiAodGhpcy5mb3hBbmltTW9kZSA9PT0gJ2Vjc3RhdGljJykge1xuICAgICAgICAgIHlPZmZzZXQgLT0gaG9wICogMjI7XG4gICAgICAgICAgc2NhbGVZID0gdGhpcy5mb3hCYXNlU2NhbGUgKiAoMSArIGhvcCAqIDAuMDYpO1xuICAgICAgICAgIHNjYWxlWCA9IHRoaXMuZm94QmFzZVNjYWxlICogKDEgLSBob3AgKiAwLjA0KTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLmZveEFuaW1Nb2RlID09PSAnaGFwcHknKSB7XG4gICAgICAgICAgeU9mZnNldCAtPSBob3AgKiAxMjtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLmZveEFuaW1Nb2RlID09PSAnc2hpdmVyJykge1xuICAgICAgICAgIHhPZmZzZXQgKz0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMzgpICogMy41ICogaG9wO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuZm94QW5pbU1vZGUgPT09ICdzaGl2ZXInKSB7XG4gICAgICAgIHhPZmZzZXQgKz0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMjQpICogMS4xO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmZveC5zZXRQb3NpdGlvbih3ICogMC40OCArIHhPZmZzZXQsIHRoaXMuZm94QmFzZVkgKyB5T2Zmc2V0KTtcbiAgICAgIHRoaXMuZm94LnNldFNjYWxlKHNjYWxlWCwgc2NhbGVZKTtcbiAgICB9XG5cbiAgICAvLyBQYWludGJydXNoIHN3ZWVwIGFuaW1hdGlvbiBhY3Jvc3MgdGhlIGNsZWFyaW5nXG4gICAgaWYgKHRoaXMuYnJ1c2hTd2VlcFByb2dyZXNzID49IDAgJiYgdGhpcy5icnVzaCkge1xuICAgICAgdGhpcy5icnVzaFN3ZWVwUHJvZ3Jlc3MgKz0gZHQgKiAxLjc1O1xuICAgICAgaWYgKHRoaXMuYnJ1c2hTd2VlcFByb2dyZXNzID49IDEpIHtcbiAgICAgICAgdGhpcy5icnVzaFN3ZWVwUHJvZ3Jlc3MgPSAtMTtcbiAgICAgICAgdGhpcy5icnVzaC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHAgPSB0aGlzLmJydXNoU3dlZXBQcm9ncmVzcztcbiAgICAgICAgY29uc3QgYnggPSB3ICogKDAuMjQgKyBwICogMC41Mik7XG4gICAgICAgIGNvbnN0IGJ5ID0gdGhpcy5mb3hCYXNlWSAtIDk1ICsgTWF0aC5zaW4ocCAqIE1hdGguUEkgKiAyKSAqIDM2O1xuICAgICAgICB0aGlzLmJydXNoLnNldFBvc2l0aW9uKGJ4LCBieSk7XG4gICAgICAgIHRoaXMuYnJ1c2guc2V0Um90YXRpb24oLTAuMjUgKyBNYXRoLnNpbihwICogTWF0aC5QSSAqIDMpICogMC4yOCk7XG4gICAgICAgIHRoaXMuYnJ1c2guc2V0QWxwaGEoTWF0aC5zaW4ocCAqIE1hdGguUEkpKTtcbiAgICAgICAgaWYgKE1hdGgucmFuZG9tKCkgPCAwLjQ1KSB7XG4gICAgICAgICAgdGhpcy5zcGF3bldhdGVyY29sb3JTcGxhc2goYngsIGJ5LCB0aGlzLmJydXNoQ29sb3IsIDEpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQW1iaWVudCB0d2lsaWdodCBwYXJ0aWNsZXNcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wYXJ0aWNsZXMpIHtcbiAgICAgIGlmICghcC5zcHJpdGUudmlzaWJsZSkgY29udGludWU7XG4gICAgICBwLnNwcml0ZS54ICs9IHAudnggKiBkdCArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDEuNiArIHAucGhhc2UpICogOCAqIGR0O1xuICAgICAgcC5zcHJpdGUueSArPSBwLnZ5ICogZHQ7XG5cbiAgICAgIGNvbnN0IHR3aW5rbGUgPSAwLjY1ICsgMC4zNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDMuMSArIHAucGhhc2UpO1xuICAgICAgcC5zcHJpdGUuc2V0QWxwaGEocC5iYXNlQWxwaGEgKiB0d2lua2xlKTtcbiAgICAgIHAuc3ByaXRlLnNldFNjYWxlKHAuYmFzZVNjYWxlICogKDAuOSArIDAuMTQgKiB0d2lua2xlKSk7XG5cbiAgICAgIGlmIChwLnNwcml0ZS54IDwgLTQwKSBwLnNwcml0ZS54ID0gdyArIDMwO1xuICAgICAgaWYgKHAuc3ByaXRlLnggPiB3ICsgNDApIHAuc3ByaXRlLnggPSAtMzA7XG4gICAgICBpZiAocC5zcHJpdGUueSA8IC00MCkgcC5zcHJpdGUueSA9IGggKiAwLjg1O1xuICAgICAgaWYgKHAuc3ByaXRlLnkgPiBoICsgNDApIHAuc3ByaXRlLnkgPSAtMjA7XG4gICAgfVxuXG4gICAgLy8gV2F0ZXJjb2xvciBzcGxhc2ggcHVmZnNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGxhc2hQYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5zcGxhc2hQYXJ0aWNsZXNbaV07XG4gICAgICBzcC5saWZlICs9IGR0O1xuICAgICAgaWYgKHNwLmxpZmUgPj0gc3AubWF4TGlmZSkge1xuICAgICAgICBzcC5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgICB0aGlzLnNwbGFzaFBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgY29uc3QgcmF0aW8gPSBzcC5saWZlIC8gc3AubWF4TGlmZTtcbiAgICAgIHNwLnNwcml0ZS54ICs9IHNwLnZ4ICogZHQ7XG4gICAgICBzcC5zcHJpdGUueSArPSBzcC52eSAqIGR0O1xuICAgICAgc3AudnggKj0gMC45NDtcbiAgICAgIHNwLnZ5ICo9IDAuOTQ7XG4gICAgICBzcC5zcHJpdGUuc2V0QWxwaGEoKDEgLSByYXRpbykgKiAwLjcyKTtcbiAgICAgIHNwLnNwcml0ZS5zZXRTY2FsZShzcC5zcHJpdGUuc2NhbGVYICsgZHQgKiAwLjM1KTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBTdG9yeVJvdW5kIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgU1RPUllfUk9VTkRTOiBTdG9yeVJvdW5kW10gPSBbXG4gIHtcbiAgICBpZDogJ2pveWZ1bC10d2lsaWdodCcsXG4gICAgdGl0bGU6ICdGaXJlZmx5IENsZWFyaW5nJyxcbiAgICBjYXB0aW9uQmVmb3JlOiAnVGhlIGZveCBmZWx0ICcsXG4gICAgY2FwdGlvbkFmdGVyOiAnIHdoZW4gYSBnb2xkZW4gc3dpcmwgb2YgZmlyZWZsaWVzIGxpdCB1cCB0aGUgY2xlYXJpbmchJyxcbiAgICB0YXJnZXRJbmRleDogMixcbiAgICB0YXJnZXRMYWJlbDogJ0ludGVuc2UnLFxuICAgIGxlZnRMYWJlbDogJ01pbGQgSm95JyxcbiAgICByaWdodExhYmVsOiAnUGVhayBKb3knLFxuICAgIGdyYWRpZW50Q3NzOiAnbGluZWFyLWdyYWRpZW50KDkwZGVnLCAjYjhkOGJlIDAlLCAjZjBjMjZlIDUwJSwgI2U4N2E0ZCAxMDAlKScsXG4gICAgc3dhdGNoZXM6IFtcbiAgICAgIHtcbiAgICAgICAgd29yZDogJ2dsYWQnLFxuICAgICAgICBjb2xvcjogJyM2Y2E5ODInLFxuICAgICAgICBnbG93Q29sb3I6ICcjYjhlMGM0JyxcbiAgICAgICAgc2t5VGludDogMHg3NmI4OGUsXG4gICAgICAgIHdhc2hBbHBoYTogMC4xNCxcbiAgICAgICAgZm94RnJhbWU6IDAsXG4gICAgICAgIHBhcnRpY2xlU3R5bGU6ICdmaXJlZmxpZXMnLFxuICAgICAgICBwYXJ0aWNsZUludGVuc2l0eTogMC40NSxcbiAgICAgICAgbW9vZE5vdGU6ICdBIHNvZnQsIGdlbnRsZSBzbWlsZSBnbG93cyBpbiB0aGUgZHVzay4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgd29yZDogJ3RocmlsbGVkJyxcbiAgICAgICAgY29sb3I6ICcjZGY5YjNjJyxcbiAgICAgICAgZ2xvd0NvbG9yOiAnI2ZmZTA5ZScsXG4gICAgICAgIHNreVRpbnQ6IDB4ZjJiNDUwLFxuICAgICAgICB3YXNoQWxwaGE6IDAuMjQsXG4gICAgICAgIGZveEZyYW1lOiAxLFxuICAgICAgICBwYXJ0aWNsZVN0eWxlOiAnZmlyZWZsaWVzJyxcbiAgICAgICAgcGFydGljbGVJbnRlbnNpdHk6IDAuODUsXG4gICAgICAgIG1vb2ROb3RlOiAnQnJpZ2h0IGdvbGRlbiBmaXJlZmxpZXMgZGFuY2UgYXJvdW5kIHRoZSBlYXNlbCEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgd29yZDogJ2Vjc3RhdGljJyxcbiAgICAgICAgY29sb3I6ICcjZDk1ZDM5JyxcbiAgICAgICAgZ2xvd0NvbG9yOiAnI2ZmYmU4MicsXG4gICAgICAgIHNreVRpbnQ6IDB4ZmY4YzQyLFxuICAgICAgICB3YXNoQWxwaGE6IDAuMzQsXG4gICAgICAgIGZveEZyYW1lOiAzLFxuICAgICAgICBwYXJ0aWNsZVN0eWxlOiAnZmlyZWZsaWVzJyxcbiAgICAgICAgcGFydGljbGVJbnRlbnNpdHk6IDEuMzUsXG4gICAgICAgIG1vb2ROb3RlOiAnVGhlIHdob2xlIGNsZWFyaW5nIGJ1cnN0cyB3aXRoIGpveWZ1bCB0d2lsaWdodCBnb2xkIScsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2V2ZW5pbmctYnJlZXplJyxcbiAgICB0aXRsZTogJ1NpbHZlciBNaXN0JyxcbiAgICBjYXB0aW9uQmVmb3JlOiAnVGhlIGV2ZW5pbmcgbWlzdCBmZWx0IGp1c3QgYSBsaXR0bGUgJyxcbiAgICBjYXB0aW9uQWZ0ZXI6ICcsIHNvIHRoZSBmb3ggdHVja2VkIGludG8gaXRzIHNjYXJmLicsXG4gICAgdGFyZ2V0SW5kZXg6IDAsXG4gICAgdGFyZ2V0TGFiZWw6ICdNaWxkJyxcbiAgICBsZWZ0TGFiZWw6ICdNaWxkIENvb2wnLFxuICAgIHJpZ2h0TGFiZWw6ICdJY3kgQ29sZCcsXG4gICAgZ3JhZGllbnRDc3M6ICdsaW5lYXItZ3JhZGllbnQoOTBkZWcsICM5Y2NhZTMgMCUsICM2YTlmZDQgNTAlLCAjM2Q2M2I4IDEwMCUpJyxcbiAgICBzd2F0Y2hlczogW1xuICAgICAge1xuICAgICAgICB3b3JkOiAnY29vbCcsXG4gICAgICAgIGNvbG9yOiAnIzZkYTljYycsXG4gICAgICAgIGdsb3dDb2xvcjogJyNjMmU0ZjcnLFxuICAgICAgICBza3lUaW50OiAweDdhYjhkZSxcbiAgICAgICAgd2FzaEFscGhhOiAwLjE4LFxuICAgICAgICBmb3hGcmFtZTogMCxcbiAgICAgICAgcGFydGljbGVTdHlsZTogJ2Zyb3N0JyxcbiAgICAgICAgcGFydGljbGVJbnRlbnNpdHk6IDAuNDUsXG4gICAgICAgIG1vb2ROb3RlOiAnQSBjcmlzcCwgZ2VudGxlIGV2ZW5pbmcgY2hpbGwgZHJpZnRzIHRocm91Z2ggdGhlIHBpbmVzLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3b3JkOiAnY2hpbGx5JyxcbiAgICAgICAgY29sb3I6ICcjNGU3ZmMyJyxcbiAgICAgICAgZ2xvd0NvbG9yOiAnIzllYzVmOCcsXG4gICAgICAgIHNreVRpbnQ6IDB4NGI4MmNmLFxuICAgICAgICB3YXNoQWxwaGE6IDAuMjgsXG4gICAgICAgIGZveEZyYW1lOiAyLFxuICAgICAgICBwYXJ0aWNsZVN0eWxlOiAnZnJvc3QnLFxuICAgICAgICBwYXJ0aWNsZUludGVuc2l0eTogMC44NSxcbiAgICAgICAgbW9vZE5vdGU6ICdGcm9zdHkgdHdpbGlnaHQgYWlyIG1ha2VzIHRoZSBmb3ggaHVnIGl0cyBmbHVmZnkgdGFpbC4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgd29yZDogJ2ZyaWdpZCcsXG4gICAgICAgIGNvbG9yOiAnIzM0NGZhMycsXG4gICAgICAgIGdsb3dDb2xvcjogJyM4YmE4ZmYnLFxuICAgICAgICBza3lUaW50OiAweDJmNGNhOCxcbiAgICAgICAgd2FzaEFscGhhOiAwLjQsXG4gICAgICAgIGZveEZyYW1lOiAyLFxuICAgICAgICBwYXJ0aWNsZVN0eWxlOiAnZnJvc3QnLFxuICAgICAgICBwYXJ0aWNsZUludGVuc2l0eTogMS4zNSxcbiAgICAgICAgbW9vZE5vdGU6ICdCaXRpbmcgd2ludGVyIGZyb3N0IHNwYXJrbGVzIGFjcm9zcyBldmVyeSBicmFuY2ghJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnaGVhcnRoLWdsb3cnLFxuICAgIHRpdGxlOiAnTGFudGVybiBXYXJtdGgnLFxuICAgIGNhcHRpb25CZWZvcmU6ICdCZXNpZGUgdGhlIGdsb3dpbmcgd29vZGxhbmQgbGFudGVybiwgdGhlIGZveFx1MjAxOXMgcGF3cyBmZWx0ICcsXG4gICAgY2FwdGlvbkFmdGVyOiAnIGFuZCBzbnVnLicsXG4gICAgdGFyZ2V0SW5kZXg6IDEsXG4gICAgdGFyZ2V0TGFiZWw6ICdNZWRpdW0nLFxuICAgIGxlZnRMYWJlbDogJ0dlbnRsZSBXYXJtdGgnLFxuICAgIHJpZ2h0TGFiZWw6ICdCbGF6aW5nIEhlYXQnLFxuICAgIGdyYWRpZW50Q3NzOiAnbGluZWFyLWdyYWRpZW50KDkwZGVnLCAjZjJkMzk5IDAlLCAjZWE5YjUyIDUwJSwgI2NmNGMzOCAxMDAlKScsXG4gICAgc3dhdGNoZXM6IFtcbiAgICAgIHtcbiAgICAgICAgd29yZDogJ3dhcm0nLFxuICAgICAgICBjb2xvcjogJyNkOWE0NTInLFxuICAgICAgICBnbG93Q29sb3I6ICcjZmFlMGFlJyxcbiAgICAgICAgc2t5VGludDogMHhlOGI1NjYsXG4gICAgICAgIHdhc2hBbHBoYTogMC4xNixcbiAgICAgICAgZm94RnJhbWU6IDAsXG4gICAgICAgIHBhcnRpY2xlU3R5bGU6ICdlbWJlcnMnLFxuICAgICAgICBwYXJ0aWNsZUludGVuc2l0eTogMC40NSxcbiAgICAgICAgbW9vZE5vdGU6ICdBIHNvZnQgaG9uZXllZCBnbG93IHdhcm1zIHRoZSBtb3NzeSBncmFzcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgd29yZDogJ3RvYXN0eScsXG4gICAgICAgIGNvbG9yOiAnI2Q5NzYzNCcsXG4gICAgICAgIGdsb3dDb2xvcjogJyNmZmMyODUnLFxuICAgICAgICBza3lUaW50OiAweGYwODgzZSxcbiAgICAgICAgd2FzaEFscGhhOiAwLjI4LFxuICAgICAgICBmb3hGcmFtZTogMSxcbiAgICAgICAgcGFydGljbGVTdHlsZTogJ2VtYmVycycsXG4gICAgICAgIHBhcnRpY2xlSW50ZW5zaXR5OiAwLjksXG4gICAgICAgIG1vb2ROb3RlOiAnQ296eSBhbWJlciBsYW50ZXJuIGVtYmVycyBjdXJsIHdhcm1seSB0aHJvdWdoIHRoZSBhaXIhJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdvcmQ6ICdzY29yY2hpbmcnLFxuICAgICAgICBjb2xvcjogJyNiZDNiMmYnLFxuICAgICAgICBnbG93Q29sb3I6ICcjZmY5NjdkJyxcbiAgICAgICAgc2t5VGludDogMHhkOTQzMzAsXG4gICAgICAgIHdhc2hBbHBoYTogMC4zOCxcbiAgICAgICAgZm94RnJhbWU6IDMsXG4gICAgICAgIHBhcnRpY2xlU3R5bGU6ICdlbWJlcnMnLFxuICAgICAgICBwYXJ0aWNsZUludGVuc2l0eTogMS4zNSxcbiAgICAgICAgbW9vZE5vdGU6ICdCbGF6aW5nIHNjYXJsZXQgc3BhcmtzIHNoaW1tZXIgYWNyb3NzIHRoZSB0d2lsaWdodCBza3khJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZm9yZXN0LXNoYWRvd3MnLFxuICAgIHRpdGxlOiAnTWlkbmlnaHQgUGluZXMnLFxuICAgIGNhcHRpb25CZWZvcmU6ICdEZWVwIGJlbmVhdGggdGhlIGFuY2llbnQgcGluZXMsIHRoZSB3aW5kaW5nIHRyYWlsIGdyZXcgJyxcbiAgICBjYXB0aW9uQWZ0ZXI6ICcgYXMgdGhlIG1vb24gaGlkLicsXG4gICAgdGFyZ2V0SW5kZXg6IDIsXG4gICAgdGFyZ2V0TGFiZWw6ICdJbnRlbnNlJyxcbiAgICBsZWZ0TGFiZWw6ICdTb2Z0IER1c2snLFxuICAgIHJpZ2h0TGFiZWw6ICdEZWVwZXN0IE5pZ2h0JyxcbiAgICBncmFkaWVudENzczogJ2xpbmVhci1ncmFkaWVudCg5MGRlZywgIzlmOTJjNyAwJSwgIzYxNTI5NCA1MCUsICMyYTIxNGEgMTAwJSknLFxuICAgIHN3YXRjaGVzOiBbXG4gICAgICB7XG4gICAgICAgIHdvcmQ6ICdkaW0nLFxuICAgICAgICBjb2xvcjogJyM4MjczYjAnLFxuICAgICAgICBnbG93Q29sb3I6ICcjYzliZWYwJyxcbiAgICAgICAgc2t5VGludDogMHg3MzYzYTYsXG4gICAgICAgIHdhc2hBbHBoYTogMC4yLFxuICAgICAgICBmb3hGcmFtZTogMCxcbiAgICAgICAgcGFydGljbGVTdHlsZTogJ3NoYWRvd3MnLFxuICAgICAgICBwYXJ0aWNsZUludGVuc2l0eTogMC40NSxcbiAgICAgICAgbW9vZE5vdGU6ICdBIHNvZnQgbGF2ZW5kZXIgaHVzaCBzZXR0bGVzIG92ZXIgdGhlIGZlcm5zLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3b3JkOiAnc2hhZG93eScsXG4gICAgICAgIGNvbG9yOiAnIzU0NDM4MicsXG4gICAgICAgIGdsb3dDb2xvcjogJyNhMjkyZDQnLFxuICAgICAgICBza3lUaW50OiAweDQ1MzU3MyxcbiAgICAgICAgd2FzaEFscGhhOiAwLjM0LFxuICAgICAgICBmb3hGcmFtZTogMixcbiAgICAgICAgcGFydGljbGVTdHlsZTogJ3NoYWRvd3MnLFxuICAgICAgICBwYXJ0aWNsZUludGVuc2l0eTogMC44NSxcbiAgICAgICAgbW9vZE5vdGU6ICdMb25nIHZpb2xldCB0cmVlIHNoYWRvd3Mgc3RyZXRjaCBhY3Jvc3MgdGhlIGNsZWFyaW5nLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3b3JkOiAncGl0Y2gtYmxhY2snLFxuICAgICAgICBjb2xvcjogJyMyYzIyNGQnLFxuICAgICAgICBnbG93Q29sb3I6ICcjN2I2ZWI1JyxcbiAgICAgICAgc2t5VGludDogMHgxYjE0MzYsXG4gICAgICAgIHdhc2hBbHBoYTogMC41LFxuICAgICAgICBmb3hGcmFtZTogMixcbiAgICAgICAgcGFydGljbGVTdHlsZTogJ3NoYWRvd3MnLFxuICAgICAgICBwYXJ0aWNsZUludGVuc2l0eTogMS4yNSxcbiAgICAgICAgbW9vZE5vdGU6ICdWZWx2ZXQgbWlkbmlnaHQgd3JhcHMgdGhlIGZvcmVzdCB3aGlsZSB0aGUgbGFudGVybiBnbGVhbXMhJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnYXV0dW1uLXdpbmQnLFxuICAgIHRpdGxlOiAnV2hpc3BlcmluZyBSaWRnZScsXG4gICAgY2FwdGlvbkJlZm9yZTogJ0hpZ2ggb24gdGhlIG1vc3N5IHJpZGdlLCB0aGUgdHdpbGlnaHQgZ2FsZSB3YXMgJyxcbiAgICBjYXB0aW9uQWZ0ZXI6ICcgdGhyb3VnaCB0aGUgYnJhbmNoZXMhJyxcbiAgICB0YXJnZXRJbmRleDogMyxcbiAgICB0YXJnZXRMYWJlbDogJ0ludGVuc2UnLFxuICAgIGxlZnRMYWJlbDogJ0xpZ2h0IEFpcicsXG4gICAgcmlnaHRMYWJlbDogJ0ZpZXJjZSBHYWxlJyxcbiAgICBncmFkaWVudENzczogJ2xpbmVhci1ncmFkaWVudCg5MGRlZywgI2E4ZDRjOCAwJSwgIzc1YjRiZCAzNSUsICM1ODg5YjggNjglLCAjNDc1Y2EzIDEwMCUpJyxcbiAgICBzd2F0Y2hlczogW1xuICAgICAge1xuICAgICAgICB3b3JkOiAnYnJlZXp5JyxcbiAgICAgICAgY29sb3I6ICcjNzZiNWE1JyxcbiAgICAgICAgZ2xvd0NvbG9yOiAnI2M0ZWRlMicsXG4gICAgICAgIHNreVRpbnQ6IDB4N2VjMmIxLFxuICAgICAgICB3YXNoQWxwaGE6IDAuMTQsXG4gICAgICAgIGZveEZyYW1lOiAwLFxuICAgICAgICBwYXJ0aWNsZVN0eWxlOiAnd2luZCcsXG4gICAgICAgIHBhcnRpY2xlSW50ZW5zaXR5OiAwLjQsXG4gICAgICAgIG1vb2ROb3RlOiAnQSBwbGF5ZnVsIHJpYmJvbiBvZiBhaXIgcnVmZmxlcyB0aGUgZm94XHUyMDE5cyBzY2FyZi4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgd29yZDogJ3dpbmR5JyxcbiAgICAgICAgY29sb3I6ICcjNTg5OGE4JyxcbiAgICAgICAgZ2xvd0NvbG9yOiAnI2E4ZGNlOCcsXG4gICAgICAgIHNreVRpbnQ6IDB4NWM5ZWIwLFxuICAgICAgICB3YXNoQWxwaGE6IDAuMjIsXG4gICAgICAgIGZveEZyYW1lOiAxLFxuICAgICAgICBwYXJ0aWNsZVN0eWxlOiAnd2luZCcsXG4gICAgICAgIHBhcnRpY2xlSW50ZW5zaXR5OiAwLjcyLFxuICAgICAgICBtb29kTm90ZTogJ1N0ZWFkeSBndXN0cyBjYXJyeSBkcmlmdGluZyBwaW5lIG5lZWRsZXMgcGFzdCB0aGUgZWFzZWwuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdvcmQ6ICdndXN0eScsXG4gICAgICAgIGNvbG9yOiAnIzRiNzRhYicsXG4gICAgICAgIGdsb3dDb2xvcjogJyM5ZmMwZWQnLFxuICAgICAgICBza3lUaW50OiAweDRiNzdiNSxcbiAgICAgICAgd2FzaEFscGhhOiAwLjMsXG4gICAgICAgIGZveEZyYW1lOiAyLFxuICAgICAgICBwYXJ0aWNsZVN0eWxlOiAnd2luZCcsXG4gICAgICAgIHBhcnRpY2xlSW50ZW5zaXR5OiAxLjA1LFxuICAgICAgICBtb29kTm90ZTogJ1N1ZGRlbiB3aG9vc2hlcyBvZiB3aW5kIHN3YXkgdGhlIGxhbnRlcm4gb3ZlcmhlYWQuJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdvcmQ6ICdob3dsaW5nJyxcbiAgICAgICAgY29sb3I6ICcjM2M0ZDk0JyxcbiAgICAgICAgZ2xvd0NvbG9yOiAnIzkxYTJlYicsXG4gICAgICAgIHNreVRpbnQ6IDB4MzU0Nzk0LFxuICAgICAgICB3YXNoQWxwaGE6IDAuNCxcbiAgICAgICAgZm94RnJhbWU6IDIsXG4gICAgICAgIHBhcnRpY2xlU3R5bGU6ICd3aW5kJyxcbiAgICAgICAgcGFydGljbGVJbnRlbnNpdHk6IDEuNDUsXG4gICAgICAgIG1vb2ROb3RlOiAnV2lsZCB0d2lsaWdodCB3aW5kcyBzd2VlcCBhbmQgc2luZyB0aHJvdWdoIHRoZSB0cmVldG9wcyEnLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICd3b29kbGFuZC1zdXJwcmlzZScsXG4gICAgdGl0bGU6ICdNb29uLU1vdGggVmlzaXQnLFxuICAgIGNhcHRpb25CZWZvcmU6ICdXaGVuIGEgZ2xvd2luZyBtb29uLW1vdGggbGFuZGVkIG9uIHRoZSBlYXNlbCwgdGhlIGZveCBsb29rZWQgJyxcbiAgICBjYXB0aW9uQWZ0ZXI6ICcuJyxcbiAgICB0YXJnZXRJbmRleDogMixcbiAgICB0YXJnZXRMYWJlbDogJ1N0cm9uZycsXG4gICAgbGVmdExhYmVsOiAnTWlsZCBXb25kZXInLFxuICAgIHJpZ2h0TGFiZWw6ICdQdXJlIEF3ZScsXG4gICAgZ3JhZGllbnRDc3M6ICdsaW5lYXItZ3JhZGllbnQoOTBkZWcsICNiOGIyZTMgMCUsICNhNTg0ZDkgMzUlLCAjYzk2ZmM0IDcwJSwgI2I1NDU4ZSAxMDAlKScsXG4gICAgc3dhdGNoZXM6IFtcbiAgICAgIHtcbiAgICAgICAgd29yZDogJ2N1cmlvdXMnLFxuICAgICAgICBjb2xvcjogJyM4ZTg0YzknLFxuICAgICAgICBnbG93Q29sb3I6ICcjZDRjZGY3JyxcbiAgICAgICAgc2t5VGludDogMHg5Mjg3ZDQsXG4gICAgICAgIHdhc2hBbHBoYTogMC4xNSxcbiAgICAgICAgZm94RnJhbWU6IDAsXG4gICAgICAgIHBhcnRpY2xlU3R5bGU6ICdzdGFyZHVzdCcsXG4gICAgICAgIHBhcnRpY2xlSW50ZW5zaXR5OiAwLjQsXG4gICAgICAgIG1vb2ROb3RlOiAnVGhlIGZveCB0aWx0cyBpdHMgZWFycyB0b3dhcmQgYSBmYWludCBzaGltbWVyLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3b3JkOiAnc3VycHJpc2VkJyxcbiAgICAgICAgY29sb3I6ICcjOGU2MmM0JyxcbiAgICAgICAgZ2xvd0NvbG9yOiAnI2Q0YjhmNycsXG4gICAgICAgIHNreVRpbnQ6IDB4OTc2OWQxLFxuICAgICAgICB3YXNoQWxwaGE6IDAuMjIsXG4gICAgICAgIGZveEZyYW1lOiAxLFxuICAgICAgICBwYXJ0aWNsZVN0eWxlOiAnc3RhcmR1c3QnLFxuICAgICAgICBwYXJ0aWNsZUludGVuc2l0eTogMC43MixcbiAgICAgICAgbW9vZE5vdGU6ICdTcGFya2xlcyBwb3Agc29mdGx5IGFyb3VuZCB0aGUgd29vZGVuIGVhc2VsIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3b3JkOiAnYW1hemVkJyxcbiAgICAgICAgY29sb3I6ICcjYjg1NGFlJyxcbiAgICAgICAgZ2xvd0NvbG9yOiAnI2Y3YjJmMCcsXG4gICAgICAgIHNreVRpbnQ6IDB4Yzk1ZWMwLFxuICAgICAgICB3YXNoQWxwaGE6IDAuMyxcbiAgICAgICAgZm94RnJhbWU6IDMsXG4gICAgICAgIHBhcnRpY2xlU3R5bGU6ICdzdGFyZHVzdCcsXG4gICAgICAgIHBhcnRpY2xlSW50ZW5zaXR5OiAxLjA4LFxuICAgICAgICBtb29kTm90ZTogJ0lyaWRlc2NlbnQgbW9vbi1tb3RoIHN0YXJkdXN0IGZpbGxzIHRoZSB0d2lsaWdodCBjbGVhcmluZyEnLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgd29yZDogJ2FzdG9uaXNoZWQnLFxuICAgICAgICBjb2xvcjogJyM5YzMyNzYnLFxuICAgICAgICBnbG93Q29sb3I6ICcjZmY5ZWRlJyxcbiAgICAgICAgc2t5VGludDogMHhiNTNjOGIsXG4gICAgICAgIHdhc2hBbHBoYTogMC4zOCxcbiAgICAgICAgZm94RnJhbWU6IDMsXG4gICAgICAgIHBhcnRpY2xlU3R5bGU6ICdzdGFyZHVzdCcsXG4gICAgICAgIHBhcnRpY2xlSW50ZW5zaXR5OiAxLjQsXG4gICAgICAgIG1vb2ROb3RlOiAnQSBicmVhdGh0YWtpbmcgY2FzY2FkZSBvZiB2aW9sZXQgc3RhcmxpZ2h0IGRhenpsZXMgdGhlIHN0dWRpbyEnLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjb3p5LXJhaW4nLFxuICAgIHRpdGxlOiAnQ2xvdWRidXJzdCBTaG93ZXInLFxuICAgIGNhcHRpb25CZWZvcmU6ICdBZnRlciBwYWludGluZyB0aHJvdWdoIGEgc3VkZGVuIGNsb3VkYnVyc3QsIHRoZSBmb3hcdTIwMTlzIGZ1ciB3YXMgJyxcbiAgICBjYXB0aW9uQWZ0ZXI6ICchJyxcbiAgICB0YXJnZXRJbmRleDogMyxcbiAgICB0YXJnZXRMYWJlbDogJ0ludGVuc2UnLFxuICAgIGxlZnRMYWJlbDogJ0xpZ2h0IERldycsXG4gICAgcmlnaHRMYWJlbDogJ1BvdXJpbmcgUmFpbicsXG4gICAgZ3JhZGllbnRDc3M6ICdsaW5lYXItZ3JhZGllbnQoOTBkZWcsICNhN2NjZDYgMCUsICM2YmEzYmQgMzUlLCAjNDg3OWE4IDY4JSwgIzJlNGU4NSAxMDAlKScsXG4gICAgc3dhdGNoZXM6IFtcbiAgICAgIHtcbiAgICAgICAgd29yZDogJ2RhbXAnLFxuICAgICAgICBjb2xvcjogJyM3NmFiYmQnLFxuICAgICAgICBnbG93Q29sb3I6ICcjYzJlNmYyJyxcbiAgICAgICAgc2t5VGludDogMHg3Y2IzYzcsXG4gICAgICAgIHdhc2hBbHBoYTogMC4xNixcbiAgICAgICAgZm94RnJhbWU6IDAsXG4gICAgICAgIHBhcnRpY2xlU3R5bGU6ICdyYWluJyxcbiAgICAgICAgcGFydGljbGVJbnRlbnNpdHk6IDAuNCxcbiAgICAgICAgbW9vZE5vdGU6ICdBIGRlbGljYXRlIG1pc3Qgb2YgdHdpbGlnaHQgZGV3IGRvdHMgdGhlIGxlYXZlcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgd29yZDogJ3dldCcsXG4gICAgICAgIGNvbG9yOiAnIzUyOGNiMCcsXG4gICAgICAgIGdsb3dDb2xvcjogJyNhNmQzZWQnLFxuICAgICAgICBza3lUaW50OiAweDUyOGRiNSxcbiAgICAgICAgd2FzaEFscGhhOiAwLjI0LFxuICAgICAgICBmb3hGcmFtZTogMCxcbiAgICAgICAgcGFydGljbGVTdHlsZTogJ3JhaW4nLFxuICAgICAgICBwYXJ0aWNsZUludGVuc2l0eTogMC43MixcbiAgICAgICAgbW9vZE5vdGU6ICdHZW50bGUgc2lsdmVyIHJhaW5kcm9wcyBwYXR0ZXIgb24gdGhlIG1vc3N5IGZsb29yLicsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3b3JkOiAnc29ha2VkJyxcbiAgICAgICAgY29sb3I6ICcjM2M2ODllJyxcbiAgICAgICAgZ2xvd0NvbG9yOiAnIzkxYjllYicsXG4gICAgICAgIHNreVRpbnQ6IDB4M2I2OWEzLFxuICAgICAgICB3YXNoQWxwaGE6IDAuMzMsXG4gICAgICAgIGZveEZyYW1lOiAyLFxuICAgICAgICBwYXJ0aWNsZVN0eWxlOiAncmFpbicsXG4gICAgICAgIHBhcnRpY2xlSW50ZW5zaXR5OiAxLjA1LFxuICAgICAgICBtb29kTm90ZTogJ0EgYnJpc2sgd29vZGxhbmQgc2hvd2VyIHNlbmRzIHB1ZGRsZXMgcmlwcGxpbmchJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIHdvcmQ6ICdkcmVuY2hlZCcsXG4gICAgICAgIGNvbG9yOiAnIzJhNDY4MCcsXG4gICAgICAgIGdsb3dDb2xvcjogJyM3ZmExZTgnLFxuICAgICAgICBza3lUaW50OiAweDI2NDQ4MixcbiAgICAgICAgd2FzaEFscGhhOiAwLjQyLFxuICAgICAgICBmb3hGcmFtZTogMixcbiAgICAgICAgcGFydGljbGVTdHlsZTogJ3JhaW4nLFxuICAgICAgICBwYXJ0aWNsZUludGVuc2l0eTogMS40NSxcbiAgICAgICAgbW9vZE5vdGU6ICdTaWx2ZXJ5IHNoZWV0cyBvZiB0d2lsaWdodCByYWluIHBvdXIgZG93biBmcm9tIHRoZSBjbG91ZHMhJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3RhcmxpZ2h0LXdvbmRlcicsXG4gICAgdGl0bGU6ICdBdXJvcmEgRmluYWxlJyxcbiAgICBjYXB0aW9uQmVmb3JlOiAnQXQgdGhlIGhlYXJ0IG9mIHRoZSBzdHVkaW8sIHRoZSBmaW5pc2hlZCBwYWludGluZyBnbG93ZWQgJyxcbiAgICBjYXB0aW9uQWZ0ZXI6ICcgdW5kZXIgdGhlIHN0YXJzIScsXG4gICAgdGFyZ2V0SW5kZXg6IDIsXG4gICAgdGFyZ2V0TGFiZWw6ICdTdHJvbmcnLFxuICAgIGxlZnRMYWJlbDogJ1NvZnQgR2xvdycsXG4gICAgcmlnaHRMYWJlbDogJ0JsaW5kaW5nIEJyaWxsaWFuY2UnLFxuICAgIGdyYWRpZW50Q3NzOiAnbGluZWFyLWdyYWRpZW50KDkwZGVnLCAjZThkODliIDAlLCAjZjBiNjczIDM1JSwgI2U2ODQ5YSA2OCUsICM5ZTZjZTAgMTAwJSknLFxuICAgIHN3YXRjaGVzOiBbXG4gICAgICB7XG4gICAgICAgIHdvcmQ6ICdicmlnaHQnLFxuICAgICAgICBjb2xvcjogJyNjZmI4NjMnLFxuICAgICAgICBnbG93Q29sb3I6ICcjZmFmMGJlJyxcbiAgICAgICAgc2t5VGludDogMHhlM2NhNmQsXG4gICAgICAgIHdhc2hBbHBoYTogMC4xNixcbiAgICAgICAgZm94RnJhbWU6IDAsXG4gICAgICAgIHBhcnRpY2xlU3R5bGU6ICdhdXJvcmEnLFxuICAgICAgICBwYXJ0aWNsZUludGVuc2l0eTogMC40NSxcbiAgICAgICAgbW9vZE5vdGU6ICdBIHdhcm0gY2FuZGxlbGl0IHNoZWVuIHRvdWNoZXMgdGhlIGNhbnZhcy4nLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgd29yZDogJ3NoaW5pbmcnLFxuICAgICAgICBjb2xvcjogJyNlMDk1NGEnLFxuICAgICAgICBnbG93Q29sb3I6ICcjZmZkNGEzJyxcbiAgICAgICAgc2t5VGludDogMHhmMGExNTEsXG4gICAgICAgIHdhc2hBbHBoYTogMC4yNCxcbiAgICAgICAgZm94RnJhbWU6IDEsXG4gICAgICAgIHBhcnRpY2xlU3R5bGU6ICdhdXJvcmEnLFxuICAgICAgICBwYXJ0aWNsZUludGVuc2l0eTogMC43OCxcbiAgICAgICAgbW9vZE5vdGU6ICdHb2xkZW4gc3RhcmxpZ2h0IHNoaW1tZXJzIGFjcm9zcyB0aGUgc3R1ZGlvIGNsZWFyaW5nIScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3b3JkOiAncmFkaWFudCcsXG4gICAgICAgIGNvbG9yOiAnI2Q5NjY4OCcsXG4gICAgICAgIGdsb3dDb2xvcjogJyNmZmI1Y2MnLFxuICAgICAgICBza3lUaW50OiAweGViNzM5OSxcbiAgICAgICAgd2FzaEFscGhhOiAwLjMyLFxuICAgICAgICBmb3hGcmFtZTogMyxcbiAgICAgICAgcGFydGljbGVTdHlsZTogJ2F1cm9yYScsXG4gICAgICAgIHBhcnRpY2xlSW50ZW5zaXR5OiAxLjE1LFxuICAgICAgICBtb29kTm90ZTogJ1Bhc3RlbCBhdXJvcmEgcmliYm9ucyBibG9vbSBhY3Jvc3MgdGhlIG1hZ2ljYWwgdHdpbGlnaHQgc2t5IScsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICB3b3JkOiAnZGF6emxpbmcnLFxuICAgICAgICBjb2xvcjogJyM4ODU0Y2MnLFxuICAgICAgICBnbG93Q29sb3I6ICcjZDliOGZmJyxcbiAgICAgICAgc2t5VGludDogMHg5OTYzZTAsXG4gICAgICAgIHdhc2hBbHBoYTogMC40LFxuICAgICAgICBmb3hGcmFtZTogMyxcbiAgICAgICAgcGFydGljbGVTdHlsZTogJ2F1cm9yYScsXG4gICAgICAgIHBhcnRpY2xlSW50ZW5zaXR5OiAxLjQ1LFxuICAgICAgICBtb29kTm90ZTogJ0EgbHVtaW5vdXMgc3ltcGhvbnkgb2Ygc3RhcmxpZ2h0IGlsbHVtaW5hdGVzIHRoZSB3aG9sZSBmb3Jlc3QhJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHsgU1RPUllfUk9VTkRTIH0gZnJvbSAnLi4vZGF0YS9yb3VuZHMnO1xuaW1wb3J0IHR5cGUgeyBHYW1lU2NyZWVuLCBHYW1lU3RhdGVTbmFwc2hvdCwgUm91bmRQaGFzZSwgU3RvcnlSb3VuZCwgU3lub255bVN3YXRjaCB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB0eXBlIHsgU3R1ZGlvQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7IFN0dWRpb1NjZW5lIH0gZnJvbSAnLi4vc2NlbmVzL1N0dWRpb1NjZW5lJztcblxuaW50ZXJmYWNlIERyYWdTZXNzaW9uIHtcbiAgc291cmNlOiAndHJheScgfCAnc2xvdCcgfCAncGhhc2UyJztcbiAgd29yZDogc3RyaW5nO1xuICBmcm9tU2xvdEluZGV4OiBudW1iZXI7XG4gIHN0YXJ0WDogbnVtYmVyO1xuICBzdGFydFk6IG51bWJlcjtcbiAgbW92ZWQ6IGJvb2xlYW47XG4gIGdob3N0OiBIVE1MRWxlbWVudCB8IG51bGw7XG59XG5cbmV4cG9ydCBjbGFzcyBTdHVkaW9VSSB7XG4gIHByaXZhdGUgYXVkaW86IFN0dWRpb0F1ZGlvO1xuICBwcml2YXRlIHNjZW5lOiBTdHVkaW9TY2VuZTtcblxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGhhc2U6IFJvdW5kUGhhc2UgPSAnb3JkZXInO1xuICBwcml2YXRlIHJvdW5kSW5kZXggPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBzdGFycyA9IDA7XG4gIHByaXZhdGUgcm91bmRNaXN0YWtlcyA9IDA7XG4gIHByaXZhdGUgcGFpbnRlZFdvcmRzOiBzdHJpbmdbXSA9IFtdO1xuICBwcml2YXRlIGFjdGl2ZVdvcmQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuXG4gIC8vIFBoYXNlIDEgc3RhdGVcbiAgcHJpdmF0ZSBzbG90V29yZHM6IChzdHJpbmcgfCBudWxsKVtdID0gW107XG4gIHByaXZhdGUgbG9ja2VkU2xvdHM6IGJvb2xlYW5bXSA9IFtdO1xuICBwcml2YXRlIHRyYXlPcmRlcjogc3RyaW5nW10gPSBbXTtcbiAgcHJpdmF0ZSBzZWxlY3RlZFdvcmQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdTZXNzaW9uOiBEcmFnU2Vzc2lvbiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGZlZWRiYWNrVGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGNoZWNrVGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIC8vIERPTSBlbGVtZW50c1xuICBwcml2YXRlIHRvcEh1ZCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0b3J5UmVnaW9uITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcGFsZXR0ZURvY2shOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjb21wbGV0ZU92ZXJsYXkhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGFydEJ0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHBsYXlBZ2FpbkJ0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIG11dGVCdG4hOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHJvdW5kUGlsbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHBoYXNlUGlsbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNjb3JlUGlsbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0b3J5Q2FyZCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0b3J5Q2FwdGlvbiE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRhcmdldE1ldGVyITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZmVlZGJhY2tCYW5uZXIhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdHJpcExlZnRMYWJlbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0cmlwUmlnaHRMYWJlbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0cmlwSW5zdHJ1Y3Rpb24hOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBncmFkaWVudFN0cmlwITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3dhdGNoVHJheSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZpbmFsU2NvcmVFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZpbmFsU3RhcnNFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZpbmFsU2NlbmVzRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBnYWxsZXJ5R3JpZEVsITogSFRNTEVsZW1lbnQ7XG5cbiAgY29uc3RydWN0b3IoYXVkaW86IFN0dWRpb0F1ZGlvLCBzY2VuZTogU3R1ZGlvU2NlbmUpIHtcbiAgICB0aGlzLmF1ZGlvID0gYXVkaW87XG4gICAgdGhpcy5zY2VuZSA9IHNjZW5lO1xuICAgIHRoaXMuYmluZEVsZW1lbnRzKCk7XG4gICAgdGhpcy5iaW5kR2xvYmFsRXZlbnRzKCk7XG4gICAgdGhpcy51cGRhdGVNdXRlQnV0dG9uKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFbGVtZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLnRvcEh1ZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b3AtaHVkJykhO1xuICAgIHRoaXMuc3RvcnlSZWdpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RvcnktcmVnaW9uJykhO1xuICAgIHRoaXMucGFsZXR0ZURvY2sgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGFsZXR0ZS1kb2NrJykhO1xuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gICAgdGhpcy5jb21wbGV0ZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29tcGxldGUtb3ZlcmxheScpITtcbiAgICB0aGlzLnN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXJ0LWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMucGxheUFnYWluQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BsYXktYWdhaW4tYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5tdXRlQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ211dGUtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLnJvdW5kUGlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyb3VuZC1waWxsJykhO1xuICAgIHRoaXMucGhhc2VQaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BoYXNlLXBpbGwnKSE7XG4gICAgdGhpcy5zY29yZVBpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2NvcmUtcGlsbCcpITtcbiAgICB0aGlzLnN0b3J5Q2FyZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdG9yeS1jYXJkJykhO1xuICAgIHRoaXMuc3RvcnlDYXB0aW9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0b3J5LWNhcHRpb24nKSE7XG4gICAgdGhpcy50YXJnZXRNZXRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0YXJnZXQtbWV0ZXInKSE7XG4gICAgdGhpcy5mZWVkYmFja0Jhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmZWVkYmFjay1iYW5uZXInKSE7XG4gICAgdGhpcy5zdHJpcExlZnRMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdHJpcC1sZWZ0LWxhYmVsJykhO1xuICAgIHRoaXMuc3RyaXBSaWdodExhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0cmlwLXJpZ2h0LWxhYmVsJykhO1xuICAgIHRoaXMuc3RyaXBJbnN0cnVjdGlvbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdHJpcC1pbnN0cnVjdGlvbicpITtcbiAgICB0aGlzLmdyYWRpZW50U3RyaXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ3JhZGllbnQtc3RyaXAnKSE7XG4gICAgdGhpcy5zd2F0Y2hUcmF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N3YXRjaC10cmF5JykhO1xuICAgIHRoaXMuZmluYWxTY29yZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZpbmFsLXNjb3JlJykhO1xuICAgIHRoaXMuZmluYWxTdGFyc0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZpbmFsLXN0YXJzJykhO1xuICAgIHRoaXMuZmluYWxTY2VuZXNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmaW5hbC1zY2VuZXMnKSE7XG4gICAgdGhpcy5nYWxsZXJ5R3JpZEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbGxlcnktZ3JpZCcpITtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEdsb2JhbEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zdGFydEdhbWUoKSk7XG4gICAgdGhpcy5wbGF5QWdhaW5CdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpKTtcbiAgICB0aGlzLm11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUJ1dHRvbigpO1xuICAgIH0pO1xuXG4gICAgLy8gVGFwIGFueXdoZXJlIG9uIHRpdGxlIG92ZXJsYXkgdG8gc3RhcnQgb25jZSByZWFkeVxuICAgIHRoaXMudGl0bGVPdmVybGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGlmIChlLnRhcmdldCA9PT0gdGhpcy50aXRsZU92ZXJsYXkgJiYgIXRoaXMuc3RhcnRCdG4uZGlzYWJsZWQpIHtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgKGUpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAhdGhpcy5zdGFydEJ0bi5kaXNhYmxlZCAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHRoaXMucGhhc2UgPT09ICdwYWludGVkJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmFkdmFuY2VSb3VuZCgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyAmJiAoZS5rZXkgPT09ICdFbnRlcicgfHwgZS5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgKGUpID0+IHRoaXMub25Qb2ludGVyTW92ZShlKSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIChlKSA9PiB0aGlzLm9uUG9pbnRlclVwKGUpKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmNhbmNlbCcsICgpID0+IHRoaXMuY2FuY2VsRHJhZygpKTtcbiAgfVxuXG4gIHB1YmxpYyBtYXJrU2NlbmVSZWFkeSgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0QnRuLmRpc2FibGVkID0gZmFsc2U7XG4gICAgdGhpcy5zdGFydEJ0bi50ZXh0Q29udGVudCA9ICdTdGFydCBQYWludGluZyc7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU11dGVCdXR0b24oKTogdm9pZCB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgICB0aGlzLm11dGVCdG4udGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG4gICAgdGhpcy5tdXRlQnRuLnNldEF0dHJpYnV0ZSgnYXJpYS1sYWJlbCcsIG11dGVkID8gJ1VubXV0ZSBBdWRpbycgOiAnTXV0ZSBBdWRpbycpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGFydEJ0bi5kaXNhYmxlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDaGltZSgpO1xuXG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5yb3VuZEluZGV4ID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnN0YXJzID0gMDtcbiAgICB0aGlzLnBhaW50ZWRXb3JkcyA9IFtdO1xuICAgIHRoaXMuYWN0aXZlV29yZCA9IG51bGw7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdodWQtaGlkZGVuJyk7XG4gICAgdGhpcy5jb21wbGV0ZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaHVkLWhpZGRlbicpO1xuICAgIHRoaXMudG9wSHVkLmNsYXNzTGlzdC5yZW1vdmUoJ2h1ZC1oaWRkZW4nKTtcbiAgICB0aGlzLnN0b3J5UmVnaW9uLmNsYXNzTGlzdC5yZW1vdmUoJ2h1ZC1oaWRkZW4nKTtcbiAgICB0aGlzLnBhbGV0dGVEb2NrLmNsYXNzTGlzdC5yZW1vdmUoJ2h1ZC1oaWRkZW4nKTtcblxuICAgIHRoaXMubG9hZFJvdW5kKDApO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDdXJyZW50Um91bmQoKTogU3RvcnlSb3VuZCB7XG4gICAgcmV0dXJuIFNUT1JZX1JPVU5EU1tNYXRoLm1pbih0aGlzLnJvdW5kSW5kZXgsIFNUT1JZX1JPVU5EUy5sZW5ndGggLSAxKV07XG4gIH1cblxuICBwcml2YXRlIGdldFN3YXRjaEJ5V29yZChyb3VuZDogU3RvcnlSb3VuZCwgd29yZDogc3RyaW5nKTogU3lub255bVN3YXRjaCB8IHVuZGVmaW5lZCB7XG4gICAgcmV0dXJuIHJvdW5kLnN3YXRjaGVzLmZpbmQoKHMpID0+IHMud29yZCA9PT0gd29yZCk7XG4gIH1cblxuICBwcml2YXRlIGxvYWRSb3VuZChpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuY2hlY2tUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLmNoZWNrVGltZXIpO1xuICAgICAgdGhpcy5jaGVja1RpbWVyID0gbnVsbDtcbiAgICB9XG5cbiAgICB0aGlzLnJvdW5kSW5kZXggPSBpbmRleDtcbiAgICB0aGlzLnBoYXNlID0gJ29yZGVyJztcbiAgICB0aGlzLnJvdW5kTWlzdGFrZXMgPSAwO1xuICAgIHRoaXMuc2VsZWN0ZWRXb3JkID0gbnVsbDtcbiAgICB0aGlzLmFjdGl2ZVdvcmQgPSBudWxsO1xuXG4gICAgY29uc3Qgcm91bmQgPSB0aGlzLmdldEN1cnJlbnRSb3VuZCgpO1xuICAgIHRoaXMuc2xvdFdvcmRzID0gbmV3IEFycmF5KHJvdW5kLnN3YXRjaGVzLmxlbmd0aCkuZmlsbChudWxsKTtcbiAgICB0aGlzLmxvY2tlZFNsb3RzID0gbmV3IEFycmF5KHJvdW5kLnN3YXRjaGVzLmxlbmd0aCkuZmlsbChmYWxzZSk7XG4gICAgdGhpcy50cmF5T3JkZXIgPSB0aGlzLnNodWZmbGVTd2F0Y2hlcyhyb3VuZC5zd2F0Y2hlcy5tYXAoKHMpID0+IHMud29yZCkpO1xuXG4gICAgdGhpcy5zY2VuZS5yZXNldFRvQ2FsbVR3aWxpZ2h0KCk7XG4gICAgdGhpcy5oaWRlRmVlZGJhY2soKTtcbiAgICB0aGlzLnJlbmRlckFsbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaHVmZmxlU3dhdGNoZXMod29yZHM6IHN0cmluZ1tdKTogc3RyaW5nW10ge1xuICAgIGNvbnN0IGFyciA9IFsuLi53b3Jkc107XG4gICAgLy8gRGV0ZXJtaW5pc3RpYy1zYWZlIEZpc2hlci1ZYXRlcyBlbnN1cmluZyBpdCBkb2VzIG5vdCBzdGFydCBhbHJlYWR5IHNvcnRlZFxuICAgIGZvciAobGV0IGF0dGVtcHQgPSAwOyBhdHRlbXB0IDwgNjsgYXR0ZW1wdCsrKSB7XG4gICAgICBmb3IgKGxldCBpID0gYXJyLmxlbmd0aCAtIDE7IGkgPiAwOyBpLS0pIHtcbiAgICAgICAgY29uc3QgaiA9IE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIChpICsgMSkpO1xuICAgICAgICBbYXJyW2ldLCBhcnJbal1dID0gW2FycltqXSwgYXJyW2ldXTtcbiAgICAgIH1cbiAgICAgIGlmIChhcnIuc29tZSgodywgaWR4KSA9PiB3ICE9PSB3b3Jkc1tpZHhdKSkge1xuICAgICAgICByZXR1cm4gYXJyO1xuICAgICAgfVxuICAgIH1cbiAgICAvLyBGYWxsYmFjayBzd2FwIGlmIHN0aWxsIGlkZW50aWNhbFxuICAgIFthcnJbMF0sIGFyclthcnIubGVuZ3RoIC0gMV1dID0gW2FyclthcnIubGVuZ3RoIC0gMV0sIGFyclswXV07XG4gICAgcmV0dXJuIGFycjtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQWxsKCk6IHZvaWQge1xuICAgIGNvbnN0IHJvdW5kID0gdGhpcy5nZXRDdXJyZW50Um91bmQoKTtcbiAgICB0aGlzLnJvdW5kUGlsbC50ZXh0Q29udGVudCA9IGBTY2VuZSAke3RoaXMucm91bmRJbmRleCArIDF9IC8gJHtTVE9SWV9ST1VORFMubGVuZ3RofWA7XG4gICAgdGhpcy5zY29yZVBpbGwudGV4dENvbnRlbnQgPSBgXHUyNjA1ICR7dGhpcy5zdGFyc30gIFx1MjAyMiAgJHt0aGlzLnNjb3JlfWA7XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ29yZGVyJykge1xuICAgICAgdGhpcy5waGFzZVBpbGwudGV4dENvbnRlbnQgPSAnU3RlcCAxOiBPcmRlciBTd2F0Y2hlcyc7XG4gICAgICB0aGlzLnN0cmlwSW5zdHJ1Y3Rpb24udGV4dENvbnRlbnQgPSAnRHJhZyBvciB0YXAgc3dhdGNoZXMgdG8gb3JkZXIgdGhlbSBmcm9tIG1pbGQgdG8gaW50ZW5zZSc7XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnYnJ1c2gnKSB7XG4gICAgICB0aGlzLnBoYXNlUGlsbC50ZXh0Q29udGVudCA9ICdTdGVwIDI6IEJydXNoIHRoZSBTaGFkZSc7XG4gICAgICB0aGlzLnN0cmlwSW5zdHJ1Y3Rpb24udGV4dENvbnRlbnQgPSAnVGFwIG9yIGRyYWcgdGhlIG1hdGNoaW5nIHNoYWRlIGludG8gdGhlIHN0b3J5ISc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucGhhc2VQaWxsLnRleHRDb250ZW50ID0gJ1NjZW5lIFBhaW50ZWQhJztcbiAgICAgIHRoaXMuc3RyaXBJbnN0cnVjdGlvbi50ZXh0Q29udGVudCA9ICdCZWF1dGlmdWwgYnJ1c2h3b3JrISBBZG1pcmUgdGhlIHR3aWxpZ2h0IHRyYW5zZm9ybWF0aW9uLic7XG4gICAgfVxuXG4gICAgdGhpcy5zdHJpcExlZnRMYWJlbC50ZXh0Q29udGVudCA9IGBcdTIxOTAgJHtyb3VuZC5sZWZ0TGFiZWx9YDtcbiAgICB0aGlzLnN0cmlwUmlnaHRMYWJlbC50ZXh0Q29udGVudCA9IGAke3JvdW5kLnJpZ2h0TGFiZWx9IFx1MjE5MmA7XG5cbiAgICB0aGlzLnJlbmRlclN0b3J5Q2FwdGlvbihyb3VuZCk7XG4gICAgdGhpcy5yZW5kZXJHcmFkaWVudFN0cmlwKHJvdW5kKTtcbiAgICB0aGlzLnJlbmRlclN3YXRjaFRyYXkocm91bmQpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTdG9yeUNhcHRpb24ocm91bmQ6IFN0b3J5Um91bmQpOiB2b2lkIHtcbiAgICBjb25zdCB0YXJnZXRTd2F0Y2ggPSByb3VuZC5zd2F0Y2hlc1tyb3VuZC50YXJnZXRJbmRleF07XG4gICAgY29uc3QgaXNQYWludGVkID0gdGhpcy5waGFzZSA9PT0gJ3BhaW50ZWQnO1xuXG4gICAgdGhpcy5zdG9yeUNhcmQuY2xhc3NMaXN0LnRvZ2dsZSgnZHJvcC1yZWFkeScsIHRoaXMucGhhc2UgPT09ICdicnVzaCcpO1xuXG4gICAgdGhpcy5zdG9yeUNhcHRpb24uaW5uZXJIVE1MID0gJyc7XG4gICAgdGhpcy5zdG9yeUNhcHRpb24uYXBwZW5kQ2hpbGQoZG9jdW1lbnQuY3JlYXRlVGV4dE5vZGUocm91bmQuY2FwdGlvbkJlZm9yZSkpO1xuXG4gICAgY29uc3QgYmxhbmsgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgYmxhbmsuaWQgPSAnY2FwdGlvbi1ibGFuayc7XG4gICAgYmxhbmsuY2xhc3NOYW1lID0gJ2NhcHRpb24tYmxhbmsnO1xuICAgIGlmIChpc1BhaW50ZWQpIHtcbiAgICAgIGJsYW5rLmNsYXNzTGlzdC5hZGQoJ2ZpbGxlZCcpO1xuICAgICAgYmxhbmsuc3R5bGUuYmFja2dyb3VuZCA9IHRhcmdldFN3YXRjaC5jb2xvcjtcbiAgICAgIGJsYW5rLnRleHRDb250ZW50ID0gdGFyZ2V0U3dhdGNoLndvcmQ7XG4gICAgfSBlbHNlIHtcbiAgICAgIGJsYW5rLnRleHRDb250ZW50ID0gdGhpcy5waGFzZSA9PT0gJ2JydXNoJyA/ICdwYWludCBzaGFkZScgOiAnX19fJztcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnYnJ1c2gnKSB7XG4gICAgICAgIGJsYW5rLmNsYXNzTGlzdC5hZGQoJ3BoYXNlMi1wdWxzZScpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnN0b3J5Q2FwdGlvbi5hcHBlbmRDaGlsZChibGFuayk7XG4gICAgdGhpcy5zdG9yeUNhcHRpb24uYXBwZW5kQ2hpbGQoZG9jdW1lbnQuY3JlYXRlVGV4dE5vZGUocm91bmQuY2FwdGlvbkFmdGVyKSk7XG5cbiAgICAvLyBUYXJnZXQgSW50ZW5zaXR5IE1ldGVyXG4gICAgdGhpcy50YXJnZXRNZXRlci5pbm5lckhUTUwgPSAnJztcbiAgICBjb25zdCBsYWJlbCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICBsYWJlbC50ZXh0Q29udGVudCA9IGBUYXJnZXQgSW50ZW5zaXR5OiAke3JvdW5kLnRhcmdldExhYmVsfSAoJHtyb3VuZC50YXJnZXRJbmRleCArIDF9LyR7cm91bmQuc3dhdGNoZXMubGVuZ3RofSlgO1xuICAgIHRoaXMudGFyZ2V0TWV0ZXIuYXBwZW5kQ2hpbGQobGFiZWwpO1xuXG4gICAgY29uc3QgcGlwcyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICBwaXBzLmNsYXNzTmFtZSA9ICdpbnRlbnNpdHktcGlwcyc7XG4gICAgcm91bmQuc3dhdGNoZXMuZm9yRWFjaCgoc3csIGlkeCkgPT4ge1xuICAgICAgY29uc3QgcGlwID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgcGlwLmNsYXNzTmFtZSA9ICdpbnRlbnNpdHktcGlwJztcbiAgICAgIGlmIChpZHggPD0gcm91bmQudGFyZ2V0SW5kZXgpIHtcbiAgICAgICAgcGlwLmNsYXNzTGlzdC5hZGQoJ2FjdGl2ZScpO1xuICAgICAgICBwaXAuc3R5bGUuYmFja2dyb3VuZCA9IHN3LmNvbG9yO1xuICAgICAgfVxuICAgICAgcGlwcy5hcHBlbmRDaGlsZChwaXApO1xuICAgIH0pO1xuICAgIHRoaXMudGFyZ2V0TWV0ZXIuYXBwZW5kQ2hpbGQocGlwcyk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckdyYWRpZW50U3RyaXAocm91bmQ6IFN0b3J5Um91bmQpOiB2b2lkIHtcbiAgICBjb25zdCBjb3VudCA9IHJvdW5kLnN3YXRjaGVzLmxlbmd0aDtcbiAgICB0aGlzLmdyYWRpZW50U3RyaXAuc3R5bGUuYmFja2dyb3VuZCA9IHJvdW5kLmdyYWRpZW50Q3NzO1xuICAgIHRoaXMuZ3JhZGllbnRTdHJpcC5zdHlsZS5ncmlkVGVtcGxhdGVDb2x1bW5zID0gYHJlcGVhdCgke2NvdW50fSwgbWlubWF4KDAsIDFmcikpYDtcbiAgICB0aGlzLmdyYWRpZW50U3RyaXAuY2xhc3NMaXN0LnRvZ2dsZSgnb3JkZXJlZC1nbG93JywgdGhpcy5waGFzZSAhPT0gJ29yZGVyJyk7XG4gICAgdGhpcy5ncmFkaWVudFN0cmlwLmlubmVySFRNTCA9ICcnO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBzbG90ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBzbG90LmNsYXNzTmFtZSA9ICdzdHJpcC1zbG90JztcbiAgICAgIHNsb3QuZGF0YXNldC5zbG90SW5kZXggPSBTdHJpbmcoaSk7XG5cbiAgICAgIGNvbnN0IHdvcmQgPSB0aGlzLnNsb3RXb3Jkc1tpXTtcbiAgICAgIGlmICh3b3JkKSB7XG4gICAgICAgIHNsb3QuY2xhc3NMaXN0LmFkZCgnc2xvdC1maWxsZWQnKTtcbiAgICAgICAgaWYgKHRoaXMubG9ja2VkU2xvdHNbaV0pIHtcbiAgICAgICAgICBzbG90LmNsYXNzTGlzdC5hZGQoJ3Nsb3QtbG9ja2VkJyk7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3Qgc3cgPSB0aGlzLmdldFN3YXRjaEJ5V29yZChyb3VuZCwgd29yZCkhO1xuICAgICAgICBjb25zdCBjaGlwID0gdGhpcy5jcmVhdGVTd2F0Y2hDaGlwKHN3LCB0cnVlLCBpKTtcbiAgICAgICAgc2xvdC5hcHBlbmRDaGlsZChjaGlwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHBoID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgICBwaC5jbGFzc05hbWUgPSAnc2xvdC1wbGFjZWhvbGRlcic7XG4gICAgICAgIHBoLnRleHRDb250ZW50ID0gYCR7aSArIDF9YDtcbiAgICAgICAgc2xvdC5hcHBlbmRDaGlsZChwaCk7XG4gICAgICB9XG5cbiAgICAgIHNsb3QuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnb3JkZXInICYmIHRoaXMuc2VsZWN0ZWRXb3JkICYmICF0aGlzLmxvY2tlZFNsb3RzW2ldKSB7XG4gICAgICAgICAgdGhpcy5wbGFjZVdvcmRJblNsb3QodGhpcy5zZWxlY3RlZFdvcmQsIGkpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5ncmFkaWVudFN0cmlwLmFwcGVuZENoaWxkKHNsb3QpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU3dhdGNoVHJheShyb3VuZDogU3RvcnlSb3VuZCk6IHZvaWQge1xuICAgIHRoaXMuc3dhdGNoVHJheS5pbm5lckhUTUwgPSAnJztcblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnb3JkZXInKSB7XG4gICAgICBjb25zdCBwbGFjZWRTZXQgPSBuZXcgU2V0KHRoaXMuc2xvdFdvcmRzLmZpbHRlcigodyk6IHcgaXMgc3RyaW5nID0+IHcgIT09IG51bGwpKTtcbiAgICAgIGZvciAoY29uc3Qgd29yZCBvZiB0aGlzLnRyYXlPcmRlcikge1xuICAgICAgICBpZiAocGxhY2VkU2V0Lmhhcyh3b3JkKSkgY29udGludWU7XG4gICAgICAgIGNvbnN0IHN3ID0gdGhpcy5nZXRTd2F0Y2hCeVdvcmQocm91bmQsIHdvcmQpITtcbiAgICAgICAgY29uc3QgY2hpcCA9IHRoaXMuY3JlYXRlU3dhdGNoQ2hpcChzdywgZmFsc2UsIC0xKTtcbiAgICAgICAgdGhpcy5zd2F0Y2hUcmF5LmFwcGVuZENoaWxkKGNoaXApO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ2JydXNoJykge1xuICAgICAgY29uc3QgaGludCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgaGludC5zdHlsZS5mb250U2l6ZSA9ICcxNHB4JztcbiAgICAgIGhpbnQuc3R5bGUuZm9udFdlaWdodCA9ICc3MDAnO1xuICAgICAgaGludC5zdHlsZS5jb2xvciA9ICcjNGEzNTY2JztcbiAgICAgIGhpbnQudGV4dENvbnRlbnQgPSBgQnJ1c2ggdGhlIFwiJHtyb3VuZC50YXJnZXRMYWJlbH1cIiB3b3JkIGZyb20gdGhlIGNvbG9yIHN0cmlwIGFib3ZlIGludG8gdGhlIHN0b3J5IWA7XG4gICAgICB0aGlzLnN3YXRjaFRyYXkuYXBwZW5kQ2hpbGQoaGludCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IG5leHRCdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIG5leHRCdG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgbmV4dEJ0bi5pZCA9ICduZXh0LXNjZW5lLWJ0bic7XG4gICAgICBuZXh0QnRuLmNsYXNzTmFtZSA9ICdwcmltYXJ5LWJ0bic7XG4gICAgICBjb25zdCBpc0xhc3QgPSB0aGlzLnJvdW5kSW5kZXggPj0gU1RPUllfUk9VTkRTLmxlbmd0aCAtIDE7XG4gICAgICBuZXh0QnRuLnRleHRDb250ZW50ID0gaXNMYXN0ID8gJ1NlZSBTdHVkaW8gR2FsbGVyeSBcdTIxOTInIDogJ05leHQgU2NlbmUgXHUyMTkyJztcbiAgICAgIG5leHRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFkdmFuY2VSb3VuZCgpKTtcbiAgICAgIHRoaXMuc3dhdGNoVHJheS5hcHBlbmRDaGlsZChuZXh0QnRuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVN3YXRjaENoaXAoc3dhdGNoOiBTeW5vbnltU3dhdGNoLCBpblNsb3Q6IGJvb2xlYW4sIHNsb3RJbmRleDogbnVtYmVyKTogSFRNTEVsZW1lbnQge1xuICAgIGNvbnN0IGNoaXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICBjaGlwLnR5cGUgPSAnYnV0dG9uJztcbiAgICBjaGlwLmNsYXNzTmFtZSA9ICdzd2F0Y2gtY2hpcCc7XG4gICAgY2hpcC5kYXRhc2V0LndvcmQgPSBzd2F0Y2gud29yZDtcblxuICAgIGlmIChpblNsb3QpIHtcbiAgICAgIGNoaXAuY2xhc3NMaXN0LmFkZCgnaW4tc2xvdCcpO1xuICAgIH1cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ29yZGVyJyAmJiB0aGlzLnNlbGVjdGVkV29yZCA9PT0gc3dhdGNoLndvcmQpIHtcbiAgICAgIGNoaXAuY2xhc3NMaXN0LmFkZCgnc2VsZWN0ZWQnKTtcbiAgICB9XG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdicnVzaCcpIHtcbiAgICAgIGNoaXAuY2xhc3NMaXN0LmFkZCgncGhhc2UyLXNlbGVjdGFibGUnKTtcbiAgICB9XG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdwYWludGVkJyAmJiBzd2F0Y2gud29yZCA9PT0gdGhpcy5nZXRDdXJyZW50Um91bmQoKS5zd2F0Y2hlc1t0aGlzLmdldEN1cnJlbnRSb3VuZCgpLnRhcmdldEluZGV4XS53b3JkKSB7XG4gICAgICBjaGlwLmNsYXNzTGlzdC5hZGQoJ3RhcmdldC1wYWludGVkJyk7XG4gICAgfVxuXG4gICAgY29uc3QgZGFiID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgIGRhYi5jbGFzc05hbWUgPSAnc3dhdGNoLWRhYic7XG4gICAgZGFiLnN0eWxlLmJhY2tncm91bmQgPSBzd2F0Y2guY29sb3I7XG4gICAgY2hpcC5hcHBlbmRDaGlsZChkYWIpO1xuXG4gICAgY29uc3QgdGV4dCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICB0ZXh0LnRleHRDb250ZW50ID0gc3dhdGNoLndvcmQ7XG4gICAgY2hpcC5hcHBlbmRDaGlsZCh0ZXh0KTtcblxuICAgIGNoaXAuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdwYWludGVkJykgcmV0dXJuO1xuICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdvcmRlcicgJiYgaW5TbG90ICYmIHRoaXMubG9ja2VkU2xvdHNbc2xvdEluZGV4XSkgcmV0dXJuO1xuXG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICAgIHRoaXMuZHJhZ1Nlc3Npb24gPSB7XG4gICAgICAgIHNvdXJjZTogdGhpcy5waGFzZSA9PT0gJ2JydXNoJyA/ICdwaGFzZTInIDogaW5TbG90ID8gJ3Nsb3QnIDogJ3RyYXknLFxuICAgICAgICB3b3JkOiBzd2F0Y2gud29yZCxcbiAgICAgICAgZnJvbVNsb3RJbmRleDogc2xvdEluZGV4LFxuICAgICAgICBzdGFydFg6IGUuY2xpZW50WCxcbiAgICAgICAgc3RhcnRZOiBlLmNsaWVudFksXG4gICAgICAgIG1vdmVkOiBmYWxzZSxcbiAgICAgICAgZ2hvc3Q6IG51bGwsXG4gICAgICB9O1xuICAgIH0pO1xuXG4gICAgcmV0dXJuIGNoaXA7XG4gIH1cblxuICBwcml2YXRlIG9uUG9pbnRlck1vdmUoZTogUG9pbnRlckV2ZW50KTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmRyYWdTZXNzaW9uKSByZXR1cm47XG4gICAgY29uc3QgZHggPSBlLmNsaWVudFggLSB0aGlzLmRyYWdTZXNzaW9uLnN0YXJ0WDtcbiAgICBjb25zdCBkeSA9IGUuY2xpZW50WSAtIHRoaXMuZHJhZ1Nlc3Npb24uc3RhcnRZO1xuICAgIGlmICghdGhpcy5kcmFnU2Vzc2lvbi5tb3ZlZCAmJiBNYXRoLmh5cG90KGR4LCBkeSkgPiA4KSB7XG4gICAgICB0aGlzLmRyYWdTZXNzaW9uLm1vdmVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuY3JlYXRlRHJhZ0dob3N0KHRoaXMuZHJhZ1Nlc3Npb24ud29yZCwgZS5jbGllbnRYLCBlLmNsaWVudFkpO1xuICAgIH1cbiAgICBpZiAodGhpcy5kcmFnU2Vzc2lvbi5naG9zdCkge1xuICAgICAgdGhpcy5kcmFnU2Vzc2lvbi5naG9zdC5zdHlsZS5sZWZ0ID0gYCR7ZS5jbGllbnRYfXB4YDtcbiAgICAgIHRoaXMuZHJhZ1Nlc3Npb24uZ2hvc3Quc3R5bGUudG9wID0gYCR7ZS5jbGllbnRZfXB4YDtcbiAgICAgIHRoaXMuaGlnaGxpZ2h0RHJvcFRhcmdldChlLmNsaWVudFgsIGUuY2xpZW50WSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvblBvaW50ZXJVcChlOiBQb2ludGVyRXZlbnQpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZHJhZ1Nlc3Npb24pIHJldHVybjtcbiAgICBjb25zdCBzZXNzaW9uID0gdGhpcy5kcmFnU2Vzc2lvbjtcbiAgICB0aGlzLmRyYWdTZXNzaW9uID0gbnVsbDtcblxuICAgIGlmIChzZXNzaW9uLmdob3N0KSB7XG4gICAgICBzZXNzaW9uLmdob3N0LnJlbW92ZSgpO1xuICAgIH1cbiAgICB0aGlzLmNsZWFyRHJvcEhpZ2hsaWdodHMoKTtcblxuICAgIGlmICghc2Vzc2lvbi5tb3ZlZCkge1xuICAgICAgLy8gVHJlYXQgYXMgYSBjbGljayAvIHRhcCFcbiAgICAgIHRoaXMuaGFuZGxlQ2hpcFRhcChzZXNzaW9uLndvcmQsIHNlc3Npb24uc291cmNlLCBzZXNzaW9uLmZyb21TbG90SW5kZXgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIEhhbmRsZSBkcm9wXG4gICAgaWYgKHNlc3Npb24uc291cmNlID09PSAncGhhc2UyJykge1xuICAgICAgY29uc3Qgc3RvcnlSZWN0ID0gdGhpcy5zdG9yeUNhcmQuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICAvLyBHZW5lcm91cyBkcm9wIHpvbmU6IHN0b3J5IGNhcmQgT1IgYW55d2hlcmUgYWJvdmUgdGhlIHBhbGV0dGUgZG9ja1xuICAgICAgY29uc3QgZG9ja1JlY3QgPSB0aGlzLnBhbGV0dGVEb2NrLmdldEJvdW5kaW5nQ2xpZW50UmVjdCgpO1xuICAgICAgaWYgKFxuICAgICAgICAoZS5jbGllbnRYID49IHN0b3J5UmVjdC5sZWZ0IC0gMzAgJiZcbiAgICAgICAgICBlLmNsaWVudFggPD0gc3RvcnlSZWN0LnJpZ2h0ICsgMzAgJiZcbiAgICAgICAgICBlLmNsaWVudFkgPj0gc3RvcnlSZWN0LnRvcCAtIDMwICYmXG4gICAgICAgICAgZS5jbGllbnRZIDw9IHN0b3J5UmVjdC5ib3R0b20gKyA0MCkgfHxcbiAgICAgICAgZS5jbGllbnRZIDwgZG9ja1JlY3QudG9wIC0gMTBcbiAgICAgICkge1xuICAgICAgICB0aGlzLmF0dGVtcHRCcnVzaFdvcmQoc2Vzc2lvbi53b3JkKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBQaGFzZSAxIGRyb3Agb250byBhIHN0cmlwIHNsb3RcbiAgICBjb25zdCBzbG90cyA9IHRoaXMuZ3JhZGllbnRTdHJpcC5xdWVyeVNlbGVjdG9yQWxsPEhUTUxFbGVtZW50PignLnN0cmlwLXNsb3QnKTtcbiAgICBsZXQgZHJvcHBlZFNsb3QgPSAtMTtcbiAgICBzbG90cy5mb3JFYWNoKChzbG90RWwpID0+IHtcbiAgICAgIGNvbnN0IHJlY3QgPSBzbG90RWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBpZiAoZS5jbGllbnRYID49IHJlY3QubGVmdCAtIDggJiYgZS5jbGllbnRYIDw9IHJlY3QucmlnaHQgKyA4ICYmIGUuY2xpZW50WSA+PSByZWN0LnRvcCAtIDE0ICYmIGUuY2xpZW50WSA8PSByZWN0LmJvdHRvbSArIDE0KSB7XG4gICAgICAgIGRyb3BwZWRTbG90ID0gTnVtYmVyKHNsb3RFbC5kYXRhc2V0LnNsb3RJbmRleCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBpZiAoZHJvcHBlZFNsb3QgPj0gMCAmJiAhdGhpcy5sb2NrZWRTbG90c1tkcm9wcGVkU2xvdF0pIHtcbiAgICAgIHRoaXMucGxhY2VXb3JkSW5TbG90KHNlc3Npb24ud29yZCwgZHJvcHBlZFNsb3QpO1xuICAgIH0gZWxzZSBpZiAoc2Vzc2lvbi5zb3VyY2UgPT09ICdzbG90JyAmJiBzZXNzaW9uLmZyb21TbG90SW5kZXggPj0gMCkge1xuICAgICAgLy8gRHJvcHBlZCBvdXRzaWRlIHN0cmlwOiByZXR1cm4gdG8gdHJheVxuICAgICAgdGhpcy5zbG90V29yZHNbc2Vzc2lvbi5mcm9tU2xvdEluZGV4XSA9IG51bGw7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlQbGFjZSgpO1xuICAgICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNhbmNlbERyYWcoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZHJhZ1Nlc3Npb24/Lmdob3N0KSB7XG4gICAgICB0aGlzLmRyYWdTZXNzaW9uLmdob3N0LnJlbW92ZSgpO1xuICAgIH1cbiAgICB0aGlzLmRyYWdTZXNzaW9uID0gbnVsbDtcbiAgICB0aGlzLmNsZWFyRHJvcEhpZ2hsaWdodHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlRHJhZ0dob3N0KHdvcmQ6IHN0cmluZywgeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCByb3VuZCA9IHRoaXMuZ2V0Q3VycmVudFJvdW5kKCk7XG4gICAgY29uc3Qgc3cgPSB0aGlzLmdldFN3YXRjaEJ5V29yZChyb3VuZCwgd29yZCk7XG4gICAgaWYgKCFzdyB8fCAhdGhpcy5kcmFnU2Vzc2lvbikgcmV0dXJuO1xuXG4gICAgY29uc3QgZ2hvc3QgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBnaG9zdC5jbGFzc05hbWUgPSAnc3dhdGNoLWNoaXAgZHJhZy1naG9zdCc7XG4gICAgZ2hvc3Quc3R5bGUubGVmdCA9IGAke3h9cHhgO1xuICAgIGdob3N0LnN0eWxlLnRvcCA9IGAke3l9cHhgO1xuXG4gICAgY29uc3QgZGFiID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgIGRhYi5jbGFzc05hbWUgPSAnc3dhdGNoLWRhYic7XG4gICAgZGFiLnN0eWxlLmJhY2tncm91bmQgPSBzdy5jb2xvcjtcbiAgICBnaG9zdC5hcHBlbmRDaGlsZChkYWIpO1xuXG4gICAgY29uc3QgdHh0ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgIHR4dC50ZXh0Q29udGVudCA9IHN3LndvcmQ7XG4gICAgZ2hvc3QuYXBwZW5kQ2hpbGQodHh0KTtcblxuICAgIGRvY3VtZW50LmJvZHkuYXBwZW5kQ2hpbGQoZ2hvc3QpO1xuICAgIHRoaXMuZHJhZ1Nlc3Npb24uZ2hvc3QgPSBnaG9zdDtcbiAgfVxuXG4gIHByaXZhdGUgaGlnaGxpZ2h0RHJvcFRhcmdldCh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJEcm9wSGlnaGxpZ2h0cygpO1xuICAgIGlmICghdGhpcy5kcmFnU2Vzc2lvbikgcmV0dXJuO1xuICAgIGlmICh0aGlzLmRyYWdTZXNzaW9uLnNvdXJjZSA9PT0gJ3BoYXNlMicpIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2xvdHMgPSB0aGlzLmdyYWRpZW50U3RyaXAucXVlcnlTZWxlY3RvckFsbDxIVE1MRWxlbWVudD4oJy5zdHJpcC1zbG90Jyk7XG4gICAgc2xvdHMuZm9yRWFjaCgoc2xvdEVsKSA9PiB7XG4gICAgICBjb25zdCBpZHggPSBOdW1iZXIoc2xvdEVsLmRhdGFzZXQuc2xvdEluZGV4KTtcbiAgICAgIGlmICh0aGlzLmxvY2tlZFNsb3RzW2lkeF0pIHJldHVybjtcbiAgICAgIGNvbnN0IHJlY3QgPSBzbG90RWwuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgICBpZiAoeCA+PSByZWN0LmxlZnQgLSA4ICYmIHggPD0gcmVjdC5yaWdodCArIDggJiYgeSA+PSByZWN0LnRvcCAtIDE0ICYmIHkgPD0gcmVjdC5ib3R0b20gKyAxNCkge1xuICAgICAgICBzbG90RWwuY2xhc3NMaXN0LmFkZCgnc2xvdC1ob3ZlcicpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckRyb3BIaWdobGlnaHRzKCk6IHZvaWQge1xuICAgIHRoaXMuZ3JhZGllbnRTdHJpcC5xdWVyeVNlbGVjdG9yQWxsKCcuc2xvdC1ob3ZlcicpLmZvckVhY2goKGVsKSA9PiBlbC5jbGFzc0xpc3QucmVtb3ZlKCdzbG90LWhvdmVyJykpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVDaGlwVGFwKHdvcmQ6IHN0cmluZywgc291cmNlOiAndHJheScgfCAnc2xvdCcgfCAncGhhc2UyJywgZnJvbVNsb3RJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdicnVzaCcgfHwgc291cmNlID09PSAncGhhc2UyJykge1xuICAgICAgdGhpcy5hdHRlbXB0QnJ1c2hXb3JkKHdvcmQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChzb3VyY2UgPT09ICd0cmF5Jykge1xuICAgICAgaWYgKHRoaXMuc2VsZWN0ZWRXb3JkID09PSB3b3JkKSB7XG4gICAgICAgIC8vIENvbnZlbmllbmNlOiBzZWNvbmQgdGFwIGF1dG8tcGxhY2VzIGludG8gZmlyc3QgZW1wdHkgc2xvdFxuICAgICAgICBjb25zdCBmaXJzdEVtcHR5ID0gdGhpcy5zbG90V29yZHMuZmluZEluZGV4KCh3KSA9PiB3ID09PSBudWxsKTtcbiAgICAgICAgaWYgKGZpcnN0RW1wdHkgPj0gMCkge1xuICAgICAgICAgIHRoaXMucGxhY2VXb3JkSW5TbG90KHdvcmQsIGZpcnN0RW1wdHkpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnNlbGVjdGVkV29yZCA9IG51bGw7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNlbGVjdGVkV29yZCA9IHdvcmQ7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVBsYWNlKCk7XG4gICAgICB9XG4gICAgICB0aGlzLnJlbmRlckFsbCgpO1xuICAgIH0gZWxzZSBpZiAoc291cmNlID09PSAnc2xvdCcgJiYgZnJvbVNsb3RJbmRleCA+PSAwICYmICF0aGlzLmxvY2tlZFNsb3RzW2Zyb21TbG90SW5kZXhdKSB7XG4gICAgICBpZiAodGhpcy5zZWxlY3RlZFdvcmQgJiYgdGhpcy5zZWxlY3RlZFdvcmQgIT09IHdvcmQpIHtcbiAgICAgICAgdGhpcy5wbGFjZVdvcmRJblNsb3QodGhpcy5zZWxlY3RlZFdvcmQsIGZyb21TbG90SW5kZXgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gUmV0dXJuIHVubG9ja2VkIGNoaXAgdG8gdHJheVxuICAgICAgICB0aGlzLnNsb3RXb3Jkc1tmcm9tU2xvdEluZGV4XSA9IG51bGw7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRXb3JkID0gbnVsbDtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5UGxhY2UoKTtcbiAgICAgICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBsYWNlV29yZEluU2xvdCh3b3JkOiBzdHJpbmcsIHRhcmdldFNsb3Q6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnb3JkZXInIHx8IHRoaXMubG9ja2VkU2xvdHNbdGFyZ2V0U2xvdF0pIHJldHVybjtcblxuICAgIC8vIFJlbW92ZSBmcm9tIGFueSBwcmV2aW91cyB1bmxvY2tlZCBzbG90XG4gICAgY29uc3QgcHJldklkeCA9IHRoaXMuc2xvdFdvcmRzLmluZGV4T2Yod29yZCk7XG4gICAgY29uc3QgZXhpc3RpbmdJblRhcmdldCA9IHRoaXMuc2xvdFdvcmRzW3RhcmdldFNsb3RdO1xuICAgIGlmIChwcmV2SWR4ID49IDApIHtcbiAgICAgIHRoaXMuc2xvdFdvcmRzW3ByZXZJZHhdID0gZXhpc3RpbmdJblRhcmdldDtcbiAgICB9XG5cbiAgICB0aGlzLnNsb3RXb3Jkc1t0YXJnZXRTbG90XSA9IHdvcmQ7XG4gICAgdGhpcy5zZWxlY3RlZFdvcmQgPSBudWxsO1xuICAgIHRoaXMuYXVkaW8ucGxheVBsYWNlKCk7XG5cbiAgICBjb25zdCByb3VuZCA9IHRoaXMuZ2V0Q3VycmVudFJvdW5kKCk7XG4gICAgY29uc3Qgc3cgPSB0aGlzLmdldFN3YXRjaEJ5V29yZChyb3VuZCwgd29yZCk7XG4gICAgaWYgKHN3KSB7XG4gICAgICB0aGlzLnNjZW5lLnByZXZpZXdTd2F0Y2goc3cpO1xuICAgIH1cblxuICAgIHRoaXMucmVuZGVyQWxsKCk7XG5cbiAgICAvLyBBdXRvLWNoZWNrIG9yZGVyIG9uY2UgZXZlcnkgc2xvdCBpcyBmaWxsZWRcbiAgICBpZiAodGhpcy5zbG90V29yZHMuZXZlcnkoKHcpID0+IHcgIT09IG51bGwpKSB7XG4gICAgICBpZiAodGhpcy5jaGVja1RpbWVyICE9PSBudWxsKSB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMuY2hlY2tUaW1lcik7XG4gICAgICB0aGlzLmNoZWNrVGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgIHRoaXMuY2hlY2tUaW1lciA9IG51bGw7XG4gICAgICAgIHRoaXMudmFsaWRhdGVPcmRlcigpO1xuICAgICAgfSwgMzAwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHZhbGlkYXRlT3JkZXIoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdvcmRlcicpIHJldHVybjtcbiAgICBjb25zdCByb3VuZCA9IHRoaXMuZ2V0Q3VycmVudFJvdW5kKCk7XG4gICAgbGV0IGFsbENvcnJlY3QgPSB0cnVlO1xuICAgIGNvbnN0IHdyb25nV29yZHM6IHN0cmluZ1tdID0gW107XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHJvdW5kLnN3YXRjaGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAodGhpcy5zbG90V29yZHNbaV0gPT09IHJvdW5kLnN3YXRjaGVzW2ldLndvcmQpIHtcbiAgICAgICAgdGhpcy5sb2NrZWRTbG90c1tpXSA9IHRydWU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhbGxDb3JyZWN0ID0gZmFsc2U7XG4gICAgICAgIGlmICh0aGlzLnNsb3RXb3Jkc1tpXSkgd3JvbmdXb3Jkcy5wdXNoKHRoaXMuc2xvdFdvcmRzW2ldISk7XG4gICAgICAgIHRoaXMuc2xvdFdvcmRzW2ldID0gbnVsbDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoYWxsQ29ycmVjdCkge1xuICAgICAgdGhpcy5waGFzZSA9ICdicnVzaCc7XG4gICAgICB0aGlzLnN0YXJzICs9IDE7XG4gICAgICB0aGlzLnNjb3JlICs9IHRoaXMucm91bmRNaXN0YWtlcyA9PT0gMCA/IDEwMCA6IDcwO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2hpbWUoKTtcbiAgICAgIHRoaXMuc2hvd0ZlZWRiYWNrKCdMb3ZlbHkgZ3JhZGllbnQhIE5vdyBicnVzaCB0aGUgbWF0Y2hpbmcgc2hhZGUgaW50byB0aGUgc3RvcnkuJywgJ3N1Y2Nlc3MnKTtcbiAgICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucm91bmRNaXN0YWtlcyArPSAxO1xuICAgICAgdGhpcy5hdWRpby5wbGF5TnVkZ2UoKTtcbiAgICAgIHRoaXMuc2hvd0ZlZWRiYWNrKFxuICAgICAgICBgQWxtb3N0ISAke3dyb25nV29yZHMubGVuZ3RoID09PSAxID8gJ09uZSBzd2F0Y2ggc2hpZnRlZCcgOiAnU29tZSBzd2F0Y2hlcyBzaGlmdGVkJ30gXHUyMDE0IG9yZGVyIGZyb20gbWlsZGVzdCB0byBzdHJvbmdlc3QuYCxcbiAgICAgICAgJ251ZGdlJ1xuICAgICAgKTtcbiAgICAgIHRoaXMucmVuZGVyQWxsKCk7XG4gICAgICAvLyBHZW50bHkgd2lnZ2xlIHJldHVybmVkIHRyYXkgY2hpcHNcbiAgICAgIHRoaXMuc3dhdGNoVHJheS5xdWVyeVNlbGVjdG9yQWxsKCcuc3dhdGNoLWNoaXAnKS5mb3JFYWNoKChlbCkgPT4ge1xuICAgICAgICBlbC5jbGFzc0xpc3QuYWRkKCd3aWdnbGUnKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXR0ZW1wdEJydXNoV29yZCh3b3JkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2JydXNoJykgcmV0dXJuO1xuICAgIGNvbnN0IHJvdW5kID0gdGhpcy5nZXRDdXJyZW50Um91bmQoKTtcbiAgICBjb25zdCBjaG9zZW5JZHggPSByb3VuZC5zd2F0Y2hlcy5maW5kSW5kZXgoKHMpID0+IHMud29yZCA9PT0gd29yZCk7XG4gICAgaWYgKGNob3NlbklkeCA8IDApIHJldHVybjtcblxuICAgIGNvbnN0IGNob3NlbiA9IHJvdW5kLnN3YXRjaGVzW2Nob3NlbklkeF07XG4gICAgdGhpcy5hY3RpdmVXb3JkID0gY2hvc2VuLndvcmQ7XG5cbiAgICBpZiAoY2hvc2VuSWR4ID09PSByb3VuZC50YXJnZXRJbmRleCkge1xuICAgICAgdGhpcy5waGFzZSA9ICdwYWludGVkJztcbiAgICAgIGNvbnN0IHJvdW5kQm9udXMgPSB0aGlzLnJvdW5kTWlzdGFrZXMgPT09IDAgPyAyIDogMTtcbiAgICAgIHRoaXMuc3RhcnMgKz0gcm91bmRCb251cztcbiAgICAgIHRoaXMuc2NvcmUgKz0gdGhpcy5yb3VuZE1pc3Rha2VzID09PSAwID8gMTUwIDogMTAwO1xuICAgICAgdGhpcy5wYWludGVkV29yZHMucHVzaChjaG9zZW4ud29yZCk7XG5cbiAgICAgIHRoaXMuYXVkaW8ucGxheUJydXNoKCk7XG4gICAgICB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB0aGlzLmF1ZGlvLnBsYXlDb21wbGV0ZSgpLCAxNjApO1xuICAgICAgdGhpcy5zY2VuZS5wYWludFNoYWRlKGNob3NlbiwgdHJ1ZSk7XG4gICAgICB0aGlzLnNob3dGZWVkYmFjayhgXCIke2Nob3Nlbi53b3JkfVwiIFx1MjAxNCAke2Nob3Nlbi5tb29kTm90ZX1gLCAnc3VjY2VzcycpO1xuICAgICAgdGhpcy5yZW5kZXJBbGwoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yb3VuZE1pc3Rha2VzICs9IDE7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCcnVzaCgpO1xuICAgICAgd2luZG93LnNldFRpbWVvdXQoKCkgPT4gdGhpcy5hdWRpby5wbGF5TnVkZ2UoKSwgMTQwKTtcbiAgICAgIHRoaXMuc2NlbmUucGFpbnRTaGFkZShjaG9zZW4sIGZhbHNlKTtcblxuICAgICAgY29uc3QgZGlyZWN0aW9uSGludCA9XG4gICAgICAgIGNob3NlbklkeCA8IHJvdW5kLnRhcmdldEluZGV4XG4gICAgICAgICAgPyBgXCIke2Nob3Nlbi53b3JkfVwiIGlzIGEgYml0IHRvbyBtaWxkISBUcnkgYSBzdHJvbmdlciBzaGFkZSB0byB0aGUgcmlnaHQgXHUyMTkyYFxuICAgICAgICAgIDogYFwiJHtjaG9zZW4ud29yZH1cIiBpcyBhIGJpdCB0b28gaW50ZW5zZSEgVHJ5IGEgc29mdGVyIHNoYWRlIHRvIHRoZSBsZWZ0IFx1MjE5MGA7XG4gICAgICB0aGlzLnNob3dGZWVkYmFjayhkaXJlY3Rpb25IaW50LCAnbnVkZ2UnKTtcblxuICAgICAgY29uc3QgY2hpcEVsID0gdGhpcy5ncmFkaWVudFN0cmlwLnF1ZXJ5U2VsZWN0b3IoYFtkYXRhLXdvcmQ9XCIke3dvcmR9XCJdYCk7XG4gICAgICBpZiAoY2hpcEVsKSB7XG4gICAgICAgIGNoaXBFbC5jbGFzc0xpc3QucmVtb3ZlKCd3aWdnbGUnKTtcbiAgICAgICAgdm9pZCAoY2hpcEVsIGFzIEhUTUxFbGVtZW50KS5vZmZzZXRXaWR0aDtcbiAgICAgICAgY2hpcEVsLmNsYXNzTGlzdC5hZGQoJ3dpZ2dsZScpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYWR2YW5jZVJvdW5kKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVBsYWNlKCk7XG4gICAgaWYgKHRoaXMucm91bmRJbmRleCArIDEgPCBTVE9SWV9ST1VORFMubGVuZ3RoKSB7XG4gICAgICB0aGlzLmxvYWRSb3VuZCh0aGlzLnJvdW5kSW5kZXggKyAxKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zaG93Q29tcGxldGlvblNjcmVlbigpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2hvd0NvbXBsZXRpb25TY3JlZW4oKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMuYXVkaW8ucGxheUZhbmZhcmUoKTtcblxuICAgIHRoaXMudG9wSHVkLmNsYXNzTGlzdC5hZGQoJ2h1ZC1oaWRkZW4nKTtcbiAgICB0aGlzLnN0b3J5UmVnaW9uLmNsYXNzTGlzdC5hZGQoJ2h1ZC1oaWRkZW4nKTtcbiAgICB0aGlzLnBhbGV0dGVEb2NrLmNsYXNzTGlzdC5hZGQoJ2h1ZC1oaWRkZW4nKTtcbiAgICB0aGlzLmNvbXBsZXRlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdodWQtaGlkZGVuJyk7XG5cbiAgICB0aGlzLmZpbmFsU2NvcmVFbC50ZXh0Q29udGVudCA9IFN0cmluZyh0aGlzLnNjb3JlKTtcbiAgICB0aGlzLmZpbmFsU3RhcnNFbC50ZXh0Q29udGVudCA9IGAke3RoaXMuc3RhcnN9IC8gJHtTVE9SWV9ST1VORFMubGVuZ3RoICogM31gO1xuICAgIHRoaXMuZmluYWxTY2VuZXNFbC50ZXh0Q29udGVudCA9IGAke1NUT1JZX1JPVU5EUy5sZW5ndGh9IC8gJHtTVE9SWV9ST1VORFMubGVuZ3RofWA7XG5cbiAgICB0aGlzLmdhbGxlcnlHcmlkRWwuaW5uZXJIVE1MID0gJyc7XG4gICAgU1RPUllfUk9VTkRTLmZvckVhY2goKHIpID0+IHtcbiAgICAgIGNvbnN0IHN3ID0gci5zd2F0Y2hlc1tyLnRhcmdldEluZGV4XTtcbiAgICAgIGNvbnN0IHRhZyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ3NwYW4nKTtcbiAgICAgIHRhZy5jbGFzc05hbWUgPSAnZ2FsbGVyeS10YWcnO1xuICAgICAgdGFnLnN0eWxlLmJhY2tncm91bmQgPSBzdy5jb2xvcjtcbiAgICAgIHRhZy50ZXh0Q29udGVudCA9IHN3LndvcmQ7XG4gICAgICB0aGlzLmdhbGxlcnlHcmlkRWwuYXBwZW5kQ2hpbGQodGFnKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0ZlZWRiYWNrKG1lc3NhZ2U6IHN0cmluZywga2luZDogJ3N1Y2Nlc3MnIHwgJ251ZGdlJyk6IHZvaWQge1xuICAgIGlmICh0aGlzLmZlZWRiYWNrVGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy5mZWVkYmFja1RpbWVyKTtcbiAgICAgIHRoaXMuZmVlZGJhY2tUaW1lciA9IG51bGw7XG4gICAgfVxuICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIudGV4dENvbnRlbnQgPSBtZXNzYWdlO1xuICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIuY2xhc3NOYW1lID0gYGZlZWRiYWNrLWJhbm5lciB2aXNpYmxlICR7a2luZH1gO1xuICB9XG5cbiAgcHJpdmF0ZSBoaWRlRmVlZGJhY2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZmVlZGJhY2tUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLmZlZWRiYWNrVGltZXIpO1xuICAgICAgdGhpcy5mZWVkYmFja1RpbWVyID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5mZWVkYmFja0Jhbm5lci50ZXh0Q29udGVudCA9ICcnO1xuICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIuY2xhc3NOYW1lID0gJ2ZlZWRiYWNrLWJhbm5lcic7XG4gIH1cblxuICBwdWJsaWMgZ2V0U3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBwaGFzZTogdGhpcy5waGFzZSxcbiAgICAgIHJvdW5kSW5kZXg6IHRoaXMucm91bmRJbmRleCxcbiAgICAgIHRvdGFsUm91bmRzOiBTVE9SWV9ST1VORFMubGVuZ3RoLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBzdGFyczogdGhpcy5zdGFycyxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgcGFpbnRlZFdvcmRzOiBbLi4udGhpcy5wYWludGVkV29yZHNdLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIGZveEZyYW1lOiB0aGlzLnNjZW5lLmdldEZveEZyYW1lKCksXG4gICAgICAgIGFjdGl2ZVdvcmQ6IHRoaXMuYWN0aXZlV29yZCxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FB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
