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

  // ../tmp/pf-build-phaser-shim-giYA0r/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-giYA0r/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/WorkshopScene.ts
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

  // src/audio/soundSystem.ts
  var CRESCENDO_SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
  var WorkshopSoundSystem = class {
    audio;
    loaded = false;
    unlocked = false;
    bgmStarted = false;
    speechVoice = null;
    beltHumOsc = null;
    beltHumGain = null;
    pulseTimer = 0;
    pulseStep = 0;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.24,
        sfxVolume: 0.72,
        muteStorageKey: "soundwave_toy_sorter_muted",
        defaultSfxMinGapMs: 35
      });
      this.initSpeechVoices();
    }
    initSpeechVoices() {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      const pickVoice = () => {
        try {
          const voices = window.speechSynthesis.getVoices();
          if (!voices || voices.length === 0) return;
          const enVoices = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith("en"));
          const preferred = enVoices.find((v) => /samantha|google us english|aria|zira|karen|female/i.test(v.name)) || enVoices.find((v) => v.lang.toLowerCase() === "en-us") || enVoices[0] || voices[0];
          this.speechVoice = preferred ?? null;
        } catch {
        }
      };
      pickVoice();
      try {
        window.speechSynthesis.onvoiceschanged = pickVoice;
      } catch {
      }
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/workshop_bgm.mp3",
        gate_clack: "assets/audio/gate_clack.wav",
        chime_correct: "assets/audio/chime_correct.wav",
        bounce_gentle: "assets/audio/bounce_gentle.wav",
        cue_whoosh: "assets/audio/cue_whoosh.wav",
        round_fanfare: "assets/audio/round_fanfare.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      this.unlocked = true;
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.22, fadeMs: 600 });
      }
      this.ensureBeltHum();
    }
    ensureBeltHum() {
      const ctx = this.audio.context;
      const bus = this.audio.sfxGain;
      if (!ctx || !bus || this.beltHumOsc) return;
      try {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = "triangle";
        osc.frequency.value = 82;
        filter.type = "lowpass";
        filter.frequency.value = 180;
        gain.gain.value = 0;
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(bus);
        osc.start();
        this.beltHumOsc = osc;
        this.beltHumGain = gain;
      } catch {
      }
    }
    setBeltHumActive(active) {
      const ctx = this.audio.context;
      if (!ctx || !this.beltHumGain) return;
      const now = ctx.currentTime;
      const target = active && !this.audio.isMuted() ? 0.032 : 0;
      try {
        this.beltHumGain.gain.cancelScheduledValues(now);
        this.beltHumGain.gain.setTargetAtTime(target, now, 0.08);
      } catch {
      }
    }
    isMuted() {
      return this.audio.isMuted();
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      if (muted) {
        this.cancelSpeech();
        this.setBeltHumActive(false);
      }
      return muted;
    }
    cancelSpeech() {
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      try {
        window.speechSynthesis.cancel();
      } catch {
      }
    }
    speakText(text, rate = 0.9, pitch = 1.12) {
      if (this.audio.isMuted()) return;
      if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = "en-US";
        utter.rate = rate;
        utter.pitch = pitch;
        utter.volume = 0.95;
        if (this.speechVoice) {
          utter.voice = this.speechVoice;
        }
        window.speechSynthesis.speak(utter);
      } catch {
      }
    }
    playGateClack(side) {
      if (!this.unlocked) return;
      this.audio.playSfx("gate_clack", {
        volume: 0.72,
        rate: side === "left" ? 0.96 : 1.06,
        jitter: 0.03
      });
    }
    playWordCue(word, mode, isRetry = false) {
      if (this.unlocked) {
        this.audio.playSfx("cue_whoosh", { volume: 0.42, rate: isRetry ? 0.94 : 1.04 });
      }
      if (isRetry) {
        this.speakText(`Try again! ${word}!`, 0.88, 1.14);
      } else if (mode === "beginning") {
        this.speakText(`${word}!`, 0.88, 1.14);
      } else {
        this.speakText(`${word}!`, 0.86, 1.12);
      }
    }
    playCorrectMatch(word, letter, mode, streak) {
      if (this.unlocked) {
        const pitchBoost = Math.min(1 + (streak - 1) * 0.04, 1.28);
        this.audio.playSfx("chime_correct", { volume: 0.78, rate: pitchBoost });
        this.playStreakCrescendoBurst(streak);
      }
      const phrase = mode === "beginning" ? `${word} starts with ${letter}!` : `${word} ends with ${letter}!`;
      this.speakText(phrase, 0.92, 1.15);
    }
    playGentleBounce() {
      if (!this.unlocked) return;
      this.audio.playSfx("bounce_gentle", { volume: 0.65, rate: 1, jitter: 0.04 });
    }
    playRoundFanfare() {
      if (!this.unlocked) return;
      this.audio.playSfx("round_fanfare", { volume: 0.75 });
    }
    /**
     * Plays an ascending layered Web Audio synth/marimba burst that intensifies with streak.
     */
    playStreakCrescendoBurst(streak) {
      const ctx = this.audio.context;
      const bus = this.audio.sfxGain;
      if (!ctx || !bus || this.audio.isMuted()) return;
      const now = ctx.currentTime;
      const layers = Math.min(streak, 6);
      for (let i = 0; i < layers; i++) {
        const freq = CRESCENDO_SCALE[(i + Math.min(streak - 1, 3)) % CRESCENDO_SCALE.length];
        const start = now + i * 0.055;
        try {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = i % 2 === 0 ? "triangle" : "sine";
          osc.frequency.setValueAtTime(freq, start);
          gain.gain.setValueAtTime(1e-3, start);
          gain.gain.linearRampToValueAtTime(0.14, start + 0.015);
          gain.gain.exponentialRampToValueAtTime(1e-3, start + 0.24);
          osc.connect(gain);
          gain.connect(bus);
          osc.start(start);
          osc.stop(start + 0.26);
        } catch {
        }
      }
    }
    /**
     * Subtle rhythmic workshop crescendo pulse while streak >= 2.
     */
    updateRhythmicCrescendo(dt, streak, playing) {
      if (!playing || !this.unlocked || this.audio.isMuted() || streak < 2) {
        this.pulseTimer = 0;
        return;
      }
      const ctx = this.audio.context;
      const bus = this.audio.sfxGain;
      if (!ctx || !bus) return;
      const stepInterval = 0.278;
      this.pulseTimer += dt;
      if (this.pulseTimer < stepInterval) return;
      this.pulseTimer -= stepInterval;
      const now = ctx.currentTime;
      const intensity = Math.min((streak - 1) / 5, 1);
      const step = this.pulseStep % 8;
      this.pulseStep++;
      try {
        if (step % 2 === 0) {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(step % 4 === 0 ? 660 : 520, now);
          osc.frequency.exponentialRampToValueAtTime(340, now + 0.05);
          gain.gain.setValueAtTime(1e-3, now);
          gain.gain.linearRampToValueAtTime(0.045 * (0.5 + intensity * 0.5), now + 8e-3);
          gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.07);
          osc.connect(gain);
          gain.connect(bus);
          osc.start(now);
          osc.stop(now + 0.08);
        }
        if (streak >= 4 && step % 2 === 1) {
          const bellNotes = [1046.5, 1174.66, 1318.51, 1567.98];
          const freq = bellNotes[(step >> 1) % bellNotes.length];
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(1e-3, now);
          gain.gain.linearRampToValueAtTime(0.032 * intensity, now + 0.01);
          gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.14);
          osc.connect(gain);
          gain.connect(bus);
          osc.start(now);
          osc.stop(now + 0.15);
        }
      } catch {
      }
    }
    dispose() {
      this.cancelSpeech();
      try {
        this.beltHumOsc?.stop();
      } catch {
      }
      this.beltHumOsc = null;
      this.beltHumGain = null;
      this.audio.dispose();
    }
  };

  // src/data/phonemes.ts
  var TOY_WORDS = [
    {
      id: "cat",
      word: "Cat",
      spriteKey: "toy_cat",
      beginningLetter: "C",
      beginningPhoneme: "/k/",
      endingLetter: "T",
      endingPhoneme: "/t/",
      accentColor: 16026690
    },
    {
      id: "sun",
      word: "Sun",
      spriteKey: "toy_sun",
      beginningLetter: "S",
      beginningPhoneme: "/s/",
      endingLetter: "N",
      endingPhoneme: "/n/",
      accentColor: 16103470
    },
    {
      id: "dog",
      word: "Dog",
      spriteKey: "toy_dog",
      beginningLetter: "D",
      beginningPhoneme: "/d/",
      endingLetter: "G",
      endingPhoneme: "/g/",
      accentColor: 12745544
    },
    {
      id: "hat",
      word: "Hat",
      spriteKey: "toy_hat",
      beginningLetter: "H",
      beginningPhoneme: "/h/",
      endingLetter: "T",
      endingPhoneme: "/t/",
      accentColor: 15094354
    },
    {
      id: "bus",
      word: "Bus",
      spriteKey: "toy_bus",
      beginningLetter: "B",
      beginningPhoneme: "/b/",
      endingLetter: "S",
      endingPhoneme: "/s/",
      accentColor: 15907884
    },
    {
      id: "pig",
      word: "Pig",
      spriteKey: "toy_pig",
      beginningLetter: "P",
      beginningPhoneme: "/p/",
      endingLetter: "G",
      endingPhoneme: "/g/",
      accentColor: 15895986
    },
    {
      id: "cup",
      word: "Cup",
      spriteKey: "toy_cup",
      beginningLetter: "C",
      beginningPhoneme: "/k/",
      endingLetter: "P",
      endingPhoneme: "/p/",
      accentColor: 5944038
    },
    {
      id: "bed",
      word: "Bed",
      spriteKey: "toy_bed",
      beginningLetter: "B",
      beginningPhoneme: "/b/",
      endingLetter: "D",
      endingPhoneme: "/d/",
      accentColor: 6079655
    },
    {
      id: "fox",
      word: "Fox",
      spriteKey: "toy_fox",
      beginningLetter: "F",
      beginningPhoneme: "/f/",
      endingLetter: "X",
      endingPhoneme: "/ks/",
      accentColor: 15628344
    },
    {
      id: "map",
      word: "Map",
      spriteKey: "toy_map",
      beginningLetter: "M",
      beginningPhoneme: "/m/",
      endingLetter: "P",
      endingPhoneme: "/p/",
      accentColor: 7258740
    }
  ];
  var TOY_WORD_MAP = Object.fromEntries(
    TOY_WORDS.map((item) => [item.id, item])
  );
  var BEGINNING_PAIRS = [
    {
      mode: "beginning",
      leftLetter: "C",
      leftPhoneme: "/k/",
      rightLetter: "S",
      rightPhoneme: "/s/",
      wordIds: ["cat", "sun", "cup", "sun"]
    },
    {
      mode: "beginning",
      leftLetter: "B",
      leftPhoneme: "/b/",
      rightLetter: "D",
      rightPhoneme: "/d/",
      wordIds: ["bus", "dog", "bed", "dog"]
    },
    {
      mode: "beginning",
      leftLetter: "H",
      leftPhoneme: "/h/",
      rightLetter: "P",
      rightPhoneme: "/p/",
      wordIds: ["hat", "pig", "hat", "pig"]
    },
    {
      mode: "beginning",
      leftLetter: "F",
      leftPhoneme: "/f/",
      rightLetter: "M",
      rightPhoneme: "/m/",
      wordIds: ["fox", "map", "fox", "map"]
    }
  ];
  var ENDING_PAIRS = [
    {
      mode: "ending",
      leftLetter: "T",
      leftPhoneme: "/t/",
      rightLetter: "G",
      rightPhoneme: "/g/",
      wordIds: ["cat", "dog", "hat", "pig"]
    },
    {
      mode: "ending",
      leftLetter: "P",
      leftPhoneme: "/p/",
      rightLetter: "N",
      rightPhoneme: "/n/",
      wordIds: ["cup", "sun", "map", "sun"]
    },
    {
      mode: "ending",
      leftLetter: "S",
      leftPhoneme: "/s/",
      rightLetter: "D",
      rightPhoneme: "/d/",
      wordIds: ["bus", "bed", "bus", "bed"]
    },
    {
      mode: "ending",
      leftLetter: "X",
      leftPhoneme: "/ks/",
      rightLetter: "T",
      rightPhoneme: "/t/",
      wordIds: ["fox", "cat", "fox", "hat"]
    }
  ];
  function getTargetLetter(word, mode) {
    return mode === "beginning" ? word.beginningLetter : word.endingLetter;
  }
  function getPairForRound(roundIndex, preferredMode) {
    if (preferredMode === "beginning") {
      return BEGINNING_PAIRS[roundIndex % BEGINNING_PAIRS.length];
    }
    if (preferredMode === "ending") {
      return ENDING_PAIRS[roundIndex % ENDING_PAIRS.length];
    }
    const cyclePos = roundIndex % 4;
    const cycleBlock = Math.floor(roundIndex / 4);
    if (cyclePos < 2) {
      return BEGINNING_PAIRS[(cycleBlock * 2 + cyclePos) % BEGINNING_PAIRS.length];
    }
    return ENDING_PAIRS[(cycleBlock * 2 + (cyclePos - 2)) % ENDING_PAIRS.length];
  }

  // src/scenes/WorkshopScene.ts
  var DEFAULT_SAVE = {
    bestScore: 0,
    bestStreak: 0
  };
  var WorkshopScene = class extends import_phaser.default.Scene {
    soundSys;
    screenState = "title";
    score = 0;
    bestScore = 0;
    streak = 0;
    bestStreak = 0;
    roundIndex = 0;
    preferredMode = void 0;
    currentPair = getPairForRound(0);
    roundQueue = [];
    sortedInRound = 0;
    activeGate = "left";
    diverterAngle = -0.58;
    beltOffset = 0;
    elapsed = 0;
    spawnDelay = 0;
    paused = false;
    _starting = false;
    unsubscribeAutoSave = null;
    prevGamepadLeft = false;
    prevGamepadRight = false;
    prevGamepadA = false;
    layout;
    activeCrate = null;
    waveRings = [];
    sparkles = [];
    // Visual layers
    bgImage;
    factoryGfx;
    dynamicGfx;
    fxGfx;
    dispatcherSprite;
    dispatcherBaseY = 0;
    dispatcherBounce = 0;
    // Interactive gates
    leftGateContainer;
    leftGateBg;
    leftGateLetterText;
    leftGatePhonemeText;
    leftGateHintText;
    rightGateContainer;
    rightGateBg;
    rightGateLetterText;
    rightGatePhonemeText;
    rightGateHintText;
    // Holding zone label
    holdLabel;
    // Replay cue button
    replayContainer;
    replayBg;
    replayText;
    // HUD
    hudContainer;
    modeBtnContainer;
    modeBtnBg;
    modeBtnText;
    scorePillBg;
    scoreText;
    streakPillBg;
    streakText;
    muteBtnContainer;
    muteBtnBg;
    muteBtnText;
    // Floating feedback banner
    bannerContainer;
    bannerBg;
    bannerText;
    bannerTimer = 0;
    // Title overlay
    titleContainer;
    titleBackdrop;
    titleCardGfx;
    titleHeading;
    titleSub;
    playBtnContainer;
    playBtnGfx;
    playBtnText;
    titleBestText;
    constructor() {
      super("WorkshopScene");
    }
    init() {
      this._starting = false;
      this.screenState = "title";
      this.score = 0;
      this.streak = 0;
      this.roundIndex = 0;
      this.preferredMode = void 0;
      this.currentPair = getPairForRound(0);
      this.roundQueue = [];
      this.sortedInRound = 0;
      this.activeGate = "left";
      this.diverterAngle = -0.58;
      this.beltOffset = 0;
      this.elapsed = 0;
      this.spawnDelay = 0;
      this.paused = false;
      this.activeCrate = null;
      this.waveRings = [];
      this.sparkles = [];
      this.bannerTimer = 0;
    }
    preload() {
      this.load.image("workshop_bg", "assets/backgrounds/workshop_bg.png");
      this.load.image("crate_base", "assets/sprites/crate_base.png");
      this.load.image("dispatcher", "assets/sprites/dispatcher.png");
      for (const item of TOY_WORDS) {
        this.load.image(item.spriteKey, `assets/sprites/${item.spriteKey}.png`);
      }
    }
    create() {
      if (!this.soundSys) {
        this.soundSys = new WorkshopSoundSystem();
      }
      void this.soundSys.preload();
      this.layout = this.computeLayout(this.scale.width, this.scale.height);
      this.bgImage = this.add.image(this.layout.cx, this.layout.h * 0.5, "workshop_bg").setDepth(0);
      this.factoryGfx = this.add.graphics().setDepth(10);
      this.dynamicGfx = this.add.graphics().setDepth(20);
      this.fxGfx = this.add.graphics().setDepth(60);
      this.holdLabel = this.add.text(0, 0, "Listen-Again Bay", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#4e3927",
        fontStyle: "bold"
      }).setOrigin(0.5).setDepth(22);
      this.dispatcherSprite = this.add.image(0, 0, "dispatcher").setOrigin(0.5, 0.72).setDepth(28);
      this.createGateWidgets();
      this.createReplayButton();
      this.createHud();
      this.createFeedbackBanner();
      this.createTitleOverlay();
      this.applyLayout(this.scale.width, this.scale.height);
      this.bindInputs();
      void this.hydrateProgress();
      this.unsubscribeAutoSave?.();
      this.unsubscribeAutoSave = registerAutoSave(
        () => ({
          bestScore: Math.max(this.bestScore, this.score),
          bestStreak: Math.max(this.bestStreak, this.streak)
        }),
        { intervalMs: 12e3, key: "soundwave_sorter_records" }
      );
      const onResize = (gameSize) => {
        this.applyLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      const canvas = this.game.canvas;
      const onContextLost = (e) => {
        e.preventDefault();
      };
      canvas?.addEventListener("webglcontextlost", onContextLost);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        canvas?.removeEventListener("webglcontextlost", onContextLost);
        this.unsubscribeAutoSave?.();
        this.unsubscribeAutoSave = null;
        this.soundSys?.setBeltHumActive(false);
        this.soundSys?.cancelSpeech();
      });
      this.registerWindowHandle();
    }
    async hydrateProgress() {
      try {
        const saved = await loadState("soundwave_sorter_records", DEFAULT_SAVE);
        if (saved && typeof saved === "object") {
          this.bestScore = Number.isFinite(saved.bestScore) ? Math.max(0, saved.bestScore) : 0;
          this.bestStreak = Number.isFinite(saved.bestStreak) ? Math.max(0, saved.bestStreak) : 0;
          if (this.titleBestText && this.bestScore > 0) {
            this.titleBestText.setText(`Best Sorted: ${this.bestScore}  \u2022  Best Streak: ${this.bestStreak}`);
            this.titleBestText.setVisible(true);
          }
        }
      } catch {
      }
    }
    computeLayout(w, h) {
      const isCompact = w < 720 || h < 480;
      const isCoarsePointer = typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
      const cx = w * 0.5;
      const hudY = isCompact ? 26 : 34;
      const beltTopY = Math.max(hudY + (isCompact ? 32 : 44), h * 0.13);
      const junctionY = h * (isCompact ? 0.54 : 0.56);
      const chuteY = h * (isCompact ? 0.72 : 0.73);
      const holdY = h * (isCompact ? 0.88 : 0.885);
      const minDim = Math.min(w, h);
      const beltWidth = import_phaser.default.Math.Clamp(minDim * 0.21, 92, 152);
      const gateSpread = import_phaser.default.Math.Clamp(w * 0.26, beltWidth * 1.05, Math.min(w * 0.34, 290));
      const leftGateX = cx - gateSpread;
      const rightGateX = cx + gateSpread;
      const gateW = import_phaser.default.Math.Clamp(w * 0.17, 108, 176);
      const gateH = import_phaser.default.Math.Clamp(h * 0.17, 74, 114);
      const crateSize = import_phaser.default.Math.Clamp(beltWidth * 0.82, 74, 116);
      const sideOffset = Math.min(w * 0.27, gateSpread + 12);
      const dispatcherX = Math.min(w - 64, cx + sideOffset);
      const dispatcherY = (beltTopY + junctionY) * 0.52;
      const replayBtnX = Math.max(68, cx - sideOffset);
      const replayBtnY = (beltTopY + junctionY) * 0.52;
      return {
        w,
        h,
        cx,
        hudY,
        beltTopY,
        junctionY,
        chuteY,
        holdY,
        beltWidth,
        leftGateX,
        rightGateX,
        gateW,
        gateH,
        crateSize,
        dispatcherX,
        dispatcherY,
        replayBtnX,
        replayBtnY,
        isCompact,
        isCoarsePointer
      };
    }
    createGateWidgets() {
      this.leftGateContainer = this.add.container(0, 0).setDepth(32);
      this.leftGateBg = this.add.graphics();
      this.leftGateLetterText = this.add.text(0, -10, "C", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "42px",
        color: "#3f2818",
        stroke: "#fff9ed",
        strokeThickness: 5
      }).setOrigin(0.5);
      this.leftGatePhonemeText = this.add.text(0, 22, "/k/", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "18px",
        color: "#5a3d27",
        fontStyle: "bold"
      }).setOrigin(0.5);
      this.leftGateHintText = this.add.text(0, 44, "\u25C0 A / Left", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "13px",
        color: "#6b4c32"
      }).setOrigin(0.5);
      this.leftGateContainer.add([
        this.leftGateBg,
        this.leftGateLetterText,
        this.leftGatePhonemeText,
        this.leftGateHintText
      ]);
      this.leftGateContainer.setInteractive(
        new import_phaser.default.Geom.Rectangle(-95, -60, 190, 120),
        import_phaser.default.Geom.Rectangle.Contains
      );
      this.leftGateContainer.on("pointerdown", () => {
        if (this.screenState === "playing") {
          this.setGate("left", true);
        }
      });
      this.rightGateContainer = this.add.container(0, 0).setDepth(32);
      this.rightGateBg = this.add.graphics();
      this.rightGateLetterText = this.add.text(0, -10, "S", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "42px",
        color: "#3f2818",
        stroke: "#fff9ed",
        strokeThickness: 5
      }).setOrigin(0.5);
      this.rightGatePhonemeText = this.add.text(0, 22, "/s/", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "18px",
        color: "#5a3d27",
        fontStyle: "bold"
      }).setOrigin(0.5);
      this.rightGateHintText = this.add.text(0, 44, "D / Right \u25B6", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "13px",
        color: "#6b4c32"
      }).setOrigin(0.5);
      this.rightGateContainer.add([
        this.rightGateBg,
        this.rightGateLetterText,
        this.rightGatePhonemeText,
        this.rightGateHintText
      ]);
      this.rightGateContainer.setInteractive(
        new import_phaser.default.Geom.Rectangle(-95, -60, 190, 120),
        import_phaser.default.Geom.Rectangle.Contains
      );
      this.rightGateContainer.on("pointerdown", () => {
        if (this.screenState === "playing") {
          this.setGate("right", true);
        }
      });
    }
    createReplayButton() {
      this.replayContainer = this.add.container(0, 0).setDepth(35);
      this.replayBg = this.add.graphics();
      this.replayText = this.add.text(0, 0, "\u{1F50A} Hear Word", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color: "#fffdf7",
        stroke: "#2c5c63",
        strokeThickness: 3
      }).setOrigin(0.5);
      this.replayContainer.add([this.replayBg, this.replayText]);
      this.replayContainer.setInteractive(
        new import_phaser.default.Geom.Rectangle(-78, -28, 156, 56),
        import_phaser.default.Geom.Rectangle.Contains
      );
      this.replayContainer.on("pointerdown", () => {
        if (this.screenState === "playing") {
          this.replayCue();
        }
      });
    }
    createHud() {
      this.hudContainer = this.add.container(0, 0).setDepth(70);
      this.modeBtnContainer = this.add.container(0, 0);
      this.modeBtnBg = this.add.graphics();
      this.modeBtnText = this.add.text(0, 0, "Beginning Sounds", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color: "#462c18"
      }).setOrigin(0.5);
      this.modeBtnContainer.add([this.modeBtnBg, this.modeBtnText]);
      this.modeBtnContainer.setInteractive(
        new import_phaser.default.Geom.Rectangle(-95, -22, 190, 44),
        import_phaser.default.Geom.Rectangle.Contains
      );
      this.modeBtnContainer.on("pointerdown", () => {
        if (this.screenState === "playing") {
          this.toggleMode();
        }
      });
      this.scorePillBg = this.add.graphics();
      this.scoreText = this.add.text(0, 0, "Sorted: 0", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color: "#3f2818"
      }).setOrigin(0.5);
      this.streakPillBg = this.add.graphics();
      this.streakText = this.add.text(0, 0, "Streak: 0", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color: "#8c3b14"
      }).setOrigin(0.5);
      this.muteBtnContainer = this.add.container(0, 0);
      this.muteBtnBg = this.add.graphics();
      this.muteBtnText = this.add.text(0, 0, "\u{1F50A}", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "20px",
        color: "#3f2818"
      }).setOrigin(0.5);
      this.muteBtnContainer.add([this.muteBtnBg, this.muteBtnText]);
      this.muteBtnContainer.setInteractive(
        new import_phaser.default.Geom.Rectangle(-24, -22, 48, 44),
        import_phaser.default.Geom.Rectangle.Contains
      );
      this.muteBtnContainer.on("pointerdown", () => {
        this.toggleMute();
      });
      this.hudContainer.add([
        this.modeBtnContainer,
        this.scorePillBg,
        this.scoreText,
        this.streakPillBg,
        this.streakText,
        this.muteBtnContainer
      ]);
      this.hudContainer.setScrollFactor(0, 0, true);
    }
    createFeedbackBanner() {
      this.bannerContainer = this.add.container(0, 0).setDepth(75).setVisible(false);
      this.bannerBg = this.add.graphics();
      this.bannerText = this.add.text(0, 0, "Cat starts with C!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "26px",
        color: "#fffef8",
        stroke: "#3a2212",
        strokeThickness: 5
      }).setOrigin(0.5);
      this.bannerContainer.add([this.bannerBg, this.bannerText]);
    }
    createTitleOverlay() {
      this.titleContainer = this.add.container(0, 0).setDepth(100);
      this.titleBackdrop = this.add.rectangle(0, 0, 1280, 720, 3875860, 0.42).setOrigin(0);
      this.titleCardGfx = this.add.graphics();
      this.titleHeading = this.add.text(0, 0, "Sound-Wave Toy Sorter", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "46px",
        color: "#472a14",
        stroke: "#fff7e6",
        strokeThickness: 7,
        align: "center"
      }).setOrigin(0.5);
      this.titleSub = this.add.text(0, 0, "Listen to each toy and switch the gate to match its sound!", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "18px",
        color: "#5a3b22",
        align: "center",
        wordWrap: { width: 440 }
      }).setOrigin(0.5);
      this.titleBestText = this.add.text(0, 0, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "15px",
        color: "#2c6b66",
        fontStyle: "bold"
      }).setOrigin(0.5).setVisible(false);
      this.playBtnContainer = this.add.container(0, 0);
      this.playBtnGfx = this.add.graphics();
      this.playBtnText = this.add.text(0, 0, "PLAY", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "30px",
        color: "#fffef8",
        stroke: "#7c2f14",
        strokeThickness: 5
      }).setOrigin(0.5);
      this.playBtnContainer.add([this.playBtnGfx, this.playBtnText]);
      this.playBtnContainer.setInteractive(
        new import_phaser.default.Geom.Rectangle(-110, -34, 220, 68),
        import_phaser.default.Geom.Rectangle.Contains
      );
      this.playBtnContainer.on("pointerdown", () => {
        this.startGame();
      });
      this.titleBackdrop.setInteractive();
      this.titleBackdrop.on("pointerdown", () => {
        this.startGame();
      });
      this.titleContainer.add([
        this.titleBackdrop,
        this.titleCardGfx,
        this.titleHeading,
        this.titleSub,
        this.titleBestText,
        this.playBtnContainer
      ]);
    }
    bindInputs() {
      this.input.keyboard?.on("keydown-LEFT", () => {
        if (this.screenState === "playing") this.setGate("left", true);
      });
      this.input.keyboard?.on("keydown-A", () => {
        if (this.screenState === "playing") this.setGate("left", true);
      });
      this.input.keyboard?.on("keydown-RIGHT", () => {
        if (this.screenState === "playing") this.setGate("right", true);
      });
      this.input.keyboard?.on("keydown-D", () => {
        if (this.screenState === "playing") this.setGate("right", true);
      });
      this.input.keyboard?.on("keydown-SPACE", () => {
        if (this.screenState === "title") {
          this.startGame();
        } else if (this.screenState === "playing") {
          this.replayCue();
        }
      });
      this.input.keyboard?.on("keydown-ENTER", () => {
        if (this.screenState === "title") {
          this.startGame();
        }
      });
      this.input.keyboard?.on("keydown-M", () => {
        this.toggleMute();
      });
    }
    applyLayout(w, h) {
      this.layout = this.computeLayout(w, h);
      const L = this.layout;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(L.cx, h * 0.5).setScale(bgScale);
      this.drawStaticWorkshop();
      this.holdLabel.setPosition(L.cx, L.holdY).setFontSize(L.isCompact ? "13px" : "15px");
      const dispScale = import_phaser.default.Math.Clamp(L.crateSize / 165, 0.36, 0.66);
      this.dispatcherBaseY = L.dispatcherY;
      this.dispatcherSprite.setPosition(L.dispatcherX, L.dispatcherY).setScale(dispScale);
      this.leftGateContainer.setPosition(L.leftGateX, L.chuteY);
      this.rightGateContainer.setPosition(L.rightGateX, L.chuteY);
      const letterSize = L.isCompact ? "36px" : "48px";
      const phonemeSize = L.isCompact ? "15px" : "18px";
      this.leftGateLetterText.setFontSize(letterSize).setY(-L.gateH * 0.14);
      this.leftGatePhonemeText.setFontSize(phonemeSize).setY(L.gateH * 0.24);
      this.leftGateHintText.setText(L.isCoarsePointer ? "\u25C0 Tap Left" : "\u25C0 A / Left").setY(L.gateH * 0.5 + 15).setVisible(!L.isCompact || L.isCoarsePointer);
      this.rightGateLetterText.setFontSize(letterSize).setY(-L.gateH * 0.14);
      this.rightGatePhonemeText.setFontSize(phonemeSize).setY(L.gateH * 0.24);
      this.rightGateHintText.setText(L.isCoarsePointer ? "Tap Right \u25B6" : "D / Right \u25B6").setY(L.gateH * 0.5 + 15).setVisible(!L.isCompact || L.isCoarsePointer);
      this.leftGateContainer.setInteractive(
        new import_phaser.default.Geom.Rectangle(-L.gateW * 0.6, -L.gateH * 0.6, L.gateW * 1.2, L.gateH * 1.2),
        import_phaser.default.Geom.Rectangle.Contains
      );
      this.rightGateContainer.setInteractive(
        new import_phaser.default.Geom.Rectangle(-L.gateW * 0.6, -L.gateH * 0.6, L.gateW * 1.2, L.gateH * 1.2),
        import_phaser.default.Geom.Rectangle.Contains
      );
      this.redrawGates();
      this.replayContainer.setPosition(L.replayBtnX, L.replayBtnY);
      const btnW = L.isCompact ? 132 : 162;
      const btnH = L.isCompact ? 44 : 52;
      this.replayBg.clear();
      this.replayBg.fillStyle(2981252, 1);
      this.replayBg.fillRoundedRect(-btnW / 2, -btnH / 2 + 4, btnW, btnH, 16);
      this.replayBg.fillStyle(5028031, 1);
      this.replayBg.lineStyle(3, 16775402, 1);
      this.replayBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 16);
      this.replayBg.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 16);
      const iconX = -btnW / 2 + 22;
      this.replayBg.fillStyle(16776695, 1);
      this.replayBg.fillRect(iconX - 6, -4, 5, 8);
      this.replayBg.fillTriangle(iconX - 1, -4, iconX + 6, -9, iconX + 6, 9);
      this.replayBg.lineStyle(2.5, 16776695, 0.95);
      this.replayBg.beginPath();
      this.replayBg.arc(iconX + 7, 0, 5, -0.75, 0.75, false);
      this.replayBg.strokePath();
      this.replayBg.beginPath();
      this.replayBg.arc(iconX + 7, 0, 9, -0.75, 0.75, false);
      this.replayBg.strokePath();
      this.replayText.setText(L.isCoarsePointer ? "Hear Word" : "Hear [Space]").setPosition(14, 0).setFontSize(L.isCompact ? "14px" : "16px");
      this.replayContainer.setInteractive(
        new import_phaser.default.Geom.Rectangle(-btnW / 2, -btnH / 2, btnW, btnH),
        import_phaser.default.Geom.Rectangle.Contains
      );
      this.layoutHud();
      const isPlaying = this.screenState === "playing";
      this.hudContainer.setVisible(isPlaying);
      this.replayContainer.setVisible(isPlaying);
      this.bannerContainer.setPosition(L.cx, L.beltTopY + (L.junctionY - L.beltTopY) * 0.25);
      this.layoutTitleOverlay();
      if (this.activeCrate) {
        const s = L.crateSize / 256;
        this.activeCrate.baseSprite.setScale(s);
        this.activeCrate.toySprite.setScale(s * 0.56);
      }
    }
    layoutHud() {
      const L = this.layout;
      const hudFont = L.isCompact ? "14px" : "17px";
      const pillH = L.isCompact ? 34 : 40;
      const y = L.hudY;
      const safeLeft = L.isCompact ? 72 : 20;
      const safeRight = L.w - 18;
      const muteW = 44;
      const muteX = safeRight - muteW * 0.5;
      this.muteBtnContainer.setPosition(muteX, y);
      this.redrawMuteButton();
      const modeW = L.isCompact ? 156 : 204;
      const modeX = safeLeft + modeW * 0.5;
      this.modeBtnContainer.setPosition(modeX, y);
      this.modeBtnText.setFontSize(hudFont);
      this.redrawModeButton(modeW, pillH);
      const scoreW = L.isCompact ? 96 : 124;
      const streakW = L.isCompact ? 96 : 128;
      const gap = L.isCompact ? 8 : 12;
      const streakX = muteX - muteW * 0.5 - gap - streakW * 0.5;
      const scoreX = streakX - streakW * 0.5 - gap - scoreW * 0.5;
      this.scorePillBg.clear();
      this.scorePillBg.fillStyle(16774885, 0.94);
      this.scorePillBg.lineStyle(3, 9132587, 1);
      this.scorePillBg.fillRoundedRect(scoreX - scoreW / 2, y - pillH / 2, scoreW, pillH, 14);
      this.scorePillBg.strokeRoundedRect(scoreX - scoreW / 2, y - pillH / 2, scoreW, pillH, 14);
      this.scoreText.setPosition(scoreX, y).setFontSize(hudFont);
      this.streakPillBg.clear();
      const streakFill = this.streak >= 3 ? 16770206 : 16774885;
      this.streakPillBg.fillStyle(streakFill, 0.96);
      this.streakPillBg.lineStyle(3, this.streak >= 3 ? 14248743 : 9132587, 1);
      this.streakPillBg.fillRoundedRect(streakX - streakW / 2, y - pillH / 2, streakW, pillH, 14);
      this.streakPillBg.strokeRoundedRect(streakX - streakW / 2, y - pillH / 2, streakW, pillH, 14);
      this.streakText.setPosition(streakX, y).setFontSize(hudFont);
    }
    redrawModeButton(w, h) {
      const L = this.layout;
      const bw = w ?? (L.isCompact ? 156 : 204);
      const bh = h ?? (L.isCompact ? 34 : 40);
      const isBeg = this.currentPair.mode === "beginning";
      this.modeBtnBg.clear();
      this.modeBtnBg.fillStyle(isBeg ? 12184284 : 16767392, 0.96);
      this.modeBtnBg.lineStyle(3, 7029795, 1);
      this.modeBtnBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);
      this.modeBtnBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);
      this.modeBtnText.setText(isBeg ? "Beginning Sounds" : "Ending Sounds");
      this.modeBtnContainer.setInteractive(
        new import_phaser.default.Geom.Rectangle(-bw / 2, -bh / 2, bw, bh),
        import_phaser.default.Geom.Rectangle.Contains
      );
    }
    redrawMuteButton() {
      const muted = this.soundSys?.isMuted() ?? false;
      const g = this.muteBtnBg;
      g.clear();
      g.fillStyle(muted ? 15255480 : 16774885, 0.95);
      g.lineStyle(3, 9132587, 1);
      g.fillRoundedRect(-22, -20, 44, 40, 12);
      g.strokeRoundedRect(-22, -20, 44, 40, 12);
      g.fillStyle(5386520, 1);
      g.fillRect(-10, -4, 5, 8);
      g.fillTriangle(-5, -4, 2, -9, 2, 9);
      if (muted) {
        g.lineStyle(2.5, 13189675, 1);
        g.beginPath();
        g.moveTo(5, -5);
        g.lineTo(13, 5);
        g.moveTo(13, -5);
        g.lineTo(5, 5);
        g.strokePath();
      } else {
        g.lineStyle(2.5, 2981252, 1);
        g.beginPath();
        g.arc(3, 0, 5, -0.75, 0.75, false);
        g.strokePath();
        g.beginPath();
        g.arc(3, 0, 9, -0.75, 0.75, false);
        g.strokePath();
      }
      this.muteBtnText.setText("");
    }
    layoutTitleOverlay() {
      const L = this.layout;
      this.titleBackdrop.setSize(L.w, L.h);
      const cardW = Math.min(L.w - 36, 540);
      const cardH = Math.min(L.h - 44, L.isCompact ? 270 : 330);
      const cardX = L.cx - cardW / 2;
      const cardY = L.h * 0.5 - cardH / 2;
      this.titleCardGfx.clear();
      this.titleCardGfx.fillStyle(3809808, 0.32);
      this.titleCardGfx.fillRoundedRect(cardX + 6, cardY + 10, cardW, cardH, 28);
      this.titleCardGfx.fillStyle(13208139, 1);
      this.titleCardGfx.lineStyle(5, 6896923, 1);
      this.titleCardGfx.fillRoundedRect(cardX, cardY, cardW, cardH, 28);
      this.titleCardGfx.strokeRoundedRect(cardX, cardY, cardW, cardH, 28);
      this.titleCardGfx.fillStyle(16775403, 1);
      this.titleCardGfx.lineStyle(3, 7586494, 1);
      this.titleCardGfx.fillRoundedRect(cardX + 14, cardY + 14, cardW - 28, cardH - 28, 20);
      this.titleCardGfx.strokeRoundedRect(cardX + 14, cardY + 14, cardW - 28, cardH - 28, 20);
      this.titleHeading.setPosition(L.cx, cardY + cardH * 0.27).setFontSize(L.isCompact ? "32px" : "44px");
      this.titleSub.setPosition(L.cx, cardY + cardH * 0.49).setFontSize(L.isCompact ? "15px" : "18px").setWordWrapWidth(cardW - 64);
      this.titleBestText.setPosition(L.cx, cardY + cardH * 0.63);
      const playY = cardY + cardH * 0.78;
      this.playBtnContainer.setPosition(L.cx, playY);
      const pw = L.isCompact ? 184 : 220;
      const ph = L.isCompact ? 54 : 64;
      this.playBtnGfx.clear();
      this.playBtnGfx.fillStyle(11879458, 1);
      this.playBtnGfx.fillRoundedRect(-pw / 2, -ph / 2 + 5, pw, ph, 20);
      this.playBtnGfx.fillStyle(15887677, 1);
      this.playBtnGfx.lineStyle(4, 16775142, 1);
      this.playBtnGfx.fillRoundedRect(-pw / 2, -ph / 2, pw, ph, 20);
      this.playBtnGfx.strokeRoundedRect(-pw / 2, -ph / 2, pw, ph, 20);
      this.playBtnText.setFontSize(L.isCompact ? "24px" : "30px");
      this.playBtnContainer.setInteractive(
        new import_phaser.default.Geom.Rectangle(-pw / 2, -ph / 2, pw, ph),
        import_phaser.default.Geom.Rectangle.Contains
      );
    }
    drawStaticWorkshop() {
      const g = this.factoryGfx;
      const L = this.layout;
      g.clear();
      const halfBelt = L.beltWidth * 0.5;
      const railPad = 12;
      g.lineStyle(18, 14205861, 0.55);
      g.strokeRoundedRect(
        L.cx - halfBelt - 44,
        L.beltTopY + 24,
        (halfBelt + 44) * 2,
        L.holdY - L.beltTopY - 24,
        36
      );
      const drawChute = (targetX) => {
        g.lineStyle(L.beltWidth * 0.76 + 16, 7029795, 1);
        g.beginPath();
        g.moveTo(L.cx, L.junctionY);
        g.lineTo(targetX, L.chuteY);
        g.strokePath();
        g.lineStyle(L.beltWidth * 0.76, 6061193, 1);
        g.beginPath();
        g.moveTo(L.cx, L.junctionY);
        g.lineTo(targetX, L.chuteY);
        g.strokePath();
      };
      drawChute(L.leftGateX);
      drawChute(L.rightGateX);
      const holdW = L.beltWidth * 1.38;
      const holdH = L.isCompact ? 48 : 58;
      g.fillStyle(12576988, 0.92);
      g.lineStyle(4, 5934722, 1);
      g.fillRoundedRect(L.cx - holdW / 2, L.holdY - holdH / 2, holdW, holdH, 22);
      g.strokeRoundedRect(L.cx - holdW / 2, L.holdY - holdH / 2, holdW, holdH, 22);
      g.fillStyle(8146473, 1);
      g.lineStyle(4, 4926484, 1);
      g.fillRoundedRect(
        L.cx - halfBelt - railPad,
        L.beltTopY - 8,
        L.beltWidth + railPad * 2,
        L.junctionY - L.beltTopY + 34,
        18
      );
      g.strokeRoundedRect(
        L.cx - halfBelt - railPad,
        L.beltTopY - 8,
        L.beltWidth + railPad * 2,
        L.junctionY - L.beltTopY + 34,
        18
      );
      g.fillStyle(4679026, 1);
      g.fillRoundedRect(
        L.cx - halfBelt,
        L.beltTopY,
        L.beltWidth,
        L.junctionY - L.beltTopY + 22,
        10
      );
      const hubR = L.beltWidth * 0.52;
      g.fillStyle(10381113, 1);
      g.lineStyle(4, 4926484, 1);
      g.fillCircle(L.cx, L.junctionY + 6, hubR);
      g.strokeCircle(L.cx, L.junctionY + 6, hubR);
      g.fillStyle(15980456, 1);
      g.fillCircle(L.cx, L.junctionY + 6, hubR * 0.72);
      const hopperW = L.beltWidth + 40;
      const hopperH = L.isCompact ? 28 : 34;
      g.fillStyle(14257734, 1);
      g.lineStyle(4, 5517334, 1);
      g.fillRoundedRect(L.cx - hopperW / 2, L.beltTopY - hopperH * 0.65, hopperW, hopperH, 14);
      g.strokeRoundedRect(L.cx - hopperW / 2, L.beltTopY - hopperH * 0.65, hopperW, hopperH, 14);
      g.fillStyle(16768901, 1);
      g.fillCircle(L.cx - hopperW * 0.38, L.beltTopY - hopperH * 0.15, 4);
      g.fillCircle(L.cx + hopperW * 0.38, L.beltTopY - hopperH * 0.15, 4);
    }
    drawDynamicWorkshop() {
      const g = this.dynamicGfx;
      const L = this.layout;
      g.clear();
      const halfBelt = L.beltWidth * 0.5 - 6;
      const hubR = L.beltWidth * 0.52;
      const spacing = 26;
      const startY = L.beltTopY + 14;
      const endY = L.junctionY + 6 - hubR - 2;
      g.lineStyle(4, 7181217, 0.85);
      for (let y = startY + this.beltOffset % spacing; y < endY; y += spacing) {
        g.beginPath();
        g.moveTo(L.cx - halfBelt, y);
        g.lineTo(L.cx + halfBelt, y);
        g.strokePath();
      }
      const targetX = this.activeGate === "left" ? L.leftGateX : L.rightGateX;
      const pulse = 0.55 + 0.35 * Math.sin(this.elapsed * 6);
      g.lineStyle(8, 16769126, pulse);
      g.beginPath();
      g.moveTo(L.cx, L.junctionY + 6);
      g.lineTo(
        import_phaser.default.Math.Linear(L.cx, targetX, 0.62),
        import_phaser.default.Math.Linear(L.junctionY + 6, L.chuteY, 0.62)
      );
      g.strokePath();
      const armLen = L.beltWidth * 0.52;
      const pivotX = L.cx;
      const pivotY = L.junctionY + 6;
      const tipX = pivotX + Math.sin(this.diverterAngle) * armLen;
      const tipY = pivotY + Math.cos(this.diverterAngle) * armLen;
      g.lineStyle(14, 4926484, 1);
      g.beginPath();
      g.moveTo(pivotX, pivotY);
      g.lineTo(tipX, tipY);
      g.strokePath();
      g.lineStyle(9, 15887677, 1);
      g.beginPath();
      g.moveTo(pivotX, pivotY);
      g.lineTo(tipX, tipY);
      g.strokePath();
      g.fillStyle(16765530, 1);
      g.lineStyle(3, 4926484, 1);
      g.fillCircle(pivotX, pivotY, 11);
      g.strokeCircle(pivotX, pivotY, 11);
    }
    redrawGates() {
      const L = this.layout;
      const drawGate = (g, selected, baseColor, activeColor) => {
        g.clear();
        const hw = L.gateW * 0.5;
        const hh = L.gateH * 0.5;
        if (selected) {
          g.fillStyle(16769126, 0.38);
          g.fillRoundedRect(-hw - 8, -hh - 8, L.gateW + 16, L.gateH + 16, 26);
        }
        g.fillStyle(5386520, 0.45);
        g.fillRoundedRect(-hw, -hh + 6, L.gateW, L.gateH, 22);
        g.fillStyle(selected ? activeColor : baseColor, 1);
        g.lineStyle(selected ? 5 : 3, selected ? 2981252 : 8146473, 1);
        g.fillRoundedRect(-hw, -hh, L.gateW, L.gateH, 22);
        g.strokeRoundedRect(-hw, -hh, L.gateW, L.gateH, 22);
        g.fillStyle(16776178, selected ? 0.95 : 0.72);
        g.fillRoundedRect(-hw + 10, -hh + 8, L.gateW - 20, L.gateH - 16, 16);
      };
      drawGate(this.leftGateBg, this.activeGate === "left", 15060904, 8050639);
      drawGate(this.rightGateBg, this.activeGate === "right", 15060904, 16762480);
      this.leftGateLetterText.setText(this.currentPair.leftLetter);
      this.leftGatePhonemeText.setText(this.currentPair.leftPhoneme);
      this.rightGateLetterText.setText(this.currentPair.rightLetter);
      this.rightGatePhonemeText.setText(this.currentPair.rightPhoneme);
    }
    startGame() {
      if (this._starting || this.screenState === "playing") return;
      this._starting = true;
      this.screenState = "playing";
      this.titleContainer.setVisible(false);
      this.hudContainer.setVisible(true);
      this.replayContainer.setVisible(true);
      this.soundSys.unlockAndStartBgm();
      this.soundSys.setBeltHumActive(true);
      this.score = 0;
      this.streak = 0;
      this.roundIndex = 0;
      this.setupRound(0);
      this.spawnNextCrate(false);
      this.updateHudText();
      this._starting = false;
    }
    setupRound(index) {
      this.roundIndex = index;
      this.currentPair = getPairForRound(index, this.preferredMode);
      this.sortedInRound = 0;
      this.roundQueue = this.currentPair.wordIds.map((id) => TOY_WORD_MAP[id]).filter((w) => Boolean(w));
      this.redrawGates();
      this.redrawModeButton();
    }
    toggleMode() {
      const nextMode = this.currentPair.mode === "beginning" ? "ending" : "beginning";
      this.preferredMode = nextMode;
      this.clearActiveCrate();
      this.setupRound(0);
      this.showBanner(
        nextMode === "beginning" ? "Beginning Sounds!" : "Ending Sounds!",
        5028031,
        1.6
      );
      this.spawnNextCrate(false);
    }
    setGate(side, fromUser = false) {
      if (this.activeGate === side) {
        if (fromUser) {
          this.soundSys.playGateClack(side);
        }
        return;
      }
      this.activeGate = side;
      this.redrawGates();
      if (fromUser) {
        this.soundSys.playGateClack(side);
        if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
          try {
            navigator.vibrate(12);
          } catch {
          }
        }
      }
    }
    replayCue() {
      if (!this.activeCrate) return;
      this.soundSys.unlockAndStartBgm();
      this.soundSys.playWordCue(
        this.activeCrate.word.word,
        this.currentPair.mode,
        this.activeCrate.isRetry
      );
      this.emitSoundWavesOnCrateAndGate(this.activeCrate.word);
    }
    toggleMute() {
      this.soundSys.toggleMute();
      this.redrawMuteButton();
    }
    clearActiveCrate() {
      if (!this.activeCrate) return;
      this.activeCrate.container.destroy();
      this.activeCrate = null;
    }
    spawnNextCrate(isRetry, retryWord) {
      this.clearActiveCrate();
      let word = retryWord;
      if (!word) {
        if (this.roundQueue.length === 0) {
          this.roundIndex++;
          this.setupRound(this.roundIndex);
        }
        word = this.roundQueue.shift() ?? TOY_WORDS[0];
      }
      const L = this.layout;
      const container = this.add.container(L.cx, L.beltTopY + 12).setDepth(40);
      const glowRing = this.add.circle(0, 0, L.crateSize * 0.62, word.accentColor, 0.22).setStrokeStyle(3, 16774870, 0.9);
      const scale = L.crateSize / 256;
      const baseSprite = this.add.image(0, 0, "crate_base").setScale(scale);
      const toySprite = this.add.image(0, -4, word.spriteKey).setScale(scale * 0.56);
      const wordLabel = this.add.text(0, L.crateSize * 0.44, word.word.toUpperCase(), {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: L.isCompact ? "14px" : "16px",
        color: "#3f2818",
        stroke: "#fff9ed",
        strokeThickness: 4
      }).setOrigin(0.5);
      container.add([glowRing, baseSprite, toySprite, wordLabel]);
      container.setInteractive(
        new import_phaser.default.Geom.Circle(0, 0, L.crateSize * 0.55),
        import_phaser.default.Geom.Circle.Contains
      );
      container.on("pointerdown", () => {
        if (this.screenState === "playing") {
          this.replayCue();
        }
      });
      this.activeCrate = {
        word,
        container,
        glowRing,
        baseSprite,
        toySprite,
        wordLabel,
        phase: "rolling",
        progress: 0,
        targetSide: this.activeGate,
        holdTimer: 0,
        isRetry,
        startX: L.cx,
        startY: L.beltTopY + 12
      };
      this.soundSys.playWordCue(word.word, this.currentPair.mode, isRetry);
      this.emitSoundWavesOnCrateAndGate(word);
    }
    emitSoundWavesOnCrateAndGate(word) {
      const L = this.layout;
      const crateX = this.activeCrate ? this.activeCrate.container.x : L.cx;
      const crateY = this.activeCrate ? this.activeCrate.container.y : L.beltTopY + 30;
      for (let i = 0; i < 3; i++) {
        this.waveRings.push({
          x: crateX,
          y: crateY,
          radius: 18 + i * 16,
          maxRadius: L.crateSize * 1.15 + i * 22,
          alpha: 0.9 - i * 0.18,
          color: word.accentColor,
          lineWidth: 5 - i
        });
      }
      const targetLetter = getTargetLetter(word, this.currentPair.mode);
      const matchX = targetLetter === this.currentPair.leftLetter ? L.leftGateX : L.rightGateX;
      this.waveRings.push({
        x: matchX,
        y: L.chuteY,
        radius: 26,
        maxRadius: L.gateW * 0.72,
        alpha: 0.65,
        color: 5754821,
        lineWidth: 4
      });
    }
    spawnSparkles(x, y, count) {
      const palette = [16769126, 8050639, 15887677, 16752324, 16777215];
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.4;
        const speed = 75 + Math.random() * 140;
        this.sparkles.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 35,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.35,
          size: 5 + Math.random() * 6,
          color: palette[i % palette.length],
          rotation: Math.random() * Math.PI,
          vRot: (Math.random() - 0.5) * 8
        });
      }
    }
    showBanner(text, color, duration = 1.8) {
      this.bannerText.setText(text);
      const padX = 28;
      const bw = Math.max(220, this.bannerText.width + padX * 2);
      const bh = this.layout.isCompact ? 42 : 52;
      this.bannerBg.clear();
      this.bannerBg.fillStyle(color, 0.95);
      this.bannerBg.lineStyle(4, 16775403, 1);
      this.bannerBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 18);
      this.bannerBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 18);
      this.bannerContainer.setVisible(true).setScale(1).setAlpha(1);
      this.bannerTimer = duration;
    }
    updateHudText() {
      this.scoreText.setText(`Sorted: ${this.score}`);
      this.streakText.setText(this.streak >= 3 ? `Streak: ${this.streak} \u266A` : `Streak: ${this.streak}`);
      this.layoutHud();
    }
    stepSimulation(dt) {
      this.elapsed += dt;
      this.beltOffset += dt * (this.screenState === "playing" ? 54 : 26);
      const targetAngle = this.activeGate === "left" ? -0.62 : 0.62;
      this.diverterAngle = import_phaser.default.Math.Linear(this.diverterAngle, targetAngle, Math.min(1, dt * 14));
      this.dispatcherBounce = Math.max(0, this.dispatcherBounce - dt * 2.8);
      const idleBob = Math.sin(this.elapsed * 3.4) * 3.5;
      const cheerHop = Math.sin(this.dispatcherBounce * Math.PI) * 18;
      this.dispatcherSprite.setY(this.dispatcherBaseY + idleBob - cheerHop);
      this.soundSys.updateRhythmicCrescendo(dt, this.streak, this.screenState === "playing");
      if (this.bannerTimer > 0) {
        this.bannerTimer -= dt;
        if (this.bannerTimer <= 0.25) {
          this.bannerContainer.setAlpha(Math.max(0, this.bannerTimer / 0.25));
        }
        if (this.bannerTimer <= 0) {
          this.bannerContainer.setVisible(false);
        }
      }
      if (this.screenState === "playing") {
        if (this.activeCrate) {
          this.updateCrate(dt, this.activeCrate);
        } else {
          this.spawnDelay -= dt;
          if (this.spawnDelay <= 0) {
            this.spawnNextCrate(false);
          }
        }
      }
      for (let i = this.waveRings.length - 1; i >= 0; i--) {
        const r = this.waveRings[i];
        r.radius += dt * 110;
        r.alpha -= dt * 0.95;
        if (r.alpha <= 0 || r.radius >= r.maxRadius) {
          this.waveRings.splice(i, 1);
        }
      }
      for (let i = this.sparkles.length - 1; i >= 0; i--) {
        const p = this.sparkles[i];
        p.life += dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 190 * dt;
        p.rotation += p.vRot * dt;
        if (p.life >= p.maxLife) {
          this.sparkles.splice(i, 1);
        }
      }
      this.drawDynamicWorkshop();
      this.drawFxLayer();
    }
    updateCrate(dt, crate) {
      const L = this.layout;
      const beltSpeed = 0.23;
      if (crate.phase === "rolling") {
        crate.progress += dt * beltSpeed;
        const t = Math.min(crate.progress, 1);
        crate.container.x = L.cx + Math.sin(this.elapsed * 5) * 1.2;
        crate.container.y = import_phaser.default.Math.Linear(L.beltTopY + 12, L.junctionY, t);
        crate.glowRing.setScale(1 + Math.sin(this.elapsed * 6) * 0.06);
        if (crate.progress >= 1) {
          crate.phase = "diverting";
          crate.progress = 0;
          crate.targetSide = this.activeGate;
          crate.startX = crate.container.x;
          crate.startY = crate.container.y;
        }
      } else if (crate.phase === "diverting") {
        crate.progress += dt * 1.65;
        const t = Math.min(crate.progress, 1);
        const ease = 1 - Math.pow(1 - t, 2);
        const destX = crate.targetSide === "left" ? L.leftGateX : L.rightGateX;
        crate.container.x = import_phaser.default.Math.Linear(crate.startX, destX, ease);
        crate.container.y = import_phaser.default.Math.Linear(crate.startY, L.chuteY, ease);
        if (crate.progress >= 1) {
          this.evaluateCrateAtGate(crate);
        }
      } else if (crate.phase === "celebrating") {
        crate.progress += dt * 2.1;
        const t = Math.min(crate.progress, 1);
        crate.container.setScale(1 + t * 0.25);
        crate.container.setAlpha(1 - t);
        if (crate.progress >= 1) {
          this.clearActiveCrate();
          this.spawnDelay = 0.45;
        }
      } else if (crate.phase === "holding") {
        crate.progress += dt * 1.8;
        const t = Math.min(crate.progress, 1);
        const bounceEase = 1 - Math.pow(1 - t, 3);
        crate.container.x = import_phaser.default.Math.Linear(crate.startX, L.cx, bounceEase);
        crate.container.y = import_phaser.default.Math.Linear(crate.startY, L.holdY, bounceEase);
        if (crate.progress >= 1) {
          crate.holdTimer -= dt;
          crate.container.setScale(1 + Math.sin(this.elapsed * 7) * 0.04);
          if (crate.holdTimer <= 0) {
            crate.phase = "returning";
            crate.progress = 0;
            crate.startX = crate.container.x;
            crate.startY = crate.container.y;
            crate.isRetry = true;
            this.soundSys.playWordCue(crate.word.word, this.currentPair.mode, true);
            this.emitSoundWavesOnCrateAndGate(crate.word);
          }
        }
      } else if (crate.phase === "returning") {
        crate.progress += dt * 0.95;
        const t = Math.min(crate.progress, 1);
        const arcX = L.cx - L.beltWidth * 0.95 * Math.sin(Math.PI * t);
        const arcY = import_phaser.default.Math.Linear(L.holdY, L.beltTopY + 12, t);
        crate.container.setPosition(arcX, arcY).setScale(1);
        if (crate.progress >= 1) {
          crate.phase = "rolling";
          crate.progress = 0;
        }
      }
    }
    evaluateCrateAtGate(crate) {
      const L = this.layout;
      const chosenLetter = crate.targetSide === "left" ? this.currentPair.leftLetter : this.currentPair.rightLetter;
      const expectedLetter = getTargetLetter(crate.word, this.currentPair.mode);
      const gateX = crate.targetSide === "left" ? L.leftGateX : L.rightGateX;
      if (chosenLetter === expectedLetter) {
        this.score += 1;
        this.streak += 1;
        this.sortedInRound += 1;
        this.dispatcherBounce = 1;
        if (this.score > this.bestScore) {
          this.bestScore = this.score;
        }
        if (this.streak > this.bestStreak) {
          this.bestStreak = this.streak;
        }
        this.soundSys.playCorrectMatch(
          crate.word.word,
          expectedLetter,
          this.currentPair.mode,
          this.streak
        );
        for (let i = 0; i < 3; i++) {
          this.waveRings.push({
            x: gateX,
            y: L.chuteY,
            radius: 22 + i * 18,
            maxRadius: L.gateW * 1.15 + i * 24,
            alpha: 0.95 - i * 0.2,
            color: 16769126,
            lineWidth: 6 - i
          });
        }
        this.spawnSparkles(gateX, L.chuteY, 14 + Math.min(this.streak * 2, 12));
        const verb = this.currentPair.mode === "beginning" ? "starts with" : "ends with";
        const streakTag = this.streak >= 3 ? `  \u2605 ${this.streak} in a row!` : "";
        this.showBanner(`${crate.word.word} ${verb} ${expectedLetter}!${streakTag}`, 4106382, 1.9);
        crate.phase = "celebrating";
        crate.progress = 0;
        void saveState("soundwave_sorter_records", {
          bestScore: this.bestScore,
          bestStreak: this.bestStreak
        });
        if (this.sortedInRound >= 4) {
          this.roundIndex += 1;
          this.setupRound(this.roundIndex);
          this.soundSys.playRoundFanfare();
        }
        this.updateHudText();
      } else {
        this.streak = 0;
        this.soundSys.playGentleBounce();
        this.showBanner(`Listen again to "${crate.word.word}"!`, 15111493, 1.5);
        crate.phase = "holding";
        crate.progress = 0;
        crate.holdTimer = 0.95;
        crate.startX = crate.container.x;
        crate.startY = crate.container.y;
        this.updateHudText();
      }
    }
    drawFxLayer() {
      const g = this.fxGfx;
      g.clear();
      for (const r of this.waveRings) {
        g.lineStyle(Math.max(1.5, r.lineWidth), r.color, Math.max(0, r.alpha));
        g.strokeCircle(r.x, r.y, r.radius);
      }
      for (const p of this.sparkles) {
        const alpha = Math.max(0, 1 - p.life / p.maxLife);
        g.fillStyle(p.color, alpha);
        const s = p.size;
        g.fillTriangle(p.x, p.y - s, p.x + s * 0.45, p.y, p.x, p.y + s);
        g.fillTriangle(p.x, p.y - s, p.x - s * 0.45, p.y, p.x, p.y + s);
        g.fillTriangle(p.x - s, p.y, p.x, p.y + s * 0.45, p.x + s, p.y);
        g.fillTriangle(p.x - s, p.y, p.x, p.y - s * 0.45, p.x + s, p.y);
      }
    }
    pollHardwareGamepad() {
      if (typeof navigator === "undefined" || typeof navigator.getGamepads !== "function") return;
      const pads = navigator.getGamepads();
      const pad = pads?.[0];
      if (!pad) return;
      const leftDown = (pad.axes?.[0] ?? 0) < -0.5 || Boolean(pad.buttons?.[14]?.pressed);
      const rightDown = (pad.axes?.[0] ?? 0) > 0.5 || Boolean(pad.buttons?.[15]?.pressed);
      const aDown = Boolean(pad.buttons?.[0]?.pressed);
      if (leftDown && !this.prevGamepadLeft && this.screenState === "playing") {
        this.setGate("left", true);
      }
      if (rightDown && !this.prevGamepadRight && this.screenState === "playing") {
        this.setGate("right", true);
      }
      if (aDown && !this.prevGamepadA) {
        if (this.screenState === "title") {
          this.startGame();
        } else if (this.screenState === "playing") {
          this.replayCue();
        }
      }
      this.prevGamepadLeft = leftDown;
      this.prevGamepadRight = rightDown;
      this.prevGamepadA = aDown;
    }
    update(_time, delta) {
      if (this.paused) return;
      this.pollHardwareGamepad();
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    getStateSnapshot() {
      return {
        screen: this.screenState,
        score: this.score,
        bestScore: this.bestScore,
        streak: this.streak,
        bestStreak: this.bestStreak,
        lives: 3,
        mode: this.currentPair.mode,
        round: this.roundIndex + 1,
        activeGate: this.activeGate,
        leftLetter: this.currentPair.leftLetter,
        rightLetter: this.currentPair.rightLetter,
        currentWord: this.activeCrate?.word.word ?? null,
        muted: this.soundSys?.isMuted() ?? false,
        player: {
          activeGate: this.activeGate,
          streak: this.streak
        }
      };
    }
    registerWindowHandle() {
      const scene = this;
      const handle = {
        get state() {
          return scene.getStateSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            scene.stepSimulation(stepDt);
          }
        },
        pause() {
          scene.paused = true;
          scene.soundSys?.setBeltHumActive(false);
        },
        resume() {
          scene.paused = false;
          if (scene.screenState === "playing") {
            scene.soundSys?.setBeltHumActive(true);
          }
        },
        setGate(side) {
          scene.setGate(side, true);
        },
        replayCue() {
          scene.replayCue();
        },
        toggleMute() {
          scene.toggleMute();
        },
        toggleMode() {
          scene.toggleMode();
        },
        startGame() {
          scene.startGame();
        }
      };
      window.game = handle;
    }
  };

  // src/main.ts
  async function boot() {
    if (typeof document !== "undefined" && "fonts" in document) {
      try {
        await Promise.race([
          Promise.all([
            document.fonts.load('400 36px "LilitaOne"'),
            document.fonts.load('400 18px "VarelaRound"'),
            document.fonts.ready
          ]),
          new Promise((resolve) => setTimeout(resolve, 1500))
        ]);
      } catch {
      }
    }
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      backgroundColor: "#e9cfa8",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [WorkshopScene]
    };
    new import_phaser2.default.Game(config);
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWdpWUEwci9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvV29ya3Nob3BTY2VuZS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvL3NvdW5kU3lzdGVtLnRzIiwgIi4uL3NyYy9kYXRhL3Bob25lbWVzLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFdvcmtzaG9wU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Xb3Jrc2hvcFNjZW5lJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKHR5cGVvZiBkb2N1bWVudCAhPT0gJ3VuZGVmaW5lZCcgJiYgJ2ZvbnRzJyBpbiBkb2N1bWVudCkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBQcm9taXNlLmFsbChbXG4gICAgICAgICAgZG9jdW1lbnQuZm9udHMubG9hZCgnNDAwIDM2cHggXCJMaWxpdGFPbmVcIicpLFxuICAgICAgICAgIGRvY3VtZW50LmZvbnRzLmxvYWQoJzQwMCAxOHB4IFwiVmFyZWxhUm91bmRcIicpLFxuICAgICAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgICBdKSxcbiAgICAgICAgbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgMTUwMCkpLFxuICAgICAgXSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBQcm9jZWVkIGV2ZW4gaWYgZm9udCByZWFkaW5lc3MgcmVqZWN0c1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLXJvb3QnLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyNlOWNmYTgnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW1dvcmtzaG9wU2NlbmVdLFxuICB9O1xuXG4gIG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgV29ya3Nob3BTb3VuZFN5c3RlbSB9IGZyb20gJy4uL2F1ZGlvL3NvdW5kU3lzdGVtJztcbmltcG9ydCB7XG4gIGdldFBhaXJGb3JSb3VuZCxcbiAgZ2V0VGFyZ2V0TGV0dGVyLFxuICBUT1lfV09SRF9NQVAsXG4gIFRPWV9XT1JEUyxcbn0gZnJvbSAnLi4vZGF0YS9waG9uZW1lcyc7XG5pbXBvcnQgdHlwZSB7XG4gIEdhbWVIYW5kbGUsXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBHYXRlUGFpcixcbiAgR2F0ZVNpZGUsXG4gIFBob25lbWVNb2RlLFxuICBTY3JlZW5TdGF0ZSxcbiAgVG95V29yZCxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG50eXBlIENyYXRlUGhhc2UgPSAncm9sbGluZycgfCAnZGl2ZXJ0aW5nJyB8ICdob2xkaW5nJyB8ICdyZXR1cm5pbmcnIHwgJ2NlbGVicmF0aW5nJztcblxuaW50ZXJmYWNlIEFjdGl2ZUNyYXRlIHtcbiAgd29yZDogVG95V29yZDtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBnbG93UmluZzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgYmFzZVNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB0b3lTcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgd29yZExhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcGhhc2U6IENyYXRlUGhhc2U7XG4gIHByb2dyZXNzOiBudW1iZXI7IC8vIDAuLjEgYWxvbmcgY3VycmVudCBzZWdtZW50XG4gIHRhcmdldFNpZGU6IEdhdGVTaWRlO1xuICBob2xkVGltZXI6IG51bWJlcjtcbiAgaXNSZXRyeTogYm9vbGVhbjtcbiAgc3RhcnRYOiBudW1iZXI7XG4gIHN0YXJ0WTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgV2F2ZVJpbmcge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIG1heFJhZGl1czogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBsaW5lV2lkdGg6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFNwYXJrbGVQYXJ0aWNsZSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICByb3RhdGlvbjogbnVtYmVyO1xuICB2Um90OiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBMYXlvdXRNZXRyaWNzIHtcbiAgdzogbnVtYmVyO1xuICBoOiBudW1iZXI7XG4gIGN4OiBudW1iZXI7XG4gIGh1ZFk6IG51bWJlcjtcbiAgYmVsdFRvcFk6IG51bWJlcjtcbiAganVuY3Rpb25ZOiBudW1iZXI7XG4gIGNodXRlWTogbnVtYmVyO1xuICBob2xkWTogbnVtYmVyO1xuICBiZWx0V2lkdGg6IG51bWJlcjtcbiAgbGVmdEdhdGVYOiBudW1iZXI7XG4gIHJpZ2h0R2F0ZVg6IG51bWJlcjtcbiAgZ2F0ZVc6IG51bWJlcjtcbiAgZ2F0ZUg6IG51bWJlcjtcbiAgY3JhdGVTaXplOiBudW1iZXI7XG4gIGRpc3BhdGNoZXJYOiBudW1iZXI7XG4gIGRpc3BhdGNoZXJZOiBudW1iZXI7XG4gIHJlcGxheUJ0blg6IG51bWJlcjtcbiAgcmVwbGF5QnRuWTogbnVtYmVyO1xuICBpc0NvbXBhY3Q6IGJvb2xlYW47XG4gIGlzQ29hcnNlUG9pbnRlcjogYm9vbGVhbjtcbn1cblxuaW50ZXJmYWNlIFNhdmVkUHJvZ3Jlc3Mge1xuICBiZXN0U2NvcmU6IG51bWJlcjtcbiAgYmVzdFN0cmVhazogbnVtYmVyO1xufVxuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVkUHJvZ3Jlc3MgPSB7XG4gIGJlc3RTY29yZTogMCxcbiAgYmVzdFN0cmVhazogMCxcbn07XG5cbmV4cG9ydCBjbGFzcyBXb3Jrc2hvcFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzb3VuZFN5cyE6IFdvcmtzaG9wU291bmRTeXN0ZW07XG4gIHByaXZhdGUgc2NyZWVuU3RhdGU6IFNjcmVlblN0YXRlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgYmVzdFNjb3JlID0gMDtcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIGJlc3RTdHJlYWsgPSAwO1xuICBwcml2YXRlIHJvdW5kSW5kZXggPSAwO1xuICBwcml2YXRlIHByZWZlcnJlZE1vZGU6IFBob25lbWVNb2RlIHwgdW5kZWZpbmVkID0gdW5kZWZpbmVkO1xuICBwcml2YXRlIGN1cnJlbnRQYWlyOiBHYXRlUGFpciA9IGdldFBhaXJGb3JSb3VuZCgwKTtcbiAgcHJpdmF0ZSByb3VuZFF1ZXVlOiBUb3lXb3JkW10gPSBbXTtcbiAgcHJpdmF0ZSBzb3J0ZWRJblJvdW5kID0gMDtcbiAgcHJpdmF0ZSBhY3RpdmVHYXRlOiBHYXRlU2lkZSA9ICdsZWZ0JztcbiAgcHJpdmF0ZSBkaXZlcnRlckFuZ2xlID0gLTAuNTg7XG4gIHByaXZhdGUgYmVsdE9mZnNldCA9IDA7XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgc3Bhd25EZWxheSA9IDA7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgX3N0YXJ0aW5nID0gZmFsc2U7XG4gIHByaXZhdGUgdW5zdWJzY3JpYmVBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcHJldkdhbWVwYWRMZWZ0ID0gZmFsc2U7XG4gIHByaXZhdGUgcHJldkdhbWVwYWRSaWdodCA9IGZhbHNlO1xuICBwcml2YXRlIHByZXZHYW1lcGFkQSA9IGZhbHNlO1xuXG4gIHByaXZhdGUgbGF5b3V0ITogTGF5b3V0TWV0cmljcztcbiAgcHJpdmF0ZSBhY3RpdmVDcmF0ZTogQWN0aXZlQ3JhdGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB3YXZlUmluZ3M6IFdhdmVSaW5nW10gPSBbXTtcbiAgcHJpdmF0ZSBzcGFya2xlczogU3BhcmtsZVBhcnRpY2xlW10gPSBbXTtcblxuICAvLyBWaXN1YWwgbGF5ZXJzXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBmYWN0b3J5R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGR5bmFtaWNHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZGlzcGF0Y2hlclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBkaXNwYXRjaGVyQmFzZVkgPSAwO1xuICBwcml2YXRlIGRpc3BhdGNoZXJCb3VuY2UgPSAwO1xuXG4gIC8vIEludGVyYWN0aXZlIGdhdGVzXG4gIHByaXZhdGUgbGVmdEdhdGVDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGxlZnRHYXRlQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbGVmdEdhdGVMZXR0ZXJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGVmdEdhdGVQaG9uZW1lVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxlZnRHYXRlSGludFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIHJpZ2h0R2F0ZUNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgcmlnaHRHYXRlQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcmlnaHRHYXRlTGV0dGVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHJpZ2h0R2F0ZVBob25lbWVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcmlnaHRHYXRlSGludFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBIb2xkaW5nIHpvbmUgbGFiZWxcbiAgcHJpdmF0ZSBob2xkTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBSZXBsYXkgY3VlIGJ1dHRvblxuICBwcml2YXRlIHJlcGxheUNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgcmVwbGF5QmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcmVwbGF5VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIEhVRFxuICBwcml2YXRlIGh1ZENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbW9kZUJ0bkNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbW9kZUJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG1vZGVCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2NvcmVQaWxsQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc2NvcmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3RyZWFrUGlsbEJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHN0cmVha1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtdXRlQnRuQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtdXRlQnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbXV0ZUJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBGbG9hdGluZyBmZWVkYmFjayBiYW5uZXJcbiAgcHJpdmF0ZSBiYW5uZXJDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGJhbm5lckJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGJhbm5lclRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBiYW5uZXJUaW1lciA9IDA7XG5cbiAgLy8gVGl0bGUgb3ZlcmxheVxuICBwcml2YXRlIHRpdGxlQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB0aXRsZUJhY2tkcm9wITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSB0aXRsZUNhcmRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdGl0bGVIZWFkaW5nITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdGl0bGVTdWIhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBwbGF5QnRuQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBwbGF5QnRuR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBsYXlCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdGl0bGVCZXN0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdXb3Jrc2hvcFNjZW5lJyk7XG4gIH1cblxuICBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMuX3N0YXJ0aW5nID0gZmFsc2U7XG4gICAgdGhpcy5zY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMucm91bmRJbmRleCA9IDA7XG4gICAgdGhpcy5wcmVmZXJyZWRNb2RlID0gdW5kZWZpbmVkO1xuICAgIHRoaXMuY3VycmVudFBhaXIgPSBnZXRQYWlyRm9yUm91bmQoMCk7XG4gICAgdGhpcy5yb3VuZFF1ZXVlID0gW107XG4gICAgdGhpcy5zb3J0ZWRJblJvdW5kID0gMDtcbiAgICB0aGlzLmFjdGl2ZUdhdGUgPSAnbGVmdCc7XG4gICAgdGhpcy5kaXZlcnRlckFuZ2xlID0gLTAuNTg7XG4gICAgdGhpcy5iZWx0T2Zmc2V0ID0gMDtcbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuICAgIHRoaXMuc3Bhd25EZWxheSA9IDA7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmFjdGl2ZUNyYXRlID0gbnVsbDtcbiAgICB0aGlzLndhdmVSaW5ncyA9IFtdO1xuICAgIHRoaXMuc3BhcmtsZXMgPSBbXTtcbiAgICB0aGlzLmJhbm5lclRpbWVyID0gMDtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd3b3Jrc2hvcF9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvd29ya3Nob3BfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjcmF0ZV9iYXNlJywgJ2Fzc2V0cy9zcHJpdGVzL2NyYXRlX2Jhc2UucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdkaXNwYXRjaGVyJywgJ2Fzc2V0cy9zcHJpdGVzL2Rpc3BhdGNoZXIucG5nJyk7XG4gICAgZm9yIChjb25zdCBpdGVtIG9mIFRPWV9XT1JEUykge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKGl0ZW0uc3ByaXRlS2V5LCBgYXNzZXRzL3Nwcml0ZXMvJHtpdGVtLnNwcml0ZUtleX0ucG5nYCk7XG4gICAgfVxuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zb3VuZFN5cykge1xuICAgICAgdGhpcy5zb3VuZFN5cyA9IG5ldyBXb3Jrc2hvcFNvdW5kU3lzdGVtKCk7XG4gICAgfVxuICAgIHZvaWQgdGhpcy5zb3VuZFN5cy5wcmVsb2FkKCk7XG5cbiAgICB0aGlzLmxheW91dCA9IHRoaXMuY29tcHV0ZUxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICAvLyAxLiBXb3Jrc2hvcCBiYWNrZ3JvdW5kXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UodGhpcy5sYXlvdXQuY3gsIHRoaXMubGF5b3V0LmggKiAwLjUsICd3b3Jrc2hvcF9iZycpLnNldERlcHRoKDApO1xuXG4gICAgLy8gMi4gU3RhdGljICYgZHluYW1pYyBjb252ZXlvci93b3Jrc2hvcCBncmFwaGljc1xuICAgIHRoaXMuZmFjdG9yeUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTApO1xuICAgIHRoaXMuZHluYW1pY0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjApO1xuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDYwKTtcblxuICAgIC8vIDMuIEhvbGRpbmcgem9uZSBjYXB0aW9uXG4gICAgdGhpcy5ob2xkTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0xpc3Rlbi1BZ2FpbiBCYXknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnIzRlMzkyNycsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDIyKTtcblxuICAgIC8vIDQuIERpc3BhdGNoZXIgbWFzY290XG4gICAgdGhpcy5kaXNwYXRjaGVyU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnZGlzcGF0Y2hlcicpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC43MilcbiAgICAgIC5zZXREZXB0aCgyOCk7XG5cbiAgICAvLyA1LiBMZWZ0ICYgUmlnaHQgcGhvbmV0aWMgZGl2ZXJ0ZXIgZ2F0ZXNcbiAgICB0aGlzLmNyZWF0ZUdhdGVXaWRnZXRzKCk7XG5cbiAgICAvLyA2LiBSZXBsYXkgd29yZCBjdWUgYnV0dG9uXG4gICAgdGhpcy5jcmVhdGVSZXBsYXlCdXR0b24oKTtcblxuICAgIC8vIDcuIFRvcCBIVURcbiAgICB0aGlzLmNyZWF0ZUh1ZCgpO1xuXG4gICAgLy8gOC4gRmxvYXRpbmcgZmVlZGJhY2sgYmFubmVyXG4gICAgdGhpcy5jcmVhdGVGZWVkYmFja0Jhbm5lcigpO1xuXG4gICAgLy8gOS4gVGl0bGUgb3ZlcmxheSBvdmVyIGxpdmUgYW5pbWF0ZWQgc2NlbmVcbiAgICB0aGlzLmNyZWF0ZVRpdGxlT3ZlcmxheSgpO1xuXG4gICAgLy8gQXBwbHkgaW5pdGlhbCByZXNwb25zaXZlIGxheW91dFxuICAgIHRoaXMuYXBwbHlMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgLy8gQmluZCBpbnB1dFxuICAgIHRoaXMuYmluZElucHV0cygpO1xuXG4gICAgLy8gTG9hZCBzYXZlZCBoaWdoIHNjb3JlcyBhc3luY2hyb25vdXNseVxuICAgIHZvaWQgdGhpcy5oeWRyYXRlUHJvZ3Jlc3MoKTtcblxuICAgIC8vIFJlZ2lzdGVyIGF1dG8tc2F2ZVxuICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZT8uKCk7XG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAgICgpID0+ICh7XG4gICAgICAgIGJlc3RTY29yZTogTWF0aC5tYXgodGhpcy5iZXN0U2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgICBiZXN0U3RyZWFrOiBNYXRoLm1heCh0aGlzLmJlc3RTdHJlYWssIHRoaXMuc3RyZWFrKSxcbiAgICAgIH0pLFxuICAgICAgeyBpbnRlcnZhbE1zOiAxMjAwMCwga2V5OiAnc291bmR3YXZlX3NvcnRlcl9yZWNvcmRzJyB9LFxuICAgICk7XG5cbiAgICAvLyBSZXNpemUgbGlzdGVuZXIgd2l0aCBjbGVhbiB0ZWFyZG93blxuICAgIGNvbnN0IG9uUmVzaXplID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmFwcGx5TGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgb25SZXNpemUpO1xuXG4gICAgLy8gV2ViR0wgY29udGV4dCBsb3N0IGd1YXJkXG4gICAgY29uc3QgY2FudmFzID0gdGhpcy5nYW1lLmNhbnZhcztcbiAgICBjb25zdCBvbkNvbnRleHRMb3N0ID0gKGU6IEV2ZW50KSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgfTtcbiAgICBjYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCBvbkNvbnRleHRMb3N0KTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICAgIGNhbnZhcz8ucmVtb3ZlRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIG9uQ29udGV4dExvc3QpO1xuICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlPy4oKTtcbiAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IG51bGw7XG4gICAgICB0aGlzLnNvdW5kU3lzPy5zZXRCZWx0SHVtQWN0aXZlKGZhbHNlKTtcbiAgICAgIHRoaXMuc291bmRTeXM/LmNhbmNlbFNwZWVjaCgpO1xuICAgIH0pO1xuXG4gICAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlXG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBoeWRyYXRlUHJvZ3Jlc3MoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHNhdmVkID0gYXdhaXQgbG9hZFN0YXRlPFNhdmVkUHJvZ3Jlc3M+KCdzb3VuZHdhdmVfc29ydGVyX3JlY29yZHMnLCBERUZBVUxUX1NBVkUpO1xuICAgICAgaWYgKHNhdmVkICYmIHR5cGVvZiBzYXZlZCA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgdGhpcy5iZXN0U2NvcmUgPSBOdW1iZXIuaXNGaW5pdGUoc2F2ZWQuYmVzdFNjb3JlKSA/IE1hdGgubWF4KDAsIHNhdmVkLmJlc3RTY29yZSkgOiAwO1xuICAgICAgICB0aGlzLmJlc3RTdHJlYWsgPSBOdW1iZXIuaXNGaW5pdGUoc2F2ZWQuYmVzdFN0cmVhaykgPyBNYXRoLm1heCgwLCBzYXZlZC5iZXN0U3RyZWFrKSA6IDA7XG4gICAgICAgIGlmICh0aGlzLnRpdGxlQmVzdFRleHQgJiYgdGhpcy5iZXN0U2NvcmUgPiAwKSB7XG4gICAgICAgICAgdGhpcy50aXRsZUJlc3RUZXh0LnNldFRleHQoYEJlc3QgU29ydGVkOiAke3RoaXMuYmVzdFNjb3JlfSAgXHUyMDIyICBCZXN0IFN0cmVhazogJHt0aGlzLmJlc3RTdHJlYWt9YCk7XG4gICAgICAgICAgdGhpcy50aXRsZUJlc3RUZXh0LnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBzdG9yYWdlIGVycm9yc1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZUxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IExheW91dE1ldHJpY3Mge1xuICAgIGNvbnN0IGlzQ29tcGFjdCA9IHcgPCA3MjAgfHwgaCA8IDQ4MDtcbiAgICBjb25zdCBpc0NvYXJzZVBvaW50ZXIgPVxuICAgICAgdHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiZcbiAgICAgIHR5cGVvZiB3aW5kb3cubWF0Y2hNZWRpYSA9PT0gJ2Z1bmN0aW9uJyAmJlxuICAgICAgd2luZG93Lm1hdGNoTWVkaWEoJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcblxuICAgIGNvbnN0IGN4ID0gdyAqIDAuNTtcbiAgICBjb25zdCBodWRZID0gaXNDb21wYWN0ID8gMjYgOiAzNDtcbiAgICBjb25zdCBiZWx0VG9wWSA9IE1hdGgubWF4KGh1ZFkgKyAoaXNDb21wYWN0ID8gMzIgOiA0NCksIGggKiAwLjEzKTtcbiAgICBjb25zdCBqdW5jdGlvblkgPSBoICogKGlzQ29tcGFjdCA/IDAuNTQgOiAwLjU2KTtcbiAgICBjb25zdCBjaHV0ZVkgPSBoICogKGlzQ29tcGFjdCA/IDAuNzIgOiAwLjczKTtcbiAgICBjb25zdCBob2xkWSA9IGggKiAoaXNDb21wYWN0ID8gMC44OCA6IDAuODg1KTtcblxuICAgIGNvbnN0IG1pbkRpbSA9IE1hdGgubWluKHcsIGgpO1xuICAgIGNvbnN0IGJlbHRXaWR0aCA9IFBoYXNlci5NYXRoLkNsYW1wKG1pbkRpbSAqIDAuMjEsIDkyLCAxNTIpO1xuICAgIGNvbnN0IGdhdGVTcHJlYWQgPSBQaGFzZXIuTWF0aC5DbGFtcCh3ICogMC4yNiwgYmVsdFdpZHRoICogMS4wNSwgTWF0aC5taW4odyAqIDAuMzQsIDI5MCkpO1xuICAgIGNvbnN0IGxlZnRHYXRlWCA9IGN4IC0gZ2F0ZVNwcmVhZDtcbiAgICBjb25zdCByaWdodEdhdGVYID0gY3ggKyBnYXRlU3ByZWFkO1xuICAgIGNvbnN0IGdhdGVXID0gUGhhc2VyLk1hdGguQ2xhbXAodyAqIDAuMTcsIDEwOCwgMTc2KTtcbiAgICBjb25zdCBnYXRlSCA9IFBoYXNlci5NYXRoLkNsYW1wKGggKiAwLjE3LCA3NCwgMTE0KTtcbiAgICBjb25zdCBjcmF0ZVNpemUgPSBQaGFzZXIuTWF0aC5DbGFtcChiZWx0V2lkdGggKiAwLjgyLCA3NCwgMTE2KTtcblxuICAgIGNvbnN0IHNpZGVPZmZzZXQgPSBNYXRoLm1pbih3ICogMC4yNywgZ2F0ZVNwcmVhZCArIDEyKTtcbiAgICBjb25zdCBkaXNwYXRjaGVyWCA9IE1hdGgubWluKHcgLSA2NCwgY3ggKyBzaWRlT2Zmc2V0KTtcbiAgICBjb25zdCBkaXNwYXRjaGVyWSA9IChiZWx0VG9wWSArIGp1bmN0aW9uWSkgKiAwLjUyO1xuICAgIGNvbnN0IHJlcGxheUJ0blggPSBNYXRoLm1heCg2OCwgY3ggLSBzaWRlT2Zmc2V0KTtcbiAgICBjb25zdCByZXBsYXlCdG5ZID0gKGJlbHRUb3BZICsganVuY3Rpb25ZKSAqIDAuNTI7XG5cbiAgICByZXR1cm4ge1xuICAgICAgdyxcbiAgICAgIGgsXG4gICAgICBjeCxcbiAgICAgIGh1ZFksXG4gICAgICBiZWx0VG9wWSxcbiAgICAgIGp1bmN0aW9uWSxcbiAgICAgIGNodXRlWSxcbiAgICAgIGhvbGRZLFxuICAgICAgYmVsdFdpZHRoLFxuICAgICAgbGVmdEdhdGVYLFxuICAgICAgcmlnaHRHYXRlWCxcbiAgICAgIGdhdGVXLFxuICAgICAgZ2F0ZUgsXG4gICAgICBjcmF0ZVNpemUsXG4gICAgICBkaXNwYXRjaGVyWCxcbiAgICAgIGRpc3BhdGNoZXJZLFxuICAgICAgcmVwbGF5QnRuWCxcbiAgICAgIHJlcGxheUJ0blksXG4gICAgICBpc0NvbXBhY3QsXG4gICAgICBpc0NvYXJzZVBvaW50ZXIsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlR2F0ZVdpZGdldHMoKTogdm9pZCB7XG4gICAgLy8gTGVmdCBHYXRlXG4gICAgdGhpcy5sZWZ0R2F0ZUNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgzMik7XG4gICAgdGhpcy5sZWZ0R2F0ZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmxlZnRHYXRlTGV0dGVyVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMTAsICdDJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICc0MnB4JyxcbiAgICAgICAgY29sb3I6ICcjM2YyODE4JyxcbiAgICAgICAgc3Ryb2tlOiAnI2ZmZjllZCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5sZWZ0R2F0ZVBob25lbWVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDIyLCAnL2svJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyM1YTNkMjcnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5sZWZ0R2F0ZUhpbnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDQ0LCAnXHUyNUMwIEEgLyBMZWZ0Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyM2YjRjMzInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmxlZnRHYXRlQ29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLmxlZnRHYXRlQmcsXG4gICAgICB0aGlzLmxlZnRHYXRlTGV0dGVyVGV4dCxcbiAgICAgIHRoaXMubGVmdEdhdGVQaG9uZW1lVGV4dCxcbiAgICAgIHRoaXMubGVmdEdhdGVIaW50VGV4dCxcbiAgICBdKTtcbiAgICB0aGlzLmxlZnRHYXRlQ29udGFpbmVyLnNldEludGVyYWN0aXZlKFxuICAgICAgbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgtOTUsIC02MCwgMTkwLCAxMjApLFxuICAgICAgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zLFxuICAgICk7XG4gICAgdGhpcy5sZWZ0R2F0ZUNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuc2V0R2F0ZSgnbGVmdCcsIHRydWUpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gUmlnaHQgR2F0ZVxuICAgIHRoaXMucmlnaHRHYXRlQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDMyKTtcbiAgICB0aGlzLnJpZ2h0R2F0ZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnJpZ2h0R2F0ZUxldHRlclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTEwLCAnUycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnNDJweCcsXG4gICAgICAgIGNvbG9yOiAnIzNmMjgxOCcsXG4gICAgICAgIHN0cm9rZTogJyNmZmY5ZWQnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMucmlnaHRHYXRlUGhvbmVtZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMjIsICcvcy8nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnIzVhM2QyNycsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnJpZ2h0R2F0ZUhpbnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDQ0LCAnRCAvIFJpZ2h0IFx1MjVCNicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjNmI0YzMyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5yaWdodEdhdGVDb250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMucmlnaHRHYXRlQmcsXG4gICAgICB0aGlzLnJpZ2h0R2F0ZUxldHRlclRleHQsXG4gICAgICB0aGlzLnJpZ2h0R2F0ZVBob25lbWVUZXh0LFxuICAgICAgdGhpcy5yaWdodEdhdGVIaW50VGV4dCxcbiAgICBdKTtcbiAgICB0aGlzLnJpZ2h0R2F0ZUNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZShcbiAgICAgIG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoLTk1LCAtNjAsIDE5MCwgMTIwKSxcbiAgICAgIFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWlucyxcbiAgICApO1xuICAgIHRoaXMucmlnaHRHYXRlQ29udGFpbmVyLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5zZXRHYXRlKCdyaWdodCcsIHRydWUpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVSZXBsYXlCdXR0b24oKTogdm9pZCB7XG4gICAgdGhpcy5yZXBsYXlDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMzUpO1xuICAgIHRoaXMucmVwbGF5QmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMucmVwbGF5VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnXHVEODNEXHVERDBBIEhlYXIgV29yZCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmRmNycsXG4gICAgICAgIHN0cm9rZTogJyMyYzVjNjMnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMucmVwbGF5Q29udGFpbmVyLmFkZChbdGhpcy5yZXBsYXlCZywgdGhpcy5yZXBsYXlUZXh0XSk7XG4gICAgdGhpcy5yZXBsYXlDb250YWluZXIuc2V0SW50ZXJhY3RpdmUoXG4gICAgICBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC03OCwgLTI4LCAxNTYsIDU2KSxcbiAgICAgIFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWlucyxcbiAgICApO1xuICAgIHRoaXMucmVwbGF5Q29udGFpbmVyLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5yZXBsYXlDdWUoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSHVkKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDcwKTtcblxuICAgIC8vIE1vZGUgcGlsbCBidXR0b25cbiAgICB0aGlzLm1vZGVCdG5Db250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5tb2RlQnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMubW9kZUJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0JlZ2lubmluZyBTb3VuZHMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyM0NjJjMTgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLm1vZGVCdG5Db250YWluZXIuYWRkKFt0aGlzLm1vZGVCdG5CZywgdGhpcy5tb2RlQnRuVGV4dF0pO1xuICAgIHRoaXMubW9kZUJ0bkNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZShcbiAgICAgIG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoLTk1LCAtMjIsIDE5MCwgNDQpLFxuICAgICAgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zLFxuICAgICk7XG4gICAgdGhpcy5tb2RlQnRuQ29udGFpbmVyLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy50b2dnbGVNb2RlKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBTY29yZSBwaWxsXG4gICAgdGhpcy5zY29yZVBpbGxCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5zY29yZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NvcnRlZDogMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnIzNmMjgxOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gU3RyZWFrIHBpbGxcbiAgICB0aGlzLnN0cmVha1BpbGxCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5zdHJlYWtUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTdHJlYWs6IDAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyM4YzNiMTQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIE11dGUgYnV0dG9uXG4gICAgdGhpcy5tdXRlQnRuQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMubXV0ZUJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLm11dGVCdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdcdUQ4M0RcdUREMEEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGNvbG9yOiAnIzNmMjgxOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMubXV0ZUJ0bkNvbnRhaW5lci5hZGQoW3RoaXMubXV0ZUJ0bkJnLCB0aGlzLm11dGVCdG5UZXh0XSk7XG4gICAgdGhpcy5tdXRlQnRuQ29udGFpbmVyLnNldEludGVyYWN0aXZlKFxuICAgICAgbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgtMjQsIC0yMiwgNDgsIDQ0KSxcbiAgICAgIFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWlucyxcbiAgICApO1xuICAgIHRoaXMubXV0ZUJ0bkNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnRvZ2dsZU11dGUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLm1vZGVCdG5Db250YWluZXIsXG4gICAgICB0aGlzLnNjb3JlUGlsbEJnLFxuICAgICAgdGhpcy5zY29yZVRleHQsXG4gICAgICB0aGlzLnN0cmVha1BpbGxCZyxcbiAgICAgIHRoaXMuc3RyZWFrVGV4dCxcbiAgICAgIHRoaXMubXV0ZUJ0bkNvbnRhaW5lcixcbiAgICBdKTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUZlZWRiYWNrQmFubmVyKCk6IHZvaWQge1xuICAgIHRoaXMuYmFubmVyQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDc1KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmJhbm5lckJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmJhbm5lclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0NhdCBzdGFydHMgd2l0aCBDIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjZweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmVmOCcsXG4gICAgICAgIHN0cm9rZTogJyMzYTIyMTInLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuYmFubmVyQ29udGFpbmVyLmFkZChbdGhpcy5iYW5uZXJCZywgdGhpcy5iYW5uZXJUZXh0XSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVRpdGxlT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEwMCk7XG4gICAgdGhpcy50aXRsZUJhY2tkcm9wID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDAsIDEyODAsIDcyMCwgMHgzYjI0MTQsIDAuNDIpLnNldE9yaWdpbigwKTtcbiAgICB0aGlzLnRpdGxlQ2FyZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICB0aGlzLnRpdGxlSGVhZGluZyA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU291bmQtV2F2ZSBUb3kgU29ydGVyJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICc0NnB4JyxcbiAgICAgICAgY29sb3I6ICcjNDcyYTE0JyxcbiAgICAgICAgc3Ryb2tlOiAnI2ZmZjdlNicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMudGl0bGVTdWIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0xpc3RlbiB0byBlYWNoIHRveSBhbmQgc3dpdGNoIHRoZSBnYXRlIHRvIG1hdGNoIGl0cyBzb3VuZCEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnIzVhM2IyMicsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IDQ0MCB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMudGl0bGVCZXN0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBjb2xvcjogJyMyYzZiNjYnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMucGxheUJ0bkNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLnBsYXlCdG5HZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMucGxheUJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1BMQVknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzMwcHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZlZjgnLFxuICAgICAgICBzdHJva2U6ICcjN2MyZjE0JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnBsYXlCdG5Db250YWluZXIuYWRkKFt0aGlzLnBsYXlCdG5HZngsIHRoaXMucGxheUJ0blRleHRdKTtcbiAgICB0aGlzLnBsYXlCdG5Db250YWluZXIuc2V0SW50ZXJhY3RpdmUoXG4gICAgICBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC0xMTAsIC0zNCwgMjIwLCA2OCksXG4gICAgICBQaGFzZXIuR2VvbS5SZWN0YW5nbGUuQ29udGFpbnMsXG4gICAgKTtcbiAgICB0aGlzLnBsYXlCdG5Db250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIC8vIEFsc28gYWxsb3cgdGFwcGluZyBhbnl3aGVyZSBvbiB0aGUgdGl0bGUgYmFja2Ryb3AgdG8gc3RhcnRcbiAgICB0aGlzLnRpdGxlQmFja2Ryb3Auc2V0SW50ZXJhY3RpdmUoKTtcbiAgICB0aGlzLnRpdGxlQmFja2Ryb3Aub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMudGl0bGVDb250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMudGl0bGVCYWNrZHJvcCxcbiAgICAgIHRoaXMudGl0bGVDYXJkR2Z4LFxuICAgICAgdGhpcy50aXRsZUhlYWRpbmcsXG4gICAgICB0aGlzLnRpdGxlU3ViLFxuICAgICAgdGhpcy50aXRsZUJlc3RUZXh0LFxuICAgICAgdGhpcy5wbGF5QnRuQ29udGFpbmVyLFxuICAgIF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kSW5wdXRzKCk6IHZvaWQge1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUxFRlQnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnKSB0aGlzLnNldEdhdGUoJ2xlZnQnLCB0cnVlKTtcbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1BJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJykgdGhpcy5zZXRHYXRlKCdsZWZ0JywgdHJ1ZSk7XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tUklHSFQnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnKSB0aGlzLnNldEdhdGUoJ3JpZ2h0JywgdHJ1ZSk7XG4gICAgfSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tRCcsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycpIHRoaXMuc2V0R2F0ZSgncmlnaHQnLCB0cnVlKTtcbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAndGl0bGUnKSB7XG4gICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLnJlcGxheUN1ZSgpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUVOVEVSJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICd0aXRsZScpIHtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1NJywgKCkgPT4ge1xuICAgICAgdGhpcy50b2dnbGVNdXRlKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5TGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5sYXlvdXQgPSB0aGlzLmNvbXB1dGVMYXlvdXQodywgaCk7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuXG4gICAgLy8gQ292ZXIgYmFja2dyb3VuZFxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbihMLmN4LCBoICogMC41KS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIERyYXcgc3RhdGljIGNvbnZleW9yIHJhaWxzLCBjaHV0ZXMsIGhvcHBlciwgaG9sZGluZyB6b25lXG4gICAgdGhpcy5kcmF3U3RhdGljV29ya3Nob3AoKTtcblxuICAgIC8vIEhvbGRpbmcgem9uZSBsYWJlbCBjZW50ZXJlZCBjbGVhbmx5IGluc2lkZSB0aGUgTGlzdGVuLUFnYWluIEJheSBtYXRcbiAgICB0aGlzLmhvbGRMYWJlbFxuICAgICAgLnNldFBvc2l0aW9uKEwuY3gsIEwuaG9sZFkpXG4gICAgICAuc2V0Rm9udFNpemUoTC5pc0NvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcpO1xuXG4gICAgLy8gRGlzcGF0Y2hlciBtYXNjb3RcbiAgICBjb25zdCBkaXNwU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChMLmNyYXRlU2l6ZSAvIDE2NSwgMC4zNiwgMC42Nik7XG4gICAgdGhpcy5kaXNwYXRjaGVyQmFzZVkgPSBMLmRpc3BhdGNoZXJZO1xuICAgIHRoaXMuZGlzcGF0Y2hlclNwcml0ZS5zZXRQb3NpdGlvbihMLmRpc3BhdGNoZXJYLCBMLmRpc3BhdGNoZXJZKS5zZXRTY2FsZShkaXNwU2NhbGUpO1xuXG4gICAgLy8gR2F0ZXNcbiAgICB0aGlzLmxlZnRHYXRlQ29udGFpbmVyLnNldFBvc2l0aW9uKEwubGVmdEdhdGVYLCBMLmNodXRlWSk7XG4gICAgdGhpcy5yaWdodEdhdGVDb250YWluZXIuc2V0UG9zaXRpb24oTC5yaWdodEdhdGVYLCBMLmNodXRlWSk7XG4gICAgY29uc3QgbGV0dGVyU2l6ZSA9IEwuaXNDb21wYWN0ID8gJzM2cHgnIDogJzQ4cHgnO1xuICAgIGNvbnN0IHBob25lbWVTaXplID0gTC5pc0NvbXBhY3QgPyAnMTVweCcgOiAnMThweCc7XG4gICAgdGhpcy5sZWZ0R2F0ZUxldHRlclRleHQuc2V0Rm9udFNpemUobGV0dGVyU2l6ZSkuc2V0WSgtTC5nYXRlSCAqIDAuMTQpO1xuICAgIHRoaXMubGVmdEdhdGVQaG9uZW1lVGV4dC5zZXRGb250U2l6ZShwaG9uZW1lU2l6ZSkuc2V0WShMLmdhdGVIICogMC4yNCk7XG4gICAgdGhpcy5sZWZ0R2F0ZUhpbnRUZXh0XG4gICAgICAuc2V0VGV4dChMLmlzQ29hcnNlUG9pbnRlciA/ICdcdTI1QzAgVGFwIExlZnQnIDogJ1x1MjVDMCBBIC8gTGVmdCcpXG4gICAgICAuc2V0WShMLmdhdGVIICogMC41ICsgMTUpXG4gICAgICAuc2V0VmlzaWJsZSghTC5pc0NvbXBhY3QgfHwgTC5pc0NvYXJzZVBvaW50ZXIpO1xuXG4gICAgdGhpcy5yaWdodEdhdGVMZXR0ZXJUZXh0LnNldEZvbnRTaXplKGxldHRlclNpemUpLnNldFkoLUwuZ2F0ZUggKiAwLjE0KTtcbiAgICB0aGlzLnJpZ2h0R2F0ZVBob25lbWVUZXh0LnNldEZvbnRTaXplKHBob25lbWVTaXplKS5zZXRZKEwuZ2F0ZUggKiAwLjI0KTtcbiAgICB0aGlzLnJpZ2h0R2F0ZUhpbnRUZXh0XG4gICAgICAuc2V0VGV4dChMLmlzQ29hcnNlUG9pbnRlciA/ICdUYXAgUmlnaHQgXHUyNUI2JyA6ICdEIC8gUmlnaHQgXHUyNUI2JylcbiAgICAgIC5zZXRZKEwuZ2F0ZUggKiAwLjUgKyAxNSlcbiAgICAgIC5zZXRWaXNpYmxlKCFMLmlzQ29tcGFjdCB8fCBMLmlzQ29hcnNlUG9pbnRlcik7XG5cbiAgICB0aGlzLmxlZnRHYXRlQ29udGFpbmVyLnNldEludGVyYWN0aXZlKFxuICAgICAgbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgtTC5nYXRlVyAqIDAuNiwgLUwuZ2F0ZUggKiAwLjYsIEwuZ2F0ZVcgKiAxLjIsIEwuZ2F0ZUggKiAxLjIpLFxuICAgICAgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zLFxuICAgICk7XG4gICAgdGhpcy5yaWdodEdhdGVDb250YWluZXIuc2V0SW50ZXJhY3RpdmUoXG4gICAgICBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC1MLmdhdGVXICogMC42LCAtTC5nYXRlSCAqIDAuNiwgTC5nYXRlVyAqIDEuMiwgTC5nYXRlSCAqIDEuMiksXG4gICAgICBQaGFzZXIuR2VvbS5SZWN0YW5nbGUuQ29udGFpbnMsXG4gICAgKTtcbiAgICB0aGlzLnJlZHJhd0dhdGVzKCk7XG5cbiAgICAvLyBSZXBsYXkgY3VlIGJ1dHRvbiB3aXRoIGNyaXNwIGRyYXduIHNvdW5kLXdhdmUgaWNvblxuICAgIHRoaXMucmVwbGF5Q29udGFpbmVyLnNldFBvc2l0aW9uKEwucmVwbGF5QnRuWCwgTC5yZXBsYXlCdG5ZKTtcbiAgICBjb25zdCBidG5XID0gTC5pc0NvbXBhY3QgPyAxMzIgOiAxNjI7XG4gICAgY29uc3QgYnRuSCA9IEwuaXNDb21wYWN0ID8gNDQgOiA1MjtcbiAgICB0aGlzLnJlcGxheUJnLmNsZWFyKCk7XG4gICAgdGhpcy5yZXBsYXlCZy5maWxsU3R5bGUoMHgyZDdkODQsIDEpO1xuICAgIHRoaXMucmVwbGF5QmcuZmlsbFJvdW5kZWRSZWN0KC1idG5XIC8gMiwgLWJ0bkggLyAyICsgNCwgYnRuVywgYnRuSCwgMTYpO1xuICAgIHRoaXMucmVwbGF5QmcuZmlsbFN0eWxlKDB4NGNiOGJmLCAxKTtcbiAgICB0aGlzLnJlcGxheUJnLmxpbmVTdHlsZSgzLCAweGZmZjhlYSwgMSk7XG4gICAgdGhpcy5yZXBsYXlCZy5maWxsUm91bmRlZFJlY3QoLWJ0blcgLyAyLCAtYnRuSCAvIDIsIGJ0blcsIGJ0bkgsIDE2KTtcbiAgICB0aGlzLnJlcGxheUJnLnN0cm9rZVJvdW5kZWRSZWN0KC1idG5XIC8gMiwgLWJ0bkggLyAyLCBidG5XLCBidG5ILCAxNik7XG4gICAgLy8gVmVjdG9yIHNwZWFrZXIgZ2x5cGggb24gbGVmdCBzaWRlIG9mIGJ1dHRvblxuICAgIGNvbnN0IGljb25YID0gLWJ0blcgLyAyICsgMjI7XG4gICAgdGhpcy5yZXBsYXlCZy5maWxsU3R5bGUoMHhmZmZkZjcsIDEpO1xuICAgIHRoaXMucmVwbGF5QmcuZmlsbFJlY3QoaWNvblggLSA2LCAtNCwgNSwgOCk7XG4gICAgdGhpcy5yZXBsYXlCZy5maWxsVHJpYW5nbGUoaWNvblggLSAxLCAtNCwgaWNvblggKyA2LCAtOSwgaWNvblggKyA2LCA5KTtcbiAgICB0aGlzLnJlcGxheUJnLmxpbmVTdHlsZSgyLjUsIDB4ZmZmZGY3LCAwLjk1KTtcbiAgICB0aGlzLnJlcGxheUJnLmJlZ2luUGF0aCgpO1xuICAgIHRoaXMucmVwbGF5QmcuYXJjKGljb25YICsgNywgMCwgNSwgLTAuNzUsIDAuNzUsIGZhbHNlKTtcbiAgICB0aGlzLnJlcGxheUJnLnN0cm9rZVBhdGgoKTtcbiAgICB0aGlzLnJlcGxheUJnLmJlZ2luUGF0aCgpO1xuICAgIHRoaXMucmVwbGF5QmcuYXJjKGljb25YICsgNywgMCwgOSwgLTAuNzUsIDAuNzUsIGZhbHNlKTtcbiAgICB0aGlzLnJlcGxheUJnLnN0cm9rZVBhdGgoKTtcblxuICAgIHRoaXMucmVwbGF5VGV4dFxuICAgICAgLnNldFRleHQoTC5pc0NvYXJzZVBvaW50ZXIgPyAnSGVhciBXb3JkJyA6ICdIZWFyIFtTcGFjZV0nKVxuICAgICAgLnNldFBvc2l0aW9uKDE0LCAwKVxuICAgICAgLnNldEZvbnRTaXplKEwuaXNDb21wYWN0ID8gJzE0cHgnIDogJzE2cHgnKTtcbiAgICB0aGlzLnJlcGxheUNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZShcbiAgICAgIG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoLWJ0blcgLyAyLCAtYnRuSCAvIDIsIGJ0blcsIGJ0bkgpLFxuICAgICAgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zLFxuICAgICk7XG5cbiAgICAvLyBIVUQgbGF5b3V0IChzYWZlLXpvbmUgYXdhcmU6IGNsZWFyIG9mIHRvcC1sZWZ0IGhvc3QgUGxheSBtZW51KVxuICAgIHRoaXMubGF5b3V0SHVkKCk7XG4gICAgY29uc3QgaXNQbGF5aW5nID0gdGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLnNldFZpc2libGUoaXNQbGF5aW5nKTtcbiAgICB0aGlzLnJlcGxheUNvbnRhaW5lci5zZXRWaXNpYmxlKGlzUGxheWluZyk7XG5cbiAgICAvLyBCYW5uZXIgcG9zaXRpb25cbiAgICB0aGlzLmJhbm5lckNvbnRhaW5lci5zZXRQb3NpdGlvbihMLmN4LCBMLmJlbHRUb3BZICsgKEwuanVuY3Rpb25ZIC0gTC5iZWx0VG9wWSkgKiAwLjI1KTtcblxuICAgIC8vIFRpdGxlIG92ZXJsYXkgbGF5b3V0XG4gICAgdGhpcy5sYXlvdXRUaXRsZU92ZXJsYXkoKTtcblxuICAgIC8vIFJlcG9zaXRpb24gYWN0aXZlIGNyYXRlIGlmIGFueVxuICAgIGlmICh0aGlzLmFjdGl2ZUNyYXRlKSB7XG4gICAgICBjb25zdCBzID0gTC5jcmF0ZVNpemUgLyAyNTY7XG4gICAgICB0aGlzLmFjdGl2ZUNyYXRlLmJhc2VTcHJpdGUuc2V0U2NhbGUocyk7XG4gICAgICB0aGlzLmFjdGl2ZUNyYXRlLnRveVNwcml0ZS5zZXRTY2FsZShzICogMC41Nik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRIdWQoKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGh1ZEZvbnQgPSBMLmlzQ29tcGFjdCA/ICcxNHB4JyA6ICcxN3B4JztcbiAgICBjb25zdCBwaWxsSCA9IEwuaXNDb21wYWN0ID8gMzQgOiA0MDtcbiAgICBjb25zdCB5ID0gTC5odWRZO1xuXG4gICAgLy8gUmVzZXJ2ZSB0b3AtbGVmdCA2OHB4IG9uIGNvbXBhY3QvbW9iaWxlIGZvciBob3N0IFBsYXkgbWVudVxuICAgIGNvbnN0IHNhZmVMZWZ0ID0gTC5pc0NvbXBhY3QgPyA3MiA6IDIwO1xuICAgIGNvbnN0IHNhZmVSaWdodCA9IEwudyAtIDE4O1xuXG4gICAgLy8gTXV0ZSBidXR0b24gb24gZmFyIHJpZ2h0XG4gICAgY29uc3QgbXV0ZVcgPSA0NDtcbiAgICBjb25zdCBtdXRlWCA9IHNhZmVSaWdodCAtIG11dGVXICogMC41O1xuICAgIHRoaXMubXV0ZUJ0bkNvbnRhaW5lci5zZXRQb3NpdGlvbihtdXRlWCwgeSk7XG4gICAgdGhpcy5yZWRyYXdNdXRlQnV0dG9uKCk7XG5cbiAgICAvLyBNb2RlIHBpbGwgb24gbGVmdC1zYWZlXG4gICAgY29uc3QgbW9kZVcgPSBMLmlzQ29tcGFjdCA/IDE1NiA6IDIwNDtcbiAgICBjb25zdCBtb2RlWCA9IHNhZmVMZWZ0ICsgbW9kZVcgKiAwLjU7XG4gICAgdGhpcy5tb2RlQnRuQ29udGFpbmVyLnNldFBvc2l0aW9uKG1vZGVYLCB5KTtcbiAgICB0aGlzLm1vZGVCdG5UZXh0LnNldEZvbnRTaXplKGh1ZEZvbnQpO1xuICAgIHRoaXMucmVkcmF3TW9kZUJ1dHRvbihtb2RlVywgcGlsbEgpO1xuXG4gICAgLy8gU2NvcmUgJiBTdHJlYWsgcGlsbHMgY2VudGVyZWQvcmlnaHQtYWxpZ25lZCB3aXRob3V0IGNvbGxpZGluZyB3aXRoIE1vZGUgb3IgTXV0ZVxuICAgIGNvbnN0IHNjb3JlVyA9IEwuaXNDb21wYWN0ID8gOTYgOiAxMjQ7XG4gICAgY29uc3Qgc3RyZWFrVyA9IEwuaXNDb21wYWN0ID8gOTYgOiAxMjg7XG4gICAgY29uc3QgZ2FwID0gTC5pc0NvbXBhY3QgPyA4IDogMTI7XG4gICAgY29uc3Qgc3RyZWFrWCA9IG11dGVYIC0gbXV0ZVcgKiAwLjUgLSBnYXAgLSBzdHJlYWtXICogMC41O1xuICAgIGNvbnN0IHNjb3JlWCA9IHN0cmVha1ggLSBzdHJlYWtXICogMC41IC0gZ2FwIC0gc2NvcmVXICogMC41O1xuXG4gICAgdGhpcy5zY29yZVBpbGxCZy5jbGVhcigpO1xuICAgIHRoaXMuc2NvcmVQaWxsQmcuZmlsbFN0eWxlKDB4ZmZmNmU1LCAwLjk0KTtcbiAgICB0aGlzLnNjb3JlUGlsbEJnLmxpbmVTdHlsZSgzLCAweDhiNWEyYiwgMSk7XG4gICAgdGhpcy5zY29yZVBpbGxCZy5maWxsUm91bmRlZFJlY3Qoc2NvcmVYIC0gc2NvcmVXIC8gMiwgeSAtIHBpbGxIIC8gMiwgc2NvcmVXLCBwaWxsSCwgMTQpO1xuICAgIHRoaXMuc2NvcmVQaWxsQmcuc3Ryb2tlUm91bmRlZFJlY3Qoc2NvcmVYIC0gc2NvcmVXIC8gMiwgeSAtIHBpbGxIIC8gMiwgc2NvcmVXLCBwaWxsSCwgMTQpO1xuICAgIHRoaXMuc2NvcmVUZXh0LnNldFBvc2l0aW9uKHNjb3JlWCwgeSkuc2V0Rm9udFNpemUoaHVkRm9udCk7XG5cbiAgICB0aGlzLnN0cmVha1BpbGxCZy5jbGVhcigpO1xuICAgIGNvbnN0IHN0cmVha0ZpbGwgPSB0aGlzLnN0cmVhayA+PSAzID8gMHhmZmU0OWUgOiAweGZmZjZlNTtcbiAgICB0aGlzLnN0cmVha1BpbGxCZy5maWxsU3R5bGUoc3RyZWFrRmlsbCwgMC45Nik7XG4gICAgdGhpcy5zdHJlYWtQaWxsQmcubGluZVN0eWxlKDMsIHRoaXMuc3RyZWFrID49IDMgPyAweGQ5NmIyNyA6IDB4OGI1YTJiLCAxKTtcbiAgICB0aGlzLnN0cmVha1BpbGxCZy5maWxsUm91bmRlZFJlY3Qoc3RyZWFrWCAtIHN0cmVha1cgLyAyLCB5IC0gcGlsbEggLyAyLCBzdHJlYWtXLCBwaWxsSCwgMTQpO1xuICAgIHRoaXMuc3RyZWFrUGlsbEJnLnN0cm9rZVJvdW5kZWRSZWN0KHN0cmVha1ggLSBzdHJlYWtXIC8gMiwgeSAtIHBpbGxIIC8gMiwgc3RyZWFrVywgcGlsbEgsIDE0KTtcbiAgICB0aGlzLnN0cmVha1RleHQuc2V0UG9zaXRpb24oc3RyZWFrWCwgeSkuc2V0Rm9udFNpemUoaHVkRm9udCk7XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd01vZGVCdXR0b24odz86IG51bWJlciwgaD86IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBidyA9IHcgPz8gKEwuaXNDb21wYWN0ID8gMTU2IDogMjA0KTtcbiAgICBjb25zdCBiaCA9IGggPz8gKEwuaXNDb21wYWN0ID8gMzQgOiA0MCk7XG4gICAgY29uc3QgaXNCZWcgPSB0aGlzLmN1cnJlbnRQYWlyLm1vZGUgPT09ICdiZWdpbm5pbmcnO1xuICAgIHRoaXMubW9kZUJ0bkJnLmNsZWFyKCk7XG4gICAgdGhpcy5tb2RlQnRuQmcuZmlsbFN0eWxlKGlzQmVnID8gMHhiOWVhZGMgOiAweGZmZDlhMCwgMC45Nik7XG4gICAgdGhpcy5tb2RlQnRuQmcubGluZVN0eWxlKDMsIDB4NmI0NDIzLCAxKTtcbiAgICB0aGlzLm1vZGVCdG5CZy5maWxsUm91bmRlZFJlY3QoLWJ3IC8gMiwgLWJoIC8gMiwgYncsIGJoLCAxNCk7XG4gICAgdGhpcy5tb2RlQnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWJ3IC8gMiwgLWJoIC8gMiwgYncsIGJoLCAxNCk7XG4gICAgdGhpcy5tb2RlQnRuVGV4dC5zZXRUZXh0KGlzQmVnID8gJ0JlZ2lubmluZyBTb3VuZHMnIDogJ0VuZGluZyBTb3VuZHMnKTtcbiAgICB0aGlzLm1vZGVCdG5Db250YWluZXIuc2V0SW50ZXJhY3RpdmUoXG4gICAgICBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCksXG4gICAgICBQaGFzZXIuR2VvbS5SZWN0YW5nbGUuQ29udGFpbnMsXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3TXV0ZUJ1dHRvbigpOiB2b2lkIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuc291bmRTeXM/LmlzTXV0ZWQoKSA/PyBmYWxzZTtcbiAgICBjb25zdCBnID0gdGhpcy5tdXRlQnRuQmc7XG4gICAgZy5jbGVhcigpO1xuICAgIGcuZmlsbFN0eWxlKG11dGVkID8gMHhlOGM3YjggOiAweGZmZjZlNSwgMC45NSk7XG4gICAgZy5saW5lU3R5bGUoMywgMHg4YjVhMmIsIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC0yMiwgLTIwLCA0NCwgNDAsIDEyKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC0yMiwgLTIwLCA0NCwgNDAsIDEyKTtcblxuICAgIC8vIENyaXNwIHZlY3RvciBzcGVha2VyIGljb25cbiAgICBnLmZpbGxTdHlsZSgweDUyMzExOCwgMSk7XG4gICAgZy5maWxsUmVjdCgtMTAsIC00LCA1LCA4KTtcbiAgICBnLmZpbGxUcmlhbmdsZSgtNSwgLTQsIDIsIC05LCAyLCA5KTtcbiAgICBpZiAobXV0ZWQpIHtcbiAgICAgIGcubGluZVN0eWxlKDIuNSwgMHhjOTQyMmIsIDEpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKDUsIC01KTtcbiAgICAgIGcubGluZVRvKDEzLCA1KTtcbiAgICAgIGcubW92ZVRvKDEzLCAtNSk7XG4gICAgICBnLmxpbmVUbyg1LCA1KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICBnLmxpbmVTdHlsZSgyLjUsIDB4MmQ3ZDg0LCAxKTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLmFyYygzLCAwLCA1LCAtMC43NSwgMC43NSwgZmFsc2UpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5hcmMoMywgMCwgOSwgLTAuNzUsIDAuNzUsIGZhbHNlKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cbiAgICB0aGlzLm11dGVCdG5UZXh0LnNldFRleHQoJycpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRUaXRsZU92ZXJsYXkoKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIHRoaXMudGl0bGVCYWNrZHJvcC5zZXRTaXplKEwudywgTC5oKTtcblxuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4oTC53IC0gMzYsIDU0MCk7XG4gICAgY29uc3QgY2FyZEggPSBNYXRoLm1pbihMLmggLSA0NCwgTC5pc0NvbXBhY3QgPyAyNzAgOiAzMzApO1xuICAgIGNvbnN0IGNhcmRYID0gTC5jeCAtIGNhcmRXIC8gMjtcbiAgICBjb25zdCBjYXJkWSA9IEwuaCAqIDAuNSAtIGNhcmRIIC8gMjtcblxuICAgIHRoaXMudGl0bGVDYXJkR2Z4LmNsZWFyKCk7XG4gICAgLy8gU29mdCBkcm9wIHNoYWRvd1xuICAgIHRoaXMudGl0bGVDYXJkR2Z4LmZpbGxTdHlsZSgweDNhMjIxMCwgMC4zMik7XG4gICAgdGhpcy50aXRsZUNhcmRHZnguZmlsbFJvdW5kZWRSZWN0KGNhcmRYICsgNiwgY2FyZFkgKyAxMCwgY2FyZFcsIGNhcmRILCAyOCk7XG4gICAgLy8gV2FybSB3b29kZW4gb3V0ZXIgZnJhbWVcbiAgICB0aGlzLnRpdGxlQ2FyZEdmeC5maWxsU3R5bGUoMHhjOThhNGIsIDEpO1xuICAgIHRoaXMudGl0bGVDYXJkR2Z4LmxpbmVTdHlsZSg1LCAweDY5M2QxYiwgMSk7XG4gICAgdGhpcy50aXRsZUNhcmRHZnguZmlsbFJvdW5kZWRSZWN0KGNhcmRYLCBjYXJkWSwgY2FyZFcsIGNhcmRILCAyOCk7XG4gICAgdGhpcy50aXRsZUNhcmRHZnguc3Ryb2tlUm91bmRlZFJlY3QoY2FyZFgsIGNhcmRZLCBjYXJkVywgY2FyZEgsIDI4KTtcbiAgICAvLyBDcmVhbSBzdG9yeWJvb2sgaW5uZXIgcGxhcXVlXG4gICAgdGhpcy50aXRsZUNhcmRHZnguZmlsbFN0eWxlKDB4ZmZmOGViLCAxKTtcbiAgICB0aGlzLnRpdGxlQ2FyZEdmeC5saW5lU3R5bGUoMywgMHg3M2MyYmUsIDEpO1xuICAgIHRoaXMudGl0bGVDYXJkR2Z4LmZpbGxSb3VuZGVkUmVjdChjYXJkWCArIDE0LCBjYXJkWSArIDE0LCBjYXJkVyAtIDI4LCBjYXJkSCAtIDI4LCAyMCk7XG4gICAgdGhpcy50aXRsZUNhcmRHZnguc3Ryb2tlUm91bmRlZFJlY3QoY2FyZFggKyAxNCwgY2FyZFkgKyAxNCwgY2FyZFcgLSAyOCwgY2FyZEggLSAyOCwgMjApO1xuXG4gICAgdGhpcy50aXRsZUhlYWRpbmdcbiAgICAgIC5zZXRQb3NpdGlvbihMLmN4LCBjYXJkWSArIGNhcmRIICogMC4yNylcbiAgICAgIC5zZXRGb250U2l6ZShMLmlzQ29tcGFjdCA/ICczMnB4JyA6ICc0NHB4Jyk7XG4gICAgdGhpcy50aXRsZVN1YlxuICAgICAgLnNldFBvc2l0aW9uKEwuY3gsIGNhcmRZICsgY2FyZEggKiAwLjQ5KVxuICAgICAgLnNldEZvbnRTaXplKEwuaXNDb21wYWN0ID8gJzE1cHgnIDogJzE4cHgnKVxuICAgICAgLnNldFdvcmRXcmFwV2lkdGgoY2FyZFcgLSA2NCk7XG4gICAgdGhpcy50aXRsZUJlc3RUZXh0LnNldFBvc2l0aW9uKEwuY3gsIGNhcmRZICsgY2FyZEggKiAwLjYzKTtcblxuICAgIGNvbnN0IHBsYXlZID0gY2FyZFkgKyBjYXJkSCAqIDAuNzg7XG4gICAgdGhpcy5wbGF5QnRuQ29udGFpbmVyLnNldFBvc2l0aW9uKEwuY3gsIHBsYXlZKTtcbiAgICBjb25zdCBwdyA9IEwuaXNDb21wYWN0ID8gMTg0IDogMjIwO1xuICAgIGNvbnN0IHBoID0gTC5pc0NvbXBhY3QgPyA1NCA6IDY0O1xuICAgIHRoaXMucGxheUJ0bkdmeC5jbGVhcigpO1xuICAgIHRoaXMucGxheUJ0bkdmeC5maWxsU3R5bGUoMHhiNTQ0MjIsIDEpO1xuICAgIHRoaXMucGxheUJ0bkdmeC5maWxsUm91bmRlZFJlY3QoLXB3IC8gMiwgLXBoIC8gMiArIDUsIHB3LCBwaCwgMjApO1xuICAgIHRoaXMucGxheUJ0bkdmeC5maWxsU3R5bGUoMHhmMjZkM2QsIDEpO1xuICAgIHRoaXMucGxheUJ0bkdmeC5saW5lU3R5bGUoNCwgMHhmZmY3ZTYsIDEpO1xuICAgIHRoaXMucGxheUJ0bkdmeC5maWxsUm91bmRlZFJlY3QoLXB3IC8gMiwgLXBoIC8gMiwgcHcsIHBoLCAyMCk7XG4gICAgdGhpcy5wbGF5QnRuR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KC1wdyAvIDIsIC1waCAvIDIsIHB3LCBwaCwgMjApO1xuICAgIHRoaXMucGxheUJ0blRleHQuc2V0Rm9udFNpemUoTC5pc0NvbXBhY3QgPyAnMjRweCcgOiAnMzBweCcpO1xuICAgIHRoaXMucGxheUJ0bkNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZShcbiAgICAgIG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoLXB3IC8gMiwgLXBoIC8gMiwgcHcsIHBoKSxcbiAgICAgIFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWlucyxcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3RhdGljV29ya3Nob3AoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuZmFjdG9yeUdmeDtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgaGFsZkJlbHQgPSBMLmJlbHRXaWR0aCAqIDAuNTtcbiAgICBjb25zdCByYWlsUGFkID0gMTI7XG5cbiAgICAvLyBTdWJ0bGUgc29mdCByZXR1cm4gcGF0aCBmcm9tIEhvbGRpbmcgWm9uZSBiYWNrIHVwIHRvIHVwcGVyIGJlbHRcbiAgICBnLmxpbmVTdHlsZSgxOCwgMHhkOGMzYTUsIDAuNTUpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoXG4gICAgICBMLmN4IC0gaGFsZkJlbHQgLSA0NCxcbiAgICAgIEwuYmVsdFRvcFkgKyAyNCxcbiAgICAgIChoYWxmQmVsdCArIDQ0KSAqIDIsXG4gICAgICBMLmhvbGRZIC0gTC5iZWx0VG9wWSAtIDI0LFxuICAgICAgMzYsXG4gICAgKTtcblxuICAgIC8vIENodXRlIHRyYWNrcyAoTGVmdCAmIFJpZ2h0IGFuZ2xlZCB3b29kZW4gY2h1dGVzKVxuICAgIGNvbnN0IGRyYXdDaHV0ZSA9ICh0YXJnZXRYOiBudW1iZXIpID0+IHtcbiAgICAgIGcubGluZVN0eWxlKEwuYmVsdFdpZHRoICogMC43NiArIDE2LCAweDZiNDQyMywgMSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8oTC5jeCwgTC5qdW5jdGlvblkpO1xuICAgICAgZy5saW5lVG8odGFyZ2V0WCwgTC5jaHV0ZVkpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG5cbiAgICAgIGcubGluZVN0eWxlKEwuYmVsdFdpZHRoICogMC43NiwgMHg1YzdjODksIDEpO1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKEwuY3gsIEwuanVuY3Rpb25ZKTtcbiAgICAgIGcubGluZVRvKHRhcmdldFgsIEwuY2h1dGVZKTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH07XG4gICAgZHJhd0NodXRlKEwubGVmdEdhdGVYKTtcbiAgICBkcmF3Q2h1dGUoTC5yaWdodEdhdGVYKTtcblxuICAgIC8vIE5ldXRyYWwgSG9sZGluZyBab25lIGN1c2hpb24gbWF0IChib3R0b20gY2VudGVyKVxuICAgIGNvbnN0IGhvbGRXID0gTC5iZWx0V2lkdGggKiAxLjM4O1xuICAgIGNvbnN0IGhvbGRIID0gTC5pc0NvbXBhY3QgPyA0OCA6IDU4O1xuICAgIGcuZmlsbFN0eWxlKDB4YmZlOGRjLCAwLjkyKTtcbiAgICBnLmxpbmVTdHlsZSg0LCAweDVhOGU4MiwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoTC5jeCAtIGhvbGRXIC8gMiwgTC5ob2xkWSAtIGhvbGRIIC8gMiwgaG9sZFcsIGhvbGRILCAyMik7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdChMLmN4IC0gaG9sZFcgLyAyLCBMLmhvbGRZIC0gaG9sZEggLyAyLCBob2xkVywgaG9sZEgsIDIyKTtcblxuICAgIC8vIE1haW4gdmVydGljYWwgY29udmV5b3IgYmVsdCBvdXRlciB3b29kZW4gZnJhbWVcbiAgICBnLmZpbGxTdHlsZSgweDdjNGUyOSwgMSk7XG4gICAgZy5saW5lU3R5bGUoNCwgMHg0YjJjMTQsIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KFxuICAgICAgTC5jeCAtIGhhbGZCZWx0IC0gcmFpbFBhZCxcbiAgICAgIEwuYmVsdFRvcFkgLSA4LFxuICAgICAgTC5iZWx0V2lkdGggKyByYWlsUGFkICogMixcbiAgICAgIEwuanVuY3Rpb25ZIC0gTC5iZWx0VG9wWSArIDM0LFxuICAgICAgMTgsXG4gICAgKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KFxuICAgICAgTC5jeCAtIGhhbGZCZWx0IC0gcmFpbFBhZCxcbiAgICAgIEwuYmVsdFRvcFkgLSA4LFxuICAgICAgTC5iZWx0V2lkdGggKyByYWlsUGFkICogMixcbiAgICAgIEwuanVuY3Rpb25ZIC0gTC5iZWx0VG9wWSArIDM0LFxuICAgICAgMTgsXG4gICAgKTtcblxuICAgIC8vIENvbnZleW9yIGJlbHQgZGFyayB0ZWFsIHN1cmZhY2VcbiAgICBnLmZpbGxTdHlsZSgweDQ3NjU3MiwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoXG4gICAgICBMLmN4IC0gaGFsZkJlbHQsXG4gICAgICBMLmJlbHRUb3BZLFxuICAgICAgTC5iZWx0V2lkdGgsXG4gICAgICBMLmp1bmN0aW9uWSAtIEwuYmVsdFRvcFkgKyAyMixcbiAgICAgIDEwLFxuICAgICk7XG5cbiAgICAvLyBKdW5jdGlvbiBjaXJjdWxhciBodWJcbiAgICBjb25zdCBodWJSID0gTC5iZWx0V2lkdGggKiAwLjUyO1xuICAgIGcuZmlsbFN0eWxlKDB4OWU2NzM5LCAxKTtcbiAgICBnLmxpbmVTdHlsZSg0LCAweDRiMmMxNCwgMSk7XG4gICAgZy5maWxsQ2lyY2xlKEwuY3gsIEwuanVuY3Rpb25ZICsgNiwgaHViUik7XG4gICAgZy5zdHJva2VDaXJjbGUoTC5jeCwgTC5qdW5jdGlvblkgKyA2LCBodWJSKTtcblxuICAgIGcuZmlsbFN0eWxlKDB4ZjNkN2E4LCAxKTtcbiAgICBnLmZpbGxDaXJjbGUoTC5jeCwgTC5qdW5jdGlvblkgKyA2LCBodWJSICogMC43Mik7XG5cbiAgICAvLyBUb3Agd29vZGVuIFRveSBIb3BwZXIgQXJjaFxuICAgIGNvbnN0IGhvcHBlclcgPSBMLmJlbHRXaWR0aCArIDQwO1xuICAgIGNvbnN0IGhvcHBlckggPSBMLmlzQ29tcGFjdCA/IDI4IDogMzQ7XG4gICAgZy5maWxsU3R5bGUoMHhkOThlNDYsIDEpO1xuICAgIGcubGluZVN0eWxlKDQsIDB4NTQzMDE2LCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChMLmN4IC0gaG9wcGVyVyAvIDIsIEwuYmVsdFRvcFkgLSBob3BwZXJIICogMC42NSwgaG9wcGVyVywgaG9wcGVySCwgMTQpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoTC5jeCAtIGhvcHBlclcgLyAyLCBMLmJlbHRUb3BZIC0gaG9wcGVySCAqIDAuNjUsIGhvcHBlclcsIGhvcHBlckgsIDE0KTtcblxuICAgIC8vIEJyYXNzIHJpdmV0cyBvbiBob3BwZXJcbiAgICBnLmZpbGxTdHlsZSgweGZmZGY4NSwgMSk7XG4gICAgZy5maWxsQ2lyY2xlKEwuY3ggLSBob3BwZXJXICogMC4zOCwgTC5iZWx0VG9wWSAtIGhvcHBlckggKiAwLjE1LCA0KTtcbiAgICBnLmZpbGxDaXJjbGUoTC5jeCArIGhvcHBlclcgKiAwLjM4LCBMLmJlbHRUb3BZIC0gaG9wcGVySCAqIDAuMTUsIDQpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RHluYW1pY1dvcmtzaG9wKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmR5bmFtaWNHZng7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIFJvbGxpbmcgY29udmV5b3IgYmVsdCBzbGF0cyAoc3RvcHBlZCBjbGVhbmx5IGFib3ZlIHRoZSBjaXJjdWxhciBqdW5jdGlvbiBodWIpXG4gICAgY29uc3QgaGFsZkJlbHQgPSBMLmJlbHRXaWR0aCAqIDAuNSAtIDY7XG4gICAgY29uc3QgaHViUiA9IEwuYmVsdFdpZHRoICogMC41MjtcbiAgICBjb25zdCBzcGFjaW5nID0gMjY7XG4gICAgY29uc3Qgc3RhcnRZID0gTC5iZWx0VG9wWSArIDE0O1xuICAgIGNvbnN0IGVuZFkgPSBMLmp1bmN0aW9uWSArIDYgLSBodWJSIC0gMjtcbiAgICBnLmxpbmVTdHlsZSg0LCAweDZkOTNhMSwgMC44NSk7XG4gICAgZm9yIChsZXQgeSA9IHN0YXJ0WSArICh0aGlzLmJlbHRPZmZzZXQgJSBzcGFjaW5nKTsgeSA8IGVuZFk7IHkgKz0gc3BhY2luZykge1xuICAgICAgZy5iZWdpblBhdGgoKTtcbiAgICAgIGcubW92ZVRvKEwuY3ggLSBoYWxmQmVsdCwgeSk7XG4gICAgICBnLmxpbmVUbyhMLmN4ICsgaGFsZkJlbHQsIHkpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gQWN0aXZlIGNodXRlIGdsb3dpbmcgY2hldnJvbiBndWlkZVxuICAgIGNvbnN0IHRhcmdldFggPSB0aGlzLmFjdGl2ZUdhdGUgPT09ICdsZWZ0JyA/IEwubGVmdEdhdGVYIDogTC5yaWdodEdhdGVYO1xuICAgIGNvbnN0IHB1bHNlID0gMC41NSArIDAuMzUgKiBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA2KTtcbiAgICBnLmxpbmVTdHlsZSg4LCAweGZmZTA2NiwgcHVsc2UpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8oTC5jeCwgTC5qdW5jdGlvblkgKyA2KTtcbiAgICBnLmxpbmVUbyhcbiAgICAgIFBoYXNlci5NYXRoLkxpbmVhcihMLmN4LCB0YXJnZXRYLCAwLjYyKSxcbiAgICAgIFBoYXNlci5NYXRoLkxpbmVhcihMLmp1bmN0aW9uWSArIDYsIEwuY2h1dGVZLCAwLjYyKSxcbiAgICApO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gRGl2ZXJ0ZXIgYXJtIHBpdm90aW5nIGZyb20ganVuY3Rpb24gY2VudGVyXG4gICAgY29uc3QgYXJtTGVuID0gTC5iZWx0V2lkdGggKiAwLjUyO1xuICAgIGNvbnN0IHBpdm90WCA9IEwuY3g7XG4gICAgY29uc3QgcGl2b3RZID0gTC5qdW5jdGlvblkgKyA2O1xuICAgIGNvbnN0IHRpcFggPSBwaXZvdFggKyBNYXRoLnNpbih0aGlzLmRpdmVydGVyQW5nbGUpICogYXJtTGVuO1xuICAgIGNvbnN0IHRpcFkgPSBwaXZvdFkgKyBNYXRoLmNvcyh0aGlzLmRpdmVydGVyQW5nbGUpICogYXJtTGVuO1xuXG4gICAgZy5saW5lU3R5bGUoMTQsIDB4NGIyYzE0LCAxKTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKHBpdm90WCwgcGl2b3RZKTtcbiAgICBnLmxpbmVUbyh0aXBYLCB0aXBZKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIGcubGluZVN0eWxlKDksIDB4ZjI2ZDNkLCAxKTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKHBpdm90WCwgcGl2b3RZKTtcbiAgICBnLmxpbmVUbyh0aXBYLCB0aXBZKTtcbiAgICBnLnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIENlbnRlciBicmFzcyBwaXZvdCBrbm9iXG4gICAgZy5maWxsU3R5bGUoMHhmZmQyNWEsIDEpO1xuICAgIGcubGluZVN0eWxlKDMsIDB4NGIyYzE0LCAxKTtcbiAgICBnLmZpbGxDaXJjbGUocGl2b3RYLCBwaXZvdFksIDExKTtcbiAgICBnLnN0cm9rZUNpcmNsZShwaXZvdFgsIHBpdm90WSwgMTEpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdHYXRlcygpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgZHJhd0dhdGUgPSAoXG4gICAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgICBzZWxlY3RlZDogYm9vbGVhbixcbiAgICAgIGJhc2VDb2xvcjogbnVtYmVyLFxuICAgICAgYWN0aXZlQ29sb3I6IG51bWJlcixcbiAgICApID0+IHtcbiAgICAgIGcuY2xlYXIoKTtcbiAgICAgIGNvbnN0IGh3ID0gTC5nYXRlVyAqIDAuNTtcbiAgICAgIGNvbnN0IGhoID0gTC5nYXRlSCAqIDAuNTtcbiAgICAgIGlmIChzZWxlY3RlZCkge1xuICAgICAgICBnLmZpbGxTdHlsZSgweGZmZTA2NiwgMC4zOCk7XG4gICAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KC1odyAtIDgsIC1oaCAtIDgsIEwuZ2F0ZVcgKyAxNiwgTC5nYXRlSCArIDE2LCAyNik7XG4gICAgICB9XG4gICAgICAvLyBXb29kZW4gZHJvcCBzaGFkb3dcbiAgICAgIGcuZmlsbFN0eWxlKDB4NTIzMTE4LCAwLjQ1KTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KC1odywgLWhoICsgNiwgTC5nYXRlVywgTC5nYXRlSCwgMjIpO1xuICAgICAgLy8gUm91bmRlZCBsZXR0ZXIgdGlsZSBib2R5XG4gICAgICBnLmZpbGxTdHlsZShzZWxlY3RlZCA/IGFjdGl2ZUNvbG9yIDogYmFzZUNvbG9yLCAxKTtcbiAgICAgIGcubGluZVN0eWxlKHNlbGVjdGVkID8gNSA6IDMsIHNlbGVjdGVkID8gMHgyZDdkODQgOiAweDdjNGUyOSwgMSk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdCgtaHcsIC1oaCwgTC5nYXRlVywgTC5nYXRlSCwgMjIpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtaHcsIC1oaCwgTC5nYXRlVywgTC5nYXRlSCwgMjIpO1xuICAgICAgLy8gSW5uZXIgY3JlYW0gaGlnaGxpZ2h0XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZmJmMiwgc2VsZWN0ZWQgPyAwLjk1IDogMC43Mik7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdCgtaHcgKyAxMCwgLWhoICsgOCwgTC5nYXRlVyAtIDIwLCBMLmdhdGVIIC0gMTYsIDE2KTtcbiAgICB9O1xuXG4gICAgZHJhd0dhdGUodGhpcy5sZWZ0R2F0ZUJnLCB0aGlzLmFjdGl2ZUdhdGUgPT09ICdsZWZ0JywgMHhlNWNmYTgsIDB4N2FkN2NmKTtcbiAgICBkcmF3R2F0ZSh0aGlzLnJpZ2h0R2F0ZUJnLCB0aGlzLmFjdGl2ZUdhdGUgPT09ICdyaWdodCcsIDB4ZTVjZmE4LCAweGZmYzY3MCk7XG5cbiAgICB0aGlzLmxlZnRHYXRlTGV0dGVyVGV4dC5zZXRUZXh0KHRoaXMuY3VycmVudFBhaXIubGVmdExldHRlcik7XG4gICAgdGhpcy5sZWZ0R2F0ZVBob25lbWVUZXh0LnNldFRleHQodGhpcy5jdXJyZW50UGFpci5sZWZ0UGhvbmVtZSk7XG4gICAgdGhpcy5yaWdodEdhdGVMZXR0ZXJUZXh0LnNldFRleHQodGhpcy5jdXJyZW50UGFpci5yaWdodExldHRlcik7XG4gICAgdGhpcy5yaWdodEdhdGVQaG9uZW1lVGV4dC5zZXRUZXh0KHRoaXMuY3VycmVudFBhaXIucmlnaHRQaG9uZW1lKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuX3N0YXJ0aW5nIHx8IHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuX3N0YXJ0aW5nID0gdHJ1ZTtcbiAgICB0aGlzLnNjcmVlblN0YXRlID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudGl0bGVDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5odWRDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLnJlcGxheUNvbnRhaW5lci5zZXRWaXNpYmxlKHRydWUpO1xuXG4gICAgdGhpcy5zb3VuZFN5cy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc291bmRTeXMuc2V0QmVsdEh1bUFjdGl2ZSh0cnVlKTtcblxuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLnJvdW5kSW5kZXggPSAwO1xuICAgIHRoaXMuc2V0dXBSb3VuZCgwKTtcbiAgICB0aGlzLnNwYXduTmV4dENyYXRlKGZhbHNlKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZFRleHQoKTtcbiAgICB0aGlzLl9zdGFydGluZyA9IGZhbHNlO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cFJvdW5kKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnJvdW5kSW5kZXggPSBpbmRleDtcbiAgICB0aGlzLmN1cnJlbnRQYWlyID0gZ2V0UGFpckZvclJvdW5kKGluZGV4LCB0aGlzLnByZWZlcnJlZE1vZGUpO1xuICAgIHRoaXMuc29ydGVkSW5Sb3VuZCA9IDA7XG4gICAgdGhpcy5yb3VuZFF1ZXVlID0gdGhpcy5jdXJyZW50UGFpci53b3JkSWRzXG4gICAgICAubWFwKChpZCkgPT4gVE9ZX1dPUkRfTUFQW2lkXSlcbiAgICAgIC5maWx0ZXIoKHcpOiB3IGlzIFRveVdvcmQgPT4gQm9vbGVhbih3KSk7XG4gICAgdGhpcy5yZWRyYXdHYXRlcygpO1xuICAgIHRoaXMucmVkcmF3TW9kZUJ1dHRvbigpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU1vZGUoKTogdm9pZCB7XG4gICAgY29uc3QgbmV4dE1vZGU6IFBob25lbWVNb2RlID0gdGhpcy5jdXJyZW50UGFpci5tb2RlID09PSAnYmVnaW5uaW5nJyA/ICdlbmRpbmcnIDogJ2JlZ2lubmluZyc7XG4gICAgdGhpcy5wcmVmZXJyZWRNb2RlID0gbmV4dE1vZGU7XG4gICAgdGhpcy5jbGVhckFjdGl2ZUNyYXRlKCk7XG4gICAgdGhpcy5zZXR1cFJvdW5kKDApO1xuICAgIHRoaXMuc2hvd0Jhbm5lcihcbiAgICAgIG5leHRNb2RlID09PSAnYmVnaW5uaW5nJyA/ICdCZWdpbm5pbmcgU291bmRzIScgOiAnRW5kaW5nIFNvdW5kcyEnLFxuICAgICAgMHg0Y2I4YmYsXG4gICAgICAxLjYsXG4gICAgKTtcbiAgICB0aGlzLnNwYXduTmV4dENyYXRlKGZhbHNlKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRHYXRlKHNpZGU6IEdhdGVTaWRlLCBmcm9tVXNlciA9IGZhbHNlKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYWN0aXZlR2F0ZSA9PT0gc2lkZSkge1xuICAgICAgaWYgKGZyb21Vc2VyKSB7XG4gICAgICAgIHRoaXMuc291bmRTeXMucGxheUdhdGVDbGFjayhzaWRlKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5hY3RpdmVHYXRlID0gc2lkZTtcbiAgICB0aGlzLnJlZHJhd0dhdGVzKCk7XG4gICAgaWYgKGZyb21Vc2VyKSB7XG4gICAgICB0aGlzLnNvdW5kU3lzLnBsYXlHYXRlQ2xhY2soc2lkZSk7XG4gICAgICBpZiAodHlwZW9mIG5hdmlnYXRvciAhPT0gJ3VuZGVmaW5lZCcgJiYgdHlwZW9mIG5hdmlnYXRvci52aWJyYXRlID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIHRyeSB7XG4gICAgICAgICAgbmF2aWdhdG9yLnZpYnJhdGUoMTIpO1xuICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAvLyBJZ25vcmVcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByZXBsYXlDdWUoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmFjdGl2ZUNyYXRlKSByZXR1cm47XG4gICAgdGhpcy5zb3VuZFN5cy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc291bmRTeXMucGxheVdvcmRDdWUoXG4gICAgICB0aGlzLmFjdGl2ZUNyYXRlLndvcmQud29yZCxcbiAgICAgIHRoaXMuY3VycmVudFBhaXIubW9kZSxcbiAgICAgIHRoaXMuYWN0aXZlQ3JhdGUuaXNSZXRyeSxcbiAgICApO1xuICAgIHRoaXMuZW1pdFNvdW5kV2F2ZXNPbkNyYXRlQW5kR2F0ZSh0aGlzLmFjdGl2ZUNyYXRlLndvcmQpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogdm9pZCB7XG4gICAgdGhpcy5zb3VuZFN5cy50b2dnbGVNdXRlKCk7XG4gICAgdGhpcy5yZWRyYXdNdXRlQnV0dG9uKCk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyQWN0aXZlQ3JhdGUoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmFjdGl2ZUNyYXRlKSByZXR1cm47XG4gICAgdGhpcy5hY3RpdmVDcmF0ZS5jb250YWluZXIuZGVzdHJveSgpO1xuICAgIHRoaXMuYWN0aXZlQ3JhdGUgPSBudWxsO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bk5leHRDcmF0ZShpc1JldHJ5OiBib29sZWFuLCByZXRyeVdvcmQ/OiBUb3lXb3JkKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhckFjdGl2ZUNyYXRlKCk7XG5cbiAgICBsZXQgd29yZCA9IHJldHJ5V29yZDtcbiAgICBpZiAoIXdvcmQpIHtcbiAgICAgIGlmICh0aGlzLnJvdW5kUXVldWUubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIHRoaXMucm91bmRJbmRleCsrO1xuICAgICAgICB0aGlzLnNldHVwUm91bmQodGhpcy5yb3VuZEluZGV4KTtcbiAgICAgIH1cbiAgICAgIHdvcmQgPSB0aGlzLnJvdW5kUXVldWUuc2hpZnQoKSA/PyBUT1lfV09SRFNbMF07XG4gICAgfVxuXG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcihMLmN4LCBMLmJlbHRUb3BZICsgMTIpLnNldERlcHRoKDQwKTtcbiAgICBjb25zdCBnbG93UmluZyA9IHRoaXMuYWRkXG4gICAgICAuY2lyY2xlKDAsIDAsIEwuY3JhdGVTaXplICogMC42Miwgd29yZC5hY2NlbnRDb2xvciwgMC4yMilcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgzLCAweGZmZjZkNiwgMC45KTtcbiAgICBjb25zdCBzY2FsZSA9IEwuY3JhdGVTaXplIC8gMjU2O1xuICAgIGNvbnN0IGJhc2VTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnY3JhdGVfYmFzZScpLnNldFNjYWxlKHNjYWxlKTtcbiAgICBjb25zdCB0b3lTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAtNCwgd29yZC5zcHJpdGVLZXkpLnNldFNjYWxlKHNjYWxlICogMC41Nik7XG4gICAgY29uc3Qgd29yZExhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIEwuY3JhdGVTaXplICogMC40NCwgd29yZC53b3JkLnRvVXBwZXJDYXNlKCksIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBMLmlzQ29tcGFjdCA/ICcxNHB4JyA6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6ICcjM2YyODE4JyxcbiAgICAgICAgc3Ryb2tlOiAnI2ZmZjllZCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb250YWluZXIuYWRkKFtnbG93UmluZywgYmFzZVNwcml0ZSwgdG95U3ByaXRlLCB3b3JkTGFiZWxdKTtcbiAgICBjb250YWluZXIuc2V0SW50ZXJhY3RpdmUoXG4gICAgICBuZXcgUGhhc2VyLkdlb20uQ2lyY2xlKDAsIDAsIEwuY3JhdGVTaXplICogMC41NSksXG4gICAgICBQaGFzZXIuR2VvbS5DaXJjbGUuQ29udGFpbnMsXG4gICAgKTtcbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLnJlcGxheUN1ZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5hY3RpdmVDcmF0ZSA9IHtcbiAgICAgIHdvcmQsXG4gICAgICBjb250YWluZXIsXG4gICAgICBnbG93UmluZyxcbiAgICAgIGJhc2VTcHJpdGUsXG4gICAgICB0b3lTcHJpdGUsXG4gICAgICB3b3JkTGFiZWwsXG4gICAgICBwaGFzZTogJ3JvbGxpbmcnLFxuICAgICAgcHJvZ3Jlc3M6IDAsXG4gICAgICB0YXJnZXRTaWRlOiB0aGlzLmFjdGl2ZUdhdGUsXG4gICAgICBob2xkVGltZXI6IDAsXG4gICAgICBpc1JldHJ5LFxuICAgICAgc3RhcnRYOiBMLmN4LFxuICAgICAgc3RhcnRZOiBMLmJlbHRUb3BZICsgMTIsXG4gICAgfTtcblxuICAgIHRoaXMuc291bmRTeXMucGxheVdvcmRDdWUod29yZC53b3JkLCB0aGlzLmN1cnJlbnRQYWlyLm1vZGUsIGlzUmV0cnkpO1xuICAgIHRoaXMuZW1pdFNvdW5kV2F2ZXNPbkNyYXRlQW5kR2F0ZSh3b3JkKTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdFNvdW5kV2F2ZXNPbkNyYXRlQW5kR2F0ZSh3b3JkOiBUb3lXb3JkKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGNyYXRlWCA9IHRoaXMuYWN0aXZlQ3JhdGUgPyB0aGlzLmFjdGl2ZUNyYXRlLmNvbnRhaW5lci54IDogTC5jeDtcbiAgICBjb25zdCBjcmF0ZVkgPSB0aGlzLmFjdGl2ZUNyYXRlID8gdGhpcy5hY3RpdmVDcmF0ZS5jb250YWluZXIueSA6IEwuYmVsdFRvcFkgKyAzMDtcblxuICAgIC8vIEV4cGFuZGluZyB3YXZlZm9ybSByaW5ncyBhcm91bmQgdGhlIGFjdGl2ZSBjcmF0ZVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICB0aGlzLndhdmVSaW5ncy5wdXNoKHtcbiAgICAgICAgeDogY3JhdGVYLFxuICAgICAgICB5OiBjcmF0ZVksXG4gICAgICAgIHJhZGl1czogMTggKyBpICogMTYsXG4gICAgICAgIG1heFJhZGl1czogTC5jcmF0ZVNpemUgKiAxLjE1ICsgaSAqIDIyLFxuICAgICAgICBhbHBoYTogMC45IC0gaSAqIDAuMTgsXG4gICAgICAgIGNvbG9yOiB3b3JkLmFjY2VudENvbG9yLFxuICAgICAgICBsaW5lV2lkdGg6IDUgLSBpLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIGhhcm1vbmljIHdhdmVmb3JtIHJpbmdzIGF0IHRoZSBtYXRjaGluZyBnYXRlXG4gICAgY29uc3QgdGFyZ2V0TGV0dGVyID0gZ2V0VGFyZ2V0TGV0dGVyKHdvcmQsIHRoaXMuY3VycmVudFBhaXIubW9kZSk7XG4gICAgY29uc3QgbWF0Y2hYID0gdGFyZ2V0TGV0dGVyID09PSB0aGlzLmN1cnJlbnRQYWlyLmxlZnRMZXR0ZXIgPyBMLmxlZnRHYXRlWCA6IEwucmlnaHRHYXRlWDtcbiAgICB0aGlzLndhdmVSaW5ncy5wdXNoKHtcbiAgICAgIHg6IG1hdGNoWCxcbiAgICAgIHk6IEwuY2h1dGVZLFxuICAgICAgcmFkaXVzOiAyNixcbiAgICAgIG1heFJhZGl1czogTC5nYXRlVyAqIDAuNzIsXG4gICAgICBhbHBoYTogMC42NSxcbiAgICAgIGNvbG9yOiAweDU3Y2ZjNSxcbiAgICAgIGxpbmVXaWR0aDogNCxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TcGFya2xlcyh4OiBudW1iZXIsIHk6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHBhbGV0dGUgPSBbMHhmZmUwNjYsIDB4N2FkN2NmLCAweGYyNmQzZCwgMHhmZjllYzQsIDB4ZmZmZmZmXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDAuNDtcbiAgICAgIGNvbnN0IHNwZWVkID0gNzUgKyBNYXRoLnJhbmRvbSgpICogMTQwO1xuICAgICAgdGhpcy5zcGFya2xlcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQgLSAzNSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC41NSArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgICBzaXplOiA1ICsgTWF0aC5yYW5kb20oKSAqIDYsXG4gICAgICAgIGNvbG9yOiBwYWxldHRlW2kgJSBwYWxldHRlLmxlbmd0aF0sXG4gICAgICAgIHJvdGF0aW9uOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSxcbiAgICAgICAgdlJvdDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogOCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2hvd0Jhbm5lcih0ZXh0OiBzdHJpbmcsIGNvbG9yOiBudW1iZXIsIGR1cmF0aW9uID0gMS44KTogdm9pZCB7XG4gICAgdGhpcy5iYW5uZXJUZXh0LnNldFRleHQodGV4dCk7XG4gICAgY29uc3QgcGFkWCA9IDI4O1xuICAgIGNvbnN0IGJ3ID0gTWF0aC5tYXgoMjIwLCB0aGlzLmJhbm5lclRleHQud2lkdGggKyBwYWRYICogMik7XG4gICAgY29uc3QgYmggPSB0aGlzLmxheW91dC5pc0NvbXBhY3QgPyA0MiA6IDUyO1xuICAgIHRoaXMuYmFubmVyQmcuY2xlYXIoKTtcbiAgICB0aGlzLmJhbm5lckJnLmZpbGxTdHlsZShjb2xvciwgMC45NSk7XG4gICAgdGhpcy5iYW5uZXJCZy5saW5lU3R5bGUoNCwgMHhmZmY4ZWIsIDEpO1xuICAgIHRoaXMuYmFubmVyQmcuZmlsbFJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgMTgpO1xuICAgIHRoaXMuYmFubmVyQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWJ3IC8gMiwgLWJoIC8gMiwgYncsIGJoLCAxOCk7XG4gICAgdGhpcy5iYW5uZXJDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKS5zZXRTY2FsZSgxKS5zZXRBbHBoYSgxKTtcbiAgICB0aGlzLmJhbm5lclRpbWVyID0gZHVyYXRpb247XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUh1ZFRleHQoKTogdm9pZCB7XG4gICAgdGhpcy5zY29yZVRleHQuc2V0VGV4dChgU29ydGVkOiAke3RoaXMuc2NvcmV9YCk7XG4gICAgdGhpcy5zdHJlYWtUZXh0LnNldFRleHQodGhpcy5zdHJlYWsgPj0gMyA/IGBTdHJlYWs6ICR7dGhpcy5zdHJlYWt9IFx1MjY2QWAgOiBgU3RyZWFrOiAke3RoaXMuc3RyZWFrfWApO1xuICAgIHRoaXMubGF5b3V0SHVkKCk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG4gICAgdGhpcy5iZWx0T2Zmc2V0ICs9IGR0ICogKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJyA/IDU0IDogMjYpO1xuXG4gICAgLy8gU21vb3RoIGRpdmVydGVyIGFybSByb3RhdGlvblxuICAgIGNvbnN0IHRhcmdldEFuZ2xlID0gdGhpcy5hY3RpdmVHYXRlID09PSAnbGVmdCcgPyAtMC42MiA6IDAuNjI7XG4gICAgdGhpcy5kaXZlcnRlckFuZ2xlID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuZGl2ZXJ0ZXJBbmdsZSwgdGFyZ2V0QW5nbGUsIE1hdGgubWluKDEsIGR0ICogMTQpKTtcblxuICAgIC8vIENoZWVyZnVsIGRpc3BhdGNoZXIgaWRsZSArIGNlbGVicmF0aW9uIGJvdW5jZVxuICAgIHRoaXMuZGlzcGF0Y2hlckJvdW5jZSA9IE1hdGgubWF4KDAsIHRoaXMuZGlzcGF0Y2hlckJvdW5jZSAtIGR0ICogMi44KTtcbiAgICBjb25zdCBpZGxlQm9iID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMy40KSAqIDMuNTtcbiAgICBjb25zdCBjaGVlckhvcCA9IE1hdGguc2luKHRoaXMuZGlzcGF0Y2hlckJvdW5jZSAqIE1hdGguUEkpICogMTg7XG4gICAgdGhpcy5kaXNwYXRjaGVyU3ByaXRlLnNldFkodGhpcy5kaXNwYXRjaGVyQmFzZVkgKyBpZGxlQm9iIC0gY2hlZXJIb3ApO1xuXG4gICAgLy8gVXBkYXRlIHJoeXRobWljIHN0cmVhayBjcmVzY2VuZG9cbiAgICB0aGlzLnNvdW5kU3lzLnVwZGF0ZVJoeXRobWljQ3Jlc2NlbmRvKGR0LCB0aGlzLnN0cmVhaywgdGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnKTtcblxuICAgIC8vIFVwZGF0ZSBiYW5uZXIgZmFkZVxuICAgIGlmICh0aGlzLmJhbm5lclRpbWVyID4gMCkge1xuICAgICAgdGhpcy5iYW5uZXJUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmJhbm5lclRpbWVyIDw9IDAuMjUpIHtcbiAgICAgICAgdGhpcy5iYW5uZXJDb250YWluZXIuc2V0QWxwaGEoTWF0aC5tYXgoMCwgdGhpcy5iYW5uZXJUaW1lciAvIDAuMjUpKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmJhbm5lclRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5iYW5uZXJDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGFjdGl2ZSBjcmF0ZSBzdGF0ZSBtYWNoaW5lXG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJykge1xuICAgICAgaWYgKHRoaXMuYWN0aXZlQ3JhdGUpIHtcbiAgICAgICAgdGhpcy51cGRhdGVDcmF0ZShkdCwgdGhpcy5hY3RpdmVDcmF0ZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNwYXduRGVsYXkgLT0gZHQ7XG4gICAgICAgIGlmICh0aGlzLnNwYXduRGVsYXkgPD0gMCkge1xuICAgICAgICAgIHRoaXMuc3Bhd25OZXh0Q3JhdGUoZmFsc2UpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHdhdmVmb3JtIHJpbmdzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMud2F2ZVJpbmdzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCByID0gdGhpcy53YXZlUmluZ3NbaV07XG4gICAgICByLnJhZGl1cyArPSBkdCAqIDExMDtcbiAgICAgIHIuYWxwaGEgLT0gZHQgKiAwLjk1O1xuICAgICAgaWYgKHIuYWxwaGEgPD0gMCB8fCByLnJhZGl1cyA+PSByLm1heFJhZGl1cykge1xuICAgICAgICB0aGlzLndhdmVSaW5ncy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHNwYXJrbGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BhcmtsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnNwYXJrbGVzW2ldO1xuICAgICAgcC5saWZlICs9IGR0O1xuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBwLnZ5ICs9IDE5MCAqIGR0O1xuICAgICAgcC5yb3RhdGlvbiArPSBwLnZSb3QgKiBkdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHRoaXMuc3BhcmtsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuZHJhd0R5bmFtaWNXb3Jrc2hvcCgpO1xuICAgIHRoaXMuZHJhd0Z4TGF5ZXIoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQ3JhdGUoZHQ6IG51bWJlciwgY3JhdGU6IEFjdGl2ZUNyYXRlKTogdm9pZCB7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuICAgIC8vIEdlbnRsZSBQcmUtS1x1MjAxM0sgZnJpZW5kbHkgcGFjZSAofjQuNHMgZG93biB0aGUgYmVsdClcbiAgICBjb25zdCBiZWx0U3BlZWQgPSAwLjIzO1xuXG4gICAgaWYgKGNyYXRlLnBoYXNlID09PSAncm9sbGluZycpIHtcbiAgICAgIGNyYXRlLnByb2dyZXNzICs9IGR0ICogYmVsdFNwZWVkO1xuICAgICAgY29uc3QgdCA9IE1hdGgubWluKGNyYXRlLnByb2dyZXNzLCAxKTtcbiAgICAgIGNyYXRlLmNvbnRhaW5lci54ID0gTC5jeCArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDUpICogMS4yO1xuICAgICAgY3JhdGUuY29udGFpbmVyLnkgPSBQaGFzZXIuTWF0aC5MaW5lYXIoTC5iZWx0VG9wWSArIDEyLCBMLmp1bmN0aW9uWSwgdCk7XG4gICAgICBjcmF0ZS5nbG93UmluZy5zZXRTY2FsZSgxICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNikgKiAwLjA2KTtcblxuICAgICAgaWYgKGNyYXRlLnByb2dyZXNzID49IDEpIHtcbiAgICAgICAgY3JhdGUucGhhc2UgPSAnZGl2ZXJ0aW5nJztcbiAgICAgICAgY3JhdGUucHJvZ3Jlc3MgPSAwO1xuICAgICAgICBjcmF0ZS50YXJnZXRTaWRlID0gdGhpcy5hY3RpdmVHYXRlO1xuICAgICAgICBjcmF0ZS5zdGFydFggPSBjcmF0ZS5jb250YWluZXIueDtcbiAgICAgICAgY3JhdGUuc3RhcnRZID0gY3JhdGUuY29udGFpbmVyLnk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChjcmF0ZS5waGFzZSA9PT0gJ2RpdmVydGluZycpIHtcbiAgICAgIGNyYXRlLnByb2dyZXNzICs9IGR0ICogMS42NTtcbiAgICAgIGNvbnN0IHQgPSBNYXRoLm1pbihjcmF0ZS5wcm9ncmVzcywgMSk7XG4gICAgICBjb25zdCBlYXNlID0gMSAtIE1hdGgucG93KDEgLSB0LCAyKTtcbiAgICAgIGNvbnN0IGRlc3RYID0gY3JhdGUudGFyZ2V0U2lkZSA9PT0gJ2xlZnQnID8gTC5sZWZ0R2F0ZVggOiBMLnJpZ2h0R2F0ZVg7XG4gICAgICBjcmF0ZS5jb250YWluZXIueCA9IFBoYXNlci5NYXRoLkxpbmVhcihjcmF0ZS5zdGFydFgsIGRlc3RYLCBlYXNlKTtcbiAgICAgIGNyYXRlLmNvbnRhaW5lci55ID0gUGhhc2VyLk1hdGguTGluZWFyKGNyYXRlLnN0YXJ0WSwgTC5jaHV0ZVksIGVhc2UpO1xuXG4gICAgICBpZiAoY3JhdGUucHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICB0aGlzLmV2YWx1YXRlQ3JhdGVBdEdhdGUoY3JhdGUpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoY3JhdGUucGhhc2UgPT09ICdjZWxlYnJhdGluZycpIHtcbiAgICAgIGNyYXRlLnByb2dyZXNzICs9IGR0ICogMi4xO1xuICAgICAgY29uc3QgdCA9IE1hdGgubWluKGNyYXRlLnByb2dyZXNzLCAxKTtcbiAgICAgIGNyYXRlLmNvbnRhaW5lci5zZXRTY2FsZSgxICsgdCAqIDAuMjUpO1xuICAgICAgY3JhdGUuY29udGFpbmVyLnNldEFscGhhKDEgLSB0KTtcbiAgICAgIGlmIChjcmF0ZS5wcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgIHRoaXMuY2xlYXJBY3RpdmVDcmF0ZSgpO1xuICAgICAgICB0aGlzLnNwYXduRGVsYXkgPSAwLjQ1O1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoY3JhdGUucGhhc2UgPT09ICdob2xkaW5nJykge1xuICAgICAgY3JhdGUucHJvZ3Jlc3MgKz0gZHQgKiAxLjg7XG4gICAgICBjb25zdCB0ID0gTWF0aC5taW4oY3JhdGUucHJvZ3Jlc3MsIDEpO1xuICAgICAgY29uc3QgYm91bmNlRWFzZSA9IDEgLSBNYXRoLnBvdygxIC0gdCwgMyk7XG4gICAgICBjcmF0ZS5jb250YWluZXIueCA9IFBoYXNlci5NYXRoLkxpbmVhcihjcmF0ZS5zdGFydFgsIEwuY3gsIGJvdW5jZUVhc2UpO1xuICAgICAgY3JhdGUuY29udGFpbmVyLnkgPSBQaGFzZXIuTWF0aC5MaW5lYXIoY3JhdGUuc3RhcnRZLCBMLmhvbGRZLCBib3VuY2VFYXNlKTtcbiAgICAgIGlmIChjcmF0ZS5wcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgIGNyYXRlLmhvbGRUaW1lciAtPSBkdDtcbiAgICAgICAgY3JhdGUuY29udGFpbmVyLnNldFNjYWxlKDEgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA3KSAqIDAuMDQpO1xuICAgICAgICBpZiAoY3JhdGUuaG9sZFRpbWVyIDw9IDApIHtcbiAgICAgICAgICBjcmF0ZS5waGFzZSA9ICdyZXR1cm5pbmcnO1xuICAgICAgICAgIGNyYXRlLnByb2dyZXNzID0gMDtcbiAgICAgICAgICBjcmF0ZS5zdGFydFggPSBjcmF0ZS5jb250YWluZXIueDtcbiAgICAgICAgICBjcmF0ZS5zdGFydFkgPSBjcmF0ZS5jb250YWluZXIueTtcbiAgICAgICAgICBjcmF0ZS5pc1JldHJ5ID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLnNvdW5kU3lzLnBsYXlXb3JkQ3VlKGNyYXRlLndvcmQud29yZCwgdGhpcy5jdXJyZW50UGFpci5tb2RlLCB0cnVlKTtcbiAgICAgICAgICB0aGlzLmVtaXRTb3VuZFdhdmVzT25DcmF0ZUFuZEdhdGUoY3JhdGUud29yZCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGNyYXRlLnBoYXNlID09PSAncmV0dXJuaW5nJykge1xuICAgICAgY3JhdGUucHJvZ3Jlc3MgKz0gZHQgKiAwLjk1O1xuICAgICAgY29uc3QgdCA9IE1hdGgubWluKGNyYXRlLnByb2dyZXNzLCAxKTtcbiAgICAgIC8vIFNtb290aCBjdXJ2ZWQgYXJjIGFsb25nIHRoZSBsZWZ0IHNpZGUgYmFjayB0byB0aGUgdXBwZXIgYmVsdFxuICAgICAgY29uc3QgYXJjWCA9IEwuY3ggLSBMLmJlbHRXaWR0aCAqIDAuOTUgKiBNYXRoLnNpbihNYXRoLlBJICogdCk7XG4gICAgICBjb25zdCBhcmNZID0gUGhhc2VyLk1hdGguTGluZWFyKEwuaG9sZFksIEwuYmVsdFRvcFkgKyAxMiwgdCk7XG4gICAgICBjcmF0ZS5jb250YWluZXIuc2V0UG9zaXRpb24oYXJjWCwgYXJjWSkuc2V0U2NhbGUoMSk7XG4gICAgICBpZiAoY3JhdGUucHJvZ3Jlc3MgPj0gMSkge1xuICAgICAgICBjcmF0ZS5waGFzZSA9ICdyb2xsaW5nJztcbiAgICAgICAgY3JhdGUucHJvZ3Jlc3MgPSAwO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZXZhbHVhdGVDcmF0ZUF0R2F0ZShjcmF0ZTogQWN0aXZlQ3JhdGUpOiB2b2lkIHtcbiAgICBjb25zdCBMID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgY2hvc2VuTGV0dGVyID1cbiAgICAgIGNyYXRlLnRhcmdldFNpZGUgPT09ICdsZWZ0JyA/IHRoaXMuY3VycmVudFBhaXIubGVmdExldHRlciA6IHRoaXMuY3VycmVudFBhaXIucmlnaHRMZXR0ZXI7XG4gICAgY29uc3QgZXhwZWN0ZWRMZXR0ZXIgPSBnZXRUYXJnZXRMZXR0ZXIoY3JhdGUud29yZCwgdGhpcy5jdXJyZW50UGFpci5tb2RlKTtcbiAgICBjb25zdCBnYXRlWCA9IGNyYXRlLnRhcmdldFNpZGUgPT09ICdsZWZ0JyA/IEwubGVmdEdhdGVYIDogTC5yaWdodEdhdGVYO1xuXG4gICAgaWYgKGNob3NlbkxldHRlciA9PT0gZXhwZWN0ZWRMZXR0ZXIpIHtcbiAgICAgIC8vIENvcnJlY3QgbWF0Y2ghXG4gICAgICB0aGlzLnNjb3JlICs9IDE7XG4gICAgICB0aGlzLnN0cmVhayArPSAxO1xuICAgICAgdGhpcy5zb3J0ZWRJblJvdW5kICs9IDE7XG4gICAgICB0aGlzLmRpc3BhdGNoZXJCb3VuY2UgPSAxLjA7XG5cbiAgICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5iZXN0U2NvcmUpIHtcbiAgICAgICAgdGhpcy5iZXN0U2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc3RyZWFrID4gdGhpcy5iZXN0U3RyZWFrKSB7XG4gICAgICAgIHRoaXMuYmVzdFN0cmVhayA9IHRoaXMuc3RyZWFrO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnNvdW5kU3lzLnBsYXlDb3JyZWN0TWF0Y2goXG4gICAgICAgIGNyYXRlLndvcmQud29yZCxcbiAgICAgICAgZXhwZWN0ZWRMZXR0ZXIsXG4gICAgICAgIHRoaXMuY3VycmVudFBhaXIubW9kZSxcbiAgICAgICAgdGhpcy5zdHJlYWssXG4gICAgICApO1xuXG4gICAgICAvLyBDZWxlYnJhdG9yeSB3YXZlZm9ybSByaW5ncyAmIHNwYXJrbGVzIGF0IHRoZSBtYXRjaGluZyBnYXRlXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgICB0aGlzLndhdmVSaW5ncy5wdXNoKHtcbiAgICAgICAgICB4OiBnYXRlWCxcbiAgICAgICAgICB5OiBMLmNodXRlWSxcbiAgICAgICAgICByYWRpdXM6IDIyICsgaSAqIDE4LFxuICAgICAgICAgIG1heFJhZGl1czogTC5nYXRlVyAqIDEuMTUgKyBpICogMjQsXG4gICAgICAgICAgYWxwaGE6IDAuOTUgLSBpICogMC4yLFxuICAgICAgICAgIGNvbG9yOiAweGZmZTA2NixcbiAgICAgICAgICBsaW5lV2lkdGg6IDYgLSBpLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3Bhd25TcGFya2xlcyhnYXRlWCwgTC5jaHV0ZVksIDE0ICsgTWF0aC5taW4odGhpcy5zdHJlYWsgKiAyLCAxMikpO1xuXG4gICAgICBjb25zdCB2ZXJiID0gdGhpcy5jdXJyZW50UGFpci5tb2RlID09PSAnYmVnaW5uaW5nJyA/ICdzdGFydHMgd2l0aCcgOiAnZW5kcyB3aXRoJztcbiAgICAgIGNvbnN0IHN0cmVha1RhZyA9IHRoaXMuc3RyZWFrID49IDMgPyBgICBcdTI2MDUgJHt0aGlzLnN0cmVha30gaW4gYSByb3chYCA6ICcnO1xuICAgICAgdGhpcy5zaG93QmFubmVyKGAke2NyYXRlLndvcmQud29yZH0gJHt2ZXJifSAke2V4cGVjdGVkTGV0dGVyfSEke3N0cmVha1RhZ31gLCAweDNlYTg4ZSwgMS45KTtcblxuICAgICAgY3JhdGUucGhhc2UgPSAnY2VsZWJyYXRpbmcnO1xuICAgICAgY3JhdGUucHJvZ3Jlc3MgPSAwO1xuXG4gICAgICAvLyBTYXZlIG1pbGVzdG9uZSAmIGFkdmFuY2Ugcm91bmQgZXZlcnkgNCBjcmF0ZXNcbiAgICAgIHZvaWQgc2F2ZVN0YXRlKCdzb3VuZHdhdmVfc29ydGVyX3JlY29yZHMnLCB7XG4gICAgICAgIGJlc3RTY29yZTogdGhpcy5iZXN0U2NvcmUsXG4gICAgICAgIGJlc3RTdHJlYWs6IHRoaXMuYmVzdFN0cmVhayxcbiAgICAgIH0pO1xuXG4gICAgICBpZiAodGhpcy5zb3J0ZWRJblJvdW5kID49IDQpIHtcbiAgICAgICAgdGhpcy5yb3VuZEluZGV4ICs9IDE7XG4gICAgICAgIHRoaXMuc2V0dXBSb3VuZCh0aGlzLnJvdW5kSW5kZXgpO1xuICAgICAgICB0aGlzLnNvdW5kU3lzLnBsYXlSb3VuZEZhbmZhcmUoKTtcbiAgICAgIH1cbiAgICAgIHRoaXMudXBkYXRlSHVkVGV4dCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBHZW50bGUgYm91bmNlIGJhY2sgdG8gdGhlIE5ldXRyYWwgSG9sZGluZyBab25lIGZvciBhbm90aGVyIGxpc3RlbiFcbiAgICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMuc291bmRTeXMucGxheUdlbnRsZUJvdW5jZSgpO1xuICAgICAgdGhpcy5zaG93QmFubmVyKGBMaXN0ZW4gYWdhaW4gdG8gXCIke2NyYXRlLndvcmQud29yZH1cIiFgLCAweGU2OTU0NSwgMS41KTtcbiAgICAgIGNyYXRlLnBoYXNlID0gJ2hvbGRpbmcnO1xuICAgICAgY3JhdGUucHJvZ3Jlc3MgPSAwO1xuICAgICAgY3JhdGUuaG9sZFRpbWVyID0gMC45NTtcbiAgICAgIGNyYXRlLnN0YXJ0WCA9IGNyYXRlLmNvbnRhaW5lci54O1xuICAgICAgY3JhdGUuc3RhcnRZID0gY3JhdGUuY29udGFpbmVyLnk7XG4gICAgICB0aGlzLnVwZGF0ZUh1ZFRleHQoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdGeExheWVyKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmZ4R2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIFdhdmVmb3JtIHJpbmdzXG4gICAgZm9yIChjb25zdCByIG9mIHRoaXMud2F2ZVJpbmdzKSB7XG4gICAgICBnLmxpbmVTdHlsZShNYXRoLm1heCgxLjUsIHIubGluZVdpZHRoKSwgci5jb2xvciwgTWF0aC5tYXgoMCwgci5hbHBoYSkpO1xuICAgICAgZy5zdHJva2VDaXJjbGUoci54LCByLnksIHIucmFkaXVzKTtcbiAgICB9XG5cbiAgICAvLyBTcGFya2xlc1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnNwYXJrbGVzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IE1hdGgubWF4KDAsIDEgLSBwLmxpZmUgLyBwLm1heExpZmUpO1xuICAgICAgZy5maWxsU3R5bGUocC5jb2xvciwgYWxwaGEpO1xuICAgICAgLy8gNC1wb2ludCBkaWFtb25kIHN0YXJcbiAgICAgIGNvbnN0IHMgPSBwLnNpemU7XG4gICAgICBnLmZpbGxUcmlhbmdsZShwLngsIHAueSAtIHMsIHAueCArIHMgKiAwLjQ1LCBwLnksIHAueCwgcC55ICsgcyk7XG4gICAgICBnLmZpbGxUcmlhbmdsZShwLngsIHAueSAtIHMsIHAueCAtIHMgKiAwLjQ1LCBwLnksIHAueCwgcC55ICsgcyk7XG4gICAgICBnLmZpbGxUcmlhbmdsZShwLnggLSBzLCBwLnksIHAueCwgcC55ICsgcyAqIDAuNDUsIHAueCArIHMsIHAueSk7XG4gICAgICBnLmZpbGxUcmlhbmdsZShwLnggLSBzLCBwLnksIHAueCwgcC55IC0gcyAqIDAuNDUsIHAueCArIHMsIHAueSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwb2xsSGFyZHdhcmVHYW1lcGFkKCk6IHZvaWQge1xuICAgIGlmICh0eXBlb2YgbmF2aWdhdG9yID09PSAndW5kZWZpbmVkJyB8fCB0eXBlb2YgbmF2aWdhdG9yLmdldEdhbWVwYWRzICE9PSAnZnVuY3Rpb24nKSByZXR1cm47XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpO1xuICAgIGNvbnN0IHBhZCA9IHBhZHM/LlswXTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgbGVmdERvd24gPSAocGFkLmF4ZXM/LlswXSA/PyAwKSA8IC0wLjUgfHwgQm9vbGVhbihwYWQuYnV0dG9ucz8uWzE0XT8ucHJlc3NlZCk7XG4gICAgY29uc3QgcmlnaHREb3duID0gKHBhZC5heGVzPy5bMF0gPz8gMCkgPiAwLjUgfHwgQm9vbGVhbihwYWQuYnV0dG9ucz8uWzE1XT8ucHJlc3NlZCk7XG4gICAgY29uc3QgYURvd24gPSBCb29sZWFuKHBhZC5idXR0b25zPy5bMF0/LnByZXNzZWQpO1xuXG4gICAgaWYgKGxlZnREb3duICYmICF0aGlzLnByZXZHYW1lcGFkTGVmdCAmJiB0aGlzLnNjcmVlblN0YXRlID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMuc2V0R2F0ZSgnbGVmdCcsIHRydWUpO1xuICAgIH1cbiAgICBpZiAocmlnaHREb3duICYmICF0aGlzLnByZXZHYW1lcGFkUmlnaHQgJiYgdGhpcy5zY3JlZW5TdGF0ZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnNldEdhdGUoJ3JpZ2h0JywgdHJ1ZSk7XG4gICAgfVxuICAgIGlmIChhRG93biAmJiAhdGhpcy5wcmV2R2FtZXBhZEEpIHtcbiAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlID09PSAndGl0bGUnKSB7XG4gICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLnJlcGxheUN1ZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucHJldkdhbWVwYWRMZWZ0ID0gbGVmdERvd247XG4gICAgdGhpcy5wcmV2R2FtZXBhZFJpZ2h0ID0gcmlnaHREb3duO1xuICAgIHRoaXMucHJldkdhbWVwYWRBID0gYURvd247XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIHRoaXMucG9sbEhhcmR3YXJlR2FtZXBhZCgpO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW5TdGF0ZSxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgYmVzdFNjb3JlOiB0aGlzLmJlc3RTY29yZSxcbiAgICAgIHN0cmVhazogdGhpcy5zdHJlYWssXG4gICAgICBiZXN0U3RyZWFrOiB0aGlzLmJlc3RTdHJlYWssXG4gICAgICBsaXZlczogMyxcbiAgICAgIG1vZGU6IHRoaXMuY3VycmVudFBhaXIubW9kZSxcbiAgICAgIHJvdW5kOiB0aGlzLnJvdW5kSW5kZXggKyAxLFxuICAgICAgYWN0aXZlR2F0ZTogdGhpcy5hY3RpdmVHYXRlLFxuICAgICAgbGVmdExldHRlcjogdGhpcy5jdXJyZW50UGFpci5sZWZ0TGV0dGVyLFxuICAgICAgcmlnaHRMZXR0ZXI6IHRoaXMuY3VycmVudFBhaXIucmlnaHRMZXR0ZXIsXG4gICAgICBjdXJyZW50V29yZDogdGhpcy5hY3RpdmVDcmF0ZT8ud29yZC53b3JkID8/IG51bGwsXG4gICAgICBtdXRlZDogdGhpcy5zb3VuZFN5cz8uaXNNdXRlZCgpID8/IGZhbHNlLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIGFjdGl2ZUdhdGU6IHRoaXMuYWN0aXZlR2F0ZSxcbiAgICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2NlbmUgPSB0aGlzO1xuICAgIGNvbnN0IGhhbmRsZTogR2FtZUhhbmRsZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgICAgcmV0dXJuIHNjZW5lLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3Qgc3RlcER0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzY2VuZS5zdGVwU2ltdWxhdGlvbihzdGVwRHQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2UoKSB7XG4gICAgICAgIHNjZW5lLnBhdXNlZCA9IHRydWU7XG4gICAgICAgIHNjZW5lLnNvdW5kU3lzPy5zZXRCZWx0SHVtQWN0aXZlKGZhbHNlKTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKSB7XG4gICAgICAgIHNjZW5lLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgICBpZiAoc2NlbmUuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJykge1xuICAgICAgICAgIHNjZW5lLnNvdW5kU3lzPy5zZXRCZWx0SHVtQWN0aXZlKHRydWUpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgc2V0R2F0ZShzaWRlOiBHYXRlU2lkZSkge1xuICAgICAgICBzY2VuZS5zZXRHYXRlKHNpZGUsIHRydWUpO1xuICAgICAgfSxcbiAgICAgIHJlcGxheUN1ZSgpIHtcbiAgICAgICAgc2NlbmUucmVwbGF5Q3VlKCk7XG4gICAgICB9LFxuICAgICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgICAgc2NlbmUudG9nZ2xlTXV0ZSgpO1xuICAgICAgfSxcbiAgICAgIHRvZ2dsZU1vZGUoKSB7XG4gICAgICAgIHNjZW5lLnRvZ2dsZU1vZGUoKTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWUoKSB7XG4gICAgICAgIHNjZW5lLnN0YXJ0R2FtZSgpO1xuICAgICAgfSxcbiAgICB9O1xuICAgIHdpbmRvdy5nYW1lID0gaGFuZGxlO1xuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuaW1wb3J0IHR5cGUgeyBQaG9uZW1lTW9kZSB9IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgQ1JFU0NFTkRPX1NDQUxFID0gWzUyMy4yNSwgNTg3LjMzLCA2NTkuMjUsIDc4My45OSwgODgwLjAsIDEwNDYuNSwgMTE3NC42NiwgMTMxOC41MV07XG5cbmV4cG9ydCBjbGFzcyBXb3Jrc2hvcFNvdW5kU3lzdGVtIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHNwZWVjaFZvaWNlOiBTcGVlY2hTeW50aGVzaXNWb2ljZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJlbHRIdW1Pc2M6IE9zY2lsbGF0b3JOb2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYmVsdEh1bUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcHVsc2VUaW1lciA9IDA7XG4gIHByaXZhdGUgcHVsc2VTdGVwID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjI0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdzb3VuZHdhdmVfdG95X3NvcnRlcl9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDM1LFxuICAgIH0pO1xuICAgIHRoaXMuaW5pdFNwZWVjaFZvaWNlcygpO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0U3BlZWNoVm9pY2VzKCk6IHZvaWQge1xuICAgIGlmICh0eXBlb2Ygd2luZG93ID09PSAndW5kZWZpbmVkJyB8fCAhKCdzcGVlY2hTeW50aGVzaXMnIGluIHdpbmRvdykpIHJldHVybjtcbiAgICBjb25zdCBwaWNrVm9pY2UgPSAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCB2b2ljZXMgPSB3aW5kb3cuc3BlZWNoU3ludGhlc2lzLmdldFZvaWNlcygpO1xuICAgICAgICBpZiAoIXZvaWNlcyB8fCB2b2ljZXMubGVuZ3RoID09PSAwKSByZXR1cm47XG4gICAgICAgIGNvbnN0IGVuVm9pY2VzID0gdm9pY2VzLmZpbHRlcigodikgPT4gdi5sYW5nICYmIHYubGFuZy50b0xvd2VyQ2FzZSgpLnN0YXJ0c1dpdGgoJ2VuJykpO1xuICAgICAgICBjb25zdCBwcmVmZXJyZWQgPVxuICAgICAgICAgIGVuVm9pY2VzLmZpbmQoKHYpID0+IC9zYW1hbnRoYXxnb29nbGUgdXMgZW5nbGlzaHxhcmlhfHppcmF8a2FyZW58ZmVtYWxlL2kudGVzdCh2Lm5hbWUpKSB8fFxuICAgICAgICAgIGVuVm9pY2VzLmZpbmQoKHYpID0+IHYubGFuZy50b0xvd2VyQ2FzZSgpID09PSAnZW4tdXMnKSB8fFxuICAgICAgICAgIGVuVm9pY2VzWzBdIHx8XG4gICAgICAgICAgdm9pY2VzWzBdO1xuICAgICAgICB0aGlzLnNwZWVjaFZvaWNlID0gcHJlZmVycmVkID8/IG51bGw7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gSWdub3JlIHJlc3RyaWN0ZWQgc3BlZWNoU3ludGhlc2lzIGVudmlyb25tZW50c1xuICAgICAgfVxuICAgIH07XG4gICAgcGlja1ZvaWNlKCk7XG4gICAgdHJ5IHtcbiAgICAgIHdpbmRvdy5zcGVlY2hTeW50aGVzaXMub252b2ljZXNjaGFuZ2VkID0gcGlja1ZvaWNlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlXG4gICAgfVxuICB9XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby93b3Jrc2hvcF9iZ20ubXAzJyxcbiAgICAgIGdhdGVfY2xhY2s6ICdhc3NldHMvYXVkaW8vZ2F0ZV9jbGFjay53YXYnLFxuICAgICAgY2hpbWVfY29ycmVjdDogJ2Fzc2V0cy9hdWRpby9jaGltZV9jb3JyZWN0LndhdicsXG4gICAgICBib3VuY2VfZ2VudGxlOiAnYXNzZXRzL2F1ZGlvL2JvdW5jZV9nZW50bGUud2F2JyxcbiAgICAgIGN1ZV93aG9vc2g6ICdhc3NldHMvYXVkaW8vY3VlX3dob29zaC53YXYnLFxuICAgICAgcm91bmRfZmFuZmFyZTogJ2Fzc2V0cy9hdWRpby9yb3VuZF9mYW5mYXJlLndhdicsXG4gICAgfSk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5hdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4yMiwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICAgIHRoaXMuZW5zdXJlQmVsdEh1bSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBlbnN1cmVCZWx0SHVtKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMuYXVkaW8uY29udGV4dDtcbiAgICBjb25zdCBidXMgPSB0aGlzLmF1ZGlvLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIWJ1cyB8fCB0aGlzLmJlbHRIdW1Pc2MpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS52YWx1ZSA9IDgyO1xuICAgICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgICBmaWx0ZXIuZnJlcXVlbmN5LnZhbHVlID0gMTgwO1xuICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gMC4wO1xuICAgICAgb3NjLmNvbm5lY3QoZmlsdGVyKTtcbiAgICAgIGZpbHRlci5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJ1cyk7XG4gICAgICBvc2Muc3RhcnQoKTtcbiAgICAgIHRoaXMuYmVsdEh1bU9zYyA9IG9zYztcbiAgICAgIHRoaXMuYmVsdEh1bUdhaW4gPSBnYWluO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGlmIEF1ZGlvQ29udGV4dCBjYW5ub3Qgc3RhcnQgeWV0XG4gICAgfVxuICB9XG5cbiAgc2V0QmVsdEh1bUFjdGl2ZShhY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgaWYgKCFjdHggfHwgIXRoaXMuYmVsdEh1bUdhaW4pIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3QgdGFyZ2V0ID0gYWN0aXZlICYmICF0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/IDAuMDMyIDogMC4wO1xuICAgIHRyeSB7XG4gICAgICB0aGlzLmJlbHRIdW1HYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzKG5vdyk7XG4gICAgICB0aGlzLmJlbHRIdW1HYWluLmdhaW4uc2V0VGFyZ2V0QXRUaW1lKHRhcmdldCwgbm93LCAwLjA4KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZVxuICAgIH1cbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIGlmIChtdXRlZCkge1xuICAgICAgdGhpcy5jYW5jZWxTcGVlY2goKTtcbiAgICAgIHRoaXMuc2V0QmVsdEh1bUFjdGl2ZShmYWxzZSk7XG4gICAgfVxuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIGNhbmNlbFNwZWVjaCgpOiB2b2lkIHtcbiAgICBpZiAodHlwZW9mIHdpbmRvdyA9PT0gJ3VuZGVmaW5lZCcgfHwgISgnc3BlZWNoU3ludGhlc2lzJyBpbiB3aW5kb3cpKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIHdpbmRvdy5zcGVlY2hTeW50aGVzaXMuY2FuY2VsKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmVcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwZWFrVGV4dCh0ZXh0OiBzdHJpbmcsIHJhdGUgPSAwLjksIHBpdGNoID0gMS4xMik6IHZvaWQge1xuICAgIGlmICh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSkgcmV0dXJuO1xuICAgIGlmICh0eXBlb2Ygd2luZG93ID09PSAndW5kZWZpbmVkJyB8fCAhKCdzcGVlY2hTeW50aGVzaXMnIGluIHdpbmRvdykpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgd2luZG93LnNwZWVjaFN5bnRoZXNpcy5jYW5jZWwoKTtcbiAgICAgIGNvbnN0IHV0dGVyID0gbmV3IFNwZWVjaFN5bnRoZXNpc1V0dGVyYW5jZSh0ZXh0KTtcbiAgICAgIHV0dGVyLmxhbmcgPSAnZW4tVVMnO1xuICAgICAgdXR0ZXIucmF0ZSA9IHJhdGU7XG4gICAgICB1dHRlci5waXRjaCA9IHBpdGNoO1xuICAgICAgdXR0ZXIudm9sdW1lID0gMC45NTtcbiAgICAgIGlmICh0aGlzLnNwZWVjaFZvaWNlKSB7XG4gICAgICAgIHV0dGVyLnZvaWNlID0gdGhpcy5zcGVlY2hWb2ljZTtcbiAgICAgIH1cbiAgICAgIHdpbmRvdy5zcGVlY2hTeW50aGVzaXMuc3BlYWsodXR0ZXIpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbGJhY2sgY2hpbWVzIHN0aWxsIHBsYXkgY2xlYW5seVxuICAgIH1cbiAgfVxuXG4gIHBsYXlHYXRlQ2xhY2soc2lkZTogJ2xlZnQnIHwgJ3JpZ2h0Jyk6IHZvaWQge1xuICAgIGlmICghdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnZ2F0ZV9jbGFjaycsIHtcbiAgICAgIHZvbHVtZTogMC43MixcbiAgICAgIHJhdGU6IHNpZGUgPT09ICdsZWZ0JyA/IDAuOTYgOiAxLjA2LFxuICAgICAgaml0dGVyOiAwLjAzLFxuICAgIH0pO1xuICB9XG5cbiAgcGxheVdvcmRDdWUod29yZDogc3RyaW5nLCBtb2RlOiBQaG9uZW1lTW9kZSwgaXNSZXRyeSA9IGZhbHNlKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5sb2NrZWQpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY3VlX3dob29zaCcsIHsgdm9sdW1lOiAwLjQyLCByYXRlOiBpc1JldHJ5ID8gMC45NCA6IDEuMDQgfSk7XG4gICAgfVxuICAgIGlmIChpc1JldHJ5KSB7XG4gICAgICB0aGlzLnNwZWFrVGV4dChgVHJ5IGFnYWluISAke3dvcmR9IWAsIDAuODgsIDEuMTQpO1xuICAgIH0gZWxzZSBpZiAobW9kZSA9PT0gJ2JlZ2lubmluZycpIHtcbiAgICAgIHRoaXMuc3BlYWtUZXh0KGAke3dvcmR9IWAsIDAuODgsIDEuMTQpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNwZWFrVGV4dChgJHt3b3JkfSFgLCAwLjg2LCAxLjEyKTtcbiAgICB9XG4gIH1cblxuICBwbGF5Q29ycmVjdE1hdGNoKHdvcmQ6IHN0cmluZywgbGV0dGVyOiBzdHJpbmcsIG1vZGU6IFBob25lbWVNb2RlLCBzdHJlYWs6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnVubG9ja2VkKSB7XG4gICAgICBjb25zdCBwaXRjaEJvb3N0ID0gTWF0aC5taW4oMS4wICsgKHN0cmVhayAtIDEpICogMC4wNCwgMS4yOCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NoaW1lX2NvcnJlY3QnLCB7IHZvbHVtZTogMC43OCwgcmF0ZTogcGl0Y2hCb29zdCB9KTtcbiAgICAgIHRoaXMucGxheVN0cmVha0NyZXNjZW5kb0J1cnN0KHN0cmVhayk7XG4gICAgfVxuICAgIGNvbnN0IHBocmFzZSA9XG4gICAgICBtb2RlID09PSAnYmVnaW5uaW5nJ1xuICAgICAgICA/IGAke3dvcmR9IHN0YXJ0cyB3aXRoICR7bGV0dGVyfSFgXG4gICAgICAgIDogYCR7d29yZH0gZW5kcyB3aXRoICR7bGV0dGVyfSFgO1xuICAgIHRoaXMuc3BlYWtUZXh0KHBocmFzZSwgMC45MiwgMS4xNSk7XG4gIH1cblxuICBwbGF5R2VudGxlQm91bmNlKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnYm91bmNlX2dlbnRsZScsIHsgdm9sdW1lOiAwLjY1LCByYXRlOiAxLjAsIGppdHRlcjogMC4wNCB9KTtcbiAgfVxuXG4gIHBsYXlSb3VuZEZhbmZhcmUoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdyb3VuZF9mYW5mYXJlJywgeyB2b2x1bWU6IDAuNzUgfSk7XG4gIH1cblxuICAvKipcbiAgICogUGxheXMgYW4gYXNjZW5kaW5nIGxheWVyZWQgV2ViIEF1ZGlvIHN5bnRoL21hcmltYmEgYnVyc3QgdGhhdCBpbnRlbnNpZmllcyB3aXRoIHN0cmVhay5cbiAgICovXG4gIHByaXZhdGUgcGxheVN0cmVha0NyZXNjZW5kb0J1cnN0KHN0cmVhazogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5hdWRpby5jb250ZXh0O1xuICAgIGNvbnN0IGJ1cyA9IHRoaXMuYXVkaW8uc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhYnVzIHx8IHRoaXMuYXVkaW8uaXNNdXRlZCgpKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3QgbGF5ZXJzID0gTWF0aC5taW4oc3RyZWFrLCA2KTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGxheWVyczsgaSsrKSB7XG4gICAgICBjb25zdCBmcmVxID0gQ1JFU0NFTkRPX1NDQUxFWyhpICsgTWF0aC5taW4oc3RyZWFrIC0gMSwgMykpICUgQ1JFU0NFTkRPX1NDQUxFLmxlbmd0aF07XG4gICAgICBjb25zdCBzdGFydCA9IG5vdyArIGkgKiAwLjA1NTtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBvc2MudHlwZSA9IGkgJSAyID09PSAwID8gJ3RyaWFuZ2xlJyA6ICdzaW5lJztcbiAgICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBzdGFydCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgc3RhcnQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xNCwgc3RhcnQgKyAwLjAxNSk7XG4gICAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBzdGFydCArIDAuMjQpO1xuICAgICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KGJ1cyk7XG4gICAgICAgIG9zYy5zdGFydChzdGFydCk7XG4gICAgICAgIG9zYy5zdG9wKHN0YXJ0ICsgMC4yNik7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gSWdub3JlXG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIFN1YnRsZSByaHl0aG1pYyB3b3Jrc2hvcCBjcmVzY2VuZG8gcHVsc2Ugd2hpbGUgc3RyZWFrID49IDIuXG4gICAqL1xuICB1cGRhdGVSaHl0aG1pY0NyZXNjZW5kbyhkdDogbnVtYmVyLCBzdHJlYWs6IG51bWJlciwgcGxheWluZzogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICghcGxheWluZyB8fCAhdGhpcy51bmxvY2tlZCB8fCB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSB8fCBzdHJlYWsgPCAyKSB7XG4gICAgICB0aGlzLnB1bHNlVGltZXIgPSAwO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBjdHggPSB0aGlzLmF1ZGlvLmNvbnRleHQ7XG4gICAgY29uc3QgYnVzID0gdGhpcy5hdWRpby5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFidXMpIHJldHVybjtcblxuICAgIC8vIDEwOCBCUE0gZWlnaHRoLW5vdGUgZ3JpZCAofjAuMjc4cylcbiAgICBjb25zdCBzdGVwSW50ZXJ2YWwgPSAwLjI3ODtcbiAgICB0aGlzLnB1bHNlVGltZXIgKz0gZHQ7XG4gICAgaWYgKHRoaXMucHVsc2VUaW1lciA8IHN0ZXBJbnRlcnZhbCkgcmV0dXJuO1xuICAgIHRoaXMucHVsc2VUaW1lciAtPSBzdGVwSW50ZXJ2YWw7XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3QgaW50ZW5zaXR5ID0gTWF0aC5taW4oKHN0cmVhayAtIDEpIC8gNSwgMSk7XG4gICAgY29uc3Qgc3RlcCA9IHRoaXMucHVsc2VTdGVwICUgODtcbiAgICB0aGlzLnB1bHNlU3RlcCsrO1xuXG4gICAgdHJ5IHtcbiAgICAgIC8vIFNvZnQgd29vZGJsb2NrIGJlYXQgb24gZXZlbiBzdGVwc1xuICAgICAgaWYgKHN0ZXAgJSAyID09PSAwKSB7XG4gICAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShzdGVwICUgNCA9PT0gMCA/IDY2MCA6IDUyMCwgbm93KTtcbiAgICAgICAgb3NjLmZyZXF1ZW5jeS5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDM0MCwgbm93ICsgMC4wNSk7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMSwgbm93KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMDQ1ICogKDAuNSArIGludGVuc2l0eSAqIDAuNSksIG5vdyArIDAuMDA4KTtcbiAgICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDcpO1xuICAgICAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KGJ1cyk7XG4gICAgICAgIG9zYy5zdGFydChub3cpO1xuICAgICAgICBvc2Muc3RvcChub3cgKyAwLjA4KTtcbiAgICAgIH1cblxuICAgICAgLy8gQXQgc3RyZWFrID49IDQsIGFkZCBicmlnaHQgdHdpbmtsaW5nIGJlbGwgb2ZmLWJlYXRzXG4gICAgICBpZiAoc3RyZWFrID49IDQgJiYgc3RlcCAlIDIgPT09IDEpIHtcbiAgICAgICAgY29uc3QgYmVsbE5vdGVzID0gWzEwNDYuNSwgMTE3NC42NiwgMTMxOC41MSwgMTU2Ny45OF07XG4gICAgICAgIGNvbnN0IGZyZXEgPSBiZWxsTm90ZXNbKHN0ZXAgPj4gMSkgJSBiZWxsTm90ZXMubGVuZ3RoXTtcbiAgICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBub3cpO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIG5vdyk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjAzMiAqIGludGVuc2l0eSwgbm93ICsgMC4wMSk7XG4gICAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjE0KTtcbiAgICAgICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChidXMpO1xuICAgICAgICBvc2Muc3RhcnQobm93KTtcbiAgICAgICAgb3NjLnN0b3Aobm93ICsgMC4xNSk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmVcbiAgICB9XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMuY2FuY2VsU3BlZWNoKCk7XG4gICAgdHJ5IHtcbiAgICAgIHRoaXMuYmVsdEh1bU9zYz8uc3RvcCgpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlXG4gICAgfVxuICAgIHRoaXMuYmVsdEh1bU9zYyA9IG51bGw7XG4gICAgdGhpcy5iZWx0SHVtR2FpbiA9IG51bGw7XG4gICAgdGhpcy5hdWRpby5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IEdhdGVQYWlyLCBQaG9uZW1lTW9kZSwgVG95V29yZCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFRPWV9XT1JEUzogVG95V29yZFtdID0gW1xuICB7XG4gICAgaWQ6ICdjYXQnLFxuICAgIHdvcmQ6ICdDYXQnLFxuICAgIHNwcml0ZUtleTogJ3RveV9jYXQnLFxuICAgIGJlZ2lubmluZ0xldHRlcjogJ0MnLFxuICAgIGJlZ2lubmluZ1Bob25lbWU6ICcvay8nLFxuICAgIGVuZGluZ0xldHRlcjogJ1QnLFxuICAgIGVuZGluZ1Bob25lbWU6ICcvdC8nLFxuICAgIGFjY2VudENvbG9yOiAweGY0OGM0MixcbiAgfSxcbiAge1xuICAgIGlkOiAnc3VuJyxcbiAgICB3b3JkOiAnU3VuJyxcbiAgICBzcHJpdGVLZXk6ICd0b3lfc3VuJyxcbiAgICBiZWdpbm5pbmdMZXR0ZXI6ICdTJyxcbiAgICBiZWdpbm5pbmdQaG9uZW1lOiAnL3MvJyxcbiAgICBlbmRpbmdMZXR0ZXI6ICdOJyxcbiAgICBlbmRpbmdQaG9uZW1lOiAnL24vJyxcbiAgICBhY2NlbnRDb2xvcjogMHhmNWI4MmUsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2RvZycsXG4gICAgd29yZDogJ0RvZycsXG4gICAgc3ByaXRlS2V5OiAndG95X2RvZycsXG4gICAgYmVnaW5uaW5nTGV0dGVyOiAnRCcsXG4gICAgYmVnaW5uaW5nUGhvbmVtZTogJy9kLycsXG4gICAgZW5kaW5nTGV0dGVyOiAnRycsXG4gICAgZW5kaW5nUGhvbmVtZTogJy9nLycsXG4gICAgYWNjZW50Q29sb3I6IDB4YzI3YjQ4LFxuICB9LFxuICB7XG4gICAgaWQ6ICdoYXQnLFxuICAgIHdvcmQ6ICdIYXQnLFxuICAgIHNwcml0ZUtleTogJ3RveV9oYXQnLFxuICAgIGJlZ2lubmluZ0xldHRlcjogJ0gnLFxuICAgIGJlZ2lubmluZ1Bob25lbWU6ICcvaC8nLFxuICAgIGVuZGluZ0xldHRlcjogJ1QnLFxuICAgIGVuZGluZ1Bob25lbWU6ICcvdC8nLFxuICAgIGFjY2VudENvbG9yOiAweGU2NTI1MixcbiAgfSxcbiAge1xuICAgIGlkOiAnYnVzJyxcbiAgICB3b3JkOiAnQnVzJyxcbiAgICBzcHJpdGVLZXk6ICd0b3lfYnVzJyxcbiAgICBiZWdpbm5pbmdMZXR0ZXI6ICdCJyxcbiAgICBiZWdpbm5pbmdQaG9uZW1lOiAnL2IvJyxcbiAgICBlbmRpbmdMZXR0ZXI6ICdTJyxcbiAgICBlbmRpbmdQaG9uZW1lOiAnL3MvJyxcbiAgICBhY2NlbnRDb2xvcjogMHhmMmJjMmMsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3BpZycsXG4gICAgd29yZDogJ1BpZycsXG4gICAgc3ByaXRlS2V5OiAndG95X3BpZycsXG4gICAgYmVnaW5uaW5nTGV0dGVyOiAnUCcsXG4gICAgYmVnaW5uaW5nUGhvbmVtZTogJy9wLycsXG4gICAgZW5kaW5nTGV0dGVyOiAnRycsXG4gICAgZW5kaW5nUGhvbmVtZTogJy9nLycsXG4gICAgYWNjZW50Q29sb3I6IDB4ZjI4ZGIyLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjdXAnLFxuICAgIHdvcmQ6ICdDdXAnLFxuICAgIHNwcml0ZUtleTogJ3RveV9jdXAnLFxuICAgIGJlZ2lubmluZ0xldHRlcjogJ0MnLFxuICAgIGJlZ2lubmluZ1Bob25lbWU6ICcvay8nLFxuICAgIGVuZGluZ0xldHRlcjogJ1AnLFxuICAgIGVuZGluZ1Bob25lbWU6ICcvcC8nLFxuICAgIGFjY2VudENvbG9yOiAweDVhYjJlNixcbiAgfSxcbiAge1xuICAgIGlkOiAnYmVkJyxcbiAgICB3b3JkOiAnQmVkJyxcbiAgICBzcHJpdGVLZXk6ICd0b3lfYmVkJyxcbiAgICBiZWdpbm5pbmdMZXR0ZXI6ICdCJyxcbiAgICBiZWdpbm5pbmdQaG9uZW1lOiAnL2IvJyxcbiAgICBlbmRpbmdMZXR0ZXI6ICdEJyxcbiAgICBlbmRpbmdQaG9uZW1lOiAnL2QvJyxcbiAgICBhY2NlbnRDb2xvcjogMHg1Y2M0YTcsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2ZveCcsXG4gICAgd29yZDogJ0ZveCcsXG4gICAgc3ByaXRlS2V5OiAndG95X2ZveCcsXG4gICAgYmVnaW5uaW5nTGV0dGVyOiAnRicsXG4gICAgYmVnaW5uaW5nUGhvbmVtZTogJy9mLycsXG4gICAgZW5kaW5nTGV0dGVyOiAnWCcsXG4gICAgZW5kaW5nUGhvbmVtZTogJy9rcy8nLFxuICAgIGFjY2VudENvbG9yOiAweGVlNzgzOCxcbiAgfSxcbiAge1xuICAgIGlkOiAnbWFwJyxcbiAgICB3b3JkOiAnTWFwJyxcbiAgICBzcHJpdGVLZXk6ICd0b3lfbWFwJyxcbiAgICBiZWdpbm5pbmdMZXR0ZXI6ICdNJyxcbiAgICBiZWdpbm5pbmdQaG9uZW1lOiAnL20vJyxcbiAgICBlbmRpbmdMZXR0ZXI6ICdQJyxcbiAgICBlbmRpbmdQaG9uZW1lOiAnL3AvJyxcbiAgICBhY2NlbnRDb2xvcjogMHg2ZWMyNzQsXG4gIH0sXG5dO1xuXG5leHBvcnQgY29uc3QgVE9ZX1dPUkRfTUFQOiBSZWNvcmQ8c3RyaW5nLCBUb3lXb3JkPiA9IE9iamVjdC5mcm9tRW50cmllcyhcbiAgVE9ZX1dPUkRTLm1hcCgoaXRlbSkgPT4gW2l0ZW0uaWQsIGl0ZW1dKSxcbik7XG5cbmV4cG9ydCBjb25zdCBCRUdJTk5JTkdfUEFJUlM6IEdhdGVQYWlyW10gPSBbXG4gIHtcbiAgICBtb2RlOiAnYmVnaW5uaW5nJyxcbiAgICBsZWZ0TGV0dGVyOiAnQycsXG4gICAgbGVmdFBob25lbWU6ICcvay8nLFxuICAgIHJpZ2h0TGV0dGVyOiAnUycsXG4gICAgcmlnaHRQaG9uZW1lOiAnL3MvJyxcbiAgICB3b3JkSWRzOiBbJ2NhdCcsICdzdW4nLCAnY3VwJywgJ3N1biddLFxuICB9LFxuICB7XG4gICAgbW9kZTogJ2JlZ2lubmluZycsXG4gICAgbGVmdExldHRlcjogJ0InLFxuICAgIGxlZnRQaG9uZW1lOiAnL2IvJyxcbiAgICByaWdodExldHRlcjogJ0QnLFxuICAgIHJpZ2h0UGhvbmVtZTogJy9kLycsXG4gICAgd29yZElkczogWydidXMnLCAnZG9nJywgJ2JlZCcsICdkb2cnXSxcbiAgfSxcbiAge1xuICAgIG1vZGU6ICdiZWdpbm5pbmcnLFxuICAgIGxlZnRMZXR0ZXI6ICdIJyxcbiAgICBsZWZ0UGhvbmVtZTogJy9oLycsXG4gICAgcmlnaHRMZXR0ZXI6ICdQJyxcbiAgICByaWdodFBob25lbWU6ICcvcC8nLFxuICAgIHdvcmRJZHM6IFsnaGF0JywgJ3BpZycsICdoYXQnLCAncGlnJ10sXG4gIH0sXG4gIHtcbiAgICBtb2RlOiAnYmVnaW5uaW5nJyxcbiAgICBsZWZ0TGV0dGVyOiAnRicsXG4gICAgbGVmdFBob25lbWU6ICcvZi8nLFxuICAgIHJpZ2h0TGV0dGVyOiAnTScsXG4gICAgcmlnaHRQaG9uZW1lOiAnL20vJyxcbiAgICB3b3JkSWRzOiBbJ2ZveCcsICdtYXAnLCAnZm94JywgJ21hcCddLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IEVORElOR19QQUlSUzogR2F0ZVBhaXJbXSA9IFtcbiAge1xuICAgIG1vZGU6ICdlbmRpbmcnLFxuICAgIGxlZnRMZXR0ZXI6ICdUJyxcbiAgICBsZWZ0UGhvbmVtZTogJy90LycsXG4gICAgcmlnaHRMZXR0ZXI6ICdHJyxcbiAgICByaWdodFBob25lbWU6ICcvZy8nLFxuICAgIHdvcmRJZHM6IFsnY2F0JywgJ2RvZycsICdoYXQnLCAncGlnJ10sXG4gIH0sXG4gIHtcbiAgICBtb2RlOiAnZW5kaW5nJyxcbiAgICBsZWZ0TGV0dGVyOiAnUCcsXG4gICAgbGVmdFBob25lbWU6ICcvcC8nLFxuICAgIHJpZ2h0TGV0dGVyOiAnTicsXG4gICAgcmlnaHRQaG9uZW1lOiAnL24vJyxcbiAgICB3b3JkSWRzOiBbJ2N1cCcsICdzdW4nLCAnbWFwJywgJ3N1biddLFxuICB9LFxuICB7XG4gICAgbW9kZTogJ2VuZGluZycsXG4gICAgbGVmdExldHRlcjogJ1MnLFxuICAgIGxlZnRQaG9uZW1lOiAnL3MvJyxcbiAgICByaWdodExldHRlcjogJ0QnLFxuICAgIHJpZ2h0UGhvbmVtZTogJy9kLycsXG4gICAgd29yZElkczogWydidXMnLCAnYmVkJywgJ2J1cycsICdiZWQnXSxcbiAgfSxcbiAge1xuICAgIG1vZGU6ICdlbmRpbmcnLFxuICAgIGxlZnRMZXR0ZXI6ICdYJyxcbiAgICBsZWZ0UGhvbmVtZTogJy9rcy8nLFxuICAgIHJpZ2h0TGV0dGVyOiAnVCcsXG4gICAgcmlnaHRQaG9uZW1lOiAnL3QvJyxcbiAgICB3b3JkSWRzOiBbJ2ZveCcsICdjYXQnLCAnZm94JywgJ2hhdCddLFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdldFRhcmdldExldHRlcih3b3JkOiBUb3lXb3JkLCBtb2RlOiBQaG9uZW1lTW9kZSk6IHN0cmluZyB7XG4gIHJldHVybiBtb2RlID09PSAnYmVnaW5uaW5nJyA/IHdvcmQuYmVnaW5uaW5nTGV0dGVyIDogd29yZC5lbmRpbmdMZXR0ZXI7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRUYXJnZXRQaG9uZW1lKHdvcmQ6IFRveVdvcmQsIG1vZGU6IFBob25lbWVNb2RlKTogc3RyaW5nIHtcbiAgcmV0dXJuIG1vZGUgPT09ICdiZWdpbm5pbmcnID8gd29yZC5iZWdpbm5pbmdQaG9uZW1lIDogd29yZC5lbmRpbmdQaG9uZW1lO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0UGFpckZvclJvdW5kKHJvdW5kSW5kZXg6IG51bWJlciwgcHJlZmVycmVkTW9kZT86IFBob25lbWVNb2RlKTogR2F0ZVBhaXIge1xuICBpZiAocHJlZmVycmVkTW9kZSA9PT0gJ2JlZ2lubmluZycpIHtcbiAgICByZXR1cm4gQkVHSU5OSU5HX1BBSVJTW3JvdW5kSW5kZXggJSBCRUdJTk5JTkdfUEFJUlMubGVuZ3RoXTtcbiAgfVxuICBpZiAocHJlZmVycmVkTW9kZSA9PT0gJ2VuZGluZycpIHtcbiAgICByZXR1cm4gRU5ESU5HX1BBSVJTW3JvdW5kSW5kZXggJSBFTkRJTkdfUEFJUlMubGVuZ3RoXTtcbiAgfVxuICAvLyBOYXR1cmFsIFByZS1LXHUyMDEzSyBwcm9ncmVzc2lvbjogMiBCZWdpbm5pbmcgcm91bmRzLCB0aGVuIDIgRW5kaW5nIHJvdW5kcywgYWx0ZXJuYXRpbmcuXG4gIGNvbnN0IGN5Y2xlUG9zID0gcm91bmRJbmRleCAlIDQ7XG4gIGNvbnN0IGN5Y2xlQmxvY2sgPSBNYXRoLmZsb29yKHJvdW5kSW5kZXggLyA0KTtcbiAgaWYgKGN5Y2xlUG9zIDwgMikge1xuICAgIHJldHVybiBCRUdJTk5JTkdfUEFJUlNbKGN5Y2xlQmxvY2sgKiAyICsgY3ljbGVQb3MpICUgQkVHSU5OSU5HX1BBSVJTLmxlbmd0aF07XG4gIH1cbiAgcmV0dXJuIEVORElOR19QQUlSU1soY3ljbGVCbG9jayAqIDIgKyAoY3ljbGVQb3MgLSAyKSkgJSBFTkRJTkdfUEFJUlMubGVuZ3RoXTtcbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFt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bEQsZ0JBQU0sU0FBUyxVQUFVO0FBQ3pCLG1CQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixrQkFBTSxlQUFlLE1BQU07QUFBQSxVQUM3QjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLFFBQVE7QUFDTixnQkFBTSxTQUFTO0FBQ2YsZ0JBQU0sVUFBVSxpQkFBaUIsS0FBSztBQUFBLFFBQ3hDO0FBQUEsUUFDQSxTQUFTO0FBQ1AsZ0JBQU0sU0FBUztBQUNmLGNBQUksTUFBTSxnQkFBZ0IsV0FBVztBQUNuQyxrQkFBTSxVQUFVLGlCQUFpQixJQUFJO0FBQUEsVUFDdkM7QUFBQSxRQUNGO0FBQUEsUUFDQSxRQUFRLE1BQWdCO0FBQ3RCLGdCQUFNLFFBQVEsTUFBTSxJQUFJO0FBQUEsUUFDMUI7QUFBQSxRQUNBLFlBQVk7QUFDVixnQkFBTSxVQUFVO0FBQUEsUUFDbEI7QUFBQSxRQUNBLGFBQWE7QUFDWCxnQkFBTSxXQUFXO0FBQUEsUUFDbkI7QUFBQSxRQUNBLGFBQWE7QUFDWCxnQkFBTSxXQUFXO0FBQUEsUUFDbkI7QUFBQSxRQUNBLFlBQVk7QUFDVixnQkFBTSxVQUFVO0FBQUEsUUFDbEI7QUFBQSxNQUNGO0FBQ0EsYUFBTyxPQUFPO0FBQUEsSUFDaEI7QUFBQSxFQUNGOzs7QUQxb0RBLGlCQUFlLE9BQXNCO0FBQ25DLFFBQUksT0FBTyxhQUFhLGVBQWUsV0FBVyxVQUFVO0FBQzFELFVBQUk7QUFDRixjQUFNLFFBQVEsS0FBSztBQUFBLFVBQ2pCLFFBQVEsSUFBSTtBQUFBLFlBQ1YsU0FBUyxNQUFNLEtBQUssc0JBQXNCO0FBQUEsWUFDMUMsU0FBUyxNQUFNLEtBQUssd0JBQXdCO0FBQUEsWUFDNUMsU0FBUyxNQUFNO0FBQUEsVUFDakIsQ0FBQztBQUFBLFVBQ0QsSUFBSSxRQUFRLENBQUMsWUFBWSxXQUFXLFNBQVMsSUFBSSxDQUFDO0FBQUEsUUFDcEQsQ0FBQztBQUFBLE1BQ0gsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBRUEsVUFBTSxTQUF1QztBQUFBLE1BQzNDLE1BQU0sZUFBQUMsUUFBTztBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1IsaUJBQWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixPQUFPLE9BQU87QUFBQSxRQUNkLFFBQVEsT0FBTztBQUFBLFFBQ2YsWUFBWSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUMzQjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxPQUFPLENBQUMsYUFBYTtBQUFBLElBQ3ZCO0FBRUEsUUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTTtBQUFBLEVBQ3hCO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
