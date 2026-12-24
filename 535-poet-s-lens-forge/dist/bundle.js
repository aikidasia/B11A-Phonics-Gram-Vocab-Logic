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

  // ../tmp/pf-build-phaser-shim-MLreov/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-MLreov/phaser-global-shim.cjs"(exports, module) {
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

  // src/audio/SoundEngine.ts
  var SoundEngine = class {
    audio;
    bgmLoaded = false;
    bgmStarted = false;
    chimeTimer = 0;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.42,
        sfxVolume: 0.65,
        muteStorageKey: "poets_lens_forge_muted",
        defaultSfxMinGapMs: 40
      });
      void this.preloadBgm();
    }
    async preloadBgm() {
      try {
        const result = await this.audio.load({
          workshop: "assets/audio/bgm_workshop.mp3"
        });
        this.bgmLoaded = result.loaded.includes("workshop");
        if (this.bgmLoaded && this.bgmStarted) {
          this.audio.playBgm("workshop", { loop: true, volume: 0.42, fadeMs: 900 });
        }
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        if (this.bgmLoaded) {
          this.audio.playBgm("workshop", { loop: true, volume: 0.42, fadeMs: 900 });
        }
      }
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      return muted;
    }
    updateAmbient(dtSeconds) {
      if (this.audio.isMuted() || !this.bgmStarted) return;
      this.chimeTimer += dtSeconds;
      if (this.chimeTimer >= 9.5) {
        this.chimeTimer = 0;
        this.playWindChimeAccent();
      }
    }
    getSfxBus() {
      if (this.audio.isMuted()) return null;
      const ctx = this.audio.context;
      const out = this.audio.sfxGain;
      if (!ctx || !out || ctx.state !== "running") return null;
      return { ctx, out };
    }
    playClick() {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(760, now + 0.055);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.14, now + 8e-3);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.07);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.08);
    }
    playCorrectChime(streak) {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const baseBoost = Math.min(streak, 6) * 18;
      const notes = [523.25 + baseBoost, 659.25 + baseBoost, 783.99 + baseBoost, 1046.5 + baseBoost];
      notes.forEach((freq, idx) => {
        const start = now + idx * 0.055;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx % 2 === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(1e-3, start);
        gain.gain.linearRampToValueAtTime(0.16, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, start + 0.34);
        osc.connect(gain);
        gain.connect(out);
        osc.start(start);
        osc.stop(start + 0.36);
      });
    }
    playInkSplash() {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const bufferSize = Math.floor(ctx.sampleRate * 0.16);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.28));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1400, now);
      filter.frequency.exponentialRampToValueAtTime(620, now + 0.14);
      filter.Q.value = 1.8;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.16);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      noise.start(now);
      const drop = ctx.createOscillator();
      const dropGain = ctx.createGain();
      drop.type = "sine";
      drop.frequency.setValueAtTime(340, now + 0.02);
      drop.frequency.exponentialRampToValueAtTime(740, now + 0.11);
      dropGain.gain.setValueAtTime(1e-3, now + 0.02);
      dropGain.gain.linearRampToValueAtTime(0.12, now + 0.035);
      dropGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.13);
      drop.connect(dropGain);
      dropGain.connect(out);
      drop.start(now + 0.02);
      drop.stop(now + 0.14);
    }
    playForgeReaction() {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const chord = [261.63, 329.63, 392, 493.88, 587.33, 783.99, 1046.5];
      chord.forEach((freq, i) => {
        const t = now + i * 0.05;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = i < 3 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.15, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.65);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.68);
      });
      this.playInkSplash();
    }
    playGentleMiss() {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const notes = [311.13, 277.18];
      notes.forEach((freq, i) => {
        const t = now + i * 0.11;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.12, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.24);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.26);
      });
    }
    playWindChimeAccent() {
      const bus = this.getSfxBus();
      if (!bus) return;
      const { ctx, out } = bus;
      const now = ctx.currentTime;
      const pentatonic = [1046.5, 1174.66, 1318.51, 1567.98, 1760];
      const picked = [
        pentatonic[Math.floor(Math.random() * pentatonic.length)],
        pentatonic[Math.floor(Math.random() * pentatonic.length)]
      ];
      picked.forEach((freq, idx) => {
        const t = now + idx * 0.16;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.045, t + 0.02);
        gain.gain.exponentialRampToValueAtTime(8e-4, t + 0.9);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.95);
      });
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/data/poetryData.ts
  var DEVICE_META = {
    simile: {
      label: "Simile",
      shortHint: 'uses "like" or "as"',
      badgeColor: "#84ead9",
      hex: 7132868
    },
    metaphor: {
      label: "Metaphor",
      shortHint: "says it IS another thing",
      badgeColor: "#fad385",
      hex: 16041064
    },
    personification: {
      label: "Personification",
      shortHint: "gives human actions",
      badgeColor: "#f9a8bc",
      hex: 15699879
    }
  };
  var SPARK_QUESTIONS = [
    // ---- SIMILES ----
    {
      id: "sim-1",
      text: "The crescent moon glowed like a silver coin in the velvet sky.",
      device: "simile",
      cluePhrase: "like a silver coin",
      explanation: 'It uses "like" to compare the moon to a silver coin \u2014 that makes a Simile!',
      motifKey: "moon_lens",
      accentColor: 10217435
    },
    {
      id: "sim-2",
      text: "The winding river sparkled like a ribbon of melted glass.",
      device: "simile",
      cluePhrase: "like a ribbon",
      explanation: 'Comparing the river to a ribbon using "like" is a Simile!',
      motifKey: "river_wave",
      accentColor: 7132868
    },
    {
      id: "sim-3",
      text: "The afternoon sun was as warm as a freshly baked loaf of bread.",
      device: "simile",
      cluePhrase: "as warm as",
      explanation: 'Comparing two things with "as ... as" creates a Simile!',
      motifKey: "sun_emblem",
      accentColor: 16173432
    },
    {
      id: "sim-4",
      text: "Thunder rumbled across the hills like a sleepy lion.",
      device: "simile",
      cluePhrase: "like a sleepy lion",
      explanation: 'Using "like" to compare thunder to a sleepy lion is a Simile!',
      motifKey: "storm_cloud",
      accentColor: 10980346
    },
    {
      id: "sim-5",
      text: "The weeping willow swayed as gracefully as a dancer in silk.",
      device: "simile",
      cluePhrase: "as gracefully as",
      explanation: 'Notice "as gracefully as" \u2014 comparing with "as" makes a Simile!',
      motifKey: "willow_tree",
      accentColor: 8246192
    },
    {
      id: "sim-6",
      text: "The evening breeze drifted through the meadow like a soft feather.",
      device: "simile",
      cluePhrase: "like a soft feather",
      explanation: 'It compares the breeze to a feather using "like" \u2014 a Simile!',
      motifKey: "wind_ribbon",
      accentColor: 16242076
    },
    {
      id: "sim-7",
      text: "Lantern stars shimmered as brightly as scattered diamonds.",
      device: "simile",
      cluePhrase: "as brightly as",
      explanation: 'Comparing stars to diamonds with "as ... as" is a Simile!',
      motifKey: "star_lantern",
      accentColor: 16770206
    },
    {
      id: "sim-8",
      text: "Raindrops tapped on the windowpane like tiny silver drums.",
      device: "simile",
      cluePhrase: "like tiny silver drums",
      explanation: 'The word "like" connects raindrops and drums \u2014 a Simile!',
      motifKey: "storm_cloud",
      accentColor: 9226472
    },
    // ---- METAPHORS ----
    {
      id: "met-1",
      text: "The moon is a glowing pearl resting on a dark velvet pillow.",
      device: "metaphor",
      cluePhrase: "is a glowing pearl",
      explanation: 'It says the moon IS a glowing pearl directly (no "like" or "as") \u2014 a Metaphor!',
      motifKey: "moon_lens",
      accentColor: 16173432
    },
    {
      id: "met-2",
      text: "The golden sun is a warm lantern lighting the morning valley.",
      device: "metaphor",
      cluePhrase: "is a warm lantern",
      explanation: 'Calling the sun "a warm lantern" directly makes a Metaphor!',
      motifKey: "sun_emblem",
      accentColor: 16762477
    },
    {
      id: "met-3",
      text: "The quiet river is a winding highway of starlight and lilies.",
      device: "metaphor",
      cluePhrase: "is a winding highway",
      explanation: "It directly says the river IS a highway \u2014 that is a Metaphor!",
      motifKey: "river_wave",
      accentColor: 7132868
    },
    {
      id: "met-4",
      text: "The tall willow tree is a green umbrella over the brook.",
      device: "metaphor",
      cluePhrase: "is a green umbrella",
      explanation: 'Saying the willow IS an umbrella without "like" or "as" is a Metaphor!',
      motifKey: "willow_tree",
      accentColor: 8246192
    },
    {
      id: "met-5",
      text: "The storm cloud is a rumbling castle floating across the dusk.",
      device: "metaphor",
      cluePhrase: "is a rumbling castle",
      explanation: "Directly naming the storm cloud a castle is a Metaphor!",
      motifKey: "storm_cloud",
      accentColor: 11638780
    },
    {
      id: "met-6",
      text: "The night stars are tiny fireflies trapped in a jar of twilight.",
      device: "metaphor",
      cluePhrase: "are tiny fireflies",
      explanation: "Saying the stars ARE fireflies directly creates a Metaphor!",
      motifKey: "star_lantern",
      accentColor: 16769162
    },
    {
      id: "met-7",
      text: "The autumn wind is an invisible broom sweeping the garden path.",
      device: "metaphor",
      cluePhrase: "is an invisible broom",
      explanation: "Calling the wind an invisible broom directly makes a Metaphor!",
      motifKey: "wind_ribbon",
      accentColor: 16103546
    },
    {
      id: "met-8",
      text: "The twilight sky is a watercolor painting of rose and indigo.",
      device: "metaphor",
      cluePhrase: "is a watercolor painting",
      explanation: "It says the sky IS a painting directly \u2014 that is a Metaphor!",
      motifKey: "star_lantern",
      accentColor: 15965104
    },
    // ---- PERSONIFICATION ----
    {
      id: "per-1",
      text: "The evening wind whispered ancient secrets through the valley.",
      device: "personification",
      cluePhrase: "whispered ancient secrets",
      explanation: "Wind cannot really whisper secrets \u2014 giving it a human action is Personification!",
      motifKey: "wind_ribbon",
      accentColor: 16096176
    },
    {
      id: "per-2",
      text: "The weeping willow danced happily along the misty riverbank.",
      device: "personification",
      cluePhrase: "danced happily",
      explanation: "Trees do not dance happily \u2014 giving human feelings and actions is Personification!",
      motifKey: "willow_tree",
      accentColor: 8577194
    },
    {
      id: "per-3",
      text: "The friendly sun smiled down and woke the sleepy wildflowers.",
      device: "personification",
      cluePhrase: "smiled down",
      explanation: "Giving the sun a human smile and calling flowers sleepy is Personification!",
      motifKey: "sun_emblem",
      accentColor: 16764791
    },
    {
      id: "per-4",
      text: "The playful river giggled as it leaped over smooth pebbles.",
      device: "personification",
      cluePhrase: "giggled",
      explanation: "A river cannot giggle \u2014 giving it a human sound is Personification!",
      motifKey: "river_wave",
      accentColor: 7790800
    },
    {
      id: "per-5",
      text: "The grumpy storm cloud grumbled and tossed golden sparks.",
      device: "personification",
      cluePhrase: "grumbled",
      explanation: "Describing a cloud as grumpy and grumbling is Personification!",
      motifKey: "storm_cloud",
      accentColor: 12031220
    },
    {
      id: "per-6",
      text: "The silver moon tiptoed quietly across the starry rooftops.",
      device: "personification",
      cluePhrase: "tiptoed quietly",
      explanation: "The moon cannot tiptoe \u2014 giving it a human action is Personification!",
      motifKey: "moon_lens",
      accentColor: 14073082
    },
    {
      id: "per-7",
      text: "The golden stars winked at the young poet from the twilight sky.",
      device: "personification",
      cluePhrase: "winked",
      explanation: "Stars do not really wink \u2014 giving them a human gesture is Personification!",
      motifKey: "star_lantern",
      accentColor: 16361660
    },
    {
      id: "per-8",
      text: "The gentle breeze hugged the tall grass before dusk settled.",
      device: "personification",
      cluePhrase: "hugged",
      explanation: "A breeze cannot hug \u2014 giving it a human action is Personification!",
      motifKey: "wind_ribbon",
      accentColor: 16098232
    }
  ];
  var MIXER_SUBJECTS = [
    {
      id: "moon",
      label: "The Moon",
      motifKey: "moon_lens",
      zone: "upper-left",
      accentColor: 14412542,
      skyTint: 14209279
    },
    {
      id: "sun",
      label: "The Sun",
      motifKey: "sun_emblem",
      zone: "upper-right",
      accentColor: 16765306,
      skyTint: 16771276
    },
    {
      id: "wind",
      label: "The Wind",
      motifKey: "wind_ribbon",
      zone: "center-sky",
      accentColor: 16173458,
      skyTint: 16114396
    },
    {
      id: "willow",
      label: "The Willow",
      motifKey: "willow_tree",
      zone: "lower-left",
      accentColor: 8839358,
      skyTint: 14480619
    },
    {
      id: "river",
      label: "The River",
      motifKey: "river_wave",
      zone: "center-low",
      accentColor: 7528400,
      skyTint: 14283511
    },
    {
      id: "storm",
      label: "The Storm",
      motifKey: "storm_cloud",
      zone: "upper-right",
      accentColor: 12032511,
      skyTint: 13222640
    },
    {
      id: "stars",
      label: "The Stars",
      motifKey: "star_lantern",
      zone: "upper-left",
      accentColor: 16770206,
      skyTint: 15128319
    }
  ];
  var MIXER_COMPARISONS = [
    // Simile comparisons
    {
      id: "cmp-sim-1",
      device: "simile",
      phrase: "glows like a silver coin",
      motion: "shimmer",
      glowColor: 8710873
    },
    {
      id: "cmp-sim-2",
      device: "simile",
      phrase: "swirls like a silk ribbon",
      motion: "sway",
      glowColor: 16102340
    },
    {
      id: "cmp-sim-3",
      device: "simile",
      phrase: "shines as bright as a golden lantern",
      motion: "pulse",
      glowColor: 16766584
    },
    {
      id: "cmp-sim-4",
      device: "simile",
      phrase: "drifts like a painted dream",
      motion: "float",
      glowColor: 12032511
    },
    {
      id: "cmp-sim-5",
      device: "simile",
      phrase: "ripples like melted starlight",
      motion: "ripple",
      glowColor: 7528400
    },
    // Metaphor comparisons
    {
      id: "cmp-met-1",
      device: "metaphor",
      phrase: "is a luminous treasure in the twilight",
      motion: "shimmer",
      glowColor: 16766584
    },
    {
      id: "cmp-met-2",
      device: "metaphor",
      phrase: "is a velvet melody of gold and rose",
      motion: "float",
      glowColor: 16096176
    },
    {
      id: "cmp-met-3",
      device: "metaphor",
      phrase: "is a glowing compass for dreamers",
      motion: "spin",
      glowColor: 8710873
    },
    {
      id: "cmp-met-4",
      device: "metaphor",
      phrase: "is an enchanted brushstroke of light",
      motion: "pulse",
      glowColor: 16237938
    },
    {
      id: "cmp-met-5",
      device: "metaphor",
      phrase: "is a shimmering bridge across the sky",
      motion: "ripple",
      glowColor: 10980346
    },
    // Personification comparisons
    {
      id: "cmp-per-1",
      device: "personification",
      phrase: "whispers cozy secrets to the hills",
      motion: "float",
      glowColor: 16096176
    },
    {
      id: "cmp-per-2",
      device: "personification",
      phrase: "dances joyfully beneath the stars",
      motion: "sway",
      glowColor: 8839358
    },
    {
      id: "cmp-per-3",
      device: "personification",
      phrase: "sings a gentle lullaby to the valley",
      motion: "ripple",
      glowColor: 7528400
    },
    {
      id: "cmp-per-4",
      device: "personification",
      phrase: "winks playfully at the evening poet",
      motion: "pulse",
      glowColor: 16766584
    },
    {
      id: "cmp-per-5",
      device: "personification",
      phrase: "paints glowing petals across the dusk",
      motion: "shimmer",
      glowColor: 16029622
    }
  ];
  var FORGE_QUESTS = [
    { subjectId: "moon", device: "simile", label: "Bonus: Forge a Simile for The Moon!" },
    { subjectId: "wind", device: "personification", label: "Bonus: Bring The Wind to life with Personification!" },
    { subjectId: "river", device: "metaphor", label: "Bonus: Forge a Metaphor for The River!" },
    { subjectId: "willow", device: "personification", label: "Bonus: Craft a Personification for The Willow!" },
    { subjectId: "sun", device: "metaphor", label: "Bonus: Forge a Metaphor for The Sun!" },
    { subjectId: "storm", device: "simile", label: "Bonus: Forge a Simile for The Storm!" },
    { subjectId: "stars", device: "personification", label: "Bonus: Bring The Stars to life with Personification!" }
  ];
  function formatPoeticLine(subject, comparison) {
    let phrase = comparison.phrase;
    if (subject.id === "stars") {
      if (phrase.startsWith("is ")) {
        phrase = "are " + phrase.slice(3).replace(/^a |^an /, "");
      } else if (phrase.startsWith("glows ")) {
        phrase = "glow " + phrase.slice(6);
      } else if (phrase.startsWith("swirls ")) {
        phrase = "swirl " + phrase.slice(7);
      } else if (phrase.startsWith("shines ")) {
        phrase = "shine " + phrase.slice(7);
      } else if (phrase.startsWith("drifts ")) {
        phrase = "drift " + phrase.slice(7);
      } else if (phrase.startsWith("ripples ")) {
        phrase = "ripple " + phrase.slice(8);
      } else if (phrase.startsWith("whispers ")) {
        phrase = "whisper " + phrase.slice(9);
      } else if (phrase.startsWith("dances ")) {
        phrase = "dance " + phrase.slice(7);
      } else if (phrase.startsWith("sings ")) {
        phrase = "sing " + phrase.slice(6);
      } else if (phrase.startsWith("winks ")) {
        phrase = "wink " + phrase.slice(6);
      } else if (phrase.startsWith("paints ")) {
        phrase = "paint " + phrase.slice(7);
      }
    }
    return `${subject.label} ${phrase}.`;
  }

  // src/scenes/StorybookScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var ZONE_COORDS = {
    "upper-left": { x: 0.23, y: 0.22 },
    "upper-right": { x: 0.79, y: 0.23 },
    "center-sky": { x: 0.5, y: 0.21 },
    "lower-left": { x: 0.13, y: 0.51 },
    "lower-right": { x: 0.87, y: 0.5 },
    "center-low": { x: 0.5, y: 0.44 }
  };
  var StorybookScene = class extends import_phaser.default.Scene {
    bg;
    skyGlowOverlay;
    lensCenter;
    lensGlow;
    motes = [];
    activeMotifs = /* @__PURE__ */ new Map();
    elapsed = 0;
    readyCallback;
    resizeHandler;
    constructor() {
      super({ key: "StorybookScene" });
    }
    setOnReady(cb) {
      this.readyCallback = cb;
    }
    preload() {
      this.load.image("storybook_sky", "assets/backgrounds/storybook_sky.png");
      this.load.image("moon_lens", "assets/sprites/moon_lens.png");
      this.load.image("sun_emblem", "assets/sprites/sun_emblem.png");
      this.load.image("wind_ribbon", "assets/sprites/wind_ribbon.png");
      this.load.image("river_wave", "assets/sprites/river_wave.png");
      this.load.image("willow_tree", "assets/sprites/willow_tree.png");
      this.load.image("storm_cloud", "assets/sprites/storm_cloud.png");
      this.load.image("star_lantern", "assets/sprites/star_lantern.png");
      this.load.image("brass_lens", "assets/sprites/brass_lens.png");
      this.load.image("floral_ink_splash", "assets/sprites/floral_ink_splash.png");
    }
    ensureSoftGlowTexture() {
      if (this.textures.exists("soft_glow")) return;
      const size = 128;
      const canvasTex = this.textures.createCanvas("soft_glow", size, size);
      if (!canvasTex) return;
      const ctx = canvasTex.getContext();
      const grad = ctx.createRadialGradient(
        size / 2,
        size / 2,
        4,
        size / 2,
        size / 2,
        size / 2
      );
      grad.addColorStop(0, "rgba(255, 255, 255, 0.85)");
      grad.addColorStop(0.42, "rgba(255, 255, 255, 0.32)");
      grad.addColorStop(0.78, "rgba(255, 255, 255, 0.07)");
      grad.addColorStop(1, "rgba(255, 255, 255, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
      canvasTex.refresh();
    }
    create() {
      this.elapsed = 0;
      this.motes = [];
      this.activeMotifs.clear();
      this.ensureSoftGlowTexture();
      const { width, height } = this.scale;
      this.bg = this.add.image(width * 0.5, height * 0.5, "storybook_sky").setDepth(0);
      this.skyGlowOverlay = this.add.rectangle(width * 0.5, height * 0.5, width, height, 3089236, 0.12).setDepth(1);
      const moteColors = [16770984, 16233156, 9169369, 14205695];
      for (let i = 0; i < 28; i++) {
        const normX = Math.random();
        const normY = 0.06 + Math.random() * 0.58;
        const radius = 1.6 + Math.random() * 2.6;
        const color = moteColors[i % moteColors.length];
        const dot = this.add.circle(normX * width, normY * height, radius, color, 0.55).setDepth(2).setBlendMode(import_phaser.default.BlendModes.ADD);
        this.motes.push({
          dot,
          normX,
          normY,
          vx: (Math.random() - 0.5) * 8e-3,
          vy: -3e-3 - Math.random() * 6e-3,
          phase: Math.random() * Math.PI * 2,
          baseAlpha: 0.35 + Math.random() * 0.45
        });
      }
      this.lensGlow = this.add.image(width * 0.5, height * 0.27, "soft_glow").setTint(16174976).setAlpha(0.42).setDepth(3).setBlendMode(import_phaser.default.BlendModes.ADD);
      this.lensCenter = this.add.image(width * 0.5, height * 0.27, "brass_lens").setDepth(4).setAlpha(0.76);
      this.addOrMorphMotif("moon_lens", "upper-left", "shimmer", 14412542, true);
      this.addOrMorphMotif("willow_tree", "lower-left", "sway", 8839358, true);
      this.addOrMorphMotif("star_lantern", "upper-right", "float", 16770206, true);
      this.layoutScene(width, height);
      this.resizeHandler = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
        this.activeMotifs.clear();
        this.motes = [];
      });
      if (this.readyCallback) {
        this.readyCallback();
      }
    }
    layoutScene(width, height) {
      if (!this.bg) return;
      const bgW = this.bg.width || 2048;
      const bgH = this.bg.height || 1024;
      const coverScale = Math.max(width / bgW, height / bgH);
      this.bg.setPosition(width * 0.5, height * 0.5).setScale(coverScale);
      this.skyGlowOverlay.setPosition(width * 0.5, height * 0.5).setSize(width, height);
      const minDim = Math.min(width, height);
      const lensScale = import_phaser.default.Math.Clamp(minDim * 0.22 / 256, 0.32, 0.62);
      const lensY = height < 460 ? height * 0.24 : height * 0.27;
      this.lensCenter.setPosition(width * 0.5, lensY).setScale(lensScale);
      this.lensGlow.setPosition(width * 0.5, lensY).setScale(lensScale * 340 / 128);
      this.activeMotifs.forEach((m) => {
        const spriteSize = m.key === "willow_tree" ? 512 : 256;
        const targetPx = m.key === "willow_tree" ? minDim * 0.31 : minDim * 0.23;
        m.baseScale = import_phaser.default.Math.Clamp(targetPx / spriteSize, 0.24, 0.68);
        m.container.setPosition(m.baseNormX * width, m.baseNormY * height);
        m.sprite.setScale(m.baseScale);
        m.halo.setScale(targetPx * 1.45 / 128);
      });
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      this.simStep(dt);
    }
    simStep(dt) {
      if (!this.bg || !this.scale) return;
      this.elapsed += dt;
      const { width, height } = this.scale;
      for (const m of this.motes) {
        m.normX += m.vx * dt;
        m.normY += m.vy * dt;
        if (m.normY < 0.04) {
          m.normY = 0.62;
          m.normX = Math.random();
        }
        if (m.normX < 0.02) m.normX = 0.98;
        if (m.normX > 0.98) m.normX = 0.02;
        const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 2.2 + m.phase);
        m.dot.setPosition(m.normX * width, m.normY * height);
        m.dot.setAlpha(m.baseAlpha * (0.45 + 0.55 * pulse));
      }
      this.lensGlow.setAlpha(0.34 + 0.14 * Math.sin(this.elapsed * 1.4));
      this.lensCenter.setAngle(Math.sin(this.elapsed * 0.7) * 4);
      this.activeMotifs.forEach((m) => {
        const t = this.elapsed + m.phase;
        const bx = m.baseNormX * width;
        const by = m.baseNormY * height;
        switch (m.motion) {
          case "float":
            m.container.setPosition(bx + Math.sin(t * 0.9) * 8, by + Math.sin(t * 1.6) * 9);
            m.sprite.setAngle(Math.sin(t * 0.8) * 4);
            break;
          case "sway":
            m.container.setPosition(bx + Math.sin(t * 1.2) * 5, by);
            m.sprite.setAngle(Math.sin(t * 1.5) * 7.5);
            break;
          case "spin":
            m.container.setPosition(bx, by + Math.sin(t * 1.3) * 6);
            m.sprite.setAngle(Math.sin(t * 1.1) * 14);
            break;
          case "shimmer":
            m.container.setPosition(bx, by + Math.sin(t * 1.4) * 5);
            m.halo.setAlpha(0.32 + 0.22 * (0.5 + 0.5 * Math.sin(t * 3.1)));
            break;
          case "pulse":
            m.container.setPosition(bx, by);
            m.sprite.setScale(m.baseScale * (1 + Math.sin(t * 2.4) * 0.06));
            break;
          case "ripple":
            m.container.setPosition(bx + Math.cos(t * 1.5) * 10, by + Math.sin(t * 2.1) * 5);
            m.sprite.setScale(m.baseScale * (1 + Math.sin(t * 2.2) * 0.04));
            break;
        }
      });
    }
    addOrMorphMotif(motifKey, zone, motion, glowColor, silent = false) {
      const { width, height } = this.scale;
      const coords = ZONE_COORDS[zone] ?? ZONE_COORDS["center-sky"];
      const minDim = Math.min(width, height);
      const spriteSize = motifKey === "willow_tree" ? 512 : 256;
      const targetPx = motifKey === "willow_tree" ? minDim * 0.31 : minDim * 0.23;
      const baseScale = import_phaser.default.Math.Clamp(targetPx / spriteSize, 0.24, 0.68);
      const existing = this.activeMotifs.get(motifKey);
      if (existing) {
        existing.motion = motion;
        existing.halo.setTint(glowColor).setAlpha(0.45);
        if (!silent) {
          this.tweens.add({
            targets: existing.container,
            scaleX: 1.16,
            scaleY: 1.16,
            duration: 240,
            yoyo: true,
            ease: "Sine.easeOut"
          });
        }
        return;
      }
      if (this.activeMotifs.size >= 6) {
        const oldestKey = this.activeMotifs.keys().next().value;
        if (oldestKey) {
          const old = this.activeMotifs.get(oldestKey);
          old?.container.destroy();
          this.activeMotifs.delete(oldestKey);
        }
      }
      let normX = coords.x;
      let normY = coords.y;
      let sameZoneCount = 0;
      this.activeMotifs.forEach((m) => {
        if (m.zone === zone) sameZoneCount++;
      });
      if (sameZoneCount > 0) {
        normX = import_phaser.default.Math.Clamp(normX + (sameZoneCount % 2 === 0 ? -0.1 : 0.1), 0.14, 0.86);
        normY = import_phaser.default.Math.Clamp(normY + 0.05, 0.16, 0.46);
      }
      const container = this.add.container(normX * width, normY * height).setDepth(5);
      const halo = this.add.image(0, 0, "soft_glow").setTint(glowColor).setAlpha(0.42).setScale(targetPx * 1.45 / 128).setBlendMode(import_phaser.default.BlendModes.ADD);
      const sprite = this.add.image(0, 0, motifKey).setScale(baseScale);
      container.add([halo, sprite]);
      if (!silent) {
        container.setScale(0.15).setAlpha(0);
        this.tweens.add({
          targets: container,
          scaleX: 1,
          scaleY: 1,
          alpha: 1,
          duration: 540,
          ease: "Back.easeOut"
        });
      }
      this.activeMotifs.set(motifKey, {
        key: motifKey,
        zone,
        motion,
        container,
        sprite,
        halo,
        phase: Math.random() * Math.PI * 2,
        baseNormX: normX,
        baseNormY: normY,
        baseScale
      });
    }
    clearMotifs() {
      this.activeMotifs.forEach((m) => m.container.destroy());
      this.activeMotifs.clear();
    }
    getActiveMotifCount() {
      return this.activeMotifs.size;
    }
    morphSkyTint(tintHex) {
      if (!this.skyGlowOverlay) return;
      this.skyGlowOverlay.setFillStyle(tintHex, 0.18);
      this.tweens.add({
        targets: this.skyGlowOverlay,
        alpha: 0.34,
        duration: 380,
        yoyo: true,
        ease: "Sine.easeInOut"
      });
    }
    triggerFloralSplash(accentColor, motifKey) {
      const { width, height } = this.scale;
      const cx = width * 0.5 + (Math.random() - 0.5) * width * 0.26;
      const cy = height * 0.28 + (Math.random() - 0.5) * height * 0.1;
      const splash = this.add.image(cx, cy, "floral_ink_splash").setDepth(8).setScale(0.18).setAlpha(0.95).setAngle(import_phaser.default.Math.Between(-25, 25));
      this.tweens.add({
        targets: splash,
        scale: 0.78,
        alpha: 0,
        angle: splash.angle + 28,
        duration: 850,
        ease: "Cubic.easeOut",
        onComplete: () => splash.destroy()
      });
      const palette = [accentColor, 16174976, 16096176, 8184529];
      for (let i = 0; i < 16; i++) {
        const ang = Math.PI * 2 * i / 16 + Math.random() * 0.25;
        const dist = 55 + Math.random() * 95;
        const dot = this.add.circle(cx, cy, 3 + Math.random() * 3.5, palette[i % palette.length], 0.9).setDepth(9).setBlendMode(import_phaser.default.BlendModes.ADD);
        this.tweens.add({
          targets: dot,
          x: cx + Math.cos(ang) * dist,
          y: cy + Math.sin(ang) * dist,
          alpha: 0,
          scale: 0.25,
          duration: 620 + Math.random() * 260,
          ease: "Quad.easeOut",
          onComplete: () => dot.destroy()
        });
      }
      if (motifKey) {
        this.addOrMorphMotif(motifKey, "center-sky", "shimmer", accentColor, false);
      }
    }
    triggerForgeReaction(motifKey, zone, motion, glowColor, skyTint) {
      const { width, height } = this.scale;
      const cx = width * 0.5;
      const cy = height < 460 ? height * 0.24 : height * 0.28;
      this.tweens.add({
        targets: this.lensCenter,
        scaleX: this.lensCenter.scaleX * 1.28,
        scaleY: this.lensCenter.scaleY * 1.28,
        duration: 240,
        yoyo: true,
        ease: "Back.easeOut"
      });
      const ring = this.add.circle(cx, cy, 36, glowColor, 0.08).setStrokeStyle(3, glowColor, 0.9).setDepth(7).setBlendMode(import_phaser.default.BlendModes.ADD);
      this.tweens.add({
        targets: ring,
        scale: 4.2,
        alpha: 0,
        duration: 780,
        ease: "Cubic.easeOut",
        onComplete: () => ring.destroy()
      });
      this.triggerFloralSplash(glowColor);
      this.morphSkyTint(skyTint);
      this.addOrMorphMotif(motifKey, zone, motion, glowColor, false);
    }
  };

  // src/ui/WorkbenchUI.ts
  var WorkbenchUI = class {
    root;
    cb;
    titleOverlay;
    titleBestEl;
    modalOverlay;
    modalScoreEl;
    modalStreakEl;
    modalForgedEl;
    hudBar;
    modePillEl;
    scoreValEl;
    streakPillEl;
    streakValEl;
    heartsPillEl;
    heartsWrapEl;
    modeSwitchBtn;
    muteBtn;
    poemToastEl;
    toastTimeout = null;
    dockEl;
    // Phase 1 elements
    classifySection;
    chargePipsEl;
    inkFillEl;
    scrollLineEl;
    feedbackEl;
    deviceBtns = {};
    // Phase 2 / Sandbox elements
    mixerSection;
    mixerPhaseTagEl;
    questPillEl;
    subjectValEl;
    deviceValEl;
    comparisonValEl;
    previewLineEl;
    sandboxControlsEl;
    journalEl;
    constructor(root, callbacks) {
      this.root = root;
      this.cb = callbacks;
      this.buildDOM();
    }
    buildDOM() {
      this.root.innerHTML = `
      <header class="hud-bar hidden" id="hud-bar">
        <div class="hud-group">
          <div class="hud-pill"><span id="hud-mode-label">Lens Forge</span></div>
          <div class="hud-pill" id="hud-score-pill">Score <strong id="hud-score-val">0</strong></div>
          <div class="hud-pill hidden" id="hud-streak-pill">Streak <strong id="hud-streak-val">0</strong></div>
          <div class="hud-pill" id="hud-hearts-pill">
            <span>Ink</span>
            <span class="ink-hearts" id="hud-hearts-wrap"></span>
          </div>
        </div>
        <div class="hud-group">
          <button type="button" class="hud-btn" id="btn-mode-switch">Sandbox</button>
          <button type="button" class="hud-btn" id="btn-mute" aria-label="Toggle Audio">Sound On</button>
          <button type="button" class="hud-btn" id="btn-home">Title</button>
        </div>
      </header>

      <div class="poem-toast" id="poem-toast" aria-live="polite"></div>

      <section class="workbench-dock hidden" id="workbench-dock">
        <!-- Phase 1: Classify the Spark -->
        <div id="classify-section">
          <div class="spark-header">
            <span class="phase-tag">Phase 1 \xB7 Classify the Spark</span>
            <div class="charge-track">
              <span>Forge Charge</span>
              <span id="charge-pips"></span>
            </div>
          </div>
          <div class="ink-timer-wrap" aria-label="Ink fade timer">
            <div class="ink-timer-fill" id="ink-timer-fill"></div>
          </div>
          <div class="parchment-scroll">
            <p class="scroll-line" id="scroll-line">...</p>
          </div>
          <div class="feedback-banner neutral" id="feedback-banner">
            Choose the literary device before the ink fades!
          </div>
          <div class="device-btn-row">
            <button type="button" class="device-btn simile" data-device="simile">
              <span class="dev-title">Simile</span>
              <span class="dev-sub">like / as</span>
            </button>
            <button type="button" class="device-btn metaphor" data-device="metaphor">
              <span class="dev-title">Metaphor</span>
              <span class="dev-sub">is / are</span>
            </button>
            <button type="button" class="device-btn personification" data-device="personification">
              <span class="dev-title">Personification</span>
              <span class="dev-sub">human action</span>
            </button>
          </div>
        </div>

        <!-- Phase 2 / Sandbox: Lab Mixer Lens Forge -->
        <div id="mixer-section" class="hidden">
          <div class="mixer-top-row">
            <span class="phase-tag" id="mixer-phase-tag">Phase 2 \xB7 Forge the Lens</span>
            <span class="quest-pill" id="quest-pill">Mix a subject, device &amp; image!</span>
            <div class="mixer-actions hidden" id="sandbox-controls">
              <button type="button" class="btn-mini" id="btn-muse">Muse Spark</button>
              <button type="button" class="btn-mini" id="btn-clear-sky">Clear Sky</button>
            </div>
          </div>
          <div class="mixer-slots">
            <div class="mixer-slot">
              <span class="slot-label">Subject</span>
              <div class="slot-stepper">
                <button type="button" class="step-btn" id="subj-prev" aria-label="Previous subject">&#8249;</button>
                <span class="slot-value" id="subj-val">The Moon</span>
                <button type="button" class="step-btn" id="subj-next" aria-label="Next subject">&#8250;</button>
              </div>
            </div>
            <div class="mixer-slot">
              <span class="slot-label">Device Lens</span>
              <div class="slot-stepper">
                <button type="button" class="step-btn" id="dev-prev" aria-label="Previous device">&#8249;</button>
                <span class="slot-value" id="dev-val">Simile</span>
                <button type="button" class="step-btn" id="dev-next" aria-label="Next device">&#8250;</button>
              </div>
            </div>
            <div class="mixer-slot">
              <span class="slot-label">Evocative Image</span>
              <div class="slot-stepper">
                <button type="button" class="step-btn" id="cmp-prev" aria-label="Previous comparison">&#8249;</button>
                <span class="slot-value" id="cmp-val">glows like a silver coin</span>
                <button type="button" class="step-btn" id="cmp-next" aria-label="Next comparison">&#8250;</button>
              </div>
            </div>
          </div>
          <div class="mixer-preview-row">
            <div class="mixer-preview-text" id="preview-line">The Moon glows like a silver coin.</div>
            <button type="button" class="btn-forge" id="btn-forge-lens">Forge Lens</button>
          </div>
          <div class="sandbox-journal hidden" id="sandbox-journal"></div>
        </div>
      </section>

      <!-- Title Overlay -->
      <div class="title-overlay" id="title-overlay">
        <div class="title-card">
          <span class="title-eyebrow">Enchanted Poetry Workshop</span>
          <h1 class="title-heading">Poet's Lens Forge</h1>
          <p class="title-subtitle">
            Classify figurative sparks before the ink fades, then blend vivid subjects and comparisons to paint the twilight sky alive.
          </p>
          <div class="device-legend">
            <div class="legend-chip simile">
              <span class="chip-name">Simile</span>
              <span class="chip-hint">Compares with "like" or "as"</span>
            </div>
            <div class="legend-chip metaphor">
              <span class="chip-name">Metaphor</span>
              <span class="chip-hint">Says it IS another thing</span>
            </div>
            <div class="legend-chip personification">
              <span class="chip-name">Personification</span>
              <span class="chip-hint">Gives human actions</span>
            </div>
          </div>
          <div class="title-actions">
            <button type="button" class="btn-primary" id="btn-play-forge">Play Forge</button>
            <button type="button" class="btn-secondary" id="btn-play-sandbox">Sandbox Studio</button>
          </div>
          <div class="title-best hidden" id="title-best">Best Forge Score: 0</div>
        </div>
      </div>

      <!-- Game Over Modal -->
      <div class="modal-overlay hidden" id="gameover-modal">
        <div class="title-card">
          <span class="title-eyebrow">Inkwell Restored</span>
          <h2 class="title-heading" style="font-size: clamp(28px, 4.4vw, 40px);">Evening Anthology Complete</h2>
          <p class="title-subtitle">
            Your figurative lenses illuminated the storybook sky! Ready to forge more verses?
          </p>
          <div class="summary-stats">
            <div class="stat-box">
              <span class="stat-num" id="modal-score">0</span>
              <span class="stat-lbl">Score</span>
            </div>
            <div class="stat-box">
              <span class="stat-num" id="modal-streak">0</span>
              <span class="stat-lbl">Best Streak</span>
            </div>
            <div class="stat-box">
              <span class="stat-num" id="modal-forged">0</span>
              <span class="stat-lbl">Lenses Forged</span>
            </div>
          </div>
          <div class="title-actions">
            <button type="button" class="btn-primary" id="btn-retry-forge">Forge Again</button>
            <button type="button" class="btn-secondary" id="btn-modal-sandbox">Sandbox Studio</button>
          </div>
        </div>
      </div>
    `;
      this.titleOverlay = this.q("#title-overlay");
      this.titleBestEl = this.q("#title-best");
      this.modalOverlay = this.q("#gameover-modal");
      this.modalScoreEl = this.q("#modal-score");
      this.modalStreakEl = this.q("#modal-streak");
      this.modalForgedEl = this.q("#modal-forged");
      this.hudBar = this.q("#hud-bar");
      this.modePillEl = this.q("#hud-mode-label");
      this.scoreValEl = this.q("#hud-score-val");
      this.streakPillEl = this.q("#hud-streak-pill");
      this.streakValEl = this.q("#hud-streak-val");
      this.heartsPillEl = this.q("#hud-hearts-pill");
      this.heartsWrapEl = this.q("#hud-hearts-wrap");
      this.modeSwitchBtn = this.q("#btn-mode-switch");
      this.muteBtn = this.q("#btn-mute");
      this.poemToastEl = this.q("#poem-toast");
      this.dockEl = this.q("#workbench-dock");
      this.classifySection = this.q("#classify-section");
      this.chargePipsEl = this.q("#charge-pips");
      this.inkFillEl = this.q("#ink-timer-fill");
      this.scrollLineEl = this.q("#scroll-line");
      this.feedbackEl = this.q("#feedback-banner");
      ["simile", "metaphor", "personification"].forEach((dev) => {
        const btn = this.root.querySelector(`button[data-device="${dev}"]`);
        this.deviceBtns[dev] = btn;
        btn.addEventListener("click", () => this.cb.onClassify(dev));
      });
      this.mixerSection = this.q("#mixer-section");
      this.mixerPhaseTagEl = this.q("#mixer-phase-tag");
      this.questPillEl = this.q("#quest-pill");
      this.subjectValEl = this.q("#subj-val");
      this.deviceValEl = this.q("#dev-val");
      this.comparisonValEl = this.q("#cmp-val");
      this.previewLineEl = this.q("#preview-line");
      this.sandboxControlsEl = this.q("#sandbox-controls");
      this.journalEl = this.q("#sandbox-journal");
      this.q("#btn-play-forge").addEventListener("click", () => this.cb.onStartForge());
      this.q("#btn-play-sandbox").addEventListener("click", () => this.cb.onStartSandbox());
      this.q("#btn-retry-forge").addEventListener("click", () => this.cb.onStartForge());
      this.q("#btn-modal-sandbox").addEventListener("click", () => this.cb.onStartSandbox());
      this.q("#btn-home").addEventListener("click", () => this.cb.onReturnTitle());
      this.modeSwitchBtn.addEventListener("click", () => this.cb.onToggleMode());
      this.muteBtn.addEventListener("click", () => this.cb.onToggleMute());
      this.q("#subj-prev").addEventListener("click", () => this.cb.onStepSubject(-1));
      this.q("#subj-next").addEventListener("click", () => this.cb.onStepSubject(1));
      this.q("#dev-prev").addEventListener("click", () => this.cb.onStepDevice(-1));
      this.q("#dev-next").addEventListener("click", () => this.cb.onStepDevice(1));
      this.q("#cmp-prev").addEventListener("click", () => this.cb.onStepComparison(-1));
      this.q("#cmp-next").addEventListener("click", () => this.cb.onStepComparison(1));
      this.q("#btn-forge-lens").addEventListener("click", () => this.cb.onForgeLens());
      this.q("#btn-muse").addEventListener("click", () => this.cb.onRandomizeMixer());
      this.q("#btn-clear-sky").addEventListener("click", () => this.cb.onClearSandbox());
    }
    q(selector) {
      const el = this.root.querySelector(selector);
      if (!el) throw new Error(`Missing UI element: ${selector}`);
      return el;
    }
    syncState(state, currentSpark, feedback, mixer, buttonsLocked) {
      this.titleOverlay.classList.toggle("hidden", state.screen !== "title");
      this.modalOverlay.classList.toggle("hidden", state.screen !== "gameover");
      this.hudBar.classList.toggle("hidden", state.screen !== "playing");
      this.dockEl.classList.toggle("hidden", state.screen !== "playing");
      if (state.bestScore > 0) {
        this.titleBestEl.textContent = `Best Forge Score: ${state.bestScore}`;
        this.titleBestEl.classList.remove("hidden");
      }
      if (state.screen === "gameover") {
        this.modalScoreEl.textContent = String(state.score);
        this.modalStreakEl.textContent = String(state.bestStreak);
        this.modalForgedEl.textContent = String(state.forgedCount);
      }
      const isSandbox = state.mode === "sandbox";
      this.modePillEl.textContent = isSandbox ? "Sandbox Studio" : "Lens Forge";
      this.scoreValEl.textContent = String(state.score);
      this.q("#hud-score-pill").classList.toggle("hidden", isSandbox);
      this.heartsPillEl.classList.toggle("hidden", isSandbox);
      if (!isSandbox && state.streak >= 2) {
        this.streakValEl.textContent = `${state.streak}x`;
        this.streakPillEl.classList.remove("hidden");
      } else {
        this.streakPillEl.classList.add("hidden");
      }
      this.modeSwitchBtn.textContent = isSandbox ? "Play Forge" : "Sandbox";
      this.muteBtn.textContent = state.muted ? "Muted" : "Sound On";
      let heartsHtml = "";
      for (let i = 0; i < state.maxLives; i++) {
        heartsHtml += `<span class="ink-drop${i >= state.lives ? " spent" : ""}"></span>`;
      }
      this.heartsWrapEl.innerHTML = heartsHtml;
      if (state.screen !== "playing") return;
      const showMixer = isSandbox || state.phase === "mixer";
      this.classifySection.classList.toggle("hidden", showMixer);
      this.mixerSection.classList.toggle("hidden", !showMixer);
      if (!showMixer && currentSpark) {
        let pipsHtml = "";
        for (let i = 0; i < state.chargeNeeded; i++) {
          pipsHtml += `<span class="charge-pip${i < state.charge ? " filled" : ""}"></span>`;
        }
        this.chargePipsEl.innerHTML = pipsHtml;
        const pct = Math.max(0, Math.min(100, state.inkTimer / state.inkDuration * 100));
        this.inkFillEl.style.width = `${pct.toFixed(1)}%`;
        if (feedback.revealClue && currentSpark.cluePhrase) {
          const idx = currentSpark.text.toLowerCase().indexOf(currentSpark.cluePhrase.toLowerCase());
          if (idx >= 0) {
            const before = currentSpark.text.slice(0, idx);
            const match = currentSpark.text.slice(idx, idx + currentSpark.cluePhrase.length);
            const after = currentSpark.text.slice(idx + currentSpark.cluePhrase.length);
            this.scrollLineEl.innerHTML = `${this.escapeHtml(before)}<mark class="clue-hl">${this.escapeHtml(match)}</mark>${this.escapeHtml(after)}`;
          } else {
            this.scrollLineEl.textContent = currentSpark.text;
          }
        } else {
          this.scrollLineEl.textContent = currentSpark.text;
        }
        this.feedbackEl.textContent = feedback.text;
        this.feedbackEl.className = `feedback-banner ${feedback.tone}`;
        ["simile", "metaphor", "personification"].forEach((dev) => {
          this.deviceBtns[dev].disabled = buttonsLocked;
        });
      } else if (showMixer) {
        this.mixerPhaseTagEl.textContent = isSandbox ? "Sandbox Studio \xB7 Mix & Layer Living Imagery" : "Phase 2 \xB7 Forge the Light-Lens";
        if (isSandbox) {
          this.questPillEl.classList.add("hidden");
          this.sandboxControlsEl.classList.remove("hidden");
        } else {
          this.sandboxControlsEl.classList.add("hidden");
          if (mixer.quest) {
            this.questPillEl.textContent = mixer.quest.label;
            this.questPillEl.classList.remove("hidden");
          } else {
            this.questPillEl.classList.add("hidden");
          }
        }
        const subject = MIXER_SUBJECTS[mixer.subjectIndex];
        const matchingComparisons = MIXER_COMPARISONS.filter((c) => c.device === mixer.device);
        const comparison = matchingComparisons[mixer.comparisonIndex % matchingComparisons.length];
        this.subjectValEl.textContent = subject.label;
        this.deviceValEl.textContent = DEVICE_META[mixer.device].label;
        this.deviceValEl.style.color = DEVICE_META[mixer.device].badgeColor;
        this.comparisonValEl.textContent = comparison.phrase;
        this.previewLineEl.textContent = formatPoeticLine(subject, comparison);
        if (isSandbox && mixer.journal.length > 0) {
          this.journalEl.classList.remove("hidden");
          this.journalEl.innerHTML = mixer.journal.slice(0, 6).map((p) => `<span class="journal-chip">${this.escapeHtml(p.line)}</span>`).join("");
        } else {
          this.journalEl.classList.add("hidden");
        }
      }
    }
    showPoemToast(text) {
      this.poemToastEl.textContent = text;
      this.poemToastEl.classList.add("visible");
      if (this.toastTimeout !== null) {
        window.clearTimeout(this.toastTimeout);
      }
      this.toastTimeout = window.setTimeout(() => {
        this.poemToastEl.classList.remove("visible");
        this.toastTimeout = null;
      }, 3200);
    }
    escapeHtml(str) {
      return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
    }
  };

  // src/main.ts
  var DEVICES_ORDER = ["simile", "metaphor", "personification"];
  var BEST_SCORE_KEY = "poets_lens_forge_best_score_v1";
  var BASE_INK_DURATION = 18;
  var MAX_LIVES = 4;
  var CHARGE_NEEDED = 2;
  var PoetsLensForgeApp = class {
    phaserGame;
    scene;
    sound;
    ui;
    state;
    paused = false;
    questionPool = [];
    currentSpark = null;
    feedback = {
      text: "Choose the literary device before the ink fades!",
      tone: "neutral",
      revealClue: false
    };
    feedbackCooldown = 0;
    pendingPhaseTransition = null;
    subjectIndex = 0;
    mixerDevice = "simile";
    comparisonIndex = 0;
    activeQuest = null;
    questCursor = 0;
    sandboxJournal = [];
    rafLast = 0;
    rafId = 0;
    constructor() {
      this.sound = new SoundEngine();
      this.state = {
        screen: "title",
        mode: "forge",
        phase: "classify",
        score: 0,
        bestScore: 0,
        lives: MAX_LIVES,
        maxLives: MAX_LIVES,
        streak: 0,
        bestStreak: 0,
        charge: 0,
        chargeNeeded: CHARGE_NEEDED,
        inkTimer: BASE_INK_DURATION,
        inkDuration: BASE_INK_DURATION,
        classifiedCount: 0,
        forgedCount: 0,
        muted: this.sound.isMuted(),
        player: {
          activeMotifs: 3,
          lastForgedLine: ""
        }
      };
      const uiRoot = document.getElementById("ui-root");
      if (!uiRoot) throw new Error("Missing #ui-root");
      this.ui = new WorkbenchUI(uiRoot, {
        onStartForge: () => this.startForge(),
        onStartSandbox: () => this.startSandbox(),
        onReturnTitle: () => this.returnToTitle(),
        onToggleMode: () => this.toggleMode(),
        onToggleMute: () => this.toggleMute(),
        onClassify: (dev) => this.classify(dev),
        onStepSubject: (d) => this.stepSubject(d),
        onStepDevice: (d) => this.stepDevice(d),
        onStepComparison: (d) => this.stepComparison(d),
        onForgeLens: () => this.forgeCurrent(),
        onRandomizeMixer: () => this.randomizeMixer(),
        onClearSandbox: () => this.clearSandbox()
      });
      this.scene = new StorybookScene();
      this.scene.setOnReady(() => {
        this.state.player.activeMotifs = this.scene.getActiveMotifCount();
        this.renderUI();
      });
      this.phaserGame = new import_phaser2.default.Game({
        type: import_phaser2.default.AUTO,
        parent: "game-container",
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: "#1b1630",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          autoCenter: import_phaser2.default.Scale.NO_CENTER
        },
        render: {
          antialias: true,
          mipmapFilter: "LINEAR_MIPMAP_LINEAR"
        },
        scene: [this.scene]
      });
      this.attachEvents();
      void this.hydrateBestScore();
      this.exposeWindowHandle();
      this.renderUI();
      this.startLoop();
    }
    async hydrateBestScore() {
      try {
        const saved = await loadState(BEST_SCORE_KEY, 0);
        if (typeof saved === "number" && saved > this.state.bestScore) {
          this.state.bestScore = saved;
          this.renderUI();
        }
      } catch {
      }
    }
    attachEvents() {
      const container = document.getElementById("game-container");
      container?.addEventListener(
        "webglcontextlost",
        (ev) => {
          ev.preventDefault();
        },
        false
      );
      window.addEventListener("keydown", (e) => {
        if (this.state.screen !== "playing") return;
        if (this.state.mode === "forge" && this.state.phase === "classify") {
          if (e.key === "1") this.classify("simile");
          else if (e.key === "2") this.classify("metaphor");
          else if (e.key === "3") this.classify("personification");
        } else if (e.key === "Enter") {
          this.forgeCurrent();
        }
      });
    }
    startLoop() {
      this.rafLast = performance.now();
      const tick = (now) => {
        const dt = Math.min((now - this.rafLast) / 1e3, 0.1);
        this.rafLast = now;
        if (!this.paused) {
          this.stepLogic(dt);
        }
        this.rafId = window.requestAnimationFrame(tick);
      };
      this.rafId = window.requestAnimationFrame(tick);
    }
    stepLogic(dt) {
      this.sound.updateAmbient(dt);
      if (this.state.screen !== "playing") return;
      if (this.feedbackCooldown > 0) {
        this.feedbackCooldown -= dt;
        if (this.feedbackCooldown <= 0) {
          this.feedbackCooldown = 0;
          const action = this.pendingPhaseTransition;
          this.pendingPhaseTransition = null;
          if (action === "gameover") {
            this.enterGameOver();
          } else if (action === "to-mixer") {
            this.enterMixerPhase();
          } else if (action === "next-spark") {
            this.nextSparkQuestion();
          }
        }
        return;
      }
      if (this.state.mode === "forge" && this.state.phase === "classify") {
        this.state.inkTimer = Math.max(0, this.state.inkTimer - dt);
        if (this.state.inkTimer <= 0) {
          this.handleInkFaded();
        } else {
          this.renderUI();
        }
      }
    }
    refillQuestionPool() {
      this.questionPool = [...SPARK_QUESTIONS];
      for (let i = this.questionPool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [this.questionPool[i], this.questionPool[j]] = [
          this.questionPool[j],
          this.questionPool[i]
        ];
      }
    }
    nextSparkQuestion() {
      if (this.questionPool.length === 0) {
        this.refillQuestionPool();
      }
      this.currentSpark = this.questionPool.pop() ?? SPARK_QUESTIONS[0];
      const speedUp = Math.min(5, Math.floor(this.state.forgedCount * 0.7));
      this.state.inkDuration = BASE_INK_DURATION - speedUp;
      this.state.inkTimer = this.state.inkDuration;
      this.feedback = {
        text: "Choose the literary device before the ink fades!",
        tone: "neutral",
        revealClue: false
      };
      this.renderUI();
    }
    startForge() {
      this.sound.unlockAndStartBgm();
      this.sound.playClick();
      this.state.screen = "playing";
      this.state.mode = "forge";
      this.state.phase = "classify";
      this.state.score = 0;
      this.state.lives = MAX_LIVES;
      this.state.streak = 0;
      this.state.bestStreak = 0;
      this.state.charge = 0;
      this.state.classifiedCount = 0;
      this.state.forgedCount = 0;
      this.feedbackCooldown = 0;
      this.pendingPhaseTransition = null;
      this.refillQuestionPool();
      this.nextSparkQuestion();
    }
    startSandbox() {
      this.sound.unlockAndStartBgm();
      this.sound.playClick();
      this.state.screen = "playing";
      this.state.mode = "sandbox";
      this.state.phase = "mixer";
      this.feedbackCooldown = 0;
      this.pendingPhaseTransition = null;
      this.activeQuest = null;
      this.renderUI();
    }
    returnToTitle() {
      this.sound.playClick();
      this.state.screen = "title";
      this.feedbackCooldown = 0;
      this.pendingPhaseTransition = null;
      this.renderUI();
    }
    toggleMode() {
      if (this.state.mode === "forge") {
        this.startSandbox();
      } else {
        this.startForge();
      }
    }
    toggleMute() {
      this.state.muted = this.sound.toggleMute();
      this.renderUI();
    }
    classify(device) {
      if (this.state.screen !== "playing" || this.state.mode !== "forge" || this.state.phase !== "classify" || this.feedbackCooldown > 0 || !this.currentSpark) {
        return;
      }
      this.sound.unlockAndStartBgm();
      if (device === this.currentSpark.device) {
        this.state.streak += 1;
        this.state.bestStreak = Math.max(this.state.bestStreak, this.state.streak);
        this.state.classifiedCount += 1;
        this.state.charge += 1;
        const timeBonus = Math.round(this.state.inkTimer / this.state.inkDuration * 40);
        const streakBonus = Math.min(this.state.streak - 1, 5) * 20;
        const earned = 100 + timeBonus + streakBonus;
        this.state.score += earned;
        this.updateBestScore();
        this.sound.playCorrectChime(this.state.streak);
        this.sound.playInkSplash();
        this.scene.triggerFloralSplash(this.currentSpark.accentColor, this.currentSpark.motifKey);
        this.state.player.activeMotifs = this.scene.getActiveMotifCount();
        this.feedback = {
          text: `Brilliant! +${earned} pts \u2014 ${this.currentSpark.explanation}`,
          tone: "correct",
          revealClue: true
        };
        this.feedbackCooldown = 1.45;
        this.pendingPhaseTransition = this.state.charge >= this.state.chargeNeeded ? "to-mixer" : "next-spark";
      } else {
        this.state.streak = 0;
        this.state.lives = Math.max(0, this.state.lives - 1);
        this.sound.playGentleMiss();
        this.feedback = {
          text: `Almost! That's ${DEVICE_META[this.currentSpark.device].label}. ${this.currentSpark.explanation}`,
          tone: "gentle",
          revealClue: true
        };
        this.feedbackCooldown = 2.3;
        this.pendingPhaseTransition = this.state.lives <= 0 ? "gameover" : "next-spark";
      }
      this.renderUI();
    }
    handleInkFaded() {
      if (!this.currentSpark) return;
      this.state.streak = 0;
      this.state.lives = Math.max(0, this.state.lives - 1);
      this.sound.playGentleMiss();
      this.feedback = {
        text: `The ink faded! It was ${DEVICE_META[this.currentSpark.device].label}. ${this.currentSpark.explanation}`,
        tone: "gentle",
        revealClue: true
      };
      this.feedbackCooldown = 2.2;
      this.pendingPhaseTransition = this.state.lives <= 0 ? "gameover" : "next-spark";
      this.renderUI();
    }
    enterMixerPhase() {
      this.state.phase = "mixer";
      this.state.charge = 0;
      this.activeQuest = FORGE_QUESTS[this.questCursor % FORGE_QUESTS.length];
      this.questCursor += 1;
      this.renderUI();
    }
    stepSubject(delta) {
      this.sound.unlockAndStartBgm();
      this.sound.playClick();
      const len = MIXER_SUBJECTS.length;
      this.subjectIndex = (this.subjectIndex + delta + len) % len;
      this.renderUI();
    }
    stepDevice(delta) {
      this.sound.unlockAndStartBgm();
      this.sound.playClick();
      const idx = DEVICES_ORDER.indexOf(this.mixerDevice);
      this.mixerDevice = DEVICES_ORDER[(idx + delta + DEVICES_ORDER.length) % DEVICES_ORDER.length];
      this.comparisonIndex = 0;
      this.renderUI();
    }
    stepComparison(delta) {
      this.sound.unlockAndStartBgm();
      this.sound.playClick();
      const list = MIXER_COMPARISONS.filter((c) => c.device === this.mixerDevice);
      this.comparisonIndex = (this.comparisonIndex + delta + list.length) % list.length;
      this.renderUI();
    }
    randomizeMixer() {
      this.sound.unlockAndStartBgm();
      this.sound.playClick();
      this.subjectIndex = Math.floor(Math.random() * MIXER_SUBJECTS.length);
      this.mixerDevice = DEVICES_ORDER[Math.floor(Math.random() * DEVICES_ORDER.length)];
      const list = MIXER_COMPARISONS.filter((c) => c.device === this.mixerDevice);
      this.comparisonIndex = Math.floor(Math.random() * list.length);
      this.renderUI();
    }
    clearSandbox() {
      this.sound.playClick();
      this.scene.clearMotifs();
      this.sandboxJournal = [];
      this.state.player.activeMotifs = 0;
      this.renderUI();
    }
    forgeCurrent() {
      if (this.state.screen !== "playing") return;
      if (this.state.mode === "forge" && this.state.phase !== "mixer") return;
      this.sound.unlockAndStartBgm();
      const subject = MIXER_SUBJECTS[this.subjectIndex];
      const list = MIXER_COMPARISONS.filter((c) => c.device === this.mixerDevice);
      const comparison = list[this.comparisonIndex % list.length];
      const line = formatPoeticLine(subject, comparison);
      const forged = {
        id: `poem-${Date.now()}`,
        line,
        subject,
        device: this.mixerDevice,
        comparison
      };
      this.sound.playForgeReaction();
      this.scene.triggerForgeReaction(
        subject.motifKey,
        subject.zone,
        comparison.motion,
        comparison.glowColor,
        subject.skyTint
      );
      this.state.forgedCount += 1;
      this.state.player.lastForgedLine = line;
      this.state.player.activeMotifs = this.scene.getActiveMotifCount();
      if (this.state.mode === "forge") {
        let bonus = 150;
        let toastPrefix = "Lens Forged! ";
        if (this.activeQuest && this.activeQuest.device === this.mixerDevice && (!this.activeQuest.subjectId || this.activeQuest.subjectId === subject.id)) {
          bonus = 250;
          toastPrefix = "Inspiration Bonus +250! ";
          if (this.state.lives < this.state.maxLives) {
            this.state.lives += 1;
          }
        }
        this.state.score += bonus;
        this.updateBestScore();
        this.ui.showPoemToast(`${toastPrefix}"${line}"`);
        this.state.phase = "classify";
        this.nextSparkQuestion();
      } else {
        this.sandboxJournal.unshift(forged);
        if (this.sandboxJournal.length > 8) {
          this.sandboxJournal.pop();
        }
        this.ui.showPoemToast(`"${line}"`);
        this.renderUI();
      }
    }
    enterGameOver() {
      this.state.screen = "gameover";
      this.updateBestScore();
      this.renderUI();
    }
    updateBestScore() {
      if (this.state.score > this.state.bestScore) {
        this.state.bestScore = this.state.score;
        void saveState(BEST_SCORE_KEY, this.state.bestScore);
      }
    }
    renderUI() {
      this.ui.syncState(
        this.state,
        this.currentSpark,
        this.feedback,
        {
          subjectIndex: this.subjectIndex,
          device: this.mixerDevice,
          comparisonIndex: this.comparisonIndex,
          quest: this.activeQuest,
          journal: this.sandboxJournal
        },
        this.feedbackCooldown > 0
      );
    }
    exposeWindowHandle() {
      window.game = {
        state: this.state,
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds / 0.05));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepLogic(dt);
            this.scene.simStep(dt);
          }
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        startForge: () => this.startForge(),
        startSandbox: () => this.startSandbox(),
        classify: (device) => this.classify(device),
        forgeCurrent: () => this.forgeCurrent()
      };
    }
  };
  void (async () => {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    new PoetsLensForgeApp();
  })();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLU1McmVvdi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8vU291bmRFbmdpbmUudHMiLCAiLi4vc3JjL2RhdGEvcG9ldHJ5RGF0YS50cyIsICIuLi9zcmMvc2NlbmVzL1N0b3J5Ym9va1NjZW5lLnRzIiwgIi4uL3NyYy91aS9Xb3JrYmVuY2hVSS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgU291bmRFbmdpbmUgfSBmcm9tICcuL2F1ZGlvL1NvdW5kRW5naW5lJztcbmltcG9ydCB7XG4gIERFVklDRV9NRVRBLFxuICBGT1JHRV9RVUVTVFMsXG4gIE1JWEVSX0NPTVBBUklTT05TLFxuICBNSVhFUl9TVUJKRUNUUyxcbiAgU1BBUktfUVVFU1RJT05TLFxuICBmb3JtYXRQb2V0aWNMaW5lLFxufSBmcm9tICcuL2RhdGEvcG9ldHJ5RGF0YSc7XG5pbXBvcnQgeyBTdG9yeWJvb2tTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1N0b3J5Ym9va1NjZW5lJztcbmltcG9ydCB7XG4gIEZvcmdlZFBvZW0sXG4gIEZvcmdlUXVlc3QsXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBMaXRlcmFyeURldmljZSxcbiAgU3BhcmtRdWVzdGlvbixcbn0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBXb3JrYmVuY2hVSSB9IGZyb20gJy4vdWkvV29ya2JlbmNoVUknO1xuXG5jb25zdCBERVZJQ0VTX09SREVSOiBMaXRlcmFyeURldmljZVtdID0gWydzaW1pbGUnLCAnbWV0YXBob3InLCAncGVyc29uaWZpY2F0aW9uJ107XG5jb25zdCBCRVNUX1NDT1JFX0tFWSA9ICdwb2V0c19sZW5zX2ZvcmdlX2Jlc3Rfc2NvcmVfdjEnO1xuY29uc3QgQkFTRV9JTktfRFVSQVRJT04gPSAxODtcbmNvbnN0IE1BWF9MSVZFUyA9IDQ7XG5jb25zdCBDSEFSR0VfTkVFREVEID0gMjtcblxuY2xhc3MgUG9ldHNMZW5zRm9yZ2VBcHAge1xuICBwcml2YXRlIHBoYXNlckdhbWU6IFBoYXNlci5HYW1lO1xuICBwcml2YXRlIHNjZW5lOiBTdG9yeWJvb2tTY2VuZTtcbiAgcHJpdmF0ZSBzb3VuZDogU291bmRFbmdpbmU7XG4gIHByaXZhdGUgdWk6IFdvcmtiZW5jaFVJO1xuXG4gIHByaXZhdGUgc3RhdGU6IEdhbWVTdGF0ZVNuYXBzaG90O1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHF1ZXN0aW9uUG9vbDogU3BhcmtRdWVzdGlvbltdID0gW107XG4gIHByaXZhdGUgY3VycmVudFNwYXJrOiBTcGFya1F1ZXN0aW9uIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZmVlZGJhY2s6IHsgdGV4dDogc3RyaW5nOyB0b25lOiAnbmV1dHJhbCcgfCAnY29ycmVjdCcgfCAnZ2VudGxlJzsgcmV2ZWFsQ2x1ZTogYm9vbGVhbiB9ID0ge1xuICAgIHRleHQ6ICdDaG9vc2UgdGhlIGxpdGVyYXJ5IGRldmljZSBiZWZvcmUgdGhlIGluayBmYWRlcyEnLFxuICAgIHRvbmU6ICduZXV0cmFsJyxcbiAgICByZXZlYWxDbHVlOiBmYWxzZSxcbiAgfTtcbiAgcHJpdmF0ZSBmZWVkYmFja0Nvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBwZW5kaW5nUGhhc2VUcmFuc2l0aW9uOiAnbmV4dC1zcGFyaycgfCAndG8tbWl4ZXInIHwgJ2dhbWVvdmVyJyB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgc3ViamVjdEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBtaXhlckRldmljZTogTGl0ZXJhcnlEZXZpY2UgPSAnc2ltaWxlJztcbiAgcHJpdmF0ZSBjb21wYXJpc29uSW5kZXggPSAwO1xuICBwcml2YXRlIGFjdGl2ZVF1ZXN0OiBGb3JnZVF1ZXN0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcXVlc3RDdXJzb3IgPSAwO1xuICBwcml2YXRlIHNhbmRib3hKb3VybmFsOiBGb3JnZWRQb2VtW10gPSBbXTtcblxuICBwcml2YXRlIHJhZkxhc3QgPSAwO1xuICBwcml2YXRlIHJhZklkID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLnNvdW5kID0gbmV3IFNvdW5kRW5naW5lKCk7XG4gICAgdGhpcy5zdGF0ZSA9IHtcbiAgICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICAgIG1vZGU6ICdmb3JnZScsXG4gICAgICBwaGFzZTogJ2NsYXNzaWZ5JyxcbiAgICAgIHNjb3JlOiAwLFxuICAgICAgYmVzdFNjb3JlOiAwLFxuICAgICAgbGl2ZXM6IE1BWF9MSVZFUyxcbiAgICAgIG1heExpdmVzOiBNQVhfTElWRVMsXG4gICAgICBzdHJlYWs6IDAsXG4gICAgICBiZXN0U3RyZWFrOiAwLFxuICAgICAgY2hhcmdlOiAwLFxuICAgICAgY2hhcmdlTmVlZGVkOiBDSEFSR0VfTkVFREVELFxuICAgICAgaW5rVGltZXI6IEJBU0VfSU5LX0RVUkFUSU9OLFxuICAgICAgaW5rRHVyYXRpb246IEJBU0VfSU5LX0RVUkFUSU9OLFxuICAgICAgY2xhc3NpZmllZENvdW50OiAwLFxuICAgICAgZm9yZ2VkQ291bnQ6IDAsXG4gICAgICBtdXRlZDogdGhpcy5zb3VuZC5pc011dGVkKCksXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgYWN0aXZlTW90aWZzOiAzLFxuICAgICAgICBsYXN0Rm9yZ2VkTGluZTogJycsXG4gICAgICB9LFxuICAgIH07XG5cbiAgICBjb25zdCB1aVJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktcm9vdCcpO1xuICAgIGlmICghdWlSb290KSB0aHJvdyBuZXcgRXJyb3IoJ01pc3NpbmcgI3VpLXJvb3QnKTtcblxuICAgIHRoaXMudWkgPSBuZXcgV29ya2JlbmNoVUkodWlSb290LCB7XG4gICAgICBvblN0YXJ0Rm9yZ2U6ICgpID0+IHRoaXMuc3RhcnRGb3JnZSgpLFxuICAgICAgb25TdGFydFNhbmRib3g6ICgpID0+IHRoaXMuc3RhcnRTYW5kYm94KCksXG4gICAgICBvblJldHVyblRpdGxlOiAoKSA9PiB0aGlzLnJldHVyblRvVGl0bGUoKSxcbiAgICAgIG9uVG9nZ2xlTW9kZTogKCkgPT4gdGhpcy50b2dnbGVNb2RlKCksXG4gICAgICBvblRvZ2dsZU11dGU6ICgpID0+IHRoaXMudG9nZ2xlTXV0ZSgpLFxuICAgICAgb25DbGFzc2lmeTogKGRldikgPT4gdGhpcy5jbGFzc2lmeShkZXYpLFxuICAgICAgb25TdGVwU3ViamVjdDogKGQpID0+IHRoaXMuc3RlcFN1YmplY3QoZCksXG4gICAgICBvblN0ZXBEZXZpY2U6IChkKSA9PiB0aGlzLnN0ZXBEZXZpY2UoZCksXG4gICAgICBvblN0ZXBDb21wYXJpc29uOiAoZCkgPT4gdGhpcy5zdGVwQ29tcGFyaXNvbihkKSxcbiAgICAgIG9uRm9yZ2VMZW5zOiAoKSA9PiB0aGlzLmZvcmdlQ3VycmVudCgpLFxuICAgICAgb25SYW5kb21pemVNaXhlcjogKCkgPT4gdGhpcy5yYW5kb21pemVNaXhlcigpLFxuICAgICAgb25DbGVhclNhbmRib3g6ICgpID0+IHRoaXMuY2xlYXJTYW5kYm94KCksXG4gICAgfSk7XG5cbiAgICB0aGlzLnNjZW5lID0gbmV3IFN0b3J5Ym9va1NjZW5lKCk7XG4gICAgdGhpcy5zY2VuZS5zZXRPblJlYWR5KCgpID0+IHtcbiAgICAgIHRoaXMuc3RhdGUucGxheWVyLmFjdGl2ZU1vdGlmcyA9IHRoaXMuc2NlbmUuZ2V0QWN0aXZlTW90aWZDb3VudCgpO1xuICAgICAgdGhpcy5yZW5kZXJVSSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5waGFzZXJHYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMWIxNjMwJyxcbiAgICAgIHNjYWxlOiB7XG4gICAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgICB9LFxuICAgICAgcmVuZGVyOiB7XG4gICAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgICAgfSxcbiAgICAgIHNjZW5lOiBbdGhpcy5zY2VuZV0sXG4gICAgfSk7XG5cbiAgICB0aGlzLmF0dGFjaEV2ZW50cygpO1xuICAgIHZvaWQgdGhpcy5oeWRyYXRlQmVzdFNjb3JlKCk7XG4gICAgdGhpcy5leHBvc2VXaW5kb3dIYW5kbGUoKTtcbiAgICB0aGlzLnJlbmRlclVJKCk7XG4gICAgdGhpcy5zdGFydExvb3AoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgaHlkcmF0ZUJlc3RTY29yZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0cnkge1xuICAgICAgY29uc3Qgc2F2ZWQgPSBhd2FpdCBsb2FkU3RhdGU8bnVtYmVyPihCRVNUX1NDT1JFX0tFWSwgMCk7XG4gICAgICBpZiAodHlwZW9mIHNhdmVkID09PSAnbnVtYmVyJyAmJiBzYXZlZCA+IHRoaXMuc3RhdGUuYmVzdFNjb3JlKSB7XG4gICAgICAgIHRoaXMuc3RhdGUuYmVzdFNjb3JlID0gc2F2ZWQ7XG4gICAgICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBzdG9yYWdlIGZhbGxiYWNrIGVycm9yc1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXR0YWNoRXZlbnRzKCk6IHZvaWQge1xuICAgIC8vIFdlYkdMIGNvbnRleHQgbG9zcyByZXNpbGllbmNlXG4gICAgY29uc3QgY29udGFpbmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY29udGFpbmVyJyk7XG4gICAgY29udGFpbmVyPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICAgJ3dlYmdsY29udGV4dGxvc3QnLFxuICAgICAgKGV2KSA9PiB7XG4gICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9LFxuICAgICAgZmFsc2UsXG4gICAgKTtcblxuICAgIC8vIEtleWJvYXJkIHNob3J0Y3V0cyAoMS8yLzMgZm9yIGNsYXNzaWZ5LCBFbnRlciBmb3IgRm9yZ2UgTGVucylcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgaWYgKHRoaXMuc3RhdGUubW9kZSA9PT0gJ2ZvcmdlJyAmJiB0aGlzLnN0YXRlLnBoYXNlID09PSAnY2xhc3NpZnknKSB7XG4gICAgICAgIGlmIChlLmtleSA9PT0gJzEnKSB0aGlzLmNsYXNzaWZ5KCdzaW1pbGUnKTtcbiAgICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICcyJykgdGhpcy5jbGFzc2lmeSgnbWV0YXBob3InKTtcbiAgICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICczJykgdGhpcy5jbGFzc2lmeSgncGVyc29uaWZpY2F0aW9uJyk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnRW50ZXInKSB7XG4gICAgICAgIHRoaXMuZm9yZ2VDdXJyZW50KCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0TG9vcCgpOiB2b2lkIHtcbiAgICB0aGlzLnJhZkxhc3QgPSBwZXJmb3JtYW5jZS5ub3coKTtcbiAgICBjb25zdCB0aWNrID0gKG5vdzogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCBkdCA9IE1hdGgubWluKChub3cgLSB0aGlzLnJhZkxhc3QpIC8gMTAwMCwgMC4xKTtcbiAgICAgIHRoaXMucmFmTGFzdCA9IG5vdztcbiAgICAgIGlmICghdGhpcy5wYXVzZWQpIHtcbiAgICAgICAgdGhpcy5zdGVwTG9naWMoZHQpO1xuICAgICAgfVxuICAgICAgdGhpcy5yYWZJZCA9IHdpbmRvdy5yZXF1ZXN0QW5pbWF0aW9uRnJhbWUodGljayk7XG4gICAgfTtcbiAgICB0aGlzLnJhZklkID0gd2luZG93LnJlcXVlc3RBbmltYXRpb25GcmFtZSh0aWNrKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwTG9naWMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc291bmQudXBkYXRlQW1iaWVudChkdCk7XG5cbiAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgaWYgKHRoaXMuZmVlZGJhY2tDb29sZG93biA+IDApIHtcbiAgICAgIHRoaXMuZmVlZGJhY2tDb29sZG93biAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmZlZWRiYWNrQ29vbGRvd24gPD0gMCkge1xuICAgICAgICB0aGlzLmZlZWRiYWNrQ29vbGRvd24gPSAwO1xuICAgICAgICBjb25zdCBhY3Rpb24gPSB0aGlzLnBlbmRpbmdQaGFzZVRyYW5zaXRpb247XG4gICAgICAgIHRoaXMucGVuZGluZ1BoYXNlVHJhbnNpdGlvbiA9IG51bGw7XG4gICAgICAgIGlmIChhY3Rpb24gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgICB0aGlzLmVudGVyR2FtZU92ZXIoKTtcbiAgICAgICAgfSBlbHNlIGlmIChhY3Rpb24gPT09ICd0by1taXhlcicpIHtcbiAgICAgICAgICB0aGlzLmVudGVyTWl4ZXJQaGFzZSgpO1xuICAgICAgICB9IGVsc2UgaWYgKGFjdGlvbiA9PT0gJ25leHQtc3BhcmsnKSB7XG4gICAgICAgICAgdGhpcy5uZXh0U3BhcmtRdWVzdGlvbigpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc3RhdGUubW9kZSA9PT0gJ2ZvcmdlJyAmJiB0aGlzLnN0YXRlLnBoYXNlID09PSAnY2xhc3NpZnknKSB7XG4gICAgICB0aGlzLnN0YXRlLmlua1RpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5zdGF0ZS5pbmtUaW1lciAtIGR0KTtcbiAgICAgIGlmICh0aGlzLnN0YXRlLmlua1RpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5oYW5kbGVJbmtGYWRlZCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5yZW5kZXJVSSgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVmaWxsUXVlc3Rpb25Qb29sKCk6IHZvaWQge1xuICAgIHRoaXMucXVlc3Rpb25Qb29sID0gWy4uLlNQQVJLX1FVRVNUSU9OU107XG4gICAgZm9yIChsZXQgaSA9IHRoaXMucXVlc3Rpb25Qb29sLmxlbmd0aCAtIDE7IGkgPiAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGogPSBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAoaSArIDEpKTtcbiAgICAgIFt0aGlzLnF1ZXN0aW9uUG9vbFtpXSwgdGhpcy5xdWVzdGlvblBvb2xbal1dID0gW1xuICAgICAgICB0aGlzLnF1ZXN0aW9uUG9vbFtqXSxcbiAgICAgICAgdGhpcy5xdWVzdGlvblBvb2xbaV0sXG4gICAgICBdO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbmV4dFNwYXJrUXVlc3Rpb24oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucXVlc3Rpb25Qb29sLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5yZWZpbGxRdWVzdGlvblBvb2woKTtcbiAgICB9XG4gICAgdGhpcy5jdXJyZW50U3BhcmsgPSB0aGlzLnF1ZXN0aW9uUG9vbC5wb3AoKSA/PyBTUEFSS19RVUVTVElPTlNbMF07XG4gICAgLy8gR2VudGx5IHNjYWxlIGluayB0aW1lciBmcm9tIDE4cyBkb3duIHRvIDEzcyBhcyBtYXN0ZXJ5IGdyb3dzXG4gICAgY29uc3Qgc3BlZWRVcCA9IE1hdGgubWluKDUsIE1hdGguZmxvb3IodGhpcy5zdGF0ZS5mb3JnZWRDb3VudCAqIDAuNykpO1xuICAgIHRoaXMuc3RhdGUuaW5rRHVyYXRpb24gPSBCQVNFX0lOS19EVVJBVElPTiAtIHNwZWVkVXA7XG4gICAgdGhpcy5zdGF0ZS5pbmtUaW1lciA9IHRoaXMuc3RhdGUuaW5rRHVyYXRpb247XG4gICAgdGhpcy5mZWVkYmFjayA9IHtcbiAgICAgIHRleHQ6ICdDaG9vc2UgdGhlIGxpdGVyYXJ5IGRldmljZSBiZWZvcmUgdGhlIGluayBmYWRlcyEnLFxuICAgICAgdG9uZTogJ25ldXRyYWwnLFxuICAgICAgcmV2ZWFsQ2x1ZTogZmFsc2UsXG4gICAgfTtcbiAgICB0aGlzLnJlbmRlclVJKCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRGb3JnZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnN0YXRlLm1vZGUgPSAnZm9yZ2UnO1xuICAgIHRoaXMuc3RhdGUucGhhc2UgPSAnY2xhc3NpZnknO1xuICAgIHRoaXMuc3RhdGUuc2NvcmUgPSAwO1xuICAgIHRoaXMuc3RhdGUubGl2ZXMgPSBNQVhfTElWRVM7XG4gICAgdGhpcy5zdGF0ZS5zdHJlYWsgPSAwO1xuICAgIHRoaXMuc3RhdGUuYmVzdFN0cmVhayA9IDA7XG4gICAgdGhpcy5zdGF0ZS5jaGFyZ2UgPSAwO1xuICAgIHRoaXMuc3RhdGUuY2xhc3NpZmllZENvdW50ID0gMDtcbiAgICB0aGlzLnN0YXRlLmZvcmdlZENvdW50ID0gMDtcbiAgICB0aGlzLmZlZWRiYWNrQ29vbGRvd24gPSAwO1xuICAgIHRoaXMucGVuZGluZ1BoYXNlVHJhbnNpdGlvbiA9IG51bGw7XG4gICAgdGhpcy5yZWZpbGxRdWVzdGlvblBvb2woKTtcbiAgICB0aGlzLm5leHRTcGFya1F1ZXN0aW9uKCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRTYW5kYm94KCk6IHZvaWQge1xuICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnNvdW5kLnBsYXlDbGljaygpO1xuICAgIHRoaXMuc3RhdGUuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc3RhdGUubW9kZSA9ICdzYW5kYm94JztcbiAgICB0aGlzLnN0YXRlLnBoYXNlID0gJ21peGVyJztcbiAgICB0aGlzLmZlZWRiYWNrQ29vbGRvd24gPSAwO1xuICAgIHRoaXMucGVuZGluZ1BoYXNlVHJhbnNpdGlvbiA9IG51bGw7XG4gICAgdGhpcy5hY3RpdmVRdWVzdCA9IG51bGw7XG4gICAgdGhpcy5yZW5kZXJVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXR1cm5Ub1RpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgdGhpcy5zdGF0ZS5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMuZmVlZGJhY2tDb29sZG93biA9IDA7XG4gICAgdGhpcy5wZW5kaW5nUGhhc2VUcmFuc2l0aW9uID0gbnVsbDtcbiAgICB0aGlzLnJlbmRlclVJKCk7XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZU1vZGUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdGUubW9kZSA9PT0gJ2ZvcmdlJykge1xuICAgICAgdGhpcy5zdGFydFNhbmRib3goKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGFydEZvcmdlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0b2dnbGVNdXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhdGUubXV0ZWQgPSB0aGlzLnNvdW5kLnRvZ2dsZU11dGUoKTtcbiAgICB0aGlzLnJlbmRlclVJKCk7XG4gIH1cblxuICBwdWJsaWMgY2xhc3NpZnkoZGV2aWNlOiBMaXRlcmFyeURldmljZSk6IHZvaWQge1xuICAgIGlmIChcbiAgICAgIHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycgfHxcbiAgICAgIHRoaXMuc3RhdGUubW9kZSAhPT0gJ2ZvcmdlJyB8fFxuICAgICAgdGhpcy5zdGF0ZS5waGFzZSAhPT0gJ2NsYXNzaWZ5JyB8fFxuICAgICAgdGhpcy5mZWVkYmFja0Nvb2xkb3duID4gMCB8fFxuICAgICAgIXRoaXMuY3VycmVudFNwYXJrXG4gICAgKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgaWYgKGRldmljZSA9PT0gdGhpcy5jdXJyZW50U3BhcmsuZGV2aWNlKSB7XG4gICAgICB0aGlzLnN0YXRlLnN0cmVhayArPSAxO1xuICAgICAgdGhpcy5zdGF0ZS5iZXN0U3RyZWFrID0gTWF0aC5tYXgodGhpcy5zdGF0ZS5iZXN0U3RyZWFrLCB0aGlzLnN0YXRlLnN0cmVhayk7XG4gICAgICB0aGlzLnN0YXRlLmNsYXNzaWZpZWRDb3VudCArPSAxO1xuICAgICAgdGhpcy5zdGF0ZS5jaGFyZ2UgKz0gMTtcblxuICAgICAgY29uc3QgdGltZUJvbnVzID0gTWF0aC5yb3VuZCgodGhpcy5zdGF0ZS5pbmtUaW1lciAvIHRoaXMuc3RhdGUuaW5rRHVyYXRpb24pICogNDApO1xuICAgICAgY29uc3Qgc3RyZWFrQm9udXMgPSBNYXRoLm1pbih0aGlzLnN0YXRlLnN0cmVhayAtIDEsIDUpICogMjA7XG4gICAgICBjb25zdCBlYXJuZWQgPSAxMDAgKyB0aW1lQm9udXMgKyBzdHJlYWtCb251cztcbiAgICAgIHRoaXMuc3RhdGUuc2NvcmUgKz0gZWFybmVkO1xuICAgICAgdGhpcy51cGRhdGVCZXN0U2NvcmUoKTtcblxuICAgICAgdGhpcy5zb3VuZC5wbGF5Q29ycmVjdENoaW1lKHRoaXMuc3RhdGUuc3RyZWFrKTtcbiAgICAgIHRoaXMuc291bmQucGxheUlua1NwbGFzaCgpO1xuICAgICAgdGhpcy5zY2VuZS50cmlnZ2VyRmxvcmFsU3BsYXNoKHRoaXMuY3VycmVudFNwYXJrLmFjY2VudENvbG9yLCB0aGlzLmN1cnJlbnRTcGFyay5tb3RpZktleSk7XG4gICAgICB0aGlzLnN0YXRlLnBsYXllci5hY3RpdmVNb3RpZnMgPSB0aGlzLnNjZW5lLmdldEFjdGl2ZU1vdGlmQ291bnQoKTtcblxuICAgICAgdGhpcy5mZWVkYmFjayA9IHtcbiAgICAgICAgdGV4dDogYEJyaWxsaWFudCEgKyR7ZWFybmVkfSBwdHMgXHUyMDE0ICR7dGhpcy5jdXJyZW50U3BhcmsuZXhwbGFuYXRpb259YCxcbiAgICAgICAgdG9uZTogJ2NvcnJlY3QnLFxuICAgICAgICByZXZlYWxDbHVlOiB0cnVlLFxuICAgICAgfTtcbiAgICAgIHRoaXMuZmVlZGJhY2tDb29sZG93biA9IDEuNDU7XG4gICAgICB0aGlzLnBlbmRpbmdQaGFzZVRyYW5zaXRpb24gPVxuICAgICAgICB0aGlzLnN0YXRlLmNoYXJnZSA+PSB0aGlzLnN0YXRlLmNoYXJnZU5lZWRlZCA/ICd0by1taXhlcicgOiAnbmV4dC1zcGFyayc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RhdGUuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMuc3RhdGUubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLnN0YXRlLmxpdmVzIC0gMSk7XG4gICAgICB0aGlzLnNvdW5kLnBsYXlHZW50bGVNaXNzKCk7XG5cbiAgICAgIHRoaXMuZmVlZGJhY2sgPSB7XG4gICAgICAgIHRleHQ6IGBBbG1vc3QhIFRoYXQncyAke0RFVklDRV9NRVRBW3RoaXMuY3VycmVudFNwYXJrLmRldmljZV0ubGFiZWx9LiAke3RoaXMuY3VycmVudFNwYXJrLmV4cGxhbmF0aW9ufWAsXG4gICAgICAgIHRvbmU6ICdnZW50bGUnLFxuICAgICAgICByZXZlYWxDbHVlOiB0cnVlLFxuICAgICAgfTtcbiAgICAgIHRoaXMuZmVlZGJhY2tDb29sZG93biA9IDIuMztcbiAgICAgIHRoaXMucGVuZGluZ1BoYXNlVHJhbnNpdGlvbiA9IHRoaXMuc3RhdGUubGl2ZXMgPD0gMCA/ICdnYW1lb3ZlcicgOiAnbmV4dC1zcGFyayc7XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVJbmtGYWRlZCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3VycmVudFNwYXJrKSByZXR1cm47XG4gICAgdGhpcy5zdGF0ZS5zdHJlYWsgPSAwO1xuICAgIHRoaXMuc3RhdGUubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLnN0YXRlLmxpdmVzIC0gMSk7XG4gICAgdGhpcy5zb3VuZC5wbGF5R2VudGxlTWlzcygpO1xuXG4gICAgdGhpcy5mZWVkYmFjayA9IHtcbiAgICAgIHRleHQ6IGBUaGUgaW5rIGZhZGVkISBJdCB3YXMgJHtERVZJQ0VfTUVUQVt0aGlzLmN1cnJlbnRTcGFyay5kZXZpY2VdLmxhYmVsfS4gJHt0aGlzLmN1cnJlbnRTcGFyay5leHBsYW5hdGlvbn1gLFxuICAgICAgdG9uZTogJ2dlbnRsZScsXG4gICAgICByZXZlYWxDbHVlOiB0cnVlLFxuICAgIH07XG4gICAgdGhpcy5mZWVkYmFja0Nvb2xkb3duID0gMi4yO1xuICAgIHRoaXMucGVuZGluZ1BoYXNlVHJhbnNpdGlvbiA9IHRoaXMuc3RhdGUubGl2ZXMgPD0gMCA/ICdnYW1lb3ZlcicgOiAnbmV4dC1zcGFyayc7XG4gICAgdGhpcy5yZW5kZXJVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBlbnRlck1peGVyUGhhc2UoKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0ZS5waGFzZSA9ICdtaXhlcic7XG4gICAgdGhpcy5zdGF0ZS5jaGFyZ2UgPSAwO1xuICAgIHRoaXMuYWN0aXZlUXVlc3QgPSBGT1JHRV9RVUVTVFNbdGhpcy5xdWVzdEN1cnNvciAlIEZPUkdFX1FVRVNUUy5sZW5ndGhdO1xuICAgIHRoaXMucXVlc3RDdXJzb3IgKz0gMTtcbiAgICB0aGlzLnJlbmRlclVJKCk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTdWJqZWN0KGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICBjb25zdCBsZW4gPSBNSVhFUl9TVUJKRUNUUy5sZW5ndGg7XG4gICAgdGhpcy5zdWJqZWN0SW5kZXggPSAodGhpcy5zdWJqZWN0SW5kZXggKyBkZWx0YSArIGxlbikgJSBsZW47XG4gICAgdGhpcy5yZW5kZXJVSSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwRGV2aWNlKGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICBjb25zdCBpZHggPSBERVZJQ0VTX09SREVSLmluZGV4T2YodGhpcy5taXhlckRldmljZSk7XG4gICAgdGhpcy5taXhlckRldmljZSA9IERFVklDRVNfT1JERVJbKGlkeCArIGRlbHRhICsgREVWSUNFU19PUkRFUi5sZW5ndGgpICUgREVWSUNFU19PUkRFUi5sZW5ndGhdO1xuICAgIHRoaXMuY29tcGFyaXNvbkluZGV4ID0gMDtcbiAgICB0aGlzLnJlbmRlclVJKCk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBDb21wYXJpc29uKGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNvdW5kLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5zb3VuZC5wbGF5Q2xpY2soKTtcbiAgICBjb25zdCBsaXN0ID0gTUlYRVJfQ09NUEFSSVNPTlMuZmlsdGVyKChjKSA9PiBjLmRldmljZSA9PT0gdGhpcy5taXhlckRldmljZSk7XG4gICAgdGhpcy5jb21wYXJpc29uSW5kZXggPSAodGhpcy5jb21wYXJpc29uSW5kZXggKyBkZWx0YSArIGxpc3QubGVuZ3RoKSAlIGxpc3QubGVuZ3RoO1xuICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmFuZG9taXplTWl4ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgdGhpcy5zdWJqZWN0SW5kZXggPSBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBNSVhFUl9TVUJKRUNUUy5sZW5ndGgpO1xuICAgIHRoaXMubWl4ZXJEZXZpY2UgPSBERVZJQ0VTX09SREVSW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIERFVklDRVNfT1JERVIubGVuZ3RoKV07XG4gICAgY29uc3QgbGlzdCA9IE1JWEVSX0NPTVBBUklTT05TLmZpbHRlcigoYykgPT4gYy5kZXZpY2UgPT09IHRoaXMubWl4ZXJEZXZpY2UpO1xuICAgIHRoaXMuY29tcGFyaXNvbkluZGV4ID0gTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogbGlzdC5sZW5ndGgpO1xuICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJTYW5kYm94KCk6IHZvaWQge1xuICAgIHRoaXMuc291bmQucGxheUNsaWNrKCk7XG4gICAgdGhpcy5zY2VuZS5jbGVhck1vdGlmcygpO1xuICAgIHRoaXMuc2FuZGJveEpvdXJuYWwgPSBbXTtcbiAgICB0aGlzLnN0YXRlLnBsYXllci5hY3RpdmVNb3RpZnMgPSAwO1xuICAgIHRoaXMucmVuZGVyVUkoKTtcbiAgfVxuXG4gIHB1YmxpYyBmb3JnZUN1cnJlbnQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBpZiAodGhpcy5zdGF0ZS5tb2RlID09PSAnZm9yZ2UnICYmIHRoaXMuc3RhdGUucGhhc2UgIT09ICdtaXhlcicpIHJldHVybjtcblxuICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcblxuICAgIGNvbnN0IHN1YmplY3QgPSBNSVhFUl9TVUJKRUNUU1t0aGlzLnN1YmplY3RJbmRleF07XG4gICAgY29uc3QgbGlzdCA9IE1JWEVSX0NPTVBBUklTT05TLmZpbHRlcigoYykgPT4gYy5kZXZpY2UgPT09IHRoaXMubWl4ZXJEZXZpY2UpO1xuICAgIGNvbnN0IGNvbXBhcmlzb24gPSBsaXN0W3RoaXMuY29tcGFyaXNvbkluZGV4ICUgbGlzdC5sZW5ndGhdO1xuICAgIGNvbnN0IGxpbmUgPSBmb3JtYXRQb2V0aWNMaW5lKHN1YmplY3QsIGNvbXBhcmlzb24pO1xuXG4gICAgY29uc3QgZm9yZ2VkOiBGb3JnZWRQb2VtID0ge1xuICAgICAgaWQ6IGBwb2VtLSR7RGF0ZS5ub3coKX1gLFxuICAgICAgbGluZSxcbiAgICAgIHN1YmplY3QsXG4gICAgICBkZXZpY2U6IHRoaXMubWl4ZXJEZXZpY2UsXG4gICAgICBjb21wYXJpc29uLFxuICAgIH07XG5cbiAgICB0aGlzLnNvdW5kLnBsYXlGb3JnZVJlYWN0aW9uKCk7XG4gICAgdGhpcy5zY2VuZS50cmlnZ2VyRm9yZ2VSZWFjdGlvbihcbiAgICAgIHN1YmplY3QubW90aWZLZXksXG4gICAgICBzdWJqZWN0LnpvbmUsXG4gICAgICBjb21wYXJpc29uLm1vdGlvbixcbiAgICAgIGNvbXBhcmlzb24uZ2xvd0NvbG9yLFxuICAgICAgc3ViamVjdC5za3lUaW50LFxuICAgICk7XG5cbiAgICB0aGlzLnN0YXRlLmZvcmdlZENvdW50ICs9IDE7XG4gICAgdGhpcy5zdGF0ZS5wbGF5ZXIubGFzdEZvcmdlZExpbmUgPSBsaW5lO1xuICAgIHRoaXMuc3RhdGUucGxheWVyLmFjdGl2ZU1vdGlmcyA9IHRoaXMuc2NlbmUuZ2V0QWN0aXZlTW90aWZDb3VudCgpO1xuXG4gICAgaWYgKHRoaXMuc3RhdGUubW9kZSA9PT0gJ2ZvcmdlJykge1xuICAgICAgbGV0IGJvbnVzID0gMTUwO1xuICAgICAgbGV0IHRvYXN0UHJlZml4ID0gJ0xlbnMgRm9yZ2VkISAnO1xuICAgICAgaWYgKFxuICAgICAgICB0aGlzLmFjdGl2ZVF1ZXN0ICYmXG4gICAgICAgIHRoaXMuYWN0aXZlUXVlc3QuZGV2aWNlID09PSB0aGlzLm1peGVyRGV2aWNlICYmXG4gICAgICAgICghdGhpcy5hY3RpdmVRdWVzdC5zdWJqZWN0SWQgfHwgdGhpcy5hY3RpdmVRdWVzdC5zdWJqZWN0SWQgPT09IHN1YmplY3QuaWQpXG4gICAgICApIHtcbiAgICAgICAgYm9udXMgPSAyNTA7XG4gICAgICAgIHRvYXN0UHJlZml4ID0gJ0luc3BpcmF0aW9uIEJvbnVzICsyNTAhICc7XG4gICAgICAgIC8vIFJlc3RvcmUgMSBpbmt3ZWxsIGhlYXJ0IG9uIGJvbnVzIGNvbXBsZXRpb24gaWYgYmVsb3cgbWF4XG4gICAgICAgIGlmICh0aGlzLnN0YXRlLmxpdmVzIDwgdGhpcy5zdGF0ZS5tYXhMaXZlcykge1xuICAgICAgICAgIHRoaXMuc3RhdGUubGl2ZXMgKz0gMTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5zdGF0ZS5zY29yZSArPSBib251cztcbiAgICAgIHRoaXMudXBkYXRlQmVzdFNjb3JlKCk7XG4gICAgICB0aGlzLnVpLnNob3dQb2VtVG9hc3QoYCR7dG9hc3RQcmVmaXh9XCIke2xpbmV9XCJgKTtcblxuICAgICAgLy8gVHJhbnNpdGlvbiBzbW9vdGhseSBiYWNrIHRvIENsYXNzaWZ5IHRoZSBTcGFya1xuICAgICAgdGhpcy5zdGF0ZS5waGFzZSA9ICdjbGFzc2lmeSc7XG4gICAgICB0aGlzLm5leHRTcGFya1F1ZXN0aW9uKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2FuZGJveEpvdXJuYWwudW5zaGlmdChmb3JnZWQpO1xuICAgICAgaWYgKHRoaXMuc2FuZGJveEpvdXJuYWwubGVuZ3RoID4gOCkge1xuICAgICAgICB0aGlzLnNhbmRib3hKb3VybmFsLnBvcCgpO1xuICAgICAgfVxuICAgICAgdGhpcy51aS5zaG93UG9lbVRvYXN0KGBcIiR7bGluZX1cImApO1xuICAgICAgdGhpcy5yZW5kZXJVSSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZW50ZXJHYW1lT3ZlcigpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy51cGRhdGVCZXN0U2NvcmUoKTtcbiAgICB0aGlzLnJlbmRlclVJKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUJlc3RTY29yZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGF0ZS5zY29yZSA+IHRoaXMuc3RhdGUuYmVzdFNjb3JlKSB7XG4gICAgICB0aGlzLnN0YXRlLmJlc3RTY29yZSA9IHRoaXMuc3RhdGUuc2NvcmU7XG4gICAgICB2b2lkIHNhdmVTdGF0ZShCRVNUX1NDT1JFX0tFWSwgdGhpcy5zdGF0ZS5iZXN0U2NvcmUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVUkoKTogdm9pZCB7XG4gICAgdGhpcy51aS5zeW5jU3RhdGUoXG4gICAgICB0aGlzLnN0YXRlLFxuICAgICAgdGhpcy5jdXJyZW50U3BhcmssXG4gICAgICB0aGlzLmZlZWRiYWNrLFxuICAgICAge1xuICAgICAgICBzdWJqZWN0SW5kZXg6IHRoaXMuc3ViamVjdEluZGV4LFxuICAgICAgICBkZXZpY2U6IHRoaXMubWl4ZXJEZXZpY2UsXG4gICAgICAgIGNvbXBhcmlzb25JbmRleDogdGhpcy5jb21wYXJpc29uSW5kZXgsXG4gICAgICAgIHF1ZXN0OiB0aGlzLmFjdGl2ZVF1ZXN0LFxuICAgICAgICBqb3VybmFsOiB0aGlzLnNhbmRib3hKb3VybmFsLFxuICAgICAgfSxcbiAgICAgIHRoaXMuZmVlZGJhY2tDb29sZG93biA+IDAsXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgZXhwb3NlV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHRoaXMuc3RhdGUsXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLmNlaWwoc2Vjb25kcyAvIDAuMDUpKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3RlcExvZ2ljKGR0KTtcbiAgICAgICAgICB0aGlzLnNjZW5lLnNpbVN0ZXAoZHQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0Rm9yZ2U6ICgpID0+IHRoaXMuc3RhcnRGb3JnZSgpLFxuICAgICAgc3RhcnRTYW5kYm94OiAoKSA9PiB0aGlzLnN0YXJ0U2FuZGJveCgpLFxuICAgICAgY2xhc3NpZnk6IChkZXZpY2U6IExpdGVyYXJ5RGV2aWNlKSA9PiB0aGlzLmNsYXNzaWZ5KGRldmljZSksXG4gICAgICBmb3JnZUN1cnJlbnQ6ICgpID0+IHRoaXMuZm9yZ2VDdXJyZW50KCksXG4gICAgfTtcbiAgfVxufVxuXG52b2lkIChhc3luYyAoKSA9PiB7XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFByb2NlZWQgZXZlbiBpZiBmb250IHJlYWRpbmVzcyByZWplY3RzXG4gICAgfVxuICB9XG4gIG5ldyBQb2V0c0xlbnNGb3JnZUFwcCgpO1xufSkoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBTb3VuZEVuZ2luZSB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBiZ21Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG4gIHByaXZhdGUgY2hpbWVUaW1lciA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC40MixcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAncG9ldHNfbGVuc19mb3JnZV9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQwLFxuICAgIH0pO1xuICAgIHZvaWQgdGhpcy5wcmVsb2FkQmdtKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIHByZWxvYWRCZ20oKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlc3VsdCA9IGF3YWl0IHRoaXMuYXVkaW8ubG9hZCh7XG4gICAgICAgIHdvcmtzaG9wOiAnYXNzZXRzL2F1ZGlvL2JnbV93b3Jrc2hvcC5tcDMnLFxuICAgICAgfSk7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IHJlc3VsdC5sb2FkZWQuaW5jbHVkZXMoJ3dvcmtzaG9wJyk7XG4gICAgICBpZiAodGhpcy5iZ21Mb2FkZWQgJiYgdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnd29ya3Nob3AnLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC40MiwgZmFkZU1zOiA5MDAgfSk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgaWYgKHRoaXMuYmdtTG9hZGVkKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnd29ya3Nob3AnLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC40MiwgZmFkZU1zOiA5MDAgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVBbWJpZW50KGR0U2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYXVkaW8uaXNNdXRlZCgpIHx8ICF0aGlzLmJnbVN0YXJ0ZWQpIHJldHVybjtcbiAgICB0aGlzLmNoaW1lVGltZXIgKz0gZHRTZWNvbmRzO1xuICAgIGlmICh0aGlzLmNoaW1lVGltZXIgPj0gOS41KSB7XG4gICAgICB0aGlzLmNoaW1lVGltZXIgPSAwO1xuICAgICAgdGhpcy5wbGF5V2luZENoaW1lQWNjZW50KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRTZnhCdXMoKTogeyBjdHg6IEF1ZGlvQ29udGV4dDsgb3V0OiBHYWluTm9kZSB9IHwgbnVsbCB7XG4gICAgaWYgKHRoaXMuYXVkaW8uaXNNdXRlZCgpKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3Qgb3V0ID0gdGhpcy5hdWRpby5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQgfHwgY3R4LnN0YXRlICE9PSAncnVubmluZycpIHJldHVybiBudWxsO1xuICAgIHJldHVybiB7IGN0eCwgb3V0IH07XG4gIH1cblxuICBwdWJsaWMgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0U2Z4QnVzKCk7XG4gICAgaWYgKCFidXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBidXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg1MjAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDc2MCwgbm93ICsgMC4wNTUpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE0LCBub3cgKyAwLjAwOCk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDcpO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4wOCk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNvcnJlY3RDaGltZShzdHJlYWs6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0U2Z4QnVzKCk7XG4gICAgaWYgKCFidXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBidXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IGJhc2VCb29zdCA9IE1hdGgubWluKHN0cmVhaywgNikgKiAxODtcbiAgICBjb25zdCBub3RlcyA9IFs1MjMuMjUgKyBiYXNlQm9vc3QsIDY1OS4yNSArIGJhc2VCb29zdCwgNzgzLjk5ICsgYmFzZUJvb3N0LCAxMDQ2LjUgKyBiYXNlQm9vc3RdO1xuXG4gICAgbm90ZXMuZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBzdGFydCA9IG5vdyArIGlkeCAqIDAuMDU1O1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSBpZHggJSAyID09PSAwID8gJ3NpbmUnIDogJ3RyaWFuZ2xlJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgc3RhcnQpO1xuXG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHN0YXJ0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE2LCBzdGFydCArIDAuMDE1KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBzdGFydCArIDAuMzQpO1xuXG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KHN0YXJ0KTtcbiAgICAgIG9zYy5zdG9wKHN0YXJ0ICsgMC4zNik7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUlua1NwbGFzaCgpOiB2b2lkIHtcbiAgICBjb25zdCBidXMgPSB0aGlzLmdldFNmeEJ1cygpO1xuICAgIGlmICghYnVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYnVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIC8vIFNvZnQgZmlsdGVyZWQgbm9pc2UgYnVyc3QgKyB3YXRlci1kcm9wbGV0IHBsdWNrXG4gICAgY29uc3QgYnVmZmVyU2l6ZSA9IE1hdGguZmxvb3IoY3R4LnNhbXBsZVJhdGUgKiAwLjE2KTtcbiAgICBjb25zdCBidWZmZXIgPSBjdHguY3JlYXRlQnVmZmVyKDEsIGJ1ZmZlclNpemUsIGN0eC5zYW1wbGVSYXRlKTtcbiAgICBjb25zdCBkYXRhID0gYnVmZmVyLmdldENoYW5uZWxEYXRhKDApO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgYnVmZmVyU2l6ZTsgaSsrKSB7XG4gICAgICBkYXRhW2ldID0gKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBNYXRoLmV4cCgtaSAvIChidWZmZXJTaXplICogMC4yOCkpO1xuICAgIH1cblxuICAgIGNvbnN0IG5vaXNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgIG5vaXNlLmJ1ZmZlciA9IGJ1ZmZlcjtcblxuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBmaWx0ZXIudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxNDAwLCBub3cpO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg2MjAsIG5vdyArIDAuMTQpO1xuICAgIGZpbHRlci5RLnZhbHVlID0gMS44O1xuXG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMjIsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMTYpO1xuXG4gICAgbm9pc2UuY29ubmVjdChmaWx0ZXIpO1xuICAgIGZpbHRlci5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIG5vaXNlLnN0YXJ0KG5vdyk7XG5cbiAgICBjb25zdCBkcm9wID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBkcm9wR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgZHJvcC50eXBlID0gJ3NpbmUnO1xuICAgIGRyb3AuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDM0MCwgbm93ICsgMC4wMik7XG4gICAgZHJvcC5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg3NDAsIG5vdyArIDAuMTEpO1xuICAgIGRyb3BHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDIpO1xuICAgIGRyb3BHYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xMiwgbm93ICsgMC4wMzUpO1xuICAgIGRyb3BHYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xMyk7XG5cbiAgICBkcm9wLmNvbm5lY3QoZHJvcEdhaW4pO1xuICAgIGRyb3BHYWluLmNvbm5lY3Qob3V0KTtcbiAgICBkcm9wLnN0YXJ0KG5vdyArIDAuMDIpO1xuICAgIGRyb3Auc3RvcChub3cgKyAwLjE0KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Rm9yZ2VSZWFjdGlvbigpOiB2b2lkIHtcbiAgICBjb25zdCBidXMgPSB0aGlzLmdldFNmeEJ1cygpO1xuICAgIGlmICghYnVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYnVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIC8vIFdhcm0gaGFycCAvIHBpenppY2F0byBhcnBlZ2dpbyBjaG9yZCAoQyBtYWpvciA5KVxuICAgIGNvbnN0IGNob3JkID0gWzI2MS42MywgMzI5LjYzLCAzOTIuMCwgNDkzLjg4LCA1ODcuMzMsIDc4My45OSwgMTA0Ni41XTtcbiAgICBjaG9yZC5mb3JFYWNoKChmcmVxLCBpKSA9PiB7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaSAqIDAuMDU7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9IGkgPCAzID8gJ3RyaWFuZ2xlJyA6ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG5cbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xNSwgdCArIDAuMDIpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjY1KTtcblxuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjY4KTtcbiAgICB9KTtcblxuICAgIHRoaXMucGxheUlua1NwbGFzaCgpO1xuICB9XG5cbiAgcHVibGljIHBsYXlHZW50bGVNaXNzKCk6IHZvaWQge1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuZ2V0U2Z4QnVzKCk7XG4gICAgaWYgKCFidXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBidXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgbm90ZXMgPSBbMzExLjEzLCAyNzcuMThdO1xuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpICogMC4xMTtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xMiwgdCArIDAuMDIpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjI0KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4yNik7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHBsYXlXaW5kQ2hpbWVBY2NlbnQoKTogdm9pZCB7XG4gICAgY29uc3QgYnVzID0gdGhpcy5nZXRTZnhCdXMoKTtcbiAgICBpZiAoIWJ1cykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IGJ1cztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3QgcGVudGF0b25pYyA9IFsxMDQ2LjUsIDExNzQuNjYsIDEzMTguNTEsIDE1NjcuOTgsIDE3NjAuMF07XG4gICAgY29uc3QgcGlja2VkID0gW1xuICAgICAgcGVudGF0b25pY1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBwZW50YXRvbmljLmxlbmd0aCldLFxuICAgICAgcGVudGF0b25pY1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBwZW50YXRvbmljLmxlbmd0aCldLFxuICAgIF07XG5cbiAgICBwaWNrZWQuZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaWR4ICogMC4xNjtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4wNDUsIHQgKyAwLjAyKTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwOCwgdCArIDAuOSk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuOTUpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQge1xuICBGb3JnZVF1ZXN0LFxuICBMaXRlcmFyeURldmljZSxcbiAgTWl4ZXJDb21wYXJpc29uLFxuICBNaXhlclN1YmplY3QsXG4gIFNwYXJrUXVlc3Rpb24sXG59IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IERFVklDRV9NRVRBOiBSZWNvcmQ8XG4gIExpdGVyYXJ5RGV2aWNlLFxuICB7IGxhYmVsOiBzdHJpbmc7IHNob3J0SGludDogc3RyaW5nOyBiYWRnZUNvbG9yOiBzdHJpbmc7IGhleDogbnVtYmVyIH1cbj4gPSB7XG4gIHNpbWlsZToge1xuICAgIGxhYmVsOiAnU2ltaWxlJyxcbiAgICBzaG9ydEhpbnQ6ICd1c2VzIFwibGlrZVwiIG9yIFwiYXNcIicsXG4gICAgYmFkZ2VDb2xvcjogJyM4NGVhZDknLFxuICAgIGhleDogMHg2Y2Q2YzQsXG4gIH0sXG4gIG1ldGFwaG9yOiB7XG4gICAgbGFiZWw6ICdNZXRhcGhvcicsXG4gICAgc2hvcnRIaW50OiAnc2F5cyBpdCBJUyBhbm90aGVyIHRoaW5nJyxcbiAgICBiYWRnZUNvbG9yOiAnI2ZhZDM4NScsXG4gICAgaGV4OiAweGY0YzQ2OCxcbiAgfSxcbiAgcGVyc29uaWZpY2F0aW9uOiB7XG4gICAgbGFiZWw6ICdQZXJzb25pZmljYXRpb24nLFxuICAgIHNob3J0SGludDogJ2dpdmVzIGh1bWFuIGFjdGlvbnMnLFxuICAgIGJhZGdlQ29sb3I6ICcjZjlhOGJjJyxcbiAgICBoZXg6IDB4ZWY4ZmE3LFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFNQQVJLX1FVRVNUSU9OUzogU3BhcmtRdWVzdGlvbltdID0gW1xuICAvLyAtLS0tIFNJTUlMRVMgLS0tLVxuICB7XG4gICAgaWQ6ICdzaW0tMScsXG4gICAgdGV4dDogJ1RoZSBjcmVzY2VudCBtb29uIGdsb3dlZCBsaWtlIGEgc2lsdmVyIGNvaW4gaW4gdGhlIHZlbHZldCBza3kuJyxcbiAgICBkZXZpY2U6ICdzaW1pbGUnLFxuICAgIGNsdWVQaHJhc2U6ICdsaWtlIGEgc2lsdmVyIGNvaW4nLFxuICAgIGV4cGxhbmF0aW9uOiAnSXQgdXNlcyBcImxpa2VcIiB0byBjb21wYXJlIHRoZSBtb29uIHRvIGEgc2lsdmVyIGNvaW4gXHUyMDE0IHRoYXQgbWFrZXMgYSBTaW1pbGUhJyxcbiAgICBtb3RpZktleTogJ21vb25fbGVucycsXG4gICAgYWNjZW50Q29sb3I6IDB4OWJlN2RiLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzaW0tMicsXG4gICAgdGV4dDogJ1RoZSB3aW5kaW5nIHJpdmVyIHNwYXJrbGVkIGxpa2UgYSByaWJib24gb2YgbWVsdGVkIGdsYXNzLicsXG4gICAgZGV2aWNlOiAnc2ltaWxlJyxcbiAgICBjbHVlUGhyYXNlOiAnbGlrZSBhIHJpYmJvbicsXG4gICAgZXhwbGFuYXRpb246ICdDb21wYXJpbmcgdGhlIHJpdmVyIHRvIGEgcmliYm9uIHVzaW5nIFwibGlrZVwiIGlzIGEgU2ltaWxlIScsXG4gICAgbW90aWZLZXk6ICdyaXZlcl93YXZlJyxcbiAgICBhY2NlbnRDb2xvcjogMHg2Y2Q2YzQsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NpbS0zJyxcbiAgICB0ZXh0OiAnVGhlIGFmdGVybm9vbiBzdW4gd2FzIGFzIHdhcm0gYXMgYSBmcmVzaGx5IGJha2VkIGxvYWYgb2YgYnJlYWQuJyxcbiAgICBkZXZpY2U6ICdzaW1pbGUnLFxuICAgIGNsdWVQaHJhc2U6ICdhcyB3YXJtIGFzJyxcbiAgICBleHBsYW5hdGlvbjogJ0NvbXBhcmluZyB0d28gdGhpbmdzIHdpdGggXCJhcyAuLi4gYXNcIiBjcmVhdGVzIGEgU2ltaWxlIScsXG4gICAgbW90aWZLZXk6ICdzdW5fZW1ibGVtJyxcbiAgICBhY2NlbnRDb2xvcjogMHhmNmM5NzgsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NpbS00JyxcbiAgICB0ZXh0OiAnVGh1bmRlciBydW1ibGVkIGFjcm9zcyB0aGUgaGlsbHMgbGlrZSBhIHNsZWVweSBsaW9uLicsXG4gICAgZGV2aWNlOiAnc2ltaWxlJyxcbiAgICBjbHVlUGhyYXNlOiAnbGlrZSBhIHNsZWVweSBsaW9uJyxcbiAgICBleHBsYW5hdGlvbjogJ1VzaW5nIFwibGlrZVwiIHRvIGNvbXBhcmUgdGh1bmRlciB0byBhIHNsZWVweSBsaW9uIGlzIGEgU2ltaWxlIScsXG4gICAgbW90aWZLZXk6ICdzdG9ybV9jbG91ZCcsXG4gICAgYWNjZW50Q29sb3I6IDB4YTc4YmZhLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzaW0tNScsXG4gICAgdGV4dDogJ1RoZSB3ZWVwaW5nIHdpbGxvdyBzd2F5ZWQgYXMgZ3JhY2VmdWxseSBhcyBhIGRhbmNlciBpbiBzaWxrLicsXG4gICAgZGV2aWNlOiAnc2ltaWxlJyxcbiAgICBjbHVlUGhyYXNlOiAnYXMgZ3JhY2VmdWxseSBhcycsXG4gICAgZXhwbGFuYXRpb246ICdOb3RpY2UgXCJhcyBncmFjZWZ1bGx5IGFzXCIgXHUyMDE0IGNvbXBhcmluZyB3aXRoIFwiYXNcIiBtYWtlcyBhIFNpbWlsZSEnLFxuICAgIG1vdGlmS2V5OiAnd2lsbG93X3RyZWUnLFxuICAgIGFjY2VudENvbG9yOiAweDdkZDNiMCxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2ltLTYnLFxuICAgIHRleHQ6ICdUaGUgZXZlbmluZyBicmVlemUgZHJpZnRlZCB0aHJvdWdoIHRoZSBtZWFkb3cgbGlrZSBhIHNvZnQgZmVhdGhlci4nLFxuICAgIGRldmljZTogJ3NpbWlsZScsXG4gICAgY2x1ZVBocmFzZTogJ2xpa2UgYSBzb2Z0IGZlYXRoZXInLFxuICAgIGV4cGxhbmF0aW9uOiAnSXQgY29tcGFyZXMgdGhlIGJyZWV6ZSB0byBhIGZlYXRoZXIgdXNpbmcgXCJsaWtlXCIgXHUyMDE0IGEgU2ltaWxlIScsXG4gICAgbW90aWZLZXk6ICd3aW5kX3JpYmJvbicsXG4gICAgYWNjZW50Q29sb3I6IDB4ZjdkNTljLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzaW0tNycsXG4gICAgdGV4dDogJ0xhbnRlcm4gc3RhcnMgc2hpbW1lcmVkIGFzIGJyaWdodGx5IGFzIHNjYXR0ZXJlZCBkaWFtb25kcy4nLFxuICAgIGRldmljZTogJ3NpbWlsZScsXG4gICAgY2x1ZVBocmFzZTogJ2FzIGJyaWdodGx5IGFzJyxcbiAgICBleHBsYW5hdGlvbjogJ0NvbXBhcmluZyBzdGFycyB0byBkaWFtb25kcyB3aXRoIFwiYXMgLi4uIGFzXCIgaXMgYSBTaW1pbGUhJyxcbiAgICBtb3RpZktleTogJ3N0YXJfbGFudGVybicsXG4gICAgYWNjZW50Q29sb3I6IDB4ZmZlNDllLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzaW0tOCcsXG4gICAgdGV4dDogJ1JhaW5kcm9wcyB0YXBwZWQgb24gdGhlIHdpbmRvd3BhbmUgbGlrZSB0aW55IHNpbHZlciBkcnVtcy4nLFxuICAgIGRldmljZTogJ3NpbWlsZScsXG4gICAgY2x1ZVBocmFzZTogJ2xpa2UgdGlueSBzaWx2ZXIgZHJ1bXMnLFxuICAgIGV4cGxhbmF0aW9uOiAnVGhlIHdvcmQgXCJsaWtlXCIgY29ubmVjdHMgcmFpbmRyb3BzIGFuZCBkcnVtcyBcdTIwMTQgYSBTaW1pbGUhJyxcbiAgICBtb3RpZktleTogJ3N0b3JtX2Nsb3VkJyxcbiAgICBhY2NlbnRDb2xvcjogMHg4Y2M4ZTgsXG4gIH0sXG5cbiAgLy8gLS0tLSBNRVRBUEhPUlMgLS0tLVxuICB7XG4gICAgaWQ6ICdtZXQtMScsXG4gICAgdGV4dDogJ1RoZSBtb29uIGlzIGEgZ2xvd2luZyBwZWFybCByZXN0aW5nIG9uIGEgZGFyayB2ZWx2ZXQgcGlsbG93LicsXG4gICAgZGV2aWNlOiAnbWV0YXBob3InLFxuICAgIGNsdWVQaHJhc2U6ICdpcyBhIGdsb3dpbmcgcGVhcmwnLFxuICAgIGV4cGxhbmF0aW9uOiAnSXQgc2F5cyB0aGUgbW9vbiBJUyBhIGdsb3dpbmcgcGVhcmwgZGlyZWN0bHkgKG5vIFwibGlrZVwiIG9yIFwiYXNcIikgXHUyMDE0IGEgTWV0YXBob3IhJyxcbiAgICBtb3RpZktleTogJ21vb25fbGVucycsXG4gICAgYWNjZW50Q29sb3I6IDB4ZjZjOTc4LFxuICB9LFxuICB7XG4gICAgaWQ6ICdtZXQtMicsXG4gICAgdGV4dDogJ1RoZSBnb2xkZW4gc3VuIGlzIGEgd2FybSBsYW50ZXJuIGxpZ2h0aW5nIHRoZSBtb3JuaW5nIHZhbGxleS4nLFxuICAgIGRldmljZTogJ21ldGFwaG9yJyxcbiAgICBjbHVlUGhyYXNlOiAnaXMgYSB3YXJtIGxhbnRlcm4nLFxuICAgIGV4cGxhbmF0aW9uOiAnQ2FsbGluZyB0aGUgc3VuIFwiYSB3YXJtIGxhbnRlcm5cIiBkaXJlY3RseSBtYWtlcyBhIE1ldGFwaG9yIScsXG4gICAgbW90aWZLZXk6ICdzdW5fZW1ibGVtJyxcbiAgICBhY2NlbnRDb2xvcjogMHhmZmM2NmQsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21ldC0zJyxcbiAgICB0ZXh0OiAnVGhlIHF1aWV0IHJpdmVyIGlzIGEgd2luZGluZyBoaWdod2F5IG9mIHN0YXJsaWdodCBhbmQgbGlsaWVzLicsXG4gICAgZGV2aWNlOiAnbWV0YXBob3InLFxuICAgIGNsdWVQaHJhc2U6ICdpcyBhIHdpbmRpbmcgaGlnaHdheScsXG4gICAgZXhwbGFuYXRpb246ICdJdCBkaXJlY3RseSBzYXlzIHRoZSByaXZlciBJUyBhIGhpZ2h3YXkgXHUyMDE0IHRoYXQgaXMgYSBNZXRhcGhvciEnLFxuICAgIG1vdGlmS2V5OiAncml2ZXJfd2F2ZScsXG4gICAgYWNjZW50Q29sb3I6IDB4NmNkNmM0LFxuICB9LFxuICB7XG4gICAgaWQ6ICdtZXQtNCcsXG4gICAgdGV4dDogJ1RoZSB0YWxsIHdpbGxvdyB0cmVlIGlzIGEgZ3JlZW4gdW1icmVsbGEgb3ZlciB0aGUgYnJvb2suJyxcbiAgICBkZXZpY2U6ICdtZXRhcGhvcicsXG4gICAgY2x1ZVBocmFzZTogJ2lzIGEgZ3JlZW4gdW1icmVsbGEnLFxuICAgIGV4cGxhbmF0aW9uOiAnU2F5aW5nIHRoZSB3aWxsb3cgSVMgYW4gdW1icmVsbGEgd2l0aG91dCBcImxpa2VcIiBvciBcImFzXCIgaXMgYSBNZXRhcGhvciEnLFxuICAgIG1vdGlmS2V5OiAnd2lsbG93X3RyZWUnLFxuICAgIGFjY2VudENvbG9yOiAweDdkZDNiMCxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWV0LTUnLFxuICAgIHRleHQ6ICdUaGUgc3Rvcm0gY2xvdWQgaXMgYSBydW1ibGluZyBjYXN0bGUgZmxvYXRpbmcgYWNyb3NzIHRoZSBkdXNrLicsXG4gICAgZGV2aWNlOiAnbWV0YXBob3InLFxuICAgIGNsdWVQaHJhc2U6ICdpcyBhIHJ1bWJsaW5nIGNhc3RsZScsXG4gICAgZXhwbGFuYXRpb246ICdEaXJlY3RseSBuYW1pbmcgdGhlIHN0b3JtIGNsb3VkIGEgY2FzdGxlIGlzIGEgTWV0YXBob3IhJyxcbiAgICBtb3RpZktleTogJ3N0b3JtX2Nsb3VkJyxcbiAgICBhY2NlbnRDb2xvcjogMHhiMTk3ZmMsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21ldC02JyxcbiAgICB0ZXh0OiAnVGhlIG5pZ2h0IHN0YXJzIGFyZSB0aW55IGZpcmVmbGllcyB0cmFwcGVkIGluIGEgamFyIG9mIHR3aWxpZ2h0LicsXG4gICAgZGV2aWNlOiAnbWV0YXBob3InLFxuICAgIGNsdWVQaHJhc2U6ICdhcmUgdGlueSBmaXJlZmxpZXMnLFxuICAgIGV4cGxhbmF0aW9uOiAnU2F5aW5nIHRoZSBzdGFycyBBUkUgZmlyZWZsaWVzIGRpcmVjdGx5IGNyZWF0ZXMgYSBNZXRhcGhvciEnLFxuICAgIG1vdGlmS2V5OiAnc3Rhcl9sYW50ZXJuJyxcbiAgICBhY2NlbnRDb2xvcjogMHhmZmUwOGEsXG4gIH0sXG4gIHtcbiAgICBpZDogJ21ldC03JyxcbiAgICB0ZXh0OiAnVGhlIGF1dHVtbiB3aW5kIGlzIGFuIGludmlzaWJsZSBicm9vbSBzd2VlcGluZyB0aGUgZ2FyZGVuIHBhdGguJyxcbiAgICBkZXZpY2U6ICdtZXRhcGhvcicsXG4gICAgY2x1ZVBocmFzZTogJ2lzIGFuIGludmlzaWJsZSBicm9vbScsXG4gICAgZXhwbGFuYXRpb246ICdDYWxsaW5nIHRoZSB3aW5kIGFuIGludmlzaWJsZSBicm9vbSBkaXJlY3RseSBtYWtlcyBhIE1ldGFwaG9yIScsXG4gICAgbW90aWZLZXk6ICd3aW5kX3JpYmJvbicsXG4gICAgYWNjZW50Q29sb3I6IDB4ZjViODdhLFxuICB9LFxuICB7XG4gICAgaWQ6ICdtZXQtOCcsXG4gICAgdGV4dDogJ1RoZSB0d2lsaWdodCBza3kgaXMgYSB3YXRlcmNvbG9yIHBhaW50aW5nIG9mIHJvc2UgYW5kIGluZGlnby4nLFxuICAgIGRldmljZTogJ21ldGFwaG9yJyxcbiAgICBjbHVlUGhyYXNlOiAnaXMgYSB3YXRlcmNvbG9yIHBhaW50aW5nJyxcbiAgICBleHBsYW5hdGlvbjogJ0l0IHNheXMgdGhlIHNreSBJUyBhIHBhaW50aW5nIGRpcmVjdGx5IFx1MjAxNCB0aGF0IGlzIGEgTWV0YXBob3IhJyxcbiAgICBtb3RpZktleTogJ3N0YXJfbGFudGVybicsXG4gICAgYWNjZW50Q29sb3I6IDB4ZjM5YmIwLFxuICB9LFxuXG4gIC8vIC0tLS0gUEVSU09OSUZJQ0FUSU9OIC0tLS1cbiAge1xuICAgIGlkOiAncGVyLTEnLFxuICAgIHRleHQ6ICdUaGUgZXZlbmluZyB3aW5kIHdoaXNwZXJlZCBhbmNpZW50IHNlY3JldHMgdGhyb3VnaCB0aGUgdmFsbGV5LicsXG4gICAgZGV2aWNlOiAncGVyc29uaWZpY2F0aW9uJyxcbiAgICBjbHVlUGhyYXNlOiAnd2hpc3BlcmVkIGFuY2llbnQgc2VjcmV0cycsXG4gICAgZXhwbGFuYXRpb246ICdXaW5kIGNhbm5vdCByZWFsbHkgd2hpc3BlciBzZWNyZXRzIFx1MjAxNCBnaXZpbmcgaXQgYSBodW1hbiBhY3Rpb24gaXMgUGVyc29uaWZpY2F0aW9uIScsXG4gICAgbW90aWZLZXk6ICd3aW5kX3JpYmJvbicsXG4gICAgYWNjZW50Q29sb3I6IDB4ZjU5YmIwLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwZXItMicsXG4gICAgdGV4dDogJ1RoZSB3ZWVwaW5nIHdpbGxvdyBkYW5jZWQgaGFwcGlseSBhbG9uZyB0aGUgbWlzdHkgcml2ZXJiYW5rLicsXG4gICAgZGV2aWNlOiAncGVyc29uaWZpY2F0aW9uJyxcbiAgICBjbHVlUGhyYXNlOiAnZGFuY2VkIGhhcHBpbHknLFxuICAgIGV4cGxhbmF0aW9uOiAnVHJlZXMgZG8gbm90IGRhbmNlIGhhcHBpbHkgXHUyMDE0IGdpdmluZyBodW1hbiBmZWVsaW5ncyBhbmQgYWN0aW9ucyBpcyBQZXJzb25pZmljYXRpb24hJyxcbiAgICBtb3RpZktleTogJ3dpbGxvd190cmVlJyxcbiAgICBhY2NlbnRDb2xvcjogMHg4MmUwYWEsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Blci0zJyxcbiAgICB0ZXh0OiAnVGhlIGZyaWVuZGx5IHN1biBzbWlsZWQgZG93biBhbmQgd29rZSB0aGUgc2xlZXB5IHdpbGRmbG93ZXJzLicsXG4gICAgZGV2aWNlOiAncGVyc29uaWZpY2F0aW9uJyxcbiAgICBjbHVlUGhyYXNlOiAnc21pbGVkIGRvd24nLFxuICAgIGV4cGxhbmF0aW9uOiAnR2l2aW5nIHRoZSBzdW4gYSBodW1hbiBzbWlsZSBhbmQgY2FsbGluZyBmbG93ZXJzIHNsZWVweSBpcyBQZXJzb25pZmljYXRpb24hJyxcbiAgICBtb3RpZktleTogJ3N1bl9lbWJsZW0nLFxuICAgIGFjY2VudENvbG9yOiAweGZmY2Y3NyxcbiAgfSxcbiAge1xuICAgIGlkOiAncGVyLTQnLFxuICAgIHRleHQ6ICdUaGUgcGxheWZ1bCByaXZlciBnaWdnbGVkIGFzIGl0IGxlYXBlZCBvdmVyIHNtb290aCBwZWJibGVzLicsXG4gICAgZGV2aWNlOiAncGVyc29uaWZpY2F0aW9uJyxcbiAgICBjbHVlUGhyYXNlOiAnZ2lnZ2xlZCcsXG4gICAgZXhwbGFuYXRpb246ICdBIHJpdmVyIGNhbm5vdCBnaWdnbGUgXHUyMDE0IGdpdmluZyBpdCBhIGh1bWFuIHNvdW5kIGlzIFBlcnNvbmlmaWNhdGlvbiEnLFxuICAgIG1vdGlmS2V5OiAncml2ZXJfd2F2ZScsXG4gICAgYWNjZW50Q29sb3I6IDB4NzZlMGQwLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwZXItNScsXG4gICAgdGV4dDogJ1RoZSBncnVtcHkgc3Rvcm0gY2xvdWQgZ3J1bWJsZWQgYW5kIHRvc3NlZCBnb2xkZW4gc3BhcmtzLicsXG4gICAgZGV2aWNlOiAncGVyc29uaWZpY2F0aW9uJyxcbiAgICBjbHVlUGhyYXNlOiAnZ3J1bWJsZWQnLFxuICAgIGV4cGxhbmF0aW9uOiAnRGVzY3JpYmluZyBhIGNsb3VkIGFzIGdydW1weSBhbmQgZ3J1bWJsaW5nIGlzIFBlcnNvbmlmaWNhdGlvbiEnLFxuICAgIG1vdGlmS2V5OiAnc3Rvcm1fY2xvdWQnLFxuICAgIGFjY2VudENvbG9yOiAweGI3OTRmNCxcbiAgfSxcbiAge1xuICAgIGlkOiAncGVyLTYnLFxuICAgIHRleHQ6ICdUaGUgc2lsdmVyIG1vb24gdGlwdG9lZCBxdWlldGx5IGFjcm9zcyB0aGUgc3RhcnJ5IHJvb2Z0b3BzLicsXG4gICAgZGV2aWNlOiAncGVyc29uaWZpY2F0aW9uJyxcbiAgICBjbHVlUGhyYXNlOiAndGlwdG9lZCBxdWlldGx5JyxcbiAgICBleHBsYW5hdGlvbjogJ1RoZSBtb29uIGNhbm5vdCB0aXB0b2UgXHUyMDE0IGdpdmluZyBpdCBhIGh1bWFuIGFjdGlvbiBpcyBQZXJzb25pZmljYXRpb24hJyxcbiAgICBtb3RpZktleTogJ21vb25fbGVucycsXG4gICAgYWNjZW50Q29sb3I6IDB4ZDZiY2ZhLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwZXItNycsXG4gICAgdGV4dDogJ1RoZSBnb2xkZW4gc3RhcnMgd2lua2VkIGF0IHRoZSB5b3VuZyBwb2V0IGZyb20gdGhlIHR3aWxpZ2h0IHNreS4nLFxuICAgIGRldmljZTogJ3BlcnNvbmlmaWNhdGlvbicsXG4gICAgY2x1ZVBocmFzZTogJ3dpbmtlZCcsXG4gICAgZXhwbGFuYXRpb246ICdTdGFycyBkbyBub3QgcmVhbGx5IHdpbmsgXHUyMDE0IGdpdmluZyB0aGVtIGEgaHVtYW4gZ2VzdHVyZSBpcyBQZXJzb25pZmljYXRpb24hJyxcbiAgICBtb3RpZktleTogJ3N0YXJfbGFudGVybicsXG4gICAgYWNjZW50Q29sb3I6IDB4ZjlhOGJjLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwZXItOCcsXG4gICAgdGV4dDogJ1RoZSBnZW50bGUgYnJlZXplIGh1Z2dlZCB0aGUgdGFsbCBncmFzcyBiZWZvcmUgZHVzayBzZXR0bGVkLicsXG4gICAgZGV2aWNlOiAncGVyc29uaWZpY2F0aW9uJyxcbiAgICBjbHVlUGhyYXNlOiAnaHVnZ2VkJyxcbiAgICBleHBsYW5hdGlvbjogJ0EgYnJlZXplIGNhbm5vdCBodWcgXHUyMDE0IGdpdmluZyBpdCBhIGh1bWFuIGFjdGlvbiBpcyBQZXJzb25pZmljYXRpb24hJyxcbiAgICBtb3RpZktleTogJ3dpbmRfcmliYm9uJyxcbiAgICBhY2NlbnRDb2xvcjogMHhmNWEzYjgsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgTUlYRVJfU1VCSkVDVFM6IE1peGVyU3ViamVjdFtdID0gW1xuICB7XG4gICAgaWQ6ICdtb29uJyxcbiAgICBsYWJlbDogJ1RoZSBNb29uJyxcbiAgICBtb3RpZktleTogJ21vb25fbGVucycsXG4gICAgem9uZTogJ3VwcGVyLWxlZnQnLFxuICAgIGFjY2VudENvbG9yOiAweGRiZWFmZSxcbiAgICBza3lUaW50OiAweGQ4ZDBmZixcbiAgfSxcbiAge1xuICAgIGlkOiAnc3VuJyxcbiAgICBsYWJlbDogJ1RoZSBTdW4nLFxuICAgIG1vdGlmS2V5OiAnc3VuX2VtYmxlbScsXG4gICAgem9uZTogJ3VwcGVyLXJpZ2h0JyxcbiAgICBhY2NlbnRDb2xvcjogMHhmZmQxN2EsXG4gICAgc2t5VGludDogMHhmZmU4Y2MsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3dpbmQnLFxuICAgIGxhYmVsOiAnVGhlIFdpbmQnLFxuICAgIG1vdGlmS2V5OiAnd2luZF9yaWJib24nLFxuICAgIHpvbmU6ICdjZW50ZXItc2t5JyxcbiAgICBhY2NlbnRDb2xvcjogMHhmNmM5OTIsXG4gICAgc2t5VGludDogMHhmNWUyZGMsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3dpbGxvdycsXG4gICAgbGFiZWw6ICdUaGUgV2lsbG93JyxcbiAgICBtb3RpZktleTogJ3dpbGxvd190cmVlJyxcbiAgICB6b25lOiAnbG93ZXItbGVmdCcsXG4gICAgYWNjZW50Q29sb3I6IDB4ODZlMGJlLFxuICAgIHNreVRpbnQ6IDB4ZGNmNGViLFxuICB9LFxuICB7XG4gICAgaWQ6ICdyaXZlcicsXG4gICAgbGFiZWw6ICdUaGUgUml2ZXInLFxuICAgIG1vdGlmS2V5OiAncml2ZXJfd2F2ZScsXG4gICAgem9uZTogJ2NlbnRlci1sb3cnLFxuICAgIGFjY2VudENvbG9yOiAweDcyZGZkMCxcbiAgICBza3lUaW50OiAweGQ5ZjJmNyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3Rvcm0nLFxuICAgIGxhYmVsOiAnVGhlIFN0b3JtJyxcbiAgICBtb3RpZktleTogJ3N0b3JtX2Nsb3VkJyxcbiAgICB6b25lOiAndXBwZXItcmlnaHQnLFxuICAgIGFjY2VudENvbG9yOiAweGI3OTlmZixcbiAgICBza3lUaW50OiAweGM5YzJmMCxcbiAgfSxcbiAge1xuICAgIGlkOiAnc3RhcnMnLFxuICAgIGxhYmVsOiAnVGhlIFN0YXJzJyxcbiAgICBtb3RpZktleTogJ3N0YXJfbGFudGVybicsXG4gICAgem9uZTogJ3VwcGVyLWxlZnQnLFxuICAgIGFjY2VudENvbG9yOiAweGZmZTQ5ZSxcbiAgICBza3lUaW50OiAweGU2ZDZmZixcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBNSVhFUl9DT01QQVJJU09OUzogTWl4ZXJDb21wYXJpc29uW10gPSBbXG4gIC8vIFNpbWlsZSBjb21wYXJpc29uc1xuICB7XG4gICAgaWQ6ICdjbXAtc2ltLTEnLFxuICAgIGRldmljZTogJ3NpbWlsZScsXG4gICAgcGhyYXNlOiAnZ2xvd3MgbGlrZSBhIHNpbHZlciBjb2luJyxcbiAgICBtb3Rpb246ICdzaGltbWVyJyxcbiAgICBnbG93Q29sb3I6IDB4ODRlYWQ5LFxuICB9LFxuICB7XG4gICAgaWQ6ICdjbXAtc2ltLTInLFxuICAgIGRldmljZTogJ3NpbWlsZScsXG4gICAgcGhyYXNlOiAnc3dpcmxzIGxpa2UgYSBzaWxrIHJpYmJvbicsXG4gICAgbW90aW9uOiAnc3dheScsXG4gICAgZ2xvd0NvbG9yOiAweGY1YjNjNCxcbiAgfSxcbiAge1xuICAgIGlkOiAnY21wLXNpbS0zJyxcbiAgICBkZXZpY2U6ICdzaW1pbGUnLFxuICAgIHBocmFzZTogJ3NoaW5lcyBhcyBicmlnaHQgYXMgYSBnb2xkZW4gbGFudGVybicsXG4gICAgbW90aW9uOiAncHVsc2UnLFxuICAgIGdsb3dDb2xvcjogMHhmZmQ2NzgsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NtcC1zaW0tNCcsXG4gICAgZGV2aWNlOiAnc2ltaWxlJyxcbiAgICBwaHJhc2U6ICdkcmlmdHMgbGlrZSBhIHBhaW50ZWQgZHJlYW0nLFxuICAgIG1vdGlvbjogJ2Zsb2F0JyxcbiAgICBnbG93Q29sb3I6IDB4Yjc5OWZmLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjbXAtc2ltLTUnLFxuICAgIGRldmljZTogJ3NpbWlsZScsXG4gICAgcGhyYXNlOiAncmlwcGxlcyBsaWtlIG1lbHRlZCBzdGFybGlnaHQnLFxuICAgIG1vdGlvbjogJ3JpcHBsZScsXG4gICAgZ2xvd0NvbG9yOiAweDcyZGZkMCxcbiAgfSxcblxuICAvLyBNZXRhcGhvciBjb21wYXJpc29uc1xuICB7XG4gICAgaWQ6ICdjbXAtbWV0LTEnLFxuICAgIGRldmljZTogJ21ldGFwaG9yJyxcbiAgICBwaHJhc2U6ICdpcyBhIGx1bWlub3VzIHRyZWFzdXJlIGluIHRoZSB0d2lsaWdodCcsXG4gICAgbW90aW9uOiAnc2hpbW1lcicsXG4gICAgZ2xvd0NvbG9yOiAweGZmZDY3OCxcbiAgfSxcbiAge1xuICAgIGlkOiAnY21wLW1ldC0yJyxcbiAgICBkZXZpY2U6ICdtZXRhcGhvcicsXG4gICAgcGhyYXNlOiAnaXMgYSB2ZWx2ZXQgbWVsb2R5IG9mIGdvbGQgYW5kIHJvc2UnLFxuICAgIG1vdGlvbjogJ2Zsb2F0JyxcbiAgICBnbG93Q29sb3I6IDB4ZjU5YmIwLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjbXAtbWV0LTMnLFxuICAgIGRldmljZTogJ21ldGFwaG9yJyxcbiAgICBwaHJhc2U6ICdpcyBhIGdsb3dpbmcgY29tcGFzcyBmb3IgZHJlYW1lcnMnLFxuICAgIG1vdGlvbjogJ3NwaW4nLFxuICAgIGdsb3dDb2xvcjogMHg4NGVhZDksXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NtcC1tZXQtNCcsXG4gICAgZGV2aWNlOiAnbWV0YXBob3InLFxuICAgIHBocmFzZTogJ2lzIGFuIGVuY2hhbnRlZCBicnVzaHN0cm9rZSBvZiBsaWdodCcsXG4gICAgbW90aW9uOiAncHVsc2UnLFxuICAgIGdsb3dDb2xvcjogMHhmN2M1NzIsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NtcC1tZXQtNScsXG4gICAgZGV2aWNlOiAnbWV0YXBob3InLFxuICAgIHBocmFzZTogJ2lzIGEgc2hpbW1lcmluZyBicmlkZ2UgYWNyb3NzIHRoZSBza3knLFxuICAgIG1vdGlvbjogJ3JpcHBsZScsXG4gICAgZ2xvd0NvbG9yOiAweGE3OGJmYSxcbiAgfSxcblxuICAvLyBQZXJzb25pZmljYXRpb24gY29tcGFyaXNvbnNcbiAge1xuICAgIGlkOiAnY21wLXBlci0xJyxcbiAgICBkZXZpY2U6ICdwZXJzb25pZmljYXRpb24nLFxuICAgIHBocmFzZTogJ3doaXNwZXJzIGNvenkgc2VjcmV0cyB0byB0aGUgaGlsbHMnLFxuICAgIG1vdGlvbjogJ2Zsb2F0JyxcbiAgICBnbG93Q29sb3I6IDB4ZjU5YmIwLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjbXAtcGVyLTInLFxuICAgIGRldmljZTogJ3BlcnNvbmlmaWNhdGlvbicsXG4gICAgcGhyYXNlOiAnZGFuY2VzIGpveWZ1bGx5IGJlbmVhdGggdGhlIHN0YXJzJyxcbiAgICBtb3Rpb246ICdzd2F5JyxcbiAgICBnbG93Q29sb3I6IDB4ODZlMGJlLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjbXAtcGVyLTMnLFxuICAgIGRldmljZTogJ3BlcnNvbmlmaWNhdGlvbicsXG4gICAgcGhyYXNlOiAnc2luZ3MgYSBnZW50bGUgbHVsbGFieSB0byB0aGUgdmFsbGV5JyxcbiAgICBtb3Rpb246ICdyaXBwbGUnLFxuICAgIGdsb3dDb2xvcjogMHg3MmRmZDAsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NtcC1wZXItNCcsXG4gICAgZGV2aWNlOiAncGVyc29uaWZpY2F0aW9uJyxcbiAgICBwaHJhc2U6ICd3aW5rcyBwbGF5ZnVsbHkgYXQgdGhlIGV2ZW5pbmcgcG9ldCcsXG4gICAgbW90aW9uOiAncHVsc2UnLFxuICAgIGdsb3dDb2xvcjogMHhmZmQ2NzgsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NtcC1wZXItNScsXG4gICAgZGV2aWNlOiAncGVyc29uaWZpY2F0aW9uJyxcbiAgICBwaHJhc2U6ICdwYWludHMgZ2xvd2luZyBwZXRhbHMgYWNyb3NzIHRoZSBkdXNrJyxcbiAgICBtb3Rpb246ICdzaGltbWVyJyxcbiAgICBnbG93Q29sb3I6IDB4ZjQ5N2I2LFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IEZPUkdFX1FVRVNUUzogRm9yZ2VRdWVzdFtdID0gW1xuICB7IHN1YmplY3RJZDogJ21vb24nLCBkZXZpY2U6ICdzaW1pbGUnLCBsYWJlbDogJ0JvbnVzOiBGb3JnZSBhIFNpbWlsZSBmb3IgVGhlIE1vb24hJyB9LFxuICB7IHN1YmplY3RJZDogJ3dpbmQnLCBkZXZpY2U6ICdwZXJzb25pZmljYXRpb24nLCBsYWJlbDogJ0JvbnVzOiBCcmluZyBUaGUgV2luZCB0byBsaWZlIHdpdGggUGVyc29uaWZpY2F0aW9uIScgfSxcbiAgeyBzdWJqZWN0SWQ6ICdyaXZlcicsIGRldmljZTogJ21ldGFwaG9yJywgbGFiZWw6ICdCb251czogRm9yZ2UgYSBNZXRhcGhvciBmb3IgVGhlIFJpdmVyIScgfSxcbiAgeyBzdWJqZWN0SWQ6ICd3aWxsb3cnLCBkZXZpY2U6ICdwZXJzb25pZmljYXRpb24nLCBsYWJlbDogJ0JvbnVzOiBDcmFmdCBhIFBlcnNvbmlmaWNhdGlvbiBmb3IgVGhlIFdpbGxvdyEnIH0sXG4gIHsgc3ViamVjdElkOiAnc3VuJywgZGV2aWNlOiAnbWV0YXBob3InLCBsYWJlbDogJ0JvbnVzOiBGb3JnZSBhIE1ldGFwaG9yIGZvciBUaGUgU3VuIScgfSxcbiAgeyBzdWJqZWN0SWQ6ICdzdG9ybScsIGRldmljZTogJ3NpbWlsZScsIGxhYmVsOiAnQm9udXM6IEZvcmdlIGEgU2ltaWxlIGZvciBUaGUgU3Rvcm0hJyB9LFxuICB7IHN1YmplY3RJZDogJ3N0YXJzJywgZGV2aWNlOiAncGVyc29uaWZpY2F0aW9uJywgbGFiZWw6ICdCb251czogQnJpbmcgVGhlIFN0YXJzIHRvIGxpZmUgd2l0aCBQZXJzb25pZmljYXRpb24hJyB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdFBvZXRpY0xpbmUoXG4gIHN1YmplY3Q6IE1peGVyU3ViamVjdCxcbiAgY29tcGFyaXNvbjogTWl4ZXJDb21wYXJpc29uLFxuKTogc3RyaW5nIHtcbiAgLy8gSGFuZGxlIHBsdXJhbCBcIlRoZSBTdGFyc1wiIGdyYWNlZnVsbHkgd2l0aCBzaW5ndWxhci9wbHVyYWwgdmVyYiBhZGp1c3RtZW50XG4gIGxldCBwaHJhc2UgPSBjb21wYXJpc29uLnBocmFzZTtcbiAgaWYgKHN1YmplY3QuaWQgPT09ICdzdGFycycpIHtcbiAgICBpZiAocGhyYXNlLnN0YXJ0c1dpdGgoJ2lzICcpKSB7XG4gICAgICBwaHJhc2UgPSAnYXJlICcgKyBwaHJhc2Uuc2xpY2UoMykucmVwbGFjZSgvXmEgfF5hbiAvLCAnJyk7XG4gICAgfSBlbHNlIGlmIChwaHJhc2Uuc3RhcnRzV2l0aCgnZ2xvd3MgJykpIHtcbiAgICAgIHBocmFzZSA9ICdnbG93ICcgKyBwaHJhc2Uuc2xpY2UoNik7XG4gICAgfSBlbHNlIGlmIChwaHJhc2Uuc3RhcnRzV2l0aCgnc3dpcmxzICcpKSB7XG4gICAgICBwaHJhc2UgPSAnc3dpcmwgJyArIHBocmFzZS5zbGljZSg3KTtcbiAgICB9IGVsc2UgaWYgKHBocmFzZS5zdGFydHNXaXRoKCdzaGluZXMgJykpIHtcbiAgICAgIHBocmFzZSA9ICdzaGluZSAnICsgcGhyYXNlLnNsaWNlKDcpO1xuICAgIH0gZWxzZSBpZiAocGhyYXNlLnN0YXJ0c1dpdGgoJ2RyaWZ0cyAnKSkge1xuICAgICAgcGhyYXNlID0gJ2RyaWZ0ICcgKyBwaHJhc2Uuc2xpY2UoNyk7XG4gICAgfSBlbHNlIGlmIChwaHJhc2Uuc3RhcnRzV2l0aCgncmlwcGxlcyAnKSkge1xuICAgICAgcGhyYXNlID0gJ3JpcHBsZSAnICsgcGhyYXNlLnNsaWNlKDgpO1xuICAgIH0gZWxzZSBpZiAocGhyYXNlLnN0YXJ0c1dpdGgoJ3doaXNwZXJzICcpKSB7XG4gICAgICBwaHJhc2UgPSAnd2hpc3BlciAnICsgcGhyYXNlLnNsaWNlKDkpO1xuICAgIH0gZWxzZSBpZiAocGhyYXNlLnN0YXJ0c1dpdGgoJ2RhbmNlcyAnKSkge1xuICAgICAgcGhyYXNlID0gJ2RhbmNlICcgKyBwaHJhc2Uuc2xpY2UoNyk7XG4gICAgfSBlbHNlIGlmIChwaHJhc2Uuc3RhcnRzV2l0aCgnc2luZ3MgJykpIHtcbiAgICAgIHBocmFzZSA9ICdzaW5nICcgKyBwaHJhc2Uuc2xpY2UoNik7XG4gICAgfSBlbHNlIGlmIChwaHJhc2Uuc3RhcnRzV2l0aCgnd2lua3MgJykpIHtcbiAgICAgIHBocmFzZSA9ICd3aW5rICcgKyBwaHJhc2Uuc2xpY2UoNik7XG4gICAgfSBlbHNlIGlmIChwaHJhc2Uuc3RhcnRzV2l0aCgncGFpbnRzICcpKSB7XG4gICAgICBwaHJhc2UgPSAncGFpbnQgJyArIHBocmFzZS5zbGljZSg3KTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIGAke3N1YmplY3QubGFiZWx9ICR7cGhyYXNlfS5gO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IE1vdGlmS2V5LCBNb3RpZk1vdGlvbiB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIEFjdGl2ZU1vdGlmIHtcbiAga2V5OiBNb3RpZktleTtcbiAgem9uZTogc3RyaW5nO1xuICBtb3Rpb246IE1vdGlmTW90aW9uO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBoYWxvOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHBoYXNlOiBudW1iZXI7XG4gIGJhc2VOb3JtWDogbnVtYmVyO1xuICBiYXNlTm9ybVk6IG51bWJlcjtcbiAgYmFzZVNjYWxlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBGbG9hdGluZ01vdGUge1xuICBkb3Q6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIG5vcm1YOiBudW1iZXI7XG4gIG5vcm1ZOiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG4gIGJhc2VBbHBoYTogbnVtYmVyO1xufVxuXG5jb25zdCBaT05FX0NPT1JEUzogUmVjb3JkPHN0cmluZywgeyB4OiBudW1iZXI7IHk6IG51bWJlciB9PiA9IHtcbiAgJ3VwcGVyLWxlZnQnOiB7IHg6IDAuMjMsIHk6IDAuMjIgfSxcbiAgJ3VwcGVyLXJpZ2h0JzogeyB4OiAwLjc5LCB5OiAwLjIzIH0sXG4gICdjZW50ZXItc2t5JzogeyB4OiAwLjUsIHk6IDAuMjEgfSxcbiAgJ2xvd2VyLWxlZnQnOiB7IHg6IDAuMTMsIHk6IDAuNTEgfSxcbiAgJ2xvd2VyLXJpZ2h0JzogeyB4OiAwLjg3LCB5OiAwLjUgfSxcbiAgJ2NlbnRlci1sb3cnOiB7IHg6IDAuNSwgeTogMC40NCB9LFxufTtcblxuZXhwb3J0IGNsYXNzIFN0b3J5Ym9va1NjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBiZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBza3lHbG93T3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgbGVuc0NlbnRlciE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBsZW5zR2xvdyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBtb3RlczogRmxvYXRpbmdNb3RlW10gPSBbXTtcbiAgcHJpdmF0ZSBhY3RpdmVNb3RpZnM6IE1hcDxzdHJpbmcsIEFjdGl2ZU1vdGlmPiA9IG5ldyBNYXAoKTtcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSByZWFkeUNhbGxiYWNrPzogKCkgPT4gdm9pZDtcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnU3Rvcnlib29rU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIHNldE9uUmVhZHkoY2I6ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB0aGlzLnJlYWR5Q2FsbGJhY2sgPSBjYjtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3Rvcnlib29rX3NreScsICdhc3NldHMvYmFja2dyb3VuZHMvc3Rvcnlib29rX3NreS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21vb25fbGVucycsICdhc3NldHMvc3ByaXRlcy9tb29uX2xlbnMucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdW5fZW1ibGVtJywgJ2Fzc2V0cy9zcHJpdGVzL3N1bl9lbWJsZW0ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd3aW5kX3JpYmJvbicsICdhc3NldHMvc3ByaXRlcy93aW5kX3JpYmJvbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JpdmVyX3dhdmUnLCAnYXNzZXRzL3Nwcml0ZXMvcml2ZXJfd2F2ZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3dpbGxvd190cmVlJywgJ2Fzc2V0cy9zcHJpdGVzL3dpbGxvd190cmVlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3Rvcm1fY2xvdWQnLCAnYXNzZXRzL3Nwcml0ZXMvc3Rvcm1fY2xvdWQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdGFyX2xhbnRlcm4nLCAnYXNzZXRzL3Nwcml0ZXMvc3Rhcl9sYW50ZXJuLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYnJhc3NfbGVucycsICdhc3NldHMvc3ByaXRlcy9icmFzc19sZW5zLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZmxvcmFsX2lua19zcGxhc2gnLCAnYXNzZXRzL3Nwcml0ZXMvZmxvcmFsX2lua19zcGxhc2gucG5nJyk7XG4gIH1cblxuICBwcml2YXRlIGVuc3VyZVNvZnRHbG93VGV4dHVyZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50ZXh0dXJlcy5leGlzdHMoJ3NvZnRfZ2xvdycpKSByZXR1cm47XG4gICAgY29uc3Qgc2l6ZSA9IDEyODtcbiAgICBjb25zdCBjYW52YXNUZXggPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygnc29mdF9nbG93Jywgc2l6ZSwgc2l6ZSk7XG4gICAgaWYgKCFjYW52YXNUZXgpIHJldHVybjtcbiAgICBjb25zdCBjdHggPSBjYW52YXNUZXguZ2V0Q29udGV4dCgpO1xuICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoXG4gICAgICBzaXplIC8gMixcbiAgICAgIHNpemUgLyAyLFxuICAgICAgNCxcbiAgICAgIHNpemUgLyAyLFxuICAgICAgc2l6ZSAvIDIsXG4gICAgICBzaXplIC8gMixcbiAgICApO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwgMjU1LCAyNTUsIDAuODUpJyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMC40MiwgJ3JnYmEoMjU1LCAyNTUsIDI1NSwgMC4zMiknKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLjc4LCAncmdiYSgyNTUsIDI1NSwgMjU1LCAwLjA3KScpO1xuICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1NSwgMjU1LCAyNTUsIDApJyk7XG4gICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgY3R4LmZpbGxSZWN0KDAsIDAsIHNpemUsIHNpemUpO1xuICAgIGNhbnZhc1RleC5yZWZyZXNoKCk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gICAgdGhpcy5tb3RlcyA9IFtdO1xuICAgIHRoaXMuYWN0aXZlTW90aWZzLmNsZWFyKCk7XG4gICAgdGhpcy5lbnN1cmVTb2Z0R2xvd1RleHR1cmUoKTtcblxuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcblxuICAgIC8vIDEuIERyZWFteSB3YXRlcmNvbG9yIHN0b3J5Ym9vayBza3kgYmFja2Ryb3BcbiAgICB0aGlzLmJnID0gdGhpcy5hZGQuaW1hZ2Uod2lkdGggKiAwLjUsIGhlaWdodCAqIDAuNSwgJ3N0b3J5Ym9va19za3knKS5zZXREZXB0aCgwKTtcblxuICAgIC8vIFN1YnRsZSBhdG1vc3BoZXJpYyB0aW50IG92ZXJsYXkgdGhhdCBtb3JwaHMgYXMgbGVuc2VzIGFyZSBmb3JnZWRcbiAgICB0aGlzLnNreUdsb3dPdmVybGF5ID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUod2lkdGggKiAwLjUsIGhlaWdodCAqIDAuNSwgd2lkdGgsIGhlaWdodCwgMHgyZjIzNTQsIDAuMTIpXG4gICAgICAuc2V0RGVwdGgoMSk7XG5cbiAgICAvLyAyLiBBbWJpZW50IGx1bWlub3VzIGZpcmVmbGllcyAvIHBvZXRpYyBpbmsgbW90ZXNcbiAgICBjb25zdCBtb3RlQ29sb3JzID0gWzB4ZmZlN2E4LCAweGY3YjJjNCwgMHg4YmU5ZDksIDB4ZDhjMmZmXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI4OyBpKyspIHtcbiAgICAgIGNvbnN0IG5vcm1YID0gTWF0aC5yYW5kb20oKTtcbiAgICAgIGNvbnN0IG5vcm1ZID0gMC4wNiArIE1hdGgucmFuZG9tKCkgKiAwLjU4O1xuICAgICAgY29uc3QgcmFkaXVzID0gMS42ICsgTWF0aC5yYW5kb20oKSAqIDIuNjtcbiAgICAgIGNvbnN0IGNvbG9yID0gbW90ZUNvbG9yc1tpICUgbW90ZUNvbG9ycy5sZW5ndGhdO1xuICAgICAgY29uc3QgZG90ID0gdGhpcy5hZGRcbiAgICAgICAgLmNpcmNsZShub3JtWCAqIHdpZHRoLCBub3JtWSAqIGhlaWdodCwgcmFkaXVzLCBjb2xvciwgMC41NSlcbiAgICAgICAgLnNldERlcHRoKDIpXG4gICAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKTtcbiAgICAgIHRoaXMubW90ZXMucHVzaCh7XG4gICAgICAgIGRvdCxcbiAgICAgICAgbm9ybVgsXG4gICAgICAgIG5vcm1ZLFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4wMDgsXG4gICAgICAgIHZ5OiAtMC4wMDMgLSBNYXRoLnJhbmRvbSgpICogMC4wMDYsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIGJhc2VBbHBoYTogMC4zNSArIE1hdGgucmFuZG9tKCkgKiAwLjQ1LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gMy4gQ2VudGVycGllY2UgQnJhc3MgTGlnaHQtTGVucyAoc3VidGxlIGdsb3dpbmcgZm9jYWwgcG9pbnQgaW4gdXBwZXItbWlkIHNreSlcbiAgICB0aGlzLmxlbnNHbG93ID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSh3aWR0aCAqIDAuNSwgaGVpZ2h0ICogMC4yNywgJ3NvZnRfZ2xvdycpXG4gICAgICAuc2V0VGludCgweGY2Y2Y4MClcbiAgICAgIC5zZXRBbHBoYSgwLjQyKVxuICAgICAgLnNldERlcHRoKDMpXG4gICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERCk7XG5cbiAgICB0aGlzLmxlbnNDZW50ZXIgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHdpZHRoICogMC41LCBoZWlnaHQgKiAwLjI3LCAnYnJhc3NfbGVucycpXG4gICAgICAuc2V0RGVwdGgoNClcbiAgICAgIC5zZXRBbHBoYSgwLjc2KTtcblxuICAgIC8vIDQuIFBvcHVsYXRlIGluaXRpYWwgc3Rvcnlib29rIHNob3djYXNlIHNvIFRpdGxlIFNjcmVlbiBsaXZlcyBvdmVyIGFuaW1hdGVkIGFydFxuICAgIHRoaXMuYWRkT3JNb3JwaE1vdGlmKCdtb29uX2xlbnMnLCAndXBwZXItbGVmdCcsICdzaGltbWVyJywgMHhkYmVhZmUsIHRydWUpO1xuICAgIHRoaXMuYWRkT3JNb3JwaE1vdGlmKCd3aWxsb3dfdHJlZScsICdsb3dlci1sZWZ0JywgJ3N3YXknLCAweDg2ZTBiZSwgdHJ1ZSk7XG4gICAgdGhpcy5hZGRPck1vcnBoTW90aWYoJ3N0YXJfbGFudGVybicsICd1cHBlci1yaWdodCcsICdmbG9hdCcsIDB4ZmZlNDllLCB0cnVlKTtcblxuICAgIHRoaXMubGF5b3V0U2NlbmUod2lkdGgsIGhlaWdodCk7XG5cbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0U2NlbmUoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICB0aGlzLmFjdGl2ZU1vdGlmcy5jbGVhcigpO1xuICAgICAgdGhpcy5tb3RlcyA9IFtdO1xuICAgIH0pO1xuXG4gICAgaWYgKHRoaXMucmVhZHlDYWxsYmFjaykge1xuICAgICAgdGhpcy5yZWFkeUNhbGxiYWNrKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRTY2VuZSh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZykgcmV0dXJuO1xuXG4gICAgLy8gQ292ZXItZml0IGJhY2tncm91bmQgcHJlc2VydmluZyBhc3BlY3QgcmF0aW9cbiAgICBjb25zdCBiZ1cgPSB0aGlzLmJnLndpZHRoIHx8IDIwNDg7XG4gICAgY29uc3QgYmdIID0gdGhpcy5iZy5oZWlnaHQgfHwgMTAyNDtcbiAgICBjb25zdCBjb3ZlclNjYWxlID0gTWF0aC5tYXgod2lkdGggLyBiZ1csIGhlaWdodCAvIGJnSCk7XG4gICAgdGhpcy5iZy5zZXRQb3NpdGlvbih3aWR0aCAqIDAuNSwgaGVpZ2h0ICogMC41KS5zZXRTY2FsZShjb3ZlclNjYWxlKTtcblxuICAgIHRoaXMuc2t5R2xvd092ZXJsYXkuc2V0UG9zaXRpb24od2lkdGggKiAwLjUsIGhlaWdodCAqIDAuNSkuc2V0U2l6ZSh3aWR0aCwgaGVpZ2h0KTtcblxuICAgIGNvbnN0IG1pbkRpbSA9IE1hdGgubWluKHdpZHRoLCBoZWlnaHQpO1xuICAgIGNvbnN0IGxlbnNTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKChtaW5EaW0gKiAwLjIyKSAvIDI1NiwgMC4zMiwgMC42Mik7XG4gICAgY29uc3QgbGVuc1kgPSBoZWlnaHQgPCA0NjAgPyBoZWlnaHQgKiAwLjI0IDogaGVpZ2h0ICogMC4yNztcbiAgICB0aGlzLmxlbnNDZW50ZXIuc2V0UG9zaXRpb24od2lkdGggKiAwLjUsIGxlbnNZKS5zZXRTY2FsZShsZW5zU2NhbGUpO1xuICAgIHRoaXMubGVuc0dsb3cuc2V0UG9zaXRpb24od2lkdGggKiAwLjUsIGxlbnNZKS5zZXRTY2FsZSgobGVuc1NjYWxlICogMzQwKSAvIDEyOCk7XG5cbiAgICAvLyBSZXBvc2l0aW9uIGFjdGl2ZSBwb2V0aWMgbW90aWZzIGNsZWFubHkgaW4gdGhlIHVwcGVyIHN0b3J5Ym9vayBza3lcbiAgICB0aGlzLmFjdGl2ZU1vdGlmcy5mb3JFYWNoKChtKSA9PiB7XG4gICAgICBjb25zdCBzcHJpdGVTaXplID0gbS5rZXkgPT09ICd3aWxsb3dfdHJlZScgPyA1MTIgOiAyNTY7XG4gICAgICBjb25zdCB0YXJnZXRQeCA9IG0ua2V5ID09PSAnd2lsbG93X3RyZWUnID8gbWluRGltICogMC4zMSA6IG1pbkRpbSAqIDAuMjM7XG4gICAgICBtLmJhc2VTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKHRhcmdldFB4IC8gc3ByaXRlU2l6ZSwgMC4yNCwgMC42OCk7XG4gICAgICBtLmNvbnRhaW5lci5zZXRQb3NpdGlvbihtLmJhc2VOb3JtWCAqIHdpZHRoLCBtLmJhc2VOb3JtWSAqIGhlaWdodCk7XG4gICAgICBtLnNwcml0ZS5zZXRTY2FsZShtLmJhc2VTY2FsZSk7XG4gICAgICBtLmhhbG8uc2V0U2NhbGUoKHRhcmdldFB4ICogMS40NSkgLyAxMjgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMSk7XG4gICAgdGhpcy5zaW1TdGVwKGR0KTtcbiAgfVxuXG4gIHB1YmxpYyBzaW1TdGVwKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYmcgfHwgIXRoaXMuc2NhbGUpIHJldHVybjtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuXG4gICAgLy8gQW5pbWF0ZSBkcmlmdGluZyBmaXJlZmxpZXMvaW5rIG1vdGVzXG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMubW90ZXMpIHtcbiAgICAgIG0ubm9ybVggKz0gbS52eCAqIGR0O1xuICAgICAgbS5ub3JtWSArPSBtLnZ5ICogZHQ7XG4gICAgICBpZiAobS5ub3JtWSA8IDAuMDQpIHtcbiAgICAgICAgbS5ub3JtWSA9IDAuNjI7XG4gICAgICAgIG0ubm9ybVggPSBNYXRoLnJhbmRvbSgpO1xuICAgICAgfVxuICAgICAgaWYgKG0ubm9ybVggPCAwLjAyKSBtLm5vcm1YID0gMC45ODtcbiAgICAgIGlmIChtLm5vcm1YID4gMC45OCkgbS5ub3JtWCA9IDAuMDI7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIuMiArIG0ucGhhc2UpO1xuICAgICAgbS5kb3Quc2V0UG9zaXRpb24obS5ub3JtWCAqIHdpZHRoLCBtLm5vcm1ZICogaGVpZ2h0KTtcbiAgICAgIG0uZG90LnNldEFscGhhKG0uYmFzZUFscGhhICogKDAuNDUgKyAwLjU1ICogcHVsc2UpKTtcbiAgICB9XG5cbiAgICAvLyBHZW50bGUgYnJlYXRoIG9uIGNlbnRlcnBpZWNlIGJyYXNzIGxlbnNcbiAgICB0aGlzLmxlbnNHbG93LnNldEFscGhhKDAuMzQgKyAwLjE0ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMS40KSk7XG4gICAgdGhpcy5sZW5zQ2VudGVyLnNldEFuZ2xlKE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDAuNykgKiA0KTtcblxuICAgIC8vIEFuaW1hdGUgbGl2aW5nIHN0b3J5Ym9vayBtb3RpZnMgYWNjb3JkaW5nIHRvIHRoZWlyIHBvZXRpYyBtb3Rpb25cbiAgICB0aGlzLmFjdGl2ZU1vdGlmcy5mb3JFYWNoKChtKSA9PiB7XG4gICAgICBjb25zdCB0ID0gdGhpcy5lbGFwc2VkICsgbS5waGFzZTtcbiAgICAgIGNvbnN0IGJ4ID0gbS5iYXNlTm9ybVggKiB3aWR0aDtcbiAgICAgIGNvbnN0IGJ5ID0gbS5iYXNlTm9ybVkgKiBoZWlnaHQ7XG5cbiAgICAgIHN3aXRjaCAobS5tb3Rpb24pIHtcbiAgICAgICAgY2FzZSAnZmxvYXQnOlxuICAgICAgICAgIG0uY29udGFpbmVyLnNldFBvc2l0aW9uKGJ4ICsgTWF0aC5zaW4odCAqIDAuOSkgKiA4LCBieSArIE1hdGguc2luKHQgKiAxLjYpICogOSk7XG4gICAgICAgICAgbS5zcHJpdGUuc2V0QW5nbGUoTWF0aC5zaW4odCAqIDAuOCkgKiA0KTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAnc3dheSc6XG4gICAgICAgICAgbS5jb250YWluZXIuc2V0UG9zaXRpb24oYnggKyBNYXRoLnNpbih0ICogMS4yKSAqIDUsIGJ5KTtcbiAgICAgICAgICBtLnNwcml0ZS5zZXRBbmdsZShNYXRoLnNpbih0ICogMS41KSAqIDcuNSk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ3NwaW4nOlxuICAgICAgICAgIG0uY29udGFpbmVyLnNldFBvc2l0aW9uKGJ4LCBieSArIE1hdGguc2luKHQgKiAxLjMpICogNik7XG4gICAgICAgICAgbS5zcHJpdGUuc2V0QW5nbGUoTWF0aC5zaW4odCAqIDEuMSkgKiAxNCk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ3NoaW1tZXInOlxuICAgICAgICAgIG0uY29udGFpbmVyLnNldFBvc2l0aW9uKGJ4LCBieSArIE1hdGguc2luKHQgKiAxLjQpICogNSk7XG4gICAgICAgICAgbS5oYWxvLnNldEFscGhhKDAuMzIgKyAwLjIyICogKDAuNSArIDAuNSAqIE1hdGguc2luKHQgKiAzLjEpKSk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIGNhc2UgJ3B1bHNlJzpcbiAgICAgICAgICBtLmNvbnRhaW5lci5zZXRQb3NpdGlvbihieCwgYnkpO1xuICAgICAgICAgIG0uc3ByaXRlLnNldFNjYWxlKG0uYmFzZVNjYWxlICogKDEgKyBNYXRoLnNpbih0ICogMi40KSAqIDAuMDYpKTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgY2FzZSAncmlwcGxlJzpcbiAgICAgICAgICBtLmNvbnRhaW5lci5zZXRQb3NpdGlvbihieCArIE1hdGguY29zKHQgKiAxLjUpICogMTAsIGJ5ICsgTWF0aC5zaW4odCAqIDIuMSkgKiA1KTtcbiAgICAgICAgICBtLnNwcml0ZS5zZXRTY2FsZShtLmJhc2VTY2FsZSAqICgxICsgTWF0aC5zaW4odCAqIDIuMikgKiAwLjA0KSk7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYWRkT3JNb3JwaE1vdGlmKFxuICAgIG1vdGlmS2V5OiBNb3RpZktleSxcbiAgICB6b25lOiBzdHJpbmcsXG4gICAgbW90aW9uOiBNb3RpZk1vdGlvbixcbiAgICBnbG93Q29sb3I6IG51bWJlcixcbiAgICBzaWxlbnQgPSBmYWxzZSxcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIGNvbnN0IGNvb3JkcyA9IFpPTkVfQ09PUkRTW3pvbmVdID8/IFpPTkVfQ09PUkRTWydjZW50ZXItc2t5J107XG4gICAgY29uc3QgbWluRGltID0gTWF0aC5taW4od2lkdGgsIGhlaWdodCk7XG4gICAgY29uc3Qgc3ByaXRlU2l6ZSA9IG1vdGlmS2V5ID09PSAnd2lsbG93X3RyZWUnID8gNTEyIDogMjU2O1xuICAgIGNvbnN0IHRhcmdldFB4ID0gbW90aWZLZXkgPT09ICd3aWxsb3dfdHJlZScgPyBtaW5EaW0gKiAwLjMxIDogbWluRGltICogMC4yMztcbiAgICBjb25zdCBiYXNlU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcCh0YXJnZXRQeCAvIHNwcml0ZVNpemUsIDAuMjQsIDAuNjgpO1xuXG4gICAgY29uc3QgZXhpc3RpbmcgPSB0aGlzLmFjdGl2ZU1vdGlmcy5nZXQobW90aWZLZXkpO1xuICAgIGlmIChleGlzdGluZykge1xuICAgICAgZXhpc3RpbmcubW90aW9uID0gbW90aW9uO1xuICAgICAgZXhpc3RpbmcuaGFsby5zZXRUaW50KGdsb3dDb2xvcikuc2V0QWxwaGEoMC40NSk7XG4gICAgICBpZiAoIXNpbGVudCkge1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IGV4aXN0aW5nLmNvbnRhaW5lcixcbiAgICAgICAgICBzY2FsZVg6IDEuMTYsXG4gICAgICAgICAgc2NhbGVZOiAxLjE2LFxuICAgICAgICAgIGR1cmF0aW9uOiAyNDAsXG4gICAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgICBlYXNlOiAnU2luZS5lYXNlT3V0JyxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gTGltaXQgdG8gNiBsYXllcmVkIG1vdGlmcyBzbyBjYW52YXMgc3RheXMgZHJlYW15IGFuZCB1bmNsdXR0ZXJlZFxuICAgIGlmICh0aGlzLmFjdGl2ZU1vdGlmcy5zaXplID49IDYpIHtcbiAgICAgIGNvbnN0IG9sZGVzdEtleSA9IHRoaXMuYWN0aXZlTW90aWZzLmtleXMoKS5uZXh0KCkudmFsdWU7XG4gICAgICBpZiAob2xkZXN0S2V5KSB7XG4gICAgICAgIGNvbnN0IG9sZCA9IHRoaXMuYWN0aXZlTW90aWZzLmdldChvbGRlc3RLZXkpO1xuICAgICAgICBvbGQ/LmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuYWN0aXZlTW90aWZzLmRlbGV0ZShvbGRlc3RLZXkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFNsaWdodCBqaXR0ZXIgaWYgYW5vdGhlciBtb3RpZiBzaGFyZXMgdGhlIHNhbWUgem9uZVxuICAgIGxldCBub3JtWCA9IGNvb3Jkcy54O1xuICAgIGxldCBub3JtWSA9IGNvb3Jkcy55O1xuICAgIGxldCBzYW1lWm9uZUNvdW50ID0gMDtcbiAgICB0aGlzLmFjdGl2ZU1vdGlmcy5mb3JFYWNoKChtKSA9PiB7XG4gICAgICBpZiAobS56b25lID09PSB6b25lKSBzYW1lWm9uZUNvdW50Kys7XG4gICAgfSk7XG4gICAgaWYgKHNhbWVab25lQ291bnQgPiAwKSB7XG4gICAgICBub3JtWCA9IFBoYXNlci5NYXRoLkNsYW1wKG5vcm1YICsgKHNhbWVab25lQ291bnQgJSAyID09PSAwID8gLTAuMSA6IDAuMSksIDAuMTQsIDAuODYpO1xuICAgICAgbm9ybVkgPSBQaGFzZXIuTWF0aC5DbGFtcChub3JtWSArIDAuMDUsIDAuMTYsIDAuNDYpO1xuICAgIH1cblxuICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcihub3JtWCAqIHdpZHRoLCBub3JtWSAqIGhlaWdodCkuc2V0RGVwdGgoNSk7XG4gICAgY29uc3QgaGFsbyA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ3NvZnRfZ2xvdycpXG4gICAgICAuc2V0VGludChnbG93Q29sb3IpXG4gICAgICAuc2V0QWxwaGEoMC40MilcbiAgICAgIC5zZXRTY2FsZSgodGFyZ2V0UHggKiAxLjQ1KSAvIDEyOClcbiAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKTtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCBtb3RpZktleSkuc2V0U2NhbGUoYmFzZVNjYWxlKTtcbiAgICBjb250YWluZXIuYWRkKFtoYWxvLCBzcHJpdGVdKTtcblxuICAgIGlmICghc2lsZW50KSB7XG4gICAgICBjb250YWluZXIuc2V0U2NhbGUoMC4xNSkuc2V0QWxwaGEoMCk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBjb250YWluZXIsXG4gICAgICAgIHNjYWxlWDogMSxcbiAgICAgICAgc2NhbGVZOiAxLFxuICAgICAgICBhbHBoYTogMSxcbiAgICAgICAgZHVyYXRpb246IDU0MCxcbiAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmFjdGl2ZU1vdGlmcy5zZXQobW90aWZLZXksIHtcbiAgICAgIGtleTogbW90aWZLZXksXG4gICAgICB6b25lLFxuICAgICAgbW90aW9uLFxuICAgICAgY29udGFpbmVyLFxuICAgICAgc3ByaXRlLFxuICAgICAgaGFsbyxcbiAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICBiYXNlTm9ybVg6IG5vcm1YLFxuICAgICAgYmFzZU5vcm1ZOiBub3JtWSxcbiAgICAgIGJhc2VTY2FsZSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjbGVhck1vdGlmcygpOiB2b2lkIHtcbiAgICB0aGlzLmFjdGl2ZU1vdGlmcy5mb3JFYWNoKChtKSA9PiBtLmNvbnRhaW5lci5kZXN0cm95KCkpO1xuICAgIHRoaXMuYWN0aXZlTW90aWZzLmNsZWFyKCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0QWN0aXZlTW90aWZDb3VudCgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLmFjdGl2ZU1vdGlmcy5zaXplO1xuICB9XG5cbiAgcHVibGljIG1vcnBoU2t5VGludCh0aW50SGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2t5R2xvd092ZXJsYXkpIHJldHVybjtcbiAgICB0aGlzLnNreUdsb3dPdmVybGF5LnNldEZpbGxTdHlsZSh0aW50SGV4LCAwLjE4KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5za3lHbG93T3ZlcmxheSxcbiAgICAgIGFscGhhOiAwLjM0LFxuICAgICAgZHVyYXRpb246IDM4MCxcbiAgICAgIHlveW86IHRydWUsXG4gICAgICBlYXNlOiAnU2luZS5lYXNlSW5PdXQnLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJGbG9yYWxTcGxhc2goYWNjZW50Q29sb3I6IG51bWJlciwgbW90aWZLZXk/OiBNb3RpZktleSk6IHZvaWQge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcbiAgICBjb25zdCBjeCA9IHdpZHRoICogMC41ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogd2lkdGggKiAwLjI2O1xuICAgIGNvbnN0IGN5ID0gaGVpZ2h0ICogMC4yOCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIGhlaWdodCAqIDAuMTtcblxuICAgIGNvbnN0IHNwbGFzaCA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoY3gsIGN5LCAnZmxvcmFsX2lua19zcGxhc2gnKVxuICAgICAgLnNldERlcHRoKDgpXG4gICAgICAuc2V0U2NhbGUoMC4xOClcbiAgICAgIC5zZXRBbHBoYSgwLjk1KVxuICAgICAgLnNldEFuZ2xlKFBoYXNlci5NYXRoLkJldHdlZW4oLTI1LCAyNSkpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHNwbGFzaCxcbiAgICAgIHNjYWxlOiAwLjc4LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBhbmdsZTogc3BsYXNoLmFuZ2xlICsgMjgsXG4gICAgICBkdXJhdGlvbjogODUwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gc3BsYXNoLmRlc3Ryb3koKSxcbiAgICB9KTtcblxuICAgIC8vIFJhZGlhbnQgaW5rIGRyb3BsZXQgcGFydGljbGVzXG4gICAgY29uc3QgcGFsZXR0ZSA9IFthY2NlbnRDb2xvciwgMHhmNmNmODAsIDB4ZjU5YmIwLCAweDdjZTJkMV07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNjsgaSsrKSB7XG4gICAgICBjb25zdCBhbmcgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIDE2ICsgTWF0aC5yYW5kb20oKSAqIDAuMjU7XG4gICAgICBjb25zdCBkaXN0ID0gNTUgKyBNYXRoLnJhbmRvbSgpICogOTU7XG4gICAgICBjb25zdCBkb3QgPSB0aGlzLmFkZFxuICAgICAgICAuY2lyY2xlKGN4LCBjeSwgMyArIE1hdGgucmFuZG9tKCkgKiAzLjUsIHBhbGV0dGVbaSAlIHBhbGV0dGUubGVuZ3RoXSwgMC45KVxuICAgICAgICAuc2V0RGVwdGgoOSlcbiAgICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogZG90LFxuICAgICAgICB4OiBjeCArIE1hdGguY29zKGFuZykgKiBkaXN0LFxuICAgICAgICB5OiBjeSArIE1hdGguc2luKGFuZykgKiBkaXN0LFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgc2NhbGU6IDAuMjUsXG4gICAgICAgIGR1cmF0aW9uOiA2MjAgKyBNYXRoLnJhbmRvbSgpICogMjYwLFxuICAgICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gZG90LmRlc3Ryb3koKSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGlmIChtb3RpZktleSkge1xuICAgICAgdGhpcy5hZGRPck1vcnBoTW90aWYobW90aWZLZXksICdjZW50ZXItc2t5JywgJ3NoaW1tZXInLCBhY2NlbnRDb2xvciwgZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyRm9yZ2VSZWFjdGlvbihcbiAgICBtb3RpZktleTogTW90aWZLZXksXG4gICAgem9uZTogc3RyaW5nLFxuICAgIG1vdGlvbjogTW90aWZNb3Rpb24sXG4gICAgZ2xvd0NvbG9yOiBudW1iZXIsXG4gICAgc2t5VGludDogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgY29uc3QgY3ggPSB3aWR0aCAqIDAuNTtcbiAgICBjb25zdCBjeSA9IGhlaWdodCA8IDQ2MCA/IGhlaWdodCAqIDAuMjQgOiBoZWlnaHQgKiAwLjI4O1xuXG4gICAgLy8gUHVsc2UgdGhlIGNlbnRlcnBpZWNlIGJyYXNzIGxlbnNcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5sZW5zQ2VudGVyLFxuICAgICAgc2NhbGVYOiB0aGlzLmxlbnNDZW50ZXIuc2NhbGVYICogMS4yOCxcbiAgICAgIHNjYWxlWTogdGhpcy5sZW5zQ2VudGVyLnNjYWxlWSAqIDEuMjgsXG4gICAgICBkdXJhdGlvbjogMjQwLFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgLy8gRXhwYW5kaW5nIHByaXNtIHJpbmdcbiAgICBjb25zdCByaW5nID0gdGhpcy5hZGRcbiAgICAgIC5jaXJjbGUoY3gsIGN5LCAzNiwgZ2xvd0NvbG9yLCAwLjA4KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDMsIGdsb3dDb2xvciwgMC45KVxuICAgICAgLnNldERlcHRoKDcpXG4gICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERCk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogcmluZyxcbiAgICAgIHNjYWxlOiA0LjIsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiA3ODAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiByaW5nLmRlc3Ryb3koKSxcbiAgICB9KTtcblxuICAgIHRoaXMudHJpZ2dlckZsb3JhbFNwbGFzaChnbG93Q29sb3IpO1xuICAgIHRoaXMubW9ycGhTa3lUaW50KHNreVRpbnQpO1xuICAgIHRoaXMuYWRkT3JNb3JwaE1vdGlmKG1vdGlmS2V5LCB6b25lLCBtb3Rpb24sIGdsb3dDb2xvciwgZmFsc2UpO1xuICB9XG59XG4iLCAiaW1wb3J0IHtcbiAgREVWSUNFX01FVEEsXG4gIE1JWEVSX0NPTVBBUklTT05TLFxuICBNSVhFUl9TVUJKRUNUUyxcbiAgZm9ybWF0UG9ldGljTGluZSxcbn0gZnJvbSAnLi4vZGF0YS9wb2V0cnlEYXRhJztcbmltcG9ydCB7XG4gIEZvcmdlZFBvZW0sXG4gIEZvcmdlUXVlc3QsXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBMaXRlcmFyeURldmljZSxcbiAgU3BhcmtRdWVzdGlvbixcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFdvcmtiZW5jaENhbGxiYWNrcyB7XG4gIG9uU3RhcnRGb3JnZTogKCkgPT4gdm9pZDtcbiAgb25TdGFydFNhbmRib3g6ICgpID0+IHZvaWQ7XG4gIG9uUmV0dXJuVGl0bGU6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTW9kZTogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xuICBvbkNsYXNzaWZ5OiAoZGV2aWNlOiBMaXRlcmFyeURldmljZSkgPT4gdm9pZDtcbiAgb25TdGVwU3ViamVjdDogKGRlbHRhOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uU3RlcERldmljZTogKGRlbHRhOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uU3RlcENvbXBhcmlzb246IChkZWx0YTogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkZvcmdlTGVuczogKCkgPT4gdm9pZDtcbiAgb25SYW5kb21pemVNaXhlcjogKCkgPT4gdm9pZDtcbiAgb25DbGVhclNhbmRib3g6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBXb3JrYmVuY2hVSSB7XG4gIHByaXZhdGUgcm9vdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2I6IFdvcmtiZW5jaENhbGxiYWNrcztcblxuICBwcml2YXRlIHRpdGxlT3ZlcmxheSE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpdGxlQmVzdEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxPdmVybGF5ITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxTY29yZUVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxTdHJlYWtFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsRm9yZ2VkRWwhOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIGh1ZEJhciE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGVQaWxsRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzY29yZVZhbEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RyZWFrUGlsbEVsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RyZWFrVmFsRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBoZWFydHNQaWxsRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBoZWFydHNXcmFwRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RlU3dpdGNoQnRuITogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgbXV0ZUJ0biE6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcG9lbVRvYXN0RWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVvdXQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgZG9ja0VsITogSFRNTEVsZW1lbnQ7XG5cbiAgLy8gUGhhc2UgMSBlbGVtZW50c1xuICBwcml2YXRlIGNsYXNzaWZ5U2VjdGlvbiE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNoYXJnZVBpcHNFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGlua0ZpbGxFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNjcm9sbExpbmVFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZlZWRiYWNrRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkZXZpY2VCdG5zOiBSZWNvcmQ8TGl0ZXJhcnlEZXZpY2UsIEhUTUxCdXR0b25FbGVtZW50PiA9IHt9IGFzIFJlY29yZDxcbiAgICBMaXRlcmFyeURldmljZSxcbiAgICBIVE1MQnV0dG9uRWxlbWVudFxuICA+O1xuXG4gIC8vIFBoYXNlIDIgLyBTYW5kYm94IGVsZW1lbnRzXG4gIHByaXZhdGUgbWl4ZXJTZWN0aW9uITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbWl4ZXJQaGFzZVRhZ0VsITogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcXVlc3RQaWxsRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdWJqZWN0VmFsRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkZXZpY2VWYWxFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvbXBhcmlzb25WYWxFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHByZXZpZXdMaW5lRWwhOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzYW5kYm94Q29udHJvbHNFbCE6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGpvdXJuYWxFbCE6IEhUTUxFbGVtZW50O1xuXG4gIGNvbnN0cnVjdG9yKHJvb3Q6IEhUTUxFbGVtZW50LCBjYWxsYmFja3M6IFdvcmtiZW5jaENhbGxiYWNrcykge1xuICAgIHRoaXMucm9vdCA9IHJvb3Q7XG4gICAgdGhpcy5jYiA9IGNhbGxiYWNrcztcbiAgICB0aGlzLmJ1aWxkRE9NKCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkRE9NKCk6IHZvaWQge1xuICAgIHRoaXMucm9vdC5pbm5lckhUTUwgPSBgXG4gICAgICA8aGVhZGVyIGNsYXNzPVwiaHVkLWJhciBoaWRkZW5cIiBpZD1cImh1ZC1iYXJcIj5cbiAgICAgICAgPGRpdiBjbGFzcz1cImh1ZC1ncm91cFwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJodWQtcGlsbFwiPjxzcGFuIGlkPVwiaHVkLW1vZGUtbGFiZWxcIj5MZW5zIEZvcmdlPC9zcGFuPjwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJodWQtcGlsbFwiIGlkPVwiaHVkLXNjb3JlLXBpbGxcIj5TY29yZSA8c3Ryb25nIGlkPVwiaHVkLXNjb3JlLXZhbFwiPjA8L3N0cm9uZz48L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiaHVkLXBpbGwgaGlkZGVuXCIgaWQ9XCJodWQtc3RyZWFrLXBpbGxcIj5TdHJlYWsgPHN0cm9uZyBpZD1cImh1ZC1zdHJlYWstdmFsXCI+MDwvc3Ryb25nPjwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJodWQtcGlsbFwiIGlkPVwiaHVkLWhlYXJ0cy1waWxsXCI+XG4gICAgICAgICAgICA8c3Bhbj5Jbms8L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cImluay1oZWFydHNcIiBpZD1cImh1ZC1oZWFydHMtd3JhcFwiPjwvc3Bhbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJodWQtZ3JvdXBcIj5cbiAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImh1ZC1idG5cIiBpZD1cImJ0bi1tb2RlLXN3aXRjaFwiPlNhbmRib3g8L2J1dHRvbj5cbiAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImh1ZC1idG5cIiBpZD1cImJ0bi1tdXRlXCIgYXJpYS1sYWJlbD1cIlRvZ2dsZSBBdWRpb1wiPlNvdW5kIE9uPC9idXR0b24+XG4gICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJodWQtYnRuXCIgaWQ9XCJidG4taG9tZVwiPlRpdGxlPC9idXR0b24+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9oZWFkZXI+XG5cbiAgICAgIDxkaXYgY2xhc3M9XCJwb2VtLXRvYXN0XCIgaWQ9XCJwb2VtLXRvYXN0XCIgYXJpYS1saXZlPVwicG9saXRlXCI+PC9kaXY+XG5cbiAgICAgIDxzZWN0aW9uIGNsYXNzPVwid29ya2JlbmNoLWRvY2sgaGlkZGVuXCIgaWQ9XCJ3b3JrYmVuY2gtZG9ja1wiPlxuICAgICAgICA8IS0tIFBoYXNlIDE6IENsYXNzaWZ5IHRoZSBTcGFyayAtLT5cbiAgICAgICAgPGRpdiBpZD1cImNsYXNzaWZ5LXNlY3Rpb25cIj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3BhcmstaGVhZGVyXCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInBoYXNlLXRhZ1wiPlBoYXNlIDEgXHUwMEI3IENsYXNzaWZ5IHRoZSBTcGFyazwvc3Bhbj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJjaGFyZ2UtdHJhY2tcIj5cbiAgICAgICAgICAgICAgPHNwYW4+Rm9yZ2UgQ2hhcmdlPC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBpZD1cImNoYXJnZS1waXBzXCI+PC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImluay10aW1lci13cmFwXCIgYXJpYS1sYWJlbD1cIkluayBmYWRlIHRpbWVyXCI+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwiaW5rLXRpbWVyLWZpbGxcIiBpZD1cImluay10aW1lci1maWxsXCI+PC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInBhcmNobWVudC1zY3JvbGxcIj5cbiAgICAgICAgICAgIDxwIGNsYXNzPVwic2Nyb2xsLWxpbmVcIiBpZD1cInNjcm9sbC1saW5lXCI+Li4uPC9wPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJmZWVkYmFjay1iYW5uZXIgbmV1dHJhbFwiIGlkPVwiZmVlZGJhY2stYmFubmVyXCI+XG4gICAgICAgICAgICBDaG9vc2UgdGhlIGxpdGVyYXJ5IGRldmljZSBiZWZvcmUgdGhlIGluayBmYWRlcyFcbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwiZGV2aWNlLWJ0bi1yb3dcIj5cbiAgICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwiZGV2aWNlLWJ0biBzaW1pbGVcIiBkYXRhLWRldmljZT1cInNpbWlsZVwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImRldi10aXRsZVwiPlNpbWlsZTwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJkZXYtc3ViXCI+bGlrZSAvIGFzPC9zcGFuPlxuICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImRldmljZS1idG4gbWV0YXBob3JcIiBkYXRhLWRldmljZT1cIm1ldGFwaG9yXCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZGV2LXRpdGxlXCI+TWV0YXBob3I8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZGV2LXN1YlwiPmlzIC8gYXJlPC9zcGFuPlxuICAgICAgICAgICAgPC9idXR0b24+XG4gICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImRldmljZS1idG4gcGVyc29uaWZpY2F0aW9uXCIgZGF0YS1kZXZpY2U9XCJwZXJzb25pZmljYXRpb25cIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJkZXYtdGl0bGVcIj5QZXJzb25pZmljYXRpb248L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiZGV2LXN1YlwiPmh1bWFuIGFjdGlvbjwvc3Bhbj5cbiAgICAgICAgICAgIDwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cblxuICAgICAgICA8IS0tIFBoYXNlIDIgLyBTYW5kYm94OiBMYWIgTWl4ZXIgTGVucyBGb3JnZSAtLT5cbiAgICAgICAgPGRpdiBpZD1cIm1peGVyLXNlY3Rpb25cIiBjbGFzcz1cImhpZGRlblwiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJtaXhlci10b3Atcm93XCI+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInBoYXNlLXRhZ1wiIGlkPVwibWl4ZXItcGhhc2UtdGFnXCI+UGhhc2UgMiBcdTAwQjcgRm9yZ2UgdGhlIExlbnM8L3NwYW4+XG4gICAgICAgICAgICA8c3BhbiBjbGFzcz1cInF1ZXN0LXBpbGxcIiBpZD1cInF1ZXN0LXBpbGxcIj5NaXggYSBzdWJqZWN0LCBkZXZpY2UgJmFtcDsgaW1hZ2UhPC9zcGFuPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cIm1peGVyLWFjdGlvbnMgaGlkZGVuXCIgaWQ9XCJzYW5kYm94LWNvbnRyb2xzXCI+XG4gICAgICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwiYnRuLW1pbmlcIiBpZD1cImJ0bi1tdXNlXCI+TXVzZSBTcGFyazwvYnV0dG9uPlxuICAgICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cImJ0bi1taW5pXCIgaWQ9XCJidG4tY2xlYXItc2t5XCI+Q2xlYXIgU2t5PC9idXR0b24+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWl4ZXItc2xvdHNcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtaXhlci1zbG90XCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2xvdC1sYWJlbFwiPlN1YmplY3Q8L3NwYW4+XG4gICAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJzbG90LXN0ZXBwZXJcIj5cbiAgICAgICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cInN0ZXAtYnRuXCIgaWQ9XCJzdWJqLXByZXZcIiBhcmlhLWxhYmVsPVwiUHJldmlvdXMgc3ViamVjdFwiPiYjODI0OTs8L2J1dHRvbj5cbiAgICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cInNsb3QtdmFsdWVcIiBpZD1cInN1YmotdmFsXCI+VGhlIE1vb248L3NwYW4+XG4gICAgICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJzdGVwLWJ0blwiIGlkPVwic3Viai1uZXh0XCIgYXJpYS1sYWJlbD1cIk5leHQgc3ViamVjdFwiPiYjODI1MDs8L2J1dHRvbj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtaXhlci1zbG90XCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2xvdC1sYWJlbFwiPkRldmljZSBMZW5zPC9zcGFuPlxuICAgICAgICAgICAgICA8ZGl2IGNsYXNzPVwic2xvdC1zdGVwcGVyXCI+XG4gICAgICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJzdGVwLWJ0blwiIGlkPVwiZGV2LXByZXZcIiBhcmlhLWxhYmVsPVwiUHJldmlvdXMgZGV2aWNlXCI+JiM4MjQ5OzwvYnV0dG9uPlxuICAgICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2xvdC12YWx1ZVwiIGlkPVwiZGV2LXZhbFwiPlNpbWlsZTwvc3Bhbj5cbiAgICAgICAgICAgICAgICA8YnV0dG9uIHR5cGU9XCJidXR0b25cIiBjbGFzcz1cInN0ZXAtYnRuXCIgaWQ9XCJkZXYtbmV4dFwiIGFyaWEtbGFiZWw9XCJOZXh0IGRldmljZVwiPiYjODI1MDs8L2J1dHRvbj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtaXhlci1zbG90XCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic2xvdC1sYWJlbFwiPkV2b2NhdGl2ZSBJbWFnZTwvc3Bhbj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInNsb3Qtc3RlcHBlclwiPlxuICAgICAgICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwic3RlcC1idG5cIiBpZD1cImNtcC1wcmV2XCIgYXJpYS1sYWJlbD1cIlByZXZpb3VzIGNvbXBhcmlzb25cIj4mIzgyNDk7PC9idXR0b24+XG4gICAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzbG90LXZhbHVlXCIgaWQ9XCJjbXAtdmFsXCI+Z2xvd3MgbGlrZSBhIHNpbHZlciBjb2luPC9zcGFuPlxuICAgICAgICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwic3RlcC1idG5cIiBpZD1cImNtcC1uZXh0XCIgYXJpYS1sYWJlbD1cIk5leHQgY29tcGFyaXNvblwiPiYjODI1MDs8L2J1dHRvbj5cbiAgICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwibWl4ZXItcHJldmlldy1yb3dcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJtaXhlci1wcmV2aWV3LXRleHRcIiBpZD1cInByZXZpZXctbGluZVwiPlRoZSBNb29uIGdsb3dzIGxpa2UgYSBzaWx2ZXIgY29pbi48L2Rpdj5cbiAgICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwiYnRuLWZvcmdlXCIgaWQ9XCJidG4tZm9yZ2UtbGVuc1wiPkZvcmdlIExlbnM8L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic2FuZGJveC1qb3VybmFsIGhpZGRlblwiIGlkPVwic2FuZGJveC1qb3VybmFsXCI+PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9zZWN0aW9uPlxuXG4gICAgICA8IS0tIFRpdGxlIE92ZXJsYXkgLS0+XG4gICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtb3ZlcmxheVwiIGlkPVwidGl0bGUtb3ZlcmxheVwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtY2FyZFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwidGl0bGUtZXllYnJvd1wiPkVuY2hhbnRlZCBQb2V0cnkgV29ya3Nob3A8L3NwYW4+XG4gICAgICAgICAgPGgxIGNsYXNzPVwidGl0bGUtaGVhZGluZ1wiPlBvZXQncyBMZW5zIEZvcmdlPC9oMT5cbiAgICAgICAgICA8cCBjbGFzcz1cInRpdGxlLXN1YnRpdGxlXCI+XG4gICAgICAgICAgICBDbGFzc2lmeSBmaWd1cmF0aXZlIHNwYXJrcyBiZWZvcmUgdGhlIGluayBmYWRlcywgdGhlbiBibGVuZCB2aXZpZCBzdWJqZWN0cyBhbmQgY29tcGFyaXNvbnMgdG8gcGFpbnQgdGhlIHR3aWxpZ2h0IHNreSBhbGl2ZS5cbiAgICAgICAgICA8L3A+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cImRldmljZS1sZWdlbmRcIj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJsZWdlbmQtY2hpcCBzaW1pbGVcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJjaGlwLW5hbWVcIj5TaW1pbGU8L3NwYW4+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY2hpcC1oaW50XCI+Q29tcGFyZXMgd2l0aCBcImxpa2VcIiBvciBcImFzXCI8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICAgIDxkaXYgY2xhc3M9XCJsZWdlbmQtY2hpcCBtZXRhcGhvclwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImNoaXAtbmFtZVwiPk1ldGFwaG9yPC9zcGFuPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImNoaXAtaGludFwiPlNheXMgaXQgSVMgYW5vdGhlciB0aGluZzwvc3Bhbj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cImxlZ2VuZC1jaGlwIHBlcnNvbmlmaWNhdGlvblwiPlxuICAgICAgICAgICAgICA8c3BhbiBjbGFzcz1cImNoaXAtbmFtZVwiPlBlcnNvbmlmaWNhdGlvbjwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJjaGlwLWhpbnRcIj5HaXZlcyBodW1hbiBhY3Rpb25zPC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgPGRpdiBjbGFzcz1cInRpdGxlLWFjdGlvbnNcIj5cbiAgICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwiYnRuLXByaW1hcnlcIiBpZD1cImJ0bi1wbGF5LWZvcmdlXCI+UGxheSBGb3JnZTwvYnV0dG9uPlxuICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJidG4tc2Vjb25kYXJ5XCIgaWQ9XCJidG4tcGxheS1zYW5kYm94XCI+U2FuZGJveCBTdHVkaW88L2J1dHRvbj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtYmVzdCBoaWRkZW5cIiBpZD1cInRpdGxlLWJlc3RcIj5CZXN0IEZvcmdlIFNjb3JlOiAwPC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgPC9kaXY+XG5cbiAgICAgIDwhLS0gR2FtZSBPdmVyIE1vZGFsIC0tPlxuICAgICAgPGRpdiBjbGFzcz1cIm1vZGFsLW92ZXJsYXkgaGlkZGVuXCIgaWQ9XCJnYW1lb3Zlci1tb2RhbFwiPlxuICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtY2FyZFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwidGl0bGUtZXllYnJvd1wiPklua3dlbGwgUmVzdG9yZWQ8L3NwYW4+XG4gICAgICAgICAgPGgyIGNsYXNzPVwidGl0bGUtaGVhZGluZ1wiIHN0eWxlPVwiZm9udC1zaXplOiBjbGFtcCgyOHB4LCA0LjR2dywgNDBweCk7XCI+RXZlbmluZyBBbnRob2xvZ3kgQ29tcGxldGU8L2gyPlxuICAgICAgICAgIDxwIGNsYXNzPVwidGl0bGUtc3VidGl0bGVcIj5cbiAgICAgICAgICAgIFlvdXIgZmlndXJhdGl2ZSBsZW5zZXMgaWxsdW1pbmF0ZWQgdGhlIHN0b3J5Ym9vayBza3khIFJlYWR5IHRvIGZvcmdlIG1vcmUgdmVyc2VzP1xuICAgICAgICAgIDwvcD5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwic3VtbWFyeS1zdGF0c1wiPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtYm94XCI+XG4gICAgICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3RhdC1udW1cIiBpZD1cIm1vZGFsLXNjb3JlXCI+MDwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGF0LWxibFwiPlNjb3JlPC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1ib3hcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGF0LW51bVwiIGlkPVwibW9kYWwtc3RyZWFrXCI+MDwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGF0LWxibFwiPkJlc3QgU3RyZWFrPC9zcGFuPlxuICAgICAgICAgICAgPC9kaXY+XG4gICAgICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1ib3hcIj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGF0LW51bVwiIGlkPVwibW9kYWwtZm9yZ2VkXCI+MDwvc3Bhbj5cbiAgICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJzdGF0LWxibFwiPkxlbnNlcyBGb3JnZWQ8L3NwYW4+XG4gICAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGl0bGUtYWN0aW9uc1wiPlxuICAgICAgICAgICAgPGJ1dHRvbiB0eXBlPVwiYnV0dG9uXCIgY2xhc3M9XCJidG4tcHJpbWFyeVwiIGlkPVwiYnRuLXJldHJ5LWZvcmdlXCI+Rm9yZ2UgQWdhaW48L2J1dHRvbj5cbiAgICAgICAgICAgIDxidXR0b24gdHlwZT1cImJ1dHRvblwiIGNsYXNzPVwiYnRuLXNlY29uZGFyeVwiIGlkPVwiYnRuLW1vZGFsLXNhbmRib3hcIj5TYW5kYm94IFN0dWRpbzwvYnV0dG9uPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICA8L2Rpdj5cbiAgICAgIDwvZGl2PlxuICAgIGA7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IHRoaXMucSgnI3RpdGxlLW92ZXJsYXknKTtcbiAgICB0aGlzLnRpdGxlQmVzdEVsID0gdGhpcy5xKCcjdGl0bGUtYmVzdCcpO1xuICAgIHRoaXMubW9kYWxPdmVybGF5ID0gdGhpcy5xKCcjZ2FtZW92ZXItbW9kYWwnKTtcbiAgICB0aGlzLm1vZGFsU2NvcmVFbCA9IHRoaXMucSgnI21vZGFsLXNjb3JlJyk7XG4gICAgdGhpcy5tb2RhbFN0cmVha0VsID0gdGhpcy5xKCcjbW9kYWwtc3RyZWFrJyk7XG4gICAgdGhpcy5tb2RhbEZvcmdlZEVsID0gdGhpcy5xKCcjbW9kYWwtZm9yZ2VkJyk7XG5cbiAgICB0aGlzLmh1ZEJhciA9IHRoaXMucSgnI2h1ZC1iYXInKTtcbiAgICB0aGlzLm1vZGVQaWxsRWwgPSB0aGlzLnEoJyNodWQtbW9kZS1sYWJlbCcpO1xuICAgIHRoaXMuc2NvcmVWYWxFbCA9IHRoaXMucSgnI2h1ZC1zY29yZS12YWwnKTtcbiAgICB0aGlzLnN0cmVha1BpbGxFbCA9IHRoaXMucSgnI2h1ZC1zdHJlYWstcGlsbCcpO1xuICAgIHRoaXMuc3RyZWFrVmFsRWwgPSB0aGlzLnEoJyNodWQtc3RyZWFrLXZhbCcpO1xuICAgIHRoaXMuaGVhcnRzUGlsbEVsID0gdGhpcy5xKCcjaHVkLWhlYXJ0cy1waWxsJyk7XG4gICAgdGhpcy5oZWFydHNXcmFwRWwgPSB0aGlzLnEoJyNodWQtaGVhcnRzLXdyYXAnKTtcbiAgICB0aGlzLm1vZGVTd2l0Y2hCdG4gPSB0aGlzLnEoJyNidG4tbW9kZS1zd2l0Y2gnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLm11dGVCdG4gPSB0aGlzLnEoJyNidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5wb2VtVG9hc3RFbCA9IHRoaXMucSgnI3BvZW0tdG9hc3QnKTtcbiAgICB0aGlzLmRvY2tFbCA9IHRoaXMucSgnI3dvcmtiZW5jaC1kb2NrJyk7XG5cbiAgICB0aGlzLmNsYXNzaWZ5U2VjdGlvbiA9IHRoaXMucSgnI2NsYXNzaWZ5LXNlY3Rpb24nKTtcbiAgICB0aGlzLmNoYXJnZVBpcHNFbCA9IHRoaXMucSgnI2NoYXJnZS1waXBzJyk7XG4gICAgdGhpcy5pbmtGaWxsRWwgPSB0aGlzLnEoJyNpbmstdGltZXItZmlsbCcpO1xuICAgIHRoaXMuc2Nyb2xsTGluZUVsID0gdGhpcy5xKCcjc2Nyb2xsLWxpbmUnKTtcbiAgICB0aGlzLmZlZWRiYWNrRWwgPSB0aGlzLnEoJyNmZWVkYmFjay1iYW5uZXInKTtcblxuICAgIChbJ3NpbWlsZScsICdtZXRhcGhvcicsICdwZXJzb25pZmljYXRpb24nXSBhcyBMaXRlcmFyeURldmljZVtdKS5mb3JFYWNoKChkZXYpID0+IHtcbiAgICAgIGNvbnN0IGJ0biA9IHRoaXMucm9vdC5xdWVyeVNlbGVjdG9yKGBidXR0b25bZGF0YS1kZXZpY2U9XCIke2Rldn1cIl1gKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICAgIHRoaXMuZGV2aWNlQnRuc1tkZXZdID0gYnRuO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbkNsYXNzaWZ5KGRldikpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5taXhlclNlY3Rpb24gPSB0aGlzLnEoJyNtaXhlci1zZWN0aW9uJyk7XG4gICAgdGhpcy5taXhlclBoYXNlVGFnRWwgPSB0aGlzLnEoJyNtaXhlci1waGFzZS10YWcnKTtcbiAgICB0aGlzLnF1ZXN0UGlsbEVsID0gdGhpcy5xKCcjcXVlc3QtcGlsbCcpO1xuICAgIHRoaXMuc3ViamVjdFZhbEVsID0gdGhpcy5xKCcjc3Viai12YWwnKTtcbiAgICB0aGlzLmRldmljZVZhbEVsID0gdGhpcy5xKCcjZGV2LXZhbCcpO1xuICAgIHRoaXMuY29tcGFyaXNvblZhbEVsID0gdGhpcy5xKCcjY21wLXZhbCcpO1xuICAgIHRoaXMucHJldmlld0xpbmVFbCA9IHRoaXMucSgnI3ByZXZpZXctbGluZScpO1xuICAgIHRoaXMuc2FuZGJveENvbnRyb2xzRWwgPSB0aGlzLnEoJyNzYW5kYm94LWNvbnRyb2xzJyk7XG4gICAgdGhpcy5qb3VybmFsRWwgPSB0aGlzLnEoJyNzYW5kYm94LWpvdXJuYWwnKTtcblxuICAgIHRoaXMucSgnI2J0bi1wbGF5LWZvcmdlJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uU3RhcnRGb3JnZSgpKTtcbiAgICB0aGlzLnEoJyNidG4tcGxheS1zYW5kYm94JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uU3RhcnRTYW5kYm94KCkpO1xuICAgIHRoaXMucSgnI2J0bi1yZXRyeS1mb3JnZScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblN0YXJ0Rm9yZ2UoKSk7XG4gICAgdGhpcy5xKCcjYnRuLW1vZGFsLXNhbmRib3gnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25TdGFydFNhbmRib3goKSk7XG4gICAgdGhpcy5xKCcjYnRuLWhvbWUnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25SZXR1cm5UaXRsZSgpKTtcbiAgICB0aGlzLm1vZGVTd2l0Y2hCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uVG9nZ2xlTW9kZSgpKTtcbiAgICB0aGlzLm11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uVG9nZ2xlTXV0ZSgpKTtcblxuICAgIHRoaXMucSgnI3N1YmotcHJldicpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vblN0ZXBTdWJqZWN0KC0xKSk7XG4gICAgdGhpcy5xKCcjc3Viai1uZXh0JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uU3RlcFN1YmplY3QoMSkpO1xuICAgIHRoaXMucSgnI2Rldi1wcmV2JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uU3RlcERldmljZSgtMSkpO1xuICAgIHRoaXMucSgnI2Rldi1uZXh0JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uU3RlcERldmljZSgxKSk7XG4gICAgdGhpcy5xKCcjY21wLXByZXYnKS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25TdGVwQ29tcGFyaXNvbigtMSkpO1xuICAgIHRoaXMucSgnI2NtcC1uZXh0JykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uU3RlcENvbXBhcmlzb24oMSkpO1xuICAgIHRoaXMucSgnI2J0bi1mb3JnZS1sZW5zJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uRm9yZ2VMZW5zKCkpO1xuICAgIHRoaXMucSgnI2J0bi1tdXNlJykuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uUmFuZG9taXplTWl4ZXIoKSk7XG4gICAgdGhpcy5xKCcjYnRuLWNsZWFyLXNreScpLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbkNsZWFyU2FuZGJveCgpKTtcbiAgfVxuXG4gIHByaXZhdGUgcShzZWxlY3Rvcjogc3RyaW5nKTogSFRNTEVsZW1lbnQge1xuICAgIGNvbnN0IGVsID0gdGhpcy5yb290LnF1ZXJ5U2VsZWN0b3Ioc2VsZWN0b3IpO1xuICAgIGlmICghZWwpIHRocm93IG5ldyBFcnJvcihgTWlzc2luZyBVSSBlbGVtZW50OiAke3NlbGVjdG9yfWApO1xuICAgIHJldHVybiBlbCBhcyBIVE1MRWxlbWVudDtcbiAgfVxuXG4gIHB1YmxpYyBzeW5jU3RhdGUoXG4gICAgc3RhdGU6IEdhbWVTdGF0ZVNuYXBzaG90LFxuICAgIGN1cnJlbnRTcGFyazogU3BhcmtRdWVzdGlvbiB8IG51bGwsXG4gICAgZmVlZGJhY2s6IHsgdGV4dDogc3RyaW5nOyB0b25lOiAnbmV1dHJhbCcgfCAnY29ycmVjdCcgfCAnZ2VudGxlJzsgcmV2ZWFsQ2x1ZTogYm9vbGVhbiB9LFxuICAgIG1peGVyOiB7XG4gICAgICBzdWJqZWN0SW5kZXg6IG51bWJlcjtcbiAgICAgIGRldmljZTogTGl0ZXJhcnlEZXZpY2U7XG4gICAgICBjb21wYXJpc29uSW5kZXg6IG51bWJlcjtcbiAgICAgIHF1ZXN0OiBGb3JnZVF1ZXN0IHwgbnVsbDtcbiAgICAgIGpvdXJuYWw6IEZvcmdlZFBvZW1bXTtcbiAgICB9LFxuICAgIGJ1dHRvbnNMb2NrZWQ6IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIC8vIFNjcmVlbiB2aXNpYmlsaXR5XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc3RhdGUuc2NyZWVuICE9PSAndGl0bGUnKTtcbiAgICB0aGlzLm1vZGFsT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzdGF0ZS5zY3JlZW4gIT09ICdnYW1lb3ZlcicpO1xuICAgIHRoaXMuaHVkQmFyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKTtcbiAgICB0aGlzLmRvY2tFbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzdGF0ZS5zY3JlZW4gIT09ICdwbGF5aW5nJyk7XG5cbiAgICBpZiAoc3RhdGUuYmVzdFNjb3JlID4gMCkge1xuICAgICAgdGhpcy50aXRsZUJlc3RFbC50ZXh0Q29udGVudCA9IGBCZXN0IEZvcmdlIFNjb3JlOiAke3N0YXRlLmJlc3RTY29yZX1gO1xuICAgICAgdGhpcy50aXRsZUJlc3RFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICBpZiAoc3RhdGUuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICB0aGlzLm1vZGFsU2NvcmVFbC50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0ZS5zY29yZSk7XG4gICAgICB0aGlzLm1vZGFsU3RyZWFrRWwudGV4dENvbnRlbnQgPSBTdHJpbmcoc3RhdGUuYmVzdFN0cmVhayk7XG4gICAgICB0aGlzLm1vZGFsRm9yZ2VkRWwudGV4dENvbnRlbnQgPSBTdHJpbmcoc3RhdGUuZm9yZ2VkQ291bnQpO1xuICAgIH1cblxuICAgIC8vIEhVRFxuICAgIGNvbnN0IGlzU2FuZGJveCA9IHN0YXRlLm1vZGUgPT09ICdzYW5kYm94JztcbiAgICB0aGlzLm1vZGVQaWxsRWwudGV4dENvbnRlbnQgPSBpc1NhbmRib3ggPyAnU2FuZGJveCBTdHVkaW8nIDogJ0xlbnMgRm9yZ2UnO1xuICAgIHRoaXMuc2NvcmVWYWxFbC50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0ZS5zY29yZSk7XG4gICAgdGhpcy5xKCcjaHVkLXNjb3JlLXBpbGwnKS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBpc1NhbmRib3gpO1xuICAgIHRoaXMuaGVhcnRzUGlsbEVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzU2FuZGJveCk7XG5cbiAgICBpZiAoIWlzU2FuZGJveCAmJiBzdGF0ZS5zdHJlYWsgPj0gMikge1xuICAgICAgdGhpcy5zdHJlYWtWYWxFbC50ZXh0Q29udGVudCA9IGAke3N0YXRlLnN0cmVha314YDtcbiAgICAgIHRoaXMuc3RyZWFrUGlsbEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0cmVha1BpbGxFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICB0aGlzLm1vZGVTd2l0Y2hCdG4udGV4dENvbnRlbnQgPSBpc1NhbmRib3ggPyAnUGxheSBGb3JnZScgOiAnU2FuZGJveCc7XG4gICAgdGhpcy5tdXRlQnRuLnRleHRDb250ZW50ID0gc3RhdGUubXV0ZWQgPyAnTXV0ZWQnIDogJ1NvdW5kIE9uJztcblxuICAgIC8vIElua3dlbGwgaGVhcnRzXG4gICAgbGV0IGhlYXJ0c0h0bWwgPSAnJztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0YXRlLm1heExpdmVzOyBpKyspIHtcbiAgICAgIGhlYXJ0c0h0bWwgKz0gYDxzcGFuIGNsYXNzPVwiaW5rLWRyb3Ake2kgPj0gc3RhdGUubGl2ZXMgPyAnIHNwZW50JyA6ICcnfVwiPjwvc3Bhbj5gO1xuICAgIH1cbiAgICB0aGlzLmhlYXJ0c1dyYXBFbC5pbm5lckhUTUwgPSBoZWFydHNIdG1sO1xuXG4gICAgaWYgKHN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBjb25zdCBzaG93TWl4ZXIgPSBpc1NhbmRib3ggfHwgc3RhdGUucGhhc2UgPT09ICdtaXhlcic7XG4gICAgdGhpcy5jbGFzc2lmeVNlY3Rpb24uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2hvd01peGVyKTtcbiAgICB0aGlzLm1peGVyU2VjdGlvbi5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhc2hvd01peGVyKTtcblxuICAgIGlmICghc2hvd01peGVyICYmIGN1cnJlbnRTcGFyaykge1xuICAgICAgLy8gQ2hhcmdlIHBpcHNcbiAgICAgIGxldCBwaXBzSHRtbCA9ICcnO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGF0ZS5jaGFyZ2VOZWVkZWQ7IGkrKykge1xuICAgICAgICBwaXBzSHRtbCArPSBgPHNwYW4gY2xhc3M9XCJjaGFyZ2UtcGlwJHtpIDwgc3RhdGUuY2hhcmdlID8gJyBmaWxsZWQnIDogJyd9XCI+PC9zcGFuPmA7XG4gICAgICB9XG4gICAgICB0aGlzLmNoYXJnZVBpcHNFbC5pbm5lckhUTUwgPSBwaXBzSHRtbDtcblxuICAgICAgLy8gSW5rIHRpbWVyIGZpbGxcbiAgICAgIGNvbnN0IHBjdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgKHN0YXRlLmlua1RpbWVyIC8gc3RhdGUuaW5rRHVyYXRpb24pICogMTAwKSk7XG4gICAgICB0aGlzLmlua0ZpbGxFbC5zdHlsZS53aWR0aCA9IGAke3BjdC50b0ZpeGVkKDEpfSVgO1xuXG4gICAgICAvLyBIaWdobGlnaHQgY2x1ZSBpZiByZXZlYWxlZFxuICAgICAgaWYgKGZlZWRiYWNrLnJldmVhbENsdWUgJiYgY3VycmVudFNwYXJrLmNsdWVQaHJhc2UpIHtcbiAgICAgICAgY29uc3QgaWR4ID0gY3VycmVudFNwYXJrLnRleHRcbiAgICAgICAgICAudG9Mb3dlckNhc2UoKVxuICAgICAgICAgIC5pbmRleE9mKGN1cnJlbnRTcGFyay5jbHVlUGhyYXNlLnRvTG93ZXJDYXNlKCkpO1xuICAgICAgICBpZiAoaWR4ID49IDApIHtcbiAgICAgICAgICBjb25zdCBiZWZvcmUgPSBjdXJyZW50U3BhcmsudGV4dC5zbGljZSgwLCBpZHgpO1xuICAgICAgICAgIGNvbnN0IG1hdGNoID0gY3VycmVudFNwYXJrLnRleHQuc2xpY2UoaWR4LCBpZHggKyBjdXJyZW50U3BhcmsuY2x1ZVBocmFzZS5sZW5ndGgpO1xuICAgICAgICAgIGNvbnN0IGFmdGVyID0gY3VycmVudFNwYXJrLnRleHQuc2xpY2UoaWR4ICsgY3VycmVudFNwYXJrLmNsdWVQaHJhc2UubGVuZ3RoKTtcbiAgICAgICAgICB0aGlzLnNjcm9sbExpbmVFbC5pbm5lckhUTUwgPSBgJHt0aGlzLmVzY2FwZUh0bWwoYmVmb3JlKX08bWFyayBjbGFzcz1cImNsdWUtaGxcIj4ke3RoaXMuZXNjYXBlSHRtbChtYXRjaCl9PC9tYXJrPiR7dGhpcy5lc2NhcGVIdG1sKGFmdGVyKX1gO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc2Nyb2xsTGluZUVsLnRleHRDb250ZW50ID0gY3VycmVudFNwYXJrLnRleHQ7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc2Nyb2xsTGluZUVsLnRleHRDb250ZW50ID0gY3VycmVudFNwYXJrLnRleHQ7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuZmVlZGJhY2tFbC50ZXh0Q29udGVudCA9IGZlZWRiYWNrLnRleHQ7XG4gICAgICB0aGlzLmZlZWRiYWNrRWwuY2xhc3NOYW1lID0gYGZlZWRiYWNrLWJhbm5lciAke2ZlZWRiYWNrLnRvbmV9YDtcblxuICAgICAgKFsnc2ltaWxlJywgJ21ldGFwaG9yJywgJ3BlcnNvbmlmaWNhdGlvbiddIGFzIExpdGVyYXJ5RGV2aWNlW10pLmZvckVhY2goKGRldikgPT4ge1xuICAgICAgICB0aGlzLmRldmljZUJ0bnNbZGV2XS5kaXNhYmxlZCA9IGJ1dHRvbnNMb2NrZWQ7XG4gICAgICB9KTtcbiAgICB9IGVsc2UgaWYgKHNob3dNaXhlcikge1xuICAgICAgdGhpcy5taXhlclBoYXNlVGFnRWwudGV4dENvbnRlbnQgPSBpc1NhbmRib3hcbiAgICAgICAgPyAnU2FuZGJveCBTdHVkaW8gXHUwMEI3IE1peCAmIExheWVyIExpdmluZyBJbWFnZXJ5J1xuICAgICAgICA6ICdQaGFzZSAyIFx1MDBCNyBGb3JnZSB0aGUgTGlnaHQtTGVucyc7XG5cbiAgICAgIGlmIChpc1NhbmRib3gpIHtcbiAgICAgICAgdGhpcy5xdWVzdFBpbGxFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgdGhpcy5zYW5kYm94Q29udHJvbHNFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc2FuZGJveENvbnRyb2xzRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgIGlmIChtaXhlci5xdWVzdCkge1xuICAgICAgICAgIHRoaXMucXVlc3RQaWxsRWwudGV4dENvbnRlbnQgPSBtaXhlci5xdWVzdC5sYWJlbDtcbiAgICAgICAgICB0aGlzLnF1ZXN0UGlsbEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMucXVlc3RQaWxsRWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgY29uc3Qgc3ViamVjdCA9IE1JWEVSX1NVQkpFQ1RTW21peGVyLnN1YmplY3RJbmRleF07XG4gICAgICBjb25zdCBtYXRjaGluZ0NvbXBhcmlzb25zID0gTUlYRVJfQ09NUEFSSVNPTlMuZmlsdGVyKChjKSA9PiBjLmRldmljZSA9PT0gbWl4ZXIuZGV2aWNlKTtcbiAgICAgIGNvbnN0IGNvbXBhcmlzb24gPVxuICAgICAgICBtYXRjaGluZ0NvbXBhcmlzb25zW21peGVyLmNvbXBhcmlzb25JbmRleCAlIG1hdGNoaW5nQ29tcGFyaXNvbnMubGVuZ3RoXTtcblxuICAgICAgdGhpcy5zdWJqZWN0VmFsRWwudGV4dENvbnRlbnQgPSBzdWJqZWN0LmxhYmVsO1xuICAgICAgdGhpcy5kZXZpY2VWYWxFbC50ZXh0Q29udGVudCA9IERFVklDRV9NRVRBW21peGVyLmRldmljZV0ubGFiZWw7XG4gICAgICB0aGlzLmRldmljZVZhbEVsLnN0eWxlLmNvbG9yID0gREVWSUNFX01FVEFbbWl4ZXIuZGV2aWNlXS5iYWRnZUNvbG9yO1xuICAgICAgdGhpcy5jb21wYXJpc29uVmFsRWwudGV4dENvbnRlbnQgPSBjb21wYXJpc29uLnBocmFzZTtcbiAgICAgIHRoaXMucHJldmlld0xpbmVFbC50ZXh0Q29udGVudCA9IGZvcm1hdFBvZXRpY0xpbmUoc3ViamVjdCwgY29tcGFyaXNvbik7XG5cbiAgICAgIGlmIChpc1NhbmRib3ggJiYgbWl4ZXIuam91cm5hbC5sZW5ndGggPiAwKSB7XG4gICAgICAgIHRoaXMuam91cm5hbEVsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgICB0aGlzLmpvdXJuYWxFbC5pbm5lckhUTUwgPSBtaXhlci5qb3VybmFsXG4gICAgICAgICAgLnNsaWNlKDAsIDYpXG4gICAgICAgICAgLm1hcCgocCkgPT4gYDxzcGFuIGNsYXNzPVwiam91cm5hbC1jaGlwXCI+JHt0aGlzLmVzY2FwZUh0bWwocC5saW5lKX08L3NwYW4+YClcbiAgICAgICAgICAuam9pbignJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmpvdXJuYWxFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2hvd1BvZW1Ub2FzdCh0ZXh0OiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnBvZW1Ub2FzdEVsLnRleHRDb250ZW50ID0gdGV4dDtcbiAgICB0aGlzLnBvZW1Ub2FzdEVsLmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICBpZiAodGhpcy50b2FzdFRpbWVvdXQgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVvdXQpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0VGltZW91dCA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMucG9lbVRvYXN0RWwuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgICAgdGhpcy50b2FzdFRpbWVvdXQgPSBudWxsO1xuICAgIH0sIDMyMDApO1xuICB9XG5cbiAgcHJpdmF0ZSBlc2NhcGVIdG1sKHN0cjogc3RyaW5nKTogc3RyaW5nIHtcbiAgICByZXR1cm4gc3RyXG4gICAgICAucmVwbGFjZSgvJi9nLCAnJmFtcDsnKVxuICAgICAgLnJlcGxhY2UoLzwvZywgJyZsdDsnKVxuICAgICAgLnJlcGxhY2UoLz4vZywgJyZndDsnKVxuICAgICAgLnJlcGxhY2UoL1wiL2csICcmcXVvdDsnKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQUEsUUFDQSxDQUFDLFFBQVE7QUFDUCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixtQkFBTyxHQUFHO0FBQUEsVUFDWjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDSixDQUFDO0FBQUEsRUFDSDtBQUVBLFdBQVMsaUJBQW9CLEtBQWEsY0FBb0I7QUFDNUQsUUFBSTtBQUNGLFlBQU0sTUFBTSxXQUFXLGNBQWMsUUFBUSxHQUFHO0FBQ2hELFVBQUksUUFBUSxRQUFRLFFBQVEsT0FBVyxRQUFPO0FBQzlDLGFBQU8sS0FBSyxNQUFNLEdBQUc7QUFBQSxJQUN2QixRQUFRO0FBQ04sYUFBTztBQUFBLElBQ1Q7QUFBQSxFQUNGO0FBRUEsV0FBUyxrQkFBa0IsS0FBYSxPQUFzQjtBQUM1RCxRQUFJO0FBQ0YsVUFBSSxVQUFVLFFBQVc7QUFDdkIsbUJBQVcsY0FBYyxXQUFXLEdBQUc7QUFDdkM7QUFBQSxNQUNGO0FBQ0EsWUFBTSxhQUFhLEtBQUssVUFBVSxLQUFLO0FBQ3ZDLFVBQUksZUFBZSxRQUFXO0FBQzVCLG1CQUFXLGNBQWMsUUFBUSxLQUFLLFVBQVU7QUFBQSxNQUNsRDtBQUFBLElBQ0YsUUFBUTtBQUFBLElBRVI7QUFBQSxFQUNGO0FBTUEsaUJBQXNCLFVBQWEsS0FBYSxjQUE2QjtBQUMzRSxVQUFNLFVBQVUsY0FBYyxHQUFHO0FBQ2pDLFFBQUksU0FBUyxLQUFLO0FBQ2hCLFVBQUk7QUFDRixjQUFNLFFBQVEsTUFBTTtBQUFBLFVBQWdCO0FBQUEsVUFBUyxNQUMzQyxRQUFRLElBQU8sS0FBSyxZQUFZO0FBQUEsUUFDbEM7QUFDQSxlQUFPLFVBQVUsUUFBUSxVQUFVLFNBQVksZUFBZTtBQUFBLE1BQ2hFLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUNBLFdBQU8saUJBQWlCLEtBQUssWUFBWTtBQUFBLEVBQzNDO0FBTUEsaUJBQXNCLFVBQWEsS0FBYSxPQUFzQjtBQUNwRSxVQUFNLFVBQVUsY0FBYyxHQUFHO0FBQ2pDLFFBQUksU0FBUyxLQUFLO0FBQ2hCLFVBQUk7QUFDRixlQUFPLE1BQU0sZ0JBQWdCLFNBQVMsTUFBTSxRQUFRLElBQUksS0FBSyxLQUFLLENBQUM7QUFBQSxNQUNyRSxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxzQkFBa0IsS0FBSyxLQUFLO0FBQzVCLFdBQU87QUFBQSxFQUNUOzs7QUN4RkEsV0FBUyxRQUFRLEdBQW1CO0FBQ2xDLFdBQU8sT0FBTyxTQUFTLENBQUMsSUFBSSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksR0FBRyxDQUFDLENBQUMsSUFBSTtBQUFBLEVBQzVEO0FBRUEsaUJBQWUsY0FBYyxLQUFzQztBQUNqRSxVQUFNLE1BQU0sTUFBTSxVQUEwQixLQUFLLElBQUk7QUFDckQsV0FBTyxPQUFPLFFBQVEsWUFBWSxNQUFNO0FBQUEsRUFDMUM7QUFFQSxXQUFTLGVBQWUsS0FBYSxPQUFzQjtBQUN6RCxTQUFLLFVBQVUsS0FBSyxLQUFLO0FBQUEsRUFDM0I7QUFHTyxXQUFTLFlBQVksVUFBd0IsQ0FBQyxHQUFpQjtBQUNwRSxRQUFJLFlBQVksUUFBUSxRQUFRLGFBQWEsR0FBRztBQUNoRCxRQUFJLFlBQVksUUFBUSxRQUFRLGFBQWEsR0FBRztBQUNoRCxRQUFJLFFBQVEsUUFBUSxRQUFRLFNBQVMsS0FBSztBQUMxQyxVQUFNLGlCQUFpQixRQUFRO0FBQy9CLFVBQU0scUJBQXFCLEtBQUssSUFBSSxHQUFHLFFBQVEsc0JBQXNCLEVBQUU7QUFDdkUsVUFBTSxNQUFNLFFBQVEsUUFBUSxNQUFNLFlBQVksSUFBSTtBQUVsRCxRQUFJLE1BQTJCO0FBQy9CLFFBQUksYUFBOEI7QUFDbEMsUUFBSSxVQUEyQjtBQUMvQixRQUFJLFVBQTJCO0FBQy9CLFFBQUksV0FBVztBQUNmLFFBQUksb0JBQW9CO0FBRXhCLFVBQU0sV0FBVyxvQkFBSSxJQUF5QjtBQUM5QyxVQUFNLFVBQVUsb0JBQUksSUFBeUI7QUFDN0MsVUFBTSxlQUFlLG9CQUFJLElBQTJCO0FBQ3BELFVBQU0saUJBQWlCLG9CQUFJLElBQVk7QUFDdkMsVUFBTSxpQkFBaUIsb0JBQUksSUFBeUM7QUFDcEUsVUFBTSxZQUFZLG9CQUFJLElBQW9CO0FBRTFDLFFBQUksYUFJTztBQUNYLFFBQUksYUFBeUQ7QUFDN0QsUUFBSSxnQkFBK0I7QUFDbkMsUUFBSSxnQkFBZ0I7QUFFcEIsUUFBSSxnQkFBZ0I7QUFDbEIsV0FBSyxjQUFjLGNBQWMsRUFBRSxLQUFLLENBQUMsVUFBVTtBQUNqRCxZQUFJLENBQUMsWUFBWSxDQUFDLHFCQUFxQixVQUFVLE1BQU07QUFDckQsa0JBQVE7QUFDUixvQkFBVTtBQUFBLFFBQ1o7QUFBQSxNQUNGLENBQUM7QUFBQSxJQUNIO0FBRUEsYUFBUyxZQUFrQjtBQUN6QixVQUFJLFdBQVksWUFBVyxLQUFLLFFBQVEsUUFBUSxJQUFJO0FBQ3BELFVBQUksUUFBUyxTQUFRLEtBQUssUUFBUTtBQUNsQyxVQUFJLFFBQVMsU0FBUSxLQUFLLFFBQVE7QUFBQSxJQUNwQztBQUVBLGFBQVMsZ0JBQXFDO0FBQzVDLFVBQUksU0FBVSxRQUFPO0FBQ3JCLFVBQUksSUFBSyxRQUFPO0FBQ2hCLFlBQU0sT0FDSixRQUFRLGtCQUNQLE1BQU07QUFDTCxjQUFNLFdBQ0osV0FBVyxnQkFDVixXQUNFO0FBQ0wsWUFBSSxDQUFDLFNBQVUsT0FBTSxJQUFJLE1BQU0sMEJBQTBCO0FBQ3pELGVBQU8sSUFBSSxTQUFTO0FBQUEsTUFDdEI7QUFDRixVQUFJO0FBQ0YsY0FBTSxLQUFLO0FBQ1gscUJBQWEsSUFBSSxXQUFXO0FBQzVCLGtCQUFVLElBQUksV0FBVztBQUN6QixrQkFBVSxJQUFJLFdBQVc7QUFDekIsZ0JBQVEsUUFBUSxVQUFVO0FBQzFCLGdCQUFRLFFBQVEsVUFBVTtBQUMxQixtQkFBVyxRQUFRLElBQUksV0FBVztBQUNsQyxrQkFBVTtBQUNWLGVBQU87QUFBQSxNQUNULFFBQVE7QUFDTixjQUFNO0FBQ04sZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBRUEsbUJBQWUsV0FBVyxLQUFnRDtBQUN4RSxVQUFJO0FBRUYsY0FBTSxNQUFNLE1BQU0sTUFBTSxPQUFPLEdBQUcsQ0FBQztBQUNuQyxZQUFJLENBQUMsSUFBSSxHQUFJLFFBQU87QUFDcEIsZUFBTyxNQUFNLElBQUksWUFBWTtBQUFBLE1BQy9CLFFBQVE7QUFDTixlQUFPO0FBQUEsTUFDVDtBQUFBLElBQ0Y7QUFFQSxtQkFBZSxjQUFjLFVBQStDO0FBQzFFLFVBQUksU0FBVSxRQUFPO0FBQ3JCLFlBQU0sU0FBUyxRQUFRLElBQUksUUFBUTtBQUNuQyxVQUFJLE9BQVEsUUFBTztBQUNuQixZQUFNLFdBQVcsZUFBZSxJQUFJLFFBQVE7QUFDNUMsVUFBSSxTQUFVLFFBQU87QUFFckIsWUFBTSxRQUFRLFlBQVk7QUFDeEIsWUFBSTtBQUNGLGdCQUFNLGNBQWMsYUFBYSxJQUFJLFFBQVE7QUFDN0MsY0FBSSxhQUFhO0FBQ2Ysa0JBQU07QUFDTixnQkFBSSxTQUFVLFFBQU87QUFDckIsa0JBQU0sWUFBWSxRQUFRLElBQUksUUFBUTtBQUN0QyxnQkFBSSxVQUFXLFFBQU87QUFBQSxVQUN4QjtBQUNBLGdCQUFNLFdBQVcsY0FBYztBQUMvQixjQUFJLENBQUMsU0FBVSxRQUFPO0FBQ3RCLGNBQUksUUFBUSxTQUFTLElBQUksUUFBUTtBQUNqQyxjQUFJLENBQUMsT0FBTztBQUNWLGdCQUFJLGVBQWUsSUFBSSxRQUFRLEVBQUcsUUFBTztBQUN6QyxrQkFBTSxVQUFVLE1BQU0sV0FBVyxRQUFRO0FBQ3pDLGdCQUFJLENBQUMsV0FBVyxTQUFVLFFBQU87QUFDakMsb0JBQVE7QUFBQSxVQUNWO0FBRUEsZ0JBQU0sTUFBTSxNQUFNLFNBQVMsZ0JBQWdCLE1BQU0sTUFBTSxDQUFDLENBQUM7QUFDekQsY0FBSSxTQUFVLFFBQU87QUFDckIsbUJBQVMsT0FBTyxRQUFRO0FBQ3hCLGtCQUFRLElBQUksVUFBVSxHQUFHO0FBQ3pCLGlCQUFPO0FBQUEsUUFDVCxRQUFRO0FBQ04sbUJBQVMsT0FBTyxRQUFRO0FBQ3hCLGlCQUFPO0FBQUEsUUFDVCxVQUFFO0FBQ0EseUJBQWUsT0FBTyxRQUFRO0FBQUEsUUFDaEM7QUFBQSxNQUNGLEdBQUc7QUFDSCxxQkFBZSxJQUFJLFVBQVUsSUFBSTtBQUNqQyxhQUFPO0FBQUEsSUFDVDtBQUVBLGFBQVMsUUFBUSxTQUFTLEdBQVM7QUFDakM7QUFDQSxtQkFBYTtBQUNiLHNCQUFnQjtBQUNoQixVQUFJLENBQUMsV0FBWTtBQUNqQixZQUFNLFNBQVM7QUFDZixtQkFBYTtBQUNiLFVBQUk7QUFDRixZQUFJLFNBQVMsS0FBSyxPQUFPLE9BQU8sS0FBSyxLQUFLLHlCQUF5QjtBQUNqRSxnQkFBTSxJQUFJLElBQUk7QUFDZCxpQkFBTyxLQUFLLEtBQUssd0JBQXdCLENBQUM7QUFDMUMsaUJBQU8sS0FBSyxLQUFLLGlCQUFpQixPQUFPLEtBQUssS0FBSyxPQUFPLENBQUM7QUFDM0QsaUJBQU8sS0FBSyxLQUFLLHdCQUF3QixHQUFHLElBQUksU0FBUyxHQUFJO0FBQzdELGlCQUFPLE9BQU8sS0FBSyxJQUFJLFNBQVMsR0FBSTtBQUFBLFFBQ3RDLE9BQU87QUFDTCxpQkFBTyxPQUFPLEtBQUs7QUFBQSxRQUNyQjtBQUFBLE1BQ0YsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBRUEsYUFBUyxZQUFZLEtBQWEsTUFBc0IsS0FBbUI7QUFDekUsc0JBQWdCO0FBQ2hCLFdBQUssY0FBYyxHQUFHLEVBQUUsS0FBSyxDQUFDLFdBQVc7QUFDdkMsWUFBSSxRQUFRLGlCQUFpQixrQkFBa0IsS0FBSztBQUNsRCwwQkFBZ0I7QUFBQSxRQUNsQjtBQUNBLFlBQUksWUFBWSxRQUFRLGlCQUFpQixDQUFDLFVBQVUsQ0FBQyxPQUFPLENBQUMsU0FBUztBQUNwRTtBQUFBLFFBQ0Y7QUFDQSxZQUFJLElBQUksVUFBVSxhQUFhO0FBQzdCLHVCQUFhLEVBQUMsS0FBSyxLQUFJO0FBQ3ZCO0FBQUEsUUFDRjtBQUNBLGNBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxjQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLGNBQU0sWUFBWSxRQUFRLEtBQUssVUFBVSxDQUFDO0FBQzFDLGVBQU8sU0FBUztBQUNoQixlQUFPLE9BQU8sS0FBSyxRQUFRO0FBQzNCLGVBQU8sUUFBUSxJQUFJO0FBQ25CLGFBQUssUUFBUSxPQUFPO0FBQ3BCLGNBQU0sU0FBUyxLQUFLLElBQUksR0FBRyxLQUFLLFVBQVUsQ0FBQztBQUMzQyxZQUFJLFNBQVMsS0FBSyxLQUFLLEtBQUsseUJBQXlCO0FBQ25ELGdCQUFNLElBQUksSUFBSTtBQUNkLGVBQUssS0FBSyxpQkFBaUIsR0FBRyxDQUFDO0FBQy9CLGVBQUssS0FBSyx3QkFBd0IsV0FBVyxJQUFJLFNBQVMsR0FBSTtBQUFBLFFBQ2hFLE9BQU87QUFDTCxlQUFLLEtBQUssUUFBUTtBQUFBLFFBQ3BCO0FBQ0EsZUFBTyxVQUFVLE1BQU07QUFDckIsY0FBSSxZQUFZLFdBQVcsUUFBUTtBQUNqQyx5QkFBYTtBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQ0EsZUFBTyxNQUFNO0FBQ2IscUJBQWEsRUFBQyxLQUFLLFFBQVEsS0FBSTtBQUFBLE1BQ2pDLENBQUM7QUFBQSxJQUNIO0FBRUEsYUFBUyxRQUFRLFVBQWtCLE9BQXVCLENBQUMsR0FBUztBQUNsRSxVQUFJLFNBQVU7QUFDZCxVQUFJLFlBQVksUUFBUSxZQUFZLGtCQUFrQixTQUFVO0FBQ2hFLGNBQVEsS0FBSyxVQUFVLENBQUM7QUFDeEIsWUFBTSxNQUFNLEVBQUU7QUFDZCxZQUFNLFdBQVcsY0FBYztBQUMvQixVQUFJLENBQUMsWUFBWSxTQUFTLFVBQVUsYUFBYTtBQUMvQyxxQkFBYSxFQUFDLEtBQUssVUFBVSxLQUFJO0FBQ2pDO0FBQUEsTUFDRjtBQUNBLGtCQUFZLFVBQVUsTUFBTSxHQUFHO0FBQUEsSUFDakM7QUFFQSxtQkFBZSxTQUF3QjtBQUNyQyxVQUFJLFNBQVU7QUFDZCxZQUFNLFdBQVcsY0FBYztBQUMvQixVQUFJLENBQUMsU0FBVTtBQUNmLFVBQUksU0FBUyxVQUFVLGFBQWE7QUFDbEMsWUFBSTtBQUNGLGdCQUFNLFNBQVMsT0FBTztBQUFBLFFBQ3hCLFFBQVE7QUFDTjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQ0EsVUFBSSxTQUFTLFVBQVUsV0FBVztBQUNoQyxjQUFNLE1BQU07QUFDWixZQUFJLGNBQWMsQ0FBQyxVQUFVO0FBQzNCLGdCQUFNLEVBQUMsS0FBSyxLQUFJLElBQUk7QUFDcEIsdUJBQWE7QUFDYixzQkFBWSxLQUFLLE1BQU0sYUFBYTtBQUFBLFFBQ3RDO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFFQSxVQUFNLFFBQVEsSUFBSSxnQkFBZ0I7QUFDbEMsVUFBTSxNQUFPLFdBQWlDO0FBQzlDLFFBQUksS0FBSyxrQkFBa0I7QUFDekIsWUFBTSxZQUFZLE1BQU07QUFDdEIsYUFBSyxPQUFPO0FBQUEsTUFDZDtBQUNBLFVBQUksaUJBQWlCLGVBQWUsV0FBVyxFQUFDLFFBQVEsTUFBTSxPQUFNLENBQUM7QUFDckUsVUFBSSxpQkFBaUIsV0FBVyxXQUFXLEVBQUMsUUFBUSxNQUFNLE9BQU0sQ0FBQztBQUFBLElBQ25FO0FBRUEsV0FBTztBQUFBLE1BQ0wsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0E7QUFBQSxNQUNBLE1BQU0sS0FBSyxRQUFRO0FBQ2pCLFlBQUksU0FBVSxRQUFPLEVBQUMsUUFBUSxDQUFDLEdBQUcsUUFBUSxPQUFPLEtBQUssTUFBTSxFQUFDO0FBQzdELGNBQU0sU0FBbUIsQ0FBQztBQUMxQixjQUFNLFNBQW1CLENBQUM7QUFDMUIsY0FBTSxRQUFRO0FBQUEsVUFDWixPQUFPLFFBQVEsTUFBTSxFQUFFLElBQUksQ0FBQyxDQUFDLEtBQUssR0FBRyxNQUFNO0FBQ3pDLDJCQUFlLElBQUksR0FBRztBQUN0QixrQkFBTSxRQUFRLFlBQVk7QUFDeEIsb0JBQU0sUUFBUSxNQUFNLFdBQVcsR0FBRztBQUNsQyxrQkFBSSxDQUFDLFNBQVMsVUFBVTtBQUN0Qix1QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGNBQ0Y7QUFDQSxrQkFBSSxLQUFLO0FBQ1Asb0JBQUk7QUFDRix3QkFBTSxNQUFNLE1BQU0sSUFBSSxnQkFBZ0IsTUFBTSxNQUFNLENBQUMsQ0FBQztBQUNwRCxzQkFBSSxVQUFVO0FBQ1osMkJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxrQkFDRjtBQUNBLDBCQUFRLElBQUksS0FBSyxHQUFHO0FBQ3BCLHlCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsZ0JBQ0YsUUFBUTtBQUNOLHlCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsZ0JBQ0Y7QUFBQSxjQUNGO0FBQ0EsdUJBQVMsSUFBSSxLQUFLLEtBQUs7QUFDdkIscUJBQU8sS0FBSyxHQUFHO0FBQUEsWUFDakIsR0FBRztBQUNILGtCQUFNLFVBQVUsS0FBSyxRQUFRLE1BQU07QUFDakMsa0JBQUksYUFBYSxJQUFJLEdBQUcsTUFBTSxTQUFTO0FBQ3JDLDZCQUFhLE9BQU8sR0FBRztBQUFBLGNBQ3pCO0FBQUEsWUFDRixDQUFDO0FBQ0QseUJBQWEsSUFBSSxLQUFLLE9BQU87QUFDN0IsbUJBQU87QUFBQSxVQUNULENBQUM7QUFBQSxRQUNIO0FBQ0EsZUFBTyxFQUFDLFFBQVEsT0FBTTtBQUFBLE1BQ3hCO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxNQUNBLFFBQVEsVUFBVSxPQUFPLENBQUMsR0FBRztBQUMzQixZQUFJLFlBQVksTUFBTztBQUN2QixjQUFNLFdBQVcsY0FBYztBQUMvQixZQUFJLENBQUMsWUFBWSxTQUFTLFVBQVUsZUFBZSxDQUFDLFFBQVM7QUFDN0QsY0FBTSxTQUFTLEtBQUssWUFBWTtBQUNoQyxjQUFNLElBQUksSUFBSTtBQUNkLGNBQU0sT0FBTyxVQUFVLElBQUksUUFBUTtBQUNuQyxZQUFJLFNBQVMsS0FBSyxTQUFTLFVBQWEsSUFBSSxPQUFPLE9BQVE7QUFDM0Qsa0JBQVUsSUFBSSxVQUFVLENBQUM7QUFFekIsYUFBSyxjQUFjLFFBQVEsRUFBRSxLQUFLLENBQUMsV0FBVztBQUM1QyxjQUFJLFlBQVksU0FBUyxDQUFDLFVBQVUsQ0FBQyxPQUFPLENBQUMsUUFBUztBQUN0RCxnQkFBTSxTQUFTLElBQUksbUJBQW1CO0FBQ3RDLGdCQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLGlCQUFPLFNBQVM7QUFDaEIsZ0JBQU0sV0FBVyxLQUFLLFFBQVE7QUFDOUIsZ0JBQU0sU0FBUyxLQUFLLFVBQVU7QUFDOUIsY0FBSSxPQUFPLGNBQWM7QUFDdkIsbUJBQU8sYUFBYSxRQUNsQixTQUFTLElBQ0wsS0FBSyxJQUFJLE1BQU0sWUFBWSxLQUFLLE9BQU8sSUFBSSxJQUFJLEtBQUssTUFBTSxJQUMxRDtBQUFBLFVBQ1I7QUFDQSxlQUFLLEtBQUssUUFBUSxRQUFRLEtBQUssVUFBVSxDQUFDO0FBQzFDLGlCQUFPLFFBQVEsSUFBSTtBQUNuQixlQUFLLFFBQVEsT0FBTztBQUNwQixpQkFBTyxNQUFNO0FBQUEsUUFDZixDQUFDO0FBQUEsTUFDSDtBQUFBLE1BQ0EsU0FBUyxNQUFNO0FBQ2IsNEJBQW9CO0FBQ3BCLGdCQUFRLFFBQVEsSUFBSTtBQUNwQixrQkFBVTtBQUNWLFlBQUksZUFBZ0IsZ0JBQWUsZ0JBQWdCLEtBQUs7QUFBQSxNQUMxRDtBQUFBLE1BQ0EsYUFBYTtBQUNYLDRCQUFvQjtBQUNwQixnQkFBUSxDQUFDO0FBQ1Qsa0JBQVU7QUFDVixZQUFJLGVBQWdCLGdCQUFlLGdCQUFnQixLQUFLO0FBQ3hELGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxTQUFTLE1BQU07QUFBQSxNQUNmLGFBQWEsUUFBUTtBQUNuQixvQkFBWSxRQUFRLE1BQU07QUFDMUIsa0JBQVU7QUFBQSxNQUNaO0FBQUEsTUFDQSxhQUFhLFFBQVE7QUFDbkIsb0JBQVksUUFBUSxNQUFNO0FBQzFCLGtCQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsVUFBVTtBQUNSLG1CQUFXO0FBQ1gsZ0JBQVE7QUFDUixjQUFNLE1BQU07QUFDWixjQUFNLFVBQVU7QUFDaEIsY0FBTTtBQUNOLHFCQUFhO0FBQ2Isa0JBQVU7QUFDVixrQkFBVTtBQUNWLGFBQUssU0FBUyxRQUFRLEVBQUUsTUFBTSxNQUFNO0FBQUEsUUFBQyxDQUFDO0FBQUEsTUFDeEM7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FDMWJPLE1BQU0sY0FBTixNQUFrQjtBQUFBLElBQ2Y7QUFBQSxJQUNBLFlBQVk7QUFBQSxJQUNaLGFBQWE7QUFBQSxJQUNiLGFBQWE7QUFBQSxJQUVyQixjQUFjO0FBQ1osV0FBSyxRQUFRLFlBQVk7QUFBQSxRQUN2QixXQUFXO0FBQUEsUUFDWCxXQUFXO0FBQUEsUUFDWCxnQkFBZ0I7QUFBQSxRQUNoQixvQkFBb0I7QUFBQSxNQUN0QixDQUFDO0FBQ0QsV0FBSyxLQUFLLFdBQVc7QUFBQSxJQUN2QjtBQUFBLElBRUEsTUFBYyxhQUE0QjtBQUN4QyxVQUFJO0FBQ0YsY0FBTSxTQUFTLE1BQU0sS0FBSyxNQUFNLEtBQUs7QUFBQSxVQUNuQyxVQUFVO0FBQUEsUUFDWixDQUFDO0FBQ0QsYUFBSyxZQUFZLE9BQU8sT0FBTyxTQUFTLFVBQVU7QUFDbEQsWUFBSSxLQUFLLGFBQWEsS0FBSyxZQUFZO0FBQ3JDLGVBQUssTUFBTSxRQUFRLFlBQVksRUFBRSxNQUFNLE1BQU0sUUFBUSxNQUFNLFFBQVEsSUFBSSxDQUFDO0FBQUEsUUFDMUU7QUFBQSxNQUNGLFFBQVE7QUFDTixhQUFLLFlBQVk7QUFBQSxNQUNuQjtBQUFBLElBQ0Y7QUFBQSxJQUVPLG9CQUEwQjtBQUMvQixXQUFLLE1BQU0sT0FBTztBQUNsQixVQUFJLENBQUMsS0FBSyxZQUFZO0FBQ3BCLGFBQUssYUFBYTtBQUNsQixZQUFJLEtBQUssV0FBVztBQUNsQixlQUFLLE1BQU0sUUFBUSxZQUFZLEVBQUUsTUFBTSxNQUFNLFFBQVEsTUFBTSxRQUFRLElBQUksQ0FBQztBQUFBLFFBQzFFO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVPLFVBQW1CO0FBQ3hCLGFBQU8sS0FBSyxNQUFNLFFBQVE7QUFBQSxJQUM1QjtBQUFBLElBRU8sYUFBc0I7QUFDM0IsV0FBSyxNQUFNLE9BQU87QUFDbEIsWUFBTSxRQUFRLEtBQUssTUFBTSxXQUFXO0FBQ3BDLGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFTyxjQUFjLFdBQXlCO0FBQzVDLFVBQUksS0FBSyxNQUFNLFFBQVEsS0FBSyxDQUFDLEtBQUssV0FBWTtBQUM5QyxXQUFLLGNBQWM7QUFDbkIsVUFBSSxLQUFLLGNBQWMsS0FBSztBQUMxQixhQUFLLGFBQWE7QUFDbEIsYUFBSyxvQkFBb0I7QUFBQSxNQUMzQjtBQUFBLElBQ0Y7QUFBQSxJQUVRLFlBQXlEO0FBQy9ELFVBQUksS0FBSyxNQUFNLFFBQVEsRUFBRyxRQUFPO0FBQ2pDLFlBQU0sTUFBTSxLQUFLLE1BQU07QUFDdkIsWUFBTSxNQUFNLEtBQUssTUFBTTtBQUN2QixVQUFJLENBQUMsT0FBTyxDQUFDLE9BQU8sSUFBSSxVQUFVLFVBQVcsUUFBTztBQUNwRCxhQUFPLEVBQUUsS0FBSyxJQUFJO0FBQUEsSUFDcEI7QUFBQSxJQUVPLFlBQWtCO0FBQ3ZCLFlBQU0sTUFBTSxLQUFLLFVBQVU7QUFDM0IsVUFBSSxDQUFDLElBQUs7QUFDVixZQUFNLEVBQUUsS0FBSyxJQUFJLElBQUk7QUFDckIsWUFBTSxNQUFNLElBQUk7QUFFaEIsWUFBTSxNQUFNLElBQUksaUJBQWlCO0FBQ2pDLFlBQU0sT0FBTyxJQUFJLFdBQVc7QUFDNUIsVUFBSSxPQUFPO0FBQ1gsVUFBSSxVQUFVLGVBQWUsS0FBSyxHQUFHO0FBQ3JDLFVBQUksVUFBVSw2QkFBNkIsS0FBSyxNQUFNLEtBQUs7QUFFM0QsV0FBSyxLQUFLLGVBQWUsTUFBTyxHQUFHO0FBQ25DLFdBQUssS0FBSyx3QkFBd0IsTUFBTSxNQUFNLElBQUs7QUFDbkQsV0FBSyxLQUFLLDZCQUE2QixNQUFPLE1BQU0sSUFBSTtBQUV4RCxVQUFJLFFBQVEsSUFBSTtBQUNoQixXQUFLLFFBQVEsR0FBRztBQUNoQixVQUFJLE1BQU0sR0FBRztBQUNiLFVBQUksS0FBSyxNQUFNLElBQUk7QUFBQSxJQUNyQjtBQUFBLElBRU8saUJBQWlCLFFBQXNCO0FBQzVDLFlBQU0sTUFBTSxLQUFLLFVBQVU7QUFDM0IsVUFBSSxDQUFDLElBQUs7QUFDVixZQUFNLEVBQUUsS0FBSyxJQUFJLElBQUk7QUFDckIsWUFBTSxNQUFNLElBQUk7QUFDaEIsWUFBTSxZQUFZLEtBQUssSUFBSSxRQUFRLENBQUMsSUFBSTtBQUN4QyxZQUFNLFFBQVEsQ0FBQyxTQUFTLFdBQVcsU0FBUyxXQUFXLFNBQVMsV0FBVyxTQUFTLFNBQVM7QUFFN0YsWUFBTSxRQUFRLENBQUMsTUFBTSxRQUFRO0FBQzNCLGNBQU0sUUFBUSxNQUFNLE1BQU07QUFDMUIsY0FBTSxNQUFNLElBQUksaUJBQWlCO0FBQ2pDLGNBQU0sT0FBTyxJQUFJLFdBQVc7QUFDNUIsWUFBSSxPQUFPLE1BQU0sTUFBTSxJQUFJLFNBQVM7QUFDcEMsWUFBSSxVQUFVLGVBQWUsTUFBTSxLQUFLO0FBRXhDLGFBQUssS0FBSyxlQUFlLE1BQU8sS0FBSztBQUNyQyxhQUFLLEtBQUssd0JBQXdCLE1BQU0sUUFBUSxLQUFLO0FBQ3JELGFBQUssS0FBSyw2QkFBNkIsTUFBTyxRQUFRLElBQUk7QUFFMUQsWUFBSSxRQUFRLElBQUk7QUFDaEIsYUFBSyxRQUFRLEdBQUc7QUFDaEIsWUFBSSxNQUFNLEtBQUs7QUFDZixZQUFJLEtBQUssUUFBUSxJQUFJO0FBQUEsTUFDdkIsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVPLGdCQUFzQjtBQUMzQixZQUFNLE1BQU0sS0FBSyxVQUFVO0FBQzNCLFVBQUksQ0FBQyxJQUFLO0FBQ1YsWUFBTSxFQUFFLEtBQUssSUFBSSxJQUFJO0FBQ3JCLFlBQU0sTUFBTSxJQUFJO0FBR2hCLFlBQU0sYUFBYSxLQUFLLE1BQU0sSUFBSSxhQUFhLElBQUk7QUFDbkQsWUFBTSxTQUFTLElBQUksYUFBYSxHQUFHLFlBQVksSUFBSSxVQUFVO0FBQzdELFlBQU0sT0FBTyxPQUFPLGVBQWUsQ0FBQztBQUNwQyxlQUFTLElBQUksR0FBRyxJQUFJLFlBQVksS0FBSztBQUNuQyxhQUFLLENBQUMsS0FBSyxLQUFLLE9BQU8sSUFBSSxJQUFJLEtBQUssS0FBSyxJQUFJLENBQUMsS0FBSyxhQUFhLEtBQUs7QUFBQSxNQUN2RTtBQUVBLFlBQU0sUUFBUSxJQUFJLG1CQUFtQjtBQUNyQyxZQUFNLFNBQVM7QUFFZixZQUFNLFNBQVMsSUFBSSxtQkFBbUI7QUFDdEMsYUFBTyxPQUFPO0FBQ2QsYUFBTyxVQUFVLGVBQWUsTUFBTSxHQUFHO0FBQ3pDLGFBQU8sVUFBVSw2QkFBNkIsS0FBSyxNQUFNLElBQUk7QUFDN0QsYUFBTyxFQUFFLFFBQVE7QUFFakIsWUFBTSxPQUFPLElBQUksV0FBVztBQUM1QixXQUFLLEtBQUssZUFBZSxNQUFNLEdBQUc7QUFDbEMsV0FBSyxLQUFLLDZCQUE2QixNQUFPLE1BQU0sSUFBSTtBQUV4RCxZQUFNLFFBQVEsTUFBTTtBQUNwQixhQUFPLFFBQVEsSUFBSTtBQUNuQixXQUFLLFFBQVEsR0FBRztBQUNoQixZQUFNLE1BQU0sR0FBRztBQUVmLFlBQU0sT0FBTyxJQUFJLGlCQUFpQjtBQUNsQyxZQUFNLFdBQVcsSUFBSSxXQUFXO0FBQ2hDLFdBQUssT0FBTztBQUNaLFdBQUssVUFBVSxlQUFlLEtBQUssTUFBTSxJQUFJO0FBQzdDLFdBQUssVUFBVSw2QkFBNkIsS0FBSyxNQUFNLElBQUk7QUFDM0QsZUFBUyxLQUFLLGVBQWUsTUFBTyxNQUFNLElBQUk7QUFDOUMsZUFBUyxLQUFLLHdCQUF3QixNQUFNLE1BQU0sS0FBSztBQUN2RCxlQUFTLEtBQUssNkJBQTZCLE1BQU8sTUFBTSxJQUFJO0FBRTVELFdBQUssUUFBUSxRQUFRO0FBQ3JCLGVBQVMsUUFBUSxHQUFHO0FBQ3BCLFdBQUssTUFBTSxNQUFNLElBQUk7QUFDckIsV0FBSyxLQUFLLE1BQU0sSUFBSTtBQUFBLElBQ3RCO0FBQUEsSUFFTyxvQkFBMEI7QUFDL0IsWUFBTSxNQUFNLEtBQUssVUFBVTtBQUMzQixVQUFJLENBQUMsSUFBSztBQUNWLFlBQU0sRUFBRSxLQUFLLElBQUksSUFBSTtBQUNyQixZQUFNLE1BQU0sSUFBSTtBQUdoQixZQUFNLFFBQVEsQ0FBQyxRQUFRLFFBQVEsS0FBTyxRQUFRLFFBQVEsUUFBUSxNQUFNO0FBQ3BFLFlBQU0sUUFBUSxDQUFDLE1BQU0sTUFBTTtBQUN6QixjQUFNLElBQUksTUFBTSxJQUFJO0FBQ3BCLGNBQU0sTUFBTSxJQUFJLGlCQUFpQjtBQUNqQyxjQUFNLE9BQU8sSUFBSSxXQUFXO0FBQzVCLFlBQUksT0FBTyxJQUFJLElBQUksYUFBYTtBQUNoQyxZQUFJLFVBQVUsZUFBZSxNQUFNLENBQUM7QUFFcEMsYUFBSyxLQUFLLGVBQWUsTUFBTyxDQUFDO0FBQ2pDLGFBQUssS0FBSyx3QkFBd0IsTUFBTSxJQUFJLElBQUk7QUFDaEQsYUFBSyxLQUFLLDZCQUE2QixNQUFPLElBQUksSUFBSTtBQUV0RCxZQUFJLFFBQVEsSUFBSTtBQUNoQixhQUFLLFFBQVEsR0FBRztBQUNoQixZQUFJLE1BQU0sQ0FBQztBQUNYLFlBQUksS0FBSyxJQUFJLElBQUk7QUFBQSxNQUNuQixDQUFDO0FBRUQsV0FBSyxjQUFjO0FBQUEsSUFDckI7QUFBQSxJQUVPLGlCQUF1QjtBQUM1QixZQUFNLE1BQU0sS0FBSyxVQUFVO0FBQzNCLFVBQUksQ0FBQyxJQUFLO0FBQ1YsWUFBTSxFQUFFLEtBQUssSUFBSSxJQUFJO0FBQ3JCLFlBQU0sTUFBTSxJQUFJO0FBRWhCLFlBQU0sUUFBUSxDQUFDLFFBQVEsTUFBTTtBQUM3QixZQUFNLFFBQVEsQ0FBQyxNQUFNLE1BQU07QUFDekIsY0FBTSxJQUFJLE1BQU0sSUFBSTtBQUNwQixjQUFNLE1BQU0sSUFBSSxpQkFBaUI7QUFDakMsY0FBTSxPQUFPLElBQUksV0FBVztBQUM1QixZQUFJLE9BQU87QUFDWCxZQUFJLFVBQVUsZUFBZSxNQUFNLENBQUM7QUFDcEMsYUFBSyxLQUFLLGVBQWUsTUFBTyxDQUFDO0FBQ2pDLGFBQUssS0FBSyx3QkFBd0IsTUFBTSxJQUFJLElBQUk7QUFDaEQsYUFBSyxLQUFLLDZCQUE2QixNQUFPLElBQUksSUFBSTtBQUN0RCxZQUFJLFFBQVEsSUFBSTtBQUNoQixhQUFLLFFBQVEsR0FBRztBQUNoQixZQUFJLE1BQU0sQ0FBQztBQUNYLFlBQUksS0FBSyxJQUFJLElBQUk7QUFBQSxNQUNuQixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsc0JBQTRCO0FBQ2xDLFlBQU0sTUFBTSxLQUFLLFVBQVU7QUFDM0IsVUFBSSxDQUFDLElBQUs7QUFDVixZQUFNLEVBQUUsS0FBSyxJQUFJLElBQUk7QUFDckIsWUFBTSxNQUFNLElBQUk7QUFDaEIsWUFBTSxhQUFhLENBQUMsUUFBUSxTQUFTLFNBQVMsU0FBUyxJQUFNO0FBQzdELFlBQU0sU0FBUztBQUFBLFFBQ2IsV0FBVyxLQUFLLE1BQU0sS0FBSyxPQUFPLElBQUksV0FBVyxNQUFNLENBQUM7QUFBQSxRQUN4RCxXQUFXLEtBQUssTUFBTSxLQUFLLE9BQU8sSUFBSSxXQUFXLE1BQU0sQ0FBQztBQUFBLE1BQzFEO0FBRUEsYUFBTyxRQUFRLENBQUMsTUFBTSxRQUFRO0FBQzVCLGNBQU0sSUFBSSxNQUFNLE1BQU07QUFDdEIsY0FBTSxNQUFNLElBQUksaUJBQWlCO0FBQ2pDLGNBQU0sT0FBTyxJQUFJLFdBQVc7QUFDNUIsWUFBSSxPQUFPO0FBQ1gsWUFBSSxVQUFVLGVBQWUsTUFBTSxDQUFDO0FBQ3BDLGFBQUssS0FBSyxlQUFlLE1BQU8sQ0FBQztBQUNqQyxhQUFLLEtBQUssd0JBQXdCLE9BQU8sSUFBSSxJQUFJO0FBQ2pELGFBQUssS0FBSyw2QkFBNkIsTUFBUSxJQUFJLEdBQUc7QUFDdEQsWUFBSSxRQUFRLElBQUk7QUFDaEIsYUFBSyxRQUFRLEdBQUc7QUFDaEIsWUFBSSxNQUFNLENBQUM7QUFDWCxZQUFJLEtBQUssSUFBSSxJQUFJO0FBQUEsTUFDbkIsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVPLFVBQWdCO0FBQ3JCLFdBQUssTUFBTSxRQUFRO0FBQUEsSUFDckI7QUFBQSxFQUNGOzs7QUM3T08sTUFBTSxjQUdUO0FBQUEsSUFDRixRQUFRO0FBQUEsTUFDTixPQUFPO0FBQUEsTUFDUCxXQUFXO0FBQUEsTUFDWCxZQUFZO0FBQUEsTUFDWixLQUFLO0FBQUEsSUFDUDtBQUFBLElBQ0EsVUFBVTtBQUFBLE1BQ1IsT0FBTztBQUFBLE1BQ1AsV0FBVztBQUFBLE1BQ1gsWUFBWTtBQUFBLE1BQ1osS0FBSztBQUFBLElBQ1A7QUFBQSxJQUNBLGlCQUFpQjtBQUFBLE1BQ2YsT0FBTztBQUFBLE1BQ1AsV0FBVztBQUFBLE1BQ1gsWUFBWTtBQUFBLE1BQ1osS0FBSztBQUFBLElBQ1A7QUFBQSxFQUNGO0FBRU8sTUFBTSxrQkFBbUM7QUFBQTtBQUFBLElBRTlDO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsTUFDUixZQUFZO0FBQUEsTUFDWixhQUFhO0FBQUEsTUFDYixVQUFVO0FBQUEsTUFDVixhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLFVBQVU7QUFBQSxNQUNWLGFBQWE7QUFBQSxJQUNmO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsWUFBWTtBQUFBLE1BQ1osYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLE1BQ1YsYUFBYTtBQUFBLElBQ2Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsTUFDUixZQUFZO0FBQUEsTUFDWixhQUFhO0FBQUEsTUFDYixVQUFVO0FBQUEsTUFDVixhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLFVBQVU7QUFBQSxNQUNWLGFBQWE7QUFBQSxJQUNmO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsWUFBWTtBQUFBLE1BQ1osYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLE1BQ1YsYUFBYTtBQUFBLElBQ2Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsTUFDUixZQUFZO0FBQUEsTUFDWixhQUFhO0FBQUEsTUFDYixVQUFVO0FBQUEsTUFDVixhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLFVBQVU7QUFBQSxNQUNWLGFBQWE7QUFBQSxJQUNmO0FBQUE7QUFBQSxJQUdBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsTUFDUixZQUFZO0FBQUEsTUFDWixhQUFhO0FBQUEsTUFDYixVQUFVO0FBQUEsTUFDVixhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLFVBQVU7QUFBQSxNQUNWLGFBQWE7QUFBQSxJQUNmO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsWUFBWTtBQUFBLE1BQ1osYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLE1BQ1YsYUFBYTtBQUFBLElBQ2Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsTUFDUixZQUFZO0FBQUEsTUFDWixhQUFhO0FBQUEsTUFDYixVQUFVO0FBQUEsTUFDVixhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLFVBQVU7QUFBQSxNQUNWLGFBQWE7QUFBQSxJQUNmO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsWUFBWTtBQUFBLE1BQ1osYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLE1BQ1YsYUFBYTtBQUFBLElBQ2Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsTUFDUixZQUFZO0FBQUEsTUFDWixhQUFhO0FBQUEsTUFDYixVQUFVO0FBQUEsTUFDVixhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLFVBQVU7QUFBQSxNQUNWLGFBQWE7QUFBQSxJQUNmO0FBQUE7QUFBQSxJQUdBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsTUFDUixZQUFZO0FBQUEsTUFDWixhQUFhO0FBQUEsTUFDYixVQUFVO0FBQUEsTUFDVixhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLFVBQVU7QUFBQSxNQUNWLGFBQWE7QUFBQSxJQUNmO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsWUFBWTtBQUFBLE1BQ1osYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLE1BQ1YsYUFBYTtBQUFBLElBQ2Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsTUFDUixZQUFZO0FBQUEsTUFDWixhQUFhO0FBQUEsTUFDYixVQUFVO0FBQUEsTUFDVixhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLFVBQVU7QUFBQSxNQUNWLGFBQWE7QUFBQSxJQUNmO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLE1BQ1IsWUFBWTtBQUFBLE1BQ1osYUFBYTtBQUFBLE1BQ2IsVUFBVTtBQUFBLE1BQ1YsYUFBYTtBQUFBLElBQ2Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixNQUFNO0FBQUEsTUFDTixRQUFRO0FBQUEsTUFDUixZQUFZO0FBQUEsTUFDWixhQUFhO0FBQUEsTUFDYixVQUFVO0FBQUEsTUFDVixhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE1BQU07QUFBQSxNQUNOLFFBQVE7QUFBQSxNQUNSLFlBQVk7QUFBQSxNQUNaLGFBQWE7QUFBQSxNQUNiLFVBQVU7QUFBQSxNQUNWLGFBQWE7QUFBQSxJQUNmO0FBQUEsRUFDRjtBQUVPLE1BQU0saUJBQWlDO0FBQUEsSUFDNUM7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLFVBQVU7QUFBQSxNQUNWLE1BQU07QUFBQSxNQUNOLGFBQWE7QUFBQSxNQUNiLFNBQVM7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsVUFBVTtBQUFBLE1BQ1YsTUFBTTtBQUFBLE1BQ04sYUFBYTtBQUFBLE1BQ2IsU0FBUztBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxVQUFVO0FBQUEsTUFDVixNQUFNO0FBQUEsTUFDTixhQUFhO0FBQUEsTUFDYixTQUFTO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLFVBQVU7QUFBQSxNQUNWLE1BQU07QUFBQSxNQUNOLGFBQWE7QUFBQSxNQUNiLFNBQVM7QUFBQSxJQUNYO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsVUFBVTtBQUFBLE1BQ1YsTUFBTTtBQUFBLE1BQ04sYUFBYTtBQUFBLE1BQ2IsU0FBUztBQUFBLElBQ1g7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxVQUFVO0FBQUEsTUFDVixNQUFNO0FBQUEsTUFDTixhQUFhO0FBQUEsTUFDYixTQUFTO0FBQUEsSUFDWDtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLFVBQVU7QUFBQSxNQUNWLE1BQU07QUFBQSxNQUNOLGFBQWE7QUFBQSxNQUNiLFNBQVM7QUFBQSxJQUNYO0FBQUEsRUFDRjtBQUVPLE1BQU0sb0JBQXVDO0FBQUE7QUFBQSxJQUVsRDtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsV0FBVztBQUFBLElBQ2I7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixRQUFRO0FBQUEsTUFDUixRQUFRO0FBQUEsTUFDUixXQUFXO0FBQUEsSUFDYjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLFdBQVc7QUFBQSxJQUNiO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsV0FBVztBQUFBLElBQ2I7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixRQUFRO0FBQUEsTUFDUixRQUFRO0FBQUEsTUFDUixXQUFXO0FBQUEsSUFDYjtBQUFBO0FBQUEsSUFHQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsV0FBVztBQUFBLElBQ2I7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixRQUFRO0FBQUEsTUFDUixRQUFRO0FBQUEsTUFDUixRQUFRO0FBQUEsTUFDUixXQUFXO0FBQUEsSUFDYjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLFFBQVE7QUFBQSxNQUNSLFdBQVc7QUFBQSxJQUNiO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsUUFBUTtBQUFBLE1BQ1IsV0FBVztBQUFBLElBQ2I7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Q0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRVIsWUFBWSxNQUFtQixXQUErQjtBQUM1RCxXQUFLLE9BQU87QUFDWixXQUFLLEtBQUs7QUFDVixXQUFLLFNBQVM7QUFBQSxJQUNoQjtBQUFBLElBRVEsV0FBaUI7QUFDdkIsV0FBSyxLQUFLLFlBQVk7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQTtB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aUJBQUssTUFBTSxRQUFRLEVBQUU7QUFBQSxVQUN2QjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLE9BQU8sTUFBTTtBQUNYLGVBQUssU0FBUztBQUFBLFFBQ2hCO0FBQUEsUUFDQSxRQUFRLE1BQU07QUFDWixlQUFLLFNBQVM7QUFBQSxRQUNoQjtBQUFBLFFBQ0EsWUFBWSxNQUFNLEtBQUssV0FBVztBQUFBLFFBQ2xDLGNBQWMsTUFBTSxLQUFLLGFBQWE7QUFBQSxRQUN0QyxVQUFVLENBQUMsV0FBMkIsS0FBSyxTQUFTLE1BQU07QUFBQSxRQUMxRCxjQUFjLE1BQU0sS0FBSyxhQUFhO0FBQUEsTUFDeEM7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLFFBQU0sWUFBWTtBQUNoQixRQUFJLFNBQVMsU0FBUyxTQUFTLE1BQU0sT0FBTztBQUMxQyxVQUFJO0FBQ0YsY0FBTSxTQUFTLE1BQU07QUFBQSxNQUN2QixRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxRQUFJLGtCQUFrQjtBQUFBLEVBQ3hCLEdBQUc7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
