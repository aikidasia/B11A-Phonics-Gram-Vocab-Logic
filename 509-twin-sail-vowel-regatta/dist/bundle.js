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

  // ../tmp/pf-build-phaser-shim-pZ7IwC/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-pZ7IwC/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/RegattaScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/types.ts
  var LEFT_VOWELS = ["a", "e", "o"];
  var RIGHT_VOWELS = ["i", "a", "u", "w"];

  // src/words.ts
  var WORD_BANK = [
    // ai
    { word: "SAIL", prefix: "S", team: "ai", suffix: "L", clue: "Catches the wind on a boat" },
    { word: "RAIN", prefix: "R", team: "ai", suffix: "N", clue: "Drops falling from storm clouds" },
    { word: "TRAIN", prefix: "TR", team: "ai", suffix: "N", clue: "Rides along metal tracks" },
    { word: "SNAIL", prefix: "SN", team: "ai", suffix: "L", clue: "Slow creature with a spiral shell" },
    { word: "CHAIN", prefix: "CH", team: "ai", suffix: "N", clue: "Metal links holding an anchor" },
    { word: "PAIL", prefix: "P", team: "ai", suffix: "L", clue: "Bucket for sand and water" },
    { word: "MAIL", prefix: "M", team: "ai", suffix: "L", clue: "Letters sent in a postbox" },
    // ea
    { word: "BEACH", prefix: "B", team: "ea", suffix: "CH", clue: "Warm sandy ocean shore" },
    { word: "LEAF", prefix: "L", team: "ea", suffix: "F", clue: "Grows green on a tree branch" },
    { word: "PEACH", prefix: "P", team: "ea", suffix: "CH", clue: "Sweet fuzzy summer fruit" },
    { word: "DREAM", prefix: "DR", team: "ea", suffix: "M", clue: "Story you see while sleeping" },
    { word: "TEAM", prefix: "T", team: "ea", suffix: "M", clue: "Crew sailing together" },
    { word: "SEA", prefix: "S", team: "ea", suffix: "", clue: "Big salty ocean water" },
    { word: "SEAL", prefix: "S", team: "ea", suffix: "L", clue: "Playful whiskered ocean swimmer" },
    // oa
    { word: "BOAT", prefix: "B", team: "oa", suffix: "T", clue: "Floats and sails on water" },
    { word: "SOAP", prefix: "S", team: "oa", suffix: "P", clue: "Makes bubbles to wash hands" },
    { word: "GOAT", prefix: "G", team: "oa", suffix: "T", clue: "Farm animal with little horns" },
    { word: "FLOAT", prefix: "FL", team: "oa", suffix: "T", clue: "Stay up on top of the waves" },
    { word: "TOAST", prefix: "T", team: "oa", suffix: "ST", clue: "Warm crispy breakfast bread" },
    { word: "COAST", prefix: "C", team: "oa", suffix: "ST", clue: "Land right beside the ocean" },
    { word: "COAT", prefix: "C", team: "oa", suffix: "T", clue: "Warm jacket for chilly breezes" },
    // oi
    { word: "COIN", prefix: "C", team: "oi", suffix: "N", clue: "Shiny metal treasure piece" },
    { word: "POINT", prefix: "P", team: "oi", suffix: "NT", clue: "Show the way with a finger" },
    { word: "SOIL", prefix: "S", team: "oi", suffix: "L", clue: "Rich garden earth for plants" },
    { word: "BOIL", prefix: "B", team: "oi", suffix: "L", clue: "Bubble hot water on a stove" },
    { word: "JOIN", prefix: "J", team: "oi", suffix: "N", clue: "Come together with the crew" },
    { word: "NOISE", prefix: "N", team: "oi", suffix: "SE", clue: "A loud sound you can hear" },
    // ou
    { word: "CLOUD", prefix: "CL", team: "ou", suffix: "D", clue: "Fluffy white puff in the sky" },
    { word: "SHOUT", prefix: "SH", team: "ou", suffix: "T", clue: "Call out loud across the bay" },
    { word: "HOUSE", prefix: "H", team: "ou", suffix: "SE", clue: "Cozy home by the harbor" },
    { word: "MOUSE", prefix: "M", team: "ou", suffix: "SE", clue: "Tiny squeaking furry critter" },
    { word: "SOUTH", prefix: "S", team: "ou", suffix: "TH", clue: "Compass direction opposite north" },
    { word: "ROUND", prefix: "R", team: "ou", suffix: "ND", clue: "Shaped like a ship wheel" },
    // ow
    { word: "CROWN", prefix: "CR", team: "ow", suffix: "N", clue: "Golden royal hat for a winner" },
    { word: "SNOW", prefix: "SN", team: "ow", suffix: "", clue: "Soft white winter flakes" },
    { word: "BOWL", prefix: "B", team: "ow", suffix: "L", clue: "Deep dish for warm soup" },
    { word: "CLOWN", prefix: "CL", team: "ow", suffix: "N", clue: "Funny circus performer" },
    { word: "GROW", prefix: "GR", team: "ow", suffix: "", clue: "Get taller like a plant" },
    { word: "TOWN", prefix: "T", team: "ow", suffix: "N", clue: "Small seaside village" },
    { word: "GLOW", prefix: "GL", team: "ow", suffix: "", clue: "Warm lighthouse shine at dusk" }
  ];
  var REGATTA_LEGS = [
    {
      index: 0,
      name: "Leg 1: Sunlit Cove",
      buoyCount: 5,
      teams: ["ai", "ea", "oa"],
      currentStrength: 0.35,
      buoySpacing: 520
    },
    {
      index: 1,
      name: "Leg 2: Lighthouse Strait",
      buoyCount: 6,
      teams: ["oi", "ou", "ow", "ai", "ea", "oa"],
      currentStrength: 0.6,
      buoySpacing: 560
    },
    {
      index: 2,
      name: "Leg 3: Golden Harbor",
      buoyCount: 7,
      teams: ["ai", "ea", "oa", "oi", "ou", "ow"],
      currentStrength: 0.85,
      buoySpacing: 600
    }
  ];
  function getLegConfig(legIndex) {
    if (legIndex < REGATTA_LEGS.length) {
      return REGATTA_LEGS[legIndex];
    }
    const lapNum = legIndex - REGATTA_LEGS.length + 1;
    return {
      index: legIndex,
      name: `Endless Lap ${lapNum}`,
      buoyCount: 7 + Math.min(3, lapNum),
      teams: ["ai", "ea", "oa", "oi", "ou", "ow"],
      currentStrength: Math.min(1, 0.85 + lapNum * 0.05),
      buoySpacing: 600
    };
  }
  function pickWordsForLeg(leg) {
    const pool = WORD_BANK.filter((w) => leg.teams.includes(w.team));
    const byTeam = /* @__PURE__ */ new Map();
    for (const t of leg.teams) {
      byTeam.set(t, shuffle(pool.filter((w) => w.team === t)));
    }
    const chosen = [];
    const usedWords = /* @__PURE__ */ new Set();
    const teamOrder = shuffle([...leg.teams]);
    if (leg.index === 0) {
      const starter = WORD_BANK.find((w) => w.word === "SAIL");
      if (starter) {
        chosen.push(starter);
        usedWords.add(starter.word);
      }
    }
    let cursor = 0;
    while (chosen.length < leg.buoyCount) {
      const team = teamOrder[cursor % teamOrder.length];
      cursor++;
      const list = byTeam.get(team) ?? [];
      const next = list.find((w) => !usedWords.has(w.word));
      if (next) {
        chosen.push(next);
        usedWords.add(next.word);
      } else {
        const fallback = pool.find((w) => !usedWords.has(w.word));
        if (!fallback) break;
        chosen.push(fallback);
        usedWords.add(fallback.word);
      }
    }
    return chosen;
  }
  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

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

  // src/audio.ts
  var RegattaAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "twin_sail_regatta_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async initAndUnlock() {
      this.manager.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.manager.load({
          bgm: "assets/audio/regatta_bgm.mp3",
          surge: "assets/audio/sfx_surge.wav",
          luff: "assets/audio/sfx_luff.wav",
          buoyBell: "assets/audio/sfx_buoy_bell.wav",
          sailSwitch: "assets/audio/sfx_sail_switch.wav",
          click: "assets/audio/sfx_click.wav",
          upgrade: "assets/audio/sfx_upgrade.wav",
          finish: "assets/audio/sfx_finish.wav"
        });
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
      }
    }
    play(key, rate = 1) {
      if (!this.loaded) return;
      this.manager.playSfx(key, {
        rate,
        jitter: key === "sailSwitch" ? 0.04 : 0.02,
        minGapMs: key === "sailSwitch" ? 35 : 60
      });
    }
    toggleMute() {
      this.manager.toggleMute();
      return this.manager.isMuted();
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };
  var regattaAudio = new RegattaAudio();

  // src/storage.ts
  var SAVE_KEY = "regatta_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    stars: 0,
    bestScore: 0,
    bestStreak: 0,
    wordsMastered: 0,
    highestLegCleared: -1,
    upgrades: {
      hullVarnish: 0,
      compassCharm: false,
      weatherVane: false
    }
  };
  async function loadRegattaSave() {
    const raw = await loadState(SAVE_KEY, null);
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const u = raw.upgrades && typeof raw.upgrades === "object" ? raw.upgrades : {};
    return {
      schemaVersion: 1,
      stars: Number.isFinite(raw.stars) ? Math.max(0, Math.floor(raw.stars)) : 0,
      bestScore: Number.isFinite(raw.bestScore) ? Math.max(0, Math.floor(raw.bestScore)) : 0,
      bestStreak: Number.isFinite(raw.bestStreak) ? Math.max(0, Math.floor(raw.bestStreak)) : 0,
      wordsMastered: Number.isFinite(raw.wordsMastered) ? Math.max(0, Math.floor(raw.wordsMastered)) : 0,
      highestLegCleared: Number.isFinite(raw.highestLegCleared) ? Math.floor(raw.highestLegCleared) : -1,
      upgrades: {
        hullVarnish: Number.isFinite(u.hullVarnish) ? Math.min(3, Math.max(0, Math.floor(u.hullVarnish))) : 0,
        compassCharm: Boolean(u.compassCharm),
        weatherVane: Boolean(u.weatherVane)
      }
    };
  }
  async function saveRegattaProgress(data) {
    await saveState(SAVE_KEY, data);
  }
  function attachRegattaAutoSave(getSnapshot) {
    return registerAutoSave(() => ({ [SAVE_KEY]: getSnapshot() }), { intervalMs: 12e3 });
  }
  function getVarnishCost(currentLevel) {
    const costs = [40, 70, 110];
    return costs[currentLevel] ?? 999;
  }
  var COMPASS_COST = 50;
  var VANE_COST = 45;

  // src/scenes/RegattaScene.ts
  var RegattaScene = class extends import_phaser.default.Scene {
    ui;
    saveData;
    screen = "title";
    paused = false;
    // Parallax layers
    skyTile;
    cliffsTile;
    seaBackdropGfx;
    wavesBackTile;
    wavesFrontTile;
    // Graphics layers
    currentGfx;
    fxGfx;
    // Boat & twin sails
    boatContainer;
    boatHull;
    leftSailSprite;
    leftSailEmblem;
    rightSailSprite;
    rightSailEmblem;
    // World entities
    buoys = [];
    finishContainer = null;
    finishWorldX = 3200;
    currentRibbons = [];
    gulls = [];
    particles = [];
    // Simulation state
    simTime = 0;
    worldX = 0;
    boatOffsetY = 0;
    boatVx = 68;
    boatVy = 0;
    surgeTimer = 0;
    luffTimer = 0;
    billowAmount = 0;
    // Course & phonics state
    legIndex = 0;
    legName = "Leg 1: Sunlit Cove";
    buoyIndex = 0;
    currentStrengthScale = 0.35;
    currentInfo = {
      direction: "calm",
      strength: 0,
      label: "Calm Breeze"
    };
    leftVowel = "a";
    rightVowel = "i";
    score = 0;
    streak = 0;
    bestStreakThisRun = 0;
    wordsSpelledThisLeg = 0;
    // Layout metrics
    viewW = 1280;
    viewH = 720;
    waterLineY = 470;
    boatScreenX = 290;
    // Input cooldowns for gamepad
    gpPrevButtons = [];
    gpPrevAxisX = 0;
    gpPrevAxisY = 0;
    boundResizeHandler;
    constructor() {
      super({ key: "RegattaScene" });
    }
    attachExternal(ui, saveData) {
      this.ui = ui;
      this.saveData = saveData;
    }
    preload() {
      this.load.image("sky_horizon", "assets/backgrounds/sky_horizon.png");
      this.load.image("coastal_cliffs", "assets/backgrounds/coastal_cliffs.png");
      this.load.image("ocean_waves_back", "assets/backgrounds/ocean_waves_back.png");
      this.load.image("ocean_waves_front", "assets/backgrounds/ocean_waves_front.png");
      this.load.image("sailboat_hull", "assets/sprites/sailboat_hull.png");
      this.load.image("sail_panel", "assets/sprites/sail_panel.png");
      this.load.image("buoy", "assets/sprites/buoy.png");
      this.load.image("finish_arch", "assets/sprites/finish_arch.png");
      this.load.image("gull", "assets/sprites/gull.png");
      for (const v of LEFT_VOWELS) {
        this.load.image(`emblem_left_${v}`, `assets/sprites/emblem_left_${v}.png`);
      }
      for (const v of RIGHT_VOWELS) {
        this.load.image(`emblem_right_${v}`, `assets/sprites/emblem_right_${v}.png`);
      }
    }
    create() {
      this.paused = false;
      this.simTime = 0;
      this.leftVowel = "a";
      this.rightVowel = "i";
      this.surgeTimer = 0;
      this.luffTimer = 0;
      this.particles = [];
      this.buoys = [];
      this.gulls = [];
      this.currentRibbons = [];
      this.viewW = this.scale.width || 1280;
      this.viewH = this.scale.height || 720;
      this.skyTile = this.add.tileSprite(0, 0, this.viewW, this.viewH, "sky_horizon").setOrigin(0, 0).setDepth(0);
      this.cliffsTile = this.add.tileSprite(0, 0, this.viewW, 300, "coastal_cliffs").setOrigin(0, 0.5).setDepth(2);
      this.seaBackdropGfx = this.add.graphics().setDepth(3);
      this.wavesBackTile = this.add.tileSprite(0, 0, this.viewW, 300, "ocean_waves_back").setOrigin(0, 0).setDepth(4).setAlpha(0.72);
      this.currentGfx = this.add.graphics().setDepth(5);
      for (let i = 0; i < 3; i++) {
        const gSprite = this.add.image(0, 0, "gull").setDepth(3);
        this.gulls.push({
          x: (i + 0.5) * 420,
          y: 95 + i * 38,
          speed: 26 + i * 9,
          bobPhase: i * 2.1,
          sprite: gSprite
        });
      }
      this.buildBoat();
      this.fxGfx = this.add.graphics().setDepth(14);
      this.wavesFrontTile = this.add.tileSprite(0, 0, this.viewW, 220, "ocean_waves_front").setOrigin(0, 0).setDepth(16).setAlpha(0.92);
      this.setupLeg(0, false);
      this.layoutAll(this.viewW, this.viewH);
      this.boundResizeHandler = (gameSize) => {
        this.layoutAll(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.boundResizeHandler);
      this.input.keyboard?.on("keydown", this.handleKeyDown, this);
      this.events.once("shutdown", () => {
        if (this.boundResizeHandler) {
          this.scale.off("resize", this.boundResizeHandler);
        }
        this.input.keyboard?.off("keydown", this.handleKeyDown, this);
      });
      this.screen = "title";
      this.ui?.showTitle();
      this.ui?.syncState(this.getSnapshot(), false);
    }
    buildBoat() {
      this.boatContainer = this.add.container(this.boatScreenX, this.waterLineY).setDepth(12);
      this.boatHull = this.add.image(0, 0, "sailboat_hull").setOrigin(0.5, 0.86);
      this.leftSailSprite = this.add.image(-60, -138, "sail_panel").setOrigin(0.24, 0.52).setScale(0.76);
      this.leftSailEmblem = this.add.image(0, 0, `emblem_left_${this.leftVowel}`).setOrigin(0.5).setDepth(13);
      this.leftSailSprite.setInteractive({ useHandCursor: true });
      this.leftSailSprite.on("pointerdown", () => {
        if (this.screen === "playing" && !this.paused) {
          this.cycleLeftVowel(1);
        }
      });
      this.rightSailSprite = this.add.image(54, -132, "sail_panel").setOrigin(0.24, 0.52).setScale(0.76);
      this.rightSailEmblem = this.add.image(0, 0, `emblem_right_${this.rightVowel}`).setOrigin(0.5).setDepth(13);
      this.rightSailSprite.setInteractive({ useHandCursor: true });
      this.rightSailSprite.on("pointerdown", () => {
        if (this.screen === "playing" && !this.paused) {
          this.cycleRightVowel(1);
        }
      });
      this.boatContainer.add([
        this.boatHull,
        this.leftSailSprite,
        this.rightSailSprite
      ]);
    }
    layoutAll(width, height) {
      this.viewW = Math.max(320, width);
      this.viewH = Math.max(240, height);
      this.waterLineY = Math.round(this.viewH * 0.61);
      this.boatScreenX = Math.round(Math.min(this.viewW * 0.28, 330));
      const boatScale = import_phaser.default.Math.Clamp(this.viewH / 1280, 0.34, 0.56);
      this.boatContainer.setScale(boatScale);
      const skyScale = Math.max(this.viewH / 1024, 0.5);
      this.skyTile.setPosition(0, 0).setSize(this.viewW, this.viewH).setTileScale(skyScale, skyScale);
      const cliffScale = import_phaser.default.Math.Clamp(this.viewH / 1650, 0.28, 0.56);
      const cliffH = Math.round(1024 * cliffScale);
      const horizonY = Math.round(this.waterLineY - 76);
      this.cliffsTile.setPosition(0, horizonY - cliffH * 0.04).setSize(this.viewW, cliffH).setTileScale(cliffScale, cliffScale);
      this.seaBackdropGfx.clear();
      const seaH = this.viewH - horizonY;
      this.seaBackdropGfx.fillGradientStyle(8378594, 8378594, 2924464, 2924464, 0.92, 0.92, 0.98, 0.98);
      this.seaBackdropGfx.fillRect(0, horizonY, this.viewW, seaH);
      this.seaBackdropGfx.fillStyle(14285045, 0.26);
      this.seaBackdropGfx.fillRect(0, horizonY + 12, this.viewW, 10);
      this.seaBackdropGfx.fillStyle(11988202, 0.22);
      this.seaBackdropGfx.fillRect(0, horizonY + 46, this.viewW, 14);
      this.seaBackdropGfx.fillStyle(2066328, 0.18);
      this.seaBackdropGfx.fillRect(0, this.waterLineY + 18, this.viewW, seaH);
      const backWaveScale = import_phaser.default.Math.Clamp(this.viewH / 2350, 0.22, 0.36);
      const backWaveH = Math.round(1024 * backWaveScale);
      this.wavesBackTile.setPosition(0, this.waterLineY - backWaveH * 0.36).setSize(this.viewW, backWaveH).setTileScale(backWaveScale, backWaveScale);
      const frontWaveScale = import_phaser.default.Math.Clamp(this.viewH / 2600, 0.18, 0.3);
      const frontWaveH = Math.round(1024 * frontWaveScale);
      this.wavesFrontTile.setPosition(0, this.viewH - frontWaveH * 0.72).setSize(this.viewW, frontWaveH).setTileScale(frontWaveScale, frontWaveScale);
      const gullScale = import_phaser.default.Math.Clamp(this.viewH / 2400, 0.18, 0.34);
      for (const g of this.gulls) {
        g.sprite.setScale(gullScale);
      }
      const buoyScale = import_phaser.default.Math.Clamp(this.viewH / 1380, 0.32, 0.54);
      for (const b of this.buoys) {
        b.container.setScale(buoyScale);
      }
      if (this.finishContainer) {
        this.finishContainer.setScale(buoyScale * 1.12);
      }
    }
    clearCourseEntities() {
      for (const b of this.buoys) {
        b.container.destroy();
      }
      this.buoys = [];
      if (this.finishContainer) {
        this.finishContainer.destroy();
        this.finishContainer = null;
      }
      this.currentRibbons = [];
    }
    setupLeg(legIndex, resetScoreIfFirst) {
      this.clearCourseEntities();
      const cfg = getLegConfig(legIndex);
      this.legIndex = legIndex;
      this.legName = cfg.name;
      this.currentStrengthScale = cfg.currentStrength;
      this.buoyIndex = 0;
      this.wordsSpelledThisLeg = 0;
      if (resetScoreIfFirst && legIndex === 0) {
        this.score = 0;
        this.streak = 0;
        this.bestStreakThisRun = 0;
      }
      this.worldX = 0;
      this.boatOffsetY = 0;
      this.boatVx = 76 + this.saveData.upgrades.hullVarnish * 14;
      this.boatVy = 0;
      this.surgeTimer = 0;
      this.luffTimer = 0;
      this.billowAmount = 0;
      const words = pickWordsForLeg(cfg);
      const buoyScale = import_phaser.default.Math.Clamp(this.viewH / 1380, 0.32, 0.54);
      words.forEach((word, idx) => {
        const worldX = 430 + idx * cfg.buoySpacing;
        const baseOffsetY = (idx % 2 === 0 ? -1 : 1) * 18 + (idx % 3 - 1) * 8;
        const container = this.add.container(0, 0).setDepth(10).setScale(buoyScale);
        const sprite = this.add.image(0, 0, "buoy").setOrigin(0.5, 0.78);
        const wordText = this.add.text(0, -104, `${word.prefix} _ _ ${word.suffix}`, {
          fontFamily: "LilitaOne",
          fontSize: "32px",
          color: "#16324f",
          stroke: "#fff9ee",
          strokeThickness: 6
        }).setOrigin(0.5);
        container.add([sprite, wordText]);
        this.buoys.push({
          worldX,
          baseOffsetY,
          word,
          container,
          sprite,
          wordText,
          solved: false,
          passed: false,
          ringTimer: 0,
          attempts: 0
        });
      });
      this.finishWorldX = 430 + words.length * cfg.buoySpacing + 140;
      const finishContainer = this.add.container(0, 0).setDepth(10).setScale(buoyScale * 1.12);
      const finishSprite = this.add.image(0, 0, "finish_arch").setOrigin(0.5, 0.84);
      const finishLabel = this.add.text(0, -255, "FINISH", {
        fontFamily: "LilitaOne",
        fontSize: "30px",
        color: "#fff9ee",
        stroke: "#16324f",
        strokeThickness: 7
      }).setOrigin(0.5);
      finishContainer.add([finishSprite, finishLabel]);
      this.finishContainer = finishContainer;
      for (let x = 180; x < this.finishWorldX + 400; x += 210) {
        this.currentRibbons.push({
          worldX: x,
          offsetY: -36 + x * 37 % 88,
          length: 110 + x * 19 % 70,
          phase: x % 314 / 50
        });
      }
      this.syncSailVisuals();
      this.ui?.syncState(this.getSnapshot(), false);
    }
    // ==================== PUBLIC CONTROLS API ====================
    startGame() {
      if (this.screen === "playing") return;
      this.screen = "playing";
      this.paused = false;
      this.setupLeg(0, true);
      this.ui?.showPlaying();
      this.ui?.showToast("Match the vowel team & press HOIST!", "info");
    }
    startNextLeg() {
      this.screen = "playing";
      this.paused = false;
      this.setupLeg(this.legIndex + 1, false);
      this.ui?.showPlaying();
      this.ui?.showToast(`${this.legName} \u2014 Fair winds!`, "info");
    }
    replayFromLegOne() {
      this.screen = "playing";
      this.paused = false;
      this.setupLeg(0, true);
      this.ui?.showPlaying();
      this.ui?.showToast("Fresh Regatta \u2014 Set sail!", "info");
    }
    openHarborShop() {
      if (this.screen !== "playing") return;
      this.paused = true;
      this.ui?.showHarbor("shop", this.getSnapshot(), this.wordsSpelledThisLeg);
    }
    closeHarborShop() {
      if (this.screen === "harbor") {
        this.replayFromLegOne();
        return;
      }
      this.paused = false;
      this.ui?.hideHarbor();
      this.ui?.syncState(this.getSnapshot(), this.getActiveBuoy()?.solved ?? false);
    }
    setLeftVowel(v) {
      if (this.leftVowel === v) return;
      this.leftVowel = v;
      regattaAudio.play("sailSwitch", 1.04);
      this.syncSailVisuals();
      this.ui?.syncState(this.getSnapshot(), this.getActiveBuoy()?.solved ?? false);
    }
    setRightVowel(v) {
      if (this.rightVowel === v) return;
      this.rightVowel = v;
      regattaAudio.play("sailSwitch", 0.96);
      this.syncSailVisuals();
      this.ui?.syncState(this.getSnapshot(), this.getActiveBuoy()?.solved ?? false);
    }
    setVowels(left, right) {
      this.leftVowel = left;
      this.rightVowel = right;
      this.syncSailVisuals();
      this.ui?.syncState(this.getSnapshot(), this.getActiveBuoy()?.solved ?? false);
    }
    cycleLeftVowel(dir) {
      const idx = LEFT_VOWELS.indexOf(this.leftVowel);
      const next = LEFT_VOWELS[(idx + dir + LEFT_VOWELS.length) % LEFT_VOWELS.length];
      this.setLeftVowel(next);
    }
    cycleRightVowel(dir) {
      const idx = RIGHT_VOWELS.indexOf(this.rightVowel);
      const next = RIGHT_VOWELS[(idx + dir + RIGHT_VOWELS.length) % RIGHT_VOWELS.length];
      this.setRightVowel(next);
    }
    hoist() {
      if (this.screen !== "playing" || this.paused) return false;
      const active = this.getActiveBuoy();
      if (!active) return false;
      if (active.solved) {
        this.boatVx = Math.max(this.boatVx, 420 + this.saveData.upgrades.hullVarnish * 45);
        return true;
      }
      const pair = `${this.leftVowel}${this.rightVowel}`;
      active.attempts += 1;
      if (pair === active.word.team) {
        active.solved = true;
        this.wordsSpelledThisLeg += 1;
        this.saveData.wordsMastered += 1;
        const firstTry = active.attempts === 1;
        this.streak = firstTry ? this.streak + 1 : 1;
        this.bestStreakThisRun = Math.max(this.bestStreakThisRun, this.streak);
        this.saveData.bestStreak = Math.max(this.saveData.bestStreak, this.streak);
        const inStrongCurrent = Math.abs(this.currentInfo.strength) >= 0.45;
        const vaneBonus = this.saveData.upgrades.weatherVane && inStrongCurrent ? 4 : 0;
        const streakBonus = Math.min(10, (this.streak - 1) * 3);
        const starsEarned = 12 + streakBonus + vaneBonus;
        this.saveData.stars += starsEarned;
        this.score += starsEarned * 10;
        this.saveData.bestScore = Math.max(this.saveData.bestScore, this.score);
        active.wordText.setText(active.word.word);
        active.wordText.setColor("#13737a");
        const varnishLevel = this.saveData.upgrades.hullVarnish;
        this.surgeTimer = 1.15 + varnishLevel * 0.1;
        this.luffTimer = 0;
        this.boatVx = 460 + varnishLevel * 55;
        this.boatVy = -58;
        this.spawnSurgeSpray(26);
        regattaAudio.play("surge", 1 + Math.min(0.14, this.streak * 0.02));
        navigator.vibrate?.(18);
        const bonusTag = vaneBonus > 0 ? " +Vane Bonus!" : firstTry && this.streak >= 2 ? ` (${this.streak}x Streak!)` : "";
        this.ui?.showToast(`${active.word.word}! +${starsEarned} \u2605${bonusTag}`, "good");
        this.ui?.syncState(this.getSnapshot(), true);
        void saveRegattaProgress(this.saveData);
        return true;
      } else {
        this.luffTimer = 0.72;
        this.streak = 0;
        regattaAudio.play("luff");
        this.spawnLuffPuffs(8);
        const target = active.word.team;
        let hint = `"${active.word.prefix}${pair}${active.word.suffix}" luffed! Try another vowel team.`;
        if (this.leftVowel === target[0]) {
          hint = `Left sail "${this.leftVowel}" fits! Try changing the Right Sail.`;
        } else if (this.rightVowel === target[1]) {
          hint = `Right sail "${this.rightVowel}" fits! Try changing the Left Sail.`;
        }
        this.ui?.showToast(hint, "luff");
        this.ui?.syncState(this.getSnapshot(), false);
        return false;
      }
    }
    buyHullVarnish() {
      const lvl = this.saveData.upgrades.hullVarnish;
      if (lvl >= 3) return;
      const cost = getVarnishCost(lvl);
      if (this.saveData.stars < cost) return;
      this.saveData.stars -= cost;
      this.saveData.upgrades.hullVarnish = lvl + 1;
      regattaAudio.play("upgrade");
      this.ui?.showToast(`Swift Hull Varnish Lv ${lvl + 1} applied!`, "good");
      this.ui?.syncState(this.getSnapshot(), this.getActiveBuoy()?.solved ?? false);
      void saveRegattaProgress(this.saveData);
    }
    buyCompassCharm() {
      if (this.saveData.upgrades.compassCharm || this.saveData.stars < COMPASS_COST) return;
      this.saveData.stars -= COMPASS_COST;
      this.saveData.upgrades.compassCharm = true;
      regattaAudio.play("upgrade");
      this.ui?.showToast("Compass Charm equipped \u2014 next buoy previewed!", "good");
      this.ui?.syncState(this.getSnapshot(), this.getActiveBuoy()?.solved ?? false);
      void saveRegattaProgress(this.saveData);
    }
    buyWeatherVane() {
      if (this.saveData.upgrades.weatherVane || this.saveData.stars < VANE_COST) return;
      this.saveData.stars -= VANE_COST;
      this.saveData.upgrades.weatherVane = true;
      regattaAudio.play("upgrade");
      this.ui?.showToast("Weather Vane mounted \u2014 current alerts & bonus stars!", "good");
      this.ui?.syncState(this.getSnapshot(), this.getActiveBuoy()?.solved ?? false);
      void saveRegattaProgress(this.saveData);
    }
    pauseGame() {
      this.paused = true;
    }
    resumeGame() {
      this.paused = false;
    }
    // ==================== INPUT ====================
    handleKeyDown(event) {
      if (this.screen === "title") {
        if (event.code === "Space" || event.code === "Enter") {
          event.preventDefault();
          void regattaAudio.initAndUnlock();
          this.startGame();
        }
        return;
      }
      if (this.screen !== "playing" || this.paused) return;
      switch (event.code) {
        case "KeyA":
        case "ArrowLeft":
          event.preventDefault();
          void regattaAudio.initAndUnlock();
          this.cycleLeftVowel(-1);
          break;
        case "KeyD":
        case "ArrowRight":
          event.preventDefault();
          void regattaAudio.initAndUnlock();
          this.cycleLeftVowel(1);
          break;
        case "KeyW":
        case "ArrowUp":
          event.preventDefault();
          void regattaAudio.initAndUnlock();
          this.cycleRightVowel(-1);
          break;
        case "KeyS":
        case "ArrowDown":
          event.preventDefault();
          void regattaAudio.initAndUnlock();
          this.cycleRightVowel(1);
          break;
        case "Space":
        case "Enter":
          event.preventDefault();
          void regattaAudio.initAndUnlock();
          this.hoist();
          break;
      }
    }
    pollGamepad() {
      if (typeof navigator === "undefined" || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const gp = pads?.[0];
      if (!gp) return;
      const pressed = (idx) => Boolean(gp.buttons[idx]?.pressed);
      const justPressed = (idx) => pressed(idx) && !this.gpPrevButtons[idx];
      const axX = gp.axes[0] ?? 0;
      const axY = gp.axes[1] ?? 0;
      if (this.screen === "title") {
        if (justPressed(0) || justPressed(9)) {
          void regattaAudio.initAndUnlock();
          this.startGame();
        }
      } else if (this.screen === "playing" && !this.paused) {
        if (justPressed(14) || axX < -0.55 && this.gpPrevAxisX >= -0.55) this.cycleLeftVowel(-1);
        if (justPressed(15) || axX > 0.55 && this.gpPrevAxisX <= 0.55) this.cycleLeftVowel(1);
        if (justPressed(12) || axY < -0.55 && this.gpPrevAxisY >= -0.55) this.cycleRightVowel(-1);
        if (justPressed(13) || axY > 0.55 && this.gpPrevAxisY <= 0.55) this.cycleRightVowel(1);
        if (justPressed(0) || justPressed(1)) this.hoist();
      }
      this.gpPrevButtons = gp.buttons.map((b) => b.pressed);
      this.gpPrevAxisX = axX;
      this.gpPrevAxisY = axY;
    }
    // ==================== SIMULATION LOOP ====================
    update(_time, delta) {
      this.pollGamepad();
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    sim(seconds) {
      const fixedDt = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 1e-4) {
        const step = Math.min(fixedDt, remaining);
        this.stepSimulation(step);
        remaining -= step;
      }
    }
    stepSimulation(dt) {
      this.simTime += dt;
      if (this.screen === "title") {
        this.worldX += 46 * dt;
        this.updateVisualWorld(dt);
        return;
      }
      if (this.paused || this.screen !== "playing") {
        this.updateVisualWorld(dt);
        return;
      }
      const rawCurrent = Math.sin(this.simTime * 0.55 + this.worldX * 12e-4) * this.currentStrengthScale;
      const prevDir = this.currentInfo.direction;
      const dir = rawCurrent < -0.22 ? "north" : rawCurrent > 0.22 ? "south" : "calm";
      const strengthDesc = Math.abs(rawCurrent) > 0.62 ? "Strong" : Math.abs(rawCurrent) > 0.25 ? "Gentle" : "Calm";
      this.currentInfo = {
        direction: dir,
        strength: rawCurrent,
        label: dir === "north" ? `${strengthDesc} \u2191 North Drift` : dir === "south" ? `${strengthDesc} \u2193 South Drift` : "Calm Tide"
      };
      if (dir !== prevDir && this.saveData.upgrades.weatherVane) {
        this.ui?.syncState(this.getSnapshot(), this.getActiveBuoy()?.solved ?? false);
      }
      const activeBuoy = this.getActiveBuoy();
      const varnishBonus = this.saveData.upgrades.hullVarnish * 18;
      const baseCruise = 58 + varnishBonus;
      if (this.surgeTimer > 0) {
        this.surgeTimer = Math.max(0, this.surgeTimer - dt);
        this.billowAmount = import_phaser.default.Math.Linear(this.billowAmount, 1, Math.min(1, dt * 10));
        const targetV = activeBuoy && activeBuoy.solved ? 390 + varnishBonus * 2 : baseCruise + 110;
        this.boatVx = import_phaser.default.Math.Linear(this.boatVx, targetV, Math.min(1, dt * 2.2));
        if (Math.random() < 0.45) {
          this.spawnWakeDrop();
        }
      } else {
        this.billowAmount = import_phaser.default.Math.Linear(this.billowAmount, 0.15, Math.min(1, dt * 4));
        let targetV = baseCruise;
        if (activeBuoy && !activeBuoy.solved) {
          const distToBuoy = activeBuoy.worldX - this.worldX;
          if (distToBuoy < 190) {
            targetV = Math.max(8, distToBuoy / 190 * 42);
          }
          if (distToBuoy < 85) {
            targetV = 0;
          }
        } else if (!activeBuoy) {
          targetV = 260 + varnishBonus * 2;
        }
        this.boatVx = import_phaser.default.Math.Linear(this.boatVx, targetV, Math.min(1, dt * 4.5));
      }
      if (this.luffTimer > 0) {
        this.luffTimer = Math.max(0, this.luffTimer - dt);
      }
      this.worldX += this.boatVx * dt;
      const targetLineY = activeBuoy ? activeBuoy.baseOffsetY : 0;
      const restoreForce = this.surgeTimer > 0 ? 5.2 : 1.7;
      const currentPush = rawCurrent * (this.surgeTimer > 0 ? 12 : 42);
      const ay = (targetLineY - this.boatOffsetY) * restoreForce + currentPush - this.boatVy * 2.4;
      this.boatVy += ay * dt;
      this.boatOffsetY = import_phaser.default.Math.Clamp(this.boatOffsetY + this.boatVy * dt, -52, 52);
      if (activeBuoy && activeBuoy.solved && this.worldX >= activeBuoy.worldX - 24) {
        activeBuoy.passed = true;
        activeBuoy.ringTimer = 0.85;
        regattaAudio.play("buoyBell");
        this.spawnBuoySparkles(this.boatScreenX + (activeBuoy.worldX - this.worldX), this.waterLineY + activeBuoy.baseOffsetY - 45);
        this.buoyIndex += 1;
        this.ui?.syncState(this.getSnapshot(), false);
      }
      if (this.buoyIndex >= this.buoys.length && this.worldX >= this.finishWorldX - 30) {
        this.completeLeg();
        return;
      }
      this.updateVisualWorld(dt);
    }
    completeLeg() {
      regattaAudio.play("finish");
      this.spawnSurgeSpray(42);
      const legBonus = 25 + this.legIndex * 10;
      this.saveData.stars += legBonus;
      this.score += legBonus * 10;
      this.saveData.bestScore = Math.max(this.saveData.bestScore, this.score);
      this.saveData.highestLegCleared = Math.max(this.saveData.highestLegCleared, this.legIndex);
      void saveRegattaProgress(this.saveData);
      this.screen = "harbor";
      this.paused = true;
      const mode = this.legIndex >= 2 ? "regatta_win" : "leg_clear";
      this.ui?.showHarbor(mode, this.getSnapshot(), this.wordsSpelledThisLeg);
    }
    updateVisualWorld(dt) {
      this.skyTile.tilePositionX = this.worldX * 0.04;
      this.cliffsTile.tilePositionX = this.worldX * 0.16;
      this.wavesBackTile.tilePositionX = this.worldX * 0.58 + this.simTime * 16;
      this.wavesFrontTile.tilePositionX = this.worldX * 1.08 + this.simTime * 34;
      const waveBob = Math.sin(this.simTime * 2.8) * 6;
      const wavePitch = Math.cos(this.simTime * 2.8) * 0.045;
      const surgePitch = this.surgeTimer > 0 ? -0.075 * Math.min(1, this.surgeTimer) : 0;
      const luffWobble = this.luffTimer > 0 ? Math.sin(this.simTime * 36) * 0.055 * (this.luffTimer / 0.72) : 0;
      this.boatContainer.setPosition(
        this.boatScreenX,
        this.waterLineY + this.boatOffsetY + waveBob
      );
      this.boatContainer.setRotation(wavePitch + surgePitch + luffWobble);
      const billowScaleX = 0.76 * (1 + this.billowAmount * 0.22);
      const luffFlutter = this.luffTimer > 0 ? Math.sin(this.simTime * 48) * 0.14 * (this.luffTimer / 0.72) : 0;
      this.leftSailSprite.setScale(billowScaleX + luffFlutter, 0.76);
      this.rightSailSprite.setScale(billowScaleX - luffFlutter, 0.76);
      this.leftSailSprite.setRotation(luffFlutter * 0.65);
      this.rightSailSprite.setRotation(-luffFlutter * 0.65);
      const bScale = this.boatContainer.scaleX;
      const bRot = this.boatContainer.rotation;
      const cosR = Math.cos(bRot);
      const sinR = Math.sin(bRot);
      const lx = (-22 + this.billowAmount * 10) * bScale;
      const ly = -120 * bScale;
      const rx = (92 + this.billowAmount * 10) * bScale;
      const ry = -114 * bScale;
      this.leftSailEmblem.setPosition(this.boatContainer.x + lx * cosR - ly * sinR, this.boatContainer.y + lx * sinR + ly * cosR).setScale(bScale * 0.68).setRotation(bRot + luffFlutter * 0.45);
      this.rightSailEmblem.setPosition(this.boatContainer.x + rx * cosR - ry * sinR, this.boatContainer.y + rx * sinR + ry * cosR).setScale(bScale * 0.68).setRotation(bRot - luffFlutter * 0.45);
      const surgePop = this.surgeTimer > 0.05 ? 1.1 : 1;
      this.leftSailEmblem.setScale(bScale * 0.68 * surgePop);
      this.rightSailEmblem.setScale(bScale * 0.68 * surgePop);
      for (let i = 0; i < this.buoys.length; i++) {
        const b = this.buoys[i];
        const screenX = this.boatScreenX + (b.worldX - this.worldX);
        const bob = Math.sin(this.simTime * 2.4 + i * 1.3) * 5;
        b.container.setPosition(screenX, this.waterLineY + b.baseOffsetY + bob);
        if (b.ringTimer > 0) {
          b.ringTimer = Math.max(0, b.ringTimer - dt);
          b.container.setRotation(Math.sin(this.simTime * 34) * 0.12 * (b.ringTimer / 0.85));
        } else {
          b.container.setRotation(Math.cos(this.simTime * 2.1 + i) * 0.045);
        }
        b.container.setVisible(screenX > -180 && screenX < this.viewW + 220);
      }
      if (this.finishContainer) {
        const fx = this.boatScreenX + (this.finishWorldX - this.worldX);
        const bob = Math.sin(this.simTime * 2) * 4;
        this.finishContainer.setPosition(fx, this.waterLineY + bob);
        this.finishContainer.setVisible(fx > -220 && fx < this.viewW + 260);
      }
      for (const g of this.gulls) {
        g.x += g.speed * dt;
        if (g.x > this.viewW + 120) {
          g.x = -120;
        }
        const flapY = Math.sin(this.simTime * 2.6 + g.bobPhase) * 9;
        g.sprite.setPosition(g.x, g.y + flapY);
        g.sprite.setRotation(Math.cos(this.simTime * 2.6 + g.bobPhase) * 0.06);
      }
      this.drawCurrentRibbons();
      this.updateAndDrawFx(dt);
    }
    drawCurrentRibbons() {
      this.currentGfx.clear();
      const strength = this.currentInfo.strength;
      const isStrong = Math.abs(strength) > 0.25;
      const alpha = isStrong ? 0.34 : 0.18;
      const color = this.saveData.upgrades.weatherVane && isStrong ? 16770713 : 15006714;
      for (const r of this.currentRibbons) {
        const sx = this.boatScreenX + (r.worldX - this.worldX);
        if (sx < -200 || sx > this.viewW + 200) continue;
        const sy = this.waterLineY + r.offsetY + 26;
        const tilt = strength * 26;
        this.currentGfx.lineStyle(4, color, alpha);
        this.currentGfx.beginPath();
        const steps = 8;
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const px = sx + t * r.length;
          const py = sy + t * tilt + Math.sin(this.simTime * 3.5 + r.phase + t * 5) * 5;
          if (i === 0) this.currentGfx.moveTo(px, py);
          else this.currentGfx.lineTo(px, py);
        }
        this.currentGfx.strokePath();
      }
    }
    updateAndDrawFx(dt) {
      this.fxGfx.clear();
      const active = this.getActiveBuoy();
      if (this.screen === "playing" && active && !active.solved) {
        const startX = this.boatContainer.x + 68;
        const startY = this.boatContainer.y - 26;
        const endX = Math.min(this.viewW - 40, this.boatScreenX + (active.worldX - this.worldX) - 24);
        const endY = this.waterLineY + active.baseOffsetY - 12;
        if (endX > startX + 30) {
          const dots = 7;
          for (let i = 1; i <= dots; i++) {
            const t = i / (dots + 1);
            const x = import_phaser.default.Math.Linear(startX, endX, t);
            const arcY = Math.sin(t * Math.PI) * -36;
            const y = import_phaser.default.Math.Linear(startY, endY, t) + arcY;
            this.fxGfx.fillStyle(16775662, 0.45);
            this.fxGfx.fillCircle(x, y, 4);
          }
        }
      }
      if (this.surgeTimer > 0) {
        const a = Math.min(0.7, this.surgeTimer * 0.75);
        this.fxGfx.lineStyle(3, 16775662, a);
        for (let i = 0; i < 4; i++) {
          const sy = this.boatContainer.y - 95 + i * 26;
          const sx = this.boatContainer.x - 105 - (this.simTime * 340 + i * 55) % 130;
          this.fxGfx.beginPath();
          this.fxGfx.moveTo(sx, sy);
          this.fxGfx.lineTo(sx + 62, sy);
          this.fxGfx.strokePath();
        }
      }
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 260 * dt;
        const alpha = import_phaser.default.Math.Clamp(p.life / p.maxLife, 0, 1);
        this.fxGfx.fillStyle(p.color, alpha);
        this.fxGfx.fillCircle(p.x, p.y, p.size * alpha + 1.5);
      }
    }
    spawnSurgeSpray(count) {
      const bx = this.boatContainer.x + 56;
      const by = this.boatContainer.y + 8;
      const goldChance = this.saveData.upgrades.hullVarnish > 0 ? 0.4 : 0.2;
      for (let i = 0; i < count; i++) {
        this.particles.push({
          x: bx + (Math.random() - 0.5) * 44,
          y: by + (Math.random() - 0.5) * 16,
          vx: -80 - Math.random() * 190,
          vy: -70 - Math.random() * 150,
          life: 0.45 + Math.random() * 0.45,
          maxLife: 0.9,
          size: 3.5 + Math.random() * 4,
          color: Math.random() < goldChance ? 16769146 : 16777215
        });
      }
    }
    spawnWakeDrop() {
      this.particles.push({
        x: this.boatContainer.x - 44 + (Math.random() - 0.5) * 20,
        y: this.boatContainer.y + 12,
        vx: -110 - Math.random() * 90,
        vy: -35 - Math.random() * 45,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6,
        size: 3 + Math.random() * 2.5,
        color: 15138813
      });
    }
    spawnLuffPuffs(count) {
      const bx = this.boatContainer.x + 10;
      const by = this.boatContainer.y - 60;
      for (let i = 0; i < count; i++) {
        this.particles.push({
          x: bx + (Math.random() - 0.5) * 64,
          y: by + (Math.random() - 0.5) * 32,
          vx: 30 + Math.random() * 70,
          vy: -20 - Math.random() * 35,
          life: 0.3 + Math.random() * 0.25,
          maxLife: 0.55,
          size: 4,
          color: 16774102
        });
      }
    }
    spawnBuoySparkles(x, y) {
      for (let i = 0; i < 18; i++) {
        const ang = Math.PI * 2 * i / 18;
        const spd = 70 + Math.random() * 110;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 60,
          life: 0.55 + Math.random() * 0.3,
          maxLife: 0.85,
          size: 4.5,
          color: i % 2 === 0 ? 16767324 : 16777215
        });
      }
    }
    syncSailVisuals() {
      this.leftSailEmblem?.setTexture(`emblem_left_${this.leftVowel}`);
      this.rightSailEmblem?.setTexture(`emblem_right_${this.rightVowel}`);
    }
    getActiveBuoy() {
      return this.buoys[this.buoyIndex] ?? null;
    }
    getSnapshot() {
      const active = this.getActiveBuoy();
      const next = this.buoys[this.buoyIndex + 1] ?? null;
      return {
        screen: this.screen,
        score: this.score,
        stars: this.saveData?.stars ?? 0,
        lives: 3,
        streak: this.streak,
        bestStreak: this.bestStreakThisRun,
        legIndex: this.legIndex,
        legName: this.legName,
        buoyIndex: this.buoyIndex,
        buoyTotal: this.buoys.length,
        leftVowel: this.leftVowel,
        rightVowel: this.rightVowel,
        currentWord: active ? active.word : null,
        nextWord: next ? next.word : null,
        currentInfo: this.currentInfo,
        upgrades: this.saveData ? { ...this.saveData.upgrades } : { hullVarnish: 0, compassCharm: false, weatherVane: false },
        player: {
          x: Math.round(this.worldX),
          y: Math.round(this.waterLineY + this.boatOffsetY),
          vx: Math.round(this.boatVx),
          vy: Math.round(this.boatVy)
        }
      };
    }
  };

  // src/ui.ts
  var RegattaUI = class {
    titleOverlay;
    hudLayer;
    harborModal;
    btnStart;
    btnHoist;
    hoistPairLabel;
    btnShop;
    btnMute;
    hudLeg;
    hudBuoys;
    hudWord;
    hudClue;
    hudCompass;
    hudVane;
    hudStarsVal;
    hudStreak;
    feedbackToast;
    harborTitle;
    harborStarsVal;
    harborSummary;
    statWords;
    statStreak;
    statScore;
    varnishLvl;
    buyVarnish;
    buyCompass;
    buyVane;
    btnHarborPrimary;
    btnHarborSecondary;
    leftBtns = [];
    rightBtns = [];
    toastTimer = null;
    harborMode = "shop";
    actions;
    constructor(actions) {
      this.actions = actions;
      this.titleOverlay = document.getElementById("title-overlay");
      this.hudLayer = document.getElementById("hud-layer");
      this.harborModal = document.getElementById("harbor-modal");
      this.btnStart = document.getElementById("btn-start");
      this.btnHoist = document.getElementById("btn-hoist");
      this.hoistPairLabel = document.getElementById("hoist-pair-label");
      this.btnShop = document.getElementById("btn-shop");
      this.btnMute = document.getElementById("btn-mute");
      this.hudLeg = document.getElementById("hud-leg");
      this.hudBuoys = document.getElementById("hud-buoys");
      this.hudWord = document.getElementById("hud-word");
      this.hudClue = document.getElementById("hud-clue");
      this.hudCompass = document.getElementById("hud-compass");
      this.hudVane = document.getElementById("hud-vane");
      this.hudStarsVal = document.getElementById("hud-stars-val");
      this.hudStreak = document.getElementById("hud-streak");
      this.feedbackToast = document.getElementById("feedback-toast");
      this.harborTitle = document.getElementById("harbor-title");
      this.harborStarsVal = document.getElementById("harbor-stars-val");
      this.harborSummary = document.getElementById("harbor-summary");
      this.statWords = document.getElementById("stat-words");
      this.statStreak = document.getElementById("stat-streak");
      this.statScore = document.getElementById("stat-score");
      this.varnishLvl = document.getElementById("varnish-lvl");
      this.buyVarnish = document.getElementById("buy-varnish");
      this.buyCompass = document.getElementById("buy-compass");
      this.buyVane = document.getElementById("buy-vane");
      this.btnHarborPrimary = document.getElementById("btn-harbor-primary");
      this.btnHarborSecondary = document.getElementById("btn-harbor-secondary");
      this.leftBtns = Array.from(document.querySelectorAll("#left-vowel-btns .vowel-btn"));
      this.rightBtns = Array.from(document.querySelectorAll("#right-vowel-btns .vowel-btn"));
      this.applyDeviceCopy();
      this.bindEvents();
      this.syncMuteLabel();
    }
    applyDeviceCopy() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
      const titleHint = document.getElementById("title-hint");
      const leftHint = document.getElementById("left-key-hint");
      const rightHint = document.getElementById("right-key-hint");
      if (isCoarse) {
        if (titleHint) titleHint.textContent = "Tap Left & Right sail letters, then tap HOIST!";
        if (leftHint) leftHint.textContent = "";
        if (rightHint) rightHint.textContent = "";
      }
    }
    bindEvents() {
      const startHandler = () => {
        void regattaAudio.initAndUnlock();
        regattaAudio.play("click");
        this.actions.onStart();
      };
      this.btnStart.addEventListener("click", startHandler);
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) {
          startHandler();
        }
      });
      this.leftBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          void regattaAudio.initAndUnlock();
          const v = btn.dataset.vowel;
          if (LEFT_VOWELS.includes(v)) {
            this.actions.onSelectLeft(v);
          }
        });
      });
      this.rightBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          void regattaAudio.initAndUnlock();
          const v = btn.dataset.vowel;
          if (RIGHT_VOWELS.includes(v)) {
            this.actions.onSelectRight(v);
          }
        });
      });
      this.btnHoist.addEventListener("click", () => {
        void regattaAudio.initAndUnlock();
        this.actions.onHoist();
      });
      this.btnShop.addEventListener("click", () => {
        void regattaAudio.initAndUnlock();
        regattaAudio.play("click");
        this.actions.onOpenShop();
      });
      this.btnMute.addEventListener("click", () => {
        void regattaAudio.initAndUnlock();
        regattaAudio.toggleMute();
        this.syncMuteLabel();
      });
      this.buyVarnish.addEventListener("click", () => this.actions.onBuyVarnish());
      this.buyCompass.addEventListener("click", () => this.actions.onBuyCompass());
      this.buyVane.addEventListener("click", () => this.actions.onBuyVane());
      this.btnHarborPrimary.addEventListener("click", () => {
        regattaAudio.play("click");
        if (this.harborMode === "shop") {
          this.actions.onCloseShop();
        } else {
          this.actions.onNextLeg();
        }
      });
      this.btnHarborSecondary.addEventListener("click", () => {
        regattaAudio.play("click");
        this.actions.onCloseShop();
      });
    }
    syncMuteLabel() {
      this.btnMute.textContent = regattaAudio.isMuted() ? "Muted" : "SFX On";
    }
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.hudLayer.classList.add("hidden");
      this.harborModal.classList.add("hidden");
    }
    showPlaying() {
      this.titleOverlay.classList.add("hidden");
      this.hudLayer.classList.remove("hidden");
      this.harborModal.classList.add("hidden");
    }
    showHarbor(mode, snapshot, wordsSpelled) {
      this.harborMode = mode;
      this.harborModal.classList.remove("hidden");
      const shopHeading = this.harborModal.querySelector(".shop-heading");
      if (mode === "shop") {
        this.harborTitle.textContent = "Harbor Outfitters";
        this.harborSummary.classList.add("hidden");
        shopHeading?.classList.add("hidden");
        this.btnHarborPrimary.textContent = "Back to Sea";
        this.btnHarborSecondary.classList.add("hidden");
      } else if (mode === "leg_clear") {
        this.harborTitle.textContent = `${snapshot.legName} Cleared!`;
        this.harborSummary.classList.remove("hidden");
        shopHeading?.classList.remove("hidden");
        this.btnHarborPrimary.textContent = "Sail Next Leg";
        this.btnHarborSecondary.classList.add("hidden");
      } else {
        this.harborTitle.textContent = "Regatta Champion!";
        this.harborSummary.classList.remove("hidden");
        shopHeading?.classList.remove("hidden");
        this.btnHarborPrimary.textContent = "Endless Coastal Lap";
        this.btnHarborSecondary.textContent = "Replay Leg 1";
        this.btnHarborSecondary.classList.remove("hidden");
      }
      this.statWords.textContent = String(wordsSpelled);
      this.statStreak.textContent = String(snapshot.bestStreak);
      this.statScore.textContent = String(snapshot.score);
      this.syncShopButtons(snapshot);
    }
    hideHarbor() {
      this.harborModal.classList.add("hidden");
    }
    syncState(snapshot, solvedCurrent = false) {
      this.hudLeg.textContent = snapshot.legName;
      const shownBuoy = Math.min(snapshot.buoyIndex + 1, snapshot.buoyTotal);
      this.hudBuoys.textContent = `Buoy ${shownBuoy} / ${snapshot.buoyTotal}`;
      this.hudStarsVal.textContent = String(snapshot.stars);
      if (snapshot.streak >= 2) {
        this.hudStreak.textContent = `${snapshot.streak}x Streak`;
        this.hudStreak.classList.remove("hidden");
      } else {
        this.hudStreak.classList.add("hidden");
      }
      if (snapshot.currentWord) {
        this.hudWord.innerHTML = this.formatWordHtml(snapshot.currentWord, solvedCurrent);
        this.hudClue.textContent = snapshot.currentWord.clue;
      } else {
        this.hudWord.textContent = "HARBOR FINISH!";
        this.hudClue.textContent = "Cross the golden finish buoy!";
      }
      if (snapshot.upgrades.compassCharm && snapshot.nextWord) {
        const nw = snapshot.nextWord;
        this.hudCompass.textContent = `Compass Next: ${nw.prefix} _ _ ${nw.suffix} (${nw.clue})`;
        this.hudCompass.classList.remove("hidden");
      } else {
        this.hudCompass.classList.add("hidden");
      }
      if (snapshot.upgrades.weatherVane) {
        this.hudVane.textContent = `Vane: ${snapshot.currentInfo.label}`;
        this.hudVane.classList.remove("hidden");
      } else {
        this.hudVane.classList.add("hidden");
      }
      this.leftBtns.forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.vowel === snapshot.leftVowel);
      });
      this.rightBtns.forEach((btn) => {
        btn.classList.toggle("active", btn.dataset.vowel === snapshot.rightVowel);
      });
      this.hoistPairLabel.textContent = `Team: ${snapshot.leftVowel}${snapshot.rightVowel}`;
      if (!this.harborModal.classList.contains("hidden")) {
        this.syncShopButtons(snapshot);
      }
    }
    syncShopButtons(snapshot) {
      this.harborStarsVal.textContent = String(snapshot.stars);
      const vLvl = snapshot.upgrades.hullVarnish;
      this.varnishLvl.textContent = `Lv ${vLvl}/3`;
      if (vLvl >= 3) {
        this.buyVarnish.textContent = "Maxed Out";
        this.buyVarnish.disabled = true;
      } else {
        const cost = getVarnishCost(vLvl);
        this.buyVarnish.textContent = `Upgrade (${cost} \u2605)`;
        this.buyVarnish.disabled = snapshot.stars < cost;
      }
      if (snapshot.upgrades.compassCharm) {
        this.buyCompass.textContent = "Unlocked";
        this.buyCompass.disabled = true;
      } else {
        this.buyCompass.textContent = `Unlock (${COMPASS_COST} \u2605)`;
        this.buyCompass.disabled = snapshot.stars < COMPASS_COST;
      }
      if (snapshot.upgrades.weatherVane) {
        this.buyVane.textContent = "Unlocked";
        this.buyVane.disabled = true;
      } else {
        this.buyVane.textContent = `Unlock (${VANE_COST} \u2605)`;
        this.buyVane.disabled = snapshot.stars < VANE_COST;
      }
    }
    formatWordHtml(w, solved) {
      const teamLetters = solved ? `<span class="filled-slot">${w.team[0].toUpperCase()}</span><span class="filled-slot">${w.team[1].toUpperCase()}</span>` : `<span class="blank-slot">_</span><span class="blank-slot">_</span>`;
      return `${w.prefix}${teamLetters}${w.suffix}`;
    }
    showToast(message, tone = "info") {
      this.feedbackToast.textContent = message;
      this.feedbackToast.className = `show ${tone}`;
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.feedbackToast.classList.remove("show");
      }, 1850);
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
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser2.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser2.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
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
  async function bootstrap() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const saveData = await loadRegattaSave();
    const scene = new RegattaScene();
    const ui = new RegattaUI({
      onStart: () => scene.startGame(),
      onSelectLeft: (v) => scene.setLeftVowel(v),
      onSelectRight: (v) => scene.setRightVowel(v),
      onHoist: () => scene.hoist(),
      onOpenShop: () => scene.openHarborShop(),
      onCloseShop: () => scene.closeHarborShop(),
      onNextLeg: () => scene.startNextLeg(),
      onBuyVarnish: () => scene.buyHullVarnish(),
      onBuyCompass: () => scene.buyCompassCharm(),
      onBuyVane: () => scene.buyWeatherVane()
    });
    scene.attachExternal(ui, saveData);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth || 1280,
      height: window.innerHeight || 720,
      backgroundColor: "#87cde8",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      callbacks: {
        postBoot: enableTileSpriteHardwareRepeat
      },
      scene: [scene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
      scene.pauseGame();
    });
    game.canvas?.addEventListener("webglcontextrestored", () => {
      scene.resumeGame();
    });
    attachRegattaAutoSave(() => saveData);
    window.game = {
      get state() {
        return scene.getSnapshot();
      },
      sim(seconds) {
        scene.sim(seconds);
      },
      pause() {
        scene.pauseGame();
      },
      resume() {
        scene.resumeGame();
      },
      hoist() {
        return scene.hoist();
      },
      setVowels(left, right) {
        scene.setVowels(left, right);
      },
      startGame() {
        scene.startGame();
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXBaN0l3Qy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvUmVnYXR0YVNjZW5lLnRzIiwgIi4uL3NyYy90eXBlcy50cyIsICIuLi9zcmMvd29yZHMudHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvc3RvcmFnZS50cyIsICIuLi9zcmMvdWkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgUmVnYXR0YVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvUmVnYXR0YVNjZW5lJztcbmltcG9ydCB7IFJlZ2F0dGFVSSB9IGZyb20gJy4vdWknO1xuaW1wb3J0IHsgYXR0YWNoUmVnYXR0YUF1dG9TYXZlLCBsb2FkUmVnYXR0YVNhdmUgfSBmcm9tICcuL3N0b3JhZ2UnO1xuaW1wb3J0IHsgTGVmdFZvd2VsLCBSaWdodFZvd2VsIH0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lOiBQaGFzZXIuR2FtZSk6IHZvaWQge1xuICBjb25zdCBub2RlcyA9IChnYW1lLnJlbmRlcmVyIGFzIGFueSk/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBmb3IgY3VzdG9tIE9GTCBmb250cyB0byBsb2FkIGJlZm9yZSByZW5kZXJpbmcgY2FudmFzIHRleHRcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZSBmb250IGxvYWRpbmcgdGltZW91dFxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IHNhdmVEYXRhID0gYXdhaXQgbG9hZFJlZ2F0dGFTYXZlKCk7XG4gIGNvbnN0IHNjZW5lID0gbmV3IFJlZ2F0dGFTY2VuZSgpO1xuXG4gIGNvbnN0IHVpID0gbmV3IFJlZ2F0dGFVSSh7XG4gICAgb25TdGFydDogKCkgPT4gc2NlbmUuc3RhcnRHYW1lKCksXG4gICAgb25TZWxlY3RMZWZ0OiAodjogTGVmdFZvd2VsKSA9PiBzY2VuZS5zZXRMZWZ0Vm93ZWwodiksXG4gICAgb25TZWxlY3RSaWdodDogKHY6IFJpZ2h0Vm93ZWwpID0+IHNjZW5lLnNldFJpZ2h0Vm93ZWwodiksXG4gICAgb25Ib2lzdDogKCkgPT4gc2NlbmUuaG9pc3QoKSxcbiAgICBvbk9wZW5TaG9wOiAoKSA9PiBzY2VuZS5vcGVuSGFyYm9yU2hvcCgpLFxuICAgIG9uQ2xvc2VTaG9wOiAoKSA9PiBzY2VuZS5jbG9zZUhhcmJvclNob3AoKSxcbiAgICBvbk5leHRMZWc6ICgpID0+IHNjZW5lLnN0YXJ0TmV4dExlZygpLFxuICAgIG9uQnV5VmFybmlzaDogKCkgPT4gc2NlbmUuYnV5SHVsbFZhcm5pc2goKSxcbiAgICBvbkJ1eUNvbXBhc3M6ICgpID0+IHNjZW5lLmJ1eUNvbXBhc3NDaGFybSgpLFxuICAgIG9uQnV5VmFuZTogKCkgPT4gc2NlbmUuYnV5V2VhdGhlclZhbmUoKSxcbiAgfSk7XG5cbiAgc2NlbmUuYXR0YWNoRXh0ZXJuYWwodWksIHNhdmVEYXRhKTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLXJvb3QnLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCB8fCAxMjgwLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0IHx8IDcyMCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjODdjZGU4JyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIGNhbGxiYWNrczoge1xuICAgICAgcG9zdEJvb3Q6IGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdCxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICBzY2VuZS5wYXVzZUdhbWUoKTtcbiAgfSk7XG4gIGdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRyZXN0b3JlZCcsICgpID0+IHtcbiAgICBzY2VuZS5yZXN1bWVHYW1lKCk7XG4gIH0pO1xuXG4gIC8vIEF1dG8tc2F2ZSBsaWZldGltZSBwcm9ncmVzcyAmIHVwZ3JhZGVzXG4gIGF0dGFjaFJlZ2F0dGFBdXRvU2F2ZSgoKSA9PiBzYXZlRGF0YSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyAmIGRlYnVnZ2luZ1xuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gc2NlbmUuZ2V0U25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIHNjZW5lLnNpbShzZWNvbmRzKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2NlbmUucGF1c2VHYW1lKCk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzY2VuZS5yZXN1bWVHYW1lKCk7XG4gICAgfSxcbiAgICBob2lzdCgpIHtcbiAgICAgIHJldHVybiBzY2VuZS5ob2lzdCgpO1xuICAgIH0sXG4gICAgc2V0Vm93ZWxzKGxlZnQ6IExlZnRWb3dlbCwgcmlnaHQ6IFJpZ2h0Vm93ZWwpIHtcbiAgICAgIHNjZW5lLnNldFZvd2VscyhsZWZ0LCByaWdodCk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICBzY2VuZS5zdGFydEdhbWUoKTtcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3RzdHJhcCgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7XG4gIEJ1b3lXb3JkLFxuICBDdXJyZW50SW5mbyxcbiAgR2FtZVNjcmVlbixcbiAgR2FtZVNuYXBzaG90LFxuICBMRUZUX1ZPV0VMUyxcbiAgTGVmdFZvd2VsLFxuICBSSUdIVF9WT1dFTFMsXG4gIFJpZ2h0Vm93ZWwsXG4gIFNhdmVEYXRhLFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBnZXRMZWdDb25maWcsIHBpY2tXb3Jkc0ZvckxlZyB9IGZyb20gJy4uL3dvcmRzJztcbmltcG9ydCB7IHJlZ2F0dGFBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7XG4gIENPTVBBU1NfQ09TVCxcbiAgVkFORV9DT1NULFxuICBnZXRWYXJuaXNoQ29zdCxcbiAgc2F2ZVJlZ2F0dGFQcm9ncmVzcyxcbn0gZnJvbSAnLi4vc3RvcmFnZSc7XG5pbXBvcnQgdHlwZSB7IFJlZ2F0dGFVSSB9IGZyb20gJy4uL3VpJztcblxuaW50ZXJmYWNlIEJ1b3lFbnRpdHkge1xuICB3b3JsZFg6IG51bWJlcjtcbiAgYmFzZU9mZnNldFk6IG51bWJlcjtcbiAgd29yZDogQnVveVdvcmQ7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHdvcmRUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgc29sdmVkOiBib29sZWFuO1xuICBwYXNzZWQ6IGJvb2xlYW47XG4gIHJpbmdUaW1lcjogbnVtYmVyO1xuICBhdHRlbXB0czogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQ3VycmVudFJpYmJvbiB7XG4gIHdvcmxkWDogbnVtYmVyO1xuICBvZmZzZXRZOiBudW1iZXI7XG4gIGxlbmd0aDogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgR3VsbEVudGl0eSB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICBib2JQaGFzZTogbnVtYmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbn1cblxuaW50ZXJmYWNlIFNwcmF5UGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFJlZ2F0dGFTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgdWkhOiBSZWdhdHRhVUk7XG4gIHByaXZhdGUgc2F2ZURhdGEhOiBTYXZlRGF0YTtcblxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG5cbiAgLy8gUGFyYWxsYXggbGF5ZXJzXG4gIHByaXZhdGUgc2t5VGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIGNsaWZmc1RpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSBzZWFCYWNrZHJvcEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB3YXZlc0JhY2tUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgd2F2ZXNGcm9udFRpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcblxuICAvLyBHcmFwaGljcyBsYXllcnNcbiAgcHJpdmF0ZSBjdXJyZW50R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIC8vIEJvYXQgJiB0d2luIHNhaWxzXG4gIHByaXZhdGUgYm9hdENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgYm9hdEh1bGwhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbGVmdFNhaWxTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbGVmdFNhaWxFbWJsZW0hOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcmlnaHRTYWlsU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHJpZ2h0U2FpbEVtYmxlbSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcblxuICAvLyBXb3JsZCBlbnRpdGllc1xuICBwcml2YXRlIGJ1b3lzOiBCdW95RW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSBmaW5pc2hDb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBmaW5pc2hXb3JsZFggPSAzMjAwO1xuICBwcml2YXRlIGN1cnJlbnRSaWJib25zOiBDdXJyZW50UmliYm9uW10gPSBbXTtcbiAgcHJpdmF0ZSBndWxsczogR3VsbEVudGl0eVtdID0gW107XG4gIHByaXZhdGUgcGFydGljbGVzOiBTcHJheVBhcnRpY2xlW10gPSBbXTtcblxuICAvLyBTaW11bGF0aW9uIHN0YXRlXG4gIHByaXZhdGUgc2ltVGltZSA9IDA7XG4gIHByaXZhdGUgd29ybGRYID0gMDtcbiAgcHJpdmF0ZSBib2F0T2Zmc2V0WSA9IDA7XG4gIHByaXZhdGUgYm9hdFZ4ID0gNjg7XG4gIHByaXZhdGUgYm9hdFZ5ID0gMDtcbiAgcHJpdmF0ZSBzdXJnZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBsdWZmVGltZXIgPSAwO1xuICBwcml2YXRlIGJpbGxvd0Ftb3VudCA9IDA7XG5cbiAgLy8gQ291cnNlICYgcGhvbmljcyBzdGF0ZVxuICBwcml2YXRlIGxlZ0luZGV4ID0gMDtcbiAgcHJpdmF0ZSBsZWdOYW1lID0gJ0xlZyAxOiBTdW5saXQgQ292ZSc7XG4gIHByaXZhdGUgYnVveUluZGV4ID0gMDtcbiAgcHJpdmF0ZSBjdXJyZW50U3RyZW5ndGhTY2FsZSA9IDAuMzU7XG4gIHByaXZhdGUgY3VycmVudEluZm86IEN1cnJlbnRJbmZvID0ge1xuICAgIGRpcmVjdGlvbjogJ2NhbG0nLFxuICAgIHN0cmVuZ3RoOiAwLFxuICAgIGxhYmVsOiAnQ2FsbSBCcmVlemUnLFxuICB9O1xuXG4gIHByaXZhdGUgbGVmdFZvd2VsOiBMZWZ0Vm93ZWwgPSAnYSc7XG4gIHByaXZhdGUgcmlnaHRWb3dlbDogUmlnaHRWb3dlbCA9ICdpJztcblxuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIGJlc3RTdHJlYWtUaGlzUnVuID0gMDtcbiAgcHJpdmF0ZSB3b3Jkc1NwZWxsZWRUaGlzTGVnID0gMDtcblxuICAvLyBMYXlvdXQgbWV0cmljc1xuICBwcml2YXRlIHZpZXdXID0gMTI4MDtcbiAgcHJpdmF0ZSB2aWV3SCA9IDcyMDtcbiAgcHJpdmF0ZSB3YXRlckxpbmVZID0gNDcwO1xuICBwcml2YXRlIGJvYXRTY3JlZW5YID0gMjkwO1xuXG4gIC8vIElucHV0IGNvb2xkb3ducyBmb3IgZ2FtZXBhZFxuICBwcml2YXRlIGdwUHJldkJ1dHRvbnM6IGJvb2xlYW5bXSA9IFtdO1xuICBwcml2YXRlIGdwUHJldkF4aXNYID0gMDtcbiAgcHJpdmF0ZSBncFByZXZBeGlzWSA9IDA7XG5cbiAgcHJpdmF0ZSBib3VuZFJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdSZWdhdHRhU2NlbmUnIH0pO1xuICB9XG5cbiAgYXR0YWNoRXh0ZXJuYWwodWk6IFJlZ2F0dGFVSSwgc2F2ZURhdGE6IFNhdmVEYXRhKTogdm9pZCB7XG4gICAgdGhpcy51aSA9IHVpO1xuICAgIHRoaXMuc2F2ZURhdGEgPSBzYXZlRGF0YTtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdza3lfaG9yaXpvbicsICdhc3NldHMvYmFja2dyb3VuZHMvc2t5X2hvcml6b24ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjb2FzdGFsX2NsaWZmcycsICdhc3NldHMvYmFja2dyb3VuZHMvY29hc3RhbF9jbGlmZnMucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdvY2Vhbl93YXZlc19iYWNrJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9vY2Vhbl93YXZlc19iYWNrLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnb2NlYW5fd2F2ZXNfZnJvbnQnLCAnYXNzZXRzL2JhY2tncm91bmRzL29jZWFuX3dhdmVzX2Zyb250LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc2FpbGJvYXRfaHVsbCcsICdhc3NldHMvc3ByaXRlcy9zYWlsYm9hdF9odWxsLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc2FpbF9wYW5lbCcsICdhc3NldHMvc3ByaXRlcy9zYWlsX3BhbmVsLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYnVveScsICdhc3NldHMvc3ByaXRlcy9idW95LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZmluaXNoX2FyY2gnLCAnYXNzZXRzL3Nwcml0ZXMvZmluaXNoX2FyY2gucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdndWxsJywgJ2Fzc2V0cy9zcHJpdGVzL2d1bGwucG5nJyk7XG4gICAgZm9yIChjb25zdCB2IG9mIExFRlRfVk9XRUxTKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoYGVtYmxlbV9sZWZ0XyR7dn1gLCBgYXNzZXRzL3Nwcml0ZXMvZW1ibGVtX2xlZnRfJHt2fS5wbmdgKTtcbiAgICB9XG4gICAgZm9yIChjb25zdCB2IG9mIFJJR0hUX1ZPV0VMUykge1xuICAgICAgdGhpcy5sb2FkLmltYWdlKGBlbWJsZW1fcmlnaHRfJHt2fWAsIGBhc3NldHMvc3ByaXRlcy9lbWJsZW1fcmlnaHRfJHt2fS5wbmdgKTtcbiAgICB9XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgcGVyLXJ1biBmbGFncyBzYWZlbHlcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2ltVGltZSA9IDA7XG4gICAgdGhpcy5sZWZ0Vm93ZWwgPSAnYSc7XG4gICAgdGhpcy5yaWdodFZvd2VsID0gJ2knO1xuICAgIHRoaXMuc3VyZ2VUaW1lciA9IDA7XG4gICAgdGhpcy5sdWZmVGltZXIgPSAwO1xuICAgIHRoaXMucGFydGljbGVzID0gW107XG4gICAgdGhpcy5idW95cyA9IFtdO1xuICAgIHRoaXMuZ3VsbHMgPSBbXTtcbiAgICB0aGlzLmN1cnJlbnRSaWJib25zID0gW107XG5cbiAgICB0aGlzLnZpZXdXID0gdGhpcy5zY2FsZS53aWR0aCB8fCAxMjgwO1xuICAgIHRoaXMudmlld0ggPSB0aGlzLnNjYWxlLmhlaWdodCB8fCA3MjA7XG5cbiAgICAvLyAxLiBTa3kgYmFja2Ryb3BcbiAgICB0aGlzLnNreVRpbGUgPSB0aGlzLmFkZC50aWxlU3ByaXRlKDAsIDAsIHRoaXMudmlld1csIHRoaXMudmlld0gsICdza3lfaG9yaXpvbicpLnNldE9yaWdpbigwLCAwKS5zZXREZXB0aCgwKTtcblxuICAgIC8vIDIuIERpc3RhbnQgY29hc3RhbCBjbGlmZnMgJiBsaWdodGhvdXNlXG4gICAgdGhpcy5jbGlmZnNUaWxlID0gdGhpcy5hZGQudGlsZVNwcml0ZSgwLCAwLCB0aGlzLnZpZXdXLCAzMDAsICdjb2FzdGFsX2NsaWZmcycpLnNldE9yaWdpbigwLCAwLjUpLnNldERlcHRoKDIpO1xuXG4gICAgLy8gMi41IFN1bmxpdCB0dXJxdW9pc2Ugd2F0ZXJjb2xvciBzZWEgc3VyZmFjZSBiZWxvdyBob3Jpem9uXG4gICAgdGhpcy5zZWFCYWNrZHJvcEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMyk7XG5cbiAgICAvLyAzLiBNaWQgb2NlYW4gd2F2ZXNcbiAgICB0aGlzLndhdmVzQmFja1RpbGUgPSB0aGlzLmFkZC50aWxlU3ByaXRlKDAsIDAsIHRoaXMudmlld1csIDMwMCwgJ29jZWFuX3dhdmVzX2JhY2snKS5zZXRPcmlnaW4oMCwgMCkuc2V0RGVwdGgoNCkuc2V0QWxwaGEoMC43Mik7XG5cbiAgICAvLyA0LiBUaWRhbCBjdXJyZW50IHdhdGVyY29sb3IgcmliYm9uc1xuICAgIHRoaXMuY3VycmVudEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNSk7XG5cbiAgICAvLyA1LiBTZWFndWxscyBpbiB0aGUgc2t5XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIGNvbnN0IGdTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZ3VsbCcpLnNldERlcHRoKDMpO1xuICAgICAgdGhpcy5ndWxscy5wdXNoKHtcbiAgICAgICAgeDogKGkgKyAwLjUpICogNDIwLFxuICAgICAgICB5OiA5NSArIGkgKiAzOCxcbiAgICAgICAgc3BlZWQ6IDI2ICsgaSAqIDksXG4gICAgICAgIGJvYlBoYXNlOiBpICogMi4xLFxuICAgICAgICBzcHJpdGU6IGdTcHJpdGUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyA2LiBTYWlsYm9hdCArIFR3aW4gU2FpbHMgY29udGFpbmVyIChkZXB0aCAxMilcbiAgICB0aGlzLmJ1aWxkQm9hdCgpO1xuXG4gICAgLy8gNy4gU3ByYXkgJiB3aW5kIHN0cmVha3MgZ3JhcGhpY3MgKGRlcHRoIDE0KVxuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE0KTtcblxuICAgIC8vIDguIEZvcmVncm91bmQgb2NlYW4gd2F2ZXMgKGRlcHRoIDE2KVxuICAgIHRoaXMud2F2ZXNGcm9udFRpbGUgPSB0aGlzLmFkZC50aWxlU3ByaXRlKDAsIDAsIHRoaXMudmlld1csIDIyMCwgJ29jZWFuX3dhdmVzX2Zyb250Jykuc2V0T3JpZ2luKDAsIDApLnNldERlcHRoKDE2KS5zZXRBbHBoYSgwLjkyKTtcblxuICAgIC8vIFNldCB1cCBpbml0aWFsIGxlZyBpbiBiYWNrZ3JvdW5kIHNvIHRpdGxlIHNjcmVlbiBzaG93cyBsaXZlIGFuaW1hdGVkIG9jZWFuICYgYm9hdFxuICAgIHRoaXMuc2V0dXBMZWcoMCwgZmFsc2UpO1xuICAgIHRoaXMubGF5b3V0QWxsKHRoaXMudmlld1csIHRoaXMudmlld0gpO1xuXG4gICAgLy8gUmVzaXplIGxpc3RlbmVyIHdpdGggY2xlYW4gdGVhcmRvd25cbiAgICB0aGlzLmJvdW5kUmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXRBbGwoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmJvdW5kUmVzaXplSGFuZGxlcik7XG5cbiAgICAvLyBLZXlib2FyZCBjb250cm9sc1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duJywgdGhpcy5oYW5kbGVLZXlEb3duLCB0aGlzKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuYm91bmRSZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmJvdW5kUmVzaXplSGFuZGxlcik7XG4gICAgICB9XG4gICAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vZmYoJ2tleWRvd24nLCB0aGlzLmhhbmRsZUtleURvd24sIHRoaXMpO1xuICAgIH0pO1xuXG4gICAgLy8gU2hvdyB0aXRsZSBvdmVybGF5IG9uY2Ugc2NlbmUgaXMgZnVsbHkgcmVhZHlcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy51aT8uc2hvd1RpdGxlKCk7XG4gICAgdGhpcy51aT8uc3luY1N0YXRlKHRoaXMuZ2V0U25hcHNob3QoKSwgZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEJvYXQoKTogdm9pZCB7XG4gICAgdGhpcy5ib2F0Q29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKHRoaXMuYm9hdFNjcmVlblgsIHRoaXMud2F0ZXJMaW5lWSkuc2V0RGVwdGgoMTIpO1xuXG4gICAgLy8gU2FpbGJvYXQgaHVsbCAoNTEyeDUxMiwgaHVsbCBib2R5IGFyb3VuZCB5PTQxNy4uNTAyLCBtYXN0cyBhdCB4PTE5Ni4uMjEzIGFuZCB4PTMwNi4uMzIyKVxuICAgIHRoaXMuYm9hdEh1bGwgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc2FpbGJvYXRfaHVsbCcpLnNldE9yaWdpbigwLjUsIDAuODYpO1xuXG4gICAgLy8gTGVmdCAoYWZ0KSBzYWlsIG1vdW50ZWQgY2xlYW5seSBvbiBhZnQgbWFzdFxuICAgIHRoaXMubGVmdFNhaWxTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgtNjAsIC0xMzgsICdzYWlsX3BhbmVsJykuc2V0T3JpZ2luKDAuMjQsIDAuNTIpLnNldFNjYWxlKDAuNzYpO1xuICAgIHRoaXMubGVmdFNhaWxFbWJsZW0gPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsIGBlbWJsZW1fbGVmdF8ke3RoaXMubGVmdFZvd2VsfWApXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMyk7XG5cbiAgICAvLyBNYWtlIGxlZnQgc2FpbCBkaXJlY3RseSBjbGlja2FibGUvdGFwcGFibGUgdG8gY3ljbGUgbGVmdCB2b3dlbFxuICAgIHRoaXMubGVmdFNhaWxTcHJpdGUuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMubGVmdFNhaWxTcHJpdGUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMucGF1c2VkKSB7XG4gICAgICAgIHRoaXMuY3ljbGVMZWZ0Vm93ZWwoMSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBSaWdodCAoZm9yZSkgc2FpbCBtb3VudGVkIGNsZWFubHkgb24gZm9yZSBtYXN0XG4gICAgdGhpcy5yaWdodFNhaWxTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSg1NCwgLTEzMiwgJ3NhaWxfcGFuZWwnKS5zZXRPcmlnaW4oMC4yNCwgMC41Mikuc2V0U2NhbGUoMC43Nik7XG4gICAgdGhpcy5yaWdodFNhaWxFbWJsZW0gPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsIGBlbWJsZW1fcmlnaHRfJHt0aGlzLnJpZ2h0Vm93ZWx9YClcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDEzKTtcblxuICAgIC8vIE1ha2UgcmlnaHQgc2FpbCBkaXJlY3RseSBjbGlja2FibGUvdGFwcGFibGUgdG8gY3ljbGUgcmlnaHQgdm93ZWxcbiAgICB0aGlzLnJpZ2h0U2FpbFNwcml0ZS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5yaWdodFNhaWxTcHJpdGUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMucGF1c2VkKSB7XG4gICAgICAgIHRoaXMuY3ljbGVSaWdodFZvd2VsKDEpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5ib2F0Q29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLmJvYXRIdWxsLFxuICAgICAgdGhpcy5sZWZ0U2FpbFNwcml0ZSxcbiAgICAgIHRoaXMucmlnaHRTYWlsU3ByaXRlLFxuICAgIF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRBbGwod2lkdGg6IG51bWJlciwgaGVpZ2h0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnZpZXdXID0gTWF0aC5tYXgoMzIwLCB3aWR0aCk7XG4gICAgdGhpcy52aWV3SCA9IE1hdGgubWF4KDI0MCwgaGVpZ2h0KTtcblxuICAgIC8vIEtlZXAgd2F0ZXIgbGluZSBjb21mb3J0YWJseSBiZXR3ZWVuIHRvcCBIVUQgYW5kIGJvdHRvbSBkb2NrXG4gICAgdGhpcy53YXRlckxpbmVZID0gTWF0aC5yb3VuZCh0aGlzLnZpZXdIICogMC42MSk7XG4gICAgdGhpcy5ib2F0U2NyZWVuWCA9IE1hdGgucm91bmQoTWF0aC5taW4odGhpcy52aWV3VyAqIDAuMjgsIDMzMCkpO1xuXG4gICAgLy8gU2NhbGUgYm9hdCBwcm9wb3J0aW9uYWxseSB0byB2aWV3cG9ydCBoZWlnaHRcbiAgICBjb25zdCBib2F0U2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnZpZXdIIC8gMTI4MCwgMC4zNCwgMC41Nik7XG4gICAgdGhpcy5ib2F0Q29udGFpbmVyLnNldFNjYWxlKGJvYXRTY2FsZSk7XG5cbiAgICAvLyBTa3kgZmlsbHMgZnVsbCBzY3JlZW5cbiAgICBjb25zdCBza3lTY2FsZSA9IE1hdGgubWF4KHRoaXMudmlld0ggLyAxMDI0LCAwLjUpO1xuICAgIHRoaXMuc2t5VGlsZS5zZXRQb3NpdGlvbigwLCAwKS5zZXRTaXplKHRoaXMudmlld1csIHRoaXMudmlld0gpLnNldFRpbGVTY2FsZShza3lTY2FsZSwgc2t5U2NhbGUpO1xuXG4gICAgLy8gQ29hc3RhbCBjbGlmZnMgc2l0IHJpZ2h0IGFsb25nIHRoZSBob3Jpem9uIGFib3ZlIHRoZSB3YXRlclxuICAgIGNvbnN0IGNsaWZmU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnZpZXdIIC8gMTY1MCwgMC4yOCwgMC41Nik7XG4gICAgY29uc3QgY2xpZmZIID0gTWF0aC5yb3VuZCgxMDI0ICogY2xpZmZTY2FsZSk7XG4gICAgY29uc3QgaG9yaXpvblkgPSBNYXRoLnJvdW5kKHRoaXMud2F0ZXJMaW5lWSAtIDc2KTtcbiAgICB0aGlzLmNsaWZmc1RpbGVcbiAgICAgIC5zZXRQb3NpdGlvbigwLCBob3Jpem9uWSAtIGNsaWZmSCAqIDAuMDQpXG4gICAgICAuc2V0U2l6ZSh0aGlzLnZpZXdXLCBjbGlmZkgpXG4gICAgICAuc2V0VGlsZVNjYWxlKGNsaWZmU2NhbGUsIGNsaWZmU2NhbGUpO1xuXG4gICAgLy8gRHJhdyBzdW5saXQgdHVycXVvaXNlIGNvYXN0YWwgd2F0ZXIgZ3JhZGllbnQgZnJvbSBob3Jpem9uWSB0byBib3R0b20gb2Ygc2NyZWVuXG4gICAgdGhpcy5zZWFCYWNrZHJvcEdmeC5jbGVhcigpO1xuICAgIGNvbnN0IHNlYUggPSB0aGlzLnZpZXdIIC0gaG9yaXpvblk7XG4gICAgdGhpcy5zZWFCYWNrZHJvcEdmeC5maWxsR3JhZGllbnRTdHlsZSgweDdmZDhlMiwgMHg3ZmQ4ZTIsIDB4MmM5ZmIwLCAweDJjOWZiMCwgMC45MiwgMC45MiwgMC45OCwgMC45OCk7XG4gICAgdGhpcy5zZWFCYWNrZHJvcEdmeC5maWxsUmVjdCgwLCBob3Jpem9uWSwgdGhpcy52aWV3Vywgc2VhSCk7XG4gICAgLy8gU3VidGxlIHN1bmxpdCBzaGltbWVyIGJhbmRzIGFjcm9zcyB0aGUgd2F0ZXJcbiAgICB0aGlzLnNlYUJhY2tkcm9wR2Z4LmZpbGxTdHlsZSgweGQ5ZjhmNSwgMC4yNik7XG4gICAgdGhpcy5zZWFCYWNrZHJvcEdmeC5maWxsUmVjdCgwLCBob3Jpem9uWSArIDEyLCB0aGlzLnZpZXdXLCAxMCk7XG4gICAgdGhpcy5zZWFCYWNrZHJvcEdmeC5maWxsU3R5bGUoMHhiNmVjZWEsIDAuMjIpO1xuICAgIHRoaXMuc2VhQmFja2Ryb3BHZnguZmlsbFJlY3QoMCwgaG9yaXpvblkgKyA0NiwgdGhpcy52aWV3VywgMTQpO1xuICAgIHRoaXMuc2VhQmFja2Ryb3BHZnguZmlsbFN0eWxlKDB4MWY4Nzk4LCAwLjE4KTtcbiAgICB0aGlzLnNlYUJhY2tkcm9wR2Z4LmZpbGxSZWN0KDAsIHRoaXMud2F0ZXJMaW5lWSArIDE4LCB0aGlzLnZpZXdXLCBzZWFIKTtcblxuICAgIC8vIEJhY2sgb2NlYW4gd2F2ZXMgc2l0IG5pY2VseSBhY3Jvc3MgdGhlIG1pZC1sb3dlciBvY2VhbiBiYW5kXG4gICAgY29uc3QgYmFja1dhdmVTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMudmlld0ggLyAyMzUwLCAwLjIyLCAwLjM2KTtcbiAgICBjb25zdCBiYWNrV2F2ZUggPSBNYXRoLnJvdW5kKDEwMjQgKiBiYWNrV2F2ZVNjYWxlKTtcbiAgICB0aGlzLndhdmVzQmFja1RpbGVcbiAgICAgIC5zZXRQb3NpdGlvbigwLCB0aGlzLndhdGVyTGluZVkgLSBiYWNrV2F2ZUggKiAwLjM2KVxuICAgICAgLnNldFNpemUodGhpcy52aWV3VywgYmFja1dhdmVIKVxuICAgICAgLnNldFRpbGVTY2FsZShiYWNrV2F2ZVNjYWxlLCBiYWNrV2F2ZVNjYWxlKTtcblxuICAgIC8vIEZvcmVncm91bmQgd2F2ZXMgc2l0IGFsb25nIHRoZSB2ZXJ5IGJvdHRvbSBzdHJpcCBzbyB0aGV5IGZyYW1lIHRoZSBib3R0b20gY29udHJvbHMgY2xlYW5seVxuICAgIGNvbnN0IGZyb250V2F2ZVNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy52aWV3SCAvIDI2MDAsIDAuMTgsIDAuMzApO1xuICAgIGNvbnN0IGZyb250V2F2ZUggPSBNYXRoLnJvdW5kKDEwMjQgKiBmcm9udFdhdmVTY2FsZSk7XG4gICAgdGhpcy53YXZlc0Zyb250VGlsZVxuICAgICAgLnNldFBvc2l0aW9uKDAsIHRoaXMudmlld0ggLSBmcm9udFdhdmVIICogMC43MilcbiAgICAgIC5zZXRTaXplKHRoaXMudmlld1csIGZyb250V2F2ZUgpXG4gICAgICAuc2V0VGlsZVNjYWxlKGZyb250V2F2ZVNjYWxlLCBmcm9udFdhdmVTY2FsZSk7XG5cbiAgICAvLyBVcGRhdGUgZ3VsbCBzY2FsZVxuICAgIGNvbnN0IGd1bGxTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMudmlld0ggLyAyNDAwLCAwLjE4LCAwLjM0KTtcbiAgICBmb3IgKGNvbnN0IGcgb2YgdGhpcy5ndWxscykge1xuICAgICAgZy5zcHJpdGUuc2V0U2NhbGUoZ3VsbFNjYWxlKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgYnVveSBzY2FsZXNcbiAgICBjb25zdCBidW95U2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnZpZXdIIC8gMTM4MCwgMC4zMiwgMC41NCk7XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYnVveXMpIHtcbiAgICAgIGIuY29udGFpbmVyLnNldFNjYWxlKGJ1b3lTY2FsZSk7XG4gICAgfVxuICAgIGlmICh0aGlzLmZpbmlzaENvbnRhaW5lcikge1xuICAgICAgdGhpcy5maW5pc2hDb250YWluZXIuc2V0U2NhbGUoYnVveVNjYWxlICogMS4xMik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckNvdXJzZUVudGl0aWVzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJ1b3lzKSB7XG4gICAgICBiLmNvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuYnVveXMgPSBbXTtcbiAgICBpZiAodGhpcy5maW5pc2hDb250YWluZXIpIHtcbiAgICAgIHRoaXMuZmluaXNoQ29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICAgIHRoaXMuZmluaXNoQ29udGFpbmVyID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5jdXJyZW50UmliYm9ucyA9IFtdO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cExlZyhsZWdJbmRleDogbnVtYmVyLCByZXNldFNjb3JlSWZGaXJzdDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJDb3Vyc2VFbnRpdGllcygpO1xuXG4gICAgY29uc3QgY2ZnID0gZ2V0TGVnQ29uZmlnKGxlZ0luZGV4KTtcbiAgICB0aGlzLmxlZ0luZGV4ID0gbGVnSW5kZXg7XG4gICAgdGhpcy5sZWdOYW1lID0gY2ZnLm5hbWU7XG4gICAgdGhpcy5jdXJyZW50U3RyZW5ndGhTY2FsZSA9IGNmZy5jdXJyZW50U3RyZW5ndGg7XG4gICAgdGhpcy5idW95SW5kZXggPSAwO1xuICAgIHRoaXMud29yZHNTcGVsbGVkVGhpc0xlZyA9IDA7XG5cbiAgICBpZiAocmVzZXRTY29yZUlmRmlyc3QgJiYgbGVnSW5kZXggPT09IDApIHtcbiAgICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgICAgdGhpcy5iZXN0U3RyZWFrVGhpc1J1biA9IDA7XG4gICAgfVxuXG4gICAgdGhpcy53b3JsZFggPSAwO1xuICAgIHRoaXMuYm9hdE9mZnNldFkgPSAwO1xuICAgIHRoaXMuYm9hdFZ4ID0gNzYgKyB0aGlzLnNhdmVEYXRhLnVwZ3JhZGVzLmh1bGxWYXJuaXNoICogMTQ7XG4gICAgdGhpcy5ib2F0VnkgPSAwO1xuICAgIHRoaXMuc3VyZ2VUaW1lciA9IDA7XG4gICAgdGhpcy5sdWZmVGltZXIgPSAwO1xuICAgIHRoaXMuYmlsbG93QW1vdW50ID0gMDtcblxuICAgIGNvbnN0IHdvcmRzID0gcGlja1dvcmRzRm9yTGVnKGNmZyk7XG4gICAgY29uc3QgYnVveVNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy52aWV3SCAvIDEzODAsIDAuMzIsIDAuNTQpO1xuXG4gICAgd29yZHMuZm9yRWFjaCgod29yZCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB3b3JsZFggPSA0MzAgKyBpZHggKiBjZmcuYnVveVNwYWNpbmc7XG4gICAgICBjb25zdCBiYXNlT2Zmc2V0WSA9ICgoaWR4ICUgMiA9PT0gMCA/IC0xIDogMSkgKiAxOCkgKyAoaWR4ICUgMyAtIDEpICogODtcblxuICAgICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEwKS5zZXRTY2FsZShidW95U2NhbGUpO1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2J1b3knKS5zZXRPcmlnaW4oMC41LCAwLjc4KTtcblxuICAgICAgLy8gU2lnbmJvYXJkIHBsYXF1ZSBvbiBidW95LnBuZyAoMjU2eDUxMikgc2l0cyBhcm91bmQgeT0yNzMuLjMxNyAtPiByZWxhdGl2ZSB0byBvcmlnaW4gKDAuNSwgMC43OCkgYXQgeT0zOTkgLT4gb2Zmc2V0IHkgfiAtMTA0XG4gICAgICBjb25zdCB3b3JkVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIC0xMDQsIGAke3dvcmQucHJlZml4fSBfIF8gJHt3b3JkLnN1ZmZpeH1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZScsXG4gICAgICAgICAgZm9udFNpemU6ICczMnB4JyxcbiAgICAgICAgICBjb2xvcjogJyMxNjMyNGYnLFxuICAgICAgICAgIHN0cm9rZTogJyNmZmY5ZWUnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogNixcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb250YWluZXIuYWRkKFtzcHJpdGUsIHdvcmRUZXh0XSk7XG5cbiAgICAgIHRoaXMuYnVveXMucHVzaCh7XG4gICAgICAgIHdvcmxkWCxcbiAgICAgICAgYmFzZU9mZnNldFksXG4gICAgICAgIHdvcmQsXG4gICAgICAgIGNvbnRhaW5lcixcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICB3b3JkVGV4dCxcbiAgICAgICAgc29sdmVkOiBmYWxzZSxcbiAgICAgICAgcGFzc2VkOiBmYWxzZSxcbiAgICAgICAgcmluZ1RpbWVyOiAwLFxuICAgICAgICBhdHRlbXB0czogMCxcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5maW5pc2hXb3JsZFggPSA0MzAgKyB3b3Jkcy5sZW5ndGggKiBjZmcuYnVveVNwYWNpbmcgKyAxNDA7XG4gICAgY29uc3QgZmluaXNoQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEwKS5zZXRTY2FsZShidW95U2NhbGUgKiAxLjEyKTtcbiAgICBjb25zdCBmaW5pc2hTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZmluaXNoX2FyY2gnKS5zZXRPcmlnaW4oMC41LCAwLjg0KTtcbiAgICBjb25zdCBmaW5pc2hMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMjU1LCAnRklOSVNIJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lJyxcbiAgICAgICAgZm9udFNpemU6ICczMHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmOWVlJyxcbiAgICAgICAgc3Ryb2tlOiAnIzE2MzI0ZicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgZmluaXNoQ29udGFpbmVyLmFkZChbZmluaXNoU3ByaXRlLCBmaW5pc2hMYWJlbF0pO1xuICAgIHRoaXMuZmluaXNoQ29udGFpbmVyID0gZmluaXNoQ29udGFpbmVyO1xuXG4gICAgLy8gU2VlZCB3YXRlcmNvbG9yIHRpZGFsIGN1cnJlbnQgcmliYm9ucyBhY3Jvc3MgdGhlIGxlZ1xuICAgIGZvciAobGV0IHggPSAxODA7IHggPCB0aGlzLmZpbmlzaFdvcmxkWCArIDQwMDsgeCArPSAyMTApIHtcbiAgICAgIHRoaXMuY3VycmVudFJpYmJvbnMucHVzaCh7XG4gICAgICAgIHdvcmxkWDogeCxcbiAgICAgICAgb2Zmc2V0WTogLTM2ICsgKCh4ICogMzcpICUgODgpLFxuICAgICAgICBsZW5ndGg6IDExMCArICgoeCAqIDE5KSAlIDcwKSxcbiAgICAgICAgcGhhc2U6ICh4ICUgMzE0KSAvIDUwLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jU2FpbFZpc3VhbHMoKTtcbiAgICB0aGlzLnVpPy5zeW5jU3RhdGUodGhpcy5nZXRTbmFwc2hvdCgpLCBmYWxzZSk7XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PSBQVUJMSUMgQ09OVFJPTFMgQVBJID09PT09PT09PT09PT09PT09PT09XG5cbiAgcHVibGljIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zZXR1cExlZygwLCB0cnVlKTtcbiAgICB0aGlzLnVpPy5zaG93UGxheWluZygpO1xuICAgIHRoaXMudWk/LnNob3dUb2FzdCgnTWF0Y2ggdGhlIHZvd2VsIHRlYW0gJiBwcmVzcyBIT0lTVCEnLCAnaW5mbycpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV4dExlZygpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2V0dXBMZWcodGhpcy5sZWdJbmRleCArIDEsIGZhbHNlKTtcbiAgICB0aGlzLnVpPy5zaG93UGxheWluZygpO1xuICAgIHRoaXMudWk/LnNob3dUb2FzdChgJHt0aGlzLmxlZ05hbWV9IFx1MjAxNCBGYWlyIHdpbmRzIWAsICdpbmZvJyk7XG4gIH1cblxuICBwdWJsaWMgcmVwbGF5RnJvbUxlZ09uZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2V0dXBMZWcoMCwgdHJ1ZSk7XG4gICAgdGhpcy51aT8uc2hvd1BsYXlpbmcoKTtcbiAgICB0aGlzLnVpPy5zaG93VG9hc3QoJ0ZyZXNoIFJlZ2F0dGEgXHUyMDE0IFNldCBzYWlsIScsICdpbmZvJyk7XG4gIH1cblxuICBwdWJsaWMgb3BlbkhhcmJvclNob3AoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgdGhpcy51aT8uc2hvd0hhcmJvcignc2hvcCcsIHRoaXMuZ2V0U25hcHNob3QoKSwgdGhpcy53b3Jkc1NwZWxsZWRUaGlzTGVnKTtcbiAgfVxuXG4gIHB1YmxpYyBjbG9zZUhhcmJvclNob3AoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAnaGFyYm9yJykge1xuICAgICAgdGhpcy5yZXBsYXlGcm9tTGVnT25lKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy51aT8uaGlkZUhhcmJvcigpO1xuICAgIHRoaXMudWk/LnN5bmNTdGF0ZSh0aGlzLmdldFNuYXBzaG90KCksIHRoaXMuZ2V0QWN0aXZlQnVveSgpPy5zb2x2ZWQgPz8gZmFsc2UpO1xuICB9XG5cbiAgcHVibGljIHNldExlZnRWb3dlbCh2OiBMZWZ0Vm93ZWwpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5sZWZ0Vm93ZWwgPT09IHYpIHJldHVybjtcbiAgICB0aGlzLmxlZnRWb3dlbCA9IHY7XG4gICAgcmVnYXR0YUF1ZGlvLnBsYXkoJ3NhaWxTd2l0Y2gnLCAxLjA0KTtcbiAgICB0aGlzLnN5bmNTYWlsVmlzdWFscygpO1xuICAgIHRoaXMudWk/LnN5bmNTdGF0ZSh0aGlzLmdldFNuYXBzaG90KCksIHRoaXMuZ2V0QWN0aXZlQnVveSgpPy5zb2x2ZWQgPz8gZmFsc2UpO1xuICB9XG5cbiAgcHVibGljIHNldFJpZ2h0Vm93ZWwodjogUmlnaHRWb3dlbCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnJpZ2h0Vm93ZWwgPT09IHYpIHJldHVybjtcbiAgICB0aGlzLnJpZ2h0Vm93ZWwgPSB2O1xuICAgIHJlZ2F0dGFBdWRpby5wbGF5KCdzYWlsU3dpdGNoJywgMC45Nik7XG4gICAgdGhpcy5zeW5jU2FpbFZpc3VhbHMoKTtcbiAgICB0aGlzLnVpPy5zeW5jU3RhdGUodGhpcy5nZXRTbmFwc2hvdCgpLCB0aGlzLmdldEFjdGl2ZUJ1b3koKT8uc29sdmVkID8/IGZhbHNlKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRWb3dlbHMobGVmdDogTGVmdFZvd2VsLCByaWdodDogUmlnaHRWb3dlbCk6IHZvaWQge1xuICAgIHRoaXMubGVmdFZvd2VsID0gbGVmdDtcbiAgICB0aGlzLnJpZ2h0Vm93ZWwgPSByaWdodDtcbiAgICB0aGlzLnN5bmNTYWlsVmlzdWFscygpO1xuICAgIHRoaXMudWk/LnN5bmNTdGF0ZSh0aGlzLmdldFNuYXBzaG90KCksIHRoaXMuZ2V0QWN0aXZlQnVveSgpPy5zb2x2ZWQgPz8gZmFsc2UpO1xuICB9XG5cbiAgcHVibGljIGN5Y2xlTGVmdFZvd2VsKGRpcjogMSB8IC0xKTogdm9pZCB7XG4gICAgY29uc3QgaWR4ID0gTEVGVF9WT1dFTFMuaW5kZXhPZih0aGlzLmxlZnRWb3dlbCk7XG4gICAgY29uc3QgbmV4dCA9IExFRlRfVk9XRUxTWyhpZHggKyBkaXIgKyBMRUZUX1ZPV0VMUy5sZW5ndGgpICUgTEVGVF9WT1dFTFMubGVuZ3RoXTtcbiAgICB0aGlzLnNldExlZnRWb3dlbChuZXh0KTtcbiAgfVxuXG4gIHB1YmxpYyBjeWNsZVJpZ2h0Vm93ZWwoZGlyOiAxIHwgLTEpOiB2b2lkIHtcbiAgICBjb25zdCBpZHggPSBSSUdIVF9WT1dFTFMuaW5kZXhPZih0aGlzLnJpZ2h0Vm93ZWwpO1xuICAgIGNvbnN0IG5leHQgPSBSSUdIVF9WT1dFTFNbKGlkeCArIGRpciArIFJJR0hUX1ZPV0VMUy5sZW5ndGgpICUgUklHSFRfVk9XRUxTLmxlbmd0aF07XG4gICAgdGhpcy5zZXRSaWdodFZvd2VsKG5leHQpO1xuICB9XG5cbiAgcHVibGljIGhvaXN0KCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm4gZmFsc2U7XG4gICAgY29uc3QgYWN0aXZlID0gdGhpcy5nZXRBY3RpdmVCdW95KCk7XG4gICAgaWYgKCFhY3RpdmUpIHJldHVybiBmYWxzZTtcblxuICAgIC8vIElmIGN1cnJlbnQgYnVveSBpcyBhbHJlYWR5IHNvbHZlZCBhbmQgd2UncmUgc3VyZ2luZyB0b3dhcmQgaXQsIGdpdmUgYSBmcmllbmRseSBsaXR0bGUgZ3VzdFxuICAgIGlmIChhY3RpdmUuc29sdmVkKSB7XG4gICAgICB0aGlzLmJvYXRWeCA9IE1hdGgubWF4KHRoaXMuYm9hdFZ4LCA0MjAgKyB0aGlzLnNhdmVEYXRhLnVwZ3JhZGVzLmh1bGxWYXJuaXNoICogNDUpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuXG4gICAgY29uc3QgcGFpciA9IGAke3RoaXMubGVmdFZvd2VsfSR7dGhpcy5yaWdodFZvd2VsfWA7XG4gICAgYWN0aXZlLmF0dGVtcHRzICs9IDE7XG5cbiAgICBpZiAocGFpciA9PT0gYWN0aXZlLndvcmQudGVhbSkge1xuICAgICAgLy8gRVhBQ1QgTUFUQ0ghIFdpbmQgc3VyZ2UhXG4gICAgICBhY3RpdmUuc29sdmVkID0gdHJ1ZTtcbiAgICAgIHRoaXMud29yZHNTcGVsbGVkVGhpc0xlZyArPSAxO1xuICAgICAgdGhpcy5zYXZlRGF0YS53b3Jkc01hc3RlcmVkICs9IDE7XG5cbiAgICAgIGNvbnN0IGZpcnN0VHJ5ID0gYWN0aXZlLmF0dGVtcHRzID09PSAxO1xuICAgICAgdGhpcy5zdHJlYWsgPSBmaXJzdFRyeSA/IHRoaXMuc3RyZWFrICsgMSA6IDE7XG4gICAgICB0aGlzLmJlc3RTdHJlYWtUaGlzUnVuID0gTWF0aC5tYXgodGhpcy5iZXN0U3RyZWFrVGhpc1J1biwgdGhpcy5zdHJlYWspO1xuICAgICAgdGhpcy5zYXZlRGF0YS5iZXN0U3RyZWFrID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5iZXN0U3RyZWFrLCB0aGlzLnN0cmVhayk7XG5cbiAgICAgIC8vIENvbXB1dGUgc3RhcnMgZWFybmVkIChiYXNlIDEyICsgc3RyZWFrIGJvbnVzICsgV2VhdGhlciBWYW5lIGN1cnJlbnQgYm9udXMpXG4gICAgICBjb25zdCBpblN0cm9uZ0N1cnJlbnQgPSBNYXRoLmFicyh0aGlzLmN1cnJlbnRJbmZvLnN0cmVuZ3RoKSA+PSAwLjQ1O1xuICAgICAgY29uc3QgdmFuZUJvbnVzID0gdGhpcy5zYXZlRGF0YS51cGdyYWRlcy53ZWF0aGVyVmFuZSAmJiBpblN0cm9uZ0N1cnJlbnQgPyA0IDogMDtcbiAgICAgIGNvbnN0IHN0cmVha0JvbnVzID0gTWF0aC5taW4oMTAsICh0aGlzLnN0cmVhayAtIDEpICogMyk7XG4gICAgICBjb25zdCBzdGFyc0Vhcm5lZCA9IDEyICsgc3RyZWFrQm9udXMgKyB2YW5lQm9udXM7XG5cbiAgICAgIHRoaXMuc2F2ZURhdGEuc3RhcnMgKz0gc3RhcnNFYXJuZWQ7XG4gICAgICB0aGlzLnNjb3JlICs9IHN0YXJzRWFybmVkICogMTA7XG4gICAgICB0aGlzLnNhdmVEYXRhLmJlc3RTY29yZSA9IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuYmVzdFNjb3JlLCB0aGlzLnNjb3JlKTtcblxuICAgICAgLy8gVXBkYXRlIGJ1b3kgc2lnbmJvYXJkIHRleHQgdG8gY29tcGxldGVkIHdvcmRcbiAgICAgIGFjdGl2ZS53b3JkVGV4dC5zZXRUZXh0KGFjdGl2ZS53b3JkLndvcmQpO1xuICAgICAgYWN0aXZlLndvcmRUZXh0LnNldENvbG9yKCcjMTM3MzdhJyk7XG5cbiAgICAgIC8vIFBoeXNpY3Mgc3VyZ2UgbGF1bmNoIVxuICAgICAgY29uc3QgdmFybmlzaExldmVsID0gdGhpcy5zYXZlRGF0YS51cGdyYWRlcy5odWxsVmFybmlzaDtcbiAgICAgIHRoaXMuc3VyZ2VUaW1lciA9IDEuMTUgKyB2YXJuaXNoTGV2ZWwgKiAwLjE7XG4gICAgICB0aGlzLmx1ZmZUaW1lciA9IDA7XG4gICAgICB0aGlzLmJvYXRWeCA9IDQ2MCArIHZhcm5pc2hMZXZlbCAqIDU1O1xuICAgICAgdGhpcy5ib2F0VnkgPSAtNTg7IC8vIGJ1b3lhbnQgdXB3YXJkIGNyZXN0IGxpZnRcblxuICAgICAgLy8gUmUtY2VudGVyIGdlbnRseSB0b3dhcmQgYnVveSBsaW5lXG4gICAgICB0aGlzLnNwYXduU3VyZ2VTcHJheSgyNik7XG4gICAgICByZWdhdHRhQXVkaW8ucGxheSgnc3VyZ2UnLCAxICsgTWF0aC5taW4oMC4xNCwgdGhpcy5zdHJlYWsgKiAwLjAyKSk7XG4gICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDE4KTtcblxuICAgICAgY29uc3QgYm9udXNUYWcgPSB2YW5lQm9udXMgPiAwID8gJyArVmFuZSBCb251cyEnIDogZmlyc3RUcnkgJiYgdGhpcy5zdHJlYWsgPj0gMiA/IGAgKCR7dGhpcy5zdHJlYWt9eCBTdHJlYWshKWAgOiAnJztcbiAgICAgIHRoaXMudWk/LnNob3dUb2FzdChgJHthY3RpdmUud29yZC53b3JkfSEgKyR7c3RhcnNFYXJuZWR9IFx1MjYwNSR7Ym9udXNUYWd9YCwgJ2dvb2QnKTtcbiAgICAgIHRoaXMudWk/LnN5bmNTdGF0ZSh0aGlzLmdldFNuYXBzaG90KCksIHRydWUpO1xuICAgICAgdm9pZCBzYXZlUmVnYXR0YVByb2dyZXNzKHRoaXMuc2F2ZURhdGEpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIE1JU01BVENIRUQgUEFJUiBcdTIwMTQgc2FpbHMgbHVmZiBoYXJtbGVzc2x5IGluIHRoZSBicmVlemUhXG4gICAgICB0aGlzLmx1ZmZUaW1lciA9IDAuNzI7XG4gICAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgICByZWdhdHRhQXVkaW8ucGxheSgnbHVmZicpO1xuICAgICAgdGhpcy5zcGF3bkx1ZmZQdWZmcyg4KTtcblxuICAgICAgLy8gR2l2ZSBhIHdhcm0sIGhlbHBmdWwgcGhvbmljcyBoaW50IHdpdGhvdXQgaGFyc2ggcHVuaXNobWVudFxuICAgICAgY29uc3QgdGFyZ2V0ID0gYWN0aXZlLndvcmQudGVhbTtcbiAgICAgIGxldCBoaW50ID0gYFwiJHthY3RpdmUud29yZC5wcmVmaXh9JHtwYWlyfSR7YWN0aXZlLndvcmQuc3VmZml4fVwiIGx1ZmZlZCEgVHJ5IGFub3RoZXIgdm93ZWwgdGVhbS5gO1xuICAgICAgaWYgKHRoaXMubGVmdFZvd2VsID09PSB0YXJnZXRbMF0pIHtcbiAgICAgICAgaGludCA9IGBMZWZ0IHNhaWwgXCIke3RoaXMubGVmdFZvd2VsfVwiIGZpdHMhIFRyeSBjaGFuZ2luZyB0aGUgUmlnaHQgU2FpbC5gO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnJpZ2h0Vm93ZWwgPT09IHRhcmdldFsxXSkge1xuICAgICAgICBoaW50ID0gYFJpZ2h0IHNhaWwgXCIke3RoaXMucmlnaHRWb3dlbH1cIiBmaXRzISBUcnkgY2hhbmdpbmcgdGhlIExlZnQgU2FpbC5gO1xuICAgICAgfVxuICAgICAgdGhpcy51aT8uc2hvd1RvYXN0KGhpbnQsICdsdWZmJyk7XG4gICAgICB0aGlzLnVpPy5zeW5jU3RhdGUodGhpcy5nZXRTbmFwc2hvdCgpLCBmYWxzZSk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGJ1eUh1bGxWYXJuaXNoKCk6IHZvaWQge1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuc2F2ZURhdGEudXBncmFkZXMuaHVsbFZhcm5pc2g7XG4gICAgaWYgKGx2bCA+PSAzKSByZXR1cm47XG4gICAgY29uc3QgY29zdCA9IGdldFZhcm5pc2hDb3N0KGx2bCk7XG4gICAgaWYgKHRoaXMuc2F2ZURhdGEuc3RhcnMgPCBjb3N0KSByZXR1cm47XG4gICAgdGhpcy5zYXZlRGF0YS5zdGFycyAtPSBjb3N0O1xuICAgIHRoaXMuc2F2ZURhdGEudXBncmFkZXMuaHVsbFZhcm5pc2ggPSBsdmwgKyAxO1xuICAgIHJlZ2F0dGFBdWRpby5wbGF5KCd1cGdyYWRlJyk7XG4gICAgdGhpcy51aT8uc2hvd1RvYXN0KGBTd2lmdCBIdWxsIFZhcm5pc2ggTHYgJHtsdmwgKyAxfSBhcHBsaWVkIWAsICdnb29kJyk7XG4gICAgdGhpcy51aT8uc3luY1N0YXRlKHRoaXMuZ2V0U25hcHNob3QoKSwgdGhpcy5nZXRBY3RpdmVCdW95KCk/LnNvbHZlZCA/PyBmYWxzZSk7XG4gICAgdm9pZCBzYXZlUmVnYXR0YVByb2dyZXNzKHRoaXMuc2F2ZURhdGEpO1xuICB9XG5cbiAgcHVibGljIGJ1eUNvbXBhc3NDaGFybSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zYXZlRGF0YS51cGdyYWRlcy5jb21wYXNzQ2hhcm0gfHwgdGhpcy5zYXZlRGF0YS5zdGFycyA8IENPTVBBU1NfQ09TVCkgcmV0dXJuO1xuICAgIHRoaXMuc2F2ZURhdGEuc3RhcnMgLT0gQ09NUEFTU19DT1NUO1xuICAgIHRoaXMuc2F2ZURhdGEudXBncmFkZXMuY29tcGFzc0NoYXJtID0gdHJ1ZTtcbiAgICByZWdhdHRhQXVkaW8ucGxheSgndXBncmFkZScpO1xuICAgIHRoaXMudWk/LnNob3dUb2FzdCgnQ29tcGFzcyBDaGFybSBlcXVpcHBlZCBcdTIwMTQgbmV4dCBidW95IHByZXZpZXdlZCEnLCAnZ29vZCcpO1xuICAgIHRoaXMudWk/LnN5bmNTdGF0ZSh0aGlzLmdldFNuYXBzaG90KCksIHRoaXMuZ2V0QWN0aXZlQnVveSgpPy5zb2x2ZWQgPz8gZmFsc2UpO1xuICAgIHZvaWQgc2F2ZVJlZ2F0dGFQcm9ncmVzcyh0aGlzLnNhdmVEYXRhKTtcbiAgfVxuXG4gIHB1YmxpYyBidXlXZWF0aGVyVmFuZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zYXZlRGF0YS51cGdyYWRlcy53ZWF0aGVyVmFuZSB8fCB0aGlzLnNhdmVEYXRhLnN0YXJzIDwgVkFORV9DT1NUKSByZXR1cm47XG4gICAgdGhpcy5zYXZlRGF0YS5zdGFycyAtPSBWQU5FX0NPU1Q7XG4gICAgdGhpcy5zYXZlRGF0YS51cGdyYWRlcy53ZWF0aGVyVmFuZSA9IHRydWU7XG4gICAgcmVnYXR0YUF1ZGlvLnBsYXkoJ3VwZ3JhZGUnKTtcbiAgICB0aGlzLnVpPy5zaG93VG9hc3QoJ1dlYXRoZXIgVmFuZSBtb3VudGVkIFx1MjAxNCBjdXJyZW50IGFsZXJ0cyAmIGJvbnVzIHN0YXJzIScsICdnb29kJyk7XG4gICAgdGhpcy51aT8uc3luY1N0YXRlKHRoaXMuZ2V0U25hcHNob3QoKSwgdGhpcy5nZXRBY3RpdmVCdW95KCk/LnNvbHZlZCA/PyBmYWxzZSk7XG4gICAgdm9pZCBzYXZlUmVnYXR0YVByb2dyZXNzKHRoaXMuc2F2ZURhdGEpO1xuICB9XG5cbiAgcHVibGljIHBhdXNlR2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gIH1cblxuICBwdWJsaWMgcmVzdW1lR2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT0gSU5QVVQgPT09PT09PT09PT09PT09PT09PT1cblxuICBwcml2YXRlIGhhbmRsZUtleURvd24oZXZlbnQ6IEtleWJvYXJkRXZlbnQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHtcbiAgICAgIGlmIChldmVudC5jb2RlID09PSAnU3BhY2UnIHx8IGV2ZW50LmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgICAgZXZlbnQucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdm9pZCByZWdhdHRhQXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG5cbiAgICBzd2l0Y2ggKGV2ZW50LmNvZGUpIHtcbiAgICAgIGNhc2UgJ0tleUEnOlxuICAgICAgY2FzZSAnQXJyb3dMZWZ0JzpcbiAgICAgICAgZXZlbnQucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdm9pZCByZWdhdHRhQXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICAgICAgICB0aGlzLmN5Y2xlTGVmdFZvd2VsKC0xKTtcbiAgICAgICAgYnJlYWs7XG4gICAgICBjYXNlICdLZXlEJzpcbiAgICAgIGNhc2UgJ0Fycm93UmlnaHQnOlxuICAgICAgICBldmVudC5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB2b2lkIHJlZ2F0dGFBdWRpby5pbml0QW5kVW5sb2NrKCk7XG4gICAgICAgIHRoaXMuY3ljbGVMZWZ0Vm93ZWwoMSk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnS2V5Vyc6XG4gICAgICBjYXNlICdBcnJvd1VwJzpcbiAgICAgICAgZXZlbnQucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdm9pZCByZWdhdHRhQXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICAgICAgICB0aGlzLmN5Y2xlUmlnaHRWb3dlbCgtMSk7XG4gICAgICAgIGJyZWFrO1xuICAgICAgY2FzZSAnS2V5Uyc6XG4gICAgICBjYXNlICdBcnJvd0Rvd24nOlxuICAgICAgICBldmVudC5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB2b2lkIHJlZ2F0dGFBdWRpby5pbml0QW5kVW5sb2NrKCk7XG4gICAgICAgIHRoaXMuY3ljbGVSaWdodFZvd2VsKDEpO1xuICAgICAgICBicmVhaztcbiAgICAgIGNhc2UgJ1NwYWNlJzpcbiAgICAgIGNhc2UgJ0VudGVyJzpcbiAgICAgICAgZXZlbnQucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdm9pZCByZWdhdHRhQXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICAgICAgICB0aGlzLmhvaXN0KCk7XG4gICAgICAgIGJyZWFrO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoKTogdm9pZCB7XG4gICAgaWYgKHR5cGVvZiBuYXZpZ2F0b3IgPT09ICd1bmRlZmluZWQnIHx8ICFuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCk7XG4gICAgY29uc3QgZ3AgPSBwYWRzPy5bMF07XG4gICAgaWYgKCFncCkgcmV0dXJuO1xuXG4gICAgY29uc3QgcHJlc3NlZCA9IChpZHg6IG51bWJlcik6IGJvb2xlYW4gPT4gQm9vbGVhbihncC5idXR0b25zW2lkeF0/LnByZXNzZWQpO1xuICAgIGNvbnN0IGp1c3RQcmVzc2VkID0gKGlkeDogbnVtYmVyKTogYm9vbGVhbiA9PiBwcmVzc2VkKGlkeCkgJiYgIXRoaXMuZ3BQcmV2QnV0dG9uc1tpZHhdO1xuXG4gICAgY29uc3QgYXhYID0gZ3AuYXhlc1swXSA/PyAwO1xuICAgIGNvbnN0IGF4WSA9IGdwLmF4ZXNbMV0gPz8gMDtcblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgaWYgKGp1c3RQcmVzc2VkKDApIHx8IGp1c3RQcmVzc2VkKDkpKSB7XG4gICAgICAgIHZvaWQgcmVnYXR0YUF1ZGlvLmluaXRBbmRVbmxvY2soKTtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMucGF1c2VkKSB7XG4gICAgICBpZiAoanVzdFByZXNzZWQoMTQpIHx8IChheFggPCAtMC41NSAmJiB0aGlzLmdwUHJldkF4aXNYID49IC0wLjU1KSkgdGhpcy5jeWNsZUxlZnRWb3dlbCgtMSk7XG4gICAgICBpZiAoanVzdFByZXNzZWQoMTUpIHx8IChheFggPiAwLjU1ICYmIHRoaXMuZ3BQcmV2QXhpc1ggPD0gMC41NSkpIHRoaXMuY3ljbGVMZWZ0Vm93ZWwoMSk7XG4gICAgICBpZiAoanVzdFByZXNzZWQoMTIpIHx8IChheFkgPCAtMC41NSAmJiB0aGlzLmdwUHJldkF4aXNZID49IC0wLjU1KSkgdGhpcy5jeWNsZVJpZ2h0Vm93ZWwoLTEpO1xuICAgICAgaWYgKGp1c3RQcmVzc2VkKDEzKSB8fCAoYXhZID4gMC41NSAmJiB0aGlzLmdwUHJldkF4aXNZIDw9IDAuNTUpKSB0aGlzLmN5Y2xlUmlnaHRWb3dlbCgxKTtcbiAgICAgIGlmIChqdXN0UHJlc3NlZCgwKSB8fCBqdXN0UHJlc3NlZCgxKSkgdGhpcy5ob2lzdCgpO1xuICAgIH1cblxuICAgIHRoaXMuZ3BQcmV2QnV0dG9ucyA9IGdwLmJ1dHRvbnMubWFwKChiKSA9PiBiLnByZXNzZWQpO1xuICAgIHRoaXMuZ3BQcmV2QXhpc1ggPSBheFg7XG4gICAgdGhpcy5ncFByZXZBeGlzWSA9IGF4WTtcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09IFNJTVVMQVRJT04gTE9PUCA9PT09PT09PT09PT09PT09PT09PVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5wb2xsR2FtZXBhZCgpO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGEgLyAxMDAwKTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHB1YmxpYyBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZml4ZWREdCA9IDEgLyA2MDtcbiAgICBsZXQgcmVtYWluaW5nID0gTWF0aC5tYXgoMCwgc2Vjb25kcyk7XG4gICAgd2hpbGUgKHJlbWFpbmluZyA+IDAuMDAwMSkge1xuICAgICAgY29uc3Qgc3RlcCA9IE1hdGgubWluKGZpeGVkRHQsIHJlbWFpbmluZyk7XG4gICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKHN0ZXApO1xuICAgICAgcmVtYWluaW5nIC09IHN0ZXA7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zaW1UaW1lICs9IGR0O1xuXG4gICAgLy8gR2VudGxlIHBhcmFsbGF4IGRyaWZ0IGV2ZW4gb24gdGl0bGUgc2NyZWVuIHNvIHdvcmxkIGZlZWxzIGFsaXZlXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLndvcmxkWCArPSA0NiAqIGR0O1xuICAgICAgdGhpcy51cGRhdGVWaXN1YWxXb3JsZChkdCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGF1c2VkIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMudXBkYXRlVmlzdWFsV29ybGQoZHQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIDEuIFRpZGFsIGNyb3NzLWN1cnJlbnQgd2F2ZSAoZ2VudGxlIHNpbnVzb2lkYWwgY29hc3RhbCBkcmlmdClcbiAgICBjb25zdCByYXdDdXJyZW50ID0gTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMC41NSArIHRoaXMud29ybGRYICogMC4wMDEyKSAqIHRoaXMuY3VycmVudFN0cmVuZ3RoU2NhbGU7XG4gICAgY29uc3QgcHJldkRpciA9IHRoaXMuY3VycmVudEluZm8uZGlyZWN0aW9uO1xuICAgIGNvbnN0IGRpcjogQ3VycmVudEluZm9bJ2RpcmVjdGlvbiddID1cbiAgICAgIHJhd0N1cnJlbnQgPCAtMC4yMiA/ICdub3J0aCcgOiByYXdDdXJyZW50ID4gMC4yMiA/ICdzb3V0aCcgOiAnY2FsbSc7XG4gICAgY29uc3Qgc3RyZW5ndGhEZXNjID0gTWF0aC5hYnMocmF3Q3VycmVudCkgPiAwLjYyID8gJ1N0cm9uZycgOiBNYXRoLmFicyhyYXdDdXJyZW50KSA+IDAuMjUgPyAnR2VudGxlJyA6ICdDYWxtJztcbiAgICB0aGlzLmN1cnJlbnRJbmZvID0ge1xuICAgICAgZGlyZWN0aW9uOiBkaXIsXG4gICAgICBzdHJlbmd0aDogcmF3Q3VycmVudCxcbiAgICAgIGxhYmVsOlxuICAgICAgICBkaXIgPT09ICdub3J0aCdcbiAgICAgICAgICA/IGAke3N0cmVuZ3RoRGVzY30gXHUyMTkxIE5vcnRoIERyaWZ0YFxuICAgICAgICAgIDogZGlyID09PSAnc291dGgnXG4gICAgICAgICAgICA/IGAke3N0cmVuZ3RoRGVzY30gXHUyMTkzIFNvdXRoIERyaWZ0YFxuICAgICAgICAgICAgOiAnQ2FsbSBUaWRlJyxcbiAgICB9O1xuICAgIGlmIChkaXIgIT09IHByZXZEaXIgJiYgdGhpcy5zYXZlRGF0YS51cGdyYWRlcy53ZWF0aGVyVmFuZSkge1xuICAgICAgdGhpcy51aT8uc3luY1N0YXRlKHRoaXMuZ2V0U25hcHNob3QoKSwgdGhpcy5nZXRBY3RpdmVCdW95KCk/LnNvbHZlZCA/PyBmYWxzZSk7XG4gICAgfVxuXG4gICAgLy8gMi4gQm9hdCBob3Jpem9udGFsICYgdmVydGljYWwgcGh5c2ljc1xuICAgIGNvbnN0IGFjdGl2ZUJ1b3kgPSB0aGlzLmdldEFjdGl2ZUJ1b3koKTtcbiAgICBjb25zdCB2YXJuaXNoQm9udXMgPSB0aGlzLnNhdmVEYXRhLnVwZ3JhZGVzLmh1bGxWYXJuaXNoICogMTg7XG4gICAgY29uc3QgYmFzZUNydWlzZSA9IDU4ICsgdmFybmlzaEJvbnVzO1xuXG4gICAgaWYgKHRoaXMuc3VyZ2VUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuc3VyZ2VUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuc3VyZ2VUaW1lciAtIGR0KTtcbiAgICAgIHRoaXMuYmlsbG93QW1vdW50ID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuYmlsbG93QW1vdW50LCAxLjAsIE1hdGgubWluKDEsIGR0ICogMTApKTtcbiAgICAgIC8vIFNtb290aCBhZXJvZHluYW1pYyBkZWNheSBmcm9tIHN1cmdlIHBlYWtcbiAgICAgIGNvbnN0IHRhcmdldFYgPSBhY3RpdmVCdW95ICYmIGFjdGl2ZUJ1b3kuc29sdmVkID8gMzkwICsgdmFybmlzaEJvbnVzICogMiA6IGJhc2VDcnVpc2UgKyAxMTA7XG4gICAgICB0aGlzLmJvYXRWeCA9IFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLmJvYXRWeCwgdGFyZ2V0ViwgTWF0aC5taW4oMSwgZHQgKiAyLjIpKTtcblxuICAgICAgLy8gR2VudGxlIHNwYXJrbGluZyB3YWtlIHdoaWxlIHN1cmdpbmdcbiAgICAgIGlmIChNYXRoLnJhbmRvbSgpIDwgMC40NSkge1xuICAgICAgICB0aGlzLnNwYXduV2FrZURyb3AoKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5iaWxsb3dBbW91bnQgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5iaWxsb3dBbW91bnQsIDAuMTUsIE1hdGgubWluKDEsIGR0ICogNCkpO1xuICAgICAgbGV0IHRhcmdldFYgPSBiYXNlQ3J1aXNlO1xuICAgICAgLy8gR2VudGx5IHNsb3cgYXMgd2UgYXBwcm9hY2ggYW4gdW5zb2x2ZWQgYnVveSBzbyBwbGF5ZXIgaGFzIHBsZW50eSBvZiBjb3p5IHRpbWUgdG8gc3BlbGwhXG4gICAgICBpZiAoYWN0aXZlQnVveSAmJiAhYWN0aXZlQnVveS5zb2x2ZWQpIHtcbiAgICAgICAgY29uc3QgZGlzdFRvQnVveSA9IGFjdGl2ZUJ1b3kud29ybGRYIC0gdGhpcy53b3JsZFg7XG4gICAgICAgIGlmIChkaXN0VG9CdW95IDwgMTkwKSB7XG4gICAgICAgICAgdGFyZ2V0ViA9IE1hdGgubWF4KDgsIChkaXN0VG9CdW95IC8gMTkwKSAqIDQyKTtcbiAgICAgICAgfVxuICAgICAgICBpZiAoZGlzdFRvQnVveSA8IDg1KSB7XG4gICAgICAgICAgdGFyZ2V0ViA9IDA7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoIWFjdGl2ZUJ1b3kpIHtcbiAgICAgICAgLy8gSGVhZGluZyB0byBmaW5pc2ggYXJjaCFcbiAgICAgICAgdGFyZ2V0ViA9IDI2MCArIHZhcm5pc2hCb251cyAqIDI7XG4gICAgICB9XG4gICAgICB0aGlzLmJvYXRWeCA9IFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLmJvYXRWeCwgdGFyZ2V0ViwgTWF0aC5taW4oMSwgZHQgKiA0LjUpKTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5sdWZmVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmx1ZmZUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMubHVmZlRpbWVyIC0gZHQpO1xuICAgIH1cblxuICAgIHRoaXMud29ybGRYICs9IHRoaXMuYm9hdFZ4ICogZHQ7XG5cbiAgICAvLyBWZXJ0aWNhbCBidW95YW50IHBoeXNpY3M6IHRpZGFsIGN1cnJlbnQgcHVzaGVzIGJvYXQgZ2VudGx5IG9mZiBjZW50ZXIgcmFjaW5nIGxpbmUsXG4gICAgLy8gd2hpbGUgc3VyZ2luZyBwdWxscyBpdCBjbGVhbmx5IGJhY2sgb250byB0aGUgYnVveSdzIHJhY2luZyBsaW5lXG4gICAgY29uc3QgdGFyZ2V0TGluZVkgPSBhY3RpdmVCdW95ID8gYWN0aXZlQnVveS5iYXNlT2Zmc2V0WSA6IDA7XG4gICAgY29uc3QgcmVzdG9yZUZvcmNlID0gdGhpcy5zdXJnZVRpbWVyID4gMCA/IDUuMiA6IDEuNztcbiAgICBjb25zdCBjdXJyZW50UHVzaCA9IHJhd0N1cnJlbnQgKiAodGhpcy5zdXJnZVRpbWVyID4gMCA/IDEyIDogNDIpO1xuICAgIGNvbnN0IGF5ID0gKHRhcmdldExpbmVZIC0gdGhpcy5ib2F0T2Zmc2V0WSkgKiByZXN0b3JlRm9yY2UgKyBjdXJyZW50UHVzaCAtIHRoaXMuYm9hdFZ5ICogMi40O1xuICAgIHRoaXMuYm9hdFZ5ICs9IGF5ICogZHQ7XG4gICAgdGhpcy5ib2F0T2Zmc2V0WSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuYm9hdE9mZnNldFkgKyB0aGlzLmJvYXRWeSAqIGR0LCAtNTIsIDUyKTtcblxuICAgIC8vIDMuIENoZWNrIHBhc3NpbmcgYnVveXNcbiAgICBpZiAoYWN0aXZlQnVveSAmJiBhY3RpdmVCdW95LnNvbHZlZCAmJiB0aGlzLndvcmxkWCA+PSBhY3RpdmVCdW95LndvcmxkWCAtIDI0KSB7XG4gICAgICBhY3RpdmVCdW95LnBhc3NlZCA9IHRydWU7XG4gICAgICBhY3RpdmVCdW95LnJpbmdUaW1lciA9IDAuODU7XG4gICAgICByZWdhdHRhQXVkaW8ucGxheSgnYnVveUJlbGwnKTtcbiAgICAgIHRoaXMuc3Bhd25CdW95U3BhcmtsZXModGhpcy5ib2F0U2NyZWVuWCArIChhY3RpdmVCdW95LndvcmxkWCAtIHRoaXMud29ybGRYKSwgdGhpcy53YXRlckxpbmVZICsgYWN0aXZlQnVveS5iYXNlT2Zmc2V0WSAtIDQ1KTtcbiAgICAgIHRoaXMuYnVveUluZGV4ICs9IDE7XG4gICAgICB0aGlzLnVpPy5zeW5jU3RhdGUodGhpcy5nZXRTbmFwc2hvdCgpLCBmYWxzZSk7XG4gICAgfVxuXG4gICAgLy8gNC4gQ2hlY2sgY3Jvc3NpbmcgRmluaXNoIEJ1b3lcbiAgICBpZiAodGhpcy5idW95SW5kZXggPj0gdGhpcy5idW95cy5sZW5ndGggJiYgdGhpcy53b3JsZFggPj0gdGhpcy5maW5pc2hXb3JsZFggLSAzMCkge1xuICAgICAgdGhpcy5jb21wbGV0ZUxlZygpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlVmlzdWFsV29ybGQoZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZUxlZygpOiB2b2lkIHtcbiAgICByZWdhdHRhQXVkaW8ucGxheSgnZmluaXNoJyk7XG4gICAgdGhpcy5zcGF3blN1cmdlU3ByYXkoNDIpO1xuXG4gICAgY29uc3QgbGVnQm9udXMgPSAyNSArIHRoaXMubGVnSW5kZXggKiAxMDtcbiAgICB0aGlzLnNhdmVEYXRhLnN0YXJzICs9IGxlZ0JvbnVzO1xuICAgIHRoaXMuc2NvcmUgKz0gbGVnQm9udXMgKiAxMDtcbiAgICB0aGlzLnNhdmVEYXRhLmJlc3RTY29yZSA9IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuYmVzdFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICB0aGlzLnNhdmVEYXRhLmhpZ2hlc3RMZWdDbGVhcmVkID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5oaWdoZXN0TGVnQ2xlYXJlZCwgdGhpcy5sZWdJbmRleCk7XG4gICAgdm9pZCBzYXZlUmVnYXR0YVByb2dyZXNzKHRoaXMuc2F2ZURhdGEpO1xuXG4gICAgdGhpcy5zY3JlZW4gPSAnaGFyYm9yJztcbiAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG5cbiAgICBjb25zdCBtb2RlID0gdGhpcy5sZWdJbmRleCA+PSAyID8gJ3JlZ2F0dGFfd2luJyA6ICdsZWdfY2xlYXInO1xuICAgIHRoaXMudWk/LnNob3dIYXJib3IobW9kZSwgdGhpcy5nZXRTbmFwc2hvdCgpLCB0aGlzLndvcmRzU3BlbGxlZFRoaXNMZWcpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVWaXN1YWxXb3JsZChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gUGFyYWxsYXggc2Nyb2xsaW5nXG4gICAgdGhpcy5za3lUaWxlLnRpbGVQb3NpdGlvblggPSB0aGlzLndvcmxkWCAqIDAuMDQ7XG4gICAgdGhpcy5jbGlmZnNUaWxlLnRpbGVQb3NpdGlvblggPSB0aGlzLndvcmxkWCAqIDAuMTY7XG4gICAgdGhpcy53YXZlc0JhY2tUaWxlLnRpbGVQb3NpdGlvblggPSB0aGlzLndvcmxkWCAqIDAuNTggKyB0aGlzLnNpbVRpbWUgKiAxNjtcbiAgICB0aGlzLndhdmVzRnJvbnRUaWxlLnRpbGVQb3NpdGlvblggPSB0aGlzLndvcmxkWCAqIDEuMDggKyB0aGlzLnNpbVRpbWUgKiAzNDtcblxuICAgIC8vIEJvYXQgYm9iYmluZyAmIHRpbHQgb24gd2F2ZXNcbiAgICBjb25zdCB3YXZlQm9iID0gTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMi44KSAqIDY7XG4gICAgY29uc3Qgd2F2ZVBpdGNoID0gTWF0aC5jb3ModGhpcy5zaW1UaW1lICogMi44KSAqIDAuMDQ1O1xuICAgIGNvbnN0IHN1cmdlUGl0Y2ggPSB0aGlzLnN1cmdlVGltZXIgPiAwID8gLTAuMDc1ICogTWF0aC5taW4oMSwgdGhpcy5zdXJnZVRpbWVyKSA6IDA7XG4gICAgY29uc3QgbHVmZldvYmJsZSA9IHRoaXMubHVmZlRpbWVyID4gMCA/IE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDM2KSAqIDAuMDU1ICogKHRoaXMubHVmZlRpbWVyIC8gMC43MikgOiAwO1xuXG4gICAgdGhpcy5ib2F0Q29udGFpbmVyLnNldFBvc2l0aW9uKFxuICAgICAgdGhpcy5ib2F0U2NyZWVuWCxcbiAgICAgIHRoaXMud2F0ZXJMaW5lWSArIHRoaXMuYm9hdE9mZnNldFkgKyB3YXZlQm9iLFxuICAgICk7XG4gICAgdGhpcy5ib2F0Q29udGFpbmVyLnNldFJvdGF0aW9uKHdhdmVQaXRjaCArIHN1cmdlUGl0Y2ggKyBsdWZmV29iYmxlKTtcblxuICAgIC8vIFR3aW4gc2FpbHMgYmlsbG93IC8gbHVmZiBhbmltYXRpb25cbiAgICBjb25zdCBiaWxsb3dTY2FsZVggPSAwLjc2ICogKDEgKyB0aGlzLmJpbGxvd0Ftb3VudCAqIDAuMjIpO1xuICAgIGNvbnN0IGx1ZmZGbHV0dGVyID0gdGhpcy5sdWZmVGltZXIgPiAwID8gTWF0aC5zaW4odGhpcy5zaW1UaW1lICogNDgpICogMC4xNCAqICh0aGlzLmx1ZmZUaW1lciAvIDAuNzIpIDogMDtcbiAgICB0aGlzLmxlZnRTYWlsU3ByaXRlLnNldFNjYWxlKGJpbGxvd1NjYWxlWCArIGx1ZmZGbHV0dGVyLCAwLjc2KTtcbiAgICB0aGlzLnJpZ2h0U2FpbFNwcml0ZS5zZXRTY2FsZShiaWxsb3dTY2FsZVggLSBsdWZmRmx1dHRlciwgMC43Nik7XG4gICAgdGhpcy5sZWZ0U2FpbFNwcml0ZS5zZXRSb3RhdGlvbihsdWZmRmx1dHRlciAqIDAuNjUpO1xuICAgIHRoaXMucmlnaHRTYWlsU3ByaXRlLnNldFJvdGF0aW9uKC1sdWZmRmx1dHRlciAqIDAuNjUpO1xuXG4gICAgLy8gU3luYyBzdGFuZGFsb25lIGRlcHRoLTEzIHNhaWwgZW1ibGVtcyB0byBib2F0IHdvcmxkIHRyYW5zZm9ybVxuICAgIGNvbnN0IGJTY2FsZSA9IHRoaXMuYm9hdENvbnRhaW5lci5zY2FsZVg7XG4gICAgY29uc3QgYlJvdCA9IHRoaXMuYm9hdENvbnRhaW5lci5yb3RhdGlvbjtcbiAgICBjb25zdCBjb3NSID0gTWF0aC5jb3MoYlJvdCk7XG4gICAgY29uc3Qgc2luUiA9IE1hdGguc2luKGJSb3QpO1xuICAgIGNvbnN0IGx4ID0gKC0yMiArIHRoaXMuYmlsbG93QW1vdW50ICogMTApICogYlNjYWxlO1xuICAgIGNvbnN0IGx5ID0gLTEyMCAqIGJTY2FsZTtcbiAgICBjb25zdCByeCA9ICg5MiArIHRoaXMuYmlsbG93QW1vdW50ICogMTApICogYlNjYWxlO1xuICAgIGNvbnN0IHJ5ID0gLTExNCAqIGJTY2FsZTtcbiAgICB0aGlzLmxlZnRTYWlsRW1ibGVtXG4gICAgICAuc2V0UG9zaXRpb24odGhpcy5ib2F0Q29udGFpbmVyLnggKyBseCAqIGNvc1IgLSBseSAqIHNpblIsIHRoaXMuYm9hdENvbnRhaW5lci55ICsgbHggKiBzaW5SICsgbHkgKiBjb3NSKVxuICAgICAgLnNldFNjYWxlKGJTY2FsZSAqIDAuNjgpXG4gICAgICAuc2V0Um90YXRpb24oYlJvdCArIGx1ZmZGbHV0dGVyICogMC40NSk7XG4gICAgdGhpcy5yaWdodFNhaWxFbWJsZW1cbiAgICAgIC5zZXRQb3NpdGlvbih0aGlzLmJvYXRDb250YWluZXIueCArIHJ4ICogY29zUiAtIHJ5ICogc2luUiwgdGhpcy5ib2F0Q29udGFpbmVyLnkgKyByeCAqIHNpblIgKyByeSAqIGNvc1IpXG4gICAgICAuc2V0U2NhbGUoYlNjYWxlICogMC42OClcbiAgICAgIC5zZXRSb3RhdGlvbihiUm90IC0gbHVmZkZsdXR0ZXIgKiAwLjQ1KTtcblxuICAgIC8vIFN1YnRsZSBzY2FsZSBwb3Agb24gZW1ibGVtcyB3aGlsZSBzdXJnaW5nXG4gICAgY29uc3Qgc3VyZ2VQb3AgPSB0aGlzLnN1cmdlVGltZXIgPiAwLjA1ID8gMS4xIDogMS4wO1xuICAgIHRoaXMubGVmdFNhaWxFbWJsZW0uc2V0U2NhbGUoYlNjYWxlICogMC42OCAqIHN1cmdlUG9wKTtcbiAgICB0aGlzLnJpZ2h0U2FpbEVtYmxlbS5zZXRTY2FsZShiU2NhbGUgKiAwLjY4ICogc3VyZ2VQb3ApO1xuXG4gICAgLy8gUG9zaXRpb24gYnVveXMgcmVsYXRpdmUgdG8gYm9hdCB3b3JsZFhcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuYnVveXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGIgPSB0aGlzLmJ1b3lzW2ldO1xuICAgICAgY29uc3Qgc2NyZWVuWCA9IHRoaXMuYm9hdFNjcmVlblggKyAoYi53b3JsZFggLSB0aGlzLndvcmxkWCk7XG4gICAgICBjb25zdCBib2IgPSBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAyLjQgKyBpICogMS4zKSAqIDU7XG4gICAgICBiLmNvbnRhaW5lci5zZXRQb3NpdGlvbihzY3JlZW5YLCB0aGlzLndhdGVyTGluZVkgKyBiLmJhc2VPZmZzZXRZICsgYm9iKTtcblxuICAgICAgaWYgKGIucmluZ1RpbWVyID4gMCkge1xuICAgICAgICBiLnJpbmdUaW1lciA9IE1hdGgubWF4KDAsIGIucmluZ1RpbWVyIC0gZHQpO1xuICAgICAgICBiLmNvbnRhaW5lci5zZXRSb3RhdGlvbihNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAzNCkgKiAwLjEyICogKGIucmluZ1RpbWVyIC8gMC44NSkpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYi5jb250YWluZXIuc2V0Um90YXRpb24oTWF0aC5jb3ModGhpcy5zaW1UaW1lICogMi4xICsgaSkgKiAwLjA0NSk7XG4gICAgICB9XG4gICAgICBiLmNvbnRhaW5lci5zZXRWaXNpYmxlKHNjcmVlblggPiAtMTgwICYmIHNjcmVlblggPCB0aGlzLnZpZXdXICsgMjIwKTtcbiAgICB9XG5cbiAgICAvLyBQb3NpdGlvbiBmaW5pc2ggYXJjaFxuICAgIGlmICh0aGlzLmZpbmlzaENvbnRhaW5lcikge1xuICAgICAgY29uc3QgZnggPSB0aGlzLmJvYXRTY3JlZW5YICsgKHRoaXMuZmluaXNoV29ybGRYIC0gdGhpcy53b3JsZFgpO1xuICAgICAgY29uc3QgYm9iID0gTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMi4wKSAqIDQ7XG4gICAgICB0aGlzLmZpbmlzaENvbnRhaW5lci5zZXRQb3NpdGlvbihmeCwgdGhpcy53YXRlckxpbmVZICsgYm9iKTtcbiAgICAgIHRoaXMuZmluaXNoQ29udGFpbmVyLnNldFZpc2libGUoZnggPiAtMjIwICYmIGZ4IDwgdGhpcy52aWV3VyArIDI2MCk7XG4gICAgfVxuXG4gICAgLy8gU2VhZ3VsbHMgZ2xpZGUgYWNyb3NzIHNreVxuICAgIGZvciAoY29uc3QgZyBvZiB0aGlzLmd1bGxzKSB7XG4gICAgICBnLnggKz0gZy5zcGVlZCAqIGR0O1xuICAgICAgaWYgKGcueCA+IHRoaXMudmlld1cgKyAxMjApIHtcbiAgICAgICAgZy54ID0gLTEyMDtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGZsYXBZID0gTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMi42ICsgZy5ib2JQaGFzZSkgKiA5O1xuICAgICAgZy5zcHJpdGUuc2V0UG9zaXRpb24oZy54LCBnLnkgKyBmbGFwWSk7XG4gICAgICBnLnNwcml0ZS5zZXRSb3RhdGlvbihNYXRoLmNvcyh0aGlzLnNpbVRpbWUgKiAyLjYgKyBnLmJvYlBoYXNlKSAqIDAuMDYpO1xuICAgIH1cblxuICAgIC8vIFJlbmRlciB0aWRhbCBjdXJyZW50IHJpYmJvbnMgJiBzZWEtc3ByYXkgcGFydGljbGVzXG4gICAgdGhpcy5kcmF3Q3VycmVudFJpYmJvbnMoKTtcbiAgICB0aGlzLnVwZGF0ZUFuZERyYXdGeChkdCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDdXJyZW50UmliYm9ucygpOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRHZnguY2xlYXIoKTtcbiAgICBjb25zdCBzdHJlbmd0aCA9IHRoaXMuY3VycmVudEluZm8uc3RyZW5ndGg7XG4gICAgY29uc3QgaXNTdHJvbmcgPSBNYXRoLmFicyhzdHJlbmd0aCkgPiAwLjI1O1xuICAgIGNvbnN0IGFscGhhID0gaXNTdHJvbmcgPyAwLjM0IDogMC4xODtcbiAgICBjb25zdCBjb2xvciA9IHRoaXMuc2F2ZURhdGEudXBncmFkZXMud2VhdGhlclZhbmUgJiYgaXNTdHJvbmcgPyAweGZmZTY5OSA6IDB4ZTRmYmZhO1xuXG4gICAgZm9yIChjb25zdCByIG9mIHRoaXMuY3VycmVudFJpYmJvbnMpIHtcbiAgICAgIGNvbnN0IHN4ID0gdGhpcy5ib2F0U2NyZWVuWCArIChyLndvcmxkWCAtIHRoaXMud29ybGRYKTtcbiAgICAgIGlmIChzeCA8IC0yMDAgfHwgc3ggPiB0aGlzLnZpZXdXICsgMjAwKSBjb250aW51ZTtcblxuICAgICAgY29uc3Qgc3kgPSB0aGlzLndhdGVyTGluZVkgKyByLm9mZnNldFkgKyAyNjtcbiAgICAgIGNvbnN0IHRpbHQgPSBzdHJlbmd0aCAqIDI2O1xuXG4gICAgICB0aGlzLmN1cnJlbnRHZngubGluZVN0eWxlKDQsIGNvbG9yLCBhbHBoYSk7XG4gICAgICB0aGlzLmN1cnJlbnRHZnguYmVnaW5QYXRoKCk7XG4gICAgICBjb25zdCBzdGVwcyA9IDg7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzdGVwczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHQgPSBpIC8gc3RlcHM7XG4gICAgICAgIGNvbnN0IHB4ID0gc3ggKyB0ICogci5sZW5ndGg7XG4gICAgICAgIGNvbnN0IHB5ID0gc3kgKyB0ICogdGlsdCArIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDMuNSArIHIucGhhc2UgKyB0ICogNSkgKiA1O1xuICAgICAgICBpZiAoaSA9PT0gMCkgdGhpcy5jdXJyZW50R2Z4Lm1vdmVUbyhweCwgcHkpO1xuICAgICAgICBlbHNlIHRoaXMuY3VycmVudEdmeC5saW5lVG8ocHgsIHB5KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuY3VycmVudEdmeC5zdHJva2VQYXRoKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVBbmREcmF3RngoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZnhHZnguY2xlYXIoKTtcblxuICAgIC8vIFN1YnRsZSB3aW5kLXRyYWplY3RvcnkgZ3VpZGUgYXJjIGFoZWFkIG9mIHRoZSBib3cgZHVyaW5nIGdhbWVwbGF5XG4gICAgY29uc3QgYWN0aXZlID0gdGhpcy5nZXRBY3RpdmVCdW95KCk7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgYWN0aXZlICYmICFhY3RpdmUuc29sdmVkKSB7XG4gICAgICBjb25zdCBzdGFydFggPSB0aGlzLmJvYXRDb250YWluZXIueCArIDY4O1xuICAgICAgY29uc3Qgc3RhcnRZID0gdGhpcy5ib2F0Q29udGFpbmVyLnkgLSAyNjtcbiAgICAgIGNvbnN0IGVuZFggPSBNYXRoLm1pbih0aGlzLnZpZXdXIC0gNDAsIHRoaXMuYm9hdFNjcmVlblggKyAoYWN0aXZlLndvcmxkWCAtIHRoaXMud29ybGRYKSAtIDI0KTtcbiAgICAgIGNvbnN0IGVuZFkgPSB0aGlzLndhdGVyTGluZVkgKyBhY3RpdmUuYmFzZU9mZnNldFkgLSAxMjtcbiAgICAgIGlmIChlbmRYID4gc3RhcnRYICsgMzApIHtcbiAgICAgICAgY29uc3QgZG90cyA9IDc7XG4gICAgICAgIGZvciAobGV0IGkgPSAxOyBpIDw9IGRvdHM7IGkrKykge1xuICAgICAgICAgIGNvbnN0IHQgPSBpIC8gKGRvdHMgKyAxKTtcbiAgICAgICAgICBjb25zdCB4ID0gUGhhc2VyLk1hdGguTGluZWFyKHN0YXJ0WCwgZW5kWCwgdCk7XG4gICAgICAgICAgY29uc3QgYXJjWSA9IE1hdGguc2luKHQgKiBNYXRoLlBJKSAqIC0zNjtcbiAgICAgICAgICBjb25zdCB5ID0gUGhhc2VyLk1hdGguTGluZWFyKHN0YXJ0WSwgZW5kWSwgdCkgKyBhcmNZO1xuICAgICAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKDB4ZmZmOWVlLCAwLjQ1KTtcbiAgICAgICAgICB0aGlzLmZ4R2Z4LmZpbGxDaXJjbGUoeCwgeSwgNCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBXaW5kIHN0cmVha3MgZHVyaW5nIHN1cmdlXG4gICAgaWYgKHRoaXMuc3VyZ2VUaW1lciA+IDApIHtcbiAgICAgIGNvbnN0IGEgPSBNYXRoLm1pbigwLjcsIHRoaXMuc3VyZ2VUaW1lciAqIDAuNzUpO1xuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMywgMHhmZmY5ZWUsIGEpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0OyBpKyspIHtcbiAgICAgICAgY29uc3Qgc3kgPSB0aGlzLmJvYXRDb250YWluZXIueSAtIDk1ICsgaSAqIDI2O1xuICAgICAgICBjb25zdCBzeCA9IHRoaXMuYm9hdENvbnRhaW5lci54IC0gMTA1IC0gKCh0aGlzLnNpbVRpbWUgKiAzNDAgKyBpICogNTUpICUgMTMwKTtcbiAgICAgICAgdGhpcy5meEdmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy5meEdmeC5tb3ZlVG8oc3gsIHN5KTtcbiAgICAgICAgdGhpcy5meEdmeC5saW5lVG8oc3ggKyA2Miwgc3kpO1xuICAgICAgICB0aGlzLmZ4R2Z4LnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgYW5kIGRyYXcgc2VhIHNwcmF5IC8gc3BhcmtsZSBwYXJ0aWNsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5wYXJ0aWNsZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLnBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSAtPSBkdDtcbiAgICAgIGlmIChwLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLnBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC54ICs9IHAudnggKiBkdDtcbiAgICAgIHAueSArPSBwLnZ5ICogZHQ7XG4gICAgICBwLnZ5ICs9IDI2MCAqIGR0O1xuICAgICAgY29uc3QgYWxwaGEgPSBQaGFzZXIuTWF0aC5DbGFtcChwLmxpZmUgLyBwLm1heExpZmUsIDAsIDEpO1xuICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUocC5jb2xvciwgYWxwaGEpO1xuICAgICAgdGhpcy5meEdmeC5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnNpemUgKiBhbHBoYSArIDEuNSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blN1cmdlU3ByYXkoY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGJ4ID0gdGhpcy5ib2F0Q29udGFpbmVyLnggKyA1NjtcbiAgICBjb25zdCBieSA9IHRoaXMuYm9hdENvbnRhaW5lci55ICsgODtcbiAgICBjb25zdCBnb2xkQ2hhbmNlID0gdGhpcy5zYXZlRGF0YS51cGdyYWRlcy5odWxsVmFybmlzaCA+IDAgPyAwLjQgOiAwLjI7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeDogYnggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA0NCxcbiAgICAgICAgeTogYnkgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxNixcbiAgICAgICAgdng6IC04MCAtIE1hdGgucmFuZG9tKCkgKiAxOTAsXG4gICAgICAgIHZ5OiAtNzAgLSBNYXRoLnJhbmRvbSgpICogMTUwLFxuICAgICAgICBsaWZlOiAwLjQ1ICsgTWF0aC5yYW5kb20oKSAqIDAuNDUsXG4gICAgICAgIG1heExpZmU6IDAuOSxcbiAgICAgICAgc2l6ZTogMy41ICsgTWF0aC5yYW5kb20oKSAqIDQsXG4gICAgICAgIGNvbG9yOiBNYXRoLnJhbmRvbSgpIDwgZ29sZENoYW5jZSA/IDB4ZmZlMDdhIDogMHhmZmZmZmYsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduV2FrZURyb3AoKTogdm9pZCB7XG4gICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICB4OiB0aGlzLmJvYXRDb250YWluZXIueCAtIDQ0ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMjAsXG4gICAgICB5OiB0aGlzLmJvYXRDb250YWluZXIueSArIDEyLFxuICAgICAgdng6IC0xMTAgLSBNYXRoLnJhbmRvbSgpICogOTAsXG4gICAgICB2eTogLTM1IC0gTWF0aC5yYW5kb20oKSAqIDQ1LFxuICAgICAgbGlmZTogMC4zNSArIE1hdGgucmFuZG9tKCkgKiAwLjI1LFxuICAgICAgbWF4TGlmZTogMC42LFxuICAgICAgc2l6ZTogMyArIE1hdGgucmFuZG9tKCkgKiAyLjUsXG4gICAgICBjb2xvcjogMHhlNmZmZmQsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduTHVmZlB1ZmZzKGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBieCA9IHRoaXMuYm9hdENvbnRhaW5lci54ICsgMTA7XG4gICAgY29uc3QgYnkgPSB0aGlzLmJvYXRDb250YWluZXIueSAtIDYwO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgdGhpcy5wYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgIHg6IGJ4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNjQsXG4gICAgICAgIHk6IGJ5ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMzIsXG4gICAgICAgIHZ4OiAzMCArIE1hdGgucmFuZG9tKCkgKiA3MCxcbiAgICAgICAgdnk6IC0yMCAtIE1hdGgucmFuZG9tKCkgKiAzNSxcbiAgICAgICAgbGlmZTogMC4zICsgTWF0aC5yYW5kb20oKSAqIDAuMjUsXG4gICAgICAgIG1heExpZmU6IDAuNTUsXG4gICAgICAgIHNpemU6IDQsXG4gICAgICAgIGNvbG9yOiAweGZmZjNkNixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25CdW95U3BhcmtsZXMoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE4OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IChNYXRoLlBJICogMiAqIGkpIC8gMTg7XG4gICAgICBjb25zdCBzcGQgPSA3MCArIE1hdGgucmFuZG9tKCkgKiAxMTA7XG4gICAgICB0aGlzLnBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmcpICogc3BkIC0gNjAsXG4gICAgICAgIGxpZmU6IDAuNTUgKyBNYXRoLnJhbmRvbSgpICogMC4zLFxuICAgICAgICBtYXhMaWZlOiAwLjg1LFxuICAgICAgICBzaXplOiA0LjUsXG4gICAgICAgIGNvbG9yOiBpICUgMiA9PT0gMCA/IDB4ZmZkOTVjIDogMHhmZmZmZmYsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNTYWlsVmlzdWFscygpOiB2b2lkIHtcbiAgICB0aGlzLmxlZnRTYWlsRW1ibGVtPy5zZXRUZXh0dXJlKGBlbWJsZW1fbGVmdF8ke3RoaXMubGVmdFZvd2VsfWApO1xuICAgIHRoaXMucmlnaHRTYWlsRW1ibGVtPy5zZXRUZXh0dXJlKGBlbWJsZW1fcmlnaHRfJHt0aGlzLnJpZ2h0Vm93ZWx9YCk7XG4gIH1cblxuICBwcml2YXRlIGdldEFjdGl2ZUJ1b3koKTogQnVveUVudGl0eSB8IG51bGwge1xuICAgIHJldHVybiB0aGlzLmJ1b3lzW3RoaXMuYnVveUluZGV4XSA/PyBudWxsO1xuICB9XG5cbiAgcHVibGljIGdldFNuYXBzaG90KCk6IEdhbWVTbmFwc2hvdCB7XG4gICAgY29uc3QgYWN0aXZlID0gdGhpcy5nZXRBY3RpdmVCdW95KCk7XG4gICAgY29uc3QgbmV4dCA9IHRoaXMuYnVveXNbdGhpcy5idW95SW5kZXggKyAxXSA/PyBudWxsO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBzdGFyczogdGhpcy5zYXZlRGF0YT8uc3RhcnMgPz8gMCxcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIGJlc3RTdHJlYWs6IHRoaXMuYmVzdFN0cmVha1RoaXNSdW4sXG4gICAgICBsZWdJbmRleDogdGhpcy5sZWdJbmRleCxcbiAgICAgIGxlZ05hbWU6IHRoaXMubGVnTmFtZSxcbiAgICAgIGJ1b3lJbmRleDogdGhpcy5idW95SW5kZXgsXG4gICAgICBidW95VG90YWw6IHRoaXMuYnVveXMubGVuZ3RoLFxuICAgICAgbGVmdFZvd2VsOiB0aGlzLmxlZnRWb3dlbCxcbiAgICAgIHJpZ2h0Vm93ZWw6IHRoaXMucmlnaHRWb3dlbCxcbiAgICAgIGN1cnJlbnRXb3JkOiBhY3RpdmUgPyBhY3RpdmUud29yZCA6IG51bGwsXG4gICAgICBuZXh0V29yZDogbmV4dCA/IG5leHQud29yZCA6IG51bGwsXG4gICAgICBjdXJyZW50SW5mbzogdGhpcy5jdXJyZW50SW5mbyxcbiAgICAgIHVwZ3JhZGVzOiB0aGlzLnNhdmVEYXRhXG4gICAgICAgID8geyAuLi50aGlzLnNhdmVEYXRhLnVwZ3JhZGVzIH1cbiAgICAgICAgOiB7IGh1bGxWYXJuaXNoOiAwLCBjb21wYXNzQ2hhcm06IGZhbHNlLCB3ZWF0aGVyVmFuZTogZmFsc2UgfSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBNYXRoLnJvdW5kKHRoaXMud29ybGRYKSxcbiAgICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLndhdGVyTGluZVkgKyB0aGlzLmJvYXRPZmZzZXRZKSxcbiAgICAgICAgdng6IE1hdGgucm91bmQodGhpcy5ib2F0VngpLFxuICAgICAgICB2eTogTWF0aC5yb3VuZCh0aGlzLmJvYXRWeSksXG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cbiIsICJleHBvcnQgdHlwZSBMZWZ0Vm93ZWwgPSAnYScgfCAnZScgfCAnbyc7XG5leHBvcnQgdHlwZSBSaWdodFZvd2VsID0gJ2knIHwgJ2EnIHwgJ3UnIHwgJ3cnO1xuZXhwb3J0IHR5cGUgVm93ZWxUZWFtID0gJ2FpJyB8ICdlYScgfCAnb2EnIHwgJ29pJyB8ICdvdScgfCAnb3cnO1xuXG5leHBvcnQgY29uc3QgTEVGVF9WT1dFTFM6IHJlYWRvbmx5IExlZnRWb3dlbFtdID0gWydhJywgJ2UnLCAnbyddIGFzIGNvbnN0O1xuZXhwb3J0IGNvbnN0IFJJR0hUX1ZPV0VMUzogcmVhZG9ubHkgUmlnaHRWb3dlbFtdID0gWydpJywgJ2EnLCAndScsICd3J10gYXMgY29uc3Q7XG5cbmV4cG9ydCBjb25zdCBWQUxJRF9URUFNUzogcmVhZG9ubHkgVm93ZWxUZWFtW10gPSBbJ2FpJywgJ2VhJywgJ29hJywgJ29pJywgJ291JywgJ293J10gYXMgY29uc3Q7XG5cbmV4cG9ydCBpbnRlcmZhY2UgQnVveVdvcmQge1xuICB3b3JkOiBzdHJpbmc7XG4gIHByZWZpeDogc3RyaW5nO1xuICB0ZWFtOiBWb3dlbFRlYW07XG4gIHN1ZmZpeDogc3RyaW5nO1xuICBjbHVlOiBzdHJpbmc7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgTGVnQ29uZmlnIHtcbiAgaW5kZXg6IG51bWJlcjtcbiAgbmFtZTogc3RyaW5nO1xuICBidW95Q291bnQ6IG51bWJlcjtcbiAgdGVhbXM6IFZvd2VsVGVhbVtdO1xuICBjdXJyZW50U3RyZW5ndGg6IG51bWJlcjtcbiAgYnVveVNwYWNpbmc6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBVcGdyYWRlU3RhdGUge1xuICBodWxsVmFybmlzaDogbnVtYmVyOyAvLyAwLi4zXG4gIGNvbXBhc3NDaGFybTogYm9vbGVhbjtcbiAgd2VhdGhlclZhbmU6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2F2ZURhdGEge1xuICBzY2hlbWFWZXJzaW9uOiBudW1iZXI7XG4gIHN0YXJzOiBudW1iZXI7XG4gIGJlc3RTY29yZTogbnVtYmVyO1xuICBiZXN0U3RyZWFrOiBudW1iZXI7XG4gIHdvcmRzTWFzdGVyZWQ6IG51bWJlcjtcbiAgaGlnaGVzdExlZ0NsZWFyZWQ6IG51bWJlcjtcbiAgdXBncmFkZXM6IFVwZ3JhZGVTdGF0ZTtcbn1cblxuZXhwb3J0IHR5cGUgR2FtZVNjcmVlbiA9ICd0aXRsZScgfCAncGxheWluZycgfCAnaGFyYm9yJyB8ICdnYW1lb3Zlcic7XG5cbmV4cG9ydCBpbnRlcmZhY2UgQ3VycmVudEluZm8ge1xuICBkaXJlY3Rpb246ICdub3J0aCcgfCAnc291dGgnIHwgJ2NhbG0nO1xuICBzdHJlbmd0aDogbnVtYmVyOyAvLyAtMS4uMSAobmVnYXRpdmUgPSB1cHdhcmQsIHBvc2l0aXZlID0gZG93bndhcmQpXG4gIGxhYmVsOiBzdHJpbmc7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZVNuYXBzaG90IHtcbiAgc2NyZWVuOiBHYW1lU2NyZWVuO1xuICBzY29yZTogbnVtYmVyO1xuICBzdGFyczogbnVtYmVyO1xuICBsaXZlczogbnVtYmVyO1xuICBzdHJlYWs6IG51bWJlcjtcbiAgYmVzdFN0cmVhazogbnVtYmVyO1xuICBsZWdJbmRleDogbnVtYmVyO1xuICBsZWdOYW1lOiBzdHJpbmc7XG4gIGJ1b3lJbmRleDogbnVtYmVyO1xuICBidW95VG90YWw6IG51bWJlcjtcbiAgbGVmdFZvd2VsOiBMZWZ0Vm93ZWw7XG4gIHJpZ2h0Vm93ZWw6IFJpZ2h0Vm93ZWw7XG4gIGN1cnJlbnRXb3JkOiBCdW95V29yZCB8IG51bGw7XG4gIG5leHRXb3JkOiBCdW95V29yZCB8IG51bGw7XG4gIGN1cnJlbnRJbmZvOiBDdXJyZW50SW5mbztcbiAgdXBncmFkZXM6IFVwZ3JhZGVTdGF0ZTtcbiAgcGxheWVyOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyB2eDogbnVtYmVyOyB2eTogbnVtYmVyIH07XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZUhhbmRsZSB7XG4gIHN0YXRlOiBHYW1lU25hcHNob3Q7XG4gIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkO1xuICBwYXVzZSgpOiB2b2lkO1xuICByZXN1bWUoKTogdm9pZDtcbiAgaG9pc3QoKTogYm9vbGVhbjtcbiAgc2V0Vm93ZWxzKGxlZnQ6IExlZnRWb3dlbCwgcmlnaHQ6IFJpZ2h0Vm93ZWwpOiB2b2lkO1xuICBzdGFydEdhbWUoKTogdm9pZDtcbn1cblxuZGVjbGFyZSBnbG9iYWwge1xuICBpbnRlcmZhY2UgV2luZG93IHtcbiAgICBnYW1lPzogR2FtZUhhbmRsZTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEJ1b3lXb3JkLCBMZWdDb25maWcsIFZvd2VsVGVhbSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgV09SRF9CQU5LOiByZWFkb25seSBCdW95V29yZFtdID0gW1xuICAvLyBhaVxuICB7IHdvcmQ6ICdTQUlMJywgcHJlZml4OiAnUycsIHRlYW06ICdhaScsIHN1ZmZpeDogJ0wnLCBjbHVlOiAnQ2F0Y2hlcyB0aGUgd2luZCBvbiBhIGJvYXQnIH0sXG4gIHsgd29yZDogJ1JBSU4nLCBwcmVmaXg6ICdSJywgdGVhbTogJ2FpJywgc3VmZml4OiAnTicsIGNsdWU6ICdEcm9wcyBmYWxsaW5nIGZyb20gc3Rvcm0gY2xvdWRzJyB9LFxuICB7IHdvcmQ6ICdUUkFJTicsIHByZWZpeDogJ1RSJywgdGVhbTogJ2FpJywgc3VmZml4OiAnTicsIGNsdWU6ICdSaWRlcyBhbG9uZyBtZXRhbCB0cmFja3MnIH0sXG4gIHsgd29yZDogJ1NOQUlMJywgcHJlZml4OiAnU04nLCB0ZWFtOiAnYWknLCBzdWZmaXg6ICdMJywgY2x1ZTogJ1Nsb3cgY3JlYXR1cmUgd2l0aCBhIHNwaXJhbCBzaGVsbCcgfSxcbiAgeyB3b3JkOiAnQ0hBSU4nLCBwcmVmaXg6ICdDSCcsIHRlYW06ICdhaScsIHN1ZmZpeDogJ04nLCBjbHVlOiAnTWV0YWwgbGlua3MgaG9sZGluZyBhbiBhbmNob3InIH0sXG4gIHsgd29yZDogJ1BBSUwnLCBwcmVmaXg6ICdQJywgdGVhbTogJ2FpJywgc3VmZml4OiAnTCcsIGNsdWU6ICdCdWNrZXQgZm9yIHNhbmQgYW5kIHdhdGVyJyB9LFxuICB7IHdvcmQ6ICdNQUlMJywgcHJlZml4OiAnTScsIHRlYW06ICdhaScsIHN1ZmZpeDogJ0wnLCBjbHVlOiAnTGV0dGVycyBzZW50IGluIGEgcG9zdGJveCcgfSxcblxuICAvLyBlYVxuICB7IHdvcmQ6ICdCRUFDSCcsIHByZWZpeDogJ0InLCB0ZWFtOiAnZWEnLCBzdWZmaXg6ICdDSCcsIGNsdWU6ICdXYXJtIHNhbmR5IG9jZWFuIHNob3JlJyB9LFxuICB7IHdvcmQ6ICdMRUFGJywgcHJlZml4OiAnTCcsIHRlYW06ICdlYScsIHN1ZmZpeDogJ0YnLCBjbHVlOiAnR3Jvd3MgZ3JlZW4gb24gYSB0cmVlIGJyYW5jaCcgfSxcbiAgeyB3b3JkOiAnUEVBQ0gnLCBwcmVmaXg6ICdQJywgdGVhbTogJ2VhJywgc3VmZml4OiAnQ0gnLCBjbHVlOiAnU3dlZXQgZnV6enkgc3VtbWVyIGZydWl0JyB9LFxuICB7IHdvcmQ6ICdEUkVBTScsIHByZWZpeDogJ0RSJywgdGVhbTogJ2VhJywgc3VmZml4OiAnTScsIGNsdWU6ICdTdG9yeSB5b3Ugc2VlIHdoaWxlIHNsZWVwaW5nJyB9LFxuICB7IHdvcmQ6ICdURUFNJywgcHJlZml4OiAnVCcsIHRlYW06ICdlYScsIHN1ZmZpeDogJ00nLCBjbHVlOiAnQ3JldyBzYWlsaW5nIHRvZ2V0aGVyJyB9LFxuICB7IHdvcmQ6ICdTRUEnLCBwcmVmaXg6ICdTJywgdGVhbTogJ2VhJywgc3VmZml4OiAnJywgY2x1ZTogJ0JpZyBzYWx0eSBvY2VhbiB3YXRlcicgfSxcbiAgeyB3b3JkOiAnU0VBTCcsIHByZWZpeDogJ1MnLCB0ZWFtOiAnZWEnLCBzdWZmaXg6ICdMJywgY2x1ZTogJ1BsYXlmdWwgd2hpc2tlcmVkIG9jZWFuIHN3aW1tZXInIH0sXG5cbiAgLy8gb2FcbiAgeyB3b3JkOiAnQk9BVCcsIHByZWZpeDogJ0InLCB0ZWFtOiAnb2EnLCBzdWZmaXg6ICdUJywgY2x1ZTogJ0Zsb2F0cyBhbmQgc2FpbHMgb24gd2F0ZXInIH0sXG4gIHsgd29yZDogJ1NPQVAnLCBwcmVmaXg6ICdTJywgdGVhbTogJ29hJywgc3VmZml4OiAnUCcsIGNsdWU6ICdNYWtlcyBidWJibGVzIHRvIHdhc2ggaGFuZHMnIH0sXG4gIHsgd29yZDogJ0dPQVQnLCBwcmVmaXg6ICdHJywgdGVhbTogJ29hJywgc3VmZml4OiAnVCcsIGNsdWU6ICdGYXJtIGFuaW1hbCB3aXRoIGxpdHRsZSBob3JucycgfSxcbiAgeyB3b3JkOiAnRkxPQVQnLCBwcmVmaXg6ICdGTCcsIHRlYW06ICdvYScsIHN1ZmZpeDogJ1QnLCBjbHVlOiAnU3RheSB1cCBvbiB0b3Agb2YgdGhlIHdhdmVzJyB9LFxuICB7IHdvcmQ6ICdUT0FTVCcsIHByZWZpeDogJ1QnLCB0ZWFtOiAnb2EnLCBzdWZmaXg6ICdTVCcsIGNsdWU6ICdXYXJtIGNyaXNweSBicmVha2Zhc3QgYnJlYWQnIH0sXG4gIHsgd29yZDogJ0NPQVNUJywgcHJlZml4OiAnQycsIHRlYW06ICdvYScsIHN1ZmZpeDogJ1NUJywgY2x1ZTogJ0xhbmQgcmlnaHQgYmVzaWRlIHRoZSBvY2VhbicgfSxcbiAgeyB3b3JkOiAnQ09BVCcsIHByZWZpeDogJ0MnLCB0ZWFtOiAnb2EnLCBzdWZmaXg6ICdUJywgY2x1ZTogJ1dhcm0gamFja2V0IGZvciBjaGlsbHkgYnJlZXplcycgfSxcblxuICAvLyBvaVxuICB7IHdvcmQ6ICdDT0lOJywgcHJlZml4OiAnQycsIHRlYW06ICdvaScsIHN1ZmZpeDogJ04nLCBjbHVlOiAnU2hpbnkgbWV0YWwgdHJlYXN1cmUgcGllY2UnIH0sXG4gIHsgd29yZDogJ1BPSU5UJywgcHJlZml4OiAnUCcsIHRlYW06ICdvaScsIHN1ZmZpeDogJ05UJywgY2x1ZTogJ1Nob3cgdGhlIHdheSB3aXRoIGEgZmluZ2VyJyB9LFxuICB7IHdvcmQ6ICdTT0lMJywgcHJlZml4OiAnUycsIHRlYW06ICdvaScsIHN1ZmZpeDogJ0wnLCBjbHVlOiAnUmljaCBnYXJkZW4gZWFydGggZm9yIHBsYW50cycgfSxcbiAgeyB3b3JkOiAnQk9JTCcsIHByZWZpeDogJ0InLCB0ZWFtOiAnb2knLCBzdWZmaXg6ICdMJywgY2x1ZTogJ0J1YmJsZSBob3Qgd2F0ZXIgb24gYSBzdG92ZScgfSxcbiAgeyB3b3JkOiAnSk9JTicsIHByZWZpeDogJ0onLCB0ZWFtOiAnb2knLCBzdWZmaXg6ICdOJywgY2x1ZTogJ0NvbWUgdG9nZXRoZXIgd2l0aCB0aGUgY3JldycgfSxcbiAgeyB3b3JkOiAnTk9JU0UnLCBwcmVmaXg6ICdOJywgdGVhbTogJ29pJywgc3VmZml4OiAnU0UnLCBjbHVlOiAnQSBsb3VkIHNvdW5kIHlvdSBjYW4gaGVhcicgfSxcblxuICAvLyBvdVxuICB7IHdvcmQ6ICdDTE9VRCcsIHByZWZpeDogJ0NMJywgdGVhbTogJ291Jywgc3VmZml4OiAnRCcsIGNsdWU6ICdGbHVmZnkgd2hpdGUgcHVmZiBpbiB0aGUgc2t5JyB9LFxuICB7IHdvcmQ6ICdTSE9VVCcsIHByZWZpeDogJ1NIJywgdGVhbTogJ291Jywgc3VmZml4OiAnVCcsIGNsdWU6ICdDYWxsIG91dCBsb3VkIGFjcm9zcyB0aGUgYmF5JyB9LFxuICB7IHdvcmQ6ICdIT1VTRScsIHByZWZpeDogJ0gnLCB0ZWFtOiAnb3UnLCBzdWZmaXg6ICdTRScsIGNsdWU6ICdDb3p5IGhvbWUgYnkgdGhlIGhhcmJvcicgfSxcbiAgeyB3b3JkOiAnTU9VU0UnLCBwcmVmaXg6ICdNJywgdGVhbTogJ291Jywgc3VmZml4OiAnU0UnLCBjbHVlOiAnVGlueSBzcXVlYWtpbmcgZnVycnkgY3JpdHRlcicgfSxcbiAgeyB3b3JkOiAnU09VVEgnLCBwcmVmaXg6ICdTJywgdGVhbTogJ291Jywgc3VmZml4OiAnVEgnLCBjbHVlOiAnQ29tcGFzcyBkaXJlY3Rpb24gb3Bwb3NpdGUgbm9ydGgnIH0sXG4gIHsgd29yZDogJ1JPVU5EJywgcHJlZml4OiAnUicsIHRlYW06ICdvdScsIHN1ZmZpeDogJ05EJywgY2x1ZTogJ1NoYXBlZCBsaWtlIGEgc2hpcCB3aGVlbCcgfSxcblxuICAvLyBvd1xuICB7IHdvcmQ6ICdDUk9XTicsIHByZWZpeDogJ0NSJywgdGVhbTogJ293Jywgc3VmZml4OiAnTicsIGNsdWU6ICdHb2xkZW4gcm95YWwgaGF0IGZvciBhIHdpbm5lcicgfSxcbiAgeyB3b3JkOiAnU05PVycsIHByZWZpeDogJ1NOJywgdGVhbTogJ293Jywgc3VmZml4OiAnJywgY2x1ZTogJ1NvZnQgd2hpdGUgd2ludGVyIGZsYWtlcycgfSxcbiAgeyB3b3JkOiAnQk9XTCcsIHByZWZpeDogJ0InLCB0ZWFtOiAnb3cnLCBzdWZmaXg6ICdMJywgY2x1ZTogJ0RlZXAgZGlzaCBmb3Igd2FybSBzb3VwJyB9LFxuICB7IHdvcmQ6ICdDTE9XTicsIHByZWZpeDogJ0NMJywgdGVhbTogJ293Jywgc3VmZml4OiAnTicsIGNsdWU6ICdGdW5ueSBjaXJjdXMgcGVyZm9ybWVyJyB9LFxuICB7IHdvcmQ6ICdHUk9XJywgcHJlZml4OiAnR1InLCB0ZWFtOiAnb3cnLCBzdWZmaXg6ICcnLCBjbHVlOiAnR2V0IHRhbGxlciBsaWtlIGEgcGxhbnQnIH0sXG4gIHsgd29yZDogJ1RPV04nLCBwcmVmaXg6ICdUJywgdGVhbTogJ293Jywgc3VmZml4OiAnTicsIGNsdWU6ICdTbWFsbCBzZWFzaWRlIHZpbGxhZ2UnIH0sXG4gIHsgd29yZDogJ0dMT1cnLCBwcmVmaXg6ICdHTCcsIHRlYW06ICdvdycsIHN1ZmZpeDogJycsIGNsdWU6ICdXYXJtIGxpZ2h0aG91c2Ugc2hpbmUgYXQgZHVzaycgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBSRUdBVFRBX0xFR1M6IHJlYWRvbmx5IExlZ0NvbmZpZ1tdID0gW1xuICB7XG4gICAgaW5kZXg6IDAsXG4gICAgbmFtZTogJ0xlZyAxOiBTdW5saXQgQ292ZScsXG4gICAgYnVveUNvdW50OiA1LFxuICAgIHRlYW1zOiBbJ2FpJywgJ2VhJywgJ29hJ10sXG4gICAgY3VycmVudFN0cmVuZ3RoOiAwLjM1LFxuICAgIGJ1b3lTcGFjaW5nOiA1MjAsXG4gIH0sXG4gIHtcbiAgICBpbmRleDogMSxcbiAgICBuYW1lOiAnTGVnIDI6IExpZ2h0aG91c2UgU3RyYWl0JyxcbiAgICBidW95Q291bnQ6IDYsXG4gICAgdGVhbXM6IFsnb2knLCAnb3UnLCAnb3cnLCAnYWknLCAnZWEnLCAnb2EnXSxcbiAgICBjdXJyZW50U3RyZW5ndGg6IDAuNixcbiAgICBidW95U3BhY2luZzogNTYwLFxuICB9LFxuICB7XG4gICAgaW5kZXg6IDIsXG4gICAgbmFtZTogJ0xlZyAzOiBHb2xkZW4gSGFyYm9yJyxcbiAgICBidW95Q291bnQ6IDcsXG4gICAgdGVhbXM6IFsnYWknLCAnZWEnLCAnb2EnLCAnb2knLCAnb3UnLCAnb3cnXSxcbiAgICBjdXJyZW50U3RyZW5ndGg6IDAuODUsXG4gICAgYnVveVNwYWNpbmc6IDYwMCxcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRMZWdDb25maWcobGVnSW5kZXg6IG51bWJlcik6IExlZ0NvbmZpZyB7XG4gIGlmIChsZWdJbmRleCA8IFJFR0FUVEFfTEVHUy5sZW5ndGgpIHtcbiAgICByZXR1cm4gUkVHQVRUQV9MRUdTW2xlZ0luZGV4XTtcbiAgfVxuICBjb25zdCBsYXBOdW0gPSBsZWdJbmRleCAtIFJFR0FUVEFfTEVHUy5sZW5ndGggKyAxO1xuICByZXR1cm4ge1xuICAgIGluZGV4OiBsZWdJbmRleCxcbiAgICBuYW1lOiBgRW5kbGVzcyBMYXAgJHtsYXBOdW19YCxcbiAgICBidW95Q291bnQ6IDcgKyBNYXRoLm1pbigzLCBsYXBOdW0pLFxuICAgIHRlYW1zOiBbJ2FpJywgJ2VhJywgJ29hJywgJ29pJywgJ291JywgJ293J10sXG4gICAgY3VycmVudFN0cmVuZ3RoOiBNYXRoLm1pbigxLjAsIDAuODUgKyBsYXBOdW0gKiAwLjA1KSxcbiAgICBidW95U3BhY2luZzogNjAwLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcGlja1dvcmRzRm9yTGVnKGxlZzogTGVnQ29uZmlnKTogQnVveVdvcmRbXSB7XG4gIGNvbnN0IHBvb2wgPSBXT1JEX0JBTksuZmlsdGVyKCh3KSA9PiBsZWcudGVhbXMuaW5jbHVkZXMody50ZWFtKSk7XG4gIC8vIEVuc3VyZSBnb29kIHZhcmlldHkgYWNyb3NzIHRlYW1zIGluIHRoZSBsZWdcbiAgY29uc3QgYnlUZWFtID0gbmV3IE1hcDxWb3dlbFRlYW0sIEJ1b3lXb3JkW10+KCk7XG4gIGZvciAoY29uc3QgdCBvZiBsZWcudGVhbXMpIHtcbiAgICBieVRlYW0uc2V0KHQsIHNodWZmbGUocG9vbC5maWx0ZXIoKHcpID0+IHcudGVhbSA9PT0gdCkpKTtcbiAgfVxuXG4gIGNvbnN0IGNob3NlbjogQnVveVdvcmRbXSA9IFtdO1xuICBjb25zdCB1c2VkV29yZHMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgdGVhbU9yZGVyID0gc2h1ZmZsZShbLi4ubGVnLnRlYW1zXSk7XG5cbiAgLy8gRmlyc3QgZW5zdXJlIHRoZSBvcGVuaW5nIGJ1b3kgaW4gTGVnIDEgaXMgYSBzdXBlciBpY29uaWMgd29yZCBsaWtlIFNBSUwgb3IgQk9BVFxuICBpZiAobGVnLmluZGV4ID09PSAwKSB7XG4gICAgY29uc3Qgc3RhcnRlciA9IFdPUkRfQkFOSy5maW5kKCh3KSA9PiB3LndvcmQgPT09ICdTQUlMJyk7XG4gICAgaWYgKHN0YXJ0ZXIpIHtcbiAgICAgIGNob3Nlbi5wdXNoKHN0YXJ0ZXIpO1xuICAgICAgdXNlZFdvcmRzLmFkZChzdGFydGVyLndvcmQpO1xuICAgIH1cbiAgfVxuXG4gIGxldCBjdXJzb3IgPSAwO1xuICB3aGlsZSAoY2hvc2VuLmxlbmd0aCA8IGxlZy5idW95Q291bnQpIHtcbiAgICBjb25zdCB0ZWFtID0gdGVhbU9yZGVyW2N1cnNvciAlIHRlYW1PcmRlci5sZW5ndGhdO1xuICAgIGN1cnNvcisrO1xuICAgIGNvbnN0IGxpc3QgPSBieVRlYW0uZ2V0KHRlYW0pID8/IFtdO1xuICAgIGNvbnN0IG5leHQgPSBsaXN0LmZpbmQoKHcpID0+ICF1c2VkV29yZHMuaGFzKHcud29yZCkpO1xuICAgIGlmIChuZXh0KSB7XG4gICAgICBjaG9zZW4ucHVzaChuZXh0KTtcbiAgICAgIHVzZWRXb3Jkcy5hZGQobmV4dC53b3JkKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgZmFsbGJhY2sgPSBwb29sLmZpbmQoKHcpID0+ICF1c2VkV29yZHMuaGFzKHcud29yZCkpO1xuICAgICAgaWYgKCFmYWxsYmFjaykgYnJlYWs7XG4gICAgICBjaG9zZW4ucHVzaChmYWxsYmFjayk7XG4gICAgICB1c2VkV29yZHMuYWRkKGZhbGxiYWNrLndvcmQpO1xuICAgIH1cbiAgfVxuICByZXR1cm4gY2hvc2VuO1xufVxuXG5mdW5jdGlvbiBzaHVmZmxlPFQ+KGFycjogVFtdKTogVFtdIHtcbiAgY29uc3QgY29weSA9IFsuLi5hcnJdO1xuICBmb3IgKGxldCBpID0gY29weS5sZW5ndGggLSAxOyBpID4gMDsgaS0tKSB7XG4gICAgY29uc3QgaiA9IE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIChpICsgMSkpO1xuICAgIFtjb3B5W2ldLCBjb3B5W2pdXSA9IFtjb3B5W2pdLCBjb3B5W2ldXTtcbiAgfVxuICByZXR1cm4gY29weTtcbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ3N1cmdlJ1xuICB8ICdsdWZmJ1xuICB8ICdidW95QmVsbCdcbiAgfCAnc2FpbFN3aXRjaCdcbiAgfCAnY2xpY2snXG4gIHwgJ3VwZ3JhZGUnXG4gIHwgJ2ZpbmlzaCc7XG5cbmNsYXNzIFJlZ2F0dGFBdWRpbyB7XG4gIHByaXZhdGUgbWFuYWdlcjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3R3aW5fc2FpbF9yZWdhdHRhX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0QW5kVW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSB7XG4gICAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgICBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9yZWdhdHRhX2JnbS5tcDMnLFxuICAgICAgICBzdXJnZTogJ2Fzc2V0cy9hdWRpby9zZnhfc3VyZ2Uud2F2JyxcbiAgICAgICAgbHVmZjogJ2Fzc2V0cy9hdWRpby9zZnhfbHVmZi53YXYnLFxuICAgICAgICBidW95QmVsbDogJ2Fzc2V0cy9hdWRpby9zZnhfYnVveV9iZWxsLndhdicsXG4gICAgICAgIHNhaWxTd2l0Y2g6ICdhc3NldHMvYXVkaW8vc2Z4X3NhaWxfc3dpdGNoLndhdicsXG4gICAgICAgIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxuICAgICAgICB1cGdyYWRlOiAnYXNzZXRzL2F1ZGlvL3NmeF91cGdyYWRlLndhdicsXG4gICAgICAgIGZpbmlzaDogJ2Fzc2V0cy9hdWRpby9zZnhfZmluaXNoLndhdicsXG4gICAgICB9KTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzYsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXkoa2V5OiBTZnhLZXksIHJhdGUgPSAxLjApOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoa2V5LCB7XG4gICAgICByYXRlLFxuICAgICAgaml0dGVyOiBrZXkgPT09ICdzYWlsU3dpdGNoJyA/IDAuMDQgOiAwLjAyLFxuICAgICAgbWluR2FwTXM6IGtleSA9PT0gJ3NhaWxTd2l0Y2gnID8gMzUgOiA2MCxcbiAgICB9KTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IHJlZ2F0dGFBdWRpbyA9IG5ldyBSZWdhdHRhQXVkaW8oKTtcbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgU2F2ZURhdGEgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAncmVnYXR0YV9zYXZlX3YxJztcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIHN0YXJzOiAwLFxuICBiZXN0U2NvcmU6IDAsXG4gIGJlc3RTdHJlYWs6IDAsXG4gIHdvcmRzTWFzdGVyZWQ6IDAsXG4gIGhpZ2hlc3RMZWdDbGVhcmVkOiAtMSxcbiAgdXBncmFkZXM6IHtcbiAgICBodWxsVmFybmlzaDogMCxcbiAgICBjb21wYXNzQ2hhcm06IGZhbHNlLFxuICAgIHdlYXRoZXJWYW5lOiBmYWxzZSxcbiAgfSxcbn07XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkUmVnYXR0YVNhdmUoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4gfCBudWxsPihTQVZFX0tFWSwgbnVsbCk7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICB9XG4gIGNvbnN0IHUgPSByYXcudXBncmFkZXMgJiYgdHlwZW9mIHJhdy51cGdyYWRlcyA9PT0gJ29iamVjdCcgPyByYXcudXBncmFkZXMgOiB7fTtcbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIHN0YXJzOiBOdW1iZXIuaXNGaW5pdGUocmF3LnN0YXJzKSA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3IocmF3LnN0YXJzISkpIDogMCxcbiAgICBiZXN0U2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXcuYmVzdFNjb3JlKSA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3IocmF3LmJlc3RTY29yZSEpKSA6IDAsXG4gICAgYmVzdFN0cmVhazogTnVtYmVyLmlzRmluaXRlKHJhdy5iZXN0U3RyZWFrKSA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3IocmF3LmJlc3RTdHJlYWshKSkgOiAwLFxuICAgIHdvcmRzTWFzdGVyZWQ6IE51bWJlci5pc0Zpbml0ZShyYXcud29yZHNNYXN0ZXJlZCkgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKHJhdy53b3Jkc01hc3RlcmVkISkpIDogMCxcbiAgICBoaWdoZXN0TGVnQ2xlYXJlZDogTnVtYmVyLmlzRmluaXRlKHJhdy5oaWdoZXN0TGVnQ2xlYXJlZCkgPyBNYXRoLmZsb29yKHJhdy5oaWdoZXN0TGVnQ2xlYXJlZCEpIDogLTEsXG4gICAgdXBncmFkZXM6IHtcbiAgICAgIGh1bGxWYXJuaXNoOiBOdW1iZXIuaXNGaW5pdGUoKHUgYXMgYW55KS5odWxsVmFybmlzaClcbiAgICAgICAgPyBNYXRoLm1pbigzLCBNYXRoLm1heCgwLCBNYXRoLmZsb29yKCh1IGFzIGFueSkuaHVsbFZhcm5pc2gpKSlcbiAgICAgICAgOiAwLFxuICAgICAgY29tcGFzc0NoYXJtOiBCb29sZWFuKCh1IGFzIGFueSkuY29tcGFzc0NoYXJtKSxcbiAgICAgIHdlYXRoZXJWYW5lOiBCb29sZWFuKCh1IGFzIGFueSkud2VhdGhlclZhbmUpLFxuICAgIH0sXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlUmVnYXR0YVByb2dyZXNzKGRhdGE6IFNhdmVEYXRhKTogUHJvbWlzZTx2b2lkPiB7XG4gIGF3YWl0IHNhdmVTdGF0ZShTQVZFX0tFWSwgZGF0YSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBhdHRhY2hSZWdhdHRhQXV0b1NhdmUoZ2V0U25hcHNob3Q6ICgpID0+IFNhdmVEYXRhKTogKCkgPT4gdm9pZCB7XG4gIHJldHVybiByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7IFtTQVZFX0tFWV06IGdldFNuYXBzaG90KCkgfSksIHsgaW50ZXJ2YWxNczogMTIwMDAgfSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRWYXJuaXNoQ29zdChjdXJyZW50TGV2ZWw6IG51bWJlcik6IG51bWJlciB7XG4gIGNvbnN0IGNvc3RzID0gWzQwLCA3MCwgMTEwXTtcbiAgcmV0dXJuIGNvc3RzW2N1cnJlbnRMZXZlbF0gPz8gOTk5O1xufVxuXG5leHBvcnQgY29uc3QgQ09NUEFTU19DT1NUID0gNTA7XG5leHBvcnQgY29uc3QgVkFORV9DT1NUID0gNDU7XG4iLCAiaW1wb3J0IHtcbiAgQnVveVdvcmQsXG4gIEdhbWVTbmFwc2hvdCxcbiAgTEVGVF9WT1dFTFMsXG4gIExlZnRWb3dlbCxcbiAgUklHSFRfVk9XRUxTLFxuICBSaWdodFZvd2VsLFxufSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IENPTVBBU1NfQ09TVCwgVkFORV9DT1NULCBnZXRWYXJuaXNoQ29zdCB9IGZyb20gJy4vc3RvcmFnZSc7XG5pbXBvcnQgeyByZWdhdHRhQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcblxuZXhwb3J0IGludGVyZmFjZSBVSUFjdGlvbnMge1xuICBvblN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblNlbGVjdExlZnQ6ICh2OiBMZWZ0Vm93ZWwpID0+IHZvaWQ7XG4gIG9uU2VsZWN0UmlnaHQ6ICh2OiBSaWdodFZvd2VsKSA9PiB2b2lkO1xuICBvbkhvaXN0OiAoKSA9PiB2b2lkO1xuICBvbk9wZW5TaG9wOiAoKSA9PiB2b2lkO1xuICBvbkNsb3NlU2hvcDogKCkgPT4gdm9pZDtcbiAgb25OZXh0TGVnOiAoKSA9PiB2b2lkO1xuICBvbkJ1eVZhcm5pc2g6ICgpID0+IHZvaWQ7XG4gIG9uQnV5Q29tcGFzczogKCkgPT4gdm9pZDtcbiAgb25CdXlWYW5lOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgUmVnYXR0YVVJIHtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZExheWVyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBoYXJib3JNb2RhbDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBidG5TdGFydDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuSG9pc3Q6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGhvaXN0UGFpckxhYmVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TaG9wOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGh1ZExlZzogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkQnVveXM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFdvcmQ6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZENsdWU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZENvbXBhc3M6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFZhbmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFN0YXJzVmFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRTdHJlYWs6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGZlZWRiYWNrVG9hc3Q6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgaGFyYm9yVGl0bGU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGhhcmJvclN0YXJzVmFsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBoYXJib3JTdW1tYXJ5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzdGF0V29yZHM6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YXRTdHJlYWs6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YXRTY29yZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdmFybmlzaEx2bDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgYnV5VmFybmlzaDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnV5Q29tcGFzczogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnV5VmFuZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuSGFyYm9yUHJpbWFyeTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuSGFyYm9yU2Vjb25kYXJ5OiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGxlZnRCdG5zOiBIVE1MQnV0dG9uRWxlbWVudFtdID0gW107XG4gIHByaXZhdGUgcmlnaHRCdG5zOiBIVE1MQnV0dG9uRWxlbWVudFtdID0gW107XG5cbiAgcHJpdmF0ZSB0b2FzdFRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBoYXJib3JNb2RlOiAnc2hvcCcgfCAnbGVnX2NsZWFyJyB8ICdyZWdhdHRhX3dpbicgPSAnc2hvcCc7XG4gIHByaXZhdGUgYWN0aW9uczogVUlBY3Rpb25zO1xuXG4gIGNvbnN0cnVjdG9yKGFjdGlvbnM6IFVJQWN0aW9ucykge1xuICAgIHRoaXMuYWN0aW9ucyA9IGFjdGlvbnM7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICAgIHRoaXMuaHVkTGF5ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxheWVyJykhO1xuICAgIHRoaXMuaGFyYm9yTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGFyYm9yLW1vZGFsJykhO1xuXG4gICAgdGhpcy5idG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0bkhvaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1ob2lzdCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuaG9pc3RQYWlyTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaG9pc3QtcGFpci1sYWJlbCcpITtcbiAgICB0aGlzLmJ0blNob3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXNob3AnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuaHVkTGVnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1sZWcnKSE7XG4gICAgdGhpcy5odWRCdW95cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYnVveXMnKSE7XG4gICAgdGhpcy5odWRXb3JkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC13b3JkJykhO1xuICAgIHRoaXMuaHVkQ2x1ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY2x1ZScpITtcbiAgICB0aGlzLmh1ZENvbXBhc3MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWNvbXBhc3MnKSE7XG4gICAgdGhpcy5odWRWYW5lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC12YW5lJykhO1xuICAgIHRoaXMuaHVkU3RhcnNWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0YXJzLXZhbCcpITtcbiAgICB0aGlzLmh1ZFN0cmVhayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RyZWFrJykhO1xuICAgIHRoaXMuZmVlZGJhY2tUb2FzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmZWVkYmFjay10b2FzdCcpITtcblxuICAgIHRoaXMuaGFyYm9yVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGFyYm9yLXRpdGxlJykhO1xuICAgIHRoaXMuaGFyYm9yU3RhcnNWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGFyYm9yLXN0YXJzLXZhbCcpITtcbiAgICB0aGlzLmhhcmJvclN1bW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaGFyYm9yLXN1bW1hcnknKSE7XG4gICAgdGhpcy5zdGF0V29yZHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC13b3JkcycpITtcbiAgICB0aGlzLnN0YXRTdHJlYWsgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1zdHJlYWsnKSE7XG4gICAgdGhpcy5zdGF0U2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1zY29yZScpITtcbiAgICB0aGlzLnZhcm5pc2hMdmwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFybmlzaC1sdmwnKSE7XG4gICAgdGhpcy5idXlWYXJuaXNoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J1eS12YXJuaXNoJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idXlDb21wYXNzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J1eS1jb21wYXNzJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idXlWYW5lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J1eS12YW5lJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5idG5IYXJib3JQcmltYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1oYXJib3ItcHJpbWFyeScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMuYnRuSGFyYm9yU2Vjb25kYXJ5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1oYXJib3Itc2Vjb25kYXJ5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgICB0aGlzLmxlZnRCdG5zID0gQXJyYXkuZnJvbShkb2N1bWVudC5xdWVyeVNlbGVjdG9yQWxsKCcjbGVmdC12b3dlbC1idG5zIC52b3dlbC1idG4nKSk7XG4gICAgdGhpcy5yaWdodEJ0bnMgPSBBcnJheS5mcm9tKGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoJyNyaWdodC12b3dlbC1idG5zIC52b3dlbC1idG4nKSk7XG5cbiAgICB0aGlzLmFwcGx5RGV2aWNlQ29weSgpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICAgIHRoaXMuc3luY011dGVMYWJlbCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseURldmljZUNvcHkoKTogdm9pZCB7XG4gICAgY29uc3QgaXNDb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgPz8gZmFsc2U7XG4gICAgY29uc3QgdGl0bGVIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWhpbnQnKTtcbiAgICBjb25zdCBsZWZ0SGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdsZWZ0LWtleS1oaW50Jyk7XG4gICAgY29uc3QgcmlnaHRIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JpZ2h0LWtleS1oaW50Jyk7XG4gICAgaWYgKGlzQ29hcnNlKSB7XG4gICAgICBpZiAodGl0bGVIaW50KSB0aXRsZUhpbnQudGV4dENvbnRlbnQgPSAnVGFwIExlZnQgJiBSaWdodCBzYWlsIGxldHRlcnMsIHRoZW4gdGFwIEhPSVNUISc7XG4gICAgICBpZiAobGVmdEhpbnQpIGxlZnRIaW50LnRleHRDb250ZW50ID0gJyc7XG4gICAgICBpZiAocmlnaHRIaW50KSByaWdodEhpbnQudGV4dENvbnRlbnQgPSAnJztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnRIYW5kbGVyID0gKCkgPT4ge1xuICAgICAgdm9pZCByZWdhdHRhQXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICAgICAgcmVnYXR0YUF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmFjdGlvbnMub25TdGFydCgpO1xuICAgIH07XG5cbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgc3RhcnRIYW5kbGVyKTtcbiAgICAvLyBBbGxvdyB0YXBwaW5nIGFueXdoZXJlIG9uIHRpdGxlIGJhY2tkcm9wIHRvIHN0YXJ0XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSB0aGlzLnRpdGxlT3ZlcmxheSkge1xuICAgICAgICBzdGFydEhhbmRsZXIoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMubGVmdEJ0bnMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHZvaWQgcmVnYXR0YUF1ZGlvLmluaXRBbmRVbmxvY2soKTtcbiAgICAgICAgY29uc3QgdiA9IGJ0bi5kYXRhc2V0LnZvd2VsIGFzIExlZnRWb3dlbDtcbiAgICAgICAgaWYgKExFRlRfVk9XRUxTLmluY2x1ZGVzKHYpKSB7XG4gICAgICAgICAgdGhpcy5hY3Rpb25zLm9uU2VsZWN0TGVmdCh2KTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnJpZ2h0QnRucy5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdm9pZCByZWdhdHRhQXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICAgICAgICBjb25zdCB2ID0gYnRuLmRhdGFzZXQudm93ZWwgYXMgUmlnaHRWb3dlbDtcbiAgICAgICAgaWYgKFJJR0hUX1ZPV0VMUy5pbmNsdWRlcyh2KSkge1xuICAgICAgICAgIHRoaXMuYWN0aW9ucy5vblNlbGVjdFJpZ2h0KHYpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuSG9pc3QuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB2b2lkIHJlZ2F0dGFBdWRpby5pbml0QW5kVW5sb2NrKCk7XG4gICAgICB0aGlzLmFjdGlvbnMub25Ib2lzdCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TaG9wLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdm9pZCByZWdhdHRhQXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICAgICAgcmVnYXR0YUF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmFjdGlvbnMub25PcGVuU2hvcCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdm9pZCByZWdhdHRhQXVkaW8uaW5pdEFuZFVubG9jaygpO1xuICAgICAgcmVnYXR0YUF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc3luY011dGVMYWJlbCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idXlWYXJuaXNoLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hY3Rpb25zLm9uQnV5VmFybmlzaCgpKTtcbiAgICB0aGlzLmJ1eUNvbXBhc3MuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFjdGlvbnMub25CdXlDb21wYXNzKCkpO1xuICAgIHRoaXMuYnV5VmFuZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWN0aW9ucy5vbkJ1eVZhbmUoKSk7XG5cbiAgICB0aGlzLmJ0bkhhcmJvclByaW1hcnkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICByZWdhdHRhQXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIGlmICh0aGlzLmhhcmJvck1vZGUgPT09ICdzaG9wJykge1xuICAgICAgICB0aGlzLmFjdGlvbnMub25DbG9zZVNob3AoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYWN0aW9ucy5vbk5leHRMZWcoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuYnRuSGFyYm9yU2Vjb25kYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgcmVnYXR0YUF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmFjdGlvbnMub25DbG9zZVNob3AoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY011dGVMYWJlbCgpOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSByZWdhdHRhQXVkaW8uaXNNdXRlZCgpID8gJ011dGVkJyA6ICdTRlggT24nO1xuICB9XG5cbiAgc2hvd1RpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkTGF5ZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5oYXJib3JNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHNob3dQbGF5aW5nKCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkTGF5ZXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5oYXJib3JNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHNob3dIYXJib3IoXG4gICAgbW9kZTogJ3Nob3AnIHwgJ2xlZ19jbGVhcicgfCAncmVnYXR0YV93aW4nLFxuICAgIHNuYXBzaG90OiBHYW1lU25hcHNob3QsXG4gICAgd29yZHNTcGVsbGVkOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIHRoaXMuaGFyYm9yTW9kZSA9IG1vZGU7XG4gICAgdGhpcy5oYXJib3JNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIGNvbnN0IHNob3BIZWFkaW5nID0gdGhpcy5oYXJib3JNb2RhbC5xdWVyeVNlbGVjdG9yKCcuc2hvcC1oZWFkaW5nJykgYXMgSFRNTEVsZW1lbnQgfCBudWxsO1xuICAgIGlmIChtb2RlID09PSAnc2hvcCcpIHtcbiAgICAgIHRoaXMuaGFyYm9yVGl0bGUudGV4dENvbnRlbnQgPSAnSGFyYm9yIE91dGZpdHRlcnMnO1xuICAgICAgdGhpcy5oYXJib3JTdW1tYXJ5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgc2hvcEhlYWRpbmc/LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5idG5IYXJib3JQcmltYXJ5LnRleHRDb250ZW50ID0gJ0JhY2sgdG8gU2VhJztcbiAgICAgIHRoaXMuYnRuSGFyYm9yU2Vjb25kYXJ5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSBpZiAobW9kZSA9PT0gJ2xlZ19jbGVhcicpIHtcbiAgICAgIHRoaXMuaGFyYm9yVGl0bGUudGV4dENvbnRlbnQgPSBgJHtzbmFwc2hvdC5sZWdOYW1lfSBDbGVhcmVkIWA7XG4gICAgICB0aGlzLmhhcmJvclN1bW1hcnkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICBzaG9wSGVhZGluZz8uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmJ0bkhhcmJvclByaW1hcnkudGV4dENvbnRlbnQgPSAnU2FpbCBOZXh0IExlZyc7XG4gICAgICB0aGlzLmJ0bkhhcmJvclNlY29uZGFyeS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5oYXJib3JUaXRsZS50ZXh0Q29udGVudCA9ICdSZWdhdHRhIENoYW1waW9uISc7XG4gICAgICB0aGlzLmhhcmJvclN1bW1hcnkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICBzaG9wSGVhZGluZz8uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmJ0bkhhcmJvclByaW1hcnkudGV4dENvbnRlbnQgPSAnRW5kbGVzcyBDb2FzdGFsIExhcCc7XG4gICAgICB0aGlzLmJ0bkhhcmJvclNlY29uZGFyeS50ZXh0Q29udGVudCA9ICdSZXBsYXkgTGVnIDEnO1xuICAgICAgdGhpcy5idG5IYXJib3JTZWNvbmRhcnkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgdGhpcy5zdGF0V29yZHMudGV4dENvbnRlbnQgPSBTdHJpbmcod29yZHNTcGVsbGVkKTtcbiAgICB0aGlzLnN0YXRTdHJlYWsudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcHNob3QuYmVzdFN0cmVhayk7XG4gICAgdGhpcy5zdGF0U2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcHNob3Quc2NvcmUpO1xuICAgIHRoaXMuc3luY1Nob3BCdXR0b25zKHNuYXBzaG90KTtcbiAgfVxuXG4gIGhpZGVIYXJib3IoKTogdm9pZCB7XG4gICAgdGhpcy5oYXJib3JNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHN5bmNTdGF0ZShzbmFwc2hvdDogR2FtZVNuYXBzaG90LCBzb2x2ZWRDdXJyZW50ID0gZmFsc2UpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZExlZy50ZXh0Q29udGVudCA9IHNuYXBzaG90LmxlZ05hbWU7XG4gICAgY29uc3Qgc2hvd25CdW95ID0gTWF0aC5taW4oc25hcHNob3QuYnVveUluZGV4ICsgMSwgc25hcHNob3QuYnVveVRvdGFsKTtcbiAgICB0aGlzLmh1ZEJ1b3lzLnRleHRDb250ZW50ID0gYEJ1b3kgJHtzaG93bkJ1b3l9IC8gJHtzbmFwc2hvdC5idW95VG90YWx9YDtcbiAgICB0aGlzLmh1ZFN0YXJzVmFsLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXBzaG90LnN0YXJzKTtcblxuICAgIGlmIChzbmFwc2hvdC5zdHJlYWsgPj0gMikge1xuICAgICAgdGhpcy5odWRTdHJlYWsudGV4dENvbnRlbnQgPSBgJHtzbmFwc2hvdC5zdHJlYWt9eCBTdHJlYWtgO1xuICAgICAgdGhpcy5odWRTdHJlYWsuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaHVkU3RyZWFrLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIC8vIEN1cnJlbnQgYnVveSB3b3JkIGNhcmRcbiAgICBpZiAoc25hcHNob3QuY3VycmVudFdvcmQpIHtcbiAgICAgIHRoaXMuaHVkV29yZC5pbm5lckhUTUwgPSB0aGlzLmZvcm1hdFdvcmRIdG1sKHNuYXBzaG90LmN1cnJlbnRXb3JkLCBzb2x2ZWRDdXJyZW50KTtcbiAgICAgIHRoaXMuaHVkQ2x1ZS50ZXh0Q29udGVudCA9IHNuYXBzaG90LmN1cnJlbnRXb3JkLmNsdWU7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaHVkV29yZC50ZXh0Q29udGVudCA9ICdIQVJCT1IgRklOSVNIISc7XG4gICAgICB0aGlzLmh1ZENsdWUudGV4dENvbnRlbnQgPSAnQ3Jvc3MgdGhlIGdvbGRlbiBmaW5pc2ggYnVveSEnO1xuICAgIH1cblxuICAgIC8vIENvbXBhc3MgQ2hhcm0gcHJldmlld1xuICAgIGlmIChzbmFwc2hvdC51cGdyYWRlcy5jb21wYXNzQ2hhcm0gJiYgc25hcHNob3QubmV4dFdvcmQpIHtcbiAgICAgIGNvbnN0IG53ID0gc25hcHNob3QubmV4dFdvcmQ7XG4gICAgICB0aGlzLmh1ZENvbXBhc3MudGV4dENvbnRlbnQgPSBgQ29tcGFzcyBOZXh0OiAke253LnByZWZpeH0gXyBfICR7bncuc3VmZml4fSAoJHtudy5jbHVlfSlgO1xuICAgICAgdGhpcy5odWRDb21wYXNzLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmh1ZENvbXBhc3MuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgLy8gV2VhdGhlciBWYW5lIGN1cnJlbnQgd2FybmluZ1xuICAgIGlmIChzbmFwc2hvdC51cGdyYWRlcy53ZWF0aGVyVmFuZSkge1xuICAgICAgdGhpcy5odWRWYW5lLnRleHRDb250ZW50ID0gYFZhbmU6ICR7c25hcHNob3QuY3VycmVudEluZm8ubGFiZWx9YDtcbiAgICAgIHRoaXMuaHVkVmFuZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5odWRWYW5lLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cblxuICAgIC8vIFNhaWwgdm93ZWwgYnV0dG9uc1xuICAgIHRoaXMubGVmdEJ0bnMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYnRuLmRhdGFzZXQudm93ZWwgPT09IHNuYXBzaG90LmxlZnRWb3dlbCk7XG4gICAgfSk7XG4gICAgdGhpcy5yaWdodEJ0bnMuZm9yRWFjaCgoYnRuKSA9PiB7XG4gICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgYnRuLmRhdGFzZXQudm93ZWwgPT09IHNuYXBzaG90LnJpZ2h0Vm93ZWwpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5ob2lzdFBhaXJMYWJlbC50ZXh0Q29udGVudCA9IGBUZWFtOiAke3NuYXBzaG90LmxlZnRWb3dlbH0ke3NuYXBzaG90LnJpZ2h0Vm93ZWx9YDtcblxuICAgIGlmICghdGhpcy5oYXJib3JNb2RhbC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICB0aGlzLnN5bmNTaG9wQnV0dG9ucyhzbmFwc2hvdCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jU2hvcEJ1dHRvbnMoc25hcHNob3Q6IEdhbWVTbmFwc2hvdCk6IHZvaWQge1xuICAgIHRoaXMuaGFyYm9yU3RhcnNWYWwudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcHNob3Quc3RhcnMpO1xuXG4gICAgY29uc3Qgdkx2bCA9IHNuYXBzaG90LnVwZ3JhZGVzLmh1bGxWYXJuaXNoO1xuICAgIHRoaXMudmFybmlzaEx2bC50ZXh0Q29udGVudCA9IGBMdiAke3ZMdmx9LzNgO1xuICAgIGlmICh2THZsID49IDMpIHtcbiAgICAgIHRoaXMuYnV5VmFybmlzaC50ZXh0Q29udGVudCA9ICdNYXhlZCBPdXQnO1xuICAgICAgdGhpcy5idXlWYXJuaXNoLmRpc2FibGVkID0gdHJ1ZTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgY29zdCA9IGdldFZhcm5pc2hDb3N0KHZMdmwpO1xuICAgICAgdGhpcy5idXlWYXJuaXNoLnRleHRDb250ZW50ID0gYFVwZ3JhZGUgKCR7Y29zdH0gXHUyNjA1KWA7XG4gICAgICB0aGlzLmJ1eVZhcm5pc2guZGlzYWJsZWQgPSBzbmFwc2hvdC5zdGFycyA8IGNvc3Q7XG4gICAgfVxuXG4gICAgaWYgKHNuYXBzaG90LnVwZ3JhZGVzLmNvbXBhc3NDaGFybSkge1xuICAgICAgdGhpcy5idXlDb21wYXNzLnRleHRDb250ZW50ID0gJ1VubG9ja2VkJztcbiAgICAgIHRoaXMuYnV5Q29tcGFzcy5kaXNhYmxlZCA9IHRydWU7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYnV5Q29tcGFzcy50ZXh0Q29udGVudCA9IGBVbmxvY2sgKCR7Q09NUEFTU19DT1NUfSBcdTI2MDUpYDtcbiAgICAgIHRoaXMuYnV5Q29tcGFzcy5kaXNhYmxlZCA9IHNuYXBzaG90LnN0YXJzIDwgQ09NUEFTU19DT1NUO1xuICAgIH1cblxuICAgIGlmIChzbmFwc2hvdC51cGdyYWRlcy53ZWF0aGVyVmFuZSkge1xuICAgICAgdGhpcy5idXlWYW5lLnRleHRDb250ZW50ID0gJ1VubG9ja2VkJztcbiAgICAgIHRoaXMuYnV5VmFuZS5kaXNhYmxlZCA9IHRydWU7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYnV5VmFuZS50ZXh0Q29udGVudCA9IGBVbmxvY2sgKCR7VkFORV9DT1NUfSBcdTI2MDUpYDtcbiAgICAgIHRoaXMuYnV5VmFuZS5kaXNhYmxlZCA9IHNuYXBzaG90LnN0YXJzIDwgVkFORV9DT1NUO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZm9ybWF0V29yZEh0bWwodzogQnVveVdvcmQsIHNvbHZlZDogYm9vbGVhbik6IHN0cmluZyB7XG4gICAgY29uc3QgdGVhbUxldHRlcnMgPSBzb2x2ZWRcbiAgICAgID8gYDxzcGFuIGNsYXNzPVwiZmlsbGVkLXNsb3RcIj4ke3cudGVhbVswXS50b1VwcGVyQ2FzZSgpfTwvc3Bhbj48c3BhbiBjbGFzcz1cImZpbGxlZC1zbG90XCI+JHt3LnRlYW1bMV0udG9VcHBlckNhc2UoKX08L3NwYW4+YFxuICAgICAgOiBgPHNwYW4gY2xhc3M9XCJibGFuay1zbG90XCI+Xzwvc3Bhbj48c3BhbiBjbGFzcz1cImJsYW5rLXNsb3RcIj5fPC9zcGFuPmA7XG4gICAgcmV0dXJuIGAke3cucHJlZml4fSR7dGVhbUxldHRlcnN9JHt3LnN1ZmZpeH1gO1xuICB9XG5cbiAgc2hvd1RvYXN0KG1lc3NhZ2U6IHN0cmluZywgdG9uZTogJ2dvb2QnIHwgJ2x1ZmYnIHwgJ2luZm8nID0gJ2luZm8nKTogdm9pZCB7XG4gICAgdGhpcy5mZWVkYmFja1RvYXN0LnRleHRDb250ZW50ID0gbWVzc2FnZTtcbiAgICB0aGlzLmZlZWRiYWNrVG9hc3QuY2xhc3NOYW1lID0gYHNob3cgJHt0b25lfWA7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZXIpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLmZlZWRiYWNrVG9hc3QuY2xhc3NMaXN0LnJlbW92ZSgnc2hvdycpO1xuICAgIH0sIDE4NTApO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQ0laLE1BQU0sY0FBb0MsQ0FBQyxLQUFLLEtBQUssR0FBRztBQUN4RCxNQUFNLGVBQXNDLENBQUMsS0FBSyxLQUFLLEtBQUssR0FBRzs7O0FDSC9ELE1BQU0sWUFBaUM7QUFBQTtBQUFBLElBRTVDLEVBQUUsTUFBTSxRQUFRLFFBQVEsS0FBSyxNQUFNLE1BQU0sUUFBUSxLQUFLLE1BQU0sNkJBQTZCO0FBQUEsSUFDekYsRUFBRSxNQUFNLFFBQVEsUUFBUSxLQUFLLE1BQU0sTUFBTSxRQUFRLEtBQUssTUFBTSxrQ0FBa0M7QUFBQSxJQUM5RixFQUFFLE1BQU0sU0FBUyxRQUFRLE1BQU0sTUFBTSxNQUFNLFFBQVEsS0FBSyxNQUFNLDJCQUEyQjtBQUFBLElBQ3pGLEVBQUUsTUFBTSxTQUFTLFFBQVEsTUFBTSxNQUFNLE1BQU0sUUFBUSxLQUFLLE1BQU0sb0NBQW9DO0FBQUEsSUFDbEcsRUFBRSxNQUFNLFNBQVMsUUFBUSxNQUFNLE1BQU0sTUFBTSxRQUFRLEtBQUssTUFBTSxnQ0FBZ0M7QUFBQSxJQUM5RixFQUFFLE1BQU0sUUFBUSxRQUFRLEtBQUssTUFBTSxNQUFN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
