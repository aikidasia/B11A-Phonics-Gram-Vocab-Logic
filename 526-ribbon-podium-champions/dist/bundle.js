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

  // ../tmp/pf-build-phaser-shim-ZBNViN/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-ZBNViN/phaser-global-shim.cjs"(exports, module) {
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
  var SoundController = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.82,
        muteStorageKey: "rpc_muted",
        defaultSfxMinGapMs: 55
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/bgm_olympics.mp3",
        whistle: "assets/audio/sfx_whistle.wav",
        boing: "assets/audio/sfx_boing.wav",
        fanfare: "assets/audio/sfx_fanfare.wav",
        cheer: "assets/audio/sfx_cheer.wav",
        owl: "assets/audio/sfx_owl_hoot.wav",
        click: "assets/audio/sfx_click.wav",
        trophy: "assets/audio/sfx_trophy.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      void this.preload().then(() => {
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 400 });
        }
      });
    }
    play(key, opts) {
      this.audio.unlock();
      this.audio.playSfx(key, opts);
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      return muted;
    }
    isMuted() {
      return this.audio.isMuted();
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/data/rounds.ts
  var REGULAR_ROUNDS = [
    {
      id: "fast-2",
      baseWord: "fast",
      partOfSpeech: "adjective",
      syllables: 1,
      syllableDisplay: "fast",
      groupSize: 2,
      athletes: ["cheetah", "frog"],
      winnerName: "Dash the Cheetah",
      sentenceBefore: "In the 2-racer sprint, Dash the Cheetah was",
      sentenceAfter: "than Hopper the Frog!",
      ruleSummary: '1 syllable + 2 athletes = add -er ("faster").',
      choices: [
        { id: "c1", label: "faster", kind: "correct", explanation: "1-syllable word comparing 2 athletes takes -er." },
        { id: "c2", label: "more faster", kind: "double_comparative", explanation: 'Double Comparative Foul! Use -er OR "more" \u2014 never both together!' },
        { id: "c3", label: "fastest", kind: "wrong_group_size", explanation: "Count the podium! Only 2 athletes compete, so use comparative (-er), not superlative (-est)." },
        { id: "c4", label: "more fast", kind: "wrong_form", explanation: '"Fast" has only 1 syllable, so add -er ("faster") instead of "more".' }
      ]
    },
    {
      id: "tall-3",
      baseWord: "tall",
      partOfSpeech: "adjective",
      syllables: 1,
      syllableDisplay: "tall",
      groupSize: 3,
      athletes: ["bear", "cheetah", "frog"],
      winnerName: "Barnaby the Bear",
      sentenceBefore: "Among all three contenders, Barnaby the Bear stood the",
      sentenceAfter: "on the podium!",
      ruleSummary: '1 syllable + 3 athletes = add -est ("tallest").',
      choices: [
        { id: "c1", label: "tallest", kind: "correct", explanation: "1-syllable word comparing 3 athletes takes -est." },
        { id: "c2", label: "most tallest", kind: "double_comparative", explanation: 'Double Superlative Foul! Use -est OR "most" \u2014 never both together!' },
        { id: "c3", label: "taller", kind: "wrong_group_size", explanation: "Count the podium! 3 athletes compete, so use superlative (-est), not comparative (-er)." },
        { id: "c4", label: "most tall", kind: "wrong_form", explanation: '"Tall" is a short 1-syllable word, so add -est ("tallest").' }
      ]
    },
    {
      id: "colorful-3",
      baseWord: "colorful",
      partOfSpeech: "adjective",
      syllables: 3,
      syllableDisplay: "col \xB7 or \xB7 ful",
      groupSize: 3,
      athletes: ["peacock", "frog", "cheetah"],
      winnerName: "Plume the Peacock",
      sentenceBefore: "Of the three finalists, Plume the Peacock was the",
      sentenceAfter: "performer in the stadium!",
      ruleSummary: '3 syllables + 3 athletes = use "most" ("most colorful").',
      choices: [
        { id: "c1", label: "most colorful", kind: "correct", explanation: '3-syllable word comparing 3 athletes uses "most".' },
        { id: "c2", label: "most colorfullest", kind: "double_comparative", explanation: 'Double Superlative Foul! Never stack "most" and "-est" on the same word!' },
        { id: "c3", label: "more colorful", kind: "wrong_group_size", explanation: '3 athletes are on the podium! Use "most" for 3+ contenders, not "more".' },
        { id: "c4", label: "colorfullest", kind: "wrong_form", explanation: 'Long 3-syllable adjectives use "most", not "-est".' }
      ]
    },
    {
      id: "good-2",
      baseWord: "good",
      partOfSpeech: "adjective",
      syllables: 1,
      syllableDisplay: "good",
      isIrregular: true,
      groupSize: 2,
      athletes: ["frog", "bear"],
      winnerName: "Hopper the Frog",
      sentenceBefore: "Hopper the Frog landed a",
      sentenceAfter: "backflip than Barnaby the Bear!",
      ruleSummary: 'Irregular! "Good" becomes "better" for 2 athletes.',
      choices: [
        { id: "c1", label: "better", kind: "correct", explanation: '"Good" is irregular: use "better" when comparing 2!' },
        { id: "c2", label: "more better", kind: "double_comparative", explanation: 'Double Comparative Foul! "Better" is already comparative \u2014 never add "more"!' },
        { id: "c3", label: "best", kind: "wrong_group_size", explanation: 'Only 2 athletes are competing! Save "best" for 3 or more.' },
        { id: "c4", label: "gooder", kind: "wrong_form", explanation: '"Good" is irregular! It changes to "better", never "gooder".' }
      ]
    },
    {
      id: "carefully-2",
      baseWord: "carefully",
      partOfSpeech: "adverb",
      syllables: 3,
      syllableDisplay: "care \xB7 ful \xB7 ly",
      groupSize: 2,
      athletes: ["peacock", "bear"],
      winnerName: "Plume the Peacock",
      sentenceBefore: "On the balance beam, Plume stepped",
      sentenceAfter: "than Barnaby!",
      ruleSummary: '-ly adverbs + 2 athletes = use "more" ("more carefully").',
      choices: [
        { id: "c1", label: "more carefully", kind: "correct", explanation: 'Adverbs ending in -ly use "more" for 2 contenders!' },
        { id: "c2", label: "more carefullier", kind: "double_comparative", explanation: 'Double Comparative Foul! Never combine "more" with an "-er" ending!' },
        { id: "c3", label: "most carefully", kind: "wrong_group_size", explanation: 'Only 2 athletes are being compared! Use "more", not "most".' },
        { id: "c4", label: "carefullier", kind: "wrong_form", explanation: 'Adverbs ending in -ly take "more", not "-er".' }
      ]
    },
    {
      id: "happy-3",
      baseWord: "happy",
      partOfSpeech: "adjective",
      syllables: 2,
      syllableDisplay: "hap \xB7 py",
      groupSize: 3,
      athletes: ["frog", "peacock", "cheetah"],
      winnerName: "Hopper the Frog",
      sentenceBefore: "After winning gold, Hopper looked the",
      sentenceAfter: "of all three athletes!",
      ruleSummary: '2 syllables ending in -y + 3 athletes = change y to -iest ("happiest").',
      choices: [
        { id: "c1", label: "happiest", kind: "correct", explanation: "2-syllable words ending in -y change y to i and add -est!" },
        { id: "c2", label: "most happiest", kind: "double_comparative", explanation: 'Double Superlative Foul! Never use "most" together with "-iest"!' },
        { id: "c3", label: "happier", kind: "wrong_group_size", explanation: '3 athletes are on the podium! Use superlative "happiest", not "happier".' },
        { id: "c4", label: "most happy", kind: "wrong_form", explanation: '2-syllable -y adjectives like "happy" prefer "-iest" ("happiest").' }
      ]
    },
    {
      id: "strong-2",
      baseWord: "strong",
      partOfSpeech: "adjective",
      syllables: 1,
      syllableDisplay: "strong",
      groupSize: 2,
      athletes: ["bear", "peacock"],
      winnerName: "Barnaby the Bear",
      sentenceBefore: "In the tug-of-war duel, Barnaby proved",
      sentenceAfter: "than Plume!",
      ruleSummary: '1 syllable + 2 athletes = add -er ("stronger").',
      choices: [
        { id: "c1", label: "stronger", kind: "correct", explanation: "1-syllable word comparing 2 athletes adds -er." },
        { id: "c2", label: "more stronger", kind: "double_comparative", explanation: 'Double Comparative Foul! Pick -er OR "more" \u2014 never both!' },
        { id: "c3", label: "strongest", kind: "wrong_group_size", explanation: 'Only 2 athletes are in this duel! Use comparative "stronger".' },
        { id: "c4", label: "more strong", kind: "wrong_form", explanation: '"Strong" has 1 syllable, so add -er ("stronger") instead of "more".' }
      ]
    },
    {
      id: "smoothly-3",
      baseWord: "smoothly",
      partOfSpeech: "adverb",
      syllables: 2,
      syllableDisplay: "smooth \xB7 ly",
      groupSize: 3,
      athletes: ["cheetah", "peacock", "bear"],
      winnerName: "Dash the Cheetah",
      sentenceBefore: "Out of all three sprinters, Dash glided",
      sentenceAfter: "across the track!",
      ruleSummary: '-ly adverbs + 3 athletes = use "most" ("most smoothly").',
      choices: [
        { id: "c1", label: "most smoothly", kind: "correct", explanation: '-ly adverbs comparing 3+ athletes use "most"!' },
        { id: "c2", label: "most smoothliest", kind: "double_comparative", explanation: 'Double Superlative Foul! Never pair "most" with "-est"!' },
        { id: "c3", label: "more smoothly", kind: "wrong_group_size", explanation: 'There are 3 athletes! Use superlative "most smoothly".' },
        { id: "c4", label: "smoothliest", kind: "wrong_form", explanation: 'Adverbs ending in -ly use "most", never "-est".' }
      ]
    },
    {
      id: "graceful-2",
      baseWord: "graceful",
      partOfSpeech: "adjective",
      syllables: 2,
      syllableDisplay: "grace \xB7 ful",
      groupSize: 2,
      athletes: ["peacock", "frog"],
      winnerName: "Plume the Peacock",
      sentenceBefore: "Plume the Peacock made a",
      sentenceAfter: "leap than Hopper the Frog!",
      ruleSummary: '2-syllable -ful adjective + 2 athletes = use "more" ("more graceful").',
      choices: [
        { id: "c1", label: "more graceful", kind: "correct", explanation: 'Adjectives ending in -ful use "more" for 2 contenders!' },
        { id: "c2", label: "more gracefuller", kind: "double_comparative", explanation: 'Double Comparative Foul! Never combine "more" and "-er"!' },
        { id: "c3", label: "most graceful", kind: "wrong_group_size", explanation: 'Only 2 contenders are compared! Use "more graceful".' },
        { id: "c4", label: "gracefuller", kind: "wrong_form", explanation: 'Adjectives ending in -ful take "more", not "-er".' }
      ]
    },
    {
      id: "high-3",
      baseWord: "high",
      partOfSpeech: "adverb",
      syllables: 1,
      syllableDisplay: "high",
      groupSize: 3,
      athletes: ["frog", "cheetah", "bear"],
      winnerName: "Hopper the Frog",
      sentenceBefore: "In the triple jump finale, Hopper vaulted the",
      sentenceAfter: "of all three jumpers!",
      ruleSummary: '1-syllable adverb + 3 athletes = add -est ("highest").',
      choices: [
        { id: "c1", label: "highest", kind: "correct", explanation: "1-syllable word comparing 3 athletes takes -est!" },
        { id: "c2", label: "most highest", kind: "double_comparative", explanation: 'Double Superlative Foul! Use -est OR "most" \u2014 never both!' },
        { id: "c3", label: "higher", kind: "wrong_group_size", explanation: '3 jumpers are on the podium! Use superlative "highest".' },
        { id: "c4", label: "most high", kind: "wrong_form", explanation: 'Short 1-syllable words take -est ("highest"), not "most".' }
      ]
    },
    {
      id: "speedy-2",
      baseWord: "speedy",
      partOfSpeech: "adjective",
      syllables: 2,
      syllableDisplay: "speed \xB7 y",
      groupSize: 2,
      athletes: ["cheetah", "bear"],
      winnerName: "Dash the Cheetah",
      sentenceBefore: "Dash had a",
      sentenceAfter: "start than Barnaby!",
      ruleSummary: '2 syllables ending in -y + 2 athletes = change y to -ier ("speedier").',
      choices: [
        { id: "c1", label: "speedier", kind: "correct", explanation: "Change -y to -i and add -er for 2 athletes!" },
        { id: "c2", label: "more speedier", kind: "double_comparative", explanation: 'Double Comparative Foul! Never stack "more" and "-ier"!' },
        { id: "c3", label: "speediest", kind: "wrong_group_size", explanation: 'Only 2 athletes raced! Use comparative "speedier".' },
        { id: "c4", label: "more speedy", kind: "wrong_form", explanation: '2-syllable -y adjectives like "speedy" use "-ier".' }
      ]
    },
    {
      id: "powerful-3",
      baseWord: "powerful",
      partOfSpeech: "adjective",
      syllables: 3,
      syllableDisplay: "pow \xB7 er \xB7 ful",
      groupSize: 3,
      athletes: ["bear", "cheetah", "peacock"],
      winnerName: "Barnaby the Bear",
      sentenceBefore: "Barnaby delivered the",
      sentenceAfter: "throw of all three athletes!",
      ruleSummary: '3 syllables + 3 athletes = use "most" ("most powerful").',
      choices: [
        { id: "c1", label: "most powerful", kind: "correct", explanation: '3-syllable word comparing 3 athletes uses "most"!' },
        { id: "c2", label: "most powerfullest", kind: "double_comparative", explanation: 'Double Superlative Foul! Never put "most" and "-est" together!' },
        { id: "c3", label: "more powerful", kind: "wrong_group_size", explanation: '3 contenders are competing! Use superlative "most powerful".' },
        { id: "c4", label: "powerfullest", kind: "wrong_form", explanation: 'Long 3-syllable words use "most", never "-est".' }
      ]
    }
  ];
  var BONUS_ROUNDS = [
    {
      id: "bonus-good-3",
      baseWord: "good",
      partOfSpeech: "adjective",
      syllables: 1,
      syllableDisplay: "good",
      isIrregular: true,
      isBonus: true,
      groupSize: 3,
      athletes: ["cheetah", "frog", "peacock"],
      winnerName: "Dash the Cheetah",
      sentenceBefore: "GOLD TROPHY ROUND: Dash gave the",
      sentenceAfter: "performance of all three finalists!",
      ruleSummary: 'Irregular! "Good" becomes "best" for 3+ athletes.',
      choices: [
        { id: "c1", label: "best", kind: "correct", explanation: '"Good" is irregular: 3+ contenders use "best"!' },
        { id: "c2", label: "most best", kind: "double_comparative", explanation: 'Double Superlative Foul! "Best" is already superlative \u2014 never add "most"!' },
        { id: "c3", label: "better", kind: "wrong_group_size", explanation: '3 finalists are on the podium! Use "best", not "better".' },
        { id: "c4", label: "goodest", kind: "wrong_form", explanation: '"Good" is irregular \u2014 it changes to "best", never "goodest"!' }
      ]
    },
    {
      id: "bonus-bad-2",
      baseWord: "bad",
      partOfSpeech: "adjective",
      syllables: 1,
      syllableDisplay: "bad",
      isIrregular: true,
      isBonus: true,
      groupSize: 2,
      athletes: ["bear", "frog"],
      winnerName: "Barnaby the Bear",
      sentenceBefore: "GOLD TROPHY ROUND: Barnaby recovered from a",
      sentenceAfter: "stumble than Hopper!",
      ruleSummary: 'Irregular! "Bad" becomes "worse" for 2 athletes.',
      choices: [
        { id: "c1", label: "worse", kind: "correct", explanation: '"Bad" is irregular: comparing 2 takes "worse"!' },
        { id: "c2", label: "more worse", kind: "double_comparative", explanation: 'Double Comparative Foul! "Worse" is already comparative \u2014 never add "more"!' },
        { id: "c3", label: "worst", kind: "wrong_group_size", explanation: 'Only 2 athletes are compared! Save "worst" for 3 or more.' },
        { id: "c4", label: "badder", kind: "wrong_form", explanation: '"Bad" is irregular \u2014 it becomes "worse", never "badder"!' }
      ]
    },
    {
      id: "bonus-well-3",
      baseWord: "well",
      partOfSpeech: "adverb",
      syllables: 1,
      syllableDisplay: "well",
      isIrregular: true,
      isBonus: true,
      groupSize: 3,
      athletes: ["peacock", "bear", "frog"],
      winnerName: "Plume the Peacock",
      sentenceBefore: "GOLD TROPHY ROUND: Of all three dancers, Plume twirled the",
      sentenceAfter: "!",
      ruleSummary: 'Irregular adverb! "Well" becomes "best" for 3+ athletes.',
      choices: [
        { id: "c1", label: "best", kind: "correct", explanation: 'Irregular adverb "well" becomes "best" for 3+ contenders!' },
        { id: "c2", label: "most best", kind: "double_comparative", explanation: 'Double Superlative Foul! Never add "most" before "best"!' },
        { id: "c3", label: "better", kind: "wrong_group_size", explanation: '3 athletes competed! Use superlative "best", not "better".' },
        { id: "c4", label: "wellest", kind: "wrong_form", explanation: '"Well" is irregular \u2014 it changes to "best", never "wellest"!' }
      ]
    },
    {
      id: "bonus-far-2",
      baseWord: "far",
      partOfSpeech: "adverb",
      syllables: 1,
      syllableDisplay: "far",
      isIrregular: true,
      isBonus: true,
      groupSize: 2,
      athletes: ["frog", "cheetah"],
      winnerName: "Hopper the Frog",
      sentenceBefore: "GOLD TROPHY ROUND: Hopper leaped",
      sentenceAfter: "than Dash in the long jump!",
      ruleSummary: 'Irregular distance! "Far" becomes "farther" for 2 athletes.',
      choices: [
        { id: "c1", label: "farther", kind: "correct", explanation: 'Comparing 2 distances uses "farther"!' },
        { id: "c2", label: "more farther", kind: "double_comparative", explanation: 'Double Comparative Foul! "Farther" already compares 2 \u2014 never add "more"!' },
        { id: "c3", label: "farthest", kind: "wrong_group_size", explanation: 'Only 2 jumpers competed! Use "farther", not "farthest".' },
        { id: "c4", label: "more far", kind: "wrong_form", explanation: '"Far" is irregular \u2014 use "farther" instead of "more far"!' }
      ]
    }
  ];
  function shuffleArray(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  function buildTournamentDeck(count = 8) {
    const picked = shuffleArray(REGULAR_ROUNDS).slice(0, count);
    return picked.map((r) => ({
      ...r,
      choices: shuffleArray(r.choices)
    }));
  }
  function pickBonusRound(usedIds) {
    const available = BONUS_ROUNDS.filter((r) => !usedIds.has(r.id));
    const pool = available.length > 0 ? available : BONUS_ROUNDS;
    const chosen = pool[Math.floor(Math.random() * pool.length)];
    usedIds.add(chosen.id);
    return {
      ...chosen,
      choices: shuffleArray(chosen.choices)
    };
  }

  // src/scenes/GameScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var GameScene = class extends import_phaser.default.Scene {
    bg;
    podium;
    owl;
    owlBubbleBg;
    owlBubbleText;
    owlBubbleContainer;
    trophySprite;
    spotlightRing;
    hootBeam;
    podiumTagBg;
    podiumTagText;
    podiumTagContainer;
    bonusHalo;
    athleteSprites = [];
    athleteBaseY = [];
    awardedRibbon = null;
    confetti = [];
    floatingNotes = [];
    crowdSparks = [];
    currentRound = null;
    simTime = 0;
    celebrationTimer = 0;
    hootBeamTimer = 0;
    crowdCheerTimer = 0;
    isTitleShowcase = true;
    podiumRect = new import_phaser.default.Geom.Rectangle(0, 0, 300, 180);
    resizeHandler;
    onSceneReady;
    constructor() {
      super({ key: "GameScene" });
    }
    setReadyCallback(cb) {
      this.onSceneReady = cb;
    }
    preload() {
      this.load.image("stadium", "assets/backgrounds/stadium.png");
      this.load.image("podium", "assets/sprites/podium.png");
      this.load.image("owl_guru", "assets/sprites/owl_guru.png");
      this.load.image("athlete_cheetah", "assets/sprites/athlete_cheetah.png");
      this.load.image("athlete_frog", "assets/sprites/athlete_frog.png");
      this.load.image("athlete_bear", "assets/sprites/athlete_bear.png");
      this.load.image("athlete_peacock", "assets/sprites/athlete_peacock.png");
      this.load.image("gold_trophy", "assets/sprites/gold_trophy.png");
      this.load.image("ribbon_badge", "assets/sprites/ribbon_badge.png");
    }
    create() {
      this.athleteSprites = [];
      this.athleteBaseY = [];
      this.confetti = [];
      this.floatingNotes = [];
      this.crowdSparks = [];
      this.awardedRibbon = null;
      this.simTime = 0;
      this.celebrationTimer = 0;
      this.hootBeamTimer = 0;
      this.crowdCheerTimer = 0;
      this.isTitleShowcase = true;
      this.bg = this.add.image(0, 0, "stadium").setOrigin(0.5, 0.5).setDepth(0);
      const crowdColors = [16735324, 16765503, 5164484, 16752412, 10644474, 7270539];
      for (let i = 0; i < 28; i++) {
        const dot = this.add.circle(0, 0, 5, crowdColors[i % crowdColors.length], 0.92).setStrokeStyle(1.5, 1713986, 0.75).setDepth(2);
        this.crowdSparks.push({
          dot,
          baseY: 0,
          phase: i * 0.45,
          speed: 3.5 + i % 4 * 0.7
        });
      }
      this.bonusHalo = this.add.circle(0, 0, 140, 16770142, 0.24).setDepth(4).setVisible(false);
      this.hootBeam = this.add.graphics().setDepth(18).setAlpha(0);
      this.podium = this.add.image(0, 0, "podium").setOrigin(0.5, 1).setDepth(6);
      this.spotlightRing = this.add.ellipse(0, 0, 108, 22, 16770406, 0.35).setStrokeStyle(2.5, 16774049, 0.9).setDepth(7);
      this.trophySprite = this.add.image(0, 0, "gold_trophy").setOrigin(0.5, 1).setDepth(11).setVisible(false);
      this.owl = this.add.image(0, 0, "owl_guru").setOrigin(0.5, 1).setDepth(12);
      this.owlBubbleBg = this.add.graphics();
      this.owlBubbleText = this.add.text(0, 0, "Hoo-ray! Ready\nfor grammar gold?", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#172645",
        align: "center",
        wordWrap: { width: 150 }
      }).setOrigin(0.5, 0.5);
      this.owlBubbleContainer = this.add.container(0, 0, [this.owlBubbleBg, this.owlBubbleText]).setDepth(16);
      this.podiumTagBg = this.add.graphics();
      this.podiumTagText = this.add.text(0, 0, "PODIUM SHOWCASE", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "15px",
        color: "#fffef5",
        stroke: "#10203e",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5);
      this.podiumTagContainer = this.add.container(0, 0, [this.podiumTagBg, this.podiumTagText]).setDepth(15);
      this.populateShowcaseAthletes(["cheetah", "frog", "bear"]);
      this.setOwlSpeech("Hoo-ray! Let the\nGrammar Games begin!");
      this.layoutScene();
      this.resizeHandler = () => this.layoutScene();
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.onSceneReady?.();
    }
    populateShowcaseAthletes(ids) {
      this.clearAthletes();
      ids.forEach((id) => {
        const sprite = this.add.image(0, 0, `athlete_${id}`).setOrigin(0.5, 0.99).setDepth(9);
        this.athleteSprites.push(sprite);
        this.athleteBaseY.push(0);
      });
    }
    clearAthletes() {
      for (const sp of this.athleteSprites) {
        sp.destroy();
      }
      this.athleteSprites = [];
      this.athleteBaseY = [];
      if (this.awardedRibbon) {
        this.awardedRibbon.destroy();
        this.awardedRibbon = null;
      }
    }
    showTitleShowcase() {
      this.isTitleShowcase = true;
      this.currentRound = null;
      this.trophySprite.setVisible(false);
      this.bonusHalo.setVisible(false);
      this.populateShowcaseAthletes(["cheetah", "frog", "bear"]);
      this.setPodiumTag("OLYMPIC CREATURE SHOWCASE", 1783920);
      this.setOwlSpeech("Hoo-ray! Ready\nfor grammar gold?");
      this.layoutScene();
    }
    loadRound(round, multiplier) {
      this.isTitleShowcase = false;
      this.currentRound = round;
      this.celebrationTimer = 0;
      this.populateShowcaseAthletes(round.athletes);
      this.trophySprite.setVisible(Boolean(round.isBonus));
      this.bonusHalo.setVisible(Boolean(round.isBonus));
      if (round.isBonus) {
        this.setPodiumTag("\u2605 GOLD TROPHY BONUS ROUND \u2605", 11756032);
        this.setOwlSpeech("Gold Trophy Round!\nIrregulars = 2\xD7 pts!");
      } else if (round.groupSize === 2) {
        this.setPodiumTag("2 CONTENDERS \u2022 COMPARATIVE", 1989574);
        this.setOwlSpeech(
          multiplier > 1 ? `\xD7${multiplier} Star Streak!
Compare 2 athletes!` : `Compare 2 athletes!
Check the syllables!`
        );
      } else {
        this.setPodiumTag("3 CONTENDERS \u2022 SUPERLATIVE", 8268984);
        this.setOwlSpeech(
          multiplier > 1 ? `\xD7${multiplier} Star Streak!
Crown 1 of 3!` : `3 contenders! Pick
the superlative!`
        );
      }
      this.layoutScene();
      this.athleteSprites.forEach((sp, idx) => {
        const targetScale = sp.scaleX;
        sp.setScale(targetScale * 0.65);
        this.tweens.add({
          targets: sp,
          scaleX: targetScale,
          scaleY: targetScale,
          duration: 260,
          delay: idx * 55,
          ease: "Back.easeOut"
        });
      });
    }
    setOwlSpeech(message) {
      if (!this.owlBubbleText) return;
      this.owlBubbleText.setText(message);
      const padX = 12;
      const padY = 8;
      const w = Math.max(122, this.owlBubbleText.width + padX * 2);
      const h = Math.max(40, this.owlBubbleText.height + padY * 2);
      this.owlBubbleBg.clear();
      this.owlBubbleBg.fillStyle(16776690, 0.96);
      this.owlBubbleBg.lineStyle(2.5, 1782105, 1);
      this.owlBubbleBg.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
      this.owlBubbleBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
      this.owlBubbleBg.fillStyle(16776690, 1);
      this.owlBubbleBg.fillTriangle(-6, h / 2 - 1, 8, h / 2 - 1, 2, h / 2 + 10);
      this.owlBubbleBg.lineStyle(2, 1782105, 1);
      this.owlBubbleBg.lineBetween(-6, h / 2, 2, h / 2 + 10);
      this.owlBubbleBg.lineBetween(8, h / 2, 2, h / 2 + 10);
    }
    setPodiumTag(text, colorHex) {
      if (!this.podiumTagText) return;
      this.podiumTagText.setText(text);
      const w = this.podiumTagText.width + 26;
      const h = 30;
      this.podiumTagBg.clear();
      this.podiumTagBg.fillStyle(colorHex, 0.94);
      this.podiumTagBg.lineStyle(2.5, 16238920, 1);
      this.podiumTagBg.fillRoundedRect(-w / 2, -h / 2, w, h, 15);
      this.podiumTagBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 15);
    }
    isPointOverPodium(clientX, clientY) {
      const rect = this.game.canvas.getBoundingClientRect();
      const x = (clientX - rect.left) / rect.width * this.scale.width;
      const y = (clientY - rect.top) / rect.height * this.scale.height;
      return this.podiumRect.contains(x, y);
    }
    playCorrectCeremony(pointsAwarded, multiplier, triggerOwlBeam) {
      this.celebrationTimer = 2.6;
      this.crowdCheerTimer = 2.6;
      const winner = this.athleteSprites[0];
      if (!winner) return;
      const chestX = winner.x;
      const chestY = winner.y - winner.displayHeight * 0.42;
      if (this.awardedRibbon) {
        this.awardedRibbon.destroy();
      }
      const startX = this.scale.width * 0.5;
      const startY = this.scale.height * 0.82;
      const ribbonScale = Math.max(0.18, this.podium.scaleX * 0.34);
      this.awardedRibbon = this.add.image(startX, startY, "ribbon_badge").setScale(ribbonScale * 1.35).setDepth(20);
      this.tweens.add({
        targets: this.awardedRibbon,
        x: chestX,
        y: chestY,
        scaleX: ribbonScale,
        scaleY: ribbonScale,
        angle: 360,
        duration: 420,
        ease: "Back.easeOut"
      });
      const baseY = this.athleteBaseY[0] ?? winner.y;
      this.tweens.add({
        targets: winner,
        y: baseY - Math.min(36, this.scale.height * 0.06),
        duration: 210,
        yoyo: true,
        repeat: 3,
        ease: "Sine.easeOut"
      });
      this.spawnConfettiAndGoldPaper(chestX, chestY - 25);
      const scoreStr = multiplier > 1 ? `+${pointsAwarded} (\xD7${multiplier}!)` : `+${pointsAwarded}`;
      const pop = this.add.text(chestX, chestY - 58, scoreStr, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "30px",
        color: "#ffe866",
        stroke: "#10203e",
        strokeThickness: 6
      }).setOrigin(0.5, 0.5).setDepth(26);
      this.tweens.add({
        targets: pop,
        y: pop.y - 64,
        alpha: 0,
        duration: 1150,
        ease: "Cubic.easeOut",
        onComplete: () => pop.destroy()
      });
      if (triggerOwlBeam) {
        this.triggerOwlHootBeam(multiplier);
      } else {
        this.setOwlSpeech("Hoo-hoo! Exact\ngrammar ribbon!");
      }
    }
    triggerOwlHootBeam(multiplier) {
      this.hootBeamTimer = 2.4;
      this.setOwlSpeech(`HOO-HOOT! \xD7${multiplier}
STAR MULTIPLIER!`);
      const owlStartY = this.owl.y;
      this.tweens.add({
        targets: this.owl,
        y: owlStartY - 18,
        duration: 180,
        yoyo: true,
        repeat: 2,
        ease: "Sine.easeOut"
      });
      this.redrawHootBeam();
      this.hootBeam.setAlpha(0);
      this.tweens.add({
        targets: this.hootBeam,
        alpha: 0.78,
        duration: 240,
        yoyo: true,
        hold: 1550,
        ease: "Sine.easeInOut"
      });
      const winner = this.athleteSprites[0];
      const originX = winner ? winner.x : this.podium.x;
      const originY = winner ? winner.y - 24 : this.podium.y - this.podium.displayHeight;
      const symbols = ["\u266A", "\u266B", "\u2605", "\u266A", "\u266B", "\u2605", "\u266A", "\u266B"];
      const noteColors = ["#ffe866", "#72f2eb", "#ff94c2", "#ffffff", "#ffd166"];
      symbols.forEach((sym, idx) => {
        const note = this.add.text(originX + (idx - 3.5) * 22, originY - idx * 8, sym, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: `${22 + idx % 3 * 5}px`,
          color: noteColors[idx % noteColors.length],
          stroke: "#14264a",
          strokeThickness: 4
        }).setOrigin(0.5, 0.5).setDepth(24);
        this.floatingNotes.push({
          text: note,
          vx: (Math.random() - 0.5) * 24,
          vy: -(52 + Math.random() * 44),
          life: 0,
          maxLife: 1.7 + Math.random() * 0.6,
          baseX: note.x,
          phase: idx * 0.9
        });
      });
    }
    redrawHootBeam() {
      const winner = this.athleteSprites[0];
      const cx = winner ? winner.x : this.podium.x;
      const bottomY = this.podium.y - this.podium.displayHeight * 0.88;
      const topW = Math.max(54, this.podium.displayWidth * 0.22);
      const botW = Math.max(115, this.podium.displayWidth * 0.44);
      this.hootBeam.clear();
      this.hootBeam.fillStyle(16771189, 0.36);
      this.hootBeam.beginPath();
      this.hootBeam.moveTo(cx - topW / 2, 0);
      this.hootBeam.lineTo(cx + topW / 2, 0);
      this.hootBeam.lineTo(cx + botW / 2, bottomY + 30);
      this.hootBeam.lineTo(cx - botW / 2, bottomY + 30);
      this.hootBeam.closePath();
      this.hootBeam.fillPath();
      this.hootBeam.fillStyle(16777215, 0.42);
      this.hootBeam.beginPath();
      this.hootBeam.moveTo(cx - topW * 0.28, 0);
      this.hootBeam.lineTo(cx + topW * 0.28, 0);
      this.hootBeam.lineTo(cx + botW * 0.26, bottomY + 20);
      this.hootBeam.lineTo(cx - botW * 0.26, bottomY + 20);
      this.hootBeam.closePath();
      this.hootBeam.fillPath();
    }
    playWrongRibbonBounce(kind) {
      const w = this.scale.width;
      const h = this.scale.height;
      const targetX = this.podium.x;
      const targetY = this.podium.y - this.podium.displayHeight * 0.72;
      const ribbonScale = Math.max(0.18, this.podium.scaleX * 0.34);
      const bounced = this.add.image(w * 0.5, h * 0.8, "ribbon_badge").setScale(ribbonScale).setDepth(22);
      this.tweens.add({
        targets: bounced,
        x: targetX,
        y: targetY,
        duration: 210,
        ease: "Quad.easeOut",
        onComplete: () => {
          bounced.setScale(ribbonScale * 1.28, ribbonScale * 0.72);
          const dir = Math.random() < 0.5 ? -1 : 1;
          this.tweens.add({
            targets: bounced,
            x: targetX + dir * Math.min(260, w * 0.3),
            y: targetY - 60,
            angle: dir * 320,
            scaleX: ribbonScale * 0.9,
            scaleY: ribbonScale * 0.9,
            duration: 320,
            ease: "Sine.easeOut",
            onComplete: () => {
              this.tweens.add({
                targets: bounced,
                y: h + 60,
                angle: dir * 680,
                alpha: 0,
                duration: 420,
                ease: "Quad.easeIn",
                onComplete: () => bounced.destroy()
              });
            }
          });
        }
      });
      if (kind === "double_comparative") {
        this.cameras.main.shake(220, 8e-3);
        this.setOwlSpeech("TWEET! Foul!\nNever mix -er + more!");
        const foulText = this.add.text(targetX, targetY - 45, "WHISTLE FOUL!", {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "26px",
          color: "#ff5247",
          stroke: "#ffffff",
          strokeThickness: 6
        }).setOrigin(0.5, 0.5).setDepth(26);
        this.tweens.add({
          targets: foulText,
          y: foulText.y - 46,
          alpha: 0,
          duration: 1050,
          ease: "Cubic.easeOut",
          onComplete: () => foulText.destroy()
        });
      } else {
        this.setOwlSpeech("Boing! Check the\npodium count & syllables!");
        const boingText = this.add.text(targetX, targetY - 40, "BOING!", {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "24px",
          color: "#ffd166",
          stroke: "#162442",
          strokeThickness: 5
        }).setOrigin(0.5, 0.5).setDepth(26);
        this.tweens.add({
          targets: boingText,
          y: boingText.y - 40,
          alpha: 0,
          duration: 850,
          ease: "Cubic.easeOut",
          onComplete: () => boingText.destroy()
        });
      }
    }
    spawnConfettiAndGoldPaper(cx, cy) {
      const w = this.scale.width;
      const festiveColors = [16731501, 16765286, 448160, 1149618, 11888119, 16777215];
      const goldColors = [16770406, 16761600, 16774049, 16234497];
      for (let i = 0; i < 34; i++) {
        const angle = import_phaser.default.Math.FloatBetween(-Math.PI * 0.92, -Math.PI * 0.08);
        const speed = import_phaser.default.Math.FloatBetween(140, 320);
        const rect = this.add.rectangle(
          cx + import_phaser.default.Math.FloatBetween(-26, 26),
          cy,
          import_phaser.default.Math.Between(8, 13),
          import_phaser.default.Math.Between(5, 9),
          festiveColors[i % festiveColors.length]
        ).setDepth(23);
        this.confetti.push({
          rect,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          rotSpeed: import_phaser.default.Math.FloatBetween(-8, 8),
          wobblePhase: Math.random() * Math.PI * 2,
          wobbleSpeed: import_phaser.default.Math.FloatBetween(4, 8),
          life: 0,
          maxLife: import_phaser.default.Math.FloatBetween(1.6, 2.5),
          isGold: false
        });
      }
      for (let i = 0; i < 36; i++) {
        const rect = this.add.rectangle(
          import_phaser.default.Math.FloatBetween(w * 0.1, w * 0.9),
          import_phaser.default.Math.FloatBetween(-90, -10),
          import_phaser.default.Math.Between(9, 15),
          import_phaser.default.Math.Between(6, 11),
          goldColors[i % goldColors.length]
        ).setDepth(24);
        this.confetti.push({
          rect,
          vx: import_phaser.default.Math.FloatBetween(-28, 28),
          vy: import_phaser.default.Math.FloatBetween(90, 170),
          rotSpeed: import_phaser.default.Math.FloatBetween(-6, 6),
          wobblePhase: Math.random() * Math.PI * 2,
          wobbleSpeed: import_phaser.default.Math.FloatBetween(3.5, 6.5),
          life: 0,
          maxLife: import_phaser.default.Math.FloatBetween(2.1, 3),
          isGold: true
        });
      }
    }
    layoutScene() {
      if (!this.bg || !this.podium) return;
      const w = this.scale.width;
      const h = this.scale.height;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      const isShort = h < 460;
      const bottomReserve = isShort ? 132 : Math.min(205, Math.max(168, h * 0.29));
      const topReserve = isShort ? 52 : 70;
      const stageH = Math.max(160, h - bottomReserve - topReserve);
      const podiumX = w < 640 ? w * 0.46 : w * 0.45;
      const podiumBottomY = topReserve + stageH * 0.94;
      const maxPodiumW = Math.min(w * 0.56, 460);
      const maxPodiumH = stageH * 0.46;
      const podiumScale = Math.min(maxPodiumW / 512, maxPodiumH / 256);
      this.podium.setPosition(podiumX, podiumBottomY).setScale(podiumScale);
      const podW = 512 * podiumScale;
      const podH = 256 * podiumScale;
      const podLeft = podiumX - podW * 0.5;
      const podTop = podiumBottomY - podH;
      this.podiumRect.setTo(podLeft - 24, podTop - podH * 0.9, podW + 48, podH * 1.9);
      const tierSlots = [
        { x: podLeft + podW * 0.5, y: podTop + podH * 0.1 },
        { x: podLeft + podW * 0.168, y: podTop + podH * 0.365 },
        { x: podLeft + podW * 0.832, y: podTop + podH * 0.53 }
      ];
      this.spotlightRing.setPosition(tierSlots[0].x, tierSlots[0].y + 2).setDisplaySize(podW * 0.28, Math.max(14, podH * 0.1));
      this.bonusHalo.setPosition(tierSlots[0].x, tierSlots[0].y - podH * 0.42).setRadius(Math.max(70, podW * 0.32));
      const desiredAthleteH = Math.min(stageH * 0.52, podH * 1.15);
      const athleteScale = desiredAthleteH / 320;
      this.athleteSprites.forEach((sp, idx) => {
        const slot = tierSlots[idx] ?? tierSlots[0];
        sp.setPosition(slot.x, slot.y).setScale(athleteScale);
        this.athleteBaseY[idx] = slot.y;
      });
      const trophyScale = podiumScale * 0.72;
      this.trophySprite.setPosition(podLeft - Math.max(26, podW * 0.12), podiumBottomY - 6).setScale(trophyScale);
      const owlX = Math.min(w - 72, podLeft + podW + Math.max(66, w * 0.11));
      const owlScale = athleteScale * 0.98;
      this.owl.setPosition(owlX, podiumBottomY + 2).setScale(owlScale);
      const owlTopY = podiumBottomY - 318 * owlScale;
      this.owlBubbleContainer.setPosition(
        Math.min(w - 86, Math.max(owlX - 10, podLeft + podW + 20)),
        Math.max(topReserve + 32, owlTopY - 26)
      );
      this.podiumTagContainer.setPosition(podiumX, podiumBottomY + 14);
      this.podiumTagContainer.setVisible(!isShort);
      const bleacherY = h * 0.52;
      this.crowdSparks.forEach((cs, idx) => {
        const frac = (idx + 0.5) / this.crowdSparks.length;
        const x = w * (0.06 + frac * 0.88);
        const rowOffset = idx % 3 * (isShort ? 9 : 14);
        const curve = Math.sin(frac * Math.PI) * (isShort ? 12 : 24);
        cs.baseY = bleacherY - rowOffset + curve;
        cs.dot.setPosition(x, cs.baseY);
      });
      if (this.hootBeamTimer > 0) {
        this.redrawHootBeam();
      }
    }
    stepSimulation(dt) {
      this.simTime += dt;
      if (this.celebrationTimer <= 0) {
        this.athleteSprites.forEach((sp, idx) => {
          const baseY = this.athleteBaseY[idx];
          if (baseY !== void 0) {
            const amp = idx === 0 ? 4.5 : 2.5;
            sp.y = baseY - Math.abs(Math.sin(this.simTime * (2.6 + idx * 0.4) + idx)) * amp;
          }
        });
      } else {
        this.celebrationTimer = Math.max(0, this.celebrationTimer - dt);
      }
      if (this.spotlightRing) {
        const pulse = 1 + Math.sin(this.simTime * 4.2) * 0.06;
        this.spotlightRing.setScale(pulse, pulse);
      }
      if (this.bonusHalo && this.bonusHalo.visible) {
        const bPulse = 1 + Math.sin(this.simTime * 3.4) * 0.08;
        this.bonusHalo.setScale(bPulse);
      }
      const cheerBoost = this.crowdCheerTimer > 0 ? 1 : 0;
      if (this.crowdCheerTimer > 0) {
        this.crowdCheerTimer = Math.max(0, this.crowdCheerTimer - dt);
      }
      for (const cs of this.crowdSparks) {
        const hopAmp = cheerBoost ? 11 : 2.2;
        const spd = cheerBoost ? cs.speed * 2.5 : cs.speed * 0.7;
        cs.dot.y = cs.baseY - Math.abs(Math.sin(this.simTime * spd + cs.phase)) * hopAmp;
      }
      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const p = this.confetti[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.rect.destroy();
          this.confetti.splice(i, 1);
          continue;
        }
        p.vy += (p.isGold ? 75 : 320) * dt;
        p.rect.x += (p.vx + Math.sin(this.simTime * p.wobbleSpeed + p.wobblePhase) * 32) * dt;
        p.rect.y += p.vy * dt;
        p.rect.rotation += p.rotSpeed * dt;
        if (p.isGold) {
          p.rect.scaleX = 0.35 + 0.65 * Math.abs(Math.cos(this.simTime * 9 + p.wobblePhase));
        }
        const fade = 1 - Math.max(0, (p.life - p.maxLife * 0.7) / (p.maxLife * 0.3));
        p.rect.setAlpha(fade);
      }
      for (let i = this.floatingNotes.length - 1; i >= 0; i--) {
        const n = this.floatingNotes[i];
        n.life += dt;
        if (n.life >= n.maxLife) {
          n.text.destroy();
          this.floatingNotes.splice(i, 1);
          continue;
        }
        n.text.y += n.vy * dt;
        n.text.x = n.baseX + Math.sin(this.simTime * 4.5 + n.phase) * 18;
        const alpha = 1 - Math.max(0, (n.life - n.maxLife * 0.6) / (n.maxLife * 0.4));
        n.text.setAlpha(alpha);
      }
      if (this.hootBeamTimer > 0) {
        this.hootBeamTimer = Math.max(0, this.hootBeamTimer - dt);
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    uiLayer;
    titleOverlay;
    summaryOverlay;
    btnStart;
    btnReplay;
    btnMute;
    btnNext;
    hudRound;
    hudScore;
    hudMultiplier;
    hudTrophyPill;
    trophyPips;
    promptCard;
    chipGroup;
    chipBase;
    chipSyllables;
    chipIrregular;
    chipBonus;
    announcerSentence;
    ribbonRack;
    feedbackBanner;
    feedbackIcon;
    feedbackTitle;
    feedbackBody;
    summaryStars;
    summaryMessage;
    sumScore;
    sumAccuracy;
    sumStreak;
    ribbonButtons = [];
    callbacks;
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.uiLayer = document.getElementById("ui-layer");
      this.titleOverlay = document.getElementById("title-overlay");
      this.summaryOverlay = document.getElementById("summary-overlay");
      this.btnStart = document.getElementById("btn-start");
      this.btnReplay = document.getElementById("btn-replay");
      this.btnMute = document.getElementById("btn-mute");
      this.btnNext = document.getElementById("btn-next");
      this.hudRound = document.getElementById("hud-round");
      this.hudScore = document.getElementById("hud-score");
      this.hudMultiplier = document.getElementById("hud-multiplier");
      this.hudTrophyPill = document.getElementById("hud-trophy-pill");
      this.trophyPips = Array.from(document.querySelectorAll("#trophy-pips .trophy-pip"));
      this.promptCard = document.getElementById("prompt-card");
      this.chipGroup = document.getElementById("chip-group");
      this.chipBase = document.getElementById("chip-base");
      this.chipSyllables = document.getElementById("chip-syllables");
      this.chipIrregular = document.getElementById("chip-irregular");
      this.chipBonus = document.getElementById("chip-bonus");
      this.announcerSentence = document.getElementById("announcer-sentence");
      this.ribbonRack = document.getElementById("ribbon-rack");
      this.feedbackBanner = document.getElementById("feedback-banner");
      this.feedbackIcon = document.getElementById("feedback-icon");
      this.feedbackTitle = document.getElementById("feedback-title");
      this.feedbackBody = document.getElementById("feedback-body");
      this.summaryStars = document.getElementById("summary-stars");
      this.summaryMessage = document.getElementById("summary-message");
      this.sumScore = document.getElementById("sum-score");
      this.sumAccuracy = document.getElementById("sum-accuracy");
      this.sumStreak = document.getElementById("sum-streak");
      this.btnStart.disabled = true;
      this.btnStart.addEventListener("click", () => this.callbacks.onStart());
      this.btnReplay.addEventListener("click", () => this.callbacks.onReplay());
      this.btnNext.addEventListener("click", () => this.callbacks.onNextRound());
      this.btnMute.addEventListener("click", () => this.callbacks.onToggleMute());
    }
    setReady() {
      this.btnStart.disabled = false;
    }
    setMuted(muted) {
      this.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
    }
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.uiLayer.classList.add("hidden");
      this.summaryOverlay.classList.add("hidden");
    }
    showGameplay() {
      this.titleOverlay.classList.add("hidden");
      this.summaryOverlay.classList.add("hidden");
      this.uiLayer.classList.remove("hidden");
    }
    updateHud(state) {
      this.hudRound.textContent = state.isBonusRound ? "BONUS" : `${Math.min(state.roundIndex + 1, state.totalRounds)}/${state.totalRounds}`;
      this.hudScore.textContent = `${state.score}`;
      this.hudMultiplier.textContent = `\xD7${state.multiplier}`;
      this.trophyPips.forEach((pip, idx) => {
        pip.classList.toggle("filled", idx < state.trophyCharge || state.isBonusRound);
      });
      this.hudTrophyPill.classList.toggle("bonus-active", state.isBonusRound);
    }
    renderRound(round) {
      this.hideFeedback();
      this.promptCard.classList.toggle("bonus-round", Boolean(round.isBonus));
      this.chipGroup.textContent = round.groupSize === 2 ? "2 Athletes \u2022 Comparative" : "3 Athletes \u2022 Superlative";
      this.chipGroup.classList.toggle("superlative", round.groupSize === 3);
      this.chipBase.textContent = `${round.baseWord} (${round.partOfSpeech})`;
      const dots = "\u25CF ".repeat(round.syllables).trim();
      const sylWord = round.syllables === 1 ? "1 Syllable" : `${round.syllables} Syllables`;
      this.chipSyllables.textContent = `${dots} ${sylWord} (${round.syllableDisplay})`;
      this.chipIrregular.classList.toggle("hidden", !round.isIrregular);
      this.chipBonus.classList.toggle("hidden", !round.isBonus);
      this.announcerSentence.innerHTML = `${this.escapeHtml(round.sentenceBefore)} <span class="sentence-blank" id="sentence-blank">_____</span> ${this.escapeHtml(round.sentenceAfter)}`;
      this.ribbonRack.innerHTML = "";
      this.ribbonButtons = [];
      round.choices.forEach((choice, idx) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ribbon-btn";
        btn.dataset.choiceIndex = String(idx);
        btn.innerHTML = `
        <span class="ribbon-hotkey">${idx + 1}</span>
        <img class="ribbon-icon" src="assets/sprites/ribbon_badge.png" alt="" draggable="false" />
        <span class="ribbon-label">${this.escapeHtml(choice.label)}</span>
      `;
        this.attachRibbonInteraction(btn, idx);
        this.ribbonRack.appendChild(btn);
        this.ribbonButtons.push(btn);
      });
    }
    attachRibbonInteraction(btn, choiceIndex) {
      let startX = 0;
      let startY = 0;
      let dragging = false;
      let ghost = null;
      btn.addEventListener("pointerdown", (ev) => {
        if (btn.disabled) return;
        startX = ev.clientX;
        startY = ev.clientY;
        dragging = false;
        btn.setPointerCapture(ev.pointerId);
      });
      btn.addEventListener("pointermove", (ev) => {
        if (btn.disabled || !btn.hasPointerCapture(ev.pointerId)) return;
        const dx = ev.clientX - startX;
        const dy = ev.clientY - startY;
        if (!dragging && Math.hypot(dx, dy) > 14) {
          dragging = true;
          ghost = btn.cloneNode(true);
          ghost.style.position = "fixed";
          ghost.style.zIndex = "50";
          ghost.style.pointerEvents = "none";
          ghost.style.width = `${btn.offsetWidth}px`;
          ghost.style.opacity = "0.92";
          ghost.style.transform = "translate(-50%, -50%) scale(1.06)";
          document.body.appendChild(ghost);
        }
        if (dragging && ghost) {
          ghost.style.left = `${ev.clientX}px`;
          ghost.style.top = `${ev.clientY}px`;
        }
      });
      const finishPointer = (ev, cancelled) => {
        if (ghost) {
          ghost.remove();
          ghost = null;
        }
        if (btn.hasPointerCapture(ev.pointerId)) {
          btn.releasePointerCapture(ev.pointerId);
        }
        if (cancelled || btn.disabled) return;
        if (!dragging) {
          this.callbacks.onSelectRibbon(choiceIndex);
        } else if (this.callbacks.isPointOverPodium(ev.clientX, ev.clientY)) {
          this.callbacks.onSelectRibbon(choiceIndex);
        }
        dragging = false;
      };
      btn.addEventListener("pointerup", (ev) => finishPointer(ev, false));
      btn.addEventListener("pointercancel", (ev) => finishPointer(ev, true));
    }
    markChoiceResult(choiceIndex, choice, isLastRound, bonusUnlockedNext) {
      const btn = this.ribbonButtons[choiceIndex];
      if (choice.kind === "correct") {
        this.ribbonButtons.forEach((b) => b.disabled = true);
        if (btn) btn.classList.add("correct-picked");
        const blank = document.getElementById("sentence-blank");
        if (blank) {
          blank.textContent = choice.label;
        }
        this.feedbackBanner.classList.remove("hidden", "whistle-foul");
        this.feedbackBanner.classList.add("correct-banner");
        this.feedbackIcon.textContent = bonusUnlockedNext ? "\u{1F3C6}" : "\u{1F3C5}";
        this.feedbackTitle.textContent = bonusUnlockedNext ? "Gold Trophy Bonus Round Unlocked!" : "Champion Ribbon Awarded!";
        this.feedbackBody.textContent = choice.explanation;
        this.btnNext.textContent = isLastRound ? "See Final Results \u25B6" : bonusUnlockedNext ? "Gold Bonus Round \u25B6" : "Next Round \u25B6";
        this.btnNext.classList.remove("hidden");
      } else {
        if (btn) {
          btn.disabled = true;
          btn.classList.add("wrong-used");
        }
        this.feedbackBanner.classList.remove("hidden", "correct-banner");
        const isFoul = choice.kind === "double_comparative";
        this.feedbackBanner.classList.toggle("whistle-foul", isFoul);
        this.feedbackIcon.textContent = isFoul ? "\u{1F4E3}" : "\u{1F989}";
        this.feedbackTitle.textContent = isFoul ? "Referee Whistle \u2014 Double Comparative Foul!" : "Ribbon Bounced Off! Try Another!";
        this.feedbackBody.textContent = choice.explanation;
        this.btnNext.classList.add("hidden");
      }
    }
    hideFeedback() {
      this.feedbackBanner.classList.add("hidden");
      this.btnNext.classList.add("hidden");
    }
    showSummary(state) {
      this.uiLayer.classList.add("hidden");
      this.titleOverlay.classList.add("hidden");
      this.summaryOverlay.classList.remove("hidden");
      const accuracy = state.attemptCount > 0 ? Math.round(state.correctCount / state.attemptCount * 100) : 100;
      const stars = accuracy >= 88 ? 3 : accuracy >= 68 ? 2 : 1;
      this.summaryStars.textContent = "\u2605".repeat(stars) + "\u2606".repeat(3 - stars);
      this.summaryMessage.textContent = stars === 3 ? `Gold-Medal Announcer! You cleared ${state.bonusRoundsCleared} Gold Trophy Bonus Round${state.bonusRoundsCleared === 1 ? "" : "s"}!` : stars === 2 ? "Silver-Medal Grammar Pro! Keep watching syllable counts and group sizes!" : "Great warmup! Remember: 2 athletes = -er/more, 3+ = -est/most!";
      this.sumScore.textContent = `${state.score}`;
      this.sumAccuracy.textContent = `${accuracy}%`;
      this.sumStreak.textContent = `${state.bestStreak}`;
    }
    escapeHtml(str) {
      return str.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }
  };

  // src/main.ts
  var TOTAL_REGULAR_ROUNDS = 8;
  var TROPHY_TARGET = 3;
  var RibbonPodiumApp = class {
    phaserGame;
    scene;
    hud;
    sound;
    deck = [];
    usedBonusIds = /* @__PURE__ */ new Set();
    currentRound = null;
    bonusQueued = false;
    state = {
      screen: "title",
      score: 0,
      lives: 3,
      roundIndex: 0,
      totalRounds: TOTAL_REGULAR_ROUNDS,
      streak: 0,
      bestStreak: 0,
      multiplier: 1,
      trophyCharge: 0,
      bonusRoundsCleared: 0,
      correctCount: 0,
      attemptCount: 0,
      isBonusRound: false,
      roundResolved: false,
      currentWord: "",
      player: { streak: 0, multiplier: 1, score: 0 }
    };
    lastGamepadButtons = [];
    constructor() {
      this.sound = new SoundController();
    }
    async boot() {
      if (document.fonts && document.fonts.ready) {
        await document.fonts.ready;
      }
      this.scene = new GameScene();
      this.hud = new HudController({
        onStart: () => this.startTournament(),
        onReplay: () => this.startTournament(),
        onSelectRibbon: (idx) => this.handleSelectRibbon(idx),
        onNextRound: () => this.advanceRound(),
        onToggleMute: () => {
          const muted = this.sound.toggleMute();
          this.hud.setMuted(muted);
        },
        isPointOverPodium: (cx, cy) => this.scene.isPointOverPodium(cx, cy)
      });
      this.hud.setMuted(this.sound.isMuted());
      this.scene.setReadyCallback(() => {
        this.hud.setReady();
        this.hud.showTitle();
      });
      const config = {
        type: import_phaser2.default.AUTO,
        parent: "game-root",
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: "#2c84d6",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          autoCenter: import_phaser2.default.Scale.NO_CENTER
        },
        render: {
          antialias: true,
          mipmapFilter: "LINEAR_MIPMAP_LINEAR"
        },
        scene: [this.scene]
      };
      this.phaserGame = new import_phaser2.default.Game(config);
      this.phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
      this.bindKeyboardAndGamepad();
      this.registerWindowHandle();
    }
    startTournament() {
      this.sound.unlockAndStartBgm();
      this.sound.play("click");
      this.deck = buildTournamentDeck(TOTAL_REGULAR_ROUNDS);
      this.usedBonusIds.clear();
      this.bonusQueued = false;
      this.state = {
        screen: "playing",
        score: 0,
        lives: 3,
        roundIndex: 0,
        totalRounds: TOTAL_REGULAR_ROUNDS,
        streak: 0,
        bestStreak: 0,
        multiplier: 1,
        trophyCharge: 0,
        bonusRoundsCleared: 0,
        correctCount: 0,
        attemptCount: 0,
        isBonusRound: false,
        roundResolved: false,
        currentWord: "",
        player: { streak: 0, multiplier: 1, score: 0 }
      };
      this.hud.showGameplay();
      this.loadCurrentRound(false);
    }
    loadCurrentRound(isBonus) {
      const round = isBonus ? pickBonusRound(this.usedBonusIds) : this.deck[this.state.roundIndex];
      if (!round) {
        this.finishTournament();
        return;
      }
      this.currentRound = round;
      this.state.isBonusRound = isBonus;
      this.state.roundResolved = false;
      this.state.currentWord = round.baseWord;
      if (isBonus) {
        this.sound.play("trophy");
      }
      this.hud.updateHud(this.state);
      this.hud.renderRound(round);
      this.scene.loadRound(round, this.state.multiplier);
    }
    handleSelectRibbon(choiceIndex) {
      if (this.state.screen !== "playing" || this.state.roundResolved || !this.currentRound) {
        return;
      }
      const choice = this.currentRound.choices[choiceIndex];
      if (!choice) return;
      this.sound.unlockAndStartBgm();
      this.state.attemptCount += 1;
      if (choice.kind === "correct") {
        this.state.roundResolved = true;
        this.state.correctCount += 1;
        this.state.streak += 1;
        if (this.state.streak > this.state.bestStreak) {
          this.state.bestStreak = this.state.streak;
        }
        const prevMult = this.state.multiplier;
        this.state.multiplier = this.state.streak >= 4 ? 3 : this.state.streak >= 2 ? 2 : 1;
        const basePts = this.state.isBonusRound ? 200 : 100;
        const earned = basePts * this.state.multiplier;
        this.state.score += earned;
        this.state.player = {
          streak: this.state.streak,
          multiplier: this.state.multiplier,
          score: this.state.score
        };
        let bonusUnlockedNext = false;
        if (this.state.isBonusRound) {
          this.state.bonusRoundsCleared += 1;
          this.state.trophyCharge = 0;
        } else {
          this.state.trophyCharge += 1;
          if (this.state.trophyCharge >= TROPHY_TARGET) {
            this.bonusQueued = true;
            bonusUnlockedNext = true;
          }
        }
        const triggerOwlBeam = this.state.multiplier > 1 && (this.state.multiplier > prevMult || this.state.streak % 2 === 0);
        this.sound.play("fanfare");
        this.sound.play("cheer", { volume: 0.65 });
        if (triggerOwlBeam) {
          this.sound.play("owl", { volume: 0.85 });
        }
        if (bonusUnlockedNext) {
          this.sound.play("trophy", { volume: 0.8 });
        }
        if (navigator.vibrate) {
          navigator.vibrate(18);
        }
        const isLastRound = !bonusUnlockedNext && (this.state.isBonusRound ? this.state.roundIndex >= this.state.totalRounds : this.state.roundIndex + 1 >= this.state.totalRounds);
        this.hud.updateHud(this.state);
        this.hud.markChoiceResult(choiceIndex, choice, isLastRound, bonusUnlockedNext);
        this.scene.playCorrectCeremony(earned, this.state.multiplier, triggerOwlBeam);
      } else {
        this.state.streak = 0;
        this.state.multiplier = 1;
        this.state.player = {
          streak: 0,
          multiplier: 1,
          score: this.state.score
        };
        if (choice.kind === "double_comparative") {
          this.sound.play("whistle", { volume: 0.9 });
          this.sound.play("boing", { volume: 0.65 });
        } else {
          this.sound.play("boing", { volume: 0.85 });
        }
        if (navigator.vibrate) {
          navigator.vibrate([15, 40, 15]);
        }
        this.hud.updateHud(this.state);
        this.hud.markChoiceResult(choiceIndex, choice, false, false);
        this.scene.playWrongRibbonBounce(choice.kind);
      }
    }
    advanceRound() {
      if (this.state.screen !== "playing" || !this.state.roundResolved) return;
      this.sound.play("click");
      if (this.bonusQueued) {
        this.bonusQueued = false;
        this.state.roundIndex += 1;
        this.loadCurrentRound(true);
        return;
      }
      if (!this.state.isBonusRound) {
        this.state.roundIndex += 1;
      }
      if (this.state.roundIndex >= this.state.totalRounds) {
        this.finishTournament();
      } else {
        this.loadCurrentRound(false);
      }
    }
    finishTournament() {
      this.state.screen = "gameover";
      this.sound.play("fanfare");
      this.sound.play("trophy");
      this.hud.showSummary(this.state);
    }
    bindKeyboardAndGamepad() {
      window.addEventListener("keydown", (e) => {
        if (e.key === "m" || e.key === "M") {
          const muted = this.sound.toggleMute();
          this.hud.setMuted(muted);
          return;
        }
        if (this.state.screen === "title" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startTournament();
          return;
        }
        if (this.state.screen === "gameover" && (e.key === "Enter" || e.key === " ")) {
          e.preventDefault();
          this.startTournament();
          return;
        }
        if (this.state.screen === "playing") {
          if (this.state.roundResolved && (e.key === "Enter" || e.key === " ")) {
            e.preventDefault();
            this.advanceRound();
            return;
          }
          const digit = Number(e.key);
          if (digit >= 1 && digit <= 4) {
            this.handleSelectRibbon(digit - 1);
          }
        }
      });
      const pollGamepad = () => {
        const pads = navigator.getGamepads ? navigator.getGamepads() : [];
        const pad = pads?.[0];
        if (pad) {
          const pressed = pad.buttons.map((b) => b.pressed);
          const justPressed = (idx) => Boolean(pressed[idx] && !this.lastGamepadButtons[idx]);
          if (this.state.screen === "title" && (justPressed(0) || justPressed(9))) {
            this.startTournament();
          } else if (this.state.screen === "gameover" && (justPressed(0) || justPressed(9))) {
            this.startTournament();
          } else if (this.state.screen === "playing") {
            if (this.state.roundResolved && justPressed(0)) {
              this.advanceRound();
            } else {
              for (let i = 0; i < 4; i++) {
                if (justPressed(i)) {
                  this.handleSelectRibbon(i);
                }
              }
            }
          }
          this.lastGamepadButtons = pressed;
        }
        requestAnimationFrame(pollGamepad);
      };
      requestAnimationFrame(pollGamepad);
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.state;
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.scene?.stepSimulation(dt);
          }
        },
        pause() {
          self.phaserGame?.scene.pause("GameScene");
        },
        resume() {
          self.phaserGame?.scene.resume("GameScene");
        },
        awardRibbon(choiceIndex) {
          self.handleSelectRibbon(choiceIndex);
        },
        nextRound() {
          self.advanceRound();
        }
      };
    }
  };
  var app = new RibbonPodiumApp();
  void app.boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVpCTlZpTi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2RhdGEvcm91bmRzLnRzIiwgIi4uL3NyYy9zY2VuZXMvR2FtZVNjZW5lLnRzIiwgIi4uL3NyYy91aS9IdWRDb250cm9sbGVyLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFNvdW5kQ29udHJvbGxlciB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgYnVpbGRUb3VybmFtZW50RGVjaywgcGlja0JvbnVzUm91bmQgfSBmcm9tICcuL2RhdGEvcm91bmRzJztcbmltcG9ydCB7IEdhbWVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0dhbWVTY2VuZSc7XG5pbXBvcnQgdHlwZSB7IEdhbWVTbmFwc2hvdCwgUm91bmRTcGVjIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi91aS9IdWRDb250cm9sbGVyJztcblxuY29uc3QgVE9UQUxfUkVHVUxBUl9ST1VORFMgPSA4O1xuY29uc3QgVFJPUEhZX1RBUkdFVCA9IDM7XG5cbmNsYXNzIFJpYmJvblBvZGl1bUFwcCB7XG4gIHByaXZhdGUgcGhhc2VyR2FtZSE6IFBoYXNlci5HYW1lO1xuICBwcml2YXRlIHNjZW5lITogR2FtZVNjZW5lO1xuICBwcml2YXRlIGh1ZCE6IEh1ZENvbnRyb2xsZXI7XG4gIHByaXZhdGUgc291bmQ6IFNvdW5kQ29udHJvbGxlcjtcblxuICBwcml2YXRlIGRlY2s6IFJvdW5kU3BlY1tdID0gW107XG4gIHByaXZhdGUgdXNlZEJvbnVzSWRzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIHByaXZhdGUgY3VycmVudFJvdW5kOiBSb3VuZFNwZWMgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBib251c1F1ZXVlZCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgc3RhdGU6IEdhbWVTbmFwc2hvdCA9IHtcbiAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgc2NvcmU6IDAsXG4gICAgbGl2ZXM6IDMsXG4gICAgcm91bmRJbmRleDogMCxcbiAgICB0b3RhbFJvdW5kczogVE9UQUxfUkVHVUxBUl9ST1VORFMsXG4gICAgc3RyZWFrOiAwLFxuICAgIGJlc3RTdHJlYWs6IDAsXG4gICAgbXVsdGlwbGllcjogMSxcbiAgICB0cm9waHlDaGFyZ2U6IDAsXG4gICAgYm9udXNSb3VuZHNDbGVhcmVkOiAwLFxuICAgIGNvcnJlY3RDb3VudDogMCxcbiAgICBhdHRlbXB0Q291bnQ6IDAsXG4gICAgaXNCb251c1JvdW5kOiBmYWxzZSxcbiAgICByb3VuZFJlc29sdmVkOiBmYWxzZSxcbiAgICBjdXJyZW50V29yZDogJycsXG4gICAgcGxheWVyOiB7IHN0cmVhazogMCwgbXVsdGlwbGllcjogMSwgc2NvcmU6IDAgfSxcbiAgfTtcblxuICBwcml2YXRlIGxhc3RHYW1lcGFkQnV0dG9uczogYm9vbGVhbltdID0gW107XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5zb3VuZCA9IG5ldyBTb3VuZENvbnRyb2xsZXIoKTtcbiAgfVxuXG4gIGFzeW5jIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9XG5cbiAgICB0aGlzLnNjZW5lID0gbmV3IEdhbWVTY2VuZSgpO1xuXG4gICAgdGhpcy5odWQgPSBuZXcgSHVkQ29udHJvbGxlcih7XG4gICAgICBvblN0YXJ0OiAoKSA9PiB0aGlzLnN0YXJ0VG91cm5hbWVudCgpLFxuICAgICAgb25SZXBsYXk6ICgpID0+IHRoaXMuc3RhcnRUb3VybmFtZW50KCksXG4gICAgICBvblNlbGVjdFJpYmJvbjogKGlkeCkgPT4gdGhpcy5oYW5kbGVTZWxlY3RSaWJib24oaWR4KSxcbiAgICAgIG9uTmV4dFJvdW5kOiAoKSA9PiB0aGlzLmFkdmFuY2VSb3VuZCgpLFxuICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB7XG4gICAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5zb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMuaHVkLnNldE11dGVkKG11dGVkKTtcbiAgICAgIH0sXG4gICAgICBpc1BvaW50T3ZlclBvZGl1bTogKGN4LCBjeSkgPT4gdGhpcy5zY2VuZS5pc1BvaW50T3ZlclBvZGl1bShjeCwgY3kpLFxuICAgIH0pO1xuXG4gICAgdGhpcy5odWQuc2V0TXV0ZWQodGhpcy5zb3VuZC5pc011dGVkKCkpO1xuXG4gICAgdGhpcy5zY2VuZS5zZXRSZWFkeUNhbGxiYWNrKCgpID0+IHtcbiAgICAgIHRoaXMuaHVkLnNldFJlYWR5KCk7XG4gICAgICB0aGlzLmh1ZC5zaG93VGl0bGUoKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgICAgcGFyZW50OiAnZ2FtZS1yb290JyxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzJjODRkNicsXG4gICAgICBzY2FsZToge1xuICAgICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgICAgfSxcbiAgICAgIHJlbmRlcjoge1xuICAgICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICAgIH0sXG4gICAgICBzY2VuZTogW3RoaXMuc2NlbmVdLFxuICAgIH07XG5cbiAgICB0aGlzLnBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuICAgIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICAgIHRoaXMucGhhc2VyR2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5iaW5kS2V5Ym9hcmRBbmRHYW1lcGFkKCk7XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydFRvdXJuYW1lbnQoKTogdm9pZCB7XG4gICAgdGhpcy5zb3VuZC51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc291bmQucGxheSgnY2xpY2snKTtcblxuICAgIHRoaXMuZGVjayA9IGJ1aWxkVG91cm5hbWVudERlY2soVE9UQUxfUkVHVUxBUl9ST1VORFMpO1xuICAgIHRoaXMudXNlZEJvbnVzSWRzLmNsZWFyKCk7XG4gICAgdGhpcy5ib251c1F1ZXVlZCA9IGZhbHNlO1xuXG4gICAgdGhpcy5zdGF0ZSA9IHtcbiAgICAgIHNjcmVlbjogJ3BsYXlpbmcnLFxuICAgICAgc2NvcmU6IDAsXG4gICAgICBsaXZlczogMyxcbiAgICAgIHJvdW5kSW5kZXg6IDAsXG4gICAgICB0b3RhbFJvdW5kczogVE9UQUxfUkVHVUxBUl9ST1VORFMsXG4gICAgICBzdHJlYWs6IDAsXG4gICAgICBiZXN0U3RyZWFrOiAwLFxuICAgICAgbXVsdGlwbGllcjogMSxcbiAgICAgIHRyb3BoeUNoYXJnZTogMCxcbiAgICAgIGJvbnVzUm91bmRzQ2xlYXJlZDogMCxcbiAgICAgIGNvcnJlY3RDb3VudDogMCxcbiAgICAgIGF0dGVtcHRDb3VudDogMCxcbiAgICAgIGlzQm9udXNSb3VuZDogZmFsc2UsXG4gICAgICByb3VuZFJlc29sdmVkOiBmYWxzZSxcbiAgICAgIGN1cnJlbnRXb3JkOiAnJyxcbiAgICAgIHBsYXllcjogeyBzdHJlYWs6IDAsIG11bHRpcGxpZXI6IDEsIHNjb3JlOiAwIH0sXG4gICAgfTtcblxuICAgIHRoaXMuaHVkLnNob3dHYW1lcGxheSgpO1xuICAgIHRoaXMubG9hZEN1cnJlbnRSb3VuZChmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIGxvYWRDdXJyZW50Um91bmQoaXNCb251czogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHJvdW5kID0gaXNCb251c1xuICAgICAgPyBwaWNrQm9udXNSb3VuZCh0aGlzLnVzZWRCb251c0lkcylcbiAgICAgIDogdGhpcy5kZWNrW3RoaXMuc3RhdGUucm91bmRJbmRleF07XG5cbiAgICBpZiAoIXJvdW5kKSB7XG4gICAgICB0aGlzLmZpbmlzaFRvdXJuYW1lbnQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLmN1cnJlbnRSb3VuZCA9IHJvdW5kO1xuICAgIHRoaXMuc3RhdGUuaXNCb251c1JvdW5kID0gaXNCb251cztcbiAgICB0aGlzLnN0YXRlLnJvdW5kUmVzb2x2ZWQgPSBmYWxzZTtcbiAgICB0aGlzLnN0YXRlLmN1cnJlbnRXb3JkID0gcm91bmQuYmFzZVdvcmQ7XG5cbiAgICBpZiAoaXNCb251cykge1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCd0cm9waHknKTtcbiAgICB9XG5cbiAgICB0aGlzLmh1ZC51cGRhdGVIdWQodGhpcy5zdGF0ZSk7XG4gICAgdGhpcy5odWQucmVuZGVyUm91bmQocm91bmQpO1xuICAgIHRoaXMuc2NlbmUubG9hZFJvdW5kKHJvdW5kLCB0aGlzLnN0YXRlLm11bHRpcGxpZXIpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVTZWxlY3RSaWJib24oY2hvaWNlSW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXRlLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc3RhdGUucm91bmRSZXNvbHZlZCB8fCAhdGhpcy5jdXJyZW50Um91bmQpIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgY2hvaWNlID0gdGhpcy5jdXJyZW50Um91bmQuY2hvaWNlc1tjaG9pY2VJbmRleF07XG4gICAgaWYgKCFjaG9pY2UpIHJldHVybjtcblxuICAgIHRoaXMuc291bmQudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnN0YXRlLmF0dGVtcHRDb3VudCArPSAxO1xuXG4gICAgaWYgKGNob2ljZS5raW5kID09PSAnY29ycmVjdCcpIHtcbiAgICAgIHRoaXMuc3RhdGUucm91bmRSZXNvbHZlZCA9IHRydWU7XG4gICAgICB0aGlzLnN0YXRlLmNvcnJlY3RDb3VudCArPSAxO1xuICAgICAgdGhpcy5zdGF0ZS5zdHJlYWsgKz0gMTtcbiAgICAgIGlmICh0aGlzLnN0YXRlLnN0cmVhayA+IHRoaXMuc3RhdGUuYmVzdFN0cmVhaykge1xuICAgICAgICB0aGlzLnN0YXRlLmJlc3RTdHJlYWsgPSB0aGlzLnN0YXRlLnN0cmVhaztcbiAgICAgIH1cblxuICAgICAgY29uc3QgcHJldk11bHQgPSB0aGlzLnN0YXRlLm11bHRpcGxpZXI7XG4gICAgICB0aGlzLnN0YXRlLm11bHRpcGxpZXIgPVxuICAgICAgICB0aGlzLnN0YXRlLnN0cmVhayA+PSA0ID8gMyA6IHRoaXMuc3RhdGUuc3RyZWFrID49IDIgPyAyIDogMTtcblxuICAgICAgY29uc3QgYmFzZVB0cyA9IHRoaXMuc3RhdGUuaXNCb251c1JvdW5kID8gMjAwIDogMTAwO1xuICAgICAgY29uc3QgZWFybmVkID0gYmFzZVB0cyAqIHRoaXMuc3RhdGUubXVsdGlwbGllcjtcbiAgICAgIHRoaXMuc3RhdGUuc2NvcmUgKz0gZWFybmVkO1xuICAgICAgdGhpcy5zdGF0ZS5wbGF5ZXIgPSB7XG4gICAgICAgIHN0cmVhazogdGhpcy5zdGF0ZS5zdHJlYWssXG4gICAgICAgIG11bHRpcGxpZXI6IHRoaXMuc3RhdGUubXVsdGlwbGllcixcbiAgICAgICAgc2NvcmU6IHRoaXMuc3RhdGUuc2NvcmUsXG4gICAgICB9O1xuXG4gICAgICBsZXQgYm9udXNVbmxvY2tlZE5leHQgPSBmYWxzZTtcbiAgICAgIGlmICh0aGlzLnN0YXRlLmlzQm9udXNSb3VuZCkge1xuICAgICAgICB0aGlzLnN0YXRlLmJvbnVzUm91bmRzQ2xlYXJlZCArPSAxO1xuICAgICAgICB0aGlzLnN0YXRlLnRyb3BoeUNoYXJnZSA9IDA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnN0YXRlLnRyb3BoeUNoYXJnZSArPSAxO1xuICAgICAgICBpZiAodGhpcy5zdGF0ZS50cm9waHlDaGFyZ2UgPj0gVFJPUEhZX1RBUkdFVCkge1xuICAgICAgICAgIHRoaXMuYm9udXNRdWV1ZWQgPSB0cnVlO1xuICAgICAgICAgIGJvbnVzVW5sb2NrZWROZXh0ID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBjb25zdCB0cmlnZ2VyT3dsQmVhbSA9XG4gICAgICAgIHRoaXMuc3RhdGUubXVsdGlwbGllciA+IDEgJiZcbiAgICAgICAgKHRoaXMuc3RhdGUubXVsdGlwbGllciA+IHByZXZNdWx0IHx8IHRoaXMuc3RhdGUuc3RyZWFrICUgMiA9PT0gMCk7XG5cbiAgICAgIHRoaXMuc291bmQucGxheSgnZmFuZmFyZScpO1xuICAgICAgdGhpcy5zb3VuZC5wbGF5KCdjaGVlcicsIHsgdm9sdW1lOiAwLjY1IH0pO1xuICAgICAgaWYgKHRyaWdnZXJPd2xCZWFtKSB7XG4gICAgICAgIHRoaXMuc291bmQucGxheSgnb3dsJywgeyB2b2x1bWU6IDAuODUgfSk7XG4gICAgICB9XG4gICAgICBpZiAoYm9udXNVbmxvY2tlZE5leHQpIHtcbiAgICAgICAgdGhpcy5zb3VuZC5wbGF5KCd0cm9waHknLCB7IHZvbHVtZTogMC44IH0pO1xuICAgICAgfVxuXG4gICAgICBpZiAobmF2aWdhdG9yLnZpYnJhdGUpIHtcbiAgICAgICAgbmF2aWdhdG9yLnZpYnJhdGUoMTgpO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBpc0xhc3RSb3VuZCA9XG4gICAgICAgICFib251c1VubG9ja2VkTmV4dCAmJlxuICAgICAgICAodGhpcy5zdGF0ZS5pc0JvbnVzUm91bmRcbiAgICAgICAgICA/IHRoaXMuc3RhdGUucm91bmRJbmRleCA+PSB0aGlzLnN0YXRlLnRvdGFsUm91bmRzXG4gICAgICAgICAgOiB0aGlzLnN0YXRlLnJvdW5kSW5kZXggKyAxID49IHRoaXMuc3RhdGUudG90YWxSb3VuZHMpO1xuXG4gICAgICB0aGlzLmh1ZC51cGRhdGVIdWQodGhpcy5zdGF0ZSk7XG4gICAgICB0aGlzLmh1ZC5tYXJrQ2hvaWNlUmVzdWx0KGNob2ljZUluZGV4LCBjaG9pY2UsIGlzTGFzdFJvdW5kLCBib251c1VubG9ja2VkTmV4dCk7XG4gICAgICB0aGlzLnNjZW5lLnBsYXlDb3JyZWN0Q2VyZW1vbnkoZWFybmVkLCB0aGlzLnN0YXRlLm11bHRpcGxpZXIsIHRyaWdnZXJPd2xCZWFtKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gSW5jb3JyZWN0IGNob2ljZVxuICAgICAgdGhpcy5zdGF0ZS5zdHJlYWsgPSAwO1xuICAgICAgdGhpcy5zdGF0ZS5tdWx0aXBsaWVyID0gMTtcbiAgICAgIHRoaXMuc3RhdGUucGxheWVyID0ge1xuICAgICAgICBzdHJlYWs6IDAsXG4gICAgICAgIG11bHRpcGxpZXI6IDEsXG4gICAgICAgIHNjb3JlOiB0aGlzLnN0YXRlLnNjb3JlLFxuICAgICAgfTtcblxuICAgICAgaWYgKGNob2ljZS5raW5kID09PSAnZG91YmxlX2NvbXBhcmF0aXZlJykge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXkoJ3doaXN0bGUnLCB7IHZvbHVtZTogMC45IH0pO1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXkoJ2JvaW5nJywgeyB2b2x1bWU6IDAuNjUgfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNvdW5kLnBsYXkoJ2JvaW5nJywgeyB2b2x1bWU6IDAuODUgfSk7XG4gICAgICB9XG5cbiAgICAgIGlmIChuYXZpZ2F0b3IudmlicmF0ZSkge1xuICAgICAgICBuYXZpZ2F0b3IudmlicmF0ZShbMTUsIDQwLCAxNV0pO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmh1ZC51cGRhdGVIdWQodGhpcy5zdGF0ZSk7XG4gICAgICB0aGlzLmh1ZC5tYXJrQ2hvaWNlUmVzdWx0KGNob2ljZUluZGV4LCBjaG9pY2UsIGZhbHNlLCBmYWxzZSk7XG4gICAgICB0aGlzLnNjZW5lLnBsYXlXcm9uZ1JpYmJvbkJvdW5jZShjaG9pY2Uua2luZCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlUm91bmQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhdGUuc2NyZWVuICE9PSAncGxheWluZycgfHwgIXRoaXMuc3RhdGUucm91bmRSZXNvbHZlZCkgcmV0dXJuO1xuICAgIHRoaXMuc291bmQucGxheSgnY2xpY2snKTtcblxuICAgIGlmICh0aGlzLmJvbnVzUXVldWVkKSB7XG4gICAgICB0aGlzLmJvbnVzUXVldWVkID0gZmFsc2U7XG4gICAgICB0aGlzLnN0YXRlLnJvdW5kSW5kZXggKz0gMTtcbiAgICAgIHRoaXMubG9hZEN1cnJlbnRSb3VuZCh0cnVlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMuc3RhdGUuaXNCb251c1JvdW5kKSB7XG4gICAgICB0aGlzLnN0YXRlLnJvdW5kSW5kZXggKz0gMTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zdGF0ZS5yb3VuZEluZGV4ID49IHRoaXMuc3RhdGUudG90YWxSb3VuZHMpIHtcbiAgICAgIHRoaXMuZmluaXNoVG91cm5hbWVudCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmxvYWRDdXJyZW50Um91bmQoZmFsc2UpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZmluaXNoVG91cm5hbWVudCgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRlLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgdGhpcy5zb3VuZC5wbGF5KCdmYW5mYXJlJyk7XG4gICAgdGhpcy5zb3VuZC5wbGF5KCd0cm9waHknKTtcbiAgICB0aGlzLmh1ZC5zaG93U3VtbWFyeSh0aGlzLnN0YXRlKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEtleWJvYXJkQW5kR2FtZXBhZCgpOiB2b2lkIHtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAoZS5rZXkgPT09ICdtJyB8fCBlLmtleSA9PT0gJ00nKSB7XG4gICAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5zb3VuZC50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMuaHVkLnNldE11dGVkKG11dGVkKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdGFydFRvdXJuYW1lbnQoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gPT09ICdnYW1lb3ZlcicgJiYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdGFydFRvdXJuYW1lbnQoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICBpZiAodGhpcy5zdGF0ZS5yb3VuZFJlc29sdmVkICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLmFkdmFuY2VSb3VuZCgpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBkaWdpdCA9IE51bWJlcihlLmtleSk7XG4gICAgICAgIGlmIChkaWdpdCA+PSAxICYmIGRpZ2l0IDw9IDQpIHtcbiAgICAgICAgICB0aGlzLmhhbmRsZVNlbGVjdFJpYmJvbihkaWdpdCAtIDEpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBIYXJkd2FyZSBnYW1lcGFkIHBvbGxpbmcgKEEvQi9YL1kgbWFwIHRvIGNob2ljZXMgMS00LCBTdGFydC9BIGFkdmFuY2VzKVxuICAgIGNvbnN0IHBvbGxHYW1lcGFkID0gKCkgPT4ge1xuICAgICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpIDogW107XG4gICAgICBjb25zdCBwYWQgPSBwYWRzPy5bMF07XG4gICAgICBpZiAocGFkKSB7XG4gICAgICAgIGNvbnN0IHByZXNzZWQgPSBwYWQuYnV0dG9ucy5tYXAoKGIpID0+IGIucHJlc3NlZCk7XG4gICAgICAgIGNvbnN0IGp1c3RQcmVzc2VkID0gKGlkeDogbnVtYmVyKSA9PlxuICAgICAgICAgIEJvb2xlYW4ocHJlc3NlZFtpZHhdICYmICF0aGlzLmxhc3RHYW1lcGFkQnV0dG9uc1tpZHhdKTtcblxuICAgICAgICBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGp1c3RQcmVzc2VkKDApIHx8IGp1c3RQcmVzc2VkKDkpKSkge1xuICAgICAgICAgIHRoaXMuc3RhcnRUb3VybmFtZW50KCk7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gPT09ICdnYW1lb3ZlcicgJiYgKGp1c3RQcmVzc2VkKDApIHx8IGp1c3RQcmVzc2VkKDkpKSkge1xuICAgICAgICAgIHRoaXMuc3RhcnRUb3VybmFtZW50KCk7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5zdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICAgIGlmICh0aGlzLnN0YXRlLnJvdW5kUmVzb2x2ZWQgJiYganVzdFByZXNzZWQoMCkpIHtcbiAgICAgICAgICAgIHRoaXMuYWR2YW5jZVJvdW5kKCk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICAgICAgICAgIGlmIChqdXN0UHJlc3NlZChpKSkge1xuICAgICAgICAgICAgICAgIHRoaXMuaGFuZGxlU2VsZWN0UmliYm9uKGkpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIHRoaXMubGFzdEdhbWVwYWRCdXR0b25zID0gcHJlc3NlZDtcbiAgICAgIH1cbiAgICAgIHJlcXVlc3RBbmltYXRpb25GcmFtZShwb2xsR2FtZXBhZCk7XG4gICAgfTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUocG9sbEdhbWVwYWQpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlcldpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuc3RhdGU7XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnNjZW5lPy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZSgpIHtcbiAgICAgICAgc2VsZi5waGFzZXJHYW1lPy5zY2VuZS5wYXVzZSgnR2FtZVNjZW5lJyk7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCkge1xuICAgICAgICBzZWxmLnBoYXNlckdhbWU/LnNjZW5lLnJlc3VtZSgnR2FtZVNjZW5lJyk7XG4gICAgICB9LFxuICAgICAgYXdhcmRSaWJib24oY2hvaWNlSW5kZXg6IG51bWJlcikge1xuICAgICAgICBzZWxmLmhhbmRsZVNlbGVjdFJpYmJvbihjaG9pY2VJbmRleCk7XG4gICAgICB9LFxuICAgICAgbmV4dFJvdW5kKCkge1xuICAgICAgICBzZWxmLmFkdmFuY2VSb3VuZCgpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG5cbmNvbnN0IGFwcCA9IG5ldyBSaWJib25Qb2RpdW1BcHAoKTtcbnZvaWQgYXBwLmJvb3QoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ3doaXN0bGUnXG4gIHwgJ2JvaW5nJ1xuICB8ICdmYW5mYXJlJ1xuICB8ICdjaGVlcidcbiAgfCAnb3dsJ1xuICB8ICdjbGljaydcbiAgfCAndHJvcGh5JztcblxuZXhwb3J0IGNsYXNzIFNvdW5kQ29udHJvbGxlciB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC44MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAncnBjX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNTUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLmF1ZGlvLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9vbHltcGljcy5tcDMnLFxuICAgICAgd2hpc3RsZTogJ2Fzc2V0cy9hdWRpby9zZnhfd2hpc3RsZS53YXYnLFxuICAgICAgYm9pbmc6ICdhc3NldHMvYXVkaW8vc2Z4X2JvaW5nLndhdicsXG4gICAgICBmYW5mYXJlOiAnYXNzZXRzL2F1ZGlvL3NmeF9mYW5mYXJlLndhdicsXG4gICAgICBjaGVlcjogJ2Fzc2V0cy9hdWRpby9zZnhfY2hlZXIud2F2JyxcbiAgICAgIG93bDogJ2Fzc2V0cy9hdWRpby9zZnhfb3dsX2hvb3Qud2F2JyxcbiAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICAgICAgdHJvcGh5OiAnYXNzZXRzL2F1ZGlvL3NmeF90cm9waHkud2F2JyxcbiAgICB9KTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdm9pZCB0aGlzLnByZWxvYWQoKS50aGVuKCgpID0+IHtcbiAgICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNDAwIH0pO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcGxheShrZXk6IFNmeEtleSwgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyByYXRlPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChrZXksIG9wdHMpO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLmRpc3Bvc2UoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQXRobGV0ZUlkLCBSb3VuZFNwZWMgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBBVEhMRVRFX05BTUVTOiBSZWNvcmQ8QXRobGV0ZUlkLCBzdHJpbmc+ID0ge1xuICBjaGVldGFoOiAnRGFzaCB0aGUgQ2hlZXRhaCcsXG4gIGZyb2c6ICdIb3BwZXIgdGhlIEZyb2cnLFxuICBiZWFyOiAnQmFybmFieSB0aGUgQmVhcicsXG4gIHBlYWNvY2s6ICdQbHVtZSB0aGUgUGVhY29jaycsXG59O1xuXG5jb25zdCBSRUdVTEFSX1JPVU5EUzogUm91bmRTcGVjW10gPSBbXG4gIHtcbiAgICBpZDogJ2Zhc3QtMicsXG4gICAgYmFzZVdvcmQ6ICdmYXN0JyxcbiAgICBwYXJ0T2ZTcGVlY2g6ICdhZGplY3RpdmUnLFxuICAgIHN5bGxhYmxlczogMSxcbiAgICBzeWxsYWJsZURpc3BsYXk6ICdmYXN0JyxcbiAgICBncm91cFNpemU6IDIsXG4gICAgYXRobGV0ZXM6IFsnY2hlZXRhaCcsICdmcm9nJ10sXG4gICAgd2lubmVyTmFtZTogJ0Rhc2ggdGhlIENoZWV0YWgnLFxuICAgIHNlbnRlbmNlQmVmb3JlOiAnSW4gdGhlIDItcmFjZXIgc3ByaW50LCBEYXNoIHRoZSBDaGVldGFoIHdhcycsXG4gICAgc2VudGVuY2VBZnRlcjogJ3RoYW4gSG9wcGVyIHRoZSBGcm9nIScsXG4gICAgcnVsZVN1bW1hcnk6ICcxIHN5bGxhYmxlICsgMiBhdGhsZXRlcyA9IGFkZCAtZXIgKFwiZmFzdGVyXCIpLicsXG4gICAgY2hvaWNlczogW1xuICAgICAgeyBpZDogJ2MxJywgbGFiZWw6ICdmYXN0ZXInLCBraW5kOiAnY29ycmVjdCcsIGV4cGxhbmF0aW9uOiAnMS1zeWxsYWJsZSB3b3JkIGNvbXBhcmluZyAyIGF0aGxldGVzIHRha2VzIC1lci4nIH0sXG4gICAgICB7IGlkOiAnYzInLCBsYWJlbDogJ21vcmUgZmFzdGVyJywga2luZDogJ2RvdWJsZV9jb21wYXJhdGl2ZScsIGV4cGxhbmF0aW9uOiAnRG91YmxlIENvbXBhcmF0aXZlIEZvdWwhIFVzZSAtZXIgT1IgXCJtb3JlXCIgXHUyMDE0IG5ldmVyIGJvdGggdG9nZXRoZXIhJyB9LFxuICAgICAgeyBpZDogJ2MzJywgbGFiZWw6ICdmYXN0ZXN0Jywga2luZDogJ3dyb25nX2dyb3VwX3NpemUnLCBleHBsYW5hdGlvbjogJ0NvdW50IHRoZSBwb2RpdW0hIE9ubHkgMiBhdGhsZXRlcyBjb21wZXRlLCBzbyB1c2UgY29tcGFyYXRpdmUgKC1lciksIG5vdCBzdXBlcmxhdGl2ZSAoLWVzdCkuJyB9LFxuICAgICAgeyBpZDogJ2M0JywgbGFiZWw6ICdtb3JlIGZhc3QnLCBraW5kOiAnd3JvbmdfZm9ybScsIGV4cGxhbmF0aW9uOiAnXCJGYXN0XCIgaGFzIG9ubHkgMSBzeWxsYWJsZSwgc28gYWRkIC1lciAoXCJmYXN0ZXJcIikgaW5zdGVhZCBvZiBcIm1vcmVcIi4nIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAndGFsbC0zJyxcbiAgICBiYXNlV29yZDogJ3RhbGwnLFxuICAgIHBhcnRPZlNwZWVjaDogJ2FkamVjdGl2ZScsXG4gICAgc3lsbGFibGVzOiAxLFxuICAgIHN5bGxhYmxlRGlzcGxheTogJ3RhbGwnLFxuICAgIGdyb3VwU2l6ZTogMyxcbiAgICBhdGhsZXRlczogWydiZWFyJywgJ2NoZWV0YWgnLCAnZnJvZyddLFxuICAgIHdpbm5lck5hbWU6ICdCYXJuYWJ5IHRoZSBCZWFyJyxcbiAgICBzZW50ZW5jZUJlZm9yZTogJ0Ftb25nIGFsbCB0aHJlZSBjb250ZW5kZXJzLCBCYXJuYWJ5IHRoZSBCZWFyIHN0b29kIHRoZScsXG4gICAgc2VudGVuY2VBZnRlcjogJ29uIHRoZSBwb2RpdW0hJyxcbiAgICBydWxlU3VtbWFyeTogJzEgc3lsbGFibGUgKyAzIGF0aGxldGVzID0gYWRkIC1lc3QgKFwidGFsbGVzdFwiKS4nLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHsgaWQ6ICdjMScsIGxhYmVsOiAndGFsbGVzdCcsIGtpbmQ6ICdjb3JyZWN0JywgZXhwbGFuYXRpb246ICcxLXN5bGxhYmxlIHdvcmQgY29tcGFyaW5nIDMgYXRobGV0ZXMgdGFrZXMgLWVzdC4nIH0sXG4gICAgICB7IGlkOiAnYzInLCBsYWJlbDogJ21vc3QgdGFsbGVzdCcsIGtpbmQ6ICdkb3VibGVfY29tcGFyYXRpdmUnLCBleHBsYW5hdGlvbjogJ0RvdWJsZSBTdXBlcmxhdGl2ZSBGb3VsISBVc2UgLWVzdCBPUiBcIm1vc3RcIiBcdTIwMTQgbmV2ZXIgYm90aCB0b2dldGhlciEnIH0sXG4gICAgICB7IGlkOiAnYzMnLCBsYWJlbDogJ3RhbGxlcicsIGtpbmQ6ICd3cm9uZ19ncm91cF9zaXplJywgZXhwbGFuYXRpb246ICdDb3VudCB0aGUgcG9kaXVtISAzIGF0aGxldGVzIGNvbXBldGUsIHNvIHVzZSBzdXBlcmxhdGl2ZSAoLWVzdCksIG5vdCBjb21wYXJhdGl2ZSAoLWVyKS4nIH0sXG4gICAgICB7IGlkOiAnYzQnLCBsYWJlbDogJ21vc3QgdGFsbCcsIGtpbmQ6ICd3cm9uZ19mb3JtJywgZXhwbGFuYXRpb246ICdcIlRhbGxcIiBpcyBhIHNob3J0IDEtc3lsbGFibGUgd29yZCwgc28gYWRkIC1lc3QgKFwidGFsbGVzdFwiKS4nIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnY29sb3JmdWwtMycsXG4gICAgYmFzZVdvcmQ6ICdjb2xvcmZ1bCcsXG4gICAgcGFydE9mU3BlZWNoOiAnYWRqZWN0aXZlJyxcbiAgICBzeWxsYWJsZXM6IDMsXG4gICAgc3lsbGFibGVEaXNwbGF5OiAnY29sIFx1MDBCNyBvciBcdTAwQjcgZnVsJyxcbiAgICBncm91cFNpemU6IDMsXG4gICAgYXRobGV0ZXM6IFsncGVhY29jaycsICdmcm9nJywgJ2NoZWV0YWgnXSxcbiAgICB3aW5uZXJOYW1lOiAnUGx1bWUgdGhlIFBlYWNvY2snLFxuICAgIHNlbnRlbmNlQmVmb3JlOiAnT2YgdGhlIHRocmVlIGZpbmFsaXN0cywgUGx1bWUgdGhlIFBlYWNvY2sgd2FzIHRoZScsXG4gICAgc2VudGVuY2VBZnRlcjogJ3BlcmZvcm1lciBpbiB0aGUgc3RhZGl1bSEnLFxuICAgIHJ1bGVTdW1tYXJ5OiAnMyBzeWxsYWJsZXMgKyAzIGF0aGxldGVzID0gdXNlIFwibW9zdFwiIChcIm1vc3QgY29sb3JmdWxcIikuJyxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7IGlkOiAnYzEnLCBsYWJlbDogJ21vc3QgY29sb3JmdWwnLCBraW5kOiAnY29ycmVjdCcsIGV4cGxhbmF0aW9uOiAnMy1zeWxsYWJsZSB3b3JkIGNvbXBhcmluZyAzIGF0aGxldGVzIHVzZXMgXCJtb3N0XCIuJyB9LFxuICAgICAgeyBpZDogJ2MyJywgbGFiZWw6ICdtb3N0IGNvbG9yZnVsbGVzdCcsIGtpbmQ6ICdkb3VibGVfY29tcGFyYXRpdmUnLCBleHBsYW5hdGlvbjogJ0RvdWJsZSBTdXBlcmxhdGl2ZSBGb3VsISBOZXZlciBzdGFjayBcIm1vc3RcIiBhbmQgXCItZXN0XCIgb24gdGhlIHNhbWUgd29yZCEnIH0sXG4gICAgICB7IGlkOiAnYzMnLCBsYWJlbDogJ21vcmUgY29sb3JmdWwnLCBraW5kOiAnd3JvbmdfZ3JvdXBfc2l6ZScsIGV4cGxhbmF0aW9uOiAnMyBhdGhsZXRlcyBhcmUgb24gdGhlIHBvZGl1bSEgVXNlIFwibW9zdFwiIGZvciAzKyBjb250ZW5kZXJzLCBub3QgXCJtb3JlXCIuJyB9LFxuICAgICAgeyBpZDogJ2M0JywgbGFiZWw6ICdjb2xvcmZ1bGxlc3QnLCBraW5kOiAnd3JvbmdfZm9ybScsIGV4cGxhbmF0aW9uOiAnTG9uZyAzLXN5bGxhYmxlIGFkamVjdGl2ZXMgdXNlIFwibW9zdFwiLCBub3QgXCItZXN0XCIuJyB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2dvb2QtMicsXG4gICAgYmFzZVdvcmQ6ICdnb29kJyxcbiAgICBwYXJ0T2ZTcGVlY2g6ICdhZGplY3RpdmUnLFxuICAgIHN5bGxhYmxlczogMSxcbiAgICBzeWxsYWJsZURpc3BsYXk6ICdnb29kJyxcbiAgICBpc0lycmVndWxhcjogdHJ1ZSxcbiAgICBncm91cFNpemU6IDIsXG4gICAgYXRobGV0ZXM6IFsnZnJvZycsICdiZWFyJ10sXG4gICAgd2lubmVyTmFtZTogJ0hvcHBlciB0aGUgRnJvZycsXG4gICAgc2VudGVuY2VCZWZvcmU6ICdIb3BwZXIgdGhlIEZyb2cgbGFuZGVkIGEnLFxuICAgIHNlbnRlbmNlQWZ0ZXI6ICdiYWNrZmxpcCB0aGFuIEJhcm5hYnkgdGhlIEJlYXIhJyxcbiAgICBydWxlU3VtbWFyeTogJ0lycmVndWxhciEgXCJHb29kXCIgYmVjb21lcyBcImJldHRlclwiIGZvciAyIGF0aGxldGVzLicsXG4gICAgY2hvaWNlczogW1xuICAgICAgeyBpZDogJ2MxJywgbGFiZWw6ICdiZXR0ZXInLCBraW5kOiAnY29ycmVjdCcsIGV4cGxhbmF0aW9uOiAnXCJHb29kXCIgaXMgaXJyZWd1bGFyOiB1c2UgXCJiZXR0ZXJcIiB3aGVuIGNvbXBhcmluZyAyIScgfSxcbiAgICAgIHsgaWQ6ICdjMicsIGxhYmVsOiAnbW9yZSBiZXR0ZXInLCBraW5kOiAnZG91YmxlX2NvbXBhcmF0aXZlJywgZXhwbGFuYXRpb246ICdEb3VibGUgQ29tcGFyYXRpdmUgRm91bCEgXCJCZXR0ZXJcIiBpcyBhbHJlYWR5IGNvbXBhcmF0aXZlIFx1MjAxNCBuZXZlciBhZGQgXCJtb3JlXCIhJyB9LFxuICAgICAgeyBpZDogJ2MzJywgbGFiZWw6ICdiZXN0Jywga2luZDogJ3dyb25nX2dyb3VwX3NpemUnLCBleHBsYW5hdGlvbjogJ09ubHkgMiBhdGhsZXRlcyBhcmUgY29tcGV0aW5nISBTYXZlIFwiYmVzdFwiIGZvciAzIG9yIG1vcmUuJyB9LFxuICAgICAgeyBpZDogJ2M0JywgbGFiZWw6ICdnb29kZXInLCBraW5kOiAnd3JvbmdfZm9ybScsIGV4cGxhbmF0aW9uOiAnXCJHb29kXCIgaXMgaXJyZWd1bGFyISBJdCBjaGFuZ2VzIHRvIFwiYmV0dGVyXCIsIG5ldmVyIFwiZ29vZGVyXCIuJyB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NhcmVmdWxseS0yJyxcbiAgICBiYXNlV29yZDogJ2NhcmVmdWxseScsXG4gICAgcGFydE9mU3BlZWNoOiAnYWR2ZXJiJyxcbiAgICBzeWxsYWJsZXM6IDMsXG4gICAgc3lsbGFibGVEaXNwbGF5OiAnY2FyZSBcdTAwQjcgZnVsIFx1MDBCNyBseScsXG4gICAgZ3JvdXBTaXplOiAyLFxuICAgIGF0aGxldGVzOiBbJ3BlYWNvY2snLCAnYmVhciddLFxuICAgIHdpbm5lck5hbWU6ICdQbHVtZSB0aGUgUGVhY29jaycsXG4gICAgc2VudGVuY2VCZWZvcmU6ICdPbiB0aGUgYmFsYW5jZSBiZWFtLCBQbHVtZSBzdGVwcGVkJyxcbiAgICBzZW50ZW5jZUFmdGVyOiAndGhhbiBCYXJuYWJ5IScsXG4gICAgcnVsZVN1bW1hcnk6ICctbHkgYWR2ZXJicyArIDIgYXRobGV0ZXMgPSB1c2UgXCJtb3JlXCIgKFwibW9yZSBjYXJlZnVsbHlcIikuJyxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7IGlkOiAnYzEnLCBsYWJlbDogJ21vcmUgY2FyZWZ1bGx5Jywga2luZDogJ2NvcnJlY3QnLCBleHBsYW5hdGlvbjogJ0FkdmVyYnMgZW5kaW5nIGluIC1seSB1c2UgXCJtb3JlXCIgZm9yIDIgY29udGVuZGVycyEnIH0sXG4gICAgICB7IGlkOiAnYzInLCBsYWJlbDogJ21vcmUgY2FyZWZ1bGxpZXInLCBraW5kOiAnZG91YmxlX2NvbXBhcmF0aXZlJywgZXhwbGFuYXRpb246ICdEb3VibGUgQ29tcGFyYXRpdmUgRm91bCEgTmV2ZXIgY29tYmluZSBcIm1vcmVcIiB3aXRoIGFuIFwiLWVyXCIgZW5kaW5nIScgfSxcbiAgICAgIHsgaWQ6ICdjMycsIGxhYmVsOiAnbW9zdCBjYXJlZnVsbHknLCBraW5kOiAnd3JvbmdfZ3JvdXBfc2l6ZScsIGV4cGxhbmF0aW9uOiAnT25seSAyIGF0aGxldGVzIGFyZSBiZWluZyBjb21wYXJlZCEgVXNlIFwibW9yZVwiLCBub3QgXCJtb3N0XCIuJyB9LFxuICAgICAgeyBpZDogJ2M0JywgbGFiZWw6ICdjYXJlZnVsbGllcicsIGtpbmQ6ICd3cm9uZ19mb3JtJywgZXhwbGFuYXRpb246ICdBZHZlcmJzIGVuZGluZyBpbiAtbHkgdGFrZSBcIm1vcmVcIiwgbm90IFwiLWVyXCIuJyB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2hhcHB5LTMnLFxuICAgIGJhc2VXb3JkOiAnaGFwcHknLFxuICAgIHBhcnRPZlNwZWVjaDogJ2FkamVjdGl2ZScsXG4gICAgc3lsbGFibGVzOiAyLFxuICAgIHN5bGxhYmxlRGlzcGxheTogJ2hhcCBcdTAwQjcgcHknLFxuICAgIGdyb3VwU2l6ZTogMyxcbiAgICBhdGhsZXRlczogWydmcm9nJywgJ3BlYWNvY2snLCAnY2hlZXRhaCddLFxuICAgIHdpbm5lck5hbWU6ICdIb3BwZXIgdGhlIEZyb2cnLFxuICAgIHNlbnRlbmNlQmVmb3JlOiAnQWZ0ZXIgd2lubmluZyBnb2xkLCBIb3BwZXIgbG9va2VkIHRoZScsXG4gICAgc2VudGVuY2VBZnRlcjogJ29mIGFsbCB0aHJlZSBhdGhsZXRlcyEnLFxuICAgIHJ1bGVTdW1tYXJ5OiAnMiBzeWxsYWJsZXMgZW5kaW5nIGluIC15ICsgMyBhdGhsZXRlcyA9IGNoYW5nZSB5IHRvIC1pZXN0IChcImhhcHBpZXN0XCIpLicsXG4gICAgY2hvaWNlczogW1xuICAgICAgeyBpZDogJ2MxJywgbGFiZWw6ICdoYXBwaWVzdCcsIGtpbmQ6ICdjb3JyZWN0JywgZXhwbGFuYXRpb246ICcyLXN5bGxhYmxlIHdvcmRzIGVuZGluZyBpbiAteSBjaGFuZ2UgeSB0byBpIGFuZCBhZGQgLWVzdCEnIH0sXG4gICAgICB7IGlkOiAnYzInLCBsYWJlbDogJ21vc3QgaGFwcGllc3QnLCBraW5kOiAnZG91YmxlX2NvbXBhcmF0aXZlJywgZXhwbGFuYXRpb246ICdEb3VibGUgU3VwZXJsYXRpdmUgRm91bCEgTmV2ZXIgdXNlIFwibW9zdFwiIHRvZ2V0aGVyIHdpdGggXCItaWVzdFwiIScgfSxcbiAgICAgIHsgaWQ6ICdjMycsIGxhYmVsOiAnaGFwcGllcicsIGtpbmQ6ICd3cm9uZ19ncm91cF9zaXplJywgZXhwbGFuYXRpb246ICczIGF0aGxldGVzIGFyZSBvbiB0aGUgcG9kaXVtISBVc2Ugc3VwZXJsYXRpdmUgXCJoYXBwaWVzdFwiLCBub3QgXCJoYXBwaWVyXCIuJyB9LFxuICAgICAgeyBpZDogJ2M0JywgbGFiZWw6ICdtb3N0IGhhcHB5Jywga2luZDogJ3dyb25nX2Zvcm0nLCBleHBsYW5hdGlvbjogJzItc3lsbGFibGUgLXkgYWRqZWN0aXZlcyBsaWtlIFwiaGFwcHlcIiBwcmVmZXIgXCItaWVzdFwiIChcImhhcHBpZXN0XCIpLicgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzdHJvbmctMicsXG4gICAgYmFzZVdvcmQ6ICdzdHJvbmcnLFxuICAgIHBhcnRPZlNwZWVjaDogJ2FkamVjdGl2ZScsXG4gICAgc3lsbGFibGVzOiAxLFxuICAgIHN5bGxhYmxlRGlzcGxheTogJ3N0cm9uZycsXG4gICAgZ3JvdXBTaXplOiAyLFxuICAgIGF0aGxldGVzOiBbJ2JlYXInLCAncGVhY29jayddLFxuICAgIHdpbm5lck5hbWU6ICdCYXJuYWJ5IHRoZSBCZWFyJyxcbiAgICBzZW50ZW5jZUJlZm9yZTogJ0luIHRoZSB0dWctb2Ytd2FyIGR1ZWwsIEJhcm5hYnkgcHJvdmVkJyxcbiAgICBzZW50ZW5jZUFmdGVyOiAndGhhbiBQbHVtZSEnLFxuICAgIHJ1bGVTdW1tYXJ5OiAnMSBzeWxsYWJsZSArIDIgYXRobGV0ZXMgPSBhZGQgLWVyIChcInN0cm9uZ2VyXCIpLicsXG4gICAgY2hvaWNlczogW1xuICAgICAgeyBpZDogJ2MxJywgbGFiZWw6ICdzdHJvbmdlcicsIGtpbmQ6ICdjb3JyZWN0JywgZXhwbGFuYXRpb246ICcxLXN5bGxhYmxlIHdvcmQgY29tcGFyaW5nIDIgYXRobGV0ZXMgYWRkcyAtZXIuJyB9LFxuICAgICAgeyBpZDogJ2MyJywgbGFiZWw6ICdtb3JlIHN0cm9uZ2VyJywga2luZDogJ2RvdWJsZV9jb21wYXJhdGl2ZScsIGV4cGxhbmF0aW9uOiAnRG91YmxlIENvbXBhcmF0aXZlIEZvdWwhIFBpY2sgLWVyIE9SIFwibW9yZVwiIFx1MjAxNCBuZXZlciBib3RoIScgfSxcbiAgICAgIHsgaWQ6ICdjMycsIGxhYmVsOiAnc3Ryb25nZXN0Jywga2luZDogJ3dyb25nX2dyb3VwX3NpemUnLCBleHBsYW5hdGlvbjogJ09ubHkgMiBhdGhsZXRlcyBhcmUgaW4gdGhpcyBkdWVsISBVc2UgY29tcGFyYXRpdmUgXCJzdHJvbmdlclwiLicgfSxcbiAgICAgIHsgaWQ6ICdjNCcsIGxhYmVsOiAnbW9yZSBzdHJvbmcnLCBraW5kOiAnd3JvbmdfZm9ybScsIGV4cGxhbmF0aW9uOiAnXCJTdHJvbmdcIiBoYXMgMSBzeWxsYWJsZSwgc28gYWRkIC1lciAoXCJzdHJvbmdlclwiKSBpbnN0ZWFkIG9mIFwibW9yZVwiLicgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzbW9vdGhseS0zJyxcbiAgICBiYXNlV29yZDogJ3Ntb290aGx5JyxcbiAgICBwYXJ0T2ZTcGVlY2g6ICdhZHZlcmInLFxuICAgIHN5bGxhYmxlczogMixcbiAgICBzeWxsYWJsZURpc3BsYXk6ICdzbW9vdGggXHUwMEI3IGx5JyxcbiAgICBncm91cFNpemU6IDMsXG4gICAgYXRobGV0ZXM6IFsnY2hlZXRhaCcsICdwZWFjb2NrJywgJ2JlYXInXSxcbiAgICB3aW5uZXJOYW1lOiAnRGFzaCB0aGUgQ2hlZXRhaCcsXG4gICAgc2VudGVuY2VCZWZvcmU6ICdPdXQgb2YgYWxsIHRocmVlIHNwcmludGVycywgRGFzaCBnbGlkZWQnLFxuICAgIHNlbnRlbmNlQWZ0ZXI6ICdhY3Jvc3MgdGhlIHRyYWNrIScsXG4gICAgcnVsZVN1bW1hcnk6ICctbHkgYWR2ZXJicyArIDMgYXRobGV0ZXMgPSB1c2UgXCJtb3N0XCIgKFwibW9zdCBzbW9vdGhseVwiKS4nLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHsgaWQ6ICdjMScsIGxhYmVsOiAnbW9zdCBzbW9vdGhseScsIGtpbmQ6ICdjb3JyZWN0JywgZXhwbGFuYXRpb246ICctbHkgYWR2ZXJicyBjb21wYXJpbmcgMysgYXRobGV0ZXMgdXNlIFwibW9zdFwiIScgfSxcbiAgICAgIHsgaWQ6ICdjMicsIGxhYmVsOiAnbW9zdCBzbW9vdGhsaWVzdCcsIGtpbmQ6ICdkb3VibGVfY29tcGFyYXRpdmUnLCBleHBsYW5hdGlvbjogJ0RvdWJsZSBTdXBlcmxhdGl2ZSBGb3VsISBOZXZlciBwYWlyIFwibW9zdFwiIHdpdGggXCItZXN0XCIhJyB9LFxuICAgICAgeyBpZDogJ2MzJywgbGFiZWw6ICdtb3JlIHNtb290aGx5Jywga2luZDogJ3dyb25nX2dyb3VwX3NpemUnLCBleHBsYW5hdGlvbjogJ1RoZXJlIGFyZSAzIGF0aGxldGVzISBVc2Ugc3VwZXJsYXRpdmUgXCJtb3N0IHNtb290aGx5XCIuJyB9LFxuICAgICAgeyBpZDogJ2M0JywgbGFiZWw6ICdzbW9vdGhsaWVzdCcsIGtpbmQ6ICd3cm9uZ19mb3JtJywgZXhwbGFuYXRpb246ICdBZHZlcmJzIGVuZGluZyBpbiAtbHkgdXNlIFwibW9zdFwiLCBuZXZlciBcIi1lc3RcIi4nIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZ3JhY2VmdWwtMicsXG4gICAgYmFzZVdvcmQ6ICdncmFjZWZ1bCcsXG4gICAgcGFydE9mU3BlZWNoOiAnYWRqZWN0aXZlJyxcbiAgICBzeWxsYWJsZXM6IDIsXG4gICAgc3lsbGFibGVEaXNwbGF5OiAnZ3JhY2UgXHUwMEI3IGZ1bCcsXG4gICAgZ3JvdXBTaXplOiAyLFxuICAgIGF0aGxldGVzOiBbJ3BlYWNvY2snLCAnZnJvZyddLFxuICAgIHdpbm5lck5hbWU6ICdQbHVtZSB0aGUgUGVhY29jaycsXG4gICAgc2VudGVuY2VCZWZvcmU6ICdQbHVtZSB0aGUgUGVhY29jayBtYWRlIGEnLFxuICAgIHNlbnRlbmNlQWZ0ZXI6ICdsZWFwIHRoYW4gSG9wcGVyIHRoZSBGcm9nIScsXG4gICAgcnVsZVN1bW1hcnk6ICcyLXN5bGxhYmxlIC1mdWwgYWRqZWN0aXZlICsgMiBhdGhsZXRlcyA9IHVzZSBcIm1vcmVcIiAoXCJtb3JlIGdyYWNlZnVsXCIpLicsXG4gICAgY2hvaWNlczogW1xuICAgICAgeyBpZDogJ2MxJywgbGFiZWw6ICdtb3JlIGdyYWNlZnVsJywga2luZDogJ2NvcnJlY3QnLCBleHBsYW5hdGlvbjogJ0FkamVjdGl2ZXMgZW5kaW5nIGluIC1mdWwgdXNlIFwibW9yZVwiIGZvciAyIGNvbnRlbmRlcnMhJyB9LFxuICAgICAgeyBpZDogJ2MyJywgbGFiZWw6ICdtb3JlIGdyYWNlZnVsbGVyJywga2luZDogJ2RvdWJsZV9jb21wYXJhdGl2ZScsIGV4cGxhbmF0aW9uOiAnRG91YmxlIENvbXBhcmF0aXZlIEZvdWwhIE5ldmVyIGNvbWJpbmUgXCJtb3JlXCIgYW5kIFwiLWVyXCIhJyB9LFxuICAgICAgeyBpZDogJ2MzJywgbGFiZWw6ICdtb3N0IGdyYWNlZnVsJywga2luZDogJ3dyb25nX2dyb3VwX3NpemUnLCBleHBsYW5hdGlvbjogJ09ubHkgMiBjb250ZW5kZXJzIGFyZSBjb21wYXJlZCEgVXNlIFwibW9yZSBncmFjZWZ1bFwiLicgfSxcbiAgICAgIHsgaWQ6ICdjNCcsIGxhYmVsOiAnZ3JhY2VmdWxsZXInLCBraW5kOiAnd3JvbmdfZm9ybScsIGV4cGxhbmF0aW9uOiAnQWRqZWN0aXZlcyBlbmRpbmcgaW4gLWZ1bCB0YWtlIFwibW9yZVwiLCBub3QgXCItZXJcIi4nIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnaGlnaC0zJyxcbiAgICBiYXNlV29yZDogJ2hpZ2gnLFxuICAgIHBhcnRPZlNwZWVjaDogJ2FkdmVyYicsXG4gICAgc3lsbGFibGVzOiAxLFxuICAgIHN5bGxhYmxlRGlzcGxheTogJ2hpZ2gnLFxuICAgIGdyb3VwU2l6ZTogMyxcbiAgICBhdGhsZXRlczogWydmcm9nJywgJ2NoZWV0YWgnLCAnYmVhciddLFxuICAgIHdpbm5lck5hbWU6ICdIb3BwZXIgdGhlIEZyb2cnLFxuICAgIHNlbnRlbmNlQmVmb3JlOiAnSW4gdGhlIHRyaXBsZSBqdW1wIGZpbmFsZSwgSG9wcGVyIHZhdWx0ZWQgdGhlJyxcbiAgICBzZW50ZW5jZUFmdGVyOiAnb2YgYWxsIHRocmVlIGp1bXBlcnMhJyxcbiAgICBydWxlU3VtbWFyeTogJzEtc3lsbGFibGUgYWR2ZXJiICsgMyBhdGhsZXRlcyA9IGFkZCAtZXN0IChcImhpZ2hlc3RcIikuJyxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7IGlkOiAnYzEnLCBsYWJlbDogJ2hpZ2hlc3QnLCBraW5kOiAnY29ycmVjdCcsIGV4cGxhbmF0aW9uOiAnMS1zeWxsYWJsZSB3b3JkIGNvbXBhcmluZyAzIGF0aGxldGVzIHRha2VzIC1lc3QhJyB9LFxuICAgICAgeyBpZDogJ2MyJywgbGFiZWw6ICdtb3N0IGhpZ2hlc3QnLCBraW5kOiAnZG91YmxlX2NvbXBhcmF0aXZlJywgZXhwbGFuYXRpb246ICdEb3VibGUgU3VwZXJsYXRpdmUgRm91bCEgVXNlIC1lc3QgT1IgXCJtb3N0XCIgXHUyMDE0IG5ldmVyIGJvdGghJyB9LFxuICAgICAgeyBpZDogJ2MzJywgbGFiZWw6ICdoaWdoZXInLCBraW5kOiAnd3JvbmdfZ3JvdXBfc2l6ZScsIGV4cGxhbmF0aW9uOiAnMyBqdW1wZXJzIGFyZSBvbiB0aGUgcG9kaXVtISBVc2Ugc3VwZXJsYXRpdmUgXCJoaWdoZXN0XCIuJyB9LFxuICAgICAgeyBpZDogJ2M0JywgbGFiZWw6ICdtb3N0IGhpZ2gnLCBraW5kOiAnd3JvbmdfZm9ybScsIGV4cGxhbmF0aW9uOiAnU2hvcnQgMS1zeWxsYWJsZSB3b3JkcyB0YWtlIC1lc3QgKFwiaGlnaGVzdFwiKSwgbm90IFwibW9zdFwiLicgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdzcGVlZHktMicsXG4gICAgYmFzZVdvcmQ6ICdzcGVlZHknLFxuICAgIHBhcnRPZlNwZWVjaDogJ2FkamVjdGl2ZScsXG4gICAgc3lsbGFibGVzOiAyLFxuICAgIHN5bGxhYmxlRGlzcGxheTogJ3NwZWVkIFx1MDBCNyB5JyxcbiAgICBncm91cFNpemU6IDIsXG4gICAgYXRobGV0ZXM6IFsnY2hlZXRhaCcsICdiZWFyJ10sXG4gICAgd2lubmVyTmFtZTogJ0Rhc2ggdGhlIENoZWV0YWgnLFxuICAgIHNlbnRlbmNlQmVmb3JlOiAnRGFzaCBoYWQgYScsXG4gICAgc2VudGVuY2VBZnRlcjogJ3N0YXJ0IHRoYW4gQmFybmFieSEnLFxuICAgIHJ1bGVTdW1tYXJ5OiAnMiBzeWxsYWJsZXMgZW5kaW5nIGluIC15ICsgMiBhdGhsZXRlcyA9IGNoYW5nZSB5IHRvIC1pZXIgKFwic3BlZWRpZXJcIikuJyxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7IGlkOiAnYzEnLCBsYWJlbDogJ3NwZWVkaWVyJywga2luZDogJ2NvcnJlY3QnLCBleHBsYW5hdGlvbjogJ0NoYW5nZSAteSB0byAtaSBhbmQgYWRkIC1lciBmb3IgMiBhdGhsZXRlcyEnIH0sXG4gICAgICB7IGlkOiAnYzInLCBsYWJlbDogJ21vcmUgc3BlZWRpZXInLCBraW5kOiAnZG91YmxlX2NvbXBhcmF0aXZlJywgZXhwbGFuYXRpb246ICdEb3VibGUgQ29tcGFyYXRpdmUgRm91bCEgTmV2ZXIgc3RhY2sgXCJtb3JlXCIgYW5kIFwiLWllclwiIScgfSxcbiAgICAgIHsgaWQ6ICdjMycsIGxhYmVsOiAnc3BlZWRpZXN0Jywga2luZDogJ3dyb25nX2dyb3VwX3NpemUnLCBleHBsYW5hdGlvbjogJ09ubHkgMiBhdGhsZXRlcyByYWNlZCEgVXNlIGNvbXBhcmF0aXZlIFwic3BlZWRpZXJcIi4nIH0sXG4gICAgICB7IGlkOiAnYzQnLCBsYWJlbDogJ21vcmUgc3BlZWR5Jywga2luZDogJ3dyb25nX2Zvcm0nLCBleHBsYW5hdGlvbjogJzItc3lsbGFibGUgLXkgYWRqZWN0aXZlcyBsaWtlIFwic3BlZWR5XCIgdXNlIFwiLWllclwiLicgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwb3dlcmZ1bC0zJyxcbiAgICBiYXNlV29yZDogJ3Bvd2VyZnVsJyxcbiAgICBwYXJ0T2ZTcGVlY2g6ICdhZGplY3RpdmUnLFxuICAgIHN5bGxhYmxlczogMyxcbiAgICBzeWxsYWJsZURpc3BsYXk6ICdwb3cgXHUwMEI3IGVyIFx1MDBCNyBmdWwnLFxuICAgIGdyb3VwU2l6ZTogMyxcbiAgICBhdGhsZXRlczogWydiZWFyJywgJ2NoZWV0YWgnLCAncGVhY29jayddLFxuICAgIHdpbm5lck5hbWU6ICdCYXJuYWJ5IHRoZSBCZWFyJyxcbiAgICBzZW50ZW5jZUJlZm9yZTogJ0Jhcm5hYnkgZGVsaXZlcmVkIHRoZScsXG4gICAgc2VudGVuY2VBZnRlcjogJ3Rocm93IG9mIGFsbCB0aHJlZSBhdGhsZXRlcyEnLFxuICAgIHJ1bGVTdW1tYXJ5OiAnMyBzeWxsYWJsZXMgKyAzIGF0aGxldGVzID0gdXNlIFwibW9zdFwiIChcIm1vc3QgcG93ZXJmdWxcIikuJyxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7IGlkOiAnYzEnLCBsYWJlbDogJ21vc3QgcG93ZXJmdWwnLCBraW5kOiAnY29ycmVjdCcsIGV4cGxhbmF0aW9uOiAnMy1zeWxsYWJsZSB3b3JkIGNvbXBhcmluZyAzIGF0aGxldGVzIHVzZXMgXCJtb3N0XCIhJyB9LFxuICAgICAgeyBpZDogJ2MyJywgbGFiZWw6ICdtb3N0IHBvd2VyZnVsbGVzdCcsIGtpbmQ6ICdkb3VibGVfY29tcGFyYXRpdmUnLCBleHBsYW5hdGlvbjogJ0RvdWJsZSBTdXBlcmxhdGl2ZSBGb3VsISBOZXZlciBwdXQgXCJtb3N0XCIgYW5kIFwiLWVzdFwiIHRvZ2V0aGVyIScgfSxcbiAgICAgIHsgaWQ6ICdjMycsIGxhYmVsOiAnbW9yZSBwb3dlcmZ1bCcsIGtpbmQ6ICd3cm9uZ19ncm91cF9zaXplJywgZXhwbGFuYXRpb246ICczIGNvbnRlbmRlcnMgYXJlIGNvbXBldGluZyEgVXNlIHN1cGVybGF0aXZlIFwibW9zdCBwb3dlcmZ1bFwiLicgfSxcbiAgICAgIHsgaWQ6ICdjNCcsIGxhYmVsOiAncG93ZXJmdWxsZXN0Jywga2luZDogJ3dyb25nX2Zvcm0nLCBleHBsYW5hdGlvbjogJ0xvbmcgMy1zeWxsYWJsZSB3b3JkcyB1c2UgXCJtb3N0XCIsIG5ldmVyIFwiLWVzdFwiLicgfSxcbiAgICBdLFxuICB9LFxuXTtcblxuY29uc3QgQk9OVVNfUk9VTkRTOiBSb3VuZFNwZWNbXSA9IFtcbiAge1xuICAgIGlkOiAnYm9udXMtZ29vZC0zJyxcbiAgICBiYXNlV29yZDogJ2dvb2QnLFxuICAgIHBhcnRPZlNwZWVjaDogJ2FkamVjdGl2ZScsXG4gICAgc3lsbGFibGVzOiAxLFxuICAgIHN5bGxhYmxlRGlzcGxheTogJ2dvb2QnLFxuICAgIGlzSXJyZWd1bGFyOiB0cnVlLFxuICAgIGlzQm9udXM6IHRydWUsXG4gICAgZ3JvdXBTaXplOiAzLFxuICAgIGF0aGxldGVzOiBbJ2NoZWV0YWgnLCAnZnJvZycsICdwZWFjb2NrJ10sXG4gICAgd2lubmVyTmFtZTogJ0Rhc2ggdGhlIENoZWV0YWgnLFxuICAgIHNlbnRlbmNlQmVmb3JlOiAnR09MRCBUUk9QSFkgUk9VTkQ6IERhc2ggZ2F2ZSB0aGUnLFxuICAgIHNlbnRlbmNlQWZ0ZXI6ICdwZXJmb3JtYW5jZSBvZiBhbGwgdGhyZWUgZmluYWxpc3RzIScsXG4gICAgcnVsZVN1bW1hcnk6ICdJcnJlZ3VsYXIhIFwiR29vZFwiIGJlY29tZXMgXCJiZXN0XCIgZm9yIDMrIGF0aGxldGVzLicsXG4gICAgY2hvaWNlczogW1xuICAgICAgeyBpZDogJ2MxJywgbGFiZWw6ICdiZXN0Jywga2luZDogJ2NvcnJlY3QnLCBleHBsYW5hdGlvbjogJ1wiR29vZFwiIGlzIGlycmVndWxhcjogMysgY29udGVuZGVycyB1c2UgXCJiZXN0XCIhJyB9LFxuICAgICAgeyBpZDogJ2MyJywgbGFiZWw6ICdtb3N0IGJlc3QnLCBraW5kOiAnZG91YmxlX2NvbXBhcmF0aXZlJywgZXhwbGFuYXRpb246ICdEb3VibGUgU3VwZXJsYXRpdmUgRm91bCEgXCJCZXN0XCIgaXMgYWxyZWFkeSBzdXBlcmxhdGl2ZSBcdTIwMTQgbmV2ZXIgYWRkIFwibW9zdFwiIScgfSxcbiAgICAgIHsgaWQ6ICdjMycsIGxhYmVsOiAnYmV0dGVyJywga2luZDogJ3dyb25nX2dyb3VwX3NpemUnLCBleHBsYW5hdGlvbjogJzMgZmluYWxpc3RzIGFyZSBvbiB0aGUgcG9kaXVtISBVc2UgXCJiZXN0XCIsIG5vdCBcImJldHRlclwiLicgfSxcbiAgICAgIHsgaWQ6ICdjNCcsIGxhYmVsOiAnZ29vZGVzdCcsIGtpbmQ6ICd3cm9uZ19mb3JtJywgZXhwbGFuYXRpb246ICdcIkdvb2RcIiBpcyBpcnJlZ3VsYXIgXHUyMDE0IGl0IGNoYW5nZXMgdG8gXCJiZXN0XCIsIG5ldmVyIFwiZ29vZGVzdFwiIScgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdib251cy1iYWQtMicsXG4gICAgYmFzZVdvcmQ6ICdiYWQnLFxuICAgIHBhcnRPZlNwZWVjaDogJ2FkamVjdGl2ZScsXG4gICAgc3lsbGFibGVzOiAxLFxuICAgIHN5bGxhYmxlRGlzcGxheTogJ2JhZCcsXG4gICAgaXNJcnJlZ3VsYXI6IHRydWUsXG4gICAgaXNCb251czogdHJ1ZSxcbiAgICBncm91cFNpemU6IDIsXG4gICAgYXRobGV0ZXM6IFsnYmVhcicsICdmcm9nJ10sXG4gICAgd2lubmVyTmFtZTogJ0Jhcm5hYnkgdGhlIEJlYXInLFxuICAgIHNlbnRlbmNlQmVmb3JlOiAnR09MRCBUUk9QSFkgUk9VTkQ6IEJhcm5hYnkgcmVjb3ZlcmVkIGZyb20gYScsXG4gICAgc2VudGVuY2VBZnRlcjogJ3N0dW1ibGUgdGhhbiBIb3BwZXIhJyxcbiAgICBydWxlU3VtbWFyeTogJ0lycmVndWxhciEgXCJCYWRcIiBiZWNvbWVzIFwid29yc2VcIiBmb3IgMiBhdGhsZXRlcy4nLFxuICAgIGNob2ljZXM6IFtcbiAgICAgIHsgaWQ6ICdjMScsIGxhYmVsOiAnd29yc2UnLCBraW5kOiAnY29ycmVjdCcsIGV4cGxhbmF0aW9uOiAnXCJCYWRcIiBpcyBpcnJlZ3VsYXI6IGNvbXBhcmluZyAyIHRha2VzIFwid29yc2VcIiEnIH0sXG4gICAgICB7IGlkOiAnYzInLCBsYWJlbDogJ21vcmUgd29yc2UnLCBraW5kOiAnZG91YmxlX2NvbXBhcmF0aXZlJywgZXhwbGFuYXRpb246ICdEb3VibGUgQ29tcGFyYXRpdmUgRm91bCEgXCJXb3JzZVwiIGlzIGFscmVhZHkgY29tcGFyYXRpdmUgXHUyMDE0IG5ldmVyIGFkZCBcIm1vcmVcIiEnIH0sXG4gICAgICB7IGlkOiAnYzMnLCBsYWJlbDogJ3dvcnN0Jywga2luZDogJ3dyb25nX2dyb3VwX3NpemUnLCBleHBsYW5hdGlvbjogJ09ubHkgMiBhdGhsZXRlcyBhcmUgY29tcGFyZWQhIFNhdmUgXCJ3b3JzdFwiIGZvciAzIG9yIG1vcmUuJyB9LFxuICAgICAgeyBpZDogJ2M0JywgbGFiZWw6ICdiYWRkZXInLCBraW5kOiAnd3JvbmdfZm9ybScsIGV4cGxhbmF0aW9uOiAnXCJCYWRcIiBpcyBpcnJlZ3VsYXIgXHUyMDE0IGl0IGJlY29tZXMgXCJ3b3JzZVwiLCBuZXZlciBcImJhZGRlclwiIScgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdib251cy13ZWxsLTMnLFxuICAgIGJhc2VXb3JkOiAnd2VsbCcsXG4gICAgcGFydE9mU3BlZWNoOiAnYWR2ZXJiJyxcbiAgICBzeWxsYWJsZXM6IDEsXG4gICAgc3lsbGFibGVEaXNwbGF5OiAnd2VsbCcsXG4gICAgaXNJcnJlZ3VsYXI6IHRydWUsXG4gICAgaXNCb251czogdHJ1ZSxcbiAgICBncm91cFNpemU6IDMsXG4gICAgYXRobGV0ZXM6IFsncGVhY29jaycsICdiZWFyJywgJ2Zyb2cnXSxcbiAgICB3aW5uZXJOYW1lOiAnUGx1bWUgdGhlIFBlYWNvY2snLFxuICAgIHNlbnRlbmNlQmVmb3JlOiAnR09MRCBUUk9QSFkgUk9VTkQ6IE9mIGFsbCB0aHJlZSBkYW5jZXJzLCBQbHVtZSB0d2lybGVkIHRoZScsXG4gICAgc2VudGVuY2VBZnRlcjogJyEnLFxuICAgIHJ1bGVTdW1tYXJ5OiAnSXJyZWd1bGFyIGFkdmVyYiEgXCJXZWxsXCIgYmVjb21lcyBcImJlc3RcIiBmb3IgMysgYXRobGV0ZXMuJyxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7IGlkOiAnYzEnLCBsYWJlbDogJ2Jlc3QnLCBraW5kOiAnY29ycmVjdCcsIGV4cGxhbmF0aW9uOiAnSXJyZWd1bGFyIGFkdmVyYiBcIndlbGxcIiBiZWNvbWVzIFwiYmVzdFwiIGZvciAzKyBjb250ZW5kZXJzIScgfSxcbiAgICAgIHsgaWQ6ICdjMicsIGxhYmVsOiAnbW9zdCBiZXN0Jywga2luZDogJ2RvdWJsZV9jb21wYXJhdGl2ZScsIGV4cGxhbmF0aW9uOiAnRG91YmxlIFN1cGVybGF0aXZlIEZvdWwhIE5ldmVyIGFkZCBcIm1vc3RcIiBiZWZvcmUgXCJiZXN0XCIhJyB9LFxuICAgICAgeyBpZDogJ2MzJywgbGFiZWw6ICdiZXR0ZXInLCBraW5kOiAnd3JvbmdfZ3JvdXBfc2l6ZScsIGV4cGxhbmF0aW9uOiAnMyBhdGhsZXRlcyBjb21wZXRlZCEgVXNlIHN1cGVybGF0aXZlIFwiYmVzdFwiLCBub3QgXCJiZXR0ZXJcIi4nIH0sXG4gICAgICB7IGlkOiAnYzQnLCBsYWJlbDogJ3dlbGxlc3QnLCBraW5kOiAnd3JvbmdfZm9ybScsIGV4cGxhbmF0aW9uOiAnXCJXZWxsXCIgaXMgaXJyZWd1bGFyIFx1MjAxNCBpdCBjaGFuZ2VzIHRvIFwiYmVzdFwiLCBuZXZlciBcIndlbGxlc3RcIiEnIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnYm9udXMtZmFyLTInLFxuICAgIGJhc2VXb3JkOiAnZmFyJyxcbiAgICBwYXJ0T2ZTcGVlY2g6ICdhZHZlcmInLFxuICAgIHN5bGxhYmxlczogMSxcbiAgICBzeWxsYWJsZURpc3BsYXk6ICdmYXInLFxuICAgIGlzSXJyZWd1bGFyOiB0cnVlLFxuICAgIGlzQm9udXM6IHRydWUsXG4gICAgZ3JvdXBTaXplOiAyLFxuICAgIGF0aGxldGVzOiBbJ2Zyb2cnLCAnY2hlZXRhaCddLFxuICAgIHdpbm5lck5hbWU6ICdIb3BwZXIgdGhlIEZyb2cnLFxuICAgIHNlbnRlbmNlQmVmb3JlOiAnR09MRCBUUk9QSFkgUk9VTkQ6IEhvcHBlciBsZWFwZWQnLFxuICAgIHNlbnRlbmNlQWZ0ZXI6ICd0aGFuIERhc2ggaW4gdGhlIGxvbmcganVtcCEnLFxuICAgIHJ1bGVTdW1tYXJ5OiAnSXJyZWd1bGFyIGRpc3RhbmNlISBcIkZhclwiIGJlY29tZXMgXCJmYXJ0aGVyXCIgZm9yIDIgYXRobGV0ZXMuJyxcbiAgICBjaG9pY2VzOiBbXG4gICAgICB7IGlkOiAnYzEnLCBsYWJlbDogJ2ZhcnRoZXInLCBraW5kOiAnY29ycmVjdCcsIGV4cGxhbmF0aW9uOiAnQ29tcGFyaW5nIDIgZGlzdGFuY2VzIHVzZXMgXCJmYXJ0aGVyXCIhJyB9LFxuICAgICAgeyBpZDogJ2MyJywgbGFiZWw6ICdtb3JlIGZhcnRoZXInLCBraW5kOiAnZG91YmxlX2NvbXBhcmF0aXZlJywgZXhwbGFuYXRpb246ICdEb3VibGUgQ29tcGFyYXRpdmUgRm91bCEgXCJGYXJ0aGVyXCIgYWxyZWFkeSBjb21wYXJlcyAyIFx1MjAxNCBuZXZlciBhZGQgXCJtb3JlXCIhJyB9LFxuICAgICAgeyBpZDogJ2MzJywgbGFiZWw6ICdmYXJ0aGVzdCcsIGtpbmQ6ICd3cm9uZ19ncm91cF9zaXplJywgZXhwbGFuYXRpb246ICdPbmx5IDIganVtcGVycyBjb21wZXRlZCEgVXNlIFwiZmFydGhlclwiLCBub3QgXCJmYXJ0aGVzdFwiLicgfSxcbiAgICAgIHsgaWQ6ICdjNCcsIGxhYmVsOiAnbW9yZSBmYXInLCBraW5kOiAnd3JvbmdfZm9ybScsIGV4cGxhbmF0aW9uOiAnXCJGYXJcIiBpcyBpcnJlZ3VsYXIgXHUyMDE0IHVzZSBcImZhcnRoZXJcIiBpbnN0ZWFkIG9mIFwibW9yZSBmYXJcIiEnIH0sXG4gICAgXSxcbiAgfSxcbl07XG5cbmZ1bmN0aW9uIHNodWZmbGVBcnJheTxUPihhcnI6IHJlYWRvbmx5IFRbXSk6IFRbXSB7XG4gIGNvbnN0IGNvcHkgPSBbLi4uYXJyXTtcbiAgZm9yIChsZXQgaSA9IGNvcHkubGVuZ3RoIC0gMTsgaSA+IDA7IGktLSkge1xuICAgIGNvbnN0IGogPSBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAoaSArIDEpKTtcbiAgICBbY29weVtpXSwgY29weVtqXV0gPSBbY29weVtqXSwgY29weVtpXV07XG4gIH1cbiAgcmV0dXJuIGNvcHk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBidWlsZFRvdXJuYW1lbnREZWNrKGNvdW50ID0gOCk6IFJvdW5kU3BlY1tdIHtcbiAgY29uc3QgcGlja2VkID0gc2h1ZmZsZUFycmF5KFJFR1VMQVJfUk9VTkRTKS5zbGljZSgwLCBjb3VudCk7XG4gIHJldHVybiBwaWNrZWQubWFwKChyKSA9PiAoe1xuICAgIC4uLnIsXG4gICAgY2hvaWNlczogc2h1ZmZsZUFycmF5KHIuY2hvaWNlcyksXG4gIH0pKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHBpY2tCb251c1JvdW5kKHVzZWRJZHM6IFNldDxzdHJpbmc+KTogUm91bmRTcGVjIHtcbiAgY29uc3QgYXZhaWxhYmxlID0gQk9OVVNfUk9VTkRTLmZpbHRlcigocikgPT4gIXVzZWRJZHMuaGFzKHIuaWQpKTtcbiAgY29uc3QgcG9vbCA9IGF2YWlsYWJsZS5sZW5ndGggPiAwID8gYXZhaWxhYmxlIDogQk9OVVNfUk9VTkRTO1xuICBjb25zdCBjaG9zZW4gPSBwb29sW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIHBvb2wubGVuZ3RoKV07XG4gIHVzZWRJZHMuYWRkKGNob3Nlbi5pZCk7XG4gIHJldHVybiB7XG4gICAgLi4uY2hvc2VuLFxuICAgIGNob2ljZXM6IHNodWZmbGVBcnJheShjaG9zZW4uY2hvaWNlcyksXG4gIH07XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHR5cGUgeyBBdGhsZXRlSWQsIENob2ljZUtpbmQsIFJvdW5kU3BlYyB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIENvbmZldHRpUGllY2Uge1xuICByZWN0OiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICByb3RTcGVlZDogbnVtYmVyO1xuICB3b2JibGVQaGFzZTogbnVtYmVyO1xuICB3b2JibGVTcGVlZDogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgaXNHb2xkOiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgRmxvYXRpbmdOb3RlIHtcbiAgdGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBiYXNlWDogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQ3Jvd2RTcGFyayB7XG4gIGRvdDogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgYmFzZVk6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIEdhbWVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcG9kaXVtITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIG93bCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBvd2xCdWJibGVCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBvd2xCdWJibGVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgb3dsQnViYmxlQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB0cm9waHlTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc3BvdGxpZ2h0UmluZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5FbGxpcHNlO1xuICBwcml2YXRlIGhvb3RCZWFtITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBvZGl1bVRhZ0JnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBvZGl1bVRhZ1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBwb2RpdW1UYWdDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGJvbnVzSGFsbyE6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG5cbiAgcHJpdmF0ZSBhdGhsZXRlU3ByaXRlczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgcHJpdmF0ZSBhdGhsZXRlQmFzZVk6IG51bWJlcltdID0gW107XG4gIHByaXZhdGUgYXdhcmRlZFJpYmJvbjogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSBjb25mZXR0aTogQ29uZmV0dGlQaWVjZVtdID0gW107XG4gIHByaXZhdGUgZmxvYXRpbmdOb3RlczogRmxvYXRpbmdOb3RlW10gPSBbXTtcbiAgcHJpdmF0ZSBjcm93ZFNwYXJrczogQ3Jvd2RTcGFya1tdID0gW107XG5cbiAgcHJpdmF0ZSBjdXJyZW50Um91bmQ6IFJvdW5kU3BlYyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNpbVRpbWUgPSAwO1xuICBwcml2YXRlIGNlbGVicmF0aW9uVGltZXIgPSAwO1xuICBwcml2YXRlIGhvb3RCZWFtVGltZXIgPSAwO1xuICBwcml2YXRlIGNyb3dkQ2hlZXJUaW1lciA9IDA7XG4gIHByaXZhdGUgaXNUaXRsZVNob3djYXNlID0gdHJ1ZTtcblxuICBwcml2YXRlIHBvZGl1bVJlY3QgPSBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKDAsIDAsIDMwMCwgMTgwKTtcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKCkgPT4gdm9pZDtcblxuICBwcml2YXRlIG9uU2NlbmVSZWFkeT86ICgpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdHYW1lU2NlbmUnIH0pO1xuICB9XG5cbiAgc2V0UmVhZHlDYWxsYmFjayhjYjogKCkgPT4gdm9pZCk6IHZvaWQge1xuICAgIHRoaXMub25TY2VuZVJlYWR5ID0gY2I7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3RhZGl1bScsICdhc3NldHMvYmFja2dyb3VuZHMvc3RhZGl1bS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BvZGl1bScsICdhc3NldHMvc3ByaXRlcy9wb2RpdW0ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdvd2xfZ3VydScsICdhc3NldHMvc3ByaXRlcy9vd2xfZ3VydS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2F0aGxldGVfY2hlZXRhaCcsICdhc3NldHMvc3ByaXRlcy9hdGhsZXRlX2NoZWV0YWgucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdhdGhsZXRlX2Zyb2cnLCAnYXNzZXRzL3Nwcml0ZXMvYXRobGV0ZV9mcm9nLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYXRobGV0ZV9iZWFyJywgJ2Fzc2V0cy9zcHJpdGVzL2F0aGxldGVfYmVhci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2F0aGxldGVfcGVhY29jaycsICdhc3NldHMvc3ByaXRlcy9hdGhsZXRlX3BlYWNvY2sucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdnb2xkX3Ryb3BoeScsICdhc3NldHMvc3ByaXRlcy9nb2xkX3Ryb3BoeS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JpYmJvbl9iYWRnZScsICdhc3NldHMvc3ByaXRlcy9yaWJib25fYmFkZ2UucG5nJyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgcGVyLXJ1biBzdGF0ZSBjbGVhbmx5XG4gICAgdGhpcy5hdGhsZXRlU3ByaXRlcyA9IFtdO1xuICAgIHRoaXMuYXRobGV0ZUJhc2VZID0gW107XG4gICAgdGhpcy5jb25mZXR0aSA9IFtdO1xuICAgIHRoaXMuZmxvYXRpbmdOb3RlcyA9IFtdO1xuICAgIHRoaXMuY3Jvd2RTcGFya3MgPSBbXTtcbiAgICB0aGlzLmF3YXJkZWRSaWJib24gPSBudWxsO1xuICAgIHRoaXMuc2ltVGltZSA9IDA7XG4gICAgdGhpcy5jZWxlYnJhdGlvblRpbWVyID0gMDtcbiAgICB0aGlzLmhvb3RCZWFtVGltZXIgPSAwO1xuICAgIHRoaXMuY3Jvd2RDaGVlclRpbWVyID0gMDtcbiAgICB0aGlzLmlzVGl0bGVTaG93Y2FzZSA9IHRydWU7XG5cbiAgICAvLyAxLiBTdGFkaXVtIEJhY2tncm91bmRcbiAgICB0aGlzLmJnID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3N0YWRpdW0nKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuXG4gICAgLy8gMi4gU3VidGxlIGFuaW1hdGVkIHN0YWRpdW0gc3BlY3RhdG9ycyBpbiB0aGUgYmxlYWNoZXJzXG4gICAgY29uc3QgY3Jvd2RDb2xvcnMgPSBbMHhmZjVjNWMsIDB4ZmZkMjNmLCAweDRlY2RjNCwgMHhmZjlmMWMsIDB4YTI2YmZhLCAweDZlZjA4Yl07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyODsgaSsrKSB7XG4gICAgICBjb25zdCBkb3QgPSB0aGlzLmFkZFxuICAgICAgICAuY2lyY2xlKDAsIDAsIDUsIGNyb3dkQ29sb3JzW2kgJSBjcm93ZENvbG9ycy5sZW5ndGhdLCAwLjkyKVxuICAgICAgICAuc2V0U3Ryb2tlU3R5bGUoMS41LCAweDFhMjc0MiwgMC43NSlcbiAgICAgICAgLnNldERlcHRoKDIpO1xuICAgICAgdGhpcy5jcm93ZFNwYXJrcy5wdXNoKHtcbiAgICAgICAgZG90LFxuICAgICAgICBiYXNlWTogMCxcbiAgICAgICAgcGhhc2U6IGkgKiAwLjQ1LFxuICAgICAgICBzcGVlZDogMy41ICsgKGkgJSA0KSAqIDAuNyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIDMuIEJvbnVzIFJvdW5kIEdvbGRlbiBIYWxvIGJlaGluZCBwb2RpdW1cbiAgICB0aGlzLmJvbnVzSGFsbyA9IHRoaXMuYWRkXG4gICAgICAuY2lyY2xlKDAsIDAsIDE0MCwgMHhmZmU0NWUsIDAuMjQpXG4gICAgICAuc2V0RGVwdGgoNClcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIDQuIE93bCBIb290IEJlYW0gKHNoaW5lcyBkb3duIG9udG8gMXN0IHBsYWNlIHBvZGl1bSB3aGVuIG11bHRpcGxpZXIgYWN0aXZhdGVzKVxuICAgIHRoaXMuaG9vdEJlYW0gPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE4KS5zZXRBbHBoYSgwKTtcblxuICAgIC8vIDUuIFBvZGl1bVxuICAgIHRoaXMucG9kaXVtID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3BvZGl1bScpLnNldE9yaWdpbigwLjUsIDEpLnNldERlcHRoKDYpO1xuXG4gICAgLy8gNi4gMXN0LXBsYWNlIHNwb3RsaWdodCByaW5nXG4gICAgdGhpcy5zcG90bGlnaHRSaW5nID0gdGhpcy5hZGRcbiAgICAgIC5lbGxpcHNlKDAsIDAsIDEwOCwgMjIsIDB4ZmZlNTY2LCAwLjM1KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIuNSwgMHhmZmYzYTEsIDAuOSlcbiAgICAgIC5zZXREZXB0aCg3KTtcblxuICAgIC8vIDcuIEdvbGQgVHJvcGh5IChzaG93biBkdXJpbmcgR29sZCBUcm9waHkgQm9udXMgUm91bmRzKVxuICAgIHRoaXMudHJvcGh5U3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnZ29sZF90cm9waHknKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDEpXG4gICAgICAuc2V0RGVwdGgoMTEpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyA4LiBHcmFtbWFyIEd1cnUgT3dsXG4gICAgdGhpcy5vd2wgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnb3dsX2d1cnUnKS5zZXRPcmlnaW4oMC41LCAxKS5zZXREZXB0aCgxMik7XG5cbiAgICAvLyBPd2wgU3BlZWNoIEJ1YmJsZVxuICAgIHRoaXMub3dsQnViYmxlQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMub3dsQnViYmxlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnSG9vLXJheSEgUmVhZHlcXG5mb3IgZ3JhbW1hciBnb2xkPycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjMTcyNjQ1JyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogMTUwIH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5vd2xCdWJibGVDb250YWluZXIgPSB0aGlzLmFkZFxuICAgICAgLmNvbnRhaW5lcigwLCAwLCBbdGhpcy5vd2xCdWJibGVCZywgdGhpcy5vd2xCdWJibGVUZXh0XSlcbiAgICAgIC5zZXREZXB0aCgxNik7XG5cbiAgICAvLyBQb2RpdW0gR3JvdXAtU2l6ZSBUYWdcbiAgICB0aGlzLnBvZGl1bVRhZ0JnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnBvZGl1bVRhZ1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1BPRElVTSBTSE9XQ0FTRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmVmNScsXG4gICAgICAgIHN0cm9rZTogJyMxMDIwM2UnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5wb2RpdW1UYWdDb250YWluZXIgPSB0aGlzLmFkZFxuICAgICAgLmNvbnRhaW5lcigwLCAwLCBbdGhpcy5wb2RpdW1UYWdCZywgdGhpcy5wb2RpdW1UYWdUZXh0XSlcbiAgICAgIC5zZXREZXB0aCgxNSk7XG5cbiAgICAvLyBJbml0aWFsIHNob3djYXNlIGNhc3QgZm9yIHRpdGxlIHNjcmVlblxuICAgIHRoaXMucG9wdWxhdGVTaG93Y2FzZUF0aGxldGVzKFsnY2hlZXRhaCcsICdmcm9nJywgJ2JlYXInXSk7XG4gICAgdGhpcy5zZXRPd2xTcGVlY2goJ0hvby1yYXkhIExldCB0aGVcXG5HcmFtbWFyIEdhbWVzIGJlZ2luIScpO1xuICAgIHRoaXMubGF5b3V0U2NlbmUoKTtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9ICgpID0+IHRoaXMubGF5b3V0U2NlbmUoKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMub25TY2VuZVJlYWR5Py4oKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9wdWxhdGVTaG93Y2FzZUF0aGxldGVzKGlkczogQXRobGV0ZUlkW10pOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyQXRobGV0ZXMoKTtcbiAgICBpZHMuZm9yRWFjaCgoaWQpID0+IHtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSgwLCAwLCBgYXRobGV0ZV8ke2lkfWApXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjk5KVxuICAgICAgICAuc2V0RGVwdGgoOSk7XG4gICAgICB0aGlzLmF0aGxldGVTcHJpdGVzLnB1c2goc3ByaXRlKTtcbiAgICAgIHRoaXMuYXRobGV0ZUJhc2VZLnB1c2goMCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyQXRobGV0ZXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBzcCBvZiB0aGlzLmF0aGxldGVTcHJpdGVzKSB7XG4gICAgICBzcC5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuYXRobGV0ZVNwcml0ZXMgPSBbXTtcbiAgICB0aGlzLmF0aGxldGVCYXNlWSA9IFtdO1xuICAgIGlmICh0aGlzLmF3YXJkZWRSaWJib24pIHtcbiAgICAgIHRoaXMuYXdhcmRlZFJpYmJvbi5kZXN0cm95KCk7XG4gICAgICB0aGlzLmF3YXJkZWRSaWJib24gPSBudWxsO1xuICAgIH1cbiAgfVxuXG4gIHNob3dUaXRsZVNob3djYXNlKCk6IHZvaWQge1xuICAgIHRoaXMuaXNUaXRsZVNob3djYXNlID0gdHJ1ZTtcbiAgICB0aGlzLmN1cnJlbnRSb3VuZCA9IG51bGw7XG4gICAgdGhpcy50cm9waHlTcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5ib251c0hhbG8uc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5wb3B1bGF0ZVNob3djYXNlQXRobGV0ZXMoWydjaGVldGFoJywgJ2Zyb2cnLCAnYmVhciddKTtcbiAgICB0aGlzLnNldFBvZGl1bVRhZygnT0xZTVBJQyBDUkVBVFVSRSBTSE9XQ0FTRScsIDB4MWIzODcwKTtcbiAgICB0aGlzLnNldE93bFNwZWVjaCgnSG9vLXJheSEgUmVhZHlcXG5mb3IgZ3JhbW1hciBnb2xkPycpO1xuICAgIHRoaXMubGF5b3V0U2NlbmUoKTtcbiAgfVxuXG4gIGxvYWRSb3VuZChyb3VuZDogUm91bmRTcGVjLCBtdWx0aXBsaWVyOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmlzVGl0bGVTaG93Y2FzZSA9IGZhbHNlO1xuICAgIHRoaXMuY3VycmVudFJvdW5kID0gcm91bmQ7XG4gICAgdGhpcy5jZWxlYnJhdGlvblRpbWVyID0gMDtcblxuICAgIHRoaXMucG9wdWxhdGVTaG93Y2FzZUF0aGxldGVzKHJvdW5kLmF0aGxldGVzKTtcbiAgICB0aGlzLnRyb3BoeVNwcml0ZS5zZXRWaXNpYmxlKEJvb2xlYW4ocm91bmQuaXNCb251cykpO1xuICAgIHRoaXMuYm9udXNIYWxvLnNldFZpc2libGUoQm9vbGVhbihyb3VuZC5pc0JvbnVzKSk7XG5cbiAgICBpZiAocm91bmQuaXNCb251cykge1xuICAgICAgdGhpcy5zZXRQb2RpdW1UYWcoJ1x1MjYwNSBHT0xEIFRST1BIWSBCT05VUyBST1VORCBcdTI2MDUnLCAweGIzNjIwMCk7XG4gICAgICB0aGlzLnNldE93bFNwZWVjaCgnR29sZCBUcm9waHkgUm91bmQhXFxuSXJyZWd1bGFycyA9IDJcdTAwRDcgcHRzIScpO1xuICAgIH0gZWxzZSBpZiAocm91bmQuZ3JvdXBTaXplID09PSAyKSB7XG4gICAgICB0aGlzLnNldFBvZGl1bVRhZygnMiBDT05URU5ERVJTIFx1MjAyMiBDT01QQVJBVElWRScsIDB4MWU1YmM2KTtcbiAgICAgIHRoaXMuc2V0T3dsU3BlZWNoKFxuICAgICAgICBtdWx0aXBsaWVyID4gMVxuICAgICAgICAgID8gYFx1MDBENyR7bXVsdGlwbGllcn0gU3RhciBTdHJlYWshXFxuQ29tcGFyZSAyIGF0aGxldGVzIWBcbiAgICAgICAgICA6IGBDb21wYXJlIDIgYXRobGV0ZXMhXFxuQ2hlY2sgdGhlIHN5bGxhYmxlcyFgXG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNldFBvZGl1bVRhZygnMyBDT05URU5ERVJTIFx1MjAyMiBTVVBFUkxBVElWRScsIDB4N2UyY2I4KTtcbiAgICAgIHRoaXMuc2V0T3dsU3BlZWNoKFxuICAgICAgICBtdWx0aXBsaWVyID4gMVxuICAgICAgICAgID8gYFx1MDBENyR7bXVsdGlwbGllcn0gU3RhciBTdHJlYWshXFxuQ3Jvd24gMSBvZiAzIWBcbiAgICAgICAgICA6IGAzIGNvbnRlbmRlcnMhIFBpY2tcXG50aGUgc3VwZXJsYXRpdmUhYFxuICAgICAgKTtcbiAgICB9XG5cbiAgICB0aGlzLmxheW91dFNjZW5lKCk7XG5cbiAgICAvLyBHZW50bGUgcG9wLWluIGVudHJhbmNlIGZvciBjb250ZW5kZXJzXG4gICAgdGhpcy5hdGhsZXRlU3ByaXRlcy5mb3JFYWNoKChzcCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB0YXJnZXRTY2FsZSA9IHNwLnNjYWxlWDtcbiAgICAgIHNwLnNldFNjYWxlKHRhcmdldFNjYWxlICogMC42NSk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBzcCxcbiAgICAgICAgc2NhbGVYOiB0YXJnZXRTY2FsZSxcbiAgICAgICAgc2NhbGVZOiB0YXJnZXRTY2FsZSxcbiAgICAgICAgZHVyYXRpb246IDI2MCxcbiAgICAgICAgZGVsYXk6IGlkeCAqIDU1LFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgc2V0T3dsU3BlZWNoKG1lc3NhZ2U6IHN0cmluZyk6IHZvaWQge1xuICAgIGlmICghdGhpcy5vd2xCdWJibGVUZXh0KSByZXR1cm47XG4gICAgdGhpcy5vd2xCdWJibGVUZXh0LnNldFRleHQobWVzc2FnZSk7XG4gICAgY29uc3QgcGFkWCA9IDEyO1xuICAgIGNvbnN0IHBhZFkgPSA4O1xuICAgIGNvbnN0IHcgPSBNYXRoLm1heCgxMjIsIHRoaXMub3dsQnViYmxlVGV4dC53aWR0aCArIHBhZFggKiAyKTtcbiAgICBjb25zdCBoID0gTWF0aC5tYXgoNDAsIHRoaXMub3dsQnViYmxlVGV4dC5oZWlnaHQgKyBwYWRZICogMik7XG4gICAgdGhpcy5vd2xCdWJibGVCZy5jbGVhcigpO1xuICAgIHRoaXMub3dsQnViYmxlQmcuZmlsbFN0eWxlKDB4ZmZmZGYyLCAwLjk2KTtcbiAgICB0aGlzLm93bEJ1YmJsZUJnLmxpbmVTdHlsZSgyLjUsIDB4MWIzMTU5LCAxKTtcbiAgICB0aGlzLm93bEJ1YmJsZUJnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTIpO1xuICAgIHRoaXMub3dsQnViYmxlQmcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDEyKTtcbiAgICAvLyBTcGVlY2ggcG9pbnRlciB0cmlhbmdsZVxuICAgIHRoaXMub3dsQnViYmxlQmcuZmlsbFN0eWxlKDB4ZmZmZGYyLCAxKTtcbiAgICB0aGlzLm93bEJ1YmJsZUJnLmZpbGxUcmlhbmdsZSgtNiwgaCAvIDIgLSAxLCA4LCBoIC8gMiAtIDEsIDIsIGggLyAyICsgMTApO1xuICAgIHRoaXMub3dsQnViYmxlQmcubGluZVN0eWxlKDIsIDB4MWIzMTU5LCAxKTtcbiAgICB0aGlzLm93bEJ1YmJsZUJnLmxpbmVCZXR3ZWVuKC02LCBoIC8gMiwgMiwgaCAvIDIgKyAxMCk7XG4gICAgdGhpcy5vd2xCdWJibGVCZy5saW5lQmV0d2Vlbig4LCBoIC8gMiwgMiwgaCAvIDIgKyAxMCk7XG4gIH1cblxuICBwcml2YXRlIHNldFBvZGl1bVRhZyh0ZXh0OiBzdHJpbmcsIGNvbG9ySGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMucG9kaXVtVGFnVGV4dCkgcmV0dXJuO1xuICAgIHRoaXMucG9kaXVtVGFnVGV4dC5zZXRUZXh0KHRleHQpO1xuICAgIGNvbnN0IHcgPSB0aGlzLnBvZGl1bVRhZ1RleHQud2lkdGggKyAyNjtcbiAgICBjb25zdCBoID0gMzA7XG4gICAgdGhpcy5wb2RpdW1UYWdCZy5jbGVhcigpO1xuICAgIHRoaXMucG9kaXVtVGFnQmcuZmlsbFN0eWxlKGNvbG9ySGV4LCAwLjk0KTtcbiAgICB0aGlzLnBvZGl1bVRhZ0JnLmxpbmVTdHlsZSgyLjUsIDB4ZjdjOTQ4LCAxKTtcbiAgICB0aGlzLnBvZGl1bVRhZ0JnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTUpO1xuICAgIHRoaXMucG9kaXVtVGFnQmcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDE1KTtcbiAgfVxuXG4gIGlzUG9pbnRPdmVyUG9kaXVtKGNsaWVudFg6IG51bWJlciwgY2xpZW50WTogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgY29uc3QgcmVjdCA9IHRoaXMuZ2FtZS5jYW52YXMuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgY29uc3QgeCA9ICgoY2xpZW50WCAtIHJlY3QubGVmdCkgLyByZWN0LndpZHRoKSAqIHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgeSA9ICgoY2xpZW50WSAtIHJlY3QudG9wKSAvIHJlY3QuaGVpZ2h0KSAqIHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIHJldHVybiB0aGlzLnBvZGl1bVJlY3QuY29udGFpbnMoeCwgeSk7XG4gIH1cblxuICBwbGF5Q29ycmVjdENlcmVtb255KFxuICAgIHBvaW50c0F3YXJkZWQ6IG51bWJlcixcbiAgICBtdWx0aXBsaWVyOiBudW1iZXIsXG4gICAgdHJpZ2dlck93bEJlYW06IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgdGhpcy5jZWxlYnJhdGlvblRpbWVyID0gMi42O1xuICAgIHRoaXMuY3Jvd2RDaGVlclRpbWVyID0gMi42O1xuXG4gICAgY29uc3Qgd2lubmVyID0gdGhpcy5hdGhsZXRlU3ByaXRlc1swXTtcbiAgICBpZiAoIXdpbm5lcikgcmV0dXJuO1xuXG4gICAgY29uc3QgY2hlc3RYID0gd2lubmVyLng7XG4gICAgY29uc3QgY2hlc3RZID0gd2lubmVyLnkgLSB3aW5uZXIuZGlzcGxheUhlaWdodCAqIDAuNDI7XG5cbiAgICAvLyAxLiBGbHkgYXdhcmQgcmliYm9uIHNtb290aGx5IG9udG8gdGhlIHdpbm5pbmcgYXRobGV0ZSdzIGNoZXN0XG4gICAgaWYgKHRoaXMuYXdhcmRlZFJpYmJvbikge1xuICAgICAgdGhpcy5hd2FyZGVkUmliYm9uLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgY29uc3Qgc3RhcnRYID0gdGhpcy5zY2FsZS53aWR0aCAqIDAuNTtcbiAgICBjb25zdCBzdGFydFkgPSB0aGlzLnNjYWxlLmhlaWdodCAqIDAuODI7XG4gICAgY29uc3QgcmliYm9uU2NhbGUgPSBNYXRoLm1heCgwLjE4LCB0aGlzLnBvZGl1bS5zY2FsZVggKiAwLjM0KTtcbiAgICB0aGlzLmF3YXJkZWRSaWJib24gPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHN0YXJ0WCwgc3RhcnRZLCAncmliYm9uX2JhZGdlJylcbiAgICAgIC5zZXRTY2FsZShyaWJib25TY2FsZSAqIDEuMzUpXG4gICAgICAuc2V0RGVwdGgoMjApO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuYXdhcmRlZFJpYmJvbixcbiAgICAgIHg6IGNoZXN0WCxcbiAgICAgIHk6IGNoZXN0WSxcbiAgICAgIHNjYWxlWDogcmliYm9uU2NhbGUsXG4gICAgICBzY2FsZVk6IHJpYmJvblNjYWxlLFxuICAgICAgYW5nbGU6IDM2MCxcbiAgICAgIGR1cmF0aW9uOiA0MjAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICB9KTtcblxuICAgIC8vIDIuIEpveWZ1bCB2aWN0b3J5IGhvcCBvbiB3aW5uaW5nIGF0aGxldGVcbiAgICBjb25zdCBiYXNlWSA9IHRoaXMuYXRobGV0ZUJhc2VZWzBdID8/IHdpbm5lci55O1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB3aW5uZXIsXG4gICAgICB5OiBiYXNlWSAtIE1hdGgubWluKDM2LCB0aGlzLnNjYWxlLmhlaWdodCAqIDAuMDYpLFxuICAgICAgZHVyYXRpb246IDIxMCxcbiAgICAgIHlveW86IHRydWUsXG4gICAgICByZXBlYXQ6IDMsXG4gICAgICBlYXNlOiAnU2luZS5lYXNlT3V0JyxcbiAgICB9KTtcblxuICAgIC8vIDMuIENvbmZldHRpIGJ1cnN0ICsgc3BhcmtsaW5nIGdvbGQgcGFwZXIgc2hvd2VyIVxuICAgIHRoaXMuc3Bhd25Db25mZXR0aUFuZEdvbGRQYXBlcihjaGVzdFgsIGNoZXN0WSAtIDI1KTtcblxuICAgIC8vIDQuIEZsb2F0aW5nIHNjb3JlIHBvcHVwXG4gICAgY29uc3Qgc2NvcmVTdHIgPVxuICAgICAgbXVsdGlwbGllciA+IDEgPyBgKyR7cG9pbnRzQXdhcmRlZH0gKFx1MDBENyR7bXVsdGlwbGllcn0hKWAgOiBgKyR7cG9pbnRzQXdhcmRlZH1gO1xuICAgIGNvbnN0IHBvcCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjaGVzdFgsIGNoZXN0WSAtIDU4LCBzY29yZVN0ciwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICczMHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZlODY2JyxcbiAgICAgICAgc3Ryb2tlOiAnIzEwMjAzZScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDI2KTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBwb3AsXG4gICAgICB5OiBwb3AueSAtIDY0LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogMTE1MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHBvcC5kZXN0cm95KCksXG4gICAgfSk7XG5cbiAgICAvLyA1LiBPd2wgSG9vdCBCZWFtIHdoZW4gc3RhciBtdWx0aXBsaWVyIGFjdGl2YXRlcyFcbiAgICBpZiAodHJpZ2dlck93bEJlYW0pIHtcbiAgICAgIHRoaXMudHJpZ2dlck93bEhvb3RCZWFtKG11bHRpcGxpZXIpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnNldE93bFNwZWVjaCgnSG9vLWhvbyEgRXhhY3RcXG5ncmFtbWFyIHJpYmJvbiEnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJPd2xIb290QmVhbShtdWx0aXBsaWVyOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmhvb3RCZWFtVGltZXIgPSAyLjQ7XG4gICAgdGhpcy5zZXRPd2xTcGVlY2goYEhPTy1IT09UISBcdTAwRDcke211bHRpcGxpZXJ9XFxuU1RBUiBNVUxUSVBMSUVSIWApO1xuXG4gICAgLy8gT3dsIGV4Y2l0ZWQgZmxhcCBob3BcbiAgICBjb25zdCBvd2xTdGFydFkgPSB0aGlzLm93bC55O1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLm93bCxcbiAgICAgIHk6IG93bFN0YXJ0WSAtIDE4LFxuICAgICAgZHVyYXRpb246IDE4MCxcbiAgICAgIHlveW86IHRydWUsXG4gICAgICByZXBlYXQ6IDIsXG4gICAgICBlYXNlOiAnU2luZS5lYXNlT3V0JyxcbiAgICB9KTtcblxuICAgIC8vIERyYXcgYnJpZ2h0IGdvbGRlbi13aGl0ZSBiZWFtIHNoaW5pbmcgZG93biBvbnRvIHRoZSB3aW5uaW5nIDFzdC1wbGFjZSBwb2RpdW1cbiAgICB0aGlzLnJlZHJhd0hvb3RCZWFtKCk7XG4gICAgdGhpcy5ob290QmVhbS5zZXRBbHBoYSgwKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5ob290QmVhbSxcbiAgICAgIGFscGhhOiAwLjc4LFxuICAgICAgZHVyYXRpb246IDI0MCxcbiAgICAgIHlveW86IHRydWUsXG4gICAgICBob2xkOiAxNTUwLFxuICAgICAgZWFzZTogJ1NpbmUuZWFzZUluT3V0JyxcbiAgICB9KTtcblxuICAgIC8vIEZsb2F0aW5nIG11c2ljYWwgbm90ZXMgcmlzaW5nIGZyb20gdGhlIHdpbm5pbmcgcG9kaXVtXG4gICAgY29uc3Qgd2lubmVyID0gdGhpcy5hdGhsZXRlU3ByaXRlc1swXTtcbiAgICBjb25zdCBvcmlnaW5YID0gd2lubmVyID8gd2lubmVyLnggOiB0aGlzLnBvZGl1bS54O1xuICAgIGNvbnN0IG9yaWdpblkgPSB3aW5uZXIgPyB3aW5uZXIueSAtIDI0IDogdGhpcy5wb2RpdW0ueSAtIHRoaXMucG9kaXVtLmRpc3BsYXlIZWlnaHQ7XG4gICAgY29uc3Qgc3ltYm9scyA9IFsnXHUyNjZBJywgJ1x1MjY2QicsICdcdTI2MDUnLCAnXHUyNjZBJywgJ1x1MjY2QicsICdcdTI2MDUnLCAnXHUyNjZBJywgJ1x1MjY2QiddO1xuICAgIGNvbnN0IG5vdGVDb2xvcnMgPSBbJyNmZmU4NjYnLCAnIzcyZjJlYicsICcjZmY5NGMyJywgJyNmZmZmZmYnLCAnI2ZmZDE2NiddO1xuXG4gICAgc3ltYm9scy5mb3JFYWNoKChzeW0sIGlkeCkgPT4ge1xuICAgICAgY29uc3Qgbm90ZSA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KG9yaWdpblggKyAoaWR4IC0gMy41KSAqIDIyLCBvcmlnaW5ZIC0gaWR4ICogOCwgc3ltLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGAkezIyICsgKGlkeCAlIDMpICogNX1weGAsXG4gICAgICAgICAgY29sb3I6IG5vdGVDb2xvcnNbaWR4ICUgbm90ZUNvbG9ycy5sZW5ndGhdLFxuICAgICAgICAgIHN0cm9rZTogJyMxNDI2NGEnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgLnNldERlcHRoKDI0KTtcblxuICAgICAgdGhpcy5mbG9hdGluZ05vdGVzLnB1c2goe1xuICAgICAgICB0ZXh0OiBub3RlLFxuICAgICAgICB2eDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjQsXG4gICAgICAgIHZ5OiAtKDUyICsgTWF0aC5yYW5kb20oKSAqIDQ0KSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMS43ICsgTWF0aC5yYW5kb20oKSAqIDAuNixcbiAgICAgICAgYmFzZVg6IG5vdGUueCxcbiAgICAgICAgcGhhc2U6IGlkeCAqIDAuOSxcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdIb290QmVhbSgpOiB2b2lkIHtcbiAgICBjb25zdCB3aW5uZXIgPSB0aGlzLmF0aGxldGVTcHJpdGVzWzBdO1xuICAgIGNvbnN0IGN4ID0gd2lubmVyID8gd2lubmVyLnggOiB0aGlzLnBvZGl1bS54O1xuICAgIGNvbnN0IGJvdHRvbVkgPSB0aGlzLnBvZGl1bS55IC0gdGhpcy5wb2RpdW0uZGlzcGxheUhlaWdodCAqIDAuODg7XG4gICAgY29uc3QgdG9wVyA9IE1hdGgubWF4KDU0LCB0aGlzLnBvZGl1bS5kaXNwbGF5V2lkdGggKiAwLjIyKTtcbiAgICBjb25zdCBib3RXID0gTWF0aC5tYXgoMTE1LCB0aGlzLnBvZGl1bS5kaXNwbGF5V2lkdGggKiAwLjQ0KTtcblxuICAgIHRoaXMuaG9vdEJlYW0uY2xlYXIoKTtcbiAgICAvLyBPdXRlciBzb2Z0IGdvbGRlbiBiZWFtXG4gICAgdGhpcy5ob290QmVhbS5maWxsU3R5bGUoMHhmZmU4NzUsIDAuMzYpO1xuICAgIHRoaXMuaG9vdEJlYW0uYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5ob290QmVhbS5tb3ZlVG8oY3ggLSB0b3BXIC8gMiwgMCk7XG4gICAgdGhpcy5ob290QmVhbS5saW5lVG8oY3ggKyB0b3BXIC8gMiwgMCk7XG4gICAgdGhpcy5ob290QmVhbS5saW5lVG8oY3ggKyBib3RXIC8gMiwgYm90dG9tWSArIDMwKTtcbiAgICB0aGlzLmhvb3RCZWFtLmxpbmVUbyhjeCAtIGJvdFcgLyAyLCBib3R0b21ZICsgMzApO1xuICAgIHRoaXMuaG9vdEJlYW0uY2xvc2VQYXRoKCk7XG4gICAgdGhpcy5ob290QmVhbS5maWxsUGF0aCgpO1xuXG4gICAgLy8gSW5uZXIgYnJpZ2h0IHdoaXRlLWdvbGQgY29yZVxuICAgIHRoaXMuaG9vdEJlYW0uZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjQyKTtcbiAgICB0aGlzLmhvb3RCZWFtLmJlZ2luUGF0aCgpO1xuICAgIHRoaXMuaG9vdEJlYW0ubW92ZVRvKGN4IC0gdG9wVyAqIDAuMjgsIDApO1xuICAgIHRoaXMuaG9vdEJlYW0ubGluZVRvKGN4ICsgdG9wVyAqIDAuMjgsIDApO1xuICAgIHRoaXMuaG9vdEJlYW0ubGluZVRvKGN4ICsgYm90VyAqIDAuMjYsIGJvdHRvbVkgKyAyMCk7XG4gICAgdGhpcy5ob290QmVhbS5saW5lVG8oY3ggLSBib3RXICogMC4yNiwgYm90dG9tWSArIDIwKTtcbiAgICB0aGlzLmhvb3RCZWFtLmNsb3NlUGF0aCgpO1xuICAgIHRoaXMuaG9vdEJlYW0uZmlsbFBhdGgoKTtcbiAgfVxuXG4gIHBsYXlXcm9uZ1JpYmJvbkJvdW5jZShraW5kOiBDaG9pY2VLaW5kKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IHRhcmdldFggPSB0aGlzLnBvZGl1bS54O1xuICAgIGNvbnN0IHRhcmdldFkgPSB0aGlzLnBvZGl1bS55IC0gdGhpcy5wb2RpdW0uZGlzcGxheUhlaWdodCAqIDAuNzI7XG4gICAgY29uc3QgcmliYm9uU2NhbGUgPSBNYXRoLm1heCgwLjE4LCB0aGlzLnBvZGl1bS5zY2FsZVggKiAwLjM0KTtcblxuICAgIGNvbnN0IGJvdW5jZWQgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHcgKiAwLjUsIGggKiAwLjgsICdyaWJib25fYmFkZ2UnKVxuICAgICAgLnNldFNjYWxlKHJpYmJvblNjYWxlKVxuICAgICAgLnNldERlcHRoKDIyKTtcblxuICAgIC8vIFBoYXNlIDE6IEZseSB0byBwb2RpdW0sIHRoZW4gUGhhc2UgMjogU3ByaW5neSBib2luZyBib3VuY2UgcmlnaHQgb2ZmIVxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBib3VuY2VkLFxuICAgICAgeDogdGFyZ2V0WCxcbiAgICAgIHk6IHRhcmdldFksXG4gICAgICBkdXJhdGlvbjogMjEwLFxuICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIC8vIFBsYXlmdWwgc3F1YXNoIG9uIGltcGFjdFxuICAgICAgICBib3VuY2VkLnNldFNjYWxlKHJpYmJvblNjYWxlICogMS4yOCwgcmliYm9uU2NhbGUgKiAwLjcyKTtcbiAgICAgICAgY29uc3QgZGlyID0gTWF0aC5yYW5kb20oKSA8IDAuNSA/IC0xIDogMTtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBib3VuY2VkLFxuICAgICAgICAgIHg6IHRhcmdldFggKyBkaXIgKiBNYXRoLm1pbigyNjAsIHcgKiAwLjMpLFxuICAgICAgICAgIHk6IHRhcmdldFkgLSA2MCxcbiAgICAgICAgICBhbmdsZTogZGlyICogMzIwLFxuICAgICAgICAgIHNjYWxlWDogcmliYm9uU2NhbGUgKiAwLjksXG4gICAgICAgICAgc2NhbGVZOiByaWJib25TY2FsZSAqIDAuOSxcbiAgICAgICAgICBkdXJhdGlvbjogMzIwLFxuICAgICAgICAgIGVhc2U6ICdTaW5lLmVhc2VPdXQnLFxuICAgICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgICAgIHRhcmdldHM6IGJvdW5jZWQsXG4gICAgICAgICAgICAgIHk6IGggKyA2MCxcbiAgICAgICAgICAgICAgYW5nbGU6IGRpciAqIDY4MCxcbiAgICAgICAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgICAgICAgIGR1cmF0aW9uOiA0MjAsXG4gICAgICAgICAgICAgIGVhc2U6ICdRdWFkLmVhc2VJbicsXG4gICAgICAgICAgICAgIG9uQ29tcGxldGU6ICgpID0+IGJvdW5jZWQuZGVzdHJveSgpLFxuICAgICAgICAgICAgfSk7XG4gICAgICAgICAgfSxcbiAgICAgICAgfSk7XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgaWYgKGtpbmQgPT09ICdkb3VibGVfY29tcGFyYXRpdmUnKSB7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyMjAsIDAuMDA4KTtcbiAgICAgIHRoaXMuc2V0T3dsU3BlZWNoKCdUV0VFVCEgRm91bCFcXG5OZXZlciBtaXggLWVyICsgbW9yZSEnKTtcbiAgICAgIGNvbnN0IGZvdWxUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQodGFyZ2V0WCwgdGFyZ2V0WSAtIDQ1LCAnV0hJU1RMRSBGT1VMIScsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzI2cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmNTI0NycsXG4gICAgICAgICAgc3Ryb2tlOiAnI2ZmZmZmZicsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0RGVwdGgoMjYpO1xuXG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBmb3VsVGV4dCxcbiAgICAgICAgeTogZm91bFRleHQueSAtIDQ2LFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgZHVyYXRpb246IDEwNTAsXG4gICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gZm91bFRleHQuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2V0T3dsU3BlZWNoKCdCb2luZyEgQ2hlY2sgdGhlXFxucG9kaXVtIGNvdW50ICYgc3lsbGFibGVzIScpO1xuICAgICAgY29uc3QgYm9pbmdUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQodGFyZ2V0WCwgdGFyZ2V0WSAtIDQwLCAnQk9JTkchJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMjRweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZkMTY2JyxcbiAgICAgICAgICBzdHJva2U6ICcjMTYyNDQyJyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXREZXB0aCgyNik7XG5cbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGJvaW5nVGV4dCxcbiAgICAgICAgeTogYm9pbmdUZXh0LnkgLSA0MCxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIGR1cmF0aW9uOiA4NTAsXG4gICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gYm9pbmdUZXh0LmRlc3Ryb3koKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Db25mZXR0aUFuZEdvbGRQYXBlcihjeDogbnVtYmVyLCBjeTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgZmVzdGl2ZUNvbG9ycyA9IFsweGZmNGQ2ZCwgMHhmZmQxNjYsIDB4MDZkNmEwLCAweDExOGFiMiwgMHhiNTY1ZjcsIDB4ZmZmZmZmXTtcbiAgICBjb25zdCBnb2xkQ29sb3JzID0gWzB4ZmZlNTY2LCAweGZmYzMwMCwgMHhmZmYzYTEsIDB4ZjdiODAxXTtcblxuICAgIC8vIDEuIEJ1cnN0IGNvbmZldHRpIGFyb3VuZCBwb2RpdW1cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM0OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC1NYXRoLlBJICogMC45MiwgLU1hdGguUEkgKiAwLjA4KTtcbiAgICAgIGNvbnN0IHNwZWVkID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDE0MCwgMzIwKTtcbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKFxuICAgICAgICAgIGN4ICsgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0yNiwgMjYpLFxuICAgICAgICAgIGN5LFxuICAgICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oOCwgMTMpLFxuICAgICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oNSwgOSksXG4gICAgICAgICAgZmVzdGl2ZUNvbG9yc1tpICUgZmVzdGl2ZUNvbG9ycy5sZW5ndGhdXG4gICAgICAgIClcbiAgICAgICAgLnNldERlcHRoKDIzKTtcblxuICAgICAgdGhpcy5jb25mZXR0aS5wdXNoKHtcbiAgICAgICAgcmVjdCxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHJvdFNwZWVkOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTgsIDgpLFxuICAgICAgICB3b2JibGVQaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICB3b2JibGVTcGVlZDogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDQsIDgpLFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMS42LCAyLjUpLFxuICAgICAgICBpc0dvbGQ6IGZhbHNlLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gMi4gU3BhcmtsaW5nIGdvbGQgcGFwZXIgcmFpbmluZyBkb3duIGZyb20gdG9wIG9mIHN0YWRpdW1cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM2OyBpKyspIHtcbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKFxuICAgICAgICAgIFBoYXNlci5NYXRoLkZsb2F0QmV0d2Vlbih3ICogMC4xLCB3ICogMC45KSxcbiAgICAgICAgICBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTkwLCAtMTApLFxuICAgICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oOSwgMTUpLFxuICAgICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oNiwgMTEpLFxuICAgICAgICAgIGdvbGRDb2xvcnNbaSAlIGdvbGRDb2xvcnMubGVuZ3RoXVxuICAgICAgICApXG4gICAgICAgIC5zZXREZXB0aCgyNCk7XG5cbiAgICAgIHRoaXMuY29uZmV0dGkucHVzaCh7XG4gICAgICAgIHJlY3QsXG4gICAgICAgIHZ4OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTI4LCAyOCksXG4gICAgICAgIHZ5OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oOTAsIDE3MCksXG4gICAgICAgIHJvdFNwZWVkOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTYsIDYpLFxuICAgICAgICB3b2JibGVQaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICB3b2JibGVTcGVlZDogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDMuNSwgNi41KSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDIuMSwgMy4wKSxcbiAgICAgICAgaXNHb2xkOiB0cnVlLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgbGF5b3V0U2NlbmUoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmJnIHx8ICF0aGlzLnBvZGl1bSkgcmV0dXJuO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIC8vIDEuIFNjYWxlIHN0YWRpdW0gYmFja2dyb3VuZCB0byBjb3ZlciB2aWV3cG9ydCBjbGVhbmx5XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyAyMDQ4LCBoIC8gMTAyNCk7XG4gICAgdGhpcy5iZy5zZXRQb3NpdGlvbih3ICogMC41LCBoICogMC41KS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIFJlc2VydmUgYm90dG9tIHNwYWNlIGZvciB0aGUgYW5ub3VuY2VyIGNvbnNvbGUgJiByaWJib24gcmFjayAoY29tcGFjdCBvbiBzaG9ydCBwaG9uZXMpXG4gICAgY29uc3QgaXNTaG9ydCA9IGggPCA0NjA7XG4gICAgY29uc3QgYm90dG9tUmVzZXJ2ZSA9IGlzU2hvcnQgPyAxMzIgOiBNYXRoLm1pbigyMDUsIE1hdGgubWF4KDE2OCwgaCAqIDAuMjkpKTtcbiAgICBjb25zdCB0b3BSZXNlcnZlID0gaXNTaG9ydCA/IDUyIDogNzA7XG4gICAgY29uc3Qgc3RhZ2VIID0gTWF0aC5tYXgoMTYwLCBoIC0gYm90dG9tUmVzZXJ2ZSAtIHRvcFJlc2VydmUpO1xuXG4gICAgLy8gMi4gUG9zaXRpb24gcG9kaXVtIGNlbnRlcmVkIGhvcml6b250YWxseSwgc2xpZ2h0bHkgbGVmdCBvZiBPd2wgR3VydVxuICAgIGNvbnN0IHBvZGl1bVggPSB3IDwgNjQwID8gdyAqIDAuNDYgOiB3ICogMC40NTtcbiAgICBjb25zdCBwb2RpdW1Cb3R0b21ZID0gdG9wUmVzZXJ2ZSArIHN0YWdlSCAqIDAuOTQ7XG4gICAgY29uc3QgbWF4UG9kaXVtVyA9IE1hdGgubWluKHcgKiAwLjU2LCA0NjApO1xuICAgIGNvbnN0IG1heFBvZGl1bUggPSBzdGFnZUggKiAwLjQ2O1xuICAgIGNvbnN0IHBvZGl1bVNjYWxlID0gTWF0aC5taW4obWF4UG9kaXVtVyAvIDUxMiwgbWF4UG9kaXVtSCAvIDI1Nik7XG5cbiAgICB0aGlzLnBvZGl1bS5zZXRQb3NpdGlvbihwb2RpdW1YLCBwb2RpdW1Cb3R0b21ZKS5zZXRTY2FsZShwb2RpdW1TY2FsZSk7XG5cbiAgICBjb25zdCBwb2RXID0gNTEyICogcG9kaXVtU2NhbGU7XG4gICAgY29uc3QgcG9kSCA9IDI1NiAqIHBvZGl1bVNjYWxlO1xuICAgIGNvbnN0IHBvZExlZnQgPSBwb2RpdW1YIC0gcG9kVyAqIDAuNTtcbiAgICBjb25zdCBwb2RUb3AgPSBwb2RpdW1Cb3R0b21ZIC0gcG9kSDtcblxuICAgIHRoaXMucG9kaXVtUmVjdC5zZXRUbyhwb2RMZWZ0IC0gMjQsIHBvZFRvcCAtIHBvZEggKiAwLjksIHBvZFcgKyA0OCwgcG9kSCAqIDEuOSk7XG5cbiAgICAvLyBFeGFjdCB0aWVyIHRvcC1jZW50ZXJzIGZyb20gcG9kaXVtLnBuZyBtZXRhZGF0YSAoNTEyeDI1Nik6XG4gICAgLy8gMXN0IChjZW50ZXIpOiB4PTAuNTAsIHk9MjEvMjU2PTAuMDgyXG4gICAgLy8gMm5kIChsZWZ0KTogICB4PTg2LzUxMj0wLjE2OCwgeT04OC8yNTY9MC4zNDRcbiAgICAvLyAzcmQgKHJpZ2h0KTogIHg9NDI2LzUxMj0wLjgzMiwgeT0xMzAvMjU2PTAuNTA4XG4gICAgY29uc3QgdGllclNsb3RzID0gW1xuICAgICAgeyB4OiBwb2RMZWZ0ICsgcG9kVyAqIDAuNSwgeTogcG9kVG9wICsgcG9kSCAqIDAuMSB9LFxuICAgICAgeyB4OiBwb2RMZWZ0ICsgcG9kVyAqIDAuMTY4LCB5OiBwb2RUb3AgKyBwb2RIICogMC4zNjUgfSxcbiAgICAgIHsgeDogcG9kTGVmdCArIHBvZFcgKiAwLjgzMiwgeTogcG9kVG9wICsgcG9kSCAqIDAuNTMgfSxcbiAgICBdO1xuXG4gICAgLy8gU3BvdGxpZ2h0IHJpbmcgc2l0cyBvbiB0b3Agb2YgMXN0LXBsYWNlIHRpZXJcbiAgICB0aGlzLnNwb3RsaWdodFJpbmdcbiAgICAgIC5zZXRQb3NpdGlvbih0aWVyU2xvdHNbMF0ueCwgdGllclNsb3RzWzBdLnkgKyAyKVxuICAgICAgLnNldERpc3BsYXlTaXplKHBvZFcgKiAwLjI4LCBNYXRoLm1heCgxNCwgcG9kSCAqIDAuMSkpO1xuXG4gICAgLy8gQm9udXMgZ29sZGVuIGhhbG8gYmVoaW5kIDFzdC1wbGFjZSBhdGhsZXRlXG4gICAgdGhpcy5ib251c0hhbG9cbiAgICAgIC5zZXRQb3NpdGlvbih0aWVyU2xvdHNbMF0ueCwgdGllclNsb3RzWzBdLnkgLSBwb2RIICogMC40MilcbiAgICAgIC5zZXRSYWRpdXMoTWF0aC5tYXgoNzAsIHBvZFcgKiAwLjMyKSk7XG5cbiAgICAvLyBVbmlmb3JtIGF0aGxldGUgc2NhbGUgc28gYWxsIGNyZWF0dXJlcyBtYXRjaCBjbGVhbmx5IGFib3ZlIHBvZGl1bVxuICAgIGNvbnN0IGRlc2lyZWRBdGhsZXRlSCA9IE1hdGgubWluKHN0YWdlSCAqIDAuNTIsIHBvZEggKiAxLjE1KTtcbiAgICBjb25zdCBhdGhsZXRlU2NhbGUgPSBkZXNpcmVkQXRobGV0ZUggLyAzMjA7IC8vIG9wYXF1ZSBjaGFyYWN0ZXIgaGVpZ2h0IGlzIH4zMTVweCBpbnNpZGUgNTEycHggY2FudmFzXG5cbiAgICB0aGlzLmF0aGxldGVTcHJpdGVzLmZvckVhY2goKHNwLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHNsb3QgPSB0aWVyU2xvdHNbaWR4XSA/PyB0aWVyU2xvdHNbMF07XG4gICAgICBzcC5zZXRQb3NpdGlvbihzbG90LngsIHNsb3QueSkuc2V0U2NhbGUoYXRobGV0ZVNjYWxlKTtcbiAgICAgIHRoaXMuYXRobGV0ZUJhc2VZW2lkeF0gPSBzbG90Lnk7XG4gICAgfSk7XG5cbiAgICAvLyBHb2xkIFRyb3BoeSBiZXNpZGUgcG9kaXVtIGxlZnQgZHVyaW5nIGJvbnVzIHJvdW5kc1xuICAgIGNvbnN0IHRyb3BoeVNjYWxlID0gcG9kaXVtU2NhbGUgKiAwLjcyO1xuICAgIHRoaXMudHJvcGh5U3ByaXRlXG4gICAgICAuc2V0UG9zaXRpb24ocG9kTGVmdCAtIE1hdGgubWF4KDI2LCBwb2RXICogMC4xMiksIHBvZGl1bUJvdHRvbVkgLSA2KVxuICAgICAgLnNldFNjYWxlKHRyb3BoeVNjYWxlKTtcblxuICAgIC8vIEdyYW1tYXIgR3VydSBPd2wgb24gdGhlIHJpZ2h0IHNpZGUgb2YgdGhlIGZpZWxkXG4gICAgY29uc3Qgb3dsWCA9IE1hdGgubWluKHcgLSA3MiwgcG9kTGVmdCArIHBvZFcgKyBNYXRoLm1heCg2NiwgdyAqIDAuMTEpKTtcbiAgICBjb25zdCBvd2xTY2FsZSA9IGF0aGxldGVTY2FsZSAqIDAuOTg7XG4gICAgdGhpcy5vd2wuc2V0UG9zaXRpb24ob3dsWCwgcG9kaXVtQm90dG9tWSArIDIpLnNldFNjYWxlKG93bFNjYWxlKTtcblxuICAgIGNvbnN0IG93bFRvcFkgPSBwb2RpdW1Cb3R0b21ZIC0gMzE4ICogb3dsU2NhbGU7XG4gICAgdGhpcy5vd2xCdWJibGVDb250YWluZXIuc2V0UG9zaXRpb24oXG4gICAgICBNYXRoLm1pbih3IC0gODYsIE1hdGgubWF4KG93bFggLSAxMCwgcG9kTGVmdCArIHBvZFcgKyAyMCkpLFxuICAgICAgTWF0aC5tYXgodG9wUmVzZXJ2ZSArIDMyLCBvd2xUb3BZIC0gMjYpXG4gICAgKTtcblxuICAgIC8vIFBvZGl1bSBUYWcgc2l0cyBqdXN0IHVuZGVyIHBvZGl1bSBmcm9udCBlZGdlXG4gICAgdGhpcy5wb2RpdW1UYWdDb250YWluZXIuc2V0UG9zaXRpb24ocG9kaXVtWCwgcG9kaXVtQm90dG9tWSArIDE0KTtcbiAgICB0aGlzLnBvZGl1bVRhZ0NvbnRhaW5lci5zZXRWaXNpYmxlKCFpc1Nob3J0KTtcblxuICAgIC8vIFBsYWNlIHN0YWRpdW0gYmxlYWNoZXIgc3BlY3RhdG9ycyBhY3Jvc3MgdGhlIG1pZC1ibGVhY2hlciBiYW5kXG4gICAgY29uc3QgYmxlYWNoZXJZID0gaCAqIDAuNTI7XG4gICAgdGhpcy5jcm93ZFNwYXJrcy5mb3JFYWNoKChjcywgaWR4KSA9PiB7XG4gICAgICBjb25zdCBmcmFjID0gKGlkeCArIDAuNSkgLyB0aGlzLmNyb3dkU3BhcmtzLmxlbmd0aDtcbiAgICAgIGNvbnN0IHggPSB3ICogKDAuMDYgKyBmcmFjICogMC44OCk7XG4gICAgICBjb25zdCByb3dPZmZzZXQgPSAoaWR4ICUgMykgKiAoaXNTaG9ydCA/IDkgOiAxNCk7XG4gICAgICBjb25zdCBjdXJ2ZSA9IE1hdGguc2luKGZyYWMgKiBNYXRoLlBJKSAqIChpc1Nob3J0ID8gMTIgOiAyNCk7XG4gICAgICBjcy5iYXNlWSA9IGJsZWFjaGVyWSAtIHJvd09mZnNldCArIGN1cnZlO1xuICAgICAgY3MuZG90LnNldFBvc2l0aW9uKHgsIGNzLmJhc2VZKTtcbiAgICB9KTtcblxuICAgIGlmICh0aGlzLmhvb3RCZWFtVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLnJlZHJhd0hvb3RCZWFtKCk7XG4gICAgfVxuICB9XG5cbiAgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2ltVGltZSArPSBkdDtcblxuICAgIC8vIDEuIEdlbnRsZSBpZGxlIGJyZWF0aGluZy9ib2JiaW5nIGZvciBhdGhsZXRlcyAmIG93bFxuICAgIGlmICh0aGlzLmNlbGVicmF0aW9uVGltZXIgPD0gMCkge1xuICAgICAgdGhpcy5hdGhsZXRlU3ByaXRlcy5mb3JFYWNoKChzcCwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IGJhc2VZID0gdGhpcy5hdGhsZXRlQmFzZVlbaWR4XTtcbiAgICAgICAgaWYgKGJhc2VZICE9PSB1bmRlZmluZWQpIHtcbiAgICAgICAgICBjb25zdCBhbXAgPSBpZHggPT09IDAgPyA0LjUgOiAyLjU7XG4gICAgICAgICAgc3AueSA9IGJhc2VZIC0gTWF0aC5hYnMoTWF0aC5zaW4odGhpcy5zaW1UaW1lICogKDIuNiArIGlkeCAqIDAuNCkgKyBpZHgpKSAqIGFtcDtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY2VsZWJyYXRpb25UaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuY2VsZWJyYXRpb25UaW1lciAtIGR0KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zcG90bGlnaHRSaW5nKSB7XG4gICAgICBjb25zdCBwdWxzZSA9IDEgKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiA0LjIpICogMC4wNjtcbiAgICAgIHRoaXMuc3BvdGxpZ2h0UmluZy5zZXRTY2FsZShwdWxzZSwgcHVsc2UpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmJvbnVzSGFsbyAmJiB0aGlzLmJvbnVzSGFsby52aXNpYmxlKSB7XG4gICAgICBjb25zdCBiUHVsc2UgPSAxICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMy40KSAqIDAuMDg7XG4gICAgICB0aGlzLmJvbnVzSGFsby5zZXRTY2FsZShiUHVsc2UpO1xuICAgIH1cblxuICAgIC8vIDIuIENoZWVyaW5nIGNyb3dkIHdhdmVcbiAgICBjb25zdCBjaGVlckJvb3N0ID0gdGhpcy5jcm93ZENoZWVyVGltZXIgPiAwID8gMSA6IDA7XG4gICAgaWYgKHRoaXMuY3Jvd2RDaGVlclRpbWVyID4gMCkge1xuICAgICAgdGhpcy5jcm93ZENoZWVyVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmNyb3dkQ2hlZXJUaW1lciAtIGR0KTtcbiAgICB9XG4gICAgZm9yIChjb25zdCBjcyBvZiB0aGlzLmNyb3dkU3BhcmtzKSB7XG4gICAgICBjb25zdCBob3BBbXAgPSBjaGVlckJvb3N0ID8gMTEgOiAyLjI7XG4gICAgICBjb25zdCBzcGQgPSBjaGVlckJvb3N0ID8gY3Muc3BlZWQgKiAyLjUgOiBjcy5zcGVlZCAqIDAuNztcbiAgICAgIGNzLmRvdC55ID0gY3MuYmFzZVkgLSBNYXRoLmFicyhNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiBzcGQgKyBjcy5waGFzZSkpICogaG9wQW1wO1xuICAgIH1cblxuICAgIC8vIDMuIENvbmZldHRpICYgc3BhcmtsaW5nIGdvbGQgcGFwZXIgcGh5c2ljc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmNvbmZldHRpLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5jb25mZXR0aVtpXTtcbiAgICAgIHAubGlmZSArPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPj0gcC5tYXhMaWZlKSB7XG4gICAgICAgIHAucmVjdC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuY29uZmV0dGkuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHAudnkgKz0gKHAuaXNHb2xkID8gNzUgOiAzMjApICogZHQ7XG4gICAgICBwLnJlY3QueCArPSAocC52eCArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIHAud29iYmxlU3BlZWQgKyBwLndvYmJsZVBoYXNlKSAqIDMyKSAqIGR0O1xuICAgICAgcC5yZWN0LnkgKz0gcC52eSAqIGR0O1xuICAgICAgcC5yZWN0LnJvdGF0aW9uICs9IHAucm90U3BlZWQgKiBkdDtcbiAgICAgIC8vIFNwYXJrbGUgc2hpbW1lciBvbiBnb2xkIHBhcGVyXG4gICAgICBpZiAocC5pc0dvbGQpIHtcbiAgICAgICAgcC5yZWN0LnNjYWxlWCA9IDAuMzUgKyAwLjY1ICogTWF0aC5hYnMoTWF0aC5jb3ModGhpcy5zaW1UaW1lICogOSArIHAud29iYmxlUGhhc2UpKTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGZhZGUgPSAxIC0gTWF0aC5tYXgoMCwgKHAubGlmZSAtIHAubWF4TGlmZSAqIDAuNykgLyAocC5tYXhMaWZlICogMC4zKSk7XG4gICAgICBwLnJlY3Quc2V0QWxwaGEoZmFkZSk7XG4gICAgfVxuXG4gICAgLy8gNC4gRmxvYXRpbmcgbXVzaWNhbCBub3RlcyBmcm9tIE93bCBIb290IEJlYW1cbiAgICBmb3IgKGxldCBpID0gdGhpcy5mbG9hdGluZ05vdGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBuID0gdGhpcy5mbG9hdGluZ05vdGVzW2ldO1xuICAgICAgbi5saWZlICs9IGR0O1xuICAgICAgaWYgKG4ubGlmZSA+PSBuLm1heExpZmUpIHtcbiAgICAgICAgbi50ZXh0LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5mbG9hdGluZ05vdGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBuLnRleHQueSArPSBuLnZ5ICogZHQ7XG4gICAgICBuLnRleHQueCA9IG4uYmFzZVggKyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiA0LjUgKyBuLnBoYXNlKSAqIDE4O1xuICAgICAgY29uc3QgYWxwaGEgPSAxIC0gTWF0aC5tYXgoMCwgKG4ubGlmZSAtIG4ubWF4TGlmZSAqIDAuNikgLyAobi5tYXhMaWZlICogMC40KSk7XG4gICAgICBuLnRleHQuc2V0QWxwaGEoYWxwaGEpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmhvb3RCZWFtVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmhvb3RCZWFtVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmhvb3RCZWFtVGltZXIgLSBkdCk7XG4gICAgfVxuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IEdhbWVTbmFwc2hvdCwgUmliYm9uQ2hvaWNlLCBSb3VuZFNwZWMgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkQ2FsbGJhY2tzIHtcbiAgb25TdGFydDogKCkgPT4gdm9pZDtcbiAgb25SZXBsYXk6ICgpID0+IHZvaWQ7XG4gIG9uU2VsZWN0UmliYm9uOiAoY2hvaWNlSW5kZXg6IG51bWJlcikgPT4gdm9pZDtcbiAgb25OZXh0Um91bmQ6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdm9pZDtcbiAgaXNQb2ludE92ZXJQb2RpdW06IChjbGllbnRYOiBudW1iZXIsIGNsaWVudFk6IG51bWJlcikgPT4gYm9vbGVhbjtcbn1cblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIHVpTGF5ZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3VtbWFyeU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0blN0YXJ0OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXBsYXk6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGU6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk5leHQ6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgaHVkUm91bmQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFNjb3JlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRNdWx0aXBsaWVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRUcm9waHlQaWxsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0cm9waHlQaXBzOiBIVE1MRWxlbWVudFtdO1xuXG4gIHByaXZhdGUgcHJvbXB0Q2FyZDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2hpcEdyb3VwOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBjaGlwQmFzZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2hpcFN5bGxhYmxlczogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2hpcElycmVndWxhcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2hpcEJvbnVzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBhbm5vdW5jZXJTZW50ZW5jZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcmliYm9uUmFjazogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBmZWVkYmFja0Jhbm5lcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZmVlZGJhY2tJY29uOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmZWVkYmFja1RpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBmZWVkYmFja0JvZHk6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgc3VtbWFyeVN0YXJzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1tYXJ5TWVzc2FnZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3VtU2NvcmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN1bUFjY3VyYWN5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdW1TdHJlYWs6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgcmliYm9uQnV0dG9uczogSFRNTEJ1dHRvbkVsZW1lbnRbXSA9IFtdO1xuICBwcml2YXRlIGNhbGxiYWNrczogSHVkQ2FsbGJhY2tzO1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogSHVkQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG5cbiAgICB0aGlzLnVpTGF5ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktbGF5ZXInKSE7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgICB0aGlzLnN1bW1hcnlPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktb3ZlcmxheScpITtcbiAgICB0aGlzLmJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuUmVwbGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXBsYXknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0bk5leHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuaHVkUm91bmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJvdW5kJykhO1xuICAgIHRoaXMuaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICAgIHRoaXMuaHVkTXVsdGlwbGllciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbXVsdGlwbGllcicpITtcbiAgICB0aGlzLmh1ZFRyb3BoeVBpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRyb3BoeS1waWxsJykhO1xuICAgIHRoaXMudHJvcGh5UGlwcyA9IEFycmF5LmZyb20oZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbCgnI3Ryb3BoeS1waXBzIC50cm9waHktcGlwJykpO1xuXG4gICAgdGhpcy5wcm9tcHRDYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Byb21wdC1jYXJkJykhO1xuICAgIHRoaXMuY2hpcEdyb3VwID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NoaXAtZ3JvdXAnKSE7XG4gICAgdGhpcy5jaGlwQmFzZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaGlwLWJhc2UnKSE7XG4gICAgdGhpcy5jaGlwU3lsbGFibGVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NoaXAtc3lsbGFibGVzJykhO1xuICAgIHRoaXMuY2hpcElycmVndWxhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaGlwLWlycmVndWxhcicpITtcbiAgICB0aGlzLmNoaXBCb251cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaGlwLWJvbnVzJykhO1xuICAgIHRoaXMuYW5ub3VuY2VyU2VudGVuY2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYW5ub3VuY2VyLXNlbnRlbmNlJykhO1xuICAgIHRoaXMucmliYm9uUmFjayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyaWJib24tcmFjaycpITtcblxuICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZmVlZGJhY2stYmFubmVyJykhO1xuICAgIHRoaXMuZmVlZGJhY2tJY29uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZlZWRiYWNrLWljb24nKSE7XG4gICAgdGhpcy5mZWVkYmFja1RpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZlZWRiYWNrLXRpdGxlJykhO1xuICAgIHRoaXMuZmVlZGJhY2tCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZlZWRiYWNrLWJvZHknKSE7XG5cbiAgICB0aGlzLnN1bW1hcnlTdGFycyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LXN0YXJzJykhO1xuICAgIHRoaXMuc3VtbWFyeU1lc3NhZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1tZXNzYWdlJykhO1xuICAgIHRoaXMuc3VtU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLXNjb3JlJykhO1xuICAgIHRoaXMuc3VtQWNjdXJhY3kgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtLWFjY3VyYWN5JykhO1xuICAgIHRoaXMuc3VtU3RyZWFrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bS1zdHJlYWsnKSE7XG5cbiAgICAvLyBLZWVwIHN0YXJ0IGJ1dHRvbiBkaXNhYmxlZCB1bnRpbCBQaGFzZXIgc2NlbmUgZmluaXNoZXMgY3JlYXRlKClcbiAgICB0aGlzLmJ0blN0YXJ0LmRpc2FibGVkID0gdHJ1ZTtcblxuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0KCkpO1xuICAgIHRoaXMuYnRuUmVwbGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25SZXBsYXkoKSk7XG4gICAgdGhpcy5idG5OZXh0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25OZXh0Um91bmQoKSk7XG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVNdXRlKCkpO1xuICB9XG5cbiAgc2V0UmVhZHkoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5kaXNhYmxlZCA9IGZhbHNlO1xuICB9XG5cbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG4gIH1cblxuICBzaG93VGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy51aUxheWVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBzaG93R2FtZXBsYXkoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zdW1tYXJ5T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnVpTGF5ZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICB1cGRhdGVIdWQoc3RhdGU6IEdhbWVTbmFwc2hvdCk6IHZvaWQge1xuICAgIHRoaXMuaHVkUm91bmQudGV4dENvbnRlbnQgPSBzdGF0ZS5pc0JvbnVzUm91bmRcbiAgICAgID8gJ0JPTlVTJ1xuICAgICAgOiBgJHtNYXRoLm1pbihzdGF0ZS5yb3VuZEluZGV4ICsgMSwgc3RhdGUudG90YWxSb3VuZHMpfS8ke3N0YXRlLnRvdGFsUm91bmRzfWA7XG4gICAgdGhpcy5odWRTY29yZS50ZXh0Q29udGVudCA9IGAke3N0YXRlLnNjb3JlfWA7XG4gICAgdGhpcy5odWRNdWx0aXBsaWVyLnRleHRDb250ZW50ID0gYFx1MDBENyR7c3RhdGUubXVsdGlwbGllcn1gO1xuXG4gICAgdGhpcy50cm9waHlQaXBzLmZvckVhY2goKHBpcCwgaWR4KSA9PiB7XG4gICAgICBwaXAuY2xhc3NMaXN0LnRvZ2dsZSgnZmlsbGVkJywgaWR4IDwgc3RhdGUudHJvcGh5Q2hhcmdlIHx8IHN0YXRlLmlzQm9udXNSb3VuZCk7XG4gICAgfSk7XG4gICAgdGhpcy5odWRUcm9waHlQaWxsLmNsYXNzTGlzdC50b2dnbGUoJ2JvbnVzLWFjdGl2ZScsIHN0YXRlLmlzQm9udXNSb3VuZCk7XG4gIH1cblxuICByZW5kZXJSb3VuZChyb3VuZDogUm91bmRTcGVjKTogdm9pZCB7XG4gICAgdGhpcy5oaWRlRmVlZGJhY2soKTtcbiAgICB0aGlzLnByb21wdENhcmQuY2xhc3NMaXN0LnRvZ2dsZSgnYm9udXMtcm91bmQnLCBCb29sZWFuKHJvdW5kLmlzQm9udXMpKTtcblxuICAgIC8vIEdyb3VwIFNpemUgY2hpcFxuICAgIHRoaXMuY2hpcEdyb3VwLnRleHRDb250ZW50ID1cbiAgICAgIHJvdW5kLmdyb3VwU2l6ZSA9PT0gMlxuICAgICAgICA/ICcyIEF0aGxldGVzIFx1MjAyMiBDb21wYXJhdGl2ZSdcbiAgICAgICAgOiAnMyBBdGhsZXRlcyBcdTIwMjIgU3VwZXJsYXRpdmUnO1xuICAgIHRoaXMuY2hpcEdyb3VwLmNsYXNzTGlzdC50b2dnbGUoJ3N1cGVybGF0aXZlJywgcm91bmQuZ3JvdXBTaXplID09PSAzKTtcblxuICAgIC8vIEJhc2UgV29yZCBjaGlwXG4gICAgdGhpcy5jaGlwQmFzZS50ZXh0Q29udGVudCA9IGAke3JvdW5kLmJhc2VXb3JkfSAoJHtyb3VuZC5wYXJ0T2ZTcGVlY2h9KWA7XG5cbiAgICAvLyBTeWxsYWJsZSBpbmRpY2F0b3Igd2l0aCB2aXN1YWwgYmVhdCBkb3RzXG4gICAgY29uc3QgZG90cyA9ICdcdTI1Q0YgJy5yZXBlYXQocm91bmQuc3lsbGFibGVzKS50cmltKCk7XG4gICAgY29uc3Qgc3lsV29yZCA9IHJvdW5kLnN5bGxhYmxlcyA9PT0gMSA/ICcxIFN5bGxhYmxlJyA6IGAke3JvdW5kLnN5bGxhYmxlc30gU3lsbGFibGVzYDtcbiAgICB0aGlzLmNoaXBTeWxsYWJsZXMudGV4dENvbnRlbnQgPSBgJHtkb3RzfSAke3N5bFdvcmR9ICgke3JvdW5kLnN5bGxhYmxlRGlzcGxheX0pYDtcblxuICAgIHRoaXMuY2hpcElycmVndWxhci5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhcm91bmQuaXNJcnJlZ3VsYXIpO1xuICAgIHRoaXMuY2hpcEJvbnVzLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFyb3VuZC5pc0JvbnVzKTtcblxuICAgIC8vIEFubm91bmNlciBzZW50ZW5jZSB3aXRoIGdsb3dpbmcgYmxhbmtcbiAgICB0aGlzLmFubm91bmNlclNlbnRlbmNlLmlubmVySFRNTCA9IGAke3RoaXMuZXNjYXBlSHRtbChyb3VuZC5zZW50ZW5jZUJlZm9yZSl9IDxzcGFuIGNsYXNzPVwic2VudGVuY2UtYmxhbmtcIiBpZD1cInNlbnRlbmNlLWJsYW5rXCI+X19fX188L3NwYW4+ICR7dGhpcy5lc2NhcGVIdG1sKHJvdW5kLnNlbnRlbmNlQWZ0ZXIpfWA7XG5cbiAgICAvLyBCdWlsZCA0IHJpYmJvbiBidXR0b25zIChzdXBwb3J0cyBib3RoIGNsaWNrL3RhcCBhbmQgZHJhZy10by1wb2RpdW0pXG4gICAgdGhpcy5yaWJib25SYWNrLmlubmVySFRNTCA9ICcnO1xuICAgIHRoaXMucmliYm9uQnV0dG9ucyA9IFtdO1xuXG4gICAgcm91bmQuY2hvaWNlcy5mb3JFYWNoKChjaG9pY2UsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgYnRuLmNsYXNzTmFtZSA9ICdyaWJib24tYnRuJztcbiAgICAgIGJ0bi5kYXRhc2V0LmNob2ljZUluZGV4ID0gU3RyaW5nKGlkeCk7XG4gICAgICBidG4uaW5uZXJIVE1MID0gYFxuICAgICAgICA8c3BhbiBjbGFzcz1cInJpYmJvbi1ob3RrZXlcIj4ke2lkeCArIDF9PC9zcGFuPlxuICAgICAgICA8aW1nIGNsYXNzPVwicmliYm9uLWljb25cIiBzcmM9XCJhc3NldHMvc3ByaXRlcy9yaWJib25fYmFkZ2UucG5nXCIgYWx0PVwiXCIgZHJhZ2dhYmxlPVwiZmFsc2VcIiAvPlxuICAgICAgICA8c3BhbiBjbGFzcz1cInJpYmJvbi1sYWJlbFwiPiR7dGhpcy5lc2NhcGVIdG1sKGNob2ljZS5sYWJlbCl9PC9zcGFuPlxuICAgICAgYDtcbiAgICAgIHRoaXMuYXR0YWNoUmliYm9uSW50ZXJhY3Rpb24oYnRuLCBpZHgpO1xuICAgICAgdGhpcy5yaWJib25SYWNrLmFwcGVuZENoaWxkKGJ0bik7XG4gICAgICB0aGlzLnJpYmJvbkJ1dHRvbnMucHVzaChidG4pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBhdHRhY2hSaWJib25JbnRlcmFjdGlvbihidG46IEhUTUxCdXR0b25FbGVtZW50LCBjaG9pY2VJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgbGV0IHN0YXJ0WCA9IDA7XG4gICAgbGV0IHN0YXJ0WSA9IDA7XG4gICAgbGV0IGRyYWdnaW5nID0gZmFsc2U7XG4gICAgbGV0IGdob3N0OiBIVE1MRWxlbWVudCB8IG51bGwgPSBudWxsO1xuXG4gICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgKGV2KSA9PiB7XG4gICAgICBpZiAoYnRuLmRpc2FibGVkKSByZXR1cm47XG4gICAgICBzdGFydFggPSBldi5jbGllbnRYO1xuICAgICAgc3RhcnRZID0gZXYuY2xpZW50WTtcbiAgICAgIGRyYWdnaW5nID0gZmFsc2U7XG4gICAgICBidG4uc2V0UG9pbnRlckNhcHR1cmUoZXYucG9pbnRlcklkKTtcbiAgICB9KTtcblxuICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChldikgPT4ge1xuICAgICAgaWYgKGJ0bi5kaXNhYmxlZCB8fCAhYnRuLmhhc1BvaW50ZXJDYXB0dXJlKGV2LnBvaW50ZXJJZCkpIHJldHVybjtcbiAgICAgIGNvbnN0IGR4ID0gZXYuY2xpZW50WCAtIHN0YXJ0WDtcbiAgICAgIGNvbnN0IGR5ID0gZXYuY2xpZW50WSAtIHN0YXJ0WTtcbiAgICAgIGlmICghZHJhZ2dpbmcgJiYgTWF0aC5oeXBvdChkeCwgZHkpID4gMTQpIHtcbiAgICAgICAgZHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgICBnaG9zdCA9IGJ0bi5jbG9uZU5vZGUodHJ1ZSkgYXMgSFRNTEVsZW1lbnQ7XG4gICAgICAgIGdob3N0LnN0eWxlLnBvc2l0aW9uID0gJ2ZpeGVkJztcbiAgICAgICAgZ2hvc3Quc3R5bGUuekluZGV4ID0gJzUwJztcbiAgICAgICAgZ2hvc3Quc3R5bGUucG9pbnRlckV2ZW50cyA9ICdub25lJztcbiAgICAgICAgZ2hvc3Quc3R5bGUud2lkdGggPSBgJHtidG4ub2Zmc2V0V2lkdGh9cHhgO1xuICAgICAgICBnaG9zdC5zdHlsZS5vcGFjaXR5ID0gJzAuOTInO1xuICAgICAgICBnaG9zdC5zdHlsZS50cmFuc2Zvcm0gPSAndHJhbnNsYXRlKC01MCUsIC01MCUpIHNjYWxlKDEuMDYpJztcbiAgICAgICAgZG9jdW1lbnQuYm9keS5hcHBlbmRDaGlsZChnaG9zdCk7XG4gICAgICB9XG4gICAgICBpZiAoZHJhZ2dpbmcgJiYgZ2hvc3QpIHtcbiAgICAgICAgZ2hvc3Quc3R5bGUubGVmdCA9IGAke2V2LmNsaWVudFh9cHhgO1xuICAgICAgICBnaG9zdC5zdHlsZS50b3AgPSBgJHtldi5jbGllbnRZfXB4YDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGNvbnN0IGZpbmlzaFBvaW50ZXIgPSAoZXY6IFBvaW50ZXJFdmVudCwgY2FuY2VsbGVkOiBib29sZWFuKSA9PiB7XG4gICAgICBpZiAoZ2hvc3QpIHtcbiAgICAgICAgZ2hvc3QucmVtb3ZlKCk7XG4gICAgICAgIGdob3N0ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChidG4uaGFzUG9pbnRlckNhcHR1cmUoZXYucG9pbnRlcklkKSkge1xuICAgICAgICBidG4ucmVsZWFzZVBvaW50ZXJDYXB0dXJlKGV2LnBvaW50ZXJJZCk7XG4gICAgICB9XG4gICAgICBpZiAoY2FuY2VsbGVkIHx8IGJ0bi5kaXNhYmxlZCkgcmV0dXJuO1xuICAgICAgaWYgKCFkcmFnZ2luZykge1xuICAgICAgICAvLyBDcmlzcCB0YXAgLyBjbGljayBhd2FyZHMgcmliYm9uIGltbWVkaWF0ZWx5XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU2VsZWN0UmliYm9uKGNob2ljZUluZGV4KTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5jYWxsYmFja3MuaXNQb2ludE92ZXJQb2RpdW0oZXYuY2xpZW50WCwgZXYuY2xpZW50WSkpIHtcbiAgICAgICAgLy8gRHJhZ2dlZCAmIGRyb3BwZWQgZGlyZWN0bHkgb250byB0aGUgcG9kaXVtIVxuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdFJpYmJvbihjaG9pY2VJbmRleCk7XG4gICAgICB9XG4gICAgICBkcmFnZ2luZyA9IGZhbHNlO1xuICAgIH07XG5cbiAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgKGV2KSA9PiBmaW5pc2hQb2ludGVyKGV2LCBmYWxzZSkpO1xuICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyY2FuY2VsJywgKGV2KSA9PiBmaW5pc2hQb2ludGVyKGV2LCB0cnVlKSk7XG4gIH1cblxuICBtYXJrQ2hvaWNlUmVzdWx0KFxuICAgIGNob2ljZUluZGV4OiBudW1iZXIsXG4gICAgY2hvaWNlOiBSaWJib25DaG9pY2UsXG4gICAgaXNMYXN0Um91bmQ6IGJvb2xlYW4sXG4gICAgYm9udXNVbmxvY2tlZE5leHQ6IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgY29uc3QgYnRuID0gdGhpcy5yaWJib25CdXR0b25zW2Nob2ljZUluZGV4XTtcbiAgICBpZiAoY2hvaWNlLmtpbmQgPT09ICdjb3JyZWN0Jykge1xuICAgICAgdGhpcy5yaWJib25CdXR0b25zLmZvckVhY2goKGIpID0+IChiLmRpc2FibGVkID0gdHJ1ZSkpO1xuICAgICAgaWYgKGJ0bikgYnRuLmNsYXNzTGlzdC5hZGQoJ2NvcnJlY3QtcGlja2VkJyk7XG5cbiAgICAgIGNvbnN0IGJsYW5rID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NlbnRlbmNlLWJsYW5rJyk7XG4gICAgICBpZiAoYmxhbmspIHtcbiAgICAgICAgYmxhbmsudGV4dENvbnRlbnQgPSBjaG9pY2UubGFiZWw7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJywgJ3doaXN0bGUtZm91bCcpO1xuICAgICAgdGhpcy5mZWVkYmFja0Jhbm5lci5jbGFzc0xpc3QuYWRkKCdjb3JyZWN0LWJhbm5lcicpO1xuICAgICAgdGhpcy5mZWVkYmFja0ljb24udGV4dENvbnRlbnQgPSBib251c1VubG9ja2VkTmV4dCA/ICdcdUQ4M0NcdURGQzYnIDogJ1x1RDgzQ1x1REZDNSc7XG4gICAgICB0aGlzLmZlZWRiYWNrVGl0bGUudGV4dENvbnRlbnQgPSBib251c1VubG9ja2VkTmV4dFxuICAgICAgICA/ICdHb2xkIFRyb3BoeSBCb251cyBSb3VuZCBVbmxvY2tlZCEnXG4gICAgICAgIDogJ0NoYW1waW9uIFJpYmJvbiBBd2FyZGVkISc7XG4gICAgICB0aGlzLmZlZWRiYWNrQm9keS50ZXh0Q29udGVudCA9IGNob2ljZS5leHBsYW5hdGlvbjtcbiAgICAgIHRoaXMuYnRuTmV4dC50ZXh0Q29udGVudCA9IGlzTGFzdFJvdW5kXG4gICAgICAgID8gJ1NlZSBGaW5hbCBSZXN1bHRzIFx1MjVCNidcbiAgICAgICAgOiBib251c1VubG9ja2VkTmV4dFxuICAgICAgICA/ICdHb2xkIEJvbnVzIFJvdW5kIFx1MjVCNidcbiAgICAgICAgOiAnTmV4dCBSb3VuZCBcdTI1QjYnO1xuICAgICAgdGhpcy5idG5OZXh0LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICBpZiAoYnRuKSB7XG4gICAgICAgIGJ0bi5kaXNhYmxlZCA9IHRydWU7XG4gICAgICAgIGJ0bi5jbGFzc0xpc3QuYWRkKCd3cm9uZy11c2VkJyk7XG4gICAgICB9XG4gICAgICB0aGlzLmZlZWRiYWNrQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicsICdjb3JyZWN0LWJhbm5lcicpO1xuICAgICAgY29uc3QgaXNGb3VsID0gY2hvaWNlLmtpbmQgPT09ICdkb3VibGVfY29tcGFyYXRpdmUnO1xuICAgICAgdGhpcy5mZWVkYmFja0Jhbm5lci5jbGFzc0xpc3QudG9nZ2xlKCd3aGlzdGxlLWZvdWwnLCBpc0ZvdWwpO1xuICAgICAgdGhpcy5mZWVkYmFja0ljb24udGV4dENvbnRlbnQgPSBpc0ZvdWwgPyAnXHVEODNEXHVEQ0UzJyA6ICdcdUQ4M0VcdUREODknO1xuICAgICAgdGhpcy5mZWVkYmFja1RpdGxlLnRleHRDb250ZW50ID0gaXNGb3VsXG4gICAgICAgID8gJ1JlZmVyZWUgV2hpc3RsZSBcdTIwMTQgRG91YmxlIENvbXBhcmF0aXZlIEZvdWwhJ1xuICAgICAgICA6ICdSaWJib24gQm91bmNlZCBPZmYhIFRyeSBBbm90aGVyISc7XG4gICAgICB0aGlzLmZlZWRiYWNrQm9keS50ZXh0Q29udGVudCA9IGNob2ljZS5leHBsYW5hdGlvbjtcbiAgICAgIHRoaXMuYnRuTmV4dC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gIH1cblxuICBoaWRlRmVlZGJhY2soKTogdm9pZCB7XG4gICAgdGhpcy5mZWVkYmFja0Jhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmJ0bk5leHQuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBzaG93U3VtbWFyeShzdGF0ZTogR2FtZVNuYXBzaG90KTogdm9pZCB7XG4gICAgdGhpcy51aUxheWVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc3VtbWFyeU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICBjb25zdCBhY2N1cmFjeSA9XG4gICAgICBzdGF0ZS5hdHRlbXB0Q291bnQgPiAwXG4gICAgICAgID8gTWF0aC5yb3VuZCgoc3RhdGUuY29ycmVjdENvdW50IC8gc3RhdGUuYXR0ZW1wdENvdW50KSAqIDEwMClcbiAgICAgICAgOiAxMDA7XG4gICAgY29uc3Qgc3RhcnMgPSBhY2N1cmFjeSA+PSA4OCA/IDMgOiBhY2N1cmFjeSA+PSA2OCA/IDIgOiAxO1xuXG4gICAgdGhpcy5zdW1tYXJ5U3RhcnMudGV4dENvbnRlbnQgPSAnXHUyNjA1Jy5yZXBlYXQoc3RhcnMpICsgJ1x1MjYwNicucmVwZWF0KDMgLSBzdGFycyk7XG4gICAgdGhpcy5zdW1tYXJ5TWVzc2FnZS50ZXh0Q29udGVudCA9XG4gICAgICBzdGFycyA9PT0gM1xuICAgICAgICA/IGBHb2xkLU1lZGFsIEFubm91bmNlciEgWW91IGNsZWFyZWQgJHtzdGF0ZS5ib251c1JvdW5kc0NsZWFyZWR9IEdvbGQgVHJvcGh5IEJvbnVzIFJvdW5kJHtzdGF0ZS5ib251c1JvdW5kc0NsZWFyZWQgPT09IDEgPyAnJyA6ICdzJ30hYFxuICAgICAgICA6IHN0YXJzID09PSAyXG4gICAgICAgID8gJ1NpbHZlci1NZWRhbCBHcmFtbWFyIFBybyEgS2VlcCB3YXRjaGluZyBzeWxsYWJsZSBjb3VudHMgYW5kIGdyb3VwIHNpemVzISdcbiAgICAgICAgOiAnR3JlYXQgd2FybXVwISBSZW1lbWJlcjogMiBhdGhsZXRlcyA9IC1lci9tb3JlLCAzKyA9IC1lc3QvbW9zdCEnO1xuXG4gICAgdGhpcy5zdW1TY29yZS50ZXh0Q29udGVudCA9IGAke3N0YXRlLnNjb3JlfWA7XG4gICAgdGhpcy5zdW1BY2N1cmFjeS50ZXh0Q29udGVudCA9IGAke2FjY3VyYWN5fSVgO1xuICAgIHRoaXMuc3VtU3RyZWFrLnRleHRDb250ZW50ID0gYCR7c3RhdGUuYmVzdFN0cmVha31gO1xuICB9XG5cbiAgcHJpdmF0ZSBlc2NhcGVIdG1sKHN0cjogc3RyaW5nKTogc3RyaW5nIHtcbiAgICByZXR1cm4gc3RyXG4gICAgICAucmVwbGFjZSgvJi9nLCAnJmFtcDsnKVxuICAgICAgLnJlcGxhY2UoLzwvZywgJyZsdDsnKVxuICAgICAgLnJlcGxhY2UoLz4vZywgJyZndDsnKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFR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
