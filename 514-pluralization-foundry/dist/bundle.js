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

  // ../tmp/pf-build-phaser-shim-94r1tU/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-94r1tU/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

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

  // src/audio/sfx.ts
  var FoundryAudio = class {
    manager;
    bgmLoaded = false;
    bgmPlaying = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "pluralization_foundry_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async preloadBgm() {
      if (this.bgmLoaded) return;
      try {
        const res = await this.manager.load({
          bgm: "assets/audio/bgm_foundry.mp3"
        });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmPlaying) {
        this.bgmPlaying = true;
        if (this.bgmLoaded) {
          this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
        } else {
          this.preloadBgm().then(() => {
            if (this.bgmLoaded && this.bgmPlaying) {
              this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
            }
          });
        }
      }
    }
    isMuted() {
      return this.manager.isMuted();
    }
    toggleMute() {
      this.manager.unlock();
      const next = !this.manager.isMuted();
      this.manager.setMuted(next);
      return next;
    }
    getCtx() {
      const ctx = this.manager.context;
      const out = this.manager.sfxGain;
      if (!ctx || !out || this.manager.isMuted()) return null;
      if (ctx.state === "suspended") {
        ctx.resume().catch(() => {
        });
      }
      return { ctx, out };
    }
    /** Crisp mechanical switch clack when selecting a gate */
    playGateSwitch(gateIndex) {
      const a = this.getCtx();
      if (!a) return;
      const { ctx, out } = a;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const baseFreq = 280 + gateIndex * 52;
      osc.type = "triangle";
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, now + 0.055);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.22, now + 8e-3);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.08);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.085);
    }
    /** Subtle conveyor belt tick */
    playConveyorTick() {
      const a = this.getCtx();
      if (!a) return;
      const { ctx, out } = a;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(70, now + 0.03);
      gain.gain.setValueAtTime(0.05, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.035);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.04);
    }
    /** Satisfying morphological cloning chime that rises with streak */
    playCorrect(streak) {
      const a = this.getCtx();
      if (!a) return;
      const { ctx, out } = a;
      const now = ctx.currentTime;
      const semitoneLift = Math.min(streak - 1, 7);
      const ratio = Math.pow(2, semitoneLift / 12);
      const notes = [523.25 * ratio, 659.25 * ratio, 783.99 * ratio];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = now + i * 0.055;
        osc.type = i === 2 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.22, t + 0.012);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.24);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.26);
      });
    }
    /** Sparkling rainbow overcharge arpeggio for Irregular Vault */
    playIrregularSparkle() {
      const a = this.getCtx();
      if (!a) return;
      const { ctx, out } = a;
      const now = ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = now + i * 0.048;
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.24, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.34);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.36);
      });
    }
    /** Comedic boing + buzz when a crate produces a silly misspelling */
    playWrongBoing() {
      const a = this.getCtx();
      if (!a) return;
      const { ctx, out } = a;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(210, now);
      osc.frequency.exponentialRampToValueAtTime(120, now + 0.1);
      osc.frequency.exponentialRampToValueAtTime(260, now + 0.2);
      osc.frequency.exponentialRampToValueAtTime(145, now + 0.34);
      const filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(880, now);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.2, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.36);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.38);
    }
    /** Crisp paper swat whoosh when batting away a jumbled memo */
    playPaperSwat() {
      const a = this.getCtx();
      if (!a) return;
      const { ctx, out } = a;
      const now = ctx.currentTime;
      const bufferSize = Math.floor(ctx.sampleRate * 0.14);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1800, now);
      filter.frequency.exponentialRampToValueAtTime(600, now + 0.14);
      filter.Q.value = 1.4;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.28, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.14);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      noise.start(now);
    }
    /** Celebratory confetti cannon pop + fanfare chord */
    playConfettiFanfare() {
      const a = this.getCtx();
      if (!a) return;
      const { ctx, out } = a;
      const now = ctx.currentTime;
      [0, 0.11].forEach((offset) => {
        const t = now + offset;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(180, t);
        osc.frequency.exponentialRampToValueAtTime(48, t + 0.09);
        gain.gain.setValueAtTime(0.32, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.11);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.12);
      });
      const chord = [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((freq, i) => {
        const t = now + 0.14 + i * 0.06;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.22, t + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.55);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.58);
      });
    }
    playUiClick() {
      const a = this.getCtx();
      if (!a) return;
      const { ctx, out } = a;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(620, now);
      osc.frequency.exponentialRampToValueAtTime(840, now + 0.045);
      gain.gain.setValueAtTime(0.16, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.055);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.06);
    }
  };
  var foundryAudio = new FoundryAudio();

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const cx = this.scale.width * 0.5;
      const cy = this.scale.height * 0.5;
      this.add.rectangle(cx, cy, this.scale.width, this.scale.height, 15332076);
      this.add.text(cx, cy, "PLURALIZATION FOUNDRY", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "34px",
        color: "#2c3e3a"
      }).setOrigin(0.5);
      this.load.image("foundry_floor", "assets/backgrounds/foundry_floor.png");
      this.load.image("word_crate", "assets/sprites/word_crate.png");
      this.load.image("forge_gate", "assets/sprites/forge_gate.png");
      this.load.image("memo_slip", "assets/sprites/memo_slip.png");
      this.load.image("diverter_hub", "assets/sprites/diverter_hub.png");
      this.load.image("confetti_cannon", "assets/sprites/confetti_cannon.png");
    }
    create() {
      if (!this.textures.exists("spark_circle")) {
        const g = this.make.graphics({ x: 0, y: 0 }, false);
        g.fillStyle(16777215, 1);
        g.fillCircle(12, 12, 11);
        g.generateTexture("spark_circle", 24, 24);
        g.destroy();
      }
      if (!this.textures.exists("spark_star")) {
        const g = this.make.graphics({ x: 0, y: 0 }, false);
        g.fillStyle(16777215, 1);
        const cx = 16;
        const cy = 16;
        const spikes = 4;
        const outerR = 14;
        const innerR = 5;
        g.beginPath();
        for (let i = 0; i < spikes * 2; i++) {
          const r = i % 2 === 0 ? outerR : innerR;
          const angle = i * Math.PI / spikes - Math.PI / 2;
          const x = cx + Math.cos(angle) * r;
          const y = cy + Math.sin(angle) * r;
          if (i === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        g.closePath();
        g.fillPath();
        g.generateTexture("spark_star", 32, 32);
        g.destroy();
      }
      if (!this.textures.exists("confetti_rect")) {
        const g = this.make.graphics({ x: 0, y: 0 }, false);
        g.fillStyle(16777215, 1);
        g.fillRoundedRect(2, 4, 16, 10, 3);
        g.generateTexture("confetti_rect", 20, 18);
        g.destroy();
      }
      foundryAudio.preloadBgm();
      let launched = false;
      const launch = () => {
        if (launched) return;
        launched = true;
        this.scene.start("FoundryScene");
      };
      if (document.fonts && typeof document.fonts.load === "function") {
        Promise.all([
          document.fonts.load("400 28px LilitaOne"),
          document.fonts.load("400 18px VarelaRound"),
          document.fonts.ready
        ]).then(launch, launch);
        this.time.delayedCall(600, launch);
      } else {
        launch();
      }
    }
  };

  // src/scenes/FoundryScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/data/words.ts
  var GATES = [
    {
      id: "s",
      index: 0,
      keyLabel: "1",
      title: "-s",
      subtitle: "Regular",
      accentHex: 5093036,
      accentCss: "#4db6ac",
      glowHex: 8440772,
      darkCss: "#1f5c55"
    },
    {
      id: "es",
      index: 1,
      keyLabel: "2",
      title: "-es",
      subtitle: "s,x,ch,sh,z",
      accentHex: 16747109,
      accentCss: "#ff8a65",
      glowHex: 16755601,
      darkCss: "#8a341b"
    },
    {
      id: "ies",
      index: 2,
      keyLabel: "3",
      title: "-ies",
      subtitle: "cons + y",
      accentHex: 6069478,
      accentCss: "#5c9ce6",
      glowHex: 9489145,
      darkCss: "#1e4a7a"
    },
    {
      id: "ves",
      index: 3,
      keyLabel: "4",
      title: "-ves",
      subtitle: "f / fe",
      accentHex: 16038210,
      accentCss: "#f4b942",
      glowHex: 16769154,
      darkCss: "#7a5207"
    },
    {
      id: "irregular",
      index: 4,
      keyLabel: "5",
      title: "IRREG",
      subtitle: "Vault \u2605",
      accentHex: 11763691,
      accentCss: "#b37feb",
      glowHex: 14268671,
      darkCss: "#4f277a",
      isIrregular: true
    }
  ];
  var GATE_BY_ID = {
    s: GATES[0],
    es: GATES[1],
    ies: GATES[2],
    ves: GATES[3],
    irregular: GATES[4]
  };
  var WORD_BANK = [
    // 1. -s (Regular)
    { singular: "cat", plural: "cats", rule: "s", ruleHint: "Regular noun \u2192 add -s", endingHighlight: "t" },
    { singular: "book", plural: "books", rule: "s", ruleHint: "Regular noun \u2192 add -s", endingHighlight: "k" },
    { singular: "tree", plural: "trees", rule: "s", ruleHint: "Regular noun \u2192 add -s", endingHighlight: "e" },
    { singular: "star", plural: "stars", rule: "s", ruleHint: "Regular noun \u2192 add -s", endingHighlight: "r" },
    { singular: "cup", plural: "cups", rule: "s", ruleHint: "Regular noun \u2192 add -s", endingHighlight: "p" },
    { singular: "hat", plural: "hats", rule: "s", ruleHint: "Regular noun \u2192 add -s", endingHighlight: "t" },
    { singular: "lamp", plural: "lamps", rule: "s", ruleHint: "Regular noun \u2192 add -s", endingHighlight: "p" },
    { singular: "frog", plural: "frogs", rule: "s", ruleHint: "Regular noun \u2192 add -s", endingHighlight: "g" },
    { singular: "kite", plural: "kites", rule: "s", ruleHint: "Regular noun \u2192 add -s", endingHighlight: "e" },
    { singular: "desk", plural: "desks", rule: "s", ruleHint: "Regular noun \u2192 add -s", endingHighlight: "k" },
    { singular: "spoon", plural: "spoons", rule: "s", ruleHint: "Regular noun \u2192 add -s", endingHighlight: "n" },
    { singular: "drum", plural: "drums", rule: "s", ruleHint: "Regular noun \u2192 add -s", endingHighlight: "m" },
    // 2. -es (s, x, ch, sh, z)
    { singular: "box", plural: "boxes", rule: "es", ruleHint: "Ends in -x \u2192 add -es", endingHighlight: "x", sillyOverrides: { s: "boxs" } },
    { singular: "bus", plural: "buses", rule: "es", ruleHint: "Ends in -s \u2192 add -es", endingHighlight: "s", sillyOverrides: { s: "buss" } },
    { singular: "watch", plural: "watches", rule: "es", ruleHint: "Ends in -ch \u2192 add -es", endingHighlight: "ch", sillyOverrides: { s: "watchs" } },
    { singular: "brush", plural: "brushes", rule: "es", ruleHint: "Ends in -sh \u2192 add -es", endingHighlight: "sh", sillyOverrides: { s: "brushs" } },
    { singular: "dish", plural: "dishes", rule: "es", ruleHint: "Ends in -sh \u2192 add -es", endingHighlight: "sh", sillyOverrides: { s: "dishs" } },
    { singular: "fox", plural: "foxes", rule: "es", ruleHint: "Ends in -x \u2192 add -es", endingHighlight: "x", sillyOverrides: { s: "foxs" } },
    { singular: "peach", plural: "peaches", rule: "es", ruleHint: "Ends in -ch \u2192 add -es", endingHighlight: "ch", sillyOverrides: { s: "peachs" } },
    { singular: "bench", plural: "benches", rule: "es", ruleHint: "Ends in -ch \u2192 add -es", endingHighlight: "ch", sillyOverrides: { s: "benchs" } },
    { singular: "glass", plural: "glasses", rule: "es", ruleHint: "Ends in -ss \u2192 add -es", endingHighlight: "ss", sillyOverrides: { s: "glasss" } },
    { singular: "wish", plural: "wishes", rule: "es", ruleHint: "Ends in -sh \u2192 add -es", endingHighlight: "sh", sillyOverrides: { s: "wishs" } },
    { singular: "buzz", plural: "buzzes", rule: "es", ruleHint: "Ends in -z \u2192 add -es", endingHighlight: "zz", sillyOverrides: { s: "buzzs" } },
    { singular: "lunch", plural: "lunches", rule: "es", ruleHint: "Ends in -ch \u2192 add -es", endingHighlight: "ch", sillyOverrides: { s: "lunchs" } },
    // 3. -ies (consonant + y -> ies)
    { singular: "baby", plural: "babies", rule: "ies", ruleHint: "Consonant + y \u2192 -ies", endingHighlight: "by", sillyOverrides: { s: "babys" } },
    { singular: "city", plural: "cities", rule: "ies", ruleHint: "Consonant + y \u2192 -ies", endingHighlight: "ty", sillyOverrides: { s: "citys" } },
    { singular: "puppy", plural: "puppies", rule: "ies", ruleHint: "Consonant + y \u2192 -ies", endingHighlight: "py", sillyOverrides: { s: "puppys" } },
    { singular: "berry", plural: "berries", rule: "ies", ruleHint: "Consonant + y \u2192 -ies", endingHighlight: "ry", sillyOverrides: { s: "berrys" } },
    { singular: "story", plural: "stories", rule: "ies", ruleHint: "Consonant + y \u2192 -ies", endingHighlight: "ry", sillyOverrides: { s: "storys" } },
    { singular: "fly", plural: "flies", rule: "ies", ruleHint: "Consonant + y \u2192 -ies", endingHighlight: "ly", sillyOverrides: { s: "flys" } },
    { singular: "bunny", plural: "bunnies", rule: "ies", ruleHint: "Consonant + y \u2192 -ies", endingHighlight: "ny", sillyOverrides: { s: "bunnys" } },
    { singular: "penny", plural: "pennies", rule: "ies", ruleHint: "Consonant + y \u2192 -ies", endingHighlight: "ny", sillyOverrides: { s: "pennys" } },
    { singular: "cherry", plural: "cherries", rule: "ies", ruleHint: "Consonant + y \u2192 -ies", endingHighlight: "ry", sillyOverrides: { s: "cherrys" } },
    { singular: "pony", plural: "ponies", rule: "ies", ruleHint: "Consonant + y \u2192 -ies", endingHighlight: "ny", sillyOverrides: { s: "ponys" } },
    { singular: "daisy", plural: "daisies", rule: "ies", ruleHint: "Consonant + y \u2192 -ies", endingHighlight: "sy", sillyOverrides: { s: "daisys" } },
    { singular: "candy", plural: "candies", rule: "ies", ruleHint: "Consonant + y \u2192 -ies", endingHighlight: "dy", sillyOverrides: { s: "candys" } },
    // 4. -ves (f / fe -> ves)
    { singular: "leaf", plural: "leaves", rule: "ves", ruleHint: "Ends in -f \u2192 -ves", endingHighlight: "f", sillyOverrides: { s: "leafs" } },
    { singular: "wolf", plural: "wolves", rule: "ves", ruleHint: "Ends in -f \u2192 -ves", endingHighlight: "f", sillyOverrides: { s: "wolfs" } },
    { singular: "knife", plural: "knives", rule: "ves", ruleHint: "Ends in -fe \u2192 -ves", endingHighlight: "fe", sillyOverrides: { s: "knifes" } },
    { singular: "shelf", plural: "shelves", rule: "ves", ruleHint: "Ends in -f \u2192 -ves", endingHighlight: "f", sillyOverrides: { s: "shelfs" } },
    { singular: "loaf", plural: "loaves", rule: "ves", ruleHint: "Ends in -f \u2192 -ves", endingHighlight: "f", sillyOverrides: { s: "loafs" } },
    { singular: "scarf", plural: "scarves", rule: "ves", ruleHint: "Ends in -f \u2192 -ves", endingHighlight: "f", sillyOverrides: { s: "scarfs" } },
    { singular: "calf", plural: "calves", rule: "ves", ruleHint: "Ends in -f \u2192 -ves", endingHighlight: "f", sillyOverrides: { s: "calfs" } },
    { singular: "elf", plural: "elves", rule: "ves", ruleHint: "Ends in -f \u2192 -ves", endingHighlight: "f", sillyOverrides: { s: "elfs" } },
    { singular: "half", plural: "halves", rule: "ves", ruleHint: "Ends in -f \u2192 -ves", endingHighlight: "f", sillyOverrides: { s: "halfs" } },
    { singular: "thief", plural: "thieves", rule: "ves", ruleHint: "Ends in -f \u2192 -ves", endingHighlight: "f", sillyOverrides: { s: "thiefs" } },
    // 5. Irregular Vault
    { singular: "mouse", plural: "mice", rule: "irregular", ruleHint: "Irregular! mouse \u2192 mice", endingHighlight: "mouse", sillyOverrides: { s: "mouses", es: "mousees" } },
    { singular: "child", plural: "children", rule: "irregular", ruleHint: "Irregular! child \u2192 children", endingHighlight: "child", sillyOverrides: { s: "childs", es: "childes" } },
    { singular: "foot", plural: "feet", rule: "irregular", ruleHint: "Irregular! foot \u2192 feet", endingHighlight: "foot", sillyOverrides: { s: "foots", es: "footes" } },
    { singular: "tooth", plural: "teeth", rule: "irregular", ruleHint: "Irregular! tooth \u2192 teeth", endingHighlight: "tooth", sillyOverrides: { s: "tooths", es: "toothes" } },
    { singular: "goose", plural: "geese", rule: "irregular", ruleHint: "Irregular! goose \u2192 geese", endingHighlight: "goose", sillyOverrides: { s: "gooses", es: "goosees" } },
    { singular: "person", plural: "people", rule: "irregular", ruleHint: "Irregular! person \u2192 people", endingHighlight: "person", sillyOverrides: { s: "persons", es: "persones" } },
    { singular: "man", plural: "men", rule: "irregular", ruleHint: "Irregular! man \u2192 men", endingHighlight: "man", sillyOverrides: { s: "mans", es: "manes" } },
    { singular: "woman", plural: "women", rule: "irregular", ruleHint: "Irregular! woman \u2192 women", endingHighlight: "woman", sillyOverrides: { s: "womans", es: "womanes" } },
    { singular: "ox", plural: "oxen", rule: "irregular", ruleHint: "Irregular! ox \u2192 oxen", endingHighlight: "ox", sillyOverrides: { s: "oxs", es: "oxes" } }
  ];
  function computeSillyMisspelling(entry, chosenGate) {
    if (entry.sillyOverrides && entry.sillyOverrides[chosenGate]) {
      return entry.sillyOverrides[chosenGate];
    }
    const w = entry.singular;
    switch (chosenGate) {
      case "s":
        return `${w}s`;
      case "es":
        return `${w}es`;
      case "ies":
        if (w.endsWith("y")) return `${w.slice(0, -1)}ies`;
        return `${w}ies`;
      case "ves":
        if (w.endsWith("fe")) return `${w.slice(0, -2)}ves`;
        if (w.endsWith("f")) return `${w.slice(0, -1)}ves`;
        return `${w}ves`;
      case "irregular":
        if (w.length >= 3) {
          return `${w.slice(0, -1)}en`;
        }
        return `${w}ice`;
    }
  }
  function getShiftConfig(shiftNumber) {
    if (shiftNumber === 1) {
      return {
        shiftNumber: 1,
        name: "Morning Warm-Up",
        wordCount: 10,
        beltSpeed: 88,
        spawnIntervalMs: 3600,
        memoIntervalMs: 11500,
        irregularWeight: 0.18
      };
    }
    if (shiftNumber === 2) {
      return {
        shiftNumber: 2,
        name: "Midday Surge",
        wordCount: 10,
        beltSpeed: 104,
        spawnIntervalMs: 3200,
        memoIntervalMs: 9200,
        irregularWeight: 0.22
      };
    }
    if (shiftNumber === 3) {
      return {
        shiftNumber: 3,
        name: "Overtime Forge",
        wordCount: 12,
        beltSpeed: 118,
        spawnIntervalMs: 2850,
        memoIntervalMs: 7800,
        irregularWeight: 0.26
      };
    }
    return {
      shiftNumber,
      name: `Master Shift ${shiftNumber}`,
      wordCount: 12,
      beltSpeed: Math.min(148, 122 + (shiftNumber - 3) * 7),
      spawnIntervalMs: Math.max(2200, 2750 - (shiftNumber - 3) * 120),
      memoIntervalMs: Math.max(6e3, 7400 - (shiftNumber - 3) * 350),
      irregularWeight: 0.28
    };
  }
  function buildBatchWords(shiftNumber) {
    const cfg = getShiftConfig(shiftNumber);
    const byRule = {
      s: [],
      es: [],
      ies: [],
      ves: [],
      irregular: []
    };
    for (const w of WORD_BANK) {
      byRule[w.rule].push(w);
    }
    const shuffle = (arr) => {
      const copy = arr.slice();
      for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
      }
      return copy;
    };
    const pools = {
      s: shuffle(byRule.s),
      es: shuffle(byRule.es),
      ies: shuffle(byRule.ies),
      ves: shuffle(byRule.ves),
      irregular: shuffle(byRule.irregular)
    };
    const picked = [];
    const rules = ["s", "es", "ies", "ves", "irregular"];
    for (let round = 0; round < 2; round++) {
      for (const r of rules) {
        if (picked.length < cfg.wordCount && pools[r].length > 0) {
          picked.push(pools[r].pop());
        }
      }
    }
    const extraRules = ["irregular", "ves", "ies", "es", "s"];
    let idx = 0;
    while (picked.length < cfg.wordCount) {
      const r = extraRules[idx % extraRules.length];
      if (pools[r].length > 0) {
        picked.push(pools[r].pop());
      }
      idx++;
    }
    return shuffle(picked);
  }

  // src/layout.ts
  function computeFoundryLayout(width, height) {
    const isCompact = height < 480 || width < 760;
    const hudTop = isCompact ? 8 : 14;
    const hudHeight = isCompact ? 42 : 52;
    const hudLeftSafe = isCompact ? 64 : 20;
    const playTop = hudTop + hudHeight + (isCompact ? 10 : 18);
    const playBottom = height - (isCompact ? 14 : 24);
    const playH = Math.max(220, playBottom - playTop);
    const centerY = playTop + playH * 0.5;
    const diverterX = Math.round(width * (isCompact ? 0.43 : 0.44));
    const diverterY = Math.round(centerY);
    const beltStartX = 0;
    const beltEndX = diverterX;
    const beltY = diverterY;
    const beltHeight = Math.round(Math.min(isCompact ? 76 : 112, playH * 0.24));
    const crateTargetH = Math.round(beltHeight * 0.92);
    const crateScale = crateTargetH / 217;
    const crateWidth = Math.round(308 * crateScale);
    const crateHeight = Math.round(217 * crateScale);
    const diverterTarget = Math.round(Math.min(beltHeight * 1.15, isCompact ? 82 : 116));
    const diverterScale = diverterTarget / 247;
    const gateCount = GATES.length;
    const gateSpacing = playH / gateCount;
    const btnW = Math.round(Math.min(isCompact ? 148 : 196, width * (isCompact ? 0.21 : 0.175)));
    const btnH = Math.round(Math.max(44, Math.min(isCompact ? 50 : 74, gateSpacing - (isCompact ? 6 : 12))));
    const gateMachineX = Math.round(width * (isCompact ? 0.61 : 0.625));
    const btnCenterX = Math.round(
      Math.min(width - btnW * 0.5 - (isCompact ? 12 : 24), gateMachineX + (isCompact ? 96 : 138))
    );
    const gateScale = Math.min(isCompact ? 0.27 : 0.36, gateSpacing * 0.66 / 220);
    const gates = [];
    for (let i = 0; i < gateCount; i++) {
      const gy = Math.round(playTop + gateSpacing * (i + 0.5));
      const norm = (i - (gateCount - 1) / 2) / ((gateCount - 1) / 2);
      const arcOffset = Math.round((1 - norm * norm) * (isCompact ? 14 : 26));
      const gx = gateMachineX + arcOffset;
      gates.push({
        index: i,
        x: gx,
        y: gy,
        entryX: gx - Math.round(52 * gateScale),
        exitX: Math.min(width - 28, btnCenterX + btnW * 0.48),
        btnX: btnCenterX,
        btnY: gy,
        btnW,
        btnH,
        scale: gateScale
      });
    }
    const memoZoneMinX = Math.round(width * 0.09);
    const memoZoneMaxX = Math.round(diverterX - crateWidth * 0.45);
    const memoScale = Math.min(isCompact ? 0.42 : 0.58, beltHeight * 1.45 / 279);
    const cannonScale = isCompact ? 0.28 : 0.4;
    const cannonLeftX = isCompact ? 34 : 52;
    const cannonRightX = width - (isCompact ? 34 : 52);
    const cannonY = height - (isCompact ? 26 : 42);
    return {
      width,
      height,
      isCompact,
      hudTop,
      hudHeight,
      hudLeftSafe,
      beltStartX,
      beltEndX,
      beltY,
      beltHeight,
      diverterX,
      diverterY,
      diverterScale,
      crateScale,
      crateWidth,
      crateHeight,
      gates,
      memoZoneMinX,
      memoZoneMaxX,
      memoScale,
      cannonLeftX,
      cannonRightX,
      cannonY,
      cannonScale
    };
  }

  // src/scenes/FoundryScene.ts
  var SAVE_KEY = "pluralization_foundry_save_v1";
  var RAINBOW_COLORS = [16739211, 16755021, 16769126, 6937468, 5090295, 11638780];
  var FoundryScene = class extends import_phaser2.default.Scene {
    layout;
    screen = "title";
    paused = false;
    isCoarsePointer = false;
    // Game progression & scoring
    score = 0;
    highScore = 0;
    bestShift = 1;
    lives = 3;
    streak = 0;
    bestStreak = 0;
    shiftNumber = 1;
    shiftConfig = getShiftConfig(1);
    wordQueue = [];
    batchDone = 0;
    batchTotal = 10;
    batchCorrectFirstTry = 0;
    batchAttempts = 0;
    selectedGateIndex = 0;
    nextCrateId = 1;
    nextMemoId = 1;
    spawnTimerMs = 0;
    memoTimerMs = 0;
    beltScroll = 0;
    energyFlow = 0;
    tickAccum = 0;
    titleDemoTimer = 0;
    crates = [];
    memos = [];
    gateVisuals = [];
    // Visual layers
    floorTile;
    beltGraphics;
    trackGraphics;
    dragLineGraphics;
    diverterHub;
    cannonLeft;
    cannonRight;
    // HUD
    hudContainer;
    hudBgGraphics;
    shiftLabel;
    progressBarBg;
    progressBarFill;
    scoreLabel;
    streakLabel;
    muteBtn;
    muteBtnBg;
    muteText;
    controlHintText;
    // Overlays
    titleOverlay;
    summaryOverlay;
    // Drag state
    activeDragCrate = null;
    dragHoverGateIndex = -1;
    // Gamepad edge-trigger memory
    prevGamepadButtons = [];
    prevGamepadAxisY = 0;
    resizeHandler;
    constructor() {
      super({ key: "FoundryScene" });
    }
    init() {
      this.screen = "title";
      this.paused = false;
      this.score = 0;
      this.lives = 3;
      this.streak = 0;
      this.bestStreak = 0;
      this.shiftNumber = 1;
      this.shiftConfig = getShiftConfig(1);
      this.wordQueue = [];
      this.batchDone = 0;
      this.batchTotal = this.shiftConfig.wordCount;
      this.batchCorrectFirstTry = 0;
      this.batchAttempts = 0;
      this.selectedGateIndex = 0;
      this.nextCrateId = 1;
      this.nextMemoId = 1;
      this.spawnTimerMs = 0;
      this.memoTimerMs = 0;
      this.beltScroll = 0;
      this.energyFlow = 0;
      this.tickAccum = 0;
      this.crates = [];
      this.memos = [];
      this.gateVisuals = [];
      this.activeDragCrate = null;
      this.dragHoverGateIndex = -1;
      this.prevGamepadButtons = [];
      this.prevGamepadAxisY = 0;
      this.isCoarsePointer = typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
    }
    create() {
      this.layout = computeFoundryLayout(this.scale.width, this.scale.height);
      loadState(SAVE_KEY, { highScore: 0, bestShift: 1 }).then((saved) => {
        if (saved && typeof saved.highScore === "number") {
          this.highScore = Math.max(this.highScore, saved.highScore);
          this.bestShift = Math.max(this.bestShift, saved.bestShift || 1);
        }
      });
      this.floorTile = this.add.tileSprite(0, 0, this.layout.width, this.layout.height, "foundry_floor").setOrigin(0, 0).setTileScale(0.32, 0.32).setDepth(0);
      this.beltGraphics = this.add.graphics().setDepth(5);
      this.trackGraphics = this.add.graphics().setDepth(6);
      this.dragLineGraphics = this.add.graphics().setDepth(35);
      this.diverterHub = this.add.image(this.layout.diverterX, this.layout.diverterY, "diverter_hub").setScale(this.layout.diverterScale).setDepth(14);
      this.createGateVisuals();
      this.cannonLeft = this.add.image(this.layout.cannonLeftX, this.layout.cannonY, "confetti_cannon").setScale(this.layout.cannonScale).setRotation(0.68).setDepth(28);
      this.cannonRight = this.add.image(this.layout.cannonRightX, this.layout.cannonY, "confetti_cannon").setScale(this.layout.cannonScale).setRotation(-0.68).setDepth(28);
      this.createHud();
      this.titleOverlay = this.add.container(0, 0).setDepth(100);
      this.summaryOverlay = this.add.container(0, 0).setDepth(110).setVisible(false);
      this.buildTitleOverlay();
      this.setupInputs();
      this.applyLayout();
      this.pointDiverterTo(this.selectedGateIndex, true);
      this.updateHud();
      this.resizeHandler = (gameSize) => {
        if (!this.scene.isActive()) return;
        this.layout = computeFoundryLayout(gameSize.width, gameSize.height);
        this.applyLayout();
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
      this.registerWindowGame();
    }
    createGateVisuals() {
      this.gateVisuals = [];
      for (let i = 0; i < GATES.length; i++) {
        const cfg = GATES[i];
        const gl = this.layout.gates[i];
        const glowRing = this.add.graphics().setDepth(9);
        const machineSprite = this.add.image(gl.x, gl.y, "forge_gate").setScale(gl.scale).setRotation(Math.PI / 2).setDepth(10);
        const btnContainer = this.add.container(gl.btnX, gl.btnY).setDepth(20);
        const btnBg = this.add.graphics();
        const keyBadgeBg = this.add.graphics();
        const keyText = this.add.text(0, 0, cfg.keyLabel, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "15px",
          color: "#ffffff"
        }).setOrigin(0.5);
        const titleText = this.add.text(0, 0, cfg.title, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "26px",
          color: "#2c3539"
        }).setOrigin(0.5);
        const subText = this.add.text(0, 0, cfg.subtitle, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "13px",
          color: cfg.darkCss
        }).setOrigin(0.5);
        btnContainer.add([btnBg, keyBadgeBg, keyText, titleText, subText]);
        btnContainer.setInteractive(
          new import_phaser2.default.Geom.Rectangle(-gl.btnW / 2, -gl.btnH / 2, gl.btnW, gl.btnH),
          import_phaser2.default.Geom.Rectangle.Contains
        );
        if (btnContainer.input) {
          btnContainer.input.cursor = "pointer";
        }
        btnContainer.on("pointerdown", () => {
          foundryAudio.unlockAndStartBgm();
          if (this.screen === "playing") {
            this.selectGate(i, true);
          }
        });
        this.gateVisuals.push({
          configIndex: i,
          machineSprite,
          glowRing,
          btnContainer,
          btnBg,
          keyBadgeBg,
          keyText,
          titleText,
          subText,
          pulse: 0
        });
      }
    }
    createHud() {
      this.hudContainer = this.add.container(0, 0).setDepth(60);
      this.hudBgGraphics = this.add.graphics();
      this.progressBarBg = this.add.graphics();
      this.progressBarFill = this.add.graphics();
      this.shiftLabel = this.add.text(0, 0, "SHIFT 1 \xB7 0/10", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color: "#2c3e3a"
      }).setOrigin(0, 0.5);
      this.scoreLabel = this.add.text(0, 0, "SCORE 0", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "20px",
        color: "#2c3e3a"
      }).setOrigin(0.5, 0.5);
      this.streakLabel = this.add.text(0, 0, "", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "16px",
        color: "#d9534f"
      }).setOrigin(0.5, 0.5);
      this.muteBtn = this.add.container(0, 0);
      this.muteBtnBg = this.add.graphics();
      this.muteText = this.add.text(0, 0, "SFX ON", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "14px",
        color: "#2c3e3a"
      }).setOrigin(0.5);
      this.muteBtn.add([this.muteBtnBg, this.muteText]);
      this.muteBtn.setInteractive(
        new import_phaser2.default.Geom.Rectangle(-38, -22, 76, 44),
        import_phaser2.default.Geom.Rectangle.Contains
      );
      if (this.muteBtn.input) {
        this.muteBtn.input.cursor = "pointer";
      }
      this.muteBtn.on("pointerdown", () => {
        foundryAudio.toggleMute();
        this.updateHud();
      });
      this.controlHintText = this.add.text(0, 0, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#3c524c",
        backgroundColor: "rgba(255, 250, 240, 0.86)",
        padding: { x: 10, y: 4 }
      }).setOrigin(0.5, 1).setDepth(30);
      this.hudContainer.add([
        this.hudBgGraphics,
        this.progressBarBg,
        this.progressBarFill,
        this.shiftLabel,
        this.scoreLabel,
        this.streakLabel,
        this.muteBtn
      ]);
    }
    setupInputs() {
      const keyCodes = ["ONE", "TWO", "THREE", "FOUR", "FIVE"];
      keyCodes.forEach((code, idx) => {
        this.input.keyboard?.on(`keydown-${code}`, () => {
          foundryAudio.unlockAndStartBgm();
          if (this.screen === "playing") {
            this.selectGate(idx, true);
          }
        });
      });
      this.input.keyboard?.on("keydown-UP", () => {
        foundryAudio.unlockAndStartBgm();
        if (this.screen === "playing") {
          this.selectGate((this.selectedGateIndex + GATES.length - 1) % GATES.length, true);
        }
      });
      this.input.keyboard?.on("keydown-W", () => {
        foundryAudio.unlockAndStartBgm();
        if (this.screen === "playing") {
          this.selectGate((this.selectedGateIndex + GATES.length - 1) % GATES.length, true);
        }
      });
      this.input.keyboard?.on("keydown-DOWN", () => {
        foundryAudio.unlockAndStartBgm();
        if (this.screen === "playing") {
          this.selectGate((this.selectedGateIndex + 1) % GATES.length, true);
        }
      });
      this.input.keyboard?.on("keydown-S", () => {
        foundryAudio.unlockAndStartBgm();
        if (this.screen === "playing") {
          this.selectGate((this.selectedGateIndex + 1) % GATES.length, true);
        }
      });
      this.input.keyboard?.on("keydown-SPACE", () => {
        foundryAudio.unlockAndStartBgm();
        if (this.screen === "title") {
          this.startNewGame();
        } else if (this.screen === "summary") {
          this.startShift(this.shiftNumber + 1);
        } else if (this.screen === "playing") {
          if (this.memos.length > 0) {
            this.swatMemo(this.memos[0]);
          } else {
            this.fastRouteLeadCrate();
          }
        }
      });
      this.input.keyboard?.on("keydown-ENTER", () => {
        foundryAudio.unlockAndStartBgm();
        if (this.screen === "title") {
          this.startNewGame();
        } else if (this.screen === "summary") {
          this.startShift(this.shiftNumber + 1);
        }
      });
      this.input.keyboard?.on("keydown-M", () => {
        foundryAudio.toggleMute();
        this.updateHud();
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.activeDragCrate || this.screen !== "playing") return;
        this.activeDragCrate.container.setPosition(pointer.x, pointer.y);
        this.dragHoverGateIndex = this.findNearestGateIndex(pointer.x, pointer.y);
        this.drawDragLine();
      });
      this.input.on("pointerup", (pointer) => {
        if (!this.activeDragCrate) return;
        const crate = this.activeDragCrate;
        this.activeDragCrate = null;
        this.dragLineGraphics.clear();
        if (this.screen !== "playing" || crate.state !== "dragging") {
          this.dragHoverGateIndex = -1;
          return;
        }
        const dx = pointer.x - crate.dragStartX;
        const dy = pointer.y - crate.dragStartY;
        const movedDist = Math.hypot(dx, dy);
        const nearestIdx = this.findNearestGateIndex(pointer.x, pointer.y);
        const gateL = this.layout.gates[nearestIdx];
        const distToGate = Math.hypot(pointer.x - gateL.x, pointer.y - gateL.y);
        const distToBtn = Math.hypot(pointer.x - gateL.btnX, pointer.y - gateL.btnY);
        if (distToGate < 130 || distToBtn < 130 || pointer.x > this.layout.diverterX + 18 || movedDist > 42 && dx > 20) {
          this.selectGate(nearestIdx, false);
          this.routeCrateToGate(crate, nearestIdx);
        } else {
          crate.state = "belt";
          crate.container.setScale(1);
          this.tweens.add({
            targets: crate.container,
            y: this.layout.beltY,
            x: import_phaser2.default.Math.Clamp(crate.container.x, 48, this.layout.diverterX - 24),
            duration: 160,
            ease: "Back.Out"
          });
        }
        this.dragHoverGateIndex = -1;
      });
    }
    findNearestGateIndex(x, y) {
      let bestIdx = this.selectedGateIndex;
      let bestDist = Infinity;
      for (let i = 0; i < this.layout.gates.length; i++) {
        const g = this.layout.gates[i];
        const d = Math.hypot(x - (g.x + g.btnX) * 0.5, y - g.y);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      }
      return bestIdx;
    }
    drawDragLine() {
      this.dragLineGraphics.clear();
      if (!this.activeDragCrate || this.dragHoverGateIndex < 0) return;
      const g = this.layout.gates[this.dragHoverGateIndex];
      const cfg = GATES[this.dragHoverGateIndex];
      this.dragLineGraphics.lineStyle(5, cfg.accentHex, 0.75);
      this.dragLineGraphics.beginPath();
      this.dragLineGraphics.moveTo(this.activeDragCrate.container.x, this.activeDragCrate.container.y);
      this.dragLineGraphics.lineTo(g.entryX, g.y);
      this.dragLineGraphics.strokePath();
      this.dragLineGraphics.fillStyle(cfg.accentHex, 0.9);
      this.dragLineGraphics.fillCircle(g.entryX, g.y, 10);
    }
    applyLayout() {
      const L = this.layout;
      this.floorTile.setSize(L.width, L.height);
      this.diverterHub.setPosition(L.diverterX, L.diverterY).setScale(L.diverterScale);
      this.cannonLeft.setPosition(L.cannonLeftX, L.cannonY).setScale(L.cannonScale);
      this.cannonRight.setPosition(L.cannonRightX, L.cannonY).setScale(L.cannonScale);
      for (let i = 0; i < this.gateVisuals.length; i++) {
        const gv = this.gateVisuals[i];
        const gl = L.gates[i];
        gv.machineSprite.setPosition(gl.x, gl.y).setScale(gl.scale);
        gv.btnContainer.setPosition(gl.btnX, gl.btnY);
        if (gv.btnContainer.input && gv.btnContainer.input.hitArea) {
          gv.btnContainer.input.hitArea.setTo(
            -gl.btnW / 2,
            -gl.btnH / 2,
            gl.btnW,
            gl.btnH
          );
        }
        this.redrawGateButton(i);
      }
      for (const c of this.crates) {
        if (c.state === "belt") {
          c.container.y = L.beltY;
        }
        c.sprite.setScale(L.crateScale);
      }
      const hintCopy = this.isCoarsePointer ? "Tap a gate or drag a word crate into its matching forge \xB7 Tap falling memos to swat!" : "Keys 1\u20135 or click a gate to aim chute \xB7 Drag crates directly \xB7 Space swats memos";
      this.controlHintText.setText(hintCopy).setFontSize(L.isCompact ? "12px" : "14px").setPosition(L.width * 0.5, L.height - (L.isCompact ? 6 : 10));
      this.redrawHudLayout();
      this.drawBeltAndTracks();
      if (this.screen === "title") {
        this.buildTitleOverlay();
      } else if (this.screen === "summary") {
        this.buildSummaryOverlay();
      }
    }
    redrawGateButton(index) {
      const gv = this.gateVisuals[index];
      const cfg = GATES[index];
      const gl = this.layout.gates[index];
      const selected = index === this.selectedGateIndex || index === this.dragHoverGateIndex;
      gv.btnBg.clear();
      gv.btnBg.fillStyle(2241328, selected ? 0.28 : 0.14);
      gv.btnBg.fillRoundedRect(-gl.btnW / 2 + 2, -gl.btnH / 2 + 4, gl.btnW, gl.btnH, 14);
      const fillHex = selected ? cfg.accentHex : 16775920;
      gv.btnBg.fillStyle(fillHex, 1);
      gv.btnBg.fillRoundedRect(-gl.btnW / 2, -gl.btnH / 2, gl.btnW, gl.btnH, 14);
      gv.btnBg.lineStyle(selected ? 4 : 2.5, selected ? 16777215 : cfg.accentHex, 1);
      gv.btnBg.strokeRoundedRect(-gl.btnW / 2, -gl.btnH / 2, gl.btnW, gl.btnH, 14);
      gv.keyBadgeBg.clear();
      if (!this.isCoarsePointer) {
        const badgeSize = this.layout.isCompact ? 22 : 28;
        const bx = -gl.btnW / 2 + badgeSize * 0.72;
        gv.keyBadgeBg.fillStyle(selected ? 2372656 : cfg.accentHex, selected ? 0.28 : 0.92);
        gv.keyBadgeBg.fillRoundedRect(bx - badgeSize / 2, -badgeSize / 2, badgeSize, badgeSize, 7);
        gv.keyText.setVisible(true).setPosition(bx, 0).setFontSize(this.layout.isCompact ? "13px" : "15px").setColor("#ffffff");
      } else {
        gv.keyText.setVisible(false);
      }
      const textOffsetX = this.isCoarsePointer ? 0 : this.layout.isCompact ? 12 : 16;
      gv.titleText.setPosition(textOffsetX, -gl.btnH * 0.15).setFontSize(this.layout.isCompact ? "20px" : "26px").setColor(selected ? "#ffffff" : "#263432");
      gv.subText.setPosition(textOffsetX, gl.btnH * 0.25).setFontSize(this.layout.isCompact ? "12px" : "13px").setColor(selected ? "#fffef8" : cfg.darkCss);
      gv.glowRing.clear();
      const glowAlpha = selected ? 0.38 + gv.pulse * 0.45 : 0.14 + gv.pulse * 0.45;
      const glowR = (this.layout.isCompact ? 30 : 42) + gv.pulse * 14;
      gv.glowRing.fillStyle(cfg.glowHex, glowAlpha);
      gv.glowRing.fillCircle(gl.x, gl.y, glowR);
      const tubeOffset = Math.round(88 * gl.scale);
      const tubeLen = Math.round(52 * gl.scale);
      gv.glowRing.fillStyle(cfg.accentHex, selected ? 0.92 : 0.6);
      gv.glowRing.fillRoundedRect(gl.x + Math.round(18 * gl.scale), gl.y - tubeOffset - tubeLen * 0.5, Math.round(14 * gl.scale), tubeLen, 4);
      gv.glowRing.fillRoundedRect(gl.x + Math.round(18 * gl.scale), gl.y + tubeOffset - tubeLen * 0.5, Math.round(14 * gl.scale), tubeLen, 4);
      if (selected) {
        gv.glowRing.lineStyle(3, cfg.accentHex, 0.9);
        gv.glowRing.strokeCircle(gl.x, gl.y, glowR * 0.92);
      }
    }
    redrawHudLayout() {
      const L = this.layout;
      const barY = L.hudTop + L.hudHeight * 0.5;
      this.hudBgGraphics.clear();
      const leftW = Math.min(L.isCompact ? 205 : 270, L.width * 0.34);
      const leftX = L.hudLeftSafe;
      this.hudBgGraphics.fillStyle(16775920, 0.94);
      this.hudBgGraphics.fillRoundedRect(leftX, L.hudTop, leftW, L.hudHeight, 14);
      this.hudBgGraphics.lineStyle(2.5, 13084524, 1);
      this.hudBgGraphics.strokeRoundedRect(leftX, L.hudTop, leftW, L.hudHeight, 14);
      this.shiftLabel.setPosition(leftX + 14, L.hudTop + L.hudHeight * 0.36).setFontSize(L.isCompact ? "14px" : "17px");
      const pbX = leftX + 14;
      const pbY = L.hudTop + L.hudHeight * 0.68;
      const pbW = leftW - 28;
      const pbH = L.isCompact ? 7 : 9;
      this.progressBarBg.clear();
      this.progressBarBg.fillStyle(14477024, 1);
      this.progressBarBg.fillRoundedRect(pbX, pbY, pbW, pbH, 4);
      const frac = this.batchTotal > 0 ? import_phaser2.default.Math.Clamp(this.batchDone / this.batchTotal, 0, 1) : 0;
      this.progressBarFill.clear();
      if (frac > 0) {
        this.progressBarFill.fillStyle(5093036, 1);
        this.progressBarFill.fillRoundedRect(pbX, pbY, Math.max(8, pbW * frac), pbH, 4);
      }
      const centerW = Math.min(L.isCompact ? 200 : 280, L.width * 0.34);
      const centerX = Math.max(leftX + leftW + 10, (L.width - centerW) * 0.5);
      this.hudBgGraphics.fillStyle(16775920, 0.94);
      this.hudBgGraphics.fillRoundedRect(centerX, L.hudTop, centerW, L.hudHeight, 14);
      this.hudBgGraphics.lineStyle(2.5, 13084524, 1);
      this.hudBgGraphics.strokeRoundedRect(centerX, L.hudTop, centerW, L.hudHeight, 14);
      if (this.streak >= 2) {
        this.scoreLabel.setPosition(centerX + centerW * 0.34, barY).setFontSize(L.isCompact ? "15px" : "19px");
        this.streakLabel.setVisible(true).setPosition(centerX + centerW * 0.78, barY).setFontSize(L.isCompact ? "14px" : "16px");
      } else {
        this.scoreLabel.setPosition(centerX + centerW * 0.5, barY).setFontSize(L.isCompact ? "16px" : "20px");
        this.streakLabel.setVisible(false);
      }
      const muteW = L.isCompact ? 72 : 84;
      const muteH = Math.max(44, L.hudHeight);
      const muteX = L.width - muteW * 0.5 - (L.isCompact ? 10 : 18);
      const muteY = L.hudTop + muteH * 0.5;
      this.muteBtn.setPosition(muteX, muteY);
      this.muteBtnBg.clear();
      this.muteBtnBg.fillStyle(foundryAudio.isMuted() ? 16109772 : 16775920, 0.95);
      this.muteBtnBg.fillRoundedRect(-muteW / 2, -muteH / 2, muteW, muteH, 14);
      this.muteBtnBg.lineStyle(2.5, foundryAudio.isMuted() ? 14711391 : 13084524, 1);
      this.muteBtnBg.strokeRoundedRect(-muteW / 2, -muteH / 2, muteW, muteH, 14);
      this.muteText.setText(foundryAudio.isMuted() ? "MUTED" : "SFX ON").setFontSize(L.isCompact ? "13px" : "14px");
    }
    updateHud() {
      this.shiftLabel.setText(`SHIFT ${this.shiftNumber} \xB7 ${this.batchDone}/${this.batchTotal}`);
      this.scoreLabel.setText(`SCORE ${this.score}`);
      if (this.streak >= 2) {
        this.streakLabel.setText(`\u{1F525} x${this.streak}`);
      }
      this.redrawHudLayout();
    }
    drawBeltAndTracks() {
      const L = this.layout;
      const g = this.beltGraphics;
      g.clear();
      const bx = L.beltStartX;
      const by = L.beltY - L.beltHeight * 0.5;
      const bw = L.beltEndX - L.beltStartX;
      const bh = L.beltHeight;
      g.fillStyle(2635828, 0.14);
      g.fillRoundedRect(bx - 6, by + 7, bw + 10, bh + 4, 12);
      g.fillStyle(8163467, 1);
      g.fillRoundedRect(bx - 8, by - 8, bw + 12, bh + 16, 12);
      g.lineStyle(3, 13084524, 1);
      g.strokeRoundedRect(bx - 8, by - 8, bw + 12, bh + 16, 12);
      g.fillStyle(4148811, 1);
      g.fillRect(bx, by, bw, bh);
      const slatSpacing = L.isCompact ? 26 : 34;
      const offset = this.beltScroll % slatSpacing;
      g.fillStyle(5597028, 1);
      for (let x = bx + offset; x < L.beltEndX; x += slatSpacing) {
        g.fillRect(x, by + 4, 6, bh - 8);
      }
      g.lineStyle(2, 7770507, 0.45);
      const chevSpacing = slatSpacing * 2;
      const chevOff = this.beltScroll % chevSpacing;
      for (let x = bx + chevOff; x < L.beltEndX - 18; x += chevSpacing) {
        g.beginPath();
        g.moveTo(x, L.beltY - 10);
        g.lineTo(x + 9, L.beltY);
        g.lineTo(x, L.beltY + 10);
        g.strokePath();
      }
      const tunnelW = L.isCompact ? 22 : 30;
      g.fillStyle(14268798, 1);
      g.fillRoundedRect(-6, by - 14, tunnelW + 6, bh + 28, 8);
      g.lineStyle(3, 9400641, 1);
      g.strokeRoundedRect(-6, by - 14, tunnelW + 6, bh + 28, 8);
      const t = this.trackGraphics;
      t.clear();
      const activeIdx = this.dragHoverGateIndex >= 0 ? this.dragHoverGateIndex : this.selectedGateIndex;
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < L.gates.length; i++) {
          const isActive = i === activeIdx;
          if (pass === 0 && isActive || pass === 1 && !isActive) continue;
          const gl = L.gates[i];
          const cfg = GATES[i];
          t.lineStyle(isActive ? 22 : 14, isActive ? cfg.accentHex : 10070950, isActive ? 0.3 : 0.35);
          t.beginPath();
          t.moveTo(L.diverterX, L.diverterY);
          t.lineTo(gl.entryX, gl.y);
          t.strokePath();
          t.lineStyle(isActive ? 12 : 7, isActive ? cfg.accentHex : 13358802, isActive ? 0.92 : 0.78);
          t.beginPath();
          t.moveTo(L.diverterX, L.diverterY);
          t.lineTo(gl.entryX, gl.y);
          t.strokePath();
          if (isActive) {
            const dx = gl.entryX - L.diverterX;
            const dy = gl.y - L.diverterY;
            const dots = 5;
            for (let d = 0; d < dots; d++) {
              const frac = (d / dots + this.energyFlow) % 1;
              const px = L.diverterX + dx * frac;
              const py = L.diverterY + dy * frac;
              t.fillStyle(16777215, 0.9);
              t.fillCircle(px, py, 4.5);
            }
          }
        }
      }
    }
    selectGate(indexOrId, playSfx = true) {
      const idx = typeof indexOrId === "number" ? import_phaser2.default.Math.Clamp(indexOrId, 0, GATES.length - 1) : GATE_BY_ID[indexOrId].index;
      const changed = idx !== this.selectedGateIndex;
      this.selectedGateIndex = idx;
      this.pointDiverterTo(idx, false);
      for (let i = 0; i < this.gateVisuals.length; i++) {
        this.redrawGateButton(i);
      }
      this.drawBeltAndTracks();
      if (playSfx && changed) {
        foundryAudio.playGateSwitch(idx);
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          try {
            navigator.vibrate(10);
          } catch {
          }
        }
      }
    }
    pointDiverterTo(gateIndex, immediate) {
      const gl = this.layout.gates[gateIndex];
      const angle = Math.atan2(gl.y - this.layout.diverterY, gl.entryX - this.layout.diverterX);
      const targetRot = angle + Math.PI / 2;
      if (immediate) {
        this.diverterHub.setRotation(targetRot);
      } else {
        this.tweens.killTweensOf(this.diverterHub);
        this.tweens.add({
          targets: this.diverterHub,
          rotation: targetRot,
          duration: 140,
          ease: "Cubic.Out"
        });
      }
    }
    startNewGame() {
      foundryAudio.unlockAndStartBgm();
      foundryAudio.playUiClick();
      this.score = 0;
      this.streak = 0;
      this.bestStreak = 0;
      this.lives = 3;
      this.startShift(1);
    }
    startShift(shiftNum) {
      this.clearActiveEntities();
      this.shiftNumber = shiftNum;
      this.shiftConfig = getShiftConfig(shiftNum);
      this.wordQueue = buildBatchWords(shiftNum);
      this.batchDone = 0;
      this.batchTotal = this.wordQueue.length;
      this.batchCorrectFirstTry = 0;
      this.batchAttempts = 0;
      this.spawnTimerMs = 450;
      this.memoTimerMs = this.shiftConfig.memoIntervalMs * 0.72;
      this.screen = "playing";
      this.paused = false;
      this.titleOverlay.setVisible(false);
      this.summaryOverlay.setVisible(false);
      this.updateHud();
      this.showFloatingBanner(`SHIFT ${shiftNum}: ${this.shiftConfig.name.toUpperCase()}`, 5093036);
    }
    clearActiveEntities() {
      for (const c of this.crates) {
        c.container.destroy();
      }
      this.crates = [];
      for (const m of this.memos) {
        m.container.destroy();
      }
      this.memos = [];
      this.activeDragCrate = null;
      this.dragHoverGateIndex = -1;
      this.dragLineGraphics.clear();
    }
    spawnNextCrate() {
      if (this.wordQueue.length === 0) return;
      const intakeClear = this.crates.every(
        (c) => c.state !== "belt" || c.container.x > this.layout.crateWidth * 1.05
      );
      if (!intakeClear) return;
      const entry = this.wordQueue.shift();
      this.createCrateEntity(entry, 24, this.layout.beltY, false);
    }
    createCrateEntity(entry, x, y, needsRepair) {
      const L = this.layout;
      const container = this.add.container(x, y).setDepth(24);
      const sprite = this.add.image(0, 0, "word_crate").setScale(L.crateScale);
      const fontSize = L.isCompact ? "20px" : "27px";
      const wordText = this.add.text(0, 0, entry.singular, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize,
        color: "#283634"
      }).setOrigin(0.5);
      const repairBadge = this.add.container(0, -L.crateHeight * 0.48).setVisible(needsRepair);
      const repBg = this.add.graphics();
      repBg.fillStyle(16740419, 1);
      repBg.fillRoundedRect(-36, -11, 72, 22, 8);
      repBg.lineStyle(2, 16777215, 1);
      repBg.strokeRoundedRect(-36, -11, 72, 22, 8);
      const repText = this.add.text(0, 0, "REPAIR!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "12px",
        color: "#ffffff"
      }).setOrigin(0.5);
      repairBadge.add([repBg, repText]);
      const sillyBadge = this.add.container(0, L.crateHeight * 0.5).setVisible(false);
      const sillyBg = this.add.graphics();
      sillyBg.fillStyle(16769126, 1);
      sillyBg.fillRoundedRect(-54, -13, 108, 26, 8);
      sillyBg.lineStyle(2.5, 14701138, 1);
      sillyBg.strokeRoundedRect(-54, -13, 108, 26, 8);
      const sillyText = this.add.text(0, 0, "", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "15px",
        color: "#c92a2a"
      }).setOrigin(0.5);
      sillyBadge.add([sillyBg, sillyText]);
      container.add([sprite, wordText, repairBadge, sillyBadge]);
      container.setInteractive(
        new import_phaser2.default.Geom.Rectangle(
          -L.crateWidth * 0.55,
          -L.crateHeight * 0.55,
          L.crateWidth * 1.1,
          L.crateHeight * 1.1
        ),
        import_phaser2.default.Geom.Rectangle.Contains
      );
      if (container.input) {
        container.input.cursor = "grab";
      }
      const crate = {
        id: this.nextCrateId++,
        entry,
        container,
        sprite,
        wordText,
        repairBadge,
        sillyBadge,
        sillyText,
        state: "belt",
        needsRepair,
        targetGateIndex: 0,
        routeProgress: 0,
        routeStartX: x,
        routeStartY: y,
        repairProgress: 0,
        repairStartX: x,
        repairStartY: y,
        repairEndX: 60,
        repairEndY: L.beltY,
        dragStartX: x,
        dragStartY: y,
        wobblePhase: Math.random() * Math.PI * 2
      };
      container.on("pointerdown", (pointer) => {
        foundryAudio.unlockAndStartBgm();
        if (this.screen !== "playing" || crate.state !== "belt") return;
        crate.state = "dragging";
        crate.dragStartX = pointer.x;
        crate.dragStartY = pointer.y;
        crate.container.setScale(1.08);
        crate.container.setDepth(40);
        this.activeDragCrate = crate;
        this.dragHoverGateIndex = this.findNearestGateIndex(pointer.x, pointer.y);
        this.drawDragLine();
      });
      container.setScale(0.75);
      this.tweens.add({
        targets: container,
        scaleX: 1,
        scaleY: 1,
        duration: 180,
        ease: "Back.Out"
      });
      this.crates.push(crate);
      return crate;
    }
    fastRouteLeadCrate() {
      const beltCrates = this.crates.filter((c) => c.state === "belt");
      if (beltCrates.length === 0) return;
      beltCrates.sort((a, b) => b.container.x - a.container.x);
      this.routeCrateToGate(beltCrates[0], this.selectedGateIndex);
    }
    routeCrateToGate(crate, gateIndex) {
      crate.state = "routed";
      crate.targetGateIndex = gateIndex;
      crate.routeProgress = 0;
      crate.routeStartX = crate.container.x;
      crate.routeStartY = crate.container.y;
      crate.container.setScale(1);
      crate.container.setDepth(26);
      crate.sillyBadge.setVisible(false);
    }
    resolveCrateAtGate(crate) {
      const gateIdx = crate.targetGateIndex;
      const gateCfg = GATES[gateIdx];
      const gl = this.layout.gates[gateIdx];
      const gv = this.gateVisuals[gateIdx];
      this.batchAttempts++;
      if (crate.entry.rule === gateCfg.id) {
        crate.state = "done";
        this.batchDone++;
        if (!crate.needsRepair) {
          this.batchCorrectFirstTry++;
        }
        this.streak++;
        if (this.streak > this.bestStreak) this.bestStreak = this.streak;
        const isIrregular = gateCfg.id === "irregular";
        const basePts = isIrregular ? 200 : 100;
        const streakBonus = Math.min(this.streak - 1, 6) * 25;
        const gained = basePts + streakBonus;
        this.score += gained;
        if (this.score > this.highScore) {
          this.highScore = this.score;
          saveState(SAVE_KEY, {
            highScore: this.highScore,
            bestShift: Math.max(this.bestShift, this.shiftNumber)
          });
        }
        gv.pulse = 1;
        this.tweens.add({
          targets: gv.machineSprite,
          scaleX: gl.scale * 1.18,
          scaleY: gl.scale * 1.18,
          duration: 110,
          yoyo: true,
          ease: "Quad.Out"
        });
        if (isIrregular) {
          foundryAudio.playIrregularSparkle();
          this.spawnIrregularOverchargeVfx(gl.x, gl.y, crate.entry);
        } else {
          foundryAudio.playCorrect(this.streak);
          this.spawnGateSparkles(gl.x, gl.y, gateCfg.accentHex, 14);
        }
        this.spawnPluralClones(gl, crate.entry, gateCfg.accentHex, gained);
        crate.container.destroy();
        this.crates = this.crates.filter((c) => c !== crate);
        this.updateHud();
        if (typeof navigator !== "undefined" && navigator.vibrate) {
          try {
            navigator.vibrate(isIrregular ? [18, 25, 25] : 14);
          } catch {
          }
        }
        if (this.batchDone >= this.batchTotal) {
          this.onBatchComplete();
        }
      } else {
        this.streak = 0;
        crate.needsRepair = true;
        crate.repairBadge.setVisible(true);
        const sillyWord = computeSillyMisspelling(crate.entry, gateCfg.id);
        crate.sillyText.setText(`${sillyWord}?!`);
        crate.sillyBadge.setVisible(true);
        foundryAudio.playWrongBoing();
        gv.machineSprite.setTint(16739179).setTintMode(import_phaser2.default.TintModes.FILL);
        this.time.delayedCall(220, () => {
          if (gv.machineSprite && gv.machineSprite.scene) {
            gv.machineSprite.clearTint().setTintMode(import_phaser2.default.TintModes.MULTIPLY);
          }
        });
        this.tweens.add({
          targets: gv.machineSprite,
          x: gl.x + 8,
          duration: 55,
          yoyo: true,
          repeat: 3,
          onComplete: () => gv.machineSprite.setX(gl.x)
        });
        this.spawnFloatingText(
          gl.x - 10,
          gl.y - 34,
          `"${sillyWord}"?!`,
          "#d93829",
          this.layout.isCompact ? "22px" : "28px",
          1150
        );
        this.spawnFloatingText(
          this.layout.diverterX,
          this.layout.beltY - this.layout.beltHeight * 0.85,
          crate.entry.ruleHint,
          "#2b5876",
          this.layout.isCompact ? "15px" : "18px",
          1950
        );
        crate.state = "repair";
        crate.repairProgress = 0;
        crate.repairStartX = crate.container.x;
        crate.repairStartY = crate.container.y;
        crate.repairEndX = Math.max(54, Math.min(this.layout.diverterX * 0.28, 120));
        crate.repairEndY = this.layout.beltY;
        crate.wordText.setColor("#b83227");
        this.updateHud();
      }
    }
    spawnPluralClones(gl, entry, accentHex, gained) {
      const isIrregular = entry.rule === "irregular";
      const offsets = [
        { dy: -20, delay: 0 },
        { dy: 0, delay: 75 },
        { dy: 20, delay: 150 }
      ];
      offsets.forEach((o, idx) => {
        this.time.delayedCall(o.delay, () => {
          if (!this.scene.isActive()) return;
          const clone = this.add.container(gl.x + 12, gl.y + o.dy).setDepth(32);
          const bg = this.add.graphics();
          const pillW = Math.max(78, entry.plural.length * 13 + 22);
          bg.fillStyle(isIrregular ? 16774079 : 16775920, 0.98);
          bg.fillRoundedRect(-pillW / 2, -15, pillW, 30, 10);
          bg.lineStyle(3, isIrregular ? RAINBOW_COLORS[idx * 2] : accentHex, 1);
          bg.strokeRoundedRect(-pillW / 2, -15, pillW, 30, 10);
          const label = this.add.text(0, 0, entry.plural, {
            fontFamily: "LilitaOne, sans-serif",
            fontSize: this.layout.isCompact ? "15px" : "18px",
            color: "#253330"
          }).setOrigin(0.5);
          clone.add([bg, label]);
          clone.setScale(0.4);
          this.tweens.add({
            targets: clone,
            x: gl.exitX + 26 + idx * 14,
            y: gl.y + o.dy * 1.4 - 8,
            scaleX: 1,
            scaleY: 1,
            alpha: { from: 1, to: 0, delay: 420 },
            duration: 780,
            ease: "Cubic.Out",
            onComplete: () => clone.destroy()
          });
        });
      });
      this.spawnFloatingText(
        gl.x,
        gl.y - 26,
        isIrregular ? `+${gained} \u2605` : `+${gained}`,
        isIrregular ? "#7b2cbf" : "#1f7a68",
        this.layout.isCompact ? "20px" : "24px",
        950
      );
    }
    spawnGateSparkles(x, y, colorHex, count) {
      const emitter = this.add.particles(x, y, "spark_star", {
        speed: { min: 70, max: 190 },
        scale: { start: 0.7, end: 0 },
        alpha: { start: 1, end: 0 },
        lifespan: 520,
        tint: [colorHex, 16777215, 16769126],
        emitting: false
      });
      emitter.setDepth(45);
      emitter.explode(count);
      this.time.delayedCall(600, () => emitter.destroy());
    }
    spawnIrregularOverchargeVfx(x, y, entry) {
      RAINBOW_COLORS.slice(0, 3).forEach((col, i) => {
        const ring = this.add.circle(x, y, 16, col, 0).setDepth(42);
        ring.setStrokeStyle(5, col, 0.95);
        this.tweens.add({
          targets: ring,
          scale: 4.2 + i * 0.7,
          alpha: 0,
          duration: 540 + i * 90,
          ease: "Cubic.Out",
          onComplete: () => ring.destroy()
        });
      });
      const stars = this.add.particles(x, y, "spark_star", {
        speed: { min: 110, max: 320 },
        angle: { min: 0, max: 360 },
        scale: { start: 1, end: 0 },
        rotate: { min: 0, max: 360 },
        alpha: { start: 1, end: 0 },
        lifespan: 820,
        tint: RAINBOW_COLORS,
        emitting: false
      });
      stars.setDepth(48);
      stars.explode(34);
      this.time.delayedCall(900, () => stars.destroy());
      this.showFloatingBanner(
        `\u2605 OVERCHARGE! ${entry.singular} \u2192 ${entry.plural} \u2605`,
        10182117
      );
    }
    spawnMemoSlip() {
      if (this.memos.length >= 2) return;
      const L = this.layout;
      const targetX = import_phaser2.default.Math.Between(
        Math.min(L.memoZoneMinX, L.memoZoneMaxX),
        Math.max(L.memoZoneMinX, L.memoZoneMaxX)
      );
      const targetY = L.beltY + import_phaser2.default.Math.Between(-18, 18);
      const container = this.add.container(targetX, -90).setDepth(50);
      const sprite = this.add.image(0, 0, "memo_slip").setScale(L.memoScale);
      const tagBg = this.add.graphics();
      tagBg.fillStyle(14701138, 0.92);
      tagBg.fillRoundedRect(-52, 22, 104, 22, 7);
      const tagText = this.add.text(0, 33, "TAP TO SWAT!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "12px",
        color: "#ffffff"
      }).setOrigin(0.5);
      container.add([sprite, tagBg, tagText]);
      container.setRotation(import_phaser2.default.Math.FloatBetween(-0.22, 0.22));
      container.setInteractive(
        new import_phaser2.default.Geom.Rectangle(-70, -85, 140, 170),
        import_phaser2.default.Geom.Rectangle.Contains
      );
      if (container.input) {
        container.input.cursor = "pointer";
      }
      const memo = {
        id: this.nextMemoId++,
        container,
        sprite,
        targetX,
        targetY,
        ageMs: 0,
        lifeMs: 5600,
        swatted: false,
        swayPhase: Math.random() * Math.PI * 2
      };
      container.on("pointerdown", () => {
        foundryAudio.unlockAndStartBgm();
        this.swatMemo(memo);
      });
      this.memos.push(memo);
    }
    swatMemo(memo) {
      if (memo.swatted) return;
      memo.swatted = true;
      foundryAudio.playPaperSwat();
      this.score += 25;
      this.updateHud();
      this.spawnFloatingText(memo.container.x, memo.container.y - 20, "+25 SWATTED!", "#e67e22", "18px", 700);
      const dust = this.add.particles(memo.container.x, memo.container.y, "confetti_rect", {
        speed: { min: 60, max: 180 },
        scale: { start: 0.7, end: 0 },
        alpha: { start: 0.9, end: 0 },
        lifespan: 420,
        tint: [16774079, 16766011, 16746375],
        emitting: false
      });
      dust.setDepth(52);
      dust.explode(10);
      this.time.delayedCall(500, () => dust.destroy());
      const dir = memo.container.x < this.layout.width * 0.3 ? -1 : 1;
      this.tweens.add({
        targets: memo.container,
        x: memo.container.x + dir * 240,
        y: memo.container.y - 160,
        rotation: memo.container.rotation + dir * 3.2,
        alpha: 0,
        duration: 320,
        ease: "Cubic.Out",
        onComplete: () => {
          memo.container.destroy();
        }
      });
      this.memos = this.memos.filter((m) => m !== memo);
    }
    swatAllMemos() {
      const count = this.memos.length;
      const copy = this.memos.slice();
      for (const m of copy) {
        this.swatMemo(m);
      }
      return count;
    }
    onBatchComplete() {
      this.screen = "summary";
      this.swatAllMemos();
      foundryAudio.playConfettiFanfare();
      this.fireConfettiCannons();
      if (this.shiftNumber > this.bestShift) {
        this.bestShift = this.shiftNumber;
      }
      saveState(SAVE_KEY, {
        highScore: this.highScore,
        bestShift: this.bestShift
      });
      this.time.delayedCall(650, () => {
        if (this.screen === "summary") {
          this.buildSummaryOverlay();
          this.summaryOverlay.setVisible(true);
        }
      });
    }
    fireConfettiCannons() {
      const L = this.layout;
      this.tweens.add({
        targets: this.cannonLeft,
        x: L.cannonLeftX - 10,
        y: L.cannonY + 10,
        duration: 90,
        yoyo: true,
        repeat: 1
      });
      this.tweens.add({
        targets: this.cannonRight,
        x: L.cannonRightX + 10,
        y: L.cannonY + 10,
        duration: 90,
        yoyo: true,
        repeat: 1
      });
      const leftEmitter = this.add.particles(L.cannonLeftX + 16, L.cannonY - 16, "confetti_rect", {
        speed: { min: 280, max: 620 },
        angle: { min: -78, max: -22 },
        gravityY: 420,
        rotate: { min: 0, max: 360 },
        scale: { start: 1, end: 0.4 },
        lifespan: 1900,
        tint: RAINBOW_COLORS,
        emitting: false
      });
      leftEmitter.setDepth(90);
      leftEmitter.explode(55);
      const rightEmitter = this.add.particles(L.cannonRightX - 16, L.cannonY - 16, "confetti_rect", {
        speed: { min: 280, max: 620 },
        angle: { min: -158, max: -102 },
        gravityY: 420,
        rotate: { min: 0, max: 360 },
        scale: { start: 1, end: 0.4 },
        lifespan: 1900,
        tint: RAINBOW_COLORS,
        emitting: false
      });
      rightEmitter.setDepth(90);
      rightEmitter.explode(55);
      this.time.delayedCall(2100, () => {
        leftEmitter.destroy();
        rightEmitter.destroy();
      });
    }
    showFloatingBanner(text, bgHex) {
      const L = this.layout;
      const bannerX = Math.max(L.width * 0.3, L.diverterX * 0.78);
      const c = this.add.container(bannerX, L.hudTop + L.hudHeight + 36).setDepth(80);
      const label = this.add.text(0, 0, text, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: L.isCompact ? "17px" : "22px",
        color: "#ffffff"
      }).setOrigin(0.5);
      const padW = label.width + 36;
      const padH = label.height + 16;
      const bg = this.add.graphics();
      bg.fillStyle(bgHex, 0.96);
      bg.fillRoundedRect(-padW / 2, -padH / 2, padW, padH, 14);
      bg.lineStyle(3, 16777215, 0.95);
      bg.strokeRoundedRect(-padW / 2, -padH / 2, padW, padH, 14);
      c.add([bg, label]);
      c.setScale(0.7);
      this.tweens.add({
        targets: c,
        scaleX: 1,
        scaleY: 1,
        duration: 180,
        ease: "Back.Out",
        onComplete: () => {
          this.tweens.add({
            targets: c,
            y: c.y - 24,
            alpha: 0,
            delay: 1050,
            duration: 380,
            onComplete: () => c.destroy()
          });
        }
      });
    }
    spawnFloatingText(x, y, text, color, fontSize, duration) {
      const txt = this.add.text(x, y, text, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize,
        color,
        stroke: "#fffaf0",
        strokeThickness: 5
      }).setOrigin(0.5).setDepth(75);
      this.tweens.add({
        targets: txt,
        y: y - 42,
        alpha: { from: 1, to: 0, delay: duration * 0.55 },
        duration,
        ease: "Cubic.Out",
        onComplete: () => txt.destroy()
      });
    }
    buildTitleOverlay() {
      this.titleOverlay.removeAll(true);
      const L = this.layout;
      const cx = L.width * 0.5;
      const cy = L.height * 0.5;
      const dim = this.add.rectangle(cx, cy, L.width, L.height, 1911592, 0.42);
      dim.setInteractive();
      const cardW = Math.min(L.width - 32, L.isCompact ? 500 : 580);
      const cardH = Math.min(L.height - 28, L.isCompact ? 310 : 395);
      const card = this.add.container(cx, cy);
      const bg = this.add.graphics();
      bg.fillStyle(2043178, 0.25);
      bg.fillRoundedRect(-cardW / 2 + 6, -cardH / 2 + 8, cardW, cardH, 24);
      bg.fillStyle(16775920, 0.98);
      bg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 24);
      bg.lineStyle(4, 13084524, 1);
      bg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 24);
      bg.lineStyle(2, 5093036, 0.45);
      bg.strokeRoundedRect(-cardW / 2 + 12, -cardH / 2 + 12, cardW - 24, cardH - 24, 16);
      const title = this.add.text(0, -cardH * 0.31, "PLURALIZATION FOUNDRY", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: L.isCompact ? "32px" : "44px",
        color: "#253532"
      }).setOrigin(0.5);
      const subtitle = this.add.text(
        0,
        -cardH * 0.14,
        "Steer each singular noun into the right cloning forge!",
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: L.isCompact ? "15px" : "18px",
          color: "#4a625c",
          align: "center",
          wordWrap: { width: cardW - 56 }
        }
      ).setOrigin(0.5);
      const pillRow = this.add.container(0, cardH * 0.03);
      const pillW = Math.floor((cardW - 64) / 5) - 6;
      const pillH = L.isCompact ? 46 : 56;
      GATES.forEach((gate, i) => {
        const px = (i - 2) * (pillW + 6);
        const pBg = this.add.graphics();
        pBg.fillStyle(gate.accentHex, 0.18);
        pBg.fillRoundedRect(px - pillW / 2, -pillH / 2, pillW, pillH, 10);
        pBg.lineStyle(2, gate.accentHex, 1);
        pBg.strokeRoundedRect(px - pillW / 2, -pillH / 2, pillW, pillH, 10);
        const pTitle = this.add.text(px, -pillH * 0.17, gate.title, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: L.isCompact ? "16px" : "19px",
          color: gate.darkCss
        }).setOrigin(0.5);
        const pSub = this.add.text(px, pillH * 0.22, gate.subtitle, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: L.isCompact ? "10px" : "11px",
          color: "#3c4f4a"
        }).setOrigin(0.5);
        pillRow.add([pBg, pTitle, pSub]);
      });
      const btnW = L.isCompact ? 210 : 250;
      const btnH = L.isCompact ? 50 : 60;
      const startBtn = this.add.container(0, cardH * 0.31);
      const startBg = this.add.graphics();
      startBg.fillStyle(2984574, 1);
      startBg.fillRoundedRect(-btnW / 2, -btnH / 2 + 4, btnW, btnH, 16);
      startBg.fillStyle(5093036, 1);
      startBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 16);
      startBg.lineStyle(3, 16777215, 0.9);
      startBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 16);
      const startLabel = this.add.text(0, 0, "START SHIFT", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: L.isCompact ? "22px" : "26px",
        color: "#ffffff"
      }).setOrigin(0.5);
      startBtn.add([startBg, startLabel]);
      startBtn.setInteractive(
        new import_phaser2.default.Geom.Rectangle(-btnW / 2, -btnH / 2, btnW, btnH),
        import_phaser2.default.Geom.Rectangle.Contains
      );
      if (startBtn.input) startBtn.input.cursor = "pointer";
      startBtn.on("pointerdown", () => this.startNewGame());
      dim.on("pointerdown", () => this.startNewGame());
      card.add([bg, title, subtitle, pillRow, startBtn]);
      this.titleOverlay.add([dim, card]);
    }
    buildSummaryOverlay() {
      this.summaryOverlay.removeAll(true);
      const L = this.layout;
      const cx = L.width * 0.5;
      const cy = L.height * 0.5;
      const dim = this.add.rectangle(cx, cy, L.width, L.height, 1911592, 0.45);
      dim.setInteractive();
      const cardW = Math.min(L.width - 36, L.isCompact ? 450 : 510);
      const cardH = Math.min(L.height - 28, L.isCompact ? 290 : 360);
      const card = this.add.container(cx, cy);
      const bg = this.add.graphics();
      bg.fillStyle(16775920, 0.98);
      bg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 24);
      bg.lineStyle(4, 16038210, 1);
      bg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 24);
      const accuracy = this.batchAttempts > 0 ? Math.round(this.batchTotal / this.batchAttempts * 100) : 100;
      const header = this.add.text(0, -cardH * 0.34, `SHIFT ${this.shiftNumber} COMPLETE!`, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: L.isCompact ? "28px" : "36px",
        color: "#263834"
      }).setOrigin(0.5);
      const statsText = this.add.text(
        0,
        -cardH * 0.04,
        `Accuracy: ${accuracy}%
First-Try Sorts: ${this.batchCorrectFirstTry} / ${this.batchTotal}
Best Streak: x${this.bestStreak}   \xB7   Score: ${this.score}`,
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: L.isCompact ? "16px" : "20px",
          color: "#3c524c",
          align: "center",
          lineSpacing: L.isCompact ? 6 : 10
        }
      ).setOrigin(0.5);
      const nextBtnW = L.isCompact ? 185 : 220;
      const nextBtnH = L.isCompact ? 48 : 56;
      const nextBtn = this.add.container(L.isCompact ? -68 : -84, cardH * 0.31);
      const nextBg = this.add.graphics();
      nextBg.fillStyle(5093036, 1);
      nextBg.fillRoundedRect(-nextBtnW / 2, -nextBtnH / 2, nextBtnW, nextBtnH, 14);
      nextBg.lineStyle(3, 16777215, 0.9);
      nextBg.strokeRoundedRect(-nextBtnW / 2, -nextBtnH / 2, nextBtnW, nextBtnH, 14);
      const nextLbl = this.add.text(0, 0, "NEXT SHIFT \u2192", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: L.isCompact ? "19px" : "22px",
        color: "#ffffff"
      }).setOrigin(0.5);
      nextBtn.add([nextBg, nextLbl]);
      nextBtn.setInteractive(
        new import_phaser2.default.Geom.Rectangle(-nextBtnW / 2, -nextBtnH / 2, nextBtnW, nextBtnH),
        import_phaser2.default.Geom.Rectangle.Contains
      );
      if (nextBtn.input) nextBtn.input.cursor = "pointer";
      nextBtn.on("pointerdown", () => {
        foundryAudio.playUiClick();
        this.startShift(this.shiftNumber + 1);
      });
      const repBtnW = L.isCompact ? 120 : 140;
      const repBtn = this.add.container(L.isCompact ? 105 : 122, cardH * 0.31);
      const repBg = this.add.graphics();
      repBg.fillStyle(16038210, 1);
      repBg.fillRoundedRect(-repBtnW / 2, -nextBtnH / 2, repBtnW, nextBtnH, 14);
      const repLbl = this.add.text(0, 0, "REPLAY", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: L.isCompact ? "18px" : "20px",
        color: "#2c3539"
      }).setOrigin(0.5);
      repBtn.add([repBg, repLbl]);
      repBtn.setInteractive(
        new import_phaser2.default.Geom.Rectangle(-repBtnW / 2, -nextBtnH / 2, repBtnW, nextBtnH),
        import_phaser2.default.Geom.Rectangle.Contains
      );
      if (repBtn.input) repBtn.input.cursor = "pointer";
      repBtn.on("pointerdown", () => {
        foundryAudio.playUiClick();
        this.startShift(this.shiftNumber);
      });
      card.add([bg, header, statsText, nextBtn, repBtn]);
      this.summaryOverlay.add([dim, card]);
    }
    update(_time, delta) {
      const clampedMs = Math.min(delta, 50);
      this.stepSimulation(clampedMs);
      this.pollHardwareGamepad();
    }
    stepSimulation(dtMs) {
      if (this.paused) return;
      const dt = dtMs / 1e3;
      const speed = this.screen === "playing" ? this.shiftConfig.beltSpeed : 48;
      this.beltScroll += speed * dt;
      this.energyFlow = (this.energyFlow + dt * 0.95) % 1;
      for (let i = 0; i < this.gateVisuals.length; i++) {
        if (this.gateVisuals[i].pulse > 0) {
          this.gateVisuals[i].pulse = Math.max(0, this.gateVisuals[i].pulse - dt * 2.4);
          this.redrawGateButton(i);
        }
      }
      if (this.screen === "title") {
        this.titleDemoTimer += dtMs;
        if (this.titleDemoTimer >= 1800) {
          this.titleDemoTimer = 0;
          this.selectGate((this.selectedGateIndex + 1) % GATES.length, false);
        }
        this.drawBeltAndTracks();
        return;
      }
      this.drawBeltAndTracks();
      if (this.screen !== "playing") return;
      this.tickAccum += dtMs;
      if (this.tickAccum >= 620) {
        this.tickAccum = 0;
        if (this.crates.some((c) => c.state === "belt")) {
          foundryAudio.playConveyorTick();
        }
      }
      this.spawnTimerMs -= dtMs;
      const activeCount = this.crates.length;
      if (this.spawnTimerMs <= 0 && this.wordQueue.length > 0 && activeCount < 3) {
        this.spawnNextCrate();
        this.spawnTimerMs = this.shiftConfig.spawnIntervalMs;
      } else if (activeCount === 0 && this.wordQueue.length > 0 && this.spawnTimerMs > 450) {
        this.spawnTimerMs = 450;
      }
      this.memoTimerMs -= dtMs;
      if (this.memoTimerMs <= 0 && this.crates.length > 0) {
        this.spawnMemoSlip();
        this.memoTimerMs = this.shiftConfig.memoIntervalMs;
      }
      const L = this.layout;
      for (const crate of this.crates.slice()) {
        crate.wobblePhase += dt * 6;
        if (crate.state === "belt") {
          let blocked = false;
          const minGap = L.crateWidth * 1.06;
          for (const other of this.crates) {
            if (other !== crate && other.state === "belt" && other.container.x > crate.container.x && other.container.x - crate.container.x < minGap) {
              blocked = true;
              break;
            }
          }
          if (!blocked) {
            crate.container.x += this.shiftConfig.beltSpeed * dt;
          }
          crate.container.y = L.beltY + Math.sin(crate.wobblePhase) * 1.4;
          if (crate.container.x >= L.diverterX) {
            this.routeCrateToGate(crate, this.selectedGateIndex);
          }
        } else if (crate.state === "routed") {
          const gl = L.gates[crate.targetGateIndex];
          crate.routeProgress += dt * 3.1;
          const t = import_phaser2.default.Math.Clamp(crate.routeProgress, 0, 1);
          const eased = 1 - Math.pow(1 - t, 2);
          crate.container.x = import_phaser2.default.Math.Linear(crate.routeStartX, gl.entryX, eased);
          crate.container.y = import_phaser2.default.Math.Linear(crate.routeStartY, gl.y, eased);
          crate.container.setScale(1 - t * 0.12);
          if (t >= 1) {
            this.resolveCrateAtGate(crate);
          }
        } else if (crate.state === "repair") {
          crate.repairProgress += dt * 1.35;
          const t = import_phaser2.default.Math.Clamp(crate.repairProgress, 0, 1);
          const arcHeight = L.isCompact ? 70 : 115;
          crate.container.x = import_phaser2.default.Math.Linear(crate.repairStartX, crate.repairEndX, t);
          crate.container.y = import_phaser2.default.Math.Linear(crate.repairStartY, crate.repairEndY, t) - Math.sin(t * Math.PI) * arcHeight;
          crate.container.setRotation(Math.sin(t * Math.PI * 2) * 0.22);
          if (t >= 1) {
            crate.state = "belt";
            crate.container.setRotation(0);
            crate.container.setScale(1);
            crate.container.y = L.beltY;
            this.time.delayedCall(650, () => {
              if (crate.sillyBadge && crate.sillyBadge.scene) {
                crate.sillyBadge.setVisible(false);
              }
            });
          }
        }
      }
      for (const memo of this.memos.slice()) {
        memo.ageMs += dtMs;
        memo.swayPhase += dt * 3.2;
        if (memo.ageMs < 950) {
          const t = memo.ageMs / 950;
          const eased = 1 - Math.pow(1 - t, 3);
          memo.container.y = import_phaser2.default.Math.Linear(-90, memo.targetY, eased);
          memo.container.x = memo.targetX + Math.sin(memo.swayPhase) * 14 * (1 - t);
        } else if (memo.ageMs > memo.lifeMs - 700) {
          const fadeT = (memo.ageMs - (memo.lifeMs - 700)) / 700;
          memo.container.alpha = Math.max(0, 1 - fadeT);
          memo.container.y += dt * 45;
        }
        if (memo.ageMs >= memo.lifeMs) {
          memo.container.destroy();
          this.memos = this.memos.filter((m) => m !== memo);
        }
      }
    }
    pollHardwareGamepad() {
      if (typeof navigator === "undefined" || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const pad = pads && pads[0];
      if (!pad) return;
      const pressed = pad.buttons.map((b) => Boolean(b && b.pressed));
      const justPressed = (idx) => pressed[idx] && !this.prevGamepadButtons[idx];
      if (this.screen === "title" && (justPressed(0) || justPressed(9))) {
        this.startNewGame();
      } else if (this.screen === "summary" && (justPressed(0) || justPressed(9))) {
        this.startShift(this.shiftNumber + 1);
      } else if (this.screen === "playing") {
        const axisY = pad.axes[1] || 0;
        if (justPressed(12) || axisY < -0.6 && this.prevGamepadAxisY >= -0.6) {
          this.selectGate((this.selectedGateIndex + GATES.length - 1) % GATES.length, true);
        } else if (justPressed(13) || axisY > 0.6 && this.prevGamepadAxisY <= 0.6) {
          this.selectGate((this.selectedGateIndex + 1) % GATES.length, true);
        }
        if (justPressed(0)) {
          if (this.memos.length > 0) this.swatMemo(this.memos[0]);
          else this.fastRouteLeadCrate();
        }
        this.prevGamepadAxisY = axisY;
      }
      this.prevGamepadButtons = pressed;
    }
    getSnapshot() {
      const activeCrates = this.crates.map((c) => ({
        id: c.id,
        singular: c.entry.singular,
        plural: c.entry.plural,
        rule: c.entry.rule,
        x: Math.round(c.container.x),
        y: Math.round(c.container.y),
        state: c.state,
        needsRepair: c.needsRepair
      }));
      return {
        screen: this.screen,
        score: this.score,
        highScore: this.highScore,
        lives: this.lives,
        streak: this.streak,
        bestStreak: this.bestStreak,
        shift: this.shiftNumber,
        batchDone: this.batchDone,
        batchTotal: this.batchTotal,
        batchCorrectFirstTry: this.batchCorrectFirstTry,
        batchAttempts: this.batchAttempts,
        selectedGate: GATES[this.selectedGateIndex].id,
        activeCrates,
        activeMemos: this.memos.length,
        muted: foundryAudio.isMuted(),
        player: {
          selectedGate: GATES[this.selectedGateIndex].id,
          selectedGateIndex: this.selectedGateIndex
        }
      };
    }
    registerWindowGame() {
      const self = this;
      window.game = {
        get state() {
          return self.getSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dtMs = seconds * 1e3 / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(dtMs);
          }
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        selectGate(gate) {
          self.selectGate(gate, false);
        },
        startGame() {
          self.startNewGame();
        },
        nextShift() {
          self.startShift(self.shiftNumber + 1);
        },
        swatAllMemos() {
          return self.swatAllMemos();
        },
        spawnMemoNow() {
          self.spawnMemoSlip();
        }
      };
    }
  };

  // src/main.ts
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
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser3.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser3.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
      submitter._renderOptions.wrapFrame = !hwRepeat;
      if (hwRepeat) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  var config = {
    type: import_phaser3.default.AUTO,
    parent: "game-container",
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: "#e9f2ec",
    scale: {
      mode: import_phaser3.default.Scale.RESIZE,
      autoCenter: import_phaser3.default.Scale.NO_CENTER,
      width: "100%",
      height: "100%"
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR"
    },
    callbacks: {
      postBoot: (game) => {
        enableTileSpriteHardwareRepeat(game);
        const canvas = game.canvas;
        if (canvas) {
          canvas.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
          });
        }
      }
    },
    scene: [BootScene, FoundryScene]
  };
  new import_phaser3.default.Game(config);
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTk0cjF0VS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8vc2Z4LnRzIiwgIi4uL3NyYy9zY2VuZXMvRm91bmRyeVNjZW5lLnRzIiwgIi4uL3NyYy9kYXRhL3dvcmRzLnRzIiwgIi4uL3NyYy9sYXlvdXQudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQm9vdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9vdFNjZW5lJztcbmltcG9ydCB7IEZvdW5kcnlTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0ZvdW5kcnlTY2VuZSc7XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIGFueSk/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgdHlwZTogUGhhc2VyLkFVVE8sXG4gIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgYmFja2dyb3VuZENvbG9yOiAnI2U5ZjJlYycsXG4gIHNjYWxlOiB7XG4gICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIHdpZHRoOiAnMTAwJScsXG4gICAgaGVpZ2h0OiAnMTAwJScsXG4gIH0sXG4gIHJlbmRlcjoge1xuICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gIH0sXG4gIGNhbGxiYWNrczoge1xuICAgIHBvc3RCb290OiAoZ2FtZSkgPT4ge1xuICAgICAgZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWUpO1xuICAgICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgICBpZiAoY2FudmFzKSB7XG4gICAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH0sXG4gIH0sXG4gIHNjZW5lOiBbQm9vdFNjZW5lLCBGb3VuZHJ5U2NlbmVdLFxufTtcblxubmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgZm91bmRyeUF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8vc2Z4JztcblxuZXhwb3J0IGNsYXNzIEJvb3RTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQm9vdFNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIGNvbnN0IGN4ID0gdGhpcy5zY2FsZS53aWR0aCAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHRoaXMuc2NhbGUuaGVpZ2h0ICogMC41O1xuICAgIHRoaXMuYWRkLnJlY3RhbmdsZShjeCwgY3ksIHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0LCAweGU5ZjJlYyk7XG4gICAgdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjeSwgJ1BMVVJBTElaQVRJT04gRk9VTkRSWScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMzRweCcsXG4gICAgICAgIGNvbG9yOiAnIzJjM2UzYScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5sb2FkLmltYWdlKCdmb3VuZHJ5X2Zsb29yJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9mb3VuZHJ5X2Zsb29yLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnd29yZF9jcmF0ZScsICdhc3NldHMvc3ByaXRlcy93b3JkX2NyYXRlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZm9yZ2VfZ2F0ZScsICdhc3NldHMvc3ByaXRlcy9mb3JnZV9nYXRlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWVtb19zbGlwJywgJ2Fzc2V0cy9zcHJpdGVzL21lbW9fc2xpcC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2RpdmVydGVyX2h1YicsICdhc3NldHMvc3ByaXRlcy9kaXZlcnRlcl9odWIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjb25mZXR0aV9jYW5ub24nLCAnYXNzZXRzL3Nwcml0ZXMvY29uZmV0dGlfY2Fubm9uLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBQcmUtZ2VuZXJhdGUgY3Jpc3AgcGFydGljbGUgdGV4dHVyZXMgKGd1YXJkIGFnYWluc3QgcmVzdGFydCBkdXBsaWNhdGUpXG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnc3BhcmtfY2lyY2xlJykpIHtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLm1ha2UuZ3JhcGhpY3MoeyB4OiAwLCB5OiAwIH0sIGZhbHNlKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZSgxMiwgMTIsIDExKTtcbiAgICAgIGcuZ2VuZXJhdGVUZXh0dXJlKCdzcGFya19jaXJjbGUnLCAyNCwgMjQpO1xuICAgICAgZy5kZXN0cm95KCk7XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnc3Bhcmtfc3RhcicpKSB7XG4gICAgICBjb25zdCBnID0gdGhpcy5tYWtlLmdyYXBoaWNzKHsgeDogMCwgeTogMCB9LCBmYWxzZSk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMSk7XG4gICAgICBjb25zdCBjeCA9IDE2O1xuICAgICAgY29uc3QgY3kgPSAxNjtcbiAgICAgIGNvbnN0IHNwaWtlcyA9IDQ7XG4gICAgICBjb25zdCBvdXRlclIgPSAxNDtcbiAgICAgIGNvbnN0IGlubmVyUiA9IDU7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzcGlrZXMgKiAyOyBpKyspIHtcbiAgICAgICAgY29uc3QgciA9IGkgJSAyID09PSAwID8gb3V0ZXJSIDogaW5uZXJSO1xuICAgICAgICBjb25zdCBhbmdsZSA9IChpICogTWF0aC5QSSkgLyBzcGlrZXMgLSBNYXRoLlBJIC8gMjtcbiAgICAgICAgY29uc3QgeCA9IGN4ICsgTWF0aC5jb3MoYW5nbGUpICogcjtcbiAgICAgICAgY29uc3QgeSA9IGN5ICsgTWF0aC5zaW4oYW5nbGUpICogcjtcbiAgICAgICAgaWYgKGkgPT09IDApIGcubW92ZVRvKHgsIHkpO1xuICAgICAgICBlbHNlIGcubGluZVRvKHgsIHkpO1xuICAgICAgfVxuICAgICAgZy5jbG9zZVBhdGgoKTtcbiAgICAgIGcuZmlsbFBhdGgoKTtcbiAgICAgIGcuZ2VuZXJhdGVUZXh0dXJlKCdzcGFya19zdGFyJywgMzIsIDMyKTtcbiAgICAgIGcuZGVzdHJveSgpO1xuICAgIH1cblxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2NvbmZldHRpX3JlY3QnKSkge1xuICAgICAgY29uc3QgZyA9IHRoaXMubWFrZS5ncmFwaGljcyh7IHg6IDAsIHk6IDAgfSwgZmFsc2UpO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoMiwgNCwgMTYsIDEwLCAzKTtcbiAgICAgIGcuZ2VuZXJhdGVUZXh0dXJlKCdjb25mZXR0aV9yZWN0JywgMjAsIDE4KTtcbiAgICAgIGcuZGVzdHJveSgpO1xuICAgIH1cblxuICAgIC8vIFN0YXJ0IHByZWxvYWRpbmcgQkdNIGluIGJhY2tncm91bmRcbiAgICBmb3VuZHJ5QXVkaW8ucHJlbG9hZEJnbSgpO1xuXG4gICAgLy8gRW5zdXJlIGN1c3RvbSBmb250cyBhcmUgZXhwbGljaXRseSBsb2FkZWQgYmVmb3JlIHJlbmRlcmluZyBGb3VuZHJ5U2NlbmUgdGV4dFxuICAgIGxldCBsYXVuY2hlZCA9IGZhbHNlO1xuICAgIGNvbnN0IGxhdW5jaCA9ICgpID0+IHtcbiAgICAgIGlmIChsYXVuY2hlZCkgcmV0dXJuO1xuICAgICAgbGF1bmNoZWQgPSB0cnVlO1xuICAgICAgdGhpcy5zY2VuZS5zdGFydCgnRm91bmRyeVNjZW5lJyk7XG4gICAgfTtcblxuICAgIGlmIChkb2N1bWVudC5mb250cyAmJiB0eXBlb2YgZG9jdW1lbnQuZm9udHMubG9hZCA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgUHJvbWlzZS5hbGwoW1xuICAgICAgICBkb2N1bWVudC5mb250cy5sb2FkKCc0MDAgMjhweCBMaWxpdGFPbmUnKSxcbiAgICAgICAgZG9jdW1lbnQuZm9udHMubG9hZCgnNDAwIDE4cHggVmFyZWxhUm91bmQnKSxcbiAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICBdKS50aGVuKGxhdW5jaCwgbGF1bmNoKTtcbiAgICAgIC8vIFNhZmV0eSB0aW1lb3V0IGluIGNhc2UgZm9udCBsb2FkaW5nIHN0YWxsc1xuICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDYwMCwgbGF1bmNoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgbGF1bmNoKCk7XG4gICAgfVxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5jbGFzcyBGb3VuZHJ5QXVkaW8ge1xuICBwcml2YXRlIG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBiZ21Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21QbGF5aW5nID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdwbHVyYWxpemF0aW9uX2ZvdW5kcnlfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0MCxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkQmdtKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmJnbUxvYWRlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXMgPSBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fZm91bmRyeS5tcDMnLFxuICAgICAgfSk7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IHJlcy5sb2FkZWQuaW5jbHVkZXMoJ2JnbScpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSBmYWxzZTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21QbGF5aW5nKSB7XG4gICAgICB0aGlzLmJnbVBsYXlpbmcgPSB0cnVlO1xuICAgICAgaWYgKHRoaXMuYmdtTG9hZGVkKSB7XG4gICAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnByZWxvYWRCZ20oKS50aGVuKCgpID0+IHtcbiAgICAgICAgICBpZiAodGhpcy5iZ21Mb2FkZWQgJiYgdGhpcy5iZ21QbGF5aW5nKSB7XG4gICAgICAgICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgY29uc3QgbmV4dCA9ICF0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICAgIHRoaXMubWFuYWdlci5zZXRNdXRlZChuZXh0KTtcbiAgICByZXR1cm4gbmV4dDtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3R4KCk6IHsgY3R4OiBBdWRpb0NvbnRleHQ7IG91dDogR2Fpbk5vZGUgfSB8IG51bGwge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQgfHwgdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIGN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICAgIHJldHVybiB7IGN0eCwgb3V0IH07XG4gIH1cblxuICAvKiogQ3Jpc3AgbWVjaGFuaWNhbCBzd2l0Y2ggY2xhY2sgd2hlbiBzZWxlY3RpbmcgYSBnYXRlICovXG4gIHB1YmxpYyBwbGF5R2F0ZVN3aXRjaChnYXRlSW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGEgPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghYSkgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGE7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBjb25zdCBiYXNlRnJlcSA9IDI4MCArIGdhdGVJbmRleCAqIDUyO1xuICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGJhc2VGcmVxLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShiYXNlRnJlcSAqIDEuNDUsIG5vdyArIDAuMDU1KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4yMiwgbm93ICsgMC4wMDgpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA4KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDg1KTtcbiAgfVxuXG4gIC8qKiBTdWJ0bGUgY29udmV5b3IgYmVsdCB0aWNrICovXG4gIHB1YmxpYyBwbGF5Q29udmV5b3JUaWNrKCk6IHZvaWQge1xuICAgIGNvbnN0IGEgPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghYSkgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGE7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE0MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNzAsIG5vdyArIDAuMDMpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDUsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDM1KTtcblxuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDQpO1xuICB9XG5cbiAgLyoqIFNhdGlzZnlpbmcgbW9ycGhvbG9naWNhbCBjbG9uaW5nIGNoaW1lIHRoYXQgcmlzZXMgd2l0aCBzdHJlYWsgKi9cbiAgcHVibGljIHBsYXlDb3JyZWN0KHN0cmVhazogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgYSA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFhKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYTtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBzZW1pdG9uZUxpZnQgPSBNYXRoLm1pbihzdHJlYWsgLSAxLCA3KTtcbiAgICBjb25zdCByYXRpbyA9IE1hdGgucG93KDIsIHNlbWl0b25lTGlmdCAvIDEyKTtcbiAgICBjb25zdCBub3RlcyA9IFs1MjMuMjUgKiByYXRpbywgNjU5LjI1ICogcmF0aW8sIDc4My45OSAqIHJhdGlvXTtcblxuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpICogMC4wNTU7XG4gICAgICBvc2MudHlwZSA9IGkgPT09IDIgPyAnc2luZScgOiAndHJpYW5nbGUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcblxuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjIyLCB0ICsgMC4wMTIpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjI0KTtcblxuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjI2KTtcbiAgICB9KTtcbiAgfVxuXG4gIC8qKiBTcGFya2xpbmcgcmFpbmJvdyBvdmVyY2hhcmdlIGFycGVnZ2lvIGZvciBJcnJlZ3VsYXIgVmF1bHQgKi9cbiAgcHVibGljIHBsYXlJcnJlZ3VsYXJTcGFya2xlKCk6IHZvaWQge1xuICAgIGNvbnN0IGEgPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghYSkgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGE7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgbm90ZXMgPSBbNTIzLjI1LCA2NTkuMjUsIDc4My45OSwgMTA0Ni41LCAxMzE4LjUxLCAxNTY3Ljk4XTtcbiAgICBub3Rlcy5mb3JFYWNoKChmcmVxLCBpKSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaSAqIDAuMDQ4O1xuICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQpO1xuXG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMjQsIHQgKyAwLjAxKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4zNCk7XG5cbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4zNik7XG4gICAgfSk7XG4gIH1cblxuICAvKiogQ29tZWRpYyBib2luZyArIGJ1enogd2hlbiBhIGNyYXRlIHByb2R1Y2VzIGEgc2lsbHkgbWlzc3BlbGxpbmcgKi9cbiAgcHVibGljIHBsYXlXcm9uZ0JvaW5nKCk6IHZvaWQge1xuICAgIGNvbnN0IGEgPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghYSkgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGE7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgLy8gQ2FydG9vbiBzcHJpbmcgYm9pbmdcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3Nhd3Rvb3RoJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDIxMCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTIwLCBub3cgKyAwLjEpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgyNjAsIG5vdyArIDAuMik7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDE0NSwgbm93ICsgMC4zNCk7XG5cbiAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg4ODAsIG5vdyk7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMiwgbm93ICsgMC4wMTUpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjM2KTtcblxuICAgIG9zYy5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4zOCk7XG4gIH1cblxuICAvKiogQ3Jpc3AgcGFwZXIgc3dhdCB3aG9vc2ggd2hlbiBiYXR0aW5nIGF3YXkgYSBqdW1ibGVkIG1lbW8gKi9cbiAgcHVibGljIHBsYXlQYXBlclN3YXQoKTogdm9pZCB7XG4gICAgY29uc3QgYSA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFhKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYTtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBidWZmZXJTaXplID0gTWF0aC5mbG9vcihjdHguc2FtcGxlUmF0ZSAqIDAuMTQpO1xuICAgIGNvbnN0IGJ1ZmZlciA9IGN0eC5jcmVhdGVCdWZmZXIoMSwgYnVmZmVyU2l6ZSwgY3R4LnNhbXBsZVJhdGUpO1xuICAgIGNvbnN0IGRhdGEgPSBidWZmZXIuZ2V0Q2hhbm5lbERhdGEoMCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBidWZmZXJTaXplOyBpKyspIHtcbiAgICAgIGRhdGFbaV0gPSAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqICgxIC0gaSAvIGJ1ZmZlclNpemUpO1xuICAgIH1cbiAgICBjb25zdCBub2lzZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICBub2lzZS5idWZmZXIgPSBidWZmZXI7XG5cbiAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgZmlsdGVyLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTgwMCwgbm93KTtcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNjAwLCBub3cgKyAwLjE0KTtcbiAgICBmaWx0ZXIuUS52YWx1ZSA9IDEuNDtcblxuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjI4LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjE0KTtcblxuICAgIG5vaXNlLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBub2lzZS5zdGFydChub3cpO1xuICB9XG5cbiAgLyoqIENlbGVicmF0b3J5IGNvbmZldHRpIGNhbm5vbiBwb3AgKyBmYW5mYXJlIGNob3JkICovXG4gIHB1YmxpYyBwbGF5Q29uZmV0dGlGYW5mYXJlKCk6IHZvaWQge1xuICAgIGNvbnN0IGEgPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghYSkgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGE7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgLy8gVHdvIGNhbm5vbiBwb3BzXG4gICAgWzAsIDAuMTFdLmZvckVhY2goKG9mZnNldCkgPT4ge1xuICAgICAgY29uc3QgdCA9IG5vdyArIG9mZnNldDtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxODAsIHQpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDQ4LCB0ICsgMC4wOSk7XG5cbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjMyLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4xMSk7XG5cbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4xMik7XG4gICAgfSk7XG5cbiAgICAvLyBCcmlnaHQgY2VsZWJyYXRvcnkgZmFuZmFyZVxuICAgIGNvbnN0IGNob3JkID0gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDEwNDYuNV07XG4gICAgY2hvcmQuZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgY29uc3QgdCA9IG5vdyArIDAuMTQgKyBpICogMC4wNjtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG5cbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4yMiwgdCArIDAuMDE1KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC41NSk7XG5cbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC41OCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVVpQ2xpY2soKTogdm9pZCB7XG4gICAgY29uc3QgYSA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFhKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYTtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDYyMCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoODQwLCBub3cgKyAwLjA0NSk7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4xNiwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wNTUpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDYpO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBmb3VuZHJ5QXVkaW8gPSBuZXcgRm91bmRyeUF1ZGlvKCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IGZvdW5kcnlBdWRpbyB9IGZyb20gJy4uL2F1ZGlvL3NmeCc7XG5pbXBvcnQge1xuICBidWlsZEJhdGNoV29yZHMsXG4gIGNvbXB1dGVTaWxseU1pc3NwZWxsaW5nLFxuICBHQVRFX0JZX0lELFxuICBHQVRFUyxcbiAgZ2V0U2hpZnRDb25maWcsXG59IGZyb20gJy4uL2RhdGEvd29yZHMnO1xuaW1wb3J0IHsgY29tcHV0ZUZvdW5kcnlMYXlvdXQsIEZvdW5kcnlMYXlvdXQsIEdhdGVMYXlvdXQgfSBmcm9tICcuLi9sYXlvdXQnO1xuaW1wb3J0IHtcbiAgQWN0aXZlQ3JhdGVTbmFwc2hvdCxcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIFJ1bGVJZCxcbiAgU2NyZWVuU3RhdGUsXG4gIFNoaWZ0Q29uZmlnLFxuICBXb3JkRW50cnksXG59IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIENyYXRlRW50aXR5IHtcbiAgaWQ6IG51bWJlcjtcbiAgZW50cnk6IFdvcmRFbnRyeTtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgd29yZFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICByZXBhaXJCYWRnZTogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgc2lsbHlCYWRnZTogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgc2lsbHlUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgc3RhdGU6ICdiZWx0JyB8ICdyb3V0ZWQnIHwgJ2RyYWdnaW5nJyB8ICdyZXBhaXInIHwgJ2RvbmUnO1xuICBuZWVkc1JlcGFpcjogYm9vbGVhbjtcbiAgdGFyZ2V0R2F0ZUluZGV4OiBudW1iZXI7XG4gIHJvdXRlUHJvZ3Jlc3M6IG51bWJlcjtcbiAgcm91dGVTdGFydFg6IG51bWJlcjtcbiAgcm91dGVTdGFydFk6IG51bWJlcjtcbiAgcmVwYWlyUHJvZ3Jlc3M6IG51bWJlcjtcbiAgcmVwYWlyU3RhcnRYOiBudW1iZXI7XG4gIHJlcGFpclN0YXJ0WTogbnVtYmVyO1xuICByZXBhaXJFbmRYOiBudW1iZXI7XG4gIHJlcGFpckVuZFk6IG51bWJlcjtcbiAgZHJhZ1N0YXJ0WDogbnVtYmVyO1xuICBkcmFnU3RhcnRZOiBudW1iZXI7XG4gIHdvYmJsZVBoYXNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBNZW1vRW50aXR5IHtcbiAgaWQ6IG51bWJlcjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgdGFyZ2V0WDogbnVtYmVyO1xuICB0YXJnZXRZOiBudW1iZXI7XG4gIGFnZU1zOiBudW1iZXI7XG4gIGxpZmVNczogbnVtYmVyO1xuICBzd2F0dGVkOiBib29sZWFuO1xuICBzd2F5UGhhc2U6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEdhdGVWaXN1YWwge1xuICBjb25maWdJbmRleDogbnVtYmVyO1xuICBtYWNoaW5lU3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGdsb3dSaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGJ0bkNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgYnRuQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAga2V5QmFkZ2VCZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBrZXlUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgdGl0bGVUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgc3ViVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHB1bHNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTYXZlRGF0YSB7XG4gIGhpZ2hTY29yZTogbnVtYmVyO1xuICBiZXN0U2hpZnQ6IG51bWJlcjtcbn1cblxuY29uc3QgU0FWRV9LRVkgPSAncGx1cmFsaXphdGlvbl9mb3VuZHJ5X3NhdmVfdjEnO1xuY29uc3QgUkFJTkJPV19DT0xPUlMgPSBbMHhmZjZiOGIsIDB4ZmZhOTRkLCAweGZmZTA2NiwgMHg2OWRiN2MsIDB4NGRhYmY3LCAweGIxOTdmY107XG5cbmV4cG9ydCBjbGFzcyBGb3VuZHJ5U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGxheW91dCE6IEZvdW5kcnlMYXlvdXQ7XG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgaXNDb2Fyc2VQb2ludGVyID0gZmFsc2U7XG5cbiAgLy8gR2FtZSBwcm9ncmVzc2lvbiAmIHNjb3JpbmdcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgaGlnaFNjb3JlID0gMDtcbiAgcHJpdmF0ZSBiZXN0U2hpZnQgPSAxO1xuICBwcml2YXRlIGxpdmVzID0gMztcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIGJlc3RTdHJlYWsgPSAwO1xuICBwcml2YXRlIHNoaWZ0TnVtYmVyID0gMTtcbiAgcHJpdmF0ZSBzaGlmdENvbmZpZzogU2hpZnRDb25maWcgPSBnZXRTaGlmdENvbmZpZygxKTtcbiAgcHJpdmF0ZSB3b3JkUXVldWU6IFdvcmRFbnRyeVtdID0gW107XG4gIHByaXZhdGUgYmF0Y2hEb25lID0gMDtcbiAgcHJpdmF0ZSBiYXRjaFRvdGFsID0gMTA7XG4gIHByaXZhdGUgYmF0Y2hDb3JyZWN0Rmlyc3RUcnkgPSAwO1xuICBwcml2YXRlIGJhdGNoQXR0ZW1wdHMgPSAwO1xuXG4gIHByaXZhdGUgc2VsZWN0ZWRHYXRlSW5kZXggPSAwO1xuICBwcml2YXRlIG5leHRDcmF0ZUlkID0gMTtcbiAgcHJpdmF0ZSBuZXh0TWVtb0lkID0gMTtcbiAgcHJpdmF0ZSBzcGF3blRpbWVyTXMgPSAwO1xuICBwcml2YXRlIG1lbW9UaW1lck1zID0gMDtcbiAgcHJpdmF0ZSBiZWx0U2Nyb2xsID0gMDtcbiAgcHJpdmF0ZSBlbmVyZ3lGbG93ID0gMDtcbiAgcHJpdmF0ZSB0aWNrQWNjdW0gPSAwO1xuICBwcml2YXRlIHRpdGxlRGVtb1RpbWVyID0gMDtcblxuICBwcml2YXRlIGNyYXRlczogQ3JhdGVFbnRpdHlbXSA9IFtdO1xuICBwcml2YXRlIG1lbW9zOiBNZW1vRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSBnYXRlVmlzdWFsczogR2F0ZVZpc3VhbFtdID0gW107XG5cbiAgLy8gVmlzdWFsIGxheWVyc1xuICBwcml2YXRlIGZsb29yVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIGJlbHRHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0cmFja0dyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGRyYWdMaW5lR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZGl2ZXJ0ZXJIdWIhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY2Fubm9uTGVmdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBjYW5ub25SaWdodCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcblxuICAvLyBIVURcbiAgcHJpdmF0ZSBodWRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGh1ZEJnR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc2hpZnRMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHByb2dyZXNzQmFyQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcHJvZ3Jlc3NCYXJGaWxsITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNjb3JlTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdHJlYWtMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG11dGVCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG11dGVCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBtdXRlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGNvbnRyb2xIaW50VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIE92ZXJsYXlzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzdW1tYXJ5T3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG5cbiAgLy8gRHJhZyBzdGF0ZVxuICBwcml2YXRlIGFjdGl2ZURyYWdDcmF0ZTogQ3JhdGVFbnRpdHkgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnSG92ZXJHYXRlSW5kZXggPSAtMTtcblxuICAvLyBHYW1lcGFkIGVkZ2UtdHJpZ2dlciBtZW1vcnlcbiAgcHJpdmF0ZSBwcmV2R2FtZXBhZEJ1dHRvbnM6IGJvb2xlYW5bXSA9IFtdO1xuICBwcml2YXRlIHByZXZHYW1lcGFkQXhpc1kgPSAwO1xuXG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0ZvdW5kcnlTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxpdmVzID0gMztcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5iZXN0U3RyZWFrID0gMDtcbiAgICB0aGlzLnNoaWZ0TnVtYmVyID0gMTtcbiAgICB0aGlzLnNoaWZ0Q29uZmlnID0gZ2V0U2hpZnRDb25maWcoMSk7XG4gICAgdGhpcy53b3JkUXVldWUgPSBbXTtcbiAgICB0aGlzLmJhdGNoRG9uZSA9IDA7XG4gICAgdGhpcy5iYXRjaFRvdGFsID0gdGhpcy5zaGlmdENvbmZpZy53b3JkQ291bnQ7XG4gICAgdGhpcy5iYXRjaENvcnJlY3RGaXJzdFRyeSA9IDA7XG4gICAgdGhpcy5iYXRjaEF0dGVtcHRzID0gMDtcbiAgICB0aGlzLnNlbGVjdGVkR2F0ZUluZGV4ID0gMDtcbiAgICB0aGlzLm5leHRDcmF0ZUlkID0gMTtcbiAgICB0aGlzLm5leHRNZW1vSWQgPSAxO1xuICAgIHRoaXMuc3Bhd25UaW1lck1zID0gMDtcbiAgICB0aGlzLm1lbW9UaW1lck1zID0gMDtcbiAgICB0aGlzLmJlbHRTY3JvbGwgPSAwO1xuICAgIHRoaXMuZW5lcmd5RmxvdyA9IDA7XG4gICAgdGhpcy50aWNrQWNjdW0gPSAwO1xuICAgIHRoaXMuY3JhdGVzID0gW107XG4gICAgdGhpcy5tZW1vcyA9IFtdO1xuICAgIHRoaXMuZ2F0ZVZpc3VhbHMgPSBbXTtcbiAgICB0aGlzLmFjdGl2ZURyYWdDcmF0ZSA9IG51bGw7XG4gICAgdGhpcy5kcmFnSG92ZXJHYXRlSW5kZXggPSAtMTtcbiAgICB0aGlzLnByZXZHYW1lcGFkQnV0dG9ucyA9IFtdO1xuICAgIHRoaXMucHJldkdhbWVwYWRBeGlzWSA9IDA7XG4gICAgdGhpcy5pc0NvYXJzZVBvaW50ZXIgPVxuICAgICAgdHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiZcbiAgICAgIHR5cGVvZiB3aW5kb3cubWF0Y2hNZWRpYSA9PT0gJ2Z1bmN0aW9uJyAmJlxuICAgICAgd2luZG93Lm1hdGNoTWVkaWEoJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5sYXlvdXQgPSBjb21wdXRlRm91bmRyeUxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICAvLyBMb2FkIHNhdmVkIGhpZ2ggc2NvcmUgYXN5bmNocm9ub3VzbHlcbiAgICBsb2FkU3RhdGU8U2F2ZURhdGE+KFNBVkVfS0VZLCB7IGhpZ2hTY29yZTogMCwgYmVzdFNoaWZ0OiAxIH0pLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoc2F2ZWQgJiYgdHlwZW9mIHNhdmVkLmhpZ2hTY29yZSA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgdGhpcy5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgc2F2ZWQuaGlnaFNjb3JlKTtcbiAgICAgICAgdGhpcy5iZXN0U2hpZnQgPSBNYXRoLm1heCh0aGlzLmJlc3RTaGlmdCwgc2F2ZWQuYmVzdFNoaWZ0IHx8IDEpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gMS4gU2VhbWxlc3MgdGlsZWQgZmFjdG9yeSBmbG9vclxuICAgIHRoaXMuZmxvb3JUaWxlID0gdGhpcy5hZGRcbiAgICAgIC50aWxlU3ByaXRlKDAsIDAsIHRoaXMubGF5b3V0LndpZHRoLCB0aGlzLmxheW91dC5oZWlnaHQsICdmb3VuZHJ5X2Zsb29yJylcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXRUaWxlU2NhbGUoMC4zMiwgMC4zMilcbiAgICAgIC5zZXREZXB0aCgwKTtcblxuICAgIC8vIDIuIENvbnZleW9yICYgZ2xvd2luZyBjaHV0ZSB0cmFja3NcbiAgICB0aGlzLmJlbHRHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy50cmFja0dyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2KTtcbiAgICB0aGlzLmRyYWdMaW5lR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDM1KTtcblxuICAgIC8vIDMuIERpdmVydGVyIGh1YlxuICAgIHRoaXMuZGl2ZXJ0ZXJIdWIgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHRoaXMubGF5b3V0LmRpdmVydGVyWCwgdGhpcy5sYXlvdXQuZGl2ZXJ0ZXJZLCAnZGl2ZXJ0ZXJfaHViJylcbiAgICAgIC5zZXRTY2FsZSh0aGlzLmxheW91dC5kaXZlcnRlclNjYWxlKVxuICAgICAgLnNldERlcHRoKDE0KTtcblxuICAgIC8vIDQuIEZpdmUgbW9ycGhvbG9naWNhbCBmb3JnZSBnYXRlc1xuICAgIHRoaXMuY3JlYXRlR2F0ZVZpc3VhbHMoKTtcblxuICAgIC8vIDUuIENvbmZldHRpIGNhbm5vbnMgaW4gYm90dG9tIGNvcm5lcnNcbiAgICB0aGlzLmNhbm5vbkxlZnQgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHRoaXMubGF5b3V0LmNhbm5vbkxlZnRYLCB0aGlzLmxheW91dC5jYW5ub25ZLCAnY29uZmV0dGlfY2Fubm9uJylcbiAgICAgIC5zZXRTY2FsZSh0aGlzLmxheW91dC5jYW5ub25TY2FsZSlcbiAgICAgIC5zZXRSb3RhdGlvbigwLjY4KVxuICAgICAgLnNldERlcHRoKDI4KTtcblxuICAgIHRoaXMuY2Fubm9uUmlnaHQgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHRoaXMubGF5b3V0LmNhbm5vblJpZ2h0WCwgdGhpcy5sYXlvdXQuY2Fubm9uWSwgJ2NvbmZldHRpX2Nhbm5vbicpXG4gICAgICAuc2V0U2NhbGUodGhpcy5sYXlvdXQuY2Fubm9uU2NhbGUpXG4gICAgICAuc2V0Um90YXRpb24oLTAuNjgpXG4gICAgICAuc2V0RGVwdGgoMjgpO1xuXG4gICAgLy8gNi4gVG9wIEhVRFxuICAgIHRoaXMuY3JlYXRlSHVkKCk7XG5cbiAgICAvLyA3LiBUaXRsZSAmIFN1bW1hcnkgT3ZlcmxheXNcbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxMDApO1xuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTEwKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmJ1aWxkVGl0bGVPdmVybGF5KCk7XG5cbiAgICAvLyA4LiBJbnB1dCBiaW5kaW5ncyAoa2V5Ym9hcmQgKyBkcmFnL3BvaW50ZXIpXG4gICAgdGhpcy5zZXR1cElucHV0cygpO1xuXG4gICAgLy8gOS4gSW5pdGlhbCBkcmF3ICYgbGF5b3V0IHN5bmNcbiAgICB0aGlzLmFwcGx5TGF5b3V0KCk7XG4gICAgdGhpcy5wb2ludERpdmVydGVyVG8odGhpcy5zZWxlY3RlZEdhdGVJbmRleCwgdHJ1ZSk7XG4gICAgdGhpcy51cGRhdGVIdWQoKTtcblxuICAgIC8vIDEwLiBSZXNwb25zaXZlIHJlc2l6ZSBsaXN0ZW5lciAoY2xlYW5lZCB1cCBvbiBzaHV0ZG93bilcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIGlmICghdGhpcy5zY2VuZS5pc0FjdGl2ZSgpKSByZXR1cm47XG4gICAgICB0aGlzLmxheW91dCA9IGNvbXB1dGVGb3VuZHJ5TGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgICAgdGhpcy5hcHBseUxheW91dCgpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICAgIHRoaXMucmVzaXplSGFuZGxlciA9IHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIDExLiBSZWdpc3RlciBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZVxuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dHYW1lKCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUdhdGVWaXN1YWxzKCk6IHZvaWQge1xuICAgIHRoaXMuZ2F0ZVZpc3VhbHMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IEdBVEVTLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBjZmcgPSBHQVRFU1tpXTtcbiAgICAgIGNvbnN0IGdsID0gdGhpcy5sYXlvdXQuZ2F0ZXNbaV07XG5cbiAgICAgIGNvbnN0IGdsb3dSaW5nID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg5KTtcbiAgICAgIGNvbnN0IG1hY2hpbmVTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoZ2wueCwgZ2wueSwgJ2ZvcmdlX2dhdGUnKVxuICAgICAgICAuc2V0U2NhbGUoZ2wuc2NhbGUpXG4gICAgICAgIC5zZXRSb3RhdGlvbihNYXRoLlBJIC8gMikgLy8gaW50YWtlIGZ1bm5lbCBwb2ludHMgTEVGVCB0b3dhcmQgZGl2ZXJ0ZXJcbiAgICAgICAgLnNldERlcHRoKDEwKTtcblxuICAgICAgY29uc3QgYnRuQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKGdsLmJ0blgsIGdsLmJ0blkpLnNldERlcHRoKDIwKTtcbiAgICAgIGNvbnN0IGJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IGtleUJhZGdlQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3Qga2V5VGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIGNmZy5rZXlMYWJlbCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCB0aXRsZVRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBjZmcudGl0bGUsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzI2cHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzJjMzUzOScsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3Qgc3ViVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIGNmZy5zdWJ0aXRsZSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgICBjb2xvcjogY2ZnLmRhcmtDc3MsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgYnRuQ29udGFpbmVyLmFkZChbYnRuQmcsIGtleUJhZGdlQmcsIGtleVRleHQsIHRpdGxlVGV4dCwgc3ViVGV4dF0pO1xuICAgICAgYnRuQ29udGFpbmVyLnNldEludGVyYWN0aXZlKFxuICAgICAgICBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC1nbC5idG5XIC8gMiwgLWdsLmJ0bkggLyAyLCBnbC5idG5XLCBnbC5idG5IKSxcbiAgICAgICAgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zXG4gICAgICApO1xuICAgICAgaWYgKGJ0bkNvbnRhaW5lci5pbnB1dCkge1xuICAgICAgICBidG5Db250YWluZXIuaW5wdXQuY3Vyc29yID0gJ3BvaW50ZXInO1xuICAgICAgfVxuXG4gICAgICBidG5Db250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBmb3VuZHJ5QXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgICB0aGlzLnNlbGVjdEdhdGUoaSwgdHJ1ZSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmdhdGVWaXN1YWxzLnB1c2goe1xuICAgICAgICBjb25maWdJbmRleDogaSxcbiAgICAgICAgbWFjaGluZVNwcml0ZSxcbiAgICAgICAgZ2xvd1JpbmcsXG4gICAgICAgIGJ0bkNvbnRhaW5lcixcbiAgICAgICAgYnRuQmcsXG4gICAgICAgIGtleUJhZGdlQmcsXG4gICAgICAgIGtleVRleHQsXG4gICAgICAgIHRpdGxlVGV4dCxcbiAgICAgICAgc3ViVGV4dCxcbiAgICAgICAgcHVsc2U6IDAsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg2MCk7XG4gICAgdGhpcy5odWRCZ0dyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnByb2dyZXNzQmFyQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMucHJvZ3Jlc3NCYXJGaWxsID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIHRoaXMuc2hpZnRMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0hJRlQgMSBcdTAwQjcgMC8xMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnIzJjM2UzYScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgdGhpcy5zY29yZUxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTQ09SRSAwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgY29sb3I6ICcjMmMzZTNhJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMuc3RyZWFrTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGNvbG9yOiAnI2Q5NTM0ZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLm11dGVCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5tdXRlQnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMubXV0ZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NGWCBPTicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnIzJjM2UzYScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMubXV0ZUJ0bi5hZGQoW3RoaXMubXV0ZUJ0bkJnLCB0aGlzLm11dGVUZXh0XSk7XG4gICAgdGhpcy5tdXRlQnRuLnNldEludGVyYWN0aXZlKFxuICAgICAgbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgtMzgsIC0yMiwgNzYsIDQ0KSxcbiAgICAgIFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWluc1xuICAgICk7XG4gICAgaWYgKHRoaXMubXV0ZUJ0bi5pbnB1dCkge1xuICAgICAgdGhpcy5tdXRlQnRuLmlucHV0LmN1cnNvciA9ICdwb2ludGVyJztcbiAgICB9XG4gICAgdGhpcy5tdXRlQnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGZvdW5kcnlBdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5jb250cm9sSGludFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjM2M1MjRjJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgyNTUsIDI1MCwgMjQwLCAwLjg2KScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogMTAsIHk6IDQgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgIC5zZXREZXB0aCgzMCk7XG5cbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5odWRCZ0dyYXBoaWNzLFxuICAgICAgdGhpcy5wcm9ncmVzc0JhckJnLFxuICAgICAgdGhpcy5wcm9ncmVzc0JhckZpbGwsXG4gICAgICB0aGlzLnNoaWZ0TGFiZWwsXG4gICAgICB0aGlzLnNjb3JlTGFiZWwsXG4gICAgICB0aGlzLnN0cmVha0xhYmVsLFxuICAgICAgdGhpcy5tdXRlQnRuLFxuICAgIF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cElucHV0cygpOiB2b2lkIHtcbiAgICAvLyBOdW1iZXIga2V5cyAxLTUgdG8gc2VsZWN0IGdhdGUgZGlyZWN0bHlcbiAgICBjb25zdCBrZXlDb2RlcyA9IFsnT05FJywgJ1RXTycsICdUSFJFRScsICdGT1VSJywgJ0ZJVkUnXTtcbiAgICBrZXlDb2Rlcy5mb3JFYWNoKChjb2RlLCBpZHgpID0+IHtcbiAgICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKGBrZXlkb3duLSR7Y29kZX1gLCAoKSA9PiB7XG4gICAgICAgIGZvdW5kcnlBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICAgIHRoaXMuc2VsZWN0R2F0ZShpZHgsIHRydWUpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVVQJywgKCkgPT4ge1xuICAgICAgZm91bmRyeUF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLnNlbGVjdEdhdGUoKHRoaXMuc2VsZWN0ZWRHYXRlSW5kZXggKyBHQVRFUy5sZW5ndGggLSAxKSAlIEdBVEVTLmxlbmd0aCwgdHJ1ZSk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tVycsICgpID0+IHtcbiAgICAgIGZvdW5kcnlBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5zZWxlY3RHYXRlKCh0aGlzLnNlbGVjdGVkR2F0ZUluZGV4ICsgR0FURVMubGVuZ3RoIC0gMSkgJSBHQVRFUy5sZW5ndGgsIHRydWUpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLURPV04nLCAoKSA9PiB7XG4gICAgICBmb3VuZHJ5QXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0R2F0ZSgodGhpcy5zZWxlY3RlZEdhdGVJbmRleCArIDEpICUgR0FURVMubGVuZ3RoLCB0cnVlKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1TJywgKCkgPT4ge1xuICAgICAgZm91bmRyeUF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLnNlbGVjdEdhdGUoKHRoaXMuc2VsZWN0ZWRHYXRlSW5kZXggKyAxKSAlIEdBVEVTLmxlbmd0aCwgdHJ1ZSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHtcbiAgICAgIGZvdW5kcnlBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIHRoaXMuc3RhcnROZXdHYW1lKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAnc3VtbWFyeScpIHtcbiAgICAgICAgdGhpcy5zdGFydFNoaWZ0KHRoaXMuc2hpZnROdW1iZXIgKyAxKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICAvLyBTd2F0IGFueSBhY3RpdmUgbWVtbyBmaXJzdCwgb3RoZXJ3aXNlIGZhc3Qtc2VuZCBsZWFkIGNyYXRlXG4gICAgICAgIGlmICh0aGlzLm1lbW9zLmxlbmd0aCA+IDApIHtcbiAgICAgICAgICB0aGlzLnN3YXRNZW1vKHRoaXMubWVtb3NbMF0pO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuZmFzdFJvdXRlTGVhZENyYXRlKCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUVOVEVSJywgKCkgPT4ge1xuICAgICAgZm91bmRyeUF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgICAgdGhpcy5zdGFydE5ld0dhbWUoKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdzdW1tYXJ5Jykge1xuICAgICAgICB0aGlzLnN0YXJ0U2hpZnQodGhpcy5zaGlmdE51bWJlciArIDEpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tTScsICgpID0+IHtcbiAgICAgIGZvdW5kcnlBdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICAgIH0pO1xuXG4gICAgLy8gR2xvYmFsIHBvaW50ZXIgZHJhZyBoYW5kbGluZyBmb3IgZHJhZ2dpbmcgY3JhdGVzIGRpcmVjdGx5IHRvIGdhdGVzXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5hY3RpdmVEcmFnQ3JhdGUgfHwgdGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5hY3RpdmVEcmFnQ3JhdGUuY29udGFpbmVyLnNldFBvc2l0aW9uKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIHRoaXMuZHJhZ0hvdmVyR2F0ZUluZGV4ID0gdGhpcy5maW5kTmVhcmVzdEdhdGVJbmRleChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICB0aGlzLmRyYXdEcmFnTGluZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuYWN0aXZlRHJhZ0NyYXRlKSByZXR1cm47XG4gICAgICBjb25zdCBjcmF0ZSA9IHRoaXMuYWN0aXZlRHJhZ0NyYXRlO1xuICAgICAgdGhpcy5hY3RpdmVEcmFnQ3JhdGUgPSBudWxsO1xuICAgICAgdGhpcy5kcmFnTGluZUdyYXBoaWNzLmNsZWFyKCk7XG5cbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IGNyYXRlLnN0YXRlICE9PSAnZHJhZ2dpbmcnKSB7XG4gICAgICAgIHRoaXMuZHJhZ0hvdmVyR2F0ZUluZGV4ID0gLTE7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgY29uc3QgZHggPSBwb2ludGVyLnggLSBjcmF0ZS5kcmFnU3RhcnRYO1xuICAgICAgY29uc3QgZHkgPSBwb2ludGVyLnkgLSBjcmF0ZS5kcmFnU3RhcnRZO1xuICAgICAgY29uc3QgbW92ZWREaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgICAgY29uc3QgbmVhcmVzdElkeCA9IHRoaXMuZmluZE5lYXJlc3RHYXRlSW5kZXgocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgY29uc3QgZ2F0ZUwgPSB0aGlzLmxheW91dC5nYXRlc1tuZWFyZXN0SWR4XTtcbiAgICAgIGNvbnN0IGRpc3RUb0dhdGUgPSBNYXRoLmh5cG90KHBvaW50ZXIueCAtIGdhdGVMLngsIHBvaW50ZXIueSAtIGdhdGVMLnkpO1xuICAgICAgY29uc3QgZGlzdFRvQnRuID0gTWF0aC5oeXBvdChwb2ludGVyLnggLSBnYXRlTC5idG5YLCBwb2ludGVyLnkgLSBnYXRlTC5idG5ZKTtcblxuICAgICAgaWYgKFxuICAgICAgICBkaXN0VG9HYXRlIDwgMTMwIHx8XG4gICAgICAgIGRpc3RUb0J0biA8IDEzMCB8fFxuICAgICAgICBwb2ludGVyLnggPiB0aGlzLmxheW91dC5kaXZlcnRlclggKyAxOCB8fFxuICAgICAgICAobW92ZWREaXN0ID4gNDIgJiYgZHggPiAyMClcbiAgICAgICkge1xuICAgICAgICB0aGlzLnNlbGVjdEdhdGUobmVhcmVzdElkeCwgZmFsc2UpO1xuICAgICAgICB0aGlzLnJvdXRlQ3JhdGVUb0dhdGUoY3JhdGUsIG5lYXJlc3RJZHgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gU25hcCBnZW50bHkgYmFjayBvbnRvIHRoZSBiZWx0XG4gICAgICAgIGNyYXRlLnN0YXRlID0gJ2JlbHQnO1xuICAgICAgICBjcmF0ZS5jb250YWluZXIuc2V0U2NhbGUoMSk7XG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogY3JhdGUuY29udGFpbmVyLFxuICAgICAgICAgIHk6IHRoaXMubGF5b3V0LmJlbHRZLFxuICAgICAgICAgIHg6IFBoYXNlci5NYXRoLkNsYW1wKGNyYXRlLmNvbnRhaW5lci54LCA0OCwgdGhpcy5sYXlvdXQuZGl2ZXJ0ZXJYIC0gMjQpLFxuICAgICAgICAgIGR1cmF0aW9uOiAxNjAsXG4gICAgICAgICAgZWFzZTogJ0JhY2suT3V0JyxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICB0aGlzLmRyYWdIb3ZlckdhdGVJbmRleCA9IC0xO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5kTmVhcmVzdEdhdGVJbmRleCh4OiBudW1iZXIsIHk6IG51bWJlcik6IG51bWJlciB7XG4gICAgbGV0IGJlc3RJZHggPSB0aGlzLnNlbGVjdGVkR2F0ZUluZGV4O1xuICAgIGxldCBiZXN0RGlzdCA9IEluZmluaXR5O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5sYXlvdXQuZ2F0ZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLmxheW91dC5nYXRlc1tpXTtcbiAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KHggLSAoZy54ICsgZy5idG5YKSAqIDAuNSwgeSAtIGcueSk7XG4gICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgYmVzdElkeCA9IGk7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0SWR4O1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RHJhZ0xpbmUoKTogdm9pZCB7XG4gICAgdGhpcy5kcmFnTGluZUdyYXBoaWNzLmNsZWFyKCk7XG4gICAgaWYgKCF0aGlzLmFjdGl2ZURyYWdDcmF0ZSB8fCB0aGlzLmRyYWdIb3ZlckdhdGVJbmRleCA8IDApIHJldHVybjtcbiAgICBjb25zdCBnID0gdGhpcy5sYXlvdXQuZ2F0ZXNbdGhpcy5kcmFnSG92ZXJHYXRlSW5kZXhdO1xuICAgIGNvbnN0IGNmZyA9IEdBVEVTW3RoaXMuZHJhZ0hvdmVyR2F0ZUluZGV4XTtcbiAgICB0aGlzLmRyYWdMaW5lR3JhcGhpY3MubGluZVN0eWxlKDUsIGNmZy5hY2NlbnRIZXgsIDAuNzUpO1xuICAgIHRoaXMuZHJhZ0xpbmVHcmFwaGljcy5iZWdpblBhdGgoKTtcbiAgICB0aGlzLmRyYWdMaW5lR3JhcGhpY3MubW92ZVRvKHRoaXMuYWN0aXZlRHJhZ0NyYXRlLmNvbnRhaW5lci54LCB0aGlzLmFjdGl2ZURyYWdDcmF0ZS5jb250YWluZXIueSk7XG4gICAgdGhpcy5kcmFnTGluZUdyYXBoaWNzLmxpbmVUbyhnLmVudHJ5WCwgZy55KTtcbiAgICB0aGlzLmRyYWdMaW5lR3JhcGhpY3Muc3Ryb2tlUGF0aCgpO1xuXG4gICAgdGhpcy5kcmFnTGluZUdyYXBoaWNzLmZpbGxTdHlsZShjZmcuYWNjZW50SGV4LCAwLjkpO1xuICAgIHRoaXMuZHJhZ0xpbmVHcmFwaGljcy5maWxsQ2lyY2xlKGcuZW50cnlYLCBnLnksIDEwKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlMYXlvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuXG4gICAgLy8gRmxvb3IgdGlsZVxuICAgIHRoaXMuZmxvb3JUaWxlLnNldFNpemUoTC53aWR0aCwgTC5oZWlnaHQpO1xuXG4gICAgLy8gRGl2ZXJ0ZXIgaHViXG4gICAgdGhpcy5kaXZlcnRlckh1Yi5zZXRQb3NpdGlvbihMLmRpdmVydGVyWCwgTC5kaXZlcnRlclkpLnNldFNjYWxlKEwuZGl2ZXJ0ZXJTY2FsZSk7XG5cbiAgICAvLyBDYW5ub25zXG4gICAgdGhpcy5jYW5ub25MZWZ0LnNldFBvc2l0aW9uKEwuY2Fubm9uTGVmdFgsIEwuY2Fubm9uWSkuc2V0U2NhbGUoTC5jYW5ub25TY2FsZSk7XG4gICAgdGhpcy5jYW5ub25SaWdodC5zZXRQb3NpdGlvbihMLmNhbm5vblJpZ2h0WCwgTC5jYW5ub25ZKS5zZXRTY2FsZShMLmNhbm5vblNjYWxlKTtcblxuICAgIC8vIEdhdGVzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmdhdGVWaXN1YWxzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBndiA9IHRoaXMuZ2F0ZVZpc3VhbHNbaV07XG4gICAgICBjb25zdCBnbCA9IEwuZ2F0ZXNbaV07XG4gICAgICBndi5tYWNoaW5lU3ByaXRlLnNldFBvc2l0aW9uKGdsLngsIGdsLnkpLnNldFNjYWxlKGdsLnNjYWxlKTtcbiAgICAgIGd2LmJ0bkNvbnRhaW5lci5zZXRQb3NpdGlvbihnbC5idG5YLCBnbC5idG5ZKTtcbiAgICAgIGlmIChndi5idG5Db250YWluZXIuaW5wdXQgJiYgZ3YuYnRuQ29udGFpbmVyLmlucHV0LmhpdEFyZWEpIHtcbiAgICAgICAgKGd2LmJ0bkNvbnRhaW5lci5pbnB1dC5oaXRBcmVhIGFzIFBoYXNlci5HZW9tLlJlY3RhbmdsZSkuc2V0VG8oXG4gICAgICAgICAgLWdsLmJ0blcgLyAyLFxuICAgICAgICAgIC1nbC5idG5IIC8gMixcbiAgICAgICAgICBnbC5idG5XLFxuICAgICAgICAgIGdsLmJ0bkhcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICAgIHRoaXMucmVkcmF3R2F0ZUJ1dHRvbihpKTtcbiAgICB9XG5cbiAgICAvLyBSZXBvc2l0aW9uIGFjdGl2ZSBiZWx0IGNyYXRlcyB2ZXJ0aWNhbGx5IHRvIHN0YXkgY2VudGVyZWQgb24gYmVsdFxuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNyYXRlcykge1xuICAgICAgaWYgKGMuc3RhdGUgPT09ICdiZWx0Jykge1xuICAgICAgICBjLmNvbnRhaW5lci55ID0gTC5iZWx0WTtcbiAgICAgIH1cbiAgICAgIGMuc3ByaXRlLnNldFNjYWxlKEwuY3JhdGVTY2FsZSk7XG4gICAgfVxuXG4gICAgLy8gQ29udHJvbCBoaW50IGZvb3RlclxuICAgIGNvbnN0IGhpbnRDb3B5ID0gdGhpcy5pc0NvYXJzZVBvaW50ZXJcbiAgICAgID8gJ1RhcCBhIGdhdGUgb3IgZHJhZyBhIHdvcmQgY3JhdGUgaW50byBpdHMgbWF0Y2hpbmcgZm9yZ2UgXHUwMEI3IFRhcCBmYWxsaW5nIG1lbW9zIHRvIHN3YXQhJ1xuICAgICAgOiAnS2V5cyAxXHUyMDEzNSBvciBjbGljayBhIGdhdGUgdG8gYWltIGNodXRlIFx1MDBCNyBEcmFnIGNyYXRlcyBkaXJlY3RseSBcdTAwQjcgU3BhY2Ugc3dhdHMgbWVtb3MnO1xuICAgIHRoaXMuY29udHJvbEhpbnRUZXh0XG4gICAgICAuc2V0VGV4dChoaW50Q29weSlcbiAgICAgIC5zZXRGb250U2l6ZShMLmlzQ29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JylcbiAgICAgIC5zZXRQb3NpdGlvbihMLndpZHRoICogMC41LCBMLmhlaWdodCAtIChMLmlzQ29tcGFjdCA/IDYgOiAxMCkpO1xuXG4gICAgdGhpcy5yZWRyYXdIdWRMYXlvdXQoKTtcbiAgICB0aGlzLmRyYXdCZWx0QW5kVHJhY2tzKCk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIHRoaXMuYnVpbGRUaXRsZU92ZXJsYXkoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAnc3VtbWFyeScpIHtcbiAgICAgIHRoaXMuYnVpbGRTdW1tYXJ5T3ZlcmxheSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3R2F0ZUJ1dHRvbihpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZ3YgPSB0aGlzLmdhdGVWaXN1YWxzW2luZGV4XTtcbiAgICBjb25zdCBjZmcgPSBHQVRFU1tpbmRleF07XG4gICAgY29uc3QgZ2wgPSB0aGlzLmxheW91dC5nYXRlc1tpbmRleF07XG4gICAgY29uc3Qgc2VsZWN0ZWQgPSBpbmRleCA9PT0gdGhpcy5zZWxlY3RlZEdhdGVJbmRleCB8fCBpbmRleCA9PT0gdGhpcy5kcmFnSG92ZXJHYXRlSW5kZXg7XG5cbiAgICBndi5idG5CZy5jbGVhcigpO1xuICAgIC8vIERyb3Agc2hhZG93XG4gICAgZ3YuYnRuQmcuZmlsbFN0eWxlKDB4MjIzMzMwLCBzZWxlY3RlZCA/IDAuMjggOiAwLjE0KTtcbiAgICBndi5idG5CZy5maWxsUm91bmRlZFJlY3QoLWdsLmJ0blcgLyAyICsgMiwgLWdsLmJ0bkggLyAyICsgNCwgZ2wuYnRuVywgZ2wuYnRuSCwgMTQpO1xuXG4gICAgLy8gQnV0dG9uIGJvZHlcbiAgICBjb25zdCBmaWxsSGV4ID0gc2VsZWN0ZWQgPyBjZmcuYWNjZW50SGV4IDogMHhmZmZhZjA7XG4gICAgZ3YuYnRuQmcuZmlsbFN0eWxlKGZpbGxIZXgsIDEpO1xuICAgIGd2LmJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtZ2wuYnRuVyAvIDIsIC1nbC5idG5IIC8gMiwgZ2wuYnRuVywgZ2wuYnRuSCwgMTQpO1xuXG4gICAgLy8gTWV0YWxsaWMgYnJhc3MgLyBhY2NlbnQgYm9yZGVyXG4gICAgZ3YuYnRuQmcubGluZVN0eWxlKHNlbGVjdGVkID8gNCA6IDIuNSwgc2VsZWN0ZWQgPyAweGZmZmZmZiA6IGNmZy5hY2NlbnRIZXgsIDEpO1xuICAgIGd2LmJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KC1nbC5idG5XIC8gMiwgLWdsLmJ0bkggLyAyLCBnbC5idG5XLCBnbC5idG5ILCAxNCk7XG5cbiAgICAvLyBLZXljYXAgYmFkZ2Ugb24gbGVmdCBzaWRlIChoaWRkZW4gb24gY29hcnNlIHRvdWNoIGRldmljZXMgZm9yIGNsZWFuZXIgbW9iaWxlIGxvb2spXG4gICAgZ3Yua2V5QmFkZ2VCZy5jbGVhcigpO1xuICAgIGlmICghdGhpcy5pc0NvYXJzZVBvaW50ZXIpIHtcbiAgICAgIGNvbnN0IGJhZGdlU2l6ZSA9IHRoaXMubGF5b3V0LmlzQ29tcGFjdCA/IDIyIDogMjg7XG4gICAgICBjb25zdCBieCA9IC1nbC5idG5XIC8gMiArIGJhZGdlU2l6ZSAqIDAuNzI7XG4gICAgICBndi5rZXlCYWRnZUJnLmZpbGxTdHlsZShzZWxlY3RlZCA/IDB4MjQzNDMwIDogY2ZnLmFjY2VudEhleCwgc2VsZWN0ZWQgPyAwLjI4IDogMC45Mik7XG4gICAgICBndi5rZXlCYWRnZUJnLmZpbGxSb3VuZGVkUmVjdChieCAtIGJhZGdlU2l6ZSAvIDIsIC1iYWRnZVNpemUgLyAyLCBiYWRnZVNpemUsIGJhZGdlU2l6ZSwgNyk7XG4gICAgICBndi5rZXlUZXh0XG4gICAgICAgIC5zZXRWaXNpYmxlKHRydWUpXG4gICAgICAgIC5zZXRQb3NpdGlvbihieCwgMClcbiAgICAgICAgLnNldEZvbnRTaXplKHRoaXMubGF5b3V0LmlzQ29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4JylcbiAgICAgICAgLnNldENvbG9yKCcjZmZmZmZmJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGd2LmtleVRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuXG4gICAgY29uc3QgdGV4dE9mZnNldFggPSB0aGlzLmlzQ29hcnNlUG9pbnRlciA/IDAgOiB0aGlzLmxheW91dC5pc0NvbXBhY3QgPyAxMiA6IDE2O1xuICAgIGd2LnRpdGxlVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKHRleHRPZmZzZXRYLCAtZ2wuYnRuSCAqIDAuMTUpXG4gICAgICAuc2V0Rm9udFNpemUodGhpcy5sYXlvdXQuaXNDb21wYWN0ID8gJzIwcHgnIDogJzI2cHgnKVxuICAgICAgLnNldENvbG9yKHNlbGVjdGVkID8gJyNmZmZmZmYnIDogJyMyNjM0MzInKTtcblxuICAgIGd2LnN1YlRleHRcbiAgICAgIC5zZXRQb3NpdGlvbih0ZXh0T2Zmc2V0WCwgZ2wuYnRuSCAqIDAuMjUpXG4gICAgICAuc2V0Rm9udFNpemUodGhpcy5sYXlvdXQuaXNDb21wYWN0ID8gJzEycHgnIDogJzEzcHgnKVxuICAgICAgLnNldENvbG9yKHNlbGVjdGVkID8gJyNmZmZlZjgnIDogY2ZnLmRhcmtDc3MpO1xuXG4gICAgLy8gQ29sb3ItY29kZWQgZ2xvd2luZyBhdXJhICYgcGxhc21hIHR1YmUgYWNjZW50cyBvbiB0aGUgZm9yZ2UgbWFjaGluZVxuICAgIGd2Lmdsb3dSaW5nLmNsZWFyKCk7XG4gICAgY29uc3QgZ2xvd0FscGhhID0gc2VsZWN0ZWQgPyAwLjM4ICsgZ3YucHVsc2UgKiAwLjQ1IDogMC4xNCArIGd2LnB1bHNlICogMC40NTtcbiAgICBjb25zdCBnbG93UiA9ICh0aGlzLmxheW91dC5pc0NvbXBhY3QgPyAzMCA6IDQyKSArIGd2LnB1bHNlICogMTQ7XG4gICAgZ3YuZ2xvd1JpbmcuZmlsbFN0eWxlKGNmZy5nbG93SGV4LCBnbG93QWxwaGEpO1xuICAgIGd2Lmdsb3dSaW5nLmZpbGxDaXJjbGUoZ2wueCwgZ2wueSwgZ2xvd1IpO1xuICAgIC8vIEdsb3dpbmcgdG9wICYgYm90dG9tIHBsYXNtYSB0dWJlIGFjY2VudHMgbWF0Y2hpbmcgdGhpcyBnYXRlJ3MgcnVsZSBjb2xvclxuICAgIGNvbnN0IHR1YmVPZmZzZXQgPSBNYXRoLnJvdW5kKDg4ICogZ2wuc2NhbGUpO1xuICAgIGNvbnN0IHR1YmVMZW4gPSBNYXRoLnJvdW5kKDUyICogZ2wuc2NhbGUpO1xuICAgIGd2Lmdsb3dSaW5nLmZpbGxTdHlsZShjZmcuYWNjZW50SGV4LCBzZWxlY3RlZCA/IDAuOTIgOiAwLjYpO1xuICAgIGd2Lmdsb3dSaW5nLmZpbGxSb3VuZGVkUmVjdChnbC54ICsgTWF0aC5yb3VuZCgxOCAqIGdsLnNjYWxlKSwgZ2wueSAtIHR1YmVPZmZzZXQgLSB0dWJlTGVuICogMC41LCBNYXRoLnJvdW5kKDE0ICogZ2wuc2NhbGUpLCB0dWJlTGVuLCA0KTtcbiAgICBndi5nbG93UmluZy5maWxsUm91bmRlZFJlY3QoZ2wueCArIE1hdGgucm91bmQoMTggKiBnbC5zY2FsZSksIGdsLnkgKyB0dWJlT2Zmc2V0IC0gdHViZUxlbiAqIDAuNSwgTWF0aC5yb3VuZCgxNCAqIGdsLnNjYWxlKSwgdHViZUxlbiwgNCk7XG4gICAgaWYgKHNlbGVjdGVkKSB7XG4gICAgICBndi5nbG93UmluZy5saW5lU3R5bGUoMywgY2ZnLmFjY2VudEhleCwgMC45KTtcbiAgICAgIGd2Lmdsb3dSaW5nLnN0cm9rZUNpcmNsZShnbC54LCBnbC55LCBnbG93UiAqIDAuOTIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3SHVkTGF5b3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBiYXJZID0gTC5odWRUb3AgKyBMLmh1ZEhlaWdodCAqIDAuNTtcblxuICAgIHRoaXMuaHVkQmdHcmFwaGljcy5jbGVhcigpO1xuICAgIC8vIExlZnQgcGlsbDogU2hpZnQgJiBwcm9ncmVzc1xuICAgIGNvbnN0IGxlZnRXID0gTWF0aC5taW4oTC5pc0NvbXBhY3QgPyAyMDUgOiAyNzAsIEwud2lkdGggKiAwLjM0KTtcbiAgICBjb25zdCBsZWZ0WCA9IEwuaHVkTGVmdFNhZmU7XG4gICAgdGhpcy5odWRCZ0dyYXBoaWNzLmZpbGxTdHlsZSgweGZmZmFmMCwgMC45NCk7XG4gICAgdGhpcy5odWRCZ0dyYXBoaWNzLmZpbGxSb3VuZGVkUmVjdChsZWZ0WCwgTC5odWRUb3AsIGxlZnRXLCBMLmh1ZEhlaWdodCwgMTQpO1xuICAgIHRoaXMuaHVkQmdHcmFwaGljcy5saW5lU3R5bGUoMi41LCAweGM3YTc2YywgMSk7XG4gICAgdGhpcy5odWRCZ0dyYXBoaWNzLnN0cm9rZVJvdW5kZWRSZWN0KGxlZnRYLCBMLmh1ZFRvcCwgbGVmdFcsIEwuaHVkSGVpZ2h0LCAxNCk7XG5cbiAgICB0aGlzLnNoaWZ0TGFiZWxcbiAgICAgIC5zZXRQb3NpdGlvbihsZWZ0WCArIDE0LCBMLmh1ZFRvcCArIEwuaHVkSGVpZ2h0ICogMC4zNilcbiAgICAgIC5zZXRGb250U2l6ZShMLmlzQ29tcGFjdCA/ICcxNHB4JyA6ICcxN3B4Jyk7XG5cbiAgICBjb25zdCBwYlggPSBsZWZ0WCArIDE0O1xuICAgIGNvbnN0IHBiWSA9IEwuaHVkVG9wICsgTC5odWRIZWlnaHQgKiAwLjY4O1xuICAgIGNvbnN0IHBiVyA9IGxlZnRXIC0gMjg7XG4gICAgY29uc3QgcGJIID0gTC5pc0NvbXBhY3QgPyA3IDogOTtcbiAgICB0aGlzLnByb2dyZXNzQmFyQmcuY2xlYXIoKTtcbiAgICB0aGlzLnByb2dyZXNzQmFyQmcuZmlsbFN0eWxlKDB4ZGNlNmUwLCAxKTtcbiAgICB0aGlzLnByb2dyZXNzQmFyQmcuZmlsbFJvdW5kZWRSZWN0KHBiWCwgcGJZLCBwYlcsIHBiSCwgNCk7XG5cbiAgICBjb25zdCBmcmFjID0gdGhpcy5iYXRjaFRvdGFsID4gMCA/IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuYmF0Y2hEb25lIC8gdGhpcy5iYXRjaFRvdGFsLCAwLCAxKSA6IDA7XG4gICAgdGhpcy5wcm9ncmVzc0JhckZpbGwuY2xlYXIoKTtcbiAgICBpZiAoZnJhYyA+IDApIHtcbiAgICAgIHRoaXMucHJvZ3Jlc3NCYXJGaWxsLmZpbGxTdHlsZSgweDRkYjZhYywgMSk7XG4gICAgICB0aGlzLnByb2dyZXNzQmFyRmlsbC5maWxsUm91bmRlZFJlY3QocGJYLCBwYlksIE1hdGgubWF4KDgsIHBiVyAqIGZyYWMpLCBwYkgsIDQpO1xuICAgIH1cblxuICAgIC8vIENlbnRlciBwaWxsOiBTY29yZSArIFN0cmVha1xuICAgIGNvbnN0IGNlbnRlclcgPSBNYXRoLm1pbihMLmlzQ29tcGFjdCA/IDIwMCA6IDI4MCwgTC53aWR0aCAqIDAuMzQpO1xuICAgIGNvbnN0IGNlbnRlclggPSBNYXRoLm1heChsZWZ0WCArIGxlZnRXICsgMTAsIChMLndpZHRoIC0gY2VudGVyVykgKiAwLjUpO1xuICAgIHRoaXMuaHVkQmdHcmFwaGljcy5maWxsU3R5bGUoMHhmZmZhZjAsIDAuOTQpO1xuICAgIHRoaXMuaHVkQmdHcmFwaGljcy5maWxsUm91bmRlZFJlY3QoY2VudGVyWCwgTC5odWRUb3AsIGNlbnRlclcsIEwuaHVkSGVpZ2h0LCAxNCk7XG4gICAgdGhpcy5odWRCZ0dyYXBoaWNzLmxpbmVTdHlsZSgyLjUsIDB4YzdhNzZjLCAxKTtcbiAgICB0aGlzLmh1ZEJnR3JhcGhpY3Muc3Ryb2tlUm91bmRlZFJlY3QoY2VudGVyWCwgTC5odWRUb3AsIGNlbnRlclcsIEwuaHVkSGVpZ2h0LCAxNCk7XG5cbiAgICBpZiAodGhpcy5zdHJlYWsgPj0gMikge1xuICAgICAgdGhpcy5zY29yZUxhYmVsXG4gICAgICAgIC5zZXRQb3NpdGlvbihjZW50ZXJYICsgY2VudGVyVyAqIDAuMzQsIGJhclkpXG4gICAgICAgIC5zZXRGb250U2l6ZShMLmlzQ29tcGFjdCA/ICcxNXB4JyA6ICcxOXB4Jyk7XG4gICAgICB0aGlzLnN0cmVha0xhYmVsXG4gICAgICAgIC5zZXRWaXNpYmxlKHRydWUpXG4gICAgICAgIC5zZXRQb3NpdGlvbihjZW50ZXJYICsgY2VudGVyVyAqIDAuNzgsIGJhclkpXG4gICAgICAgIC5zZXRGb250U2l6ZShMLmlzQ29tcGFjdCA/ICcxNHB4JyA6ICcxNnB4Jyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2NvcmVMYWJlbFxuICAgICAgICAuc2V0UG9zaXRpb24oY2VudGVyWCArIGNlbnRlclcgKiAwLjUsIGJhclkpXG4gICAgICAgIC5zZXRGb250U2l6ZShMLmlzQ29tcGFjdCA/ICcxNnB4JyA6ICcyMHB4Jyk7XG4gICAgICB0aGlzLnN0cmVha0xhYmVsLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cblxuICAgIC8vIFJpZ2h0IHBpbGw6IE11dGUgYnV0dG9uIChtaW4gNDRweCBoZWlnaHQpXG4gICAgY29uc3QgbXV0ZVcgPSBMLmlzQ29tcGFjdCA/IDcyIDogODQ7XG4gICAgY29uc3QgbXV0ZUggPSBNYXRoLm1heCg0NCwgTC5odWRIZWlnaHQpO1xuICAgIGNvbnN0IG11dGVYID0gTC53aWR0aCAtIG11dGVXICogMC41IC0gKEwuaXNDb21wYWN0ID8gMTAgOiAxOCk7XG4gICAgY29uc3QgbXV0ZVkgPSBMLmh1ZFRvcCArIG11dGVIICogMC41O1xuICAgIHRoaXMubXV0ZUJ0bi5zZXRQb3NpdGlvbihtdXRlWCwgbXV0ZVkpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLmNsZWFyKCk7XG4gICAgdGhpcy5tdXRlQnRuQmcuZmlsbFN0eWxlKGZvdW5kcnlBdWRpby5pc011dGVkKCkgPyAweGY1ZDBjYyA6IDB4ZmZmYWYwLCAwLjk1KTtcbiAgICB0aGlzLm11dGVCdG5CZy5maWxsUm91bmRlZFJlY3QoLW11dGVXIC8gMiwgLW11dGVIIC8gMiwgbXV0ZVcsIG11dGVILCAxNCk7XG4gICAgdGhpcy5tdXRlQnRuQmcubGluZVN0eWxlKDIuNSwgZm91bmRyeUF1ZGlvLmlzTXV0ZWQoKSA/IDB4ZTA3YTVmIDogMHhjN2E3NmMsIDEpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KC1tdXRlVyAvIDIsIC1tdXRlSCAvIDIsIG11dGVXLCBtdXRlSCwgMTQpO1xuICAgIHRoaXMubXV0ZVRleHRcbiAgICAgIC5zZXRUZXh0KGZvdW5kcnlBdWRpby5pc011dGVkKCkgPyAnTVVURUQnIDogJ1NGWCBPTicpXG4gICAgICAuc2V0Rm9udFNpemUoTC5pc0NvbXBhY3QgPyAnMTNweCcgOiAnMTRweCcpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIdWQoKTogdm9pZCB7XG4gICAgdGhpcy5zaGlmdExhYmVsLnNldFRleHQoYFNISUZUICR7dGhpcy5zaGlmdE51bWJlcn0gXHUwMEI3ICR7dGhpcy5iYXRjaERvbmV9LyR7dGhpcy5iYXRjaFRvdGFsfWApO1xuICAgIHRoaXMuc2NvcmVMYWJlbC5zZXRUZXh0KGBTQ09SRSAke3RoaXMuc2NvcmV9YCk7XG4gICAgaWYgKHRoaXMuc3RyZWFrID49IDIpIHtcbiAgICAgIHRoaXMuc3RyZWFrTGFiZWwuc2V0VGV4dChgXHVEODNEXHVERDI1IHgke3RoaXMuc3RyZWFrfWApO1xuICAgIH1cbiAgICB0aGlzLnJlZHJhd0h1ZExheW91dCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QmVsdEFuZFRyYWNrcygpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgZyA9IHRoaXMuYmVsdEdyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IGJ4ID0gTC5iZWx0U3RhcnRYO1xuICAgIGNvbnN0IGJ5ID0gTC5iZWx0WSAtIEwuYmVsdEhlaWdodCAqIDAuNTtcbiAgICBjb25zdCBidyA9IEwuYmVsdEVuZFggLSBMLmJlbHRTdGFydFg7XG4gICAgY29uc3QgYmggPSBMLmJlbHRIZWlnaHQ7XG5cbiAgICAvLyBTb2Z0IGRyb3Agc2hhZG93IGJlbmVhdGggY29udmV5b3JcbiAgICBnLmZpbGxTdHlsZSgweDI4MzgzNCwgMC4xNCk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoYnggLSA2LCBieSArIDcsIGJ3ICsgMTAsIGJoICsgNCwgMTIpO1xuXG4gICAgLy8gT3V0ZXIgc3RlZWwgJiBicmFzcyBob3VzaW5nXG4gICAgZy5maWxsU3R5bGUoMHg3YzkwOGIsIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGJ4IC0gOCwgYnkgLSA4LCBidyArIDEyLCBiaCArIDE2LCAxMik7XG4gICAgZy5saW5lU3R5bGUoMywgMHhjN2E3NmMsIDEpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoYnggLSA4LCBieSAtIDgsIGJ3ICsgMTIsIGJoICsgMTYsIDEyKTtcblxuICAgIC8vIERhcmsgc2xhdGUgcnViYmVyIGJlbHQgYmVkXG4gICAgZy5maWxsU3R5bGUoMHgzZjRlNGIsIDEpO1xuICAgIGcuZmlsbFJlY3QoYngsIGJ5LCBidywgYmgpO1xuXG4gICAgLy8gQW5pbWF0ZWQgY29udmV5b3Igc2xhdHMvcm9sbGVyc1xuICAgIGNvbnN0IHNsYXRTcGFjaW5nID0gTC5pc0NvbXBhY3QgPyAyNiA6IDM0O1xuICAgIGNvbnN0IG9mZnNldCA9IHRoaXMuYmVsdFNjcm9sbCAlIHNsYXRTcGFjaW5nO1xuICAgIGcuZmlsbFN0eWxlKDB4NTU2NzY0LCAxKTtcbiAgICBmb3IgKGxldCB4ID0gYnggKyBvZmZzZXQ7IHggPCBMLmJlbHRFbmRYOyB4ICs9IHNsYXRTcGFjaW5nKSB7XG4gICAgICBnLmZpbGxSZWN0KHgsIGJ5ICsgNCwgNiwgYmggLSA4KTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgZGlyZWN0aW9uYWwgY2hldnJvbnMgb24gdGhlIGJlbHQgc3VyZmFjZVxuICAgIGcubGluZVN0eWxlKDIsIDB4NzY5MThiLCAwLjQ1KTtcbiAgICBjb25zdCBjaGV2U3BhY2luZyA9IHNsYXRTcGFjaW5nICogMjtcbiAgICBjb25zdCBjaGV2T2ZmID0gdGhpcy5iZWx0U2Nyb2xsICUgY2hldlNwYWNpbmc7XG4gICAgZm9yIChsZXQgeCA9IGJ4ICsgY2hldk9mZjsgeCA8IEwuYmVsdEVuZFggLSAxODsgeCArPSBjaGV2U3BhY2luZykge1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKHgsIEwuYmVsdFkgLSAxMCk7XG4gICAgICBnLmxpbmVUbyh4ICsgOSwgTC5iZWx0WSk7XG4gICAgICBnLmxpbmVUbyh4LCBMLmJlbHRZICsgMTApO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gTGVmdCBpbnRha2UgdHVubmVsIGFyY2h3YXlcbiAgICBjb25zdCB0dW5uZWxXID0gTC5pc0NvbXBhY3QgPyAyMiA6IDMwO1xuICAgIGcuZmlsbFN0eWxlKDB4ZDliOTdlLCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCgtNiwgYnkgLSAxNCwgdHVubmVsVyArIDYsIGJoICsgMjgsIDgpO1xuICAgIGcubGluZVN0eWxlKDMsIDB4OGY3MTQxLCAxKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC02LCBieSAtIDE0LCB0dW5uZWxXICsgNiwgYmggKyAyOCwgOCk7XG5cbiAgICAvLyBEcmF3IHRoZSA1IGZhbm5lZCBjaHV0ZSB0cmFja3MgZnJvbSBkaXZlcnRlciBodWIgdG8gZWFjaCBmb3JnZSBnYXRlXG4gICAgY29uc3QgdCA9IHRoaXMudHJhY2tHcmFwaGljcztcbiAgICB0LmNsZWFyKCk7XG5cbiAgICBjb25zdCBhY3RpdmVJZHggPSB0aGlzLmRyYWdIb3ZlckdhdGVJbmRleCA+PSAwID8gdGhpcy5kcmFnSG92ZXJHYXRlSW5kZXggOiB0aGlzLnNlbGVjdGVkR2F0ZUluZGV4O1xuXG4gICAgLy8gRHJhdyBpbmFjdGl2ZSB0cmFja3MgZmlyc3QsIGFjdGl2ZSB0cmFjayBvbiB0b3BcbiAgICBmb3IgKGxldCBwYXNzID0gMDsgcGFzcyA8IDI7IHBhc3MrKykge1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBMLmdhdGVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGlzQWN0aXZlID0gaSA9PT0gYWN0aXZlSWR4O1xuICAgICAgICBpZiAoKHBhc3MgPT09IDAgJiYgaXNBY3RpdmUpIHx8IChwYXNzID09PSAxICYmICFpc0FjdGl2ZSkpIGNvbnRpbnVlO1xuXG4gICAgICAgIGNvbnN0IGdsID0gTC5nYXRlc1tpXTtcbiAgICAgICAgY29uc3QgY2ZnID0gR0FURVNbaV07XG5cbiAgICAgICAgLy8gVHJhY2sgb3V0ZXIgcmFpbFxuICAgICAgICB0LmxpbmVTdHlsZShpc0FjdGl2ZSA/IDIyIDogMTQsIGlzQWN0aXZlID8gY2ZnLmFjY2VudEhleCA6IDB4OTlhYmE2LCBpc0FjdGl2ZSA/IDAuMyA6IDAuMzUpO1xuICAgICAgICB0LmJlZ2luUGF0aCgpO1xuICAgICAgICB0Lm1vdmVUbyhMLmRpdmVydGVyWCwgTC5kaXZlcnRlclkpO1xuICAgICAgICB0LmxpbmVUbyhnbC5lbnRyeVgsIGdsLnkpO1xuICAgICAgICB0LnN0cm9rZVBhdGgoKTtcblxuICAgICAgICAvLyBJbm5lciBjaHV0ZSBzdXJmYWNlXG4gICAgICAgIHQubGluZVN0eWxlKGlzQWN0aXZlID8gMTIgOiA3LCBpc0FjdGl2ZSA/IGNmZy5hY2NlbnRIZXggOiAweGNiZDZkMiwgaXNBY3RpdmUgPyAwLjkyIDogMC43OCk7XG4gICAgICAgIHQuYmVnaW5QYXRoKCk7XG4gICAgICAgIHQubW92ZVRvKEwuZGl2ZXJ0ZXJYLCBMLmRpdmVydGVyWSk7XG4gICAgICAgIHQubGluZVRvKGdsLmVudHJ5WCwgZ2wueSk7XG4gICAgICAgIHQuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAgIC8vIEFuaW1hdGVkIGdsb3dpbmcgZW5lcmd5IHB1bHNlcyBhbG9uZyB0aGUgYWN0aXZlIGNodXRlXG4gICAgICAgIGlmIChpc0FjdGl2ZSkge1xuICAgICAgICAgIGNvbnN0IGR4ID0gZ2wuZW50cnlYIC0gTC5kaXZlcnRlclg7XG4gICAgICAgICAgY29uc3QgZHkgPSBnbC55IC0gTC5kaXZlcnRlclk7XG4gICAgICAgICAgY29uc3QgZG90cyA9IDU7XG4gICAgICAgICAgZm9yIChsZXQgZCA9IDA7IGQgPCBkb3RzOyBkKyspIHtcbiAgICAgICAgICAgIGNvbnN0IGZyYWMgPSAoKGQgLyBkb3RzKSArIHRoaXMuZW5lcmd5RmxvdykgJSAxO1xuICAgICAgICAgICAgY29uc3QgcHggPSBMLmRpdmVydGVyWCArIGR4ICogZnJhYztcbiAgICAgICAgICAgIGNvbnN0IHB5ID0gTC5kaXZlcnRlclkgKyBkeSAqIGZyYWM7XG4gICAgICAgICAgICB0LmZpbGxTdHlsZSgweGZmZmZmZiwgMC45KTtcbiAgICAgICAgICAgIHQuZmlsbENpcmNsZShweCwgcHksIDQuNSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNlbGVjdEdhdGUoaW5kZXhPcklkOiBudW1iZXIgfCBSdWxlSWQsIHBsYXlTZnggPSB0cnVlKTogdm9pZCB7XG4gICAgY29uc3QgaWR4ID1cbiAgICAgIHR5cGVvZiBpbmRleE9ySWQgPT09ICdudW1iZXInXG4gICAgICAgID8gUGhhc2VyLk1hdGguQ2xhbXAoaW5kZXhPcklkLCAwLCBHQVRFUy5sZW5ndGggLSAxKVxuICAgICAgICA6IEdBVEVfQllfSURbaW5kZXhPcklkXS5pbmRleDtcbiAgICBjb25zdCBjaGFuZ2VkID0gaWR4ICE9PSB0aGlzLnNlbGVjdGVkR2F0ZUluZGV4O1xuICAgIHRoaXMuc2VsZWN0ZWRHYXRlSW5kZXggPSBpZHg7XG4gICAgdGhpcy5wb2ludERpdmVydGVyVG8oaWR4LCBmYWxzZSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmdhdGVWaXN1YWxzLmxlbmd0aDsgaSsrKSB7XG4gICAgICB0aGlzLnJlZHJhd0dhdGVCdXR0b24oaSk7XG4gICAgfVxuICAgIHRoaXMuZHJhd0JlbHRBbmRUcmFja3MoKTtcbiAgICBpZiAocGxheVNmeCAmJiBjaGFuZ2VkKSB7XG4gICAgICBmb3VuZHJ5QXVkaW8ucGxheUdhdGVTd2l0Y2goaWR4KTtcbiAgICAgIGlmICh0eXBlb2YgbmF2aWdhdG9yICE9PSAndW5kZWZpbmVkJyAmJiBuYXZpZ2F0b3IudmlicmF0ZSkge1xuICAgICAgICB0cnkge1xuICAgICAgICAgIG5hdmlnYXRvci52aWJyYXRlKDEwKTtcbiAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgLy8gaWdub3JlIG9uIHVuc3VwcG9ydGVkIHBsYXRmb3Jtc1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwb2ludERpdmVydGVyVG8oZ2F0ZUluZGV4OiBudW1iZXIsIGltbWVkaWF0ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGdsID0gdGhpcy5sYXlvdXQuZ2F0ZXNbZ2F0ZUluZGV4XTtcbiAgICBjb25zdCBhbmdsZSA9IE1hdGguYXRhbjIoZ2wueSAtIHRoaXMubGF5b3V0LmRpdmVydGVyWSwgZ2wuZW50cnlYIC0gdGhpcy5sYXlvdXQuZGl2ZXJ0ZXJYKTtcbiAgICAvLyBkaXZlcnRlcl9odWIgYXJyb3cgcG9pbnRzIFVQICgtWSksIHNvIGFkZCArUEkvMlxuICAgIGNvbnN0IHRhcmdldFJvdCA9IGFuZ2xlICsgTWF0aC5QSSAvIDI7XG4gICAgaWYgKGltbWVkaWF0ZSkge1xuICAgICAgdGhpcy5kaXZlcnRlckh1Yi5zZXRSb3RhdGlvbih0YXJnZXRSb3QpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnR3ZWVucy5raWxsVHdlZW5zT2YodGhpcy5kaXZlcnRlckh1Yik7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0aGlzLmRpdmVydGVySHViLFxuICAgICAgICByb3RhdGlvbjogdGFyZ2V0Um90LFxuICAgICAgICBkdXJhdGlvbjogMTQwLFxuICAgICAgICBlYXNlOiAnQ3ViaWMuT3V0JyxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGFydE5ld0dhbWUoKTogdm9pZCB7XG4gICAgZm91bmRyeUF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgZm91bmRyeUF1ZGlvLnBsYXlVaUNsaWNrKCk7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuYmVzdFN0cmVhayA9IDA7XG4gICAgdGhpcy5saXZlcyA9IDM7XG4gICAgdGhpcy5zdGFydFNoaWZ0KDEpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0U2hpZnQoc2hpZnROdW06IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJBY3RpdmVFbnRpdGllcygpO1xuICAgIHRoaXMuc2hpZnROdW1iZXIgPSBzaGlmdE51bTtcbiAgICB0aGlzLnNoaWZ0Q29uZmlnID0gZ2V0U2hpZnRDb25maWcoc2hpZnROdW0pO1xuICAgIHRoaXMud29yZFF1ZXVlID0gYnVpbGRCYXRjaFdvcmRzKHNoaWZ0TnVtKTtcbiAgICB0aGlzLmJhdGNoRG9uZSA9IDA7XG4gICAgdGhpcy5iYXRjaFRvdGFsID0gdGhpcy53b3JkUXVldWUubGVuZ3RoO1xuICAgIHRoaXMuYmF0Y2hDb3JyZWN0Rmlyc3RUcnkgPSAwO1xuICAgIHRoaXMuYmF0Y2hBdHRlbXB0cyA9IDA7XG4gICAgdGhpcy5zcGF3blRpbWVyTXMgPSA0NTA7IC8vIGZpcnN0IGNyYXRlIGFycml2ZXMgcXVpY2tseSFcbiAgICB0aGlzLm1lbW9UaW1lck1zID0gdGhpcy5zaGlmdENvbmZpZy5tZW1vSW50ZXJ2YWxNcyAqIDAuNzI7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnN1bW1hcnlPdmVybGF5LnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gICAgdGhpcy5zaG93RmxvYXRpbmdCYW5uZXIoYFNISUZUICR7c2hpZnROdW19OiAke3RoaXMuc2hpZnRDb25maWcubmFtZS50b1VwcGVyQ2FzZSgpfWAsIDB4NGRiNmFjKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJBY3RpdmVFbnRpdGllcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jcmF0ZXMpIHtcbiAgICAgIGMuY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5jcmF0ZXMgPSBbXTtcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5tZW1vcykge1xuICAgICAgbS5jb250YWluZXIuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLm1lbW9zID0gW107XG4gICAgdGhpcy5hY3RpdmVEcmFnQ3JhdGUgPSBudWxsO1xuICAgIHRoaXMuZHJhZ0hvdmVyR2F0ZUluZGV4ID0gLTE7XG4gICAgdGhpcy5kcmFnTGluZUdyYXBoaWNzLmNsZWFyKCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduTmV4dENyYXRlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLndvcmRRdWV1ZS5sZW5ndGggPT09IDApIHJldHVybjtcbiAgICAvLyBQcmV2ZW50IG92ZXJsYXBwaW5nIGNyYXRlcyBuZWFyIHRoZSBpbnRha2VcbiAgICBjb25zdCBpbnRha2VDbGVhciA9IHRoaXMuY3JhdGVzLmV2ZXJ5KFxuICAgICAgKGMpID0+IGMuc3RhdGUgIT09ICdiZWx0JyB8fCBjLmNvbnRhaW5lci54ID4gdGhpcy5sYXlvdXQuY3JhdGVXaWR0aCAqIDEuMDVcbiAgICApO1xuICAgIGlmICghaW50YWtlQ2xlYXIpIHJldHVybjtcblxuICAgIGNvbnN0IGVudHJ5ID0gdGhpcy53b3JkUXVldWUuc2hpZnQoKSE7XG4gICAgdGhpcy5jcmVhdGVDcmF0ZUVudGl0eShlbnRyeSwgMjQsIHRoaXMubGF5b3V0LmJlbHRZLCBmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUNyYXRlRW50aXR5KFxuICAgIGVudHJ5OiBXb3JkRW50cnksXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICBuZWVkc1JlcGFpcjogYm9vbGVhblxuICApOiBDcmF0ZUVudGl0eSB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcih4LCB5KS5zZXREZXB0aCgyNCk7XG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3dvcmRfY3JhdGUnKS5zZXRTY2FsZShMLmNyYXRlU2NhbGUpO1xuXG4gICAgY29uc3QgZm9udFNpemUgPSBMLmlzQ29tcGFjdCA/ICcyMHB4JyA6ICcyN3B4JztcbiAgICBjb25zdCB3b3JkVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBlbnRyeS5zaW5ndWxhciwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemUsXG4gICAgICAgIGNvbG9yOiAnIzI4MzYzNCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gUmVwYWlyIGJhZGdlIChoaWRkZW4gdW5sZXNzIGJvdW5jZWQgYmFjayBmb3IgcmVwYWlyKVxuICAgIGNvbnN0IHJlcGFpckJhZGdlID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIC1MLmNyYXRlSGVpZ2h0ICogMC40OCkuc2V0VmlzaWJsZShuZWVkc1JlcGFpcik7XG4gICAgY29uc3QgcmVwQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHJlcEJnLmZpbGxTdHlsZSgweGZmNzA0MywgMSk7XG4gICAgcmVwQmcuZmlsbFJvdW5kZWRSZWN0KC0zNiwgLTExLCA3MiwgMjIsIDgpO1xuICAgIHJlcEJnLmxpbmVTdHlsZSgyLCAweGZmZmZmZiwgMSk7XG4gICAgcmVwQmcuc3Ryb2tlUm91bmRlZFJlY3QoLTM2LCAtMTEsIDcyLCAyMiwgOCk7XG4gICAgY29uc3QgcmVwVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnUkVQQUlSIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHJlcGFpckJhZGdlLmFkZChbcmVwQmcsIHJlcFRleHRdKTtcblxuICAgIC8vIFNpbGx5IG1pc3NwZWxsaW5nIHN0YW1wIChzaG93biB0ZW1wb3JhcmlseSBkdXJpbmcgYm91bmNlLWJhY2shKVxuICAgIGNvbnN0IHNpbGx5QmFkZ2UgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgTC5jcmF0ZUhlaWdodCAqIDAuNSkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgY29uc3Qgc2lsbHlCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgc2lsbHlCZy5maWxsU3R5bGUoMHhmZmUwNjYsIDEpO1xuICAgIHNpbGx5QmcuZmlsbFJvdW5kZWRSZWN0KC01NCwgLTEzLCAxMDgsIDI2LCA4KTtcbiAgICBzaWxseUJnLmxpbmVTdHlsZSgyLjUsIDB4ZTA1MjUyLCAxKTtcbiAgICBzaWxseUJnLnN0cm9rZVJvdW5kZWRSZWN0KC01NCwgLTEzLCAxMDgsIDI2LCA4KTtcbiAgICBjb25zdCBzaWxseVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2M5MmEyYScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHNpbGx5QmFkZ2UuYWRkKFtzaWxseUJnLCBzaWxseVRleHRdKTtcblxuICAgIGNvbnRhaW5lci5hZGQoW3Nwcml0ZSwgd29yZFRleHQsIHJlcGFpckJhZGdlLCBzaWxseUJhZGdlXSk7XG4gICAgY29udGFpbmVyLnNldEludGVyYWN0aXZlKFxuICAgICAgbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZShcbiAgICAgICAgLUwuY3JhdGVXaWR0aCAqIDAuNTUsXG4gICAgICAgIC1MLmNyYXRlSGVpZ2h0ICogMC41NSxcbiAgICAgICAgTC5jcmF0ZVdpZHRoICogMS4xLFxuICAgICAgICBMLmNyYXRlSGVpZ2h0ICogMS4xXG4gICAgICApLFxuICAgICAgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zXG4gICAgKTtcbiAgICBpZiAoY29udGFpbmVyLmlucHV0KSB7XG4gICAgICBjb250YWluZXIuaW5wdXQuY3Vyc29yID0gJ2dyYWInO1xuICAgIH1cblxuICAgIGNvbnN0IGNyYXRlOiBDcmF0ZUVudGl0eSA9IHtcbiAgICAgIGlkOiB0aGlzLm5leHRDcmF0ZUlkKyssXG4gICAgICBlbnRyeSxcbiAgICAgIGNvbnRhaW5lcixcbiAgICAgIHNwcml0ZSxcbiAgICAgIHdvcmRUZXh0LFxuICAgICAgcmVwYWlyQmFkZ2UsXG4gICAgICBzaWxseUJhZGdlLFxuICAgICAgc2lsbHlUZXh0LFxuICAgICAgc3RhdGU6ICdiZWx0JyxcbiAgICAgIG5lZWRzUmVwYWlyLFxuICAgICAgdGFyZ2V0R2F0ZUluZGV4OiAwLFxuICAgICAgcm91dGVQcm9ncmVzczogMCxcbiAgICAgIHJvdXRlU3RhcnRYOiB4LFxuICAgICAgcm91dGVTdGFydFk6IHksXG4gICAgICByZXBhaXJQcm9ncmVzczogMCxcbiAgICAgIHJlcGFpclN0YXJ0WDogeCxcbiAgICAgIHJlcGFpclN0YXJ0WTogeSxcbiAgICAgIHJlcGFpckVuZFg6IDYwLFxuICAgICAgcmVwYWlyRW5kWTogTC5iZWx0WSxcbiAgICAgIGRyYWdTdGFydFg6IHgsXG4gICAgICBkcmFnU3RhcnRZOiB5LFxuICAgICAgd29iYmxlUGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICB9O1xuXG4gICAgY29udGFpbmVyLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgZm91bmRyeUF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCBjcmF0ZS5zdGF0ZSAhPT0gJ2JlbHQnKSByZXR1cm47XG4gICAgICBjcmF0ZS5zdGF0ZSA9ICdkcmFnZ2luZyc7XG4gICAgICBjcmF0ZS5kcmFnU3RhcnRYID0gcG9pbnRlci54O1xuICAgICAgY3JhdGUuZHJhZ1N0YXJ0WSA9IHBvaW50ZXIueTtcbiAgICAgIGNyYXRlLmNvbnRhaW5lci5zZXRTY2FsZSgxLjA4KTtcbiAgICAgIGNyYXRlLmNvbnRhaW5lci5zZXREZXB0aCg0MCk7XG4gICAgICB0aGlzLmFjdGl2ZURyYWdDcmF0ZSA9IGNyYXRlO1xuICAgICAgdGhpcy5kcmFnSG92ZXJHYXRlSW5kZXggPSB0aGlzLmZpbmROZWFyZXN0R2F0ZUluZGV4KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIHRoaXMuZHJhd0RyYWdMaW5lKCk7XG4gICAgfSk7XG5cbiAgICAvLyBTdWJ0bGUgcG9wLWluXG4gICAgY29udGFpbmVyLnNldFNjYWxlKDAuNzUpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBjb250YWluZXIsXG4gICAgICBzY2FsZVg6IDEsXG4gICAgICBzY2FsZVk6IDEsXG4gICAgICBkdXJhdGlvbjogMTgwLFxuICAgICAgZWFzZTogJ0JhY2suT3V0JyxcbiAgICB9KTtcblxuICAgIHRoaXMuY3JhdGVzLnB1c2goY3JhdGUpO1xuICAgIHJldHVybiBjcmF0ZTtcbiAgfVxuXG4gIHByaXZhdGUgZmFzdFJvdXRlTGVhZENyYXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IGJlbHRDcmF0ZXMgPSB0aGlzLmNyYXRlcy5maWx0ZXIoKGMpID0+IGMuc3RhdGUgPT09ICdiZWx0Jyk7XG4gICAgaWYgKGJlbHRDcmF0ZXMubGVuZ3RoID09PSAwKSByZXR1cm47XG4gICAgYmVsdENyYXRlcy5zb3J0KChhLCBiKSA9PiBiLmNvbnRhaW5lci54IC0gYS5jb250YWluZXIueCk7XG4gICAgdGhpcy5yb3V0ZUNyYXRlVG9HYXRlKGJlbHRDcmF0ZXNbMF0sIHRoaXMuc2VsZWN0ZWRHYXRlSW5kZXgpO1xuICB9XG5cbiAgcHJpdmF0ZSByb3V0ZUNyYXRlVG9HYXRlKGNyYXRlOiBDcmF0ZUVudGl0eSwgZ2F0ZUluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjcmF0ZS5zdGF0ZSA9ICdyb3V0ZWQnO1xuICAgIGNyYXRlLnRhcmdldEdhdGVJbmRleCA9IGdhdGVJbmRleDtcbiAgICBjcmF0ZS5yb3V0ZVByb2dyZXNzID0gMDtcbiAgICBjcmF0ZS5yb3V0ZVN0YXJ0WCA9IGNyYXRlLmNvbnRhaW5lci54O1xuICAgIGNyYXRlLnJvdXRlU3RhcnRZID0gY3JhdGUuY29udGFpbmVyLnk7XG4gICAgY3JhdGUuY29udGFpbmVyLnNldFNjYWxlKDEpO1xuICAgIGNyYXRlLmNvbnRhaW5lci5zZXREZXB0aCgyNik7XG4gICAgY3JhdGUuc2lsbHlCYWRnZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzb2x2ZUNyYXRlQXRHYXRlKGNyYXRlOiBDcmF0ZUVudGl0eSk6IHZvaWQge1xuICAgIGNvbnN0IGdhdGVJZHggPSBjcmF0ZS50YXJnZXRHYXRlSW5kZXg7XG4gICAgY29uc3QgZ2F0ZUNmZyA9IEdBVEVTW2dhdGVJZHhdO1xuICAgIGNvbnN0IGdsID0gdGhpcy5sYXlvdXQuZ2F0ZXNbZ2F0ZUlkeF07XG4gICAgY29uc3QgZ3YgPSB0aGlzLmdhdGVWaXN1YWxzW2dhdGVJZHhdO1xuICAgIHRoaXMuYmF0Y2hBdHRlbXB0cysrO1xuXG4gICAgaWYgKGNyYXRlLmVudHJ5LnJ1bGUgPT09IGdhdGVDZmcuaWQpIHtcbiAgICAgIC8vIENPUlJFQ1QgU09SVCFcbiAgICAgIGNyYXRlLnN0YXRlID0gJ2RvbmUnO1xuICAgICAgdGhpcy5iYXRjaERvbmUrKztcbiAgICAgIGlmICghY3JhdGUubmVlZHNSZXBhaXIpIHtcbiAgICAgICAgdGhpcy5iYXRjaENvcnJlY3RGaXJzdFRyeSsrO1xuICAgICAgfVxuICAgICAgdGhpcy5zdHJlYWsrKztcbiAgICAgIGlmICh0aGlzLnN0cmVhayA+IHRoaXMuYmVzdFN0cmVhaykgdGhpcy5iZXN0U3RyZWFrID0gdGhpcy5zdHJlYWs7XG5cbiAgICAgIGNvbnN0IGlzSXJyZWd1bGFyID0gZ2F0ZUNmZy5pZCA9PT0gJ2lycmVndWxhcic7XG4gICAgICBjb25zdCBiYXNlUHRzID0gaXNJcnJlZ3VsYXIgPyAyMDAgOiAxMDA7XG4gICAgICBjb25zdCBzdHJlYWtCb251cyA9IE1hdGgubWluKHRoaXMuc3RyZWFrIC0gMSwgNikgKiAyNTtcbiAgICAgIGNvbnN0IGdhaW5lZCA9IGJhc2VQdHMgKyBzdHJlYWtCb251cztcbiAgICAgIHRoaXMuc2NvcmUgKz0gZ2FpbmVkO1xuICAgICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLmhpZ2hTY29yZSkge1xuICAgICAgICB0aGlzLmhpZ2hTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgICAgIHNhdmVTdGF0ZShTQVZFX0tFWSwge1xuICAgICAgICAgIGhpZ2hTY29yZTogdGhpcy5oaWdoU2NvcmUsXG4gICAgICAgICAgYmVzdFNoaWZ0OiBNYXRoLm1heCh0aGlzLmJlc3RTaGlmdCwgdGhpcy5zaGlmdE51bWJlciksXG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICBndi5wdWxzZSA9IDE7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBndi5tYWNoaW5lU3ByaXRlLFxuICAgICAgICBzY2FsZVg6IGdsLnNjYWxlICogMS4xOCxcbiAgICAgICAgc2NhbGVZOiBnbC5zY2FsZSAqIDEuMTgsXG4gICAgICAgIGR1cmF0aW9uOiAxMTAsXG4gICAgICAgIHlveW86IHRydWUsXG4gICAgICAgIGVhc2U6ICdRdWFkLk91dCcsXG4gICAgICB9KTtcblxuICAgICAgaWYgKGlzSXJyZWd1bGFyKSB7XG4gICAgICAgIGZvdW5kcnlBdWRpby5wbGF5SXJyZWd1bGFyU3BhcmtsZSgpO1xuICAgICAgICB0aGlzLnNwYXduSXJyZWd1bGFyT3ZlcmNoYXJnZVZmeChnbC54LCBnbC55LCBjcmF0ZS5lbnRyeSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBmb3VuZHJ5QXVkaW8ucGxheUNvcnJlY3QodGhpcy5zdHJlYWspO1xuICAgICAgICB0aGlzLnNwYXduR2F0ZVNwYXJrbGVzKGdsLngsIGdsLnksIGdhdGVDZmcuYWNjZW50SGV4LCAxNCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFZpc3VhbCBjbG9uaW5nOiBzcGF3biAzIHBsdXJhbCBtaW5pLWNyYXRlcyBidXJzdGluZyBvdXQgdGhlIHJpZ2h0IHNpZGUgb2YgdGhlIGdhdGUhXG4gICAgICB0aGlzLnNwYXduUGx1cmFsQ2xvbmVzKGdsLCBjcmF0ZS5lbnRyeSwgZ2F0ZUNmZy5hY2NlbnRIZXgsIGdhaW5lZCk7XG5cbiAgICAgIGNyYXRlLmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgICB0aGlzLmNyYXRlcyA9IHRoaXMuY3JhdGVzLmZpbHRlcigoYykgPT4gYyAhPT0gY3JhdGUpO1xuICAgICAgdGhpcy51cGRhdGVIdWQoKTtcblxuICAgICAgaWYgKHR5cGVvZiBuYXZpZ2F0b3IgIT09ICd1bmRlZmluZWQnICYmIG5hdmlnYXRvci52aWJyYXRlKSB7XG4gICAgICAgIHRyeSB7XG4gICAgICAgICAgbmF2aWdhdG9yLnZpYnJhdGUoaXNJcnJlZ3VsYXIgPyBbMTgsIDI1LCAyNV0gOiAxNCk7XG4gICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgIC8vIGlnbm9yZVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIGJhdGNoIGNvbXBsZXRpb25cbiAgICAgIGlmICh0aGlzLmJhdGNoRG9uZSA+PSB0aGlzLmJhdGNoVG90YWwpIHtcbiAgICAgICAgdGhpcy5vbkJhdGNoQ29tcGxldGUoKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gV1JPTkcgU09SVCAtPiBTaWxseSBtaXNzcGVsbGluZyArIGJvdW5jZSBiYWNrIG9udG8gYmVsdCBmb3IgcmVwYWlyIVxuICAgICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgICAgY3JhdGUubmVlZHNSZXBhaXIgPSB0cnVlO1xuICAgICAgY3JhdGUucmVwYWlyQmFkZ2Uuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgICAgY29uc3Qgc2lsbHlXb3JkID0gY29tcHV0ZVNpbGx5TWlzc3BlbGxpbmcoY3JhdGUuZW50cnksIGdhdGVDZmcuaWQpO1xuICAgICAgY3JhdGUuc2lsbHlUZXh0LnNldFRleHQoYCR7c2lsbHlXb3JkfT8hYCk7XG4gICAgICBjcmF0ZS5zaWxseUJhZGdlLnNldFZpc2libGUodHJ1ZSk7XG5cbiAgICAgIGZvdW5kcnlBdWRpby5wbGF5V3JvbmdCb2luZygpO1xuXG4gICAgICAvLyBTaGFrZSBnYXRlIG1hY2hpbmUgJiBmbGFzaCBjb3JhbFxuICAgICAgZ3YubWFjaGluZVNwcml0ZS5zZXRUaW50KDB4ZmY2YjZiKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLkZJTEwpO1xuICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDIyMCwgKCkgPT4ge1xuICAgICAgICBpZiAoZ3YubWFjaGluZVNwcml0ZSAmJiBndi5tYWNoaW5lU3ByaXRlLnNjZW5lKSB7XG4gICAgICAgICAgZ3YubWFjaGluZVNwcml0ZS5jbGVhclRpbnQoKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLk1VTFRJUExZKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBndi5tYWNoaW5lU3ByaXRlLFxuICAgICAgICB4OiBnbC54ICsgOCxcbiAgICAgICAgZHVyYXRpb246IDU1LFxuICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICByZXBlYXQ6IDMsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IGd2Lm1hY2hpbmVTcHJpdGUuc2V0WChnbC54KSxcbiAgICAgIH0pO1xuXG4gICAgICAvLyBTaG93IHNpbGx5IG1pc3NwZWxsaW5nICsgaGVscGZ1bCBydWxlIHRpcFxuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgICAgZ2wueCAtIDEwLFxuICAgICAgICBnbC55IC0gMzQsXG4gICAgICAgIGBcIiR7c2lsbHlXb3JkfVwiPyFgLFxuICAgICAgICAnI2Q5MzgyOScsXG4gICAgICAgIHRoaXMubGF5b3V0LmlzQ29tcGFjdCA/ICcyMnB4JyA6ICcyOHB4JyxcbiAgICAgICAgMTE1MFxuICAgICAgKTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgIHRoaXMubGF5b3V0LmRpdmVydGVyWCxcbiAgICAgICAgdGhpcy5sYXlvdXQuYmVsdFkgLSB0aGlzLmxheW91dC5iZWx0SGVpZ2h0ICogMC44NSxcbiAgICAgICAgY3JhdGUuZW50cnkucnVsZUhpbnQsXG4gICAgICAgICcjMmI1ODc2JyxcbiAgICAgICAgdGhpcy5sYXlvdXQuaXNDb21wYWN0ID8gJzE1cHgnIDogJzE4cHgnLFxuICAgICAgICAxOTUwXG4gICAgICApO1xuXG4gICAgICAvLyBCb3VuY2UgYmFjayBvbnRvIHRoZSBsZWZ0IHNpZGUgb2YgdGhlIGNvbnZleW9yIGJlbHRcbiAgICAgIGNyYXRlLnN0YXRlID0gJ3JlcGFpcic7XG4gICAgICBjcmF0ZS5yZXBhaXJQcm9ncmVzcyA9IDA7XG4gICAgICBjcmF0ZS5yZXBhaXJTdGFydFggPSBjcmF0ZS5jb250YWluZXIueDtcbiAgICAgIGNyYXRlLnJlcGFpclN0YXJ0WSA9IGNyYXRlLmNvbnRhaW5lci55O1xuICAgICAgY3JhdGUucmVwYWlyRW5kWCA9IE1hdGgubWF4KDU0LCBNYXRoLm1pbih0aGlzLmxheW91dC5kaXZlcnRlclggKiAwLjI4LCAxMjApKTtcbiAgICAgIGNyYXRlLnJlcGFpckVuZFkgPSB0aGlzLmxheW91dC5iZWx0WTtcblxuICAgICAgLy8gR2VudGx5IGhpZ2hsaWdodCB3b3JkIHRleHQgY29sb3IgdG8gc2hvdyBpdCBuZWVkcyByZXBhaXJcbiAgICAgIGNyYXRlLndvcmRUZXh0LnNldENvbG9yKCcjYjgzMjI3Jyk7XG4gICAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25QbHVyYWxDbG9uZXMoXG4gICAgZ2w6IEdhdGVMYXlvdXQsXG4gICAgZW50cnk6IFdvcmRFbnRyeSxcbiAgICBhY2NlbnRIZXg6IG51bWJlcixcbiAgICBnYWluZWQ6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBpc0lycmVndWxhciA9IGVudHJ5LnJ1bGUgPT09ICdpcnJlZ3VsYXInO1xuICAgIGNvbnN0IG9mZnNldHMgPSBbXG4gICAgICB7IGR5OiAtMjAsIGRlbGF5OiAwIH0sXG4gICAgICB7IGR5OiAwLCBkZWxheTogNzUgfSxcbiAgICAgIHsgZHk6IDIwLCBkZWxheTogMTUwIH0sXG4gICAgXTtcblxuICAgIG9mZnNldHMuZm9yRWFjaCgobywgaWR4KSA9PiB7XG4gICAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoby5kZWxheSwgKCkgPT4ge1xuICAgICAgICBpZiAoIXRoaXMuc2NlbmUuaXNBY3RpdmUoKSkgcmV0dXJuO1xuICAgICAgICBjb25zdCBjbG9uZSA9IHRoaXMuYWRkLmNvbnRhaW5lcihnbC54ICsgMTIsIGdsLnkgKyBvLmR5KS5zZXREZXB0aCgzMik7XG4gICAgICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgICAgY29uc3QgcGlsbFcgPSBNYXRoLm1heCg3OCwgZW50cnkucGx1cmFsLmxlbmd0aCAqIDEzICsgMjIpO1xuICAgICAgICBiZy5maWxsU3R5bGUoaXNJcnJlZ3VsYXIgPyAweGZmZjNiZiA6IDB4ZmZmYWYwLCAwLjk4KTtcbiAgICAgICAgYmcuZmlsbFJvdW5kZWRSZWN0KC1waWxsVyAvIDIsIC0xNSwgcGlsbFcsIDMwLCAxMCk7XG4gICAgICAgIGJnLmxpbmVTdHlsZSgzLCBpc0lycmVndWxhciA/IFJBSU5CT1dfQ09MT1JTW2lkeCAqIDJdIDogYWNjZW50SGV4LCAxKTtcbiAgICAgICAgYmcuc3Ryb2tlUm91bmRlZFJlY3QoLXBpbGxXIC8gMiwgLTE1LCBwaWxsVywgMzAsIDEwKTtcblxuICAgICAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgICAgLnRleHQoMCwgMCwgZW50cnkucGx1cmFsLCB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICAgIGZvbnRTaXplOiB0aGlzLmxheW91dC5pc0NvbXBhY3QgPyAnMTVweCcgOiAnMThweCcsXG4gICAgICAgICAgICBjb2xvcjogJyMyNTMzMzAnLFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICAgIGNsb25lLmFkZChbYmcsIGxhYmVsXSk7XG4gICAgICAgIGNsb25lLnNldFNjYWxlKDAuNCk7XG5cbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBjbG9uZSxcbiAgICAgICAgICB4OiBnbC5leGl0WCArIDI2ICsgaWR4ICogMTQsXG4gICAgICAgICAgeTogZ2wueSArIG8uZHkgKiAxLjQgLSA4LFxuICAgICAgICAgIHNjYWxlWDogMSxcbiAgICAgICAgICBzY2FsZVk6IDEsXG4gICAgICAgICAgYWxwaGE6IHsgZnJvbTogMSwgdG86IDAsIGRlbGF5OiA0MjAgfSxcbiAgICAgICAgICBkdXJhdGlvbjogNzgwLFxuICAgICAgICAgIGVhc2U6ICdDdWJpYy5PdXQnLFxuICAgICAgICAgIG9uQ29tcGxldGU6ICgpID0+IGNsb25lLmRlc3Ryb3koKSxcbiAgICAgICAgfSk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICBnbC54LFxuICAgICAgZ2wueSAtIDI2LFxuICAgICAgaXNJcnJlZ3VsYXIgPyBgKyR7Z2FpbmVkfSBcdTI2MDVgIDogYCske2dhaW5lZH1gLFxuICAgICAgaXNJcnJlZ3VsYXIgPyAnIzdiMmNiZicgOiAnIzFmN2E2OCcsXG4gICAgICB0aGlzLmxheW91dC5pc0NvbXBhY3QgPyAnMjBweCcgOiAnMjRweCcsXG4gICAgICA5NTBcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkdhdGVTcGFya2xlcyh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3JIZXg6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGVtaXR0ZXIgPSB0aGlzLmFkZC5wYXJ0aWNsZXMoeCwgeSwgJ3NwYXJrX3N0YXInLCB7XG4gICAgICBzcGVlZDogeyBtaW46IDcwLCBtYXg6IDE5MCB9LFxuICAgICAgc2NhbGU6IHsgc3RhcnQ6IDAuNywgZW5kOiAwIH0sXG4gICAgICBhbHBoYTogeyBzdGFydDogMSwgZW5kOiAwIH0sXG4gICAgICBsaWZlc3BhbjogNTIwLFxuICAgICAgdGludDogW2NvbG9ySGV4LCAweGZmZmZmZiwgMHhmZmUwNjZdLFxuICAgICAgZW1pdHRpbmc6IGZhbHNlLFxuICAgIH0pO1xuICAgIGVtaXR0ZXIuc2V0RGVwdGgoNDUpO1xuICAgIGVtaXR0ZXIuZXhwbG9kZShjb3VudCk7XG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDYwMCwgKCkgPT4gZW1pdHRlci5kZXN0cm95KCkpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bklycmVndWxhck92ZXJjaGFyZ2VWZngoeDogbnVtYmVyLCB5OiBudW1iZXIsIGVudHJ5OiBXb3JkRW50cnkpOiB2b2lkIHtcbiAgICAvLyBFeHBhbmRpbmcgcmFpbmJvdyByaW5nc1xuICAgIFJBSU5CT1dfQ09MT1JTLnNsaWNlKDAsIDMpLmZvckVhY2goKGNvbCwgaSkgPT4ge1xuICAgICAgY29uc3QgcmluZyA9IHRoaXMuYWRkLmNpcmNsZSh4LCB5LCAxNiwgY29sLCAwKS5zZXREZXB0aCg0Mik7XG4gICAgICByaW5nLnNldFN0cm9rZVN0eWxlKDUsIGNvbCwgMC45NSk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiByaW5nLFxuICAgICAgICBzY2FsZTogNC4yICsgaSAqIDAuNyxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIGR1cmF0aW9uOiA1NDAgKyBpICogOTAsXG4gICAgICAgIGVhc2U6ICdDdWJpYy5PdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiByaW5nLmRlc3Ryb3koKSxcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gQnJpZ2h0IHJhaW5ib3cgYm9udXMgc3BhcmtsZXJzXG4gICAgY29uc3Qgc3RhcnMgPSB0aGlzLmFkZC5wYXJ0aWNsZXMoeCwgeSwgJ3NwYXJrX3N0YXInLCB7XG4gICAgICBzcGVlZDogeyBtaW46IDExMCwgbWF4OiAzMjAgfSxcbiAgICAgIGFuZ2xlOiB7IG1pbjogMCwgbWF4OiAzNjAgfSxcbiAgICAgIHNjYWxlOiB7IHN0YXJ0OiAxLjAsIGVuZDogMCB9LFxuICAgICAgcm90YXRlOiB7IG1pbjogMCwgbWF4OiAzNjAgfSxcbiAgICAgIGFscGhhOiB7IHN0YXJ0OiAxLCBlbmQ6IDAgfSxcbiAgICAgIGxpZmVzcGFuOiA4MjAsXG4gICAgICB0aW50OiBSQUlOQk9XX0NPTE9SUyxcbiAgICAgIGVtaXR0aW5nOiBmYWxzZSxcbiAgICB9KTtcbiAgICBzdGFycy5zZXREZXB0aCg0OCk7XG4gICAgc3RhcnMuZXhwbG9kZSgzNCk7XG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDkwMCwgKCkgPT4gc3RhcnMuZGVzdHJveSgpKTtcblxuICAgIHRoaXMuc2hvd0Zsb2F0aW5nQmFubmVyKFxuICAgICAgYFx1MjYwNSBPVkVSQ0hBUkdFISAke2VudHJ5LnNpbmd1bGFyfSBcdTIxOTIgJHtlbnRyeS5wbHVyYWx9IFx1MjYwNWAsXG4gICAgICAweDliNWRlNVxuICAgICk7XG4gIH1cblxuICBwdWJsaWMgc3Bhd25NZW1vU2xpcCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tZW1vcy5sZW5ndGggPj0gMikgcmV0dXJuO1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCB0YXJnZXRYID0gUGhhc2VyLk1hdGguQmV0d2VlbihcbiAgICAgIE1hdGgubWluKEwubWVtb1pvbmVNaW5YLCBMLm1lbW9ab25lTWF4WCksXG4gICAgICBNYXRoLm1heChMLm1lbW9ab25lTWluWCwgTC5tZW1vWm9uZU1heFgpXG4gICAgKTtcbiAgICBjb25zdCB0YXJnZXRZID0gTC5iZWx0WSArIFBoYXNlci5NYXRoLkJldHdlZW4oLTE4LCAxOCk7XG5cbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIodGFyZ2V0WCwgLTkwKS5zZXREZXB0aCg1MCk7XG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ21lbW9fc2xpcCcpLnNldFNjYWxlKEwubWVtb1NjYWxlKTtcblxuICAgIGNvbnN0IHRhZ0JnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0YWdCZy5maWxsU3R5bGUoMHhlMDUyNTIsIDAuOTIpO1xuICAgIHRhZ0JnLmZpbGxSb3VuZGVkUmVjdCgtNTIsIDIyLCAxMDQsIDIyLCA3KTtcbiAgICBjb25zdCB0YWdUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDMzLCAnVEFQIFRPIFNXQVQhJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb250YWluZXIuYWRkKFtzcHJpdGUsIHRhZ0JnLCB0YWdUZXh0XSk7XG4gICAgY29udGFpbmVyLnNldFJvdGF0aW9uKFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMC4yMiwgMC4yMikpO1xuICAgIGNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZShcbiAgICAgIG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoLTcwLCAtODUsIDE0MCwgMTcwKSxcbiAgICAgIFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWluc1xuICAgICk7XG4gICAgaWYgKGNvbnRhaW5lci5pbnB1dCkge1xuICAgICAgY29udGFpbmVyLmlucHV0LmN1cnNvciA9ICdwb2ludGVyJztcbiAgICB9XG5cbiAgICBjb25zdCBtZW1vOiBNZW1vRW50aXR5ID0ge1xuICAgICAgaWQ6IHRoaXMubmV4dE1lbW9JZCsrLFxuICAgICAgY29udGFpbmVyLFxuICAgICAgc3ByaXRlLFxuICAgICAgdGFyZ2V0WCxcbiAgICAgIHRhcmdldFksXG4gICAgICBhZ2VNczogMCxcbiAgICAgIGxpZmVNczogNTYwMCxcbiAgICAgIHN3YXR0ZWQ6IGZhbHNlLFxuICAgICAgc3dheVBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgfTtcblxuICAgIGNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBmb3VuZHJ5QXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc3dhdE1lbW8obWVtbyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLm1lbW9zLnB1c2gobWVtbyk7XG4gIH1cblxuICBwcml2YXRlIHN3YXRNZW1vKG1lbW86IE1lbW9FbnRpdHkpOiB2b2lkIHtcbiAgICBpZiAobWVtby5zd2F0dGVkKSByZXR1cm47XG4gICAgbWVtby5zd2F0dGVkID0gdHJ1ZTtcbiAgICBmb3VuZHJ5QXVkaW8ucGxheVBhcGVyU3dhdCgpO1xuICAgIHRoaXMuc2NvcmUgKz0gMjU7XG4gICAgdGhpcy51cGRhdGVIdWQoKTtcblxuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQobWVtby5jb250YWluZXIueCwgbWVtby5jb250YWluZXIueSAtIDIwLCAnKzI1IFNXQVRURUQhJywgJyNlNjdlMjInLCAnMThweCcsIDcwMCk7XG4gICAgY29uc3QgZHVzdCA9IHRoaXMuYWRkLnBhcnRpY2xlcyhtZW1vLmNvbnRhaW5lci54LCBtZW1vLmNvbnRhaW5lci55LCAnY29uZmV0dGlfcmVjdCcsIHtcbiAgICAgIHNwZWVkOiB7IG1pbjogNjAsIG1heDogMTgwIH0sXG4gICAgICBzY2FsZTogeyBzdGFydDogMC43LCBlbmQ6IDAgfSxcbiAgICAgIGFscGhhOiB7IHN0YXJ0OiAwLjksIGVuZDogMCB9LFxuICAgICAgbGlmZXNwYW46IDQyMCxcbiAgICAgIHRpbnQ6IFsweGZmZjNiZiwgMHhmZmQ0M2IsIDB4ZmY4Nzg3XSxcbiAgICAgIGVtaXR0aW5nOiBmYWxzZSxcbiAgICB9KTtcbiAgICBkdXN0LnNldERlcHRoKDUyKTtcbiAgICBkdXN0LmV4cGxvZGUoMTApO1xuICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCg1MDAsICgpID0+IGR1c3QuZGVzdHJveSgpKTtcblxuICAgIGNvbnN0IGRpciA9IG1lbW8uY29udGFpbmVyLnggPCB0aGlzLmxheW91dC53aWR0aCAqIDAuMyA/IC0xIDogMTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogbWVtby5jb250YWluZXIsXG4gICAgICB4OiBtZW1vLmNvbnRhaW5lci54ICsgZGlyICogMjQwLFxuICAgICAgeTogbWVtby5jb250YWluZXIueSAtIDE2MCxcbiAgICAgIHJvdGF0aW9uOiBtZW1vLmNvbnRhaW5lci5yb3RhdGlvbiArIGRpciAqIDMuMixcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDMyMCxcbiAgICAgIGVhc2U6ICdDdWJpYy5PdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICBtZW1vLmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgICB9LFxuICAgIH0pO1xuICAgIHRoaXMubWVtb3MgPSB0aGlzLm1lbW9zLmZpbHRlcigobSkgPT4gbSAhPT0gbWVtbyk7XG4gIH1cblxuICBwdWJsaWMgc3dhdEFsbE1lbW9zKCk6IG51bWJlciB7XG4gICAgY29uc3QgY291bnQgPSB0aGlzLm1lbW9zLmxlbmd0aDtcbiAgICBjb25zdCBjb3B5ID0gdGhpcy5tZW1vcy5zbGljZSgpO1xuICAgIGZvciAoY29uc3QgbSBvZiBjb3B5KSB7XG4gICAgICB0aGlzLnN3YXRNZW1vKG0pO1xuICAgIH1cbiAgICByZXR1cm4gY291bnQ7XG4gIH1cblxuICBwcml2YXRlIG9uQmF0Y2hDb21wbGV0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdzdW1tYXJ5JztcbiAgICB0aGlzLnN3YXRBbGxNZW1vcygpO1xuICAgIGZvdW5kcnlBdWRpby5wbGF5Q29uZmV0dGlGYW5mYXJlKCk7XG4gICAgdGhpcy5maXJlQ29uZmV0dGlDYW5ub25zKCk7XG5cbiAgICBpZiAodGhpcy5zaGlmdE51bWJlciA+IHRoaXMuYmVzdFNoaWZ0KSB7XG4gICAgICB0aGlzLmJlc3RTaGlmdCA9IHRoaXMuc2hpZnROdW1iZXI7XG4gICAgfVxuICAgIHNhdmVTdGF0ZShTQVZFX0tFWSwge1xuICAgICAgaGlnaFNjb3JlOiB0aGlzLmhpZ2hTY29yZSxcbiAgICAgIGJlc3RTaGlmdDogdGhpcy5iZXN0U2hpZnQsXG4gICAgfSk7XG5cbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoNjUwLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdzdW1tYXJ5Jykge1xuICAgICAgICB0aGlzLmJ1aWxkU3VtbWFyeU92ZXJsYXkoKTtcbiAgICAgICAgdGhpcy5zdW1tYXJ5T3ZlcmxheS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBmaXJlQ29uZmV0dGlDYW5ub25zKCk6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICAvLyBSZWNvaWwgYm90aCBjYW5ub25zXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuY2Fubm9uTGVmdCxcbiAgICAgIHg6IEwuY2Fubm9uTGVmdFggLSAxMCxcbiAgICAgIHk6IEwuY2Fubm9uWSArIDEwLFxuICAgICAgZHVyYXRpb246IDkwLFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIHJlcGVhdDogMSxcbiAgICB9KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5jYW5ub25SaWdodCxcbiAgICAgIHg6IEwuY2Fubm9uUmlnaHRYICsgMTAsXG4gICAgICB5OiBMLmNhbm5vblkgKyAxMCxcbiAgICAgIGR1cmF0aW9uOiA5MCxcbiAgICAgIHlveW86IHRydWUsXG4gICAgICByZXBlYXQ6IDEsXG4gICAgfSk7XG5cbiAgICBjb25zdCBsZWZ0RW1pdHRlciA9IHRoaXMuYWRkLnBhcnRpY2xlcyhMLmNhbm5vbkxlZnRYICsgMTYsIEwuY2Fubm9uWSAtIDE2LCAnY29uZmV0dGlfcmVjdCcsIHtcbiAgICAgIHNwZWVkOiB7IG1pbjogMjgwLCBtYXg6IDYyMCB9LFxuICAgICAgYW5nbGU6IHsgbWluOiAtNzgsIG1heDogLTIyIH0sXG4gICAgICBncmF2aXR5WTogNDIwLFxuICAgICAgcm90YXRlOiB7IG1pbjogMCwgbWF4OiAzNjAgfSxcbiAgICAgIHNjYWxlOiB7IHN0YXJ0OiAxLjAsIGVuZDogMC40IH0sXG4gICAgICBsaWZlc3BhbjogMTkwMCxcbiAgICAgIHRpbnQ6IFJBSU5CT1dfQ09MT1JTLFxuICAgICAgZW1pdHRpbmc6IGZhbHNlLFxuICAgIH0pO1xuICAgIGxlZnRFbWl0dGVyLnNldERlcHRoKDkwKTtcbiAgICBsZWZ0RW1pdHRlci5leHBsb2RlKDU1KTtcblxuICAgIGNvbnN0IHJpZ2h0RW1pdHRlciA9IHRoaXMuYWRkLnBhcnRpY2xlcyhMLmNhbm5vblJpZ2h0WCAtIDE2LCBMLmNhbm5vblkgLSAxNiwgJ2NvbmZldHRpX3JlY3QnLCB7XG4gICAgICBzcGVlZDogeyBtaW46IDI4MCwgbWF4OiA2MjAgfSxcbiAgICAgIGFuZ2xlOiB7IG1pbjogLTE1OCwgbWF4OiAtMTAyIH0sXG4gICAgICBncmF2aXR5WTogNDIwLFxuICAgICAgcm90YXRlOiB7IG1pbjogMCwgbWF4OiAzNjAgfSxcbiAgICAgIHNjYWxlOiB7IHN0YXJ0OiAxLjAsIGVuZDogMC40IH0sXG4gICAgICBsaWZlc3BhbjogMTkwMCxcbiAgICAgIHRpbnQ6IFJBSU5CT1dfQ09MT1JTLFxuICAgICAgZW1pdHRpbmc6IGZhbHNlLFxuICAgIH0pO1xuICAgIHJpZ2h0RW1pdHRlci5zZXREZXB0aCg5MCk7XG4gICAgcmlnaHRFbWl0dGVyLmV4cGxvZGUoNTUpO1xuXG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDIxMDAsICgpID0+IHtcbiAgICAgIGxlZnRFbWl0dGVyLmRlc3Ryb3koKTtcbiAgICAgIHJpZ2h0RW1pdHRlci5kZXN0cm95KCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNob3dGbG9hdGluZ0Jhbm5lcih0ZXh0OiBzdHJpbmcsIGJnSGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgYmFubmVyWCA9IE1hdGgubWF4KEwud2lkdGggKiAwLjMsIEwuZGl2ZXJ0ZXJYICogMC43OCk7XG4gICAgY29uc3QgYyA9IHRoaXMuYWRkLmNvbnRhaW5lcihiYW5uZXJYLCBMLmh1ZFRvcCArIEwuaHVkSGVpZ2h0ICsgMzYpLnNldERlcHRoKDgwKTtcbiAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCB0ZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogTC5pc0NvbXBhY3QgPyAnMTdweCcgOiAnMjJweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGNvbnN0IHBhZFcgPSBsYWJlbC53aWR0aCArIDM2O1xuICAgIGNvbnN0IHBhZEggPSBsYWJlbC5oZWlnaHQgKyAxNjtcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYmcuZmlsbFN0eWxlKGJnSGV4LCAwLjk2KTtcbiAgICBiZy5maWxsUm91bmRlZFJlY3QoLXBhZFcgLyAyLCAtcGFkSCAvIDIsIHBhZFcsIHBhZEgsIDE0KTtcbiAgICBiZy5saW5lU3R5bGUoMywgMHhmZmZmZmYsIDAuOTUpO1xuICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC1wYWRXIC8gMiwgLXBhZEggLyAyLCBwYWRXLCBwYWRILCAxNCk7XG5cbiAgICBjLmFkZChbYmcsIGxhYmVsXSk7XG4gICAgYy5zZXRTY2FsZSgwLjcpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBjLFxuICAgICAgc2NhbGVYOiAxLFxuICAgICAgc2NhbGVZOiAxLFxuICAgICAgZHVyYXRpb246IDE4MCxcbiAgICAgIGVhc2U6ICdCYWNrLk91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogYyxcbiAgICAgICAgICB5OiBjLnkgLSAyNCxcbiAgICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgICBkZWxheTogMTA1MCxcbiAgICAgICAgICBkdXJhdGlvbjogMzgwLFxuICAgICAgICAgIG9uQ29tcGxldGU6ICgpID0+IGMuZGVzdHJveSgpLFxuICAgICAgICB9KTtcbiAgICAgIH0sXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdUZXh0KFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdGV4dDogc3RyaW5nLFxuICAgIGNvbG9yOiBzdHJpbmcsXG4gICAgZm9udFNpemU6IHN0cmluZyxcbiAgICBkdXJhdGlvbjogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCB0ZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZSxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHN0cm9rZTogJyNmZmZhZjAnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoNzUpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHR4dCxcbiAgICAgIHk6IHkgLSA0MixcbiAgICAgIGFscGhhOiB7IGZyb206IDEsIHRvOiAwLCBkZWxheTogZHVyYXRpb24gKiAwLjU1IH0sXG4gICAgICBkdXJhdGlvbixcbiAgICAgIGVhc2U6ICdDdWJpYy5PdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gdHh0LmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUaXRsZU92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkucmVtb3ZlQWxsKHRydWUpO1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBjeCA9IEwud2lkdGggKiAwLjU7XG4gICAgY29uc3QgY3kgPSBMLmhlaWdodCAqIDAuNTtcblxuICAgIC8vIFNvZnQgdHJhbnNsdWNlbnQgYmFja2Ryb3Agc28gdGhlIGxpdmUgYW5pbWF0ZWQgZmFjdG9yeSBzaGluZXMgdGhyb3VnaFxuICAgIGNvbnN0IGRpbSA9IHRoaXMuYWRkLnJlY3RhbmdsZShjeCwgY3ksIEwud2lkdGgsIEwuaGVpZ2h0LCAweDFkMmIyOCwgMC40Mik7XG4gICAgZGltLnNldEludGVyYWN0aXZlKCk7XG5cbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKEwud2lkdGggLSAzMiwgTC5pc0NvbXBhY3QgPyA1MDAgOiA1ODApO1xuICAgIGNvbnN0IGNhcmRIID0gTWF0aC5taW4oTC5oZWlnaHQgLSAyOCwgTC5pc0NvbXBhY3QgPyAzMTAgOiAzOTUpO1xuXG4gICAgY29uc3QgY2FyZCA9IHRoaXMuYWRkLmNvbnRhaW5lcihjeCwgY3kpO1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiZy5maWxsU3R5bGUoMHgxZjJkMmEsIDAuMjUpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtY2FyZFcgLyAyICsgNiwgLWNhcmRIIC8gMiArIDgsIGNhcmRXLCBjYXJkSCwgMjQpO1xuICAgIGJnLmZpbGxTdHlsZSgweGZmZmFmMCwgMC45OCk7XG4gICAgYmcuZmlsbFJvdW5kZWRSZWN0KC1jYXJkVyAvIDIsIC1jYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMjQpO1xuICAgIGJnLmxpbmVTdHlsZSg0LCAweGM3YTc2YywgMSk7XG4gICAgYmcuc3Ryb2tlUm91bmRlZFJlY3QoLWNhcmRXIC8gMiwgLWNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAyNCk7XG5cbiAgICAvLyBJbm5lciBkYXNoZWQgYmx1ZXByaW50IHRyaW1cbiAgICBiZy5saW5lU3R5bGUoMiwgMHg0ZGI2YWMsIDAuNDUpO1xuICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC1jYXJkVyAvIDIgKyAxMiwgLWNhcmRIIC8gMiArIDEyLCBjYXJkVyAtIDI0LCBjYXJkSCAtIDI0LCAxNik7XG5cbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtY2FyZEggKiAwLjMxLCAnUExVUkFMSVpBVElPTiBGT1VORFJZJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IEwuaXNDb21wYWN0ID8gJzMycHgnIDogJzQ0cHgnLFxuICAgICAgICBjb2xvcjogJyMyNTM1MzInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHN1YnRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICAwLFxuICAgICAgICAtY2FyZEggKiAwLjE0LFxuICAgICAgICAnU3RlZXIgZWFjaCBzaW5ndWxhciBub3VuIGludG8gdGhlIHJpZ2h0IGNsb25pbmcgZm9yZ2UhJyxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IEwuaXNDb21wYWN0ID8gJzE1cHgnIDogJzE4cHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzRhNjI1YycsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiBjYXJkVyAtIDU2IH0sXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIDUgY29sb3JmdWwgcnVsZSBwcmV2aWV3IHBpbGxzXG4gICAgY29uc3QgcGlsbFJvdyA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCBjYXJkSCAqIDAuMDMpO1xuICAgIGNvbnN0IHBpbGxXID0gTWF0aC5mbG9vcigoY2FyZFcgLSA2NCkgLyA1KSAtIDY7XG4gICAgY29uc3QgcGlsbEggPSBMLmlzQ29tcGFjdCA/IDQ2IDogNTY7XG4gICAgR0FURVMuZm9yRWFjaCgoZ2F0ZSwgaSkgPT4ge1xuICAgICAgY29uc3QgcHggPSAoaSAtIDIpICogKHBpbGxXICsgNik7XG4gICAgICBjb25zdCBwQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgcEJnLmZpbGxTdHlsZShnYXRlLmFjY2VudEhleCwgMC4xOCk7XG4gICAgICBwQmcuZmlsbFJvdW5kZWRSZWN0KHB4IC0gcGlsbFcgLyAyLCAtcGlsbEggLyAyLCBwaWxsVywgcGlsbEgsIDEwKTtcbiAgICAgIHBCZy5saW5lU3R5bGUoMiwgZ2F0ZS5hY2NlbnRIZXgsIDEpO1xuICAgICAgcEJnLnN0cm9rZVJvdW5kZWRSZWN0KHB4IC0gcGlsbFcgLyAyLCAtcGlsbEggLyAyLCBwaWxsVywgcGlsbEgsIDEwKTtcblxuICAgICAgY29uc3QgcFRpdGxlID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQocHgsIC1waWxsSCAqIDAuMTcsIGdhdGUudGl0bGUsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogTC5pc0NvbXBhY3QgPyAnMTZweCcgOiAnMTlweCcsXG4gICAgICAgICAgY29sb3I6IGdhdGUuZGFya0NzcyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgY29uc3QgcFN1YiA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHB4LCBwaWxsSCAqIDAuMjIsIGdhdGUuc3VidGl0bGUsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBMLmlzQ29tcGFjdCA/ICcxMHB4JyA6ICcxMXB4JyxcbiAgICAgICAgICBjb2xvcjogJyMzYzRmNGEnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIHBpbGxSb3cuYWRkKFtwQmcsIHBUaXRsZSwgcFN1Yl0pO1xuICAgIH0pO1xuXG4gICAgLy8gUHJpbWFyeSBTdGFydCBDVEEgYnV0dG9uXG4gICAgY29uc3QgYnRuVyA9IEwuaXNDb21wYWN0ID8gMjEwIDogMjUwO1xuICAgIGNvbnN0IGJ0bkggPSBMLmlzQ29tcGFjdCA/IDUwIDogNjA7XG4gICAgY29uc3Qgc3RhcnRCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoMCwgY2FyZEggKiAwLjMxKTtcbiAgICBjb25zdCBzdGFydEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBzdGFydEJnLmZpbGxTdHlsZSgweDJkOGE3ZSwgMSk7XG4gICAgc3RhcnRCZy5maWxsUm91bmRlZFJlY3QoLWJ0blcgLyAyLCAtYnRuSCAvIDIgKyA0LCBidG5XLCBidG5ILCAxNik7XG4gICAgc3RhcnRCZy5maWxsU3R5bGUoMHg0ZGI2YWMsIDEpO1xuICAgIHN0YXJ0QmcuZmlsbFJvdW5kZWRSZWN0KC1idG5XIC8gMiwgLWJ0bkggLyAyLCBidG5XLCBidG5ILCAxNik7XG4gICAgc3RhcnRCZy5saW5lU3R5bGUoMywgMHhmZmZmZmYsIDAuOSk7XG4gICAgc3RhcnRCZy5zdHJva2VSb3VuZGVkUmVjdCgtYnRuVyAvIDIsIC1idG5IIC8gMiwgYnRuVywgYnRuSCwgMTYpO1xuXG4gICAgY29uc3Qgc3RhcnRMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU1RBUlQgU0hJRlQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogTC5pc0NvbXBhY3QgPyAnMjJweCcgOiAnMjZweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgc3RhcnRCdG4uYWRkKFtzdGFydEJnLCBzdGFydExhYmVsXSk7XG4gICAgc3RhcnRCdG4uc2V0SW50ZXJhY3RpdmUoXG4gICAgICBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC1idG5XIC8gMiwgLWJ0bkggLyAyLCBidG5XLCBidG5IKSxcbiAgICAgIFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWluc1xuICAgICk7XG4gICAgaWYgKHN0YXJ0QnRuLmlucHV0KSBzdGFydEJ0bi5pbnB1dC5jdXJzb3IgPSAncG9pbnRlcic7XG4gICAgc3RhcnRCdG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy5zdGFydE5ld0dhbWUoKSk7XG5cbiAgICAvLyBBbHNvIGFsbG93IHRhcHBpbmcgYW55d2hlcmUgb24gYmFja2Ryb3AgdG8gc3RhcnQgcXVpY2tseSBvbiBtb2JpbGVcbiAgICBkaW0ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy5zdGFydE5ld0dhbWUoKSk7XG5cbiAgICBjYXJkLmFkZChbYmcsIHRpdGxlLCBzdWJ0aXRsZSwgcGlsbFJvdywgc3RhcnRCdG5dKTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGQoW2RpbSwgY2FyZF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFN1bW1hcnlPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkucmVtb3ZlQWxsKHRydWUpO1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBjeCA9IEwud2lkdGggKiAwLjU7XG4gICAgY29uc3QgY3kgPSBMLmhlaWdodCAqIDAuNTtcblxuICAgIGNvbnN0IGRpbSA9IHRoaXMuYWRkLnJlY3RhbmdsZShjeCwgY3ksIEwud2lkdGgsIEwuaGVpZ2h0LCAweDFkMmIyOCwgMC40NSk7XG4gICAgZGltLnNldEludGVyYWN0aXZlKCk7XG5cbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKEwud2lkdGggLSAzNiwgTC5pc0NvbXBhY3QgPyA0NTAgOiA1MTApO1xuICAgIGNvbnN0IGNhcmRIID0gTWF0aC5taW4oTC5oZWlnaHQgLSAyOCwgTC5pc0NvbXBhY3QgPyAyOTAgOiAzNjApO1xuXG4gICAgY29uc3QgY2FyZCA9IHRoaXMuYWRkLmNvbnRhaW5lcihjeCwgY3kpO1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiZy5maWxsU3R5bGUoMHhmZmZhZjAsIDAuOTgpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtY2FyZFcgLyAyLCAtY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDI0KTtcbiAgICBiZy5saW5lU3R5bGUoNCwgMHhmNGI5NDIsIDEpO1xuICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC1jYXJkVyAvIDIsIC1jYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMjQpO1xuXG4gICAgY29uc3QgYWNjdXJhY3kgPVxuICAgICAgdGhpcy5iYXRjaEF0dGVtcHRzID4gMFxuICAgICAgICA/IE1hdGgucm91bmQoKHRoaXMuYmF0Y2hUb3RhbCAvIHRoaXMuYmF0Y2hBdHRlbXB0cykgKiAxMDApXG4gICAgICAgIDogMTAwO1xuXG4gICAgY29uc3QgaGVhZGVyID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC1jYXJkSCAqIDAuMzQsIGBTSElGVCAke3RoaXMuc2hpZnROdW1iZXJ9IENPTVBMRVRFIWAsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBMLmlzQ29tcGFjdCA/ICcyOHB4JyA6ICczNnB4JyxcbiAgICAgICAgY29sb3I6ICcjMjYzODM0JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzdGF0c1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIDAsXG4gICAgICAgIC1jYXJkSCAqIDAuMDQsXG4gICAgICAgIGBBY2N1cmFjeTogJHthY2N1cmFjeX0lXFxuRmlyc3QtVHJ5IFNvcnRzOiAke3RoaXMuYmF0Y2hDb3JyZWN0Rmlyc3RUcnl9IC8gJHt0aGlzLmJhdGNoVG90YWx9XFxuQmVzdCBTdHJlYWs6IHgke3RoaXMuYmVzdFN0cmVha30gICBcdTAwQjcgICBTY29yZTogJHt0aGlzLnNjb3JlfWAsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBMLmlzQ29tcGFjdCA/ICcxNnB4JyA6ICcyMHB4JyxcbiAgICAgICAgICBjb2xvcjogJyMzYzUyNGMnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgICBsaW5lU3BhY2luZzogTC5pc0NvbXBhY3QgPyA2IDogMTAsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIE5leHQgU2hpZnQgQ1RBXG4gICAgY29uc3QgbmV4dEJ0blcgPSBMLmlzQ29tcGFjdCA/IDE4NSA6IDIyMDtcbiAgICBjb25zdCBuZXh0QnRuSCA9IEwuaXNDb21wYWN0ID8gNDggOiA1NjtcbiAgICBjb25zdCBuZXh0QnRuID0gdGhpcy5hZGQuY29udGFpbmVyKEwuaXNDb21wYWN0ID8gLTY4IDogLTg0LCBjYXJkSCAqIDAuMzEpO1xuICAgIGNvbnN0IG5leHRCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgbmV4dEJnLmZpbGxTdHlsZSgweDRkYjZhYywgMSk7XG4gICAgbmV4dEJnLmZpbGxSb3VuZGVkUmVjdCgtbmV4dEJ0blcgLyAyLCAtbmV4dEJ0bkggLyAyLCBuZXh0QnRuVywgbmV4dEJ0bkgsIDE0KTtcbiAgICBuZXh0QmcubGluZVN0eWxlKDMsIDB4ZmZmZmZmLCAwLjkpO1xuICAgIG5leHRCZy5zdHJva2VSb3VuZGVkUmVjdCgtbmV4dEJ0blcgLyAyLCAtbmV4dEJ0bkggLyAyLCBuZXh0QnRuVywgbmV4dEJ0bkgsIDE0KTtcbiAgICBjb25zdCBuZXh0TGJsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdORVhUIFNISUZUIFx1MjE5MicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBMLmlzQ29tcGFjdCA/ICcxOXB4JyA6ICcyMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgbmV4dEJ0bi5hZGQoW25leHRCZywgbmV4dExibF0pO1xuICAgIG5leHRCdG4uc2V0SW50ZXJhY3RpdmUoXG4gICAgICBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC1uZXh0QnRuVyAvIDIsIC1uZXh0QnRuSCAvIDIsIG5leHRCdG5XLCBuZXh0QnRuSCksXG4gICAgICBQaGFzZXIuR2VvbS5SZWN0YW5nbGUuQ29udGFpbnNcbiAgICApO1xuICAgIGlmIChuZXh0QnRuLmlucHV0KSBuZXh0QnRuLmlucHV0LmN1cnNvciA9ICdwb2ludGVyJztcbiAgICBuZXh0QnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGZvdW5kcnlBdWRpby5wbGF5VWlDbGljaygpO1xuICAgICAgdGhpcy5zdGFydFNoaWZ0KHRoaXMuc2hpZnROdW1iZXIgKyAxKTtcbiAgICB9KTtcblxuICAgIC8vIFJlcGxheSBTaGlmdCBidXR0b25cbiAgICBjb25zdCByZXBCdG5XID0gTC5pc0NvbXBhY3QgPyAxMjAgOiAxNDA7XG4gICAgY29uc3QgcmVwQnRuID0gdGhpcy5hZGQuY29udGFpbmVyKEwuaXNDb21wYWN0ID8gMTA1IDogMTIyLCBjYXJkSCAqIDAuMzEpO1xuICAgIGNvbnN0IHJlcEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICByZXBCZy5maWxsU3R5bGUoMHhmNGI5NDIsIDEpO1xuICAgIHJlcEJnLmZpbGxSb3VuZGVkUmVjdCgtcmVwQnRuVyAvIDIsIC1uZXh0QnRuSCAvIDIsIHJlcEJ0blcsIG5leHRCdG5ILCAxNCk7XG4gICAgY29uc3QgcmVwTGJsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdSRVBMQVknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogTC5pc0NvbXBhY3QgPyAnMThweCcgOiAnMjBweCcsXG4gICAgICAgIGNvbG9yOiAnIzJjMzUzOScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHJlcEJ0bi5hZGQoW3JlcEJnLCByZXBMYmxdKTtcbiAgICByZXBCdG4uc2V0SW50ZXJhY3RpdmUoXG4gICAgICBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC1yZXBCdG5XIC8gMiwgLW5leHRCdG5IIC8gMiwgcmVwQnRuVywgbmV4dEJ0bkgpLFxuICAgICAgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zXG4gICAgKTtcbiAgICBpZiAocmVwQnRuLmlucHV0KSByZXBCdG4uaW5wdXQuY3Vyc29yID0gJ3BvaW50ZXInO1xuICAgIHJlcEJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBmb3VuZHJ5QXVkaW8ucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuc3RhcnRTaGlmdCh0aGlzLnNoaWZ0TnVtYmVyKTtcbiAgICB9KTtcblxuICAgIGNhcmQuYWRkKFtiZywgaGVhZGVyLCBzdGF0c1RleHQsIG5leHRCdG4sIHJlcEJ0bl0pO1xuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkuYWRkKFtkaW0sIGNhcmRdKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWluKGRlbHRhLCA1MCk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihjbGFtcGVkTXMpO1xuICAgIHRoaXMucG9sbEhhcmR3YXJlR2FtZXBhZCgpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0TXM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGR0ID0gZHRNcyAvIDEwMDA7XG5cbiAgICAvLyBBbmltYXRlIGNvbnZleW9yIHJvbGxlcnMgYW5kIGdsb3dpbmcgY2h1dGUgZW5lcmd5IGV2ZW4gb24gdGl0bGUgc2NyZWVuIVxuICAgIGNvbnN0IHNwZWVkID0gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyA/IHRoaXMuc2hpZnRDb25maWcuYmVsdFNwZWVkIDogNDg7XG4gICAgdGhpcy5iZWx0U2Nyb2xsICs9IHNwZWVkICogZHQ7XG4gICAgdGhpcy5lbmVyZ3lGbG93ID0gKHRoaXMuZW5lcmd5RmxvdyArIGR0ICogMC45NSkgJSAxO1xuXG4gICAgLy8gRGVjYXkgZ2F0ZSBnbG93IHB1bHNlc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5nYXRlVmlzdWFscy5sZW5ndGg7IGkrKykge1xuICAgICAgaWYgKHRoaXMuZ2F0ZVZpc3VhbHNbaV0ucHVsc2UgPiAwKSB7XG4gICAgICAgIHRoaXMuZ2F0ZVZpc3VhbHNbaV0ucHVsc2UgPSBNYXRoLm1heCgwLCB0aGlzLmdhdGVWaXN1YWxzW2ldLnB1bHNlIC0gZHQgKiAyLjQpO1xuICAgICAgICB0aGlzLnJlZHJhd0dhdGVCdXR0b24oaSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnRpdGxlRGVtb1RpbWVyICs9IGR0TXM7XG4gICAgICBpZiAodGhpcy50aXRsZURlbW9UaW1lciA+PSAxODAwKSB7XG4gICAgICAgIHRoaXMudGl0bGVEZW1vVGltZXIgPSAwO1xuICAgICAgICB0aGlzLnNlbGVjdEdhdGUoKHRoaXMuc2VsZWN0ZWRHYXRlSW5kZXggKyAxKSAlIEdBVEVTLmxlbmd0aCwgZmFsc2UpO1xuICAgICAgfVxuICAgICAgdGhpcy5kcmF3QmVsdEFuZFRyYWNrcygpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuZHJhd0JlbHRBbmRUcmFja3MoKTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAvLyBTdWJ0bGUgY29udmV5b3IgYXVkaW8gdGlja1xuICAgIHRoaXMudGlja0FjY3VtICs9IGR0TXM7XG4gICAgaWYgKHRoaXMudGlja0FjY3VtID49IDYyMCkge1xuICAgICAgdGhpcy50aWNrQWNjdW0gPSAwO1xuICAgICAgaWYgKHRoaXMuY3JhdGVzLnNvbWUoKGMpID0+IGMuc3RhdGUgPT09ICdiZWx0JykpIHtcbiAgICAgICAgZm91bmRyeUF1ZGlvLnBsYXlDb252ZXlvclRpY2soKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTcGF3biBpbmNvbWluZyBjcmF0ZXNcbiAgICB0aGlzLnNwYXduVGltZXJNcyAtPSBkdE1zO1xuICAgIGNvbnN0IGFjdGl2ZUNvdW50ID0gdGhpcy5jcmF0ZXMubGVuZ3RoO1xuICAgIGlmICh0aGlzLnNwYXduVGltZXJNcyA8PSAwICYmIHRoaXMud29yZFF1ZXVlLmxlbmd0aCA+IDAgJiYgYWN0aXZlQ291bnQgPCAzKSB7XG4gICAgICB0aGlzLnNwYXduTmV4dENyYXRlKCk7XG4gICAgICB0aGlzLnNwYXduVGltZXJNcyA9IHRoaXMuc2hpZnRDb25maWcuc3Bhd25JbnRlcnZhbE1zO1xuICAgIH0gZWxzZSBpZiAoYWN0aXZlQ291bnQgPT09IDAgJiYgdGhpcy53b3JkUXVldWUubGVuZ3RoID4gMCAmJiB0aGlzLnNwYXduVGltZXJNcyA+IDQ1MCkge1xuICAgICAgLy8gS2VlcCBwYWNlIHNuYXBweSB3aGVuIGJlbHQgaXMgZW1wdHlcbiAgICAgIHRoaXMuc3Bhd25UaW1lck1zID0gNDUwO1xuICAgIH1cblxuICAgIC8vIFNwYXduIHBlcmlvZGljIGp1bWJsZWQgbWVtbyBzbGlwc1xuICAgIHRoaXMubWVtb1RpbWVyTXMgLT0gZHRNcztcbiAgICBpZiAodGhpcy5tZW1vVGltZXJNcyA8PSAwICYmIHRoaXMuY3JhdGVzLmxlbmd0aCA+IDApIHtcbiAgICAgIHRoaXMuc3Bhd25NZW1vU2xpcCgpO1xuICAgICAgdGhpcy5tZW1vVGltZXJNcyA9IHRoaXMuc2hpZnRDb25maWcubWVtb0ludGVydmFsTXM7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGNyYXRlc1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBmb3IgKGNvbnN0IGNyYXRlIG9mIHRoaXMuY3JhdGVzLnNsaWNlKCkpIHtcbiAgICAgIGNyYXRlLndvYmJsZVBoYXNlICs9IGR0ICogNjtcblxuICAgICAgaWYgKGNyYXRlLnN0YXRlID09PSAnYmVsdCcpIHtcbiAgICAgICAgLy8gUHJldmVudCBjcmF0ZXMgZnJvbSBidW1waW5nIGludG8gZWFjaCBvdGhlciBvbiB0aGUgYmVsdFxuICAgICAgICBsZXQgYmxvY2tlZCA9IGZhbHNlO1xuICAgICAgICBjb25zdCBtaW5HYXAgPSBMLmNyYXRlV2lkdGggKiAxLjA2O1xuICAgICAgICBmb3IgKGNvbnN0IG90aGVyIG9mIHRoaXMuY3JhdGVzKSB7XG4gICAgICAgICAgaWYgKFxuICAgICAgICAgICAgb3RoZXIgIT09IGNyYXRlICYmXG4gICAgICAgICAgICBvdGhlci5zdGF0ZSA9PT0gJ2JlbHQnICYmXG4gICAgICAgICAgICBvdGhlci5jb250YWluZXIueCA+IGNyYXRlLmNvbnRhaW5lci54ICYmXG4gICAgICAgICAgICBvdGhlci5jb250YWluZXIueCAtIGNyYXRlLmNvbnRhaW5lci54IDwgbWluR2FwXG4gICAgICAgICAgKSB7XG4gICAgICAgICAgICBibG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBpZiAoIWJsb2NrZWQpIHtcbiAgICAgICAgICBjcmF0ZS5jb250YWluZXIueCArPSB0aGlzLnNoaWZ0Q29uZmlnLmJlbHRTcGVlZCAqIGR0O1xuICAgICAgICB9XG4gICAgICAgIGNyYXRlLmNvbnRhaW5lci55ID0gTC5iZWx0WSArIE1hdGguc2luKGNyYXRlLndvYmJsZVBoYXNlKSAqIDEuNDtcblxuICAgICAgICBpZiAoY3JhdGUuY29udGFpbmVyLnggPj0gTC5kaXZlcnRlclgpIHtcbiAgICAgICAgICB0aGlzLnJvdXRlQ3JhdGVUb0dhdGUoY3JhdGUsIHRoaXMuc2VsZWN0ZWRHYXRlSW5kZXgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGNyYXRlLnN0YXRlID09PSAncm91dGVkJykge1xuICAgICAgICBjb25zdCBnbCA9IEwuZ2F0ZXNbY3JhdGUudGFyZ2V0R2F0ZUluZGV4XTtcbiAgICAgICAgY3JhdGUucm91dGVQcm9ncmVzcyArPSBkdCAqIDMuMTtcbiAgICAgICAgY29uc3QgdCA9IFBoYXNlci5NYXRoLkNsYW1wKGNyYXRlLnJvdXRlUHJvZ3Jlc3MsIDAsIDEpO1xuICAgICAgICBjb25zdCBlYXNlZCA9IDEgLSBNYXRoLnBvdygxIC0gdCwgMik7XG4gICAgICAgIGNyYXRlLmNvbnRhaW5lci54ID0gUGhhc2VyLk1hdGguTGluZWFyKGNyYXRlLnJvdXRlU3RhcnRYLCBnbC5lbnRyeVgsIGVhc2VkKTtcbiAgICAgICAgY3JhdGUuY29udGFpbmVyLnkgPSBQaGFzZXIuTWF0aC5MaW5lYXIoY3JhdGUucm91dGVTdGFydFksIGdsLnksIGVhc2VkKTtcbiAgICAgICAgY3JhdGUuY29udGFpbmVyLnNldFNjYWxlKDEgLSB0ICogMC4xMik7XG5cbiAgICAgICAgaWYgKHQgPj0gMSkge1xuICAgICAgICAgIHRoaXMucmVzb2x2ZUNyYXRlQXRHYXRlKGNyYXRlKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChjcmF0ZS5zdGF0ZSA9PT0gJ3JlcGFpcicpIHtcbiAgICAgICAgY3JhdGUucmVwYWlyUHJvZ3Jlc3MgKz0gZHQgKiAxLjM1O1xuICAgICAgICBjb25zdCB0ID0gUGhhc2VyLk1hdGguQ2xhbXAoY3JhdGUucmVwYWlyUHJvZ3Jlc3MsIDAsIDEpO1xuICAgICAgICBjb25zdCBhcmNIZWlnaHQgPSBMLmlzQ29tcGFjdCA/IDcwIDogMTE1O1xuICAgICAgICBjcmF0ZS5jb250YWluZXIueCA9IFBoYXNlci5NYXRoLkxpbmVhcihjcmF0ZS5yZXBhaXJTdGFydFgsIGNyYXRlLnJlcGFpckVuZFgsIHQpO1xuICAgICAgICBjcmF0ZS5jb250YWluZXIueSA9XG4gICAgICAgICAgUGhhc2VyLk1hdGguTGluZWFyKGNyYXRlLnJlcGFpclN0YXJ0WSwgY3JhdGUucmVwYWlyRW5kWSwgdCkgLVxuICAgICAgICAgIE1hdGguc2luKHQgKiBNYXRoLlBJKSAqIGFyY0hlaWdodDtcbiAgICAgICAgY3JhdGUuY29udGFpbmVyLnNldFJvdGF0aW9uKE1hdGguc2luKHQgKiBNYXRoLlBJICogMikgKiAwLjIyKTtcblxuICAgICAgICBpZiAodCA+PSAxKSB7XG4gICAgICAgICAgY3JhdGUuc3RhdGUgPSAnYmVsdCc7XG4gICAgICAgICAgY3JhdGUuY29udGFpbmVyLnNldFJvdGF0aW9uKDApO1xuICAgICAgICAgIGNyYXRlLmNvbnRhaW5lci5zZXRTY2FsZSgxKTtcbiAgICAgICAgICBjcmF0ZS5jb250YWluZXIueSA9IEwuYmVsdFk7XG4gICAgICAgICAgLy8gSGlkZSBzaWxseSBzdGFtcCBvbmNlIGJhY2sgb24gdGhlIGJlbHQgc28gdGhlIHBsYXllciBmb2N1c2VzIG9uIGZpeGluZyB0aGUgcmVhbCBzaW5ndWxhciBub3VuXG4gICAgICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDY1MCwgKCkgPT4ge1xuICAgICAgICAgICAgaWYgKGNyYXRlLnNpbGx5QmFkZ2UgJiYgY3JhdGUuc2lsbHlCYWRnZS5zY2VuZSkge1xuICAgICAgICAgICAgICBjcmF0ZS5zaWxseUJhZGdlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGZhbGxpbmcganVtYmxlZCBtZW1vIHNsaXBzXG4gICAgZm9yIChjb25zdCBtZW1vIG9mIHRoaXMubWVtb3Muc2xpY2UoKSkge1xuICAgICAgbWVtby5hZ2VNcyArPSBkdE1zO1xuICAgICAgbWVtby5zd2F5UGhhc2UgKz0gZHQgKiAzLjI7XG5cbiAgICAgIGlmIChtZW1vLmFnZU1zIDwgOTUwKSB7XG4gICAgICAgIGNvbnN0IHQgPSBtZW1vLmFnZU1zIC8gOTUwO1xuICAgICAgICBjb25zdCBlYXNlZCA9IDEgLSBNYXRoLnBvdygxIC0gdCwgMyk7XG4gICAgICAgIG1lbW8uY29udGFpbmVyLnkgPSBQaGFzZXIuTWF0aC5MaW5lYXIoLTkwLCBtZW1vLnRhcmdldFksIGVhc2VkKTtcbiAgICAgICAgbWVtby5jb250YWluZXIueCA9IG1lbW8udGFyZ2V0WCArIE1hdGguc2luKG1lbW8uc3dheVBoYXNlKSAqIDE0ICogKDEgLSB0KTtcbiAgICAgIH0gZWxzZSBpZiAobWVtby5hZ2VNcyA+IG1lbW8ubGlmZU1zIC0gNzAwKSB7XG4gICAgICAgIGNvbnN0IGZhZGVUID0gKG1lbW8uYWdlTXMgLSAobWVtby5saWZlTXMgLSA3MDApKSAvIDcwMDtcbiAgICAgICAgbWVtby5jb250YWluZXIuYWxwaGEgPSBNYXRoLm1heCgwLCAxIC0gZmFkZVQpO1xuICAgICAgICBtZW1vLmNvbnRhaW5lci55ICs9IGR0ICogNDU7XG4gICAgICB9XG5cbiAgICAgIGlmIChtZW1vLmFnZU1zID49IG1lbW8ubGlmZU1zKSB7XG4gICAgICAgIG1lbW8uY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5tZW1vcyA9IHRoaXMubWVtb3MuZmlsdGVyKChtKSA9PiBtICE9PSBtZW1vKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBvbGxIYXJkd2FyZUdhbWVwYWQoKTogdm9pZCB7XG4gICAgaWYgKHR5cGVvZiBuYXZpZ2F0b3IgPT09ICd1bmRlZmluZWQnIHx8ICFuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCk7XG4gICAgY29uc3QgcGFkID0gcGFkcyAmJiBwYWRzWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICBjb25zdCBwcmVzc2VkID0gcGFkLmJ1dHRvbnMubWFwKChiKSA9PiBCb29sZWFuKGIgJiYgYi5wcmVzc2VkKSk7XG4gICAgY29uc3QganVzdFByZXNzZWQgPSAoaWR4OiBudW1iZXIpID0+IHByZXNzZWRbaWR4XSAmJiAhdGhpcy5wcmV2R2FtZXBhZEJ1dHRvbnNbaWR4XTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAoanVzdFByZXNzZWQoMCkgfHwganVzdFByZXNzZWQoOSkpKSB7XG4gICAgICB0aGlzLnN0YXJ0TmV3R2FtZSgpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdzdW1tYXJ5JyAmJiAoanVzdFByZXNzZWQoMCkgfHwganVzdFByZXNzZWQoOSkpKSB7XG4gICAgICB0aGlzLnN0YXJ0U2hpZnQodGhpcy5zaGlmdE51bWJlciArIDEpO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgY29uc3QgYXhpc1kgPSBwYWQuYXhlc1sxXSB8fCAwO1xuICAgICAgaWYgKGp1c3RQcmVzc2VkKDEyKSB8fCAoYXhpc1kgPCAtMC42ICYmIHRoaXMucHJldkdhbWVwYWRBeGlzWSA+PSAtMC42KSkge1xuICAgICAgICB0aGlzLnNlbGVjdEdhdGUoKHRoaXMuc2VsZWN0ZWRHYXRlSW5kZXggKyBHQVRFUy5sZW5ndGggLSAxKSAlIEdBVEVTLmxlbmd0aCwgdHJ1ZSk7XG4gICAgICB9IGVsc2UgaWYgKGp1c3RQcmVzc2VkKDEzKSB8fCAoYXhpc1kgPiAwLjYgJiYgdGhpcy5wcmV2R2FtZXBhZEF4aXNZIDw9IDAuNikpIHtcbiAgICAgICAgdGhpcy5zZWxlY3RHYXRlKCh0aGlzLnNlbGVjdGVkR2F0ZUluZGV4ICsgMSkgJSBHQVRFUy5sZW5ndGgsIHRydWUpO1xuICAgICAgfVxuICAgICAgaWYgKGp1c3RQcmVzc2VkKDApKSB7XG4gICAgICAgIGlmICh0aGlzLm1lbW9zLmxlbmd0aCA+IDApIHRoaXMuc3dhdE1lbW8odGhpcy5tZW1vc1swXSk7XG4gICAgICAgIGVsc2UgdGhpcy5mYXN0Um91dGVMZWFkQ3JhdGUoKTtcbiAgICAgIH1cbiAgICAgIHRoaXMucHJldkdhbWVwYWRBeGlzWSA9IGF4aXNZO1xuICAgIH1cblxuICAgIHRoaXMucHJldkdhbWVwYWRCdXR0b25zID0gcHJlc3NlZDtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IGFjdGl2ZUNyYXRlczogQWN0aXZlQ3JhdGVTbmFwc2hvdFtdID0gdGhpcy5jcmF0ZXMubWFwKChjKSA9PiAoe1xuICAgICAgaWQ6IGMuaWQsXG4gICAgICBzaW5ndWxhcjogYy5lbnRyeS5zaW5ndWxhcixcbiAgICAgIHBsdXJhbDogYy5lbnRyeS5wbHVyYWwsXG4gICAgICBydWxlOiBjLmVudHJ5LnJ1bGUsXG4gICAgICB4OiBNYXRoLnJvdW5kKGMuY29udGFpbmVyLngpLFxuICAgICAgeTogTWF0aC5yb3VuZChjLmNvbnRhaW5lci55KSxcbiAgICAgIHN0YXRlOiBjLnN0YXRlLFxuICAgICAgbmVlZHNSZXBhaXI6IGMubmVlZHNSZXBhaXIsXG4gICAgfSkpO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGhpZ2hTY29yZTogdGhpcy5oaWdoU2NvcmUsXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIHN0cmVhazogdGhpcy5zdHJlYWssXG4gICAgICBiZXN0U3RyZWFrOiB0aGlzLmJlc3RTdHJlYWssXG4gICAgICBzaGlmdDogdGhpcy5zaGlmdE51bWJlcixcbiAgICAgIGJhdGNoRG9uZTogdGhpcy5iYXRjaERvbmUsXG4gICAgICBiYXRjaFRvdGFsOiB0aGlzLmJhdGNoVG90YWwsXG4gICAgICBiYXRjaENvcnJlY3RGaXJzdFRyeTogdGhpcy5iYXRjaENvcnJlY3RGaXJzdFRyeSxcbiAgICAgIGJhdGNoQXR0ZW1wdHM6IHRoaXMuYmF0Y2hBdHRlbXB0cyxcbiAgICAgIHNlbGVjdGVkR2F0ZTogR0FURVNbdGhpcy5zZWxlY3RlZEdhdGVJbmRleF0uaWQsXG4gICAgICBhY3RpdmVDcmF0ZXMsXG4gICAgICBhY3RpdmVNZW1vczogdGhpcy5tZW1vcy5sZW5ndGgsXG4gICAgICBtdXRlZDogZm91bmRyeUF1ZGlvLmlzTXV0ZWQoKSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBzZWxlY3RlZEdhdGU6IEdBVEVTW3RoaXMuc2VsZWN0ZWRHYXRlSW5kZXhdLmlkLFxuICAgICAgICBzZWxlY3RlZEdhdGVJbmRleDogdGhpcy5zZWxlY3RlZEdhdGVJbmRleCxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dHYW1lKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICAgICAgcmV0dXJuIHNlbGYuZ2V0U25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHRNcyA9IChzZWNvbmRzICogMTAwMCkgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2VsZi5zdGVwU2ltdWxhdGlvbihkdE1zKTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHNlbGVjdEdhdGUoZ2F0ZTogUnVsZUlkIHwgbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIHNlbGYuc2VsZWN0R2F0ZShnYXRlLCBmYWxzZSk7XG4gICAgICB9LFxuICAgICAgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgICAgICBzZWxmLnN0YXJ0TmV3R2FtZSgpO1xuICAgICAgfSxcbiAgICAgIG5leHRTaGlmdCgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5zdGFydFNoaWZ0KHNlbGYuc2hpZnROdW1iZXIgKyAxKTtcbiAgICAgIH0sXG4gICAgICBzd2F0QWxsTWVtb3MoKTogbnVtYmVyIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuc3dhdEFsbE1lbW9zKCk7XG4gICAgICB9LFxuICAgICAgc3Bhd25NZW1vTm93KCk6IHZvaWQge1xuICAgICAgICBzZWxmLnNwYXduTWVtb1NsaXAoKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEdhdGVDb25maWcsIFJ1bGVJZCwgU2hpZnRDb25maWcsIFdvcmRFbnRyeSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IEdBVEVTOiBHYXRlQ29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogJ3MnLFxuICAgIGluZGV4OiAwLFxuICAgIGtleUxhYmVsOiAnMScsXG4gICAgdGl0bGU6ICctcycsXG4gICAgc3VidGl0bGU6ICdSZWd1bGFyJyxcbiAgICBhY2NlbnRIZXg6IDB4NGRiNmFjLFxuICAgIGFjY2VudENzczogJyM0ZGI2YWMnLFxuICAgIGdsb3dIZXg6IDB4ODBjYmM0LFxuICAgIGRhcmtDc3M6ICcjMWY1YzU1JyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZXMnLFxuICAgIGluZGV4OiAxLFxuICAgIGtleUxhYmVsOiAnMicsXG4gICAgdGl0bGU6ICctZXMnLFxuICAgIHN1YnRpdGxlOiAncyx4LGNoLHNoLHonLFxuICAgIGFjY2VudEhleDogMHhmZjhhNjUsXG4gICAgYWNjZW50Q3NzOiAnI2ZmOGE2NScsXG4gICAgZ2xvd0hleDogMHhmZmFiOTEsXG4gICAgZGFya0NzczogJyM4YTM0MWInLFxuICB9LFxuICB7XG4gICAgaWQ6ICdpZXMnLFxuICAgIGluZGV4OiAyLFxuICAgIGtleUxhYmVsOiAnMycsXG4gICAgdGl0bGU6ICctaWVzJyxcbiAgICBzdWJ0aXRsZTogJ2NvbnMgKyB5JyxcbiAgICBhY2NlbnRIZXg6IDB4NWM5Y2U2LFxuICAgIGFjY2VudENzczogJyM1YzljZTYnLFxuICAgIGdsb3dIZXg6IDB4OTBjYWY5LFxuICAgIGRhcmtDc3M6ICcjMWU0YTdhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAndmVzJyxcbiAgICBpbmRleDogMyxcbiAgICBrZXlMYWJlbDogJzQnLFxuICAgIHRpdGxlOiAnLXZlcycsXG4gICAgc3VidGl0bGU6ICdmIC8gZmUnLFxuICAgIGFjY2VudEhleDogMHhmNGI5NDIsXG4gICAgYWNjZW50Q3NzOiAnI2Y0Yjk0MicsXG4gICAgZ2xvd0hleDogMHhmZmUwODIsXG4gICAgZGFya0NzczogJyM3YTUyMDcnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdpcnJlZ3VsYXInLFxuICAgIGluZGV4OiA0LFxuICAgIGtleUxhYmVsOiAnNScsXG4gICAgdGl0bGU6ICdJUlJFRycsXG4gICAgc3VidGl0bGU6ICdWYXVsdCBcdTI2MDUnLFxuICAgIGFjY2VudEhleDogMHhiMzdmZWIsXG4gICAgYWNjZW50Q3NzOiAnI2IzN2ZlYicsXG4gICAgZ2xvd0hleDogMHhkOWI4ZmYsXG4gICAgZGFya0NzczogJyM0ZjI3N2EnLFxuICAgIGlzSXJyZWd1bGFyOiB0cnVlLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IEdBVEVfQllfSUQ6IFJlY29yZDxSdWxlSWQsIEdhdGVDb25maWc+ID0ge1xuICBzOiBHQVRFU1swXSxcbiAgZXM6IEdBVEVTWzFdLFxuICBpZXM6IEdBVEVTWzJdLFxuICB2ZXM6IEdBVEVTWzNdLFxuICBpcnJlZ3VsYXI6IEdBVEVTWzRdLFxufTtcblxuZXhwb3J0IGNvbnN0IFdPUkRfQkFOSzogV29yZEVudHJ5W10gPSBbXG4gIC8vIDEuIC1zIChSZWd1bGFyKVxuICB7IHNpbmd1bGFyOiAnY2F0JywgcGx1cmFsOiAnY2F0cycsIHJ1bGU6ICdzJywgcnVsZUhpbnQ6ICdSZWd1bGFyIG5vdW4gXHUyMTkyIGFkZCAtcycsIGVuZGluZ0hpZ2hsaWdodDogJ3QnIH0sXG4gIHsgc2luZ3VsYXI6ICdib29rJywgcGx1cmFsOiAnYm9va3MnLCBydWxlOiAncycsIHJ1bGVIaW50OiAnUmVndWxhciBub3VuIFx1MjE5MiBhZGQgLXMnLCBlbmRpbmdIaWdobGlnaHQ6ICdrJyB9LFxuICB7IHNpbmd1bGFyOiAndHJlZScsIHBsdXJhbDogJ3RyZWVzJywgcnVsZTogJ3MnLCBydWxlSGludDogJ1JlZ3VsYXIgbm91biBcdTIxOTIgYWRkIC1zJywgZW5kaW5nSGlnaGxpZ2h0OiAnZScgfSxcbiAgeyBzaW5ndWxhcjogJ3N0YXInLCBwbHVyYWw6ICdzdGFycycsIHJ1bGU6ICdzJywgcnVsZUhpbnQ6ICdSZWd1bGFyIG5vdW4gXHUyMTkyIGFkZCAtcycsIGVuZGluZ0hpZ2hsaWdodDogJ3InIH0sXG4gIHsgc2luZ3VsYXI6ICdjdXAnLCBwbHVyYWw6ICdjdXBzJywgcnVsZTogJ3MnLCBydWxlSGludDogJ1JlZ3VsYXIgbm91biBcdTIxOTIgYWRkIC1zJywgZW5kaW5nSGlnaGxpZ2h0OiAncCcgfSxcbiAgeyBzaW5ndWxhcjogJ2hhdCcsIHBsdXJhbDogJ2hhdHMnLCBydWxlOiAncycsIHJ1bGVIaW50OiAnUmVndWxhciBub3VuIFx1MjE5MiBhZGQgLXMnLCBlbmRpbmdIaWdobGlnaHQ6ICd0JyB9LFxuICB7IHNpbmd1bGFyOiAnbGFtcCcsIHBsdXJhbDogJ2xhbXBzJywgcnVsZTogJ3MnLCBydWxlSGludDogJ1JlZ3VsYXIgbm91biBcdTIxOTIgYWRkIC1zJywgZW5kaW5nSGlnaGxpZ2h0OiAncCcgfSxcbiAgeyBzaW5ndWxhcjogJ2Zyb2cnLCBwbHVyYWw6ICdmcm9ncycsIHJ1bGU6ICdzJywgcnVsZUhpbnQ6ICdSZWd1bGFyIG5vdW4gXHUyMTkyIGFkZCAtcycsIGVuZGluZ0hpZ2hsaWdodDogJ2cnIH0sXG4gIHsgc2luZ3VsYXI6ICdraXRlJywgcGx1cmFsOiAna2l0ZXMnLCBydWxlOiAncycsIHJ1bGVIaW50OiAnUmVndWxhciBub3VuIFx1MjE5MiBhZGQgLXMnLCBlbmRpbmdIaWdobGlnaHQ6ICdlJyB9LFxuICB7IHNpbmd1bGFyOiAnZGVzaycsIHBsdXJhbDogJ2Rlc2tzJywgcnVsZTogJ3MnLCBydWxlSGludDogJ1JlZ3VsYXIgbm91biBcdTIxOTIgYWRkIC1zJywgZW5kaW5nSGlnaGxpZ2h0OiAnaycgfSxcbiAgeyBzaW5ndWxhcjogJ3Nwb29uJywgcGx1cmFsOiAnc3Bvb25zJywgcnVsZTogJ3MnLCBydWxlSGludDogJ1JlZ3VsYXIgbm91biBcdTIxOTIgYWRkIC1zJywgZW5kaW5nSGlnaGxpZ2h0OiAnbicgfSxcbiAgeyBzaW5ndWxhcjogJ2RydW0nLCBwbHVyYWw6ICdkcnVtcycsIHJ1bGU6ICdzJywgcnVsZUhpbnQ6ICdSZWd1bGFyIG5vdW4gXHUyMTkyIGFkZCAtcycsIGVuZGluZ0hpZ2hsaWdodDogJ20nIH0sXG5cbiAgLy8gMi4gLWVzIChzLCB4LCBjaCwgc2gsIHopXG4gIHsgc2luZ3VsYXI6ICdib3gnLCBwbHVyYWw6ICdib3hlcycsIHJ1bGU6ICdlcycsIHJ1bGVIaW50OiAnRW5kcyBpbiAteCBcdTIxOTIgYWRkIC1lcycsIGVuZGluZ0hpZ2hsaWdodDogJ3gnLCBzaWxseU92ZXJyaWRlczogeyBzOiAnYm94cycgfSB9LFxuICB7IHNpbmd1bGFyOiAnYnVzJywgcGx1cmFsOiAnYnVzZXMnLCBydWxlOiAnZXMnLCBydWxlSGludDogJ0VuZHMgaW4gLXMgXHUyMTkyIGFkZCAtZXMnLCBlbmRpbmdIaWdobGlnaHQ6ICdzJywgc2lsbHlPdmVycmlkZXM6IHsgczogJ2J1c3MnIH0gfSxcbiAgeyBzaW5ndWxhcjogJ3dhdGNoJywgcGx1cmFsOiAnd2F0Y2hlcycsIHJ1bGU6ICdlcycsIHJ1bGVIaW50OiAnRW5kcyBpbiAtY2ggXHUyMTkyIGFkZCAtZXMnLCBlbmRpbmdIaWdobGlnaHQ6ICdjaCcsIHNpbGx5T3ZlcnJpZGVzOiB7IHM6ICd3YXRjaHMnIH0gfSxcbiAgeyBzaW5ndWxhcjogJ2JydXNoJywgcGx1cmFsOiAnYnJ1c2hlcycsIHJ1bGU6ICdlcycsIHJ1bGVIaW50OiAnRW5kcyBpbiAtc2ggXHUyMTkyIGFkZCAtZXMnLCBlbmRpbmdIaWdobGlnaHQ6ICdzaCcsIHNpbGx5T3ZlcnJpZGVzOiB7IHM6ICdicnVzaHMnIH0gfSxcbiAgeyBzaW5ndWxhcjogJ2Rpc2gnLCBwbHVyYWw6ICdkaXNoZXMnLCBydWxlOiAnZXMnLCBydWxlSGludDogJ0VuZHMgaW4gLXNoIFx1MjE5MiBhZGQgLWVzJywgZW5kaW5nSGlnaGxpZ2h0OiAnc2gnLCBzaWxseU92ZXJyaWRlczogeyBzOiAnZGlzaHMnIH0gfSxcbiAgeyBzaW5ndWxhcjogJ2ZveCcsIHBsdXJhbDogJ2ZveGVzJywgcnVsZTogJ2VzJywgcnVsZUhpbnQ6ICdFbmRzIGluIC14IFx1MjE5MiBhZGQgLWVzJywgZW5kaW5nSGlnaGxpZ2h0OiAneCcsIHNpbGx5T3ZlcnJpZGVzOiB7IHM6ICdmb3hzJyB9IH0sXG4gIHsgc2luZ3VsYXI6ICdwZWFjaCcsIHBsdXJhbDogJ3BlYWNoZXMnLCBydWxlOiAnZXMnLCBydWxlSGludDogJ0VuZHMgaW4gLWNoIFx1MjE5MiBhZGQgLWVzJywgZW5kaW5nSGlnaGxpZ2h0OiAnY2gnLCBzaWxseU92ZXJyaWRlczogeyBzOiAncGVhY2hzJyB9IH0sXG4gIHsgc2luZ3VsYXI6ICdiZW5jaCcsIHBsdXJhbDogJ2JlbmNoZXMnLCBydWxlOiAnZXMnLCBydWxlSGludDogJ0VuZHMgaW4gLWNoIFx1MjE5MiBhZGQgLWVzJywgZW5kaW5nSGlnaGxpZ2h0OiAnY2gnLCBzaWxseU92ZXJyaWRlczogeyBzOiAnYmVuY2hzJyB9IH0sXG4gIHsgc2luZ3VsYXI6ICdnbGFzcycsIHBsdXJhbDogJ2dsYXNzZXMnLCBydWxlOiAnZXMnLCBydWxlSGludDogJ0VuZHMgaW4gLXNzIFx1MjE5MiBhZGQgLWVzJywgZW5kaW5nSGlnaGxpZ2h0OiAnc3MnLCBzaWxseU92ZXJyaWRlczogeyBzOiAnZ2xhc3NzJyB9IH0sXG4gIHsgc2luZ3VsYXI6ICd3aXNoJywgcGx1cmFsOiAnd2lzaGVzJywgcnVsZTogJ2VzJywgcnVsZUhpbnQ6ICdFbmRzIGluIC1zaCBcdTIxOTIgYWRkIC1lcycsIGVuZGluZ0hpZ2hsaWdodDogJ3NoJywgc2lsbHlPdmVycmlkZXM6IHsgczogJ3dpc2hzJyB9IH0sXG4gIHsgc2luZ3VsYXI6ICdidXp6JywgcGx1cmFsOiAnYnV6emVzJywgcnVsZTogJ2VzJywgcnVsZUhpbnQ6ICdFbmRzIGluIC16IFx1MjE5MiBhZGQgLWVzJywgZW5kaW5nSGlnaGxpZ2h0OiAnenonLCBzaWxseU92ZXJyaWRlczogeyBzOiAnYnV6enMnIH0gfSxcbiAgeyBzaW5ndWxhcjogJ2x1bmNoJywgcGx1cmFsOiAnbHVuY2hlcycsIHJ1bGU6ICdlcycsIHJ1bGVIaW50OiAnRW5kcyBpbiAtY2ggXHUyMTkyIGFkZCAtZXMnLCBlbmRpbmdIaWdobGlnaHQ6ICdjaCcsIHNpbGx5T3ZlcnJpZGVzOiB7IHM6ICdsdW5jaHMnIH0gfSxcblxuICAvLyAzLiAtaWVzIChjb25zb25hbnQgKyB5IC0+IGllcylcbiAgeyBzaW5ndWxhcjogJ2JhYnknLCBwbHVyYWw6ICdiYWJpZXMnLCBydWxlOiAnaWVzJywgcnVsZUhpbnQ6ICdDb25zb25hbnQgKyB5IFx1MjE5MiAtaWVzJywgZW5kaW5nSGlnaGxpZ2h0OiAnYnknLCBzaWxseU92ZXJyaWRlczogeyBzOiAnYmFieXMnIH0gfSxcbiAgeyBzaW5ndWxhcjogJ2NpdHknLCBwbHVyYWw6ICdjaXRpZXMnLCBydWxlOiAnaWVzJywgcnVsZUhpbnQ6ICdDb25zb25hbnQgKyB5IFx1MjE5MiAtaWVzJywgZW5kaW5nSGlnaGxpZ2h0OiAndHknLCBzaWxseU92ZXJyaWRlczogeyBzOiAnY2l0eXMnIH0gfSxcbiAgeyBzaW5ndWxhcjogJ3B1cHB5JywgcGx1cmFsOiAncHVwcGllcycsIHJ1bGU6ICdpZXMnLCBydWxlSGludDogJ0NvbnNvbmFudCArIHkgXHUyMTkyIC1pZXMnLCBlbmRpbmdIaWdobGlnaHQ6ICdweScsIHNpbGx5T3ZlcnJpZGVzOiB7IHM6ICdwdXBweXMnIH0gfSxcbiAgeyBzaW5ndWxhcjogJ2JlcnJ5JywgcGx1cmFsOiAnYmVycmllcycsIHJ1bGU6ICdpZXMnLCBydWxlSGludDogJ0NvbnNvbmFudCArIHkgXHUyMTkyIC1pZXMnLCBlbmRpbmdIaWdobGlnaHQ6ICdyeScsIHNpbGx5T3ZlcnJpZGVzOiB7IHM6ICdiZXJyeXMnIH0gfSxcbiAgeyBzaW5ndWxhcjogJ3N0b3J5JywgcGx1cmFsOiAnc3RvcmllcycsIHJ1bGU6ICdpZXMnLCBydWxlSGludDogJ0NvbnNvbmFudCArIHkgXHUyMTkyIC1pZXMnLCBlbmRpbmdIaWdobGlnaHQ6ICdyeScsIHNpbGx5T3ZlcnJpZGVzOiB7IHM6ICdzdG9yeXMnIH0gfSxcbiAgeyBzaW5ndWxhcjogJ2ZseScsIHBsdXJhbDogJ2ZsaWVzJywgcnVsZTogJ2llcycsIHJ1bGVIaW50OiAnQ29uc29uYW50ICsgeSBcdTIxOTIgLWllcycsIGVuZGluZ0hpZ2hsaWdodDogJ2x5Jywgc2lsbHlPdmVycmlkZXM6IHsgczogJ2ZseXMnIH0gfSxcbiAgeyBzaW5ndWxhcjogJ2J1bm55JywgcGx1cmFsOiAnYnVubmllcycsIHJ1bGU6ICdpZXMnLCBydWxlSGludDogJ0NvbnNvbmFudCArIHkgXHUyMTkyIC1pZXMnLCBlbmRpbmdIaWdobGlnaHQ6ICdueScsIHNpbGx5T3ZlcnJpZGVzOiB7IHM6ICdidW5ueXMnIH0gfSxcbiAgeyBzaW5ndWxhcjogJ3Blbm55JywgcGx1cmFsOiAncGVubmllcycsIHJ1bGU6ICdpZXMnLCBydWxlSGludDogJ0NvbnNvbmFudCArIHkgXHUyMTkyIC1pZXMnLCBlbmRpbmdIaWdobGlnaHQ6ICdueScsIHNpbGx5T3ZlcnJpZGVzOiB7IHM6ICdwZW5ueXMnIH0gfSxcbiAgeyBzaW5ndWxhcjogJ2NoZXJyeScsIHBsdXJhbDogJ2NoZXJyaWVzJywgcnVsZTogJ2llcycsIHJ1bGVIaW50OiAnQ29uc29uYW50ICsgeSBcdTIxOTIgLWllcycsIGVuZGluZ0hpZ2hsaWdodDogJ3J5Jywgc2lsbHlPdmVycmlkZXM6IHsgczogJ2NoZXJyeXMnIH0gfSxcbiAgeyBzaW5ndWxhcjogJ3BvbnknLCBwbHVyYWw6ICdwb25pZXMnLCBydWxlOiAnaWVzJywgcnVsZUhpbnQ6ICdDb25zb25hbnQgKyB5IFx1MjE5MiAtaWVzJywgZW5kaW5nSGlnaGxpZ2h0OiAnbnknLCBzaWxseU92ZXJyaWRlczogeyBzOiAncG9ueXMnIH0gfSxcbiAgeyBzaW5ndWxhcjogJ2RhaXN5JywgcGx1cmFsOiAnZGFpc2llcycsIHJ1bGU6ICdpZXMnLCBydWxlSGludDogJ0NvbnNvbmFudCArIHkgXHUyMTkyIC1pZXMnLCBlbmRpbmdIaWdobGlnaHQ6ICdzeScsIHNpbGx5T3ZlcnJpZGVzOiB7IHM6ICdkYWlzeXMnIH0gfSxcbiAgeyBzaW5ndWxhcjogJ2NhbmR5JywgcGx1cmFsOiAnY2FuZGllcycsIHJ1bGU6ICdpZXMnLCBydWxlSGludDogJ0NvbnNvbmFudCArIHkgXHUyMTkyIC1pZXMnLCBlbmRpbmdIaWdobGlnaHQ6ICdkeScsIHNpbGx5T3ZlcnJpZGVzOiB7IHM6ICdjYW5keXMnIH0gfSxcblxuICAvLyA0LiAtdmVzIChmIC8gZmUgLT4gdmVzKVxuICB7IHNpbmd1bGFyOiAnbGVhZicsIHBsdXJhbDogJ2xlYXZlcycsIHJ1bGU6ICd2ZXMnLCBydWxlSGludDogJ0VuZHMgaW4gLWYgXHUyMTkyIC12ZXMnLCBlbmRpbmdIaWdobGlnaHQ6ICdmJywgc2lsbHlPdmVycmlkZXM6IHsgczogJ2xlYWZzJyB9IH0sXG4gIHsgc2luZ3VsYXI6ICd3b2xmJywgcGx1cmFsOiAnd29sdmVzJywgcnVsZTogJ3ZlcycsIHJ1bGVIaW50OiAnRW5kcyBpbiAtZiBcdTIxOTIgLXZlcycsIGVuZGluZ0hpZ2hsaWdodDogJ2YnLCBzaWxseU92ZXJyaWRlczogeyBzOiAnd29sZnMnIH0gfSxcbiAgeyBzaW5ndWxhcjogJ2tuaWZlJywgcGx1cmFsOiAna25pdmVzJywgcnVsZTogJ3ZlcycsIHJ1bGVIaW50OiAnRW5kcyBpbiAtZmUgXHUyMTkyIC12ZXMnLCBlbmRpbmdIaWdobGlnaHQ6ICdmZScsIHNpbGx5T3ZlcnJpZGVzOiB7IHM6ICdrbmlmZXMnIH0gfSxcbiAgeyBzaW5ndWxhcjogJ3NoZWxmJywgcGx1cmFsOiAnc2hlbHZlcycsIHJ1bGU6ICd2ZXMnLCBydWxlSGludDogJ0VuZHMgaW4gLWYgXHUyMTkyIC12ZXMnLCBlbmRpbmdIaWdobGlnaHQ6ICdmJywgc2lsbHlPdmVycmlkZXM6IHsgczogJ3NoZWxmcycgfSB9LFxuICB7IHNpbmd1bGFyOiAnbG9hZicsIHBsdXJhbDogJ2xvYXZlcycsIHJ1bGU6ICd2ZXMnLCBydWxlSGludDogJ0VuZHMgaW4gLWYgXHUyMTkyIC12ZXMnLCBlbmRpbmdIaWdobGlnaHQ6ICdmJywgc2lsbHlPdmVycmlkZXM6IHsgczogJ2xvYWZzJyB9IH0sXG4gIHsgc2luZ3VsYXI6ICdzY2FyZicsIHBsdXJhbDogJ3NjYXJ2ZXMnLCBydWxlOiAndmVzJywgcnVsZUhpbnQ6ICdFbmRzIGluIC1mIFx1MjE5MiAtdmVzJywgZW5kaW5nSGlnaGxpZ2h0OiAnZicsIHNpbGx5T3ZlcnJpZGVzOiB7IHM6ICdzY2FyZnMnIH0gfSxcbiAgeyBzaW5ndWxhcjogJ2NhbGYnLCBwbHVyYWw6ICdjYWx2ZXMnLCBydWxlOiAndmVzJywgcnVsZUhpbnQ6ICdFbmRzIGluIC1mIFx1MjE5MiAtdmVzJywgZW5kaW5nSGlnaGxpZ2h0OiAnZicsIHNpbGx5T3ZlcnJpZGVzOiB7IHM6ICdjYWxmcycgfSB9LFxuICB7IHNpbmd1bGFyOiAnZWxmJywgcGx1cmFsOiAnZWx2ZXMnLCBydWxlOiAndmVzJywgcnVsZUhpbnQ6ICdFbmRzIGluIC1mIFx1MjE5MiAtdmVzJywgZW5kaW5nSGlnaGxpZ2h0OiAnZicsIHNpbGx5T3ZlcnJpZGVzOiB7IHM6ICdlbGZzJyB9IH0sXG4gIHsgc2luZ3VsYXI6ICdoYWxmJywgcGx1cmFsOiAnaGFsdmVzJywgcnVsZTogJ3ZlcycsIHJ1bGVIaW50OiAnRW5kcyBpbiAtZiBcdTIxOTIgLXZlcycsIGVuZGluZ0hpZ2hsaWdodDogJ2YnLCBzaWxseU92ZXJyaWRlczogeyBzOiAnaGFsZnMnIH0gfSxcbiAgeyBzaW5ndWxhcjogJ3RoaWVmJywgcGx1cmFsOiAndGhpZXZlcycsIHJ1bGU6ICd2ZXMnLCBydWxlSGludDogJ0VuZHMgaW4gLWYgXHUyMTkyIC12ZXMnLCBlbmRpbmdIaWdobGlnaHQ6ICdmJywgc2lsbHlPdmVycmlkZXM6IHsgczogJ3RoaWVmcycgfSB9LFxuXG4gIC8vIDUuIElycmVndWxhciBWYXVsdFxuICB7IHNpbmd1bGFyOiAnbW91c2UnLCBwbHVyYWw6ICdtaWNlJywgcnVsZTogJ2lycmVndWxhcicsIHJ1bGVIaW50OiAnSXJyZWd1bGFyISBtb3VzZSBcdTIxOTIgbWljZScsIGVuZGluZ0hpZ2hsaWdodDogJ21vdXNlJywgc2lsbHlPdmVycmlkZXM6IHsgczogJ21vdXNlcycsIGVzOiAnbW91c2VlcycgfSB9LFxuICB7IHNpbmd1bGFyOiAnY2hpbGQnLCBwbHVyYWw6ICdjaGlsZHJlbicsIHJ1bGU6ICdpcnJlZ3VsYXInLCBydWxlSGludDogJ0lycmVndWxhciEgY2hpbGQgXHUyMTkyIGNoaWxkcmVuJywgZW5kaW5nSGlnaGxpZ2h0OiAnY2hpbGQnLCBzaWxseU92ZXJyaWRlczogeyBzOiAnY2hpbGRzJywgZXM6ICdjaGlsZGVzJyB9IH0sXG4gIHsgc2luZ3VsYXI6ICdmb290JywgcGx1cmFsOiAnZmVldCcsIHJ1bGU6ICdpcnJlZ3VsYXInLCBydWxlSGludDogJ0lycmVndWxhciEgZm9vdCBcdTIxOTIgZmVldCcsIGVuZGluZ0hpZ2hsaWdodDogJ2Zvb3QnLCBzaWxseU92ZXJyaWRlczogeyBzOiAnZm9vdHMnLCBlczogJ2Zvb3RlcycgfSB9LFxuICB7IHNpbmd1bGFyOiAndG9vdGgnLCBwbHVyYWw6ICd0ZWV0aCcsIHJ1bGU6ICdpcnJlZ3VsYXInLCBydWxlSGludDogJ0lycmVndWxhciEgdG9vdGggXHUyMTkyIHRlZXRoJywgZW5kaW5nSGlnaGxpZ2h0OiAndG9vdGgnLCBzaWxseU92ZXJyaWRlczogeyBzOiAndG9vdGhzJywgZXM6ICd0b290aGVzJyB9IH0sXG4gIHsgc2luZ3VsYXI6ICdnb29zZScsIHBsdXJhbDogJ2dlZXNlJywgcnVsZTogJ2lycmVndWxhcicsIHJ1bGVIaW50OiAnSXJyZWd1bGFyISBnb29zZSBcdTIxOTIgZ2Vlc2UnLCBlbmRpbmdIaWdobGlnaHQ6ICdnb29zZScsIHNpbGx5T3ZlcnJpZGVzOiB7IHM6ICdnb29zZXMnLCBlczogJ2dvb3NlZXMnIH0gfSxcbiAgeyBzaW5ndWxhcjogJ3BlcnNvbicsIHBsdXJhbDogJ3Blb3BsZScsIHJ1bGU6ICdpcnJlZ3VsYXInLCBydWxlSGludDogJ0lycmVndWxhciEgcGVyc29uIFx1MjE5MiBwZW9wbGUnLCBlbmRpbmdIaWdobGlnaHQ6ICdwZXJzb24nLCBzaWxseU92ZXJyaWRlczogeyBzOiAncGVyc29ucycsIGVzOiAncGVyc29uZXMnIH0gfSxcbiAgeyBzaW5ndWxhcjogJ21hbicsIHBsdXJhbDogJ21lbicsIHJ1bGU6ICdpcnJlZ3VsYXInLCBydWxlSGludDogJ0lycmVndWxhciEgbWFuIFx1MjE5MiBtZW4nLCBlbmRpbmdIaWdobGlnaHQ6ICdtYW4nLCBzaWxseU92ZXJyaWRlczogeyBzOiAnbWFucycsIGVzOiAnbWFuZXMnIH0gfSxcbiAgeyBzaW5ndWxhcjogJ3dvbWFuJywgcGx1cmFsOiAnd29tZW4nLCBydWxlOiAnaXJyZWd1bGFyJywgcnVsZUhpbnQ6ICdJcnJlZ3VsYXIhIHdvbWFuIFx1MjE5MiB3b21lbicsIGVuZGluZ0hpZ2hsaWdodDogJ3dvbWFuJywgc2lsbHlPdmVycmlkZXM6IHsgczogJ3dvbWFucycsIGVzOiAnd29tYW5lcycgfSB9LFxuICB7IHNpbmd1bGFyOiAnb3gnLCBwbHVyYWw6ICdveGVuJywgcnVsZTogJ2lycmVndWxhcicsIHJ1bGVIaW50OiAnSXJyZWd1bGFyISBveCBcdTIxOTIgb3hlbicsIGVuZGluZ0hpZ2hsaWdodDogJ294Jywgc2lsbHlPdmVycmlkZXM6IHsgczogJ294cycsIGVzOiAnb3hlcycgfSB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVTaWxseU1pc3NwZWxsaW5nKGVudHJ5OiBXb3JkRW50cnksIGNob3NlbkdhdGU6IFJ1bGVJZCk6IHN0cmluZyB7XG4gIGlmIChlbnRyeS5zaWxseU92ZXJyaWRlcyAmJiBlbnRyeS5zaWxseU92ZXJyaWRlc1tjaG9zZW5HYXRlXSkge1xuICAgIHJldHVybiBlbnRyeS5zaWxseU92ZXJyaWRlc1tjaG9zZW5HYXRlXSE7XG4gIH1cbiAgY29uc3QgdyA9IGVudHJ5LnNpbmd1bGFyO1xuICBzd2l0Y2ggKGNob3NlbkdhdGUpIHtcbiAgICBjYXNlICdzJzpcbiAgICAgIHJldHVybiBgJHt3fXNgO1xuICAgIGNhc2UgJ2VzJzpcbiAgICAgIHJldHVybiBgJHt3fWVzYDtcbiAgICBjYXNlICdpZXMnOlxuICAgICAgaWYgKHcuZW5kc1dpdGgoJ3knKSkgcmV0dXJuIGAke3cuc2xpY2UoMCwgLTEpfWllc2A7XG4gICAgICByZXR1cm4gYCR7d31pZXNgO1xuICAgIGNhc2UgJ3Zlcyc6XG4gICAgICBpZiAody5lbmRzV2l0aCgnZmUnKSkgcmV0dXJuIGAke3cuc2xpY2UoMCwgLTIpfXZlc2A7XG4gICAgICBpZiAody5lbmRzV2l0aCgnZicpKSByZXR1cm4gYCR7dy5zbGljZSgwLCAtMSl9dmVzYDtcbiAgICAgIHJldHVybiBgJHt3fXZlc2A7XG4gICAgY2FzZSAnaXJyZWd1bGFyJzpcbiAgICAgIC8vIFBsYXlmdWxseSBhYnN1cmQgZmF1eC1pcnJlZ3VsYXIgbXV0YXRpb25cbiAgICAgIGlmICh3Lmxlbmd0aCA+PSAzKSB7XG4gICAgICAgIHJldHVybiBgJHt3LnNsaWNlKDAsIC0xKX1lbmA7XG4gICAgICB9XG4gICAgICByZXR1cm4gYCR7d31pY2VgO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRTaGlmdENvbmZpZyhzaGlmdE51bWJlcjogbnVtYmVyKTogU2hpZnRDb25maWcge1xuICBpZiAoc2hpZnROdW1iZXIgPT09IDEpIHtcbiAgICByZXR1cm4ge1xuICAgICAgc2hpZnROdW1iZXI6IDEsXG4gICAgICBuYW1lOiAnTW9ybmluZyBXYXJtLVVwJyxcbiAgICAgIHdvcmRDb3VudDogMTAsXG4gICAgICBiZWx0U3BlZWQ6IDg4LFxuICAgICAgc3Bhd25JbnRlcnZhbE1zOiAzNjAwLFxuICAgICAgbWVtb0ludGVydmFsTXM6IDExNTAwLFxuICAgICAgaXJyZWd1bGFyV2VpZ2h0OiAwLjE4LFxuICAgIH07XG4gIH1cbiAgaWYgKHNoaWZ0TnVtYmVyID09PSAyKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNoaWZ0TnVtYmVyOiAyLFxuICAgICAgbmFtZTogJ01pZGRheSBTdXJnZScsXG4gICAgICB3b3JkQ291bnQ6IDEwLFxuICAgICAgYmVsdFNwZWVkOiAxMDQsXG4gICAgICBzcGF3bkludGVydmFsTXM6IDMyMDAsXG4gICAgICBtZW1vSW50ZXJ2YWxNczogOTIwMCxcbiAgICAgIGlycmVndWxhcldlaWdodDogMC4yMixcbiAgICB9O1xuICB9XG4gIGlmIChzaGlmdE51bWJlciA9PT0gMykge1xuICAgIHJldHVybiB7XG4gICAgICBzaGlmdE51bWJlcjogMyxcbiAgICAgIG5hbWU6ICdPdmVydGltZSBGb3JnZScsXG4gICAgICB3b3JkQ291bnQ6IDEyLFxuICAgICAgYmVsdFNwZWVkOiAxMTgsXG4gICAgICBzcGF3bkludGVydmFsTXM6IDI4NTAsXG4gICAgICBtZW1vSW50ZXJ2YWxNczogNzgwMCxcbiAgICAgIGlycmVndWxhcldlaWdodDogMC4yNixcbiAgICB9O1xuICB9XG4gIHJldHVybiB7XG4gICAgc2hpZnROdW1iZXIsXG4gICAgbmFtZTogYE1hc3RlciBTaGlmdCAke3NoaWZ0TnVtYmVyfWAsXG4gICAgd29yZENvdW50OiAxMixcbiAgICBiZWx0U3BlZWQ6IE1hdGgubWluKDE0OCwgMTIyICsgKHNoaWZ0TnVtYmVyIC0gMykgKiA3KSxcbiAgICBzcGF3bkludGVydmFsTXM6IE1hdGgubWF4KDIyMDAsIDI3NTAgLSAoc2hpZnROdW1iZXIgLSAzKSAqIDEyMCksXG4gICAgbWVtb0ludGVydmFsTXM6IE1hdGgubWF4KDYwMDAsIDc0MDAgLSAoc2hpZnROdW1iZXIgLSAzKSAqIDM1MCksXG4gICAgaXJyZWd1bGFyV2VpZ2h0OiAwLjI4LFxuICB9O1xufVxuXG4vKiogQnVpbGQgYSB3ZWxsLWJhbGFuY2VkIGJhdGNoIGNvdmVyaW5nIGV2ZXJ5IHBsdXJhbGl6YXRpb24gcnVsZSBhdCBsZWFzdCBvbmNlICovXG5leHBvcnQgZnVuY3Rpb24gYnVpbGRCYXRjaFdvcmRzKHNoaWZ0TnVtYmVyOiBudW1iZXIpOiBXb3JkRW50cnlbXSB7XG4gIGNvbnN0IGNmZyA9IGdldFNoaWZ0Q29uZmlnKHNoaWZ0TnVtYmVyKTtcbiAgY29uc3QgYnlSdWxlOiBSZWNvcmQ8UnVsZUlkLCBXb3JkRW50cnlbXT4gPSB7XG4gICAgczogW10sXG4gICAgZXM6IFtdLFxuICAgIGllczogW10sXG4gICAgdmVzOiBbXSxcbiAgICBpcnJlZ3VsYXI6IFtdLFxuICB9O1xuICBmb3IgKGNvbnN0IHcgb2YgV09SRF9CQU5LKSB7XG4gICAgYnlSdWxlW3cucnVsZV0ucHVzaCh3KTtcbiAgfVxuICBjb25zdCBzaHVmZmxlID0gPFQsPihhcnI6IFRbXSk6IFRbXSA9PiB7XG4gICAgY29uc3QgY29weSA9IGFyci5zbGljZSgpO1xuICAgIGZvciAobGV0IGkgPSBjb3B5Lmxlbmd0aCAtIDE7IGkgPiAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGogPSBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAoaSArIDEpKTtcbiAgICAgIFtjb3B5W2ldLCBjb3B5W2pdXSA9IFtjb3B5W2pdLCBjb3B5W2ldXTtcbiAgICB9XG4gICAgcmV0dXJuIGNvcHk7XG4gIH07XG5cbiAgY29uc3QgcG9vbHM6IFJlY29yZDxSdWxlSWQsIFdvcmRFbnRyeVtdPiA9IHtcbiAgICBzOiBzaHVmZmxlKGJ5UnVsZS5zKSxcbiAgICBlczogc2h1ZmZsZShieVJ1bGUuZXMpLFxuICAgIGllczogc2h1ZmZsZShieVJ1bGUuaWVzKSxcbiAgICB2ZXM6IHNodWZmbGUoYnlSdWxlLnZlcyksXG4gICAgaXJyZWd1bGFyOiBzaHVmZmxlKGJ5UnVsZS5pcnJlZ3VsYXIpLFxuICB9O1xuXG4gIGNvbnN0IHBpY2tlZDogV29yZEVudHJ5W10gPSBbXTtcbiAgLy8gR3VhcmFudGVlIGF0IGxlYXN0IDIgb2YgZWFjaCBydWxlIGluIGEgMTArIHdvcmQgYmF0Y2hcbiAgY29uc3QgcnVsZXM6IFJ1bGVJZFtdID0gWydzJywgJ2VzJywgJ2llcycsICd2ZXMnLCAnaXJyZWd1bGFyJ107XG4gIGZvciAobGV0IHJvdW5kID0gMDsgcm91bmQgPCAyOyByb3VuZCsrKSB7XG4gICAgZm9yIChjb25zdCByIG9mIHJ1bGVzKSB7XG4gICAgICBpZiAocGlja2VkLmxlbmd0aCA8IGNmZy53b3JkQ291bnQgJiYgcG9vbHNbcl0ubGVuZ3RoID4gMCkge1xuICAgICAgICBwaWNrZWQucHVzaChwb29sc1tyXS5wb3AoKSEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuICAvLyBGaWxsIGFueSByZW1haW5pbmcgc2xvdHMgKGUuZy4gMTItd29yZCBzaGlmdHMpIGZhdm9yaW5nIHRyaWNreSBydWxlc1xuICBjb25zdCBleHRyYVJ1bGVzOiBSdWxlSWRbXSA9IFsnaXJyZWd1bGFyJywgJ3ZlcycsICdpZXMnLCAnZXMnLCAncyddO1xuICBsZXQgaWR4ID0gMDtcbiAgd2hpbGUgKHBpY2tlZC5sZW5ndGggPCBjZmcud29yZENvdW50KSB7XG4gICAgY29uc3QgciA9IGV4dHJhUnVsZXNbaWR4ICUgZXh0cmFSdWxlcy5sZW5ndGhdO1xuICAgIGlmIChwb29sc1tyXS5sZW5ndGggPiAwKSB7XG4gICAgICBwaWNrZWQucHVzaChwb29sc1tyXS5wb3AoKSEpO1xuICAgIH1cbiAgICBpZHgrKztcbiAgfVxuXG4gIHJldHVybiBzaHVmZmxlKHBpY2tlZCk7XG59XG4iLCAiaW1wb3J0IHsgR0FURVMgfSBmcm9tICcuL2RhdGEvd29yZHMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEdhdGVMYXlvdXQge1xuICBpbmRleDogbnVtYmVyO1xuICB4OiBudW1iZXI7IC8vIGdhdGUgbWFjaGluZSBjZW50ZXIgWFxuICB5OiBudW1iZXI7IC8vIGdhdGUgbWFjaGluZSBjZW50ZXIgWVxuICBlbnRyeVg6IG51bWJlcjsgLy8gY2h1dGUgZW50cnkgcG9pbnQgWFxuICBleGl0WDogbnVtYmVyOyAvLyBwbHVyYWwgY2xvbmUgZXhpdCBYXG4gIGJ0blg6IG51bWJlcjsgLy8gY2xpY2thYmxlIGJ1dHRvbiBjZW50ZXIgWFxuICBidG5ZOiBudW1iZXI7IC8vIGNsaWNrYWJsZSBidXR0b24gY2VudGVyIFlcbiAgYnRuVzogbnVtYmVyO1xuICBidG5IOiBudW1iZXI7XG4gIHNjYWxlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgRm91bmRyeUxheW91dCB7XG4gIHdpZHRoOiBudW1iZXI7XG4gIGhlaWdodDogbnVtYmVyO1xuICBpc0NvbXBhY3Q6IGJvb2xlYW47XG4gIGh1ZFRvcDogbnVtYmVyO1xuICBodWRIZWlnaHQ6IG51bWJlcjtcbiAgaHVkTGVmdFNhZmU6IG51bWJlcjtcbiAgYmVsdFN0YXJ0WDogbnVtYmVyO1xuICBiZWx0RW5kWDogbnVtYmVyO1xuICBiZWx0WTogbnVtYmVyO1xuICBiZWx0SGVpZ2h0OiBudW1iZXI7XG4gIGRpdmVydGVyWDogbnVtYmVyO1xuICBkaXZlcnRlclk6IG51bWJlcjtcbiAgZGl2ZXJ0ZXJTY2FsZTogbnVtYmVyO1xuICBjcmF0ZVNjYWxlOiBudW1iZXI7XG4gIGNyYXRlV2lkdGg6IG51bWJlcjtcbiAgY3JhdGVIZWlnaHQ6IG51bWJlcjtcbiAgZ2F0ZXM6IEdhdGVMYXlvdXRbXTtcbiAgbWVtb1pvbmVNaW5YOiBudW1iZXI7XG4gIG1lbW9ab25lTWF4WDogbnVtYmVyO1xuICBtZW1vU2NhbGU6IG51bWJlcjtcbiAgY2Fubm9uTGVmdFg6IG51bWJlcjtcbiAgY2Fubm9uUmlnaHRYOiBudW1iZXI7XG4gIGNhbm5vblk6IG51bWJlcjtcbiAgY2Fubm9uU2NhbGU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVGb3VuZHJ5TGF5b3V0KHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogRm91bmRyeUxheW91dCB7XG4gIGNvbnN0IGlzQ29tcGFjdCA9IGhlaWdodCA8IDQ4MCB8fCB3aWR0aCA8IDc2MDtcbiAgY29uc3QgaHVkVG9wID0gaXNDb21wYWN0ID8gOCA6IDE0O1xuICBjb25zdCBodWRIZWlnaHQgPSBpc0NvbXBhY3QgPyA0MiA6IDUyO1xuICAvLyBDbGVhciB0b3AtbGVmdCBob3N0IFBsYXkgbWVudSBvbiBjb21wYWN0L3Bob25lIHZpZXdwb3J0c1xuICBjb25zdCBodWRMZWZ0U2FmZSA9IGlzQ29tcGFjdCA/IDY0IDogMjA7XG5cbiAgY29uc3QgcGxheVRvcCA9IGh1ZFRvcCArIGh1ZEhlaWdodCArIChpc0NvbXBhY3QgPyAxMCA6IDE4KTtcbiAgY29uc3QgcGxheUJvdHRvbSA9IGhlaWdodCAtIChpc0NvbXBhY3QgPyAxNCA6IDI0KTtcbiAgY29uc3QgcGxheUggPSBNYXRoLm1heCgyMjAsIHBsYXlCb3R0b20gLSBwbGF5VG9wKTtcbiAgY29uc3QgY2VudGVyWSA9IHBsYXlUb3AgKyBwbGF5SCAqIDAuNTtcblxuICBjb25zdCBkaXZlcnRlclggPSBNYXRoLnJvdW5kKHdpZHRoICogKGlzQ29tcGFjdCA/IDAuNDMgOiAwLjQ0KSk7XG4gIGNvbnN0IGRpdmVydGVyWSA9IE1hdGgucm91bmQoY2VudGVyWSk7XG5cbiAgY29uc3QgYmVsdFN0YXJ0WCA9IDA7XG4gIGNvbnN0IGJlbHRFbmRYID0gZGl2ZXJ0ZXJYO1xuICBjb25zdCBiZWx0WSA9IGRpdmVydGVyWTtcbiAgY29uc3QgYmVsdEhlaWdodCA9IE1hdGgucm91bmQoTWF0aC5taW4oaXNDb21wYWN0ID8gNzYgOiAxMTIsIHBsYXlIICogMC4yNCkpO1xuXG4gIC8vIFNjYWxlIGNyYXRlIGNsZWFubHkgdG8gYmVsdCBoZWlnaHQgKHdvcmRfY3JhdGUucG5nIGlzIDUxMngyNTYsIGJvZHkgaXMgMzA4eDIxNylcbiAgY29uc3QgY3JhdGVUYXJnZXRIID0gTWF0aC5yb3VuZChiZWx0SGVpZ2h0ICogMC45Mik7XG4gIGNvbnN0IGNyYXRlU2NhbGUgPSBjcmF0ZVRhcmdldEggLyAyMTc7XG4gIGNvbnN0IGNyYXRlV2lkdGggPSBNYXRoLnJvdW5kKDMwOCAqIGNyYXRlU2NhbGUpO1xuICBjb25zdCBjcmF0ZUhlaWdodCA9IE1hdGgucm91bmQoMjE3ICogY3JhdGVTY2FsZSk7XG5cbiAgY29uc3QgZGl2ZXJ0ZXJUYXJnZXQgPSBNYXRoLnJvdW5kKE1hdGgubWluKGJlbHRIZWlnaHQgKiAxLjE1LCBpc0NvbXBhY3QgPyA4MiA6IDExNikpO1xuICBjb25zdCBkaXZlcnRlclNjYWxlID0gZGl2ZXJ0ZXJUYXJnZXQgLyAyNDc7XG5cbiAgLy8gNSBmb3JnZSBnYXRlcyBmYW5uZWQgbmljZWx5IGFsb25nIHRoZSByaWdodCBzaWRlXG4gIGNvbnN0IGdhdGVDb3VudCA9IEdBVEVTLmxlbmd0aDtcbiAgY29uc3QgZ2F0ZVNwYWNpbmcgPSBwbGF5SCAvIGdhdGVDb3VudDtcbiAgY29uc3QgYnRuVyA9IE1hdGgucm91bmQoTWF0aC5taW4oaXNDb21wYWN0ID8gMTQ4IDogMTk2LCB3aWR0aCAqIChpc0NvbXBhY3QgPyAwLjIxIDogMC4xNzUpKSk7XG4gIGNvbnN0IGJ0bkggPSBNYXRoLnJvdW5kKE1hdGgubWF4KDQ0LCBNYXRoLm1pbihpc0NvbXBhY3QgPyA1MCA6IDc0LCBnYXRlU3BhY2luZyAtIChpc0NvbXBhY3QgPyA2IDogMTIpKSkpO1xuXG4gIGNvbnN0IGdhdGVNYWNoaW5lWCA9IE1hdGgucm91bmQod2lkdGggKiAoaXNDb21wYWN0ID8gMC42MSA6IDAuNjI1KSk7XG4gIGNvbnN0IGJ0bkNlbnRlclggPSBNYXRoLnJvdW5kKFxuICAgIE1hdGgubWluKHdpZHRoIC0gYnRuVyAqIDAuNSAtIChpc0NvbXBhY3QgPyAxMiA6IDI0KSwgZ2F0ZU1hY2hpbmVYICsgKGlzQ29tcGFjdCA/IDk2IDogMTM4KSlcbiAgKTtcbiAgY29uc3QgZ2F0ZVNjYWxlID0gTWF0aC5taW4oaXNDb21wYWN0ID8gMC4yNyA6IDAuMzYsIChnYXRlU3BhY2luZyAqIDAuNjYpIC8gMjIwKTtcblxuICBjb25zdCBnYXRlczogR2F0ZUxheW91dFtdID0gW107XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgZ2F0ZUNvdW50OyBpKyspIHtcbiAgICBjb25zdCBneSA9IE1hdGgucm91bmQocGxheVRvcCArIGdhdGVTcGFjaW5nICogKGkgKyAwLjUpKTtcbiAgICAvLyBHZW50bGUgY3VydmVkIGFyYyBzbyBvdXRlciBnYXRlcyBzaXQgc2xpZ2h0bHkgbGVmdCBvZiBjZW50ZXIgZ2F0ZSBmb3Igc2xlZWsgZmFuIGxvb2tcbiAgICBjb25zdCBub3JtID0gKGkgLSAoZ2F0ZUNvdW50IC0gMSkgLyAyKSAvICgoZ2F0ZUNvdW50IC0gMSkgLyAyKTsgLy8gLTEuLjFcbiAgICBjb25zdCBhcmNPZmZzZXQgPSBNYXRoLnJvdW5kKCgxIC0gbm9ybSAqIG5vcm0pICogKGlzQ29tcGFjdCA/IDE0IDogMjYpKTtcbiAgICBjb25zdCBneCA9IGdhdGVNYWNoaW5lWCArIGFyY09mZnNldDtcbiAgICBnYXRlcy5wdXNoKHtcbiAgICAgIGluZGV4OiBpLFxuICAgICAgeDogZ3gsXG4gICAgICB5OiBneSxcbiAgICAgIGVudHJ5WDogZ3ggLSBNYXRoLnJvdW5kKDUyICogZ2F0ZVNjYWxlKSxcbiAgICAgIGV4aXRYOiBNYXRoLm1pbih3aWR0aCAtIDI4LCBidG5DZW50ZXJYICsgYnRuVyAqIDAuNDgpLFxuICAgICAgYnRuWDogYnRuQ2VudGVyWCxcbiAgICAgIGJ0blk6IGd5LFxuICAgICAgYnRuVyxcbiAgICAgIGJ0bkgsXG4gICAgICBzY2FsZTogZ2F0ZVNjYWxlLFxuICAgIH0pO1xuICB9XG5cbiAgY29uc3QgbWVtb1pvbmVNaW5YID0gTWF0aC5yb3VuZCh3aWR0aCAqIDAuMDkpO1xuICBjb25zdCBtZW1vWm9uZU1heFggPSBNYXRoLnJvdW5kKGRpdmVydGVyWCAtIGNyYXRlV2lkdGggKiAwLjQ1KTtcbiAgY29uc3QgbWVtb1NjYWxlID0gTWF0aC5taW4oaXNDb21wYWN0ID8gMC40MiA6IDAuNTgsIChiZWx0SGVpZ2h0ICogMS40NSkgLyAyNzkpO1xuXG4gIGNvbnN0IGNhbm5vblNjYWxlID0gaXNDb21wYWN0ID8gMC4yOCA6IDAuNDtcbiAgY29uc3QgY2Fubm9uTGVmdFggPSBpc0NvbXBhY3QgPyAzNCA6IDUyO1xuICBjb25zdCBjYW5ub25SaWdodFggPSB3aWR0aCAtIChpc0NvbXBhY3QgPyAzNCA6IDUyKTtcbiAgY29uc3QgY2Fubm9uWSA9IGhlaWdodCAtIChpc0NvbXBhY3QgPyAyNiA6IDQyKTtcblxuICByZXR1cm4ge1xuICAgIHdpZHRoLFxuICAgIGhlaWdodCxcbiAgICBpc0NvbXBhY3QsXG4gICAgaHVkVG9wLFxuICAgIGh1ZEhlaWdodCxcbiAgICBodWRMZWZ0U2FmZSxcbiAgICBiZWx0U3RhcnRYLFxuICAgIGJlbHRFbmRYLFxuICAgIGJlbHRZLFxuICAgIGJlbHRIZWlnaHQsXG4gICAgZGl2ZXJ0ZXJYLFxuICAgIGRpdmVydGVyWSxcbiAgICBkaXZlcnRlclNjYWxlLFxuICAgIGNyYXRlU2NhbGUsXG4gICAgY3JhdGVXaWR0aCxcbiAgICBjcmF0ZUhlaWdodCxcbiAgICBnYXRlcyxcbiAgICBtZW1vWm9uZU1pblgsXG4gICAgbWVtb1pvbmVNYXhYLFxuICAgIG1lbW9TY2FsZSxcbiAgICBjYW5ub25MZWZ0WCxcbiAgICBjYW5ub25SaWdodFgsXG4gICAgY2Fubm9uWSxcbiAgICBjYW5ub25TY2FsZSxcbiAgfTtcbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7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QVE7QUFBQSxJQUNSLE9BQU8sT0FBTztBQUFBLElBQ2QsUUFBUSxPQUFPO0FBQUEsSUFDZixpQkFBaUI7QUFBQSxJQUNqQixPQUFPO0FBQUEsTUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLE1BQ25CLFlBQVksZUFBQUEsUUFBTyxNQUFNO0FBQUEsTUFDekIsT0FBTztBQUFBLE1BQ1AsUUFBUTtBQUFBLElBQ1Y7QUFBQSxJQUNBLFFBQVE7QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLGNBQWM7QUFBQSxJQUNoQjtBQUFBLElBQ0EsV0FBVztBQUFBLE1BQ1QsVUFBVSxDQUFDLFNBQVM7QUFDbEIsdUNBQStCLElBQUk7QUFDbkMsY0FBTSxTQUFTLEtBQUs7QUFDcEIsWUFBSSxRQUFRO0FBQ1YsaUJBQU8saUJBQWlCLG9CQUFvQixDQUFDLE1BQU07QUFDakQsY0FBRSxlQUFlO0FBQUEsVUFDbkIsQ0FBQztBQUFBLFFBQ0g7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0EsT0FBTyxDQUFDLFdBQVcsWUFBWTtBQUFBLEVBQ2pDO0FBRUEsTUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTTsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
