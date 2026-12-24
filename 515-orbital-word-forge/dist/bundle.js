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

  // ../tmp/pf-build-phaser-shim-xMlKyO/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-xMlKyO/phaser-global-shim.cjs"(exports, module) {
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

  // src/audio/sfx.ts
  var SpaceportAudio = class {
    manager;
    bgmLoaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "orbital_word_forge_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async preload() {
      if (this.bgmLoaded) return;
      try {
        const res = await this.manager.load({
          bgm: "assets/audio/spaceport_bgm.mp3"
        });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    toggleMute() {
      this.manager.unlock();
      const muted = this.manager.toggleMute();
      if (!muted && this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 300 });
      }
      return muted;
    }
    isMuted() {
      return this.manager.isMuted();
    }
    getCtx() {
      if (this.manager.isMuted()) return null;
      this.manager.unlock();
      const ctx = this.manager.context;
      const out = this.manager.sfxGain;
      if (!ctx || !out || ctx.state === "suspended") return null;
      return { ctx, out };
    }
    /** Heavy metallic clunk + bolt lock when snapping a rocket stage */
    playBoltSnap() {
      const audio = this.getCtx();
      if (!audio) return;
      const { ctx, out } = audio;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(58, now + 0.09);
      gain.gain.setValueAtTime(0.45, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.11);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.12);
      const click = ctx.createOscillator();
      const clickGain = ctx.createGain();
      click.type = "square";
      click.frequency.setValueAtTime(740, now + 0.03);
      click.frequency.exponentialRampToValueAtTime(1180, now + 0.07);
      clickGain.gain.setValueAtTime(0.16, now + 0.03);
      clickGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.085);
      click.connect(clickGain);
      clickGain.connect(out);
      click.start(now + 0.03);
      click.stop(now + 0.09);
    }
    /** Crisp pneumatic release when unbolting a stage */
    playUnbolt() {
      const audio = this.getCtx();
      if (!audio) return;
      const { ctx, out } = audio;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(420, now);
      osc.frequency.exponentialRampToValueAtTime(180, now + 0.09);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.1);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.11);
    }
    /** Soft telemetry chime when the live meaning meter updates */
    playMeaningChime(positive) {
      const audio = this.getCtx();
      if (!audio) return;
      const { ctx, out } = audio;
      const now = ctx.currentTime;
      const freqs = positive ? [523.25, 659.25] : [330, 293.66];
      freqs.forEach((f, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        const t = now + idx * 0.055;
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.14, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.14);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.15);
      });
    }
    /** Booster ignition roar + ascending fanfare chord */
    playLaunchRoar() {
      const audio = this.getCtx();
      if (!audio) return;
      const { ctx, out } = audio;
      const now = ctx.currentTime;
      const bufferSize = Math.floor(ctx.sampleRate * 1.4);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * 0.9;
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(180, now);
      filter.frequency.exponentialRampToValueAtTime(720, now + 0.65);
      filter.frequency.exponentialRampToValueAtTime(260, now + 1.35);
      filter.Q.value = 0.85;
      const noiseGain = ctx.createGain();
      noiseGain.gain.setValueAtTime(0.02, now);
      noiseGain.gain.linearRampToValueAtTime(0.45, now + 0.16);
      noiseGain.gain.exponentialRampToValueAtTime(1e-3, now + 1.38);
      noise.connect(filter);
      filter.connect(noiseGain);
      noiseGain.connect(out);
      noise.start(now);
      noise.stop(now + 1.4);
      const notes = [392, 523.25, 659.25, 783.99];
      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const t = now + 0.06 + i * 0.085;
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.22, t);
        g.gain.exponentialRampToValueAtTime(1e-3, t + 0.36);
        osc.connect(g);
        g.connect(out);
        osc.start(t);
        osc.stop(t + 0.38);
      });
    }
    /** Sputtering misfire + metallic clatter when assembly is wrong */
    playMisfireClatter() {
      const audio = this.getCtx();
      if (!audio) return;
      const { ctx, out } = audio;
      const now = ctx.currentTime;
      const freqs = [240, 175, 130];
      freqs.forEach((f, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const t = now + i * 0.08;
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(f, t);
        osc.frequency.exponentialRampToValueAtTime(f * 0.68, t + 0.09);
        g.gain.setValueAtTime(0.2, t);
        g.gain.exponentialRampToValueAtTime(1e-3, t + 0.11);
        osc.connect(g);
        g.connect(out);
        osc.start(t);
        osc.stop(t + 0.12);
      });
    }
    /** Wind gust whoosh when hangar parts scramble */
    playWindGust() {
      const audio = this.getCtx();
      if (!audio) return;
      const { ctx, out } = audio;
      const now = ctx.currentTime;
      const bufferSize = Math.floor(ctx.sampleRate * 0.75);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(280, now);
      filter.frequency.exponentialRampToValueAtTime(1100, now + 0.3);
      filter.frequency.exponentialRampToValueAtTime(320, now + 0.72);
      filter.Q.value = 2.4;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.01, now);
      g.gain.linearRampToValueAtTime(0.28, now + 0.22);
      g.gain.exponentialRampToValueAtTime(1e-3, now + 0.74);
      src.connect(filter);
      filter.connect(g);
      g.connect(out);
      src.start(now);
      src.stop(now + 0.75);
    }
    /** Energy shimmer when spending a Fuel Cell for Stabilize + Hint */
    playFuelBoost() {
      const audio = this.getCtx();
      if (!audio) return;
      const { ctx, out } = audio;
      const now = ctx.currentTime;
      [587.33, 880, 1174.66].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        const t = now + i * 0.06;
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.18, t);
        g.gain.exponentialRampToValueAtTime(1e-3, t + 0.25);
        osc.connect(g);
        g.connect(out);
        osc.start(t);
        osc.stop(t + 0.26);
      });
    }
  };

  // src/systems/storage.ts
  var STORAGE_KEY = "orbital_word_forge_progress_v1";
  var DEFAULT_PROGRESS = {
    schemaVersion: 1,
    highScore: 0,
    bestStreak: 0,
    totalLaunches: 0,
    highestMilestone: 0
  };
  async function loadProgress() {
    const raw = await loadState(STORAGE_KEY, DEFAULT_PROGRESS);
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_PROGRESS };
    }
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
      bestStreak: Number.isFinite(raw.bestStreak) ? Math.max(0, Number(raw.bestStreak)) : 0,
      totalLaunches: Number.isFinite(raw.totalLaunches) ? Math.max(0, Number(raw.totalLaunches)) : 0,
      highestMilestone: Number.isFinite(raw.highestMilestone) ? Math.max(0, Number(raw.highestMilestone)) : 0
    };
  }
  async function saveProgress(progress) {
    await saveState(STORAGE_KEY, progress);
  }
  function bindProgressAutoSave(getSnapshot) {
    return registerAutoSave(() => ({ [STORAGE_KEY]: getSnapshot() }), {
      intervalMs: 12e3
    });
  }

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    audio;
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const { width, height } = this.scale;
      this.cameras.main.setBackgroundColor("#0b1024");
      const barW = Math.min(320, width * 0.6);
      const barBg = this.add.rectangle(width / 2, height / 2, barW, 14, 1976635).setStrokeStyle(2, 3729624);
      const barFill = this.add.rectangle(width / 2 - barW / 2 + 2, height / 2, 4, 10, 3729624).setOrigin(0, 0.5);
      const label = this.add.text(width / 2, height / 2 - 28, "INITIALIZING LAUNCHPAD...", {
        fontFamily: "ChakraPetch, system-ui, sans-serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#e2e8f0"
      }).setOrigin(0.5);
      this.load.on("progress", (v) => {
        barFill.width = Math.max(4, (barW - 4) * v);
      });
      this.load.once("complete", () => {
        barBg.destroy();
        barFill.destroy();
        label.destroy();
      });
      this.load.image("spaceport_bg", "assets/backgrounds/spaceport_bg.png");
      this.load.image("gantry_tower", "assets/sprites/gantry_tower.png");
      this.load.image("prefix_nosecone", "assets/sprites/prefix_nosecone.png");
      this.load.image("root_core", "assets/sprites/root_core.png");
      this.load.image("suffix_booster", "assets/sprites/suffix_booster.png");
      this.load.image("fuel_cell", "assets/sprites/fuel_cell.png");
    }
    create() {
      this.createParticleTextures();
      this.audio = new SpaceportAudio();
      const waitFonts = document.fonts && document.fonts.ready ? Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 900))]) : Promise.resolve();
      Promise.all([waitFonts, this.audio.preload(), loadProgress()]).then(([, , progress]) => {
        const payload = { audio: this.audio, progress };
        this.scene.start("SpaceportScene", payload);
      });
    }
    createParticleTextures() {
      if (!this.textures.exists("p_spark")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(16777215, 1);
        g.fillCircle(8, 8, 7);
        g.generateTexture("p_spark", 16, 16);
        g.destroy();
      }
      if (!this.textures.exists("p_smoke")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(14870768, 0.85);
        g.fillCircle(16, 16, 14);
        g.generateTexture("p_smoke", 32, 32);
        g.destroy();
      }
      if (!this.textures.exists("p_wind")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(9757439, 0.9);
        g.fillRoundedRect(0, 2, 48, 4, 2);
        g.generateTexture("p_wind", 48, 8);
        g.destroy();
      }
    }
  };

  // src/scenes/SpaceportScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/data/missions.ts
  var ORBIT_MILESTONES = [
    {
      id: 0,
      name: "LOW ORBIT",
      tierLabel: "G2 \u2022 LAUNCHPAD",
      altitudeKm: 200,
      minLaunches: 0,
      skyTint: 16777215,
      accentColor: "#38e8d8"
    },
    {
      id: 1,
      name: "STRATOSPHERE",
      tierLabel: "G3 \u2022 HIGH ALTITUDE",
      altitudeKm: 850,
      minLaunches: 6,
      skyTint: 14210815,
      accentColor: "#fbbf24"
    },
    {
      id: 2,
      name: "LUNAR TRANSFER",
      tierLabel: "G4 \u2022 CISLUNAR",
      altitudeKm: 38400,
      minLaunches: 12,
      skyTint: 11188479,
      accentColor: "#fb923c"
    },
    {
      id: 3,
      name: "DEEP SPACE",
      tierLabel: "G5 \u2022 INTERPLANETARY",
      altitudeKm: 42e4,
      minLaunches: 18,
      skyTint: 8162552,
      accentColor: "#c084fc"
    }
  ];
  var AFFIX_GLOSSARY = {
    "un-": { meaning: "not / reverse", role: "prefix" },
    "re-": { meaning: "again / back", role: "prefix" },
    "pre-": { meaning: "before", role: "prefix" },
    "dis-": { meaning: "not / opposite of", role: "prefix" },
    "in-": { meaning: "not", role: "prefix" },
    "im-": { meaning: "not", role: "prefix" },
    "-ful": { meaning: "full of", role: "suffix" },
    "-less": { meaning: "without", role: "suffix" },
    "-ly": { meaning: "in a ___ way", role: "suffix" },
    "-ness": { meaning: "state of being", role: "suffix" },
    "-able": { meaning: "able to be", role: "suffix" },
    "-ible": { meaning: "able to be", role: "suffix" }
  };
  var MISSIONS = [
    // === MILESTONE 0: LOW ORBIT (G2 — Single-Stage Foundations) ===
    {
      id: "m01_unhappy",
      milestoneId: 0,
      gradeLabel: "G2",
      brief: "not happy",
      root: "happy",
      rootMeaning: "feeling joy",
      targetPrefix: "un-",
      targetSuffix: null,
      targetWord: "unhappy",
      prefixOptions: ["un-", "re-", "pre-", "dis-"],
      suffixOptions: ["-ful", "-less", "-ly", "-ness"],
      hint: 'Prefix "un-" means "not". Leave the suffix booster empty!',
      knownCombos: {
        "|": { word: "happy", meaning: "feeling joy (root word)" },
        "|-ly": { word: "happily", meaning: "in a happy way" },
        "|-ness": { word: "happiness", meaning: "the state of being happy" },
        "un-|-ly": { word: "unhappily", meaning: "in a not happy way" },
        "un-|-ness": { word: "unhappiness", meaning: "the state of not being happy" }
      }
    },
    {
      id: "m02_careful",
      milestoneId: 0,
      gradeLabel: "G2",
      brief: "full of care",
      root: "care",
      rootMeaning: "attention & caution",
      targetPrefix: null,
      targetSuffix: "-ful",
      targetWord: "careful",
      prefixOptions: ["un-", "re-", "pre-", "dis-"],
      suffixOptions: ["-ful", "-less", "-ly", "-ness"],
      hint: 'Suffix "-ful" means "full of". No prefix nosecone needed!',
      knownCombos: {
        "|": { word: "care", meaning: "attention and caution (root word)" },
        "|-less": { word: "careless", meaning: "without care" }
      }
    },
    {
      id: "m03_rebuild",
      milestoneId: 0,
      gradeLabel: "G2",
      brief: "to build again",
      root: "build",
      rootMeaning: "construct or make",
      targetPrefix: "re-",
      targetSuffix: null,
      targetWord: "rebuild",
      prefixOptions: ["un-", "re-", "pre-", "dis-"],
      suffixOptions: ["-ful", "-less", "-able", "-ness"],
      hint: 'Prefix "re-" means "again". Leave the suffix slot empty!',
      knownCombos: {
        "|": { word: "build", meaning: "to construct or make (root word)" },
        "|-able": { word: "buildable", meaning: "able to be built" },
        "pre-|": { word: "prebuild", meaning: "to build beforehand" },
        "re-|-able": { word: "rebuildable", meaning: "able to be built again" }
      }
    },
    {
      id: "m04_fearless",
      milestoneId: 0,
      gradeLabel: "G2",
      brief: "without fear",
      root: "fear",
      rootMeaning: "feeling afraid",
      targetPrefix: null,
      targetSuffix: "-less",
      targetWord: "fearless",
      prefixOptions: ["un-", "re-", "pre-", "dis-"],
      suffixOptions: ["-ful", "-less", "-ly", "-ness"],
      hint: 'Suffix "-less" means "without". No prefix nosecone needed!',
      knownCombos: {
        "|": { word: "fear", meaning: "feeling afraid (root word)" },
        "|-ful": { word: "fearful", meaning: "full of fear" }
      }
    },
    {
      id: "m05_unlock",
      milestoneId: 0,
      gradeLabel: "G2",
      brief: "to open a lock",
      root: "lock",
      rootMeaning: "fasten shut",
      targetPrefix: "un-",
      targetSuffix: null,
      targetWord: "unlock",
      prefixOptions: ["un-", "re-", "pre-", "dis-"],
      suffixOptions: ["-ful", "-less", "-able", "-ly"],
      hint: 'Prefix "un-" reverses an action (the opposite of locking).',
      knownCombos: {
        "|": { word: "lock", meaning: "to fasten shut (root word)" },
        "re-|": { word: "relock", meaning: "to lock again" },
        "|-able": { word: "lockable", meaning: "able to be locked" },
        "un-|-able": { word: "unlockable", meaning: "able to be unlocked" }
      }
    },
    {
      id: "m06_helpful",
      milestoneId: 0,
      gradeLabel: "G2",
      brief: "full of help",
      root: "help",
      rootMeaning: "give aid",
      targetPrefix: null,
      targetSuffix: "-ful",
      targetWord: "helpful",
      prefixOptions: ["un-", "re-", "pre-", "dis-"],
      suffixOptions: ["-ful", "-less", "-ly", "-ness"],
      hint: 'Suffix "-ful" means "full of". Leave the prefix empty!',
      knownCombos: {
        "|": { word: "help", meaning: "to give aid (root word)" },
        "|-less": { word: "helpless", meaning: "without help" },
        "un-|-ful": { word: "unhelpful", meaning: "not helpful" }
      }
    },
    // === MILESTONE 1: STRATOSPHERE (G3 — Precision Affixes) ===
    {
      id: "m07_preview",
      milestoneId: 1,
      gradeLabel: "G3",
      brief: "to look at before",
      root: "view",
      rootMeaning: "look at or see",
      targetPrefix: "pre-",
      targetSuffix: null,
      targetWord: "preview",
      prefixOptions: ["pre-", "re-", "un-", "dis-"],
      suffixOptions: ["-ful", "-less", "-able", "-ly"],
      hint: 'Prefix "pre-" means "before". No suffix booster needed!',
      knownCombos: {
        "|": { word: "view", meaning: "to look at or see (root word)" },
        "re-|": { word: "review", meaning: "to look at again" },
        "|-able": { word: "viewable", meaning: "able to be viewed" },
        "pre-|-able": { word: "previewable", meaning: "able to be viewed before" }
      }
    },
    {
      id: "m08_disagree",
      milestoneId: 1,
      gradeLabel: "G3",
      brief: "to not agree",
      root: "agree",
      rootMeaning: "share the same view",
      targetPrefix: "dis-",
      targetSuffix: null,
      targetWord: "disagree",
      prefixOptions: ["dis-", "un-", "re-", "pre-"],
      suffixOptions: ["-able", "-ful", "-less", "-ly"],
      hint: 'Prefix "dis-" means "not" or "opposite of".',
      knownCombos: {
        "|": { word: "agree", meaning: "to share the same view (root word)" },
        "|-able": { word: "agreeable", meaning: "pleasant or willing to agree" },
        "dis-|-able": { word: "disagreeable", meaning: "unpleasant or not agreeable" }
      }
    },
    {
      id: "m09_quickly",
      milestoneId: 1,
      gradeLabel: "G3",
      brief: "in a quick way",
      root: "quick",
      rootMeaning: "fast",
      targetPrefix: null,
      targetSuffix: "-ly",
      targetWord: "quickly",
      prefixOptions: ["un-", "re-", "pre-", "dis-"],
      suffixOptions: ["-ly", "-ness", "-ful", "-less"],
      hint: 'Suffix "-ly" turns a word into "in a ___ way".',
      knownCombos: {
        "|": { word: "quick", meaning: "fast (root word)" },
        "|-ness": { word: "quickness", meaning: "the state of being quick" }
      }
    },
    {
      id: "m10_kindness",
      milestoneId: 1,
      gradeLabel: "G3",
      brief: "the state of being kind",
      root: "kind",
      rootMeaning: "gentle and caring",
      targetPrefix: null,
      targetSuffix: "-ness",
      targetWord: "kindness",
      prefixOptions: ["un-", "re-", "pre-", "dis-"],
      suffixOptions: ["-ness", "-ly", "-ful", "-less"],
      hint: 'Suffix "-ness" means "the state of being".',
      knownCombos: {
        "|": { word: "kind", meaning: "gentle and caring (root word)" },
        "|-ly": { word: "kindly", meaning: "in a kind way" },
        "un-|": { word: "unkind", meaning: "not kind" },
        "un-|-ness": { word: "unkindness", meaning: "the state of not being kind" },
        "un-|-ly": { word: "unkindly", meaning: "in a not kind way" }
      }
    },
    {
      id: "m11_preheat",
      milestoneId: 1,
      gradeLabel: "G3",
      brief: "to warm up beforehand",
      root: "heat",
      rootMeaning: "make warm",
      targetPrefix: "pre-",
      targetSuffix: null,
      targetWord: "preheat",
      prefixOptions: ["pre-", "re-", "un-", "dis-"],
      suffixOptions: ["-ful", "-less", "-ly", "-ness"],
      hint: 'Prefix "pre-" means "before" (warm up before cooking).',
      knownCombos: {
        "|": { word: "heat", meaning: "to make warm (root word)" },
        "re-|": { word: "reheat", meaning: "to warm up again" }
      }
    },
    {
      id: "m12_hopeless",
      milestoneId: 1,
      gradeLabel: "G3",
      brief: "without any hope",
      root: "hope",
      rootMeaning: "wish for good",
      targetPrefix: null,
      targetSuffix: "-less",
      targetWord: "hopeless",
      prefixOptions: ["un-", "re-", "pre-", "dis-"],
      suffixOptions: ["-less", "-ful", "-ly", "-ness"],
      hint: 'Suffix "-less" means "without". No prefix nosecone needed!',
      knownCombos: {
        "|": { word: "hope", meaning: "a wish for good (root word)" },
        "|-ful": { word: "hopeful", meaning: "full of hope" }
      }
    },
    // === MILESTONE 2: LUNAR TRANSFER (G4 — Dual-Stage Staging) ===
    {
      id: "m13_invisible",
      milestoneId: 2,
      gradeLabel: "G4",
      brief: "not able to be seen",
      root: "vis",
      rootMeaning: "to see",
      targetPrefix: "in-",
      targetSuffix: "-ible",
      targetWord: "invisible",
      prefixOptions: ["in-", "re-", "pre-", "dis-"],
      suffixOptions: ["-ible", "-ful", "-less", "-ness"],
      hint: 'Bolt BOTH stages: "in-" (not) + "vis" (see) + "-ible" (able to be).',
      knownCombos: {
        "|": { word: "vis", meaning: 'Latin root meaning "see" (needs affixes!)' },
        "|-ible": { word: "visible", meaning: "able to be seen" }
      }
    },
    {
      id: "m14_unbreakable",
      milestoneId: 2,
      gradeLabel: "G4",
      brief: "not able to be broken",
      root: "break",
      rootMeaning: "snap or shatter",
      targetPrefix: "un-",
      targetSuffix: "-able",
      targetWord: "unbreakable",
      prefixOptions: ["un-", "re-", "pre-", "dis-"],
      suffixOptions: ["-able", "-ful", "-less", "-ly"],
      hint: 'Combine "un-" (not) + "break" + "-able" (able to be).',
      knownCombos: {
        "|": { word: "break", meaning: "to snap or shatter (root word)" },
        "|-able": { word: "breakable", meaning: "able to be broken" }
      }
    },
    {
      id: "m15_replayable",
      milestoneId: 2,
      gradeLabel: "G4",
      brief: "able to be played again",
      root: "play",
      rootMeaning: "run or play",
      targetPrefix: "re-",
      targetSuffix: "-able",
      targetWord: "replayable",
      prefixOptions: ["re-", "un-", "pre-", "dis-"],
      suffixOptions: ["-able", "-ful", "-less", "-ly"],
      hint: 'Combine "re-" (again) + "play" + "-able" (able to be).',
      knownCombos: {
        "|": { word: "play", meaning: "to run or play (root word)" },
        "re-|": { word: "replay", meaning: "to play again" },
        "|-able": { word: "playable", meaning: "able to be played" },
        "|-ful": { word: "playful", meaning: "full of play and fun" },
        "un-|-able": { word: "unplayable", meaning: "not able to be played" }
      }
    },
    {
      id: "m16_disrespectful",
      milestoneId: 2,
      gradeLabel: "G4",
      brief: "not showing respect",
      root: "respect",
      rootMeaning: "polite regard",
      targetPrefix: "dis-",
      targetSuffix: "-ful",
      targetWord: "disrespectful",
      prefixOptions: ["dis-", "re-", "pre-", "in-"],
      suffixOptions: ["-ful", "-less", "-ly", "-ness"],
      hint: 'Use "dis-" (opposite of) + "respect" + "-ful" (showing/full of).',
      knownCombos: {
        "|": { word: "respect", meaning: "polite regard (root word)" },
        "dis-|": { word: "disrespect", meaning: "lack of respect (noun/verb)" },
        "|-ful": { word: "respectful", meaning: "full of respect" }
      }
    },
    {
      id: "m17_unkindness",
      milestoneId: 2,
      gradeLabel: "G4",
      brief: "the state of not being kind",
      root: "kind",
      rootMeaning: "gentle and caring",
      targetPrefix: "un-",
      targetSuffix: "-ness",
      targetWord: "unkindness",
      prefixOptions: ["un-", "dis-", "re-", "pre-"],
      suffixOptions: ["-ness", "-ly", "-ful", "-less"],
      hint: 'Combine "un-" (not) + "kind" + "-ness" (state of being).',
      knownCombos: {
        "|": { word: "kind", meaning: "gentle and caring (root word)" },
        "un-|": { word: "unkind", meaning: "not kind" },
        "|-ness": { word: "kindness", meaning: "the state of being kind" },
        "|-ly": { word: "kindly", meaning: "in a kind way" },
        "un-|-ly": { word: "unkindly", meaning: "in a not kind way" }
      }
    },
    {
      id: "m18_impolitely",
      milestoneId: 2,
      gradeLabel: "G4",
      brief: "in a not polite way",
      root: "polite",
      rootMeaning: "courteous",
      targetPrefix: "im-",
      targetSuffix: "-ly",
      targetWord: "impolitely",
      prefixOptions: ["im-", "re-", "pre-", "dis-"],
      suffixOptions: ["-ly", "-ness", "-ful", "-less"],
      hint: 'Use "im-" (not, used before p) + "polite" + "-ly" (in a ___ way).',
      knownCombos: {
        "|": { word: "polite", meaning: "courteous (root word)" },
        "im-|": { word: "impolite", meaning: "not polite" },
        "|-ly": { word: "politely", meaning: "in a polite way" },
        "|-ness": { word: "politeness", meaning: "the state of being polite" },
        "im-|-ness": { word: "impoliteness", meaning: "the state of being not polite" }
      }
    },
    // === MILESTONE 3: DEEP SPACE (G5 — Master Linguistic Forge) ===
    {
      id: "m19_reusable",
      milestoneId: 3,
      gradeLabel: "G5",
      brief: "able to be used again",
      root: "use",
      rootMeaning: "put to work",
      targetPrefix: "re-",
      targetSuffix: "-able",
      targetWord: "reusable",
      prefixOptions: ["re-", "un-", "pre-", "dis-"],
      suffixOptions: ["-able", "-ful", "-less", "-ness"],
      hint: 'Combine "re-" (again) + "use" + "-able" (able to be).',
      knownCombos: {
        "|": { word: "use", meaning: "to put to work (root word)" },
        "re-|": { word: "reuse", meaning: "to use again" },
        "|-able": { word: "usable", meaning: "able to be used" },
        "|-ful": { word: "useful", meaning: "full of use / helpful" },
        "|-less": { word: "useless", meaning: "without use" },
        "un-|-able": { word: "unusable", meaning: "not able to be used" }
      }
    },
    {
      id: "m20_incorrectly",
      milestoneId: 3,
      gradeLabel: "G5",
      brief: "in a way that is not right",
      root: "correct",
      rootMeaning: "right or accurate",
      targetPrefix: "in-",
      targetSuffix: "-ly",
      targetWord: "incorrectly",
      prefixOptions: ["in-", "re-", "pre-", "dis-"],
      suffixOptions: ["-ly", "-ness", "-able", "-less"],
      hint: 'Combine "in-" (not) + "correct" + "-ly" (in a ___ way).',
      knownCombos: {
        "|": { word: "correct", meaning: "right or accurate (root word)" },
        "in-|": { word: "incorrect", meaning: "not right" },
        "|-ly": { word: "correctly", meaning: "in a right way" },
        "|-ness": { word: "correctness", meaning: "the state of being right" },
        "|-able": { word: "correctable", meaning: "able to be fixed" }
      }
    },
    {
      id: "m21_predictable",
      milestoneId: 3,
      gradeLabel: "G5",
      brief: "able to be told beforehand",
      root: "dict",
      rootMeaning: "to say or tell",
      targetPrefix: "pre-",
      targetSuffix: "-able",
      targetWord: "predictable",
      prefixOptions: ["pre-", "re-", "un-", "in-"],
      suffixOptions: ["-able", "-ful", "-less", "-ness"],
      hint: 'Combine "pre-" (before) + "dict" (tell) + "-able" (able to be).',
      knownCombos: {
        "|": { word: "dict", meaning: 'Latin root meaning "tell" (needs affixes!)' },
        "pre-|": { word: "predict", meaning: "to tell beforehand" }
      }
    },
    {
      id: "m22_uncomfortable",
      milestoneId: 3,
      gradeLabel: "G5",
      brief: "not feeling at ease",
      root: "comfort",
      rootMeaning: "ease and coziness",
      targetPrefix: "un-",
      targetSuffix: "-able",
      targetWord: "uncomfortable",
      prefixOptions: ["un-", "re-", "pre-", "in-"],
      suffixOptions: ["-able", "-ful", "-less", "-ly"],
      hint: 'Combine "un-" (not) + "comfort" + "-able" (giving/feeling).',
      knownCombos: {
        "|": { word: "comfort", meaning: "ease and coziness (root word)" },
        "|-able": { word: "comfortable", meaning: "feeling at ease" },
        "dis-|": { word: "discomfort", meaning: "lack of comfort" }
      }
    },
    {
      id: "m23_impassable",
      milestoneId: 3,
      gradeLabel: "G5",
      brief: "not able to be crossed",
      root: "pass",
      rootMeaning: "go across or through",
      targetPrefix: "im-",
      targetSuffix: "-able",
      targetWord: "impassable",
      prefixOptions: ["im-", "re-", "pre-", "dis-"],
      suffixOptions: ["-able", "-ful", "-less", "-ness"],
      hint: 'Combine "im-" (not, before p) + "pass" + "-able" (able to be).',
      knownCombos: {
        "|": { word: "pass", meaning: "to go across (root word)" },
        "|-able": { word: "passable", meaning: "able to be crossed" },
        "re-|": { word: "repass", meaning: "to cross again" }
      }
    },
    {
      id: "m24_dishonestly",
      milestoneId: 3,
      gradeLabel: "G5",
      brief: "in a way that is not truthful",
      root: "honest",
      rootMeaning: "truthful",
      targetPrefix: "dis-",
      targetSuffix: "-ly",
      targetWord: "dishonestly",
      prefixOptions: ["dis-", "re-", "pre-", "im-"],
      suffixOptions: ["-ly", "-ness", "-ful", "-less"],
      hint: 'Combine "dis-" (not) + "honest" + "-ly" (in a ___ way).',
      knownCombos: {
        "|": { word: "honest", meaning: "truthful (root word)" },
        "dis-|": { word: "dishonest", meaning: "not truthful" },
        "|-ly": { word: "honestly", meaning: "in a truthful way" }
      }
    }
  ];
  function getMilestoneForLaunches(launches) {
    let active = ORBIT_MILESTONES[0];
    for (const m of ORBIT_MILESTONES) {
      if (launches >= m.minLaunches) {
        active = m;
      }
    }
    return active;
  }
  function combineSpelling(prefix, root, suffix) {
    const pre = prefix ? prefix.replace(/-$/, "") : "";
    const suf = suffix ? suffix.replace(/^-/, "") : "";
    let base = root;
    if (suf) {
      if (base.endsWith("y") && !/[aeiou]y$/.test(base) && (suf === "ly" || suf === "ness" || suf === "ful")) {
        base = base.slice(0, -1) + "i";
      } else if (base.endsWith("e") && (suf === "able" || suf === "ible") && !base.endsWith("ee")) {
        base = base.slice(0, -1);
      }
    }
    return `${pre}${base}${suf}`;
  }
  function evaluateAssembly(mission, prefix, suffix) {
    const parts = [];
    if (prefix) parts.push(prefix);
    parts.push(mission.root);
    if (suffix) parts.push(suffix);
    const formula = parts.join(" + ");
    const isExactMatch = prefix === mission.targetPrefix && suffix === mission.targetSuffix;
    if (isExactMatch) {
      return {
        formula,
        assembledWord: mission.targetWord,
        liveMeaning: mission.brief,
        isValidWord: true,
        isExactMatch: true,
        status: "match"
      };
    }
    const key = `${prefix ?? ""}|${suffix ?? ""}`;
    const known = mission.knownCombos?.[key];
    if (known) {
      return {
        formula,
        assembledWord: known.word,
        liveMeaning: known.meaning,
        isValidWord: true,
        isExactMatch: false,
        status: !prefix && !suffix ? "empty" : "valid_other"
      };
    }
    const combined = combineSpelling(prefix, mission.root, suffix);
    if (!prefix && !suffix) {
      return {
        formula,
        assembledWord: mission.root,
        liveMeaning: `${mission.rootMeaning} (bolt affix stages!)`,
        isValidWord: true,
        isExactMatch: false,
        status: "empty"
      };
    }
    const pMean = prefix ? AFFIX_GLOSSARY[prefix]?.meaning : null;
    const sMean = suffix ? AFFIX_GLOSSARY[suffix]?.meaning : null;
    const breakdown = [pMean, `"${mission.root}"`, sMean].filter(Boolean).join(" + ");
    return {
      formula,
      assembledWord: combined,
      liveMeaning: `Mismatched assembly (${breakdown})`,
      isValidWord: false,
      isExactMatch: false,
      status: "invalid"
    };
  }

  // src/scenes/SpaceportScene.ts
  var SpaceportScene = class extends import_phaser2.default.Scene {
    audio;
    progress = { ...DEFAULT_PROGRESS };
    unsubscribeAutoSave = null;
    // Game state
    screen = "title";
    score = 0;
    lives = 3;
    streak = 0;
    fuelCells = 0;
    launchesCompleted = 0;
    missionIndex = 0;
    mountedPrefix = null;
    mountedSuffix = null;
    isLaunching = false;
    isMisfiring = false;
    isPaused = false;
    hintUsedThisMission = false;
    // Wind gauge state
    windPhase = 0;
    windLevel = 0.2;
    windGustCooldown = 14;
    windStabilizedSec = 0;
    // Gamepad polling state
    lastGamepadButtons = [];
    // Background & world objects
    bgImage;
    skyOverlay;
    starSprites = [];
    windStreakTimer = 0;
    gantry;
    gantryBeacon;
    padGlow;
    // Rocket assembly container & slots
    rocketContainer;
    prefixSlotZone;
    prefixSlotLabel;
    suffixSlotZone;
    suffixSlotLabel;
    rootSprite;
    rootLabelBg;
    rootLabelText;
    prefixMountedContainer;
    prefixMountedSprite;
    prefixMountedLabel;
    suffixMountedContainer;
    suffixMountedSprite;
    suffixMountedLabel;
    baseNozzleGraphic;
    launchFlameEmitter;
    launchSmokeEmitter;
    // Wind gauge HUD
    windContainer;
    windPanelBg;
    windTitleText;
    windValueText;
    windBarFill;
    windBarBg;
    // Top HUD bar
    hudContainer;
    hudBg;
    scoreText;
    streakText;
    milestoneText;
    milestoneSubText;
    milestoneBarBg;
    milestoneBarFill;
    fuelIcons = [];
    muteBtn;
    muteBtnText;
    // Right-side Mission Control & Hangar
    uiContainer;
    briefBg;
    briefHeaderText;
    briefBodyText;
    briefRootText;
    meterBg;
    meterFormulaText;
    meterWordText;
    meterMeaningText;
    meterStatusBadge;
    feedbackText;
    trayBg;
    prefixRowTitle;
    suffixRowTitle;
    prefixClearBtn;
    suffixClearBtn;
    hangarCards = [];
    igniteBtn;
    igniteBtnBg;
    igniteBtnLabel;
    boostBtn;
    boostBtnBg;
    boostBtnLabel;
    // Banners & overlays
    bannerContainer;
    bannerBg;
    bannerText;
    titleOverlay;
    gameoverOverlay;
    gameoverStatsText;
    layout;
    isCoarsePointer = false;
    constructor() {
      super({ key: "SpaceportScene" });
    }
    init(data) {
      if (data?.audio) {
        this.audio = data.audio;
      } else if (!this.audio) {
        this.audio = new SpaceportAudio();
      }
      if (data?.progress) {
        this.progress = { ...DEFAULT_PROGRESS, ...data.progress };
      }
      this.screen = "title";
      this.score = 0;
      this.lives = 3;
      this.streak = 0;
      this.fuelCells = 0;
      this.launchesCompleted = 0;
      this.missionIndex = 0;
      this.mountedPrefix = null;
      this.mountedSuffix = null;
      this.isLaunching = false;
      this.isMisfiring = false;
      this.isPaused = false;
      this.hintUsedThisMission = false;
      this.windPhase = 0;
      this.windLevel = 0.22;
      this.windGustCooldown = 14;
      this.windStabilizedSec = 0;
      this.hangarCards = [];
      this.starSprites = [];
      this.fuelIcons = [];
      this.isCoarsePointer = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
    }
    create() {
      this.layout = this.computeLayout(this.scale.width, this.scale.height);
      this.createBackground();
      this.createLaunchpadAndRocket();
      this.createWindGauge();
      this.createTopHud();
      this.createControlPanels();
      this.createMilestoneBanner();
      this.createTitleOverlay();
      this.createGameOverOverlay();
      this.applyLayout();
      this.loadMission(0);
      this.setGameplayVisible(false);
      this.bindKeyboard();
      const onResize = (gameSize) => {
        if (!this.scene || !this.scene.isActive()) return;
        this.layout = this.computeLayout(gameSize.width, gameSize.height);
        this.applyLayout();
      };
      this.scale.on("resize", onResize);
      this.unsubscribeAutoSave = bindProgressAutoSave(() => this.buildProgressSnapshot());
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        if (this.unsubscribeAutoSave) {
          this.unsubscribeAutoSave();
          this.unsubscribeAutoSave = null;
        }
      });
      this.registerWindowGameHandle();
    }
    update(_time, deltaMs) {
      if (this.isPaused) return;
      const dt = Math.min(deltaMs / 1e3, 0.1);
      this.stepSimulation(dt);
      this.pollHardwareGamepad();
    }
    stepSimulation(dt) {
      for (let i = 0; i < this.starSprites.length; i++) {
        const s = this.starSprites[i];
        s.obj.alpha = s.baseAlpha + Math.sin(this.time.now * 2e-3 * s.speed + i) * 0.25;
      }
      if (this.gantryBeacon) {
        this.gantryBeacon.alpha = 0.45 + 0.55 * Math.abs(Math.sin(this.time.now * 4e-3));
      }
      if (this.screen === "playing" && !this.isLaunching && !this.isMisfiring) {
        this.updateWind(dt);
      }
      this.windStreakTimer -= dt;
      const streakInterval = this.windLevel > 0.65 ? 0.18 : 0.75;
      if (this.windStreakTimer <= 0 && this.screen === "playing") {
        this.windStreakTimer = streakInterval;
        this.spawnWindStreak();
      }
    }
    updateWind(dt) {
      if (this.windStabilizedSec > 0) {
        this.windStabilizedSec = Math.max(0, this.windStabilizedSec - dt);
        this.windLevel = import_phaser2.default.Math.Linear(this.windLevel, 0.12, dt * 3);
        this.updateWindGaugeVisuals();
        return;
      }
      this.windPhase += dt * 0.9;
      this.windGustCooldown -= dt;
      if (this.windGustCooldown <= 3.5 && this.windGustCooldown > 0) {
        const ramp = 1 - this.windGustCooldown / 3.5;
        this.windLevel = import_phaser2.default.Math.Clamp(0.45 + ramp * 0.52 + Math.sin(this.windPhase * 5) * 0.04, 0, 1);
      } else if (this.windGustCooldown <= 0) {
        this.windLevel = 1;
        this.triggerWindGust();
        const milestone = getMilestoneForLaunches(this.launchesCompleted);
        this.windGustCooldown = Math.max(11, 17 - milestone.id * 1.5);
      } else {
        const target = 0.22 + 0.16 * Math.sin(this.windPhase) + 0.08 * Math.cos(this.windPhase * 2.3);
        this.windLevel = import_phaser2.default.Math.Linear(this.windLevel, import_phaser2.default.Math.Clamp(target, 0.08, 0.55), dt * 2.5);
      }
      this.updateWindGaugeVisuals();
    }
    triggerWindGust() {
      if (this.screen !== "playing" || this.isLaunching || this.windStabilizedSec > 0) return;
      this.audio.playWindGust();
      this.cameras.main.shake(220, 4e-3);
      for (let i = 0; i < 6; i++) {
        this.spawnWindStreak(true);
      }
      ["prefix", "suffix"].forEach((type) => {
        const unmounted = this.hangarCards.filter((c) => c.type === type && !c.mounted);
        if (unmounted.length < 2) return;
        const slots = unmounted.map((c) => c.slotIndex);
        for (let i = slots.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [slots[i], slots[j]] = [slots[j], slots[i]];
        }
        unmounted.forEach((card, idx) => {
          card.slotIndex = slots[idx];
          const pos = this.getCardHomePosition(card.type, card.slotIndex);
          card.homeX = pos.x;
          card.homeY = pos.y;
          this.tweens.killTweensOf(card.container);
          this.tweens.add({
            targets: card.container,
            x: card.homeX,
            y: card.homeY,
            angle: { from: import_phaser2.default.Math.Between(-10, 10), to: 0 },
            duration: 380,
            ease: "Back.easeOut"
          });
        });
      });
      this.showFeedback("WIND GUST! Unbolted hangar parts scrambled!", "#38e8d8");
    }
    spawnWindStreak(intense = false) {
      const y = import_phaser2.default.Math.Between(Math.floor(this.layout.hudH + 20), Math.floor(this.layout.groundY - 40));
      const streak = this.add.image(-60, y, "p_wind").setDepth(4);
      streak.setScale(intense ? import_phaser2.default.Math.FloatBetween(1.6, 2.8) : import_phaser2.default.Math.FloatBetween(0.8, 1.4), 0.7);
      streak.setAlpha(intense ? 0.55 : 0.22);
      this.tweens.add({
        targets: streak,
        x: this.layout.w + 100,
        duration: intense ? import_phaser2.default.Math.Between(360, 580) : import_phaser2.default.Math.Between(900, 1400),
        onComplete: () => streak.destroy()
      });
    }
    computeLayout(w, h) {
      const compact = h < 480 || w < 760;
      const hudH = compact ? 50 : 62;
      const padX = Math.round(w * (compact ? 0.26 : 0.27));
      const groundY = Math.round(h * 0.87);
      const availRocketH = Math.max(170, groundY - hudH - 36);
      const stageStepY = Math.min(compact ? 82 : 128, Math.floor(availRocketH / 3.15));
      const stageScale = stageStepY / 215;
      const suffixY = groundY - Math.round(stageStepY * 0.56);
      const rootY = suffixY - stageStepY;
      const prefixY = rootY - stageStepY;
      const panelX = Math.round(w * (compact ? 0.45 : 0.47));
      const rightMargin = compact ? 12 : 20;
      const panelW = Math.max(280, w - panelX - rightMargin);
      const panelTop = hudH + (compact ? 8 : 14);
      const usableH = h - panelTop - (compact ? 10 : 16);
      const briefH = Math.round(usableH * (compact ? 0.2 : 0.2));
      const gap = compact ? 5 : 10;
      const meterY = panelTop + briefH + gap;
      const meterH = Math.round(usableH * (compact ? 0.24 : 0.23));
      const trayY = meterY + meterH + gap;
      const actionH = compact ? 42 : 56;
      const actionY = panelTop + usableH - actionH;
      const trayH = Math.max(92, actionY - trayY - gap);
      return {
        w,
        h,
        compact,
        hudH,
        padX,
        groundY,
        stageScale,
        stageStepY,
        rootY,
        prefixY,
        suffixY,
        panelX,
        panelW,
        panelTop,
        briefH,
        meterY,
        meterH,
        trayY,
        trayH,
        actionY,
        actionH
      };
    }
    createBackground() {
      this.bgImage = this.add.image(0, 0, "spaceport_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.skyOverlay = this.add.rectangle(0, 0, 100, 100, 725028, 0).setOrigin(0, 0).setDepth(1);
      for (let i = 0; i < 36; i++) {
        const star = this.add.circle(
          import_phaser2.default.Math.Between(10, 1400),
          import_phaser2.default.Math.Between(40, 320),
          import_phaser2.default.Math.FloatBetween(1, 2.2),
          i % 4 === 0 ? 16707722 : 14742270,
          0.7
        ).setDepth(2);
        this.starSprites.push({
          obj: star,
          baseAlpha: import_phaser2.default.Math.FloatBetween(0.35, 0.7),
          speed: import_phaser2.default.Math.FloatBetween(0.7, 2)
        });
      }
    }
    createLaunchpadAndRocket() {
      this.padGlow = this.add.ellipse(0, 0, 160, 26, 16486972, 0.22).setDepth(3);
      this.gantry = this.add.image(0, 0, "gantry_tower").setOrigin(0.5, 1).setDepth(5);
      this.gantryBeacon = this.add.circle(0, 0, 5, 16731469, 0.9).setDepth(6);
      this.launchSmokeEmitter = this.add.particles(0, 0, "p_smoke", {
        speed: { min: 40, max: 160 },
        angle: { min: 65, max: 115 },
        scale: { start: 0.7, end: 2.3 },
        alpha: { start: 0.7, end: 0 },
        lifespan: 700,
        tint: [14870768, 9741240, 16708551],
        emitting: false
      }).setDepth(7);
      this.launchFlameEmitter = this.add.particles(0, 0, "p_spark", {
        speed: { min: 140, max: 320 },
        angle: { min: 78, max: 102 },
        scale: { start: 1.5, end: 0.2 },
        alpha: { start: 1, end: 0 },
        lifespan: 380,
        tint: [16707722, 16347926, 15680580],
        blendMode: "ADD",
        emitting: false
      }).setDepth(8);
      this.prefixSlotZone = this.add.graphics().setDepth(6);
      this.prefixSlotLabel = this.add.text(0, 0, "PREFIX SLOT\n(optional)", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#67e8f9",
        align: "center"
      }).setOrigin(0.5).setDepth(7);
      this.suffixSlotZone = this.add.graphics().setDepth(6);
      this.suffixSlotLabel = this.add.text(0, 0, "SUFFIX SLOT\n(optional)", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#fdba74",
        align: "center"
      }).setOrigin(0.5).setDepth(7);
      this.rocketContainer = this.add.container(0, 0).setDepth(10);
      this.baseNozzleGraphic = this.add.graphics();
      this.rocketContainer.add(this.baseNozzleGraphic);
      this.suffixMountedContainer = this.add.container(0, 0).setVisible(false);
      this.suffixMountedSprite = this.add.image(0, 0, "suffix_booster").setOrigin(0.5, 0.5);
      this.suffixMountedLabel = this.add.text(0, -14, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "34px",
        fontStyle: "bold",
        color: "#ffffff",
        stroke: "#1e1b4b",
        strokeThickness: 7
      }).setOrigin(0.5);
      this.suffixMountedContainer.add([this.suffixMountedSprite, this.suffixMountedLabel]);
      this.suffixMountedSprite.setInteractive({ useHandCursor: true });
      this.suffixMountedSprite.on("pointerdown", () => {
        if (this.screen === "playing" && !this.isLaunching && this.mountedSuffix) {
          this.unmountAffix("suffix");
        }
      });
      this.rootSprite = this.add.image(0, 0, "root_core").setOrigin(0.5, 0.5);
      this.rootLabelBg = this.add.graphics();
      this.rootLabelText = this.add.text(0, 0, "ROOT", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "20px",
        fontStyle: "bold",
        color: "#0f172a"
      }).setOrigin(0.5);
      this.prefixMountedContainer = this.add.container(0, 0).setVisible(false);
      this.prefixMountedSprite = this.add.image(0, 0, "prefix_nosecone").setOrigin(0.5, 0.5);
      this.prefixMountedLabel = this.add.text(0, 32, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "34px",
        fontStyle: "bold",
        color: "#ffffff",
        stroke: "#0f172a",
        strokeThickness: 7
      }).setOrigin(0.5);
      this.prefixMountedContainer.add([this.prefixMountedSprite, this.prefixMountedLabel]);
      this.prefixMountedSprite.setInteractive({ useHandCursor: true });
      this.prefixMountedSprite.on("pointerdown", () => {
        if (this.screen === "playing" && !this.isLaunching && this.mountedPrefix) {
          this.unmountAffix("prefix");
        }
      });
      this.rocketContainer.add([
        this.suffixMountedContainer,
        this.rootSprite,
        this.rootLabelBg,
        this.rootLabelText,
        this.prefixMountedContainer
      ]);
    }
    createWindGauge() {
      this.windContainer = this.add.container(0, 0).setDepth(20);
      this.windPanelBg = this.add.graphics();
      this.windTitleText = this.add.text(10, 7, "WIND GAUGE", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#94a3b8"
      }).setOrigin(0, 0);
      this.windValueText = this.add.text(146, 7, "12 KT", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#38e8d8"
      }).setOrigin(1, 0);
      this.windBarBg = this.add.rectangle(10, 29, 136, 10, 988970).setOrigin(0, 0.5).setStrokeStyle(1, 3359061);
      this.windBarFill = this.add.rectangle(11, 29, 24, 8, 3729624).setOrigin(0, 0.5);
      this.windContainer.add([
        this.windPanelBg,
        this.windTitleText,
        this.windValueText,
        this.windBarBg,
        this.windBarFill
      ]);
    }
    createTopHud() {
      this.hudContainer = this.add.container(0, 0).setDepth(30);
      this.hudBg = this.add.graphics();
      this.scoreText = this.add.text(16, 10, "SCORE 0", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#f8fafc"
      }).setOrigin(0, 0);
      this.streakText = this.add.text(16, 34, "STREAK 0 \u2022 x1.0", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#fbbf24"
      }).setOrigin(0, 0);
      this.milestoneText = this.add.text(0, 8, "LOW ORBIT", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "17px",
        fontStyle: "bold",
        color: "#38e8d8"
      }).setOrigin(0.5, 0);
      this.milestoneSubText = this.add.text(0, 29, "0 / 6 LAUNCHES", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: "#cbd5e1"
      }).setOrigin(0.5, 0);
      this.milestoneBarBg = this.add.rectangle(0, 48, 160, 6, 1976635).setOrigin(0.5, 0.5);
      this.milestoneBarFill = this.add.rectangle(0, 48, 4, 6, 3729624).setOrigin(0, 0.5);
      this.hudContainer.add([
        this.hudBg,
        this.scoreText,
        this.streakText,
        this.milestoneText,
        this.milestoneSubText,
        this.milestoneBarBg,
        this.milestoneBarFill
      ]);
      for (let i = 0; i < 3; i++) {
        const icon = this.add.image(0, 0, "fuel_cell").setOrigin(0.5, 0.5);
        this.fuelIcons.push(icon);
        this.hudContainer.add(icon);
      }
      this.muteBtn = this.add.container(0, 0);
      const muteBg = this.add.rectangle(0, 0, 68, 34, 1976635, 0.92).setStrokeStyle(1.5, 4674921);
      this.muteBtnText = this.add.text(0, 0, "SFX ON", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#e2e8f0"
      }).setOrigin(0.5);
      this.muteBtn.add([muteBg, this.muteBtnText]);
      muteBg.setInteractive({ useHandCursor: true });
      muteBg.on("pointerdown", () => {
        const muted = this.audio.toggleMute();
        this.muteBtnText.setText(muted ? "MUTED" : "SFX ON");
        this.muteBtnText.setColor(muted ? "#f87171" : "#e2e8f0");
      });
      this.hudContainer.add(this.muteBtn);
    }
    createControlPanels() {
      this.uiContainer = this.add.container(0, 0).setDepth(20);
      this.briefBg = this.add.graphics();
      this.briefHeaderText = this.add.text(0, 0, "MISSION BRIEF #01 \u2022 G2", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#38e8d8"
      }).setOrigin(0, 0);
      this.briefBodyText = this.add.text(0, 0, '"not happy"', {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "24px",
        fontStyle: "bold",
        color: "#fef08a"
      }).setOrigin(0, 0);
      this.briefRootText = this.add.text(0, 0, "ROOT CORE: happy (feeling joy)", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        color: "#cbd5e1"
      }).setOrigin(0, 0);
      this.meterBg = this.add.graphics();
      this.meterFormulaText = this.add.text(0, 0, "LIVE MEANING METER \u2022 [happy]", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#94a3b8"
      }).setOrigin(0, 0);
      this.meterStatusBadge = this.add.text(0, 0, "STANDBY", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#94a3b8"
      }).setOrigin(1, 0);
      this.meterWordText = this.add.text(0, 0, "HAPPY", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "22px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(0, 0);
      this.meterMeaningText = this.add.text(0, 0, "feeling joy", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        color: "#e2e8f0"
      }).setOrigin(0, 0);
      this.feedbackText = this.add.text(0, 0, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#fbbf24"
      }).setOrigin(0, 0);
      this.trayBg = this.add.graphics();
      this.prefixRowTitle = this.add.text(0, 0, "PREFIX NOSECONES (TOP STAGE)", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#5eead4"
      }).setOrigin(0, 0);
      this.suffixRowTitle = this.add.text(0, 0, "SUFFIX BOOSTERS (BOTTOM STAGE)", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#fdba74"
      }).setOrigin(0, 0);
      this.prefixClearBtn = this.createMiniClearButton("NO PREFIX", 1013358, () => {
        if (this.screen === "playing" && !this.isLaunching) this.unmountAffix("prefix");
      });
      this.suffixClearBtn = this.createMiniClearButton("NO SUFFIX", 12730636, () => {
        if (this.screen === "playing" && !this.isLaunching) this.unmountAffix("suffix");
      });
      this.igniteBtn = this.add.container(0, 0);
      this.igniteBtnBg = this.add.graphics();
      this.igniteBtnLabel = this.add.text(0, 0, "IGNITE & LAUNCH", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "20px",
        fontStyle: "bold",
        color: "#0f172a"
      }).setOrigin(0.5);
      this.igniteBtn.add([this.igniteBtnBg, this.igniteBtnLabel]);
      this.boostBtn = this.add.container(0, 0);
      this.boostBtnBg = this.add.graphics();
      this.boostBtnLabel = this.add.text(0, 0, "FUEL BOOST (0)", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#e2e8f0"
      }).setOrigin(0.5);
      this.boostBtn.add([this.boostBtnBg, this.boostBtnLabel]);
      this.uiContainer.add([
        this.briefBg,
        this.briefHeaderText,
        this.briefBodyText,
        this.briefRootText,
        this.meterBg,
        this.meterFormulaText,
        this.meterStatusBadge,
        this.meterWordText,
        this.meterMeaningText,
        this.feedbackText,
        this.trayBg,
        this.prefixRowTitle,
        this.suffixRowTitle,
        this.prefixClearBtn,
        this.suffixClearBtn,
        this.igniteBtn,
        this.boostBtn
      ]);
    }
    createMiniClearButton(text, tint, onClick) {
      const c = this.add.container(0, 0);
      const bg = this.add.rectangle(0, 0, 82, 22, tint, 0.35).setStrokeStyle(1, tint);
      const label = this.add.text(0, 0, text, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#f8fafc"
      }).setOrigin(0.5);
      bg.setInteractive({ useHandCursor: true });
      bg.on("pointerdown", onClick);
      c.add([bg, label]);
      return c;
    }
    createMilestoneBanner() {
      this.bannerContainer = this.add.container(0, 0).setDepth(50).setVisible(false);
      this.bannerBg = this.add.graphics();
      this.bannerText = this.add.text(0, 0, "", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "24px",
        fontStyle: "bold",
        color: "#fef08a",
        align: "center"
      }).setOrigin(0.5);
      this.bannerContainer.add([this.bannerBg, this.bannerText]);
    }
    createTitleOverlay() {
      this.titleOverlay = this.add.container(0, 0).setDepth(60);
      const backdrop = this.add.rectangle(0, 0, 2e3, 1200, 461594, 0.56).setOrigin(0.5);
      const card = this.add.graphics();
      card.fillStyle(988970, 0.92);
      card.fillRoundedRect(-270, -165, 540, 330, 18);
      card.lineStyle(3, 3729624, 0.95);
      card.strokeRoundedRect(-270, -165, 540, 330, 18);
      const badge = this.add.text(0, -134, "LINGUISTIC AEROSPACE DIVISION \u2022 G2\u2013G5", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#38e8d8"
      }).setOrigin(0.5);
      const title = this.add.text(0, -86, "ORBITAL WORD FORGE", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "42px",
        fontStyle: "bold",
        color: "#fef08a",
        stroke: "#0f172a",
        strokeThickness: 6
      }).setOrigin(0.5);
      const subtitle = this.add.text(
        0,
        -22,
        "Bolt prefix nosecones and suffix boosters onto\neach root core to match the mission brief.",
        {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: "17px",
          color: "#e2e8f0",
          align: "center",
          lineSpacing: 4
        }
      ).setOrigin(0.5);
      const legend = this.add.text(
        0,
        36,
        this.isCoarsePointer ? "TAP OR DRAG MODULES TO BOLT \u2022 TAP IGNITE TO LAUNCH" : "CLICK OR DRAG MODULES TO BOLT \u2022 ENTER / CLICK IGNITE",
        {
          fontFamily: "SpaceMono, monospace",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#94a3b8",
          align: "center"
        }
      ).setOrigin(0.5);
      const btnBg = this.add.rectangle(0, 102, 260, 56, 16096779, 1).setStrokeStyle(3, 16707722);
      const btnText = this.add.text(0, 102, "START MISSION", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "24px",
        fontStyle: "bold",
        color: "#0f172a"
      }).setOrigin(0.5);
      btnBg.setInteractive({ useHandCursor: true });
      btnBg.on("pointerover", () => btnBg.setFillStyle(16498468));
      btnBg.on("pointerout", () => btnBg.setFillStyle(16096779));
      btnBg.on("pointerdown", () => this.startGame());
      this.titleOverlay.add([backdrop, card, badge, title, subtitle, legend, btnBg, btnText]);
    }
    createGameOverOverlay() {
      this.gameoverOverlay = this.add.container(0, 0).setDepth(65).setVisible(false);
      const backdrop = this.add.rectangle(0, 0, 2e3, 1200, 461594, 0.72).setOrigin(0.5);
      const card = this.add.graphics();
      card.fillStyle(988970, 0.96);
      card.fillRoundedRect(-250, -155, 500, 310, 18);
      card.lineStyle(3, 16498468, 1);
      card.strokeRoundedRect(-250, -155, 500, 310, 18);
      const heading = this.add.text(0, -112, "DEEP SPACE ACHIEVED!", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "34px",
        fontStyle: "bold",
        color: "#fef08a"
      }).setOrigin(0.5);
      this.gameoverStatsText = this.add.text(0, -16, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "18px",
        color: "#e2e8f0",
        align: "center",
        lineSpacing: 10
      }).setOrigin(0.5);
      const retryBg = this.add.rectangle(0, 96, 240, 52, 3729624, 1).setStrokeStyle(3, 13433841);
      const retryText = this.add.text(0, 96, "LAUNCH NEW TOUR", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "20px",
        fontStyle: "bold",
        color: "#0f172a"
      }).setOrigin(0.5);
      retryBg.setInteractive({ useHandCursor: true });
      retryBg.on("pointerdown", () => this.restartRun());
      this.gameoverOverlay.add([backdrop, card, heading, this.gameoverStatsText, retryBg, retryText]);
    }
    startGame() {
      if (this.screen === "playing") return;
      this.audio.unlockAndStartBgm();
      this.audio.playBoltSnap();
      this.screen = "playing";
      this.titleOverlay.setVisible(false);
      this.gameoverOverlay.setVisible(false);
      this.setGameplayVisible(true);
      this.updateHudText();
      this.updateMeaningMeter();
    }
    restartRun() {
      this.audio.unlockAndStartBgm();
      this.audio.playBoltSnap();
      this.score = 0;
      this.lives = 3;
      this.streak = 0;
      this.fuelCells = 0;
      this.launchesCompleted = 0;
      this.missionIndex = 0;
      this.windStabilizedSec = 0;
      this.windGustCooldown = 14;
      this.screen = "playing";
      this.gameoverOverlay.setVisible(false);
      this.setGameplayVisible(true);
      this.loadMission(0);
      this.updateHudText();
    }
    setGameplayVisible(visible) {
      this.hudContainer.setVisible(visible);
      this.uiContainer.setVisible(visible);
      this.windContainer.setVisible(visible);
      this.prefixSlotZone.setVisible(visible);
      this.prefixSlotLabel.setVisible(visible);
      this.suffixSlotZone.setVisible(visible);
      this.suffixSlotLabel.setVisible(visible);
      for (const c of this.hangarCards) {
        c.container.setVisible(visible && !c.mounted);
      }
    }
    currentMission() {
      return MISSIONS[this.missionIndex % MISSIONS.length];
    }
    loadMission(index) {
      this.missionIndex = index;
      this.mountedPrefix = null;
      this.mountedSuffix = null;
      this.isLaunching = false;
      this.isMisfiring = false;
      this.hintUsedThisMission = false;
      const mission = this.currentMission();
      const milestone = getMilestoneForLaunches(this.launchesCompleted);
      this.bgImage.setTint(milestone.skyTint);
      this.tweens.killTweensOf(this.rocketContainer);
      this.rocketContainer.setPosition(this.layout.padX, 0);
      this.rocketContainer.setAngle(0);
      this.rocketContainer.setAlpha(1);
      this.rootLabelText.setText(mission.root.toUpperCase());
      this.fitTextToWidth(this.rootLabelText, 112 * this.layout.stageScale, this.layout.compact ? 16 : 21);
      this.prefixMountedContainer.setVisible(false);
      this.suffixMountedContainer.setVisible(false);
      this.baseNozzleGraphic.setVisible(true);
      this.prefixSlotZone.setVisible(this.screen === "playing");
      this.suffixSlotZone.setVisible(this.screen === "playing");
      this.prefixSlotLabel.setVisible(this.screen === "playing");
      this.suffixSlotLabel.setVisible(this.screen === "playing");
      this.briefHeaderText.setText(
        `MISSION #${String(this.launchesCompleted + 1).padStart(2, "0")} \u2022 ${mission.gradeLabel} \u2022 ${milestone.name}`
      );
      this.briefBodyText.setText(`"${mission.brief}"`);
      this.briefRootText.setText(`ROOT CORE: "${mission.root}" (${mission.rootMeaning})`);
      this.feedbackText.setText("");
      this.rebuildHangarCards(mission);
      this.updateMeaningMeter();
      this.updateHudText();
    }
    rebuildHangarCards(mission) {
      for (const c of this.hangarCards) {
        c.container.destroy();
      }
      this.hangarCards = [];
      const prefixes = [...mission.prefixOptions];
      const suffixes = [...mission.suffixOptions];
      prefixes.forEach((val, idx) => {
        this.hangarCards.push(this.createHangarCard("prefix", val, idx));
      });
      suffixes.forEach((val, idx) => {
        this.hangarCards.push(this.createHangarCard("suffix", val, idx));
      });
      this.layoutHangarCards();
    }
    createHangarCard(type, value, slotIndex) {
      const container = this.add.container(0, 0).setDepth(25);
      const bg = this.add.graphics();
      const iconKey = type === "prefix" ? "prefix_nosecone" : "suffix_booster";
      const icon = this.add.image(0, 0, iconKey).setOrigin(0.5);
      const label = this.add.text(0, 0, value, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "17px",
        fontStyle: "bold",
        color: "#ffffff"
      }).setOrigin(0.5);
      const meaning = AFFIX_GLOSSARY[value]?.meaning ?? "";
      const subLabel = this.add.text(0, 0, meaning, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "10px",
        color: "#cbd5e1"
      }).setOrigin(0.5);
      container.add([bg, icon, label, subLabel]);
      const card = {
        type,
        value,
        slotIndex,
        container,
        bg,
        icon,
        label,
        subLabel,
        homeX: 0,
        homeY: 0,
        cardW: 100,
        cardH: 54,
        mounted: false,
        highlighted: false
      };
      container.setSize(100, 54);
      container.setInteractive({ useHandCursor: true, draggable: true });
      this.input.setDraggable(container);
      let pointerDownTime = 0;
      let startX = 0;
      let startY = 0;
      container.on("pointerdown", (pointer) => {
        if (this.screen !== "playing" || this.isLaunching || this.isMisfiring) return;
        this.audio.unlockAndStartBgm();
        pointerDownTime = this.time.now;
        startX = pointer.x;
        startY = pointer.y;
        container.setDepth(45);
        this.drawSlotHighlight(type, true);
      });
      container.on("drag", (_pointer, dragX, dragY) => {
        if (this.screen !== "playing" || this.isLaunching || this.isMisfiring) return;
        container.setPosition(dragX, dragY);
      });
      container.on("dragend", (pointer) => {
        container.setDepth(25);
        this.drawSlotHighlight(type, false);
        if (this.screen !== "playing" || this.isLaunching || this.isMisfiring) {
          this.returnCardHome(card);
          return;
        }
        const distMoved = import_phaser2.default.Math.Distance.Between(startX, startY, pointer.x, pointer.y);
        const elapsed = this.time.now - pointerDownTime;
        if (distMoved < 16 && elapsed < 350) {
          this.snapAffix(type, value);
          return;
        }
        const targetY = type === "prefix" ? this.layout.prefixY : this.layout.suffixY;
        const distToSlot = import_phaser2.default.Math.Distance.Between(container.x, container.y, this.layout.padX, targetY);
        const dropRadius = Math.max(110, this.layout.stageStepY * 1.45);
        if (distToSlot <= dropRadius || container.x < this.layout.panelX - 10) {
          this.snapAffix(type, value);
        } else {
          this.returnCardHome(card);
        }
      });
      return card;
    }
    snapAffix(type, value) {
      if (this.screen !== "playing" || this.isLaunching || this.isMisfiring) return;
      if (value === null) {
        this.unmountAffix(type);
        return;
      }
      for (const c of this.hangarCards) {
        if (c.type === type && c.mounted) {
          c.mounted = false;
          c.container.setVisible(true);
          this.returnCardHome(c, true);
        }
      }
      const chosen = this.hangarCards.find((c) => c.type === type && c.value === value);
      if (chosen) {
        chosen.mounted = true;
        chosen.container.setVisible(false);
      }
      if (type === "prefix") {
        this.mountedPrefix = value;
        this.prefixMountedContainer.setVisible(true);
        this.prefixMountedLabel.setText(value.toUpperCase());
        this.prefixSlotLabel.setVisible(false);
        this.prefixMountedContainer.setScale(this.layout.stageScale * 1.15);
        this.tweens.add({
          targets: this.prefixMountedContainer,
          scale: this.layout.stageScale,
          duration: 180,
          ease: "Back.easeOut"
        });
      } else {
        this.mountedSuffix = value;
        this.suffixMountedContainer.setVisible(true);
        this.suffixMountedLabel.setText(value.toUpperCase());
        this.suffixSlotLabel.setVisible(false);
        this.baseNozzleGraphic.setVisible(false);
        this.suffixMountedContainer.setScale(this.layout.stageScale * 1.15);
        this.tweens.add({
          targets: this.suffixMountedContainer,
          scale: this.layout.stageScale,
          duration: 180,
          ease: "Back.easeOut"
        });
      }
      this.audio.playBoltSnap();
      if (navigator.vibrate) navigator.vibrate(12);
      const evalRes = this.updateMeaningMeter();
      this.audio.playMeaningChime(evalRes.isValidWord);
    }
    unmountAffix(type) {
      if (type === "prefix" && this.mountedPrefix) {
        this.mountedPrefix = null;
        this.prefixMountedContainer.setVisible(false);
        this.prefixSlotLabel.setVisible(true);
        this.audio.playUnbolt();
      } else if (type === "suffix" && this.mountedSuffix) {
        this.mountedSuffix = null;
        this.suffixMountedContainer.setVisible(false);
        this.suffixSlotLabel.setVisible(true);
        this.baseNozzleGraphic.setVisible(true);
        this.audio.playUnbolt();
      }
      for (const c of this.hangarCards) {
        if (c.type === type && c.mounted) {
          c.mounted = false;
          c.container.setVisible(true);
          this.returnCardHome(c, true);
        }
      }
      this.updateMeaningMeter();
    }
    returnCardHome(card, animate = true) {
      this.tweens.killTweensOf(card.container);
      if (!animate) {
        card.container.setPosition(card.homeX, card.homeY);
        return;
      }
      this.tweens.add({
        targets: card.container,
        x: card.homeX,
        y: card.homeY,
        duration: 180,
        ease: "Quad.easeOut"
      });
    }
    updateMeaningMeter() {
      const mission = this.currentMission();
      const res = evaluateAssembly(mission, this.mountedPrefix, this.mountedSuffix);
      this.meterFormulaText.setText(`LIVE MEANING METER \u2022 ${res.formula}`);
      this.meterWordText.setText(res.assembledWord.toUpperCase());
      this.meterMeaningText.setText(res.liveMeaning);
      if (res.status === "empty") {
        this.meterStatusBadge.setText("AWAITING STAGES").setColor("#94a3b8");
        this.meterWordText.setColor("#e2e8f0");
        this.meterMeaningText.setColor("#cbd5e1");
      } else if (res.status === "invalid") {
        this.meterStatusBadge.setText("MISMATCHED").setColor("#f87171");
        this.meterWordText.setColor("#fca5a5");
        this.meterMeaningText.setColor("#fca5a5");
      } else {
        this.meterStatusBadge.setText("VALID WORD").setColor("#38e8d8");
        this.meterWordText.setColor("#fef08a");
        this.meterMeaningText.setColor("#a7f3d0");
      }
      return res;
    }
    ignite() {
      if (this.screen !== "playing" || this.isLaunching || this.isMisfiring) return;
      this.audio.unlockAndStartBgm();
      const mission = this.currentMission();
      const res = evaluateAssembly(mission, this.mountedPrefix, this.mountedSuffix);
      if (res.isExactMatch) {
        this.executeSuccessfulLaunch(mission);
      } else {
        this.executeMisfire(mission, res);
      }
    }
    executeSuccessfulLaunch(mission) {
      this.isLaunching = true;
      this.audio.playLaunchRoar();
      if (navigator.vibrate) navigator.vibrate([20, 30, 40]);
      const prevMilestone = getMilestoneForLaunches(this.launchesCompleted);
      this.streak += 1;
      const mult = this.getScoreMultiplier();
      const earned = Math.round((100 + mission.milestoneId * 40) * mult);
      this.score += earned;
      this.launchesCompleted += 1;
      if (this.fuelCells < 3) {
        this.fuelCells += 1;
      }
      const newMilestone = getMilestoneForLaunches(this.launchesCompleted);
      this.progress.highScore = Math.max(this.progress.highScore, this.score);
      this.progress.bestStreak = Math.max(this.progress.bestStreak, this.streak);
      this.progress.totalLaunches += 1;
      this.progress.highestMilestone = Math.max(this.progress.highestMilestone, newMilestone.id);
      saveProgress(this.progress).catch(() => {
      });
      this.meterStatusBadge.setText("IGNITION LOCKED!").setColor("#4ade80");
      this.showFeedback(`LAUNCHED "${mission.targetWord.toUpperCase()}"! +${earned} PTS`, "#4ade80");
      this.updateHudText();
      this.cameras.main.shake(520, 8e-3);
      const nozzleY = this.mountedSuffix ? this.layout.suffixY + this.layout.stageStepY * 0.45 : this.layout.rootY + this.layout.stageStepY * 0.55;
      this.launchFlameEmitter.setPosition(this.layout.padX, nozzleY);
      this.launchSmokeEmitter.setPosition(this.layout.padX, this.layout.groundY - 6);
      this.launchFlameEmitter.start();
      this.launchSmokeEmitter.start();
      this.prefixSlotZone.setVisible(false);
      this.suffixSlotZone.setVisible(false);
      this.prefixSlotLabel.setVisible(false);
      this.suffixSlotLabel.setVisible(false);
      this.tweens.add({
        targets: this.rocketContainer,
        y: -this.layout.h - 220,
        duration: 1350,
        ease: "Cubic.easeIn",
        onUpdate: () => {
          this.launchFlameEmitter.setPosition(
            this.rocketContainer.x,
            this.rocketContainer.y + nozzleY
          );
        },
        onComplete: () => {
          this.launchFlameEmitter.stop();
          this.launchSmokeEmitter.stop();
          if (this.launchesCompleted >= MISSIONS.length) {
            this.showGameOverSummary();
            return;
          }
          if (newMilestone.id > prevMilestone.id) {
            this.showMilestoneBanner(`ORBIT REACHED: ${newMilestone.name}!`);
          }
          this.loadMission(this.missionIndex + 1);
        }
      });
    }
    executeMisfire(mission, evalRes) {
      this.isMisfiring = true;
      this.streak = 0;
      this.audio.playMisfireClatter();
      if (navigator.vibrate) navigator.vibrate([35, 30, 35]);
      this.cameras.main.shake(260, 6e-3);
      this.launchSmokeEmitter.setPosition(this.layout.padX, this.layout.groundY - 12);
      this.launchSmokeEmitter.explode(14);
      let hintMsg = mission.hint;
      if (evalRes.status === "empty") {
        hintMsg = `Bolt a stage first! ${mission.hint}`;
      } else if (mission.targetPrefix === null && this.mountedPrefix !== null) {
        hintMsg = `No prefix needed for "${mission.brief}" \u2014 leave the nosecone empty!`;
      } else if (mission.targetSuffix === null && this.mountedSuffix !== null) {
        hintMsg = `No suffix needed for "${mission.brief}" \u2014 leave the booster empty!`;
      }
      this.showFeedback(`MISFIRE: ${hintMsg}`, "#fb7185");
      this.updateHudText();
      this.tweens.add({
        targets: this.rocketContainer,
        x: { from: this.layout.padX - 9, to: this.layout.padX + 9 },
        duration: 60,
        yoyo: true,
        repeat: 4,
        onComplete: () => {
          this.rocketContainer.setX(this.layout.padX);
          this.unmountAffix("prefix");
          this.unmountAffix("suffix");
          this.isMisfiring = false;
        }
      });
    }
    useFuelBoost() {
      if (this.screen !== "playing" || this.isLaunching || this.isMisfiring) return;
      if (this.fuelCells <= 0) {
        this.showFeedback("Launch rockets in a row to charge Fuel Cells!", "#94a3b8");
        return;
      }
      this.fuelCells -= 1;
      this.windStabilizedSec = 20;
      this.audio.playFuelBoost();
      const mission = this.currentMission();
      let tip = "WIND STABILIZED (20s)! ";
      if (!this.hintUsedThisMission) {
        this.hintUsedThisMission = true;
        if (mission.targetPrefix && this.mountedPrefix !== mission.targetPrefix) {
          this.highlightCard("prefix", mission.targetPrefix);
          tip += `Highlighted prefix "${mission.targetPrefix}".`;
        } else if (mission.targetSuffix && this.mountedSuffix !== mission.targetSuffix) {
          this.highlightCard("suffix", mission.targetSuffix);
          tip += `Highlighted suffix "${mission.targetSuffix}".`;
        } else {
          tip += mission.hint;
        }
      } else {
        tip += mission.hint;
      }
      this.showFeedback(tip, "#4ade80");
      this.updateHudText();
      this.updateWindGaugeVisuals();
    }
    highlightCard(type, value) {
      const card = this.hangarCards.find((c) => c.type === type && c.value === value);
      if (!card) return;
      card.highlighted = true;
      this.drawCardBg(card);
      this.tweens.add({
        targets: card.container,
        scale: { from: 1, to: 1.08 },
        duration: 240,
        yoyo: true,
        repeat: 2
      });
    }
    showFeedback(msg, color) {
      this.feedbackText.setText(msg);
      this.feedbackText.setColor(color);
    }
    showMilestoneBanner(text) {
      this.bannerText.setText(text);
      const bw = Math.min(this.layout.w - 40, Math.max(320, this.bannerText.width + 64));
      this.bannerBg.clear();
      this.bannerBg.fillStyle(988970, 0.94);
      this.bannerBg.fillRoundedRect(-bw / 2, -32, bw, 64, 14);
      this.bannerBg.lineStyle(3, 16498468, 1);
      this.bannerBg.strokeRoundedRect(-bw / 2, -32, bw, 64, 14);
      this.bannerContainer.setPosition(this.layout.w / 2, this.layout.hudH + 64);
      this.bannerContainer.setAlpha(0).setScale(0.85).setVisible(true);
      this.tweens.killTweensOf(this.bannerContainer);
      this.tweens.add({
        targets: this.bannerContainer,
        alpha: 1,
        scale: 1,
        duration: 260,
        ease: "Back.easeOut",
        hold: 1900,
        yoyo: true,
        onComplete: () => this.bannerContainer.setVisible(false)
      });
    }
    showGameOverSummary() {
      this.screen = "gameover";
      this.setGameplayVisible(false);
      this.gameoverStatsText.setText(
        `FINAL SCORE:  ${this.score}
HIGH SCORE:   ${this.progress.highScore}
LAUNCHES:     ${this.launchesCompleted} / ${MISSIONS.length}
BEST STREAK:  ${this.progress.bestStreak}`
      );
      this.gameoverOverlay.setPosition(this.layout.w / 2, this.layout.h / 2).setVisible(true);
    }
    getScoreMultiplier() {
      if (this.fuelCells >= 3) return 3;
      if (this.fuelCells === 2) return 2;
      if (this.fuelCells === 1) return 1.5;
      return 1;
    }
    updateHudText() {
      const mult = this.getScoreMultiplier();
      this.scoreText.setText(`SCORE ${this.score}`);
      this.streakText.setText(`STREAK ${this.streak} \u2022 x${mult.toFixed(1)}`);
      const milestone = getMilestoneForLaunches(this.launchesCompleted);
      const nextMilestone = ORBIT_MILESTONES[milestone.id + 1];
      this.milestoneText.setText(milestone.name).setColor(milestone.accentColor);
      if (nextMilestone) {
        const doneInTier = this.launchesCompleted - milestone.minLaunches;
        const tierSpan = nextMilestone.minLaunches - milestone.minLaunches;
        const pct = import_phaser2.default.Math.Clamp(doneInTier / tierSpan, 0, 1);
        this.milestoneSubText.setText(`${doneInTier}/${tierSpan} TO ${nextMilestone.name}`);
        this.milestoneBarFill.width = Math.max(4, this.milestoneBarBg.width * pct);
        this.milestoneBarFill.setFillStyle(import_phaser2.default.Display.Color.HexStringToColor(milestone.accentColor).color);
      } else {
        const doneInTier = this.launchesCompleted - milestone.minLaunches;
        const tierSpan = MISSIONS.length - milestone.minLaunches;
        const pct = import_phaser2.default.Math.Clamp(doneInTier / Math.max(1, tierSpan), 0, 1);
        this.milestoneSubText.setText(`${doneInTier}/${tierSpan} DEEP SPACE`);
        this.milestoneBarFill.width = Math.max(4, this.milestoneBarBg.width * pct);
      }
      this.fuelIcons.forEach((icon, idx) => {
        const active = idx < this.fuelCells;
        icon.setAlpha(active ? 1 : 0.25);
        icon.setTint(active ? 16777215 : 6583435);
      });
      this.boostBtnLabel.setText(
        this.fuelCells > 0 ? `STABILIZE + HINT (${this.fuelCells})` : "FUEL BOOST (0)"
      );
      this.drawActionButtons();
    }
    updateWindGaugeVisuals() {
      const maxW = this.windBarBg.width - 2;
      this.windBarFill.width = Math.max(4, maxW * this.windLevel);
      if (this.windStabilizedSec > 0) {
        this.windValueText.setText(`CALM ${Math.ceil(this.windStabilizedSec)}s`).setColor("#4ade80");
        this.windBarFill.setFillStyle(4906624);
      } else if (this.windLevel >= 0.72) {
        const kt = Math.round(10 + this.windLevel * 45);
        this.windValueText.setText(`${kt} KT GUST!`).setColor("#f87171");
        this.windBarFill.setFillStyle(15680580);
      } else if (this.windLevel >= 0.48) {
        const kt = Math.round(10 + this.windLevel * 45);
        this.windValueText.setText(`${kt} KT`).setColor("#fbbf24");
        this.windBarFill.setFillStyle(16498468);
      } else {
        const kt = Math.round(10 + this.windLevel * 45);
        this.windValueText.setText(`${kt} KT`).setColor("#38e8d8");
        this.windBarFill.setFillStyle(3729624);
      }
    }
    drawSlotHighlight(type, active) {
      const g = type === "prefix" ? this.prefixSlotZone : this.suffixSlotZone;
      const y = type === "prefix" ? this.layout.prefixY : this.layout.suffixY;
      const w = Math.round(140 * this.layout.stageScale);
      const h = Math.round(190 * this.layout.stageScale);
      const color = type === "prefix" ? 3729624 : 16486972;
      g.clear();
      g.fillStyle(color, active ? 0.24 : 0.08);
      g.fillRoundedRect(this.layout.padX - w / 2, y - h / 2, w, h, 14);
      g.lineStyle(active ? 3 : 2, color, active ? 0.95 : 0.45);
      g.strokeRoundedRect(this.layout.padX - w / 2, y - h / 2, w, h, 14);
    }
    drawActionButtons() {
      const L = this.layout;
      const gap = L.compact ? 8 : 12;
      const igniteW = Math.round(L.panelW * 0.56);
      const boostW = L.panelW - igniteW - gap;
      this.igniteBtn.setPosition(L.panelX + igniteW / 2, L.actionY + L.actionH / 2);
      this.igniteBtnBg.clear();
      this.igniteBtnBg.fillStyle(16096779, 1);
      this.igniteBtnBg.fillRoundedRect(-igniteW / 2, -L.actionH / 2, igniteW, L.actionH, 12);
      this.igniteBtnBg.lineStyle(2.5, 16707722, 1);
      this.igniteBtnBg.strokeRoundedRect(-igniteW / 2, -L.actionH / 2, igniteW, L.actionH, 12);
      this.igniteBtnLabel.setFontSize(L.compact ? "16px" : "20px");
      this.igniteBtn.removeInteractive();
      this.igniteBtn.setSize(igniteW, L.actionH);
      this.igniteBtn.setInteractive({ useHandCursor: true });
      this.igniteBtn.off("pointerdown");
      this.igniteBtn.on("pointerdown", () => this.ignite());
      this.boostBtn.setPosition(L.panelX + igniteW + gap + boostW / 2, L.actionY + L.actionH / 2);
      this.boostBtnBg.clear();
      const hasFuel = this.fuelCells > 0;
      this.boostBtnBg.fillStyle(hasFuel ? 366185 : 1976635, 0.95);
      this.boostBtnBg.fillRoundedRect(-boostW / 2, -L.actionH / 2, boostW, L.actionH, 12);
      this.boostBtnBg.lineStyle(2, hasFuel ? 4906624 : 4674921, 1);
      this.boostBtnBg.strokeRoundedRect(-boostW / 2, -L.actionH / 2, boostW, L.actionH, 12);
      this.boostBtnLabel.setFontSize(L.compact ? "12px" : "14px");
      this.boostBtnLabel.setColor(hasFuel ? "#ffffff" : "#94a3b8");
      this.boostBtn.removeInteractive();
      this.boostBtn.setSize(boostW, L.actionH);
      this.boostBtn.setInteractive({ useHandCursor: true });
      this.boostBtn.off("pointerdown");
      this.boostBtn.on("pointerdown", () => this.useFuelBoost());
    }
    getCardHomePosition(type, slotIndex) {
      const L = this.layout;
      const padX = L.compact ? 8 : 12;
      const gap = L.compact ? 6 : 10;
      const cardW = Math.floor((L.panelW - padX * 2 - gap * 3) / 4);
      const rowHeaderH = L.compact ? 22 : 26;
      const availH = L.trayH - rowHeaderH * 2 - (L.compact ? 14 : 20);
      const cardH = Math.max(44, Math.floor(availH / 2));
      const x = L.panelX + padX + cardW / 2 + slotIndex * (cardW + gap);
      const row1Y = L.trayY + rowHeaderH + cardH / 2 + 2;
      const row2Y = L.trayY + rowHeaderH * 2 + cardH + cardH / 2 + (L.compact ? 8 : 12);
      return {
        x,
        y: type === "prefix" ? row1Y : row2Y,
        w: cardW,
        h: cardH
      };
    }
    drawCardBg(card) {
      const isPrefix = card.type === "prefix";
      const fill = isPrefix ? 994874 : 3874068;
      const stroke = card.highlighted ? 4906624 : isPrefix ? 3729624 : 16486972;
      const strokeW = card.highlighted ? 3 : 2;
      card.bg.clear();
      card.bg.fillStyle(fill, 0.94);
      card.bg.fillRoundedRect(-card.cardW / 2, -card.cardH / 2, card.cardW, card.cardH, 10);
      card.bg.lineStyle(strokeW, stroke, 0.95);
      card.bg.strokeRoundedRect(-card.cardW / 2, -card.cardH / 2, card.cardW, card.cardH, 10);
    }
    layoutHangarCards() {
      for (const card of this.hangarCards) {
        const pos = this.getCardHomePosition(card.type, card.slotIndex);
        card.homeX = pos.x;
        card.homeY = pos.y;
        card.cardW = pos.w;
        card.cardH = pos.h;
        card.container.setPosition(pos.x, pos.y);
        card.container.setSize(pos.w, pos.h);
        card.container.setVisible(this.screen === "playing" && !card.mounted);
        this.drawCardBg(card);
        const iconScale = Math.min((pos.h - 14) / 256, 0.21);
        const iconPad = Math.max(18, Math.round(pos.h * 0.32));
        card.icon.setScale(iconScale);
        card.icon.setPosition(-pos.w / 2 + iconPad, 0);
        const textX = Math.round(iconPad * 0.55);
        const maxTextW = Math.max(46, pos.w - iconPad * 2 - 4);
        card.label.setFontSize(this.layout.compact ? "14px" : "17px");
        card.label.setPosition(textX, pos.h >= 56 ? -8 : 0);
        card.subLabel.setVisible(pos.h >= 56);
        card.subLabel.setPosition(textX, 12);
        this.fitTextToWidth(card.subLabel, maxTextW, 10);
      }
    }
    applyLayout() {
      const L = this.layout;
      const scaleX = L.w / 2048;
      const scaleY = L.h / 1024;
      const bgScale = Math.max(scaleX, scaleY);
      this.bgImage.setPosition(L.w / 2, L.h / 2).setScale(bgScale);
      this.skyOverlay.setSize(L.w, L.h);
      const gantryH = Math.min(L.groundY - L.hudH - 22, L.stageStepY * 3.25);
      const gantryScale = gantryH / 512;
      const gantryX = Math.max(46, L.padX - Math.round(132 * L.stageScale) - Math.round(46 * gantryScale));
      this.gantry.setPosition(gantryX, L.groundY + 6).setScale(gantryScale);
      this.gantryBeacon.setPosition(gantryX - 6 * gantryScale, L.groundY + 6 - 498 * gantryScale);
      this.padGlow.setPosition(L.padX, L.groundY + 2).setDisplaySize(190 * L.stageScale, 28 * L.stageScale);
      if (!this.isLaunching) {
        this.rocketContainer.setPosition(L.padX, 0);
      }
      this.drawSlotHighlight("prefix", false);
      this.drawSlotHighlight("suffix", false);
      this.prefixSlotLabel.setPosition(L.padX, L.prefixY);
      this.suffixSlotLabel.setPosition(L.padX, L.suffixY);
      this.rootSprite.setPosition(0, L.rootY).setScale(L.stageScale);
      this.rootLabelBg.clear();
      const pillW = Math.round(118 * L.stageScale);
      const pillH = Math.round(42 * L.stageScale);
      this.rootLabelBg.fillStyle(16710083, 0.94);
      this.rootLabelBg.fillRoundedRect(-pillW / 2, L.rootY - pillH / 2, pillW, pillH, 8);
      this.rootLabelBg.lineStyle(2, 11817737, 0.85);
      this.rootLabelBg.strokeRoundedRect(-pillW / 2, L.rootY - pillH / 2, pillW, pillH, 8);
      this.rootLabelText.setPosition(0, L.rootY);
      this.fitTextToWidth(this.rootLabelText, pillW - 10, L.compact ? 15 : 20);
      this.prefixMountedContainer.setPosition(0, L.prefixY).setScale(L.stageScale);
      this.suffixMountedContainer.setPosition(0, L.suffixY).setScale(L.stageScale);
      this.baseNozzleGraphic.clear();
      const nzY = L.rootY + Math.round(122 * L.stageScale);
      this.baseNozzleGraphic.fillStyle(4674921, 1);
      this.baseNozzleGraphic.fillTriangle(
        -26 * L.stageScale,
        nzY + 24 * L.stageScale,
        26 * L.stageScale,
        nzY + 24 * L.stageScale,
        0,
        nzY - 6 * L.stageScale
      );
      this.baseNozzleGraphic.lineStyle(2, 1976635, 1);
      this.baseNozzleGraphic.strokeTriangle(
        -26 * L.stageScale,
        nzY + 24 * L.stageScale,
        26 * L.stageScale,
        nzY + 24 * L.stageScale,
        0,
        nzY - 6 * L.stageScale
      );
      const windW = L.compact ? 142 : 164;
      const windH = 44;
      this.windContainer.setPosition(14, L.hudH + (L.compact ? 8 : 14));
      this.windPanelBg.clear();
      this.windPanelBg.fillStyle(988970, 0.86);
      this.windPanelBg.fillRoundedRect(0, 0, windW, windH, 10);
      this.windPanelBg.lineStyle(1.5, 3729624, 0.6);
      this.windPanelBg.strokeRoundedRect(0, 0, windW, windH, 10);
      this.windValueText.setX(windW - 10);
      this.windBarBg.setSize(windW - 20, 10);
      this.updateWindGaugeVisuals();
      this.hudBg.clear();
      this.hudBg.fillStyle(725280, 0.9);
      this.hudBg.fillRect(0, 0, L.w, L.hudH);
      this.hudBg.lineStyle(2, 3729624, 0.55);
      this.hudBg.lineBetween(0, L.hudH, L.w, L.hudH);
      this.scoreText.setFontSize(L.compact ? "15px" : "18px").setPosition(16, L.compact ? 7 : 10);
      this.streakText.setFontSize(L.compact ? "11px" : "13px").setPosition(16, L.compact ? 27 : 34);
      this.milestoneText.setFontSize(L.compact ? "14px" : "17px").setPosition(L.w / 2, L.compact ? 5 : 8);
      this.milestoneSubText.setFontSize(L.compact ? "10px" : "11px").setPosition(L.w / 2, L.compact ? 22 : 28);
      const mBarW = L.compact ? 120 : 170;
      this.milestoneBarBg.setPosition(L.w / 2, L.compact ? 40 : 48).setSize(mBarW, 6);
      this.milestoneBarFill.setPosition(L.w / 2 - mBarW / 2, L.compact ? 40 : 48);
      this.muteBtn.setPosition(L.w - 46, L.hudH / 2);
      const iconSize = L.compact ? 24 : 30;
      const iconStartX = L.w - 102 - iconSize * 2.2;
      this.fuelIcons.forEach((icon, i) => {
        icon.setPosition(iconStartX + i * (iconSize + 4), L.hudH / 2);
        icon.setDisplaySize(iconSize, iconSize);
      });
      this.briefBg.clear();
      this.briefBg.fillStyle(988970, 0.9);
      this.briefBg.fillRoundedRect(L.panelX, L.panelTop, L.panelW, L.briefH, 12);
      this.briefBg.lineStyle(2, 16498468, 0.85);
      this.briefBg.strokeRoundedRect(L.panelX, L.panelTop, L.panelW, L.briefH, 12);
      this.briefHeaderText.setPosition(L.panelX + 14, L.panelTop + (L.compact ? 6 : 10));
      this.briefBodyText.setFontSize(L.compact ? "19px" : "25px").setPosition(L.panelX + 14, L.panelTop + (L.compact ? 23 : 30)).setWordWrapWidth(L.panelW - 28);
      this.briefRootText.setFontSize(L.compact ? "11px" : "13px").setPosition(L.panelX + 14, L.panelTop + L.briefH - (L.compact ? 18 : 22));
      this.meterBg.clear();
      this.meterBg.fillStyle(988970, 0.9);
      this.meterBg.fillRoundedRect(L.panelX, L.meterY, L.panelW, L.meterH, 12);
      this.meterBg.lineStyle(2, 3729624, 0.75);
      this.meterBg.strokeRoundedRect(L.panelX, L.meterY, L.panelW, L.meterH, 12);
      this.meterFormulaText.setFontSize(L.compact ? "11px" : "12px").setPosition(L.panelX + 14, L.meterY + (L.compact ? 6 : 10));
      this.meterStatusBadge.setFontSize(L.compact ? "11px" : "12px").setPosition(L.panelX + L.panelW - 14, L.meterY + (L.compact ? 6 : 10));
      this.meterWordText.setFontSize(L.compact ? "18px" : "23px").setPosition(L.panelX + 14, L.meterY + (L.compact ? 22 : 28));
      this.meterMeaningText.setFontSize(L.compact ? "13px" : "15px").setPosition(L.panelX + 14, L.meterY + (L.compact ? 45 : 58)).setWordWrapWidth(L.panelW - 28);
      this.feedbackText.setFontSize(L.compact ? "11px" : "13px").setPosition(L.panelX + 14, L.meterY + L.meterH - (L.compact ? 18 : 22)).setWordWrapWidth(L.panelW - 28);
      this.trayBg.clear();
      this.trayBg.fillStyle(725540, 0.88);
      this.trayBg.fillRoundedRect(L.panelX, L.trayY, L.panelW, L.trayH, 12);
      this.trayBg.lineStyle(1.5, 4674921, 0.85);
      this.trayBg.strokeRoundedRect(L.panelX, L.trayY, L.panelW, L.trayH, 12);
      const rowHeaderH = L.compact ? 18 : 26;
      const availH = L.trayH - rowHeaderH * 2 - (L.compact ? 10 : 20);
      const cardH = Math.max(30, Math.floor(availH / 2));
      this.prefixRowTitle.setPosition(L.panelX + 12, L.trayY + (L.compact ? 3 : 6));
      this.prefixClearBtn.setPosition(L.panelX + L.panelW - 50, L.trayY + (L.compact ? 10 : 13));
      const row2HeaderY = L.trayY + rowHeaderH + cardH + (L.compact ? 4 : 12);
      this.suffixRowTitle.setPosition(L.panelX + 12, row2HeaderY + 1);
      this.suffixClearBtn.setPosition(L.panelX + L.panelW - 50, row2HeaderY + 8);
      this.layoutHangarCards();
      this.drawActionButtons();
      const overlayScale = Math.min(1, (L.w - 24) / 560, (L.h - 24) / 360);
      this.titleOverlay.setPosition(L.w / 2, L.h / 2).setScale(overlayScale);
      this.gameoverOverlay.setPosition(L.w / 2, L.h / 2).setScale(overlayScale);
      this.updateHudText();
    }
    fitTextToWidth(textObj, maxWidth, baseSize) {
      let size = baseSize;
      textObj.setFontSize(size);
      while (textObj.width > maxWidth && size > 9) {
        size -= 1;
        textObj.setFontSize(size);
      }
    }
    bindKeyboard() {
      const kb = this.input.keyboard;
      if (!kb) return;
      kb.on("keydown-ENTER", () => {
        if (this.screen === "title") this.startGame();
        else if (this.screen === "playing") this.ignite();
        else if (this.screen === "gameover") this.restartRun();
      });
      kb.on("keydown-SPACE", () => {
        if (this.screen === "title") this.startGame();
        else if (this.screen === "playing") this.ignite();
      });
      kb.on("keydown-H", () => {
        if (this.screen === "playing") this.useFuelBoost();
      });
      kb.on("keydown-M", () => {
        const muted = this.audio.toggleMute();
        this.muteBtnText.setText(muted ? "MUTED" : "SFX ON");
      });
      ["ONE", "TWO", "THREE", "FOUR"].forEach((k, idx) => {
        kb.on(`keydown-${k}`, () => {
          if (this.screen !== "playing") return;
          const card = this.hangarCards.find((c) => c.type === "prefix" && c.slotIndex === idx);
          if (card) this.snapAffix("prefix", card.mounted ? null : card.value);
        });
      });
      ["FIVE", "SIX", "SEVEN", "EIGHT"].forEach((k, idx) => {
        kb.on(`keydown-${k}`, () => {
          if (this.screen !== "playing") return;
          const card = this.hangarCards.find((c) => c.type === "suffix" && c.slotIndex === idx);
          if (card) this.snapAffix("suffix", card.mounted ? null : card.value);
        });
      });
    }
    pollHardwareGamepad() {
      const pads = navigator.getGamepads?.();
      const pad = pads ? Array.from(pads).find((p) => p && p.connected) : null;
      if (!pad) return;
      const pressed = (idx) => {
        const now = Boolean(pad.buttons[idx]?.pressed);
        const prev = Boolean(this.lastGamepadButtons[idx]);
        return now && !prev;
      };
      if (pressed(0)) {
        if (this.screen === "title") this.startGame();
        else if (this.screen === "playing") this.ignite();
        else if (this.screen === "gameover") this.restartRun();
      } else if (pressed(2) && this.screen === "playing") {
        const opts = this.currentMission().prefixOptions;
        const curIdx = this.mountedPrefix ? opts.indexOf(this.mountedPrefix) : -1;
        const next = curIdx + 1 >= opts.length ? null : opts[curIdx + 1];
        this.snapAffix("prefix", next);
      } else if (pressed(1) && this.screen === "playing") {
        const opts = this.currentMission().suffixOptions;
        const curIdx = this.mountedSuffix ? opts.indexOf(this.mountedSuffix) : -1;
        const next = curIdx + 1 >= opts.length ? null : opts[curIdx + 1];
        this.snapAffix("suffix", next);
      } else if (pressed(3) && this.screen === "playing") {
        this.useFuelBoost();
      }
      this.lastGamepadButtons = pad.buttons.map((b) => Boolean(b.pressed));
    }
    buildProgressSnapshot() {
      return { ...this.progress };
    }
    buildStateSnapshot() {
      const mission = this.currentMission();
      const milestone = getMilestoneForLaunches(this.launchesCompleted);
      const evalRes = evaluateAssembly(mission, this.mountedPrefix, this.mountedSuffix);
      return {
        screen: this.screen,
        score: this.score,
        highScore: this.progress.highScore,
        lives: this.lives,
        streak: this.streak,
        fuelCells: this.fuelCells,
        launchesCompleted: this.launchesCompleted,
        milestoneIndex: milestone.id,
        milestoneName: milestone.name,
        missionIndex: this.missionIndex,
        missionBrief: mission.brief,
        rootWord: mission.root,
        mountedPrefix: this.mountedPrefix,
        mountedSuffix: this.mountedSuffix,
        assembledWord: evalRes.assembledWord,
        windLevel: Math.round(this.windLevel * 100) / 100,
        windStabilizedSec: Math.round(this.windStabilizedSec * 10) / 10,
        muted: this.audio.isMuted(),
        player: {
          x: Math.round(this.rocketContainer?.x ?? this.layout.padX),
          y: Math.round(this.rocketContainer?.y ?? 0),
          launching: this.isLaunching
        }
      };
    }
    registerWindowGameHandle() {
      const scene = this;
      window.game = {
        get state() {
          return scene.buildStateSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            scene.stepSimulation(stepDt);
          }
        },
        pause() {
          scene.isPaused = true;
        },
        resume() {
          scene.isPaused = false;
        },
        startGame() {
          scene.startGame();
        },
        snapAffix(type, value) {
          scene.snapAffix(type, value);
        },
        ignite() {
          scene.ignite();
        },
        useFuelBoost() {
          scene.useFuelBoost();
        },
        triggerWindGust() {
          scene.triggerWindGust();
        }
      };
    }
  };

  // src/main.ts
  var config = {
    type: import_phaser3.default.AUTO,
    parent: "game-container",
    backgroundColor: "#0b1024",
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
    scene: [BootScene, SpaceportScene]
  };
  var game = new import_phaser3.default.Game(config);
  game.events.once(import_phaser3.default.Core.Events.READY, () => {
    const canvas = game.canvas;
    if (!canvas) return;
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXhNbEt5Ty9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8vc2Z4LnRzIiwgIi4uL3NyYy9zeXN0ZW1zL3N0b3JhZ2UudHMiLCAiLi4vc3JjL3NjZW5lcy9TcGFjZXBvcnRTY2VuZS50cyIsICIuLi9zcmMvZGF0YS9taXNzaW9ucy50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBCb290U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Cb290U2NlbmUnO1xuaW1wb3J0IHsgU3BhY2Vwb3J0U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9TcGFjZXBvcnRTY2VuZSc7XG5cbmNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgdHlwZTogUGhhc2VyLkFVVE8sXG4gIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgYmFja2dyb3VuZENvbG9yOiAnIzBiMTAyNCcsXG4gIHNjYWxlOiB7XG4gICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIHdpZHRoOiAnMTAwJScsXG4gICAgaGVpZ2h0OiAnMTAwJScsXG4gIH0sXG4gIHJlbmRlcjoge1xuICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgcm91bmRQaXhlbHM6IGZhbHNlLFxuICB9LFxuICBzY2VuZTogW0Jvb3RTY2VuZSwgU3BhY2Vwb3J0U2NlbmVdLFxufTtcblxuY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4vLyBHcmFjZWZ1bGx5IGhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3NcbmdhbWUuZXZlbnRzLm9uY2UoUGhhc2VyLkNvcmUuRXZlbnRzLlJFQURZLCAoKSA9PiB7XG4gIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICBpZiAoIWNhbnZhcykgcmV0dXJuO1xuICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICB9KTtcbn0pO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFNwYWNlcG9ydEF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8vc2Z4JztcbmltcG9ydCB7IGxvYWRQcm9ncmVzcyB9IGZyb20gJy4uL3N5c3RlbXMvc3RvcmFnZSc7XG5pbXBvcnQgdHlwZSB7IFNhdmVkUHJvZ3Jlc3MgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgQm9vdFBheWxvYWQge1xuICBhdWRpbzogU3BhY2Vwb3J0QXVkaW87XG4gIHByb2dyZXNzOiBTYXZlZFByb2dyZXNzO1xufVxuXG5leHBvcnQgY2xhc3MgQm9vdFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBhdWRpbyE6IFNwYWNlcG9ydEF1ZGlvO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQm9vdFNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCYWNrZ3JvdW5kQ29sb3IoJyMwYjEwMjQnKTtcblxuICAgIGNvbnN0IGJhclcgPSBNYXRoLm1pbigzMjAsIHdpZHRoICogMC42KTtcbiAgICBjb25zdCBiYXJCZyA9IHRoaXMuYWRkLnJlY3RhbmdsZSh3aWR0aCAvIDIsIGhlaWdodCAvIDIsIGJhclcsIDE0LCAweDFlMjkzYikuc2V0U3Ryb2tlU3R5bGUoMiwgMHgzOGU4ZDgpO1xuICAgIGNvbnN0IGJhckZpbGwgPSB0aGlzLmFkZC5yZWN0YW5nbGUod2lkdGggLyAyIC0gYmFyVyAvIDIgKyAyLCBoZWlnaHQgLyAyLCA0LCAxMCwgMHgzOGU4ZDgpLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHdpZHRoIC8gMiwgaGVpZ2h0IC8gMiAtIDI4LCAnSU5JVElBTElaSU5HIExBVU5DSFBBRC4uLicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzeXN0ZW0tdWksIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZTJlOGYwJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmxvYWQub24oJ3Byb2dyZXNzJywgKHY6IG51bWJlcikgPT4ge1xuICAgICAgYmFyRmlsbC53aWR0aCA9IE1hdGgubWF4KDQsIChiYXJXIC0gNCkgKiB2KTtcbiAgICB9KTtcblxuICAgIHRoaXMubG9hZC5vbmNlKCdjb21wbGV0ZScsICgpID0+IHtcbiAgICAgIGJhckJnLmRlc3Ryb3koKTtcbiAgICAgIGJhckZpbGwuZGVzdHJveSgpO1xuICAgICAgbGFiZWwuZGVzdHJveSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5sb2FkLmltYWdlKCdzcGFjZXBvcnRfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL3NwYWNlcG9ydF9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dhbnRyeV90b3dlcicsICdhc3NldHMvc3ByaXRlcy9nYW50cnlfdG93ZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwcmVmaXhfbm9zZWNvbmUnLCAnYXNzZXRzL3Nwcml0ZXMvcHJlZml4X25vc2Vjb25lLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncm9vdF9jb3JlJywgJ2Fzc2V0cy9zcHJpdGVzL3Jvb3RfY29yZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3N1ZmZpeF9ib29zdGVyJywgJ2Fzc2V0cy9zcHJpdGVzL3N1ZmZpeF9ib29zdGVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZnVlbF9jZWxsJywgJ2Fzc2V0cy9zcHJpdGVzL2Z1ZWxfY2VsbC5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5jcmVhdGVQYXJ0aWNsZVRleHR1cmVzKCk7XG4gICAgdGhpcy5hdWRpbyA9IG5ldyBTcGFjZXBvcnRBdWRpbygpO1xuXG4gICAgY29uc3Qgd2FpdEZvbnRzID1cbiAgICAgIGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5XG4gICAgICAgID8gUHJvbWlzZS5yYWNlKFtkb2N1bWVudC5mb250cy5yZWFkeSwgbmV3IFByb21pc2U8dm9pZD4oKHIpID0+IHNldFRpbWVvdXQociwgOTAwKSldKVxuICAgICAgICA6IFByb21pc2UucmVzb2x2ZSgpO1xuXG4gICAgUHJvbWlzZS5hbGwoW3dhaXRGb250cywgdGhpcy5hdWRpby5wcmVsb2FkKCksIGxvYWRQcm9ncmVzcygpXSkudGhlbigoWywgLCBwcm9ncmVzc10pID0+IHtcbiAgICAgIGNvbnN0IHBheWxvYWQ6IEJvb3RQYXlsb2FkID0geyBhdWRpbzogdGhpcy5hdWRpbywgcHJvZ3Jlc3MgfTtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1NwYWNlcG9ydFNjZW5lJywgcGF5bG9hZCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVBhcnRpY2xlVGV4dHVyZXMoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygncF9zcGFyaycpKSB7XG4gICAgICBjb25zdCBnID0gdGhpcy5tYWtlLmdyYXBoaWNzKHsgeDogMCwgeTogMCB9KTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZSg4LCA4LCA3KTtcbiAgICAgIGcuZ2VuZXJhdGVUZXh0dXJlKCdwX3NwYXJrJywgMTYsIDE2KTtcbiAgICAgIGcuZGVzdHJveSgpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdwX3Ntb2tlJykpIHtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLm1ha2UuZ3JhcGhpY3MoeyB4OiAwLCB5OiAwIH0pO1xuICAgICAgZy5maWxsU3R5bGUoMHhlMmU4ZjAsIDAuODUpO1xuICAgICAgZy5maWxsQ2lyY2xlKDE2LCAxNiwgMTQpO1xuICAgICAgZy5nZW5lcmF0ZVRleHR1cmUoJ3Bfc21va2UnLCAzMiwgMzIpO1xuICAgICAgZy5kZXN0cm95KCk7XG4gICAgfVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3Bfd2luZCcpKSB7XG4gICAgICBjb25zdCBnID0gdGhpcy5tYWtlLmdyYXBoaWNzKHsgeDogMCwgeTogMCB9KTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4OTRlMmZmLCAwLjkpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoMCwgMiwgNDgsIDQsIDIpO1xuICAgICAgZy5nZW5lcmF0ZVRleHR1cmUoJ3Bfd2luZCcsIDQ4LCA4KTtcbiAgICAgIGcuZGVzdHJveSgpO1xuICAgIH1cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIFNwYWNlcG9ydEF1ZGlvIHtcbiAgcHVibGljIHJlYWRvbmx5IG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBiZ21Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdvcmJpdGFsX3dvcmRfZm9yZ2VfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiAzNSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmJnbUxvYWRlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXMgPSBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9zcGFjZXBvcnRfYmdtLm1wMycsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuYmdtTG9hZGVkID0gcmVzLmxvYWRlZC5pbmNsdWRlcygnYmdtJyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICB0aGlzLmJnbUxvYWRlZCA9IGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKHRoaXMuYmdtTG9hZGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFtdXRlZCAmJiB0aGlzLmJnbUxvYWRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDMwMCB9KTtcbiAgICB9XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cblxuICBwcml2YXRlIGdldEN0eCgpOiB7IGN0eDogQXVkaW9Db250ZXh0OyBvdXQ6IEdhaW5Ob2RlIH0gfCBudWxsIHtcbiAgICBpZiAodGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuIG51bGw7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQgfHwgY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHsgY3R4LCBvdXQgfTtcbiAgfVxuXG4gIC8qKiBIZWF2eSBtZXRhbGxpYyBjbHVuayArIGJvbHQgbG9jayB3aGVuIHNuYXBwaW5nIGEgcm9ja2V0IHN0YWdlICovXG4gIHB1YmxpYyBwbGF5Qm9sdFNuYXAoKTogdm9pZCB7XG4gICAgY29uc3QgYXVkaW8gPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghYXVkaW8pIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBhdWRpbztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICAvLyBMb3cgbWVjaGFuaWNhbCB0aHVkXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxOTAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDU4LCBub3cgKyAwLjA5KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC40NSwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xMSk7XG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4xMik7XG5cbiAgICAvLyBNZXRhbGxpYyBsYXRjaCBjbGlja1xuICAgIGNvbnN0IGNsaWNrID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBjbGlja0dhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIGNsaWNrLnR5cGUgPSAnc3F1YXJlJztcbiAgICBjbGljay5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNzQwLCBub3cgKyAwLjAzKTtcbiAgICBjbGljay5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgxMTgwLCBub3cgKyAwLjA3KTtcbiAgICBjbGlja0dhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE2LCBub3cgKyAwLjAzKTtcbiAgICBjbGlja0dhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjA4NSk7XG4gICAgY2xpY2suY29ubmVjdChjbGlja0dhaW4pO1xuICAgIGNsaWNrR2Fpbi5jb25uZWN0KG91dCk7XG4gICAgY2xpY2suc3RhcnQobm93ICsgMC4wMyk7XG4gICAgY2xpY2suc3RvcChub3cgKyAwLjA5KTtcbiAgfVxuXG4gIC8qKiBDcmlzcCBwbmV1bWF0aWMgcmVsZWFzZSB3aGVuIHVuYm9sdGluZyBhIHN0YWdlICovXG4gIHB1YmxpYyBwbGF5VW5ib2x0KCk6IHZvaWQge1xuICAgIGNvbnN0IGF1ZGlvID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIWF1ZGlvKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYXVkaW87XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDQyMCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTgwLCBub3cgKyAwLjA5KTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yMiwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xKTtcbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjExKTtcbiAgfVxuXG4gIC8qKiBTb2Z0IHRlbGVtZXRyeSBjaGltZSB3aGVuIHRoZSBsaXZlIG1lYW5pbmcgbWV0ZXIgdXBkYXRlcyAqL1xuICBwdWJsaWMgcGxheU1lYW5pbmdDaGltZShwb3NpdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGF1ZGlvID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIWF1ZGlvKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYXVkaW87XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3QgZnJlcXMgPSBwb3NpdGl2ZSA/IFs1MjMuMjUsIDY1OS4yNV0gOiBbMzMwLCAyOTMuNjZdO1xuICAgIGZyZXFzLmZvckVhY2goKGYsIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaWR4ICogMC4wNTU7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGYsIHQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTQsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjE0KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4xNSk7XG4gICAgfSk7XG4gIH1cblxuICAvKiogQm9vc3RlciBpZ25pdGlvbiByb2FyICsgYXNjZW5kaW5nIGZhbmZhcmUgY2hvcmQgKi9cbiAgcHVibGljIHBsYXlMYXVuY2hSb2FyKCk6IHZvaWQge1xuICAgIGNvbnN0IGF1ZGlvID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIWF1ZGlvKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYXVkaW87XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgLy8gRmlsdGVyZWQgbm9pc2Ugcm9ja2V0IHJvYXJcbiAgICBjb25zdCBidWZmZXJTaXplID0gTWF0aC5mbG9vcihjdHguc2FtcGxlUmF0ZSAqIDEuNCk7XG4gICAgY29uc3QgYnVmZmVyID0gY3R4LmNyZWF0ZUJ1ZmZlcigxLCBidWZmZXJTaXplLCBjdHguc2FtcGxlUmF0ZSk7XG4gICAgY29uc3QgZGF0YSA9IGJ1ZmZlci5nZXRDaGFubmVsRGF0YSgwKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJ1ZmZlclNpemU7IGkrKykge1xuICAgICAgZGF0YVtpXSA9IChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogMC45O1xuICAgIH1cbiAgICBjb25zdCBub2lzZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICBub2lzZS5idWZmZXIgPSBidWZmZXI7XG5cbiAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgZmlsdGVyLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTgwLCBub3cpO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg3MjAsIG5vdyArIDAuNjUpO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgyNjAsIG5vdyArIDEuMzUpO1xuICAgIGZpbHRlci5RLnZhbHVlID0gMC44NTtcblxuICAgIGNvbnN0IG5vaXNlR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgbm9pc2VHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMiwgbm93KTtcbiAgICBub2lzZUdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjQ1LCBub3cgKyAwLjE2KTtcbiAgICBub2lzZUdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAxLjM4KTtcblxuICAgIG5vaXNlLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChub2lzZUdhaW4pO1xuICAgIG5vaXNlR2Fpbi5jb25uZWN0KG91dCk7XG4gICAgbm9pc2Uuc3RhcnQobm93KTtcbiAgICBub2lzZS5zdG9wKG5vdyArIDEuNCk7XG5cbiAgICAvLyBUcml1bXBoYW50IHJldHJvIHN5bnRoIGFycGVnZ2lvXG4gICAgY29uc3Qgbm90ZXMgPSBbMzkyLjAsIDUyMy4yNSwgNjU5LjI1LCA3ODMuOTldO1xuICAgIG5vdGVzLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyAwLjA2ICsgaSAqIDAuMDg1O1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjIyLCB0KTtcbiAgICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4zNik7XG4gICAgICBvc2MuY29ubmVjdChnKTtcbiAgICAgIGcuY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuMzgpO1xuICAgIH0pO1xuICB9XG5cbiAgLyoqIFNwdXR0ZXJpbmcgbWlzZmlyZSArIG1ldGFsbGljIGNsYXR0ZXIgd2hlbiBhc3NlbWJseSBpcyB3cm9uZyAqL1xuICBwdWJsaWMgcGxheU1pc2ZpcmVDbGF0dGVyKCk6IHZvaWQge1xuICAgIGNvbnN0IGF1ZGlvID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIWF1ZGlvKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gYXVkaW87XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3QgZnJlcXMgPSBbMjQwLCAxNzUsIDEzMF07XG4gICAgZnJlcXMuZm9yRWFjaCgoZiwgaSkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjA4O1xuICAgICAgb3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmLCB0KTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShmICogMC42OCwgdCArIDAuMDkpO1xuICAgICAgZy5nYWluLnNldFZhbHVlQXRUaW1lKDAuMiwgdCk7XG4gICAgICBnLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuMTEpO1xuICAgICAgb3NjLmNvbm5lY3QoZyk7XG4gICAgICBnLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjEyKTtcbiAgICB9KTtcbiAgfVxuXG4gIC8qKiBXaW5kIGd1c3Qgd2hvb3NoIHdoZW4gaGFuZ2FyIHBhcnRzIHNjcmFtYmxlICovXG4gIHB1YmxpYyBwbGF5V2luZEd1c3QoKTogdm9pZCB7XG4gICAgY29uc3QgYXVkaW8gPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghYXVkaW8pIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBhdWRpbztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBidWZmZXJTaXplID0gTWF0aC5mbG9vcihjdHguc2FtcGxlUmF0ZSAqIDAuNzUpO1xuICAgIGNvbnN0IGJ1ZmZlciA9IGN0eC5jcmVhdGVCdWZmZXIoMSwgYnVmZmVyU2l6ZSwgY3R4LnNhbXBsZVJhdGUpO1xuICAgIGNvbnN0IGRhdGEgPSBidWZmZXIuZ2V0Q2hhbm5lbERhdGEoMCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBidWZmZXJTaXplOyBpKyspIHtcbiAgICAgIGRhdGFbaV0gPSBNYXRoLnJhbmRvbSgpICogMiAtIDE7XG4gICAgfVxuICAgIGNvbnN0IHNyYyA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICBzcmMuYnVmZmVyID0gYnVmZmVyO1xuXG4gICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGZpbHRlci50eXBlID0gJ2JhbmRwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDI4MCwgbm93KTtcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTEwMCwgbm93ICsgMC4zKTtcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMzIwLCBub3cgKyAwLjcyKTtcbiAgICBmaWx0ZXIuUS52YWx1ZSA9IDIuNDtcblxuICAgIGNvbnN0IGcgPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAxLCBub3cpO1xuICAgIGcuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjI4LCBub3cgKyAwLjIyKTtcbiAgICBnLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC43NCk7XG5cbiAgICBzcmMuY29ubmVjdChmaWx0ZXIpO1xuICAgIGZpbHRlci5jb25uZWN0KGcpO1xuICAgIGcuY29ubmVjdChvdXQpO1xuICAgIHNyYy5zdGFydChub3cpO1xuICAgIHNyYy5zdG9wKG5vdyArIDAuNzUpO1xuICB9XG5cbiAgLyoqIEVuZXJneSBzaGltbWVyIHdoZW4gc3BlbmRpbmcgYSBGdWVsIENlbGwgZm9yIFN0YWJpbGl6ZSArIEhpbnQgKi9cbiAgcHVibGljIHBsYXlGdWVsQm9vc3QoKTogdm9pZCB7XG4gICAgY29uc3QgYXVkaW8gPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghYXVkaW8pIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSBhdWRpbztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBbNTg3LjMzLCA4ODAsIDExNzQuNjZdLmZvckVhY2goKGZyZXEsIGkpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpICogMC4wNjtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgIGcuZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE4LCB0KTtcbiAgICAgIGcuZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4yNSk7XG4gICAgICBvc2MuY29ubmVjdChnKTtcbiAgICAgIGcuY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuMjYpO1xuICAgIH0pO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB0eXBlIHsgU2F2ZWRQcm9ncmVzcyB9IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgU1RPUkFHRV9LRVkgPSAnb3JiaXRhbF93b3JkX2ZvcmdlX3Byb2dyZXNzX3YxJztcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfUFJPR1JFU1M6IFNhdmVkUHJvZ3Jlc3MgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGhpZ2hTY29yZTogMCxcbiAgYmVzdFN0cmVhazogMCxcbiAgdG90YWxMYXVuY2hlczogMCxcbiAgaGlnaGVzdE1pbGVzdG9uZTogMCxcbn07XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkUHJvZ3Jlc3MoKTogUHJvbWlzZTxTYXZlZFByb2dyZXNzPiB7XG4gIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVkUHJvZ3Jlc3M+PihTVE9SQUdFX0tFWSwgREVGQVVMVF9QUk9HUkVTUyk7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHsgLi4uREVGQVVMVF9QUk9HUkVTUyB9O1xuICB9XG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBoaWdoU2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXcuaGlnaFNjb3JlKSA/IE1hdGgubWF4KDAsIE51bWJlcihyYXcuaGlnaFNjb3JlKSkgOiAwLFxuICAgIGJlc3RTdHJlYWs6IE51bWJlci5pc0Zpbml0ZShyYXcuYmVzdFN0cmVhaykgPyBNYXRoLm1heCgwLCBOdW1iZXIocmF3LmJlc3RTdHJlYWspKSA6IDAsXG4gICAgdG90YWxMYXVuY2hlczogTnVtYmVyLmlzRmluaXRlKHJhdy50b3RhbExhdW5jaGVzKSA/IE1hdGgubWF4KDAsIE51bWJlcihyYXcudG90YWxMYXVuY2hlcykpIDogMCxcbiAgICBoaWdoZXN0TWlsZXN0b25lOiBOdW1iZXIuaXNGaW5pdGUocmF3LmhpZ2hlc3RNaWxlc3RvbmUpID8gTWF0aC5tYXgoMCwgTnVtYmVyKHJhdy5oaWdoZXN0TWlsZXN0b25lKSkgOiAwLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVByb2dyZXNzKHByb2dyZXNzOiBTYXZlZFByb2dyZXNzKTogUHJvbWlzZTx2b2lkPiB7XG4gIGF3YWl0IHNhdmVTdGF0ZShTVE9SQUdFX0tFWSwgcHJvZ3Jlc3MpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYmluZFByb2dyZXNzQXV0b1NhdmUoZ2V0U25hcHNob3Q6ICgpID0+IFNhdmVkUHJvZ3Jlc3MpOiAoKSA9PiB2b2lkIHtcbiAgcmV0dXJuIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gKHsgW1NUT1JBR0VfS0VZXTogZ2V0U25hcHNob3QoKSB9KSwge1xuICAgIGludGVydmFsTXM6IDEyMDAwLFxuICB9KTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBTcGFjZXBvcnRBdWRpbyB9IGZyb20gJy4uL2F1ZGlvL3NmeCc7XG5pbXBvcnQge1xuICBBRkZJWF9HTE9TU0FSWSxcbiAgTUlTU0lPTlMsXG4gIE9SQklUX01JTEVTVE9ORVMsXG4gIGV2YWx1YXRlQXNzZW1ibHksXG4gIGdldE1pbGVzdG9uZUZvckxhdW5jaGVzLFxufSBmcm9tICcuLi9kYXRhL21pc3Npb25zJztcbmltcG9ydCB7IGJpbmRQcm9ncmVzc0F1dG9TYXZlLCBERUZBVUxUX1BST0dSRVNTLCBzYXZlUHJvZ3Jlc3MgfSBmcm9tICcuLi9zeXN0ZW1zL3N0b3JhZ2UnO1xuaW1wb3J0IHR5cGUgeyBCb290UGF5bG9hZCB9IGZyb20gJy4vQm9vdFNjZW5lJztcbmltcG9ydCB0eXBlIHtcbiAgQXNzZW1ibHlFdmFsdWF0aW9uLFxuICBHYW1lU2NyZWVuLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgTWlzc2lvbkJyaWVmLFxuICBTYXZlZFByb2dyZXNzLFxuICBTdGFnZVR5cGUsXG59IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIEhhbmdhckNhcmQge1xuICB0eXBlOiBTdGFnZVR5cGU7XG4gIHZhbHVlOiBzdHJpbmc7XG4gIHNsb3RJbmRleDogbnVtYmVyO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGljb246IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgbGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBzdWJMYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGhvbWVYOiBudW1iZXI7XG4gIGhvbWVZOiBudW1iZXI7XG4gIGNhcmRXOiBudW1iZXI7XG4gIGNhcmRIOiBudW1iZXI7XG4gIG1vdW50ZWQ6IGJvb2xlYW47XG4gIGhpZ2hsaWdodGVkOiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgTGF5b3V0TWV0cmljcyB7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xuICBjb21wYWN0OiBib29sZWFuO1xuICBodWRIOiBudW1iZXI7XG4gIHBhZFg6IG51bWJlcjtcbiAgZ3JvdW5kWTogbnVtYmVyO1xuICBzdGFnZVNjYWxlOiBudW1iZXI7XG4gIHN0YWdlU3RlcFk6IG51bWJlcjtcbiAgcm9vdFk6IG51bWJlcjtcbiAgcHJlZml4WTogbnVtYmVyO1xuICBzdWZmaXhZOiBudW1iZXI7XG4gIHBhbmVsWDogbnVtYmVyO1xuICBwYW5lbFc6IG51bWJlcjtcbiAgcGFuZWxUb3A6IG51bWJlcjtcbiAgYnJpZWZIOiBudW1iZXI7XG4gIG1ldGVyWTogbnVtYmVyO1xuICBtZXRlckg6IG51bWJlcjtcbiAgdHJheVk6IG51bWJlcjtcbiAgdHJheUg6IG51bWJlcjtcbiAgYWN0aW9uWTogbnVtYmVyO1xuICBhY3Rpb25IOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBTcGFjZXBvcnRTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYXVkaW8hOiBTcGFjZXBvcnRBdWRpbztcbiAgcHJpdmF0ZSBwcm9ncmVzczogU2F2ZWRQcm9ncmVzcyA9IHsgLi4uREVGQVVMVF9QUk9HUkVTUyB9O1xuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIC8vIEdhbWUgc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBsaXZlcyA9IDM7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBmdWVsQ2VsbHMgPSAwO1xuICBwcml2YXRlIGxhdW5jaGVzQ29tcGxldGVkID0gMDtcbiAgcHJpdmF0ZSBtaXNzaW9uSW5kZXggPSAwO1xuICBwcml2YXRlIG1vdW50ZWRQcmVmaXg6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG1vdW50ZWRTdWZmaXg6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGlzTGF1bmNoaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgaXNNaXNmaXJpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBpc1BhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIGhpbnRVc2VkVGhpc01pc3Npb24gPSBmYWxzZTtcblxuICAvLyBXaW5kIGdhdWdlIHN0YXRlXG4gIHByaXZhdGUgd2luZFBoYXNlID0gMDtcbiAgcHJpdmF0ZSB3aW5kTGV2ZWwgPSAwLjI7XG4gIHByaXZhdGUgd2luZEd1c3RDb29sZG93biA9IDE0O1xuICBwcml2YXRlIHdpbmRTdGFiaWxpemVkU2VjID0gMDtcblxuICAvLyBHYW1lcGFkIHBvbGxpbmcgc3RhdGVcbiAgcHJpdmF0ZSBsYXN0R2FtZXBhZEJ1dHRvbnM6IGJvb2xlYW5bXSA9IFtdO1xuXG4gIC8vIEJhY2tncm91bmQgJiB3b3JsZCBvYmplY3RzXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBza3lPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBzdGFyU3ByaXRlczogeyBvYmo6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7IGJhc2VBbHBoYTogbnVtYmVyOyBzcGVlZDogbnVtYmVyIH1bXSA9IFtdO1xuICBwcml2YXRlIHdpbmRTdHJlYWtUaW1lciA9IDA7XG4gIHByaXZhdGUgZ2FudHJ5ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGdhbnRyeUJlYWNvbiE6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIHByaXZhdGUgcGFkR2xvdyE6IFBoYXNlci5HYW1lT2JqZWN0cy5FbGxpcHNlO1xuXG4gIC8vIFJvY2tldCBhc3NlbWJseSBjb250YWluZXIgJiBzbG90c1xuICBwcml2YXRlIHJvY2tldENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgcHJlZml4U2xvdFpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcHJlZml4U2xvdExhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3VmZml4U2xvdFpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3VmZml4U2xvdExhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcm9vdFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSByb290TGFiZWxCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSByb290TGFiZWxUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcHJlZml4TW91bnRlZENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgcHJlZml4TW91bnRlZFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwcmVmaXhNb3VudGVkTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdWZmaXhNb3VudGVkQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzdWZmaXhNb3VudGVkU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHN1ZmZpeE1vdW50ZWRMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJhc2VOb3p6bGVHcmFwaGljITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGxhdW5jaEZsYW1lRW1pdHRlciE6IFBoYXNlci5HYW1lT2JqZWN0cy5QYXJ0aWNsZXMuUGFydGljbGVFbWl0dGVyO1xuICBwcml2YXRlIGxhdW5jaFNtb2tlRW1pdHRlciE6IFBoYXNlci5HYW1lT2JqZWN0cy5QYXJ0aWNsZXMuUGFydGljbGVFbWl0dGVyO1xuXG4gIC8vIFdpbmQgZ2F1Z2UgSFVEXG4gIHByaXZhdGUgd2luZENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgd2luZFBhbmVsQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgd2luZFRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHdpbmRWYWx1ZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB3aW5kQmFyRmlsbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgd2luZEJhckJnITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcblxuICAvLyBUb3AgSFVEIGJhclxuICBwcml2YXRlIGh1ZENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgaHVkQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc2NvcmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3RyZWFrVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG1pbGVzdG9uZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtaWxlc3RvbmVTdWJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbWlsZXN0b25lQmFyQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIG1pbGVzdG9uZUJhckZpbGwhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGZ1ZWxJY29uczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgcHJpdmF0ZSBtdXRlQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtdXRlQnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIFJpZ2h0LXNpZGUgTWlzc2lvbiBDb250cm9sICYgSGFuZ2FyXG4gIHByaXZhdGUgdWlDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGJyaWVmQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYnJpZWZIZWFkZXJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYnJpZWZCb2R5VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJyaWVmUm9vdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIG1ldGVyQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbWV0ZXJGb3JtdWxhVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG1ldGVyV29yZFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtZXRlck1lYW5pbmdUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbWV0ZXJTdGF0dXNCYWRnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGZlZWRiYWNrVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgdHJheUJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHByZWZpeFJvd1RpdGxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3VmZml4Um93VGl0bGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBwcmVmaXhDbGVhckJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgc3VmZml4Q2xlYXJCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGhhbmdhckNhcmRzOiBIYW5nYXJDYXJkW10gPSBbXTtcblxuICBwcml2YXRlIGlnbml0ZUJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgaWduaXRlQnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaWduaXRlQnRuTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBib29zdEJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgYm9vc3RCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBib29zdEJ0bkxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gQmFubmVycyAmIG92ZXJsYXlzXG4gIHByaXZhdGUgYmFubmVyQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBiYW5uZXJCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBiYW5uZXJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGdhbWVvdmVyT3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZ2FtZW92ZXJTdGF0c1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIGxheW91dCE6IExheW91dE1ldHJpY3M7XG4gIHByaXZhdGUgaXNDb2Fyc2VQb2ludGVyID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdTcGFjZXBvcnRTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdChkYXRhPzogQm9vdFBheWxvYWQpOiB2b2lkIHtcbiAgICBpZiAoZGF0YT8uYXVkaW8pIHtcbiAgICAgIHRoaXMuYXVkaW8gPSBkYXRhLmF1ZGlvO1xuICAgIH0gZWxzZSBpZiAoIXRoaXMuYXVkaW8pIHtcbiAgICAgIHRoaXMuYXVkaW8gPSBuZXcgU3BhY2Vwb3J0QXVkaW8oKTtcbiAgICB9XG4gICAgaWYgKGRhdGE/LnByb2dyZXNzKSB7XG4gICAgICB0aGlzLnByb2dyZXNzID0geyAuLi5ERUZBVUxUX1BST0dSRVNTLCAuLi5kYXRhLnByb2dyZXNzIH07XG4gICAgfVxuXG4gICAgLy8gUmVzZXQgYWxsIHBlci1ydW4gZmxhZ3MgY2xlYW5seSBvbiBzY2VuZSBzdGFydC9yZXN0YXJ0XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSAzO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLmZ1ZWxDZWxscyA9IDA7XG4gICAgdGhpcy5sYXVuY2hlc0NvbXBsZXRlZCA9IDA7XG4gICAgdGhpcy5taXNzaW9uSW5kZXggPSAwO1xuICAgIHRoaXMubW91bnRlZFByZWZpeCA9IG51bGw7XG4gICAgdGhpcy5tb3VudGVkU3VmZml4ID0gbnVsbDtcbiAgICB0aGlzLmlzTGF1bmNoaW5nID0gZmFsc2U7XG4gICAgdGhpcy5pc01pc2ZpcmluZyA9IGZhbHNlO1xuICAgIHRoaXMuaXNQYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmhpbnRVc2VkVGhpc01pc3Npb24gPSBmYWxzZTtcbiAgICB0aGlzLndpbmRQaGFzZSA9IDA7XG4gICAgdGhpcy53aW5kTGV2ZWwgPSAwLjIyO1xuICAgIHRoaXMud2luZEd1c3RDb29sZG93biA9IDE0O1xuICAgIHRoaXMud2luZFN0YWJpbGl6ZWRTZWMgPSAwO1xuICAgIHRoaXMuaGFuZ2FyQ2FyZHMgPSBbXTtcbiAgICB0aGlzLnN0YXJTcHJpdGVzID0gW107XG4gICAgdGhpcy5mdWVsSWNvbnMgPSBbXTtcbiAgICB0aGlzLmlzQ29hcnNlUG9pbnRlciA9XG4gICAgICB0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJiB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMubGF5b3V0ID0gdGhpcy5jb21wdXRlTGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIHRoaXMuY3JlYXRlQmFja2dyb3VuZCgpO1xuICAgIHRoaXMuY3JlYXRlTGF1bmNocGFkQW5kUm9ja2V0KCk7XG4gICAgdGhpcy5jcmVhdGVXaW5kR2F1Z2UoKTtcbiAgICB0aGlzLmNyZWF0ZVRvcEh1ZCgpO1xuICAgIHRoaXMuY3JlYXRlQ29udHJvbFBhbmVscygpO1xuICAgIHRoaXMuY3JlYXRlTWlsZXN0b25lQmFubmVyKCk7XG4gICAgdGhpcy5jcmVhdGVUaXRsZU92ZXJsYXkoKTtcbiAgICB0aGlzLmNyZWF0ZUdhbWVPdmVyT3ZlcmxheSgpO1xuXG4gICAgdGhpcy5hcHBseUxheW91dCgpO1xuICAgIHRoaXMubG9hZE1pc3Npb24oMCk7XG4gICAgdGhpcy5zZXRHYW1lcGxheVZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gQmluZCBrZXlib2FyZCBzaG9ydGN1dHNcbiAgICB0aGlzLmJpbmRLZXlib2FyZCgpO1xuXG4gICAgLy8gQmluZCByZXNwb25zaXZlIHJlc2l6ZVxuICAgIGNvbnN0IG9uUmVzaXplID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc2NlbmUgfHwgIXRoaXMuc2NlbmUuaXNBY3RpdmUoKSkgcmV0dXJuO1xuICAgICAgdGhpcy5sYXlvdXQgPSB0aGlzLmNvbXB1dGVMYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgICB0aGlzLmFwcGx5TGF5b3V0KCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCBvblJlc2l6ZSk7XG5cbiAgICAvLyBBdXRvLXNhdmUgcGVyc2lzdGVudCBwcm9ncmVzc1xuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IGJpbmRQcm9ncmVzc0F1dG9TYXZlKCgpID0+IHRoaXMuYnVpbGRQcm9ncmVzc1NuYXBzaG90KCkpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgb25SZXNpemUpO1xuICAgICAgaWYgKHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSkge1xuICAgICAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUoKTtcbiAgICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gbnVsbDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIGhhbmRsZSBmb3IgYXV0b21hdGVkIHZlcmlmaWNhdGlvbiAmIHBsYXl0ZXN0aW5nXG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0dhbWVIYW5kbGUoKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGFNczogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaXNQYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhTXMgLyAxMDAwLCAwLjEpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgIHRoaXMucG9sbEhhcmR3YXJlR2FtZXBhZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gVHdpbmtsZSBzdGFyc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5zdGFyU3ByaXRlcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgcyA9IHRoaXMuc3RhclNwcml0ZXNbaV07XG4gICAgICBzLm9iai5hbHBoYSA9IHMuYmFzZUFscGhhICsgTWF0aC5zaW4odGhpcy50aW1lLm5vdyAqIDAuMDAyICogcy5zcGVlZCArIGkpICogMC4yNTtcbiAgICB9XG5cbiAgICAvLyBQdWxzZSBnYW50cnkgYmVhY29uXG4gICAgaWYgKHRoaXMuZ2FudHJ5QmVhY29uKSB7XG4gICAgICB0aGlzLmdhbnRyeUJlYWNvbi5hbHBoYSA9IDAuNDUgKyAwLjU1ICogTWF0aC5hYnMoTWF0aC5zaW4odGhpcy50aW1lLm5vdyAqIDAuMDA0KSk7XG4gICAgfVxuXG4gICAgLy8gR2VudGxlIHJvY2tldCBob3Zlci9pZGxlIHZpYnJhdGlvbiB3aGVuIHJlYWR5XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuaXNMYXVuY2hpbmcgJiYgIXRoaXMuaXNNaXNmaXJpbmcpIHtcbiAgICAgIHRoaXMudXBkYXRlV2luZChkdCk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIHdpbmQgc3RyZWFrIHBhcnRpY2xlc1xuICAgIHRoaXMud2luZFN0cmVha1RpbWVyIC09IGR0O1xuICAgIGNvbnN0IHN0cmVha0ludGVydmFsID0gdGhpcy53aW5kTGV2ZWwgPiAwLjY1ID8gMC4xOCA6IDAuNzU7XG4gICAgaWYgKHRoaXMud2luZFN0cmVha1RpbWVyIDw9IDAgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy53aW5kU3RyZWFrVGltZXIgPSBzdHJlYWtJbnRlcnZhbDtcbiAgICAgIHRoaXMuc3Bhd25XaW5kU3RyZWFrKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVXaW5kKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy53aW5kU3RhYmlsaXplZFNlYyA+IDApIHtcbiAgICAgIHRoaXMud2luZFN0YWJpbGl6ZWRTZWMgPSBNYXRoLm1heCgwLCB0aGlzLndpbmRTdGFiaWxpemVkU2VjIC0gZHQpO1xuICAgICAgdGhpcy53aW5kTGV2ZWwgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy53aW5kTGV2ZWwsIDAuMTIsIGR0ICogMyk7XG4gICAgICB0aGlzLnVwZGF0ZVdpbmRHYXVnZVZpc3VhbHMoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLndpbmRQaGFzZSArPSBkdCAqIDAuOTtcbiAgICB0aGlzLndpbmRHdXN0Q29vbGRvd24gLT0gZHQ7XG5cbiAgICAvLyBTbW9vdGhseSByaXNlIHRvd2FyZCBhIGd1c3QgcGVhayBhcyBjb29sZG93biBhcHByb2FjaGVzIDBcbiAgICBpZiAodGhpcy53aW5kR3VzdENvb2xkb3duIDw9IDMuNSAmJiB0aGlzLndpbmRHdXN0Q29vbGRvd24gPiAwKSB7XG4gICAgICBjb25zdCByYW1wID0gMSAtIHRoaXMud2luZEd1c3RDb29sZG93biAvIDMuNTtcbiAgICAgIHRoaXMud2luZExldmVsID0gUGhhc2VyLk1hdGguQ2xhbXAoMC40NSArIHJhbXAgKiAwLjUyICsgTWF0aC5zaW4odGhpcy53aW5kUGhhc2UgKiA1KSAqIDAuMDQsIDAsIDEpO1xuICAgIH0gZWxzZSBpZiAodGhpcy53aW5kR3VzdENvb2xkb3duIDw9IDApIHtcbiAgICAgIHRoaXMud2luZExldmVsID0gMTtcbiAgICAgIHRoaXMudHJpZ2dlcldpbmRHdXN0KCk7XG4gICAgICAvLyBOZXh0IGd1c3QgaW4gMTRcdTIwMTMxOCBzZWNvbmRzIChzbGlnaHRseSBicmlza2VyIG9uIGhpZ2hlciBtaWxlc3RvbmVzKVxuICAgICAgY29uc3QgbWlsZXN0b25lID0gZ2V0TWlsZXN0b25lRm9yTGF1bmNoZXModGhpcy5sYXVuY2hlc0NvbXBsZXRlZCk7XG4gICAgICB0aGlzLndpbmRHdXN0Q29vbGRvd24gPSBNYXRoLm1heCgxMSwgMTcgLSBtaWxlc3RvbmUuaWQgKiAxLjUpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCB0YXJnZXQgPSAwLjIyICsgMC4xNiAqIE1hdGguc2luKHRoaXMud2luZFBoYXNlKSArIDAuMDggKiBNYXRoLmNvcyh0aGlzLndpbmRQaGFzZSAqIDIuMyk7XG4gICAgICB0aGlzLndpbmRMZXZlbCA9IFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLndpbmRMZXZlbCwgUGhhc2VyLk1hdGguQ2xhbXAodGFyZ2V0LCAwLjA4LCAwLjU1KSwgZHQgKiAyLjUpO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlV2luZEdhdWdlVmlzdWFscygpO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJXaW5kR3VzdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmlzTGF1bmNoaW5nIHx8IHRoaXMud2luZFN0YWJpbGl6ZWRTZWMgPiAwKSByZXR1cm47XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXlXaW5kR3VzdCgpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDIyMCwgMC4wMDQpO1xuXG4gICAgLy8gU3Bhd24gZ3VzdCBzdHJlYWtzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2OyBpKyspIHtcbiAgICAgIHRoaXMuc3Bhd25XaW5kU3RyZWFrKHRydWUpO1xuICAgIH1cblxuICAgIC8vIFNodWZmbGUgdW5ib2x0ZWQgcGFydHMgaW4gZWFjaCByYWNrXG4gICAgKFsncHJlZml4JywgJ3N1ZmZpeCddIGFzIFN0YWdlVHlwZVtdKS5mb3JFYWNoKCh0eXBlKSA9PiB7XG4gICAgICBjb25zdCB1bm1vdW50ZWQgPSB0aGlzLmhhbmdhckNhcmRzLmZpbHRlcigoYykgPT4gYy50eXBlID09PSB0eXBlICYmICFjLm1vdW50ZWQpO1xuICAgICAgaWYgKHVubW91bnRlZC5sZW5ndGggPCAyKSByZXR1cm47XG5cbiAgICAgIGNvbnN0IHNsb3RzID0gdW5tb3VudGVkLm1hcCgoYykgPT4gYy5zbG90SW5kZXgpO1xuICAgICAgLy8gRmlzaGVyLVlhdGVzIHNodWZmbGUgZW5zdXJpbmcgYXQgbGVhc3Qgb25lIGNoYW5nZVxuICAgICAgZm9yIChsZXQgaSA9IHNsb3RzLmxlbmd0aCAtIDE7IGkgPiAwOyBpLS0pIHtcbiAgICAgICAgY29uc3QgaiA9IE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIChpICsgMSkpO1xuICAgICAgICBbc2xvdHNbaV0sIHNsb3RzW2pdXSA9IFtzbG90c1tqXSwgc2xvdHNbaV1dO1xuICAgICAgfVxuXG4gICAgICB1bm1vdW50ZWQuZm9yRWFjaCgoY2FyZCwgaWR4KSA9PiB7XG4gICAgICAgIGNhcmQuc2xvdEluZGV4ID0gc2xvdHNbaWR4XTtcbiAgICAgICAgY29uc3QgcG9zID0gdGhpcy5nZXRDYXJkSG9tZVBvc2l0aW9uKGNhcmQudHlwZSwgY2FyZC5zbG90SW5kZXgpO1xuICAgICAgICBjYXJkLmhvbWVYID0gcG9zLng7XG4gICAgICAgIGNhcmQuaG9tZVkgPSBwb3MueTtcbiAgICAgICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKGNhcmQuY29udGFpbmVyKTtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBjYXJkLmNvbnRhaW5lcixcbiAgICAgICAgICB4OiBjYXJkLmhvbWVYLFxuICAgICAgICAgIHk6IGNhcmQuaG9tZVksXG4gICAgICAgICAgYW5nbGU6IHsgZnJvbTogUGhhc2VyLk1hdGguQmV0d2VlbigtMTAsIDEwKSwgdG86IDAgfSxcbiAgICAgICAgICBkdXJhdGlvbjogMzgwLFxuICAgICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgICB9KTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zaG93RmVlZGJhY2soJ1dJTkQgR1VTVCEgVW5ib2x0ZWQgaGFuZ2FyIHBhcnRzIHNjcmFtYmxlZCEnLCAnIzM4ZThkOCcpO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bldpbmRTdHJlYWsoaW50ZW5zZSA9IGZhbHNlKTogdm9pZCB7XG4gICAgY29uc3QgeSA9IFBoYXNlci5NYXRoLkJldHdlZW4oTWF0aC5mbG9vcih0aGlzLmxheW91dC5odWRIICsgMjApLCBNYXRoLmZsb29yKHRoaXMubGF5b3V0Lmdyb3VuZFkgLSA0MCkpO1xuICAgIGNvbnN0IHN0cmVhayA9IHRoaXMuYWRkLmltYWdlKC02MCwgeSwgJ3Bfd2luZCcpLnNldERlcHRoKDQpO1xuICAgIHN0cmVhay5zZXRTY2FsZShpbnRlbnNlID8gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDEuNiwgMi44KSA6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjgsIDEuNCksIDAuNyk7XG4gICAgc3RyZWFrLnNldEFscGhhKGludGVuc2UgPyAwLjU1IDogMC4yMik7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHN0cmVhayxcbiAgICAgIHg6IHRoaXMubGF5b3V0LncgKyAxMDAsXG4gICAgICBkdXJhdGlvbjogaW50ZW5zZSA/IFBoYXNlci5NYXRoLkJldHdlZW4oMzYwLCA1ODApIDogUGhhc2VyLk1hdGguQmV0d2Vlbig5MDAsIDE0MDApLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gc3RyZWFrLmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZUxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IExheW91dE1ldHJpY3Mge1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDgwIHx8IHcgPCA3NjA7XG4gICAgY29uc3QgaHVkSCA9IGNvbXBhY3QgPyA1MCA6IDYyO1xuICAgIGNvbnN0IHBhZFggPSBNYXRoLnJvdW5kKHcgKiAoY29tcGFjdCA/IDAuMjYgOiAwLjI3KSk7XG4gICAgY29uc3QgZ3JvdW5kWSA9IE1hdGgucm91bmQoaCAqIDAuODcpO1xuXG4gICAgLy8gUm9ja2V0IHN0YWdlIHNpemluZzogMyBzdGFja2VkIHN0YWdlcyBtdXN0IGZpdCBjb21mb3J0YWJseSBiZXR3ZWVuIGh1ZEggKyAyNCBhbmQgZ3JvdW5kWSAtIDEyXG4gICAgY29uc3QgYXZhaWxSb2NrZXRIID0gTWF0aC5tYXgoMTcwLCBncm91bmRZIC0gaHVkSCAtIDM2KTtcbiAgICBjb25zdCBzdGFnZVN0ZXBZID0gTWF0aC5taW4oY29tcGFjdCA/IDgyIDogMTI4LCBNYXRoLmZsb29yKGF2YWlsUm9ja2V0SCAvIDMuMTUpKTtcbiAgICBjb25zdCBzdGFnZVNjYWxlID0gc3RhZ2VTdGVwWSAvIDIxNTtcblxuICAgIGNvbnN0IHN1ZmZpeFkgPSBncm91bmRZIC0gTWF0aC5yb3VuZChzdGFnZVN0ZXBZICogMC41Nik7XG4gICAgY29uc3Qgcm9vdFkgPSBzdWZmaXhZIC0gc3RhZ2VTdGVwWTtcbiAgICBjb25zdCBwcmVmaXhZID0gcm9vdFkgLSBzdGFnZVN0ZXBZO1xuXG4gICAgY29uc3QgcGFuZWxYID0gTWF0aC5yb3VuZCh3ICogKGNvbXBhY3QgPyAwLjQ1IDogMC40NykpO1xuICAgIGNvbnN0IHJpZ2h0TWFyZ2luID0gY29tcGFjdCA/IDEyIDogMjA7XG4gICAgY29uc3QgcGFuZWxXID0gTWF0aC5tYXgoMjgwLCB3IC0gcGFuZWxYIC0gcmlnaHRNYXJnaW4pO1xuICAgIGNvbnN0IHBhbmVsVG9wID0gaHVkSCArIChjb21wYWN0ID8gOCA6IDE0KTtcbiAgICBjb25zdCB1c2FibGVIID0gaCAtIHBhbmVsVG9wIC0gKGNvbXBhY3QgPyAxMCA6IDE2KTtcblxuICAgIGNvbnN0IGJyaWVmSCA9IE1hdGgucm91bmQodXNhYmxlSCAqIChjb21wYWN0ID8gMC4yIDogMC4yKSk7XG4gICAgY29uc3QgZ2FwID0gY29tcGFjdCA/IDUgOiAxMDtcbiAgICBjb25zdCBtZXRlclkgPSBwYW5lbFRvcCArIGJyaWVmSCArIGdhcDtcbiAgICBjb25zdCBtZXRlckggPSBNYXRoLnJvdW5kKHVzYWJsZUggKiAoY29tcGFjdCA/IDAuMjQgOiAwLjIzKSk7XG4gICAgY29uc3QgdHJheVkgPSBtZXRlclkgKyBtZXRlckggKyBnYXA7XG4gICAgY29uc3QgYWN0aW9uSCA9IGNvbXBhY3QgPyA0MiA6IDU2O1xuICAgIGNvbnN0IGFjdGlvblkgPSBwYW5lbFRvcCArIHVzYWJsZUggLSBhY3Rpb25IO1xuICAgIGNvbnN0IHRyYXlIID0gTWF0aC5tYXgoOTIsIGFjdGlvblkgLSB0cmF5WSAtIGdhcCk7XG5cbiAgICByZXR1cm4ge1xuICAgICAgdyxcbiAgICAgIGgsXG4gICAgICBjb21wYWN0LFxuICAgICAgaHVkSCxcbiAgICAgIHBhZFgsXG4gICAgICBncm91bmRZLFxuICAgICAgc3RhZ2VTY2FsZSxcbiAgICAgIHN0YWdlU3RlcFksXG4gICAgICByb290WSxcbiAgICAgIHByZWZpeFksXG4gICAgICBzdWZmaXhZLFxuICAgICAgcGFuZWxYLFxuICAgICAgcGFuZWxXLFxuICAgICAgcGFuZWxUb3AsXG4gICAgICBicmllZkgsXG4gICAgICBtZXRlclksXG4gICAgICBtZXRlckgsXG4gICAgICB0cmF5WSxcbiAgICAgIHRyYXlILFxuICAgICAgYWN0aW9uWSxcbiAgICAgIGFjdGlvbkgsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQmFja2dyb3VuZCgpOiB2b2lkIHtcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc3BhY2Vwb3J0X2JnJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLnNreU92ZXJsYXkgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgMTAwLCAxMDAsIDB4MGIxMDI0LCAwKS5zZXRPcmlnaW4oMCwgMCkuc2V0RGVwdGgoMSk7XG5cbiAgICAvLyBTdWJ0bGUgdHdpbmtsaW5nIHN0YXIgYWNjZW50cyBpbiB1cHBlciBza3lcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM2OyBpKyspIHtcbiAgICAgIGNvbnN0IHN0YXIgPSB0aGlzLmFkZFxuICAgICAgICAuY2lyY2xlKFxuICAgICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oMTAsIDE0MDApLFxuICAgICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oNDAsIDMyMCksXG4gICAgICAgICAgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDEsIDIuMiksXG4gICAgICAgICAgaSAlIDQgPT09IDAgPyAweGZlZjA4YSA6IDB4ZTBmMmZlLFxuICAgICAgICAgIDAuNyxcbiAgICAgICAgKVxuICAgICAgICAuc2V0RGVwdGgoMik7XG4gICAgICB0aGlzLnN0YXJTcHJpdGVzLnB1c2goe1xuICAgICAgICBvYmo6IHN0YXIsXG4gICAgICAgIGJhc2VBbHBoYTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuMzUsIDAuNyksXG4gICAgICAgIHNwZWVkOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC43LCAyLjApLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVMYXVuY2hwYWRBbmRSb2NrZXQoKTogdm9pZCB7XG4gICAgLy8gTGF1bmNocGFkIGJsYXN0IGdsb3dcbiAgICB0aGlzLnBhZEdsb3cgPSB0aGlzLmFkZC5lbGxpcHNlKDAsIDAsIDE2MCwgMjYsIDB4ZmI5MjNjLCAwLjIyKS5zZXREZXB0aCgzKTtcblxuICAgIC8vIEdhbnRyeSB0b3dlclxuICAgIHRoaXMuZ2FudHJ5ID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2dhbnRyeV90b3dlcicpLnNldE9yaWdpbigwLjUsIDEpLnNldERlcHRoKDUpO1xuICAgIHRoaXMuZ2FudHJ5QmVhY29uID0gdGhpcy5hZGQuY2lyY2xlKDAsIDAsIDUsIDB4ZmY0ZDRkLCAwLjkpLnNldERlcHRoKDYpO1xuXG4gICAgLy8gTGF1bmNoIHBhcnRpY2xlcyAoY3JlYXRlZCBiZWhpbmQgcm9ja2V0KVxuICAgIHRoaXMubGF1bmNoU21va2VFbWl0dGVyID0gdGhpcy5hZGQucGFydGljbGVzKDAsIDAsICdwX3Ntb2tlJywge1xuICAgICAgc3BlZWQ6IHsgbWluOiA0MCwgbWF4OiAxNjAgfSxcbiAgICAgIGFuZ2xlOiB7IG1pbjogNjUsIG1heDogMTE1IH0sXG4gICAgICBzY2FsZTogeyBzdGFydDogMC43LCBlbmQ6IDIuMyB9LFxuICAgICAgYWxwaGE6IHsgc3RhcnQ6IDAuNywgZW5kOiAwIH0sXG4gICAgICBsaWZlc3BhbjogNzAwLFxuICAgICAgdGludDogWzB4ZTJlOGYwLCAweDk0YTNiOCwgMHhmZWYzYzddLFxuICAgICAgZW1pdHRpbmc6IGZhbHNlLFxuICAgIH0pLnNldERlcHRoKDcpO1xuXG4gICAgdGhpcy5sYXVuY2hGbGFtZUVtaXR0ZXIgPSB0aGlzLmFkZC5wYXJ0aWNsZXMoMCwgMCwgJ3Bfc3BhcmsnLCB7XG4gICAgICBzcGVlZDogeyBtaW46IDE0MCwgbWF4OiAzMjAgfSxcbiAgICAgIGFuZ2xlOiB7IG1pbjogNzgsIG1heDogMTAyIH0sXG4gICAgICBzY2FsZTogeyBzdGFydDogMS41LCBlbmQ6IDAuMiB9LFxuICAgICAgYWxwaGE6IHsgc3RhcnQ6IDEsIGVuZDogMCB9LFxuICAgICAgbGlmZXNwYW46IDM4MCxcbiAgICAgIHRpbnQ6IFsweGZlZjA4YSwgMHhmOTczMTYsIDB4ZWY0NDQ0XSxcbiAgICAgIGJsZW5kTW9kZTogJ0FERCcsXG4gICAgICBlbWl0dGluZzogZmFsc2UsXG4gICAgfSkuc2V0RGVwdGgoOCk7XG5cbiAgICAvLyBEb2NraW5nIHNsb3QgZ3VpZGVzIChzdGF5IG9uIHRoZSBwYWQgd2hlbiByb2NrZXQgbGF1bmNoZXMpXG4gICAgdGhpcy5wcmVmaXhTbG90Wm9uZSA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5wcmVmaXhTbG90TGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1BSRUZJWCBTTE9UXFxuKG9wdGlvbmFsKScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzY3ZThmOScsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCg3KTtcblxuICAgIHRoaXMuc3VmZml4U2xvdFpvbmUgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDYpO1xuICAgIHRoaXMuc3VmZml4U2xvdExhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTVUZGSVggU0xPVFxcbihvcHRpb25hbCknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZGJhNzQnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoNyk7XG5cbiAgICAvLyBSb2NrZXQgYXNzZW1ibHkgY29udGFpbmVyIChtb3ZlcyB0b2dldGhlciBvbiBsYXVuY2ggLyByYXR0bGUpXG4gICAgdGhpcy5yb2NrZXRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTApO1xuXG4gICAgLy8gQmFzZSBtaW5pbWFsIG5venpsZSB3aGVuIG5vIHN1ZmZpeCBib29zdGVyIGlzIG1vdW50ZWRcbiAgICB0aGlzLmJhc2VOb3p6bGVHcmFwaGljID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnJvY2tldENvbnRhaW5lci5hZGQodGhpcy5iYXNlTm96emxlR3JhcGhpYyk7XG5cbiAgICAvLyBTdWZmaXggbW91bnRlZCBzdGFnZVxuICAgIHRoaXMuc3VmZml4TW91bnRlZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnN1ZmZpeE1vdW50ZWRTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc3VmZml4X2Jvb3N0ZXInKS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMuc3VmZml4TW91bnRlZExhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xNCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICczNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIHN0cm9rZTogJyMxZTFiNGInLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuc3VmZml4TW91bnRlZENvbnRhaW5lci5hZGQoW3RoaXMuc3VmZml4TW91bnRlZFNwcml0ZSwgdGhpcy5zdWZmaXhNb3VudGVkTGFiZWxdKTtcbiAgICB0aGlzLnN1ZmZpeE1vdW50ZWRTcHJpdGUuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMuc3VmZml4TW91bnRlZFNwcml0ZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5pc0xhdW5jaGluZyAmJiB0aGlzLm1vdW50ZWRTdWZmaXgpIHtcbiAgICAgICAgdGhpcy51bm1vdW50QWZmaXgoJ3N1ZmZpeCcpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gUm9vdCBjb3JlIGZ1c2VsYWdlIChhbHdheXMgbW91bnRlZClcbiAgICB0aGlzLnJvb3RTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncm9vdF9jb3JlJykuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLnJvb3RMYWJlbEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnJvb3RMYWJlbFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1JPT1QnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMwZjE3MmEnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIFByZWZpeCBtb3VudGVkIHN0YWdlXG4gICAgdGhpcy5wcmVmaXhNb3VudGVkQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMucHJlZml4TW91bnRlZFNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdwcmVmaXhfbm9zZWNvbmUnKS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMucHJlZml4TW91bnRlZExhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDMyLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzM0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzBmMTcyYScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5wcmVmaXhNb3VudGVkQ29udGFpbmVyLmFkZChbdGhpcy5wcmVmaXhNb3VudGVkU3ByaXRlLCB0aGlzLnByZWZpeE1vdW50ZWRMYWJlbF0pO1xuICAgIHRoaXMucHJlZml4TW91bnRlZFNwcml0ZS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5wcmVmaXhNb3VudGVkU3ByaXRlLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLmlzTGF1bmNoaW5nICYmIHRoaXMubW91bnRlZFByZWZpeCkge1xuICAgICAgICB0aGlzLnVubW91bnRBZmZpeCgncHJlZml4Jyk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnJvY2tldENvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5zdWZmaXhNb3VudGVkQ29udGFpbmVyLFxuICAgICAgdGhpcy5yb290U3ByaXRlLFxuICAgICAgdGhpcy5yb290TGFiZWxCZyxcbiAgICAgIHRoaXMucm9vdExhYmVsVGV4dCxcbiAgICAgIHRoaXMucHJlZml4TW91bnRlZENvbnRhaW5lcixcbiAgICBdKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlV2luZEdhdWdlKCk6IHZvaWQge1xuICAgIHRoaXMud2luZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyMCk7XG4gICAgdGhpcy53aW5kUGFuZWxCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy53aW5kVGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDEwLCA3LCAnV0lORCBHQVVHRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzk0YTNiOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwKTtcbiAgICB0aGlzLndpbmRWYWx1ZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMTQ2LCA3LCAnMTIgS1QnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMzOGU4ZDgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMCk7XG4gICAgdGhpcy53aW5kQmFyQmcgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMTAsIDI5LCAxMzYsIDEwLCAweDBmMTcyYSkuc2V0T3JpZ2luKDAsIDAuNSkuc2V0U3Ryb2tlU3R5bGUoMSwgMHgzMzQxNTUpO1xuICAgIHRoaXMud2luZEJhckZpbGwgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMTEsIDI5LCAyNCwgOCwgMHgzOGU4ZDgpLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgdGhpcy53aW5kQ29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLndpbmRQYW5lbEJnLFxuICAgICAgdGhpcy53aW5kVGl0bGVUZXh0LFxuICAgICAgdGhpcy53aW5kVmFsdWVUZXh0LFxuICAgICAgdGhpcy53aW5kQmFyQmcsXG4gICAgICB0aGlzLndpbmRCYXJGaWxsLFxuICAgIF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVUb3BIdWQoKTogdm9pZCB7XG4gICAgdGhpcy5odWRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMzApO1xuICAgIHRoaXMuaHVkQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgdGhpcy5zY29yZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMTYsIDEwLCAnU0NPUkUgMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y4ZmFmYycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwKTtcblxuICAgIHRoaXMuc3RyZWFrVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgxNiwgMzQsICdTVFJFQUsgMCBcdTIwMjIgeDEuMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZiYmYyNCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwKTtcblxuICAgIHRoaXMubWlsZXN0b25lVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCA4LCAnTE9XIE9SQklUJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE3cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMzhlOGQ4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMCk7XG5cbiAgICB0aGlzLm1pbGVzdG9uZVN1YlRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMjksICcwIC8gNiBMQVVOQ0hFUycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjY2JkNWUxJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMCk7XG5cbiAgICB0aGlzLm1pbGVzdG9uZUJhckJnID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDQ4LCAxNjAsIDYsIDB4MWUyOTNiKS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMubWlsZXN0b25lQmFyRmlsbCA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCA0OCwgNCwgNiwgMHgzOGU4ZDgpLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMuaHVkQmcsXG4gICAgICB0aGlzLnNjb3JlVGV4dCxcbiAgICAgIHRoaXMuc3RyZWFrVGV4dCxcbiAgICAgIHRoaXMubWlsZXN0b25lVGV4dCxcbiAgICAgIHRoaXMubWlsZXN0b25lU3ViVGV4dCxcbiAgICAgIHRoaXMubWlsZXN0b25lQmFyQmcsXG4gICAgICB0aGlzLm1pbGVzdG9uZUJhckZpbGwsXG4gICAgXSk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgY29uc3QgaWNvbiA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdmdWVsX2NlbGwnKS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgICAgdGhpcy5mdWVsSWNvbnMucHVzaChpY29uKTtcbiAgICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZChpY29uKTtcbiAgICB9XG5cbiAgICAvLyBNdXRlIGJ1dHRvblxuICAgIHRoaXMubXV0ZUJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICBjb25zdCBtdXRlQmcgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgNjgsIDM0LCAweDFlMjkzYiwgMC45Mikuc2V0U3Ryb2tlU3R5bGUoMS41LCAweDQ3NTU2OSk7XG4gICAgdGhpcy5tdXRlQnRuVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0ZYIE9OJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZTJlOGYwJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5tdXRlQnRuLmFkZChbbXV0ZUJnLCB0aGlzLm11dGVCdG5UZXh0XSk7XG4gICAgbXV0ZUJnLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBtdXRlQmcub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0VGV4dChtdXRlZCA/ICdNVVRFRCcgOiAnU0ZYIE9OJyk7XG4gICAgICB0aGlzLm11dGVCdG5UZXh0LnNldENvbG9yKG11dGVkID8gJyNmODcxNzEnIDogJyNlMmU4ZjAnKTtcbiAgICB9KTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQodGhpcy5tdXRlQnRuKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQ29udHJvbFBhbmVscygpOiB2b2lkIHtcbiAgICB0aGlzLnVpQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDIwKTtcblxuICAgIC8vIDEuIE1pc3Npb24gQnJpZWYgQ2FyZFxuICAgIHRoaXMuYnJpZWZCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5icmllZkhlYWRlclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ01JU1NJT04gQlJJRUYgIzAxIFx1MjAyMiBHMicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzM4ZThkOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwKTtcblxuICAgIHRoaXMuYnJpZWZCb2R5VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnXCJub3QgaGFwcHlcIicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZlZjA4YScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwKTtcblxuICAgIHRoaXMuYnJpZWZSb290VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnUk9PVCBDT1JFOiBoYXBweSAoZmVlbGluZyBqb3kpJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNjYmQ1ZTEnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMCk7XG5cbiAgICAvLyAyLiBMaXZlIE1lYW5pbmcgTWV0ZXIgQ2FyZFxuICAgIHRoaXMubWV0ZXJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5tZXRlckZvcm11bGFUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdMSVZFIE1FQU5JTkcgTUVURVIgXHUyMDIyIFtoYXBweV0nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM5NGEzYjgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMCk7XG5cbiAgICB0aGlzLm1ldGVyU3RhdHVzQmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NUQU5EQlknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM5NGEzYjgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMCk7XG5cbiAgICB0aGlzLm1ldGVyV29yZFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0hBUFBZJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDApO1xuXG4gICAgdGhpcy5tZXRlck1lYW5pbmdUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdmZWVsaW5nIGpveScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjZTJlOGYwJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDApO1xuXG4gICAgdGhpcy5mZWVkYmFja1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZiYmYyNCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwKTtcblxuICAgIC8vIDMuIEhhbmdhciBQYXJ0cyBUcmF5XG4gICAgdGhpcy50cmF5QmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMucHJlZml4Um93VGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1BSRUZJWCBOT1NFQ09ORVMgKFRPUCBTVEFHRSknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM1ZWVhZDQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMCk7XG5cbiAgICB0aGlzLnN1ZmZpeFJvd1RpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTVUZGSVggQk9PU1RFUlMgKEJPVFRPTSBTVEFHRSknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZGJhNzQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMCk7XG5cbiAgICB0aGlzLnByZWZpeENsZWFyQnRuID0gdGhpcy5jcmVhdGVNaW5pQ2xlYXJCdXR0b24oJ05PIFBSRUZJWCcsIDB4MGY3NjZlLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5pc0xhdW5jaGluZykgdGhpcy51bm1vdW50QWZmaXgoJ3ByZWZpeCcpO1xuICAgIH0pO1xuICAgIHRoaXMuc3VmZml4Q2xlYXJCdG4gPSB0aGlzLmNyZWF0ZU1pbmlDbGVhckJ1dHRvbignTk8gU1VGRklYJywgMHhjMjQxMGMsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLmlzTGF1bmNoaW5nKSB0aGlzLnVubW91bnRBZmZpeCgnc3VmZml4Jyk7XG4gICAgfSk7XG5cbiAgICAvLyA0LiBQcmltYXJ5IEFjdGlvbiBCYXIgKElHTklURSAvIExBVU5DSCArIEZVRUwgQk9PU1QpXG4gICAgdGhpcy5pZ25pdGVCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5pZ25pdGVCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5pZ25pdGVCdG5MYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnSUdOSVRFICYgTEFVTkNIJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMGYxNzJhJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5pZ25pdGVCdG4uYWRkKFt0aGlzLmlnbml0ZUJ0bkJnLCB0aGlzLmlnbml0ZUJ0bkxhYmVsXSk7XG5cbiAgICB0aGlzLmJvb3N0QnRuID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMuYm9vc3RCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5ib29zdEJ0bkxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdGVUVMIEJPT1NUICgwKScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2UyZThmMCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuYm9vc3RCdG4uYWRkKFt0aGlzLmJvb3N0QnRuQmcsIHRoaXMuYm9vc3RCdG5MYWJlbF0pO1xuXG4gICAgdGhpcy51aUNvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5icmllZkJnLFxuICAgICAgdGhpcy5icmllZkhlYWRlclRleHQsXG4gICAgICB0aGlzLmJyaWVmQm9keVRleHQsXG4gICAgICB0aGlzLmJyaWVmUm9vdFRleHQsXG4gICAgICB0aGlzLm1ldGVyQmcsXG4gICAgICB0aGlzLm1ldGVyRm9ybXVsYVRleHQsXG4gICAgICB0aGlzLm1ldGVyU3RhdHVzQmFkZ2UsXG4gICAgICB0aGlzLm1ldGVyV29yZFRleHQsXG4gICAgICB0aGlzLm1ldGVyTWVhbmluZ1RleHQsXG4gICAgICB0aGlzLmZlZWRiYWNrVGV4dCxcbiAgICAgIHRoaXMudHJheUJnLFxuICAgICAgdGhpcy5wcmVmaXhSb3dUaXRsZSxcbiAgICAgIHRoaXMuc3VmZml4Um93VGl0bGUsXG4gICAgICB0aGlzLnByZWZpeENsZWFyQnRuLFxuICAgICAgdGhpcy5zdWZmaXhDbGVhckJ0bixcbiAgICAgIHRoaXMuaWduaXRlQnRuLFxuICAgICAgdGhpcy5ib29zdEJ0bixcbiAgICBdKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlTWluaUNsZWFyQnV0dG9uKFxuICAgIHRleHQ6IHN0cmluZyxcbiAgICB0aW50OiBudW1iZXIsXG4gICAgb25DbGljazogKCkgPT4gdm9pZCxcbiAgKTogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB7XG4gICAgY29uc3QgYyA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCA4MiwgMjIsIHRpbnQsIDAuMzUpLnNldFN0cm9rZVN0eWxlKDEsIHRpbnQpO1xuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIHRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y4ZmFmYycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGJnLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBiZy5vbigncG9pbnRlcmRvd24nLCBvbkNsaWNrKTtcbiAgICBjLmFkZChbYmcsIGxhYmVsXSk7XG4gICAgcmV0dXJuIGM7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZU1pbGVzdG9uZUJhbm5lcigpOiB2b2lkIHtcbiAgICB0aGlzLmJhbm5lckNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg1MCkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5iYW5uZXJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5iYW5uZXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZWYwOGEnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuYmFubmVyQ29udGFpbmVyLmFkZChbdGhpcy5iYW5uZXJCZywgdGhpcy5iYW5uZXJUZXh0XSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVRpdGxlT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg2MCk7XG5cbiAgICBjb25zdCBiYWNrZHJvcCA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAyMDAwLCAxMjAwLCAweDA3MGIxYSwgMC41Nikuc2V0T3JpZ2luKDAuNSk7XG4gICAgY29uc3QgY2FyZCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY2FyZC5maWxsU3R5bGUoMHgwZjE3MmEsIDAuOTIpO1xuICAgIGNhcmQuZmlsbFJvdW5kZWRSZWN0KC0yNzAsIC0xNjUsIDU0MCwgMzMwLCAxOCk7XG4gICAgY2FyZC5saW5lU3R5bGUoMywgMHgzOGU4ZDgsIDAuOTUpO1xuICAgIGNhcmQuc3Ryb2tlUm91bmRlZFJlY3QoLTI3MCwgLTE2NSwgNTQwLCAzMzAsIDE4KTtcblxuICAgIGNvbnN0IGJhZGdlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xMzQsICdMSU5HVUlTVElDIEFFUk9TUEFDRSBESVZJU0lPTiBcdTIwMjIgRzJcdTIwMTNHNScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzM4ZThkOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgdGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTg2LCAnT1JCSVRBTCBXT1JEIEZPUkdFJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzQycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmVmMDhhJyxcbiAgICAgICAgc3Ryb2tlOiAnIzBmMTcyYScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzdWJ0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgMCxcbiAgICAgICAgLTIyLFxuICAgICAgICAnQm9sdCBwcmVmaXggbm9zZWNvbmVzIGFuZCBzdWZmaXggYm9vc3RlcnMgb250b1xcbmVhY2ggcm9vdCBjb3JlIHRvIG1hdGNoIHRoZSBtaXNzaW9uIGJyaWVmLicsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTdweCcsXG4gICAgICAgICAgY29sb3I6ICcjZTJlOGYwJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgbGluZVNwYWNpbmc6IDQsXG4gICAgICAgIH0sXG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBsZWdlbmQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIDAsXG4gICAgICAgIDM2LFxuICAgICAgICB0aGlzLmlzQ29hcnNlUG9pbnRlclxuICAgICAgICAgID8gJ1RBUCBPUiBEUkFHIE1PRFVMRVMgVE8gQk9MVCBcdTIwMjIgVEFQIElHTklURSBUTyBMQVVOQ0gnXG4gICAgICAgICAgOiAnQ0xJQ0sgT1IgRFJBRyBNT0RVTEVTIFRPIEJPTFQgXHUyMDIyIEVOVEVSIC8gQ0xJQ0sgSUdOSVRFJyxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyM5NGEzYjgnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgfSxcbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIFByaW1hcnkgU3RhcnQgQ1RBIGJ1dHRvblxuICAgIGNvbnN0IGJ0bkJnID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDEwMiwgMjYwLCA1NiwgMHhmNTllMGIsIDEpLnNldFN0cm9rZVN0eWxlKDMsIDB4ZmVmMDhhKTtcbiAgICBjb25zdCBidG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDEwMiwgJ1NUQVJUIE1JU1NJT04nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMwZjE3MmEnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGJ0bkJnLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBidG5CZy5vbigncG9pbnRlcm92ZXInLCAoKSA9PiBidG5CZy5zZXRGaWxsU3R5bGUoMHhmYmJmMjQpKTtcbiAgICBidG5CZy5vbigncG9pbnRlcm91dCcsICgpID0+IGJ0bkJnLnNldEZpbGxTdHlsZSgweGY1OWUwYikpO1xuICAgIGJ0bkJnLm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMuc3RhcnRHYW1lKCkpO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkKFtiYWNrZHJvcCwgY2FyZCwgYmFkZ2UsIHRpdGxlLCBzdWJ0aXRsZSwgbGVnZW5kLCBidG5CZywgYnRuVGV4dF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVHYW1lT3Zlck92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy5nYW1lb3Zlck92ZXJsYXkgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNjUpLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgY29uc3QgYmFja2Ryb3AgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgMjAwMCwgMTIwMCwgMHgwNzBiMWEsIDAuNzIpLnNldE9yaWdpbigwLjUpO1xuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNhcmQuZmlsbFN0eWxlKDB4MGYxNzJhLCAwLjk2KTtcbiAgICBjYXJkLmZpbGxSb3VuZGVkUmVjdCgtMjUwLCAtMTU1LCA1MDAsIDMxMCwgMTgpO1xuICAgIGNhcmQubGluZVN0eWxlKDMsIDB4ZmJiZjI0LCAxKTtcbiAgICBjYXJkLnN0cm9rZVJvdW5kZWRSZWN0KC0yNTAsIC0xNTUsIDUwMCwgMzEwLCAxOCk7XG5cbiAgICBjb25zdCBoZWFkaW5nID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xMTIsICdERUVQIFNQQUNFIEFDSElFVkVEIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICczNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZlZjA4YScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5nYW1lb3ZlclN0YXRzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMTYsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnI2UyZThmMCcsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgbGluZVNwYWNpbmc6IDEwLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHJldHJ5QmcgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgOTYsIDI0MCwgNTIsIDB4MzhlOGQ4LCAxKS5zZXRTdHJva2VTdHlsZSgzLCAweGNjZmJmMSk7XG4gICAgY29uc3QgcmV0cnlUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDk2LCAnTEFVTkNIIE5FVyBUT1VSJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMGYxNzJhJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICByZXRyeUJnLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICByZXRyeUJnLm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMucmVzdGFydFJ1bigpKTtcblxuICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5LmFkZChbYmFja2Ryb3AsIGNhcmQsIGhlYWRpbmcsIHRoaXMuZ2FtZW92ZXJTdGF0c1RleHQsIHJldHJ5QmcsIHJldHJ5VGV4dF0pO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlCb2x0U25hcCgpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5LnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuc2V0R2FtZXBsYXlWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMudXBkYXRlSHVkVGV4dCgpO1xuICAgIHRoaXMudXBkYXRlTWVhbmluZ01ldGVyKCk7XG4gIH1cblxuICBwcml2YXRlIHJlc3RhcnRSdW4oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheUJvbHRTbmFwKCk7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5saXZlcyA9IDM7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuZnVlbENlbGxzID0gMDtcbiAgICB0aGlzLmxhdW5jaGVzQ29tcGxldGVkID0gMDtcbiAgICB0aGlzLm1pc3Npb25JbmRleCA9IDA7XG4gICAgdGhpcy53aW5kU3RhYmlsaXplZFNlYyA9IDA7XG4gICAgdGhpcy53aW5kR3VzdENvb2xkb3duID0gMTQ7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5nYW1lb3Zlck92ZXJsYXkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5zZXRHYW1lcGxheVZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5sb2FkTWlzc2lvbigwKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZFRleHQoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0R2FtZXBsYXlWaXNpYmxlKHZpc2libGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5zZXRWaXNpYmxlKHZpc2libGUpO1xuICAgIHRoaXMudWlDb250YWluZXIuc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgICB0aGlzLndpbmRDb250YWluZXIuc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgICB0aGlzLnByZWZpeFNsb3Rab25lLnNldFZpc2libGUodmlzaWJsZSk7XG4gICAgdGhpcy5wcmVmaXhTbG90TGFiZWwuc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgICB0aGlzLnN1ZmZpeFNsb3Rab25lLnNldFZpc2libGUodmlzaWJsZSk7XG4gICAgdGhpcy5zdWZmaXhTbG90TGFiZWwuc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5oYW5nYXJDYXJkcykge1xuICAgICAgYy5jb250YWluZXIuc2V0VmlzaWJsZSh2aXNpYmxlICYmICFjLm1vdW50ZWQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3VycmVudE1pc3Npb24oKTogTWlzc2lvbkJyaWVmIHtcbiAgICByZXR1cm4gTUlTU0lPTlNbdGhpcy5taXNzaW9uSW5kZXggJSBNSVNTSU9OUy5sZW5ndGhdO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkTWlzc2lvbihpbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5taXNzaW9uSW5kZXggPSBpbmRleDtcbiAgICB0aGlzLm1vdW50ZWRQcmVmaXggPSBudWxsO1xuICAgIHRoaXMubW91bnRlZFN1ZmZpeCA9IG51bGw7XG4gICAgdGhpcy5pc0xhdW5jaGluZyA9IGZhbHNlO1xuICAgIHRoaXMuaXNNaXNmaXJpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmhpbnRVc2VkVGhpc01pc3Npb24gPSBmYWxzZTtcblxuICAgIGNvbnN0IG1pc3Npb24gPSB0aGlzLmN1cnJlbnRNaXNzaW9uKCk7XG4gICAgY29uc3QgbWlsZXN0b25lID0gZ2V0TWlsZXN0b25lRm9yTGF1bmNoZXModGhpcy5sYXVuY2hlc0NvbXBsZXRlZCk7XG5cbiAgICAvLyBTdWJ0bGUgc2t5IHRpbnQgcHJvZ3Jlc3Npb24gd2l0aCBvcmJpdCBtaWxlc3RvbmVcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0VGludChtaWxlc3RvbmUuc2t5VGludCk7XG5cbiAgICAvLyBSZXNldCByb2NrZXQgcG9zaXRpb25cbiAgICB0aGlzLnR3ZWVucy5raWxsVHdlZW5zT2YodGhpcy5yb2NrZXRDb250YWluZXIpO1xuICAgIHRoaXMucm9ja2V0Q29udGFpbmVyLnNldFBvc2l0aW9uKHRoaXMubGF5b3V0LnBhZFgsIDApO1xuICAgIHRoaXMucm9ja2V0Q29udGFpbmVyLnNldEFuZ2xlKDApO1xuICAgIHRoaXMucm9ja2V0Q29udGFpbmVyLnNldEFscGhhKDEpO1xuXG4gICAgLy8gVXBkYXRlIHJvb3QgY29yZSBsYWJlbFxuICAgIHRoaXMucm9vdExhYmVsVGV4dC5zZXRUZXh0KG1pc3Npb24ucm9vdC50b1VwcGVyQ2FzZSgpKTtcbiAgICB0aGlzLmZpdFRleHRUb1dpZHRoKHRoaXMucm9vdExhYmVsVGV4dCwgMTEyICogdGhpcy5sYXlvdXQuc3RhZ2VTY2FsZSwgdGhpcy5sYXlvdXQuY29tcGFjdCA/IDE2IDogMjEpO1xuXG4gICAgLy8gVXBkYXRlIG1vdW50ZWQgc3RhZ2UgdmlzaWJpbGl0eVxuICAgIHRoaXMucHJlZml4TW91bnRlZENvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnN1ZmZpeE1vdW50ZWRDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5iYXNlTm96emxlR3JhcGhpYy5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMucHJlZml4U2xvdFpvbmUuc2V0VmlzaWJsZSh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKTtcbiAgICB0aGlzLnN1ZmZpeFNsb3Rab25lLnNldFZpc2libGUodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyk7XG4gICAgdGhpcy5wcmVmaXhTbG90TGFiZWwuc2V0VmlzaWJsZSh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKTtcbiAgICB0aGlzLnN1ZmZpeFNsb3RMYWJlbC5zZXRWaXNpYmxlKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpO1xuXG4gICAgLy8gVXBkYXRlIG1pc3Npb24gYnJpZWYgcGFuZWxcbiAgICB0aGlzLmJyaWVmSGVhZGVyVGV4dC5zZXRUZXh0KFxuICAgICAgYE1JU1NJT04gIyR7U3RyaW5nKHRoaXMubGF1bmNoZXNDb21wbGV0ZWQgKyAxKS5wYWRTdGFydCgyLCAnMCcpfSBcdTIwMjIgJHttaXNzaW9uLmdyYWRlTGFiZWx9IFx1MjAyMiAke21pbGVzdG9uZS5uYW1lfWAsXG4gICAgKTtcbiAgICB0aGlzLmJyaWVmQm9keVRleHQuc2V0VGV4dChgXCIke21pc3Npb24uYnJpZWZ9XCJgKTtcbiAgICB0aGlzLmJyaWVmUm9vdFRleHQuc2V0VGV4dChgUk9PVCBDT1JFOiBcIiR7bWlzc2lvbi5yb290fVwiICgke21pc3Npb24ucm9vdE1lYW5pbmd9KWApO1xuICAgIHRoaXMuZmVlZGJhY2tUZXh0LnNldFRleHQoJycpO1xuXG4gICAgLy8gUmVidWlsZCBoYW5nYXIgY2FyZHMgZm9yIHRoaXMgbWlzc2lvblxuICAgIHRoaXMucmVidWlsZEhhbmdhckNhcmRzKG1pc3Npb24pO1xuICAgIHRoaXMudXBkYXRlTWVhbmluZ01ldGVyKCk7XG4gICAgdGhpcy51cGRhdGVIdWRUZXh0KCk7XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRIYW5nYXJDYXJkcyhtaXNzaW9uOiBNaXNzaW9uQnJpZWYpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5oYW5nYXJDYXJkcykge1xuICAgICAgYy5jb250YWluZXIuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmhhbmdhckNhcmRzID0gW107XG5cbiAgICBjb25zdCBwcmVmaXhlcyA9IFsuLi5taXNzaW9uLnByZWZpeE9wdGlvbnNdO1xuICAgIGNvbnN0IHN1ZmZpeGVzID0gWy4uLm1pc3Npb24uc3VmZml4T3B0aW9uc107XG5cbiAgICBwcmVmaXhlcy5mb3JFYWNoKCh2YWwsIGlkeCkgPT4ge1xuICAgICAgdGhpcy5oYW5nYXJDYXJkcy5wdXNoKHRoaXMuY3JlYXRlSGFuZ2FyQ2FyZCgncHJlZml4JywgdmFsLCBpZHgpKTtcbiAgICB9KTtcbiAgICBzdWZmaXhlcy5mb3JFYWNoKCh2YWwsIGlkeCkgPT4ge1xuICAgICAgdGhpcy5oYW5nYXJDYXJkcy5wdXNoKHRoaXMuY3JlYXRlSGFuZ2FyQ2FyZCgnc3VmZml4JywgdmFsLCBpZHgpKTtcbiAgICB9KTtcblxuICAgIHRoaXMubGF5b3V0SGFuZ2FyQ2FyZHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSGFuZ2FyQ2FyZCh0eXBlOiBTdGFnZVR5cGUsIHZhbHVlOiBzdHJpbmcsIHNsb3RJbmRleDogbnVtYmVyKTogSGFuZ2FyQ2FyZCB7XG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDI1KTtcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgaWNvbktleSA9IHR5cGUgPT09ICdwcmVmaXgnID8gJ3ByZWZpeF9ub3NlY29uZScgOiAnc3VmZml4X2Jvb3N0ZXInO1xuICAgIGNvbnN0IGljb24gPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCBpY29uS2V5KS5zZXRPcmlnaW4oMC41KTtcbiAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCB2YWx1ZSwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE3cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgY29uc3QgbWVhbmluZyA9IEFGRklYX0dMT1NTQVJZW3ZhbHVlXT8ubWVhbmluZyA/PyAnJztcbiAgICBjb25zdCBzdWJMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBtZWFuaW5nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTBweCcsXG4gICAgICAgIGNvbG9yOiAnI2NiZDVlMScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29udGFpbmVyLmFkZChbYmcsIGljb24sIGxhYmVsLCBzdWJMYWJlbF0pO1xuXG4gICAgY29uc3QgY2FyZDogSGFuZ2FyQ2FyZCA9IHtcbiAgICAgIHR5cGUsXG4gICAgICB2YWx1ZSxcbiAgICAgIHNsb3RJbmRleCxcbiAgICAgIGNvbnRhaW5lcixcbiAgICAgIGJnLFxuICAgICAgaWNvbixcbiAgICAgIGxhYmVsLFxuICAgICAgc3ViTGFiZWwsXG4gICAgICBob21lWDogMCxcbiAgICAgIGhvbWVZOiAwLFxuICAgICAgY2FyZFc6IDEwMCxcbiAgICAgIGNhcmRIOiA1NCxcbiAgICAgIG1vdW50ZWQ6IGZhbHNlLFxuICAgICAgaGlnaGxpZ2h0ZWQ6IGZhbHNlLFxuICAgIH07XG5cbiAgICAvLyBJbnRlcmFjdGl2ZSBkcmFnLWFuZC1kcm9wIEFORCBjbGljay10by1zbmFwXG4gICAgY29udGFpbmVyLnNldFNpemUoMTAwLCA1NCk7XG4gICAgY29udGFpbmVyLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSwgZHJhZ2dhYmxlOiB0cnVlIH0pO1xuICAgIHRoaXMuaW5wdXQuc2V0RHJhZ2dhYmxlKGNvbnRhaW5lcik7XG5cbiAgICBsZXQgcG9pbnRlckRvd25UaW1lID0gMDtcbiAgICBsZXQgc3RhcnRYID0gMDtcbiAgICBsZXQgc3RhcnRZID0gMDtcblxuICAgIGNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuaXNMYXVuY2hpbmcgfHwgdGhpcy5pc01pc2ZpcmluZykgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgcG9pbnRlckRvd25UaW1lID0gdGhpcy50aW1lLm5vdztcbiAgICAgIHN0YXJ0WCA9IHBvaW50ZXIueDtcbiAgICAgIHN0YXJ0WSA9IHBvaW50ZXIueTtcbiAgICAgIGNvbnRhaW5lci5zZXREZXB0aCg0NSk7XG4gICAgICB0aGlzLmRyYXdTbG90SGlnaGxpZ2h0KHR5cGUsIHRydWUpO1xuICAgIH0pO1xuXG4gICAgY29udGFpbmVyLm9uKCdkcmFnJywgKF9wb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgZHJhZ1g6IG51bWJlciwgZHJhZ1k6IG51bWJlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5pc0xhdW5jaGluZyB8fCB0aGlzLmlzTWlzZmlyaW5nKSByZXR1cm47XG4gICAgICBjb250YWluZXIuc2V0UG9zaXRpb24oZHJhZ1gsIGRyYWdZKTtcbiAgICB9KTtcblxuICAgIGNvbnRhaW5lci5vbignZHJhZ2VuZCcsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgY29udGFpbmVyLnNldERlcHRoKDI1KTtcbiAgICAgIHRoaXMuZHJhd1Nsb3RIaWdobGlnaHQodHlwZSwgZmFsc2UpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5pc0xhdW5jaGluZyB8fCB0aGlzLmlzTWlzZmlyaW5nKSB7XG4gICAgICAgIHRoaXMucmV0dXJuQ2FyZEhvbWUoY2FyZCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgY29uc3QgZGlzdE1vdmVkID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2VlbihzdGFydFgsIHN0YXJ0WSwgcG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgY29uc3QgZWxhcHNlZCA9IHRoaXMudGltZS5ub3cgLSBwb2ludGVyRG93blRpbWU7XG5cbiAgICAgIC8vIFRhcCAvIENsaWNrIHRvIHNuYXAgaW1tZWRpYXRlbHlcbiAgICAgIGlmIChkaXN0TW92ZWQgPCAxNiAmJiBlbGFwc2VkIDwgMzUwKSB7XG4gICAgICAgIHRoaXMuc25hcEFmZml4KHR5cGUsIHZhbHVlKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBkcm9wIHByb3hpbWl0eSB0byB0aGUgcm9ja2V0IGxhdW5jaHBhZCBzbG90XG4gICAgICBjb25zdCB0YXJnZXRZID0gdHlwZSA9PT0gJ3ByZWZpeCcgPyB0aGlzLmxheW91dC5wcmVmaXhZIDogdGhpcy5sYXlvdXQuc3VmZml4WTtcbiAgICAgIGNvbnN0IGRpc3RUb1Nsb3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKGNvbnRhaW5lci54LCBjb250YWluZXIueSwgdGhpcy5sYXlvdXQucGFkWCwgdGFyZ2V0WSk7XG4gICAgICBjb25zdCBkcm9wUmFkaXVzID0gTWF0aC5tYXgoMTEwLCB0aGlzLmxheW91dC5zdGFnZVN0ZXBZICogMS40NSk7XG4gICAgICBpZiAoZGlzdFRvU2xvdCA8PSBkcm9wUmFkaXVzIHx8IGNvbnRhaW5lci54IDwgdGhpcy5sYXlvdXQucGFuZWxYIC0gMTApIHtcbiAgICAgICAgdGhpcy5zbmFwQWZmaXgodHlwZSwgdmFsdWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5yZXR1cm5DYXJkSG9tZShjYXJkKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHJldHVybiBjYXJkO1xuICB9XG5cbiAgcHVibGljIHNuYXBBZmZpeCh0eXBlOiBTdGFnZVR5cGUsIHZhbHVlOiBzdHJpbmcgfCBudWxsKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5pc0xhdW5jaGluZyB8fCB0aGlzLmlzTWlzZmlyaW5nKSByZXR1cm47XG4gICAgaWYgKHZhbHVlID09PSBudWxsKSB7XG4gICAgICB0aGlzLnVubW91bnRBZmZpeCh0eXBlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBSZWxlYXNlIHByZXZpb3VzbHkgbW91bnRlZCBjYXJkIG9mIHNhbWUgdHlwZVxuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmhhbmdhckNhcmRzKSB7XG4gICAgICBpZiAoYy50eXBlID09PSB0eXBlICYmIGMubW91bnRlZCkge1xuICAgICAgICBjLm1vdW50ZWQgPSBmYWxzZTtcbiAgICAgICAgYy5jb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgdGhpcy5yZXR1cm5DYXJkSG9tZShjLCB0cnVlKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBjaG9zZW4gPSB0aGlzLmhhbmdhckNhcmRzLmZpbmQoKGMpID0+IGMudHlwZSA9PT0gdHlwZSAmJiBjLnZhbHVlID09PSB2YWx1ZSk7XG4gICAgaWYgKGNob3Nlbikge1xuICAgICAgY2hvc2VuLm1vdW50ZWQgPSB0cnVlO1xuICAgICAgY2hvc2VuLmNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG5cbiAgICBpZiAodHlwZSA9PT0gJ3ByZWZpeCcpIHtcbiAgICAgIHRoaXMubW91bnRlZFByZWZpeCA9IHZhbHVlO1xuICAgICAgdGhpcy5wcmVmaXhNb3VudGVkQ29udGFpbmVyLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB0aGlzLnByZWZpeE1vdW50ZWRMYWJlbC5zZXRUZXh0KHZhbHVlLnRvVXBwZXJDYXNlKCkpO1xuICAgICAgdGhpcy5wcmVmaXhTbG90TGFiZWwuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLnByZWZpeE1vdW50ZWRDb250YWluZXIuc2V0U2NhbGUodGhpcy5sYXlvdXQuc3RhZ2VTY2FsZSAqIDEuMTUpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdGhpcy5wcmVmaXhNb3VudGVkQ29udGFpbmVyLFxuICAgICAgICBzY2FsZTogdGhpcy5sYXlvdXQuc3RhZ2VTY2FsZSxcbiAgICAgICAgZHVyYXRpb246IDE4MCxcbiAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5tb3VudGVkU3VmZml4ID0gdmFsdWU7XG4gICAgICB0aGlzLnN1ZmZpeE1vdW50ZWRDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIHRoaXMuc3VmZml4TW91bnRlZExhYmVsLnNldFRleHQodmFsdWUudG9VcHBlckNhc2UoKSk7XG4gICAgICB0aGlzLnN1ZmZpeFNsb3RMYWJlbC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuYmFzZU5venpsZUdyYXBoaWMuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLnN1ZmZpeE1vdW50ZWRDb250YWluZXIuc2V0U2NhbGUodGhpcy5sYXlvdXQuc3RhZ2VTY2FsZSAqIDEuMTUpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdGhpcy5zdWZmaXhNb3VudGVkQ29udGFpbmVyLFxuICAgICAgICBzY2FsZTogdGhpcy5sYXlvdXQuc3RhZ2VTY2FsZSxcbiAgICAgICAgZHVyYXRpb246IDE4MCxcbiAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXlCb2x0U25hcCgpO1xuICAgIGlmIChuYXZpZ2F0b3IudmlicmF0ZSkgbmF2aWdhdG9yLnZpYnJhdGUoMTIpO1xuXG4gICAgY29uc3QgZXZhbFJlcyA9IHRoaXMudXBkYXRlTWVhbmluZ01ldGVyKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5TWVhbmluZ0NoaW1lKGV2YWxSZXMuaXNWYWxpZFdvcmQpO1xuICB9XG5cbiAgcHJpdmF0ZSB1bm1vdW50QWZmaXgodHlwZTogU3RhZ2VUeXBlKTogdm9pZCB7XG4gICAgaWYgKHR5cGUgPT09ICdwcmVmaXgnICYmIHRoaXMubW91bnRlZFByZWZpeCkge1xuICAgICAgdGhpcy5tb3VudGVkUHJlZml4ID0gbnVsbDtcbiAgICAgIHRoaXMucHJlZml4TW91bnRlZENvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMucHJlZml4U2xvdExhYmVsLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVbmJvbHQoKTtcbiAgICB9IGVsc2UgaWYgKHR5cGUgPT09ICdzdWZmaXgnICYmIHRoaXMubW91bnRlZFN1ZmZpeCkge1xuICAgICAgdGhpcy5tb3VudGVkU3VmZml4ID0gbnVsbDtcbiAgICAgIHRoaXMuc3VmZml4TW91bnRlZENvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMuc3VmZml4U2xvdExhYmVsLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB0aGlzLmJhc2VOb3p6bGVHcmFwaGljLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlVbmJvbHQoKTtcbiAgICB9XG5cbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5oYW5nYXJDYXJkcykge1xuICAgICAgaWYgKGMudHlwZSA9PT0gdHlwZSAmJiBjLm1vdW50ZWQpIHtcbiAgICAgICAgYy5tb3VudGVkID0gZmFsc2U7XG4gICAgICAgIGMuY29udGFpbmVyLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgIHRoaXMucmV0dXJuQ2FyZEhvbWUoYywgdHJ1ZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVNZWFuaW5nTWV0ZXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmV0dXJuQ2FyZEhvbWUoY2FyZDogSGFuZ2FyQ2FyZCwgYW5pbWF0ZSA9IHRydWUpOiB2b2lkIHtcbiAgICB0aGlzLnR3ZWVucy5raWxsVHdlZW5zT2YoY2FyZC5jb250YWluZXIpO1xuICAgIGlmICghYW5pbWF0ZSkge1xuICAgICAgY2FyZC5jb250YWluZXIuc2V0UG9zaXRpb24oY2FyZC5ob21lWCwgY2FyZC5ob21lWSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBjYXJkLmNvbnRhaW5lcixcbiAgICAgIHg6IGNhcmQuaG9tZVgsXG4gICAgICB5OiBjYXJkLmhvbWVZLFxuICAgICAgZHVyYXRpb246IDE4MCxcbiAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNZWFuaW5nTWV0ZXIoKTogQXNzZW1ibHlFdmFsdWF0aW9uIHtcbiAgICBjb25zdCBtaXNzaW9uID0gdGhpcy5jdXJyZW50TWlzc2lvbigpO1xuICAgIGNvbnN0IHJlcyA9IGV2YWx1YXRlQXNzZW1ibHkobWlzc2lvbiwgdGhpcy5tb3VudGVkUHJlZml4LCB0aGlzLm1vdW50ZWRTdWZmaXgpO1xuXG4gICAgdGhpcy5tZXRlckZvcm11bGFUZXh0LnNldFRleHQoYExJVkUgTUVBTklORyBNRVRFUiBcdTIwMjIgJHtyZXMuZm9ybXVsYX1gKTtcbiAgICB0aGlzLm1ldGVyV29yZFRleHQuc2V0VGV4dChyZXMuYXNzZW1ibGVkV29yZC50b1VwcGVyQ2FzZSgpKTtcbiAgICB0aGlzLm1ldGVyTWVhbmluZ1RleHQuc2V0VGV4dChyZXMubGl2ZU1lYW5pbmcpO1xuXG4gICAgaWYgKHJlcy5zdGF0dXMgPT09ICdlbXB0eScpIHtcbiAgICAgIHRoaXMubWV0ZXJTdGF0dXNCYWRnZS5zZXRUZXh0KCdBV0FJVElORyBTVEFHRVMnKS5zZXRDb2xvcignIzk0YTNiOCcpO1xuICAgICAgdGhpcy5tZXRlcldvcmRUZXh0LnNldENvbG9yKCcjZTJlOGYwJyk7XG4gICAgICB0aGlzLm1ldGVyTWVhbmluZ1RleHQuc2V0Q29sb3IoJyNjYmQ1ZTEnKTtcbiAgICB9IGVsc2UgaWYgKHJlcy5zdGF0dXMgPT09ICdpbnZhbGlkJykge1xuICAgICAgdGhpcy5tZXRlclN0YXR1c0JhZGdlLnNldFRleHQoJ01JU01BVENIRUQnKS5zZXRDb2xvcignI2Y4NzE3MScpO1xuICAgICAgdGhpcy5tZXRlcldvcmRUZXh0LnNldENvbG9yKCcjZmNhNWE1Jyk7XG4gICAgICB0aGlzLm1ldGVyTWVhbmluZ1RleHQuc2V0Q29sb3IoJyNmY2E1YTUnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5tZXRlclN0YXR1c0JhZGdlLnNldFRleHQoJ1ZBTElEIFdPUkQnKS5zZXRDb2xvcignIzM4ZThkOCcpO1xuICAgICAgdGhpcy5tZXRlcldvcmRUZXh0LnNldENvbG9yKCcjZmVmMDhhJyk7XG4gICAgICB0aGlzLm1ldGVyTWVhbmluZ1RleHQuc2V0Q29sb3IoJyNhN2YzZDAnKTtcbiAgICB9XG5cbiAgICByZXR1cm4gcmVzO1xuICB9XG5cbiAgcHVibGljIGlnbml0ZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmlzTGF1bmNoaW5nIHx8IHRoaXMuaXNNaXNmaXJpbmcpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICBjb25zdCBtaXNzaW9uID0gdGhpcy5jdXJyZW50TWlzc2lvbigpO1xuICAgIGNvbnN0IHJlcyA9IGV2YWx1YXRlQXNzZW1ibHkobWlzc2lvbiwgdGhpcy5tb3VudGVkUHJlZml4LCB0aGlzLm1vdW50ZWRTdWZmaXgpO1xuXG4gICAgaWYgKHJlcy5pc0V4YWN0TWF0Y2gpIHtcbiAgICAgIHRoaXMuZXhlY3V0ZVN1Y2Nlc3NmdWxMYXVuY2gobWlzc2lvbik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZXhlY3V0ZU1pc2ZpcmUobWlzc2lvbiwgcmVzKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGV4ZWN1dGVTdWNjZXNzZnVsTGF1bmNoKG1pc3Npb246IE1pc3Npb25CcmllZik6IHZvaWQge1xuICAgIHRoaXMuaXNMYXVuY2hpbmcgPSB0cnVlO1xuICAgIHRoaXMuYXVkaW8ucGxheUxhdW5jaFJvYXIoKTtcbiAgICBpZiAobmF2aWdhdG9yLnZpYnJhdGUpIG5hdmlnYXRvci52aWJyYXRlKFsyMCwgMzAsIDQwXSk7XG5cbiAgICBjb25zdCBwcmV2TWlsZXN0b25lID0gZ2V0TWlsZXN0b25lRm9yTGF1bmNoZXModGhpcy5sYXVuY2hlc0NvbXBsZXRlZCk7XG5cbiAgICAvLyBTY29yZSAmIFN0cmVhayAmIEZ1ZWwgQ2VsbCBjaGFyZ2luZ1xuICAgIHRoaXMuc3RyZWFrICs9IDE7XG4gICAgY29uc3QgbXVsdCA9IHRoaXMuZ2V0U2NvcmVNdWx0aXBsaWVyKCk7XG4gICAgY29uc3QgZWFybmVkID0gTWF0aC5yb3VuZCgoMTAwICsgbWlzc2lvbi5taWxlc3RvbmVJZCAqIDQwKSAqIG11bHQpO1xuICAgIHRoaXMuc2NvcmUgKz0gZWFybmVkO1xuICAgIHRoaXMubGF1bmNoZXNDb21wbGV0ZWQgKz0gMTtcbiAgICBpZiAodGhpcy5mdWVsQ2VsbHMgPCAzKSB7XG4gICAgICB0aGlzLmZ1ZWxDZWxscyArPSAxO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBwZXJzaXN0ZW50IHJlY29yZHNcbiAgICBjb25zdCBuZXdNaWxlc3RvbmUgPSBnZXRNaWxlc3RvbmVGb3JMYXVuY2hlcyh0aGlzLmxhdW5jaGVzQ29tcGxldGVkKTtcbiAgICB0aGlzLnByb2dyZXNzLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMucHJvZ3Jlc3MuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICB0aGlzLnByb2dyZXNzLmJlc3RTdHJlYWsgPSBNYXRoLm1heCh0aGlzLnByb2dyZXNzLmJlc3RTdHJlYWssIHRoaXMuc3RyZWFrKTtcbiAgICB0aGlzLnByb2dyZXNzLnRvdGFsTGF1bmNoZXMgKz0gMTtcbiAgICB0aGlzLnByb2dyZXNzLmhpZ2hlc3RNaWxlc3RvbmUgPSBNYXRoLm1heCh0aGlzLnByb2dyZXNzLmhpZ2hlc3RNaWxlc3RvbmUsIG5ld01pbGVzdG9uZS5pZCk7XG4gICAgc2F2ZVByb2dyZXNzKHRoaXMucHJvZ3Jlc3MpLmNhdGNoKCgpID0+IHt9KTtcblxuICAgIHRoaXMubWV0ZXJTdGF0dXNCYWRnZS5zZXRUZXh0KCdJR05JVElPTiBMT0NLRUQhJykuc2V0Q29sb3IoJyM0YWRlODAnKTtcbiAgICB0aGlzLnNob3dGZWVkYmFjayhgTEFVTkNIRUQgXCIke21pc3Npb24udGFyZ2V0V29yZC50b1VwcGVyQ2FzZSgpfVwiISArJHtlYXJuZWR9IFBUU2AsICcjNGFkZTgwJyk7XG4gICAgdGhpcy51cGRhdGVIdWRUZXh0KCk7XG5cbiAgICAvLyBQYXJ0aWNsZXMgKyBjYW1lcmEgc2hha2VcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSg1MjAsIDAuMDA4KTtcbiAgICBjb25zdCBub3p6bGVZID0gdGhpcy5tb3VudGVkU3VmZml4XG4gICAgICA/IHRoaXMubGF5b3V0LnN1ZmZpeFkgKyB0aGlzLmxheW91dC5zdGFnZVN0ZXBZICogMC40NVxuICAgICAgOiB0aGlzLmxheW91dC5yb290WSArIHRoaXMubGF5b3V0LnN0YWdlU3RlcFkgKiAwLjU1O1xuICAgIHRoaXMubGF1bmNoRmxhbWVFbWl0dGVyLnNldFBvc2l0aW9uKHRoaXMubGF5b3V0LnBhZFgsIG5venpsZVkpO1xuICAgIHRoaXMubGF1bmNoU21va2VFbWl0dGVyLnNldFBvc2l0aW9uKHRoaXMubGF5b3V0LnBhZFgsIHRoaXMubGF5b3V0Lmdyb3VuZFkgLSA2KTtcbiAgICB0aGlzLmxhdW5jaEZsYW1lRW1pdHRlci5zdGFydCgpO1xuICAgIHRoaXMubGF1bmNoU21va2VFbWl0dGVyLnN0YXJ0KCk7XG5cbiAgICAvLyBIaWRlIGRvY2tpbmcgc2xvdCBndWlkZXMgd2hpbGUgbGF1bmNoaW5nXG4gICAgdGhpcy5wcmVmaXhTbG90Wm9uZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnN1ZmZpeFNsb3Rab25lLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMucHJlZml4U2xvdExhYmVsLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuc3VmZml4U2xvdExhYmVsLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gUm9ja2V0IGxpZnRvZmYgdHdlZW4hXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMucm9ja2V0Q29udGFpbmVyLFxuICAgICAgeTogLXRoaXMubGF5b3V0LmggLSAyMjAsXG4gICAgICBkdXJhdGlvbjogMTM1MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlSW4nLFxuICAgICAgb25VcGRhdGU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5sYXVuY2hGbGFtZUVtaXR0ZXIuc2V0UG9zaXRpb24oXG4gICAgICAgICAgdGhpcy5yb2NrZXRDb250YWluZXIueCxcbiAgICAgICAgICB0aGlzLnJvY2tldENvbnRhaW5lci55ICsgbm96emxlWSxcbiAgICAgICAgKTtcbiAgICAgIH0sXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMubGF1bmNoRmxhbWVFbWl0dGVyLnN0b3AoKTtcbiAgICAgICAgdGhpcy5sYXVuY2hTbW9rZUVtaXR0ZXIuc3RvcCgpO1xuXG4gICAgICAgIGlmICh0aGlzLmxhdW5jaGVzQ29tcGxldGVkID49IE1JU1NJT05TLmxlbmd0aCkge1xuICAgICAgICAgIHRoaXMuc2hvd0dhbWVPdmVyU3VtbWFyeSgpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChuZXdNaWxlc3RvbmUuaWQgPiBwcmV2TWlsZXN0b25lLmlkKSB7XG4gICAgICAgICAgdGhpcy5zaG93TWlsZXN0b25lQmFubmVyKGBPUkJJVCBSRUFDSEVEOiAke25ld01pbGVzdG9uZS5uYW1lfSFgKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHRoaXMubG9hZE1pc3Npb24odGhpcy5taXNzaW9uSW5kZXggKyAxKTtcbiAgICAgIH0sXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGV4ZWN1dGVNaXNmaXJlKG1pc3Npb246IE1pc3Npb25CcmllZiwgZXZhbFJlczogQXNzZW1ibHlFdmFsdWF0aW9uKTogdm9pZCB7XG4gICAgdGhpcy5pc01pc2ZpcmluZyA9IHRydWU7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuYXVkaW8ucGxheU1pc2ZpcmVDbGF0dGVyKCk7XG4gICAgaWYgKG5hdmlnYXRvci52aWJyYXRlKSBuYXZpZ2F0b3IudmlicmF0ZShbMzUsIDMwLCAzNV0pO1xuXG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjYwLCAwLjAwNik7XG5cbiAgICAvLyBTcHV0dGVyaW5nIGRhcmsgc21va2UgcHVmZlxuICAgIHRoaXMubGF1bmNoU21va2VFbWl0dGVyLnNldFBvc2l0aW9uKHRoaXMubGF5b3V0LnBhZFgsIHRoaXMubGF5b3V0Lmdyb3VuZFkgLSAxMik7XG4gICAgdGhpcy5sYXVuY2hTbW9rZUVtaXR0ZXIuZXhwbG9kZSgxNCk7XG5cbiAgICAvLyBIZWxwZnVsIGNvbnRleHR1YWwgaGludFxuICAgIGxldCBoaW50TXNnID0gbWlzc2lvbi5oaW50O1xuICAgIGlmIChldmFsUmVzLnN0YXR1cyA9PT0gJ2VtcHR5Jykge1xuICAgICAgaGludE1zZyA9IGBCb2x0IGEgc3RhZ2UgZmlyc3QhICR7bWlzc2lvbi5oaW50fWA7XG4gICAgfSBlbHNlIGlmIChtaXNzaW9uLnRhcmdldFByZWZpeCA9PT0gbnVsbCAmJiB0aGlzLm1vdW50ZWRQcmVmaXggIT09IG51bGwpIHtcbiAgICAgIGhpbnRNc2cgPSBgTm8gcHJlZml4IG5lZWRlZCBmb3IgXCIke21pc3Npb24uYnJpZWZ9XCIgXHUyMDE0IGxlYXZlIHRoZSBub3NlY29uZSBlbXB0eSFgO1xuICAgIH0gZWxzZSBpZiAobWlzc2lvbi50YXJnZXRTdWZmaXggPT09IG51bGwgJiYgdGhpcy5tb3VudGVkU3VmZml4ICE9PSBudWxsKSB7XG4gICAgICBoaW50TXNnID0gYE5vIHN1ZmZpeCBuZWVkZWQgZm9yIFwiJHttaXNzaW9uLmJyaWVmfVwiIFx1MjAxNCBsZWF2ZSB0aGUgYm9vc3RlciBlbXB0eSFgO1xuICAgIH1cbiAgICB0aGlzLnNob3dGZWVkYmFjayhgTUlTRklSRTogJHtoaW50TXNnfWAsICcjZmI3MTg1Jyk7XG4gICAgdGhpcy51cGRhdGVIdWRUZXh0KCk7XG5cbiAgICAvLyBSYXR0bGUgdGhlIHJvY2tldCB0aGVuIGRyb3AgcGFydHMgYmFjayB0byBoYW5nYXJcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5yb2NrZXRDb250YWluZXIsXG4gICAgICB4OiB7IGZyb206IHRoaXMubGF5b3V0LnBhZFggLSA5LCB0bzogdGhpcy5sYXlvdXQucGFkWCArIDkgfSxcbiAgICAgIGR1cmF0aW9uOiA2MCxcbiAgICAgIHlveW86IHRydWUsXG4gICAgICByZXBlYXQ6IDQsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucm9ja2V0Q29udGFpbmVyLnNldFgodGhpcy5sYXlvdXQucGFkWCk7XG4gICAgICAgIHRoaXMudW5tb3VudEFmZml4KCdwcmVmaXgnKTtcbiAgICAgICAgdGhpcy51bm1vdW50QWZmaXgoJ3N1ZmZpeCcpO1xuICAgICAgICB0aGlzLmlzTWlzZmlyaW5nID0gZmFsc2U7XG4gICAgICB9LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVzZUZ1ZWxCb29zdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmlzTGF1bmNoaW5nIHx8IHRoaXMuaXNNaXNmaXJpbmcpIHJldHVybjtcbiAgICBpZiAodGhpcy5mdWVsQ2VsbHMgPD0gMCkge1xuICAgICAgdGhpcy5zaG93RmVlZGJhY2soJ0xhdW5jaCByb2NrZXRzIGluIGEgcm93IHRvIGNoYXJnZSBGdWVsIENlbGxzIScsICcjOTRhM2I4Jyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5mdWVsQ2VsbHMgLT0gMTtcbiAgICB0aGlzLndpbmRTdGFiaWxpemVkU2VjID0gMjA7XG4gICAgdGhpcy5hdWRpby5wbGF5RnVlbEJvb3N0KCk7XG5cbiAgICBjb25zdCBtaXNzaW9uID0gdGhpcy5jdXJyZW50TWlzc2lvbigpO1xuICAgIGxldCB0aXAgPSAnV0lORCBTVEFCSUxJWkVEICgyMHMpISAnO1xuXG4gICAgaWYgKCF0aGlzLmhpbnRVc2VkVGhpc01pc3Npb24pIHtcbiAgICAgIHRoaXMuaGludFVzZWRUaGlzTWlzc2lvbiA9IHRydWU7XG4gICAgICBpZiAobWlzc2lvbi50YXJnZXRQcmVmaXggJiYgdGhpcy5tb3VudGVkUHJlZml4ICE9PSBtaXNzaW9uLnRhcmdldFByZWZpeCkge1xuICAgICAgICB0aGlzLmhpZ2hsaWdodENhcmQoJ3ByZWZpeCcsIG1pc3Npb24udGFyZ2V0UHJlZml4KTtcbiAgICAgICAgdGlwICs9IGBIaWdobGlnaHRlZCBwcmVmaXggXCIke21pc3Npb24udGFyZ2V0UHJlZml4fVwiLmA7XG4gICAgICB9IGVsc2UgaWYgKG1pc3Npb24udGFyZ2V0U3VmZml4ICYmIHRoaXMubW91bnRlZFN1ZmZpeCAhPT0gbWlzc2lvbi50YXJnZXRTdWZmaXgpIHtcbiAgICAgICAgdGhpcy5oaWdobGlnaHRDYXJkKCdzdWZmaXgnLCBtaXNzaW9uLnRhcmdldFN1ZmZpeCk7XG4gICAgICAgIHRpcCArPSBgSGlnaGxpZ2h0ZWQgc3VmZml4IFwiJHttaXNzaW9uLnRhcmdldFN1ZmZpeH1cIi5gO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGlwICs9IG1pc3Npb24uaGludDtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGlwICs9IG1pc3Npb24uaGludDtcbiAgICB9XG5cbiAgICB0aGlzLnNob3dGZWVkYmFjayh0aXAsICcjNGFkZTgwJyk7XG4gICAgdGhpcy51cGRhdGVIdWRUZXh0KCk7XG4gICAgdGhpcy51cGRhdGVXaW5kR2F1Z2VWaXN1YWxzKCk7XG4gIH1cblxuICBwcml2YXRlIGhpZ2hsaWdodENhcmQodHlwZTogU3RhZ2VUeXBlLCB2YWx1ZTogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgY2FyZCA9IHRoaXMuaGFuZ2FyQ2FyZHMuZmluZCgoYykgPT4gYy50eXBlID09PSB0eXBlICYmIGMudmFsdWUgPT09IHZhbHVlKTtcbiAgICBpZiAoIWNhcmQpIHJldHVybjtcbiAgICBjYXJkLmhpZ2hsaWdodGVkID0gdHJ1ZTtcbiAgICB0aGlzLmRyYXdDYXJkQmcoY2FyZCk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGNhcmQuY29udGFpbmVyLFxuICAgICAgc2NhbGU6IHsgZnJvbTogMSwgdG86IDEuMDggfSxcbiAgICAgIGR1cmF0aW9uOiAyNDAsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgcmVwZWF0OiAyLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93RmVlZGJhY2sobXNnOiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLmZlZWRiYWNrVGV4dC5zZXRUZXh0KG1zZyk7XG4gICAgdGhpcy5mZWVkYmFja1RleHQuc2V0Q29sb3IoY29sb3IpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93TWlsZXN0b25lQmFubmVyKHRleHQ6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuYmFubmVyVGV4dC5zZXRUZXh0KHRleHQpO1xuICAgIGNvbnN0IGJ3ID0gTWF0aC5taW4odGhpcy5sYXlvdXQudyAtIDQwLCBNYXRoLm1heCgzMjAsIHRoaXMuYmFubmVyVGV4dC53aWR0aCArIDY0KSk7XG4gICAgdGhpcy5iYW5uZXJCZy5jbGVhcigpO1xuICAgIHRoaXMuYmFubmVyQmcuZmlsbFN0eWxlKDB4MGYxNzJhLCAwLjk0KTtcbiAgICB0aGlzLmJhbm5lckJnLmZpbGxSb3VuZGVkUmVjdCgtYncgLyAyLCAtMzIsIGJ3LCA2NCwgMTQpO1xuICAgIHRoaXMuYmFubmVyQmcubGluZVN0eWxlKDMsIDB4ZmJiZjI0LCAxKTtcbiAgICB0aGlzLmJhbm5lckJnLnN0cm9rZVJvdW5kZWRSZWN0KC1idyAvIDIsIC0zMiwgYncsIDY0LCAxNCk7XG5cbiAgICB0aGlzLmJhbm5lckNvbnRhaW5lci5zZXRQb3NpdGlvbih0aGlzLmxheW91dC53IC8gMiwgdGhpcy5sYXlvdXQuaHVkSCArIDY0KTtcbiAgICB0aGlzLmJhbm5lckNvbnRhaW5lci5zZXRBbHBoYSgwKS5zZXRTY2FsZSgwLjg1KS5zZXRWaXNpYmxlKHRydWUpO1xuXG4gICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKHRoaXMuYmFubmVyQ29udGFpbmVyKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5iYW5uZXJDb250YWluZXIsXG4gICAgICBhbHBoYTogMSxcbiAgICAgIHNjYWxlOiAxLFxuICAgICAgZHVyYXRpb246IDI2MCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgaG9sZDogMTkwMCxcbiAgICAgIHlveW86IHRydWUsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0aGlzLmJhbm5lckNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0dhbWVPdmVyU3VtbWFyeSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5zZXRHYW1lcGxheVZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuZ2FtZW92ZXJTdGF0c1RleHQuc2V0VGV4dChcbiAgICAgIGBGSU5BTCBTQ09SRTogICR7dGhpcy5zY29yZX1cXG5ISUdIIFNDT1JFOiAgICR7dGhpcy5wcm9ncmVzcy5oaWdoU2NvcmV9XFxuTEFVTkNIRVM6ICAgICAke3RoaXMubGF1bmNoZXNDb21wbGV0ZWR9IC8gJHtNSVNTSU9OUy5sZW5ndGh9XFxuQkVTVCBTVFJFQUs6ICAke3RoaXMucHJvZ3Jlc3MuYmVzdFN0cmVha31gLFxuICAgICk7XG4gICAgdGhpcy5nYW1lb3Zlck92ZXJsYXkuc2V0UG9zaXRpb24odGhpcy5sYXlvdXQudyAvIDIsIHRoaXMubGF5b3V0LmggLyAyKS5zZXRWaXNpYmxlKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRTY29yZU11bHRpcGxpZXIoKTogbnVtYmVyIHtcbiAgICBpZiAodGhpcy5mdWVsQ2VsbHMgPj0gMykgcmV0dXJuIDMuMDtcbiAgICBpZiAodGhpcy5mdWVsQ2VsbHMgPT09IDIpIHJldHVybiAyLjA7XG4gICAgaWYgKHRoaXMuZnVlbENlbGxzID09PSAxKSByZXR1cm4gMS41O1xuICAgIHJldHVybiAxLjA7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUh1ZFRleHQoKTogdm9pZCB7XG4gICAgY29uc3QgbXVsdCA9IHRoaXMuZ2V0U2NvcmVNdWx0aXBsaWVyKCk7XG4gICAgdGhpcy5zY29yZVRleHQuc2V0VGV4dChgU0NPUkUgJHt0aGlzLnNjb3JlfWApO1xuICAgIHRoaXMuc3RyZWFrVGV4dC5zZXRUZXh0KGBTVFJFQUsgJHt0aGlzLnN0cmVha30gXHUyMDIyIHgke211bHQudG9GaXhlZCgxKX1gKTtcblxuICAgIGNvbnN0IG1pbGVzdG9uZSA9IGdldE1pbGVzdG9uZUZvckxhdW5jaGVzKHRoaXMubGF1bmNoZXNDb21wbGV0ZWQpO1xuICAgIGNvbnN0IG5leHRNaWxlc3RvbmUgPSBPUkJJVF9NSUxFU1RPTkVTW21pbGVzdG9uZS5pZCArIDFdO1xuICAgIHRoaXMubWlsZXN0b25lVGV4dC5zZXRUZXh0KG1pbGVzdG9uZS5uYW1lKS5zZXRDb2xvcihtaWxlc3RvbmUuYWNjZW50Q29sb3IpO1xuXG4gICAgaWYgKG5leHRNaWxlc3RvbmUpIHtcbiAgICAgIGNvbnN0IGRvbmVJblRpZXIgPSB0aGlzLmxhdW5jaGVzQ29tcGxldGVkIC0gbWlsZXN0b25lLm1pbkxhdW5jaGVzO1xuICAgICAgY29uc3QgdGllclNwYW4gPSBuZXh0TWlsZXN0b25lLm1pbkxhdW5jaGVzIC0gbWlsZXN0b25lLm1pbkxhdW5jaGVzO1xuICAgICAgY29uc3QgcGN0ID0gUGhhc2VyLk1hdGguQ2xhbXAoZG9uZUluVGllciAvIHRpZXJTcGFuLCAwLCAxKTtcbiAgICAgIHRoaXMubWlsZXN0b25lU3ViVGV4dC5zZXRUZXh0KGAke2RvbmVJblRpZXJ9LyR7dGllclNwYW59IFRPICR7bmV4dE1pbGVzdG9uZS5uYW1lfWApO1xuICAgICAgdGhpcy5taWxlc3RvbmVCYXJGaWxsLndpZHRoID0gTWF0aC5tYXgoNCwgdGhpcy5taWxlc3RvbmVCYXJCZy53aWR0aCAqIHBjdCk7XG4gICAgICB0aGlzLm1pbGVzdG9uZUJhckZpbGwuc2V0RmlsbFN0eWxlKFBoYXNlci5EaXNwbGF5LkNvbG9yLkhleFN0cmluZ1RvQ29sb3IobWlsZXN0b25lLmFjY2VudENvbG9yKS5jb2xvcik7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGRvbmVJblRpZXIgPSB0aGlzLmxhdW5jaGVzQ29tcGxldGVkIC0gbWlsZXN0b25lLm1pbkxhdW5jaGVzO1xuICAgICAgY29uc3QgdGllclNwYW4gPSBNSVNTSU9OUy5sZW5ndGggLSBtaWxlc3RvbmUubWluTGF1bmNoZXM7XG4gICAgICBjb25zdCBwY3QgPSBQaGFzZXIuTWF0aC5DbGFtcChkb25lSW5UaWVyIC8gTWF0aC5tYXgoMSwgdGllclNwYW4pLCAwLCAxKTtcbiAgICAgIHRoaXMubWlsZXN0b25lU3ViVGV4dC5zZXRUZXh0KGAke2RvbmVJblRpZXJ9LyR7dGllclNwYW59IERFRVAgU1BBQ0VgKTtcbiAgICAgIHRoaXMubWlsZXN0b25lQmFyRmlsbC53aWR0aCA9IE1hdGgubWF4KDQsIHRoaXMubWlsZXN0b25lQmFyQmcud2lkdGggKiBwY3QpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBmdWVsIGNlbGwgaWNvbnNcbiAgICB0aGlzLmZ1ZWxJY29ucy5mb3JFYWNoKChpY29uLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGFjdGl2ZSA9IGlkeCA8IHRoaXMuZnVlbENlbGxzO1xuICAgICAgaWNvbi5zZXRBbHBoYShhY3RpdmUgPyAxIDogMC4yNSk7XG4gICAgICBpY29uLnNldFRpbnQoYWN0aXZlID8gMHhmZmZmZmYgOiAweDY0NzQ4Yik7XG4gICAgfSk7XG5cbiAgICAvLyBVcGRhdGUgRnVlbCBCb29zdCBidXR0b24gbGFiZWwgJiBzdHlsaW5nXG4gICAgdGhpcy5ib29zdEJ0bkxhYmVsLnNldFRleHQoXG4gICAgICB0aGlzLmZ1ZWxDZWxscyA+IDAgPyBgU1RBQklMSVpFICsgSElOVCAoJHt0aGlzLmZ1ZWxDZWxsc30pYCA6ICdGVUVMIEJPT1NUICgwKScsXG4gICAgKTtcbiAgICB0aGlzLmRyYXdBY3Rpb25CdXR0b25zKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVdpbmRHYXVnZVZpc3VhbHMoKTogdm9pZCB7XG4gICAgY29uc3QgbWF4VyA9IHRoaXMud2luZEJhckJnLndpZHRoIC0gMjtcbiAgICB0aGlzLndpbmRCYXJGaWxsLndpZHRoID0gTWF0aC5tYXgoNCwgbWF4VyAqIHRoaXMud2luZExldmVsKTtcblxuICAgIGlmICh0aGlzLndpbmRTdGFiaWxpemVkU2VjID4gMCkge1xuICAgICAgdGhpcy53aW5kVmFsdWVUZXh0LnNldFRleHQoYENBTE0gJHtNYXRoLmNlaWwodGhpcy53aW5kU3RhYmlsaXplZFNlYyl9c2ApLnNldENvbG9yKCcjNGFkZTgwJyk7XG4gICAgICB0aGlzLndpbmRCYXJGaWxsLnNldEZpbGxTdHlsZSgweDRhZGU4MCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLndpbmRMZXZlbCA+PSAwLjcyKSB7XG4gICAgICBjb25zdCBrdCA9IE1hdGgucm91bmQoMTAgKyB0aGlzLndpbmRMZXZlbCAqIDQ1KTtcbiAgICAgIHRoaXMud2luZFZhbHVlVGV4dC5zZXRUZXh0KGAke2t0fSBLVCBHVVNUIWApLnNldENvbG9yKCcjZjg3MTcxJyk7XG4gICAgICB0aGlzLndpbmRCYXJGaWxsLnNldEZpbGxTdHlsZSgweGVmNDQ0NCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLndpbmRMZXZlbCA+PSAwLjQ4KSB7XG4gICAgICBjb25zdCBrdCA9IE1hdGgucm91bmQoMTAgKyB0aGlzLndpbmRMZXZlbCAqIDQ1KTtcbiAgICAgIHRoaXMud2luZFZhbHVlVGV4dC5zZXRUZXh0KGAke2t0fSBLVGApLnNldENvbG9yKCcjZmJiZjI0Jyk7XG4gICAgICB0aGlzLndpbmRCYXJGaWxsLnNldEZpbGxTdHlsZSgweGZiYmYyNCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGt0ID0gTWF0aC5yb3VuZCgxMCArIHRoaXMud2luZExldmVsICogNDUpO1xuICAgICAgdGhpcy53aW5kVmFsdWVUZXh0LnNldFRleHQoYCR7a3R9IEtUYCkuc2V0Q29sb3IoJyMzOGU4ZDgnKTtcbiAgICAgIHRoaXMud2luZEJhckZpbGwuc2V0RmlsbFN0eWxlKDB4MzhlOGQ4KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdTbG90SGlnaGxpZ2h0KHR5cGU6IFN0YWdlVHlwZSwgYWN0aXZlOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHR5cGUgPT09ICdwcmVmaXgnID8gdGhpcy5wcmVmaXhTbG90Wm9uZSA6IHRoaXMuc3VmZml4U2xvdFpvbmU7XG4gICAgY29uc3QgeSA9IHR5cGUgPT09ICdwcmVmaXgnID8gdGhpcy5sYXlvdXQucHJlZml4WSA6IHRoaXMubGF5b3V0LnN1ZmZpeFk7XG4gICAgY29uc3QgdyA9IE1hdGgucm91bmQoMTQwICogdGhpcy5sYXlvdXQuc3RhZ2VTY2FsZSk7XG4gICAgY29uc3QgaCA9IE1hdGgucm91bmQoMTkwICogdGhpcy5sYXlvdXQuc3RhZ2VTY2FsZSk7XG4gICAgY29uc3QgY29sb3IgPSB0eXBlID09PSAncHJlZml4JyA/IDB4MzhlOGQ4IDogMHhmYjkyM2M7XG5cbiAgICBnLmNsZWFyKCk7XG4gICAgZy5maWxsU3R5bGUoY29sb3IsIGFjdGl2ZSA/IDAuMjQgOiAwLjA4KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCh0aGlzLmxheW91dC5wYWRYIC0gdyAvIDIsIHkgLSBoIC8gMiwgdywgaCwgMTQpO1xuICAgIGcubGluZVN0eWxlKGFjdGl2ZSA/IDMgOiAyLCBjb2xvciwgYWN0aXZlID8gMC45NSA6IDAuNDUpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QodGhpcy5sYXlvdXQucGFkWCAtIHcgLyAyLCB5IC0gaCAvIDIsIHcsIGgsIDE0KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0FjdGlvbkJ1dHRvbnMoKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGdhcCA9IEwuY29tcGFjdCA/IDggOiAxMjtcbiAgICBjb25zdCBpZ25pdGVXID0gTWF0aC5yb3VuZChMLnBhbmVsVyAqIDAuNTYpO1xuICAgIGNvbnN0IGJvb3N0VyA9IEwucGFuZWxXIC0gaWduaXRlVyAtIGdhcDtcblxuICAgIC8vIElnbml0ZSBidXR0b25cbiAgICB0aGlzLmlnbml0ZUJ0bi5zZXRQb3NpdGlvbihMLnBhbmVsWCArIGlnbml0ZVcgLyAyLCBMLmFjdGlvblkgKyBMLmFjdGlvbkggLyAyKTtcbiAgICB0aGlzLmlnbml0ZUJ0bkJnLmNsZWFyKCk7XG4gICAgdGhpcy5pZ25pdGVCdG5CZy5maWxsU3R5bGUoMHhmNTllMGIsIDEpO1xuICAgIHRoaXMuaWduaXRlQnRuQmcuZmlsbFJvdW5kZWRSZWN0KC1pZ25pdGVXIC8gMiwgLUwuYWN0aW9uSCAvIDIsIGlnbml0ZVcsIEwuYWN0aW9uSCwgMTIpO1xuICAgIHRoaXMuaWduaXRlQnRuQmcubGluZVN0eWxlKDIuNSwgMHhmZWYwOGEsIDEpO1xuICAgIHRoaXMuaWduaXRlQnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWlnbml0ZVcgLyAyLCAtTC5hY3Rpb25IIC8gMiwgaWduaXRlVywgTC5hY3Rpb25ILCAxMik7XG4gICAgdGhpcy5pZ25pdGVCdG5MYWJlbC5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTZweCcgOiAnMjBweCcpO1xuXG4gICAgdGhpcy5pZ25pdGVCdG4ucmVtb3ZlSW50ZXJhY3RpdmUoKTtcbiAgICB0aGlzLmlnbml0ZUJ0bi5zZXRTaXplKGlnbml0ZVcsIEwuYWN0aW9uSCk7XG4gICAgdGhpcy5pZ25pdGVCdG4uc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMuaWduaXRlQnRuLm9mZigncG9pbnRlcmRvd24nKTtcbiAgICB0aGlzLmlnbml0ZUJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLmlnbml0ZSgpKTtcblxuICAgIC8vIEJvb3N0IGJ1dHRvblxuICAgIHRoaXMuYm9vc3RCdG4uc2V0UG9zaXRpb24oTC5wYW5lbFggKyBpZ25pdGVXICsgZ2FwICsgYm9vc3RXIC8gMiwgTC5hY3Rpb25ZICsgTC5hY3Rpb25IIC8gMik7XG4gICAgdGhpcy5ib29zdEJ0bkJnLmNsZWFyKCk7XG4gICAgY29uc3QgaGFzRnVlbCA9IHRoaXMuZnVlbENlbGxzID4gMDtcbiAgICB0aGlzLmJvb3N0QnRuQmcuZmlsbFN0eWxlKGhhc0Z1ZWwgPyAweDA1OTY2OSA6IDB4MWUyOTNiLCAwLjk1KTtcbiAgICB0aGlzLmJvb3N0QnRuQmcuZmlsbFJvdW5kZWRSZWN0KC1ib29zdFcgLyAyLCAtTC5hY3Rpb25IIC8gMiwgYm9vc3RXLCBMLmFjdGlvbkgsIDEyKTtcbiAgICB0aGlzLmJvb3N0QnRuQmcubGluZVN0eWxlKDIsIGhhc0Z1ZWwgPyAweDRhZGU4MCA6IDB4NDc1NTY5LCAxKTtcbiAgICB0aGlzLmJvb3N0QnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWJvb3N0VyAvIDIsIC1MLmFjdGlvbkggLyAyLCBib29zdFcsIEwuYWN0aW9uSCwgMTIpO1xuICAgIHRoaXMuYm9vc3RCdG5MYWJlbC5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpO1xuICAgIHRoaXMuYm9vc3RCdG5MYWJlbC5zZXRDb2xvcihoYXNGdWVsID8gJyNmZmZmZmYnIDogJyM5NGEzYjgnKTtcblxuICAgIHRoaXMuYm9vc3RCdG4ucmVtb3ZlSW50ZXJhY3RpdmUoKTtcbiAgICB0aGlzLmJvb3N0QnRuLnNldFNpemUoYm9vc3RXLCBMLmFjdGlvbkgpO1xuICAgIHRoaXMuYm9vc3RCdG4uc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMuYm9vc3RCdG4ub2ZmKCdwb2ludGVyZG93bicpO1xuICAgIHRoaXMuYm9vc3RCdG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy51c2VGdWVsQm9vc3QoKSk7XG4gIH1cblxuICBwcml2YXRlIGdldENhcmRIb21lUG9zaXRpb24odHlwZTogU3RhZ2VUeXBlLCBzbG90SW5kZXg6IG51bWJlcik6IHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHc6IG51bWJlcjsgaDogbnVtYmVyIH0ge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBwYWRYID0gTC5jb21wYWN0ID8gOCA6IDEyO1xuICAgIGNvbnN0IGdhcCA9IEwuY29tcGFjdCA/IDYgOiAxMDtcbiAgICBjb25zdCBjYXJkVyA9IE1hdGguZmxvb3IoKEwucGFuZWxXIC0gcGFkWCAqIDIgLSBnYXAgKiAzKSAvIDQpO1xuICAgIGNvbnN0IHJvd0hlYWRlckggPSBMLmNvbXBhY3QgPyAyMiA6IDI2O1xuICAgIGNvbnN0IGF2YWlsSCA9IEwudHJheUggLSByb3dIZWFkZXJIICogMiAtIChMLmNvbXBhY3QgPyAxNCA6IDIwKTtcbiAgICBjb25zdCBjYXJkSCA9IE1hdGgubWF4KDQ0LCBNYXRoLmZsb29yKGF2YWlsSCAvIDIpKTtcblxuICAgIGNvbnN0IHggPSBMLnBhbmVsWCArIHBhZFggKyBjYXJkVyAvIDIgKyBzbG90SW5kZXggKiAoY2FyZFcgKyBnYXApO1xuICAgIGNvbnN0IHJvdzFZID0gTC50cmF5WSArIHJvd0hlYWRlckggKyBjYXJkSCAvIDIgKyAyO1xuICAgIGNvbnN0IHJvdzJZID0gTC50cmF5WSArIHJvd0hlYWRlckggKiAyICsgY2FyZEggKyBjYXJkSCAvIDIgKyAoTC5jb21wYWN0ID8gOCA6IDEyKTtcblxuICAgIHJldHVybiB7XG4gICAgICB4LFxuICAgICAgeTogdHlwZSA9PT0gJ3ByZWZpeCcgPyByb3cxWSA6IHJvdzJZLFxuICAgICAgdzogY2FyZFcsXG4gICAgICBoOiBjYXJkSCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q2FyZEJnKGNhcmQ6IEhhbmdhckNhcmQpOiB2b2lkIHtcbiAgICBjb25zdCBpc1ByZWZpeCA9IGNhcmQudHlwZSA9PT0gJ3ByZWZpeCc7XG4gICAgY29uc3QgZmlsbCA9IGlzUHJlZml4ID8gMHgwZjJlM2EgOiAweDNiMWQxNDtcbiAgICBjb25zdCBzdHJva2UgPSBjYXJkLmhpZ2hsaWdodGVkID8gMHg0YWRlODAgOiBpc1ByZWZpeCA/IDB4MzhlOGQ4IDogMHhmYjkyM2M7XG4gICAgY29uc3Qgc3Ryb2tlVyA9IGNhcmQuaGlnaGxpZ2h0ZWQgPyAzIDogMjtcblxuICAgIGNhcmQuYmcuY2xlYXIoKTtcbiAgICBjYXJkLmJnLmZpbGxTdHlsZShmaWxsLCAwLjk0KTtcbiAgICBjYXJkLmJnLmZpbGxSb3VuZGVkUmVjdCgtY2FyZC5jYXJkVyAvIDIsIC1jYXJkLmNhcmRIIC8gMiwgY2FyZC5jYXJkVywgY2FyZC5jYXJkSCwgMTApO1xuICAgIGNhcmQuYmcubGluZVN0eWxlKHN0cm9rZVcsIHN0cm9rZSwgMC45NSk7XG4gICAgY2FyZC5iZy5zdHJva2VSb3VuZGVkUmVjdCgtY2FyZC5jYXJkVyAvIDIsIC1jYXJkLmNhcmRIIC8gMiwgY2FyZC5jYXJkVywgY2FyZC5jYXJkSCwgMTApO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRIYW5nYXJDYXJkcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGNhcmQgb2YgdGhpcy5oYW5nYXJDYXJkcykge1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5nZXRDYXJkSG9tZVBvc2l0aW9uKGNhcmQudHlwZSwgY2FyZC5zbG90SW5kZXgpO1xuICAgICAgY2FyZC5ob21lWCA9IHBvcy54O1xuICAgICAgY2FyZC5ob21lWSA9IHBvcy55O1xuICAgICAgY2FyZC5jYXJkVyA9IHBvcy53O1xuICAgICAgY2FyZC5jYXJkSCA9IHBvcy5oO1xuXG4gICAgICBjYXJkLmNvbnRhaW5lci5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkpO1xuICAgICAgY2FyZC5jb250YWluZXIuc2V0U2l6ZShwb3MudywgcG9zLmgpO1xuICAgICAgY2FyZC5jb250YWluZXIuc2V0VmlzaWJsZSh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICFjYXJkLm1vdW50ZWQpO1xuXG4gICAgICB0aGlzLmRyYXdDYXJkQmcoY2FyZCk7XG5cbiAgICAgIC8vIE1pbmkgc3ByaXRlIGljb24gb24gdGhlIGxlZnQgc2lkZSBvZiB0aGUgY2FyZFxuICAgICAgY29uc3QgaWNvblNjYWxlID0gTWF0aC5taW4oKHBvcy5oIC0gMTQpIC8gMjU2LCAwLjIxKTtcbiAgICAgIGNvbnN0IGljb25QYWQgPSBNYXRoLm1heCgxOCwgTWF0aC5yb3VuZChwb3MuaCAqIDAuMzIpKTtcbiAgICAgIGNhcmQuaWNvbi5zZXRTY2FsZShpY29uU2NhbGUpO1xuICAgICAgY2FyZC5pY29uLnNldFBvc2l0aW9uKC1wb3MudyAvIDIgKyBpY29uUGFkLCAwKTtcblxuICAgICAgLy8gQWZmaXggbGFiZWwgJiBzaG9ydCBtZWFuaW5nIHNoaWZ0ZWQgY2xlYW5seSByaWdodCBvZiBpY29uXG4gICAgICBjb25zdCB0ZXh0WCA9IE1hdGgucm91bmQoaWNvblBhZCAqIDAuNTUpO1xuICAgICAgY29uc3QgbWF4VGV4dFcgPSBNYXRoLm1heCg0NiwgcG9zLncgLSBpY29uUGFkICogMiAtIDQpO1xuICAgICAgY2FyZC5sYWJlbC5zZXRGb250U2l6ZSh0aGlzLmxheW91dC5jb21wYWN0ID8gJzE0cHgnIDogJzE3cHgnKTtcbiAgICAgIGNhcmQubGFiZWwuc2V0UG9zaXRpb24odGV4dFgsIHBvcy5oID49IDU2ID8gLTggOiAwKTtcbiAgICAgIGNhcmQuc3ViTGFiZWwuc2V0VmlzaWJsZShwb3MuaCA+PSA1Nik7XG4gICAgICBjYXJkLnN1YkxhYmVsLnNldFBvc2l0aW9uKHRleHRYLCAxMik7XG4gICAgICB0aGlzLmZpdFRleHRUb1dpZHRoKGNhcmQuc3ViTGFiZWwsIG1heFRleHRXLCAxMCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUxheW91dCgpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG5cbiAgICAvLyBDb3Zlci1zY2FsZSBiYWNrZ3JvdW5kXG4gICAgY29uc3Qgc2NhbGVYID0gTC53IC8gMjA0ODtcbiAgICBjb25zdCBzY2FsZVkgPSBMLmggLyAxMDI0O1xuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heChzY2FsZVgsIHNjYWxlWSk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKEwudyAvIDIsIEwuaCAvIDIpLnNldFNjYWxlKGJnU2NhbGUpO1xuICAgIHRoaXMuc2t5T3ZlcmxheS5zZXRTaXplKEwudywgTC5oKTtcblxuICAgIC8vIEdhbnRyeSAmIHBhZCBnbG93XG4gICAgY29uc3QgZ2FudHJ5SCA9IE1hdGgubWluKEwuZ3JvdW5kWSAtIEwuaHVkSCAtIDIyLCBMLnN0YWdlU3RlcFkgKiAzLjI1KTtcbiAgICBjb25zdCBnYW50cnlTY2FsZSA9IGdhbnRyeUggLyA1MTI7XG4gICAgY29uc3QgZ2FudHJ5WCA9IE1hdGgubWF4KDQ2LCBMLnBhZFggLSBNYXRoLnJvdW5kKDEzMiAqIEwuc3RhZ2VTY2FsZSkgLSBNYXRoLnJvdW5kKDQ2ICogZ2FudHJ5U2NhbGUpKTtcbiAgICB0aGlzLmdhbnRyeS5zZXRQb3NpdGlvbihnYW50cnlYLCBMLmdyb3VuZFkgKyA2KS5zZXRTY2FsZShnYW50cnlTY2FsZSk7XG4gICAgdGhpcy5nYW50cnlCZWFjb24uc2V0UG9zaXRpb24oZ2FudHJ5WCAtIDYgKiBnYW50cnlTY2FsZSwgTC5ncm91bmRZICsgNiAtIDQ5OCAqIGdhbnRyeVNjYWxlKTtcbiAgICB0aGlzLnBhZEdsb3cuc2V0UG9zaXRpb24oTC5wYWRYLCBMLmdyb3VuZFkgKyAyKS5zZXREaXNwbGF5U2l6ZSgxOTAgKiBMLnN0YWdlU2NhbGUsIDI4ICogTC5zdGFnZVNjYWxlKTtcblxuICAgIC8vIFJvY2tldCBzbG90cyAmIHN0YWdlc1xuICAgIGlmICghdGhpcy5pc0xhdW5jaGluZykge1xuICAgICAgdGhpcy5yb2NrZXRDb250YWluZXIuc2V0UG9zaXRpb24oTC5wYWRYLCAwKTtcbiAgICB9XG4gICAgdGhpcy5kcmF3U2xvdEhpZ2hsaWdodCgncHJlZml4JywgZmFsc2UpO1xuICAgIHRoaXMuZHJhd1Nsb3RIaWdobGlnaHQoJ3N1ZmZpeCcsIGZhbHNlKTtcbiAgICB0aGlzLnByZWZpeFNsb3RMYWJlbC5zZXRQb3NpdGlvbihMLnBhZFgsIEwucHJlZml4WSk7XG4gICAgdGhpcy5zdWZmaXhTbG90TGFiZWwuc2V0UG9zaXRpb24oTC5wYWRYLCBMLnN1ZmZpeFkpO1xuXG4gICAgdGhpcy5yb290U3ByaXRlLnNldFBvc2l0aW9uKDAsIEwucm9vdFkpLnNldFNjYWxlKEwuc3RhZ2VTY2FsZSk7XG4gICAgdGhpcy5yb290TGFiZWxCZy5jbGVhcigpO1xuICAgIGNvbnN0IHBpbGxXID0gTWF0aC5yb3VuZCgxMTggKiBMLnN0YWdlU2NhbGUpO1xuICAgIGNvbnN0IHBpbGxIID0gTWF0aC5yb3VuZCg0MiAqIEwuc3RhZ2VTY2FsZSk7XG4gICAgdGhpcy5yb290TGFiZWxCZy5maWxsU3R5bGUoMHhmZWY5YzMsIDAuOTQpO1xuICAgIHRoaXMucm9vdExhYmVsQmcuZmlsbFJvdW5kZWRSZWN0KC1waWxsVyAvIDIsIEwucm9vdFkgLSBwaWxsSCAvIDIsIHBpbGxXLCBwaWxsSCwgOCk7XG4gICAgdGhpcy5yb290TGFiZWxCZy5saW5lU3R5bGUoMiwgMHhiNDUzMDksIDAuODUpO1xuICAgIHRoaXMucm9vdExhYmVsQmcuc3Ryb2tlUm91bmRlZFJlY3QoLXBpbGxXIC8gMiwgTC5yb290WSAtIHBpbGxIIC8gMiwgcGlsbFcsIHBpbGxILCA4KTtcbiAgICB0aGlzLnJvb3RMYWJlbFRleHQuc2V0UG9zaXRpb24oMCwgTC5yb290WSk7XG4gICAgdGhpcy5maXRUZXh0VG9XaWR0aCh0aGlzLnJvb3RMYWJlbFRleHQsIHBpbGxXIC0gMTAsIEwuY29tcGFjdCA/IDE1IDogMjApO1xuXG4gICAgdGhpcy5wcmVmaXhNb3VudGVkQ29udGFpbmVyLnNldFBvc2l0aW9uKDAsIEwucHJlZml4WSkuc2V0U2NhbGUoTC5zdGFnZVNjYWxlKTtcbiAgICB0aGlzLnN1ZmZpeE1vdW50ZWRDb250YWluZXIuc2V0UG9zaXRpb24oMCwgTC5zdWZmaXhZKS5zZXRTY2FsZShMLnN0YWdlU2NhbGUpO1xuXG4gICAgLy8gTWluaW1hbCBiYXNlIGVuZ2luZSBiZWxsIHVuZGVyIHJvb3Qgd2hlbiBzdWZmaXggYm9vc3RlciBpcyBlbXB0eVxuICAgIHRoaXMuYmFzZU5venpsZUdyYXBoaWMuY2xlYXIoKTtcbiAgICBjb25zdCBuelkgPSBMLnJvb3RZICsgTWF0aC5yb3VuZCgxMjIgKiBMLnN0YWdlU2NhbGUpO1xuICAgIHRoaXMuYmFzZU5venpsZUdyYXBoaWMuZmlsbFN0eWxlKDB4NDc1NTY5LCAxKTtcbiAgICB0aGlzLmJhc2VOb3p6bGVHcmFwaGljLmZpbGxUcmlhbmdsZShcbiAgICAgIC0yNiAqIEwuc3RhZ2VTY2FsZSxcbiAgICAgIG56WSArIDI0ICogTC5zdGFnZVNjYWxlLFxuICAgICAgMjYgKiBMLnN0YWdlU2NhbGUsXG4gICAgICBuelkgKyAyNCAqIEwuc3RhZ2VTY2FsZSxcbiAgICAgIDAsXG4gICAgICBuelkgLSA2ICogTC5zdGFnZVNjYWxlLFxuICAgICk7XG4gICAgdGhpcy5iYXNlTm96emxlR3JhcGhpYy5saW5lU3R5bGUoMiwgMHgxZTI5M2IsIDEpO1xuICAgIHRoaXMuYmFzZU5venpsZUdyYXBoaWMuc3Ryb2tlVHJpYW5nbGUoXG4gICAgICAtMjYgKiBMLnN0YWdlU2NhbGUsXG4gICAgICBuelkgKyAyNCAqIEwuc3RhZ2VTY2FsZSxcbiAgICAgIDI2ICogTC5zdGFnZVNjYWxlLFxuICAgICAgbnpZICsgMjQgKiBMLnN0YWdlU2NhbGUsXG4gICAgICAwLFxuICAgICAgbnpZIC0gNiAqIEwuc3RhZ2VTY2FsZSxcbiAgICApO1xuXG4gICAgLy8gV2luZCBnYXVnZSBwb3NpdGlvbmVkIHRvcC1sZWZ0IHVuZGVyIEhVRCBiYXJcbiAgICBjb25zdCB3aW5kVyA9IEwuY29tcGFjdCA/IDE0MiA6IDE2NDtcbiAgICBjb25zdCB3aW5kSCA9IDQ0O1xuICAgIHRoaXMud2luZENvbnRhaW5lci5zZXRQb3NpdGlvbigxNCwgTC5odWRIICsgKEwuY29tcGFjdCA/IDggOiAxNCkpO1xuICAgIHRoaXMud2luZFBhbmVsQmcuY2xlYXIoKTtcbiAgICB0aGlzLndpbmRQYW5lbEJnLmZpbGxTdHlsZSgweDBmMTcyYSwgMC44Nik7XG4gICAgdGhpcy53aW5kUGFuZWxCZy5maWxsUm91bmRlZFJlY3QoMCwgMCwgd2luZFcsIHdpbmRILCAxMCk7XG4gICAgdGhpcy53aW5kUGFuZWxCZy5saW5lU3R5bGUoMS41LCAweDM4ZThkOCwgMC42KTtcbiAgICB0aGlzLndpbmRQYW5lbEJnLnN0cm9rZVJvdW5kZWRSZWN0KDAsIDAsIHdpbmRXLCB3aW5kSCwgMTApO1xuICAgIHRoaXMud2luZFZhbHVlVGV4dC5zZXRYKHdpbmRXIC0gMTApO1xuICAgIHRoaXMud2luZEJhckJnLnNldFNpemUod2luZFcgLSAyMCwgMTApO1xuICAgIHRoaXMudXBkYXRlV2luZEdhdWdlVmlzdWFscygpO1xuXG4gICAgLy8gVG9wIEhVRCBiYXJcbiAgICB0aGlzLmh1ZEJnLmNsZWFyKCk7XG4gICAgdGhpcy5odWRCZy5maWxsU3R5bGUoMHgwYjExMjAsIDAuOSk7XG4gICAgdGhpcy5odWRCZy5maWxsUmVjdCgwLCAwLCBMLncsIEwuaHVkSCk7XG4gICAgdGhpcy5odWRCZy5saW5lU3R5bGUoMiwgMHgzOGU4ZDgsIDAuNTUpO1xuICAgIHRoaXMuaHVkQmcubGluZUJldHdlZW4oMCwgTC5odWRILCBMLncsIEwuaHVkSCk7XG5cbiAgICB0aGlzLnNjb3JlVGV4dC5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTVweCcgOiAnMThweCcpLnNldFBvc2l0aW9uKDE2LCBMLmNvbXBhY3QgPyA3IDogMTApO1xuICAgIHRoaXMuc3RyZWFrVGV4dC5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpLnNldFBvc2l0aW9uKDE2LCBMLmNvbXBhY3QgPyAyNyA6IDM0KTtcblxuICAgIHRoaXMubWlsZXN0b25lVGV4dC5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTRweCcgOiAnMTdweCcpLnNldFBvc2l0aW9uKEwudyAvIDIsIEwuY29tcGFjdCA/IDUgOiA4KTtcbiAgICB0aGlzLm1pbGVzdG9uZVN1YlRleHQuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gJzEwcHgnIDogJzExcHgnKS5zZXRQb3NpdGlvbihMLncgLyAyLCBMLmNvbXBhY3QgPyAyMiA6IDI4KTtcbiAgICBjb25zdCBtQmFyVyA9IEwuY29tcGFjdCA/IDEyMCA6IDE3MDtcbiAgICB0aGlzLm1pbGVzdG9uZUJhckJnLnNldFBvc2l0aW9uKEwudyAvIDIsIEwuY29tcGFjdCA/IDQwIDogNDgpLnNldFNpemUobUJhclcsIDYpO1xuICAgIHRoaXMubWlsZXN0b25lQmFyRmlsbC5zZXRQb3NpdGlvbihMLncgLyAyIC0gbUJhclcgLyAyLCBMLmNvbXBhY3QgPyA0MCA6IDQ4KTtcblxuICAgIC8vIEZ1ZWwgaWNvbnMgKyBNdXRlIGJ1dHRvbiBvbiB0b3AtcmlnaHRcbiAgICB0aGlzLm11dGVCdG4uc2V0UG9zaXRpb24oTC53IC0gNDYsIEwuaHVkSCAvIDIpO1xuICAgIGNvbnN0IGljb25TaXplID0gTC5jb21wYWN0ID8gMjQgOiAzMDtcbiAgICBjb25zdCBpY29uU3RhcnRYID0gTC53IC0gMTAyIC0gaWNvblNpemUgKiAyLjI7XG4gICAgdGhpcy5mdWVsSWNvbnMuZm9yRWFjaCgoaWNvbiwgaSkgPT4ge1xuICAgICAgaWNvbi5zZXRQb3NpdGlvbihpY29uU3RhcnRYICsgaSAqIChpY29uU2l6ZSArIDQpLCBMLmh1ZEggLyAyKTtcbiAgICAgIGljb24uc2V0RGlzcGxheVNpemUoaWNvblNpemUsIGljb25TaXplKTtcbiAgICB9KTtcblxuICAgIC8vIFJpZ2h0LXNpZGUgTWlzc2lvbiBCcmllZiBDYXJkXG4gICAgdGhpcy5icmllZkJnLmNsZWFyKCk7XG4gICAgdGhpcy5icmllZkJnLmZpbGxTdHlsZSgweDBmMTcyYSwgMC45KTtcbiAgICB0aGlzLmJyaWVmQmcuZmlsbFJvdW5kZWRSZWN0KEwucGFuZWxYLCBMLnBhbmVsVG9wLCBMLnBhbmVsVywgTC5icmllZkgsIDEyKTtcbiAgICB0aGlzLmJyaWVmQmcubGluZVN0eWxlKDIsIDB4ZmJiZjI0LCAwLjg1KTtcbiAgICB0aGlzLmJyaWVmQmcuc3Ryb2tlUm91bmRlZFJlY3QoTC5wYW5lbFgsIEwucGFuZWxUb3AsIEwucGFuZWxXLCBMLmJyaWVmSCwgMTIpO1xuXG4gICAgdGhpcy5icmllZkhlYWRlclRleHQuc2V0UG9zaXRpb24oTC5wYW5lbFggKyAxNCwgTC5wYW5lbFRvcCArIChMLmNvbXBhY3QgPyA2IDogMTApKTtcbiAgICB0aGlzLmJyaWVmQm9keVRleHRcbiAgICAgIC5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTlweCcgOiAnMjVweCcpXG4gICAgICAuc2V0UG9zaXRpb24oTC5wYW5lbFggKyAxNCwgTC5wYW5lbFRvcCArIChMLmNvbXBhY3QgPyAyMyA6IDMwKSlcbiAgICAgIC5zZXRXb3JkV3JhcFdpZHRoKEwucGFuZWxXIC0gMjgpO1xuICAgIHRoaXMuYnJpZWZSb290VGV4dFxuICAgICAgLnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JylcbiAgICAgIC5zZXRQb3NpdGlvbihMLnBhbmVsWCArIDE0LCBMLnBhbmVsVG9wICsgTC5icmllZkggLSAoTC5jb21wYWN0ID8gMTggOiAyMikpO1xuXG4gICAgLy8gTGl2ZSBNZWFuaW5nIE1ldGVyIENhcmRcbiAgICB0aGlzLm1ldGVyQmcuY2xlYXIoKTtcbiAgICB0aGlzLm1ldGVyQmcuZmlsbFN0eWxlKDB4MGYxNzJhLCAwLjkpO1xuICAgIHRoaXMubWV0ZXJCZy5maWxsUm91bmRlZFJlY3QoTC5wYW5lbFgsIEwubWV0ZXJZLCBMLnBhbmVsVywgTC5tZXRlckgsIDEyKTtcbiAgICB0aGlzLm1ldGVyQmcubGluZVN0eWxlKDIsIDB4MzhlOGQ4LCAwLjc1KTtcbiAgICB0aGlzLm1ldGVyQmcuc3Ryb2tlUm91bmRlZFJlY3QoTC5wYW5lbFgsIEwubWV0ZXJZLCBMLnBhbmVsVywgTC5tZXRlckgsIDEyKTtcblxuICAgIHRoaXMubWV0ZXJGb3JtdWxhVGV4dFxuICAgICAgLnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcxMXB4JyA6ICcxMnB4JylcbiAgICAgIC5zZXRQb3NpdGlvbihMLnBhbmVsWCArIDE0LCBMLm1ldGVyWSArIChMLmNvbXBhY3QgPyA2IDogMTApKTtcbiAgICB0aGlzLm1ldGVyU3RhdHVzQmFkZ2VcbiAgICAgIC5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMTFweCcgOiAnMTJweCcpXG4gICAgICAuc2V0UG9zaXRpb24oTC5wYW5lbFggKyBMLnBhbmVsVyAtIDE0LCBMLm1ldGVyWSArIChMLmNvbXBhY3QgPyA2IDogMTApKTtcbiAgICB0aGlzLm1ldGVyV29yZFRleHRcbiAgICAgIC5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAnMThweCcgOiAnMjNweCcpXG4gICAgICAuc2V0UG9zaXRpb24oTC5wYW5lbFggKyAxNCwgTC5tZXRlclkgKyAoTC5jb21wYWN0ID8gMjIgOiAyOCkpO1xuICAgIHRoaXMubWV0ZXJNZWFuaW5nVGV4dFxuICAgICAgLnNldEZvbnRTaXplKEwuY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4JylcbiAgICAgIC5zZXRQb3NpdGlvbihMLnBhbmVsWCArIDE0LCBMLm1ldGVyWSArIChMLmNvbXBhY3QgPyA0NSA6IDU4KSlcbiAgICAgIC5zZXRXb3JkV3JhcFdpZHRoKEwucGFuZWxXIC0gMjgpO1xuICAgIHRoaXMuZmVlZGJhY2tUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKVxuICAgICAgLnNldFBvc2l0aW9uKEwucGFuZWxYICsgMTQsIEwubWV0ZXJZICsgTC5tZXRlckggLSAoTC5jb21wYWN0ID8gMTggOiAyMikpXG4gICAgICAuc2V0V29yZFdyYXBXaWR0aChMLnBhbmVsVyAtIDI4KTtcblxuICAgIC8vIEhhbmdhciBQYXJ0cyBUcmF5XG4gICAgdGhpcy50cmF5QmcuY2xlYXIoKTtcbiAgICB0aGlzLnRyYXlCZy5maWxsU3R5bGUoMHgwYjEyMjQsIDAuODgpO1xuICAgIHRoaXMudHJheUJnLmZpbGxSb3VuZGVkUmVjdChMLnBhbmVsWCwgTC50cmF5WSwgTC5wYW5lbFcsIEwudHJheUgsIDEyKTtcbiAgICB0aGlzLnRyYXlCZy5saW5lU3R5bGUoMS41LCAweDQ3NTU2OSwgMC44NSk7XG4gICAgdGhpcy50cmF5Qmcuc3Ryb2tlUm91bmRlZFJlY3QoTC5wYW5lbFgsIEwudHJheVksIEwucGFuZWxXLCBMLnRyYXlILCAxMik7XG5cbiAgICBjb25zdCByb3dIZWFkZXJIID0gTC5jb21wYWN0ID8gMTggOiAyNjtcbiAgICBjb25zdCBhdmFpbEggPSBMLnRyYXlIIC0gcm93SGVhZGVySCAqIDIgLSAoTC5jb21wYWN0ID8gMTAgOiAyMCk7XG4gICAgY29uc3QgY2FyZEggPSBNYXRoLm1heCgzMCwgTWF0aC5mbG9vcihhdmFpbEggLyAyKSk7XG5cbiAgICB0aGlzLnByZWZpeFJvd1RpdGxlLnNldFBvc2l0aW9uKEwucGFuZWxYICsgMTIsIEwudHJheVkgKyAoTC5jb21wYWN0ID8gMyA6IDYpKTtcbiAgICB0aGlzLnByZWZpeENsZWFyQnRuLnNldFBvc2l0aW9uKEwucGFuZWxYICsgTC5wYW5lbFcgLSA1MCwgTC50cmF5WSArIChMLmNvbXBhY3QgPyAxMCA6IDEzKSk7XG5cbiAgICBjb25zdCByb3cySGVhZGVyWSA9IEwudHJheVkgKyByb3dIZWFkZXJIICsgY2FyZEggKyAoTC5jb21wYWN0ID8gNCA6IDEyKTtcbiAgICB0aGlzLnN1ZmZpeFJvd1RpdGxlLnNldFBvc2l0aW9uKEwucGFuZWxYICsgMTIsIHJvdzJIZWFkZXJZICsgMSk7XG4gICAgdGhpcy5zdWZmaXhDbGVhckJ0bi5zZXRQb3NpdGlvbihMLnBhbmVsWCArIEwucGFuZWxXIC0gNTAsIHJvdzJIZWFkZXJZICsgOCk7XG5cbiAgICB0aGlzLmxheW91dEhhbmdhckNhcmRzKCk7XG4gICAgdGhpcy5kcmF3QWN0aW9uQnV0dG9ucygpO1xuXG4gICAgLy8gQ2VudGVyIHRpdGxlICYgZ2FtZW92ZXIgb3ZlcmxheXMgYW5kIHNjYWxlIGNsZWFubHkgb24gc21hbGwgc2NyZWVuc1xuICAgIGNvbnN0IG92ZXJsYXlTY2FsZSA9IE1hdGgubWluKDEsIChMLncgLSAyNCkgLyA1NjAsIChMLmggLSAyNCkgLyAzNjApO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LnNldFBvc2l0aW9uKEwudyAvIDIsIEwuaCAvIDIpLnNldFNjYWxlKG92ZXJsYXlTY2FsZSk7XG4gICAgdGhpcy5nYW1lb3Zlck92ZXJsYXkuc2V0UG9zaXRpb24oTC53IC8gMiwgTC5oIC8gMikuc2V0U2NhbGUob3ZlcmxheVNjYWxlKTtcblxuICAgIHRoaXMudXBkYXRlSHVkVGV4dCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBmaXRUZXh0VG9XaWR0aCh0ZXh0T2JqOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dCwgbWF4V2lkdGg6IG51bWJlciwgYmFzZVNpemU6IG51bWJlcik6IHZvaWQge1xuICAgIGxldCBzaXplID0gYmFzZVNpemU7XG4gICAgdGV4dE9iai5zZXRGb250U2l6ZShzaXplKTtcbiAgICB3aGlsZSAodGV4dE9iai53aWR0aCA+IG1heFdpZHRoICYmIHNpemUgPiA5KSB7XG4gICAgICBzaXplIC09IDE7XG4gICAgICB0ZXh0T2JqLnNldEZvbnRTaXplKHNpemUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEtleWJvYXJkKCk6IHZvaWQge1xuICAgIGNvbnN0IGtiID0gdGhpcy5pbnB1dC5rZXlib2FyZDtcbiAgICBpZiAoIWtiKSByZXR1cm47XG5cbiAgICBrYi5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgIGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMuaWduaXRlKCk7XG4gICAgICBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykgdGhpcy5yZXN0YXJ0UnVuKCk7XG4gICAgfSk7XG5cbiAgICBrYi5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgIGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMuaWduaXRlKCk7XG4gICAgfSk7XG5cbiAgICBrYi5vbigna2V5ZG93bi1IJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMudXNlRnVlbEJvb3N0KCk7XG4gICAgfSk7XG5cbiAgICBrYi5vbigna2V5ZG93bi1NJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0VGV4dChtdXRlZCA/ICdNVVRFRCcgOiAnU0ZYIE9OJyk7XG4gICAgfSk7XG5cbiAgICAvLyBRdWljayBudW1iZXIga2V5cyAxLTQgZm9yIHByZWZpeGVzLCA1LTggZm9yIHN1ZmZpeGVzXG4gICAgWydPTkUnLCAnVFdPJywgJ1RIUkVFJywgJ0ZPVVInXS5mb3JFYWNoKChrLCBpZHgpID0+IHtcbiAgICAgIGtiLm9uKGBrZXlkb3duLSR7a31gLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICAgIGNvbnN0IGNhcmQgPSB0aGlzLmhhbmdhckNhcmRzLmZpbmQoKGMpID0+IGMudHlwZSA9PT0gJ3ByZWZpeCcgJiYgYy5zbG90SW5kZXggPT09IGlkeCk7XG4gICAgICAgIGlmIChjYXJkKSB0aGlzLnNuYXBBZmZpeCgncHJlZml4JywgY2FyZC5tb3VudGVkID8gbnVsbCA6IGNhcmQudmFsdWUpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICBbJ0ZJVkUnLCAnU0lYJywgJ1NFVkVOJywgJ0VJR0hUJ10uZm9yRWFjaCgoaywgaWR4KSA9PiB7XG4gICAgICBrYi5vbihga2V5ZG93bi0ke2t9YCwgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgICBjb25zdCBjYXJkID0gdGhpcy5oYW5nYXJDYXJkcy5maW5kKChjKSA9PiBjLnR5cGUgPT09ICdzdWZmaXgnICYmIGMuc2xvdEluZGV4ID09PSBpZHgpO1xuICAgICAgICBpZiAoY2FyZCkgdGhpcy5zbmFwQWZmaXgoJ3N1ZmZpeCcsIGNhcmQubW91bnRlZCA/IG51bGwgOiBjYXJkLnZhbHVlKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsSGFyZHdhcmVHYW1lcGFkKCk6IHZvaWQge1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHM/LigpO1xuICAgIGNvbnN0IHBhZCA9IHBhZHMgPyBBcnJheS5mcm9tKHBhZHMpLmZpbmQoKHApID0+IHAgJiYgcC5jb25uZWN0ZWQpIDogbnVsbDtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgcHJlc3NlZCA9IChpZHg6IG51bWJlcik6IGJvb2xlYW4gPT4ge1xuICAgICAgY29uc3Qgbm93ID0gQm9vbGVhbihwYWQuYnV0dG9uc1tpZHhdPy5wcmVzc2VkKTtcbiAgICAgIGNvbnN0IHByZXYgPSBCb29sZWFuKHRoaXMubGFzdEdhbWVwYWRCdXR0b25zW2lkeF0pO1xuICAgICAgcmV0dXJuIG5vdyAmJiAhcHJldjtcbiAgICB9O1xuXG4gICAgaWYgKHByZXNzZWQoMCkpIHtcbiAgICAgIC8vIEEgYnV0dG9uOiBzdGFydCAvIGlnbml0ZVxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgdGhpcy5pZ25pdGUoKTtcbiAgICAgIGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB0aGlzLnJlc3RhcnRSdW4oKTtcbiAgICB9IGVsc2UgaWYgKHByZXNzZWQoMikgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgLy8gWCBidXR0b246IGN5Y2xlIHByZWZpeFxuICAgICAgY29uc3Qgb3B0cyA9IHRoaXMuY3VycmVudE1pc3Npb24oKS5wcmVmaXhPcHRpb25zO1xuICAgICAgY29uc3QgY3VySWR4ID0gdGhpcy5tb3VudGVkUHJlZml4ID8gb3B0cy5pbmRleE9mKHRoaXMubW91bnRlZFByZWZpeCkgOiAtMTtcbiAgICAgIGNvbnN0IG5leHQgPSBjdXJJZHggKyAxID49IG9wdHMubGVuZ3RoID8gbnVsbCA6IG9wdHNbY3VySWR4ICsgMV07XG4gICAgICB0aGlzLnNuYXBBZmZpeCgncHJlZml4JywgbmV4dCk7XG4gICAgfSBlbHNlIGlmIChwcmVzc2VkKDEpICYmIHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIC8vIEIgYnV0dG9uOiBjeWNsZSBzdWZmaXhcbiAgICAgIGNvbnN0IG9wdHMgPSB0aGlzLmN1cnJlbnRNaXNzaW9uKCkuc3VmZml4T3B0aW9ucztcbiAgICAgIGNvbnN0IGN1cklkeCA9IHRoaXMubW91bnRlZFN1ZmZpeCA/IG9wdHMuaW5kZXhPZih0aGlzLm1vdW50ZWRTdWZmaXgpIDogLTE7XG4gICAgICBjb25zdCBuZXh0ID0gY3VySWR4ICsgMSA+PSBvcHRzLmxlbmd0aCA/IG51bGwgOiBvcHRzW2N1cklkeCArIDFdO1xuICAgICAgdGhpcy5zbmFwQWZmaXgoJ3N1ZmZpeCcsIG5leHQpO1xuICAgIH0gZWxzZSBpZiAocHJlc3NlZCgzKSAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAvLyBZIGJ1dHRvbjogZnVlbCBib29zdFxuICAgICAgdGhpcy51c2VGdWVsQm9vc3QoKTtcbiAgICB9XG5cbiAgICB0aGlzLmxhc3RHYW1lcGFkQnV0dG9ucyA9IHBhZC5idXR0b25zLm1hcCgoYikgPT4gQm9vbGVhbihiLnByZXNzZWQpKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRQcm9ncmVzc1NuYXBzaG90KCk6IFNhdmVkUHJvZ3Jlc3Mge1xuICAgIHJldHVybiB7IC4uLnRoaXMucHJvZ3Jlc3MgfTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBtaXNzaW9uID0gdGhpcy5jdXJyZW50TWlzc2lvbigpO1xuICAgIGNvbnN0IG1pbGVzdG9uZSA9IGdldE1pbGVzdG9uZUZvckxhdW5jaGVzKHRoaXMubGF1bmNoZXNDb21wbGV0ZWQpO1xuICAgIGNvbnN0IGV2YWxSZXMgPSBldmFsdWF0ZUFzc2VtYmx5KG1pc3Npb24sIHRoaXMubW91bnRlZFByZWZpeCwgdGhpcy5tb3VudGVkU3VmZml4KTtcblxuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBoaWdoU2NvcmU6IHRoaXMucHJvZ3Jlc3MuaGlnaFNjb3JlLFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgZnVlbENlbGxzOiB0aGlzLmZ1ZWxDZWxscyxcbiAgICAgIGxhdW5jaGVzQ29tcGxldGVkOiB0aGlzLmxhdW5jaGVzQ29tcGxldGVkLFxuICAgICAgbWlsZXN0b25lSW5kZXg6IG1pbGVzdG9uZS5pZCxcbiAgICAgIG1pbGVzdG9uZU5hbWU6IG1pbGVzdG9uZS5uYW1lLFxuICAgICAgbWlzc2lvbkluZGV4OiB0aGlzLm1pc3Npb25JbmRleCxcbiAgICAgIG1pc3Npb25CcmllZjogbWlzc2lvbi5icmllZixcbiAgICAgIHJvb3RXb3JkOiBtaXNzaW9uLnJvb3QsXG4gICAgICBtb3VudGVkUHJlZml4OiB0aGlzLm1vdW50ZWRQcmVmaXgsXG4gICAgICBtb3VudGVkU3VmZml4OiB0aGlzLm1vdW50ZWRTdWZmaXgsXG4gICAgICBhc3NlbWJsZWRXb3JkOiBldmFsUmVzLmFzc2VtYmxlZFdvcmQsXG4gICAgICB3aW5kTGV2ZWw6IE1hdGgucm91bmQodGhpcy53aW5kTGV2ZWwgKiAxMDApIC8gMTAwLFxuICAgICAgd2luZFN0YWJpbGl6ZWRTZWM6IE1hdGgucm91bmQodGhpcy53aW5kU3RhYmlsaXplZFNlYyAqIDEwKSAvIDEwLFxuICAgICAgbXV0ZWQ6IHRoaXMuYXVkaW8uaXNNdXRlZCgpLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5yb2NrZXRDb250YWluZXI/LnggPz8gdGhpcy5sYXlvdXQucGFkWCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5yb2NrZXRDb250YWluZXI/LnkgPz8gMCksXG4gICAgICAgIGxhdW5jaGluZzogdGhpcy5pc0xhdW5jaGluZyxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dHYW1lSGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNjZW5lID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgICAgIHJldHVybiBzY2VuZS5idWlsZFN0YXRlU25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3Qgc3RlcER0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzY2VuZS5zdGVwU2ltdWxhdGlvbihzdGVwRHQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2UoKTogdm9pZCB7XG4gICAgICAgIHNjZW5lLmlzUGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKTogdm9pZCB7XG4gICAgICAgIHNjZW5lLmlzUGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgICAgICBzY2VuZS5zdGFydEdhbWUoKTtcbiAgICAgIH0sXG4gICAgICBzbmFwQWZmaXgodHlwZTogU3RhZ2VUeXBlLCB2YWx1ZTogc3RyaW5nIHwgbnVsbCk6IHZvaWQge1xuICAgICAgICBzY2VuZS5zbmFwQWZmaXgodHlwZSwgdmFsdWUpO1xuICAgICAgfSxcbiAgICAgIGlnbml0ZSgpOiB2b2lkIHtcbiAgICAgICAgc2NlbmUuaWduaXRlKCk7XG4gICAgICB9LFxuICAgICAgdXNlRnVlbEJvb3N0KCk6IHZvaWQge1xuICAgICAgICBzY2VuZS51c2VGdWVsQm9vc3QoKTtcbiAgICAgIH0sXG4gICAgICB0cmlnZ2VyV2luZEd1c3QoKTogdm9pZCB7XG4gICAgICAgIHNjZW5lLnRyaWdnZXJXaW5kR3VzdCgpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBBc3NlbWJseUV2YWx1YXRpb24sIE1pc3Npb25CcmllZiwgT3JiaXRNaWxlc3RvbmUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBPUkJJVF9NSUxFU1RPTkVTOiBPcmJpdE1pbGVzdG9uZVtdID0gW1xuICB7XG4gICAgaWQ6IDAsXG4gICAgbmFtZTogJ0xPVyBPUkJJVCcsXG4gICAgdGllckxhYmVsOiAnRzIgXHUyMDIyIExBVU5DSFBBRCcsXG4gICAgYWx0aXR1ZGVLbTogMjAwLFxuICAgIG1pbkxhdW5jaGVzOiAwLFxuICAgIHNreVRpbnQ6IDB4ZmZmZmZmLFxuICAgIGFjY2VudENvbG9yOiAnIzM4ZThkOCcsXG4gIH0sXG4gIHtcbiAgICBpZDogMSxcbiAgICBuYW1lOiAnU1RSQVRPU1BIRVJFJyxcbiAgICB0aWVyTGFiZWw6ICdHMyBcdTIwMjIgSElHSCBBTFRJVFVERScsXG4gICAgYWx0aXR1ZGVLbTogODUwLFxuICAgIG1pbkxhdW5jaGVzOiA2LFxuICAgIHNreVRpbnQ6IDB4ZDhkNmZmLFxuICAgIGFjY2VudENvbG9yOiAnI2ZiYmYyNCcsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICBuYW1lOiAnTFVOQVIgVFJBTlNGRVInLFxuICAgIHRpZXJMYWJlbDogJ0c0IFx1MjAyMiBDSVNMVU5BUicsXG4gICAgYWx0aXR1ZGVLbTogMzg0MDAsXG4gICAgbWluTGF1bmNoZXM6IDEyLFxuICAgIHNreVRpbnQ6IDB4YWFiOGZmLFxuICAgIGFjY2VudENvbG9yOiAnI2ZiOTIzYycsXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICBuYW1lOiAnREVFUCBTUEFDRScsXG4gICAgdGllckxhYmVsOiAnRzUgXHUyMDIyIElOVEVSUExBTkVUQVJZJyxcbiAgICBhbHRpdHVkZUttOiA0MjAwMDAsXG4gICAgbWluTGF1bmNoZXM6IDE4LFxuICAgIHNreVRpbnQ6IDB4N2M4Y2Y4LFxuICAgIGFjY2VudENvbG9yOiAnI2MwODRmYycsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgQUZGSVhfR0xPU1NBUlk6IFJlY29yZDxzdHJpbmcsIHsgbWVhbmluZzogc3RyaW5nOyByb2xlOiAncHJlZml4JyB8ICdzdWZmaXgnIH0+ID0ge1xuICAndW4tJzogeyBtZWFuaW5nOiAnbm90IC8gcmV2ZXJzZScsIHJvbGU6ICdwcmVmaXgnIH0sXG4gICdyZS0nOiB7IG1lYW5pbmc6ICdhZ2FpbiAvIGJhY2snLCByb2xlOiAncHJlZml4JyB9LFxuICAncHJlLSc6IHsgbWVhbmluZzogJ2JlZm9yZScsIHJvbGU6ICdwcmVmaXgnIH0sXG4gICdkaXMtJzogeyBtZWFuaW5nOiAnbm90IC8gb3Bwb3NpdGUgb2YnLCByb2xlOiAncHJlZml4JyB9LFxuICAnaW4tJzogeyBtZWFuaW5nOiAnbm90Jywgcm9sZTogJ3ByZWZpeCcgfSxcbiAgJ2ltLSc6IHsgbWVhbmluZzogJ25vdCcsIHJvbGU6ICdwcmVmaXgnIH0sXG4gICctZnVsJzogeyBtZWFuaW5nOiAnZnVsbCBvZicsIHJvbGU6ICdzdWZmaXgnIH0sXG4gICctbGVzcyc6IHsgbWVhbmluZzogJ3dpdGhvdXQnLCByb2xlOiAnc3VmZml4JyB9LFxuICAnLWx5JzogeyBtZWFuaW5nOiAnaW4gYSBfX18gd2F5Jywgcm9sZTogJ3N1ZmZpeCcgfSxcbiAgJy1uZXNzJzogeyBtZWFuaW5nOiAnc3RhdGUgb2YgYmVpbmcnLCByb2xlOiAnc3VmZml4JyB9LFxuICAnLWFibGUnOiB7IG1lYW5pbmc6ICdhYmxlIHRvIGJlJywgcm9sZTogJ3N1ZmZpeCcgfSxcbiAgJy1pYmxlJzogeyBtZWFuaW5nOiAnYWJsZSB0byBiZScsIHJvbGU6ICdzdWZmaXgnIH0sXG59O1xuXG5leHBvcnQgY29uc3QgTUlTU0lPTlM6IE1pc3Npb25CcmllZltdID0gW1xuICAvLyA9PT0gTUlMRVNUT05FIDA6IExPVyBPUkJJVCAoRzIgXHUyMDE0IFNpbmdsZS1TdGFnZSBGb3VuZGF0aW9ucykgPT09XG4gIHtcbiAgICBpZDogJ20wMV91bmhhcHB5JyxcbiAgICBtaWxlc3RvbmVJZDogMCxcbiAgICBncmFkZUxhYmVsOiAnRzInLFxuICAgIGJyaWVmOiAnbm90IGhhcHB5JyxcbiAgICByb290OiAnaGFwcHknLFxuICAgIHJvb3RNZWFuaW5nOiAnZmVlbGluZyBqb3knLFxuICAgIHRhcmdldFByZWZpeDogJ3VuLScsXG4gICAgdGFyZ2V0U3VmZml4OiBudWxsLFxuICAgIHRhcmdldFdvcmQ6ICd1bmhhcHB5JyxcbiAgICBwcmVmaXhPcHRpb25zOiBbJ3VuLScsICdyZS0nLCAncHJlLScsICdkaXMtJ10sXG4gICAgc3VmZml4T3B0aW9uczogWyctZnVsJywgJy1sZXNzJywgJy1seScsICctbmVzcyddLFxuICAgIGhpbnQ6ICdQcmVmaXggXCJ1bi1cIiBtZWFucyBcIm5vdFwiLiBMZWF2ZSB0aGUgc3VmZml4IGJvb3N0ZXIgZW1wdHkhJyxcbiAgICBrbm93bkNvbWJvczoge1xuICAgICAgJ3wnOiB7IHdvcmQ6ICdoYXBweScsIG1lYW5pbmc6ICdmZWVsaW5nIGpveSAocm9vdCB3b3JkKScgfSxcbiAgICAgICd8LWx5JzogeyB3b3JkOiAnaGFwcGlseScsIG1lYW5pbmc6ICdpbiBhIGhhcHB5IHdheScgfSxcbiAgICAgICd8LW5lc3MnOiB7IHdvcmQ6ICdoYXBwaW5lc3MnLCBtZWFuaW5nOiAndGhlIHN0YXRlIG9mIGJlaW5nIGhhcHB5JyB9LFxuICAgICAgJ3VuLXwtbHknOiB7IHdvcmQ6ICd1bmhhcHBpbHknLCBtZWFuaW5nOiAnaW4gYSBub3QgaGFwcHkgd2F5JyB9LFxuICAgICAgJ3VuLXwtbmVzcyc6IHsgd29yZDogJ3VuaGFwcGluZXNzJywgbWVhbmluZzogJ3RoZSBzdGF0ZSBvZiBub3QgYmVpbmcgaGFwcHknIH0sXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbTAyX2NhcmVmdWwnLFxuICAgIG1pbGVzdG9uZUlkOiAwLFxuICAgIGdyYWRlTGFiZWw6ICdHMicsXG4gICAgYnJpZWY6ICdmdWxsIG9mIGNhcmUnLFxuICAgIHJvb3Q6ICdjYXJlJyxcbiAgICByb290TWVhbmluZzogJ2F0dGVudGlvbiAmIGNhdXRpb24nLFxuICAgIHRhcmdldFByZWZpeDogbnVsbCxcbiAgICB0YXJnZXRTdWZmaXg6ICctZnVsJyxcbiAgICB0YXJnZXRXb3JkOiAnY2FyZWZ1bCcsXG4gICAgcHJlZml4T3B0aW9uczogWyd1bi0nLCAncmUtJywgJ3ByZS0nLCAnZGlzLSddLFxuICAgIHN1ZmZpeE9wdGlvbnM6IFsnLWZ1bCcsICctbGVzcycsICctbHknLCAnLW5lc3MnXSxcbiAgICBoaW50OiAnU3VmZml4IFwiLWZ1bFwiIG1lYW5zIFwiZnVsbCBvZlwiLiBObyBwcmVmaXggbm9zZWNvbmUgbmVlZGVkIScsXG4gICAga25vd25Db21ib3M6IHtcbiAgICAgICd8JzogeyB3b3JkOiAnY2FyZScsIG1lYW5pbmc6ICdhdHRlbnRpb24gYW5kIGNhdXRpb24gKHJvb3Qgd29yZCknIH0sXG4gICAgICAnfC1sZXNzJzogeyB3b3JkOiAnY2FyZWxlc3MnLCBtZWFuaW5nOiAnd2l0aG91dCBjYXJlJyB9LFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ20wM19yZWJ1aWxkJyxcbiAgICBtaWxlc3RvbmVJZDogMCxcbiAgICBncmFkZUxhYmVsOiAnRzInLFxuICAgIGJyaWVmOiAndG8gYnVpbGQgYWdhaW4nLFxuICAgIHJvb3Q6ICdidWlsZCcsXG4gICAgcm9vdE1lYW5pbmc6ICdjb25zdHJ1Y3Qgb3IgbWFrZScsXG4gICAgdGFyZ2V0UHJlZml4OiAncmUtJyxcbiAgICB0YXJnZXRTdWZmaXg6IG51bGwsXG4gICAgdGFyZ2V0V29yZDogJ3JlYnVpbGQnLFxuICAgIHByZWZpeE9wdGlvbnM6IFsndW4tJywgJ3JlLScsICdwcmUtJywgJ2Rpcy0nXSxcbiAgICBzdWZmaXhPcHRpb25zOiBbJy1mdWwnLCAnLWxlc3MnLCAnLWFibGUnLCAnLW5lc3MnXSxcbiAgICBoaW50OiAnUHJlZml4IFwicmUtXCIgbWVhbnMgXCJhZ2FpblwiLiBMZWF2ZSB0aGUgc3VmZml4IHNsb3QgZW1wdHkhJyxcbiAgICBrbm93bkNvbWJvczoge1xuICAgICAgJ3wnOiB7IHdvcmQ6ICdidWlsZCcsIG1lYW5pbmc6ICd0byBjb25zdHJ1Y3Qgb3IgbWFrZSAocm9vdCB3b3JkKScgfSxcbiAgICAgICd8LWFibGUnOiB7IHdvcmQ6ICdidWlsZGFibGUnLCBtZWFuaW5nOiAnYWJsZSB0byBiZSBidWlsdCcgfSxcbiAgICAgICdwcmUtfCc6IHsgd29yZDogJ3ByZWJ1aWxkJywgbWVhbmluZzogJ3RvIGJ1aWxkIGJlZm9yZWhhbmQnIH0sXG4gICAgICAncmUtfC1hYmxlJzogeyB3b3JkOiAncmVidWlsZGFibGUnLCBtZWFuaW5nOiAnYWJsZSB0byBiZSBidWlsdCBhZ2FpbicgfSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdtMDRfZmVhcmxlc3MnLFxuICAgIG1pbGVzdG9uZUlkOiAwLFxuICAgIGdyYWRlTGFiZWw6ICdHMicsXG4gICAgYnJpZWY6ICd3aXRob3V0IGZlYXInLFxuICAgIHJvb3Q6ICdmZWFyJyxcbiAgICByb290TWVhbmluZzogJ2ZlZWxpbmcgYWZyYWlkJyxcbiAgICB0YXJnZXRQcmVmaXg6IG51bGwsXG4gICAgdGFyZ2V0U3VmZml4OiAnLWxlc3MnLFxuICAgIHRhcmdldFdvcmQ6ICdmZWFybGVzcycsXG4gICAgcHJlZml4T3B0aW9uczogWyd1bi0nLCAncmUtJywgJ3ByZS0nLCAnZGlzLSddLFxuICAgIHN1ZmZpeE9wdGlvbnM6IFsnLWZ1bCcsICctbGVzcycsICctbHknLCAnLW5lc3MnXSxcbiAgICBoaW50OiAnU3VmZml4IFwiLWxlc3NcIiBtZWFucyBcIndpdGhvdXRcIi4gTm8gcHJlZml4IG5vc2Vjb25lIG5lZWRlZCEnLFxuICAgIGtub3duQ29tYm9zOiB7XG4gICAgICAnfCc6IHsgd29yZDogJ2ZlYXInLCBtZWFuaW5nOiAnZmVlbGluZyBhZnJhaWQgKHJvb3Qgd29yZCknIH0sXG4gICAgICAnfC1mdWwnOiB7IHdvcmQ6ICdmZWFyZnVsJywgbWVhbmluZzogJ2Z1bGwgb2YgZmVhcicgfSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdtMDVfdW5sb2NrJyxcbiAgICBtaWxlc3RvbmVJZDogMCxcbiAgICBncmFkZUxhYmVsOiAnRzInLFxuICAgIGJyaWVmOiAndG8gb3BlbiBhIGxvY2snLFxuICAgIHJvb3Q6ICdsb2NrJyxcbiAgICByb290TWVhbmluZzogJ2Zhc3RlbiBzaHV0JyxcbiAgICB0YXJnZXRQcmVmaXg6ICd1bi0nLFxuICAgIHRhcmdldFN1ZmZpeDogbnVsbCxcbiAgICB0YXJnZXRXb3JkOiAndW5sb2NrJyxcbiAgICBwcmVmaXhPcHRpb25zOiBbJ3VuLScsICdyZS0nLCAncHJlLScsICdkaXMtJ10sXG4gICAgc3VmZml4T3B0aW9uczogWyctZnVsJywgJy1sZXNzJywgJy1hYmxlJywgJy1seSddLFxuICAgIGhpbnQ6ICdQcmVmaXggXCJ1bi1cIiByZXZlcnNlcyBhbiBhY3Rpb24gKHRoZSBvcHBvc2l0ZSBvZiBsb2NraW5nKS4nLFxuICAgIGtub3duQ29tYm9zOiB7XG4gICAgICAnfCc6IHsgd29yZDogJ2xvY2snLCBtZWFuaW5nOiAndG8gZmFzdGVuIHNodXQgKHJvb3Qgd29yZCknIH0sXG4gICAgICAncmUtfCc6IHsgd29yZDogJ3JlbG9jaycsIG1lYW5pbmc6ICd0byBsb2NrIGFnYWluJyB9LFxuICAgICAgJ3wtYWJsZSc6IHsgd29yZDogJ2xvY2thYmxlJywgbWVhbmluZzogJ2FibGUgdG8gYmUgbG9ja2VkJyB9LFxuICAgICAgJ3VuLXwtYWJsZSc6IHsgd29yZDogJ3VubG9ja2FibGUnLCBtZWFuaW5nOiAnYWJsZSB0byBiZSB1bmxvY2tlZCcgfSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdtMDZfaGVscGZ1bCcsXG4gICAgbWlsZXN0b25lSWQ6IDAsXG4gICAgZ3JhZGVMYWJlbDogJ0cyJyxcbiAgICBicmllZjogJ2Z1bGwgb2YgaGVscCcsXG4gICAgcm9vdDogJ2hlbHAnLFxuICAgIHJvb3RNZWFuaW5nOiAnZ2l2ZSBhaWQnLFxuICAgIHRhcmdldFByZWZpeDogbnVsbCxcbiAgICB0YXJnZXRTdWZmaXg6ICctZnVsJyxcbiAgICB0YXJnZXRXb3JkOiAnaGVscGZ1bCcsXG4gICAgcHJlZml4T3B0aW9uczogWyd1bi0nLCAncmUtJywgJ3ByZS0nLCAnZGlzLSddLFxuICAgIHN1ZmZpeE9wdGlvbnM6IFsnLWZ1bCcsICctbGVzcycsICctbHknLCAnLW5lc3MnXSxcbiAgICBoaW50OiAnU3VmZml4IFwiLWZ1bFwiIG1lYW5zIFwiZnVsbCBvZlwiLiBMZWF2ZSB0aGUgcHJlZml4IGVtcHR5IScsXG4gICAga25vd25Db21ib3M6IHtcbiAgICAgICd8JzogeyB3b3JkOiAnaGVscCcsIG1lYW5pbmc6ICd0byBnaXZlIGFpZCAocm9vdCB3b3JkKScgfSxcbiAgICAgICd8LWxlc3MnOiB7IHdvcmQ6ICdoZWxwbGVzcycsIG1lYW5pbmc6ICd3aXRob3V0IGhlbHAnIH0sXG4gICAgICAndW4tfC1mdWwnOiB7IHdvcmQ6ICd1bmhlbHBmdWwnLCBtZWFuaW5nOiAnbm90IGhlbHBmdWwnIH0sXG4gICAgfSxcbiAgfSxcblxuICAvLyA9PT0gTUlMRVNUT05FIDE6IFNUUkFUT1NQSEVSRSAoRzMgXHUyMDE0IFByZWNpc2lvbiBBZmZpeGVzKSA9PT1cbiAge1xuICAgIGlkOiAnbTA3X3ByZXZpZXcnLFxuICAgIG1pbGVzdG9uZUlkOiAxLFxuICAgIGdyYWRlTGFiZWw6ICdHMycsXG4gICAgYnJpZWY6ICd0byBsb29rIGF0IGJlZm9yZScsXG4gICAgcm9vdDogJ3ZpZXcnLFxuICAgIHJvb3RNZWFuaW5nOiAnbG9vayBhdCBvciBzZWUnLFxuICAgIHRhcmdldFByZWZpeDogJ3ByZS0nLFxuICAgIHRhcmdldFN1ZmZpeDogbnVsbCxcbiAgICB0YXJnZXRXb3JkOiAncHJldmlldycsXG4gICAgcHJlZml4T3B0aW9uczogWydwcmUtJywgJ3JlLScsICd1bi0nLCAnZGlzLSddLFxuICAgIHN1ZmZpeE9wdGlvbnM6IFsnLWZ1bCcsICctbGVzcycsICctYWJsZScsICctbHknXSxcbiAgICBoaW50OiAnUHJlZml4IFwicHJlLVwiIG1lYW5zIFwiYmVmb3JlXCIuIE5vIHN1ZmZpeCBib29zdGVyIG5lZWRlZCEnLFxuICAgIGtub3duQ29tYm9zOiB7XG4gICAgICAnfCc6IHsgd29yZDogJ3ZpZXcnLCBtZWFuaW5nOiAndG8gbG9vayBhdCBvciBzZWUgKHJvb3Qgd29yZCknIH0sXG4gICAgICAncmUtfCc6IHsgd29yZDogJ3JldmlldycsIG1lYW5pbmc6ICd0byBsb29rIGF0IGFnYWluJyB9LFxuICAgICAgJ3wtYWJsZSc6IHsgd29yZDogJ3ZpZXdhYmxlJywgbWVhbmluZzogJ2FibGUgdG8gYmUgdmlld2VkJyB9LFxuICAgICAgJ3ByZS18LWFibGUnOiB7IHdvcmQ6ICdwcmV2aWV3YWJsZScsIG1lYW5pbmc6ICdhYmxlIHRvIGJlIHZpZXdlZCBiZWZvcmUnIH0sXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbTA4X2Rpc2FncmVlJyxcbiAgICBtaWxlc3RvbmVJZDogMSxcbiAgICBncmFkZUxhYmVsOiAnRzMnLFxuICAgIGJyaWVmOiAndG8gbm90IGFncmVlJyxcbiAgICByb290OiAnYWdyZWUnLFxuICAgIHJvb3RNZWFuaW5nOiAnc2hhcmUgdGhlIHNhbWUgdmlldycsXG4gICAgdGFyZ2V0UHJlZml4OiAnZGlzLScsXG4gICAgdGFyZ2V0U3VmZml4OiBudWxsLFxuICAgIHRhcmdldFdvcmQ6ICdkaXNhZ3JlZScsXG4gICAgcHJlZml4T3B0aW9uczogWydkaXMtJywgJ3VuLScsICdyZS0nLCAncHJlLSddLFxuICAgIHN1ZmZpeE9wdGlvbnM6IFsnLWFibGUnLCAnLWZ1bCcsICctbGVzcycsICctbHknXSxcbiAgICBoaW50OiAnUHJlZml4IFwiZGlzLVwiIG1lYW5zIFwibm90XCIgb3IgXCJvcHBvc2l0ZSBvZlwiLicsXG4gICAga25vd25Db21ib3M6IHtcbiAgICAgICd8JzogeyB3b3JkOiAnYWdyZWUnLCBtZWFuaW5nOiAndG8gc2hhcmUgdGhlIHNhbWUgdmlldyAocm9vdCB3b3JkKScgfSxcbiAgICAgICd8LWFibGUnOiB7IHdvcmQ6ICdhZ3JlZWFibGUnLCBtZWFuaW5nOiAncGxlYXNhbnQgb3Igd2lsbGluZyB0byBhZ3JlZScgfSxcbiAgICAgICdkaXMtfC1hYmxlJzogeyB3b3JkOiAnZGlzYWdyZWVhYmxlJywgbWVhbmluZzogJ3VucGxlYXNhbnQgb3Igbm90IGFncmVlYWJsZScgfSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdtMDlfcXVpY2tseScsXG4gICAgbWlsZXN0b25lSWQ6IDEsXG4gICAgZ3JhZGVMYWJlbDogJ0czJyxcbiAgICBicmllZjogJ2luIGEgcXVpY2sgd2F5JyxcbiAgICByb290OiAncXVpY2snLFxuICAgIHJvb3RNZWFuaW5nOiAnZmFzdCcsXG4gICAgdGFyZ2V0UHJlZml4OiBudWxsLFxuICAgIHRhcmdldFN1ZmZpeDogJy1seScsXG4gICAgdGFyZ2V0V29yZDogJ3F1aWNrbHknLFxuICAgIHByZWZpeE9wdGlvbnM6IFsndW4tJywgJ3JlLScsICdwcmUtJywgJ2Rpcy0nXSxcbiAgICBzdWZmaXhPcHRpb25zOiBbJy1seScsICctbmVzcycsICctZnVsJywgJy1sZXNzJ10sXG4gICAgaGludDogJ1N1ZmZpeCBcIi1seVwiIHR1cm5zIGEgd29yZCBpbnRvIFwiaW4gYSBfX18gd2F5XCIuJyxcbiAgICBrbm93bkNvbWJvczoge1xuICAgICAgJ3wnOiB7IHdvcmQ6ICdxdWljaycsIG1lYW5pbmc6ICdmYXN0IChyb290IHdvcmQpJyB9LFxuICAgICAgJ3wtbmVzcyc6IHsgd29yZDogJ3F1aWNrbmVzcycsIG1lYW5pbmc6ICd0aGUgc3RhdGUgb2YgYmVpbmcgcXVpY2snIH0sXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbTEwX2tpbmRuZXNzJyxcbiAgICBtaWxlc3RvbmVJZDogMSxcbiAgICBncmFkZUxhYmVsOiAnRzMnLFxuICAgIGJyaWVmOiAndGhlIHN0YXRlIG9mIGJlaW5nIGtpbmQnLFxuICAgIHJvb3Q6ICdraW5kJyxcbiAgICByb290TWVhbmluZzogJ2dlbnRsZSBhbmQgY2FyaW5nJyxcbiAgICB0YXJnZXRQcmVmaXg6IG51bGwsXG4gICAgdGFyZ2V0U3VmZml4OiAnLW5lc3MnLFxuICAgIHRhcmdldFdvcmQ6ICdraW5kbmVzcycsXG4gICAgcHJlZml4T3B0aW9uczogWyd1bi0nLCAncmUtJywgJ3ByZS0nLCAnZGlzLSddLFxuICAgIHN1ZmZpeE9wdGlvbnM6IFsnLW5lc3MnLCAnLWx5JywgJy1mdWwnLCAnLWxlc3MnXSxcbiAgICBoaW50OiAnU3VmZml4IFwiLW5lc3NcIiBtZWFucyBcInRoZSBzdGF0ZSBvZiBiZWluZ1wiLicsXG4gICAga25vd25Db21ib3M6IHtcbiAgICAgICd8JzogeyB3b3JkOiAna2luZCcsIG1lYW5pbmc6ICdnZW50bGUgYW5kIGNhcmluZyAocm9vdCB3b3JkKScgfSxcbiAgICAgICd8LWx5JzogeyB3b3JkOiAna2luZGx5JywgbWVhbmluZzogJ2luIGEga2luZCB3YXknIH0sXG4gICAgICAndW4tfCc6IHsgd29yZDogJ3Vua2luZCcsIG1lYW5pbmc6ICdub3Qga2luZCcgfSxcbiAgICAgICd1bi18LW5lc3MnOiB7IHdvcmQ6ICd1bmtpbmRuZXNzJywgbWVhbmluZzogJ3RoZSBzdGF0ZSBvZiBub3QgYmVpbmcga2luZCcgfSxcbiAgICAgICd1bi18LWx5JzogeyB3b3JkOiAndW5raW5kbHknLCBtZWFuaW5nOiAnaW4gYSBub3Qga2luZCB3YXknIH0sXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbTExX3ByZWhlYXQnLFxuICAgIG1pbGVzdG9uZUlkOiAxLFxuICAgIGdyYWRlTGFiZWw6ICdHMycsXG4gICAgYnJpZWY6ICd0byB3YXJtIHVwIGJlZm9yZWhhbmQnLFxuICAgIHJvb3Q6ICdoZWF0JyxcbiAgICByb290TWVhbmluZzogJ21ha2Ugd2FybScsXG4gICAgdGFyZ2V0UHJlZml4OiAncHJlLScsXG4gICAgdGFyZ2V0U3VmZml4OiBudWxsLFxuICAgIHRhcmdldFdvcmQ6ICdwcmVoZWF0JyxcbiAgICBwcmVmaXhPcHRpb25zOiBbJ3ByZS0nLCAncmUtJywgJ3VuLScsICdkaXMtJ10sXG4gICAgc3VmZml4T3B0aW9uczogWyctZnVsJywgJy1sZXNzJywgJy1seScsICctbmVzcyddLFxuICAgIGhpbnQ6ICdQcmVmaXggXCJwcmUtXCIgbWVhbnMgXCJiZWZvcmVcIiAod2FybSB1cCBiZWZvcmUgY29va2luZykuJyxcbiAgICBrbm93bkNvbWJvczoge1xuICAgICAgJ3wnOiB7IHdvcmQ6ICdoZWF0JywgbWVhbmluZzogJ3RvIG1ha2Ugd2FybSAocm9vdCB3b3JkKScgfSxcbiAgICAgICdyZS18JzogeyB3b3JkOiAncmVoZWF0JywgbWVhbmluZzogJ3RvIHdhcm0gdXAgYWdhaW4nIH0sXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbTEyX2hvcGVsZXNzJyxcbiAgICBtaWxlc3RvbmVJZDogMSxcbiAgICBncmFkZUxhYmVsOiAnRzMnLFxuICAgIGJyaWVmOiAnd2l0aG91dCBhbnkgaG9wZScsXG4gICAgcm9vdDogJ2hvcGUnLFxuICAgIHJvb3RNZWFuaW5nOiAnd2lzaCBmb3IgZ29vZCcsXG4gICAgdGFyZ2V0UHJlZml4OiBudWxsLFxuICAgIHRhcmdldFN1ZmZpeDogJy1sZXNzJyxcbiAgICB0YXJnZXRXb3JkOiAnaG9wZWxlc3MnLFxuICAgIHByZWZpeE9wdGlvbnM6IFsndW4tJywgJ3JlLScsICdwcmUtJywgJ2Rpcy0nXSxcbiAgICBzdWZmaXhPcHRpb25zOiBbJy1sZXNzJywgJy1mdWwnLCAnLWx5JywgJy1uZXNzJ10sXG4gICAgaGludDogJ1N1ZmZpeCBcIi1sZXNzXCIgbWVhbnMgXCJ3aXRob3V0XCIuIE5vIHByZWZpeCBub3NlY29uZSBuZWVkZWQhJyxcbiAgICBrbm93bkNvbWJvczoge1xuICAgICAgJ3wnOiB7IHdvcmQ6ICdob3BlJywgbWVhbmluZzogJ2Egd2lzaCBmb3IgZ29vZCAocm9vdCB3b3JkKScgfSxcbiAgICAgICd8LWZ1bCc6IHsgd29yZDogJ2hvcGVmdWwnLCBtZWFuaW5nOiAnZnVsbCBvZiBob3BlJyB9LFxuICAgIH0sXG4gIH0sXG5cbiAgLy8gPT09IE1JTEVTVE9ORSAyOiBMVU5BUiBUUkFOU0ZFUiAoRzQgXHUyMDE0IER1YWwtU3RhZ2UgU3RhZ2luZykgPT09XG4gIHtcbiAgICBpZDogJ20xM19pbnZpc2libGUnLFxuICAgIG1pbGVzdG9uZUlkOiAyLFxuICAgIGdyYWRlTGFiZWw6ICdHNCcsXG4gICAgYnJpZWY6ICdub3QgYWJsZSB0byBiZSBzZWVuJyxcbiAgICByb290OiAndmlzJyxcbiAgICByb290TWVhbmluZzogJ3RvIHNlZScsXG4gICAgdGFyZ2V0UHJlZml4OiAnaW4tJyxcbiAgICB0YXJnZXRTdWZmaXg6ICctaWJsZScsXG4gICAgdGFyZ2V0V29yZDogJ2ludmlzaWJsZScsXG4gICAgcHJlZml4T3B0aW9uczogWydpbi0nLCAncmUtJywgJ3ByZS0nLCAnZGlzLSddLFxuICAgIHN1ZmZpeE9wdGlvbnM6IFsnLWlibGUnLCAnLWZ1bCcsICctbGVzcycsICctbmVzcyddLFxuICAgIGhpbnQ6ICdCb2x0IEJPVEggc3RhZ2VzOiBcImluLVwiIChub3QpICsgXCJ2aXNcIiAoc2VlKSArIFwiLWlibGVcIiAoYWJsZSB0byBiZSkuJyxcbiAgICBrbm93bkNvbWJvczoge1xuICAgICAgJ3wnOiB7IHdvcmQ6ICd2aXMnLCBtZWFuaW5nOiAnTGF0aW4gcm9vdCBtZWFuaW5nIFwic2VlXCIgKG5lZWRzIGFmZml4ZXMhKScgfSxcbiAgICAgICd8LWlibGUnOiB7IHdvcmQ6ICd2aXNpYmxlJywgbWVhbmluZzogJ2FibGUgdG8gYmUgc2VlbicgfSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdtMTRfdW5icmVha2FibGUnLFxuICAgIG1pbGVzdG9uZUlkOiAyLFxuICAgIGdyYWRlTGFiZWw6ICdHNCcsXG4gICAgYnJpZWY6ICdub3QgYWJsZSB0byBiZSBicm9rZW4nLFxuICAgIHJvb3Q6ICdicmVhaycsXG4gICAgcm9vdE1lYW5pbmc6ICdzbmFwIG9yIHNoYXR0ZXInLFxuICAgIHRhcmdldFByZWZpeDogJ3VuLScsXG4gICAgdGFyZ2V0U3VmZml4OiAnLWFibGUnLFxuICAgIHRhcmdldFdvcmQ6ICd1bmJyZWFrYWJsZScsXG4gICAgcHJlZml4T3B0aW9uczogWyd1bi0nLCAncmUtJywgJ3ByZS0nLCAnZGlzLSddLFxuICAgIHN1ZmZpeE9wdGlvbnM6IFsnLWFibGUnLCAnLWZ1bCcsICctbGVzcycsICctbHknXSxcbiAgICBoaW50OiAnQ29tYmluZSBcInVuLVwiIChub3QpICsgXCJicmVha1wiICsgXCItYWJsZVwiIChhYmxlIHRvIGJlKS4nLFxuICAgIGtub3duQ29tYm9zOiB7XG4gICAgICAnfCc6IHsgd29yZDogJ2JyZWFrJywgbWVhbmluZzogJ3RvIHNuYXAgb3Igc2hhdHRlciAocm9vdCB3b3JkKScgfSxcbiAgICAgICd8LWFibGUnOiB7IHdvcmQ6ICdicmVha2FibGUnLCBtZWFuaW5nOiAnYWJsZSB0byBiZSBicm9rZW4nIH0sXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbTE1X3JlcGxheWFibGUnLFxuICAgIG1pbGVzdG9uZUlkOiAyLFxuICAgIGdyYWRlTGFiZWw6ICdHNCcsXG4gICAgYnJpZWY6ICdhYmxlIHRvIGJlIHBsYXllZCBhZ2FpbicsXG4gICAgcm9vdDogJ3BsYXknLFxuICAgIHJvb3RNZWFuaW5nOiAncnVuIG9yIHBsYXknLFxuICAgIHRhcmdldFByZWZpeDogJ3JlLScsXG4gICAgdGFyZ2V0U3VmZml4OiAnLWFibGUnLFxuICAgIHRhcmdldFdvcmQ6ICdyZXBsYXlhYmxlJyxcbiAgICBwcmVmaXhPcHRpb25zOiBbJ3JlLScsICd1bi0nLCAncHJlLScsICdkaXMtJ10sXG4gICAgc3VmZml4T3B0aW9uczogWyctYWJsZScsICctZnVsJywgJy1sZXNzJywgJy1seSddLFxuICAgIGhpbnQ6ICdDb21iaW5lIFwicmUtXCIgKGFnYWluKSArIFwicGxheVwiICsgXCItYWJsZVwiIChhYmxlIHRvIGJlKS4nLFxuICAgIGtub3duQ29tYm9zOiB7XG4gICAgICAnfCc6IHsgd29yZDogJ3BsYXknLCBtZWFuaW5nOiAndG8gcnVuIG9yIHBsYXkgKHJvb3Qgd29yZCknIH0sXG4gICAgICAncmUtfCc6IHsgd29yZDogJ3JlcGxheScsIG1lYW5pbmc6ICd0byBwbGF5IGFnYWluJyB9LFxuICAgICAgJ3wtYWJsZSc6IHsgd29yZDogJ3BsYXlhYmxlJywgbWVhbmluZzogJ2FibGUgdG8gYmUgcGxheWVkJyB9LFxuICAgICAgJ3wtZnVsJzogeyB3b3JkOiAncGxheWZ1bCcsIG1lYW5pbmc6ICdmdWxsIG9mIHBsYXkgYW5kIGZ1bicgfSxcbiAgICAgICd1bi18LWFibGUnOiB7IHdvcmQ6ICd1bnBsYXlhYmxlJywgbWVhbmluZzogJ25vdCBhYmxlIHRvIGJlIHBsYXllZCcgfSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdtMTZfZGlzcmVzcGVjdGZ1bCcsXG4gICAgbWlsZXN0b25lSWQ6IDIsXG4gICAgZ3JhZGVMYWJlbDogJ0c0JyxcbiAgICBicmllZjogJ25vdCBzaG93aW5nIHJlc3BlY3QnLFxuICAgIHJvb3Q6ICdyZXNwZWN0JyxcbiAgICByb290TWVhbmluZzogJ3BvbGl0ZSByZWdhcmQnLFxuICAgIHRhcmdldFByZWZpeDogJ2Rpcy0nLFxuICAgIHRhcmdldFN1ZmZpeDogJy1mdWwnLFxuICAgIHRhcmdldFdvcmQ6ICdkaXNyZXNwZWN0ZnVsJyxcbiAgICBwcmVmaXhPcHRpb25zOiBbJ2Rpcy0nLCAncmUtJywgJ3ByZS0nLCAnaW4tJ10sXG4gICAgc3VmZml4T3B0aW9uczogWyctZnVsJywgJy1sZXNzJywgJy1seScsICctbmVzcyddLFxuICAgIGhpbnQ6ICdVc2UgXCJkaXMtXCIgKG9wcG9zaXRlIG9mKSArIFwicmVzcGVjdFwiICsgXCItZnVsXCIgKHNob3dpbmcvZnVsbCBvZikuJyxcbiAgICBrbm93bkNvbWJvczoge1xuICAgICAgJ3wnOiB7IHdvcmQ6ICdyZXNwZWN0JywgbWVhbmluZzogJ3BvbGl0ZSByZWdhcmQgKHJvb3Qgd29yZCknIH0sXG4gICAgICAnZGlzLXwnOiB7IHdvcmQ6ICdkaXNyZXNwZWN0JywgbWVhbmluZzogJ2xhY2sgb2YgcmVzcGVjdCAobm91bi92ZXJiKScgfSxcbiAgICAgICd8LWZ1bCc6IHsgd29yZDogJ3Jlc3BlY3RmdWwnLCBtZWFuaW5nOiAnZnVsbCBvZiByZXNwZWN0JyB9LFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ20xN191bmtpbmRuZXNzJyxcbiAgICBtaWxlc3RvbmVJZDogMixcbiAgICBncmFkZUxhYmVsOiAnRzQnLFxuICAgIGJyaWVmOiAndGhlIHN0YXRlIG9mIG5vdCBiZWluZyBraW5kJyxcbiAgICByb290OiAna2luZCcsXG4gICAgcm9vdE1lYW5pbmc6ICdnZW50bGUgYW5kIGNhcmluZycsXG4gICAgdGFyZ2V0UHJlZml4OiAndW4tJyxcbiAgICB0YXJnZXRTdWZmaXg6ICctbmVzcycsXG4gICAgdGFyZ2V0V29yZDogJ3Vua2luZG5lc3MnLFxuICAgIHByZWZpeE9wdGlvbnM6IFsndW4tJywgJ2Rpcy0nLCAncmUtJywgJ3ByZS0nXSxcbiAgICBzdWZmaXhPcHRpb25zOiBbJy1uZXNzJywgJy1seScsICctZnVsJywgJy1sZXNzJ10sXG4gICAgaGludDogJ0NvbWJpbmUgXCJ1bi1cIiAobm90KSArIFwia2luZFwiICsgXCItbmVzc1wiIChzdGF0ZSBvZiBiZWluZykuJyxcbiAgICBrbm93bkNvbWJvczoge1xuICAgICAgJ3wnOiB7IHdvcmQ6ICdraW5kJywgbWVhbmluZzogJ2dlbnRsZSBhbmQgY2FyaW5nIChyb290IHdvcmQpJyB9LFxuICAgICAgJ3VuLXwnOiB7IHdvcmQ6ICd1bmtpbmQnLCBtZWFuaW5nOiAnbm90IGtpbmQnIH0sXG4gICAgICAnfC1uZXNzJzogeyB3b3JkOiAna2luZG5lc3MnLCBtZWFuaW5nOiAndGhlIHN0YXRlIG9mIGJlaW5nIGtpbmQnIH0sXG4gICAgICAnfC1seSc6IHsgd29yZDogJ2tpbmRseScsIG1lYW5pbmc6ICdpbiBhIGtpbmQgd2F5JyB9LFxuICAgICAgJ3VuLXwtbHknOiB7IHdvcmQ6ICd1bmtpbmRseScsIG1lYW5pbmc6ICdpbiBhIG5vdCBraW5kIHdheScgfSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdtMThfaW1wb2xpdGVseScsXG4gICAgbWlsZXN0b25lSWQ6IDIsXG4gICAgZ3JhZGVMYWJlbDogJ0c0JyxcbiAgICBicmllZjogJ2luIGEgbm90IHBvbGl0ZSB3YXknLFxuICAgIHJvb3Q6ICdwb2xpdGUnLFxuICAgIHJvb3RNZWFuaW5nOiAnY291cnRlb3VzJyxcbiAgICB0YXJnZXRQcmVmaXg6ICdpbS0nLFxuICAgIHRhcmdldFN1ZmZpeDogJy1seScsXG4gICAgdGFyZ2V0V29yZDogJ2ltcG9saXRlbHknLFxuICAgIHByZWZpeE9wdGlvbnM6IFsnaW0tJywgJ3JlLScsICdwcmUtJywgJ2Rpcy0nXSxcbiAgICBzdWZmaXhPcHRpb25zOiBbJy1seScsICctbmVzcycsICctZnVsJywgJy1sZXNzJ10sXG4gICAgaGludDogJ1VzZSBcImltLVwiIChub3QsIHVzZWQgYmVmb3JlIHApICsgXCJwb2xpdGVcIiArIFwiLWx5XCIgKGluIGEgX19fIHdheSkuJyxcbiAgICBrbm93bkNvbWJvczoge1xuICAgICAgJ3wnOiB7IHdvcmQ6ICdwb2xpdGUnLCBtZWFuaW5nOiAnY291cnRlb3VzIChyb290IHdvcmQpJyB9LFxuICAgICAgJ2ltLXwnOiB7IHdvcmQ6ICdpbXBvbGl0ZScsIG1lYW5pbmc6ICdub3QgcG9saXRlJyB9LFxuICAgICAgJ3wtbHknOiB7IHdvcmQ6ICdwb2xpdGVseScsIG1lYW5pbmc6ICdpbiBhIHBvbGl0ZSB3YXknIH0sXG4gICAgICAnfC1uZXNzJzogeyB3b3JkOiAncG9saXRlbmVzcycsIG1lYW5pbmc6ICd0aGUgc3RhdGUgb2YgYmVpbmcgcG9saXRlJyB9LFxuICAgICAgJ2ltLXwtbmVzcyc6IHsgd29yZDogJ2ltcG9saXRlbmVzcycsIG1lYW5pbmc6ICd0aGUgc3RhdGUgb2YgYmVpbmcgbm90IHBvbGl0ZScgfSxcbiAgICB9LFxuICB9LFxuXG4gIC8vID09PSBNSUxFU1RPTkUgMzogREVFUCBTUEFDRSAoRzUgXHUyMDE0IE1hc3RlciBMaW5ndWlzdGljIEZvcmdlKSA9PT1cbiAge1xuICAgIGlkOiAnbTE5X3JldXNhYmxlJyxcbiAgICBtaWxlc3RvbmVJZDogMyxcbiAgICBncmFkZUxhYmVsOiAnRzUnLFxuICAgIGJyaWVmOiAnYWJsZSB0byBiZSB1c2VkIGFnYWluJyxcbiAgICByb290OiAndXNlJyxcbiAgICByb290TWVhbmluZzogJ3B1dCB0byB3b3JrJyxcbiAgICB0YXJnZXRQcmVmaXg6ICdyZS0nLFxuICAgIHRhcmdldFN1ZmZpeDogJy1hYmxlJyxcbiAgICB0YXJnZXRXb3JkOiAncmV1c2FibGUnLFxuICAgIHByZWZpeE9wdGlvbnM6IFsncmUtJywgJ3VuLScsICdwcmUtJywgJ2Rpcy0nXSxcbiAgICBzdWZmaXhPcHRpb25zOiBbJy1hYmxlJywgJy1mdWwnLCAnLWxlc3MnLCAnLW5lc3MnXSxcbiAgICBoaW50OiAnQ29tYmluZSBcInJlLVwiIChhZ2FpbikgKyBcInVzZVwiICsgXCItYWJsZVwiIChhYmxlIHRvIGJlKS4nLFxuICAgIGtub3duQ29tYm9zOiB7XG4gICAgICAnfCc6IHsgd29yZDogJ3VzZScsIG1lYW5pbmc6ICd0byBwdXQgdG8gd29yayAocm9vdCB3b3JkKScgfSxcbiAgICAgICdyZS18JzogeyB3b3JkOiAncmV1c2UnLCBtZWFuaW5nOiAndG8gdXNlIGFnYWluJyB9LFxuICAgICAgJ3wtYWJsZSc6IHsgd29yZDogJ3VzYWJsZScsIG1lYW5pbmc6ICdhYmxlIHRvIGJlIHVzZWQnIH0sXG4gICAgICAnfC1mdWwnOiB7IHdvcmQ6ICd1c2VmdWwnLCBtZWFuaW5nOiAnZnVsbCBvZiB1c2UgLyBoZWxwZnVsJyB9LFxuICAgICAgJ3wtbGVzcyc6IHsgd29yZDogJ3VzZWxlc3MnLCBtZWFuaW5nOiAnd2l0aG91dCB1c2UnIH0sXG4gICAgICAndW4tfC1hYmxlJzogeyB3b3JkOiAndW51c2FibGUnLCBtZWFuaW5nOiAnbm90IGFibGUgdG8gYmUgdXNlZCcgfSxcbiAgICB9LFxuICB9LFxuICB7XG4gICAgaWQ6ICdtMjBfaW5jb3JyZWN0bHknLFxuICAgIG1pbGVzdG9uZUlkOiAzLFxuICAgIGdyYWRlTGFiZWw6ICdHNScsXG4gICAgYnJpZWY6ICdpbiBhIHdheSB0aGF0IGlzIG5vdCByaWdodCcsXG4gICAgcm9vdDogJ2NvcnJlY3QnLFxuICAgIHJvb3RNZWFuaW5nOiAncmlnaHQgb3IgYWNjdXJhdGUnLFxuICAgIHRhcmdldFByZWZpeDogJ2luLScsXG4gICAgdGFyZ2V0U3VmZml4OiAnLWx5JyxcbiAgICB0YXJnZXRXb3JkOiAnaW5jb3JyZWN0bHknLFxuICAgIHByZWZpeE9wdGlvbnM6IFsnaW4tJywgJ3JlLScsICdwcmUtJywgJ2Rpcy0nXSxcbiAgICBzdWZmaXhPcHRpb25zOiBbJy1seScsICctbmVzcycsICctYWJsZScsICctbGVzcyddLFxuICAgIGhpbnQ6ICdDb21iaW5lIFwiaW4tXCIgKG5vdCkgKyBcImNvcnJlY3RcIiArIFwiLWx5XCIgKGluIGEgX19fIHdheSkuJyxcbiAgICBrbm93bkNvbWJvczoge1xuICAgICAgJ3wnOiB7IHdvcmQ6ICdjb3JyZWN0JywgbWVhbmluZzogJ3JpZ2h0IG9yIGFjY3VyYXRlIChyb290IHdvcmQpJyB9LFxuICAgICAgJ2luLXwnOiB7IHdvcmQ6ICdpbmNvcnJlY3QnLCBtZWFuaW5nOiAnbm90IHJpZ2h0JyB9LFxuICAgICAgJ3wtbHknOiB7IHdvcmQ6ICdjb3JyZWN0bHknLCBtZWFuaW5nOiAnaW4gYSByaWdodCB3YXknIH0sXG4gICAgICAnfC1uZXNzJzogeyB3b3JkOiAnY29ycmVjdG5lc3MnLCBtZWFuaW5nOiAndGhlIHN0YXRlIG9mIGJlaW5nIHJpZ2h0JyB9LFxuICAgICAgJ3wtYWJsZSc6IHsgd29yZDogJ2NvcnJlY3RhYmxlJywgbWVhbmluZzogJ2FibGUgdG8gYmUgZml4ZWQnIH0sXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbTIxX3ByZWRpY3RhYmxlJyxcbiAgICBtaWxlc3RvbmVJZDogMyxcbiAgICBncmFkZUxhYmVsOiAnRzUnLFxuICAgIGJyaWVmOiAnYWJsZSB0byBiZSB0b2xkIGJlZm9yZWhhbmQnLFxuICAgIHJvb3Q6ICdkaWN0JyxcbiAgICByb290TWVhbmluZzogJ3RvIHNheSBvciB0ZWxsJyxcbiAgICB0YXJnZXRQcmVmaXg6ICdwcmUtJyxcbiAgICB0YXJnZXRTdWZmaXg6ICctYWJsZScsXG4gICAgdGFyZ2V0V29yZDogJ3ByZWRpY3RhYmxlJyxcbiAgICBwcmVmaXhPcHRpb25zOiBbJ3ByZS0nLCAncmUtJywgJ3VuLScsICdpbi0nXSxcbiAgICBzdWZmaXhPcHRpb25zOiBbJy1hYmxlJywgJy1mdWwnLCAnLWxlc3MnLCAnLW5lc3MnXSxcbiAgICBoaW50OiAnQ29tYmluZSBcInByZS1cIiAoYmVmb3JlKSArIFwiZGljdFwiICh0ZWxsKSArIFwiLWFibGVcIiAoYWJsZSB0byBiZSkuJyxcbiAgICBrbm93bkNvbWJvczoge1xuICAgICAgJ3wnOiB7IHdvcmQ6ICdkaWN0JywgbWVhbmluZzogJ0xhdGluIHJvb3QgbWVhbmluZyBcInRlbGxcIiAobmVlZHMgYWZmaXhlcyEpJyB9LFxuICAgICAgJ3ByZS18JzogeyB3b3JkOiAncHJlZGljdCcsIG1lYW5pbmc6ICd0byB0ZWxsIGJlZm9yZWhhbmQnIH0sXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbTIyX3VuY29tZm9ydGFibGUnLFxuICAgIG1pbGVzdG9uZUlkOiAzLFxuICAgIGdyYWRlTGFiZWw6ICdHNScsXG4gICAgYnJpZWY6ICdub3QgZmVlbGluZyBhdCBlYXNlJyxcbiAgICByb290OiAnY29tZm9ydCcsXG4gICAgcm9vdE1lYW5pbmc6ICdlYXNlIGFuZCBjb3ppbmVzcycsXG4gICAgdGFyZ2V0UHJlZml4OiAndW4tJyxcbiAgICB0YXJnZXRTdWZmaXg6ICctYWJsZScsXG4gICAgdGFyZ2V0V29yZDogJ3VuY29tZm9ydGFibGUnLFxuICAgIHByZWZpeE9wdGlvbnM6IFsndW4tJywgJ3JlLScsICdwcmUtJywgJ2luLSddLFxuICAgIHN1ZmZpeE9wdGlvbnM6IFsnLWFibGUnLCAnLWZ1bCcsICctbGVzcycsICctbHknXSxcbiAgICBoaW50OiAnQ29tYmluZSBcInVuLVwiIChub3QpICsgXCJjb21mb3J0XCIgKyBcIi1hYmxlXCIgKGdpdmluZy9mZWVsaW5nKS4nLFxuICAgIGtub3duQ29tYm9zOiB7XG4gICAgICAnfCc6IHsgd29yZDogJ2NvbWZvcnQnLCBtZWFuaW5nOiAnZWFzZSBhbmQgY296aW5lc3MgKHJvb3Qgd29yZCknIH0sXG4gICAgICAnfC1hYmxlJzogeyB3b3JkOiAnY29tZm9ydGFibGUnLCBtZWFuaW5nOiAnZmVlbGluZyBhdCBlYXNlJyB9LFxuICAgICAgJ2Rpcy18JzogeyB3b3JkOiAnZGlzY29tZm9ydCcsIG1lYW5pbmc6ICdsYWNrIG9mIGNvbWZvcnQnIH0sXG4gICAgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAnbTIzX2ltcGFzc2FibGUnLFxuICAgIG1pbGVzdG9uZUlkOiAzLFxuICAgIGdyYWRlTGFiZWw6ICdHNScsXG4gICAgYnJpZWY6ICdub3QgYWJsZSB0byBiZSBjcm9zc2VkJyxcbiAgICByb290OiAncGFzcycsXG4gICAgcm9vdE1lYW5pbmc6ICdnbyBhY3Jvc3Mgb3IgdGhyb3VnaCcsXG4gICAgdGFyZ2V0UHJlZml4OiAnaW0tJyxcbiAgICB0YXJnZXRTdWZmaXg6ICctYWJsZScsXG4gICAgdGFyZ2V0V29yZDogJ2ltcGFzc2FibGUnLFxuICAgIHByZWZpeE9wdGlvbnM6IFsnaW0tJywgJ3JlLScsICdwcmUtJywgJ2Rpcy0nXSxcbiAgICBzdWZmaXhPcHRpb25zOiBbJy1hYmxlJywgJy1mdWwnLCAnLWxlc3MnLCAnLW5lc3MnXSxcbiAgICBoaW50OiAnQ29tYmluZSBcImltLVwiIChub3QsIGJlZm9yZSBwKSArIFwicGFzc1wiICsgXCItYWJsZVwiIChhYmxlIHRvIGJlKS4nLFxuICAgIGtub3duQ29tYm9zOiB7XG4gICAgICAnfCc6IHsgd29yZDogJ3Bhc3MnLCBtZWFuaW5nOiAndG8gZ28gYWNyb3NzIChyb290IHdvcmQpJyB9LFxuICAgICAgJ3wtYWJsZSc6IHsgd29yZDogJ3Bhc3NhYmxlJywgbWVhbmluZzogJ2FibGUgdG8gYmUgY3Jvc3NlZCcgfSxcbiAgICAgICdyZS18JzogeyB3b3JkOiAncmVwYXNzJywgbWVhbmluZzogJ3RvIGNyb3NzIGFnYWluJyB9LFxuICAgIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ20yNF9kaXNob25lc3RseScsXG4gICAgbWlsZXN0b25lSWQ6IDMsXG4gICAgZ3JhZGVMYWJlbDogJ0c1JyxcbiAgICBicmllZjogJ2luIGEgd2F5IHRoYXQgaXMgbm90IHRydXRoZnVsJyxcbiAgICByb290OiAnaG9uZXN0JyxcbiAgICByb290TWVhbmluZzogJ3RydXRoZnVsJyxcbiAgICB0YXJnZXRQcmVmaXg6ICdkaXMtJyxcbiAgICB0YXJnZXRTdWZmaXg6ICctbHknLFxuICAgIHRhcmdldFdvcmQ6ICdkaXNob25lc3RseScsXG4gICAgcHJlZml4T3B0aW9uczogWydkaXMtJywgJ3JlLScsICdwcmUtJywgJ2ltLSddLFxuICAgIHN1ZmZpeE9wdGlvbnM6IFsnLWx5JywgJy1uZXNzJywgJy1mdWwnLCAnLWxlc3MnXSxcbiAgICBoaW50OiAnQ29tYmluZSBcImRpcy1cIiAobm90KSArIFwiaG9uZXN0XCIgKyBcIi1seVwiIChpbiBhIF9fXyB3YXkpLicsXG4gICAga25vd25Db21ib3M6IHtcbiAgICAgICd8JzogeyB3b3JkOiAnaG9uZXN0JywgbWVhbmluZzogJ3RydXRoZnVsIChyb290IHdvcmQpJyB9LFxuICAgICAgJ2Rpcy18JzogeyB3b3JkOiAnZGlzaG9uZXN0JywgbWVhbmluZzogJ25vdCB0cnV0aGZ1bCcgfSxcbiAgICAgICd8LWx5JzogeyB3b3JkOiAnaG9uZXN0bHknLCBtZWFuaW5nOiAnaW4gYSB0cnV0aGZ1bCB3YXknIH0sXG4gICAgfSxcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRNaWxlc3RvbmVGb3JMYXVuY2hlcyhsYXVuY2hlczogbnVtYmVyKTogT3JiaXRNaWxlc3RvbmUge1xuICBsZXQgYWN0aXZlID0gT1JCSVRfTUlMRVNUT05FU1swXTtcbiAgZm9yIChjb25zdCBtIG9mIE9SQklUX01JTEVTVE9ORVMpIHtcbiAgICBpZiAobGF1bmNoZXMgPj0gbS5taW5MYXVuY2hlcykge1xuICAgICAgYWN0aXZlID0gbTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIGFjdGl2ZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbWJpbmVTcGVsbGluZyhwcmVmaXg6IHN0cmluZyB8IG51bGwsIHJvb3Q6IHN0cmluZywgc3VmZml4OiBzdHJpbmcgfCBudWxsKTogc3RyaW5nIHtcbiAgY29uc3QgcHJlID0gcHJlZml4ID8gcHJlZml4LnJlcGxhY2UoLy0kLywgJycpIDogJyc7XG4gIGNvbnN0IHN1ZiA9IHN1ZmZpeCA/IHN1ZmZpeC5yZXBsYWNlKC9eLS8sICcnKSA6ICcnO1xuICBsZXQgYmFzZSA9IHJvb3Q7XG5cbiAgLy8gSGFuZGxlIHN0YW5kYXJkIEVuZ2xpc2ggc3BlbGxpbmcgYWRqdXN0bWVudHMgY2xlYW5seVxuICBpZiAoc3VmKSB7XG4gICAgaWYgKGJhc2UuZW5kc1dpdGgoJ3knKSAmJiAhL1thZWlvdV15JC8udGVzdChiYXNlKSAmJiAoc3VmID09PSAnbHknIHx8IHN1ZiA9PT0gJ25lc3MnIHx8IHN1ZiA9PT0gJ2Z1bCcpKSB7XG4gICAgICBiYXNlID0gYmFzZS5zbGljZSgwLCAtMSkgKyAnaSc7XG4gICAgfSBlbHNlIGlmIChiYXNlLmVuZHNXaXRoKCdlJykgJiYgKHN1ZiA9PT0gJ2FibGUnIHx8IHN1ZiA9PT0gJ2libGUnKSAmJiAhYmFzZS5lbmRzV2l0aCgnZWUnKSkge1xuICAgICAgYmFzZSA9IGJhc2Uuc2xpY2UoMCwgLTEpO1xuICAgIH1cbiAgfVxuICByZXR1cm4gYCR7cHJlfSR7YmFzZX0ke3N1Zn1gO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZXZhbHVhdGVBc3NlbWJseShcbiAgbWlzc2lvbjogTWlzc2lvbkJyaWVmLFxuICBwcmVmaXg6IHN0cmluZyB8IG51bGwsXG4gIHN1ZmZpeDogc3RyaW5nIHwgbnVsbCxcbik6IEFzc2VtYmx5RXZhbHVhdGlvbiB7XG4gIGNvbnN0IHBhcnRzOiBzdHJpbmdbXSA9IFtdO1xuICBpZiAocHJlZml4KSBwYXJ0cy5wdXNoKHByZWZpeCk7XG4gIHBhcnRzLnB1c2gobWlzc2lvbi5yb290KTtcbiAgaWYgKHN1ZmZpeCkgcGFydHMucHVzaChzdWZmaXgpO1xuICBjb25zdCBmb3JtdWxhID0gcGFydHMuam9pbignICsgJyk7XG5cbiAgY29uc3QgaXNFeGFjdE1hdGNoID0gcHJlZml4ID09PSBtaXNzaW9uLnRhcmdldFByZWZpeCAmJiBzdWZmaXggPT09IG1pc3Npb24udGFyZ2V0U3VmZml4O1xuICBpZiAoaXNFeGFjdE1hdGNoKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIGZvcm11bGEsXG4gICAgICBhc3NlbWJsZWRXb3JkOiBtaXNzaW9uLnRhcmdldFdvcmQsXG4gICAgICBsaXZlTWVhbmluZzogbWlzc2lvbi5icmllZixcbiAgICAgIGlzVmFsaWRXb3JkOiB0cnVlLFxuICAgICAgaXNFeGFjdE1hdGNoOiB0cnVlLFxuICAgICAgc3RhdHVzOiAnbWF0Y2gnLFxuICAgIH07XG4gIH1cblxuICBjb25zdCBrZXkgPSBgJHtwcmVmaXggPz8gJyd9fCR7c3VmZml4ID8/ICcnfWA7XG4gIGNvbnN0IGtub3duID0gbWlzc2lvbi5rbm93bkNvbWJvcz8uW2tleV07XG4gIGlmIChrbm93bikge1xuICAgIHJldHVybiB7XG4gICAgICBmb3JtdWxhLFxuICAgICAgYXNzZW1ibGVkV29yZDoga25vd24ud29yZCxcbiAgICAgIGxpdmVNZWFuaW5nOiBrbm93bi5tZWFuaW5nLFxuICAgICAgaXNWYWxpZFdvcmQ6IHRydWUsXG4gICAgICBpc0V4YWN0TWF0Y2g6IGZhbHNlLFxuICAgICAgc3RhdHVzOiAhcHJlZml4ICYmICFzdWZmaXggPyAnZW1wdHknIDogJ3ZhbGlkX290aGVyJyxcbiAgICB9O1xuICB9XG5cbiAgY29uc3QgY29tYmluZWQgPSBjb21iaW5lU3BlbGxpbmcocHJlZml4LCBtaXNzaW9uLnJvb3QsIHN1ZmZpeCk7XG4gIGlmICghcHJlZml4ICYmICFzdWZmaXgpIHtcbiAgICByZXR1cm4ge1xuICAgICAgZm9ybXVsYSxcbiAgICAgIGFzc2VtYmxlZFdvcmQ6IG1pc3Npb24ucm9vdCxcbiAgICAgIGxpdmVNZWFuaW5nOiBgJHttaXNzaW9uLnJvb3RNZWFuaW5nfSAoYm9sdCBhZmZpeCBzdGFnZXMhKWAsXG4gICAgICBpc1ZhbGlkV29yZDogdHJ1ZSxcbiAgICAgIGlzRXhhY3RNYXRjaDogZmFsc2UsXG4gICAgICBzdGF0dXM6ICdlbXB0eScsXG4gICAgfTtcbiAgfVxuXG4gIC8vIEJ1aWxkIGhlbHBmdWwgZGlhZ25vc3RpYyBtZWFuaW5nIGZvciBpbnZhbGlkL21pc21hdGNoZWQgYXNzZW1ibGllc1xuICBjb25zdCBwTWVhbiA9IHByZWZpeCA/IEFGRklYX0dMT1NTQVJZW3ByZWZpeF0/Lm1lYW5pbmcgOiBudWxsO1xuICBjb25zdCBzTWVhbiA9IHN1ZmZpeCA/IEFGRklYX0dMT1NTQVJZW3N1ZmZpeF0/Lm1lYW5pbmcgOiBudWxsO1xuICBjb25zdCBicmVha2Rvd24gPSBbcE1lYW4sIGBcIiR7bWlzc2lvbi5yb290fVwiYCwgc01lYW5dLmZpbHRlcihCb29sZWFuKS5qb2luKCcgKyAnKTtcblxuICByZXR1cm4ge1xuICAgIGZvcm11bGEsXG4gICAgYXNzZW1ibGVkV29yZDogY29tYmluZWQsXG4gICAgbGl2ZU1lYW5pbmc6IGBNaXNtYXRjaGVkIGFzc2VtYmx5ICgke2JyZWFrZG93bn0pYCxcbiAgICBpc1ZhbGlkV29yZDogZmFsc2UsXG4gICAgaXNFeGFjdE1hdGNoOiBmYWxzZSxcbiAgICBzdGF0dXM6ICdpbnZhbGlkJyxcbiAgfTtcbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0Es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QUEsSUFDM0MsTUFBTSxlQUFBQyxRQUFPO0FBQUEsSUFDYixRQUFRO0FBQUEsSUFDUixpQkFBaUI7QUFBQSxJQUNqQixPQUFPO0FBQUEsTUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLE1BQ25CLFlBQVksZUFBQUEsUUFBTyxNQUFNO0FBQUEsTUFDekIsT0FBTztBQUFBLE1BQ1AsUUFBUTtBQUFBLElBQ1Y7QUFBQSxJQUNBLFFBQVE7QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLGNBQWM7QUFBQSxNQUNkLGFBQWE7QUFBQSxJQUNmO0FBQUEsSUFDQSxPQUFPLENBQUMsV0FBVyxjQUFjO0FBQUEsRUFDbkM7QUFFQSxNQUFNLE9BQU8sSUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTTtBQUduQyxPQUFLLE9BQU8sS0FBSyxlQUFBQSxRQUFPLEtBQUssT0FBTyxPQUFPLE1BQU07QUFDL0MsVUFBTSxTQUFTLEtBQUs7QUFDcEIsUUFBSSxDQUFDLE9BQVE7QUFDYixXQUFPLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ2pELFFBQUUsZUFBZTtBQUFBLElBQ25CLENBQUM7QUFBQSxFQUNILENBQUM7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
