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

  // ../tmp/pf-build-phaser-shim-pi5RUP/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-pi5RUP/phaser-global-shim.cjs"(exports, module) {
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

  // src/scenes/LibraryScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/words.ts
  var WAVES = [
    {
      waveNumber: 1,
      title: "Morning Returns",
      skillLabel: "1st & 2nd Letters",
      targetBooks: 6,
      baseSpeed: 0.052,
      spawnInterval: 4.4,
      breezeEnabled: false,
      bays: [
        {
          leftGuide: "ACORN",
          rightGuide: "APRON",
          words: ["ALMOND", "ANCHOR", "ANGEL", "ANTLER", "APPLE"]
        },
        {
          leftGuide: "BAKER",
          rightGuide: "BRICK",
          words: ["BEACH", "BARN", "BENCH", "BLOOM", "BREAD"]
        },
        {
          leftGuide: "CABIN",
          rightGuide: "CROWN",
          words: ["CAMEL", "CEDAR", "CHALK", "CLOVER", "CORAL"]
        }
      ]
    },
    {
      waveNumber: 2,
      title: "Sunlit S-Shelves",
      skillLabel: "2nd Letter Ties",
      targetBooks: 7,
      baseSpeed: 0.058,
      spawnInterval: 4.1,
      breezeEnabled: true,
      bays: [
        {
          leftGuide: "SAIL",
          rightGuide: "SEED",
          words: ["SALAD", "SAND", "SCARF", "SCOUT", "SEAL"]
        },
        {
          leftGuide: "SHADE",
          rightGuide: "SKIRT",
          words: ["SHARK", "SHELL", "SHIRT", "SILVER", "SKATE"]
        },
        {
          leftGuide: "SLATE",
          rightGuide: "SPARK",
          words: ["SLEEP", "SLICE", "SMILE", "SNAIL", "SNOW"]
        }
      ]
    },
    {
      waveNumber: 3,
      title: "Catalog of C-A",
      skillLabel: "3rd Letter Ties",
      targetBooks: 8,
      baseSpeed: 0.062,
      spawnInterval: 3.9,
      breezeEnabled: true,
      bays: [
        {
          leftGuide: "CABIN",
          rightGuide: "CAMEL",
          words: ["CABLE", "CACTUS", "CAGE", "CAKE", "CALF"]
        },
        {
          leftGuide: "CAMP",
          rightGuide: "CAPE",
          words: ["CANAL", "CANDY", "CANOE", "CANVAS", "CANYON"]
        },
        {
          leftGuide: "CARD",
          rightGuide: "CART",
          words: ["CARE", "CARGO", "CAROL", "CARP", "CARROT"]
        },
        {
          leftGuide: "CASE",
          rightGuide: "CAVE",
          words: ["CASH", "CAST", "CASTLE", "CAT", "CATCH"]
        }
      ]
    },
    {
      waveNumber: 4,
      title: "Starlight Stacks",
      skillLabel: "3rd & 4th Letters",
      targetBooks: 8,
      baseSpeed: 0.067,
      spawnInterval: 3.7,
      breezeEnabled: true,
      bays: [
        {
          leftGuide: "STACK",
          rightGuide: "STAMP",
          words: ["STAFF", "STAGE", "STAIN", "STAIR", "STALK"]
        },
        {
          leftGuide: "STAND",
          rightGuide: "START",
          words: ["STAPLE", "STAR", "STARE", "STARK", "STARRY"]
        },
        {
          leftGuide: "STATE",
          rightGuide: "STEER",
          words: ["STATUE", "STAY", "STEAD", "STEAM", "STEEL"]
        },
        {
          leftGuide: "STEP",
          rightGuide: "STONE",
          words: ["STERN", "STEW", "STICK", "STILL", "STING"]
        }
      ]
    },
    {
      waveNumber: 5,
      title: "Grand Trail Archive",
      skillLabel: "4th Letter Precision",
      targetBooks: 9,
      baseSpeed: 0.072,
      spawnInterval: 3.5,
      breezeEnabled: true,
      bays: [
        {
          leftGuide: "TRACE",
          rightGuide: "TRAIL",
          words: ["TRACK", "TRACT", "TRADE", "TRAFFIC", "TRAGIC"]
        },
        {
          leftGuide: "TRAIN",
          rightGuide: "TRAWL",
          words: ["TRAIT", "TRAMP", "TRANCE", "TRASH", "TRAVEL"]
        },
        {
          leftGuide: "TRAY",
          rightGuide: "TREND",
          words: ["TREAD", "TREAT", "TREE", "TREK", "TREMBLE"]
        },
        {
          leftGuide: "TRIAL",
          rightGuide: "TRUNK",
          words: ["TRIBE", "TRICK", "TRIM", "TRIP", "TROUT"]
        }
      ]
    }
  ];
  function isWordInBay(word, bay) {
    const w = word.toUpperCase();
    return w >= bay.leftGuide.toUpperCase() && w <= bay.rightGuide.toUpperCase();
  }
  function findCorrectBayIndex(word, bays) {
    for (let i = 0; i < bays.length; i++) {
      if (isWordInBay(word, bays[i])) return i;
    }
    return 0;
  }
  function sharedPrefixLength(a, b) {
    const ua = a.toUpperCase();
    const ub = b.toUpperCase();
    const len = Math.min(ua.length, ub.length);
    let i = 0;
    while (i < len && ua[i] === ub[i]) i++;
    return i;
  }
  function findDecidingInfo(word, bay) {
    const leftTie = sharedPrefixLength(word, bay.leftGuide);
    const rightTie = sharedPrefixLength(word, bay.rightGuide);
    const tieLength = Math.max(leftTie, rightTie);
    const compareGuide = leftTie >= rightTie ? bay.leftGuide : bay.rightGuide;
    const maxCol = Math.max(0, Math.min(word.length - 1, 3));
    const columnIndex = Math.min(tieLength, maxCol);
    return { columnIndex, compareGuide, tieLength };
  }
  function ordinalLabel(colIndex) {
    const n = colIndex + 1;
    if (n === 1) return "1st";
    if (n === 2) return "2nd";
    if (n === 3) return "3rd";
    return `${n}th`;
  }
  function buildSortingHint(word, chosenBay, correctBay) {
    const info = findDecidingInfo(word, correctBay);
    const w = word.toUpperCase();
    const col = info.columnIndex;
    const ord = ordinalLabel(col);
    const letter = w[col] ?? w[w.length - 1];
    if (w < chosenBay.leftGuide) {
      const tie = sharedPrefixLength(w, chosenBay.leftGuide);
      const cmpCol = Math.min(tie, w.length - 1, chosenBay.leftGuide.length - 1);
      const wChar = w[cmpCol] ?? "";
      const gChar = chosenBay.leftGuide[cmpCol] ?? "";
      return {
        message: `Check ${ordinalLabel(cmpCol)} letter: "${wChar}" in ${w} comes before "${gChar}" in ${chosenBay.leftGuide}!`,
        columnIndex: cmpCol
      };
    }
    if (w > chosenBay.rightGuide) {
      const tie = sharedPrefixLength(w, chosenBay.rightGuide);
      const cmpCol = Math.min(tie, w.length - 1, chosenBay.rightGuide.length - 1);
      const wChar = w[cmpCol] ?? "";
      const gChar = chosenBay.rightGuide[cmpCol] ?? "";
      return {
        message: `Check ${ordinalLabel(cmpCol)} letter: "${wChar}" in ${w} comes after "${gChar}" in ${chosenBay.rightGuide}!`,
        columnIndex: cmpCol
      };
    }
    return {
      message: `Look at the ${ord} letter "${letter}" \u2014 fits between ${correctBay.leftGuide} and ${correctBay.rightGuide}!`,
      columnIndex: col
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
        const loaded2 = [];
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
                  loaded2.push(key);
                  return;
                } catch {
                  failed.push(key);
                  return;
                }
              }
              rawBytes.set(key, bytes);
              loaded2.push(key);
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
        return { loaded: loaded2, failed };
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
  var audio = createAudio({
    bgmVolume: 0.34,
    sfxVolume: 0.72,
    muteStorageKey: "sunlit_shelf_sorter_muted",
    defaultSfxMinGapMs: 40
  });
  var loaded = false;
  var bgmStarted = false;
  async function preloadAudio() {
    if (loaded) return;
    loaded = true;
    await audio.load({
      bgm: "assets/audio/bgm_library.mp3",
      slide: "assets/audio/sfx_slide.wav",
      correct: "assets/audio/sfx_correct.wav",
      wrong: "assets/audio/sfx_wrong.wav",
      lens: "assets/audio/sfx_lens.wav",
      breeze: "assets/audio/sfx_breeze.wav",
      levelup: "assets/audio/sfx_levelup.wav",
      click: "assets/audio/sfx_click.wav"
    });
  }
  function unlockAndStartBgm() {
    audio.unlock();
    if (!bgmStarted) {
      bgmStarted = true;
      audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 400 });
    }
  }
  function playSlide() {
    audio.playSfx("slide", { volume: 0.65, jitter: 0.06 });
  }
  function playCorrect(streak) {
    const rate = Math.min(1.28, 1 + Math.max(0, streak - 1) * 0.04);
    audio.playSfx("correct", { volume: 0.75, rate });
  }
  function playWrong() {
    audio.playSfx("wrong", { volume: 0.72, rate: 0.98 });
  }
  function playLens() {
    audio.playSfx("lens", { volume: 0.5, jitter: 0.04, minGapMs: 180 });
  }
  function playBreeze() {
    audio.playSfx("breeze", { volume: 0.65, minGapMs: 500 });
  }
  function playLevelUp() {
    audio.playSfx("levelup", { volume: 0.8 });
  }
  function playClick() {
    audio.playSfx("click", { volume: 0.55, jitter: 0.04 });
  }
  function toggleMute() {
    const muted = audio.toggleMute();
    return muted;
  }
  function isMuted() {
    return audio.isMuted();
  }

  // src/scenes/LibraryScene.ts
  var LibraryScene = class extends import_phaser.default.Scene {
    callbacks;
    // Game state
    screen = "title";
    endlessMode = false;
    paused = false;
    score = 0;
    streak = 0;
    bestStreak = 0;
    booksSorted = 0;
    attempts = 0;
    waveIndex = 0;
    waveSorted = 0;
    lives = 3;
    maxLives = 3;
    selectedBay = 0;
    magicStacks = 0;
    // Timers & simulation
    simTime = 0;
    spawnTimer = 0;
    nextBookId = 1;
    wordBag = [];
    breezeTimer = 9;
    breezeRemaining = 0;
    speedBoostRemaining = 0;
    hintRemaining = 0;
    bannerRemaining = 0;
    gamepadCooldown = 0;
    lastGamepadA = false;
    // Layout geometry
    viewW = 1280;
    viewH = 720;
    conveyorY = 470;
    conveyorLeft = 80;
    conveyorRight = 1140;
    conveyorH = 104;
    shelfY = 235;
    shelfH = 152;
    librarianY = 635;
    // Visual layers
    bgImage;
    sunbeamGfx;
    dustMotes = [];
    windStreaks = [];
    conveyorGfx;
    rollerGfx;
    rollerOffset = 0;
    overflowBellGfx;
    overflowLabel;
    bays = [];
    books = [];
    activeBookId = null;
    draggedBook = null;
    librarian;
    librarianTargetX = 640;
    librarianHop = 0;
    floatingStacks = [];
    // Magnifying lens & deciding-letter loupe
    lensContainer;
    lensSprite;
    loupeContainer;
    loupeBg;
    loupeTitle;
    loupeLettersContainer;
    lastLensSignature = "";
    // HUD
    hudContainer;
    hudLeftBg;
    hudCenterBg;
    hudRightBg;
    scoreText;
    streakText;
    waveText;
    progressText;
    livesText;
    muteBtnBg;
    muteBtnText;
    muteBtnZone;
    // Contextual banners
    eventBannerContainer;
    eventBannerBg;
    eventBannerText;
    hintContainer;
    hintBg;
    hintText;
    // Resize & input bindings
    onResizeBound;
    keyDownBound;
    constructor() {
      super("LibraryScene");
    }
    setCallbacks(callbacks) {
      this.callbacks = callbacks;
    }
    preload() {
      this.load.image("library_bg", "assets/backgrounds/library_bg.png");
      this.load.image("librarian", "assets/sprites/librarian.png");
      this.load.spritesheet("book_covers", "assets/sprites/book_covers_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.image("bookend", "assets/sprites/bookend.png");
      this.load.image("magnifying_lens", "assets/sprites/magnifying_lens.png");
      this.load.image("magic_stack", "assets/sprites/magic_stack.png");
    }
    create() {
      this.screen = "title";
      this.paused = false;
      this.score = 0;
      this.streak = 0;
      this.bestStreak = 0;
      this.booksSorted = 0;
      this.attempts = 0;
      this.waveIndex = 0;
      this.waveSorted = 0;
      this.lives = this.maxLives;
      this.selectedBay = 0;
      this.magicStacks = 0;
      this.simTime = 0;
      this.spawnTimer = 0.6;
      this.breezeTimer = 8;
      this.breezeRemaining = 0;
      this.speedBoostRemaining = 0;
      this.hintRemaining = 0;
      this.bannerRemaining = 0;
      this.books = [];
      this.bays = [];
      this.dustMotes = [];
      this.windStreaks = [];
      this.floatingStacks = [];
      this.activeBookId = null;
      this.draggedBook = null;
      this.lastLensSignature = "";
      this.viewW = this.scale.width || 1280;
      this.viewH = this.scale.height || 720;
      this.bgImage = this.add.image(this.viewW / 2, this.viewH / 2, "library_bg").setDepth(0);
      this.sunbeamGfx = this.add.graphics().setDepth(1);
      this.createDustMotes();
      this.createWindStreaks();
      this.conveyorGfx = this.add.graphics().setDepth(4);
      this.rollerGfx = this.add.graphics().setDepth(5);
      this.overflowBellGfx = this.add.graphics().setDepth(6);
      this.overflowLabel = this.add.text(0, 0, "RETURN\nCHUTE", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "10px",
        color: "#fce6b4",
        stroke: "#3c1e0c",
        strokeThickness: 3,
        align: "center"
      }).setOrigin(0.5).setDepth(7);
      this.librarian = this.add.image(this.viewW / 2, this.librarianY, "librarian").setDepth(18);
      this.lensContainer = this.add.container(0, 0).setDepth(32).setVisible(false);
      this.lensSprite = this.add.image(0, 0, "magnifying_lens").setOrigin(0.32, 0.32);
      this.lensContainer.add(this.lensSprite);
      this.loupeContainer = this.add.container(0, 0).setDepth(33).setVisible(false);
      this.loupeBg = this.add.graphics();
      this.loupeTitle = this.add.text(0, -34, "2ND LETTER", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "12px",
        color: "#ffe69a"
      }).setOrigin(0.5);
      this.loupeLettersContainer = this.add.container(0, 4);
      this.loupeContainer.add([this.loupeBg, this.loupeTitle, this.loupeLettersContainer]);
      this.createHud();
      this.createBanners();
      this.buildWaveBays(this.getCurrentWave());
      this.layoutScene(this.viewW, this.viewH);
      this.setupInputs();
      this.onResizeBound = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
          this.onResizeBound = void 0;
        }
        if (this.keyDownBound) {
          window.removeEventListener("keydown", this.keyDownBound);
          this.keyDownBound = void 0;
        }
      });
      this.callbacks?.onReady();
    }
    getCurrentWave() {
      const idx = this.waveIndex % WAVES.length;
      const base = WAVES[idx];
      if (this.waveIndex < WAVES.length) return base;
      const loop = Math.floor(this.waveIndex / WAVES.length);
      return {
        ...base,
        waveNumber: this.waveIndex + 1,
        title: `${base.title} +${loop}`,
        baseSpeed: Math.min(0.115, base.baseSpeed + loop * 0.012),
        spawnInterval: Math.max(2.3, base.spawnInterval - loop * 0.35),
        breezeEnabled: true
      };
    }
    startNewGame(endless = false) {
      unlockAndStartBgm();
      playClick();
      this.endlessMode = endless;
      this.screen = "playing";
      this.paused = false;
      this.score = 0;
      this.streak = 0;
      this.bestStreak = 0;
      this.booksSorted = 0;
      this.attempts = 0;
      this.waveIndex = 0;
      this.waveSorted = 0;
      this.lives = this.maxLives;
      this.selectedBay = 0;
      this.magicStacks = 0;
      this.breezeRemaining = 0;
      this.breezeTimer = 8.5;
      this.speedBoostRemaining = 0;
      this.hintRemaining = 0;
      this.bannerRemaining = 0;
      this.lastLensSignature = "";
      this.clearBooks();
      this.clearFloatingStacks();
      const wave = this.getCurrentWave();
      this.buildWaveBays(wave);
      this.refillWordBag(wave);
      this.layoutScene(this.viewW, this.viewH);
      this.spawnBook(0.14);
      this.spawnTimer = wave.spawnInterval * 0.72;
      this.showEventBanner(`Wave 1: ${wave.title} (${wave.skillLabel})`, 6061134, 2.4);
      this.refreshHud();
      this.updateMagnifyingLens(true);
    }
    setPaused(p) {
      this.paused = p;
    }
    getStateSnapshot() {
      const wave = this.getCurrentWave();
      const active = this.getActiveBook();
      return {
        screen: this.screen,
        score: this.score,
        streak: this.streak,
        bestStreak: this.bestStreak,
        wave: wave.waveNumber,
        booksSorted: this.booksSorted,
        waveSorted: this.waveSorted,
        waveTarget: wave.targetBooks,
        lives: this.lives,
        maxLives: this.maxLives,
        selectedBay: this.selectedBay,
        activeWord: active ? active.word : null,
        activeCorrectBay: active ? active.correctBay : -1,
        breezeActive: this.breezeRemaining > 0,
        speedBoostActive: this.speedBoostRemaining > 0,
        magicStacks: this.magicStacks,
        muted: isMuted(),
        player: {
          x: Math.round(this.librarian ? this.librarian.x : this.viewW / 2),
          y: Math.round(this.librarian ? this.librarian.y : this.librarianY)
        }
      };
    }
    sim(seconds) {
      const dt = 1 / 60;
      const steps = Math.max(1, Math.round(seconds / dt));
      for (let i = 0; i < steps; i++) {
        this.stepSimulation(dt);
      }
    }
    placeActiveBookInBay(bayIndex) {
      if (this.screen !== "playing" || this.paused) return false;
      if (bayIndex < 0 || bayIndex >= this.bays.length) return false;
      this.selectBay(bayIndex, false);
      const active = this.getActiveBook();
      if (!active || active.returning) return false;
      return this.attemptSort(active, bayIndex);
    }
    update(_time, delta) {
      if (this.paused) return;
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.simTime += dt;
      for (const m of this.dustMotes) {
        const gustMult = this.breezeRemaining > 0 ? 4.2 : 1;
        m.gfx.x += m.vx * gustMult * dt;
        m.gfx.y += (m.vy + Math.sin(this.simTime * 1.4 + m.phase) * 4) * dt;
        m.gfx.alpha = m.baseAlpha * (0.65 + 0.35 * Math.sin(this.simTime * 2 + m.phase));
        if (m.gfx.x > this.viewW + 12) m.gfx.x = -12;
        if (m.gfx.y > this.viewH + 12) m.gfx.y = -12;
        if (m.gfx.y < -12) m.gfx.y = this.viewH + 12;
      }
      for (const s of this.windStreaks) {
        if (this.breezeRemaining > 0) {
          s.gfx.setVisible(true);
          s.gfx.x += s.speed * dt;
          s.gfx.alpha = Math.min(0.45, this.breezeRemaining * 0.25);
          if (s.gfx.x > this.viewW + 120) {
            s.gfx.x = -120;
            s.gfx.y = this.conveyorY - 120 + Math.random() * 240;
          }
        } else {
          s.gfx.setVisible(false);
        }
      }
      if (this.librarian) {
        const targetBay = this.bays[this.selectedBay];
        if (targetBay) {
          this.librarianTargetX = targetBay.x;
        }
        this.librarian.x += (this.librarianTargetX - this.librarian.x) * Math.min(1, dt * 11);
        if (this.librarianHop > 0) {
          this.librarianHop = Math.max(0, this.librarianHop - dt * 4.5);
        }
        const hopY = Math.sin(this.librarianHop * Math.PI) * 16;
        const idleBob = Math.sin(this.simTime * 3.1) * 2.5;
        this.librarian.y = this.librarianY + idleBob - hopY;
      }
      for (let i = 0; i < this.floatingStacks.length; i++) {
        const fs = this.floatingStacks[i];
        fs.angle += dt * (1.2 + i * 0.15);
        const side = i % 2 === 0 ? -1 : 1;
        const tier = Math.floor(i / 2);
        const offsetX = side * (64 + tier * 34) + Math.cos(fs.angle) * 7;
        const offsetY = -10 + Math.sin(fs.angle * 1.4) * 7 - tier * 10;
        fs.sprite.x = this.librarian.x + offsetX;
        fs.sprite.y = this.librarianY + offsetY;
        fs.sprite.rotation = Math.sin(fs.angle) * 0.08;
      }
      const wave = this.getCurrentWave();
      const breezeMult = this.breezeRemaining > 0 ? 1.48 : 1;
      const boostMult = this.speedBoostRemaining > 0 ? 1.08 : 1;
      const rollerSpeed = this.screen === "playing" ? 42 * breezeMult * boostMult : 18;
      this.rollerOffset = (this.rollerOffset + rollerSpeed * dt) % 36;
      this.drawConveyorRollers();
      for (const bay of this.bays) {
        const isSelected = bay.index === this.selectedBay && this.screen === "playing";
        const pulse = 0.25 + 0.14 * Math.sin(this.simTime * 3.4 + bay.index);
        bay.leftGlow.alpha = isSelected ? 0.55 + 0.18 * Math.sin(this.simTime * 5) : pulse;
        bay.rightGlow.alpha = bay.leftGlow.alpha;
      }
      if (this.screen !== "playing") return;
      this.pollGamepad(dt);
      if (this.speedBoostRemaining > 0) {
        this.speedBoostRemaining = Math.max(0, this.speedBoostRemaining - dt);
      }
      if (this.hintRemaining > 0) {
        this.hintRemaining = Math.max(0, this.hintRemaining - dt);
        if (this.hintRemaining === 0) {
          this.hintContainer.setVisible(false);
        }
      }
      if (this.bannerRemaining > 0) {
        this.bannerRemaining = Math.max(0, this.bannerRemaining - dt);
        if (this.bannerRemaining === 0) {
          this.eventBannerContainer.setVisible(false);
        }
      }
      if (wave.breezeEnabled) {
        if (this.breezeRemaining > 0) {
          this.breezeRemaining = Math.max(0, this.breezeRemaining - dt);
        } else {
          this.breezeTimer -= dt;
          if (this.breezeTimer <= 0) {
            this.breezeRemaining = 4.6;
            this.breezeTimer = 13 + Math.random() * 5;
            playBreeze();
            this.showEventBanner("\u2726 Sunlit Breeze! +25 Gust Bonus \u2726", 3895930, 3);
          }
        }
      }
      this.spawnTimer -= dt;
      const maxOnBelt = Math.min(4, 2 + Math.floor(this.waveIndex / 2));
      if (this.spawnTimer <= 0 && this.books.length < maxOnBelt) {
        const canSpawn = this.books.every((b) => b.progress > 0.2);
        if (canSpawn) {
          this.spawnBook(0.02);
          this.spawnTimer = wave.spawnInterval;
        }
      }
      if (this.books.length === 0) {
        this.spawnBook(0.08);
        this.spawnTimer = wave.spawnInterval * 0.85;
      }
      const beltSpan = Math.max(200, this.conveyorRight - this.conveyorLeft);
      const speed = wave.baseSpeed * breezeMult;
      const overflowed = [];
      for (const book of this.books) {
        if (!book.dragging && !book.returning) {
          book.progress += speed * dt;
          const bx = this.conveyorLeft + book.progress * beltSpan;
          const breezeBob = this.breezeRemaining > 0 ? Math.sin(this.simTime * 7.5 + book.bobPhase) * 9 : Math.sin(this.simTime * 2.8 + book.bobPhase) * 3;
          book.container.x = bx;
          book.container.y = this.conveyorY + book.laneOffset + breezeBob;
          book.container.rotation = this.breezeRemaining > 0 ? Math.sin(this.simTime * 6 + book.bobPhase) * 0.065 : 0;
          if (book.progress >= 1) {
            overflowed.push(book);
          }
        }
      }
      for (const book of overflowed) {
        this.handleOverflow(book);
      }
      this.ensureActiveBook();
      this.updateBookHighlights();
      this.updateOverflowBell();
      this.updateMagnifyingLens(false);
    }
    ensureActiveBook() {
      const existing = this.books.find((b) => b.id === this.activeBookId);
      if (existing) return;
      let best = null;
      for (const b of this.books) {
        if (!best || b.progress > best.progress) {
          best = b;
        }
      }
      this.activeBookId = best ? best.id : null;
    }
    getActiveBook() {
      this.ensureActiveBook();
      return this.books.find((b) => b.id === this.activeBookId) ?? null;
    }
    updateBookHighlights() {
      for (const book of this.books) {
        const isActive = book.id === this.activeBookId;
        book.glowRing.setVisible(isActive);
        if (isActive) {
          const pulse = 1 + 0.04 * Math.sin(this.simTime * 6);
          book.glowRing.setScale(pulse);
        }
      }
    }
    updateOverflowBell() {
      let maxProgress = 0;
      for (const b of this.books) {
        if (b.progress > maxProgress) maxProgress = b.progress;
      }
      const danger = maxProgress > 0.78;
      const cx = this.conveyorRight + 32;
      const cy = this.conveyorY;
      this.overflowBellGfx.clear();
      const fill = danger ? Math.sin(this.simTime * 16) > 0 ? 14241332 : 11549220 : 9132587;
      this.overflowBellGfx.fillStyle(fill, 0.92);
      this.overflowBellGfx.fillRoundedRect(cx - 28, cy - 36, 56, 72, 12);
      this.overflowBellGfx.lineStyle(3, danger ? 16769154 : 13935948, 1);
      this.overflowBellGfx.strokeRoundedRect(cx - 28, cy - 36, 56, 72, 12);
      this.overflowLabel.setPosition(cx, cy);
    }
    createDustMotes() {
      for (let i = 0; i < 24; i++) {
        const r = 1.6 + Math.random() * 2.4;
        const mote = this.add.circle(Math.random() * this.viewW, Math.random() * this.viewH, r, 16773304, 0.45).setDepth(2);
        this.dustMotes.push({
          gfx: mote,
          vx: 10 + Math.random() * 14,
          vy: 4 + Math.random() * 6,
          baseAlpha: 0.25 + Math.random() * 0.35,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    createWindStreaks() {
      for (let i = 0; i < 10; i++) {
        const rect = this.add.rectangle(
          Math.random() * this.viewW,
          this.viewH * 0.55 + (Math.random() - 0.5) * 180,
          70 + Math.random() * 80,
          3,
          16774084,
          0.35
        ).setDepth(25).setVisible(false);
        this.windStreaks.push({
          gfx: rect,
          speed: 420 + Math.random() * 240
        });
      }
    }
    createHud() {
      this.hudContainer = this.add.container(0, 0).setDepth(40);
      this.hudLeftBg = this.add.graphics();
      this.hudCenterBg = this.add.graphics();
      this.hudRightBg = this.add.graphics();
      const styleBase = {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "15px",
        color: "#fff6de"
      };
      this.scoreText = this.add.text(0, 0, "Score: 0", {
        ...styleBase,
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "18px",
        color: "#ffe8a3"
      });
      this.streakText = this.add.text(0, 0, "Streak: 0", styleBase);
      this.waveText = this.add.text(0, 0, "Wave 1 \xB7 1st & 2nd Letters", {
        ...styleBase,
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "17px",
        color: "#fff3cf"
      }).setOrigin(0.5, 0.5);
      this.progressText = this.add.text(0, 0, "0 / 6 Books", {
        ...styleBase,
        fontSize: "13px",
        color: "#e5d4b0"
      }).setOrigin(0.5, 0.5);
      this.livesText = this.add.text(0, 0, "\u2665 \u2665 \u2665", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "18px",
        color: "#ffb48a"
      }).setOrigin(0.5, 0.5);
      this.muteBtnBg = this.add.graphics();
      this.muteBtnText = this.add.text(0, 0, isMuted() ? "\u{1F507}" : "\u{1F50A}", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "18px",
        color: "#fff6de"
      }).setOrigin(0.5, 0.5);
      this.muteBtnZone = this.add.zone(0, 0, 44, 44).setInteractive({ useHandCursor: true });
      this.muteBtnZone.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation();
        unlockAndStartBgm();
        toggleMute();
        this.refreshHud();
      });
      this.hudContainer.add([
        this.hudLeftBg,
        this.hudCenterBg,
        this.hudRightBg,
        this.scoreText,
        this.streakText,
        this.waveText,
        this.progressText,
        this.livesText,
        this.muteBtnBg,
        this.muteBtnText,
        this.muteBtnZone
      ]);
      this.hudContainer.setScrollFactor(0, 0, true);
    }
    createBanners() {
      this.eventBannerContainer = this.add.container(0, 0).setDepth(38).setVisible(false);
      this.eventBannerBg = this.add.graphics();
      this.eventBannerText = this.add.text(0, 0, "", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "17px",
        color: "#fff9e6"
      }).setOrigin(0.5);
      this.eventBannerContainer.add([this.eventBannerBg, this.eventBannerText]);
      this.hintContainer = this.add.container(0, 0).setDepth(39).setVisible(false);
      this.hintBg = this.add.graphics();
      this.hintText = this.add.text(0, 0, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#3f200e",
        align: "center"
      }).setOrigin(0.5);
      this.hintContainer.add([this.hintBg, this.hintText]);
    }
    showEventBanner(msg, colorHex, duration = 2.4) {
      this.eventBannerText.setText(msg);
      const padX = 20;
      const w = Math.max(220, this.eventBannerText.width + padX * 2);
      const h = 34;
      this.eventBannerBg.clear();
      this.eventBannerBg.fillStyle(colorHex, 0.94);
      this.eventBannerBg.fillRoundedRect(-w / 2, -h / 2, w, h, 17);
      this.eventBannerBg.lineStyle(2, 15912830, 0.95);
      this.eventBannerBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 17);
      this.eventBannerContainer.setPosition(this.viewW / 2, this.shelfY - this.shelfH / 2 - 22);
      this.eventBannerContainer.setVisible(true);
      this.bannerRemaining = duration;
    }
    showHint(msg, duration = 3) {
      this.hintText.setText(msg);
      const padX = 18;
      const w = Math.min(this.viewW - 32, Math.max(240, this.hintText.width + padX * 2));
      const h = 36;
      this.hintBg.clear();
      this.hintBg.fillStyle(16643032, 0.96);
      this.hintBg.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
      this.hintBg.lineStyle(2.5, 12745525, 1);
      this.hintBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
      this.hintContainer.setPosition(this.viewW / 2, this.conveyorY + this.conveyorH / 2 + 24);
      this.hintContainer.setVisible(true);
      this.hintRemaining = duration;
    }
    buildWaveBays(wave) {
      for (const bay of this.bays) {
        bay.container.destroy(true);
      }
      this.bays = [];
      if (this.selectedBay >= wave.bays.length) {
        this.selectedBay = 0;
      }
      for (let i = 0; i < wave.bays.length; i++) {
        const def = wave.bays[i];
        const container = this.add.container(0, 0).setDepth(10);
        const bgGfx = this.add.graphics();
        const highlightGfx = this.add.graphics();
        const leftGlow = this.add.circle(0, 0, 22, 16766571, 0.3);
        const rightGlow = this.add.circle(0, 0, 22, 16766571, 0.3);
        const leftBookend = this.add.image(0, 0, "bookend").setOrigin(0.5);
        const rightBookend = this.add.image(0, 0, "bookend").setOrigin(0.5).setFlipX(true);
        const shelfBooksContainer = this.add.container(0, 0);
        const guideText = this.add.text(0, 0, `${def.leftGuide}  \u2013  ${def.rightGuide}`, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "18px",
          color: "#3a1d0b"
        }).setOrigin(0.5);
        const keyBadge = this.add.text(0, 0, `${i + 1}`, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "12px",
          color: "#fff5d8",
          backgroundColor: "#6f411e",
          padding: { x: 6, y: 2 }
        }).setOrigin(0.5);
        const hitZone = this.add.zone(0, 0, 100, 100).setInteractive({ useHandCursor: true });
        const bayIdx = i;
        hitZone.on("pointerover", () => {
          if (this.screen === "playing") {
            this.selectBay(bayIdx, true);
          }
        });
        hitZone.on("pointerdown", () => {
          if (this.screen !== "playing" || this.paused) return;
          unlockAndStartBgm();
          this.placeActiveBookInBay(bayIdx);
        });
        container.add([
          bgGfx,
          highlightGfx,
          shelfBooksContainer,
          leftGlow,
          rightGlow,
          leftBookend,
          rightBookend,
          guideText,
          keyBadge,
          hitZone
        ]);
        this.bays.push({
          index: i,
          def,
          x: 0,
          y: 0,
          w: 240,
          h: 140,
          sortedCount: 0,
          container,
          bgGfx,
          highlightGfx,
          leftBookend,
          rightBookend,
          leftGlow,
          rightGlow,
          guideText,
          keyBadge,
          shelfBooksContainer,
          hitZone
        });
      }
    }
    refillWordBag(wave) {
      const items = [];
      for (let i = 0; i < wave.bays.length; i++) {
        for (const word of wave.bays[i].words) {
          items.push({ word, bayIndex: i });
        }
      }
      for (let i = items.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [items[i], items[j]] = [items[j], items[i]];
      }
      this.wordBag = items;
    }
    spawnBook(startProgress = 0.03) {
      const wave = this.getCurrentWave();
      if (this.wordBag.length === 0) {
        this.refillWordBag(wave);
      }
      const next = this.wordBag.pop();
      const correctBay = findCorrectBayIndex(next.word, wave.bays);
      const coverFrame = (this.nextBookId - 1) % 4;
      const id = this.nextBookId++;
      const compact = this.viewH < 480;
      const bookScale = compact ? 0.34 : 0.44;
      const container = this.add.container(0, this.conveyorY).setDepth(20);
      const glowRing = this.add.graphics().setVisible(false);
      const rw = 205 * bookScale;
      const rh = 250 * bookScale;
      glowRing.lineStyle(4, 16769149, 0.95);
      glowRing.strokeRoundedRect(-rw / 2 - 6, -rh / 2 - 6, rw + 12, rh + 12, 12);
      const bookSprite = this.add.sprite(0, 0, "book_covers", coverFrame).setScale(bookScale);
      const fontSize = compact ? 13 : 16;
      const labelText = this.add.text(2, -10 * bookScale, next.word, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: `${fontSize}px`,
        color: "#2c1507",
        backgroundColor: "#fdf5df",
        padding: { x: 6, y: 3 }
      }).setOrigin(0.5);
      container.add([glowRing, bookSprite, labelText]);
      container.setSize(rw + 18, rh + 18);
      container.setInteractive({ draggable: true, useHandCursor: true });
      const beltSpan = Math.max(200, this.conveyorRight - this.conveyorLeft);
      container.x = this.conveyorLeft + startProgress * beltSpan;
      container.y = this.conveyorY;
      const book = {
        id,
        word: next.word,
        correctBay,
        coverFrame,
        progress: startProgress,
        laneOffset: (Math.random() - 0.5) * (compact ? 6 : 12),
        bobPhase: Math.random() * Math.PI * 2,
        returning: false,
        dragging: false,
        container,
        glowRing,
        bookSprite,
        labelText,
        wordWidth: rw
      };
      container.on("pointerdown", () => {
        if (this.screen !== "playing" || this.paused || book.returning) return;
        unlockAndStartBgm();
        this.activeBookId = book.id;
        this.updateBookHighlights();
        this.updateMagnifyingLens(true);
      });
      container.on("dragstart", () => {
        if (this.screen !== "playing" || this.paused || book.returning) return;
        book.dragging = true;
        this.draggedBook = book;
        this.activeBookId = book.id;
        container.setDepth(30);
        container.setScale(1.08);
        playSlide();
        this.updateMagnifyingLens(true);
      });
      container.on("drag", (_pointer, dragX, dragY) => {
        if (!book.dragging) return;
        container.x = dragX;
        container.y = dragY;
        const hovered = this.findBayAtPoint(dragX, dragY);
        if (hovered !== -1 && hovered !== this.selectedBay) {
          this.selectBay(hovered, true);
        }
      });
      container.on("dragend", () => {
        if (!book.dragging) return;
        book.dragging = false;
        this.draggedBook = null;
        container.setDepth(20);
        container.setScale(1);
        const dropBay = this.findBayAtPoint(container.x, container.y);
        if (dropBay !== -1) {
          this.attemptSort(book, dropBay);
        } else {
          const bx = this.conveyorLeft + book.progress * beltSpan;
          this.tweens.add({
            targets: container,
            x: bx,
            y: this.conveyorY + book.laneOffset,
            duration: 180,
            ease: "Sine.easeOut"
          });
        }
      });
      this.books.push(book);
      if (this.activeBookId === null) {
        this.activeBookId = book.id;
      }
      this.updateBookHighlights();
      this.updateMagnifyingLens(true);
    }
    findBayAtPoint(x, y) {
      for (const bay of this.bays) {
        if (x >= bay.x - bay.w / 2 - 12 && x <= bay.x + bay.w / 2 + 12 && y >= bay.y - bay.h / 2 - 20 && y <= bay.y + bay.h / 2 + 30) {
          return bay.index;
        }
      }
      return -1;
    }
    selectBay(index, withSound) {
      if (index < 0 || index >= this.bays.length) return;
      if (this.selectedBay !== index) {
        this.selectedBay = index;
        if (withSound) playClick();
        this.redrawAllBays();
        this.updateMagnifyingLens(true);
      }
    }
    attemptSort(book, bayIndex) {
      const bay = this.bays[bayIndex];
      if (!bay) return false;
      this.attempts++;
      this.librarianHop = 1;
      if (isWordInBay(book.word, bay.def)) {
        this.handleCorrectSort(book, bay);
        return true;
      } else {
        this.handleWrongSort(book, bay);
        return false;
      }
    }
    handleCorrectSort(book, bay) {
      this.books = this.books.filter((b) => b.id !== book.id);
      if (this.activeBookId === book.id) {
        this.activeBookId = null;
      }
      this.booksSorted++;
      this.waveSorted++;
      this.streak++;
      if (this.streak > this.bestStreak) this.bestStreak = this.streak;
      const breezeBonus = this.breezeRemaining > 0 ? 25 : 0;
      const boostBonus = this.speedBoostRemaining > 0 ? 20 : 0;
      const streakBonus = Math.min(100, (this.streak - 1) * 15);
      const gained = 100 + streakBonus + breezeBonus + boostBonus;
      this.score += gained;
      if (this.score > (this.callbacks?.getHighScore() ?? 0)) {
        this.callbacks?.onHighScore(this.score);
      }
      playCorrect(this.streak);
      if (typeof navigator !== "undefined" && navigator.vibrate) {
        navigator.vibrate(15);
      }
      if (this.streak > 0 && this.streak % 3 === 0) {
        this.magicStacks++;
        this.speedBoostRemaining = 6;
        this.addFloatingMagicStack();
        this.showEventBanner("\u2726 Magic Stack Earned! Speed Boost Active \u2726", 9393432, 2.4);
      }
      const targetX = bay.x + (bay.sortedCount % 5 - 2) * 18;
      const targetY = bay.y - 8;
      book.container.disableInteractive();
      this.tweens.add({
        targets: book.container,
        x: targetX,
        y: targetY,
        scaleX: 0.42,
        scaleY: 0.42,
        alpha: 0.9,
        duration: 240,
        ease: "Back.easeOut",
        onComplete: () => {
          book.container.destroy(true);
          this.addShelvedBookSpine(bay, book.coverFrame);
        }
      });
      this.spawnSparkles(bay.x, bay.y, 12);
      this.spawnFloatingScore(
        bay.x,
        bay.y - 24,
        breezeBonus > 0 ? `+${gained} BREEZE!` : `+${gained}`
      );
      const wave = this.getCurrentWave();
      if (this.waveSorted >= wave.targetBooks) {
        this.advanceWave();
      }
      this.ensureActiveBook();
      this.refreshHud();
      this.updateMagnifyingLens(true);
    }
    handleWrongSort(book, chosenBay) {
      this.streak = 0;
      this.speedBoostRemaining = 0;
      book.returning = true;
      playWrong();
      const wave = this.getCurrentWave();
      const correctBayDef = wave.bays[book.correctBay] ?? wave.bays[0];
      const hint = buildSortingHint(book.word, chosenBay.def, correctBayDef);
      this.showHint(hint.message, 3.2);
      book.progress = Math.max(0.06, book.progress - 0.14);
      const beltSpan = Math.max(200, this.conveyorRight - this.conveyorLeft);
      const returnX = this.conveyorLeft + book.progress * beltSpan;
      const returnY = this.conveyorY + book.laneOffset;
      this.tweens.add({
        targets: chosenBay.container,
        x: chosenBay.x + 6,
        duration: 55,
        yoyo: true,
        repeat: 2,
        onComplete: () => {
          chosenBay.container.x = chosenBay.x;
        }
      });
      this.tweens.add({
        targets: book.container,
        x: returnX,
        y: returnY,
        duration: 320,
        ease: "Back.easeOut",
        onComplete: () => {
          book.returning = false;
          this.updateMagnifyingLens(true);
        }
      });
      this.refreshHud();
    }
    handleOverflow(book) {
      this.books = this.books.filter((b) => b.id !== book.id);
      if (this.activeBookId === book.id) {
        this.activeBookId = null;
      }
      book.container.destroy(true);
      this.lives = Math.max(0, this.lives - 1);
      this.streak = 0;
      this.speedBoostRemaining = 0;
      playWrong();
      this.showHint(`"${book.word}" rolled into the return chute!`, 2.4);
      this.refreshHud();
      if (this.lives <= 0) {
        this.finishRound(false);
      }
    }
    advanceWave() {
      this.waveIndex++;
      this.waveSorted = 0;
      playLevelUp();
      if (!this.endlessMode && this.waveIndex >= WAVES.length) {
        this.finishRound(true);
        return;
      }
      this.clearBooks();
      const nextWave = this.getCurrentWave();
      this.buildWaveBays(nextWave);
      this.refillWordBag(nextWave);
      this.layoutScene(this.viewW, this.viewH);
      this.spawnBook(0.12);
      this.spawnTimer = nextWave.spawnInterval * 0.85;
      this.showEventBanner(
        `Wave ${nextWave.waveNumber}: ${nextWave.title} (${nextWave.skillLabel})`,
        6061134,
        2.8
      );
    }
    finishRound(victory) {
      this.screen = victory ? "victory" : "gameover";
      this.clearBooks();
      this.lensContainer.setVisible(false);
      this.loupeContainer.setVisible(false);
      const accuracy = this.attempts > 0 ? Math.round(this.booksSorted / this.attempts * 100) : 100;
      const highScore = Math.max(this.score, this.callbacks?.getHighScore() ?? 0);
      this.callbacks?.onHighScore(highScore);
      this.callbacks?.onSummary({
        victory,
        score: this.score,
        bestStreak: this.bestStreak,
        booksSorted: this.booksSorted,
        accuracy,
        waveReached: Math.min(this.waveIndex + 1, this.endlessMode ? 99 : WAVES.length),
        highScore
      });
    }
    addShelvedBookSpine(bay, coverFrame) {
      const palette = [9121589, 6061138, 4156797, 13206060];
      const color = palette[coverFrame % palette.length];
      const idx = bay.sortedCount;
      bay.sortedCount++;
      const maxVisible = 7;
      const slot = idx % maxVisible;
      const colOffset = (slot - (maxVisible - 1) / 2) * 14;
      const spine = this.add.rectangle(colOffset, -4, 11, 34, color, 1);
      spine.setStrokeStyle(1.5, 15912830, 0.9);
      bay.shelfBooksContainer.add(spine);
    }
    addFloatingMagicStack() {
      if (this.floatingStacks.length >= 6) return;
      const sprite = this.add.image(this.librarian.x, this.librarianY - 20, "magic_stack").setScale(this.viewH < 480 ? 0.16 : 0.22).setDepth(19);
      this.floatingStacks.push({
        sprite,
        angle: this.floatingStacks.length * 1.1,
        radiusX: 70,
        radiusY: 16
      });
    }
    clearFloatingStacks() {
      for (const fs of this.floatingStacks) {
        fs.sprite.destroy();
      }
      this.floatingStacks = [];
    }
    clearBooks() {
      for (const b of this.books) {
        b.container.destroy(true);
      }
      this.books = [];
      this.activeBookId = null;
      this.draggedBook = null;
    }
    spawnSparkles(x, y, count) {
      for (let i = 0; i < count; i++) {
        const ang = Math.PI * 2 * i / count + Math.random() * 0.4;
        const dist = 28 + Math.random() * 44;
        const star = this.add.circle(x, y, 3 + Math.random() * 3, i % 2 === 0 ? 16770688 : 16777215, 1).setDepth(35);
        this.tweens.add({
          targets: star,
          x: x + Math.cos(ang) * dist,
          y: y + Math.sin(ang) * dist - 14,
          alpha: 0,
          scale: 0.2,
          duration: 420 + Math.random() * 180,
          ease: "Cubic.easeOut",
          onComplete: () => star.destroy()
        });
      }
    }
    spawnFloatingScore(x, y, text) {
      const label = this.add.text(x, y, text, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "20px",
        color: "#fff4b8",
        stroke: "#4e270d",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(36);
      this.tweens.add({
        targets: label,
        y: y - 42,
        alpha: 0,
        duration: 750,
        ease: "Cubic.easeOut",
        onComplete: () => label.destroy()
      });
    }
    /**
     * Animated Magnifying Lens:
     * Whenever the active book ties with the selected bay's guide words on at least
     * the 1st letter (or any time a Wave 2+ tie-breaker book is active), the brass
     * magnifying lens smoothly zooms onto the exact deciding letter column (2nd,
     * 3rd, or 4th letter) and highlights it!
     */
    updateMagnifyingLens(playSfxOnChange) {
      if (this.screen !== "playing") {
        this.lensContainer.setVisible(false);
        this.loupeContainer.setVisible(false);
        return;
      }
      const active = this.getActiveBook();
      const bay = this.bays[this.selectedBay];
      if (!active || !bay) {
        this.lensContainer.setVisible(false);
        this.loupeContainer.setVisible(false);
        return;
      }
      const info = findDecidingInfo(active.word, bay.def);
      const isTie = info.tieLength >= 1;
      this.lensContainer.setVisible(true);
      this.loupeContainer.setVisible(true);
      const targetLensX = bay.x + bay.w * 0.28;
      const targetLensY = bay.y + bay.h * 0.34;
      if (this.lensContainer.x === 0 && this.lensContainer.y === 0) {
        this.lensContainer.setPosition(targetLensX, targetLensY);
      } else {
        this.lensContainer.x += (targetLensX - this.lensContainer.x) * 0.24;
        this.lensContainer.y += (targetLensY - this.lensContainer.y) * 0.24;
      }
      const loupeX = import_phaser.default.Math.Clamp(bay.x, 155, this.viewW - 155);
      const loupeY = (this.shelfY + this.shelfH / 2 + this.conveyorY - this.conveyorH / 2) / 2;
      this.loupeContainer.setPosition(loupeX, loupeY);
      const sig = `${active.word}|${bay.def.leftGuide}|${bay.def.rightGuide}|${info.columnIndex}`;
      if (sig === this.lastLensSignature) return;
      this.lastLensSignature = sig;
      if (playSfxOnChange && isTie) {
        playLens();
      }
      const baseLensScale = (this.viewH < 480 ? 0.22 : 0.3) * (isTie ? 1.12 : 0.94);
      this.lensContainer.setScale(baseLensScale * 0.76);
      this.tweens.add({
        targets: this.lensContainer,
        scaleX: baseLensScale,
        scaleY: baseLensScale,
        duration: 210,
        ease: "Back.easeOut"
      });
      this.rebuildLoupeContent(active.word, info);
    }
    rebuildLoupeContent(word, info) {
      this.loupeLettersContainer.removeAll(true);
      const compact = this.viewH < 480;
      const col = info.columnIndex;
      const ord = ordinalLabel(col).toUpperCase();
      const isTie = info.tieLength >= 1;
      this.loupeTitle.setText(
        isTie ? `MAGNIFIER \xB7 ${ord} LETTER TIE-BREAKER` : `MAGNIFIER \xB7 ${ord} LETTER CHECK`
      );
      this.loupeTitle.setFontSize(compact ? 10 : 12);
      const maxLetters = Math.max(word.length, info.compareGuide.length);
      const cellW = compact ? 18 : 22;
      const totalW = maxLetters * cellW;
      const startX = -totalW / 2 + cellW / 2;
      const rowTopY = compact ? -10 : -12;
      const rowBotY = compact ? 12 : 15;
      const panelW = Math.max(compact ? 210 : 254, totalW + 96);
      const panelH = compact ? 64 : 78;
      this.loupeBg.clear();
      this.loupeBg.fillStyle(3809294, 0.94);
      this.loupeBg.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 14);
      this.loupeBg.lineStyle(2.5, 15912830, 1);
      this.loupeBg.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 14);
      this.loupeTitle.setY(-panelH / 2 + (compact ? 11 : 13));
      const colX = startX + col * cellW + 18;
      const colGfx = this.add.graphics();
      colGfx.fillStyle(16103485, 0.32);
      colGfx.fillRoundedRect(colX - cellW / 2 - 2, rowTopY - 11, cellW + 4, rowBotY - rowTopY + 22, 6);
      colGfx.lineStyle(2, 16770180, 1);
      colGfx.strokeRoundedRect(
        colX - cellW / 2 - 2,
        rowTopY - 11,
        cellW + 4,
        rowBotY - rowTopY + 22,
        6
      );
      this.loupeLettersContainer.add(colGfx);
      const rowTagStyle = {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "10px" : "11px",
        color: "#d9c095"
      };
      const bookTag = this.add.text(startX - 24, rowTopY, "BOOK", rowTagStyle).setOrigin(1, 0.5);
      const guideTag = this.add.text(startX - 24, rowBotY, "GUIDE", rowTagStyle).setOrigin(1, 0.5);
      this.loupeLettersContainer.add([bookTag, guideTag]);
      const rows = [
        { str: word.toUpperCase(), y: rowTopY },
        { str: info.compareGuide.toUpperCase(), y: rowBotY }
      ];
      for (const row of rows) {
        for (let i = 0; i < row.str.length; i++) {
          const isDeciding = i === col;
          const isTied = i < col;
          const ch = this.add.text(startX + i * cellW + 18, row.y, row.str[i], {
            fontFamily: "VarelaRound, sans-serif",
            fontSize: compact ? isDeciding ? "16px" : "13px" : isDeciding ? "19px" : "15px",
            color: isDeciding ? "#ffe87c" : isTied ? "#a7d8a1" : "#f7ead0"
          }).setOrigin(0.5);
          this.loupeLettersContainer.add(ch);
        }
      }
    }
    setupInputs() {
      this.keyDownBound = (ev) => {
        if (this.screen !== "playing" || this.paused) return;
        const key = ev.key;
        if (key === "ArrowLeft" || key === "a" || key === "A") {
          ev.preventDefault();
          unlockAndStartBgm();
          this.selectBay((this.selectedBay - 1 + this.bays.length) % this.bays.length, true);
        } else if (key === "ArrowRight" || key === "d" || key === "D") {
          ev.preventDefault();
          unlockAndStartBgm();
          this.selectBay((this.selectedBay + 1) % this.bays.length, true);
        } else if (key === " " || key === "Enter" || key === "ArrowUp" || key === "w" || key === "W") {
          ev.preventDefault();
          unlockAndStartBgm();
          this.placeActiveBookInBay(this.selectedBay);
        } else if (key >= "1" && key <= "4") {
          const idx = parseInt(key, 10) - 1;
          if (idx < this.bays.length) {
            ev.preventDefault();
            unlockAndStartBgm();
            this.placeActiveBookInBay(idx);
          }
        } else if (key === "m" || key === "M") {
          toggleMute();
          this.refreshHud();
        }
      };
      window.addEventListener("keydown", this.keyDownBound);
    }
    pollGamepad(dt) {
      if (this.gamepadCooldown > 0) {
        this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
      }
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads?.[0];
      if (!pad) return;
      const axisX = pad.axes?.[0] ?? 0;
      const left = axisX < -0.5 || pad.buttons?.[14]?.pressed;
      const right = axisX > 0.5 || pad.buttons?.[15]?.pressed;
      if (this.gamepadCooldown <= 0) {
        if (left) {
          this.selectBay((this.selectedBay - 1 + this.bays.length) % this.bays.length, true);
          this.gamepadCooldown = 0.2;
        } else if (right) {
          this.selectBay((this.selectedBay + 1) % this.bays.length, true);
          this.gamepadCooldown = 0.2;
        }
      }
      const aPressed = Boolean(pad.buttons?.[0]?.pressed);
      if (aPressed && !this.lastGamepadA) {
        this.placeActiveBookInBay(this.selectedBay);
      }
      this.lastGamepadA = aPressed;
    }
    layoutScene(w, h) {
      this.viewW = Math.max(320, w);
      this.viewH = Math.max(240, h);
      const compact = this.viewH < 480;
      if (this.bgImage) {
        this.bgImage.setPosition(this.viewW / 2, this.viewH / 2);
        const scale = Math.max(this.viewW / 2048, this.viewH / 1024);
        this.bgImage.setScale(scale);
      }
      this.sunbeamGfx.clear();
      this.sunbeamGfx.fillStyle(16771494, 0.08);
      this.sunbeamGfx.beginPath();
      this.sunbeamGfx.moveTo(0, 0);
      this.sunbeamGfx.lineTo(this.viewW * 0.34, 0);
      this.sunbeamGfx.lineTo(this.viewW * 0.62, this.viewH);
      this.sunbeamGfx.lineTo(this.viewW * 0.2, this.viewH);
      this.sunbeamGfx.closePath();
      this.sunbeamGfx.fillPath();
      const hudH = compact ? 48 : 60;
      this.shelfH = compact ? Math.max(92, this.viewH * 0.24) : Math.min(150, this.viewH * 0.21);
      this.shelfY = hudH + (compact ? 32 : 52) + this.shelfH / 2;
      this.conveyorH = compact ? 84 : 114;
      this.conveyorY = this.viewH * (compact ? 0.72 : 0.68);
      this.conveyorLeft = Math.max(46, this.viewW * 0.06);
      this.conveyorRight = this.viewW - Math.max(82, this.viewW * 0.09);
      this.librarianY = this.viewH - (compact ? 38 : 66);
      if (this.librarian) {
        this.librarian.setScale(compact ? 0.28 : 0.44);
        this.librarian.y = this.librarianY;
      }
      const bayCount = this.bays.length || 3;
      const marginX = Math.max(18, this.viewW * 0.035);
      const gap = compact ? 10 : 18;
      const totalW = this.viewW - marginX * 2 - gap * (bayCount - 1);
      const bayW = Math.min(340, totalW / bayCount);
      const rowW = bayW * bayCount + gap * (bayCount - 1);
      const startX = (this.viewW - rowW) / 2 + bayW / 2;
      for (let i = 0; i < this.bays.length; i++) {
        const bay = this.bays[i];
        bay.w = bayW;
        bay.h = this.shelfH;
        bay.x = startX + i * (bayW + gap);
        bay.y = this.shelfY;
        bay.container.setPosition(bay.x, bay.y);
        const bookendScale = compact ? 0.19 : 0.26;
        const beOffsetX = bayW / 2 - (compact ? 22 : 30);
        const beY = -6;
        bay.leftBookend.setPosition(-beOffsetX, beY).setScale(bookendScale);
        bay.rightBookend.setPosition(beOffsetX, beY).setScale(bookendScale);
        bay.leftGlow.setPosition(-beOffsetX, beY - 4).setRadius(compact ? 16 : 22);
        bay.rightGlow.setPosition(beOffsetX, beY - 4).setRadius(compact ? 16 : 22);
        const guideFontSize = bayW < 185 ? 12 : bayW < 235 ? 14 : compact ? 14 : 17;
        bay.guideText.setFontSize(guideFontSize).setPosition(0, bay.h / 2 - (compact ? 16 : 22));
        bay.keyBadge.setPosition(-bayW / 2 + 16, -bay.h / 2 + 14);
        bay.hitZone.setSize(bayW, bay.h);
      }
      this.redrawAllBays();
      this.drawConveyorFrame();
      this.drawConveyorRollers();
      this.updateOverflowBell();
      this.layoutHud();
      this.refreshHud();
      const beltSpan = Math.max(200, this.conveyorRight - this.conveyorLeft);
      for (const b of this.books) {
        if (!b.dragging) {
          b.container.x = this.conveyorLeft + b.progress * beltSpan;
          b.container.y = this.conveyorY + b.laneOffset;
        }
      }
    }
    redrawAllBays() {
      const compact = this.viewH < 480;
      for (const bay of this.bays) {
        const isSelected = bay.index === this.selectedBay && this.screen === "playing";
        const w = bay.w;
        const h = bay.h;
        bay.bgGfx.clear();
        bay.bgGfx.fillStyle(5385748, 0.92);
        bay.bgGfx.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
        bay.bgGfx.fillStyle(7750943, 0.85);
        bay.bgGfx.fillRoundedRect(-w / 2 + 6, -h / 2 + 6, w - 12, h - (compact ? 38 : 48), 10);
        const plaqueH = compact ? 26 : 34;
        bay.bgGfx.fillStyle(16642772, 0.97);
        bay.bgGfx.fillRoundedRect(-w / 2 + 8, h / 2 - plaqueH - 5, w - 16, plaqueH, 8);
        bay.bgGfx.lineStyle(2, 13079101, 0.95);
        bay.bgGfx.strokeRoundedRect(-w / 2 + 8, h / 2 - plaqueH - 5, w - 16, plaqueH, 8);
        bay.highlightGfx.clear();
        if (isSelected) {
          bay.highlightGfx.lineStyle(4, 16769149, 1);
          bay.highlightGfx.strokeRoundedRect(-w / 2 - 2, -h / 2 - 2, w + 4, h + 4, 16);
        } else {
          bay.highlightGfx.lineStyle(2.5, 11893818, 0.85);
          bay.highlightGfx.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
        }
      }
    }
    drawConveyorFrame() {
      const x = this.conveyorLeft - 18;
      const y = this.conveyorY - this.conveyorH / 2;
      const w = this.conveyorRight - this.conveyorLeft + 36;
      const h = this.conveyorH;
      this.conveyorGfx.clear();
      this.conveyorGfx.fillStyle(2167046, 0.42);
      this.conveyorGfx.fillRoundedRect(x + 4, y + 8, w, h, 16);
      this.conveyorGfx.fillStyle(5976854, 0.96);
      this.conveyorGfx.fillRoundedRect(x, y, w, h, 14);
      this.conveyorGfx.fillStyle(3809552, 0.96);
      this.conveyorGfx.fillRoundedRect(x + 8, y + 10, w - 16, h - 20, 8);
      this.conveyorGfx.lineStyle(3, 14264652, 0.92);
      this.conveyorGfx.strokeRoundedRect(x, y, w, h, 14);
    }
    drawConveyorRollers() {
      const x0 = this.conveyorLeft - 6;
      const x1 = this.conveyorRight + 6;
      const yTop = this.conveyorY - this.conveyorH / 2 + 12;
      const yBot = this.conveyorY + this.conveyorH / 2 - 12;
      this.rollerGfx.clear();
      this.rollerGfx.lineStyle(2, 7357474, 0.7);
      for (let x = x0 + this.rollerOffset; x < x1; x += 36) {
        this.rollerGfx.beginPath();
        this.rollerGfx.moveTo(x, yTop);
        this.rollerGfx.lineTo(x, yBot);
        this.rollerGfx.strokePath();
      }
      this.rollerGfx.lineStyle(2, 15252835, 0.35);
      for (let x = x0 + this.rollerOffset * 2 % 108; x < x1 - 14; x += 108) {
        this.rollerGfx.beginPath();
        this.rollerGfx.moveTo(x, this.conveyorY - 12);
        this.rollerGfx.lineTo(x + 10, this.conveyorY);
        this.rollerGfx.lineTo(x, this.conveyorY + 12);
        this.rollerGfx.strokePath();
      }
    }
    layoutHud() {
      const compact = this.viewH < 480;
      const padTop = compact ? 8 : 12;
      const leftSafe = compact ? 64 : 16;
      const rightSafe = 16;
      const plateH = compact ? 38 : 48;
      const leftW = compact ? 200 : 250;
      this.hudLeftBg.clear();
      this.hudLeftBg.fillStyle(3809294, 0.88);
      this.hudLeftBg.fillRoundedRect(leftSafe, padTop, leftW, plateH, 12);
      this.hudLeftBg.lineStyle(2, 13935948, 0.9);
      this.hudLeftBg.strokeRoundedRect(leftSafe, padTop, leftW, plateH, 12);
      this.scoreText.setFontSize(compact ? 14 : 18).setPosition(leftSafe + 12, padTop + (compact ? 4 : 6));
      this.streakText.setFontSize(compact ? 12 : 14).setPosition(leftSafe + 12, padTop + (compact ? 20 : 27));
      const centerW = compact ? 240 : 320;
      const centerX = this.viewW / 2;
      this.hudCenterBg.clear();
      this.hudCenterBg.fillStyle(3809294, 0.88);
      this.hudCenterBg.fillRoundedRect(centerX - centerW / 2, padTop, centerW, plateH, 12);
      this.hudCenterBg.lineStyle(2, 13935948, 0.9);
      this.hudCenterBg.strokeRoundedRect(centerX - centerW / 2, padTop, centerW, plateH, 12);
      this.waveText.setFontSize(compact ? 13 : 16).setPosition(centerX, padTop + (compact ? 12 : 16));
      this.progressText.setFontSize(compact ? 11 : 13).setPosition(centerX, padTop + (compact ? 28 : 35));
      const muteSize = 44;
      const muteX = this.viewW - rightSafe - muteSize / 2;
      const muteY = padTop + plateH / 2;
      this.muteBtnBg.clear();
      this.muteBtnBg.fillStyle(4925971, 0.92);
      this.muteBtnBg.fillRoundedRect(muteX - muteSize / 2, muteY - muteSize / 2, muteSize, muteSize, 10);
      this.muteBtnBg.lineStyle(2, 13935948, 0.95);
      this.muteBtnBg.strokeRoundedRect(muteX - muteSize / 2, muteY - muteSize / 2, muteSize, muteSize, 10);
      this.muteBtnText.setPosition(muteX, muteY);
      this.muteBtnZone.setPosition(muteX, muteY).setSize(muteSize, muteSize);
      const livesW = compact ? 88 : 112;
      const livesRight = muteX - muteSize / 2 - 10;
      this.hudRightBg.clear();
      this.hudRightBg.fillStyle(3809294, 0.88);
      this.hudRightBg.fillRoundedRect(livesRight - livesW, padTop, livesW, plateH, 12);
      this.hudRightBg.lineStyle(2, 13935948, 0.9);
      this.hudRightBg.strokeRoundedRect(livesRight - livesW, padTop, livesW, plateH, 12);
      this.livesText.setFontSize(compact ? 15 : 18).setPosition(livesRight - livesW / 2, padTop + plateH / 2);
    }
    refreshHud() {
      const wave = this.getCurrentWave();
      this.scoreText.setText(`Score: ${this.score}`);
      const boostTag = this.speedBoostRemaining > 0 ? " \u26A1BOOST" : "";
      this.streakText.setText(`Streak: ${this.streak}  \u2605${this.magicStacks}${boostTag}`);
      this.waveText.setText(`Wave ${wave.waveNumber} \xB7 ${wave.skillLabel}`);
      this.progressText.setText(`${this.waveSorted} / ${wave.targetBooks} Books Sorted`);
      const hearts = "\u2665 ".repeat(this.lives) + "\u2661 ".repeat(Math.max(0, this.maxLives - this.lives));
      this.livesText.setText(hearts.trim());
      this.muteBtnText.setText(isMuted() ? "\u{1F507}" : "\u{1F50A}");
    }
  };

  // src/main.ts
  var HIGH_SCORE_KEY = "sunlit_shelf_sorter_highscore";
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    preloadAudio().catch(() => {
    });
    let highScore = await loadState(HIGH_SCORE_KEY, 0);
    const controlsHint = document.getElementById("controls-hint");
    if (controlsHint && window.matchMedia?.("(pointer: coarse)").matches) {
      controlsHint.textContent = "Tap a shelf bay or drag a book onto the matching guide words!";
    }
    const titleOverlay = document.getElementById("title-overlay");
    const summaryOverlay = document.getElementById("summary-overlay");
    const btnStart = document.getElementById("btn-start");
    const btnReplay = document.getElementById("btn-replay");
    const btnEndless = document.getElementById("btn-endless");
    const summaryBadge = document.getElementById("summary-badge");
    const summaryTitle = document.getElementById("summary-title");
    const summarySubtitle = document.getElementById("summary-subtitle");
    const statScore = document.getElementById("stat-score");
    const statStreak = document.getElementById("stat-streak");
    const statSorted = document.getElementById("stat-sorted");
    const statAccuracy = document.getElementById("stat-accuracy");
    const scene = new LibraryScene();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#2b1d12",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          scene.setPaused(true);
        });
        canvas.addEventListener("webglcontextrestored", () => {
          scene.setPaused(false);
        });
      }
    });
    const startPlay = (endless = false) => {
      unlockAndStartBgm();
      titleOverlay.classList.add("hidden");
      summaryOverlay.classList.add("hidden");
      scene.startNewGame(endless);
    };
    scene.setCallbacks({
      onReady: () => {
        btnStart.disabled = false;
        btnStart.textContent = "Start Sorting";
      },
      onHighScore: (newScore) => {
        if (newScore > highScore) {
          highScore = newScore;
          saveState(HIGH_SCORE_KEY, highScore).catch(() => {
          });
        }
      },
      getHighScore: () => highScore,
      onSummary: (data) => {
        summaryBadge.textContent = data.victory ? "\u2726 Master Librarian Shift Complete \u2726" : "\u2726 Shift Finished \u2726";
        summaryTitle.textContent = data.victory ? "Splendid Sorting!" : "Return Chute Full!";
        summarySubtitle.textContent = data.victory ? `You mastered alphabetical tie-breakers up to the 4th letter! High Score: ${data.highScore}` : `Reached Wave ${data.waveReached} \xB7 High Score: ${data.highScore}. Ready for another sunlit shift?`;
        statScore.textContent = String(data.score);
        statStreak.textContent = String(data.bestStreak);
        statSorted.textContent = String(data.booksSorted);
        statAccuracy.textContent = `${data.accuracy}%`;
        if (data.victory) {
          btnEndless.classList.remove("hidden");
        } else {
          btnEndless.classList.add("hidden");
        }
        summaryOverlay.classList.remove("hidden");
      }
    });
    btnStart.addEventListener("click", () => startPlay(false));
    btnReplay.addEventListener("click", () => startPlay(false));
    btnEndless.addEventListener("click", () => startPlay(true));
    window.addEventListener("keydown", (ev) => {
      if (!titleOverlay.classList.contains("hidden") && !btnStart.disabled && (ev.key === "Enter" || ev.key === " ")) {
        ev.preventDefault();
        startPlay(false);
      }
    });
    window.game = {
      get state() {
        return scene.getStateSnapshot();
      },
      sim(seconds) {
        scene.sim(seconds);
      },
      pause() {
        scene.setPaused(true);
      },
      resume() {
        scene.setPaused(false);
      },
      startGame(endless = false) {
        startPlay(endless);
      },
      placeInBay(bayIndex) {
        return scene.placeActiveBookInBay(bayIndex);
      }
    };
  }
  bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXBpNVJVUC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NjZW5lcy9MaWJyYXJ5U2NlbmUudHMiLCAiLi4vc3JjL3dvcmRzLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBMaWJyYXJ5U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9MaWJyYXJ5U2NlbmUnO1xuaW1wb3J0IHsgU3VtbWFyeURhdGEgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IHByZWxvYWRBdWRpbywgdW5sb2NrQW5kU3RhcnRCZ20gfSBmcm9tICcuL2F1ZGlvJztcblxuY29uc3QgSElHSF9TQ09SRV9LRVkgPSAnc3VubGl0X3NoZWxmX3NvcnRlcl9oaWdoc2NvcmUnO1xuXG5hc3luYyBmdW5jdGlvbiBib290c3RyYXAoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIFdhaXQgZm9yIGxvY2FsIE9GTCBmb250cyBzbyBjYW52YXMgdGV4dCByZW5kZXJzIHdpdGggU3BlY3RyYWwgJiBWYXJlbGFSb3VuZFxuICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsYmFjayBzYWZlbHkgaWYgZm9udCBBUEkgcmVqZWN0c1xuICAgIH1cbiAgfVxuXG4gIC8vIEtpY2sgb2ZmIGF1ZGlvIHByZWxvYWRpbmcgaW4gYmFja2dyb3VuZFxuICBwcmVsb2FkQXVkaW8oKS5jYXRjaCgoKSA9PiB7fSk7XG5cbiAgbGV0IGhpZ2hTY29yZSA9IGF3YWl0IGxvYWRTdGF0ZTxudW1iZXI+KEhJR0hfU0NPUkVfS0VZLCAwKTtcblxuICAvLyBEZXZpY2UtYXdhcmUgY29udHJvbHMgaGludFxuICBjb25zdCBjb250cm9sc0hpbnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29udHJvbHMtaGludCcpO1xuICBpZiAoY29udHJvbHNIaW50ICYmIHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcykge1xuICAgIGNvbnRyb2xzSGludC50ZXh0Q29udGVudCA9XG4gICAgICAnVGFwIGEgc2hlbGYgYmF5IG9yIGRyYWcgYSBib29rIG9udG8gdGhlIG1hdGNoaW5nIGd1aWRlIHdvcmRzISc7XG4gIH1cblxuICBjb25zdCB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgY29uc3Qgc3VtbWFyeU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1vdmVybGF5JykhO1xuICBjb25zdCBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgY29uc3QgYnRuUmVwbGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXBsYXknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgY29uc3QgYnRuRW5kbGVzcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZW5kbGVzcycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIGNvbnN0IHN1bW1hcnlCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdW1tYXJ5LWJhZGdlJykhO1xuICBjb25zdCBzdW1tYXJ5VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS10aXRsZScpITtcbiAgY29uc3Qgc3VtbWFyeVN1YnRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktc3VidGl0bGUnKSE7XG4gIGNvbnN0IHN0YXRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGF0LXNjb3JlJykhO1xuICBjb25zdCBzdGF0U3RyZWFrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtc3RyZWFrJykhO1xuICBjb25zdCBzdGF0U29ydGVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXQtc29ydGVkJykhO1xuICBjb25zdCBzdGF0QWNjdXJhY3kgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhdC1hY2N1cmFjeScpITtcblxuICBjb25zdCBzY2VuZSA9IG5ldyBMaWJyYXJ5U2NlbmUoKTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLXJvb3QnLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMmIxZDEyJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHNjZW5lLnNldFBhdXNlZCh0cnVlKTtcbiAgICAgIH0pO1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dHJlc3RvcmVkJywgKCkgPT4ge1xuICAgICAgICBzY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICBjb25zdCBzdGFydFBsYXkgPSAoZW5kbGVzcyA9IGZhbHNlKTogdm9pZCA9PiB7XG4gICAgdW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgc3VtbWFyeU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgc2NlbmUuc3RhcnROZXdHYW1lKGVuZGxlc3MpO1xuICB9O1xuXG4gIHNjZW5lLnNldENhbGxiYWNrcyh7XG4gICAgb25SZWFkeTogKCkgPT4ge1xuICAgICAgYnRuU3RhcnQuZGlzYWJsZWQgPSBmYWxzZTtcbiAgICAgIGJ0blN0YXJ0LnRleHRDb250ZW50ID0gJ1N0YXJ0IFNvcnRpbmcnO1xuICAgIH0sXG4gICAgb25IaWdoU2NvcmU6IChuZXdTY29yZTogbnVtYmVyKSA9PiB7XG4gICAgICBpZiAobmV3U2NvcmUgPiBoaWdoU2NvcmUpIHtcbiAgICAgICAgaGlnaFNjb3JlID0gbmV3U2NvcmU7XG4gICAgICAgIHNhdmVTdGF0ZShISUdIX1NDT1JFX0tFWSwgaGlnaFNjb3JlKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfSxcbiAgICBnZXRIaWdoU2NvcmU6ICgpID0+IGhpZ2hTY29yZSxcbiAgICBvblN1bW1hcnk6IChkYXRhOiBTdW1tYXJ5RGF0YSkgPT4ge1xuICAgICAgc3VtbWFyeUJhZGdlLnRleHRDb250ZW50ID0gZGF0YS52aWN0b3J5XG4gICAgICAgID8gJ1x1MjcyNiBNYXN0ZXIgTGlicmFyaWFuIFNoaWZ0IENvbXBsZXRlIFx1MjcyNidcbiAgICAgICAgOiAnXHUyNzI2IFNoaWZ0IEZpbmlzaGVkIFx1MjcyNic7XG4gICAgICBzdW1tYXJ5VGl0bGUudGV4dENvbnRlbnQgPSBkYXRhLnZpY3RvcnkgPyAnU3BsZW5kaWQgU29ydGluZyEnIDogJ1JldHVybiBDaHV0ZSBGdWxsISc7XG4gICAgICBzdW1tYXJ5U3VidGl0bGUudGV4dENvbnRlbnQgPSBkYXRhLnZpY3RvcnlcbiAgICAgICAgPyBgWW91IG1hc3RlcmVkIGFscGhhYmV0aWNhbCB0aWUtYnJlYWtlcnMgdXAgdG8gdGhlIDR0aCBsZXR0ZXIhIEhpZ2ggU2NvcmU6ICR7ZGF0YS5oaWdoU2NvcmV9YFxuICAgICAgICA6IGBSZWFjaGVkIFdhdmUgJHtkYXRhLndhdmVSZWFjaGVkfSBcdTAwQjcgSGlnaCBTY29yZTogJHtkYXRhLmhpZ2hTY29yZX0uIFJlYWR5IGZvciBhbm90aGVyIHN1bmxpdCBzaGlmdD9gO1xuICAgICAgc3RhdFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKGRhdGEuc2NvcmUpO1xuICAgICAgc3RhdFN0cmVhay50ZXh0Q29udGVudCA9IFN0cmluZyhkYXRhLmJlc3RTdHJlYWspO1xuICAgICAgc3RhdFNvcnRlZC50ZXh0Q29udGVudCA9IFN0cmluZyhkYXRhLmJvb2tzU29ydGVkKTtcbiAgICAgIHN0YXRBY2N1cmFjeS50ZXh0Q29udGVudCA9IGAke2RhdGEuYWNjdXJhY3l9JWA7XG5cbiAgICAgIGlmIChkYXRhLnZpY3RvcnkpIHtcbiAgICAgICAgYnRuRW5kbGVzcy5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGJ0bkVuZGxlc3MuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB9XG4gICAgICBzdW1tYXJ5T3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9LFxuICB9KTtcblxuICBidG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHN0YXJ0UGxheShmYWxzZSkpO1xuICBidG5SZXBsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBzdGFydFBsYXkoZmFsc2UpKTtcbiAgYnRuRW5kbGVzcy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHN0YXJ0UGxheSh0cnVlKSk7XG5cbiAgLy8gQWxsb3cgRW50ZXIvU3BhY2Ugb24gdGl0bGUgc2NyZWVuIG9uY2UgcmVhZHlcbiAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZXYpID0+IHtcbiAgICBpZiAoXG4gICAgICAhdGl0bGVPdmVybGF5LmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykgJiZcbiAgICAgICFidG5TdGFydC5kaXNhYmxlZCAmJlxuICAgICAgKGV2LmtleSA9PT0gJ0VudGVyJyB8fCBldi5rZXkgPT09ICcgJylcbiAgICApIHtcbiAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBzdGFydFBsYXkoZmFsc2UpO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBhdXRvbWF0ZWQgcGxheXRlc3RpbmdcbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIHNjZW5lLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIHNjZW5lLnNpbShzZWNvbmRzKTtcbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgc2NlbmUuc2V0UGF1c2VkKHRydWUpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgc2NlbmUuc2V0UGF1c2VkKGZhbHNlKTtcbiAgICB9LFxuICAgIHN0YXJ0R2FtZShlbmRsZXNzID0gZmFsc2UpIHtcbiAgICAgIHN0YXJ0UGxheShlbmRsZXNzKTtcbiAgICB9LFxuICAgIHBsYWNlSW5CYXkoYmF5SW5kZXg6IG51bWJlcikge1xuICAgICAgcmV0dXJuIHNjZW5lLnBsYWNlQWN0aXZlQm9va0luQmF5KGJheUluZGV4KTtcbiAgICB9LFxuICB9O1xufVxuXG5ib290c3RyYXAoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQge1xuICBEZWNpZGluZ0luZm8sXG4gIEdhbWVTY3JlZW4sXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBTaGVsZkJheURlZixcbiAgU3VtbWFyeURhdGEsXG4gIFdhdmVEZWYsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7XG4gIFdBVkVTLFxuICBidWlsZFNvcnRpbmdIaW50LFxuICBmaW5kQ29ycmVjdEJheUluZGV4LFxuICBmaW5kRGVjaWRpbmdJbmZvLFxuICBpc1dvcmRJbkJheSxcbiAgb3JkaW5hbExhYmVsLFxufSBmcm9tICcuLi93b3Jkcyc7XG5pbXBvcnQge1xuICBpc011dGVkLFxuICBwbGF5QnJlZXplLFxuICBwbGF5Q2xpY2ssXG4gIHBsYXlDb3JyZWN0LFxuICBwbGF5TGVucyxcbiAgcGxheUxldmVsVXAsXG4gIHBsYXlTbGlkZSxcbiAgcGxheVdyb25nLFxuICB0b2dnbGVNdXRlLFxuICB1bmxvY2tBbmRTdGFydEJnbSxcbn0gZnJvbSAnLi4vYXVkaW8nO1xuXG5pbnRlcmZhY2UgQ29udmV5b3JCb29rIHtcbiAgaWQ6IG51bWJlcjtcbiAgd29yZDogc3RyaW5nO1xuICBjb3JyZWN0QmF5OiBudW1iZXI7XG4gIGNvdmVyRnJhbWU6IG51bWJlcjtcbiAgcHJvZ3Jlc3M6IG51bWJlcjsgLy8gMCAobGVmdCkgLT4gMSAob3ZlcmZsb3cgcmlnaHQpXG4gIGxhbmVPZmZzZXQ6IG51bWJlcjtcbiAgYm9iUGhhc2U6IG51bWJlcjtcbiAgcmV0dXJuaW5nOiBib29sZWFuO1xuICBkcmFnZ2luZzogYm9vbGVhbjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBnbG93UmluZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBib29rU3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBsYWJlbFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB3b3JkV2lkdGg6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFNoZWxmQmF5VmlzdWFsIHtcbiAgaW5kZXg6IG51bWJlcjtcbiAgZGVmOiBTaGVsZkJheURlZjtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xuICBzb3J0ZWRDb3VudDogbnVtYmVyO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGJnR2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGhpZ2hsaWdodEdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBsZWZ0Qm9va2VuZDogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICByaWdodEJvb2tlbmQ6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgbGVmdEdsb3c6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIHJpZ2h0R2xvdzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgZ3VpZGVUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAga2V5QmFkZ2U6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBzaGVsZkJvb2tzQ29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBoaXRab25lOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbn1cblxuaW50ZXJmYWNlIER1c3RNb3RlIHtcbiAgZ2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBiYXNlQWxwaGE6IG51bWJlcjtcbiAgcGhhc2U6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFdpbmRTdHJlYWsge1xuICBnZng6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHNwZWVkOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBGbG9hdGluZ01hZ2ljU3RhY2sge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgYW5nbGU6IG51bWJlcjtcbiAgcmFkaXVzWDogbnVtYmVyO1xuICByYWRpdXNZOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2NlbmVDYWxsYmFja3Mge1xuICBvblJlYWR5OiAoKSA9PiB2b2lkO1xuICBvblN1bW1hcnk6IChkYXRhOiBTdW1tYXJ5RGF0YSkgPT4gdm9pZDtcbiAgb25IaWdoU2NvcmU6IChzY29yZTogbnVtYmVyKSA9PiB2b2lkO1xuICBnZXRIaWdoU2NvcmU6ICgpID0+IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIExpYnJhcnlTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgY2FsbGJhY2tzITogU2NlbmVDYWxsYmFja3M7XG5cbiAgLy8gR2FtZSBzdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgZW5kbGVzc01vZGUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBiZXN0U3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBib29rc1NvcnRlZCA9IDA7XG4gIHByaXZhdGUgYXR0ZW1wdHMgPSAwO1xuICBwcml2YXRlIHdhdmVJbmRleCA9IDA7XG4gIHByaXZhdGUgd2F2ZVNvcnRlZCA9IDA7XG4gIHByaXZhdGUgbGl2ZXMgPSAzO1xuICBwcml2YXRlIHJlYWRvbmx5IG1heExpdmVzID0gMztcbiAgcHJpdmF0ZSBzZWxlY3RlZEJheSA9IDA7XG4gIHByaXZhdGUgbWFnaWNTdGFja3MgPSAwO1xuXG4gIC8vIFRpbWVycyAmIHNpbXVsYXRpb25cbiAgcHJpdmF0ZSBzaW1UaW1lID0gMDtcbiAgcHJpdmF0ZSBzcGF3blRpbWVyID0gMDtcbiAgcHJpdmF0ZSBuZXh0Qm9va0lkID0gMTtcbiAgcHJpdmF0ZSB3b3JkQmFnOiBBcnJheTx7IHdvcmQ6IHN0cmluZzsgYmF5SW5kZXg6IG51bWJlciB9PiA9IFtdO1xuICBwcml2YXRlIGJyZWV6ZVRpbWVyID0gOTtcbiAgcHJpdmF0ZSBicmVlemVSZW1haW5pbmcgPSAwO1xuICBwcml2YXRlIHNwZWVkQm9vc3RSZW1haW5pbmcgPSAwO1xuICBwcml2YXRlIGhpbnRSZW1haW5pbmcgPSAwO1xuICBwcml2YXRlIGJhbm5lclJlbWFpbmluZyA9IDA7XG4gIHByaXZhdGUgZ2FtZXBhZENvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBsYXN0R2FtZXBhZEEgPSBmYWxzZTtcblxuICAvLyBMYXlvdXQgZ2VvbWV0cnlcbiAgcHJpdmF0ZSB2aWV3VyA9IDEyODA7XG4gIHByaXZhdGUgdmlld0ggPSA3MjA7XG4gIHByaXZhdGUgY29udmV5b3JZID0gNDcwO1xuICBwcml2YXRlIGNvbnZleW9yTGVmdCA9IDgwO1xuICBwcml2YXRlIGNvbnZleW9yUmlnaHQgPSAxMTQwO1xuICBwcml2YXRlIGNvbnZleW9ySCA9IDEwNDtcbiAgcHJpdmF0ZSBzaGVsZlkgPSAyMzU7XG4gIHByaXZhdGUgc2hlbGZIID0gMTUyO1xuICBwcml2YXRlIGxpYnJhcmlhblkgPSA2MzU7XG5cbiAgLy8gVmlzdWFsIGxheWVyc1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc3VuYmVhbUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkdXN0TW90ZXM6IER1c3RNb3RlW10gPSBbXTtcbiAgcHJpdmF0ZSB3aW5kU3RyZWFrczogV2luZFN0cmVha1tdID0gW107XG4gIHByaXZhdGUgY29udmV5b3JHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcm9sbGVyR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHJvbGxlck9mZnNldCA9IDA7XG4gIHByaXZhdGUgb3ZlcmZsb3dCZWxsR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG92ZXJmbG93TGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIGJheXM6IFNoZWxmQmF5VmlzdWFsW10gPSBbXTtcbiAgcHJpdmF0ZSBib29rczogQ29udmV5b3JCb29rW10gPSBbXTtcbiAgcHJpdmF0ZSBhY3RpdmVCb29rSWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdnZWRCb29rOiBDb252ZXlvckJvb2sgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIGxpYnJhcmlhbiE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBsaWJyYXJpYW5UYXJnZXRYID0gNjQwO1xuICBwcml2YXRlIGxpYnJhcmlhbkhvcCA9IDA7XG4gIHByaXZhdGUgZmxvYXRpbmdTdGFja3M6IEZsb2F0aW5nTWFnaWNTdGFja1tdID0gW107XG5cbiAgLy8gTWFnbmlmeWluZyBsZW5zICYgZGVjaWRpbmctbGV0dGVyIGxvdXBlXG4gIHByaXZhdGUgbGVuc0NvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbGVuc1Nwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBsb3VwZUNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbG91cGVCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBsb3VwZVRpdGxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbG91cGVMZXR0ZXJzQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBsYXN0TGVuc1NpZ25hdHVyZSA9ICcnO1xuXG4gIC8vIEhVRFxuICBwcml2YXRlIGh1ZENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgaHVkTGVmdEJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGh1ZENlbnRlckJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGh1ZFJpZ2h0QmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc2NvcmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3RyZWFrVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHdhdmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcHJvZ3Jlc3NUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbGl2ZXNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbXV0ZUJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG11dGVCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbXV0ZUJ0blpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcblxuICAvLyBDb250ZXh0dWFsIGJhbm5lcnNcbiAgcHJpdmF0ZSBldmVudEJhbm5lckNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZXZlbnRCYW5uZXJCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBldmVudEJhbm5lclRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIGhpbnRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGhpbnRCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBoaW50VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIFJlc2l6ZSAmIGlucHV0IGJpbmRpbmdzXG4gIHByaXZhdGUgb25SZXNpemVCb3VuZD86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcbiAgcHJpdmF0ZSBrZXlEb3duQm91bmQ/OiAoZXY6IEtleWJvYXJkRXZlbnQpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ0xpYnJhcnlTY2VuZScpO1xuICB9XG5cbiAgcHVibGljIHNldENhbGxiYWNrcyhjYWxsYmFja3M6IFNjZW5lQ2FsbGJhY2tzKTogdm9pZCB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbGlicmFyeV9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvbGlicmFyeV9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xpYnJhcmlhbicsICdhc3NldHMvc3ByaXRlcy9saWJyYXJpYW4ucG5nJyk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdib29rX2NvdmVycycsICdhc3NldHMvc3ByaXRlcy9ib29rX2NvdmVyc180eDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogMjU2LFxuICAgICAgZnJhbWVIZWlnaHQ6IDI1NixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Jvb2tlbmQnLCAnYXNzZXRzL3Nwcml0ZXMvYm9va2VuZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21hZ25pZnlpbmdfbGVucycsICdhc3NldHMvc3ByaXRlcy9tYWduaWZ5aW5nX2xlbnMucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdtYWdpY19zdGFjaycsICdhc3NldHMvc3ByaXRlcy9tYWdpY19zdGFjay5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItcnVuIHN0YXRlIGNsZWFubHlcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5iZXN0U3RyZWFrID0gMDtcbiAgICB0aGlzLmJvb2tzU29ydGVkID0gMDtcbiAgICB0aGlzLmF0dGVtcHRzID0gMDtcbiAgICB0aGlzLndhdmVJbmRleCA9IDA7XG4gICAgdGhpcy53YXZlU29ydGVkID0gMDtcbiAgICB0aGlzLmxpdmVzID0gdGhpcy5tYXhMaXZlcztcbiAgICB0aGlzLnNlbGVjdGVkQmF5ID0gMDtcbiAgICB0aGlzLm1hZ2ljU3RhY2tzID0gMDtcbiAgICB0aGlzLnNpbVRpbWUgPSAwO1xuICAgIHRoaXMuc3Bhd25UaW1lciA9IDAuNjtcbiAgICB0aGlzLmJyZWV6ZVRpbWVyID0gODtcbiAgICB0aGlzLmJyZWV6ZVJlbWFpbmluZyA9IDA7XG4gICAgdGhpcy5zcGVlZEJvb3N0UmVtYWluaW5nID0gMDtcbiAgICB0aGlzLmhpbnRSZW1haW5pbmcgPSAwO1xuICAgIHRoaXMuYmFubmVyUmVtYWluaW5nID0gMDtcbiAgICB0aGlzLmJvb2tzID0gW107XG4gICAgdGhpcy5iYXlzID0gW107XG4gICAgdGhpcy5kdXN0TW90ZXMgPSBbXTtcbiAgICB0aGlzLndpbmRTdHJlYWtzID0gW107XG4gICAgdGhpcy5mbG9hdGluZ1N0YWNrcyA9IFtdO1xuICAgIHRoaXMuYWN0aXZlQm9va0lkID0gbnVsbDtcbiAgICB0aGlzLmRyYWdnZWRCb29rID0gbnVsbDtcbiAgICB0aGlzLmxhc3RMZW5zU2lnbmF0dXJlID0gJyc7XG5cbiAgICB0aGlzLnZpZXdXID0gdGhpcy5zY2FsZS53aWR0aCB8fCAxMjgwO1xuICAgIHRoaXMudmlld0ggPSB0aGlzLnNjYWxlLmhlaWdodCB8fCA3MjA7XG5cbiAgICAvLyAxLiBCYWNrZ3JvdW5kICsgc3VubGl0IG1vdGVzXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UodGhpcy52aWV3VyAvIDIsIHRoaXMudmlld0ggLyAyLCAnbGlicmFyeV9iZycpLnNldERlcHRoKDApO1xuICAgIHRoaXMuc3VuYmVhbUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMSk7XG4gICAgdGhpcy5jcmVhdGVEdXN0TW90ZXMoKTtcbiAgICB0aGlzLmNyZWF0ZVdpbmRTdHJlYWtzKCk7XG5cbiAgICAvLyAyLiBDb252ZXlvciBncmFwaGljc1xuICAgIHRoaXMuY29udmV5b3JHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDQpO1xuICAgIHRoaXMucm9sbGVyR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg1KTtcbiAgICB0aGlzLm92ZXJmbG93QmVsbEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5vdmVyZmxvd0xhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdSRVRVUk5cXG5DSFVURScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmNlNmI0JyxcbiAgICAgICAgc3Ryb2tlOiAnIzNjMWUwYycsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDcpO1xuXG4gICAgLy8gMy4gSnVuaW9yIEhlYWQtTGlicmFyaWFuXG4gICAgdGhpcy5saWJyYXJpYW4gPSB0aGlzLmFkZC5pbWFnZSh0aGlzLnZpZXdXIC8gMiwgdGhpcy5saWJyYXJpYW5ZLCAnbGlicmFyaWFuJykuc2V0RGVwdGgoMTgpO1xuXG4gICAgLy8gNC4gTWFnbmlmeWluZyBMZW5zICYgRGVjaWRpbmctTGV0dGVyIExvdXBlXG4gICAgdGhpcy5sZW5zQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDMyKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmxlbnNTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnbWFnbmlmeWluZ19sZW5zJykuc2V0T3JpZ2luKDAuMzIsIDAuMzIpO1xuICAgIHRoaXMubGVuc0NvbnRhaW5lci5hZGQodGhpcy5sZW5zU3ByaXRlKTtcblxuICAgIHRoaXMubG91cGVDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMzMpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMubG91cGVCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5sb3VwZVRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0zNCwgJzJORCBMRVRURVInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZTY5YScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMubG91cGVMZXR0ZXJzQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDQpO1xuICAgIHRoaXMubG91cGVDb250YWluZXIuYWRkKFt0aGlzLmxvdXBlQmcsIHRoaXMubG91cGVUaXRsZSwgdGhpcy5sb3VwZUxldHRlcnNDb250YWluZXJdKTtcblxuICAgIC8vIDUuIEhVRCAmIENvbnRleHR1YWwgQmFubmVyc1xuICAgIHRoaXMuY3JlYXRlSHVkKCk7XG4gICAgdGhpcy5jcmVhdGVCYW5uZXJzKCk7XG5cbiAgICAvLyA2LiBCdWlsZCBpbml0aWFsIFdhdmUgMSBzaGVsdmVzIHNvIHRoZSBsaXZlIHdvcmxkIGxvb2tzIHJpY2ggYmVoaW5kIFRpdGxlIG92ZXJsYXlcbiAgICB0aGlzLmJ1aWxkV2F2ZUJheXModGhpcy5nZXRDdXJyZW50V2F2ZSgpKTtcbiAgICB0aGlzLmxheW91dFNjZW5lKHRoaXMudmlld1csIHRoaXMudmlld0gpO1xuXG4gICAgLy8gNy4gUG9pbnRlciBkcmFnLWRyb3AgJiBrZXlib2FyZCBiaW5kaW5nc1xuICAgIHRoaXMuc2V0dXBJbnB1dHMoKTtcblxuICAgIC8vIDguIFJlc3BvbnNpdmUgcmVzaXplIGxpc3RlbmVyIHdpdGggY2xlYW51cFxuICAgIHRoaXMub25SZXNpemVCb3VuZCA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXRTY2VuZShnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLm9uUmVzaXplQm91bmQpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG4gICAgICAgIHRoaXMub25SZXNpemVCb3VuZCA9IHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmtleURvd25Cb3VuZCkge1xuICAgICAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHRoaXMua2V5RG93bkJvdW5kKTtcbiAgICAgICAgdGhpcy5rZXlEb3duQm91bmQgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmNhbGxiYWNrcz8ub25SZWFkeSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDdXJyZW50V2F2ZSgpOiBXYXZlRGVmIHtcbiAgICBjb25zdCBpZHggPSB0aGlzLndhdmVJbmRleCAlIFdBVkVTLmxlbmd0aDtcbiAgICBjb25zdCBiYXNlID0gV0FWRVNbaWR4XTtcbiAgICBpZiAodGhpcy53YXZlSW5kZXggPCBXQVZFUy5sZW5ndGgpIHJldHVybiBiYXNlO1xuICAgIC8vIEVuZGxlc3MgbW9kZSBlc2NhbGF0aW9uXG4gICAgY29uc3QgbG9vcCA9IE1hdGguZmxvb3IodGhpcy53YXZlSW5kZXggLyBXQVZFUy5sZW5ndGgpO1xuICAgIHJldHVybiB7XG4gICAgICAuLi5iYXNlLFxuICAgICAgd2F2ZU51bWJlcjogdGhpcy53YXZlSW5kZXggKyAxLFxuICAgICAgdGl0bGU6IGAke2Jhc2UudGl0bGV9ICske2xvb3B9YCxcbiAgICAgIGJhc2VTcGVlZDogTWF0aC5taW4oMC4xMTUsIGJhc2UuYmFzZVNwZWVkICsgbG9vcCAqIDAuMDEyKSxcbiAgICAgIHNwYXduSW50ZXJ2YWw6IE1hdGgubWF4KDIuMywgYmFzZS5zcGF3bkludGVydmFsIC0gbG9vcCAqIDAuMzUpLFxuICAgICAgYnJlZXplRW5hYmxlZDogdHJ1ZSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV3R2FtZShlbmRsZXNzID0gZmFsc2UpOiB2b2lkIHtcbiAgICB1bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHBsYXlDbGljaygpO1xuXG4gICAgdGhpcy5lbmRsZXNzTW9kZSA9IGVuZGxlc3M7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5iZXN0U3RyZWFrID0gMDtcbiAgICB0aGlzLmJvb2tzU29ydGVkID0gMDtcbiAgICB0aGlzLmF0dGVtcHRzID0gMDtcbiAgICB0aGlzLndhdmVJbmRleCA9IDA7XG4gICAgdGhpcy53YXZlU29ydGVkID0gMDtcbiAgICB0aGlzLmxpdmVzID0gdGhpcy5tYXhMaXZlcztcbiAgICB0aGlzLnNlbGVjdGVkQmF5ID0gMDtcbiAgICB0aGlzLm1hZ2ljU3RhY2tzID0gMDtcbiAgICB0aGlzLmJyZWV6ZVJlbWFpbmluZyA9IDA7XG4gICAgdGhpcy5icmVlemVUaW1lciA9IDguNTtcbiAgICB0aGlzLnNwZWVkQm9vc3RSZW1haW5pbmcgPSAwO1xuICAgIHRoaXMuaGludFJlbWFpbmluZyA9IDA7XG4gICAgdGhpcy5iYW5uZXJSZW1haW5pbmcgPSAwO1xuICAgIHRoaXMubGFzdExlbnNTaWduYXR1cmUgPSAnJztcblxuICAgIHRoaXMuY2xlYXJCb29rcygpO1xuICAgIHRoaXMuY2xlYXJGbG9hdGluZ1N0YWNrcygpO1xuXG4gICAgY29uc3Qgd2F2ZSA9IHRoaXMuZ2V0Q3VycmVudFdhdmUoKTtcbiAgICB0aGlzLmJ1aWxkV2F2ZUJheXMod2F2ZSk7XG4gICAgdGhpcy5yZWZpbGxXb3JkQmFnKHdhdmUpO1xuICAgIHRoaXMubGF5b3V0U2NlbmUodGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG5cbiAgICAvLyBTcGF3biBmaXJzdCBib29rIGltbWVkaWF0ZWx5IHNvIGdhbWVwbGF5IHN0YXJ0cyBicmlza2x5XG4gICAgdGhpcy5zcGF3bkJvb2soMC4xNCk7XG4gICAgdGhpcy5zcGF3blRpbWVyID0gd2F2ZS5zcGF3bkludGVydmFsICogMC43MjtcbiAgICB0aGlzLnNob3dFdmVudEJhbm5lcihgV2F2ZSAxOiAke3dhdmUudGl0bGV9ICgke3dhdmUuc2tpbGxMYWJlbH0pYCwgMHg1YzdjNGUsIDIuNCk7XG4gICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gICAgdGhpcy51cGRhdGVNYWduaWZ5aW5nTGVucyh0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gcDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCB3YXZlID0gdGhpcy5nZXRDdXJyZW50V2F2ZSgpO1xuICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuZ2V0QWN0aXZlQm9vaygpO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgYmVzdFN0cmVhazogdGhpcy5iZXN0U3RyZWFrLFxuICAgICAgd2F2ZTogd2F2ZS53YXZlTnVtYmVyLFxuICAgICAgYm9va3NTb3J0ZWQ6IHRoaXMuYm9va3NTb3J0ZWQsXG4gICAgICB3YXZlU29ydGVkOiB0aGlzLndhdmVTb3J0ZWQsXG4gICAgICB3YXZlVGFyZ2V0OiB3YXZlLnRhcmdldEJvb2tzLFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICBtYXhMaXZlczogdGhpcy5tYXhMaXZlcyxcbiAgICAgIHNlbGVjdGVkQmF5OiB0aGlzLnNlbGVjdGVkQmF5LFxuICAgICAgYWN0aXZlV29yZDogYWN0aXZlID8gYWN0aXZlLndvcmQgOiBudWxsLFxuICAgICAgYWN0aXZlQ29ycmVjdEJheTogYWN0aXZlID8gYWN0aXZlLmNvcnJlY3RCYXkgOiAtMSxcbiAgICAgIGJyZWV6ZUFjdGl2ZTogdGhpcy5icmVlemVSZW1haW5pbmcgPiAwLFxuICAgICAgc3BlZWRCb29zdEFjdGl2ZTogdGhpcy5zcGVlZEJvb3N0UmVtYWluaW5nID4gMCxcbiAgICAgIG1hZ2ljU3RhY2tzOiB0aGlzLm1hZ2ljU3RhY2tzLFxuICAgICAgbXV0ZWQ6IGlzTXV0ZWQoKSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBNYXRoLnJvdW5kKHRoaXMubGlicmFyaWFuID8gdGhpcy5saWJyYXJpYW4ueCA6IHRoaXMudmlld1cgLyAyKSxcbiAgICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLmxpYnJhcmlhbiA/IHRoaXMubGlicmFyaWFuLnkgOiB0aGlzLmxpYnJhcmlhblkpLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IDEgLyA2MDtcbiAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAvIGR0KSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxhY2VBY3RpdmVCb29rSW5CYXkoYmF5SW5kZXg6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKGJheUluZGV4IDwgMCB8fCBiYXlJbmRleCA+PSB0aGlzLmJheXMubGVuZ3RoKSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5zZWxlY3RCYXkoYmF5SW5kZXgsIGZhbHNlKTtcbiAgICBjb25zdCBhY3RpdmUgPSB0aGlzLmdldEFjdGl2ZUJvb2soKTtcbiAgICBpZiAoIWFjdGl2ZSB8fCBhY3RpdmUucmV0dXJuaW5nKSByZXR1cm4gZmFsc2U7XG4gICAgcmV0dXJuIHRoaXMuYXR0ZW1wdFNvcnQoYWN0aXZlLCBiYXlJbmRleCk7XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc2ltVGltZSArPSBkdDtcblxuICAgIC8vIEFuaW1hdGUgc3VubGl0IGR1c3QgbW90ZXMgb24gYWxsIHNjcmVlbnNcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5kdXN0TW90ZXMpIHtcbiAgICAgIGNvbnN0IGd1c3RNdWx0ID0gdGhpcy5icmVlemVSZW1haW5pbmcgPiAwID8gNC4yIDogMTtcbiAgICAgIG0uZ2Z4LnggKz0gbS52eCAqIGd1c3RNdWx0ICogZHQ7XG4gICAgICBtLmdmeC55ICs9IChtLnZ5ICsgTWF0aC5zaW4odGhpcy5zaW1UaW1lICogMS40ICsgbS5waGFzZSkgKiA0KSAqIGR0O1xuICAgICAgbS5nZnguYWxwaGEgPSBtLmJhc2VBbHBoYSAqICgwLjY1ICsgMC4zNSAqIE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDIgKyBtLnBoYXNlKSk7XG4gICAgICBpZiAobS5nZngueCA+IHRoaXMudmlld1cgKyAxMikgbS5nZngueCA9IC0xMjtcbiAgICAgIGlmIChtLmdmeC55ID4gdGhpcy52aWV3SCArIDEyKSBtLmdmeC55ID0gLTEyO1xuICAgICAgaWYgKG0uZ2Z4LnkgPCAtMTIpIG0uZ2Z4LnkgPSB0aGlzLnZpZXdIICsgMTI7XG4gICAgfVxuXG4gICAgLy8gV2luZCBzdHJlYWtzIGR1cmluZyBicmVlenkgZ3VzdHNcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy53aW5kU3RyZWFrcykge1xuICAgICAgaWYgKHRoaXMuYnJlZXplUmVtYWluaW5nID4gMCkge1xuICAgICAgICBzLmdmeC5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgICBzLmdmeC54ICs9IHMuc3BlZWQgKiBkdDtcbiAgICAgICAgcy5nZnguYWxwaGEgPSBNYXRoLm1pbigwLjQ1LCB0aGlzLmJyZWV6ZVJlbWFpbmluZyAqIDAuMjUpO1xuICAgICAgICBpZiAocy5nZngueCA+IHRoaXMudmlld1cgKyAxMjApIHtcbiAgICAgICAgICBzLmdmeC54ID0gLTEyMDtcbiAgICAgICAgICBzLmdmeC55ID0gdGhpcy5jb252ZXlvclkgLSAxMjAgKyBNYXRoLnJhbmRvbSgpICogMjQwO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzLmdmeC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBMaWJyYXJpYW4gc21vb3RoIGdsaWRlICYgY296eSBpZGxlIGJvYlxuICAgIGlmICh0aGlzLmxpYnJhcmlhbikge1xuICAgICAgY29uc3QgdGFyZ2V0QmF5ID0gdGhpcy5iYXlzW3RoaXMuc2VsZWN0ZWRCYXldO1xuICAgICAgaWYgKHRhcmdldEJheSkge1xuICAgICAgICB0aGlzLmxpYnJhcmlhblRhcmdldFggPSB0YXJnZXRCYXkueDtcbiAgICAgIH1cbiAgICAgIHRoaXMubGlicmFyaWFuLnggKz0gKHRoaXMubGlicmFyaWFuVGFyZ2V0WCAtIHRoaXMubGlicmFyaWFuLngpICogTWF0aC5taW4oMSwgZHQgKiAxMSk7XG4gICAgICBpZiAodGhpcy5saWJyYXJpYW5Ib3AgPiAwKSB7XG4gICAgICAgIHRoaXMubGlicmFyaWFuSG9wID0gTWF0aC5tYXgoMCwgdGhpcy5saWJyYXJpYW5Ib3AgLSBkdCAqIDQuNSk7XG4gICAgICB9XG4gICAgICBjb25zdCBob3BZID0gTWF0aC5zaW4odGhpcy5saWJyYXJpYW5Ib3AgKiBNYXRoLlBJKSAqIDE2O1xuICAgICAgY29uc3QgaWRsZUJvYiA9IE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDMuMSkgKiAyLjU7XG4gICAgICB0aGlzLmxpYnJhcmlhbi55ID0gdGhpcy5saWJyYXJpYW5ZICsgaWRsZUJvYiAtIGhvcFk7XG4gICAgfVxuXG4gICAgLy8gT3JiaXRpbmcgbWFnaWMgc3RhY2tzIGFyb3VuZCB0aGUgbGlicmFyaWFuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmZsb2F0aW5nU3RhY2tzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBmcyA9IHRoaXMuZmxvYXRpbmdTdGFja3NbaV07XG4gICAgICBmcy5hbmdsZSArPSBkdCAqICgxLjIgKyBpICogMC4xNSk7XG4gICAgICBjb25zdCBzaWRlID0gaSAlIDIgPT09IDAgPyAtMSA6IDE7XG4gICAgICBjb25zdCB0aWVyID0gTWF0aC5mbG9vcihpIC8gMik7XG4gICAgICBjb25zdCBvZmZzZXRYID0gc2lkZSAqICg2NCArIHRpZXIgKiAzNCkgKyBNYXRoLmNvcyhmcy5hbmdsZSkgKiA3O1xuICAgICAgY29uc3Qgb2Zmc2V0WSA9IC0xMCArIE1hdGguc2luKGZzLmFuZ2xlICogMS40KSAqIDcgLSB0aWVyICogMTA7XG4gICAgICBmcy5zcHJpdGUueCA9IHRoaXMubGlicmFyaWFuLnggKyBvZmZzZXRYO1xuICAgICAgZnMuc3ByaXRlLnkgPSB0aGlzLmxpYnJhcmlhblkgKyBvZmZzZXRZO1xuICAgICAgZnMuc3ByaXRlLnJvdGF0aW9uID0gTWF0aC5zaW4oZnMuYW5nbGUpICogMC4wODtcbiAgICB9XG5cbiAgICAvLyBBbmltYXRlIGNvbnZleW9yIHJvbGxlcnNcbiAgICBjb25zdCB3YXZlID0gdGhpcy5nZXRDdXJyZW50V2F2ZSgpO1xuICAgIGNvbnN0IGJyZWV6ZU11bHQgPSB0aGlzLmJyZWV6ZVJlbWFpbmluZyA+IDAgPyAxLjQ4IDogMS4wO1xuICAgIGNvbnN0IGJvb3N0TXVsdCA9IHRoaXMuc3BlZWRCb29zdFJlbWFpbmluZyA+IDAgPyAxLjA4IDogMS4wO1xuICAgIGNvbnN0IHJvbGxlclNwZWVkID0gdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyA/IDQyICogYnJlZXplTXVsdCAqIGJvb3N0TXVsdCA6IDE4O1xuICAgIHRoaXMucm9sbGVyT2Zmc2V0ID0gKHRoaXMucm9sbGVyT2Zmc2V0ICsgcm9sbGVyU3BlZWQgKiBkdCkgJSAzNjtcbiAgICB0aGlzLmRyYXdDb252ZXlvclJvbGxlcnMoKTtcblxuICAgIC8vIFVwZGF0ZSBib29rZW5kIGdsb3cgcHVsc2VcbiAgICBmb3IgKGNvbnN0IGJheSBvZiB0aGlzLmJheXMpIHtcbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSBiYXkuaW5kZXggPT09IHRoaXMuc2VsZWN0ZWRCYXkgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJztcbiAgICAgIGNvbnN0IHB1bHNlID0gMC4yNSArIDAuMTQgKiBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAzLjQgKyBiYXkuaW5kZXgpO1xuICAgICAgYmF5LmxlZnRHbG93LmFscGhhID0gaXNTZWxlY3RlZCA/IDAuNTUgKyAwLjE4ICogTWF0aC5zaW4odGhpcy5zaW1UaW1lICogNSkgOiBwdWxzZTtcbiAgICAgIGJheS5yaWdodEdsb3cuYWxwaGEgPSBiYXkubGVmdEdsb3cuYWxwaGE7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgIC8vIFBvbGwgaGFyZHdhcmUgZ2FtZXBhZFxuICAgIHRoaXMucG9sbEdhbWVwYWQoZHQpO1xuXG4gICAgLy8gVGltZXJzXG4gICAgaWYgKHRoaXMuc3BlZWRCb29zdFJlbWFpbmluZyA+IDApIHtcbiAgICAgIHRoaXMuc3BlZWRCb29zdFJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHRoaXMuc3BlZWRCb29zdFJlbWFpbmluZyAtIGR0KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5oaW50UmVtYWluaW5nID4gMCkge1xuICAgICAgdGhpcy5oaW50UmVtYWluaW5nID0gTWF0aC5tYXgoMCwgdGhpcy5oaW50UmVtYWluaW5nIC0gZHQpO1xuICAgICAgaWYgKHRoaXMuaGludFJlbWFpbmluZyA9PT0gMCkge1xuICAgICAgICB0aGlzLmhpbnRDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuYmFubmVyUmVtYWluaW5nID4gMCkge1xuICAgICAgdGhpcy5iYW5uZXJSZW1haW5pbmcgPSBNYXRoLm1heCgwLCB0aGlzLmJhbm5lclJlbWFpbmluZyAtIGR0KTtcbiAgICAgIGlmICh0aGlzLmJhbm5lclJlbWFpbmluZyA9PT0gMCkge1xuICAgICAgICB0aGlzLmV2ZW50QmFubmVyQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEJyZWV6eSBndXN0cyBldmVudCAoV2F2ZSAyKylcbiAgICBpZiAod2F2ZS5icmVlemVFbmFibGVkKSB7XG4gICAgICBpZiAodGhpcy5icmVlemVSZW1haW5pbmcgPiAwKSB7XG4gICAgICAgIHRoaXMuYnJlZXplUmVtYWluaW5nID0gTWF0aC5tYXgoMCwgdGhpcy5icmVlemVSZW1haW5pbmcgLSBkdCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmJyZWV6ZVRpbWVyIC09IGR0O1xuICAgICAgICBpZiAodGhpcy5icmVlemVUaW1lciA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5icmVlemVSZW1haW5pbmcgPSA0LjY7XG4gICAgICAgICAgdGhpcy5icmVlemVUaW1lciA9IDEzICsgTWF0aC5yYW5kb20oKSAqIDU7XG4gICAgICAgICAgcGxheUJyZWV6ZSgpO1xuICAgICAgICAgIHRoaXMuc2hvd0V2ZW50QmFubmVyKCdcdTI3MjYgU3VubGl0IEJyZWV6ZSEgKzI1IEd1c3QgQm9udXMgXHUyNzI2JywgMHgzYjcyN2EsIDMuMCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTcGF3biBib29rcyBvbiBjb252ZXlvclxuICAgIHRoaXMuc3Bhd25UaW1lciAtPSBkdDtcbiAgICBjb25zdCBtYXhPbkJlbHQgPSBNYXRoLm1pbig0LCAyICsgTWF0aC5mbG9vcih0aGlzLndhdmVJbmRleCAvIDIpKTtcbiAgICBpZiAodGhpcy5zcGF3blRpbWVyIDw9IDAgJiYgdGhpcy5ib29rcy5sZW5ndGggPCBtYXhPbkJlbHQpIHtcbiAgICAgIGNvbnN0IGNhblNwYXduID0gdGhpcy5ib29rcy5ldmVyeSgoYikgPT4gYi5wcm9ncmVzcyA+IDAuMik7XG4gICAgICBpZiAoY2FuU3Bhd24pIHtcbiAgICAgICAgdGhpcy5zcGF3bkJvb2soMC4wMik7XG4gICAgICAgIHRoaXMuc3Bhd25UaW1lciA9IHdhdmUuc3Bhd25JbnRlcnZhbDtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHRoaXMuYm9va3MubGVuZ3RoID09PSAwKSB7XG4gICAgICB0aGlzLnNwYXduQm9vaygwLjA4KTtcbiAgICAgIHRoaXMuc3Bhd25UaW1lciA9IHdhdmUuc3Bhd25JbnRlcnZhbCAqIDAuODU7XG4gICAgfVxuXG4gICAgLy8gQWR2YW5jZSBjb252ZXlvciBib29rc1xuICAgIGNvbnN0IGJlbHRTcGFuID0gTWF0aC5tYXgoMjAwLCB0aGlzLmNvbnZleW9yUmlnaHQgLSB0aGlzLmNvbnZleW9yTGVmdCk7XG4gICAgY29uc3Qgc3BlZWQgPSB3YXZlLmJhc2VTcGVlZCAqIGJyZWV6ZU11bHQ7XG4gICAgY29uc3Qgb3ZlcmZsb3dlZDogQ29udmV5b3JCb29rW10gPSBbXTtcblxuICAgIGZvciAoY29uc3QgYm9vayBvZiB0aGlzLmJvb2tzKSB7XG4gICAgICBpZiAoIWJvb2suZHJhZ2dpbmcgJiYgIWJvb2sucmV0dXJuaW5nKSB7XG4gICAgICAgIGJvb2sucHJvZ3Jlc3MgKz0gc3BlZWQgKiBkdDtcbiAgICAgICAgY29uc3QgYnggPSB0aGlzLmNvbnZleW9yTGVmdCArIGJvb2sucHJvZ3Jlc3MgKiBiZWx0U3BhbjtcbiAgICAgICAgY29uc3QgYnJlZXplQm9iID1cbiAgICAgICAgICB0aGlzLmJyZWV6ZVJlbWFpbmluZyA+IDBcbiAgICAgICAgICAgID8gTWF0aC5zaW4odGhpcy5zaW1UaW1lICogNy41ICsgYm9vay5ib2JQaGFzZSkgKiA5XG4gICAgICAgICAgICA6IE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDIuOCArIGJvb2suYm9iUGhhc2UpICogMztcbiAgICAgICAgYm9vay5jb250YWluZXIueCA9IGJ4O1xuICAgICAgICBib29rLmNvbnRhaW5lci55ID0gdGhpcy5jb252ZXlvclkgKyBib29rLmxhbmVPZmZzZXQgKyBicmVlemVCb2I7XG4gICAgICAgIGJvb2suY29udGFpbmVyLnJvdGF0aW9uID1cbiAgICAgICAgICB0aGlzLmJyZWV6ZVJlbWFpbmluZyA+IDAgPyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiA2ICsgYm9vay5ib2JQaGFzZSkgKiAwLjA2NSA6IDA7XG5cbiAgICAgICAgaWYgKGJvb2sucHJvZ3Jlc3MgPj0gMS4wKSB7XG4gICAgICAgICAgb3ZlcmZsb3dlZC5wdXNoKGJvb2spO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBib29rIG9mIG92ZXJmbG93ZWQpIHtcbiAgICAgIHRoaXMuaGFuZGxlT3ZlcmZsb3coYm9vayk7XG4gICAgfVxuXG4gICAgLy8gRW5zdXJlIGFjdGl2ZSBib29rIGlzIHRoZSByaWdodG1vc3Qgbm9uLXJldHVybmluZyBib29rIGlmIGN1cnJlbnQgYWN0aXZlIGlzIGdvbmVcbiAgICB0aGlzLmVuc3VyZUFjdGl2ZUJvb2soKTtcbiAgICB0aGlzLnVwZGF0ZUJvb2tIaWdobGlnaHRzKCk7XG4gICAgdGhpcy51cGRhdGVPdmVyZmxvd0JlbGwoKTtcbiAgICB0aGlzLnVwZGF0ZU1hZ25pZnlpbmdMZW5zKGZhbHNlKTtcbiAgfVxuXG4gIHByaXZhdGUgZW5zdXJlQWN0aXZlQm9vaygpOiB2b2lkIHtcbiAgICBjb25zdCBleGlzdGluZyA9IHRoaXMuYm9va3MuZmluZCgoYikgPT4gYi5pZCA9PT0gdGhpcy5hY3RpdmVCb29rSWQpO1xuICAgIGlmIChleGlzdGluZykgcmV0dXJuO1xuICAgIGxldCBiZXN0OiBDb252ZXlvckJvb2sgfCBudWxsID0gbnVsbDtcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5ib29rcykge1xuICAgICAgaWYgKCFiZXN0IHx8IGIucHJvZ3Jlc3MgPiBiZXN0LnByb2dyZXNzKSB7XG4gICAgICAgIGJlc3QgPSBiO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLmFjdGl2ZUJvb2tJZCA9IGJlc3QgPyBiZXN0LmlkIDogbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0QWN0aXZlQm9vaygpOiBDb252ZXlvckJvb2sgfCBudWxsIHtcbiAgICB0aGlzLmVuc3VyZUFjdGl2ZUJvb2soKTtcbiAgICByZXR1cm4gdGhpcy5ib29rcy5maW5kKChiKSA9PiBiLmlkID09PSB0aGlzLmFjdGl2ZUJvb2tJZCkgPz8gbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQm9va0hpZ2hsaWdodHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBib29rIG9mIHRoaXMuYm9va3MpIHtcbiAgICAgIGNvbnN0IGlzQWN0aXZlID0gYm9vay5pZCA9PT0gdGhpcy5hY3RpdmVCb29rSWQ7XG4gICAgICBib29rLmdsb3dSaW5nLnNldFZpc2libGUoaXNBY3RpdmUpO1xuICAgICAgaWYgKGlzQWN0aXZlKSB7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gMSArIDAuMDQgKiBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiA2KTtcbiAgICAgICAgYm9vay5nbG93UmluZy5zZXRTY2FsZShwdWxzZSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVPdmVyZmxvd0JlbGwoKTogdm9pZCB7XG4gICAgbGV0IG1heFByb2dyZXNzID0gMDtcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5ib29rcykge1xuICAgICAgaWYgKGIucHJvZ3Jlc3MgPiBtYXhQcm9ncmVzcykgbWF4UHJvZ3Jlc3MgPSBiLnByb2dyZXNzO1xuICAgIH1cbiAgICBjb25zdCBkYW5nZXIgPSBtYXhQcm9ncmVzcyA+IDAuNzg7XG4gICAgY29uc3QgY3ggPSB0aGlzLmNvbnZleW9yUmlnaHQgKyAzMjtcbiAgICBjb25zdCBjeSA9IHRoaXMuY29udmV5b3JZO1xuICAgIHRoaXMub3ZlcmZsb3dCZWxsR2Z4LmNsZWFyKCk7XG4gICAgY29uc3QgZmlsbCA9IGRhbmdlclxuICAgICAgPyBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAxNikgPiAwXG4gICAgICAgID8gMHhkOTRlMzRcbiAgICAgICAgOiAweGIwM2EyNFxuICAgICAgOiAweDhiNWEyYjtcbiAgICB0aGlzLm92ZXJmbG93QmVsbEdmeC5maWxsU3R5bGUoZmlsbCwgMC45Mik7XG4gICAgdGhpcy5vdmVyZmxvd0JlbGxHZnguZmlsbFJvdW5kZWRSZWN0KGN4IC0gMjgsIGN5IC0gMzYsIDU2LCA3MiwgMTIpO1xuICAgIHRoaXMub3ZlcmZsb3dCZWxsR2Z4LmxpbmVTdHlsZSgzLCBkYW5nZXIgPyAweGZmZTA4MiA6IDB4ZDRhNTRjLCAxKTtcbiAgICB0aGlzLm92ZXJmbG93QmVsbEdmeC5zdHJva2VSb3VuZGVkUmVjdChjeCAtIDI4LCBjeSAtIDM2LCA1NiwgNzIsIDEyKTtcbiAgICB0aGlzLm92ZXJmbG93TGFiZWwuc2V0UG9zaXRpb24oY3gsIGN5KTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlRHVzdE1vdGVzKCk6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjQ7IGkrKykge1xuICAgICAgY29uc3QgciA9IDEuNiArIE1hdGgucmFuZG9tKCkgKiAyLjQ7XG4gICAgICBjb25zdCBtb3RlID0gdGhpcy5hZGRcbiAgICAgICAgLmNpcmNsZShNYXRoLnJhbmRvbSgpICogdGhpcy52aWV3VywgTWF0aC5yYW5kb20oKSAqIHRoaXMudmlld0gsIHIsIDB4ZmZmMGI4LCAwLjQ1KVxuICAgICAgICAuc2V0RGVwdGgoMik7XG4gICAgICB0aGlzLmR1c3RNb3Rlcy5wdXNoKHtcbiAgICAgICAgZ2Z4OiBtb3RlLFxuICAgICAgICB2eDogMTAgKyBNYXRoLnJhbmRvbSgpICogMTQsXG4gICAgICAgIHZ5OiA0ICsgTWF0aC5yYW5kb20oKSAqIDYsXG4gICAgICAgIGJhc2VBbHBoYTogMC4yNSArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVXaW5kU3RyZWFrcygpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEwOyBpKyspIHtcbiAgICAgIGNvbnN0IHJlY3QgPSB0aGlzLmFkZFxuICAgICAgICAucmVjdGFuZ2xlKFxuICAgICAgICAgIE1hdGgucmFuZG9tKCkgKiB0aGlzLnZpZXdXLFxuICAgICAgICAgIHRoaXMudmlld0ggKiAwLjU1ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTgwLFxuICAgICAgICAgIDcwICsgTWF0aC5yYW5kb20oKSAqIDgwLFxuICAgICAgICAgIDMsXG4gICAgICAgICAgMHhmZmYzYzQsXG4gICAgICAgICAgMC4zNVxuICAgICAgICApXG4gICAgICAgIC5zZXREZXB0aCgyNSlcbiAgICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy53aW5kU3RyZWFrcy5wdXNoKHtcbiAgICAgICAgZ2Z4OiByZWN0LFxuICAgICAgICBzcGVlZDogNDIwICsgTWF0aC5yYW5kb20oKSAqIDI0MCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSHVkKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDQwKTtcbiAgICB0aGlzLmh1ZExlZnRCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5odWRDZW50ZXJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5odWRSaWdodEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIGNvbnN0IHN0eWxlQmFzZTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICBjb2xvcjogJyNmZmY2ZGUnLFxuICAgIH07XG5cbiAgICB0aGlzLnNjb3JlVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1Njb3JlOiAwJywge1xuICAgICAgLi4uc3R5bGVCYXNlLFxuICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgY29sb3I6ICcjZmZlOGEzJyxcbiAgICB9KTtcbiAgICB0aGlzLnN0cmVha1RleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdTdHJlYWs6IDAnLCBzdHlsZUJhc2UpO1xuXG4gICAgdGhpcy53YXZlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnV2F2ZSAxIFx1MDBCNyAxc3QgJiAybmQgTGV0dGVycycsIHtcbiAgICAgICAgLi4uc3R5bGVCYXNlLFxuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxN3B4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmM2NmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLnByb2dyZXNzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnMCAvIDYgQm9va3MnLCB7XG4gICAgICAgIC4uLnN0eWxlQmFzZSxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjZTVkNGIwJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMubGl2ZXNUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdcdTI2NjUgXHUyNjY1IFx1MjY2NScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZiNDhhJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMubXV0ZUJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLm11dGVCdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIGlzTXV0ZWQoKSA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmNmRlJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLm11dGVCdG5ab25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCA0NCwgNDQpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLm11dGVCdG5ab25lLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgcG9pbnRlci5ldmVudD8uc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICB1bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5odWRMZWZ0QmcsXG4gICAgICB0aGlzLmh1ZENlbnRlckJnLFxuICAgICAgdGhpcy5odWRSaWdodEJnLFxuICAgICAgdGhpcy5zY29yZVRleHQsXG4gICAgICB0aGlzLnN0cmVha1RleHQsXG4gICAgICB0aGlzLndhdmVUZXh0LFxuICAgICAgdGhpcy5wcm9ncmVzc1RleHQsXG4gICAgICB0aGlzLmxpdmVzVGV4dCxcbiAgICAgIHRoaXMubXV0ZUJ0bkJnLFxuICAgICAgdGhpcy5tdXRlQnRuVGV4dCxcbiAgICAgIHRoaXMubXV0ZUJ0blpvbmUsXG4gICAgXSk7XG4gICAgdGhpcy5odWRDb250YWluZXIuc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVCYW5uZXJzKCk6IHZvaWQge1xuICAgIHRoaXMuZXZlbnRCYW5uZXJDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMzgpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuZXZlbnRCYW5uZXJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5ldmVudEJhbm5lclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTdweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjllNicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuZXZlbnRCYW5uZXJDb250YWluZXIuYWRkKFt0aGlzLmV2ZW50QmFubmVyQmcsIHRoaXMuZXZlbnRCYW5uZXJUZXh0XSk7XG5cbiAgICB0aGlzLmhpbnRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMzkpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuaGludEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmhpbnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnIzNmMjAwZScsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5oaW50Q29udGFpbmVyLmFkZChbdGhpcy5oaW50QmcsIHRoaXMuaGludFRleHRdKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0V2ZW50QmFubmVyKG1zZzogc3RyaW5nLCBjb2xvckhleDogbnVtYmVyLCBkdXJhdGlvbiA9IDIuNCk6IHZvaWQge1xuICAgIHRoaXMuZXZlbnRCYW5uZXJUZXh0LnNldFRleHQobXNnKTtcbiAgICBjb25zdCBwYWRYID0gMjA7XG4gICAgY29uc3QgdyA9IE1hdGgubWF4KDIyMCwgdGhpcy5ldmVudEJhbm5lclRleHQud2lkdGggKyBwYWRYICogMik7XG4gICAgY29uc3QgaCA9IDM0O1xuICAgIHRoaXMuZXZlbnRCYW5uZXJCZy5jbGVhcigpO1xuICAgIHRoaXMuZXZlbnRCYW5uZXJCZy5maWxsU3R5bGUoY29sb3JIZXgsIDAuOTQpO1xuICAgIHRoaXMuZXZlbnRCYW5uZXJCZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDE3KTtcbiAgICB0aGlzLmV2ZW50QmFubmVyQmcubGluZVN0eWxlKDIsIDB4ZjJjZjdlLCAwLjk1KTtcbiAgICB0aGlzLmV2ZW50QmFubmVyQmcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDE3KTtcbiAgICB0aGlzLmV2ZW50QmFubmVyQ29udGFpbmVyLnNldFBvc2l0aW9uKHRoaXMudmlld1cgLyAyLCB0aGlzLnNoZWxmWSAtIHRoaXMuc2hlbGZIIC8gMiAtIDIyKTtcbiAgICB0aGlzLmV2ZW50QmFubmVyQ29udGFpbmVyLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5iYW5uZXJSZW1haW5pbmcgPSBkdXJhdGlvbjtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0hpbnQobXNnOiBzdHJpbmcsIGR1cmF0aW9uID0gMy4wKTogdm9pZCB7XG4gICAgdGhpcy5oaW50VGV4dC5zZXRUZXh0KG1zZyk7XG4gICAgY29uc3QgcGFkWCA9IDE4O1xuICAgIGNvbnN0IHcgPSBNYXRoLm1pbih0aGlzLnZpZXdXIC0gMzIsIE1hdGgubWF4KDI0MCwgdGhpcy5oaW50VGV4dC53aWR0aCArIHBhZFggKiAyKSk7XG4gICAgY29uc3QgaCA9IDM2O1xuICAgIHRoaXMuaGludEJnLmNsZWFyKCk7XG4gICAgdGhpcy5oaW50QmcuZmlsbFN0eWxlKDB4ZmRmM2Q4LCAwLjk2KTtcbiAgICB0aGlzLmhpbnRCZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDEyKTtcbiAgICB0aGlzLmhpbnRCZy5saW5lU3R5bGUoMi41LCAweGMyN2IzNSwgMSk7XG4gICAgdGhpcy5oaW50Qmcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDEyKTtcbiAgICB0aGlzLmhpbnRDb250YWluZXIuc2V0UG9zaXRpb24odGhpcy52aWV3VyAvIDIsIHRoaXMuY29udmV5b3JZICsgdGhpcy5jb252ZXlvckggLyAyICsgMjQpO1xuICAgIHRoaXMuaGludENvbnRhaW5lci5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMuaGludFJlbWFpbmluZyA9IGR1cmF0aW9uO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFdhdmVCYXlzKHdhdmU6IFdhdmVEZWYpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGJheSBvZiB0aGlzLmJheXMpIHtcbiAgICAgIGJheS5jb250YWluZXIuZGVzdHJveSh0cnVlKTtcbiAgICB9XG4gICAgdGhpcy5iYXlzID0gW107XG4gICAgaWYgKHRoaXMuc2VsZWN0ZWRCYXkgPj0gd2F2ZS5iYXlzLmxlbmd0aCkge1xuICAgICAgdGhpcy5zZWxlY3RlZEJheSA9IDA7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB3YXZlLmJheXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGRlZiA9IHdhdmUuYmF5c1tpXTtcbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxMCk7XG4gICAgICBjb25zdCBiZ0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBoaWdobGlnaHRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3QgbGVmdEdsb3cgPSB0aGlzLmFkZC5jaXJjbGUoMCwgMCwgMjIsIDB4ZmZkNjZiLCAwLjMpO1xuICAgICAgY29uc3QgcmlnaHRHbG93ID0gdGhpcy5hZGQuY2lyY2xlKDAsIDAsIDIyLCAweGZmZDY2YiwgMC4zKTtcbiAgICAgIGNvbnN0IGxlZnRCb29rZW5kID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2Jvb2tlbmQnKS5zZXRPcmlnaW4oMC41KTtcbiAgICAgIGNvbnN0IHJpZ2h0Qm9va2VuZCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdib29rZW5kJykuc2V0T3JpZ2luKDAuNSkuc2V0RmxpcFgodHJ1ZSk7XG4gICAgICBjb25zdCBzaGVsZkJvb2tzQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuXG4gICAgICBjb25zdCBndWlkZVRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBgJHtkZWYubGVmdEd1aWRlfSAgXHUyMDEzICAke2RlZi5yaWdodEd1aWRlfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzNhMWQwYicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3Qga2V5QmFkZ2UgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBgJHtpICsgMX1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZjVkOCcsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzZmNDExZScsXG4gICAgICAgICAgcGFkZGluZzogeyB4OiA2LCB5OiAyIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgaGl0Wm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgMTAwLCAxMDApLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGNvbnN0IGJheUlkeCA9IGk7XG4gICAgICBoaXRab25lLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgICB0aGlzLnNlbGVjdEJheShiYXlJZHgsIHRydWUpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICAgIGhpdFpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgICAgICB1bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnBsYWNlQWN0aXZlQm9va0luQmF5KGJheUlkeCk7XG4gICAgICB9KTtcblxuICAgICAgY29udGFpbmVyLmFkZChbXG4gICAgICAgIGJnR2Z4LFxuICAgICAgICBoaWdobGlnaHRHZngsXG4gICAgICAgIHNoZWxmQm9va3NDb250YWluZXIsXG4gICAgICAgIGxlZnRHbG93LFxuICAgICAgICByaWdodEdsb3csXG4gICAgICAgIGxlZnRCb29rZW5kLFxuICAgICAgICByaWdodEJvb2tlbmQsXG4gICAgICAgIGd1aWRlVGV4dCxcbiAgICAgICAga2V5QmFkZ2UsXG4gICAgICAgIGhpdFpvbmUsXG4gICAgICBdKTtcblxuICAgICAgdGhpcy5iYXlzLnB1c2goe1xuICAgICAgICBpbmRleDogaSxcbiAgICAgICAgZGVmLFxuICAgICAgICB4OiAwLFxuICAgICAgICB5OiAwLFxuICAgICAgICB3OiAyNDAsXG4gICAgICAgIGg6IDE0MCxcbiAgICAgICAgc29ydGVkQ291bnQ6IDAsXG4gICAgICAgIGNvbnRhaW5lcixcbiAgICAgICAgYmdHZngsXG4gICAgICAgIGhpZ2hsaWdodEdmeCxcbiAgICAgICAgbGVmdEJvb2tlbmQsXG4gICAgICAgIHJpZ2h0Qm9va2VuZCxcbiAgICAgICAgbGVmdEdsb3csXG4gICAgICAgIHJpZ2h0R2xvdyxcbiAgICAgICAgZ3VpZGVUZXh0LFxuICAgICAgICBrZXlCYWRnZSxcbiAgICAgICAgc2hlbGZCb29rc0NvbnRhaW5lcixcbiAgICAgICAgaGl0Wm9uZSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVmaWxsV29yZEJhZyh3YXZlOiBXYXZlRGVmKTogdm9pZCB7XG4gICAgY29uc3QgaXRlbXM6IEFycmF5PHsgd29yZDogc3RyaW5nOyBiYXlJbmRleDogbnVtYmVyIH0+ID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB3YXZlLmJheXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGZvciAoY29uc3Qgd29yZCBvZiB3YXZlLmJheXNbaV0ud29yZHMpIHtcbiAgICAgICAgaXRlbXMucHVzaCh7IHdvcmQsIGJheUluZGV4OiBpIH0pO1xuICAgICAgfVxuICAgIH1cbiAgICAvLyBGaXNoZXItWWF0ZXMgc2h1ZmZsZVxuICAgIGZvciAobGV0IGkgPSBpdGVtcy5sZW5ndGggLSAxOyBpID4gMDsgaS0tKSB7XG4gICAgICBjb25zdCBqID0gTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogKGkgKyAxKSk7XG4gICAgICBbaXRlbXNbaV0sIGl0ZW1zW2pdXSA9IFtpdGVtc1tqXSwgaXRlbXNbaV1dO1xuICAgIH1cbiAgICB0aGlzLndvcmRCYWcgPSBpdGVtcztcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25Cb29rKHN0YXJ0UHJvZ3Jlc3MgPSAwLjAzKTogdm9pZCB7XG4gICAgY29uc3Qgd2F2ZSA9IHRoaXMuZ2V0Q3VycmVudFdhdmUoKTtcbiAgICBpZiAodGhpcy53b3JkQmFnLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5yZWZpbGxXb3JkQmFnKHdhdmUpO1xuICAgIH1cbiAgICBjb25zdCBuZXh0ID0gdGhpcy53b3JkQmFnLnBvcCgpITtcbiAgICBjb25zdCBjb3JyZWN0QmF5ID0gZmluZENvcnJlY3RCYXlJbmRleChuZXh0LndvcmQsIHdhdmUuYmF5cyk7XG4gICAgY29uc3QgY292ZXJGcmFtZSA9ICh0aGlzLm5leHRCb29rSWQgLSAxKSAlIDQ7XG4gICAgY29uc3QgaWQgPSB0aGlzLm5leHRCb29rSWQrKztcblxuICAgIGNvbnN0IGNvbXBhY3QgPSB0aGlzLnZpZXdIIDwgNDgwO1xuICAgIGNvbnN0IGJvb2tTY2FsZSA9IGNvbXBhY3QgPyAwLjM0IDogMC40NDtcbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgdGhpcy5jb252ZXlvclkpLnNldERlcHRoKDIwKTtcblxuICAgIGNvbnN0IGdsb3dSaW5nID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBjb25zdCBydyA9IDIwNSAqIGJvb2tTY2FsZTtcbiAgICBjb25zdCByaCA9IDI1MCAqIGJvb2tTY2FsZTtcbiAgICBnbG93UmluZy5saW5lU3R5bGUoNCwgMHhmZmUwN2QsIDAuOTUpO1xuICAgIGdsb3dSaW5nLnN0cm9rZVJvdW5kZWRSZWN0KC1ydyAvIDIgLSA2LCAtcmggLyAyIC0gNiwgcncgKyAxMiwgcmggKyAxMiwgMTIpO1xuXG4gICAgY29uc3QgYm9va1Nwcml0ZSA9IHRoaXMuYWRkLnNwcml0ZSgwLCAwLCAnYm9va19jb3ZlcnMnLCBjb3ZlckZyYW1lKS5zZXRTY2FsZShib29rU2NhbGUpO1xuXG4gICAgY29uc3QgZm9udFNpemUgPSBjb21wYWN0ID8gMTMgOiAxNjtcbiAgICBjb25zdCBsYWJlbFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMiwgLTEwICogYm9va1NjYWxlLCBuZXh0LndvcmQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGAke2ZvbnRTaXplfXB4YCxcbiAgICAgICAgY29sb3I6ICcjMmMxNTA3JyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnI2ZkZjVkZicsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNiwgeTogMyB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnRhaW5lci5hZGQoW2dsb3dSaW5nLCBib29rU3ByaXRlLCBsYWJlbFRleHRdKTtcbiAgICBjb250YWluZXIuc2V0U2l6ZShydyArIDE4LCByaCArIDE4KTtcbiAgICBjb250YWluZXIuc2V0SW50ZXJhY3RpdmUoeyBkcmFnZ2FibGU6IHRydWUsIHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICBjb25zdCBiZWx0U3BhbiA9IE1hdGgubWF4KDIwMCwgdGhpcy5jb252ZXlvclJpZ2h0IC0gdGhpcy5jb252ZXlvckxlZnQpO1xuICAgIGNvbnRhaW5lci54ID0gdGhpcy5jb252ZXlvckxlZnQgKyBzdGFydFByb2dyZXNzICogYmVsdFNwYW47XG4gICAgY29udGFpbmVyLnkgPSB0aGlzLmNvbnZleW9yWTtcblxuICAgIGNvbnN0IGJvb2s6IENvbnZleW9yQm9vayA9IHtcbiAgICAgIGlkLFxuICAgICAgd29yZDogbmV4dC53b3JkLFxuICAgICAgY29ycmVjdEJheSxcbiAgICAgIGNvdmVyRnJhbWUsXG4gICAgICBwcm9ncmVzczogc3RhcnRQcm9ncmVzcyxcbiAgICAgIGxhbmVPZmZzZXQ6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIChjb21wYWN0ID8gNiA6IDEyKSxcbiAgICAgIGJvYlBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICByZXR1cm5pbmc6IGZhbHNlLFxuICAgICAgZHJhZ2dpbmc6IGZhbHNlLFxuICAgICAgY29udGFpbmVyLFxuICAgICAgZ2xvd1JpbmcsXG4gICAgICBib29rU3ByaXRlLFxuICAgICAgbGFiZWxUZXh0LFxuICAgICAgd29yZFdpZHRoOiBydyxcbiAgICB9O1xuXG4gICAgY29udGFpbmVyLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkIHx8IGJvb2sucmV0dXJuaW5nKSByZXR1cm47XG4gICAgICB1bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5hY3RpdmVCb29rSWQgPSBib29rLmlkO1xuICAgICAgdGhpcy51cGRhdGVCb29rSGlnaGxpZ2h0cygpO1xuICAgICAgdGhpcy51cGRhdGVNYWduaWZ5aW5nTGVucyh0cnVlKTtcbiAgICB9KTtcblxuICAgIGNvbnRhaW5lci5vbignZHJhZ3N0YXJ0JywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQgfHwgYm9vay5yZXR1cm5pbmcpIHJldHVybjtcbiAgICAgIGJvb2suZHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgdGhpcy5kcmFnZ2VkQm9vayA9IGJvb2s7XG4gICAgICB0aGlzLmFjdGl2ZUJvb2tJZCA9IGJvb2suaWQ7XG4gICAgICBjb250YWluZXIuc2V0RGVwdGgoMzApO1xuICAgICAgY29udGFpbmVyLnNldFNjYWxlKDEuMDgpO1xuICAgICAgcGxheVNsaWRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU1hZ25pZnlpbmdMZW5zKHRydWUpO1xuICAgIH0pO1xuXG4gICAgY29udGFpbmVyLm9uKCdkcmFnJywgKF9wb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgZHJhZ1g6IG51bWJlciwgZHJhZ1k6IG51bWJlcikgPT4ge1xuICAgICAgaWYgKCFib29rLmRyYWdnaW5nKSByZXR1cm47XG4gICAgICBjb250YWluZXIueCA9IGRyYWdYO1xuICAgICAgY29udGFpbmVyLnkgPSBkcmFnWTtcbiAgICAgIGNvbnN0IGhvdmVyZWQgPSB0aGlzLmZpbmRCYXlBdFBvaW50KGRyYWdYLCBkcmFnWSk7XG4gICAgICBpZiAoaG92ZXJlZCAhPT0gLTEgJiYgaG92ZXJlZCAhPT0gdGhpcy5zZWxlY3RlZEJheSkge1xuICAgICAgICB0aGlzLnNlbGVjdEJheShob3ZlcmVkLCB0cnVlKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGNvbnRhaW5lci5vbignZHJhZ2VuZCcsICgpID0+IHtcbiAgICAgIGlmICghYm9vay5kcmFnZ2luZykgcmV0dXJuO1xuICAgICAgYm9vay5kcmFnZ2luZyA9IGZhbHNlO1xuICAgICAgdGhpcy5kcmFnZ2VkQm9vayA9IG51bGw7XG4gICAgICBjb250YWluZXIuc2V0RGVwdGgoMjApO1xuICAgICAgY29udGFpbmVyLnNldFNjYWxlKDEpO1xuXG4gICAgICBjb25zdCBkcm9wQmF5ID0gdGhpcy5maW5kQmF5QXRQb2ludChjb250YWluZXIueCwgY29udGFpbmVyLnkpO1xuICAgICAgaWYgKGRyb3BCYXkgIT09IC0xKSB7XG4gICAgICAgIHRoaXMuYXR0ZW1wdFNvcnQoYm9vaywgZHJvcEJheSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBTbmFwIGdlbnRseSBiYWNrIG9udG8gY29udmV5b3JcbiAgICAgICAgY29uc3QgYnggPSB0aGlzLmNvbnZleW9yTGVmdCArIGJvb2sucHJvZ3Jlc3MgKiBiZWx0U3BhbjtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBjb250YWluZXIsXG4gICAgICAgICAgeDogYngsXG4gICAgICAgICAgeTogdGhpcy5jb252ZXlvclkgKyBib29rLmxhbmVPZmZzZXQsXG4gICAgICAgICAgZHVyYXRpb246IDE4MCxcbiAgICAgICAgICBlYXNlOiAnU2luZS5lYXNlT3V0JyxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJvb2tzLnB1c2goYm9vayk7XG4gICAgaWYgKHRoaXMuYWN0aXZlQm9va0lkID09PSBudWxsKSB7XG4gICAgICB0aGlzLmFjdGl2ZUJvb2tJZCA9IGJvb2suaWQ7XG4gICAgfVxuICAgIHRoaXMudXBkYXRlQm9va0hpZ2hsaWdodHMoKTtcbiAgICB0aGlzLnVwZGF0ZU1hZ25pZnlpbmdMZW5zKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5kQmF5QXRQb2ludCh4OiBudW1iZXIsIHk6IG51bWJlcik6IG51bWJlciB7XG4gICAgZm9yIChjb25zdCBiYXkgb2YgdGhpcy5iYXlzKSB7XG4gICAgICBpZiAoXG4gICAgICAgIHggPj0gYmF5LnggLSBiYXkudyAvIDIgLSAxMiAmJlxuICAgICAgICB4IDw9IGJheS54ICsgYmF5LncgLyAyICsgMTIgJiZcbiAgICAgICAgeSA+PSBiYXkueSAtIGJheS5oIC8gMiAtIDIwICYmXG4gICAgICAgIHkgPD0gYmF5LnkgKyBiYXkuaCAvIDIgKyAzMFxuICAgICAgKSB7XG4gICAgICAgIHJldHVybiBiYXkuaW5kZXg7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiAtMTtcbiAgfVxuXG4gIHByaXZhdGUgc2VsZWN0QmF5KGluZGV4OiBudW1iZXIsIHdpdGhTb3VuZDogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmIChpbmRleCA8IDAgfHwgaW5kZXggPj0gdGhpcy5iYXlzLmxlbmd0aCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnNlbGVjdGVkQmF5ICE9PSBpbmRleCkge1xuICAgICAgdGhpcy5zZWxlY3RlZEJheSA9IGluZGV4O1xuICAgICAgaWYgKHdpdGhTb3VuZCkgcGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnJlZHJhd0FsbEJheXMoKTtcbiAgICAgIHRoaXMudXBkYXRlTWFnbmlmeWluZ0xlbnModHJ1ZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhdHRlbXB0U29ydChib29rOiBDb252ZXlvckJvb2ssIGJheUluZGV4OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBjb25zdCBiYXkgPSB0aGlzLmJheXNbYmF5SW5kZXhdO1xuICAgIGlmICghYmF5KSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5hdHRlbXB0cysrO1xuICAgIHRoaXMubGlicmFyaWFuSG9wID0gMS4wO1xuXG4gICAgaWYgKGlzV29yZEluQmF5KGJvb2sud29yZCwgYmF5LmRlZikpIHtcbiAgICAgIHRoaXMuaGFuZGxlQ29ycmVjdFNvcnQoYm9vaywgYmF5KTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmhhbmRsZVdyb25nU29ydChib29rLCBiYXkpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQ29ycmVjdFNvcnQoYm9vazogQ29udmV5b3JCb29rLCBiYXk6IFNoZWxmQmF5VmlzdWFsKTogdm9pZCB7XG4gICAgLy8gUmVtb3ZlIGZyb20gY29udmV5b3IgbGlzdCBpbW1lZGlhdGVseVxuICAgIHRoaXMuYm9va3MgPSB0aGlzLmJvb2tzLmZpbHRlcigoYikgPT4gYi5pZCAhPT0gYm9vay5pZCk7XG4gICAgaWYgKHRoaXMuYWN0aXZlQm9va0lkID09PSBib29rLmlkKSB7XG4gICAgICB0aGlzLmFjdGl2ZUJvb2tJZCA9IG51bGw7XG4gICAgfVxuXG4gICAgdGhpcy5ib29rc1NvcnRlZCsrO1xuICAgIHRoaXMud2F2ZVNvcnRlZCsrO1xuICAgIHRoaXMuc3RyZWFrKys7XG4gICAgaWYgKHRoaXMuc3RyZWFrID4gdGhpcy5iZXN0U3RyZWFrKSB0aGlzLmJlc3RTdHJlYWsgPSB0aGlzLnN0cmVhaztcblxuICAgIGNvbnN0IGJyZWV6ZUJvbnVzID0gdGhpcy5icmVlemVSZW1haW5pbmcgPiAwID8gMjUgOiAwO1xuICAgIGNvbnN0IGJvb3N0Qm9udXMgPSB0aGlzLnNwZWVkQm9vc3RSZW1haW5pbmcgPiAwID8gMjAgOiAwO1xuICAgIGNvbnN0IHN0cmVha0JvbnVzID0gTWF0aC5taW4oMTAwLCAodGhpcy5zdHJlYWsgLSAxKSAqIDE1KTtcbiAgICBjb25zdCBnYWluZWQgPSAxMDAgKyBzdHJlYWtCb251cyArIGJyZWV6ZUJvbnVzICsgYm9vc3RCb251cztcbiAgICB0aGlzLnNjb3JlICs9IGdhaW5lZDtcblxuICAgIGlmICh0aGlzLnNjb3JlID4gKHRoaXMuY2FsbGJhY2tzPy5nZXRIaWdoU2NvcmUoKSA/PyAwKSkge1xuICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uSGlnaFNjb3JlKHRoaXMuc2NvcmUpO1xuICAgIH1cblxuICAgIHBsYXlDb3JyZWN0KHRoaXMuc3RyZWFrKTtcbiAgICBpZiAodHlwZW9mIG5hdmlnYXRvciAhPT0gJ3VuZGVmaW5lZCcgJiYgbmF2aWdhdG9yLnZpYnJhdGUpIHtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlKDE1KTtcbiAgICB9XG5cbiAgICAvLyBTdHJlYWsgcmV3YXJkIGV2ZXJ5IDMgYm9va3M6IEZsb2F0aW5nIE1hZ2ljIFN0YWNrICsgU3BlZWQgQm9vc3QhXG4gICAgaWYgKHRoaXMuc3RyZWFrID4gMCAmJiB0aGlzLnN0cmVhayAlIDMgPT09IDApIHtcbiAgICAgIHRoaXMubWFnaWNTdGFja3MrKztcbiAgICAgIHRoaXMuc3BlZWRCb29zdFJlbWFpbmluZyA9IDYuMDtcbiAgICAgIHRoaXMuYWRkRmxvYXRpbmdNYWdpY1N0YWNrKCk7XG4gICAgICB0aGlzLnNob3dFdmVudEJhbm5lcignXHUyNzI2IE1hZ2ljIFN0YWNrIEVhcm5lZCEgU3BlZWQgQm9vc3QgQWN0aXZlIFx1MjcyNicsIDB4OGY1NTE4LCAyLjQpO1xuICAgIH1cblxuICAgIC8vIEFuaW1hdGUgYm9vayBmbHlpbmcgY2xlYW5seSBpbnRvIHRoZSBzaGVsZiBiYXlcbiAgICBjb25zdCB0YXJnZXRYID0gYmF5LnggKyAoKGJheS5zb3J0ZWRDb3VudCAlIDUpIC0gMikgKiAxODtcbiAgICBjb25zdCB0YXJnZXRZID0gYmF5LnkgLSA4O1xuICAgIGJvb2suY29udGFpbmVyLmRpc2FibGVJbnRlcmFjdGl2ZSgpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBib29rLmNvbnRhaW5lcixcbiAgICAgIHg6IHRhcmdldFgsXG4gICAgICB5OiB0YXJnZXRZLFxuICAgICAgc2NhbGVYOiAwLjQyLFxuICAgICAgc2NhbGVZOiAwLjQyLFxuICAgICAgYWxwaGE6IDAuOSxcbiAgICAgIGR1cmF0aW9uOiAyNDAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgYm9vay5jb250YWluZXIuZGVzdHJveSh0cnVlKTtcbiAgICAgICAgdGhpcy5hZGRTaGVsdmVkQm9va1NwaW5lKGJheSwgYm9vay5jb3ZlckZyYW1lKTtcbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICAvLyBTcGFya2xlIGJ1cnN0ICYgZmxvYXRpbmcgc2NvcmUgcG9wXG4gICAgdGhpcy5zcGF3blNwYXJrbGVzKGJheS54LCBiYXkueSwgMTIpO1xuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1Njb3JlKFxuICAgICAgYmF5LngsXG4gICAgICBiYXkueSAtIDI0LFxuICAgICAgYnJlZXplQm9udXMgPiAwID8gYCske2dhaW5lZH0gQlJFRVpFIWAgOiBgKyR7Z2FpbmVkfWBcbiAgICApO1xuXG4gICAgLy8gQ2hlY2sgd2F2ZSBjb21wbGV0aW9uXG4gICAgY29uc3Qgd2F2ZSA9IHRoaXMuZ2V0Q3VycmVudFdhdmUoKTtcbiAgICBpZiAodGhpcy53YXZlU29ydGVkID49IHdhdmUudGFyZ2V0Qm9va3MpIHtcbiAgICAgIHRoaXMuYWR2YW5jZVdhdmUoKTtcbiAgICB9XG5cbiAgICB0aGlzLmVuc3VyZUFjdGl2ZUJvb2soKTtcbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICB0aGlzLnVwZGF0ZU1hZ25pZnlpbmdMZW5zKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVXcm9uZ1NvcnQoYm9vazogQ29udmV5b3JCb29rLCBjaG9zZW5CYXk6IFNoZWxmQmF5VmlzdWFsKTogdm9pZCB7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuc3BlZWRCb29zdFJlbWFpbmluZyA9IDA7XG4gICAgYm9vay5yZXR1cm5pbmcgPSB0cnVlO1xuICAgIHBsYXlXcm9uZygpO1xuXG4gICAgY29uc3Qgd2F2ZSA9IHRoaXMuZ2V0Q3VycmVudFdhdmUoKTtcbiAgICBjb25zdCBjb3JyZWN0QmF5RGVmID0gd2F2ZS5iYXlzW2Jvb2suY29ycmVjdEJheV0gPz8gd2F2ZS5iYXlzWzBdO1xuICAgIGNvbnN0IGhpbnQgPSBidWlsZFNvcnRpbmdIaW50KGJvb2sud29yZCwgY2hvc2VuQmF5LmRlZiwgY29ycmVjdEJheURlZik7XG4gICAgdGhpcy5zaG93SGludChoaW50Lm1lc3NhZ2UsIDMuMik7XG5cbiAgICAvLyBHZW50bGUgbnVkZ2UgYmFja3dhcmQgb24gY29udmV5b3Igc28gdGhlIHBsYXllciBoYXMgZXh0cmEgdGltZSB0byBpbnNwZWN0XG4gICAgYm9vay5wcm9ncmVzcyA9IE1hdGgubWF4KDAuMDYsIGJvb2sucHJvZ3Jlc3MgLSAwLjE0KTtcbiAgICBjb25zdCBiZWx0U3BhbiA9IE1hdGgubWF4KDIwMCwgdGhpcy5jb252ZXlvclJpZ2h0IC0gdGhpcy5jb252ZXlvckxlZnQpO1xuICAgIGNvbnN0IHJldHVyblggPSB0aGlzLmNvbnZleW9yTGVmdCArIGJvb2sucHJvZ3Jlc3MgKiBiZWx0U3BhbjtcbiAgICBjb25zdCByZXR1cm5ZID0gdGhpcy5jb252ZXlvclkgKyBib29rLmxhbmVPZmZzZXQ7XG5cbiAgICAvLyBCcmllZiB3YXJtIGFtYmVyIGZsYXNoIG9uIHRoZSBjaG9zZW4gYmF5IGJvcmRlclxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBjaG9zZW5CYXkuY29udGFpbmVyLFxuICAgICAgeDogY2hvc2VuQmF5LnggKyA2LFxuICAgICAgZHVyYXRpb246IDU1LFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIHJlcGVhdDogMixcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgY2hvc2VuQmF5LmNvbnRhaW5lci54ID0gY2hvc2VuQmF5Lng7XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgLy8gR2VudGxlIHNsaWRlLWJhY2sgYW5pbWF0aW9uXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGJvb2suY29udGFpbmVyLFxuICAgICAgeDogcmV0dXJuWCxcbiAgICAgIHk6IHJldHVyblksXG4gICAgICBkdXJhdGlvbjogMzIwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIGJvb2sucmV0dXJuaW5nID0gZmFsc2U7XG4gICAgICAgIHRoaXMudXBkYXRlTWFnbmlmeWluZ0xlbnModHJ1ZSk7XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZU92ZXJmbG93KGJvb2s6IENvbnZleW9yQm9vayk6IHZvaWQge1xuICAgIHRoaXMuYm9va3MgPSB0aGlzLmJvb2tzLmZpbHRlcigoYikgPT4gYi5pZCAhPT0gYm9vay5pZCk7XG4gICAgaWYgKHRoaXMuYWN0aXZlQm9va0lkID09PSBib29rLmlkKSB7XG4gICAgICB0aGlzLmFjdGl2ZUJvb2tJZCA9IG51bGw7XG4gICAgfVxuICAgIGJvb2suY29udGFpbmVyLmRlc3Ryb3kodHJ1ZSk7XG5cbiAgICB0aGlzLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5saXZlcyAtIDEpO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLnNwZWVkQm9vc3RSZW1haW5pbmcgPSAwO1xuICAgIHBsYXlXcm9uZygpO1xuICAgIHRoaXMuc2hvd0hpbnQoYFwiJHtib29rLndvcmR9XCIgcm9sbGVkIGludG8gdGhlIHJldHVybiBjaHV0ZSFgLCAyLjQpO1xuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuXG4gICAgaWYgKHRoaXMubGl2ZXMgPD0gMCkge1xuICAgICAgdGhpcy5maW5pc2hSb3VuZChmYWxzZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlV2F2ZSgpOiB2b2lkIHtcbiAgICB0aGlzLndhdmVJbmRleCsrO1xuICAgIHRoaXMud2F2ZVNvcnRlZCA9IDA7XG4gICAgcGxheUxldmVsVXAoKTtcblxuICAgIGlmICghdGhpcy5lbmRsZXNzTW9kZSAmJiB0aGlzLndhdmVJbmRleCA+PSBXQVZFUy5sZW5ndGgpIHtcbiAgICAgIHRoaXMuZmluaXNoUm91bmQodHJ1ZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ2xlYXIgbGVmdG92ZXIgY29udmV5b3IgYm9va3MgZ2VudGx5IGFuZCBsb2FkIG5leHQgd2F2ZSdzIGd1aWRlIHdvcmRzXG4gICAgdGhpcy5jbGVhckJvb2tzKCk7XG4gICAgY29uc3QgbmV4dFdhdmUgPSB0aGlzLmdldEN1cnJlbnRXYXZlKCk7XG4gICAgdGhpcy5idWlsZFdhdmVCYXlzKG5leHRXYXZlKTtcbiAgICB0aGlzLnJlZmlsbFdvcmRCYWcobmV4dFdhdmUpO1xuICAgIHRoaXMubGF5b3V0U2NlbmUodGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG4gICAgdGhpcy5zcGF3bkJvb2soMC4xMik7XG4gICAgdGhpcy5zcGF3blRpbWVyID0gbmV4dFdhdmUuc3Bhd25JbnRlcnZhbCAqIDAuODU7XG4gICAgdGhpcy5zaG93RXZlbnRCYW5uZXIoXG4gICAgICBgV2F2ZSAke25leHRXYXZlLndhdmVOdW1iZXJ9OiAke25leHRXYXZlLnRpdGxlfSAoJHtuZXh0V2F2ZS5za2lsbExhYmVsfSlgLFxuICAgICAgMHg1YzdjNGUsXG4gICAgICAyLjhcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hSb3VuZCh2aWN0b3J5OiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW4gPSB2aWN0b3J5ID8gJ3ZpY3RvcnknIDogJ2dhbWVvdmVyJztcbiAgICB0aGlzLmNsZWFyQm9va3MoKTtcbiAgICB0aGlzLmxlbnNDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5sb3VwZUNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIGNvbnN0IGFjY3VyYWN5ID1cbiAgICAgIHRoaXMuYXR0ZW1wdHMgPiAwID8gTWF0aC5yb3VuZCgodGhpcy5ib29rc1NvcnRlZCAvIHRoaXMuYXR0ZW1wdHMpICogMTAwKSA6IDEwMDtcbiAgICBjb25zdCBoaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLnNjb3JlLCB0aGlzLmNhbGxiYWNrcz8uZ2V0SGlnaFNjb3JlKCkgPz8gMCk7XG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uSGlnaFNjb3JlKGhpZ2hTY29yZSk7XG5cbiAgICB0aGlzLmNhbGxiYWNrcz8ub25TdW1tYXJ5KHtcbiAgICAgIHZpY3RvcnksXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGJlc3RTdHJlYWs6IHRoaXMuYmVzdFN0cmVhayxcbiAgICAgIGJvb2tzU29ydGVkOiB0aGlzLmJvb2tzU29ydGVkLFxuICAgICAgYWNjdXJhY3ksXG4gICAgICB3YXZlUmVhY2hlZDogTWF0aC5taW4odGhpcy53YXZlSW5kZXggKyAxLCB0aGlzLmVuZGxlc3NNb2RlID8gOTkgOiBXQVZFUy5sZW5ndGgpLFxuICAgICAgaGlnaFNjb3JlLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBhZGRTaGVsdmVkQm9va1NwaW5lKGJheTogU2hlbGZCYXlWaXN1YWwsIGNvdmVyRnJhbWU6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHBhbGV0dGUgPSBbMHg4YjJmMzUsIDB4NWM3YzUyLCAweDNmNmQ3ZCwgMHhjOTgyMmNdO1xuICAgIGNvbnN0IGNvbG9yID0gcGFsZXR0ZVtjb3ZlckZyYW1lICUgcGFsZXR0ZS5sZW5ndGhdO1xuICAgIGNvbnN0IGlkeCA9IGJheS5zb3J0ZWRDb3VudDtcbiAgICBiYXkuc29ydGVkQ291bnQrKztcblxuICAgIGNvbnN0IG1heFZpc2libGUgPSA3O1xuICAgIGNvbnN0IHNsb3QgPSBpZHggJSBtYXhWaXNpYmxlO1xuICAgIGNvbnN0IGNvbE9mZnNldCA9IChzbG90IC0gKG1heFZpc2libGUgLSAxKSAvIDIpICogMTQ7XG4gICAgY29uc3Qgc3BpbmUgPSB0aGlzLmFkZC5yZWN0YW5nbGUoY29sT2Zmc2V0LCAtNCwgMTEsIDM0LCBjb2xvciwgMSk7XG4gICAgc3BpbmUuc2V0U3Ryb2tlU3R5bGUoMS41LCAweGYyY2Y3ZSwgMC45KTtcbiAgICBiYXkuc2hlbGZCb29rc0NvbnRhaW5lci5hZGQoc3BpbmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZGRGbG9hdGluZ01hZ2ljU3RhY2soKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZmxvYXRpbmdTdGFja3MubGVuZ3RoID49IDYpIHJldHVybjtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHRoaXMubGlicmFyaWFuLngsIHRoaXMubGlicmFyaWFuWSAtIDIwLCAnbWFnaWNfc3RhY2snKVxuICAgICAgLnNldFNjYWxlKHRoaXMudmlld0ggPCA0ODAgPyAwLjE2IDogMC4yMilcbiAgICAgIC5zZXREZXB0aCgxOSk7XG4gICAgdGhpcy5mbG9hdGluZ1N0YWNrcy5wdXNoKHtcbiAgICAgIHNwcml0ZSxcbiAgICAgIGFuZ2xlOiB0aGlzLmZsb2F0aW5nU3RhY2tzLmxlbmd0aCAqIDEuMSxcbiAgICAgIHJhZGl1c1g6IDcwLFxuICAgICAgcmFkaXVzWTogMTYsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyRmxvYXRpbmdTdGFja3MoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBmcyBvZiB0aGlzLmZsb2F0aW5nU3RhY2tzKSB7XG4gICAgICBmcy5zcHJpdGUuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmZsb2F0aW5nU3RhY2tzID0gW107XG4gIH1cblxuICBwcml2YXRlIGNsZWFyQm9va3MoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYm9va3MpIHtcbiAgICAgIGIuY29udGFpbmVyLmRlc3Ryb3kodHJ1ZSk7XG4gICAgfVxuICAgIHRoaXMuYm9va3MgPSBbXTtcbiAgICB0aGlzLmFjdGl2ZUJvb2tJZCA9IG51bGw7XG4gICAgdGhpcy5kcmFnZ2VkQm9vayA9IG51bGw7XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3BhcmtsZXMoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IChNYXRoLlBJICogMiAqIGkpIC8gY291bnQgKyBNYXRoLnJhbmRvbSgpICogMC40O1xuICAgICAgY29uc3QgZGlzdCA9IDI4ICsgTWF0aC5yYW5kb20oKSAqIDQ0O1xuICAgICAgY29uc3Qgc3RhciA9IHRoaXMuYWRkXG4gICAgICAgIC5jaXJjbGUoeCwgeSwgMyArIE1hdGgucmFuZG9tKCkgKiAzLCBpICUgMiA9PT0gMCA/IDB4ZmZlNjgwIDogMHhmZmZmZmYsIDEpXG4gICAgICAgIC5zZXREZXB0aCgzNSk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBzdGFyLFxuICAgICAgICB4OiB4ICsgTWF0aC5jb3MoYW5nKSAqIGRpc3QsXG4gICAgICAgIHk6IHkgKyBNYXRoLnNpbihhbmcpICogZGlzdCAtIDE0LFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgc2NhbGU6IDAuMixcbiAgICAgICAgZHVyYXRpb246IDQyMCArIE1hdGgucmFuZG9tKCkgKiAxODAsXG4gICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gc3Rhci5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdTY29yZSh4OiBudW1iZXIsIHk6IG51bWJlciwgdGV4dDogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoeCwgeSwgdGV4dCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmNGI4JyxcbiAgICAgICAgc3Ryb2tlOiAnIzRlMjcwZCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgzNik7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogbGFiZWwsXG4gICAgICB5OiB5IC0gNDIsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiA3NTAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiBsYWJlbC5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICAvKipcbiAgICogQW5pbWF0ZWQgTWFnbmlmeWluZyBMZW5zOlxuICAgKiBXaGVuZXZlciB0aGUgYWN0aXZlIGJvb2sgdGllcyB3aXRoIHRoZSBzZWxlY3RlZCBiYXkncyBndWlkZSB3b3JkcyBvbiBhdCBsZWFzdFxuICAgKiB0aGUgMXN0IGxldHRlciAob3IgYW55IHRpbWUgYSBXYXZlIDIrIHRpZS1icmVha2VyIGJvb2sgaXMgYWN0aXZlKSwgdGhlIGJyYXNzXG4gICAqIG1hZ25pZnlpbmcgbGVucyBzbW9vdGhseSB6b29tcyBvbnRvIHRoZSBleGFjdCBkZWNpZGluZyBsZXR0ZXIgY29sdW1uICgybmQsXG4gICAqIDNyZCwgb3IgNHRoIGxldHRlcikgYW5kIGhpZ2hsaWdodHMgaXQhXG4gICAqL1xuICBwcml2YXRlIHVwZGF0ZU1hZ25pZnlpbmdMZW5zKHBsYXlTZnhPbkNoYW5nZTogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmxlbnNDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLmxvdXBlQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuZ2V0QWN0aXZlQm9vaygpO1xuICAgIGNvbnN0IGJheSA9IHRoaXMuYmF5c1t0aGlzLnNlbGVjdGVkQmF5XTtcbiAgICBpZiAoIWFjdGl2ZSB8fCAhYmF5KSB7XG4gICAgICB0aGlzLmxlbnNDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLmxvdXBlQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGluZm86IERlY2lkaW5nSW5mbyA9IGZpbmREZWNpZGluZ0luZm8oYWN0aXZlLndvcmQsIGJheS5kZWYpO1xuICAgIGNvbnN0IGlzVGllID0gaW5mby50aWVMZW5ndGggPj0gMTtcblxuICAgIHRoaXMubGVuc0NvbnRhaW5lci5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMubG91cGVDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgIC8vIFBvc2l0aW9uIGJyYXNzIG1hZ25pZnlpbmcgZ2xhc3Mgb3ZlciB0aGUgc2VsZWN0ZWQgYmF5J3MgZ3VpZGUgd29yZHNcbiAgICBjb25zdCB0YXJnZXRMZW5zWCA9IGJheS54ICsgYmF5LncgKiAwLjI4O1xuICAgIGNvbnN0IHRhcmdldExlbnNZID0gYmF5LnkgKyBiYXkuaCAqIDAuMzQ7XG4gICAgaWYgKHRoaXMubGVuc0NvbnRhaW5lci54ID09PSAwICYmIHRoaXMubGVuc0NvbnRhaW5lci55ID09PSAwKSB7XG4gICAgICB0aGlzLmxlbnNDb250YWluZXIuc2V0UG9zaXRpb24odGFyZ2V0TGVuc1gsIHRhcmdldExlbnNZKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5sZW5zQ29udGFpbmVyLnggKz0gKHRhcmdldExlbnNYIC0gdGhpcy5sZW5zQ29udGFpbmVyLngpICogMC4yNDtcbiAgICAgIHRoaXMubGVuc0NvbnRhaW5lci55ICs9ICh0YXJnZXRMZW5zWSAtIHRoaXMubGVuc0NvbnRhaW5lci55KSAqIDAuMjQ7XG4gICAgfVxuXG4gICAgLy8gUG9zaXRpb24gdGhlIERlY2lkaW5nIExldHRlciBMb3VwZSBjbGVhbmx5IGJldHdlZW4gc2hlbHZlcyBhbmQgY29udmV5b3JcbiAgICBjb25zdCBsb3VwZVggPSBQaGFzZXIuTWF0aC5DbGFtcChiYXkueCwgMTU1LCB0aGlzLnZpZXdXIC0gMTU1KTtcbiAgICBjb25zdCBsb3VwZVkgPSAodGhpcy5zaGVsZlkgKyB0aGlzLnNoZWxmSCAvIDIgKyB0aGlzLmNvbnZleW9yWSAtIHRoaXMuY29udmV5b3JIIC8gMikgLyAyO1xuICAgIHRoaXMubG91cGVDb250YWluZXIuc2V0UG9zaXRpb24obG91cGVYLCBsb3VwZVkpO1xuXG4gICAgY29uc3Qgc2lnID0gYCR7YWN0aXZlLndvcmR9fCR7YmF5LmRlZi5sZWZ0R3VpZGV9fCR7YmF5LmRlZi5yaWdodEd1aWRlfXwke2luZm8uY29sdW1uSW5kZXh9YDtcbiAgICBpZiAoc2lnID09PSB0aGlzLmxhc3RMZW5zU2lnbmF0dXJlKSByZXR1cm47XG4gICAgdGhpcy5sYXN0TGVuc1NpZ25hdHVyZSA9IHNpZztcblxuICAgIGlmIChwbGF5U2Z4T25DaGFuZ2UgJiYgaXNUaWUpIHtcbiAgICAgIHBsYXlMZW5zKCk7XG4gICAgfVxuXG4gICAgLy8gUG9wIHpvb20gYW5pbWF0aW9uIG9uIHRoZSBicmFzcyBsZW5zIChzdHJvbmdlciB6b29tIG9uIHRpZS1icmVha2VycyEpXG4gICAgY29uc3QgYmFzZUxlbnNTY2FsZSA9ICh0aGlzLnZpZXdIIDwgNDgwID8gMC4yMiA6IDAuMykgKiAoaXNUaWUgPyAxLjEyIDogMC45NCk7XG4gICAgdGhpcy5sZW5zQ29udGFpbmVyLnNldFNjYWxlKGJhc2VMZW5zU2NhbGUgKiAwLjc2KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5sZW5zQ29udGFpbmVyLFxuICAgICAgc2NhbGVYOiBiYXNlTGVuc1NjYWxlLFxuICAgICAgc2NhbGVZOiBiYXNlTGVuc1NjYWxlLFxuICAgICAgZHVyYXRpb246IDIxMCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgdGhpcy5yZWJ1aWxkTG91cGVDb250ZW50KGFjdGl2ZS53b3JkLCBpbmZvKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZExvdXBlQ29udGVudCh3b3JkOiBzdHJpbmcsIGluZm86IERlY2lkaW5nSW5mbyk6IHZvaWQge1xuICAgIHRoaXMubG91cGVMZXR0ZXJzQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcblxuICAgIGNvbnN0IGNvbXBhY3QgPSB0aGlzLnZpZXdIIDwgNDgwO1xuICAgIGNvbnN0IGNvbCA9IGluZm8uY29sdW1uSW5kZXg7XG4gICAgY29uc3Qgb3JkID0gb3JkaW5hbExhYmVsKGNvbCkudG9VcHBlckNhc2UoKTtcbiAgICBjb25zdCBpc1RpZSA9IGluZm8udGllTGVuZ3RoID49IDE7XG4gICAgdGhpcy5sb3VwZVRpdGxlLnNldFRleHQoXG4gICAgICBpc1RpZSA/IGBNQUdOSUZJRVIgXHUwMEI3ICR7b3JkfSBMRVRURVIgVElFLUJSRUFLRVJgIDogYE1BR05JRklFUiBcdTAwQjcgJHtvcmR9IExFVFRFUiBDSEVDS2BcbiAgICApO1xuICAgIHRoaXMubG91cGVUaXRsZS5zZXRGb250U2l6ZShjb21wYWN0ID8gMTAgOiAxMik7XG5cbiAgICBjb25zdCBtYXhMZXR0ZXJzID0gTWF0aC5tYXgod29yZC5sZW5ndGgsIGluZm8uY29tcGFyZUd1aWRlLmxlbmd0aCk7XG4gICAgY29uc3QgY2VsbFcgPSBjb21wYWN0ID8gMTggOiAyMjtcbiAgICBjb25zdCB0b3RhbFcgPSBtYXhMZXR0ZXJzICogY2VsbFc7XG4gICAgY29uc3Qgc3RhcnRYID0gLXRvdGFsVyAvIDIgKyBjZWxsVyAvIDI7XG4gICAgY29uc3Qgcm93VG9wWSA9IGNvbXBhY3QgPyAtMTAgOiAtMTI7XG4gICAgY29uc3Qgcm93Qm90WSA9IGNvbXBhY3QgPyAxMiA6IDE1O1xuXG4gICAgY29uc3QgcGFuZWxXID0gTWF0aC5tYXgoY29tcGFjdCA/IDIxMCA6IDI1NCwgdG90YWxXICsgOTYpO1xuICAgIGNvbnN0IHBhbmVsSCA9IGNvbXBhY3QgPyA2NCA6IDc4O1xuXG4gICAgdGhpcy5sb3VwZUJnLmNsZWFyKCk7XG4gICAgdGhpcy5sb3VwZUJnLmZpbGxTdHlsZSgweDNhMjAwZSwgMC45NCk7XG4gICAgdGhpcy5sb3VwZUJnLmZpbGxSb3VuZGVkUmVjdCgtcGFuZWxXIC8gMiwgLXBhbmVsSCAvIDIsIHBhbmVsVywgcGFuZWxILCAxNCk7XG4gICAgdGhpcy5sb3VwZUJnLmxpbmVTdHlsZSgyLjUsIDB4ZjJjZjdlLCAxKTtcbiAgICB0aGlzLmxvdXBlQmcuc3Ryb2tlUm91bmRlZFJlY3QoLXBhbmVsVyAvIDIsIC1wYW5lbEggLyAyLCBwYW5lbFcsIHBhbmVsSCwgMTQpO1xuICAgIHRoaXMubG91cGVUaXRsZS5zZXRZKC1wYW5lbEggLyAyICsgKGNvbXBhY3QgPyAxMSA6IDEzKSk7XG5cbiAgICAvLyBIaWdobGlnaHQgY29sdW1uIGJveCBiZWhpbmQgZGVjaWRpbmcgbGV0dGVyXG4gICAgY29uc3QgY29sWCA9IHN0YXJ0WCArIGNvbCAqIGNlbGxXICsgMTg7XG4gICAgY29uc3QgY29sR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb2xHZnguZmlsbFN0eWxlKDB4ZjViODNkLCAwLjMyKTtcbiAgICBjb2xHZnguZmlsbFJvdW5kZWRSZWN0KGNvbFggLSBjZWxsVyAvIDIgLSAyLCByb3dUb3BZIC0gMTEsIGNlbGxXICsgNCwgcm93Qm90WSAtIHJvd1RvcFkgKyAyMiwgNik7XG4gICAgY29sR2Z4LmxpbmVTdHlsZSgyLCAweGZmZTQ4NCwgMSk7XG4gICAgY29sR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KFxuICAgICAgY29sWCAtIGNlbGxXIC8gMiAtIDIsXG4gICAgICByb3dUb3BZIC0gMTEsXG4gICAgICBjZWxsVyArIDQsXG4gICAgICByb3dCb3RZIC0gcm93VG9wWSArIDIyLFxuICAgICAgNlxuICAgICk7XG4gICAgdGhpcy5sb3VwZUxldHRlcnNDb250YWluZXIuYWRkKGNvbEdmeCk7XG5cbiAgICBjb25zdCByb3dUYWdTdHlsZTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEwcHgnIDogJzExcHgnLFxuICAgICAgY29sb3I6ICcjZDljMDk1JyxcbiAgICB9O1xuICAgIGNvbnN0IGJvb2tUYWcgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoc3RhcnRYIC0gMjQsIHJvd1RvcFksICdCT09LJywgcm93VGFnU3R5bGUpXG4gICAgICAuc2V0T3JpZ2luKDEsIDAuNSk7XG4gICAgY29uc3QgZ3VpZGVUYWcgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoc3RhcnRYIC0gMjQsIHJvd0JvdFksICdHVUlERScsIHJvd1RhZ1N0eWxlKVxuICAgICAgLnNldE9yaWdpbigxLCAwLjUpO1xuICAgIHRoaXMubG91cGVMZXR0ZXJzQ29udGFpbmVyLmFkZChbYm9va1RhZywgZ3VpZGVUYWddKTtcblxuICAgIGNvbnN0IHJvd3MgPSBbXG4gICAgICB7IHN0cjogd29yZC50b1VwcGVyQ2FzZSgpLCB5OiByb3dUb3BZIH0sXG4gICAgICB7IHN0cjogaW5mby5jb21wYXJlR3VpZGUudG9VcHBlckNhc2UoKSwgeTogcm93Qm90WSB9LFxuICAgIF07XG5cbiAgICBmb3IgKGNvbnN0IHJvdyBvZiByb3dzKSB7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHJvdy5zdHIubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgY29uc3QgaXNEZWNpZGluZyA9IGkgPT09IGNvbDtcbiAgICAgICAgY29uc3QgaXNUaWVkID0gaSA8IGNvbDtcbiAgICAgICAgY29uc3QgY2ggPSB0aGlzLmFkZFxuICAgICAgICAgIC50ZXh0KHN0YXJ0WCArIGkgKiBjZWxsVyArIDE4LCByb3cueSwgcm93LnN0cltpXSwge1xuICAgICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gKGlzRGVjaWRpbmcgPyAnMTZweCcgOiAnMTNweCcpIDogaXNEZWNpZGluZyA/ICcxOXB4JyA6ICcxNXB4JyxcbiAgICAgICAgICAgIGNvbG9yOiBpc0RlY2lkaW5nID8gJyNmZmU4N2MnIDogaXNUaWVkID8gJyNhN2Q4YTEnIDogJyNmN2VhZDAnLFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgICB0aGlzLmxvdXBlTGV0dGVyc0NvbnRhaW5lci5hZGQoY2gpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBJbnB1dHMoKTogdm9pZCB7XG4gICAgdGhpcy5rZXlEb3duQm91bmQgPSAoZXY6IEtleWJvYXJkRXZlbnQpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgICBjb25zdCBrZXkgPSBldi5rZXk7XG4gICAgICBpZiAoa2V5ID09PSAnQXJyb3dMZWZ0JyB8fCBrZXkgPT09ICdhJyB8fCBrZXkgPT09ICdBJykge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB1bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnNlbGVjdEJheSgodGhpcy5zZWxlY3RlZEJheSAtIDEgKyB0aGlzLmJheXMubGVuZ3RoKSAlIHRoaXMuYmF5cy5sZW5ndGgsIHRydWUpO1xuICAgICAgfSBlbHNlIGlmIChrZXkgPT09ICdBcnJvd1JpZ2h0JyB8fCBrZXkgPT09ICdkJyB8fCBrZXkgPT09ICdEJykge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB1bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnNlbGVjdEJheSgodGhpcy5zZWxlY3RlZEJheSArIDEpICUgdGhpcy5iYXlzLmxlbmd0aCwgdHJ1ZSk7XG4gICAgICB9IGVsc2UgaWYgKFxuICAgICAgICBrZXkgPT09ICcgJyB8fFxuICAgICAgICBrZXkgPT09ICdFbnRlcicgfHxcbiAgICAgICAga2V5ID09PSAnQXJyb3dVcCcgfHxcbiAgICAgICAga2V5ID09PSAndycgfHxcbiAgICAgICAga2V5ID09PSAnVydcbiAgICAgICkge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB1bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnBsYWNlQWN0aXZlQm9va0luQmF5KHRoaXMuc2VsZWN0ZWRCYXkpO1xuICAgICAgfSBlbHNlIGlmIChrZXkgPj0gJzEnICYmIGtleSA8PSAnNCcpIHtcbiAgICAgICAgY29uc3QgaWR4ID0gcGFyc2VJbnQoa2V5LCAxMCkgLSAxO1xuICAgICAgICBpZiAoaWR4IDwgdGhpcy5iYXlzLmxlbmd0aCkge1xuICAgICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgICB0aGlzLnBsYWNlQWN0aXZlQm9va0luQmF5KGlkeCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoa2V5ID09PSAnbScgfHwga2V5ID09PSAnTScpIHtcbiAgICAgICAgdG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICAgIH1cbiAgICB9O1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdGhpcy5rZXlEb3duQm91bmQpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb2xsR2FtZXBhZChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZ2FtZXBhZENvb2xkb3duID4gMCkge1xuICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLmdhbWVwYWRDb29sZG93biAtIGR0KTtcbiAgICB9XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpIDogW107XG4gICAgY29uc3QgcGFkID0gcGFkcz8uWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICBjb25zdCBheGlzWCA9IHBhZC5heGVzPy5bMF0gPz8gMDtcbiAgICBjb25zdCBsZWZ0ID0gYXhpc1ggPCAtMC41IHx8IHBhZC5idXR0b25zPy5bMTRdPy5wcmVzc2VkO1xuICAgIGNvbnN0IHJpZ2h0ID0gYXhpc1ggPiAwLjUgfHwgcGFkLmJ1dHRvbnM/LlsxNV0/LnByZXNzZWQ7XG4gICAgaWYgKHRoaXMuZ2FtZXBhZENvb2xkb3duIDw9IDApIHtcbiAgICAgIGlmIChsZWZ0KSB7XG4gICAgICAgIHRoaXMuc2VsZWN0QmF5KCh0aGlzLnNlbGVjdGVkQmF5IC0gMSArIHRoaXMuYmF5cy5sZW5ndGgpICUgdGhpcy5iYXlzLmxlbmd0aCwgdHJ1ZSk7XG4gICAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4yO1xuICAgICAgfSBlbHNlIGlmIChyaWdodCkge1xuICAgICAgICB0aGlzLnNlbGVjdEJheSgodGhpcy5zZWxlY3RlZEJheSArIDEpICUgdGhpcy5iYXlzLmxlbmd0aCwgdHJ1ZSk7XG4gICAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4yO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IGFQcmVzc2VkID0gQm9vbGVhbihwYWQuYnV0dG9ucz8uWzBdPy5wcmVzc2VkKTtcbiAgICBpZiAoYVByZXNzZWQgJiYgIXRoaXMubGFzdEdhbWVwYWRBKSB7XG4gICAgICB0aGlzLnBsYWNlQWN0aXZlQm9va0luQmF5KHRoaXMuc2VsZWN0ZWRCYXkpO1xuICAgIH1cbiAgICB0aGlzLmxhc3RHYW1lcGFkQSA9IGFQcmVzc2VkO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRTY2VuZSh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudmlld1cgPSBNYXRoLm1heCgzMjAsIHcpO1xuICAgIHRoaXMudmlld0ggPSBNYXRoLm1heCgyNDAsIGgpO1xuICAgIGNvbnN0IGNvbXBhY3QgPSB0aGlzLnZpZXdIIDwgNDgwO1xuXG4gICAgLy8gQ292ZXIgYmFja2dyb3VuZCBjbGVhbmx5XG4gICAgaWYgKHRoaXMuYmdJbWFnZSkge1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHRoaXMudmlld1cgLyAyLCB0aGlzLnZpZXdIIC8gMik7XG4gICAgICBjb25zdCBzY2FsZSA9IE1hdGgubWF4KHRoaXMudmlld1cgLyAyMDQ4LCB0aGlzLnZpZXdIIC8gMTAyNCk7XG4gICAgICB0aGlzLmJnSW1hZ2Uuc2V0U2NhbGUoc2NhbGUpO1xuICAgIH1cblxuICAgIC8vIFNvZnQgd2FybSBzdW5iZWFtIG92ZXJsYXlcbiAgICB0aGlzLnN1bmJlYW1HZnguY2xlYXIoKTtcbiAgICB0aGlzLnN1bmJlYW1HZnguZmlsbFN0eWxlKDB4ZmZlOWE2LCAwLjA4KTtcbiAgICB0aGlzLnN1bmJlYW1HZnguYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5zdW5iZWFtR2Z4Lm1vdmVUbygwLCAwKTtcbiAgICB0aGlzLnN1bmJlYW1HZngubGluZVRvKHRoaXMudmlld1cgKiAwLjM0LCAwKTtcbiAgICB0aGlzLnN1bmJlYW1HZngubGluZVRvKHRoaXMudmlld1cgKiAwLjYyLCB0aGlzLnZpZXdIKTtcbiAgICB0aGlzLnN1bmJlYW1HZngubGluZVRvKHRoaXMudmlld1cgKiAwLjIsIHRoaXMudmlld0gpO1xuICAgIHRoaXMuc3VuYmVhbUdmeC5jbG9zZVBhdGgoKTtcbiAgICB0aGlzLnN1bmJlYW1HZnguZmlsbFBhdGgoKTtcblxuICAgIC8vIFZlcnRpY2FsIHJoeXRobVxuICAgIGNvbnN0IGh1ZEggPSBjb21wYWN0ID8gNDggOiA2MDtcbiAgICB0aGlzLnNoZWxmSCA9IGNvbXBhY3QgPyBNYXRoLm1heCg5MiwgdGhpcy52aWV3SCAqIDAuMjQpIDogTWF0aC5taW4oMTUwLCB0aGlzLnZpZXdIICogMC4yMSk7XG4gICAgdGhpcy5zaGVsZlkgPSBodWRIICsgKGNvbXBhY3QgPyAzMiA6IDUyKSArIHRoaXMuc2hlbGZIIC8gMjtcblxuICAgIHRoaXMuY29udmV5b3JIID0gY29tcGFjdCA/IDg0IDogMTE0O1xuICAgIHRoaXMuY29udmV5b3JZID0gdGhpcy52aWV3SCAqIChjb21wYWN0ID8gMC43MiA6IDAuNjgpO1xuICAgIHRoaXMuY29udmV5b3JMZWZ0ID0gTWF0aC5tYXgoNDYsIHRoaXMudmlld1cgKiAwLjA2KTtcbiAgICB0aGlzLmNvbnZleW9yUmlnaHQgPSB0aGlzLnZpZXdXIC0gTWF0aC5tYXgoODIsIHRoaXMudmlld1cgKiAwLjA5KTtcblxuICAgIHRoaXMubGlicmFyaWFuWSA9IHRoaXMudmlld0ggLSAoY29tcGFjdCA/IDM4IDogNjYpO1xuICAgIGlmICh0aGlzLmxpYnJhcmlhbikge1xuICAgICAgdGhpcy5saWJyYXJpYW4uc2V0U2NhbGUoY29tcGFjdCA/IDAuMjggOiAwLjQ0KTtcbiAgICAgIHRoaXMubGlicmFyaWFuLnkgPSB0aGlzLmxpYnJhcmlhblk7XG4gICAgfVxuXG4gICAgLy8gU2hlbGYgQmF5cyBob3Jpem9udGFsIGxheW91dFxuICAgIGNvbnN0IGJheUNvdW50ID0gdGhpcy5iYXlzLmxlbmd0aCB8fCAzO1xuICAgIGNvbnN0IG1hcmdpblggPSBNYXRoLm1heCgxOCwgdGhpcy52aWV3VyAqIDAuMDM1KTtcbiAgICBjb25zdCBnYXAgPSBjb21wYWN0ID8gMTAgOiAxODtcbiAgICBjb25zdCB0b3RhbFcgPSB0aGlzLnZpZXdXIC0gbWFyZ2luWCAqIDIgLSBnYXAgKiAoYmF5Q291bnQgLSAxKTtcbiAgICBjb25zdCBiYXlXID0gTWF0aC5taW4oMzQwLCB0b3RhbFcgLyBiYXlDb3VudCk7XG4gICAgY29uc3Qgcm93VyA9IGJheVcgKiBiYXlDb3VudCArIGdhcCAqIChiYXlDb3VudCAtIDEpO1xuICAgIGNvbnN0IHN0YXJ0WCA9ICh0aGlzLnZpZXdXIC0gcm93VykgLyAyICsgYmF5VyAvIDI7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuYmF5cy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgYmF5ID0gdGhpcy5iYXlzW2ldO1xuICAgICAgYmF5LncgPSBiYXlXO1xuICAgICAgYmF5LmggPSB0aGlzLnNoZWxmSDtcbiAgICAgIGJheS54ID0gc3RhcnRYICsgaSAqIChiYXlXICsgZ2FwKTtcbiAgICAgIGJheS55ID0gdGhpcy5zaGVsZlk7XG4gICAgICBiYXkuY29udGFpbmVyLnNldFBvc2l0aW9uKGJheS54LCBiYXkueSk7XG5cbiAgICAgIGNvbnN0IGJvb2tlbmRTY2FsZSA9IGNvbXBhY3QgPyAwLjE5IDogMC4yNjtcbiAgICAgIGNvbnN0IGJlT2Zmc2V0WCA9IGJheVcgLyAyIC0gKGNvbXBhY3QgPyAyMiA6IDMwKTtcbiAgICAgIGNvbnN0IGJlWSA9IC02O1xuICAgICAgYmF5LmxlZnRCb29rZW5kLnNldFBvc2l0aW9uKC1iZU9mZnNldFgsIGJlWSkuc2V0U2NhbGUoYm9va2VuZFNjYWxlKTtcbiAgICAgIGJheS5yaWdodEJvb2tlbmQuc2V0UG9zaXRpb24oYmVPZmZzZXRYLCBiZVkpLnNldFNjYWxlKGJvb2tlbmRTY2FsZSk7XG4gICAgICBiYXkubGVmdEdsb3cuc2V0UG9zaXRpb24oLWJlT2Zmc2V0WCwgYmVZIC0gNCkuc2V0UmFkaXVzKGNvbXBhY3QgPyAxNiA6IDIyKTtcbiAgICAgIGJheS5yaWdodEdsb3cuc2V0UG9zaXRpb24oYmVPZmZzZXRYLCBiZVkgLSA0KS5zZXRSYWRpdXMoY29tcGFjdCA/IDE2IDogMjIpO1xuXG4gICAgICBjb25zdCBndWlkZUZvbnRTaXplID1cbiAgICAgICAgYmF5VyA8IDE4NSA/IDEyIDogYmF5VyA8IDIzNSA/IDE0IDogY29tcGFjdCA/IDE0IDogMTc7XG4gICAgICBiYXkuZ3VpZGVUZXh0XG4gICAgICAgIC5zZXRGb250U2l6ZShndWlkZUZvbnRTaXplKVxuICAgICAgICAuc2V0UG9zaXRpb24oMCwgYmF5LmggLyAyIC0gKGNvbXBhY3QgPyAxNiA6IDIyKSk7XG4gICAgICBiYXkua2V5QmFkZ2Uuc2V0UG9zaXRpb24oLWJheVcgLyAyICsgMTYsIC1iYXkuaCAvIDIgKyAxNCk7XG4gICAgICBiYXkuaGl0Wm9uZS5zZXRTaXplKGJheVcsIGJheS5oKTtcbiAgICB9XG5cbiAgICB0aGlzLnJlZHJhd0FsbEJheXMoKTtcbiAgICB0aGlzLmRyYXdDb252ZXlvckZyYW1lKCk7XG4gICAgdGhpcy5kcmF3Q29udmV5b3JSb2xsZXJzKCk7XG4gICAgdGhpcy51cGRhdGVPdmVyZmxvd0JlbGwoKTtcbiAgICB0aGlzLmxheW91dEh1ZCgpO1xuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuXG4gICAgLy8gUmVwb3NpdGlvbiBhY3RpdmUgYm9va3Mgb24gcmVzaXplZCBiZWx0XG4gICAgY29uc3QgYmVsdFNwYW4gPSBNYXRoLm1heCgyMDAsIHRoaXMuY29udmV5b3JSaWdodCAtIHRoaXMuY29udmV5b3JMZWZ0KTtcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5ib29rcykge1xuICAgICAgaWYgKCFiLmRyYWdnaW5nKSB7XG4gICAgICAgIGIuY29udGFpbmVyLnggPSB0aGlzLmNvbnZleW9yTGVmdCArIGIucHJvZ3Jlc3MgKiBiZWx0U3BhbjtcbiAgICAgICAgYi5jb250YWluZXIueSA9IHRoaXMuY29udmV5b3JZICsgYi5sYW5lT2Zmc2V0O1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3QWxsQmF5cygpOiB2b2lkIHtcbiAgICBjb25zdCBjb21wYWN0ID0gdGhpcy52aWV3SCA8IDQ4MDtcbiAgICBmb3IgKGNvbnN0IGJheSBvZiB0aGlzLmJheXMpIHtcbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSBiYXkuaW5kZXggPT09IHRoaXMuc2VsZWN0ZWRCYXkgJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJztcbiAgICAgIGNvbnN0IHcgPSBiYXkudztcbiAgICAgIGNvbnN0IGggPSBiYXkuaDtcblxuICAgICAgYmF5LmJnR2Z4LmNsZWFyKCk7XG4gICAgICAvLyBXYXJtIGNhcnZlZCBvYWsgc2hlbGYgcmVjZXNzXG4gICAgICBiYXkuYmdHZnguZmlsbFN0eWxlKDB4NTIyZTE0LCAwLjkyKTtcbiAgICAgIGJheS5iZ0dmeC5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDE0KTtcbiAgICAgIGJheS5iZ0dmeC5maWxsU3R5bGUoMHg3NjQ1MWYsIDAuODUpO1xuICAgICAgYmF5LmJnR2Z4LmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIgKyA2LCAtaCAvIDIgKyA2LCB3IC0gMTIsIGggLSAoY29tcGFjdCA/IDM4IDogNDgpLCAxMCk7XG5cbiAgICAgIC8vIFBhcmNobWVudCBndWlkZS13b3JkIHBsYXF1ZSBhbG9uZyB0aGUgYm90dG9tIG9mIHRoZSBzaGVsZlxuICAgICAgY29uc3QgcGxhcXVlSCA9IGNvbXBhY3QgPyAyNiA6IDM0O1xuICAgICAgYmF5LmJnR2Z4LmZpbGxTdHlsZSgweGZkZjJkNCwgMC45Nyk7XG4gICAgICBiYXkuYmdHZnguZmlsbFJvdW5kZWRSZWN0KC13IC8gMiArIDgsIGggLyAyIC0gcGxhcXVlSCAtIDUsIHcgLSAxNiwgcGxhcXVlSCwgOCk7XG4gICAgICBiYXkuYmdHZngubGluZVN0eWxlKDIsIDB4Yzc5MjNkLCAwLjk1KTtcbiAgICAgIGJheS5iZ0dmeC5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIgKyA4LCBoIC8gMiAtIHBsYXF1ZUggLSA1LCB3IC0gMTYsIHBsYXF1ZUgsIDgpO1xuXG4gICAgICAvLyBPdXRlciBib3JkZXIgLyBzZWxlY3Rpb24gZ2xvd1xuICAgICAgYmF5LmhpZ2hsaWdodEdmeC5jbGVhcigpO1xuICAgICAgaWYgKGlzU2VsZWN0ZWQpIHtcbiAgICAgICAgYmF5LmhpZ2hsaWdodEdmeC5saW5lU3R5bGUoNCwgMHhmZmUwN2QsIDEpO1xuICAgICAgICBiYXkuaGlnaGxpZ2h0R2Z4LnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiAtIDIsIC1oIC8gMiAtIDIsIHcgKyA0LCBoICsgNCwgMTYpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYmF5LmhpZ2hsaWdodEdmeC5saW5lU3R5bGUoMi41LCAweGI1N2MzYSwgMC44NSk7XG4gICAgICAgIGJheS5oaWdobGlnaHRHZnguc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDE0KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdDb252ZXlvckZyYW1lKCk6IHZvaWQge1xuICAgIGNvbnN0IHggPSB0aGlzLmNvbnZleW9yTGVmdCAtIDE4O1xuICAgIGNvbnN0IHkgPSB0aGlzLmNvbnZleW9yWSAtIHRoaXMuY29udmV5b3JIIC8gMjtcbiAgICBjb25zdCB3ID0gdGhpcy5jb252ZXlvclJpZ2h0IC0gdGhpcy5jb252ZXlvckxlZnQgKyAzNjtcbiAgICBjb25zdCBoID0gdGhpcy5jb252ZXlvckg7XG5cbiAgICB0aGlzLmNvbnZleW9yR2Z4LmNsZWFyKCk7XG4gICAgLy8gRHJvcCBzaGFkb3dcbiAgICB0aGlzLmNvbnZleW9yR2Z4LmZpbGxTdHlsZSgweDIxMTEwNiwgMC40Mik7XG4gICAgdGhpcy5jb252ZXlvckdmeC5maWxsUm91bmRlZFJlY3QoeCArIDQsIHkgKyA4LCB3LCBoLCAxNik7XG4gICAgLy8gV2FybSBvYWsgcmFpbCBmcmFtZVxuICAgIHRoaXMuY29udmV5b3JHZnguZmlsbFN0eWxlKDB4NWIzMzE2LCAwLjk2KTtcbiAgICB0aGlzLmNvbnZleW9yR2Z4LmZpbGxSb3VuZGVkUmVjdCh4LCB5LCB3LCBoLCAxNCk7XG4gICAgLy8gSW5uZXIgYmVsdCBzdXJmYWNlXG4gICAgdGhpcy5jb252ZXlvckdmeC5maWxsU3R5bGUoMHgzYTIxMTAsIDAuOTYpO1xuICAgIHRoaXMuY29udmV5b3JHZnguZmlsbFJvdW5kZWRSZWN0KHggKyA4LCB5ICsgMTAsIHcgLSAxNiwgaCAtIDIwLCA4KTtcbiAgICAvLyBCcmFzcyByYWlsIHRyaW1cbiAgICB0aGlzLmNvbnZleW9yR2Z4LmxpbmVTdHlsZSgzLCAweGQ5YTk0YywgMC45Mik7XG4gICAgdGhpcy5jb252ZXlvckdmeC5zdHJva2VSb3VuZGVkUmVjdCh4LCB5LCB3LCBoLCAxNCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDb252ZXlvclJvbGxlcnMoKTogdm9pZCB7XG4gICAgY29uc3QgeDAgPSB0aGlzLmNvbnZleW9yTGVmdCAtIDY7XG4gICAgY29uc3QgeDEgPSB0aGlzLmNvbnZleW9yUmlnaHQgKyA2O1xuICAgIGNvbnN0IHlUb3AgPSB0aGlzLmNvbnZleW9yWSAtIHRoaXMuY29udmV5b3JIIC8gMiArIDEyO1xuICAgIGNvbnN0IHlCb3QgPSB0aGlzLmNvbnZleW9yWSArIHRoaXMuY29udmV5b3JIIC8gMiAtIDEyO1xuXG4gICAgdGhpcy5yb2xsZXJHZnguY2xlYXIoKTtcbiAgICB0aGlzLnJvbGxlckdmeC5saW5lU3R5bGUoMiwgMHg3MDQ0MjIsIDAuNyk7XG4gICAgZm9yIChsZXQgeCA9IHgwICsgdGhpcy5yb2xsZXJPZmZzZXQ7IHggPCB4MTsgeCArPSAzNikge1xuICAgICAgdGhpcy5yb2xsZXJHZnguYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLnJvbGxlckdmeC5tb3ZlVG8oeCwgeVRvcCk7XG4gICAgICB0aGlzLnJvbGxlckdmeC5saW5lVG8oeCwgeUJvdCk7XG4gICAgICB0aGlzLnJvbGxlckdmeC5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIGdvbGRlbiBndWlkZSBjaGV2cm9uc1xuICAgIHRoaXMucm9sbGVyR2Z4LmxpbmVTdHlsZSgyLCAweGU4YmQ2MywgMC4zNSk7XG4gICAgZm9yIChsZXQgeCA9IHgwICsgKCh0aGlzLnJvbGxlck9mZnNldCAqIDIpICUgMTA4KTsgeCA8IHgxIC0gMTQ7IHggKz0gMTA4KSB7XG4gICAgICB0aGlzLnJvbGxlckdmeC5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMucm9sbGVyR2Z4Lm1vdmVUbyh4LCB0aGlzLmNvbnZleW9yWSAtIDEyKTtcbiAgICAgIHRoaXMucm9sbGVyR2Z4LmxpbmVUbyh4ICsgMTAsIHRoaXMuY29udmV5b3JZKTtcbiAgICAgIHRoaXMucm9sbGVyR2Z4LmxpbmVUbyh4LCB0aGlzLmNvbnZleW9yWSArIDEyKTtcbiAgICAgIHRoaXMucm9sbGVyR2Z4LnN0cm9rZVBhdGgoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxheW91dEh1ZCgpOiB2b2lkIHtcbiAgICBjb25zdCBjb21wYWN0ID0gdGhpcy52aWV3SCA8IDQ4MDtcbiAgICBjb25zdCBwYWRUb3AgPSBjb21wYWN0ID8gOCA6IDEyO1xuICAgIGNvbnN0IGxlZnRTYWZlID0gY29tcGFjdCA/IDY0IDogMTY7IC8vIEtlZXAgdG9wLWxlZnQgY2xlYXIgb24gbW9iaWxlIGhvc3QgUGxheSBtZW51XG4gICAgY29uc3QgcmlnaHRTYWZlID0gMTY7XG4gICAgY29uc3QgcGxhdGVIID0gY29tcGFjdCA/IDM4IDogNDg7XG5cbiAgICAvLyBMZWZ0IHBsYXRlOiBTY29yZSAmIFN0cmVha1xuICAgIGNvbnN0IGxlZnRXID0gY29tcGFjdCA/IDIwMCA6IDI1MDtcbiAgICB0aGlzLmh1ZExlZnRCZy5jbGVhcigpO1xuICAgIHRoaXMuaHVkTGVmdEJnLmZpbGxTdHlsZSgweDNhMjAwZSwgMC44OCk7XG4gICAgdGhpcy5odWRMZWZ0QmcuZmlsbFJvdW5kZWRSZWN0KGxlZnRTYWZlLCBwYWRUb3AsIGxlZnRXLCBwbGF0ZUgsIDEyKTtcbiAgICB0aGlzLmh1ZExlZnRCZy5saW5lU3R5bGUoMiwgMHhkNGE1NGMsIDAuOSk7XG4gICAgdGhpcy5odWRMZWZ0Qmcuc3Ryb2tlUm91bmRlZFJlY3QobGVmdFNhZmUsIHBhZFRvcCwgbGVmdFcsIHBsYXRlSCwgMTIpO1xuXG4gICAgdGhpcy5zY29yZVRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/IDE0IDogMTgpLnNldFBvc2l0aW9uKGxlZnRTYWZlICsgMTIsIHBhZFRvcCArIChjb21wYWN0ID8gNCA6IDYpKTtcbiAgICB0aGlzLnN0cmVha1RleHRcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gMTIgOiAxNClcbiAgICAgIC5zZXRQb3NpdGlvbihsZWZ0U2FmZSArIDEyLCBwYWRUb3AgKyAoY29tcGFjdCA/IDIwIDogMjcpKTtcblxuICAgIC8vIENlbnRlciBwbGF0ZTogV2F2ZSAmIFByb2dyZXNzXG4gICAgY29uc3QgY2VudGVyVyA9IGNvbXBhY3QgPyAyNDAgOiAzMjA7XG4gICAgY29uc3QgY2VudGVyWCA9IHRoaXMudmlld1cgLyAyO1xuICAgIHRoaXMuaHVkQ2VudGVyQmcuY2xlYXIoKTtcbiAgICB0aGlzLmh1ZENlbnRlckJnLmZpbGxTdHlsZSgweDNhMjAwZSwgMC44OCk7XG4gICAgdGhpcy5odWRDZW50ZXJCZy5maWxsUm91bmRlZFJlY3QoY2VudGVyWCAtIGNlbnRlclcgLyAyLCBwYWRUb3AsIGNlbnRlclcsIHBsYXRlSCwgMTIpO1xuICAgIHRoaXMuaHVkQ2VudGVyQmcubGluZVN0eWxlKDIsIDB4ZDRhNTRjLCAwLjkpO1xuICAgIHRoaXMuaHVkQ2VudGVyQmcuc3Ryb2tlUm91bmRlZFJlY3QoY2VudGVyWCAtIGNlbnRlclcgLyAyLCBwYWRUb3AsIGNlbnRlclcsIHBsYXRlSCwgMTIpO1xuXG4gICAgdGhpcy53YXZlVGV4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gMTMgOiAxNikuc2V0UG9zaXRpb24oY2VudGVyWCwgcGFkVG9wICsgKGNvbXBhY3QgPyAxMiA6IDE2KSk7XG4gICAgdGhpcy5wcm9ncmVzc1RleHRcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gMTEgOiAxMylcbiAgICAgIC5zZXRQb3NpdGlvbihjZW50ZXJYLCBwYWRUb3AgKyAoY29tcGFjdCA/IDI4IDogMzUpKTtcblxuICAgIC8vIFJpZ2h0IHBsYXRlOiBMaXZlcyArIE11dGUgYnV0dG9uICg0NHg0NCB0YXAgdGFyZ2V0KVxuICAgIGNvbnN0IG11dGVTaXplID0gNDQ7XG4gICAgY29uc3QgbXV0ZVggPSB0aGlzLnZpZXdXIC0gcmlnaHRTYWZlIC0gbXV0ZVNpemUgLyAyO1xuICAgIGNvbnN0IG11dGVZID0gcGFkVG9wICsgcGxhdGVIIC8gMjtcblxuICAgIHRoaXMubXV0ZUJ0bkJnLmNsZWFyKCk7XG4gICAgdGhpcy5tdXRlQnRuQmcuZmlsbFN0eWxlKDB4NGIyYTEzLCAwLjkyKTtcbiAgICB0aGlzLm11dGVCdG5CZy5maWxsUm91bmRlZFJlY3QobXV0ZVggLSBtdXRlU2l6ZSAvIDIsIG11dGVZIC0gbXV0ZVNpemUgLyAyLCBtdXRlU2l6ZSwgbXV0ZVNpemUsIDEwKTtcbiAgICB0aGlzLm11dGVCdG5CZy5saW5lU3R5bGUoMiwgMHhkNGE1NGMsIDAuOTUpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KG11dGVYIC0gbXV0ZVNpemUgLyAyLCBtdXRlWSAtIG11dGVTaXplIC8gMiwgbXV0ZVNpemUsIG11dGVTaXplLCAxMCk7XG4gICAgdGhpcy5tdXRlQnRuVGV4dC5zZXRQb3NpdGlvbihtdXRlWCwgbXV0ZVkpO1xuICAgIHRoaXMubXV0ZUJ0blpvbmUuc2V0UG9zaXRpb24obXV0ZVgsIG11dGVZKS5zZXRTaXplKG11dGVTaXplLCBtdXRlU2l6ZSk7XG5cbiAgICBjb25zdCBsaXZlc1cgPSBjb21wYWN0ID8gODggOiAxMTI7XG4gICAgY29uc3QgbGl2ZXNSaWdodCA9IG11dGVYIC0gbXV0ZVNpemUgLyAyIC0gMTA7XG4gICAgdGhpcy5odWRSaWdodEJnLmNsZWFyKCk7XG4gICAgdGhpcy5odWRSaWdodEJnLmZpbGxTdHlsZSgweDNhMjAwZSwgMC44OCk7XG4gICAgdGhpcy5odWRSaWdodEJnLmZpbGxSb3VuZGVkUmVjdChsaXZlc1JpZ2h0IC0gbGl2ZXNXLCBwYWRUb3AsIGxpdmVzVywgcGxhdGVILCAxMik7XG4gICAgdGhpcy5odWRSaWdodEJnLmxpbmVTdHlsZSgyLCAweGQ0YTU0YywgMC45KTtcbiAgICB0aGlzLmh1ZFJpZ2h0Qmcuc3Ryb2tlUm91bmRlZFJlY3QobGl2ZXNSaWdodCAtIGxpdmVzVywgcGFkVG9wLCBsaXZlc1csIHBsYXRlSCwgMTIpO1xuICAgIHRoaXMubGl2ZXNUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/IDE1IDogMTgpXG4gICAgICAuc2V0UG9zaXRpb24obGl2ZXNSaWdodCAtIGxpdmVzVyAvIDIsIHBhZFRvcCArIHBsYXRlSCAvIDIpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoSHVkKCk6IHZvaWQge1xuICAgIGNvbnN0IHdhdmUgPSB0aGlzLmdldEN1cnJlbnRXYXZlKCk7XG4gICAgdGhpcy5zY29yZVRleHQuc2V0VGV4dChgU2NvcmU6ICR7dGhpcy5zY29yZX1gKTtcbiAgICBjb25zdCBib29zdFRhZyA9IHRoaXMuc3BlZWRCb29zdFJlbWFpbmluZyA+IDAgPyAnIFx1MjZBMUJPT1NUJyA6ICcnO1xuICAgIHRoaXMuc3RyZWFrVGV4dC5zZXRUZXh0KGBTdHJlYWs6ICR7dGhpcy5zdHJlYWt9ICBcdTI2MDUke3RoaXMubWFnaWNTdGFja3N9JHtib29zdFRhZ31gKTtcbiAgICB0aGlzLndhdmVUZXh0LnNldFRleHQoYFdhdmUgJHt3YXZlLndhdmVOdW1iZXJ9IFx1MDBCNyAke3dhdmUuc2tpbGxMYWJlbH1gKTtcbiAgICB0aGlzLnByb2dyZXNzVGV4dC5zZXRUZXh0KGAke3RoaXMud2F2ZVNvcnRlZH0gLyAke3dhdmUudGFyZ2V0Qm9va3N9IEJvb2tzIFNvcnRlZGApO1xuXG4gICAgY29uc3QgaGVhcnRzID0gJ1x1MjY2NSAnLnJlcGVhdCh0aGlzLmxpdmVzKSArICdcdTI2NjEgJy5yZXBlYXQoTWF0aC5tYXgoMCwgdGhpcy5tYXhMaXZlcyAtIHRoaXMubGl2ZXMpKTtcbiAgICB0aGlzLmxpdmVzVGV4dC5zZXRUZXh0KGhlYXJ0cy50cmltKCkpO1xuICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0VGV4dChpc011dGVkKCkgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IERlY2lkaW5nSW5mbywgU2hlbGZCYXlEZWYsIFdhdmVEZWYgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFdBVkVTOiBXYXZlRGVmW10gPSBbXG4gIHtcbiAgICB3YXZlTnVtYmVyOiAxLFxuICAgIHRpdGxlOiAnTW9ybmluZyBSZXR1cm5zJyxcbiAgICBza2lsbExhYmVsOiAnMXN0ICYgMm5kIExldHRlcnMnLFxuICAgIHRhcmdldEJvb2tzOiA2LFxuICAgIGJhc2VTcGVlZDogMC4wNTIsXG4gICAgc3Bhd25JbnRlcnZhbDogNC40LFxuICAgIGJyZWV6ZUVuYWJsZWQ6IGZhbHNlLFxuICAgIGJheXM6IFtcbiAgICAgIHtcbiAgICAgICAgbGVmdEd1aWRlOiAnQUNPUk4nLFxuICAgICAgICByaWdodEd1aWRlOiAnQVBST04nLFxuICAgICAgICB3b3JkczogWydBTE1PTkQnLCAnQU5DSE9SJywgJ0FOR0VMJywgJ0FOVExFUicsICdBUFBMRSddLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbGVmdEd1aWRlOiAnQkFLRVInLFxuICAgICAgICByaWdodEd1aWRlOiAnQlJJQ0snLFxuICAgICAgICB3b3JkczogWydCRUFDSCcsICdCQVJOJywgJ0JFTkNIJywgJ0JMT09NJywgJ0JSRUFEJ10sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBsZWZ0R3VpZGU6ICdDQUJJTicsXG4gICAgICAgIHJpZ2h0R3VpZGU6ICdDUk9XTicsXG4gICAgICAgIHdvcmRzOiBbJ0NBTUVMJywgJ0NFREFSJywgJ0NIQUxLJywgJ0NMT1ZFUicsICdDT1JBTCddLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgd2F2ZU51bWJlcjogMixcbiAgICB0aXRsZTogJ1N1bmxpdCBTLVNoZWx2ZXMnLFxuICAgIHNraWxsTGFiZWw6ICcybmQgTGV0dGVyIFRpZXMnLFxuICAgIHRhcmdldEJvb2tzOiA3LFxuICAgIGJhc2VTcGVlZDogMC4wNTgsXG4gICAgc3Bhd25JbnRlcnZhbDogNC4xLFxuICAgIGJyZWV6ZUVuYWJsZWQ6IHRydWUsXG4gICAgYmF5czogW1xuICAgICAge1xuICAgICAgICBsZWZ0R3VpZGU6ICdTQUlMJyxcbiAgICAgICAgcmlnaHRHdWlkZTogJ1NFRUQnLFxuICAgICAgICB3b3JkczogWydTQUxBRCcsICdTQU5EJywgJ1NDQVJGJywgJ1NDT1VUJywgJ1NFQUwnXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGxlZnRHdWlkZTogJ1NIQURFJyxcbiAgICAgICAgcmlnaHRHdWlkZTogJ1NLSVJUJyxcbiAgICAgICAgd29yZHM6IFsnU0hBUksnLCAnU0hFTEwnLCAnU0hJUlQnLCAnU0lMVkVSJywgJ1NLQVRFJ10sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBsZWZ0R3VpZGU6ICdTTEFURScsXG4gICAgICAgIHJpZ2h0R3VpZGU6ICdTUEFSSycsXG4gICAgICAgIHdvcmRzOiBbJ1NMRUVQJywgJ1NMSUNFJywgJ1NNSUxFJywgJ1NOQUlMJywgJ1NOT1cnXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIHdhdmVOdW1iZXI6IDMsXG4gICAgdGl0bGU6ICdDYXRhbG9nIG9mIEMtQScsXG4gICAgc2tpbGxMYWJlbDogJzNyZCBMZXR0ZXIgVGllcycsXG4gICAgdGFyZ2V0Qm9va3M6IDgsXG4gICAgYmFzZVNwZWVkOiAwLjA2MixcbiAgICBzcGF3bkludGVydmFsOiAzLjksXG4gICAgYnJlZXplRW5hYmxlZDogdHJ1ZSxcbiAgICBiYXlzOiBbXG4gICAgICB7XG4gICAgICAgIGxlZnRHdWlkZTogJ0NBQklOJyxcbiAgICAgICAgcmlnaHRHdWlkZTogJ0NBTUVMJyxcbiAgICAgICAgd29yZHM6IFsnQ0FCTEUnLCAnQ0FDVFVTJywgJ0NBR0UnLCAnQ0FLRScsICdDQUxGJ10sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBsZWZ0R3VpZGU6ICdDQU1QJyxcbiAgICAgICAgcmlnaHRHdWlkZTogJ0NBUEUnLFxuICAgICAgICB3b3JkczogWydDQU5BTCcsICdDQU5EWScsICdDQU5PRScsICdDQU5WQVMnLCAnQ0FOWU9OJ10sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBsZWZ0R3VpZGU6ICdDQVJEJyxcbiAgICAgICAgcmlnaHRHdWlkZTogJ0NBUlQnLFxuICAgICAgICB3b3JkczogWydDQVJFJywgJ0NBUkdPJywgJ0NBUk9MJywgJ0NBUlAnLCAnQ0FSUk9UJ10sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBsZWZ0R3VpZGU6ICdDQVNFJyxcbiAgICAgICAgcmlnaHRHdWlkZTogJ0NBVkUnLFxuICAgICAgICB3b3JkczogWydDQVNIJywgJ0NBU1QnLCAnQ0FTVExFJywgJ0NBVCcsICdDQVRDSCddLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgd2F2ZU51bWJlcjogNCxcbiAgICB0aXRsZTogJ1N0YXJsaWdodCBTdGFja3MnLFxuICAgIHNraWxsTGFiZWw6ICczcmQgJiA0dGggTGV0dGVycycsXG4gICAgdGFyZ2V0Qm9va3M6IDgsXG4gICAgYmFzZVNwZWVkOiAwLjA2NyxcbiAgICBzcGF3bkludGVydmFsOiAzLjcsXG4gICAgYnJlZXplRW5hYmxlZDogdHJ1ZSxcbiAgICBiYXlzOiBbXG4gICAgICB7XG4gICAgICAgIGxlZnRHdWlkZTogJ1NUQUNLJyxcbiAgICAgICAgcmlnaHRHdWlkZTogJ1NUQU1QJyxcbiAgICAgICAgd29yZHM6IFsnU1RBRkYnLCAnU1RBR0UnLCAnU1RBSU4nLCAnU1RBSVInLCAnU1RBTEsnXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGxlZnRHdWlkZTogJ1NUQU5EJyxcbiAgICAgICAgcmlnaHRHdWlkZTogJ1NUQVJUJyxcbiAgICAgICAgd29yZHM6IFsnU1RBUExFJywgJ1NUQVInLCAnU1RBUkUnLCAnU1RBUksnLCAnU1RBUlJZJ10sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBsZWZ0R3VpZGU6ICdTVEFURScsXG4gICAgICAgIHJpZ2h0R3VpZGU6ICdTVEVFUicsXG4gICAgICAgIHdvcmRzOiBbJ1NUQVRVRScsICdTVEFZJywgJ1NURUFEJywgJ1NURUFNJywgJ1NURUVMJ10sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBsZWZ0R3VpZGU6ICdTVEVQJyxcbiAgICAgICAgcmlnaHRHdWlkZTogJ1NUT05FJyxcbiAgICAgICAgd29yZHM6IFsnU1RFUk4nLCAnU1RFVycsICdTVElDSycsICdTVElMTCcsICdTVElORyddLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgd2F2ZU51bWJlcjogNSxcbiAgICB0aXRsZTogJ0dyYW5kIFRyYWlsIEFyY2hpdmUnLFxuICAgIHNraWxsTGFiZWw6ICc0dGggTGV0dGVyIFByZWNpc2lvbicsXG4gICAgdGFyZ2V0Qm9va3M6IDksXG4gICAgYmFzZVNwZWVkOiAwLjA3MixcbiAgICBzcGF3bkludGVydmFsOiAzLjUsXG4gICAgYnJlZXplRW5hYmxlZDogdHJ1ZSxcbiAgICBiYXlzOiBbXG4gICAgICB7XG4gICAgICAgIGxlZnRHdWlkZTogJ1RSQUNFJyxcbiAgICAgICAgcmlnaHRHdWlkZTogJ1RSQUlMJyxcbiAgICAgICAgd29yZHM6IFsnVFJBQ0snLCAnVFJBQ1QnLCAnVFJBREUnLCAnVFJBRkZJQycsICdUUkFHSUMnXSxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGxlZnRHdWlkZTogJ1RSQUlOJyxcbiAgICAgICAgcmlnaHRHdWlkZTogJ1RSQVdMJyxcbiAgICAgICAgd29yZHM6IFsnVFJBSVQnLCAnVFJBTVAnLCAnVFJBTkNFJywgJ1RSQVNIJywgJ1RSQVZFTCddLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgbGVmdEd1aWRlOiAnVFJBWScsXG4gICAgICAgIHJpZ2h0R3VpZGU6ICdUUkVORCcsXG4gICAgICAgIHdvcmRzOiBbJ1RSRUFEJywgJ1RSRUFUJywgJ1RSRUUnLCAnVFJFSycsICdUUkVNQkxFJ10sXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBsZWZ0R3VpZGU6ICdUUklBTCcsXG4gICAgICAgIHJpZ2h0R3VpZGU6ICdUUlVOSycsXG4gICAgICAgIHdvcmRzOiBbJ1RSSUJFJywgJ1RSSUNLJywgJ1RSSU0nLCAnVFJJUCcsICdUUk9VVCddLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGlzV29yZEluQmF5KHdvcmQ6IHN0cmluZywgYmF5OiBTaGVsZkJheURlZik6IGJvb2xlYW4ge1xuICBjb25zdCB3ID0gd29yZC50b1VwcGVyQ2FzZSgpO1xuICByZXR1cm4gdyA+PSBiYXkubGVmdEd1aWRlLnRvVXBwZXJDYXNlKCkgJiYgdyA8PSBiYXkucmlnaHRHdWlkZS50b1VwcGVyQ2FzZSgpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZmluZENvcnJlY3RCYXlJbmRleCh3b3JkOiBzdHJpbmcsIGJheXM6IFNoZWxmQmF5RGVmW10pOiBudW1iZXIge1xuICBmb3IgKGxldCBpID0gMDsgaSA8IGJheXMubGVuZ3RoOyBpKyspIHtcbiAgICBpZiAoaXNXb3JkSW5CYXkod29yZCwgYmF5c1tpXSkpIHJldHVybiBpO1xuICB9XG4gIHJldHVybiAwO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc2hhcmVkUHJlZml4TGVuZ3RoKGE6IHN0cmluZywgYjogc3RyaW5nKTogbnVtYmVyIHtcbiAgY29uc3QgdWEgPSBhLnRvVXBwZXJDYXNlKCk7XG4gIGNvbnN0IHViID0gYi50b1VwcGVyQ2FzZSgpO1xuICBjb25zdCBsZW4gPSBNYXRoLm1pbih1YS5sZW5ndGgsIHViLmxlbmd0aCk7XG4gIGxldCBpID0gMDtcbiAgd2hpbGUgKGkgPCBsZW4gJiYgdWFbaV0gPT09IHViW2ldKSBpKys7XG4gIHJldHVybiBpO1xufVxuXG4vKipcbiAqIEZpbmRzIHRoZSBleGFjdCAwLWJhc2VkIGRlY2lkaW5nIGxldHRlciBjb2x1bW4gd2hlbiBjb21wYXJpbmcgYHdvcmRgIGFnYWluc3RcbiAqIGEgYmF5J3MgbGVmdC9yaWdodCBndWlkZSB3b3JkcyAocGlja2luZyB3aGljaGV2ZXIgZ3VpZGUgd29yZCBzaGFyZXMgYSBkZWVwZXJcbiAqIHByZWZpeCB0aWUgc28gdGhlIG1hZ25pZnlpbmcgbGVucyB6b29tcyBzdHJhaWdodCBvbnRvIHRoZSB0aWUtYnJlYWtpbmcgY29sdW1uKS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGZpbmREZWNpZGluZ0luZm8od29yZDogc3RyaW5nLCBiYXk6IFNoZWxmQmF5RGVmKTogRGVjaWRpbmdJbmZvIHtcbiAgY29uc3QgbGVmdFRpZSA9IHNoYXJlZFByZWZpeExlbmd0aCh3b3JkLCBiYXkubGVmdEd1aWRlKTtcbiAgY29uc3QgcmlnaHRUaWUgPSBzaGFyZWRQcmVmaXhMZW5ndGgod29yZCwgYmF5LnJpZ2h0R3VpZGUpO1xuICBjb25zdCB0aWVMZW5ndGggPSBNYXRoLm1heChsZWZ0VGllLCByaWdodFRpZSk7XG4gIGNvbnN0IGNvbXBhcmVHdWlkZSA9IGxlZnRUaWUgPj0gcmlnaHRUaWUgPyBiYXkubGVmdEd1aWRlIDogYmF5LnJpZ2h0R3VpZGU7XG4gIGNvbnN0IG1heENvbCA9IE1hdGgubWF4KDAsIE1hdGgubWluKHdvcmQubGVuZ3RoIC0gMSwgMykpO1xuICBjb25zdCBjb2x1bW5JbmRleCA9IE1hdGgubWluKHRpZUxlbmd0aCwgbWF4Q29sKTtcbiAgcmV0dXJuIHsgY29sdW1uSW5kZXgsIGNvbXBhcmVHdWlkZSwgdGllTGVuZ3RoIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBvcmRpbmFsTGFiZWwoY29sSW5kZXg6IG51bWJlcik6IHN0cmluZyB7XG4gIGNvbnN0IG4gPSBjb2xJbmRleCArIDE7XG4gIGlmIChuID09PSAxKSByZXR1cm4gJzFzdCc7XG4gIGlmIChuID09PSAyKSByZXR1cm4gJzJuZCc7XG4gIGlmIChuID09PSAzKSByZXR1cm4gJzNyZCc7XG4gIHJldHVybiBgJHtufXRoYDtcbn1cblxuLyoqXG4gKiBHZW5lcmF0ZXMgYSBzaG9ydCBlbmNvdXJhZ2luZyBoaW50IGV4cGxhaW5pbmcgd2h5IGEgd29yZCBiZWxvbmdzIGluIGBjb3JyZWN0QmF5YFxuICogcmF0aGVyIHRoYW4gYGNob3NlbkJheWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBidWlsZFNvcnRpbmdIaW50KFxuICB3b3JkOiBzdHJpbmcsXG4gIGNob3NlbkJheTogU2hlbGZCYXlEZWYsXG4gIGNvcnJlY3RCYXk6IFNoZWxmQmF5RGVmXG4pOiB7IG1lc3NhZ2U6IHN0cmluZzsgY29sdW1uSW5kZXg6IG51bWJlciB9IHtcbiAgY29uc3QgaW5mbyA9IGZpbmREZWNpZGluZ0luZm8od29yZCwgY29ycmVjdEJheSk7XG4gIGNvbnN0IHcgPSB3b3JkLnRvVXBwZXJDYXNlKCk7XG4gIGNvbnN0IGNvbCA9IGluZm8uY29sdW1uSW5kZXg7XG4gIGNvbnN0IG9yZCA9IG9yZGluYWxMYWJlbChjb2wpO1xuICBjb25zdCBsZXR0ZXIgPSB3W2NvbF0gPz8gd1t3Lmxlbmd0aCAtIDFdO1xuXG4gIGlmICh3IDwgY2hvc2VuQmF5LmxlZnRHdWlkZSkge1xuICAgIGNvbnN0IHRpZSA9IHNoYXJlZFByZWZpeExlbmd0aCh3LCBjaG9zZW5CYXkubGVmdEd1aWRlKTtcbiAgICBjb25zdCBjbXBDb2wgPSBNYXRoLm1pbih0aWUsIHcubGVuZ3RoIC0gMSwgY2hvc2VuQmF5LmxlZnRHdWlkZS5sZW5ndGggLSAxKTtcbiAgICBjb25zdCB3Q2hhciA9IHdbY21wQ29sXSA/PyAnJztcbiAgICBjb25zdCBnQ2hhciA9IGNob3NlbkJheS5sZWZ0R3VpZGVbY21wQ29sXSA/PyAnJztcbiAgICByZXR1cm4ge1xuICAgICAgbWVzc2FnZTogYENoZWNrICR7b3JkaW5hbExhYmVsKGNtcENvbCl9IGxldHRlcjogXCIke3dDaGFyfVwiIGluICR7d30gY29tZXMgYmVmb3JlIFwiJHtnQ2hhcn1cIiBpbiAke2Nob3NlbkJheS5sZWZ0R3VpZGV9IWAsXG4gICAgICBjb2x1bW5JbmRleDogY21wQ29sLFxuICAgIH07XG4gIH1cbiAgaWYgKHcgPiBjaG9zZW5CYXkucmlnaHRHdWlkZSkge1xuICAgIGNvbnN0IHRpZSA9IHNoYXJlZFByZWZpeExlbmd0aCh3LCBjaG9zZW5CYXkucmlnaHRHdWlkZSk7XG4gICAgY29uc3QgY21wQ29sID0gTWF0aC5taW4odGllLCB3Lmxlbmd0aCAtIDEsIGNob3NlbkJheS5yaWdodEd1aWRlLmxlbmd0aCAtIDEpO1xuICAgIGNvbnN0IHdDaGFyID0gd1tjbXBDb2xdID8/ICcnO1xuICAgIGNvbnN0IGdDaGFyID0gY2hvc2VuQmF5LnJpZ2h0R3VpZGVbY21wQ29sXSA/PyAnJztcbiAgICByZXR1cm4ge1xuICAgICAgbWVzc2FnZTogYENoZWNrICR7b3JkaW5hbExhYmVsKGNtcENvbCl9IGxldHRlcjogXCIke3dDaGFyfVwiIGluICR7d30gY29tZXMgYWZ0ZXIgXCIke2dDaGFyfVwiIGluICR7Y2hvc2VuQmF5LnJpZ2h0R3VpZGV9IWAsXG4gICAgICBjb2x1bW5JbmRleDogY21wQ29sLFxuICAgIH07XG4gIH1cbiAgcmV0dXJuIHtcbiAgICBtZXNzYWdlOiBgTG9vayBhdCB0aGUgJHtvcmR9IGxldHRlciBcIiR7bGV0dGVyfVwiIFx1MjAxNCBmaXRzIGJldHdlZW4gJHtjb3JyZWN0QmF5LmxlZnRHdWlkZX0gYW5kICR7Y29ycmVjdEJheS5yaWdodEd1aWRlfSFgLFxuICAgIGNvbHVtbkluZGV4OiBjb2wsXG4gIH07XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IGF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICBiZ21Wb2x1bWU6IDAuMzQsXG4gIHNmeFZvbHVtZTogMC43MixcbiAgbXV0ZVN0b3JhZ2VLZXk6ICdzdW5saXRfc2hlbGZfc29ydGVyX211dGVkJyxcbiAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0MCxcbn0pO1xuXG5sZXQgbG9hZGVkID0gZmFsc2U7XG5sZXQgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gcHJlbG9hZEF1ZGlvKCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAobG9hZGVkKSByZXR1cm47XG4gIGxvYWRlZCA9IHRydWU7XG4gIGF3YWl0IGF1ZGlvLmxvYWQoe1xuICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fbGlicmFyeS5tcDMnLFxuICAgIHNsaWRlOiAnYXNzZXRzL2F1ZGlvL3NmeF9zbGlkZS53YXYnLFxuICAgIGNvcnJlY3Q6ICdhc3NldHMvYXVkaW8vc2Z4X2NvcnJlY3Qud2F2JyxcbiAgICB3cm9uZzogJ2Fzc2V0cy9hdWRpby9zZnhfd3Jvbmcud2F2JyxcbiAgICBsZW5zOiAnYXNzZXRzL2F1ZGlvL3NmeF9sZW5zLndhdicsXG4gICAgYnJlZXplOiAnYXNzZXRzL2F1ZGlvL3NmeF9icmVlemUud2F2JyxcbiAgICBsZXZlbHVwOiAnYXNzZXRzL2F1ZGlvL3NmeF9sZXZlbHVwLndhdicsXG4gICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gIH0pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gIGF1ZGlvLnVubG9jaygpO1xuICBpZiAoIWJnbVN0YXJ0ZWQpIHtcbiAgICBiZ21TdGFydGVkID0gdHJ1ZTtcbiAgICBhdWRpby5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA0MDAgfSk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHBsYXlTbGlkZSgpOiB2b2lkIHtcbiAgYXVkaW8ucGxheVNmeCgnc2xpZGUnLCB7IHZvbHVtZTogMC42NSwgaml0dGVyOiAwLjA2IH0pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcGxheUNvcnJlY3Qoc3RyZWFrOiBudW1iZXIpOiB2b2lkIHtcbiAgY29uc3QgcmF0ZSA9IE1hdGgubWluKDEuMjgsIDEgKyBNYXRoLm1heCgwLCBzdHJlYWsgLSAxKSAqIDAuMDQpO1xuICBhdWRpby5wbGF5U2Z4KCdjb3JyZWN0JywgeyB2b2x1bWU6IDAuNzUsIHJhdGUgfSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwbGF5V3JvbmcoKTogdm9pZCB7XG4gIGF1ZGlvLnBsYXlTZngoJ3dyb25nJywgeyB2b2x1bWU6IDAuNzIsIHJhdGU6IDAuOTggfSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwbGF5TGVucygpOiB2b2lkIHtcbiAgYXVkaW8ucGxheVNmeCgnbGVucycsIHsgdm9sdW1lOiAwLjUsIGppdHRlcjogMC4wNCwgbWluR2FwTXM6IDE4MCB9KTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHBsYXlCcmVlemUoKTogdm9pZCB7XG4gIGF1ZGlvLnBsYXlTZngoJ2JyZWV6ZScsIHsgdm9sdW1lOiAwLjY1LCBtaW5HYXBNczogNTAwIH0pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcGxheUxldmVsVXAoKTogdm9pZCB7XG4gIGF1ZGlvLnBsYXlTZngoJ2xldmVsdXAnLCB7IHZvbHVtZTogMC44IH0pO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcGxheUNsaWNrKCk6IHZvaWQge1xuICBhdWRpby5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjU1LCBqaXR0ZXI6IDAuMDQgfSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICBjb25zdCBtdXRlZCA9IGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgcmV0dXJuIG11dGVkO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgcmV0dXJuIGF1ZGlvLmlzTXV0ZWQoKTtcbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFBVTtBQUNWLHlCQUFpQixJQUFJLE9BQU87QUFDNUIsZ0JBQVE7QUFBQSxVQUNOO0FBQUEsUUFDRjtBQUNBLGVBQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsTUFDNUMsR0FBRyx1QkFBdUI7QUFFMUIsY0FBUSxRQUFRLEVBQ2IsS0FBSyxFQUFFLEVBQ1A7QUFBQSxRQUNDLENBQUMsVUFBVTtBQUNULHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG9CQUFRLEtBQUs7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUFBLFFBQ0EsQ0FBQyxRQUFRO0FBQ1AsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1YsbUJBQU8sR0FBRztBQUFBLFVBQ1o7QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUFBLElBQ0osQ0FBQztBQUFBLEVBQ0g7QUFFQSxXQUFTLGlCQUFvQixLQUFhLGNBQW9CO0FBQzVELFFBQUk7QUFDRixZQUFNLE1BQU0sV0FBVyxjQUFjLFFBQVEsR0FBRztBQUNoRCxVQUFJLFFBQVEsUUFBUSxRQUFRLE9BQVcsUUFBTztBQUM5QyxhQUFPLEtBQUssTUFBTSxHQUFHO0FBQUEsSUFDdkIsUUFBUTtBQUNOLGFBQU87QUFBQSxJQUNUO0FBQUEsRUFDRjtBQUVBLFdBQVMsa0JBQWtCLEtBQWEsT0FBc0I7QUFDNUQsUUFBSTtBQUNGLFVBQUksVUFBVSxRQUFXO0FBQ3ZCLG1CQUFXLGNBQWMsV0FBVyxHQUFHO0FBQ3ZDO0FBQUEsTUFDRjtBQUNBLFlBQU0sYUFBYSxLQUFLLFVBQVUsS0FBSztBQUN2QyxVQUFJLGVBQWUsUUFBVztBQUM1QixtQkFBVyxjQUFjLFFBQVEsS0FBSyxVQUFVO0FBQUEsTUFDbEQ7QUFBQSxJQUNGLFFBQVE7QUFBQSxJQUVSO0FBQUEsRUFDRjtBQU1BLGlCQUFzQixVQUFhLEtBQWEsY0FBNkI7QUFDM0UsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsY0FBTSxRQUFRLE1BQU07QUFBQSxVQUFnQjtBQUFBLFVBQVMsTUFDM0MsUUFBUSxJQUFPLEtBQUssWUFBWTtBQUFBLFFBQ2xDO0FBQ0EsZUFBTyxVQUFVLFFBQVEsVUFBVSxTQUFZLGVBQWU7QUFBQSxNQUNoRSxRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFDQSxXQUFPLGlCQUFpQixLQUFLLFlBQVk7QUFBQSxFQUMzQztBQU1BLGlCQUFzQixVQUFhLEtBQWEsT0FBc0I7QUFDcEUsVUFBTSxVQUFVLGNBQWMsR0FBRztBQUNqQyxRQUFJLFNBQVMsS0FBSztBQUNoQixVQUFJO0FBQ0YsZUFBTyxNQUFNLGdCQUFnQixTQUFTLE1BQU0sUUFBUSxJQUFJLEtBQUssS0FBSyxDQUFDO0FBQUEsTUFDckUsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQ0Esc0JBQWtCLEtBQUssS0FBSztBQUM1QixXQUFPO0FBQUEsRUFDVDs7O0FDeEtBLHNCQUFtQjs7O0FDRVosTUFBTSxRQUFtQjtBQUFBLElBQzlCO0FBQUEsTUFDRSxZQUFZO0FBQUEsTUFDWixPQUFPO0FBQUEsTUFDUCxZQUFZO0FBQUEsTUFDWixhQUFhO0FBQUEsTUFDYixXQUFXO0FBQUEsTUFDWCxlQUFlO0FBQUEsTUFDZixlQUFlO0FBQUEsTUFDZixNQUFNO0FBQUEsUUFDSjtBQUFBLFVBQ0UsV0FBVztBQUFBLFVBQ1gsWUFBWTtBQUFBLFVBQ1osT0FBTyxDQUFDLFVBQVUsVUFBVSxTQUFTLFVBQVUsT0FBTztBQUFBLFFBQ3hEO0FBQUEsUUFDQTtBQUFBLFVBQ0UsV0FBVztBQUFBLFVBQ1gsWUFBWTtBQUFBLFVBQ1osT0FBTyxDQUFDLFNBQVMsUUFBUSxTQUFTLFNBQVMsT0FBTztBQUFBLFFBQ3BEO0FBQUEsUUFDQTtBQUFBLFVBQ0UsV0FBVztBQUFBLFVBQ1gsWUFBWTtBQUFBLFVBQ1osT0FBTyxDQUFDLFNBQVMsU0FBUyxTQUFTLFVBQVUsT0FBTztBQUFBLFFBQ3REO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxZQUFZO0FBQUEsTUFDWixPQUFPO0FBQUEsTUFDUCxZQUFZO0FBQUEsTUFDWixhQUFhO0FBQUEsTUFDYixXQUFXO0FBQUEsTUFDWCxlQUFlO0FBQUEsTUFDZixlQUFlO0FBQUEsTUFDZixNQUFNO0FBQUEsUUFDSjtBQUFBLFVBQ0UsV0FBVztBQUFBLFVBQ1gsWUFBWTtBQUFBLFVBQ1osT0FBTyxDQUFDLFNBQVMsUUFBUSxTQUFTLFNBQVMsTUFBTTtBQUFBLFFBQ25EO0FBQUEsUUFDQTtBQUFBLFVBQ0UsV0FBVztBQUFBLFVBQ1gsWUFBWTtBQUFBLFVBQ1osT0FBTyxDQUFDLFNBQVMsU0FBUyxTQUFTLFVBQVUsT0FBTztBQUFBLFFBQ3REO0FBQUEsUUFDQTtBQUFBLFVBQ0UsV0FBVztBQUFBLFVBQ1gsWUFBWTtBQUFBLFVBQ1osT0FBTyxDQUFDLFNBQVMsU0FBUyxTQUFTLFNBQVMsTUFBTTtBQUFBLFFBQ3BEO0FBQUEsTUFDRjtBQUFBLElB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
