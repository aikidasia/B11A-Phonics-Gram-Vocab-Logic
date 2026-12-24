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

  // ../tmp/pf-build-phaser-shim-eVDous/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-eVDous/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/scenes/SwitchboardScene.ts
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

  // src/audio/SoundFX.ts
  var SoundFX = class {
    audio;
    bgmLoaded = false;
    bgmStarted = false;
    loadingPromise = null;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.28,
        sfxVolume: 0.65,
        muteStorageKey: "homophone_switchboard_muted"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.loadingPromise) {
        this.loadingPromise = this.audio.load({ bgm: "assets/audio/bgm_ragtime.mp3" }).then((res) => {
          if (res.loaded.includes("bgm")) {
            this.bgmLoaded = true;
            if (!this.bgmStarted) {
              this.bgmStarted = true;
              this.audio.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 600 });
            }
          }
        }).catch(() => {
        });
      } else if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.28, fadeMs: 400 });
      }
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      this.audio.unlock();
      return this.audio.toggleMute();
    }
    getCtxAndOut() {
      if (this.audio.isMuted()) return null;
      this.audio.unlock();
      const ctx = this.audio.context;
      const out = this.audio.sfxGain;
      if (!ctx || !out || ctx.state === "suspended") return null;
      return { ctx, out };
    }
    playMorseBeep(duration = 0.08, freq = 690) {
      const res = this.getCtxAndOut();
      if (!res) return;
      const { ctx, out } = res;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.linearRampToValueAtTime(0.24, now + 8e-3);
      gain.gain.setValueAtTime(0.22, now + Math.max(0.015, duration - 0.012));
      gain.gain.exponentialRampToValueAtTime(1e-4, now + duration);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }
    playMorseArrival() {
      const res = this.getCtxAndOut();
      if (!res) return;
      const { ctx, out } = res;
      const now = ctx.currentTime;
      const pattern = [
        [0, 0.055],
        [0.09, 0.13],
        [0.26, 0.055]
      ];
      for (const [offset, dur] of pattern) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(740, now + offset);
        gain.gain.setValueAtTime(1e-4, now + offset);
        gain.gain.linearRampToValueAtTime(0.18, now + offset + 6e-3);
        gain.gain.exponentialRampToValueAtTime(1e-4, now + offset + dur);
        osc.connect(gain);
        gain.connect(out);
        osc.start(now + offset);
        osc.stop(now + offset + dur + 0.02);
      }
    }
    playPlugPickup() {
      const res = this.getCtxAndOut();
      if (!res) return;
      const { ctx, out } = res;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(580, now + 0.045);
      gain.gain.setValueAtTime(1e-3, now);
      gain.gain.linearRampToValueAtTime(0.26, now + 5e-3);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.06);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.07);
    }
    playPlugSnap() {
      const res = this.getCtxAndOut();
      if (!res) return;
      const { ctx, out } = res;
      const now = ctx.currentTime;
      const clunk = ctx.createOscillator();
      const clunkGain = ctx.createGain();
      clunk.type = "sine";
      clunk.frequency.setValueAtTime(220, now);
      clunk.frequency.exponentialRampToValueAtTime(95, now + 0.07);
      clunkGain.gain.setValueAtTime(0.35, now);
      clunkGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.09);
      clunk.connect(clunkGain);
      clunkGain.connect(out);
      clunk.start(now);
      clunk.stop(now + 0.1);
      const ping = ctx.createOscillator();
      const pingGain = ctx.createGain();
      ping.type = "triangle";
      ping.frequency.setValueAtTime(1180, now + 0.015);
      ping.frequency.exponentialRampToValueAtTime(880, now + 0.11);
      pingGain.gain.setValueAtTime(0.18, now + 0.015);
      pingGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.12);
      ping.connect(pingGain);
      pingGain.connect(out);
      ping.start(now + 0.015);
      ping.stop(now + 0.13);
    }
    playWrongGag(style = "boing") {
      const res = this.getCtxAndOut();
      if (!res) return;
      const { ctx, out } = res;
      const now = ctx.currentTime;
      if (style === "boing") {
        const osc = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        const gain = ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.12);
        osc.frequency.exponentialRampToValueAtTime(150, now + 0.42);
        lfo.type = "sine";
        lfo.frequency.setValueAtTime(24, now);
        lfoGain.gain.setValueAtTime(48, now);
        lfo.connect(lfoGain);
        lfoGain.connect(osc.frequency);
        const filter = ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(1200, now);
        gain.gain.setValueAtTime(1e-3, now);
        gain.gain.linearRampToValueAtTime(0.28, now + 0.015);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.45);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(out);
        osc.start(now);
        lfo.start(now);
        osc.stop(now + 0.47);
        lfo.stop(now + 0.47);
      } else {
        for (let i = 0; i < 2; i++) {
          const t = now + i * 0.14;
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(i === 0 ? 155 : 122, t);
          const filter = ctx.createBiquadFilter();
          filter.type = "lowpass";
          filter.frequency.setValueAtTime(750, t);
          gain.gain.setValueAtTime(0.24, t);
          gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.12);
          osc.connect(filter);
          filter.connect(gain);
          gain.connect(out);
          osc.start(t);
          osc.stop(t + 0.13);
        }
      }
    }
    playCrackle() {
      const res = this.getCtxAndOut();
      if (!res) return;
      const { ctx, out } = res;
      const now = ctx.currentTime;
      const duration = 0.28;
      const bufferSize = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        const burst = Math.random() < 0.22 ? 1 : 0.15;
        data[i] = (Math.random() * 2 - 1) * burst * (1 - i / bufferSize);
      }
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(2400, now);
      filter.Q.setValueAtTime(2.5, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.32, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + duration);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      src.start(now);
    }
    playDeliveredChime() {
      const res = this.getCtxAndOut();
      if (!res) return;
      const { ctx, out } = res;
      const now = ctx.currentTime;
      const thud = ctx.createOscillator();
      const thudGain = ctx.createGain();
      thud.type = "sine";
      thud.frequency.setValueAtTime(140, now);
      thud.frequency.exponentialRampToValueAtTime(52, now + 0.08);
      thudGain.gain.setValueAtTime(0.32, now);
      thudGain.gain.exponentialRampToValueAtTime(1e-3, now + 0.1);
      thud.connect(thudGain);
      thudGain.connect(out);
      thud.start(now);
      thud.stop(now + 0.11);
      const notes = [880, 1108.73, 1318.51];
      notes.forEach((freq, idx) => {
        const t = now + 0.04 + idx * 0.055;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.22, t + 8e-3);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.45);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.48);
      });
    }
    playShiftComplete() {
      const res = this.getCtxAndOut();
      if (!res) return;
      const { ctx, out } = res;
      const now = ctx.currentTime;
      const fanfare = [523.25, 659.25, 783.99, 1046.5];
      fanfare.forEach((freq, idx) => {
        const t = now + idx * 0.095;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-3, t);
        gain.gain.linearRampToValueAtTime(0.24, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.45);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.48);
      });
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/comic/ComicRenderer.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var W = 360;
  var H = 260;
  var ComicRenderer = class {
    container;
    gfx;
    fxGfx;
    bannerBg;
    bannerText;
    captionText;
    badgeText;
    comicId = "bare_feet";
    mode = "intended";
    wrongWord = "";
    gagHeadline = "";
    gagSubline = "";
    elapsed = 0;
    modeTimer = 0;
    sparkles = [];
    constructor(scene) {
      this.container = scene.add.container(0, 0);
      this.gfx = scene.add.graphics();
      this.fxGfx = scene.add.graphics();
      this.bannerBg = scene.add.graphics();
      this.badgeText = scene.add.text(0, -H / 2 + 16, "INTENDED SCENE", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#2c1a0e",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      this.bannerText = scene.add.text(0, -H / 2 + 54, "", {
        fontFamily: "Spectral, serif",
        fontSize: "24px",
        color: "#8f1d14",
        fontStyle: "bold",
        stroke: "#fff7d6",
        strokeThickness: 5
      }).setOrigin(0.5, 0.5).setVisible(false);
      this.captionText = scene.add.text(0, H / 2 - 18, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: "#2c1a0e",
        align: "center",
        wordWrap: { width: W - 26 }
      }).setOrigin(0.5, 0.5).setVisible(false);
      this.container.add([
        this.gfx,
        this.fxGfx,
        this.bannerBg,
        this.badgeText,
        this.bannerText,
        this.captionText
      ]);
      this.initSparkles();
      this.redraw();
    }
    initSparkles() {
      this.sparkles = [];
      for (let i = 0; i < 20; i++) {
        const angle = Math.PI * 2 * i / 20 + i % 3 * 0.15;
        const speed = 55 + i % 4 * 35;
        this.sparkles.push({
          x: 0,
          y: 0,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          size: 5 + i % 3 * 3,
          phase: i * 0.45
        });
      }
    }
    setDispatch(comicId) {
      this.comicId = comicId;
      this.mode = "intended";
      this.wrongWord = "";
      this.gagHeadline = "";
      this.gagSubline = "";
      this.modeTimer = 0;
      this.bannerText.setVisible(false);
      this.captionText.setVisible(false);
      this.badgeText.setText("INTENDED SCENE");
      this.redraw();
    }
    triggerMistake(wrongWord, headline, subline) {
      this.mode = "mistake";
      this.wrongWord = wrongWord.toLowerCase();
      this.gagHeadline = headline;
      this.gagSubline = subline;
      this.modeTimer = 0;
      this.badgeText.setText("LITERAL MIX-UP!");
      this.bannerText.setText(headline).setVisible(true);
      this.captionText.setText(subline).setVisible(true);
      this.redraw();
    }
    clearMistake() {
      if (this.mode === "mistake") {
        this.mode = "intended";
        this.wrongWord = "";
        this.modeTimer = 0;
        this.badgeText.setText("INTENDED SCENE");
        this.bannerText.setVisible(false);
        this.captionText.setVisible(false);
        this.redraw();
      }
    }
    triggerSuccess() {
      this.mode = "success";
      this.modeTimer = 0;
      this.badgeText.setText("TELEGRAM MATCHED!");
      this.bannerText.setVisible(false);
      this.captionText.setVisible(false);
      for (const s of this.sparkles) {
        s.x = 0;
        s.y = 0;
      }
      this.redraw();
    }
    update(dt) {
      this.elapsed += dt;
      this.modeTimer += dt;
      if (this.mode === "success") {
        for (const s of this.sparkles) {
          s.x += s.vx * dt;
          s.y += s.vy * dt;
        }
      }
      this.redraw();
    }
    getBaseSize() {
      return { width: W, height: H };
    }
    redraw() {
      const g = this.gfx;
      const fx = this.fxGfx;
      const bg = this.bannerBg;
      g.clear();
      fx.clear();
      bg.clear();
      const left = -W / 2;
      const top = -H / 2;
      g.fillStyle(1313541, 0.55);
      g.fillRoundedRect(left - 8, top - 6, W + 20, H + 20, 14);
      g.fillStyle(12160316, 1);
      g.fillRoundedRect(left - 10, top - 10, W + 20, H + 20, 12);
      g.lineStyle(2, 6044692, 1);
      g.strokeRoundedRect(left - 10, top - 10, W + 20, H + 20, 12);
      const rivets = [
        [left - 4, top - 4],
        [left + W + 4, top - 4],
        [left - 4, top + H + 4],
        [left + W + 4, top + H + 4]
      ];
      for (const [rx, ry] of rivets) {
        g.fillStyle(16111242, 1);
        g.fillCircle(rx, ry, 3.2);
        g.lineStyle(1, 6044692, 1);
        g.strokeCircle(rx, ry, 3.2);
      }
      g.fillStyle(16643551, 1);
      g.fillRoundedRect(left, top, W, H, 6);
      const pad = 10;
      const ix = left + pad;
      const iy = top + 28;
      const iw = W - pad * 2;
      const ih = H - 38;
      const skyColor = this.mode === "success" ? 16771161 : this.mode === "mistake" ? 16772049 : this.getDefaultSkyColor();
      g.fillStyle(skyColor, 1);
      g.fillRect(ix, iy, iw, ih);
      if (this.mode === "success") {
        const rays = 14;
        const rot = this.elapsed * 0.9;
        g.fillStyle(16774557, 0.72);
        const cx = 0;
        const cy = iy + ih * 0.5;
        const maxX = iw * 0.5;
        const maxY = ih * 0.5;
        for (let i = 0; i < rays; i++) {
          const a0 = rot + i * Math.PI * 2 / rays;
          const a1 = a0 + Math.PI / rays;
          const x0 = cx + import_phaser.default.Math.Clamp(Math.cos(a0) * 185, -maxX, maxX);
          const y0 = cy + import_phaser.default.Math.Clamp(Math.sin(a0) * 185, -maxY, maxY);
          const x1 = cx + import_phaser.default.Math.Clamp(Math.cos(a1) * 185, -maxX, maxX);
          const y1 = cy + import_phaser.default.Math.Clamp(Math.sin(a1) * 185, -maxY, maxY);
          g.beginPath();
          g.moveTo(cx, cy);
          g.lineTo(x0, y0);
          g.lineTo(x1, y1);
          g.closePath();
          g.fillPath();
        }
      }
      this.drawComicArt(g, ix, iy, iw, ih);
      g.fillStyle(16643551, 1);
      g.fillRect(left, top, W, iy - top);
      g.fillRect(left, iy + ih, W, top + H - (iy + ih));
      g.fillRect(left, top, ix - left, H);
      g.fillRect(ix + iw, top, left + W - (ix + iw), H);
      g.lineStyle(3, 12160316, 1);
      g.strokeRoundedRect(left - 2, top - 2, W + 4, H + 4, 7);
      g.lineStyle(3, 2364683, 1);
      g.strokeRect(ix, iy, iw, ih);
      const ribbonColor = this.mode === "success" ? 16767549 : this.mode === "mistake" ? 15890795 : 15653032;
      bg.fillStyle(ribbonColor, 1);
      bg.fillRoundedRect(-98, top + 6, 196, 20, 5);
      bg.lineStyle(1.5, 3875858, 1);
      bg.strokeRoundedRect(-98, top + 6, 196, 20, 5);
      if (this.mode === "mistake") {
        const pop = Math.min(1, this.modeTimer * 7);
        const bounce = 1 + Math.sin(this.modeTimer * 18) * 0.04 * Math.max(0, 1 - this.modeTimer * 0.6);
        this.bannerText.setPosition(0, top + 46).setScale(pop * bounce * 0.9);
        fx.fillStyle(16769357, 0.96);
        fx.lineStyle(2.5, 9379092, 1);
        const bx = 0;
        const by = top + 46;
        const spikes = 14;
        fx.beginPath();
        for (let i = 0; i < spikes * 2; i++) {
          const angle = i * Math.PI / spikes;
          const rx = i % 2 === 0 ? 112 * pop : 90 * pop;
          const ry = i % 2 === 0 ? 22 * pop : 15 * pop;
          const px = bx + Math.cos(angle) * rx;
          const py = by + Math.sin(angle) * ry;
          if (i === 0) fx.moveTo(px, py);
          else fx.lineTo(px, py);
        }
        fx.closePath();
        fx.fillPath();
        fx.strokePath();
        bg.fillStyle(16775135, 0.96);
        bg.fillRoundedRect(ix + 6, top + H - 34, iw - 12, 28, 6);
        bg.lineStyle(2, 9379092, 1);
        bg.strokeRoundedRect(ix + 6, top + H - 34, iw - 12, 28, 6);
      }
      if (this.mode === "success") {
        const flashAlpha = Math.max(0, 0.72 - this.modeTimer * 1.4);
        if (flashAlpha > 0.01) {
          fx.fillStyle(16773209, flashAlpha);
          fx.fillRect(ix, iy, iw, ih);
        }
        for (const s of this.sparkles) {
          const life = Math.max(0, 1 - this.modeTimer * 0.75);
          if (life <= 0) continue;
          const px = import_phaser.default.Math.Clamp(s.x, ix + 10, ix + iw - 10);
          const py = import_phaser.default.Math.Clamp(s.y + 12, iy + 10, iy + ih - 10);
          const sz = s.size * (0.65 + 0.35 * Math.sin(this.elapsed * 14 + s.phase)) * life;
          this.drawStar(fx, px, py, sz, 16775344, 13929216);
        }
      }
    }
    getDefaultSkyColor() {
      switch (this.comicId) {
        case "brave_knight":
          return 14085370;
        case "blue_sea":
        case "sailors_there":
          return 13430527;
        case "write_card":
          return 15983814;
        case "lunch_pear":
          return 16773324;
        default:
          return 14283007;
      }
    }
    drawStar(g, cx, cy, r, fill, stroke) {
      g.fillStyle(fill, 1);
      g.lineStyle(1.5, stroke, 1);
      g.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        const rad = i % 2 === 0 ? r : r * 0.38;
        const x = cx + Math.cos(a) * rad;
        const y = cy + Math.sin(a) * rad;
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.closePath();
      g.fillPath();
      g.strokePath();
    }
    drawComicArt(g, ix, iy, iw, ih) {
      const t = this.elapsed;
      const isMistake = this.mode === "mistake";
      const isSuccess = this.mode === "success";
      const cx = ix + iw * 0.5;
      const cy = iy + ih * 0.5;
      const groundY = iy + ih - 44;
      switch (this.comicId) {
        case "bare_feet":
          this.drawBareFeetScene(g, ix, iy, iw, ih, cx, groundY, t, isMistake, isSuccess);
          break;
        case "flower_pot":
          this.drawFlowerPotScene(g, ix, iy, iw, ih, cx, groundY, t, isMistake, isSuccess);
          break;
        case "brave_knight":
          this.drawKnightScene(g, ix, iy, iw, ih, cx, groundY, t, isMistake, isSuccess);
          break;
        case "puppy_tail":
          this.drawPuppyTailScene(g, ix, iy, iw, ih, cx, groundY, t, isMistake, isSuccess);
          break;
        case "lunch_pear":
          this.drawLunchPearScene(g, ix, iy, iw, ih, cx, cy, t, isMistake, isSuccess);
          break;
        case "blue_sea":
          this.drawBlueSeaScene(g, ix, iy, iw, ih, cx, groundY, t, isMistake, isSuccess);
          break;
        case "write_card":
          this.drawWriteCardScene(g, ix, iy, iw, ih, cx, cy, t, isMistake, isSuccess);
          break;
        case "picnic_their":
          this.drawPicnicScene(g, ix, iy, iw, ih, cx, groundY, t, isMistake, isSuccess);
          break;
        case "twins_park":
          this.drawTwinsParkScene(g, ix, iy, iw, ih, cx, groundY, t, isMistake, isSuccess);
          break;
        case "sailors_there":
          this.drawSailorsScene(g, ix, iy, iw, ih, cx, groundY, t, isMistake, isSuccess);
          break;
      }
    }
    // 1. BARE / BEAR FEET
    drawBareFeetScene(g, ix, iy, iw, ih, cx, groundY, t, isMistake, isSuccess) {
      g.fillStyle(8963188, 1);
      g.fillEllipse(ix + 96, groundY + 4, 170, 76);
      g.fillEllipse(ix + iw - 96, groundY + 8, 170, 80);
      g.fillStyle(14267260, 1);
      g.fillRect(ix, groundY, iw, iy + ih - groundY);
      g.lineStyle(2, 5192223, 1);
      g.lineBetween(ix, groundY, ix + iw, groundY);
      g.fillStyle(16767306, 1);
      g.fillCircle(ix + iw - 42, iy + 32, 18);
      const step = Math.sin(t * 5) * 4;
      const bounce = Math.abs(Math.cos(t * 5)) * 4 + (isSuccess ? Math.abs(Math.sin(t * 10)) * 8 : 0);
      g.lineStyle(10, 3894940, 1);
      g.lineBetween(cx - 18, groundY - 62 - bounce, cx - 24, groundY - 12 - step);
      g.lineBetween(cx + 18, groundY - 62 - bounce, cx + 24, groundY - 12 + step);
      g.fillStyle(11883318, 1);
      g.fillRoundedRect(cx - 42, groundY - 115 - bounce, 24, 48, 8);
      g.lineStyle(2, 2364683, 1);
      g.strokeRoundedRect(cx - 42, groundY - 115 - bounce, 24, 48, 8);
      g.fillStyle(5020266, 1);
      g.fillRoundedRect(cx - 26, groundY - 118 - bounce, 52, 58, 12);
      g.strokeRoundedRect(cx - 26, groundY - 118 - bounce, 52, 58, 12);
      g.fillStyle(16107678, 1);
      g.fillCircle(cx + 2, groundY - 138 - bounce, 22);
      g.strokeCircle(cx + 2, groundY - 138 - bounce, 22);
      g.fillStyle(9198130, 1);
      g.fillEllipse(cx + 2, groundY - 154 - bounce, 54, 12);
      g.fillRoundedRect(cx - 14, groundY - 170 - bounce, 32, 18, 6);
      g.strokeRoundedRect(cx - 14, groundY - 170 - bounce, 32, 18, 6);
      g.fillStyle(2364683, 1);
      if (isMistake) {
        g.fillCircle(cx - 5, groundY - 140 - bounce, 3.5);
        g.fillCircle(cx + 10, groundY - 140 - bounce, 3.5);
        g.fillEllipse(cx + 3, groundY - 128 - bounce, 12, 10);
      } else {
        g.fillCircle(cx - 5, groundY - 140 - bounce, 2.5);
        g.fillCircle(cx + 10, groundY - 140 - bounce, 2.5);
        g.lineStyle(2, 2364683, 1);
        g.beginPath();
        g.arc(cx + 3, groundY - 134 - bounce, 8, 0.15, Math.PI - 0.15);
        g.strokePath();
      }
      if (isMistake) {
        const pawBounce = Math.sin(t * 16) * 5;
        const drawBearPaw = (px, py) => {
          g.fillStyle(7028254, 1);
          g.fillEllipse(px, py, 56, 36);
          g.lineStyle(2.5, 2364683, 1);
          g.strokeEllipse(px, py, 56, 36);
          for (let c = -1; c <= 1; c++) {
            g.fillStyle(16115912, 1);
            g.fillTriangle(
              px + 20 + c * 6,
              py + 2 + c * 5,
              px + 34 + c * 5,
              py + 10 + c * 5,
              px + 18 + c * 4,
              py + 12 + c * 5
            );
            g.strokeTriangle(
              px + 20 + c * 6,
              py + 2 + c * 5,
              px + 34 + c * 5,
              py + 10 + c * 5,
              px + 18 + c * 4,
              py + 12 + c * 5
            );
          }
        };
        drawBearPaw(cx - 28, groundY - 4 - pawBounce);
        drawBearPaw(cx + 30, groundY - 2 + pawBounce);
      } else {
        const toeWiggle = Math.sin(t * 9) * 2;
        const drawBareFoot = (fx, fy) => {
          g.fillStyle(16107678, 1);
          g.fillEllipse(fx + 6, fy, 30, 14);
          g.lineStyle(2, 2364683, 1);
          g.strokeEllipse(fx + 6, fy, 30, 14);
          for (let i = 0; i < 4; i++) {
            g.fillCircle(fx + 18 + i * 2.5, fy - 3 + i * 2 + (i === 0 ? toeWiggle : 0), 3.2);
          }
        };
        drawBareFoot(cx - 26, groundY - 6 - step);
        drawBareFoot(cx + 22, groundY - 6 + step);
      }
    }
    // 2. FLOWER / FLOUR POT
    drawFlowerPotScene(g, ix, iy, iw, ih, cx, groundY, t, isMistake, isSuccess) {
      g.fillStyle(10250298, 1);
      g.fillRect(ix, groundY, iw, iy + ih - groundY);
      g.lineStyle(2.5, 2364683, 1);
      g.lineBetween(ix, groundY, ix + iw, groundY);
      g.fillStyle(13196594, 1);
      g.beginPath();
      g.moveTo(cx - 42, groundY - 56);
      g.lineTo(cx + 42, groundY - 56);
      g.lineTo(cx + 30, groundY + 2);
      g.lineTo(cx - 30, groundY + 2);
      g.closePath();
      g.fillPath();
      g.strokePath();
      g.fillStyle(14249539, 1);
      g.fillRoundedRect(cx - 48, groundY - 68, 96, 16, 5);
      g.strokeRoundedRect(cx - 48, groundY - 68, 96, 16, 5);
      if (isMistake) {
        const puff = Math.sin(t * 14) * 6;
        g.fillStyle(16777215, 0.9);
        for (let i = 0; i < 7; i++) {
          const ang = i / 7 * Math.PI * 2 + t * 2;
          const r = 42 + i % 3 * 14 + puff;
          g.fillCircle(cx + Math.cos(ang) * r, groundY - 108 + Math.sin(ang) * 26, 18 + i % 2 * 8);
        }
        g.fillStyle(16117728, 1);
        g.fillRoundedRect(cx - 38, groundY - 146 + puff * 0.4, 76, 82, 18);
        g.lineStyle(2.5, 2364683, 1);
        g.strokeRoundedRect(cx - 38, groundY - 146 + puff * 0.4, 76, 82, 18);
        g.fillStyle(13189944, 1);
        g.fillRect(cx - 34, groundY - 116 + puff * 0.4, 68, 16);
      } else {
        const sway = Math.sin(t * 3.5) * 10 + (isSuccess ? Math.sin(t * 12) * 8 : 0);
        g.lineStyle(7, 3902535, 1);
        g.lineBetween(cx, groundY - 66, cx + sway, groundY - 134);
        g.fillStyle(5156187, 1);
        g.fillEllipse(cx - 18 + sway * 0.4, groundY - 96, 28, 13);
        g.fillEllipse(cx + 18 + sway * 0.4, groundY - 92, 28, 13);
        const fx = cx + sway;
        const fy = groundY - 138;
        g.fillStyle(16765503, 1);
        g.lineStyle(2, 2364683, 1);
        for (let i = 0; i < 10; i++) {
          const a = i * Math.PI * 2 / 10 + t * 0.4;
          g.fillEllipse(fx + Math.cos(a) * 22, fy + Math.sin(a) * 22, 18, 11);
          g.strokeEllipse(fx + Math.cos(a) * 22, fy + Math.sin(a) * 22, 18, 11);
        }
        g.fillStyle(8013854, 1);
        g.fillCircle(fx, fy, 15);
        g.strokeCircle(fx, fy, 15);
        const dropPhase = t * 2.2 % 1;
        g.fillStyle(5158133, 1);
        for (let d = 0; d < 3; d++) {
          const p = (dropPhase + d * 0.33) % 1;
          g.fillCircle(cx - 72 + p * 54, iy + 36 + p * 74, 4);
        }
        g.fillStyle(3832997, 1);
        g.fillRoundedRect(ix + 18, iy + 18, 48, 30, 8);
        g.lineStyle(2, 2364683, 1);
        g.strokeRoundedRect(ix + 18, iy + 18, 48, 30, 8);
        g.lineStyle(6, 3832997, 1);
        g.lineBetween(ix + 64, iy + 28, ix + 88, iy + 38);
      }
    }
    // 3. BRAVE KNIGHT / NIGHT
    drawKnightScene(g, ix, iy, iw, ih, cx, groundY, t, isMistake, isSuccess) {
      g.fillStyle(7189858, 1);
      g.fillRect(ix, groundY, iw, iy + ih - groundY);
      g.lineStyle(2, 2364683, 1);
      g.lineBetween(ix, groundY, ix + iw, groundY);
      const gallop = Math.sin(t * 7) * 5;
      const bounce = Math.abs(Math.sin(t * 7)) * 5 + (isSuccess ? 6 : 0);
      g.fillStyle(16316144, 1);
      g.lineStyle(2.5, 2364683, 1);
      g.fillRoundedRect(cx - 56, groundY - 76 - bounce, 108, 42, 18);
      g.strokeRoundedRect(cx - 56, groundY - 76 - bounce, 108, 42, 18);
      g.fillRoundedRect(cx + 30, groundY - 116 - bounce, 28, 52, 10);
      g.strokeRoundedRect(cx + 30, groundY - 116 - bounce, 28, 52, 10);
      g.fillEllipse(cx + 58, groundY - 110 - bounce, 36, 22);
      g.strokeEllipse(cx + 58, groundY - 110 - bounce, 36, 22);
      g.fillStyle(2364683, 1);
      g.fillCircle(cx + 62, groundY - 113 - bounce, 2.5);
      g.lineStyle(8, 16316144, 1);
      g.lineBetween(cx - 38, groundY - 36 - bounce, cx - 44 + gallop, groundY + 2);
      g.lineBetween(cx - 20, groundY - 36 - bounce, cx - 18 - gallop, groundY + 2);
      g.lineBetween(cx + 22, groundY - 36 - bounce, cx + 26 - gallop, groundY + 2);
      g.lineBetween(cx + 38, groundY - 36 - bounce, cx + 44 + gallop, groundY + 2);
      if (isMistake) {
        g.fillStyle(1780306, 1);
        g.fillEllipse(cx - 6, groundY - 120 - bounce, 92, 68);
        g.lineStyle(2.5, 2364683, 1);
        g.strokeEllipse(cx - 6, groundY - 120 - bounce, 92, 68);
        g.fillStyle(16769385, 1);
        g.fillCircle(cx - 10, groundY - 122 - bounce, 22);
        g.fillStyle(1780306, 1);
        g.fillCircle(cx + 2, groundY - 126 - bounce, 18);
        this.drawStar(g, cx - 34, groundY - 134 - bounce, 7, 16774557, 1780306);
        this.drawStar(g, cx + 20, groundY - 106 - bounce, 6, 16774557, 1780306);
      } else {
        const plume = Math.sin(t * 10) * 5;
        g.fillStyle(13187890, 1);
        g.fillTriangle(
          cx - 18,
          groundY - 122 - bounce,
          cx - 68,
          groundY - 84 - bounce + plume,
          cx - 24,
          groundY - 76 - bounce
        );
        g.fillStyle(12109007, 1);
        g.lineStyle(2.5, 2364683, 1);
        g.fillRoundedRect(cx - 24, groundY - 124 - bounce, 36, 48, 10);
        g.strokeRoundedRect(cx - 24, groundY - 124 - bounce, 36, 48, 10);
        g.fillCircle(cx - 6, groundY - 140 - bounce, 18);
        g.strokeCircle(cx - 6, groundY - 140 - bounce, 18);
        g.fillStyle(2364683, 1);
        g.fillRect(cx - 4, groundY - 143 - bounce, 14, 5);
        g.fillStyle(14235694, 1);
        g.fillEllipse(cx - 18, groundY - 156 - bounce + plume * 0.4, 28, 11);
        g.fillStyle(15251784, 1);
        g.fillRoundedRect(cx - 8, groundY - 114 - bounce, 22, 28, 6);
        g.strokeRoundedRect(cx - 8, groundY - 114 - bounce, 22, 28, 6);
      }
    }
    // 4. PUPPY TAIL / TALE
    drawPuppyTailScene(g, ix, iy, iw, ih, cx, groundY, t, isMistake, isSuccess) {
      g.fillStyle(8045163, 1);
      g.fillRect(ix, groundY, iw, iy + ih - groundY);
      g.lineStyle(2, 2364683, 1);
      g.lineBetween(ix, groundY, ix + iw, groundY);
      const wag = Math.sin(t * 14) * 18;
      const hop = isSuccess ? Math.abs(Math.sin(t * 10)) * 10 : Math.abs(Math.sin(t * 4)) * 3;
      g.fillStyle(14261074, 1);
      g.lineStyle(2.5, 2364683, 1);
      g.fillEllipse(cx + 8, groundY - 46 - hop, 88, 48);
      g.strokeEllipse(cx + 8, groundY - 46 - hop, 88, 48);
      g.fillStyle(8013854, 1);
      g.fillCircle(cx + 4, groundY - 52 - hop, 14);
      g.fillStyle(14261074, 1);
      g.fillRoundedRect(cx - 24, groundY - 28 - hop, 14, 30, 5);
      g.strokeRoundedRect(cx - 24, groundY - 28 - hop, 14, 30, 5);
      g.fillRoundedRect(cx + 26, groundY - 28 - hop, 14, 30, 5);
      g.strokeRoundedRect(cx + 26, groundY - 28 - hop, 14, 30, 5);
      g.fillCircle(cx + 46, groundY - 74 - hop, 26);
      g.strokeCircle(cx + 46, groundY - 74 - hop, 26);
      g.fillStyle(8013854, 1);
      g.fillEllipse(cx + 30, groundY - 70 - hop, 15, 28);
      g.strokeEllipse(cx + 30, groundY - 70 - hop, 15, 28);
      g.fillStyle(2364683, 1);
      g.fillCircle(cx + 54, groundY - 78 - hop, 3);
      g.fillCircle(cx + 68, groundY - 72 - hop, 4.5);
      if (isMistake) {
        const flap = Math.sin(t * 18) * 10;
        const bx = cx - 56;
        const by = groundY - 66 - hop;
        g.fillStyle(10365733, 1);
        g.fillRoundedRect(bx - 32, by - 26 + flap * 0.4, 62, 44, 5);
        g.strokeRoundedRect(bx - 32, by - 26 + flap * 0.4, 62, 44, 5);
        g.fillStyle(16775654, 1);
        g.fillRect(bx - 28, by - 22 + flap * 0.4, 26, 36);
        g.fillRect(bx + 1, by - 22 - flap * 0.4, 26, 36);
        g.lineStyle(1.5, 2364683, 1);
        g.strokeRect(bx - 28, by - 22 + flap * 0.4, 26, 36);
        g.strokeRect(bx + 1, by - 22 - flap * 0.4, 26, 36);
      } else {
        g.lineStyle(12, 14261074, 1);
        g.lineBetween(cx - 32, groundY - 52 - hop, cx - 58, groundY - 82 - hop + wag);
        g.fillStyle(16773583, 1);
        g.fillCircle(cx - 58, groundY - 82 - hop + wag, 9);
        g.lineStyle(2, 2364683, 1);
        g.strokeCircle(cx - 58, groundY - 82 - hop + wag, 9);
        g.lineStyle(2, 6044692, 0.7);
        g.lineBetween(cx - 76, groundY - 94 - hop, cx - 84, groundY - 82 - hop);
        g.lineBetween(cx - 76, groundY - 68 - hop, cx - 84, groundY - 76 - hop);
      }
    }
    // 5. LUNCH PEAR / PAIR
    drawLunchPearScene(g, ix, iy, iw, ih, cx, cy, t, isMistake, isSuccess) {
      g.fillStyle(16111288, 1);
      g.fillRect(ix, cy + 28, iw, iy + ih - (cy + 28));
      g.lineStyle(2, 2364683, 1);
      g.lineBetween(ix, cy + 28, ix + iw, cy + 28);
      g.fillStyle(3829404, 1);
      g.lineStyle(2.5, 2364683, 1);
      g.fillRoundedRect(cx - 78, cy - 66, 156, 62, 12);
      g.strokeRoundedRect(cx - 78, cy - 66, 156, 62, 12);
      g.fillStyle(2642293, 1);
      g.fillRoundedRect(cx - 82, cy - 8, 164, 62, 10);
      g.strokeRoundedRect(cx - 82, cy - 8, 164, 62, 10);
      g.fillStyle(16577758, 1);
      g.fillRoundedRect(cx - 72, cy - 2, 144, 46, 6);
      const bob = Math.sin(t * 4.5) * 4 + (isSuccess ? Math.abs(Math.sin(t * 10)) * 7 : 0);
      if (isMistake) {
        const wobble = Math.sin(t * 16) * 5;
        const drawSneaker = (sx, sy, flip) => {
          g.fillStyle(14235694, 1);
          g.lineStyle(2.5, 2364683, 1);
          g.fillRoundedRect(sx - 28, sy - 16, 56, 30, 10);
          g.strokeRoundedRect(sx - 28, sy - 16, 56, 30, 10);
          g.fillStyle(16777215, 1);
          g.fillRect(sx - 28, sy + 6, 56, 8);
          g.strokeRect(sx - 28, sy + 6, 56, 8);
          g.fillCircle(sx + 20 * flip, sy + 4, 9);
        };
        drawSneaker(cx - 32, cy - 6 + wobble, -1);
        drawSneaker(cx + 32, cy - 2 - wobble, 1);
      } else {
        const py = cy + 6 - bob;
        g.fillStyle(8046415, 1);
        g.lineStyle(2.5, 2364683, 1);
        g.fillCircle(cx, py + 12, 28);
        g.fillCircle(cx, py - 14, 18);
        g.strokeCircle(cx, py + 12, 28);
        g.strokeCircle(cx, py - 14, 18);
        g.fillStyle(8046415, 1);
        g.fillEllipse(cx, py + 2, 44, 44);
        g.fillStyle(13956520, 0.85);
        g.fillEllipse(cx - 10, py + 6, 8, 16);
        g.lineStyle(4, 6044692, 1);
        g.lineBetween(cx, py - 30, cx + 4, py - 46);
        g.fillStyle(3902535, 1);
        g.fillEllipse(cx + 15, py - 40, 20, 10);
      }
    }
    // 6. BLUE SEA / SEE
    drawBlueSeaScene(g, ix, iy, iw, ih, cx, groundY, t, isMistake, isSuccess) {
      const bob = Math.sin(t * 3.5) * 6 + (isSuccess ? Math.abs(Math.sin(t * 9)) * 6 : 0);
      const bx = cx + Math.sin(t * 1.4) * 14;
      const by = groundY - 20 + bob;
      g.lineStyle(4, 6044692, 1);
      g.lineBetween(bx, by - 16, bx, by - 96);
      g.fillStyle(16775654, 1);
      g.lineStyle(2, 2364683, 1);
      g.fillTriangle(bx + 2, by - 94, bx + 54, by - 26, bx + 2, by - 26);
      g.strokeTriangle(bx + 2, by - 94, bx + 54, by - 26, bx + 2, by - 26);
      g.fillStyle(14240573, 1);
      g.fillTriangle(bx - 2, by - 84, bx - 40, by - 28, bx - 2, by - 28);
      g.strokeTriangle(bx - 2, by - 84, bx - 40, by - 28, bx - 2, by - 28);
      g.fillStyle(9194023, 1);
      g.beginPath();
      g.moveTo(bx - 52, by - 18);
      g.lineTo(bx + 54, by - 18);
      g.lineTo(bx + 36, by + 10);
      g.lineTo(bx - 38, by + 10);
      g.closePath();
      g.fillPath();
      g.strokePath();
      if (isMistake) {
        const blink = Math.sin(t * 6) > 0.88 ? 0.15 : 1;
        const lookX = Math.sin(t * 3) * 8;
        const drawEye = (ex, ey) => {
          g.fillStyle(16777215, 1);
          g.lineStyle(3, 2364683, 1);
          g.fillEllipse(ex, ey, 78, 56 * blink);
          g.strokeEllipse(ex, ey, 78, 56 * blink);
          if (blink > 0.3) {
            g.fillStyle(3835592, 1);
            g.fillCircle(ex + lookX, ey - 4, 16);
            g.fillStyle(1313541, 1);
            g.fillCircle(ex + lookX, ey - 4, 8);
            g.fillStyle(16777215, 1);
            g.fillCircle(ex + lookX - 4, ey - 9, 3.5);
          }
        };
        drawEye(cx - 56, groundY + 4);
        drawEye(cx + 56, groundY + 4);
      } else {
        g.fillStyle(2984132, 1);
        g.fillRect(ix, groundY - 4, iw, iy + ih - (groundY - 4));
        g.fillStyle(5155040, 1);
        for (let w = 0; w < 8; w++) {
          const wx = ix + (w * 54 + t * 28) % (iw + 40) - 20;
          g.fillEllipse(wx, groundY + 2, 56, 18);
        }
        g.fillStyle(1862046, 1);
        for (let w = 0; w < 7; w++) {
          const wx = ix + (w * 60 - t * 20 + 400) % (iw + 40) - 20;
          g.fillEllipse(wx, groundY + 24, 62, 16);
        }
      }
    }
    // 7. WRITE / RIGHT CARD
    drawWriteCardScene(g, ix, iy, iw, ih, cx, cy, t, isMistake, isSuccess) {
      g.fillStyle(16775656, 1);
      g.lineStyle(2.5, 2364683, 1);
      g.fillRoundedRect(cx - 108, cy - 64, 216, 128, 6);
      g.strokeRoundedRect(cx - 108, cy - 64, 216, 128, 6);
      g.fillStyle(14248786, 1);
      g.fillRect(cx + 68, cy - 52, 26, 30);
      g.lineStyle(1.5, 2364683, 1);
      g.strokeRect(cx + 68, cy - 52, 26, 30);
      g.lineStyle(2, 9402976, 0.7);
      g.lineBetween(cx - 88, cy + 4, cx + 48, cy + 4);
      g.lineBetween(cx - 88, cy + 32, cx + 48, cy + 32);
      if (isMistake) {
        const slam = Math.sin(t * 16) * 5;
        g.fillStyle(2657355, 1);
        g.lineStyle(3, 2364683, 1);
        g.fillRoundedRect(cx - 84 + slam, cy - 36, 168, 72, 10);
        g.strokeRoundedRect(cx - 84 + slam, cy - 36, 168, 72, 10);
        g.fillStyle(16777215, 1);
        g.fillRect(cx - 56 + slam, cy - 11, 74, 22);
        g.fillTriangle(
          cx + 14 + slam,
          cy - 26,
          cx + 62 + slam,
          cy,
          cx + 14 + slam,
          cy + 26
        );
      } else {
        const progress = t * 0.7 % 1;
        const penX = cx - 76 + progress * 108;
        const penY = cy - 4 + Math.sin(progress * Math.PI * 8) * 6;
        g.lineStyle(3, 1914199, 1);
        g.beginPath();
        const steps = Math.max(2, Math.floor(progress * 24));
        for (let i = 0; i <= steps; i++) {
          const p = i / 24;
          const sx = cx - 76 + p * 108;
          const sy = cy - 4 + Math.sin(p * Math.PI * 8) * 6;
          if (i === 0) g.moveTo(sx, sy);
          else g.lineTo(sx, sy);
        }
        g.strokePath();
        const lift = isSuccess ? -6 : 0;
        g.lineStyle(9, 2832970, 1);
        g.lineBetween(penX + 4, penY - 6 + lift, penX + 54, penY - 64 + lift);
        g.fillStyle(14263868, 1);
        g.fillTriangle(penX, penY + lift, penX + 12, penY - 6 + lift, penX + 6, penY - 16 + lift);
      }
    }
    // 8. TONGUE TWISTER #1: THEY'RE / THEIR / THERE PICNIC
    drawPicnicScene(g, ix, iy, iw, ih, cx, groundY, t, isMistake, isSuccess) {
      g.fillStyle(8045163, 1);
      g.fillRect(ix, groundY, iw, iy + ih - groundY);
      g.lineStyle(2, 2364683, 1);
      g.lineBetween(ix, groundY, ix + iw, groundY);
      const bob = Math.abs(Math.sin(t * 5)) * 5 + (isSuccess ? 6 : 0);
      const drawFriend = (fx, shirt) => {
        g.fillStyle(shirt, 1);
        g.lineStyle(2, 2364683, 1);
        g.fillRoundedRect(fx - 18, groundY - 78 - bob, 36, 46, 10);
        g.strokeRoundedRect(fx - 18, groundY - 78 - bob, 36, 46, 10);
        g.lineStyle(6, 3886443, 1);
        g.lineBetween(fx - 8, groundY - 32 - bob, fx - 10, groundY + 2);
        g.lineBetween(fx + 8, groundY - 32 - bob, fx + 10, groundY + 2);
        g.fillStyle(16107678, 1);
        g.lineStyle(2, 2364683, 1);
        g.fillCircle(fx, groundY - 98 - bob, 18);
        g.strokeCircle(fx, groundY - 98 - bob, 18);
        g.fillStyle(2364683, 1);
        g.fillCircle(fx - 5, groundY - 100 - bob, 2.2);
        g.fillCircle(fx + 5, groundY - 100 - bob, 2.2);
      };
      if (isMistake && this.wrongWord === "there") {
        const sway = Math.sin(t * 14) * 8;
        g.fillStyle(9198130, 1);
        g.lineStyle(2.5, 2364683, 1);
        g.fillRect(cx - 8 + sway, groundY - 134, 16, 136);
        g.strokeRect(cx - 8 + sway, groundY - 134, 16, 136);
        g.fillStyle(15913876, 1);
        g.fillRoundedRect(cx - 64 + sway, groundY - 122, 128, 30, 6);
        g.strokeRoundedRect(cx - 64 + sway, groundY - 122, 128, 30, 6);
      } else {
        drawFriend(cx - 58, 13189944);
        drawFriend(cx + 58, 3434652);
      }
      const basketY = groundY - 46 - bob;
      g.lineStyle(4, 8013854, 1);
      g.beginPath();
      g.arc(cx, basketY, 22, Math.PI, 0);
      g.strokePath();
      g.fillStyle(14261074, 1);
      g.lineStyle(2.5, 2364683, 1);
      g.fillRoundedRect(cx - 32, basketY, 64, 34, 8);
      g.strokeRoundedRect(cx - 32, basketY, 64, 34, 8);
      g.fillStyle(14238520, 1);
      g.fillRect(cx - 28, basketY - 2, 56, 8);
      if (isMistake && this.wrongWord !== "there") {
        const pop = Math.abs(Math.sin(t * 14)) * 14;
        g.fillStyle(16769357, 1);
        g.lineStyle(2, 2364683, 1);
        g.fillCircle(cx - 14, basketY - 18 - pop, 12);
        g.strokeCircle(cx - 14, basketY - 18 - pop, 12);
        g.fillCircle(cx + 14, basketY - 18 - pop, 12);
        g.strokeCircle(cx + 14, basketY - 18 - pop, 12);
      }
    }
    // 9. TONGUE TWISTER #2: TWO / TO / TOO TWINS AT THE PARK
    drawTwinsParkScene(g, ix, iy, iw, ih, cx, groundY, t, isMistake, isSuccess) {
      g.fillStyle(8045163, 1);
      g.fillRect(ix, groundY, iw, iy + ih - groundY);
      g.lineStyle(2, 2364683, 1);
      g.lineBetween(ix, groundY, ix + iw, groundY);
      g.lineStyle(6, 5208644, 1);
      g.lineBetween(ix + iw - 74, groundY, ix + iw - 74, groundY - 88);
      g.lineBetween(ix + iw - 20, groundY, ix + iw - 20, groundY - 88);
      g.beginPath();
      g.arc(ix + iw - 47, groundY - 88, 27, Math.PI, 0);
      g.strokePath();
      const walk = Math.abs(Math.sin(t * 6)) * 5 + (isSuccess ? 6 : 0);
      const drawTwin = (tx) => {
        g.fillStyle(15244092, 1);
        g.lineStyle(2, 2364683, 1);
        g.fillRoundedRect(tx - 14, groundY - 64 - walk, 28, 38, 8);
        g.strokeRoundedRect(tx - 14, groundY - 64 - walk, 28, 38, 8);
        g.lineStyle(5, 3886443, 1);
        g.lineBetween(tx - 6, groundY - 26 - walk, tx - 8, groundY + 2);
        g.lineBetween(tx + 6, groundY - 26 - walk, tx + 8, groundY + 2);
        g.fillStyle(16107678, 1);
        g.lineStyle(2, 2364683, 1);
        g.fillCircle(tx, groundY - 80 - walk, 15);
        g.strokeCircle(tx, groundY - 80 - walk, 15);
      };
      drawTwin(cx - 56);
      drawTwin(cx - 14);
      g.fillStyle(9198130, 1);
      g.lineStyle(2, 2364683, 1);
      g.fillEllipse(cx - 104, groundY - 18 - walk * 0.7, 34, 20);
      g.strokeEllipse(cx - 104, groundY - 18 - walk * 0.7, 34, 20);
      g.fillCircle(cx - 88, groundY - 28 - walk * 0.7, 11);
      g.strokeCircle(cx - 88, groundY - 28 - walk * 0.7, 11);
      if (isMistake) {
        const bounce = Math.abs(Math.sin(t * 14)) * 12;
        if (this.wrongWord === "too") {
          const colors = [14238520, 3835592, 16765503, 8046415, 10243532];
          for (let i = 0; i < 5; i++) {
            g.fillStyle(colors[i], 1);
            g.fillCircle(cx - 60 + i * 24, groundY - 134 - bounce - i % 2 * 10, 16);
            g.lineStyle(2, 2364683, 1);
            g.strokeCircle(cx - 60 + i * 24, groundY - 134 - bounce - i % 2 * 10, 16);
          }
        } else {
          g.fillStyle(16769357, 1);
          g.lineStyle(3, 9379092, 1);
          g.fillRoundedRect(cx - 28, groundY - 136 - bounce, 64, 52, 10);
          g.strokeRoundedRect(cx - 28, groundY - 136 - bounce, 64, 52, 10);
        }
      }
    }
    // 10. GRAND FINALE: THEY'RE / THEIR / THERE SAILORS
    drawSailorsScene(g, ix, iy, iw, ih, cx, groundY, t, isMistake, isSuccess) {
      const bob = Math.sin(t * 3.8) * 5 + (isSuccess ? 6 : 0);
      g.fillStyle(15454082, 1);
      g.lineStyle(2, 2364683, 1);
      g.fillEllipse(ix + iw - 54, groundY - 4, 88, 36);
      g.strokeEllipse(ix + iw - 54, groundY - 4, 88, 36);
      g.lineStyle(5, 8013854, 1);
      g.lineBetween(ix + iw - 58, groundY - 14, ix + iw - 48, groundY - 64);
      g.fillStyle(5156187, 1);
      g.fillEllipse(ix + iw - 62, groundY - 64, 30, 11);
      g.fillEllipse(ix + iw - 36, groundY - 62, 30, 11);
      g.lineStyle(4, 13187890, 1);
      g.lineBetween(ix + iw - 74, groundY - 16, ix + iw - 62, groundY - 4);
      g.lineBetween(ix + iw - 62, groundY - 16, ix + iw - 74, groundY - 4);
      const bx = cx - 44;
      const by = groundY - 14 + bob;
      g.lineStyle(4, 6044692, 1);
      g.lineBetween(bx, by - 16, bx, by - 88);
      g.fillStyle(16775654, 1);
      g.lineStyle(2, 2364683, 1);
      g.fillTriangle(bx + 2, by - 86, bx + 46, by - 26, bx + 2, by - 26);
      g.strokeTriangle(bx + 2, by - 86, bx + 46, by - 26, bx + 2, by - 26);
      for (const sx of [bx - 22, bx + 12]) {
        g.fillStyle(16107678, 1);
        g.fillCircle(sx, by - 32, 10);
        g.strokeCircle(sx, by - 32, 10);
        g.fillStyle(16777215, 1);
        g.fillRect(sx - 9, by - 44, 18, 6);
      }
      g.fillStyle(13187890, 1);
      g.beginPath();
      g.moveTo(bx - 48, by - 18);
      g.lineTo(bx + 48, by - 18);
      g.lineTo(bx + 34, by + 8);
      g.lineTo(bx - 36, by + 8);
      g.closePath();
      g.fillPath();
      g.strokePath();
      if (isMistake) {
        const spin = Math.sin(t * 18) * 10;
        g.fillStyle(15913876, 1);
        g.lineStyle(2.5, 9379092, 1);
        g.fillRoundedRect(bx - 44 + spin, by - 72, 88, 26, 6);
        g.strokeRoundedRect(bx - 44 + spin, by - 72, 88, 26, 6);
      }
      g.fillStyle(2984132, 1);
      g.fillRect(ix, groundY - 2, iw, iy + ih - (groundY - 2));
      g.fillStyle(5155040, 1);
      for (let w = 0; w < 8; w++) {
        const wx = ix + (w * 54 + t * 26) % (iw + 40) - 20;
        g.fillEllipse(wx, groundY + 4, 54, 16);
      }
    }
  };

  // src/data/dispatches.ts
  var CABLE_PALETTE = {
    crimson: { hex: "#c94338", num: 13189944 },
    cobalt: { hex: "#34689c", num: 3434652 },
    emerald: { hex: "#2f825b", num: 3113563 },
    ochre: { hex: "#c98824", num: 13207588 },
    plum: { hex: "#7f4485", num: 8340613 }
  };
  var DISPATCHES = [
    {
      id: "bare_feet",
      code: "DISPATCH #01",
      sender: "RANGER BARNABY",
      isTongueTwister: false,
      crackleEnabled: false,
      comicId: "bare_feet",
      segments: [
        { type: "text", text: "The hiker walked with " },
        { type: "blank", blankIndex: 0, answer: "bare" },
        { type: "text", text: " feet on the trail." }
      ],
      choices: [
        { id: "c1", word: "bare", color: CABLE_PALETTE.cobalt.num, colorHex: CABLE_PALETTE.cobalt.hex },
        { id: "c2", word: "bear", color: CABLE_PALETTE.crimson.num, colorHex: CABLE_PALETTE.crimson.hex }
      ],
      wrongGags: {
        bear: {
          headline: "BEAR FEET?!",
          subline: "GRRR! Those fuzzy paws will not fit in boots!",
          sfx: "boing"
        }
      },
      hint: 'Hint: "bare" means uncovered; "bear" is the furry forest animal.'
    },
    {
      id: "flower_pot",
      code: "DISPATCH #02",
      sender: "GARDENER MAYA",
      isTongueTwister: false,
      crackleEnabled: false,
      comicId: "flower_pot",
      segments: [
        { type: "text", text: "Maya watered the bright " },
        { type: "blank", blankIndex: 0, answer: "flower" },
        { type: "text", text: " in the pot." }
      ],
      choices: [
        { id: "c1", word: "flour", color: CABLE_PALETTE.ochre.num, colorHex: CABLE_PALETTE.ochre.hex },
        { id: "c2", word: "flower", color: CABLE_PALETTE.emerald.num, colorHex: CABLE_PALETTE.emerald.hex }
      ],
      wrongGags: {
        flour: {
          headline: "FLOUR POT?!",
          subline: "POOF! A baker's sack of dough powder erupted!",
          sfx: "boing"
        }
      },
      hint: 'Hint: "flower" grows in a garden; "flour" is used for baking.'
    },
    {
      id: "brave_knight",
      code: "DISPATCH #03",
      sender: "ROYAL HERALD",
      isTongueTwister: false,
      crackleEnabled: false,
      comicId: "brave_knight",
      segments: [
        { type: "text", text: "The brave " },
        { type: "blank", blankIndex: 0, answer: "knight" },
        { type: "text", text: " rode a white horse." }
      ],
      choices: [
        { id: "c1", word: "night", color: CABLE_PALETTE.plum.num, colorHex: CABLE_PALETTE.plum.hex },
        { id: "c2", word: "knight", color: CABLE_PALETTE.cobalt.num, colorHex: CABLE_PALETTE.cobalt.hex }
      ],
      wrongGags: {
        night: {
          headline: "SLEEPY NIGHT?!",
          subline: "ZZZ... The starry moon is snoring in the saddle!",
          sfx: "buzz"
        }
      },
      hint: 'Hint: "knight" is an armored hero; "night" is when the stars come out.'
    },
    {
      id: "puppy_tail",
      code: "DISPATCH #04",
      sender: "KENNEL CLUB",
      isTongueTwister: false,
      crackleEnabled: true,
      comicId: "puppy_tail",
      segments: [
        { type: "text", text: "The happy puppy wagged its fluffy " },
        { type: "blank", blankIndex: 0, answer: "tail" },
        { type: "text", text: "." }
      ],
      choices: [
        { id: "c1", word: "tail", color: CABLE_PALETTE.ochre.num, colorHex: CABLE_PALETTE.ochre.hex },
        { id: "c2", word: "tale", color: CABLE_PALETTE.crimson.num, colorHex: CABLE_PALETTE.crimson.hex }
      ],
      wrongGags: {
        tale: {
          headline: "FAIRY TALE?!",
          subline: "FLAP! A storybook is wagging behind the pup!",
          sfx: "boing"
        }
      },
      hint: 'Hint: "tail" is part of an animal; "tale" is a story.'
    },
    {
      id: "lunch_pear",
      code: "DISPATCH #05",
      sender: "CAFETERIA CHEF",
      isTongueTwister: false,
      crackleEnabled: true,
      comicId: "lunch_pear",
      segments: [
        { type: "text", text: "Leo packed a juicy green " },
        { type: "blank", blankIndex: 0, answer: "pear" },
        { type: "text", text: " for lunch." }
      ],
      choices: [
        { id: "c1", word: "pair", color: CABLE_PALETTE.crimson.num, colorHex: CABLE_PALETTE.crimson.hex },
        { id: "c2", word: "pear", color: CABLE_PALETTE.emerald.num, colorHex: CABLE_PALETTE.emerald.hex }
      ],
      wrongGags: {
        pair: {
          headline: "SHOE LUNCH?!",
          subline: "SQUEAK! A pair of sneakers will not taste sweet!",
          sfx: "boing"
        }
      },
      hint: 'Hint: "pear" is a sweet fruit; "pair" means two matching things.'
    },
    {
      id: "blue_sea",
      code: "DISPATCH #06",
      sender: "CAPTAIN FINN",
      isTongueTwister: false,
      crackleEnabled: true,
      comicId: "blue_sea",
      segments: [
        { type: "text", text: "The sailboat drifted across the blue " },
        { type: "blank", blankIndex: 0, answer: "sea" },
        { type: "text", text: "." }
      ],
      choices: [
        { id: "c1", word: "see", color: CABLE_PALETTE.plum.num, colorHex: CABLE_PALETTE.plum.hex },
        { id: "c2", word: "sea", color: CABLE_PALETTE.cobalt.num, colorHex: CABLE_PALETTE.cobalt.hex }
      ],
      wrongGags: {
        see: {
          headline: "GIANT EYES?!",
          subline: "BLINK! Giant eyeballs are staring up at the hull!",
          sfx: "buzz"
        }
      },
      hint: 'Hint: "sea" is the ocean; "see" means to look with your eyes.'
    },
    {
      id: "write_card",
      code: "DISPATCH #07",
      sender: "POSTMASTER DOT",
      isTongueTwister: false,
      crackleEnabled: true,
      comicId: "write_card",
      segments: [
        { type: "text", text: "Please " },
        { type: "blank", blankIndex: 0, answer: "write" },
        { type: "text", text: " your name on the card." }
      ],
      choices: [
        { id: "c1", word: "right", color: CABLE_PALETTE.emerald.num, colorHex: CABLE_PALETTE.emerald.hex },
        { id: "c2", word: "write", color: CABLE_PALETTE.cobalt.num, colorHex: CABLE_PALETTE.cobalt.hex }
      ],
      wrongGags: {
        right: {
          headline: "TURN RIGHT?!",
          subline: "CLANG! A giant traffic arrow slammed onto the card!",
          sfx: "boing"
        }
      },
      hint: 'Hint: "write" means putting words on paper; "right" is a direction.'
    },
    {
      id: "picnic_their",
      code: "DISPATCH #08",
      sender: "PARKS OFFICE",
      isTongueTwister: true,
      crackleEnabled: true,
      comicId: "picnic_their",
      segments: [
        { type: "blank", blankIndex: 0, answer: "They're" },
        { type: "text", text: " bringing " },
        { type: "blank", blankIndex: 1, answer: "their" },
        { type: "text", text: " picnic basket!" }
      ],
      choices: [
        { id: "c1", word: "their", color: CABLE_PALETTE.ochre.num, colorHex: CABLE_PALETTE.ochre.hex },
        { id: "c2", word: "there", color: CABLE_PALETTE.crimson.num, colorHex: CABLE_PALETTE.crimson.hex },
        { id: "c3", word: "They're", color: CABLE_PALETTE.cobalt.num, colorHex: CABLE_PALETTE.cobalt.hex }
      ],
      wrongGags: {
        there: {
          headline: "OVER THERE?!",
          subline: "A giant wooden signpost is trying to carry lunch!",
          sfx: "boing"
        },
        their: {
          headline: "TANGLED TAGS?!",
          subline: '"Their" shows ownership \u2014 it cannot start "They are"!',
          sfx: "buzz"
        },
        "They're": {
          headline: "WHO IS INSIDE?!",
          subline: `"They're" means "they are" \u2014 tiny twins popped out!`,
          sfx: "boing"
        }
      },
      hint: `Hint: "They're" = they are; "their" = belongs to them; "there" = a place.`
    },
    {
      id: "twins_park",
      code: "DISPATCH #09",
      sender: "TOWN GAZETTE",
      isTongueTwister: true,
      crackleEnabled: true,
      comicId: "twins_park",
      segments: [
        { type: "text", text: "The " },
        { type: "blank", blankIndex: 0, answer: "two" },
        { type: "text", text: " twins walked " },
        { type: "blank", blankIndex: 1, answer: "to" },
        { type: "text", text: " the park, and the pup came " },
        { type: "blank", blankIndex: 2, answer: "too" },
        { type: "text", text: "!" }
      ],
      choices: [
        { id: "c1", word: "to", color: CABLE_PALETTE.cobalt.num, colorHex: CABLE_PALETTE.cobalt.hex },
        { id: "c2", word: "too", color: CABLE_PALETTE.plum.num, colorHex: CABLE_PALETTE.plum.hex },
        { id: "c3", word: "two", color: CABLE_PALETTE.emerald.num, colorHex: CABLE_PALETTE.emerald.hex }
      ],
      wrongGags: {
        two: {
          headline: "GIANT NUMBER 2?!",
          subline: 'BONK! A giant wooden numeral "2" dropped from the sky!',
          sfx: "boing"
        },
        too: {
          headline: "TOO MANY BALLOONS?!",
          subline: "WHOOSH! Way too many balloons lifted them up!",
          sfx: "boing"
        },
        to: {
          headline: "POSTAGE STAMP?!",
          subline: 'SLAP! A "TO:" shipping label stuck right on the pup!',
          sfx: "buzz"
        }
      },
      hint: 'Hint: "two" = number 2; "to" = direction; "too" = also / as well.'
    },
    {
      id: "sailors_there",
      code: "DISPATCH #10",
      sender: "HARBOR MASTER",
      isTongueTwister: true,
      crackleEnabled: true,
      comicId: "sailors_there",
      segments: [
        { type: "blank", blankIndex: 0, answer: "They're" },
        { type: "text", text: " sailing " },
        { type: "blank", blankIndex: 1, answer: "their" },
        { type: "text", text: " red boat right over " },
        { type: "blank", blankIndex: 2, answer: "there" },
        { type: "text", text: "!" }
      ],
      choices: [
        { id: "c1", word: "there", color: CABLE_PALETTE.crimson.num, colorHex: CABLE_PALETTE.crimson.hex },
        { id: "c2", word: "They're", color: CABLE_PALETTE.cobalt.num, colorHex: CABLE_PALETTE.cobalt.hex },
        { id: "c3", word: "their", color: CABLE_PALETTE.ochre.num, colorHex: CABLE_PALETTE.ochre.hex }
      ],
      wrongGags: {
        there: {
          headline: "LOST SIGNPOST?!",
          subline: "A giant arrow sign grabbed the oars and spun in circles!",
          sfx: "boing"
        },
        their: {
          headline: "OWNERSHIP MIX-UP!",
          subline: "A floating brass name tag tangled up the rigging!",
          sfx: "buzz"
        },
        "They're": {
          headline: "TOO MANY CAPTAINS!",
          subline: `"They're" means "they are" \u2014 extra sailors popped up!`,
          sfx: "boing"
        }
      },
      hint: `Hint: "They're" = they are; "their" = belongs to them; "there" = that spot.`
    }
  ];

  // src/scenes/SwitchboardScene.ts
  var SAVE_KEY = "homophone_switchboard_save";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestAccuracy: 0,
    shiftsCompleted: 0
  };
  var SwitchboardScene = class extends import_phaser2.default.Scene {
    sfx;
    comic;
    saveData = { ...DEFAULT_SAVE };
    // Background & desk props
    deskBg;
    trayGfx;
    telegraphKeyProp;
    // HUD
    hudBg;
    hudDispatchText;
    hudTwisterBadge;
    hudScoreText;
    hudAccText;
    muteBtn;
    muteBtnBg;
    muteBtnText;
    // Telegram card & sentence frame
    telegramContainer;
    telegramBg;
    telegramHeaderText;
    telegramSenderText;
    telegramHintText;
    sentenceTexts = [];
    sockets = [];
    stampContainer;
    // Cables & FX
    cableGfx;
    sparkGfx;
    cables = [];
    sparks = [];
    selectedCableId = null;
    draggingCable = null;
    dragStartX = 0;
    dragStartY = 0;
    dragMoved = false;
    // Crackle alert
    crackleAlert;
    crackleAlertBg;
    crackleAlertText;
    // Overlays
    titleOverlay;
    titleDim;
    titleHighScoreText;
    endOverlay;
    endDim;
    endStatsText;
    endRankText;
    // Game state
    screen = "title";
    isPaused = false;
    dispatchOrder = [];
    dispatchIndex = 0;
    score = 0;
    streak = 0;
    bestStreak = 0;
    attempts = 0;
    correctCount = 0;
    dispatchSolved = false;
    advanceTimer = 0;
    mistakeTimer = 0;
    crackleCooldown = 7;
    crackleActiveTimer = 0;
    crackleScrambleTick = 0;
    animClock = 0;
    // Cached layout rects
    viewW = 1280;
    viewH = 720;
    telegramRect = { x: 0, y: 0, w: 500, h: 320 };
    trayRect = { x: 0, y: 0, w: 1280, h: 120 };
    // Bound resize handler for clean teardown
    onResizeBound;
    constructor() {
      super({ key: "SwitchboardScene" });
    }
    preload() {
      this.load.image("desk_bg", "assets/backgrounds/desk_bg.png");
      this.load.image("brass_plug", "assets/sprites/brass_plug.png");
      this.load.image("brass_socket", "assets/sprites/brass_socket.png");
      this.load.image("telegraph_key", "assets/sprites/telegraph_key.png");
      this.load.image("indicator_lamp", "assets/sprites/indicator_lamp.png");
    }
    create() {
      this.screen = "title";
      this.isPaused = false;
      this.dispatchOrder = [...DISPATCHES];
      this.dispatchIndex = 0;
      this.score = 0;
      this.streak = 0;
      this.bestStreak = 0;
      this.attempts = 0;
      this.correctCount = 0;
      this.dispatchSolved = false;
      this.advanceTimer = 0;
      this.mistakeTimer = 0;
      this.crackleActiveTimer = 0;
      this.selectedCableId = null;
      this.draggingCable = null;
      this.sparks = [];
      this.sfx = new SoundFX();
      loadState(SAVE_KEY, DEFAULT_SAVE).then((loaded) => {
        if (loaded && typeof loaded === "object") {
          this.saveData = {
            schemaVersion: 1,
            highScore: Number.isFinite(loaded.highScore) ? loaded.highScore : 0,
            bestAccuracy: Number.isFinite(loaded.bestAccuracy) ? loaded.bestAccuracy : 0,
            shiftsCompleted: Number.isFinite(loaded.shiftsCompleted) ? loaded.shiftsCompleted : 0
          };
          this.refreshTitleHighScore();
        }
      }).catch(() => {
      });
      this.deskBg = this.add.image(0, 0, "desk_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.trayGfx = this.add.graphics().setDepth(2);
      this.telegraphKeyProp = this.add.image(0, 0, "telegraph_key").setDepth(4).setInteractive({ useHandCursor: true });
      this.telegraphKeyProp.on("pointerdown", () => {
        this.sfx.unlockAndStartBgm();
        this.sfx.playMorseBeep(0.085, 710);
        this.spawnSparks(this.telegraphKeyProp.x, this.telegraphKeyProp.y - 10, 16769357, 6);
        this.tweens.add({
          targets: this.telegraphKeyProp,
          scaleX: this.telegraphKeyProp.scaleX * 0.92,
          scaleY: this.telegraphKeyProp.scaleY * 0.92,
          duration: 60,
          yoyo: true
        });
      });
      this.comic = new ComicRenderer(this);
      this.comic.container.setDepth(10);
      this.buildTelegramFrame();
      this.cableGfx = this.add.graphics().setDepth(24);
      this.sparkGfx = this.add.graphics().setDepth(35);
      this.buildCrackleAlert();
      this.buildHud();
      this.buildTitleOverlay();
      this.buildEndOverlay();
      this.bindInputHandlers();
      this.viewW = this.scale.width;
      this.viewH = this.scale.height;
      this.loadDispatch(0, false);
      this.layout(this.viewW, this.viewH);
      this.onResizeBound = (gameSize) => {
        this.viewW = gameSize.width;
        this.viewH = gameSize.height;
        this.layout(this.viewW, this.viewH);
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
        this.sfx?.dispose();
      });
      this.registerGameHandle();
    }
    buildHud() {
      this.hudBg = this.add.graphics().setDepth(40);
      this.hudDispatchText = this.add.text(20, 24, "DISPATCH 1/10", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        color: "#f8e6ba",
        fontStyle: "bold"
      }).setOrigin(0, 0.5).setDepth(42);
      this.hudTwisterBadge = this.add.container(0, 24).setDepth(42).setVisible(false);
      const tbBg = this.add.graphics();
      tbBg.fillStyle(14240573, 1);
      tbBg.fillRoundedRect(-74, -12, 148, 24, 6);
      tbBg.lineStyle(1.5, 16769357, 1);
      tbBg.strokeRoundedRect(-74, -12, 148, 24, 6);
      const tbText = this.add.text(0, 0, "TONGUE TWISTER!", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        color: "#fff8d6",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      this.hudTwisterBadge.add([tbBg, tbText]);
      this.hudScoreText = this.add.text(0, 24, "SCORE: 0  |  STREAK: 0", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        color: "#ffe17d",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5).setDepth(42);
      this.hudAccText = this.add.text(0, 24, "ACC: 100%", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        color: "#d8f0c8",
        fontStyle: "bold"
      }).setOrigin(1, 0.5).setDepth(42);
      this.muteBtn = this.add.container(0, 24).setDepth(44);
      this.muteBtnBg = this.add.graphics();
      this.muteBtnText = this.add.text(0, 0, "SFX ON", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#2c1a0e",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      this.muteBtn.add([this.muteBtnBg, this.muteBtnText]);
      this.muteBtn.setInteractive(
        new import_phaser2.default.Geom.Rectangle(-38, -22, 76, 44),
        import_phaser2.default.Geom.Rectangle.Contains
      );
      if (this.muteBtn.input) {
        this.muteBtn.input.cursor = "pointer";
      }
      this.muteBtn.on("pointerdown", (pointer) => {
        pointer.event.stopPropagation();
        this.sfx.toggleMute();
        this.refreshMuteButton();
      });
      this.refreshMuteButton();
    }
    refreshMuteButton() {
      const muted = this.sfx.isMuted();
      this.muteBtnBg.clear();
      this.muteBtnBg.fillStyle(muted ? 9203284 : 15254644, 1);
      this.muteBtnBg.fillRoundedRect(-36, -15, 72, 30, 7);
      this.muteBtnBg.lineStyle(1.5, 4861714, 1);
      this.muteBtnBg.strokeRoundedRect(-36, -15, 72, 30, 7);
      this.muteBtnText.setText(muted ? "MUTED" : "SOUND");
    }
    buildTelegramFrame() {
      this.telegramContainer = this.add.container(0, 0).setDepth(12);
      this.telegramBg = this.add.graphics();
      this.telegramHeaderText = this.add.text(0, 0, "WESTERN HOMOPHONE TELEGRAPH", {
        fontFamily: "Spectral, serif",
        fontSize: "18px",
        color: "#3b2412",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      this.telegramSenderText = this.add.text(0, 0, "FROM: RANGER BARNABY", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#6b4728"
      }).setOrigin(0.5, 0.5);
      this.telegramHintText = this.add.text(0, 0, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#5c3c1e",
        align: "center"
      }).setOrigin(0.5, 0.5);
      this.stampContainer = this.add.container(0, 0).setDepth(30).setVisible(false);
      const stBg = this.add.graphics();
      stBg.fillStyle(16643551, 0.92);
      stBg.fillRoundedRect(-108, -28, 216, 56, 8);
      stBg.lineStyle(4, 12069153, 1);
      stBg.strokeRoundedRect(-108, -28, 216, 56, 8);
      stBg.lineStyle(1.5, 12069153, 0.9);
      stBg.strokeRoundedRect(-101, -21, 202, 42, 5);
      const stText = this.add.text(0, 0, "DELIVERED!", {
        fontFamily: "Spectral, serif",
        fontSize: "30px",
        color: "#b82921",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      this.stampContainer.add([stBg, stText]);
      this.stampContainer.setAngle(-9);
      this.telegramContainer.add([
        this.telegramBg,
        this.telegramHeaderText,
        this.telegramSenderText,
        this.telegramHintText
      ]);
    }
    buildCrackleAlert() {
      this.crackleAlert = this.add.container(0, 0).setDepth(34).setVisible(false);
      this.crackleAlertBg = this.add.graphics();
      this.crackleAlertBg.fillStyle(1912132, 0.94);
      this.crackleAlertBg.fillRoundedRect(-155, -15, 310, 30, 8);
      this.crackleAlertBg.lineStyle(2, 6087142, 1);
      this.crackleAlertBg.strokeRoundedRect(-155, -15, 310, 30, 8);
      this.crackleAlertText = this.add.text(0, 0, "STATIC SURGE! CABLES SCRAMBLED!", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#8cf7ff",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      this.crackleAlert.add([this.crackleAlertBg, this.crackleAlertText]);
    }
    buildTitleOverlay() {
      this.titleDim = this.add.rectangle(0, 0, 1280, 720, 1444870, 0.58).setOrigin(0.5, 0.5).setDepth(60).setInteractive();
      this.titleOverlay = this.add.container(0, 0).setDepth(65);
      const card = this.add.graphics();
      card.fillStyle(1313541, 0.65);
      card.fillRoundedRect(-256, -162, 520, 336, 18);
      card.fillStyle(12160316, 1);
      card.fillRoundedRect(-260, -168, 520, 336, 16);
      card.lineStyle(3, 5058832, 1);
      card.strokeRoundedRect(-260, -168, 520, 336, 16);
      card.fillStyle(16511964, 1);
      card.fillRoundedRect(-248, -156, 496, 312, 10);
      card.lineStyle(2, 9200427, 1);
      card.strokeRoundedRect(-240, -148, 480, 296, 7);
      for (const [rx, ry] of [
        [-252, -160],
        [252, -160],
        [-252, 160],
        [252, 160]
      ]) {
        card.fillStyle(16111242, 1);
        card.fillCircle(rx, ry, 4);
        card.lineStyle(1, 5058832, 1);
        card.strokeCircle(rx, ry, 4);
      }
      const kicker = this.add.text(0, -124, "WESTERN TELEGRAPH OFFICE \u2022 EST. 1924", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#7a5128",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      const title = this.add.text(0, -76, "HOMOPHONE\nSWITCHBOARD", {
        fontFamily: "Spectral, serif",
        fontSize: "40px",
        color: "#2c180a",
        fontStyle: "bold",
        align: "center",
        lineSpacing: -4
      }).setOrigin(0.5, 0.5);
      const isCoarse = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
      const howTo = isCoarse ? "Match the live comic panel!\nDrag or tap word plugs into telegram sockets." : "Match the live comic panel!\nDrag word plugs (or click plug \u2192 click socket).";
      const desc = this.add.text(0, 10, howTo, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        color: "#4a2e16",
        align: "center",
        lineSpacing: 5
      }).setOrigin(0.5, 0.5);
      this.titleHighScoreText = this.add.text(0, 52, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        color: "#9e2b25",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      const startBtn = this.createBrassButton(0, 104, 224, 52, "START SHIFT", () => {
        this.startShift(false);
      });
      this.titleOverlay.add([card, kicker, title, desc, this.titleHighScoreText, startBtn]);
    }
    refreshTitleHighScore() {
      if (this.saveData.highScore > 0) {
        this.titleHighScoreText.setText(
          `BEST SHIFT SCORE: ${this.saveData.highScore} (${this.saveData.bestAccuracy}% ACC)`
        );
      } else {
        this.titleHighScoreText.setText("10 DISPATCHES \u2022 WATCH OUT FOR STATIC SURGES!");
      }
    }
    buildEndOverlay() {
      this.endDim = this.add.rectangle(0, 0, 1280, 720, 1444870, 0.68).setOrigin(0.5, 0.5).setDepth(60).setInteractive().setVisible(false);
      this.endOverlay = this.add.container(0, 0).setDepth(65).setVisible(false);
      const card = this.add.graphics();
      card.fillStyle(12160316, 1);
      card.fillRoundedRect(-255, -172, 510, 344, 16);
      card.lineStyle(3, 5058832, 1);
      card.strokeRoundedRect(-255, -172, 510, 344, 16);
      card.fillStyle(16511964, 1);
      card.fillRoundedRect(-243, -160, 486, 320, 10);
      card.lineStyle(2, 9200427, 1);
      card.strokeRoundedRect(-235, -152, 470, 304, 7);
      const heading = this.add.text(0, -118, "SHIFT COMPLETE!", {
        fontFamily: "Spectral, serif",
        fontSize: "36px",
        color: "#2c180a",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      this.endRankText = this.add.text(0, -76, "RANK: MASTER TELEGRAPHIST", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        color: "#b82921",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      this.endStatsText = this.add.text(0, -4, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        color: "#3b2412",
        align: "center",
        lineSpacing: 8
      }).setOrigin(0.5, 0.5);
      const playAgainBtn = this.createBrassButton(-105, 104, 190, 48, "PLAY AGAIN", () => {
        this.startShift(false);
      });
      const shuffleBtn = this.createBrassButton(105, 104, 190, 48, "SHUFFLE SHIFT", () => {
        this.startShift(true);
      });
      this.endOverlay.add([
        card,
        heading,
        this.endRankText,
        this.endStatsText,
        playAgainBtn,
        shuffleBtn
      ]);
    }
    createBrassButton(x, y, w, h, label, onClick) {
      const btn = this.add.container(x, y);
      const bg = this.add.graphics();
      const drawBtn = (pressed, hover) => {
        bg.clear();
        const fill = pressed ? 12090914 : hover ? 15911011 : 14657854;
        bg.fillStyle(5058832, 1);
        bg.fillRoundedRect(-w / 2, -h / 2 + 3, w, h, 10);
        bg.fillStyle(fill, 1);
        bg.fillRoundedRect(-w / 2, -h / 2 + (pressed ? 2 : 0), w, h, 10);
        bg.lineStyle(2.5, 3875858, 1);
        bg.strokeRoundedRect(-w / 2, -h / 2 + (pressed ? 2 : 0), w, h, 10);
      };
      drawBtn(false, false);
      const txt = this.add.text(0, 0, label, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "16px",
        color: "#241409",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      btn.add([bg, txt]);
      btn.setInteractive(
        new import_phaser2.default.Geom.Rectangle(-w / 2, -h / 2, w, h),
        import_phaser2.default.Geom.Rectangle.Contains
      );
      if (btn.input) {
        btn.input.cursor = "pointer";
      }
      btn.on("pointerover", () => drawBtn(false, true));
      btn.on("pointerout", () => drawBtn(false, false));
      btn.on("pointerdown", (pointer) => {
        pointer.event.stopPropagation();
        drawBtn(true, true);
        this.sfx.unlockAndStartBgm();
        this.sfx.playPlugPickup();
        onClick();
      });
      btn.on("pointerup", () => drawBtn(false, true));
      return btn;
    }
    bindInputHandlers() {
      this.input.on("pointermove", (pointer) => {
        if (this.screen !== "playing" || !this.draggingCable) return;
        const dx = pointer.x - this.dragStartX;
        const dy = pointer.y - this.dragStartY;
        if (Math.hypot(dx, dy) > 8) {
          this.dragMoved = true;
        }
        if (this.dragMoved) {
          this.draggingCable.x = pointer.x;
          this.draggingCable.y = pointer.y;
          this.draggingCable.container.setPosition(pointer.x, pointer.y);
        }
      });
      this.input.on("pointerup", (pointer) => {
        if (this.screen !== "playing" || !this.draggingCable) return;
        const cable = this.draggingCable;
        this.draggingCable = null;
        cable.isDragging = false;
        if (this.dragMoved) {
          const target = this.findNearestOpenSocket(pointer.x, pointer.y, 78);
          if (target) {
            this.attemptPatch(cable, target);
          } else {
            this.returnCableHome(cable);
          }
          this.selectedCableId = null;
          this.updateCableHighlights();
        } else {
          if (this.selectedCableId === cable.choice.id) {
            this.selectedCableId = null;
          } else {
            this.selectedCableId = cable.choice.id;
          }
          this.returnCableHome(cable);
          this.updateCableHighlights();
        }
      });
      this.input.keyboard?.on("keydown", (ev) => {
        if (ev.code === "KeyM") {
          this.sfx.toggleMute();
          this.refreshMuteButton();
          return;
        }
        if (this.screen === "title" && (ev.code === "Space" || ev.code === "Enter")) {
          this.startShift(false);
          return;
        }
        if (this.screen === "gameover" && (ev.code === "Space" || ev.code === "Enter")) {
          this.startShift(false);
          return;
        }
        if (this.screen === "playing" && !this.dispatchSolved) {
          if (ev.code === "Digit1" || ev.code === "Digit2" || ev.code === "Digit3") {
            const idx = Number(ev.code.replace("Digit", "")) - 1;
            const cable = this.cables[idx];
            if (cable && cable.lockedSocketIndex === null) {
              this.sfx.unlockAndStartBgm();
              this.sfx.playPlugPickup();
              this.selectedCableId = cable.choice.id;
              this.updateCableHighlights();
            }
          } else if (ev.code === "Enter" || ev.code === "Space") {
            const selected = this.cables.find(
              (c) => c.choice.id === this.selectedCableId && c.lockedSocketIndex === null
            );
            const openSocket = this.sockets.find((s) => !s.filled);
            if (selected && openSocket) {
              this.attemptPatch(selected, openSocket);
            }
          }
        }
      });
    }
    startShift(shuffled) {
      this.sfx.unlockAndStartBgm();
      this.screen = "playing";
      this.isPaused = false;
      this.score = 0;
      this.streak = 0;
      this.bestStreak = 0;
      this.attempts = 0;
      this.correctCount = 0;
      this.dispatchIndex = 0;
      this.dispatchSolved = false;
      this.advanceTimer = 0;
      this.mistakeTimer = 0;
      this.crackleActiveTimer = 0;
      this.selectedCableId = null;
      this.draggingCable = null;
      this.dispatchOrder = [...DISPATCHES];
      if (shuffled) {
        for (let i = this.dispatchOrder.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [this.dispatchOrder[i], this.dispatchOrder[j]] = [
            this.dispatchOrder[j],
            this.dispatchOrder[i]
          ];
        }
      }
      this.titleDim.setVisible(false);
      this.titleOverlay.setVisible(false);
      this.endDim.setVisible(false);
      this.endOverlay.setVisible(false);
      this.loadDispatch(0, true);
      this.updateHud();
    }
    getCurrentDispatch() {
      return this.dispatchOrder[this.dispatchIndex] || DISPATCHES[0];
    }
    loadDispatch(index, playArrivalSfx) {
      this.dispatchIndex = index;
      const dispatch = this.getCurrentDispatch();
      this.dispatchSolved = false;
      this.advanceTimer = 0;
      this.mistakeTimer = 0;
      this.selectedCableId = null;
      this.draggingCable = null;
      this.crackleActiveTimer = 0;
      this.crackleCooldown = dispatch.isTongueTwister ? 5.8 : 7.5;
      this.crackleAlert.setVisible(false);
      this.stampContainer.setVisible(false);
      this.comic.setDispatch(dispatch.comicId);
      this.telegramHeaderText.setText(`WESTERN HOMOPHONE TELEGRAPH \u2014 ${dispatch.code}`);
      this.telegramSenderText.setText(`FROM: ${dispatch.sender}`);
      const isCoarse = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
      this.telegramHintText.setText(
        isCoarse ? "Drag a word plug (or tap plug \u2192 tap socket) to patch!" : "Drag a word plug into a brass socket (or click plug \u2192 click socket)."
      );
      this.telegramHintText.setColor("#5c3c1e");
      this.clearDispatchObjects();
      this.buildDispatchSentenceAndSockets(dispatch);
      this.buildDispatchCables(dispatch);
      this.layout(this.viewW, this.viewH);
      this.updateHud();
      if (playArrivalSfx) {
        this.sfx.playMorseArrival();
      }
    }
    clearDispatchObjects() {
      for (const t of this.sentenceTexts) {
        t.destroy();
      }
      this.sentenceTexts = [];
      for (const s of this.sockets) {
        s.sprite.destroy();
        s.lamp.destroy();
        s.slotBg.destroy();
        s.wordText.destroy();
        s.hitZone.destroy();
      }
      this.sockets = [];
      for (const c of this.cables) {
        c.container.destroy();
      }
      this.cables = [];
    }
    buildDispatchSentenceAndSockets(dispatch) {
      for (const seg of dispatch.segments) {
        if (seg.type === "text") {
          const txt = this.add.text(0, 0, seg.text, {
            fontFamily: "SpaceMono, monospace",
            fontSize: "18px",
            color: "#241409",
            fontStyle: "bold"
          }).setOrigin(0, 0.5).setDepth(16);
          this.sentenceTexts.push(txt);
        } else {
          const slotBg = this.add.graphics().setDepth(15);
          const sprite = this.add.image(0, 0, "brass_socket").setDepth(17);
          const lamp = this.add.image(0, 0, "indicator_lamp").setDepth(17).setTint(8153170);
          const wordText = this.add.text(0, 0, "______", {
            fontFamily: "SpaceMono, monospace",
            fontSize: "16px",
            color: "#7a5128",
            fontStyle: "bold"
          }).setOrigin(0.5, 0.5).setDepth(18);
          const hitZone = this.add.zone(0, 0, 108, 66).setDepth(19).setInteractive({ useHandCursor: true });
          const socketObj = {
            blankIndex: seg.blankIndex,
            answer: seg.answer,
            x: 0,
            y: 0,
            hitRadius: 54,
            filled: false,
            filledWord: "",
            filledCableId: null,
            mistakes: 0,
            sprite,
            lamp,
            slotBg,
            wordText,
            hitZone
          };
          hitZone.on("pointerdown", () => {
            if (this.screen !== "playing" || this.dispatchSolved || socketObj.filled) return;
            if (this.selectedCableId) {
              const cable = this.cables.find(
                (c) => c.choice.id === this.selectedCableId && c.lockedSocketIndex === null
              );
              if (cable) {
                this.attemptPatch(cable, socketObj);
              }
            }
          });
          this.sockets.push(socketObj);
        }
      }
    }
    buildDispatchCables(dispatch) {
      dispatch.choices.forEach((choice, idx) => {
        const container = this.add.container(0, 0).setDepth(26);
        const ringGfx = this.add.graphics();
        const plugImg = this.add.image(0, 0, "brass_plug").setScale(0.24);
        const labelBg = this.add.graphics();
        const labelText = this.add.text(0, -36, choice.word, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "16px",
          color: "#fff9e8",
          fontStyle: "bold"
        }).setOrigin(0.5, 0.5);
        container.add([ringGfx, plugImg, labelBg, labelText]);
        container.setInteractive(
          new import_phaser2.default.Geom.Rectangle(-56, -54, 112, 88),
          import_phaser2.default.Geom.Rectangle.Contains
        );
        if (container.input) {
          container.input.cursor = "grab";
        }
        const cableObj = {
          choice,
          index: idx,
          anchorX: 0,
          anchorY: 0,
          homeX: 0,
          homeY: 0,
          x: 0,
          y: 0,
          lockedSocketIndex: null,
          isDragging: false,
          isPoppingBack: false,
          popTimer: 0,
          popStartX: 0,
          popStartY: 0,
          container,
          plugImg,
          ringGfx,
          labelBg,
          labelText
        };
        container.on("pointerdown", (pointer) => {
          if (this.screen !== "playing" || this.dispatchSolved) return;
          if (cableObj.lockedSocketIndex !== null) return;
          this.sfx.unlockAndStartBgm();
          this.sfx.playPlugPickup();
          if (this.mistakeTimer > 0) {
            this.mistakeTimer = 0;
            this.comic.clearMistake();
          }
          cableObj.isDragging = true;
          cableObj.isPoppingBack = false;
          this.draggingCable = cableObj;
          this.dragStartX = pointer.x;
          this.dragStartY = pointer.y;
          this.dragMoved = false;
          container.setDepth(32);
        });
        this.drawCableBadge(cableObj, false);
        this.cables.push(cableObj);
      });
    }
    drawCableBadge(cable, selected) {
      const g = cable.ringGfx;
      const bg = cable.labelBg;
      g.clear();
      bg.clear();
      g.lineStyle(selected ? 5 : 4, cable.choice.color, 1);
      g.strokeCircle(0, 0, 31);
      if (selected) {
        g.lineStyle(3, 16769357, 1);
        g.strokeCircle(0, 0, 36);
      }
      const w = Math.max(82, cable.choice.word.length * 12 + 24);
      bg.fillStyle(cable.choice.color, 1);
      bg.fillRoundedRect(-w / 2, -52, w, 30, 8);
      bg.lineStyle(selected ? 3 : 2, selected ? 16769357 : 2364425, 1);
      bg.strokeRoundedRect(-w / 2, -52, w, 30, 8);
    }
    updateCableHighlights() {
      for (const c of this.cables) {
        const isSelected = c.choice.id === this.selectedCableId && c.lockedSocketIndex === null;
        this.drawCableBadge(c, isSelected);
        if (c.lockedSocketIndex === null && !c.isDragging && !c.isPoppingBack) {
          c.y = isSelected ? c.homeY - 10 : c.homeY;
          c.container.setPosition(c.x, c.y);
        }
      }
    }
    findNearestOpenSocket(x, y, maxDist) {
      let best = null;
      let bestDist = maxDist;
      for (const s of this.sockets) {
        if (s.filled) continue;
        const d = Math.hypot(x - s.x, y - s.y);
        if (d < bestDist) {
          bestDist = d;
          best = s;
        }
      }
      return best;
    }
    returnCableHome(cable) {
      cable.isPoppingBack = true;
      cable.popTimer = 0;
      cable.popStartX = cable.x;
      cable.popStartY = cable.y;
      cable.container.setDepth(26);
    }
    attemptPatch(cable, socket) {
      this.attempts += 1;
      this.selectedCableId = null;
      const isCorrect = cable.choice.word.toLowerCase() === socket.answer.toLowerCase();
      if (isCorrect) {
        this.correctCount += 1;
        this.streak += 1;
        this.bestStreak = Math.max(this.bestStreak, this.streak);
        const dispatch = this.getCurrentDispatch();
        const basePts = dispatch.isTongueTwister ? 150 : 100;
        this.score += basePts + Math.min(this.streak - 1, 8) * 25;
        socket.filled = true;
        socket.filledWord = socket.answer;
        socket.filledCableId = cable.choice.id;
        socket.wordText.setText(socket.answer).setColor("#1e5c32");
        socket.lamp.setTint(6550922);
        cable.lockedSocketIndex = socket.blankIndex;
        cable.x = socket.x;
        cable.y = socket.y + 18;
        cable.container.setPosition(cable.x, cable.y).setDepth(25);
        cable.labelText.setText(socket.answer);
        cable.labelText.setVisible(false);
        cable.labelBg.setVisible(false);
        cable.plugImg.setScale(0.18);
        cable.ringGfx.clear();
        cable.ringGfx.lineStyle(3, cable.choice.color, 1);
        cable.ringGfx.strokeCircle(0, 0, 22);
        this.sfx.playPlugSnap();
        this.spawnSparks(socket.x, socket.y, 16769357, 14);
        this.drawSocketBox(socket, false);
        this.mistakeTimer = 0;
        this.comic.clearMistake();
        if (this.sockets.every((s) => s.filled)) {
          this.onDispatchDelivered();
        }
      } else {
        this.streak = 0;
        socket.mistakes += 1;
        const dispatch = this.getCurrentDispatch();
        const gag = dispatch.wrongGags[cable.choice.word] || dispatch.wrongGags[cable.choice.word.toLowerCase()] || {
          headline: "MIXED SIGNALS!",
          subline: `"${cable.choice.word}" makes a goofy telegram here!`,
          sfx: "boing"
        };
        this.sfx.playWrongGag(gag.sfx);
        this.cameras.main.shake(180, 6e-3);
        this.spawnSparks(socket.x, socket.y, 16734535, 16);
        cable.x = socket.x;
        cable.y = socket.y + 10;
        cable.container.setPosition(cable.x, cable.y);
        this.returnCableHome(cable);
        this.comic.triggerMistake(cable.choice.word, gag.headline, gag.subline);
        this.mistakeTimer = 2.4;
        socket.lamp.setTint(16731469);
        this.time.delayedCall(550, () => {
          if (!socket.filled && socket.lamp.active) {
            socket.lamp.setTint(8153170);
          }
        });
        if (socket.mistakes >= 2) {
          this.telegramHintText.setText(dispatch.hint).setColor("#8f1d14");
        }
      }
      this.updateCableHighlights();
      this.updateHud();
    }
    onDispatchDelivered() {
      this.dispatchSolved = true;
      this.crackleActiveTimer = 0;
      this.crackleAlert.setVisible(false);
      this.sfx.playDeliveredChime();
      this.comic.triggerSuccess();
      this.spawnSparks(this.telegramRect.x, this.telegramRect.y, 16769357, 22);
      this.stampContainer.setPosition(this.telegramRect.x, this.telegramRect.y + 12).setScale(1.6).setAlpha(0).setVisible(true);
      this.tweens.add({
        targets: this.stampContainer,
        scaleX: 1,
        scaleY: 1,
        alpha: 1,
        duration: 210,
        ease: "Back.easeOut"
      });
      this.advanceTimer = 1.65;
    }
    finishShift() {
      this.screen = "gameover";
      this.sfx.playShiftComplete();
      const accuracy = this.getAccuracyPercent();
      const rank = accuracy >= 95 ? "MASTER TELEGRAPHIST" : accuracy >= 80 ? "CHIEF SWITCHBOARD OPERATOR" : "JUNIOR DISPATCH CLERK";
      const isNewBest = this.score > this.saveData.highScore;
      this.saveData = {
        schemaVersion: 1,
        highScore: Math.max(this.saveData.highScore, this.score),
        bestAccuracy: Math.max(this.saveData.bestAccuracy, accuracy),
        shiftsCompleted: this.saveData.shiftsCompleted + 1
      };
      saveState(SAVE_KEY, this.saveData).catch(() => {
      });
      this.endRankText.setText(`RANK: ${rank}`);
      this.endStatsText.setText(
        [
          `FINAL SCORE: ${this.score}${isNewBest ? "  (NEW BEST!)" : ""}`,
          `ACCURACY: ${accuracy}%  (${this.correctCount}/${this.attempts})`,
          `BEST STREAK: ${this.bestStreak}`,
          `DISPATCHES DELIVERED: ${this.dispatchOrder.length}/${this.dispatchOrder.length}`
        ].join("\n")
      );
      this.endDim.setVisible(true);
      this.endOverlay.setVisible(true);
      this.refreshTitleHighScore();
    }
    getAccuracyPercent() {
      if (this.attempts === 0) return 100;
      return Math.round(this.correctCount / this.attempts * 100);
    }
    updateHud() {
      const dispatch = this.getCurrentDispatch();
      this.hudDispatchText.setText(
        `DISPATCH ${this.dispatchIndex + 1}/${this.dispatchOrder.length}`
      );
      this.hudTwisterBadge.setVisible(dispatch.isTongueTwister);
      this.hudScoreText.setText(`SCORE: ${this.score}  |  STREAK: ${this.streak}`);
      this.hudAccText.setText(`ACC: ${this.getAccuracyPercent()}%`);
    }
    drawSocketBox(socket, hovered) {
      const g = socket.slotBg;
      g.clear();
      const w = 104;
      const h = 34;
      const fill = socket.filled ? 14677464 : hovered ? 16774064 : 16049345;
      const border = socket.filled ? 3113563 : hovered ? 13929216 : 9200427;
      g.fillStyle(fill, 1);
      g.fillRoundedRect(socket.x - w / 2, socket.y - 26, w, h, 7);
      g.lineStyle(hovered ? 3 : 2, border, 1);
      g.strokeRoundedRect(socket.x - w / 2, socket.y - 26, w, h, 7);
    }
    spawnSparks(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const a = Math.random() * Math.PI * 2;
        const spd = 60 + Math.random() * 140;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(a) * spd,
          vy: Math.sin(a) * spd,
          life: 0,
          maxLife: 0.25 + Math.random() * 0.25,
          color,
          size: 2.5 + Math.random() * 3
        });
      }
    }
    triggerCrackle() {
      this.crackleActiveTimer = 1.65;
      this.crackleScrambleTick = 0;
      this.sfx.playCrackle();
      this.crackleAlert.setVisible(true);
      for (const c of this.cables) {
        if (c.lockedSocketIndex === null) {
          this.spawnSparks(c.x, c.y, 7402495, 7);
        }
      }
    }
    scrambleWord(word) {
      const glyphs = "#@%&*?!$";
      let out = "";
      for (let i = 0; i < word.length; i++) {
        out += Math.random() < 0.55 ? glyphs[Math.floor(Math.random() * glyphs.length)] : word[Math.floor(Math.random() * word.length)];
      }
      return out;
    }
    layout(w, h) {
      const tex = this.textures.get("desk_bg").getSourceImage();
      const tw = tex ? tex.width : 2048;
      const th = tex ? tex.height : 1024;
      const bgScale = Math.max(w / tw, h / th);
      this.deskBg.setPosition(w / 2, h / 2).setScale(bgScale);
      const compact = h < 480 || w < 700;
      const hudH = compact ? 42 : 50;
      this.hudBg.clear();
      this.hudBg.fillStyle(2364426, 0.92);
      this.hudBg.fillRect(0, 0, w, hudH);
      this.hudBg.lineStyle(2.5, 13081156, 1);
      this.hudBg.lineBetween(0, hudH, w, hudH);
      const hudY = hudH / 2;
      const hudFont = compact ? "12px" : "15px";
      this.hudDispatchText.setFontSize(hudFont).setPosition(16, hudY);
      this.hudTwisterBadge.setPosition(this.hudDispatchText.x + this.hudDispatchText.width + (compact ? 64 : 84), hudY).setScale(compact ? 0.8 : 1);
      this.hudScoreText.setFontSize(hudFont).setPosition(w * 0.52, hudY);
      this.muteBtn.setPosition(w - 50, hudY).setScale(compact ? 0.88 : 1);
      this.hudAccText.setFontSize(compact ? "11px" : "14px").setPosition(w - (compact ? 96 : 106), hudY);
      const trayH = compact ? 92 : 124;
      this.trayRect = { x: 0, y: h - trayH, w, h: trayH };
      this.trayGfx.clear();
      this.trayGfx.fillStyle(1773834, 0.94);
      this.trayGfx.fillRect(0, h - trayH, w, trayH);
      this.trayGfx.lineStyle(3, 12160316, 1);
      this.trayGfx.lineBetween(0, h - trayH, w, h - trayH);
      this.trayGfx.lineStyle(1, 6044692, 1);
      this.trayGfx.lineBetween(0, h - trayH + 5, w, h - trayH + 5);
      this.crackleAlert.setPosition(w / 2, h - trayH - 18).setScale(compact ? 0.85 : 1);
      const playTop = hudH + (compact ? 8 : 16);
      const playBottom = h - trayH - (compact ? 10 : 18);
      const playH = Math.max(180, playBottom - playTop);
      const isPortrait = w < 620 && h > w;
      if (isPortrait) {
        const comicH = playH * 0.44;
        const comicBase = this.comic.getBaseSize();
        const comicScale = Math.min((w - 28) / (comicBase.width + 20), comicH / (comicBase.height + 20));
        this.comic.container.setPosition(w / 2, playTop + comicH * 0.5).setScale(comicScale);
        const tgY = playTop + comicH + 10;
        const tgH = Math.max(140, playBottom - tgY);
        this.telegramRect = { x: w / 2, y: tgY + tgH / 2, w: w - 24, h: tgH };
        this.telegraphKeyProp.setVisible(false);
      } else {
        const gap = compact ? 14 : 24;
        const padX = compact ? 14 : 28;
        const availW = w - padX * 2 - gap;
        const leftW = availW * 0.42;
        const rightW = availW * 0.58;
        const comicBase = this.comic.getBaseSize();
        const comicScale = Math.min(
          leftW / (comicBase.width + 24),
          playH / (comicBase.height + 24),
          1.15
        );
        const comicX = padX + leftW * 0.5;
        const comicY = playTop + playH * 0.5;
        this.comic.container.setPosition(comicX, comicY).setScale(comicScale);
        const tgW = Math.min(rightW, 640);
        const tgH = Math.min(playH, compact ? 235 : 340);
        const tgX = padX + leftW + gap + rightW * 0.5;
        const tgY = playTop + playH * 0.5;
        this.telegramRect = { x: tgX, y: tgY, w: tgW, h: tgH };
        const showKey = w >= 920 && h >= 560;
        this.telegraphKeyProp.setVisible(showKey).setPosition(w - 64, h - trayH - 56).setScale(0.32);
      }
      this.layoutTelegramContents(compact);
      this.layoutCables(compact);
      const overlayScale = Math.min(1, (w - 24) / 540, (h - 24) / 370);
      this.titleDim.setPosition(w / 2, h / 2).setSize(w, h);
      this.titleOverlay.setPosition(w / 2, h / 2).setScale(overlayScale);
      this.endDim.setPosition(w / 2, h / 2).setSize(w, h);
      this.endOverlay.setPosition(w / 2, h / 2).setScale(overlayScale);
    }
    layoutTelegramContents(compact) {
      const { x, y, w, h } = this.telegramRect;
      this.telegramContainer.setPosition(x, y);
      const g = this.telegramBg;
      g.clear();
      g.fillStyle(1313541, 0.45);
      g.fillRoundedRect(-w / 2 + 5, -h / 2 + 7, w, h, 8);
      g.fillStyle(16511704, 1);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
      g.lineStyle(2.5, 7228195, 1);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
      g.lineStyle(1.5, 12096344, 0.85);
      g.strokeRoundedRect(-w / 2 + 9, -h / 2 + 9, w - 18, h - 18, 5);
      const headerDivY = -h / 2 + (compact ? 46 : 58);
      g.lineStyle(1.5, 9200427, 0.8);
      g.lineBetween(-w / 2 + 18, headerDivY, w / 2 - 18, headerDivY);
      this.telegramHeaderText.setFontSize(compact ? "13px" : "17px").setPosition(0, -h / 2 + (compact ? 21 : 25));
      this.telegramSenderText.setFontSize(compact ? "10px" : "12px").setPosition(0, -h / 2 + (compact ? 37 : 45));
      this.telegramHintText.setFontSize(compact ? "10px" : "12px").setWordWrapWidth(w - 36).setPosition(0, h / 2 - (compact ? 18 : 24));
      const dispatch = this.getCurrentDispatch();
      const fontSize = compact ? 14 : 18;
      const socketSlotW = compact ? 88 : 110;
      const lineHeight = compact ? 52 : 68;
      const maxLineW = w - 44;
      for (const t of this.sentenceTexts) {
        t.destroy();
      }
      this.sentenceTexts = [];
      const items = [];
      let blankCursor = 0;
      for (const seg of dispatch.segments) {
        if (seg.type === "text") {
          const parts = seg.text.split(/(\s+)/).filter((p) => p.length > 0);
          for (const p of parts) {
            if (/^\s+$/.test(p)) continue;
            const txt = this.add.text(0, 0, p, {
              fontFamily: "SpaceMono, monospace",
              fontSize: `${fontSize}px`,
              color: "#241409",
              fontStyle: "bold"
            }).setOrigin(0, 0.5).setDepth(16);
            this.sentenceTexts.push(txt);
            items.push({ kind: "word", width: txt.width + 8, textObj: txt });
          }
        } else {
          const sock = this.sockets[blankCursor++];
          if (sock) {
            items.push({ kind: "blank", width: socketSlotW + 8, socketObj: sock });
          }
        }
      }
      const rows = [];
      let currentRow = [];
      let currentW = 0;
      for (const item of items) {
        if (currentRow.length > 0 && currentW + item.width > maxLineW) {
          rows.push(currentRow);
          currentRow = [item];
          currentW = item.width;
        } else {
          currentRow.push(item);
          currentW += item.width;
        }
      }
      if (currentRow.length > 0) rows.push(currentRow);
      const contentTop = y + headerDivY + 14;
      const contentBottom = y + h / 2 - (compact ? 34 : 44);
      const totalRowsH = rows.length * lineHeight;
      const startY = contentTop + Math.max(20, (contentBottom - contentTop - totalRowsH) * 0.5) + lineHeight * 0.45;
      rows.forEach((row, rIdx) => {
        const rowW = row.reduce((acc, it) => acc + it.width, 0);
        let cursorX = x - rowW / 2;
        const rowY = startY + rIdx * lineHeight;
        for (const item of row) {
          if (item.kind === "word" && item.textObj) {
            item.textObj.setPosition(cursorX + 4, rowY - 6);
          } else if (item.kind === "blank" && item.socketObj) {
            const s = item.socketObj;
            s.x = cursorX + item.width / 2;
            s.y = rowY + 4;
            s.sprite.setPosition(s.x, s.y + 20).setScale(compact ? 0.13 : 0.16);
            s.lamp.setPosition(s.x + (compact ? 34 : 42), s.y - 24).setScale(compact ? 0.08 : 0.095);
            s.wordText.setFontSize(compact ? "13px" : "15px").setPosition(s.x, s.y - 12);
            s.hitZone.setPosition(s.x, s.y).setSize(socketSlotW + 10, compact ? 54 : 66);
            this.drawSocketBox(s, false);
            if (s.filledCableId) {
              const lockedCable = this.cables.find((c) => c.choice.id === s.filledCableId);
              if (lockedCable) {
                lockedCable.x = s.x;
                lockedCable.y = s.y + 20;
                lockedCable.container.setPosition(lockedCable.x, lockedCable.y);
              }
            }
          }
          cursorX += item.width;
        }
      });
      if (this.stampContainer.visible) {
        this.stampContainer.setPosition(x, y + 12);
      }
    }
    layoutCables(compact) {
      const count = this.cables.length;
      if (count === 0) return;
      const span = Math.min(this.viewW - 120, count * (compact ? 150 : 200));
      const startX = this.viewW / 2 - span / 2;
      const step = count > 1 ? span / (count - 1) : 0;
      const plugY = this.trayRect.y + this.trayRect.h * 0.56;
      const anchorY = this.viewH + 14;
      this.cables.forEach((c, idx) => {
        const hx = count === 1 ? this.viewW / 2 : startX + idx * step;
        c.anchorX = hx;
        c.anchorY = anchorY;
        c.homeX = hx;
        c.homeY = plugY;
        if (c.lockedSocketIndex === null && !c.isDragging) {
          c.x = hx;
          c.y = c.choice.id === this.selectedCableId ? plugY - 10 : plugY;
          c.container.setPosition(c.x, c.y).setScale(compact ? 0.86 : 1);
        } else if (c.lockedSocketIndex !== null) {
          c.container.setScale(compact ? 0.82 : 1);
        }
      });
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      if (this.isPaused) return;
      this.animClock += dt;
      this.comic.update(dt);
      for (const c of this.cables) {
        if (c.isPoppingBack) {
          c.popTimer += dt * 4.5;
          const p = Math.min(1, c.popTimer);
          const ease = 1 - Math.pow(1 - p, 3);
          c.x = import_phaser2.default.Math.Linear(c.popStartX, c.homeX, ease);
          c.y = import_phaser2.default.Math.Linear(c.popStartY, c.homeY, ease);
          c.container.setPosition(c.x, c.y);
          if (p >= 1) {
            c.isPoppingBack = false;
          }
        }
      }
      if (this.screen === "playing") {
        if (this.mistakeTimer > 0) {
          this.mistakeTimer -= dt;
          if (this.mistakeTimer <= 0) {
            this.mistakeTimer = 0;
            this.comic.clearMistake();
          }
        }
        if (this.dispatchSolved && this.advanceTimer > 0) {
          this.advanceTimer -= dt;
          if (this.advanceTimer <= 0) {
            this.advanceTimer = 0;
            if (this.dispatchIndex + 1 < this.dispatchOrder.length) {
              this.loadDispatch(this.dispatchIndex + 1, true);
            } else {
              this.finishShift();
            }
          }
        }
        const dispatch = this.getCurrentDispatch();
        if (!this.dispatchSolved && dispatch.crackleEnabled) {
          if (this.crackleActiveTimer > 0) {
            this.crackleActiveTimer -= dt;
            this.crackleScrambleTick += dt;
            if (this.crackleScrambleTick >= 0.08) {
              this.crackleScrambleTick = 0;
              for (const c of this.cables) {
                if (c.lockedSocketIndex === null) {
                  c.labelText.setText(this.scrambleWord(c.choice.word));
                }
              }
            }
            for (const c of this.cables) {
              if (c.lockedSocketIndex === null && !c.isDragging && !c.isPoppingBack) {
                c.container.setPosition(
                  c.x + (Math.random() - 0.5) * 5,
                  c.y + (Math.random() - 0.5) * 4
                );
              }
            }
            if (this.crackleActiveTimer <= 0) {
              this.crackleActiveTimer = 0;
              this.crackleAlert.setVisible(false);
              this.crackleCooldown = dispatch.isTongueTwister ? 7.2 : 9;
              for (const c of this.cables) {
                if (c.lockedSocketIndex === null) {
                  c.labelText.setText(c.choice.word);
                  c.container.setPosition(c.x, c.y);
                }
              }
            }
          } else {
            this.crackleCooldown -= dt;
            if (this.crackleCooldown <= 0) {
              this.triggerCrackle();
            }
          }
        }
      }
      if (this.draggingCable && this.dragMoved) {
        const nearest = this.findNearestOpenSocket(this.draggingCable.x, this.draggingCable.y, 78);
        for (const s of this.sockets) {
          if (!s.filled) {
            this.drawSocketBox(s, s === nearest);
          }
        }
      }
      this.renderCablesAndEffects(dt);
    }
    renderCablesAndEffects(dt) {
      const cg = this.cableGfx;
      cg.clear();
      for (const c of this.cables) {
        const sx = c.anchorX;
        const sy = c.anchorY;
        const ex = c.x;
        const ey = c.y;
        const midX = (sx + ex) * 0.5;
        const sag = Math.min(72, Math.hypot(ex - sx, ey - sy) * 0.24 + 18);
        const midY = Math.max(sy, ey) + sag * 0.35;
        const curve = new import_phaser2.default.Curves.QuadraticBezier(
          new import_phaser2.default.Math.Vector2(sx, sy),
          new import_phaser2.default.Math.Vector2(midX, midY),
          new import_phaser2.default.Math.Vector2(ex, ey)
        );
        const pts = curve.getPoints(18);
        cg.lineStyle(12, 1707527, 0.85);
        cg.beginPath();
        pts.forEach((p, idx) => idx === 0 ? cg.moveTo(p.x, p.y + 3) : cg.lineTo(p.x, p.y + 3));
        cg.strokePath();
        cg.lineStyle(8, c.choice.color, 1);
        cg.beginPath();
        pts.forEach((p, idx) => idx === 0 ? cg.moveTo(p.x, p.y) : cg.lineTo(p.x, p.y));
        cg.strokePath();
        cg.lineStyle(2, 16774097, 0.45);
        cg.beginPath();
        pts.forEach((p, idx) => idx === 0 ? cg.moveTo(p.x - 1, p.y - 1) : cg.lineTo(p.x - 1, p.y - 1));
        cg.strokePath();
      }
      const sg = this.sparkGfx;
      sg.clear();
      if (this.crackleActiveTimer > 0 && this.cables.length >= 2) {
        const unlocked = this.cables.filter((c) => c.lockedSocketIndex === null);
        for (let i = 0; i < unlocked.length - 1; i++) {
          const a = unlocked[i];
          const b = unlocked[i + 1];
          this.drawElectricArc(sg, a.x, a.y - 18, b.x, b.y - 18);
        }
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const sp = this.sparks[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          this.sparks.splice(i, 1);
          continue;
        }
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 260 * dt;
        const alpha = 1 - sp.life / sp.maxLife;
        sg.fillStyle(sp.color, alpha);
        sg.fillCircle(sp.x, sp.y, sp.size * alpha);
      }
    }
    drawElectricArc(g, x1, y1, x2, y2) {
      const segs = 8;
      const pts = [];
      for (let i = 0; i <= segs; i++) {
        const t = i / segs;
        const jitter = i === 0 || i === segs ? 0 : (Math.random() - 0.5) * 26;
        pts.push({
          x: import_phaser2.default.Math.Linear(x1, x2, t),
          y: import_phaser2.default.Math.Linear(y1, y2, t) + jitter
        });
      }
      g.lineStyle(5, 3856639, 0.55);
      g.beginPath();
      pts.forEach((p, idx) => idx === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y));
      g.strokePath();
      g.lineStyle(2, 16775344, 1);
      g.beginPath();
      pts.forEach((p, idx) => idx === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y));
      g.strokePath();
    }
    getSnapshot() {
      const filled = this.sockets.filter((s) => s.filled).length;
      return {
        screen: this.screen,
        score: this.score,
        highScore: this.saveData.highScore,
        streak: this.streak,
        bestStreak: this.bestStreak,
        accuracy: this.getAccuracyPercent(),
        attempts: this.attempts,
        correctCount: this.correctCount,
        dispatchIndex: this.dispatchIndex,
        totalDispatches: this.dispatchOrder.length,
        blanksFilled: filled,
        totalBlanks: this.sockets.length,
        crackleActive: this.crackleActiveTimer > 0,
        lives: 3,
        player: {
          x: Math.round(this.telegramRect.x),
          y: Math.round(this.telegramRect.y)
        }
      };
    }
    registerGameHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(stepDt);
          }
        },
        pause() {
          self.isPaused = true;
        },
        resume() {
          self.isPaused = false;
        },
        start() {
          self.startShift(false);
        },
        restart() {
          self.startShift(false);
        }
      };
    }
  };

  // src/main.ts
  function bootGame() {
    const container = document.getElementById("game-container");
    const width = container?.clientWidth || window.innerWidth || 1280;
    const height = container?.clientHeight || window.innerHeight || 720;
    const config = {
      type: import_phaser3.default.AUTO,
      parent: "game-container",
      width,
      height,
      backgroundColor: "#1f130c",
      scale: {
        mode: import_phaser3.default.Scale.RESIZE,
        autoCenter: import_phaser3.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [SwitchboardScene]
    };
    const game = new import_phaser3.default.Game(config);
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (event) => {
        event.preventDefault();
      });
    }
  }
  var fontWait = document.fonts?.ready ? Promise.race([
    document.fonts.ready,
    new Promise((resolve) => setTimeout(resolve, 450))
  ]) : Promise.resolve();
  fontWait.then(() => {
    bootGame();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWVWRG91cy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvU3dpdGNoYm9hcmRTY2VuZS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvL1NvdW5kRlgudHMiLCAiLi4vc3JjL2NvbWljL0NvbWljUmVuZGVyZXIudHMiLCAiLi4vc3JjL2RhdGEvZGlzcGF0Y2hlcy50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBTd2l0Y2hib2FyZFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvU3dpdGNoYm9hcmRTY2VuZSc7XG5cbmZ1bmN0aW9uIGJvb3RHYW1lKCk6IHZvaWQge1xuICBjb25zdCBjb250YWluZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FtZS1jb250YWluZXInKTtcbiAgY29uc3Qgd2lkdGggPSBjb250YWluZXI/LmNsaWVudFdpZHRoIHx8IHdpbmRvdy5pbm5lcldpZHRoIHx8IDEyODA7XG4gIGNvbnN0IGhlaWdodCA9IGNvbnRhaW5lcj8uY2xpZW50SGVpZ2h0IHx8IHdpbmRvdy5pbm5lckhlaWdodCB8fCA3MjA7XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aCxcbiAgICBoZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzFmMTMwYycsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW1N3aXRjaGJvYXJkU2NlbmVdLFxuICB9O1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuICAvLyBHdWFyZCBhZ2FpbnN0IFdlYkdMIGNvbnRleHQgbG9zc1xuICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgaWYgKGNhbnZhcykge1xuICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGV2ZW50KSA9PiB7XG4gICAgICBldmVudC5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIH0pO1xuICB9XG59XG5cbi8vIEF3YWl0IG9mZmxpbmUgQGZvbnQtZmFjZSBsb2FkaW5nIGJyaWVmbHkgYmVmb3JlIGJvb3RpbmcgUGhhc2VyIGNhbnZhcyB0ZXh0XG5jb25zdCBmb250V2FpdCA9IGRvY3VtZW50LmZvbnRzPy5yZWFkeVxuICA/IFByb21pc2UucmFjZShbXG4gICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgIG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDQ1MCkpLFxuICAgIF0pXG4gIDogUHJvbWlzZS5yZXNvbHZlKCk7XG5cbmZvbnRXYWl0LnRoZW4oKCkgPT4ge1xuICBib290R2FtZSgpO1xufSk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IFNvdW5kRlggfSBmcm9tICcuLi9hdWRpby9Tb3VuZEZYJztcbmltcG9ydCB7IENvbWljUmVuZGVyZXIgfSBmcm9tICcuLi9jb21pYy9Db21pY1JlbmRlcmVyJztcbmltcG9ydCB7IERJU1BBVENIRVMgfSBmcm9tICcuLi9kYXRhL2Rpc3BhdGNoZXMnO1xuaW1wb3J0IHtcbiAgQ2FibGVDaG9pY2UsXG4gIERpc3BhdGNoQ29uZmlnLFxuICBHYW1lU2NyZWVuLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgU2F2ZURhdGEsXG59IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnaG9tb3Bob25lX3N3aXRjaGJvYXJkX3NhdmUnO1xuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICBiZXN0QWNjdXJhY3k6IDAsXG4gIHNoaWZ0c0NvbXBsZXRlZDogMCxcbn07XG5cbmludGVyZmFjZSBTb2NrZXRPYmoge1xuICBibGFua0luZGV4OiBudW1iZXI7XG4gIGFuc3dlcjogc3RyaW5nO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgaGl0UmFkaXVzOiBudW1iZXI7XG4gIGZpbGxlZDogYm9vbGVhbjtcbiAgZmlsbGVkV29yZDogc3RyaW5nO1xuICBmaWxsZWRDYWJsZUlkOiBzdHJpbmcgfCBudWxsO1xuICBtaXN0YWtlczogbnVtYmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgbGFtcDogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBzbG90Qmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgd29yZFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBoaXRab25lOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbn1cblxuaW50ZXJmYWNlIENhYmxlT2JqIHtcbiAgY2hvaWNlOiBDYWJsZUNob2ljZTtcbiAgaW5kZXg6IG51bWJlcjtcbiAgYW5jaG9yWDogbnVtYmVyO1xuICBhbmNob3JZOiBudW1iZXI7XG4gIGhvbWVYOiBudW1iZXI7XG4gIGhvbWVZOiBudW1iZXI7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBsb2NrZWRTb2NrZXRJbmRleDogbnVtYmVyIHwgbnVsbDtcbiAgaXNEcmFnZ2luZzogYm9vbGVhbjtcbiAgaXNQb3BwaW5nQmFjazogYm9vbGVhbjtcbiAgcG9wVGltZXI6IG51bWJlcjtcbiAgcG9wU3RhcnRYOiBudW1iZXI7XG4gIHBvcFN0YXJ0WTogbnVtYmVyO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHBsdWdJbWc6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcmluZ0dmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBsYWJlbEJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGxhYmVsVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG59XG5cbmludGVyZmFjZSBTcGFya1BhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBTd2l0Y2hib2FyZFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzZnghOiBTb3VuZEZYO1xuICBwcml2YXRlIGNvbWljITogQ29taWNSZW5kZXJlcjtcbiAgcHJpdmF0ZSBzYXZlRGF0YTogU2F2ZURhdGEgPSB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuXG4gIC8vIEJhY2tncm91bmQgJiBkZXNrIHByb3BzXG4gIHByaXZhdGUgZGVza0JnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHRyYXlHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdGVsZWdyYXBoS2V5UHJvcCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcblxuICAvLyBIVURcbiAgcHJpdmF0ZSBodWRCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBodWREaXNwYXRjaFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWRUd2lzdGVyQmFkZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGh1ZFNjb3JlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZEFjY1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtdXRlQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtdXRlQnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbXV0ZUJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBUZWxlZ3JhbSBjYXJkICYgc2VudGVuY2UgZnJhbWVcbiAgcHJpdmF0ZSB0ZWxlZ3JhbUNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdGVsZWdyYW1CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0ZWxlZ3JhbUhlYWRlclRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0ZWxlZ3JhbVNlbmRlclRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0ZWxlZ3JhbUhpbnRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2VudGVuY2VUZXh0czogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIHNvY2tldHM6IFNvY2tldE9ialtdID0gW107XG4gIHByaXZhdGUgc3RhbXBDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuXG4gIC8vIENhYmxlcyAmIEZYXG4gIHByaXZhdGUgY2FibGVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3BhcmtHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY2FibGVzOiBDYWJsZU9ialtdID0gW107XG4gIHByaXZhdGUgc3BhcmtzOiBTcGFya1BhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBzZWxlY3RlZENhYmxlSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdnaW5nQ2FibGU6IENhYmxlT2JqIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WCA9IDA7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0WSA9IDA7XG4gIHByaXZhdGUgZHJhZ01vdmVkID0gZmFsc2U7XG5cbiAgLy8gQ3JhY2tsZSBhbGVydFxuICBwcml2YXRlIGNyYWNrbGVBbGVydCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgY3JhY2tsZUFsZXJ0QmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY3JhY2tsZUFsZXJ0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIE92ZXJsYXlzXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB0aXRsZURpbSE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgdGl0bGVIaWdoU2NvcmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZW5kT3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZW5kRGltITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBlbmRTdGF0c1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBlbmRSYW5rVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIEdhbWUgc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIGlzUGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgZGlzcGF0Y2hPcmRlcjogRGlzcGF0Y2hDb25maWdbXSA9IFtdO1xuICBwcml2YXRlIGRpc3BhdGNoSW5kZXggPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIGJlc3RTdHJlYWsgPSAwO1xuICBwcml2YXRlIGF0dGVtcHRzID0gMDtcbiAgcHJpdmF0ZSBjb3JyZWN0Q291bnQgPSAwO1xuICBwcml2YXRlIGRpc3BhdGNoU29sdmVkID0gZmFsc2U7XG4gIHByaXZhdGUgYWR2YW5jZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBtaXN0YWtlVGltZXIgPSAwO1xuICBwcml2YXRlIGNyYWNrbGVDb29sZG93biA9IDcuMDtcbiAgcHJpdmF0ZSBjcmFja2xlQWN0aXZlVGltZXIgPSAwO1xuICBwcml2YXRlIGNyYWNrbGVTY3JhbWJsZVRpY2sgPSAwO1xuICBwcml2YXRlIGFuaW1DbG9jayA9IDA7XG5cbiAgLy8gQ2FjaGVkIGxheW91dCByZWN0c1xuICBwcml2YXRlIHZpZXdXID0gMTI4MDtcbiAgcHJpdmF0ZSB2aWV3SCA9IDcyMDtcbiAgcHJpdmF0ZSB0ZWxlZ3JhbVJlY3QgPSB7IHg6IDAsIHk6IDAsIHc6IDUwMCwgaDogMzIwIH07XG4gIHByaXZhdGUgdHJheVJlY3QgPSB7IHg6IDAsIHk6IDAsIHc6IDEyODAsIGg6IDEyMCB9O1xuXG4gIC8vIEJvdW5kIHJlc2l6ZSBoYW5kbGVyIGZvciBjbGVhbiB0ZWFyZG93blxuICBwcml2YXRlIG9uUmVzaXplQm91bmQ/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdTd2l0Y2hib2FyZFNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZGVza19iZycsICdhc3NldHMvYmFja2dyb3VuZHMvZGVza19iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JyYXNzX3BsdWcnLCAnYXNzZXRzL3Nwcml0ZXMvYnJhc3NfcGx1Zy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2JyYXNzX3NvY2tldCcsICdhc3NldHMvc3ByaXRlcy9icmFzc19zb2NrZXQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0ZWxlZ3JhcGhfa2V5JywgJ2Fzc2V0cy9zcHJpdGVzL3RlbGVncmFwaF9rZXkucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdpbmRpY2F0b3JfbGFtcCcsICdhc3NldHMvc3ByaXRlcy9pbmRpY2F0b3JfbGFtcC5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgcGVyLXJ1biBmbGFncyBjbGVhbmx5IG9uIGNyZWF0ZS9yZXN0YXJ0XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMuaXNQYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmRpc3BhdGNoT3JkZXIgPSBbLi4uRElTUEFUQ0hFU107XG4gICAgdGhpcy5kaXNwYXRjaEluZGV4ID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5iZXN0U3RyZWFrID0gMDtcbiAgICB0aGlzLmF0dGVtcHRzID0gMDtcbiAgICB0aGlzLmNvcnJlY3RDb3VudCA9IDA7XG4gICAgdGhpcy5kaXNwYXRjaFNvbHZlZCA9IGZhbHNlO1xuICAgIHRoaXMuYWR2YW5jZVRpbWVyID0gMDtcbiAgICB0aGlzLm1pc3Rha2VUaW1lciA9IDA7XG4gICAgdGhpcy5jcmFja2xlQWN0aXZlVGltZXIgPSAwO1xuICAgIHRoaXMuc2VsZWN0ZWRDYWJsZUlkID0gbnVsbDtcbiAgICB0aGlzLmRyYWdnaW5nQ2FibGUgPSBudWxsO1xuICAgIHRoaXMuc3BhcmtzID0gW107XG5cbiAgICB0aGlzLnNmeCA9IG5ldyBTb3VuZEZYKCk7XG5cbiAgICAvLyBIeWRyYXRlIHNhdmVkIGxpZmV0aW1lIHJlY29yZHMgYXN5bmNocm9ub3VzbHlcbiAgICBsb2FkU3RhdGU8U2F2ZURhdGE+KFNBVkVfS0VZLCBERUZBVUxUX1NBVkUpXG4gICAgICAudGhlbigobG9hZGVkKSA9PiB7XG4gICAgICAgIGlmIChsb2FkZWQgJiYgdHlwZW9mIGxvYWRlZCA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgICB0aGlzLnNhdmVEYXRhID0ge1xuICAgICAgICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgICAgICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKGxvYWRlZC5oaWdoU2NvcmUpID8gbG9hZGVkLmhpZ2hTY29yZSA6IDAsXG4gICAgICAgICAgICBiZXN0QWNjdXJhY3k6IE51bWJlci5pc0Zpbml0ZShsb2FkZWQuYmVzdEFjY3VyYWN5KSA/IGxvYWRlZC5iZXN0QWNjdXJhY3kgOiAwLFxuICAgICAgICAgICAgc2hpZnRzQ29tcGxldGVkOiBOdW1iZXIuaXNGaW5pdGUobG9hZGVkLnNoaWZ0c0NvbXBsZXRlZCkgPyBsb2FkZWQuc2hpZnRzQ29tcGxldGVkIDogMCxcbiAgICAgICAgICB9O1xuICAgICAgICAgIHRoaXMucmVmcmVzaFRpdGxlSGlnaFNjb3JlKCk7XG4gICAgICAgIH1cbiAgICAgIH0pXG4gICAgICAuY2F0Y2goKCkgPT4ge1xuICAgICAgICAvLyBJZ25vcmUgc3RvcmFnZSBlcnJvcnMgZ3JhY2VmdWxseVxuICAgICAgfSk7XG5cbiAgICAvLyAxLiBCYWNrZ3JvdW5kIERlc2tcbiAgICB0aGlzLmRlc2tCZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdkZXNrX2JnJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIDIuIEJvdHRvbSBDYWJsZSBUcmF5IGJhY2tkcm9wXG4gICAgdGhpcy50cmF5R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcblxuICAgIC8vIDMuIEludGVyYWN0aXZlIE1vcnNlIFRlbGVncmFwaCBLZXkgZGVzayBwcm9wIChmdW4gZWFzdGVyIGVnZylcbiAgICB0aGlzLnRlbGVncmFwaEtleVByb3AgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICd0ZWxlZ3JhcGhfa2V5JylcbiAgICAgIC5zZXREZXB0aCg0KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLnRlbGVncmFwaEtleVByb3Aub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zZngudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc2Z4LnBsYXlNb3JzZUJlZXAoMC4wODUsIDcxMCk7XG4gICAgICB0aGlzLnNwYXduU3BhcmtzKHRoaXMudGVsZWdyYXBoS2V5UHJvcC54LCB0aGlzLnRlbGVncmFwaEtleVByb3AueSAtIDEwLCAweGZmZTE0ZCwgNik7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0aGlzLnRlbGVncmFwaEtleVByb3AsXG4gICAgICAgIHNjYWxlWDogdGhpcy50ZWxlZ3JhcGhLZXlQcm9wLnNjYWxlWCAqIDAuOTIsXG4gICAgICAgIHNjYWxlWTogdGhpcy50ZWxlZ3JhcGhLZXlQcm9wLnNjYWxlWSAqIDAuOTIsXG4gICAgICAgIGR1cmF0aW9uOiA2MCxcbiAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gNC4gTWluaS1Db21pYyBQcmV2aWV3IFdpbmRvd1xuICAgIHRoaXMuY29taWMgPSBuZXcgQ29taWNSZW5kZXJlcih0aGlzKTtcbiAgICB0aGlzLmNvbWljLmNvbnRhaW5lci5zZXREZXB0aCgxMCk7XG5cbiAgICAvLyA1LiBUZWxlZ3JhbSBDYXJkICYgU2VudGVuY2UgRnJhbWVcbiAgICB0aGlzLmJ1aWxkVGVsZWdyYW1GcmFtZSgpO1xuXG4gICAgLy8gNi4gQ2FibGVzICYgU3BhcmtzIGdyYXBoaWNzIGxheWVyc1xuICAgIHRoaXMuY2FibGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDI0KTtcbiAgICB0aGlzLnNwYXJrR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzNSk7XG5cbiAgICAvLyA3LiBDcmFja2xlIEFsZXJ0IEJhbm5lclxuICAgIHRoaXMuYnVpbGRDcmFja2xlQWxlcnQoKTtcblxuICAgIC8vIDguIFRvcCBIVURcbiAgICB0aGlzLmJ1aWxkSHVkKCk7XG5cbiAgICAvLyA5LiBUaXRsZSAmIFNoaWZ0IENvbXBsZXRlIE92ZXJsYXlzXG4gICAgdGhpcy5idWlsZFRpdGxlT3ZlcmxheSgpO1xuICAgIHRoaXMuYnVpbGRFbmRPdmVybGF5KCk7XG5cbiAgICAvLyAxMC4gR2xvYmFsIHBvaW50ZXIgZHJhZyAmIGtleWJvYXJkIGxpc3RlbmVyc1xuICAgIHRoaXMuYmluZElucHV0SGFuZGxlcnMoKTtcblxuICAgIC8vIDExLiBJbml0aWFsIGxheW91dCAmIGZpcnN0IGRpc3BhdGNoIHByZXZpZXdcbiAgICB0aGlzLnZpZXdXID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICB0aGlzLnZpZXdIID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgdGhpcy5sb2FkRGlzcGF0Y2goMCwgZmFsc2UpO1xuICAgIHRoaXMubGF5b3V0KHRoaXMudmlld1csIHRoaXMudmlld0gpO1xuXG4gICAgdGhpcy5vblJlc2l6ZUJvdW5kID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLnZpZXdXID0gZ2FtZVNpemUud2lkdGg7XG4gICAgICB0aGlzLnZpZXdIID0gZ2FtZVNpemUuaGVpZ2h0O1xuICAgICAgdGhpcy5sYXlvdXQodGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5vblJlc2l6ZUJvdW5kKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgICAgfVxuICAgICAgdGhpcy5zZng/LmRpc3Bvc2UoKTtcbiAgICB9KTtcblxuICAgIC8vIDEyLiBSZWdpc3RlciB3aW5kb3cuZ2FtZSBkZWJ1ZyAvIHBsYXl0ZXN0IGhhbmRsZVxuICAgIHRoaXMucmVnaXN0ZXJHYW1lSGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkSHVkKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQwKTtcblxuICAgIHRoaXMuaHVkRGlzcGF0Y2hUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDIwLCAyNCwgJ0RJU1BBVENIIDEvMTAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2Y4ZTZiYScsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldERlcHRoKDQyKTtcblxuICAgIC8vIFRvbmd1ZSBUd2lzdGVyIGJhZGdlXG4gICAgdGhpcy5odWRUd2lzdGVyQmFkZ2UgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMjQpLnNldERlcHRoKDQyKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBjb25zdCB0YkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0YkJnLmZpbGxTdHlsZSgweGQ5NGIzZCwgMSk7XG4gICAgdGJCZy5maWxsUm91bmRlZFJlY3QoLTc0LCAtMTIsIDE0OCwgMjQsIDYpO1xuICAgIHRiQmcubGluZVN0eWxlKDEuNSwgMHhmZmUxNGQsIDEpO1xuICAgIHRiQmcuc3Ryb2tlUm91bmRlZFJlY3QoLTc0LCAtMTIsIDE0OCwgMjQsIDYpO1xuICAgIGNvbnN0IHRiVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnVE9OR1VFIFRXSVNURVIhJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyNmZmY4ZDYnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmh1ZFR3aXN0ZXJCYWRnZS5hZGQoW3RiQmcsIHRiVGV4dF0pO1xuXG4gICAgdGhpcy5odWRTY29yZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMjQsICdTQ09SRTogMCAgfCAgU1RSRUFLOiAwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmUxN2QnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDQyKTtcblxuICAgIHRoaXMuaHVkQWNjVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAyNCwgJ0FDQzogMTAwJScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZDhmMGM4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwLjUpXG4gICAgICAuc2V0RGVwdGgoNDIpO1xuXG4gICAgLy8gTXV0ZSB0b2dnbGUgYnV0dG9uICg0NHB4KyBoaXQgdGFyZ2V0KVxuICAgIHRoaXMubXV0ZUJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAyNCkuc2V0RGVwdGgoNDQpO1xuICAgIHRoaXMubXV0ZUJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLm11dGVCdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTRlggT04nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnIzJjMWEwZScsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMubXV0ZUJ0bi5hZGQoW3RoaXMubXV0ZUJ0bkJnLCB0aGlzLm11dGVCdG5UZXh0XSk7XG4gICAgdGhpcy5tdXRlQnRuLnNldEludGVyYWN0aXZlKFxuICAgICAgbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgtMzgsIC0yMiwgNzYsIDQ0KSxcbiAgICAgIFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWlucyxcbiAgICApO1xuICAgIGlmICh0aGlzLm11dGVCdG4uaW5wdXQpIHtcbiAgICAgIHRoaXMubXV0ZUJ0bi5pbnB1dC5jdXJzb3IgPSAncG9pbnRlcic7XG4gICAgfVxuICAgIHRoaXMubXV0ZUJ0bi5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHBvaW50ZXIuZXZlbnQuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICB0aGlzLnNmeC50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnJlZnJlc2hNdXRlQnV0dG9uKCk7XG4gICAgfSk7XG4gICAgdGhpcy5yZWZyZXNoTXV0ZUJ1dHRvbigpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoTXV0ZUJ1dHRvbigpOiB2b2lkIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuc2Z4LmlzTXV0ZWQoKTtcbiAgICB0aGlzLm11dGVCdG5CZy5jbGVhcigpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLmZpbGxTdHlsZShtdXRlZCA/IDB4OGM2ZTU0IDogMHhlOGM0NzQsIDEpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtMzYsIC0xNSwgNzIsIDMwLCA3KTtcbiAgICB0aGlzLm11dGVCdG5CZy5saW5lU3R5bGUoMS41LCAweDRhMmYxMiwgMSk7XG4gICAgdGhpcy5tdXRlQnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLTM2LCAtMTUsIDcyLCAzMCwgNyk7XG4gICAgdGhpcy5tdXRlQnRuVGV4dC5zZXRUZXh0KG11dGVkID8gJ01VVEVEJyA6ICdTT1VORCcpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRlbGVncmFtRnJhbWUoKTogdm9pZCB7XG4gICAgdGhpcy50ZWxlZ3JhbUNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxMik7XG4gICAgdGhpcy50ZWxlZ3JhbUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIHRoaXMudGVsZWdyYW1IZWFkZXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdXRVNURVJOIEhPTU9QSE9ORSBURUxFR1JBUEgnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyMzYjI0MTInLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMudGVsZWdyYW1TZW5kZXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdGUk9NOiBSQU5HRVIgQkFSTkFCWScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjNmI0NzI4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMudGVsZWdyYW1IaW50VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyM1YzNjMWUnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAvLyBEZWxpdmVyZWQgcnViYmVyIGluayBzdGFtcFxuICAgIHRoaXMuc3RhbXBDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMzApLnNldFZpc2libGUoZmFsc2UpO1xuICAgIGNvbnN0IHN0QmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHN0QmcuZmlsbFN0eWxlKDB4ZmRmNWRmLCAwLjkyKTtcbiAgICBzdEJnLmZpbGxSb3VuZGVkUmVjdCgtMTA4LCAtMjgsIDIxNiwgNTYsIDgpO1xuICAgIHN0QmcubGluZVN0eWxlKDQsIDB4YjgyOTIxLCAxKTtcbiAgICBzdEJnLnN0cm9rZVJvdW5kZWRSZWN0KC0xMDgsIC0yOCwgMjE2LCA1NiwgOCk7XG4gICAgc3RCZy5saW5lU3R5bGUoMS41LCAweGI4MjkyMSwgMC45KTtcbiAgICBzdEJnLnN0cm9rZVJvdW5kZWRSZWN0KC0xMDEsIC0yMSwgMjAyLCA0MiwgNSk7XG4gICAgY29uc3Qgc3RUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdERUxJVkVSRUQhJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICczMHB4JyxcbiAgICAgICAgY29sb3I6ICcjYjgyOTIxJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5zdGFtcENvbnRhaW5lci5hZGQoW3N0QmcsIHN0VGV4dF0pO1xuICAgIHRoaXMuc3RhbXBDb250YWluZXIuc2V0QW5nbGUoLTkpO1xuXG4gICAgdGhpcy50ZWxlZ3JhbUNvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy50ZWxlZ3JhbUJnLFxuICAgICAgdGhpcy50ZWxlZ3JhbUhlYWRlclRleHQsXG4gICAgICB0aGlzLnRlbGVncmFtU2VuZGVyVGV4dCxcbiAgICAgIHRoaXMudGVsZWdyYW1IaW50VGV4dCxcbiAgICBdKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRDcmFja2xlQWxlcnQoKTogdm9pZCB7XG4gICAgdGhpcy5jcmFja2xlQWxlcnQgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMzQpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuY3JhY2tsZUFsZXJ0QmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuY3JhY2tsZUFsZXJ0QmcuZmlsbFN0eWxlKDB4MWQyZDQ0LCAwLjk0KTtcbiAgICB0aGlzLmNyYWNrbGVBbGVydEJnLmZpbGxSb3VuZGVkUmVjdCgtMTU1LCAtMTUsIDMxMCwgMzAsIDgpO1xuICAgIHRoaXMuY3JhY2tsZUFsZXJ0QmcubGluZVN0eWxlKDIsIDB4NWNlMWU2LCAxKTtcbiAgICB0aGlzLmNyYWNrbGVBbGVydEJnLnN0cm9rZVJvdW5kZWRSZWN0KC0xNTUsIC0xNSwgMzEwLCAzMCwgOCk7XG5cbiAgICB0aGlzLmNyYWNrbGVBbGVydFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NUQVRJQyBTVVJHRSEgQ0FCTEVTIFNDUkFNQkxFRCEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnIzhjZjdmZicsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5jcmFja2xlQWxlcnQuYWRkKFt0aGlzLmNyYWNrbGVBbGVydEJnLCB0aGlzLmNyYWNrbGVBbGVydFRleHRdKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUaXRsZU92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZURpbSA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDEyODAsIDcyMCwgMHgxNjBjMDYsIDAuNTgpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDYwKVxuICAgICAgLnNldEludGVyYWN0aXZlKCk7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg2NSk7XG5cbiAgICBjb25zdCBjYXJkID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAvLyBCcmFzcyAmIGNyZWFtIHZpbnRhZ2UgcGxhcXVlXG4gICAgY2FyZC5maWxsU3R5bGUoMHgxNDBiMDUsIDAuNjUpO1xuICAgIGNhcmQuZmlsbFJvdW5kZWRSZWN0KC0yNTYsIC0xNjIsIDUyMCwgMzM2LCAxOCk7XG4gICAgY2FyZC5maWxsU3R5bGUoMHhiOThkM2MsIDEpO1xuICAgIGNhcmQuZmlsbFJvdW5kZWRSZWN0KC0yNjAsIC0xNjgsIDUyMCwgMzM2LCAxNik7XG4gICAgY2FyZC5saW5lU3R5bGUoMywgMHg0ZDMxMTAsIDEpO1xuICAgIGNhcmQuc3Ryb2tlUm91bmRlZFJlY3QoLTI2MCwgLTE2OCwgNTIwLCAzMzYsIDE2KTtcbiAgICBjYXJkLmZpbGxTdHlsZSgweGZiZjNkYywgMSk7XG4gICAgY2FyZC5maWxsUm91bmRlZFJlY3QoLTI0OCwgLTE1NiwgNDk2LCAzMTIsIDEwKTtcbiAgICBjYXJkLmxpbmVTdHlsZSgyLCAweDhjNjMyYiwgMSk7XG4gICAgY2FyZC5zdHJva2VSb3VuZGVkUmVjdCgtMjQwLCAtMTQ4LCA0ODAsIDI5NiwgNyk7XG5cbiAgICAvLyBDb3JuZXIgcml2ZXRzXG4gICAgZm9yIChjb25zdCBbcngsIHJ5XSBvZiBbXG4gICAgICBbLTI1MiwgLTE2MF0sXG4gICAgICBbMjUyLCAtMTYwXSxcbiAgICAgIFstMjUyLCAxNjBdLFxuICAgICAgWzI1MiwgMTYwXSxcbiAgICBdKSB7XG4gICAgICBjYXJkLmZpbGxTdHlsZSgweGY1ZDY4YSwgMSk7XG4gICAgICBjYXJkLmZpbGxDaXJjbGUocngsIHJ5LCA0KTtcbiAgICAgIGNhcmQubGluZVN0eWxlKDEsIDB4NGQzMTEwLCAxKTtcbiAgICAgIGNhcmQuc3Ryb2tlQ2lyY2xlKHJ4LCByeSwgNCk7XG4gICAgfVxuXG4gICAgY29uc3Qga2lja2VyID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xMjQsICdXRVNURVJOIFRFTEVHUkFQSCBPRkZJQ0UgXHUyMDIyIEVTVC4gMTkyNCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjN2E1MTI4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtNzYsICdIT01PUEhPTkVcXG5TV0lUQ0hCT0FSRCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnNDBweCcsXG4gICAgICAgIGNvbG9yOiAnIzJjMTgwYScsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIGxpbmVTcGFjaW5nOiAtNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIGNvbnN0IGlzQ29hcnNlID1cbiAgICAgIHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmXG4gICAgICB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgY29uc3QgaG93VG8gPSBpc0NvYXJzZVxuICAgICAgPyAnTWF0Y2ggdGhlIGxpdmUgY29taWMgcGFuZWwhXFxuRHJhZyBvciB0YXAgd29yZCBwbHVncyBpbnRvIHRlbGVncmFtIHNvY2tldHMuJ1xuICAgICAgOiAnTWF0Y2ggdGhlIGxpdmUgY29taWMgcGFuZWwhXFxuRHJhZyB3b3JkIHBsdWdzIChvciBjbGljayBwbHVnIFx1MjE5MiBjbGljayBzb2NrZXQpLic7XG5cbiAgICBjb25zdCBkZXNjID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDEwLCBob3dUbywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyM0YTJlMTYnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIGxpbmVTcGFjaW5nOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy50aXRsZUhpZ2hTY29yZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgNTIsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnIzllMmIyNScsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgLy8gVGFjdGlsZSBCcmFzcyBTdGFydCBCdXR0b25cbiAgICBjb25zdCBzdGFydEJ0biA9IHRoaXMuY3JlYXRlQnJhc3NCdXR0b24oMCwgMTA0LCAyMjQsIDUyLCAnU1RBUlQgU0hJRlQnLCAoKSA9PiB7XG4gICAgICB0aGlzLnN0YXJ0U2hpZnQoZmFsc2UpO1xuICAgIH0pO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkKFtjYXJkLCBraWNrZXIsIHRpdGxlLCBkZXNjLCB0aGlzLnRpdGxlSGlnaFNjb3JlVGV4dCwgc3RhcnRCdG5dKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaFRpdGxlSGlnaFNjb3JlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSA+IDApIHtcbiAgICAgIHRoaXMudGl0bGVIaWdoU2NvcmVUZXh0LnNldFRleHQoXG4gICAgICAgIGBCRVNUIFNISUZUIFNDT1JFOiAke3RoaXMuc2F2ZURhdGEuaGlnaFNjb3JlfSAoJHt0aGlzLnNhdmVEYXRhLmJlc3RBY2N1cmFjeX0lIEFDQylgLFxuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50aXRsZUhpZ2hTY29yZVRleHQuc2V0VGV4dCgnMTAgRElTUEFUQ0hFUyBcdTIwMjIgV0FUQ0ggT1VUIEZPUiBTVEFUSUMgU1VSR0VTIScpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRFbmRPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMuZW5kRGltID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgMTI4MCwgNzIwLCAweDE2MGMwNiwgMC42OClcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoNjApXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoKVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5lbmRPdmVybGF5ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDY1KS5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNhcmQuZmlsbFN0eWxlKDB4Yjk4ZDNjLCAxKTtcbiAgICBjYXJkLmZpbGxSb3VuZGVkUmVjdCgtMjU1LCAtMTcyLCA1MTAsIDM0NCwgMTYpO1xuICAgIGNhcmQubGluZVN0eWxlKDMsIDB4NGQzMTEwLCAxKTtcbiAgICBjYXJkLnN0cm9rZVJvdW5kZWRSZWN0KC0yNTUsIC0xNzIsIDUxMCwgMzQ0LCAxNik7XG4gICAgY2FyZC5maWxsU3R5bGUoMHhmYmYzZGMsIDEpO1xuICAgIGNhcmQuZmlsbFJvdW5kZWRSZWN0KC0yNDMsIC0xNjAsIDQ4NiwgMzIwLCAxMCk7XG4gICAgY2FyZC5saW5lU3R5bGUoMiwgMHg4YzYzMmIsIDEpO1xuICAgIGNhcmQuc3Ryb2tlUm91bmRlZFJlY3QoLTIzNSwgLTE1MiwgNDcwLCAzMDQsIDcpO1xuXG4gICAgY29uc3QgaGVhZGluZyA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMTE4LCAnU0hJRlQgQ09NUExFVEUhJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICczNnB4JyxcbiAgICAgICAgY29sb3I6ICcjMmMxODBhJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLmVuZFJhbmtUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC03NiwgJ1JBTks6IE1BU1RFUiBURUxFR1JBUEhJU1QnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2I4MjkyMScsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5lbmRTdGF0c1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTQsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnIzNiMjQxMicsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgbGluZVNwYWNpbmc6IDgsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb25zdCBwbGF5QWdhaW5CdG4gPSB0aGlzLmNyZWF0ZUJyYXNzQnV0dG9uKC0xMDUsIDEwNCwgMTkwLCA0OCwgJ1BMQVkgQUdBSU4nLCAoKSA9PiB7XG4gICAgICB0aGlzLnN0YXJ0U2hpZnQoZmFsc2UpO1xuICAgIH0pO1xuICAgIGNvbnN0IHNodWZmbGVCdG4gPSB0aGlzLmNyZWF0ZUJyYXNzQnV0dG9uKDEwNSwgMTA0LCAxOTAsIDQ4LCAnU0hVRkZMRSBTSElGVCcsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnRTaGlmdCh0cnVlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZW5kT3ZlcmxheS5hZGQoW1xuICAgICAgY2FyZCxcbiAgICAgIGhlYWRpbmcsXG4gICAgICB0aGlzLmVuZFJhbmtUZXh0LFxuICAgICAgdGhpcy5lbmRTdGF0c1RleHQsXG4gICAgICBwbGF5QWdhaW5CdG4sXG4gICAgICBzaHVmZmxlQnRuLFxuICAgIF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVCcmFzc0J1dHRvbihcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICBvbkNsaWNrOiAoKSA9PiB2b2lkLFxuICApOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHtcbiAgICBjb25zdCBidG4gPSB0aGlzLmFkZC5jb250YWluZXIoeCwgeSk7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGRyYXdCdG4gPSAocHJlc3NlZDogYm9vbGVhbiwgaG92ZXI6IGJvb2xlYW4pID0+IHtcbiAgICAgIGJnLmNsZWFyKCk7XG4gICAgICBjb25zdCBmaWxsID0gcHJlc3NlZCA/IDB4Yjg3ZTIyIDogaG92ZXIgPyAweGYyYzg2MyA6IDB4ZGZhOTNlO1xuICAgICAgYmcuZmlsbFN0eWxlKDB4NGQzMTEwLCAxKTtcbiAgICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiArIDMsIHcsIGgsIDEwKTtcbiAgICAgIGJnLmZpbGxTdHlsZShmaWxsLCAxKTtcbiAgICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiArIChwcmVzc2VkID8gMiA6IDApLCB3LCBoLCAxMCk7XG4gICAgICBiZy5saW5lU3R5bGUoMi41LCAweDNiMjQxMiwgMSk7XG4gICAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiArIChwcmVzc2VkID8gMiA6IDApLCB3LCBoLCAxMCk7XG4gICAgfTtcbiAgICBkcmF3QnRuKGZhbHNlLCBmYWxzZSk7XG5cbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgbGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6ICcjMjQxNDA5JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBidG4uYWRkKFtiZywgdHh0XSk7XG4gICAgYnRuLnNldEludGVyYWN0aXZlKFxuICAgICAgbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgtdyAvIDIsIC1oIC8gMiwgdywgaCksXG4gICAgICBQaGFzZXIuR2VvbS5SZWN0YW5nbGUuQ29udGFpbnMsXG4gICAgKTtcbiAgICBpZiAoYnRuLmlucHV0KSB7XG4gICAgICBidG4uaW5wdXQuY3Vyc29yID0gJ3BvaW50ZXInO1xuICAgIH1cbiAgICBidG4ub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gZHJhd0J0bihmYWxzZSwgdHJ1ZSkpO1xuICAgIGJ0bi5vbigncG9pbnRlcm91dCcsICgpID0+IGRyYXdCdG4oZmFsc2UsIGZhbHNlKSk7XG4gICAgYnRuLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgcG9pbnRlci5ldmVudC5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIGRyYXdCdG4odHJ1ZSwgdHJ1ZSk7XG4gICAgICB0aGlzLnNmeC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5zZngucGxheVBsdWdQaWNrdXAoKTtcbiAgICAgIG9uQ2xpY2soKTtcbiAgICB9KTtcbiAgICBidG4ub24oJ3BvaW50ZXJ1cCcsICgpID0+IGRyYXdCdG4oZmFsc2UsIHRydWUpKTtcbiAgICByZXR1cm4gYnRuO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kSW5wdXRIYW5kbGVycygpOiB2b2lkIHtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgIXRoaXMuZHJhZ2dpbmdDYWJsZSkgcmV0dXJuO1xuICAgICAgY29uc3QgZHggPSBwb2ludGVyLnggLSB0aGlzLmRyYWdTdGFydFg7XG4gICAgICBjb25zdCBkeSA9IHBvaW50ZXIueSAtIHRoaXMuZHJhZ1N0YXJ0WTtcbiAgICAgIGlmIChNYXRoLmh5cG90KGR4LCBkeSkgPiA4KSB7XG4gICAgICAgIHRoaXMuZHJhZ01vdmVkID0gdHJ1ZTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmRyYWdNb3ZlZCkge1xuICAgICAgICB0aGlzLmRyYWdnaW5nQ2FibGUueCA9IHBvaW50ZXIueDtcbiAgICAgICAgdGhpcy5kcmFnZ2luZ0NhYmxlLnkgPSBwb2ludGVyLnk7XG4gICAgICAgIHRoaXMuZHJhZ2dpbmdDYWJsZS5jb250YWluZXIuc2V0UG9zaXRpb24ocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCAhdGhpcy5kcmFnZ2luZ0NhYmxlKSByZXR1cm47XG4gICAgICBjb25zdCBjYWJsZSA9IHRoaXMuZHJhZ2dpbmdDYWJsZTtcbiAgICAgIHRoaXMuZHJhZ2dpbmdDYWJsZSA9IG51bGw7XG4gICAgICBjYWJsZS5pc0RyYWdnaW5nID0gZmFsc2U7XG5cbiAgICAgIGlmICh0aGlzLmRyYWdNb3ZlZCkge1xuICAgICAgICBjb25zdCB0YXJnZXQgPSB0aGlzLmZpbmROZWFyZXN0T3BlblNvY2tldChwb2ludGVyLngsIHBvaW50ZXIueSwgNzgpO1xuICAgICAgICBpZiAodGFyZ2V0KSB7XG4gICAgICAgICAgdGhpcy5hdHRlbXB0UGF0Y2goY2FibGUsIHRhcmdldCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5yZXR1cm5DYWJsZUhvbWUoY2FibGUpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRDYWJsZUlkID0gbnVsbDtcbiAgICAgICAgdGhpcy51cGRhdGVDYWJsZUhpZ2hsaWdodHMoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFRhcC9jbGljayB3aXRob3V0IGRyYWdnaW5nIHRvZ2dsZXMgc2VsZWN0aW9uIGZvciB0YXAtdG8tcGF0Y2ggYWNjZXNzaWJpbGl0eVxuICAgICAgICBpZiAodGhpcy5zZWxlY3RlZENhYmxlSWQgPT09IGNhYmxlLmNob2ljZS5pZCkge1xuICAgICAgICAgIHRoaXMuc2VsZWN0ZWRDYWJsZUlkID0gbnVsbDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkQ2FibGVJZCA9IGNhYmxlLmNob2ljZS5pZDtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnJldHVybkNhYmxlSG9tZShjYWJsZSk7XG4gICAgICAgIHRoaXMudXBkYXRlQ2FibGVIaWdobGlnaHRzKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bicsIChldjogS2V5Ym9hcmRFdmVudCkgPT4ge1xuICAgICAgaWYgKGV2LmNvZGUgPT09ICdLZXlNJykge1xuICAgICAgICB0aGlzLnNmeC50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMucmVmcmVzaE11dGVCdXR0b24oKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChldi5jb2RlID09PSAnU3BhY2UnIHx8IGV2LmNvZGUgPT09ICdFbnRlcicpKSB7XG4gICAgICAgIHRoaXMuc3RhcnRTaGlmdChmYWxzZSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyAmJiAoZXYuY29kZSA9PT0gJ1NwYWNlJyB8fCBldi5jb2RlID09PSAnRW50ZXInKSkge1xuICAgICAgICB0aGlzLnN0YXJ0U2hpZnQoZmFsc2UpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5kaXNwYXRjaFNvbHZlZCkge1xuICAgICAgICBpZiAoZXYuY29kZSA9PT0gJ0RpZ2l0MScgfHwgZXYuY29kZSA9PT0gJ0RpZ2l0MicgfHwgZXYuY29kZSA9PT0gJ0RpZ2l0MycpIHtcbiAgICAgICAgICBjb25zdCBpZHggPSBOdW1iZXIoZXYuY29kZS5yZXBsYWNlKCdEaWdpdCcsICcnKSkgLSAxO1xuICAgICAgICAgIGNvbnN0IGNhYmxlID0gdGhpcy5jYWJsZXNbaWR4XTtcbiAgICAgICAgICBpZiAoY2FibGUgJiYgY2FibGUubG9ja2VkU29ja2V0SW5kZXggPT09IG51bGwpIHtcbiAgICAgICAgICAgIHRoaXMuc2Z4LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgICAgICB0aGlzLnNmeC5wbGF5UGx1Z1BpY2t1cCgpO1xuICAgICAgICAgICAgdGhpcy5zZWxlY3RlZENhYmxlSWQgPSBjYWJsZS5jaG9pY2UuaWQ7XG4gICAgICAgICAgICB0aGlzLnVwZGF0ZUNhYmxlSGlnaGxpZ2h0cygpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIGlmIChldi5jb2RlID09PSAnRW50ZXInIHx8IGV2LmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgICAgICBjb25zdCBzZWxlY3RlZCA9IHRoaXMuY2FibGVzLmZpbmQoXG4gICAgICAgICAgICAoYykgPT4gYy5jaG9pY2UuaWQgPT09IHRoaXMuc2VsZWN0ZWRDYWJsZUlkICYmIGMubG9ja2VkU29ja2V0SW5kZXggPT09IG51bGwsXG4gICAgICAgICAgKTtcbiAgICAgICAgICBjb25zdCBvcGVuU29ja2V0ID0gdGhpcy5zb2NrZXRzLmZpbmQoKHMpID0+ICFzLmZpbGxlZCk7XG4gICAgICAgICAgaWYgKHNlbGVjdGVkICYmIG9wZW5Tb2NrZXQpIHtcbiAgICAgICAgICAgIHRoaXMuYXR0ZW1wdFBhdGNoKHNlbGVjdGVkLCBvcGVuU29ja2V0KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydFNoaWZ0KHNodWZmbGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5zZngudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmlzUGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuYmVzdFN0cmVhayA9IDA7XG4gICAgdGhpcy5hdHRlbXB0cyA9IDA7XG4gICAgdGhpcy5jb3JyZWN0Q291bnQgPSAwO1xuICAgIHRoaXMuZGlzcGF0Y2hJbmRleCA9IDA7XG4gICAgdGhpcy5kaXNwYXRjaFNvbHZlZCA9IGZhbHNlO1xuICAgIHRoaXMuYWR2YW5jZVRpbWVyID0gMDtcbiAgICB0aGlzLm1pc3Rha2VUaW1lciA9IDA7XG4gICAgdGhpcy5jcmFja2xlQWN0aXZlVGltZXIgPSAwO1xuICAgIHRoaXMuc2VsZWN0ZWRDYWJsZUlkID0gbnVsbDtcbiAgICB0aGlzLmRyYWdnaW5nQ2FibGUgPSBudWxsO1xuXG4gICAgdGhpcy5kaXNwYXRjaE9yZGVyID0gWy4uLkRJU1BBVENIRVNdO1xuICAgIGlmIChzaHVmZmxlZCkge1xuICAgICAgZm9yIChsZXQgaSA9IHRoaXMuZGlzcGF0Y2hPcmRlci5sZW5ndGggLSAxOyBpID4gMDsgaS0tKSB7XG4gICAgICAgIGNvbnN0IGogPSBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAoaSArIDEpKTtcbiAgICAgICAgW3RoaXMuZGlzcGF0Y2hPcmRlcltpXSwgdGhpcy5kaXNwYXRjaE9yZGVyW2pdXSA9IFtcbiAgICAgICAgICB0aGlzLmRpc3BhdGNoT3JkZXJbal0sXG4gICAgICAgICAgdGhpcy5kaXNwYXRjaE9yZGVyW2ldLFxuICAgICAgICBdO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMudGl0bGVEaW0uc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5lbmREaW0uc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5lbmRPdmVybGF5LnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5sb2FkRGlzcGF0Y2goMCwgdHJ1ZSk7XG4gICAgdGhpcy51cGRhdGVIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3VycmVudERpc3BhdGNoKCk6IERpc3BhdGNoQ29uZmlnIHtcbiAgICByZXR1cm4gdGhpcy5kaXNwYXRjaE9yZGVyW3RoaXMuZGlzcGF0Y2hJbmRleF0gfHwgRElTUEFUQ0hFU1swXTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZERpc3BhdGNoKGluZGV4OiBudW1iZXIsIHBsYXlBcnJpdmFsU2Z4OiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5kaXNwYXRjaEluZGV4ID0gaW5kZXg7XG4gICAgY29uc3QgZGlzcGF0Y2ggPSB0aGlzLmdldEN1cnJlbnREaXNwYXRjaCgpO1xuICAgIHRoaXMuZGlzcGF0Y2hTb2x2ZWQgPSBmYWxzZTtcbiAgICB0aGlzLmFkdmFuY2VUaW1lciA9IDA7XG4gICAgdGhpcy5taXN0YWtlVGltZXIgPSAwO1xuICAgIHRoaXMuc2VsZWN0ZWRDYWJsZUlkID0gbnVsbDtcbiAgICB0aGlzLmRyYWdnaW5nQ2FibGUgPSBudWxsO1xuICAgIHRoaXMuY3JhY2tsZUFjdGl2ZVRpbWVyID0gMDtcbiAgICB0aGlzLmNyYWNrbGVDb29sZG93biA9IGRpc3BhdGNoLmlzVG9uZ3VlVHdpc3RlciA/IDUuOCA6IDcuNTtcbiAgICB0aGlzLmNyYWNrbGVBbGVydC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnN0YW1wQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gVXBkYXRlIENvbWljXG4gICAgdGhpcy5jb21pYy5zZXREaXNwYXRjaChkaXNwYXRjaC5jb21pY0lkKTtcblxuICAgIC8vIFVwZGF0ZSBUZWxlZ3JhbSB0ZXh0XG4gICAgdGhpcy50ZWxlZ3JhbUhlYWRlclRleHQuc2V0VGV4dChgV0VTVEVSTiBIT01PUEhPTkUgVEVMRUdSQVBIIFx1MjAxNCAke2Rpc3BhdGNoLmNvZGV9YCk7XG4gICAgdGhpcy50ZWxlZ3JhbVNlbmRlclRleHQuc2V0VGV4dChgRlJPTTogJHtkaXNwYXRjaC5zZW5kZXJ9YCk7XG4gICAgY29uc3QgaXNDb2Fyc2UgPVxuICAgICAgdHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiZcbiAgICAgIHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICB0aGlzLnRlbGVncmFtSGludFRleHQuc2V0VGV4dChcbiAgICAgIGlzQ29hcnNlXG4gICAgICAgID8gJ0RyYWcgYSB3b3JkIHBsdWcgKG9yIHRhcCBwbHVnIFx1MjE5MiB0YXAgc29ja2V0KSB0byBwYXRjaCEnXG4gICAgICAgIDogJ0RyYWcgYSB3b3JkIHBsdWcgaW50byBhIGJyYXNzIHNvY2tldCAob3IgY2xpY2sgcGx1ZyBcdTIxOTIgY2xpY2sgc29ja2V0KS4nLFxuICAgICk7XG4gICAgdGhpcy50ZWxlZ3JhbUhpbnRUZXh0LnNldENvbG9yKCcjNWMzYzFlJyk7XG5cbiAgICAvLyBSZWJ1aWxkIHNvY2tldHMgJiBjYWJsZXMgZm9yIHRoaXMgZGlzcGF0Y2hcbiAgICB0aGlzLmNsZWFyRGlzcGF0Y2hPYmplY3RzKCk7XG4gICAgdGhpcy5idWlsZERpc3BhdGNoU2VudGVuY2VBbmRTb2NrZXRzKGRpc3BhdGNoKTtcbiAgICB0aGlzLmJ1aWxkRGlzcGF0Y2hDYWJsZXMoZGlzcGF0Y2gpO1xuXG4gICAgdGhpcy5sYXlvdXQodGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG4gICAgdGhpcy51cGRhdGVIdWQoKTtcblxuICAgIGlmIChwbGF5QXJyaXZhbFNmeCkge1xuICAgICAgdGhpcy5zZngucGxheU1vcnNlQXJyaXZhbCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJEaXNwYXRjaE9iamVjdHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCB0IG9mIHRoaXMuc2VudGVuY2VUZXh0cykge1xuICAgICAgdC5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuc2VudGVuY2VUZXh0cyA9IFtdO1xuXG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc29ja2V0cykge1xuICAgICAgcy5zcHJpdGUuZGVzdHJveSgpO1xuICAgICAgcy5sYW1wLmRlc3Ryb3koKTtcbiAgICAgIHMuc2xvdEJnLmRlc3Ryb3koKTtcbiAgICAgIHMud29yZFRleHQuZGVzdHJveSgpO1xuICAgICAgcy5oaXRab25lLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5zb2NrZXRzID0gW107XG5cbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jYWJsZXMpIHtcbiAgICAgIGMuY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5jYWJsZXMgPSBbXTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGREaXNwYXRjaFNlbnRlbmNlQW5kU29ja2V0cyhkaXNwYXRjaDogRGlzcGF0Y2hDb25maWcpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHNlZyBvZiBkaXNwYXRjaC5zZWdtZW50cykge1xuICAgICAgaWYgKHNlZy50eXBlID09PSAndGV4dCcpIHtcbiAgICAgICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgICAgICAudGV4dCgwLCAwLCBzZWcudGV4dCwge1xuICAgICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgICAgICBjb2xvcjogJyMyNDE0MDknLFxuICAgICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgICAgICAuc2V0RGVwdGgoMTYpO1xuICAgICAgICB0aGlzLnNlbnRlbmNlVGV4dHMucHVzaCh0eHQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3Qgc2xvdEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNSk7XG4gICAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdicmFzc19zb2NrZXQnKS5zZXREZXB0aCgxNyk7XG4gICAgICAgIGNvbnN0IGxhbXAgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnaW5kaWNhdG9yX2xhbXAnKS5zZXREZXB0aCgxNykuc2V0VGludCgweDdjNjg1Mik7XG4gICAgICAgIGNvbnN0IHdvcmRUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgICAudGV4dCgwLCAwLCAnX19fX19fJywge1xuICAgICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgICAgICBjb2xvcjogJyM3YTUxMjgnLFxuICAgICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAgIC5zZXREZXB0aCgxOCk7XG4gICAgICAgIGNvbnN0IGhpdFpvbmUgPSB0aGlzLmFkZFxuICAgICAgICAgIC56b25lKDAsIDAsIDEwOCwgNjYpXG4gICAgICAgICAgLnNldERlcHRoKDE5KVxuICAgICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICAgICAgY29uc3Qgc29ja2V0T2JqOiBTb2NrZXRPYmogPSB7XG4gICAgICAgICAgYmxhbmtJbmRleDogc2VnLmJsYW5rSW5kZXgsXG4gICAgICAgICAgYW5zd2VyOiBzZWcuYW5zd2VyLFxuICAgICAgICAgIHg6IDAsXG4gICAgICAgICAgeTogMCxcbiAgICAgICAgICBoaXRSYWRpdXM6IDU0LFxuICAgICAgICAgIGZpbGxlZDogZmFsc2UsXG4gICAgICAgICAgZmlsbGVkV29yZDogJycsXG4gICAgICAgICAgZmlsbGVkQ2FibGVJZDogbnVsbCxcbiAgICAgICAgICBtaXN0YWtlczogMCxcbiAgICAgICAgICBzcHJpdGUsXG4gICAgICAgICAgbGFtcCxcbiAgICAgICAgICBzbG90QmcsXG4gICAgICAgICAgd29yZFRleHQsXG4gICAgICAgICAgaGl0Wm9uZSxcbiAgICAgICAgfTtcblxuICAgICAgICBoaXRab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmRpc3BhdGNoU29sdmVkIHx8IHNvY2tldE9iai5maWxsZWQpIHJldHVybjtcbiAgICAgICAgICBpZiAodGhpcy5zZWxlY3RlZENhYmxlSWQpIHtcbiAgICAgICAgICAgIGNvbnN0IGNhYmxlID0gdGhpcy5jYWJsZXMuZmluZChcbiAgICAgICAgICAgICAgKGMpID0+IGMuY2hvaWNlLmlkID09PSB0aGlzLnNlbGVjdGVkQ2FibGVJZCAmJiBjLmxvY2tlZFNvY2tldEluZGV4ID09PSBudWxsLFxuICAgICAgICAgICAgKTtcbiAgICAgICAgICAgIGlmIChjYWJsZSkge1xuICAgICAgICAgICAgICB0aGlzLmF0dGVtcHRQYXRjaChjYWJsZSwgc29ja2V0T2JqKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHRoaXMuc29ja2V0cy5wdXNoKHNvY2tldE9iaik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZERpc3BhdGNoQ2FibGVzKGRpc3BhdGNoOiBEaXNwYXRjaENvbmZpZyk6IHZvaWQge1xuICAgIGRpc3BhdGNoLmNob2ljZXMuZm9yRWFjaCgoY2hvaWNlLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyNik7XG4gICAgICBjb25zdCByaW5nR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IHBsdWdJbWcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYnJhc3NfcGx1ZycpLnNldFNjYWxlKDAuMjQpO1xuICAgICAgY29uc3QgbGFiZWxCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBsYWJlbFRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAtMzYsIGNob2ljZS53b3JkLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZjllOCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgICBjb250YWluZXIuYWRkKFtyaW5nR2Z4LCBwbHVnSW1nLCBsYWJlbEJnLCBsYWJlbFRleHRdKTtcbiAgICAgIGNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZShcbiAgICAgICAgbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgtNTYsIC01NCwgMTEyLCA4OCksXG4gICAgICAgIFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWlucyxcbiAgICAgICk7XG4gICAgICBpZiAoY29udGFpbmVyLmlucHV0KSB7XG4gICAgICAgIGNvbnRhaW5lci5pbnB1dC5jdXJzb3IgPSAnZ3JhYic7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGNhYmxlT2JqOiBDYWJsZU9iaiA9IHtcbiAgICAgICAgY2hvaWNlLFxuICAgICAgICBpbmRleDogaWR4LFxuICAgICAgICBhbmNob3JYOiAwLFxuICAgICAgICBhbmNob3JZOiAwLFxuICAgICAgICBob21lWDogMCxcbiAgICAgICAgaG9tZVk6IDAsXG4gICAgICAgIHg6IDAsXG4gICAgICAgIHk6IDAsXG4gICAgICAgIGxvY2tlZFNvY2tldEluZGV4OiBudWxsLFxuICAgICAgICBpc0RyYWdnaW5nOiBmYWxzZSxcbiAgICAgICAgaXNQb3BwaW5nQmFjazogZmFsc2UsXG4gICAgICAgIHBvcFRpbWVyOiAwLFxuICAgICAgICBwb3BTdGFydFg6IDAsXG4gICAgICAgIHBvcFN0YXJ0WTogMCxcbiAgICAgICAgY29udGFpbmVyLFxuICAgICAgICBwbHVnSW1nLFxuICAgICAgICByaW5nR2Z4LFxuICAgICAgICBsYWJlbEJnLFxuICAgICAgICBsYWJlbFRleHQsXG4gICAgICB9O1xuXG4gICAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuZGlzcGF0Y2hTb2x2ZWQpIHJldHVybjtcbiAgICAgICAgaWYgKGNhYmxlT2JqLmxvY2tlZFNvY2tldEluZGV4ICE9PSBudWxsKSByZXR1cm47XG4gICAgICAgIHRoaXMuc2Z4LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuc2Z4LnBsYXlQbHVnUGlja3VwKCk7XG4gICAgICAgIC8vIENsZWFyIGFueSBsaW5nZXJpbmcgbWlzdGFrZSBnYWcgd2hlbiBwbGF5ZXIgZ3JhYnMgYSBuZXcgY2FibGVcbiAgICAgICAgaWYgKHRoaXMubWlzdGFrZVRpbWVyID4gMCkge1xuICAgICAgICAgIHRoaXMubWlzdGFrZVRpbWVyID0gMDtcbiAgICAgICAgICB0aGlzLmNvbWljLmNsZWFyTWlzdGFrZSgpO1xuICAgICAgICB9XG4gICAgICAgIGNhYmxlT2JqLmlzRHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgICBjYWJsZU9iai5pc1BvcHBpbmdCYWNrID0gZmFsc2U7XG4gICAgICAgIHRoaXMuZHJhZ2dpbmdDYWJsZSA9IGNhYmxlT2JqO1xuICAgICAgICB0aGlzLmRyYWdTdGFydFggPSBwb2ludGVyLng7XG4gICAgICAgIHRoaXMuZHJhZ1N0YXJ0WSA9IHBvaW50ZXIueTtcbiAgICAgICAgdGhpcy5kcmFnTW92ZWQgPSBmYWxzZTtcbiAgICAgICAgY29udGFpbmVyLnNldERlcHRoKDMyKTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmRyYXdDYWJsZUJhZGdlKGNhYmxlT2JqLCBmYWxzZSk7XG4gICAgICB0aGlzLmNhYmxlcy5wdXNoKGNhYmxlT2JqKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NhYmxlQmFkZ2UoY2FibGU6IENhYmxlT2JqLCBzZWxlY3RlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSBjYWJsZS5yaW5nR2Z4O1xuICAgIGNvbnN0IGJnID0gY2FibGUubGFiZWxCZztcbiAgICBnLmNsZWFyKCk7XG4gICAgYmcuY2xlYXIoKTtcblxuICAgIC8vIENvbG9yZWQgaW5zdWxhdGVkIGNvbGxhciByaW5nIGFyb3VuZCB0aGUgYnJhc3MgcGx1Z1xuICAgIGcubGluZVN0eWxlKHNlbGVjdGVkID8gNSA6IDQsIGNhYmxlLmNob2ljZS5jb2xvciwgMSk7XG4gICAgZy5zdHJva2VDaXJjbGUoMCwgMCwgMzEpO1xuICAgIGlmIChzZWxlY3RlZCkge1xuICAgICAgZy5saW5lU3R5bGUoMywgMHhmZmUxNGQsIDEpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoMCwgMCwgMzYpO1xuICAgIH1cblxuICAgIC8vIFdvcmQgcGxhcXVlIHRhZyBhYm92ZSBwbHVnXG4gICAgY29uc3QgdyA9IE1hdGgubWF4KDgyLCBjYWJsZS5jaG9pY2Uud29yZC5sZW5ndGggKiAxMiArIDI0KTtcbiAgICBiZy5maWxsU3R5bGUoY2FibGUuY2hvaWNlLmNvbG9yLCAxKTtcbiAgICBiZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtNTIsIHcsIDMwLCA4KTtcbiAgICBiZy5saW5lU3R5bGUoc2VsZWN0ZWQgPyAzIDogMiwgc2VsZWN0ZWQgPyAweGZmZTE0ZCA6IDB4MjQxNDA5LCAxKTtcbiAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC01MiwgdywgMzAsIDgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDYWJsZUhpZ2hsaWdodHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2FibGVzKSB7XG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gYy5jaG9pY2UuaWQgPT09IHRoaXMuc2VsZWN0ZWRDYWJsZUlkICYmIGMubG9ja2VkU29ja2V0SW5kZXggPT09IG51bGw7XG4gICAgICB0aGlzLmRyYXdDYWJsZUJhZGdlKGMsIGlzU2VsZWN0ZWQpO1xuICAgICAgaWYgKGMubG9ja2VkU29ja2V0SW5kZXggPT09IG51bGwgJiYgIWMuaXNEcmFnZ2luZyAmJiAhYy5pc1BvcHBpbmdCYWNrKSB7XG4gICAgICAgIGMueSA9IGlzU2VsZWN0ZWQgPyBjLmhvbWVZIC0gMTAgOiBjLmhvbWVZO1xuICAgICAgICBjLmNvbnRhaW5lci5zZXRQb3NpdGlvbihjLngsIGMueSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5kTmVhcmVzdE9wZW5Tb2NrZXQoeDogbnVtYmVyLCB5OiBudW1iZXIsIG1heERpc3Q6IG51bWJlcik6IFNvY2tldE9iaiB8IG51bGwge1xuICAgIGxldCBiZXN0OiBTb2NrZXRPYmogfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSBtYXhEaXN0O1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNvY2tldHMpIHtcbiAgICAgIGlmIChzLmZpbGxlZCkgY29udGludWU7XG4gICAgICBjb25zdCBkID0gTWF0aC5oeXBvdCh4IC0gcy54LCB5IC0gcy55KTtcbiAgICAgIGlmIChkIDwgYmVzdERpc3QpIHtcbiAgICAgICAgYmVzdERpc3QgPSBkO1xuICAgICAgICBiZXN0ID0gcztcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3Q7XG4gIH1cblxuICBwcml2YXRlIHJldHVybkNhYmxlSG9tZShjYWJsZTogQ2FibGVPYmopOiB2b2lkIHtcbiAgICBjYWJsZS5pc1BvcHBpbmdCYWNrID0gdHJ1ZTtcbiAgICBjYWJsZS5wb3BUaW1lciA9IDA7XG4gICAgY2FibGUucG9wU3RhcnRYID0gY2FibGUueDtcbiAgICBjYWJsZS5wb3BTdGFydFkgPSBjYWJsZS55O1xuICAgIGNhYmxlLmNvbnRhaW5lci5zZXREZXB0aCgyNik7XG4gIH1cblxuICBwcml2YXRlIGF0dGVtcHRQYXRjaChjYWJsZTogQ2FibGVPYmosIHNvY2tldDogU29ja2V0T2JqKTogdm9pZCB7XG4gICAgdGhpcy5hdHRlbXB0cyArPSAxO1xuICAgIHRoaXMuc2VsZWN0ZWRDYWJsZUlkID0gbnVsbDtcbiAgICBjb25zdCBpc0NvcnJlY3QgPSBjYWJsZS5jaG9pY2Uud29yZC50b0xvd2VyQ2FzZSgpID09PSBzb2NrZXQuYW5zd2VyLnRvTG93ZXJDYXNlKCk7XG5cbiAgICBpZiAoaXNDb3JyZWN0KSB7XG4gICAgICB0aGlzLmNvcnJlY3RDb3VudCArPSAxO1xuICAgICAgdGhpcy5zdHJlYWsgKz0gMTtcbiAgICAgIHRoaXMuYmVzdFN0cmVhayA9IE1hdGgubWF4KHRoaXMuYmVzdFN0cmVhaywgdGhpcy5zdHJlYWspO1xuICAgICAgY29uc3QgZGlzcGF0Y2ggPSB0aGlzLmdldEN1cnJlbnREaXNwYXRjaCgpO1xuICAgICAgY29uc3QgYmFzZVB0cyA9IGRpc3BhdGNoLmlzVG9uZ3VlVHdpc3RlciA/IDE1MCA6IDEwMDtcbiAgICAgIHRoaXMuc2NvcmUgKz0gYmFzZVB0cyArIE1hdGgubWluKHRoaXMuc3RyZWFrIC0gMSwgOCkgKiAyNTtcblxuICAgICAgc29ja2V0LmZpbGxlZCA9IHRydWU7XG4gICAgICBzb2NrZXQuZmlsbGVkV29yZCA9IHNvY2tldC5hbnN3ZXI7XG4gICAgICBzb2NrZXQuZmlsbGVkQ2FibGVJZCA9IGNhYmxlLmNob2ljZS5pZDtcbiAgICAgIHNvY2tldC53b3JkVGV4dC5zZXRUZXh0KHNvY2tldC5hbnN3ZXIpLnNldENvbG9yKCcjMWU1YzMyJyk7XG4gICAgICBzb2NrZXQubGFtcC5zZXRUaW50KDB4NjNmNThhKTtcblxuICAgICAgY2FibGUubG9ja2VkU29ja2V0SW5kZXggPSBzb2NrZXQuYmxhbmtJbmRleDtcbiAgICAgIGNhYmxlLnggPSBzb2NrZXQueDtcbiAgICAgIGNhYmxlLnkgPSBzb2NrZXQueSArIDE4O1xuICAgICAgY2FibGUuY29udGFpbmVyLnNldFBvc2l0aW9uKGNhYmxlLngsIGNhYmxlLnkpLnNldERlcHRoKDI1KTtcbiAgICAgIGNhYmxlLmxhYmVsVGV4dC5zZXRUZXh0KHNvY2tldC5hbnN3ZXIpO1xuICAgICAgY2FibGUubGFiZWxUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgY2FibGUubGFiZWxCZy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIGNhYmxlLnBsdWdJbWcuc2V0U2NhbGUoMC4xOCk7XG4gICAgICBjYWJsZS5yaW5nR2Z4LmNsZWFyKCk7XG4gICAgICBjYWJsZS5yaW5nR2Z4LmxpbmVTdHlsZSgzLCBjYWJsZS5jaG9pY2UuY29sb3IsIDEpO1xuICAgICAgY2FibGUucmluZ0dmeC5zdHJva2VDaXJjbGUoMCwgMCwgMjIpO1xuXG4gICAgICB0aGlzLnNmeC5wbGF5UGx1Z1NuYXAoKTtcbiAgICAgIHRoaXMuc3Bhd25TcGFya3Moc29ja2V0LngsIHNvY2tldC55LCAweGZmZTE0ZCwgMTQpO1xuICAgICAgdGhpcy5kcmF3U29ja2V0Qm94KHNvY2tldCwgZmFsc2UpO1xuXG4gICAgICAvLyBDbGVhciBhbnkgcHJldmlvdXMgbWlzdGFrZSBnYWdcbiAgICAgIHRoaXMubWlzdGFrZVRpbWVyID0gMDtcbiAgICAgIHRoaXMuY29taWMuY2xlYXJNaXN0YWtlKCk7XG5cbiAgICAgIC8vIENoZWNrIGlmIGFsbCBibGFua3MgYXJlIGZpbGxlZFxuICAgICAgaWYgKHRoaXMuc29ja2V0cy5ldmVyeSgocykgPT4gcy5maWxsZWQpKSB7XG4gICAgICAgIHRoaXMub25EaXNwYXRjaERlbGl2ZXJlZCgpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBXcm9uZyBob21vcGhvbmUgLT4gaGlsYXJpb3VzIGxpdGVyYWwgbWlzdGFrZSBhbmltYXRpb24hXG4gICAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgICBzb2NrZXQubWlzdGFrZXMgKz0gMTtcbiAgICAgIGNvbnN0IGRpc3BhdGNoID0gdGhpcy5nZXRDdXJyZW50RGlzcGF0Y2goKTtcbiAgICAgIGNvbnN0IGdhZyA9IGRpc3BhdGNoLndyb25nR2Fnc1tjYWJsZS5jaG9pY2Uud29yZF0gfHxcbiAgICAgICAgZGlzcGF0Y2gud3JvbmdHYWdzW2NhYmxlLmNob2ljZS53b3JkLnRvTG93ZXJDYXNlKCldIHx8IHtcbiAgICAgICAgICBoZWFkbGluZTogJ01JWEVEIFNJR05BTFMhJyxcbiAgICAgICAgICBzdWJsaW5lOiBgXCIke2NhYmxlLmNob2ljZS53b3JkfVwiIG1ha2VzIGEgZ29vZnkgdGVsZWdyYW0gaGVyZSFgLFxuICAgICAgICAgIHNmeDogJ2JvaW5nJyBhcyBjb25zdCxcbiAgICAgICAgfTtcblxuICAgICAgdGhpcy5zZngucGxheVdyb25nR2FnKGdhZy5zZngpO1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTgwLCAwLjAwNik7XG4gICAgICB0aGlzLnNwYXduU3BhcmtzKHNvY2tldC54LCBzb2NrZXQueSwgMHhmZjU5NDcsIDE2KTtcblxuICAgICAgLy8gQnJpZWZseSBwbGFjZSBwbHVnIGF0IHNvY2tldCwgdGhlbiBwb3AgYmFjayBob21lXG4gICAgICBjYWJsZS54ID0gc29ja2V0Lng7XG4gICAgICBjYWJsZS55ID0gc29ja2V0LnkgKyAxMDtcbiAgICAgIGNhYmxlLmNvbnRhaW5lci5zZXRQb3NpdGlvbihjYWJsZS54LCBjYWJsZS55KTtcbiAgICAgIHRoaXMucmV0dXJuQ2FibGVIb21lKGNhYmxlKTtcblxuICAgICAgLy8gU2hvdyBsaXRlcmFsIG1pc3Rha2UgZ2FnIGluIG1pbmktY29taWMgcHJldmlld1xuICAgICAgdGhpcy5jb21pYy50cmlnZ2VyTWlzdGFrZShjYWJsZS5jaG9pY2Uud29yZCwgZ2FnLmhlYWRsaW5lLCBnYWcuc3VibGluZSk7XG4gICAgICB0aGlzLm1pc3Rha2VUaW1lciA9IDIuNDtcblxuICAgICAgLy8gRmxhc2ggc29ja2V0IGxhbXAgcmVkIGJyaWVmbHlcbiAgICAgIHNvY2tldC5sYW1wLnNldFRpbnQoMHhmZjRkNGQpO1xuICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDU1MCwgKCkgPT4ge1xuICAgICAgICBpZiAoIXNvY2tldC5maWxsZWQgJiYgc29ja2V0LmxhbXAuYWN0aXZlKSB7XG4gICAgICAgICAgc29ja2V0LmxhbXAuc2V0VGludCgweDdjNjg1Mik7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICAvLyBSZXZlYWwgaGVscGZ1bCBjbHVlIGFmdGVyIDIgbWlzdGFrZXMgb24gdGhpcyBibGFua1xuICAgICAgaWYgKHNvY2tldC5taXN0YWtlcyA+PSAyKSB7XG4gICAgICAgIHRoaXMudGVsZWdyYW1IaW50VGV4dC5zZXRUZXh0KGRpc3BhdGNoLmhpbnQpLnNldENvbG9yKCcjOGYxZDE0Jyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVDYWJsZUhpZ2hsaWdodHMoKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBvbkRpc3BhdGNoRGVsaXZlcmVkKCk6IHZvaWQge1xuICAgIHRoaXMuZGlzcGF0Y2hTb2x2ZWQgPSB0cnVlO1xuICAgIHRoaXMuY3JhY2tsZUFjdGl2ZVRpbWVyID0gMDtcbiAgICB0aGlzLmNyYWNrbGVBbGVydC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnNmeC5wbGF5RGVsaXZlcmVkQ2hpbWUoKTtcbiAgICB0aGlzLmNvbWljLnRyaWdnZXJTdWNjZXNzKCk7XG4gICAgdGhpcy5zcGF3blNwYXJrcyh0aGlzLnRlbGVncmFtUmVjdC54LCB0aGlzLnRlbGVncmFtUmVjdC55LCAweGZmZTE0ZCwgMjIpO1xuXG4gICAgLy8gU2xhbSBkb3duIHRoZSBERUxJVkVSRUQhIHN0YW1wXG4gICAgdGhpcy5zdGFtcENvbnRhaW5lclxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMudGVsZWdyYW1SZWN0LngsIHRoaXMudGVsZWdyYW1SZWN0LnkgKyAxMilcbiAgICAgIC5zZXRTY2FsZSgxLjYpXG4gICAgICAuc2V0QWxwaGEoMClcbiAgICAgIC5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLnN0YW1wQ29udGFpbmVyLFxuICAgICAgc2NhbGVYOiAxLFxuICAgICAgc2NhbGVZOiAxLFxuICAgICAgYWxwaGE6IDEsXG4gICAgICBkdXJhdGlvbjogMjEwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgfSk7XG5cbiAgICB0aGlzLmFkdmFuY2VUaW1lciA9IDEuNjU7XG4gIH1cblxuICBwcml2YXRlIGZpbmlzaFNoaWZ0KCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLnNmeC5wbGF5U2hpZnRDb21wbGV0ZSgpO1xuXG4gICAgY29uc3QgYWNjdXJhY3kgPSB0aGlzLmdldEFjY3VyYWN5UGVyY2VudCgpO1xuICAgIGNvbnN0IHJhbmsgPVxuICAgICAgYWNjdXJhY3kgPj0gOTVcbiAgICAgICAgPyAnTUFTVEVSIFRFTEVHUkFQSElTVCdcbiAgICAgICAgOiBhY2N1cmFjeSA+PSA4MFxuICAgICAgICAgID8gJ0NISUVGIFNXSVRDSEJPQVJEIE9QRVJBVE9SJ1xuICAgICAgICAgIDogJ0pVTklPUiBESVNQQVRDSCBDTEVSSyc7XG5cbiAgICBjb25zdCBpc05ld0Jlc3QgPSB0aGlzLnNjb3JlID4gdGhpcy5zYXZlRGF0YS5oaWdoU2NvcmU7XG4gICAgdGhpcy5zYXZlRGF0YSA9IHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICBoaWdoU2NvcmU6IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKSxcbiAgICAgIGJlc3RBY2N1cmFjeTogTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5iZXN0QWNjdXJhY3ksIGFjY3VyYWN5KSxcbiAgICAgIHNoaWZ0c0NvbXBsZXRlZDogdGhpcy5zYXZlRGF0YS5zaGlmdHNDb21wbGV0ZWQgKyAxLFxuICAgIH07XG4gICAgc2F2ZVN0YXRlKFNBVkVfS0VZLCB0aGlzLnNhdmVEYXRhKS5jYXRjaCgoKSA9PiB7XG4gICAgICAvLyBJZ25vcmUgc3RvcmFnZSBlcnJvcnMgZ3JhY2VmdWxseVxuICAgIH0pO1xuXG4gICAgdGhpcy5lbmRSYW5rVGV4dC5zZXRUZXh0KGBSQU5LOiAke3Jhbmt9YCk7XG4gICAgdGhpcy5lbmRTdGF0c1RleHQuc2V0VGV4dChcbiAgICAgIFtcbiAgICAgICAgYEZJTkFMIFNDT1JFOiAke3RoaXMuc2NvcmV9JHtpc05ld0Jlc3QgPyAnICAoTkVXIEJFU1QhKScgOiAnJ31gLFxuICAgICAgICBgQUNDVVJBQ1k6ICR7YWNjdXJhY3l9JSAgKCR7dGhpcy5jb3JyZWN0Q291bnR9LyR7dGhpcy5hdHRlbXB0c30pYCxcbiAgICAgICAgYEJFU1QgU1RSRUFLOiAke3RoaXMuYmVzdFN0cmVha31gLFxuICAgICAgICBgRElTUEFUQ0hFUyBERUxJVkVSRUQ6ICR7dGhpcy5kaXNwYXRjaE9yZGVyLmxlbmd0aH0vJHt0aGlzLmRpc3BhdGNoT3JkZXIubGVuZ3RofWAsXG4gICAgICBdLmpvaW4oJ1xcbicpLFxuICAgICk7XG5cbiAgICB0aGlzLmVuZERpbS5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMuZW5kT3ZlcmxheS5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMucmVmcmVzaFRpdGxlSGlnaFNjb3JlKCk7XG4gIH1cblxuICBwcml2YXRlIGdldEFjY3VyYWN5UGVyY2VudCgpOiBudW1iZXIge1xuICAgIGlmICh0aGlzLmF0dGVtcHRzID09PSAwKSByZXR1cm4gMTAwO1xuICAgIHJldHVybiBNYXRoLnJvdW5kKCh0aGlzLmNvcnJlY3RDb3VudCAvIHRoaXMuYXR0ZW1wdHMpICogMTAwKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlSHVkKCk6IHZvaWQge1xuICAgIGNvbnN0IGRpc3BhdGNoID0gdGhpcy5nZXRDdXJyZW50RGlzcGF0Y2goKTtcbiAgICB0aGlzLmh1ZERpc3BhdGNoVGV4dC5zZXRUZXh0KFxuICAgICAgYERJU1BBVENIICR7dGhpcy5kaXNwYXRjaEluZGV4ICsgMX0vJHt0aGlzLmRpc3BhdGNoT3JkZXIubGVuZ3RofWAsXG4gICAgKTtcbiAgICB0aGlzLmh1ZFR3aXN0ZXJCYWRnZS5zZXRWaXNpYmxlKGRpc3BhdGNoLmlzVG9uZ3VlVHdpc3Rlcik7XG4gICAgdGhpcy5odWRTY29yZVRleHQuc2V0VGV4dChgU0NPUkU6ICR7dGhpcy5zY29yZX0gIHwgIFNUUkVBSzogJHt0aGlzLnN0cmVha31gKTtcbiAgICB0aGlzLmh1ZEFjY1RleHQuc2V0VGV4dChgQUNDOiAke3RoaXMuZ2V0QWNjdXJhY3lQZXJjZW50KCl9JWApO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U29ja2V0Qm94KHNvY2tldDogU29ja2V0T2JqLCBob3ZlcmVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHNvY2tldC5zbG90Qmc7XG4gICAgZy5jbGVhcigpO1xuICAgIGNvbnN0IHcgPSAxMDQ7XG4gICAgY29uc3QgaCA9IDM0O1xuICAgIGNvbnN0IGZpbGwgPSBzb2NrZXQuZmlsbGVkID8gMHhkZmY1ZDggOiBob3ZlcmVkID8gMHhmZmYzYjAgOiAweGY0ZTRjMTtcbiAgICBjb25zdCBib3JkZXIgPSBzb2NrZXQuZmlsbGVkID8gMHgyZjgyNWIgOiBob3ZlcmVkID8gMHhkNDhiMDAgOiAweDhjNjMyYjtcbiAgICBnLmZpbGxTdHlsZShmaWxsLCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChzb2NrZXQueCAtIHcgLyAyLCBzb2NrZXQueSAtIDI2LCB3LCBoLCA3KTtcbiAgICBnLmxpbmVTdHlsZShob3ZlcmVkID8gMyA6IDIsIGJvcmRlciwgMSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChzb2NrZXQueCAtIHcgLyAyLCBzb2NrZXQueSAtIDI2LCB3LCBoLCA3KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TcGFya3MoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGEgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGQgPSA2MCArIE1hdGgucmFuZG9tKCkgKiAxNDA7XG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGEpICogc3BkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYSkgKiBzcGQsXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuMjUgKyBNYXRoLnJhbmRvbSgpICogMC4yNSxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHNpemU6IDIuNSArIE1hdGgucmFuZG9tKCkgKiAzLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyQ3JhY2tsZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNyYWNrbGVBY3RpdmVUaW1lciA9IDEuNjU7XG4gICAgdGhpcy5jcmFja2xlU2NyYW1ibGVUaWNrID0gMDtcbiAgICB0aGlzLnNmeC5wbGF5Q3JhY2tsZSgpO1xuICAgIHRoaXMuY3JhY2tsZUFsZXJ0LnNldFZpc2libGUodHJ1ZSk7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2FibGVzKSB7XG4gICAgICBpZiAoYy5sb2NrZWRTb2NrZXRJbmRleCA9PT0gbnVsbCkge1xuICAgICAgICB0aGlzLnNwYXduU3BhcmtzKGMueCwgYy55LCAweDcwZjNmZiwgNyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzY3JhbWJsZVdvcmQod29yZDogc3RyaW5nKTogc3RyaW5nIHtcbiAgICBjb25zdCBnbHlwaHMgPSAnI0AlJio/ISQnO1xuICAgIGxldCBvdXQgPSAnJztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHdvcmQubGVuZ3RoOyBpKyspIHtcbiAgICAgIG91dCArPVxuICAgICAgICBNYXRoLnJhbmRvbSgpIDwgMC41NVxuICAgICAgICAgID8gZ2x5cGhzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIGdseXBocy5sZW5ndGgpXVxuICAgICAgICAgIDogd29yZFtNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiB3b3JkLmxlbmd0aCldO1xuICAgIH1cbiAgICByZXR1cm4gb3V0O1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyAxLiBEZXNrIGJhY2tncm91bmQgY292ZXJcbiAgICBjb25zdCB0ZXggPSB0aGlzLnRleHR1cmVzLmdldCgnZGVza19iZycpLmdldFNvdXJjZUltYWdlKCk7XG4gICAgY29uc3QgdHcgPSB0ZXggPyB0ZXgud2lkdGggOiAyMDQ4O1xuICAgIGNvbnN0IHRoID0gdGV4ID8gdGV4LmhlaWdodCA6IDEwMjQ7XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyB0dywgaCAvIHRoKTtcbiAgICB0aGlzLmRlc2tCZy5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgLy8gMi4gVG9wIEhVRCBCYXJcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ4MCB8fCB3IDwgNzAwO1xuICAgIGNvbnN0IGh1ZEggPSBjb21wYWN0ID8gNDIgOiA1MDtcbiAgICB0aGlzLmh1ZEJnLmNsZWFyKCk7XG4gICAgdGhpcy5odWRCZy5maWxsU3R5bGUoMHgyNDE0MGEsIDAuOTIpO1xuICAgIHRoaXMuaHVkQmcuZmlsbFJlY3QoMCwgMCwgdywgaHVkSCk7XG4gICAgdGhpcy5odWRCZy5saW5lU3R5bGUoMi41LCAweGM3OWE0NCwgMSk7XG4gICAgdGhpcy5odWRCZy5saW5lQmV0d2VlbigwLCBodWRILCB3LCBodWRIKTtcblxuICAgIGNvbnN0IGh1ZFkgPSBodWRIIC8gMjtcbiAgICBjb25zdCBodWRGb250ID0gY29tcGFjdCA/ICcxMnB4JyA6ICcxNXB4JztcbiAgICB0aGlzLmh1ZERpc3BhdGNoVGV4dC5zZXRGb250U2l6ZShodWRGb250KS5zZXRQb3NpdGlvbigxNiwgaHVkWSk7XG4gICAgdGhpcy5odWRUd2lzdGVyQmFkZ2VcbiAgICAgIC5zZXRQb3NpdGlvbih0aGlzLmh1ZERpc3BhdGNoVGV4dC54ICsgdGhpcy5odWREaXNwYXRjaFRleHQud2lkdGggKyAoY29tcGFjdCA/IDY0IDogODQpLCBodWRZKVxuICAgICAgLnNldFNjYWxlKGNvbXBhY3QgPyAwLjggOiAxKTtcbiAgICB0aGlzLmh1ZFNjb3JlVGV4dC5zZXRGb250U2l6ZShodWRGb250KS5zZXRQb3NpdGlvbih3ICogMC41MiwgaHVkWSk7XG4gICAgdGhpcy5tdXRlQnRuLnNldFBvc2l0aW9uKHcgLSA1MCwgaHVkWSkuc2V0U2NhbGUoY29tcGFjdCA/IDAuODggOiAxKTtcbiAgICB0aGlzLmh1ZEFjY1RleHRcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzE0cHgnKVxuICAgICAgLnNldFBvc2l0aW9uKHcgLSAoY29tcGFjdCA/IDk2IDogMTA2KSwgaHVkWSk7XG5cbiAgICAvLyAzLiBCb3R0b20gQ2FibGUgVHJheVxuICAgIGNvbnN0IHRyYXlIID0gY29tcGFjdCA/IDkyIDogMTI0O1xuICAgIHRoaXMudHJheVJlY3QgPSB7IHg6IDAsIHk6IGggLSB0cmF5SCwgdywgaDogdHJheUggfTtcbiAgICB0aGlzLnRyYXlHZnguY2xlYXIoKTtcbiAgICB0aGlzLnRyYXlHZnguZmlsbFN0eWxlKDB4MWIxMTBhLCAwLjk0KTtcbiAgICB0aGlzLnRyYXlHZnguZmlsbFJlY3QoMCwgaCAtIHRyYXlILCB3LCB0cmF5SCk7XG4gICAgdGhpcy50cmF5R2Z4LmxpbmVTdHlsZSgzLCAweGI5OGQzYywgMSk7XG4gICAgdGhpcy50cmF5R2Z4LmxpbmVCZXR3ZWVuKDAsIGggLSB0cmF5SCwgdywgaCAtIHRyYXlIKTtcbiAgICB0aGlzLnRyYXlHZngubGluZVN0eWxlKDEsIDB4NWMzYzE0LCAxKTtcbiAgICB0aGlzLnRyYXlHZngubGluZUJldHdlZW4oMCwgaCAtIHRyYXlIICsgNSwgdywgaCAtIHRyYXlIICsgNSk7XG5cbiAgICB0aGlzLmNyYWNrbGVBbGVydC5zZXRQb3NpdGlvbih3IC8gMiwgaCAtIHRyYXlIIC0gMTgpLnNldFNjYWxlKGNvbXBhY3QgPyAwLjg1IDogMSk7XG5cbiAgICAvLyA0LiBNaWRkbGUgUGxheWZpZWxkIChDb21pYyBsZWZ0LCBUZWxlZ3JhbSByaWdodCBcdTIwMTQgb3Igc3RhY2tlZCBvbiB0YWxsIHBvcnRyYWl0KVxuICAgIGNvbnN0IHBsYXlUb3AgPSBodWRIICsgKGNvbXBhY3QgPyA4IDogMTYpO1xuICAgIGNvbnN0IHBsYXlCb3R0b20gPSBoIC0gdHJheUggLSAoY29tcGFjdCA/IDEwIDogMTgpO1xuICAgIGNvbnN0IHBsYXlIID0gTWF0aC5tYXgoMTgwLCBwbGF5Qm90dG9tIC0gcGxheVRvcCk7XG4gICAgY29uc3QgaXNQb3J0cmFpdCA9IHcgPCA2MjAgJiYgaCA+IHc7XG5cbiAgICBpZiAoaXNQb3J0cmFpdCkge1xuICAgICAgLy8gU3RhY2tlZCB2ZXJ0aWNhbGx5IG9uIHBvcnRyYWl0IHBob25lXG4gICAgICBjb25zdCBjb21pY0ggPSBwbGF5SCAqIDAuNDQ7XG4gICAgICBjb25zdCBjb21pY0Jhc2UgPSB0aGlzLmNvbWljLmdldEJhc2VTaXplKCk7XG4gICAgICBjb25zdCBjb21pY1NjYWxlID0gTWF0aC5taW4oKHcgLSAyOCkgLyAoY29taWNCYXNlLndpZHRoICsgMjApLCBjb21pY0ggLyAoY29taWNCYXNlLmhlaWdodCArIDIwKSk7XG4gICAgICB0aGlzLmNvbWljLmNvbnRhaW5lclxuICAgICAgICAuc2V0UG9zaXRpb24odyAvIDIsIHBsYXlUb3AgKyBjb21pY0ggKiAwLjUpXG4gICAgICAgIC5zZXRTY2FsZShjb21pY1NjYWxlKTtcblxuICAgICAgY29uc3QgdGdZID0gcGxheVRvcCArIGNvbWljSCArIDEwO1xuICAgICAgY29uc3QgdGdIID0gTWF0aC5tYXgoMTQwLCBwbGF5Qm90dG9tIC0gdGdZKTtcbiAgICAgIHRoaXMudGVsZWdyYW1SZWN0ID0geyB4OiB3IC8gMiwgeTogdGdZICsgdGdIIC8gMiwgdzogdyAtIDI0LCBoOiB0Z0ggfTtcbiAgICAgIHRoaXMudGVsZWdyYXBoS2V5UHJvcC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gU2lkZS1ieS1zaWRlIGxhbmRzY2FwZSBsYXlvdXRcbiAgICAgIGNvbnN0IGdhcCA9IGNvbXBhY3QgPyAxNCA6IDI0O1xuICAgICAgY29uc3QgcGFkWCA9IGNvbXBhY3QgPyAxNCA6IDI4O1xuICAgICAgY29uc3QgYXZhaWxXID0gdyAtIHBhZFggKiAyIC0gZ2FwO1xuICAgICAgY29uc3QgbGVmdFcgPSBhdmFpbFcgKiAwLjQyO1xuICAgICAgY29uc3QgcmlnaHRXID0gYXZhaWxXICogMC41ODtcblxuICAgICAgY29uc3QgY29taWNCYXNlID0gdGhpcy5jb21pYy5nZXRCYXNlU2l6ZSgpO1xuICAgICAgY29uc3QgY29taWNTY2FsZSA9IE1hdGgubWluKFxuICAgICAgICBsZWZ0VyAvIChjb21pY0Jhc2Uud2lkdGggKyAyNCksXG4gICAgICAgIHBsYXlIIC8gKGNvbWljQmFzZS5oZWlnaHQgKyAyNCksXG4gICAgICAgIDEuMTUsXG4gICAgICApO1xuICAgICAgY29uc3QgY29taWNYID0gcGFkWCArIGxlZnRXICogMC41O1xuICAgICAgY29uc3QgY29taWNZID0gcGxheVRvcCArIHBsYXlIICogMC41O1xuICAgICAgdGhpcy5jb21pYy5jb250YWluZXIuc2V0UG9zaXRpb24oY29taWNYLCBjb21pY1kpLnNldFNjYWxlKGNvbWljU2NhbGUpO1xuXG4gICAgICBjb25zdCB0Z1cgPSBNYXRoLm1pbihyaWdodFcsIDY0MCk7XG4gICAgICBjb25zdCB0Z0ggPSBNYXRoLm1pbihwbGF5SCwgY29tcGFjdCA/IDIzNSA6IDM0MCk7XG4gICAgICBjb25zdCB0Z1ggPSBwYWRYICsgbGVmdFcgKyBnYXAgKyByaWdodFcgKiAwLjU7XG4gICAgICBjb25zdCB0Z1kgPSBwbGF5VG9wICsgcGxheUggKiAwLjU7XG4gICAgICB0aGlzLnRlbGVncmFtUmVjdCA9IHsgeDogdGdYLCB5OiB0Z1ksIHc6IHRnVywgaDogdGdIIH07XG5cbiAgICAgIC8vIERlY29yYXRpdmUgTW9yc2UgdGVsZWdyYXBoIGtleSBvbiBib3R0b20tcmlnaHQgY29ybmVyIG9mIGRlc2sgd2hlbiByb29teVxuICAgICAgY29uc3Qgc2hvd0tleSA9IHcgPj0gOTIwICYmIGggPj0gNTYwO1xuICAgICAgdGhpcy50ZWxlZ3JhcGhLZXlQcm9wXG4gICAgICAgIC5zZXRWaXNpYmxlKHNob3dLZXkpXG4gICAgICAgIC5zZXRQb3NpdGlvbih3IC0gNjQsIGggLSB0cmF5SCAtIDU2KVxuICAgICAgICAuc2V0U2NhbGUoMC4zMik7XG4gICAgfVxuXG4gICAgLy8gUmVkcmF3IFRlbGVncmFtIENhcmQgJiBGbG93IFNlbnRlbmNlICsgU29ja2V0c1xuICAgIHRoaXMubGF5b3V0VGVsZWdyYW1Db250ZW50cyhjb21wYWN0KTtcblxuICAgIC8vIExheW91dCBDYWJsZXMgaW4gVHJheVxuICAgIHRoaXMubGF5b3V0Q2FibGVzKGNvbXBhY3QpO1xuXG4gICAgLy8gTGF5b3V0IE92ZXJsYXlzXG4gICAgY29uc3Qgb3ZlcmxheVNjYWxlID0gTWF0aC5taW4oMSwgKHcgLSAyNCkgLyA1NDAsIChoIC0gMjQpIC8gMzcwKTtcbiAgICB0aGlzLnRpdGxlRGltLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2l6ZSh3LCBoKTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNjYWxlKG92ZXJsYXlTY2FsZSk7XG4gICAgdGhpcy5lbmREaW0uc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTaXplKHcsIGgpO1xuICAgIHRoaXMuZW5kT3ZlcmxheS5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNjYWxlKG92ZXJsYXlTY2FsZSk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dFRlbGVncmFtQ29udGVudHMoY29tcGFjdDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHsgeCwgeSwgdywgaCB9ID0gdGhpcy50ZWxlZ3JhbVJlY3Q7XG4gICAgdGhpcy50ZWxlZ3JhbUNvbnRhaW5lci5zZXRQb3NpdGlvbih4LCB5KTtcblxuICAgIGNvbnN0IGcgPSB0aGlzLnRlbGVncmFtQmc7XG4gICAgZy5jbGVhcigpO1xuICAgIC8vIFBhcGVyIGRyb3Agc2hhZG93XG4gICAgZy5maWxsU3R5bGUoMHgxNDBiMDUsIDAuNDUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiArIDUsIC1oIC8gMiArIDcsIHcsIGgsIDgpO1xuICAgIC8vIFdhcm0gdmludGFnZSBjcmVhbSBwYXBlclxuICAgIGcuZmlsbFN0eWxlKDB4ZmJmMmQ4LCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgOCk7XG4gICAgZy5saW5lU3R5bGUoMi41LCAweDZlNGIyMywgMSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgOCk7XG4gICAgLy8gSW5uZXIgdGVsZWdyYW0gcnVsZVxuICAgIGcubGluZVN0eWxlKDEuNSwgMHhiODkzNTgsIDAuODUpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyICsgOSwgLWggLyAyICsgOSwgdyAtIDE4LCBoIC0gMTgsIDUpO1xuICAgIC8vIEhlYWRlciBkaXZpZGVyIGxpbmVcbiAgICBjb25zdCBoZWFkZXJEaXZZID0gLWggLyAyICsgKGNvbXBhY3QgPyA0NiA6IDU4KTtcbiAgICBnLmxpbmVTdHlsZSgxLjUsIDB4OGM2MzJiLCAwLjgpO1xuICAgIGcubGluZUJldHdlZW4oLXcgLyAyICsgMTgsIGhlYWRlckRpdlksIHcgLyAyIC0gMTgsIGhlYWRlckRpdlkpO1xuXG4gICAgdGhpcy50ZWxlZ3JhbUhlYWRlclRleHRcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEzcHgnIDogJzE3cHgnKVxuICAgICAgLnNldFBvc2l0aW9uKDAsIC1oIC8gMiArIChjb21wYWN0ID8gMjEgOiAyNSkpO1xuICAgIHRoaXMudGVsZWdyYW1TZW5kZXJUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMHB4JyA6ICcxMnB4JylcbiAgICAgIC5zZXRQb3NpdGlvbigwLCAtaCAvIDIgKyAoY29tcGFjdCA/IDM3IDogNDUpKTtcbiAgICB0aGlzLnRlbGVncmFtSGludFRleHRcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEwcHgnIDogJzEycHgnKVxuICAgICAgLnNldFdvcmRXcmFwV2lkdGgodyAtIDM2KVxuICAgICAgLnNldFBvc2l0aW9uKDAsIGggLyAyIC0gKGNvbXBhY3QgPyAxOCA6IDI0KSk7XG5cbiAgICAvLyBGbG93IHNlbnRlbmNlIHRva2VucyAod29yZHMgKyBibGFuayBzb2NrZXRzKSBjbGVhbmx5IGludG8gd3JhcHBlZCBsaW5lc1xuICAgIGNvbnN0IGRpc3BhdGNoID0gdGhpcy5nZXRDdXJyZW50RGlzcGF0Y2goKTtcbiAgICBjb25zdCBmb250U2l6ZSA9IGNvbXBhY3QgPyAxNCA6IDE4O1xuICAgIGNvbnN0IHNvY2tldFNsb3RXID0gY29tcGFjdCA/IDg4IDogMTEwO1xuICAgIGNvbnN0IGxpbmVIZWlnaHQgPSBjb21wYWN0ID8gNTIgOiA2ODtcbiAgICBjb25zdCBtYXhMaW5lVyA9IHcgLSA0NDtcblxuICAgIGludGVyZmFjZSBGbG93SXRlbSB7XG4gICAgICBraW5kOiAnd29yZCcgfCAnYmxhbmsnO1xuICAgICAgd2lkdGg6IG51bWJlcjtcbiAgICAgIHRleHRPYmo/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgICAgIHNvY2tldE9iaj86IFNvY2tldE9iajtcbiAgICB9XG5cbiAgICAvLyBCdWlsZCB3b3JkLWJ5LXdvcmQgdG9rZW5zIHJldXNpbmcgZXhpc3RpbmcgdGV4dCBvYmplY3RzPyBTaW1wbGVyOiBtZWFzdXJlIHNlZ21lbnRzIGFuZCB3cmFwIVxuICAgIC8vIFNpbmNlIHNlZ21lbnRzIGNhbiBjb250YWluIG11bHRpcGxlIHdvcmRzLCBsZXQncyBwb3NpdGlvbiBlYWNoIHRleHQgc2VnbWVudCBvciBzcGxpdCBpZiBuZWVkZWQuXG4gICAgLy8gRXZlbiBjbGVhbmVyOiByZWJ1aWxkIGNyaXNwIHdvcmQtbGV2ZWwgbGF5b3V0IGZvciB0aGUgc2VudGVuY2UhXG4gICAgZm9yIChjb25zdCB0IG9mIHRoaXMuc2VudGVuY2VUZXh0cykge1xuICAgICAgdC5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuc2VudGVuY2VUZXh0cyA9IFtdO1xuXG4gICAgY29uc3QgaXRlbXM6IEZsb3dJdGVtW10gPSBbXTtcbiAgICBsZXQgYmxhbmtDdXJzb3IgPSAwO1xuXG4gICAgZm9yIChjb25zdCBzZWcgb2YgZGlzcGF0Y2guc2VnbWVudHMpIHtcbiAgICAgIGlmIChzZWcudHlwZSA9PT0gJ3RleHQnKSB7XG4gICAgICAgIGNvbnN0IHBhcnRzID0gc2VnLnRleHQuc3BsaXQoLyhcXHMrKS8pLmZpbHRlcigocCkgPT4gcC5sZW5ndGggPiAwKTtcbiAgICAgICAgZm9yIChjb25zdCBwIG9mIHBhcnRzKSB7XG4gICAgICAgICAgaWYgKC9eXFxzKyQvLnRlc3QocCkpIGNvbnRpbnVlO1xuICAgICAgICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAgICAgICAudGV4dCgwLCAwLCBwLCB7XG4gICAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgICAgIGZvbnRTaXplOiBgJHtmb250U2l6ZX1weGAsXG4gICAgICAgICAgICAgIGNvbG9yOiAnIzI0MTQwOScsXG4gICAgICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgICAgfSlcbiAgICAgICAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgICAgICAgLnNldERlcHRoKDE2KTtcbiAgICAgICAgICB0aGlzLnNlbnRlbmNlVGV4dHMucHVzaCh0eHQpO1xuICAgICAgICAgIGl0ZW1zLnB1c2goeyBraW5kOiAnd29yZCcsIHdpZHRoOiB0eHQud2lkdGggKyA4LCB0ZXh0T2JqOiB0eHQgfSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHNvY2sgPSB0aGlzLnNvY2tldHNbYmxhbmtDdXJzb3IrK107XG4gICAgICAgIGlmIChzb2NrKSB7XG4gICAgICAgICAgaXRlbXMucHVzaCh7IGtpbmQ6ICdibGFuaycsIHdpZHRoOiBzb2NrZXRTbG90VyArIDgsIHNvY2tldE9iajogc29jayB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFdyYXAgaXRlbXMgaW50byByb3dzXG4gICAgY29uc3Qgcm93czogRmxvd0l0ZW1bXVtdID0gW107XG4gICAgbGV0IGN1cnJlbnRSb3c6IEZsb3dJdGVtW10gPSBbXTtcbiAgICBsZXQgY3VycmVudFcgPSAwO1xuXG4gICAgZm9yIChjb25zdCBpdGVtIG9mIGl0ZW1zKSB7XG4gICAgICBpZiAoY3VycmVudFJvdy5sZW5ndGggPiAwICYmIGN1cnJlbnRXICsgaXRlbS53aWR0aCA+IG1heExpbmVXKSB7XG4gICAgICAgIHJvd3MucHVzaChjdXJyZW50Um93KTtcbiAgICAgICAgY3VycmVudFJvdyA9IFtpdGVtXTtcbiAgICAgICAgY3VycmVudFcgPSBpdGVtLndpZHRoO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY3VycmVudFJvdy5wdXNoKGl0ZW0pO1xuICAgICAgICBjdXJyZW50VyArPSBpdGVtLndpZHRoO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoY3VycmVudFJvdy5sZW5ndGggPiAwKSByb3dzLnB1c2goY3VycmVudFJvdyk7XG5cbiAgICBjb25zdCBjb250ZW50VG9wID0geSArIGhlYWRlckRpdlkgKyAxNDtcbiAgICBjb25zdCBjb250ZW50Qm90dG9tID0geSArIGggLyAyIC0gKGNvbXBhY3QgPyAzNCA6IDQ0KTtcbiAgICBjb25zdCB0b3RhbFJvd3NIID0gcm93cy5sZW5ndGggKiBsaW5lSGVpZ2h0O1xuICAgIGNvbnN0IHN0YXJ0WSA9XG4gICAgICBjb250ZW50VG9wICsgTWF0aC5tYXgoMjAsIChjb250ZW50Qm90dG9tIC0gY29udGVudFRvcCAtIHRvdGFsUm93c0gpICogMC41KSArIGxpbmVIZWlnaHQgKiAwLjQ1O1xuXG4gICAgcm93cy5mb3JFYWNoKChyb3csIHJJZHgpID0+IHtcbiAgICAgIGNvbnN0IHJvd1cgPSByb3cucmVkdWNlKChhY2MsIGl0KSA9PiBhY2MgKyBpdC53aWR0aCwgMCk7XG4gICAgICBsZXQgY3Vyc29yWCA9IHggLSByb3dXIC8gMjtcbiAgICAgIGNvbnN0IHJvd1kgPSBzdGFydFkgKyBySWR4ICogbGluZUhlaWdodDtcblxuICAgICAgZm9yIChjb25zdCBpdGVtIG9mIHJvdykge1xuICAgICAgICBpZiAoaXRlbS5raW5kID09PSAnd29yZCcgJiYgaXRlbS50ZXh0T2JqKSB7XG4gICAgICAgICAgaXRlbS50ZXh0T2JqLnNldFBvc2l0aW9uKGN1cnNvclggKyA0LCByb3dZIC0gNik7XG4gICAgICAgIH0gZWxzZSBpZiAoaXRlbS5raW5kID09PSAnYmxhbmsnICYmIGl0ZW0uc29ja2V0T2JqKSB7XG4gICAgICAgICAgY29uc3QgcyA9IGl0ZW0uc29ja2V0T2JqO1xuICAgICAgICAgIHMueCA9IGN1cnNvclggKyBpdGVtLndpZHRoIC8gMjtcbiAgICAgICAgICBzLnkgPSByb3dZICsgNDtcbiAgICAgICAgICBzLnNwcml0ZS5zZXRQb3NpdGlvbihzLngsIHMueSArIDIwKS5zZXRTY2FsZShjb21wYWN0ID8gMC4xMyA6IDAuMTYpO1xuICAgICAgICAgIHMubGFtcC5zZXRQb3NpdGlvbihzLnggKyAoY29tcGFjdCA/IDM0IDogNDIpLCBzLnkgLSAyNCkuc2V0U2NhbGUoY29tcGFjdCA/IDAuMDggOiAwLjA5NSk7XG4gICAgICAgICAgcy53b3JkVGV4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnKS5zZXRQb3NpdGlvbihzLngsIHMueSAtIDEyKTtcbiAgICAgICAgICBzLmhpdFpvbmUuc2V0UG9zaXRpb24ocy54LCBzLnkpLnNldFNpemUoc29ja2V0U2xvdFcgKyAxMCwgY29tcGFjdCA/IDU0IDogNjYpO1xuICAgICAgICAgIHRoaXMuZHJhd1NvY2tldEJveChzLCBmYWxzZSk7XG5cbiAgICAgICAgICAvLyBJZiBhIGNhYmxlIGlzIGFscmVhZHkgbG9ja2VkIGludG8gdGhpcyBzb2NrZXQsIGtlZXAgaXQgc3luY2VkIG9uIHJlc2l6ZVxuICAgICAgICAgIGlmIChzLmZpbGxlZENhYmxlSWQpIHtcbiAgICAgICAgICAgIGNvbnN0IGxvY2tlZENhYmxlID0gdGhpcy5jYWJsZXMuZmluZCgoYykgPT4gYy5jaG9pY2UuaWQgPT09IHMuZmlsbGVkQ2FibGVJZCk7XG4gICAgICAgICAgICBpZiAobG9ja2VkQ2FibGUpIHtcbiAgICAgICAgICAgICAgbG9ja2VkQ2FibGUueCA9IHMueDtcbiAgICAgICAgICAgICAgbG9ja2VkQ2FibGUueSA9IHMueSArIDIwO1xuICAgICAgICAgICAgICBsb2NrZWRDYWJsZS5jb250YWluZXIuc2V0UG9zaXRpb24obG9ja2VkQ2FibGUueCwgbG9ja2VkQ2FibGUueSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIGN1cnNvclggKz0gaXRlbS53aWR0aDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGlmICh0aGlzLnN0YW1wQ29udGFpbmVyLnZpc2libGUpIHtcbiAgICAgIHRoaXMuc3RhbXBDb250YWluZXIuc2V0UG9zaXRpb24oeCwgeSArIDEyKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxheW91dENhYmxlcyhjb21wYWN0OiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgY291bnQgPSB0aGlzLmNhYmxlcy5sZW5ndGg7XG4gICAgaWYgKGNvdW50ID09PSAwKSByZXR1cm47XG5cbiAgICBjb25zdCBzcGFuID0gTWF0aC5taW4odGhpcy52aWV3VyAtIDEyMCwgY291bnQgKiAoY29tcGFjdCA/IDE1MCA6IDIwMCkpO1xuICAgIGNvbnN0IHN0YXJ0WCA9IHRoaXMudmlld1cgLyAyIC0gc3BhbiAvIDI7XG4gICAgY29uc3Qgc3RlcCA9IGNvdW50ID4gMSA/IHNwYW4gLyAoY291bnQgLSAxKSA6IDA7XG4gICAgY29uc3QgcGx1Z1kgPSB0aGlzLnRyYXlSZWN0LnkgKyB0aGlzLnRyYXlSZWN0LmggKiAwLjU2O1xuICAgIGNvbnN0IGFuY2hvclkgPSB0aGlzLnZpZXdIICsgMTQ7XG5cbiAgICB0aGlzLmNhYmxlcy5mb3JFYWNoKChjLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGh4ID0gY291bnQgPT09IDEgPyB0aGlzLnZpZXdXIC8gMiA6IHN0YXJ0WCArIGlkeCAqIHN0ZXA7XG4gICAgICBjLmFuY2hvclggPSBoeDtcbiAgICAgIGMuYW5jaG9yWSA9IGFuY2hvclk7XG4gICAgICBjLmhvbWVYID0gaHg7XG4gICAgICBjLmhvbWVZID0gcGx1Z1k7XG5cbiAgICAgIGlmIChjLmxvY2tlZFNvY2tldEluZGV4ID09PSBudWxsICYmICFjLmlzRHJhZ2dpbmcpIHtcbiAgICAgICAgYy54ID0gaHg7XG4gICAgICAgIGMueSA9IGMuY2hvaWNlLmlkID09PSB0aGlzLnNlbGVjdGVkQ2FibGVJZCA/IHBsdWdZIC0gMTAgOiBwbHVnWTtcbiAgICAgICAgYy5jb250YWluZXIuc2V0UG9zaXRpb24oYy54LCBjLnkpLnNldFNjYWxlKGNvbXBhY3QgPyAwLjg2IDogMSk7XG4gICAgICB9IGVsc2UgaWYgKGMubG9ja2VkU29ja2V0SW5kZXggIT09IG51bGwpIHtcbiAgICAgICAgYy5jb250YWluZXIuc2V0U2NhbGUoY29tcGFjdCA/IDAuODIgOiAxKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjEpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaXNQYXVzZWQpIHJldHVybjtcbiAgICB0aGlzLmFuaW1DbG9jayArPSBkdDtcbiAgICB0aGlzLmNvbWljLnVwZGF0ZShkdCk7XG5cbiAgICAvLyBVcGRhdGUgc3ByaW5nIHBvcC1iYWNrIGNhYmxlc1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNhYmxlcykge1xuICAgICAgaWYgKGMuaXNQb3BwaW5nQmFjaykge1xuICAgICAgICBjLnBvcFRpbWVyICs9IGR0ICogNC41O1xuICAgICAgICBjb25zdCBwID0gTWF0aC5taW4oMSwgYy5wb3BUaW1lcik7XG4gICAgICAgIGNvbnN0IGVhc2UgPSAxIC0gTWF0aC5wb3coMSAtIHAsIDMpO1xuICAgICAgICBjLnggPSBQaGFzZXIuTWF0aC5MaW5lYXIoYy5wb3BTdGFydFgsIGMuaG9tZVgsIGVhc2UpO1xuICAgICAgICBjLnkgPSBQaGFzZXIuTWF0aC5MaW5lYXIoYy5wb3BTdGFydFksIGMuaG9tZVksIGVhc2UpO1xuICAgICAgICBjLmNvbnRhaW5lci5zZXRQb3NpdGlvbihjLngsIGMueSk7XG4gICAgICAgIGlmIChwID49IDEpIHtcbiAgICAgICAgICBjLmlzUG9wcGluZ0JhY2sgPSBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAvLyBNaXN0YWtlIGdhZyByZWNvdmVyeSB0aW1lclxuICAgICAgaWYgKHRoaXMubWlzdGFrZVRpbWVyID4gMCkge1xuICAgICAgICB0aGlzLm1pc3Rha2VUaW1lciAtPSBkdDtcbiAgICAgICAgaWYgKHRoaXMubWlzdGFrZVRpbWVyIDw9IDApIHtcbiAgICAgICAgICB0aGlzLm1pc3Rha2VUaW1lciA9IDA7XG4gICAgICAgICAgdGhpcy5jb21pYy5jbGVhck1pc3Rha2UoKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBBdXRvLWFkdmFuY2UgYWZ0ZXIgZGlzcGF0Y2ggZGVsaXZlcmVkXG4gICAgICBpZiAodGhpcy5kaXNwYXRjaFNvbHZlZCAmJiB0aGlzLmFkdmFuY2VUaW1lciA+IDApIHtcbiAgICAgICAgdGhpcy5hZHZhbmNlVGltZXIgLT0gZHQ7XG4gICAgICAgIGlmICh0aGlzLmFkdmFuY2VUaW1lciA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5hZHZhbmNlVGltZXIgPSAwO1xuICAgICAgICAgIGlmICh0aGlzLmRpc3BhdGNoSW5kZXggKyAxIDwgdGhpcy5kaXNwYXRjaE9yZGVyLmxlbmd0aCkge1xuICAgICAgICAgICAgdGhpcy5sb2FkRGlzcGF0Y2godGhpcy5kaXNwYXRjaEluZGV4ICsgMSwgdHJ1ZSk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHRoaXMuZmluaXNoU2hpZnQoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gRWxlY3RyaWNhbCBjcmFja2xlcyBvbiBlbmFibGVkIGRpc3BhdGNoZXNcbiAgICAgIGNvbnN0IGRpc3BhdGNoID0gdGhpcy5nZXRDdXJyZW50RGlzcGF0Y2goKTtcbiAgICAgIGlmICghdGhpcy5kaXNwYXRjaFNvbHZlZCAmJiBkaXNwYXRjaC5jcmFja2xlRW5hYmxlZCkge1xuICAgICAgICBpZiAodGhpcy5jcmFja2xlQWN0aXZlVGltZXIgPiAwKSB7XG4gICAgICAgICAgdGhpcy5jcmFja2xlQWN0aXZlVGltZXIgLT0gZHQ7XG4gICAgICAgICAgdGhpcy5jcmFja2xlU2NyYW1ibGVUaWNrICs9IGR0O1xuICAgICAgICAgIGlmICh0aGlzLmNyYWNrbGVTY3JhbWJsZVRpY2sgPj0gMC4wOCkge1xuICAgICAgICAgICAgdGhpcy5jcmFja2xlU2NyYW1ibGVUaWNrID0gMDtcbiAgICAgICAgICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNhYmxlcykge1xuICAgICAgICAgICAgICBpZiAoYy5sb2NrZWRTb2NrZXRJbmRleCA9PT0gbnVsbCkge1xuICAgICAgICAgICAgICAgIGMubGFiZWxUZXh0LnNldFRleHQodGhpcy5zY3JhbWJsZVdvcmQoYy5jaG9pY2Uud29yZCkpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICAgIC8vIFN1YnRsZSBqaXR0ZXIgb24gdW5sb2NrZWQgY2FibGVzXG4gICAgICAgICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2FibGVzKSB7XG4gICAgICAgICAgICBpZiAoYy5sb2NrZWRTb2NrZXRJbmRleCA9PT0gbnVsbCAmJiAhYy5pc0RyYWdnaW5nICYmICFjLmlzUG9wcGluZ0JhY2spIHtcbiAgICAgICAgICAgICAgYy5jb250YWluZXIuc2V0UG9zaXRpb24oXG4gICAgICAgICAgICAgICAgYy54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNSxcbiAgICAgICAgICAgICAgICBjLnkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA0LFxuICAgICAgICAgICAgICApO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgICBpZiAodGhpcy5jcmFja2xlQWN0aXZlVGltZXIgPD0gMCkge1xuICAgICAgICAgICAgdGhpcy5jcmFja2xlQWN0aXZlVGltZXIgPSAwO1xuICAgICAgICAgICAgdGhpcy5jcmFja2xlQWxlcnQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgICAgICB0aGlzLmNyYWNrbGVDb29sZG93biA9IGRpc3BhdGNoLmlzVG9uZ3VlVHdpc3RlciA/IDcuMiA6IDkuMDtcbiAgICAgICAgICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNhYmxlcykge1xuICAgICAgICAgICAgICBpZiAoYy5sb2NrZWRTb2NrZXRJbmRleCA9PT0gbnVsbCkge1xuICAgICAgICAgICAgICAgIGMubGFiZWxUZXh0LnNldFRleHQoYy5jaG9pY2Uud29yZCk7XG4gICAgICAgICAgICAgICAgYy5jb250YWluZXIuc2V0UG9zaXRpb24oYy54LCBjLnkpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuY3JhY2tsZUNvb2xkb3duIC09IGR0O1xuICAgICAgICAgIGlmICh0aGlzLmNyYWNrbGVDb29sZG93biA8PSAwKSB7XG4gICAgICAgICAgICB0aGlzLnRyaWdnZXJDcmFja2xlKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gSGlnaGxpZ2h0IGhvdmVyZWQgc29ja2V0IHdoZW4gZHJhZ2dpbmdcbiAgICBpZiAodGhpcy5kcmFnZ2luZ0NhYmxlICYmIHRoaXMuZHJhZ01vdmVkKSB7XG4gICAgICBjb25zdCBuZWFyZXN0ID0gdGhpcy5maW5kTmVhcmVzdE9wZW5Tb2NrZXQodGhpcy5kcmFnZ2luZ0NhYmxlLngsIHRoaXMuZHJhZ2dpbmdDYWJsZS55LCA3OCk7XG4gICAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zb2NrZXRzKSB7XG4gICAgICAgIGlmICghcy5maWxsZWQpIHtcbiAgICAgICAgICB0aGlzLmRyYXdTb2NrZXRCb3gocywgcyA9PT0gbmVhcmVzdCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBEcmF3IGZsZXhpYmxlIGN1cnZlZCBjYWJsZXMgJiBlbGVjdHJpYyBhcmNzICsgc3BhcmtzXG4gICAgdGhpcy5yZW5kZXJDYWJsZXNBbmRFZmZlY3RzKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQ2FibGVzQW5kRWZmZWN0cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2cgPSB0aGlzLmNhYmxlR2Z4O1xuICAgIGNnLmNsZWFyKCk7XG5cbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jYWJsZXMpIHtcbiAgICAgIGNvbnN0IHN4ID0gYy5hbmNob3JYO1xuICAgICAgY29uc3Qgc3kgPSBjLmFuY2hvclk7XG4gICAgICBjb25zdCBleCA9IGMueDtcbiAgICAgIGNvbnN0IGV5ID0gYy55O1xuICAgICAgY29uc3QgbWlkWCA9IChzeCArIGV4KSAqIDAuNTtcbiAgICAgIGNvbnN0IHNhZyA9IE1hdGgubWluKDcyLCBNYXRoLmh5cG90KGV4IC0gc3gsIGV5IC0gc3kpICogMC4yNCArIDE4KTtcbiAgICAgIGNvbnN0IG1pZFkgPSBNYXRoLm1heChzeSwgZXkpICsgc2FnICogMC4zNTtcblxuICAgICAgY29uc3QgY3VydmUgPSBuZXcgUGhhc2VyLkN1cnZlcy5RdWFkcmF0aWNCZXppZXIoXG4gICAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKHN4LCBzeSksXG4gICAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKG1pZFgsIG1pZFkpLFxuICAgICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihleCwgZXkpLFxuICAgICAgKTtcbiAgICAgIGNvbnN0IHB0cyA9IGN1cnZlLmdldFBvaW50cygxOCk7XG5cbiAgICAgIC8vIERhcmsgY2FibGUgc2hhZG93L291dGxpbmVcbiAgICAgIGNnLmxpbmVTdHlsZSgxMiwgMHgxYTBlMDcsIDAuODUpO1xuICAgICAgY2cuYmVnaW5QYXRoKCk7XG4gICAgICBwdHMuZm9yRWFjaCgocCwgaWR4KSA9PiAoaWR4ID09PSAwID8gY2cubW92ZVRvKHAueCwgcC55ICsgMykgOiBjZy5saW5lVG8ocC54LCBwLnkgKyAzKSkpO1xuICAgICAgY2cuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBNYWluIGNvbG9yLWNvZGVkIGJyYWlkZWQgY2FibGVcbiAgICAgIGNnLmxpbmVTdHlsZSg4LCBjLmNob2ljZS5jb2xvciwgMSk7XG4gICAgICBjZy5iZWdpblBhdGgoKTtcbiAgICAgIHB0cy5mb3JFYWNoKChwLCBpZHgpID0+IChpZHggPT09IDAgPyBjZy5tb3ZlVG8ocC54LCBwLnkpIDogY2cubGluZVRvKHAueCwgcC55KSkpO1xuICAgICAgY2cuc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAvLyBTdWJ0bGUgZ2xvc3N5IGhpZ2hsaWdodCBhbG9uZyBjb3JkXG4gICAgICBjZy5saW5lU3R5bGUoMiwgMHhmZmYzZDEsIDAuNDUpO1xuICAgICAgY2cuYmVnaW5QYXRoKCk7XG4gICAgICBwdHMuZm9yRWFjaCgocCwgaWR4KSA9PiAoaWR4ID09PSAwID8gY2cubW92ZVRvKHAueCAtIDEsIHAueSAtIDEpIDogY2cubGluZVRvKHAueCAtIDEsIHAueSAtIDEpKSk7XG4gICAgICBjZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gU3BhcmtzICYgZWxlY3RyaWMgY3JhY2tsZSBhcmNzXG4gICAgY29uc3Qgc2cgPSB0aGlzLnNwYXJrR2Z4O1xuICAgIHNnLmNsZWFyKCk7XG5cbiAgICBpZiAodGhpcy5jcmFja2xlQWN0aXZlVGltZXIgPiAwICYmIHRoaXMuY2FibGVzLmxlbmd0aCA+PSAyKSB7XG4gICAgICBjb25zdCB1bmxvY2tlZCA9IHRoaXMuY2FibGVzLmZpbHRlcigoYykgPT4gYy5sb2NrZWRTb2NrZXRJbmRleCA9PT0gbnVsbCk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHVubG9ja2VkLmxlbmd0aCAtIDE7IGkrKykge1xuICAgICAgICBjb25zdCBhID0gdW5sb2NrZWRbaV07XG4gICAgICAgIGNvbnN0IGIgPSB1bmxvY2tlZFtpICsgMV07XG4gICAgICAgIHRoaXMuZHJhd0VsZWN0cmljQXJjKHNnLCBhLngsIGEueSAtIDE4LCBiLngsIGIueSAtIDE4KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5zcGFya3NbaV07XG4gICAgICBzcC5saWZlICs9IGR0O1xuICAgICAgaWYgKHNwLmxpZmUgPj0gc3AubWF4TGlmZSkge1xuICAgICAgICB0aGlzLnNwYXJrcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgc3AueCArPSBzcC52eCAqIGR0O1xuICAgICAgc3AueSArPSBzcC52eSAqIGR0O1xuICAgICAgc3AudnkgKz0gMjYwICogZHQ7XG4gICAgICBjb25zdCBhbHBoYSA9IDEgLSBzcC5saWZlIC8gc3AubWF4TGlmZTtcbiAgICAgIHNnLmZpbGxTdHlsZShzcC5jb2xvciwgYWxwaGEpO1xuICAgICAgc2cuZmlsbENpcmNsZShzcC54LCBzcC55LCBzcC5zaXplICogYWxwaGEpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0VsZWN0cmljQXJjKFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICB4MTogbnVtYmVyLFxuICAgIHkxOiBudW1iZXIsXG4gICAgeDI6IG51bWJlcixcbiAgICB5MjogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBzZWdzID0gODtcbiAgICBjb25zdCBwdHM6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfT4gPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzZWdzOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSBpIC8gc2VncztcbiAgICAgIGNvbnN0IGppdHRlciA9IGkgPT09IDAgfHwgaSA9PT0gc2VncyA/IDAgOiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyNjtcbiAgICAgIHB0cy5wdXNoKHtcbiAgICAgICAgeDogUGhhc2VyLk1hdGguTGluZWFyKHgxLCB4MiwgdCksXG4gICAgICAgIHk6IFBoYXNlci5NYXRoLkxpbmVhcih5MSwgeTIsIHQpICsgaml0dGVyLFxuICAgICAgfSk7XG4gICAgfVxuICAgIGcubGluZVN0eWxlKDUsIDB4M2FkOGZmLCAwLjU1KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIHB0cy5mb3JFYWNoKChwLCBpZHgpID0+IChpZHggPT09IDAgPyBnLm1vdmVUbyhwLngsIHAueSkgOiBnLmxpbmVUbyhwLngsIHAueSkpKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIGcubGluZVN0eWxlKDIsIDB4ZmZmOGIwLCAxKTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIHB0cy5mb3JFYWNoKChwLCBpZHgpID0+IChpZHggPT09IDAgPyBnLm1vdmVUbyhwLngsIHAueSkgOiBnLmxpbmVUbyhwLngsIHAueSkpKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IGZpbGxlZCA9IHRoaXMuc29ja2V0cy5maWx0ZXIoKHMpID0+IHMuZmlsbGVkKS5sZW5ndGg7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGhpZ2hTY29yZTogdGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUsXG4gICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgYmVzdFN0cmVhazogdGhpcy5iZXN0U3RyZWFrLFxuICAgICAgYWNjdXJhY3k6IHRoaXMuZ2V0QWNjdXJhY3lQZXJjZW50KCksXG4gICAgICBhdHRlbXB0czogdGhpcy5hdHRlbXB0cyxcbiAgICAgIGNvcnJlY3RDb3VudDogdGhpcy5jb3JyZWN0Q291bnQsXG4gICAgICBkaXNwYXRjaEluZGV4OiB0aGlzLmRpc3BhdGNoSW5kZXgsXG4gICAgICB0b3RhbERpc3BhdGNoZXM6IHRoaXMuZGlzcGF0Y2hPcmRlci5sZW5ndGgsXG4gICAgICBibGFua3NGaWxsZWQ6IGZpbGxlZCxcbiAgICAgIHRvdGFsQmxhbmtzOiB0aGlzLnNvY2tldHMubGVuZ3RoLFxuICAgICAgY3JhY2tsZUFjdGl2ZTogdGhpcy5jcmFja2xlQWN0aXZlVGltZXIgPiAwLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLnRlbGVncmFtUmVjdC54KSxcbiAgICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLnRlbGVncmFtUmVjdC55KSxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJHYW1lSGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICAgICAgcmV0dXJuIHNlbGYuZ2V0U25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3Qgc3RlcER0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnN0ZXBTaW11bGF0aW9uKHN0ZXBEdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZSgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5pc1BhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgICBzZWxmLmlzUGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnQoKTogdm9pZCB7XG4gICAgICAgIHNlbGYuc3RhcnRTaGlmdChmYWxzZSk7XG4gICAgICB9LFxuICAgICAgcmVzdGFydCgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5zdGFydFNoaWZ0KGZhbHNlKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIFNvdW5kRlgge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgYmdtTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxvYWRpbmdQcm9taXNlOiBQcm9taXNlPHZvaWQ+IHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4yOCxcbiAgICAgIHNmeFZvbHVtZTogMC42NSxcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnaG9tb3Bob25lX3N3aXRjaGJvYXJkX211dGVkJyxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5sb2FkaW5nUHJvbWlzZSkge1xuICAgICAgdGhpcy5sb2FkaW5nUHJvbWlzZSA9IHRoaXMuYXVkaW9cbiAgICAgICAgLmxvYWQoeyBiZ206ICdhc3NldHMvYXVkaW8vYmdtX3JhZ3RpbWUubXAzJyB9KVxuICAgICAgICAudGhlbigocmVzKSA9PiB7XG4gICAgICAgICAgaWYgKHJlcy5sb2FkZWQuaW5jbHVkZXMoJ2JnbScpKSB7XG4gICAgICAgICAgICB0aGlzLmJnbUxvYWRlZCA9IHRydWU7XG4gICAgICAgICAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgICAgICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjI4LCBmYWRlTXM6IDYwMCB9KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH0pXG4gICAgICAgIC5jYXRjaCgoKSA9PiB7XG4gICAgICAgICAgLy8gQXVkaW8gbG9hZCBmYWlsZWQgZ3JhY2VmdWxseVxuICAgICAgICB9KTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuYmdtTG9hZGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjI4LCBmYWRlTXM6IDQwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3R4QW5kT3V0KCk6IHsgY3R4OiBBdWRpb0NvbnRleHQ7IG91dDogR2Fpbk5vZGUgfSB8IG51bGwge1xuICAgIGlmICh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuIG51bGw7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3Qgb3V0ID0gdGhpcy5hdWRpby5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQgfHwgY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHsgY3R4LCBvdXQgfTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5TW9yc2VCZWVwKGR1cmF0aW9uID0gMC4wOCwgZnJlcSA9IDY5MCk6IHZvaWQge1xuICAgIGNvbnN0IHJlcyA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFyZXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSByZXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIG5vdyk7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjI0LCBub3cgKyAwLjAwOCk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMjIsIG5vdyArIE1hdGgubWF4KDAuMDE1LCBkdXJhdGlvbiAtIDAuMDEyKSk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyBkdXJhdGlvbik7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyBkdXJhdGlvbiArIDAuMDIpO1xuICB9XG5cbiAgcHVibGljIHBsYXlNb3JzZUFycml2YWwoKTogdm9pZCB7XG4gICAgY29uc3QgcmVzID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIXJlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IHJlcztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgLy8gZGl0IC0gZGFoIC0gZGl0XG4gICAgY29uc3QgcGF0dGVybjogQXJyYXk8W251bWJlciwgbnVtYmVyXT4gPSBbXG4gICAgICBbMC4wLCAwLjA1NV0sXG4gICAgICBbMC4wOSwgMC4xM10sXG4gICAgICBbMC4yNiwgMC4wNTVdLFxuICAgIF07XG4gICAgZm9yIChjb25zdCBbb2Zmc2V0LCBkdXJdIG9mIHBhdHRlcm4pIHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNzQwLCBub3cgKyBvZmZzZXQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgbm93ICsgb2Zmc2V0KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE4LCBub3cgKyBvZmZzZXQgKyAwLjAwNik7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyArIG9mZnNldCArIGR1cik7XG4gICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgICAgb3NjLnN0YXJ0KG5vdyArIG9mZnNldCk7XG4gICAgICBvc2Muc3RvcChub3cgKyBvZmZzZXQgKyBkdXIgKyAwLjAyKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVBsdWdQaWNrdXAoKTogdm9pZCB7XG4gICAgY29uc3QgcmVzID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIXJlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IHJlcztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDM0MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNTgwLCBub3cgKyAwLjA0NSk7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMjYsIG5vdyArIDAuMDA1KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wNik7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjA3KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5UGx1Z1NuYXAoKTogdm9pZCB7XG4gICAgY29uc3QgcmVzID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIXJlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IHJlcztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG5cbiAgICAvLyBMb3cgYnJhc3MgY2x1bmtcbiAgICBjb25zdCBjbHVuayA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgY2x1bmtHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBjbHVuay50eXBlID0gJ3NpbmUnO1xuICAgIGNsdW5rLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgyMjAsIG5vdyk7XG4gICAgY2x1bmsuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoOTUsIG5vdyArIDAuMDcpO1xuICAgIGNsdW5rR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMzUsIG5vdyk7XG4gICAgY2x1bmtHYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4wOSk7XG4gICAgY2x1bmsuY29ubmVjdChjbHVua0dhaW4pO1xuICAgIGNsdW5rR2Fpbi5jb25uZWN0KG91dCk7XG4gICAgY2x1bmsuc3RhcnQobm93KTtcbiAgICBjbHVuay5zdG9wKG5vdyArIDAuMSk7XG5cbiAgICAvLyBNZXRhbGxpYyBjbGljayBvdmVydG9uZVxuICAgIGNvbnN0IHBpbmcgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IHBpbmdHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBwaW5nLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgIHBpbmcuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDExODAsIG5vdyArIDAuMDE1KTtcbiAgICBwaW5nLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDg4MCwgbm93ICsgMC4xMSk7XG4gICAgcGluZ0dhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE4LCBub3cgKyAwLjAxNSk7XG4gICAgcGluZ0dhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjEyKTtcbiAgICBwaW5nLmNvbm5lY3QocGluZ0dhaW4pO1xuICAgIHBpbmdHYWluLmNvbm5lY3Qob3V0KTtcbiAgICBwaW5nLnN0YXJ0KG5vdyArIDAuMDE1KTtcbiAgICBwaW5nLnN0b3Aobm93ICsgMC4xMyk7XG4gIH1cblxuICBwdWJsaWMgcGxheVdyb25nR2FnKHN0eWxlOiAnYm9pbmcnIHwgJ2J1enonID0gJ2JvaW5nJyk6IHZvaWQge1xuICAgIGNvbnN0IHJlcyA9IHRoaXMuZ2V0Q3R4QW5kT3V0KCk7XG4gICAgaWYgKCFyZXMpIHJldHVybjtcbiAgICBjb25zdCB7IGN0eCwgb3V0IH0gPSByZXM7XG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgaWYgKHN0eWxlID09PSAnYm9pbmcnKSB7XG4gICAgICAvLyBDYXJ0b29uIHNwcmluZ3kgYm9pbmdcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBsZm8gPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgbGZvR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcblxuICAgICAgb3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxODAsIG5vdyk7XG4gICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoNDIwLCBub3cgKyAwLjEyKTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgxNTAsIG5vdyArIDAuNDIpO1xuXG4gICAgICBsZm8udHlwZSA9ICdzaW5lJztcbiAgICAgIGxmby5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMjQsIG5vdyk7XG4gICAgICBsZm9HYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoNDgsIG5vdyk7XG4gICAgICBsZm8uY29ubmVjdChsZm9HYWluKTtcbiAgICAgIGxmb0dhaW4uY29ubmVjdChvc2MuZnJlcXVlbmN5KTtcblxuICAgICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDEyMDAsIG5vdyk7XG5cbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjI4LCBub3cgKyAwLjAxNSk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC40NSk7XG5cbiAgICAgIG9zYy5jb25uZWN0KGZpbHRlcik7XG4gICAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChvdXQpO1xuXG4gICAgICBvc2Muc3RhcnQobm93KTtcbiAgICAgIGxmby5zdGFydChub3cpO1xuICAgICAgb3NjLnN0b3Aobm93ICsgMC40Nyk7XG4gICAgICBsZm8uc3RvcChub3cgKyAwLjQ3KTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gQ29taWNhbCBkb3VibGUtYnV6elxuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyOyBpKyspIHtcbiAgICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjE0O1xuICAgICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgb3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGkgPT09IDAgPyAxNTUgOiAxMjIsIHQpO1xuICAgICAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgICAgIGZpbHRlci50eXBlID0gJ2xvd3Bhc3MnO1xuICAgICAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDc1MCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjI0LCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjEyKTtcbiAgICAgICAgb3NjLmNvbm5lY3QoZmlsdGVyKTtcbiAgICAgICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgICAgICBvc2Muc3RhcnQodCk7XG4gICAgICAgIG9zYy5zdG9wKHQgKyAwLjEzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheUNyYWNrbGUoKTogdm9pZCB7XG4gICAgY29uc3QgcmVzID0gdGhpcy5nZXRDdHhBbmRPdXQoKTtcbiAgICBpZiAoIXJlcykgcmV0dXJuO1xuICAgIGNvbnN0IHsgY3R4LCBvdXQgfSA9IHJlcztcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3QgZHVyYXRpb24gPSAwLjI4O1xuICAgIGNvbnN0IGJ1ZmZlclNpemUgPSBNYXRoLmZsb29yKGN0eC5zYW1wbGVSYXRlICogZHVyYXRpb24pO1xuICAgIGNvbnN0IGJ1ZmZlciA9IGN0eC5jcmVhdGVCdWZmZXIoMSwgYnVmZmVyU2l6ZSwgY3R4LnNhbXBsZVJhdGUpO1xuICAgIGNvbnN0IGRhdGEgPSBidWZmZXIuZ2V0Q2hhbm5lbERhdGEoMCk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJ1ZmZlclNpemU7IGkrKykge1xuICAgICAgY29uc3QgYnVyc3QgPSBNYXRoLnJhbmRvbSgpIDwgMC4yMiA/IDEgOiAwLjE1O1xuICAgICAgZGF0YVtpXSA9IChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogYnVyc3QgKiAoMSAtIGkgLyBidWZmZXJTaXplKTtcbiAgICB9XG5cbiAgICBjb25zdCBzcmMgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgc3JjLmJ1ZmZlciA9IGJ1ZmZlcjtcblxuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBmaWx0ZXIudHlwZSA9ICdiYW5kcGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgyNDAwLCBub3cpO1xuICAgIGZpbHRlci5RLnNldFZhbHVlQXRUaW1lKDIuNSwgbm93KTtcblxuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjMyLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyBkdXJhdGlvbik7XG5cbiAgICBzcmMuY29ubmVjdChmaWx0ZXIpO1xuICAgIGZpbHRlci5jb25uZWN0KGdhaW4pO1xuICAgIGdhaW4uY29ubmVjdChvdXQpO1xuICAgIHNyYy5zdGFydChub3cpO1xuICB9XG5cbiAgcHVibGljIHBsYXlEZWxpdmVyZWRDaGltZSgpOiB2b2lkIHtcbiAgICBjb25zdCByZXMgPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghcmVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gcmVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIC8vIFN0YW1wIHRodWRcbiAgICBjb25zdCB0aHVkID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCB0aHVkR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgdGh1ZC50eXBlID0gJ3NpbmUnO1xuICAgIHRodWQuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE0MCwgbm93KTtcbiAgICB0aHVkLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDUyLCBub3cgKyAwLjA4KTtcbiAgICB0aHVkR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMzIsIG5vdyk7XG4gICAgdGh1ZEdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjEpO1xuICAgIHRodWQuY29ubmVjdCh0aHVkR2Fpbik7XG4gICAgdGh1ZEdhaW4uY29ubmVjdChvdXQpO1xuICAgIHRodWQuc3RhcnQobm93KTtcbiAgICB0aHVkLnN0b3Aobm93ICsgMC4xMSk7XG5cbiAgICAvLyBWaW50YWdlIGJyYXNzIGRlc2sgYmVsbCBkaW5nICsgYnJpZ2h0IG1ham9yIHRyaWFkIGNoaW1lXG4gICAgY29uc3Qgbm90ZXMgPSBbODgwLCAxMTA4LjczLCAxMzE4LjUxXTtcbiAgICBub3Rlcy5mb3JFYWNoKChmcmVxLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyAwLjA0ICsgaWR4ICogMC4wNTU7XG4gICAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMjIsIHQgKyAwLjAwOCk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuNDUpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjQ4KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2hpZnRDb21wbGV0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCByZXMgPSB0aGlzLmdldEN0eEFuZE91dCgpO1xuICAgIGlmICghcmVzKSByZXR1cm47XG4gICAgY29uc3QgeyBjdHgsIG91dCB9ID0gcmVzO1xuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcblxuICAgIGNvbnN0IGZhbmZhcmUgPSBbNTIzLjI1LCA2NTkuMjUsIDc4My45OSwgMTA0Ni41XTtcbiAgICBmYW5mYXJlLmZvckVhY2goKGZyZXEsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgdCA9IG5vdyArIGlkeCAqIDAuMDk1O1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgdCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4yNCwgdCArIDAuMDEpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjQ1KTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC40OCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IENvbWljU2NlbmVJZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IHR5cGUgQ29taWNNb2RlID0gJ2ludGVuZGVkJyB8ICdtaXN0YWtlJyB8ICdzdWNjZXNzJztcblxuY29uc3QgVyA9IDM2MDtcbmNvbnN0IEggPSAyNjA7XG5cbmV4cG9ydCBjbGFzcyBDb21pY1JlbmRlcmVyIHtcbiAgcHVibGljIHJlYWRvbmx5IGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBnZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGJhbm5lckJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYmFubmVyVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY2FwdGlvblRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJhZGdlVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBjb21pY0lkOiBDb21pY1NjZW5lSWQgPSAnYmFyZV9mZWV0JztcbiAgcHJpdmF0ZSBtb2RlOiBDb21pY01vZGUgPSAnaW50ZW5kZWQnO1xuICBwcml2YXRlIHdyb25nV29yZCA9ICcnO1xuICBwcml2YXRlIGdhZ0hlYWRsaW5lID0gJyc7XG4gIHByaXZhdGUgZ2FnU3VibGluZSA9ICcnO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuICBwcml2YXRlIG1vZGVUaW1lciA9IDA7XG5cbiAgcHJpdmF0ZSBzcGFya2xlczogQXJyYXk8e1xuICAgIHg6IG51bWJlcjtcbiAgICB5OiBudW1iZXI7XG4gICAgdng6IG51bWJlcjtcbiAgICB2eTogbnVtYmVyO1xuICAgIHNpemU6IG51bWJlcjtcbiAgICBwaGFzZTogbnVtYmVyO1xuICB9PiA9IFtdO1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBQaGFzZXIuU2NlbmUpIHtcbiAgICB0aGlzLmNvbnRhaW5lciA9IHNjZW5lLmFkZC5jb250YWluZXIoMCwgMCk7XG5cbiAgICAvLyBPdXRlciBicmFzcyAmIGNyZWFtIGNvbWljIGZyYW1lIGRyYXduIGJlaGluZCBhcnRcbiAgICB0aGlzLmdmeCA9IHNjZW5lLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZnhHZnggPSBzY2VuZS5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmJhbm5lckJnID0gc2NlbmUuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICB0aGlzLmJhZGdlVGV4dCA9IHNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgLUggLyAyICsgMTYsICdJTlRFTkRFRCBTQ0VORScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjMmMxYTBlJyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLmJhbm5lclRleHQgPSBzY2VuZS5hZGRcbiAgICAgIC50ZXh0KDAsIC1IIC8gMiArIDU0LCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyNHB4JyxcbiAgICAgICAgY29sb3I6ICcjOGYxZDE0JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIHN0cm9rZTogJyNmZmY3ZDYnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMuY2FwdGlvblRleHQgPSBzY2VuZS5hZGRcbiAgICAgIC50ZXh0KDAsIEggLyAyIC0gMTgsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGNvbG9yOiAnIzJjMWEwZScsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IFcgLSAyNiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLmNvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5nZngsXG4gICAgICB0aGlzLmZ4R2Z4LFxuICAgICAgdGhpcy5iYW5uZXJCZyxcbiAgICAgIHRoaXMuYmFkZ2VUZXh0LFxuICAgICAgdGhpcy5iYW5uZXJUZXh0LFxuICAgICAgdGhpcy5jYXB0aW9uVGV4dCxcbiAgICBdKTtcblxuICAgIHRoaXMuaW5pdFNwYXJrbGVzKCk7XG4gICAgdGhpcy5yZWRyYXcoKTtcbiAgfVxuXG4gIHByaXZhdGUgaW5pdFNwYXJrbGVzKCk6IHZvaWQge1xuICAgIHRoaXMuc3BhcmtsZXMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDIwOyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyAyMCArIChpICUgMykgKiAwLjE1O1xuICAgICAgY29uc3Qgc3BlZWQgPSA1NSArIChpICUgNCkgKiAzNTtcbiAgICAgIHRoaXMuc3BhcmtsZXMucHVzaCh7XG4gICAgICAgIHg6IDAsXG4gICAgICAgIHk6IDAsXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICBzaXplOiA1ICsgKGkgJSAzKSAqIDMsXG4gICAgICAgIHBoYXNlOiBpICogMC40NSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXREaXNwYXRjaChjb21pY0lkOiBDb21pY1NjZW5lSWQpOiB2b2lkIHtcbiAgICB0aGlzLmNvbWljSWQgPSBjb21pY0lkO1xuICAgIHRoaXMubW9kZSA9ICdpbnRlbmRlZCc7XG4gICAgdGhpcy53cm9uZ1dvcmQgPSAnJztcbiAgICB0aGlzLmdhZ0hlYWRsaW5lID0gJyc7XG4gICAgdGhpcy5nYWdTdWJsaW5lID0gJyc7XG4gICAgdGhpcy5tb2RlVGltZXIgPSAwO1xuICAgIHRoaXMuYmFubmVyVGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmNhcHRpb25UZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuYmFkZ2VUZXh0LnNldFRleHQoJ0lOVEVOREVEIFNDRU5FJyk7XG4gICAgdGhpcy5yZWRyYXcoKTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyTWlzdGFrZSh3cm9uZ1dvcmQ6IHN0cmluZywgaGVhZGxpbmU6IHN0cmluZywgc3VibGluZTogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5tb2RlID0gJ21pc3Rha2UnO1xuICAgIHRoaXMud3JvbmdXb3JkID0gd3JvbmdXb3JkLnRvTG93ZXJDYXNlKCk7XG4gICAgdGhpcy5nYWdIZWFkbGluZSA9IGhlYWRsaW5lO1xuICAgIHRoaXMuZ2FnU3VibGluZSA9IHN1YmxpbmU7XG4gICAgdGhpcy5tb2RlVGltZXIgPSAwO1xuICAgIHRoaXMuYmFkZ2VUZXh0LnNldFRleHQoJ0xJVEVSQUwgTUlYLVVQIScpO1xuICAgIHRoaXMuYmFubmVyVGV4dC5zZXRUZXh0KGhlYWRsaW5lKS5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMuY2FwdGlvblRleHQuc2V0VGV4dChzdWJsaW5lKS5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMucmVkcmF3KCk7XG4gIH1cblxuICBwdWJsaWMgY2xlYXJNaXN0YWtlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm1vZGUgPT09ICdtaXN0YWtlJykge1xuICAgICAgdGhpcy5tb2RlID0gJ2ludGVuZGVkJztcbiAgICAgIHRoaXMud3JvbmdXb3JkID0gJyc7XG4gICAgICB0aGlzLm1vZGVUaW1lciA9IDA7XG4gICAgICB0aGlzLmJhZGdlVGV4dC5zZXRUZXh0KCdJTlRFTkRFRCBTQ0VORScpO1xuICAgICAgdGhpcy5iYW5uZXJUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5jYXB0aW9uVGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHRoaXMucmVkcmF3KCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRyaWdnZXJTdWNjZXNzKCk6IHZvaWQge1xuICAgIHRoaXMubW9kZSA9ICdzdWNjZXNzJztcbiAgICB0aGlzLm1vZGVUaW1lciA9IDA7XG4gICAgdGhpcy5iYWRnZVRleHQuc2V0VGV4dCgnVEVMRUdSQU0gTUFUQ0hFRCEnKTtcbiAgICB0aGlzLmJhbm5lclRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5jYXB0aW9uVGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zcGFya2xlcykge1xuICAgICAgcy54ID0gMDtcbiAgICAgIHMueSA9IDA7XG4gICAgfVxuICAgIHRoaXMucmVkcmF3KCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG4gICAgdGhpcy5tb2RlVGltZXIgKz0gZHQ7XG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ3N1Y2Nlc3MnKSB7XG4gICAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zcGFya2xlcykge1xuICAgICAgICBzLnggKz0gcy52eCAqIGR0O1xuICAgICAgICBzLnkgKz0gcy52eSAqIGR0O1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnJlZHJhdygpO1xuICB9XG5cbiAgcHVibGljIGdldEJhc2VTaXplKCk6IHsgd2lkdGg6IG51bWJlcjsgaGVpZ2h0OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHsgd2lkdGg6IFcsIGhlaWdodDogSCB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXcoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZ2Z4O1xuICAgIGNvbnN0IGZ4ID0gdGhpcy5meEdmeDtcbiAgICBjb25zdCBiZyA9IHRoaXMuYmFubmVyQmc7XG4gICAgZy5jbGVhcigpO1xuICAgIGZ4LmNsZWFyKCk7XG4gICAgYmcuY2xlYXIoKTtcblxuICAgIGNvbnN0IGxlZnQgPSAtVyAvIDI7XG4gICAgY29uc3QgdG9wID0gLUggLyAyO1xuXG4gICAgLy8gT3V0ZXIgYnJhc3MgZnJhbWUgc2hhZG93XG4gICAgZy5maWxsU3R5bGUoMHgxNDBiMDUsIDAuNTUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGxlZnQgLSA4LCB0b3AgLSA2LCBXICsgMjAsIEggKyAyMCwgMTQpO1xuXG4gICAgLy8gV2FybSBicmFzcyBiZXplbFxuICAgIGcuZmlsbFN0eWxlKDB4Yjk4ZDNjLCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChsZWZ0IC0gMTAsIHRvcCAtIDEwLCBXICsgMjAsIEggKyAyMCwgMTIpO1xuICAgIGcubGluZVN0eWxlKDIsIDB4NWMzYzE0LCAxKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGxlZnQgLSAxMCwgdG9wIC0gMTAsIFcgKyAyMCwgSCArIDIwLCAxMik7XG5cbiAgICAvLyBDb3JuZXIgYnJhc3Mgcml2ZXRzXG4gICAgY29uc3Qgcml2ZXRzID0gW1xuICAgICAgW2xlZnQgLSA0LCB0b3AgLSA0XSxcbiAgICAgIFtsZWZ0ICsgVyArIDQsIHRvcCAtIDRdLFxuICAgICAgW2xlZnQgLSA0LCB0b3AgKyBIICsgNF0sXG4gICAgICBbbGVmdCArIFcgKyA0LCB0b3AgKyBIICsgNF0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IFtyeCwgcnldIG9mIHJpdmV0cykge1xuICAgICAgZy5maWxsU3R5bGUoMHhmNWQ2OGEsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKHJ4LCByeSwgMy4yKTtcbiAgICAgIGcubGluZVN0eWxlKDEsIDB4NWMzYzE0LCAxKTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKHJ4LCByeSwgMy4yKTtcbiAgICB9XG5cbiAgICAvLyBDcmVhbSBjb21pYyBwYW5lbCBtYXRcbiAgICBnLmZpbGxTdHlsZSgweGZkZjVkZiwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QobGVmdCwgdG9wLCBXLCBILCA2KTtcblxuICAgIC8vIElubmVyIGFydHdvcmsgYm94XG4gICAgY29uc3QgcGFkID0gMTA7XG4gICAgY29uc3QgaXggPSBsZWZ0ICsgcGFkO1xuICAgIGNvbnN0IGl5ID0gdG9wICsgMjg7XG4gICAgY29uc3QgaXcgPSBXIC0gcGFkICogMjtcbiAgICBjb25zdCBpaCA9IEggLSAzODtcblxuICAgIC8vIFNreSAvIHBhbmVsIGJhY2tkcm9wXG4gICAgY29uc3Qgc2t5Q29sb3IgPVxuICAgICAgdGhpcy5tb2RlID09PSAnc3VjY2VzcydcbiAgICAgICAgPyAweGZmZTg1OVxuICAgICAgICA6IHRoaXMubW9kZSA9PT0gJ21pc3Rha2UnXG4gICAgICAgICAgPyAweGZmZWJkMVxuICAgICAgICAgIDogdGhpcy5nZXREZWZhdWx0U2t5Q29sb3IoKTtcbiAgICBnLmZpbGxTdHlsZShza3lDb2xvciwgMSk7XG4gICAgZy5maWxsUmVjdChpeCwgaXksIGl3LCBpaCk7XG5cbiAgICAvLyBDZWxlYnJhdG9yeSBzcGlubmluZyBzdW5idXJzdCBpbiBzdWNjZXNzIG1vZGVcbiAgICBpZiAodGhpcy5tb2RlID09PSAnc3VjY2VzcycpIHtcbiAgICAgIGNvbnN0IHJheXMgPSAxNDtcbiAgICAgIGNvbnN0IHJvdCA9IHRoaXMuZWxhcHNlZCAqIDAuOTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmNTlkLCAwLjcyKTtcbiAgICAgIGNvbnN0IGN4ID0gMDtcbiAgICAgIGNvbnN0IGN5ID0gaXkgKyBpaCAqIDAuNTtcbiAgICAgIGNvbnN0IG1heFggPSBpdyAqIDAuNTtcbiAgICAgIGNvbnN0IG1heFkgPSBpaCAqIDAuNTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcmF5czsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGEwID0gcm90ICsgKGkgKiBNYXRoLlBJICogMikgLyByYXlzO1xuICAgICAgICBjb25zdCBhMSA9IGEwICsgTWF0aC5QSSAvIHJheXM7XG4gICAgICAgIGNvbnN0IHgwID0gY3ggKyBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLmNvcyhhMCkgKiAxODUsIC1tYXhYLCBtYXhYKTtcbiAgICAgICAgY29uc3QgeTAgPSBjeSArIFBoYXNlci5NYXRoLkNsYW1wKE1hdGguc2luKGEwKSAqIDE4NSwgLW1heFksIG1heFkpO1xuICAgICAgICBjb25zdCB4MSA9IGN4ICsgUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5jb3MoYTEpICogMTg1LCAtbWF4WCwgbWF4WCk7XG4gICAgICAgIGNvbnN0IHkxID0gY3kgKyBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLnNpbihhMSkgKiAxODUsIC1tYXhZLCBtYXhZKTtcbiAgICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgICAgZy5tb3ZlVG8oY3gsIGN5KTtcbiAgICAgICAgZy5saW5lVG8oeDAsIHkwKTtcbiAgICAgICAgZy5saW5lVG8oeDEsIHkxKTtcbiAgICAgICAgZy5jbG9zZVBhdGgoKTtcbiAgICAgICAgZy5maWxsUGF0aCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERyYXcgdGhlIGFjdGl2ZSBjb21pYyBzY2VuZVxuICAgIHRoaXMuZHJhd0NvbWljQXJ0KGcsIGl4LCBpeSwgaXcsIGloKTtcblxuICAgIC8vIE1hc2sgYW55IGFydCBzdHJva2VzL2VsbGlwc2VzIHRoYXQgZXh0ZW5kIGJleW9uZCB0aGUgaW5uZXIgY29taWMgZnJhbWVcbiAgICBnLmZpbGxTdHlsZSgweGZkZjVkZiwgMSk7XG4gICAgZy5maWxsUmVjdChsZWZ0LCB0b3AsIFcsIGl5IC0gdG9wKTtcbiAgICBnLmZpbGxSZWN0KGxlZnQsIGl5ICsgaWgsIFcsIHRvcCArIEggLSAoaXkgKyBpaCkpO1xuICAgIGcuZmlsbFJlY3QobGVmdCwgdG9wLCBpeCAtIGxlZnQsIEgpO1xuICAgIGcuZmlsbFJlY3QoaXggKyBpdywgdG9wLCBsZWZ0ICsgVyAtIChpeCArIGl3KSwgSCk7XG5cbiAgICAvLyBSZS1kcmF3IGJyYXNzIGJlemVsIG91dGVyIGVkZ2UgY2xlYW5seSBvdmVyIGFueSBtYXNrZWQgZWRnZXNcbiAgICBnLmxpbmVTdHlsZSgzLCAweGI5OGQzYywgMSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChsZWZ0IC0gMiwgdG9wIC0gMiwgVyArIDQsIEggKyA0LCA3KTtcblxuICAgIC8vIENyaXNwIGNvbWljLWJvb2sgaW5rIGJvcmRlciBhcm91bmQgYXJ0IGZyYW1lXG4gICAgZy5saW5lU3R5bGUoMywgMHgyNDE1MGIsIDEpO1xuICAgIGcuc3Ryb2tlUmVjdChpeCwgaXksIGl3LCBpaCk7XG5cbiAgICAvLyBUb3AgaGVhZGVyIHJpYmJvblxuICAgIGNvbnN0IHJpYmJvbkNvbG9yID1cbiAgICAgIHRoaXMubW9kZSA9PT0gJ3N1Y2Nlc3MnXG4gICAgICAgID8gMHhmZmRhM2RcbiAgICAgICAgOiB0aGlzLm1vZGUgPT09ICdtaXN0YWtlJ1xuICAgICAgICAgID8gMHhmMjc5NmJcbiAgICAgICAgICA6IDB4ZWVkOGE4O1xuICAgIGJnLmZpbGxTdHlsZShyaWJib25Db2xvciwgMSk7XG4gICAgYmcuZmlsbFJvdW5kZWRSZWN0KC05OCwgdG9wICsgNiwgMTk2LCAyMCwgNSk7XG4gICAgYmcubGluZVN0eWxlKDEuNSwgMHgzYjI0MTIsIDEpO1xuICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC05OCwgdG9wICsgNiwgMTk2LCAyMCwgNSk7XG5cbiAgICAvLyBNaXN0YWtlIGJvdHRvbSBjYXB0aW9uIHBsYXRlICYgc3RhcmJ1cnN0XG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ21pc3Rha2UnKSB7XG4gICAgICBjb25zdCBwb3AgPSBNYXRoLm1pbigxLCB0aGlzLm1vZGVUaW1lciAqIDcpO1xuICAgICAgY29uc3QgYm91bmNlID0gMSArIE1hdGguc2luKHRoaXMubW9kZVRpbWVyICogMTgpICogMC4wNCAqIE1hdGgubWF4KDAsIDEgLSB0aGlzLm1vZGVUaW1lciAqIDAuNik7XG4gICAgICB0aGlzLmJhbm5lclRleHQuc2V0UG9zaXRpb24oMCwgdG9wICsgNDYpLnNldFNjYWxlKHBvcCAqIGJvdW5jZSAqIDAuOSk7XG5cbiAgICAgIC8vIFNwaWt5IHN0YXJidXJzdCBiZWhpbmQgaGVhZGxpbmVcbiAgICAgIGZ4LmZpbGxTdHlsZSgweGZmZTE0ZCwgMC45Nik7XG4gICAgICBmeC5saW5lU3R5bGUoMi41LCAweDhmMWQxNCwgMSk7XG4gICAgICBjb25zdCBieCA9IDA7XG4gICAgICBjb25zdCBieSA9IHRvcCArIDQ2O1xuICAgICAgY29uc3Qgc3Bpa2VzID0gMTQ7XG4gICAgICBmeC5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3Bpa2VzICogMjsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGFuZ2xlID0gKGkgKiBNYXRoLlBJKSAvIHNwaWtlcztcbiAgICAgICAgY29uc3QgcnggPSBpICUgMiA9PT0gMCA/IDExMiAqIHBvcCA6IDkwICogcG9wO1xuICAgICAgICBjb25zdCByeSA9IGkgJSAyID09PSAwID8gMjIgKiBwb3AgOiAxNSAqIHBvcDtcbiAgICAgICAgY29uc3QgcHggPSBieCArIE1hdGguY29zKGFuZ2xlKSAqIHJ4O1xuICAgICAgICBjb25zdCBweSA9IGJ5ICsgTWF0aC5zaW4oYW5nbGUpICogcnk7XG4gICAgICAgIGlmIChpID09PSAwKSBmeC5tb3ZlVG8ocHgsIHB5KTtcbiAgICAgICAgZWxzZSBmeC5saW5lVG8ocHgsIHB5KTtcbiAgICAgIH1cbiAgICAgIGZ4LmNsb3NlUGF0aCgpO1xuICAgICAgZnguZmlsbFBhdGgoKTtcbiAgICAgIGZ4LnN0cm9rZVBhdGgoKTtcblxuICAgICAgLy8gQ2FwdGlvbiBzdHJpcCBhdCBib3R0b21cbiAgICAgIGJnLmZpbGxTdHlsZSgweGZmZjdkZiwgMC45Nik7XG4gICAgICBiZy5maWxsUm91bmRlZFJlY3QoaXggKyA2LCB0b3AgKyBIIC0gMzQsIGl3IC0gMTIsIDI4LCA2KTtcbiAgICAgIGJnLmxpbmVTdHlsZSgyLCAweDhmMWQxNCwgMSk7XG4gICAgICBiZy5zdHJva2VSb3VuZGVkUmVjdChpeCArIDYsIHRvcCArIEggLSAzNCwgaXcgLSAxMiwgMjgsIDYpO1xuICAgIH1cblxuICAgIC8vIFN1Y2Nlc3MgY2VsZWJyYXRvcnkgeWVsbG93IGZsYXNoICsgc3BhcmtsZXNcbiAgICBpZiAodGhpcy5tb2RlID09PSAnc3VjY2VzcycpIHtcbiAgICAgIGNvbnN0IGZsYXNoQWxwaGEgPSBNYXRoLm1heCgwLCAwLjcyIC0gdGhpcy5tb2RlVGltZXIgKiAxLjQpO1xuICAgICAgaWYgKGZsYXNoQWxwaGEgPiAwLjAxKSB7XG4gICAgICAgIGZ4LmZpbGxTdHlsZSgweGZmZjA1OSwgZmxhc2hBbHBoYSk7XG4gICAgICAgIGZ4LmZpbGxSZWN0KGl4LCBpeSwgaXcsIGloKTtcbiAgICAgIH1cbiAgICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNwYXJrbGVzKSB7XG4gICAgICAgIGNvbnN0IGxpZmUgPSBNYXRoLm1heCgwLCAxIC0gdGhpcy5tb2RlVGltZXIgKiAwLjc1KTtcbiAgICAgICAgaWYgKGxpZmUgPD0gMCkgY29udGludWU7XG4gICAgICAgIGNvbnN0IHB4ID0gUGhhc2VyLk1hdGguQ2xhbXAocy54LCBpeCArIDEwLCBpeCArIGl3IC0gMTApO1xuICAgICAgICBjb25zdCBweSA9IFBoYXNlci5NYXRoLkNsYW1wKHMueSArIDEyLCBpeSArIDEwLCBpeSArIGloIC0gMTApO1xuICAgICAgICBjb25zdCBzeiA9IHMuc2l6ZSAqICgwLjY1ICsgMC4zNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDE0ICsgcy5waGFzZSkpICogbGlmZTtcbiAgICAgICAgdGhpcy5kcmF3U3RhcihmeCwgcHgsIHB5LCBzeiwgMHhmZmY4YjAsIDB4ZDQ4YjAwKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldERlZmF1bHRTa3lDb2xvcigpOiBudW1iZXIge1xuICAgIHN3aXRjaCAodGhpcy5jb21pY0lkKSB7XG4gICAgICBjYXNlICdicmF2ZV9rbmlnaHQnOlxuICAgICAgICByZXR1cm4gMHhkNmVjZmE7XG4gICAgICBjYXNlICdibHVlX3NlYSc6XG4gICAgICBjYXNlICdzYWlsb3JzX3RoZXJlJzpcbiAgICAgICAgcmV0dXJuIDB4Y2NlZWZmO1xuICAgICAgY2FzZSAnd3JpdGVfY2FyZCc6XG4gICAgICAgIHJldHVybiAweGYzZTRjNjtcbiAgICAgIGNhc2UgJ2x1bmNoX3BlYXInOlxuICAgICAgICByZXR1cm4gMHhmZmYwY2M7XG4gICAgICBkZWZhdWx0OlxuICAgICAgICByZXR1cm4gMHhkOWYwZmY7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3RhcihcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgY3g6IG51bWJlcixcbiAgICBjeTogbnVtYmVyLFxuICAgIHI6IG51bWJlcixcbiAgICBmaWxsOiBudW1iZXIsXG4gICAgc3Ryb2tlOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGcuZmlsbFN0eWxlKGZpbGwsIDEpO1xuICAgIGcubGluZVN0eWxlKDEuNSwgc3Ryb2tlLCAxKTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgODsgaSsrKSB7XG4gICAgICBjb25zdCBhID0gKGkgKiBNYXRoLlBJKSAvIDQ7XG4gICAgICBjb25zdCByYWQgPSBpICUgMiA9PT0gMCA/IHIgOiByICogMC4zODtcbiAgICAgIGNvbnN0IHggPSBjeCArIE1hdGguY29zKGEpICogcmFkO1xuICAgICAgY29uc3QgeSA9IGN5ICsgTWF0aC5zaW4oYSkgKiByYWQ7XG4gICAgICBpZiAoaSA9PT0gMCkgZy5tb3ZlVG8oeCwgeSk7XG4gICAgICBlbHNlIGcubGluZVRvKHgsIHkpO1xuICAgIH1cbiAgICBnLmNsb3NlUGF0aCgpO1xuICAgIGcuZmlsbFBhdGgoKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NvbWljQXJ0KFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICBpeDogbnVtYmVyLFxuICAgIGl5OiBudW1iZXIsXG4gICAgaXc6IG51bWJlcixcbiAgICBpaDogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCB0ID0gdGhpcy5lbGFwc2VkO1xuICAgIGNvbnN0IGlzTWlzdGFrZSA9IHRoaXMubW9kZSA9PT0gJ21pc3Rha2UnO1xuICAgIGNvbnN0IGlzU3VjY2VzcyA9IHRoaXMubW9kZSA9PT0gJ3N1Y2Nlc3MnO1xuICAgIGNvbnN0IGN4ID0gaXggKyBpdyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IGl5ICsgaWggKiAwLjU7XG4gICAgY29uc3QgZ3JvdW5kWSA9IGl5ICsgaWggLSA0NDtcblxuICAgIHN3aXRjaCAodGhpcy5jb21pY0lkKSB7XG4gICAgICBjYXNlICdiYXJlX2ZlZXQnOlxuICAgICAgICB0aGlzLmRyYXdCYXJlRmVldFNjZW5lKGcsIGl4LCBpeSwgaXcsIGloLCBjeCwgZ3JvdW5kWSwgdCwgaXNNaXN0YWtlLCBpc1N1Y2Nlc3MpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ2Zsb3dlcl9wb3QnOlxuICAgICAgICB0aGlzLmRyYXdGbG93ZXJQb3RTY2VuZShnLCBpeCwgaXksIGl3LCBpaCwgY3gsIGdyb3VuZFksIHQsIGlzTWlzdGFrZSwgaXNTdWNjZXNzKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdicmF2ZV9rbmlnaHQnOlxuICAgICAgICB0aGlzLmRyYXdLbmlnaHRTY2VuZShnLCBpeCwgaXksIGl3LCBpaCwgY3gsIGdyb3VuZFksIHQsIGlzTWlzdGFrZSwgaXNTdWNjZXNzKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdwdXBweV90YWlsJzpcbiAgICAgICAgdGhpcy5kcmF3UHVwcHlUYWlsU2NlbmUoZywgaXgsIGl5LCBpdywgaWgsIGN4LCBncm91bmRZLCB0LCBpc01pc3Rha2UsIGlzU3VjY2Vzcyk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnbHVuY2hfcGVhcic6XG4gICAgICAgIHRoaXMuZHJhd0x1bmNoUGVhclNjZW5lKGcsIGl4LCBpeSwgaXcsIGloLCBjeCwgY3ksIHQsIGlzTWlzdGFrZSwgaXNTdWNjZXNzKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdibHVlX3NlYSc6XG4gICAgICAgIHRoaXMuZHJhd0JsdWVTZWFTY2VuZShnLCBpeCwgaXksIGl3LCBpaCwgY3gsIGdyb3VuZFksIHQsIGlzTWlzdGFrZSwgaXNTdWNjZXNzKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICd3cml0ZV9jYXJkJzpcbiAgICAgICAgdGhpcy5kcmF3V3JpdGVDYXJkU2NlbmUoZywgaXgsIGl5LCBpdywgaWgsIGN4LCBjeSwgdCwgaXNNaXN0YWtlLCBpc1N1Y2Nlc3MpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ3BpY25pY190aGVpcic6XG4gICAgICAgIHRoaXMuZHJhd1BpY25pY1NjZW5lKGcsIGl4LCBpeSwgaXcsIGloLCBjeCwgZ3JvdW5kWSwgdCwgaXNNaXN0YWtlLCBpc1N1Y2Nlc3MpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ3R3aW5zX3BhcmsnOlxuICAgICAgICB0aGlzLmRyYXdUd2luc1BhcmtTY2VuZShnLCBpeCwgaXksIGl3LCBpaCwgY3gsIGdyb3VuZFksIHQsIGlzTWlzdGFrZSwgaXNTdWNjZXNzKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdzYWlsb3JzX3RoZXJlJzpcbiAgICAgICAgdGhpcy5kcmF3U2FpbG9yc1NjZW5lKGcsIGl4LCBpeSwgaXcsIGloLCBjeCwgZ3JvdW5kWSwgdCwgaXNNaXN0YWtlLCBpc1N1Y2Nlc3MpO1xuICAgICAgICBicmVhaztcbiAgICB9XG4gIH1cblxuICAvLyAxLiBCQVJFIC8gQkVBUiBGRUVUXG4gIHByaXZhdGUgZHJhd0JhcmVGZWV0U2NlbmUoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIGl4OiBudW1iZXIsXG4gICAgaXk6IG51bWJlcixcbiAgICBpdzogbnVtYmVyLFxuICAgIGloOiBudW1iZXIsXG4gICAgY3g6IG51bWJlcixcbiAgICBncm91bmRZOiBudW1iZXIsXG4gICAgdDogbnVtYmVyLFxuICAgIGlzTWlzdGFrZTogYm9vbGVhbixcbiAgICBpc1N1Y2Nlc3M6IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIC8vIFJvbGxpbmcgaGlsbHMgJiB0cmFpbFxuICAgIGcuZmlsbFN0eWxlKDB4ODhjNDc0LCAxKTtcbiAgICBnLmZpbGxFbGxpcHNlKGl4ICsgOTYsIGdyb3VuZFkgKyA0LCAxNzAsIDc2KTtcbiAgICBnLmZpbGxFbGxpcHNlKGl4ICsgaXcgLSA5NiwgZ3JvdW5kWSArIDgsIDE3MCwgODApO1xuICAgIGcuZmlsbFN0eWxlKDB4ZDliMzdjLCAxKTtcbiAgICBnLmZpbGxSZWN0KGl4LCBncm91bmRZLCBpdywgaXkgKyBpaCAtIGdyb3VuZFkpO1xuICAgIGcubGluZVN0eWxlKDIsIDB4NGYzYTFmLCAxKTtcbiAgICBnLmxpbmVCZXR3ZWVuKGl4LCBncm91bmRZLCBpeCArIGl3LCBncm91bmRZKTtcblxuICAgIC8vIFN1blxuICAgIGcuZmlsbFN0eWxlKDB4ZmZkOTRhLCAxKTtcbiAgICBnLmZpbGxDaXJjbGUoaXggKyBpdyAtIDQyLCBpeSArIDMyLCAxOCk7XG5cbiAgICBjb25zdCBzdGVwID0gTWF0aC5zaW4odCAqIDUpICogNDtcbiAgICBjb25zdCBib3VuY2UgPSBNYXRoLmFicyhNYXRoLmNvcyh0ICogNSkpICogNCArIChpc1N1Y2Nlc3MgPyBNYXRoLmFicyhNYXRoLnNpbih0ICogMTApKSAqIDggOiAwKTtcblxuICAgIC8vIEhpa2VyIGxlZ3NcbiAgICBnLmxpbmVTdHlsZSgxMCwgMHgzYjZlOWMsIDEpO1xuICAgIGcubGluZUJldHdlZW4oY3ggLSAxOCwgZ3JvdW5kWSAtIDYyIC0gYm91bmNlLCBjeCAtIDI0LCBncm91bmRZIC0gMTIgLSBzdGVwKTtcbiAgICBnLmxpbmVCZXR3ZWVuKGN4ICsgMTgsIGdyb3VuZFkgLSA2MiAtIGJvdW5jZSwgY3ggKyAyNCwgZ3JvdW5kWSAtIDEyICsgc3RlcCk7XG5cbiAgICAvLyBIaWtlciB0b3JzbyAmIGJhY2twYWNrXG4gICAgZy5maWxsU3R5bGUoMHhiNTUzMzYsIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGN4IC0gNDIsIGdyb3VuZFkgLSAxMTUgLSBib3VuY2UsIDI0LCA0OCwgOCk7XG4gICAgZy5saW5lU3R5bGUoMiwgMHgyNDE1MGIsIDEpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSA0MiwgZ3JvdW5kWSAtIDExNSAtIGJvdW5jZSwgMjQsIDQ4LCA4KTtcblxuICAgIGcuZmlsbFN0eWxlKDB4NGM5YTZhLCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChjeCAtIDI2LCBncm91bmRZIC0gMTE4IC0gYm91bmNlLCA1MiwgNTgsIDEyKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gMjYsIGdyb3VuZFkgLSAxMTggLSBib3VuY2UsIDUyLCA1OCwgMTIpO1xuXG4gICAgLy8gSGlrZXIgaGVhZCAmIGhhdFxuICAgIGcuZmlsbFN0eWxlKDB4ZjVjODllLCAxKTtcbiAgICBnLmZpbGxDaXJjbGUoY3ggKyAyLCBncm91bmRZIC0gMTM4IC0gYm91bmNlLCAyMik7XG4gICAgZy5zdHJva2VDaXJjbGUoY3ggKyAyLCBncm91bmRZIC0gMTM4IC0gYm91bmNlLCAyMik7XG5cbiAgICAvLyBIYXRcbiAgICBnLmZpbGxTdHlsZSgweDhjNWEzMiwgMSk7XG4gICAgZy5maWxsRWxsaXBzZShjeCArIDIsIGdyb3VuZFkgLSAxNTQgLSBib3VuY2UsIDU0LCAxMik7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoY3ggLSAxNCwgZ3JvdW5kWSAtIDE3MCAtIGJvdW5jZSwgMzIsIDE4LCA2KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gMTQsIGdyb3VuZFkgLSAxNzAgLSBib3VuY2UsIDMyLCAxOCwgNik7XG5cbiAgICAvLyBGYWNlXG4gICAgZy5maWxsU3R5bGUoMHgyNDE1MGIsIDEpO1xuICAgIGlmIChpc01pc3Rha2UpIHtcbiAgICAgIGcuZmlsbENpcmNsZShjeCAtIDUsIGdyb3VuZFkgLSAxNDAgLSBib3VuY2UsIDMuNSk7XG4gICAgICBnLmZpbGxDaXJjbGUoY3ggKyAxMCwgZ3JvdW5kWSAtIDE0MCAtIGJvdW5jZSwgMy41KTtcbiAgICAgIGcuZmlsbEVsbGlwc2UoY3ggKyAzLCBncm91bmRZIC0gMTI4IC0gYm91bmNlLCAxMiwgMTApO1xuICAgIH0gZWxzZSB7XG4gICAgICBnLmZpbGxDaXJjbGUoY3ggLSA1LCBncm91bmRZIC0gMTQwIC0gYm91bmNlLCAyLjUpO1xuICAgICAgZy5maWxsQ2lyY2xlKGN4ICsgMTAsIGdyb3VuZFkgLSAxNDAgLSBib3VuY2UsIDIuNSk7XG4gICAgICBnLmxpbmVTdHlsZSgyLCAweDI0MTUwYiwgMSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5hcmMoY3ggKyAzLCBncm91bmRZIC0gMTM0IC0gYm91bmNlLCA4LCAwLjE1LCBNYXRoLlBJIC0gMC4xNSk7XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICB9XG5cbiAgICAvLyBGRUVUOiBCYXJlIHRvZXMgdnMgR0lBTlQgU0hBR0dZIEJFQVIgUEFXUyFcbiAgICBpZiAoaXNNaXN0YWtlKSB7XG4gICAgICBjb25zdCBwYXdCb3VuY2UgPSBNYXRoLnNpbih0ICogMTYpICogNTtcbiAgICAgIGNvbnN0IGRyYXdCZWFyUGF3ID0gKHB4OiBudW1iZXIsIHB5OiBudW1iZXIpID0+IHtcbiAgICAgICAgZy5maWxsU3R5bGUoMHg2YjNlMWUsIDEpO1xuICAgICAgICBnLmZpbGxFbGxpcHNlKHB4LCBweSwgNTYsIDM2KTtcbiAgICAgICAgZy5saW5lU3R5bGUoMi41LCAweDI0MTUwYiwgMSk7XG4gICAgICAgIGcuc3Ryb2tlRWxsaXBzZShweCwgcHksIDU2LCAzNik7XG4gICAgICAgIC8vIFNoYWdneSBmdXIgdHVmdHMgJiBiaWcgY2xhd3NcbiAgICAgICAgZm9yIChsZXQgYyA9IC0xOyBjIDw9IDE7IGMrKykge1xuICAgICAgICAgIGcuZmlsbFN0eWxlKDB4ZjVlOGM4LCAxKTtcbiAgICAgICAgICBnLmZpbGxUcmlhbmdsZShcbiAgICAgICAgICAgIHB4ICsgMjAgKyBjICogNixcbiAgICAgICAgICAgIHB5ICsgMiArIGMgKiA1LFxuICAgICAgICAgICAgcHggKyAzNCArIGMgKiA1LFxuICAgICAgICAgICAgcHkgKyAxMCArIGMgKiA1LFxuICAgICAgICAgICAgcHggKyAxOCArIGMgKiA0LFxuICAgICAgICAgICAgcHkgKyAxMiArIGMgKiA1LFxuICAgICAgICAgICk7XG4gICAgICAgICAgZy5zdHJva2VUcmlhbmdsZShcbiAgICAgICAgICAgIHB4ICsgMjAgKyBjICogNixcbiAgICAgICAgICAgIHB5ICsgMiArIGMgKiA1LFxuICAgICAgICAgICAgcHggKyAzNCArIGMgKiA1LFxuICAgICAgICAgICAgcHkgKyAxMCArIGMgKiA1LFxuICAgICAgICAgICAgcHggKyAxOCArIGMgKiA0LFxuICAgICAgICAgICAgcHkgKyAxMiArIGMgKiA1LFxuICAgICAgICAgICk7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBkcmF3QmVhclBhdyhjeCAtIDI4LCBncm91bmRZIC0gNCAtIHBhd0JvdW5jZSk7XG4gICAgICBkcmF3QmVhclBhdyhjeCArIDMwLCBncm91bmRZIC0gMiArIHBhd0JvdW5jZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEN1dGUgYmFyZSBmZWV0IHdpdGggd2lnZ2xpbmcgdG9lc1xuICAgICAgY29uc3QgdG9lV2lnZ2xlID0gTWF0aC5zaW4odCAqIDkpICogMjtcbiAgICAgIGNvbnN0IGRyYXdCYXJlRm9vdCA9IChmeDogbnVtYmVyLCBmeTogbnVtYmVyKSA9PiB7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4ZjVjODllLCAxKTtcbiAgICAgICAgZy5maWxsRWxsaXBzZShmeCArIDYsIGZ5LCAzMCwgMTQpO1xuICAgICAgICBnLmxpbmVTdHlsZSgyLCAweDI0MTUwYiwgMSk7XG4gICAgICAgIGcuc3Ryb2tlRWxsaXBzZShmeCArIDYsIGZ5LCAzMCwgMTQpO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgICAgIGcuZmlsbENpcmNsZShmeCArIDE4ICsgaSAqIDIuNSwgZnkgLSAzICsgaSAqIDIgKyAoaSA9PT0gMCA/IHRvZVdpZ2dsZSA6IDApLCAzLjIpO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgZHJhd0JhcmVGb290KGN4IC0gMjYsIGdyb3VuZFkgLSA2IC0gc3RlcCk7XG4gICAgICBkcmF3QmFyZUZvb3QoY3ggKyAyMiwgZ3JvdW5kWSAtIDYgKyBzdGVwKTtcbiAgICB9XG4gIH1cblxuICAvLyAyLiBGTE9XRVIgLyBGTE9VUiBQT1RcbiAgcHJpdmF0ZSBkcmF3Rmxvd2VyUG90U2NlbmUoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIGl4OiBudW1iZXIsXG4gICAgaXk6IG51bWJlcixcbiAgICBpdzogbnVtYmVyLFxuICAgIGloOiBudW1iZXIsXG4gICAgY3g6IG51bWJlcixcbiAgICBncm91bmRZOiBudW1iZXIsXG4gICAgdDogbnVtYmVyLFxuICAgIGlzTWlzdGFrZTogYm9vbGVhbixcbiAgICBpc1N1Y2Nlc3M6IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIC8vIFdvb2RlbiB3aW5kb3dzaWxsXG4gICAgZy5maWxsU3R5bGUoMHg5YzY4M2EsIDEpO1xuICAgIGcuZmlsbFJlY3QoaXgsIGdyb3VuZFksIGl3LCBpeSArIGloIC0gZ3JvdW5kWSk7XG4gICAgZy5saW5lU3R5bGUoMi41LCAweDI0MTUwYiwgMSk7XG4gICAgZy5saW5lQmV0d2VlbihpeCwgZ3JvdW5kWSwgaXggKyBpdywgZ3JvdW5kWSk7XG5cbiAgICAvLyBUZXJyYWNvdHRhIHBvdFxuICAgIGcuZmlsbFN0eWxlKDB4Yzk1ZDMyLCAxKTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKGN4IC0gNDIsIGdyb3VuZFkgLSA1Nik7XG4gICAgZy5saW5lVG8oY3ggKyA0MiwgZ3JvdW5kWSAtIDU2KTtcbiAgICBnLmxpbmVUbyhjeCArIDMwLCBncm91bmRZICsgMik7XG4gICAgZy5saW5lVG8oY3ggLSAzMCwgZ3JvdW5kWSArIDIpO1xuICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgZy5maWxsUGF0aCgpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgZy5maWxsU3R5bGUoMHhkOTZlNDMsIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGN4IC0gNDgsIGdyb3VuZFkgLSA2OCwgOTYsIDE2LCA1KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gNDgsIGdyb3VuZFkgLSA2OCwgOTYsIDE2LCA1KTtcblxuICAgIGlmIChpc01pc3Rha2UpIHtcbiAgICAgIC8vIEdpYW50IGJha2VyJ3Mgc2FjayBvZiBGTE9VUiBlcnVwdGluZyBvdXQgb2YgdGhlIHBvdCB3aXRoIHdoaXRlIHBvd2RlciBjbG91ZHMhXG4gICAgICBjb25zdCBwdWZmID0gTWF0aC5zaW4odCAqIDE0KSAqIDY7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC45KTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNzsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGFuZyA9IChpIC8gNykgKiBNYXRoLlBJICogMiArIHQgKiAyO1xuICAgICAgICBjb25zdCByID0gNDIgKyAoaSAlIDMpICogMTQgKyBwdWZmO1xuICAgICAgICBnLmZpbGxDaXJjbGUoY3ggKyBNYXRoLmNvcyhhbmcpICogciwgZ3JvdW5kWSAtIDEwOCArIE1hdGguc2luKGFuZykgKiAyNiwgMTggKyAoaSAlIDIpICogOCk7XG4gICAgICB9XG4gICAgICBnLmZpbGxTdHlsZSgweGY1ZWZlMCwgMSk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdChjeCAtIDM4LCBncm91bmRZIC0gMTQ2ICsgcHVmZiAqIDAuNCwgNzYsIDgyLCAxOCk7XG4gICAgICBnLmxpbmVTdHlsZSgyLjUsIDB4MjQxNTBiLCAxKTtcbiAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSAzOCwgZ3JvdW5kWSAtIDE0NiArIHB1ZmYgKiAwLjQsIDc2LCA4MiwgMTgpO1xuICAgICAgLy8gUmVkIHJpYmJvbiBhcm91bmQgc2Fja1xuICAgICAgZy5maWxsU3R5bGUoMHhjOTQzMzgsIDEpO1xuICAgICAgZy5maWxsUmVjdChjeCAtIDM0LCBncm91bmRZIC0gMTE2ICsgcHVmZiAqIDAuNCwgNjgsIDE2KTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gU3dheWluZyBicmlnaHQgeWVsbG93IGRhaXN5L3N1bmZsb3dlciArIGFuaW1hdGVkIHdhdGVyIGRyb3BsZXRzXG4gICAgICBjb25zdCBzd2F5ID0gTWF0aC5zaW4odCAqIDMuNSkgKiAxMCArIChpc1N1Y2Nlc3MgPyBNYXRoLnNpbih0ICogMTIpICogOCA6IDApO1xuICAgICAgZy5saW5lU3R5bGUoNywgMHgzYjhjNDcsIDEpO1xuICAgICAgZy5saW5lQmV0d2VlbihjeCwgZ3JvdW5kWSAtIDY2LCBjeCArIHN3YXksIGdyb3VuZFkgLSAxMzQpO1xuXG4gICAgICAvLyBMZWF2ZXNcbiAgICAgIGcuZmlsbFN0eWxlKDB4NGVhZDViLCAxKTtcbiAgICAgIGcuZmlsbEVsbGlwc2UoY3ggLSAxOCArIHN3YXkgKiAwLjQsIGdyb3VuZFkgLSA5NiwgMjgsIDEzKTtcbiAgICAgIGcuZmlsbEVsbGlwc2UoY3ggKyAxOCArIHN3YXkgKiAwLjQsIGdyb3VuZFkgLSA5MiwgMjgsIDEzKTtcblxuICAgICAgLy8gUGV0YWxzXG4gICAgICBjb25zdCBmeCA9IGN4ICsgc3dheTtcbiAgICAgIGNvbnN0IGZ5ID0gZ3JvdW5kWSAtIDEzODtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZkMjNmLCAxKTtcbiAgICAgIGcubGluZVN0eWxlKDIsIDB4MjQxNTBiLCAxKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTA7IGkrKykge1xuICAgICAgICBjb25zdCBhID0gKGkgKiBNYXRoLlBJICogMikgLyAxMCArIHQgKiAwLjQ7XG4gICAgICAgIGcuZmlsbEVsbGlwc2UoZnggKyBNYXRoLmNvcyhhKSAqIDIyLCBmeSArIE1hdGguc2luKGEpICogMjIsIDE4LCAxMSk7XG4gICAgICAgIGcuc3Ryb2tlRWxsaXBzZShmeCArIE1hdGguY29zKGEpICogMjIsIGZ5ICsgTWF0aC5zaW4oYSkgKiAyMiwgMTgsIDExKTtcbiAgICAgIH1cbiAgICAgIGcuZmlsbFN0eWxlKDB4N2E0ODFlLCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZShmeCwgZnksIDE1KTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKGZ4LCBmeSwgMTUpO1xuXG4gICAgICAvLyBXYXRlcmluZyBjYW4gc3BvdXQgJiBkcm9wbGV0cyBvbiB0b3AtbGVmdFxuICAgICAgY29uc3QgZHJvcFBoYXNlID0gKHQgKiAyLjIpICUgMTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4NGViNGY1LCAxKTtcbiAgICAgIGZvciAobGV0IGQgPSAwOyBkIDwgMzsgZCsrKSB7XG4gICAgICAgIGNvbnN0IHAgPSAoZHJvcFBoYXNlICsgZCAqIDAuMzMpICUgMTtcbiAgICAgICAgZy5maWxsQ2lyY2xlKGN4IC0gNzIgKyBwICogNTQsIGl5ICsgMzYgKyBwICogNzQsIDQpO1xuICAgICAgfVxuICAgICAgZy5maWxsU3R5bGUoMHgzYTdjYTUsIDEpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoaXggKyAxOCwgaXkgKyAxOCwgNDgsIDMwLCA4KTtcbiAgICAgIGcubGluZVN0eWxlKDIsIDB4MjQxNTBiLCAxKTtcbiAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoaXggKyAxOCwgaXkgKyAxOCwgNDgsIDMwLCA4KTtcbiAgICAgIGcubGluZVN0eWxlKDYsIDB4M2E3Y2E1LCAxKTtcbiAgICAgIGcubGluZUJldHdlZW4oaXggKyA2NCwgaXkgKyAyOCwgaXggKyA4OCwgaXkgKyAzOCk7XG4gICAgfVxuICB9XG5cbiAgLy8gMy4gQlJBVkUgS05JR0hUIC8gTklHSFRcbiAgcHJpdmF0ZSBkcmF3S25pZ2h0U2NlbmUoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIGl4OiBudW1iZXIsXG4gICAgaXk6IG51bWJlcixcbiAgICBpdzogbnVtYmVyLFxuICAgIGloOiBudW1iZXIsXG4gICAgY3g6IG51bWJlcixcbiAgICBncm91bmRZOiBudW1iZXIsXG4gICAgdDogbnVtYmVyLFxuICAgIGlzTWlzdGFrZTogYm9vbGVhbixcbiAgICBpc1N1Y2Nlc3M6IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIC8vIE1lYWRvd1xuICAgIGcuZmlsbFN0eWxlKDB4NmRiNTYyLCAxKTtcbiAgICBnLmZpbGxSZWN0KGl4LCBncm91bmRZLCBpdywgaXkgKyBpaCAtIGdyb3VuZFkpO1xuICAgIGcubGluZVN0eWxlKDIsIDB4MjQxNTBiLCAxKTtcbiAgICBnLmxpbmVCZXR3ZWVuKGl4LCBncm91bmRZLCBpeCArIGl3LCBncm91bmRZKTtcblxuICAgIGNvbnN0IGdhbGxvcCA9IE1hdGguc2luKHQgKiA3KSAqIDU7XG4gICAgY29uc3QgYm91bmNlID0gTWF0aC5hYnMoTWF0aC5zaW4odCAqIDcpKSAqIDUgKyAoaXNTdWNjZXNzID8gNiA6IDApO1xuXG4gICAgLy8gV2hpdGUgaG9yc2UgYm9keVxuICAgIGcuZmlsbFN0eWxlKDB4ZjhmNmYwLCAxKTtcbiAgICBnLmxpbmVTdHlsZSgyLjUsIDB4MjQxNTBiLCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChjeCAtIDU2LCBncm91bmRZIC0gNzYgLSBib3VuY2UsIDEwOCwgNDIsIDE4KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gNTYsIGdyb3VuZFkgLSA3NiAtIGJvdW5jZSwgMTA4LCA0MiwgMTgpO1xuXG4gICAgLy8gSG9yc2UgbmVjayAmIGhlYWRcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChjeCArIDMwLCBncm91bmRZIC0gMTE2IC0gYm91bmNlLCAyOCwgNTIsIDEwKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGN4ICsgMzAsIGdyb3VuZFkgLSAxMTYgLSBib3VuY2UsIDI4LCA1MiwgMTApO1xuICAgIGcuZmlsbEVsbGlwc2UoY3ggKyA1OCwgZ3JvdW5kWSAtIDExMCAtIGJvdW5jZSwgMzYsIDIyKTtcbiAgICBnLnN0cm9rZUVsbGlwc2UoY3ggKyA1OCwgZ3JvdW5kWSAtIDExMCAtIGJvdW5jZSwgMzYsIDIyKTtcbiAgICBnLmZpbGxTdHlsZSgweDI0MTUwYiwgMSk7XG4gICAgZy5maWxsQ2lyY2xlKGN4ICsgNjIsIGdyb3VuZFkgLSAxMTMgLSBib3VuY2UsIDIuNSk7XG5cbiAgICAvLyBIb3JzZSBsZWdzXG4gICAgZy5saW5lU3R5bGUoOCwgMHhmOGY2ZjAsIDEpO1xuICAgIGcubGluZUJldHdlZW4oY3ggLSAzOCwgZ3JvdW5kWSAtIDM2IC0gYm91bmNlLCBjeCAtIDQ0ICsgZ2FsbG9wLCBncm91bmRZICsgMik7XG4gICAgZy5saW5lQmV0d2VlbihjeCAtIDIwLCBncm91bmRZIC0gMzYgLSBib3VuY2UsIGN4IC0gMTggLSBnYWxsb3AsIGdyb3VuZFkgKyAyKTtcbiAgICBnLmxpbmVCZXR3ZWVuKGN4ICsgMjIsIGdyb3VuZFkgLSAzNiAtIGJvdW5jZSwgY3ggKyAyNiAtIGdhbGxvcCwgZ3JvdW5kWSArIDIpO1xuICAgIGcubGluZUJldHdlZW4oY3ggKyAzOCwgZ3JvdW5kWSAtIDM2IC0gYm91bmNlLCBjeCArIDQ0ICsgZ2FsbG9wLCBncm91bmRZICsgMik7XG5cbiAgICBpZiAoaXNNaXN0YWtlKSB7XG4gICAgICAvLyBHaWFudCBkYXJrLWJsdWUgTklHSFQgc2t5IGNsb3VkICsgc25vcmluZyBjcmVzY2VudCBtb29uIHJpZGluZyB0aGUgc2FkZGxlIVxuICAgICAgZy5maWxsU3R5bGUoMHgxYjJhNTIsIDEpO1xuICAgICAgZy5maWxsRWxsaXBzZShjeCAtIDYsIGdyb3VuZFkgLSAxMjAgLSBib3VuY2UsIDkyLCA2OCk7XG4gICAgICBnLmxpbmVTdHlsZSgyLjUsIDB4MjQxNTBiLCAxKTtcbiAgICAgIGcuc3Ryb2tlRWxsaXBzZShjeCAtIDYsIGdyb3VuZFkgLSAxMjAgLSBib3VuY2UsIDkyLCA2OCk7XG5cbiAgICAgIC8vIENyZXNjZW50IG1vb25cbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZlMTY5LCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZShjeCAtIDEwLCBncm91bmRZIC0gMTIyIC0gYm91bmNlLCAyMik7XG4gICAgICBnLmZpbGxTdHlsZSgweDFiMmE1MiwgMSk7XG4gICAgICBnLmZpbGxDaXJjbGUoY3ggKyAyLCBncm91bmRZIC0gMTI2IC0gYm91bmNlLCAxOCk7XG5cbiAgICAgIC8vIFR3aW5rbGluZyBzdGFycyBhcm91bmQgdGhlIHNub3JpbmcgbmlnaHRcbiAgICAgIHRoaXMuZHJhd1N0YXIoZywgY3ggLSAzNCwgZ3JvdW5kWSAtIDEzNCAtIGJvdW5jZSwgNywgMHhmZmY1OWQsIDB4MWIyYTUyKTtcbiAgICAgIHRoaXMuZHJhd1N0YXIoZywgY3ggKyAyMCwgZ3JvdW5kWSAtIDEwNiAtIGJvdW5jZSwgNiwgMHhmZmY1OWQsIDB4MWIyYTUyKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gU2hpbmluZyBzaWx2ZXIgS05JR0hUIHdpdGggcmVkIHBsdW1lICYgc2hpZWxkXG4gICAgICBjb25zdCBwbHVtZSA9IE1hdGguc2luKHQgKiAxMCkgKiA1O1xuICAgICAgLy8gUmVkIGNhcGVcbiAgICAgIGcuZmlsbFN0eWxlKDB4YzkzYjMyLCAxKTtcbiAgICAgIGcuZmlsbFRyaWFuZ2xlKFxuICAgICAgICBjeCAtIDE4LFxuICAgICAgICBncm91bmRZIC0gMTIyIC0gYm91bmNlLFxuICAgICAgICBjeCAtIDY4LFxuICAgICAgICBncm91bmRZIC0gODQgLSBib3VuY2UgKyBwbHVtZSxcbiAgICAgICAgY3ggLSAyNCxcbiAgICAgICAgZ3JvdW5kWSAtIDc2IC0gYm91bmNlLFxuICAgICAgKTtcbiAgICAgIC8vIEFybW9yZWQgdG9yc29cbiAgICAgIGcuZmlsbFN0eWxlKDB4YjhjNGNmLCAxKTtcbiAgICAgIGcubGluZVN0eWxlKDIuNSwgMHgyNDE1MGIsIDEpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoY3ggLSAyNCwgZ3JvdW5kWSAtIDEyNCAtIGJvdW5jZSwgMzYsIDQ4LCAxMCk7XG4gICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gMjQsIGdyb3VuZFkgLSAxMjQgLSBib3VuY2UsIDM2LCA0OCwgMTApO1xuICAgICAgLy8gSGVsbWV0ICYgdmlzb3JcbiAgICAgIGcuZmlsbENpcmNsZShjeCAtIDYsIGdyb3VuZFkgLSAxNDAgLSBib3VuY2UsIDE4KTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKGN4IC0gNiwgZ3JvdW5kWSAtIDE0MCAtIGJvdW5jZSwgMTgpO1xuICAgICAgZy5maWxsU3R5bGUoMHgyNDE1MGIsIDEpO1xuICAgICAgZy5maWxsUmVjdChjeCAtIDQsIGdyb3VuZFkgLSAxNDMgLSBib3VuY2UsIDE0LCA1KTtcbiAgICAgIC8vIFJlZCBwbHVtZVxuICAgICAgZy5maWxsU3R5bGUoMHhkOTM4MmUsIDEpO1xuICAgICAgZy5maWxsRWxsaXBzZShjeCAtIDE4LCBncm91bmRZIC0gMTU2IC0gYm91bmNlICsgcGx1bWUgKiAwLjQsIDI4LCAxMSk7XG4gICAgICAvLyBHb2xkIHNoaWVsZFxuICAgICAgZy5maWxsU3R5bGUoMHhlOGI5NDgsIDEpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoY3ggLSA4LCBncm91bmRZIC0gMTE0IC0gYm91bmNlLCAyMiwgMjgsIDYpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdChjeCAtIDgsIGdyb3VuZFkgLSAxMTQgLSBib3VuY2UsIDIyLCAyOCwgNik7XG4gICAgfVxuICB9XG5cbiAgLy8gNC4gUFVQUFkgVEFJTCAvIFRBTEVcbiAgcHJpdmF0ZSBkcmF3UHVwcHlUYWlsU2NlbmUoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIGl4OiBudW1iZXIsXG4gICAgaXk6IG51bWJlcixcbiAgICBpdzogbnVtYmVyLFxuICAgIGloOiBudW1iZXIsXG4gICAgY3g6IG51bWJlcixcbiAgICBncm91bmRZOiBudW1iZXIsXG4gICAgdDogbnVtYmVyLFxuICAgIGlzTWlzdGFrZTogYm9vbGVhbixcbiAgICBpc1N1Y2Nlc3M6IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIC8vIEdyYXNzXG4gICAgZy5maWxsU3R5bGUoMHg3YWMyNmIsIDEpO1xuICAgIGcuZmlsbFJlY3QoaXgsIGdyb3VuZFksIGl3LCBpeSArIGloIC0gZ3JvdW5kWSk7XG4gICAgZy5saW5lU3R5bGUoMiwgMHgyNDE1MGIsIDEpO1xuICAgIGcubGluZUJldHdlZW4oaXgsIGdyb3VuZFksIGl4ICsgaXcsIGdyb3VuZFkpO1xuXG4gICAgY29uc3Qgd2FnID0gTWF0aC5zaW4odCAqIDE0KSAqIDE4O1xuICAgIGNvbnN0IGhvcCA9IGlzU3VjY2VzcyA/IE1hdGguYWJzKE1hdGguc2luKHQgKiAxMCkpICogMTAgOiBNYXRoLmFicyhNYXRoLnNpbih0ICogNCkpICogMztcblxuICAgIC8vIFB1cHB5IGJvZHlcbiAgICBnLmZpbGxTdHlsZSgweGQ5OWI1MiwgMSk7XG4gICAgZy5saW5lU3R5bGUoMi41LCAweDI0MTUwYiwgMSk7XG4gICAgZy5maWxsRWxsaXBzZShjeCArIDgsIGdyb3VuZFkgLSA0NiAtIGhvcCwgODgsIDQ4KTtcbiAgICBnLnN0cm9rZUVsbGlwc2UoY3ggKyA4LCBncm91bmRZIC0gNDYgLSBob3AsIDg4LCA0OCk7XG5cbiAgICAvLyBDdXRlIGRhcmsgc3BvdFxuICAgIGcuZmlsbFN0eWxlKDB4N2E0ODFlLCAxKTtcbiAgICBnLmZpbGxDaXJjbGUoY3ggKyA0LCBncm91bmRZIC0gNTIgLSBob3AsIDE0KTtcblxuICAgIC8vIExlZ3NcbiAgICBnLmZpbGxTdHlsZSgweGQ5OWI1MiwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoY3ggLSAyNCwgZ3JvdW5kWSAtIDI4IC0gaG9wLCAxNCwgMzAsIDUpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSAyNCwgZ3JvdW5kWSAtIDI4IC0gaG9wLCAxNCwgMzAsIDUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGN4ICsgMjYsIGdyb3VuZFkgLSAyOCAtIGhvcCwgMTQsIDMwLCA1KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGN4ICsgMjYsIGdyb3VuZFkgLSAyOCAtIGhvcCwgMTQsIDMwLCA1KTtcblxuICAgIC8vIEhlYWQgJiBmbG9wcHkgZWFyXG4gICAgZy5maWxsQ2lyY2xlKGN4ICsgNDYsIGdyb3VuZFkgLSA3NCAtIGhvcCwgMjYpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKGN4ICsgNDYsIGdyb3VuZFkgLSA3NCAtIGhvcCwgMjYpO1xuICAgIGcuZmlsbFN0eWxlKDB4N2E0ODFlLCAxKTtcbiAgICBnLmZpbGxFbGxpcHNlKGN4ICsgMzAsIGdyb3VuZFkgLSA3MCAtIGhvcCwgMTUsIDI4KTtcbiAgICBnLnN0cm9rZUVsbGlwc2UoY3ggKyAzMCwgZ3JvdW5kWSAtIDcwIC0gaG9wLCAxNSwgMjgpO1xuICAgIC8vIEV5ZSAmIG5vc2VcbiAgICBnLmZpbGxTdHlsZSgweDI0MTUwYiwgMSk7XG4gICAgZy5maWxsQ2lyY2xlKGN4ICsgNTQsIGdyb3VuZFkgLSA3OCAtIGhvcCwgMyk7XG4gICAgZy5maWxsQ2lyY2xlKGN4ICsgNjgsIGdyb3VuZFkgLSA3MiAtIGhvcCwgNC41KTtcblxuICAgIGlmIChpc01pc3Rha2UpIHtcbiAgICAgIC8vIE9wZW4gZmFpcnktVEFMRSBzdG9yeWJvb2sgc3R1Y2sgdG8gdGhlIHB1cHB5J3MgYmFja3NpZGUsIGZsYXBwaW5nIHdpbGRseSFcbiAgICAgIGNvbnN0IGZsYXAgPSBNYXRoLnNpbih0ICogMTgpICogMTA7XG4gICAgICBjb25zdCBieCA9IGN4IC0gNTY7XG4gICAgICBjb25zdCBieSA9IGdyb3VuZFkgLSA2NiAtIGhvcDtcbiAgICAgIGcuZmlsbFN0eWxlKDB4OWUyYjI1LCAxKTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KGJ4IC0gMzIsIGJ5IC0gMjYgKyBmbGFwICogMC40LCA2MiwgNDQsIDUpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdChieCAtIDMyLCBieSAtIDI2ICsgZmxhcCAqIDAuNCwgNjIsIDQ0LCA1KTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmOWU2LCAxKTtcbiAgICAgIGcuZmlsbFJlY3QoYnggLSAyOCwgYnkgLSAyMiArIGZsYXAgKiAwLjQsIDI2LCAzNik7XG4gICAgICBnLmZpbGxSZWN0KGJ4ICsgMSwgYnkgLSAyMiAtIGZsYXAgKiAwLjQsIDI2LCAzNik7XG4gICAgICBnLmxpbmVTdHlsZSgxLjUsIDB4MjQxNTBiLCAxKTtcbiAgICAgIGcuc3Ryb2tlUmVjdChieCAtIDI4LCBieSAtIDIyICsgZmxhcCAqIDAuNCwgMjYsIDM2KTtcbiAgICAgIGcuc3Ryb2tlUmVjdChieCArIDEsIGJ5IC0gMjIgLSBmbGFwICogMC40LCAyNiwgMzYpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBGbHVmZnkgd2FnZ2luZyB0YWlsICsgaGFwcHkgbW90aW9uIGFyY3NcbiAgICAgIGcubGluZVN0eWxlKDEyLCAweGQ5OWI1MiwgMSk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKGN4IC0gMzIsIGdyb3VuZFkgLSA1MiAtIGhvcCwgY3ggLSA1OCwgZ3JvdW5kWSAtIDgyIC0gaG9wICsgd2FnKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmMWNmLCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZShjeCAtIDU4LCBncm91bmRZIC0gODIgLSBob3AgKyB3YWcsIDkpO1xuICAgICAgZy5saW5lU3R5bGUoMiwgMHgyNDE1MGIsIDEpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoY3ggLSA1OCwgZ3JvdW5kWSAtIDgyIC0gaG9wICsgd2FnLCA5KTtcbiAgICAgIC8vIE1vdGlvbiBsaW5lc1xuICAgICAgZy5saW5lU3R5bGUoMiwgMHg1YzNjMTQsIDAuNyk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKGN4IC0gNzYsIGdyb3VuZFkgLSA5NCAtIGhvcCwgY3ggLSA4NCwgZ3JvdW5kWSAtIDgyIC0gaG9wKTtcbiAgICAgIGcubGluZUJldHdlZW4oY3ggLSA3NiwgZ3JvdW5kWSAtIDY4IC0gaG9wLCBjeCAtIDg0LCBncm91bmRZIC0gNzYgLSBob3ApO1xuICAgIH1cbiAgfVxuXG4gIC8vIDUuIExVTkNIIFBFQVIgLyBQQUlSXG4gIHByaXZhdGUgZHJhd0x1bmNoUGVhclNjZW5lKFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICBpeDogbnVtYmVyLFxuICAgIGl5OiBudW1iZXIsXG4gICAgaXc6IG51bWJlcixcbiAgICBpaDogbnVtYmVyLFxuICAgIGN4OiBudW1iZXIsXG4gICAgY3k6IG51bWJlcixcbiAgICB0OiBudW1iZXIsXG4gICAgaXNNaXN0YWtlOiBib29sZWFuLFxuICAgIGlzU3VjY2VzczogYm9vbGVhbixcbiAgKTogdm9pZCB7XG4gICAgLy8gQ2hlY2tlcmVkIHBpY25pYyB0YWJsZSBjbG90aFxuICAgIGcuZmlsbFN0eWxlKDB4ZjVkNmI4LCAxKTtcbiAgICBnLmZpbGxSZWN0KGl4LCBjeSArIDI4LCBpdywgaXkgKyBpaCAtIChjeSArIDI4KSk7XG4gICAgZy5saW5lU3R5bGUoMiwgMHgyNDE1MGIsIDEpO1xuICAgIGcubGluZUJldHdlZW4oaXgsIGN5ICsgMjgsIGl4ICsgaXcsIGN5ICsgMjgpO1xuXG4gICAgLy8gT3BlbiB2aW50YWdlIHRpbiBsdW5jaGJveFxuICAgIGcuZmlsbFN0eWxlKDB4M2E2ZTljLCAxKTtcbiAgICBnLmxpbmVTdHlsZSgyLjUsIDB4MjQxNTBiLCAxKTtcbiAgICAvLyBPcGVuIGxpZCBiZWhpbmRcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChjeCAtIDc4LCBjeSAtIDY2LCAxNTYsIDYyLCAxMik7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChjeCAtIDc4LCBjeSAtIDY2LCAxNTYsIDYyLCAxMik7XG4gICAgLy8gQm90dG9tIHRyYXlcbiAgICBnLmZpbGxTdHlsZSgweDI4NTE3NSwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoY3ggLSA4MiwgY3kgLSA4LCAxNjQsIDYyLCAxMCk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChjeCAtIDgyLCBjeSAtIDgsIDE2NCwgNjIsIDEwKTtcbiAgICAvLyBJbm5lciBjcmVhbSBsaW5lclxuICAgIGcuZmlsbFN0eWxlKDB4ZmNmNGRlLCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChjeCAtIDcyLCBjeSAtIDIsIDE0NCwgNDYsIDYpO1xuXG4gICAgY29uc3QgYm9iID0gTWF0aC5zaW4odCAqIDQuNSkgKiA0ICsgKGlzU3VjY2VzcyA/IE1hdGguYWJzKE1hdGguc2luKHQgKiAxMCkpICogNyA6IDApO1xuXG4gICAgaWYgKGlzTWlzdGFrZSkge1xuICAgICAgLy8gQSBtYXRjaGluZyBQQUlSIG9mIHNxdWVha3kgcmVkIHNuZWFrZXJzIGNyYW1tZWQgaW50byB0aGUgbHVuY2hib3ghXG4gICAgICBjb25zdCB3b2JibGUgPSBNYXRoLnNpbih0ICogMTYpICogNTtcbiAgICAgIGNvbnN0IGRyYXdTbmVha2VyID0gKHN4OiBudW1iZXIsIHN5OiBudW1iZXIsIGZsaXA6IG51bWJlcikgPT4ge1xuICAgICAgICBnLmZpbGxTdHlsZSgweGQ5MzgyZSwgMSk7XG4gICAgICAgIGcubGluZVN0eWxlKDIuNSwgMHgyNDE1MGIsIDEpO1xuICAgICAgICBnLmZpbGxSb3VuZGVkUmVjdChzeCAtIDI4LCBzeSAtIDE2LCA1NiwgMzAsIDEwKTtcbiAgICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdChzeCAtIDI4LCBzeSAtIDE2LCA1NiwgMzAsIDEwKTtcbiAgICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICAgICAgICBnLmZpbGxSZWN0KHN4IC0gMjgsIHN5ICsgNiwgNTYsIDgpO1xuICAgICAgICBnLnN0cm9rZVJlY3Qoc3ggLSAyOCwgc3kgKyA2LCA1NiwgOCk7XG4gICAgICAgIGcuZmlsbENpcmNsZShzeCArIDIwICogZmxpcCwgc3kgKyA0LCA5KTtcbiAgICAgIH07XG4gICAgICBkcmF3U25lYWtlcihjeCAtIDMyLCBjeSAtIDYgKyB3b2JibGUsIC0xKTtcbiAgICAgIGRyYXdTbmVha2VyKGN4ICsgMzIsIGN5IC0gMiAtIHdvYmJsZSwgMSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFNoaW55IHBsdW1wIGdyZWVuIFBFQVIgd2l0aCBzdGVtIGFuZCBsZWFmXG4gICAgICBjb25zdCBweSA9IGN5ICsgNiAtIGJvYjtcbiAgICAgIGcuZmlsbFN0eWxlKDB4N2FjNzRmLCAxKTtcbiAgICAgIGcubGluZVN0eWxlKDIuNSwgMHgyNDE1MGIsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKGN4LCBweSArIDEyLCAyOCk7XG4gICAgICBnLmZpbGxDaXJjbGUoY3gsIHB5IC0gMTQsIDE4KTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKGN4LCBweSArIDEyLCAyOCk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShjeCwgcHkgLSAxNCwgMTgpO1xuICAgICAgLy8gQmxlbmQgcGVhciBib2R5IHNtb290aGx5XG4gICAgICBnLmZpbGxTdHlsZSgweDdhYzc0ZiwgMSk7XG4gICAgICBnLmZpbGxFbGxpcHNlKGN4LCBweSArIDIsIDQ0LCA0NCk7XG4gICAgICAvLyBHbG9zc3kgaGlnaGxpZ2h0XG4gICAgICBnLmZpbGxTdHlsZSgweGQ0ZjVhOCwgMC44NSk7XG4gICAgICBnLmZpbGxFbGxpcHNlKGN4IC0gMTAsIHB5ICsgNiwgOCwgMTYpO1xuICAgICAgLy8gU3RlbSAmIGxlYWZcbiAgICAgIGcubGluZVN0eWxlKDQsIDB4NWMzYzE0LCAxKTtcbiAgICAgIGcubGluZUJldHdlZW4oY3gsIHB5IC0gMzAsIGN4ICsgNCwgcHkgLSA0Nik7XG4gICAgICBnLmZpbGxTdHlsZSgweDNiOGM0NywgMSk7XG4gICAgICBnLmZpbGxFbGxpcHNlKGN4ICsgMTUsIHB5IC0gNDAsIDIwLCAxMCk7XG4gICAgfVxuICB9XG5cbiAgLy8gNi4gQkxVRSBTRUEgLyBTRUVcbiAgcHJpdmF0ZSBkcmF3Qmx1ZVNlYVNjZW5lKFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICBpeDogbnVtYmVyLFxuICAgIGl5OiBudW1iZXIsXG4gICAgaXc6IG51bWJlcixcbiAgICBpaDogbnVtYmVyLFxuICAgIGN4OiBudW1iZXIsXG4gICAgZ3JvdW5kWTogbnVtYmVyLFxuICAgIHQ6IG51bWJlcixcbiAgICBpc01pc3Rha2U6IGJvb2xlYW4sXG4gICAgaXNTdWNjZXNzOiBib29sZWFuLFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBib2IgPSBNYXRoLnNpbih0ICogMy41KSAqIDYgKyAoaXNTdWNjZXNzID8gTWF0aC5hYnMoTWF0aC5zaW4odCAqIDkpKSAqIDYgOiAwKTtcblxuICAgIC8vIFNhaWxib2F0XG4gICAgY29uc3QgYnggPSBjeCArIE1hdGguc2luKHQgKiAxLjQpICogMTQ7XG4gICAgY29uc3QgYnkgPSBncm91bmRZIC0gMjAgKyBib2I7XG4gICAgLy8gTWFzdCAmIHNhaWxzXG4gICAgZy5saW5lU3R5bGUoNCwgMHg1YzNjMTQsIDEpO1xuICAgIGcubGluZUJldHdlZW4oYngsIGJ5IC0gMTYsIGJ4LCBieSAtIDk2KTtcbiAgICBnLmZpbGxTdHlsZSgweGZmZjllNiwgMSk7XG4gICAgZy5saW5lU3R5bGUoMiwgMHgyNDE1MGIsIDEpO1xuICAgIGcuZmlsbFRyaWFuZ2xlKGJ4ICsgMiwgYnkgLSA5NCwgYnggKyA1NCwgYnkgLSAyNiwgYnggKyAyLCBieSAtIDI2KTtcbiAgICBnLnN0cm9rZVRyaWFuZ2xlKGJ4ICsgMiwgYnkgLSA5NCwgYnggKyA1NCwgYnkgLSAyNiwgYnggKyAyLCBieSAtIDI2KTtcbiAgICBnLmZpbGxTdHlsZSgweGQ5NGIzZCwgMSk7XG4gICAgZy5maWxsVHJpYW5nbGUoYnggLSAyLCBieSAtIDg0LCBieCAtIDQwLCBieSAtIDI4LCBieCAtIDIsIGJ5IC0gMjgpO1xuICAgIGcuc3Ryb2tlVHJpYW5nbGUoYnggLSAyLCBieSAtIDg0LCBieCAtIDQwLCBieSAtIDI4LCBieCAtIDIsIGJ5IC0gMjgpO1xuICAgIC8vIEh1bGxcbiAgICBnLmZpbGxTdHlsZSgweDhjNGEyNywgMSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhieCAtIDUyLCBieSAtIDE4KTtcbiAgICBnLmxpbmVUbyhieCArIDU0LCBieSAtIDE4KTtcbiAgICBnLmxpbmVUbyhieCArIDM2LCBieSArIDEwKTtcbiAgICBnLmxpbmVUbyhieCAtIDM4LCBieSArIDEwKTtcbiAgICBnLmNsb3NlUGF0aCgpO1xuICAgIGcuZmlsbFBhdGgoKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIGlmIChpc01pc3Rha2UpIHtcbiAgICAgIC8vIEdpYW50IGNhcnRvb24gRVlFQkFMTFMgZmxvYXRpbmcgaW4gcGxhY2Ugb2YgdGhlIHdhdGVyLCBibGlua2luZyBhbmQgc3RhcmluZyFcbiAgICAgIGNvbnN0IGJsaW5rID0gTWF0aC5zaW4odCAqIDYpID4gMC44OCA/IDAuMTUgOiAxO1xuICAgICAgY29uc3QgbG9va1ggPSBNYXRoLnNpbih0ICogMykgKiA4O1xuICAgICAgY29uc3QgZHJhd0V5ZSA9IChleDogbnVtYmVyLCBleTogbnVtYmVyKSA9PiB7XG4gICAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAxKTtcbiAgICAgICAgZy5saW5lU3R5bGUoMywgMHgyNDE1MGIsIDEpO1xuICAgICAgICBnLmZpbGxFbGxpcHNlKGV4LCBleSwgNzgsIDU2ICogYmxpbmspO1xuICAgICAgICBnLnN0cm9rZUVsbGlwc2UoZXgsIGV5LCA3OCwgNTYgKiBibGluayk7XG4gICAgICAgIGlmIChibGluayA+IDAuMykge1xuICAgICAgICAgIGcuZmlsbFN0eWxlKDB4M2E4NmM4LCAxKTtcbiAgICAgICAgICBnLmZpbGxDaXJjbGUoZXggKyBsb29rWCwgZXkgLSA0LCAxNik7XG4gICAgICAgICAgZy5maWxsU3R5bGUoMHgxNDBiMDUsIDEpO1xuICAgICAgICAgIGcuZmlsbENpcmNsZShleCArIGxvb2tYLCBleSAtIDQsIDgpO1xuICAgICAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAxKTtcbiAgICAgICAgICBnLmZpbGxDaXJjbGUoZXggKyBsb29rWCAtIDQsIGV5IC0gOSwgMy41KTtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIGRyYXdFeWUoY3ggLSA1NiwgZ3JvdW5kWSArIDQpO1xuICAgICAgZHJhd0V5ZShjeCArIDU2LCBncm91bmRZICsgNCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFNwYXJrbGluZyBibHVlIG9jZWFuIHdhdmVzXG4gICAgICBnLmZpbGxTdHlsZSgweDJkODhjNCwgMSk7XG4gICAgICBnLmZpbGxSZWN0KGl4LCBncm91bmRZIC0gNCwgaXcsIGl5ICsgaWggLSAoZ3JvdW5kWSAtIDQpKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4NGVhOGUwLCAxKTtcbiAgICAgIGZvciAobGV0IHcgPSAwOyB3IDwgODsgdysrKSB7XG4gICAgICAgIGNvbnN0IHd4ID0gaXggKyAoKHcgKiA1NCArIHQgKiAyOCkgJSAoaXcgKyA0MCkpIC0gMjA7XG4gICAgICAgIGcuZmlsbEVsbGlwc2Uod3gsIGdyb3VuZFkgKyAyLCA1NiwgMTgpO1xuICAgICAgfVxuICAgICAgZy5maWxsU3R5bGUoMHgxYzY5OWUsIDEpO1xuICAgICAgZm9yIChsZXQgdyA9IDA7IHcgPCA3OyB3KyspIHtcbiAgICAgICAgY29uc3Qgd3ggPSBpeCArICgodyAqIDYwIC0gdCAqIDIwICsgNDAwKSAlIChpdyArIDQwKSkgLSAyMDtcbiAgICAgICAgZy5maWxsRWxsaXBzZSh3eCwgZ3JvdW5kWSArIDI0LCA2MiwgMTYpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8vIDcuIFdSSVRFIC8gUklHSFQgQ0FSRFxuICBwcml2YXRlIGRyYXdXcml0ZUNhcmRTY2VuZShcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgaXg6IG51bWJlcixcbiAgICBpeTogbnVtYmVyLFxuICAgIGl3OiBudW1iZXIsXG4gICAgaWg6IG51bWJlcixcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgdDogbnVtYmVyLFxuICAgIGlzTWlzdGFrZTogYm9vbGVhbixcbiAgICBpc1N1Y2Nlc3M6IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIC8vIFZpbnRhZ2UgY3JlYW0gcG9zdGNhcmQgb24gZGVza1xuICAgIGcuZmlsbFN0eWxlKDB4ZmZmOWU4LCAxKTtcbiAgICBnLmxpbmVTdHlsZSgyLjUsIDB4MjQxNTBiLCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChjeCAtIDEwOCwgY3kgLSA2NCwgMjE2LCAxMjgsIDYpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSAxMDgsIGN5IC0gNjQsIDIxNiwgMTI4LCA2KTtcblxuICAgIC8vIFBvc3RhZ2Ugc3RhbXAgaW4gY29ybmVyXG4gICAgZy5maWxsU3R5bGUoMHhkOTZiNTIsIDEpO1xuICAgIGcuZmlsbFJlY3QoY3ggKyA2OCwgY3kgLSA1MiwgMjYsIDMwKTtcbiAgICBnLmxpbmVTdHlsZSgxLjUsIDB4MjQxNTBiLCAxKTtcbiAgICBnLnN0cm9rZVJlY3QoY3ggKyA2OCwgY3kgLSA1MiwgMjYsIDMwKTtcblxuICAgIC8vIFNpZ25hdHVyZSBsaW5lc1xuICAgIGcubGluZVN0eWxlKDIsIDB4OGY3YTYwLCAwLjcpO1xuICAgIGcubGluZUJldHdlZW4oY3ggLSA4OCwgY3kgKyA0LCBjeCArIDQ4LCBjeSArIDQpO1xuICAgIGcubGluZUJldHdlZW4oY3ggLSA4OCwgY3kgKyAzMiwgY3ggKyA0OCwgY3kgKyAzMik7XG5cbiAgICBpZiAoaXNNaXN0YWtlKSB7XG4gICAgICAvLyBHaWFudCBncmVlbiBcIlRVUk4gUklHSFQgLT5cIiB0cmFmZmljIGFycm93IHNsYW1zIG9udG8gdGhlIGNhcmQhXG4gICAgICBjb25zdCBzbGFtID0gTWF0aC5zaW4odCAqIDE2KSAqIDU7XG4gICAgICBnLmZpbGxTdHlsZSgweDI4OGM0YiwgMSk7XG4gICAgICBnLmxpbmVTdHlsZSgzLCAweDI0MTUwYiwgMSk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdChjeCAtIDg0ICsgc2xhbSwgY3kgLSAzNiwgMTY4LCA3MiwgMTApO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdChjeCAtIDg0ICsgc2xhbSwgY3kgLSAzNiwgMTY4LCA3MiwgMTApO1xuICAgICAgLy8gQmlnIGJvbGQgd2hpdGUgcmlnaHQgYXJyb3dcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAxKTtcbiAgICAgIGcuZmlsbFJlY3QoY3ggLSA1NiArIHNsYW0sIGN5IC0gMTEsIDc0LCAyMik7XG4gICAgICBnLmZpbGxUcmlhbmdsZShcbiAgICAgICAgY3ggKyAxNCArIHNsYW0sXG4gICAgICAgIGN5IC0gMjYsXG4gICAgICAgIGN4ICsgNjIgKyBzbGFtLFxuICAgICAgICBjeSxcbiAgICAgICAgY3ggKyAxNCArIHNsYW0sXG4gICAgICAgIGN5ICsgMjYsXG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBBbmltYXRlZCBmb3VudGFpbiBwZW4gd3JpdGluZyBhIHdhdnkgY3Vyc2l2ZSBzaWduYXR1cmVcbiAgICAgIGNvbnN0IHByb2dyZXNzID0gKHQgKiAwLjcpICUgMTtcbiAgICAgIGNvbnN0IHBlblggPSBjeCAtIDc2ICsgcHJvZ3Jlc3MgKiAxMDg7XG4gICAgICBjb25zdCBwZW5ZID0gY3kgLSA0ICsgTWF0aC5zaW4ocHJvZ3Jlc3MgKiBNYXRoLlBJICogOCkgKiA2O1xuXG4gICAgICAvLyBDdXJzaXZlIGluayB0cmFpbFxuICAgICAgZy5saW5lU3R5bGUoMywgMHgxZDM1NTcsIDEpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMiwgTWF0aC5mbG9vcihwcm9ncmVzcyAqIDI0KSk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzdGVwczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHAgPSBpIC8gMjQ7XG4gICAgICAgIGNvbnN0IHN4ID0gY3ggLSA3NiArIHAgKiAxMDg7XG4gICAgICAgIGNvbnN0IHN5ID0gY3kgLSA0ICsgTWF0aC5zaW4ocCAqIE1hdGguUEkgKiA4KSAqIDY7XG4gICAgICAgIGlmIChpID09PSAwKSBnLm1vdmVUbyhzeCwgc3kpO1xuICAgICAgICBlbHNlIGcubGluZVRvKHN4LCBzeSk7XG4gICAgICB9XG4gICAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgICAgLy8gRm91bnRhaW4gcGVuIGFuZ2xlZCBhdCB0aXBcbiAgICAgIGNvbnN0IGxpZnQgPSBpc1N1Y2Nlc3MgPyAtNiA6IDA7XG4gICAgICBnLmxpbmVTdHlsZSg5LCAweDJiM2E0YSwgMSk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHBlblggKyA0LCBwZW5ZIC0gNiArIGxpZnQsIHBlblggKyA1NCwgcGVuWSAtIDY0ICsgbGlmdCk7XG4gICAgICBnLmZpbGxTdHlsZSgweGQ5YTYzYywgMSk7XG4gICAgICBnLmZpbGxUcmlhbmdsZShwZW5YLCBwZW5ZICsgbGlmdCwgcGVuWCArIDEyLCBwZW5ZIC0gNiArIGxpZnQsIHBlblggKyA2LCBwZW5ZIC0gMTYgKyBsaWZ0KTtcbiAgICB9XG4gIH1cblxuICAvLyA4LiBUT05HVUUgVFdJU1RFUiAjMTogVEhFWSdSRSAvIFRIRUlSIC8gVEhFUkUgUElDTklDXG4gIHByaXZhdGUgZHJhd1BpY25pY1NjZW5lKFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICBpeDogbnVtYmVyLFxuICAgIGl5OiBudW1iZXIsXG4gICAgaXc6IG51bWJlcixcbiAgICBpaDogbnVtYmVyLFxuICAgIGN4OiBudW1iZXIsXG4gICAgZ3JvdW5kWTogbnVtYmVyLFxuICAgIHQ6IG51bWJlcixcbiAgICBpc01pc3Rha2U6IGJvb2xlYW4sXG4gICAgaXNTdWNjZXNzOiBib29sZWFuLFxuICApOiB2b2lkIHtcbiAgICBnLmZpbGxTdHlsZSgweDdhYzI2YiwgMSk7XG4gICAgZy5maWxsUmVjdChpeCwgZ3JvdW5kWSwgaXcsIGl5ICsgaWggLSBncm91bmRZKTtcbiAgICBnLmxpbmVTdHlsZSgyLCAweDI0MTUwYiwgMSk7XG4gICAgZy5saW5lQmV0d2VlbihpeCwgZ3JvdW5kWSwgaXggKyBpdywgZ3JvdW5kWSk7XG5cbiAgICBjb25zdCBib2IgPSBNYXRoLmFicyhNYXRoLnNpbih0ICogNSkpICogNSArIChpc1N1Y2Nlc3MgPyA2IDogMCk7XG5cbiAgICAvLyBGcmllbmQgMSAobGVmdCkgJiBGcmllbmQgMiAocmlnaHQpXG4gICAgY29uc3QgZHJhd0ZyaWVuZCA9IChmeDogbnVtYmVyLCBzaGlydDogbnVtYmVyKSA9PiB7XG4gICAgICBnLmZpbGxTdHlsZShzaGlydCwgMSk7XG4gICAgICBnLmxpbmVTdHlsZSgyLCAweDI0MTUwYiwgMSk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdChmeCAtIDE4LCBncm91bmRZIC0gNzggLSBib2IsIDM2LCA0NiwgMTApO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdChmeCAtIDE4LCBncm91bmRZIC0gNzggLSBib2IsIDM2LCA0NiwgMTApO1xuICAgICAgZy5saW5lU3R5bGUoNiwgMHgzYjRkNmIsIDEpO1xuICAgICAgZy5saW5lQmV0d2VlbihmeCAtIDgsIGdyb3VuZFkgLSAzMiAtIGJvYiwgZnggLSAxMCwgZ3JvdW5kWSArIDIpO1xuICAgICAgZy5saW5lQmV0d2VlbihmeCArIDgsIGdyb3VuZFkgLSAzMiAtIGJvYiwgZnggKyAxMCwgZ3JvdW5kWSArIDIpO1xuICAgICAgZy5maWxsU3R5bGUoMHhmNWM4OWUsIDEpO1xuICAgICAgZy5saW5lU3R5bGUoMiwgMHgyNDE1MGIsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKGZ4LCBncm91bmRZIC0gOTggLSBib2IsIDE4KTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKGZ4LCBncm91bmRZIC0gOTggLSBib2IsIDE4KTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4MjQxNTBiLCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZShmeCAtIDUsIGdyb3VuZFkgLSAxMDAgLSBib2IsIDIuMik7XG4gICAgICBnLmZpbGxDaXJjbGUoZnggKyA1LCBncm91bmRZIC0gMTAwIC0gYm9iLCAyLjIpO1xuICAgIH07XG5cbiAgICBpZiAoaXNNaXN0YWtlICYmIHRoaXMud3JvbmdXb3JkID09PSAndGhlcmUnKSB7XG4gICAgICAvLyBHaWFudCB3b29kZW4gc2lnbnBvc3Qgd2Fsa2luZyB3aXRoIHRoZSBwaWNuaWMgYmFza2V0IVxuICAgICAgY29uc3Qgc3dheSA9IE1hdGguc2luKHQgKiAxNCkgKiA4O1xuICAgICAgZy5maWxsU3R5bGUoMHg4YzVhMzIsIDEpO1xuICAgICAgZy5saW5lU3R5bGUoMi41LCAweDI0MTUwYiwgMSk7XG4gICAgICBnLmZpbGxSZWN0KGN4IC0gOCArIHN3YXksIGdyb3VuZFkgLSAxMzQsIDE2LCAxMzYpO1xuICAgICAgZy5zdHJva2VSZWN0KGN4IC0gOCArIHN3YXksIGdyb3VuZFkgLSAxMzQsIDE2LCAxMzYpO1xuICAgICAgZy5maWxsU3R5bGUoMHhmMmQzOTQsIDEpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoY3ggLSA2NCArIHN3YXksIGdyb3VuZFkgLSAxMjIsIDEyOCwgMzAsIDYpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdChjeCAtIDY0ICsgc3dheSwgZ3JvdW5kWSAtIDEyMiwgMTI4LCAzMCwgNik7XG4gICAgfSBlbHNlIHtcbiAgICAgIGRyYXdGcmllbmQoY3ggLSA1OCwgMHhjOTQzMzgpO1xuICAgICAgZHJhd0ZyaWVuZChjeCArIDU4LCAweDM0Njg5Yyk7XG4gICAgfVxuXG4gICAgLy8gU2hhcmVkIHBpY25pYyBiYXNrZXQgaW4gdGhlIG1pZGRsZVxuICAgIGNvbnN0IGJhc2tldFkgPSBncm91bmRZIC0gNDYgLSBib2I7XG4gICAgZy5saW5lU3R5bGUoNCwgMHg3YTQ4MWUsIDEpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5hcmMoY3gsIGJhc2tldFksIDIyLCBNYXRoLlBJLCAwKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcbiAgICBnLmZpbGxTdHlsZSgweGQ5OWI1MiwgMSk7XG4gICAgZy5saW5lU3R5bGUoMi41LCAweDI0MTUwYiwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoY3ggLSAzMiwgYmFza2V0WSwgNjQsIDM0LCA4KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gMzIsIGJhc2tldFksIDY0LCAzNCwgOCk7XG4gICAgLy8gUmVkIGNoZWNrZXJlZCBjbG90aCBwZWVraW5nIG91dFxuICAgIGcuZmlsbFN0eWxlKDB4ZDk0MzM4LCAxKTtcbiAgICBnLmZpbGxSZWN0KGN4IC0gMjgsIGJhc2tldFkgLSAyLCA1NiwgOCk7XG5cbiAgICBpZiAoaXNNaXN0YWtlICYmIHRoaXMud3JvbmdXb3JkICE9PSAndGhlcmUnKSB7XG4gICAgICAvLyBDb21pY2FsIGZsb2F0aW5nIHRhZ3MgLyB0aW55IGNsb25lcyBwb3BwaW5nIG91dCBvZiB0aGUgYmFza2V0XG4gICAgICBjb25zdCBwb3AgPSBNYXRoLmFicyhNYXRoLnNpbih0ICogMTQpKSAqIDE0O1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmUxNGQsIDEpO1xuICAgICAgZy5saW5lU3R5bGUoMiwgMHgyNDE1MGIsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKGN4IC0gMTQsIGJhc2tldFkgLSAxOCAtIHBvcCwgMTIpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoY3ggLSAxNCwgYmFza2V0WSAtIDE4IC0gcG9wLCAxMik7XG4gICAgICBnLmZpbGxDaXJjbGUoY3ggKyAxNCwgYmFza2V0WSAtIDE4IC0gcG9wLCAxMik7XG4gICAgICBnLnN0cm9rZUNpcmNsZShjeCArIDE0LCBiYXNrZXRZIC0gMTggLSBwb3AsIDEyKTtcbiAgICB9XG4gIH1cblxuICAvLyA5LiBUT05HVUUgVFdJU1RFUiAjMjogVFdPIC8gVE8gLyBUT08gVFdJTlMgQVQgVEhFIFBBUktcbiAgcHJpdmF0ZSBkcmF3VHdpbnNQYXJrU2NlbmUoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIGl4OiBudW1iZXIsXG4gICAgaXk6IG51bWJlcixcbiAgICBpdzogbnVtYmVyLFxuICAgIGloOiBudW1iZXIsXG4gICAgY3g6IG51bWJlcixcbiAgICBncm91bmRZOiBudW1iZXIsXG4gICAgdDogbnVtYmVyLFxuICAgIGlzTWlzdGFrZTogYm9vbGVhbixcbiAgICBpc1N1Y2Nlc3M6IGJvb2xlYW4sXG4gICk6IHZvaWQge1xuICAgIGcuZmlsbFN0eWxlKDB4N2FjMjZiLCAxKTtcbiAgICBnLmZpbGxSZWN0KGl4LCBncm91bmRZLCBpdywgaXkgKyBpaCAtIGdyb3VuZFkpO1xuICAgIGcubGluZVN0eWxlKDIsIDB4MjQxNTBiLCAxKTtcbiAgICBnLmxpbmVCZXR3ZWVuKGl4LCBncm91bmRZLCBpeCArIGl3LCBncm91bmRZKTtcblxuICAgIC8vIFBhcmsgYXJjaHdheSBvbiByaWdodFxuICAgIGcubGluZVN0eWxlKDYsIDB4NGY3YTQ0LCAxKTtcbiAgICBnLmxpbmVCZXR3ZWVuKGl4ICsgaXcgLSA3NCwgZ3JvdW5kWSwgaXggKyBpdyAtIDc0LCBncm91bmRZIC0gODgpO1xuICAgIGcubGluZUJldHdlZW4oaXggKyBpdyAtIDIwLCBncm91bmRZLCBpeCArIGl3IC0gMjAsIGdyb3VuZFkgLSA4OCk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLmFyYyhpeCArIGl3IC0gNDcsIGdyb3VuZFkgLSA4OCwgMjcsIE1hdGguUEksIDApO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgY29uc3Qgd2FsayA9IE1hdGguYWJzKE1hdGguc2luKHQgKiA2KSkgKiA1ICsgKGlzU3VjY2VzcyA/IDYgOiAwKTtcblxuICAgIC8vIElkZW50aWNhbCBUd2luc1xuICAgIGNvbnN0IGRyYXdUd2luID0gKHR4OiBudW1iZXIpID0+IHtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZTg5YjNjLCAxKTtcbiAgICAgIGcubGluZVN0eWxlKDIsIDB4MjQxNTBiLCAxKTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KHR4IC0gMTQsIGdyb3VuZFkgLSA2NCAtIHdhbGssIDI4LCAzOCwgOCk7XG4gICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHR4IC0gMTQsIGdyb3VuZFkgLSA2NCAtIHdhbGssIDI4LCAzOCwgOCk7XG4gICAgICBnLmxpbmVTdHlsZSg1LCAweDNiNGQ2YiwgMSk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHR4IC0gNiwgZ3JvdW5kWSAtIDI2IC0gd2FsaywgdHggLSA4LCBncm91bmRZICsgMik7XG4gICAgICBnLmxpbmVCZXR3ZWVuKHR4ICsgNiwgZ3JvdW5kWSAtIDI2IC0gd2FsaywgdHggKyA4LCBncm91bmRZICsgMik7XG4gICAgICBnLmZpbGxTdHlsZSgweGY1Yzg5ZSwgMSk7XG4gICAgICBnLmxpbmVTdHlsZSgyLCAweDI0MTUwYiwgMSk7XG4gICAgICBnLmZpbGxDaXJjbGUodHgsIGdyb3VuZFkgLSA4MCAtIHdhbGssIDE1KTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKHR4LCBncm91bmRZIC0gODAgLSB3YWxrLCAxNSk7XG4gICAgfTtcbiAgICBkcmF3VHdpbihjeCAtIDU2KTtcbiAgICBkcmF3VHdpbihjeCAtIDE0KTtcblxuICAgIC8vIEN1dGUgc21hbGwgZG9nIHRyb3R0aW5nIGJlaGluZFxuICAgIGcuZmlsbFN0eWxlKDB4OGM1YTMyLCAxKTtcbiAgICBnLmxpbmVTdHlsZSgyLCAweDI0MTUwYiwgMSk7XG4gICAgZy5maWxsRWxsaXBzZShjeCAtIDEwNCwgZ3JvdW5kWSAtIDE4IC0gd2FsayAqIDAuNywgMzQsIDIwKTtcbiAgICBnLnN0cm9rZUVsbGlwc2UoY3ggLSAxMDQsIGdyb3VuZFkgLSAxOCAtIHdhbGsgKiAwLjcsIDM0LCAyMCk7XG4gICAgZy5maWxsQ2lyY2xlKGN4IC0gODgsIGdyb3VuZFkgLSAyOCAtIHdhbGsgKiAwLjcsIDExKTtcbiAgICBnLnN0cm9rZUNpcmNsZShjeCAtIDg4LCBncm91bmRZIC0gMjggLSB3YWxrICogMC43LCAxMSk7XG5cbiAgICBpZiAoaXNNaXN0YWtlKSB7XG4gICAgICBjb25zdCBib3VuY2UgPSBNYXRoLmFicyhNYXRoLnNpbih0ICogMTQpKSAqIDEyO1xuICAgICAgaWYgKHRoaXMud3JvbmdXb3JkID09PSAndG9vJykge1xuICAgICAgICAvLyBHaWFudCBzd2FybSBvZiBiYWxsb29ucyBsaWZ0aW5nIHRoZW0gdXAhXG4gICAgICAgIGNvbnN0IGNvbG9ycyA9IFsweGQ5NDMzOCwgMHgzYTg2YzgsIDB4ZmZkMjNmLCAweDdhYzc0ZiwgMHg5YzRkY2NdO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDU7IGkrKykge1xuICAgICAgICAgIGcuZmlsbFN0eWxlKGNvbG9yc1tpXSwgMSk7XG4gICAgICAgICAgZy5maWxsQ2lyY2xlKGN4IC0gNjAgKyBpICogMjQsIGdyb3VuZFkgLSAxMzQgLSBib3VuY2UgLSAoaSAlIDIpICogMTAsIDE2KTtcbiAgICAgICAgICBnLmxpbmVTdHlsZSgyLCAweDI0MTUwYiwgMSk7XG4gICAgICAgICAgZy5zdHJva2VDaXJjbGUoY3ggLSA2MCArIGkgKiAyNCwgZ3JvdW5kWSAtIDEzNCAtIGJvdW5jZSAtIChpICUgMikgKiAxMCwgMTYpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBHaWFudCB3b29kZW4gbnVtZXJhbCAvIHBvc3RhZ2UgYmxvY2sgYm9ua2luZyBkb3duXG4gICAgICAgIGcuZmlsbFN0eWxlKDB4ZmZlMTRkLCAxKTtcbiAgICAgICAgZy5saW5lU3R5bGUoMywgMHg4ZjFkMTQsIDEpO1xuICAgICAgICBnLmZpbGxSb3VuZGVkUmVjdChjeCAtIDI4LCBncm91bmRZIC0gMTM2IC0gYm91bmNlLCA2NCwgNTIsIDEwKTtcbiAgICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdChjeCAtIDI4LCBncm91bmRZIC0gMTM2IC0gYm91bmNlLCA2NCwgNTIsIDEwKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyAxMC4gR1JBTkQgRklOQUxFOiBUSEVZJ1JFIC8gVEhFSVIgLyBUSEVSRSBTQUlMT1JTXG4gIHByaXZhdGUgZHJhd1NhaWxvcnNTY2VuZShcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgaXg6IG51bWJlcixcbiAgICBpeTogbnVtYmVyLFxuICAgIGl3OiBudW1iZXIsXG4gICAgaWg6IG51bWJlcixcbiAgICBjeDogbnVtYmVyLFxuICAgIGdyb3VuZFk6IG51bWJlcixcbiAgICB0OiBudW1iZXIsXG4gICAgaXNNaXN0YWtlOiBib29sZWFuLFxuICAgIGlzU3VjY2VzczogYm9vbGVhbixcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgYm9iID0gTWF0aC5zaW4odCAqIDMuOCkgKiA1ICsgKGlzU3VjY2VzcyA/IDYgOiAwKTtcblxuICAgIC8vIERpc3RhbnQgaXNsYW5kIG9uIHRoZSByaWdodCB3aXRoIGEgYnJpZ2h0IHJlZCBYIChcIm92ZXIgdGhlcmUhXCIpXG4gICAgZy5maWxsU3R5bGUoMHhlYmNmODIsIDEpO1xuICAgIGcubGluZVN0eWxlKDIsIDB4MjQxNTBiLCAxKTtcbiAgICBnLmZpbGxFbGxpcHNlKGl4ICsgaXcgLSA1NCwgZ3JvdW5kWSAtIDQsIDg4LCAzNik7XG4gICAgZy5zdHJva2VFbGxpcHNlKGl4ICsgaXcgLSA1NCwgZ3JvdW5kWSAtIDQsIDg4LCAzNik7XG4gICAgLy8gUGFsbSB0cmVlXG4gICAgZy5saW5lU3R5bGUoNSwgMHg3YTQ4MWUsIDEpO1xuICAgIGcubGluZUJldHdlZW4oaXggKyBpdyAtIDU4LCBncm91bmRZIC0gMTQsIGl4ICsgaXcgLSA0OCwgZ3JvdW5kWSAtIDY0KTtcbiAgICBnLmZpbGxTdHlsZSgweDRlYWQ1YiwgMSk7XG4gICAgZy5maWxsRWxsaXBzZShpeCArIGl3IC0gNjIsIGdyb3VuZFkgLSA2NCwgMzAsIDExKTtcbiAgICBnLmZpbGxFbGxpcHNlKGl4ICsgaXcgLSAzNiwgZ3JvdW5kWSAtIDYyLCAzMCwgMTEpO1xuICAgIC8vIFJlZCBYIG1hcmtlclxuICAgIGcubGluZVN0eWxlKDQsIDB4YzkzYjMyLCAxKTtcbiAgICBnLmxpbmVCZXR3ZWVuKGl4ICsgaXcgLSA3NCwgZ3JvdW5kWSAtIDE2LCBpeCArIGl3IC0gNjIsIGdyb3VuZFkgLSA0KTtcbiAgICBnLmxpbmVCZXR3ZWVuKGl4ICsgaXcgLSA2MiwgZ3JvdW5kWSAtIDE2LCBpeCArIGl3IC0gNzQsIGdyb3VuZFkgLSA0KTtcblxuICAgIC8vIFJlZCBzYWlsYm9hdCBvbiB0aGUgbGVmdCB3aXRoIHR3byB3YXZpbmcgc2FpbG9yc1xuICAgIGNvbnN0IGJ4ID0gY3ggLSA0NDtcbiAgICBjb25zdCBieSA9IGdyb3VuZFkgLSAxNCArIGJvYjtcbiAgICBnLmxpbmVTdHlsZSg0LCAweDVjM2MxNCwgMSk7XG4gICAgZy5saW5lQmV0d2VlbihieCwgYnkgLSAxNiwgYngsIGJ5IC0gODgpO1xuICAgIGcuZmlsbFN0eWxlKDB4ZmZmOWU2LCAxKTtcbiAgICBnLmxpbmVTdHlsZSgyLCAweDI0MTUwYiwgMSk7XG4gICAgZy5maWxsVHJpYW5nbGUoYnggKyAyLCBieSAtIDg2LCBieCArIDQ2LCBieSAtIDI2LCBieCArIDIsIGJ5IC0gMjYpO1xuICAgIGcuc3Ryb2tlVHJpYW5nbGUoYnggKyAyLCBieSAtIDg2LCBieCArIDQ2LCBieSAtIDI2LCBieCArIDIsIGJ5IC0gMjYpO1xuXG4gICAgLy8gVHdvIHNhaWxvcnNcbiAgICBmb3IgKGNvbnN0IHN4IG9mIFtieCAtIDIyLCBieCArIDEyXSkge1xuICAgICAgZy5maWxsU3R5bGUoMHhmNWM4OWUsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKHN4LCBieSAtIDMyLCAxMCk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShzeCwgYnkgLSAzMiwgMTApO1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICAgICAgZy5maWxsUmVjdChzeCAtIDksIGJ5IC0gNDQsIDE4LCA2KTtcbiAgICB9XG5cbiAgICAvLyBSZWQgaHVsbFxuICAgIGcuZmlsbFN0eWxlKDB4YzkzYjMyLCAxKTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKGJ4IC0gNDgsIGJ5IC0gMTgpO1xuICAgIGcubGluZVRvKGJ4ICsgNDgsIGJ5IC0gMTgpO1xuICAgIGcubGluZVRvKGJ4ICsgMzQsIGJ5ICsgOCk7XG4gICAgZy5saW5lVG8oYnggLSAzNiwgYnkgKyA4KTtcbiAgICBnLmNsb3NlUGF0aCgpO1xuICAgIGcuZmlsbFBhdGgoKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIGlmIChpc01pc3Rha2UpIHtcbiAgICAgIC8vIFNwaW5uaW5nIGNvbmZ1c2lvbiB3aGlybHBvb2wgJiBnaWFudCBhcnJvdyBzaWduIGluIHRoZSBib2F0IVxuICAgICAgY29uc3Qgc3BpbiA9IE1hdGguc2luKHQgKiAxOCkgKiAxMDtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZjJkMzk0LCAxKTtcbiAgICAgIGcubGluZVN0eWxlKDIuNSwgMHg4ZjFkMTQsIDEpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoYnggLSA0NCArIHNwaW4sIGJ5IC0gNzIsIDg4LCAyNiwgNik7XG4gICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGJ4IC0gNDQgKyBzcGluLCBieSAtIDcyLCA4OCwgMjYsIDYpO1xuICAgIH1cblxuICAgIC8vIE9jZWFuIHdhdmVzXG4gICAgZy5maWxsU3R5bGUoMHgyZDg4YzQsIDEpO1xuICAgIGcuZmlsbFJlY3QoaXgsIGdyb3VuZFkgLSAyLCBpdywgaXkgKyBpaCAtIChncm91bmRZIC0gMikpO1xuICAgIGcuZmlsbFN0eWxlKDB4NGVhOGUwLCAxKTtcbiAgICBmb3IgKGxldCB3ID0gMDsgdyA8IDg7IHcrKykge1xuICAgICAgY29uc3Qgd3ggPSBpeCArICgodyAqIDU0ICsgdCAqIDI2KSAlIChpdyArIDQwKSkgLSAyMDtcbiAgICAgIGcuZmlsbEVsbGlwc2Uod3gsIGdyb3VuZFkgKyA0LCA1NCwgMTYpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IERpc3BhdGNoQ29uZmlnIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQ0FCTEVfUEFMRVRURSA9IHtcbiAgY3JpbXNvbjogeyBoZXg6ICcjYzk0MzM4JywgbnVtOiAweGM5NDMzOCB9LFxuICBjb2JhbHQ6IHsgaGV4OiAnIzM0Njg5YycsIG51bTogMHgzNDY4OWMgfSxcbiAgZW1lcmFsZDogeyBoZXg6ICcjMmY4MjViJywgbnVtOiAweDJmODI1YiB9LFxuICBvY2hyZTogeyBoZXg6ICcjYzk4ODI0JywgbnVtOiAweGM5ODgyNCB9LFxuICBwbHVtOiB7IGhleDogJyM3ZjQ0ODUnLCBudW06IDB4N2Y0NDg1IH0sXG59O1xuXG5leHBvcnQgY29uc3QgRElTUEFUQ0hFUzogRGlzcGF0Y2hDb25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAnYmFyZV9mZWV0JyxcbiAgICBjb2RlOiAnRElTUEFUQ0ggIzAxJyxcbiAgICBzZW5kZXI6ICdSQU5HRVIgQkFSTkFCWScsXG4gICAgaXNUb25ndWVUd2lzdGVyOiBmYWxzZSxcbiAgICBjcmFja2xlRW5hYmxlZDogZmFsc2UsXG4gICAgY29taWNJZDogJ2JhcmVfZmVldCcsXG4gICAgc2VnbWVudHM6IFtcbiAgICAgIHsgdHlwZTogJ3RleHQnLCB0ZXh0OiAnVGhlIGhpa2VyIHdhbGtlZCB3aXRoICcgfSxcbiAgICAgIHsgdHlwZTogJ2JsYW5rJywgYmxhbmtJbmRleDogMCwgYW5zd2VyOiAnYmFyZScgfSxcbiAgICAgIHsgdHlwZTogJ3RleHQnLCB0ZXh0OiAnIGZlZXQgb24gdGhlIHRyYWlsLicgfSxcbiAgICBdLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHsgaWQ6ICdjMScsIHdvcmQ6ICdiYXJlJywgY29sb3I6IENBQkxFX1BBTEVUVEUuY29iYWx0Lm51bSwgY29sb3JIZXg6IENBQkxFX1BBTEVUVEUuY29iYWx0LmhleCB9LFxuICAgICAgeyBpZDogJ2MyJywgd29yZDogJ2JlYXInLCBjb2xvcjogQ0FCTEVfUEFMRVRURS5jcmltc29uLm51bSwgY29sb3JIZXg6IENBQkxFX1BBTEVUVEUuY3JpbXNvbi5oZXggfSxcbiAgICBdLFxuICAgIHdyb25nR2Fnczoge1xuICAgICAgYmVhcjoge1xuICAgICAgICBoZWFkbGluZTogJ0JFQVIgRkVFVD8hJyxcbiAgICAgICAgc3VibGluZTogJ0dSUlIhIFRob3NlIGZ1enp5IHBhd3Mgd2lsbCBub3QgZml0IGluIGJvb3RzIScsXG4gICAgICAgIHNmeDogJ2JvaW5nJyxcbiAgICAgIH0sXG4gICAgfSxcbiAgICBoaW50OiAnSGludDogXCJiYXJlXCIgbWVhbnMgdW5jb3ZlcmVkOyBcImJlYXJcIiBpcyB0aGUgZnVycnkgZm9yZXN0IGFuaW1hbC4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdmbG93ZXJfcG90JyxcbiAgICBjb2RlOiAnRElTUEFUQ0ggIzAyJyxcbiAgICBzZW5kZXI6ICdHQVJERU5FUiBNQVlBJyxcbiAgICBpc1Rvbmd1ZVR3aXN0ZXI6IGZhbHNlLFxuICAgIGNyYWNrbGVFbmFibGVkOiBmYWxzZSxcbiAgICBjb21pY0lkOiAnZmxvd2VyX3BvdCcsXG4gICAgc2VnbWVudHM6IFtcbiAgICAgIHsgdHlwZTogJ3RleHQnLCB0ZXh0OiAnTWF5YSB3YXRlcmVkIHRoZSBicmlnaHQgJyB9LFxuICAgICAgeyB0eXBlOiAnYmxhbmsnLCBibGFua0luZGV4OiAwLCBhbnN3ZXI6ICdmbG93ZXInIH0sXG4gICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJyBpbiB0aGUgcG90LicgfSxcbiAgICBdLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHsgaWQ6ICdjMScsIHdvcmQ6ICdmbG91cicsIGNvbG9yOiBDQUJMRV9QQUxFVFRFLm9jaHJlLm51bSwgY29sb3JIZXg6IENBQkxFX1BBTEVUVEUub2NocmUuaGV4IH0sXG4gICAgICB7IGlkOiAnYzInLCB3b3JkOiAnZmxvd2VyJywgY29sb3I6IENBQkxFX1BBTEVUVEUuZW1lcmFsZC5udW0sIGNvbG9ySGV4OiBDQUJMRV9QQUxFVFRFLmVtZXJhbGQuaGV4IH0sXG4gICAgXSxcbiAgICB3cm9uZ0dhZ3M6IHtcbiAgICAgIGZsb3VyOiB7XG4gICAgICAgIGhlYWRsaW5lOiAnRkxPVVIgUE9UPyEnLFxuICAgICAgICBzdWJsaW5lOiAnUE9PRiEgQSBiYWtlclxcJ3Mgc2FjayBvZiBkb3VnaCBwb3dkZXIgZXJ1cHRlZCEnLFxuICAgICAgICBzZng6ICdib2luZycsXG4gICAgICB9LFxuICAgIH0sXG4gICAgaGludDogJ0hpbnQ6IFwiZmxvd2VyXCIgZ3Jvd3MgaW4gYSBnYXJkZW47IFwiZmxvdXJcIiBpcyB1c2VkIGZvciBiYWtpbmcuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYnJhdmVfa25pZ2h0JyxcbiAgICBjb2RlOiAnRElTUEFUQ0ggIzAzJyxcbiAgICBzZW5kZXI6ICdST1lBTCBIRVJBTEQnLFxuICAgIGlzVG9uZ3VlVHdpc3RlcjogZmFsc2UsXG4gICAgY3JhY2tsZUVuYWJsZWQ6IGZhbHNlLFxuICAgIGNvbWljSWQ6ICdicmF2ZV9rbmlnaHQnLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJ1RoZSBicmF2ZSAnIH0sXG4gICAgICB7IHR5cGU6ICdibGFuaycsIGJsYW5rSW5kZXg6IDAsIGFuc3dlcjogJ2tuaWdodCcgfSxcbiAgICAgIHsgdHlwZTogJ3RleHQnLCB0ZXh0OiAnIHJvZGUgYSB3aGl0ZSBob3JzZS4nIH0sXG4gICAgXSxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7IGlkOiAnYzEnLCB3b3JkOiAnbmlnaHQnLCBjb2xvcjogQ0FCTEVfUEFMRVRURS5wbHVtLm51bSwgY29sb3JIZXg6IENBQkxFX1BBTEVUVEUucGx1bS5oZXggfSxcbiAgICAgIHsgaWQ6ICdjMicsIHdvcmQ6ICdrbmlnaHQnLCBjb2xvcjogQ0FCTEVfUEFMRVRURS5jb2JhbHQubnVtLCBjb2xvckhleDogQ0FCTEVfUEFMRVRURS5jb2JhbHQuaGV4IH0sXG4gICAgXSxcbiAgICB3cm9uZ0dhZ3M6IHtcbiAgICAgIG5pZ2h0OiB7XG4gICAgICAgIGhlYWRsaW5lOiAnU0xFRVBZIE5JR0hUPyEnLFxuICAgICAgICBzdWJsaW5lOiAnWlpaLi4uIFRoZSBzdGFycnkgbW9vbiBpcyBzbm9yaW5nIGluIHRoZSBzYWRkbGUhJyxcbiAgICAgICAgc2Z4OiAnYnV6eicsXG4gICAgICB9LFxuICAgIH0sXG4gICAgaGludDogJ0hpbnQ6IFwia25pZ2h0XCIgaXMgYW4gYXJtb3JlZCBoZXJvOyBcIm5pZ2h0XCIgaXMgd2hlbiB0aGUgc3RhcnMgY29tZSBvdXQuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncHVwcHlfdGFpbCcsXG4gICAgY29kZTogJ0RJU1BBVENIICMwNCcsXG4gICAgc2VuZGVyOiAnS0VOTkVMIENMVUInLFxuICAgIGlzVG9uZ3VlVHdpc3RlcjogZmFsc2UsXG4gICAgY3JhY2tsZUVuYWJsZWQ6IHRydWUsXG4gICAgY29taWNJZDogJ3B1cHB5X3RhaWwnLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJ1RoZSBoYXBweSBwdXBweSB3YWdnZWQgaXRzIGZsdWZmeSAnIH0sXG4gICAgICB7IHR5cGU6ICdibGFuaycsIGJsYW5rSW5kZXg6IDAsIGFuc3dlcjogJ3RhaWwnIH0sXG4gICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJy4nIH0sXG4gICAgXSxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7IGlkOiAnYzEnLCB3b3JkOiAndGFpbCcsIGNvbG9yOiBDQUJMRV9QQUxFVFRFLm9jaHJlLm51bSwgY29sb3JIZXg6IENBQkxFX1BBTEVUVEUub2NocmUuaGV4IH0sXG4gICAgICB7IGlkOiAnYzInLCB3b3JkOiAndGFsZScsIGNvbG9yOiBDQUJMRV9QQUxFVFRFLmNyaW1zb24ubnVtLCBjb2xvckhleDogQ0FCTEVfUEFMRVRURS5jcmltc29uLmhleCB9LFxuICAgIF0sXG4gICAgd3JvbmdHYWdzOiB7XG4gICAgICB0YWxlOiB7XG4gICAgICAgIGhlYWRsaW5lOiAnRkFJUlkgVEFMRT8hJyxcbiAgICAgICAgc3VibGluZTogJ0ZMQVAhIEEgc3Rvcnlib29rIGlzIHdhZ2dpbmcgYmVoaW5kIHRoZSBwdXAhJyxcbiAgICAgICAgc2Z4OiAnYm9pbmcnLFxuICAgICAgfSxcbiAgICB9LFxuICAgIGhpbnQ6ICdIaW50OiBcInRhaWxcIiBpcyBwYXJ0IG9mIGFuIGFuaW1hbDsgXCJ0YWxlXCIgaXMgYSBzdG9yeS4nLFxuICB9LFxuICB7XG4gICAgaWQ6ICdsdW5jaF9wZWFyJyxcbiAgICBjb2RlOiAnRElTUEFUQ0ggIzA1JyxcbiAgICBzZW5kZXI6ICdDQUZFVEVSSUEgQ0hFRicsXG4gICAgaXNUb25ndWVUd2lzdGVyOiBmYWxzZSxcbiAgICBjcmFja2xlRW5hYmxlZDogdHJ1ZSxcbiAgICBjb21pY0lkOiAnbHVuY2hfcGVhcicsXG4gICAgc2VnbWVudHM6IFtcbiAgICAgIHsgdHlwZTogJ3RleHQnLCB0ZXh0OiAnTGVvIHBhY2tlZCBhIGp1aWN5IGdyZWVuICcgfSxcbiAgICAgIHsgdHlwZTogJ2JsYW5rJywgYmxhbmtJbmRleDogMCwgYW5zd2VyOiAncGVhcicgfSxcbiAgICAgIHsgdHlwZTogJ3RleHQnLCB0ZXh0OiAnIGZvciBsdW5jaC4nIH0sXG4gICAgXSxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7IGlkOiAnYzEnLCB3b3JkOiAncGFpcicsIGNvbG9yOiBDQUJMRV9QQUxFVFRFLmNyaW1zb24ubnVtLCBjb2xvckhleDogQ0FCTEVfUEFMRVRURS5jcmltc29uLmhleCB9LFxuICAgICAgeyBpZDogJ2MyJywgd29yZDogJ3BlYXInLCBjb2xvcjogQ0FCTEVfUEFMRVRURS5lbWVyYWxkLm51bSwgY29sb3JIZXg6IENBQkxFX1BBTEVUVEUuZW1lcmFsZC5oZXggfSxcbiAgICBdLFxuICAgIHdyb25nR2Fnczoge1xuICAgICAgcGFpcjoge1xuICAgICAgICBoZWFkbGluZTogJ1NIT0UgTFVOQ0g/IScsXG4gICAgICAgIHN1YmxpbmU6ICdTUVVFQUshIEEgcGFpciBvZiBzbmVha2VycyB3aWxsIG5vdCB0YXN0ZSBzd2VldCEnLFxuICAgICAgICBzZng6ICdib2luZycsXG4gICAgICB9LFxuICAgIH0sXG4gICAgaGludDogJ0hpbnQ6IFwicGVhclwiIGlzIGEgc3dlZXQgZnJ1aXQ7IFwicGFpclwiIG1lYW5zIHR3byBtYXRjaGluZyB0aGluZ3MuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnYmx1ZV9zZWEnLFxuICAgIGNvZGU6ICdESVNQQVRDSCAjMDYnLFxuICAgIHNlbmRlcjogJ0NBUFRBSU4gRklOTicsXG4gICAgaXNUb25ndWVUd2lzdGVyOiBmYWxzZSxcbiAgICBjcmFja2xlRW5hYmxlZDogdHJ1ZSxcbiAgICBjb21pY0lkOiAnYmx1ZV9zZWEnLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJ1RoZSBzYWlsYm9hdCBkcmlmdGVkIGFjcm9zcyB0aGUgYmx1ZSAnIH0sXG4gICAgICB7IHR5cGU6ICdibGFuaycsIGJsYW5rSW5kZXg6IDAsIGFuc3dlcjogJ3NlYScgfSxcbiAgICAgIHsgdHlwZTogJ3RleHQnLCB0ZXh0OiAnLicgfSxcbiAgICBdLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHsgaWQ6ICdjMScsIHdvcmQ6ICdzZWUnLCBjb2xvcjogQ0FCTEVfUEFMRVRURS5wbHVtLm51bSwgY29sb3JIZXg6IENBQkxFX1BBTEVUVEUucGx1bS5oZXggfSxcbiAgICAgIHsgaWQ6ICdjMicsIHdvcmQ6ICdzZWEnLCBjb2xvcjogQ0FCTEVfUEFMRVRURS5jb2JhbHQubnVtLCBjb2xvckhleDogQ0FCTEVfUEFMRVRURS5jb2JhbHQuaGV4IH0sXG4gICAgXSxcbiAgICB3cm9uZ0dhZ3M6IHtcbiAgICAgIHNlZToge1xuICAgICAgICBoZWFkbGluZTogJ0dJQU5UIEVZRVM/IScsXG4gICAgICAgIHN1YmxpbmU6ICdCTElOSyEgR2lhbnQgZXllYmFsbHMgYXJlIHN0YXJpbmcgdXAgYXQgdGhlIGh1bGwhJyxcbiAgICAgICAgc2Z4OiAnYnV6eicsXG4gICAgICB9LFxuICAgIH0sXG4gICAgaGludDogJ0hpbnQ6IFwic2VhXCIgaXMgdGhlIG9jZWFuOyBcInNlZVwiIG1lYW5zIHRvIGxvb2sgd2l0aCB5b3VyIGV5ZXMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnd3JpdGVfY2FyZCcsXG4gICAgY29kZTogJ0RJU1BBVENIICMwNycsXG4gICAgc2VuZGVyOiAnUE9TVE1BU1RFUiBET1QnLFxuICAgIGlzVG9uZ3VlVHdpc3RlcjogZmFsc2UsXG4gICAgY3JhY2tsZUVuYWJsZWQ6IHRydWUsXG4gICAgY29taWNJZDogJ3dyaXRlX2NhcmQnLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJ1BsZWFzZSAnIH0sXG4gICAgICB7IHR5cGU6ICdibGFuaycsIGJsYW5rSW5kZXg6IDAsIGFuc3dlcjogJ3dyaXRlJyB9LFxuICAgICAgeyB0eXBlOiAndGV4dCcsIHRleHQ6ICcgeW91ciBuYW1lIG9uIHRoZSBjYXJkLicgfSxcbiAgICBdLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHsgaWQ6ICdjMScsIHdvcmQ6ICdyaWdodCcsIGNvbG9yOiBDQUJMRV9QQUxFVFRFLmVtZXJhbGQubnVtLCBjb2xvckhleDogQ0FCTEVfUEFMRVRURS5lbWVyYWxkLmhleCB9LFxuICAgICAgeyBpZDogJ2MyJywgd29yZDogJ3dyaXRlJywgY29sb3I6IENBQkxFX1BBTEVUVEUuY29iYWx0Lm51bSwgY29sb3JIZXg6IENBQkxFX1BBTEVUVEUuY29iYWx0LmhleCB9LFxuICAgIF0sXG4gICAgd3JvbmdHYWdzOiB7XG4gICAgICByaWdodDoge1xuICAgICAgICBoZWFkbGluZTogJ1RVUk4gUklHSFQ/IScsXG4gICAgICAgIHN1YmxpbmU6ICdDTEFORyEgQSBnaWFudCB0cmFmZmljIGFycm93IHNsYW1tZWQgb250byB0aGUgY2FyZCEnLFxuICAgICAgICBzZng6ICdib2luZycsXG4gICAgICB9LFxuICAgIH0sXG4gICAgaGludDogJ0hpbnQ6IFwid3JpdGVcIiBtZWFucyBwdXR0aW5nIHdvcmRzIG9uIHBhcGVyOyBcInJpZ2h0XCIgaXMgYSBkaXJlY3Rpb24uJyxcbiAgfSxcbiAge1xuICAgIGlkOiAncGljbmljX3RoZWlyJyxcbiAgICBjb2RlOiAnRElTUEFUQ0ggIzA4JyxcbiAgICBzZW5kZXI6ICdQQVJLUyBPRkZJQ0UnLFxuICAgIGlzVG9uZ3VlVHdpc3RlcjogdHJ1ZSxcbiAgICBjcmFja2xlRW5hYmxlZDogdHJ1ZSxcbiAgICBjb21pY0lkOiAncGljbmljX3RoZWlyJyxcbiAgICBzZWdtZW50czogW1xuICAgICAgeyB0eXBlOiAnYmxhbmsnLCBibGFua0luZGV4OiAwLCBhbnN3ZXI6IFwiVGhleSdyZVwiIH0sXG4gICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJyBicmluZ2luZyAnIH0sXG4gICAgICB7IHR5cGU6ICdibGFuaycsIGJsYW5rSW5kZXg6IDEsIGFuc3dlcjogJ3RoZWlyJyB9LFxuICAgICAgeyB0eXBlOiAndGV4dCcsIHRleHQ6ICcgcGljbmljIGJhc2tldCEnIH0sXG4gICAgXSxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7IGlkOiAnYzEnLCB3b3JkOiAndGhlaXInLCBjb2xvcjogQ0FCTEVfUEFMRVRURS5vY2hyZS5udW0sIGNvbG9ySGV4OiBDQUJMRV9QQUxFVFRFLm9jaHJlLmhleCB9LFxuICAgICAgeyBpZDogJ2MyJywgd29yZDogJ3RoZXJlJywgY29sb3I6IENBQkxFX1BBTEVUVEUuY3JpbXNvbi5udW0sIGNvbG9ySGV4OiBDQUJMRV9QQUxFVFRFLmNyaW1zb24uaGV4IH0sXG4gICAgICB7IGlkOiAnYzMnLCB3b3JkOiBcIlRoZXkncmVcIiwgY29sb3I6IENBQkxFX1BBTEVUVEUuY29iYWx0Lm51bSwgY29sb3JIZXg6IENBQkxFX1BBTEVUVEUuY29iYWx0LmhleCB9LFxuICAgIF0sXG4gICAgd3JvbmdHYWdzOiB7XG4gICAgICB0aGVyZToge1xuICAgICAgICBoZWFkbGluZTogJ09WRVIgVEhFUkU/IScsXG4gICAgICAgIHN1YmxpbmU6ICdBIGdpYW50IHdvb2RlbiBzaWducG9zdCBpcyB0cnlpbmcgdG8gY2FycnkgbHVuY2ghJyxcbiAgICAgICAgc2Z4OiAnYm9pbmcnLFxuICAgICAgfSxcbiAgICAgIHRoZWlyOiB7XG4gICAgICAgIGhlYWRsaW5lOiAnVEFOR0xFRCBUQUdTPyEnLFxuICAgICAgICBzdWJsaW5lOiAnXCJUaGVpclwiIHNob3dzIG93bmVyc2hpcCBcdTIwMTQgaXQgY2Fubm90IHN0YXJ0IFwiVGhleSBhcmVcIiEnLFxuICAgICAgICBzZng6ICdidXp6JyxcbiAgICAgIH0sXG4gICAgICBcIlRoZXkncmVcIjoge1xuICAgICAgICBoZWFkbGluZTogJ1dITyBJUyBJTlNJREU/IScsXG4gICAgICAgIHN1YmxpbmU6ICdcIlRoZXlcXCdyZVwiIG1lYW5zIFwidGhleSBhcmVcIiBcdTIwMTQgdGlueSB0d2lucyBwb3BwZWQgb3V0IScsXG4gICAgICAgIHNmeDogJ2JvaW5nJyxcbiAgICAgIH0sXG4gICAgfSxcbiAgICBoaW50OiAnSGludDogXCJUaGV5XFwncmVcIiA9IHRoZXkgYXJlOyBcInRoZWlyXCIgPSBiZWxvbmdzIHRvIHRoZW07IFwidGhlcmVcIiA9IGEgcGxhY2UuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAndHdpbnNfcGFyaycsXG4gICAgY29kZTogJ0RJU1BBVENIICMwOScsXG4gICAgc2VuZGVyOiAnVE9XTiBHQVpFVFRFJyxcbiAgICBpc1Rvbmd1ZVR3aXN0ZXI6IHRydWUsXG4gICAgY3JhY2tsZUVuYWJsZWQ6IHRydWUsXG4gICAgY29taWNJZDogJ3R3aW5zX3BhcmsnLFxuICAgIHNlZ21lbnRzOiBbXG4gICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJ1RoZSAnIH0sXG4gICAgICB7IHR5cGU6ICdibGFuaycsIGJsYW5rSW5kZXg6IDAsIGFuc3dlcjogJ3R3bycgfSxcbiAgICAgIHsgdHlwZTogJ3RleHQnLCB0ZXh0OiAnIHR3aW5zIHdhbGtlZCAnIH0sXG4gICAgICB7IHR5cGU6ICdibGFuaycsIGJsYW5rSW5kZXg6IDEsIGFuc3dlcjogJ3RvJyB9LFxuICAgICAgeyB0eXBlOiAndGV4dCcsIHRleHQ6ICcgdGhlIHBhcmssIGFuZCB0aGUgcHVwIGNhbWUgJyB9LFxuICAgICAgeyB0eXBlOiAnYmxhbmsnLCBibGFua0luZGV4OiAyLCBhbnN3ZXI6ICd0b28nIH0sXG4gICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJyEnIH0sXG4gICAgXSxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7IGlkOiAnYzEnLCB3b3JkOiAndG8nLCBjb2xvcjogQ0FCTEVfUEFMRVRURS5jb2JhbHQubnVtLCBjb2xvckhleDogQ0FCTEVfUEFMRVRURS5jb2JhbHQuaGV4IH0sXG4gICAgICB7IGlkOiAnYzInLCB3b3JkOiAndG9vJywgY29sb3I6IENBQkxFX1BBTEVUVEUucGx1bS5udW0sIGNvbG9ySGV4OiBDQUJMRV9QQUxFVFRFLnBsdW0uaGV4IH0sXG4gICAgICB7IGlkOiAnYzMnLCB3b3JkOiAndHdvJywgY29sb3I6IENBQkxFX1BBTEVUVEUuZW1lcmFsZC5udW0sIGNvbG9ySGV4OiBDQUJMRV9QQUxFVFRFLmVtZXJhbGQuaGV4IH0sXG4gICAgXSxcbiAgICB3cm9uZ0dhZ3M6IHtcbiAgICAgIHR3bzoge1xuICAgICAgICBoZWFkbGluZTogJ0dJQU5UIE5VTUJFUiAyPyEnLFxuICAgICAgICBzdWJsaW5lOiAnQk9OSyEgQSBnaWFudCB3b29kZW4gbnVtZXJhbCBcIjJcIiBkcm9wcGVkIGZyb20gdGhlIHNreSEnLFxuICAgICAgICBzZng6ICdib2luZycsXG4gICAgICB9LFxuICAgICAgdG9vOiB7XG4gICAgICAgIGhlYWRsaW5lOiAnVE9PIE1BTlkgQkFMTE9PTlM/IScsXG4gICAgICAgIHN1YmxpbmU6ICdXSE9PU0ghIFdheSB0b28gbWFueSBiYWxsb29ucyBsaWZ0ZWQgdGhlbSB1cCEnLFxuICAgICAgICBzZng6ICdib2luZycsXG4gICAgICB9LFxuICAgICAgdG86IHtcbiAgICAgICAgaGVhZGxpbmU6ICdQT1NUQUdFIFNUQU1QPyEnLFxuICAgICAgICBzdWJsaW5lOiAnU0xBUCEgQSBcIlRPOlwiIHNoaXBwaW5nIGxhYmVsIHN0dWNrIHJpZ2h0IG9uIHRoZSBwdXAhJyxcbiAgICAgICAgc2Z4OiAnYnV6eicsXG4gICAgICB9LFxuICAgIH0sXG4gICAgaGludDogJ0hpbnQ6IFwidHdvXCIgPSBudW1iZXIgMjsgXCJ0b1wiID0gZGlyZWN0aW9uOyBcInRvb1wiID0gYWxzbyAvIGFzIHdlbGwuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnc2FpbG9yc190aGVyZScsXG4gICAgY29kZTogJ0RJU1BBVENIICMxMCcsXG4gICAgc2VuZGVyOiAnSEFSQk9SIE1BU1RFUicsXG4gICAgaXNUb25ndWVUd2lzdGVyOiB0cnVlLFxuICAgIGNyYWNrbGVFbmFibGVkOiB0cnVlLFxuICAgIGNvbWljSWQ6ICdzYWlsb3JzX3RoZXJlJyxcbiAgICBzZWdtZW50czogW1xuICAgICAgeyB0eXBlOiAnYmxhbmsnLCBibGFua0luZGV4OiAwLCBhbnN3ZXI6IFwiVGhleSdyZVwiIH0sXG4gICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJyBzYWlsaW5nICcgfSxcbiAgICAgIHsgdHlwZTogJ2JsYW5rJywgYmxhbmtJbmRleDogMSwgYW5zd2VyOiAndGhlaXInIH0sXG4gICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJyByZWQgYm9hdCByaWdodCBvdmVyICcgfSxcbiAgICAgIHsgdHlwZTogJ2JsYW5rJywgYmxhbmtJbmRleDogMiwgYW5zd2VyOiAndGhlcmUnIH0sXG4gICAgICB7IHR5cGU6ICd0ZXh0JywgdGV4dDogJyEnIH0sXG4gICAgXSxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7IGlkOiAnYzEnLCB3b3JkOiAndGhlcmUnLCBjb2xvcjogQ0FCTEVfUEFMRVRURS5jcmltc29uLm51bSwgY29sb3JIZXg6IENBQkxFX1BBTEVUVEUuY3JpbXNvbi5oZXggfSxcbiAgICAgIHsgaWQ6ICdjMicsIHdvcmQ6IFwiVGhleSdyZVwiLCBjb2xvcjogQ0FCTEVfUEFMRVRURS5jb2JhbHQubnVtLCBjb2xvckhleDogQ0FCTEVfUEFMRVRURS5jb2JhbHQuaGV4IH0sXG4gICAgICB7IGlkOiAnYzMnLCB3b3JkOiAndGhlaXInLCBjb2xvcjogQ0FCTEVfUEFMRVRURS5vY2hyZS5udW0sIGNvbG9ySGV4OiBDQUJMRV9QQUxFVFRFLm9jaHJlLmhleCB9LFxuICAgIF0sXG4gICAgd3JvbmdHYWdzOiB7XG4gICAgICB0aGVyZToge1xuICAgICAgICBoZWFkbGluZTogJ0xPU1QgU0lHTlBPU1Q/IScsXG4gICAgICAgIHN1YmxpbmU6ICdBIGdpYW50IGFycm93IHNpZ24gZ3JhYmJlZCB0aGUgb2FycyBhbmQgc3B1biBpbiBjaXJjbGVzIScsXG4gICAgICAgIHNmeDogJ2JvaW5nJyxcbiAgICAgIH0sXG4gICAgICB0aGVpcjoge1xuICAgICAgICBoZWFkbGluZTogJ09XTkVSU0hJUCBNSVgtVVAhJyxcbiAgICAgICAgc3VibGluZTogJ0EgZmxvYXRpbmcgYnJhc3MgbmFtZSB0YWcgdGFuZ2xlZCB1cCB0aGUgcmlnZ2luZyEnLFxuICAgICAgICBzZng6ICdidXp6JyxcbiAgICAgIH0sXG4gICAgICBcIlRoZXkncmVcIjoge1xuICAgICAgICBoZWFkbGluZTogJ1RPTyBNQU5ZIENBUFRBSU5TIScsXG4gICAgICAgIHN1YmxpbmU6ICdcIlRoZXlcXCdyZVwiIG1lYW5zIFwidGhleSBhcmVcIiBcdTIwMTQgZXh0cmEgc2FpbG9ycyBwb3BwZWQgdXAhJyxcbiAgICAgICAgc2Z4OiAnYm9pbmcnLFxuICAgICAgfSxcbiAgICB9LFxuICAgIGhpbnQ6ICdIaW50OiBcIlRoZXlcXCdyZVwiID0gdGhleSBhcmU7IFwidGhlaXJcIiA9IGJlbG9uZ3MgdG8gdGhlbTsgXCJ0aGVyZVwiID0gdGhhdCBzcG90LicsXG4gIH0sXG5dO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNBbkIsTUFBQUMsaUJBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztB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O0FBQUEsVUFDNUI7QUFBQSxRQUNGO0FBQUEsUUFDQSxRQUFjO0FBQ1osZUFBSyxXQUFXO0FBQUEsUUFDbEI7QUFBQSxRQUNBLFNBQWU7QUFDYixlQUFLLFdBQVc7QUFBQSxRQUNsQjtBQUFBLFFBQ0EsUUFBYztBQUNaLGVBQUssV0FBVyxLQUFLO0FBQUEsUUFDdkI7QUFBQSxRQUNBLFVBQWdCO0FBQ2QsZUFBSyxXQUFXLEtBQUs7QUFBQSxRQUN2QjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FEaHZEQSxXQUFTLFdBQWlCO0FBQ3hCLFVBQU0sWUFBWSxTQUFTLGVBQWUsZ0JBQWdCO0FBQzFELFVBQU0sUUFBUSxXQUFXLGVBQWUsT0FBTyxjQUFjO0FBQzdELFVBQU0sU0FBUyxXQUFXLGdCQUFnQixPQUFPLGVBQWU7QUFFaEUsVUFBTSxTQUF1QztBQUFBLE1BQzNDLE1BQU0sZUFBQUMsUUFBTztBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1I7QUFBQSxNQUNBO0FBQUEsTUFDQSxpQkFBaUI7QUFBQSxNQUNqQixPQUFPO0FBQUEsUUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLFFBQ25CLFlBQVksZUFBQUEsUUFBTyxNQUFNO0FBQUEsTUFDM0I7QUFBQSxNQUNBLFFBQVE7QUFBQSxRQUNOLFdBQVc7QUFBQSxRQUNYLGNBQWM7QUFBQSxNQUNoQjtBQUFBLE1BQ0EsT0FBTyxDQUFDLGdCQUFnQjtBQUFBLElBQzFCO0FBRUEsVUFBTSxPQUFPLElBQUksZUFBQUEsUUFBTyxLQUFLLE1BQU07QUFHbkMsVUFBTSxTQUFTLEtBQUs7QUFDcEIsUUFBSSxRQUFRO0FBQ1YsYUFBTyxpQkFBaUIsb0JBQW9CLENBQUMsVUFBVTtBQUNyRCxjQUFNLGVBQWU7QUFBQSxNQUN2QixDQUFDO0FBQUEsSUFDSDtBQUFBLEVBQ0Y7QUFHQSxNQUFNLFdBQVcsU0FBUyxPQUFPLFFBQzdCLFFBQVEsS0FBSztBQUFBLElBQ1gsU0FBUyxNQUFNO0FBQUEsSUFDZixJQUFJLFFBQWMsQ0FBQyxZQUFZLFdBQVcsU0FBUyxHQUFHLENBQUM7QUFBQSxFQUN6RCxDQUFDLElBQ0QsUUFBUSxRQUFRO0FBRXBCLFdBQVMsS0FBSyxNQUFNO0FBQ2xCLGFBQVM7QUFBQSxFQUNYLENBQUM7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
